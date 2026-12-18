// Multijugador híbrido: Servidor WebSocket (si se configura) o transporte directo WebRTC Trickle ICE + relay automático MQTT (compatible con GitHub Pages y localhost)
// Salas de hasta 12 (MAX_PLAYERS): a cada uno se le manda el estado más o menos seguido según la distancia (ver hzFor).
// Sincroniza jugadores a pie, autos y helicópteros (con múltiples pasajeros: Supra 2, resto 4),
// colisiones reales entre vehículos (cuerpos cinemáticos con velocidad + transferencia de impulso),
// etiquetas flotantes, chat rápido (T), marcadores en minimapa/mapa grande y hora del día.
import { buildHeliMesh } from './helicopter.js';
import { MOTO_KEYS } from './motos.js';
import { buildAvatar, applyLook, decodeLook, LOOK_DEFAULT } from './avatar.js';
import { createAnimState, animateAvatar, PUNCH_DUR, KICK_DUR } from './anim.js';
import { joinWsRoom, resolveWsUrl } from './ws_transport.js';
import { joinRoom as joinHybridRoom } from './net_transport.js';

const SHIRT_COLORS = ['#2f6fb5', '#d9483b', '#2e9a55', '#e6a817', '#8b5cf6', '#ec4899', '#14b8a6', '#f76b1c', '#65c438', '#7f1d2d', '#8a94a0', '#1d2a44'];
export const MAX_PLAYERS = 12;
// Cuántas veces por segundo se le manda mi estado a otro jugador. Con 12 en la sala, mandar 30 por segundo a todos
// satura la subida de una conexión hogareña: los de al lado reciben seguido y los que están lejos, de vez en cuando.
// n = los demás jugadores · d = distancia en metros · still = estoy quieto · near = vamos en el mismo auto o jugamos juntos · veh = en vehículo
export function hzFor(n, d, still, near, veh = false) {
  if (still) return 3;
  if (veh) {
    if (near || d < 120) return n <= 4 ? 50 : 30;
    if (d < 300) return n <= 4 ? 30 : 20;
    if (d < 650) return n <= 4 ? 20 : 12;
    return 8;
  }
  if (near || d < 60) return n <= 4 ? 30 : 20;
  if (d < 180) return n <= 4 ? 20 : 12;
  if (d < 500) return n <= 4 ? 12 : 6;
  return 4;
}
// límite de uso: n veces cada ms milisegundos
export function limiter(n, ms) { const t = []; return (now = performance.now()) => { while (t.length && now - t[0] > ms) t.shift(); if (t.length >= n) return false; t.push(now); return true; }; }

