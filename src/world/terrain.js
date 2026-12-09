// Relieve real de las afueras y del entorno del Arroyo del Medio (Copernicus/SRTM DEM 30 m filtrado con mediana 3x3).
// · El casco urbano de Peyrano, el Monte de Eucaliptus, el Cementerio, La Posta, las vías y todas las rutas rurales
//   se mantienen a cota 0 con transiciones suaves (smoothstep) para evitar cualquier z-fighting o descalce con calles y puentes.
// · En los campos rurales y valles exteriores del arroyo emerge el relieve real suave de la pampa santafesina (-7 m a +12 m).
import { ELEV_HALF, ELEV_STEP, ELEV_N, ELEV_DM } from '../data/elevation.js';
import { REAL_BUILDINGS } from '../data/overture.js';
import {
  RP20S_PTS, RP26S_PTS, RP10S_E, IRIONDO_TIERRA,
  ACC_PTS, R18_PTS, ACC_RAMP_S, ACC_RAMP_N, CHACABUCO_EXT,
} from '../data/polygons.js';

const S = 2.5, CA = 195, CB = 253, AMAX = 390, BMAX = 507;
const TX0 = -CA * S, TZ0 = -CB * S, TX1 = (AMAX - CA) * S, TZ1 = (BMAX - CB) * S;

const RAIL = [[-2234,-2965],[-1845.6,-2382.6],[-1814.6,-2336.1],[-1639.6,-2075],[-1593.4,-2009.0],[-1086.5,-1258.3],[-850,-904.0],[-679.9,-654.9],[-454.4,-320.1],[-111.9,188.1],[-100.2,204.2],[-89.6,216.8],[-78.1,229.4],[-68,238.4],[-61.4,243.7],[-53.7,248.7],[-44.8,253.8],[-36.1,257.4],[-23.6,261.7],[-10.6,267.6],[5.8,272.8],[162.4,323.8],[205.6,337.9],[216.9,341.6],[233.4,349.2],[502.1,436.9],[532.6,449.7],[551.9,458.6],[602.5,487.3],[616.6,496.7],[661.8,532.2],[681.9,550.9],[711.3,581.5],[748.8,629.1],[773.8,668.8],[796.0,709.3],[810.7,746.1],[825.0,787.9],[1052,1450]];
function railB(a){
  if (a <= RAIL[0][0]) return RAIL[0][1];
  const last = RAIL[RAIL.length - 1];
  if (a >= last[0]) return last[1];
  for (let i = 1; i < RAIL.length; i++){
    if (a <= RAIL[i][0]){
      const [a0, b0] = RAIL[i - 1], [a1, b1] = RAIL[i];
      return b0 + (b1 - b0) * (a - a0) / (a1 - a0);
    }
  }
  return last[1];
}

const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const segDist = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, d2 = dx * dx + dz * dz;
  const t = d2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / d2));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
