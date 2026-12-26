import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inRiver } from './arroyo.js';
import { ruralReliefY } from './terrain.js';
// Red vial, ferrocarril, pasos a nivel, campos rurales y Acceso a Peyrano
export function buildRoads(ctx) {
  const {
    ACC_PTS, ACC_RAMP_N, ACC_RAMP_S, AMAX, BMAX, BV_FC_NE, BV_FC_SO, CA, CAR_OPEN, CB, CHACABUCO_PTS, CINCO_ESQ, FIELD_COLS, G, IRIONDO_TIERRA, NA, NB, NUEVE_JULIO_N, OSM, PASO_OESTE, R, R18_PTS, RAIL_YARD_POLY, ROAD_Y, RP10S_E, RP20S_PTS, RP26S_PTS, S, ST, THREE, TX0, TX1, TZ0, TZ1, W, addBush, addCarCol, addCeibo, addCol, addColOBB, addPalm, addPine, addShrubTree, addTallPine, addTree, balls, box, bx, chacabucoB, cylIn, distToPolyline, flat, group, inPoly, inTownBox, lam, ledHeads, mapFields, mapLabels, mapRects, mapRoads, nameA, nameB, nearRail, nearRuralRoad, overlap, pick, poleIn, poles, railB, railDist, region, rnd, roadLayer, roofs, scene, signIn, sleepers, textTex, trims, trunks, walls
  } = ctx;


const xs = [], zs = [];
for (let x = -3600; x < 3600; x += R(180, 420)) xs.push(x);
for (let z = -3600; z < 3600; z += R(220, 480)) zs.push(z);
const ruralTreeSpots = [];
// pasto entre los lotes y donde no hay lote: también se apoya en el relieve (ver autofill.js)
const pasto = mapFields.pasto = [[xs[xs.length - 1], -3600, 3600, 3600], [-3600, zs[zs.length - 1], xs[xs.length - 1], 3600]];
for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++){
  const x0 = xs[i] + 4, x1 = xs[i+1] - 4, z0 = zs[j] + 4, z1 = zs[j+1] - 4;
  if (x1 > TX0 - 40 && x0 < TX1 + 40 && z1 > TZ0 - 40 && z0 < TZ1 + 40){ pasto.push([x0 - 4, z0 - 4, x1 + 4, z1 + 4]); continue; }
  pasto.push([x0 - 4, z0 - 4, x1 + 4, z0], [x0 - 4, z1, x1 + 4, z1 + 4], [x0 - 4, z0, x0, z1], [x1, z0, x1 + 4, z1]);
  const col = pick(FIELD_COLS);
  mapFields.push([x0, z0, x1, z1, col]);
  // cortinas de árboles
  if (rnd() < .3){ const side = Math.floor(rnd()*4);
    for (let t = 0; t < 1; t += 6 / ((side < 2 ? x1 - x0 : z1 - z0))){
      const px = side < 2 ? x0 + (x1-x0)*t : (side === 2 ? x0 + 2 : x1 - 2);
      const pz = side < 2 ? (side === 0 ? z0 + 2 : z1 - 2) : z0 + (z1-z0)*t;
      ruralTreeSpots.push([px, pz, R(.9, 1.3)]);
    }
  }
  // chacra
  if (rnd() < .1){
    const cx = R(x0 + 40, x1 - 40), cz = R(z0 + 40, z1 - 40);
    const inMonteZone = cx > 810 && cx < 1630 && cz > 540 && cz < 1460;
    if (!inMonteZone && !inRiver(cx, cz, 40) && !nearRuralRoad(cx, cz, 40) && !nearRail(cx, cz, 40)){
      ruralHouse(cx, cz);
      for (let a = 0; a < Math.PI*2; a += .22) ruralTreeSpots.push([cx + Math.cos(a)*26, cz + Math.sin(a)*26, R(1, 1.4)]);
    }
  }
}
function ruralHouse(cx, cz){
  const w = R(9,14), d = R(7,10), h = 3.2;
  walls.add(cx, -.6, cz, w, h + .6, d, 0, pick(['#f2ede3','#e8dcc4','#d9c7a7']));
  roofs.add(cx, h, cz, w + .6, d * .35, d + .6, 0, pick(['#8e3b2f','#6b4a3a','#5f6366']));
  addCol(cx - w/2, cz - d/2, cx + w/2, cz + d/2);
  mapRects.push([cx - w/2, cz - d/2, cx + w/2, cz + d/2]);
}

// (el arroyo, las zanjas y los desagües ahora salen de los datos reales de OpenStreetMap: ver "Datos reales de OSM")

/* =========================================================
   Vías del tren
   ========================================================= */
const railPts = [];
for (let a = -2200; a <= 1040; a += 1.5) railPts.push(W(a, railB(a)));
flat.ribbon(railPts, 4.6, .06, '#8a8070');
flat.ribbon(railPts, .14, .32, '#b9bcc2', .75);
flat.ribbon(railPts, .14, .32, '#b9bcc2', -.75);
mapRoads.push({ pts: railPts, w: 9, col: '#6b5546', top: true });
{ // durmientes
  let acc = 0;
  for (let i = 1; i < railPts.length; i++){
    const [x0, z0] = railPts[i-1], [x1, z1] = railPts[i], l = Math.hypot(x1-x0, z1-z0);
    const ang = Math.atan2(x1-x0, z1-z0);
    for (; acc < l; acc += 1.1){ const t = acc / l; sleepers.add(x0 + (x1-x0)*t, .06, z0 + (z1-z0)*t, 2.5, .2, .26, ang, '#5a4636'); }
    acc -= l;
  }
}
// Árboles a lo largo de las vías, fuera del pueblo
for (let i = 0; i < railPts.length; i += 3){
  const [x, z] = railPts[i];
  if (inTownBox(x, z, 30)) continue;
  for (const s of [-1, 1]) if (rnd() < .45){
    const p = railPts[Math.min(i+1, railPts.length-1)], tx = p[0]-x, tz = p[1]-z, l = Math.hypot(tx,tz)||1;
    ruralTreeSpots.push([x - tz/l * s * R(9,13), z + tx/l * s * R(9,13), R(.9,1.3)]);
  }
}

/* =========================================================
   Calles: grilla A/B recortada por las vías
   ========================================================= */

// Mapa oficial de superficies de Peyrano (P = pavimento, R = ripio, T = tierra, X = calle inexistente / lote)
// MAP_A[i][j]: calle A = i*G (0=25 de Mayo .. 10=9 de Julio), cuadra j entre B = j*G y (j+1)*G (0=Iriondo..Bolívar .. 12=Corrientes..3 de Febrero)
const MAP_A = [
  'RRRRRRRRRRRRT', // 0: Av. 25 de Mayo
  'TRRRPPPPRRRRT', // 1: Buenos Aires
  'TTRRPPPPPPPTT', // 2: Bv. Independencia
  'PPPPPPPPPRRRR', // 3: Santa Fe
  'PPPPPPPPPPPRR', // 4: Córdoba
  'PPPPPPPPPRRRT', // 5: Av. Centenario
  'RPPPPPPPPPRRR', // 6: Entre Ríos
  'RPPPPPPPPPTRR', // 7: Mendoza
  'TTTTTTTRXTTTT', // 8: Bv. Constitución (j=8 Catamarca..Tucumán no existe)
  'RRRRRRTTTXPPR', // 9: San Juan (j=9 Tucumán..Sgo. del Estero no existe)
  'TTTTTTTTTTTTT', // 10: Av. 9 de Julio
];
// MAP_B[j][i]: calle B = j*G (0=Iriondo .. 13=Av. 3 de Febrero), cuadra i entre A = i*G y (i+1)*G (0=25 de Mayo..BA .. 9=San Juan..9 de Julio)
const MAP_B = [
  'RRRRRRRRRR', // 0: Iriondo
  'RPPPPPRRPP', // 1: Bolívar
  'RRRRPPPPPP', // 2: Monguillot
  'TTRPPPRTTT', // 3: Bv. Lavalle
  'RPPPPPPPPP', // 4: San Luis
  'RPPPPPPPPP', // 5: Jujuy
  'PPPPPPPPPP', // 6: Dr. Brunet
  'PPPPPPPPRR', // 7: La Rioja
  'XPPPPPPPPP', // 8: Catamarca (i=0 no existe; i=8..9 asfalto)
  'PPPPPPPPPP', // 9: Tucumán / Maipú
  'RRRRRRRRPP', // 10: Santiago del Estero
  'TTTTTTTTTT', // 11: Bv. Gálvez
  'RRRRRRRRRR', // 12: Corrientes
  'TTTTTTTTTT', // 13: Av. 3 de Febrero
];
function surfCode(axis, v, t){
  const idx = Math.round(v / G), row = axis === 'A' ? MAP_A[idx] : MAP_B[idx];
  if (!row) return 'T';
  const seg = Math.min(row.length - 1, Math.max(0, Math.floor((t - 1e-4) / G)));
  return row[seg];
}
function classify(s){
  const mid = (s.s0 + s.s1) / 2, c = surfCode(s.axis, s.v, mid);
  const isMain = s.axis === 'A' && s.v === 195 && s.reg !== 'SO' && mid <= 300;
  if (isMain) return 'main';
  const isBlvd = (s.axis === 'A' && (s.v === 78 || s.v === 312 || (s.v === 195 && s.reg === 'SO'))) ||
                 (s.axis === 'B' && (s.v === 117 || s.v === 429));
  if (s.axis === 'A' && s.v === 312 && mid < 39) return 'dirt';   // Bv. Constitución entre Iriondo y Bolívar: calle de tierra simple
  if (c === 'P') return isBlvd ? 'pAve' : 'paved';
  if (c === 'R') return isBlvd ? 'gAve' : 'gravel';
  return isBlvd ? 'dAve' : 'dirt';
}
const segs = [];
function pushSeg(s){ if (s && s.s1 - s.s0 > 2){ s.type = s.type || classify(s); segs.push(s); } }
function streetReg(axis, v, t){
  const a = axis === 'A' ? v : t, b = axis === 'A' ? t : v;
  if (a < -0.5 || a > AMAX + 0.5 || b < -0.5 || b > BMAX + 0.5) return null;
  if (surfCode(axis, v, t) === 'X') return null;                       // calle marcada en verde (no existe / parte del lote)
  const [x, z] = W(a, b);
  if (axis === 'A' && v === 0 && b > 260 && b < 291.5) return null;   // Av. 25 de Mayo conecta por PASO_OESTE
  if (axis === 'B' && v === 0 && a > 363) return null;                 // Iriondo termina antes de 9 de Julio: sigue como RP 10-S en diagonal
  if (axis === 'B' && v === 273 && a < 126.5) return null;             // La Rioja termina en Bv. Ferrocarril
  if (axis === 'B' && v === 312 && a < 166) return null;               // Catamarca termina en Bv. Ferrocarril
  if (axis === 'B' && v === 351 && a > 196.5 && a < 271.5) return null; // Tucumán (SO) / Maipú (NE)
  if (axis === 'B' && v === 390 && a > 314) return null;               // Santiago del Estero termina en Chacabuco
  if (axis === 'A' && v === 78 && b > 405.2 && b < 453.8) return null; // Bv. Independencia llega hasta la calle que rodea al Polideportivo
  if (axis === 'B' && v === 429 && a > 54.6 && a < 102) return null;   // Bv. Gálvez llega hasta la calle que rodea al Polideportivo
  if (a <= 166.5 && inPoly(x, z, RAIL_YARD_POLY)) return null;
  const d = railDist(a, b);
  if (a <= 166.5){
    if (d < 0 && b <= 390.5) return 'NE';
    if (d > 0 && b >= 272.5) return 'SO';
    return null;
  }
  if (d < 0){
    if (axis === 'A' && v === 195 && b > 312.5) return null;           // Av. Centenario llega hasta Catamarca
    if (d > -4.5 && !(axis === 'B' && v === 312)) return null;
    return 'NE';
  }
  return b >= chacabucoB(a) ? 'SO' : null;
}
function lineSegs(axis, v){
  const max = axis === 'A' ? BMAX : AMAX;
  for (let p0 = 0; p0 < max - .01; p0 += G){
    const p1 = p0 + G; let cur = null;
    for (let t = p0; t <= p1 + 1e-6; t += .5){
      const reg = streetReg(axis, v, t);
      if (cur && reg === cur.reg) cur.s1 = t;
      else { pushSeg(cur); cur = reg ? { axis, v, s0: t, s1: t, reg } : null; }
    }
    pushSeg(cur);
  }
}
for (let i = 0; i <= NA; i++) lineSegs('A', i * G);
for (let j = 0; j <= NB; j++) lineSegs('B', j * G);

