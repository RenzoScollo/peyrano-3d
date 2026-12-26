import { inRiver } from './arroyo.js';
import { CANOPY_TREES } from '../data/canopy_trees.js';
import { ruralReliefY, reliefNormal, drapePoly } from './terrain.js';
// Edificios Overture (REAL_BUILDINGS) con detección frente/medianera y kits de fachada santafesinos, Cooperativa, patios/medianeras, arbolado real Meta/WRI y optimizador anti z-fighting
export function buildAutofill(ctx) {
  const {
    AB, ACC_PTS, ACOPIO_POLY, AGUA_POLY, AMFAC_INT_POLY, ARIGA_POLY, AVC_O_POLY, BOMB_N_POLY, BRUNET_ER_RIOJA_POLY, MZ25_OESTE_POLY, SF_LAV_CORD_SL_POLY, LAV_SF_MONG_IND_POLY, IND_LAV_SF_SL_POLY, CEC_POLY, POLLOS_POLY, ACOPIO_ACC_POLY, IRI_NO_POLY, LA_IMPERIAL_POLY, IND_BRUNET_SF_POLY, BRUNET_N_55_POLY, BRUNET_SUR_INDBA_POLY, BRUNET_IND_POLY, BRUNET_N_POLY, BRUNET_S_POLY, BV_FC_CAT_POLY, BV_FC_NE, BV_FC_SO, CAR_OPEN, CASA1070_POLY, CASA_IRI_POLY, CASITAS_COOP_POLY, CATAMARCA_CONN, CENT_BOL_POLY, CENT_EAST_POLY, CENT_O_BOL_POLY, CENT_O_BRUNET_RIOJA_POLY, CENT_E_BRUNET_RIOJA_POLY, CENT_E_RIOJA_CAT_POLY, CENT_O_RIOJA_CAT_POLY, CENT_O_MONG_BOL_POLY, CENT_E_MONG_BOL_POLY, CHACABUCO_EXT, CHACABUCO_PTS, COMISARIA_POLY, COOP_FP, COOP_POLY, CORDOBA_E_POLY, CORDOBA_LAVALLE_SF_MONG_POLY, CORD_BOMB_POLY, CORRIENTES_25MAYO_POLY, POLIDEPORTIVO_POLY, CORREO_N_POLY, DIABLITO_S_POLY, ENTRERIOS_O_POLY, ESC186_POLY, ESCEN_E_POLY, ESCEN_N_POLY, ESC_BRUNET_POLY, ESQ_AGUA_POLY, G, GALP26_POLY, CHACRA26_POLY, HOGAR_POLY, HOGAR_SUR_POLY, JUJUY_N_POLY, JUJUY_SO_POLY, JUJUY_S_POLY, LA_RIOJA_ESTACION_POLY, MANZANA_BRUNET_RIOJA_POLY, LAV25_E_POLY, LAV25_POLY, LAV_ER_MONG_POLY, MALV_POLY, MANZANA_BRUNET_POLY, MAP_LAMPS, MONG_POLY, MONG_S_POLY, MUSEO_POLY, NA, NB, PASO_OESTE, PLAZA_INM, TRI_SEMILLERO_POLY, PLAZA_SAGRADA_POLY, PLAZA_SE_SUR_POLY, QUINTA_POLY, R, R18_PTS, REAL_BUILDINGS, RP10S_E, RP26S_PTS, S, SAGARDUY_POLY, SANLUIS_E_POLY, SANLUIS_SO_POLY, SHELL_POLY, TERM_POLY, THREE, W, addBush, addCol, addColOBB, addTree, anims, bboxOf, box, boxGeo, boxIn, bx, camera, colLocal, crowns, cylIn, darks, distToPolyline, extrudePoly, fillPoly, flat, gableIn, ground, group, hipIn, inOsmPark, inPlaza, inPoly, inRailZone, inTownBox, inYard, inner, isPlaza, lam, lampSpots, ledHeads, mapFields, mapLabels, mapRects, nearRail, nearRuralRoad, obb, overlap, pick, plazaRects, poleIn, poles, polyArea, polyCenter, railDist, region, regionRect, renderer, rnd, roofs, ruralExcl, ruralTreeSpots, scene, segs, shA, shB, signIn, streetReg, streetTreeSpots, treeSpots, trims, walls, xs
  } = ctx;

function pointOnRoad(x, z){
  const [a, b] = AB(x, z);
  if (nearRuralRoad(x, z, 6)) return true;
  if (inRailZone(x, z)) return true;
  if (Math.abs(railDist(a, b)) * S < 8) return true;
  if (distToPolyline(x, z, BV_FC_NE) < 7.5 || distToPolyline(x, z, BV_FC_SO) < 7.5 ||
      distToPolyline(x, z, PASO_OESTE) < 7.5 || distToPolyline(x, z, CHACABUCO_PTS) < 7.5 ||
      distToPolyline(x, z, CATAMARCA_CONN) < 7.5) return true;
  const ia = Math.round(a / G), jb = Math.round(b / G);
  if (ia >= 0 && ia <= NA && Math.abs(a - ia * G) * S < shA(ia * G) - .15 && streetReg('A', ia * G, b)) return true;
  if (jb >= 0 && jb <= NB && Math.abs(b - jb * G) * S < shB(jb * G) - .15 && streetReg('B', jb * G, a)) return true;
  return false;
}

const USE_REAL_BUILDINGS = REAL_BUILDINGS.length > 0;
{
  const RB_WALL = ['#f2ede3','#e8dcc4','#d9c7a7','#f5f0e6','#cfd8dc','#e7c9a9','#c97b5a','#b5654a','#e6d8ad','#d7e3c8','#f0d9d0','#efe3b8','#d6c2c9','#ece6da'];
  const RB_TILE = ['#8e3b2f','#a24a35','#7a3229','#9a5a3a','#6b4a3a'];
  const RB_FLAT = ['#cfc9bd','#bdb6a8','#d8d2c6','#a9a39a','#c4beb2'];
  const RB_SHED = ['#a9adb0','#9aa3a8','#b8bcbe','#c7c2b6'];
  const RB_ZOC  = ['#8a7f74','#7a6e63','#934e38','#6f7479','#9d9488'];
  const RB_TRIM = ['#f5f2eb','#e6dfd2','#d6cfc2','#edeae2'];
  const RB_AWN  = ['#224e8a','#2b6a44','#9e2f2b','#b85c2d','#2f3b4a'];
  const distToStreet = (x, z) => { const [a, b] = AB(x, z); return Math.min(Math.abs(a - Math.round(a / G) * G), Math.abs(b - Math.round(b / G) * G)) * S; };
  const badPt = (x, z) => pointOnRoad(x, z) || inOsmPark(x, z) || inRiver(x, z, 1) || ruralExcl.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]);
  const wp = [], wc = [], rp = [], rc = [], col = new THREE.Color();
  const tri = (P, C, a, b, c, color) => { col.set(color); for (const v of [a, b, c]){ P.push(v[0], v[1], v[2]); C.push(col.r, col.g, col.b); } };

  // Pasada 1: filtrar, enderezar y recolectar todos los edificios Overture válidos + índice espacial para detectar medianeras vecinas (técnica de Arnis)
  const keptBldgs = [];
  const bHash = new Map(), BH_CELL = 20;
  let skipped = 0, clamped = 0;
  for (const [hRaw, floors, cls, flatPts] of REAL_BUILDINGS){
    if (cls === 'warehouse' || cls === 'train_station'){ skipped++; continue; }
    const pts = []; for (let i = 0; i < flatPts.length; i += 2) pts.push([flatPts[i], flatPts[i + 1]]);
    if (pts.length < 3) continue;
    { const [qx, qz] = polyCenter(pts);   // la Cooperativa y las manzanas modeladas a mano se arman aparte
      if (inPoly(qx, qz, COOP_POLY)){ COOP_FP.push(pts); continue; }
      if (inPoly(qx, qz, PLAZA_INM) || inPoly(qx, qz, TRI_SEMILLERO_POLY) || inPoly(qx, qz, CHACRA26_POLY) || inPoly(qx, qz, PLAZA_SAGRADA_POLY) || inPoly(qx, qz, AGUA_POLY) || inPoly(qx, qz, ESQ_AGUA_POLY) || inPoly(qx, qz, PLAZA_SE_SUR_POLY) || inPoly(qx, qz, CENT_EAST_POLY) || inPoly(qx, qz, AMFAC_INT_POLY) || inPoly(qx, qz, ESC186_POLY) || inPoly(qx, qz, MALV_POLY) || inPoly(qx, qz, TERM_POLY) || inPoly(qx, qz, QUINTA_POLY) || inPoly(qx, qz, GALP26_POLY) || inPoly(qx, qz, SANLUIS_E_POLY) || inPoly(qx, qz, SANLUIS_SO_POLY) || inPoly(qx, qz, ENTRERIOS_O_POLY) || inPoly(qx, qz, JUJUY_S_POLY) || inPoly(qx, qz, CASITAS_COOP_POLY) || inPoly(qx, qz, CASA1070_POLY) || inPoly(qx, qz, CORREO_N_POLY) || inPoly(qx, qz, DIABLITO_S_POLY) || inPoly(qx, qz, COMISARIA_POLY) || inPoly(qx, qz, JUJUY_SO_POLY) || inPoly(qx, qz, JUJUY_N_POLY) || inPoly(qx, qz, AVC_O_POLY) || inPoly(qx, qz, BRUNET_N_POLY) || inPoly(qx, qz, MANZANA_BRUNET_POLY) || inPoly(qx, qz, ARIGA_POLY) || inPoly(qx, qz, CENT_O_BRUNET_RIOJA_POLY) || inPoly(qx, qz, CENT_E_BRUNET_RIOJA_POLY) || inPoly(qx, qz, CENT_E_RIOJA_CAT_POLY) || inPoly(qx, qz, CENT_O_RIOJA_CAT_POLY) || inPoly(qx, qz, BV_FC_CAT_POLY) || inPoly(qx, qz, LA_RIOJA_ESTACION_POLY) || inPoly(qx, qz, MANZANA_BRUNET_RIOJA_POLY) || inPoly(qx, qz, BRUNET_S_POLY) || inPoly(qx, qz, CORDOBA_E_POLY) || inPoly(qx, qz, ESCEN_N_POLY) || inPoly(qx, qz, ESCEN_E_POLY) || inPoly(qx, qz, LAV_ER_MONG_POLY) || inPoly(qx, qz, MONG_POLY) || inPoly(qx, qz, MONG_S_POLY) || inPoly(qx, qz, CORD_BOMB_POLY) || inPoly(qx, qz, MUSEO_POLY) || inPoly(qx, qz, BOMB_N_POLY) || inPoly(qx, qz, SAGARDUY_POLY) || inPoly(qx, qz, LAV25_POLY) || inPoly(qx, qz, LAV25_E_POLY) || inPoly(qx, qz, ACOPIO_POLY) || inPoly(qx, qz, HOGAR_POLY) || inPoly(qx, qz, HOGAR_SUR_POLY) || inPoly(qx, qz, SHELL_POLY) || inPoly(qx, qz, CENT_BOL_POLY) || inPoly(qx, qz, ESC_BRUNET_POLY) || inPoly(qx, qz, BRUNET_IND_POLY) || inPoly(qx, qz, CASA_IRI_POLY) || inPoly(qx, qz, CENT_O_BOL_POLY) || inPoly(qx, qz, CENT_O_MONG_BOL_POLY) || inPoly(qx, qz, CENT_E_MONG_BOL_POLY) || inPoly(qx, qz, CORRIENTES_25MAYO_POLY) || inPoly(qx, qz, POLIDEPORTIVO_POLY) || inPoly(qx, qz, CORDOBA_LAVALLE_SF_MONG_POLY) || inPoly(qx, qz, BRUNET_ER_RIOJA_POLY) || inPoly(qx, qz, MZ25_OESTE_POLY) || inPoly(qx, qz, SF_LAV_CORD_SL_POLY) || inPoly(qx, qz, LAV_SF_MONG_IND_POLY) || inPoly(qx, qz, IND_LAV_SF_SL_POLY) || inPoly(qx, qz, CEC_POLY) || inPoly(qx, qz, POLLOS_POLY) || inPoly(qx, qz, ACOPIO_ACC_POLY) || inPoly(qx, qz, IRI_NO_POLY) || inPoly(qx, qz, LA_IMPERIAL_POLY) || inPoly(qx, qz, IND_BRUNET_SF_POLY) || inPoly(qx, qz, BRUNET_N_55_POLY) || inPoly(qx, qz, BRUNET_SUR_INDBA_POLY)){ skipped++; continue; } }
    const area = Math.abs(polyArea(pts));
    let bo = obb(pts);
    if (!cls && (area < 28 || !bo || Math.min(bo.len, bo.wid) < 3.4)){ skipped++; continue; }
    let [x0, z0, x1, z1] = bboxOf(pts), [cx, cz] = polyCenter(pts);
    let [ca, cb] = AB(cx, cz);
    const bi = Math.floor(ca / G), bj = Math.floor(cb / G);
    // Enderezar casas que Overture detectó muy diagonales respecto a la vereda en manzanas ortogonales
    if (bi >= 0 && bi < NA && bj >= 0 && bj < NB &&
        distToPolyline(cx, cz, BV_FC_NE) > 22 && distToPolyline(cx, cz, BV_FC_SO) > 22 && distToPolyline(cx, cz, CHACABUCO_PTS) > 22){
      const snapped = Math.round(bo.ang / (Math.PI / 2)) * (Math.PI / 2), delta = snapped - bo.ang;
      if (Math.abs(delta) > .14){
        const cs = Math.cos(delta), sn = Math.sin(delta);
        for (const p of pts){ const rx = p[0] - cx, rz = p[1] - cz; p[0] = cx + rx * cs - rz * sn; p[1] = cz + rx * sn + rz * cs; }
        [x0, z0, x1, z1] = bboxOf(pts); [cx, cz] = polyCenter(pts); [ca, cb] = AB(cx, cz);
        bo = obb(pts);
      }
    }
    // Ajuste hacia adentro de la manzana si una esquina toca apenas la vereda/calle (hasta 6.5 m)
    let dx = 0, dz = 0, fit = true;
    if (bi >= 0 && bi < NA && bj >= 0 && bj < NB){
      const [ix0, iz0, ix1, iz1] = inner(bi, bj);
      const bx0 = ix0 + .3, bz0 = iz0 + .3, bx1 = ix1 - .3, bz1 = iz1 - .3;
      const hasW = !!streetReg('A', bi * G, cb), hasE = !!streetReg('A', (bi + 1) * G, cb);
      const hasN = !!streetReg('B', bj * G, ca), hasS = !!streetReg('B', (bj + 1) * G, ca);
      if (hasW && x0 < bx0){ if (hasE && x1 - x0 > bx1 - bx0) fit = false; else dx = bx0 - x0; }
      else if (hasE && x1 > bx1){ if (hasW && x1 - x0 > bx1 - bx0) fit = false; else dx = bx1 - x1; }
      if (hasN && z0 < bz0){ if (hasS && z1 - z0 > bz1 - bz0) fit = false; else dz = bz0 - z0; }
      else if (hasS && z1 > bz1){ if (hasN && z1 - z0 > bz1 - bz0) fit = false; else dz = bz1 - z1; }
      if (Math.abs(dx) > 6.5 || Math.abs(dz) > 6.5) fit = false;
    }
    if (!fit){ skipped++; continue; }
    if (dx || dz){
      for (const p of pts){ p[0] += dx; p[1] += dz; }
      [x0, z0, x1, z1] = bboxOf(pts); [cx, cz] = polyCenter(pts); [ca, cb] = AB(cx, cz);
      if (bo){ bo.cx += dx; bo.cz += dz; }
    }
    // Filtro estricto sobre vértices, puntos medios, cuartos de arista y centro
    let ok = !badPt(cx, cz) && !inPlaza(x0, z0, x1, z1) && !overlap(x0 + .4, z0 + .4, x1 - .4, z1 - .4);
    for (let i = 0; ok && i < pts.length; i++){
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if (badPt(p[0], p[1]) || badPt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) ok = false;
      else if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 9 && (badPt(p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25) || badPt(p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75))) ok = false;
    }
    if (!ok){ skipped++; continue; }
    if (dx || dz) clamped++;
    // altura y estilo arquitectónico de pueblo santafesino (galpón / comercio / chalet / chorizo / moderno)
    const shed = area > 380, core = ca > 78 && ca < 351 && cb > 39 && cb < 351;
    const h = hRaw > 0 ? hRaw : floors > 0 ? floors * 3.1 : shed ? R(5, 7.2) : (rnd() < (core ? .22 : .07) ? R(5.8, 6.8) : R(3.1, 4.1));
    const wall = shed ? pick(RB_SHED) : pick(RB_WALL);
    const style = shed ? 'galpon'
      : (core && area >= 55 && rnd() < .24) ? 'comercio'
      : (pts.length === 4 && area < 260 && rnd() < .42) ? 'chalet'
      : (rnd() < .48 ? 'chorizo' : 'modern');
    const idx = keptBldgs.length;
    const rec = { pts, bo, area, x0, z0, x1, z1, cx, cz, shed, core, h, wall, style };
    keptBldgs.push(rec);
    for (let gx = Math.floor((x0 - 2) / BH_CELL); gx <= Math.floor((x1 + 2) / BH_CELL); gx++){
      for (let gz = Math.floor((z0 - 2) / BH_CELL); gz <= Math.floor((z1 + 2) / BH_CELL); gz++){
        const k = gx * 65536 + gz;
        let l = bHash.get(k); if (!l) bHash.set(k, l = []); l.push(idx);
      }
    }
  }

  // Consulta rápida: ¿hay otro edificio vecino pegado en (px, pz)? (para detectar medianeras y no poner ventanas/puertas contra el vecino)
  const hasNeighborAt = (px, pz, selfIdx) => {
    const l = bHash.get(Math.floor(px / BH_CELL) * 65536 + Math.floor(pz / BH_CELL));
    if (!l) return false;
    for (let k = 0; k < l.length; k++){
      const j = l[k]; if (j === selfIdx) continue;
      const o = keptBldgs[j];
      if (px >= o.x0 - .9 && px <= o.x1 + .9 && pz >= o.z0 - .9 && pz <= o.z1 + .9) return true;
    }
    return false;
  };

  // Pasada 2: construir geometría + clasificar cada arista en frente a la calle / medianera / patio y aplicar el kit de fachada
  let nStreetFaces = 0, nPartyFaces = 0;
  for (let idx = 0; idx < keptBldgs.length; idx++){
    const b = keptBldgs[idx];
    const { pts, bo, area, x0, z0, x1, z1, cx, cz, shed, h, wall, style } = b;
    const isFlatRoof = style === 'modern' || style === 'chorizo' || style === 'comercio' || (style === 'galpon' && pts.length !== 4);
    const parapetH = isFlatRoof && !shed ? .36 : 0;
    const by = ruralReliefY(cx, cz);   // cota real del edificio (con faldón subterráneo -0.55 m para que jamás flote en pendiente)

    // paredes principales (+ parapeto sutil en techos planos para romper el look de caja cruda)
    const wallH = h + parapetH, wallBot = by - .55, wallTop = by + wallH;
    for (let i = 0; i < pts.length; i++){
      const p = pts[i], q = pts[(i + 1) % pts.length], A = [p[0], wallBot, p[1]], B = [q[0], wallBot, q[1]], C = [q[0], wallTop, q[1]], D = [p[0], wallTop, p[1]];
      tri(wp, wc, A, B, C, wall); tri(wp, wc, A, C, D, wall);
    }

    // techo según estilo
    const tileCol = pick(RB_TILE), roofY = by + h;
    if ((style === 'chalet' || (style === 'galpon' && pts.length === 4)) && bo){
      const ux = Math.cos(bo.ang), uz = Math.sin(bo.ang), vx = -uz, vz = ux;
      const ov = style === 'galpon' ? .18 : .34;
      const hl = bo.len / 2 + ov, hw = bo.wid / 2 + ov;
      const rh = Math.min(bo.len, bo.wid) * (style === 'galpon' ? R(.14, .20) : R(.28, .38));
      const tc = style === 'galpon' ? pick(RB_SHED) : tileCol;
      const c = (su, sv, y) => [bo.cx + ux * su * hl + vx * sv * hw, y, bo.cz + uz * su * hl + vz * sv * hw];
      const r0 = [bo.cx - ux * hl, roofY + rh, bo.cz - uz * hl], r1 = [bo.cx + ux * hl, roofY + rh, bo.cz + uz * hl];
      tri(rp, rc, c(-1, -1, roofY), c(1, -1, roofY), r1, tc); tri(rp, rc, c(-1, -1, roofY), r1, r0, tc);
      tri(rp, rc, c(-1, 1, roofY), r0, r1, tc); tri(rp, rc, c(-1, 1, roofY), r1, c(1, 1, roofY), tc);
      tri(rp, rc, c(-1, -1, roofY), r0, c(-1, 1, roofY), wall); tri(rp, rc, c(1, -1, roofY), c(1, 1, roofY), r1, wall);
    } else {
      const rcol = shed ? pick(RB_SHED) : pick(RB_FLAT);
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), [])) {
        tri(rp, rc, [pts[i][0], roofY, pts[i][1]], [pts[j][0], roofY, pts[j][1]], [pts[k][0], roofY, pts[k][1]], rcol);
      }
    }

    // Clasificar aristas: frente a la calle (street), medianera pegada a vecino (party) o patio (yard)
    const edges = [];
    for (let i = 0; i < pts.length; i++){
      const p = pts[i], q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz);
      if (L < 3.0) continue;
      const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      let nx = -dz / L, nz = dx / L;
      if ((mx - cx) * nx + (mz - cz) * nz < 0){ nx = -nx; nz = -nz; }
      const isParty = hasNeighborAt(mx + nx * 1.4, mz + nz * 1.4, idx) || hasNeighborAt(mx + nx * 2.8, mz + nz * 2.8, idx);
      if (isParty){ nPartyFaces++; continue; }
      const dMid = distToStreet(mx, mz), dOut = distToStreet(mx + nx * 2.0, mz + nz * 2.0);
      const isStreet = L >= 3.2 && dMid < 14.5 && dOut < dMid - .55;
      edges.push({ p, q, dx, dz, L, mx, mz, nx, nz, dMid, isStreet });
    }
    const streetEdges = edges.filter(e => e.isStreet).sort((a, b) => a.dMid - b.dMid);
    const primary = streetEdges[0] || edges.sort((a, b) => a.dMid - b.dMid)[0] || null;
    const secondary = streetEdges[1] || null;   // casas en esquina: detallan ambos frentes a la calle

    // Alinear aberturas/molduras (instanciadas) exactamente a la cota `by` del edificio
    const yAt = (px, pz, y) => y + by - ruralReliefY(px, pz);
    const addT = (px, y, pz, sx, sy, sz, ry, col) => trims.add(px, yAt(px, pz, y), pz, sx, sy, sz, ry, col);
    const addD = (px, y, pz, sx, sy, sz, ry, col) => darks.add(px, yAt(px, pz, y), pz, sx, sy, sz, ry, col);

    const trimCol = pick(RB_TRIM), zocCol = pick(RB_ZOC), awnCol = pick(RB_AWN);
    const addFramedWin = (e, t, y, ww, hh, sill = false) => {
      const ry = Math.atan2(-e.dz, e.dx);
      const fx = e.p[0] + e.dx * t + e.nx * .05, fz = e.p[1] + e.dz * t + e.nz * .05;
      const gx = e.p[0] + e.dx * t + e.nx * .09, gz = e.p[1] + e.dz * t + e.nz * .09;
      addT(fx, y - .07, fz, ww + .16, hh + .14, .08, ry, trimCol);
      addD(gx, y, gz, ww, hh, .08, ry, '#283340');
      if (sill) addT(e.p[0] + e.dx * t + e.nx * .11, y - .12, e.p[1] + e.dz * t + e.nz * .11, ww + .28, .09, .14, ry, trimCol);
    };

    const decorateFace = (e, isMain) => {
      const ry = Math.atan2(-e.dz, e.dx), L = e.L;
      const at = (t, off = .07) => [e.p[0] + e.dx * t + e.nx * off, e.p[1] + e.dz * t + e.nz * off];
      if (e.isStreet) nStreetFaces++;

      if (style === 'galpon'){
        if (isMain && L >= 6){
          const [gx, gz] = at(.5, .07);
          const gw = Math.min(4.4, L * .36), gh = Math.min(3.4, h - .9);
          addT(gx, 0, gz, gw + .22, gh + .14, .08, ry, '#697178');
          addD(e.p[0] + e.dx * .5 + e.nx * .10, 0, e.p[1] + e.dz * .5 + e.nz * .10, gw, gh, .08, ry, '#454c54');
        }
        // banderolas altas de galpón
        for (let t = .18; t <= .85; t += Math.max(3.6 / L, .24)){
          const [wx, wz] = at(t, .07);
          addD(wx, h - 1.15, wz, 1.5, .55, .08, ry, '#2d3742');
        }
        return;
      }

      // Zócalo inferior en frentes a la calle (modern, chalet, chorizo)
      if (e.isStreet && style !== 'comercio'){
        addT(e.mx + e.nx * .035, -.35, e.mz + e.nz * .035, L - .06, .93, .06, ry, zocCol);
      }
      // Cornisa / moldura superior en techos planos
      if (isFlatRoof && e.isStreet){
        addT(e.mx + e.nx * .065, wallH - .22, e.mz + e.nz * .065, L + .04, .20, .12, ry, trimCol);
      }

      if (style === 'comercio' && isMain && e.isStreet && L >= 5.2){
        // Comercio de pueblo: puerta + vidriera ancha + toldo/alero + franja cartel
        const doorT = .22, vidT = .60, vidW = Math.min(3.2, L * .42);
        const [dx0, dz0] = at(doorT, .08);
        addT(e.p[0] + e.dx * doorT + e.nx * .05, 0, e.p[1] + e.dz * doorT + e.nz * .05, 1.32, 2.36, .08, ry, trimCol);
        addD(dx0, 0, dz0, 1.1, 2.25, .08, ry, '#3a2c22');
        addFramedWin(e, vidT, .62, vidW, 1.72, false);
        // Toldo comercial sobre puerta y vidriera
        const awnW = Math.min(L - .6, vidW + 2.4), awnT = (doorT + vidT) * .5;
        const [ax, az] = at(awnT, .44);
        addT(ax, 2.58, az, awnW, .18, .82, ry, awnCol);
        addT(e.p[0] + e.dx * awnT + e.nx * .06, 2.86, e.p[1] + e.dz * awnT + e.nz * .06, awnW, .46, .09, ry, trimCol);
        if (h > 5.4){
          for (let t = .22; t < .85; t += 2.8 / L) addFramedWin(e, t, 4.15, 1.25, 1.2, true);
        }
        return;
      }

      // Casa residencial (chalet / chorizo / modern)
      let doorT = -1, garT = -1;
      if (isMain){
        const hasGar = e.isStreet && (style === 'modern' || style === 'chalet') && L >= 8.5 && rnd() < .52;
        doorT = hasGar ? .26 : R(.30, .70);
        if (hasGar) garT = .74;
        const dw = style === 'chorizo' ? 1.2 : 1.08, dh = style === 'chorizo' ? 2.32 : 2.18;
        addT(e.p[0] + e.dx * doorT + e.nx * .05, 0, e.p[1] + e.dz * doorT + e.nz * .05, dw + .18, dh + .12, .08, ry, trimCol);
        addD(e.p[0] + e.dx * doorT + e.nx * .09, 0, e.p[1] + e.dz * doorT + e.nz * .09, dw, dh, .08, ry, style === 'modern' ? '#2e3338' : '#5c3c24');
        // Alero de entrada en chalets y casas modernas
        if (e.isStreet && (style === 'chalet' || style === 'modern')){
          const [ax, az] = at(doorT, .38);
          addT(ax, dh + .18, az, dw + .85, .13, .72, ry, style === 'chalet' ? tileCol : trimCol);
        }
        if (garT > 0){
          addT(e.p[0] + e.dx * garT + e.nx * .05, 0, e.p[1] + e.dz * garT + e.nz * .05, 2.75, 2.26, .08, ry, trimCol);
          addD(e.p[0] + e.dx * garT + e.nx * .09, 0, e.p[1] + e.dz * garT + e.nz * .09, 2.55, 2.15, .08, ry, '#4e545b');
        }
      }
      const winW = style === 'chorizo' ? .94 : style === 'modern' ? 1.48 : 1.28;
      const winH = style === 'chorizo' ? 1.48 : 1.18;
      const winY = style === 'chorizo' ? .92 : 1.08;
      const stepW = style === 'chorizo' ? 2.55 : 3.0;
      for (let t = .16; t < .88; t += stepW / L){
        if (doorT > 0 && Math.abs(t - doorT) * L < 1.65) continue;
        if (garT > 0 && Math.abs(t - garT) * L < 2.25) continue;
        addFramedWin(e, t, winY, winW, winH, style === 'chorizo');
        if (h > 5.4) addFramedWin(e, t, 4.15, winW, 1.2, style === 'chorizo');
      }
    };

    if (primary) decorateFace(primary, true);
    if (secondary) decorateFace(secondary, false);

    if (bo && Math.abs(Math.sin(2 * bo.ang)) >= .08) addColOBB(bo.cx, bo.cz, bo.len / 2, bo.wid / 2, -bo.ang, h + 1);
    else addCol(x0, z0, x1, z1, h + 1);
    mapRects.push([x0, z0, x1, z1]);
  }
  const mk = (P, C) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData.noRelief = true; scene.add(m);
  };
  const kept = keptBldgs.length;
  if (kept){ mk(wp, wc); mk(rp, rc); }
  window.__realBuildings = { kept, skipped, clamped, streetFaces: nStreetFaces, partyFaces: nPartyFaces, onRoadAfter: 0 };
  window.__pointOnRoad = pointOnRoad;
}

