// Sendero del Arroyo: huella de tierra abandonada que bordea el Arroyo del Medio de una punta a la otra del Monte de Eucaliptus
// (arranca en Av. 9 de Julio al lado del puente, pasa por la playita y termina en la punta sur, donde llega la avenida central).
// Los demás caminos internos del Monte (trazas reales de OpenStreetMap) usan el mismo estilo: huella angosta, torcida, con pozos y lomos.
// Acá está solo la traza y el relieve (sin THREE): lo usan el dibujo (blocks/monte_sendero.js) y la física (a pie y en auto).
import { RIVER, riverAt } from './arroyo.js';

const wob = (s, k) => Math.sin(s * .031 + k) * .5 + Math.sin(s * .083 + 2.3 * k) * .32 + Math.sin(s * .19 + 4.1 * k) * .18;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const I0 = 2224, I1 = 2524, SIDE = 1;      // muestras del arroyo frente al Monte; el lado 1 es la margen del Monte (Santa Fe)
const CLEAR = 3.4;                         // distancia mínima del eje de la huella al borde de la barranca

function resample(P, step){
  const out = [P[0].slice()]; let acc = 0;
  for (let i = 1; i < P.length; i++){
    const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az); if (l < 1e-6) continue;
    let d = step - acc;
    while (d <= l){ out.push([ax + (bx - ax) * d / l, az + (bz - az) * d / l]); d += step; }
    acc = l - (d - step);
  }
  return out;
}
// aleja un punto del cauce hasta que quede a `pad` m del borde de la barranca
function pushOut(p, pad){
  for (let k = 0; k < 8; k++){
    const q = riverAt(p[0], p[1], pad); if (!q) return;
    const a = RIVER[q.i], d = q.top + pad - q.u + .05;
    let dx = p[0] - a.x, dz = p[1] - a.z; const l = Math.hypot(dx, dz) || 1;
    p[0] += dx / l * d; p[1] += dz / l * d;
  }
}
function buildTrace(){
  let P = [];
  for (let i = I0; i <= I1; i += 3){
    const s = RIVER[i]; if (!s) return [];
    const u = s.top[SIDE] + 5.6 + 1.9 * wob(i * 3, 1.7), p = [s.x - s.nx * u, s.z - s.nz * u];
    if (riverAt(p[0], p[1], CLEAR - .6)) continue;      // en las curvas cerradas el paralelo se pliega: esos puntos se saltean
    const last = P[P.length - 1];
    if (last && (p[0] - last[0]) * s.tx + (p[1] - last[1]) * s.tz < 1.5) continue;
    P.push(p);
  }
  P = [[765.5, 1270.5], [774, 1273.5], ...P, [1519, 1330], [1523.6, 1318]];
  P = resample(P, 2);
  for (let it = 0; it < 26; it++){                       // curvas suaves, siempre del lado seco
    for (let i = 1; i < P.length - 1; i++){ P[i][0] += ((P[i - 1][0] + P[i + 1][0]) / 2 - P[i][0]) * .5; P[i][1] += ((P[i - 1][1] + P[i + 1][1]) / 2 - P[i][1]) * .5; }
    for (let i = 4; i < P.length - 4; i++) pushOut(P[i], CLEAR);
  }
  return resample(P, 1);
}