// Índice de intersecciones de grilla: cada cruce se dibuja una sola vez con el tipo prioritario y los tramos se cortan en su borde
const gridNodes = new Map();
const snapG = v => { const k = Math.round(v / G) * G; return Math.abs(v - k) < .6 ? k : null; };
const getNode = (a, b) => {
  const key = a + ',' + b;
  let n = gridNodes.get(key);
  if (!n){ n = { a, b, A: [], B: [], hA: 0, hB: 0, best: null }; gridNodes.set(key, n); }
  return n;
};
for (const s of segs){
  for (const end of [s.s0, s.s1]){
    const g = snapG(end);
    if (g === null) continue;
    const n = s.axis === 'A' ? getNode(s.v, g) : getNode(g, s.v);
    (s.axis === 'A' ? n.A : n.B).push(s);
  }
}
for (const n of gridNodes.values()){
  if (!n.A.length || !n.B.length) continue;
  for (const s of n.A) n.hA = Math.max(n.hA, ST[s.type].w / 2);
  for (const s of n.B) n.hB = Math.max(n.hB, ST[s.type].w / 2);
  for (const s of [...n.A, ...n.B]){
    const st = ST[s.type];
    if (!n.best || st.prio > n.best.prio) n.best = st;
  }
  let prio = n.best.prio;
  // Excepciones de prioridad en intersecciones pedidas por el usuario:
  // 1) Iriondo (b=0) y Av. 25 de Mayo (a=0): el ripio se superpone al asfalto
  if (n.a === 0 || n.b === 0){
    const g = [...n.A, ...n.B].find(s => s.type === 'gravel' || s.type === 'gAve');
    if (g && (n.best === ST.paved || n.best === ST.pAve)){ n.best = ST[g.type]; prio = 75; }
  }
  // 2) Bv. Lavalle (b=117) y Buenos Aires (a=39): se superpone la tierra
  if (n.a === 39 && n.b === 117){ n.best = ST.dAve; prio = 75; }
  // 3) Bv. Gálvez (b=429): la tierra se superpone sobre todo
  if (n.b === 429){ n.best = ST.dAve; prio = 75; }
  const [x, z] = W(n.a, n.b);
  roadLayer.addRect(x - n.hA, z - n.hB, x + n.hA, z + n.hB, prio, n.best.c);
}

