// Carreras (SOLO en modo online): círculo brillante en el piso → HUD de la carrera (recorrido, tiempos, LISTO y color)
// → largada en grilla → aros de control por las calles con flecha al próximo, meta a cuadros, R 3 s para volver al último aro.
// Se sincroniza por los eventos del multijugador (mp.sendRace / onRace): cada uno corre su auto y avisa aros, llegada y abandono.
import { ruralReliefY } from '../world/terrain.js';

// ---------- ajustes de las carreras (tocar acá para cambiar cómo se sienten) ----------
const CUENTA_S = 3;               // segundos de la cuenta regresiva de la largada
const LARGADA_MARGEN_MS = 450;    // margen para que el aviso de largada les llegue a todos antes de que arranque la cuenta
const FUERA_DEL_AUTO_S = 5;       // segundos para volver a subir al auto antes de quedar descalificado
// rebufo (como en las carreras del GTA Online): ir pegado atrás de otro auto, en su estela, carga un impulso
const REBUFO_DIST = 16;           // metros detrás del otro auto en los que hay estela
const REBUFO_ANCHO = 2.4;         // metros a cada lado del eje del otro auto
const REBUFO_VEL_MIN = 11;        // velocidad mínima para cargarlo (m/s; 11 ≈ 40 km/h)
const REBUFO_CARGA_S = 1.6;       // segundos en la estela para que se active
const REBUFO_DURACION_S = 3;      // cuánto dura el impulso una vez activo
const REBUFO_VMAX = 1.14;         // velocidad máxima ×1,14 mientras dura
const REBUFO_EMPUJE = 1.45;       // fuerza del motor ×1,45 mientras dura
// ayuda al último: el que va último (de los que siguen corriendo) va un poquito más rápido
const ULTIMO_VMAX = 1.05;         // velocidad máxima ×1,05
const ULTIMO_EMPUJE = 1.12;       // fuerza del motor ×1,12

const G = 39, S = 2.5;
const node = (i, j) => [(i * G - 195) * S, (j * G - 253) * S];
const ROAD_W = { dirt: 9, gravel: 9, paved: 9, dAve: 17, gAve: 17, pAve: 17, main: 18 };
const DIVIDED = new Set(['dAve', 'gAve', 'pAve', 'main']);
const RACE_COLORS = [
  ['Rojo', '#d62828'], ['Azul', '#1d63dc'], ['Amarillo', '#f2c40f'], ['Verde', '#2e9a55'],
  ['Naranja', '#f76b1c'], ['Violeta', '#7c3aed'], ['Blanco', '#f2f4f7'], ['Negro', '#181a1e'],
  ['Celeste', '#38bdf8'], ['Rosa', '#ec4899'], ['Marrón', '#7a4a24'], ['Gris', '#8a94a0'],
];
// Recorridos de punta a punta: lista de puntos por donde pasa la calle ([x, z] del mundo; n(i, j) = esquina de la grilla).
// El primero es la largada (la grilla se arma detrás) y el último la meta. Los tramos sobre la grilla toman el ancho real de la
// calle (en bulevares y en la avenida se corre por el carril derecho); los demás (Bv. Ferrocarril, cruces de vías, Acceso) van por el medio.
const n = (i, j) => node(i, j);
const RACE_DEFS = [
  { id: 'supra', car: 'supra', name: 'Del Poli al Acceso', laps: 1, color: '#e0302a',
    sub: 'Sale del Polideportivo, cruza las vías por el Bv. Ferrocarril, zigzaguea por el centro (Catamarca, Mendoza, Jujuy, Entre Ríos, Monguillot, Bolívar) y termina con la recta del Acceso hasta el portal',
    route: [[-292.5, 330], [-292.5, 162.3], [-285, 165], [-194, 196], [-109, 224], [-100, 224], [-97, 221], [-86, 192], [-81, 177], [-80, 173], [-78, 167], [-72, 147.5],
      n(7, 8), n(7, 5), n(6, 5), n(6, 2), n(7, 2), n(7, 1), n(5, 1), n(5, 0),
      [-0.31, -637], [-2.3, -1133], [-1.2, -1153.7], [0.8, -1162.6], [3.9, -1172.5], [36.3, -1243.1], [47.8, -1272.7], [51, -1290.6], [52.7, -1308.4], [53.2, -1327.2], [49.6, -2600]] },
  { id: 'r12', car: 'r12', name: 'De la Estación a la Shell', laps: 1, color: '#4db8e8',
    sub: 'Larga por el Bv. Ferrocarril frente a la Estación, sube por el Bv. Independencia, cruza por San Luis, pasa por la Plaza y la Iglesia por Córdoba, sigue por Bolívar y Buenos Aires y llega por Iriondo hasta la Shell',
    route: [[-230, 31], [-283, 13], [-292.5, 9.8], n(2, 4), n(4, 4), n(4, 1), n(1, 1), n(1, 0), [-25, -632.5]] },
  { id: 'ranger', car: 'ranger', name: 'Rally del Este', laps: 1, color: '#d9902b',
    sub: 'Tierra y ripio: baja por la Av. 9 de Julio, zigzaguea por Monguillot, San Juan, Bv. Lavalle, Bv. Constitución y Jujuy, vuelve a la 9 de Julio y termina en Catamarca frente al Club Rivadavia',
    route: [[487.5, -590], n(10, 2), n(9, 2), n(9, 3), n(8, 3), n(8, 5), n(10, 5), n(10, 7), n(9, 7), n(9, 8), [146, 147.5]] },
  { id: 'kangoo', car: 'kangoo', name: 'La Vuelta de la Kangoo', laps: 1, color: '#f2c40f',
    sub: 'Con la Kangoo de la Comuna por el centro: esquinas seguidas, cruza tres veces la avenida; frená bien antes de doblar',
    route: [n(3, 1), n(6, 1), n(6, 5), n(3, 5), n(3, 2), n(7, 2), n(7, 6)] },
  { id: 'norte', car: 'supra', name: 'Picada del Poli', laps: 1, color: '#9b5de5',
    sub: 'Con la Supra por el norte: asfalto al principio, el bulevar al lado del Polideportivo y después tierra y ripio por las afueras (ojo que la cola se va)',
    route: [n(1, 9), n(4, 9), n(4, 11), n(8, 11), n(8, 13), n(3, 13), n(3, 10)] },
  { id: 'plaza', car: 'r12', name: 'Vueltas a la Plaza', laps: 3, color: '#2ec4b6',
    sub: 'Circuito cerrado de 3 vueltas alrededor de las cuatro plazas del centro con el Renault 12: cruza la Av. Centenario dos veces por vuelta',
    route: [n(4, 2), n(6, 2), n(6, 4), n(4, 4), n(4, 2)] },
];