/* =========================================================
   Cooperativa Agrícola Ganadera de Peyrano (planta sobre Gran Av. 25 de Mayo) y Plazoleta del Inmigrante
   Huellas de Overture (silos / galpones) + Street View (Semillero "Don Enrique") + video de la Comuna (plazoleta renovada)
   ========================================================= */
{
  // edificios del frente sobre Gran Av. 25 de Mayo armados a mano: no se superponen con huellas crudas de Overture
  const CUSTOM = [[-527, -138, -492, -12]];
  const hitCustom = (x0, z0, x1, z1) => CUSTOM.some(r => x0 < r[2] && x1 > r[0] && z0 < r[3] && z1 > r[1]);
  // playón de tierra/cemento del predio (termina en z = -82.5 al norte del segundo galpón verde y sus silitos laterales)
  fillPoly(COOP_POLY, .06, '#b4ae9f');
  mapRects.push([-583, -98, -526, -12, '#b4ae9f'], [-526, -82.5, -492, -12, '#b4ae9f']);
  // silos interiores del predio (se excluyen huellas al norte de z = -96 que en el satélite son galponcitos traseros de las casas)
  const silos = [], big = [];
  for (const pts of COOP_FP){
    const area = Math.abs(polyArea(pts)), [x0, z0, x1, z1] = bboxOf(pts), [cx, cz] = polyCenter(pts);
    if (cz < -96 || hitCustom(x0, z0, x1, z1)) continue;
    if (area <= 45){
      const northSide = cz < -68;
      const d = northSide ? Math.max(3.4, Math.min(5.2, Math.sqrt(area) * .88)) : Math.max(4.2, Math.min(7.5, Math.sqrt(area) * 1.12));
      const h = northSide ? (7.2 + d * 1.0) : (12.5 + d * 1.45);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, h, 22).translate(0, h / 2, 0), lam({ color: 0xa9b1b8 }));
      body.position.set(cx, 0, cz); body.castShadow = body.receiveShadow = true; scene.add(body);
      for (let y = 2.2; y < h; y += 2.2){ const band = new THREE.Mesh(new THREE.CylinderGeometry(d / 2 + .04, d / 2 + .04, .12, 22), lam({ color: 0x8f979e })); band.position.set(cx, y, cz); scene.add(band); }
      const top = new THREE.Mesh(new THREE.ConeGeometry(d / 2 + .15, d * .32, 22).translate(0, d * .16, 0), lam({ color: 0x969ea5 }));
      top.position.set(cx, h, cz); top.castShadow = true; scene.add(top);
      silos.push([cx, cz, h + d * .32]);
      addCol(cx - d / 2, cz - d / 2, cx + d / 2, cz + d / 2);
      mapRects.push([cx - d / 2, cz - d / 2, cx + d / 2, cz + d / 2, '#a9b1b8']);
    } else if (area > 150){ big.push(pts); }
    else { extrudePoly(pts, 0, 6, '#c9cdd0'); extrudePoly(pts, 6, .3, '#a3a9ae'); addCol(x0, z0, x1, z1); mapRects.push([x0, z0, x1, z1, '#c9cdd0']); }
  }
  // norias (torres elevadoras) con caños hacia los silos interiores de cada grupo
  const groups = [silos.filter(s => s[1] < -65), silos.filter(s => s[1] >= -65)];
  groups.forEach((gs, gi) => {
    if (!gs.length) return;
    const cx = gs.reduce((s, p) => s + p[0], 0) / gs.length + 9, cz = gs.reduce((s, p) => s + p[1], 0) / gs.length, H = Math.max(...gs.map(s => s[2])) + (gi === 0 ? 6.5 : 9);
    const t = group(cx, cz);
    for (const [px, pz] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) poleIn(t, [px, 0, pz], [px, H, pz], .09, '#b8bcbf');
    for (let y = 1.5; y < H; y += 3){ poleIn(t, [-.9, y, -.9], [.9, y + 3, -.9], .05, '#b8bcbf'); poleIn(t, [-.9, y, .9], [.9, y + 3, .9], .05, '#b8bcbf'); }
    bx(t, 0, H, 0, 3, 2.4, 3, '#c9cdd0');
    for (const [sx, sz, sh] of gs) if (Math.hypot(sx - cx, sz - cz) < 32) poleIn(t, [0, H, 0], [sx - cx, sh + .3, sz - cz], .18, '#d6d9db');
    addCol(cx - 1.2, cz - 1.2, cx + 1.2, cz + 1.2);
  });
  // Conjunto ROJO del mapa satelital (z = -14 a -72.5):
  // 1) 2 silos aéreos Piccinini sobre patas naranjas + noria pegados al muro sur del Semillero
  // 2) Semillero "Don Enrique" (z = -22.5..-42.5) con el anexo blanco de oficinas delante de sus 2/3 derechos
  // 3) 2 galpones parabólicos verdes adosados pared con pared al norte del Semillero (z = -42.5..-72.5)
  // 4) Hilera de 4 silitos bajos y tanque cisterna horizontal junto a la pared norte del segundo galpón verde (z = -73..-81)
  {
    const g = group(-496.5, -32.5, Math.PI / 2);   // frente mirando a la avenida (+x); +lx va hacia el norte (-z)
    const BRICK = '#8f4a36';

    // --- 1) Silos aéreos Piccinini sobre patas naranjas (pegados a la izquierda/sur del Semillero, lx = -13.3 y -19.0) ---
    for (const [lx, lz] of [[-13.3, -.8], [-19.0, -2.2]]){
      const legs = new THREE.Group(); legs.position.set(lx, 0, lz); g.add(legs);
      for (let k = 0; k < 6; k++){
        const a = k / 6 * Math.PI * 2;
        poleIn(legs, [Math.cos(a) * 2.7, 0, Math.sin(a) * 2.7], [Math.cos(a) * 2.8, 5.8, Math.sin(a) * 2.8], .13, '#d9772b');
      }
      // anillo naranja y cono tolva inferior
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, .24, 22), lam({ color: 0xd9772b })); ring.position.y = 5.8; legs.add(ring);
      const hopper = new THREE.Mesh(new THREE.ConeGeometry(2.95, 2.5, 22).rotateX(Math.PI), lam({ color: 0xa5adb3 })); hopper.position.y = 4.55; legs.add(hopper);
      cylIn(legs, 0, 5.8 + 3.7, 0, 2.95, 7.4, '#b3bbc1');
      for (let y = 7.2; y < 13; y += 1.9){
        const bnd = new THREE.Mesh(new THREE.CylinderGeometry(2.99, 2.99, .1, 22), lam({ color: 0x949ca3 })); bnd.position.y = y; legs.add(bnd);
      }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.08, 1.55, 22).translate(0, .775, 0), lam({ color: 0x9ea6ac })); roof.position.y = 13.2; legs.add(roof);
      signIn(legs, 'PICCININI', 0, 10.7, 2.98, 2.5, .44, '#b3bbc1', '#3f444a');
      const wx = -496.5 + lz, wz = -32.5 - lx;
      addCol(wx - 3, wz - 3, wx + 3, wz + 3);
      mapRects.push([wx - 2.9, wz - 2.9, wx + 2.9, wz + 2.9, '#a9b1b8']);
    }
    // Noria elevadora blanca detrás de los 2 silos Piccinini (como se ve asomando arriba a la izquierda en la foto)
    {
      const nx = -14.8, nz = -6.2, nH = 22.5;
      for (const [px, pz] of [[-.75, -.75], [.75, -.75], [-.75, .75], [.75, .75]]) poleIn(g, [nx + px, 0, nz + pz], [nx + px, nH, nz + pz], .09, '#d8dce0');
      for (let y = 2; y < nH; y += 2.8){
        poleIn(g, [nx - .75, y, nz + .75], [nx + .75, y + 2.8, nz + .75], .05, '#cfd4d8');
        poleIn(g, [nx - .75, y, nz - .75], [nx + .75, y + 2.8, nz - .75], .05, '#cfd4d8');
      }
      bx(g, nx, nH, nz, 2.4, 2.2, 2.4, '#d8dce0');
      poleIn(g, [nx, nH + .4, nz], [-13.3, 14.6, -.8], .16, '#d8dce0');
      poleIn(g, [nx, nH + .4, nz], [-19.0, 14.6, -2.2], .16, '#d8dce0');
      poleIn(g, [nx, nH + .4, nz], [-8.5, 8.2, -4.5], .15, '#d8dce0');
    }

    // --- 2) Semillero "Don Enrique" (edificio de ladrillo de 2 plantas: lx = -10..+10, w = 20 m, h = 7.6 m, d = 12 m) ---
    bx(g, 0, 0, -6, 20, 7.6, 12, BRICK);
    bx(g, 0, 7.6, -6, 20.3, .35, 12.3, '#7a3f2e');
    // 6 ventanales superiores con columnas de ladrillo intermedias y franjas azules
    for (let k = 0; k < 6; k++) bx(g, -7.75 + k * 3.1, 4.95, .05, 2.65, 1.55, .1, '#b8c5cc');
    bx(g, 0, 4.65, .08, 19.6, .26, .1, '#2452a0');
    bx(g, 0, 6.58, .08, 19.6, .18, .1, '#2452a0');
    // Cartel blanco corrido sobre todo el ancho del edificio de ladrillo
    bx(g, 0, 3.18, .07, 19.5, 1.46, .08, '#f4f2ec');
    signIn(g, 'SEMILLERO "DON ENRIQUE"', .5, 4.02, .13, 11.5, .64, '#f4f2ec', '#1f4796');
    signIn(g, 'COOPERATIVA AGRIC. GANAD. DE PEYRANO LTDA.', 0, 3.4, .13, 19.0, .58, '#f4f2ec', '#22262e');
    // Portón verde alto de camiones a la izquierda (lx = -10..-4, descubierto junto al anexo blanco)
    bx(g, -7.0, 0, .06, 4.6, 3.08, .1, '#2b4f37');
    bx(g, -7.0, 0, .09, .08, 3.08, .06, '#1a3322');
    for (const y of [.75, 1.5, 2.25]) bx(g, -7.0, y, .09, 4.5, .06, .05, '#213f2b');

    // Anexo blanco de oficinas de 1 planta DELANTE de los 2/3 derechos del Semillero (lx = -4..+10, w = 14 m, d = 3.6 m, h = 3.12 m)
    bx(g, 3.0, 0, 1.8, 14.0, 3.12, 3.6, '#f2f2ee');
    bx(g, 3.0, 0, 1.8, 14.08, .88, 3.68, BRICK);                 // zócalo de ladrillo a la vista
    bx(g, 3.0, 2.82, 3.62, 14.06, .28, .08, '#2452a0');          // franja azul superior
    bx(g, 3.0, 3.12, 1.8, 14.16, .12, 3.74, '#e6e6e0');          // parapeto blanco del techo
    bx(g, .5, 0, 3.62, 1.05, 2.25, .1, '#f7f7f4');
    bx(g, .5, 0, 3.65, .86, 2.15, .08, '#2b4f37');
    bx(g, .5, 0, 4.35, 1.6, .28, 1.4, '#bdb8ac');                // escalón/rampa de entrada con baranda
    poleIn(g, [-.2, .28, 3.7], [-.2, 1.05, 4.95], .03, '#2b2b2b');
    poleIn(g, [1.2, .28, 3.7], [1.2, 1.05, 4.95], .03, '#2b2b2b');
    for (const wx of [-1.9, 3.0, 5.9, 8.4]){
      bx(g, wx, 1.02, 3.62, 1.95, 1.18, .08, '#ffffff');
      bx(g, wx, 1.08, 3.65, 1.75, 1.06, .08, '#2b4f37');
    }

    // --- 3) Dos galpones parabólicos verdes PEGADOS al lado derecho/norte del Semillero (lx = +10..+22 y lx = +22..+40 -> z = -42.5..-72.5) ---
    const addArchedRoof = (cx, yBase, cz, w, archH, len, colorHex, frontWallColor) => {
      const segs = 18;
      for (let i = 0; i < segs; i++){
        const t0 = -0.5 + i / segs, t1 = -0.5 + (i + 1) / segs, tm = (t0 + t1) / 2;
        const x0 = t0 * w, x1 = t1 * w, xm = tm * w;
        const y0 = (1 - 4 * t0 * t0) * archH, y1 = (1 - 4 * t1 * t1) * archH, ym = (y0 + y1) / 2;
        const dx = x1 - x0, dy = y1 - y0, sl = Math.hypot(dx, dy) + .04, ang = Math.atan2(dy, dx);
        const p = new THREE.Mesh(new THREE.BoxGeometry(sl, .1, len), lam({ color: colorHex }));
        p.position.set(cx + xm, yBase + ym, cz); p.rotation.z = ang; p.castShadow = p.receiveShadow = true; g.add(p);
        if (ym > .05){
          for (const fz of [cz + len / 2 - .06, cz - len / 2 + .06]){
            const tymp = new THREE.Mesh(new THREE.BoxGeometry(dx + .05, ym, .12), lam({ color: frontWallColor }));
            tymp.position.set(cx + xm, yBase + ym / 2, fz); g.add(tymp);
          }
        }
      }
    };

    // Galpón parabólico verde 1 (lx = 10..22, z = -42.5..-54.5)
    bx(g, 16.0, 0, -7.2, 12.0, 4.3, 17.6, '#2e6645');
    bx(g, 12.6, 0, 1.85, 5.2, 4.2, .34, '#eeeeea');
    bx(g, 20.3, 0, 1.85, 3.4, 4.2, .34, '#eeeeea');
    bx(g, 11.4, 1.0, 2.06, 1.3, 1.3, .08, '#274e36');
    bx(g, 13.5, 0, 2.06, .95, 2.1, .08, '#dcdcd6');
    bx(g, 16.9, 0, 1.82, 3.4, 4.45, .28, '#14291c');
    bx(g, 15.6, 0, 2.06, 1.1, 4.4, .08, '#28583c');
    addArchedRoof(16.0, 4.25, -7.0, 12.2, 1.85, 18.2, 0x2e6645, 0x295c3e);

    // Galpón parabólico verde 2 (lx = 22..40, z = -54.5..-72.5)
    bx(g, 31.0, 0, -8.2, 18.0, 4.1, 19.6, '#2c6041');
    bx(g, 24.4, 0, 1.85, 4.8, 4.05, .34, '#eeeeea');
    bx(g, 37.6, 0, 1.85, 4.8, 4.05, .34, '#eeeeea');
    bx(g, 31.0, 0, 1.82, 8.4, 4.15, .28, '#122419');
    bx(g, 27.6, 0, 2.06, 1.8, 4.1, .08, '#255237');
    bx(g, 34.4, 0, 2.06, 1.8, 4.1, .08, '#255237');
    addArchedRoof(31.0, 4.05, -8.0, 18.2, 1.75, 20.2, 0x2c6041, 0x255237);

    // --- 4) Hilera de 4 silitos bajos junto al muro norte del galpón verde 2 (lx = 43.2, lz = -6..-19) + tanque cisterna horizontal al frente ---
    for (const sz of [-6.5, -10.5, -14.5, -18.5]){
      cylIn(g, 43.0, 3.1, sz, 1.65, 6.2, '#b2bac0');
      const cn = new THREE.Mesh(new THREE.ConeGeometry(1.75, .95, 18).translate(0, .475, 0), lam({ color: 0x9aa2a8 }));
      cn.position.set(43.0, 6.2, sz); g.add(cn);
    }
    {
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 4.8, 18), lam({ color: 0xc2c7cb }));
      tk.rotation.z = Math.PI / 2; tk.position.set(45.5, 1.55, -1.8); tk.castShadow = true; g.add(tk);
      for (const sx of [44.0, 47.0]) bx(g, sx, 0, -1.8, .45, 1.1, 1.8, '#8d8b84');
    }

    // Playón / vereda de hormigón frente al Semillero y galpones verdes + transformador sobre doble poste de hormigón
    bx(g, 13.0, 0, 4.2, 54.0, .18, 4.6, '#bdb8ac');
    {
      const tx = 19.5, tz = 6.2;
      for (const dx of [-1.1, 1.1]){
        cylIn(g, tx + dx, 4.6, tz, .22, 9.2, '#aba69c');
        bx(g, tx + dx, 8.6, tz, .14, .14, 1.4, '#7a7e82');
      }
      bx(g, tx, 4.8, tz, 2.6, .18, .7, '#9a968c');
      bx(g, tx, 5.0, tz, 1.35, 1.25, .85, '#8a9196');
      bx(g, tx, 7.6, tz, 2.5, .12, .15, '#7a7e82');
    }

    colLocal(g, -10, -12, 10, 3.7, '#8f4a36');
    colLocal(g, 10, -18, 40, 2.1, '#2e6645');
    colLocal(g, 41.2, -20.2, 47.8, -.5, '#b2bac0');
    mapLabels.push([-505, -45, 'Cooperativa']);
  }

  // Si quedó algún galpón grande en el fondo oeste del predio, dibujarlo también
  big.forEach(pts => {
    const o = obb(pts), g = group(o.cx, o.cz, Math.PI / 2 - o.ang), l = o.len, w = o.wid;
    bx(g, 0, 0, 0, w, 8.5, l, '#c3c7ca'); bx(g, 0, 0, 0, w + .1, 1, l + .1, '#9aa1a6');
    gableIn(g, 0, 8.5, 0, l + .8, Math.min(3.2, w * .2), w + 1, '#9aa3a8', Math.PI / 2);
    colLocal(g, -w / 2, -l / 2, w / 2, l / 2, '#c3c7ca');
  });

  // alambrado divisorio en z = -82.5 (entre la Cooperativa y la Casa Azul) y cortina de árboles sobre la RP 20-S
  const fence = (ax, az, bx2, bz) => { const l = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(l / 3)); for (let k = 0; k <= n; k++){ const t = k / n; poles.add(ax + (bx2 - ax) * t, 0, az + (bz - az) * t, .08, 1.9, .08, 0, '#9aa0a5'); } const g = group(0, 0); poleIn(g, [ax, 1.8, az], [bx2, 1.8, bz], .025, '#9aa0a5'); poleIn(g, [ax, .9, az], [bx2, .9, bz], .02, '#9aa0a5'); addCol(Math.min(ax, bx2) - .1, Math.min(az, bz) - .1, Math.max(ax, bx2) + .1, Math.max(az, bz) + .1); };
  fence(-522, -82.5, -492.3, -82.5); fence(-492.3, -82.5, -492.3, -74.5);
  for (let t = 0; t < 1; t += .045){ const x = -548 + (-588 + 548) * t, z = -24 + (-140 + 24) * t; treeSpots.push([x - 6, z, R(1.1, 1.5), false]); }

  // =========================================================================
  // CASITAS AL NORTE DEL SEMILLERO sobre Gran Av. 25 de Mayo (fotos de Street View + satélite del usuario), de sur a norte:
  // A) galpón de chapa blanca con portón doble · B) casa blanca de techo plano con cenefa naranja, zócalo salmón y ventana con persiana gris ·
  // C) tramo rosado con puerta · D) pilares de ladrillo con portón de malla, puentecito de tablas sobre la zanja y galponcito de ladrillo atrás ·
  // E) casa blanca con alero de tejas, jardín tupido y torrecita de 2 pisos con techo de tejas y chimenea ·
  // F) pilares de ladrillo con portón de reja negro, cerco de santa rita roja, pilar con buzón y tranquera de caño al camino de tierra ·
  // G) galpón gris grande con techo redondo (parabólico) al fondo del camino. Adelante de todo, la zanja con pasto.
  // =========================================================================
  {
    const G = group(-498.5, -84.0, Math.PI / 2);   // local: +lz = hacia la avenida (+x), +lx = hacia el norte (-z)
    const Wd = (lx, lz) => [-498.5 + lz, -84.0 - lx];
    const rectL = (lx0, lz0, lx1, lz1, y, col) => { const [ax, az] = Wd(lx0, lz0), [bx2, bz] = Wd(lx1, lz1); flat.rect(Math.min(ax, bx2), Math.min(az, bz), Math.max(ax, bx2), Math.max(az, bz), y, col); };
    const LAD = '#a95f45', NAR = '#d9804e', SAL = '#d98c78', IRON = '#232323';
    const barras = (x, y0, z, w, h, col = IRON, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(G, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(G, x, y, z, w, .04, .04, col); };
    const pilar = (lx, lz, h = 1.9) => bx(G, lx, 0, lz, .45, h, .45, LAD);

    // --- piso: pasto adelante, zanja con agua y pasto, entradas de tierra / cemento
    rectL(0, 0, 42, 6.2, .05, '#6f8f45');
    rectL(0, 3.3, 42, 4.9, .066, '#4f6b33'); rectL(0, 3.9, 42, 4.3, .068, '#5d5a3e');            // zanja
    rectL(.4, 0, 4.6, 6.2, .075, '#a89678');                                                       // entrada al galpón de chapa
    rectL(36.3, 0, 39.9, 6.2, .075, '#a69476'); rectL(36.6, -11.2, 39.6, 0, .06, '#a69476');        // camino de tierra al galpón gris
    rectL(26.5, 0, 27.1, 6.2, .075, '#c2bdb2'); rectL(27.9, 0, 28.5, 6.2, .075, '#c2bdb2');        // dos huellas de cemento al portón negro (w25_1)
    for (let k = 0; k < 9; k++) bx(G, 13.95 + k * .27, 0, 4.1, .24, .1, 2.0, k % 2 ? '#8a6e52' : '#9c7f60');   // puentecito de tablas (foto)

    // --- A) galpón de chapa blanca con portón doble (lx 0.4..4.6)
    bx(G, 2.5, 0, -5, 4.2, 3.0, 10, '#e4e7e9'); boxIn(G, 2.5, 3.08, -5, 4.4, .1, 10.3, '#cfd3d6', -.04);
    for (const s of [-1, 1]) bx(G, 2.5 + s * .95, 0, .03, 1.85, 2.7, .05, '#f1f2f3');
    for (let x = .7; x < 4.4; x += .22) bx(G, x, 0, .07, .04, 2.7, .02, '#c3c8cc');
    colLocal(G, .4, -10, 4.6, 0, '#e4e7e9');

    // --- B) casa blanca, techo plano, cenefa naranja arriba y zócalo salmón; ventana chica con reja y ventana con persiana gris
    bx(G, 7.8, 0, -4.5, 6.4, 3.0, 9, '#eceae4');
    bx(G, 7.8, 2.7, .03, 6.45, .32, .1, NAR); bx(G, 7.8, 0, .03, 6.45, .45, .08, SAL);
    for (const [x, y, w, h] of [[5.6, 1.6, .8, .6], [9.9, .7, 1.1, .5], [7.2, 2.0, .6, .4]]) bx(G, x, y, .05, w, h, .02, '#d6d2c8');   // manchas
    bx(G, 6.2, 1.1, .05, 1.0, 1.0, .05, '#3b4a55'); barras(6.2, 1.1, .1, 1.0, 1.0, '#e6e6e6', .12);
    bx(G, 8.9, .8, .04, 1.65, 1.6, .06, '#b9b6ae');                                                // marco gris
    bx(G, 8.9, .95, .08, 1.3, 1.3, .04, '#9a9da0'); for (let y = 1.0; y < 2.2; y += .09) bx(G, 8.9, y, .105, 1.3, .015, .01, '#86898c');   // persiana de enrollar
    bx(G, 8.9, 0, .45, 1.3, .2, .7, '#b9b6ae');                                                    // escalón
    cylIn(G, 9.2, 3.6, -6, .55, 1.2, '#9aa0a5');                                                   // tanque en el techo
    colLocal(G, 4.6, -9, 11, 0, '#eceae4');

    // --- C) tramo rosado con puerta
    bx(G, 12.3, 0, -4.8, 2.6, 3.0, 9, SAL); bx(G, 12.3, 2.7, .03, 2.65, .32, .1, NAR);
    bx(G, 12.3, 0, .04, .9, 2.1, .06, '#9a4a35');
    colLocal(G, 11, -9.6, 13.6, 0, SAL);

    // --- D) pilares de ladrillo con portón de malla; tapiales de ladrillo hacia adentro y galponcito de ladrillo con techo oscuro
    pilar(13.85, 0); pilar(16.15, 0);
    bx(G, 15, 0, 0, 1.85, .05, .05, IRON); barras(15, .05, 0, 1.85, 1.75, '#6a6e72', .1);
    for (const x of [13.85, 16.15]) bx(G, x, 0, -2, .25, 1.9, 4, LAD);
    bx(G, 15.6, 0, -6.6, 4.4, 2.6, 5.2, LAD); gableIn(G, 15.6, 2.6, -6.6, 5.8, .9, 4.9, '#3a3d40', Math.PI / 2);
    rectL(13.9, -4, 16.1, 0, .06, '#c2bdb2');
    colLocal(G, 13.4, -9.2, 17.8, -4, LAD); colLocal(G, 13.6, -.3, 14.1, .3, null); colLocal(G, 15.9, -.3, 16.4, .3, null);

    // --- E) casa blanca con alero de tejas coloniales, zócalo de ladrillo, jardín tupido y torrecita de 2 pisos con techo a 4 aguas (w25_1..w25_4)
    bx(G, 21.4, 0, -6, 9.6, 2.95, 9, '#f3f1eb');
    bx(G, 21.4, 0, -1.46, 9.66, .42, .08, '#9e684e');                                               // zócalo de ladrillo al frente (w25_1)
    bx(G, 21.4, 2.95, -6, 9.72, .22, 9.1, '#e6e2d8');                                               // carga superior
    { const eave = new THREE.Mesh(new THREE.BoxGeometry(9.95, .14, 1.25), lam({ color: 0xb8593a })); eave.position.set(21.4, 2.86, -1.05); eave.rotation.x = .28; eave.castShadow = true; G.add(eave);
      bx(G, 21.4, 2.66, -1.52, 9.9, .14, .12, '#ece9e1');                                           // cenefa blanca bajo alero
      for (let k = 0; k < 22; k++){ const t = new THREE.Mesh(new THREE.BoxGeometry(.09, .11, 1.25), lam({ color: 0x9c482e })); t.position.set(16.6 + k * .455, 2.93, -1.05); t.rotation.x = .28; G.add(t); } }
    // ventana corrediza izquierda con marco y hojas (w25_4)
    bx(G, 18.0, 1.0, -1.46, 1.48, 1.24, .06, '#e6e4de'); bx(G, 18.0, 1.06, -1.43, 1.34, 1.12, .05, '#31404a');
    bx(G, 18.0, 1.06, -1.40, .05, 1.12, .03, '#e6e4de');
    // porche de entrada con puerta verde agua clara (w25_1)
    bx(G, 20.6, 0, -1.46, 1.02, 2.15, .07, '#dcd9d0'); bx(G, 20.6, .02, -1.43, .90, 2.08, .05, '#7ba482');
    // ventana ancha derecha con persiana/cortina clara (w25_1)
    bx(G, 23.8, .96, -1.46, 1.65, 1.28, .06, '#e6e4de'); bx(G, 23.8, 1.02, -1.43, 1.52, 1.16, .05, '#cfd2ce');
    for (let y = 1.08; y < 2.14; y += .09) bx(G, 23.8, y, -1.39, 1.50, .018, .01, '#b6bab4');
    // torrecita de 2 pisos atrás con techo piramidal/4 aguas, faja de ladrillo, chimenea y tanque blanco (w25_1..w25_3)
    bx(G, 21.8, 2.95, -7.2, 4.6, 2.65, 4.6, '#d9d6ce');
    bx(G, 21.8, 5.20, -7.2, 4.68, .42, 4.68, '#9a5d44');                                            // banda superior de ladrillo
    hipIn(G, 21.8, 5.60, -7.2, 5.2, 5.2, 1.35, '#8c8880');                                          // techo 4 aguas gris-teja (w25_2/w25_3)
    bx(G, 21.8, 6.55, -7.2, .68, .95, .68, '#9a543c'); bx(G, 21.8, 7.50, -7.2, .80, .12, .80, '#7a4230');   // chimenea central
    bx(G, 21.8, 3.75, -4.87, 1.1, .95, .06, '#36444e');
    bx(G, 24.9, 2.95, -8.8, 1.1, .9, 1.1, '#9a5d44'); cylIn(G, 24.9, 4.45, -8.8, .52, 1.15, '#eceee9');     // tanque blanco elevado
    colLocal(G, 16.6, -10.5, 26.2, -1.5, '#f3f1eb');
    for (const [lx, lz, s] of [[17.2, -.4, .9], [18.6, .3, 1.1], [19.8, -.6, .8], [21.2, .4, 1.2], [22.6, -.3, .9], [24.0, .5, 1.0], [25.2, -.5, .8], [23.4, 1.6, .7], [18.0, 1.9, .6]]){ const [x, z] = Wd(lx, lz); addBush(x, z, s, 0); }
    addTree(...Wd(21.5, -.2), .82, false, ['#4b7a30', '#5e8a3a', '#557f35']);                       // árbol verde del jardín (w25_1/w25_4)
    pilar(16.4, .2, 1.25); pilar(26.2, .2, 1.25);

    // --- F) pilares de ladrillo con capitel, portón negro doble, santa rita roja tupida, pilar con buzón rojo y tranquera (w25_1..w25_3)
    pilar(26.4, .2, 2.05); bx(G, 26.4, 2.05, .2, .54, .09, .54, '#ccc8be');
    pilar(28.9, .2, 2.05); bx(G, 28.9, 2.05, .2, .54, .09, .54, '#ccc8be');
    barras(27.65, 0, .2, 2.05, 1.92, IRON, .14); bx(G, 27.65, .95, .2, 2.05, .05, .05, IRON);
    barras(32.2, 0, .25, 6.4, 1.25, IRON, .16);
    for (let lx = 29.2; lx < 35.4; lx += .85){ const [x, z] = Wd(lx, -.5); const s = R(.95, 1.25);
      crowns.add(x, .85 * s, z, 1.15 * s, 1.0 * s, 1.05 * s, R(0, 6), '#3f6b2a');
      for (let k = 0; k < 5; k++) crowns.add(x + R(-.6, .6), R(.7, 1.85) * s, z + R(-.6, .4), .40, .34, .40, R(0, 6), pick(['#c43e2d', '#d9583a', '#b8322a', '#e04f3a'])); }
    colLocal(G, 28.8, -1.1, 35.6, .4, null);
    pilar(35.85, .2, 1.95); bx(G, 35.85, 1.95, .2, .54, .09, .54, '#ccc8be');
    bx(G, 35.85, 1.25, .44, .36, .34, .04, '#f2f2ee');                                              // medidor blanco (w25_2)
    bx(G, 35.45, .75, .52, .34, .42, .30, '#c0392b'); bx(G, 35.45, 0, .52, .22, .75, .22, '#9a5d44');   // buzón rojo con techito (w25_2)
    bx(G, 36.15, 0, .2, .22, 1.7, .22, '#6e523a'); bx(G, 40.1, 0, .2, .22, 1.7, .22, '#6e523a');   // postes de la tranquera
    for (const y of [.35, .75, 1.15]) bx(G, 38.1, y, .2, 3.8, .06, .06, '#8d8f8c');
    for (const x of [37.1, 38.1, 39.1]) bx(G, x, .3, .2, .06, .9, .06, '#8d8f8c');
    { const d = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 4.1, 6), lam({ color: 0x8d8f8c })); d.position.set(38.1, .75, .2); d.rotation.z = Math.atan2(.85, 3.8) + Math.PI / 2; G.add(d); }
    colLocal(G, 36.1, -.1, 40.2, .3, null);
    // alambrado del campo, después de la tranquera
    for (let lx = 40.4; lx < 46; lx += 2.6) bx(G, lx, 0, .2, .12, 1.3, .12, '#6e523a');
    for (const y of [.5, .9, 1.25]) bx(G, 43.2, y, .2, 5.8, .02, .02, '#9a9a95');

    // --- G) galpón gris grande de techo redondo al fondo del camino (frente con portones mirando a la avenida)
    {
      const gg = group(-520.5, -122.1, Math.PI / 2), W2 = 6.8, L = 22, HS = 4.2, HR = 3.6;   // local x = ancho (hacia el norte), z = largo (hacia la avenida)
      const top = x => HS + HR * Math.sqrt(Math.max(0, 1 - (x / W2) ** 2));
      const arc = off => { const p = []; for (let k = 0; k <= 28; k++){ const x = -W2 + k * 2 * W2 / 28; p.push(new THREE.Vector2(x, top(x) + off)); } return p; };
      // cuerpo central remetido 0.22 m de los testeros para eliminar Z-fighting en frente, fondo y laterales
      bx(gg, 0, 0, 0, 2 * W2 - .08, HS - .04, L - .44, '#8f969c');
      { const sh = new THREE.Shape(); sh.moveTo(-W2, 0); for (const p of arc(0)) sh.lineTo(p.x, p.y); sh.lineTo(W2, 0); sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: false });
        for (const z of [L / 2 - .22, -L / 2]){ const m = new THREE.Mesh(geo, lam({ color: '#9aa1a7' })); m.position.z = z; m.castShadow = m.receiveShadow = true; gg.add(m); } }
      { const t = arc(.18), b = arc(.04).reverse(), sh = new THREE.Shape(); sh.moveTo(t[0].x, t[0].y); for (const p of t) sh.lineTo(p.x, p.y); for (const p of b) sh.lineTo(p.x, p.y); sh.closePath();
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: L + .4, bevelEnabled: false }), lam({ color: '#7f878d', side: THREE.DoubleSide })); m.position.z = -L / 2 - .2; m.castShadow = true; gg.add(m); }
      for (let x = -W2 + .6; x < W2; x += .55) bx(gg, x, 0, L / 2 + .03, .04, Math.min(top(x), HS + 2.2) - .1, .025, '#808890');   // chapa acanalada del frente
      for (const s of [-1, 1]) bx(gg, s * 1.6, 0, L / 2 + .07, 3.1, 4.6, .06, '#a3aab0');          // portones corredizos
      bx(gg, 0, 0, L / 2 + .11, .08, 4.6, .03, '#6f767c');
      colLocal(gg, -W2, -L / 2, W2, L / 2, '#8f969c');
    }

    // árboles y postes de la vereda (fotos)
    addTree(...Wd(4.9, 3.0), 1.05, false, ['#3f6b2a', '#4b7a30', '#557f35']);
    addTree(...Wd(11.8, 5.2), 1.2, false, ['#3f6b2a', '#4b7a30', '#557f35']);
    addTree(...Wd(17.6, 2.6), 1.15, false, ['#3f6b2a', '#4b7a30', '#557f35']);
    addTree(...Wd(33.2, 5.0), 1.05, false, ['#3f6b2a', '#4b7a30', '#557f35']);
    { const [x, z] = Wd(13.2, 5.4); poles.add(x, 0, z, .12, 8, .12, 0, '#d9907a'); addCol(x - .15, z - .15, x + .15, z + .15); }
    { const [x, z] = Wd(41, 5.6); poles.add(x, 0, z, .12, 7.5, .12, 0, '#d9622b'); trims.add(x, 7.4, z + .8, .12, .12, 1.8, 0, '#d9622b'); addCol(x - .15, z - .15, x + .15, z + .15); }
    // acoplado chico de madera en el pasto, frente a la casa blanca (foto)
    bx(G, 8.6, .48, 3.0, 2.4, .62, 1.4, '#6b5340'); for (const z of [2.25, 3.75]) bx(G, 8.6, .6, z, 2.4, .5, .05, '#7a6048');
    for (const z of [3.85, 2.15]) poleIn(G, [9.2, .34, z - .09], [9.2, .34, z + .09], .34, '#262626');
    poleIn(G, [7.4, .44, 3.0], [6.0, .12, 3.0], .05, '#3b3b3b');
    mapLabels.push([-520.5, -122.1, 'Galpón']);
  }
}