const lampSpots = [], streetTreeSpots = [];
const swWidthOf = type => type === 'main' ? 4.5 : type === 'pAve' ? 2.0 : 3.5;
function drawSeg(s){
  const st = ST[s.type];
  const horiz = s.axis === 'B';
  const c = horiz ? (s.v - CB) * S : (s.v - CA) * S;
  const u0 = (s.s0 - (horiz ? CA : CB)) * S, u1 = (s.s1 - (horiz ? CA : CB)) * S;
  const g0 = snapG(s.s0), g1 = snapG(s.s1);
  const n0 = g0 !== null ? gridNodes.get(horiz ? (g0 + ',' + s.v) : (s.v + ',' + g0)) : null;
  const n1 = g1 !== null ? gridNodes.get(horiz ? (g1 + ',' + s.v) : (s.v + ',' + g1)) : null;
  const trim0 = (n0 && n0.hA && n0.hB) ? (horiz ? n0.hA : n0.hB) : 0;
  const trim1 = (n1 && n1.hA && n1.hB) ? (horiz ? n1.hA : n1.hB) : 0;
  const P = (u, off) => horiz ? [u, c + off] : [c + off, u];
  const nearDiagRoad = (x, z, m) => distToPolyline(x, z, BV_FC_NE) < m || distToPolyline(x, z, BV_FC_SO) < m || distToPolyline(x, z, PASO_OESTE) < m || distToPolyline(x, z, CHACABUCO_PTS) < m;
  // Si un extremo no cae en nodo de grilla y llega a Bv. Ferrocarril o Chacabuco, extenderlo 4.5 m para que el recorte diagonal quede sin huecos
  const ext0 = (!trim0 && nearDiagRoad(...P(u0, 0), 8)) ? 4.5 : 0;
  const ext1 = (!trim1 && nearDiagRoad(...P(u1, 0), 8)) ? 4.5 : 0;
  const r0 = u0 + trim0 - ext0, r1 = u1 - trim1 + ext1;
  const strip = (off, w, a0, a1, y, col) => {
    const lo = c + off - w/2, hi = c + off + w/2;
    if (horiz) flat.rect(a0, lo, a1, hi, y, col); else flat.rect(lo, a0, hi, a1, y, col);
  };
  // tramos [a0, a1] de una franja (desplazada offLo..offHi del eje) que no caen en un rebaje de CAR_OPEN
  const freeRuns = (offLo, offHi, a0, a1) => {
    let runs = [[a0, a1]];
    for (const [ox0, oz0, ox1, oz1] of CAR_OPEN){
      const [ulo, uhi, vlo, vhi] = horiz ? [ox0, ox1, oz0 - c, oz1 - c] : [oz0, oz1, ox0 - c, ox1 - c];
      if (vhi <= offLo || vlo >= offHi) continue;
      runs = runs.flatMap(([r0, r1]) => (uhi <= r0 || ulo >= r1) ? [[r0, r1]] : [[r0, ulo], [uhi, r1]].filter(([p, q]) => q - p > .3));
    }
    return runs;
  };
  // cordón: caja con cara vertical dividida en tramos de <= 9 m e inclinada a la pendiente real del terreno
  // En los cortes de CAR_OPEN (entradas vehiculares) genera rampa inclinada de hormigón para tapar el hueco con el pasto
  const curb = (off, w, h, a0, a1, col, rampSg = 0) => {
    const runs = freeRuns(off - w/2, off + w/2, a0, a1);
    for (const [r0, r1] of runs){
      const span = r1 - r0, n = Math.max(1, Math.ceil(span / 9)), step = span / n;
      for (let k = 0; k < n; k++){
        const u0 = r0 + k * step, u1 = u0 + step;
        const [x0, z0] = P(u0, off), [x1, z1] = P(u1, off), [x, z] = P((u0 + u1) / 2, off);
        const dy = ruralReliefY(x1, z1) - ruralReliefY(x0, z0);
        const rx = horiz ? 0 : -Math.atan2(dy, step);
        const rz = horiz ? Math.atan2(dy, step) : 0;
        trims.add(x, -.04, z, horiz ? step + .02 : w, h + .04, horiz ? w : step + .02, 0, col, rx, rz);
      }
    }
    if (rampSg){
      let cur = a0;
      const gaps = [];
      for (const [r0, r1] of runs){ if (r0 > cur + .2) gaps.push([cur, r0]); cur = Math.max(cur, r1); }
      if (a1 > cur + .2) gaps.push([cur, a1]);
      for (const [g0, g1] of gaps){
        const span = g1 - g0, n = Math.max(1, Math.ceil(span / 9)), step = span / n;
        for (let k = 0; k < n; k++){
          const u0 = g0 + k * step, u1 = u0 + step;
          const [x, z] = P((u0 + u1) / 2, off + rampSg * .08);
          // Shell (Av. Centenario e Iriondo): el playón está al ras de la calle, sin rampa ni escalón
          if (x >= 8.5 && x <= 67.2 && z >= -630.5 && z <= -585.5) continue;
          // borde vertical de cierre bajo la vereda + rampa suave hacia la calle (tapa el pasto)
          trims.add(x, -.04, z, horiz ? step + .02 : .32, .25, horiz ? .32 : step + .02, 0, '#b5b2aa');
          const [xr, zr] = P((u0 + u1) / 2, off - rampSg * .14);
          trims.add(xr, -.02, zr, horiz ? step + .02 : .24, .12, horiz ? .24 : step + .02, 0, '#a8a59e');
        }
      }
    }
  };
  const curbEnd = (u, offLo, offHi, h, col) => { const [x, z] = P(u, (offLo + offHi) / 2), w = Math.max(.05, offHi - offLo - .02); trims.add(x, 0, z, horiz ? .2 : w, h - .003, horiz ? w : .2, 0, col); };
  const carBlock = (offLo, offHi, a0, a1) => {
    const runs = freeRuns(offLo, offHi, a0, a1);
    for (const [r0, r1] of runs){ if (horiz) addCarCol(r0, c + offLo, r1, c + offHi); else addCarCol(c + offLo, r0, c + offHi, r1); }
    // En cortes de CAR_OPEN (entradas vehiculares) mantener colisión de piso de vereda a partir de 38 cm del cordón para no hundirse al caminar/manejar (salvo playón plano de la Shell)
    const sg = offLo + offHi;
    if (Math.abs(sg) > .5 && offHi - offLo > 1.2){
      const iLo = sg > 0 ? offLo + .38 : offLo, iHi = sg > 0 ? offHi : offHi - .38;
      let cur = a0;
      const gaps = [];
      for (const [r0, r1] of runs){ if (r0 > cur + .2) gaps.push([cur, r0]); cur = Math.max(cur, r1); }
      if (a1 > cur + .2) gaps.push([cur, a1]);
      for (const [g0, g1] of gaps){
        const [mx, mz] = P((g0 + g1) / 2, (iLo + iHi) / 2);
        if (mx >= 8.5 && mx <= 67.2 && mz >= -630.5 && mz <= -585.5) continue;
        if (horiz) addCarCol(g0, c + iLo, g1, c + iHi); else addCarCol(c + iLo, g0, c + iHi, g1);
      }
    }
  };
  if (s.reg === 'X') mapRoads.push({ pts: [P(u0,0), P(u1,0)], w: st.w, col: st.map, y: 1, top: true });
  if (r1 > r0 + .05){
    const lo = c - st.w / 2, hi = c + st.w / 2;
    const clipRail = (ext0 || ext1) ? s.reg : false;
    if (horiz) roadLayer.addRect(r0, lo, r1, hi, st.prio, st.c, clipRail);
    else roadLayer.addRect(lo, r0, hi, r1, st.prio, st.c, clipRail);
  }
  // textura sutil de escoria/ripio (piedritas y huellas) en calles de ripio, recortada fuera de intersecciones
  if (s.type === 'gravel' || s.type === 'gAve'){
    for (let u = r0 + 2.5; u < r1 - 2.5; u += 4.5){
      const o = R(-st.w * .38, st.w * .38), sw = R(.7, 1.8), sl = R(1.2, 2.8);
      const uEnd = Math.min(u + sl, r1 - .5);
      if (uEnd <= u + .2) continue;
      const [fx, fz] = P((u + uEnd) / 2, o);
      if (nearDiagRoad(fx, fz, 5.5) || inPoly(fx, fz, RAIL_YARD_POLY)) continue;
      strip(o, sw, u, uEnd, ROAD_Y + .012, rnd() < .5 ? '#66696e' : '#8b8f94');
    }
  }
  mapRoads.push({ pts: [P(u0,0), P(u1,0)], w: st.w, col: st.map, y: st.y });
  const trim = 12, t0 = u0 + trim, t1 = u1 - trim;
  if (st.sw && !s.nosw){
    const swW = swWidthOf(s.type);   // vereda más ancha en Av. Centenario y continua hasta la esquina
    const crossH = v => horiz ? (v === 195 ? 9 : (v === 78 || v === 312) ? 8.5 : 4.5) : ((v === 117 || v === 429) ? 8.5 : 4.5);
    const hasPerpOnSide = (node, sg) => {
      if (!node) return true;
      const arr = horiz ? node.A : node.B;
      return arr.some(seg => sg < 0 ? Math.abs(seg.s1 - s.v) < .6 : Math.abs(seg.s0 - s.v) < .6);
    };
    const perpSw = (node, sg) => {
      if (!horiz || !node) return 0;
      const hit = node.A.find(a => (sg < 0 ? Math.abs(a.s1 - s.v) < .6 : Math.abs(a.s0 - s.v) < .6) && ST[a.type].sw && !a.nosw);
      return hit ? swWidthOf(hit.type) : 0;
    };
    // ancho de vereda de la calle perpendicular que sale del nodo hacia el lado sg (para esquinas redondeadas)
    const perpSwAny = (node, sg) => {
      if (!node) return 0;
      const arr = horiz ? node.A : node.B;
      const hit = arr.find(a => (sg < 0 ? Math.abs(a.s1 - s.v) < .6 : Math.abs(a.s0 - s.v) < .6));
      return !hit ? 0 : (ST[hit.type].sw && !hit.nosw) ? swWidthOf(hit.type) : -1;   // 0 = no hay calle, -1 = calle sin vereda
    };
    const CURB_GRAY = '#a9aaa8', CURB_YEL = '#e2b818', YEL_LEN = 5;
    // Esquina redondeada: cordón en arco amarillo + relleno de calzada que recorta la punta de la vereda.
    // Solo la dibujan las calles horizontales (las verticales solo acortan su cordón) para no duplicar.
    const cornerArc = (uK, eu, sg, Rr, h, node) => {
      const edge = st.w / 2, cu = uK - eu * Rr, co = sg * (edge + Rr);
      const at = (t, r) => P(cu + eu * Math.sin(t) * r, co - sg * Math.cos(t) * r);
      const N = 10, K = P(uK, sg * edge), Kcut = P(uK + eu * .12, sg * (edge - .12));
      if (K[0] >= 8.5 && K[0] <= 14.5 && K[1] >= -631 && K[1] <= -623) return;   // esquina abierta de la Shell al nivel de la calle
      const perpHit = node ? (horiz ? node.A : node.B).find(a => sg < 0 ? Math.abs(a.s1 - s.v) < .6 : Math.abs(a.s0 - s.v) < .6) : null;
      const pst = perpHit ? ST[perpHit.type] : null;
      let rcol = node && node.best ? node.best.c : st.c;
      if (pst && st.c !== pst.c) rcol = (st.c !== rcol) ? st.c : pst.c;
      const cutTris = [];
      for (let i = 0; i < N; i++){
        const t0 = i / N * Math.PI / 2, t1 = (i + 1) / N * Math.PI / 2;
        roadLayer.addPoly([K, at(t0, Rr + .04), at(t1, Rr + .04)], .5, rcol);
        cutTris.push([Kcut, at(t0, Rr - .02), at(t1, Rr - .02)]);
        const [x0, z0] = at(t0, Rr - .06), [x1, z1] = at(t1, Rr - .06), dx = x1 - x0, dz = z1 - z0;
        trims.add((x0 + x1) / 2, -.04, (z0 + z1) / 2, Math.hypot(dx, dz) + .04, h + .04, .12, Math.atan2(-dz, dx), CURB_YEL);
        if (i % 2 === 0) addCarCol(Math.min(x0, x1) - .1, Math.min(z0, z1) - .1, Math.max(x0, x1) + .1, Math.max(z0, z1) + .1);
      }
      roadLayer.addCornerCut(cutTris);
    };
    const swStrip = (off, w, a0, a1, col) => {
      const lo = c + off - w/2, hi = c + off + w/2;
      const clipRail = (ext0 || ext1) ? s.reg : false;
      if (horiz) roadLayer.addSidewalk(a0, lo, a1, hi, col, clipRail);
      else roadLayer.addSidewalk(lo, a0, hi, a1, col, clipRail);
    };
    for (const sg of [-1, 1]){
      // Manzana NE (2,2) Bv. Independencia/Lavalle/Santa Fe/Monguillot: sin vereda de cemento (cordón y pasto armado en indep_lavalle_sf_mong.js)
      if (!horiz && s.v === 117 && sg === -1 && u0 >= -445 && u1 <= -335) continue;
      // En cruces en T, el lado cerrado (sin calle perpendicular) mantiene la vereda y el cordón continuos
      const open0 = hasPerpOnSide(n0, sg), open1 = hasPerpOnSide(n1, sg);
      const pw0 = (!ext0 && open0) ? perpSwAny(n0, sg) : 0, pw1 = (!ext1 && open1) ? perpSwAny(n1, sg) : 0;
      const rc = pw => pw > 0 ? Math.min(3, swW - .3, pw - .3) : pw < 0 ? Math.min(3, swW - .3) : 0;
      const Rc0 = rc(pw0), Rc1 = rc(pw1);
      const swExt = horiz ? 12 : 6;
      const sw0 = ext0 ? (u0 - swExt) : (u0 + (open0 ? (trim0 || crossH(Math.round(s.s0))) : 0));
      const sw1 = ext1 ? (u1 + swExt) : (u1 - (open1 ? (trim1 || crossH(Math.round(s.s1))) : 0));
      // En Av. Centenario, Bv. Lavalle y Bv. Independencia, dejar abiertas las bocacalles perimetrales de las plazas al ancho exacto
      const swGaps = s.type === 'main'
        ? [[-400.4, -393.1], [-286.9, -279.6]].filter(([g0, g1]) => g1 > sw0 && g0 < sw1)
        : (horiz && s.v === 117)
          ? [...[[-63.5, -56.0], [56.0, 63.5]], ...(sg === 1 ? [[-355.0, -347.5], [-237.5, -230.0]] : [])].filter(([g0, g1]) => g1 > sw0 && g0 < sw1)
          : (!horiz && s.v === 78)
            ? [[-285.0, -277.5]].filter(([g0, g1]) => g1 > sw0 && g0 < sw1)
            : (horiz && s.v === 234 && sg === 1)
              ? [[-446.6, -433.3]].filter(([g0, g1]) => g1 > sw0 && g0 < sw1)
              : [];
      const pSw0 = open0 ? perpSw(n0, sg) : 0, pSw1 = open1 ? perpSw(n1, sg) : 0;
      const q0 = sw0 + pSw0, q1 = sw1 - pSw1;
      let c0 = sw0 + (pSw0 ? .12 : 0), c1 = sw1 - (pSw1 ? .12 : 0);
      // Recortar el cordón 3D justo hasta el borde de Bv. Ferrocarril / Chacabuco
      const o0 = sg * st.w/2, o1 = sg * (st.w/2 + swW), oLo = Math.min(o0, o1), oHi = Math.max(o0, o1);
      const curbHitsDiag = u => {
        const [px, pz] = P(u, sg * (st.w/2 + .06));
        if (nearDiagRoad(px, pz, 4.6) || inPoly(px, pz, RAIL_YARD_POLY)) return true;
        if (s.reg === 'SO'){ const ca = px / S + CA, cb = pz / S + CB; if (ca > 158 && cb < chacabucoB(ca)) return true; }
        return false;
      };
      if (ext0){ while (c0 < c1 && curbHitsDiag(c0)) c0 += .25; }
      if (ext1){ while (c1 > c0 && curbHitsDiag(c1)) c1 -= .25; }
      // esquina redondeada: el cordón recto termina R antes de la esquina y el arco lo une con la calle perpendicular
      if (Rc0 > .3) c0 = sw0 + Rc0;
      if (Rc1 > .3) c1 = sw1 - Rc1;
      if (sw1 > sw0 + 1){   // si las dos calles tienen vereda, el arco lo dibuja la horizontal; si la otra no tiene, lo dibuja esta
        if (Rc0 > .3 && (horiz || pw0 < 0)) cornerArc(sw0, -1, sg, Rc0, .245, n0);
        if (Rc1 > .3 && (horiz || pw1 < 0)) cornerArc(sw1, 1, sg, Rc1, .245, n1);
      }
      const yA = Rc0 > .3 ? c0 + YEL_LEN : -Infinity, yB = Rc1 > .3 ? c1 - YEL_LEN : Infinity;
      // cordón gris, pintado de amarillo en los últimos metros antes de cada esquina
      const curbPainted = (off, w, h, a0, a1) => {
        const parts = [[a0, Math.min(a1, yA), CURB_YEL], [Math.max(a0, yA), Math.min(a1, yB), CURB_GRAY], [Math.max(a0, yB), a1, CURB_YEL]];
        for (const [p0, p1, col] of parts) if (p1 > p0 + .05) curb(off, w, h, p0, p1, col, sg);
      };
      if (sw1 > sw0 + 1){
        // vereda con cordón; en los huecos de las bocacalles el cordón dobla y cierra la punta
        const run = (a0, a1, endA, endB) => {
          const sa0 = Math.max(a0, q0), sa1 = Math.min(a1, q1);
          const ca0 = Math.max(a0, c0), ca1 = Math.min(a1, c1);
          if (sa1 > sa0 + .1) swStrip(sg * (st.w/2 + swW/2), swW, sa0, sa1, '#bdb6a8');
          if (ca1 > ca0 + .1){
            curbPainted(sg * (st.w/2 + .06), .12, .245, ca0, ca1);
            carBlock(oLo, oHi, ca0, ca1);
          }
          if (endA && !(horiz && s.v === 234 && sg === 1)) curbEnd(a0 + .1, oLo, oHi, .245, CURB_GRAY);
          if (endB && !(horiz && s.v === 234 && sg === 1)) curbEnd(a1 - .1, oLo, oHi, .245, CURB_GRAY);
        };
        let cur = sw0, afterGap = false;
        for (const [g0, g1] of swGaps){
          if (g0 > cur + .5) run(cur, g0, afterGap, true);
          cur = Math.max(cur, g1); afterGap = true;
        }
        if (sw1 > cur + .5) run(cur, sw1, afterGap, false);
      }
      for (let u = t0 + 4; u < t1 - 3; u += 11){
        if (swGaps.some(([g0, g1]) => u > g0 - 2.5 && u < g1 + 2.5)) continue;
        if (rnd() < .45) streetTreeSpots.push([...P(u, sg * (st.w/2 + Math.min(1.6, swW * .45))), R(.7, 1)]);
      }
    }
  }
  if (t1 - t0 < 6) return;
  if (st.dash) for (let u = t0; u < t1 - 3; u += 8) strip(0, .25, u, u + 3, ROAD_Y + .018, '#e9e4d0');
  // Helper para canteros centrales con puntas ovaladas/redondeadas (y sin cordón en bulevares de tierra dAve)
  const drawRoundedMedian = (mw, a0, a1, y, fillCol, curbCol, curbW, curbH, hasCurb) => {
    const L = a1 - a0; if (L < 2) return;
    const hw = mw / 2, Rcap = Math.min(hw, L / 2 - .05);
    const fillR = Math.max(.2, hw - (hasCurb ? curbW * .85 : 0));
    const fillCap = Math.max(.2, Rcap - (hasCurb ? curbW * .85 : 0));
    if (a1 - Rcap > a0 + Rcap + .05) strip(0, fillR * 2, a0 + Rcap, a1 - Rcap, y, fillCol);
    const N = 10;
    for (const [uc, dir] of [[a0 + Rcap, -1], [a1 - Rcap, 1]]){
      const C = P(uc, 0);
      for (let i = 0; i < N; i++){
        const t0 = -Math.PI / 2 + (i / N) * Math.PI, t1 = -Math.PI / 2 + ((i + 1) / N) * Math.PI;
        const p0 = P(uc + dir * Math.cos(t0) * fillCap, Math.sin(t0) * fillR);
        const p1 = P(uc + dir * Math.cos(t1) * fillCap, Math.sin(t1) * fillR);
        flat.tri(C, p0, p1, y, fillCol);
        if (hasCurb){
          const cr = hw - curbW / 2, cc = Rcap - curbW / 2;
          const [x0, z0] = P(uc + dir * Math.cos(t0) * cc, Math.sin(t0) * cr);
          const [x1, z1] = P(uc + dir * Math.cos(t1) * cc, Math.sin(t1) * cr);
          const dx = x1 - x0, dz = z1 - z0;
          trims.add((x0 + x1) / 2, -.04, (z0 + z1) / 2, Math.hypot(dx, dz) + .04, curbH + .04, curbW, Math.atan2(-dz, dx), curbCol);
        }
      }
    }
    if (hasCurb){
      if (a1 - Rcap > a0 + Rcap + .05) for (const sg of [-1, 1]) curb(sg * (hw - curbW / 2), curbW, curbH, a0 + Rcap, a1 - Rcap, curbCol);
      carBlock(-hw, hw, a0, a1);
    }
  };
  if (st.blvd){
    // cantero central ovalado en las puntas (con cordón en pavimento/ripio, SIN cordón en calles de tierra dAve)
    const mw = st.blvd, paved = s.type === 'pAve', isDirt = s.type === 'dAve', ccol = paved ? '#d8b13a' : '#cfc8b8';
    const drawBlvdSpan = (a0, a1) => {
      if (a1 - a0 < 3) return;
      drawRoundedMedian(mw, a0, a1, isDirt ? .04 : .22, paved ? '#5a7a3a' : '#617f3f', ccol, .25, .265, !isDirt);
      if (!(horiz && s.v === 117 && isDirt)) {
        for (let u = a0 + 3; u < a1 - 2; u += paved ? 3.2 : 14){
          const [x, z] = P(u, R(-.4, .4)), r = rnd();
          if (!paved) addTree(x, z, R(1.1, 1.5), false, null, '#b9ad94');
          else if (r < .6) addBush(x, z, R(.5, .8), .24);
          else if (r < .72) addPalm(x, z, R(.4, .55), .24);
          else if (r < .82) addTree(x, z, R(.7, .9), false, null, '#b9ad94');
        }
      }
    };
    const blvdGaps = (horiz && s.v === 117)
      ? [[-355.5, -347.0], [-238.0, -229.5], [-64.5, -55.0], [55.0, 64.5]].filter(([g0, g1]) => g1 > t0 && g0 < t1)
      : (!horiz && s.v === 78)
        ? [[-285.5, -277.0]].filter(([g0, g1]) => g1 > t0 && g0 < t1)
        : [];
    let bCur = t0;
    for (const [g0, g1] of blvdGaps){
      if (g0 > bCur + 3) drawBlvdSpan(bCur, g0);
      bCur = Math.max(bCur, g1);
    }
    if (t1 > bCur + 3) drawBlvdSpan(bCur, t1);
  }
  if (st.median){
    if (s.s1 <= 117.5){
      // del mástil hacia afuera: cantero angosto redondeado con bolas de luz repartidas de forma pareja
      // y con hueco de cruce vehicular en la calle de la Comuna / Sagarduy (z = -396.75) para seguir recto
      const drawBallSpan = (a0, a1) => {
        if (a1 - a0 < 2) return;
        drawRoundedMedian(1.6, a0, a1, .225, '#d6d1c6', '#cfc9bd', .12, .265, true);
        const nb = Math.max(1, Math.round((a1 - a0 - 2) / 5.6));
        for (let k = 0; k <= nb; k++){
          const u = a0 + 1 + (a1 - a0 - 2) * (k / nb);
          const [x, z] = P(u, 0);
          balls.add(x, .86, z, .5, .5, .5, 0, '#f3f1ea');
          addCol(x - .5, z - .5, x + .5, z + .5);
        }
      };
      const gap0 = -402.0, gap1 = -391.5;   // cruce vehicular frente a la calle entre Comuna y Plaza del Festival (Sagarduy)
      if (t0 < gap0 && t1 > gap1){
        drawBallSpan(t0, gap0);
        drawBallSpan(gap1, t1);
      } else {
        drawBallSpan(t0, t1);
      }
    } else {
      // del mástil hacia la vía (todos canteros de pasto ovalados sin maceteros):
      // · frente a la plaza/iglesia (Lavalle a San Luis, z ≈ -340..-242.5): ceibos en flor + 1 única palmera alta frente a la iglesia del lado hacia la terminal
      // · frente a Diablito Bar (Jujuy a Dr. Brunet, z ≈ -145..-47.5): más palmeras bajas que altas, repartidas + arbolitos tipo arbusto
      // · resto de los canteros de este lado de la vía: 4 a 6 árboles altos (palmeras altas y pinos altos de tronco largo) + arbolitos tipo arbusto
      const drawMedianSpan = (a0, a1) => {
        const L = a1 - a0;
        if (L < 6) return;
        drawRoundedMedian(3.0, a0, a1, .22, '#5d7f3c', '#cfc9bd', .12, .265, true);
        const isPlazaMed = a1 <= -240;
        if (isPlazaMed){
          const isChurchSide = a0 > -282;   // tramo sur frente a la Iglesia (orientado hacia la terminal)
          const n = Math.max(2, Math.min(3, Math.round(L / 11)));
          const step = L / n;
          for (let k = 0; k < n; k++){
            const u = a0 + (k + .5) * step;
            const [x, z] = P(u, 0);
            if (isChurchSide && k === n - 1){
              addPalm(x, z, R(1.05, 1.16), .24, 1.65);   // única palmera alta del lado hacia la terminal
            } else if (isChurchSide && k === 1){
              trunks.add(x, .24, z, .48, 3.5, .48, R(0, 6), '#7c7267');   // tronco alto grisáceo frente a la iglesia
              addCol(x - .3, z - .3, x + .3, z + .3);
            } else {
              addCeibo(x, z, R(.95, 1.15), .24);
            }
          }
          return;
        }
        const isDiablitoBlock = a0 >= -150 && a1 <= -42;
        const n = Math.max(4, Math.min(6, Math.round(L / 15)));
        const step = L / n;
        for (let k = 0; k < n; k++){
          const u = a0 + (k + .5) * step;
          const [x, z] = P(u, 0);
          if (isDiablitoBlock){
            // frente a Diablito Bar: más palmeras bajas que altas, repartidas y sin macetero
            const isTall = k === 2 || (n >= 6 && k === 5);
            addPalm(x, z, R(.92, 1.12), .24, isTall ? 1.65 : 1.0);
          } else {
            // resto de Av. Centenario de este lado de la vía: 4 a 6 árboles altos (palmeras altas y pinos altos de tronco largo)
            if (k % 3 === 1 && rnd() < .65){
              addTallPine(x, z, R(.88, 1.08), .24);
            } else {
              addPalm(x, z, R(.98, 1.16), .24, 1.65);
            }
          }
          // arbolitos más chiquitos tipo arbusto (sin copa alta) intercalados en el cantero
          if (k < n - 1 && rnd() < .65){
            const [bx, bz] = P(u + step * R(.38, .62), R(-.35, .35));
            if (rnd() < .55) addShrubTree(bx, bz, R(.75, 1.05), .24);
            else addBush(bx, bz, R(.65, .95), .24);
          }
        }
      };
      const gap0 = -288.5, gap1 = -278.0;   // cruce vehicular frente a la calle al lado de la Iglesia
      if (t0 < gap0 && t1 > gap1){
        drawMedianSpan(t0, gap0);
        drawMedianSpan(gap1, t1);
      } else {
        drawMedianSpan(t0, t1);
      }
    }
  }
}
for (const s of segs) drawSeg(s);

