// Multijugador Peer-to-Peer por WebRTC (Trystero/MQTT — sin servidor propio, compatible con GitHub Pages)
// Sincroniza jugadores a pie, autos y helicópteros (con múltiples pasajeros: Supra 2, resto 4),
// colisiones reales entre vehículos (cuerpos cinemáticos con velocidad + transferencia de impulso),
// etiquetas flotantes, chat rápido (T), marcadores en minimapa/mapa grande y hora del día.
import { buildHeliMesh } from './helicopter.js';
import { buildAvatar, applyLook, decodeLook, LOOK_DEFAULT } from './avatar.js';

const TRYSTERO_URLS = [
  'https://cdn.jsdelivr.net/npm/trystero@0.22.0/mqtt/+esm',
  'https://esm.sh/trystero@0.22.0/mqtt',
];
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];
const SHIRT_COLORS = ['#2f6fb5', '#d9483b', '#2e9a55', '#e6a817', '#8b5cf6', '#ec4899'];

// ---- Gestos (teclas 1–5 a pie): animación de los brazos y globito con emoji arriba de la cabeza ----
export const EMOTES = { 1: ['👋', 'saluda', 'Saludo'], 2: ['🎉', 'festeja', 'Festejo'], 3: ['👉', 'señala', 'Señalar'], 4: ['👏', 'aplaude', 'Aplauso'], 5: ['😂', 'se ríe', 'Risa'], 6: ['🤸', 'hace un backflip', 'Backflip'] };
// pisa la animación de caminar mientras dura el gesto (t = segundos desde que empezó)
export function applyEmote(av, k, t, g = av.g){
  const s = Math.sin(t * 9);
  if (k == 1){ av.armR.rotation.x = -2.7; av.armR.rotation.z = -.35 - s * .35; }
  else if (k == 2){ av.armL.rotation.x = av.armR.rotation.x = -2.9 + s * .15; av.armL.rotation.z = .3; av.armR.rotation.z = -.3; if (g) g.position.y += Math.abs(Math.sin(t * 6)) * .35; }
  else if (k == 3){ av.armR.rotation.x = -1.55; av.armR.rotation.z = 0; }
  else if (k == 4){ const cl = .26 + .24 * (.5 + .5 * Math.sin(t * 14)); av.armL.rotation.x = av.armR.rotation.x = -1.42; av.armL.rotation.y = av.armR.rotation.y = 0; av.armL.rotation.z = -cl; av.armR.rotation.z = cl; }
  else if (k == 5){ av.armL.rotation.x = av.armR.rotation.x = -.6; if (g) g.rotation.z = Math.sin(t * 14) * .08; }
  else if (k == 6 && t < .75){ av.armL.rotation.x = av.armR.rotation.x = -2.8; av.legL.rotation.x = av.legR.rotation.x = -.9; }   // backflip: brazos arriba y rodillas encogidas
}
export function resetEmote(av){ av.armL.rotation.y = av.armR.rotation.y = 0; av.armL.rotation.z = av.armR.rotation.z = 0; }
export function makeBubble(THREE, scene){
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(.9, .9, 1); sp.renderOrder = 11; sp.visible = false; scene.add(sp);
  return { sp, set(e){ c.clearRect(0, 0, 96, 96); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(48, 44, 40, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(40, 80); c.lineTo(48, 94); c.lineTo(56, 80); c.fill(); c.font = '46px system-ui, Segoe UI Emoji, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 48, 47); tex.needsUpdate = true; } };
}

export function maxSeatsOf(mode, carKey) {
  if (mode === 'car' && carKey === 'supra') return 2;
  if (mode === 'car' || mode === 'heli') return 4;
  return 0;
}

export function createMultiplayer(env) {
  const {
    THREE, CANNON, lam, scene, world, matChassis, logoTex, CAR_DEFS,
    getLocalState, onRemoteTime, getLocalTime, onStatusChange, onChatLock,
    onRemoteHit, onRemoteExplode, onRace, onPen, onJuego, isGhost, ghostLook, audio,
    getParked, parkedGhost,
    makeWeapon, onPunch, onRemoteRocket, onShot,   // arma en la mano de los demás, piñas, cohetes y tiros de los otros
  } = env;

  let trysteroMod = null;
  let room = null, sendState = null, sendEvt = null, selfId = '';
  let roomCode = '', connected = false, connecting = false;
  let playerName = localStorage.getItem('peyrano-mp-name') || ('Vecino_' + Math.floor(100 + Math.random() * 900));
  let playerColor = localStorage.getItem('peyrano-mp-color') || SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)];

  const peers = new Map();
  const hitCdByPeer = new Map();
  // ---- Puente P2P automático (Mesh Relay): si A↔B y B↔C conectan pero A↔C falla por NAT simétrico o señalización,
  // B reenvía el estado y eventos entre A y C de forma transparente (hasta 2 saltos, sin bucles ni duplicados) ----
  const directPeers = new Set();        // peers con conexión WebRTC directa
  const relayedPeers = new Map();       // peerId -> { via, hp, lastSeen } (solo alcanzables por puente)
  const meshCapable = new Set();        // peers directos que soportan el protocolo de puente
  const peerDirect = new Map();         // directPeerId -> Set<peerId> (sus conexiones directas)
  const peerKnown = new Map();          // directPeerId -> Set<peerId> (todos los que conoce)
  const peerMeshAt = new Map();         // directPeerId -> última vez que mandó 'mesh'
  const rawStates = new Map();          // peerId -> { d, via, hp, ts, lk, pk, seq }
  const sentToTarget = new Map();       // targetDirectId -> Map<sourceId, { seq, lk, pk }>
  const seenMsgs = new Map();           // msgId -> timestamp (antiduplicado de eventos)
  let evSeq = 0, stSeq = 0, relayAcc = 0, meshAcc = 0, pruneAcc = 0;
  let sendAcc = 0, chatOpen = false;
  let pkSig = '', pkT = 0;   // último envío de la lista de autos estacionados
  let myLook = '', lkT = -1e9;   // mi personaje (avatar.js): va en el estado cuando cambia y cada 2 s para los que recién entran
  const SEND_HZ = 30, RELAY_HZ = 15, MESH_SEC = 1.2;
  // con la pestaña en segundo plano o en pausa el navegador frena el loop: igual seguimos mandando estado y puenteando (5 Hz)
  // para que los demás no te vean congelado ni pierdan el puente si estabas conectando a otros dos jugadores
  let lastUpd = 0;
  setInterval(() => {
    if (!connected || (!document.hidden && performance.now() - lastUpd <= 400)) return;
    const now = performance.now();
    try { sendStateNow(); } catch (e) {}
    try { flushRelays(now); } catch (e) {}
    if ((meshAcc += .2) >= MESH_SEC) { meshAcc = 0; sendMesh(); }
    if ((pruneAcc += .2) >= 1) { pruneAcc = 0; prunePeers(now); }
  }, 200);

  // ---- Helpers 3D para avatares y nametags remotos ----
  // personaje personalizable (avatar.js): arranca con la pinta por defecto y la remera de su color, hasta que llega su look
  function makeRemoteAvatar(hexCol) {
    const av = buildAvatar(THREE, lam, { ...LOOK_DEFAULT, topCol: hexCol });
    scene.add(av.g);
    return av;
  }

  function makeNameTag(text, dotColor) {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 72;
    const c = cv.getContext('2d');
    const draw = (t, col) => {
      c.clearRect(0, 0, 320, 72);
      c.font = 'bold 26px system-ui, Segoe UI, sans-serif';
      const tw = Math.min(250, c.measureText(t).width);
      const w = tw + 46, x = (320 - w) / 2;
      c.fillStyle = 'rgba(14, 20, 28, 0.78)';
      c.beginPath(); c.roundRect(x, 12, w, 46, 23); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = col || '#f2c21b';
      c.beginPath(); c.arc(x + 22, 35, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(t.slice(0, 18), x + 36, 36);
    };
    draw(text, dotColor);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(2.8, .63, 1);
    sp.renderOrder = 10;
    scene.add(sp);
    return { sp, tex, update(t, col) { draw(t, col); tex.needsUpdate = true; } };
  }

  // ---- UI: HUD de sala + Chat rápido ----
  const hudEl = document.createElement('div');
  hudEl.id = 'mpHud';
  hudEl.innerHTML = `
    <div class="mph-row">
      <span class="mph-dot"></span>
      <span id="mphTitle">Sala</span>
      <button id="mphCopy" title="Copiar link de invitación">🔗 Copiar link</button>
    </div>
    <div id="mphPeers" class="mph-peers"></div>
    <div class="mph-hint"><b>T</b>: chat · <b>Esc</b>: menú</div>`;
  document.body.appendChild(hudEl);

  const chatWrap = document.createElement('div');
  chatWrap.id = 'mpChat';
  chatWrap.innerHTML = `<div id="mpLog"></div><input id="mpIn" type="text" maxlength="120" placeholder="Escribí un mensaje y apretá Enter...">`;
  document.body.appendChild(chatWrap);
  const logEl = chatWrap.querySelector('#mpLog');
  const inEl = chatWrap.querySelector('#mpIn');

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function pushChat(who, msg, col = '#f2c21b') {
    const line = document.createElement('div');
    line.className = 'mpc-line';
    line.innerHTML = who
      ? `<b style="color:${col}">${esc(who)}:</b> ${esc(msg)}`
      : `<span class="mpc-sys">${esc(msg)}</span>`;
    logEl.appendChild(line);
    while (logEl.children.length > 7) logEl.removeChild(logEl.firstChild);
    setTimeout(() => { line.style.opacity = '0'; setTimeout(() => line.remove(), 600); }, 13000);
  }

  function refreshHud() {
    if (!connected) { hudEl.style.display = 'none'; chatWrap.style.display = 'none'; onStatusChange?.({ connected, connecting, roomCode, count: 1 }); return; }
    // La lista de jugadores ahora se muestra con Tab o al pausar el juego (sin tapar la pantalla)
    hudEl.style.display = 'none';
    chatWrap.style.display = 'flex';
    const count = 1 + peers.size;
    onStatusChange?.({ connected, connecting, roomCode, count });
  }

  hudEl.querySelector('#mphCopy').onclick = () => copyInviteLink(hudEl.querySelector('#mphCopy'));

  function getInviteUrl(code = roomCode) {
    const url = new URL(location.href);
    url.searchParams.set('sala', code);
    return url.toString();
  }

  function copyInviteLink(btn) {
    const code = (roomCode || '').trim();
    if (!code) return;
    const url = getInviteUrl(code);
    navigator.clipboard?.writeText(url).catch(() => {});
    if (btn) {
      const old = btn.textContent;
      btn.textContent = '✓ ¡Copiado!';
      setTimeout(() => { btn.textContent = old; }, 1600);
    }
    pushChat('', 'Link de invitación copiado: ' + url);
  }

  function openChat() {
    if (!connected || chatOpen) return;
    chatOpen = true;
    inEl.style.display = 'block';
    inEl.value = '';
    inEl.focus();
    onChatLock?.(true);
  }

  function closeChat(relock = true) {
    if (!chatOpen) return;
    chatOpen = false;
    inEl.blur();
    inEl.style.display = 'none';
    onChatLock?.(false, relock);
  }

  inEl.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.code === 'Escape') { e.preventDefault(); closeChat(true); }
    else if (e.code === 'Enter') {
      e.preventDefault();
      const txt = inEl.value.trim();
      if (txt && sendEvt) {
        emitEvt({ t: 'chat', n: playerName, c: playerColor, m: txt });
        pushChat(playerName, txt, playerColor);
      }
      closeChat(true);
    }
  });

  // ---- Manejo de vehículos y colisiones de peers remotos ----
  function destroyPeerVehicle(p) {
    if (p.veh) {
      scene.remove(p.veh.g);
      p.veh = null;
    }
    if (p.body) {
      if (world.bodies.includes(p.body)) world.removeBody(p.body);
      p.body = null;
    }
    p.vehType = '';
  }

  function setPeerVehicle(p, mode, carKey) {
    const want = mode === 'heli' ? 'heli' : (mode === 'car' && CAR_DEFS[carKey] ? carKey : '');
    if (p.vehType === want) {
      p.avatar.g.visible = (mode === 'foot' || mode === 'rag');
      return;
    }
    destroyPeerVehicle(p);
    p.vehType = want;
    if (!want) {
      p.avatar.g.visible = (mode === 'foot' || mode === 'rag');
      return;
    }
    p.avatar.g.visible = false;
    const sx = p.hasState ? p.pos.x : p.tgtPos.x;
    const sy = p.hasState ? p.pos.y : p.tgtPos.y;
    const sz = p.hasState ? p.pos.z : p.tgtPos.z;
    const sq = p.hasState ? p.q : p.tgtQ;
    const ghost = !!isGhost?.(p.id);
    if (want === 'heli') {
      p.veh = buildHeliMesh({ THREE, lam, scene, logoTex, withLight: false });
      const b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: matChassis });
      b.addShape(new CANNON.Box(new CANNON.Vec3(.98, .75, 1.9)), new CANNON.Vec3(0, 1.15, .15));
      b.position.set(sx, sy, sz); b.quaternion.set(sq.x, sq.y, sq.z, sq.w);
      b.collisionFilterGroup = ghost ? 0 : 1; b.collisionFilterMask = ghost ? 0 : -1;
      b.kind = 'remote'; b.peerId = p.id; b.vehMass = 1450;
      world.addBody(b);
      p.body = b;
    } else {
      const def = CAR_DEFS[want];
      p.veh = def.make();
      const b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: matChassis });
      for (const [hx, hy, hz, ox, oy, oz] of def.shapes) {
        b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(ox, def.chY + oy, oz));
      }
      b.position.set(sx, sy, sz); b.quaternion.set(sq.x, sq.y, sq.z, sq.w);
      b.collisionFilterGroup = ghost ? 0 : 1; b.collisionFilterMask = ghost ? 0 : -1;
      b.kind = 'remote'; b.peerId = p.id; b.vehMass = def.mass;
      world.addBody(b);
      p.body = b;
    }
    if (p.veh) {
      p.veh.g.position.set(sx, sy, sz);
      p.veh.g.quaternion.copy(sq);
      if (p.veh.bodyMat && p.vehColor) p.veh.bodyMat.color.set(p.vehColor);
    }
    p.justSpawned = true;
  }

  // ---- Autos estacionados de cada jugador (los que nadie maneja): todos ven todos los autos siempre ----
  // Llegan en el paquete de estado como pk: [[clave, x, y, z, qx, qy, qz, qw, color], ...] (clave 'heli' = helicóptero).
  // Son cuerpos cinemáticos quietos: se chocan como una pared (sin daño de ida y vuelta) y durante una carrera se atraviesan.
  function makeParked(key) {
    const isHeli = key === 'heli', def = CAR_DEFS[key];
    if (!isHeli && !def) return null;
    const veh = isHeli ? buildHeliMesh({ THREE, lam, scene, logoTex, withLight: false }) : def.make();
    const b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: matChassis });
    if (isHeli) b.addShape(new CANNON.Box(new CANNON.Vec3(.98, .75, 1.9)), new CANNON.Vec3(0, 1.15, .15));
    else for (const [hx, hy, hz, ox, oy, oz] of def.shapes) b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(ox, def.chY + oy, oz));
    b.kind = 'estacionado';
    world.addBody(b);
    return { key, veh, body: b, pos: new THREE.Vector3(), q: new THREE.Quaternion(), tgtPos: new THREE.Vector3(), tgtQ: new THREE.Quaternion(), ghostOn: false, fresh: true };
  }
  function destroyParked(o) {
    scene.remove(o.veh.g);
    if (world.bodies.includes(o.body)) world.removeBody(o.body);
  }
  function clearParked(p) {
    if (!p.parked) return;
    for (const o of p.parked.values()) destroyParked(o);
    p.parked.clear();
  }
  function syncParked(p, list) {
    if (!p.parked) p.parked = new Map();
    const seen = new Set();
    for (const e of list) {
      if (!Array.isArray(e) || e.length < 8) continue;
      const key = String(e[0]);
      let o = p.parked.get(key);
      if (!o) { o = makeParked(key); if (!o) continue; p.parked.set(key, o); }
      seen.add(key);
      o.tgtPos.set(+e[1] || 0, +e[2] || 0, +e[3] || 0);
      o.tgtQ.set(+e[4] || 0, +e[5] || 0, +e[6] || 0, e[7] == null ? 1 : +e[7]);
      if (e[8] && o.veh.bodyMat) o.veh.bodyMat.color.set(e[8]);
    }
    for (const [k, o] of p.parked) if (!seen.has(k)) { destroyParked(o); p.parked.delete(k); }
  }
  function updateParked(p, dt) {
    if (!p.parked || !p.parked.size) return;
    const ghost = !!parkedGhost?.(), k = 1 - Math.exp(-10 * dt);
    for (const o of p.parked.values()) {
      // si el jugador ya se subió a ese auto, se ve el que maneja (no los dos juntos)
      const inUse = (p.mode === 'car' && p.carKey === o.key) || (p.mode === 'heli' && o.key === 'heli');
      o.veh.g.visible = !inUse;
      if (o.fresh || o.pos.distanceToSquared(o.tgtPos) > 100) { o.pos.copy(o.tgtPos); o.q.copy(o.tgtQ); o.fresh = false; }
      else { o.pos.lerp(o.tgtPos, k); o.q.slerp(o.tgtQ, k); }
      o.veh.g.position.copy(o.pos); o.veh.g.quaternion.copy(o.q);
      o.body.position.set(o.pos.x, o.pos.y, o.pos.z);
      o.body.quaternion.set(o.q.x, o.q.y, o.q.z, o.q.w);
      o.body.velocity.set(0, 0, 0);
      const solid = !inUse && !ghost;
      o.body.collisionFilterGroup = solid ? 1 : 0; o.body.collisionFilterMask = solid ? -1 : 0;
      if (o.ghostOn !== ghost) { o.ghostOn = ghost; ghostMats(o.veh.g, ghost); }
    }
  }
  // círculos para que el personaje a pie no atraviese los autos estacionados de los demás (salvo durante una carrera)
  function getParkedCircles() {
    const out = [];
    if (parkedGhost?.()) return out;
    for (const p of peers.values()) {
      if (!p.parked) continue;
      for (const o of p.parked.values()) {
        if (!o.veh.g.visible) continue;
        const def = CAR_DEFS[o.key], len = def ? def.len : 4.2, h = Math.atan2(2 * (o.q.w * o.q.y + o.q.x * o.q.z), 1 - 2 * (o.q.y * o.q.y + o.q.x * o.q.x));
        for (const kk of [-len * .33, 0, len * .33]) out.push({ x: o.pos.x + Math.sin(h) * kk, z: o.pos.z + Math.cos(h) * kk, y: o.pos.y + .05 });
      }
    }
    return out;
  }

  function ensurePeer(id) {
    let p = peers.get(id);
    if (p) return p;
    const col = SHIRT_COLORS[Math.abs(id.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) % SHIRT_COLORS.length];
    p = {
      id, name: 'Jugador', color: col,
      mode: 'foot', carKey: '', hostId: '', seat: 0, vehColor: '',
      vehType: '', veh: null, body: null,
      avatar: makeRemoteAvatar(col),
      tag: makeNameTag('Jugador', col),
      pos: new THREE.Vector3(0, -100, 0), tgtPos: new THREE.Vector3(0, -100, 0),
      prevPos: new THREE.Vector3(0, -100, 0),
      vx: 0, vy: 0, vz: 0, extrapT: 0,
      q: new THREE.Quaternion(), tgtQ: new THREE.Quaternion(),
      facing: 0, tgtFacing: 0, speed: 0, steer: 0, turbo: false, rpm: 0,
      onGround: true, phase: 0, hasState: false, greeted: false, lastSeen: performance.now(),
    };
    p.avatar.g.visible = false;
    p.tag.sp.visible = false;
    peers.set(id, p);
    refreshHud();
    return p;
  }

  function removePeer(id, quiet = false) {
    const p = peers.get(id);
    directPeers.delete(id);
    relayedPeers.delete(id);
    meshCapable.delete(id);
    peerDirect.delete(id);
    peerKnown.delete(id);
    peerMeshAt.delete(id);
    rawStates.delete(id);
    sentToTarget.delete(id);
    for (const m of sentToTarget.values()) m.delete(id);
    if (!p) return;
    if (!quiet && p.greeted) pushChat('', `${p.name} salió de la sala`);
    destroyPeerVehicle(p);
    clearParked(p);
    scene.remove(p.avatar.g);
    scene.remove(p.tag.sp);
    p.tag.tex.dispose();
    if (p.bubble) scene.remove(p.bubble.sp);
    peers.delete(id);
    hitCdByPeer.delete(id);
    refreshHud();
  }

  // ---- Helpers del puente P2P (Mesh Relay) ----
  function safeSendEvt(o, to) {
    if (!connected || !sendEvt) return;
    try { if (to) sendEvt(o, to); else sendEvt(o); } catch (e) {}
  }
  function safeSendState(o, to) {
    if (!connected || !sendState) return;
    try { if (to) sendState(o, to); else sendState(o); } catch (e) {}
  }
  function markSeen(msgId) {
    if (!msgId) return true;
    if (seenMsgs.has(msgId)) return false;
    seenMsgs.set(msgId, performance.now());
    if (seenMsgs.size > 320) {
      const oldest = seenMsgs.keys().next().value;
      seenMsgs.delete(oldest);
    }
    return true;
  }
  function sendMesh(to) {
    if (!connected || !sendEvt || directPeers.size === 0) return;
    safeSendEvt({ t: 'mesh', d: [...directPeers], r: [...relayedPeers.keys()] }, to);
  }
  function shouldRelayState(sourceId, entry, targetId, now) {
    if (targetId === sourceId || targetId === entry.via || entry.hp >= 2) return false;
    if (now - entry.ts > 4000) return false;
    if (peerDirect.get(targetId)?.has(sourceId)) return false;
    // Elección determinista de puente único: si otro vecino directo con ID menor también conecta a ambos, cede el paso
    for (const other of meshCapable) {
      if (other === targetId || other === sourceId || other >= selfId) continue;
      if (now - (peerMeshAt.get(other) || 0) > 4500) continue;
      const od = peerDirect.get(other);
      if (!od || !od.has(targetId)) continue;
      if (od.has(sourceId)) return false;
      if (entry.hp >= 1 && peerKnown.get(other)?.has(sourceId)) return false;
    }
    return true;
  }
  function flushRelays(now) {
    if (!connected || !sendEvt || !meshCapable.size || !rawStates.size) return;
    for (const targetId of meshCapable) {
      if (!directPeers.has(targetId)) continue;
      let sent = sentToTarget.get(targetId);
      if (!sent) { sent = new Map(); sentToTarget.set(targetId, sent); }
      const batch = [];
      for (const [sourceId, entry] of rawStates) {
        if (!shouldRelayState(sourceId, entry, targetId, now)) continue;
        const prev = sent.get(sourceId);
        if (prev && prev.seq === entry.seq) continue;
        const needLk = !!(entry.lk && (!prev || prev.lk !== entry.lk));
        const needPk = !!(entry.pk && (!prev || prev.pk !== entry.pk));
        const d = (needLk || needPk)
          ? { ...entry.d, ...(needLk ? { lk: entry.lk } : {}), ...(needPk ? { pk: entry.pk } : {}) }
          : entry.d;
        batch.push([sourceId, entry.hp + 1, d]);
        sent.set(sourceId, { seq: entry.seq, lk: entry.lk || (prev?.lk || ''), pk: entry.pk || (prev?.pk || null) });
        if (batch.length >= 24) break;
      }
      if (batch.length) safeSendEvt({ t: 'rst', l: batch }, targetId);
    }
  }
  function emitEvt(o, to) {
    if (!connected || !sendEvt) return;
    const m = selfId.slice(0, 5) + ':' + (++evSeq);
    markSeen(m);
    if (to) {
      if (directPeers.has(to)) {
        safeSendEvt({ ...o, _m: m, _to: to }, to);
      } else {
        const rel = relayedPeers.get(to);
        if (rel && rel.via && directPeers.has(rel.via) && meshCapable.has(rel.via)) {
          safeSendEvt({ t: 'rev', f: selfId, to, m, hp: 1, e: o }, rel.via);
        }
      }
    } else if (directPeers.size > 0) {
      safeSendEvt({ ...o, _m: m });
    }
  }
  function forwardEvt(inner, originId, msgId, hp, fromDirectId, to) {
    if (hp >= 2 || !meshCapable.size) return;
    if (to) {
      if (directPeers.has(to) && to !== fromDirectId && meshCapable.has(to)) {
        safeSendEvt({ t: 'rev', f: originId, to, m: msgId, hp: hp + 1, e: inner }, to);
      } else {
        const rel = relayedPeers.get(to);
        if (rel && rel.via && rel.via !== fromDirectId && directPeers.has(rel.via) && meshCapable.has(rel.via)) {
          safeSendEvt({ t: 'rev', f: originId, to, m: msgId, hp: hp + 1, e: inner }, rel.via);
        }
      }
      return;
    }
    for (const targetId of meshCapable) {
      if (targetId === fromDirectId || targetId === originId || !directPeers.has(targetId)) continue;
      if (peerDirect.get(targetId)?.has(originId)) continue;
      safeSendEvt({ t: 'rev', f: originId, m: msgId, hp: hp + 1, e: inner }, targetId);
    }
  }
  function otherNeighborKnows(id) {
    for (const dId of directPeers) {
      if (dId === id) continue;
      if (peerDirect.get(dId)?.has(id) || peerKnown.get(dId)?.has(id)) return true;
    }
    return false;
  }
  function prunePeers(now) {
    for (const [id, p] of [...peers]) {
      const age = now - p.lastSeen;
      if (directPeers.has(id)) {
        // Canal WebRTC directo zombi (se cortó sin disparar onPeerLeave): pasamos a puente o limpiamos
        if (age > 12000) {
          directPeers.delete(id);
          meshCapable.delete(id);
          peerDirect.delete(id);
          peerKnown.delete(id);
          peerMeshAt.delete(id);
          sentToTarget.delete(id);
          sendMesh();
          if (otherNeighborKnows(id)) {
            relayedPeers.set(id, { via: '', hp: 2, lastSeen: now - 1500 });
            p.lastSeen = now - 1500;
          } else {
            removePeer(id);
          }
        }
      } else {
        if (age > 5000) removePeer(id);
      }
    }
  }

  // ---- Conteo de asientos ocupados y detección de vehículos remotos cercanos ----
  function countSeats(hostPeerId, mode, carKey) {
    const max = maxSeatsOf(mode, carKey);
    let occupied = 1; // conductor
    const loc = getLocalState();
    if (loc.mode === 'pass' && loc.hostId === hostPeerId) occupied++;
    for (const q of peers.values()) {
      if (q.hasState && q.mode === 'pass' && q.hostId === hostPeerId) occupied++;
    }
    return { occupied, max };
  }

  function nearRemoteVehicle(pos) {
    if (!connected) return null;
    let best = null, bd = Infinity;
    for (const p of peers.values()) {
      if (!p.hasState || (p.mode !== 'car' && p.mode !== 'heli')) continue;
      if (Math.abs(pos.y - p.pos.y) > 4.8) continue;
      const d = Math.hypot(pos.x - p.pos.x, pos.z - p.pos.z);
      const lim = p.mode === 'heli' ? 7.8 : 6.2;
      if (d < lim && d < bd) {
        bd = d;
        const { occupied, max } = countSeats(p.id, p.mode, p.carKey);
        const label = p.mode === 'heli' ? 'Helicóptero' : (CAR_DEFS[p.carKey]?.name || 'Auto');
        best = { peer: p, dist: d, occupied, max, full: occupied >= max, label };
      }
    }
    return best;
  }

  // ---- Conexión / Desconexión WebRTC (Trystero MQTT) ----
  async function loadTrystero() {
    if (trysteroMod) return trysteroMod;
    for (const url of TRYSTERO_URLS) {
      try {
        trysteroMod = await import(url);
        if (trysteroMod && trysteroMod.joinRoom) return trysteroMod;
      } catch (e) { console.warn('[MP] Falló CDN:', url, e); }
    }
    throw new Error('No se pudo cargar el módulo WebRTC (revisá tu conexión a internet)');
  }

  async function join(code, name, color) {
    const cleanCode = String(code || 'peyrano').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'peyrano';
    playerName = String(name || playerName).trim().slice(0, 18) || 'Vecino';
    if (color) playerColor = color;
    try {
      localStorage.setItem('peyrano-mp-name', playerName);
      localStorage.setItem('peyrano-mp-color', playerColor);
    } catch (e) {}

    leave(true);
    connecting = true;
    onStatusChange?.({ connected: false, connecting: true, roomCode: cleanCode, count: 1 });

    try {
      const mod = await loadTrystero();
      selfId = mod.selfId;
      roomCode = cleanCode;
      room = mod.joinRoom({
        appId: 'peyrano-3d-v1',
        relayRedundancy: 3,
        rtcConfig: { iceServers: ICE_SERVERS, iceCandidatePoolSize: 4 },
      }, cleanCode);

      const [stSend, onState] = room.makeAction('st');
      const [evSend, onEvt] = room.makeAction('ev');
      sendState = stSend;
      sendEvt = evSend;

      const applyPeerState = (id, d, via, hp) => {
        if (!d || typeof id !== 'string' || !id || id.length > 64 || id === selfId) return;
        const now = performance.now();
        if (hp > 0) {
          if (directPeers.has(id)) return;   // la conexión directa siempre gana al puente
          const curR = relayedPeers.get(id);
          if (curR && curR.via && curR.via !== via && hp > curR.hp && (now - curR.lastSeen) < 900) return;
          relayedPeers.set(id, { via, hp, lastSeen: now });
        } else {
          const upgraded = relayedPeers.has(id) || !directPeers.has(id);
          directPeers.add(id);
          relayedPeers.delete(id);
          if (upgraded) sendMesh();
        }
        const prevRaw = rawStates.get(id);
        const lk = (typeof d.lk === 'string' && d.lk.length < 3000) ? d.lk : (prevRaw?.lk || '');
        const pk = Array.isArray(d.pk) ? d.pk : (prevRaw?.pk || null);
        rawStates.set(id, { d, via, hp, ts: now, lk, pk, seq: ++stSeq });

        const p = ensurePeer(id);
        p.lastSeen = now;
        if (d.n && (d.n !== p.name || d.c !== p.color)) {
          p.name = String(d.n).slice(0, 18);
          if (d.c) { p.color = d.c; if (!p.lookSig) p.avatar.shirtMat.color.set(d.c); }
          p.tag.update(p.name, p.color);
          refreshHud();
        }
        if (!p.greeted && d.n) {
          p.greeted = true;
          pushChat('', `${p.name} entró a Peyrano`);
          refreshHud();
        }
        p.mode = d.m || 'foot';
        p.carKey = d.k || '';
        p.hostId = d.h || '';
        p.seat = d.se || 0;
        p.vehColor = d.vc || '';
        p.tgtPos.set(d.x || 0, d.y || 0, d.z || 0);
        if (d.q) p.tgtQ.set(d.q[0], d.q[1], d.q[2], d.q[3]);
        if (d.v) { p.vx = d.v[0] || 0; p.vy = d.v[1] || 0; p.vz = d.v[2] || 0; }
        p.extrapT = 0;
        p.tgtFacing = d.f || 0;
        p.speed = d.s || 0;
        p.steer = d.st || 0;
        p.turbo = !!d.tb;
        p.rpm = d.r || 0;
        p.onGround = d.g !== 0;
        p.weapon = typeof d.w === 'string' ? d.w.slice(0, 16) : '';
        p.ap = Math.max(-1.2, Math.min(1.2, +d.ap || 0));
        if (!p.hasState) {
          p.pos.copy(p.tgtPos);
          p.prevPos.copy(p.tgtPos);
          p.q.copy(p.tgtQ);
          p.facing = p.tgtFacing;
          p.hasState = true;
          refreshHud();
        }
        setPeerVehicle(p, p.mode, p.carKey);
        if (Array.isArray(d.pk)) syncParked(p, d.pk);
        if (typeof d.lk === 'string' && d.lk !== p.lookSig && d.lk.length < 3000) { p.lookSig = d.lk; applyLook(THREE, lam, p.avatar, decodeLook(d.lk)); }   // su personaje
        if (p.veh && p.veh.bodyMat && p.vehColor) p.veh.bodyMat.color.set(p.vehColor);
      };

      const handleEvt = (e, id) => {
        if (!e || typeof id !== 'string' || !id || id === selfId) return;
        const p = ensurePeer(id);
        p.lastSeen = performance.now();
        if (e.t === 'hi') {
          if (e.n) p.name = String(e.n).slice(0, 18);
          if (e.c) { p.color = e.c; if (!p.lookSig) p.avatar.shirtMat.color.set(e.c); }
          p.tag.update(p.name, p.color);
          if (!p.greeted) {
            p.greeted = true;
            pushChat('', `${p.name} entró a Peyrano`);
          }
          refreshHud();
        } else if (e.t === 'chat' && e.m) {
          pushChat(e.n || p.name, e.m, e.c || p.color);
        } else if (e.t === 'ride') {
          const who = e.n || p.name;
          pushChat('', e.j ? `${who} subió de acompañante (${e.l || 'vehículo'})` : `${who} se bajó del vehículo`);
        } else if (e.t === 'hit') {
          onRemoteHit?.({
            fromId: id,
            vx: e.vx || 0, vy: e.vy || 0, vz: e.vz || 0,
            px: e.px || 0, py: e.py || 0, pz: e.pz || 0,
            mass: e.m || 1200, imp: e.i || 6,
          });
        } else if (e.t === 'race') {
          onRace?.(e, id);
        } else if (e.t === 'pen') {
          onPen?.(e, id);
        } else if (e.t === 'jg' || e.t === 'so') {
          onJuego?.(e, id);
        } else if (e.t === 'pch') {
          // piña: todos ven el brazo; si me la pegaron a mí, el juego me saca vida y me empuja
          p.punchT = 0;
          if (e.to && e.to === selfId) onPunch?.(id, e);
        } else if (e.t === 'rk' && Array.isArray(e.p) && Array.isArray(e.v)) {
          onRemoteRocket?.(+e.p[0] || 0, +e.p[1] || 0, +e.p[2] || 0, +e.v[0] || 0, +e.v[1] || 0, +e.v[2] || 0, e.g ? 1 : 0);
        } else if (e.t === 'sh') {
          // tiro: trazadoras, sonido y (si me pegó) daño
          onShot?.(id, e);
        } else if (e.t === 'emo' && EMOTES[e.k]) {
          p.emo = e.k; p.emoT = 0;
          if (!p.bubble) p.bubble = makeBubble(THREE, scene);
          p.bubble.set(EMOTES[e.k][0]);
        } else if (e.t === 'time' && typeof e.h === 'number') {
          onRemoteTime?.(e.h, !!e.p);
        } else if (e.t === 'sfx') {
          if (e.k === 'explode') {
            onRemoteExplode?.(e.x || 0, e.y || 1, e.z || 0);
          } else if (audio) {
            const loc = getLocalState();
            const dist = Math.hypot((e.x || 0) - loc.x, (e.z || 0) - loc.z);
            if (dist < 75) {
              const k = Math.max(.1, 1 - dist / 75);
              if (e.k === 'crash') audio.playCrash((e.v || .8) * k, true);
              else if (e.k === 'spawn') audio.playSpawn();
              else if (e.k === 'horn') audio.playBeep([[0, 392], [.18, 392]], .3, .14 * k);
            }
          }
        }
      };

      onState((d, id) => applyPeerState(id, d, id, 0));

      onEvt((e, id) => {
        if (!e || typeof id !== 'string') return;
        directPeers.add(id);
        relayedPeers.delete(id);
        const now = performance.now();
        const dp = peers.get(id);
        if (dp) dp.lastSeen = now;
        // 1) Topología del puente P2P
        if (e.t === 'mesh') {
          meshCapable.add(id);
          peerMeshAt.set(id, now);
          const dSet = new Set(Array.isArray(e.d) ? e.d.filter(x => typeof x === 'string' && x.length <= 64) : []);
          const kSet = new Set(dSet);
          if (Array.isArray(e.r)) for (const x of e.r) if (typeof x === 'string' && x.length <= 64) kSet.add(x);
          peerDirect.set(id, dSet);
          peerKnown.set(id, kSet);
          return;
        }
        // 2) Lote de estados reenviados por un vecino puente
        if (e.t === 'rst' && Array.isArray(e.l)) {
          meshCapable.add(id);
          for (let i = 0; i < e.l.length && i < 32; i++) {
            const item = e.l[i];
            if (!Array.isArray(item) || item.length < 3) continue;
            const hp = Math.max(1, Math.min(2, item[1] | 0));
            applyPeerState(item[0], item[2], id, hp);
          }
          return;
        }
        // 3) Evento reenviado (dirigido o broadcast)
        if (e.t === 'rev' && e.e && typeof e.f === 'string' && e.f !== selfId) {
          meshCapable.add(id);
          const hp = Math.max(1, Math.min(2, e.hp | 0));
          if (!markSeen(e.m)) return;
          if (e.to) {
            if (e.to === selfId) handleEvt(e.e, e.f);
            else forwardEvt(e.e, e.f, e.m, hp, id, e.to);
          } else {
            handleEvt(e.e, e.f);
            forwardEvt(e.e, e.f, e.m, hp, id, '');
          }
          return;
        }
        // 4) Aviso de desconexión de un peer puenteado
        if (e.t === 'rbye' && typeof e.id === 'string') {
          const rel = relayedPeers.get(e.id);
          if (rel && rel.via === id) {
            const rp = peers.get(e.id);
            if (rp) rp.lastSeen = Math.min(rp.lastSeen, now - 3600);   // deja 1.4 s por si otro puente toma la posta
          }
          return;
        }
        // 5) Evento directo normal: procesar y reenviar a los que no tienen conexión directa con `id` (solo si era broadcast, no dirigido)
        const msgId = typeof e._m === 'string' ? e._m : '';
        if (msgId && !markSeen(msgId)) return;
        handleEvt(e, id);
        if (msgId && !e._to && e.t !== 'hi' && e.t !== 'hit') {
          forwardEvt(e, id, msgId, 0, id, '');
        }
      });

      room.onPeerJoin(id => {
        directPeers.add(id);
        relayedPeers.delete(id);
        ensurePeer(id);
        safeSendEvt({ t: 'hi', n: playerName, c: playerColor }, id);
        sendMesh();
        sendStateNow(id);
        const allIds = [selfId, ...peers.keys()].sort();
        if (allIds[0] === selfId && getLocalTime) {
          const tm = getLocalTime();
          safeSendEvt({ t: 'time', h: tm.hour, p: tm.paused }, id);
        }
        refreshHud();
      });

      room.onPeerLeave(id => {
        directPeers.delete(id);
        meshCapable.delete(id);
        peerDirect.delete(id);
        peerKnown.delete(id);
        peerMeshAt.delete(id);
        sentToTarget.delete(id);
        sendMesh();
        // Si otro vecino directo todavía ve a `id`, no lo sacamos: el puente toma la posta sin parpadeo
        if (otherNeighborKnows(id)) {
          const now = performance.now();
          relayedPeers.set(id, { via: '', hp: 2, lastSeen: now });
          const p = peers.get(id);
          if (p) p.lastSeen = now;
          return;
        }
        for (const tId of meshCapable) {
          if (directPeers.has(tId) && !peerDirect.get(tId)?.has(id)) {
            safeSendEvt({ t: 'rbye', id }, tId);
          }
        }
        removePeer(id);
      });

      connected = true;
      connecting = false;
      pushChat('', `Conectado a la sala "${cleanCode}". Compartí el link para jugar con amigos.`);
      refreshHud();
      return { ok: true, roomCode: cleanCode };
    } catch (err) {
      connecting = false;
      connected = false;
      onStatusChange?.({ connected: false, connecting: false, roomCode: '', count: 1, error: err.message });
      return { ok: false, error: err.message };
    }
  }

  function leave(silent = false) {
    closeChat(false);
    connected = false; connecting = false;
    if (room) {
      try { room.leave(); } catch (e) {}
      room = null; sendState = null; sendEvt = null;
    }
    for (const id of [...peers.keys()]) removePeer(id, true);
    directPeers.clear(); relayedPeers.clear(); meshCapable.clear();
    peerDirect.clear(); peerKnown.clear(); peerMeshAt.clear();
    rawStates.clear(); sentToTarget.clear(); seenMsgs.clear();
    roomCode = '';
    if (!silent) refreshHud();
  }

  function broadcastTime(hour, paused) {
    emitEvt({ t: 'time', h: hour, p: !!paused });
  }

  function broadcastSfx(kind, x, z, val = 1, y = 1) {
    emitEvt({ t: 'sfx', k: kind, x: +x.toFixed(1), y: +y.toFixed(1), z: +z.toFixed(1), v: val });
  }

  // eventos de las carreras (círculo, largada, aros, llegada); sin destino van a toda la sala
  function sendRace(o, to) {
    emitEvt(o, to);
  }

  function broadcastRide(hostId, joined, label) {
    emitEvt({ t: 'ride', h: hostId, j: joined ? 1 : 0, l: label, n: playerName });
  }

  function sendVehicleHit(targetPeerId, h) {
    if (!connected || !sendEvt || !targetPeerId) return;
    const now = performance.now();
    if ((hitCdByPeer.get(targetPeerId) || 0) > now) return;
    hitCdByPeer.set(targetPeerId, now + 220);
    emitEvt({
      t: 'hit',
      vx: +h.vx.toFixed(2), vy: +h.vy.toFixed(2), vz: +h.vz.toFixed(2),
      px: +h.px.toFixed(2), py: +h.py.toFixed(2), pz: +h.pz.toFixed(2),
      m: Math.round(h.mass || 1200), i: +h.imp.toFixed(2),
    }, targetPeerId);
  }

  const lerpAngle = (a, b, t) => {
    const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * t;
  };

  function setGhostLook(p, on) {
    if (p.ghostOn === on && p.ghostVeh === p.veh) return;
    p.ghostOn = on; p.ghostVeh = p.veh;
    ghostMats(p.avatar.g, on); ghostMats(p.veh?.g, on); ghostMats(p.tag.sp, on);
  }
  // medio transparente (on) o normal: guarda los valores originales de cada material la primera vez
  function ghostMats(root, on) {
    if (!root) return;
    root.traverse(o => {
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) {
        if (m.userData.g0 === undefined) m.userData.g0 = [m.transparent, m.opacity, m.depthWrite];
        if (on) { m.transparent = true; m.opacity = m.userData.g0[1] * .35; m.depthWrite = false; }
        else { [m.transparent, m.opacity, m.depthWrite] = m.userData.g0; }
        m.needsUpdate = true;
      }
    });
  }

  function sendStateNow(to) {
    if (!connected || !sendState) return;
    if (!to && directPeers.size === 0) return;
    if (!to) sendAcc = 0;
    const s = getLocalState();
    const now = performance.now();
    // mi personaje: cada 2 s (y siempre en el primer envío directo a alguien que recién entra)
    let lk;
    if (myLook && (to || now - lkT > 2000)) { lk = myLook; if (!to) lkT = now; }
    // autos estacionados: van cuando cambian, una vez por segundo y al entrar alguien nuevo
    let pk;
    if (getParked) {
      const list = getParked(), sig = JSON.stringify(list);
      if (to || sig !== pkSig || now - pkT > 1000) { pk = list; if (!to) { pkSig = sig; pkT = now; } }
    }
    safeSendState({
      ...(pk ? { pk } : {}),
      ...(lk ? { lk } : {}),
      n: playerName, c: playerColor,
      m: s.mode, k: s.carKey || '',
      h: s.hostId || '', se: s.seat || 0,
      vc: s.vehColor || '',
      x: +s.x.toFixed(2), y: +s.y.toFixed(2), z: +s.z.toFixed(2),
      v: [+(s.vx || 0).toFixed(2), +(s.vy || 0).toFixed(2), +(s.vz || 0).toFixed(2)],
      f: +s.facing.toFixed(3),
      q: s.q ? [+s.q.x.toFixed(4), +s.q.y.toFixed(4), +s.q.z.toFixed(4), +s.q.w.toFixed(4)] : null,
      s: +s.speed.toFixed(2),
      st: +(s.steer || 0).toFixed(3),
      tb: s.turbo ? 1 : 0,
      r: +(s.rpm || 0).toFixed(2),
      g: s.onGround ? 1 : 0,
      ...(s.weapon ? { w: s.weapon, ap: +(s.ap || 0).toFixed(2) } : {}),
    }, to);
  }

  function update(dt, elapsed) {
    if (!connected) return;
    const now = performance.now();
    lastUpd = now;

    // 1) Enviar estado local a 30 Hz + puenteo a 15 Hz + topología cada 1.2 s + limpieza de desconexiones silenciosas
    sendAcc += dt;
    if (sendAcc >= 1 / SEND_HZ && sendState && directPeers.size > 0) sendStateNow();
    relayAcc += dt;
    if (relayAcc >= 1 / RELAY_HZ) { relayAcc = 0; flushRelays(now); }
    meshAcc += dt;
    if (meshAcc >= MESH_SEC) { meshAcc = 0; sendMesh(); }
    pruneAcc += dt;
    if (pruneAcc >= 1) { pruneAcc = 0; prunePeers(now); }

    // 2) Interpolar con predicción de velocidad (dead-reckoning) para que viajar de acompañante sea fluido a 60+ FPS
    const kPos = 1 - Math.exp(-18 * dt);
    const kRot = 1 - Math.exp(-14 * dt);
    const loc = getLocalState();
    for (const p of peers.values()) {
      updateParked(p, dt);
      if (!p.hasState) continue;
      p.tag.sp.visible = !p.hidden;   // escondidas: sin nombres arriba de la cabeza
      if (p.bubble){ const on = !!p.emo && !p.hidden && p.mode === 'foot'; p.bubble.sp.visible = on; if (on) p.bubble.sp.position.set(p.pos.x, p.pos.y + 2.95, p.pos.z); }
      // carreras: los que no están en la carrera (o durante la largada/círculo) se atraviesan sin choque
      const ghost = !!isGhost?.(p.id);
      if (p.body){ p.body.collisionFilterGroup = ghost ? 0 : 1; p.body.collisionFilterMask = ghost ? 0 : -1; }
      setGhostLook(p, !!ghostLook?.(p.id));
      p.prevPos.copy(p.pos);
      if ((p.mode === 'car' || p.mode === 'heli') && p.extrapT < .14) {
        const step = Math.min(dt, .14 - p.extrapT);
        p.tgtPos.x += p.vx * step;
        p.tgtPos.y += p.vy * step;
        p.tgtPos.z += p.vz * step;
        p.extrapT += step;
      }
      const snapped = p.justSpawned || p.pos.distanceToSquared(p.tgtPos) > 100;
      if (snapped) {
        p.pos.copy(p.tgtPos);
        p.prevPos.copy(p.tgtPos);
        p.q.copy(p.tgtQ);
        p.facing = p.tgtFacing;
        p.justSpawned = false;
      } else {
        p.pos.lerp(p.tgtPos, kPos);
        p.q.slerp(p.tgtQ, kRot);
        p.facing = lerpAngle(p.facing, p.tgtFacing, kRot);
      }

      if (p.mode === 'pass') {
        p.avatar.g.visible = false;
        // Seguir el vehículo del conductor anfitrión (ya sea local o remoto) y apilar la etiqueta
        let bx = p.pos.x, by = p.pos.y, bz = p.pos.z, isHeli = false;
        if (p.hostId === selfId) {
          bx = loc.x; by = loc.y; bz = loc.z; isHeli = loc.mode === 'heli';
        } else {
          const hp = peers.get(p.hostId);
          if (hp && hp.hasState) { bx = hp.pos.x; by = hp.pos.y; bz = hp.pos.z; isHeli = hp.mode === 'heli'; }
        }
        p.pos.set(bx, by, bz);
        const baseH = isHeli ? 3.6 : 2.55;
        p.tag.sp.position.set(bx, by + baseH + (p.seat || 1) * .62, bz);
      } else if (p.mode === 'rag') {
        p.avatar.g.visible = true;
        if (p.rpg) p.rpg.visible = false;
        p.avatar.armL.rotation.y = p.avatar.armL.rotation.z = 0;
        p.avatar.g.position.set(p.pos.x, p.pos.y, p.pos.z);
        p.avatar.g.quaternion.copy(p.q);
        p.avatar.legL.rotation.x = .9; p.avatar.legR.rotation.x = -.7;
        p.avatar.armL.rotation.x = -2.2; p.avatar.armR.rotation.x = -1.7;
        p.tag.sp.position.set(p.pos.x, p.pos.y + 1.5, p.pos.z);
      } else if (p.mode === 'foot') {
        p.avatar.g.quaternion.identity();
        p.phase += dt * Math.abs(p.speed) * 2.1;
        const amp = Math.min(Math.abs(p.speed) / 5, 1) * .8;
        const sw = p.onGround ? Math.sin(p.phase) * amp : .5;
        p.avatar.legL.rotation.x = sw;
        p.avatar.legR.rotation.x = p.onGround ? -sw : -.3;
        p.avatar.armL.rotation.x = p.onGround ? -sw * .8 : -2.4;
        p.avatar.armR.rotation.x = p.onGround ? sw * .8 : -2.4;
        p.avatar.g.position.set(p.pos.x, p.pos.y + (p.onGround ? Math.abs(Math.cos(p.phase)) * amp * .08 : 0), p.pos.z);
        p.avatar.g.rotation.y = p.facing;
        p.avatar.g.rotation.z = p.lean || 0;   // penales: el arquero tirándose
        if (p.armsUp) p.avatar.armL.rotation.x = p.avatar.armR.rotation.x = -2.9;
        if (p.sit && Math.abs(p.speed) < .5){ p.avatar.legL.rotation.x = p.avatar.legR.rotation.x = -1.45; p.avatar.armL.rotation.x = p.avatar.armR.rotation.x = -.5; p.avatar.g.position.y = p.pos.y - .36; }   // ronda de mate / truco: sentado
        // arma en la mano: apunta para donde apunta el otro (lanzacohetes al hombro, armas en la mano derecha)
        p.avatar.armL.rotation.y = p.avatar.armL.rotation.z = 0;
        if (p.weapon && !p.sit && !p.emo) {
          if (p.rpgId !== p.weapon) { p.rpg?.parent?.remove(p.rpg); p.rpg = makeWeapon?.(p.weapon) || null; p.rpgId = p.weapon; }
          if (p.rpg) {
            const hold = p.rpg.userData.hold, par = hold === 'shoulder' ? p.avatar.g : p.avatar.armR;
            if (p.rpg.parent !== par) par.add(p.rpg);   // el personaje se rearma si cambia la pinta
            p.rpg.visible = true;
            const a = p.ap || 0;
            if (hold === 'shoulder') { p.avatar.armR.rotation.x = -1.35; p.rpg.rotation.x = Math.max(-.7, Math.min(.9, -a)); }
            else if (hold === 'hand') { p.avatar.armR.rotation.x = -Math.PI / 2 - a; if (p.rpg.userData.two) { p.avatar.armL.rotation.x = -Math.PI / 2 - a + .12; p.avatar.armL.rotation.z = -.55; } }
          }
        } else if (p.rpg) p.rpg.visible = false;
        // piña
        if (p.punchT != null && p.punchT < .32) { p.punchT += dt; p.avatar.armR.rotation.x = -1.6 * Math.sin(Math.min(1, p.punchT / .32) * Math.PI); }
        if (p.emo){ p.emoT += dt; if (p.emoT < 2.6) applyEmote(p.avatar, p.emo, p.emoT); else { p.emo = 0; resetEmote(p.avatar); } }
        // backflip: vuelta para atrás girando alrededor de la cintura
        if (p.emo == 6 && p.emoT < .72) {
          const th = -2 * Math.PI * (p.emoT / .72), cy = .9, sn = Math.sin(th);
          p.avatar.g.rotation.x = th;
          p.avatar.g.position.x -= cy * sn * Math.sin(p.facing); p.avatar.g.position.z -= cy * sn * Math.cos(p.facing);
          p.avatar.g.position.y += cy - cy * Math.cos(th);
        }
        p.tag.sp.position.set(p.pos.x, p.pos.y + 2.35, p.pos.z);
      } else if (p.veh) {
        p.veh.g.position.copy(p.pos);
        p.veh.g.quaternion.copy(p.q);
        if (p.body) {
          p.body.position.set(p.pos.x, p.pos.y, p.pos.z);
          p.body.quaternion.set(p.q.x, p.q.y, p.q.z, p.q.w);
          if (snapped || ghost) {
            p.body.velocity.set(0, 0, 0);
          } else {
            // Velocidad real del cuerpo cinemático para que cannon-es resuelva choques con desvío físico
            const dvx = dt > 1e-4 ? (p.pos.x - p.prevPos.x) / dt : p.vx;
            const dvy = dt > 1e-4 ? (p.pos.y - p.prevPos.y) / dt : p.vy;
            const dvz = dt > 1e-4 ? (p.pos.z - p.prevPos.z) / dt : p.vz;
            const rvx = Math.abs(p.vx) > .3 ? p.vx : dvx;
            const rvy = Math.abs(p.vy) > .3 ? p.vy : dvy;
            const rvz = Math.abs(p.vz) > .3 ? p.vz : dvz;
            p.body.velocity.set(
              Math.max(-80, Math.min(80, rvx)),
              Math.max(-40, Math.min(40, rvy)),
              Math.max(-80, Math.min(80, rvz))
            );
          }
        }
        if (p.mode === 'heli') {
          const spin = p.rpm * 26 * dt;
          p.veh.mainRotor.rotation.y += spin;
          p.veh.tailRotor.rotation.x += spin * 3.8;
          p.veh.blurMat.opacity = Math.max(0, Math.min(.28, (p.rpm - .45) * .55));
          const blink = p.rpm > .15 && (Math.floor(elapsed * 2.4) % 2 === 0);
          p.veh.beaconMat.color.setHex(blink ? 0xff2a2a : 0x5a1010);
          p.tag.sp.position.set(p.pos.x, p.pos.y + 3.6, p.pos.z);
        } else {
          const wr = (CAR_DEFS[p.carKey] && CAR_DEFS[p.carKey].wheelR) || .32;
          for (const w of p.veh.wheels) w.rotation.x += p.speed * dt / wr;
          for (const f of p.veh.fronts) f.rotation.y = p.steer;
          for (const f of p.veh.flames) { f.visible = p.turbo; if (p.turbo) f.scale.set(1, 1, .8 + Math.random() * .6); }
          p.tag.sp.position.set(p.pos.x, p.pos.y + 2.55, p.pos.z);
        }
      }
    }
  }

  function getRemoteMarkers(forMap = false) {
    const out = [];
    for (const p of peers.values()) {
      if (!p.hasState || (forMap && p.hidden)) continue;
      out.push({ id: p.id, x: p.pos.x, y: p.pos.y, z: p.pos.z, name: p.name, color: p.color, mode: p.mode });
    }
    return out;
  }

  function getRemoteVehicles() {
    const out = [];
    for (const p of peers.values()) {
      if (!p.hasState || (p.mode !== 'car' && p.mode !== 'heli')) continue;
      if (isGhost?.(p.id)) continue;   // carreras: los que no corren (o ya llegaron) no chocan ni atropellan
      const rad = p.mode === 'heli' ? 2.1 : ((CAR_DEFS[p.carKey]?.len || 4.4) * .42);
      out.push({ peer: p, mode: p.mode, pos: p.pos, vx: p.vx, vy: p.vy, vz: p.vz, rad });
    }
    return out;
  }

  return {
    SHIRT_COLORS,
    get connected() { return connected; },
    get connecting() { return connecting; },
    get roomCode() { return roomCode; },
    get selfId() { return selfId; },
    get playerName() { return playerName; },
    get playerColor() { return playerColor; },
    get chatOpen() { return chatOpen; },
    get peerCount() { return peers.size; },
    getPeers: () => [...peers.values()].map(p => ({ id: p.id, name: p.name, color: p.color, mode: p.mode || 'foot', relayed: !directPeers.has(p.id) })),
    getPeer: id => peers.get(id) || null,
    setPeerHidden: (id, on) => { const p = peers.get(id); if (p) p.hidden = !!on; },
    unhideAll: () => { for (const p of peers.values()) p.hidden = false; },
    sendEmote: k => emitEvt({ t: 'emo', k }),
    setLook: s => { myLook = s; lkT = -1e9; },
    sendPunch: (to, dx, dz, d = 12) => emitEvt({ t: 'pch', to: to || '', dx: +dx.toFixed(3), dz: +dz.toFixed(3), d: Math.round(d) }),
    sendShot: e => emitEvt({ t: 'sh', ...e }),
    sendRocket: (x, y, z, vx, vy, vz, g = 0) => emitEvt({ t: 'rk', p: [x, y, z].map(n => +n.toFixed(2)), v: [vx, vy, vz].map(n => +n.toFixed(2)), ...(g ? { g: 1 } : {}) }),
    setPeerSit: (id, on) => { const p = peers.get(id); if (p) p.sit = !!on; },
    setPeerPose: (id, lean, arms) => { const p = peers.get(id); if (p) { p.lean = lean || 0; p.armsUp = !!arms; } },
    countSeats,
    nearRemoteVehicle,
    getRemoteVehicles,
    join,
    reconnect: () => roomCode ? join(roomCode, playerName, playerColor) : Promise.resolve({ ok: false }),
    leave,
    update,
    openChat,
    closeChat,
    copyInviteLink,
    getInviteUrl,
    broadcastTime,
    broadcastSfx,
    broadcastRide,
    sendRace,
    sendStateNow,
    sendVehicleHit,
    getRemoteMarkers,
    getParkedCircles,
  };
}