// ---- Gestos (teclas 1–7 a pie): animación de los brazos y globito con emoji arriba de la cabeza ----
export const EMOTES = { 1: ['👋', 'saluda', 'Saludo'], 2: ['🎉', 'festeja', 'Festejo'], 3: ['👉', 'señala', 'Señalar'], 4: ['👏', 'aplaude', 'Aplauso'], 5: ['😂', 'se ríe', 'Risa'], 6: ['🤸', 'hace un backflip', 'Backflip'], 7: ['🕺', 'baila Gangsta Style', 'Gangsta Style'] };
export const emoteDur = k => (k == 7 ? 5.6 : 2.6);
// pisa la animación de caminar mientras dura el gesto (t = segundos desde que empezó)
export function applyEmote(av, k, t, g = av.g){
  const s = Math.sin(t * 9);
  if (av.body) { av.body.position.set(0, 0, 0); av.body.rotation.set(0, 0, 0); av.body.scale.set(1, 1, 1); }
  av.legL.rotation.y = av.legR.rotation.y = 0;
  if (av.head) av.head.rotation.set(0, 0, 0);
  if (k != 7) {
    if (av.elbowL) av.elbowL.rotation.x = 0; if (av.elbowR) av.elbowR.rotation.x = 0;
    if (av.kneeL) av.kneeL.rotation.x = 0; if (av.kneeR) av.kneeR.rotation.x = 0;
  }
  if (k == 1){ av.armR.rotation.x = -2.7; av.armR.rotation.z = -.35 - s * .35; }
  else if (k == 2){ av.armL.rotation.x = av.armR.rotation.x = -2.9 + s * .15; av.armL.rotation.z = .3; av.armR.rotation.z = -.3; if (g) g.position.y += Math.abs(Math.sin(t * 6)) * .35; }
  else if (k == 3){ av.armR.rotation.x = -1.55; av.armR.rotation.z = 0; }
  else if (k == 4){ const cl = .26 + .24 * (.5 + .5 * Math.sin(t * 14)); av.armL.rotation.x = av.armR.rotation.x = -1.42; av.armL.rotation.y = av.armR.rotation.y = 0; av.armL.rotation.z = -cl; av.armR.rotation.z = cl; }
  else if (k == 5){ av.armL.rotation.x = av.armR.rotation.x = -.6; if (g) g.rotation.z = Math.sin(t * 14) * .08; }
  else if (k == 6 && t < .75){ av.armL.rotation.x = av.armR.rotation.x = -2.8; av.legL.rotation.x = av.legR.rotation.x = -.9; }   // backflip: brazos arriba y rodillas encogidas
  else if (k == 7){
    // Gangsta Style: pasito de caballo a 132 BPM alternando muñecas cruzadas al frente y lazo en el aire
    const beat = t * Math.PI * 2.2, b = Math.abs(Math.sin(beat)), step = Math.sin(beat), bar = (t % 3.6) / 3.6;
    const lLift = Math.max(0, step), rLift = Math.max(0, -step);
    av.legL.rotation.set(-.52 - lLift * .42, 0, .26);
    av.legR.rotation.set(-.52 - rLift * .42, 0, -.26);
    if (av.kneeL) av.kneeL.rotation.x = .65 + lLift * .55;
    if (av.kneeR) av.kneeR.rotation.x = .65 + rLift * .55;
    if (bar < .5) {
      // Fase A: manos cruzadas rebotando en el lugar con las riendas imaginarias
      av.armL.rotation.set(-1.15 - b * .22, -.42, -.34);
      av.armR.rotation.set(-1.22 - b * .22, .42, .34);
      if (av.elbowL) av.elbowL.rotation.x = -1.15 - b * .18;
      if (av.elbowR) av.elbowR.rotation.x = -1.15 - b * .18;
    } else {
      // Fase B: mano izquierda en las riendas, brazo derecho revoleando el lazo arriba de la cabeza
      const spin = t * 14;
      av.armL.rotation.set(-1.18 - b * .20, -.36, -.28);
      if (av.elbowL) av.elbowL.rotation.x = -1.12;
      av.armR.rotation.set(-2.75 + Math.sin(spin) * .28, 0, -.22 + Math.cos(spin) * .35);
      if (av.elbowR) av.elbowR.rotation.x = -.75 + Math.cos(spin) * .25;
    }
    if (av.head) av.head.rotation.x = -.08 + b * .14;
    if (g) { g.position.y += -.08 + b * .22; g.rotation.z = step * .10; }
  }
}
export function resetEmote(av){
  av.armL.rotation.y = av.armR.rotation.y = 0; av.armL.rotation.z = av.armR.rotation.z = 0;
  av.legL.rotation.y = av.legR.rotation.y = 0; av.legL.rotation.z = av.legR.rotation.z = 0;
  if (av.body) { av.body.position.set(0, 0, 0); av.body.rotation.set(0, 0, 0); av.body.scale.set(1, 1, 1); }
  if (av.elbowL) av.elbowL.rotation.x = 0; if (av.elbowR) av.elbowR.rotation.x = 0;
  if (av.kneeL) av.kneeL.rotation.x = 0; if (av.kneeR) av.kneeR.rotation.x = 0;
  if (av.head) av.head.rotation.set(0, 0, 0);
}
export function makeBubble(THREE, scene){
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(.9, .9, 1); sp.renderOrder = 11; sp.visible = false; scene.add(sp);
  return { sp, set(e){ c.clearRect(0, 0, 96, 96); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(48, 44, 40, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(40, 80); c.lineTo(48, 94); c.lineTo(56, 80); c.fill(); c.font = '46px system-ui, Segoe UI Emoji, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 48, 47); tex.needsUpdate = true; } };
}

export function maxSeatsOf(mode, carKey) {
  if (mode === 'car' && typeof carKey === 'string' && carKey.startsWith('f1_')) return 1;   // Fórmula 1: monoplaza
  if (mode === 'car' && (carKey === 'supra' || MOTO_KEYS.includes(carKey))) return 2;
  if (mode === 'car' || mode === 'heli') return 4;
  return 0;
}

export function createMultiplayer(env) {
  const {
    THREE, CANNON, lam, scene, world, matChassis, logoTex, CAR_DEFS,
    getLocalState, onRemoteTime, getLocalTime, onStatusChange, onChatLock,
    onRemoteHit, onRemoteExplode, onRace, onPen, onJuego, onMonte, isGhost, ghostLook, audio,
    getParked, parkedGhost,
    onPeerGone, onVeh, onRules, onAdmin, getRules, getVehExtra, gameTag, myVehicle, findVehicle, lod, motos,   // autos compartidos, reglas de la sala y LOD
    makeWeapon, onPunch, onRemoteRocket, onShot,   // arma en la mano de los demás, piñas, cohetes y tiros de los otros
    isFirstPerson, voice,
  } = env;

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
  let evSeq = 0, stSeq = 0, outStSeq = 0, relayAcc = 0, meshAcc = 0, pruneAcc = 0;
  let sendAcc = 0, chatOpen = false;
  let myLook = '';   // mi personaje (avatar.js): va en el estado cuando cambia y cada 4 s para los que recién entran
  let myChatBubble = null;
  const CHAT_BUBBLE_DEF = '#5a6270';
  let chatBubbleColor = CHAT_BUBBLE_DEF, chatMuted = false, chatNoBubbles = false;
  const parseBubbleCol = hex => {
    const clean = (typeof hex === 'string' && /^#[0-9a-f]{6}$/i.test(hex)) ? hex.toLowerCase() : CHAT_BUBBLE_DEF;
    const r = parseInt(clean.slice(1, 3), 16), g = parseInt(clean.slice(3, 5), 16), b = parseInt(clean.slice(5, 7), 16);
    return { hex: clean, r, g, b, light: (r * .299 + g * .587 + b * .114) / 255 > .68 };
  };
  const RELAY_HZ = 15, MESH_SEC = 4.0;
  const sentAt = new Map();             // peerId -> última vez que le mandé mi estado (cada uno tiene su ritmo)
  const infoAt = new Map();             // peerId -> { t, pk, pkT }: última vez que le mandé nombre/personaje y autos
  const chatLimit = limiter(5, 8000);
  const byeAt = new Map();              // los que avisaron que se iban -> hasta cuándo ignorar sus paquetes atrasados
  let leaving = null;
  addEventListener('pagehide', () => { if (connected) emitEvt({ t: 'bye' }); });   // cerró la pestaña
  let joinedAt = 0, fullT = 0, lastKey = '', stillAt = 0;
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

  function wrapLines(c, text, maxW, maxLines = 3) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    const pushHard = w => {
      let s = w;
      while (s.length) {
        let cut = s.length;
        while (cut > 1 && c.measureText(s.slice(0, cut)).width > maxW) cut--;
        if (lines.length < maxLines - 1) { lines.push(s.slice(0, cut)); s = s.slice(cut); }
        else {
          let tail = s.slice(0, cut);
          while (tail.length > 1 && c.measureText(tail + '…').width > maxW) tail = tail.slice(0, -1);
          cur = tail + '…';
          return true;
        }
      }
      return false;
    };
    let overflow = false;
    for (let i = 0; i < words.length; i++) {
      const w = words[i], test = cur ? cur + ' ' + w : w;
      if (c.measureText(test).width <= maxW) { cur = test; continue; }
      if (cur) {
        if (lines.length < maxLines - 1) { lines.push(cur); cur = ''; i--; continue; }
        overflow = true; break;
      }
      if (pushHard(w)) { overflow = true; break; }
    }
    if (cur) lines.push(cur);
    if (overflow && lines.length) {
      let last = lines[lines.length - 1];
      if (!last.endsWith('…')) {
        while (last.length > 1 && c.measureText(last + '…').width > maxW) last = last.slice(0, -1);
        lines[lines.length - 1] = last + '…';
      }
    }
    return lines.length ? lines.slice(0, maxLines) : [''];
  }

  function makeChatBubble(THREE, scene) {
    const W = 512, H = 224;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.center.set(.5, 0);
    sp.scale.set(3.2, 1.4, 1);
    sp.renderOrder = 12;
    sp.visible = false;
    scene.add(sp);
    let shownAt = 0, until = 0, lastMsg = '', lastCol = CHAT_BUBBLE_DEF;
    const draw = (msg, colHex = CHAT_BUBBLE_DEF) => {
      const { r: cr, g: cg, b: cb, light } = parseBubbleCol(colHex);
      c.clearRect(0, 0, W, H);
      c.font = 'bold 30px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
      const lines = wrapLines(c, msg, 432, 3);
      const lineH = 36, padX = 32, padY = 20, tailH = 18;
      const maxLineW = Math.max(80, ...lines.map(l => c.measureText(l).width));
      const bw = Math.min(476, Math.max(140, Math.ceil(maxLineW + padX * 2)));
      const bh = Math.max(76, lines.length * lineH + padY * 2);
      const bx = (W - bw) / 2, by = H - 8 - tailH - bh;
      const r = Math.min(34, bh / 2);
      const txL = W / 2 - 14, txR = W / 2 + 14;
      c.save();
      c.shadowColor = 'rgba(0, 0, 0, 0.34)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
      c.beginPath();
      c.moveTo(bx + r, by);
      c.lineTo(bx + bw - r, by);
      c.arcTo(bx + bw, by, bx + bw, by + r, r);
      c.lineTo(bx + bw, by + bh - r);
      c.arcTo(bx + bw, by + bh, bx + bw - r, by + bh, r);
      c.lineTo(txR, by + bh);
      c.quadraticCurveTo(txR - 2, by + bh + tailH * .7, W / 2 + 22, by + bh + tailH);
      c.quadraticCurveTo(txL + 10, by + bh + tailH * .65, txL, by + bh);
      c.lineTo(bx + r, by + bh);
      c.arcTo(bx, by + bh, bx, by + bh - r, r);
      c.lineTo(bx, by + r);
      c.arcTo(bx, by, bx + r, by, r);
      c.closePath();
      c.fillStyle = `rgba(${cr}, ${cg}, ${cb}, 0.80)`;
      c.fill();
      c.restore();
      c.lineWidth = 2.5;
      c.strokeStyle = light ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.30)';
      c.stroke();
      c.fillStyle = light ? '#141820' : '#ffffff';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const y0 = by + bh / 2 - ((lines.length - 1) * lineH) / 2;
      for (let i = 0; i < lines.length; i++) c.fillText(lines[i], W / 2, y0 + i * lineH);
      tex.needsUpdate = true;
    };
    return {
      sp,
      show(msg, now = performance.now(), colHex = CHAT_BUBBLE_DEF) {
        const clean = String(msg || '').slice(0, 120);
        lastMsg = clean; lastCol = colHex;
        draw(clean, colHex);
        shownAt = now;
        const dur = Math.min(8500, Math.max(5500, 4600 + clean.length * 40));
        until = now + dur;
        mat.opacity = 1;
        sp.scale.set(.01, .01, 1);
        sp.visible = true;
      },
      recolor(colHex) {
        lastCol = colHex;
        if (sp.visible && lastMsg) draw(lastMsg, colHex);
      },
      update(now, x, y, z, allow = true) {
        if (!allow || now >= until) { sp.visible = false; return; }
        sp.visible = true;
        sp.position.set(x, y, z);
        const age = now - shownAt, rem = until - now;
        let sc = 1;
        if (age < 180) {
          const u = age / 180;
          sc = u < .65 ? (u / .65) * 1.06 : 1.06 - ((u - .65) / .35) * .06;
        }
        sp.scale.set(3.2 * sc, 1.4 * sc, 1);
        mat.opacity = rem < 450 ? Math.max(0, rem / 450) : 1;
      },
      hide() { until = 0; sp.visible = false; },
      dispose() { scene.remove(sp); tex.dispose(); mat.dispose(); },
    };
  }

  function makeVoiceBadge() {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgba(22, 163, 74, 0.92)';
    c.beginPath(); c.arc(32, 32, 26, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)'; c.lineWidth = 3; c.stroke();
    c.font = '32px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('🎙️', 32, 34);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(.52, .52, 1);
    sp.renderOrder = 11;
    sp.visible = false;
    scene.add(sp);
    return {
      sp,
      dispose() { scene.remove(sp); tex.dispose(); mat.dispose(); },
    };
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
  chatWrap.innerHTML = `<div id="mpLog"></div><input id="mpIn" name="mp_chat_${Date.now()}" type="text" maxlength="120" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-autocomplete="none" data-lpignore="true" data-form-type="other" placeholder="Escribí un mensaje y apretá Enter...">`;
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
    while (logEl.children.length > 40) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
    setTimeout(() => {
      line.classList.add('mpc-fading');
      setTimeout(() => line.classList.add('mpc-expired'), 550);
    }, 13000);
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
    chatWrap.classList.add('open');
    inEl.style.display = 'block';
    inEl.value = '';
    logEl.scrollTop = logEl.scrollHeight;
    inEl.focus();
    onChatLock?.(true);
  }

  function closeChat(relock = true) {
    if (!chatOpen) return;
    chatOpen = false;
    chatWrap.classList.remove('open');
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
      if (txt && sendEvt && !chatLimit()) pushChat('', 'Esperá unos segundos para seguir escribiendo');
      else if (txt && sendEvt) {
        emitEvt({ t: 'chat', n: playerName, c: playerColor, m: txt, bc: chatBubbleColor });
        if (!chatMuted) {
          pushChat(playerName, txt, playerColor);
          audio?.playChatPop?.();
          if (!chatNoBubbles) {
            if (!myChatBubble) myChatBubble = makeChatBubble(THREE, scene);
            myChatBubble.show(txt, performance.now(), chatBubbleColor);
          }
        }
      }
      closeChat(true);
    }
  });

  // ---- Manejo de vehículos y colisiones de peers remotos ----
  function destroyPeerVehicle(p) {
    if (p.veh) {
      lod?.remove(p.veh.g);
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
      p.avatar.g.visible = (mode === 'foot' || mode === 'rag') || !!p.avatar.onBike;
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
      if (want !== 'heli') lod?.addCar(want, p.veh);
    }
    p.justSpawned = true;
  }

  // ---- Autos estacionados de cada jugador (los que nadie maneja): todos ven todos los autos siempre ----
  // Llegan en el paquete de estado como pk: [[clave, x, y, z, qx, qy, qz, qw, color, uid, nafta, vida, flags, nitro], ...] (clave 'heli' = helicóptero).
  // uid identifica al auto en toda la sala aunque cambie de dueño (autos_compartidos.js); flags: 1 roto, 2 ahogado.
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
    if (!isHeli) lod?.addCar(key, veh);
    return { key, uid: '', hp: 100, fuel: .8, fl: 0, nitro: 1, veh, body: b, pos: new THREE.Vector3(), q: new THREE.Quaternion(), tgtPos: new THREE.Vector3(), tgtQ: new THREE.Quaternion(), ghostOn: false, fresh: true };
  }
  function destroyParked(o) {
    lod?.remove(o.veh.g);
    scene.remove(o.veh.g);
    if (world.bodies.includes(o.body)) world.removeBody(o.body);
  }
  function clearParked(p) {
    if (!p.parked) return;
    for (const o of p.parked.values()) destroyParked(o);
    p.parked.clear();
  }
  // uid -> hasta cuándo ignorarlo en la lista de su dueño anterior (me lo acaba de pasar y le queda un paquete viejo en camino)
  const handed = new Map();
  function dropParked(ownerId, uid) {
    handed.set(ownerId + '|' + uid, performance.now() + 4000);
    const p = peers.get(ownerId), o = p?.parked?.get(uid);
    if (o) { destroyParked(o); p.parked.delete(uid); }
  }
  const PARKED_MAX = 8;
  function syncParked(p, list) {
    if (!p.parked) p.parked = new Map();
    const seen = new Set(), now = performance.now();
    for (const [k, t] of handed) if (now > t) handed.delete(k);
    for (const e of list.slice(0, PARKED_MAX)) {
      if (!Array.isArray(e) || e.length < 8) continue;
      const key = String(e[0]), uid = typeof e[9] === 'string' && e[9] ? e[9].slice(0, 24) : key;
      if (handed.has(p.id + '|' + uid)) continue;
      let o = p.parked.get(uid);
      if (o && o.key !== key) { destroyParked(o); p.parked.delete(uid); o = null; }
      if (!o) { o = makeParked(key); if (!o) continue; o.uid = uid; p.parked.set(uid, o); }
      seen.add(uid);
      if (e.length >= 14) { o.fuel = +e[10] || 0; o.hp = +e[11] || 0; o.fl = e[12] | 0; o.nitro = +e[13] || 0; }
      o.col = e[8] || '';
      o.tgtPos.set(+e[1] || 0, +e[2] || 0, +e[3] || 0);
      o.tgtQ.set(+e[4] || 0, +e[5] || 0, +e[6] || 0, e[7] == null ? 1 : +e[7]);
      if (e[8] && o.veh.bodyMat) o.veh.bodyMat.color.set(e[8]);
    }
    for (const [k, o] of p.parked) if (!seen.has(k)) { destroyParked(o); p.parked.delete(k); }
  }
  function updateParked(p, dt) {
    if (!p.parked || !p.parked.size) return;
    const ghost = !!parkedGhost?.(), k = 1 - Math.exp(-10 * dt);
    const drivenBy = uid => { if (myVehicle?.() === uid) return true; for (const q of peers.values()) if (q.hasState && q.vu === uid && (q.mode === 'car' || q.mode === 'heli')) return true; return false; };
    for (const o of p.parked.values()) {
      // si el jugador ya se subió a ese auto, se ve el que maneja (no los dos juntos)
      const inUse = drivenBy(o.uid);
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
        for (const kk of [-len * .33, 0, len * .33]) out.push({ x: o.pos.x + Math.sin(h) * kk, z: o.pos.z + Math.cos(h) * kk, y: o.pos.y + .05, r: def?.bike ? .68 : 1.3 });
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
      onGround: true, phase: 0, anim: createAnimState(), punchSide: 1, punchKind: 'punch', guard: false, tired: false, prone: false, proneT: 0, crawlPhase: 0, hasState: false, greeted: false, lastSeen: performance.now(),
      vu: '', oc: '', ex: [.8, 100, 0, 1], itv: .05, stAt: 0, lastSq: 0, joinedAt: performance.now(),
      chatOk: limiter(6, 8000), sfxOk: limiter(10, 1000), hornOk: limiter(2, 900), emoOk: limiter(4, 3000),
    };
    p.avatar.g.visible = false;
    p.tag.sp.visible = false;
    peers.set(id, p);
    voice?.onPeerJoin?.(id);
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
    sentToTarget.delete(id); sentAt.delete(id); infoAt.delete(id);
    for (const m of sentToTarget.values()) m.delete(id);
    if (!p) return;
    if (!quiet && p.greeted) pushChat('', `${p.name} salió de la sala`);
    peers.delete(id);
    if (!quiet && p.hasState) try { onPeerGone?.(p); } catch (e) { console.warn('[MP]', e); }   // sus autos quedan para los demás
    lod?.remove(p.avatar.g);
    destroyPeerVehicle(p);
    clearParked(p);
    scene.remove(p.avatar.g);
    scene.remove(p.tag.sp);
    p.tag.tex.dispose();
    if (p.bubble) scene.remove(p.bubble.sp);
    if (p.chatBubble) p.chatBubble.dispose();
    if (p.voiceBadge) p.voiceBadge.dispose();
    voice?.onPeerLeave?.(id);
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
    if (seenMsgs.size > 2400) {   // 12 jugadores mandando eventos: unos 20 s de memoria
      const oldest = seenMsgs.keys().next().value;
      seenMsgs.delete(oldest);
    }
    return true;
  }
  function sendMesh(to) {
    if (!connected || !sendEvt || directPeers.size === 0 || room?.isServer) return;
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
    if (!connected || !sendEvt || !meshCapable.size || !rawStates.size || room?.isServer) return;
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
        const needNf = !!(entry.nf && (!prev || now - prev.nfT > 3000));
        // el paquete guardado puede traer nombre, personaje o autos: solo se reenvían cuando al otro le faltan
        const { lk: _l, pk: _p, nf: _n, ...d } = entry.d;
        if (needLk) d.lk = entry.lk;
        if (needPk) d.pk = entry.pk;
        if (needNf) d.nf = entry.nf;
        batch.push([sourceId, entry.hp + 1, d]);
        sent.set(sourceId, { seq: entry.seq, lk: entry.lk || (prev?.lk || ''), pk: entry.pk || (prev?.pk || null), nfT: needNf ? now : (prev?.nfT ?? -1e9) });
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
  // todos los vehículos de los otros: los que manejan y los que tienen estacionados. Cada uno con su uid.
  const yawOf = q => Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x));
  function remoteVehicles() {
    const out = [], seen = new Set();
    if (!connected) return out;
    for (const p of peers.values()) {
      if (!p.hasState || !p.vu || (p.mode !== 'car' && p.mode !== 'heli')) continue;
      seen.add(p.vu);
      out.push({ uid: p.vu, key: p.mode === 'heli' ? 'heli' : p.carKey, pos: p.pos, q: p.q, h: p.facing, vx: p.vx, vy: p.vy, vz: p.vz, speed: p.speed, turbo: p.turbo, rpm: p.rpm,
        ownerId: p.id, driver: p, fuel: p.ex[0], hp: p.ex[1], fl: p.ex[2], nitro: p.ex[3], col: p.vehColor });
    }
    for (const p of peers.values()) {
      if (!p.parked) continue;
      for (const o of p.parked.values()) {
        if (seen.has(o.uid)) continue;
        seen.add(o.uid);
        out.push({ uid: o.uid, key: o.key, pos: o.pos, q: o.q, h: yawOf(o.q), vx: 0, vy: 0, vz: 0, speed: 0, turbo: false, rpm: 0, ownerId: p.id, driver: null, fuel: o.fuel, hp: o.hp, fl: o.fl, nitro: o.nitro, col: o.col });
      }
    }
    return out;
  }
  function vehicleAt(x, z, r) {   // ¿hay un vehículo de otro a menos de r metros?
    if (!connected) return false;
    for (const p of peers.values()) {
      if (p.hasState && (p.mode === 'car' || p.mode === 'heli') && Math.hypot(p.pos.x - x, p.pos.z - z) < r) return true;
      if (p.parked) for (const o of p.parked.values()) if (Math.hypot(o.pos.x - x, o.pos.z - z) < r) return true;
    }
    return false;
  }
  // ---- Sala llena: cada uno cuenta cuántos entraron antes que él; si ya son 12, el que sobra se va solo ----
  function checkFull(now) {
    if (now - joinedAt > 30000) return;
    let older = 0;
    for (const [id, p] of peers) {
      if (!p.hasInfo) continue;
      const d = p.joinedAt - joinedAt;
      if (Math.abs(d) < 1500 ? id < selfId : d < 0) older++;
    }
    if (older < MAX_PLAYERS) { fullT = 0; return; }
    if (!fullT) { fullT = now; return; }
    if (now - fullT < 1200) return;
    const code = roomCode, alt = /^(.*)-(\d+)$/.exec(code), next = alt ? `${alt[1]}-${+alt[2] + 1}` : code + '-2';
    leave(true);
    refreshHud();
    onStatusChange?.({ connected: false, connecting: false, roomCode: '', count: 1, full: true, next, error: `La sala "${code}" está llena (${MAX_PLAYERS} jugadores). Probá con "${next}".` });
  }

  // ---- Conexión / Desconexión híbrida (WS dedicado o WebRTC + Relay MQTT) ----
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
      await leaving;
      roomCode = cleanCode;
      const wsUrl = resolveWsUrl();
      if (wsUrl) {
        try {
          room = await joinWsRoom(wsUrl, cleanCode);
        } catch (wsErr) {
          if (wsErr?.code === 'ROOM_FULL') {
            const alt = /^(.*)-(\d+)$/.exec(cleanCode);
            const next = alt ? `${alt[1]}-${+alt[2] + 1}` : cleanCode + '-2';
            connecting = false;
            connected = false;
            refreshHud();
            onStatusChange?.({
              connected: false, connecting: false, roomCode: '', count: 1,
              full: true, next, error: `La sala "${cleanCode}" está llena (${wsErr.max || MAX_PLAYERS} jugadores). Probá con "${next}".`,
            });
            return { ok: false, full: true, next, error: wsErr.message };
          }
          console.warn('[MP] Servidor WS no disponible, usando transporte híbrido:', wsErr?.message || wsErr);
          room = null;
        }
      }
      if (!room) {
        room = await joinHybridRoom(cleanCode);
      }
      selfId = room.selfId;
      voice?.attachRoom?.(room, selfId);

      const [stSend, onState] = room.makeAction('st');
      const [evSend, onEvt] = room.makeAction('ev');
      sendState = stSend;
      sendEvt = evSend;
      joinedAt = performance.now(); fullT = 0;

      const applyPeerState = (id, d, via, hp) => {
        if (!d || typeof id !== 'string' || !id || id.length > 64 || id === selfId) return;
        const now = performance.now();
        if (byeAt.has(id)) { if (now < byeAt.get(id)) return; byeAt.delete(id); }   // avisó que se iba: son paquetes viejos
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
        const nf = Array.isArray(d.nf) ? d.nf : (prevRaw?.nf || null);   // [nombre, color, segundos en la sala]
        rawStates.set(id, { d, via, hp, ts: now, lk, pk, nf, seq: ++stSeq });

        const p = ensurePeer(id);
        p.lastSeen = now;
        // descartar paquetes de estado atrasados/fuera de orden (evita saltos hacia atrás al usar canal UDP sin orden o cambiar entre MQTT y WebRTC)
        if (d.sq != null) {
          if (d.sq <= p.lastSq && (p.lastSq - d.sq) < 100000) return;
          p.lastSq = d.sq;
        }
        if (p.stAt) p.itv += (Math.min(.5, (now - p.stAt) / 1000) - p.itv) * .25;   // cada cuánto me llegan sus paquetes
        p.stAt = now;
        if (Array.isArray(d.nf)) {
          const [n, c, age] = d.nf;
          if (!p.hasInfo) { p.hasInfo = true; p.joinedAt = now - Math.max(0, +age || 0) * 1000; }
          if (n && (n !== p.name || c !== p.color)) {
            p.name = String(n).slice(0, 18);
            if (c) { p.color = String(c); if (!p.lookSig) p.avatar.shirtMat.color.set(p.color); }
            p.tag.update(p.name, p.color);
            refreshHud();
          }
        }
        if (!p.greeted && p.hasInfo) {
          p.greeted = true;
          pushChat('', `${p.name} entró a Peyrano`);
          refreshHud();
        }
        p.mode = d.m || 'foot';
        p.carKey = d.k || '';
        p.vu = typeof d.u === 'string' ? d.u.slice(0, 24) : '';   // uid del auto que maneja o en el que va
        p.oc = typeof d.oc === 'string' ? d.oc.slice(0, 24) : '';   // partida que está jugando
        if (Array.isArray(d.e)) p.ex = [+d.e[0] || 0, +d.e[1] || 0, d.e[2] | 0, +d.e[3] || 0];
        p.seat = Math.max(0, Math.min(3, d.se | 0));
        p.vehColor = d.vc || '';
        p.tgtPos.set(d.x || 0, d.y || 0, d.z || 0);
        if (d.q) p.tgtQ.set(d.q[0], d.q[1], d.q[2], d.q[3]);
        if (d.v) { p.vx = d.v[0] || 0; p.vy = d.v[1] || 0; p.vz = d.v[2] || 0; } else p.vx = p.vy = p.vz = 0;
        // Compensación suave de latencia (lead one-way) cuando el jugador está en movimiento
        const rtt = room?.getPing?.(id) ?? -1;
        if (rtt > 40 && (p.vx * p.vx + p.vz * p.vz) > 0.25) {
          const lead = Math.min(0.14, rtt / 2000) * (p.mode === 'foot' ? 0.6 : 0.85);
          p.tgtPos.x += p.vx * lead;
          p.tgtPos.z += p.vz * lead;
          if (p.mode === 'heli') p.tgtPos.y += p.vy * lead;
        }
        p.extrapT = 0;
        p.tgtFacing = d.f || 0;
        p.speed = d.s || 0;
        p.steer = d.st || 0;
        p.turbo = !!d.tb;
        p.wing = d.wg & 3;
        p.rpm = d.r || 0;
        p.onGround = d.g !== 0;
        p.weapon = typeof d.w === 'string' ? d.w.slice(0, 16) : '';
        p.ap = Math.max(-1.2, Math.min(1.2, +d.ap || 0));
        p.prone = !!d.pr;
        p.guard = !!d.gd;
        p.tired = !!d.ti;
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
        if (typeof d.lk === 'string' && d.lk !== p.lookSig && d.lk.length < 3000) { p.lookSig = d.lk; applyLook(THREE, lam, p.avatar, decodeLook(d.lk)); lod?.addAvatar(p.avatar); }   // su personaje
        if (p.veh && p.veh.bodyMat && p.vehColor) p.veh.bodyMat.color.set(p.vehColor);
      };

      const handleEvt = (e, id) => {
        if (!e || typeof id !== 'string' || !id || id === selfId) return;
        if (e.t === 'bye') { byeAt.set(id, performance.now() + 6000); relayedPeers.delete(id); removePeer(id); refreshHud(); return; }
        if (byeAt.has(id)) { if (e.t !== 'hi' && performance.now() < byeAt.get(id)) return; byeAt.delete(id); }
        const p = ensurePeer(id);
        p.lastSeen = performance.now();
        if (e.t === 'hi') {
          if (e.n) p.name = String(e.n).slice(0, 18);
          if (!p.hasInfo && e.a != null) { p.hasInfo = true; p.joinedAt = performance.now() - Math.max(0, +e.a || 0) * 1000; }
          if (e.c) { p.color = e.c; if (!p.lookSig) p.avatar.shirtMat.color.set(e.c); }
          p.tag.update(p.name, p.color);
          if (!p.greeted) {
            p.greeted = true;
            pushChat('', `${p.name} entró a Peyrano`);
          }
          refreshHud();
        } else if (e.t === 'chat' && e.m) {
          if (!chatMuted && p.chatOk()) {
            const msg = String(e.m).slice(0, 120);
            const bc = (typeof e.bc === 'string' && /^#[0-9a-f]{6}$/i.test(e.bc)) ? e.bc : CHAT_BUBBLE_DEF;
            pushChat(p.name, msg, p.color);
            audio?.playChatPop?.();
            if (!chatNoBubbles) {
              if (!p.chatBubble) p.chatBubble = makeChatBubble(THREE, scene);
              p.chatBubble.show(msg, performance.now(), bc);
            }
          }
        } else if (e.t === 'ride') {
          // solo les avisa a los que van en ese auto (con 12 en la sala el chat se llenaba de esto)
          if (e.u && myVehicle?.(true) === e.u) pushChat('', e.j ? `${p.name} se subió al auto` : `${p.name} se bajó del auto`);
        } else if (e.t === 'veh') {
          onVeh?.(e, id);
        } else if (e.t === 'adm') {
          onAdmin?.(e, id);
        } else if (e.t === 'rul') {
          onRules?.(e, id);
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
        } else if (e.t === 'jg' || e.t === 'so' || e.t === 'cz') {
          onJuego?.(e, id);
        } else if (e.t === 'mt') {
          onMonte?.(e, id);   // el Monte compartido (monte_net.js)
        } else if (e.t === 'pch') {
          // piña, patada o tacle cuerpo a tierra: todos ven la animación salvo si es tacle (rg); si me pegaron a mí, me saca vida y empuja (o me tira en ragdoll)
          if (!e.rg) { p.punchT = 0; p.punchKind = e.kk ? 'kick' : 'punch'; p.punchSide = (p.weapon || e.kk) ? 1 : -(p.punchSide || -1); }
          if (e.to && e.to === selfId) onPunch?.(id, e);
        } else if (e.t === 'rk' && Array.isArray(e.p) && Array.isArray(e.v)) {
          onRemoteRocket?.(+e.p[0] || 0, +e.p[1] || 0, +e.p[2] || 0, +e.v[0] || 0, +e.v[1] || 0, +e.v[2] || 0, e.g ? 1 : 0, id);
        } else if (e.t === 'sh') {
          // tiro: trazadoras, sonido y (si me pegó) daño
          onShot?.(id, e);
        } else if (e.t === 'emo' && EMOTES[e.k] && p.emoOk()) {
          resetEmote(p.avatar);
          p.emo = e.k; p.emoT = 0;
          if (!p.bubble) p.bubble = makeBubble(THREE, scene);
          p.bubble.set(EMOTES[e.k][0]);
        } else if (e.t === 'time' && typeof e.h === 'number') {
          onRemoteTime?.(e.h, !!e.p);
        } else if (e.t === 'sfx') {
          if (!p.sfxOk() || (e.k === 'horn' && !p.hornOk())) return;
          if (e.k === 'explode') {
            onRemoteExplode?.(e.x || 0, e.y || 1, e.z || 0, id);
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

      const mine = room, live = () => room === mine;   // al salir, la conexión tarda un instante en cerrarse: lo que llegue ahí no cuenta
      onState((d, id) => { if (live()) applyPeerState(id, d, id, 0); });

      onEvt((e, id) => {
        if (!e || typeof id !== 'string' || !live()) return;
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
        if (!live()) return;
        byeAt.delete(id);
        directPeers.add(id);
        relayedPeers.delete(id);
        ensurePeer(id);
        voice?.onPeerJoin?.(id);
        safeSendEvt({ t: 'hi', n: playerName, c: playerColor, a: Math.round((performance.now() - joinedAt) / 1000) }, id);
        { const r = getRules?.(); if (r) safeSendEvt(r, id); }   // armería abierta o cerrada, daño entre jugadores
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
        if (!live()) return;
        directPeers.delete(id);
        meshCapable.delete(id);
        peerDirect.delete(id);
        peerKnown.delete(id);
        peerMeshAt.delete(id);
        sentToTarget.delete(id);
        sendMesh();
        if (byeAt.has(id)) { relayedPeers.delete(id); removePeer(id); return; }   // ya se había despedido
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
    voice?.detachRoom?.();
    if (myChatBubble) myChatBubble.hide();
    if (connected) emitEvt({ t: 'bye' });   // así los demás lo sacan (y adoptan sus autos) en el momento, sin esperar a que se corte la conexión
    connected = false; connecting = false;
    if (room) {
      const r = room; leaving = new Promise(ok => setTimeout(() => { try { r.leave(); } catch (e) {} ok(); }, 180));   // un instante para que salga el aviso
      room = null; sendState = null; sendEvt = null;
    }
    for (const id of [...peers.keys()]) removePeer(id, true);
    directPeers.clear(); relayedPeers.clear(); meshCapable.clear();
    peerDirect.clear(); peerKnown.clear(); peerMeshAt.clear();
    rawStates.clear(); sentToTarget.clear(); seenMsgs.clear(); sentAt.clear(); infoAt.clear(); handed.clear(); byeAt.clear();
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

  function broadcastRide(uid, joined) {
    emitEvt({ t: 'ride', u: uid, j: joined ? 1 : 0 });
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

  // paquete de estado: solo lleva lo que no está en cero (a pie quieto son unos 60 bytes)
  function packState(s) {
    const o = { m: s.mode, x: +s.x.toFixed(2), y: +s.y.toFixed(2), z: +s.z.toFixed(2), f: +s.facing.toFixed(2) };
    const put = (k, v, d) => { const n = +(v || 0).toFixed(d); if (n) o[k] = n; };
    const v = [s.vx || 0, s.vy || 0, s.vz || 0].map(n => +n.toFixed(1));
    if (v[0] || v[1] || v[2]) o.v = v;
    if (s.q) o.q = [s.q.x, s.q.y, s.q.z, s.q.w].map(n => +n.toFixed(4));
    if (s.carKey) o.k = s.carKey;
    if (s.uid) o.u = s.uid;
    if (s.seat) o.se = s.seat;
    if (s.vehColor) o.vc = s.vehColor;
    put('s', s.speed, 1); put('st', s.steer, 2); put('r', s.rpm, 2);
    if (s.turbo) o.tb = 1;
    if (s.wing) o.wg = s.wing;   // F1: alerones rotos
    if (!s.onGround) o.g = 0;
    if (s.weapon) { o.w = s.weapon; o.ap = +(s.ap || 0).toFixed(2); }
    if (s.prone) o.pr = 1;
    if (s.guard) o.gd = 1;
    if (s.tired) o.ti = 1;
    if (s.mode === 'car' || s.mode === 'heli') { const e = getVehExtra?.(); if (e) o.e = e; }
    const oc = gameTag?.(); if (oc) o.oc = oc;
    return o;
  }
  // Con `to` va completo a ese jugador. Sin destino (subirse, bajarse, aparecer en otro lado) va a todos ya mismo.
  // Desde update() va con force = false: a cada uno según su ritmo (hzFor).
  function sendStateNow(to, force = true) {
    if (!connected || !sendState) return;
    if (!to && directPeers.size === 0) return;
    const s = getLocalState(), now = performance.now();
    const base = packState(s), key = JSON.stringify(base);
    if (key !== lastKey) { lastKey = key; stillAt = now; }
    const still = now - stillAt > 400;
    const pk = getParked ? getParked() : null, sig = pk ? JSON.stringify(pk) : '';
    const n = peers.size, my = myVehicle?.(true) || '', tag = base.oc || '';
    const groups = new Map();   // mismo contenido -> un solo envío con varios destinos
    for (const id of to ? [to] : directPeers) {
      const p = peers.get(id);
      let inf = infoAt.get(id); if (!inf) infoAt.set(id, inf = { t: -1e9, pk: null, pkT: -1e9, lk: '' });
      const d = p?.hasState ? Math.hypot(p.pos.x - s.x, p.pos.z - s.z) : 0;
      const near = !!(my && p?.vu === my) || !!(tag && p?.oc === tag);
      const veh = s.mode === 'car' || s.mode === 'heli';
      if (!to && !force && now - (sentAt.get(id) || 0) < 1000 / hzFor(n, d, still && sig === inf.pk, near, veh) - 4) continue;
      sentAt.set(id, now);
      const wInfo = !!to || now - inf.t > 4000 || inf.lk !== myLook;
      const wPk = pk && (!!to || (sig !== inf.pk && (d < 180 || now - inf.pkT > 250)) || now - inf.pkT > 2500);
      if (wInfo) { inf.t = now; inf.lk = myLook; }
      if (wPk) { inf.pk = sig; inf.pkT = now; }
      const g = (wInfo ? 1 : 0) | (wPk ? 2 : 0);
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(id);
    }
    if (groups.size) base.sq = ++outStSeq;
    for (const [g, ids] of groups) {
      const o = { ...base };
      if (g & 1) { o.nf = [playerName, playerColor, Math.round((now - joinedAt) / 1000)]; if (myLook) o.lk = myLook; }
      if (g & 2) o.pk = pk;
      safeSendState(o, ids.length === 1 ? ids[0] : ids);
    }
  }

  function update(dt, elapsed) {
    if (!connected) return;
    const riders = [];
    const now = performance.now();
    lastUpd = now;

    // 1) Enviar estado local (a cada uno según su ritmo, hasta 50 Hz en vehículos) + puenteo a 15 Hz (8 con mucha gente) + topología + limpieza
    sendAcc += dt;
    if (sendAcc >= 1 / 60 && sendState && directPeers.size > 0) { sendAcc = 0; sendStateNow(undefined, false); }
    relayAcc += dt;
    if (relayAcc >= 1 / (peers.size > 5 ? 8 : RELAY_HZ)) { relayAcc = 0; flushRelays(now); }
    meshAcc += dt;
    if (meshAcc >= MESH_SEC) { meshAcc = 0; sendMesh(); }
    pruneAcc += dt;
    if (pruneAcc >= 1) { pruneAcc = 0; prunePeers(now); checkFull(now); if (!connected) return; }

    // 2) Interpolar con predicción de velocidad (dead-reckoning) para que viajar de acompañante sea fluido a 60+ FPS
    const loc = getLocalState();
    if (myChatBubble) {
      const myH = loc.mode === 'heli' ? 4.0 : loc.mode === 'car' ? 2.95 : loc.mode === 'rag' ? 1.85 : 2.35;
      myChatBubble.update(now, loc.x, loc.y + myH, loc.z, !chatMuted && !chatNoBubbles && !isFirstPerson?.());
    }
    for (const p of peers.values()) {
      updateParked(p, dt);
      if (!p.hasState) continue;
      const isVeh = p.mode === 'car' || p.mode === 'heli';
      // los que están lejos mandan menos seguido: se suaviza y se predice más para que no vayan a los saltos
      const kPos = 1 - Math.exp(-Math.max(10, Math.min(isVeh ? 32 : 24, 3.4 / p.itv)) * dt), kRot = 1 - Math.exp(-Math.max(10, Math.min(isVeh ? 26 : 20, 3.0 / p.itv)) * dt);
      const extMax = Math.max(.14, Math.min(.4, p.itv * 1.5));
      const tagD = Math.hypot(p.pos.x - loc.x, p.pos.z - loc.z);
      p.tag.sp.visible = !p.hidden && tagD < 130;   // escondidas: sin nombres arriba de la cabeza; de lejos tampoco (están en el mapa)
      if (p.bubble){ const on = !!p.emo && !p.hidden && p.mode === 'foot'; p.bubble.sp.visible = on; if (on) p.bubble.sp.position.set(p.pos.x, p.pos.y + 2.95, p.pos.z); }
      // carreras: los que no están en la carrera (o durante la largada/círculo) se atraviesan sin choque
      const ghost = !!isGhost?.(p.id);
      if (p.body){ p.body.collisionFilterGroup = ghost ? 0 : 1; p.body.collisionFilterMask = ghost ? 0 : -1; }
      setGhostLook(p, !!ghostLook?.(p.id));
      p.prevPos.copy(p.pos);
      const footExt = Math.min(.18, p.itv * 1.15);
      const curExtMax = isVeh ? extMax : footExt;
      if ((isVeh || p.mode === 'foot') && p.extrapT < curExtMax) {
        const step = Math.min(dt, curExtMax - p.extrapT);
        p.tgtPos.x += p.vx * step;
        p.tgtPos.y += p.vy * step;
        p.tgtPos.z += p.vz * step;
        p.extrapT += step;
      }
      const snapD2 = isVeh ? 625 : 196;
      const snapped = p.justSpawned || p.pos.distanceToSquared(p.tgtPos) > snapD2;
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

      const bike = p.mode === 'car' ? CAR_DEFS[p.carKey]?.bike : p.mode === 'pass' && CAR_DEFS[findVehicle?.(p.vu)?.key]?.bike;
      if (!bike) { if (p.avatar.onBike) { motos.unpose(p.avatar); p.avatar.g.visible = p.mode === 'foot' || p.mode === 'rag'; } }
      else { if (p.rpg) p.rpg.visible = false; riders.push(p); }
      if (p.mode === 'pass') {
        p.avatar.g.visible = false;
        // Seguir el vehículo en el que va (mío, de otro o estacionado) y apilar la etiqueta
        let bx = p.pos.x, by = p.pos.y, bz = p.pos.z, isHeli = false;
        const pv = p.vu && findVehicle?.(p.vu);
        if (pv) { bx = pv.pos.x; by = pv.pos.y; bz = pv.pos.z; isHeli = pv.key === 'heli'; }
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
        const maxPT = p.punchKind === 'kick' ? KICK_DUR : PUNCH_DUR;
        if (p.punchT != null && p.punchT < maxPT) p.punchT += dt;
        const isMelee = p.weapon === 'bate' || p.weapon === 'cuchillo';
        const hasWeapon = !!(p.weapon && !isMelee);
        p.proneT += ((p.prone && !p.sit && !p.emo ? 1 : 0) - (p.proneT || 0)) * (1 - Math.exp(-(!p.onGround ? 16 : 10) * dt));
        if (p.proneT < .002 && (!p.prone || p.sit || p.emo)) p.proneT = 0;
        const pk = p.proneT;
        animateAvatar(p.avatar, p.anim || (p.anim = createAnimState()), dt, {
          pos: p.pos,
          facing: p.facing,
          speed: Math.abs(p.speed),
          vy: p.vy || 0,
          onGround: p.onGround,
          run: Math.abs(p.speed) > 5.8,
          punchT: p.punchT ?? 9,
          punchSide: p.punchSide || 1,
          punchKind: p.punchKind || 'punch',
          guard: !!p.guard,
          tired: !!p.tired,
          melee: isMelee,
          hasWeapon,
          hasRpg: p.weapon === 'rpg',
          lean: p.lean || 0,
          proneK: pk,
        });
        p.phase = p.anim.phase;
        if (p.armsUp) {
          p.avatar.armL.rotation.set(-2.9, 0, 0); p.avatar.armR.rotation.set(-2.9, 0, 0);
          if (p.avatar.elbowL) p.avatar.elbowL.rotation.x = 0;
          if (p.avatar.elbowR) p.avatar.elbowR.rotation.x = 0;
        }
        if (p.sit && Math.abs(p.speed) < .5) {
          if (p.avatar.body) { p.avatar.body.position.set(0, 0, 0); p.avatar.body.rotation.set(0, 0, 0); p.avatar.body.scale.set(1, 1, 1); }
          p.avatar.legL.rotation.set(-1.45, 0, 0); p.avatar.legR.rotation.set(-1.45, 0, 0);
          p.avatar.armL.rotation.set(-.5, 0, 0); p.avatar.armR.rotation.set(-.5, 0, 0);
          if (p.avatar.kneeL) p.avatar.kneeL.rotation.x = 0; if (p.avatar.kneeR) p.avatar.kneeR.rotation.x = 0;
          if (p.avatar.elbowL) p.avatar.elbowL.rotation.x = 0; if (p.avatar.elbowR) p.avatar.elbowR.rotation.x = 0;
          if (p.avatar.head) p.avatar.head.rotation.set(0, 0, 0);
          p.avatar.g.position.set(p.pos.x, p.pos.y - .36, p.pos.z);
        }   // ronda de mate / truco: sentado
        // arma en la mano: apunta para donde apunta el otro (lanzacohetes al hombro, armas en la mano derecha)
        if (!pk) p.avatar.armL.rotation.y = 0;
        if (p.weapon && !p.sit && !p.emo) {
          if (p.rpgId !== p.weapon) { p.rpg?.parent?.remove(p.rpg); p.rpg = makeWeapon?.(p.weapon) || null; p.rpgId = p.weapon; }
          if (p.rpg) {
            const hold = p.rpg.userData.hold, par = hold === 'shoulder' ? p.avatar.g : p.avatar.armR;
            if (p.rpg.parent !== par) par.add(p.rpg);   // el personaje se rearma si cambia la pinta
            p.rpg.visible = true;
            const a = p.ap || 0;
            if (hold === 'shoulder') {
              p.avatar.armR.rotation.set(-1.35 - (Math.PI / 2) * pk, 0, 0);
              if (p.avatar.elbowR) p.avatar.elbowR.rotation.x = 0;
              p.rpg.rotation.x = Math.max(-.7, Math.min(.9, -a)) - (Math.PI / 2) * pk;
            } else if (hold === 'hand') {
              const ax = -Math.PI / 2 - a - (Math.PI / 2) * pk;
              p.avatar.armR.rotation.set(ax, 0, 0);
              if (p.avatar.elbowR) p.avatar.elbowR.rotation.x = 0;
              if (p.rpg.userData.two) {
                p.avatar.armL.rotation.set(ax + .12, 0, -.55);
                if (p.avatar.elbowL) p.avatar.elbowL.rotation.x = 0;
              }
            }
          }
        } else if (p.rpg) p.rpg.visible = false;
        if (p.emo){ p.emoT += dt; if (p.emoT < emoteDur(p.emo)) applyEmote(p.avatar, p.emo, p.emoT); else { p.emo = 0; resetEmote(p.avatar); } }
        // backflip: vuelta para atrás girando alrededor de la cintura
        if (p.emo == 6 && p.emoT < .72) {
          const th = -2 * Math.PI * (p.emoT / .72), cy = .9, sn = Math.sin(th);
          p.avatar.g.rotation.x = th;
          p.avatar.g.position.x -= cy * sn * Math.sin(p.facing); p.avatar.g.position.z -= cy * sn * Math.cos(p.facing);
          p.avatar.g.position.y += cy - cy * Math.cos(th);
        }
        p.tag.sp.position.set(p.pos.x, p.pos.y + 2.35 - 1.25 * pk, p.pos.z);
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
          if (p.veh.setDrs){ p.veh.setDrs(p.turbo); p.veh.setWings(p.wing); }   // F1: DRS abierto y alerones rotos
          p.tag.sp.position.set(p.pos.x, p.pos.y + 2.55, p.pos.z);
        }
      }
      if (!p.voiceBadge && voice?.isSpeaking?.(p.id)) p.voiceBadge = makeVoiceBadge();
      if (p.voiceBadge) {
        const spk = !!(voice?.isSpeaking?.(p.id) && !p.hidden && tagD < 38);
        p.voiceBadge.sp.visible = spk;
        if (spk) {
          const pulse = 1 + Math.sin(elapsed * 12) * .08;
          p.voiceBadge.sp.position.set(p.tag.sp.position.x, p.tag.sp.position.y + .44, p.tag.sp.position.z);
          p.voiceBadge.sp.scale.set(.52 * pulse, .52 * pulse, 1);
        }
      }
      if (p.chatBubble) p.chatBubble.update(now, p.tag.sp.position.x, p.tag.sp.position.y + (p.bubble?.sp.visible ? 1.15 : .36) + (p.voiceBadge?.sp.visible ? .42 : 0), p.tag.sp.position.z, !chatMuted && !chatNoBubbles && !p.hidden && tagD < 45);
    }
    // los que van en moto se ven sentados (al final, con todas las motos ya en su lugar)
    for (const p of riders) {
      const v = p.mode === 'car' ? { key: p.carKey, pos: p.pos, q: p.q } : findVehicle(p.vu);
      if (!v?.q) continue;
      p.avatar.g.visible = true;
      motos.pose(p.avatar, CAR_DEFS[v.key], p.mode === 'car' ? 0 : p.seat || 1, v.pos, v.q);
    }
  }

  function getRemoteMarkers(forMap = false) {
    const out = [];
    for (const p of peers.values()) {
      if (!p.hasState || (forMap && p.hidden)) continue;
      out.push({ id: p.id, x: p.pos.x, y: p.pos.y, z: p.pos.z, name: p.name, color: p.color, mode: p.mode, prone: !!p.prone });
    }
    return out;
  }

  function getRemoteVehicles() {
    const out = [];
    for (const p of peers.values()) {
      if (!p.hasState || (p.mode !== 'car' && p.mode !== 'heli')) continue;
      if (isGhost?.(p.id)) continue;   // carreras: los que no corren (o ya llegaron) no chocan ni atropellan
      const rad = p.mode === 'heli' ? 2.1 : CAR_DEFS[p.carKey]?.bike ? .3 : ((CAR_DEFS[p.carKey]?.len || 4.4) * .42);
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
    getPeers: () => [...peers.values()].map(p => ({ id: p.id, name: p.name, color: p.color, mode: p.mode || 'foot', relayed: !room?.isServer && !room?.isP2P?.(p.id), server: !!room?.isServer, ping: room?.getPing?.(p.id) ?? -1, oc: p.oc, speaking: !!voice?.isSpeaking?.(p.id), voiceMuted: !!voice?.isPeerMuted?.(p.id) })),
    get peerIds() { return [...peers.keys()]; },
    MAX_PLAYERS,
    remoteVehicles, vehicleAt, dropParked,
    sysMsg: t => { if (connected) pushChat('', t); },
    getPeer: id => peers.get(id) || null,
    // todo lo que se ve de los demás (personaje, vehículo, nombre, globito, estacionados): la repetición de las carreras los esconde
    visuals: fn => { for (const p of peers.values()){ for (const o of [p.avatar?.g, p.veh?.g, p.tag?.sp, p.bubble?.sp, p.chatBubble?.sp, p.voiceBadge?.sp, p.rpg]) if (o) fn(o); for (const o of p.parked?.values() || []) if (o.veh?.g) fn(o.veh.g); } if (myChatBubble?.sp) fn(myChatBubble.sp); },
    setPeerHidden: (id, on) => { const p = peers.get(id); if (p) p.hidden = !!on; },
    unhideAll: () => { for (const p of peers.values()) p.hidden = false; },
    sendEmote: k => emitEvt({ t: 'emo', k }),
    setLook: s => { myLook = s; },
    sendPunch: (to, dx, dz, d = 12, rag = false, kick = false) => emitEvt(rag
      ? { t: 'pch', to: to || '', dx: +dx.toFixed(3), dz: +dz.toFixed(3), d: Math.round(d), rg: 1 }
      : { t: 'pch', to: to || '', dx: +dx.toFixed(3), dz: +dz.toFixed(3), d: Math.round(d), ...(kick ? { kk: 1 } : {}) }),
    sendShot: e => emitEvt({ t: 'sh', ...e }),
    sendRocket: (x, y, z, vx, vy, vz, g = 0) => emitEvt({ t: 'rk', p: [x, y, z].map(n => +n.toFixed(2)), v: [vx, vy, vz].map(n => +n.toFixed(2)), ...(g ? { g: 1 } : {}) }),
    setPeerSit: (id, on) => { const p = peers.get(id); if (p) p.sit = !!on; },
    setPeerPose: (id, lean, arms) => { const p = peers.get(id); if (p) { p.lean = lean || 0; p.armsUp = !!arms; } },
    getRemoteVehicles,
    join,
    reconnect: () => roomCode ? join(roomCode, playerName, playerColor) : Promise.resolve({ ok: false }),
    leave,
    update,
    openChat,
    closeChat,
    setChatPrefs({ bubbleColor, muted, noBubbles } = {}) {
      if (bubbleColor !== undefined) {
        chatBubbleColor = parseBubbleCol(bubbleColor).hex;
        myChatBubble?.recolor(chatBubbleColor);
      }
      if (muted !== undefined) {
        chatMuted = !!muted;
        logEl.style.display = chatMuted ? 'none' : '';
      }
      if (noBubbles !== undefined) chatNoBubbles = !!noBubbles;
      if (chatMuted || chatNoBubbles) {
        myChatBubble?.hide();
        for (const p of peers.values()) p.chatBubble?.hide();
      }
    },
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
    getVoicePeers: () => [...peers.values()].map(p => ({ id: p.id, x: p.pos.x, y: p.pos.y, z: p.pos.z, veh: p.vu || '' })),
  };
}
