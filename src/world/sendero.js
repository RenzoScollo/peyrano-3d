// Sendero del Arroyo: huella de tierra abandonada que bordea el Arroyo del Medio de una punta a la otra del Monte de Eucaliptus
// (arranca en Av. 9 de Julio al lado del puente, pasa por la playita y termina en la punta sur, donde llega la avenida central).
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

// puntos cada 1 m: posición, normal y medio ancho (cambia todo el tiempo: se angosta donde la come el yuyo)
export const SENDERO = buildTrace();
const N = SENDERO.length;
export const SENDERO_HW = SENDERO.map((_, i) => 1.95 + .42 * wob(i, 3.3));
export const SENDERO_NRM = SENDERO.map((_, i) => { const a = SENDERO[Math.max(0, i - 2)], b = SENDERO[Math.min(N - 1, i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });

// pozos: [posición a lo largo, costado, radio, profundidad, con agua]
let seed = 0x3c91b7d5;
const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const SENDERO_POZOS = [];
for (let s = 14; s < N - 14; s += 5 + rng() * 13){
  const big = rng() < .36;
  SENDERO_POZOS.push([s, (rng() < .5 ? -1 : 1) * (.35 + rng() * .6), big ? 1.15 + rng() * .5 : .6 + rng() * .4, big ? .3 : .2, big && rng() < .75]);
}
const pozosAt = Array.from({ length: Math.ceil(N / 8) + 1 }, () => []);
for (const p of SENDERO_POZOS) for (let c = Math.floor((p[0] - p[2] - 1) / 8); c <= Math.floor((p[0] + p[2] + 1) / 8); c++) pozosAt[Math.max(0, c)]?.push(p);

// altura de la huella a `s` metros del comienzo y `u` metros del eje (los bordes se hunden en el pasto: contorno irregular, nada recto)
export function senderoH(s, u){
  const i = Math.max(0, Math.min(N - 1, Math.round(s))), k = Math.abs(u) / SENDERO_HW[i];
  if (k >= 1.25) return -.12;
  const ends = Math.min(sstep(0, 9, s), sstep(0, 9, N - 1 - s));
  let h = .15 + .055 * wob(s * 2.1, 5.2) + .03 * Math.sin(s * .9 + u * 1.7) + .02 * Math.sin(s * 2.3 - u * 2.9);
  h -= .085 * Math.exp(-(((Math.abs(u) - .82) / .34) ** 2));                       // las dos huellas gastadas por las ruedas
  for (const [ps, pu, pr, pd] of pozosAt[Math.max(0, Math.floor(s / 8))] || []){
    const d = Math.hypot(s - ps, u - pu) / pr;
    if (d < 1) h -= pd * (1 - d * d) ** 2; else if (d < 1.5) h += .035 * Math.sin((d - 1) * 2 * Math.PI);   // borde levantado
  }
  h = Math.max(.022, h * (.35 + .65 * ends));
  return h + (-.12 - h) * sstep(.62, 1.12 + .13 * Math.sin(s * 1.3 + Math.sign(u) * 2), k);
}

// grilla para encontrar rápido el tramo más cercano
const GC = 12, grid = new Map(), key = (a, b) => a * 65536 + b;
for (let i = 0; i < N; i++) for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++){
  const k = key(Math.floor(SENDERO[i][0] / GC) + gx, Math.floor(SENDERO[i][1] / GC) + gz); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i);
}
// { s, u } del punto respecto de la huella (o null si está a más de ~12 m)
export function senderoAt(x, z){
  const l = grid.get(key(Math.floor(x / GC), Math.floor(z / GC))); if (!l) return null;
  let b = -1, bd = 1e9;
  for (const i of l){ const d = (SENDERO[i][0] - x) ** 2 + (SENDERO[i][1] - z) ** 2; if (d < bd){ bd = d; b = i; } }
  const n = SENDERO_NRM[b], dx = x - SENDERO[b][0], dz = z - SENDERO[b][1];
  return { s: b + dx * n[1] - dz * n[0], u: dx * n[0] + dz * n[1], d: Math.sqrt(bd) };
}
// altura del piso en la huella, o -1 si (x, z) no está arriba
export function senderoY(x, z){
  const q = senderoAt(x, z); if (!q || q.d > 3) return -1;
  const h = senderoH(q.s, q.u); return h > -.03 ? h : -1;
}