// =========================================================================
// AV. 25 DE MAYO 1070 (lado este, entre Monguillot y Bv. Lavalle) — Street View, fotos del patio y dibujo del usuario sobre el satélite
// El frente da a la avenida. De adelante hacia el fondo: casa ocre de techo plano a todo el ancho del lote (con la cochera techada
// adelante, del lado de la canchita) · galería a todo el ancho detrás de la casa, mirando al patio · patio con pileta del lado del
// baldío, parque con hamaca de madera, muro ocre y cerco de cañas. Al costado: baldío hacia la esquina de Monguillot y del otro lado
// la canchita de fútbol con dos arcos de madera y un techito para el auto.
// =========================================================================





/* =========================================================
   Subdivisión interior de manzanas: patios, medianeras y tapiales
   ========================================================= */
const CIVIC_EXCL = [
  [-90, -330, -55, -250],   // Esc. 186 + Escuela Taller 167 + casas esquina Córdoba/Lavalle + iglesia
  [-60, -281, -13, -250],   // Iglesia + salón trasero y patio con garaje
  [-91, -400, -63, -352],   // Museo + Bomberos
  [13, -432, 62, -398]      // Comuna extendida
];
// lotes armados a mano: sin medianeras, patios, tapiales ni árboles automáticos de dosel encima
const HAND_LOTS = [COOP_POLY, PLAZA_INM, CHACRA26_POLY, AGUA_POLY, CENT_EAST_POLY, ESC186_POLY, MALV_POLY, TERM_POLY, QUINTA_POLY, GALP26_POLY, CASITAS_COOP_POLY, CASA1070_POLY, TRI_SEMILLERO_POLY, PLAZA_SAGRADA_POLY, BV_FC_CAT_POLY, LA_RIOJA_ESTACION_POLY, MANZANA_BRUNET_RIOJA_POLY, AMFAC_INT_POLY, ESQ_AGUA_POLY, PLAZA_SE_SUR_POLY, SANLUIS_E_POLY, SANLUIS_SO_POLY, ENTRERIOS_O_POLY, JUJUY_S_POLY, CORREO_N_POLY, DIABLITO_S_POLY, COMISARIA_POLY, JUJUY_SO_POLY, JUJUY_N_POLY, AVC_O_POLY, BRUNET_N_POLY, MANZANA_BRUNET_POLY, ARIGA_POLY, CENT_O_BRUNET_RIOJA_POLY, CENT_E_BRUNET_RIOJA_POLY, CENT_E_RIOJA_CAT_POLY, CENT_O_RIOJA_CAT_POLY, BRUNET_S_POLY, CORDOBA_E_POLY, ESCEN_N_POLY, ESCEN_E_POLY, LAV_ER_MONG_POLY, MONG_POLY, MONG_S_POLY, CORD_BOMB_POLY, MUSEO_POLY, BOMB_N_POLY, SAGARDUY_POLY, LAV25_POLY, LAV25_E_POLY, ACOPIO_POLY, HOGAR_POLY, HOGAR_SUR_POLY, SHELL_POLY, CENT_BOL_POLY, ESC_BRUNET_POLY, BRUNET_IND_POLY, CASA_IRI_POLY, CENT_O_BOL_POLY, CENT_O_MONG_BOL_POLY, CENT_E_MONG_BOL_POLY, CORRIENTES_25MAYO_POLY, POLIDEPORTIVO_POLY, CORDOBA_LAVALLE_SF_MONG_POLY, BRUNET_ER_RIOJA_POLY, MZ25_OESTE_POLY, SF_LAV_CORD_SL_POLY, LAV_SF_MONG_IND_POLY, IND_LAV_SF_SL_POLY, LA_IMPERIAL_POLY, IND_BRUNET_SF_POLY, BRUNET_N_55_POLY];
const inHandExcl = (x, z) => CIVIC_EXCL.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]) || HAND_LOTS.some(p => inPoly(x, z, p));

