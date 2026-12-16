// Arroyo del Medio (límite Santa Fe / Buenos Aires) con agua de verdad, en todo su recorrido (traza real de OpenStreetMap, ~11 km):
// · Cauce HUNDIDO: barrancas que bajan hasta el agua, orilla con barro/arena, lecho más profundo en el medio y bancos de arena en las curvas
//   (el pasto de arriba se "recorta" con una tapa invisible que borra la profundidad, así se ve el pozo sin tocar el piso del pueblo)
// · Agua animada: corre en el sentido real del arroyo, olitas, espuma en la orilla y alrededor de las piedras, reflejo del cielo
// · Frente al Monte de Eucaliptus: más ancho y hondo, barranca alta, playita de arena con muelle y bote, toscas, troncos caídos,
//   camalotes que bajan flotando, juncos/totoras y pajonal amarillo como en las fotos
// · Puente de fierro del ferrocarril (reticulado Pratt remachado y oxidado, estribos de ladrillo, durmientes y tablones, grafitis)
// · Puentes de hormigón donde las calles/caminos cruzan el arroyo; sauces llorones en las orillas
// · Se puede meter al agua (vadear / nadar más lento); los autos no pasan la barranca salvo por los puentes
import { OSM } from '../data/osm.js';
import { MONTE_POLY } from '../data/polygons.js';
import { rawElevM, registerRiverMask, ruralReliefY } from './terrain.js';

// ---------- Traza del arroyo (sin THREE: la usan también autofill, roads y el juego para colisiones/altura) ----------
const STEP = 3, TOP = -.15;   // borde de arriba apenas por DEBAJO de todos los pisos de alrededor (campos -0.12, pasto -0.05): si quedaba más alto, en el escalón se veía el pasto a través de la barranca
const PLAYITA = [1060, 1250];
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, d2 = dx * dx + dz * dz, t = d2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / d2)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const wav = (s, k) => Math.sin(s * .013 + k) * .5 + Math.sin(s * .037 + 2.1 * k) * .3 + Math.sin(s * .091 + 3.7 * k) * .2;

function buildTrace(){
  const w = OSM.waterway.find(w => w.k === 'river');
  if (!w) return [];
  let P = []; for (let i = 0; i < w.p.length; i += 2) P.push([w.p[i], w.p[i + 1]]);
  for (let it = 0; it < 3; it++){   // Chaikin: curvas suaves (sin picos que plieguen las barrancas)
    const Q = [P[0]];
    for (let i = 0; i < P.length - 1; i++){ const [ax, az] = P[i], [bx, bz] = P[i + 1]; Q.push([ax * .75 + bx * .25, az * .75 + bz * .25], [ax * .25 + bx * .75, az * .25 + bz * .75]); }
    Q.push(P[P.length - 1]); P = Q;
  }
  const out = [[P[0][0], P[0][1]]]; let acc = 0;
  for (let i = 1; i < P.length; i++){
    const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (l < 1e-6) continue;
    let d = STEP - acc;
    while (d <= l){ out.push([ax + (bx - ax) * d / l, az + (bz - az) * d / l]); d += STEP; }
    acc = l - (d - STEP);
  }
  return out;
}

const RP = buildTrace();
const N = RP.length;
export const RIVER = [];   // muestras cada 3 m: posición, tangente, ancho, agua, perfiles de las dos barrancas
{
  const T = RP.map((p, i) => { const a = RP[Math.max(0, i - 1)], b = RP[Math.min(N - 1, i + 1)]; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; });
  const TS = T.map((_, i) => { let x = 0, z = 0; for (let k = -3; k <= 3; k++){ const t = T[Math.max(0, Math.min(N - 1, i + k))]; x += t[0]; z += t[1]; } const l = Math.hypot(x, z) || 1; return [x / l, z / l]; });
  const distMonte = (x, z) => { let b = 1e9; for (let i = 0; i < MONTE_POLY.length; i++){ const [ax, az] = MONTE_POLY[i], [bx, bz] = MONTE_POLY[(i + 1) % MONTE_POLY.length]; b = Math.min(b, segD(x, z, ax, az, bx, bz)); } return b; };
  for (let i = 0; i < N; i++){
    const [x, z] = RP[i], [tx, tz] = TS[i], s = i * STEP;
    const det = 1 - sstep(30, 170, distMonte(x, z));
    const a = TS[Math.max(0, i - 4)], b = TS[Math.min(N - 1, i + 4)];
    const k = (a[0] * b[1] - a[1] * b[0]) / (8 * STEP);          // curvatura con signo (+ = dobla hacia la izquierda)
    const hw = lerp(5.4 + 1.1 * wav(s, 1.3), 7.6 + .9 * wav(s, 4.1), det);
    const nx = -tz, nz = tx;                                         // normal "izquierda"
    const bankElL = Math.max(-2, Math.min(4, rawElevM(x + nx * 36, z + nz * 36)));
    const bankElR = Math.max(-2, Math.min(4, rawElevM(x - nx * 36, z - nz * 36)));
    const valleyDrop = Math.max(0, Math.min(.75, ((bankElL + bankElR) * .5 + 1.2) * .16));   // cauce un poco más profundo donde el DEM real marca barranca alta
    const WY = -1.15 - 1.05 * det - valleyDrop;
    const depth = lerp(1.05, 1.55, det) + .15 * wav(s, 7.7) + valleyDrop * .25;
    const pd = Math.hypot(x - PLAYITA[0], z - PLAYITA[1]);
    const beachSide = (PLAYITA[0] - x) * nx + (PLAYITA[1] - z) * nz > 0 ? 0 : 1;
    const beachF = 1 - sstep(25, 55, pd);
    const sm = { x, z, tx, tz, nx, nz, s, det, hw, WY, depth, k, prof: [], we: [0, 0], top: [0, 0] };
    for (let side = 0; side < 2; side++){
      const sg = side === 0 ? 1 : -1;
      const sideEl = side === 0 ? bankElL : bankElR;
      const inner = Math.max(0, Math.min(1, k * sg * 22));             // lado de adentro de la curva: banco de arena
      const beach = side === beachSide ? beachF : 0;
      const sand = Math.max(beach, inner * .75);
      const demBank = Math.max(-.8, Math.min(1.6, sideEl * .32));      // asimetría real de barranca según el DEM Copernicus
      const B = lerp(lerp(3.9 + .8 * wav(s, 2.6 + side) + demBank, 6.2 + .5 * wav(s, 5 + side) + demBank * .5, det), 9.5, beach);
      const bed = WY - depth;
      // perfil desde el centro hacia afuera: [u, y] × 7 (centro, lecho, orilla sumergida, línea del agua, barranca, labio, borde de arriba)
      const pr = [
        0, bed,
        hw * .5, bed + depth * .14,
        hw * (1 - .38 * inner), WY - .32 + .2 * inner,
        hw + B * .12, WY + .06,
        hw + B * lerp(.3, .55, sand), lerp(WY + .55 + .95 * det, lerp(WY + .06, TOP, .38), sand),
        hw + B * lerp(.7, .82, sand), lerp(TOP - .28 - .12 * det, TOP - .08, sand),
        hw + B, TOP,
      ];
      sm.prof.push(pr);
      const yb = pr[5], yw = pr[7];
      sm.we[side] = pr[4] + (pr[6] - pr[4]) * (WY - yb) / (yw - yb) + .12;   // donde el agua toca la barranca
      sm.top[side] = hw + B;
      sm[side ? 'sandR' : 'sandL'] = sand; sm[side ? 'beachR' : 'beachL'] = beach;
    }
    RIVER.push(sm);
  }
  // Curvas cerradas: del lado de adentro la barranca no puede ser más ancha que el radio de la curva
  // (si no, las franjas se pliegan sobre sí mismas y se ven texturas rotas y huecos en el borde con el pasto)
  const lim = [new Float32Array(N), new Float32Array(N)];
  for (let i = 0; i < N; i++){
    const a = TS[Math.max(0, i - 2)], b = TS[Math.min(N - 1, i + 2)];
    const ang = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
    const k = ang / (4 * STEP), R = Math.abs(k) > 1e-6 ? .8 / Math.abs(k) : 1e9;
    lim[0][i] = k > 0 ? R : 1e9; lim[1][i] = k < 0 ? R : 1e9;    // k > 0: dobla a la izquierda (lado 0 es el de adentro)
  }
  for (let side = 0; side < 2; side++){
    const L = lim[side], mn = new Float32Array(N), sm2 = new Float32Array(N);
    for (let i = 0; i < N; i++){ let m = 1e9; for (let k = Math.max(0, i - 12); k <= Math.min(N - 1, i + 12); k++) m = Math.min(m, L[k]); mn[i] = m; }
    for (let i = 0; i < N; i++){ let s = 0, n = 0; for (let k = Math.max(0, i - 5); k <= Math.min(N - 1, i + 5); k++){ s += Math.min(mn[k], 60); n++; } sm2[i] = Math.min(s / n, mn[i] * 1.15); }
    for (let i = 0; i < N; i++){
      const sm = RIVER[i], top = sm.top[side], f = Math.max(.3, Math.min(1, sm2[i] / top));
      if (f >= 1) continue;
      const pr = sm.prof[side]; for (let j = 2; j < pr.length; j += 2) pr[j] *= f;
      sm.we[side] *= f; sm.top[side] *= f;
    }
  }
}
export const RIVER_LEN = (N - 1) * STEP;

