// Relieve real continuo de todo Peyrano y sus afueras (Copernicus/SRTM DEM 30 m filtrado con mediana 3x3).
// · Combina la superficie única triangulada cada 24 m (drapePoly + reliefNormal: cero descalce entre pasto, campos, calles y veredas)
//   con el relieve real dentro del pueblo (~+3 m en el norte bajando suave hasta -4 m en el sur).
// · Solo el Interior de la Comuna (x > 7000, z > 7000) y el cauce/puentes del Arroyo del Medio quedan a cota 0.
import { ELEV_HALF, ELEV_STEP, ELEV_N, ELEV_DM } from '../data/elevation.js';

const S = 2.5, CA = 195, CB = 253, AMAX = 390, BMAX = 507;
const TX0 = -CA * S, TZ0 = -CB * S, TX1 = (AMAX - CA) * S, TZ1 = (BMAX - CB) * S;

const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const distRect = (x, z, x0, z0, x1, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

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

const isRiverFlat = (x, z) => (riverDistFn ? riverDistFn(x, z) <= 16 : false) || Math.max(Math.abs(x), Math.abs(z)) >= 3500;

// Relieve real continuo para pueblo + afueras (0 solo en Interior de Comuna, borde del mapa y labio del Arroyo del Medio).
// Solo se usa para llenar la grilla de 24 m de abajo: el resto del juego consulta ruralReliefY.
function reliefExact(x, z) {
  if (x > 7000 && z > 7000) return 0;   // Interior de la Comuna

  let m = 1 - sstep(3250, 3500, Math.max(Math.abs(x), Math.abs(z)));   // en el borde del mapa vuelve a cero
  if (m <= 1e-4) return 0;

  // Labio del Arroyo del Medio (0 en el borde del recorte de profundidad, sube suave hacia las barrancas exteriores y el pueblo)
  if (riverDistFn) {
    const dRiv = riverDistFn(x, z);
    if (dRiv <= 16) return 0;
    if (dRiv < 145) m *= sstep(16, 145, dRiv);
  }
  if (m <= 1e-4) return 0;

  // Escala real 1.0x dentro del pueblo (~+3 m Norte a -4 m Sur) y rampa suave a 1.15x en campo abierto
  const dTown = distRect(x, z, TX0, TZ0, TX1, TZ1);
  const scale = dTown <= 120 ? 1.0 : (1.0 + 0.15 * sstep(120, 350, dTown));
  const h = rawElevM(x, z) * scale;
  return Math.max(-6.5, Math.min(12.5, h)) * m;
}

// ---------- Superficie única del terreno ----------
// Una grilla de 24 m partida en triángulos. La usan TODOS: los campos, el pasto, las calles/veredas (Flat.build con drapePoly),
// los árboles, los alambrados, las casas, el jugador y los vehículos. Así ninguna capa atraviesa a otra.
const LC = 24, LH = 3600, LN = 2 * LH / LC + 1;
const exV = new Float32Array(LN * LN).fill(NaN), lat = new Float32Array(LN * LN).fill(NaN);
const inG = (i, j) => i >= 0 && j >= 0 && i < LN && j < LN;
const vAt = (i, j) => { if (!inG(i, j)) return 0; const k = j * LN + i; return Number.isNaN(exV[k]) ? (exV[k] = reliefExact(i * LC - LH, j * LC - LH)) : exV[k]; };
// altura de un nudo: 0 exacto solo si la celda toca el labio del Arroyo del Medio o el borde del mapa
function node(i, j) {
  if (!inG(i, j)) return 0;
  const k = j * LN + i;
  if (!Number.isNaN(lat[k])) return lat[k];
  const x = i * LC - LH, z = j * LC - LH;
  const flat = isRiverFlat(x, z)
    || isRiverFlat(x - LC, z) || isRiverFlat(x + LC, z) || isRiverFlat(x, z - LC) || isRiverFlat(x, z + LC)
    || isRiverFlat(x + LC * .5, z + LC * .5) || isRiverFlat(x - LC * .5, z + LC * .5)
    || isRiverFlat(x + LC * .5, z - LC * .5) || isRiverFlat(x - LC * .5, z - LC * .5);
  return lat[k] = flat ? 0 : vAt(i, j);
}
export function ruralReliefY(x, z) {
  if (x > 7000 && z > 7000) return 0;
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

// Adapta al relieve real todas las mallas estáticas (casas modeladas a mano, civic, plazas, senderos del Monte, carteles, luces cálidas)
// mediante cizalla vertical por vértice: las paredes quedan 100% aplomadas, las ventanas/carteles/medianeras
// siguen pegados a 0 mm y los frentes/tapiales largos se subdividen para abrazar la pendiente sin flotar ni enterrarse.
export function applyWorldRelief(ctx) {
  const { THREE, scene, ground, sun, hemi } = ctx;
  scene.updateMatrixWorld(true);

  const box3 = new THREE.Box3(), size = new THREE.Vector3(), ctr = new THREE.Vector3();
  const invM = new THREE.Matrix4(), v = new THREE.Vector3();

  const geoUsers = new Map();
  scene.traverse(o => {
    if (o.isMesh && !o.isInstancedMesh && o.geometry) {
      geoUsers.set(o.geometry, (geoUsers.get(o.geometry) || 0) + 1);
    }
  });

  const isWavingFlag = o => o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry'
    && o.geometry.parameters && (o.geometry.parameters.widthSegments > 2 || o.geometry.parameters.heightSegments > 2);

  const hasAnimatableSmallGroup = obj => {
    if (!obj.isGroup || obj.userData.noRelief) return false;
    let blocked = false;
    obj.traverse(ch => { if (ch.userData && ch.userData.noRelief) blocked = true; });
    if (blocked) return false;
    box3.setFromObject(obj);
    if (box3.isEmpty()) return false;
    box3.getSize(size);
    return Math.max(size.x, size.z) <= 4.8 && size.y < 24;
  };

  const shiftMeshVerts = o => {
    if (!o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
    box3.setFromObject(o);
    if (box3.isEmpty()) return;
    box3.getCenter(ctr);
    if (ctr.x > 7000 && ctr.z > 7000) return;

    if (isWavingFlag(o)) {
      const dy = ruralReliefY(ctr.x, ctr.z);
      if (Math.abs(dy) > 1e-4) o.position.y += dy;
      return;
    }

    box3.getSize(size);
    let geo = o.geometry;

    // Cajas muy largas (> 16 m en X o Z, ej. tapiales o veredas largas): subdividir antes de adaptar al relieve
    if (geo.type === 'BoxGeometry' && geo.parameters && Math.max(size.x, size.z) > 16) {
      const p = geo.parameters;
      const sx = Math.abs(o.scale.x || 1) * (o.parent ? Math.abs(o.parent.scale.x || 1) : 1);
      const sz = Math.abs(o.scale.z || 1) * (o.parent ? Math.abs(o.parent.scale.z || 1) : 1);
      const ws = Math.max(1, Math.min(24, Math.ceil((p.width * sx) / 12)));
      const ds = Math.max(1, Math.min(24, Math.ceil((p.depth * sz) / 12)));
      if (ws > 1 || ds > 1) {
        if (!geo.boundingBox) geo.computeBoundingBox();
        const gc = geo.boundingBox.getCenter(new THREE.Vector3());
        const ng = new THREE.BoxGeometry(p.width, p.height, p.depth, ws, 1, ds);
        if (Math.abs(gc.x) > 1e-4 || Math.abs(gc.y) > 1e-4 || Math.abs(gc.z) > 1e-4) ng.translate(gc.x, gc.y, gc.z);
        o.geometry = geo = ng;
      }
    }

    if ((geoUsers.get(geo) || 0) > 1) {
      geo = geo.clone();
      o.geometry = geo;
    }

    const pos = geo.attributes.position;
    const matW = o.matrixWorld;
    if (Math.abs(matW.determinant()) < 1e-10) return;
    invM.copy(matW).invert();

    let changed = false;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(matW);
      const dy = ruralReliefY(v.x, v.z);
      if (Math.abs(dy) > 1e-5) {
        v.y += dy;
        v.applyMatrix4(invM);
        pos.setXYZ(i, v.x, v.y, v.z);
        changed = true;
      }
    }
    if (changed) {
      pos.needsUpdate = true;
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      if (o.boundingSphere) o.boundingSphere = geo.boundingSphere;
    }
  };

  const walk = obj => {
    if (!obj || obj === ground || obj === sun || obj === hemi || (obj.userData && obj.userData.noRelief)) return;
    if (obj.isInstancedMesh) return;
    if (obj.isPointLight) {
      obj.getWorldPosition(ctr);
      if (ctr.x > 7000 && ctr.z > 7000) return;
      const dy = ruralReliefY(ctr.x, ctr.z);
      if (Math.abs(dy) > 1e-4) obj.position.y += dy;
      return;
    }
    if (obj.isGroup && hasAnimatableSmallGroup(obj)) {
      box3.getCenter(ctr);
      if (ctr.x > 7000 && ctr.z > 7000) return;
      const dy = ruralReliefY(ctr.x, ctr.z);
      if (Math.abs(dy) > 1e-4) obj.position.y += dy;
      return;
    }
    if (obj.isMesh) {
      shiftMeshVerts(obj);
    }
    const ch = obj.children;
    for (let i = 0; i < ch.length; i++) walk(ch[i]);
  };

  for (let i = 0; i < scene.children.length; i++) walk(scene.children[i]);
  scene.updateMatrixWorld(true);
}