function buildBlockPatiosAndWalls(){
  const GRASS = ['#648441','#708e48','#5c7b3b','#77924e','#678246'];
  const PATIO = ['#bfb8aa','#c8c1b4','#b4ada0'];
  const MED_C = ['#d9d2c5','#cfc7b8','#c79a7e','#e2dcd0','#c4beb2'];
  const HEDGE = ['#436b33','#4e783c','#3c622e'];
  const inExcl = inHandExcl;
  const ptFree = (x, z) => !!region(...AB(x, z), 0) && !pointOnRoad(x, z) && !inPlaza(x - .5, z - .5, x + .5, z + .5) && !inOsmPark(x, z) && !inRailZone(x, z) && !inExcl(x, z);
  const segClear = (x0, z0, x1, z1, pad) => ptFree((x0 + x1) / 2, (z0 + z1) / 2) && ptFree(x0, z0) && ptFree(x1, z1) && !overlap(x0 - pad, z0 - pad, x1 + pad, z1 + pad);
  const putWallSeg = (horiz, fixed, a0, a1, h, th, col) => {
    const step = 2.5;
    let run = null;
    const flush = () => {
      if (!run || run[1] - run[0] < 1.8) return;
      const len = run[1] - run[0], mid = (run[0] + run[1]) / 2;
      const x = horiz ? mid : fixed, z = horiz ? fixed : mid;
      const sx = horiz ? len : th, sz = horiz ? th : len;
      walls.add(x, 0, z, sx, h, sz, 0, col);
      addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2);
    };
    for (let u = a0; u < a1 - .5; u += step){
      const v = Math.min(u + step, a1);
      const x0 = horiz ? u : fixed - th / 2, z0 = horiz ? fixed - th / 2 : u;
      const x1 = horiz ? v : fixed + th / 2, z1 = horiz ? fixed + th / 2 : v;
      if (segClear(x0, z0, x1, z1, .45)){ if (!run) run = [u, v]; else run[1] = v; }
      else { flush(); run = null; }
    }
    flush();
  };

  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++){
    const [ix0, iz0, ix1, iz1] = inner(i, j);
    if (ix1 - ix0 < 24 || iz1 - iz0 < 24) continue;
    // omitir manzanas totalmente cubiertas por un predio entero (ej. Polideportivo)
    if (plazaRects.some(r => ix0 + 2 >= r[0] && ix1 - 2 <= r[2] && iz0 + 2 >= r[1] && iz1 - 2 <= r[3])) continue;
    let any = false;
    for (const fx of [.2, .5, .8]) for (const fz of [.2, .5, .8]) if (ptFree(ix0 + (ix1 - ix0) * fx, iz0 + (iz1 - iz0) * fz)) any = true;
    if (!any) continue;

    // División tipo catastral argentina: lotes frentistas en los 4 lados + espina central / pulmón de manzana
    const cw = Math.min(18, (ix1 - ix0) * .24), midZ = (iz0 + iz1) / 2 + R(-2.5, 2.5);
    const xs = [ix0, ix0 + cw];
    for (let x = ix0 + cw + R(12, 16); x < ix1 - cw - 8; x += R(12, 16)) xs.push(x);
    xs.push(ix1 - cw, ix1);
    const parcels = [];
    for (let k = 0; k < xs.length - 1; k++){
      parcels.push([xs[k], iz0, xs[k + 1], midZ], [xs[k], midZ, xs[k + 1], iz1]);
    }
    // 1) Pasto variado por lote, losas de patio y alguna pileta en el pulmón libre
    let hadPool = false;
    for (const [lx0, lz0, lx1, lz1] of parcels){
      const cx = (lx0 + lx1) / 2, cz = (lz0 + lz1) / 2;
      if (!ptFree(cx, cz) || !ptFree(lx0 + 1.5, lz0 + 1.5) || !ptFree(lx1 - 1.5, lz1 - 1.5) ||
          !ptFree(lx0 + 1.5, lz1 - 1.5) || !ptFree(lx1 - 1.5, lz0 + 1.5)) continue;
      flat.rect(lx0 + .25, lz0 + .25, lx1 - .25, lz1 - .25, .17, pick(GRASS));
      const inBack = cz < midZ ? lz1 - R(4, 9) : lz0 + R(4, 9);
      const pw = R(4.2, Math.min(7.2, (lx1 - lx0) - 3)), pd = R(3.6, 5.8);
      const px0 = cx - pw / 2, pz0 = Math.max(lz0 + 1.5, inBack - pd / 2);
      const px1 = cx + pw / 2, pz1 = Math.min(lz1 - 1.5, pz0 + pd);
      if (px1 - px0 < 3 || pz1 - pz0 < 3) continue;
      if (segClear(px0, pz0, px1, pz1, .85)){
        if (!hadPool && rnd() < .14 && px1 - px0 >= 4.5 && pz1 - pz0 >= 3.2){
          hadPool = true;
          const ox0 = cx - 2.4, oz0 = (pz0 + pz1) / 2 - 1.4, ox1 = cx + 2.4, oz1 = (pz0 + pz1) / 2 + 1.4;
          flat.rect(ox0, oz0, ox1, oz1, .185, '#e7e2d7');
          flat.rect(ox0 + .35, oz0 + .35, ox1 - .35, oz1 - .35, .192, '#3498db');
          addCol(ox0, oz0, ox1, oz1);
        } else if (rnd() < .52){
          flat.rect(px0, pz0, px1, pz1, .18, pick(PATIO));
        }
      }
    }
    // 2) Medianeras internas continuas por tramo limpio
    putWallSeg(true, midZ, ix0 + 6, ix1 - 6, pick([1.9, 2.1, 2.2]), .24, pick(MED_C));
    for (let k = 1; k < xs.length - 1; k++){
      putWallSeg(false, xs[k], iz0 + 6, midZ - .2, pick([1.85, 2.05, 2.2]), .22, pick(MED_C));
      putWallSeg(false, xs[k], midZ + .2, iz1 - 6, pick([1.85, 2.05, 2.2]), .22, pick(MED_C));
    }
    // 3) Tapiales de cierre en huecos cortos (2.2..10.5 m) entre casas automáticas sobre la línea municipal (sin tapar baldíos grandes)
    const putFrontTapial = (horiz, fixed, a0, a1) => {
      const step = 1.6, th = .22;
      let run = null, prevBlocked = false;
      const flush = nextBlocked => {
        if (run && prevBlocked && nextBlocked){
          const len = run[1] - run[0];
          if (len >= 2.0 && len <= 10.5){
            const mid = (run[0] + run[1]) / 2, h = pick([1.85, 2.0, 2.15]), col = pick(MED_C);
            const x = horiz ? mid : fixed, z = horiz ? fixed : mid;
            const sx = horiz ? len + .3 : th, sz = horiz ? th : len + .3;
            walls.add(x, 0, z, sx, h, sz, 0, col);
            trims.add(x, h, z, horiz ? sx + .04 : th + .08, .08, horiz ? th + .08 : sz + .04, 0, '#cfc9be');
            addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2);
          }
        }
        run = null;
      };
      for (let u = a0; u < a1 - .4; u += step){
        const v = Math.min(u + step, a1);
        const x0 = horiz ? u : fixed - th / 2, z0 = horiz ? fixed - th / 2 : u;
        const x1 = horiz ? v : fixed + th / 2, z1 = horiz ? fixed + th / 2 : v;
        if (segClear(x0, z0, x1, z1, .35)){ if (!run) run = [u, v]; else run[1] = v; }
        else { const hitBldg = overlap(x0 - .5, z0 - .5, x1 + .5, z1 + .5); flush(hitBldg); prevBlocked = hitBldg; }
      }
      flush(false);
    };
    putFrontTapial(true, iz0 + 1.8, ix0 + 4, ix1 - 4);
    putFrontTapial(true, iz1 - 1.8, ix0 + 4, ix1 - 4);
    putFrontTapial(false, ix0 + 1.8, iz0 + 4, iz1 - 4);
    putFrontTapial(false, ix1 - 1.8, iz0 + 4, iz1 - 4);
  }
}
buildBlockPatiosAndWalls();