// altura del terreno en una barranca a la distancia u del centro
function profY(pr, u){
  for (let j = 2; j < pr.length; j += 2) if (u <= pr[j]){ const u0 = pr[j - 2], y0 = pr[j - 1]; return y0 + (pr[j + 1] - y0) * (u - u0) / Math.max(1e-6, pr[j] - u0); }
  return pr[pr.length - 1];
}

// grilla espacial de tramos para consultas rápidas (caminar, árboles, autos)
const GC = 40, grid = new Map();
{
  for (let i = 0; i < N - 1; i++){
    const a = RIVER[i], b = RIVER[i + 1], m = Math.max(a.top[0], a.top[1], b.top[0], b.top[1]) + 8;
    const x0 = Math.floor((Math.min(a.x, b.x) - m) / GC), x1 = Math.floor((Math.max(a.x, b.x) + m) / GC);
    const z0 = Math.floor((Math.min(a.z, b.z) - m) / GC), z1 = Math.floor((Math.max(a.z, b.z) + m) / GC);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++){ const key = gx * 65536 + gz; let l = grid.get(key); if (!l) grid.set(key, l = []); l.push(i); }
  }
}

// Consulta: ¿(x, z) está en el cauce? Devuelve altura del terreno, nivel del agua, distancia al centro, lado y ancho
export function riverAt(x, z, pad = 0){
  const l = grid.get(Math.floor(x / GC) * 65536 + Math.floor(z / GC)); if (!l) return null;
  let best = null, bd = 1e9;
  for (const i of l){
    const a = RIVER[i], b = RIVER[i + 1];
    const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / d2));
    const px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < bd){ bd = d; best = { i, t, side: ((x - px) * (a.nx + b.nx) + (z - pz) * (a.nz + b.nz)) >= 0 ? 0 : 1 }; }
  }
  if (!best) return null;
  const a = RIVER[best.i], b = RIVER[best.i + 1], t = best.t, side = best.side;
  const top = lerp(a.top[side], b.top[side], t);
  if (bd > top + pad) return null;
  const ground = bd >= top ? TOP : lerp(profY(a.prof[side], bd), profY(b.prof[side], bd), t);
  return { u: bd, side, top, ground, water: lerp(a.WY, b.WY, t), i: best.i, t, det: lerp(a.det, b.det, t) };
}
export const inRiver = (x, z, pad = 0) => !!riverAt(x, z, pad);

// paredes solo para autos en el borde de arriba de las barrancas (con huecos en los puentes); el juego las carga cerca del auto
// tableros de los puentes (para la física de los autos que bajan al arroyo): { cx, cz, hx, hz, c, s, top }
export const RIVER_DECKS = [];
const addDeck = (cx, cz, hx, hz, ang, top) => RIVER_DECKS.push({ cx, cz, hx, hz, c: Math.cos(ang), s: Math.sin(ang), top });
// grilla gruesa (160 m) para la transición suave del relieve rural alrededor del Arroyo del Medio
const OGC = 160, outerGrid = new Map();
{
  for (let i = 0; i < N; i += 4){
    const sm = RIVER[i], x0 = Math.floor((sm.x - 165) / OGC), x1 = Math.floor((sm.x + 165) / OGC);
    const z0 = Math.floor((sm.z - 165) / OGC), z1 = Math.floor((sm.z + 165) / OGC);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++){ const key = gx * 65536 + gz; let l = outerGrid.get(key); if (!l) outerGrid.set(key, l = []); l.push(i); }
  }
}
registerRiverMask((x, z) => {
  const l = outerGrid.get(Math.floor(x / OGC) * 65536 + Math.floor(z / OGC));
  if (!l) return 999;
  let bd = 999;
  for (let k = 0; k < l.length; k++){
    const sm = RIVER[l[k]], d = Math.hypot(x - sm.x, z - sm.z) - Math.max(sm.top[0], sm.top[1]);
    if (d < bd) bd = d;
  }
  return Math.max(0, bd);
});

// altura del piso para los autos: tablero de puente, cauce o piso común + relieve rural
export function carGroundY(x, z, roadY){
  for (const d of RIVER_DECKS){ const dx = x - d.cx, dz = z - d.cz, lx = dx * d.c - dz * d.s, lz = dx * d.s + dz * d.c; if (Math.abs(lx) <= d.hx && Math.abs(lz) <= d.hz) return d.top; }
  const q = riverAt(x, z); return q ? q.ground : roadY + ruralReliefY(x, z);
}
const BRIDGE_GAPS = [];   // [x, z, radio]

function nearestSample(x, z){ let b = 0, bd = 1e18; for (let i = 0; i < N; i++){ const d = (RIVER[i].x - x) ** 2 + (RIVER[i].z - z) ** 2; if (d < bd){ bd = d; b = i; } } return b; }
const ptAt = (sm, side, u) => { const sg = side === 0 ? 1 : -1; return [sm.x + sm.nx * u * sg, sm.z + sm.nz * u * sg]; };

