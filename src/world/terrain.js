// Relieve real de las afueras y del entorno del Arroyo del Medio (Copernicus/SRTM DEM 30 m filtrado con mediana 3x3).
// · El casco urbano de Peyrano, el Monte de Eucaliptus, el Cementerio, La Posta, las vías y todas las rutas rurales
//   se mantienen a cota 0 con transiciones suaves (smoothstep) para evitar cualquier z-fighting o descalce con calles y puentes.
// · En los campos rurales y valles exteriores del arroyo emerge el relieve real suave de la pampa santafesina (-7 m a +12 m).
import { ELEV_HALF, ELEV_STEP, ELEV_N, ELEV_DM } from '../data/elevation.js';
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
  [35, -1380, 325, -1155],     // Virgen de Luján + La Posta
  [-920, -85, -755, 65],       // Cementerio de Peyrano
  [180, -710, 505, -530],      // Predios rurales sobre Acceso/Norte
  [-540, 65, -480, 140],       // Chacra esquina 25 de Mayo / RP 26-S
];
const RURAL_ROADS = [RP20S_PTS, RP26S_PTS, RP10S_E, IRIONDO_TIERRA, ACC_PTS, R18_PTS, ACC_RAMP_S, ACC_RAMP_N, CHACABUCO_EXT];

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

// Relieve real suavizado para las afueras rurales (0 exacto en pueblo, rutas, vías, Monte y labio del arroyo)
export function ruralReliefY(x, z) {
  // Corte rápido dentro del casco urbano (el 100% del pueblo es plano a cota 0)
  const dTown = distRect(x, z, TX0, TZ0, TX1, TZ1);
  if (dTown <= 55) return 0;

  let m = sstep(55, 225, dTown);

  // Zonas rurales modeladas a mano
  for (let i = 0; i < FLAT_ZONES.length; i++) {
    const r = FLAT_ZONES[i];
    const d = distRect(x, z, r[0], r[1], r[2], r[3]);
    if (d <= 25) return 0;
    if (d < 130) m *= sstep(25, 130, d);
  }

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