/* =========================================================
   Casas en cada manzana
   ========================================================= */
const WALL_COLS = ['#f2ede3','#e8dcc4','#d9c7a7','#f5f0e6','#cfd8dc','#e7c9a9','#c97b5a','#b5654a','#e6d8ad','#d7e3c8','#f0d9d0','#efe3b8','#d6c2c9'];
const ROOF_COLS = ['#8e3b2f','#a24a35','#6b4a3a','#7a3229','#5f6366','#4a5a6a','#9a5a3a'];
const TRIM_COLS = ['#d8d4cc','#bfb9ae','#e9e5dc','#a9a39a'];
function tryHouse(cx, cz, w, d, front, core, twoFloorP, gableP, prob){
  if (USE_REAL_BUILDINGS) return;   // con los techos reales de Overture ya no se inventan casas
  const along = front === 'N' || front === 'S';
  const sx = along ? w : d, sz = along ? d : w;
  const reg = regionRect(cx - sx/2, cz - sz/2, cx + sx/2, cz + sz/2, 14);
  if (!reg || rnd() > prob[reg]) return;
  if (inPlaza(cx - sx/2, cz - sz/2, cx + sx/2, cz + sz/2) || inYard(cx, cz) || inOsmPark(cx, cz)) return;
  if (overlap(cx - sx/2 - .4, cz - sz/2 - .4, cx + sx/2 + .4, cz + sz/2 + .4)) return;
  const floors = rnd() < twoFloorP ? 2 : 1, h = floors * 3.1 + R(0, .4);
  walls.add(cx, 0, cz, sx, h, sz, 0, pick(WALL_COLS));
  if (rnd() < gableP){
    const rh = Math.min(sx, sz) * R(.28, .4), rc = pick(ROOF_COLS);
    if (along) roofs.add(cx, h, cz, sx + .6, rh, sz + .6, 0, rc); else roofs.add(cx, h, cz, sz + .6, rh, sx + .6, Math.PI/2, rc);
  } else trims.add(cx, h, cz, sx + .25, .55, sz + .25, 0, pick(TRIM_COLS));
  addCol(cx - sx/2, cz - sz/2, cx + sx/2, cz + sz/2);
  mapRects.push([cx - sx/2, cz - sz/2, cx + sx/2, cz + sz/2]);
  // puerta y ventanas en el frente
  const n = { N: [0,-1], S: [0,1], E: [1,0], W: [-1,0] }[front];
  const fx = cx + n[0] * sx/2, fz = cz + n[1] * sz/2;
  const put = (off, y, ww, hh, col) => along ? darks.add(fx + off, y, fz, ww, hh, .16, 0, col) : darks.add(fx, y, fz + off, .16, hh, ww, 0, col);
  const door = R(-.25, .25) * w;
  put(door, 0, 1.1, 2.2, '#5a3b22');
  for (let o = -w/2 + 1.6; o <= w/2 - 1.6; o += 2.8){
    if (Math.abs(o - door) > 1.6) put(o, 1.1, 1.3, 1.25, '#2b3440');
    if (floors > 1) put(o, 4.2, 1.3, 1.25, '#2b3440');
  }
}
function lots(start, end, make){
  let u = start;
  while (u < end - 6){ const e = Math.min(u + R(9, 15), end), w = e - u - R(.6, 2.5); if (w > 5.5) make(u + (e - u)/2, w); u = e; }
}
for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++){
  const [ix0, iz0, ix1, iz1] = inner(i, j);
  const ac = i*G + G/2, bc = j*G + G/2;
  const core = ac >= 78 && ac <= 351 && bc >= 39 && bc <= 351;
  const prob = { NE: core ? .93 : .62, SO: .6 };
  const twoFloorP = core && Math.abs(ac - 195) < 90 && bc < 260 ? .35 : .07;
  const gableP = core ? .35 : .6;
  const dMax = Math.min(17, (iz1 - iz0) / 2 - 1);
  const sb = () => core ? R(0, .6) : R(.5, 4);
  const corner = 15;
  lots(ix0, ix1, (u, w) => { const d = R(9, dMax), b = sb(); tryHouse(u, iz0 + b + d/2, w, d, 'N', core, twoFloorP, gableP, prob); });
  lots(ix0, ix1, (u, w) => { const d = R(9, dMax), b = sb(); tryHouse(u, iz1 - b - d/2, w, d, 'S', core, twoFloorP, gableP, prob); });
  lots(iz0 + corner, iz1 - corner, (u, w) => { const d = R(9, dMax), b = sb(); tryHouse(ix0 + b + d/2, u, w, d, 'W', core, twoFloorP, gableP, prob); });
  lots(iz0 + corner, iz1 - corner, (u, w) => { const d = R(9, dMax), b = sb(); tryHouse(ix1 - b - d/2, u, w, d, 'E', core, twoFloorP, gableP, prob); });
  // árboles en los fondos (si no hubiera mapa real de dosel Meta/WRI, usa el relleno aleatorio)
  if (!CANOPY_TREES.length){
    const n = core ? R(5, 10) : R(10, 18);
    for (let k = 0; k < n; k++) treeSpots.push([R(ix0 + 3, ix1 - 3), R(iz0 + 3, iz1 - 3), R(.8, 1.35), true]);
  }
}

/* =========================================================
   Árboles y faroles
   ========================================================= */

// Calzada real (sin contar la vereda de 3.5 m, porque pointOnRoad incluye veredas; incluye Bv. Ferrocarril NE/SO y pasos diagonales)
const onDiagRoad = (x, z, m) => distToPolyline(x, z, BV_FC_NE) < m || distToPolyline(x, z, BV_FC_SO) < m ||
  distToPolyline(x, z, PASO_OESTE) < m || distToPolyline(x, z, CHACABUCO_PTS) < m || distToPolyline(x, z, CATAMARCA_CONN) < m;
const onCarriageway = (x, z) => {
  const [a, b] = AB(x, z);
  if (inRailZone(x, z) || Math.abs(railDist(a, b)) * S < 5.2) return true;
  if (onDiagRoad(x, z, 5.5)) return true;
  const ia = Math.round(a / G), jb = Math.round(b / G);
  if (ia >= 0 && ia <= NA) {
    const hw = ia === 5 ? 8.9 : (ia === 2 || ia === 8) ? 8.4 : 4.4;
    if (Math.abs(a - ia * G) * S < hw && streetReg('A', ia * G, b)) return true;
  }
  if (jb >= 0 && jb <= NB) {
    const hw = (jb === 3 || jb === 11) ? 8.4 : 4.4;
    if (Math.abs(b - jb * G) * S < hw && streetReg('B', jb * G, a)) return true;
  }
  return false;
};