// calles reales alrededor del ferrocarril y pasos a nivel (OSM)
{
  const drawPolyRoad = (pts, type, prio, top = false, capStart = true, capEnd = true) => {
    const st = ST[type];
    roadLayer.addRibbon(pts, st.w, prio, st.c, 0, capStart, capEnd);
    mapRoads.push({ pts, w: st.w, col: st.map, y: top ? 1 : st.y, top });
  };
  drawPolyRoad(BV_FC_NE.slice(0, 7), 'paved', 63, false, true, false);  // Bv. Ferrocarril NE tramo este (Catamarca -> Santa Fe)
  drawPolyRoad(BV_FC_NE.slice(6), 'gravel', 64, false, false, true);    // Bv. Ferrocarril NE tramo oeste -> RP20-S (ripio/escoria, por encima de las calles claras!)
  // Relleno continuo de ripio frente a la Plazoleta del Inmigrante y punta este del Triángulo del Semillero (sin parches verdes)
  roadLayer.addPoly([[-446.6, -43.0], [-428.5, -43.0], [-428.5, -38.8], [-439.6, -35.8], [-446.1, -31.1], [-454.0, -21.5]], 63.5, ST.gravel.c);
  roadLayer.addRibbon(BV_FC_SO, ST.paved.w, 64, ST.paved.c, 0, true, true); // Bv. Ferrocarril SO (asfalto del mismo color que el resto de calles)
  mapRoads.push({ pts: BV_FC_SO.slice(0, 7), w: ST.paved.w, col: ST.paved.map, y: ST.paved.y, top: false });
  mapRoads.push({ pts: BV_FC_SO.slice(6), w: ST.paved.w, col: ST.paved.map, y: 1, top: true });
  drawPolyRoad(PASO_OESTE, 'paved', 64, true);              // Paso a nivel oeste (RP20-S)
  drawPolyRoad(RP20S_PTS, 'dirt', 22);                      // RP 20-S de tierra: bordea la Cooperativa y sigue al NO (OSM)
  drawPolyRoad(RP26S_PTS, 'dirt', 22);                      // RP 26-S de tierra: hacia el oeste, pasa junto al cementerio (OSM)
  drawPolyRoad(CINCO_ESQ, 'gravel', 36);                    // cruce de 5 esquinas: Dr. Brunet / Maipú / RP 20-S
  drawPolyRoad(CHACABUCO_PTS, 'dirt', 62);                  // Chacabuco de tierra paralela SE del lado SO de las vías (recorta calles de pavimento y veredas antes de cruzar!)
  drawPolyRoad(RP10S_E, 'dirt', 24, false, false, true);    // RP 10-S de tierra: de Iriondo a la Ruta 18 (OSM)
  drawPolyRoad(NUEVE_JULIO_N, 'dirt', 23, false, false, false);   // Av. 9 de Julio de tierra hasta la RP 10-S
  roadLayer.addRibbon(IRIONDO_TIERRA, 6, 21, '#a98a5f', 0, false, false);   // callecita de tierra de Iriondo hasta 9 de Julio
  mapRoads.push({ pts: IRIONDO_TIERRA, w: 6, col: ST.dirt.map, y: .08 });
  // banquinas de pasto de la RP 10-S fuera del pueblo
  flat.ribbon(RP10S_E.slice(3), 16, .035, '#7d9650');
  // paso a nivel oeste (Street View): losa de hormigón al ras de los rieles, pórtico aéreo con cruz de San Andrés
  // en marco metálico oscuro, postes de madera con cables y torre doble de señales ferroviarias a la izquierda
  for (const [cx, cz, ang] of [[-473.1, 49.6, .32]]){
    const cg = group(cx, cz, -ang);
    // losa gris del mismo color que el asfalto de la calle, al ras de los rieles
    bx(cg, 0, .012, 0, 9.4, .024, 4.6, ST.paved.c);
    for (const z of [-1.45, 0, 1.45]) bx(cg, 0, .034, z, 9.4, .008, .07, '#84827d');
    // postes altos de madera a ambos costados de la calle + pórtico metálico aéreo con X (Street View)
    for (const sx of [-5.8, 5.8]) {
      bx(cg, sx, 0, -4.6, .22, 8.2, .22, '#5e4b38');
      addCol(cx + sx * Math.cos(ang) - 4.6 * Math.sin(ang) - .18, cz + sx * Math.sin(ang) + 4.6 * Math.cos(ang) - .18,
             cx + sx * Math.cos(ang) - 4.6 * Math.sin(ang) + .18, cz + sx * Math.sin(ang) + 4.6 * Math.cos(ang) + .18);
    }
    // brazo metálico aéreo desde el poste derecho sosteniendo el marco rectangular con la X de cruce ferroviario
    bx(cg, 5.1, 0, -4.6, .12, 6.2, .12, '#3a4240');
    bx(cg, 2.55, 6.1, -4.6, 5.2, .10, .10, '#3a4240');
    // marco rectangular oscuro con X colgado sobre el carril
    bx(cg, .6, 5.95, -4.6, 2.3, .08, .08, '#232e2c');
    bx(cg, .6, 5.15, -4.6, 2.3, .08, .08, '#232e2c');
    for (const ex of [-.52, 1.72]) bx(cg, ex, 5.15, -4.6, .08, .88, .08, '#232e2c');
    poleIn(cg, [-.50, 5.20, -4.6], [1.70, 5.98, -4.6], .045, '#232e2c');
    poleIn(cg, [-.50, 5.98, -4.6], [1.70, 5.20, -4.6], .045, '#232e2c');
    // cables aéreos entre postes
    poleIn(cg, [-5.8, 7.6, -4.6], [5.8, 7.6, -4.6], .014, '#2a2a2a');
    poleIn(cg, [-5.8, 6.4, -4.6], [5.8, 6.4, -4.6], .014, '#2a2a2a');
    // torre metálica doble de señales ferroviarias del lado izquierdo de las vías (Street View)
    {
      const tx = -11.5, tz = -3.8, MET = '#4c4f52';
      for (const ox of [-.45, .45]) for (const oz of [-.45, .45]) poleIn(cg, [tx + ox, 0, tz + oz], [tx + ox * .55, 7.2, tz + oz * .55], .045, MET);
      for (let y = 1.2; y <= 6.6; y += 1.4) {
        const s = 1 - y / 16;
        bx(cg, tx, y, tz, .9 * s, .06, .9 * s, MET);
      }
      bx(cg, tx, 7.1, tz, 2.4, .18, .9, '#5c5f62');                  // pasarela superior de la torre
      // dos mástiles de señales altos arriba de la pasarela
      for (const [mx, mh] of [[-.8, 4.4], [.8, 3.6]]) {
        poleIn(cg, [tx + mx, 7.2, tz], [tx + mx, 7.2 + mh, tz], .055, '#55585c');
        bx(cg, tx + mx + .45, 7.2 + mh - .6, tz, .95, .20, .05, '#c43b2b');   // brazo semafórico
      }
    }
  }
}

// caminos rurales de tierra
for (const [a0, b0, a1, b1] of [[-1500,429,0,429],[0,BMAX,0,1500]]){   // (la salida al NE ahora es la RP 10-S real)
  const pts = [W(a0, b0), W(a1, b1)];
  roadLayer.addRibbon(pts, 8, 18, '#a98a5f');
  mapRoads.push({ pts, w: 8, col: ST.dirt.map, y: .08 });
}

/* =========================================================
   Edificios especiales: plaza, iglesia, estación, silos
   ========================================================= */

