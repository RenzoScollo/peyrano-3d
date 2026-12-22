// Jugador, auto, helicóptero, motor de sonido, físicas, interior de la Comuna, opciones, minimapa, mapa grande, modo admin y loop principal
import * as CANNON from 'cannon-es';
import { createHelicopter } from './helicopter.js';
import { createAudioEngine } from './audio.js';
import { createAnimState, animateAvatar, PUNCH_DUR, KICK_DUR } from './anim.js';
import { createVoiceChat } from './voice.js';
import { createMultiplayer } from './multiplayer.js';
import { createAutosCompartidos } from './autos_compartidos.js';
import { createMotos } from './motos.js';
import { createF1, isF1 } from './formula1.js';
import { createGamepad } from './gamepad.js';
import { createKeybinds } from './keybinds.js';
import { createLod } from '../core/lod.js';
import { createRaces } from './races.js';
import { createCalles } from './calles.js';
import { createCreador } from './creador_carreras.js';
import { createRuanos } from './ruanos_custom.js';
import { createPenales } from './penales.js';
import { createJuegos } from './juegos.js';
import { createCaceria } from './caceria.js';
import { createSocial } from './social.js';
import { createInventory } from './inventory.js';
import { WEAPONS, mountWeapon } from './weapons.js';
import { riverAt, carGroundY } from '../world/arroyo.js';
import { ruralReliefY } from '../world/terrain.js';
import { senderoY, nearTrail, BOSQUE } from '../world/sendero.js';
import { createMonteFx } from './monte_fx.js';
import { createLlorona } from './llorona.js';
import { initRealism } from '../world/realism.js';
import { buildIglesiaInterior } from '../world/iglesia_interior.js';
import { createPomberito } from './pomberito.js';
import { createMonteNet } from './monte_net.js';
import { NOVEDADES, VERSION } from './novedades.js';
import { createEmoteWheel } from './emotes.js';
import { buildAvatar, applyLook, decodeLook, encodeLook, LOOK_DEFAULT } from './avatar.js';
import { createCustomizer } from './customize.js';
import { createTouch, isTouchDevice, isRot90, viewSize } from './touch.js';
export function startGame(ctx) {
  const {
    AB, AGUA_POLY, CELL, COMISARIA_POLY, G, MX, MZ, PLAZA_INM, PUMPS, REAL_BUILDINGS, ROAD_Y, S, SPAWN, THREE, TX0, TX1, TZ0, TZ1, W, abToLatLon, addCol, anims, balls, bikeWheels, boxIn, bx, camera, canvas, carHash, crowns, cylIn, darks, flat, group, hash, hk, inPlaza, inRailZone, inTownBox, lam, ledHeads, makeCar, mapFields, mapLabels, mapRects, mapRoads, mapStreetNames, palmCrowns, palmTrunks, eucTrunks, eucCrowns, eucLogs, pineCrowns, tallGrass, cacti, tunaCacti, pointOnRoad, poleIn, poles, renderer, roadLayer, roofs, scene, segs, signIn, sleepers, streetAt, sun, swimPools, trims, trunks, updateSun, walkHash, walls
  } = ctx;

const audio = createAudioEngine();
const lod = createLod({ THREE, scene, camera, renderer });   // modelos livianos de lejos y mipmaps (core/lod.js)
// El Monte compartido: en una sala todos ven y escuchan lo mismo (La Llorona, el Pomberito, los ojos, la figura y los ruidos)
const monteNet = createMonteNet({
  getMp: () => mp, enMonte: (x, z) => ctx.inPoly(x, z, monteFx.RAY_POLY),
  getMe: () => ({ x: pos.x, y: pos.y, z: pos.z, foot: !driving && !flying && !riding && !rag.active, fw: yaw + Math.PI }),
});
const monteFx = createMonteFx({ THREE, scene, MONTE_POLY: ctx.MONTE_POLY, inPoly: ctx.inPoly, distToPolyline: ctx.distToPolyline, maleza: ctx.monteMaleza, net: monteNet, onEvent: (k, o) => audio.monteEvent(k, o) });
monteNet.on('so', (o, id) => { if (monteNet.acepta(id)) audio.monteEvent('so', o); });   // ruidos de noche que eligió el director
monteNet.on('sp', o => audio.monteEvent('so', o));                                         // los pasos que lo seguían a otro
const monteLibre = (x, z) => {   // ni en el arroyo ni pegado a un tronco
    if (riverAt(x, z, 1)) return false;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of hash.get(hk(Math.floor(x / CELL) + i, Math.floor(z / CELL) + j)) || []){
      if (b.off) continue;
      if (b.obb ? Math.hypot(x - b.cx, z - b.cz) < Math.hypot(b.hx, b.hz) + .5 : x > b.x0 - .6 && x < b.x1 + .6 && z > b.z0 - .6 && z < b.z1 + .6) return false;
    }
    return true;
};
// La Llorona (easter egg del Monte, de 3:33 a 5:00)
const llorona = createLlorona({
  THREE, scene, net: monteNet, hondo: monteFx.hondo,
  enMonte: (x, z) => ctx.inPoly(x, z, monteFx.RAY_POLY), libre: monteLibre,
  groundY: (x, z) => groundY(x, z),
  onFar: (x, z) => audio.monteEvent('gritoLejos', { x, z }),
  bloqueado: () => !!caceria?.active,
  onScream: (kx, kz) => {
    if (OPT.screamers){ audio.monteEvent('grito'); navigator.vibrate?.([300, 60, 500]); }
    camShake = OPT.screamers ? 1.2 : .35; inv?.flashDamage(1.5); hurtPlayer(50, kx, kz);
  },
});
// El Pomberito (duende del Monte, de noche): silba al revés, deja huellas al revés y te hace perder en el Monte
const pomberito = createPomberito({
  THREE, scene, net: monteNet, hondo: monteFx.hondo, libre: monteLibre,
  enMonte: (x, z) => ctx.inPoly(x, z, monteFx.RAY_POLY),
  groundY: (x, z) => groundY(x, z),
  onSonido: (k, o) => audio.monteEvent(k, o),
  bloqueado: () => !!caceria?.active,
  onPerder: (x, z, r) => {   // aparecés en otro lado del Monte, mirando para cualquier lado
    if (driving || flying || riding || rag.active) return;
    if (x != null){ pos.set(x, groundY(x, z), z); vel.set(0, 0); vy = 0; }
    yaw = r; facing = r + Math.PI; lastMouse = -10; camShake = .5;
    mp.sendStateNow?.(); toast('El Pomberito te hizo perder en el Monte');
  },
});


roadLayer.build();
const flatMesh = flat.build();
scene.add(flatMesh);
[walls, roofs, trims, darks, trunks, crowns, poles, balls, palmTrunks, palmCrowns, bikeWheels].forEach(m => m.build(true));
// Vegetación del Monte con tiling fino (100 m) + culling dinámico por neblina/distancia/sombras para 60 FPS incluso en PCs modestas
eucTrunks.build(true, 100, 1, true);
eucCrowns.build(true, 100, 1, false);   // las copas proyectan sombra al piso, pero no muestrean shadow map en sus hojas (gran ahorro GPU!)
eucLogs.build(false, 100, 1, true);
pineCrowns.build(true, 160, 20, true);
cacti.build(false, 100, 1, true);
tunaCacti.build(false, 100, 1, true);
tallGrass.build(false, 100, 1, false);
sleepers.build(false);
ledHeads.build(false);
const realism = initRealism(ctx, flatMesh);
// ---- LOD de lo instanciado: [desde cuántos metros (al borde del grupo), geometría con menos polígonos] ----
{
  const cyl = (rt, rb, n) => new THREE.CylinderGeometry(rt, rb, 1, n, 1, true).translate(0, .5, 0);
  const blob = (n, list) => {   // copas: un octaedro por racimo en vez de un icosaedro (8 caras en vez de 20)
    const I = new THREE.Matrix4();
    return lod.join(list.map(([x, y, z, a, b, c]) => ({ g: new THREE.OctahedronGeometry(1, n).scale(a, b, c).translate(x, y, z), m: I })), false);
  };
  const cones = list => lod.join(list.map(([r, h, y]) => ({ g: new THREE.ConeGeometry(r, h, 5, 1, true).translate(0, y, 0), m: new THREE.Matrix4() })), false);
  const palmFar = (() => {   // hojas de palmera: una cinta de 2 triángulos por hoja en vez de una caja
    const parts = [], m = new THREE.Matrix4();
    for (const [n, tilt, len, off] of [[7, .15, 4.2, 0], [8, .6, 4.6, .3], [6, 1.05, 3.8, .1]])
      for (let i = 0; i < n; i++) parts.push({ g: new THREE.PlaneGeometry(1.15, len).rotateX(-Math.PI / 2).translate(0, 0, len / 2).rotateX(tilt).rotateY(i / n * Math.PI * 2 + off), m });
    return lod.join(parts, false);
  })();
  lod.inst(trunks.meshes, [[55, cyl(.5, .6, 4)]]);
  lod.inst(poles.meshes, [[55, cyl(.5, .5, 3)]]);
  lod.inst(palmTrunks.meshes, [[60, cyl(.42, .55, 4)]]);
  lod.inst(crowns.meshes, [[55, blob(0, [[0, 0, 0, 1.08, 1.08, 1.08]])]]);
  lod.inst(balls.meshes, [[35, new THREE.SphereGeometry(1, 8, 5)], [120, new THREE.OctahedronGeometry(1.05, 0)]]);
  lod.inst(palmCrowns.meshes, [[55, palmFar], [170, blob(0, [[0, .6, 0, 3.6, 1.3, 3.6]])]]);
  lod.inst(pineCrowns.meshes, [[70, cones([[.95, .42, .21], [.74, .42, .5], [.42, .4, .8]])], [180, cones([[.95, .92, .46]])]]);
  lod.inst(bikeWheels.meshes, [[25, new THREE.TorusGeometry(.33, .04, 3, 9)]]);
  lod.inst(eucTrunks.meshes, [[80, cyl(.15, .36, 4)]]);
  lod.inst(eucCrowns.meshes, [[75, blob(0, [[.06, .92, -.04, .82, .5, .78], [-.52, .6, .34, .78, .5, .74], [.54, .55, -.28, .78, .49, .74], [-.12, .37, -.46, .72, .46, .7]])], [185, blob(0, [[0, .66, 0, 1.25, .62, 1.18]])]]);
  for (const q of ctx.lodInst || []) lod.inst(q.meshes, q.levels);
}

/* =========================================================
   Personaje
   ========================================================= */
// personaje personalizable (avatar.js): se guarda en el navegador y lo ven igual los demás jugadores online
const LOOK_KEY = 'peyrano-look';
let savedLook = null; try { const s = localStorage.getItem(LOOK_KEY); if (s) savedLook = decodeLook(s); } catch (e) {}
const P = buildAvatar(THREE, lam, savedLook || LOOK_DEFAULT);
scene.add(P.g);
P.g.rotation.order = 'YXZ';   // backflip: primero hacia dónde mira, después la vuelta
const pos = new THREE.Vector3(SPAWN[0], ruralReliefY(SPAWN[0], SPAWN[1]) + .215, SPAWN[1]);
const vel = new THREE.Vector2();
let vy = 0, onGround = true, facing = SPAWN[2], phase = 0;
// vida y stamina a pie (HUD de abajo a la derecha): correr gasta stamina; las piñas, explosiones y atropellos sacan vida
let plHp = 100, plSt = 100, stTired = false, hpCalmT = 0, ranNow = false;
let punchT = 9, punchCd = 0, punchSide = 1, lastPunchAt = -9, punchKind = 'punch', guardCombo = 0, guardComboAt = -9, flip = null, emoWheel = null;   // piña (animación y espera), backflip en curso y rueda de gestos (G)
const plAnim = createAnimState();
let prone = false, proneT = 0, crawlPhase = 0, diveAir = false, diveSlideT = 0, diveCd = 0, proneSprintLock = false;   // cuerpo a tierra y salto cuerpo a tierra (C / Ctrl izq.)
const diveHitPeers = new Set();
function setProne(on, dive = false){
  const want = !!on;
  if (!want){
    if (diveAir || diveSlideT > 0 || proneT < 0.78) return;
    if (prone){ prone = false; diveAir = false; diveSlideT = 0; proneSprintLock = false; diveHitPeers.clear(); mp.sendStateNow?.(); }
    return;
  }
  if (prone || diveAir || diveSlideT > 0 || proneT > 0.15) return;
  const fly = ADMIN.on && ADMIN.fly;
  const plP = poolAt(pos.x, pos.z), inPool = !!(plP && pos.y < plP.waterY - .12);
  const rvP = riverAt(pos.x, pos.z), inWater = inPool || !!(rvP && pos.y < rvP.water - .2);
  const gy = groundY(pos.x, pos.z, pos.y);
  const lowAir = !onGround && (pos.y - gy) < 1.6 && vy > -6;
  const canDive = dive && diveCd <= 0 && (ADMIN.on || (!stTired && plSt >= 18));
  const isRunningDive = canDive && (keys.ShiftLeft || keys.ShiftRight) && vel.length() > 4.6;
  if ((!onGround && !(lowAir && isRunningDive)) || fly || inWater || sitting || flip || footLock) return;
  prone = true;
  proneSprintLock = !!(keys.ShiftLeft || keys.ShiftRight);
  if (isRunningDive){
    diveHitPeers.clear();
    if (!ADMIN.on){ plSt = Math.max(0, plSt - 22); if (plSt <= 0) stTired = true; }
    diveCd = 1.2;
    const curSp = vel.length();
    const dirX = curSp > .1 ? vel.x / curSp : Math.sin(facing);
    const dirZ = curSp > .1 ? vel.y / curSp : Math.cos(facing);
    const diveSp = Math.min(10.6, Math.max(curSp, 8.6));
    vel.set(dirX * diveSp, dirZ * diveSp);
    facing = Math.atan2(dirX, dirZ);
    vy = onGround ? 4.3 : Math.max(vy, 2.2);
    onGround = false;
    diveAir = true; diveSlideT = 0;
    proneT = Math.max(proneT, .38);
    audio.playJump();
    const dg = groundInfoAt(pos.x, pos.z, pos.y, false);
    emitFootFx(pos.x, pos.y, pos.z, -dirX, -dirZ, diveSp, dg.surface, dg.color, true, true, 0);
  }
  mp.sendStateNow?.();
}
let landT = -9;   // momento del último aterrizaje
const bhopHud = document.createElement('div');
bhopHud.style.cssText = 'position:fixed;left:50%;bottom:70px;transform:translateX(-50%);font:bold 22px Arial,sans-serif;text-shadow:0 2px 4px #000;pointer-events:none;display:none;z-index:20';
document.body.appendChild(bhopHud);
let yaw = SPAWN[3], pitch = .32, dist = 6, lastMouse = -10;

/* =========================================================
   Auto: Renault Kangoo amarilla de la Comuna de Peyrano
   Manejo con agarre (derrapa solo con el freno de mano), sube cordones y canteros,
   salta en las rampas y puede volcar (R para enderezarlo)
   ========================================================= */

// Logo de la Comuna recortado en círculo (assets/logo-comuna.png: el escudo está a la izquierda de la imagen)
const logoCanvas = document.createElement('canvas'); logoCanvas.width = logoCanvas.height = 256;
const logoTex = new THREE.CanvasTexture(logoCanvas); logoTex.colorSpace = THREE.SRGBColorSpace;
{ const c = logoCanvas.getContext('2d'); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 124, 0, Math.PI * 2); c.fill();
  const img = new Image();
  img.onload = () => { c.clearRect(0, 0, 256, 256); c.save(); c.beginPath(); c.arc(128, 128, 124, 0, Math.PI * 2); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 256);
    c.drawImage(img, 7, 2, 96, 96, 0, 0, 256, 256); c.restore(); logoTex.needsUpdate = true; };
  img.src = './assets/logo-comuna.png'; }

function makeKangoo(){
  const g = new THREE.Group(), M = c => lam({ color: c });
  const YEL = M(0xf2c40f), BLK = M(0x1e1f21), GLASS = M(0x1d2a33), GREY = M(0x9a9da1);
  const b = (w, h, d, m, x, y, z, rx = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.rotation.x = rx; me.castShadow = true; g.add(me); return me; };
  // carrocería: parte baja, capó corto inclinado, caja alta y techo
  b(1.7, .6, 3.92, YEL, 0, .64, 0);
  b(1.64, .2, .86, YEL, 0, .97, 1.52, .2);
  b(1.68, .92, 3.05, YEL, 0, 1.38, -.47);
  b(1.6, .07, 2.9, YEL, 0, 1.87, -.5);
  for (const s of [-1, 1]) b(.06, .9, .45, YEL, s * .81, 1.36, 1.15, -.5);   // parantes del parabrisas
  b(1.56, .05, .95, GLASS, 0, 1.4, 1.22, 1.06);                               // parabrisas inclinado (abajo adelante, arriba atrás)
  // ventanillas: puerta delantera, puerta corrediza y ventanilla de atrás; luneta
  for (const s of [-1, 1]){
    for (const [z, l] of [[.62, .78], [-.25, .82], [-1.32, 1.05]]) b(.02, .52, l, GLASS, s * .85, 1.48, z);
    b(.02, .03, 3.4, BLK, s * .855, 1.18, -.2);                               // burlete
    b(.04, .14, 3.7, BLK, s * .86, .7, 0);                                    // moldura lateral negra
    b(.02, .62, .02, BLK, s * .852, 1.1, .2); b(.02, .62, .02, BLK, s * .852, 1.1, -.72);   // cortes de puertas
    b(.03, .02, .7, GREY, s * .852, 1.07, -.25);                              // riel de la puerta corrediza
    b(.14, .1, .18, BLK, s * .93, 1.25, 1.02);                                // espejos
    // logo de la Comuna en las puertas delanteras
    const lg = new THREE.Mesh(new THREE.CircleGeometry(.2, 28), new THREE.MeshLambertMaterial({ map: logoTex, polygonOffset: true, polygonOffsetFactor: -2 }));
    lg.position.set(s * .895, .99, .58); lg.rotation.y = s * Math.PI / 2; g.add(lg);   // en la puerta, arriba de la moldura negra
  }
  b(1.5, .6, .02, GLASS, 0, 1.5, -1.98);                                      // luneta
  // paragolpes, parrilla, faros y luces traseras
  b(1.76, .3, .28, BLK, 0, .46, 1.98); b(1.76, .3, .28, BLK, 0, .46, -1.98);
  b(.9, .16, .03, BLK, 0, .82, 1.97); { const r = b(.14, .14, .03, GREY, 0, .82, 1.99); r.rotation.z = Math.PI / 4; }
  for (const s of [-1, 1]){
    b(.36, .2, .04, M(0xfff6d0), s * .58, .86, 1.96); b(.1, .1, .04, M(0xf0a020), s * .8, .86, 1.95);
    b(.16, .48, .04, M(0xc0201a), s * .76, 1.15, -1.97);
  }
  b(.5, .12, .02, M(0xf4f4f2), 0, .5, 2.13); b(.5, .12, .02, M(0xf4f4f2), 0, .7, -1.99);   // patentes
  // ruedas con tazas grises y pasaruedas negros
  const wheels = [], fronts = [];
  for (const [x, z, front] of [[.78, 1.3, 1], [-.78, 1.3, 1], [.78, -1.3, 0], [-.78, -1.3, 0]]){
    b(.12, .42, .95, BLK, Math.sign(x) * .8, .5, z);
    const steer = new THREE.Group(); steer.position.set(x, .32, z); g.add(steer);
    const spin = new THREE.Group(); steer.add(spin);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .2, 16).rotateZ(Math.PI / 2), BLK); w.castShadow = true; spin.add(w);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .03, 12).rotateZ(Math.PI / 2), M(0xc8cbcf)); cap.position.x = Math.sign(x) * .1; spin.add(cap);
    const hub = new THREE.Mesh(new THREE.BoxGeometry(.04, .3, .05), GREY); hub.position.x = Math.sign(x) * .12; spin.add(hub);
    wheels.push(spin); if (front) fronts.push(steer);
  }
  // llamas del turbo
  const flames = [];
  for (const sx of [-.45, .45]){
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.15, .85, 10).translate(0, .42, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6fd0ff, transparent: true, opacity: .85 }));
    fl.position.set(sx, .36, -2.12); fl.visible = false; g.add(fl); flames.push(fl);
  }
  g.rotation.order = 'YXZ';
  scene.add(g);
  return { g, wheels, fronts, flames, bodyMat: YEL };
}
// ---- piezas comunes de los modelos: caja, ruedas (con tazas o llantas), llamas del turbo ----
function carKit(g){
  const M = c => lam({ color: c });
  const b = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); me.castShadow = true; g.add(me); return me; };
  const wheels = [], fronts = [];
  const addWheels = (W, rimCol, rimR, arches) => {
    const BLK = M(0x1b1c1e), RIM = M(rimCol);
    for (const [x, z, front] of [[W.x, W.zf, 1], [-W.x, W.zf, 1], [W.x, W.zr, 0], [-W.x, W.zr, 0]]){
      if (arches) b(.12, W.r * 1.3, W.r * 2.9, arches, Math.sign(x) * (W.x + .03), W.r * 1.15, z);
      const steer = new THREE.Group(); steer.position.set(x, W.r, z); g.add(steer);
      const spin = new THREE.Group(); steer.add(spin);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(W.r, W.r, W.w, 18).rotateZ(Math.PI / 2), BLK); w.castShadow = true; spin.add(w);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(W.r * rimR, W.r * rimR, .03, 14).rotateZ(Math.PI / 2), RIM); cap.position.x = Math.sign(x) * W.w / 2; spin.add(cap);
      for (let k = 0; k < 5; k++){ const s = new THREE.Mesh(new THREE.BoxGeometry(.03, W.r * rimR * 1.7, .06), RIM); s.position.x = Math.sign(x) * (W.w / 2 + .01); s.rotation.x = k * Math.PI / 5; spin.add(s); }   // rayos
      wheels.push(spin); if (front) fronts.push(steer);
    }
  };
  const addFlames = (xs, y, z, big = 1) => xs.map(sx => {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.15 * big, .85 * big, 10).translate(0, .42 * big, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6fd0ff, transparent: true, opacity: .85 }));
    fl.position.set(sx, y, z); fl.visible = false; g.add(fl); return fl; });
  return { M, b, wheels, fronts, addWheels, addFlames };
}

// Renault 12 (celeste pálido): sedán de tres cuerpos, cromados, faros rectangulares, parrilla con el rombo
function makeR12(){
  const g = new THREE.Group(), K = carKit(g), { M, b } = K;
  const BODY = M(0x9fb3cf), GLASS = M(0x223140), CHR = M(0xd3d6d9), BLK = M(0x1e1f21);
  b(1.64, .5, 4.3, BODY, 0, .62, 0);                              // cuerpo
  b(1.6, .08, 1.15, BODY, 0, .9, 1.55, .04);                      // capó largo
  b(1.6, .1, .95, BODY, 0, .9, -1.68, -.03);                      // baúl
  b(1.48, .48, 1.75, BODY, 0, 1.13, -.15);                        // habitáculo
  b(1.44, .05, 1.6, BODY, 0, 1.39, -.15);                         // techo
  b(1.4, .04, .62, GLASS, 0, 1.12, .9, .9); b(1.4, .04, .55, GLASS, 0, 1.1, -1.15, -.95);   // parabrisas y luneta inclinados
  for (const s of [-1, 1]){
    b(.02, .36, .72, GLASS, s * .75, 1.16, .3); b(.02, .36, .7, GLASS, s * .75, 1.16, -.55);   // ventanillas
    b(.03, .05, 4.1, CHR, s * .825, .72, 0);                      // moldura cromada
    b(.02, .52, .02, BLK, s * .822, .64, .05); b(.02, .1, .18, CHR, s * .835, .82, .25); b(.02, .1, .18, CHR, s * .835, .82, -.6);   // corte de puerta y manijas
    b(.12, .08, .14, CHR, s * .85, 1.0, .7);                      // espejos
  }
  b(1.7, .16, .2, CHR, 0, .44, 2.16); b(1.7, .16, .2, CHR, 0, .44, -2.16);   // paragolpes cromados
  b(1.3, .22, .04, BLK, 0, .7, 2.15); { const r = b(.16, .16, .03, CHR, 0, .72, 2.17); r.rotation.z = Math.PI / 4; }
  for (const s of [-1, 1]){ b(.34, .2, .05, M(0xfff6d0), s * .55, .72, 2.15); b(.12, .08, .04, M(0xf0a020), s * .66, .52, 2.17); b(.36, .18, .04, M(0xb8261c), s * .56, .72, -2.16); }
  b(.5, .12, .02, M(0xf4f4f2), 0, .44, 2.27); b(.5, .12, .02, M(0xf4f4f2), 0, .7, -2.16);
  K.addWheels({ x: .72, zf: 1.25, zr: -1.27, r: .3, w: .18 }, 0xd8dadd, .72, null);
  g.rotation.order = 'YXZ'; scene.add(g);
  return { g, wheels: K.wheels, fronts: K.fronts, flames: [], bodyMat: BODY };
}

// Toyota Supra MK4 (negro): coupé baja de trompa larga, alerón trasero grande, faros redondos y llantas de 5 rayos
function makeSupra(){
  const g = new THREE.Group(), K = carKit(g), { M, b } = K;
  const BODY = M(0x121315), GLASS = M(0x1c2a33), CHR = M(0xc7cacd), BLK = M(0x0b0b0c);
  b(1.8, .42, 4.4, BODY, 0, .5, 0);                               // cuerpo bajo
  b(1.74, .12, 1.5, BODY, 0, .74, 1.4, .1);                       // capó largo que baja hacia adelante
  b(1.7, .12, 1.0, BODY, 0, .76, -1.75, -.06);                    // cola
  b(1.5, .36, 1.6, BODY, 0, .9, -.25);                            // habitáculo
  b(1.42, .04, 1.2, BODY, 0, 1.1, -.35);                          // techo
  b(1.44, .04, .9, GLASS, 0, .95, .65, .55); b(1.36, .04, .95, GLASS, 0, .92, -1.15, -.45);   // parabrisas y luneta muy inclinados
  for (const s of [-1, 1]){
    b(.02, .26, 1.2, GLASS, s * .76, .93, -.3);                   // ventanilla
    b(.04, .2, .55, BLK, s * .9, .55, -.85);                      // toma de aire lateral
    b(.12, .08, .16, BODY, s * .82, .95, .3);                     // espejos
    b(.03, .28, .2, BODY, s * .7, 1.0, -2.05);                    // patas del alerón
  }
  b(1.75, .05, .32, BODY, 0, 1.16, -2.08, -.08);                  // alerón trasero
  b(1.84, .22, .22, BODY, 0, .34, 2.2); b(1.84, .22, .22, BODY, 0, .34, -2.2);   // paragolpes
  b(1.2, .14, .04, BLK, 0, .3, 2.31); b(.6, .1, .03, BLK, 0, .5, 2.28);           // tomas de aire de adelante
  for (const s of [-1, 1]){
    for (const dx of [0, .2]){ const f = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .04, 14).rotateX(Math.PI / 2), M(0xf4f2e6)); f.position.set(s * (.48 + dx), .62, 2.17); g.add(f); }   // faros redondos
    b(.12, .06, .04, M(0xf0a020), s * .72, .32, 2.31);
    b(.5, .12, .04, M(0xb8261c), s * .55, .66, -2.24);           // luces traseras largas
  }
  K.addWheels({ x: .8, zf: 1.4, zr: -1.32, r: .33, w: .26 }, 0xc9ccd0, .82, null);
  const flames = K.addFlames([-.35, .35], .3, -2.32, 1.35);       // turbo grande
  g.rotation.order = 'YXZ'; scene.add(g);
  return { g, wheels: K.wheels, fronts: K.fronts, flames, bodyMat: BODY };
}

// Ford Ranger 2018 Limited (gris oscuro): camioneta doble cabina, parrilla cromada grande, barras de techo, caja atrás, estribos y ruedas grandes
function makeRanger(){
  const g = new THREE.Group(), K = carKit(g), { M, b } = K;
  const BODY = M(0x4d5054), GLASS = M(0x1a242c), CHR = M(0xc9ccd0), BLK = M(0x1a1b1d);
  b(1.86, .62, 5.3, BODY, 0, .95, 0);                             // cuerpo
  b(1.82, .14, 1.2, BODY, 0, 1.3, 1.95, .06);                     // capó alto
  b(1.8, .66, 2.1, BODY, 0, 1.6, .25);                            // cabina doble
  b(1.7, .05, 1.8, BODY, 0, 1.95, .15);                           // techo
  b(1.6, .04, .75, GLASS, 0, 1.62, 1.35, .75);                    // parabrisas
  for (const s of [-1, 1]){
    b(.02, .45, .85, GLASS, s * .91, 1.67, .75); b(.02, .45, .8, GLASS, s * .91, 1.67, -.2);   // ventanillas
    b(.05, .05, 1.9, M(0x2a2c2f), s * .72, 2.03, .15);            // barras de techo
    b(.06, .36, 2.0, BODY, s * .9, 1.45, -1.55);                  // costados de la caja
    b(.32, .05, 1.9, CHR, s * .98, .42, .2);                      // estribos
    b(.16, .12, .2, CHR, s * .98, 1.6, 1.08);                     // espejos cromados
    b(.02, .04, .2, CHR, s * .912, 1.32, .55); b(.02, .04, .2, CHR, s * .912, 1.32, -.35);   // manijas
  }
  b(1.8, .08, 2.0, M(0x2a2b2e), 0, 1.27, -1.55);                  // piso de la caja
  b(1.86, .4, .06, BODY, 0, 1.45, -2.6);                          // portón trasero
  b(1.6, .5, .05, CHR, 0, 1.0, 2.66); for (let y = .82; y < 1.22; y += .1) b(1.55, .03, .03, BLK, 0, y, 2.69);   // parrilla cromada
  { const ov = new THREE.Mesh(new THREE.CircleGeometry(.12, 18), M(0x1d4f9b)); ov.scale.set(1.6, 1, 1); ov.position.set(0, 1.04, 2.71); g.add(ov); }   // óvalo de Ford
  for (const s of [-1, 1]){ b(.42, .18, .05, M(0xf4f2e6), s * .68, 1.12, 2.655); b(.14, .32, .05, M(0xb8261c), s * .85, 1.25, -2.655); }
  b(1.9, .28, .25, M(0x2e3033), 0, .58, 2.7); b(1.9, .22, .2, CHR, 0, .6, -2.68);   // paragolpes
  b(.5, .12, .02, M(0xf4f4f2), 0, .62, 2.84); b(.5, .12, .02, M(0xf4f4f2), 0, 1.15, -2.67);
  { // snorkel (tubo de respiración del motor) del lado del acompañante: sale del guardabarros, sube por el parante y toma aire arriba del techo mirando adelante
    const SN = M(0x141516);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .46, 10), SN); p1.position.set(-.97, 1.2, 1.3); g.add(p1);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(.062, .062, .98, 10), SN); p2.position.set(-.96, 1.8, 1.12); p2.rotation.x = -.38; g.add(p2);
    const el = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), SN); el.position.set(-.96, 2.25, .94); g.add(el);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.095, .075, .26, 10), SN); cap.rotation.x = Math.PI / 2; cap.position.set(-.96, 2.27, 1.04); g.add(cap);
    b(.16, .05, .1, SN, -.96, 2.27, 1.18); b(.05, .08, .14, BLK, -.93, 1.55, 1.24); b(.05, .08, .14, BLK, -.93, 1.95, 1.08);   // rejilla y abrazaderas
  }
  K.addWheels({ x: .82, zf: 1.65, zr: -1.55, r: .4, w: .28 }, 0xbfc3c7, .7, BLK);
  const flames = K.addFlames([.55], .45, -2.75, .8);              // un solo escape (turbo diésel)
  g.rotation.order = 'YXZ'; scene.add(g);
  return { g, wheels: K.wheels, fronts: K.fronts, flames, bodyMat: BODY };
}

const motos = createMotos({ THREE, CANNON, lam, scene, mapRoads, inTownBox, senderoY });   // las tres motos del taller de Mario
const f1 = createF1({ THREE, lam, scene });   // los tres Fórmula 1 (solo en carreras o sacados por un admin)
// ---- Autos disponibles: cada uno con su peso, motor, agarre, suspensión, centro de gravedad y algo que lo distingue ----
// shapes: cajas de la carrocería [medio ancho, medio alto, medio largo, x, y, z] respecto del centro de masa (chY metros sobre el piso).
// conn: altura de las ruedas respecto del centro de masa, calculada para que en reposo la rueda apoye justo en el piso.
const CAR_DEFS = {
  // la más básica: sin turbo, 125 km/h, tracción delantera; ágil pero con balanceo
  kangoo: { name: 'Renault Kangoo de la Comuna', icon: '🚙', desc: 'La más básica: sin turbo, 125 km/h, tracción delantera; ágil pero con balanceo.', make: makeKangoo, color: 0xf2c40f, mass: 1150, chY: .72, conn: -.145, wheelR: .32, wx: .78, wzf: 1.3, wzr: -1.3,
    stiff: 40, rest: .32, relax: 2.7, comp: 4.5, travel: .3, shapes: [[.85, .3, 1.98, 0, -.1, 0], [.83, .46, 1.5, 0, .66, -.45]],
    engine: 6400, vmax: 35, turbo: null, drive: 'fwd', gripF: 1.92, gripR: 1.82, hand: .64, brakeK: 1.02, roll: .16, rollFast: .11, rollFrom: 100, steer: .60, dmg: 1, len: 4, light: [.85, 2.15], flipK: 1.15 },
  // viejito: suspensión juguetona y cola suelta para derrapar fácil; sin turbo, 148 km/h; la chapa se abolla más
  r12: { name: 'Renault 12', icon: '🚘', desc: 'El viejito: suspensión juguetona y cola suelta que derrapa fácil; sin turbo, 148 km/h; se abolla más.', make: makeR12, color: 0x9fb3cf, mass: 950, chY: .62, conn: -.112, wheelR: .3, wx: .72, wzf: 1.25, wzr: -1.27,
    stiff: 24, rest: .32, relax: 1.65, comp: 2.5, travel: .34, shapes: [[.82, .25, 2.15, 0, 0, 0], [.74, .24, .95, 0, .51, -.15]],
    engine: 4950, vmax: 41, turbo: null, drive: 'fwd', gripF: 1.85, gripR: 1.42, hand: .52, brakeK: .96, roll: .18, rollFast: .11, rollFrom: 105, steer: .62, dmg: 1.15, len: 4.4, light: [.72, 2.2], flipK: 1.05 },
  // la más rápida: tracción trasera, turbo grande (215 km/h, 265 con turbo), rápida y nerviosa si acelerás doblando
  supra: { name: 'Toyota Supra MK4', icon: '🏎️', desc: 'La más rápida: tracción trasera, turbo grande (215 km/h, 265 con turbo), rápida y nerviosa al límite.', make: makeSupra, color: 0x121315, mass: 1850, chY: .5, conn: .035, wheelR: .33, wx: .8, wzf: 1.4, wzr: -1.32,
    stiff: 74, rest: .25, relax: 4.1, comp: 6.3, travel: .20, shapes: [[.9, .18, 2.22, 0, .04, 0], [.75, .18, .9, 0, .4, -.25]],
    engine: 15200, vmax: 60, turbo: { vmax: 74, k: 1.62 }, drive: 'rwd', gripF: 2.38, gripR: 2.12, hand: .58, brakeK: 1.12, downforce: .0030, roll: .045, rollFast: .035, rollFrom: 195, steer: .56, dmg: 1, len: 4.6, light: [.62, 2.25], flipK: 1.35 },
  // la tanque: 4x4, pesada, ruedas grandes y suspensión alta (cordones y rampas sin drama); turbo diésel; los choques la dañan menos
  ranger: { name: 'Ford Ranger 2018', icon: '🛻', desc: 'La tanque: 4x4, pesada, ruedas grandes y suspensión alta; turbo diésel; los choques la dañan menos. Con snorkel: cruza el arroyo.', snorkel: true, make: makeRanger, color: 0x4d5054, mass: 2100, chY: .95, conn: -.182, wheelR: .4, wx: .82, wzf: 1.65, wzr: -1.55,
    stiff: 32, rest: .45, relax: 2.6, comp: 4.4, travel: .4, shapes: [[.93, .31, 2.65, 0, 0, 0], [.9, .33, 1.05, 0, .65, .25], [.06, .2, 1.0, .87, .5, -1.55], [.06, .2, 1.0, -.87, .5, -1.55], [.9, .2, .05, 0, .5, -2.6]],
    engine: 11100, vmax: 49, turbo: { vmax: 57, k: 1.36 }, drive: 'awd', gripF: 2.15, gripR: 2.02, hand: .68, brakeK: 1.10, downforce: .0008, roll: .115, rollFast: .085, rollFrom: 125, steer: .56, dmg: .55, len: 5.4, light: [1.12, 2.7], flipK: 2.2 },
  ...motos.DEFS,
  ...f1.DEFS
};
const cars = [];
let cur = null, car = null, CAR = null, chassis = null, vehicle = null;   // el auto actual (el que manejás o el último que manejaste)
// Faros delanteros (se encienden solos al atardecer y de noche); van en el auto actual
const carHeadlight = new THREE.SpotLight(0xfff1cc, 0, 48, Math.PI / 4.2, 0.45, 1.4);
const carNameEl = document.getElementById('carname'), nitroRowEl = document.getElementById('nitroRow');
function setCurrent(c){
  cur = c; car = c.state; CAR = c.model; chassis = c.chassis; vehicle = c.vehicle;
  c.model.g.add(carHeadlight, carHeadlight.target);
  carHeadlight.position.set(0, c.def.light[0], c.def.light[1]); carHeadlight.target.position.set(0, .2, c.def.light[1] + 14);
  if (carNameEl) carNameEl.textContent = c.def.name;
  if (nitroRowEl) nitroRowEl.style.display = (c.def.turbo || c.gameTurbo || c.customTurbo) ? '' : 'none';   // el turbo es solo de los autos más piola o instalado en taller
}
let driving = false, flying = false, riding = null;
let ruanos = null;   // "Los Ruanos Custom", el taller de la Shell (ruanos_custom.js)
const uiOpen = () => !!(creador?.isOpen || ruanos?.isOpen);   // menús que ocupan la pantalla
let creador = null;   // creador de carreras, en el mostrador de la Comuna (creador_carreras.js)
let races = null, raceLock = false, inv = null;   // carreras online (races.js) e inventario/lanzacohetes (inventory.js)
let juegos = null, social = null, caceria = null;   // caceria: "El Pombero sos vos" (caceria.js)   // minijuegos (juegos.js) y plaza: gestos, mate, truco y cartel (social.js)
let footMult = 1, footLock = false, dmgMult = 1, sitting = false, pushMult = 1;
let footCfg = null, hideMe = false, camMax = null, specFn = null, camOver = null;
const hidLayers = new Map();   // objetos escondidos por la repetición de las carreras → su máscara de capas original   // camMax: tope de la cámara (Cacería) · specFn: () => {x,y,z} para mirar a otro (espectador)   // la Cacería: velocidades propias a pie (el Pombero) y esconder tu personaje (Pombero, escondido)   // los minijuegos cambian la velocidad a pie, congelan al que cuenta y hacen los choques más dañinos
let pen = null;   // penales en las canchas (penales.js)
let share = null;   // autos de todos: pedirlos, asientos y limpieza (autos_compartidos.js)
let protT = 0;      // segundos sin recibir daño de otros (al entrar a la sala y al levantarte)
// reglas de la sala: las cambia un admin y las reciben todos (v = versión: gana la más nueva). La armería arranca siempre cerrada.
const RULES = { v: 0, arm: 0, pvp: 1 };
const gameTag = () => juegos?.tag || pen?.tag || '';   // partida que estoy jugando (los que no están en ella no me chocan ni me pegan)
const safeFromOthers = () => !RULES.pvp || protT > 0 || !!gameTag() || !!social?.busy;
let paintOpen = false, openPaintMenu = () => {}, closePaintMenu = () => {};
const PAINT_SAVED = (() => { try { return JSON.parse(localStorage.getItem('peyrano-paints') || '{}'); } catch (e) { return {}; } })();
function savePaints(){ try { localStorage.setItem('peyrano-paints', JSON.stringify(PAINT_SAVED)); } catch (e) {} }
// círculos de choque del personaje contra todos los autos
// (los autos fantasma de una carrera se atraviesan; también cuentan los autos estacionados de los otros jugadores)
let remoteParkedCircles = () => [];
const carCircles = () => cars.filter(c => !c.raceGhost).flatMap(c => { const s = c.state, o = c.def.len * .33, r = c.def.bike ? .68 : 1.3; return [-o, 0, o].map(k => ({ x: s.x + Math.sin(s.h) * k, z: s.z + Math.cos(s.h) * k, y: s.y + .05, r })); }).concat(remoteParkedCircles(), bayCircles());
// golpe fuerte en moto: el conductor sale volando y la moto queda tirada (el acompañante lo ve tirado y se cae también)
function fallOff(imp){
  const c = cur, vx = car.vx, vz = car.vz;
  c.state.down = true; c.state.fell = true;   // fell: se cayó por un choque (las carreras te devuelven a la moto)
  exitCar(true);
  triggerRagdoll(vx * .7, 3.4 + Math.min(4, imp * .18), vz * .7, 9);
  hurtPlayer(Math.min(60, (imp - 5) * 3));
  mp.sendStateNow();
}
function exitCar(thrown = false){
  cur.lastUse = performance.now();
  closePaintMenu(false);
  driving = false; P.g.visible = true; car.turbo = false;
  for (const f of CAR.flames) f.visible = false;
  const side = cur.def.wx + (cur.def.bike ? .75 : 1.4);
  const bailSpd = Math.hypot(car.vx, car.vz);
  const ex = car.x + Math.cos(car.h) * side, ez = car.z - Math.sin(car.h) * side;
  pos.set(ex, Math.max(groundY(ex, ez, car.y), car.y), ez);
  vel.set(car.vx * .55, car.vz * .55);
  if (Math.abs(car.speed) > 8){ vy = 2.6; onGround = false; }
  facing = car.h; collide();
  audio.setHorn(false);
  if (!cur.def.bike) audio.playDoor(false);
  else if (bailSpd > 6) car.down = true;   // te tiraste con la moto andando: queda tirada
  if (!thrown && bailSpd > 13.5) triggerRagdoll(car.vx * .85 + Math.cos(car.h) * 2.5, 3.2, car.vz * .85 - Math.sin(car.h) * 2.5, 8);
}
function exitHeli(silent = false){
  closePaintMenu(false);
  flying = false; P.g.visible = true;
  const ex = heli.x + Math.cos(heli.h) * 2.6, ez = heli.z - Math.sin(heli.h) * 2.6;
  pos.set(ex, Math.max(groundY(ex, ez, heli.y), heli.y), ez);
  vel.set((heli.vx || 0) * .45, (heli.vz || 0) * .45);
  vy = Math.max(-2, Math.min(2, (heli.vy || 0) * .4));
  if (pos.y > groundY(pos.x, pos.z, pos.y) + .25) onGround = false;
  facing = heli.h; collide();
  if (!silent) audio.playDoor(false);
}
// sentarse de acompañante en un vehículo de la sala (seat 1 a 3); si ya estaba arriba, es un cambio de asiento
function enterPassenger(v, seat){
  const was = riding?.uid === v.uid || (driving && cur.uid === v.uid) || (flying && v.heli);
  if (driving){ driving = false; cur.lastUse = performance.now(); car.turbo = false; for (const f of CAR.flames) f.visible = false; audio.setHorn(false); closePaintMenu(false); }
  flying = false;
  riding = { uid: v.uid, seat, mode: v.key === 'heli' ? 'heli' : 'car', carKey: v.key === 'heli' ? '' : v.key, label: share.label(v.key), lostT: 0, v };
  prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false; P.g.visible = false; vel.set(0, 0); vy = 0;
  riding.bike = CAR_DEFS[v.key]?.bike ? CAR_DEFS[v.key] : null;
  if (!riding.bike || dist > 1.35) dist = Math.max(dist, v.key === 'heli' ? 13.5 : riding.bike ? 5.5 : 8.5);
  if (!riding.bike) audio.playDoor(true);
  if (!was) mp.broadcastRide(v.uid, true);
  mp.sendStateNow();
}
function exitPassenger(silent = false){
  if (!riding) return;
  const hp = share.find(riding.uid), uid = riding.uid, seat = riding.seat, bike = !!riding.bike;
  riding = null; P.g.visible = true;
  let bailVx = 0, bailVz = 0, bailSpd = 0;
  if (hp){
    const [ex, ez] = share.door(hp, seat, bike ? .75 : 1.4);   // por la puerta de su asiento
    pos.set(ex, Math.max(groundY(ex, ez, hp.pos.y), hp.pos.y), ez);
    bailVx = hp.vx || 0; bailVz = hp.vz || 0; bailSpd = Math.hypot(bailVx, bailVz);
    vel.set(bailVx * .5, bailVz * .5);
    if (Math.abs(hp.speed || 0) > 8){ vy = 2.4; onGround = false; }
    if (pos.y > groundY(pos.x, pos.z, pos.y) + .25) onGround = false;
    facing = hp.h;
  } else {
    vel.set(0, 0); vy = 0;
  }
  collide();
  if (!silent){
    if (!bike) audio.playDoor(false);
    mp.broadcastRide(uid, false);
    if (bailSpd > 13.5) triggerRagdoll(bailVx * .85, 3.0, bailVz * .85, 8);
  }
}
function enterCar(c){ setCurrent(c); c.lastUse = performance.now(); driving = true; prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false; P.g.visible = false; c.state.down = false; c.state.fell = false; if (!c.def.bike) { dist = Math.max(dist, c.def.len > 5 ? 9 : 8); audio.playDoor(true); } else dist = Math.max(dist, 5.5); }
function enterHeli(){ flying = true; prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false; P.g.visible = false; dist = Math.max(dist, 13.5); audio.playDoor(true); }
// saca un auto mío del mundo (se lo llevó otro, se recicló o se limpió)
function removeCar(c){
  const i = cars.indexOf(c); if (i < 0) return;
  if (c === cur){
    if (driving) exitCar();
    closePaintMenu(false); audio.setHorn(false); carHeadlight.intensity = 0;
    carHeadlight.parent?.remove(carHeadlight, carHeadlight.target);
  }
  try { c.vehicle.removeFromWorld(world); } catch (e) {}
  if (world.bodies.includes(c.chassis)) world.removeBody(c.chassis);
  lod.remove(c.model.g);
  scene.remove(c.model.g);
  cars.splice(i, 1);
  if (c === cur){ if (cars.length) setCurrent(cars[cars.length - 1]); else cur = car = CAR = chassis = vehicle = null; }
}
function toggleVehicle(){
  if (rag.active) return;
  if (riding){ exitPassenger(); return; }
  if (driving){ exitCar(); return; }
  if (flying){ exitHeli(); return; }
  const v = share.near(pos), nb = nearBay();
  if (nb?.moto && (!v || nb.dist < v.dist)) spawnFromBay(nb);
  else if (v) share.pressE(v);   // online abre el menú de asientos; solo, te sienta al volante
  else if (nb) spawnFromBay(nb);
}
// marcas de derrape en el piso
const SKID_N = 900;
const skid = new THREE.InstancedMesh(new THREE.PlaneGeometry(.24, 1).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color: 0x161616, transparent: true, opacity: .5, depthWrite: false }), SKID_N);
{ const d = new THREE.Object3D(); d.scale.set(0, 0, 0); d.updateMatrix(); for (let i = 0; i < SKID_N; i++) skid.setMatrixAt(i, d.matrix); }
skid.frustumCulled = false; scene.add(skid);
let skidI = 0; const skidD = new THREE.Object3D();
function addSkid(x, y, z, ang, len){
  skidD.position.set(x, y + .02, z); skidD.rotation.set(0, ang, 0); skidD.scale.set(1, 1, len); skidD.updateMatrix();
  skid.setMatrixAt(skidI, skidD.matrix); skidI = (skidI + 1) % SKID_N; skid.instanceMatrix.needsUpdate = true;
}
const nearPump = () => cur ? PUMPS.some(p => Math.hypot(car.x - p[0], car.z - p[1]) < 6.5) : false;

/* =========================================================
   Física real del auto (motor de física cannon-es)
   El auto es un cuerpo rígido de ~1.150 kg con su caja (hitbox), centro de gravedad alto (es una utilitaria)
   y 4 ruedas con suspensión. Los choques, los cordones, los saltos y los vuelcos salen solos de la simulación.
   ========================================================= */
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
world.broadphase = new CANNON.SAPBroadphase(world);
world.solver.iterations = 12;
const matGround = new CANNON.Material('suelo'), matChassis = new CANNON.Material('chasis');
const cmBody = new CANNON.ContactMaterial(matGround, matChassis, { friction: .06, restitution: .05 });   // la chapa contra el piso: resbala (volcado sigue de largo, derrapando)
world.addContactMaterial(cmBody);
const cmCars = new CANNON.ContactMaterial(matChassis, matChassis, { friction: .18, restitution: .32 });
world.addContactMaterial(cmCars);   // choques entre vehículos (locales y de otros jugadores)
const matRamp = new CANNON.Material('rampa');
world.addContactMaterial(new CANNON.ContactMaterial(matRamp, matChassis, { friction: .02, restitution: 0 }));   // si la trompa roza la rampa al subir, resbala en vez de frenar
// piso general (calles a ROAD_Y)
const PLANE = new CANNON.Body({ mass: 0, material: matGround, collisionFilterGroup: 2 }); PLANE.addShape(new CANNON.Plane()); PLANE.quaternion.setFromEuler(-Math.PI / 2, 0, 0); PLANE.position.set(0, ROAD_Y, 0); PLANE.kind = 'piso'; world.addBody(PLANE);   // grupo 2: los autos que bajan al arroyo lo ignoran (usan el relieve del cauce)

// Rampas para saltar: lomas de tierra con pendiente en los cuatro lados (sólidos convexos: sin caras contra las que trabarse).
// Perfil a lo largo del +z local: sube en L metros hasta H, sigue plano T metros y baja en B; a los costados, desde el ancho W, baja en S.
const RAMPS = [
  { x: 112, z: -702, ry: Math.PI, L: 8, T: .6, B: 5, W: 5, S: 4.5, H: 2.2 },        // rampa grande
  { x: 128, z: -702, ry: Math.PI, L: 6, T: .4, B: 3.5, W: 4, S: 3, H: 1.1 },        // rampa chica (se cae en el campo, sin loma enfrente)
  { x: -332.67, z: 79.39, ry: 2.8175, L: 9, T: 2.5, B: 8, W: 7, S: 6, H: 3.2, piedra: true },   // montaña de piedras del descampado (frente al Semillero, parque_estacion.js)
  // Lomas de la cava: montones de tierra de una excavación en el campo al este del camino de tierra (Av. 9 de Julio),
  // en fila para encadenar saltos de sur a norte (o al revés); sin borde pintado, con pasto ralo arriba
  { x: 516, z: -238, ry: 0, L: 7, T: 1.5, B: 6, W: 6, S: 4, H: 1.7, tierra: true },
  { x: 516, z: -178, ry: 0, L: 10, T: 1.2, B: 8, W: 7, S: 5, H: 2.8, tierra: true },
  { x: 516, z: -112, ry: 0, L: 6, T: 2, B: 6, W: 6, S: 4, H: 1.3, tierra: true },
  // Lomadas del norte: tres lomas bajas seguidas al costado del último camino de tierra (para ir dando saltitos hacia el este)
  { x: -160, z: 668, ry: Math.PI / 2, L: 6, T: .8, B: 5, W: 6, S: 4, H: 1.2, tierra: true },
  { x: -118, z: 668, ry: Math.PI / 2, L: 8, T: .8, B: 6, W: 6, S: 4, H: 2.0, tierra: true },
  { x: -70, z: 668, ry: Math.PI / 2, L: 9, T: 1, B: 9, W: 6, S: 4, H: 2.6, tierra: true },
];
// Lomos de burro suaves (físicos + visuales sobre asfalto, ancho completo de calzada)
const SPEED_BUMPS = [
  { x: -.35, z: -644.9, ry: Math.PI, L: .95, T: .3, B: .95, W: 7.4, S: .3, H: .13 },    // Acceso a Peyrano junto a Iriondo (-4.8, -646)
  { x: -97.5, z: -294.5, ry: Math.PI, L: .95, T: .4, B: .95, W: 8.4, S: .3, H: .13 },   // Córdoba frente a Escuela N° 186 (de cordón a cordón)
  { x: 97.5, z: -300.4, ry: Math.PI, L: .95, T: .4, B: .95, W: 8.4, S: .3, H: .13 },    // Entre Ríos frente al Agua Potable (Entre Ríos 978)
];
const rampLocal = (r, x, z) => { const dx = x - r.x, dz = z - r.z, s = Math.sin(r.ry), c = Math.cos(r.ry); return [dx * s + dz * c, dx * c - dz * s]; };
function rampH(r, u, v){
  const fu = u <= 0 ? 0 : u < r.L ? u / r.L : u <= r.L + r.T ? 1 : u < r.L + r.T + r.B ? 1 - (u - r.L - r.T) / r.B : 0;
  const av = Math.abs(v), fv = av <= r.W / 2 ? 1 : av < r.W / 2 + r.S ? 1 - (av - r.W / 2) / r.S : 0;
  return r.H * Math.min(fu, fv);
}
function rampY(x, z){
  let y = -1e9;   // sin rampa no limita (antes -1 hacía de piso invisible y no dejaba bajar al cauce del arroyo)
  for (const r of RAMPS){ const [u, v] = rampLocal(r, x, z); const h = rampH(r, u, v); if (h > 0) y = Math.max(y, (r.y0 || 0) + h); }
  if (!bumpsOff) for (const r of SPEED_BUMPS){ const [u, v] = rampLocal(r, x, z); const h = rampH(r, u, v); if (h > 0) y = Math.max(y, (r.y0 || 0) + ROAD_Y + h); }
  return y;
}
for (const r of RAMPS){
  r.y0 = ruralReliefY(r.x, r.z);
  const U = r.L + r.T + r.B, Bw = r.W / 2 + r.S, w = r.W / 2, LT = r.L + r.T;
  const V = [[-Bw, 0, 0], [Bw, 0, 0], [Bw, 0, U], [-Bw, 0, U], [-w, r.H, r.L], [w, r.H, r.L], [w, r.H, LT], [-w, r.H, LT]];
  const F = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [0, 3, 7, 4]];   // caras con la normal hacia afuera
  const body = new CANNON.Body({ mass: 0, material: matRamp });
  body.addShape(new CANNON.ConvexPolyhedron({ vertices: V.map(p => new CANNON.Vec3(...p)), faces: F }));
  body.position.set(r.x, r.y0, r.z); body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), r.ry); body.kind = 'rampa'; world.addBody(body);
  // malla visible con la misma forma
  const pos = [], cols = [];
  F.forEach((f, fi) => { if (fi === 0) return; const k = fi === 1 ? 1 : fi < 4 ? .85 : .72;
    for (const t of [[f[0], f[1], f[2]], [f[0], f[2], f[3]]]) for (const i of t){ pos.push(...V[i]); if (r.piedra) cols.push(.36 * k, .345 * k, .32 * k); else if (r.tierra) cols.push(...(fi === 1 ? [.4 * k, .44 * k, .22 * k] : [.45 * k, .33 * k, .2 * k])); else cols.push(.3 * k, .19 * k, .1 * k); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, lam({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true;
  const g = group(r.x, r.z, r.ry); g.position.y = r.y0; g.add(m);
  if (!r.piedra && !r.tierra) for (let k = 0; k < 10; k++) bx(g, -w + (k + .5) * r.W / 10, r.H, r.L + .05, r.W / 10, .05, .3, k % 2 ? '#f2c21b' : '#1e1e1e');   // borde de salto pintado
  const ex = Math.max(U, 2 * Bw) / 2 + 1; mapRects.push([r.x - ex, r.z - ex, r.x + ex, r.z + ex, '#8a6a48']);
}
// en las carreras no hay lomas de burro (se sacan la física y el dibujo, y vuelven al terminar)
let bumpsOff = false;
function setBumps(on){
  const off = !on; if (off === bumpsOff) return; bumpsOff = off;
  for (const r of SPEED_BUMPS){ if (r.body){ if (off) world.removeBody(r.body); else if (!world.bodies.includes(r.body)) world.addBody(r.body); } if (r.g) r.g.visible = on; }
}
for (const r of SPEED_BUMPS){
  r.y0 = ruralReliefY(r.x, r.z);
  const U = r.L + r.T + r.B, Bw = r.W / 2 + r.S, w = r.W / 2, LT = r.L + r.T;
  const V = [[-Bw, 0, 0], [Bw, 0, 0], [Bw, 0, U], [-Bw, 0, U], [-w, r.H, r.L], [w, r.H, r.L], [w, r.H, LT], [-w, r.H, LT]];
  const F = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [0, 3, 7, 4]];
  const body = new CANNON.Body({ mass: 0, material: matRamp });
  body.addShape(new CANNON.ConvexPolyhedron({ vertices: V.map(p => new CANNON.Vec3(...p)), faces: F }));
  body.position.set(r.x, r.y0 + ROAD_Y, r.z); body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), r.ry); body.kind = 'rampa'; world.addBody(body); r.body = body;
  const pos = [], cols = [];
  F.forEach((f, fi) => { if (fi === 0) return; const k = fi === 1 ? .34 : fi < 4 ? .29 : .24;
    for (const t of [[f[0], f[1], f[2]], [f[0], f[2], f[3]]]) for (const i of t){ pos.push(...V[i]); cols.push(k, k + .005, k + .015); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, lam({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.receiveShadow = true;
  const g = group(r.x, r.z, r.ry); g.position.y = r.y0; m.position.y = ROAD_Y; g.add(m); r.g = g;
  // franjas amarillas y negras pintadas sobre toda la cresta y rampas del lomo de burro
  const stripes = 10, sw = r.W / stripes;
  const angUp = Math.atan2(r.H, r.L), lenUp = Math.hypot(r.L, r.H);
  const angDn = Math.atan2(r.H, r.B), lenDn = Math.hypot(r.B, r.H);
  for (let k = 0; k < stripes; k++){
    if (k % 2 !== 0) continue;
    const sx = -w + (k + .5) * sw;
    bx(g, sx, ROAD_Y + r.H + .004, r.L + r.T / 2, sw * .86, .012, r.T + .04, '#f0c422');
    const up = new THREE.Mesh(new THREE.BoxGeometry(sw * .86, .010, lenUp * .85), lam({ color: 0xf0c422 }));
    up.position.set(sx, ROAD_Y + r.H * .54 + .004, r.L * .54); up.rotation.x = -angUp; g.add(up);
    const dn = new THREE.Mesh(new THREE.BoxGeometry(sw * .86, .010, lenDn * .85), lam({ color: 0xf0c422 }));
    dn.position.set(sx, ROAD_Y + r.H * .54 + .004, r.L + r.T + r.B * .46); dn.rotation.x = angDn; g.add(dn);
  }
}
mapLabels.push([118, -718, 'Rampas']);
mapLabels.push([516, -175, 'Lomas de la cava'], [-115, 668, 'Lomadas']);

// Objetos sólidos del pueblo: se cargan al motor de física solo los que están cerca del auto (paredes, árboles, postes,
// bolas de la avenida, veredas, cordones, canteros y escalones), y se sacan cuando el auto se aleja
const statics = new Map();
const Y_AXIS = new CANNON.Vec3(0, 1, 0);
function staticBody(b, top, kind){
  const [cx, cz] = centerOf(b), by = ruralReliefY(cx, cz);
  const bot = kind === 'pared' ? (by - 1.5) : (by - .25);
  const topY = by + Math.max(.04, top) + (kind === 'pared' ? .5 : 0);
  const h = (topY - bot) / 2, cy = (topY + bot) / 2;
  const body = new CANNON.Body({ mass: 0, material: matGround });
  if (b.obb){ body.addShape(new CANNON.Box(new CANNON.Vec3(b.hx, h, b.hz))); body.position.set(b.cx, cy, b.cz); body.quaternion.setFromAxisAngle(Y_AXIS, Math.atan2(b.s, b.c)); }
  else { body.addShape(new CANNON.Box(new CANNON.Vec3((b.x1 - b.x0) / 2, h, (b.z1 - b.z0) / 2))); body.position.set(cx, cy, cz); }
  body.kind = kind; world.addBody(body); return body;
}
const centerOf = b => b.obb ? [b.cx, b.cz] : [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
const radiusOf = b => b.obb ? Math.hypot(b.hx, b.hz) : Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
let streamT = 0;
function streamStatics(x, z, force = false, x2 = null, z2 = null){
  if (!force && (streamT -= 1) > 0) return; streamT = 6;
  const focuses = [[x, z, 55]];
  if (x2 !== null && z2 !== null && Math.hypot(x2 - x, z2 - z) > 12) focuses.push([x2, z2, 16]);
  const seen = new Set();
  for (const [fx, fz, R] of focuses){
    const n = Math.ceil(R / CELL), ci = Math.floor(fx / CELL), cj = Math.floor(fz / CELL);
    for (const [H, kind] of [[hash, 'pared'], [walkHash, 'vereda']]){
      for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++){
        const l = H.get(hk(i, j)); if (!l) continue;
        for (const b of l){
          if (seen.has(b)) continue; seen.add(b);
          const [bx0, bz0] = centerOf(b); if (Math.hypot(bx0 - fx, bz0 - fz) - radiusOf(b) > R) continue;
          if (statics.has(b) || b.off) continue;
          if (kind === 'vereda'){
            if (b.topY <= ROAD_Y + .02 || b.topY > 1.5) continue;
            // En pendientes, una vereda rígida horizontal > 12 m sobresale en el extremo bajo: solo crear caja física para escalones/tarimas chicas
            const span = b.obb ? Math.max(b.hx * 2, b.hz * 2) : Math.max(b.x1 - b.x0, b.z1 - b.z0);
            if (b.topY <= .16 && span > 12) continue;
            statics.set(b, staticBody(b, b.topY, 'vereda'));
          }
          else statics.set(b, staticBody(b, b.maxY || 7.5, 'pared'));
        }
      }
    }
  }
  for (const [b, body] of statics){
    const [bx0, bz0] = centerOf(b), rad = radiusOf(b);
    const keep = focuses.some(([fx, fz, R]) => Math.hypot(bx0 - fx, bz0 - fz) - rad <= R + 25);
    if (!keep){ world.removeBody(body); statics.delete(b); }
  }
}

// paredes de la pista del Gran Prix: solo durante la carrera, y se cargan las que están cerca del auto
let raceWalls = null, raceWallT = 0;
const raceWallOn = new Map();
function setRaceWalls(list){ for (const b of raceWallOn.values()) world.removeBody(b); raceWallOn.clear(); raceWalls = list || null; raceWallT = 0; }
function streamRaceWalls(x, z){
  if (!raceWalls || (raceWallT -= 1) > 0) return; raceWallT = 4;
  for (const w of raceWalls){
    const d = Math.hypot(w.x - x, w.z - z), on = raceWallOn.get(w);
    if (d < 48 && !on){ const b = new CANNON.Body({ mass: 0, material: matGround }); b.addShape(new CANNON.Box(new CANNON.Vec3(w.hl, 1.5, .3))); b.position.set(w.x, w.y + .3, w.z); b.quaternion.setFromAxisAngle(Y_AXIS, w.a); b.kind = 'pared'; world.addBody(b); raceWallOn.set(w, b); }
    else if (d > 64 && on){ world.removeBody(on); raceWallOn.delete(w); }
  }
}

// ---- Relieve físico dinámico (Heightfield de 72 m) para autos, helicóptero, ragdoll, huellas del Monte y Arroyo del Medio ----
// Mantiene parches mínimos no redundantes alrededor de los vehículos activos y el ragdoll: si varios autos están juntos
// (playón de la Shell, grilla de largada) comparten el mismo parche. Todos ignoran PLANE (grupo 2) y usan el relieve real.
// Piletas: el relieve baja hasta el fondo y los costados son rampas (~27°) que arrancan justo
// en el borde de la vereda: los vehículos se caen al agua y el que todavía anda puede salir.
const poolAt = (x, z) => { for (const p of swimPools || []) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p; return null; };
for (const p of swimPools || []){
  const E = .15, x0 = p.x0 - E, x1 = p.x1 + E, z0 = p.z0 - E, z1 = p.z1 + E, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, T = .25;
  const add = (sx, sy, sz, x, y, z, ax, a) => { const b = new CANNON.Body({ mass: 0, material: matGround }); b.addShape(new CANNON.Box(new CANNON.Vec3(sx, sy, sz))); b.position.set(x, y, z); if (ax) b.quaternion.setFromAxisAngle(ax, a); b.kind = 'piso'; world.addBody(b); };
  add(hx, T, hz, cx, p.floorY - T, cz);
  const top = p.waterY + .15, H = top - p.floorY, A = Math.atan(.5), L = H / Math.sin(A) / 2 + .1, run = Math.cos(A) * L, drop = Math.sin(A) * L, ox = Math.sin(A) * T, oy = Math.cos(A) * T;
  const X = new CANNON.Vec3(1, 0, 0), Z = new CANNON.Vec3(0, 0, 1);
  for (const s of [-1, 1]){   // s = de qué lado está el borde; la cara de arriba de la caja va del borde al fondo
    add(L, T, hz, cx + s * (hx - run + ox), top - drop - oy, cz, Z, s * A);
    add(hx, T, L, cx, top - drop - oy, cz + s * (hz - run + ox), X, -s * A);
  }
}
const HF_SIZE = 72, HF_ES = 1.5, HF_N = Math.round(HF_SIZE / HF_ES) + 1;
const _wfwd = new CANNON.Vec3();
const terrainPatches = [];   // [{ hf, x, z, used }]
function inCarHash(x, z){
  const l = carHash.get(hk(Math.floor(x / CELL), Math.floor(z / CELL)));
  if (!l) return false;
  for (let k = 0; k < l.length; k++){
    const b = l[k];
    if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) return true;
  }
  return false;
}
function createTerrainPatch(cx, cz){
  const x0 = cx - HF_SIZE / 2, zTop = cz + HF_SIZE / 2, data = [];
  for (let i = 0; i < HF_N; i++){ const col = []; for (let j = 0; j < HF_N; j++){ const X = x0 + i * HF_ES, Z = zTop - j * HF_ES; const pl = poolAt(X, Z); if (pl){ col.push(pl.floorY - .1); continue; } const onRd = pointOnRoad && pointOnRoad(X, Z); const inCH = inCarHash(X, Z); const baseY = inCH ? (onRd ? .24 : .215) : (!onRd && inTownBox(X, Z, 15) && !inRailZone(X, Z)) ? .215 : ROAD_Y; const sy = nearTrail(X, Z) && !riverAt(X, Z) ? senderoY(X, Z) : -1; col.push(Math.max(carGroundY(X, Z, baseY), sy > -.03 ? ruralReliefY(X, Z) + sy : -99)); } data.push(col); }
  // pendiente máxima ~38° para los autos: se rellena el pie de las barrancas altas (como una rampa) para que suban y bajen sin trabarse
  const D = HF_ES * .78, Dd = D * Math.SQRT2;
  for (let pass = 0; pass < 2; pass++){
    for (let i = 0; i < HF_N; i++) for (let j = 0; j < HF_N; j++){ let h = data[i][j];
      if (i > 0) h = Math.max(h, data[i - 1][j] - D); if (j > 0) h = Math.max(h, data[i][j - 1] - D); if (i > 0 && j > 0) h = Math.max(h, data[i - 1][j - 1] - Dd); if (i > 0 && j < HF_N - 1) h = Math.max(h, data[i - 1][j + 1] - Dd); data[i][j] = h; }
    for (let i = HF_N - 1; i >= 0; i--) for (let j = HF_N - 1; j >= 0; j--){ let h = data[i][j];
      if (i < HF_N - 1) h = Math.max(h, data[i + 1][j] - D); if (j < HF_N - 1) h = Math.max(h, data[i][j + 1] - D); if (i < HF_N - 1 && j < HF_N - 1) h = Math.max(h, data[i + 1][j + 1] - Dd); if (i < HF_N - 1 && j > 0) h = Math.max(h, data[i + 1][j - 1] - Dd); data[i][j] = h; }
  }
  const hf = new CANNON.Body({ mass: 0, material: matGround });
  hf.addShape(new CANNON.Heightfield(data, { elementSize: HF_ES }));
  hf.quaternion.setFromEuler(-Math.PI / 2, 0, 0); hf.position.set(x0, 0, zTop);   // local (x, y, altura) → mundo (x, altura, -y)
  hf.kind = 'piso'; world.addBody(hf);
  const patch = { hf, x: cx, z: cz, used: true };
  terrainPatches.push(patch);
  return patch;
}
function ensureTerrainAt(cx, cz){
  if (cx > 7000 && cz > 7000) return;
  for (let i = 0; i < terrainPatches.length; i++){
    const p = terrainPatches[i];
    if (Math.hypot(cx - p.x, cz - p.z) <= 16){ p.used = true; return; }
  }
  createTerrainPatch(cx, cz);
}
function syncAllTerrainPatches(){
  for (let i = 0; i < terrainPatches.length; i++) terrainPatches[i].used = false;
  for (const c of cars) ensureTerrainAt(c.chassis.position.x, c.chassis.position.z);
  if (typeof heli !== 'undefined' && heli.spawned) ensureTerrainAt(heliBody.position.x, heliBody.position.z);
  if (typeof rag !== 'undefined' && rag.active && rag.torso) ensureTerrainAt(rag.torso.position.x, rag.torso.position.z);
  for (let i = terrainPatches.length - 1; i >= 0; i--){
    if (!terrainPatches[i].used){ world.removeBody(terrainPatches[i].hf); terrainPatches.splice(i, 1); }
  }
}
function riverCar(c, dt){
  const ch = c.chassis, s = c.state, x = ch.position.x, z = ch.position.z;
  const pl = poolAt(x, z), rv = pl ? { water: pl.waterY } : riverAt(x, z);   // arroyo o pileta
  if (!rv){ c.wet = 0; return; }
  const sub = rv.water - ch.position.y;          // cuánto está el centro del auto debajo del agua
  c.wet = Math.max(0, Math.min(1, (sub + .7) / 1.1));
  if (c.wet > 0){   // el agua frena (más cuanto más hondo)
    const k = Math.exp(-(.35 + 1.6 * c.wet) * dt);
    ch.velocity.x *= k; ch.velocity.z *= k; if (ch.velocity.y > 0) ch.velocity.y *= Math.exp(-.8 * c.wet * dt);
  }
  // motor ahogado: en lo más hondo se apaga y no arranca más (sin humo); la Ranger respira por el snorkel
  if (!s.broken && sub > (c.def.snorkel ? 1.15 : pl ? .3 : .05) && !(ADMIN.on && ADMIN.inf)){
    s.broken = true; s.drowned = true;
    if (c === cur && driving) audio.playClick?.(3, .09, 90);
  }
  // ayuda para subir y bajar las barrancas: compensa casi toda la pendiente mientras acelerás (no se traba ni patina para atrás)
  const thr = c.thr || 0, wheelsOn = c.vehicle.wheelInfos.filter(w => w.isInContact).length;
  if (!s.broken && thr !== 0 && wheelsOn >= 2){
    ch.quaternion.vmult(new CANNON.Vec3(0, 0, 1), _wfwd);
    const up = thr > 0 ? _wfwd.y : -_wfwd.y;
    if (up > .06){ const a = 9.82 * up * .92 * dt * Math.sign(thr); ch.velocity.x += _wfwd.x * a; ch.velocity.y += _wfwd.y * a; ch.velocity.z += _wfwd.z * a; }
  }
}

// Cada auto es un cuerpo rígido (cajas de su carrocería, origen en el centro de masa) con 4 ruedas con suspensión (RaycastVehicle)
function createCar(key, x, z, h){
  const d = CAR_DEFS[key], model = d.make();
  const ch = new CANNON.Body({ mass: d.mass, material: matChassis, angularDamping: .3, linearDamping: .015 });
  for (const [hx, hy, hz, ox, oy, oz] of d.shapes) ch.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(ox, oy, oz));
  ch.kind = 'auto';
  ch.collisionFilterMask = ~2;   // usa el Heightfield del relieve real en vez del plano fijo a cota 0
  const vh = new CANNON.RaycastVehicle({ chassisBody: ch, indexRightAxis: 0, indexUpAxis: 1, indexForwardAxis: 2 });
  for (const [wx, wz] of [[d.wx, d.wzf], [-d.wx, d.wzf], [d.wx, d.wzr], [-d.wx, d.wzr]]) vh.addWheel({
    radius: d.wheelR, directionLocal: new CANNON.Vec3(0, -1, 0), suspensionStiffness: d.stiff, suspensionRestLength: d.rest, frictionSlip: d.gripF,
    dampingRelaxation: d.relax, dampingCompression: d.comp, maxSuspensionForce: 1e6, rollInfluence: d.roll, axleLocal: new CANNON.Vec3(-1, 0, 0),
    chassisConnectionPointLocal: new CANNON.Vec3(wx, d.conn, wz), maxSuspensionTravel: d.travel, customSlidingRotationalSpeed: -30, useCustomSlidingRotationalSpeed: true });
  vh.addToWorld(world);
  // las ruedas siempre usan el Heightfield del relieve real (se desactiva el plano fijo PLANE durante el raycast)
  { const upd = vh.updateVehicle.bind(vh); vh.updateVehicle = t => { PLANE.collisionResponse = false; try { upd(t); } finally { PLANE.collisionResponse = true; } }; }
  const yInit = ROAD_Y + ruralReliefY(x, z);
  const c = { key, uid: share.newUid(), lastUse: performance.now(), def: d, model, chassis: ch, vehicle: vh, hits: [], paintColor: PAINT_SAVED[key] || null,
    state: { x, z, h, y: yInit, vx: 0, vz: 0, speed: 0, slip: 0, steer: 0, fuel: .8, nitro: 1, nitroLock: false, turbo: false, hp: 100, broken: false, hitCd: 0, flip: 0, flipT: 0, flipInput: 0, flipping: 0, susPrev: null } };
  if (c.paintColor) c.model.bodyMat.color.set(c.paintColor);
  // golpes de la carrocería: chispas, sacudón y daño según la velocidad real del impacto
  ch.addEventListener('collide', e => {
    const imp = Math.abs(e.contact.getImpactVelocityAlongNormal()), o = e.body;
    const bi = e.contact.bi === ch, r = bi ? e.contact.ri : e.contact.rj, base = bi ? ch.position : o.position;
    const n = e.contact.ni, s = bi ? -1 : 1;
    c.hits.push({ imp, kind: o.kind, peerId: o.peerId || null, otherBody: o, x: base.x + r.x, y: base.y + r.y, z: base.z + r.z, nx: n.x * s, nz: n.z * s });
  });
  cars.push(c); placeCar(x, yInit, z, h, c);
  lod.addCar(key, model);
  return c;
}
// en el aire el auto "pesa" menos y responde a W/S/A/D (estilo GTA V); en tierra: asistencias arcade (estabilidad, agarre lateral, giro ágil y anti-vuelco)
world.addEventListener('preStep', () => {
  cmBody.friction = TUNE.crashFric;
  for (const c of cars){
    if (c.def.bike){ if (!c.raceGhost) motos.step(c, c === cur && driving); continue; }
    const ch = c.chassis, s = c.state, q = ch.quaternion, upY = 1 - 2 * (q.x * q.x + q.z * q.z);
    const wheelsOn = c.vehicle.wheelInfos.filter(w => w.isInContact).length;
    const onWheels = wheelsOn > 0;
    if (upY > .8 && !onWheels){
      ch.applyForce(new CANNON.Vec3(0, ch.mass * 9.82 * .32, 0));
      // control aéreo arcade suave (estilo GTA V): A/D endereza rolido, W/S inclina trompa en saltos
      if (c === cur && driving && !raceLock && !s.broken){
        const aRoll = (c.stInput || 0) * ch.mass * 4.5, aPitch = (c.thr || 0) * ch.mass * 3.8;
        if (aRoll || aPitch) ch.applyTorque(q.vmult(new CANNON.Vec3(aPitch, 0, -aRoll)));
      }
    }
    // Estabilidad semi-arcade: se siente el peso, desliza en curvas exigidas y pide contravolante en derrapes
    if (upY > .80 && onWheels){
      const v2 = ch.velocity.x * ch.velocity.x + ch.velocity.z * ch.velocity.z;
      const spd = Math.sqrt(v2);
      // Carga aerodinámica moderada (no pegado en rieles)
      const df = (c.def.downforce || .0004);
      ch.applyForce(new CANNON.Vec3(0, -ch.mass * Math.min(c.def.dfMax || 26, v2 * df * (c.wing & 1 ? .6 : 1) * (c.wing & 2 ? .55 : 1) * (c.drsOpen ? .8 : 1)), 0));   // sin alerones (F1) o con el DRS abierto, menos carga

      const locV = q.inverse().vmult(ch.velocity);
      const locAv = q.inverse().vmult(ch.angularVelocity);

      // Barra estabilizadora moderada: deja sentir el rolido sin volcar de la nada
      locAv.z *= c.def.rollDamp ?? (c.key === 'supra' ? .60 : .76);
      if (c.braking) locAv.x *= .68;

      // Asistencia de estabilidad: firme en recta a alta velocidad (250+ km/h) y sin sobregirar al corregir
      const stIn = c.stInput || 0;
      if (wheelsOn >= 2 && spd > 2.8){
        if (!c.hand){
          const hiLat = spd > 50 ? 1 + (spd - 50) * .018 : 1;
          const latK = (c.def.latK ?? (c.key === 'r12' ? .50 : c.key === 'supra' ? .95 : 1.15)) * hiLat;
          const latF = -locV.x * ch.mass * latK;
          ch.applyForce(q.vmult(new CANNON.Vec3(latF, 0, 0)));
          if (Math.abs(stIn) < .06) locAv.y *= (spd > 50 ? .80 : .89);   // soltaste el volante: se endereza solo, sin coletazos
          else if (Math.sign(locAv.y) !== Math.sign(stIn * (locV.z >= 0 ? 1 : -1))) locAv.y *= .86;
          if (stIn !== 0 && locV.z > 5){
            const hiScale = spd > 50 ? Math.max(.32, 1 - (spd - 50) * .016) : 1;
            const wantYaw = stIn * Math.min(1.45, .65 + spd * .028) * hiScale;
            locAv.y += (wantYaw - locAv.y) * (spd > 50 ? .012 : .025);
          }
        } else if (stIn !== 0 && locV.z > 5.5){
          // Powerslide más desafiante: saca la cola más rápido y tenés que regular/contravolantear para no pasarte
          const wantDrift = stIn * Math.min(2.45, 1.25 + spd * .035);
          locAv.y += (wantDrift - locAv.y) * .032;
        }
      }
      ch.angularVelocity.copy(q.vmult(locAv));
    }
    if (upY < .7){ const av = ch.angularVelocity, m = av.length(); if (m > TUNE.spinMax) av.scale(TUNE.spinMax / m, av); if (ch.velocity.y > 3) ch.velocity.y = 3; }
    if (s.flipInput){ ch.applyTorque(ch.quaternion.vmult(new CANNON.Vec3(0, 0, s.flipInput * TUNE.flipTorque * c.def.flipK * (upY < -.5 ? TUNE.flipRoof : 1)))); s.flipping = 1.2; }
    if (s.flipping > 0 && upY > .85){ const av = ch.angularVelocity, yw = av.y; av.scale(.78, av); av.y = yw; }   // ya casi derecho: se asienta sobre las ruedas
  }
});
function placeCar(x, y, z, h, c = cur){
  if (!c) return;
  const g0 = ROAD_Y + ruralReliefY(x, z);
  const py = Math.max(y, g0);
  ensureTerrainAt(x, z);
  const ch = c.chassis, s = c.state, d = c.def, M = c.model;
  ch.position.set(x, py + d.chY + .15, z); ch.quaternion.setFromAxisAngle(Y_AXIS, h);
  ch.velocity.setZero(); ch.angularVelocity.setZero(); ch.wakeUp();
  if (c.hits) c.hits.length = 0;
  for (let i = 0; i < 4; i++){ c.vehicle.setBrake(0, i); c.vehicle.applyEngineForce(0, i); }
  s.x = x; s.z = z; s.y = py; s.vx = 0; s.vz = 0; s.speed = 0; s.h = h; s.flip = 0; s.flipT = 0; s.susPrev = null; s.down = false; s.lean = s.wheelie = 0;
  if (M?.g){
    _q.set(ch.quaternion.x, ch.quaternion.y, ch.quaternion.z, ch.quaternion.w);
    M.g.quaternion.copy(_q);
    _off.set(0, -d.chY, 0).applyQuaternion(_q);
    M.g.position.set(ch.position.x + _off.x, ch.position.y + _off.y, ch.position.z + _off.z);
  }
  if (c === cur) streamStatics(x, z, true, heli ? heli.x : null, heli ? heli.z : null);
}
function getOrSpawnCar(key, x, z, h){
  // reusa uno mío del mismo modelo solo si no hay nadie arriba ni al lado (los autos son de todos)
  let c = (driving && cur.key === key && cur) || cars.find(v => v.key === key && share.isFree(v, 8));
  if (!c){ c = createCar(key, x, z, h); while (cars.length > 5){ const o = cars.find(v => v !== c && v !== cur && share.isFree(v)); if (!o) break; removeCar(o); } }
  else placeCar(x, ROAD_Y + ruralReliefY(x, z), z, h, c);
  setCurrent(c);
  repairCar();
  return c;
}
const _fwd = new CANNON.Vec3(), _up = new CANNON.Vec3(), _q = new THREE.Quaternion(), _off = new THREE.Vector3();


/* ---------- Chispas de los choques y humo del motor dañado ---------- */
const SPK_N = 260, spkPos = new Float32Array(SPK_N * 3).fill(-500), spkCol = new Float32Array(SPK_N * 3);
const spkGeo = new THREE.BufferGeometry();
spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3)); spkGeo.setAttribute('color', new THREE.BufferAttribute(spkCol, 3));
const spkTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.45, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();   // chispa redonda
const sparks = new THREE.Points(spkGeo, new THREE.PointsMaterial({ size: .3, map: spkTex, vertexColors: true, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending }));
sparks.frustumCulled = false; sparks.visible = false; scene.add(sparks);
const spk = []; let spkI = 0;
function emitSparks(x, y, z, nx, nz, power){
  if (!OPT.particles) return;
  const n = Math.min(70, Math.round(14 + power * 3.5));
  for (let k = 0; k < n; k++){
    const a = Math.atan2(nz, nx) + (Math.random() - .5) * 3.4, sp = 3 + Math.random() * (4 + power * .5);
    spk[spkI] = { x, y, z, vx: Math.cos(a) * sp, vy: 1 + Math.random() * 4, vz: Math.sin(a) * sp, life: 0, max: .25 + Math.random() * .45 };
    spkI = (spkI + 1) % SPK_N;
  }
}
const SMK_N = 90;
const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false, flatShading: true }), SMK_N);
smoke.frustumCulled = false; scene.add(smoke);
const smk = []; let smkI = 0, smkT = 0; const smkD = new THREE.Object3D(), smkC = new THREE.Color();
{ smkD.scale.set(0, 0, 0); smkD.updateMatrix(); for (let i = 0; i < SMK_N; i++){ smoke.setMatrixAt(i, smkD.matrix); smoke.setColorAt(i, smkC.set(0x888888)); } }
function emitSmoke(x, y, z, dark){
  if (!OPT.particles) return;
  smk[smkI] = { x, y, z, vx: (Math.random() - .5) * .5, vy: 1 + Math.random() * .8, vz: (Math.random() - .5) * .5, life: 0, max: 1.3 + Math.random() * 1.1, s: .16 + Math.random() * .12, c: dark ? .015 + Math.random() * .025 : .3 + Math.random() * .15 };
  smkI = (smkI + 1) % SMK_N;
}
// ---- Partículas de polvo (calles de tierra) y piedritas (calles de ripio) levantadas por vehículos y pisadas ----
const DUST_N = 150, PEB_N = 160;
const dustMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .44, depthWrite: false, flatShading: true }), DUST_N);
dustMesh.frustumCulled = false; dustMesh.visible = false; scene.add(dustMesh);
const pebMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), PEB_N);
pebMesh.frustumCulled = false; pebMesh.visible = false; scene.add(pebMesh);
const dustP = [], pebP = []; let dustI = 0, pebI = 0;
const fxD = new THREE.Object3D(), fxC = new THREE.Color();
{
  fxD.scale.set(0, 0, 0); fxD.updateMatrix();
  for (let i = 0; i < DUST_N; i++){ dustMesh.setMatrixAt(i, fxD.matrix); dustMesh.setColorAt(i, fxC.set(0xb89c74)); }
  for (let i = 0; i < PEB_N; i++){ pebMesh.setMatrixAt(i, fxD.matrix); pebMesh.setColorAt(i, fxC.set(0x7c8086)); }
}
const DUST_COLS_DIRT = [0xb89c74, 0xa88b63, 0xc7ae86, 0x9e815a];
const DUST_COLS_GRAV = [0x9ea2a6, 0x8e9298, 0xb0b3b6];
const PEB_COLS = [0x666a70, 0x848990, 0x9ba0a6, 0x54585e, 0x7b7872];
function emitDust(x, y, z, bx, bz, spd, isGravel){
  if (!OPT.particles) return;
  const k = Math.min(1.5, spd / 16);
  const cols = isGravel ? DUST_COLS_GRAV : DUST_COLS_DIRT;
  dustP[dustI] = {
    x, y: y + .14, z,
    vx: bx * (.9 + Math.random() * 1.3) + (Math.random() - .5) * 1.1,
    vy: (.55 + Math.random() * .95) * (.6 + k * .5),
    vz: bz * (.9 + Math.random() * 1.3) + (Math.random() - .5) * 1.1,
    life: 0, max: (isGravel ? .55 : .85) + Math.random() * .45,
    s0: (isGravel ? .15 : .22) + Math.random() * .14,
    s1: (isGravel ? .65 : 1.15) * (.75 + k * .45),
    col: cols[(Math.random() * cols.length) | 0]
  };
  dustI = (dustI + 1) % DUST_N;
}
function emitPebble(x, y, z, bx, bz, spd){
  if (!OPT.particles) return;
  const k = Math.min(1.6, spd / 14);
  const spread = .75 + Math.random() * 1.1;
  pebP[pebI] = {
    x, y: y + .08, z,
    vx: bx * (2.4 + Math.random() * 3.6) * (.6 + k * .55) + (Math.random() - .5) * spread * 2.2,
    vy: (1.7 + Math.random() * 2.5) * (.65 + k * .5),
    vz: bz * (2.4 + Math.random() * 3.6) * (.6 + k * .55) + (Math.random() - .5) * spread * 2.2,
    rx: Math.random() * 6, ry: Math.random() * 6,
    vrx: (Math.random() - .5) * 18, vry: (Math.random() - .5) * 18,
    life: 0, max: .55 + Math.random() * .42,
    s: .038 + Math.random() * .038,
    col: PEB_COLS[(Math.random() * PEB_COLS.length) | 0],
    gy: y
  };
  pebI = (pebI + 1) % PEB_N;
}
const _mixA = new THREE.Color(), _mixB = new THREE.Color();
function mixHex(a, b, t){ return _mixA.setHex(a).lerp(_mixB.setHex(b), t).getHex(); }
function tintHex(hex, lShift = 0, sShift = 0){ _mixA.setHex(hex).offsetHSL(0, sShift, lShift); return _mixA.getHex(); }
const LEAF_COLS = [0x8b6239, 0xa87c3e, 0x6b5832, 0x796838, 0xb58d46];
const _gInfo = { surface: 'asphalt', color: 0x55585e, inside: false };
function groundInfoAt(x, z, y = pos.y, enMonte = false){
  if (isInsideChurch()){ _gInfo.surface = 'tile'; _gInfo.color = 0xd8cfc0; _gInfo.inside = true; return _gInfo; }
  if (isInsideComuna()){ _gInfo.surface = 'tile'; _gInfo.color = 0xc9c2b4; _gInfo.inside = true; return _gInfo; }
  const plP = poolAt(x, z);
  if (plP && y < plP.waterY - .05){ _gInfo.surface = 'water'; _gInfo.color = 0x7fd4ec; _gInfo.inside = false; return _gInfo; }
  const rvP = riverAt(x, z);
  if (rvP && y < rvP.water - .04){ _gInfo.surface = 'water'; _gInfo.color = 0x6fc2d6; _gInfo.inside = false; return _gInfo; }
  if (ctx.weather && ctx.weather.getFootSlip() > .35){ _gInfo.surface = 'snow'; _gInfo.color = 0xeef6ff; _gInfo.inside = false; return _gInfo; }
  if (enMonte){
    const onSend = senderoY(x, z) > 0;
    _gInfo.surface = onSend ? 'gravel' : 'leaves';
    _gInfo.color = onSend ? 0x9b9282 : 0x7a5b36;
    _gInfo.inside = false;
    return _gInfo;
  }
  const sm = ctx.sampleGroundAt ? ctx.sampleGroundAt(x, z, y) : null;
  let surface = sm ? sm.surface : '';
  let color = sm ? sm.color : 0x5c8a36;
  if (sm && sm.y < .12){
    const rs = roadSurfaceAt(x, z);
    if (rs === 'dirt'){ if (surface !== 'dirt') color = 0xa8865e; surface = 'dirt'; }
    else if (rs === 'gravel'){ surface = 'gravel'; }
  }
  if (inPlaza(x, z, x, z) && (surface === 'concrete' || (sm && sm.y >= .16 && surface !== 'grass'))){
    surface = 'tile';
  }
  if (!surface){
    const rs = roadSurfaceAt(x, z);
    if (rs === 'dirt'){ surface = 'dirt'; color = 0xa8865e; }
    else if (rs === 'gravel'){ surface = 'gravel'; color = 0x8d9197; }
    else if (pointOnRoad && pointOnRoad(x, z)){ surface = 'asphalt'; color = 0x45484f; }
    else if (inTownBox(x, z, 15) && !inRailZone(x, z)){ surface = 'gravel'; color = 0x8d9197; }
    else { surface = 'grass'; color = 0x5c8a36; }
  }
  _gInfo.surface = surface; _gInfo.color = color; _gInfo.inside = false;
  return _gInfo;
}
function pushFootDust(px, py, pz, vx, vy, vz, max, s0, s1, col){
  dustP[dustI] = { x: px, y: py, z: pz, vx, vy, vz, life: 0, max, s0, s1, col };
  dustI = (dustI + 1) % DUST_N;
}
function pushFootPeb(px, py, pz, vx, vy, vz, max, s, col, gy){
  pebP[pebI] = {
    x: px, y: py, z: pz, vx, vy, vz,
    rx: Math.random() * 6, ry: Math.random() * 6,
    vrx: (Math.random() - .5) * 20, vry: (Math.random() - .5) * 20,
    life: 0, max, s, col, gy
  };
  pebI = (pebI + 1) % PEB_N;
}
function emitFootFx(x, y, z, bx, bz, spd, surface, hexCol, isRun = true, isLand = false, side = 1){
  if (!OPT.particles) return;
  const k = Math.min(1.4, Math.max(.65, spd / 9));
  const rx = -bz, rz = bx;
  const lat = isLand ? 0 : side * .24;
  const fx = x + rx * lat + bx * .28, fz = z + rz * lat + bz * .28;
  const inside = isInsideInterior();

  if (surface === 'dirt'){
    const nD = isLand ? 5 : 3;
    for (let i = 0; i < nD; i++){
      const c = tintHex(mixHex(hexCol, 0xe8d5b7, .35 + Math.random() * .15), (Math.random() - .5) * .08);
      pushFootDust(
        fx + (Math.random() - .5) * .26, y + .14, fz + (Math.random() - .5) * .26,
        bx * (.8 + Math.random() * 1.1) * k + rx * side * (.25 + Math.random() * .45) + (Math.random() - .5) * .8,
        (.55 + Math.random() * .70) * k,
        bz * (.8 + Math.random() * 1.1) * k + rz * side * (.25 + Math.random() * .45) + (Math.random() - .5) * .8,
        .56 + Math.random() * .26, .14 + Math.random() * .06, (.55 + Math.random() * .26) * (isLand ? 1.25 : 1), c
      );
    }
    const nP = isLand ? 6 : 5;
    for (let i = 0; i < nP; i++){
      const c = tintHex(hexCol, -.10 + Math.random() * .16, .06);
      pushFootPeb(
        fx + (Math.random() - .5) * .24, y + .10, fz + (Math.random() - .5) * .24,
        bx * (1.5 + Math.random() * 2.1) * k + (Math.random() - .5) * 2.0,
        (1.6 + Math.random() * 1.9) * k,
        bz * (1.5 + Math.random() * 2.1) * k + (Math.random() - .5) * 2.0,
        .45 + Math.random() * .25, .042 + Math.random() * .022, c, y
      );
    }
    return;
  }

  if (surface === 'gravel'){
    const nD = isLand ? 4 : 3;
    for (let i = 0; i < nD; i++){
      const c = mixHex(hexCol, 0xdce0e5, .38);
      pushFootDust(
        fx + (Math.random() - .5) * .24, y + .13, fz + (Math.random() - .5) * .24,
        bx * (.6 + Math.random() * .9) * k + (Math.random() - .5) * .75,
        .45 + Math.random() * .50,
        bz * (.6 + Math.random() * .9) * k + (Math.random() - .5) * .75,
        .46 + Math.random() * .22, .12 + Math.random() * .05, .48 + Math.random() * .20, c
      );
    }
    const nP = isLand ? 8 : 6;
    for (let i = 0; i < nP; i++){
      const c = tintHex(hexCol, -.14 + Math.random() * .32);
      pushFootPeb(
        fx + (Math.random() - .5) * .24, y + .10, fz + (Math.random() - .5) * .24,
        bx * (1.9 + Math.random() * 2.5) * k + (Math.random() - .5) * 2.5,
        (1.8 + Math.random() * 2.1) * k,
        bz * (1.9 + Math.random() * 2.5) * k + (Math.random() - .5) * 2.5,
        .46 + Math.random() * .28, .042 + Math.random() * .026, c, y
      );
    }
    return;
  }

  if (surface === 'grass'){
    const nP = isLand ? 7 : 5;
    for (let i = 0; i < nP; i++){
      const c = tintHex(hexCol, .08 + Math.random() * .16, .12);
      pushFootPeb(
        fx + (Math.random() - .5) * .26, y + .11, fz + (Math.random() - .5) * .26,
        bx * (1.2 + Math.random() * 1.7) * k + (Math.random() - .5) * 1.9,
        (1.6 + Math.random() * 2.0) * k,
        bz * (1.2 + Math.random() * 1.7) * k + (Math.random() - .5) * 1.9,
        .44 + Math.random() * .24, .040 + Math.random() * .022, c, y
      );
    }
    const nD = isLand ? 3 : 2;
    for (let i = 0; i < nD; i++){
      const c = mixHex(hexCol, 0xc2ab76, .52);
      pushFootDust(
        fx + (Math.random() - .5) * .22, y + .12, fz + (Math.random() - .5) * .22,
        bx * (.65 + Math.random() * .5) * k + (Math.random() - .5) * .65, .42 + Math.random() * .38, bz * (.65 + Math.random() * .5) * k + (Math.random() - .5) * .65,
        .44 + Math.random() * .18, .12, .40 + Math.random() * .14, c
      );
    }
    return;
  }

  if (surface === 'leaves'){
    const nP = isLand ? 8 : 5;
    for (let i = 0; i < nP; i++){
      const c = mixHex(hexCol, LEAF_COLS[(Math.random() * LEAF_COLS.length) | 0], .60);
      pushFootPeb(
        fx + (Math.random() - .5) * .28, y + .11, fz + (Math.random() - .5) * .28,
        bx * (1.2 + Math.random() * 1.6) * k + (Math.random() - .5) * 2.1,
        (1.7 + Math.random() * 1.9) * k,
        bz * (1.2 + Math.random() * 1.6) * k + (Math.random() - .5) * 2.1,
        .54 + Math.random() * .30, .048 + Math.random() * .026, c, y
      );
    }
    for (let i = 0; i < 2; i++){
      pushFootDust(
        fx + (Math.random() - .5) * .22, y + .12, fz + (Math.random() - .5) * .22,
        bx * .6 + (Math.random() - .5) * .6, .38 + Math.random() * .34, bz * .6 + (Math.random() - .5) * .6,
        .48, .12, .44 + Math.random() * .14, mixHex(hexCol, 0xb89668, .45)
      );
    }
    return;
  }

  if (surface === 'water'){
    const nP = isLand ? 9 : (isRun ? 6 : 4);
    for (let i = 0; i < nP; i++){
      const c = mixHex(hexCol, 0xffffff, .45 + Math.random() * .5);
      pushFootPeb(
        fx + (Math.random() - .5) * .28, y + .12, fz + (Math.random() - .5) * .28,
        bx * (1.0 + Math.random() * 1.7) + (Math.random() - .5) * 2.5,
        (2.0 + Math.random() * 2.2) * (isRun ? 1.15 : .8),
        bz * (1.0 + Math.random() * 1.7) + (Math.random() - .5) * 2.5,
        .40 + Math.random() * .24, .042 + Math.random() * .026, c, y
      );
    }
    const nD = isLand ? 4 : 3;
    for (let i = 0; i < nD; i++){
      pushFootDust(
        fx + (Math.random() - .5) * .24, y + .14, fz + (Math.random() - .5) * .24,
        bx * .5 + (Math.random() - .5) * .85, .60 + Math.random() * .55, bz * .5 + (Math.random() - .5) * .85,
        .38 + Math.random() * .18, .14, .48 + Math.random() * .16, 0xeefaff
      );
    }
    return;
  }

  if (surface === 'snow'){
    const nD = isLand ? 5 : 3;
    for (let i = 0; i < nD; i++){
      pushFootDust(
        fx + (Math.random() - .5) * .24, y + .13, fz + (Math.random() - .5) * .24,
        bx * (.6 + Math.random() * .8) * k + (Math.random() - .5) * .75,
        .45 + Math.random() * .48,
        bz * (.6 + Math.random() * .8) * k + (Math.random() - .5) * .75,
        .50 + Math.random() * .22, .14 + Math.random() * .04, .50 + Math.random() * .18, mixHex(hexCol, 0xffffff, .7)
      );
    }
    const nP = isLand ? 7 : 5;
    for (let i = 0; i < nP; i++){
      pushFootPeb(
        fx + (Math.random() - .5) * .24, y + .11, fz + (Math.random() - .5) * .24,
        bx * (1.3 + Math.random() * 1.8) * k + (Math.random() - .5) * 1.8,
        (1.6 + Math.random() * 1.8) * k,
        bz * (1.3 + Math.random() * 1.8) * k + (Math.random() - .5) * 1.8,
        .42 + Math.random() * .22, .042 + Math.random() * .022, Math.random() < .65 ? 0xffffff : 0xbde0ff, y
      );
    }
    return;
  }

  if (surface === 'tile'){
    const nD = isLand ? 3 : 2;
    for (let i = 0; i < nD; i++){
      pushFootDust(
        fx + (Math.random() - .5) * .20, y + .11, fz + (Math.random() - .5) * .20,
        bx * .55 * k + (Math.random() - .5) * .50, .34 + Math.random() * .28, bz * .55 * k + (Math.random() - .5) * .50,
        .36 + Math.random() * .15, inside ? .06 : .11, inside ? .20 : (.34 + Math.random() * .12), mixHex(hexCol, 0xfaf7f2, .48)
      );
    }
    if (!inside && (isLand || spd > 7.0)){
      for (let i = 0; i < (isLand ? 3 : 2); i++){
        pushFootPeb(
          fx + (Math.random() - .5) * .20, y + .09, fz + (Math.random() - .5) * .20,
          bx * 1.2 + (Math.random() - .5) * 1.2, 1.2 + Math.random() * 1.0, bz * 1.2 + (Math.random() - .5) * 1.2,
          .34 + Math.random() * .14, .030 + Math.random() * .012, tintHex(hexCol, -.15, .05), y
        );
      }
    }
    return;
  }

  // Asfalto / hormigón: roce visible de zapatilla adaptado al color del pavimento
  const nD = isLand ? 4 : 2;
  const isAsph = surface === 'asphalt';
  const dustCol = mixHex(hexCol, isAsph ? 0xd0d5dd : 0xf2f2ee, isAsph ? .58 : .52);
  for (let i = 0; i < nD; i++){
    pushFootDust(
      fx + (Math.random() - .5) * .22, y + .12, fz + (Math.random() - .5) * .22,
      bx * (.6 + Math.random() * .6) * k + (Math.random() - .5) * .60,
      .36 + Math.random() * .32,
      bz * (.6 + Math.random() * .6) * k + (Math.random() - .5) * .60,
      .42 + Math.random() * .16, .12, .38 + Math.random() * .14, dustCol
    );
  }
  const nP = isLand ? 4 : 2;
  for (let i = 0; i < nP; i++){
    pushFootPeb(
      fx + (Math.random() - .5) * .22, y + .09, fz + (Math.random() - .5) * .22,
      bx * (1.3 + Math.random() * 1.4) + (Math.random() - .5) * 1.4,
      1.25 + Math.random() * 1.2,
      bz * (1.3 + Math.random() * 1.4) + (Math.random() - .5) * 1.4,
      .36 + Math.random() * .16, .032 + Math.random() * .014, tintHex(hexCol, isAsph ? .12 : -.16), y
    );
  }
}
const BV_FC_GRAV = ctx.BV_FC_NE ? ctx.BV_FC_NE.slice(6) : null;
function roadSurfaceAt(x, z){
  const [a, b] = AB(x, z);
  const stMap = ctx.ST;
  let best = '', prio = -1;
  for (let i = 0; i < segs.length; i++){
    const s = segs[i], st = stMap[s.type]; if (!st) continue;
    const hw = st.w * .5 + .6;
    const u = s.axis === 'B' ? a : b, v = s.axis === 'B' ? b : a;
    if (u < s.s0 - 3 || u > s.s1 + 3 || Math.abs(v - s.v) * S > hw) continue;
    const isDirt = s.type === 'dirt' || s.type === 'dAve';
    const isGrav = s.type === 'gravel' || s.type === 'gAve';
    // Respeta superposiciones reales (Bv. Lavalle tierra, Bv. Gálvez tierra, Iriondo/25 de Mayo ripio)
    const p = (s.axis === 'B' && s.v === 429) ? 80 : isDirt ? 30 : isGrav ? 45 : 40;
    if (p > prio){ prio = p; best = isDirt ? 'dirt' : isGrav ? 'gravel' : 'paved'; }
  }
  if (best === 'dirt' || best === 'gravel') return best;
  const dPoly = ctx.distToPolyline;
  if (dPoly){
    if ((ctx.RP20S_PTS && dPoly(x, z, ctx.RP20S_PTS) < 5.5) ||
        (ctx.RP26S_PTS && dPoly(x, z, ctx.RP26S_PTS) < 5.5) ||
        (ctx.RP10S_E && dPoly(x, z, ctx.RP10S_E) < 5.5) ||
        (ctx.CHACABUCO_PTS && dPoly(x, z, ctx.CHACABUCO_PTS) < 5.5) ||
        (ctx.CHACABUCO_EXT && dPoly(x, z, ctx.CHACABUCO_EXT) < 6.0) ||
        (ctx.IRIONDO_TIERRA && dPoly(x, z, ctx.IRIONDO_TIERRA) < 5.0) ||
        (ctx.NUEVE_JULIO_N && dPoly(x, z, ctx.NUEVE_JULIO_N) < 5.5)) return 'dirt';
    if ((BV_FC_GRAV && dPoly(x, z, BV_FC_GRAV) < 5.5) ||
        (ctx.CINCO_ESQ && dPoly(x, z, ctx.CINCO_ESQ) < 5.5)) return 'gravel';
  }
  // Calles perimetrales en L de ripio de las plazas Independencia × Lavalle y playón de ripio de Iriondo/Shell
  if ((x >= -355 && x <= -230 && z >= -285 && z <= -277) ||
      (((x >= -355 && x <= -347.5) || (x >= -237.5 && x <= -230)) && z >= -331.5 && z <= -277) ||
      (x >= 9 && x <= 67 && z >= -630 && z <= -624.5) ||
      (x >= 51 && x <= 67 && z >= -624.5 && z <= -587)) return 'gravel';
  return best;
}
let camShake = 0;
function updateFx(dt){
  let anySpk = false;
  for (let i = 0; i < SPK_N; i++){
    const p = spk[i];
    if (!p || p.life >= p.max){
      spkPos[i * 3 + 1] = -1e6;
      spkCol[i * 3] = spkCol[i * 3 + 1] = spkCol[i * 3 + 2] = 0;
      continue;
    }
    p.life += dt; p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < .05){ p.y = .05; p.vy *= -.35; p.vx *= .6; p.vz *= .6; }
    const f = Math.max(0, 1 - p.life / p.max);
    if (f <= 0){
      spkPos[i * 3 + 1] = -1e6;
      spkCol[i * 3] = spkCol[i * 3 + 1] = spkCol[i * 3 + 2] = 0;
      continue;
    }
    anySpk = true;
    spkPos[i * 3] = p.x; spkPos[i * 3 + 1] = p.y; spkPos[i * 3 + 2] = p.z;
    spkCol[i * 3] = Math.min(1, f * 1.6); spkCol[i * 3 + 1] = f * .95; spkCol[i * 3 + 2] = f * .35;
  }
  sparks.visible = anySpk;
  spkGeo.attributes.position.needsUpdate = true; spkGeo.attributes.color.needsUpdate = true;
  // humo del capó en cualquier auto dañado (gris dañado, negro y tupido si está por romperse o roto)
  for (const c of cars){
    const cs = c.state;
    if (cs.hp < 45 && cs.flip === 0){
      const rate = cs.hp <= 0 ? 14 : cs.hp < 20 ? 10 : 4.5;
      c.smkAcc = (c.smkAcc || 0) + dt * rate;
      const bk = c.def.bike, f = bk ? .1 : 1.55, f2 = bk ? .2 : 1.8, w = bk ? .2 : .6;
      while (c.smkAcc > 1){ c.smkAcc -= 1; emitSmoke(cs.x + Math.sin(cs.h) * f + (Math.random() - .5) * w, cs.y + (bk ? .6 : 1.05), cs.z + Math.cos(cs.h) * f + (Math.random() - .5) * w, cs.hp < 20); }
      if (cs.hp < 20 && Math.random() < dt * 2) emitSparks(cs.x + Math.sin(cs.h) * f2, cs.y + (bk ? .45 : .8), cs.z + Math.cos(cs.h) * f2, Math.sin(cs.h), Math.cos(cs.h), 1);
    }
  }
  for (let i = 0; i < SMK_N; i++){
    const p = smk[i];
    if (!p || p.life >= p.max){ smkD.scale.set(0, 0, 0); smkD.updateMatrix(); smoke.setMatrixAt(i, smkD.matrix); continue; }
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= Math.exp(-.4 * dt);
    const t = p.life / p.max, s = p.s + t * .75;
    smkD.position.set(p.x, p.y, p.z); smkD.rotation.set(t * 2, t * 3, 0); smkD.scale.set(s, s, s); smkD.updateMatrix(); smoke.setMatrixAt(i, smkD.matrix);
    smoke.setColorAt(i, smkC.setScalar(p.c + t * (p.c < .1 ? .06 : .15)));
  }
  smoke.instanceMatrix.needsUpdate = true; if (smoke.instanceColor) smoke.instanceColor.needsUpdate = true;
  // Polvo de tierra y piedritas de ripio levantadas por las ruedas
  let anyDust = false;
  for (let i = 0; i < DUST_N; i++){
    const p = dustP[i];
    if (!p || p.life >= p.max){ fxD.scale.set(0, 0, 0); fxD.updateMatrix(); dustMesh.setMatrixAt(i, fxD.matrix); continue; }
    p.life += dt;
    const damp = Math.exp(-1.9 * dt);
    p.vx *= damp; p.vz *= damp; p.vy *= Math.exp(-1.1 * dt);
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const t = p.life / p.max;
    const s = (p.s0 + (p.s1 - p.s0) * Math.sqrt(t)) * (t > .68 ? Math.max(0, 1 - (t - .68) / .32) : 1);
    if (s <= .01){ fxD.scale.set(0, 0, 0); fxD.updateMatrix(); dustMesh.setMatrixAt(i, fxD.matrix); continue; }
    anyDust = true;
    fxD.position.set(p.x, p.y, p.z); fxD.rotation.set(t * 2.2, t * 3.1, 0); fxD.scale.set(s, s * .78, s); fxD.updateMatrix();
    dustMesh.setMatrixAt(i, fxD.matrix);
    dustMesh.setColorAt(i, fxC.setHex(p.col));
  }
  dustMesh.visible = anyDust;
  if (anyDust){ dustMesh.instanceMatrix.needsUpdate = true; if (dustMesh.instanceColor) dustMesh.instanceColor.needsUpdate = true; }
  let anyPeb = false;
  for (let i = 0; i < PEB_N; i++){
    const p = pebP[i];
    if (!p || p.life >= p.max){ fxD.scale.set(0, 0, 0); fxD.updateMatrix(); pebMesh.setMatrixAt(i, fxD.matrix); continue; }
    p.life += dt;
    p.vy -= 14.5 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.rx += p.vrx * dt; p.ry += p.vry * dt;
    if (p.y < p.gy + .03){ p.y = p.gy + .03; p.vy = -p.vy * .32; p.vx *= .58; p.vz *= .58; p.vrx *= .5; p.vry *= .5; }
    const t = p.life / p.max, s = p.s * (t > .75 ? Math.max(0, 1 - (t - .75) / .25) : 1);
    if (s <= .005){ fxD.scale.set(0, 0, 0); fxD.updateMatrix(); pebMesh.setMatrixAt(i, fxD.matrix); continue; }
    anyPeb = true;
    fxD.position.set(p.x, p.y, p.z); fxD.rotation.set(p.rx, p.ry, 0); fxD.scale.set(s, s * .82, s * 1.15); fxD.updateMatrix();
    pebMesh.setMatrixAt(i, fxD.matrix);
    pebMesh.setColorAt(i, fxC.setHex(p.col));
  }
  pebMesh.visible = anyPeb;
  if (anyPeb){ pebMesh.instanceMatrix.needsUpdate = true; if (pebMesh.instanceColor) pebMesh.instanceColor.needsUpdate = true; }
  // actualizar explosiones activas (pool reutilizable: cero recompilación de shaders y cero allocs en caliente)
  let bestLight = 0, lx = 0, ly = -500, lz = 0, anyDebris = false;
  for (let i = 0; i < EXP_POOL; i++){
    const ex = expSlots[i];
    if (!ex.active) continue;
    ex.t += dt;
    const f = ex.t / 1.4;
    if (f < 1){
      const sOut = .7 + Math.pow(f, .45) * 5.2;
      ex.fire.scale.setScalar(sOut); ex.fire.material.opacity = Math.max(0, (1 - f) * .88);
      const fc = Math.min(1, ex.t / .65);
      ex.core.scale.setScalar(.4 + fc * 3.1); ex.core.material.opacity = Math.max(0, (1 - fc) * .95);
      const fr = Math.min(1, ex.t / .85);
      ex.ring.scale.setScalar(1 + fr * 11.5); ex.ring.material.opacity = Math.max(0, (1 - fr) * .72);
      const li = Math.max(0, 12 * (1 - ex.t / 1.1));
      if (li > bestLight){ bestLight = li; lx = ex.x; ly = ex.y + 1.2; lz = ex.z; }
    } else if (ex.fire.visible){
      ex.fire.visible = ex.core.visible = ex.ring.visible = false;
    }
    const base = i * EXP_DEB;
    if (ex.t >= 2.5){
      ex.active = false;
      ex.fire.visible = ex.core.visible = ex.ring.visible = false;
      _debObj.scale.set(0, 0, 0); _debObj.updateMatrix();
      for (let k = 0; k < EXP_DEB; k++) _debMesh.setMatrixAt(base + k, _debObj.matrix);
      _debDirty = true;
      continue;
    }
    anyDebris = true;
    const sc = ex.t > 1.7 ? Math.max(.001, 1 - (ex.t - 1.7) / .8) : 1;
    for (let k = 0; k < EXP_DEB; k++){
      const d = ex.debris[k];
      d.vy -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      d.ax += d.rx * dt; d.ay += d.ry * dt;
      const debMinY = ROAD_Y + ruralReliefY(d.x, d.z) + .1;
      if (d.y < debMinY){ d.y = debMinY; d.vy *= -.38; d.vx *= .68; d.vz *= .68; }
      _debObj.position.set(d.x, d.y, d.z);
      _debObj.rotation.set(d.ax, d.ay, 0);
      _debObj.scale.setScalar(sc);
      _debObj.updateMatrix();
      _debMesh.setMatrixAt(base + k, _debObj.matrix);
    }
    _debDirty = true;
  }
  _expLight.intensity = bestLight;
  if (bestLight > 0) _expLight.position.set(lx, ly, lz);
  _debMesh.visible = anyDebris;
  if (_debDirty){ _debMesh.instanceMatrix.needsUpdate = true; _debDirty = false; }
  camShake *= Math.exp(-7 * dt);
  f1.update(dt, (x, z) => ROAD_Y + ruralReliefY(x, z));   // alerones de F1 que salieron volando
}
// ---- Explosiones (helicóptero al caer/estrellarse) — todo prealojado para 0 lag al reventar ----
const EXP_POOL = 3, EXP_DEB = 10;
const _expGeo = new THREE.IcosahedronGeometry(1, 1);
const _ringGeo = new THREE.RingGeometry(.72, 1, 24).rotateX(-Math.PI / 2);
const _debGeo = new THREE.BoxGeometry(.26, .16, .34);
const _debMat = lam({ color: 0x222326 });
const _debMesh = new THREE.InstancedMesh(_debGeo, _debMat, EXP_POOL * EXP_DEB);
_debMesh.frustumCulled = false; _debMesh.visible = false; scene.add(_debMesh);
const _debObj = new THREE.Object3D();
let _debDirty = false;
// Una sola PointLight permanente en escena (intensity=0 en reposo): nunca cambia NUM_POINT_LIGHTS -> cero recompilación de shaders!
const _expLight = new THREE.PointLight(0xff7722, 0, 46, 1.4);
_expLight.position.set(0, -500, 0); scene.add(_expLight);
const expSlots = [];
{
  _debObj.scale.set(0, 0, 0); _debObj.updateMatrix();
  for (let i = 0; i < EXP_POOL; i++){
    const fire = new THREE.Mesh(_expGeo, new THREE.MeshBasicMaterial({ color: 0xff5a18, transparent: true, opacity: .9, depthWrite: false }));
    const core = new THREE.Mesh(_expGeo, new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .95, depthWrite: false }));
    const ring = new THREE.Mesh(_ringGeo, new THREE.MeshBasicMaterial({ color: 0xffaa38, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false }));
    fire.visible = core.visible = ring.visible = false;
    fire.frustumCulled = core.frustumCulled = ring.frustumCulled = false;
    scene.add(fire, core, ring);
    const debris = [];
    for (let k = 0; k < EXP_DEB; k++){
      _debMesh.setMatrixAt(i * EXP_DEB + k, _debObj.matrix);
      debris.push({ x: 0, y: -500, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0, rx: 0, ry: 0 });
    }
    expSlots.push({ active: false, fire, core, ring, debris, x: 0, y: 0, z: 0, t: 0 });
  }
  _debMesh.instanceMatrix.needsUpdate = true;
}
// alias para shadowTick (mantiene compatibilidad sin disparar recomputación innecesaria)
const explosions = { get length(){ return expSlots.some(s => s.active) ? 1 : 0; } };
function explodeAt(x, y, z, broadcast = true){
  // reutilizar slot libre (o el más viejo si hay más de EXP_POOL a la vez)
  let ex = expSlots.find(s => !s.active);
  if (!ex) ex = expSlots.reduce((a, b) => a.t > b.t ? a : b);
  ex.active = true; ex.t = 0; ex.x = x; ex.y = y; ex.z = z;
  ex.fire.position.set(x, y, z); ex.fire.scale.setScalar(.7); ex.fire.material.opacity = .9; ex.fire.visible = true;
  ex.core.position.set(x, y, z); ex.core.scale.setScalar(.4); ex.core.material.opacity = .95; ex.core.visible = true;
  ex.ring.position.set(x, Math.max(ROAD_Y + ruralReliefY(x, z) + .08, y - .5), z); ex.ring.scale.setScalar(1); ex.ring.material.opacity = .75; ex.ring.visible = true;
  for (let k = 0; k < EXP_DEB; k++){
    const a = (k / EXP_DEB) * Math.PI * 2 + Math.random() * .4, sp = 5 + Math.random() * 11;
    const d = ex.debris[k];
    d.x = x; d.y = y + .2; d.z = z;
    d.vx = Math.cos(a) * sp; d.vy = 5 + Math.random() * 9; d.vz = Math.sin(a) * sp;
    d.ax = 0; d.ay = 0; d.rx = (Math.random() - .5) * 14; d.ry = (Math.random() - .5) * 14;
  }
  _debDirty = true;
  for (let k = 0; k < 2; k++) emitSparks(x, y, z, Math.cos(k * 3.1), Math.sin(k * 3.1), 16);
  for (let k = 0; k < 14; k++) emitSmoke(x + (Math.random() - .5) * 2.6, y + Math.random() * 1.6, z + (Math.random() - .5) * 2.6, true);
  const dCam = Math.hypot(pos.x - x, pos.z - z);
  if (dCam < 130){
    const k = Math.max(.18, 1 - dCam / 130);
    audio.playExplosion(k);
    camShake = Math.min(1.6, camShake + 1.4 * k);
  }
  if (broadcast) mp.broadcastSfx('explode', x, z, 1, y);
  if (!broadcast && safeFromOthers()) return;   // explosión de otro y estoy protegido: se ve pero no me tira
  // Si estabas pilotando el helicóptero o parado muy cerca, salís volando en ragdoll
  if (flying && Math.hypot(heli.x - x, heli.z - z) < 5){
    exitHeli(true);
    triggerRagdoll((Math.random() - .5) * 10 + 4, 8.5, (Math.random() - .5) * 10 + 4, 11);
    hurtPlayer(30);
  } else if (!driving && !flying && !riding && dCam < 10.5 && !(ADMIN.on && ADMIN.noclip)){
    const dx = pos.x - x || 1, dz = pos.z - z || 0, dl = Math.hypot(dx, dz) || 1;
    const f = Math.max(.35, 1 - dCam / 10.5);
    triggerRagdoll((dx / dl) * 14 * f, 7.5 * f + 2, (dz / dl) * 14 * f, 10);
    hurtPlayer(75 * f);
  }
}

// ---- Ragdoll articulado de 6 cuerpos (cannon-es) al ser atropellado, tirarte rápido o explotar ----
const matRag = new CANNON.Material('rag');
world.addContactMaterial(new CANNON.ContactMaterial(matGround, matRag, { friction: .55, restitution: .22 }));
world.addContactMaterial(new CANNON.ContactMaterial(matRamp, matRag, { friction: .45, restitution: .2 }));
world.addContactMaterial(new CANNON.ContactMaterial(matChassis, matRag, { friction: .35, restitution: .38 }));
const rag = { active: false, t: 0, stillT: 0, cd: 0, parts: [], constraints: [], torso: null, landed: false, landT: 0 };
// vida del jugador a pie: a 0 quedás desmayado en ragdoll y al levantarte volvés con la vida llena
function hurtPlayer(d, kx = 0, kz = 0){
  if (d <= 0 || (ADMIN.on && ADMIN.noclip)) return;
  plHp = Math.max(0, plHp - d); hpCalmT = 6;
  if (plHp <= 0 && !rag.active && !driving && !flying && !riding) triggerRagdoll(kx * 8, 4.5, kz * 8, 8);
}
function endRagdoll(){
  if (!rag.active) return;
  if (rag.torso){
    const tp = rag.torso.position;
    pos.set(tp.x, Math.max(groundY(tp.x, tp.z, tp.y), ROAD_Y + ruralReliefY(tp.x, tp.z)), tp.z);
  }
  for (const ct of rag.constraints) world.removeConstraint(ct);
  for (const pt of rag.parts){
    if (world.bodies.includes(pt.body)) world.removeBody(pt.body);
    scene.remove(pt.mesh);
    pt.mesh.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  }
  for (const m of rag.av?._mats || []) { m.map?.dispose?.(); m.dispose(); }
  rag.av = null;
  rag.parts = []; rag.constraints = []; rag.torso = null; rag.active = false; rag.cd = .7; rag.landed = false; rag.landT = 0;
  vel.set(0, 0); vy = 0; onGround = true; P.g.visible = true; jumpBuf = 0; flip = null;
  if (plHp <= 0){ plHp = 100; hpCalmT = 0; }   // te levantás después de desmayarte
  protT = Math.max(protT, 3);   // 3 s para salir de ahí sin que te vuelvan a tirar
  collide();
}
// tilt: arranca inclinado hacia atrás ese ángulo (backflip fallido, cayéndote de cabeza a mitad de la vuelta)
function triggerRagdoll(ivx, ivy, ivz, spin = 7, tilt = 0){
  if (rag.active){
    if (rag.torso){ rag.torso.wakeUp(); rag.torso.velocity.set(ivx, Math.max(3, ivy), ivz); }
    rag.stillT = 0; rag.landed = false; rag.landT = 0;
    return;
  }
  closePaintMenu(false);
  emoWheel?.close();
  prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false; P.g.visible = false; bhopHud.style.display = 'none';
  vel.set(0, 0); vy = 0; flip = null;
  // el ragdoll es una copia de TU personaje (cuerpo, ropa y accesorios) partida en 6 pedazos
  const ra = buildAvatar(THREE, lam, P.look || LOOK_DEFAULT);
  rag.av = ra;
  const sc = ra.g.scale.x, D = ra.dims;
  const bx0 = pos.x, by0 = Math.max(pos.y, groundY(pos.x, pos.z, pos.y)) + .08, bz0 = pos.z;
  ensureTerrainAt(bx0, bz0);
  const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, facing, 0, 'YXZ')), piv = tilt ? .9 : 0, _o = new THREE.Vector3();
  // saca una parte del personaje y la centra en su pedazo de física
  const piece = (obj, cx, cy) => { obj.parent?.remove(obj); obj.position.x -= cx; obj.position.y -= cy; const w = new THREE.Group(); w.add(obj); return w; };
  const mkPart = (w, h, d, mass, lx, ly, lz, mesh) => {
    const body = new CANNON.Body({ mass, material: matRag, linearDamping: .16, angularDamping: .32 });
    body.collisionFilterMask = ~2;
    body.addShape(new CANNON.Box(new CANNON.Vec3(w * sc / 2, h * sc / 2, d * sc / 2)));
    _o.set(lx * sc, ly * sc - piv, lz * sc).applyQuaternion(q0);
    body.position.set(bx0 + _o.x, by0 + piv + _o.y, bz0 + _o.z);
    body.quaternion.set(q0.x, q0.y, q0.z, q0.w);
    body.velocity.set(ivx + (Math.random() - .5) * 1.4, ivy + (Math.random() - .5) * 1.2, ivz + (Math.random() - .5) * 1.4);
    body.angularVelocity.set((Math.random() - .5) * spin, (Math.random() - .5) * spin, (Math.random() - .5) * spin);
    body.kind = 'rag';
    world.addBody(body);
    mesh.scale.setScalar(sc);
    mesh.castShadow = true;
    scene.add(mesh);
    rag.parts.push({ body, mesh });
    return body;
  };
  const hc = 1.47 + .16 * D.hs;   // centro de la cabeza
  const headG = piece(ra.head, 0, hc);
  const armRG = piece(ra.armR, -D.ax, 1.06), armLG = piece(ra.armL, D.ax, 1.06);
  const legRG = piece(ra.legR, -D.lx, .4), legLG = piece(ra.legL, D.lx, .4);
  const torsoG = piece(ra.body, 0, 1.08);   // lo que queda: torso, cuello, espalda y cintura
  const torso = mkPart(D.tw, .74, D.td, 32, 0, 1.08, 0, torsoG);
  const head = mkPart(.3 * D.hs, .34 * D.hs, .3 * D.hs, 6, 0, hc, 0, headG);
  const armR = mkPart(D.armT, .7, D.armT + .03, 5, -D.ax, 1.06, 0, armRG);
  const armL = mkPart(D.armT, .7, D.armT + .03, 5,  D.ax, 1.06, 0, armLG);
  const legR = mkPart(D.legW, .8, D.legW + .02, 11, -D.lx, .4, 0, legRG);
  const legL = mkPart(D.legW, .8, D.legW + .02, 11,  D.lx, .4, 0, legLG);
  const join = (bA, pA, bB, pB) => {
    const ct = new CANNON.ConeTwistConstraint(bA, bB, {
      pivotA: new CANNON.Vec3(pA[0] * sc, pA[1] * sc, pA[2] * sc),
      pivotB: new CANNON.Vec3(pB[0] * sc, pB[1] * sc, pB[2] * sc),
      axisA: new CANNON.Vec3(0, 1, 0), axisB: new CANNON.Vec3(0, 1, 0),
      angle: 1.05, twistAngle: .55,
    });
    world.addConstraint(ct);
    rag.constraints.push(ct);
  };
  join(torso, [0, .39, 0], head, [0, 1.47 - hc, 0]);
  join(torso, [-D.ax, .32, 0], armR, [0, .34, 0]);
  join(torso, [ D.ax, .32, 0], armL, [0, .34, 0]);
  join(torso, [-D.lx, -.28, 0], legR, [0, .4, 0]);
  join(torso, [ D.lx, -.28, 0], legL, [0, .4, 0]);
  rag.torso = torso; rag.active = true; rag.t = 0; rag.stillT = 0; rag.landed = false; rag.landT = 0;
  audio.playCrash(Math.min(.9, Math.hypot(ivx, ivz) / 22 + .25), false);
  camShake = Math.min(1.2, camShake + .55);
}
function updateRagdoll(dt){
  if (!rag.active || !rag.torso) return;
  rag.t += dt;
  for (const pt of rag.parts){
    pt.mesh.position.set(pt.body.position.x, pt.body.position.y, pt.body.position.z);
    pt.mesh.quaternion.set(pt.body.quaternion.x, pt.body.quaternion.y, pt.body.quaternion.z, pt.body.quaternion.w);
  }
  const tp = rag.torso.position;
  pos.set(tp.x, Math.max(groundY(tp.x, tp.z, tp.y), tp.y - .7), tp.z);
  // sigue en ragdoll hasta tocar el piso (o un techo / un auto) y, desde ahí, a los 3 s te podés levantar con Espacio
  const spd = rag.torso.velocity.length();
  if (!rag.landed){
    const near = tp.y - groundY(tp.x, tp.z, tp.y + .5) < .75;
    rag.stillT = (spd < 1.2 && rag.t > .5) ? rag.stillT + dt : 0;
    if ((near && rag.t > .15) || rag.stillT > .3) rag.landed = true;
  } else rag.landT += dt;
  if (rag.landed && rag.landT >= 3 && keys.Space) endRagdoll();
  else if (tp.y < -60 || rag.t > 40) endRagdoll();   // por si cayó fuera del mundo o quedó trabado
}

// Daño: choques de más de 10 km/h, caídas fuertes y vuelcos. La chapa se va oscureciendo; a 0 el auto queda roto.
// Cada auto aguanta distinto (la Ranger es un tanque, el 12 se abolla más).
const BODY_DMG = new THREE.Color(0x3a3020), _bodyCol = new THREE.Color();
function refreshCarPaint(target){
  if (!target) return;
  const base = target.previewColor || target.raceColor || target.paintColor || target.def.color;   // previewColor: el que se está mirando en el taller
  target.model.bodyMat.color.copy(_bodyCol.set(base)).lerp(BODY_DMG, (1 - target.state.hp / 100) * .6);
}
function setCarColor(target, hex){
  if (!target) return;
  target.paintColor = hex || null;
  if (hex) PAINT_SAVED[target.key] = hex; else delete PAINT_SAVED[target.key];
  savePaints();
  refreshCarPaint(target);
}
function damageCar(d, target = cur){
  if (!target || d <= 0 || (ADMIN.on && ADMIN.inf)) return;
  target.state.hp = Math.max(0, target.state.hp - d * target.def.dmg * dmgMult);
  refreshCarPaint(target);
  if (target.state.hp <= 0) target.state.broken = true;
  if (target.def.f1) f1Wings(target, null, 0);
}
// F1: un golpe fuerte con la trompa o con la cola arranca ese alerón (sale volando); muy dañado se caen solos.
// Sin alerón adelante dobla mucho menos; sin el de atrás la cola se va y no hay DRS
function f1Wings(c, hit, kmh){
  if (!c.def.f1 || dmgMult <= 0 || (ADMIN.on && ADMIN.inf)) return;
  const ch = c.chassis; let lose = 0;
  if (hit && kmh > 38){
    const lz = ch.quaternion.inverse().vmult(new CANNON.Vec3(hit.x - ch.position.x, hit.y - ch.position.y, hit.z - ch.position.z)).z;
    if (lz > 1.6) lose |= 1; else if (lz < -1.8) lose |= 2;
  }
  if (c.state.hp < 30) lose |= 1;
  if (c.state.hp < 10) lose |= 2;
  lose &= ~(c.wing | 0);
  if (!lose) return;
  c.wing = (c.wing | 0) | lose;
  const v = ch.velocity, r = () => (Math.random() - .5) * 5;
  if (lose & 1) f1.fling(c.model.fw, v.x * .55 + r(), 2.5 + Math.random() * 3, v.z * .55 + r());
  if (lose & 2) f1.fling(c.model.rw, v.x * .45 + r(), 3.5 + Math.random() * 3, v.z * .45 + r());
  c.model.setWings(c.wing);
  if (lose & 2) c.drsOpen = false;
  if (c === cur && driving) toast(lose & 1 ? '💥 ¡Perdiste el alerón delantero! Dobla mucho menos' : '💥 ¡Perdiste el alerón trasero! Sin DRS y la cola se va');
}
function f1Fix(c){ if (c?.def.f1){ c.wing = 0; c.drsOpen = false; c.model.setWings(0); } }
function repairCar(target = cur){
  if (!target) return;
  target.state.hp = 100; target.state.broken = false; target.state.drowned = false; f1Fix(target);
  if (target.state.flip) placeCar(target.state.x, Math.max(target.state.y, ROAD_Y + ruralReliefY(target.state.x, target.state.z)) + .4, target.state.z, target.state.h, target);
  refreshCarPaint(target);
}

// Manejo: acelerador y freno sobre las ruedas con tracción, volante en las de adelante; todo lo demás lo calcula el motor de física.
// Corre para todos los autos (los estacionados quedan con el freno de mano puesto, apoyados y se pueden empujar).
const FWD_SIGN = -1, STEER_SIGN = 1;   // convenciones de cannon-es: fuerza negativa = adelante
const TUNE = { crashFric: .06, spinMax: 6.0, flipTorque: 20000, flipRoof: 1.9, rollSpan: 55 };
const DRIVEN = { fwd: [0, 1], rwd: [2, 3], awd: [0, 1, 2, 3] };
function controlCar(c, dt, me){
  const d = c.def, s = c.state, ch = c.chassis, vh = c.vehicle;
  const flipped = s.flip !== 0, dead = s.broken, ctl = me && !flipped && !dead && !raceLock;
  // mando: gatillos y stick analógicos (si no se tocan, manda el teclado)
  const pad = ctl ? gamepad?.drive : null;
  const thr = ctl ? (pad?.thr != null ? pad.thr : (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0)) : 0;
  const st = ctl ? (pad?.st != null ? pad.st : (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0)) : 0;
  // volante: con el teclado gira de a poco (un toque corto dobla poquito, mantener dobla a fondo) y vuelve solo al centro;
  // con el stick es proporcional. Así no hace falta ir corrigiendo en zigzag
  { const k = c.stIn || 0;
    if (pad?.st != null) c.stIn = st;
    else { const rate = st === 0 ? 7 : st * k < 0 ? 10 : d.bike ? 3.4 : 2.6, dv = st - k; c.stIn = Math.abs(dv) <= rate * dt ? st : k + Math.sign(dv) * rate * dt; } }
  const stv = c.stIn;
  const hand = me && !flipped && (!!keys.Space || raceLock || !!ruanos?.isOpen);
  ch.quaternion.vmult(new CANNON.Vec3(0, 0, 1), _fwd); ch.quaternion.vmult(new CANNON.Vec3(0, 1, 0), _up);
  const speed = ch.velocity.dot(_fwd);
  // volcado (de costado o de techo) y casi quieto: A / D lo hacen rolar para volver a ponerlo sobre las ruedas, como en el GTA V
  const wheelsOn = vh.wheelInfos.filter(w => w.isInContact).length;
  s.flipInput = me && !dead && _up.y < .7 && ch.velocity.length() < 6 && wheelsOn < 3 ? (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) : 0;
  s.flipping = Math.max(0, s.flipping - dt);
  const noFuel = s.fuel <= 0;
  // turbo: solo los autos que lo tienen; recarga ágil (8 s). Con menos del 25 % no se puede volver a tirar:
  // si ya venías tirando sigue hasta vaciarse, pero para arrancar otra vez hay que esperar a que pase el 25 %
  if (s.nitro <= 0) s.nitroLock = true; else if (s.nitro >= .25) s.nitroLock = false; else if (!s.turbo) s.nitroLock = true;
  const td = c.gameTurbo || c.customTurbo || d.turbo;   // turbo de fábrica, de minijuego o instalado en Los Ruanos Custom
  const turbo = !!(td && ctl && (keys.ShiftLeft || keys.ShiftRight) && thr > 0 && s.nitro > 0 && !s.nitroLock && !noFuel);
  s.turbo = turbo;
  if (td) s.nitro = turbo ? Math.max(0, s.nitro - dt / 4.2) : Math.min(1, s.nitro + dt / 8);
  // ---- motor y frenos arcade (respuesta inmediata y frenada firme) ----
  // carreras: rebufo y ayuda al último (races.js) suben la velocidad máxima y la fuerza del motor
  const rb = me && c.raceBoost && !noFuel ? c.raceBoost : null;
  if (d.bike && me && ((c.surfT = (c.surfT || 0) - dt) <= 0)){ c.surfT = .12; const k = motos.suelo(s.x, s.z); c.sv = d.sv[k]; c.sg = d.sg[k]; }   // las motos cambian mucho según el piso
  // F1: DRS (Shift). En carrera solo en las zonas de DRS y si la carrera lo habilita (races.js pone c.drsAllow);
  // afuera de las carreras se abre con Shift en las rectas. Se cierra al frenar, al soltar fuera de la zona o si no hay alerón trasero
  if (d.f1){
    const sh = ctl && (keys.ShiftLeft || keys.ShiftRight);
    if (!ctl || thr < 0 || (c.wing & 2) || noFuel) c.drsOpen = false;
    else if (c.drsAllow == null) c.drsOpen = sh && speed > 22 && Math.abs(stv) < .5;
    else if (!c.drsAllow) c.drsOpen = false;
    else if (sh) c.drsOpen = true;
    s.turbo = !!(c.drsOpen || turbo);   // así lo ven los demás (la aleta abierta o turbo custom)
  }
  const f1k = d.f1 ? (c.drsOpen ? 1.085 : 1) * (c.wing & 2 ? 1.03 : 1) : 1;
  const vmax = (noFuel ? 5 : turbo ? td.vmax : d.vmax) * (rb ? rb.v : 1) * (d.bike ? c.sv ?? 1 : 1) * f1k;
  const brkPow = 195 * (d.brakeK || 1) * d.mass / 1150;
  let force = 0, brake = 0, braking = false;
  if (thr > 0){ if (speed < -.4){ brake = brkPow * 1.15; braking = true; } else if (speed < vmax) force = (noFuel ? 900 : d.engine * (turbo ? td.k : 1) * (rb ? rb.f : 1) * (c.drsOpen ? 1.12 : 1)) * Math.max(.35, 1 - Math.pow(Math.max(0, speed) / vmax, 3.2)); }   // salida picante y empuje parejo hasta el tope
  else if (thr < 0){ if (speed > .4){ brake = brkPow; braking = true; } else if (speed > -15) force = -d.engine * .62 * (rb && rb.r ? rb.r : 1); }   // rb.r: reversa más ágil (fútbol con autos)
  else brake = me ? 5.5 * d.mass / 1150 : 85 * d.mass / 1150;   // sin acelerar: frena suave; estacionado: freno de mano puesto
  if (thr && Math.abs(thr) < 1){ force *= Math.abs(thr); brake *= Math.max(.15, Math.abs(thr)); }   // gatillos del mando: acelerar y frenar de a poco
  if (dead) brake = 65 * d.mass / 1150;
  c.braking = braking;
  const drv = DRIVEN[d.drive];
  for (let i = 0; i < 4; i++){
    vh.setBrake(brake, i);
    vh.applyEngineForce(drv.includes(i) ? FWD_SIGN * force / drv.length : 0, i);
  }
  // agarre por eje; con el freno de mano (Espacio) la cola derrapa suave sin clavar el auto en seco si estás doblando
  const rollK = d.roll + d.rollFast * Math.min(1, Math.max(0, (Math.abs(speed) * 3.6 - d.rollFrom) / TUNE.rollSpan));
  const handBrk = (hand && st !== 0 && speed > 5) ? 108 * d.mass / 1150 : 155 * d.mass / 1150;
  const wg = ctx.weather ? ctx.weather.getVehicleGrip() : null;
  vh.wheelInfos.forEach((w, i) => { const rear = i > 1; w.frictionSlip = (rear ? (hand ? d.hand : d.gripR) * (c.wing & 2 ? .8 : 1) : d.gripF * (c.wing & 1 ? .7 : 1)) * (d.bike ? c.sg ?? 1 : 1) * (wg ? (rear ? wg.r : wg.f) : 1); w.rollInfluence = rollK; if (rear && hand) vh.setBrake(Math.max(brake, handBrk), i); });
  // volante progresivo: ágil en ciudad y más preciso/suave arriba de 200-250+ km/h (incl. F1) para no sobregirar al corregir en recta
  // moto: mayor capacidad de giro lateral y respuesta más ágil de manubrio. Shift: willy
  const absSpd = Math.abs(speed);
  const minSteer = absSpd > 55 ? Math.max(.055, .19 - (absSpd - 55) * .0038) : .19;
  const maxSteer = d.bike
    ? Math.min(d.steer, Math.atan(d.lat * 1.28 * (c.sg ?? 1) * d.L / Math.max(1, speed * speed)))
    : Math.max(minSteer * .8, d.steer / (1 + absSpd * .058));   // a más velocidad, menos volante: un toque a 100 km/h ya no te cruza el auto
  const steerRate = d.bike ? 8.2 : st ? (absSpd > 50 ? Math.max(4.5, 11.5 - (absSpd - 50) * .18) : 11.5) : 16.5;
  s.steer += (stv * maxSteer - s.steer) * (1 - Math.exp(-steerRate * dt));
  if (d.bike){
    const up = ctl && thr > 0 && (keys.ShiftLeft || keys.ShiftRight) && speed > 2.5 && wheelsOn > 1 && !noFuel ? d.wheelie : 0;
    s.wheelie = (s.wheelie || 0) + (up - (s.wheelie || 0)) * (1 - Math.exp(-(up ? 4 : 7) * dt)); s.flipInput = 0;
  }
  vh.setSteeringValue(STEER_SIGN * s.steer, 0); vh.setSteeringValue(STEER_SIGN * s.steer, 1);
  if (me){   // nafta: tanque lleno ≈ 9 km, el turbo gasta más
    s.fuel = Math.max(0, s.fuel - Math.abs(speed) * dt / 9000 * (turbo ? 2.5 : 1));
    const refuel = !!(nearPump() && Math.abs(speed) < 1.5 && keys.KeyF && s.fuel < .999);
    if (refuel) s.fuel = Math.min(1, s.fuel + dt * .2);
    c.refueling = refuel;
    if (ADMIN.on && ADMIN.inf){ s.fuel = 1; s.nitro = 1; }
  } else {
    c.refueling = false;
  }
  c.thr = thr;
  c.stInput = stv;
  c.hand = hand;
}
function afterStep(c, dt, me){
  const d = c.def, s = c.state, ch = c.chassis, vh = c.vehicle, M = c.model;
  ch.quaternion.vmult(new CANNON.Vec3(0, 0, 1), _fwd); ch.quaternion.vmult(new CANNON.Vec3(0, 1, 0), _up);
  const speed = ch.velocity.dot(_fwd);
  s.hitCd = Math.max(0, s.hitCd - dt);
  if (me){
    // ---- golpes: chispas, sacudón, sonido y daño (mutuo si chocan dos autos) ----
    let worst = null, worstRemote = null;
    if (c.keepRemoteHits) for (const h of c.hits) if (h.peerId) c.rHits.push({ peerId: h.peerId, x: h.x, y: h.y, z: h.z, imp: h.imp, mvx: s.vx, mvz: s.vz });   // derby: quién me pegó, dónde y velocidad pre-choque
    for (const h of c.hits){
      if (!worst || h.imp > worst.imp) worst = h;
      if (h.peerId && (!worstRemote || h.imp > worstRemote.imp)) worstRemote = h;
    }
    if (!raceLock && worstRemote && worstRemote.imp * 3.6 > 7){
      mp.sendVehicleHit(worstRemote.peerId, {
        vx: ch.velocity.x, vy: ch.velocity.y, vz: ch.velocity.z,
        px: worstRemote.x, py: worstRemote.y, pz: worstRemote.z,
        mass: ch.mass, imp: worstRemote.imp,
      });
    }
    if (worst){
      const kmh = worst.imp * 3.6, piso = worst.kind === 'piso' || worst.kind === 'vereda' || worst.kind === 'rampa';
      if (!piso && kmh > 10 && s.hitCd <= 0){
        emitSparks(worst.x, worst.y, worst.z, worst.nx, worst.nz, kmh / 6);
        camShake = Math.min(1.2, camShake + kmh / 60);
        audio.playCrash(Math.min(1.3, kmh / 55), true);
        mp.broadcastSfx('crash', worst.x, worst.z, Math.min(1.3, kmh / 55));
        const dmg = (kmh - 10) * .55;
        damageCar(dmg, c); s.hitCd = .25; f1Wings(c, worst, kmh);
        // Si chocó contra otro auto local, se dañan los dos
        if (worst.kind === 'auto' && worst.otherBody){
          const other = cars.find(v => v.chassis === worst.otherBody);
          if (other && other !== c && other.state.hitCd <= 0){
            damageCar(dmg, other); f1Wings(other, worst, kmh);
            other.state.hitCd = .25;
          }
        }
      } else if (piso && worst.imp > 2){   // la carrocería golpeó el piso (caída fuerte, vuelco, panza en un cordón)
        camShake = Math.min(1.2, camShake + worst.imp * .08);
        if (worst.imp > 7 && s.hitCd <= 0){
          emitSparks(worst.x, worst.y, worst.z, worst.nx, worst.nz, worst.imp);
          audio.playCrash(Math.min(1.1, worst.imp / 11), true);
          damageCar((worst.imp - 7) * 4, c); s.hitCd = .25;
        } else if (worst.imp > 3 && s.hitCd <= 0){
          audio.playBump(Math.min(.9, worst.imp / 7));
          s.hitCd = .16;
        }
      }
    }
    if (d.bike && driving && worst && !raceLock){
      const piso = worst.kind === 'piso' || worst.kind === 'vereda' || worst.kind === 'rampa';
      if (worst.imp > (piso ? (c.key === 'tornado' ? 14 : 11) : 8.5)){ fallOff(worst.imp); me = false; }
    }
    // sacudón de la suspensión (cordones, pozos, caídas)
    let jolt = 0;
    vh.wheelInfos.forEach((w, i) => { if (s.susPrev) jolt += Math.abs(w.suspensionLength - s.susPrev[i]); });
    s.susPrev = vh.wheelInfos.map(w => w.suspensionLength);
    if (driving && jolt > .05){
      camShake = Math.min(1.2, camShake + jolt * 2.2);
      if (jolt > .14) audio.playBump(Math.min(.85, jolt * 2.4));
    }
  }
  // ---- estado ----
  const p = ch.position;
  s.x = p.x; s.z = p.z; s.y = p.y - d.chY; s.vx = ch.velocity.x; s.vz = ch.velocity.z;
  if (Math.hypot(_fwd.x, _fwd.z) > .2) s.h = Math.atan2(_fwd.x, _fwd.z);
  s.speed = speed; s.slip = ch.velocity.dot(ch.quaternion.vmult(new CANNON.Vec3(1, 0, 0)));
  // volcado: si quedó de costado o panza arriba y casi quieto, se avisa (A / D lo dan vuelta)
  s.flipT = _up.y < .4 && ch.velocity.length() < 2.5 ? s.flipT + dt : 0;
  if (s.flipT > .8 && !s.flip){ s.flip = 1; if (me) damageCar(15); }
  if (s.flip && _up.y > .8) s.flip = 0;
  // ---- dibujo: la carrocería copia el cuerpo físico; ruedas, suspensión y volante ----
  _q.set(ch.quaternion.x, ch.quaternion.y, ch.quaternion.z, ch.quaternion.w);
  M.g.quaternion.copy(_q);
  _off.set(0, -d.chY, 0).applyQuaternion(_q);
  M.g.position.set(p.x + _off.x, p.y + _off.y, p.z + _off.z);
  if (d.bike){ for (const w of M.wheels) w.rotation.x += speed * dt / d.wheelR; motos.draw(c, dt, (c === cur && driving) || share.hasRiders(c.uid), groundY(p.x, p.z, s.y)); }
  else M.wheels.forEach((w, i) => { w.rotation.x += speed * dt / d.wheelR; w.parent.position.y = d.chY + d.conn - vh.wheelInfos[i].suspensionLength; });
  for (const f of M.fronts) f.rotation.y = s.steer;
  const fire = s.turbo || !!(c.raceBoost && c.raceBoost.fx);   // llamas también con el rebufo activo
  for (const f of M.flames){ f.visible = fire; if (fire){ const k = .8 + Math.random() * .6; f.scale.set(1, 1, k); } }
  if (M.setDrs){   // F1: la aleta del DRS se abre y la luz de lluvia titila al levantar el pie
    M.setDrs(!!c.drsOpen);
    M.rain.visible = !(me && (c.thr || 0) <= 0 && Math.abs(speed) > 12) || performance.now() % 260 < 130;
  }
  if (me){
    // marcas de las gomas y chirrido cuando patinan o con el freno de mano
    const slide = vh.wheelInfos[2].skidInfo < .6 || vh.wheelInfos[3].skidInfo < .6;
    const skidding = driving && (slide || (c.hand && Math.abs(speed) > 4)) && vh.wheelInfos[2].isInContact && !c.wet;   // en el agua no quedan marcas
    c.skidLvl = skidding ? Math.min(1, (Math.abs(s.slip) * .16 + (c.hand ? .55 : .25)) * Math.min(1, Math.abs(speed) / 6)) : 0;
    if (skidding){
      const ang = Math.atan2(s.vx, s.vz), sp = Math.hypot(s.vx, s.vz);
      if (d.bike){ const a = vh.wheelInfos[2].raycastResult.hitPointWorld; addSkid(a.x - Math.cos(s.h) * d.wx, a.y, a.z + Math.sin(s.h) * d.wx, ang, sp * dt + .15); }
      else for (const i of [2, 3]){ const t = vh.wheelInfos[i].raycastResult.hitPointWorld; addSkid(t.x, t.y, t.z, ang, sp * dt + .15); }
    }
    if (driving){ facing = s.h; pos.set(s.x, s.y, s.z); }
  }
  // Tierra levantada en calles de tierra y piedritas saltando en calles de ripio
  if (!c.wet && vh.wheelInfos[2].isInContact){
    const sp = Math.hypot(s.vx, s.vz);
    if (sp > 3.5){
      const rSurf = roadSurfaceAt(s.x, s.z);
      if (rSurf === 'dirt' || rSurf === 'gravel'){
        const bx = -s.vx / sp, bz = -s.vz / sp;
        const boost = 1 + (c.skidLvl || 0) * 1.4;
        const wIdx = d.bike ? [2] : [2, 3];
        if (rSurf === 'dirt'){
          c.dustAcc = (c.dustAcc || 0) + dt * Math.min(28, sp * 1.05 * boost);
          while (c.dustAcc >= 1){
            c.dustAcc -= 1;
            const wi = wIdx[(Math.random() * wIdx.length) | 0];
            const hp = vh.wheelInfos[wi].raycastResult.hitPointWorld;
            const wx = d.bike ? hp.x - Math.cos(s.h) * d.wx : hp.x;
            const wz = d.bike ? hp.z + Math.sin(s.h) * d.wx : hp.z;
            emitDust(wx, hp.y, wz, bx, bz, sp, false);
          }
        } else {
          c.pebAcc = (c.pebAcc || 0) + dt * Math.min(44, sp * 1.75 * boost);
          while (c.pebAcc >= 1){
            c.pebAcc -= 1;
            const wi = wIdx[(Math.random() * wIdx.length) | 0];
            const hp = vh.wheelInfos[wi].raycastResult.hitPointWorld;
            const wx = d.bike ? hp.x - Math.cos(s.h) * d.wx : hp.x;
            const wz = d.bike ? hp.z + Math.sin(s.h) * d.wx : hp.z;
            emitPebble(wx, hp.y, wz, bx, bz, sp);
          }
          if (sp > 9.5){
            c.dustAcc = (c.dustAcc || 0) + dt * Math.min(12, (sp - 8) * .45 * boost);
            while (c.dustAcc >= 1){
              c.dustAcc -= 1;
              const wi = wIdx[(Math.random() * wIdx.length) | 0];
              const hp = vh.wheelInfos[wi].raycastResult.hitPointWorld;
              const wx = d.bike ? hp.x - Math.cos(s.h) * d.wx : hp.x;
              const wz = d.bike ? hp.z + Math.sin(s.h) * d.wx : hp.z;
              emitDust(wx, hp.y, wz, bx, bz, sp, true);
            }
          }
        }
      }
    }
  }
}
function updateCar(dt){
  for (const c of cars){ controlCar(c, dt, c === cur && driving); riverCar(c, dt); }
  syncAllTerrainPatches();
  const hx2 = heli.spawned ? heliBody.position.x : null, hz2 = heli.spawned ? heliBody.position.z : null;
  if (flying) streamStatics(heliBody.position.x, heliBody.position.z, false, chassis ? chassis.position.x : null, chassis ? chassis.position.z : null);
  else if (chassis) streamStatics(chassis.position.x, chassis.position.z, false, hx2, hz2);
  else streamStatics(pos.x, pos.z, false, hx2, hz2);
  if (chassis) streamRaceWalls(chassis.position.x, chassis.position.z);
  for (const c of cars) c.hits = [];
  world.step(1 / 60, dt, 5);
  for (const c of cars) afterStep(c, dt, c === cur);
}
// Plazas interactivas en el playón de la Shell: los autos NO spawnean por defecto; hay que acercarse y apretar E para sacarlos
const SHELL_BAYS = [
  { key: 'kangoo', short: 'KANGOO',     x: 55.3, z: -599.5, h: Math.PI },
  { key: 'r12',    short: 'RENAULT 12', x: 58.4, z: -599.5, h: Math.PI },
  { key: 'supra',  short: 'SUPRA MK4',  x: 61.5, z: -599.5, h: Math.PI },
  { key: 'ranger', short: 'RANGER 4×4', x: 64.8, z: -599.2, h: Math.PI },
  // las motos esperan paradas en la vereda del taller de Mario (Monguillot), mirando a la calle
  { key: 'wave',    moto: true, x: -27.0, z: -431.8, h: Math.PI + .12 },
  { key: 'r6',      moto: true, x: -28.7, z: -431.8, h: Math.PI + .12 },
  { key: 'tornado', moto: true, x: -32.3, z: -431.8, h: Math.PI + .12 },
];
const MOTO_BAYS = SHELL_BAYS.filter(b => b.moto);
// la moto de muestra se ve mientras nadie la sacó; cuando se la llevan, a los 8 segundos Mario saca otra igual
function updateMotoBays(dt){
  if (Math.abs(pos.x + 29) + Math.abs(pos.z + 432) > 420){ for (const b of MOTO_BAYS) b.wait = Math.max(0, (b.wait || 0) - dt); return; }
  for (const b of MOTO_BAYS){
    if (!b.show){
      b.show = CAR_DEFS[b.key].make(); b.y = groundY(b.x, b.z); b.wait = 0;
      b.show.g.position.set(b.x, b.y, b.z); b.show.g.rotation.set(0, b.h, -.15); lod.addCar(b.key, b.show);
    }
    b.wait = bayTaken(b) ? 8 : Math.max(0, b.wait - dt);
    b.show.g.visible = b.wait <= 0;
  }
}
const bayCircles = () => MOTO_BAYS.filter(b => b.show?.g.visible).flatMap(b => [-.6, 0, .6].map(k => ({ x: b.x + Math.sin(b.h) * k, z: b.z + Math.cos(b.h) * k, y: b.y, r: .68 })));
const bayVisuals = new THREE.Group();
scene.add(bayVisuals);
{
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf4f2ea });
  const ringGeo = new THREE.RingGeometry(.72, .94, 28);
  const dotGeo = new THREE.CircleGeometry(.22, 16);
  for (const b of SHELL_BAYS){
    if (b.moto) continue;
    const bg = new THREE.Group();
    bg.position.set(b.x, ruralReliefY(b.x, b.z), b.z);
    // Líneas pintadas de la cochera (ancho 2.7 m × largo 5.4 m)
    for (const sx of [-1.35, 1.35]){
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(.1, 5.4).rotateX(-Math.PI / 2), lineMat);
      ln.position.set(sx, .092, 0); bg.add(ln);
    }
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .12).rotateX(-Math.PI / 2), lineMat);
    back.position.set(0, .092, 2.7); bg.add(back);
    // Cartel indicador atrás de la plaza (contra la línea de los garajes, no estorba al salir)
    const post = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.45, .08), lam({ color: 0x3b4046 }));
    post.position.set(0, .725, 3.05); post.castShadow = true; bg.add(post);
    signIn(bg, b.short, 0, 1.58, 2.98, 1.85, .44, '#1b2838', '#f2c21b', Math.PI);
    // Anillo interactivo pulsante en el suelo (se oculta mientras el auto está estacionado en la plaza)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf2c21b, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, .105, -.35);
    const dot = new THREE.Mesh(dotGeo, ringMat);
    dot.rotation.x = -Math.PI / 2; dot.position.set(0, .106, -.35);
    bg.add(ring, dot);
    b.ring = ring; b.dot = dot; b.ringMat = ringMat;
    bayVisuals.add(bg);
  }
  anims.push(t => {
    for (let i = 0; i < SHELL_BAYS.length; i++){
      const b = SHELL_BAYS[i]; if (b.moto) continue;
      const occupied = bayTaken(b);
      b.ring.visible = b.dot.visible = !occupied;
      if (!occupied){
        const p = .92 + Math.sin(t * 3.2 + i * .9) * .1;
        b.ring.scale.set(p, p, 1);
        b.ringMat.opacity = .55 + Math.sin(t * 3.2 + i * .9) * .25;
      }
    }
  });
}
// ¿hay un auto (de cualquiera) en la cochera?
function bayTaken(b){
  if (Math.abs(pos.x - b.x) + Math.abs(pos.z - b.z) > 600) return false;   // de tan lejos no se ve el aro
  const r = b.moto ? 1.2 : 3.4;
  for (const c of cars) if (Math.hypot(c.state.x - b.x, c.state.z - b.z) < r) return true;
  return mp.vehicleAt(b.x, b.z, r);
}
function nearBay(){
  let best = null, bd = 3.6;
  for (const b of SHELL_BAYS){
    if (Math.abs(pos.x - b.x) > 4 || Math.abs(pos.z - b.z) > 4 || bayTaken(b)) continue;
    const d = Math.hypot(pos.x - b.x, pos.z - b.z);
    if (b.moto && (d > 2.4 || !b.show?.g.visible)) continue;
    if (d < bd){ bd = d; best = b; best.dist = d; }
  }
  return best;
}
let bayCd = 0;
function spawnFromBay(b){
  if (performance.now() < bayCd) return;
  if (!cars.some(c => c.key === b.key && share.isFree(c, 8)) && !share.roomFor()){ toast('Ya hay demasiados autos afuera: usá alguno de los que están sueltos'); return; }
  bayCd = performance.now() + (mp.connected ? 2500 : 300);
  const c = getOrSpawnCar(b.key, b.x, b.z, b.h);
  if (b.moto){   // te subís directo a la que está parada ahí
    placeCar(b.x, b.y, b.z, b.h, c); b.wait = 8; b.show.g.visible = false;
    audio.playSpawn(); enterCar(c); yaw = b.h + Math.PI; mp.sendStateNow(); return;
  }
  // Si el jugador estaba parado justo en el medio de la plaza, correrlo al costado para que no se trabe
  if (Math.hypot(pos.x - b.x, pos.z - b.z) < 2.4){
    pos.set(b.x - (c.def.wx + 1.3), pos.y, b.z - .4);
    collide();
  }
  audio.playSpawn();
}

/* =========================================================
   Helicóptero Comunal (modelo 3D + física cannon-es + controles GTA)
   ========================================================= */
const {
  HELI, heli, heliBody, placeHeli, despawnHeli, repairHeli, damageHeli, setHeliColor, updateHeli, nearHeli, heliCircles
} = createHelicopter({
  THREE, CANNON, lam, scene, world, matGround, matRamp, matChassis, ROAD_Y,
  logoTex, emitSparks, emitSmoke,
  addCamShake: v => { camShake = Math.min(1.2, camShake + v); },
  isAdminInf: () => !!(ADMIN.on && ADMIN.inf),
  onCrash: (p, m) => { audio.playCrash(p, m); mp.broadcastSfx('crash', heli.x, heli.z, p); },
  onBump: k => audio.playBump(k),
  onRemoteCollide: (peerId, hit) => mp.sendVehicleHit(peerId, hit),
  onExplode: (x, y, z) => explodeAt(x, y, z, true),
  onPlaceHeli: (x, z) => ensureTerrainAt(x, z),
});
if (PAINT_SAVED.heli) setHeliColor(PAINT_SAVED.heli);
function clearAllVehicles(){
  closePaintMenu(false);
  if (riding) exitPassenger();
  if (driving) exitCar();
  if (flying) exitHeli();
  audio.setHorn(false);
  carHeadlight.intensity = 0;
  if (carHeadlight.parent) carHeadlight.parent.remove(carHeadlight, carHeadlight.target);
  for (const c of cars){
    try { c.vehicle.removeFromWorld(world); } catch (e) {}
    if (world.bodies.includes(c.chassis)) world.removeBody(c.chassis);
    lod.remove(c.model.g);
    scene.remove(c.model.g);
  }
  cars.length = 0;
  cur = car = CAR = chassis = vehicle = null;
  despawnHeli();
}

/* =========================================================
   Multijugador P2P (WebRTC sin servidor — Trystero/MQTT)
   ========================================================= */
let mpStatusCb = null;
// algunas carreras creadas se corren a otra hora: la cambia solo el que corre, y al terminar vuelve a la de la sala
let raceHour = null;   // { hour, paused, at }: la hora de la sala mientras tanto
const roomHour = () => ({ hour: (raceHour.hour + (raceHour.paused ? 0 : (performance.now() - raceHour.at) / 1000 * ctx.dayNight.state.speed)) % 24, paused: raceHour.paused });
function setRaceHour(h){
  const dn = ctx.dayNight; if (!dn || (h == null && !raceHour)) return;
  if (h == null){ const q = roomHour(); raceHour = null; dn.applyHour(q.hour); dn.state.paused = q.paused; }
  else { raceHour ||= { hour: dn.state.hour, paused: dn.state.paused, at: performance.now() }; dn.applyHour(h); dn.state.paused = true; }
  dn.updateLamps(pos.x, pos.z); updateSun(pos.x, pos.z, yaw);
}
// ¿está en otra partida que yo? (uno jugando y el otro no, o dos partidas distintas). Las carreras ya se fijan solas.
const otherGame = id => { const a = gameTag(), p = mp.getPeer(id), b = p && !p.oc.startsWith('carrera:') ? p.oc : ''; return (!!a || !!b) && a !== b; };
const heliUid = () => heli.spawned ? (heli.uid ||= share.newUid()) : (heli.uid = '');
const vehExtra = c => [+c.state.fuel.toFixed(2), Math.round(c.state.hp), (c.state.broken ? 1 : 0) | (c.state.drowned ? 2 : 0), +c.state.nitro.toFixed(1)];
let keybinds = null;
const voice = createVoiceChat({ toast: msg => toast(msg) });
const mp = createMultiplayer({
  THREE, CANNON, lam, scene, world, matChassis, logoTex, CAR_DEFS, audio,
  getLocalState: () => {
    if (rag.active && rag.torso) return { mode: 'rag', x: rag.torso.position.x, y: rag.torso.position.y, z: rag.torso.position.z, vx: rag.torso.velocity.x, vy: rag.torso.velocity.y, vz: rag.torso.velocity.z, q: { x: rag.torso.quaternion.x, y: rag.torso.quaternion.y, z: rag.torso.quaternion.z, w: rag.torso.quaternion.w }, facing, speed: rag.torso.velocity.length(), onGround: false };
    if (riding) return { mode: 'pass', uid: riding.uid, seat: riding.seat, carKey: riding.carKey || '', x: pos.x, y: pos.y, z: pos.z, vx: vel.x, vy: 0, vz: vel.y, facing, speed: vel.length(), onGround: false };
    if (flying) return { mode: 'heli', uid: heliUid(), vehColor: '#' + HELI.bodyMat.color.getHexString(), x: HELI.g.position.x, y: HELI.g.position.y, z: HELI.g.position.z, vx: heliBody.velocity.x, vy: heliBody.velocity.y, vz: heliBody.velocity.z, q: HELI.g.quaternion, facing: heli.h, speed: heli.speed, rpm: heli.rpm, onGround: heli.grounded };
    if (driving && cur) return { mode: 'car', uid: cur.uid, carKey: cur.key, vehColor: '#' + CAR.bodyMat.color.getHexString(), x: CAR.g.position.x, y: CAR.g.position.y, z: CAR.g.position.z, vx: chassis.velocity.x, vy: chassis.velocity.y, vz: chassis.velocity.z, q: CAR.g.quaternion, facing: car.h, speed: car.speed, steer: car.steer, turbo: car.turbo, wing: cur.wing || 0, onGround: true };
    return { mode: 'foot', x: pos.x, y: pos.y, z: pos.z, vx: vel.x, vy, vz: vel.y, facing, speed: vel.length(), onGround, prone, guard: !!inv?.guarding, tired: !!stTired, weapon: inv?.shownWeapon || '', ap: -pitch };
  },
  makeWeapon: id => WEAPONS[id] ? mountWeapon(THREE, lam, id) : null,   // el arma que tienen en la mano los demás
  onShot: (id, e) => onShot(id, e),
  onPunch: (id, e) => onPunched(id, e),
  // con la armería cerrada nadie tira: los tiros y cohetes que lleguen igual se ignoran
  onRemoteRocket: (x, y, z, vx, vy, vz, g) => { if (RULES.arm) inv?.remoteRocket(x, y, z, vx, vy, vz, g); },
  onRemoteExplode: (x, y, z) => { explodeAt(x, y, z, false); if (!gameTag() && !races?.racing) inv?.blast(x, y, z); },   // los cohetes de otros también dañan tus autos y tu helicóptero
  onRace: (e, id) => races?.onNet(e, id),
  onPen: (e, id) => pen?.onNet(e, id),
  onJuego: (e, id) => { if (e.t === 'cz') { caceria?.onNet(e, id); return; } juegos?.onNet(e, id); social?.onNet(e, id); },
  onMonte: (e, id) => monteNet.recv(e, id),
  // los que juegan un minijuego y los que no, se atraviesan: nadie les arruina la partida a los demás
  isGhost: id => !!races?.isGhost(id) || otherGame(id),
  ghostLook: id => !!races?.ghostLook(id) || (!!gameTag() && otherGame(id)),
  onPeerGone: p => share.onPeerGone(p),
  onVeh: (e, id) => share.onNet(e, id),
  onRules: e => gotRules(e),
  onAdmin: e => onAdminMsg(e),
  getRules: () => RULES.v ? { t: 'rul', v: RULES.v, arm: RULES.arm, pvp: RULES.pvp } : null,
  gameTag: () => races?.racing ? 'carrera:' + races.race.sid : gameTag(),
  isFirstPerson: () => isFirstPerson(), voice,
  myVehicle: (any = false) => driving && cur ? cur.uid : flying ? heliUid() : any && riding ? riding.uid : '',
  findVehicle: uid => share.find(uid), motos,
  getVehExtra: () => driving && cur ? vehExtra(cur) : flying ? [1, Math.round(heli.hp), heli.broken ? 1 : 0, 1] : null,
  lod,
  // autos estacionados (los que nadie maneja): los ven todos los de la sala; durante una carrera son fantasmas
  getParked: () => {
    const out = [], r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
    const add = (key, g, col, uid, ex) => out.push([key, r2(g.position.x), r2(g.position.y), r2(g.position.z), r3(g.quaternion.x), r3(g.quaternion.y), r3(g.quaternion.z), r3(g.quaternion.w), col, uid, ...ex]);
    for (const c of cars){ if (driving && c === cur) continue; add(c.key, c.model.g, '#' + c.model.bodyMat.color.getHexString(), c.uid, vehExtra(c)); }
    if (heli.spawned && !flying) add('heli', HELI.g, '#' + HELI.bodyMat.color.getHexString(), heliUid(), [1, Math.round(heli.hp), heli.broken ? 1 : 0, 1]);
    return out;
  },
  parkedGhost: () => !!races?.racing || juegos?.current === 'derby' || juegos?.current === 'futbol',
  onRemoteHit: h => {
    if (raceLock || races?.isGhost(h.fromId) || otherGame(h.fromId)) return;   // en largada o fantasma: no empujan ni dañan
    let body = flying ? heliBody : (driving && cur ? chassis : null);
    let hitCar = (!flying && driving && cur) ? cur : null;
    if (!body){
      for (const c of cars){
        if (c.raceGhost) continue;
        if (Math.hypot(c.chassis.position.x - h.px, c.chassis.position.z - h.pz) < 5.5){
          body = c.chassis; hitCar = c; break;
        }
      }
    }
    if (!body) return;
    const dvx = h.vx - body.velocity.x, dvy = (h.vy - body.velocity.y) * .3, dvz = h.vz - body.velocity.z;
    const dvMag = Math.hypot(dvx, dvz);
    if (dvMag < 1.2 && (h.imp || 0) < 2) return;
    const redM = (body.mass * (h.mass || 1200)) / (body.mass + (h.mass || 1200));
    let jx = dvx * redM * 1.18 * pushMult, jy = dvy * redM * .45, jz = dvz * redM * 1.18 * pushMult;   // pushMult: en el fútbol con autos empujás más fuerte
    const jMag = Math.hypot(jx, jy, jz), jMax = body.mass * 16 * pushMult;
    if (jMag > jMax){ const sc = jMax / jMag; jx *= sc; jy *= sc; jz *= sc; }
    const rx = Math.max(-2.2, Math.min(2.2, h.px - body.position.x));
    const ry = Math.max(-.35, Math.min(.45, h.py - body.position.y));
    const rz = Math.max(-2.6, Math.min(2.6, h.pz - body.position.z));
    body.wakeUp();
    body.applyImpulse(new CANNON.Vec3(jx, jy, jz), new CANNON.Vec3(rx, ry, rz));
    const kmh = Math.max(dvMag, h.imp || 0) * 3.6;
    emitSparks(h.px, h.py, h.pz, dvx || 1, dvz || 0, Math.min(18, kmh / 5));
    // Daño mutuo al vehículo impactado (aunque esté estacionado o lo estés manejando)
    if (kmh > 10){
      if (flying && body === heliBody) damageHeli((kmh - 10) * .45);
      else if (hitCar) damageCar((kmh - 10) * .55, hitCar);
    }
    if (driving || flying){
      camShake = Math.min(1.2, camShake + kmh / 55);
      audio.playCrash(Math.min(1.3, kmh / 50), true);
    }
  },
  getLocalTime: () => raceHour ? roomHour() : ctx.dayNight ? { hour: ctx.dayNight.state.hour, paused: ctx.dayNight.state.paused } : { hour: 13, paused: false },
  onRemoteTime: (h, p) => { if (!ctx.dayNight) return; if (raceHour){ raceHour = { hour: h, paused: p, at: performance.now() }; return; } ctx.dayNight.applyHour(h); ctx.dayNight.state.paused = p; ctx.dayNight.updateLamps(pos.x, pos.z); updateSun(pos.x, pos.z, yaw); },
  onStatusChange: st => mpStatusCb?.(st),
  onChatLock: (open, relock) => {
    if (open) { for (const k in keys) keys[k] = false; if (document.pointerLockElement) { skipPause = true; document.exitPointerLock?.(); } }
    else { chatEscUntil = performance.now() + 260; if (relock && GS === 'play') lockMouse(); }
  },
});
share = createAutosCompartidos({
  mp,
  api: {
    cars: () => cars,
    def: k => CAR_DEFS[k],
    heli: () => ({ spawned: heli.spawned, uid: heliUid(), pos: HELI.g.position, h: heli.h, vx: heli.vx, vy: heli.vy, vz: heli.vz, speed: heli.speed, rpm: heli.rpm, hp: heli.hp, grounded: heli.grounded }),
    me: () => ({ pos, driving, flying, riding, cur }),
    isGhost: id => !!races?.isGhost(id) || otherGame(id),
    parkedGhost: () => !!races?.racing,
    canEnter: () => !caceria?.playing && GS !== 'menu' && !rag.active && !juegos?.playing && !pen?.playing && !social?.busy && !races?.racing,
    toast,
    sit: (v, seat) => enterPassenger(v, seat),
    leaveSeat: () => { riding = null; },
    getOff: () => exitPassenger(),
    enterCar: c => { enterCar(c); mp.sendStateNow(); },
    enterHeli: () => { enterHeli(); mp.sendStateNow(); },
    reid: (v, uid) => { if (v.car) v.car.uid = uid; else heli.uid = uid; },
    remove: v => { if (v.car) removeCar(v.car); else { if (flying) exitHeli(true); despawnHeli(); heli.uid = ''; } },
    // todo lo que necesita el nuevo dueño para seguir simulando el auto tal como estaba
    pack: v => {
      const r = n => +n.toFixed(3);
      if (v.heli){ const g = HELI.g; return { k: 'heli', p: [g.position.x, g.position.y, g.position.z].map(r), q: [0, Math.sin(heli.h / 2), 0, Math.cos(heli.h / 2)].map(r), hp: Math.round(heli.hp), fl: heli.broken ? 1 : 0, c: heli.paintColor }; }
      const c = v.car, g = c.model.g, w = c.chassis.velocity;
      return { k: c.key, p: [g.position.x, g.position.y, g.position.z].map(r), q: [g.quaternion.x, g.quaternion.y, g.quaternion.z, g.quaternion.w].map(r), v: [w.x, w.y, w.z].map(r), f: r(c.state.fuel), n: r(c.state.nitro), hp: r(c.state.hp), fl: vehExtra(c)[2], c: c.paintColor || '' };
    },
    receive: (uid, s) => {
      const n = (a, i, d = 0) => Number.isFinite(+a?.[i]) ? +a[i] : d;
      const x = n(s.p, 0), y = n(s.p, 1), z = n(s.p, 2), q = [n(s.q, 0), n(s.q, 1), n(s.q, 2), n(s.q, 3, 1)];
      const h = Math.atan2(2 * (q[3] * q[1] + q[0] * q[2]), 1 - 2 * (q[1] * q[1] + q[0] * q[0]));
      const hp = Math.max(0, Math.min(100, +s.hp || 0)), col = /^#[0-9a-f]{6}$/i.test(s.c) ? s.c : null;
      if (s.k === 'heli'){
        if (heli.spawned) return null;
        repairHeli(); placeHeli(x, y, z, h, 0); heli.uid = uid; heli.hp = hp; heli.broken = !!(s.fl & 1); if (col) setHeliColor(col);
        return { heli: true };
      }
      if (!CAR_DEFS[s.k]) return null;
      const keep = cur, c = createCar(s.k, x, z, h), ch = c.chassis;
      c.uid = uid;
      if (c.def.bike){ ch.quaternion.setFromAxisAngle(Y_AXIS, h); c.state.down = 1 - 2 * (q[0] * q[0] + q[2] * q[2]) < .5; c.state.lean = c.state.down ? -1.32 : 0; }   // la inclinación es solo dibujo
      else { ch.quaternion.set(...q); ch.quaternion.normalize(); }
      const o = ch.quaternion.vmult(new CANNON.Vec3(0, c.def.chY, 0)); ch.position.set(x + o.x, y + o.y + .02, z + o.z);
      ch.velocity.set(n(s.v, 0), n(s.v, 1), n(s.v, 2));
      c.model.g.position.set(x, y, z); c.model.g.quaternion.set(...q);
      Object.assign(c.state, { x, y, z, h, fuel: Math.max(0, Math.min(1, +s.f || 0)), nitro: Math.max(0, Math.min(1, +s.n || 0)), hp, broken: !!(s.fl & 1), drowned: !!(s.fl & 2) });
      c.paintColor = col; refreshCarPaint(c);
      if (!keep) setCurrent(c);
      return { car: c };
    },
  },
});
// ---- reglas de la sala ----
let syncRulesUi = () => {}, onAdminMsg = () => {};
function applyRules(){ inv?.setArmory(!!RULES.arm); syncRulesUi(); }
function gotRules(e){
  const v = e.v | 0; if (v <= RULES.v || v > 1e6) return;
  const arm = e.arm ? 1 : 0, pvp = e.pvp ? 1 : 0;
  if (arm !== RULES.arm) toast(arm ? '🔓 Un admin abrió la armería' : '🔒 Un admin cerró la armería');
  else if (pvp !== RULES.pvp) toast(pvp ? '👊 Se activó el daño entre jugadores' : '🕊 Se desactivó el daño entre jugadores');
  Object.assign(RULES, { v, arm, pvp }); applyRules();
}
function setRule(k, on){   // solo admins
  if (!ADMIN.ok) return;
  RULES[k] = on ? 1 : 0; RULES.v++; applyRules();
  mp.sendRace({ t: 'rul', v: RULES.v, arm: RULES.arm, pvp: RULES.pvp });
}
function resetRules(){   // al entrar a una sala o irse
  Object.assign(RULES, { v: 0, arm: 0, pvp: 1 }); applyRules();
}
let rulT = 0;
function rulesTick(dt){   // cada 12 s el de menor id las repite (por si alguien entró solo por puente)
  if (!mp.connected || !RULES.v || (rulT += dt) < 12) return;
  rulT = 0;
  if ([mp.selfId, ...mp.peerIds].sort()[0] === mp.selfId) mp.sendRace({ t: 'rul', v: RULES.v, arm: RULES.arm, pvp: RULES.pvp });
}
// sin personaje guardado: arranca con la remera del color de jugador; y la sala recibe tu look
if (!savedLook) applyLook(THREE, lam, P, { ...LOOK_DEFAULT, topCol: mp.playerColor });
mp.setLook?.(encodeLook(P.look));
streamStatics(pos.x, pos.z, true, heli.x, heli.z);

const underwaterFx = document.createElement('div');
underwaterFx.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;display:none;background:radial-gradient(circle,rgba(32,162,226,.24),rgba(10,84,142,.52));';
document.body.appendChild(underwaterFx);

// Altura del suelo caminable bajo (x, z): calles (ROAD_Y = 0.015), veredas y edificios/manzanas elevados (0.215), escaleras con step-up automático
function groundY(x, z, curY){
  const ty = (x > 7000 && z > 7000) ? 0 : ruralReliefY(x, z);
  const pl = poolAt(x, z);
  if (pl) return pl.floorY;             // adentro de una pileta nadable manda el fondo real del vaso
  let gy;
  const rv = (x > 7000 && z > 7000) ? null : riverAt(x, z);
  if (x > 7000 && z > 7000) gy = 0;      // interiores (Comuna / Parroquia): plano base en y = 0 + escalones/pisos de walkHash
  else if (rv) gy = Math.max(rv.ground + .03, rv.water - 1.32);   // se baja por la barranca y en lo hondo se nada
  else if (inCarHash(x, z)) gy = ((pointOnRoad && pointOnRoad(x, z)) ? .24 : .215) + ty;
  else if (pointOnRoad && pointOnRoad(x, z)) gy = ROAD_Y + ty;
  else if (inTownBox(x, z, 15) && !inRailZone(x, z)) gy = .215 + ty;
  else gy = .04 + ty;
  if (!rv && !(x > 7000 && z > 7000)){ const sy = senderoY(x, z); if (sy > -.03) gy = Math.max(gy, ty + sy); }   // lomos y pozos de las huellas del Monte sobre el relieve
  const maxStep = (curY === undefined || curY === null ? gy : curY) + .55;
  const pad = .22;
  const ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++){
    const l = walkHash.get(hk(i, j)); if (!l) continue;
    for (let k = 0; k < l.length; k++){
      const b = l[k], bTop = b.topY + ty;
      if (bTop <= gy || bTop > maxStep) continue;
      if (b.obb){
        const dx = x - b.cx, dz = z - b.cz;
        const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
        if (Math.abs(lx) <= b.hx + pad && Math.abs(lz) <= b.hz + pad) gy = bTop;
      } else if (x >= b.x0 - pad && x <= b.x1 + pad && z >= b.z0 - pad && z <= b.z1 + pad){
        gy = bTop;
      }
    }
  }
  return Math.max(gy, rampY(x, z));   // también se puede caminar por arriba de las rampas
}
pos.y = groundY(pos.x, pos.z);

function collide(){
  pushOut(pos, .35);
  if (!driving) for (const c of carCircles()){
    const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz);
    const r = c.r || 1.3;
    if (d < r && d > 1e-6){ pos.x += dx / d * (r - d); pos.z += dz / d * (r - d); }
  }
  if (!flying && heli.alt < 2.2) for (const c of heliCircles()){
    const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz);
    if (d < 1.45 && d > 1e-6){ pos.x += dx / d * (1.45 - d); pos.z += dz / d * (1.45 - d); }
  }
}
let camDist = dist, camSide = 0;   // camSide: corrimiento al hombro derecho con un arma en la mano
const isFirstPerson = () => GS === 'play' && dist < 1.35 && !rag.active && !riding && !pen?.controls() && !races?.inCircle;
function insideCol(x, z){
  const l = hash.get(hk(Math.floor(x / CELL), Math.floor(z / CELL))); if (!l) return false;
  for (const b of l){
    if (b.obb){
      if (b.hx * 2 > 1.5 && b.hz * 2 > 1.5){
        const dx = x - b.cx, dz = z - b.cz;
        const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
        if (Math.abs(lx) < b.hx && Math.abs(lz) < b.hz) return true;
      }
    } else if (b.x1 - b.x0 > 1.5 && b.z1 - b.z0 > 1.5 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
  }
  return false;
}
function pushOut(pos, r, H = hash){
  let hit = false;
  const py = pos.y || 0, ty = ruralReliefY(pos.x, pos.z);
  for (let iter = 0; iter < 3; iter++){
    const ci = Math.floor(pos.x / CELL), cj = Math.floor(pos.z / CELL);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++){
      const l = H.get(hk(i, j)); if (!l) continue;
      for (const b of l){
        // Si el jugador está volando o saltando por encima de la altura real de esta caja, no se traba en el aire
        if (b.off) continue;
        if (py >= (b.maxY || 7.5) + ty) continue;
        if (b.minY !== undefined && py + 1.5 < b.minY + ty) continue;   // por debajo (ej.: nadando abajo del puente de fierro)
        if (b.obb){
          // Resolver en espacio local de la caja orientada (OBB 2D)
          const dx = pos.x - b.cx, dz = pos.z - b.cz;
          const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;
          const qx = Math.max(-b.hx, Math.min(lx, b.hx)), qz = Math.max(-b.hz, Math.min(lz, b.hz));
          const ux = lx - qx, uz = lz - qz, d2 = ux * ux + uz * uz;
          if (d2 >= r * r) continue;
          hit = true;
          let px = 0, pz = 0;
          if (d2 > 1e-8){ const d = Math.sqrt(d2), f = (r - d) / d; px = ux * f; pz = uz * f; }
          else {
            const o = [lx + b.hx, b.hx - lx, lz + b.hz, b.hz - lz], m = Math.min(...o), k = o.indexOf(m);
            if (k === 0) px = -(lx + b.hx + r); else if (k === 1) px = (b.hx - lx + r); else if (k === 2) pz = -(lz + b.hz + r); else pz = (b.hz - lz + r);
          }
          pos.x += px * b.c + pz * b.s;
          pos.z += -px * b.s + pz * b.c;
          continue;
        }
        const qx = Math.max(b.x0, Math.min(pos.x, b.x1)), qz = Math.max(b.z0, Math.min(pos.z, b.z1));
        const dx = pos.x - qx, dz = pos.z - qz, d2 = dx*dx + dz*dz;
        if (d2 >= r*r) continue;
        hit = true;
        if (d2 > 1e-8){ const d = Math.sqrt(d2); pos.x += dx / d * (r - d); pos.z += dz / d * (r - d); }
        else { // adentro de la caja: salir por el lado más cercano
          const o = [pos.x - b.x0, b.x1 - pos.x, pos.z - b.z0, b.z1 - pos.z], m = Math.min(...o), k = o.indexOf(m);
          if (k === 0) pos.x = b.x0 - r; else if (k === 1) pos.x = b.x1 + r; else if (k === 2) pos.z = b.z0 - r; else pos.z = b.z1 + r;
        }
      }
    }
  }
  return hit;
}

/* =========================================================
   Controles
   ========================================================= */
const keys = {};
// estado del juego: 'menu' (pantalla de inicio con cinemática) · 'play' · 'pause' (ESC: mismo cartel con REANUDAR y fondo borroso)
let GS = 'menu', pauseDirty = true, skipPause = false, chatEscUntil = 0;
// OPCIONES (se guardan en el navegador)
const OPT_DEF = { sens: 1, invY: false, fov: 60, view: 1700, lod: 1, res: 1.5, shadows: 2048, particles: true, screamers: true, vol: 70, volVeh: 80, volAmb: 70, volRain: 100, volThunder: 100, mute: false, mini: true, help: true, street: true, chatCol: '#5a6270', chatMute: false, chatNoBubbles: false, voiceOn: true, voiceMode: 'ptt', voiceVol: 100, voiceMute: false };
const OPT_MOBILE = { lod: .5, res: 0.6, shadows: 0, view: 400, sens: 1.2 };
const OPT = Object.assign({}, OPT_DEF, (() => { try { return JSON.parse(localStorage.getItem('peyrano-opciones') || '{}'); } catch (e) { return {}; } })());
// en el celular, por defecto todos los gráficos arrancan al mínimo (se puede cambiar en OPCIONES)
try { if (isTouchDevice() && !localStorage.getItem('peyrano-opciones')) Object.assign(OPT, OPT_MOBILE); } catch (e) {}
const shadowRadiusFor = (sz, mode = 'foot') => {
  if (sz >= 4096) return mode === 'heli' ? 110 : mode === 'car' ? 82 : 64;
  if (sz >= 2048) return mode === 'heli' ? 95 : mode === 'car' ? 68 : 52;
  return mode === 'heli' ? 80 : mode === 'car' ? 60 : 50;
};
const shadowModeNow = () => (flying || (riding && riding.mode === 'heli')) ? 'heli' : (driving || riding) ? 'car' : 'foot';
function applyOpts(save = true){
  renderer.setPixelRatio(Math.min(devicePixelRatio, OPT.res)); renderer.setSize(...viewSize());
  scene.fog.far = OPT.view; scene.fog.near = Math.min(250, OPT.view * .15); camera.far = OPT.view + 500; camera.fov = OPT.fov; camera.updateProjectionMatrix();
  lod.setDetail(+OPT.lod || 1);
  ctx.configureShadows?.(OPT.shadows, shadowRadiusFor(OPT.shadows, shadowModeNow()));
  audio.setVolumes({ master: (OPT.vol ?? 70) / 100, vehicles: (OPT.volVeh ?? 80) / 100, ambient: (OPT.volAmb ?? 70) / 100, rain: (OPT.volRain ?? 100) / 100, thunder: (OPT.volThunder ?? 100) / 100, muted: !!OPT.mute });
  mp?.setChatPrefs?.({ bubbleColor: OPT.chatCol || OPT_DEF.chatCol, muted: !!OPT.chatMute, noBubbles: !!OPT.chatNoBubbles });
  voice?.setPrefs?.({ enabled: OPT.voiceOn !== false, mode: OPT.voiceMode === 'open' ? 'open' : 'ptt', vol: (OPT.voiceVol ?? 100) / 100, masterVol: (OPT.vol ?? 70) / 100, muted: !!OPT.mute || !!OPT.voiceMute, keyLabel: keybinds?.getKeyName?.('voice') || 'K' });
  document.body.classList.toggle('nomini', !OPT.mini); document.body.classList.toggle('nohelp', !OPT.help); document.body.classList.toggle('nostreet', !OPT.street);
  window.__screamersOff = !OPT.screamers;
  if (!OPT.particles){
    spk.length = 0; smk.length = 0; dustP.length = 0; pebP.length = 0;
    sparks.visible = false; smoke.visible = false; dustMesh.visible = false; pebMesh.visible = false;
  } else {
    smoke.visible = true;
  }
  if (save) try { localStorage.setItem('peyrano-opciones', JSON.stringify(OPT)); } catch (e) {}
  pauseDirty = true;
}
applyOpts(false);
addEventListener('pointerdown', () => { audio.unlock(); voice?.unlock?.(); }, { passive: true });
addEventListener('keydown', () => { audio.unlock(); voice?.unlock?.(); }, { passive: true });
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement !== canvas && emoWheel?.isOpen && !isTouchDevice()) emoWheel.close();
  if (document.pointerLockElement !== canvas && GS === 'play'){ if (skipPause) skipPause = false; else if (performance.now() >= chatEscUntil && !vehMenuOpen && !paintOpen && !uiOpen() && !inv?.modalOpen && !mp.chatOpen) openPause(); }
});
// ---- Selector flotante de pintura del helicóptero (tecla C al volar). Los autos y las motos se pintan en Los Ruanos Custom ----
{
  const PAINT_SWATCHES = [
    ['Amarillo', '#f2c40f'], ['Negro', '#181a1e'], ['Blanco', '#f2f4f7'], ['Rojo', '#d62828'],
    ['Azul', '#1d63dc'], ['Naranja', '#f76b1c'], ['Verde Lima', '#65c438'], ['Verde Militar', '#3e5c3e'],
    ['Gris Titanio', '#5c626a'], ['Celeste', '#4db8e8'], ['Violeta', '#7c3aed'], ['Rosa', '#ec4899'],
    ['Dorado', '#d4a017'], ['Bordó', '#7f1d2d'],
  ];
  const pb = document.createElement('div');
  pb.id = 'paintBar';
  pb.innerHTML = `<div class="pb-top"><span id="pbTitle">🎨 PINTURA DEL VEHÍCULO</span><button class="pb-close" id="pbClose">✕</button></div>
    <div class="pb-swatches" id="pbSw">${PAINT_SWATCHES.map(([n, c]) => `<button class="pb-sw" title="${n}" data-col="${c}" style="background:${c}"></button>`).join('')}</div>
    <div class="pb-tools"><span>Color libre:</span><input type="color" id="pbCustom" value="#f2c40f"><button class="pb-rst" id="pbRst">Restaurar original</button></div>`;
  document.body.appendChild(pb);
  const pbTitle = pb.querySelector('#pbTitle'), pbCustom = pb.querySelector('#pbCustom');
  const getTarget = () => flying ? { name: 'Helicóptero', def: '#f2f4f7', cur: heli.paintColor || '#f2f4f7' } : null;
  const applyColor = hex => {
    const t = getTarget(); if (!t) return;
    if (hex) PAINT_SAVED.heli = hex; else delete PAINT_SAVED.heli;
    savePaints();
    setHeliColor(hex || '#f2f4f7');
    syncSel();
  };
  const syncSel = () => {
    const t = getTarget(); if (!t) return;
    pbTitle.textContent = '🎨 PINTURA · ' + t.name;
    const active = (t.cur || t.def).toLowerCase();
    pbCustom.value = active.length === 7 ? active : '#f2c40f';
    pb.querySelectorAll('.pb-sw').forEach(b => b.classList.toggle('sel', b.dataset.col.toLowerCase() === active));
  };
  openPaintMenu = () => {
    if (GS !== 'play' || !getTarget()) return;
    paintOpen = true; pb.style.display = 'flex'; syncSel();
    for (const k in keys) keys[k] = false;
  jumpBuf = 0;
    if (document.pointerLockElement) { skipPause = true; document.exitPointerLock?.(); }
  };
  closePaintMenu = (relock = true) => {
    if (!paintOpen) return;
    paintOpen = false; pb.style.display = 'none';
    if (relock && GS === 'play') lockMouse();
  };
  pb.addEventListener('click', e => {
    if (e.target.id === 'pbClose'){ closePaintMenu(true); return; }
    if (e.target.id === 'pbRst'){ applyColor(null); return; }
    const sw = e.target.closest('.pb-sw');
    if (sw) applyColor(sw.dataset.col);
  });
  pbCustom.addEventListener('input', e => applyColor(e.target.value));
}
addEventListener('keydown', e => {
  if (GS !== 'play'){ if (e.code === 'Escape') menuEsc(); if (e.code === 'Space' && e.target.tagName !== 'INPUT') e.preventDefault(); return; }
  if (mp.chatOpen){ if (e.code === 'Escape'){ e.preventDefault(); chatEscUntil = performance.now() + 260; mp.closeChat(true); } return; }
  if (share.menuOpen && !e.repeat && share.key(e.code)){ e.preventDefault(); return; }   // eligiendo asiento
  if (creador?.isOpen){ if (e.code === 'Escape') creador.close(); return; }
  if (ruanos?.isOpen){ ruanos.key(e); return; }
  if (paintOpen){ if (e.code === 'Escape' || (e.code === 'KeyC' && !e.repeat)){ e.preventDefault(); closePaintMenu(true); } return; }
  if (vehMenuOpen){ if (e.code === 'Escape') closeVehMenu(); return; }
  if (inv?.modalOpen){ if (e.code === 'Escape' || (e.code === 'KeyI' && !e.repeat)){ e.preventDefault(); inv.closeModal(true); } return; }
  // rueda de gestos abierta: números 1-6 eligen, G elige el marcado (o cierra), Esc cierra; WASD sigue moviendo
  if (emoWheel?.isOpen){
    const d = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (e.code === 'Escape'){ e.preventDefault(); emoWheel.close(); return; }
    if (d && !e.repeat){ e.preventDefault(); emoWheel.pickNum(+d[1]); return; }
    if (e.code === 'KeyG'){ e.preventDefault(); if (!e.repeat) emoWheel.confirm(); return; }
  }
  if (caceria?.key(e)){ e.preventDefault(); keys[e.code] = true; return; }   // la Cacería (sala de espera y habilidades)
  if (e.code === 'Escape' && document.pointerLockElement !== canvas){ if (performance.now() < chatEscUntil) return; openPause(); return; }
  if (e.code === 'KeyT' && !e.repeat && mp.connected){ e.preventDefault(); mp.openChat(); return; }
  if (e.code === 'KeyK' && !e.repeat && mp.connected){ voice.setPtt(true); }
  if (e.code === 'KeyC' && !e.repeat && flying && !races?.racing){ e.preventDefault(); openPaintMenu(); return; }
  if ((e.code === 'KeyC' || e.code === 'ControlLeft') && !e.repeat && !driving && !flying && !riding && !rag.active && !(ADMIN.on && ADMIN.fly) && !juegos?.playing && !pen?.playing && !social?.busy && !caceria?.playing){
    const plP = poolAt(pos.x, pos.z), deepP = !!(plP && pos.y < plP.waterY - .12 && (plP.waterY - plP.floorY) > 1.0);
    if (!deepP){ e.preventDefault(); setProne(!prone, true); return; }
  }
  if (e.code === 'KeyI' && !e.repeat && !bigOpen){ e.preventDefault(); inv?.toggleModal(); return; }
  if (e.code === 'Tab'){ e.preventDefault(); if (!e.repeat && !bigOpen) setTabRoster(true); return; }
  if (e.code === 'KeyX' && !e.repeat && !bigOpen){ e.preventDefault(); inv?.quickToggle(); return; }
  if (e.code === 'KeyF' && !e.repeat && !driving && !flying && !riding && inv?.triggerDown()) return;   // piña, golpe o disparo (mantener: automáticas)
  if (e.code === 'KeyR' && !e.repeat && !driving && !flying && !riding){ inv?.reload(); }
  if (e.code === 'KeyZ' && !e.repeat && !driving && !flying && !riding){ inv?.toggleAim(); return; }   // apuntar sin mouse (botón del celular)
  // G: rueda de gestos (a pie)
  if (e.code === 'KeyG' && !e.repeat && !bigOpen && canEmote()){ e.preventDefault(); emoWheel?.open(); return; }
  // 1 a 5: lugares del inventario (el mismo número otra vez o 0: puños)
  { const d = /^Digit([0-5])$/.exec(e.code);
    if (driving || flying || riding){ if (d && +d[1] >= 1 && +d[1] <= 4 && !e.repeat && !bigOpen && !juegos?.playing && !races?.racing && !races?.inCircle) share.switchSeat(+d[1] - 1); }   // arriba de un auto: cambiar de asiento
    else if (d && !e.repeat && !bigOpen && !races?.inCircle){ if (+d[1] === 0) inv?.selectFists(); else inv?.select(+d[1] - 1); } }
  keys[e.code] = true; if (e.code === 'KeyM') toggleBig();
  if (e.code === 'KeyQ' && !e.repeat){ if (juegos?.playing) juegos.quit(); else if (social?.keyQ()) {} else if (pen?.playing) pen.quit(); else if (races?.testing) races.abandon(); }
  if (e.code === 'KeyE' && !e.repeat){
    if (races?.keyE()) {}   // en carrera: doble E en 5 s para confirmar abandono sin bajarse del auto
    else if (juegos?.playing) {}   // durante un minijuego no te subís ni te bajás de nada
    else if (!driving && !flying && !riding && inv?.tryPickup()) {}   // armería de la Comisaría
    else if (caceria?.keyE()) {}
    else if (juegos?.tryStart() || social?.keyE()) {}
    else if (pen?.playing || pen?.tryStart()) {}
    else if (nearCreador()) creador.open();
    else if (nearTaller()){ if (Math.abs(car.speed) < 14) ruanos.enter(cur); else toast('Frená un poco para entrar al taller'); }
    else if (!toggleComuna() && !toggleChurch()) toggleVehicle();
  }
  if (e.code === 'KeyF' && !e.repeat && canTow()) ruanos.enter(cur, true);   // roto: la grúa lo lleva al taller
  // bocina que escuchan todos
  if (e.code === 'KeyH' && !e.repeat && driving && cur && !car.broken) mp.broadcastSfx?.('horn', pos.x, pos.z);
  if (e.code === 'Space'){ e.preventDefault(); if (!e.repeat) jumpBuf = .18; } });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyK') voice.setPtt(false); if (e.code === 'KeyF') inv?.triggerUp(); if (e.code === 'Tab') setTabRoster(false); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; jumpBuf = 0; voice.setPtt(false); inv?.setAim(false); guardCombo = 0; setTabRoster(false); touch?.releaseAll(); });
let jumpBuf = 0;
let dragging = false;
canvas.addEventListener('mousedown', e => {
  dragging = true;
  if (e.button === 0 && emoWheel?.isOpen){ emoWheel.confirm(); return; }
  const free = GS === 'play' && !vehMenuOpen && !paintOpen && !uiOpen() && !inv?.modalOpen && !mp.chatOpen && !bigOpen && !driving && !flying && !riding;
  if (e.button === 0 && free && caceria?.playing){ caceria.click(); return; }   // Pombero: atrapar
  if (e.button === 0 && free && (document.pointerLockElement === canvas || inv?.guarding)) inv?.triggerDown();
  if (e.button === 2 && free){ e.preventDefault(); inv?.setAim(true); }   // clic derecho: apuntar
});
addEventListener('mousedown', e => {
  if (e.button !== 2 || e.target === canvas) return;
  if (e.target?.closest?.('button,input,select,a,#menu,#opts,#mpCard,#invModal,#bigwrap')) return;
  const free = GS === 'play' && !vehMenuOpen && !paintOpen && !uiOpen() && !inv?.modalOpen && !mp.chatOpen && !bigOpen && !driving && !flying && !riding;
  if (free){ e.preventDefault(); inv?.setAim(true); }
});
addEventListener('mouseup', e => { dragging = !!(e.buttons & 3); if (e.button === 0) inv?.triggerUp(); if (e.button === 2) inv?.setAim(false); });
addEventListener('contextmenu', e => { if (GS === 'play') e.preventDefault(); });
const lockMouse = () => { if (isTouchDevice()) return; try { const p = canvas.requestPointerLock?.(); p?.catch?.(() => {}); } catch (e) {} };
canvas.addEventListener('click', () => { if (GS === 'play' && !vehMenuOpen && !paintOpen && !uiOpen() && !inv?.modalOpen && !mp.chatOpen && !inv?.guarding && document.pointerLockElement !== canvas) lockMouse(); });
addEventListener('mousemove', e => {
  if (emoWheel?.isOpen && document.pointerLockElement === canvas){ emoWheel.move(e.movementX, e.movementY); return; }   // la rueda usa el mouse
  if (GS === 'play' && !vehMenuOpen && !paintOpen && !uiOpen() && !inv?.modalOpen && !mp.chatOpen && (document.pointerLockElement === canvas || dragging)){
    const k = .0025 * OPT.sens * (inv?.zoom || 1);   // apuntando con zoom, el mouse va más fino
    yaw -= e.movementX * k; lastMouse = performance.now() / 1000;
    pitch = Math.min(1.35, Math.max(-1.35, pitch + e.movementY * k * (OPT.invY ? -1 : 1)));
  }
});
addEventListener('wheel', e => {
  if (GS !== 'play' || vehMenuOpen || paintOpen || uiOpen() || inv?.modalOpen || mp.chatOpen) return;
  const maxD = (flying || (riding && riding.mode === 'heli')) ? 18 : (driving || (riding && riding.mode === 'car')) ? 9.5 : 6.8;
  if (e.deltaY < 0 && dist <= 2.2) dist = .8;               // zoom bien cerca -> entra limpio en primera persona
  else if (e.deltaY > 0 && dist < 1.35) dist = 2.4;         // alejar desde primera persona -> vuelve a tercera persona
  else dist = Math.min(maxD, Math.max(.8, dist * (e.deltaY > 0 ? 1.1 : .9)));
}, { passive: true });
addEventListener('resize', () => { const [w, h] = viewSize(); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); pauseDirty = true; });   // viewSize: en el celular parado el juego se gira 90°

const lerpAngle = (a, b, t) => { let d = ((b - a + Math.PI) % (Math.PI*2) + Math.PI*2) % (Math.PI*2) - Math.PI; return a + d * t; };

// ---- piñas entre jugadores, gestos y backflip ----
const canEmote = () => GS === 'play' && !driving && !flying && !riding && !rag.active && !races?.inCircle && !vehMenuOpen && !paintOpen && !uiOpen() && !mp.chatOpen;
// o = { dmg, reach, knock, cd } para el bate y el cuchillo (sin nada: piña de 12)
function doPunch(o = null){
  if (punchCd > 0 || rag.active || flip) return false;
  const nowP = performance.now() / 1000;
  const isGuardFists = !o && !inv?.shownWeapon && !!inv?.guarding;
  let isKick = false;
  if (isGuardFists) {
    if (nowP - guardComboAt > 2.0) guardCombo = 0;
    if (guardCombo >= 3) { isKick = true; guardCombo = 0; }
    else { guardCombo++; }
    guardComboAt = nowP;
  } else {
    guardCombo = 0;
  }
  punchKind = isKick ? 'kick' : 'punch';
  punchCd = o?.cd || (isKick ? .55 : isGuardFists ? .36 : .45); punchT = 0;
  punchSide = (inv?.shownWeapon || isKick) ? 1 : (nowP - lastPunchAt < 1.2 ? -punchSide : 1);
  lastPunchAt = nowP;
  facing = Math.atan2(-Math.sin(yaw), -Math.cos(yaw));   // pega para donde mira la cámara
  const dmg = o?.dmg || (isKick ? 18 : 12);
  const reach = o?.reach || (isKick ? 2.25 : 1.9);
  const knock = o?.knock || (isKick ? 1.55 : 1);
  const fx = Math.sin(facing) * knock, fz = Math.cos(facing) * knock;
  let best = null, bd = reach;
  for (const rm of mp.getRemoteMarkers()){
    if (rm.mode !== 'foot' && rm.mode !== 'rag') continue;
    const dx = rm.x - pos.x, dz = rm.z - pos.z, d = Math.hypot(dx, dz);
    if (d > bd || Math.abs((rm.y || 0) - pos.y) > 1.4) continue;
    if (d > .3 && (dx * Math.sin(facing) + dz * Math.cos(facing)) / d < .35) continue;   // tiene que estar adelante
    best = rm; bd = d;
  }
  mp.sendPunch?.(best ? best.id : '', fx, fz, dmg, false, isKick);
  if (best){ audio.playBump(isKick ? .68 : .5, false); camShake = Math.min(1, camShake + (isKick ? .20 : .12)); }
  return true;
}
// me tiró otro jugador: trazadoras para todos; si me pegó a mí, me saca vida (el táser me tira en ragdoll)
function onShot(fromId, e){
  if (!RULES.arm) return;
  inv?.remoteShot(e);
  if (GS !== 'play' || safeFromOthers()) return;
  const me = mp.selfId;
  // le pegó a mi vehículo (el que manejo): chapa
  if (e.v && (driving && cur) && Array.isArray(e.es)) for (const q of e.es){ if (Array.isArray(q) && Math.hypot(+q[0] - car.x, +q[2] - car.z) < 3.2){ const c = cur; c.state.hp = Math.max(0, c.state.hp - Math.min(20, +e.vd || 2)); if (c.state.hp <= 0) c.state.broken = true; refreshCarPaint(c); break; } }
  if (!e.to || e.to !== me || driving || flying || riding) return;
  const d = Math.max(0, Math.min(250, +e.d || 0));
  const px = Array.isArray(e.p) ? +e.p[0] : pos.x, pz = Array.isArray(e.p) ? +e.p[2] : pos.z, dl = Math.hypot(pos.x - px, pos.z - pz) || 1;
  const kx = (pos.x - px) / dl, kz = (pos.z - pz) / dl;
  inv?.flashDamage(Math.min(1.5, d / 40)); camShake = Math.min(1.2, camShake + .2 + d / 200);
  audio.playBump(.4, false);
  if (e.st && !rag.active){ triggerRagdoll(kx * 3, 2.5, kz * 3, 6); hurtPlayer(d, kx, kz); return; }
  if (rag.active){ if (rag.torso){ rag.torso.wakeUp(); rag.torso.velocity.x += kx * d * .05; rag.torso.velocity.z += kz * d * .05; } plHp = Math.max(0, plHp - d); hpCalmT = 6; return; }
  hurtPlayer(d, kx, kz);
  if (plHp <= 0 && !rag.active) triggerRagdoll(kx * 5, 3, kz * 5, 6);
}
// me pegó otro jugador: me saca vida y me empuja (si me tiran un tacle cuerpo a tierra o me deja en 0, caigo en ragdoll y después me puedo levantar)
function onPunched(fromId, e){
  if (driving || flying || riding || GS !== 'play' || safeFromOthers()) return;
  const dx = +e.dx || 0, dz = +e.dz || 0;
  audio.playBump(.6, false); camShake = Math.min(1.2, camShake + .35);
  if (rag.active){ if (rag.torso){ rag.torso.wakeUp(); rag.torso.velocity.x += dx * 4; rag.torso.velocity.z += dz * 4; rag.torso.velocity.y += 2; } return; }
  if (e.rg){
    const ix = Math.max(-12, Math.min(12, dx)), iz = Math.max(-12, Math.min(12, dz));
    triggerRagdoll(ix, 3.6, iz, 8);
    if (+e.d > 0) hurtPlayer(Math.min(25, +e.d), ix, iz);
    mp.sendStateNow?.();
    return;
  }
  hurtPlayer(Math.max(1, Math.min(60, +e.d || 12)), dx, dz);
  if (!rag.active){ vel.x += dx * 5.5; vel.y += dz * 5.5; vy = Math.max(vy, 3.2); onGround = false; flip = null; }
}
function startBackflip(){
  if (!onGround || footLock || sitting || juegos?.playing || pen?.playing || social?.busy) return false;
  vy = 7.6; onGround = false;
  flip = { t: 0, fail: Math.random() < .5, failAt: .35 + Math.random() * .25 };   // 50 % sale bien, 50 % caés en ragdoll a mitad de la vuelta
  audio.playJump();
  return true;
}
function doEmote(k){
  if (!canEmote()) return;
  if (k === 6 && !startBackflip()) return;
  prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false;
  social?.emote(k);
}

function updateFoot(dt){
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const mz = footLock ? 0 : (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const mx = footLock ? 0 : (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let dx = fx * mz + rx * mx, dz = fz * mz + rz * mx; const l = Math.hypot(dx, dz);
  if (!inv?.guarding) guardCombo = 0;
  const run = (keys.ShiftLeft || keys.ShiftRight) && (ADMIN.on || !stTired) && !inv?.guarding, fly = ADMIN.on && ADMIN.fly;   // sin stamina no se puede correr; en guardia no corre
  const plP = poolAt(pos.x, pos.z), inPool = !!(plP && pos.y < plP.waterY - .12), deepPool = !!(inPool && (plP.waterY - plP.floorY) > 1.0);
  const rvP = riverAt(pos.x, pos.z), wet = inPool ? (deepPool ? .58 : .68) : (rvP && pos.y < rvP.water - .2 ? (pos.y < rvP.water - 1.1 ? .48 : .62) : 1);   // vadeando o nadando en el arroyo o en la pileta se avanza más lento
  const inWater = inPool || !!(rvP && pos.y < rvP.water - .2);
  if (diveCd > 0) diveCd = Math.max(0, diveCd - dt);
  if (!(keys.ShiftLeft || keys.ShiftRight)) proneSprintLock = false;
  if (diveSlideT > 0) diveSlideT = Math.max(0, diveSlideT - dt);
  if (diveAir || diveSlideT > 0) jumpBuf = 0;
  if (prone && (fly || deepPool || inWater || sitting || flip || footLock)){ prone = false; diveAir = false; diveSlideT = 0; proneSprintLock = false; diveHitPeers.clear(); }
  if (prone && !footLock && !diveAir && diveSlideT <= 0 && proneT > 0.78){
    if ((keys.Space || jumpBuf > 0) && onGround){ prone = false; diveSlideT = 0; jumpBuf = 0; mp.sendStateNow?.(); }
    else if (run && l > 0 && onGround && !proneSprintLock){ prone = false; mp.sendStateNow?.(); }
  }
  proneT += ((prone ? 1 : 0) - proneT) * (1 - Math.exp(-(diveAir ? 16 : 10) * dt));
  if (proneT < .002 && !prone) proneT = 0;
  const sp = prone ? 1.75 * footMult * (inv?.speedMult || 1) * wet : (ADMIN.on ? ADMIN.speed * (run ? 3 : 1) : (run ? (footCfg?.run ?? 11) : (footCfg?.walk ?? 4.5)) * footMult * (inv?.speedMult || 1) * wet);
  let tx = 0, tz = 0;
  if (run && l > 0 && !prone) ranNow = true;
  if (diveAir){
    tx = vel.x; tz = vel.y;
  } else {
    if (l > 0){ dx /= l; dz /= l; tx = dx * sp; tz = dz * sp; if (!flip) facing = lerpAngle(facing, Math.atan2(dx, dz), 1 - Math.exp(-12 * dt)); }
    if ((isFirstPerson() || inv?.armed || inv?.guarding) && !flip){ facing = lerpAngle(facing, yaw + Math.PI, 1 - Math.exp(-16 * dt)); }
  }
  // sin bunnyhop: saltar no suma velocidad; en el aire se controla menos (k más bajo); en el agua pierde inercia al dejar de nadar
  const now = performance.now() / 1000;
  { const snowSlip = (onGround && !fly && !inWater && !isInsideInterior() && ctx.weather) ? ctx.weather.getFootSlip() : 0;
    let rate = diveAir ? .65 : diveSlideT > 0 ? 5.2 : (onGround || fly) ? 10 : inWater ? (l > 0 ? 5.5 : 8.5) : 2;
    if (snowSlip > 0.01) {
      const onPaved = (pointOnRoad && pointOnRoad(pos.x, pos.z)) || inTownBox(pos.x, pos.z, 20);
      const slipAccel = onPaved ? 2.8 : 4.5;
      const slipDecel = onPaved ? 1.55 : 2.8;
      rate = 10 + ((l > 0 ? slipAccel : slipDecel) - 10) * snowSlip;
    }
    const k = 1 - Math.exp(-rate * dt);
    vel.x += (tx - vel.x) * k; vel.y += (tz - vel.y) * k;
    if (inWater && l === 0 && Math.hypot(vel.x, vel.y) < 0.04) { vel.x = 0; vel.y = 0; } }
  // a mucha velocidad se mueve en pasitos para no atravesar paredes
  const steps = Math.max(1, Math.ceil(Math.hypot(vel.x, vel.y) * dt / .3));
  for (let i = 0; i < steps; i++){ pos.x += vel.x * dt / steps; pos.z += vel.y * dt / steps; if (!(ADMIN.on && ADMIN.noclip)) collide(); }
  // tacle cuerpo a tierra en el aire o deslizando: si chocás a otro jugador a pie lo tirás en ragdoll
  if ((diveAir || (diveSlideT > .08 && vel.length() > 4.2)) && !safeFromOthers() && !(ADMIN.on && ADMIN.noclip)){
    const cx = pos.x + Math.sin(facing) * .35, cz = pos.z + Math.cos(facing) * .35;
    for (const rm of mp.getRemoteMarkers()){
      if (rm.mode !== 'foot' || diveHitPeers.has(rm.id)) continue;
      if (Math.hypot(rm.x - cx, rm.z - cz) < 1.15 && Math.abs((rm.y || 0) - pos.y) < 1.55){
        diveHitPeers.add(rm.id);
        const spNow = vel.length();
        const kx = (spNow > .2 ? vel.x / spNow : Math.sin(facing)) * Math.max(6, spNow) * .65;
        const kz = (spNow > .2 ? vel.y / spNow : Math.cos(facing)) * Math.max(6, spNow) * .65;
        mp.sendPunch?.(rm.id, kx, kz, 10, true);
        audio.playBump(.7, false);
        camShake = Math.min(.75, camShake + .22);
        vel.multiplyScalar(.62);
        for (let k = 0; k < 2; k++) emitDust(rm.x + (Math.random() - .5) * .3, (rm.y || pos.y) + .2, rm.z + (Math.random() - .5) * .3, -Math.sin(facing), -Math.cos(facing), 4, false);
      }
    }
  }
  const gy = groundY(pos.x, pos.z, pos.y);
  if (fly){   // ADMIN: volar (Espacio sube, C / Ctrl baja)
    vy = ((keys.Space ? 1 : 0) - (keys.KeyC || keys.ControlLeft ? 1 : 0)) * sp * .6;
    pos.y = Math.max(gy, pos.y + vy * dt); onGround = pos.y <= gy + .02;
  } else if (deepPool){   // Nadando / sumergiéndose en pileta honda (Espacio sube o salta afuera, C / Ctrl sumerge)
    const dive = !footLock && (keys.KeyC || keys.ControlLeft);
    const up = !footLock && (keys.Space || jumpBuf > 0);
    const surfY = plP.waterY - 1.16;   // cabeza afuera del agua
    if (up && pos.y >= surfY - .14 && !dive){
      jumpBuf = 0; vy = 6.4; pos.y += vy * dt; onGround = false; audio.playJump();
    } else {
      const targetVy = dive ? -2.3 : up ? 2.6 : (pos.y < surfY - .20 ? .32 : (surfY - pos.y) * 4.5);
      vy += (targetVy - vy) * (1 - Math.exp(-7 * dt));
      pos.y += vy * dt;
      if (pos.y <= gy){ pos.y = gy; if (vy < 0) vy = 0; onGround = true; }
      else onGround = false;
      if (pos.y > plP.waterY - .85 && !up) pos.y = Math.min(pos.y, plP.waterY - .85);
    }
  } else {
    if (jumpBuf > 0) jumpBuf = Math.max(0, jumpBuf - dt);
    if ((keys.Space || jumpBuf > 0) && onGround && !footLock && !prone && !diveAir && diveSlideT <= 0){
      jumpBuf = 0;
      vy = 6.5; onGround = false;
      audio.playJump();
    }
    if (onGround && gy > pos.y && gy <= pos.y + .55){
      // Subida automática de cordones, veredas, canteros centrales y escalones
      pos.y = gy; vy = 0;
    } else if (onGround && gy < pos.y && pos.y - gy <= .35){
      // Bajada suave al bajar un cordón o escalón
      pos.y = gy; vy = 0;
    } else {
      vy -= 20 * dt; pos.y += vy * dt;
      if (pos.y <= gy){
        if (!onGround){
          landT = now;
          const lg = groundInfoAt(pos.x, pos.z, gy, false);
          if (diveAir){
            diveAir = false; diveSlideT = .46;
            audio.playFootstep(lg.surface, true, { inside: lg.inside, land: true, intensity: 1.15 });
            audio.playBump(.45, false);
            camShake = Math.min(.55, camShake + .14);
            emitFootFx(pos.x, gy, pos.z, -Math.sin(facing), -Math.cos(facing), Math.max(5, vel.length()), lg.surface, lg.color, true, true, 0);
            mp.sendStateNow?.();
          } else if (vy < -3.8){
            audio.playFootstep(lg.surface, true, { inside: lg.inside, land: true, intensity: Math.min(1.2, -vy / 11) });
            emitFootFx(pos.x, gy, pos.z, -Math.sin(facing), -Math.cos(facing), Math.max(4, vel.length()), lg.surface, lg.color, true, true, 0);
          }
        }
        pos.y = gy; vy = 0; onGround = true;
      }
      else onGround = false;
    }
    // caída larga (tirarte del helicóptero, de un techo alto...): pasás a ragdoll en el aire y seguís así hasta tocar el piso
    if (!onGround && vy < -14 && !flip && !(ADMIN.on && ADMIN.noclip)){ triggerRagdoll(vel.x, vy, vel.y, 4); return; }
  }

  // animación procedural (idle, caminar, correr, salto/caída/aterrizaje, piña/golpe)
  const speed = vel.length();
  const isMelee = !!(inv?.shownWeapon && !inv?.armed && !inv?.hasRpg);
  const hasWeapon = !!(inv?.shownWeapon && (inv?.armed || inv?.hasRpg));
  animateAvatar(P, plAnim, dt, {
    pos, facing, speed, vy, onGround, run,
    punchT, punchSide, punchKind, guard: !!inv?.guarding, tired: !!stTired, melee: isMelee, hasWeapon, hasRpg: !!inv?.hasRpg,
    proneK: (!flip && !sitting && !(deepPool && !fly && pos.y > gy + .12)) ? proneT : 0,
    diveSlide: diveSlideT > 0,
  });
  phase = plAnim.phase;
  if (deepPool && !fly && pos.y > gy + .12){
    if (P.body) { P.body.position.set(0, 0, 0); P.body.rotation.set(0, 0, 0); P.body.scale.set(1, 1, 1); }
    P.legL.rotation.y = P.legR.rotation.y = 0; P.legL.rotation.z = P.legR.rotation.z = 0;
    if (P.kneeL) P.kneeL.rotation.x = 0; if (P.kneeR) P.kneeR.rotation.x = 0;
    if (P.elbowL) P.elbowL.rotation.x = 0; if (P.elbowR) P.elbowR.rotation.x = 0;
    if (P.head) P.head.rotation.set(0, 0, 0);
    const spSwim = performance.now() * .006 * (speed > .4 ? 1.5 : .8);
    const kMove = Math.min(1, speed / 2.2);
    P.g.position.set(pos.x, pos.y, pos.z);
    P.g.rotation.set(.15 + kMove * .65, facing, 0);
    P.armL.rotation.x = -1.7 + Math.sin(spSwim) * (.35 + kMove * .75);
    P.armR.rotation.x = -1.7 - Math.sin(spSwim) * (.35 + kMove * .75);
    P.armL.rotation.z = .35; P.armR.rotation.z = -.35;
    P.legL.rotation.x = Math.sin(spSwim * 1.4) * (.25 + kMove * .45);
    P.legR.rotation.x = -Math.sin(spSwim * 1.4) * (.25 + kMove * .45);
  }
  if (sitting && speed < .5){
    if (P.body) { P.body.position.set(0, 0, 0); P.body.rotation.set(0, 0, 0); P.body.scale.set(1, 1, 1); }
    P.legL.rotation.set(-1.45, 0, 0); P.legR.rotation.set(-1.45, 0, 0);
    P.armL.rotation.set(-.5, 0, 0); P.armR.rotation.set(-.5, 0, 0);
    if (P.kneeL) P.kneeL.rotation.x = 0; if (P.kneeR) P.kneeR.rotation.x = 0;
    if (P.elbowL) P.elbowL.rotation.x = 0; if (P.elbowR) P.elbowR.rotation.x = 0;
    if (P.head) P.head.rotation.set(0, 0, 0);
    P.g.position.set(pos.x, pos.y - .36, pos.z);
    P.g.rotation.set(0, facing, 0);
  }   // ronda de mate / truco
  // backflip: vuelta para atrás girando alrededor de la cintura; si sale mal, a mitad de la vuelta caés en ragdoll
  if (flip){
    flip.t += dt;
    const pr = flip.t / .72, th = -2 * Math.PI * Math.min(1, pr);
    if (flip.fail && pr >= flip.failAt){ const fvx = vel.x, fvz = vel.y, fvy = vy; flip = null; triggerRagdoll(fvx, Math.max(1.5, fvy), fvz, 5, th); return; }
    if (pr >= 1 || (onGround && flip.t > .2)) flip = null;
    else {
      if (P.body) { P.body.position.set(0, 0, 0); P.body.rotation.set(0, 0, 0); P.body.scale.set(1, 1, 1); }
      if (P.kneeL) P.kneeL.rotation.x = 0; if (P.kneeR) P.kneeR.rotation.x = 0;
      if (P.elbowL) P.elbowL.rotation.x = 0; if (P.elbowR) P.elbowR.rotation.x = 0;
      if (P.head) P.head.rotation.set(0, 0, 0);
      const cy = .9, sn = Math.sin(th);
      P.g.rotation.set(th, facing, 0);
      P.g.position.set(pos.x - cy * sn * Math.sin(facing), pos.y + cy - cy * Math.cos(th), pos.z - cy * sn * Math.cos(facing));
      P.armL.rotation.set(-2.8, 0, 0); P.armR.rotation.set(-2.8, 0, 0);
      P.legL.rotation.set(-.9, 0, 0); P.legR.rotation.set(-.9, 0, 0);
    }
  }

  // Atropello → ragdoll al ser chocado a pie por un vehículo en movimiento (propio o de otro jugador)
  if (rag.cd <= 0 && !(ADMIN.on && ADMIN.noclip)){
    for (const c of cars){
      const s = c.state, v = Math.hypot(s.vx, s.vz);
      if (v < 4.8 || Math.abs(pos.y - s.y) > 1.9) continue;
      const o = c.def.len * .34;
      for (const k of [-o, 0, o]){
        if (Math.hypot(pos.x - (s.x + Math.sin(s.h) * k), pos.z - (s.z + Math.cos(s.h) * k)) < (c.def.bike ? .75 : 1.45)){
          triggerRagdoll(s.vx * 1.15, 4.2 + Math.min(5.5, v * .22), s.vz * 1.15, 9);
          hurtPlayer(Math.min(70, v * 2.6));
          return;
        }
      }
    }
    if (!safeFromOthers()) for (const rv of mp.getRemoteVehicles()){
      const v = Math.hypot(rv.vx, rv.vz);
      if (v < 4.5 || Math.abs(pos.y - rv.pos.y) > 2.2) continue;
      if (Math.hypot(pos.x - rv.pos.x, pos.z - rv.pos.z) < rv.rad + .9){
        triggerRagdoll(rv.vx * 1.15, 4.6 + Math.min(6, v * .22), rv.vz * 1.15, 10);
        hurtPlayer(Math.min(70, v * 2.6));
        return;
      }
    }
  }
}
const promptEl = document.getElementById('prompt');
const streetEl = document.getElementById('street'); let streetT = 0;
let _lastPrompt = null, _lastInVeh = null, _lastCarHud = null, _lastHeliHud = null;
const carHud = document.getElementById('carhud'), spdEl = document.getElementById('spd'), fuelEl = document.getElementById('fuel'), nitroEl = document.getElementById('nitro'), hpEl = document.getElementById('carhp');
const heliHud = document.getElementById('helihud'), hSpdEl = document.getElementById('hspd'), hAltEl = document.getElementById('halt'), hRpmEl = document.getElementById('hrpm'), hHpEl = document.getElementById('hhp');
function update(dt){
  updateCar(dt);
  updateHeli(dt, flying, keys, clock.elapsedTime);
  if (flying){ facing = heli.h; pos.set(heli.x, heli.y, heli.z); }
  // Actualizar red e interpolación ANTES de leer ridePeer para eliminar el desfase de 1 cuadro al ir de acompañante
  mp.update(dt, clock.elapsedTime);
  const curVehUid = driving && cur ? cur.uid : flying ? heliUid() : riding ? riding.uid : '';
  voice.update(dt, { pos, yaw, myVeh: curVehUid, peers: mp.getVoicePeers?.() || [] });
  races?.update(dt);
  pen?.update(dt);
  juegos?.update(dt);
  caceria?.update(dt);
  social?.update(dt);
  protT = Math.max(0, protT - dt);
  share.update(dt);
  rulesTick(dt);
  let ridePeer = null;   // el vehículo en el que voy de acompañante (lo maneje alguien o no)
  if (riding){
    const v = share.find(riding.uid);
    // al cambiar de dueño el auto puede faltar un instante: se espera en el lugar antes de bajarse
    if (v){ riding.v = v; riding.lostT = 0; } else riding.lostT += dt;
    if (riding.lostT > 2) exitPassenger();
    else { ridePeer = riding.v; pos.copy(ridePeer.pos); facing = ridePeer.h; }
    if (riding?.bike && ridePeer?.q){   // la moto se cayó: el acompañante también sale volando
      const q = ridePeer.q, up = 1 - 2 * (q.x * q.x + q.z * q.z), k = 1 - Math.exp(-3 * dt);
      const f = riding.fly ||= { x: 0, z: 0, up: false };
      if (up > .55) f.up = true;
      if (f.up && up < .42){ exitPassenger(true); mp.broadcastRide(ridePeer.uid, false); triggerRagdoll(f.x * .7, 4.2, f.z * .7, 9); hurtPlayer(Math.min(50, Math.hypot(f.x, f.z) * 2)); ridePeer = null; mp.sendStateNow(); }
      else if (ridePeer.driver){ f.x += (ridePeer.vx - f.x) * k; f.z += (ridePeer.vz - f.z) * k; }
    }
  }
  updateMotoBays(dt);
  if (P.onBike && !(driving && cur?.def.bike) && !riding?.bike) motos.unpose(P);
  rag.cd = Math.max(0, rag.cd - dt);
  punchT += dt; punchCd = Math.max(0, punchCd - dt);
  ranNow = false;
  if (rag.active) updateRagdoll(dt);
  else if (driving || flying || riding) bhopHud.style.display = 'none';
  else if (pen?.controls()) pen.foot(dt, keys);
  else updateFoot(dt);
  social?.applyLocal(P, dt, !driving && !flying && !riding && !rag.active);
  // stamina (correr gasta, ~7.7 s a full; si llegás a 0 no corrés hasta recuperar un 35 %) y vida (se recupera sola si no te pegan por 6 s)
  if (ranNow && !ADMIN.on){ plSt = Math.max(0, plSt - (footCfg?.drain ?? 13) * dt); if (plSt <= 0) stTired = true; }
  else if (!diveAir && diveSlideT <= 0) { plSt = Math.min(100, plSt + (stTired ? 14 : footCfg?.regen ?? 24) * dt); if (stTired && plSt >= 35) stTired = false; }
  if (hpCalmT > 0) hpCalmT -= dt; else if (plHp > 0 && plHp < 100 && !rag.active) plHp = Math.min(100, plHp + 5 * dt);
  inv?.update(dt);
  updateFx(dt);
  const footPrompt = () => {
    { const cp = caceria?.prompt(); if (cp || caceria?.playing) return cp || ''; }
    if (pen?.playing || juegos?.playing) return '';
    { const ap = inv?.prompt(); if (ap) return ap; }
    { const jp =juegos?.prompt() || social?.prompt(); if (jp) return jp; }
    { const pp = pen?.prompt(); if (pp) return pp; }
    if (nearCreador()) return 'E: crear una carrera o cargar un código';
    if (nearComunaOut()) return 'E: entrar a la Comuna de Peyrano (adentro se crean carreras)';
    if (nearComunaIn()) return 'E: salir de la Comuna (volver a la plaza)';
    if (nearChurchOut()) return 'Pulsa E para entrar';
    if (nearChurchIn()) return 'Pulsa E para salir';
    if (share.menuOpen) return '';
    if (share.pending) return 'Pidiendo el auto…';
    const v = share.near(pos);
    const nb = nearBay();
    if (nb?.moto && (!v || nb.dist < v.dist)) return 'E: subirte a la ' + CAR_DEFS[nb.key].name;
    if (v) return share.prompt(v);
    if (nb) return 'E: sacar ' + CAR_DEFS[nb.key].name;
    return '';
  };
  const rideOcc = riding && ridePeer ? share.occupants(ridePeer) : null;
  const rideSeats = rideOcc ? { occupied: rideOcc.filter(Boolean).length, max: share.seatsOf(ridePeer.key) } : null;
  const nextPrompt = rag.active
    ? (!rag.landed ? '' : rag.landT >= 3 ? 'Espacio para levantarte' : `Podés levantarte en ${Math.ceil(3 - rag.landT)}...`)
    : riding && ridePeer
    ? `${rideOcc[0] ? `Maneja ${rideOcc[0].name}` : riding.bike ? 'No maneja nadie · 1: pasar adelante' : 'No maneja nadie · 1: pasar al volante'} (${rideSeats.occupied}/${rideSeats.max}) · 1-${rideSeats.max}: cambiar de asiento · E para bajar`
    : flying
    ? (heli.broken ? 'El helicóptero está roto (reparalo desde el panel Admin)' : heli.flip ? 'El helicóptero volcó (reparalo o invocalo desde Vehículos en Admin)' : heli.hp < 25 ? '¡Turbina dañada! Aterrizá pronto' : '')
    : driving
    ? (ruanos?.isOpen ? '' : nearTaller() ? 'E: entrar a Los Ruanos Custom (arreglar y pintar)' : car.broken ? (car.drowned ? 'Se te ahogó el motor: no arranca más' : `${cur.def.bike ? 'La moto está rota' : 'El auto está roto'}: no arranca`) + (canTow() ? ' · F: llamar a la grúa de Los Ruanos Custom' : '') : car.flip ? 'Volcaste: usá A / D para darlo vuelta' : car.hp < 20 ? '¡El motor está por romperse!' : nearPump() && Math.abs(car.speed) < 1.5 ? (car.fuel < .999 ? (keys.KeyF ? 'Cargando nafta...' : 'Mantené F para cargar nafta') : 'Tanque lleno')
       : car.fuel <= 0 ? '¡Sin nafta! Andá despacio hasta la Shell' : car.fuel < .12 ? 'Queda poca nafta: cargá en la Shell' : '')
    : footPrompt();
  if (nextPrompt !== _lastPrompt) { _lastPrompt = nextPrompt; promptEl.textContent = nextPrompt; }
  if (comunaLuz && !ruanos?.isOpen) { const want = isInsideComuna(); if (comunaLuz.visible !== want) comunaLuz.visible = want; }
  // Motor de sonido en tiempo real + partículas y sonidos cuando viajás de acompañante
  const ridingCar = !!(riding && riding.mode === 'car' && ridePeer);
  const ridingHeli = !!(riding && riding.mode === 'heli' && ridePeer);
  let rDef = null, rBroken = false, rHasDriver = false, rSpd = 0, rSkid = 0;
  if (ridingCar){
    rDef = CAR_DEFS[ridePeer.key] || CAR_DEFS.kangoo;
    rBroken = !!((ridePeer.fl & 1) || (ridePeer.hp ?? 100) <= 0);
    const rDrowned = !!(ridePeer.fl & 2);
    rHasDriver = !!ridePeer.driver && !rBroken && (ridePeer.fuel ?? 1) > 0;
    const rVx = ridePeer.vx || 0, rVz = ridePeer.vz || 0, rSp = Math.hypot(rVx, rVz);
    rSpd = Math.abs(ridePeer.speed || 0) > .2 ? ridePeer.speed : rSp;
    const prevSpd = riding.prevSpd ?? Math.abs(rSpd);
    const accel = (Math.abs(rSpd) - prevSpd) / Math.max(dt, .016);
    riding.prevSpd = Math.abs(rSpd);
    const wantThr = rHasDriver && (ridePeer.turbo || accel > .55 || (Math.abs(rSpd) > 3.5 && accel > -1.5)) ? 1 : 0;
    riding.thr = (riding.thr || 0) + (wantThr - (riding.thr || 0)) * (1 - Math.exp(-8 * dt));
    const rx = ridePeer.pos.x, rz = ridePeer.pos.z, gy = groundY(rx, rz);
    const pl = poolAt(rx, rz), rv = pl ? { water: pl.waterY } : riverAt(rx, rz);
    const rWet = !!(rv && rv.water - ridePeer.pos.y > -.65);
    const rOnGnd = Math.abs(ridePeer.pos.y - gy) < (rDef.chY || .7) + 1.1;
    const sinH = Math.sin(ridePeer.h), cosH = Math.cos(ridePeer.h);
    const latSpd = Math.abs(rVx * cosH - rVz * sinH);
    rSkid = (!rWet && rOnGnd && rHasDriver && rSp > 4.2 && (latSpd > 2.4 || accel < -9.5))
      ? Math.min(1, (Math.max(0, latSpd - 2.0) * .18 + (accel < -9.5 ? .45 : 0)) * Math.min(1, rSp / 6)) : 0;

    // Si es un vehículo simulado por otro jugador, emitir sus partículas locales (polvo, ripio, marcas, humo)
    if (!ridePeer.car){
      const rearWheels = rDef.bike
        ? [[rx + sinH * rDef.wzr, rz + cosH * rDef.wzr]]
        : [
            [rx - cosH * rDef.wx + sinH * rDef.wzr, rz + sinH * rDef.wx + cosH * rDef.wzr],
            [rx + cosH * rDef.wx + sinH * rDef.wzr, rz - sinH * rDef.wx + cosH * rDef.wzr],
          ];
      if (rSkid > .15){
        const ang = Math.atan2(rVx, rVz);
        for (const [wx, wz] of rearWheels) addSkid(wx, groundY(wx, wz), wz, ang, rSp * dt + .15);
      }
      if (!rWet && rOnGnd && rSp > 3.5){
        const rSurf = roadSurfaceAt(rx, rz);
        if (rSurf === 'dirt' || rSurf === 'gravel'){
          const bx = -rVx / rSp, bz = -rVz / rSp, boost = 1 + rSkid * 1.4;
          if (rSurf === 'dirt'){
            riding.dustAcc = (riding.dustAcc || 0) + dt * Math.min(28, rSp * 1.05 * boost);
            while (riding.dustAcc >= 1){
              riding.dustAcc -= 1;
              const [wx, wz] = rearWheels[(Math.random() * rearWheels.length) | 0];
              emitDust(wx, groundY(wx, wz), wz, bx, bz, rSp, false);
            }
          } else {
            riding.pebAcc = (riding.pebAcc || 0) + dt * Math.min(44, rSp * 1.75 * boost);
            while (riding.pebAcc >= 1){
              riding.pebAcc -= 1;
              const [wx, wz] = rearWheels[(Math.random() * rearWheels.length) | 0];
              emitPebble(wx, groundY(wx, wz), wz, bx, bz, rSp);
            }
            if (rSp > 9.5){
              riding.dustAcc = (riding.dustAcc || 0) + dt * Math.min(12, (rSp - 8) * .45 * boost);
              while (riding.dustAcc >= 1){
                riding.dustAcc -= 1;
                const [wx, wz] = rearWheels[(Math.random() * rearWheels.length) | 0];
                emitDust(wx, groundY(wx, wz), wz, bx, bz, rSp, true);
              }
            }
          }
        }
      }
      const rHp = ridePeer.hp ?? 100;
      if (rHp < 45 && !rDrowned){
        const rate = rHp <= 0 ? 14 : rHp < 20 ? 10 : 4.5;
        riding.smkAcc = (riding.smkAcc || 0) + dt * rate;
        const bk = rDef.bike, f = bk ? .1 : 1.55, f2 = bk ? .2 : 1.8, w = bk ? .2 : .6;
        while (riding.smkAcc > 1){
          riding.smkAcc -= 1;
          emitSmoke(rx + sinH * f + (Math.random() - .5) * w, ridePeer.pos.y + (bk ? .6 : 1.05), rz + cosH * f + (Math.random() - .5) * w, rHp < 20);
        }
        if (rHp < 20 && Math.random() < dt * 2) emitSparks(rx + sinH * f2, ridePeer.pos.y + (bk ? .45 : .8), rz + cosH * f2, sinH, cosH, 1);
      }
    }
  }
  audio.setHorn(!!(driving && cur && !car.broken && keys.KeyH), cur ? cur.key : 'kangoo');
  const mfx = monteFx.state, enMonte = mfx.aud > .95 && ctx.inPoly(pos.x, pos.z, monteFx.RAY_POLY), ham = ctx.monteHamaca;
  const gInfo = groundInfoAt(pos.x, pos.z, pos.y, enMonte);
  const footSpd = (riding || rag.active) ? 0 : vel.length() * (1 - .55 * proneT);
  const isFootRun = !!(ranNow || ((keys.ShiftLeft || keys.ShiftRight) && (ADMIN.on || !stTired) && !prone && !inv?.guarding && footSpd > 5.0));
  audio.update(dt, {
    driving: driving || (ridingCar && rHasDriver),
    flying: flying || ridingHeli,
    car: driving ? (cur ? cur.state : null) : (ridingCar ? { speed: rSpd, turbo: !!ridePeer.turbo, broken: rBroken } : null),
    carKey: driving ? (cur ? cur.key : 'kangoo') : (ridingCar ? (ridePeer.key || 'kangoo') : 'kangoo'),
    carVmax: driving ? (cur ? cur.def.vmax : 36) : (ridingCar ? (rDef.vmax || 36) : 36),
    throttle: driving ? (cur ? (cur.thr || 0) : 0) : (ridingCar ? (riding.thr || 0) : 0),
    skid: driving ? (cur ? (cur.skidLvl || 0) : 0) : (ridingCar ? rSkid : 0),
    refueling: cur ? !!cur.refueling : false,
    heli: ridingHeli ? { rpm: ridePeer.rpm || 0 } : (heli.spawned ? heli : null),
    heliColl: ridingHeli ? ((ridePeer.vy || 0) > 1.2 ? 1 : 0) : heli.inColl,
    heliDist: ridingHeli ? 0 : (heli.spawned ? Math.hypot(pos.x - heli.x, pos.z - heli.z) : 999),
    onGround: (riding || rag.active) ? false : onGround,
    adminFly: !!(ADMIN.on && ADMIN.fly),
    footSpeed: footSpd,
    running: isFootRun,
    surface: gInfo.surface,
    insideComuna: isInsideInterior(),
    onStep: (s, isR, side) => {
      if (isR || s === 'water' || s === 'snow'){
        const sp = vel.length();
        const bx = sp > .2 ? -vel.x / sp : -Math.sin(facing);
        const bz = sp > .2 ? -vel.y / sp : -Math.cos(facing);
        emitFootFx(pos.x, pos.y, pos.z, bx, bz, sp, s, gInfo.color, isR, false, side);
      }
    },
    nightFactor: ctx.dayNight ? ctx.dayNight.state.nightFactor : 0,
    weather: ctx.weather ? ctx.weather.getAudioState(isInsideInterior()) : null,
    monte: {
      k: mfx.aud, water: mfx.water, gust: mfx.gust, nf: ctx.dayNight ? ctx.dayNight.state.nightFactor : 0, yaw,
      flying, driving: driving || !!riding, onFoot: !driving && !flying && !riding && !rag.active && onGround, speed: vel.length(),
      llorona: llorona.state, x: pos.x, z: pos.z,
      hamaca: ham ? { d: Math.hypot(ham[0] - pos.x, ham[1] - pos.z), az: Math.atan2(ham[0] - pos.x, ham[1] - pos.z) } : null,
    },
  });
  const inVeh = !!(driving || flying || riding);
  if (inVeh !== _lastInVeh) { _lastInVeh = inVeh; document.body.classList.toggle('inveh', inVeh); }
  const showCarHud = !!(driving || ridingCar);
  if (showCarHud !== _lastCarHud) { _lastCarHud = showCarHud; carHud.style.display = showCarHud ? 'block' : 'none'; }
  const showHeliHud = !!(flying || ridingHeli);
  if (showHeliHud !== _lastHeliHud) { _lastHeliHud = showHeliHud; heliHud.style.display = showHeliHud ? 'block' : 'none'; }
  if ((streetT -= dt) <= 0){ streetT = .25; streetEl.textContent = '📍 ' + (isInsideChurch() ? 'Parroquia Ntra. Sra. de Luján' : streetAt(pos.x, pos.z)); }
  if (driving && cur){
    if (carNameEl){
      const n = mp.connected ? share.count({ uid: cur.uid, key: cur.key, driver: 'yo' }) : 1;
      carNameEl.textContent = n > 1 ? `${cur.def.name} · 👥 ${n}/${share.seatsOf(cur.key)}` : cur.def.name;
    }
    if (nitroRowEl) nitroRowEl.style.display = (cur.def.turbo || cur.gameTurbo || cur.customTurbo) ? '' : 'none';
    spdEl.textContent = Math.round(Math.abs(car.speed) * 3.6);
    fuelEl.style.width = (car.fuel * 100).toFixed(1) + '%'; fuelEl.style.background = car.fuel < .15 ? '#e0453a' : '#f2c21b';
    nitroEl.style.width = (car.nitro * 100).toFixed(1) + '%'; nitroEl.style.background = car.nitroLock ? '#7d8a94' : '#5ec8ff';   // gris: recargando, todavía no se puede usar
    hpEl.style.width = car.hp.toFixed(1) + '%'; hpEl.style.background = car.hp > 55 ? '#4cc94c' : car.hp > 25 ? '#e8b923' : '#e0453a';
  } else if (ridingCar){
    if (carNameEl) carNameEl.textContent = `${riding.label} · 👥 ${rideSeats.occupied}/${rideSeats.max}`;
    if (nitroRowEl) nitroRowEl.style.display = 'none';
    spdEl.textContent = Math.round(Math.abs(ridePeer.speed) * 3.6);
    fuelEl.style.width = (ridePeer.fuel * 100).toFixed(1) + '%'; fuelEl.style.background = ridePeer.fuel < .15 ? '#e0453a' : '#f2c21b';
    hpEl.style.width = ridePeer.hp + '%'; hpEl.style.background = ridePeer.hp > 55 ? '#4cc94c' : ridePeer.hp > 25 ? '#e8b923' : '#e0453a';
  }
  if (flying){
    hSpdEl.textContent = Math.round(heli.speed * 3.6);
    hAltEl.textContent = Math.round(heli.alt);
    hRpmEl.style.width = (heli.rpm * 100).toFixed(1) + '%';
    hRpmEl.style.background = heli.rpm > .7 ? '#38bdf8' : '#f2c21b';
    hHpEl.style.width = heli.hp.toFixed(1) + '%';
    hHpEl.style.background = heli.hp > 55 ? '#4cc94c' : heli.hp > 25 ? '#e8b923' : '#e0453a';
  } else if (ridingHeli){
    hSpdEl.textContent = Math.round(Math.abs(ridePeer.speed) * 3.6);
    hAltEl.textContent = Math.round(Math.max(0, ridePeer.pos.y - ruralReliefY(ridePeer.pos.x, ridePeer.pos.z)));
    hRpmEl.style.width = (Math.min(1, Math.max(0, ridePeer.rpm)) * 100).toFixed(1) + '%';
    hRpmEl.style.background = ridePeer.rpm > .7 ? '#38bdf8' : '#f2c21b';
    hHpEl.style.width = ridePeer.hp + '%'; hHpEl.style.background = '#4cc94c';
  }
  const fov = (driving && car.turbo) || (ridingCar && ridePeer.turbo) ? OPT.fov + 14 : flying ? OPT.fov + Math.min(10, heli.speed * .18) : ridingHeli ? OPT.fov + Math.min(10, Math.abs(ridePeer.speed) * .18) : OPT.fov * (inv?.zoom || 1);
  if (Math.abs(camera.fov - fov) > .05){ camera.fov += (fov - camera.fov) * (1 - Math.exp(-((inv?.aiming > .02 || inv?.guard > .02) ? 16 : 5) * dt)); camera.updateProjectionMatrix(); }
  promptEl.style.display = promptEl.textContent ? 'block' : 'none';
  // cámara (primera persona automática al acercar el zoom por debajo de 1.35 m)
  const spec = specFn?.() || null;
  const fp = isFirstPerson() && !spec;
  if (!driving && !flying && !riding && !rag.active) P.g.visible = !fp && !hideMe;
  // arriba de la moto se los ve sentados (en primera persona se esconde tu cuerpo para que no tape)
  if (!rag.active && driving && cur?.def.bike){ P.g.visible = !fp; motos.pose(P, cur.def, 0, CAR.g.position, CAR.g.quaternion); }
  else if (!rag.active && riding?.bike && ridePeer?.q){ P.g.visible = true; motos.pose(P, riding.bike, riding.seat, ridePeer.pos, ridePeer.q); }
  else if ((driving && cur) || riding) P.g.visible = false;
  if (driving && performance.now() / 1000 - lastMouse > 1.2 && car.speed > 1) yaw = lerpAngle(yaw, car.h + Math.PI, 1 - Math.exp(-2.5 * dt));
  if (flying && performance.now() / 1000 - lastMouse > 1.3 && heli.speed > 3) yaw = lerpAngle(yaw, heli.h + Math.PI, 1 - Math.exp(-2.2 * dt));
  if (ridePeer && performance.now() / 1000 - lastMouse > 1.2 && Math.abs(ridePeer.speed) > 1.5) yaw = lerpAngle(yaw, ridePeer.h + Math.PI, 1 - Math.exp(-2.4 * dt));
  const tgt = spec ? new THREE.Vector3(spec.x, spec.y + 1.6, spec.z) : new THREE.Vector3(pos.x, pos.y + (rag.active ? .75 : (flying || ridingHeli) ? 1.85 : (driving || ridingCar) ? 1.3 : (1.6 - 1.05 * proneT)), pos.z);
  const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  if (fp){
    if (driving && cur){
      const eye = (cur.def.bike ? new THREE.Vector3(0, ...cur.def.eye) : new THREE.Vector3(0, cur.def.chY + .82, .32)).applyQuaternion(cur.model.g.quaternion).add(cur.model.g.position);
      camera.position.copy(eye);
    } else if (flying){
      const eye = new THREE.Vector3(0, 1.45, .85).applyQuaternion(HELI.g.quaternion).add(HELI.g.position);
      camera.position.copy(eye);
    } else {
      const bob = onGround ? Math.abs(Math.cos(phase)) * Math.min(vel.length() / 5, 1) * .03 : 0;
      camera.position.set(pos.x, pos.y + (1.60 - 1.18 * proneT) + bob * (1 - .6 * proneT), pos.z);
    }
    if (camShake > .01){ const k = camShake * .14; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k; camera.position.z += (Math.random() - .5) * k; }
    camera.lookAt(camera.position.x - dir.x * 10, camera.position.y - dir.y * 10, camera.position.z - dir.z * 10);
  } else {
    // con un arma en la mano: cámara sobre el hombro derecho, más cerca, y todavía más cerca al apuntar (clic derecho)
    const armed = !driving && !flying && !riding && !rag.active && !!inv?.armed, ads = armed ? inv.aiming : 0;
    const guardK = (!driving && !flying && !riding && !rag.active) ? (inv?.guard || 0) : 0;
    camSide += ((armed ? .55 + ads * .1 : guardK * .48) - camSide) * (1 - Math.exp(-10 * dt));
    tgt.y += armed ? .05 : guardK * .04;
    const modeMax = (flying || ridingHeli) ? 18 : (driving || ridingCar) ? 9.5 : 6.8;
    if (dist > modeMax) dist = modeMax;
    let cd = isInsideInterior() ? Math.min(dist, isInsideChurch() ? 5.5 : 5.2) : dist;
    if (camMax != null) cd = Math.min(cd, spec ? 8 : camMax);   // la cámara no se mete adentro de las paredes ni atraviesa el techo de la Comuna
    if (armed) cd = Math.min(cd, 3.6) + (1.6 - Math.min(cd, 3.6)) * ads;
    else if (guardK > .01) cd = cd + (Math.min(cd, 2.85) - cd) * guardK;
    // interiores de bloques (ctx.interiors: p. ej. el galpón grande junto al comedor): cámara más cerca y techo escondido
    { let inn = null; for (const f of (ctx.interiors || [])){ const inside = !inn && f.test(pos.x, pos.z); if (inside) inn = f; if (f._in !== inside){ f._in = inside; f.setInside(inside); } } if (inn) cd = Math.min(cd, inn.cam); }
    const _church = isInsideChurch();
    for (let d = _church ? .35 : 1.5; d <= cd; d += _church ? .2 : .5){
      const x = tgt.x + dir.x * d, y = tgt.y + dir.y * d, z = tgt.z + dir.z * d;
      if (!(ADMIN.on && ADMIN.noclip) && y < 7 + ruralReliefY(x, z) && insideCol(x, z)){ cd = Math.max(_church ? .28 : 1.2, d - (_church ? .25 : .7)); break; }
    }
    camDist += (cd - camDist) * (cd < camDist ? 1 : 1 - Math.exp(-4 * dt));
    camera.position.copy(tgt).addScaledVector(dir, camDist);
    if (camSide > .005) camera.position.add(new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(camSide));   // a la derecha: el personaje queda a la izquierda de la mira
    // mirar para arriba: si la cámara toca el piso se queda ahí, pero sigue girando hacia arriba (no se traba mirando al personaje)
    const gy = groundY(camera.position.x, camera.position.z, camera.position.y + 1) + (.35 - .10 * proneT);
    { const rvC = riverAt(camera.position.x, camera.position.z), plC = poolAt(camera.position.x, camera.position.z) || poolAt(pos.x, pos.z), baseY = ROAD_Y + ruralReliefY(camera.position.x, camera.position.z); const minY = plC ? (plC.floorY + .22) : rvC ? Math.max(gy, rvC.water + .3) : Math.max(baseY + (.38 - .13 * proneT), gy); if (camera.position.y < minY) camera.position.y = minY; }   // en el arroyo la cámara baja por la barranca; en la pileta se puede sumergir con el jugador
    if (isInsideComuna() && camera.position.y > 4.25) camera.position.y = 4.25;
    if (_church) iglesiaInt.clampCam(camera.position, pos);
    if (camShake > .01){ const k = camShake * .22; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k; camera.position.z += (Math.random() - .5) * k; }   // sacudón de cordones, choques y caídas
    camera.lookAt(camera.position.x - dir.x * 30, camera.position.y - dir.y * 30, camera.position.z - dir.z * 30);
  }
  ruanos?.update(dt);
  if (ruanos?.ready()) ruanos.cam(dt, camera, viewSize()[0]);   // en el taller: cámara de vidriera alrededor del vehículo
  if (camOver){ const o = camOver(); if (o){ camera.position.copy(o.p); camera.lookAt(o.l); } else camOver = null; }   // repetición de una carrera

  const _plCam = poolAt(camera.position.x, camera.position.z);
  underwaterFx.style.display = (_plCam && camera.position.y < _plCam.waterY) ? 'block' : 'none';
  if (!driving && !flying && !riding && !promptEl.textContent){
    const _plFoot = poolAt(pos.x, pos.z);
    if (_plFoot && (_plFoot.waterY - _plFoot.floorY) > 1.0 && pos.y < _plFoot.waterY - .15){
      promptEl.textContent = 'Espacio: subir / salir  ·  C: sumergirse';
      promptEl.style.display = 'block';
    }
  }
  updateSun(pos.x, pos.z, yaw, shadowRadiusFor(OPT.shadows, shadowModeNow()));
}

/* =========================================================
   Minimapa (con los colores de tu leyenda, girado como la foto)
   ========================================================= */
const OFF = 6400, OSC = 2;          // cubre ±1600 m, 2 m por px
const off = document.createElement('canvas'); off.width = off.height = OFF / OSC;
{
  const c = off.getContext('2d'), T = (x, z) => [(x + OFF/2) / OSC, (z + OFF/2) / OSC];
  c.fillStyle = '#5a7a3a'; c.fillRect(0, 0, off.width, off.height);
  for (const [x0, z0, x1, z1, col] of mapFields){ const [a, b] = T(x0, z0), [e, f] = T(x1, z1); c.fillStyle = col; c.fillRect(a, b, e - a, f - b); }
  { const [a, b] = T(TX0, TZ0), [e, f] = T(TX1, TZ1); c.fillStyle = '#4e6b33'; c.fillRect(a, b, e - a, f - b); }
  for (const [x0, z0, x1, z1, col] of mapRects){ const [a, b] = T(x0, z0), [e, f] = T(x1, z1); c.fillStyle = col || '#3a3f36'; c.fillRect(a, b, e - a, f - b); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  const roads = mapRoads.filter(r => !r.top).sort((a, b) => (a.y || 0) - (b.y || 0)).concat(mapRoads.filter(r => r.top));
  for (const r of roads){
    c.strokeStyle = r.col; c.lineWidth = Math.max(2, r.w / OSC * 0.9);
    c.beginPath(); r.pts.forEach((p, i) => { const [a, b] = T(...p); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke();
  }
}

/* =========================================================
   Interior de la Comuna de Peyrano (espacio interior interactivo con tecla E)
   ========================================================= */
const COMUNA_IX = 8000, COMUNA_IZ = 8000;
const COMUNA_DOOR_OUT = [32.0, -402.1];
const COMUNA_DOOR_IN  = [COMUNA_IX, COMUNA_IZ + 6.7];
const iglesiaInt = buildIglesiaInterior(ctx);
function isInsideChurch(){ return Math.hypot(pos.x - iglesiaInt.IX, pos.z - iglesiaInt.IZ) < 55; }
function isInsideInterior(){ return isInsideComuna() || isInsideChurch(); }
function nearChurchOut(){ return !driving && !flying && !riding && !rag.active && Math.hypot(pos.x - iglesiaInt.DOOR_OUT[0], pos.z - iglesiaInt.DOOR_OUT[1]) < 4.2; }
function nearChurchIn(){ return !driving && !flying && !riding && !rag.active && pos.y < 2.2 && Math.hypot(pos.x - iglesiaInt.DOOR_IN[0], pos.z - iglesiaInt.DOOR_IN[1]) < 3.0; }
function toggleChurch(){
  if (nearChurchOut()){
    if (ADMIN.on && ADMIN.fly){ ADMIN.fly = false; vy = 0; }
    pos.set(iglesiaInt.SPAWN_IN[0], iglesiaInt.SPAWN_IN[1], iglesiaInt.SPAWN_IN[2]); vel.set(0, 0);
    facing = Math.PI; yaw = 0; pitch = .16; dist = 5.0; camDist = 5.0;
    streetT = 0; iglesiaInt.setActive(true); lod.cullFar(1);
    return true;
  }
  if (nearChurchIn()){
    const ox = iglesiaInt.EXIT_OUT[0], oz = iglesiaInt.EXIT_OUT[1];
    pos.set(ox, groundY(ox, oz), oz); vel.set(0, 0);
    facing = Math.PI / 2; yaw = -Math.PI / 2; pitch = .28; dist = 6; camDist = 6;
    streetT = 0; iglesiaInt.setActive(false);
    return true;
  }
  return false;
}
function isInsideComuna(){ return Math.hypot(pos.x - COMUNA_IX, pos.z - COMUNA_IZ) < 40; }
function nearComunaOut(){ return !driving && !flying && !riding && !rag.active && Math.hypot(pos.x - COMUNA_DOOR_OUT[0], pos.z - COMUNA_DOOR_OUT[1]) < 3.6; }
function nearComunaIn(){ return !driving && !flying && !riding && !rag.active && Math.hypot(pos.x - COMUNA_DOOR_IN[0], pos.z - COMUNA_DOOR_IN[1]) < 2.8; }
const CREADOR_AT = [COMUNA_IX + 8.9, COMUNA_IZ + 5];   // mostrador de la Oficina de Carreras
function nearCreador(){ return !!creador && !driving && !flying && !riding && !rag.active && Math.hypot(pos.x - CREADOR_AT[0], pos.z - CREADOR_AT[1]) < 2.3; }
// Los Ruanos Custom: manejando, en el portón del taller de la Shell; y con el vehículo roto, la grúa desde cualquier lado
const canTaller = () => !!ruanos && driving && !!cur && !rag.active && !races?.racing && !races?.inCircle && !juegos?.playing && !pen?.playing && !social?.busy;
const nearTaller = () => canTaller() && ruanos.inZone(car) && car.y - ruralReliefY(car.x, car.z) < 2.5;
const canTow = () => canTaller() && car.broken && !bigOpen;
let comunaLuz = null;   // la luz del interior de la Comuna; mientras estás en el menú del taller alumbra ahí (así no hay una luz más en todo el juego)
function toggleComuna(){
  if (nearComunaOut()){
    if (ADMIN.on && ADMIN.fly){ ADMIN.fly = false; vy = 0; }
    pos.set(COMUNA_IX, 0, COMUNA_IZ + 5.4); vel.set(0, 0);
    facing = Math.PI; yaw = 0; pitch = .26; dist = 5.2; camDist = 5.2;
    streetT = 0;
    return true;
  }
  if (nearComunaIn()){
    const ox = COMUNA_DOOR_OUT[0], oz = COMUNA_DOOR_OUT[1] + 1.5;
    pos.set(ox, groundY(ox, oz), oz); vel.set(0, 0);
    facing = 0; yaw = Math.PI; pitch = .32; dist = 6; camDist = 6;
    streetT = 0;
    return true;
  }
  return false;
}
{
  const IX = COMUNA_IX, IZ = COMUNA_IZ, Wd = 24, Dp = 16, H = 4.6;
  const x0 = IX - Wd / 2, x1 = IX + Wd / 2, z0 = IZ - Dp / 2, z1 = IZ + Dp / 2;
  const g = group(IX, IZ);
  // Luz cálida propia del interior
  const ilight = new THREE.PointLight(0xfff6e5, 1.1, 35); ilight.position.set(IX, 4.1, IZ); ilight.visible = false; scene.add(ilight); comunaLuz = ilight;

  // Piso de granito pulido con cuadrícula de baldosas y guarda perimetral
  bx(g, 0, -.12, 0, Wd + .8, .12, Dp + .8, '#dcd6ca');
  for (let ix = -11; ix <= 11; ix += 2) for (let iz = -7; iz <= 7; iz += 2){
    bx(g, ix, 0, iz, 1.94, .02, 1.94, (Math.round(ix / 2 + iz / 2) % 2 === 0) ? '#eae5da' : '#e0dbd0');
  }
  // Alfombra azul de entrada junto a la puerta
  bx(g, 0, .025, 6.4, 2.8, .02, 1.8, '#1d4f8c');
  // Cielorraso blanco con plafones LED luminosos
  bx(g, 0, H, 0, Wd + .6, .2, Dp + .6, '#f6f6f4');
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const lx of [-8, -2.5, 2.5, 8]) for (const lz of [-4.5, 0, 4.5]){
    const led = new THREE.Mesh(new THREE.BoxGeometry(2.4, .06, .9), ledMat);
    led.position.set(lx, H - .03, lz); g.add(led);
  }

  // Paredes perimetrales (crema institucional con franja verde lima Comuna #c8d94a y zócalo gris piedra)
  const WALL = '#f2efe6', LIME = '#c8d94a', BASE = '#9a9488', WOOD = '#6e492d', WOOD2 = '#8c5e3c';
  // Pared Norte (fondo, z = -Dp/2)
  bx(g, 0, 0, -Dp / 2, Wd, H, .35, WALL);
  bx(g, 0, 0, -Dp / 2 + .19, Wd, .25, .04, BASE);
  bx(g, 0, 1.05, -Dp / 2 + .19, Wd, .32, .04, LIME);
  // Pared Sur (frente con puerta vidriada de salida y ventanas, z = +Dp/2)
  bx(g, -6.8, 0, Dp / 2, 10.4, H, .35, WALL);
  bx(g,  6.8, 0, Dp / 2, 10.4, H, .35, WALL);
  bx(g, 0, 2.8, Dp / 2, 3.2, H - 2.8, .35, WALL);
  bx(g, 0, 0, Dp / 2 - .18, Wd, .25, .04, BASE);
  // Puerta doble vidriada de salida (z = +Dp/2)
  bx(g, 0, 0, Dp / 2 - .05, 2.5, 2.8, .16, '#eceef0');
  bx(g, -.6, .15, Dp / 2 - .08, 1.05, 2.45, .08, '#7fb2d8');
  bx(g,  .6, .15, Dp / 2 - .08, 1.05, 2.45, .08, '#7fb2d8');
  signIn(g, 'SALIDA · PLAZA COLÓN', 0, 3.25, Dp / 2 - .22, 2.8, .48, '#217a3c', '#ffffff', Math.PI);
  // Ventanales luminosos en la pared Sur y Oeste (con vista celeste claro y rejas interiores)
  for (const wx of [-8.2, -4.4, 4.4, 8.2]){
    bx(g, wx, 1.1, Dp / 2 - .18, 2.4, 1.9, .08, '#bfe0f5');
    for (let k = -2; k <= 2; k++) bx(g, wx + k * .45, 1.1, Dp / 2 - .22, .05, 1.9, .04, '#5a626a');
  }
  // Pared Oeste y Este
  bx(g, -Wd / 2, 0, 0, .35, H, Dp, WALL); bx(g, -Wd / 2 + .19, 0, 0, .04, .25, Dp, BASE); bx(g, -Wd / 2 + .19, 1.05, 0, .04, .32, Dp, LIME);
  bx(g,  Wd / 2, 0, 0, .35, H, Dp, WALL); bx(g,  Wd / 2 - .19, 0, 0, .04, .25, Dp, BASE); bx(g,  Wd / 2 - .19, 1.05, 0, .04, .32, Dp, LIME);
  for (const wz of [-4.5, 0, 4.5]){
    bx(g, -Wd / 2 + .18, 1.1, wz, .08, 1.9, 2.4, '#bfe0f5');
    for (let k = -2; k <= 2; k++) bx(g, -Wd / 2 + .22, 1.1, wz + k * .45, .04, 1.9, .05, '#5a626a');
  }
  // Colisiones de las 4 paredes exteriores del salón
  addCol(x0 - .4, z0 - .4, x1 + .4, z0 + .25);
  addCol(x0 - .4, z1 - .25, x1 + .4, z1 + .4);
  addCol(x0 - .4, z0 - .4, x0 + .25, z1 + .4);
  addCol(x1 - .25, z0 - .4, x1 + .4, z1 + .4);

  // Helper para armar NPCs (empleados comunales y vecinos)
  const addNpc = (nx, nz, ry, shirtCol, seated = false) => {
    const p = group(IX + nx, IZ + nz, ry);
    const yOff = seated ? -.28 : 0;
    bx(p, -.12, 0, 0, .18, seated ? .45 : .75, .2, '#2b2f3a');
    bx(p,  .12, 0, 0, .18, seated ? .45 : .75, .2, '#2b2f3a');
    bx(p, 0, .75 + yOff, 0, .48, .62, .26, shirtCol);
    bx(p, -.31, .82 + yOff, .08, .13, .5, .15, shirtCol);
    bx(p,  .31, .82 + yOff, .08, .13, .5, .15, shirtCol);
    bx(p, 0, 1.38 + yOff, 0, .28, .3, .28, '#e0b08a');
    bx(p, 0, 1.62 + yOff, -.01, .3, .1, .3, '#3a2616');
    bx(p, -.07, 1.5 + yOff, .145, .05, .05, .02, '#111111');
    bx(p,  .07, 1.5 + yOff, .145, .05, .05, .02, '#111111');
  };

  // ---- 1) MOSTRADOR CENTRAL DE ATENCIÓN AL VECINO / MESA DE ENTRADAS / CAJA ----
  bx(g, .5, 0, -1.2, 10.6, 1.1, .9, WOOD);                          // mostrador frontal largo
  bx(g, .5, 1.1, -1.2, 10.8, .08, 1.05, '#d8d2c5');                 // tapa de granito
  bx(g, .5, .15, -.73, 10.2, .75, .04, '#c8d94a');                  // frente decorativo verde lima
  bx(g, 5.4, 0, -3.8, .9, 1.1, 4.4, WOOD);                          // retorno lateral del mostrador
  bx(g, 5.4, 1.1, -3.8, 1.05, .08, 4.5, '#d8d2c5');
  // Mampara de vidrio de atención con ventanillas
  for (const mx of [-3.2, .5, 4.0]){
    bx(g, mx, 1.18, -.85, 2.6, .85, .04, '#a8cce0');
    bx(g, mx - 1.3, 1.18, -.85, .06, .9, .08, '#d0d5da');
    bx(g, mx + 1.3, 1.18, -.85, .06, .9, .08, '#d0d5da');
  }
  // Carteles colgantes sobre cada puesto de atención
  signIn(g, 'MESA DE ENTRADAS', -3.2, 2.75, -1.2, 2.9, .45, '#1f4e8c', '#ffffff');
  signIn(g, 'CAJA · IMPUESTOS COMUNALES', .5, 2.75, -1.2, 3.6, .45, '#1f4e8c', '#ffffff');
  signIn(g, 'PATENTES · LICENCIAS', 4.1, 2.75, -1.2, 2.9, .45, '#1f4e8c', '#ffffff');
  // Cartel principal institucional en la pared del fondo detrás del mostrador
  signIn(g, 'COMUNA DE PEYRANO · ATENCIÓN AL VECINO', .5, 3.55, -Dp / 2 + .24, 9.5, .78, '#2d3a2e', '#c8d94a');

  // Escritorios, computadoras, sillas y empleados detrás del mostrador
  for (const [wx, col] of [[-3.2, '#2f6fb5'], [.5, '#3b8a5a'], [3.9, '#7a4b94']]){
    bx(g, wx, 0, -3.2, 2.1, .76, 1.0, WOOD2);                       // escritorio
    bx(g, wx, .76, -3.0, .65, .45, .06, '#1e2226');                 // monitor PC
    bx(g, wx, .82, -2.96, .58, .35, .02, '#6fb6e8');                // pantalla encendida
    bx(g, wx, 0, -4.1, .55, .48, .55, '#2b2f36');                   // silla
    bx(g, wx, .48, -4.34, .55, .55, .08, '#2b2f36');
    addNpc(wx, -4.05, 0, col, true);
  }
  // Muebles archivadores contra la pared norte
  for (const ax of [-3.8, -2.2, -.6, 1.0, 2.6, 4.2]){
    bx(g, ax, 0, -7.2, 1.3, 2.1, .7, '#8d949c');
    for (const y of [.35, .85, 1.35, 1.75]) bx(g, ax, y, -6.83, 1.15, .36, .04, '#cfd5dc');
  }
  addCol(IX - 4.9, IZ - 1.75, IX + 5.95, IZ - .65);
  addCol(IX + 4.9, IZ - 6.1, IX + 5.95, IZ - 1.5);
  addCol(IX - 4.6, IZ - 7.6, IX + 5.0, IZ - 6.7);

  // ---- 2) SALA DE ESPERA (bancos tándem, dispenser de agua, plantas, cartelera) ----
  for (const [bx2, bz2] of [[-3.2, 2.4], [2.8, 2.4], [-3.2, 4.8], [2.8, 4.8]]){
    bx(g, bx2, .42, bz2, 3.2, .08, .55, '#2b5b9e');                 // asiento tándem
    bx(g, bx2, .5, bz2 + .24, 3.2, .48, .08, '#2b5b9e');            // respaldo
    for (const sx of [-1.3, 0, 1.3]) bx(g, bx2 + sx, 0, bz2, .1, .42, .45, '#4a4f55');
    addCol(IX + bx2 - 1.65, IZ + bz2 - .35, IX + bx2 + 1.65, IZ + bz2 + .35);
  }
  addNpc(-2.4, 2.3, Math.PI, '#c96a3b', true);                      // vecino esperando
  // Dispenser de agua frío/calor junto a la entrada
  bx(g, 5.2, 0, 6.9, .5, 1.05, .5, '#f0f2f5');
  cylIn(g, 5.2, 1.32, 6.9, .2, .52, '#4db8e8');
  addCol(IX + 4.85, IZ + 6.55, IX + 5.55, IZ + 7.25);
  // Plantas de interior en macetas en las esquinas del hall
  for (const [px, pz] of [[-4.8, 6.9], [4.2, 6.9], [-4.8, -.4]]){
    bx(g, px, 0, pz, .65, .6, .65, '#b5654a');
    bx(g, px, .6, pz, .55, .95, .55, '#3b7a38');
    bx(g, px, 1.3, pz, .8, .6, .8, '#4c8f42');
    addCol(IX + px - .4, IZ + pz - .4, IX + px + .4, IZ + pz + .4);
  }
  // Cartelera institucional de corcho sobre la pared sur (a la izquierda de la salida)
  bx(g, -4.4, 1.25, Dp / 2 - .22, 3.2, 1.6, .08, '#b5834c');
  signIn(g, 'CARTELERA COMUNAL · AVISOS Y ORDENANZAS', -4.4, 2.6, Dp / 2 - .27, 3.0, .28, '#2d3a2e', '#f2c21b', Math.PI);
  for (const [dx, dy, col] of [[-.95, 1.85, '#fff8dc'], [0, 1.9, '#e3f4ff'], [.95, 1.8, '#ffe8e0'], [-.5, 1.45, '#e8f8e8'], [.55, 1.45, '#fff3d6']]){
    bx(g, -4.4 + dx, dy, Dp / 2 - .27, .7, .45, .02, col);
  }

  // ---- 3) DESPACHO DE PRESIDENCIA COMUNAL (sector oeste, x = -12..-5.4) ----
  // Tabique divisorio con ventanal y puerta abierta
  bx(g, -5.4, 0, -4.8, .25, H, 6.4, WALL);
  bx(g, -5.4, 0,  4.4, .25, H, 7.2, WALL);
  bx(g, -5.4, 2.6, -.4, .25, H - 2.6, 2.4, WALL);
  bx(g, -5.4, 1.1, 3.5, .08, 1.6, 3.6, '#a8cce0');                  // vidrio interior del despacho
  signIn(g, 'PRESIDENCIA COMUNAL', -5.24, 2.85, -.4, 2.3, .42, '#1f4e8c', '#ffffff', Math.PI / 2);
  addCol(IX - 5.6, IZ - 8, IX - 5.2, IZ - 1.5);
  addCol(IX - 5.6, IZ + .8, IX - 5.2, IZ + 8);

  // Escritorio presidencial, sillón, banderas de ceremonia (Argentina y Santa Fe) y Presidente Comunal
  bx(g, -8.8, 0, -3.2, 3.2, .78, 1.5, '#54341d');
  bx(g, -8.8, .78, -3.2, 3.35, .07, 1.65, '#3b2312');
  bx(g, -8.8, .85, -3.1, .75, .48, .06, '#1e2226');
  bx(g, -8.8, .9, -3.06, .68, .38, .02, '#7fc2f0');
  bx(g, -8.8, 0, -4.6, .75, .52, .75, '#1f2328');                   // sillón ejecutivo
  bx(g, -8.8, .52, -4.92, .75, .85, .12, '#1f2328');
  addNpc(-8.8, -4.55, 0, '#1e3a5f', true);                          // Presidente Comunal
  // Sillas de visita frente al escritorio presidencial
  for (const sx of [-9.7, -7.9]){
    bx(g, sx, 0, -1.6, .6, .46, .6, '#2b5b9e');
    bx(g, sx, .46, -1.33, .6, .5, .08, '#2b5b9e');
  }
  addCol(IX - 10.5, IZ - 5.1, IX - 7.1, IZ - 1.2);
  // Banderas de ceremonia: Argentina (izquierda) y Provincia de Santa Fe (derecha)
  poleIn(g, [-10.9, 0, -6.6], [-10.9, 2.8, -6.6], .04, '#d4af37');
  bx(g, -10.9, 1.9, -6.35, .06, .75, .5, '#74acdf'); bx(g, -10.9, 1.65, -6.35, .06, .26, .5, '#ffffff');
  poleIn(g, [-6.7, 0, -6.6], [-6.7, 2.8, -6.6], .04, '#d4af37');
  bx(g, -6.7, 1.9, -6.48, .06, .75, .18, '#c82020'); bx(g, -6.7, 1.9, -6.32, .06, .75, .18, '#ffffff'); bx(g, -6.7, 1.9, -6.16, .06, .75, .18, '#74acdf');
  // Cuadro institucional en la pared norte del despacho y Mapa Mural de Peyrano en la pared oeste
  signIn(g, 'COMUNA DE PEYRANO · DPTO. CONSTITUCIÓN · SANTA FE', -8.8, 2.85, -Dp / 2 + .24, 5.4, .85, '#1d3958', '#f2c21b');
  {
    const mapTex = new THREE.CanvasTexture(off); mapTex.colorSpace = THREE.SRGBColorSpace;
    bx(g, -Wd / 2 + .2, 1.15, -2.5, .08, 2.5, 2.5, '#54341d');
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: mapTex }));
    mp.position.set(-Wd / 2 + .26, 2.4, -2.5); mp.rotation.y = Math.PI / 2; g.add(mp);
    signIn(g, 'PLANO CATASTRAL DE PEYRANO', -Wd / 2 + .26, 3.82, -2.5, 2.4, .32, '#2d3a2e', '#ffffff', Math.PI / 2);
  }

  // ---- 4) SALA DE REUNIONES, CULTURA Y RINCÓN MATERO (sector este, x = +6.2..+12) ----
  // Mesa larga de reuniones de la Comisión Comunal
  bx(g, 8.8, 0, -.5, 2.2, .76, 5.4, WOOD2);
  bx(g, 8.8, .76, -.5, 2.35, .06, 5.55, WOOD);
  for (const sz of [-2.4, -.5, 1.4]) for (const sx of [7.3, 10.3]){
    bx(g, sx, 0, sz, .55, .45, .55, '#343a40');
  }
  addCol(IX + 7.1, IZ - 3.3, IX + 10.5, IZ + 2.3);
  // Termo y mate sobre la mesa de reuniones
  cylIn(g, 8.5, .98, -.4, .09, .34, '#c02820');
  cylIn(g, 8.75, .89, -.25, .06, .14, '#5a3a20');
  // Vitrina y mural del Festival Folklórico de Peyrano en la pared este
  signIn(g, 'FESTIVAL FOLKLÓRICO DE PEYRANO · CAPITAL CULTURAL', Wd / 2 - .24, 2.9, -.5, 5.2, .85, '#cfd8e0', '#1d3958', -Math.PI / 2);
  // Mesada / kitchenette con cafetera al fondo este (z = -6.8)
  bx(g, 9.2, 0, -6.9, 4.4, .9, 1.1, '#d8d4ca');
  bx(g, 9.2, .9, -6.9, 4.5, .06, 1.2, '#4a4e52');
  bx(g, 8.2, .96, -6.9, .45, .5, .4, '#1e2024');                    // cafetera
  addCol(IX + 6.9, IZ - 7.55, IX + 11.5, IZ - 6.25);

  // ---- 5) OFICINA DE CARRERAS (rincón sudeste): mostrador donde se crean las carreras y se cargan los códigos ----
  {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) bx(g, 7.35 + i * .5, .022, 3.25 + j * .5, .5, .012, .5, (i + j) % 2 ? '#15181c' : '#f4f4f2');   // piso a cuadros
    bx(g, 10.3, 0, 5, 1, 1.02, 3.3, '#1f2a36'); bx(g, 9.78, .1, 5, .05, .8, 3.1, '#c8d94a'); bx(g, 10.28, 1.02, 5, 1.15, .07, 3.45, '#d8d2c5');
    for (let k = 0; k < 12; k++) for (let q = 0; q < 2; q++) bx(g, 9.745, .7 + q * .13, 3.55 + k * .263, .03, .13, .263, (k + q) % 2 ? '#111111' : '#ffffff');   // guarda a cuadros
    addNpc(11.35, 5.9, -Math.PI / 2, '#d62828');
    bx(g, 11.35, 1.7, 5.9, .36, .1, .34, '#d62828'); bx(g, 11.1, 1.7, 5.9, .2, .04, .3, '#d62828');   // gorra
    // computadora del mostrador, con un mapa en la pantalla
    bx(g, 10.35, 1.09, 4.75, .3, .03, .42, '#1e2226'); bx(g, 10.4, 1.1, 4.75, .05, .24, .08, '#1e2226'); bx(g, 10.36, 1.28, 4.75, .06, .6, .98, '#1e2226'); bx(g, 9.98, 1.09, 4.75, .2, .025, .5, '#2b2f36');
    // recorte del mapa del pueblo con un recorrido de muestra
    const cm = document.createElement('canvas'); cm.width = 768; cm.height = 448; const q = cm.getContext('2d'), k = 768 / 1100, T = (x, z) => [(x + 550) * k, (z + 520) * k];
    q.drawImage(off, (-550 + OFF / 2) / OSC, (-520 + OFF / 2) / OSC, 1100 / OSC, 642 / OSC, 0, 0, 768, 448);
    const demo = [[-390, -437.5], [-97.5, -437.5], [-97.5, -242.5], [195, -242.5], [195, 50], [390, 50]]; q.lineJoin = q.lineCap = 'round';
    for (const [col, w] of [['rgba(0,0,0,.65)', 15], ['#ff4fa3', 8]]){ q.strokeStyle = col; q.lineWidth = w; q.beginPath(); demo.forEach((p, i) => { const t = T(...p); if (i) q.lineTo(...t); else q.moveTo(...t); }); q.stroke(); }
    demo.forEach((p, i) => { const [a, b] = T(...p); q.beginPath(); q.arc(a, b, 13, 0, 7); q.fillStyle = i ? i === 5 ? '#111' : '#1d63dc' : '#2c9d51'; q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 4; q.stroke(); });
    const mt = new THREE.CanvasTexture(cm); mt.colorSpace = THREE.SRGBColorSpace; const mm = new THREE.MeshBasicMaterial({ map: mt });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.92, .537), mm); scr.position.set(10.322, 1.58, 4.75); scr.rotation.y = -Math.PI / 2; g.add(scr);
    bx(g, Wd / 2 - .22, 1.92, 5, .08, 1.86, 3.1, '#1e2226');   // pantalla grande en la pared
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.727), mm); wall.position.set(Wd / 2 - .27, 2.85, 5); wall.rotation.y = -Math.PI / 2; g.add(wall);
    signIn(g, 'OFICINA DE CARRERAS · CREÁ LA TUYA', Wd / 2 - .24, 4.12, 5, 3.9, .5, '#15181c', '#f2c21b', -Math.PI / 2);
    // trofeos, cubiertas apiladas y banderas a cuadros
    for (const [z, h, col] of [[3.65, .3, '#d4af37'], [3.95, .22, '#c0c6cc'], [4.18, .17, '#b87333']]){ bx(g, 10.45, 1.09, z, .15, .06, .15, '#2b1c10'); cylIn(g, 10.45, 1.15 + h / 4, z, .025, h / 2, col); cylIn(g, 10.45, 1.15 + h * .72, z, .075, h * .5, col); }
    for (let i = 0; i < 4; i++) cylIn(g, 11.35, .12 + i * .23, 7.2, .34, .21, i % 2 ? '#e8e8e6' : '#1b1d20');
    for (const z of [3.1, 6.95]){
      poleIn(g, [9.7, 0, z], [9.7, 2.6, z], .025, '#d0d5da');
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) bx(g, 9.79 + i * .15, 2 + j * .14, z, .15, .14, .02, (i + j) % 2 ? '#111111' : '#ffffff');
    }
    addCol(IX + 9.72, IZ + 3.25, IX + 11.9, IZ + 6.75); addCol(IX + 10.95, IZ + 6.8, IX + 11.8, IZ + 7.6);
  }

  // Indicador visual de puerta interactiva en el exterior de la Comuna
  const extG = group(COMUNA_DOOR_OUT[0], COMUNA_DOOR_OUT[1]);
  extG.position.y = ruralReliefY(COMUNA_DOOR_OUT[0], COMUNA_DOOR_OUT[1]);
  bx(extG, 0, .06, .35, 1.8, .03, 1.0, '#1d4f8c');                  // felpudo azul exterior
}
const MAPROT = Math.atan2(0.667, 0.745);   // giro de la foto
const mini = document.getElementById('mini'), mc = mini.getContext('2d');
function drawArrow(ctx, x, y, s){
  ctx.save(); ctx.translate(x, y); ctx.rotate(-facing + Math.PI);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .7, s * .7); ctx.lineTo(0, s * .3); ctx.lineTo(-s * .7, s * .7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// adentro del Monte no hay señal: el minimapa se va llenando de lluvia hasta cortarse del todo
const lluvia = document.createElement('canvas'); lluvia.width = lluvia.height = 128;
{ const c = lluvia.getContext('2d'), d = c.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4){ const v = 30 + Math.random() * 170; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
let senalT = 0, senalOk = true;
function drawSinSenal(q){   // q: 0 = señal completa, 1 = sin señal
  mc.save(); mc.beginPath(); mc.arc(100, 100, 100, 0, Math.PI * 2); mc.clip(); mc.imageSmoothingEnabled = false;
  if (q >= .98){ mc.fillStyle = '#14181a'; mc.fillRect(0, 0, 200, 200); }
  mc.globalAlpha = q >= .98 ? .3 : q * .85;
  mc.drawImage(lluvia, -Math.random() * 56, -Math.random() * 56, 256, 256);
  mc.globalAlpha = .25 * q; mc.fillStyle = '#fff'; mc.fillRect(0, (performance.now() * .05) % 230 - 20, 200, 12);   // franja que baja
  if (q > .9){
    mc.globalAlpha = 1; mc.fillStyle = 'rgba(0,0,0,.62)'; mc.fillRect(0, 66, 200, 70);
    for (let i = 0; i < 4; i++){ mc.fillStyle = '#6b7276'; mc.fillRect(80 + i * 11, 98 - 6 * (i + 1), 7, 6 * (i + 1)); }
    mc.strokeStyle = '#e0453a'; mc.lineWidth = 4; mc.beginPath(); mc.moveTo(76, 72); mc.lineTo(124, 101); mc.stroke();
    mc.fillStyle = performance.now() % 1400 < 950 ? '#f0f0f0' : '#8a8f92'; mc.font = 'bold 18px Arial, sans-serif'; mc.textAlign = 'center'; mc.textBaseline = 'middle'; mc.fillText('SIN SEÑAL', 100, 120);
  }
  mc.restore();
}
let miniT = 99, miniDirtyT = 99, miniPX = 1e9, miniPZ = 1e9, miniF = 1e9, miniQ = -1;
function drawMini(dt = .05){
  if (!OPT.mini) return;
  miniT += dt; miniDirtyT += dt;
  if (miniT < .042) return;
  miniT = 0;
  const q = 1 - monteFx.state.signal;
  if (q >= .98){ const n = performance.now(); if (senalOk || n - senalT > 70){ senalT = n; senalOk = false; mc.clearRect(0, 0, 200, 200); drawSinSenal(1); } return; }   // cortado: ni se dibuja el mapa
  if (q <= .01 && miniDirtyT < .45 && Math.abs(pos.x - miniPX) < .15 && Math.abs(pos.z - miniPZ) < .15 && Math.abs(facing - miniF) < .01 && Math.abs(q - miniQ) < .01 && !mp.connected) return;
  miniDirtyT = 0; miniPX = pos.x; miniPZ = pos.z; miniF = facing; miniQ = q;
  senalOk = true;
  drawMiniMapa();
  if (q > .01) drawSinSenal(q);
}
function drawMiniMapa(){
  mc.save(); mc.clearRect(0, 0, 200, 200);
  mc.beginPath(); mc.arc(100, 100, 100, 0, Math.PI*2); mc.clip();
  mc.fillStyle = '#5a7a3a'; mc.fillRect(0, 0, 200, 200);
  mc.translate(100, 100); mc.rotate(MAPROT);
  const px = (pos.x + OFF/2) / OSC, pz = (pos.z + OFF/2) / OSC, Rm = 150;
  mc.drawImage(off, px - Rm, pz - Rm, 2 * Rm, 2 * Rm, -Rm, -Rm, 2 * Rm, 2 * Rm);
  for (const c of cars){   // autos spawneados en el minimapa (si el actual está lejos, queda en el borde)
    if (driving && c === cur) continue;
    let cx = (c.state.x - pos.x) / OSC, cz = (c.state.z - pos.z) / OSC; const l = Math.hypot(cx, cz);
    if (l > 88){ if (c !== cur) continue; cx *= 88 / l; cz *= 88 / l; }
    mc.fillStyle = c === cur ? '#e0302a' : '#f2c21b'; mc.strokeStyle = '#fff'; mc.lineWidth = 2; mc.fillRect(cx - 5, cz - 5, 10, 10); mc.strokeRect(cx - 5, cz - 5, 10, 10);
  }
  if (!flying && heli.spawned){    // el helicóptero en el minimapa (círculo celeste)
    let hx = (heli.x - pos.x) / OSC, hz = (heli.z - pos.z) / OSC; const l = Math.hypot(hx, hz);
    if (l > 88){ hx *= 88 / l; hz *= 88 / l; }
    mc.fillStyle = '#38bdf8'; mc.strokeStyle = '#fff'; mc.lineWidth = 2;
    mc.beginPath(); mc.arc(hx, hz, 5.5, 0, Math.PI * 2); mc.fill(); mc.stroke();
  }
  for (const rm of mp.getRemoteMarkers(true)){
    let rx = (rm.x - pos.x) / OSC, rz = (rm.z - pos.z) / OSC; const l = Math.hypot(rx, rz);
    if (l > 88){ rx *= 88 / l; rz *= 88 / l; }
    mc.fillStyle = rm.color; mc.strokeStyle = '#fff'; mc.lineWidth = 2;
    mc.beginPath(); mc.arc(rx, rz, 6, 0, Math.PI * 2); mc.fill(); mc.stroke();
  }
  races?.drawMini(mc, (x, z) => [(x - pos.x) / OSC, (z - pos.z) / OSC], 1);      // recorrido de la carrera y aros
  races?.drawMarkers(mc, (x, z) => [(x - pos.x) / OSC, (z - pos.z) / OSC], 1);   // círculos de las carreras (solo online)
  for (const [x, z, col] of juegos?.mapDots() || []){ let rx = (x - pos.x) / OSC, rz = (z - pos.z) / OSC; const l = Math.hypot(rx, rz); if (l > 88){ rx *= 88 / l; rz *= 88 / l; } mc.fillStyle = col; mc.strokeStyle = "#000"; mc.lineWidth = 2; mc.beginPath(); mc.arc(rx, rz, 8, 0, Math.PI * 2); mc.fill(); mc.stroke(); }
  drawArrow(mc, 0, 0, 9);
  mc.restore();
}
const bigwrap = document.getElementById('bigwrap'), big = document.getElementById('big'), bc = big.getContext('2d');
let bigOpen = false, bigZoom = 1, bigPanX = 0, bigPanY = 0, bigDrag = false, bigDragged = false, bigLX = 0, bigLY = 0;
function toggleBig(){ bigOpen = !bigOpen; bigwrap.style.display = bigOpen ? 'flex' : 'none'; }
const zoomBigAt = (f, mx = 0, my = 0) => {
  const nz = Math.max(.75, Math.min(6, bigZoom * f)), rf = nz / bigZoom;
  bigPanX = mx - (mx - bigPanX) * rf; bigPanY = my - (my - bigPanY) * rf; bigZoom = nz;
};
document.getElementById('bigZI')?.addEventListener('click', () => zoomBigAt(1.35));
document.getElementById('bigZO')?.addEventListener('click', () => zoomBigAt(1 / 1.35));
document.getElementById('bigZR')?.addEventListener('click', () => { bigZoom = 1; bigPanX = 0; bigPanY = 0; });
document.getElementById('bigClose')?.addEventListener('click', () => { if (bigOpen) toggleBig(); });
big.style.cursor = 'grab';
big.addEventListener('wheel', e => {
  if (!bigOpen) return;
  e.preventDefault(); e.stopPropagation();
  const r = big.getBoundingClientRect(), mx = (e.clientX - r.left) * big.width / r.width - big.width / 2, my = (e.clientY - r.top) * big.height / r.height - big.height / 2;
  zoomBigAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, mx, my);
}, { passive: false });
big.addEventListener('mousedown', e => { if (e.button !== 0) return; bigDrag = true; bigDragged = false; bigLX = e.clientX; bigLY = e.clientY; big.style.cursor = 'grabbing'; });
addEventListener('mousemove', e => {
  if (!bigDrag) return;
  const dx = e.clientX - bigLX, dy = e.clientY - bigLY;
  if (Math.hypot(dx, dy) > 3) bigDragged = true;
  const r = big.getBoundingClientRect(), sc = r.width ? big.width / r.width : 1;
  bigPanX += dx * sc; bigPanY += dy * sc; bigLX = e.clientX; bigLY = e.clientY;
});
addEventListener('mouseup', () => { if (bigDrag){ bigDrag = false; big.style.cursor = 'grab'; } });
big.addEventListener('dblclick', () => { bigZoom = 1; bigPanX = 0; bigPanY = 0; });
// Zoom con pellizco (2 dedos), arrastre (1 dedo) y doble toque en móvil
{
  let tMode = 0, tPinchD = 0, tLX = 0, tLY = 0, lastTap = 0;
  big.addEventListener('touchstart', e => {
    if (!bigOpen) return;
    e.preventDefault(); e.stopPropagation();
    if (e.touches.length === 2){
      tMode = 2;
      tPinchD = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      tLX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      tLY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    } else if (e.touches.length === 1){
      const now = performance.now();
      if (now - lastTap < 300){ bigZoom = 1; bigPanX = 0; bigPanY = 0; lastTap = 0; tMode = 0; return; }
      lastTap = now; tMode = 1; bigDragged = false;
      tLX = e.touches[0].clientX; tLY = e.touches[0].clientY;
    }
  }, { passive: false });
  big.addEventListener('touchmove', e => {
    if (!bigOpen || !tMode) return;
    e.preventDefault(); e.stopPropagation();
    const r = big.getBoundingClientRect(), sc = r.width ? big.width / r.width : 1;
    if (e.touches.length === 2){
      const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (tMode === 2 && tPinchD > 8 && d > 8){
        const mx = (cx - r.left) * sc - big.width / 2, my = (cy - r.top) * sc - big.height / 2;
        zoomBigAt(d / tPinchD, mx, my);
        bigPanX += (cx - tLX) * sc; bigPanY += (cy - tLY) * sc;
      }
      tMode = 2; tPinchD = d; tLX = cx; tLY = cy; bigDragged = true;
    } else if (e.touches.length === 1 && tMode === 1){
      const dx = e.touches[0].clientX - tLX, dy = e.touches[0].clientY - tLY;
      if (Math.hypot(dx, dy) > 4) bigDragged = true;
      bigPanX += dx * sc; bigPanY += dy * sc;
      tLX = e.touches[0].clientX; tLY = e.touches[0].clientY;
    }
  }, { passive: false });
  big.addEventListener('touchend', e => {
    if (e.touches.length === 1){ tMode = 1; tLX = e.touches[0].clientX; tLY = e.touches[0].clientY; }
    else if (e.touches.length === 0) tMode = 0;
  }, { passive: true });
}
const BIG_MAIN_STREETS = new Set(['Av. Centenario', 'Bv. Lavalle', 'Bv. Independencia', 'Bv. Gálvez', 'Bv. Ferrocarril', 'Chacabuco', 'Acceso a Peyrano']);
const BIG_MAIN_PLACES = new Set(['Plaza Colón', 'Comuna', 'Estación', 'Polideportivo', 'Club Rivadavia', 'Cementerio', 'Shell', 'Monte de Eucaliptus', 'Arroyo del Medio', 'Virgen de Luján', 'Cooperativa']);
const BIG_IMPORTANT_PLACES = new Set([...BIG_MAIN_PLACES, 'Iglesia', 'Comisaría', 'Bomberos', 'Museo', 'Escuela 186', 'Escuela Secundaria', 'Banco Macro', 'SAMCo', 'Terminal / Lo del Tío', 'Hogar de Ancianos', 'Semillero', 'Tanque de agua', 'C. T. La Posta', 'Ruta 18', 'Puente de fierro']);
function drawBig(){
  const s = Math.floor(Math.min(innerWidth, innerHeight) * .9);
  if (big.width !== s){ big.width = big.height = s; }
  const k = s / 1150 * bigZoom;
  bc.save(); bc.fillStyle = '#5a7a3a'; bc.fillRect(0, 0, s, s);
  bc.translate(s/2 + bigPanX, s/2 + bigPanY); bc.rotate(MAPROT); bc.scale(k, k);
  bc.drawImage(off, -OFF/2/OSC, -OFF/2/OSC);
  for (const c of cars){
    if (driving && c === cur) continue;
    bc.fillStyle = c === cur ? '#e0302a' : '#f2c21b'; bc.fillRect(c.state.x / OSC - 6 / k, c.state.z / OSC - 6 / k, 12 / k, 12 / k);
  }
  if (!flying && heli.spawned){ bc.fillStyle = '#38bdf8'; bc.beginPath(); bc.arc(heli.x / OSC, heli.z / OSC, 7 / k, 0, Math.PI * 2); bc.fill(); }
  for (const rm of mp.getRemoteMarkers(true)){
    bc.fillStyle = rm.color; bc.strokeStyle = '#fff'; bc.lineWidth = 2 / k;
    bc.beginPath(); bc.arc(rm.x / OSC, rm.z / OSC, 7.5 / k, 0, Math.PI * 2); bc.fill(); bc.stroke();
  }
  races?.drawMini(bc, (x, z) => [x / OSC, z / OSC], 1 / k);
  races?.drawMarkers(bc, (x, z) => [x / OSC, z / OSC], 1 / k);
  for (const [x, z, col] of juegos?.mapDots() || []){ bc.fillStyle = col; bc.strokeStyle = '#000'; bc.lineWidth = 2 / k; bc.beginPath(); bc.arc(x / OSC, z / OSC, 10 / k, 0, Math.PI * 2); bc.fill(); bc.stroke(); }
  const perdido = monteFx.state.signal < .5;   // adentro del bosque el mapa se ve, pero no dónde estás vos
  if (!perdido) drawArrow(bc, pos.x / OSC, pos.z / OSC, 10 / k);
  const M = bc.getTransform(); bigM = M;
  bc.restore();
  bc.font = 'bold 9.5px system-ui, sans-serif'; bc.textAlign = 'center'; bc.textBaseline = 'middle';
  // Nombres de calles: con zoom bajo solo avenidas principales; al acercar aparecen todas
  for (const [x, z, horiz, name] of mapStreetNames){
    if (bigZoom < 1.35 && !BIG_MAIN_STREETS.has(name)) continue;
    const [dx, dz] = Array.isArray(horiz) ? horiz : horiz ? [10, 0] : [0, 10];
    const p = M.transformPoint(new DOMPoint(x / OSC, z / OSC)), q = M.transformPoint(new DOMPoint((x + dx) / OSC, (z + dz) / OSC));
    if (p.x < -60 || p.x > s + 60 || p.y < -30 || p.y > s + 30) continue;
    let ang = Math.atan2(q.y - p.y, q.x - p.x); if (ang > Math.PI/2) ang -= Math.PI; if (ang < -Math.PI/2) ang += Math.PI;
    bc.save(); bc.translate(p.x, p.y); bc.rotate(ang);
    bc.lineWidth = 3; bc.strokeStyle = 'rgba(0,0,0,.75)'; bc.strokeText(name, 0, 0); bc.fillStyle = '#ffffff'; bc.fillText(name, 0, 0);
    bc.restore();
  }
  // Carteles de lugares importantes únicamente (compactos y sin solaparse)
  const placed = [];
  for (const [x, z, t] of mapLabels){
    if (!BIG_IMPORTANT_PLACES.has(t)) continue;
    if (bigZoom < 1.5 && !BIG_MAIN_PLACES.has(t)) continue;
    const p = M.transformPoint(new DOMPoint(x / OSC, z / OSC));
    if (p.x < -60 || p.x > s + 60 || p.y < -20 || p.y > s + 20) continue;
    const w = bc.measureText(t).width + 8, h = 15;
    const bx0 = p.x - w/2, by0 = p.y - h/2, bx1 = p.x + w/2, by1 = p.y + h/2;
    if (placed.some(r => bx0 < r[2] + 3 && bx1 > r[0] - 3 && by0 < r[3] + 3 && by1 > r[1] - 3)) continue;
    placed.push([bx0, by0, bx1, by1]);
    bc.fillStyle = 'rgba(255,255,255,.88)'; bc.fillRect(bx0, by0, w, h);
    bc.fillStyle = '#222'; bc.fillText(t, p.x, p.y);
  }
  // Barra de ayuda del zoom
  const hint = (isTouchDevice() ? `Pellizcá: zoom (${bigZoom.toFixed(1)}x) · Arrastrá: mover · Doble toque: reiniciar` : `Rueda: zoom (${bigZoom.toFixed(1)}x) · Arrastrar: mover · Doble click: reiniciar · Las carreras se crean en la Comuna`);
  bc.font = '600 11px system-ui, sans-serif';
  const hw = bc.measureText(hint).width + 18;
  bc.fillStyle = 'rgba(0,0,0,.62)'; bc.fillRect(s/2 - hw/2, 10, hw, 24);
  bc.fillStyle = '#fff'; bc.fillText(hint, s/2, 22);
  if (perdido){
    const t = 'SIN SEÑAL: no se puede ubicar tu posición'; bc.font = 'bold 13px system-ui, sans-serif';
    const w = bc.measureText(t).width + 22; bc.fillStyle = 'rgba(150,28,22,.88)'; bc.fillRect(s/2 - w/2, 40, w, 26); bc.fillStyle = '#fff'; bc.fillText(t, s/2, 53);
  }
}

/* =========================================================
   Loop
   ========================================================= */
/* =========================================================
   ===== MODO ADMIN (solo para pruebas) — para sacarlo: borrar este bloque
   y las líneas marcadas con "ADMIN" (updateFoot, updateCar y la cámara) =====
   Tecla º (a la izquierda del 1) o F2: abrir / cerrar el panel
   V: volar · N: noclip · Espacio / C: subir / bajar volando · Shift: x3
   ========================================================= */
const ADMIN = { on: false, fly: true, noclip: true, inf: true, speed: 25 };
let bigM = null, vehMenuOpen = false, openVehMenu = () => {}, closeVehMenu = () => {};
{
  const el = document.createElement('div');
  // ventana tipo Chrome: se arrastra desde la barra de arriba, se minimiza, se cierra y se agranda tirando de la esquina
  el.id = 'adWin';
  el.style.cssText = 'position:fixed;right:12px;top:228px;width:275px;height:min(560px, calc(100% - 240px));min-width:220px;min-height:36px;max-width:calc(100% - 8px);max-height:calc(100% - 8px);background:rgba(20,24,30,.94);color:#fff;font:13px system-ui,sans-serif;border:2px solid #f2c21b;border-radius:10px;display:none;flex-direction:column;z-index:20;line-height:1.7;overflow:hidden;resize:both;box-shadow:0 12px 34px rgba(0,0,0,.5)';
  { const st = document.createElement('style'); st.textContent = `
    #adWin .adBar{display:flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;background:linear-gradient(#2c333d,#20262e);border-bottom:1px solid rgba(242,194,27,.45);cursor:grab;user-select:none;touch-action:none;flex:none}
    #adWin .adBar:active{cursor:grabbing}
    #adWin .adBar b{color:#f2c21b;white-space:nowrap} #adWin .adBar small{opacity:.6;white-space:nowrap}
    #adWin .adBtns{margin-left:auto;display:flex;gap:3px}
    #adWin .adBtns button{width:26px;height:22px;border:0;border-radius:5px;background:rgba(255,255,255,.1);color:#fff;font:700 13px system-ui;cursor:pointer;padding:0;line-height:22px}
    #adWin .adBtns button:hover{background:rgba(255,255,255,.25)} #adWin .adBtns .adX:hover{background:#e0453a}
    #adWin .adBody{flex:1;overflow-y:auto;padding:8px 12px 10px}
    #adWin.min{height:auto !important;min-height:0;resize:none} #adWin.min .adBody{display:none} #adWin.min .adBar{border-bottom:0}`;
    document.head.appendChild(st); }
  const places = () => [
    ['Mástil (Plaza Colón)', MX, MZ + 12],
    ['Playón Shell (autos)', 60, -606],
    ...(cur ? [['Auto (' + cur.def.name + ')', car.x + 3, car.z + 3]] : []),
    ...(heli.spawned ? [['Helicóptero', heli.x + 4, heli.z + 4]] : []),
    ...mapLabels.map(([x, z, t]) => [t, x, z]),
  ];
  el.innerHTML = `<div class="adBar"><b>🛠 MODO ADMIN</b> <small>(º / F2) · v${VERSION}</small><span class="adBtns"><button class="adMin" title="Minimizar">–</button><button class="adRst" title="Volver a su lugar">❐</button><button class="adX" title="Cerrar">✕</button></span></div>
    <div class="adBody">
    <label><input type="checkbox" id="adFly"> Volar <small>[V]</small></label><br>
    <label><input type="checkbox" id="adClip"> Noclip (atravesar todo) <small>[N]</small></label><br>
    <label><input type="checkbox" id="adInf"> Nafta, vida y turbo infinitos</label><br>
    <label><input type="checkbox" id="adCol"> Ver colisiones (rojo: pared · amar: cordón)</label><br>
    Velocidad: <input type="range" id="adSpd" min="5" max="150" style="width:120px;vertical-align:middle"> <span id="adSpdV"></span><br>
    <hr style="border:0;border-top:1px solid rgba(255,255,255,.18);margin:6px 0">
    Hora: <input type="range" id="adTime" min="0" max="24" step="0.1" style="width:105px;vertical-align:middle"> <span id="adTimeV" style="font-size:11px"></span><br>
    <label><input type="checkbox" id="adPauseT"> Pausar tiempo</label>
    <span style="float:right">
      <button id="adDay" style="padding:1px 5px;font-size:11px">Día</button>
      <button id="adDusk" style="padding:1px 5px;font-size:11px">Tarde</button>
      <button id="adNight" style="padding:1px 5px;font-size:11px">Noche</button>
    </span><br>
    <div style="margin:5px 0 3px">
      Clima: <span id="adClimaV" style="font-size:11px;color:#8ad8ff"></span>
      <label style="float:right;font-size:11px"><input type="checkbox" id="adClimaAuto"> Auto</label>
      <div id="adClimaBtns" style="display:flex;flex-wrap:wrap;gap:3px;margin-top:3px">
        <button data-w="soleado" style="padding:1px 5px;font-size:11px">☀️ Soleado</button>
        <button data-w="despejado" style="padding:1px 5px;font-size:11px">🌤 Despejado</button>
        <button data-w="nublado" style="padding:1px 5px;font-size:11px">☁️ Nublado</button>
        <button data-w="lluvia" style="padding:1px 5px;font-size:11px">🌧 Lluvia</button>
        <button data-w="tormenta" style="padding:1px 5px;font-size:11px">⛈ Tormenta</button>
        <button data-w="granizo" style="padding:1px 5px;font-size:11px">🧊 Granizo</button>
        <button data-w="nieve" style="padding:1px 5px;font-size:11px">❄️ Nieve</button>
      </div>
    </div>
    <select id="adTp" style="width:100%;margin:4px 0"></select>
    <button id="adGo" style="width:49%">Ir</button> <button id="adVeh" style="width:49%;background:#f2c21b;color:#141b24;border:1px solid #f2c21b;font-weight:700;cursor:pointer;border-radius:4px">🚗 Vehículos [B]</button>
    <hr style="border:0;border-top:1px solid rgba(255,255,255,.18);margin:6px 0">
    <b style="color:#f2c21b">Reglas de la sala</b><br>
    <label><input type="checkbox" id="adArm"> 🔫 Armería abierta</label><br>
    <label><input type="checkbox" id="adPvp"> 👊 Daño entre jugadores</label><br>
    <button id="adBring" style="width:49%">📣 Traer a todos</button> <button id="adRoomCars" style="width:49%">🧹 Autos vacíos</button>
    <div id="adPeers" style="margin:4px 0"></div>
    <hr style="border:0;border-top:1px solid rgba(255,255,255,.18);margin:6px 0">
    <button id="adFix" style="width:100%;margin-top:4px">🔧 Reparar vehículos</button>
    <button id="adClearVeh" style="width:100%;margin-top:4px;background:#7f2320;color:#fff;border:1px solid #c94642;border-radius:4px;cursor:pointer;padding:2px 6px">🗑 Borrar todos los vehículos</button>
    <div id="adPos" style="font:11px monospace;opacity:.85;margin-top:6px;white-space:pre"></div>
    <details style="margin:6px 0"><summary style="cursor:pointer;color:#f2c21b;font-weight:700">📋 Novedades · versión ${VERSION} (${NOVEDADES[0][0]})</summary>
      <div style="max-height:180px;overflow-y:auto;font-size:11.5px;line-height:1.35;margin-top:4px">${NOVEDADES.map(([d, t], i) => `<div style="margin-bottom:4px${i ? ';opacity:.8' : ''}"><b>v${VERSION - i}</b> <small style="opacity:.7">${d}</small> · ${t}</div>`).join('')}</div></details>
    <small style="opacity:.75">Volando: Espacio sube, C baja, Shift x3 · [B] Menú de vehículos.<br>Con el mapa grande (M) abierto, hacé click para teletransportarte.</small></div>`;
  document.body.appendChild(el);
  const $ = id => el.querySelector('#' + id);
  // ---- arrastrar, minimizar, cerrar y recordar dónde la dejaste ----
  {
    const bar = el.querySelector('.adBar'), KEY = 'peyrano-admin-win';
    const save = () => { try { const r = el.getBoundingClientRect(); localStorage.setItem(KEY, JSON.stringify({ x: r.left, y: r.top, w: el.offsetWidth, h: el.classList.contains('min') ? null : el.offsetHeight, min: el.classList.contains('min') })); } catch (e) {} };
    const clamp = () => {   // que la barra nunca quede fuera de la pantalla
      if (!el.style.left) return;
      const W = document.body.clientWidth || innerWidth, H = document.body.clientHeight || innerHeight;
      el.style.left = Math.max(0, Math.min(W - 80, parseFloat(el.style.left))) + 'px';
      el.style.top = Math.max(0, Math.min(H - 34, parseFloat(el.style.top))) + 'px';
    };
    const placeAt = (x, y) => { el.style.right = 'auto'; el.style.left = x + 'px'; el.style.top = y + 'px'; clamp(); };
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s){ placeAt(s.x, s.y); if (s.w) el.style.width = s.w + 'px'; if (s.h) el.style.height = s.h + 'px'; el.classList.toggle('min', !!s.min); } } catch (e) {}
    let drag = null;
    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = el.getBoundingClientRect(); drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top };
      bar.setPointerCapture?.(e.pointerId); e.preventDefault();
    });
    bar.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) placeAt(e.clientX - drag.dx, e.clientY - drag.dy); });
    const endDrag = e => { if (drag && e.pointerId === drag.id){ drag = null; save(); } };
    bar.addEventListener('pointerup', endDrag); bar.addEventListener('pointercancel', endDrag);
    const toggleMin = () => { el.classList.toggle('min'); save(); };
    bar.addEventListener('dblclick', e => { if (!e.target.closest('button')) toggleMin(); });
    el.querySelector('.adMin').onclick = toggleMin;
    el.querySelector('.adRst').onclick = () => {   // vuelve a su lugar y tamaño de siempre
      el.classList.remove('min'); el.style.left = ''; el.style.right = '12px'; el.style.top = '228px'; el.style.width = '275px'; el.style.height = 'min(560px, calc(100% - 240px))';
      try { localStorage.removeItem(KEY); } catch (e) {}
    };
    el.querySelector('.adX').onclick = () => { if (ADMIN.on) toggle(); };
    new ResizeObserver(() => { if (el.style.display !== 'none' && !drag) save(); }).observe(el);
    addEventListener('resize', clamp);
  }

  // ---- Menú de vehículos del Modo Admin (tecla B o botón "Vehículos") ----
  const VEHICLES = [
    // un renglón por cada auto (Kangoo, Renault 12, Supra, Ranger), spawneable bajo demanda
    ...Object.entries(CAR_DEFS).map(([key, def]) => ({
      id: key,
      name: def.icon + ' ' + def.name,
      tag: def.f1 ? 'TERRESTRE · FÓRMULA 1 · DRS' : def.turbo ? 'TERRESTRE · TURBO' : 'TERRESTRE',
      tagCls: 'land',
      desc: def.desc + ' W/S acelerar · A/D doblar' + (def.turbo ? ' · Shift turbo' : def.f1 ? ' · Shift DRS (en recta)' : def.bike ? ' · Shift willy · entran 2' : '') + ' · Espacio freno de mano · H bocina.',
      spawn(mount) {
        if (riding) exitPassenger();
        if (flying) { flying = false; P.g.visible = true; }
        if (driving && cur && cur.key !== key){ driving = false; car.turbo = false; for (const f of CAR.flames) f.visible = false; }
        const sx = mount ? pos.x : pos.x + Math.sin(facing) * 6;
        const sz = mount ? pos.z : pos.z + Math.cos(facing) * 6;
        const y0 = Math.max(ROAD_Y + ruralReliefY(sx, sz), groundY(sx, sz, pos.y));
        const c = getOrSpawnCar(key, sx, sz, facing);
        placeCar(sx, y0, sz, facing, c);
        audio.playSpawn();
        if (mount) {
          driving = true; P.g.visible = false; dist = Math.max(dist, def.bike ? 5.5 : def.len > 5 ? 9 : 8); yaw = facing + Math.PI;
        }
      },
    })),
    {
      id: 'heli',
      name: '🚁 Helicóptero Comunal (Maverick)',
      tag: 'AÉREO · GTA',
      tagCls: '',
      desc: 'Motor físico real (cannon-es) con controles estilo GTA. W/S subir y bajar · A/D girar · Flechas o Num 8/5/4/6 inclinar y ladear.',
      spawn(mount) {
        if (riding) exitPassenger();
        if (driving) { driving = false; P.g.visible = true; car.turbo = false; for (const f of CAR.flames) f.visible = false; }
        repairHeli();
        audio.playSpawn();
        const cx2 = chassis ? chassis.position.x : null, cz2 = chassis ? chassis.position.z : null;
        if (mount) {
          const gyH = ROAD_Y + ruralReliefY(pos.x, pos.z), y0 = Math.max(gyH, pos.y);
          placeHeli(pos.x, y0, pos.z, facing, (y0 - gyH) > 1.5 ? .92 : .72);
          streamStatics(pos.x, pos.z, true, cx2, cz2);
          flying = true; P.g.visible = false; dist = Math.max(dist, 13.5); yaw = facing + Math.PI;
        } else {
          const sx = pos.x + Math.sin(facing) * 8.5, sz = pos.z + Math.cos(facing) * 8.5;
          placeHeli(sx, Math.max(ROAD_Y + ruralReliefY(sx, sz), groundY(sx, sz, pos.y)), sz, facing, .35);
          streamStatics(sx, sz, true, cx2, cz2);
        }
      },
    },
  ];
  const vm = document.createElement('div');
  vm.id = 'vehMenu';
  vm.innerHTML = `<div class="vm-box">
    <div class="vm-top"><h3>🛠 MENÚ DE VEHÍCULOS</h3><button class="vm-close" id="vmClose">✕</button></div>
    <div class="vm-list">${VEHICLES.map((v, i) => `
      <div class="vm-card">
        <div class="vm-row"><span class="vm-title">${v.name}</span><span class="vm-tag ${v.tagCls}">${v.tag}</span></div>
        <div class="vm-desc">${v.desc}</div>
        <div class="vm-btns">
          <button class="pri" data-vi="${i}" data-act="mount">Subirme acá</button>
          <button data-vi="${i}" data-act="bring">Traer cerca</button>
        </div>
      </div>`).join('')}
    </div>
    <button id="vmClear" style="width:100%;margin-top:10px;padding:7px 10px;border-radius:7px;border:1px solid #c94642;background:#7f2320;color:#fff;font-weight:600;font-size:13px;cursor:pointer">🗑 Borrar todos los vehículos</button>
    <div class="vm-foot">Apretá <b>G</b> o <b>Esc</b> para cerrar · <b>E</b> para subir/bajar de cualquier vehículo cercano</div>
  </div>`;
  document.body.appendChild(vm);
  closeVehMenu = (relock = false) => {
    if (!vehMenuOpen) return;
    vehMenuOpen = false;
    vm.style.display = 'none';
    if (relock && GS === 'play') lockMouse();
  };
  openVehMenu = () => {
    if (GS !== 'play') return;
    closePaintMenu(false);
    vehMenuOpen = true;
    vm.style.display = 'flex';
    for (const k in keys) keys[k] = false;
  jumpBuf = 0;
    if (document.pointerLockElement) { skipPause = true; document.exitPointerLock?.(); }
  };
  vm.addEventListener('click', e => {
    if (e.target === vm || e.target.id === 'vmClose') { closeVehMenu(); return; }
    if (e.target.id === 'vmClear') { clearAllVehicles(); fillTp(); closeVehMenu(true); return; }
    const btn = e.target.closest('button[data-vi]');
    if (!btn) return;
    const v = VEHICLES[+btn.dataset.vi];
    if (!v) return;
    const mount = btn.dataset.act === 'mount';
    v.spawn(mount);
    closeVehMenu(mount);
  });

  const dn = ctx.dayNight;
  const syncTime = () => {
    if (!dn) return;
    $('adTime').value = dn.state.hour.toFixed(1);
    $('adTimeV').textContent = dn.formatHour();
    $('adPauseT').checked = dn.state.paused;
  };
  const syncWeatherUi = () => {
    const wt = ctx.weather; if (!wt) return;
    $('adClimaV').textContent = wt.state.label;
    $('adClimaAuto').checked = !!wt.state.auto;
    const act = (wt.state.mode === 'tormenta' && wt.state.hail) ? 'granizo' : wt.state.mode;
    for (const b of $('adClimaBtns').querySelectorAll('button[data-w]')) {
      const on = b.dataset.w === act;
      b.style.background = on ? '#f2c21b' : '';
      b.style.color = on ? '#141b24' : '';
      b.style.borderColor = on ? '#f2c21b' : '';
      b.style.fontWeight = on ? '700' : '';
    }
  };
  const sync = () => { $('adFly').checked = ADMIN.fly; $('adClip').checked = ADMIN.noclip; $('adInf').checked = ADMIN.inf; $('adSpd').value = ADMIN.speed; $('adSpdV').textContent = ADMIN.speed + ' m/s'; syncTime(); syncWeatherUi(); };
  const fillTp = () => { $('adTp').innerHTML = places().map((p, i) => `<option value="${i}">${p[0]}</option>`).join(''); };
  const teleport = (x, z) => {
    if (riding) exitPassenger();
    const gy = groundY(x, z);
    if (flying) { placeHeli(x, Math.max(pos.y, gy + 2), z, heli.h, heli.rpm); streamStatics(x, z, true, chassis ? chassis.position.x : null, chassis ? chassis.position.z : null); }
    else if (driving && cur) placeCar(x, Math.max(ROAD_Y + ruralReliefY(x, z), gy), z, car.h);
    else { pos.set(x, ADMIN.fly ? Math.max(pos.y, gy) : gy, z); vel.set(0, 0); }
  };
  // ---- Contraseña para abrir el panel (para que en el multijugador no lo use cualquiera) ----
  // Se guarda solo el SHA-256 de la clave; una vez que acertás queda desbloqueado mientras no cierres la pestaña.
  const ADMIN_HASH = '72c4460a6c0a85000a8927914e0b9f42a790985bcfe96c53b341f136a84a8b4c';
  let adminOk = (() => { try { return sessionStorage.getItem('peyrano-admin-ok') === ADMIN_HASH; } catch (e) { return false; } })();
  ADMIN.ok = adminOk;   // puede abrir la armería y cambiar las reglas de la sala
  const passEl = document.createElement('div');
  passEl.id = 'adminPass';
  passEl.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,13,20,.6);z-index:60;font-family:system-ui,Segoe UI,sans-serif';
  passEl.innerHTML = `<form style="background:#141b24;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:18px 20px;color:#fff;width:290px;box-shadow:0 10px 30px rgba(0,0,0,.5)">
    <b style="color:#f2c21b;font-size:16px">🛠 Panel de administrador</b>
    <div style="font-size:12px;opacity:.75;margin:6px 0 10px">Ingresá la contraseña para abrirlo.</div>
    <input type="password" autocomplete="off" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:7px;border:1px solid rgba(255,255,255,.3);background:#0d1218;color:#fff;font-size:14px">
    <div class="ap-err" style="color:#ff6b5e;font-size:12px;min-height:16px;margin-top:6px"></div>
    <div style="display:flex;gap:8px;margin-top:6px"><button type="submit" style="flex:1;padding:8px;border:0;border-radius:7px;background:#f2c21b;color:#141b24;font-weight:800;cursor:pointer">Entrar</button>
    <button type="button" class="ap-cancel" style="flex:1;padding:8px;border:0;border-radius:7px;background:#5b6570;color:#fff;font-weight:700;cursor:pointer">Cancelar</button></div></form>`;
  document.body.appendChild(passEl);
  const passIn = passEl.querySelector('input'), passErr = passEl.querySelector('.ap-err');
  let passOpen = false;
  const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const openPass = () => {
    passOpen = true; passEl.style.display = 'flex'; passIn.value = ''; passErr.textContent = '';
    for (const k in keys) keys[k] = false;
  jumpBuf = 0;
    if (document.pointerLockElement){ skipPause = true; document.exitPointerLock?.(); }
    setTimeout(() => passIn.focus(), 0);
  };
  const closePass = () => { passOpen = false; passEl.style.display = 'none'; passIn.blur(); };
  passIn.addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape'){ e.preventDefault(); closePass(); } });
  passEl.querySelector('.ap-cancel').onclick = closePass;
  passEl.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    let h = ''; try { h = await sha256(passIn.value.trim()); } catch (err) {}
    if (h === ADMIN_HASH){
      adminOk = ADMIN.ok = true; try { sessionStorage.setItem('peyrano-admin-ok', ADMIN_HASH); } catch (err) {}
      closePass(); if (!ADMIN.on) toggle();
    } else { passErr.textContent = 'Contraseña incorrecta'; passIn.select(); }
  });
  const toggle = () => {
    if (!ADMIN.on && !adminOk){ if (!passOpen) openPass(); return; }
    ADMIN.on = !ADMIN.on; el.style.display = ADMIN.on ? 'flex' : 'none';
    if (ADMIN.on){ fillTp(); sync(); if (document.pointerLockElement) skipPause = true; document.exitPointerLock?.(); }   // soltar el mouse para el panel sin abrir la pausa
    else { closeVehMenu(); if (!flying && !driving && !riding){ pos.y = groundY(pos.x, pos.z); vy = 0; } }
  };
  // ---- reglas de la sala y jugadores ----
  syncRulesUi = () => { $('adArm').checked = !!RULES.arm; $('adPvp').checked = !!RULES.pvp; };
  syncRulesUi();
  $('adArm').onchange = e => setRule('arm', e.target.checked);
  $('adPvp').onchange = e => setRule('pvp', e.target.checked);
  $('adRoomCars').onclick = () => { share.clearRoom(); toast('Se borraron los autos vacíos de la sala'); };
  $('adBring').onclick = () => { if (!mp.connected) return; mp.sendRace({ t: 'adm', k: 'traer', x: +pos.x.toFixed(1), z: +pos.z.toFixed(1) }); toast('Trayendo a todos los que no están jugando'); };
  let peersSig = '';
  const drawPeers = () => {
    const l = mp.connected ? mp.getPeers() : [], sig = l.map(p => p.id + p.name).join();
    if (sig === peersSig) return; peersSig = sig;
    $('adPeers').innerHTML = l.map(p => `<div style="display:flex;gap:4px;align-items:center;margin:2px 0"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(p.name)}</span><button data-go="${p.id}" style="font-size:11px">Ir</button><button data-br="${p.id}" style="font-size:11px">Traer</button><button data-ki="${p.id}" style="font-size:11px">Echar</button></div>`).join('');
  };
  setInterval(() => { if (ADMIN.on) drawPeers(); }, 700);
  $('adPeers').onclick = e => {
    const d = e.target.dataset || {}, p = mp.getPeer(d.go || d.br || d.ki); if (!p) return;
    if (d.go) teleport(p.pos.x + 2, p.pos.z + 2);
    else if (d.br) mp.sendRace({ t: 'adm', k: 'traer', x: +pos.x.toFixed(1), z: +pos.z.toFixed(1) }, p.id);
    else if (confirm(`¿Echar a ${p.name} de la sala?`)) mp.sendRace({ t: 'adm', k: 'echar' }, p.id);
  };
  onAdminMsg = e => {   // lo que le pide un admin a mi compu
    if (e.k === 'clima' && ctx.weather) {
      ctx.weather.setWeather(e.mode, { hail: !!e.hail, auto: e.auto });
      syncWeatherUi(); pauseDirty = true;
      toast(`Clima: ${ctx.weather.state.label}`);
      return;
    }
    if (e.k === 'echar'){ mp.leave(); resetRules(); mpStatusCb?.({ connected: false, error: 'Un admin te sacó de la sala' }); toast('Un admin te sacó de la sala'); return; }
    if (e.k !== 'traer' || GS === 'menu' || gameTag() || races?.racing || social?.busy || !Number.isFinite(e.x) || !Number.isFinite(e.z)) return;
    toFootNow();
    const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 3;
    pos.set(e.x + Math.cos(a) * r, 0, e.z + Math.sin(a) * r); pos.y = groundY(pos.x, pos.z); vel.set(0, 0); vy = 0; collide();
    protT = 4; toast('Un admin te trajo'); mp.sendStateNow();
  };
  $('adFly').onchange = e => { ADMIN.fly = e.target.checked; if (!ADMIN.fly) vy = 0; };
  $('adClip').onchange = e => { ADMIN.noclip = e.target.checked; };
  $('adInf').onchange = e => { ADMIN.inf = e.target.checked; };
  // Visualizador de colisiones cercanas (wireframe rojo = edificios/paredes, amarillo = cordones solo auto)
  let colVis = false, colGroup = null;
  const colMatW = new THREE.MeshBasicMaterial({ color: 0xff3b30, wireframe: true });
  const colMatC = new THREE.MeshBasicMaterial({ color: 0xffd60a, wireframe: true });
  const colBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const rebuildColVis = () => {
    if (colGroup){ scene.remove(colGroup); colGroup = null; }
    if (!colVis) return;
    colGroup = new THREE.Group();
    const seen = new Set();
    const ci = Math.floor(pos.x / CELL), cj = Math.floor(pos.z / CELL);
    const drawMap = (H, mat, h) => {
      for (let i = ci - 3; i <= ci + 3; i++) for (let j = cj - 3; j <= cj + 3; j++){
        const l = H.get(hk(i, j)); if (!l) continue;
        for (const b of l){
          if (seen.has(b)) continue; seen.add(b);
          const m = new THREE.Mesh(colBoxGeo, mat);
          const cx = b.obb ? b.cx : (b.x0 + b.x1) / 2, cz = b.obb ? b.cz : (b.z0 + b.z1) / 2, ty = ruralReliefY(cx, cz);
          if (b.obb){ m.position.set(cx, h / 2 + ty, cz); m.scale.set(b.hx * 2, h, b.hz * 2); m.rotation.y = Math.atan2(b.s, b.c); }
          else { m.position.set(cx, h / 2 + ty, cz); m.scale.set(Math.max(.08, b.x1 - b.x0), h, Math.max(.08, b.z1 - b.z0)); }
          colGroup.add(m);
        }
      }
    };
    drawMap(hash, colMatW, 2.2);
    drawMap(carHash, colMatC, 0.45);
    scene.add(colGroup);
  };
  $('adCol').onchange = e => { colVis = e.target.checked; rebuildColVis(); pauseDirty = true; };
  $('adSpd').oninput = e => { ADMIN.speed = +e.target.value; sync(); };
  $('adTime').oninput = e => { if (!dn) return; dn.applyHour(+e.target.value); dn.updateLamps(pos.x, pos.z); updateSun(pos.x, pos.z, yaw); mp.broadcastTime(dn.state.hour, dn.state.paused); syncTime(); pauseDirty = true; };
  $('adPauseT').onchange = e => { if (!dn) return; dn.state.paused = e.target.checked; mp.broadcastTime(dn.state.hour, dn.state.paused); syncTime(); };
  const setPreset = h => { if (!dn) return; dn.applyHour(h); dn.updateLamps(pos.x, pos.z); updateSun(pos.x, pos.z, yaw); mp.broadcastTime(dn.state.hour, dn.state.paused); syncTime(); pauseDirty = true; };
  $('adDay').onclick = () => setPreset(13.0);
  $('adDusk').onclick = () => setPreset(18.25);
  $('adNight').onclick = () => setPreset(22.5);
  $('adClimaBtns').onclick = e => {
    const b = e.target.closest('button[data-w]');
    if (!b || !ctx.weather) return;
    const w = b.dataset.w;
    const mode = w === 'granizo' ? 'tormenta' : w;
    const hail = w === 'granizo';
    ctx.weather.setWeather(mode, { hail, auto: false });
    syncWeatherUi(); pauseDirty = true;
    if (mp.connected) mp.sendRace({ t: 'adm', k: 'clima', mode, hail, auto: false });
    toast(`Clima: ${ctx.weather.state.label}`);
  };
  $('adClimaAuto').onchange = e => {
    if (!ctx.weather) return;
    const auto = !!e.target.checked;
    ctx.weather.setWeather(ctx.weather.state.mode, { hail: ctx.weather.state.hail, auto });
    syncWeatherUi();
    if (mp.connected) mp.sendRace({ t: 'adm', k: 'clima', mode: ctx.weather.state.mode, hail: ctx.weather.state.hail, auto });
  };
  $('adGo').onclick = () => { const p = places()[+$('adTp').value]; if (p) teleport(p[1], p[2]); };
  $('adFix').onclick = () => { for (const c of cars) repairCar(c); repairHeli(); };
  $('adClearVeh').onclick = () => { clearAllVehicles(); fillTp(); };
  $('adVeh').onclick = () => { if (vehMenuOpen) closeVehMenu(); else openVehMenu(); };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Backquote' || e.code === 'F2'){ e.preventDefault(); toggle(); }
    if (!ADMIN.on) return;
    if (e.code === 'KeyB' && !e.repeat){ e.preventDefault(); if (vehMenuOpen) closeVehMenu(true); else openVehMenu(); return; }   // la G es la rueda de gestos
    if (e.code === 'KeyV'){ ADMIN.fly = !ADMIN.fly; if (!ADMIN.fly) vy = 0; sync(); }
    if (e.code === 'KeyN'){ ADMIN.noclip = !ADMIN.noclip; sync(); }
  });
  // click en el mapa grande = teletransporte
  big.addEventListener('click', e => {
    if (bigDragged){ bigDragged = false; return; }
    if (!ADMIN.on || !bigM) return;
    const r = big.getBoundingClientRect(), px = (e.clientX - r.left) * big.width / r.width, py = (e.clientY - r.top) * big.height / r.height;
    const p = bigM.inverse().transformPoint(new DOMPoint(px, py));
    teleport(p.x * OSC, p.y * OSC); toggleBig();
  });
  // coordenadas y hora en vivo
  setInterval(() => {
    if (!ADMIN.on) return;
    const [a, b] = AB(pos.x, pos.z), [lat, lon] = abToLatLon(a, b);
    $('adPos').textContent = `x ${pos.x.toFixed(1)}  y ${pos.y.toFixed(1)}  z ${pos.z.toFixed(1)}\na ${a.toFixed(1)}  b ${b.toFixed(1)}\n${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    if (dn && document.activeElement !== $('adTime')) syncTime();
    syncWeatherUi();
    if (colVis) rebuildColVis();
  }, 200);
}
/* ===== fin MODO ADMIN ===== */

/* =========================================================
   OPTIMIZACIÓN: fusionar los objetos fijos
   Cada pieza armada a mano (bx, boxIn, poleIn, rejas, etc.) es un objeto suelto con su propio material:
   mirando todo el pueblo eran miles de pedidos de dibujo por cuadro. Acá se juntan en una sola malla
   por color y por zona de 120 m (se ven igual, pero se dibujan de a cientos y no de a miles).
   Quedan sueltos: el personaje, el auto, lo animado (se detecta solo corriendo las animaciones),
   los carteles con textura, lo transparente y las calles/pasto/instancias, que ya estaban agrupados.
   Poner MERGE_STATIC = false para volver al comportamiento anterior.
   ========================================================= */
const MERGE_STATIC = true;
let MERGE_INFO = null;   // resultado de la fusión (lo muestra el panel F3)
function mergeStaticMeshes(){
  const t0 = performance.now(), EMPTY_GEO = new THREE.BufferGeometry(); EMPTY_GEO.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); EMPTY_GEO.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
  scene.updateMatrixWorld(true);
  const skip = new Set();
  for (const root of [P.g, HELI.g, bayVisuals, ctx.dayNight?.skyGroup, ctx.weather?.group, ...cars.map(c => c.model.g)]) if (root) root.traverse(o => skip.add(o));
  if (ctx.ground) skip.add(ctx.ground);
  const cands = [];
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || skip.has(o) || o.children.length || o.userData.noMerge) return;
    const m = o.material;
    if (!m || Array.isArray(m) || (!m.isMeshLambertMaterial && !m.isMeshBasicMaterial) || m.transparent || m.vertexColors || m.opacity < 1) return;
    if (m.alphaTest > 0 && !m.map) return;
    const g = o.geometry;
    if (!g || !g.attributes.position || g.attributes.position.isInterleavedBufferAttribute || (g.morphAttributes && g.morphAttributes.position)) return;
    if (m.map && (!g.attributes.uv || g.attributes.uv.isInterleavedBufferAttribute)) return;
    cands.push(o);
  });
  // detectar lo animado sin alocar decenas de miles de arrays temporales
  const effVis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const nc = cands.length, baseMat = new Float64Array(nc * 16), baseVis = new Uint8Array(nc), baseVer = new Int32Array(nc);
  for (let i = 0; i < nc; i++){
    const o = cands[i];
    baseMat.set(o.matrixWorld.elements, i * 16);
    baseVis[i] = effVis(o) ? 1 : 0;
    baseVer[i] = o.geometry.attributes.position.version;
  }
  const moving = new Set();
  for (const t of [1.234, 2.871]){
    for (const a of anims) a(t, .4);
    scene.updateMatrixWorld(true);
    for (let i = 0; i < nc; i++){
      const o = cands[i];
      if (moving.has(o)) continue;
      if ((effVis(o) ? 1 : 0) !== baseVis[i] || o.geometry.attributes.position.version !== baseVer[i]) { moving.add(o); continue; }
      const me = o.matrixWorld.elements, bOff = i * 16;
      for (let k = 0; k < 16; k++) if (Math.abs(me[k] - baseMat[bOff + k]) > 1e-6) { moving.add(o); break; }
    }
  }
  // agrupar por zona y por tipo de material (también mallas texturadas que comparten el mismo material/textura).
  const CH = 150, buckets = new Map(), v = new THREE.Vector3();
  const liveMats = new Set(ctx.warmBulbMats || []);
  const vcMats = new Map();
  const vcMat = (m, key) => { let mm = vcMats.get(key); if (!mm){ mm = m.isMeshBasicMaterial
    ? new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, side: m.side, depthWrite: m.depthWrite, fog: m.fog, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits })
    : new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: m.side, flatShading: m.flatShading, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
    vcMats.set(key, mm); } return mm; };
  for (const o of cands){
    if (moving.has(o) || !effVis(o) || o.matrixWorld.determinant() <= 0) continue;
    const m = o.material;
    v.setFromMatrixPosition(o.matrixWorld);
    const hasMap = !!m.map, isB = !!m.isMeshBasicMaterial, emHex = m.emissive ? m.emissive.getHex() : 0;
    const live = hasMap || liveMats.has(m) || emHex !== 0;
    const kind = [isB ? 'B' : 'L', m.side, m.flatShading ? 1 : 0, m.depthWrite ? 1 : 0, m.fog === false ? 0 : 1, m.alphaTest || 0, m.polygonOffset ? m.polygonOffsetFactor + ',' + m.polygonOffsetUnits : 0].join('|');
    const key = [hasMap ? 'T' + m.map.uuid + '|' + m.color.getHex() + '|' + emHex + '|' + kind : live ? 'M' + m.uuid : 'V' + kind, o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0, Math.floor(v.x / CH), Math.floor(v.z / CH)].join('|');
    let b = buckets.get(key); if (!b) buckets.set(key, b = { mat: live ? m : vcMat(m, kind), vc: !live, uv: hasMap, cast: o.castShadow, recv: o.receiveShadow, list: [] });
    b.list.push(o);
  }
  // Contar usos de cada geometría en la escena para liberar con .dispose() las que queden sin dueño tras fusionar
  const geoUses = new Map();
  scene.traverse(o => { if (o.geometry) geoUses.set(o.geometry, (geoUses.get(o.geometry) || 0) + 1); });
  let before = 0, after = 0, disposed = 0;
  for (const b of buckets.values()){
    if (b.list.length < 2 && !b.vc) {
      // Congelar matriz de mallas estáticas sueltas (carteles, etc.) para ahorrar updateMatrixWorld por cuadro
      for (const o of b.list) o.matrixAutoUpdate = false;
      continue;
    }
    const geos = [], gcols = []; let n = 0;
    for (const o of b.list){
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(o.matrixWorld);
      gcols.push(o.material.color);
      geos.push(g); n += g.attributes.position.count;
    }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    const col = b.vc ? new Float32Array(n * 3) : null;
    const uvs = b.uv ? new Float32Array(n * 2) : null;
    let off = 0, uoff = 0;
    for (let gi = 0; gi < geos.length; gi++){ const g = geos[gi];
      const cnt = g.attributes.position.count;
      pos.set(g.attributes.position.array, off); nor.set(g.attributes.normal.array, off);
      if (uvs) uvs.set(g.attributes.uv.array, uoff);
      if (col){ const c = gcols[gi]; for (let i = 0; i < cnt; i++){ col[off + i * 3] = c.r; col[off + i * 3 + 1] = c.g; col[off + i * 3 + 2] = c.b; } }
      off += cnt * 3; uoff += cnt * 2; g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (uvs) geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const mm = new THREE.Mesh(geo, b.mat);
    // versiones de lejos de la zona (mallas sin textura)
    if (!b.uv){
      const lv = []; let prev = n / 3;
      for (const [d, thin, small] of [[95, .15, .45], [240, .45, 1.3]]){
        const parts = b.list.filter(o => !lod.tiny(o.geometry, o.matrixWorld, thin, small)).map(o => ({ g: lod.simple(o.geometry) || o.geometry, m: o.matrixWorld, c: o.material.color }));
        const t = parts.reduce((s, p) => s + (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3, 0);
        if (t > prev * .8) continue;
        prev = t; lv.push([d, lod.join(parts, b.vc) || EMPTY_GEO]);
      }
      if (lv.length) lod.swap(mm, lv);
    }
    mm.castShadow = b.cast; mm.receiveShadow = b.recv; mm.matrixAutoUpdate = false; mm.userData.merged = true;
    scene.add(mm);
    for (const o of b.list) {
      o.parent.remove(o);
      const u = (geoUses.get(o.geometry) || 0) - 1;
      geoUses.set(o.geometry, u);
      if (u === 0) { o.geometry.dispose(); disposed++; }
    }
    before += b.list.length; after++;
  }
  // Podar Groups vacíos y congelar matrixAutoUpdate en jerarquía estática (ahorra updateMatrixWorld de miles de nodos por cuadro)
  let pruned = 0, frozen = 0;
  for (let pass = 0; pass < 4; pass++){
    const empty = [];
    scene.traverse(o => {
      if (o !== scene && o.isGroup && !o.children.length && !skip.has(o) && !o.userData.keepEmpty) empty.push(o);
    });
    if (!empty.length) break;
    for (const g of empty){ g.parent?.remove(g); pruned++; }
  }
  const dynAnc = new Set();
  const markDyn = o => { for (let p = o; p; p = p.parent) dynAnc.add(p); };
  for (const o of skip) markDyn(o);
  for (const o of moving) markDyn(o);
  scene.traverse(o => {
    if (o.isLight || o.isCamera || o.isSkinnedMesh || o.userData.dynamic || !effVis(o)) markDyn(o);
  });
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (o !== scene && !dynAnc.has(o) && o.matrixAutoUpdate && (o.isMesh || o.isLine)) { o.matrixAutoUpdate = false; frozen++; }
  });
  for (let pass = 0; pass < 4; pass++){
    let changed = 0;
    scene.traverse(o => {
      if (o !== scene && o.isGroup && o.matrixAutoUpdate && !dynAnc.has(o) && o.children.length && o.children.every(c => !c.matrixAutoUpdate)) {
        o.matrixAutoUpdate = false; frozen++; changed++;
      }
    });
    if (!changed) break;
  }
  MERGE_INFO = { before, after, moving: moving.size, pruned, disposed, frozen, ms: performance.now() - t0 };
  console.log(`[optimización] ${before} objetos fijos fusionados en ${after} mallas, ${disposed} geometrías liberadas, ${pruned} grupos vacíos podados, ${frozen} nodos estáticos congelados (${moving.size} animados sueltos) en ${(performance.now() - t0).toFixed(0)} ms`);
}
if (MERGE_STATIC) mergeStaticMeshes();

/* =========================================================
   PANEL F3 — información de rendimiento y del juego (estilo Minecraft)
   Izquierda: FPS, posición, calle, dirección, estado del jugador/auto.
   Derecha: GPU, resolución, llamadas de dibujo, triángulos, memoria, objetos, fusión, colisiones.
   Abajo: gráfico del tiempo de cada cuadro (línea verde = 60 fps, amarilla = 30 fps).
   ========================================================= */
const DBG = (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;display:none;font:12px/1.4 Consolas,"Courier New",monospace;color:#fff;text-shadow:1px 1px 0 #000';
  el.innerHTML = '<div id="dbgL" style="position:absolute;left:6px;top:6px"></div><div id="dbgR" style="position:absolute;right:6px;top:6px;text-align:right"></div>' +
    '<canvas id="dbgG" width="320" height="90" style="position:absolute;left:6px;bottom:6px;background:rgba(0,0,0,.5)"></canvas>';
  document.body.appendChild(el);
  const L = el.querySelector('#dbgL'), Rr = el.querySelector('#dbgR'), gc = el.querySelector('#dbgG'), gx = gc.getContext('2d');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const lines = arr => arr.map(l => l === '' ? '<div style="height:8px"></div>' : `<div><span style="background:rgba(20,20,20,.6);padding:0 4px">${esc(l)}</span></div>`).join('');
  // GPU
  let gpu = '?';
  try { const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'); gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e){}
  gpu = gpu.replace(/^ANGLE \(|\)$/g, '');
  // tiempos de cuadro
  const N = 320, ft = new Float32Array(N); let fi = 0, fn = 0, prev = 0, loadMs = null, on = false, lastTxt = 0, lastScene = -1e9, sc = null, col = null;
  const NORTE = [-.667, -.745], ESTE = [.745, -.667], RUMBOS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], dir = new THREE.Vector3();
  const countScene = () => {
    const s = { objs: 0, meshes: 0, merged: 0, inst: 0, instN: 0, lights: 0 };
    scene.traverse(o => { s.objs++; if (o.isInstancedMesh){ s.inst++; s.instN += o.count; } else if (o.isMesh){ s.meshes++; if (o.userData.merged) s.merged++; } else if (o.isLight) s.lights++; });
    return s;
  };
  const countCols = () => { const uniq = H => { const st = new Set(); for (const l of H.values()) for (const b of l) st.add(b); return st.size; }; return { col: uniq(hash), car: uniq(carHash) }; };
  const toggle = () => { on = !on; el.style.display = on ? 'block' : 'none'; if (on){ lastScene = -1e9; lastTxt = 0; } };
  addEventListener('keydown', e => { if (e.code === 'F3'){ e.preventDefault(); if (!e.repeat) toggle(); } });

  const text = now => {
    // FPS: último segundo, mín/máx y 1% bajo de los últimos cuadros
    const n = Math.min(fn, N); if (!n) return;
    let sum = 0, cnt = 0; for (let k = 1; k <= n && sum < 1000; k++){ sum += ft[(fi - k + N) % N]; cnt++; }
    const avg = sum / cnt, all = []; for (let k = 0; k < n; k++) all.push(ft[k]); all.sort((a, b) => a - b);
    const fps = 1000 / avg, worst = all[Math.min(all.length - 1, Math.floor(all.length * .99))], best = all[0];
    const info = renderer.info;
    if (now - lastScene > 1000){ sc = countScene(); if (!col) col = countCols(); lastScene = now; }
    const [a, b] = AB(pos.x, pos.z), [lat, lon] = abToLatLon(a, b);
    camera.getWorldDirection(dir);
    const ang = (Math.atan2(dir.x * ESTE[0] + dir.z * ESTE[1], dir.x * NORTE[0] + dir.z * NORTE[1]) * 180 / Math.PI + 360) % 360;
    const rumbo = RUMBOS[Math.round(ang / 45) % 8];
    const kmh = (flying ? heli.speed : driving ? Math.abs(car.speed) : Math.hypot(vel.x, vel.y)) * 3.6;
    const mem = performance.memory;
    const left = [
      `Peyrano 3D  (Three.js r${THREE.REVISION})`,
      `${fps.toFixed(0)} fps  (${avg.toFixed(1)} ms por cuadro)`,
      `mín ${(1000 / worst).toFixed(0)} · máx ${(1000 / best).toFixed(0)} · 1% más lento: ${worst.toFixed(1)} ms`,
      `Mundo cargado en ${(loadMs / 1000).toFixed(1)} s`,
      '',
      `XYZ: ${pos.x.toFixed(2)} / ${pos.y.toFixed(2)} / ${pos.z.toFixed(2)}`,
      `Grilla: a ${a.toFixed(1)}  b ${b.toFixed(1)}   Zona: ${Math.floor(pos.x / 120)}, ${Math.floor(pos.z / 120)}`,
      `GPS: ${lat.toFixed(6)}, ${lon.toFixed(6)}`,
      `Calle: ${streetAt(pos.x, pos.z)}`,
      `Mirando: ${rumbo} (${ang.toFixed(0)}°)  ·  cámara ${dist.toFixed(1)} m, ${(pitch * 180 / Math.PI).toFixed(0)}°`,
      '',
      `Modo: ${flying ? 'helicóptero' : driving ? 'manejando' : 'a pie'}${ADMIN.on ? `  ·  ADMIN${ADMIN.fly ? ' volar' : ''}${ADMIN.noclip ? ' noclip' : ''}` : ''}`,
      `Velocidad: ${kmh.toFixed(0)} km/h`,
      car ? `Auto (${cur.def.name}): ${car.x.toFixed(1)} / ${car.z.toFixed(1)}  ·  nafta ${(car.fuel * 100).toFixed(0)}%  ·  turbo ${(car.nitro * 100).toFixed(0)}%${driving && Math.abs(car.slip) > 2 ? '  ·  derrapando' : ''}` : 'Auto: ninguno (sacalo en la Shell o con G en Admin)',
      heli.spawned ? `Heli: ${heli.x.toFixed(1)} / ${heli.z.toFixed(1)}  ·  alt ${heli.alt.toFixed(0)} m  ·  rotor ${(heli.rpm * 100).toFixed(0)}%  ·  vida ${heli.hp.toFixed(0)}%` : 'Heli: ninguno (invocalo con G en Admin)',
    ];
    const right = [
      `GPU: ${gpu}`,
      `Pantalla: ${renderer.domElement.width}×${renderer.domElement.height}  (escala ${renderer.getPixelRatio()}, monitor ${devicePixelRatio})`,
      '',
      `Llamadas de dibujo: ${info.render.calls}`,
      `Triángulos: ${info.render.triangles.toLocaleString('es-AR')}`,
      `Geometrías: ${info.memory.geometries}  ·  Texturas: ${info.memory.textures}  ·  Shaders: ${info.programs ? info.programs.length : '?'}`,
      mem ? `Memoria JS: ${(mem.usedJSHeapSize / 1048576).toFixed(0)} / ${(mem.totalJSHeapSize / 1048576).toFixed(0)} MB  (límite ${(mem.jsHeapSizeLimit / 1048576).toFixed(0)} MB)` : 'Memoria JS: (solo en Chrome/Edge)',
      '',
      `Objetos en escena: ${sc.objs.toLocaleString('es-AR')}  ·  luces ${sc.lights}`,
      `Mallas: ${sc.meshes.toLocaleString('es-AR')}  (${sc.merged} fusionadas)`,
      `LOD: ${lod.stats.low} de ${lod.stats.total} grupos en versión liviana  ·  ${lod.stats.hidden || 0} objetos sin dibujar (niebla o muy lejos)  ·  texturas con mipmaps: ${lod.stats.tex}`,
      `Instanciadas: ${sc.inst} grupos · ${sc.instN.toLocaleString('es-AR')} copias`,
      MERGE_INFO ? `Fusión: ${MERGE_INFO.before.toLocaleString('es-AR')} piezas → ${MERGE_INFO.after} mallas  (${MERGE_INFO.moving} animadas sueltas, ${MERGE_INFO.ms.toFixed(0)} ms)` : 'Fusión: desactivada',
      `Colisiones: ${col.col.toLocaleString('es-AR')} cajas  ·  veredas/canteros (auto): ${col.car.toLocaleString('es-AR')}`,
      '',
      `Edificios reales (Overture): ${REAL_BUILDINGS.length.toLocaleString('es-AR')}`,
      `Casas: ${(walls.total ?? walls.list.length).toLocaleString('es-AR')}  ·  Árboles: ${(trunks.total ?? trunks.list.length).toLocaleString('es-AR')}  ·  Palmeras: ${palmTrunks.total ?? palmTrunks.list.length}`,
      `Tramos de calle: ${segs.length}  ·  Lugares en el mapa: ${mapLabels.length}  ·  Animaciones: ${anims.length}`,
      '',
      `Sombras: ${sun.shadow.mapSize.x}×${sun.shadow.mapSize.y}  ·  Niebla: ${scene.fog.near}–${scene.fog.far} m  ·  Vista: ${camera.far} m`,
      'F3: cerrar',
    ];
    L.innerHTML = lines(left); Rr.innerHTML = lines(right);
  };

  const graph = () => {
    const W = gc.width, H = gc.height, sy = H / 50;   // escala: 50 ms = alto completo
    gx.clearRect(0, 0, W, H);
    const n = Math.min(fn, N);
    for (let k = 0; k < n; k++){
      const ms = ft[(fi - n + k + N) % N], h = Math.min(H, ms * sy);
      gx.fillStyle = ms <= 17.5 ? '#3fd16a' : ms <= 34 ? '#f2c21b' : '#e0453a';
      gx.fillRect(W - n + k, H - h, 1, h);
    }
    gx.fillStyle = 'rgba(255,255,255,.75)'; gx.fillRect(0, H - 16.7 * sy, W, 1); gx.fillRect(0, H - 33.3 * sy, W, 1);
    gx.font = '10px Consolas, monospace'; gx.fillText('60 fps', 3, H - 16.7 * sy - 2); gx.fillText('30 fps', 3, H - 33.3 * sy - 2);
  };

  return {
    frame(){   // llamar una vez por cuadro, después de renderer.render
      const now = performance.now();
      if (loadMs === null) loadMs = now;
      if (prev){ ft[fi] = now - prev; fi = (fi + 1) % N; fn++; }
      prev = now;
      if (!on) return;
      graph();
      if (now - lastTxt > 250){ lastTxt = now; text(now); }
    }
  };
})();

/* =========================================================
   MENÚ: pantalla de inicio con cinemática de fondo (JUGAR / OPCIONES / SALIR)
   y pausa con ESC (REANUDAR, fondo borroso de donde quedaste)
   ========================================================= */
const menuEl = document.getElementById('menu'), mainCard = document.getElementById('mainCard'), optsEl = document.getElementById('opts');
const capEl = document.getElementById('cineCap'), fadeEl = document.getElementById('fade'), byeEl = document.getElementById('bye');
const mPlay = document.getElementById('mPlay');
// Recorrido de la cinemática. Para cada lugar la cámara elige sola el ángulo: prueba 36 direcciones y 2 alturas y se queda con la
// que no tiene árboles ni edificios entre la cámara y el lugar en todo el recorrido, y que tampoco atraviesa nada.
const CINE = (() => {
  const lab = n => { const l = mapLabels.find(m => m[2] === n); return l ? [l[0], l[1]] : null; };
  const cen = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  const defs = [
    { p: lab('Polideportivo'), txt: 'Polideportivo Gral. San Martín', r: 60, h: 24, ty: 3, tR: 30 },
    { p: [MX, MZ - 25], txt: 'Plaza Colón', r: 70, h: 30, ty: 2, tR: 45, noTrees: true },
    { acc: true, txt: 'Cartel de acceso a Peyrano' },
    { p: [-500, -32.5], txt: 'Semillero "Don Enrique"', r: 40, h: 13, ty: 4, tR: 9, pref: Math.PI / 2 + .15 },
    { p: cen(PLAZA_INM), txt: 'Plazoleta del Inmigrante', r: 30, h: 14, ty: 1, tR: 18, noTrees: true },
    { p: lab('Terminal / Lo del Tío'), txt: 'Terminal · "Lo del Tío"', r: 34, h: 10, ty: 3, tR: 14 },
    { p: lab('Diablito Bar'), txt: 'Diablito Bar', r: 26, h: 8, ty: 2.5, tR: 7 },
    { p: cen(COMISARIA_POLY), txt: 'Comisaría de Peyrano', r: 30, h: 9, ty: 3, tR: 9, pref: Math.PI },
    { p: [30.5, -415.5], txt: 'Comuna de Peyrano', r: 38, h: 13, ty: 3, tR: 13 },
    { p: lab('Iglesia'), txt: 'Iglesia', r: 46, h: 17, ty: 6, tR: 16 },
    { p: cen(AGUA_POLY), txt: 'Tanque de agua potable', r: 50, h: 22, ty: 14, tR: 9 },
  ];
  const boxes = [...new Set([].concat(...hash.values()))];
  const trees = [...crowns.list, ...palmCrowns.list].map(e => [e[0], e[1], e[2], Math.max(e[3], e[5]) * .9]);
  const segBox = (A, B, b, H) => {
    let t0 = 0, t1 = 1; const lo = [b.x0, 0, b.z0], hi = [b.x1, H, b.z1];
    for (let k = 0; k < 3; k++){
      const d = B[k] - A[k];
      if (Math.abs(d) < 1e-9){ if (A[k] < lo[k] || A[k] > hi[k]) return false; continue; }
      let ta = (lo[k] - A[k]) / d, tb = (hi[k] - A[k]) / d; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false;
    }
    return true;
  };
  const segSph = (A, B, c, r) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const t = Math.max(0, Math.min(1, ((c[0] - A[0]) * d[0] + (c[1] - A[1]) * d[1] + (c[2] - A[2]) * d[2]) / dd));
    return Math.hypot(A[0] + d[0] * t - c[0], A[1] + d[1] * t - c[1], A[2] + d[2] * t - c[2]) < r;
  };
  // puntaje de un recorrido (más bajo = mejor):
  //  · la cámara tiene que estar sobre la calle o la vereda (desde ahí se ve el FRENTE; nunca desde el medio de la manzana)
  //  · edificios en el medio tapan mucho; los árboles tapan "un poco" (se aceptan algunas ramas mientras se entienda el lugar)
  const score = (pts, T, bxs, trs, tR, needPub) => {
    let s = 0;
    for (const C of pts){
      for (const b of bxs) if (C[0] > b.x0 - .6 && C[0] < b.x1 + .6 && C[2] > b.z0 - .6 && C[2] < b.z1 + .6 && C[1] < 14){ s += 3; break; }
      for (const t of trs) if (Math.hypot(C[0] - t[0], C[1] - t[1], C[2] - t[2]) < t[3] + 1.2){ s += 3; break; }
      if (needPub && !pointOnRoad(C[0], C[2])) s += 2.5;
      const dx = T[0] - C[0], dz = T[2] - C[2], l = Math.hypot(dx, dz) || 1, o = Math.min(tR * .45, 6), px = -dz / l * o, pz = dx / l * o;
      for (const Tp of [T, [T[0], T[1] + 4, T[2]], [T[0] + px, T[1] + 1, T[2] + pz], [T[0] - px, T[1] + 1, T[2] - pz]]){
        if (bxs.some(b => segBox(C, Tp, b, 7))) s += 1;
        else if (trs.some(t => segSph(C, Tp, t, t[3] * .8))) s += .45;
      }
    }
    return s;
  };
  const angD = (a, b) => Math.abs(((a - b) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  const shots = [], SPAN = .5;
  for (const d of defs){
    if (d.acc){   // cartel del acceso: de frente, por el medio del camino (de los dos lados elige el más despejado)
      if (!ctx.ACC_PORTAL) continue;
      const [px, pz, pa] = ctx.ACC_PORTAL, T = [px, 6.4, pz];
      const bxs = boxes.filter(b => Math.hypot((b.x0 + b.x1) / 2 - px, (b.z0 + b.z1) / 2 - pz) < 60 && Math.hypot((b.x0 + b.x1) / 2 - px, (b.z0 + b.z1) / 2 - pz) > 10);
      const trs = trees.filter(t => Math.hypot(t[0] - px, t[2] - pz) < 60);
      let best = null;
      for (const s of [-1]){   // siempre del lado de la Ruta 18 (local -z), donde están las letras amarillas
        const dx = Math.sin(pa) * s, dz = Math.cos(pa) * s;
        const P = u => [px + dx * (26 - 10 * u), 5.6 + .8 * u, pz + dz * (26 - 10 * u)];
        const sc = score([P(0), P(.5), P(1)], T, bxs, trs, 6, false);
        if (!best || sc < best.sc) best = { sc, P };
      }
      shots.push({ T, txt: d.txt, path: best.P });
      continue;
    }
    if (!d.p) continue;
    const [Tx, Tz] = d.p, T = [Tx, d.ty, Tz], R0 = d.r + 40;
    const bxs = boxes.filter(b => {
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (Math.hypot(cx - Tx, cz - Tz) > R0) return false;
      if (Tx > b.x0 && Tx < b.x1 && Tz > b.z0 && Tz < b.z1) return false;   // el propio lugar
      return Math.hypot(cx - Tx, cz - Tz) > d.tR;
    });
    const trs = d.noTrees ? [] : trees.filter(t => Math.hypot(t[0] - Tx, t[2] - Tz) < R0);
    let best = null;
    for (let i = 0; i < 24; i++) for (const hm of [1, 1.35]) for (const rm of [.7, 1, 1.3]){
      const a = i / 24 * Math.PI * 2, r0 = d.r * rm;
      const P = u => { const aa = a + u * SPAN, rr = r0 * (1 - .14 * u); return [Tx + Math.sin(aa) * rr, d.h * hm * (1 - .1 * u), Tz + Math.cos(aa) * rr]; };
      const sc = score([P(0), P(.5), P(1)], T, bxs, trs, d.tR, !d.noTrees) + (hm > 1 ? .4 : 0) + Math.abs(rm - 1) * .5
        + (d.pref !== undefined ? angD(a + SPAN / 2, d.pref) * .9 : 0);
      if (!best || sc < best.sc) best = { sc, P };
    }
    shots.push({ T, txt: d.txt, path: best.P });
  }
  return shots;
})();
const CINE_D = 7;
let cineI = 0, cineT = 0, cineFading = false;
function cineCaption(){ const s = CINE[cineI]; capEl.innerHTML = `<small>PEYRANO</small>${s.txt}`; }
function cineFrame(dt){
  if (!CINE.length) return;
  cineT += dt;
  if (!cineFading && cineT > CINE_D - .75){ cineFading = true; fadeEl.style.opacity = 1; }
  if (cineT > CINE_D){ cineT = 0; cineFading = false; cineI = (cineI + 1) % CINE.length; cineCaption(); fadeEl.style.opacity = 0; }
  const s = CINE[cineI], u = cineT / CINE_D, e = u * u * (3 - 2 * u) * .6 + u * .4, C = s.path(e);
  camera.position.set(C[0], C[1] + ruralReliefY(C[0], C[2]), C[2]);
  camera.lookAt(s.T[0], s.T[1] + ruralReliefY(s.T[0], s.T[2]), s.T[2]);
  updateSun(s.T[0], s.T[2]);
}
const tabRosterEl = document.getElementById('tabRoster');
const pauseRosterEl = document.getElementById('pauseRoster');
const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const modeLabel = m => m === 'car' || m === 'pass' ? '🚗 En auto' : m === 'heli' ? '🚁 En heli' : m === 'rag' ? '💫 Caído' : '🚶 A pie';
function renderRosterHtml(withCopy = false){
  if (!mp.connected){
    return `<div class="ro-head"><span>👥 JUGADORES</span><small>Sin conexión</small></div><div class="ro-empty">Modo un jugador · Entrá a Multijugador para jugar online</div>`;
  }
  const peers = mp.getPeers?.() || [];
  const total = 1 + peers.length;
  const myMode = flying ? 'heli' : driving || riding ? 'car' : rag.active ? 'rag' : 'foot';
  const rows = [{ name: `${mp.playerName} (vos)`, color: mp.playerColor, mode: myMode, self: true, speaking: voice.isSelfSpeaking() }, ...peers];
  return `<div class="ro-head"><span>🟢 ${escHtml(mp.roomCode)}</span><small style="white-space:nowrap">${total} de ${mp.MAX_PLAYERS}</small>${withCopy ? '<button type="button" class="ro-copy" id="roReconn" style="white-space:nowrap;flex:none" title="Refrescar conexiones de la sala">🔄</button><button type="button" class="ro-copy" id="roCopy" style="white-space:nowrap;flex:none">🔗 Link</button>' : ''}</div>
    <div class="ro-list">${rows.map(p => `<div class="ro-row"><span class="ro-dot" style="background:${p.color};color:${p.color}"></span><span class="ro-name">${p.speaking ? '🎙️ ' : ''}${escHtml(p.name)}</span><span class="ro-tag">${p.oc ? '🎮 Jugando' : modeLabel(p.mode)}${p.relayed ? ' · 🔗' : ''}${typeof p.ping === 'number' && p.ping >= 0 ? ` · ${p.ping}ms` : ''}</span>${withCopy && !p.self && p.id ? `<button type="button" class="ro-copy ro-vmute" data-vmute="${escHtml(p.id)}" title="${p.voiceMuted ? 'Activar voz' : 'Silenciar jugador'}" style="margin-left:4px;padding:2px 6px;font-size:11px">${p.voiceMuted ? '🔇' : '🔊'}</button>` : ''}</div>`).join('')}</div>`;
}
let tabRosterOpen = false;
function refreshRosters(){
  if (tabRosterOpen && tabRosterEl) tabRosterEl.innerHTML = renderRosterHtml(false);
  if (GS === 'pause' && pauseRosterEl){
    pauseRosterEl.style.display = 'block';
    pauseRosterEl.innerHTML = renderRosterHtml(true);
    const btn = pauseRosterEl.querySelector('#roCopy');
    if (btn) btn.onclick = () => mp.copyInviteLink(btn);
    const rbtn = pauseRosterEl.querySelector('#roReconn');
    if (rbtn) rbtn.onclick = async () => { rbtn.disabled = true; rbtn.textContent = '⏳'; await mp.reconnect(); refreshRosters(); };
    for (const vb of pauseRosterEl.querySelectorAll('[data-vmute]')) {
      vb.onclick = () => {
        const muted = voice.togglePeerMute(vb.dataset.vmute);
        vb.textContent = muted ? '🔇' : '🔊';
        vb.title = muted ? 'Activar voz' : 'Silenciar jugador';
      };
    }
  }
}
function setTabRoster(on){
  tabRosterOpen = !!on && GS === 'play';
  if (!tabRosterEl) return;
  if (tabRosterOpen){ tabRosterEl.innerHTML = renderRosterHtml(false); tabRosterEl.style.display = 'block'; }
  else tabRosterEl.style.display = 'none';
}
function showMenu(mode){
  GS = mode;
  share.close();
  setTabRoster(false);
  voice.setPtt(false);
  inv?.setAim(false); guardCombo = 0;
  closeVehMenu();
  inv?.closeModal(false);
  mp.closeChat(false);
  audio.setPaused(true);
  menuEl.className = mode === 'pause' ? 'pause' : 'title'; menuEl.style.display = 'flex';
  mainCard.style.display = 'block'; optsEl.style.display = 'none';
  const mpCardEl = document.getElementById('mpCard'); if (mpCardEl) mpCardEl.style.display = 'none';
  mPlay.textContent = mode === 'pause' ? 'REANUDAR' : 'JUGAR';
  if (pauseRosterEl){
    if (mode === 'pause') refreshRosters();
    else pauseRosterEl.style.display = 'none';
  }
  document.body.classList.add('nohud'); bhopHud.style.display = 'none';
  for (const k in keys) keys[k] = false;
  jumpBuf = 0;
  if (mode === 'menu'){ cineI = 0; cineT = 0; cineFading = false; fadeEl.style.opacity = 0; if (CINE.length){ cineCaption(); capEl.style.opacity = 1; } }
  else { capEl.style.opacity = 0; fadeEl.style.opacity = 0; }
  pauseDirty = true;
  mPlay.focus?.();
}
let pausedAt = 0;
function openPause(){ if (GS === 'play'){ pausedAt = performance.now(); showMenu('pause'); } }
function startPlay(){
  audio.unlock();
  voice.unlock();
  audio.setPaused(false);
  menuEl.style.display = 'none'; capEl.style.opacity = 0; fadeEl.style.opacity = 0;
  document.body.classList.remove('nohud');
  camera.fov = OPT.fov; camera.updateProjectionMatrix();
  GS = 'play'; clock.getDelta(); lockMouse();
  touch?.fullscreen();
}
function menuEsc(){
  const mpCardEl = document.getElementById('mpCard');
  if (mpCardEl && mpCardEl.style.display !== 'none'){ mpCardEl.style.display = 'none'; mainCard.style.display = 'block'; return; }
  if (optsEl.style.display !== 'none'){ optsEl.style.display = 'none'; mainCard.style.display = 'block'; return; }
  if (GS === 'pause' && performance.now() - pausedAt > 400) startPlay();   // (el mismo ESC que abrió la pausa no la cierra)
}
mPlay.onclick = startPlay;
document.getElementById('mExit').onclick = () => {
  if (GS === 'pause'){ showMenu('menu'); return; }   // desde la pausa: volver a la pantalla de inicio
  byeEl.style.display = 'flex'; try { window.close(); } catch (e) {}
};
document.getElementById('byeBack').onclick = () => { byeEl.style.display = 'none'; };
// panel de OPCIONES (Gráficos, Sonido, Jugabilidad + restaurar por opción o por sección)
let refreshOptsUi = null;
{
  const $ = id => document.getElementById(id);
  const TAB_KEYS = {
    gfx: ['fov', 'view', 'lod', 'res', 'shadows', 'street'],
    snd: ['vol', 'volVeh', 'volAmb', 'volRain', 'volThunder', 'mute'],
    play: ['sens', 'invY', 'mini', 'help', 'keyboard', 'gamepad'],
    mp: ['chatCol', 'chatMute', 'chatNoBubbles', 'voiceOn', 'voiceMode', 'voiceVol', 'voiceMute'],
  };
  const defOf = k => (isTouchDevice() && k in OPT_MOBILE) ? OPT_MOBILE[k] : OPT_DEF[k];
  let activeTab = 'gfx';
  const setTab = tab => {
    if (!TAB_KEYS[tab]) return;
    activeTab = tab;
    for (const b of optsEl.querySelectorAll('.opt-tab')) b.classList.toggle('active', b.dataset.tab === tab);
    for (const p of optsEl.querySelectorAll('.opt-pane')) p.classList.toggle('active', p.dataset.pane === tab);
  };
  const fill = () => {
    $('oSens').value = OPT.sens; $('oSensV').textContent = (+OPT.sens).toFixed(1) + '×';
    $('oInv').checked = OPT.invY;
    $('oFov').value = OPT.fov; $('oFovV').textContent = OPT.fov + '°';
    $('oView').value = OPT.view; $('oViewV').textContent = OPT.view + ' m';
    $('oLod').value = String(OPT.lod); $('oRes').value = String(OPT.res); $('oSh').value = String(OPT.shadows);
    $('oVol').value = OPT.vol; $('oVolV').textContent = OPT.vol + '%';
    $('oVolVeh').value = OPT.volVeh; $('oVolVehV').textContent = OPT.volVeh + '%';
    $('oVolAmb').value = OPT.volAmb; $('oVolAmbV').textContent = OPT.volAmb + '%';
    $('oVolRain').value = OPT.volRain; $('oVolRainV').textContent = OPT.volRain + '%';
    $('oVolThunder').value = OPT.volThunder; $('oVolThunderV').textContent = OPT.volThunder + '%';
    $('oMute').checked = !!OPT.mute;
    $('oMini').checked = OPT.mini; $('oHelp').checked = OPT.help; $('oStreet').checked = OPT.street;
    $('oPart').checked = OPT.particles !== false; $('oScreamers').checked = OPT.screamers !== false;
    const cc = /^#[0-9a-f]{6}$/i.test(OPT.chatCol || '') ? OPT.chatCol.toLowerCase() : OPT_DEF.chatCol;
    const cr = parseInt(cc.slice(1, 3), 16), cg = parseInt(cc.slice(3, 5), 16), cb = parseInt(cc.slice(5, 7), 16);
    const cLight = (cr * .299 + cg * .587 + cb * .114) / 255 > .68;
    $('oChatCol').value = cc;
    $('oChatPrev').style.background = `rgba(${cr},${cg},${cb},0.80)`;
    $('oChatPrev').style.color = cLight ? '#141820' : '#ffffff';
    $('oChatPrev').style.borderColor = cLight ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.30)';
    for (const sw of optsEl.querySelectorAll('.o-sw[data-col]')) sw.classList.toggle('sel', sw.dataset.col.toLowerCase() === cc);
    $('oChatMute').checked = !!OPT.chatMute;
    $('oChatNoBub').checked = !!OPT.chatNoBubbles;
    $('oVoiceOn').checked = OPT.voiceOn !== false;
    $('oVoiceMode').value = OPT.voiceMode === 'open' ? 'open' : 'ptt';
    $('oVoiceVol').value = OPT.voiceVol ?? 100; $('oVoiceVolV').textContent = (OPT.voiceVol ?? 100) + '%';
    $('oVoiceMute').checked = !!OPT.voiceMute;
    for (const r of optsEl.querySelectorAll('.o-rst[data-rst]')) {
      const k = r.dataset.rst;
      const isDef = k === 'gamepad' ? (!gamepad || gamepad.isDefault())
        : k === 'keyboard' ? (!keybinds || keybinds.isDefault())
        : k === 'chatCol' ? (cc === OPT_DEF.chatCol)
        : (OPT[k] === defOf(k));
      r.classList.toggle('is-def', !!isDef);
    }
  };
  refreshOptsUi = fill;
  const bind = (id, key, conv, ev = 'input') => $(id).addEventListener(ev, e => { OPT[key] = conv(e.target); applyOpts(); fill(); });
  bind('oSens', 'sens', t => +t.value); bind('oFov', 'fov', t => +t.value); bind('oView', 'view', t => +t.value);
  bind('oVol', 'vol', t => +t.value); bind('oVolVeh', 'volVeh', t => +t.value); bind('oVolAmb', 'volAmb', t => +t.value);
  bind('oVolRain', 'volRain', t => +t.value); bind('oVolThunder', 'volThunder', t => +t.value);
  bind('oInv', 'invY', t => t.checked, 'change'); bind('oRes', 'res', t => +t.value, 'change'); bind('oLod', 'lod', t => +t.value, 'change'); bind('oSh', 'shadows', t => +t.value, 'change'); bind('oMute', 'mute', t => t.checked, 'change');
  bind('oMini', 'mini', t => t.checked, 'change'); bind('oHelp', 'help', t => t.checked, 'change'); bind('oStreet', 'street', t => t.checked, 'change');
  bind('oPart', 'particles', t => t.checked, 'change'); bind('oScreamers', 'screamers', t => t.checked, 'change');
  bind('oChatCol', 'chatCol', t => String(t.value || OPT_DEF.chatCol).toLowerCase(), 'input');
  bind('oChatCol', 'chatCol', t => String(t.value || OPT_DEF.chatCol).toLowerCase(), 'change');
  bind('oChatMute', 'chatMute', t => t.checked, 'change');
  bind('oChatNoBub', 'chatNoBubbles', t => t.checked, 'change');
  bind('oVoiceOn', 'voiceOn', t => t.checked, 'change');
  bind('oVoiceMode', 'voiceMode', t => t.value === 'open' ? 'open' : 'ptt', 'change');
  bind('oVoiceVol', 'voiceVol', t => +t.value);
  bind('oVoiceMute', 'voiceMute', t => t.checked, 'change');
  optsEl.addEventListener('click', e => {
    const tb = e.target.closest('.opt-tab[data-tab]');
    if (tb) { setTab(tb.dataset.tab); return; }
    const sw = e.target.closest('.o-sw[data-col]');
    if (sw) { OPT.chatCol = sw.dataset.col.toLowerCase(); applyOpts(); fill(); return; }
    const rb = e.target.closest('.o-rst[data-rst]');
    if (!rb) return;
    const k = rb.dataset.rst;
    if (k === 'gamepad') { gamepad?.reset(); toast('Botones del mando restaurados'); }
    else if (k === 'keyboard') { keybinds?.reset(); toast('Teclas del teclado restauradas'); }
    else if (k in OPT_DEF) { OPT[k] = defOf(k); applyOpts(); }
    fill();
  });
  $('mOpts').onclick = () => { fill(); mainCard.style.display = 'none'; optsEl.style.display = 'block'; };
  $('oBack').onclick = () => { optsEl.style.display = 'none'; mainCard.style.display = 'block'; };
  $('oReset').onclick = () => {
    for (const k of TAB_KEYS[activeTab]) {
      if (k === 'gamepad') gamepad?.reset();
      else if (k === 'keyboard') keybinds?.reset();
      else OPT[k] = defOf(k);
    }
    applyOpts(); fill();
  };
}
// panel de MULTIJUGADOR (WebRTC P2P)
{
  const $ = id => document.getElementById(id);
  const mpCard = $('mpCard'), nameIn = $('mpName'), roomIn = $('mpRoom'), stEl = $('mpStatus');
  const joinBtn = $('mpJoin'), copyBtn = $('mpCopy'), leaveBtn = $('mpLeave');
  // editor de personaje (cuerpo, cara, pelo, ropa y accesorios): se guarda en el navegador y se manda a la sala
  const custom = createCustomizer({
    THREE, lam,
    getLook: () => P.look,
    onSave: look => {
      applyLook(THREE, lam, P, look);
      try { localStorage.setItem(LOOK_KEY, encodeLook(P.look)); } catch (e) {}
      mp.setLook?.(encodeLook(P.look));
    },
  });
  $('mpLook').onclick = () => custom.open();
  let selColor = mp.playerColor;
  const renderSwatches = () => { selColor = P.look.topCol; };   // el punto de color del nombre sigue a la remera
  const syncMpUi = (st = {}) => {
    const conn = st.connected ?? mp.connected;
    const ing = st.connecting ?? mp.connecting;
    leaveBtn.style.display = conn ? 'block' : 'none';
    joinBtn.disabled = !!ing;
    joinBtn.textContent = ing ? 'CONECTANDO...' : conn ? 'CAMBIAR SALA' : 'ENTRAR';
    if (st.full){   // sala llena: vuelve al panel con la siguiente ya escrita
      resetRules(); roomIn.value = st.next;
      if (GS === 'play') openPause();
      mainCard.style.display = 'none'; optsEl.style.display = 'none'; mpCard.style.display = 'block';
    }
    if (st.error) stEl.textContent = '⚠ ' + st.error;
    else if (ing) stEl.textContent = 'Conectando a la sala "' + (st.roomCode || roomIn.value) + '"...';
    else if (conn) stEl.textContent = `🟢 Conectado a "${mp.roomCode}" (${1 + mp.peerCount} de ${mp.MAX_PLAYERS})`;
    else stEl.textContent = 'Elegí un código de sala igual que tus amigos.';
    refreshRosters();
  };
  mpStatusCb = syncMpUi;
  const openMpPanel = () => {
    nameIn.value = mp.playerName;
    if (!roomIn.value) roomIn.value = mp.roomCode || new URLSearchParams(location.search).get('sala') || 'peyrano';
    renderSwatches();
    syncMpUi();
    mainCard.style.display = 'none'; optsEl.style.display = 'none'; mpCard.style.display = 'block';
  };
  $('mMp').onclick = openMpPanel;
  $('mpBack').onclick = () => { mpCard.style.display = 'none'; mainCard.style.display = 'block'; };
  copyBtn.onclick = () => {
    const code = (roomIn.value || 'peyrano').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'peyrano';
    roomIn.value = code;
    const url = mp.getInviteUrl(code);
    navigator.clipboard?.writeText(url).catch(() => {});
    stEl.textContent = '✓ Link copiado: ' + url;
  };
  leaveBtn.onclick = () => { if (riding) exitPassenger(true); mp.leave(); resetRules(); syncMpUi(); };
  joinBtn.onclick = async () => {
    const code = (roomIn.value || 'peyrano').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'peyrano';
    roomIn.value = code;
    selColor = P.look.topCol;
    if (riding) exitPassenger(true);
    resetRules();   // cada sala arranca con la armería cerrada, salvo que los que ya están te avisen otra cosa
    const res = await mp.join(code, nameIn.value, selColor);
    if (res.ok) {
      protT = 6;
      // todos arrancan en el mismo punto: cada uno aparece un poco corrido para no quedar uno adentro del otro
      if (!driving && !flying && !riding && Math.hypot(pos.x - SPAWN[0], pos.z - SPAWN[1]) < 3){
        const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 5;
        pos.x += Math.cos(a) * r; pos.z += Math.sin(a) * r; collide();
      }
      try { const u = new URL(location.href); u.searchParams.set('sala', code); history.replaceState(null, '', u); } catch (e) {}
      startPlay();
    } else syncMpUi({ error: res.error });
  };
  // Si entraron por link de invitación (?sala=codigo), abrir directo el panel con el código precargado
  const urlRoom = new URLSearchParams(location.search).get('sala');
  if (urlRoom) {
    roomIn.value = urlRoom;
    setTimeout(() => { if (GS === 'menu') openMpPanel(); }, 0);
  }
}

/* =========================================================
   Carreras online (races.js): círculos de inscripción, grilla, aros de control y tabla de tiempos
   ========================================================= */
remoteParkedCircles = () => mp.getParkedCircles();   // a pie no se atraviesan los autos estacionados de los demás
// medio transparente (on) o normal: guarda los valores originales de cada material la primera vez
function ghostMats(root, on){
  root.traverse(o => {
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats){
      if (m.userData.g0 === undefined) m.userData.g0 = [m.transparent, m.opacity, m.depthWrite];
      if (on){ m.transparent = true; m.opacity = m.userData.g0[1] * .35; m.depthWrite = false; }
      else { [m.transparent, m.opacity, m.depthWrite] = m.userData.g0; }
      m.needsUpdate = true;
    }
  });
}
// carreras: los autos locales que no son el de la carrera (por ejemplo, el tuyo con el que llegaste al círculo) quedan quietos,
// medio transparentes y fuera del motor de física, así nadie choca con ellos; al terminar vuelven a la normalidad
function setLocalRaceGhost(c, on){
  if (!!c.raceGhost === on) return;
  c.raceGhost = on;
  const ch = c.chassis;
  if (on) c.vehicle.removeFromWorld(world);
  else {
    ch.velocity.setZero(); ch.angularVelocity.setZero(); ch.force.setZero(); ch.torque.setZero();
    c.vehicle.addToWorld(world); ch.wakeUp();
  }
  ghostMats(c.model.g, on);
}
// lleva al jugador a un auto en (x, z) mirando a h (carreras, derby, fútbol): se baja de lo que esté usando
function takeCarAt(key, x, z, h){
  closePaintMenu(false); share.close();
  if (rag.active) endRagdoll();
  if (riding) exitPassenger(true);
  if (flying) exitHeli(true);
  // el auto con el que llegaste queda estacionado donde estaba (durante la carrera es un fantasma:
  // medio transparente y se atraviesa); se frena antes de bajarte para que no salgas volando
  if (driving && cur && (cur.key !== key || share.hasRiders(cur.uid))){   // con acompañantes arriba se usa otro: no se los lleva a la carrera
    cur.chassis.velocity.setZero(); cur.chassis.angularVelocity.setZero();
    car.vx = car.vz = car.speed = 0;
    exitCar();
  }
  const c = getOrSpawnCar(key, x, z, h);
  // cualquier otro auto local parado arriba de la grilla vuelve a la Shell
  for (const other of [...cars]){
    if (other === c || share.hasRiders(other.uid)) continue;
    if (Math.hypot(other.state.x - x, other.state.z - z) < 18){
      const b = SHELL_BAYS.find(q => q.key === other.key);
      if (!b || bayTaken(b)) removeCar(other);   // la cochera ya tiene otro
      else { placeCar(b.x, ROAD_Y + ruralReliefY(b.x, b.z), b.z, b.h, other); other.state.flip = 0; }
    }
  }
  placeCar(x, Math.max(ROAD_Y + ruralReliefY(x, z), groundY(x, z)), z, h, c);
  if (!driving) enterCar(c);
  c.state.fuel = 1;
  yaw = h + Math.PI; lastMouse = -10;
  mp.sendStateNow?.();
  return c;
}
function toast(txt){ toastEl.textContent = txt; toastEl.style.display = 'block'; clearTimeout(toastTo); toastTo = setTimeout(() => { toastEl.style.display = 'none'; }, 3000); }
// se baja de lo que esté usando (auto, helicóptero, de acompañante) y queda a pie
function toFootNow(){
  closePaintMenu(false);
  prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false;
  if (rag.active) endRagdoll();
  if (riding) exitPassenger(true);
  if (flying) exitHeli(true);
  if (driving && cur){ cur.chassis.velocity.setZero(); cur.chassis.angularVelocity.setZero(); car.vx = car.vz = car.speed = 0; exitCar(); }
  P.g.visible = true;
}
const calles = createCalles(ctx);
// ¿entra algo de radio r en (x, z)? (paredes, árboles, postes, alambrados y lo hondo del arroyo)
const deepAt = (x, z) => { if (poolAt(x, z)) return true; const v = riverAt(x, z); return !!v && v.water - v.ground > .6; };
function fitsAt(x, z, r){
  if (riverAt(x, z, r) || Math.max(Math.abs(x), Math.abs(z)) > 3200) return false;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of hash.get(hk(Math.floor(x / CELL) + i, Math.floor(z / CELL) + j)) || []){
    let dx, dz;
    if (b.obb){ const ux = x - b.cx, uz = z - b.cz; dx = Math.max(0, Math.abs(ux * b.c - uz * b.s) - b.hx); dz = Math.max(0, Math.abs(ux * b.s + uz * b.c) - b.hz); }
    else { dx = Math.max(b.x0 - x, 0, x - b.x1); dz = Math.max(b.z0 - z, 0, z - b.z1); }
    if (Math.hypot(dx, dz) < r) return false;
  }
  return true;
}
// alambrados del campo: en las carreras a campo traviesa el que corre los atraviesa (si no, cada parcela tiene una sola tranquera)
let wires = null;
function setFences(on){
  if (!wires){ wires = new Set(); for (const l of hash.values()) for (const b of l){ const w = b.obb ? b.hx * 2 : b.x1 - b.x0, d = b.obb ? b.hz * 2 : b.z1 - b.z0; if (b.maxY <= 1.4 && Math.min(w, d) < .4 && Math.max(w, d) > 3.5 && !inTownBox((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, 5)) wires.add(b); } }
  for (const b of wires){ b.off = !on; if (!on && statics.has(b)){ world.removeBody(statics.get(b)); statics.delete(b); } }
}
races = createRaces({
  THREE, scene, mp, segs, CAR_DEFS, off, OFF, OSC, MAPROT, calles,
  api: {
    fits: fitsAt, solid: (x, z) => insideCol(x, z), isAdmin: () => !!ADMIN.ok, toast, setFences, setRaceWalls, setBumps, setHour: setRaceHour,
    cars: () => cars, dropCar: c => { if (!share.hasRiders(c.uid)) removeCar(c); },
    setDmg: m => { dmgMult = m; },
    setTurbo: (c, t) => { c.gameTurbo = t || null; if (t) c.state.nitro = 1; if (c === cur && nitroRowEl) nitroRowEl.style.display = (c.def.turbo || c.gameTurbo || c.customTurbo) ? '' : 'none'; },
    // raceCar = el auto de la carrera (o null al terminar): todos los demás autos locales pasan a ser fantasmas
    setRaceGhosts: raceCar => { for (const c of cars) setLocalRaceGhost(c, !!raceCar && c !== raceCar); },
    // impulso de la carrera: v = multiplica la velocidad máxima, f = la fuerza del motor, fx = llamas del escape
    setBoost: (c, v, f, fx) => { c.raceBoost = (v !== 1 || f !== 1) ? { v, f, fx: !!fx } : null; },
    state: () => ({ pos, driving, cur }),
    keys: () => keys,
    canAct: () => GS === 'play' && !mp.chatOpen && !paintOpen && !uiOpen() && !vehMenuOpen && !juegos?.playing && !social?.busy,
    releaseMouse: () => { if (document.pointerLockElement){ skipPause = true; document.exitPointerLock?.(); } },
    setLock: v => { raceLock = !!v; },
    // lleva al jugador a la grilla con el auto de la carrera (se baja de lo que esté usando)
    takeCar: takeCarAt,
    // fin de la carrera: de vuelta a la largada (al círculo). El vehículo de la carrera no queda: si era el tuyo (llegaste con ese
    // mismo modelo) vuelve con vos; si no, desaparece y quedás a pie
    // foot = { x, z } (escalón del podio): a pie ahí, y si el vehículo era tuyo queda estacionado en el círculo
    backToStart: (c, keep, x, z, h, foot) => {
      closePaintMenu(false); share.close();
      if (rag.active) endRagdoll();
      if (riding) exitPassenger(true);
      if (flying) exitHeli(true);
      const ok = c && cars.includes(c);
      if (keep && ok){
        c.chassis.velocity.setZero(); c.chassis.angularVelocity.setZero();
        placeCar(x, Math.max(ROAD_Y + ruralReliefY(x, z), groundY(x, z)), z, h, c);
        c.state.flip = 0; c.state.down = false;
        if (foot){ if (driving){ car.vx = car.vz = car.speed = 0; exitCar(); } }
        else if (!driving || cur !== c){ if (driving) exitCar(); enterCar(c); }
      } else {
        if (driving && cur){ cur.chassis.velocity.setZero(); cur.chassis.angularVelocity.setZero(); car.vx = car.vz = car.speed = 0; exitCar(); }
        if (ok && !share.hasRiders(c.uid)) removeCar(c);
        P.g.visible = true;
      }
      if (foot || !(keep && ok)){
        const fx = foot ? foot.x : x, fz = foot ? foot.z : z;
        P.g.visible = true;
        pos.set(fx, groundY(fx, fz, foot ? 4 : undefined), fz); vel.set(0, 0); vy = 0;
        facing = h;
      }
      yaw = h + Math.PI; lastMouse = -10;
      mp.sendStateNow?.();
      audio.playSpawn();
    },
    // pisos caminables temporales (el podio de las carreras)
    addFloor: (cx, cz, hx, hz, ry, topY) => {
      const c = Math.cos(ry), s = Math.sin(ry), ex = Math.abs(c) * hx + Math.abs(s) * hz, ez = Math.abs(s) * hx + Math.abs(c) * hz;
      const b = { obb: true, cx, cz, hx, hz, c, s, x0: cx - ex, z0: cz - ez, x1: cx + ex, z1: cz + ez, topY };
      for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++){ const k = hk(i, j); if (!walkHash.has(k)) walkHash.set(k, []); walkHash.get(k).push(b); }
      return b;
    },
    removeFloor: b => { for (const l of walkHash.values()){ const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } dropStatic(b); },
    // cámara fija de la repetición: fn() => { p, l } (null = volver a la normal)
    setCam: fn => { camOver = fn || null; },
    // durante la repetición no se ve a nadie de verdad (ni vos, ni los demás, ni los autos): pasan a la capa 3, que la cámara no dibuja
    hideActors: on => {
      if (on){
        const put = o => o.traverse(q => { if (!hidLayers.has(q)){ hidLayers.set(q, q.layers.mask); } q.layers.mask = 1 << 3; });
        put(P.g); for (const c of cars) put(c.model.g); mp.visuals?.(put);
      } else { for (const [q, m] of hidLayers) q.layers.mask = m; hidLayers.clear(); }
    },
    // carreras de motos: te caíste y volás de vuelta a la moto, parada en el último aro
    remount: (c, x, z, h) => {
      if (rag.active) endRagdoll();
      if (riding) exitPassenger(true);
      if (flying) exitHeli(true);
      if (driving && cur !== c) exitCar();
      c.chassis.velocity.setZero(); c.chassis.angularVelocity.setZero();
      placeCar(x, Math.max(ROAD_Y + ruralReliefY(x, z), groundY(x, z)), z, h, c);
      c.state.down = false; c.state.fell = false; c.state.flip = 0;
      if (!driving) enterCar(c);
      yaw = h + Math.PI; lastMouse = -10;
      mp.sendStateNow?.();
      audio.playSpawn();
    },
    setTempPaint: (c, hex) => { c.raceColor = hex || null; refreshCarPaint(c); },
    heal: (c, pct) => {
      c.state.hp = Math.min(100, c.state.hp + pct);
      if (c.state.hp > 0 && !c.state.drowned) c.state.broken = false;
      if (c.state.hp >= 100 && c.def.f1 && c.wing){ f1Fix(c); mp.sendStateNow?.(); }
      refreshCarPaint(c);
    },
    respawnCar: (c, x, z, h) => {
      placeCar(x, ROAD_Y + ruralReliefY(x, z), z, h, c);
      f1Fix(c);   // F1: vuelve con los alerones nuevos (como una parada en boxes)
      if (c.state.broken){ c.state.broken = false; c.state.drowned = false; c.state.hp = Math.max(c.state.hp, 35); refreshCarPaint(c); }
      yaw = h + Math.PI; lastMouse = -10;
      mp.sendStateNow?.();
      audio.playSpawn();
    },
    sfx: k => {
      if (k === 'count') audio.playBeep([[0, 520]], .18);
      else if (k === 'go') audio.playBeep([[0, 1040]], .45, .16);
      else if (k === 'cp') audio.playBeep([[0, 880], [.07, 1320]], .12, .1);
      else if (k === 'fin') audio.playBeep([[0, 784], [.12, 988], [.24, 1175], [.36, 1568]], .22, .14);
      else if (k === 'spawn') audio.playSpawn();
      else if (k === 'draft') audio.playBeep([[0, 660], [.07, 990], [.14, 1320]], .16, .13);
      else if (k === 'out') audio.playBeep([[0, 440]], .12, .1);
    },
  },
});

ruanos = createRuanos({
  taller: ctx.ruanosTaller,
  api: {
    toast, rot90: isRot90,
    release: () => { for (const k in keys) keys[k] = false; jumpBuf = 0; share.close(); if (bigOpen) toggleBig(); audio.setHorn(false); if (document.pointerLockElement){ skipPause = true; document.exitPointerLock?.(); } },
    relock: () => { if (GS === 'play') lockMouse(); },
    ok: c => canTaller() && cur === c,
    vehicles: () => [...cars.map(c => ({ uid: c.uid, x: c.state.x, z: c.state.z })), ...mp.remoteVehicles().map(v => ({ uid: v.uid, x: v.pos.x, z: v.pos.z }))],
    place: (c, x, z, h) => { placeCar(x, ROAD_Y + ruralReliefY(x, z), z, h, c); pos.set(car.x, car.y, car.z); camShake = 0; yaw = h + Math.PI; pitch = .26; lastMouse = -10; mp.sendStateNow?.(); },
    colorOf: c => c.paintColor || '#' + new THREE.Color(c.def.color).getHexString(),
    originalOf: c => '#' + new THREE.Color(c.def.color).getHexString(),
    preview: (c, hex) => { if ((c.previewColor || null) === hex) return; c.previewColor = hex; refreshCarPaint(c); },
    paint: (c, hex) => { c.previewColor = null; setCarColor(c, hex); mp.sendStateNow?.(); },
    repair: c => { repairCar(c); mp.sendStateNow?.(); },
    hasCustomTurbo: c => !!c.customTurbo,
    setCustomTurbo: (c, on) => {
      c.customTurbo = on ? { vmax: c.def.vmax * 1.24, k: 1.55 } : null;
      if (on) { c.state.nitro = 1; c.state.nitroLock = false; }
      if (c === cur && nitroRowEl) nitroRowEl.style.display = (c.def.turbo || c.gameTurbo || c.customTurbo) ? '' : 'none';
      mp.sendStateNow?.();
    },
    light: on => { if (!comunaLuz) return; if (on){ comunaLuz.visible = true; comunaLuz.position.set(ruanos.ADENTRO.x - 1, 4.3 + ruralReliefY(ruanos.ADENTRO.x, ruanos.ADENTRO.z), ruanos.ADENTRO.z); comunaLuz.intensity = 26; } else { comunaLuz.position.set(COMUNA_IX, 4.1, COMUNA_IZ); comunaLuz.intensity = 1.1; comunaLuz.visible = isInsideComuna(); } },
    sfx: k => k === 'move' ? audio.playClick(1, .09, 1500) : k === 'pick' ? audio.playClick(2, .05, 2300) : k === 'no' ? audio.playBeep([[0, 170]], .12, .06)
      : k === 'fix' ? audio.playClick(3, .06, 900 + Math.random() * 1600) : k === 'spray' ? audio.playClick(14, .045, 4200) : audio.playSpawn(),
  },
});
creador = createCreador({
  CAR_DEFS, races, calles, off, OFF, MAPROT, mapLabels, streetNames: mapStreetNames,
  api: {
    solid: (x, z) => insideCol(x, z), deep: deepAt, toast,
    release: () => { for (const k in keys) keys[k] = false; jumpBuf = 0; if (bigOpen) toggleBig(); if (document.pointerLockElement){ skipPause = true; document.exitPointerLock?.(); } },
    relock: () => { if (GS === 'play') lockMouse(); },
    goTo: (x, z, h) => { toFootNow(); pos.set(x, groundY(x, z), z); vel.set(0, 0); vy = 0; facing = h; yaw = h + Math.PI; lastMouse = -10; mp.sendStateNow?.(); },
    // al terminar una prueba: de vuelta al mostrador y se abre el creador como estaba
    back: then => setTimeout(() => {
      if (races.racing || juegos?.playing || GS === 'menu') return;
      toFootNow(); pos.set(CREADOR_AT[0], 0, CREADOR_AT[1]); vel.set(0, 0); vy = 0; facing = Math.PI / 2; yaw = -Math.PI / 2; pitch = .26; dist = camDist = 4; mp.sendStateNow?.();
      if (GS === 'play') then();
    }, 2600),
  },
});

pen = createPenales({
  THREE, scene, lam, mp,
  api: {
    groundY: (x, z) => groundY(x, z),
    state: () => ({ pos, onFoot: !driving && !flying && !riding && !rag.active }),
    canAct: () => GS === 'play' && !mp.chatOpen && !paintOpen && !uiOpen() && !vehMenuOpen && !juegos?.playing && !social?.busy,
    player: () => P,
    blocked: f => f === pen?.FIELDS[0] && !!juegos?.isBusy('futbol'),   // la cancha del Rivadavia está ocupada con el fútbol con autos
    // se baja de lo que esté usando (auto, helicóptero, de acompañante)
    toFoot: () => {
      closePaintMenu(false);
      if (rag.active) endRagdoll();
      if (riding) exitPassenger(true);
      if (flying) exitHeli(true);
      if (driving && cur){ cur.chassis.velocity.setZero(); cur.chassis.angularVelocity.setZero(); car.vx = car.vz = car.speed = 0; exitCar(); }
      P.g.visible = true;
    },
    place: (x, z, f, y) => { pos.set(x, y ?? groundY(x, z), z); facing = f; vel.set(0, 0); vy = 0; onGround = true; },
    view: (p, d, y) => { pitch = p; dist = d; yaw = y; lastMouse = -10; },
    sfx: k => {
      if (k === 'kick') audio.playBump(.6, false);
      else if (k === 'save') audio.playBump(.45, false);
      else if (k === 'dive') audio.playJump();
      else if (k === 'post') audio.playBeep([[0, 1900], [.03, 1500]], .25, .12);
      else if (k === 'goal') audio.playBeep([[0, 660], [.1, 880], [.2, 1320]], .3, .15);
      else if (k === 'miss') audio.playBeep([[0, 330], [.15, 247]], .3, .12);
      else if (k === 'fin') audio.playBeep([[0, 784], [.12, 988], [.24, 1175], [.36, 1568]], .22, .14);
      else if (k === 'spawn') audio.playSpawn();
    },
  },
});
for (const f of pen.FIELDS) mapLabels.push([f.cx, f.cz, 'Penales']);

// ---------- minijuegos (mancha, escondidas, derby, fútbol con autos, carrera a pie, rescate) y la plaza social ----------
const placeAt = (x, z, f, y) => { prone = false; proneT = 0; diveAir = false; diveSlideT = 0; proneSprintLock = false; pos.set(x, y ?? groundY(x, z), z); facing = f; vel.set(0, 0); vy = 0; onGround = true; P.g.position.copy(pos); P.g.rotation.y = facing; };
const gameSfx = k => {
  if (k === 'count') audio.playBeep([[0, 520]], .18);
  else if (k === 'go') audio.playBeep([[0, 1040]], .45, .16);
  else if (k === 'cp') audio.playBeep([[0, 880], [.07, 1320]], .12, .1);
  else if (k === 'fin') audio.playBeep([[0, 784], [.12, 988], [.24, 1175], [.36, 1568]], .22, .14);
  else if (k === 'spawn') audio.playSpawn();
  else if (k === 'tag') audio.playBeep([[0, 990], [.08, 660]], .16, .14);
  else if (k === 'goal') audio.playBeep([[0, 660], [.1, 880], [.2, 1320], [.3, 1760]], .3, .16);
  else if (k === 'miss') audio.playBeep([[0, 330], [.15, 247]], .3, .12);
  else if (k === 'kick') audio.playBump(.5, false);
  else if (k === 'bump') audio.playBeep([[0, 180], [.05, 120]], .12, .14);
};
juegos = createJuegos({
  THREE, CANNON, scene, lam, world, matChassis, matGround, mp,
  api: {
    groundY: (x, z) => groundY(x, z),
    state: () => ({ pos, onFoot: !driving && !flying && !riding && !rag.active, driving, flying, heli, car: driving ? cur : null }),
    canAct: () => GS === 'play' && !mp.chatOpen && !paintOpen && !uiOpen() && !vehMenuOpen && !races?.racing && !pen?.playing && !social?.busy,
    otherGame: () => !!(races?.racing || pen?.playing || social?.busy),
    prepare: () => { sitting = false; toFootNow(); },
    place: placeAt,
    takeCar: takeCarAt,
    removeCar: c => { if (!c) return; removeCar(c); mp.sendStateNow?.(); },
    repairCar: c => repairCar(c),
    setTempPaint: (c, hex) => { c.raceColor = hex || null; refreshCarPaint(c); },
    placeCar: (c, x, z, h) => { placeCar(x, Math.max(ROAD_Y + ruralReliefY(x, z), groundY(x, z)), z, h, c); c.state.flip = 0; if (c === cur){ yaw = h + Math.PI; lastMouse = -10; } mp.sendStateNow?.(); },
    setFoot: (mult, lock) => { footMult = mult; footLock = !!lock; },
    setDmg: m => { dmgMult = m; },
    setLock: v => { raceLock = !!v; },
    setTurbo: (c, t) => { c.gameTurbo = t || null; if (t) c.state.nitro = 1; if (c === cur && nitroRowEl) nitroRowEl.style.display = (c.def.turbo || c.gameTurbo || c.customTurbo) ? '' : 'none'; },
    setBoost: (c, v, f, r = 1) => { c.raceBoost = (v > 1 || f > 1 || r > 1) ? { v, f, r, fx: false } : null; },
    setCarFriction: m => { cmCars.friction = .18 * m; cmCars.restitution = m < 1 ? .2 : .32; },   // fútbol: los autos se resbalan entre sí y no se traban pegados
    setPush: m => { pushMult = m; },
    // daño directo (el del paragolpes del derby): no pasa por el multiplicador de los choques
    hurtCar: (c, d) => { if (!c || d <= 0) return; c.state.hp = Math.max(0, c.state.hp - d); if (c.state.hp <= 0) c.state.broken = true; refreshCarPaint(c); camShake = Math.min(1.2, camShake + d / 40); audio.playCrash(Math.min(1.3, .4 + d / 40), true); },
    carDef: k => CAR_DEFS[k],
    remoteCarGroup: id => mp.getPeer(id)?.veh?.g || null,
    // arcos chicos de la cancha del Rivadavia: se sacan (dibujo y choque) mientras se juega el fútbol con autos
    setRivaGoals: on => {
      const rg = scene.userData.rivaGoals; if (!rg) return;
      for (const g of rg.groups) g.visible = on;
      for (const b of rg.cols){ if (!b) continue; b.off = !on; if (!on && statics.has(b)){ world.removeBody(statics.get(b)); statics.delete(b); } }
    },
    startHeli: (x, z, h) => {
      toFootNow(); repairHeli();
      placeHeli(x, Math.max(ROAD_Y + ruralReliefY(x, z), groundY(x, z)), z, h, .35);
      streamStatics(x, z, true, chassis ? chassis.position.x : null, chassis ? chassis.position.z : null);
      flying = true; P.g.visible = false; dist = Math.max(dist, 13.5); yaw = h + Math.PI; lastMouse = -10;
      mp.sendStateNow?.();
    },
    camYaw: () => yaw,
    sfx: gameSfx,
  },
});
for (const d of juegos.DEFS) mapLabels.push([d.spot[0], d.spot[1], d.name]);
const dropStatic = b => { if (statics.has(b)){ world.removeBody(statics.get(b)); statics.delete(b); } };
caceria = createCaceria({
  THREE, scene, lam, mp, audio, camera, canvas, monteFx,
  mapEnv: { THREE, scene, lam, inPoly: ctx.inPoly, distToPolyline: ctx.distToPolyline, BOSQUE, relief: ruralReliefY, groundY: (x, z) => groundY(x, z), libre: monteLibre, hash, walkHash, CELL, hk, dropStatic },
  api: {
    pos, facing: () => facing, camYaw: () => yaw, groundY: (x, z) => groundY(x, z),
    state: () => ({ onFoot: !driving && !flying && !riding && !rag.active }),
    prepare: () => { sitting = false; toFootNow(); inv?.selectFists?.(); },
    place: (x, z, f, y) => { placeAt(x, z, f, y); lastMouse = -10; mp.sendStateNow?.(); },
    setFoot: (m, lock) => { footMult = m; footLock = !!lock; },
    setFootCfg: c => { footCfg = c || null; },
    setHour: h => setRaceHour(h),
    setHideMe: v => { hideMe = !!v; },
    setCamMax: n => { camMax = n ?? null; },
    setSpec: f => { specFn = f || null; },
    myLook: () => encodeLook(P.look),
    isAdmin: () => ADMIN.on,
    vitals: () => ({ speed: vel.length() }),
    key: c => !!keys[c],
    releaseMouse: () => { for (const k in keys) keys[k] = false; if (document.pointerLockElement){ skipPause = true; document.exitPointerLock?.(); } },
    lockMouse: () => { if (GS === 'play') lockMouse(); },
  },
});
mapLabels.push([caceria.CARTEL[0], caceria.CARTEL[1], 'Cacería']);
const toastEl = Object.assign(document.createElement('div'), { id: 'soToast' }); toastEl.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);background:rgba(12,18,26,.88);color:#fff;font-weight:700;padding:8px 16px;border-radius:9px;z-index:41;pointer-events:none;display:none'; document.body.appendChild(toastEl); let toastTo = 0;
social = createSocial({
  THREE, scene, lam, mp, juegos, races, penResults: [],
  api: {
    state: () => ({ pos, onFoot: !driving && !flying && !riding && !rag.active }),
    place: placeAt,
    setFoot: (mult, lock) => { footMult = mult; footLock = !!lock; },
    setSit: v => { sitting = !!v; },
    toFoot: () => { sitting = false; toFootNow(); },
    releaseMouse: () => { if (document.pointerLockElement){ skipPause = true; document.exitPointerLock?.(); } },
    lockMouse: () => { if (GS === 'play') lockMouse(); },
    toast,
    sfx: gameSfx,
  },
});
mapLabels.push([56, -303, 'Mate y truco'], [20, -326, 'Récords']);

// inventario + lanzacohetes optimizado (pool fijo de cohetes, sin lag)
inv = createInventory({
  THREE, CANNON, scene, camera, lam, P,
  api: {
    pos: () => pos,
    pitch: () => pitch,
    groundY,
    insideCol,
    cars: () => cars,
    heli: () => heli,
    remoteMarkers: () => mp.getRemoteMarkers(),
    canUseWeapon: () => !caceria?.playing && GS === 'play' && !driving && !flying && !riding && !rag.active && !bigOpen && !juegos?.playing && !pen?.playing && !social?.busy && !sitting,
    isEmoting: () => !!social?.emoting,
    armoryOpen: () => !!RULES.arm,
    isAdmin: () => !!ADMIN.ok,
    openArmory: () => { setRule('arm', true); toast('🔓 Abriste la armería para toda la sala'); },
    isFirstPerson,
    proneK: () => proneT,
    canOpenModal: () => !caceria?.playing && GS === 'play' && !vehMenuOpen && !paintOpen && !uiOpen() && !mp.chatOpen && !bigOpen && !juegos?.playing && !pen?.playing && !social?.busy,
    onModalOpen: () => { for (const k in keys) keys[k] = false; if (document.pointerLockElement) { skipPause = true; document.exitPointerLock?.(); } },
    onModalClose: () => { if (GS === 'play') lockMouse(); },
    faceToward: (dx, dz) => { facing = Math.atan2(dx, dz); },
    showHud: () => GS === 'play' && !driving && !flying && !riding,
    vitals: () => ({ hp: plHp, st: plSt, tired: stTired, speed: vel.length(), air: !onGround }),
    punchT: () => punchT,
    kick: (up, side) => { pitch = Math.max(-1.35, pitch - up); yaw += side; },
    playShot: (k, v) => audio.playShot(k, v),
    playClick: (n, g, f) => audio.playClick(n, g, f),
    remoteVehicles: () => mp.getRemoteVehicles(),
    sendShot: e => mp.sendShot?.(e),
    punch: o => doPunch(o),
    sendRocket: (x, y, z, vx, vy, vz, g) => mp.sendRocket?.(x, y, z, vx, vy, vz, g),
    playRocket: () => audio.playRocket(),
    emitSmoke,
    explodeAt,
    damageCar: (c, d) => {
      if (!c || d <= 0) return;
      c.state.hp = Math.max(0, c.state.hp - d);
      if (c.state.hp <= 0) c.state.broken = true;
      refreshCarPaint(c);
    },
    damageHeli: (d, ivx, ivy, ivz) => {
      if (!heli.spawned) return;
      heliBody.wakeUp();
      heliBody.velocity.x += ivx; heliBody.velocity.y += ivy; heliBody.velocity.z += ivz;
      heli.hp = Math.max(0, heli.hp - d);
      if (heli.hp <= 0) heli.broken = true;
    },
  },
});

inv.initArmory(addCol, groundY); applyRules();   // armería (arranca cerrada) en el patio de la Comisaría (E agarra un arma, la caja recarga la munición)

// rueda de gestos (G)
emoWheel = createEmoteWheel({ onPick: k => doEmote(k) });

// celular / tablet: joystick, cámara con el dedo y botones (simulan las mismas teclas)
const touch = isTouchDevice() ? createTouch({
  canvas: renderer.domElement,
  look: (dx, dy) => {
    if (GS !== 'play' || vehMenuOpen || paintOpen || uiOpen() || inv?.modalOpen || mp.chatOpen || bigOpen) return;
    const k = .0055 * OPT.sens * (inv?.zoom || 1);
    yaw -= dx * k; lastMouse = performance.now() / 1000;
    pitch = Math.min(1.35, Math.max(-1.35, pitch + dy * k * (OPT.invY ? -1 : 1)));
  },
  zoom: f => { if (GS === 'play') dist = Math.min((flying || (riding && riding.mode === 'heli')) ? 26 : 15, Math.max(.8, dist * f)); },
  pause: openPause,
  toggleFP: () => { if (GS === 'play') dist = dist < 1.35 ? 5.2 : .8; },
  state: () => ({ gs: GS, tow: canTow(), testing: !!races?.testing, driving, flying, riding: !!riding, bike: !!(driving ? cur?.def.bike : riding?.bike), game: !!(juegos?.playing || pen?.playing), pen: !!pen?.playing, social: !!social?.busy, racing: !!races?.racing, connected: !!mp.connected, voiceOn: OPT.voiceOn !== false, talking: voice.isTalking(), map: bigOpen, menu: vehMenuOpen || paintOpen || uiOpen() || !!inv?.modalOpen || !!mp.chatOpen, hasRpg: !!inv?.hasRpg, armed: !!inv?.armed, holding: !!inv?.holding, wheel: !!emoWheel?.isOpen, rag: rag.active, prone, fp: isFirstPerson() }),
}) : null;

// mando: los botones aprietan las mismas teclas; el stick derecho mueve la cámara como el mouse
const gamepad = createGamepad({
  look: (dx, dy) => {
    if (GS !== 'play' || vehMenuOpen || paintOpen || uiOpen() || inv?.modalOpen || mp.chatOpen || bigOpen) return;
    const k = .0055 * OPT.sens * (inv?.zoom || 1);
    yaw -= dx * k; lastMouse = performance.now() / 1000;
    pitch = Math.min(1.35, Math.max(-1.35, pitch + dy * k * (OPT.invY ? -1 : 1)));
  },
  playing: () => GS === 'play',
  optsEl,
  onMenuA: () => { if (GS === 'menu') document.getElementById('mPlay')?.click(); },
  onConnect: () => toast('🎮 Mando conectado: RT acelera, LT frena, stick izquierdo dobla, A salta / freno de mano, B sube y baja'),
});
keybinds = createKeybinds({
  optsEl,
  active: () => GS === 'play' && !mp.chatOpen && !creador?.isOpen,
  onChange: () => { applyOpts(false); refreshOptsUi?.(); },
});

/* =========================================================
   Sombras a demanda: el pase de sombras (redibujar el pueblo desde el sol) era lo más caro de cada cuadro.
   Ahora se rehace solo si se movió el sol / la cámara de sombras o algo que da sombra (vos, autos, helicóptero,
   otros jugadores, muñeco, explosiones); las cosas animadas (banderas, aspas) se refrescan 4 veces por segundo.
   ========================================================= */
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
let shPrev = [], shCur = [], shT = 0;
function shadowTick(dt){
  if (OPT.shadows <= 0 || !sun.castShadow || sun.intensity < 0.06 || isInsideInterior()) return;
  shCur.length = 0;
  const v = shCur;
  v.push(sun.position.x, sun.position.y, sun.position.z);
  const add = o => { v.push(o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w); };
  if (P.g.visible){ add(P.g); v.push(phase, P.g.rotation.y, proneT, punchT < .6 ? punchT : 0, plAnim.airW); }
  for (const c of cars) add(c.model.g);
  if (heli.spawned){ add(HELI.g); v.push(HELI.mainRotor ? HELI.mainRotor.rotation.y : 0); }
  for (const pt of rag.parts) add(pt.mesh);
  if (mp.connected) for (const rm of mp.getRemoteMarkers()) v.push(rm.x, rm.z);
  const sunJumped = v.length !== shPrev.length || Math.abs(v[0] - shPrev[0]) > 0.8 || Math.abs(v[1] - shPrev[1]) > 0.8 || Math.abs(v[2] - shPrev[2]) > 0.8;
  const sunMoved = sunJumped || Math.abs(v[0] - shPrev[0]) > 1e-2 || Math.abs(v[1] - shPrev[1]) > 1e-2 || Math.abs(v[2] - shPrev[2]) > 1e-2;
  let actorsMoved = v.length !== shPrev.length;
  if (!actorsMoved) for (let i = 3; i < v.length; i++) if (Math.abs(v[i] - shPrev[i]) > 1e-3){ actorsMoved = true; break; }
  shT += dt;
  if (sunJumped || (actorsMoved && shT >= .05) || (sunMoved && shT >= .15) || shT > .5){
    renderer.shadowMap.needsUpdate = true; shT = 0;
    const tmp = shPrev; shPrev = shCur; shCur = tmp;
  }
}

const clock = new THREE.Clock();
// Neblina + culling dinámico de chunks del Monte de Eucaliptus: adentro del bosque la vista se acorta (bruma verdosa de día,
// neblina oscura cerrada de noche) y solo se dibujan / proyectan sombras los chunks dentro del rango visible (ahorra 5x-15x GPU!)
// (la bruma, el telón de bosque y las apariciones están en monte_fx.js)
let monteCullT = 99;
const MONTE_CHUNK_GROUPS = [
  { list: eucTrunks.meshes || [], maxD: 9999, sh: true },
  { list: eucCrowns.meshes || [], maxD: 9999, sh: true, shScale: 0.85 },
  { list: eucLogs.meshes || [],   maxD: 120,  sh: false },
  { list: cacti.meshes || [],     maxD: 110,  sh: false },
  { list: tunaCacti.meshes || [], maxD: 110,  sh: false },
  { list: tallGrass.meshes || [], maxD: 75,   sh: false },
  ...(ctx.monteMaleza ? ctx.monteMaleza.groups : []),
  ...(ctx.monteHuellas || []),
];
function cullMonteChunks(dt){
  if ((monteCullT += dt) < .1) return;
  monteCullT = 0;
  const cx = camera.position.x, cz = camera.position.z;
  const px = GS === 'play' ? pos.x : cx, pz = GS === 'play' ? pos.z : cz;
  const fogFar = scene.fog ? scene.fog.far : OPT.view;
  const shOn = OPT.shadows > 0 && (!ctx.dayNight || ctx.dayNight.state.nightFactor < .88);
  const sxT = sun.target.position.x, szT = sun.target.position.z, shLim = (sun.shadow?.camera?.right || 52) * 1.45;
  for (const grp of MONTE_CHUNK_GROUPS){
    const lim = Math.min(fogFar + 22, grp.maxD);
    const gShLim = shLim * (grp.shScale || 1);
    for (const m of grp.list){
      const bs = m.boundingSphere;
      if (!bs) continue;
      const dx = bs.center.x - cx, dz = bs.center.z - cz;
      const rLim = lim + bs.radius;
      const vis = (dx * dx + dz * dz) <= rLim * rLim;
      m.visible = vis;
      if (grp.sh){
        if (!vis || !shOn) m.castShadow = false;
        else {
          const sx = bs.center.x - sxT, sz = bs.center.z - szT, sLim = gShLim + bs.radius;
          m.castShadow = (sx * sx + sz * sz) <= sLim * sLim;
        }
      }
    }
  }
}
let hailToastT = 0;
function loop(){
  const dt = Math.min(clock.getDelta(), .05);
  if (GS !== 'pause') lod.update(dt);
  const t = clock.elapsedTime;
  if (GS === 'play'){
    iglesiaInt.setActive(isInsideChurch());
    update(dt);
    if (ctx.dayNight) {
      ctx.dayNight.update(dt, pos.x, pos.z);
      monteNet.tick();
      llorona.update(dt, pos, ctx.dayNight.state.hour);
      monteFx.state.llorona = llorona.state.on;
      pomberito.update(dt, pos, camera.position, yaw, ctx.dayNight.state.nightFactor, ctx.dayNight.state.hour, llorona.state.on);
      for (const o of audio.monteTomar()) monteNet.send('sp', o);
      monteFx.update(dt, camera.position, pos, yaw, ctx.dayNight.state.nightFactor, OPT.view);
      cullMonteChunks(dt);
      if (ctx.weather) {
        if (hailToastT > 0) hailToastT -= dt;
        ctx.weather.update(dt, camera.position, pos, {
          inside: isInsideInterior(),
          inVehicle: !!(driving || flying || riding),
          protected: !!(ADMIN.on && ADMIN.noclip) || rag.active || !!gameTag(),
          monteK: monteFx.state.k,
          viewDist: OPT.view,
          groundY,
          onThunder: close => audio.playThunder(close),
          onLightningHit: (dx, dz) => {
            camShake = Math.max(camShake, 1.15);
            inv?.flashDamage(1.4);
            audio.playThunder(true);
            hurtPlayer(35, dx, dz);
            if (!rag.active) triggerRagdoll(dx * 5, 4.4, dz * 5, 6.5);
            toast('⚡ ¡Te cayó un rayo!');
          },
          onHailHit: () => {
            camShake = Math.max(camShake, 0.25);
            inv?.flashDamage(0.45);
            audio.playHailHit();
            hurtPlayer(7);
            if (hailToastT <= 0) { hailToastT = 8; toast('🧊 ¡Te golpeó el granizo!'); }
          },
        });
      }
      const lf = ctx.dayNight.state.lampFactor ?? ctx.dayNight.state.nightFactor;
      carHeadlight.intensity = (!car || car.broken) ? 0 : lf * 42;
      HELI.light.intensity = (!heli.spawned || heli.broken) ? 0 : lf * 75;
    }
    for (const a of anims) a(t, dt);
    realism?.update(dt);
    lod.cullFar(dt); shadowTick(dt); renderer.render(scene, camera);
    drawMini(dt);
    if (bigOpen) drawBig();
  } else if (GS === 'menu'){
    llorona.hide(); pomberito.hide();
    if (monteFx.state.k > 0){ monteFx.hide(); scene.fog.near = Math.min(250, OPT.view * .15); scene.fog.far = OPT.view; }
    cineFrame(dt);
    if (ctx.dayNight) {
      ctx.dayNight.update(dt, camera.position.x, camera.position.z);
      cullMonteChunks(dt);
      if (ctx.weather) ctx.weather.update(dt, camera.position, camera.position, { menu: true, monteK: 0, viewDist: OPT.view, groundY });
      const lf = ctx.dayNight.state.lampFactor ?? ctx.dayNight.state.nightFactor;
      carHeadlight.intensity = (!car || car.broken) ? 0 : lf * 42;
      HELI.light.intensity = (!heli.spawned || heli.broken) ? 0 : lf * 75;
    }
    for (const a of anims) a(t, dt);
    realism?.update(dt);
    lod.cullFar(dt); shadowTick(dt); renderer.render(scene, camera);
  } else if (pauseDirty){   // pausa: el mundo queda quieto; se redibuja solo si cambia algo (opciones, tamaño de ventana)
    lod.cullFar(1); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); pauseDirty = false;
  }
  touch?.update();
  gamepad?.update(dt);
  DBG.frame();
  requestAnimationFrame(loop);
}
{ // el piso grande, los personajes y los vehículos no entran: se mueven o hacen de horizonte
  const skip = new Set(); for (const r of [P.g, HELI.g, ctx.ground, ctx.dayNight?.skyGroup, ctx.weather?.group, ...cars.map(c => c.model.g)]) r?.traverse(o => skip.add(o));
  lod.addFar(skip);
  // Liberar listas temporales de InstancedMesh ya construidos (ahorra decenas de MB de heap JS)
  for (const inst of [walls, roofs, trims, darks, trunks, crowns, poles, sleepers, balls, ledHeads, palmTrunks, palmCrowns, bikeWheels, eucTrunks, eucCrowns, eucLogs, tallGrass, cacti, tunaCacti, pineCrowns]) {
    if (inst?.list) inst.list.length = 0;
  }
}
showMenu('menu');
loop();
window.__game = { pos, get car(){ return car; }, damageCar, repairCar, enterCar, get cur(){ return cur; }, get chassis(){ return chassis; }, get vehicle(){ return vehicle; }, cars, SHELL_BAYS, getOrSpawnCar, clearAllVehicles, setCurrent, placeCar, CAR_DEFS, heli, placeHeli, despawnHeli, heliBody, repairHeli, openVehMenu, audio, mp, races, get pen(){ return pen; }, get juegos(){ return juegos; }, get caceria(){ return caceria; }, get social(){ return social; }, get inv(){ return inv; }, weather: ctx.weather, insideCol, groundY, mapRoads, mapLabels, streetAt, pointOnRoad, TUNE, segs, houses: walls.total ?? walls.list.length, trees: trunks.total ?? trunks.list.length, view: (p, d, y) => { pitch = p; dist = d; yaw = y; } };
}