for (const [x, z, s, c] of treeSpots) if (!onDiagRoad(x, z, 6.2) && !onCarriageway(x, z)) addTree(x, z, s, c);
const SIN_ARBOLES = [[-37, -435, -23, -429.5], [-85, -352, -76, -347.5], [-90, -336, -54, -327], [-94, -321, -89, -307], [-14, -530.5, -9, -445], [9, -530.5, 14, -445], [13.5, -530.5, 33, -526.5], [-14, -14, -9, 43], [-43, 41.5, -13, 46], [9, -43, 14, 46], [13, -43, 42, -39], [13, 41.5, 46, 46], [9, 54.5, 14, 143.0], [13, 54.0, 44, 58.5], [13, 139.0, 52, 143.5], [-14.0, 54.5, -9.0, 143.0], [-43.0, 54.0, -13.0, 58.5], [-42.0, 139.0, -13.0, 143.5], [-66.5, 139.0, -41.0, 143.5], [-66.5, 82.0, -40.0, 143.5], [-94.5, 53.5, -40.0, 85.0], [-150.0, 53.5, -101.0, 71.0], [-480, -433.5, -398, -429.5], [-490, -47, -440, 25], [-191.0, -433.5, -186.5, -348.0], [-106.0, -433.5, -101.5, -348.0], [-191.0, -351.0, -101.5, -348.0], [-191.0, -433.5, -101.5, -429.0], [32.0, -43.5, 93.5, -39.0], [89.0, -43.5, 93.5, 46.0], [44.0, 41.5, 93.5, 46.0], [102.0, 54.0, 188.0, 59.0], [-191.0, -332.0, -186.5, -246.5], [-106.0, -332.0, -101.5, -246.5], [-191.0, -332.0, -101.5, -329.0], [-191.0, -251.0, -101.5, -246.5], [-285.5, -433.5, -280.5, -347.5], [-204.5, -433.5, -198.5, -347.5], [-285.5, -434.0, -198.5, -428.0], [-285.5, -352.0, -198.5, -347.0], [-204.5, -332.0, -198.5, -246.5], [-285.0, -251.5, -198.5, -246.0], [-285.5, -280.0, -280.5, -246.5], [-233.0, -332.5, -198.5, -328.5], [13.5, -544.5, 91.5, -539.0], [88.5, -588.0, 94.0, -540.0], [-187.5, -43.8, -101.5, -39.0], [-106.0, -40.0, -101.5, 46.0], [-191.2, -39.5, -186.5, 45.8], [-187.5, 41.5, -101.5, 46.5], [-203.5, -40.0, -198.5, 36.5], [-286.5, 2.0, -198.5, 38.0], [-286.5, -17.0, -281.5, 10.0], [89.0, 54.0, 94.0, 143.5], [44.0, 139.0, 94.0, 143.5], [15.0, -56.0, 94.0, -51.0], [89.0, -141.0, 94.0, -51.0], [26.0, -141.0, 94.0, -136.0]];   // veredas donde no van árboles automáticos (incl. Club Rivadavia sobre La Rioja y manzanas (3,6), (2,6), (5,7) y (5,5))
const frentePorton = (x, z) => CAR_OPEN.some(([x0, z0, x1, z1]) => x > x0 - 1.8 && x < x1 + 1.8 && z > z0 - 1.8 && z < z1 + 1.8)
  || SIN_ARBOLES.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);   // nada de árboles delante de un portón
for (const [x, z, s] of streetTreeSpots) if (!overlap(x - .8, z - .8, x + .8, z + .8) && !frentePorton(x, z) && !onDiagRoad(x, z, 6.2) && !onCarriageway(x, z)) addTree(x, z, s, false);
// Árboles rurales aleatorios solo en el anillo lejano fuera del área cubierta por el mapa real de dosel Meta/WRI
for (const [x, z, s] of ruralTreeSpots){
  if (CANOPY_TREES.length && x > -1480 && x < 1620 && z > -1480 && z < 1520) continue;
  if (!nearRuralRoad(x, z) && !inRiver(x, z, 4) && !nearRail(x, z, 7) && !inTownBox(x, z, 10) && !ruralExcl.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3])) addTree(x, z, s, false);
}
// Árboles reales del mapa global de altura de dosel Meta/WRI (1 m/px): cortinas rurales, arroyo y fondos de manzanas automáticas con sus alturas reales
{
  const TALL_COLS = ['#2d5627','#35612c','#274a24','#3f6a32'];
  const MED_COLS  = ['#3d6b2e','#4a7a36','#355e28','#56823c','#657a34'];
  let nTownCanopy = 0, nRuralCanopy = 0;
  for (let i = 0; i < CANOPY_TREES.length; i += 3){
    const x = CANOPY_TREES[i], z = CANOPY_TREES[i + 1], h = CANOPY_TREES[i + 2];
    if (inRiver(x, z, 4) || nearRail(x, z, 7)) continue;
    // RP 26-S (camino al cementerio): despejar calzada, cuneta, hilera de plátanos a mano (10 m), sendero peatonal (12.6 m) y alambrado (14.8 m)
    if (distToPolyline(x, z, RP26S_PTS) < 20 || distToPolyline(x, z, CHACABUCO_EXT) < 12) continue;
    if (ruralExcl.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3])) continue;
    if (inTownBox(x, z, 10)){
      if (inHandExcl(x, z) || pointOnRoad(x, z) || onDiagRoad(x, z, 6.2) || onCarriageway(x, z) || frentePorton(x, z)) continue;
      if (inPlaza(x - 1.2, z - 1.2, x + 1.2, z + 1.2) || inOsmPark(x, z) || inRailZone(x, z) || inYard(x, z)) continue;
      if (overlap(x - 1.5, z - 1.5, x + 1.5, z + 1.5)) continue;
      const s = Math.max(.68, Math.min(1.85, h / 6.2));
      addTree(x, z, s, false, h >= 13 ? TALL_COLS : MED_COLS);
      nTownCanopy++;
    } else {
      if (nearRuralRoad(x, z, 11.5) || overlap(x - 2.0, z - 2.0, x + 2.0, z + 2.0)) continue;
      const s = Math.max(.75, Math.min(2.35, h / 6.0));
      addTree(x, z, s, false, h >= 13 ? TALL_COLS : MED_COLS);
      nRuralCanopy++;
    }
  }
  console.log(`[canopy Meta/WRI] árboles reales colocados: ${nTownCanopy} pueblo + ${nRuralCanopy} rurales`);
}

// Relieve real Copernicus en el suelo exterior + parcelas rurales lisas sobre la misma grilla triangulada (sin surcos)
{
  // 1) El plano base queda plano y sin profundidad (fondo lejano). Donde hay lomas, el pasto entre lotes se arma sobre la misma
  //    superficie única (drapePoly) que los campos y el pueblo, así ninguna capa atraviesa a otra.
  {
    const P = [], Nn = [], I = [];
    const emitPasto = poly => {
      const b0 = P.length / 3;
      for (const [x, z] of poly){ P.push(x, -.12 + ruralReliefY(x, z), z); Nn.push(...reliefNormal(x, z)); }
      for (let k = 1; k < poly.length - 1; k++) I.push(b0, b0 + k, b0 + k + 1);
    };
    for (const [x0, z0, x1, z1] of mapFields.pasto || []){
      const rect = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
      if (!drapePoly(rect, emitPasto)) emitPasto(rect);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); geo.setIndex(I);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x6f8c48 }));
    mesh.receiveShadow = true; mesh.renderOrder = -9; mesh.userData.noMerge = true; mesh.userData.noRelief = true; scene.add(mesh);
  }

  // 2) Construir 1 sola malla fusionada con colores lisos por parcela rural, recortada sobre la misma superficie triangulada
  const P = [], Nn = [], C = [], I = [];
  const colTmp = new THREE.Color();
  for (let fi = 0; fi < mapFields.length; fi++){
    const [x0, z0, x1, z1, col] = mapFields[fi];
    if (x1 - x0 < 8 || z1 - z0 < 8) continue;
    colTmp.set(col || '#7a9a4a');
    const seen = new Map();
    const vert = (vx, vz) => {
      const key = Math.round(vx * 100) + ',' + Math.round(vz * 100); let id = seen.get(key);
      if (id === undefined){
        seen.set(key, id = P.length / 3);
        P.push(vx, -.11 + ruralReliefY(vx, vz), vz);
        Nn.push(...reliefNormal(vx, vz));
        C.push(colTmp.r, colTmp.g, colTmp.b);
      }
      return id;
    };
    const emit = poly => { const id = poly.map(p => vert(p[0], p[1])); for (let k = 1; k < id.length - 1; k++) I.push(id[0], id[k], id[k + 1]); };
    const rect = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
    if (!drapePoly(rect, emit)) emit(rect);
  }
  if (I.length){
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    geo.setIndex(I);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.receiveShadow = true;
    mesh.renderOrder = -9;   // se dibuja antes de la tapa invisible (-8) del Arroyo del Medio
    mesh.userData.noMerge = true;
    mesh.userData.noRelief = true;
    scene.add(mesh);
  }
}

