// Penales en las canchas del pueblo (Club Rivadavia y Polideportivo): 1 contra 1, 2 contra 2 (o 3, 4...) o vos solo contra la compu.
// Círculo verde en el área → E para empezar con todos los que estén parados adentro. Se patea alternado, 5 por equipo y después muerte súbita.
// El arco se divide en 6 zonas (arriba / abajo × izquierda / medio / derecha). Cada uno elige la suya en secreto con A / D y W / S:
//   pateador: mantener Espacio carga la fuerza y al soltar queda elegido (si se pasa de la marca blanca, se va afuera);
//   arquero: Espacio confirma a dónde se tira.
// Cuando eligieron los dos se patea: si el arquero adivinó la zona, ataja; si no, es gol. Q abandona.
// Red: el que empieza (anfitrión) reparte los turnos, junta las dos elecciones y manda el resultado.
// Todo se simula en coordenadas de la cancha: s = de costado (a la derecha del arquero), y = altura, d = metros hacia la cancha desde la línea del arco.

const ARCO_MEDIO = 3.66, ARCO_ALTO = 2.44, R_PELOTA = .11, PUNTO = 11, G = 9.8;
const RONDAS = 5, MAX_PATADAS = 30;
const T_PREP = 2.0, T_RES = 2.6, T_LIMITE = 12;
const PASADO = .88;   // fuerza a partir de la cual se va afuera (la marca blanca de la barra)
const T_CARRERA = .35, T_RESULT = 1.6;
// zona = (c + 1) + 3 * r; c = -1 / 0 / 1 en s (a la derecha del arquero), r = 0 abajo / 1 arriba
const zc = z => (z % 3) - 1, zr = z => Math.floor(z / 3);
const zoneS = c => c * 2.4, zoneY = r => r ? 1.85 : .5;