// caminos internos reales: [puntos, medio ancho, cuánto serpentea]
const PATHS = {
  cross: [[[1007.7,601.0],[1025.8,609.8],[1047.7,626.0],[1057.3,633.0],[1059.8,645.3],[1065.3,860.1],[1062.0,889.7],[1066.8,1242.0]], 2.3, 2.1],   // atraviesa el Monte hasta la playita
  spine: [[[1065.3,860.1],[1351.2,959.5],[1380.8,975.1],[1407.1,1012.6],[1431.4,1056.0],[1474.0,1139.2],[1504.2,1214.8],[1523.2,1261.4],[1526.7,1284.9],[1521.2,1307.8],[1527.5,1335.7]], 2.25, 1.7],   // camino del medio hasta la punta sur
  east:  [[[1057.3,633.0],[1117.2,682.3],[1215.0,770.6],[1306.3,869.4],[1360.4,941.8],[1365.7,953.5],[1380.8,975.1]], 2.1, .7],   // borde este
  nw:    [[[1065.3,860.1],[894.3,805.2]], 1.8, 2],      // ramal interno hacia el NO
  ne:    [[[1027.5,574.4],[1040.9,576.9],[1117.8,635.6],[1179.3,682.7]], 1.95, .6],   // acceso secundario NE
};
const smooth = (P, n) => { for (let it = 0; it < n; it++) for (let i = 1; i < P.length - 1; i++){ P[i][0] += ((P[i - 1][0] + P[i + 1][0]) / 2 - P[i][0]) * .5; P[i][1] += ((P[i - 1][1] + P[i + 1][1]) / 2 - P[i][1]) * .5; } };
const nrmOf = P => P.map((_, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(P.length - 1, i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });

let seed = 0x3c91b7d5;
const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const GC = 12, key = (a, b) => a * 65536 + b;

// Camino: puntos cada 1 m (P), normales (NRM), medio ancho que cambia todo el tiempo (HW), pozos y altura H(s, u)
function makeTrail(id, P, hw0){
  const N = P.length, ph = id.length * 1.9 + hw0 * 7, NRM = nrmOf(P);
  const HW = P.map((_, i) => hw0 * (1 + .215 * wob(i, 3.3)));
  // pozos: [posición a lo largo, costado, radio, profundidad, con agua]
  const POZOS = [];
  for (let s = 14; s < N - 14; s += 5 + rng() * 13){
    const big = rng() < .36;
    POZOS.push([s, (rng() < .5 ? -1 : 1) * (.35 + rng() * .6), big ? 1.15 + rng() * .5 : .6 + rng() * .4, big ? .3 : .2, big && rng() < .75]);
  }
  const cells = Array.from({ length: Math.ceil(N / 8) + 1 }, () => []);
  for (const p of POZOS) for (let c = Math.floor((p[0] - p[2] * 1.5) / 8); c <= Math.floor((p[0] + p[2] * 1.5) / 8); c++) cells[Math.max(0, c)]?.push(p);
  // altura a `s` metros del comienzo y `u` metros del eje (los bordes se hunden en el pasto: contorno irregular, nada recto)
  const H = (s, u) => {
    const i = Math.max(0, Math.min(N - 1, Math.round(s))), k = Math.abs(u) / HW[i];
    if (k >= 1.25) return -.12;
    const ends = Math.min(sstep(0, 9, s), sstep(0, 9, N - 1 - s));
    let h = .15 + .055 * wob(s * 2.1, 5.2 + (id === 'arroyo' ? 0 : ph)) + .03 * Math.sin(s * .9 + u * 1.7) + .02 * Math.sin(s * 2.3 - u * 2.9);
    h -= .085 * Math.exp(-(((Math.abs(u) - .82) / .34) ** 2));                     // las dos huellas gastadas por las ruedas
    for (const [ps, pu, pr, pd] of cells[Math.max(0, Math.min(cells.length - 1, Math.floor(s / 8)))]){
      const d = Math.hypot(s - ps, u - pu) / pr;
      if (d < 1) h -= pd * (1 - d * d) ** 2; else if (d < 1.5) h += .035 * Math.sin((d - 1) * 2 * Math.PI);   // borde levantado
    }
    h = Math.max(.022, h * (.35 + .65 * ends));
    return h + (-.12 - h) * sstep(.62, 1.12 + .13 * Math.sin(s * 1.3 + Math.sign(u) * 2), k);
  };
  const grid = new Map();
  for (let i = 0; i < N; i++) for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++){
    const k = key(Math.floor(P[i][0] / GC) + gx, Math.floor(P[i][1] / GC) + gz); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i);
  }
  // { s, u, d } del punto respecto del camino (o null si está a más de ~12 m)
  const at = (x, z) => {
    const l = grid.get(key(Math.floor(x / GC), Math.floor(z / GC))); if (!l) return null;
    let b = -1, bd = 1e9;
    for (const i of l){ const d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (d < bd){ bd = d; b = i; } }
    const n = NRM[b], dx = x - P[b][0], dz = z - P[b][1], ds = dx * n[1] - dz * n[0];
    return { s: b + ds, u: dx * n[0] + dz * n[1], d: Math.sqrt(bd), over: (b === 0 && ds < -.6) || (b === N - 1 && ds > .6) };
  };
  return { id, P, HW, NRM, POZOS, H, at, hw0, map: P.filter((_, i) => i % 5 === 0 || i === N - 1) };
}