// Alambrados rurales tradicionales en los límites de cada parcela de campo (varillas finas + postes/tocones más grandes cada tanto + 4 hilos de alambre)
// Instanciado por celdas espaciales de 450 m con culling por distancia para 60 FPS en todo el mapa rural
{
  const BAY = 16.0, CHUNK = 300, MAX_DIST2 = 900 * 900;
  const fh = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const cTmp = new THREE.Color();
  const buildMerged = parts => {
    const pos = [], norm = [], col = [];
    for (const p of parts) {
      const g = (p.cyl ? new THREE.CylinderGeometry(p.rt, p.rb, p.h, 6) : new THREE.BoxGeometry(p.sx, p.sy, p.sz)).toNonIndexed();
      if (p.rx) g.rotateX(p.rx);
      if (p.rz) g.rotateZ(p.rz);
      g.translate(p.cx, p.cy, p.cz);
      const pa = g.attributes.position.array, na = g.attributes.normal.array;
      cTmp.set(p.col);
      for (let i = 0; i < pa.length; i += 3) {
        pos.push(pa[i], pa[i + 1], pa[i + 2]);
        norm.push(na[i], na[i + 1], na[i + 2]);
        col.push(cTmp.r, cTmp.g, cTmp.b);
      }
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return geo;
  };
  // Módulo de 16 m: 1 poste principal + 5 varillas rústicas con inclinación natural + 4 hilos de alambre galvanizado
  const bayParts = [
    { cyl: true, rt: .062, rb: .078, h: 1.48, cx: 0, cy: .54, cz: 0, rx: .018, rz: -.018, col: '#4d3e31' },
    { sx: .048, sy: 1.32, sz: .048, cx: 2.65, cy: .46, cz: 0, rx: -.02, rz: .045, col: '#5f4f40' },
    { sx: .046, sy: 1.26, sz: .046, cx: 5.30, cy: .43, cz: 0, rx: .028, rz: -.036, col: '#504235' },
    { sx: .048, sy: 1.35, sz: .048, cx: 8.00, cy: .475, cz: 0, rx: -.024, rz: .032, col: '#685847' },
    { sx: .046, sy: 1.24, sz: .046, cx: 10.65, cy: .42, cz: 0, rx: .022, rz: -.048, col: '#4b3e32' },
    { sx: .048, sy: 1.30, sz: .048, cx: 13.35, cy: .45, cz: 0, rx: -.028, rz: .026, col: '#5b4c3d' },
  ];
  for (const wy of [.22, .48, .74, 1.00]) bayParts.push({ sx: BAY + .04, sy: .022, sz: .022, cx: BAY / 2, cy: wy, cz: 0, col: '#949aa0' });
  const bayGeo = buildMerged(bayParts);
  const bayMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  // versiones de lejos (LOD): cada poste y cada hilo pasa de caja a una chapita de 2 triángulos, y más lejos solo los postes
  const flatBay = (parts, wide) => {
    const pos = [], norm = [], col = [];
    for (const p of parts) {
      const w = (p.cyl ? .14 : p.sx > 1 ? p.sx : p.sx * wide) / 2, h = (p.cyl ? p.h : p.sx > 1 ? p.sy * wide : p.sy) / 2;
      const a = [p.cx - w, p.cy - h, 0], b = [p.cx + w, p.cy - h, 0], c = [p.cx + w, p.cy + h, 0], d = [p.cx - w, p.cy + h, 0];
      cTmp.set(p.col);
      for (const v of [a, b, c, a, c, d]) { pos.push(...v); norm.push(0, .6, .8); col.push(cTmp.r, cTmp.g, cTmp.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  };

  // Tocón / poste grueso de quebracho (más grande y robusto, cada tanto en la línea, esquinas y cierres de tranquera)
  const stumpGeo = new THREE.CylinderGeometry(.115, .15, 1.62, 6).translate(0, .61, 0);
  const stumpMat = lam();
  const STUMP_COLS = ['#44362a', '#3c3025', '#524234', '#4a3d31'];

  const blocked = (x, z) => inRiver(x, z, 2) || nearRuralRoad(x, z, 11) || nearRail(x, z, 10) || inTownBox(x, z, 12) || inOsmPark(x, z)
    || ruralExcl.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]);

  const bayBuckets = new Map(), stumpBuckets = new Map();
  const keyOf = (x, z) => Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK);
  const pushBay = (x, z, sx, sy, sz, ry) => {
    const k = keyOf(x, z); let a = bayBuckets.get(k); if (!a) bayBuckets.set(k, a = []);
    a.push([x, z, sx, sy, sz, ry]);
  };
  const pushStump = (x, z, sx, sy, ry, rx, rz, col) => {
    const k = keyOf(x, z); let a = stumpBuckets.get(k); if (!a) stumpBuckets.set(k, a = []);
    a.push([x, z, sx, sy, ry, rx, rz, col]);
  };

  // Recorre un borde rectilíneo de parcela (ux, uz unitarios, largo L) cortando automáticamente en rutas, vías, pueblos y tranqueras
  const fenceEdge = (ax, az, ux, uz, len, gateU, idBase) => {
    const ry = ux !== 0 ? 0 : -Math.PI / 2;
    let u = 0, runStart = -1, bayIdx = 0;
    const closeRun = endU => {
      if (runStart < 0) return;
      const rLen = endU - runStart;
      if (rLen >= 4) {
        // tocón grueso de cierre en el extremo final del tramo + colisión fusionada del tramo
        const ex = ax + ux * endU, ez = az + uz * endU, h = fh(idBase + endU * .13);
        pushStump(ex, ez, .95 + h * .25, .94 + h * .16, h * 6.28, (h - .5) * .06, (fh(idBase + endU) - .5) * .06, STUMP_COLS[Math.floor(h * 4) % 4]);
        const sx0 = ax + ux * runStart, sz0 = az + uz * runStart;
        addCol(Math.min(sx0, ex) - .14, Math.min(sz0, ez) - .14, Math.max(sx0, ex) + .14, Math.max(sz0, ez) + .14, 1.35);
      }
      runStart = -1;
    };
    while (u < len - 3.5) {
      const step = Math.min(BAY, len - u);
      const midU = u + step * .5;
      const inGate = gateU >= 0 && Math.abs(midU - gateU) < 8.5;
      const px0 = ax + ux * u, pz0 = az + uz * u;
      const pxm = ax + ux * midU, pzm = az + uz * midU;
      const px1 = ax + ux * (u + step), pz1 = az + uz * (u + step);
      if (inGate || blocked(px0, pz0) || blocked(pxm, pzm) || blocked(px1, pz1)) {
        closeRun(u);
      } else {
        const h = fh(idBase + bayIdx * 7.3);
        const isRunStart = runStart < 0;
        if (isRunStart) runStart = u;
        pushBay(px0, pz0, step / BAY, .93 + h * .14, 1, ry);
        // Tocón grueso en inicios de tramo/esquinas y cada tanto a lo largo del alambrado (cada 2 o 3 tramos = ~32-48 m)
        if (isRunStart || (bayIdx > 0 && bayIdx % (h > .45 ? 3 : 2) === 0)) {
          const h2 = fh(idBase + bayIdx * 19.1);
          pushStump(px0, pz0, .92 + h2 * .32, .92 + h * .20, h2 * 6.28, (h - .5) * .07, (h2 - .5) * .07, STUMP_COLS[Math.floor(h2 * 4) % 4]);
        }
      }
      u += step; bayIdx++;
    }
    closeRun(u);
  };

  for (let idx = 0; idx < mapFields.length; idx++) {
    const [x0, z0, x1, z1] = mapFields[idx];
    const w = x1 - x0, d = z1 - z0;
    if (w < 20 || d < 20) continue;
    // Dejar 1 tranquera abierta (~16 m) en un borde de cada parcela para poder entrar al campo si se quiere
    const gSide = Math.floor(fh(idx * 13.7 + 1) * 4);
    const gFrac = .25 + fh(idx * 29.3 + 5) * .5;
    fenceEdge(x0, z0, 1, 0, w, gSide === 0 ? w * gFrac : -1, idx * 40 + 1);
    fenceEdge(x0, z1, 1, 0, w, gSide === 1 ? w * gFrac : -1, idx * 40 + 11);
    fenceEdge(x0, z0, 0, 1, d, gSide === 2 ? d * gFrac : -1, idx * 40 + 21);
    fenceEdge(x1, z0, 0, 1, d, gSide === 3 ? d * gFrac : -1, idx * 40 + 31);
  }

  // Alambrado continuo a ambos lados del Acceso a Peyrano (detrás del túnel de árboles, a ±13.5 m del eje, siguiendo todas las curvas)
  {
    const segLens = [];
    let accTotal = 0;
    for (let i = 1; i < ACC_PTS.length; i++) {
      const l = Math.hypot(ACC_PTS[i][0] - ACC_PTS[i - 1][0], ACC_PTS[i][1] - ACC_PTS[i - 1][1]);
      segLens.push(l); accTotal += l;
    }
    const dStart = 14, dEnd = accTotal - 72;
    for (const side of [-1, 1]) {
      const off = side * 13.5;
      // Construir polilínea desplazada (con normales promediadas en los vértices para uniones limpias en las curvas)
      const pts = [];
      let cum = 0;
      const normAt = i => {
        let nx = 0, nz = 0;
        if (i > 0) { const dx = ACC_PTS[i][0] - ACC_PTS[i - 1][0], dz = ACC_PTS[i][1] - ACC_PTS[i - 1][1], l = segLens[i - 1] || 1; nx += -dz / l; nz += dx / l; }
        if (i < ACC_PTS.length - 1) { const dx = ACC_PTS[i + 1][0] - ACC_PTS[i][0], dz = ACC_PTS[i + 1][1] - ACC_PTS[i][1], l = segLens[i] || 1; nx += -dz / l; nz += dx / l; }
        const nl = Math.hypot(nx, nz) || 1; return [nx / nl, nz / nl];
      };
      for (let i = 0; i < ACC_PTS.length - 1; i++) {
        const l = segLens[i];
        const a0 = cum, a1 = cum + l;
        cum = a1;
        if (a1 <= dStart || a0 >= dEnd) continue;
        const t0 = Math.max(0, (dStart - a0) / l), t1 = Math.min(1, (dEnd - a0) / l);
        const [n0x, n0z] = normAt(i), [n1x, n1z] = normAt(i + 1);
        const p0 = [ACC_PTS[i][0] + n0x * off, ACC_PTS[i][1] + n0z * off];
        const p1 = [ACC_PTS[i + 1][0] + n1x * off, ACC_PTS[i + 1][1] + n1z * off];
        const q0 = [p0[0] + (p1[0] - p0[0]) * t0, p0[1] + (p1[1] - p0[1]) * t0];
        const q1 = [p0[0] + (p1[0] - p0[0]) * t1, p0[1] + (p1[1] - p0[1]) * t1];
        if (!pts.length) pts.push(q0);
        pts.push(q1);
      }
      let bayIdx = 0;
      const idOff = side < 0 ? 90001 : 95001;
      // En el lado SE (side === 1) dejar pasos para Virgen de Luján (-1288..-1270) y La Posta (-1336..-1319); en el lado O (side === -1) entradas al CEC (-1220..-1198), Criadero/Acopio (-1021..-923) y esquina NO Iriondo (-690..-636)
      const accGap = (x, z) => (side > 0 && ((z > -1288 && z < -1270) || (z > -1336 && z < -1319))) || (side < 0 && ((z > -1220 && z < -1198) || (z > -1021 && z < -923) || (z > -690 && z < -636)));
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
        const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
        if (L < 2) continue;
        const ux = dx / L, uz = dz / L, ry = Math.atan2(-dz, dx);
        let runStart = -1;
        const closeAccRun = endU => {
          if (runStart < 0) return;
          const rLen = endU - runStart;
          if (rLen >= 2) {
            const sx0 = ax + ux * runStart, sz0 = az + uz * runStart;
            const ex0 = ax + ux * endU, ez0 = az + uz * endU;
            addColOBB((sx0 + ex0) / 2, (sz0 + ez0) / 2, rLen / 2, .16, ry, 1.35);
            pushStump(ex0, ez0, 1.05, 1.02, 0.8, 0, 0, STUMP_COLS[0]);
          }
          runStart = -1;
        };
        for (let u = 0; u < L - .5; ) {
          const step = Math.min(BAY, L - u);
          const px = ax + ux * u, pz = az + uz * u;
          const mx = ax + ux * (u + step * .5), mz = az + uz * (u + step * .5);
          const qx = ax + ux * (u + step), qz = az + uz * (u + step);
          if (accGap(px, pz) || accGap(mx, mz) || accGap(qx, qz)) {
            closeAccRun(u);
          } else {
            const h = fh(idOff + bayIdx * 7.3);
            const isStart = runStart < 0;
            if (isStart) runStart = u;
            pushBay(px, pz, step / BAY, .93 + h * .14, 1, ry);
            if (isStart || (bayIdx > 0 && bayIdx % (h > .45 ? 3 : 2) === 0)) {
              const h2 = fh(idOff + bayIdx * 19.1);
              pushStump(px, pz, .95 + h2 * .30, .94 + h * .18, h2 * 6.28, (h - .5) * .06, (h2 - .5) * .06, STUMP_COLS[Math.floor(h2 * 4) % 4]);
            }
          }
          u += step; bayIdx++;
        }
        closeAccRun(L);
      }
      if (pts.length) {
        const [ex, ez] = pts[pts.length - 1];
        pushStump(ex, ez, 1.12, 1.05, 1.2, 0, 0, STUMP_COLS[0]);
      }
    }
  }

  // Alambrado a ambos lados de la Ruta 18 dejando ~10 m de pasto libre fuera de la banquina (±17.5 m del eje).
  // En el empalme del Acceso a Peyrano el alambrado NO rodea las ramas de la ruta: del lado SE pasa por detrás de la Virgen hasta unir con el alambrado del Acceso, y del lado NO conecta directo al tramo NO de la Ruta 18.
  {
    const addFencePoly = (pts, gapFn, idOff) => {
      let bayIdx = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
        const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
        if (L < 1.5) continue;
        const ux = dx / L, uz = dz / L, ry = Math.atan2(-dz, dx);
        let runStart = -1;
        const closeRun = endU => {
          if (runStart < 0) return;
          const rLen = endU - runStart;
          if (rLen >= 2) {
            const sx0 = ax + ux * runStart, sz0 = az + uz * runStart;
            const ex0 = ax + ux * endU, ez0 = az + uz * endU;
            addColOBB((sx0 + ex0) / 2, (sz0 + ez0) / 2, rLen / 2, .16, ry, 1.35);
            pushStump(ex0, ez0, 1.05, 1.02, 0.8, 0, 0, STUMP_COLS[0]);
          }
          runStart = -1;
        };
        for (let u = 0; u < L - .5; ) {
          const step = Math.min(BAY, L - u);
          const px = ax + ux * u, pz = az + uz * u;
          const mx = ax + ux * (u + step * .5), mz = az + uz * (u + step * .5);
          const qx = ax + ux * (u + step), qz = az + uz * (u + step);
          if (gapFn(px, pz) || gapFn(mx, mz) || gapFn(qx, qz)) {
            closeRun(u);
          } else {
            const h = fh(idOff + bayIdx * 7.3);
            const isStart = runStart < 0;
            if (isStart) runStart = u;
            pushBay(px, pz, step / BAY, .93 + h * .14, 1, ry);
            if (isStart || (bayIdx > 0 && bayIdx % (h > .45 ? 3 : 2) === 0)) {
              const h2 = fh(idOff + bayIdx * 19.1);
              pushStump(px, pz, .95 + h2 * .30, .94 + h * .18, h2 * 6.28, (h - .5) * .06, (h2 - .5) * .06, STUMP_COLS[Math.floor(h2 * 4) % 4]);
            }
          }
          u += step; bayIdx++;
        }
        closeRun(L);
      }
      if (pts.length) {
        const [ex, ez] = pts[pts.length - 1];
        pushStump(ex, ez, 1.12, 1.05, 1.2, 0, 0, STUMP_COLS[0]);
      }
    };
    const rLens = [];
    for (let i = 1; i < R18_PTS.length; i++) rLens.push(Math.hypot(R18_PTS[i][0] - R18_PTS[i - 1][0], R18_PTS[i][1] - R18_PTS[i - 1][1]));
    const rNormAt = i => {
      let nx = 0, nz = 0;
      if (i > 0) { const dx = R18_PTS[i][0] - R18_PTS[i - 1][0], dz = R18_PTS[i][1] - R18_PTS[i - 1][1], l = rLens[i - 1] || 1; nx += -dz / l; nz += dx / l; }
      if (i < R18_PTS.length - 1) { const dx = R18_PTS[i + 1][0] - R18_PTS[i][0], dz = R18_PTS[i + 1][1] - R18_PTS[i][1], l = rLens[i] || 1; nx += -dz / l; nz += dx / l; }
      const nl = Math.hypot(nx, nz) || 1; return [nx / nl, nz / nl];
    };
    const R18_OFF = 17.5;
    const r18NE = R18_PTS.map((p, i) => { const [nx, nz] = rNormAt(i); return [p[0] + nx * R18_OFF, p[1] + nz * R18_OFF]; });
    const r18SW = R18_PTS.map((p, i) => { const [nx, nz] = rNormAt(i); return [p[0] - nx * R18_OFF, p[1] - nz * R18_OFF]; });
    const r18Gap = (x, z) => distToPolyline(x, z, RP10S_E) < 14 || inRiver(x, z);
    // Lado NE (continuo a todo lo largo de la Ruta 18)
    addFencePoly(r18NE, r18Gap, 101001);
    // Lado SO tramo SE: llega hasta la línea detrás de la Virgen (z = -2642.8), gira por detrás de la Virgen y se une al fin del alambrado SE del Acceso
    const virgenZ = -2642.8;
    const p13 = r18SW[13], p14 = r18SW[14];
    const tV = (virgenZ - p13[1]) / (p14[1] - p13[1]);
    const r18Virgen = [p13[0] + (p14[0] - p13[0]) * tV, virgenZ];
    addFencePoly([...r18SW.slice(0, 14), r18Virgen, [62.55, virgenZ], [62.55, -2630.75]], r18Gap, 106001);
    // Lado SO tramo NO: une el fin del alambrado NO del Acceso directo con la Ruta 18 pasada la rama norte (sin rodear la rama)
    addFencePoly([[35.64, -2632.97], ...r18SW.slice(17)], r18Gap, 111001);
  }

  const fenceChunks = [];
  const dObj = new THREE.Object3D();
  dObj.rotation.order = 'YXZ';
  const buildChunks = (buckets, geo, mat, hasColor) => {
    for (const [k, list] of buckets) {
      const [ci, cj] = k.split(',').map(Number);
      const m = new THREE.InstancedMesh(geo, mat, list.length);
      m.count = list.length;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!hasColor) {
          const y0 = ruralReliefY(e[0], e[1]);
          const len = BAY * e[2];
          const y1 = ruralReliefY(e[0] + Math.cos(e[5]) * len, e[1] - Math.sin(e[5]) * len);
          const slope = Math.atan2(y1 - y0, len);
          dObj.position.set(e[0], y0, e[1]);
          dObj.rotation.set(0, e[5], slope);
          dObj.scale.set(e[2], e[3], e[4]);
          dObj.updateMatrix();
          m.setMatrixAt(i, dObj.matrix);
        } else {
          dObj.position.set(e[0], ruralReliefY(e[0], e[1]), e[1]);
          dObj.rotation.set(e[5], e[4], e[6]);
          dObj.scale.set(e[2], e[3], e[2]);
          dObj.updateMatrix();
          m.setMatrixAt(i, dObj.matrix);
          m.setColorAt(i, cTmp.set(e[7]));
        }
      }
      m.computeBoundingSphere();
      m.castShadow = false;
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      scene.add(m);
      fenceChunks.push({ mesh: m, bay: !hasColor, cx: (ci + .5) * CHUNK, cz: (cj + .5) * CHUNK });
    }
  };
  buildChunks(bayBuckets, bayGeo, bayMat, false);
  buildChunks(stumpBuckets, stumpGeo, stumpMat, true);
  (ctx.lodInst ||= []).push(
    { meshes: fenceChunks.filter(c => c.bay).map(c => c.mesh), levels: [[60, flatBay(bayParts, 1.3)], [260, flatBay(bayParts.slice(0, 6), 1.6)]] },
    { meshes: fenceChunks.filter(c => !c.bay).map(c => c.mesh), levels: [[60, new THREE.CylinderGeometry(.115, .15, 1.62, 3, 1, true).translate(0, .61, 0)]] });

  // Actualizar visibilidad de chunks de alambrado cada ~0.2 s según la distancia a la cámara
  let fAcc = 99;
  anims.push((_, dt) => {
    fAcc += dt;
    if (fAcc < .2) return;
    fAcc = 0;
    const cx = camera.position.x, cz = camera.position.z;
    for (let i = 0; i < fenceChunks.length; i++) {
      const ch = fenceChunks[i], dx = ch.cx - cx, dz = ch.cz - cz;
      ch.mesh.visible = (dx * dx + dz * dz) < MAX_DIST2;
    }
  });
}
// Alumbrado público LED según plano oficial de Peyrano:
// - Av. Centenario y bulevares (Independencia, Lavalle, Constitución, Gálvez): columnas DOBLES en el cantero central
// - Resto de las calles: columnas SIMPLES en las manzanas/veredas cercanas a la calle, con brazo apuntando hacia la calzada
{
  let nDbl = 0, nSng = 0;
  const addLedCol = (x, z, dbl, ang) => {
    if (ctx.lampBases.some(([bx, bz]) => Math.hypot(x - bx, z - bz) <= 5.0)) return;
    if (lampSpots.some(([sx, sz]) => Math.hypot(x - sx, z - sz) <= 5.0)) return;
    ctx.lampBases.push([x, z]);
    const dx = Math.cos(ang), dz = Math.sin(ang), ry = -ang, by = ruralReliefY(x, z);
    const dyAt = (px, pz) => by - ruralReliefY(px, pz);
    if (dbl) {
      // Columna doble LED en cantero central (h = 7.6 m, brazos simétricos a ambos carriles)
      trims.add(x, .11, z, .34, .32, .34, ry, '#b84422');
      poles.add(x, .11, z, .20, 7.5, .20, 0, '#d6542a');
      trims.add(x, 7.46, z, 3.7, .13, .15, ry, '#d6542a');
      for (const s of [-1, 1]) {
        const lx = x + s * dx * 1.72, lz = z + s * dz * 1.72, d = dyAt(lx, lz);
        trims.add(lx, 7.43 + d, lz, .84, .11, .34, ry, '#363c44');
        ledHeads.add(lx, 7.36 + d, lz, .72, .06, .26, ry, '#f0f8ff');
      }
      lampSpots.push([x, z, 1, dx, dz]);
      nDbl++;
    } else {
      // Columna simple LED en la manzana/vereda cercana a la calle (h = 6.8 m, brazo volado hacia la calzada)
      trims.add(x, .09, z, .26, .26, .26, ry, '#b84422');
      poles.add(x, .09, z, .16, 6.72, .16, 0, '#d6542a');
      const ax = x + dx * .86, az = z + dz * .86;
      trims.add(ax, 6.70 + dyAt(ax, az), az, 1.76, .11, .13, ry, '#d6542a');
      const lx = x + dx * 1.68, lz = z + dz * 1.68, d = dyAt(lx, lz);
      trims.add(lx, 6.67 + d, lz, .74, .10, .30, ry, '#363c44');
      ledHeads.add(lx, 6.61 + d, lz, .62, .06, .22, ry, '#f0f8ff');
      lampSpots.push([lx, lz, 0, dx, dz]);
      nSng++;
    }
  };
  // Postes de luz dobles en el cantero central de Bv. Lavalle (frente al cartel VENDO y en el cantero entre el corte de la plaza SO y Bv. Independencia)
  addLedCol(-441.75, -340.0, 1, Math.PI / 2);
  addLedCol(-325.75, -340.0, 1, Math.PI / 2);
  // Columnas simples LED cada 30 m en el Acceso a Peyrano, sobre la mano derecha entrando al pueblo (lado oeste, detrás de los árboles, brazo largo inclinado + cable aéreo)
  {
    let accTotal = 0;
    for (let i = 1; i < ACC_PTS.length; i++) accTotal += Math.hypot(ACC_PTS[i][0] - ACC_PTS[i - 1][0], ACC_PTS[i][1] - ACC_PTS[i - 1][1]);
    const dStart = 20, dEnd = accTotal - 62;
    const accCols = [];
    let passed = 0, nextD = dStart;
    for (let i = 1; i < ACC_PTS.length; i++) {
      const [x0, z0] = ACC_PTS[i - 1], [x1, z1] = ACC_PTS[i], l = Math.hypot(x1 - x0, z1 - z0) || 1;
      const tx = (x1 - x0) / l, tz = (z1 - z0) / l, nx = -tz, nz = tx;
      while (nextD <= passed + l && nextD <= dEnd) {
        const u = nextD - passed;
        const cx0 = x0 + tx * u, cz0 = z0 + tz * u;
        // Hasta la entrada del CEC (z > -1210) las columnas van ADELANTE de los árboles (-5.6 m) y más altas; después van detrás (-8.0 m) por debajo del túnel verde
        const frontZone = cz0 > -1210;
        const colOff = frontZone ? 5.6 : 8.0;
        const poleH = frontZone ? 7.1 : 5.6;
        const armY = frontZone ? 7.40 : 5.90;
        const headY = frontZone ? 8.02 : 6.52;
        const wireY = frontZone ? 6.70 : 5.20;
        const px = cx0 - nx * colOff, pz = cz0 - nz * colOff;
        const by = ruralReliefY(px, pz), ang = Math.atan2(nz, nx), ry = -ang;
        const dyAt = (qx, qz) => by - ruralReliefY(qx, qz);
        ctx.lampBases.push([px, pz]);
        // Mástil fino color óxido/terracota
        trims.add(px, 0, pz, .18, .15, .18, ry, '#a84723');
        poles.add(px, 0, pz, .11, poleH, .11, 0, '#c85c32');
        // Luminaria LED en la punta del brazo inclinado
        const lx = px + nx * 2.45, lz = pz + nz * 2.45, d = dyAt(lx, lz);
        trims.add(lx, headY + .05 + d, lz, .76, .08, .26, ry, '#5a6068');
        ledHeads.add(lx, headY + d, lz, .64, .05, .20, ry, '#f0f8ff');
        lampSpots.push([lx, lz, 0, nx, nz]);
        accCols.push({ px, pz, by, nx, nz, ry, armY, wireY, frontZone });
        nSng++;
        nextD += 30;
      }
      passed += l;
    }
    if (accCols.length) {
      const armSlope = Math.atan2(1.30, 2.70);
      const armLen = Math.hypot(2.70, 1.30);
      const armGeo = new THREE.CylinderGeometry(.034, .044, armLen, 6);
      armGeo.rotateZ(-Math.PI / 2);
      const armMesh = new THREE.InstancedMesh(armGeo, lam({ color: '#c85c32' }), accCols.length);
      const tmp = new THREE.Object3D();
      tmp.rotation.order = 'YXZ';
      for (let i = 0; i < accCols.length; i++) {
        const c = accCols[i];
        tmp.position.set(c.px + c.nx * 1.10, c.by + c.armY, c.pz + c.nz * 1.10);
        tmp.rotation.set(0, c.ry, armSlope);
        tmp.scale.set(1, 1, 1);
        tmp.updateMatrix();
        armMesh.setMatrixAt(i, tmp.matrix);
      }
      armMesh.instanceMatrix.needsUpdate = true;
      armMesh.frustumCulled = false;
      scene.add(armMesh);
      // Cable aéreo oscuro uniendo las columnas del acceso
      if (accCols.length > 1) {
        const wireGeo = new THREE.CylinderGeometry(.024, .024, 1, 4);
        wireGeo.rotateZ(-Math.PI / 2);
        const wireMesh = new THREE.InstancedMesh(wireGeo, lam({ color: '#22262a' }), accCols.length - 1);
        for (let i = 0; i < accCols.length - 1; i++) {
          const a = accCols[i], b = accCols[i + 1];
          const dx = b.px - a.px, dz = b.pz - a.pz, dy = (b.by + b.wireY) - (a.by + a.wireY);
          const hLen = Math.hypot(dx, dz) || 1, len = Math.hypot(hLen, dy);
          tmp.position.set((a.px + b.px) * .5, (a.by + a.wireY + b.by + b.wireY) * .5, (a.pz + b.pz) * .5);
          tmp.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(dy, hLen));
          tmp.scale.set(len, 1, 1);
          tmp.updateMatrix();
          wireMesh.setMatrixAt(i, tmp.matrix);
        }
        wireMesh.instanceMatrix.needsUpdate = true;
        wireMesh.frustumCulled = false;
        scene.add(wireMesh);

        // 2 palos delineadores marrón-óxido con 2 franjas blancas reflectivas entre cada par de columnas hasta la entrada del CEC
        const bollPts = [];
        for (let i = 0; i < accCols.length - 1; i++) {
          const a = accCols[i], b = accCols[i + 1];
          if (!a.frontZone || !b.frontZone) continue;
          for (const t of [1 / 3, 2 / 3]) {
            const bx0 = a.px + (b.px - a.px) * t, bz0 = a.pz + (b.pz - a.pz) * t;
            // no poner palos en los cruces de entradas vehiculares (Acopio, Criadero, CEC)
            if ((bz0 > -1216 && bz0 < -1196) || (bz0 > -1020 && bz0 < -1008) || (bz0 > -978 && bz0 < -967) || (bz0 > -941 && bz0 < -931)) continue;
            bollPts.push([bx0, ruralReliefY(bx0, bz0), bz0]);
          }
        }
        if (bollPts.length) {
          const bPostGeo = new THREE.CylinderGeometry(.065, .072, 1.55, 8);
          const bBandGeo = new THREE.CylinderGeometry(.070, .070, .095, 8);
          const bPostMesh = new THREE.InstancedMesh(bPostGeo, lam({ color: '#943c28' }), bollPts.length);
          const bBandMesh = new THREE.InstancedMesh(bBandGeo, lam({ color: '#f2f4f6' }), bollPts.length * 2);
          for (let i = 0; i < bollPts.length; i++) {
            const [bx0, by0, bz0] = bollPts[i];
            tmp.position.set(bx0, by0 + .775, bz0);
            tmp.rotation.set(0, 0, 0);
            tmp.scale.set(1, 1, 1);
            tmp.updateMatrix();
            bPostMesh.setMatrixAt(i, tmp.matrix);
            tmp.position.set(bx0, by0 + 1.43, bz0);
            tmp.updateMatrix();
            bBandMesh.setMatrixAt(i * 2, tmp.matrix);
            tmp.position.set(bx0, by0 + .80, bz0);
            tmp.updateMatrix();
            bBandMesh.setMatrixAt(i * 2 + 1, tmp.matrix);
            addCol(bx0 - .10, bz0 - .10, bx0 + .10, bz0 + .10, 1.55);
          }
          for (const m of [bPostMesh, bBandMesh]) {
            m.instanceMatrix.needsUpdate = true;
            m.frustumCulled = false;
            m.userData.noRelief = true; m.userData.noMerge = true;
            scene.add(m);
          }
        }
      }
    }
  }
  for (const [rx, rz, dbl, ang] of MAP_LAMPS) {
    let x = rx, z = rz;
    // El Acceso a Peyrano ya tiene sus propias columnas cada 30 m solo de la mano derecha entrando al pueblo
    if (z < -638 && distToPolyline(x, z, ACC_PTS) < 22) continue;
    const dx = Math.cos(ang), dz = Math.sin(ang);
    const [a0, b0] = AB(x, z);
    if (inRailZone(x, z) || Math.abs(railDist(a0, b0)) * S < 5.5) continue;
    if (dbl) {
      // En Av. Centenario del mástil hacia afuera (z < -340) el cantero tiene bolas de luz, sin columnas dobles en el medio
      if (Math.abs(x) < 3 && z < -340) continue;
      // No poner columnas dobles sobre el cruce de Bv. Ferrocarril ni fuera de los extremos del cantero
      if (onDiagRoad(x, z, 8.5)) continue;
      // Evitar pisar palmeras / troncos / canteros de ladrillo desplazando a lo largo del eje del cantero
      const tx = -dz, tz = dx;
      if (overlap(x - .5, z - .5, x + .5, z + .5)) {
        for (const off of [2.0, -2.0, 4.0, -4.0, 5.8, -5.8, 7.2, -7.2]) {
          const nx = x + tx * off, nz = z + tz * off;
          if (!onDiagRoad(nx, nz, 8.5) && !overlap(nx - .45, nz - .45, nx + .45, nz + .45)) { x = nx; z = nz; break; }
        }
      }
      addLedCol(x, z, 1, ang);
    } else {
      // Asegurar que quede fuera del asfalto (sobre la vereda/manzana, cercana al cordón)
      if (onCarriageway(x, z)) { x -= dx * 1.1; z -= dz * 1.1; }
      if (onCarriageway(x, z)) continue;
      // Si bloquea un portón (CAR_OPEN) o se mete en una pared/árbol, correr a lo largo de la vereda
      const bad = (px, pz) => frentePorton(px, pz) || overlap(px - .35, pz - .35, px + .35, pz + .35);
      if (bad(x, z)) {
        const tx = -dz, tz = dx;
        let ok = false;
        for (const off of [1.8, -1.8, 3.4, -3.4, 5.0, -5.0]) {
          const nx = x + tx * off, nz = z + tz * off;
          if (!onCarriageway(nx, nz) && !bad(nx, nz)) { x = nx; z = nz; ok = true; break; }
        }
        if (!ok) continue;
      }
      addLedCol(x, z, 0, ang);
    }
  }
  console.log(`[luces LED] columnas dobles (avenida/bulevares): ${nDbl} | simples (veredas/manzanas): ${nSng}`);
}