const distPoly = (x, z, pts) => {
  let b = 1e9;
  for (let i = 0; i < pts.length - 1; i++) b = Math.min(b, segDist(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  return b;
};
const distRect = (x, z, x0, z0, x1, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

// Zonas rurales modeladas a mano (permanecen planas con rampa suave alrededor)
const FLAT_ZONES = [
  [815, 545, 1615, 1445],      // Monte de Eucaliptus + entorno
  [35, -1380, 420, -1000],     // Virgen de Luján + La Posta (con todo el predio de atrás: galpón, jineteada, baños y arboleda)
  [-920, -85, -755, 65],       // Cementerio de Peyrano
  [180, -710, 505, -530],      // Predios rurales sobre Acceso/Norte
  [-540, 65, -480, 140],       // Chacra esquina 25 de Mayo / RP 26-S
];
const RURAL_ROADS = [RP20S_PTS, RP26S_PTS, RP10S_E, IRIONDO_TIERRA, ACC_PTS, R18_PTS, ACC_RAMP_S, ACC_RAMP_N, CHACABUCO_EXT];

// Casas y galpones reales de las afueras: se arman a cota 0, así que el terreno se aplana alrededor (si no, la loma los tapaba)
const CASAS = [];
for (const [, , , p] of REAL_BUILDINGS){
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (let i = 0; i < p.length; i += 2){ x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
  if (distRect((x0 + x1) / 2, (z0 + z1) / 2, TX0, TZ0, TX1, TZ1) > 30) CASAS.push([x0, z0, x1, z1]);
}

let riverDistFn = null;
export function registerRiverMask(fn) { riverDistFn = fn; }

// Altura cruda del DEM Copernicus en metros relativos a la cota media del casco urbano (interpolación bilineal O(1))
export function rawElevM(x, z) {
  const fx = (x + ELEV_HALF) / ELEV_STEP, fz = (z + ELEV_HALF) / ELEV_STEP;
  const x0 = Math.max(0, Math.min(ELEV_N - 2, Math.floor(fx)));
  const z0 = Math.max(0, Math.min(ELEV_N - 2, Math.floor(fz)));
  const tx = Math.max(0, Math.min(1, fx - x0));
  const tz = Math.max(0, Math.min(1, fz - z0));
  const i0 = z0 * ELEV_N + x0, i1 = i0 + ELEV_N;
  const v0 = ELEV_DM[i0] * (1 - tx) + ELEV_DM[i0 + 1] * tx;
  const v1 = ELEV_DM[i1] * (1 - tx) + ELEV_DM[i1 + 1] * tx;
  return (v0 * (1 - tz) + v1 * tz) * 0.1;
}

// Relieve real suavizado para las afueras rurales (0 exacto en pueblo, rutas, vías, Monte y labio del arroyo).
// Solo se usa para llenar la grilla de abajo: el resto del juego consulta ruralReliefY
function reliefExact(x, z) {
  // Corte rápido dentro del casco urbano (el 100% del pueblo es plano a cota 0)
  const dTown = distRect(x, z, TX0, TZ0, TX1, TZ1);
  if (dTown <= 55) return 0;

  let m = sstep(55, 225, dTown) * (1 - sstep(3250, 3500, Math.max(Math.abs(x), Math.abs(z))));   // en el borde del mapa vuelve a cero
  if (m <= 1e-4) return 0;

  // Zonas rurales modeladas a mano
  for (let i = 0; i < FLAT_ZONES.length; i++) {
    const r = FLAT_ZONES[i];
    const d = distRect(x, z, r[0], r[1], r[2], r[3]);
    if (d <= 25) return 0;
    if (d < 130) m *= sstep(25, 130, d);
  }

  // Casas sueltas (solo la más cercana: varias juntas no suman)
  let dCasa = 1e9;
  for (let i = 0; i < CASAS.length; i++) { const r = CASAS[i]; dCasa = Math.min(dCasa, distRect(x, z, r[0], r[1], r[2], r[3])); }
  if (dCasa <= 18) return 0;
  if (dCasa < 100) m *= sstep(18, 100, dCasa);

  // Vías del ferrocarril + caminos auxiliares
  const a = x / S + CA, b = z / S + CB;
  const dRail = Math.abs(b - railB(a)) * S;
  if (dRail <= 24) return 0;
  if (dRail < 120) m *= sstep(24, 120, dRail);
  if (a < 0) {
    const d429 = Math.abs(b - 429) * S;
    if (d429 <= 22) return 0;
    if (d429 < 105) m *= sstep(22, 105, d429);
  }
  if (b > BMAX) {
    const dA0 = Math.abs(a) * S;
    if (dA0 <= 22) return 0;
    if (dA0 < 105) m *= sstep(22, 105, dA0);
  }

  // Rutas y caminos rurales pavimentados / de tierra
  for (let i = 0; i < RURAL_ROADS.length; i++) {
    const d = distPoly(x, z, RURAL_ROADS[i]);
    if (d <= 26) return 0;
    if (d < 135) m *= sstep(26, 135, d);
  }

  // Labio del Arroyo del Medio (0 en el borde del recorte de profundidad, sube suave hacia las barrancas exteriores y el valle)
  if (riverDistFn) {
    const dRiv = riverDistFn(x, z);
    if (dRiv <= 16) return 0;
    if (dRiv < 145) m *= sstep(16, 145, dRiv);
  }

  if (m <= 1e-4) return 0;
  // Escala natural suave del relieve real pampeano (tope [-6.5, +12.5] m)
  const h = rawElevM(x, z) * 1.15;
  return Math.max(-6.5, Math.min(12.5, h)) * m;
}

// ---------- Superficie única del terreno ----------
// Una grilla de 24 m partida en triángulos. La usan TODOS: los campos, el pasto, los caminos y zanjas (se apoyan con drapePoly),
// los árboles, los alambrados, el jugador y los autos. Así ninguna capa atraviesa a otra: antes cada una redondeaba el relieve a su manera.
const LC = 24, LH = 3600, LN = 2 * LH / LC + 1;
const exV = new Float32Array(LN * LN).fill(NaN), exC = new Float32Array(LN * LN).fill(NaN), lat = new Float32Array(LN * LN).fill(NaN);
const inG = (i, j) => i >= 0 && j >= 0 && i < LN && j < LN;
const vAt = (i, j) => { if (!inG(i, j)) return 0; const k = j * LN + i; return Number.isNaN(exV[k]) ? (exV[k] = reliefExact(i * LC - LH, j * LC - LH)) : exV[k]; };
const cAt = (i, j) => { if (!inG(i, j)) return 0; const k = j * LN + i; return Number.isNaN(exC[k]) ? (exC[k] = reliefExact((i + .5) * LC - LH, (j + .5) * LC - LH)) : exC[k]; };
// altura de un nudo: cero si toca una zona plana (los triángulos que pisan rutas, vías, predios u orillas quedan planos de verdad)
function node(i, j) {
  if (!inG(i, j)) return 0;
  const k = j * LN + i;
  if (!Number.isNaN(lat[k])) return lat[k];
  const z = v => Math.abs(v) < .02, v = vAt(i, j);
  const flat = z(v) || z(vAt(i - 1, j)) || z(vAt(i + 1, j)) || z(vAt(i, j - 1)) || z(vAt(i, j + 1)) || z(cAt(i, j)) || z(cAt(i - 1, j)) || z(cAt(i, j - 1)) || z(cAt(i - 1, j - 1));
  return lat[k] = flat ? 0 : v;
}
export function ruralReliefY(x, z) {
  const fx = (x + LH) / LC, fz = (z + LH) / LC, i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= LN - 1 || j >= LN - 1) return 0;
  const tx = fx - i, tz = fz - j, a = node(i, j), d = node(i + 1, j + 1);
  if (tx >= tz) { const b = node(i + 1, j); return a + (b - a) * tx + (d - b) * tz; }
  const c = node(i, j + 1); return a + (c - a) * tz + (d - c) * tx;
}
// normal suavizada (para que la luz no marque los triángulos)
export function reliefNormal(x, z) {
  const gx = (ruralReliefY(x + LC, z) - ruralReliefY(x - LC, z)) / (2 * LC), gz = (ruralReliefY(x, z + LC) - ruralReliefY(x, z - LC)) / (2 * LC), l = Math.hypot(gx, 1, gz);
  return [-gx / l, 1 / l, -gz / l];
}
const clip = (P, f) => {   // recorta un polígono [x, z] dejando f >= 0
  const o = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], fa = f(a), fb = f(b);
    if (fa >= 0) o.push(a);
    if ((fa > 0 && fb < 0) || (fa < 0 && fb > 0)) { const t = fa / (fa - fb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return o;
};
const area2 = P => { let s = 0; for (let i = 1; i < P.length - 1; i++) s += (P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i + 1][0] - P[0][0]) * (P[i][1] - P[0][1]); return Math.abs(s); };
// Parte un polígono convexo en pedazos que caen justo sobre los triángulos del terreno: emit(polígono, esPlano). Devuelve false si todo es plano (no hizo falta)
export function drapePoly(P, emit) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  if (x0 < -LH || x1 > LH || z0 < -LH || z1 > LH) return false;
  const i0 = Math.floor((x0 + LH) / LC), i1 = Math.floor((x1 + LH) / LC), j0 = Math.floor((z0 + LH) / LC), j1 = Math.floor((z1 + LH) / LC);
  { let any = false; for (let i = i0; i <= i1 + 1 && !any; i++) for (let j = j0; j <= j1 + 1; j++) if (node(i, j) !== 0) { any = true; break; } if (!any) return false; }
  for (let i = i0; i <= i1; i++) {
    const cx = i * LC - LH, col = clip(clip(P, p => p[0] - cx), p => cx + LC - p[0]);
    if (col.length < 3) continue;
    const plano = j => node(i, j) === 0 && node(i + 1, j) === 0 && node(i, j + 1) === 0 && node(i + 1, j + 1) === 0;
    for (let j = j0; j <= j1; j++) {
      const cz = j * LC - LH, pl = plano(j);
      if (pl) while (j < j1 && plano(j + 1)) j++;   // las celdas planas seguidas van en una sola tira
      const c = clip(clip(col, p => p[1] - cz), p => (j + 1) * LC - LH - p[1]);
      if (c.length < 3) continue;
      if (pl) { if (area2(c) > 1e-5) emit(c, true); continue; }
      const dg = p => (p[0] - cx) - (p[1] - cz);
      for (const h of [clip(c, dg), clip(c, p => -dg(p))]) if (h.length >= 3 && area2(h) > 1e-5) emit(h, false);
    }
  }
  return true;
}