export const TRAILS = [makeTrail('arroyo', buildTrace(), 1.95)];
for (const id of ['cross', 'spine', 'east', 'nw', 'ne']){
  const [pts, hw, wander] = PATHS[id];
  let P = resample(pts, 2); P.push(pts[pts.length - 1].slice());
  // las puntas arrancan justo sobre el camino del que salen
  for (const e of [0, P.length - 1]){ let b = null, bd = 12; for (const t of TRAILS) if (t.id !== 'arroyo') for (const q of t.P){ const d = Math.hypot(q[0] - P[e][0], q[1] - P[e][1]); if (d < bd){ bd = d; b = q; } } if (b) P[e] = b.slice(); }
  smooth(P, 30);
  const nr = nrmOf(P), L = P.length * 2;
  P = P.map((p, i) => { const s = i * 2, o = wander * wob(s * .8, 2.9 + id.length * 1.3 + hw) * Math.min(sstep(4, 34, s), sstep(4, 34, L - s)); return [p[0] + nr[i][0] * o, p[1] + nr[i][1] * o]; });
  P = resample(P, 1);
  const cut = P.findIndex(p => riverAt(p[0], p[1], 2.4)); if (cut > 0) P = P.slice(0, cut);   // no se mete en el cauce
  TRAILS.push(makeTrail(id, P, hw));
}
export const TRAIL = Object.fromEntries(TRAILS.map(t => [t.id, t]));

// altura del piso en cualquier huella del Monte, o -1 si (x, z) no está arriba de ninguna
export function senderoY(x, z){
  let y = -1;
  for (const t of TRAILS){ const q = t.at(x, z); if (!q || q.d > 3.2 || q.over) continue; const h = t.H(q.s, q.u); if (h > -.03 && h > y) y = h; }
  return y;
}
// ¿hay alguna huella a menos de ~24 m? (los autos cambian ahí al piso con relieve)
const NC = 24, nearSet = new Set();
for (const t of TRAILS) for (const p of t.P) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) nearSet.add(key(Math.floor(p[0] / NC) + a, Math.floor(p[1] / NC) + b));
export const nearTrail = (x, z) => nearSet.has(key(Math.floor(x / NC), Math.floor(z / NC)));

// Límite "de adentro" del bosque: los caminos que lo rodean (este, punta sur y arroyo) y, donde no hay camino, el alambrado (oeste y norte)
export const BOSQUE = (() => {
  const thin = (P, n) => P.filter((_, i) => i % n === 0 || i === P.length - 1), e = TRAIL.east.P, end = e[e.length - 1], sp = TRAIL.spine.P;
  let k = 0, bd = 1e9; sp.forEach((p, i) => { const d = Math.hypot(p[0] - end[0], p[1] - end[1]); if (d < bd){ bd = d; k = i; } });
  return [[881.2, 1273.1], [879.9, 979.5], [878.4, 613.7], [974.3, 632.6], [1026.0, 600.5], ...thin(e, 9), ...thin(sp.slice(k + 5), 9), ...thin(TRAIL.arroyo.P.filter(p => p[0] > 889), 9).reverse()];
})();