{
  // Dibuja una línea desplazada recortando automáticamente cualquier tramo que cruce la calzada de otra rama/ruta
  const drawClippedLine = (pts, off, w, y, col, blockers, clear = 3.65) => {
    const segsOut = [];
    let cur = [];
    const flush = () => { if (cur.length > 1) segsOut.push(cur); cur = []; };
    for (let i = 1; i < pts.length; i++){
      const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], l = Math.hypot(x1 - x0, z1 - z0) || 1;
      const tx = (x1 - x0) / l, tz = (z1 - z0) / l, nx = -tz, nz = tx;
      // En tramos largos lejos del empalme (z > -2620 o z < -2800) usar paso grande, en el empalme 1.5 m para corte prolijo
      const nearJunc = Math.min(z0, z1) < -2610 && Math.max(z0, z1) > -2810;
      const step = nearJunc ? 1.5 : Math.max(25, l);
      const n = Math.max(1, Math.ceil(l / step));
      for (let k = 0; k <= n; k++){
        if (i > 1 && k === 0) continue;
        const u = (k / n) * l;
        const px = x0 + tx * u + nx * off, pz = z0 + tz * u + nz * off;
        const hit = blockers.some(b => distToPolyline(px, pz, b) < clear);
        if (hit) flush(); else cur.push([px, pz]);
      }
    }
    flush();
    for (const r of segsOut) flat.ribbon(r, w, y, col, 0);
  };
  const drawAsphalt = (pts, ramps = false, blockers = []) => {
    roadLayer.addRibbon(pts, 7.4, ramps ? 66 : 68, '#55575c');
    for (const o of [-3.45, 3.45]) drawClippedLine(pts, o, .18, ROAD_Y + .022, '#e8e8e8', blockers, 3.65);
    if (!ramps) for (const o of [-.18, .18]) drawClippedLine(pts, o, .15, ROAD_Y + .022, '#e3b52b', [R18_PTS], 3.9);
    mapRoads.push({ pts, w: 8, col: ST.main.map, y: .1 });
  };
  drawAsphalt(ACC_PTS, false, [ACC_RAMP_S, ACC_RAMP_N, R18_PTS]);
  drawAsphalt(ACC_RAMP_S, true, [ACC_PTS, ACC_RAMP_N, R18_PTS]);
  drawAsphalt(ACC_RAMP_N, true, [ACC_PTS, ACC_RAMP_S, R18_PTS]);
  // Pasto verde continuo entre alambrado y alambrado a lo largo del Acceso (±13.5 m) y en el empalme/Virgen hasta la Ruta 18
  roadLayer.addRibbon(ACC_PTS, 27, 8, '#638a3d');
  roadLayer.addPoly([[35.64, -2632.97], [62.55, -2630.75], [62.55, -2642.8], [33.67, -2642.8]], 8, '#638a3d');
  roadLayer.addPoly([[33.67, -2642.8], [89.85, -2642.8], [15.48, -2733.39]], 8, '#638a3d');
  // túnel de árboles altos y frondosos siguiendo las curvas reales del acceso (tronco despejado + horqueta + copa arqueada que forma techo verde sobre la calzada)
  const TREE = ['#325921', '#3b6626', '#44702c', '#2d511e', '#4c7932'];
  const BARK = ['#686056', '#5e574e', '#72695e', '#575148'];
  let totalLen = 0; for (let i = 1; i < ACC_PTS.length; i++) totalLen += Math.hypot(ACC_PTS[i][0] - ACC_PTS[i-1][0], ACC_PTS[i][1] - ACC_PTS[i-1][1]);
  let acc = 0, passed = 0;
  const lastTree = [49.06, -2642.66, -0.00314];
  const accTrees = [];
  for (let i = 1; i < ACC_PTS.length; i++){
    const [x0, z0] = ACC_PTS[i-1], [x1, z1] = ACC_PTS[i], l = Math.hypot(x1-x0, z1-z0) || 1;
    const tx = (x1 - x0) / l, tz = (z1 - z0) / l, nx = -tz, nz = tx;
    for (; acc < l; acc += 10.5){
      const d = passed + acc;
      // Terminar los árboles ~10 m antes del pórtico para que no se clipeen con el cartel PEYRANO ni sus pilares
      if (d > 10 && d < totalLen - 65){
        const px = x0 + tx * acc, pz = z0 + tz * acc;
        for (const s of [-1, 1]) if (rnd() < .94){
          // dejar despejadas en el lado SE las entradas a la Virgen de Luján y al camino de tierra de La Posta, en el lado O el acceso al CEC, y ambos lados en la alcantarilla de los guardrails
          if (s > 0 && ((pz > -1289 && pz < -1269) || (pz > -1337 && pz < -1319))) continue;
          if (s < 0 && ((pz > -1216 && pz < -1196) || (pz > -1020 && pz < -1008) || (pz > -978 && pz < -967) || (pz > -941 && pz < -931) || (pz > -672 && pz < -636))) continue;
          if (pz > -1350 && pz < -1334) continue;
          const beforeCecWest = s < 0 && pz > -1210;
          const curveEast = s > 0 && pz < -1135 && pz > -1272;
          const off = beforeCecWest ? -R(8.3, 9.0) : curveEast ? R(9.8, 10.6) : s * R(6.3, 7.0), j = R(-1.1, 1.1);
          const wx = px + nx * off + tx * j, wz = pz + nz * off + tz * j;
          // +X local apunta hacia el eje de la ruta para arquear ramas y copa formando el túnel verde
          const inX = -s * nx, inZ = -s * nz;
          const ry = Math.atan2(-inZ, inX) + R(-.16, .16);
          const sc = beforeCecWest ? R(.64, .78) : R(.90, 1.12);
          accTrees.push([wx, wz, ry, sc, pick(BARK), pick(TREE)]);
          addCol(wx - .42 * sc, wz - .42 * sc, wx + .42 * sc, wz + .42 * sc);
        }
      }
    }
    acc -= l; passed += l;
  }
  if (accTrees.length){
    const limbGeo = (p0, p1, r0, r1, seg = 6) => {
      const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1);
      const dir = b.clone().sub(a), len = dir.length();
      const g0 = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
      g0.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
      g0.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      return g0.index ? g0.toNonIndexed() : g0;
    };
    const trunkGeo = mergeGeometries([
      limbGeo([0, -.35, 0], [.36, 5.2, 0], .44, .27, 7),
      limbGeo([.30, 4.9, .05], [4.2, 8.9, .35], .21, .09, 5),
      limbGeo([.25, 5.0, -.05], [2.2, 10.2, -1.5], .18, .08, 5),
      limbGeo([.18, 4.7, .05], [-1.7, 9.5, 1.3], .17, .08, 5),
      limbGeo([.32, 4.4, -.10], [2.5, 7.6, -1.1], .14, .06, 5),
    ]);
    const crownClusters = [
      [4.6,  9.4,  .2, 3.6, 2.2, 4.4, 1],
      [2.6, 11.4, -1.2, 3.7, 2.7, 4.1, 1],
      [ .5, 12.6,  .5, 3.5, 2.8, 3.9, 1],
      [1.8,  9.8,  3.4, 2.9, 2.2, 3.5, 0],
      [1.4, 10.0, -3.4, 2.8, 2.2, 3.5, 0],
      [-1.8, 10.0, .2, 3.0, 2.5, 3.7, 0],
    ];
    const crownParts = crownClusters.map(([cx, cy, cz, sx, sy, sz, det], idx) => {
      const g0 = new THREE.IcosahedronGeometry(1, det);
      const pa = g0.attributes.position;
      for (let k = 0; k < pa.count; k++){
        const vx = pa.getX(k), vy = pa.getY(k), vz = pa.getZ(k);
        const lobe = 1 + .16 * Math.sin(vx * 3.9 + idx * 1.7 + vy * 2.3) * Math.cos(vz * 3.4 - vx * 1.9);
        pa.setXYZ(k, cx + vx * sx * lobe, cy + vy * sy * lobe, cz + vz * sz * lobe);
      }
      g0.computeVertexNormals();
      return g0.index ? g0.toNonIndexed() : g0;
    });
    const crownGeo = mergeGeometries(crownParts);
    const trunkMesh = new THREE.InstancedMesh(trunkGeo, lam(), accTrees.length);
    const crownMesh = new THREE.InstancedMesh(crownGeo, lam(), accTrees.length);
    const tmp = new THREE.Object3D(), colTmp = new THREE.Color();
    for (let i = 0; i < accTrees.length; i++){
      const [wx, wz, ry, sc, bCol, cCol] = accTrees[i];
      tmp.position.set(wx, ruralReliefY(wx, wz), wz);
      tmp.rotation.set(0, ry, 0);
      tmp.scale.set(sc, sc, sc);
      tmp.updateMatrix();
      trunkMesh.setMatrixAt(i, tmp.matrix);
      trunkMesh.setColorAt(i, colTmp.set(bCol));
      crownMesh.setMatrixAt(i, tmp.matrix);
      crownMesh.setColorAt(i, colTmp.set(cCol));
    }
    for (const m of [trunkMesh, crownMesh]){
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.castShadow = true; m.receiveShadow = true;
      m.frustumCulled = false;
      m.userData.noRelief = true; m.userData.noMerge = true;
      scene.add(m);
    }
  }
  // Guardrails metálicos (perfil doble onda W-beam) y alcantarilla en el Acceso a Peyrano (justo al norte de la entrada a La Posta, z = -1335.8..-1349.2)
  {
    const gz0 = -1335.8, gz1 = -1349.2, gLen = gz0 - gz1, gzc = (gz0 + gz1) * .5;
    const tC = (gzc - (-1327.2)) / (-2663.0 - (-1327.2));
    const gxc = 53.2 + (49.0 - 53.2) * tC;
    const gang = Math.atan2(4.2, 1335.8);
    const gg = group(gxc, gzc, gang);
    for (const s of [-1, 1]){
      const rx = s * 4.18;
      // Perfil W-beam de chapa galvanizada (2 crestas claras + canal central sombreado)
      bx(gg, rx, .73, 0, .09, .085, gLen, '#cbd0d5');
      bx(gg, rx + s * .018, .645, 0, .055, .085, gLen, '#939aa2');
      bx(gg, rx, .56, 0, .09, .085, gLen, '#bec4ca');
      // Punteras redondeadas levemente abiertas hacia afuera en ambos extremos
      for (const ez of [-gLen / 2, gLen / 2]){
        const sg = ez > 0 ? 1 : -1;
        bx(gg, rx + s * .05, .56, ez + sg * .26, .085, .255, .52, '#b9c0c7');
        cylIn(gg, rx + s * .10, .688, ez + sg * .52, .08, .255, '#aeb5bc');
      }
      // Postes metálicos cada 2 m + separador trasero
      for (let lz = -gLen / 2 + .4; lz <= gLen / 2 - .3; lz += 2.0){
        bx(gg, rx + s * .12, -.15, lz, .09, .96, .09, '#868d94');
        bx(gg, rx + s * .06, .58, lz, .06, .20, .08, '#7a8188');
      }
      // Ojos de gato reflectivos sobre el riel (amarillos lado oeste, rojos/blancos lado este)
      for (let lz = -gLen / 2 + 2.0; lz <= gLen / 2 - 1.5; lz += 4.0){
        bx(gg, rx - s * .055, .64, lz, .02, .09, .09, s > 0 ? '#d8352e' : '#eab926');
      }
      // Cabezal de hormigón y boca de caño de la alcantarilla en la cuneta
      bx(gg, s * 6.3, -.15, 0, .42, .62, 2.2, '#9c9990');
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .9, 12), lam({ color: '#3b3d40' }));
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(s * 6.1, .14, 0);
      gg.add(pipe);
      // Colisión física del guardrail
      addCol(gxc + rx - .18, gzc - gLen / 2 - .4, gxc + rx + .18, gzc + gLen / 2 + .4, .95);
    }
    // Pequeña zanja transversal oscura entre la alcantarilla y los alambrados
    flat.rect(gxc - 13.2, gzc - 1.3, gxc - 6.3, gzc + 1.3, -.035, '#465434');
    flat.rect(gxc + 6.3, gzc - 1.3, gxc + 13.2, gzc + 1.3, -.035, '#465434');
  }
  // portal de entrada (doble pilar de ladrillo + torre reticulada + panel verde traslúcido + letras 3D PEYRANO) justo en los últimos árboles antes de la Ruta 18
  const [px, pz, pang] = lastTree, g = group(px, pz, pang);
  // Lado este (+x): dos pilares altos de ladrillo visto (el delantero más alto, como en la entrada real)
  for (const [pzOff, ph] of [[-.88, 8.4], [.88, 7.3]]){
    bx(g, 7.6, 0, pzOff, 1.38, ph, 1.18, '#b56347');
    for (let y = .24; y < ph; y += .34) bx(g, 7.6, y, pzOff, 1.41, .025, 1.21, '#995039');
  }
  // Lado oeste (-x): base escalonada de ladrillo + torre metálica reticulada
  bx(g, -7.6, 0, 0, 1.45, 1.65, 1.45, '#a8553e');
  bx(g, -7.78, 1.65, 0, 1.05, .32, 1.42, '#9c4e38');
  bx(g, -7.96, 1.97, 0, .68, .28, 1.38, '#934733');
  const T = [[-7.9, -.3], [-7.3, -.3], [-7.3, .3], [-7.9, .3]];
  for (const [x, z] of T) poleIn(g, [x, 1.65, z], [x, 7.26, z], .055, '#cfd5da');
  for (let y = 1.65; y < 6.8; y += 1.1){
    const ny = Math.min(7.26, y + 1.1);
    poleIn(g, [-7.9, y, -.3], [-7.3, ny, -.3], .035, '#cfd5da');
    poleIn(g, [-7.9, y, .3], [-7.3, ny, .3], .035, '#cfd5da');
    poleIn(g, [-7.9, y, -.3], [-7.9, ny, .3], .032, '#cfd5da');
    poleIn(g, [-7.3, y, -.3], [-7.3, ny, .3], .032, '#cfd5da');
    poleIn(g, [-7.9, ny, -.3], [-7.3, ny, -.3], .032, '#cfd5da');
    poleIn(g, [-7.9, ny, .3], [-7.3, ny, .3], .032, '#cfd5da');
  }
  // Viga reticulada 3D que cruza la calzada (doble cordón delantero y trasero + diagonales visibles a través del cartel)
  for (const y of [6.18, 7.26]) for (const z of [-.3, .3]) poleIn(g, [-7.9, y, z], [7.6, y, z], .055, '#d2d7dc');
  for (const y of [6.18, 7.26]) for (const z of [-.3, .3]) poleIn(g, [7.6, y, z], [7.6, y, z < 0 ? -.88 : .88], .045, '#b8bfc5');
  for (let x = -7.6; x < 7.2; x += 1.05){
    const nx = Math.min(7.5, x + 1.05), flip = Math.round((x + 7.6) / 1.05) % 2 === 0;
    for (const z of [-.3, .3]){
      poleIn(g, [x, flip ? 6.18 : 7.26, z], [nx, flip ? 7.26 : 6.18, z], .03, '#cfd5da');
      poleIn(g, [x, 6.18, z], [x, 7.26, z], .028, '#cfd5da');
    }
    poleIn(g, [x, 6.18, -.3], [x, 6.18, .3], .026, '#c4cbd0');
    poleIn(g, [x, 7.26, -.3], [x, 7.26, .3], .026, '#c4cbd0');
  }
  // Panel verde traslúcido enmarcado (deja ver la estructura reticulada atrás) + letras corpóreas 3D "PEYRANO"
  {
    const panelW = 9.2, panelH = 1.38, panelY = 6.72, panelZ = -.34;
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(panelW, panelH),
      lam({ color: '#3b7357', transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false })
    );
    glass.position.set(0, panelY, panelZ);
    g.add(glass);
    // Marco metálico fino verde oscuro alrededor del panel
    const fCol = '#345e49', ft = .055;
    bx(g, 0, panelY + panelH / 2 - ft / 2, panelZ, panelW + ft, ft, .06, fCol);
    bx(g, 0, panelY - panelH / 2 - ft / 2, panelZ, panelW + ft, ft, .06, fCol);
    bx(g, -panelW / 2, panelY - panelH / 2, panelZ, ft, panelH, .06, fCol);
    bx(g, panelW / 2, panelY - panelH / 2, panelZ, ft, panelH, .06, fCol);

    // Trazos vectoriales propios (tipografía geométrica ancha corpórea) para cada letra de PEYRANO
    const mkPoly = pts => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
    const mkHole = pts => { const h = new THREE.Path(); h.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) h.lineTo(pts[i][0], pts[i][1]); h.closePath(); return h; };
    const glyphs = {
      P: () => {
        const s = new THREE.Shape();
        s.moveTo(0, 0); s.lineTo(.24, 0); s.lineTo(.24, .39);
        s.absarc(.56, .695, .305, -Math.PI / 2, Math.PI / 2, false);
        s.lineTo(0, 1); s.closePath();
        const h = new THREE.Path();
        h.moveTo(.24, .57); h.lineTo(.24, .82);
        h.absarc(.53, .695, .125, Math.PI / 2, -Math.PI / 2, true);
        h.closePath(); s.holes.push(h);
        return { s, w: .88 };
      },
      E: () => ({
        s: mkPoly([[0,0],[.78,0],[.78,.21],[.24,.21],[.24,.40],[.68,.40],[.68,.60],[.24,.60],[.24,.79],[.78,.79],[.78,1],[0,1]]),
        w: .78,
      }),
      Y: () => ({
        s: mkPoly([[.36,0],[.60,0],[.60,.44],[.96,1],[.69,1],[.48,.64],[.27,1],[0,1],[.36,.44]]),
        w: .96,
      }),
      R: () => {
        const s = new THREE.Shape();
        s.moveTo(0, 0); s.lineTo(.24, 0); s.lineTo(.24, .40); s.lineTo(.44, .40);
        s.lineTo(.66, 0); s.lineTo(.92, 0);
        const a0 = -Math.acos(.10 / .30);
        s.absarc(.56, .70, .30, a0, Math.PI / 2, false);
        s.lineTo(0, 1); s.closePath();
        const h = new THREE.Path();
        h.moveTo(.24, .575); h.lineTo(.24, .825);
        h.absarc(.53, .70, .125, Math.PI / 2, -Math.PI / 2, true);
        h.closePath(); s.holes.push(h);
        return { s, w: .92 };
      },
      A: () => {
        const s = mkPoly([[0,0],[.24,0],[.31,.21],[.69,.21],[.76,0],[1,0],[.63,1],[.37,1]]);
        s.holes.push(mkHole([[.38,.40],[.50,.75],[.62,.40]]));
        return { s, w: 1.00 };
      },
      N: () => ({
        s: mkPoly([[0,0],[.23,0],[.23,.63],[.69,0],[.94,0],[.94,1],[.71,1],[.71,.37],[.25,1],[0,1]]),
        w: .94,
      }),
      O: () => {
        const s = new THREE.Shape();
        s.absellipse(.51, .50, .51, .50, 0, Math.PI * 2, false, 0);
        const h = new THREE.Path();
        h.absellipse(.51, .50, .27, .28, 0, Math.PI * 2, true, 0);
        s.holes.push(h);
        return { s, w: 1.02 };
      },
    };
    const word = [...'PEYRANO'].map(ch => glyphs[ch]());
    const gap = .24, scale = 1.00;
    const totalW = word.reduce((a, b) => a + b.w, 0) + gap * (word.length - 1);
    const matFace = lam({ color: '#f0d45c' });
    const matSide = lam({ color: '#2b5240' });
    const matBack = lam({ color: '#1d4434', side: THREE.BackSide });
    const letters = new THREE.Group();
    letters.position.set(0, panelY - scale / 2, -.36);
    letters.rotation.y = Math.PI;   // frente amarillo hacia la Ruta 18 (-z), dorso verde oscuro hacia el pueblo (+z)
    let cx = -totalW / 2;
    for (const { s, w } of word){
      const extGeo = new THREE.ExtrudeGeometry(s, {
        depth: .075, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2, curveSegments: 20,
      });
      extGeo.scale(scale, scale, 1);
      const m = new THREE.Mesh(extGeo, [matFace, matSide]);
      m.position.x = cx * scale;
      m.castShadow = true;
      letters.add(m);
      const bkGeo = new THREE.ShapeGeometry(s, 20);
      bkGeo.scale(scale, scale, 1);
      const bm = new THREE.Mesh(bkGeo, matBack);
      bm.position.set(cx * scale, 0, -.016);
      letters.add(bm);
      cx += w + gap;
    }
    g.add(letters);
  }
  addCol(px + 6.8, pz - 1.65, px + 8.4, pz + 1.65); addCol(px - 8.35, pz - .75, px - 6.85, pz + .75);
  // Plazoleta de la Virgen junto a los pilares del acceso (piso de hormigón con 3 filas de baldosas, escalones hasta la columna, banco, ermita y piedra partida)
  {
    const baseY = .06;
    // Piso principal de hormigón ampliado (una baldosa grande más entre el banco y la Virgen: 3 columnas × 2 filas)
    bx(g, 14.3, -.18, -2.8, 6.6, .24, 3.7, '#c7c9c6');
    bx(g, 14.3, baseY + .003, -2.8, 6.58, .006, .03, '#a6a8a5');
    for (const jx of [13.2, 15.4]) bx(g, jx, baseY + .003, -2.8, .03, .006, 3.68, '#a6a8a5');
    // Escalones / losetas de hormigón extendidos desde la plazoleta hasta la columna de ladrillo del cartel
    for (let i = 0; i < 7; i++){
      bx(g, 10.78 - i * .38, -.18, -2.6, .27, .225 - i * .007, 1.35, '#bfc1be');
    }
    // Franja de piedra partida gris detrás del banco y la ermita + borde de piedras naturales
    bx(g, 14.4, -.18, -.78, 7.2, .215, .62, '#6b727b');
    const stoneGeo = new THREE.DodecahedronGeometry(1, 0);
    const stoneCols = ['#94928c', '#7f817e', '#a5a29b', '#6d706e'];
    for (let k = 0; k < 24; k++){
      const sx = 11.0 + k * .30 + ((k * 37) % 10 - 5) * .018;
      const sz = -.68 + ((k * 53) % 10 - 5) * .03;
      const sr = .09 + ((k * 17) % 7) * .015;
      const st = new THREE.Mesh(stoneGeo, lam({ color: stoneCols[k % stoneCols.length], flatShading: true }));
      st.scale.set(sr * 1.25, sr * .72, sr);
      st.position.set(sx, baseY + sr * .22, sz);
      st.rotation.set(k * .7, k * 1.3, k * .4);
      st.castShadow = st.receiveShadow = true;
      g.add(st);
    }
    // Matas de cortadera (pasto plumoso) entre la ermita y el banco, y al costado este
    for (const [tx, tz, sc] of [[14.8, -.95, 1.0], [17.65, -.95, .85]]){
      for (let b = 0; b < 7; b++){
        const ang = (b / 7) * Math.PI * 2, lean = .28 + (b % 3) * .1;
        const blade = new THREE.Mesh(new THREE.ConeGeometry(.045 * sc, .58 * sc, 5), lam({ color: b % 2 ? '#cfc198' : '#7b8b52' }));
        blade.position.set(tx + Math.cos(ang) * .12 * sc, baseY + .24 * sc, tz + Math.sin(ang) * .12 * sc);
        blade.rotation.set(Math.sin(ang) * lean, 0, -Math.cos(ang) * lean);
        g.add(blade);
      }
    }
    // Banco monolítico de hormigón sin respaldo (más cerca del camino, sobre la primera baldosa)
    const bx0 = 12.2, bz0 = -1.48;
    bx(g, bx0, baseY, bz0, 1.94, .37, .42, '#b6b8b5');          // base de hormigón retraída
    bx(g, bx0, baseY + .37, bz0, 2.18, .13, .58, '#cbccc9');    // losa gruesa de asiento sobresaliendo

    // Ermita / Gruta de la Virgen (separada una baldosa grande del banco, frente mirando a Ruta 18 / -z)
    const vx = 16.55, vz = -1.62;
    const vg = new THREE.Group();
    vg.position.set(vx, baseY, vz);
    vg.rotation.y = Math.PI;   // +z local mira hacia -z de g (hacia la Ruta 18 y el piso de hormigón)
    // Pedestal blanco revocado + cornisa sobresaliente
    bx(vg, 0, 0, 0, .78, .88, .62, '#ecece6');
    bx(vg, 0, .88, 0, .88, .065, .70, '#ddddda');
    // Caja del nicho (fondo y laterales blancos + interior celeste pálido)
    bx(vg, 0, .945, -.25, .76, .68, .10, '#ecece6');            // pared trasera
    bx(vg, -.33, .945, .02, .10, .68, .48, '#ecece6');          // lateral izquierdo
    bx(vg, .33, .945, .02, .10, .68, .48, '#ecece6');           // lateral derecho
    bx(vg, 0, .945, .02, .56, .04, .46, '#dfe3e6');             // piso del nicho
    bx(vg, 0, .985, -.195, .56, .62, .02, '#a7c3d6');           // fondo celeste interior
    bx(vg, -.27, .985, .02, .02, .62, .42, '#b2cce0');          // pared lateral interior celeste
    bx(vg, .27, .985, .02, .02, .62, .42, '#b2cce0');
    // Tímpano triangular blanco levemente remetido bajo las tejas (sin Z-fighting con el techo)
    const gabShape = new THREE.Shape();
    gabShape.moveTo(-.355, 0); gabShape.lineTo(.355, 0); gabShape.lineTo(0, .30); gabShape.closePath();
    const gabGeo = new THREE.ExtrudeGeometry(gabShape, { depth: .55, bevelEnabled: false });
    const gabMesh = new THREE.Mesh(gabGeo, lam({ color: '#ecece6' }));
    gabMesh.position.set(0, 1.625, -.295);
    gabMesh.castShadow = gabMesh.receiveShadow = true;
    vg.add(gabMesh);
    // Triángulo celeste / vidrio superior en el frente del tímpano
    const triIn = new THREE.Shape();
    triIn.moveTo(-.25, 0); triIn.lineTo(.25, 0); triIn.lineTo(0, .205); triIn.closePath();
    const triMesh = new THREE.Mesh(new THREE.ShapeGeometry(triIn), lam({ color: '#8fb4cc' }));
    triMesh.position.set(0, 1.64, .265);
    vg.add(triMesh);
    // Techo a dos aguas de tejas rojizas apoyado por encima del tímpano + cumbrera revocada
    const slopeAng = Math.atan2(.32, .38);
    for (const s of [-1, 1]){
      const rf = new THREE.Mesh(new THREE.BoxGeometry(.60, .065, .74), lam({ color: '#c4523b' }));
      rf.position.set(s * .225, 1.83, -.01);
      rf.rotation.z = -s * slopeAng;
      rf.castShadow = rf.receiveShadow = true;
      vg.add(rf);
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(.062, .062, .745, 10), lam({ color: '#d8d6cf' }));
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0, 2.005, -.01);
    vg.add(ridge);
    // Puerta vidriada con marco metálico celeste grisáceo + candadito
    const fr = '#8da5b6';
    bx(vg, 0, 1.60, .265, .60, .035, .025, fr);
    bx(vg, 0, .96, .265, .60, .035, .025, fr);
    bx(vg, -.285, .96, .265, .035, .67, .025, fr);
    bx(vg, .285, .96, .265, .035, .67, .025, fr);
    bx(vg, .315, 1.24, .275, .04, .055, .03, '#4e555c');        // candadito
    const glDoor = new THREE.Mesh(
      new THREE.PlaneGeometry(.54, .61),
      lam({ color: '#cce4f4', transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })
    );
    glDoor.position.set(0, 1.29, .265);
    vg.add(glDoor);
    // Imagen de la Virgen adentro del nicho (pedestal + túnica blanca + manto celeste + cabeza + aureola dorada + florcitas)
    bx(vg, 0, .985, -.02, .20, .09, .18, '#f3f3ef');
    const robe = new THREE.Mesh(new THREE.ConeGeometry(.095, .36, 12), lam({ color: '#f2f4f7' }));
    robe.position.set(0, 1.255, -.02); vg.add(robe);
    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(.062, .105, .30, 12, 1, false, -Math.PI * .75, Math.PI * 1.5), lam({ color: '#7eaed8', side: THREE.DoubleSide }));
    mantle.position.set(0, 1.23, -.025); mantle.rotation.y = Math.PI; vg.add(mantle);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.046, 10, 8), lam({ color: '#e9c8ad' }));
    head.position.set(0, 1.445, -.01); vg.add(head);
    const veil = new THREE.Mesh(new THREE.SphereGeometry(.052, 10, 8, 0, Math.PI * 2, 0, Math.PI * .62), lam({ color: '#f4f6f8' }));
    veil.position.set(0, 1.45, -.02); vg.add(veil);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(.055, .009, 6, 16), lam({ color: '#e6be4c' }));
    halo.position.set(0, 1.47, -.045); vg.add(halo);
    // Florcitas y ofrendas al pie de la Virgen y un ramito bajo el alero izquierdo
    for (const [fx, fy, fz, col] of [[-.15, 1.01, .09, '#e06d88'], [.14, 1.01, .11, '#f0d25c'], [-.06, 1.01, .15, '#ffffff'], [.07, 1.01, .14, '#d9534f'], [-.34, 1.66, .27, '#d97b93'], [-.29, 1.68, .28, '#e8b6c2']]){
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(.032, 0), lam({ color: col }));
      fl.position.set(fx, fy, fz); vg.add(fl);
    }
    g.add(vg);

    // (el alambrado detrás de la plazoleta ahora continúa integrado con el alambrado rural de Ruta 18 / Acceso en autofill.js)

    // Colisiones del banco y la ermita en coordenadas del mundo
    const ca = Math.cos(pang), sa = Math.sin(pang);
    const toW = (lx, lz) => [px + lx * ca + lz * sa, pz - lx * sa + lz * ca];
    const [bwx, bwz] = toW(bx0, bz0), [vwx, vwz] = toW(vx, vz);
    addCol(bwx - 1.12, bwz - .32, bwx + 1.12, bwz + .32);
    addCol(vwx - .48, vwz - .42, vwx + .48, vwz + .42);
  }
  // Carteles viales del Acceso (velocidad máxima 20, 40, 60 y curva y contracurva — todos sobre el pasto a ±5.2 m del eje)
  {
    const accXAt = z => 53.2 + (49.0 - 53.2) * ((z - (-1327.2)) / (-2663.0 - (-1327.2)));
    const addSpeedSign = (sx, sz, srot, label) => {
      const sg = group(sx, sz, srot);
      poleIn(sg, [0, -.05, 0], [0, 2.25, 0], .04, '#9aa0a6');
      const backDisc = new THREE.Mesh(new THREE.CylinderGeometry(.43, .43, .035, 32), lam({ color: '#b4b9be' }));
      backDisc.rotation.x = Math.PI / 2;
      backDisc.position.set(0, 2.4, .02);
      sg.add(backDisc);
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const x = c.getContext('2d');
      x.fillStyle = '#d8261f'; x.beginPath(); x.arc(128, 128, 126, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 92, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#111111'; x.font = 'bold 116px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(label, 128, 134);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(new THREE.CircleGeometry(.43, 32), lam({ map: tex }));
      face.position.set(0, 2.4, .042);
      sg.add(face);
    };
    const addSCurveSign = (sx, sz, srot) => {
      const sg = group(sx, sz, srot);
      poleIn(sg, [0, -.05, 0], [0, 2.25, 0], .04, '#9aa0a6');
      const back = new THREE.Mesh(new THREE.BoxGeometry(.76, .76, .032), lam({ color: '#b4b9be' }));
      back.position.set(0, 2.42, .016); back.rotation.z = Math.PI / 4; sg.add(back);
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const x = c.getContext('2d');
      x.fillStyle = '#f2be1a'; x.fillRect(0, 0, 256, 256);
      x.strokeStyle = '#141414'; x.lineWidth = 10; x.strokeRect(14, 14, 228, 228);
      // Dibujar flecha de curva y contracurva (en coordenadas del rombo rotado +45°: eje vertical apunta hacia arriba-derecha del canvas)
      x.save();
      x.translate(128, 128);
      x.rotate(Math.PI / 4);
      x.strokeStyle = '#141414'; x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(-26, 72);
      x.lineTo(-26, 24);
      x.quadraticCurveTo(-26, 0, 0, 0);
      x.quadraticCurveTo(26, 0, 26, -24);
      x.lineTo(26, -54);
      x.stroke();
      x.fillStyle = '#141414';
      x.beginPath(); x.moveTo(26, -82); x.lineTo(2, -44); x.lineTo(50, -44); x.closePath(); x.fill();
      x.restore();
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), lam({ map: tex }));
      face.position.set(0, 2.42, .036); face.rotation.z = Math.PI / 4; sg.add(face);
    };
    addSpeedSign(px + 5.6, pz + 30, 0, '20');                             // Máx. 20 (saliendo cerca del pórtico)
    addSpeedSign(accXAt(-2338.1) + 5.2, -2338.1, 0, '60');                // Máx. 60 saliendo hacia Ruta 18
    addSpeedSign(accXAt(-2462.3) + 5.2, -2462.3, 0, '40');                // Máx. 40 saliendo hacia Ruta 18
    addSpeedSign(accXAt(-2601.8) - 5.2, -2601.8, Math.PI, '60');          // Máx. 60 entrando al pueblo
    addSCurveSign(accXAt(-1447.4) - 5.2, -1447.4, Math.PI);               // Curva y contracurva entrando al pueblo
  }
  mapLabels.push([px, pz, 'Acceso']);
  var ACC_PORTAL = [px, pz, pang];   // para la cinemática del menú (el cartel mira a lo largo del camino)
}
// Ruta 18 (traza real curva de OSM) + iluminación del empalme (torre central 4 brazos + columnas curvas grises) + parada de colectivos
{
  // Pasto verde continuo entre ambos alambrados (±17.5 m)
  roadLayer.addRibbon(R18_PTS, 35, 8, '#638a3d');
  roadLayer.addRibbon(R18_PTS, 7.8, 75, '#4d4f54');
  // Borde NE continuo; borde SO recortado limpiamente frente a las 3 ramas del empalme del Acceso
  flat.ribbon(R18_PTS, .2, ROAD_Y + .025, '#e8e8e8', 3.6);
  {
    const blockers = [ACC_PTS, ACC_RAMP_S, ACC_RAMP_N];
    let cur = [];
    const flush = () => { if (cur.length > 1) flat.ribbon(cur, .2, ROAD_Y + .025, '#e8e8e8', 0); cur = []; };
    for (let i = 1; i < R18_PTS.length; i++){
      const [x0, z0] = R18_PTS[i - 1], [x1, z1] = R18_PTS[i], l = Math.hypot(x1 - x0, z1 - z0) || 1;
      const tx = (x1 - x0) / l, tz = (z1 - z0) / l, nx = -tz, nz = tx;
      const nearJunc = Math.min(z0, z1) < -2630 && Math.max(z0, z1) > -2790;
      const step = nearJunc ? 1.5 : Math.max(40, l);
      const n = Math.max(1, Math.ceil(l / step));
      for (let k = 0; k <= n; k++){
        if (i > 1 && k === 0) continue;
        const u = (k / n) * l;
        const px = x0 + tx * u - nx * 3.6, pz = z0 + tz * u - nz * 3.6;
        if (blockers.some(b => distToPolyline(px, pz, b) < 3.65)) flush(); else cur.push([px, pz]);
      }
    }
    flush();
  }
  for (let i = 1; i < R18_PTS.length; i++){
    const [x0, z0] = R18_PTS[i-1], [x1, z1] = R18_PTS[i], l = Math.hypot(x1-x0, z1-z0) || 1;
    const tx = (x1 - x0) / l, tz = (z1 - z0) / l;
    for (let t = 0; t + 4.5 < l; t += 12) flat.ribbon([[x0 + tx * t, z0 + tz * t], [x0 + tx * (t + 4.5), z0 + tz * (t + 4.5)]], .18, ROAD_Y + .025, '#e3b52b');
  }

  // --- 1) Torre de iluminación central de 4 brazos en el triángulo verde del empalme (sv_ent2 / sv_ent3) ---
  {
    const tx = 53.5, tz = -2701.0, tg = group(tx, tz, 0);
    // Mástil galvanizado alto (12.2 m) + escalerilla lateral
    cylIn(tg, 0, 6.0, 0, .095, 12.2, '#a8b4be');
    bx(tg, 0, 0, 0, .36, .18, .36, '#b8bec4');
    poleIn(tg, [.15, 1.4, -.12], [.15, 10.6, -.12], .018, '#95a0aa');
    poleIn(tg, [.15, 1.4,  .12], [.15, 10.6,  .12], .018, '#95a0aa');
    for (let y = 1.6; y <= 10.5; y += .42) poleIn(tg, [.15, y, -.12], [.15, y, .12], .012, '#95a0aa');
    // Canastilla / jaula de mantenimiento arriba (y = 10.6..11.8 m)
    const cgR = .52;
    for (const [cx, cz] of [[-cgR, -cgR], [cgR, -cgR], [cgR, cgR], [-cgR, cgR]]) poleIn(tg, [cx, 10.6, cz], [cx, 11.8, cz], .022, '#98a4ae');
    for (const cy of [10.6, 11.2, 11.8]){
      poleIn(tg, [-cgR, cy, -cgR], [ cgR, cy, -cgR], .02, '#98a4ae');
      poleIn(tg, [ cgR, cy, -cgR], [ cgR, cy,  cgR], .02, '#98a4ae');
      poleIn(tg, [ cgR, cy,  cgR], [-cgR, cy,  cgR], .02, '#98a4ae');
      poleIn(tg, [-cgR, cy,  cgR], [-cgR, cy, -cgR], .02, '#98a4ae');
    }
    // 4 brazos con luminarias LED en cruz
    for (let k = 0; k < 4; k++){
      const a = k * Math.PI / 2 + Math.PI / 4, dx = Math.cos(a), dz = Math.sin(a);
      poleIn(tg, [dx * .35, 11.75, dz * .35], [dx * 1.65, 12.45, dz * 1.65], .032, '#a8b4be');
      const lx = tx + dx * 1.65, lz = tz + dz * 1.65, d = ruralReliefY(tx, tz) - ruralReliefY(lx, lz);
      trims.add(lx, 12.48 + d, lz, .76, .09, .28, -a, '#565d66');
      ledHeads.add(lx, 12.42 + d, lz, .64, .05, .22, -a, '#f0f8ff');
    }
    // Baranda protectora blanca/roja en la base
    const br = .88;
    for (const [cx, cz] of [[-br, -br], [br, -br], [br, br], [-br, br]]) poleIn(tg, [cx, -.05, cz], [cx, .62, cz], .032, '#eef2f5');
    for (const [a, b] of [[[-br, -br], [br, -br]], [[br, -br], [br, br]], [[br, br], [-br, br]], [[-br, br], [-br, -br]]]){
      poleIn(tg, [a[0], .58, a[1]], [b[0], .58, b[1]], .032, '#eef2f5');
      bx(tg, (a[0] + b[0]) * .5, .54, (a[1] + b[1]) * .5, Math.abs(b[0] - a[0]) > .1 ? .36 : .07, .08, Math.abs(b[1] - a[1]) > .1 ? .36 : .07, '#d4342d');
    }
    lampSpots.push([tx, tz, 1, 1, 0]);
    addCol(tx - .95, tz - .95, tx + .95, tz + .95, 12.5);
  }

  // --- 2) Columnas curvas metálicas grises/celestes del empalme (con cable aéreo) ---
  {
    const addCurvedCol = (cx, cz, aimX, aimZ) => {
      const ang = Math.atan2(aimZ, aimX), ry = -ang;
      const dx = Math.cos(ang), dz = Math.sin(ang);
      const cg = group(cx, cz, ry);
      // Mástil metálico celeste-gris (base pintada celeste claro como en Street View)
      cylIn(cg, 0, 1.1, 0, .09, 2.4, '#8db0c4');
      cylIn(cg, 0, 5.05, 0, .072, 5.5, '#b2bcc4');
      // Codo curvo + brazo inclinado hacia la calzada (+X local)
      poleIn(cg, [0, 7.75, 0], [.22, 8.20, 0], .055, '#b2bcc4');
      poleIn(cg, [.22, 8.20, 0], [.62, 8.50, 0], .050, '#b2bcc4');
      poleIn(cg, [.62, 8.50, 0], [2.45, 9.20, 0], .042, '#b2bcc4');
      // Luminaria LED en la punta
      const lx = cx + dx * 2.45, lz = cz + dz * 2.45, d = ruralReliefY(cx, cz) - ruralReliefY(lx, lz);
      trims.add(lx, 9.22 + d, lz, .78, .08, .26, ry, '#565d66');
      ledHeads.add(lx, 9.16 + d, lz, .66, .05, .20, ry, '#f0f8ff');
      lampSpots.push([lx, lz, 0, dx, dz]);
      addCol(cx - .18, cz - .18, cx + .18, cz + .18, 8.0);
      return [cx, ruralReliefY(cx, cz) + 7.15, cz];
    };
    const wireChain = pts => {
      const wg = group(0, 0, 0);
      wg.userData.noRelief = true;
      for (let i = 1; i < pts.length; i++){
        const a = pts[i - 1], b = pts[i];
        const mid = [(a[0] + b[0]) * .5, Math.min(a[1], b[1]) - .42, (a[2] + b[2]) * .5];
        poleIn(wg, a, mid, .022, '#22262a');
        poleIn(wg, mid, b, .022, '#22262a');
      }
    };
    // Tramo SE (alrededor de ACC_RAMP_S entre el pórtico y la Ruta 18)
    wireChain([
      addCurvedCol(56.0, -2656.0, -1, 0),
      addCurvedCol(66.0, -2670.0, -.3, -1),
      addCurvedCol(79.0, -2673.0, -.6, -.8),
    ]);
    // Tramo NO (alrededor de ACC_RAMP_N)
    wireChain([
      addCurvedCol(42.0, -2673.0, 1, -.1),
      addCurvedCol(39.0, -2704.0, 1, -.2),
      addCurvedCol(28.0, -2731.0, .8, -.6),
    ]);
    // Tramo NE sobre el lado opuesto de la Ruta 18 frente al empalme
    const p13 = R18_PTS[13], p14 = R18_PTS[14];
    const rdx = p14[0] - p13[0], rdz = p14[1] - p13[1], rL = Math.hypot(rdx, rdz) || 1;
    const rtx = rdx / rL, rtz = rdz / rL, rnx = -rtz, rnz = rtx; // rtx,rtz = NO; rnx,rnz = NE
    const neChain = [];
    for (const dNW of [-18, 16, 50, 84]){
      const bx0 = p14[0] + rtx * dNW + rnx * 6.8, bz0 = p14[1] + rtz * dNW + rnz * 6.8;
      neChain.push(addCurvedCol(bx0, bz0, -rnx, -rnz));
    }
    wireChain(neChain);

    // Carteles viales del empalme ("CONTRAMANO" y "CEDA EL PASO")
    const addContramano = (sx, sz, srot) => {
      const sg = group(sx, sz, srot);
      poleIn(sg, [0, -.05, 0], [0, 2.05, 0], .038, '#959ca3');
      bx(sg, 0, 1.48, -.02, .68, .82, .035, '#adb4ba');
      const c = document.createElement('canvas'); c.width = 256; c.height = 300;
      const x = c.getContext('2d');
      x.fillStyle = '#f2f3f0'; x.fillRect(0, 0, 256, 300);
      x.strokeStyle = '#333'; x.lineWidth = 6; x.strokeRect(8, 8, 240, 284);
      x.fillStyle = '#d42620'; x.beginPath(); x.arc(128, 122, 84, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ffffff'; x.fillRect(62, 104, 132, 36);
      x.fillStyle = '#181818'; x.font = 'bold 34px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('CONTRAMANO', 128, 254);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(.66, .80), lam({ map: tex }));
      f.position.set(0, 1.89, .02); sg.add(f);
    };
    addContramano(74.5, -2674.5, Math.atan2(rnx, rnz));
    addContramano(52.5, -2696.0, 0);
    // Ceda el paso en la curva SE
    {
      const sg = group(69.5, -2672.5, Math.atan2(-1, -.5));
      poleIn(sg, [0, -.05, 0], [0, 2.15, 0], .035, '#959ca3');
      const sh = new THREE.Shape();
      sh.moveTo(0, -.38); sh.lineTo(.42, .34); sh.lineTo(-.42, .34); sh.closePath();
      const tri = new THREE.Mesh(new THREE.ShapeGeometry(sh), lam({ color: '#d42620', side: THREE.DoubleSide }));
      tri.position.set(0, 1.98, .02); sg.add(tri);
      const sh2 = new THREE.Shape();
      sh2.moveTo(0, -.23); sh2.lineTo(.26, .22); sh2.lineTo(-.26, .22); sh2.closePath();
      const tri2 = new THREE.Mesh(new THREE.ShapeGeometry(sh2), lam({ color: '#f4f4f0', side: THREE.DoubleSide }));
      tri2.position.set(0, 1.98, .028); sg.add(tri2);
    }

    // --- 3) Parada de colectivos (garita blanca de hormigón con paredes caladas, lado NE de Ruta 18, sv_ent5) ---
    {
      const dSE = 30;
      const rx0 = p14[0] - rtx * dSE, rz0 = p14[1] - rtz * dSE;
      const bsx = rx0 + rnx * 6.4, bsz = rz0 + rnz * 6.4;
      // +Z local mira al SO (-rnx, -rnz) hacia la Ruta 18; -X local mira al NO (hacia el empalme)
      const bsRot = Math.atan2(-rnx, -rnz);
      const bg = group(bsx, bsz, bsRot);
      // Dársena de ripio/asfalto frente a la garita conectada a la Ruta 18
      const padPts = [
        [rx0 - rtx * 4.2 + rnx * 3.5, rz0 - rtz * 4.2 + rnz * 3.5],
        [rx0 + rtx * 4.2 + rnx * 3.5, rz0 + rtz * 4.2 + rnz * 3.5],
        [rx0 + rtx * 3.2 + rnx * 7.8, rz0 + rtz * 3.2 + rnz * 7.8],
        [rx0 - rtx * 3.2 + rnx * 7.8, rz0 - rtz * 3.2 + rnz * 7.8],
      ];
      roadLayer.addPoly(padPts, 14, '#7d7a74');
      // Base de hormigón
      bx(bg, 0, -.06, 0, 3.55, .18, 1.95, '#b6b8b3');
      // Pared trasera blanca + banco interno de hormigón + leves manchas/grafitis
      bx(bg, 0, .12, -.84, 3.44, 2.18, .16, '#eceee9');
      bx(bg, 0, .12, -.52, 3.16, .38, .44, '#d3d5cf');
      bx(bg, 0, .48, -.50, 3.20, .06, .48, '#dfe1dc');
      bx(bg, -.45, 1.25, -.755, 1.15, .55, .01, '#cfd2cc');
      bx(bg,  .65, .85, -.755, .95, .38, .01, '#c6c9c2');
      // Paredes laterales blancas: zócalo sólido abajo (0.12..1.14) + bloques calados (grilla 4x3) arriba + dintel
      for (const sx of [-1.64, 1.64]){
        bx(bg, sx, .12, .02, .16, 1.02, 1.84, '#eceee9');
        bx(bg, sx, 2.02, .02, .16, .28, 1.84, '#eceee9');
        bx(bg, sx, 1.14, .86, .16, .88, .16, '#eceee9');
        bx(bg, sx, 1.14, -.82, .16, .88, .16, '#eceee9');
        for (const mz of [-.42, 0, .42]) bx(bg, sx, 1.14, mz, .14, .88, .08, '#e4e6e0');
        for (const my of [1.41, 1.71]) bx(bg, sx, my, .02, .14, .08, 1.68, '#e4e6e0');
      }
      // Techo metálico/hormigón levemente inclinado hacia atrás con voladizo
      const roof = new THREE.Mesh(new THREE.BoxGeometry(3.82, .10, 2.28), lam({ color: '#cfd4d8' }));
      roof.position.set(0, 2.34, .06);
      roof.rotation.x = -.05;
      bg.add(roof);
      bx(bg, 0, 2.24, .96, 3.56, .12, .08, '#e5e7e2');
      // Cartel rojo/blanco en la cenefa lateral izquierda (cara -X mirando al tráfico que llega desde el NO, sv_ent5)
      {
        const c = document.createElement('canvas'); c.width = 256; c.height = 80;
        const x = c.getContext('2d');
        x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 256, 80);
        x.strokeStyle = '#d03028'; x.lineWidth = 4; x.strokeRect(3, 3, 250, 74);
        x.fillStyle = '#d03028'; x.font = 'bold 20px Arial'; x.textAlign = 'center';
        x.fillText('COMUNA DE PEYRANO', 128, 30);
        x.font = 'bold 26px Arial';
        x.fillText('03460-470400', 128, 62);
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.78, .30), lam({ map: tex }));
        sm.position.set(-1.73, 2.15, .02);
        sm.rotation.y = -Math.PI / 2;
        bg.add(sm);
      }
      // Colisiones de la pared trasera y laterales
      addColOBB(bsx, bsz, 1.78, .96, bsRot, 2.4);
      mapLabels.push([bsx, bsz, 'Parada Ruta 18']);
    }
  }

  mapRoads.push({ pts: R18_PTS, w: 9, col: '#8a8a8a', y: .11 });
  mapLabels.push([68.4, -2710, 'Ruta 18']);
}