// Eliminación automática de z-fighting 3D en toda la escena:
// 1) Carteles, murales y calcos (PlaneGeometry, excepto ground) reciben polygonOffset negativo.
// 2) En cada edificio (Group), detecta cajas BoxGeometry hermanas con caras exteriores coplanares superpuestas y desplaza 4 mm hacia afuera solo la cara de la caja menor.
{
  const EPS = .0028, NUDGE = .004;
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
  const containers = [scene];
  scene.traverse(o => {
    if (o.isMesh && o.material){
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats){
        if (m && m.map){
          m.map.anisotropy = Math.max(m.map.anisotropy || 1, maxAniso);
          m.map.generateMipmaps = true;
          m.map.minFilter = THREE.LinearMipmapLinearFilter;
          m.map.magFilter = THREE.LinearFilter;
          m.map.needsUpdate = true;
        }
      }
    }
    if (o !== ground && o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.material && !Array.isArray(o.material)){
      o.material.polygonOffset = true;
      o.material.polygonOffsetFactor = -2;
      o.material.polygonOffsetUnits = -2;
    }
    if (o.isGroup && o.children.length > 1) containers.push(o);
  });
  for (const grp of containers){
    const boxes = [];
    for (const c of grp.children){
      if (!c.isMesh || !c.geometry || c.geometry.type !== 'BoxGeometry') continue;
      if (Math.abs(c.rotation.x) > 1e-4 || Math.abs(c.rotation.y) > 1e-4 || Math.abs(c.rotation.z) > 1e-4) continue;
      const p = c.geometry.parameters;
      if (!p) continue;
      const sx = p.width * Math.abs(c.scale.x), sy = p.height * Math.abs(c.scale.y), sz = p.depth * Math.abs(c.scale.z);
      if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) continue;
      // centro real de la caja: las de box() usan boxGeo, que está corrida para apoyar en el piso (no centrada)
      if (!c.geometry.boundingBox) c.geometry.computeBoundingBox();
      const gc = c.geometry.boundingBox.getCenter(new THREE.Vector3());
      const cx = c.position.x + gc.x * c.scale.x, cy = c.position.y + gc.y * c.scale.y, cz = c.position.z + gc.z * c.scale.z;
      boxes.push({ m: c, gc, x0: cx - sx/2, x1: cx + sx/2, y0: cy - sy/2, y1: cy + sy/2, z0: cz - sz/2, z1: cz + sz/2, sx, sy, sz });
    }
    // agrandar una cara NUDGE hacia afuera sin mover la opuesta (respeta geometrías no centradas)
    const pushFace = (b, axis, side) => {
      if (axis === 'x'){ const ns = b.sx + NUDGE, s0 = b.m.scale.x; b.m.scale.x *= ns / b.sx; b.m.position.x += side * NUDGE / 2 - b.gc.x * (b.m.scale.x - s0); b.sx = ns; if (side < 0) b.x0 -= NUDGE; else b.x1 += NUDGE; }
      else if (axis === 'y'){ const ns = b.sy + NUDGE, s0 = b.m.scale.y; b.m.scale.y *= ns / b.sy; b.m.position.y += side * NUDGE / 2 - b.gc.y * (b.m.scale.y - s0); b.sy = ns; if (side < 0) b.y0 -= NUDGE; else b.y1 += NUDGE; }
      else { const ns = b.sz + NUDGE, s0 = b.m.scale.z; b.m.scale.z *= ns / b.sz; b.m.position.z += side * NUDGE / 2 - b.gc.z * (b.m.scale.z - s0); b.sz = ns; if (side < 0) b.z0 -= NUDGE; else b.z1 += NUDGE; }
    };
    const ov = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0) > .015;
    // OPTIMIZACIÓN: antes se comparaba cada caja con todas las demás del grupo (la escena tiene miles sueltas).
    // Ahora cada caja solo se compara con las de su misma celda de 8 m (margen de 25 cm por los corrimientos),
    // en el mismo orden que antes, así que el resultado es el mismo.
    const CS = 8, MG = .25, nB = boxes.length, cells = new Map(), bigL = [];
    for (let i = 0; i < nB; i++){
      const b = boxes[i];
      b.c0 = Math.floor((b.x0 - MG) / CS); b.c1 = Math.floor((b.x1 + MG) / CS); b.d0 = Math.floor((b.z0 - MG) / CS); b.d1 = Math.floor((b.z1 + MG) / CS);
      b.big = (b.c1 - b.c0 + 1) * (b.d1 - b.d0 + 1) > 64;
      if (b.big) { bigL.push(i); continue; }
      for (let cx = b.c0; cx <= b.c1; cx++) for (let cz = b.d0; cz <= b.d1; cz++){ const k = cx * 65536 + cz; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i); }
    }
    const stamp = new Int32Array(nB).fill(-1);
    for (let i = 0; i < nB; i++){
      const a = boxes[i], js = [];
      if (a.big) for (let j = i + 1; j < nB; j++) js.push(j);
      else {
        const add = j => { if (j > i && stamp[j] !== i){ stamp[j] = i; js.push(j); } };
        for (const j of bigL) add(j);
        for (let cx = a.c0; cx <= a.c1; cx++) for (let cz = a.d0; cz <= a.d1; cz++){ const l = cells.get(cx * 65536 + cz); if (l) for (const j of l) add(j); }
        js.sort((p, q) => p - q);
      }
      for (const j of js){
        const b = boxes[j];
        if (a.x1 <= b.x0 - EPS || a.x0 >= b.x1 + EPS || a.y1 <= b.y0 - EPS || a.y0 >= b.y1 + EPS || a.z1 <= b.z0 - EPS || a.z0 >= b.z1 + EPS) continue;
        if (ov(a.y0, a.y1, b.y0, b.y1) && ov(a.z0, a.z1, b.z0, b.z1)){
          const target = (b.sy * b.sz <= a.sy * a.sz) ? b : a;
          if (Math.abs(a.x0 - b.x0) < EPS) pushFace(target, 'x', -1);
          if (Math.abs(a.x1 - b.x1) < EPS) pushFace(target, 'x', 1);
        }
        if (ov(a.x0, a.x1, b.x0, b.x1) && ov(a.y0, a.y1, b.y0, b.y1)){
          const target = (b.sx * b.sy <= a.sx * a.sy) ? b : a;
          if (Math.abs(a.z0 - b.z0) < EPS) pushFace(target, 'z', -1);
          if (Math.abs(a.z1 - b.z1) < EPS) pushFace(target, 'z', 1);
        }
        if (ov(a.x0, a.x1, b.x0, b.x1) && ov(a.z0, a.z1, b.z0, b.z1)){
          const target = (b.sx * b.sz <= a.sx * a.sz) ? b : a;
          if (Math.abs(a.y1 - b.y1) < EPS) pushFace(target, 'y', 1);
          if (a.y0 > .05 && b.y0 > .05 && Math.abs(a.y0 - b.y0) < EPS) pushFace(target, 'y', -1);
        }
      }
    }
  }
}

  Object.assign(ctx, { pointOnRoad, USE_REAL_BUILDINGS });
}