// ======================================================================================================
//  Construcción visual (necesita THREE y el contexto del motor)
// ======================================================================================================
export function buildArroyo(ctx){
  const { THREE, scene, lam, anims, mapRoads, mapLabels, addColOBB, addFloorOBB, addCol, inTownBox, inPoly, tallGrass, eucLogs, W, railB } = ctx;
  if (!N) return;
  const _arroyoStart = scene.children.length;
  const C = new THREE.Color();
  let seed = 0x2a77e1d3;
  const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = (a, b) => a + rng() * (b - a);
  const pk = a => a[Math.floor(rng() * a.length)];

  // ---- calles/caminos que cruzan el arroyo (para puentes y para no poner juncos/árboles encima) ----
  const roadSegs = [], RG = 40, roadGrid = new Map();
  for (const e of mapRoads){
    if (!e.pts || e.top || e.col === '#4f7f99' || e.col === '#4a7d94') continue;
    const hw = (e.w || 6) / 2;
    for (let i = 0; i < e.pts.length - 1; i++){
      const [ax, az] = e.pts[i], [bx, bz] = e.pts[i + 1]; const sg = [ax, az, bx, bz, hw, e];
      roadSegs.push(sg);
      for (let gx = Math.floor((Math.min(ax, bx) - 20) / RG); gx <= Math.floor((Math.max(ax, bx) + 20) / RG); gx++)
        for (let gz = Math.floor((Math.min(az, bz) - 20) / RG); gz <= Math.floor((Math.max(az, bz) + 20) / RG); gz++){ const key = gx * 65536 + gz; let l = roadGrid.get(key); if (!l) roadGrid.set(key, l = []); l.push(sg); }
    }
  }
  const nearRoad = (x, z, pad) => { const l = roadGrid.get(Math.floor(x / RG) * 65536 + Math.floor(z / RG)); if (!l) return false; for (const [ax, az, bx, bz, hw] of l) if (segD(x, z, ax, az, bx, bz) < hw + pad) return true; return false; };
  const segX = (p, q, a, b) => { const d = (q[0] - p[0]) * (b[1] - a[1]) - (q[1] - p[1]) * (b[0] - a[0]); if (Math.abs(d) < 1e-9) return null; const t = ((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])) / d, u = ((a[0] - p[0]) * (q[1] - p[1]) - (a[1] - p[1]) * (q[0] - p[0])) / d; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])] : null; };
  const crossings = [];
  for (const [ax, az, bx, bz, hw, e] of roadSegs){
    for (let gx = Math.floor(Math.min(ax, bx) / GC); gx <= Math.floor(Math.max(ax, bx) / GC); gx++)
      for (let gz = Math.floor(Math.min(az, bz) / GC); gz <= Math.floor(Math.max(az, bz) / GC); gz++){
        const l = grid.get(gx * 65536 + gz); if (!l) continue;
        for (const i of l){
          const A = RIVER[i], Bm = RIVER[i + 1], X = segX([ax, az], [bx, bz], [A.x, A.z], [Bm.x, Bm.z]); if (!X) continue;
          if (crossings.some(c => Math.hypot(c.x - X[0], c.z - X[1]) < 12)) continue;
          const l2 = Math.hypot(bx - ax, bz - az) || 1;
          crossings.push({ x: X[0], z: X[1], dx: (bx - ax) / l2, dz: (bz - az) / l2, w: hw * 2, i, col: e.col });
        }
      }
  }

  // ---- cruce del ferrocarril (puente de fierro) ----
  let rail = null;
  if (railB && W){
    let prev = W(780, railB(780));
    for (let a = 781; a <= 900 && !rail; a++){
      const cur = W(a, railB(a));
      for (let i = Math.max(0, nearestSample(cur[0], cur[1]) - 30); i < Math.min(N - 1, nearestSample(cur[0], cur[1]) + 30); i++){
        const X = segX(prev, cur, [RIVER[i].x, RIVER[i].z], [RIVER[i + 1].x, RIVER[i + 1].z]);
        if (X){ const dx = cur[0] - prev[0], dz = cur[1] - prev[1], l = Math.hypot(dx, dz); rail = { x: X[0], z: X[1], dx: dx / l, dz: dz / l, i }; break; }
      }
      prev = cur;
    }
  }
  if (!rail) rail = { x: 1580.2, z: 1353.6, dx: .333, dz: .943, i: nearestSample(1580.2, 1353.6) };

  // span de cada puente sobre el cauce (a lo largo del camino)
  const spanOf = c => { const sm = RIVER[c.i]; const sn = Math.max(.35, Math.abs(c.dx * sm.tz - c.dz * sm.tx)); return { half: Math.max(sm.top[0], sm.top[1]) / sn + 1, sm }; };
  for (const c of crossings){ const { half } = spanOf(c); c.half = half; BRIDGE_GAPS.push([c.x, c.z, half + 6]); }
  { const { half } = spanOf(rail); rail.half = half; BRIDGE_GAPS.push([rail.x, rail.z, half + 6]); }
  const inGap = (x, z, pad = 0) => BRIDGE_GAPS.some(([gx, gz, gr]) => Math.hypot(x - gx, z - gz) < gr + pad);

  // ================= 1) Tapa invisible + barrancas + agua (por tramos de ~240 m para que se recorten fuera de cámara) =================
  // La tapa borra la profundidad sin mirar qué hay adelante, así que primero se marca (stencil) dónde el cauce está a la vista:
  // si hay una loma entre la cámara y el arroyo, ahí no se borra nada (antes el agua se veía a través de las lomas)
  const marcaMat = new THREE.ShaderMaterial({
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n#include <logdepthbuf_vertex>\n}',
    // un 10 % más cerca que la tapa real: el pasto que la cubre (unos cm más alto) no cuenta como "algo adelante"
    fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nvoid main(){ gl_FragColor = vec4(0.0);\n#ifdef USE_LOGDEPTHBUF\ngl_FragDepth = log2(max(1.0, vFragDepth * .9 - .2)) * logDepthBufFC * .5;\n#else\ngl_FragDepth = gl_FragCoord.z;\n#endif\n}',
    colorWrite: false, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
  });
  const capMat = new THREE.ShaderMaterial({
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc,
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); gl_FragDepth = 1.0; }',
    colorWrite: false, depthWrite: true, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide,
  });
  const bankMat = lam({ vertexColors: true });
  const uni = { uTime: { value: 0 }, uSky: { value: new THREE.Color(0x9fc4e0) }, uRocks: { value: Array.from({ length: 24 }, () => new THREE.Vector3(0, 0, -99)) }, uRockN: { value: 0 } };
  const waterMat = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0xb8c6c2, shininess: 70, transparent: true, depthWrite: false });
  waterMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aS; attribute vec2 aTan; varying vec4 vS; varying vec2 vTan; varying vec3 vWP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS; vTan = aTan; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uTime; uniform vec3 uSky; uniform vec3 uRocks[24]; uniform int uRockN;
varying vec4 vS; varying vec2 vTan; varying vec3 vWP;
float wH21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wVN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(wH21(i), wH21(i + vec2(1.0, 0.0)), f.x), mix(wH21(i + vec2(0.0, 1.0)), wH21(i + vec2(1.0, 1.0)), f.x), f.y); }
float wHt(vec2 p, float t, float fl){
  float h = wVN(vec2(p.x * .35 - t * fl * .35, p.y * .5)) * .5;
  h += wVN(vec2(p.x * .9 - t * fl * .9, p.y * 1.1 + t * .15)) * .3;
  h += wVN(vec2(p.x * 2.3 - t * fl * 2.1, p.y * 2.6 - t * .3)) * .2;
  return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float wv = vS.y, aw = abs(wv), wdet = vS.w, wfl = mix(.35, .62, wdet);
vec2 wp = vec2(vS.x, wv * vS.z);
float wh0 = wHt(wp, uTime, wfl), whx = wHt(wp + vec2(.15, 0.0), uTime, wfl), why = wHt(wp + vec2(0.0, .15), uTime, wfl);
vec2 wg = vec2(whx - wh0, why - wh0) / .15 * (.11 + .07 * wdet);
float foam = smoothstep(.78, 1.0, aw) * (.3 + .7 * wVN(vec2(vS.x * 1.3 - uTime * wfl * 1.4, wv * 6.0)));
foam += smoothstep(.64, .9, wVN(vec2(vS.x * .22 - uTime * wfl * .22, wv * 1.7))) * .2 * (.4 + wdet);
for (int k = 0; k < 24; k++){
  if (k >= uRockN) break;
  vec3 rk = uRocks[k]; float d = length(vWP.xz - rk.xy) - rk.z;
  if (d < 2.4){ float ring = .5 + .5 * sin(d * 7.0 - uTime * 3.5); foam += max(0.0, 1.0 - d / 2.4) * (.4 + .45 * ring); }
}
foam = clamp(foam, 0.0, 1.0);
vec3 wcol = mix(vec3(.19, .25, .21), vec3(.43, .40, .29), aw * aw);
diffuseColor.rgb = mix(wcol, vec3(.93, .94, .9), foam * .85);
diffuseColor.a = max(mix(.88, .6, aw * aw), foam);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 T = vec3(vTan.x, 0.0, vTan.y), Nn = vec3(-vTan.y, 0.0, vTan.x);
  vec3 wn = normalize(vec3(0.0, 1.0, 0.0) - T * wg.x - Nn * wg.y);
  normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }`)
      .replace('#include <opaque_fragment>', `{ float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
  outgoingLight = mix(outgoingLight, uSky * .85, fr * .55 * (1.0 - foam));
  diffuseColor.a = mix(diffuseColor.a, 1.0, fr * .45); }