export function createPenales(env) {
  const { THREE, scene, lam, mp, api } = env;

  // ---------- canchas ----------
  const mkField = (name, gx, gz, fx, fz, hw = ARCO_MEDIO, gh = ARCO_ALTO) => {
    const l = Math.hypot(fx, fz); fx /= l; fz /= l;
    return { name, gx, gz, fx, fz, rx: -fz, rz: fx, hw, gh, busy: '', y0: 0 };
  };
  const fZoneS = (f, c) => c * (f.hw * .655), fZoneY = (f, r) => r ? f.gh * .76 : f.gh * .20;
  const FIELDS = [
    mkField('Cancha del Club Rivadavia', 110.5, 108.5, 1, 0),
    mkField('Cancha del Polideportivo', -258, 460, -1, 0),
    mkField('Canchita de Bv. Independencia', -257.0, -393.25, 0, 1, 2.3, 2.15),
  ];
  const W = (f, s, y, d) => [f.gx + f.fx * d + f.rx * s, y + f.y0, f.gz + f.fz * d + f.rz * s];
  const CIRC_D = 17, CIRC_R = 3.2;
  for (const f of FIELDS){ f.y0 = 0; const p = W(f, 0, 0, PUNTO); f.y0 = api.groundY(p[0], p[2]) || .05; }

  // ---------- 3D: círculo de inscripción, pelota, zona elegida y muñeco de la compu ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
  function label(txt){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill();
    x.strokeStyle = '#3fd16a'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 42px system-ui, Segoe UI, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(4.6, 1.15, 1); return sp;
  }
  for (const f of FIELDS){
    const [cx, cy, cz] = W(f, 0, 0, CIRC_D), g = new THREE.Group(); g.position.set(cx, cy + .07, cz);
    const col = new THREE.Color('#3fd16a');
    g.add(new THREE.Mesh(new THREE.RingGeometry(CIRC_R - .3, CIRC_R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
    g.add(new THREE.Mesh(new THREE.CircleGeometry(CIRC_R - .3, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, depthWrite: false })));
    const colm = new THREE.Mesh(new THREE.CylinderGeometry(CIRC_R, CIRC_R, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, map: glowTex, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    colm.position.y = 1.2; g.add(colm);
    const lab = label('⚽ PENALES'); lab.position.y = 3.6; g.add(lab);
    scene.add(g); f.circleG = g; f.cx = cx; f.cz = cz;
  }
  // pelota con gajos blancos y negros
  const ballTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#1b1b1b';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++){ const px = i * 22 + (j % 2) * 11 + 4, py = j * 22 + 10; x.beginPath(); for (let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; x.lineTo(px + Math.cos(a) * 5, py + Math.sin(a) * 5); } x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ballM = new THREE.Mesh(new THREE.SphereGeometry(R_PELOTA, 16, 12), lam({ map: ballTex }));
  ballM.castShadow = true; ballM.visible = false; scene.add(ballM);
  // zona elegida pintada en el arco (solo la ve el que elige: amarilla el pateador, celeste el arquero)
  const aimMat = new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: .55, depthTest: false, side: THREE.DoubleSide });
  const aimM = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.1), aimMat);
  const aimEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.3, 1.1)), new THREE.LineBasicMaterial({ color: 0xffffff, depthTest: false }));
  aimEdge.renderOrder = 13; aimM.add(aimEdge);
  aimM.renderOrder = 12; aimM.visible = false; scene.add(aimM);
  // muñeco del arquero / pateador de la compu
  function makeBot(){
    const g = new THREE.Group(), M = c => lam({ color: c });
    const skin = M(0xc99a72), shirt = M(0xf08a1c), pants = M(0x1e1e1e), hair = M(0x161210);
    const part = (w, h, d, m, x, y, z, p = g) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; p.add(me); return me; };
    part(.5, .62, .28, shirt, 0, 1.12, 0); part(.48, .12, .27, pants, 0, .82, 0); part(.3, .32, .3, skin, 0, 1.63, 0); part(.324, .1, .33, hair, 0, 1.825, -.005);
    const limb = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); return p; };
    const legL = limb(-.13, .8), legR = limb(.13, .8);
    for (const L of [legL, legR]){ part(.21, .7, .23, pants, 0, -.35, 0, L); part(.22, .1, .32, M(0x1f1f1f), 0, -.75, .04, L); }
    const armL = limb(-.33, 1.4), armR = limb(.33, 1.4);
    for (const A of [armL, armR]){ part(.14, .55, .17, shirt, 0, -.27, 0, A); part(.13, .14, .14, M(0xeeeeee), 0, -.62, 0, A); }
    g.scale.setScalar(.96); g.visible = false; scene.add(g);
    return { g, legL, legR, armL, armR };
  }
  const BOT = makeBot();

  // ---------- DOM ----------
  const css = document.createElement('style');
  css.textContent = `
  body.inpen #street{display:none !important}
  #penHud{position:fixed;left:50%;top:10px;transform:translateX(-50%);display:none;z-index:26;pointer-events:none;background:rgba(12,18,26,.85);color:#fff;border-radius:12px;padding:7px 14px;text-align:center;border:1px solid rgba(255,255,255,.18);min-width:290px;max-width:92vw}
  #penHud .ph-t{font-size:11px;letter-spacing:.8px;opacity:.7}
  #penHud .ph-row{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:3px}
  #penHud .ph-team{font-weight:800;font-size:13px;min-width:96px;max-width:210px;line-height:1.2}
  #penHud .ph-sc{font-size:28px;font-weight:900;font-variant-numeric:tabular-nums}
  #penHud .ph-dots{font-size:13px;letter-spacing:2px;margin-top:1px}
  #penPick{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:none;z-index:26;pointer-events:none;background:rgba(12,18,26,.86);color:#fff;border-radius:12px;padding:8px 16px;text-align:center;border:1px solid rgba(255,255,255,.18);max-width:92vw}
  #penPick .ph-role{font-size:13px;font-weight:700;color:#ffe14a}
  #penPick .ph-st{margin-top:4px;font-size:12px;opacity:.85}
  #penPick .ph-grid{display:inline-grid;grid-template-columns:repeat(3,44px);grid-auto-rows:28px;gap:3px;margin-top:6px;padding:4px;border:4px solid #fff;border-bottom:none;border-radius:3px 3px 0 0}
  #penPick .ph-grid b{background:rgba(255,255,255,.09);border-radius:3px;font-size:15px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.45)}
  #penPick .ph-grid b.on{background:#ffe14a;color:#111}
  #penPick .ph-grid b.kp.on{background:#5fd0ff}
  #penPick .ph-grid b.on.ok{background:#3fd16a}
  #penPow{position:relative;margin:8px auto 0;width:240px;max-width:70vw;height:14px;background:rgba(255,255,255,.12);border-radius:7px;border:1px solid rgba(255,255,255,.32);display:none;overflow:hidden}
  #penPow u{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fd16a 0%,#f2c21b 70%,#e0453a 100%)}
  #penPow i{position:absolute;left:80%;top:0;bottom:0;width:2px;background:#fff}
  #penBig{position:fixed;left:50%;top:43%;transform:translate(-50%,-50%);font-size:52px;font-weight:900;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.75),0 0 3px #000;z-index:31;pointer-events:none;display:none;text-align:center;max-width:90vw}
  #penBig small{display:block;font-size:20px;font-weight:700}
  #penLobby{position:fixed;right:14px;top:228px;width:290px;display:none;flex-direction:column;gap:8px;background:rgba(12,18,26,.92);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:14px;padding:12px;z-index:26;font-size:13px;box-shadow:0 12px 32px rgba(0,0,0,.55)}
  #penLobby h3{margin:0;font-size:16px;letter-spacing:.3px}
  #penLobby .pl-sub{opacity:.78;font-size:11.5px;line-height:1.35}
  #penLobby .pl-box{background:rgba(255,255,255,.07);border-radius:8px;padding:7px 9px}
  #penLobby .pl-box b.t{display:block;font-size:11px;opacity:.7;letter-spacing:.6px;margin-bottom:4px}
  #penLobby .pl-btn{border:0;border-radius:8px;padding:10px;font-weight:800;font-size:15px;cursor:pointer;background:#2eb85c;color:#fff;width:100%}
  #penLobby .pl-btn:hover{filter:brightness(1.1)}
  #penLobby .pl-btn.gray{background:#5b6570}
  #penLobby .pl-hint{font-size:10.5px;opacity:.65}
  body.touch #penHud{top:8px;padding:5px 10px;min-width:220px}
  body.touch #penHud .ph-sc{font-size:22px}
  body.touch #penPick{bottom:10px;padding:6px 10px;max-width:48vw}
  body.touch #penPick .ph-role{font-size:11px}
  body.touch #penPick .ph-grid{grid-template-columns:repeat(3,34px);grid-auto-rows:22px}
  body.touch #penPick .ph-grid b{font-size:13px}
  body.touch #penBig{font-size:36px;top:44%}
  body.touch #penBig small{font-size:15px}
  body.nohud #penHud,body.nohud #penPick,body.nohud #penPow,body.nohud #penLobby{display:none !important}`;
  document.head.appendChild(css);
  const mk = id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const hudEl = mk('penHud'), pickEl = mk('penPick'), bigEl = mk('penBig'), lobbyEl = mk('penLobby');
  const pickBody = document.createElement('div');
  const powEl = document.createElement('div'); powEl.id = 'penPow';
  powEl.innerHTML = '<u></u><i></i>'; const powBar = powEl.querySelector('u');
  pickEl.appendChild(pickBody); pickEl.appendChild(powEl);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let bigT = 0;
  function big(txt, sub = '', t = 1.8){ bigEl.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : ''); bigEl.style.display = 'block'; bigT = t; }

  // ---------- estado ----------
  const selfId = () => (mp.connected && mp.selfId) || 'yo';
  const TEAM_NAMES = ['Rojo', 'Azul'], TEAM_COLS = ['#e0453a', '#3d8bfd'];
  let M = null;      // partido en el que estoy jugando (o mirando)
  let ball = null;   // { f, s, y, d, vs, vy, vd, t, live, save, touched, crossed, inNet }
  let keeper = null; // { id, s, dive: { t, c, r, s0 } | null }
  let shot = null;   // pateador local: { c, r, p, charging, locked }
  let kcur = null;   // arquero local: { c, r, locked }
  let prevK = {};
  const nameOf = id => id === 'bot' ? 'La compu' : (M?.pl.find(p => p[0] === id)?.[1] || 'Jugador');

  function inCircle(f){ const st = api.state(); return st.onFoot && Math.hypot(st.pos.x - f.cx, st.pos.z - f.cz) < CIRC_R; }
  function circleField(){ for (const f of FIELDS) if (!f.busy && !api.blocked?.(f) && inCircle(f)) return f; return null; }

  // jugadores (a pie) parados en el círculo de esa cancha
  function others(f){
    const out = [];
    for (const r of (mp.getRemoteMarkers?.() || [])){
      if (r.id && r.mode === 'foot' && Math.hypot(r.x - f.cx, r.z - f.cz) < CIRC_R + .6) out.push([r.id, r.name]);
    }
    return out;
  }

  function send(o){ o.t = 'pen'; mp.sendRace?.(o); }
  // manda a todos y lo procesa acá también (sirve igual sin conexión)
  function emit(o){ send(o); handle(o, selfId()); }

  // ---------- sala de espera (sistema de PREPARADO / LISTO como en las carreras) ----------
  const lobbies = FIELDS.map(() => new Map());
  let inField = null, myReady = false, lobT = 0, goT = 0, lobKey = '';
  function lobbyMembers(f){
    const fi = FIELDS.indexOf(f), now = performance.now(), out = [], map = lobbies[fi];
    if (inField === f) out.push({ id: selfId(), name: mp.playerName || 'Vos', ready: myReady, me: true });
    for (const [id, v] of map){ if (now - v.t < 4500 && mp.getPeer?.(id)) out.push({ id, name: v.name, ready: v.ready, me: false }); }
    for (const [id, nm] of others(f)){ if (!out.some(m => m.id === id)) out.push({ id, name: nm, ready: false, me: false }); }
    return out.sort((a, b) => a.id < b.id ? -1 : 1);
  }
  function sendLob(f, inside){
    if (!f || !mp.connected) return;
    send({ k: 'lob', f: FIELDS.indexOf(f), in: inside ? 1 : 0, rd: inside && myReady ? 1 : 0, n: (mp.playerName || 'Vos').slice(0, 18) });
  }
  function refreshLobby(){
    if (!inField || M){ lobbyEl.style.display = 'none'; lobKey = ''; return; }
    const f = inField, mem = lobbyMembers(f);
    const modeTxt = mem.length === 1 ? 'Vos contra la compu (si se paran más, juegan entre ustedes)' : `${Math.ceil(mem.length / 2)} contra ${Math.floor(mem.length / 2)} · 5 penales por equipo`;
    const act = myReady
      ? `<div class="pl-box">✅ Listo. ${mem.length > 1 ? 'Esperando que estén todos listos…' : 'Empezando…'}</div><button class="pl-btn gray" data-a="toggle">CANCELAR</button>`
      : `<button class="pl-btn" data-a="toggle">LISTO</button><div class="pl-hint">Tecla L o E · Salí del círculo para cancelar</div>`;
    const html = `<h3>⚽ Penales</h3>
      <div class="pl-sub">${esc(f.name)} · ${modeTxt}.</div>
      <div class="pl-box"><b class="t">EN EL CÍRCULO (${mem.length})</b>${mem.map(m => `<div>${esc(m.name)}${m.me ? ' (vos)' : ''} ${m.ready ? '✅' : '⏳'}</div>`).join('')}</div>${act}`;
    if (html !== lobKey){ lobbyEl.innerHTML = html; lobKey = html; }
    lobbyEl.style.display = 'flex';
  }
  function toggleReady(){
    if (M || !api.canAct()) return false;
    const f = inField || circleField(); if (!f || api.blocked?.(f)) return false;
    if (inField !== f){ inField = f; myReady = false; }
    myReady = !myReady; lobT = 0; goT = 0;
    sendLob(f, true); refreshLobby();
    return true;
  }
  lobbyEl.addEventListener('click', e => { if (e.target.closest('button[data-a="toggle"]')) toggleReady(); });
  addEventListener('keydown', e => {
    if (e.code === 'KeyL' && !e.repeat && inField && !M && api.canAct()){ e.preventDefault(); toggleReady(); }
  });
  function tryStart(){ return toggleReady(); }
  function stepLobby(dt){
    const cur = M ? null : circleField();
    if (cur !== inField){
      if (inField) sendLob(inField, false);
      inField = cur; myReady = false; lobT = 0; goT = 0;
      if (inField) sendLob(inField, true);
      refreshLobby();
    }
    if (!inField) return;
    if ((lobT += dt) >= 1.2){ lobT = 0; sendLob(inField, true); }
    refreshLobby();
    const mem = lobbyMembers(inField);
    if (!mem.length || !mem.every(m => m.ready)){ goT = 0; return; }
    if (mem[0].id !== selfId()) return;
    goT += dt;
    if (goT < (mem.length > 1 ? .6 : .3)) return;
    goT = 0;
    const pl = mem.slice(0, 12).map((m, i) => [m.id, String(m.name).slice(0, 18), i % 2]);
    emit({ k: 'start', m: Math.random().toString(36).slice(2, 9), f: FIELDS.indexOf(inField), pl, b: pl.length === 1 ? 1 : 0, h: selfId() });
  }

  function teamOf(id){ if (id === 'bot') return 1; const p = M.pl.find(q => q[0] === id); return p ? p[2] : -1; }
  function members(team){ const l = M.pl.filter(p => p[2] === team).map(p => p[0]); if (!l.length) l.push('bot'); return l; }
  function turnOf(n){
    const team = n % 2, round = Math.floor(n / 2), A = members(team), B = members(1 - team);
    return { team, sh: A[round % A.length], kp: B[round % B.length] };
  }
  // ¿ya está definido? (5 por equipo y, si empatan, muerte súbita de a pares)
  function decided(){
    const kA = M.hist[0].length, kB = M.hist[1].length;
    const [a, b] = M.goals;
    const RO = M.rondas;
    if (kA <= RO && kB <= RO){
      const remA = RO - kA, remB = RO - kB;
      return a > b + remB || b > a + remA;
    }
    return kA === kB && a !== b;
  }

  // ---------- red ----------
  // rondas: 5 por equipo, o las que hagan falta para que pateen todos (6 contra 6: 6 rondas)
  const newMatch = (e, f, mine) => ({ rondas: Math.max(RONDAS, Math.ceil(e.pl.length / 2)), m: e.m, f, pl: e.pl, host: e.h, mine, bots: !!e.b, goals: [0, 0], hist: [[], []], n: -1, phase: 'prep', t0: performance.now(), t: 0, kickT: 0, pk: { sh: null, kp: null } });
  function handle(e, from){
    for (const f of FIELDS) if (f.busy && f.busy === e.m) f.busyT = performance.now();
    if (e.k === 'lob'){
      const map = lobbies[e.f]; if (!map || from === selfId()) return;
      if (e.in) map.set(from, { ready: !!e.rd, name: String(e.n || mp.getPeer?.(from)?.name || 'Jugador').slice(0, 18), t: performance.now() });
      else map.delete(from);
      if (inField === FIELDS[e.f]) refreshLobby();
      return;
    }
    if (e.k === 'start'){
      if (lobbies[e.f]) lobbies[e.f].clear();
      if (inField === FIELDS[e.f]){ inField = null; myReady = false; refreshLobby(); }
      if (FIELDS[e.f]) FIELDS[e.f].busyT = performance.now();
      const f = FIELDS[e.f]; if (!f) return;
      f.busy = e.m;
      const me = selfId(), mine = e.pl.some(p => p[0] === me);
      if (M && M.mine && M.m !== e.m) return;   // ya estoy en otro
      if (!mine){ if (!M) M = newMatch(e, f, false); return; }
      M = newMatch(e, f, true);
      api.toFoot();
      api.sfx('spawn');
      big('⚽ PENALES', e.pl.length === 1 ? 'Vos contra la compu' : `${e.pl.length} jugadores · ${f.name}`, 2.2);
      if (M.host === me) setTimeout(() => nextTurn(0), 1600);
      return;
    }
    if (e.k === 'end') for (const f of FIELDS) if (f.busy === e.m) f.busy = '';
    if (!M || e.m !== M.m) return;
    if (e.k === 'turn'){
      Object.assign(M, { resNext: false, n: e.n, sh: e.sh, kp: e.kp, phase: 'prep', t0: performance.now(), t: 0, kickT: 0, resSent: false, kickSent: false, kick: null, pk: { sh: null, kp: null } });
      ball = { f: M.f, s: 0, y: R_PELOTA, d: PUNTO, vs: 0, vy: 0, vd: 0, t: 0, live: false };
      keeper = { id: e.kp, s: 0, dive: null };
      shot = null; kcur = null;
      // la compu elige después de pensar un poco
      M.botSh = e.sh === 'bot' ? 2.2 + Math.random() * 2 : 0;
      M.botKp = e.kp === 'bot' ? 1.4 + Math.random() * 3 : 0;
      for (const p of M.pl) mp.setPeerPose?.(p[0], 0, false);
      if (M.mine) big(e.sh === selfId() ? '¡PATEÁS VOS!' : e.kp === selfId() ? '¡ATAJÁS VOS!' : `Patea ${nameOf(e.sh)}`, `${nameOf(e.sh)} contra ${nameOf(e.kp)}`, 1.6);
      return;
    }
    if (e.k === 'pick'){   // alguien eligió su zona (los demás solo ven que ya eligió)
      if (e.n !== M.n || M.phase !== 'prep') return;
      if (e.r === 'sh' && !M.pk.sh) M.pk.sh = { z: e.z, p: e.p };
      if (e.r === 'kp' && M.pk.kp == null) M.pk.kp = e.z;
      if (from !== selfId() && M.mine) api.sfx('bump');
      tryKick();
      return;
    }
    if (e.k === 'kick'){
      if (!ball || e.n !== M.n || M.phase !== 'prep') return;
      M.phase = 'shot'; M.kick = e; M.kickT = 0; M.kickW = performance.now();
      ball.save = e.w === 'atajo';
      keeper.dive = { t: -(T_CARRERA + .04), c: zc(e.kz), r: zr(e.kz), s0: keeper.s };
      if (shot) shot.locked = true;
      if (kcur) kcur.locked = true;
      return;
    }
    if (e.k === 'res'){
      if (e.n !== M.n || M.phase === 'res') return;
      M.phase = 'res'; M.t0 = performance.now(); M.t = 0;
      const team = e.n % 2;
      if (e.g) M.goals[team]++;
      M.hist[team].push(e.g ? 1 : 0);
      const txt = e.g ? '¡GOOOL!' : e.w === 'atajo' ? '¡ATAJÓ!' : '¡AFUERA!';
      if (M.mine){ big(txt, `${TEAM_NAMES[0]} ${M.goals[0]} - ${M.goals[1]} ${TEAM_NAMES[1]}`, 2.2); api.sfx(e.g ? 'goal' : 'miss'); }
      return;   // el turno siguiente lo da el anfitrión en update()
    }
    if (e.k === 'quit'){ dropPlayer(e.id); return; }
    if (e.k === 'end') finish('');
  }
  // alguien abandonó o se fue de la sala: si queda gente en los dos equipos, el partido sigue sin él
  function dropPlayer(id){
    if (!M.pl.some(p => p[0] === id)) return;
    const who = nameOf(id), f = M.f, m = M.m, left = M.pl.filter(p => p[0] !== id);
    const sigue = !M.bots && left.some(p => p[2] === 0) && left.some(p => p[2] === 1);
    if (!sigue || id === selfId()){ finish(id === selfId() ? 'Abandonaste' : `${who} abandonó`); if (sigue){ f.busy = m; f.busyT = performance.now(); } return; }
    M.pl = left; mp.setPeerPose?.(id, 0, false);
    if (M.host === id) M.host = left.map(p => p[0]).sort()[0];
    if (M.mine) big(`${who} se fue`, 'El partido sigue', 1.6);
    if (M.host === selfId() && M.n >= 0 && M.phase === 'prep' && (M.sh === id || M.kp === id)) nextTurn(M.n);   // le tocaba a él: va otro
  }
  function onNet(e, from){ if (e && e.t === 'pen') handle(e, from); }

  // el anfitrión: cuando eligieron los dos, se patea
  function tryKick(){
    if (!M || M.host !== selfId() || M.kickSent || M.phase !== 'prep' || !M.pk.sh || M.pk.kp == null) return;
    M.kickSent = true;
    const { z, p } = M.pk.sh, kz = M.pk.kp, c = zc(z), r = zr(z), R = () => Math.random() - .5;
    let w, ts, ty;
    const f = M.f;
    if (p > PASADO){
      // le pegó muy fuerte: arriba del travesaño o, si era abajo a un costado, afuera del palo
      w = 'afuera';
      if (r || !c){ ts = fZoneS(f, c) + R() * .6; ty = f.gh + .55 + Math.random() * (p - PASADO) * 6; }
      else { ts = c * (f.hw + .5 + Math.random() * .9); ty = .3 + Math.random() * .7; }
    } else {
      w = kz === z ? 'atajo' : 'gol';
      ts = fZoneS(f, c) + R() * (f.hw * .15); ty = fZoneY(f, r) + R() * (f.gh * .14);
    }
    emit({ k: 'kick', m: M.m, n: M.n, z, p: +p.toFixed(3), kz, w, tg: [+ts.toFixed(2), +ty.toFixed(2)] });
  }

  function nextTurn(n){
    if (!M || M.host !== selfId()) return;
    const t = turnOf(n);
    emit({ k: 'turn', m: M.m, n, sh: t.sh, kp: t.kp });
  }

  function finish(why){
    if (!M) return;
    const f = M.f, mine = M.mine, [a, b] = M.goals;
    f.busy = '';
    if (mine){
      const myTeam = teamOf(selfId());
      if (why) big('Penales cancelados', why, 2.6);
      else if (a === b) big('EMPATE', `${a} - ${b}`, 3.2);
      else {
        const win = a > b ? 0 : 1;
        big(win === myTeam ? '🏆 ¡GANASTE!' : 'Perdiste', `${TEAM_NAMES[0]} ${a} - ${b} ${TEAM_NAMES[1]}`, 3.4);
        api.sfx(win === myTeam ? 'fin' : 'miss');
      }
      // queda parado afuera del círculo, mirando el arco
      const [x, , z] = W(f, 4, 0, CIRC_D + 5);
      api.place(x, z, Math.atan2(-f.fx, -f.fz));
      for (const p of M.pl) mp.setPeerPose?.(p[0], 0, false);
    }
    M = null; ball = null; keeper = null; shot = null; kcur = null;
    document.body.classList.remove('inpen');
    ballM.visible = false; aimM.visible = false; BOT.g.visible = false; hudEl.style.display = 'none'; pickEl.style.display = 'none'; powEl.style.display = 'none';
  }

  function quit(){
    if (!M || !M.mine) return false;
    emit({ k: 'quit', m: M.m, id: selfId() });
    return true;
  }

  // ---------- pateada: la pelota sale del punto hacia el blanco que mandó el anfitrión ----------
  function launchBall(k){
    const [ts, ty] = k.tg, speed = 12 + 16 * Math.min(1.1, k.p);
    const t = Math.hypot(ts, PUNTO) / speed;
    Object.assign(ball, { s: 0, y: R_PELOTA, d: PUNTO, vs: ts / t, vy: (ty - R_PELOTA) / t + .5 * G * t, vd: -PUNTO / t, t: 0, live: true });
    api.sfx('kick');
  }

  // ---------- el arquero se tira a su zona ----------
  function diveAt(dv){
    const t = Math.max(0, dv.t), c = dv.c, r = dv.r, sc = M ? M.f.hw / ARCO_MEDIO : 1;
    const ds = (c * 2.15 * sc - dv.s0) * (1 - Math.exp(-t * 6));
    const v0 = r ? (c ? 4.2 : 5.2) : (c ? 1.7 : 0), h = Math.max(0, v0 * t - .5 * G * t * t);
    const lean = c * Math.min(1, t / .2) * (r ? 1.0 : 1.35);
    return { s: dv.s0 + ds, h, lean };
  }
  function keeperPose(){
    if (!keeper) return { s: 0, h: 0, lean: 0, arms: false };
    if (keeper.dive && keeper.dive.t > 0){ const q = diveAt(keeper.dive); return { ...q, arms: true }; }
    return { s: keeper.s, h: 0, lean: 0, arms: false };
  }

  // ---------- física de la pelota ----------
  function stepBall(dt){
    if (!ball || !ball.live) return;
    const n = 6, h = dt / n;
    for (let i = 0; i < n; i++){
      const d0 = ball.d;
      ball.vy -= G * h;
      ball.s += ball.vs * h; ball.y += ball.vy * h; ball.d += ball.vd * h;
      // piso
      if (ball.y < R_PELOTA){ ball.y = R_PELOTA; if (ball.vy < 0) ball.vy = -ball.vy * .5; ball.vs *= .97; ball.vd *= .97; if (Math.abs(ball.vy) < .4) ball.vy = 0; }
      // atajada: rebota en las manos del arquero
      if (ball.save && !ball.touched && ball.d <= .5){
        ball.touched = true; ball.d = .5;
        ball.vd = 2 + Math.random() * 2; ball.vs = -ball.vs * .15 + (Math.random() - .5) * 2; ball.vy = Math.abs(ball.vy) * .3 + 1;
        api.sfx('save');
      }
      // cruza la línea
      const hw = M.f.hw, gh = M.f.gh;
      if (d0 > 0 && ball.d <= 0 && !ball.crossed){
        ball.crossed = true;
        ball.inNet = Math.abs(ball.s) < hw - R_PELOTA && ball.y < gh - R_PELOTA;
      }
      // red
      if (ball.inNet){
        if (ball.d < -1.7){ ball.d = -1.7; ball.vd = -ball.vd * .1; ball.vs *= .4; ball.vy *= .5; }
        if (Math.abs(ball.s) > hw - R_PELOTA){ ball.s = Math.sign(ball.s) * (hw - R_PELOTA); ball.vs *= -.2; }
        if (ball.y > gh - R_PELOTA){ ball.y = gh - R_PELOTA; ball.vy = -Math.abs(ball.vy) * .2; }
      }
    }
    ball.t += dt;
    if (ball.d < -30 || ball.d > 40 || Math.abs(ball.s) > 40){ ball.vs = ball.vd = ball.vy = 0; }
  }

  // ---------- control del jugador (reemplaza la caminata mientras juega) ----------
  function controls(){ return !!(M && M.mine); }
  // mover la zona elegida: izquierda / derecha según cómo ve el arco cada uno en pantalla
  function moveCursor(cur, keys, leftIsPlusS){
    const hit = (...codes) => codes.some(c => keys[c] && !prevK[c]);
    const dx = (hit('KeyD', 'ArrowRight') ? 1 : 0) - (hit('KeyA', 'ArrowLeft') ? 1 : 0);
    if (dx) cur.c = Math.max(-1, Math.min(1, cur.c + (leftIsPlusS ? -dx : dx)));
    if (hit('KeyW', 'ArrowUp')) cur.r = 1;
    if (hit('KeyS', 'ArrowDown')) cur.r = 0;
  }
  function lockShot(){
    shot.locked = true; shot.charging = false;
    emit({ k: 'pick', m: M.m, n: M.n, r: 'sh', z: (shot.c + 1) + 3 * shot.r, p: +Math.min(1.1, shot.p).toFixed(3) });
  }
  function showAim(f, cur, col, op){
    const [ax, ay, az] = W(f, fZoneS(f, cur.c), fZoneY(f, cur.r) + (cur.r ? .05 : .1), .08);
    aimM.scale.set(f.hw / ARCO_MEDIO, f.gh / ARCO_ALTO, 1);
    aimM.position.set(ax, ay, az); aimM.rotation.set(0, Math.atan2(f.fx, f.fz), 0);
    aimMat.color.setHex(col); aimMat.opacity = op; aimM.visible = true;
  }
  function foot(dt, keys){
    const f = M.f, me = selfId(), P = api.player();
    const faceIn = Math.atan2(f.fx, f.fz), faceOut = Math.atan2(-f.fx, -f.fz);
    let s = 0, d = 0, face = faceOut, y = 0, lean = 0, arms = false, legKick = 0;
    const canPick = M.phase === 'prep' && M.n >= 0 && M.t > T_PREP * .5 && api.canAct();
    const showing = M.phase === 'prep' && M.n >= 0 && M.t > T_PREP * .5;
    aimM.visible = false; powEl.style.display = 'none';
    if (M.sh === me){
      // pateador: elige zona y fuerza
      if (!shot) shot = { c: 0, r: 0, p: 0, charging: false, locked: false };
      if (canPick && !shot.locked){
        if (!shot.charging) moveCursor(shot, keys, true);   // mirando al arco, su izquierda es la derecha del arquero
        if (keys.Space){ shot.charging = true; shot.p = Math.min(1.1, shot.p + dt * .95); if (M.t > T_LIMITE + 3) lockShot(); }
        else if (shot.charging) lockShot();
        else if (M.t > T_LIMITE){ shot.p = .5; lockShot(); }
      }
      const run = M.phase === 'shot' ? M.kickT : -1;
      const back = run >= 0 ? Math.max(.35, 2.2 - run * 6) : 2.2;
      d = PUNTO + back; s = run >= 0 ? -.3 : -.4;
      legKick = run >= .2 ? Math.min(1, (run - .2) * 7) : 0;
      if (showing) showAim(f, shot, 0xffe14a, shot.locked ? .3 : .55);
      if (showing && (shot.charging || shot.locked)){ powEl.style.display = 'block'; powBar.style.width = Math.min(100, shot.p / 1.1 * 100) + '%'; }
    } else if (M.kp === me){
      // arquero: elige a dónde tirarse
      if (!kcur) kcur = { c: 0, r: 0, locked: false };
      if (canPick && !kcur.locked){
        moveCursor(kcur, keys, false);   // de espaldas al arco: su izquierda es su izquierda
        if ((keys.Space && !prevK.Space) || M.t > T_LIMITE){ kcur.locked = true; emit({ k: 'pick', m: M.m, n: M.n, r: 'kp', z: (kcur.c + 1) + 3 * kcur.r }); api.sfx('dive'); }
      }
      if (showing) showAim(f, kcur, 0x5fd0ff, kcur.locked ? .3 : .55);
      const q = keeperPose(); s = q.s; d = .25; y = q.h; lean = q.lean; arms = q.arms || M.phase === 'shot'; face = faceIn;
    } else {
      // esperando su turno: parado en la medialuna mirando el arco
      const idx = M.pl.findIndex(p => p[0] === me);
      s = (idx % 2 ? 1 : -1) * (3 + Math.floor(idx / 2) * 1.6); d = PUNTO + 9;
    }
    prevK = {}; for (const c of ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']) prevK[c] = !!keys[c];
    const [x, gy, z] = W(f, s, y, d);
    api.place(x, z, face, gy);
    P.g.position.set(x, gy, z); P.g.rotation.set(0, face, lean);
    P.legL.rotation.x = 0; P.legR.rotation.x = -legKick * 1.3;
    P.armL.rotation.x = P.armR.rotation.x = arms ? -2.9 : 0;
    // cámara
    if (M.sh === me) api.view(.3, 5.8, faceOut + Math.PI);
    else if (M.kp === me) api.view(.2, 3.4, faceIn + Math.PI);
    else api.view(.3, 6, faceOut + Math.PI);
  }

  // ---------- loop ----------
  function update(dt){
    if (bigT > 0){ bigT -= dt; if (bigT <= 0) bigEl.style.display = 'none'; }
    const now = performance.now();
    for (const f of FIELDS){ if (f.busy && (!M || M.f !== f) && now - (f.busyT || 0) > 40000) f.busy = ''; f.circleG.visible = !f.busy && !api.blocked?.(f); }
    if (!M){ stepLobby(dt); return; }
    M.t = (now - M.t0) / 1000;
    if (M.phase === 'shot') M.kickT = (now - M.kickW) / 1000;
    // gente que se fue de la sala: la saca el anfitrión (y si se fue él, el de menor id de los que quedan)
    if (mp.connected || M.pl.length > 1){
      const here = M.pl.filter(p => p[0] === selfId() || mp.getPeer?.(p[0]));
      if (!mp.connected || !here.length){ finish('Se cortó la conexión'); return; }
      if (here.length < M.pl.length){
        const gone = M.pl.find(p => !here.includes(p))[0], boss = here.some(p => p[0] === M.host) ? M.host : here.map(p => p[0]).sort()[0];
        if (boss === selfId()){ emit({ k: 'quit', m: M.m, id: gone }); return; }
      }
    }
    if (M.host === selfId() && M.n < 0 && M.t > 4){ M.t0 = now; nextTurn(0); return; }   // el anfitrión se fue antes de empezar
    if (M.host === selfId() && M.phase === 'res' && M.t > T_RES && !M.resNext){
      M.resNext = true;
      if (decided() || M.n + 1 >= Math.max(MAX_PATADAS, M.rondas * 2 + 10)) emit({ k: 'end', m: M.m }); else nextTurn(M.n + 1);
      return;
    }
    if (M.host === selfId() && M.n >= 0){
      if (M.phase === 'prep'){
        // la compu elige
        if (M.botSh && M.t > M.botSh && !M.pk.sh){ M.botSh = 0; emit({ k: 'pick', m: M.m, n: M.n, r: 'sh', z: Math.floor(Math.random() * 6), p: +(.4 + Math.random() * .58).toFixed(3) }); }
        if (M.botKp && M.t > M.botKp && M.pk.kp == null){ M.botKp = 0; emit({ k: 'pick', m: M.m, n: M.n, r: 'kp', z: Math.floor(Math.random() * 6) }); }
        // alguien no contesta: se elige al azar por él
        if (M.t > T_LIMITE + 6 && !M.kickSent){
          if (!M.pk.sh) M.pk.sh = { z: Math.floor(Math.random() * 6), p: .5 };
          if (M.pk.kp == null) M.pk.kp = Math.floor(Math.random() * 6);
          tryKick();
        }
      }
      // resultado cuando la pelota ya llegó
      if (M.phase === 'shot' && !M.resSent && M.kickT > T_RESULT){ M.resSent = true; const w = M.kick.w; emit({ k: 'res', m: M.m, n: M.n, g: w === 'gol' ? 1 : 0, w }); }
    }
    if (M.phase === 'shot' && M.kick && ball && !ball.live && M.kickT >= T_CARRERA) launchBall(M.kick);
    if (keeper && keeper.dive) keeper.dive.t += dt;
    stepBall(dt);
    // pelota
    if (ball){
      const [x, y, z] = W(ball.f, ball.s, ball.y, ball.d);
      ballM.visible = true; ballM.position.set(x, y, z);
      ballM.rotation.x -= ball.vd * dt * 6; ballM.rotation.z += ball.vs * dt * 6;
    }
    // arquero / pateador de la compu
    const f = M.f;
    if (M.kp === 'bot' || M.sh === 'bot'){
      BOT.g.visible = true;
      if (M.kp === 'bot'){
        if (!keeper.dive && M.phase !== 'res'){ keeper.s += (Math.sin(M.t * 1.7) * .3 - keeper.s) * Math.min(1, dt * 2); }
        const q = keeperPose(), [x, y, z] = W(f, q.s, q.h, .25);
        BOT.g.position.set(x, y, z); BOT.g.rotation.set(0, Math.atan2(f.fx, f.fz), q.lean);
        BOT.armL.rotation.x = BOT.armR.rotation.x = q.arms || M.phase === 'shot' ? -2.9 : 0; BOT.legR.rotation.x = 0;
      } else {
        const run = M.phase === 'shot' ? M.kickT : -1, back = run >= 0 ? Math.max(.35, 2.2 - run * 6) : 2.2;
        const [x, y, z] = W(f, -.4, 0, PUNTO + back);
        BOT.g.position.set(x, y, z); BOT.g.rotation.set(0, Math.atan2(-f.fx, -f.fz), 0);
        BOT.armL.rotation.x = BOT.armR.rotation.x = 0; BOT.legR.rotation.x = run >= .2 ? -1.3 * Math.min(1, (run - .2) * 7) : 0;
      }
    } else BOT.g.visible = false;
    // arquero remoto: inclinado cuando se tira
    if (keeper && keeper.id !== 'bot' && keeper.id !== selfId()){ const q = keeperPose(); mp.setPeerPose?.(keeper.id, q.lean, q.arms); }
    if (M.mine) drawHud();
  }

  // grilla del arco como la ve cada uno en pantalla (el pateador desde la cancha, el arquero de espaldas al arco)
  const ARROWS = ['↖', '↑', '↗', '↙', '↓', '↘'];
  function gridHtml(cur, cls, leftIsPlusS){
    const cols = leftIsPlusS ? [1, 0, -1] : [-1, 0, 1];
    let h = '<div class="ph-grid">';
    for (const r of [1, 0]) cols.forEach((c, i) => {
      const on = cur && cur.c === c && cur.r === r;
      h += `<b class="${cls}${on ? ' on' : ''}${on && cur.locked ? ' ok' : ''}">${ARROWS[(1 - r) * 3 + i]}</b>`;
    });
    return h + '</div>';
  }
  function drawHud(){
    const dots = t => { const h = M.hist[t], out = []; for (let i = 0; i < Math.max(M.rondas, h.length); i++) out.push(i < h.length ? (h[i] ? '<b style="color:#3fd16a">●</b>' : '<b style="color:#e0453a">✕</b>') : '○'); return out.join(''); };
    const names = t => M.pl.filter(p => p[2] === t).map(p => esc(p[1])).join(', ') || 'La compu';
    const me = selfId(), prep = M.phase === 'prep' && M.n >= 0;
    const ya = (who, done) => `${esc(nameOf(who))}: ${done ? '<b style="color:#3fd16a">ya eligió ✔</b>' : 'pensando…'}`;
    let role = '', extra = '';
    if (prep && M.sh === me){
      role = shot && shot.locked ? '¡Elegiste! Esperando al arquero…' : shot && shot.charging ? 'Soltá Espacio para patear (si pasás la marca blanca, se va afuera)' : 'Elegí la zona con A/D y W/S · mantené Espacio para la fuerza';
      extra = gridHtml(shot, 'sh', true) + `<div class="ph-st">${ya(M.kp, M.pk.kp != null)}</div>`;
    } else if (prep && M.kp === me){
      role = kcur && kcur.locked ? '¡Elegiste! Esperando al pateador…' : 'Elegí a dónde tirarte con A/D y W/S · Espacio confirma';
      extra = gridHtml(kcur, 'kp', false) + `<div class="ph-st">${ya(M.sh, !!M.pk.sh)}</div>`;
    } else if (prep){
      role = `Patea ${esc(nameOf(M.sh))} · ataja ${esc(nameOf(M.kp))}`;
      extra = `<div class="ph-st">${ya(M.sh, !!M.pk.sh)} · ${ya(M.kp, M.pk.kp != null)}</div>`;
    }
    document.body.classList.add('inpen');
    hudEl.style.display = 'block';
    hudEl.innerHTML = `<div class="ph-t">⚽ PENALES · ${esc(M.f.name.toUpperCase())} · Q: abandonar</div>
      <div class="ph-row"><div class="ph-team" style="color:${TEAM_COLS[0]}">${names(0)}<div class="ph-dots">${dots(0)}</div></div>
      <div class="ph-sc">${M.goals[0]} - ${M.goals[1]}</div>
      <div class="ph-team" style="color:${TEAM_COLS[1]}">${names(1)}<div class="ph-dots">${dots(1)}</div></div></div>`;
    if (role || extra){
      pickBody.innerHTML = `${role ? `<div class="ph-role">${role}</div>` : ''}${extra}`;
      pickEl.style.display = 'block';
    } else {
      pickEl.style.display = 'none';
    }
  }

  function prompt(){
    if (M) return '';
    const f = circleField(); if (!f) return '';
    return myReady
      ? '✅ Listo para Penales · L / E para cancelar'
      : 'L / E: marcar LISTO para Penales';
  }

  return {
    FIELDS, update, onNet, tryStart, quit, controls, foot, prompt,
    get playing(){ return !!(M && M.mine); },
    get tag(){ return M && M.mine ? M.m : ''; },
    drawMarkers(fn){ for (const f of FIELDS) if (!f.busy) fn(f.cx, f.cz, '#3fd16a'); },
    _dbg: { get M(){ return M; }, get ball(){ return ball; }, get keeper(){ return keeper; }, get shot(){ return shot; }, get kcur(){ return kcur; } },
  };
}
