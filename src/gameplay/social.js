// La plaza para estar con amigos: gestos (teclas 1–5), cartel de récords, ronda de mate y truco (1 contra 1 o contra la compu).
// Red: eventos 'so' por la misma vía que los minijuegos (mp.sendRace). El truco se juega con la misma secuencia de acciones en las
// dos compus (mismo mazo mezclado con la misma semilla), así las dos llegan al mismo estado sin mandar las cartas.
import { EMOTES, emoteDur, applyEmote, resetEmote, makeBubble } from './multiplayer.js';
import { ruralReliefY } from '../world/terrain.js';

const fmtMs = ms => { const t = Math.max(0, ms) / 1000, m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function createSocial(env) {
  const { THREE, scene, lam, mp, api, juegos, races, penResults } = env;
  const selfId = () => (mp.connected && mp.selfId) || 'yo';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const send = o => { o.t = 'so'; mp.sendRace?.(o); };

  // =====================================================================
  // GESTOS: 1 saludar · 2 festejar · 3 señalar · 4 aplaudir · 5 reírse
  // =====================================================================
  const bubble = makeBubble(THREE, scene);
  let emo = 0, emoT = 0, lastEmo = 0;
  function emote(k){
    if (!EMOTES[k]) return;
    emo = k; emoT = 0; bubble.set(EMOTES[k][0]);
    mp.sendEmote?.(k);
  }
  function applyLocal(P, dt, onFoot){
    if (emo !== lastEmo){ resetEmote(P); lastEmo = emo; }
    if (!emo) { bubble.sp.visible = false; return; }
    emoT += dt;
    if (emoT > emoteDur(emo) || !onFoot){ emo = 0; lastEmo = 0; resetEmote(P); bubble.sp.visible = false; return; }
    applyEmote(P, emo, emoT, P.g);
    bubble.sp.visible = true; bubble.sp.position.set(P.g.position.x, P.g.position.y + 2.95, P.g.position.z);
  }

  // =====================================================================
  // CARTEL DE RÉCORDS en la plaza (mejores tiempos de las carreras y últimos resultados de los juegos)
  // =====================================================================
  const BOARD = [20, -326], boardCv = document.createElement('canvas'); boardCv.width = 1024; boardCv.height = 640;
  const boardTex = new THREE.CanvasTexture(boardCv); boardTex.colorSpace = THREE.SRGBColorSpace;
  {
    const g = new THREE.Group(); g.position.set(BOARD[0], ruralReliefY(BOARD[0], BOARD[1]), BOARD[1]); g.rotation.y = Math.atan2(-20, -14);
    const post = lam({ color: '#3a3f45' });
    for (const x of [-2.4, 2.4]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.14, 4.2, .14), post); p.position.set(x, 2.1, 0); p.castShadow = true; g.add(p); }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.3, .12), lam({ color: '#1f3d2b' })); frame.position.set(0, 2.6, 0); g.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.1), new THREE.MeshBasicMaterial({ map: boardTex })); face.position.set(0, 2.6, .065); g.add(face);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.1).rotateY(Math.PI), lam({ color: '#2a2f35' })); back.position.set(0, 2.6, -.065); g.add(back);
    scene.add(g);
  }
  let boardKey = '', boardT = 9;
  function drawBoard(){
    const rb = races?.board?.() || [], jr = [...(juegos?.results || []), ...(penResults || [])].sort((a, b) => b.at - a.at).slice(0, 6);
    const key = JSON.stringify([rb, jr.map(r => r.txt)]);
    if (key === boardKey) return; boardKey = key;
    const c = boardCv.getContext('2d');
    c.fillStyle = '#163222'; c.fillRect(0, 0, 1024, 640);
    c.strokeStyle = '#d9b44a'; c.lineWidth = 10; c.strokeRect(10, 10, 1004, 620);
    c.fillStyle = '#f2c21b'; c.font = 'bold 50px system-ui, Segoe UI, sans-serif'; c.textAlign = 'center'; c.fillText('🏆 RÉCORDS DE PEYRANO', 512, 70);
    c.textAlign = 'left'; c.font = 'bold 26px system-ui'; c.fillStyle = '#9fe0b5'; c.fillText('CARRERAS (mejor tiempo de la sala)', 40, 120);
    let y = 156; c.font = '24px system-ui';
    for (const r of rb.slice(0, 9)){
      c.fillStyle = r.color; c.fillRect(40, y - 18, 14, 14);
      c.fillStyle = '#fff'; c.fillText(r.name, 64, y);
      c.fillStyle = r.top.length ? '#ffe14a' : '#8aa597'; c.fillText(r.top.length ? `${r.top[0][1]}  ${r.top[0][0]}` : 'sin tiempos todavía', 340, y);
      y += 34;
    }
    c.font = 'bold 26px system-ui'; c.fillStyle = '#9fe0b5'; c.fillText('ÚLTIMOS JUEGOS', 640, 120);
    c.font = '21px system-ui'; let y2 = 156;
    if (!jr.length){ c.fillStyle = '#8aa597'; c.fillText('Todavía no se jugó nada', 640, y2); }
    for (const r of jr){
      c.fillStyle = '#ffe14a'; c.fillText(`${r.icon} ${r.name}`, 640, y2); y2 += 27;
      c.fillStyle = '#fff';
      const words = r.txt.split(' '); let line = '';
      for (const w of words){ if (c.measureText(line + w).width > 340){ c.fillText(line, 652, y2); y2 += 25; line = ''; } line += w + ' '; if (y2 > 600) break; }
      if (line && y2 < 610){ c.fillText(line, 652, y2); y2 += 33; }
      if (y2 > 600) break;
    }
    boardTex.needsUpdate = true;
  }

  // =====================================================================
  // RONDA DE MATE: mesa grande con 12 banquitos. El cebador (el primero que se sentó) va pasando el mate en ronda.
  // E: devolver el mate · Q: levantarse
  // =====================================================================
  const MATE = [56, -310], MATE_Y = ruralReliefY(MATE[0], MATE[1]), SEATS = 12, SEAT_R = 2.1;
  const seatPos = i => { const a = i / SEATS * Math.PI * 2; return [MATE[0] + Math.cos(a) * SEAT_R, MATE[1] + Math.sin(a) * SEAT_R, a]; };
  const mateTerm = new THREE.Group();
  {
    const g = new THREE.Group(); g.position.set(MATE[0], MATE_Y, MATE[1]);
    const wood = lam({ color: '#8a5a33' }), metal = lam({ color: '#9aa2aa' });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .08, 24), wood); top.position.y = .74; top.castShadow = true; g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .72, 8), metal); leg.position.y = .36; g.add(leg);
    for (let i = 0; i < SEATS; i++){ const a = i / SEATS * Math.PI * 2, s = new THREE.Mesh(new THREE.CylinderGeometry(.26, .22, .44, 10), wood); s.position.set(Math.cos(a) * SEAT_R, .22, Math.sin(a) * SEAT_R); s.castShadow = true; g.add(s); }
    // termo y mate sobre la mesa
    const termo = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .34, 12), lam({ color: '#2e7d4f' })); termo.position.set(.25, .95, .1); g.add(termo);
    scene.add(g);
    const gourd = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), lam({ color: '#6b3f1f' })); gourd.scale.y = 1.15; mateTerm.add(gourd);
    const yerba = new THREE.Mesh(new THREE.CircleGeometry(.05, 10).rotateX(-Math.PI / 2), lam({ color: '#6f8a2a' })); yerba.position.y = .07; mateTerm.add(yerba);
    const bomb = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .2, 6), lam({ color: '#d9d9d9' })); bomb.position.set(.02, .1, 0); bomb.rotation.z = -.25; mateTerm.add(bomb);
    mateTerm.position.set(MATE[0] - .1, MATE_Y + .85, MATE[1]); scene.add(mateTerm);
  }
  const mateLabel = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill(); x.strokeStyle = '#6f8a2a'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 40px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🧉 RONDA DE MATE', 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(3.6, .9, 1); sp.position.set(MATE[0], MATE_Y + 2.7, MATE[1]); scene.add(sp); return sp; })();
  const seats = new Map();   // asiento -> { id, name, t }
  let mySeat = -1, holder = '', holdT = 0, cebT = 0, cebIdx = 0, mateHi = 0;
  const seatOf = id => { for (const [s, v] of seats) if (v.id === id) return s; return -1; };
  const seatedIds = () => [...seats.entries()].sort((a, b) => a[0] - b[0]).map(e => e[1].id);
  const cebador = () => seatedIds().slice().sort()[0] || '';
  function mateNet(e, from){
    if (e.k === 'msit'){
      if (!(e.s >= 0 && e.s < SEATS)) return;
      if (seats.has(e.s) && seats.get(e.s).id !== from){ if (seats.get(e.s).id < from) return; }   // asiento ocupado: gana el id menor
      const old = seatOf(from); if (old >= 0) seats.delete(old);
      seats.set(e.s, { id: from, name: e.n || 'Jugador', t: performance.now() });
      if (from === selfId()) mySeat = e.s; else if (mySeat === e.s){ mySeat = -1; standLocal(); }
      mp.setPeerSit?.(from, true);
    } else if (e.k === 'mup'){
      const s = seatOf(from); if (s >= 0) seats.delete(s); mp.setPeerSit?.(from, false);
      if (holder === from) holder = cebador();
    } else if (e.k === 'mpass'){ holder = e.to; holdT = 0; if (e.to === selfId()) api.sfx('cp'); }
    else if (e.k === 'mhb' && seatOf(from) < 0){ mateNet({ k: 'msit', s: e.s, n: e.n }, from); }
  }
  function sit(){
    if (mySeat >= 0) return;
    let s = -1; for (let i = 0; i < SEATS; i++) if (!seats.has(i)){ s = i; break; }
    if (s < 0){ api.toast('La ronda está llena'); return; }
    const o = { k: 'msit', s, n: mp.playerName || 'Vos' }; send(o); mateNet(o, selfId());
    if (!holder) { holder = selfId(); }
  }
  function standLocal(){ api.setFoot(1, false); api.setSit(false); }
  function stand(){ if (mySeat < 0) return; const o = { k: 'mup' }; send(o); mateNet(o, selfId()); mySeat = -1; standLocal(); const [x, z] = [MATE[0] + 3.9, MATE[1]]; api.place(x, z, Math.PI / 2); }
  function passMate(){ if (holder !== selfId()) return; const ids = seatedIds(); if (!ids.length) return; const ceb = cebador(); const to = selfId() === ceb ? ids[(ids.indexOf(selfId()) + 1) % ids.length] : ceb; const o = { k: 'mpass', to }; send(o); mateNet(o, selfId()); }
  function updateMate(dt){
    // mi lugar: sentado mirando la mesa
    if (mySeat >= 0){
      const [x, z, a] = seatPos(mySeat); api.place(x, z, Math.atan2(MATE[0] - x, MATE[1] - z)); api.setFoot(1, true); api.setSit(true);
      if ((mateHi += dt) > 3){ mateHi = 0; send({ k: 'mhb', s: mySeat, n: mp.playerName || 'Vos' }); }   // latido: los que entran después ven quién está sentado
    }
    // asientos de gente que se fue de la sala
    for (const [s, v] of seats) if (v.id !== selfId() && mp.connected && !mp.getPeer?.(v.id)){ seats.delete(s); if (holder === v.id) holder = cebador(); }
    if (!seats.size){ holder = ''; mateTerm.position.set(MATE[0] - .1, MATE_Y + .85, MATE[1]); return; }
    if (!holder || seatOf(holder) < 0) holder = cebador();
    holdT += dt;
    // el cebador lo va pasando solo: si alguien lo tiene más de 9 s, se lo devuelve
    if (cebador() === selfId() && holdT > (holder === selfId() ? 4 : 9) * (seats.size > 6 ? .6 : 1)){
      const ids = seatedIds(); if (ids.length){
        const to = holder === selfId() ? ids[(ids.indexOf(selfId()) + 1) % ids.length] : selfId();
        const o = { k: 'mpass', to }; send(o); mateNet(o, selfId());
      }
    }
    const s = seatOf(holder);
    if (s >= 0){ const [x, z] = seatPos(s), k = .68; mateTerm.position.set(MATE[0] + (x - MATE[0]) * k, MATE_Y + 1.12, MATE[1] + (z - MATE[1]) * k); }
  }

  // =====================================================================
  // TRUCO 1 contra 1 (a 15). Envido / Real envido / Falta envido; Truco / Retruco / Vale cuatro; Me voy al mazo.
  // =====================================================================
  // varias mesas, así pueden jugar varias parejas a la vez
  const TRUCOS = [[56, -296], [62.5, -296], [49.5, -296], [56, -289.5], [62.5, -289.5]];
  const tBusy = TRUCOS.map(() => null);   // mesa -> { m, t, ids }
  const tableAt = p => { let b = -1, bd = 2.6; TRUCOS.forEach((t, i) => { const d = Math.hypot(p.x - t[0], p.z - t[1]); if (d < bd){ bd = d; b = i; } }); return b; };
  const isTBusy = i => !!tBusy[i] && performance.now() - tBusy[i].t < 30000;
  for (const TRUCO of TRUCOS){
    const TRUCO_Y = ruralReliefY(TRUCO[0], TRUCO[1]);
    const g = new THREE.Group(); g.position.set(TRUCO[0], TRUCO_Y, TRUCO[1]);
    const wood = lam({ color: '#6e4a2e' }), felt = lam({ color: '#1f6b3a' });
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, .08, .9), wood); top.position.y = .74; g.add(top);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(1.25, .01, .75), felt); fl.position.y = .785; g.add(fl);
    for (const [x, z] of [[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]]){ const l = new THREE.Mesh(new THREE.BoxGeometry(.07, .72, .07), wood); l.position.set(x, .36, z); g.add(l); }
    for (const x of [-1.15, 1.15]){ const s = new THREE.Mesh(new THREE.BoxGeometry(.45, .44, .45), wood); s.position.set(x, .22, 0); g.add(s); }
    scene.add(g);
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill(); x.strokeStyle = '#d9b44a'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 40px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🃏 TRUCO', 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(3, .75, 1); sp.position.set(TRUCO[0], TRUCO_Y + 2.5, TRUCO[1]); scene.add(sp);
  }
  const SUITS = ['espada', 'basto', 'oro', 'copa'];
  // palos dibujados a mano (los emojis no existen en todas las compus: en Windows 10 el basto salía como un cuadradito)
  const SUIT_SVG = {
    espada: '<svg viewBox="0 0 24 40"><path d="M12 1 L15 6 L15 27 L9 27 L9 6 Z" fill="#cfd8e3" stroke="#1f4e8c" stroke-width="1.4"/><line x1="12" y1="5" x2="12" y2="26" stroke="#1f4e8c" stroke-width="1"/><rect x="4" y="27" width="16" height="3.2" rx="1.2" fill="#2b6cb0" stroke="#173c6b" stroke-width="1"/><rect x="10" y="30" width="4" height="7" fill="#c9a227" stroke="#7a5f10" stroke-width="1"/><circle cx="12" cy="38" r="1.8" fill="#2b6cb0"/></svg>',
    basto: '<svg viewBox="0 0 24 40"><path d="M9 38 L7.5 14 Q6 4 12 2 Q18 4 16.5 14 L15 38 Z" fill="#6aa84f" stroke="#2f5d1e" stroke-width="1.4"/><path d="M9.5 10 Q12 12 14.5 10 M9 20 Q12 22 15 20 M9 29 Q12 31 15 29" fill="none" stroke="#2f5d1e" stroke-width="1.2"/><circle cx="7.5" cy="16" r="1.6" fill="#8b5a2b"/><circle cx="16.5" cy="25" r="1.6" fill="#8b5a2b"/></svg>',
    oro: '<svg viewBox="0 0 24 40"><circle cx="12" cy="20" r="10.5" fill="#f2c21b" stroke="#9a6b00" stroke-width="1.6"/><circle cx="12" cy="20" r="6.5" fill="none" stroke="#9a6b00" stroke-width="1.2"/><circle cx="12" cy="20" r="2.2" fill="#c98a00"/></svg>',
    copa: '<svg viewBox="0 0 24 40"><path d="M3.5 8 L20.5 8 Q20.5 21 12 22.5 Q3.5 21 3.5 8 Z" fill="#d23c3c" stroke="#7d1515" stroke-width="1.4"/><rect x="10.3" y="22" width="3.4" height="9" fill="#e0a800" stroke="#7a5f10" stroke-width="1"/><path d="M5.5 35 Q12 29 18.5 35 Z" fill="#e0a800" stroke="#7a5f10" stroke-width="1"/><path d="M5.5 11 L18.5 11" stroke="#f6c7c7" stroke-width="1.2"/></svg>',
  };
  const SUIT_COL = { espada: '#1f4e8c', basto: '#2f6b1e', oro: '#9a6b00', copa: '#a11f1f' };
  const NUMS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const DECK = []; for (const s of SUITS) for (const n of NUMS) DECK.push([n, s]);
  function rank([n, s]){
    if (n === 1 && s === 'espada') return 14; if (n === 1 && s === 'basto') return 13; if (n === 7 && s === 'espada') return 12; if (n === 7 && s === 'oro') return 11;
    return { 3: 10, 2: 9, 1: 8, 12: 7, 11: 6, 10: 5, 7: 4, 6: 3, 5: 2, 4: 1 }[n];
  }
  function envido(h){
    const v = n => n <= 7 ? n : 0; let best = Math.max(...h.map(c => v(c[0])));
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (h[i][1] === h[j][1]) best = Math.max(best, 20 + v(h[i][0]) + v(h[j][0]));
    return best;
  }
  const META = 15;
  let T = null;   // partida de truco
  // ---- estado puro: se aplica igual en las dos compus ----
  function newHand(){
    const r = rng(T.seed + T.hand * 7919), d = DECK.slice();
    for (let i = d.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    const mano = T.hand % 2;   // 0: jugador A, 1: jugador B
    T.h = { hands: [d.slice(0, 3), d.slice(3, 6)], played: [[], []], rounds: [], mano, turn: mano, truco: 1, trucoBy: -1, trucoOwner: -1, pend: null, env: { done: false, chain: [], by: -1 }, over: false, log: '' };
  }
  function roundWinner(a, b, h, r){ const ra = rank(a), rb = rank(b); return ra > rb ? 0 : rb > ra ? 1 : -1; }
  function handWinner(h){
    const R = h.rounds;
    if (R.length >= 2){
      if (R[0] === -1 && R[1] !== -1) return R[1];
      if (R[0] !== -1 && R[1] === -1) return R[0];
      if (R[0] !== -1 && R[0] === R[1]) return R[0];
    }
    if (R.length === 3){ if (R[2] !== -1) return R[2]; if (R[0] !== -1) return R[0]; return h.mano; }
    if (R.length === 2 && R[0] === -1 && R[1] === -1) return -2;   // sigue a la tercera
    return -2;
  }
  const ENV_PTS = { e: 2, r: 3 };
  function addPts(p, n, why){ T.sc[p] = Math.min(META, T.sc[p] + n); T.h.log = `${T.names[p]} suma ${n} (${why})`; if (T.sc[p] >= META){ T.over = true; T.winner = p; } }
  function closeHand(winner, why){
    if (T.h.over) return; T.h.over = true;
    addPts(winner, T.h.truco, why || (T.h.truco > 1 ? 'truco' : 'la mano'));
    T.nextAt = performance.now() + 2600;
  }
  function act(p, a, c){
    const h = T.h; if (!h || h.over || T.over) return;
    const other = 1 - p;
    if (a === 'card'){
      if (h.pend || h.turn !== p || c == null || !h.hands[p][c]) return;
      const card = h.hands[p][c]; h.hands[p][c] = null; h.played[p].push(card);
      const r = h.rounds.length, myN = h.played[p].length, otN = h.played[other].length;
      if (myN === otN){
        const w = roundWinner(h.played[0][r], h.played[1][r]); h.rounds.push(w);
        const hw = handWinner(h);
        if (hw >= 0){ closeHand(hw); return; }
        h.turn = w >= 0 ? w : h.mano === p ? p : other;
        if (w === -1) h.turn = h.mano;
      } else h.turn = other;
      return;
    }
    if (a === 'mazo'){
      // solo en tu turno o cuando te toca responder un canto
      if (h.pend ? h.pend.to !== p : h.turn !== p) return;
      // si te vas en primera sin que se haya jugado el envido, el rival se lleva además 1 punto (el del envido que no se cantó)
      const extra = !h.env.done && h.rounds.length === 0 && h.pend?.type !== 'e' ? 1 : 0;
      if (extra){ addPts(other, 1, 'mazo en primera'); if (T.over){ h.over = true; T.nextAt = performance.now() + 2600; return; } }
      if (h.pend?.type === 'e'){ act(p, 'n'); if (T.over || h.over) return; }   // irse al mazo con un envido cantado es no quererlo
      closeHand(other, 'se fue al mazo'); h.log = `${T.names[p]} se fue al mazo: ${T.names[other]} suma ${h.truco + extra}${extra ? ' (1 de la mano + 1 del envido que no se jugó)' : ''}`; return;
    }
    // cantos de envido: solo en la primera ronda, antes de que el que canta tire su carta.
    // "El envido está primero": al que le cantan truco en primera (y todavía no tiró) puede contestar con envido; después sigue el truco.
    if (a === 'e' || a === 'r' || a === 'f'){
      const firstOk = !h.env.done && h.rounds.length === 0 && h.played[p].length === 0;
      const canStart = !h.pend && h.turn === p && firstOk && h.trucoBy < 0;
      const envPrimero = h.pend && h.pend.type === 't' && h.pend.to === p && h.pend.lvl === 2 && firstOk;
      const canRaise = h.pend && h.pend.type === 'e' && h.pend.to === p && !h.env.chain.includes('f') && !(a === 'e' && h.env.chain.filter(x => x === 'e').length >= 2) && !(a === 'e' && h.env.chain.includes('r')) && !(a === 'r' && h.env.chain.includes('r'));
      if (!canStart && !canRaise && !envPrimero) return;
      if (envPrimero){ h.env.susp = h.pend; h.pend = null; }
      h.env.chain.push(a); h.pend = { type: 'e', to: other, from: p, back: h.pend ? h.pend.back : h.turn };
      h.log = `${T.names[p]}: ¡${a === 'e' ? 'Envido' : a === 'r' ? 'Real envido' : 'Falta envido'}!`;
      return;
    }
    if (a === 't'){
      const lvl = h.truco;   // 1 → truco, 2 → retruco, 3 → vale cuatro
      const fresh = !h.pend && h.turn === p && lvl === 1 && h.trucoBy < 0;
      const raise = (!h.pend && h.turn === p && h.trucoOwner === p && lvl >= 2 && lvl < 4) || (h.pend && h.pend.type === 't' && h.pend.to === p && h.pend.lvl < 4);
      if (!fresh && !raise) return;
      const nl = h.pend && h.pend.type === 't' ? h.pend.lvl + 1 : lvl + 1;
      h.pend = { type: 't', to: other, from: p, lvl: nl, back: h.pend ? h.pend.back : h.turn }; h.trucoBy = p;
      h.log = `${T.names[p]}: ¡${nl === 2 ? 'Truco' : nl === 3 ? 'Retruco' : 'Vale cuatro'}!`;
      return;
    }
    if (a === 'q' || a === 'n'){
      if (!h.pend || h.pend.to !== p) return;
      const P2 = h.pend;
      if (P2.type === 'e'){
        const ch = h.env.chain;
        const accepted = ch.reduce((s, x) => s + (x === 'f' ? 0 : ENV_PTS[x]), 0);
        const prev = ch.length > 1 ? ch.slice(0, -1).reduce((s, x) => s + (x === 'f' ? 0 : ENV_PTS[x]), 0) : 1;
        h.env.done = true; h.pend = null; h.turn = P2.back;
        if (a === 'q'){
          const e0 = envido(T.h.hands0 || T.h.orig[0]), e1 = envido(T.h.hands1 || T.h.orig[1]);
          const w = e0 > e1 ? 0 : e1 > e0 ? 1 : h.mano;
          const pts = ch.includes('f') ? META - Math.max(T.sc[0], T.sc[1]) : accepted;
          h.log = `Envido: ${T.names[0]} ${e0} · ${T.names[1]} ${e1}`;
          addPts(w, pts, `envido ${w === 0 ? e0 : e1}`);
          h.log = `Envido: ${T.names[0]} tiene ${e0}, ${T.names[1]} tiene ${e1} → ${T.names[w]} +${pts}`;
        } else { addPts(P2.from, prev, 'no quiso el envido'); }
        if (T.over) T.nextAt = performance.now() + 2600;
        else if (h.env.susp){ h.pend = h.env.susp; h.env.susp = null; h.log += ` · sigue el truco: ${T.names[h.pend.to]} tiene que responder`; }
      } else {
        if (a === 'q'){ h.truco = P2.lvl; h.trucoOwner = p; h.pend = null; h.turn = P2.back; h.log = `${T.names[p]}: ¡Quiero!`; }
        else { h.truco = P2.lvl - 1; h.pend = null; closeHand(P2.from, 'no quiso'); }
      }
    }
  }
  // ---- red y control ----
  function tStart(e, from){
    if (T){ if (TRUCOS[e.tb]) tBusy[e.tb] = { m: e.m, t: performance.now(), ids: [e.a, e.b] }; for (const id of [e.a, e.b]) mp.setPeerSit?.(id, true); return; }   // otra pareja, en otra mesa
    const me = selfId(), mine = e.a === me || e.b === me, tb = TRUCOS[e.tb] ? e.tb : 0;
    tBusy[tb] = { m: e.m, t: performance.now(), ids: [e.a, e.b] }; for (const id of [e.a, e.b]) mp.setPeerSit?.(id, true);
    if (!mine) return;
    T = { m: e.m, tb, ids: [e.a, e.b], names: [e.na, e.nb], me: e.a === me ? 0 : 1, seed: e.seed >>> 0, hand: 0, sc: [0, 0], over: false, host: e.a, bot: e.b === 'bot', botT: 0 };
    newHand(); T.h.orig = [T.h.hands[0].slice(), T.h.hands[1].slice()];
    api.toFoot(); api.releaseMouse(); openUi();
  }
  function tNet(e, from){
    if (e.k === 'tstart'){ tStart(e, from); return; }
    const bi = tBusy.findIndex(b => b && b.m === e.m);
    if (bi >= 0) tBusy[bi].t = performance.now();
    if (e.k === 'tend'){ if (bi >= 0){ for (const id of tBusy[bi].ids || []) mp.setPeerSit?.(id, false); tBusy[bi] = null; } if (T && T.m === e.m) closeT(e.why); return; }
    if (!T || e.m !== T.m) return;
    if (e.k === 'tact'){ const p = e.p; if (T.ids[p] !== from && !(T.ids[p] === 'bot' && from === T.host)) return; act(p, e.a, e.c); renderUi(); }
  }
  function doAct(a, c){ if (!T) return; const o = { k: 'tact', m: T.m, p: T.me, a, c }; send(o); act(T.me, a, c); renderUi(); }
  function tTry(){
    if (T) return false;
    const s = api.state(), tb = tableAt(s.pos); if (!s.onFoot || tb < 0 || isTBusy(tb)) return false;
    const TRUCO = TRUCOS[tb];
    const other = (mp.getRemoteMarkers?.() || []).find(r => r.id && r.mode === 'foot' && Math.hypot(r.x - TRUCO[0], r.z - TRUCO[1]) < 2.6);
    const e = { k: 'tstart', tb, m: Math.random().toString(36).slice(2, 9), a: selfId(), na: mp.playerName || 'Vos', b: other ? other.id : 'bot', nb: other ? other.name : 'La compu', seed: Math.floor(Math.random() * 2 ** 31) };
    send(e); tStart(e, selfId());
    return true;
  }
  function closeT(why){
    if (!T) return;
    const t = T; T = null; ui.style.display = 'none'; api.setFoot(1, false); api.setSit(false);
    api.lockMouse();
    if (why) api.toast(why);
    if (t.over) penResults?.unshift?.({ icon: '🃏', name: 'Truco', txt: `${t.names[t.winner]} ganó ${t.sc[t.winner]} a ${t.sc[1 - t.winner]} (contra ${t.names[1 - t.winner]})`, at: Date.now() });
  }
  function tQuit(){ if (!T) return false; const e = { k: 'tend', m: T.m, why: `${T.names[T.me]} dejó la partida` }; send(e); tNet(e, selfId()); return true; }

  // ---- la compu ----
  function botMove(){
    const h = T.h, p = 1, other = 0; if (!h || h.over || T.over) return;
    const hand = h.hands[1].map((c, i) => c ? [c, i] : null).filter(Boolean);
    const strength = (T.h.orig[1]).reduce((s, c) => s + rank(c), 0), env = envido(T.h.orig[1]);
    const say = (a, c) => { const o = { k: 'tact', m: T.m, p, a, c }; send(o); act(p, a, c); renderUi(); };
    if (h.pend && h.pend.to === p){
      if (h.pend.type === 'e'){ if (env >= 31 && !h.env.chain.includes('r') && !h.env.chain.includes('f')) say('r'); else say(env >= 26 ? 'q' : 'n'); }
      else if (h.pend.lvl === 2 && !h.env.done && h.rounds.length === 0 && h.played[p].length === 0 && env >= 27){ say(env >= 31 ? 'r' : 'e'); }   // el envido está primero
      else { const won = h.rounds.filter(w => w === 1).length, best = Math.max(...hand.map(([c]) => rank(c)), 0); if (strength >= 30 && h.pend.lvl < 4 && Math.random() < .5) say('t'); else say(strength >= 22 || won && best >= 9 || best >= 12 ? 'q' : 'n'); }
      return;
    }
    if (h.turn !== p) return;
    if (!h.env.done && h.rounds.length === 0 && h.played[p].length === 0 && h.trucoBy < 0 && env >= 28 && Math.random() < .8){ say(env >= 31 ? 'r' : 'e'); return; }
    if (h.truco === 1 && h.trucoBy < 0 && strength >= 28 && Math.random() < .35){ say('t'); return; }
    const opp = h.played[other][h.played[p].length];
    let pick;
    if (opp){ const win = hand.filter(([c]) => rank(c) > rank(opp)).sort((a, b) => rank(a[0]) - rank(b[0])); pick = win[0] || hand.sort((a, b) => rank(a[0]) - rank(b[0]))[0]; }
    else { const s = hand.sort((a, b) => rank(a[0]) - rank(b[0])); pick = s[Math.floor(s.length / 2)]; }
    if (pick) say('card', pick[1]);
  }

  // ---- interfaz ----
  const css = document.createElement('style');
  css.textContent = `
  #truco{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);display:none;z-index:40;background:rgba(14,40,24,.95);color:#fff;border:2px solid #d9b44a;border-radius:14px;padding:12px 16px;width:min(640px,94vw);font-size:14px;box-shadow:0 10px 40px rgba(0,0,0,.55)}
  #truco .tr-top{display:flex;justify-content:space-between;align-items:center;font-weight:800}
  #truco .tr-row{display:flex;gap:8px;justify-content:center;margin:8px 0;min-height:86px;align-items:center}
  #truco .card{width:62px;height:92px;border-radius:7px;background:#f7f3e8;color:#222;position:relative;font-weight:900;border:2px solid #b8a77a;cursor:default;user-select:none;box-sizing:border-box;transition:transform .12s}
  #truco .card .n{position:absolute;left:5px;top:2px;font-size:17px;line-height:1}#truco .card .n2{position:absolute;right:5px;bottom:2px;font-size:17px;line-height:1;transform:rotate(180deg)}
  #truco .card svg{position:absolute;left:50%;top:50%;width:26px;height:44px;transform:translate(-50%,-50%)}
  #truco .card .s{position:absolute;left:0;right:0;bottom:-15px;text-align:center;font-size:10px;font-weight:700;color:#cfe8d6}
  #truco .tr-mid .card .s{display:none}#truco .tr-row.mine{margin-bottom:18px}

  #truco .card.back{background:repeating-linear-gradient(45deg,#8c1d1d,#8c1d1d 6px,#a83232 6px,#a83232 12px);border-color:#5a1010}
  #truco .card.play{cursor:pointer}#truco .card.play:hover{transform:translateY(-6px);border-color:#f2c21b}
  #truco .tr-mid{display:flex;gap:18px;justify-content:center}
  #truco .tr-mid .col{display:flex;flex-direction:column;gap:4px;align-items:center;font-size:11px;opacity:.85}
  #truco .tr-btns{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}
  #truco button{border:0;border-radius:7px;padding:7px 11px;font-weight:800;cursor:pointer;background:#f2c21b;color:#1a1a1a}
  #truco button.n{background:#c0392b;color:#fff}#truco button.g{background:#5b6570;color:#fff}
  #truco .tr-log{text-align:center;color:#ffe14a;font-weight:700;min-height:18px;margin-top:4px}`;
  document.head.appendChild(css);
  const ui = document.createElement('div'); ui.id = 'truco'; document.body.appendChild(ui);
  const cardHtml = (c, cls = "", i = -1) => c ? `<div class="card ${cls}" ${i >= 0 ? `data-i="${i}"` : ""} title="${c[0]} de ${c[1]}" style="color:${SUIT_COL[c[1]]}"><span class="n">${c[0]}</span>${SUIT_SVG[c[1]]}<span class="n2">${c[0]}</span><span class="s">${c[0]} de ${c[1]}</span></div>` : "";
  function openUi(){ ui.style.display = 'block'; renderUi(); }
  function renderUi(){
    if (!T) return;
    const h = T.h, me = T.me, op = 1 - me, my = h.hands[me], myTurn = h.turn === me && !h.pend && !h.over;
    const pendMe = h.pend && h.pend.to === me;
    let btn = '';
    if (pendMe){
      btn += `<button data-a="q">QUIERO</button><button class="n" data-a="n">NO QUIERO</button>`;
      if (h.pend.type === 'e'){ if (!h.env.chain.includes('f')){ if (h.env.chain.filter(x => x === 'e').length < 2 && !h.env.chain.includes('r')) btn += `<button data-a="e">ENVIDO</button>`; if (!h.env.chain.includes('r')) btn += `<button data-a="r">REAL ENVIDO</button>`; btn += `<button data-a="f">FALTA ENVIDO</button>`; } }
      else { if (h.pend.lvl < 4) btn += `<button data-a="t">${h.pend.lvl === 2 ? 'RETRUCO' : 'VALE CUATRO'}</button>`; if (h.pend.lvl === 2 && !h.env.done && h.rounds.length === 0 && h.played[me].length === 0) btn += `<button data-a="e" title="El envido está primero">ENVIDO</button><button data-a="r">REAL ENVIDO</button><button data-a="f">FALTA ENVIDO</button>`; }
    } else if (myTurn){
      if (!h.env.done && h.rounds.length === 0 && h.played[me].length === 0 && h.trucoBy < 0) btn += `<button data-a="e">ENVIDO</button><button data-a="r">REAL ENVIDO</button><button data-a="f">FALTA ENVIDO</button>`;
      if (h.truco === 1 && h.trucoBy < 0) btn += `<button data-a="t">TRUCO</button>`;
      else if (h.trucoOwner === me && h.truco >= 2 && h.truco < 4) btn += `<button data-a="t">${h.truco === 2 ? 'RETRUCO' : 'VALE CUATRO'}</button>`;
    }
    if (!h.over && !T.over && (myTurn || pendMe)) btn += `<button class="g" data-a="mazo">ME VOY AL MAZO</button>`;
    const status = T.over ? (T.winner === me ? '🏆 ¡Ganaste la partida!' : `Ganó ${esc(T.names[T.winner])}`) : h.over ? 'Mano terminada…' : pendMe ? 'Te cantaron: respondé' : h.pend ? `Esperando la respuesta de ${esc(T.names[op])}…` : myTurn ? 'Te toca: tirá una carta o cantá' : `Juega ${esc(T.names[op])}…`;
    ui.innerHTML = `<div class="tr-top"><span>🃏 TRUCO a ${META} · ${esc(T.names[me])} <span style="color:#ffe14a">${T.sc[me]}</span> - <span style="color:#ffe14a">${T.sc[op]}</span> ${esc(T.names[op])}</span><span style="font-size:11px;opacity:.7">${h.mano === me ? 'Sos mano' : 'Es mano el otro'} · Q: dejar</span></div>
      <div class="tr-row">${h.hands[op].map(c => c ? '<div class="card back"></div>' : '').join('')}</div>
      <div class="tr-mid">${[0, 1, 2].map(r => `<div class="col">${cardHtml(h.played[op][r]) || '<div class="card" style="opacity:.15"></div>'}${cardHtml(h.played[me][r]) || '<div class="card" style="opacity:.15"></div>'}<span>${h.rounds[r] == null ? '' : h.rounds[r] === -1 ? 'parda' : h.rounds[r] === me ? 'tuya' : 'de él'}</span></div>`).join('')}</div>
      <div class="tr-row mine">${my.map((c, i) => cardHtml(c, myTurn ? 'play' : '', i)).join('')}</div>
      <div class="tr-log">${esc(h.log || '')}</div><div style="text-align:center;font-size:12px;opacity:.8">${status}${h.truco > 1 ? ` · la mano vale ${h.truco}` : ''} · tu envido: ${envido(T.h.orig[me])}</div>
      <div class="tr-btns">${btn}</div>`;
  }
  ui.addEventListener('click', e => {
    if (!T) return;
    const c = e.target.closest('.card.play'); if (c){ doAct('card', +c.dataset.i); return; }
    const b = e.target.closest('button'); if (b) doAct(b.dataset.a);
  });
  function updateTruco(dt){
    tBusy.forEach((b, i) => { if (b && performance.now() - b.t > 120000) tBusy[i] = null; });
    if (!T) return;
    const TRUCO = TRUCOS[T.tb], [x, z] = [TRUCO[0] + (T.me ? 1.15 : -1.15), TRUCO[1]]; api.place(x, z, T.me ? -Math.PI / 2 : Math.PI / 2); api.setFoot(1, true); api.setSit(true);
    // el anfitrión hace jugar a la compu
    if (T.bot && T.host === selfId()){ T.botT += dt; if (T.botT > 1.3){ T.botT = 0; botMove(); } }
    // si el rival se fue de la sala
    const op = T.ids[1 - T.me];
    if (op !== 'bot' && mp.connected && !mp.getPeer?.(op)){ tBusy[T.tb] = null; closeT('El otro jugador se fue'); return; }
    if (!mp.connected && op !== 'bot'){ closeT('Se cortó la conexión'); return; }
    if (T.nextAt && performance.now() > T.nextAt){
      T.nextAt = 0;
      if (T.over){ const why = T.winner === T.me ? '¡Ganaste al truco!' : 'Perdiste al truco'; if (T.host === selfId()){ const e = { k: 'tend', m: T.m, why: '' }; send(e); } const t = T; closeT(why); if (tBusy[t.tb]?.m === t.m) tBusy[t.tb] = null; return; }
      T.hand++; newHand(); T.h.orig = [T.h.hands[0].slice(), T.h.hands[1].slice()]; renderUi();
    }
  }

  // ---------- general ----------
  function onNet(e, from){
    if (!e || e.t !== 'so') return;
    if (e.k[0] === 'm') mateNet(e, from);
    else if (e.k[0] === 't') tNet(e, from);
  }
  function prompt(){
    const s = api.state(); if (!s.onFoot) return '';
    if (T) return '';
    if (mySeat >= 0) return holder === selfId() ? 'Tenés el mate: E para devolverlo · Q para levantarte' : 'Q: levantarte de la ronda';
    if (Math.hypot(s.pos.x - MATE[0], s.pos.z - MATE[1]) < 3.6) return `E: sentarte a la ronda de mate (${seats.size}/${SEATS})`;
    const tb = tableAt(s.pos);
    if (tb >= 0) return isTBusy(tb) ? 'Esta mesa de truco está ocupada: probá en otra' : 'E: jugar al truco (si hay otro jugador al lado de la mesa, contra él; si no, contra la compu)';
    return '';
  }
  function keyE(){
    if (T) return true;
    if (mySeat >= 0){ passMate(); return true; }
    const s = api.state(); if (!s.onFoot) return false;
    if (Math.hypot(s.pos.x - MATE[0], s.pos.z - MATE[1]) < 3.6){ sit(); return true; }
    if (tableAt(s.pos) >= 0) return tTry();
    return false;
  }
  function keyQ(){ if (T) return tQuit(); if (mySeat >= 0){ stand(); return true; } return false; }
  function update(dt){
    updateMate(dt); updateTruco(dt);
    if ((boardT += dt) > 2){ boardT = 0; const p = api.state().pos; if (Math.hypot(p.x - BOARD[0], p.z - BOARD[1]) < 120) drawBoard(); }
  }
  return { update, onNet, prompt, keyE, keyQ, emote, applyLocal, get busy(){ return !!T || mySeat >= 0; }, get emoting(){ return emo > 0; }, _dbg: { get T(){ return T; }, act, renderUi } };
}