#include <opaque_fragment>`);
  };
  anims.push(t => { uni.uTime.value = t % 3600; if (scene.fog) uni.uSky.value.copy(scene.fog.color); });

  // columnas laterales (de izquierda a derecha): borde, labio, barranca, agua, orilla, lecho, CENTRO, lecho, orilla, agua, barranca, labio, borde
  const COLS = []; for (let j = 6; j >= 1; j--) COLS.push([0, j]); COLS.push([0, 0]); for (let j = 1; j <= 6; j++) COLS.push([1, j]);
  const colBank = (sm, side, j, x, z) => {
    const n = .94 + .12 * Math.sin(x * .31 + z * .17) * Math.sin(x * .07 - z * .23);
    const sand = side ? sm.sandR : sm.sandL, d = sm.det;
    let c;
    if (j === 6) c = '#62803f';
    else if (j === 5) C.set(d > .5 ? '#5a7434' : '#5f7a3c').lerp(new THREE.Color('#a7946f'), sand * .6), c = null;
    else if (j === 4) C.set(d > .4 ? '#8a6a4a' : '#6e6a45').lerp(new THREE.Color('#bba98a'), sand), c = null;
    else if (j === 3) C.set('#6f5f45').lerp(new THREE.Color('#b8a682'), Math.max(sand, d * .55)), c = null;
    else if (j === 2) C.set('#5e5240').lerp(new THREE.Color('#9c8c6c'), sand * .7), c = null;
    else if (j === 1) c = '#4f4636';
    else c = '#463f31';
    if (c) C.set(c);
    return [C.r * n, C.g * n, C.b * n];
  };
  // posiciones con corrección de pliegues (en curvas cerradas el lado de adentro no retrocede)
  const colPos = (u, side) => {
    const out = new Float32Array(N * 2); let px = null, pz = null;
    for (let i = 0; i < N; i++){
      const sm = RIVER[i], uu = typeof u === 'function' ? u(sm) : u; let [x, z] = ptAt(sm, side, uu);
      if (px !== null){ const f = (x - px) * sm.tx + (z - pz) * sm.tz; if (f < .25){ x += sm.tx * (.25 - f); z += sm.tz * (.25 - f); } }
      out[i * 2] = x; out[i * 2 + 1] = z; px = x; pz = z;
    }
    return out;
  };
  const bankCols = COLS.map(([side, j]) => colPos(sm => sm.prof[side][j * 2], side));
  const waterL = colPos(sm => sm.we[0], 0), waterR = colPos(sm => sm.we[1], 1), waterC = colPos(0, 0);
  const capL = bankCols[0], capR = bankCols[12];

  const CH = 80;
  for (let i0 = 0; i0 < N - 1; i0 += CH){
    const i1 = Math.min(N - 1, i0 + CH), rows = i1 - i0 + 1;
    // barrancas + lecho
    { const P = [], Cc = [], I = [], nc = COLS.length;
      for (let i = i0; i <= i1; i++){
        const sm = RIVER[i];
        COLS.forEach(([side, j], c) => { const x = bankCols[c][i * 2], z = bankCols[c][i * 2 + 1]; P.push(x, sm.prof[side][j * 2 + 1], z); Cc.push(...colBank(sm, side, j, x, z)); });
      }
      for (let rI = 0; rI < rows - 1; rI++) for (let c = 0; c < nc - 1; c++){ const a = rI * nc + c, b = a + 1, d = a + nc, e = d + 1; I.push(a, d, b, b, d, e); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
      // que las caras miren hacia arriba (si el índice quedó al revés, se invierte)
      const nrm = g.attributes.normal.array; let up = 0; for (let k = 1; k < nrm.length; k += 3) up += nrm[k];
      if (up < 0){ for (let k = 0; k < I.length; k += 3){ const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } g.setIndex(I); g.computeVertexNormals(); }
      const m = new THREE.Mesh(g, bankMat); m.renderOrder = -7; m.receiveShadow = true; scene.add(m);
    }
    // tapa invisible (borra la profundidad del pasto encima del cauce)
    { const P = [], I = [];
      for (let i = i0; i <= i1; i++) P.push(capL[i * 2], TOP, capL[i * 2 + 1], capR[i * 2], TOP, capR[i * 2 + 1]);
      for (let rI = 0; rI < rows - 1; rI++){ const a = rI * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      const m = new THREE.Mesh(g, capMat); m.renderOrder = -8; scene.add(m);
      const mk = new THREE.Mesh(g, marcaMat); mk.renderOrder = -8.5; scene.add(mk);
    }
    // agua
    { const P = [], A = [], Tn = [], Nm = [], I = [];
      for (let i = i0; i <= i1; i++){
        const sm = RIVER[i], hwm = (sm.we[0] + sm.we[1]) / 2;
        for (const [arr, v] of [[waterL, 1], [waterC, 0], [waterR, -1]]){ P.push(arr[i * 2], sm.WY, arr[i * 2 + 1]); A.push(sm.s, v, hwm, sm.det); Tn.push(sm.tx, sm.tz); Nm.push(0, 1, 0); }
      }
      for (let rI = 0; rI < rows - 1; rI++) for (let c = 0; c < 2; c++){ const a = rI * 3 + c, b = a + 1, d = a + 3, e = d + 1; I.push(a, b, d, b, e, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nm, 3));
      g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aTan', new THREE.Float32BufferAttribute(Tn, 2)); g.setIndex(I);
      // el orden del índice: cara para arriba
      const p0 = new THREE.Vector3(P[0], P[1], P[2]), p1 = new THREE.Vector3(P[3], P[4], P[5]), p3 = new THREE.Vector3(P[9], P[10], P[11]);
      if (new THREE.Vector3().subVectors(p1, p0).cross(new THREE.Vector3().subVectors(p3, p0)).y < 0){ for (let k = 0; k < I.length; k += 3){ const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } g.setIndex(I); }
      const m = new THREE.Mesh(g, waterMat); m.receiveShadow = true; scene.add(m);
    }
  }

  // ================= helpers de geometría: todo lo estático se fusiona en pocas mallas =================
  const merger = () => {
    const P = [], Nn = [], Cc = [];
    return {
      add(geo, m, col){ const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); const p = g.attributes.position.array, n = g.attributes.normal.array; C.set(col); for (let k = 0; k < p.length; k++){ P.push(p[k]); Nn.push(n[k]); } for (let k = 0; k < p.length / 3; k++) Cc.push(C.r, C.g, C.b); g.dispose(); },
      geo(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); return g; },
      get empty(){ return !P.length; },
    };
  };
  const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(.5, .5, 1, 8);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sx = new THREE.Vector3();
  const box = (mg, x, y, z, sx, sy, sz, col, rx = 0, ry = 0, rz = 0, geo = BOX) => { M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Sx.set(sx, sy, sz)); mg.add(geo, M4, col); };
  // barra entre dos puntos (ancho w en el plano cuya normal es nrm, espesor t fuera del plano)
  const XA = new THREE.Vector3(), YA = new THREE.Vector3(), ZA = new THREE.Vector3();
  const bar = (mg, a, b, w, t, col, nrm = new THREE.Vector3(0, 0, 1)) => {
    ZA.subVectors(b, a); const len = ZA.length(); ZA.normalize();
    XA.crossVectors(nrm, ZA); if (XA.lengthSq() < 1e-6) XA.set(1, 0, 0); XA.normalize(); YA.crossVectors(ZA, XA);
    M4.makeBasis(XA, YA, ZA); M4.scale(Sx.set(w, t, len)); M4.setPosition(V.addVectors(a, b).multiplyScalar(.5)); mg.add(BOX, M4, col);
  };
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const misc = merger();   // muelle, troncos, raíces, puentes de hormigón, piedras de la orilla
  const groundAt = (x, z) => { const q = riverAt(x, z); return q ? q.ground : TOP; };

  // instancias por zonas de 300 m
  const instBuild = (geo, list, mat, cast = false) => {
    const tiles = new Map(), d = new THREE.Object3D();
    for (const e of list){ const k = Math.floor(e[0] / 300) + ',' + Math.floor(e[2] / 300); let l = tiles.get(k); if (!l) tiles.set(k, l = []); l.push(e); }
    for (const l of tiles.values()){
      const im = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((e, k) => { d.position.set(e[0], e[1], e[2]); d.rotation.set(e[6] || 0, e[7] || 0, e[8] || 0); d.scale.set(e[3], e[4], e[5]); d.updateMatrix(); im.setMatrixAt(k, d.matrix); im.setColorAt(k, C.set(e[9])); });
      im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true; scene.add(im);
    }
  };

  // ================= 2) Juncos / totoras en la orilla de todo el arroyo (muchos más frente al Monte) =================
  const reeds = [], heads = [], rocks = [], willows = [], wCrowns = [];
  const REED_COLS = ['#6f8a3a', '#7d9443', '#5f7a33', '#8a9a4c', '#9aa35a'];
  for (let i = 2; i < N - 2; i++){
    const sm = RIVER[i];
    for (let side = 0; side < 2; side++){
      const dens = lerp(.09, .55, sm.det) * (1 - (side ? sm.beachR : sm.beachL));
      if (rng() > dens) continue;
      const u0 = sm.we[side] + r(-.9, .5);
      const [cx, cz] = ptAt(sm, side, u0);
      if (inGap(cx, cz, -4) || nearRoad(cx, cz, 2)) continue;
      const n = Math.floor(r(5, 11));
      for (let k = 0; k < n; k++){
        const x = cx + r(-.9, .9), z = cz + r(-.9, .9), y = Math.max(groundAt(x, z), sm.WY - .4) - .05, h = r(.9, 2.0) * lerp(.9, 1.15, sm.det);
        reeds.push([x, y, z, r(.8, 1.3), h, r(.8, 1.3), r(-.18, .18), r(0, 6.3), r(-.18, .18), pk(REED_COLS)]);
        if (rng() < .22) heads.push([x, y + h * .78, z, 1, 1, 1, 0, 0, 0, pk(['#6b4a2c', '#5c3f26'])]);
      }
    }
  }
  instBuild(new THREE.ConeGeometry(.035, 1, 3).translate(0, .5, 0), reeds, lam({ side: THREE.DoubleSide }));
  instBuild(new THREE.CylinderGeometry(.045, .045, .24, 5), heads, lam());

  // ================= 3) Sauces llorones en las orillas (fuera del Monte y del pueblo) =================
  for (let i = 6; i < N - 6; i += Math.floor(r(9, 16))){
    const sm = RIVER[i], side = rng() < .5 ? 0 : 1, u = sm.top[side] + r(1.2, 4.5), [x, z] = ptAt(sm, side, u);
    if (inPoly(x, z, MONTE_POLY) || (inTownBox && inTownBox(x, z, 25)) || nearRoad(x, z, 6) || inGap(x, z, 4)) continue;
    if (rng() < .45) continue;
    const s = r(.8, 1.25), th = 2.6 * s;
    willows.push([x, 0, z, s, th, s, r(-.08, .08), r(0, 6.3), r(-.08, .08), pk(['#5a4632', '#4e3d2c', '#625040'])]);
    wCrowns.push([x, th, z, s * r(.9, 1.1), s * r(.95, 1.15), s * r(.9, 1.1), 0, r(0, 6.3), 0, pk(['#7f9a4a', '#8aa652', '#93ab5a', '#6f8d42'])]);
    addCol(x - .3 * s, z - .3 * s, x + .3 * s, z + .3 * s);
  }
  {
    const cg = merger(), m = new THREE.Matrix4();
    const dome = new THREE.IcosahedronGeometry(1.7, 1); m.compose(v3(0, 1.5, 0), new THREE.Quaternion(), v3(1.2, .7, 1.2)); cg.add(dome, m, '#ffffff');
    const skirt = new THREE.CylinderGeometry(1.7, 2.7, 3.4, 12, 3, true); const sp = skirt.attributes.position;
    for (let k = 0; k < sp.count; k++){ const y = sp.getY(k); if (y < 1.6) sp.setX(k, sp.getX(k) * (1 + .12 * Math.sin(k * 2.7))), sp.setZ(k, sp.getZ(k) * (1 + .12 * Math.cos(k * 1.9))); }
    skirt.computeVertexNormals(); m.compose(v3(0, .2, 0), new THREE.Quaternion(), v3(1, 1, 1)); cg.add(skirt, m, '#ffffff');
    instBuild(cg.geo(), wCrowns, lam({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }), true);
    instBuild(new THREE.CylinderGeometry(.16, .26, 1, 6).translate(0, .5, 0), willows, lam(), true);
  }

  // ================= 4) Tramo del Monte: toscas, troncos caídos, raíces, pajonal amarillo, playita con muelle y bote =================
  const detIdx = []; for (let i = 0; i < N; i++) if (RIVER[i].det > .45) detIdx.push(i);
  const rockFoam = [];
  const ROCK_COLS = ['#7b7466', '#8a8272', '#6c665a', '#958d7c', '#a09886'];
  for (const i of detIdx){
    const sm = RIVER[i];
    // toscas en el agua (con espuma alrededor) y en la orilla
    if (rng() < .05){
      const side = rng() < .5 ? 0 : 1, u = r(.25, .95) * sm.hw, [x, z] = ptAt(sm, side, u);
      if (!inGap(x, z, -2)){
        const n = Math.floor(r(1, 4));
        for (let k = 0; k < n; k++){ const rr = r(.35, .9), xx = x + r(-1, 1), zz = z + r(-1, 1); rocks.push([xx, sm.WY - rr * .35, zz, rr * r(1, 1.5), rr * r(.6, .9), rr * r(1, 1.4), r(0, 3), r(0, 6), r(0, 3), pk(ROCK_COLS)]); if (rockFoam.length < 24 && rng() < .7) rockFoam.push([xx, zz, rr * 1.1]); }
      }
    }
    for (let side = 0; side < 2; side++){
      if (rng() < .1){ const u = r(sm.we[side] - .3, sm.prof[side][8]), [x, z] = ptAt(sm, side, u); if (!inGap(x, z, -2)){ const rr = r(.2, .6); rocks.push([x, groundAt(x, z) + rr * .2, z, rr * 1.3, rr * .8, rr, r(0, 3), r(0, 6), 0, pk(ROCK_COLS)]); } }
      // pajonal amarillo (flores) y pasto alto en el labio y arriba de la barranca, como en las fotos
      if (rng() < .45){
        const u = r(sm.prof[side][8], sm.top[side] + 3), [x, z] = ptAt(sm, side, u);
        if (!inGap(x, z, 2) && !nearRoad(x, z, 1.5)){
          const n = Math.floor(r(2, 5));
          for (let k = 0; k < n; k++){ const xx = x + r(-1.4, 1.4), zz = z + r(-1.4, 1.4), w = r(.5, 1), h = r(.7, 1.5); tallGrass.add(xx, groundAt(xx, zz) - .03, zz, w, h, w, r(0, 6.3), rng() < .55 ? pk(['#c9b43a', '#d4bf44', '#b9a535', '#c2ad3c']) : pk(['#7f8f3e', '#8c9a48', '#6f8338'])); }
        }
      }
      // raíces colgando en la barranca alta del lado del Monte
      if (sm.det > .7 && rng() < .12 && (side ? sm.sandR : sm.sandL) < .3){
        const uTop = sm.prof[side][10], uF = sm.prof[side][8];
        for (let k = 0; k < 4; k++){
          const u1 = uTop + r(-.2, .3), [x1, z1] = ptAt(sm, side, u1), [x2, z2] = ptAt(sm, side, uF + r(-.3, .4));
          const a = v3(x1 + r(-.5, .5), sm.prof[side][11] - .02, z1 + r(-.5, .5)), b = v3(x2 + r(-.5, .5), sm.prof[side][9] + r(-.2, .4), z2 + r(-.5, .5));
          bar(misc, a, b, r(.05, .1), r(.05, .1), pk(['#5a4433', '#4a382a', '#6a5440']), v3(0, 1, 0));
        }
      }
    }
  }
  instBuild(new THREE.IcosahedronGeometry(1, 0), rocks, lam({ flatShading: true }), true);
  uni.uRockN.value = rockFoam.length; rockFoam.forEach(([x, z, rr], k) => uni.uRocks.value[k].set(x, z, rr));

  // troncos de eucalipto caídos desde la barranca del Monte, medio hundidos en el agua
  {
    let placed = 0;
    for (let tries = 0; tries < 400 && placed < 6; tries++){
      const i = detIdx[Math.floor(rng() * detIdx.length)]; if (i === undefined) break;
      const sm = RIVER[i]; if (sm.det < .75) continue;
      const side = (MONTE_POLY && inPoly(...ptAt(sm, 0, sm.top[0] + 4), MONTE_POLY)) ? 0 : 1;
      const [x0, z0] = ptAt(sm, side, sm.top[side] - .5), [x1, z1] = ptAt(sm, side, sm.hw * r(.1, .6));
      if (inGap(x0, z0, 4) || inGap(x1, z1, 4)) continue;
      const a = v3(x0, sm.prof[side][11] + .1, z0), b = v3(x1 + sm.tx * r(-3, 3), sm.WY - .15, z1 + sm.tz * r(-3, 3));
      const rad = r(.22, .34);
      bar(misc, a, b, rad * 2, rad * 2, pk(['#9f9684', '#8f8676', '#aba08e']), v3(0, 1, 0));
      // ramas secas
      for (let k = 0; k < 4; k++){ const t = r(.3, .95), p = v3().lerpVectors(a, b, t); bar(misc, p, v3(p.x + r(-1.6, 1.6), p.y + r(.3, 1.4), p.z + r(-1.6, 1.6)), .08, .08, '#7d7567', v3(0, 1, 0)); }
      rockFoam.length < 24 && (uni.uRocks.value[rockFoam.length].set(b.x, b.z, .8), rockFoam.push(0), uni.uRockN.value = rockFoam.length);
      placed++;
    }
  }

  // playita: muelle de madera y bote atado
  let boat = null;
  {
    const i = nearestSample(PLAYITA[0], PLAYITA[1]), sm = RIVER[i];
    const side = sm.beachL > sm.beachR ? 0 : 1, sg = side ? -1 : 1;
    const ang = Math.atan2(-(sm.nz * sg * -1), sm.nx * sg * -1);   // a lo largo: desde la orilla hacia el centro
    const uS = sm.we[side] + 1.6, uE = sm.hw * .25, [sx0, sz0] = ptAt(sm, side, uS), [sx1, sz1] = ptAt(sm, side, uE);
    const cx = (sx0 + sx1) / 2, cz = (sz0 + sz1) / 2, L = Math.hypot(sx1 - sx0, sz1 - sz0), dy = sm.WY + .55;
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ang; scene.add(g);
    const dm = merger();
    for (let x = -L / 2 + .1; x < L / 2; x += .32) box(dm, x, dy, 0, .26, .05, 1.8, pk(['#8b6a48', '#7d5e40', '#94744f', '#6f5238']));
    for (const z of [-.8, .8]) { box(dm, 0, dy - .1, z, L, .14, .12, '#5d4430'); for (let x = -L / 2 + .2; x <= L / 2; x += 1.8) box(dm, x, (dy + sm.WY - sm.depth) / 2, z, .16, dy - (sm.WY - sm.depth) + .2, .16, '#4f3a29', 0, 0, 0, CYL); }
    const mesh = new THREE.Mesh(dm.geo(), lam({ vertexColors: true })); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
    const c = Math.cos(ang), s = Math.sin(ang);
    addFloorOBB(cx, cz, L / 2, .95, ang, dy + .03);
    // bote de chapa/madera al costado del muelle
    const bg = new THREE.Group(); const bm = merger();
    box(bm, 0, .12, 0, 3.6, .18, 1.2, '#2f5d7c'); for (const z of [-.6, .6]) box(bm, 0, .38, z, 3.6, .5, .07, '#3a6f92');
    box(bm, 1.85, .38, 0, .1, .5, 1.1, '#3a6f92'); box(bm, -1.95, .4, 0, .5, .55, .5, '#3a6f92', 0, 0, .6);
    box(bm, 0, .55, 0, .3, .05, 1.1, '#8b6a48'); box(bm, -.9, .55, 0, .3, .05, 1.1, '#8b6a48'); box(bm, 1.85, .66, 0, .12, .06, 1.2, '#e9e4d6');
    box(bm, .3, .62, .35, 2.2, .05, .08, '#c8b48a', 0, .25, .15); box(bm, .2, .62, -.35, 2.2, .05, .08, '#c8b48a', 0, -.3, -.12);   // remos
    const bmesh = new THREE.Mesh(bm.geo(), lam({ vertexColors: true })); bmesh.castShadow = true; bg.add(bmesh);
    const bx0 = cx + c * (L * .15) + s * 1.9, bz0 = cz - s * (L * .15) + c * 1.9;
    bg.position.set(bx0, sm.WY - .12, bz0); bg.rotation.y = ang + .12; scene.add(bg); boat = { g: bg, y: sm.WY - .12, ry: ang + .12 };
    // soga del bote al muelle
    bar(misc, v3(bx0 - c * 1.6, sm.WY + .45, bz0 + s * 1.6), v3(cx + c * (L * .05) + s * .85, dy + .05, cz - s * (L * .05) + c * .85), .03, .03, '#c9b892', v3(0, 1, 0));
    mapLabels.push([sx1, sz1, 'Muelle']);
  }

  // ================= 5) Camalotes que bajan flotando por el tramo del Monte =================
  const floats = [];
  if (detIdx.length > 20){
    const fg = merger(), m = new THREE.Matrix4();
    const leaf = new THREE.SphereGeometry(.5, 7, 4);
    for (let k = 0; k < 7; k++){ m.compose(v3(r(-.7, .7), .04, r(-.7, .7)), new THREE.Quaternion(), v3(r(.5, .9), .28, r(.5, .9))); fg.add(leaf, m, pk(['#4f7d35', '#5b8a3c', '#47712f'])); }
    for (let k = 0; k < 3; k++){ m.compose(v3(r(-.4, .4), .28, r(-.4, .4)), new THREE.Quaternion(), v3(.12, .2, .12)); fg.add(BOX, m, '#a58bd0'); }
    const sA = RIVER[detIdx[0]].s, sB = RIVER[detIdx[detIdx.length - 1]].s, NF = 22;
    const im = new THREE.InstancedMesh(fg.geo(), lam({ vertexColors: true }), NF); im.frustumCulled = false; scene.add(im);
    for (let k = 0; k < NF; k++) floats.push({ s: r(sA, sB), off: r(-.6, .6), sc: r(.7, 1.6), ph: r(0, 6.3), sp: r(.85, 1.15) });
    const d = new THREE.Object3D(); let last = 0;
    const detMid = RIVER[detIdx[detIdx.length >> 1]];
    const detR2 = Math.max(280, Math.hypot(RIVER[detIdx[0]].x - detMid.x, RIVER[detIdx[0]].z - detMid.z) + 180) ** 2;
    anims.push((t, dt) => {
      if (ctx.camera) {
        const dx = ctx.camera.position.x - detMid.x, dz = ctx.camera.position.z - detMid.z;
        if (dx * dx + dz * dz > detR2) return;
      }
      dt = Math.min(dt || .016, .1); if (t - last < .03) return; const step = Math.min(.2, t - last || dt); last = t;
      floats.forEach((f, k) => {
        f.s += .5 * f.sp * step; if (f.s > sB) f.s = sA;
        const fi = Math.max(0, Math.min(N - 2, Math.floor(f.s / STEP))), ft = f.s / STEP - fi, a = RIVER[fi], b = RIVER[fi + 1];
        const x = lerp(a.x, b.x, ft), z = lerp(a.z, b.z, ft), hw = lerp(a.hw, b.hw, ft) * .8, off = f.off + .15 * Math.sin(t * .2 + f.ph);
        d.position.set(x + a.nx * off * hw, lerp(a.WY, b.WY, ft) + .02 * Math.sin(t * 1.3 + f.ph), z + a.nz * off * hw);
        d.rotation.set(0, f.ph + t * .05, 0); d.scale.setScalar(f.sc); d.updateMatrix(); im.setMatrixAt(k, d.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      if (boat){ boat.g.position.y = boat.y + .05 * Math.sin(t * 1.1); boat.g.rotation.z = .03 * Math.sin(t * .9); boat.g.rotation.y = boat.ry + .04 * Math.sin(t * .3); }
    });
  }

  // ================= 6) Puentes de hormigón donde calles y caminos cruzan el arroyo =================
  for (const c of crossings){
    const ang = Math.atan2(-c.dz, c.dx), half = c.half, w = c.w + .8, sm = RIVER[c.i];
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const g = new THREE.Group(); g.position.set(c.x, 0, c.z); g.rotation.y = ang; scene.add(g);
    const bmg = merger();
    box(bmg, 0, -.4, 0, half * 2 + 2, .78, w, '#9d998f');               // losa (arriba queda justo debajo de la calle)
    box(bmg, 0, -.82, 0, half * 2 + 2, .08, w - .3, '#86827a');
    for (const x of [-half * .35, half * .35]) for (const z of [-w * .3, w * .3]) box(bmg, x, (sm.WY - sm.depth - .2 - .8) / 2, z, .6, -.8 - (sm.WY - sm.depth - .2), .6, '#8f8b82', 0, 0, 0, CYL);
    for (const x of [-half - .5, half + .5]) box(bmg, x, (sm.WY - .5 + .01) / 2, 0, 1.6, .01 - (sm.WY - .5), w + .6, '#8a867c');
    const nearAv9 = Math.hypot(c.x - 775, c.z - 1300) < 30;
    if (!nearAv9) for (const z of [-(w / 2 - .05), w / 2 - .05]){
      box(bmg, 0, .32, z, half * 2 + 2, .62, .25, '#b0aca2');
      for (let x = -half - .8; x <= half + .8; x += 2.4) box(bmg, x, .32, z, .3, .7, .3, '#a19d94');
      const lx = c.x + sn * z, lz = c.z + cs * z; const b = addColOBB(lx, lz, half + 1, .2, ang, .9); if (b) b.minY = -.1;
    }
    const m = new THREE.Mesh(bmg.geo(), lam({ vertexColors: true })); m.castShadow = true; m.receiveShadow = true; g.add(m);
    addFloorOBB(c.x, c.z, half + 1, w / 2, ang, .015); addDeck(c.x, c.z, half + 1, w / 2 + .3, ang, .015);
  }

  // ================= 7) PUENTE DE FIERRO del ferrocarril (reticulado Pratt remachado, fotos) =================
  {
    const sm = RIVER[rail.i], ang = Math.atan2(-rail.dz, rail.dx), cs = Math.cos(ang), sn = Math.sin(ang);
    const L = Math.min(26, Math.max(22, rail.half * 2 - 3.5)), NP = 7, p = L / NP, H = 6.3, ZT = 2.7, bedY = sm.WY - sm.depth;   // proporciones de las fotos (7 paneles)
    const g = new THREE.Group(); g.position.set(rail.x, 0, rail.z); g.rotation.y = ang; scene.add(g);
    const tm = merger(), RUST = ['#5a3426', '#673d2b', '#4f2f22', '#6e4530', '#5f3a2a'];
    const rc = () => pk(RUST);
    const BOT = -.55, BTOP = .42;     // cordón inferior: viga de alma llena (donde va el cartel fundido)
    for (const zs of [-ZT, ZT]){
      const nrm = v3(0, 0, 1);
      box(tm, 0, (BOT + BTOP) / 2, zs, L + .6, BTOP - BOT, .2, rc());                        // alma de la viga
      box(tm, 0, BTOP + .03, zs, L + .6, .06, .5, rc()); box(tm, 0, BOT - .03, zs, L + .6, .06, .5, rc());   // alas
      box(tm, -L * .18, -.05, zs + Math.sign(zs) * .11, 1.6, .22, .02, '#3d2419');            // placa fundida del fabricante
      for (let x = -L / 2; x <= L / 2 + .01; x += 1.2) box(tm, x, (BOT + BTOP) / 2, zs + Math.sign(zs) * .11, .08, BTOP - BOT - .05, .03, rc());   // cubrejuntas/rigidizadores
      box(tm, 0, H, zs, L - 2 * p + .5, .42, .52, rc());                                      // cordón superior (cajón)
      box(tm, 0, H + .23, zs, L - 2 * p + .5, .04, .62, rc());
      // postes extremos inclinados (los anchos y remachados de las fotos)
      for (const sg of [-1, 1]){
        const a = v3(sg * (L / 2 - .1), BTOP - .1, zs), b = v3(sg * (L / 2 - p), H + .1, zs);
        bar(tm, a, b, .5, .62, rc(), nrm);
        const mid = v3().lerpVectors(a, b, .5), dir = v3().subVectors(b, a).normalize();
        for (let k = -4; k <= 4; k++){ const q = v3().addScaledVector(dir, k * .75).add(mid); bar(tm, v3(q.x - .02, q.y, zs - .32), v3(q.x + .02, q.y, zs - .32), .04, .5, '#4a2b1f'); }   // tapajuntas
      }
      // montantes de celosía (dos alas y zigzag)
      for (let k = 1; k < NP; k++){
        const x = -L / 2 + k * p;
        for (const dx of [-.17, .17]) box(tm, x + dx, (BTOP + H) / 2, zs, .09, H - BTOP, .34, rc());
        let up = true;
        for (let y = BTOP + .1; y < H - .45; y += .42){ bar(tm, v3(x + (up ? -.15 : .15), y, zs), v3(x + (up ? .15 : -.15), y + .42, zs), .05, .3, rc(), nrm); up = !up; }
        box(tm, x, BTOP + .25, zs, .55, .5, .4, rc());   // cartela de nudo
      }
      // diagonales (pares de planchuelas) que bajan hacia el centro, y contradiagonales en los paneles del medio (las X de las fotos)
      for (let k = 0; k < NP; k++){
        const xa = -L / 2 + k * p, xb = xa + p, left = (k + .5) < NP / 2;
        if (k === 0 || k === NP - 1) continue;   // los extremos los cubre el poste inclinado
        const dzs = [-.09, .09];
        for (const dz of dzs){
          if (left) bar(tm, v3(xa, H - .2, zs + dz), v3(xb, BTOP + .2, zs + dz), .17, .045, rc(), nrm);
          else bar(tm, v3(xb, H - .2, zs + dz), v3(xa, BTOP + .2, zs + dz), .17, .045, rc(), nrm);
          if (k >= 2 && k <= NP - 3){
            if (left) bar(tm, v3(xb, H - .2, zs + dz * 1.6), v3(xa, BTOP + .2, zs + dz * 1.6), .1, .035, rc(), nrm);
            else bar(tm, v3(xa, H - .2, zs + dz * 1.6), v3(xb, BTOP + .2, zs + dz * 1.6), .1, .035, rc(), nrm);
          }
        }
      }
      // diagonal del primer panel (del pie del poste extremo al primer montante)
    }
    // vigas transversales de celosía arriba (portales y puntales) + riostras en X entre cordones superiores
    for (let k = 1; k < NP; k++){
      const x = -L / 2 + k * p, portal = k === 1 || k === NP - 1, h = portal ? .9 : .7, yb = H - .2 - h;
      box(tm, x, H - .12, 0, .3, .16, ZT * 2, rc()); box(tm, x, yb, 0, .3, .14, ZT * 2, rc());
      let up = true; const n = Math.round(ZT * 2 / .55);
      for (let j = 0; j < n; j++){ const z0 = -ZT + j * (ZT * 2 / n), z1 = z0 + ZT * 2 / n; bar(tm, v3(x, up ? yb : H - .12, z0), v3(x, up ? H - .12 : yb, z1), .05, .18, rc(), v3(1, 0, 0)); bar(tm, v3(x, up ? H - .12 : yb, z0), v3(x, up ? yb : H - .12, z1), .05, .18, rc(), v3(1, 0, 0)); up = !up; }
      // cartelas/escuadras de los portales
      if (portal || k % 2 === 0) for (const zs of [-ZT, ZT]) bar(tm, v3(x, yb - (portal ? 1.3 : .9), zs), v3(x, yb, zs - Math.sign(zs) * (portal ? 1.1 : .8)), .12, .1, rc(), v3(1, 0, 0));
      if (k < NP - 1){ const x2 = x + p; bar(tm, v3(x, H + .05, -ZT), v3(x2, H + .05, ZT), .05, .05, '#3e2a20', v3(0, 1, 0)); bar(tm, v3(x, H + .05, ZT), v3(x2, H + .05, -ZT), .05, .05, '#3e2a20', v3(0, 1, 0)); }
    }
    // piso: vigas transversales, largueros, durmientes de puente, rieles, tablones del medio y guardarrieles de madera
    for (let k = 0; k <= NP; k++) box(tm, -L / 2 + k * p, -.3, 0, .3, .55, ZT * 2 + .2, rc());
    for (const z of [-.75, .75]){ box(tm, 0, -.18, z, L + .4, .5, .22, rc()); box(tm, 0, .06, z, L + .4, .05, .42, rc()); }
    for (let x = -L / 2 - 1.5; x <= L / 2 + 1.5; x += .5) box(tm, x, .18, 0, .22, .18, 2.7, pk(['#6a5643', '#5d4a39', '#76604a', '#544232']));
    for (const z of [-.75, .75]){ box(tm, 0, .31, z, L + 3.5, .08, .07, '#5b4a3e'); box(tm, 0, .36, z, L + 3.5, .03, .1, '#8d8f92'); }
    for (const z of [-.36, 0, .36]) box(tm, 0, .285, z, L + 3, .03, .3, pk(['#8a7660', '#7c6a56', '#968069']));
    for (const z of [-1.28, 1.28]) box(tm, 0, .33, z, L + 3, .14, .2, '#5e4a38');
    // estribos de ladrillo con coronamiento de hormigón y los bloques de las puntas (fotos)
    for (const sg of [-1, 1]){
      const xc = sg * (L / 2 + .2);
      box(tm, xc, (BOT - .02 + bedY - .4) / 2, 0, 3.2, BOT - .02 - (bedY - .4), ZT * 2 + 1.6, '#8d5b43');
      box(tm, xc, BOT - .1, 0, 3.4, .16, ZT * 2 + 1.8, '#a9a59b');
      for (const zs of [-1, 1]){
        box(tm, xc + sg * .4, (bedY - .4 + 1.05) / 2, zs * (ZT + 1.25), 2.4, 1.05 - (bedY - .4), 1.1, '#8a5741');
        box(tm, xc + sg * .4, 1.12, zs * (ZT + 1.25), 2.6, .14, 1.25, '#a9a59b');
        // aleros (muros en ala) hacia la barranca
        box(tm, xc + sg * 2.2, (bedY + .2) / 2 - .1, zs * (ZT + 1.9), 3.2, -(bedY + .2), .45, '#86553f', 0, zs * sg * .45, 0);
      }
      // losas de hormigón rotas tiradas al costado (fotos)
      box(tm, xc + sg * 3.2, .1, -ZT - 3.2, 2.2, .3, 1.6, '#a8a397', .12, .4, .08); box(tm, xc + sg * 2.5, .05, ZT + 3.4, 1.8, .25, 1.3, '#9e998d', -.1, -.3, .05);
    }
    const tmesh = new THREE.Mesh(tm.geo(), lam({ vertexColors: true })); tmesh.castShadow = true; tmesh.receiveShadow = true; g.add(tmesh);

    // grafitis en los postes extremos (como en las fotos)
    if (typeof document !== 'undefined'){
      const TAGS = [['DEA', '♥'], ['TE AMO', 'J+M'], ['LOS PIBES', '2019'], ['PEYRANO', '★']];
      TAGS.forEach((tags, n) => {
        const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512; const x2 = cv.getContext('2d');
        x2.clearRect(0, 0, 128, 512); x2.translate(64, 256); x2.rotate(-Math.PI / 2);
        x2.font = 'bold 46px "Comic Sans MS", cursive'; x2.textAlign = 'center'; x2.lineWidth = 3;
        x2.strokeStyle = n % 2 ? '#f4f1ea' : '#e8e2d4'; x2.fillStyle = 'rgba(0,0,0,0)';
        x2.strokeText(tags[0], -40, -8); x2.font = 'bold 34px "Comic Sans MS", cursive'; x2.fillStyle = n === 2 ? '#e6d24a' : '#efeae0'; x2.fillText(tags[1], 120, 34);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const sgx = n < 2 ? -1 : 1, zs = n % 2 ? ZT : -ZT;
        const a = v3(sgx * (L / 2 - .1), BTOP - .1, zs), b = v3(sgx * (L / 2 - p), H + .1, zs), dir = v3().subVectors(b, a).normalize();
        const out = v3(-dir.y, dir.x, 0); if (out.x * sgx < 0) out.negate();
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(.58, 2.2), lam({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        const Xb = v3().crossVectors(dir, out); M4.makeBasis(Xb, dir, out); mesh.quaternion.setFromRotationMatrix(M4);
        mesh.position.copy(v3().lerpVectors(a, b, .25)).addScaledVector(out, .26); g.add(mesh);
      });
    }
    // colisiones: costados del reticulado (solo a la altura del puente: por abajo se pasa nadando), piso caminable y estribos
    const toW = (lx, lz) => [rail.x + lx * cs + lz * sn, rail.z - lx * sn + lz * cs];
    for (const zs of [-ZT, ZT]){ const [wx, wz] = toW(0, zs); const b = addColOBB(wx, wz, L / 2 + .3, .3, ang, H + .5); if (b) b.minY = BOT - .1; }
    addFloorOBB(rail.x, rail.z, rail.half - .6, 1.08, ang, .3); addDeck(rail.x, rail.z, rail.half - .6, 1.5, ang, .3);   // solo el ancho de los durmientes (con el margen de los pies queda ~1,3 m por lado), hasta el borde de la barranca
    for (const sg of [-1, 1]) for (const zs of [-1, 1]){ const [wx, wz] = toW(sg * (L / 2 + .6), zs * (ZT + 1.25)); addColOBB(wx, wz, 1.3, .6, ang, 1.2); }
    mapLabels.push([rail.x, rail.z + 14, 'Puente de fierro']);
  }

  if (!misc.empty){ const m = new THREE.Mesh(misc.geo(), lam({ vertexColors: true })); m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  // Todo lo del Arroyo del Medio (cauce, marca stencil, tapa, agua, puentes, muelle, bote, sauces, toscas) queda fijo a cota 0 del canal
  for (let i = _arroyoStart; i < scene.children.length; i++){
    scene.children[i].traverse(o => { o.userData.noRelief = true; });
  }
}
