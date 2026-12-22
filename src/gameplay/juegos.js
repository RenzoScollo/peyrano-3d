// Minijuegos del pueblo: Mancha, Escondidas, Derby de demolición, Fútbol con autos, Carrera a pie y Rescate en helicóptero.
// Todos arrancan igual: un círculo de color en el piso → parado adentro (a pie) apretás E y juegan todos los que estén en el círculo.
// Red: el que empieza es el anfitrión (decide el final y, si se va, lo reemplaza el primero de la lista); los demás avisan lo suyo
// (tocar, encontrar, quedar afuera, pasar un control). Los que no juegan igual reciben el inicio y el final (para el cartel de la plaza).
import { ruralReliefY } from '../world/terrain.js';

const fmtT = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtMs = ms => { const t = Math.max(0, ms) / 1000, m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Evalúa un choque del Derby entre mi auto (`me`) y el de otro jugador (`peer`) en el punto `h`.
// · Si choco el costado o la parte trasera del otro auto -> se daña el otro (y yo no).
// · Si el otro choca mi costado o parte trasera -> me daño yo (y el otro no).
// · Si dos autos se chocan de frente -> se dañan ambos según qué tan rápido va cada uno.
export function evalDerbyHit(me, peer, h, W = .82, L = 2.15){
  const mfx = Math.sin(me.h), mfz = Math.cos(me.h), mrx = mfz, mrz = -mfx;
  const pfx = Math.sin(peer.h), pfz = Math.cos(peer.h), prx = pfz, prz = -pfx;
  const mlz = (h.x - me.x) * mfx + (h.z - me.z) * mfz;
  const mlx = (h.x - me.x) * mrx + (h.z - me.z) * mrz;
  const plz = (h.x - peer.x) * pfx + (h.z - peer.z) * pfz;
  const plx = (h.x - peer.x) * prx + (h.z - peer.z) * prz;
  const mnz = mlz / L, mnx = Math.abs(mlx) / W;
  const pnz = plz / L, pnx = Math.abs(plx) / W;
  const faceDot = mfx * pfx + mfz * pfz;   // -1 frente a frente, 0 perpendicular, +1 mismo sentido

  const dx = peer.x - me.x, dz = peer.z - me.z, dl = Math.hypot(dx, dz) || 1;
  const ux = dx / dl, uz = dz / dl;
  const meAim = ux * mfx + uz * mfz;
  const peerAim = (-ux) * pfx + (-uz) * pfz;

  const meZone = (mnz > .60 && mnz >= mnx * .78) ? 'front' : (mnz < -.60 && -mnz >= mnx * .78) ? 'rear' : 'side';
  const peerZone = (pnz > .60 && pnz >= pnx * .78) ? 'front' : (pnz < -.60 && -pnz >= pnx * .78) ? 'rear' : 'side';

  const meInto = Math.max(0, (me.vx || 0) * ux + (me.vz || 0) * uz);
  const peerInto = Math.max(0, -((peer.vx || 0) * ux + (peer.vz || 0) * uz));
  const meFwd = Math.max(0, (me.vx || 0) * mfx + (me.vz || 0) * mfz);
  const peerFwd = Math.max(0, (peer.vx || 0) * pfx + (peer.vz || 0) * pfz);
  const relVec = Math.hypot((me.vx || 0) - (peer.vx || 0), (me.vz || 0) - (peer.vz || 0));
  const closeKmh = Math.max(h.imp || 0, meInto + peerInto, relVec * .75) * 3.6;

  const calcDmg = kmh => kmh < 9 ? 0 : Math.min(60, Math.round((kmh - 7) * .85));

  const headOn = (meZone === 'front' && peerZone === 'front') || (faceDot < -.45 && mnz > .35 && pnz > .35);
  if (headOn){
    let sMe = Math.max(meInto, meFwd * .85) * 3.6;
    let sPeer = Math.max(peerInto, peerFwd * .85) * 3.6;
    const sum = sMe + sPeer;
    if (sum < closeKmh){
      if (sum > 1){ const sc = closeKmh / sum; sMe *= sc; sPeer *= sc; }
      else { sMe = closeKmh * .5; sPeer = closeKmh * .5; }
    }
    // De frente: ambos reciben daño proporcional a qué tan rápido venía el otro + el impacto propio contra el paragolpes
    const dmgMe = calcDmg(sPeer * .80 + sMe * .35);
    const dmgPeer = calcDmg(sMe * .80 + sPeer * .35);
    return { kind: 'headon', dmgMe, dmgPeer, meZone: 'front', peerZone: 'front' };
  }

  const meRamming = meZone === 'front' || (mnz > .25 && meAim > .45 && peerZone !== 'front');
  const peerRamming = peerZone === 'front' || (pnz > .25 && peerAim > .45 && meZone !== 'front');

  if (meRamming && !peerRamming){
    const dmgPeer = (meInto * 3.6 >= 5 || (h.imp || 0) * 3.6 >= 9) ? calcDmg(closeKmh) : 0;
    return { kind: peerZone === 'rear' ? 'rear' : 'side', dmgMe: 0, dmgPeer, meZone, peerZone };
  }
  if (peerRamming && !meRamming){
    const dmgMe = (peerInto * 3.6 >= 5 || (h.imp || 0) * 3.6 >= 9) ? calcDmg(closeKmh) : 0;
    return { kind: meZone === 'rear' ? 'rear' : 'side', dmgMe, dmgPeer: 0, meZone, peerZone };
  }
  // Golpe fuerte marcha atrás contra costado o parte trasera
  if (meZone === 'rear' && (peerZone === 'side' || peerZone === 'rear') && meInto * 3.6 >= 12 && meInto > peerInto + 1.5){
    return { kind: peerZone, dmgMe: 0, dmgPeer: Math.round(calcDmg(closeKmh) * .7), meZone, peerZone };
  }
  if (peerZone === 'rear' && (meZone === 'side' || meZone === 'rear') && peerInto * 3.6 >= 12 && peerInto > meInto + 1.5){
    return { kind: meZone, dmgMe: Math.round(calcDmg(closeKmh) * .7), dmgPeer: 0, meZone, peerZone };
  }
  return { kind: 'none', dmgMe: 0, dmgPeer: 0, meZone, peerZone };
}

export function createJuegos(env) {
  const { THREE, CANNON, scene, lam, world, matChassis, matGround, mp, api } = env;
  const selfId = () => (mp.connected && mp.selfId) || 'yo';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // ---------- DOM ----------
  const css = document.createElement('style');
  css.textContent = `
  #jgHud{position:fixed;left:50%;top:14px;transform:translateX(-50%);display:none;z-index:25;pointer-events:none;background:rgba(12,18,26,.86);color:#fff;border-radius:12px;padding:8px 16px;text-align:center;border:1px solid rgba(255,255,255,.18);min-width:300px;max-width:560px;font-size:13px}
  #jgHud .jt{font-size:11px;letter-spacing:.8px;opacity:.75;margin-bottom:3px}
  #jgHud .jb{font-size:22px;font-weight:900;font-variant-numeric:tabular-nums}
  #jgHud .jr{color:#ffe14a;font-weight:700;margin-top:4px}
  #jgHud table{margin:4px auto 0;border-collapse:collapse;font-variant-numeric:tabular-nums}#jgHud td{padding:1px 6px;text-align:left}
  #jgBig{position:fixed;left:50%;top:26%;transform:translate(-50%,-50%);font-size:54px;font-weight:900;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.7),0 0 3px #000;z-index:31;pointer-events:none;display:none;text-align:center;max-width:90vw}
  #jgBig small{display:block;font-size:20px;font-weight:700}
  #jgWarn{position:fixed;left:50%;top:150px;transform:translateX(-50%);background:rgba(190,30,30,.9);color:#fff;font-weight:700;padding:8px 18px;border-radius:9px;z-index:31;pointer-events:none;display:none;font-size:15px}
  #jgBlack{position:fixed;inset:0;background:#05070a;z-index:45;display:none;align-items:center;justify-content:center;flex-direction:column;color:#fff;font-weight:900;font-size:40px;text-align:center}
  #jgBlack small{font-size:18px;font-weight:600;opacity:.8;margin-top:10px}
  #jgArrow{position:fixed;left:50%;top:96px;transform:translateX(-50%);z-index:24;pointer-events:none;display:none;font-size:34px;color:#ffe14a;text-shadow:0 2px 6px #000}
  #jgLobby{position:fixed;right:14px;top:228px;width:290px;display:none;flex-direction:column;gap:8px;background:rgba(12,18,26,.92);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:14px;padding:12px;z-index:26;font-size:13px;box-shadow:0 12px 32px rgba(0,0,0,.55)}
  #jgLobby h3{margin:0;font-size:16px;letter-spacing:.3px}
  #jgLobby .jl-sub{opacity:.78;font-size:11.5px;line-height:1.35}
  #jgLobby .jl-box{background:rgba(255,255,255,.07);border-radius:8px;padding:7px 9px}
  #jgLobby .jl-box b.t{display:block;font-size:11px;opacity:.7;letter-spacing:.6px;margin-bottom:4px}
  #jgLobby .jl-btn{border:0;border-radius:8px;padding:10px;font-weight:800;font-size:15px;cursor:pointer;background:#2eb85c;color:#fff;width:100%}
  #jgLobby .jl-btn:hover{filter:brightness(1.1)}
  #jgLobby .jl-btn.gray{background:#5b6570}
  #jgLobby .jl-hint{font-size:10.5px;opacity:.65}
  body.nohud #jgHud,body.nohud #jgArrow,body.nohud #jgLobby{display:none !important}`;
  document.head.appendChild(css);
  const mk = id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const hudEl = mk('jgHud'), bigEl = mk('jgBig'), warnEl = mk('jgWarn'), blackEl = mk('jgBlack'), arrowEl = mk('jgArrow'), lobbyEl = mk('jgLobby');
  arrowEl.textContent = '⬆';
  let bigT = 0;
  function big(txt, sub = '', t = 2){ bigEl.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : ''); bigEl.style.display = 'block'; bigT = t; }
  function black(txt, sub){ if (txt == null){ blackEl.style.display = 'none'; return; } blackEl.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : ''); blackEl.style.display = 'flex'; }

  // ---------- 3D: círculos ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
  function labelSprite(txt, col, w = 4.6){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill();
    x.strokeStyle = col; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 40px system-ui, Segoe UI, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(w, w / 4, 1); return sp;
  }
  const CIRC_R = 3.2;
  function makeCircle(x, z, color, txt){
    const g = new THREE.Group(); g.position.set(x, (api.groundY(x, z) || 0) + .07, z);
    const col = new THREE.Color(color);
    const ringM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    g.add(new THREE.Mesh(new THREE.RingGeometry(CIRC_R - .3, CIRC_R, 40).rotateX(-Math.PI / 2), ringM));
    g.add(new THREE.Mesh(new THREE.CircleGeometry(CIRC_R - .3, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, depthWrite: false })));
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(CIRC_R, CIRC_R, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, map: glowTex, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    cm.position.y = 1.2; g.add(cm);
    const lab = labelSprite(txt, color); lab.position.y = 3.6; g.add(lab);
    scene.add(g); return { g, ringM };
  }

  // ---------- estado general ----------
  const DEFS = [];
  let M = null;                 // el minijuego en el que estoy jugando
  const busy = {};              // juego -> { m, t } (alguien lo está jugando)
  const ended = new Set();      // ids de partidas ya terminadas (ignora heartbeats tardíos en red)
  const watch = new Map();      // partidas que miro de afuera (para esconder nombres en las escondidas, etc.)
  const results = [];           // últimos resultados (para el cartel de la plaza)
  const nameOfPl = (pl, id) => (pl.find(q => q[0] === id) || [])[1] || mp.getPeer?.(id)?.name || 'Jugador';
  function peerPos(id){ if (id === selfId()) return api.state().pos; const p = mp.getPeer?.(id); return p && p.hasState ? p.pos : null; }
  function peerMode(id){ if (id === selfId()){ const s = api.state(); return s.onFoot ? 'foot' : s.driving ? 'car' : s.flying ? 'heli' : 'other'; } return mp.getPeer?.(id)?.mode || ''; }
  const def = id => DEFS.find(d => d.id === id);

  function send(o){ o.t = 'jg'; mp.sendRace?.(o); }
  function emit(o){ send(o); handle(o, selfId()); }
  function mkM(e, d){
    const m = {
      m: e.m, def: d, pl: e.pl.map(p => [p[0], String(p[1]).slice(0, 18)]), host: e.h, me: selfId(), t: 0, t0: performance.now(), seed: e.seed >>> 0, d: {}, out: new Set(),
      get isHost(){ return this.host === selfId(); },
      name(id){ return nameOfPl(this.pl, id); },
      emit(o){ emit({ ...o, k: 'ev', m: this.m, ek: o.k }); },
      send(o){ send({ ...o, k: 'ev', m: this.m, ek: o.k }); },
      finish(txt){ if (this.isHost && !this.ending){ this.ending = true; emit({ k: 'end', m: this.m, g: d.id, txt }); } },
    };
    return m;
  }

  // ---------- sala de espera (sistema de PREPARADO / LISTO como en las carreras) ----------
  const lobbies = {};           // gameId -> Map(peerId -> { ready, name, t })
  let inCirc = null, myReady = false, lobT = 0, goT = 0, lobKey = '';
  const lobMap = id => lobbies[id] || (lobbies[id] = new Map());
  function inCircleOf(){ const s = api.state(); if (!s.onFoot || M) return null; for (const d of DEFS){ if (!d.circle.g.visible) continue; if (Math.hypot(s.pos.x - d.spot[0], s.pos.z - d.spot[1]) < CIRC_R) return d; } return null; }
  function others(d){ const out = []; for (const r of (mp.getRemoteMarkers?.() || [])) if (r.id && r.mode === 'foot' && Math.hypot(r.x - d.spot[0], r.z - d.spot[1]) < CIRC_R + .6) out.push([r.id, r.name]); return out; }
  function lobbyMembers(d){
    const now = performance.now(), out = [], map = lobMap(d.id);
    if (inCirc === d) out.push({ id: selfId(), name: mp.playerName || 'Vos', ready: myReady, me: true });
    if (d.max !== 1){
      for (const [id, v] of map){ if (now - v.t < 4500 && mp.getPeer?.(id)) out.push({ id, name: v.name, ready: v.ready, me: false }); }
      for (const [id, nm] of others(d)){ if (!out.some(m => m.id === id)) out.push({ id, name: nm, ready: false, me: false }); }
    }
    return out.sort((a, b) => a.id < b.id ? -1 : 1);
  }
  function sendLob(d, inside){
    if (!d || !mp.connected) return;
    send({ k: 'lob', g: d.id, in: inside ? 1 : 0, rd: inside && myReady ? 1 : 0, n: (mp.playerName || 'Vos').slice(0, 18) });
  }
  function refreshLobby(){
    if (!inCirc || M){ lobbyEl.style.display = 'none'; lobKey = ''; return; }
    const d = inCirc, mem = lobbyMembers(d), need = mem.length < d.min;
    const act = myReady
      ? `<div class="jl-box">✅ Listo. ${need ? `Faltan jugadores (mínimo ${d.min})…` : mem.length > 1 ? 'Esperando que estén todos listos…' : 'Empezando…'}</div><button class="jl-btn gray" data-a="toggle">CANCELAR</button>`
      : `<button class="jl-btn" data-a="toggle">LISTO</button><div class="jl-hint">Tecla L o E · Salí del círculo para cancelar</div>`;
    const html = `<h3>${d.icon} ${esc(d.name)}</h3>
      <div class="jl-sub">${esc(d.desc)}.</div>
      <div class="jl-box"><b class="t">EN EL CÍRCULO (${mem.length}${d.min > 1 ? ` · mín. ${d.min}` : ''})</b>${mem.map(m => `<div>${esc(m.name)}${m.me ? ' (vos)' : ''} ${m.ready ? '✅' : '⏳'}</div>`).join('')}</div>${act}`;
    if (html !== lobKey){ lobbyEl.innerHTML = html; lobKey = html; }
    lobbyEl.style.display = 'flex';
  }
  function toggleReady(){
    const d = inCirc || inCircleOf(); if (!d || M || !api.canAct()) return false;
    if (inCirc !== d){ inCirc = d; myReady = false; }
    myReady = !myReady; lobT = 0; goT = 0;
    sendLob(d, true); refreshLobby();
    return true;
  }
  lobbyEl.addEventListener('click', e => { if (e.target.closest('button[data-a="toggle"]')) toggleReady(); });
  addEventListener('keydown', e => {
    if (e.code === 'KeyL' && !e.repeat && inCirc && !M && api.canAct()){ e.preventDefault(); toggleReady(); }
  });
  function tryStart(){ return toggleReady(); }
  function stepLobby(dt){
    const cur = inCircleOf();
    if (cur !== inCirc){
      if (inCirc) sendLob(inCirc, false);
      inCirc = cur; myReady = false; lobT = 0; goT = 0;
      if (inCirc) sendLob(inCirc, true);
      refreshLobby();
    }
    if (!inCirc) return;
    if ((lobT += dt) >= 1.2){ lobT = 0; sendLob(inCirc, true); }
    refreshLobby();
    const mem = lobbyMembers(inCirc);
    if (mem.length < inCirc.min || !mem.every(m => m.ready)){ goT = 0; return; }
    if (mem[0].id !== selfId()) return;
    goT += dt;
    if (goT < (mem.length > 1 ? .6 : .3)) return;
    goT = 0;
    const pl = mem.slice(0, inCirc.max || 12).map(m => [m.id, m.name]);
    emit({ k: 'start', g: inCirc.id, m: Math.random().toString(36).slice(2, 9), pl, h: selfId(), seed: Math.floor(Math.random() * 2 ** 31) });
  }

  // ---------- red ----------
  function handle(e, from){
    const d = def(e.g) || (M && e.m === M.m ? M.def : null) || watch.get(e.m)?.def;
    if (e.k === 'lob'){
      if (!d || from === selfId()) return;
      const map = lobMap(d.id);
      if (e.in) map.set(from, { ready: !!e.rd, name: String(e.n || mp.getPeer?.(from)?.name || 'Jugador').slice(0, 18), t: performance.now() });
      else map.delete(from);
      if (inCirc === d) refreshLobby();
      return;
    }
    if (e.k === 'start'){
      if (!d) return;
      lobMap(d.id).clear();
      if (inCirc === d){ inCirc = null; myReady = false; refreshLobby(); }
      busy[d.id] = { m: e.m, t: performance.now() };
      const mine = e.pl.some(p => p[0] === selfId());
      if (mine && !M && !api.otherGame()){
        M = mkM(e, d);
        api.prepare(d);
        d.start(M);
        big(`${d.icon} ${d.name.toUpperCase()}`, d.desc.split('.')[0], 3);
        api.sfx('spawn');
      } else if (d.watch){ const w = mkM(e, d); watch.set(e.m, w); d.watch(w, true); }
      return;
    }
    for (const k in busy) if (busy[k].m === e.m) busy[k].t = performance.now();
    if (e.k === 'hb'){ if (ended.has(e.m)) return; const dd = def(e.g); if (dd && !busy[dd.id]) busy[dd.id] = { m: e.m, t: performance.now() }; return; }
    if (e.k === 'ev'){
      const o = { ...e, k: e.ek };
      if (M && e.m === M.m) M.def.onEv?.(M, o, from);
      else { const w = watch.get(e.m); if (w) w.def.onWatch?.(w, o, from); }
      return;
    }
    if (e.k === 'quit'){
      const G = M && e.m === M.m ? M : watch.get(e.m); if (!G) return;
      G.out.add(e.id); G.pl = G.pl.filter(p => p[0] !== e.id);
      if (G.host === e.id) G.host = [...G.pl.map(p => p[0])].sort()[0] || '';
      if (e.id === selfId() && G === M){
        // Si al abandonar quedaban menos jugadores que el mínimo (ej. jugando solo), liberar busy y avisar a la sala
        if (G.pl.length < G.def.min){
          ended.add(G.m);
          for (const k in busy) if (busy[k].m === G.m) delete busy[k];
          send({ k: 'end', m: G.m, g: G.def.id, txt: '' });
        }
        endLocal('Abandonaste');
        return;
      }
      if (G === M){ M.def.onQuit?.(M, e.id); if (M && M.pl.length < M.def.min) { if (M.isHost) M.finish('Se cortó: quedaron pocos jugadores'); } }
      else if (G.pl.length < G.def.min){
        ended.add(G.m);
        for (const k in busy) if (busy[k].m === G.m) delete busy[k];
        G.def.watch?.(G, false); watch.delete(e.m);
      }
      return;
    }
    if (e.k === 'end'){
      ended.add(e.m);
      if (ended.size > 40) ended.delete(ended.values().next().value);
      for (const k in busy) if (busy[k].m === e.m) delete busy[k];
      const dd = def(e.g);
      if (dd && e.txt){ results.unshift({ icon: dd.icon, name: dd.name, txt: String(e.txt).slice(0, 90), at: Date.now() }); results.length = Math.min(results.length, 8); }
      if (M && e.m === M.m) endLocal(e.txt);
      const w = watch.get(e.m); if (w){ w.def.watch?.(w, false); watch.delete(e.m); }
    }
  }
  function onNet(e, from){ if (e && e.t === 'jg') handle(e, from); }

  function endLocal(txt){
    if (!M) return;
    const G = M; M = null;
    try { G.def.cleanup?.(G); } catch (err) { console.warn('[juegos]', err); }
    api.setFoot(1, false); api.setDmg(1); api.setPush?.(1); api.setCarFriction?.(1); api.setLock(false); mp.unhideAll?.();
    hudEl.style.display = 'none'; warnEl.style.display = 'none'; arrowEl.style.display = 'none'; black(null);
    if (txt) big(`${G.def.icon} ${G.def.name}`, txt, 4);
  }
  function quit(){ if (!M) return false; emit({ k: 'quit', m: M.m, id: selfId() }); return true; }

  // zona de juego: si salís, a los 4 s te traen de vuelta
  function zone(G, dt, inside, back){
    const p = api.state().pos;
    if (inside(p.x, p.z)){ G.zoneT = 0; warnEl.style.display = 'none'; return; }
    G.zoneT = (G.zoneT || 0) + dt;
    warnEl.style.display = 'block'; warnEl.textContent = `¡Volvé a la zona del juego! ${Math.max(0, 4 - G.zoneT).toFixed(1)} s`;
    if (G.zoneT > 4){ G.zoneT = 0; api.place(back[0], back[1], 0); warnEl.style.display = 'none'; }
  }
  // gente que se fue de la sala: el anfitrión la saca (y si se fue el anfitrión, el siguiente)
  let dropT = 0;
  function checkDrops(dt){
    if (!M || !mp.connected) return;
    dropT += dt; if (dropT < 1) return; dropT = 0;
    for (const [id] of M.pl){
      if (id === selfId() || mp.getPeer?.(id)) continue;
      const newHost = M.host === id ? M.pl.map(p => p[0]).filter(q => q !== id).sort()[0] : M.host;
      if (newHost === selfId()) emit({ k: 'quit', m: M.m, id });
    }
  }

  // ================================================================
  // MANCHA: uno es la mancha; tocando a otro (a menos de 1,5 m) le pasa la mancha. 3 minutos; gana el que menos tiempo fue mancha.
  // ================================================================
  const CENTRO = [0, -340];
  const inCentro = (x, z) => x > -112 && x < 112 && z > -452 && z < -228;
  const manchaSp = labelSprite('🔴 MANCHA', '#e0453a', 2.6); manchaSp.material.depthTest = false; manchaSp.renderOrder = 12; manchaSp.visible = false; scene.add(manchaSp);
  DEFS.push({
    id: 'mancha', name: 'Mancha', icon: '🏃', color: '#e0453a', spot: [-24, -306], min: 2, max: 12, blockE: true,
    desc: 'El que es mancha tiene que tocar a otro. En 3 minutos gana el que menos tiempo fue mancha. Zona: las cuatro plazas y las calles de alrededor',
    start(G){
      const r = rng(G.seed); G.d = { it: G.pl[Math.floor(r() * G.pl.length)][0], times: {}, noBack: '', noBackT: 0, freeze: 4, dur: 180, cd: 0 };
      const i = G.pl.findIndex(p => p[0] === selfId()), a = i / G.pl.length * Math.PI * 2;
      const rad = G.d.it === selfId() ? 0 : 14;
      api.place(CENTRO[0] + 6 + Math.cos(a) * rad, CENTRO[1] + 6 + Math.sin(a) * rad, a);
    },
    update(G, dt){
      const D = G.d; D.times[D.it] = (D.times[D.it] || 0) + dt;
      const iAm = D.it === selfId();
      api.setFoot(iAm ? 1.08 : 1, iAm && G.t < D.freeze);
      zone(G, dt, inCentro, [CENTRO[0] + 6, CENTRO[1] + 6]);
      D.cd -= dt;
      if (iAm && G.t > D.freeze && D.cd <= 0){
        const me = api.state().pos;
        for (const [id] of G.pl){
          if (id === selfId() || (id === D.noBack && G.t < D.noBackT)) continue;
          const p = peerPos(id); if (!p || peerMode(id) !== 'foot') continue;
          if (Math.hypot(p.x - me.x, p.z - me.z) < 1.5 && Math.abs(p.y - me.y) < 1.8){ D.cd = .6; G.emit({ k: 'tag', to: id }); break; }
        }
      }
      const p = peerPos(D.it); manchaSp.visible = !!p; if (p) manchaSp.position.set(p.x, p.y + 2.75, p.z);
      if (G.isHost && G.t > D.dur){
        const rank = G.pl.map(([id, n]) => [n, D.times[id] || 0]).sort((a, b) => a[1] - b[1]);
        G.finish(`Ganó ${rank[0][0]} (fue mancha ${Math.round(rank[0][1])} s) · el que más: ${rank[rank.length - 1][0]} (${Math.round(rank[rank.length - 1][1])} s)`);
      }
    },
    onEv(G, e, from){
      if (e.k === 'tag' && from === G.d.it){ G.d.noBack = from; G.d.noBackT = G.t + 3; G.d.it = e.to; big(e.to === selfId() ? '¡SOS LA MANCHA!' : `¡${G.name(e.to)} es la mancha!`, e.to === selfId() ? `A ${G.name(from)} no lo podés tocar por 3 s` : '', 1.6); api.sfx('tag'); }
    },
    onQuit(G, id){ if (G.d.it === id) G.d.it = G.pl[0]?.[0] || ''; },
    hud(G){ const D = G.d; return `<div class="jb">${fmtT(D.dur - G.t)}</div>Mancha: <b style="color:#ff6b5e">${esc(G.name(D.it))}</b>${D.it === selfId() && G.t < D.freeze ? ` · arrancás en ${Math.ceil(D.freeze - G.t)}` : ''}<div class="jr">Vos fuiste mancha: ${Math.round(D.times[selfId()] || 0)} s</div>`; },
    cleanup(){ manchaSp.visible = false; },
    mapDots(G){ const p = peerPos(G.d.it); return p ? [[p.x, p.z, '#e0453a']] : []; },
  });

  // ================================================================
  // ESCONDIDAS en las cuatro plazas del centro: el que busca cuenta 35 s con la pantalla negra, después tiene 3 minutos y corre más rápido.
  // Nadie ve nombres ni puntos de los otros en el mapa. Al que encuentran (a menos de 2,6 m) pasa a buscar también.
  // ================================================================
  const inPlazas = (x, z) => x > -95 && x < 95 && z > -436 && z < -244;
  const ESC_SPAWN = [8, -332];
  DEFS.push({
    id: 'escondidas', name: 'Escondidas', icon: '🙈', color: '#8e5cf7', spot: [-56, -310], min: 2, max: 12, blockE: true,
    desc: 'Escondidas en las cuatro plazas del centro. El que busca cuenta 35 segundos y después tiene 3 minutos; los que encuentra buscan con él',
    start(G){
      const r = rng(G.seed), ids = G.pl.map(p => p[0]), nS = ids.length >= 9 ? 3 : ids.length >= 5 ? 2 : 1, S = [];
      while (S.length < nS){ const id = ids[Math.floor(r() * ids.length)]; if (!S.includes(id)) S.push(id); }
      G.d = { seekers: S, found: [], hide: 35, dur: 180, cd: 0 };
      for (const id of ids) if (id !== selfId()) mp.setPeerHidden?.(id, true);
      api.place(ESC_SPAWN[0] + (Math.random() - .5) * 4, ESC_SPAWN[1] + (Math.random() - .5) * 4, Math.PI);
    },
    watch(G, on){ for (const [id] of G.pl) mp.setPeerHidden?.(id, on); },
    update(G, dt){
      const D = G.d, seeker = D.seekers.includes(selfId()), hiding = G.t < D.hide;
      if (seeker && hiding){ api.setFoot(1, true); black(`Contando... ${Math.ceil(D.hide - G.t)}`, 'Los demás se están escondiendo en las plazas'); }
      else { black(null); api.setFoot(seeker ? 1.35 : 1, false); }
      zone(G, dt, inPlazas, ESC_SPAWN);
      if (!hiding && seeker && (D.cd -= dt) <= 0){
        const me = api.state().pos;
        for (const [id] of G.pl){
          if (D.seekers.includes(id)) continue;
          const p = peerPos(id); if (!p) continue;
          if (Math.hypot(p.x - me.x, p.z - me.z) < 2.6 && Math.abs(p.y - me.y) < 2.2){ D.cd = .5; G.emit({ k: 'found', id }); break; }
        }
      }
      if (G.isHost){
        const left = G.pl.filter(p => !D.seekers.includes(p[0]));
        if (!left.length) G.finish(`Ganaron los que buscaban: los encontraron a todos en ${fmtT(G.t - D.hide)}`);
        else if (G.t > D.hide + D.dur) G.finish(`Ganaron los escondidos: ${left.map(p => p[1]).join(', ')}`);
      }
    },
    onEv(G, e, from){
      if (e.k === 'found' && G.d.seekers.includes(from) && !G.d.seekers.includes(e.id)){
        G.d.seekers.push(e.id); G.d.found.push(e.id);
        big(e.id === selfId() ? '¡TE ENCONTRARON!' : `¡Encontraron a ${G.name(e.id)}!`, e.id === selfId() ? 'Ahora buscás vos también' : '', 1.8); api.sfx('tag');
      }
    },
    onQuit(G, id){ G.d.seekers = G.d.seekers.filter(q => q !== id); if (!G.d.seekers.length && G.pl.length) G.d.seekers.push(G.pl[0][0]); },
    hud(G){
      const D = G.d, seeker = D.seekers.includes(selfId()), hiding = G.t < D.hide, left = G.pl.filter(p => !D.seekers.includes(p[0])).length;
      return `<div class="jb">${hiding ? fmtT(D.hide - G.t) : fmtT(D.hide + D.dur - G.t)}</div>${hiding ? (seeker ? 'Estás contando…' : '¡Escondete!') : (seeker ? 'Buscá (corrés más rápido)' : 'Que no te encuentren')} · quedan ${left} escondidos<div class="jr">${seeker ? '🔎 Buscás' : '🙈 Te escondés'}</div>`;
    },
    cleanup(G){ black(null); },
    hideMap: true,
  });

  // ================================================================
  // DERBY DE DEMOLICIÓN en el descampado: todos con un Renault 12 con paragolpes; solo daña pegar con la trompa. Queda el último con el auto andando.
  // ================================================================
  const DERBY_C = [-347.45, 38.56], DERBY_R = 30;
  let tires = null;
  function showTires(on){
    if (on && !tires){
      const n = Math.round(DERBY_R * 2 * Math.PI / 2.2), geo = new THREE.TorusGeometry(.42, .2, 6, 12).rotateX(Math.PI / 2), m = new THREE.InstancedMesh(geo, lam({ color: '#1c1c1c' }), n * 2), o = new THREE.Object3D();
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++){ const a = i / n * Math.PI * 2, tx = DERBY_C[0] + Math.cos(a) * (DERBY_R + 2), tz = DERBY_C[1] + Math.sin(a) * (DERBY_R + 2); o.position.set(tx, ruralReliefY(tx, tz) + .2 + k * .4, tz); o.updateMatrix(); m.setMatrixAt(i * 2 + k, o.matrix); }
      m.castShadow = true; scene.add(m); tires = m;
    } else if (!on && tires){ scene.remove(tires); tires = null; }
  }
  const TEAMC = ['#d62828', '#1d63dc', '#f2c40f', '#2e9a55', '#f76b1c', '#7c3aed', '#f2f4f7', '#181a1e', '#ec4899', '#14b8a6', '#a16207', '#64748b'];
  // Paragolpes "Mad Max": chapa negra con pinches en la trompa.
  // · Si chocás el costado o la parte trasera de otro auto, se daña el otro (vos no).
  // · Si chocan de frente, se dañan ambos según qué tan rápido va cada uno.
  // · Cada compu evalúa sus choques con velocidad pre-impacto y avisa al otro por red (con cooldown compartido para no duplicar daño).
  function makeBumper(def){
    const g = new THREE.Group(), W = def.wx + .34, z = def.len / 2 + .12;
    const dark = lam({ color: '#2a2c2f' }), rust = lam({ color: '#7a4a24' }), steel = lam({ color: '#b9c0c7' });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(W * 2, .42, .16), dark); plate.position.set(0, .55, z); g.add(plate);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + .2, .12, .2), rust); bar.position.set(0, .8, z + .02); g.add(bar);
    for (const x of [-W * .62, W * .62]){ const v = new THREE.Mesh(new THREE.BoxGeometry(.12, .62, .14), rust); v.position.set(x, .62, z - .05); g.add(v); }
    const spike = new THREE.ConeGeometry(.09, .42, 6).rotateX(Math.PI / 2);
    for (let i = 0; i < 6; i++){ const s = new THREE.Mesh(spike, steel); s.position.set(-W + .2 + i * (W * 2 - .4) / 5, .52 + (i % 2) * .14, z + .26); g.add(s); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  const bumpers = new Map();   // id -> { g, parent }
  function setBumper(id, parent, def){
    const o = bumpers.get(id);
    if (o && o.parent === parent) return;
    if (o) o.parent?.remove(o.g);
    if (!parent){ bumpers.delete(id); return; }
    const g = makeBumper(def); parent.add(g); bumpers.set(id, { g, parent });
  }
  function clearBumpers(){ for (const [, o] of bumpers) o.parent?.remove(o.g); bumpers.clear(); }
  function derbyBumpers(G){
    const def = api.carDef('r12');
    for (const [id] of G.pl){
      if (id === selfId()) continue;
      const p = mp.getPeer?.(id), on = p && p.mode === 'car' && p.carKey === 'r12' && !G.out.has(id) && !(G.d?.alive && !G.d.alive.has(id));
      setBumper(id, on ? api.remoteCarGroup(id) : null, def);
    }
  }
  DEFS.push({
    id: 'derby', name: 'Derby de demolición', icon: '💥', color: '#f76b1c', spot: [-358.9, 72.7], min: 2, max: 12, blockE: true,
    desc: 'Todos con un Renault 12 con paragolpes de Mad Max en el descampado. Si chocás el costado o la parte trasera de otro, se daña él; si chocan de frente, se dañan los dos según qué tan rápido va cada uno. Gana el último con el auto andando',
    start(G){
      const i = G.pl.findIndex(p => p[0] === selfId()), a = i / G.pl.length * Math.PI * 2;
      const x = DERBY_C[0] + Math.cos(a) * 22, z = DERBY_C[1] + Math.sin(a) * 22;
      const c = api.takeCar('r12', x, z, Math.atan2(DERBY_C[0] - x, DERBY_C[1] - z));
      api.repairCar(c); api.setTempPaint(c, TEAMC[i % TEAMC.length]);
      c.keepRemoteHits = true; c.rHits = [];
      setBumper(selfId(), c.model.g, api.carDef('r12'));
      G.d = { car: c, alive: new Set(G.pl.map(p => p[0])), hp: {}, outT: 0, hpT: 0, dur: 240, dead: false, cd: {}, sendCd: {}, lockT: 4 };
      api.setLock(true); api.setDmg(0); showTires(true);
    },
    watch(G, on){ showTires(on); if (!on) clearBumpers(); },
    watchUpdate(G){ derbyBumpers(G); },
    update(G, dt){
      const D = G.d, c = D.car, st = api.state();
      derbyBumpers(G);
      // largada: misma cuenta para todos (G.t corre con el reloj, no con los cuadros)
      if (G.t < D.lockT){ api.setLock(true); c.rHits.length = 0; if (Math.ceil(D.lockT - G.t) !== D.cnt){ D.cnt = Math.ceil(D.lockT - G.t); big(String(D.cnt), '', .8); api.sfx('count'); } return; }
      if (!D.go){ D.go = true; api.setLock(false); big('¡A ROMPER!', 'Pegá de costado o atrás · de frente se dañan los dos', 1.4); api.sfx('go'); }
      if (!D.dead){
        // Agrupar contactos por rival quedándonos con el golpe más fuerte del paso de física
        const def = api.carDef('r12'), W = (def.shapes?.[0]?.[0] || .82), L = (def.shapes?.[0]?.[2] || def.len / 2);
        const byPeer = new Map();
        for (const h of c.rHits){
          if (!D.alive.has(h.peerId)) continue;
          const prev = byPeer.get(h.peerId);
          if (!prev || h.imp > prev.imp) byPeer.set(h.peerId, h);
        }
        c.rHits.length = 0;
        for (const [peerId, h] of byPeer){
          const p = mp.getPeer?.(peerId); if (!p) continue;
          const me = { x: c.state.x, z: c.state.z, h: c.state.h, vx: h.mvx ?? c.state.vx, vz: h.mvz ?? c.state.vz };
          const peer = { x: p.pos.x, z: p.pos.z, h: p.facing || 0, vx: p.vx || 0, vz: p.vz || 0 };
          const res = evalDerbyHit(me, peer, h, W, L);
          if (res.dmgMe > 0 && (D.cd[peerId] || 0) <= G.t){
            D.cd[peerId] = G.t + .65;
            api.hurtCar(c, res.dmgMe);
            const sub = res.kind === 'headon'
              ? `Choque de frente con ${G.name(peerId)}`
              : `${G.name(peerId)} te chocó ${res.kind === 'rear' ? 'de atrás' : 'de costado'}`;
            big(`💥 -${res.dmgMe} %`, sub, 1.1);
          }
          if (res.dmgPeer > 0 && (D.sendCd[peerId] || 0) <= G.t){
            D.sendCd[peerId] = G.t + .65;
            G.send({ k: 'hit', to: peerId, dmg: res.dmgPeer, z: res.kind });
            if (res.dmgMe <= 0){
              big(`💥 ¡IMPACTO! -${res.dmgPeer} %`, `Le diste ${res.kind === 'rear' ? 'de atrás' : 'de costado'} a ${G.name(peerId)}`, 1.0);
              api.sfx('bump');
            }
          }
        }
        const far = Math.hypot(c.state.x - DERBY_C[0], c.state.z - DERBY_C[1]) > DERBY_R + 4;
        D.outT = far ? D.outT + dt : 0;
        if (far){ warnEl.style.display = 'block'; warnEl.textContent = `¡Volvé adentro de las cubiertas! ${Math.max(0, 4 - D.outT).toFixed(1)} s`; } else warnEl.style.display = 'none';
        if (c.state.broken || c.state.hp <= 0 || D.outT > 4 || !st.driving){ D.dead = true; warnEl.style.display = 'none'; G.emit({ k: 'out' }); }
        if ((D.hpT += dt) > .5){ D.hpT = 0; G.send({ k: 'hp', hp: Math.round(c.state.hp) }); D.hp[selfId()] = c.state.hp; }
      }
      if (G.isHost){
        if (D.alive.size <= 1 && G.pl.length > 1){ const w = [...D.alive][0]; G.finish(w ? `Ganó ${G.name(w)}, el último con el auto andando` : 'Empate: se rompieron todos'); }
        else if (G.t > D.dur + D.lockT){ const best = [...D.alive].sort((a, b) => (D.hp[b] || 0) - (D.hp[a] || 0))[0]; G.finish(`Se acabó el tiempo: ganó ${G.name(best)} (le quedaba más auto)`); }
      }
    },
    onEv(G, e, from){
      if (e.k === 'out' && G.d.alive.has(from)){ G.d.alive.delete(from); big(from === selfId() ? '¡QUEDASTE AFUERA!' : `${G.name(from)} quedó afuera`, `Quedan ${G.d.alive.size}`, 1.8); api.sfx('miss'); }
      else if (e.k === 'hp') G.d.hp[from] = e.hp;
      else if (e.k === 'hit' && e.to === selfId() && !G.d.dead && G.d.alive.has(from)){
        const dmg = Math.min(60, Math.max(0, Math.round(+e.dmg || 0)));
        if (dmg > 0 && (G.d.cd[from] || 0) <= G.t){
          G.d.cd[from] = G.t + .65;
          api.hurtCar(G.d.car, dmg);
          const sub = e.z === 'headon'
            ? `Choque de frente con ${G.name(from)}`
            : `${G.name(from)} te chocó ${e.z === 'rear' ? 'de atrás' : 'de costado'}`;
          big(`💥 -${dmg} %`, sub, 1.1);
        }
      }
    },
    onQuit(G, id){ G.d.alive.delete(id); },
    hud(G){
      const D = G.d, rows = G.pl.map(([id, n]) => `<tr><td>${D.alive.has(id) ? '🚗' : '💀'} ${esc(n)}</td><td>${Math.round(id === selfId() ? D.car.state.hp : (D.hp[id] ?? 100))} %</td></tr>`).join('');
      return `<div class="jb">${G.t < D.lockT ? 'Preparados…' : fmtT(D.dur + D.lockT - G.t)}</div>Quedan <b>${D.alive.size}</b> de ${G.pl.length}${D.dead ? ' · <b>estás afuera</b>' : ''} · pegá de costado o atrás (de frente se dañan los dos)<table>${rows}</table>`;
    },
    cleanup(G){ showTires(false); clearBumpers(); const c = G.d.car; c.keepRemoteHits = false; c.rHits = []; api.setTempPaint(c, null); api.repairCar(c); warnEl.style.display = 'none'; },
  });

  // ================================================================
  // FÚTBOL CON AUTOS en la cancha del Club Rivadavia: pelota de playa gigante, arcos grandes, Kangoos rojas contra azules, 4 minutos.
  // La pelota no es un cuerpo del motor de física (así no frena ni rompe los autos): la simula cada compu igual, liviana y saltarina.
  // Cada uno detecta cuando SU auto le pega y avisa a todos el nuevo estado de la pelota; el anfitrión manda la posición 10 veces
  // por segundo para que nadie se desfase y es el que cuenta los goles. Los autos no se rompen y empujan más fuerte a los otros.
  // ================================================================
  const FX0 = 111, FX1 = 181.5, FZ0 = 84, FZ1 = 133, FZC = 108.5, GW = 7, GH = 4.6, GD = 4.5, BR = 1.6, BGY = .06;
  const FUT_TURBO = { vmax: 44, k: 1.55 };   // turbo prestado (la Kangoo no trae) y además 25 % más de velocidad de base
  const ballTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    const cols = ['#ffffff', '#e0453a', '#f2c21b', '#3d8bfd', '#ffffff', '#2e9a55'];   // gajos de pelota de playa
    cols.forEach((col, i) => { x.fillStyle = col; x.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  let fut = null;   // { b: {p, v}, mesh, goals, hold }
  function futBuild(){
    if (fut) return;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(BR, 28, 18), lam({ map: ballTex })); mesh.castShadow = true; scene.add(mesh);
    const goals = new THREE.Group(), white = lam({ color: '#ffffff' }), net = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false });
    for (const [x, s, col] of [[FX0, -1, '#e0453a'], [FX1, 1, '#3d8bfd']]){
      const gy = ruralReliefY(x, FZC);
      for (const z of [FZC - GW, FZC + GW]){ const p = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, GH, 10), white); p.position.set(x, gy + GH / 2, z); goals.add(p); }
      const cb = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, GW * 2, 10).rotateX(Math.PI / 2), white); cb.position.set(x, gy + GH, FZC); goals.add(cb);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(GW * 2, GH).rotateY(Math.PI / 2), net); back.position.set(x + s * GD, gy + GH / 2, FZC); goals.add(back);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(GD, GW * 2).rotateX(Math.PI / 2), net); top.position.set(x + s * GD / 2, gy + GH, FZC); goals.add(top);
      for (const z of [FZC - GW, FZC + GW]){ const sd = new THREE.Mesh(new THREE.PlaneGeometry(GD, GH), net); sd.position.set(x + s * GD / 2, gy + GH / 2, z); goals.add(sd); }
      const band = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, GW * 2), lam({ color: col })); band.position.set(x, gy + GH + .3, FZC); goals.add(band);
    }
    scene.add(goals);
    const fcy = ruralReliefY((FX0 + FX1) / 2, FZC);
    // Jaula invisible pegada contra el alambrado olímpico de la cancha (A0..A1 × B0..B1) + techo para que no escapen las Kangoos
    const cage = [];
    const addWall = (cx, cy, cz, sx, sy, sz) => {
      const b = new CANNON.Body({ mass: 0, material: matGround });
      b.addShape(new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)));
      b.position.set(cx, cy, cz);
      world.addBody(b);
      cage.push(b);
    };
    const A0 = 108.4, A1 = 184.2, B0 = 81.6, B1 = 135.8;   // mismas coords del alambrado en sur_clubes_diablito.js
    const WALL_H = 18, T = 1.0, CX = (A0 + A1) / 2, CZ = (B0 + B1) / 2, LENX = A1 - A0, LENZ = B1 - B0;
    addWall(CX, fcy + WALL_H / 2, B0 - T / 2, LENX + T * 2, WALL_H, T);   // norte (contra alambrado B0)
    addWall(CX, fcy + WALL_H / 2, B1 + T / 2, LENX + T * 2, WALL_H, T);   // sur (contra alambrado B1)
    addWall(A0 - T / 2, fcy + WALL_H / 2, CZ, T, WALL_H, LENZ + T * 2);   // oeste (contra alambrado A0)
    addWall(A1 + T / 2, fcy + WALL_H / 2, CZ, T, WALL_H, LENZ + T * 2);   // este (contra alambrado A1)
    addWall(CX, fcy + WALL_H + T / 2, CZ, LENX + T * 2, T, LENZ + T * 2); // techo invisible
    fut = { b: { p: new THREE.Vector3((FX0 + FX1) / 2, fcy + 4, FZC), v: new THREE.Vector3() }, mesh, goals, cage, sendT: 0, hold: 0, kickCd: 0, netCd: 0, sfxCd: 0, tgt: null };
    api.setRivaGoals(false);
  }
  function futClear(){
    if (!fut) return;
    scene.remove(fut.mesh); scene.remove(fut.goals);
    if (fut.cage) for (const b of fut.cage) if (world.bodies.includes(b)) world.removeBody(b);
    fut = null; api.setRivaGoals(true);
  }
  const ballReset = () => { if (!fut) return; fut.b.p.set((FX0 + FX1) / 2, ruralReliefY((FX0 + FX1) / 2, FZC) + 4, FZC); fut.b.v.set(0, 0, 0); };
  // física de la pelota: controlable para arrastrar, con buen rebote y pique vivo
  function ballStep(dt){
    const { p, v } = fut.b;
    v.y -= 10.2 * dt;
    const air = Math.exp(-.65 * dt); v.x *= air; v.z *= air;
    p.addScaledVector(v, dt);
    const floorY = BGY + ruralReliefY(p.x, p.z);
    if (p.y < floorY + BR){ p.y = floorY + BR; if (v.y < 0) v.y = -v.y * .68; if (Math.abs(v.y) < .9) v.y = 0; const roll = Math.exp(-1.0 * dt); v.x *= roll; v.z *= roll; }
    if (p.z < FZ0 + BR){ p.z = FZ0 + BR; v.z = Math.abs(v.z) * .88; }
    if (p.z > FZ1 - BR){ p.z = FZ1 - BR; v.z = -Math.abs(v.z) * .88; }
    for (const [x, s] of [[FX0, -1], [FX1, 1]]){
      const gTop = ruralReliefY(x, FZC) + GH;
      const mouth = Math.abs(p.z - FZC) < GW - BR * .6 && p.y < gTop;
      const past = s < 0 ? p.x < x + BR : p.x > x - BR;
      if (!past) continue;
      if (!mouth && (s < 0 ? p.x > x - BR : p.x < x + BR)){ p.x = x - s * BR; v.x = -s * Math.abs(v.x) * .90; continue; }   // pega en la línea de fondo / palo
      // adentro del arco: red atrás, a los costados y arriba
      const xb = x + s * (GD - BR); if (s < 0 ? p.x < xb : p.x > xb){ p.x = xb; v.x = -s * Math.abs(v.x) * .25; }
      if (s < 0 ? p.x < x : p.x > x){
        if (p.z < FZC - GW + BR){ p.z = FZC - GW + BR; v.z = Math.abs(v.z) * .3; } if (p.z > FZC + GW - BR){ p.z = FZC + GW - BR; v.z = -Math.abs(v.z) * .3; }
        if (p.y > gTop - BR){ p.y = gTop - BR; v.y = -Math.abs(v.y) * .3; }
      }
    }
    if (p.y > floorY + 40) v.y = Math.min(v.y, 0);
  }
  // mi auto contra la pelota: carrocería vertical hasta s.y + 1.85 (permite arrastrar y patear raso sin levantarla)
  // y domo en el techo solo cuando la pelota cae realmente arriba del auto (p.y > s.y + 1.95).
  function carHitsBall(G, dt){
    const c = G.d.car, s = c.state, def = api.carDef(c.key) || { len: 4, wx: .8 }, { p, v } = fut.b;
    fut.kickCd = Math.max(0, fut.kickCd - dt);
    fut.netCd = Math.max(0, fut.netCd - dt);
    fut.sfxCd = Math.max(0, fut.sfxCd - dt);
    if (fut.kickCd > 0) return;
    const L = def.len / 2 + .08, W = def.wx + .30, sh = Math.sin(s.h), ch = Math.cos(s.h);
    const dx = p.x - s.x, dz = p.z - s.z, lz = dx * sh + dz * ch, lx = dx * ch - dz * sh;
    const YTOP = s.y + 1.85, HD = .55;
    const onRoof = p.y > YTOP + .10 && Math.abs(lx) < W + BR * .55 && Math.abs(lz) < L + BR * .55;
    let qx, qy, qz, nx, ny, nz, d, dome = false;
    if (!onRoof){
      const cx = Math.max(-W, Math.min(W, lx)), cz = Math.max(-L, Math.min(L, lz));
      qy = Math.max(s.y + .2, Math.min(YTOP, p.y));
      qx = s.x + cx * ch + cz * sh; qz = s.z - cx * sh + cz * ch;
      nx = p.x - qx; ny = p.y - qy; nz = p.z - qz; d = Math.hypot(nx, ny, nz);
      if (d > BR) return;
      if (d < 1e-3){ nx = sh; ny = 0; nz = ch; } else { nx /= d; ny /= d; nz /= d; }
      // En contacto lateral/frontal en el suelo, mantener la normal horizontal para que se pueda arrastrar sin levantarla
      if (p.y <= YTOP + .05){ ny = 0; const hl = Math.hypot(nx, nz) || 1; nx /= hl; nz /= hl; }
    } else {
      const ly = p.y - YTOP, r = Math.hypot(lx / W, ly / HD, lz / L) || 1e-3;
      const sx = lx / r, sy = ly / r, sz = lz / r;
      qx = s.x + sx * ch + sz * sh; qy = YTOP + sy; qz = s.z - sx * sh + sz * ch;
      d = Math.hypot(p.x - qx, p.y - qy, p.z - qz) * (r < 1 ? -1 : 1);
      if (d > BR) return;
      const gx = lx / (W * W), gy = ly / (HD * HD), gz = lz / (L * L);
      nx = gx * ch + gz * sh; ny = gy; nz = -gx * sh + gz * ch;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      dome = true;
    }
    const rvx = v.x - s.vx, rvz = v.z - s.vz, vn = rvx * nx + v.y * ny + rvz * nz;
    const turbo = !!s.turbo;
    const pen = BR - d;
    if (vn >= -.08 && pen <= .01) return;
    const impact = Math.max(0, -vn);
    if (dome){
      const j = (1 + .22) * impact; v.x += j * nx; v.y += j * ny; v.z += j * nz;
      let hx = nx, hz = nz, hl = Math.hypot(hx, hz);
      if (hl < .35){ const sp = Math.hypot(s.vx, s.vz); if (sp > 1){ hx = -s.vx / sp; hz = -s.vz / sp; } else { const a = Math.random() * Math.PI * 2; hx = Math.cos(a); hz = Math.sin(a); } hl = 1; }
      v.x += hx / hl * 2.6; v.z += hz / hl * 2.6;
      p.set(qx + nx * (BR + .02), qy + ny * (BR + .02), qz + nz * (BR + .02));
      fut.kickCd = .08;
    } else {
      // Arrastre / dribble suave cuando el impacto es bajo; tiro potente si venís rápido o con turbo
      const dribble = !turbo && impact < 5.5;
      const e = dribble ? .06 : (turbo ? .52 : .28);
      const j = (1 + e) * impact;
      v.x += j * nx; v.z += j * nz;
      // En arrastre acompaña la velocidad tangencial del auto suavemente para poder girar llevándola
      if (dribble){
        v.x += (s.vx - v.x) * .22;
        v.z += (s.vz - v.z) * .22;
      } else {
        // En golpes medios/fuertes levanta un poco para que pique, y más todavía con turbo
        const lift = turbo ? Math.max(0, Math.min(5.2, (impact - 3.5) * .19)) : Math.max(0, Math.min(3.8, (impact - 4.5) * .14));
        v.y += j * ny + lift;
      }
      p.set(qx + nx * (BR + .015), p.y, qz + nz * (BR + .015));
      fut.kickCd = dribble ? .015 : .08;
    }
    fut.hold = .35;
    if (fut.netCd <= 0 || impact >= 5.5){
      G.send({ k: 'kick', p: [p.x, p.y, p.z].map(x => +x.toFixed(2)), v: [v.x, v.y, v.z].map(x => +x.toFixed(2)) });
      fut.netCd = .07;
    }
    if (impact > 3.5 && fut.sfxCd <= 0){ api.sfx('kick'); fut.sfxCd = .16; }
  }
  function futSlot(G){
    const i = G.pl.findIndex(p => p[0] === selfId()), team = i % 2, k = Math.floor(i / 2), n = Math.ceil((G.pl.length - team) / 2);
    const x = team ? FX1 - 14 - (k % 2) * 6 : FX0 + 14 + (k % 2) * 6, z = FZC + (k - (n - 1) / 2) * (n > 5 ? 7.4 : 9);
    return { x, z, h: team ? -Math.PI / 2 : Math.PI / 2, team };
  }
  function futKickoff(G){ const s = futSlot(G); api.placeCar(G.d.car, s.x, s.z, s.h); G.d.lockT = G.t + 2.5; api.setLock(true); ballReset(); }
  function ballNet(e, from, host){
    if (!fut) return;
    if (e.k === 'kick'){
      const d = Math.hypot(e.p[0] - fut.b.p.x, e.p[1] - fut.b.p.y, e.p[2] - fut.b.p.z);
      if (d > 3.5) fut.b.p.set(...e.p);
      else fut.b.p.set(fut.b.p.x + (e.p[0] - fut.b.p.x) * .45, fut.b.p.y + (e.p[1] - fut.b.p.y) * .45, fut.b.p.z + (e.p[2] - fut.b.p.z) * .45);
      fut.b.v.set(...e.v);
      fut.tgt = { p: e.p, v: e.v, at: performance.now() };
      fut.hold = .12;
    } else if (e.k === 'b' && from === host){
      if (fut.hold > 0) return;
      fut.tgt = { p: e.p, v: e.v, at: performance.now() };
    }
  }
  function ballFollow(dt){   // corrige suave hacia lo que manda el anfitrión sin micro-cortes ni saltos
    fut.hold -= dt;
    const T = fut.tgt; if (!T || fut.hold > 0) return;
    const age = Math.min(.22, (performance.now() - T.at) / 1000), { p, v } = fut.b;
    const tx = T.p[0] + T.v[0] * age, tz = T.p[2] + T.v[2] * age;
    const ty = Math.max(BGY + ruralReliefY(tx, tz) + BR, T.p[1] + T.v[1] * age - 5.1 * age * age);
    const err = Math.hypot(tx - p.x, ty - p.y, tz - p.z);
    if (err > 8){ p.set(tx, ty, tz); v.set(...T.v); return; }
    if (err < .08) return;
    const kP = 1 - Math.exp(-8.5 * dt), kV = 1 - Math.exp(-4.5 * dt);
    p.x += (tx - p.x) * kP; p.y += (ty - p.y) * kP; p.z += (tz - p.z) * kP;
    v.x += (T.v[0] - v.x) * kV; v.y += (T.v[1] - v.y) * kV; v.z += (T.v[2] - v.z) * kV;
  }
  function ballDraw(dt){
    const { p, v } = fut.b; fut.mesh.position.copy(p);
    if (Math.hypot(v.x, v.z) > .1){ fut.mesh.rotation.z -= v.x * dt / BR; fut.mesh.rotation.x += v.z * dt / BR; }
  }
  DEFS.push({
    id: 'futbol', name: 'Fútbol con autos', icon: '⚽', color: '#3d8bfd', spot: [146.25, 90], min: 1, max: 12, blockE: true,
    desc: 'Kangoos rojas contra azules en la cancha del Club Rivadavia, con una pelota de playa gigante y arcos grandes. 4 minutos; los autos no se rompen, tienen turbo (Shift) y empujan fuerte',
    start(G){
      const s = futSlot(G), c = api.takeCar('kangoo', s.x, s.z, s.h);
      api.repairCar(c); api.setTempPaint(c, s.team ? '#1d63dc' : '#d62828');
      api.setTurbo(c, FUT_TURBO); api.setBoost(c, 1.25, 2.9, 2.4); api.setDmg(0); api.setPush(2.4); api.setCarFriction?.(0);
      G.d = { car: c, sc: [0, 0], dur: 240, lockT: 3, team: s.team, goalT: -1 };
      api.setLock(true); futBuild(); ballReset();
    },
    watch(G, on){ if (on){ futBuild(); ballReset(); } else futClear(); },
    watchUpdate(G, dt){ if (!fut) return; ballStep(dt); ballFollow(dt); ballDraw(dt); },
    onWatch(G, e, from){ ballNet(e, from, G.host); },
    update(G, dt){
      const D = G.d;
      if (G.t < D.lockT){ api.setLock(true); const n = Math.ceil(D.lockT - G.t); if (n !== D.cnt){ D.cnt = n; big(String(n), '', .7); api.sfx('count'); } }
      else if (D.cnt){ D.cnt = 0; api.setLock(false); big('¡YA!', '', .7); api.sfx('go'); }
      if (D.car.state.broken || D.car.state.hp < 100) api.repairCar(D.car);
      if (!fut) return;
      ballStep(dt);
      if (G.t >= D.lockT && api.state().driving) carHitsBall(G, dt);
      const b = fut.b;
      if (G.isHost){
        // el anfitrión manda la pelota a 20 Hz para evitar micro-cortes y cuenta los goles
        if ((fut.sendT += dt) > .05){ fut.sendT = 0; G.send({ k: 'b', p: [b.p.x, b.p.y, b.p.z].map(v => +v.toFixed(2)), v: [b.v.x, b.v.y, b.v.z].map(v => +v.toFixed(2)) }); }
        if (D.goalT < 0){
          const inMouth = Math.abs(b.p.z - FZC) < GW && b.p.y < ruralReliefY(b.p.x, FZC) + GH;
          if (inMouth && b.p.x < FX0 - BR) G.emit({ k: 'goal', team: 1 });
          else if (inMouth && b.p.x > FX1 + BR) G.emit({ k: 'goal', team: 0 });
        }
        if (G.t > D.dur && D.goalT < 0){ const [a, c] = D.sc; G.finish(a === c ? `Empate ${a} a ${c}` : `Ganaron los ${a > c ? 'rojos' : 'azules'} ${Math.max(a, c)} a ${Math.min(a, c)}`); }
      } else ballFollow(dt);
      ballDraw(dt);
      if (D.goalT >= 0 && G.t > D.goalT){ D.goalT = -1; futKickoff(G); }
    },
    onEv(G, e, from){
      const D = G.d;
      if (e.k === 'b' || e.k === 'kick') ballNet(e, from, G.host);
      else if (e.k === 'goal' && D.goalT < 0 && from === G.host){
        D.sc[e.team]++; D.goalT = G.t + 3;
        big(e.team === D.team ? '¡GOOOL!' : 'Gol de ellos', `🔴 ${D.sc[0]} - ${D.sc[1]} 🔵`, 2.6); api.sfx(e.team === D.team ? 'goal' : 'miss');
      }
    },
    hud(G){ const D = G.d; return `<div class="jb"><span style="color:#ff6b5e">${D.sc[0]}</span> - <span style="color:#6aa8ff">${D.sc[1]}</span></div>${fmtT(D.dur - G.t)} · jugás para los <b style="color:${D.team ? '#6aa8ff' : '#ff6b5e'}">${D.team ? 'azules' : 'rojos'}</b> (atacás el arco ${D.team ? 'rojo' : 'azul'}) · Shift: turbo`; },
    cleanup(G){
      futClear();
      const c = G.d?.car;
      if (c){
        api.setTempPaint(c, null); api.setTurbo(c, null); api.setBoost(c, 1, 1);
        api.repairCar(c); api.removeCar?.(c);
      }
      api.setCarFriction?.(1);
    },
  });

  // ================================================================
  // CARRERA A PIE alrededor de la plaza de la Iglesia: 3 vueltas, aros en las esquinas y a mitad de cuadra.
  // ================================================================
  const PIE_CPS = [[-30, -332], [-11, -332], [-11, -290], [-11, -248], [-51, -248], [-92, -248], [-92, -290], [-92, -332], [-60, -332]];
  const PIE_LAPS = 3;
  const PIE_BEST = () => +(localStorage.getItem('peyrano-pie-best') || 0);
  const pieRings = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(3.2, .16, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: i ? 0xbfe8ff : 0x5ec8ff, transparent: true, opacity: i ? .3 : .75, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  function placeRing(m, k){
    if (k == null){ m.visible = false; return; }
    const a = PIE_CPS[k % PIE_CPS.length], b = PIE_CPS[(k + PIE_CPS.length - 1) % PIE_CPS.length];
    m.visible = true; m.position.set(a[0], .1 + ruralReliefY(a[0], a[1]), a[1]); m.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1]);
    m.material.color.set(k === PIE_CPS.length * PIE_LAPS - 1 ? 0xffffff : (m === pieRings[0] ? 0x5ec8ff : 0xbfe8ff));
  }
  DEFS.push({
    id: 'pie', name: 'Carrera a pie', icon: '🐇', color: '#5ec8ff', spot: [-52, -370], min: 1, max: 12, blockE: true,
    desc: '3 vueltas corriendo alrededor de la plaza de la Iglesia, pasando por todos los aros',
    start(G){
      const i = G.pl.findIndex(p => p[0] === selfId());
      api.place(-66 - Math.floor(i / 3) * 2.5, -332 + (i % 3 - 1) * 2.2, Math.PI / 2);
      G.d = { cp: 0, done: {}, prog: {}, fin: null, t0: 3, firstT: 0 };
    },
    update(G, dt){
      const D = G.d, total = PIE_CPS.length * PIE_LAPS;
      if (G.t < D.t0){ api.setFoot(1, true); const n = Math.ceil(D.t0 - G.t); if (n !== D.cnt){ D.cnt = n; big(String(n), '', .7); api.sfx('count'); } }
      else if (D.cnt){ D.cnt = 0; api.setFoot(1, false); big('¡YA!', '', .7); api.sfx('go'); }
      if (D.fin == null && G.t >= D.t0){
        const p = api.state().pos, c = PIE_CPS[D.cp % PIE_CPS.length];
        if (Math.hypot(p.x - c[0], p.z - c[1]) < 4.5){
          D.cp++; api.sfx('cp'); G.send({ k: 'cp', n: D.cp }); D.prog[selfId()] = D.cp;
          if (D.cp >= total){ D.fin = (G.t - D.t0) * 1000; G.emit({ k: 'fin', ms: Math.round(D.fin) }); if (!PIE_BEST() || D.fin < PIE_BEST()) localStorage.setItem('peyrano-pie-best', String(Math.round(D.fin))); }
        }
      }
      placeRing(pieRings[0], D.fin == null ? D.cp : null); placeRing(pieRings[1], D.fin == null && D.cp + 1 < total ? D.cp + 1 : null);
      if (G.isHost){
        const n = Object.keys(D.done).length;
        if (n && (n >= G.pl.length || G.t - D.firstT > 45)) G.finish('Llegaron: ' + Object.entries(D.done).sort((a, b) => a[1] - b[1]).map(([id, ms], i) => `${i + 1}. ${G.name(id)} ${fmtMs(ms)}`).join(' · '));
        else if (G.t > 420) G.finish('Se acabó el tiempo');
      }
    },
    onEv(G, e, from){
      if (e.k === 'cp') G.d.prog[from] = e.n;
      else if (e.k === 'fin' && !(from in G.d.done)){ if (!Object.keys(G.d.done).length) G.d.firstT = G.t; G.d.done[from] = e.ms; G.d.prog[from] = PIE_CPS.length * PIE_LAPS; big(from === selfId() ? `¡LLEGASTE! ${fmtMs(e.ms)}` : `${G.name(from)} llegó`, from === selfId() ? `Puesto ${Object.keys(G.d.done).length}` : fmtMs(e.ms), 2.2); api.sfx('fin'); }
    },
    hud(G){
      const D = G.d, total = PIE_CPS.length * PIE_LAPS, lap = Math.min(PIE_LAPS, Math.floor(D.cp / PIE_CPS.length) + 1);
      const order = G.pl.map(([id, n]) => [n, id in D.done ? 1e9 - D.done[id] : (D.prog[id] || 0)]).sort((a, b) => b[1] - a[1]);
      const pos = order.findIndex(o => o[0] === G.name(selfId())) + 1;
      return `<div class="jb">${D.fin != null ? fmtMs(D.fin) : fmtMs(Math.max(0, G.t - D.t0) * 1000)}</div>Vuelta ${lap}/${PIE_LAPS} · control ${D.cp % PIE_CPS.length}/${PIE_CPS.length} · puesto ${pos}/${G.pl.length}${PIE_BEST() ? `<div class="jr">Tu récord: ${fmtMs(PIE_BEST())}</div>` : ''}`;
    },
    cleanup(){ for (const r of pieRings) r.visible = false; },
  });

  // ================================================================
  // RESCATE EN HELICÓPTERO: 6 tramos contra reloj (cargar y entregar) aterrizando en canchas y campos. Puntos por el tiempo que sobra.
  // ================================================================
  const SPOTS = [['la cancha del Polideportivo', -290, 455], ['la cancha del Club Rivadavia', 146, 108.5], ['el descampado', -347, 39], ['el campo de la cava', 540, -175], ['las lomadas del norte', -110, 700], ['el campo de las rampas', 112, -740], ['el campo de la chacra', -520, 160]];
  const beam = (() => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffe14a, map: glowTex, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 90, 32, 1, true), m); c.position.y = 45; c.rotation.x = Math.PI; g.add(c);
    const r = new THREE.Mesh(new THREE.RingGeometry(12, 14, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); r.position.y = .15; g.add(r);
    g.visible = false; scene.add(g); return { g, m, r }; })();
  const RESC_BEST = () => +(localStorage.getItem('peyrano-rescate-best') || 0);
  DEFS.push({
    id: 'rescate', name: 'Rescate en helicóptero', icon: '🚁', color: '#ffe14a', spot: [80, -690], min: 1, max: 1, solo: true, blockE: true,
    desc: 'Agarrás el helicóptero y tenés que cargar y entregar paquetes aterrizando en canchas y campos del pueblo, contra reloj. Si se rompe el helicóptero, perdés',
    start(G){
      api.startHeli(92, -702, Math.PI);
      const r = rng(G.seed), legs = []; let prev = -1;
      for (let i = 0; i < 6; i++){ let k; do { k = Math.floor(r() * SPOTS.length); } while (k === prev); legs.push(k); prev = k; }
      G.d = { legs, i: 0, hold: 0, score: 0, from: [92, -702] };
      G.d.left = this.legTime(G.d.from, SPOTS[legs[0]]);
    },
    legTime(a, s){ return Math.round(Math.hypot(s[1] - a[0], s[2] - a[1]) / 20 + 35); },
    update(G, dt){
      const D = G.d; if (D.done) return;
      const s = SPOTS[D.legs[D.i]], st = api.state(), h = st.heli, pick = D.i % 2 === 0;
      beam.g.visible = true; beam.g.position.set(s[1], ruralReliefY(s[1], s[2]), s[2]); beam.m.color.set(pick ? 0xffe14a : 0x3fd16a); beam.r.material.color.set(pick ? 0xffe14a : 0x3fd16a);
      D.left -= dt;
      const d = Math.hypot(h.x - s[1], h.z - s[2]);
      if (st.flying && h.grounded && d < 14){ D.hold += dt; if (D.hold > 1.5){
        D.hold = 0; D.score += Math.max(0, Math.ceil(D.left)) * 10 + 50; api.sfx('cp');
        big(pick ? '📦 ¡Paquete cargado!' : '✅ ¡Entregado!', `+${Math.max(0, Math.ceil(D.left)) * 10 + 50} puntos`, 1.8);
        D.from = [s[1], s[2]]; D.i++;
        if (D.i >= D.legs.length){ D.done = true; beam.g.visible = false; if (D.score > RESC_BEST()) localStorage.setItem('peyrano-rescate-best', String(D.score)); G.emit({ k: 'res', ok: 1, score: D.score }); G.finish(`${G.name(selfId())} completó el rescate con ${D.score} puntos`); return; }
        D.left = this.legTime(D.from, SPOTS[D.legs[D.i]]);
      } } else D.hold = 0;
      if (D.left <= 0 || h.broken || (!st.flying && G.t > 2 && (D.offT = (D.offT || 0) + dt) > 10)){
        D.done = true; beam.g.visible = false; if (D.score > RESC_BEST()) localStorage.setItem('peyrano-rescate-best', String(D.score));
        G.finish(`${G.name(selfId())} hizo ${D.score} puntos (${h.broken ? 'se rompió el helicóptero' : D.left <= 0 ? 'se le acabó el tiempo' : 'se bajó'})`); return;
      }
      if (st.flying) D.offT = 0;
      // flecha hacia el objetivo, relativa a la cámara
      const ang = Math.atan2(s[1] - h.x, s[2] - h.z) - (api.camYaw() + Math.PI);
      arrowEl.style.display = 'block'; arrowEl.style.transform = `translateX(-50%) rotate(${-ang}rad)`;
    },
    hud(G){
      const D = G.d; if (D.done) return 'Terminado';
      const s = SPOTS[D.legs[D.i]], h = api.state().heli, d = Math.round(Math.hypot(h.x - s[1], h.z - s[2]));
      return `<div class="jb">${fmtT(D.left)}</div>${D.i % 2 === 0 ? '📦 Cargá el paquete en' : '🏁 Entregalo en'} <b>${s[0]}</b> · ${d} m<div class="jr">Tramo ${D.i + 1}/6 · ${D.score} puntos${RESC_BEST() ? ` · récord ${RESC_BEST()}` : ''}${D.hold > 0 ? ' · aterrizando…' : ''}</div>`;
    },
    cleanup(){ beam.g.visible = false; arrowEl.style.display = 'none'; },
  });

  // ---------- círculos de cada juego ----------
  for (const d of DEFS) d.circle = makeCircle(d.spot[0], d.spot[1], d.color, `${d.icon} ${d.name.toUpperCase()}`);

  // ---------- loop ----------
  let anim = 0, hudT = 0;
  function update(dt){
    anim += dt;
    if (bigT > 0){ bigT -= dt; if (bigT <= 0) bigEl.style.display = 'none'; }
    const online = mp.connected, now = performance.now();
    for (const k in busy) if (now - busy[k].t > 60000 && !(M && M.def.id === k)) delete busy[k];
    for (const d of DEFS){
      d.circle.g.visible = !M && !busy[d.id] && (online || d.min <= 1);
      if (d.circle.g.visible) d.circle.ringM.opacity = .6 + .35 * Math.sin(anim * 3);
    }
    for (const [m, w] of watch){ w.t += dt; w.def.watchUpdate?.(w, dt); }
    if (!M){ stepLobby(dt); return; }
    M.t = (performance.now() - M.t0) / 1000;   // con el reloj (no sumando cuadros): si a uno se le traba un cuadro, la cuenta sigue pareja con los demás
    if (M.isHost && (M.hbT = (M.hbT || 0) + dt) > 15){ M.hbT = 0; send({ k: 'hb', m: M.m, g: M.def.id }); }
    checkDrops(dt);
    if (!M) return;
    M.def.update(M, dt);
    if (!M) return;
    if ((hudT += dt) > .15){ hudT = 0; hudEl.style.display = 'block'; hudEl.innerHTML = `<div class="jt">${M.def.icon} ${esc(M.def.name.toUpperCase())} · Q: abandonar</div>${M.def.hud(M)}`; }
  }
  function prompt(){
    if (M) return '';
    const d = inCircleOf(); if (!d) return '';
    return myReady
      ? `✅ Listo para ${d.name} · L / E para cancelar`
      : `L / E: marcar LISTO para ${d.name}`;
  }
  // puntos extra en el mapa (la mancha en rojo) y si hay que esconder a los demás del mapa
  function mapDots(){ return M && M.def.mapDots ? M.def.mapDots(M) : []; }

  return {
    update, onNet, tryStart, quit, prompt, mapDots, results, DEFS,
    get playing(){ return !!M; },
    get tag(){ return M ? M.m : ''; },
    get blocksE(){ return !!(M && M.def.blockE); },
    get current(){ return M ? M.def.id : ''; },
    _dbg: { get fut(){ return fut; }, futBuild, futClear, ballStep, carHitsBall, makeBumper, get M(){ return M; } },
    isBusy: id => !!busy[id] || (M && M.def.id === id),
  };
}