export function createRaces(env) {
  const { THREE, scene, mp, segs, CAR_DEFS, off, OFF, OSC, MAPROT, api } = env;

  // ---------- geometría de cada carrera ----------
  const segType = (axis, v, t) => { const s = segs.find(s => s.axis === axis && Math.abs(s.v - v) < .1 && t >= s.s0 - 1 && t <= s.s1 + 1); return s ? s.type : 'paved'; };
  const right = (dx, dz) => [-dz, dx];   // a la derecha de la dirección de marcha (se maneja por la derecha)
  const onLine = v => Math.abs(v / G - Math.round(v / G)) < .02;
  function legInfo(p0, p1){
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), dx = (p1[0] - p0[0]) / L, dz = (p1[1] - p0[1]) / L;
    const a0 = p0[0] / S + 195, b0 = p0[1] / S + 253, a1 = p1[0] / S + 195, b1 = p1[1] / S + 253;
    let type = null;
    if (Math.abs(dx) < 1e-3 && onLine(a0)) type = segType('A', Math.round(a0 / G) * G, (b0 + b1) / 2);
    else if (Math.abs(dz) < 1e-3 && onLine(b0)) type = segType('B', Math.round(b0 / G) * G, (a0 + a1) / 2);
    const div = DIVIDED.has(type);
    const hw = (ROAD_W[type] || 9) / 2;
    // los aros van al medio de la calle y la cruzan entera (en avenidas y bulevares toman los dos carriles)
    return { dx, dz, L, type, div, hw, off: 0, laneOff: div ? 5 : 0, lane: div ? 6.6 : hw * 2 - 1.6, R: div ? hw - .3 : 4.4 };
  }
  function build(def){
    const W = def.route, E = [];
    for (let k = 0; k < W.length - 1; k++) E.push(legInfo(W[k], W[k + 1]));
    // polilínea corrida al carril y esquinas (giros de más de ~20°)
    const P = W.map((w, k) => {
      const ei = E[k - 1], eo = E[k];
      if (!ei){ const [rx, rz] = right(eo.dx, eo.dz); return { p: [w[0] + rx * eo.off, w[1] + rz * eo.off], d: [eo.dx, eo.dz], R: eo.R }; }
      if (!eo){ const [rx, rz] = right(ei.dx, ei.dz); return { p: [w[0] + rx * ei.off, w[1] + rz * ei.off], d: [ei.dx, ei.dz], R: ei.R }; }
      const turn = Math.acos(Math.max(-1, Math.min(1, ei.dx * eo.dx + ei.dz * eo.dz)));
      const [r1x, r1z] = right(ei.dx, ei.dz), [r2x, r2z] = right(eo.dx, eo.dz);
      const sx = ei.dx + eo.dx, sz = ei.dz + eo.dz, sl = Math.hypot(sx, sz) || 1;
      if (turn < .35) return { p: [w[0] + r1x * ei.off, w[1] + r1z * ei.off], d: [sx / sl, sz / sl], R: Math.min(ei.R, eo.R) };
      return { p: [w[0] + r1x * ei.off + r2x * eo.off, w[1] + r1z * ei.off + r2z * eo.off], d: [sx / sl, sz / sl], R: Math.max(ei.R, eo.R) + .4, corner: true };
    });
    // aros: en cada esquina y, entre esquinas, repartidos parejo cada 100 m como mucho (en la grilla caen en las bocacalles)
    let cps = [];
    let k0 = 0;
    for (let k = 1; k < P.length; k++){
      if (!P[k].corner && k < P.length - 1) continue;
      const pts = P.slice(k0, k + 1).map(q => q.p), cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const len = cum[cum.length - 1], nn = Math.max(1, Math.ceil(len / 100 - .03));
      for (let q = 1; q < nn; q++){
        const s = len * q / nn; let i = 1; while (cum[i] < s) i++;
        const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), a = pts[i - 1], b = pts[i], dl = cum[i] - cum[i - 1];
        cps.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d: [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl], R: Math.min(P[k0].R, P[k].R), lo: E[k - 1].laneOff, lap: 0 });
      }
      const prev = cps[cps.length - 1];
      if (prev && k < P.length - 1 && Math.hypot(prev.p[0] - P[k].p[0], prev.p[1] - P[k].p[1]) < 25) continue;   // curvas seguidas: un solo aro
      cps.push({ ...P[k], lap: 0 });
      k0 = k;
    }
    // vueltas: el recorrido es cerrado (termina donde larga) y los aros se repiten una vez por vuelta
    if (def.laps > 1){ const one = cps; cps = []; for (let l = 0; l < def.laps; l++) for (const q of one) cps.push({ ...q, lap: l, finish: false }); }
    const last = cps[cps.length - 1]; last.finish = true; last.R = Math.max(last.R, 4.4);
    // flechas: en cada esquina donde se dobla, una fila de carteles del otro lado del cruce (en la calle que sigue derecho)
    // apuntando hacia donde hay que doblar
    const chevrons = [];
    for (let k = 1; k < W.length - 1; k++){
      const ei = E[k - 1], eo = E[k], turn = Math.acos(Math.max(-1, Math.min(1, ei.dx * eo.dx + ei.dz * eo.dz)));
      if (turn < 1) continue;
      const [rx, rz] = right(ei.dx, ei.dz), side = Math.sign(eo.dx * rx + eo.dz * rz);   // +1 dobla a la derecha
      const ahead = eo.hw + 2.5, cx = W[k][0] + ei.dx * ahead, cz = W[k][1] + ei.dz * ahead;
      const lats = []; for (let l = -ei.hw + 1.1; l <= ei.hw - 1.1 + 1e-6; l += 2.3) lats.push(l);
      chevrons.push({ x: cx, z: cz, rx, rz, lats, face: Math.atan2(-ei.dx, -ei.dz), side });
    }
    // grilla de largada detrás de la línea: dos por fila (en calles angostas lado a lado; en bulevares uno por carril), filas amplias para evitar choques al spawnear
    const e0 = E[0], start = P[0].p;
    const perRow = 2, gap = Math.min(3.8, e0.lane / 2), [rx, rz] = right(e0.dx, e0.dz);
    const slot = q => { const row = Math.floor(q / perRow), col = q % perRow, lat = e0.div ? (col ? -e0.laneOff : e0.laneOff) : (col - (perRow - 1) / 2) * gap, back = 7 + row * 7.4;   // 12 autos en 6 filas: entran antes del círculo
      return { x: start[0] - e0.dx * back + rx * lat, z: start[1] - e0.dz * back + rz * lat, h: Math.atan2(e0.dx, e0.dz), row }; };
    const circle = [start[0] - e0.dx * 52 + rx * e0.laneOff, start[1] - e0.dz * 52 + rz * e0.laneOff];   // atrás de la grilla (en el carril derecho si hay cantero)
    let len = 0; for (const e of E) len += e.L;
    return { ...def, E, start, cps, slot, circle, chevrons, len, path: P.map(q => q.p), h0: Math.atan2(e0.dx, e0.dz) };
  }
  const RACES = RACE_DEFS.map(build);

  // ---------- estilos y DOM ----------
  const css = document.createElement('style');
  css.textContent = `
  #raceLobby{position:fixed;right:14px;top:228px;display:none;gap:12px;background:rgba(12,18,26,.86);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px;color:#fff;z-index:30;font-size:13px;box-shadow:0 8px 30px rgba(0,0,0,.45);backdrop-filter:blur(4px)}
  #raceLobby canvas{width:250px;height:250px;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:#2c3a22;flex:none}
  #raceLobby .rl-col{width:290px;display:flex;flex-direction:column;gap:8px}
  #raceLobby h3{margin:0;font-size:17px;letter-spacing:.3px}
  #raceLobby .rl-sub{opacity:.75;font-size:11.5px;line-height:1.35}
  #raceLobby .rl-tag{display:inline-block;background:#f2c21b;color:#141b24;border-radius:5px;padding:1px 7px;font-weight:700;font-size:11px;margin-right:5px}
  #raceLobby .rl-box{background:rgba(255,255,255,.07);border-radius:8px;padding:7px 9px}
  #raceLobby .rl-box b.t{display:block;font-size:11px;opacity:.7;letter-spacing:.6px;margin-bottom:3px}
  #raceLobby table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
  #raceLobby td{padding:1.5px 2px}#raceLobby td:last-child{text-align:right}
  #raceLobby .rl-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:-1px;border:1px solid rgba(255,255,255,.6)}
  #raceLobby .rl-btn{border:0;border-radius:8px;padding:10px;font-weight:800;font-size:15px;cursor:pointer;background:#3fd16a;color:#0d2414;letter-spacing:.5px}
  #raceLobby .rl-btn:hover{filter:brightness(1.1)}#raceLobby .rl-btn.gray{background:#5b6570;color:#fff}
  #raceLobby .rl-sws{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
  #raceLobby .rl-sw{height:26px;border-radius:6px;border:2px solid rgba(255,255,255,.35);cursor:pointer;position:relative}
  #raceLobby .rl-sw.sel{border-color:#fff;box-shadow:0 0 0 2px #f2c21b}
  #raceLobby .rl-sw.taken{opacity:.25;cursor:not-allowed}
  #raceLobby .rl-hint{font-size:10.5px;opacity:.6}
  #raceHud{position:fixed;left:50%;top:52px;transform:translateX(-50%);display:none;gap:10px;z-index:20;pointer-events:none}
  #raceHud > div{background:rgba(12,18,26,.78);color:#fff;border-radius:9px;padding:6px 13px;text-align:center;min-width:78px}
  #raceHud small{display:block;font-size:10px;opacity:.7;letter-spacing:.7px}
  #raceHud b{font-size:20px;font-variant-numeric:tabular-nums}
  #raceBig{position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);font-size:96px;font-weight:900;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.7),0 0 3px #000;z-index:31;pointer-events:none;display:none}
  #raceWarn{position:fixed;left:50%;top:150px;transform:translateX(-50%);background:rgba(190,30,30,.9);color:#fff;font-weight:700;padding:8px 18px;border-radius:9px;z-index:31;pointer-events:none;display:none;font-size:15px;text-align:center}
  #raceWarn i{display:block;height:6px;margin-top:6px;background:rgba(255,255,255,.25);border-radius:3px;overflow:hidden}#raceWarn i u{display:block;height:100%;width:0;background:#fff}
  #raceRes{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;background:rgba(12,18,26,.9);color:#fff;border-radius:12px;padding:16px 22px;z-index:32;min-width:300px;pointer-events:none;border:1px solid rgba(255,255,255,.2)}
  #raceRes h3{margin:0 0 8px;font-size:19px}#raceRes table{width:100%;font-variant-numeric:tabular-nums;font-size:15px}#raceRes td:last-child{text-align:right}
  #raceDraft{position:fixed;left:50%;top:112px;transform:translateX(-50%);display:none;z-index:20;pointer-events:none;background:rgba(12,18,26,.78);color:#fff;border-radius:9px;padding:5px 14px;text-align:center;font-weight:800;letter-spacing:.6px;min-width:160px;font-size:13px}
  #raceDraft i{display:block;height:5px;margin-top:4px;background:rgba(255,255,255,.2);border-radius:3px;overflow:hidden}#raceDraft i u{display:block;height:100%;background:#5ec8ff}
  #raceDraft.on{background:rgba(255,128,20,.93);font-size:21px;animation:rdPulse .3s infinite alternate}#raceDraft.on i u{background:#fff}
  #raceDraft small{display:block;font-size:11px;font-weight:700;opacity:.85;margin-top:2px}
  @keyframes rdPulse{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.07)}}
  #raceOut{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);display:none;z-index:31;pointer-events:none;text-align:center;color:#fff;background:rgba(150,20,20,.88);border-radius:14px;padding:12px 26px;box-shadow:0 8px 30px rgba(0,0,0,.45)}
  #raceOut b{display:block;font-size:64px;line-height:1.05;font-variant-numeric:tabular-nums}#raceOut span{font-size:15px;font-weight:700}
  body.nohud #raceHud,body.nohud #raceLobby,body.nohud #raceDraft{display:none !important}
  body.racing #hud{display:none !important}`;
  document.head.appendChild(css);
  const el = (id, html = '') => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
  const lobbyEl = el('raceLobby', `<canvas width="500" height="500"></canvas><div class="rl-col"></div>`);
  const lobCv = lobbyEl.querySelector('canvas'), lobCol = lobbyEl.querySelector('.rl-col');
  const hudEl = el('raceHud', `<div><small>TIEMPO</small><b id="rhT">0:00.00</b></div><div><small>VUELTA</small><b id="rhL">1/2</b></div><div><small>CONTROL</small><b id="rhC">0/0</b></div><div><small>POSICIÓN</small><b id="rhP">1/1</b></div>`);
  const bigEl = el('raceBig'), warnEl = el('raceWarn'), resEl = el('raceRes'), draftEl = el('raceDraft'), outEl = el('raceOut');
  let draftKey = '';
  const $ = id => document.getElementById(id);

  // ---------- 3D: círculos de inscripción ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
  function labelSprite(txt, col){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill();
    x.strokeStyle = col; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 40px system-ui, Segoe UI, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(5.2, 1.3, 1); return sp;
  }
  const CIRCLE_R = 5.4;
  function setupCircle(r){
    const g = new THREE.Group(); g.position.set(r.circle[0], .11 + ruralReliefY(r.circle[0], r.circle[1]), r.circle[1]);
    const col = new THREE.Color(r.color);
    const ringM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const ring = new THREE.Mesh(new THREE.RingGeometry(CIRCLE_R - .35, CIRCLE_R, 48).rotateX(-Math.PI / 2), ringM);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(CIRCLE_R - .35, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false }));
    const colM = new THREE.MeshBasicMaterial({ color: col, map: glowTex, transparent: true, opacity: .45, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(CIRCLE_R, CIRCLE_R, 3.2, 40, 1, true), colM); column.position.y = 1.6;
    const lab = labelSprite(`🏁 ${CAR_DEFS[r.car].name.replace('Toyota ', '').replace('Ford ', '')}`, r.color); lab.position.y = 4.6;
    g.add(ring, disc, column, lab); g.visible = false; scene.add(g);
    r.circleG = g; r.ringM = ringM; r.colM = colM;
  }
  for (const r of RACES) setupCircle(r);

  // ---------- 3D: aros, meta a cuadros y flecha ----------
  const checker = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d');
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++){ x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ringPool = [];
  // aros en medio círculo que salen del piso (arco de radio R, centro a nivel de la calle); geometrías por radio, cacheadas
  const geoCache = new Map();
  const ringGeos = R => { const k = R.toFixed(2); let g = geoCache.get(k);
    if (!g){ g = { arc: new THREE.TorusGeometry(R, .17, 10, 64, Math.PI), fin: new THREE.TorusGeometry(R, .42, 12, 64, Math.PI), fill: new THREE.CircleGeometry(R, 48, 0, Math.PI) }; geoCache.set(k, g); }
    return g; };
  function makeRing(){
    const m = new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: .55, depthWrite: false });
    const mesh = new THREE.Mesh(ringGeos(4.4).arc, m);
    const fill = new THREE.Mesh(ringGeos(4.4).fill, new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide }));
    const g = new THREE.Group(); g.add(mesh, fill); g.visible = false; scene.add(g);
    return { g, mesh, fill, m };
  }
  for (let i = 0; i < 3; i++) ringPool.push(makeRing());
  const finM = new THREE.MeshBasicMaterial({ map: checker, transparent: true, opacity: .95, depthWrite: false });
  const arrow = new THREE.Group();
  { const m = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .92, depthTest: false });
    const head = new THREE.Mesh(new THREE.ConeGeometry(.42, .8, 4).rotateX(Math.PI / 2), m); head.position.z = .55; head.scale.y = .35;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.24, .1, .8), m); tail.position.z = -.1;
    arrow.add(head, tail); arrow.renderOrder = 20; head.renderOrder = tail.renderOrder = 20; arrow.visible = false; scene.add(arrow); }
  // carteles de flecha (amarillo con chevrones negros) en la calle que sigue derecho, apuntando hacia donde hay que doblar
  const chevTex = dir => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#f2c21b'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#111'; x.lineWidth = 7; x.strokeRect(4, 4, 120, 120);
    x.fillStyle = '#111';
    for (const o of [-26, 14]){ x.beginPath(); const a = 64 + o * dir;
      x.moveTo(a - 16 * dir, 22); x.lineTo(a + 18 * dir, 64); x.lineTo(a - 16 * dir, 106); x.lineTo(a - 34 * dir, 106); x.lineTo(a, 64); x.lineTo(a - 34 * dir, 22); x.closePath(); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const chevMat = { 1: new THREE.MeshBasicMaterial({ map: chevTex(1), side: THREE.DoubleSide }), [-1]: new THREE.MeshBasicMaterial({ map: chevTex(-1), side: THREE.DoubleSide }) };
  const chevGeo = new THREE.PlaneGeometry(1.5, 1.1), postGeo = new THREE.BoxGeometry(.08, 1, .08), postMat = new THREE.MeshBasicMaterial({ color: 0x3b4046 });
  function setupChev(r){
    const g = new THREE.Group(); g.visible = false; scene.add(g); r.chevG = g;
    for (const c of r.chevrons) for (const l of c.lats){
      const bx = c.x + c.rx * l, bz = c.z + c.rz * l;
      const b = new THREE.Group(); b.position.set(bx, ruralReliefY(bx, bz), bz); b.rotation.y = c.face;
      const pl = new THREE.Mesh(chevGeo, chevMat[c.side]); pl.position.y = 1.35;
      const po = new THREE.Mesh(postGeo, postMat); po.position.y = .5;
      b.add(pl, po); g.add(b);
    }
  }
  for (const r of RACES) setupChev(r);
  function showRing(slot, cp, kind){
    const r = ringPool[slot]; if (!cp){ r.g.visible = false; return; }
    const G2 = ringGeos(cp.R);
    r.g.visible = true; r.g.position.set(cp.p[0], .02 + ruralReliefY(cp.p[0], cp.p[1]), cp.p[1]); r.g.rotation.y = Math.atan2(cp.d[0], cp.d[1]);
    r.fill.geometry = G2.fill;
    if (cp.finish){ r.mesh.geometry = G2.fin; r.mesh.material = finM; r.fill.material.color.set(0xffffff); }
    else { r.mesh.geometry = G2.arc; r.mesh.material = r.m; r.m.color.set(kind === 'next' ? 0x5ec8ff : 0xbfe8ff); r.fill.material.color.set(0x5ec8ff); }
    r.m.opacity = kind === 'next' ? .7 : .3; r.fill.material.opacity = kind === 'next' ? .1 : .03;
    r.kind = kind;
  }

  // ---------- estado ----------
  const fmt = ms => { if (ms == null || !isFinite(ms)) return '--:--.--'; const t = Math.max(0, ms) / 1000, m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };
  const BEST = (() => { try { return JSON.parse(localStorage.getItem('peyrano-race-best-v2') || '{}'); } catch (e) { return {}; } })();
  const saveBest = () => { try { localStorage.setItem('peyrano-race-best-v2', JSON.stringify(BEST)); } catch (e) {} };
  const roomTimes = {};   // raceId -> Map(nombre -> mejor tiempo) de los que están o estuvieron en la sala
  const lobbies = {};     // raceId -> Map(peerId -> { ready, color, name, best, t })
  for (const r of RACES){ roomTimes[r.id] = new Map(); lobbies[r.id] = new Map(); }

  // ---------- carreras armadas por los jugadores (en el mapa grande: K) ----------
  // cada jugador puede publicar una; le llega a toda la sala y aparece con su círculo como las demás
  function removeRace(id){
    const i = RACES.findIndex(q => q.id === id); if (i < 0) return;
    const r = RACES[i]; if (race && race.r === r) return false;
    scene.remove(r.circleG); scene.remove(r.chevG); RACES.splice(i, 1);
    if (inCircle === r){ inCircle = null; lobbyStage = 'idle'; }
    return true;
  }
  function addRace(def){
    if (RACES.some(q => q.id === def.id)){ if (removeRace(def.id) === false) return null; }
    const r = build(def);
    RACES.push(r); setupCircle(r); setupChev(r);
    if (!roomTimes[r.id]) roomTimes[r.id] = new Map();
    if (!lobbies[r.id]) lobbies[r.id] = new Map();
    return r;
  }
  function cleanDef(d){
    if (!d || typeof d.id !== 'string' || !/^c[-\w]{1,30}$/.test(d.id) || !CAR_DEFS[d.car] || !Array.isArray(d.route)) return null;
    const route = d.route.filter(p => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) < 3000 && Math.abs(p[1]) < 3000).slice(0, 40).map(p => [+p[0], +p[1]]);
    if (route.length < 2) return null;
    return { id: d.id, car: d.car, name: String(d.name || 'Carrera').slice(0, 40), laps: Math.max(1, Math.min(3, d.laps | 0)), color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : '#2ec4b6', sub: String(d.sub || '').slice(0, 160), route, custom: true };
  }
  const ED_CARS = ['kangoo', 'r12', 'supra', 'ranger'];
  const ed = { on: false, pts: [], car: 0, msg: '', myDef: null, sendT: 0 };
  function snap(x, z){
    // a la esquina más cercana de la grilla (si está a menos de 14 m) o al medio de la calle más cercana
    const i = Math.round((x / S + 195) / G), j = Math.round((z / S + 253) / G), [nx, nz] = node(i, j);
    if (Math.hypot(nx - x, nz - z) < 14) return [nx, nz];
    let best = null, bd = 12;
    for (const s of segs){
      const a = (s.v - 195) * S, b = (s.v - 253) * S;
      if (s.axis === 'A'){ const z0 = (s.s0 - 253) * S, z1 = (s.s1 - 253) * S, cz = Math.max(Math.min(z0, z1), Math.min(Math.max(z0, z1), z)), d = Math.hypot(a - x, cz - z); if (d < bd){ bd = d; best = [a, cz]; } }
      else { const x0 = (s.s0 - 195) * S, x1 = (s.s1 - 195) * S, cx = Math.max(Math.min(x0, x1), Math.min(Math.max(x0, x1), x)), d = Math.hypot(cx - x, b - z); if (d < bd){ bd = d; best = [cx, b]; } }
    }
    return best || [x, z];
  }
  const editor = {
    get on(){ return ed.on; }, get msg(){ return ed.msg; },
    toggle(){ ed.on = !ed.on; ed.msg = ed.on ? 'Click en las esquinas para marcar el recorrido · Retroceso: borrar el último · 1–4: auto · Enter: publicar · K: salir' : ''; },
    add(x, z){ if (ed.pts.length >= 40) return; const p = snap(x, z); const l = ed.pts[ed.pts.length - 1]; if (l && Math.hypot(l[0] - p[0], l[1] - p[1]) < 5) return; ed.pts.push(p); },
    undo(){ ed.pts.pop(); },
    setCar(k){ if (ED_CARS[k]) ed.car = k; },
    publish(){
      if (!online()){ ed.msg = 'Para publicar una carrera tenés que estar en una sala online'; return false; }
      let len = 0; for (let k = 1; k < ed.pts.length; k++) len += Math.hypot(ed.pts[k][0] - ed.pts[k - 1][0], ed.pts[k][1] - ed.pts[k - 1][1]);
      if (ed.pts.length < 2 || len < 300){ ed.msg = 'El recorrido tiene que tener al menos 300 m'; return false; }
      const route = ed.pts.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
      const closed = route.length > 3 && Math.hypot(route[0][0] - route[route.length - 1][0], route[0][1] - route[route.length - 1][1]) < 20;
      if (closed) route[route.length - 1] = [...route[0]];
      const who = mp.playerName || 'Vecino', car = ED_CARS[ed.car];
      const def = cleanDef({ id: 'c-' + String(selfId()).replace(/[^\w]/g, '').slice(0, 12), car, name: `Carrera de ${who}`, laps: closed ? 2 : 1, color: '#ff4fa3', sub: `Armada por ${who} en el mapa${closed ? ' (circuito cerrado, 2 vueltas)' : ''}`, route });
      if (!def || !addRace(def)){ ed.msg = 'No se pudo publicar (¿estás corriendo esa carrera?)'; return false; }
      ed.myDef = def; send({ k: 'def', r: def.id, def });
      ed.on = false; ed.pts = []; ed.msg = '';
      return true;
    },
    draw(c, T, px){
      if (!ed.on) return;
      c.lineJoin = c.lineCap = 'round';
      if (ed.pts.length > 1){ c.beginPath(); ed.pts.forEach((p, i) => { const [a, b] = T(p[0], p[1]); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 7 * px; c.stroke(); c.strokeStyle = '#ff4fa3'; c.lineWidth = 4 * px; c.stroke(); }
      ed.pts.forEach((p, i) => { const [a, b] = T(p[0], p[1]); c.fillStyle = i === 0 ? '#3fd16a' : '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1.5 * px; c.beginPath(); c.arc(a, b, 5 * px, 0, Math.PI * 2); c.fill(); c.stroke(); });
    },
    status(){
      let len = 0; for (let k = 1; k < ed.pts.length; k++) len += Math.hypot(ed.pts[k][0] - ed.pts[k - 1][0], ed.pts[k][1] - ed.pts[k - 1][1]);
      return `🏁 Armando carrera · ${ed.pts.length} puntos · ${(len / 1000).toFixed(2).replace('.', ',')} km · auto: ${CAR_DEFS[ED_CARS[ed.car]].name}`;
    },
  };
  const noteTime = (rid, name, ms) => { if (!name || !(ms > 0)) return; const m = roomTimes[rid], o = m.get(name); if (o == null || ms < o) m.set(name, ms); };
  let forceOnline = false;
  const online = () => forceOnline || mp.connected;
  let inCircle = null, lobbyStage = 'idle', myColor = null, lobT = 0, goT = 0, leaveT = 0, lobbyDirty = true, lobbyKey = '';
  let race = null;   // carrera en curso: { r, sid, ids, names, colors, t0, cp, phase, ... }
  let resT = 0, warnTxt = '', holdR = 0, released = false;

  const selfId = () => mp.selfId || 'yo';
  const nameOf = id => id === selfId() ? (mp.playerName || 'Vos') : (mp.getPeer(id)?.name || 'Jugador');
  function lobbyMembers(r){
    const now = performance.now(), out = [];
    if (inCircle === r) out.push({ id: selfId(), ready: lobbyStage === 'ready', color: myColor, name: nameOf(selfId()), me: true });
    for (const [id, v] of lobbies[r.id]){ if (now - v.t < 4500 && mp.getPeer(id)) out.push({ id, ...v }); }
    return out.sort((a, b) => a.id < b.id ? -1 : 1);
  }

  // ---------- red ----------
  function send(o, to){ if (mp.connected) mp.sendRace({ t: 'race', ...o }, to); }
  // reloj compartido para largar todos juntos: mientras están en el círculo, cada aviso 'lob' lleva la hora del que lo manda
  // y los demás le contestan 'png' con la suya; con la ida y vuelta se estima la diferencia de relojes (su reloj − el mío, en ms)
  const clockOff = new Map();   // peerId -> { off, rtt } (se queda con la medición de menor ida y vuelta, la más precisa)
  function goAtFromPacket(e, id){
    const o = clockOff.get(id), now = Date.now();
    let at = o ? e.at - o.off : NaN;
    // sin medición (o con una que da cualquier cosa): lo que faltaba cuando lo mandó, menos una latencia estimada
    if (!isFinite(at) || at - now > CUENTA_S * 1000 + LARGADA_MARGEN_MS + 1500 || at - now < -2000) at = now + (e.at - e.sent) - 60;
    return at;
  }
  function onNet(e, id){
    const r = RACES.find(q => q.id === e.r); if (!r) return;
    if (e.k === 'png'){
      const rtt = Date.now() - e.ts0;
      if (rtt >= 0 && rtt < 3000 && isFinite(e.ts1)){ const o = clockOff.get(id); if (!o || rtt <= o.rtt) clockOff.set(id, { off: e.ts1 - (e.ts0 + rtt / 2), rtt }); }
      return;
    }
    if (e.k === 'lob'){
      if (e.in) lobbies[r.id].set(id, { ready: !!e.rd, color: e.c || null, name: e.n || nameOf(id), best: e.b || null, t: performance.now() });
      else lobbies[r.id].delete(id);
      if (e.b) noteTime(r.id, e.n || nameOf(id), e.b);
      if (e.in && e.ts && inCircle === r) send({ k: 'png', r: r.id, ts0: e.ts, ts1: Date.now() }, id);
      lobbyDirty = true;
    } else if (e.k === 'go'){
      lobbies[r.id].clear();
      if (Array.isArray(e.ids) && e.ids.includes(selfId()) && (!race || race.sid !== e.sid)){
        if (!race) startRace(r, e.sid, e.ids, e.cols || {}, isFinite(e.at) && isFinite(e.sent) ? goAtFromPacket(e, id) : Date.now() + CUENTA_S * 1000);
      }
    } else if (race && e.sid === race.sid){
      const rc = race.racers.get(id); if (!rc) return;
      if (e.k === 'cp') rc.cp = e.n | 0;
      else if (e.k === 'fin'){ rc.ms = e.ms; rc.done = true; noteTime(r.id, rc.name, e.ms); }
      else if (e.k === 'ab') rc.out = true;
    } else if (e.k === 'fin'){ noteTime(r.id, e.nm || nameOf(id), e.ms); lobbyDirty = true; }
  }

  // ---------- HUD del círculo ----------
  function drawLobbyMap(r){
    const c = lobCv.getContext('2d'), W = lobCv.width, H = lobCv.height;
    let cx = 0, cz = 0; for (const p of r.path){ cx += p[0]; cz += p[1]; } cx /= r.path.length; cz /= r.path.length;
    let rad = 0; for (const p of r.path) rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cz));
    const sc = (W / 2 - 22) / (rad + 25);   // px por metro
    c.save(); c.fillStyle = '#2c3a22'; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H / 2); c.rotate(MAPROT); c.scale(sc, sc);
    c.drawImage(off, -(cx + OFF / 2), -(cz + OFF / 2), off.width * OSC, off.height * OSC);
    drawRoute(c, (x, z) => [x - cx, z - cz], 2 / sc, r, -1);
    c.restore();
  }
  // dibuja el recorrido (línea, aros y largada) en cualquier mapa; px = tamaño de un pixel de pantalla en las unidades del contexto
  function drawRoute(c, T, px, r, nextIdx){
    c.lineJoin = c.lineCap = 'round';
    c.beginPath(); r.path.forEach((p, i) => { const [a, b] = T(p[0], p[1]); i ? c.lineTo(a, b) : c.moveTo(a, b); });
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 7 * px; c.stroke();
    c.strokeStyle = r.color; c.lineWidth = 4 * px; c.stroke();
    const lap0 = r.cps.filter(q => q.lap === 0);
    lap0.forEach((q, i) => {
      const [a, b] = T(q.p[0], q.p[1]), gi = race && race.r === r ? race.cp : -1;
      const isNext = nextIdx >= 0 && r.cps[nextIdx] && r.cps[nextIdx].p === q.p;
      c.fillStyle = isNext ? '#5ec8ff' : '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1.5 * px;
      c.beginPath(); c.arc(a, b, (isNext ? 6 : 3.4) * px, 0, Math.PI * 2); c.fill(); c.stroke();
    });
    // largada / meta a cuadros
    const [sa, sb] = T(r.start[0], r.start[1]), s = 5 * px;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(sa - 2 * s + i * s, sb - 2 * s + j * s, s, s); }
    c.strokeStyle = '#000'; c.lineWidth = px; c.strokeRect(sa - 2 * s, sb - 2 * s, 4 * s, 4 * s);
  }
  function lobbyHtml(r){
    if (BEST[r.id]) noteTime(r.id, mp.playerName, BEST[r.id]);
    const mem = lobbyMembers(r), taken =new Set(mem.filter(m => !m.me && m.color).map(m => m.color));
    const times = [...roomTimes[r.id]].sort((a, b) => a[1] - b[1]).slice(0, 8);
    const def = CAR_DEFS[r.car];
    let act = '';
    if (race && race.r === r) act = `<div class="rl-box">Carrera en curso…</div>`;
    else if (lobbyStage === 'idle') act = `<button class="rl-btn" data-a="ready">LISTO</button><div class="rl-hint">Tecla L · Salí del círculo para cancelar</div>`;
    else if (lobbyStage === 'color') act = `<div class="rl-box"><b class="t">ELEGÍ EL COLOR DE TU AUTO</b><div class="rl-sws">${RACE_COLORS.map(([n, c], i) => `<button class="rl-sw${c === myColor ? ' sel' : ''}${taken.has(c) ? ' taken' : ''}" title="${n} (${i + 1})" data-c="${c}" style="background:${c}"></button>`).join('')}</div></div>
      <button class="rl-btn" data-a="confirm"${myColor ? '' : ' disabled style="opacity:.5"'}>CONFIRMAR</button><div class="rl-hint">Teclas 1–9 para el color · L para confirmar</div>`;
    else act = `<div class="rl-box">✅ Listo. ${mem.length > 1 ? 'Esperando que estén todos listos…' : 'Largando…'}</div><button class="rl-btn gray" data-a="cancel">CANCELAR</button>`;
    return `<h3>🏁 ${r.name}</h3>
      <div><span class="rl-tag">${def.icon} ${def.name}</span><span class="rl-tag">${r.laps > 1 ? r.laps + " vueltas" : "De punta a punta"}</span><span class="rl-tag">${(r.len / 1000).toFixed(1).replace('.', ',')} km</span></div>
      <div class="rl-sub">${r.sub}. Pasá por todos los aros; si te desviás o salteás uno, mantené <b>R</b> 3 s para volver al último.</div>
      <div class="rl-box"><b class="t">EN EL CÍRCULO (${mem.length})</b>${mem.map(m => `<div><span class="rl-dot" style="background:${m.color || 'transparent'}"></span>${esc(m.name)}${m.me ? ' (vos)' : ''} ${m.ready ? '✅' : '⏳'}</div>`).join('')}</div>
      <div class="rl-box"><b class="t">TIEMPOS EN LA SALA</b>${times.length ? `<table>${times.map(([n, t], i) => `<tr><td>${i + 1}. ${esc(n)}</td><td>${fmt(t)}</td></tr>`).join('')}</table>` : '<div class="rl-hint">Todavía nadie corrió esta carrera.</div>'}
      ${BEST[r.id] ? `<div class="rl-hint" style="margin-top:4px">Tu mejor tiempo: <b>${fmt(BEST[r.id])}</b></div>` : ''}</div>
      ${act}`;
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function refreshLobby(){
    if (!inCircle){ lobbyEl.style.display = 'none'; return; }
    const html = lobbyHtml(inCircle);
    if (html !== lobbyKey){ lobCol.innerHTML = html; lobbyKey = html; }
    lobbyEl.style.display = 'flex';
  }
  lobbyEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !inCircle) return;
    if (b.dataset.a === 'ready') pressReady();
    else if (b.dataset.a === 'confirm') confirmColor();
    else if (b.dataset.a === 'cancel'){ lobbyStage = 'color'; }
    else if (b.dataset.c && !b.classList.contains('taken')) myColor = b.dataset.c;
    lobbyDirty = true; refreshLobby();
  });
  function pressReady(){ if (lobbyStage === 'idle'){ lobT = 0; lobbyStage = 'color'; if (!myColor){ const taken = new Set(lobbyMembers(inCircle).filter(m => !m.me && m.color).map(m => m.color)); myColor = (RACE_COLORS.find(([, c]) => !taken.has(c)) || RACE_COLORS[0])[1]; } } }
  function confirmColor(){ if (lobbyStage === 'color' && myColor){ lobT = 0; const taken = lobbyMembers(inCircle).some(m => !m.me && m.color === myColor && m.id < selfId()); if (!taken) lobbyStage = 'ready'; } }
  addEventListener('keydown', e => {
    if (!inCircle || race || !api.canAct()) return;
    if (e.code === 'KeyL' && !e.repeat){ if (lobbyStage === 'idle') pressReady(); else if (lobbyStage === 'color') confirmColor(); lobbyDirty = true; refreshLobby(); }
    const n = /^Digit([1-9])$/.exec(e.code);
    if (n && lobbyStage === 'color'){ const c = RACE_COLORS[+n[1] - 1][1]; if (!lobbyMembers(inCircle).some(m => !m.me && m.color === c)) myColor = c; lobbyDirty = true; refreshLobby(); }
  });

  // ---------- largada ----------
  // goAt = hora (Date.now() de esta compu) del "¡YA!"; es la misma para todos los competidores
  function startRace(r, sid, ids, cols, goAt){
    const uIds = [...new Set(ids)];
    const idx = uIds.indexOf(selfId());
    if (idx < 0) return;
    const sl = r.slot(idx);
    const c = api.takeCar(r.car, sl.x, sl.z, sl.h);
    if (!c) return;
    api.setTempPaint(c, cols[selfId()] || myColor || r.color);
    c.state.nitro = sl.row === 0 ? .35 : sl.row === 1 ? .65 : 1;   // los de adelante largan con menos turbo
    c.state.nitroLock = false;
    const racers = new Map(uIds.map(id => [id, { id, name: nameOf(id), color: cols[id] || '#fff', cp: 0, ms: null, done: false, out: false }]));
    for (const q of uIds) activeRacers.set(q, sid);
    race = { r, sid, ids: uIds, racers, car: c, phase: 'count', goAt: isFinite(goAt) ? goAt : Date.now() + CUENTA_S * 1000, run: 0, t0: 0, cp: 0, last: -1, ms: null, respawnGhostT: 0, ghostSet: new Set(uIds),
      outT: 0, draft: 0, draftT: 0, catchUp: false };
    api.setLock(true);
    api.setRaceGhosts?.(c);
    outEl.style.display = 'none'; warnEl.style.display = 'none'; warnT = 0;
    r.chevG.visible = true;
    inCircle = null; lobbyStage = 'idle'; leaveT = 0; refreshLobby();
    document.body.classList.add('racing');
    hudEl.style.display = 'flex'; resEl.style.display = 'none'; bigEl.textContent = ''; warnTxt = ''; holdR = 0;
    api.sfx?.('spawn');
  }
  function maybeStart(r, dt){
    const mem = lobbyMembers(r);
    if (!mem.length || !mem.every(m => m.ready && m.color)) { goT = 0; return; }
    if (mem[0].id !== selfId()) return;   // larga el de id más bajo (así no se pisan dos "go")
    goT += dt;
    if (goT < .65) return;
    goT = 0;
    const sid = selfId() + ':' + Date.now().toString(36), ids = mem.map(m => m.id), cols = Object.fromEntries(mem.map(m => [m.id, m.color]));
    // largada sincronizada: el "¡YA!" es a una hora fija (en mi reloj); cada uno la pasa al suyo con la diferencia de relojes medida
    const at = Date.now() + CUENTA_S * 1000 + LARGADA_MARGEN_MS;
    const pkt = () => ({ k: 'go', r: r.id, sid, ids, cols, at, sent: Date.now() });
    send(pkt());
    // reenvío breve por si algún peer (3+ jugadores en malla WebRTC) perdió el primer paquete
    setTimeout(() => { if (race && race.sid === sid) send(pkt()); }, 250);
    setTimeout(() => { if (race && race.sid === sid) send(pkt()); }, 600);
    startRace(r, sid, ids, cols, at);
  }

  function endRace(reason){
    if (!race) return;
    if (reason === 'abandon') send({ k: 'ab', r: race.r.id, sid: race.sid });
    activeRacers.delete(selfId());
    api.setLock(false);
    const c = race.car; race.r.lastCar = c; race.r.chevG.visible = false;
    race = null;
    api.setBoost?.(c, 1, 1, false);
    api.setRaceGhosts?.(null);
    document.body.classList.remove('racing');
    hudEl.style.display = 'none'; bigEl.style.display = 'none'; warnEl.style.display = 'none'; arrow.visible = false;
    draftEl.style.display = 'none'; outEl.style.display = 'none'; draftKey = ''; warnT = 0;
    for (let i = 0; i < ringPool.length; i++) showRing(i, null);
    api.setTempPaint(c, null);
  }

  function respawn(){
    const r = race.r, k = race.last, c = race.car;
    const from = k >= 0 ? r.cps[k] : { p: r.slot(Math.max(0, race.ids.indexOf(selfId()))), d: null };
    const nx = r.cps[race.cp].p;
    let x = k >= 0 ? from.p[0] : from.p.x, z = k >= 0 ? from.p[1] : from.p.z;
    if (k >= 0 && from.lo){ x += -from.d[1] * from.lo; z += from.d[0] * from.lo; }   // en bulevares: al carril derecho, no arriba del cantero
    const h = Math.atan2(nx[0] - x, nx[1] - z);
    api.respawnCar(c, x, z, h);
    if (race){ race.respawnGhostT = 2.5; for (const q of race.ids) race.ghostSet.add(q); }
    warnTxt = ''; holdR = 0;
  }

  // ---------- loop ----------
  let anim = 0;
  function update(dt){
    anim += dt;
    if (ed.myDef && online()){ ed.sendT += dt; if (ed.sendT > 10){ ed.sendT = 0; send({ k: 'def', r: ed.myDef.id, def: ed.myDef }); } }
    const on = online(), st = api.state();
    // círculos visibles solo online y cuando no estás corriendo
    for (const r of RACES){
      r.circleG.visible = on && !race;
      if (r.circleG.visible){ const p = .5 + .5 * Math.sin(anim * 3); r.ringM.opacity = .55 + p * .4; r.colM.opacity = .25 + p * .25; }
    }
    if (!on){ if (race) endRace('abandon'); if (inCircle){ inCircle = null; lobbyStage = 'idle'; leaveT = 0; refreshLobby(); } return; }

    // ---- círculo ----
    if (!race){
      const p = st.pos;
      const rad = CIRCLE_R + (st.driving ? 2.2 : 0);
      const r = RACES.find(q => Math.hypot(p.x - q.circle[0], p.z - q.circle[1]) < rad && p.y < 3);
      if (r !== inCircle){
        // si ya estabas LISTO y te corrieron apenitas del borde, dar 1.2 s de margen antes de sacarte
        if (!r && inCircle && lobbyStage === 'ready' && Math.hypot(p.x - inCircle.circle[0], p.z - inCircle.circle[1]) < rad + 2.5 && (leaveT += dt) < 1.2){
          // sigue adentro
        } else {
          if (inCircle) send({ k: 'lob', r: inCircle.id, in: 0 });
          inCircle = r || null; lobbyStage = 'idle'; goT = 0; lobT = 0; leaveT = 0; lobbyDirty = true;
          if (r) drawLobbyMap(r);
          released = false;
          refreshLobby();
        }
      } else {
        leaveT = 0;
      }
      if (inCircle){
        // se suelta el mouse para poder tocar los botones, pero recién cuando estás quieto (si pasás de largo con el auto, no)
        if (!released && (!st.driving || Math.abs(st.cur?.state.speed || 0) < 1.5)){ released = true; api.releaseMouse(); }
        // con mucha gente en el círculo se avisa menos seguido (cada aviso tiene una respuesta de todos para medir el reloj)
        if ((lobT -= dt) <= 0){ lobT = .35 + .06 * lobbyMembers(inCircle).length; send({ k: 'lob', r: inCircle.id, in: 1, rd: lobbyStage === 'ready' ? 1 : 0, c: myColor, n: mp.playerName, b: BEST[inCircle.id] || 0, ts: Date.now() }); lobbyDirty = true; }
        // dos con el mismo color: se lo queda el de menor id y al otro le toca uno libre
        if (myColor && lobbyStage !== 'idle'){
          const mem = lobbyMembers(inCircle);
          if (mem.some(m => !m.me && m.color === myColor && m.id < selfId())){ const t = new Set(mem.filter(m => !m.me).map(m => m.color)); myColor = (RACE_COLORS.find(([, c]) => !t.has(c)) || RACE_COLORS[0])[1]; lobT = 0; lobbyDirty = true; }
        }
        maybeStart(inCircle, dt);
        if (lobbyDirty){ lobbyDirty = false; refreshLobby(); }
      }
    }
    if (resT > 0 && (resT -= dt) <= 0) resEl.style.display = 'none';
    if (!race) return;

    // ---- carrera ----
    const r = race.r, c = race.car, s = c.state, st2 = api.state();
    api.setRaceGhosts?.(c);   // todo lo local que no es de la carrera (incluido el auto con el que llegaste): fantasma
    // bajarse del auto: FUERA_DEL_AUTO_S segundos para volver a subir; si no, descalificado
    const inCar = st2.driving && st2.cur === c;
    if (inCar){
      if (race.outT > 0){ race.outT = 0; outEl.style.display = 'none'; }
    } else {
      const prevLeft = Math.ceil(FUERA_DEL_AUTO_S - race.outT);
      race.outT += dt;
      const left = FUERA_DEL_AUTO_S - race.outT;
      if (left <= 0){ endRace('abandon'); showWarn('Descalificado: no volviste al auto a tiempo', 3); return; }
      if (Math.ceil(left) !== prevLeft || outEl.style.display !== 'block') api.sfx?.('out');
      outEl.style.display = 'block';
      outEl.innerHTML = `<b>${left.toFixed(1).replace('.', ',')}</b><span>¡Volvé a subir al auto o quedás descalificado!</span>`;
    }
    if (race.respawnGhostT > 0) race.respawnGhostT = Math.max(0, race.respawnGhostT - dt);
    if (race.phase === 'run' && race.run >= 3.5 && race.respawnGhostT <= 0 && race.ghostSet.size){
      for (const pid of [...race.ghostSet]){
        if (pid === selfId()){ race.ghostSet.delete(pid); continue; }
        const pr = mp.getPeer(pid);
        if (!pr || Math.hypot(s.x - pr.pos.x, s.z - pr.pos.z) >= 5.2) race.ghostSet.delete(pid);
      }
    }
    if (race.phase === 'count'){
      // cuenta regresiva compartida: todos miran la misma hora de largada (race.goAt), no cuándo les llegó el aviso
      const left = (race.goAt - Date.now()) / 1000;
      bigEl.style.display = 'block';
      const txt = left > 0 ? String(Math.min(CUENTA_S, Math.ceil(left))) : '¡YA!';
      if (bigEl.textContent !== txt){ bigEl.textContent = txt; api.sfx?.(left > 0 ? 'count' : 'go'); }
      if (left <= 0){ race.phase = 'run'; race.run = 0; api.setLock(false); setTimeout(() => { if (!race || race.phase === 'run') bigEl.style.display = 'none'; }, 800); }
    }
    if (race.phase === 'run') race.run += dt;   // tiempo del juego (no del reloj): si la compu va lenta no te perjudica
    const now = race.phase === 'run' ? race.run * 1000 : 0;
    const nextCp = r.cps[race.cp];
    // aros: el próximo bien visible y el siguiente más tenue
    showRing(0, nextCp, 'next'); showRing(1, r.cps[race.cp + 1], 'after');
    // flecha arriba del auto apuntando al próximo aro
    arrow.visible = true;
    arrow.position.set(s.x, s.y + c.def.chY + 2.1 + Math.sin(anim * 4) * .08, s.z);
    arrow.rotation.y = Math.atan2(nextCp.p[0] - s.x, nextCp.p[1] - s.z);
    if (race.phase === 'run'){
      const dNext = Math.hypot(s.x - nextCp.p[0], s.z - nextCp.p[1]);
      if (dNext < nextCp.R + 1.6){
        race.last = race.cp; race.cp++;
        api.sfx?.('cp');
        api.heal?.(c, 25);   // cada aro le devuelve 25 % de vida al auto
        send({ k: 'cp', r: r.id, sid: race.sid, n: race.cp });
        race.racers.get(selfId()) && (race.racers.get(selfId()).cp = race.cp);
        warnTxt = '';
        if (race.cp >= r.cps.length){ finish(now); return; }
      } else {
        // ¿se salteó alguno? ¿se fue del recorrido?
        let skipped = false;
        for (let k = race.cp + 1; k < Math.min(r.cps.length, race.cp + 6); k++){ const q = r.cps[k]; if (Math.hypot(s.x - q.p[0], s.z - q.p[1]) < q.R + 1.6 && q.p !== nextCp.p){ skipped = true; break; } }
        const prev = race.last >= 0 ? r.cps[race.last].p : r.start;
        const off = segDist(s.x, s.z, prev[0], prev[1], nextCp.p[0], nextCp.p[1]);
        if (skipped) warnTxt = '¡Te salteaste un punto de control! Volvé al aro celeste o mantené R';
        else if (off > 24) warnTxt = 'Te desviaste del recorrido: volvé o mantené R';
        else if (s.flip) warnTxt = 'Volcaste: A / D para darlo vuelta o mantené R';
        else if (s.broken) warnTxt = 'Auto roto: mantené R para volver al último aro';
        else if (warnTxt && off < 18) warnTxt = '';
      }
      // R sostenida 3 s: volver al último aro tomado (solo arriba del auto)
      if (inCar && api.keys().KeyR) holdR += dt; else holdR = 0;
      if (holdR >= 3) respawn();
    }
    updateBoost(inCar, dt);
    if (warnTxt || holdR > 0){
      warnEl.style.display = 'block';
      warnEl.innerHTML = `${warnTxt || 'Volviendo al último punto de control…'}<i><u style="width:${Math.min(100, holdR / 3 * 100)}%"></u></i>`;
    } else if (warnT <= 0) warnEl.style.display = 'none';
    if (warnT > 0) warnT -= dt;
    // HUD
    const lap = Math.min(r.laps, (r.cps[Math.min(race.cp, r.cps.length - 1)].lap) + 1);
    const perLap = r.cps.length / r.laps;
    $('rhT').textContent = fmt(now);
    $('rhL').textContent = `${lap}/${r.laps}`; $('rhL').parentElement.style.display = r.laps > 1 ? '' : 'none';
    $('rhC').textContent = `${race.cp - (lap - 1) * perLap}/${perLap}`;
    $('rhP').textContent = `${position()}/${race.racers.size}`;
  }
  let warnT = 0, warnTok = 0;
  // cartel temporal (abandono, descalificación): se va solo a los secs segundos aunque ya no estés corriendo
  // (antes el contador solo bajaba durante la carrera y el cartel quedaba para siempre)
  function showWarn(t, secs){
    warnEl.style.display = 'block'; warnEl.textContent = t; warnT = secs;
    const tok = ++warnTok;
    setTimeout(() => { if (tok !== warnTok) return; warnT = 0; if (!race) warnEl.style.display = 'none'; }, secs * 1000);
  }
  // ---- rebufo y ayuda al último: calcula el impulso de mi auto y lo muestra en pantalla ----
  function updateBoost(inCar, dt){
    const c = race.car, s = c.state;
    let v = 1, f = 1, fx = false;
    race.catchUp = false;
    if (race.phase === 'run' && inCar && !s.broken){
      // ¿voy en la estela de algún rival? (atrás suyo, alineado y mirando para el mismo lado)
      const sp = Math.hypot(s.vx, s.vz), mfx = Math.sin(s.h), mfz = Math.cos(s.h);
      let inWake = false;
      if (sp > REBUFO_VEL_MIN) for (const rc of race.racers.values()){
        if (rc.id === selfId() || rc.done || rc.out) continue;
        const p = mp.getPeer(rc.id); if (!p || p.mode !== 'car') continue;
        const ofx = Math.sin(p.facing), ofz = Math.cos(p.facing);
        if (ofx * mfx + ofz * mfz < .85) continue;
        const dx = s.x - p.pos.x, dz = s.z - p.pos.z;
        const along = dx * ofx + dz * ofz, lat = Math.abs(dx * ofz - dz * ofx);
        if (along > -3 || along < -REBUFO_DIST || lat > REBUFO_ANCHO) continue;
        inWake = true; break;
      }
      if (race.draftT > 0) race.draftT = Math.max(0, race.draftT - dt);
      else if (inWake){
        race.draft += dt / REBUFO_CARGA_S;
        if (race.draft >= 1){ race.draft = 0; race.draftT = REBUFO_DURACION_S; api.sfx?.('draft'); }
      } else race.draft = Math.max(0, race.draft - dt / (REBUFO_CARGA_S * 1.5));   // fuera de la estela se descarga despacio
      if (race.draftT > 0){ v *= REBUFO_VMAX; f *= REBUFO_EMPUJE; fx = true; }
      // ayuda al último: si de los que siguen corriendo soy el que va más atrás
      const me = race.racers.get(selfId()), active = [...race.racers.values()].filter(q => !q.done && !q.out);
      if (me && active.length > 1){
        const mine = progressOf(me);
        if (active.every(q => q === me || progressOf(q) > mine)){ race.catchUp = true; v *= ULTIMO_VMAX; f *= ULTIMO_EMPUJE; }
      }
    } else { race.draft = 0; race.draftT = 0; }
    api.setBoost?.(c, v, f, fx);
    // cartel: barra de carga del rebufo, "¡REBUFO!" cuando está activo y aviso de la ayuda al último
    let html = '', on = false;
    if (race.draftT > 0){ on = true; html = `🔥 ¡REBUFO!<i><u style="width:${Math.round(race.draftT / REBUFO_DURACION_S * 100)}%"></u></i>`; }
    else if (race.draft > .02) html = `REBUFO<i><u style="width:${Math.round(race.draft * 100)}%"></u></i>`;
    if (race.catchUp) html += `<small>⬆ Ayuda al último</small>`;
    const key = (on ? '1' : '0') + html;
    if (key !== draftKey){
      draftKey = key;
      draftEl.innerHTML = html; draftEl.classList.toggle('on', on);
      draftEl.style.display = html ? 'block' : 'none';
    }
  }
  const segDist = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, d2 = dx * dx + dz * dz, t = d2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / d2)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  function progressOf(rc){
    const r = race.r;
    if (rc.done) return 1e6 - rc.ms;
    if (rc.out) return -1e6;
    let px, pz;
    if (rc.id === selfId()){ px = race.car.state.x; pz = race.car.state.z; }
    else { const p = mp.getPeer(rc.id); if (!p) return -1e6; px = p.pos.x; pz = p.pos.z; }
    const q = r.cps[Math.min(rc.cp, r.cps.length - 1)];
    return rc.cp * 1000 - Math.hypot(px - q.p[0], pz - q.p[1]);
  }
  function position(){
    const me = race.racers.get(selfId()); if (!me) return 1;
    const mine = progressOf(me);
    let p = 1; for (const rc of race.racers.values()) if (rc !== me && progressOf(rc) > mine) p++;
    return p;
  }
  function finish(ms){
    const r = race.r, me = race.racers.get(selfId());
    if (me){ me.ms = ms; me.done = true; }
    const pos = position();
    const rec = !BEST[r.id] || ms < BEST[r.id];
    if (rec){ BEST[r.id] = Math.round(ms); saveBest(); }
    noteTime(r.id, mp.playerName, ms);
    send({ k: 'fin', r: r.id, sid: race.sid, ms: Math.round(ms), nm: mp.playerName });
    const racers = race.racers, sid = race.sid;
    bigEl.style.display = 'block'; bigEl.textContent = pos === 1 && racers.size > 1 ? '¡GANASTE!' : '¡LLEGADA!';
    setTimeout(() => { if (!race) bigEl.style.display = 'none'; }, 2200);
    endRace('fin');
    api.sfx?.('fin');
    // tabla final (se va actualizando con los que llegan después)
    const draw = () => {
      const rows = [...racers.values()].sort((a, b) => (a.done ? a.ms : 1e12) - (b.done ? b.ms : 1e12));
      resEl.innerHTML = `<h3>🏁 ${r.name}</h3><table>${rows.map((q, i) => `<tr><td>${i + 1}. <span class="rl-dot" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${q.color}"></span> ${esc(q.name)}</td><td>${q.done ? fmt(q.ms) : q.out ? 'abandonó' : 'corriendo…'}</td></tr>`).join('')}</table>
        <div style="margin-top:8px;font-size:12px;opacity:.75">${rec ? '⭐ ¡Nuevo récord personal!' : 'Tu récord: ' + fmt(BEST[r.id])}</div>`;
    };
    // seguimos escuchando llegadas de los demás un rato
    lateRace = { sid, racers, until: performance.now() + 60000, draw };
    draw(); resEl.style.display = 'block'; resT = 9;
  }
  let lateRace = null;
  const _onNet = onNet;
  // quién está corriendo ahora (de cualquier carrera): peerId -> sid. Sirve para que los que no corren sean traspasables
  const activeRacers = new Map();
  function isNonRacerGhost(id){
    const theirs = activeRacers.get(id);
    if (theirs && !mp.getPeer(id)){ activeRacers.delete(id); return false; }
    if (race){   // estoy corriendo: todo el que no esté en MI carrera (o ya haya llegado / abandonado) se atraviesa
      const rc = race.racers.get(id);
      return !(rc && !rc.done && !rc.out);
    }
    return !!theirs;   // no corro yo pero el otro sí: tampoco chocamos
  }
  function isGhost(id){
    if (isNonRacerGhost(id)) return true;
    // en el círculo de inscripción: los autos se atraviesan para que entren 3, 4 o más jugadores sin trabarse ni chocar
    if (!race && inCircle) return true;
    // durante la cuenta regresiva, los primeros 3.5 s de largada, tras respawn (R) o mientras se sigan solapando: sin choques!
    if (race){
      if (race.phase === 'count' || race.run < 3.5 || race.respawnGhostT > 0) return true;
      if (race.ghostSet?.has(id)) return true;
    }
    return false;
  }
  function onNetAll(e, id){
    if (e.k === 'def'){ const d = cleanDef(e.def); if (d && !(RACES.find(q => q.id === d.id) && JSON.stringify(RACES.find(q => q.id === d.id).route) === JSON.stringify(d.route))) addRace(d); return; }
    if (e.k === 'go' && Array.isArray(e.ids)) for (const q of e.ids) activeRacers.set(q, e.sid);
    else if ((e.k === 'fin' || e.k === 'ab') && activeRacers.get(id) === e.sid) activeRacers.delete(id);
    if (lateRace && e.sid === lateRace.sid && performance.now() < lateRace.until){
      const rc = lateRace.racers.get(id);
      if (rc){ if (e.k === 'fin'){ rc.ms = e.ms; rc.done = true; } else if (e.k === 'ab') rc.out = true; else if (e.k === 'cp') rc.cp = e.n | 0; lateRace.draw(); if (e.k === 'fin'){ resEl.style.display = 'block'; resT = Math.max(resT, 5); } }
    }
    if (e.k === 'fin'){ const r = RACES.find(q => q.id === e.r); if (r) noteTime(r.id, e.nm || nameOf(id), e.ms); }
    _onNet(e, id);
  }

  // ---------- mapas ----------
  function drawMini(c, T, px){
    if (race) drawRoute(c, T, px, race.r, race.cp);
    else if (inCircle) drawRoute(c, T, px, inCircle, -1);
  }
  function drawMarkers(c, T, px){   // banderitas de las carreras en el mapa (solo online)
    if (!online()) return;
    for (const r of RACES){
      const [a, b] = T(r.circle[0], r.circle[1]);
      c.fillStyle = r.color; c.strokeStyle = '#fff'; c.lineWidth = 2 * px;
      c.beginPath(); c.arc(a, b, 6.5 * px, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.font = `bold ${9 * px}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🏁', a, b + .5 * px);
    }
  }

  return {
    RACES, update, onNet: onNetAll, drawMini, drawMarkers, isGhost,
    editor, addRace,
    // mejores tiempos de cada carrera (para el cartel de la plaza)
    board: () => RACES.map(r => { const m = new Map(roomTimes[r.id] || []); if (BEST[r.id]) { const o = m.get(mp.playerName); if (o == null || BEST[r.id] < o) m.set(mp.playerName || 'Vos', BEST[r.id]); } return { name: r.name, color: r.color, top: [...m].sort((a, b) => a[1] - b[1]).slice(0, 3).map(([n, t]) => [n, fmt(t)]) }; }),
    ghostLook: id => !!race && isNonRacerGhost(id),   // medio transparentes solo quienes NO corren esta carrera (los rivales siempre se ven nítidos)
    get racing(){ return !!race; }, get race(){ return race; }, get inCircle(){ return inCircle; },
    abandon: () => endRace('abandon'),
    set forceOnline(v){ forceOnline = !!v; }, get forceOnline(){ return forceOnline; },
    _dbg: { RACES, lobbies, roomTimes, BEST, startRace, respawn, get lobbyStage(){ return lobbyStage; } },
  };
}