// Casa grande de ladrillo de la esquina Av. Centenario e Iriondo, lado oeste (enfrente de la Shell, a la derecha apenas termina el acceso)
// (fotos de Street View del usuario; medidas de las huellas de edificios):
//  · sobre la avenida, de la esquina hacia el sur: cuerpo principal de dos plantas con planta baja elevada, escalera al frente, garaje en el
//    semisótano, losas con borde blanco, balcón corrido arriba y aire acondicionado · cuerpo bajo con techo de tejas coloradas y chimenea ·
//    cuerpo de dos plantas con techo de tejas, portón de garaje de madera de dos hojas, entrada metida y repisa con la vasija de barro
//  · sobre Iriondo: semisótano con ventanas bajas de madera y ojo de buey, persianas de madera, losa volada con columna redonda,

// Carteles nomencladores en las esquinas del centro
{
  const texCache = {};
  const bladeMat = name => texCache[name] || (texCache[name] = new THREE.MeshLambertMaterial({ map: textTex(name, 320, 64, '#1d4f91', '#ffffff') }));
  const bladeGeo = new THREE.PlaneGeometry(1.5, .3);
  const halfW = (axis, v) => { const s = segs.find(s => s.axis === axis && s.v === v && s.reg === 'NE'); return s ? ST[s.type].w / 2 : 4.5; };
  for (let i = 2; i <= 9; i++) for (let j = 1; j <= 8; j++){
    const a = i * G, b = j * G; if (!region(a, b, 16)) continue;
    const x = (a - CA) * S + halfW('A', a) + 2.4, z = (b - CB) * S + halfW('B', b) + 2.4;
    if (overlap(x - .4, z - .4, x + .4, z + .4)) continue;
    poles.add(x, 0, z, .09, 3.1, .09, 0, '#2d3a4a');
    for (const s of [1, -1]){
      const ma = new THREE.Mesh(bladeGeo, bladeMat(nameA(i, 'NE'))); ma.position.set(x + s * .02, 2.75, z); ma.rotation.y = s > 0 ? Math.PI/2 : -Math.PI/2; scene.add(ma);
      const mb = new THREE.Mesh(bladeGeo, bladeMat(nameB(j, 'NE'))); mb.position.set(x, 3.08, z + s * .02); mb.rotation.y = s > 0 ? 0 : Math.PI; scene.add(mb);
    }
    addCol(x - .15, z - .15, x + .15, z + .15);
  }
}

/* ---------- Edificios e instituciones reales ---------- */
// Construye un edificio en su coordenada GPS real, con el frente hacia la calle más cercana

  Object.assign(ctx, { xs, zs, ruralTreeSpots, ruralHouse, railPts, classify, segs, pushSeg, streetReg, lineSegs, gridNodes, snapG, getNode, lampSpots, streetTreeSpots, swWidthOf, drawSeg, ACC_PORTAL });
}
