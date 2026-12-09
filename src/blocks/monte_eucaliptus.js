// Monte de Eucaliptus de Peyrano (datos reales de OpenStreetMap + foto satelital):
// · Continuación de Chacabuco (de tierra) hasta el Monte y el Arroyo del Medio
// · Caminos internos reales del Monte (ways 1020309802-1020309806) y continuación de Av. 9 de Julio con puente sobre el arroyo
// · Arroyo del Medio (límite Santa Fe / Buenos Aires) con barrancas/playita arenosa
// · Alambrado rural perimetral en todo el contorno del Monte excepto el lado del Arroyo (con tranqueras/pasos en los caminos)
// · Bosque de eucaliptus altos con densidad variable, claros centrales, bosquecitos aislados, árboles caídos y tocones
// · Sotobosque cerrado (matorrales, renovales y helechos: world/maleza.js) y Sendero del Arroyo (blocks/monte_sendero.js)
import { createMaleza } from '../world/maleza.js';
import { TRAIL } from '../world/sendero.js';
import { ruralReliefY } from '../world/terrain.js';
import { buildMonteSendero } from './monte_sendero.js';
export function buildMonteEucaliptus(ctx) {
  const {
    group, bx, flat, fillPoly, roadLayer, distToPolyline, inPoly, bboxOf,
    addEucalyptus, addBush, addCol, addColOBB, signIn,
    trunks, crowns, poles, trims, eucLogs, tallGrass, cacti, tunaCacti,
    mapRoads, mapLabels, mapRects, ruralExcl,
    MONTE_POLY, CHACABUCO_EXT, ARROYO_PTS, ST, inRiver = () => false,
  } = ctx;

  // Trazas de los caminos internos (datos reales de OSM con el andar torcido de una huella): salen de world/sendero.js
  const PATH_CROSS = TRAIL.cross.map, PATH_SPINE = TRAIL.spine.map, PATH_EAST = TRAIL.east.map, PATH_NW = TRAIL.nw.map, PATH_NE = TRAIL.ne.map;
  // distancia a un camino: en las huellas se busca en su grilla (99 si está a más de ~12 m), mucho más rápido que recorrer todos los puntos
  const trailOf = new Map(Object.values(TRAIL).map(t => [t.map, t]));
  const roadDist = (x, z, pts) => { const t = trailOf.get(pts); if (!t) return distToPolyline(x, z, pts); const q = t.at(x, z); return q ? q.d : 99; };
  const SENDERO = TRAIL.arroyo.P, SENDERO_HW = TRAIL.arroyo.HW, senderoAt = TRAIL.arroyo.at;

  // Excluir árboles rurales genéricos de todo el sector del Monte y el Arroyo
  ruralExcl.push([830, 560, 1600, 1430]);

  // RNG determinista propio (todos los jugadores en multijugador ven exactamente los mismos árboles/troncos)
  let seed = 0x51a7e9c3;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = (a, b) => a + rng() * (b - a);
  const pk = arr => arr[Math.floor(rng() * arr.length)];

  // ---- 1) Caminos reales de tierra (OpenStreetMap) con prioridades distintas para cero z-fighting ----
  const AV9_SUR     = [[487.5,634.0],[491.9,640.5],[495.3,781.7],[498.0,795.5],[511.0,820.6],[732.5,1212.5],[764.0,1267.5],[772.0,1289.1],[777.9,1312.4],[835.0,1485.0]];

  // (los caminos de adentro del Monte los dibuja blocks/monte_sendero.js: huella con pozos, raíces y ramas)
  const drawDirt = (pts, w, prio) => {
    roadLayer.addRibbon(pts, w, prio, ST.dirt.c, 0, true, true);
    mapRoads.push({ pts, w, col: ST.dirt.map, y: ST.dirt.y });
  };
  drawDirt(CHACABUCO_EXT, 7.6, 26);   // Chacabuco de tierra desde 9 de Julio hasta el Monte y más allá
  drawDirt(AV9_SUR, 7.2, 25);         // Av. 9 de Julio sur hacia el puente del Arroyo del Medio

  const ALL_ROADS = [
    [CHACABUCO_EXT, 7.2], [PATH_CROSS, 6.0], [PATH_SPINE, 5.8],
    [PATH_EAST, 5.2], [PATH_NW, 4.8], [PATH_NE, 4.8], [AV9_SUR, 6.8],
    [TRAIL.arroyo.map, 4.2],
  ];

  // ---- 2) Arroyo del Medio (cauce de agua + barrancas + playita arenosa + puente) ----
  // Todas las capas quedan claramente separadas y por debajo de ROAD_Y (+0.015) para evitar cualquier z-fighting
  // (el cauce, las barrancas y el agua ahora se arman en world/arroyo.js: acá queda solo el minimapa y la playita)
  mapRoads.push({ pts: ARROYO_PTS, w: 18, col: '#4f7f99', y: .06 });
  mapLabels.push([1068, 1244, 'Playita del Arroyo']);

  // playita / barranca arenosa clara junto a la bajada del camino al arroyo (se ve en las fotos satelitales)
  fillPoly([[881,1273],[1030,1284],[1048,1245],[1076,1234],[1108,1258],[1080,1252],[1058,1254],[1052,1284],[1025,1306],[888,1288]], -.016, '#b9aa8c');

  // puente de hormigón de Av. 9 de Julio sobre el Arroyo del Medio (OSM way 580225839)
  {
    const x0 = 772.0, z0 = 1289.1, x1 = 777.9, z1 = 1312.4;
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx);
    const bg = group((x0 + x1) / 2, (z0 + z1) / 2, ang);
    bx(bg, 0, .02, 0, l + 2, .22, 8.2, '#b4afa4');
    for (const sz of [-3.9, 3.9]) {
      bx(bg, 0, .24, sz, l + 2, .85, .28, '#9a968d');
      for (let x = -l / 2; x <= l / 2; x += 3.2) bx(bg, x, .24, sz, .32, .95, .36, '#848078');
    }
  }

  // ---- 3) Suelo del Monte + claros soleados (6 cm debajo de ROAD_Y = 0.015 → cero z-fighting) ----
  fillPoly(MONTE_POLY, -.062, '#465d32');            // suelo sombreado del monte de eucaliptus
  const CLARO_MAIN = [[1072,866],[1225,845],[1338,935],[1320,1035],[1185,1085],[1076,1055]];
  const CLARO_NW   = [[998,770],[1054,790],[1054,855],[985,830]];
  fillPoly(CLARO_MAIN, -.045, '#6e8c44');            // claro de pasto central-este visible en el satélite
  fillPoly(CLARO_NW, -.045, '#6a8842');              // claro menor al NO del cruce

  // pintar la silueta real del Monte (y sus claros) en el mapa/minimapa
  const [mx0, mz0, mx1, mz1] = bboxOf(MONTE_POLY);
  const MCELL = 22;
  for (let x = mx0; x < mx1; x += MCELL) {
    for (let z = mz0; z < mz1; z += MCELL) {
      const cx = x + MCELL / 2, cz = z + MCELL / 2;
      if (!inPoly(cx, cz, MONTE_POLY)) continue;
      const inClaro = inPoly(cx, cz, CLARO_MAIN) || inPoly(cx, cz, CLARO_NW);
      mapRects.push([x, z, x + MCELL + .5, z + MCELL + .5, inClaro ? '#587b38' : '#264a24']);
    }
  }
  mapLabels.push([1065, 860, 'Monte de Eucaliptus']);

  // ---- 4) Alambrado rural en todo el perímetro del Monte EXCEPTO el lado del Arroyo ----
  // Bordes 8..23 son la ribera del Arroyo del Medio (quedan abiertos); bordes 24, 25 y 0..7 llevan alambrado.
  const FENCE_EDGES = [24, 25, 0, 1, 2, 3, 4, 5, 6, 7];
  const nearRoadForFence = (x, z) => {
    for (const [pts, minD] of ALL_ROADS) {
      if (roadDist(x, z, pts) < Math.max(4.6, minD - 0.6)) return true;
    }
    return false;
  };
  const WIRE_YS = [.30, .58, .86, 1.14];
  const POST_COLS = ['#664f3a', '#5c4633', '#715943', '#614c39'];
  const buildFenceSpan = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    if (len < 1.2) return;
    const ry = Math.atan2(-dz, dx);
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    // postes principales de madera (extremos reforzados + cada ~6.2 m) y varillas intermedias cada ~3.1 m (optimizado)
    const nPosts = Math.max(1, Math.round(len / 6.2));
    for (let k = 0; k <= nPosts; k++) {
      const t = k / nPosts;
      const px = x0 + dx * t, pz = z0 + dz * t;
      const end = k === 0 || k === nPosts;
      poles.add(px, 0, pz, end ? .20 : .15, end ? 1.48 : 1.36, end ? .20 : .15, 0, pk(POST_COLS));
    }
    const nVar = Math.max(2, Math.round(len / 3.1));
    for (let k = 1; k < nVar; k++) {
      const t = k / nVar;
      if (Math.abs(t * nPosts - Math.round(t * nPosts)) < .18) continue;
      poles.add(x0 + dx * t, .08, z0 + dz * t, .065, 1.18, .065, 0, '#7c654d');
    }
    // 4 hilos de alambre galvanizado divididos en tramos de <= 14 m siguiendo la pendiente del terreno
    const nW = Math.max(1, Math.ceil(len / 14)), wStep = len / nW;
    for (let k = 0; k < nW; k++) {
      const t0 = k / nW, t1 = (k + 1) / nW, tm = (t0 + t1) / 2;
      const wx0 = x0 + dx * t0, wz0 = z0 + dz * t0, wx1 = x0 + dx * t1, wz1 = z0 + dz * t1;
      const wmx = x0 + dx * tm, wmz = z0 + dz * tm;
      const rz = Math.atan2(ruralReliefY(wx1, wz1) - ruralReliefY(wx0, wz0), wStep);
      for (const wy of WIRE_YS) trims.add(wmx, wy, wmz, wStep + .04, .024, .024, ry, '#a5aeb5', 0, rz);
    }
    // colisión orientada fina a lo largo del tramo (sin paredes invisibles en diagonal)
    addColOBB(mx, mz, len / 2, .14, ry, 1.45);
  };
  for (const idx of FENCE_EDGES) {
    const [ax, az] = MONTE_POLY[idx];
    const [bx2, bz2] = MONTE_POLY[(idx + 1) % MONTE_POLY.length];
    const edgeLen = Math.hypot(bx2 - ax, bz2 - az);
    const steps = Math.max(4, Math.ceil(edgeLen / 2.0));
    let spanStart = null;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = ax + (bx2 - ax) * t, pz = az + (bz2 - az) * t;
      const blocked = nearRoadForFence(px, pz);
      if (!blocked && !spanStart) spanStart = [px, pz];
      else if (blocked && spanStart) {
        buildFenceSpan(spanStart[0], spanStart[1], px, pz);
        spanStart = null;
      }
    }
    if (spanStart) buildFenceSpan(spanStart[0], spanStart[1], bx2, bz2);
  }

  // ---- 5) Densidad variable de eucaliptus (NO uniforme: claros, bosquecitos y franjas densas) ----
  const CLUMPS = [
    [1145, 915, 22], [1228, 955, 26], [1165, 1015, 24],
    [1265, 895, 20], [1110, 968, 18], [1280, 995, 22],
  ];

  const densityAt = (x, z) => {
    const wave = .5 + .5 * Math.sin(x * .023 + z * .017) * Math.cos(x * .014 - z * .027);
    if (inPoly(x, z, CLARO_MAIN)) {
      for (const [cx, cz, cr] of CLUMPS) {
        if (Math.hypot(x - cx, z - cz) < cr) return .78;
      }
      return .14 + wave * .10;
    }
    if (inPoly(x, z, CLARO_NW)) return .30 + wave * .14;
    if (z < 710) return .86 + wave * .10;
    return .95 + wave * .05;   // bosque cerrado: desde arriba casi no se ve el piso
  };

  const nearAnyRoad = (x, z, extra = 0) => {
    for (const [pts, minD] of ALL_ROADS) {
      if (roadDist(x, z, pts) < minD + extra) return true;
    }
    return false;
  };

  // Helpers para tocones (árboles cortados/quebrados) y eucaliptos caídos
  const BARK_COLS = ['#9f9684', '#8f8676', '#aba08e', '#7d7567'];
  const addStump = (x, z, rad = r(.32, .52), h = r(.45, 1.05), jagged = rng() < .45) => {
    const ry = r(0, Math.PI * 2);
    trunks.add(x, 0, z, rad * 1.75, h, rad * 1.75, ry, pk(BARK_COLS));
    // cara superior de madera cortada más clara
    poles.add(x, h - .02, z, rad * 1.42, .05, rad * 1.42, ry, '#cab28c');
    if (jagged) {
      // astilla quebrada que sobresale en el tocón tumbado por tormenta
      trims.add(x + Math.cos(ry) * rad * .35, h - .08, z - Math.sin(ry) * rad * .35, rad * .35, r(.35, .75), rad * .28, ry + .3, '#b89f78');
    }
    addCol(x - rad, z - rad, x + rad, z + rad, h + .3);
  };

  const addFallenEuc = (x, z, ang = r(0, Math.PI * 2), len = r(9, 15.5), withStump = true) => {
    const dx = Math.cos(ang), dz = -Math.sin(ang);
    const cx = x + dx * (len * .5 + 1.2), cz = z + dz * (len * .5 + 1.2);
    const tipX = x + dx * (len + 1.2), tipZ = z + dz * (len + 1.2);
    // asegurarse de que ni el tronco ni su punta invadan ningún camino ni salgan al arroyo
    if (!inPoly(cx, cz, MONTE_POLY) || !inPoly(tipX, tipZ, MONTE_POLY)) return false;
    if (nearAnyRoad(x, z, .8) || nearAnyRoad(cx, cz, 1.2) || nearAnyRoad(tipX, tipZ, .8)) return false;
    if (distToPolyline(cx, cz, ARROYO_PTS) < 16 || distToPolyline(tipX, tipZ, ARROYO_PTS) < 15 || inRiver(x, z, 2) || inRiver(cx, cz, 2) || inRiver(tipX, tipZ, 2)) return false;
    const sc = len / 10;
    if (withStump) addStump(x, z, .36 * sc, r(.55, 1.15), true);
    eucLogs.add(cx, 0, cz, sc, sc, sc, ang, pk(BARK_COLS));
    // en ~45% de los árboles caídos, restos de copa seca/oliva apoyados cerca de la punta
    if (rng() < .45) {
      const fCol = pk(['#5e5a3a', '#4a5535', '#6b5e3e', '#3e4c2e']);
      for (let k = 0; k < 3; k++) {
        const fx = tipX - dx * r(.5, 3.2) + r(-1.2, 1.2);
        const fz = tipZ - dz * r(.5, 3.2) + r(-1.2, 1.2);
        crowns.add(fx, r(.55, 1.15), fz, r(1.1, 1.8), r(.75, 1.25), r(1.1, 1.8), r(0, 6), fCol);
      }
    }
    addColOBB(cx, cz, len * .48, .36 * sc, ang, .75);
    return true;
  };

  // Muestreo en grilla cerrada (~3500 eucaliptus low-poly + árboles caídos + tocones + pastos altos + cactus)
  const GRASS_COLS = ['#6b863c', '#7c9345', '#8d994c', '#a19d55', '#5a7533', '#738c40'];
  const CACTUS_COLS = ['#3f6c35', '#4b7a3d', '#37612f', '#528043'];
  const addGrassPatch = (cx, cz, count = 4, spread = 2.6, tall = 1) => {
    for (let k = 0; k < count; k++) {
      const gx = cx + r(-spread, spread), gz = cz + r(-spread, spread);
      if (nearAnyRoad(gx, gz, -.8) || inRiver(gx, gz, .3)) continue;
      const w = r(.9, 1.55), h = r(.75, 1.55) * tall;
      tallGrass.add(gx, 0, gz, w, h, w, r(0, Math.PI * 2), pk(GRASS_COLS));
    }
  };
  const addCactus = (x, z, columnar = rng() < .52) => {
    if (nearAnyRoad(x, z, .4) || inRiver(x, z, .8)) return;
    if (columnar) {
      const h = r(1.35, 2.75), w = r(.9, 1.25);
      cacti.add(x, 0, z, w, h, w, r(0, Math.PI * 2), pk(CACTUS_COLS));
      addCol(x - .32 * w, z - .32 * w, x + .32 * w, z + .32 * w, h);
    } else {
      const s = r(.95, 1.65);
      tunaCacti.add(x, 0, z, s, s * r(.85, 1.15), s, r(0, Math.PI * 2), pk(CACTUS_COLS));
      addCol(x - .42 * s, z - .42 * s, x + .42 * s, z + .42 * s, 1.1 * s);
    }
  };

  // claros sobre los caminos: el del medio (avenida central) casi sin árboles a los costados; los otros, a ratos abiertos y a ratos tapados por las copas
  const pathClear = (x, z) => {
    const ds = distToPolyline(x, z, PATH_SPINE);
    if (ds < 11 || (ds < 24 && rng() < .55)) return true;
    if (roadDist(x, z, PATH_CROSS) < 9.5) return true;
    const open = .5 + .5 * Math.sin(x * .045 + z * .031);
    for (const pts of [PATH_EAST, PATH_NW, PATH_NE]) if (roadDist(x, z, pts) < 5.5 + open * 6) return true;
    return false;
  };
  const STEP = 11.4;   // grilla optimizada (~2000 eucaliptus con copas amplias: mismo techo cerrado con casi la mitad de instancias y colisiones)
  let fallenCount = 0, stumpCount = 0;
  for (let gx = mx0 + 4; gx < mx1 - 4; gx += STEP) {
    for (let gz = mz0 + 4; gz < mz1 - 4; gz += STEP) {
      const x = gx + r(-4.1, 4.1), z = gz + r(-4.1, 4.1);
      if (!inPoly(x, z, MONTE_POLY)) continue;
      if (nearAnyRoad(x, z) || pathClear(x, z)) continue;
      if (distToPolyline(x, z, ARROYO_PTS) < 15 || inRiver(x, z, 2.5)) continue;

      const dens = densityAt(x, z);
      if (rng() > dens) {
        // en claros soleados y bordes: pastos altos, cactus (cardones y tunas), tocones y arbustos
        const roll = rng();
        if (roll < .5 && dens > .8) continue;   // en el bosque cerrado los huecos quedan vacíos (no se llena de pastos)
        if (roll < .06 && stumpCount < 34) { addStump(x, z); addGrassPatch(x, z, 2, 1.8, .9); stumpCount++; }
        else if (roll < .09 && fallenCount < 28) { if (addFallenEuc(x, z)) fallenCount++; }
        else if (roll < .26) { addCactus(x, z); addGrassPatch(x, z, 2, 1.6, .85); }
        else if (roll < .68) addGrassPatch(x, z, Math.floor(r(2, 5)), 3.2, 1.15);
        else if (roll < .82) addBush(x, z, r(.9, 1.45));
        continue;
      }

      const fallRoll = rng();
      if (fallRoll < .026 && fallenCount < 28) {
        if (addFallenEuc(x, z)) { addGrassPatch(x, z, 2, 2.2, 1.0); fallenCount++; continue; }
      } else if (fallRoll < .046 && stumpCount < 34) {
        addStump(x, z); addGrassPatch(x, z, 2, 1.6, .9); stumpCount++; continue;
      }

      const scale = dens > .7 ? r(1.02, 1.32) : r(.80, 1.08);
      addEucalyptus(x, z, scale, 0, rng);
      if (rng() < .18) addGrassPatch(x, z, 2, 2.4, .95);
      if (dens < .65 && rng() < .09) addCactus(x + r(-3.5, 3.5), z + r(-3.5, 3.5));
    }
  }

  // Pajonal alto y cactus silvestres a lo largo de la barranca/orilla del Arroyo y costados del camino principal
  for (let i = 0; i < ARROYO_PTS.length - 1; i++) {
    const [ax, az] = ARROYO_PTS[i];
    if (ax < 860 || ax > 1540) continue;
    addGrassPatch(ax + r(-6, 6), az - r(12, 20), 4, 3.4, 1.35);
    if (rng() < .42) addCactus(ax + r(-7, 7), az - r(13, 22), rng() < .45);
  }
  for (const pts of [PATH_CROSS, PATH_SPINE, PATH_NW]) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1], l = Math.hypot(bx2 - ax, bz2 - az);
      const nx = -(bz2 - az) / (l || 1), nz = (bx2 - ax) / (l || 1);
      if (i % 5) continue;
      for (let t = l / 2; t < l; t += l) {
        const s = rng() < .5 ? 1 : -1;
        const px = ax + (bx2 - ax) * (t / l) + nx * s * r(3.6, 5.2);
        const pz = az + (bz2 - az) * (t / l) + nz * s * r(3.6, 5.2);
        if (!inPoly(px, pz, MONTE_POLY)) continue;
        addGrassPatch(px, pz, 3, 1.8, 1.05);
        if (rng() < .22) addCactus(px + nx * s * 1.4, pz + nz * s * 1.4);
      }
    }
  }

  // ---- 6) Detalles del Monte: cartel de entrada, mesas rústicas y algunos caídos visibles cerca del claro ----
  {
    const sg = group(1015.5, 611.5, .52);
    for (const sx of [-1.45, 1.45]) bx(sg, sx, 0, 0, .14, 2.5, .14, '#5c3b22');
    bx(sg, 0, 1.75, 0, 3.3, .75, .10, '#4d321d');
    signIn(sg, 'MONTE DE EUCALIPTUS', 0, 2.12, .06, 3.1, .60, '#4d321d', '#f2e8cf', 0);
    signIn(sg, 'MONTE DE EUCALIPTUS', 0, 2.12, -.06, 3.1, .60, '#4d321d', '#f2e8cf', Math.PI);
    addCol(1014.0, 610.5, 1017.0, 612.5);
  }

  // Mesas y bancos rústicos de madera en el claro soleado cerca del cruce
  for (const [tx, tz, ang] of [[1118, 932, .35], [1134, 956, -.2], [1096, 995, .6]]) {
    const mg = group(tx, tz, ang);
    bx(mg, 0, .74, 0, 2.1, .08, .95, '#7a5233');
    for (const sx of [-.75, .75]) bx(mg, sx, 0, 0, .12, .74, .82, '#5c3c24');
    for (const sz of [-.88, .88]) {
      bx(mg, 0, .44, sz, 2.1, .07, .32, '#7a5233');
      for (const sx of [-.75, .75]) bx(mg, sx, 0, sz, .10, .44, .10, '#5c3c24');
    }
    addCol(tx - 1.2, tz - 1.2, tx + 1.2, tz + 1.2);
  }

  // Un par de eucaliptos caídos y tocones bien visibles al costado del claro y cerca de la playita
  addFallenEuc(1086, 886, .35, 11.5, true);
  addFallenEuc(1188, 1044, 1.15, 13.0, true);
  addFallenEuc(1038, 1214, -.45, 12.2, true);
  addStump(1082, 912, .46, .72, false);
  addStump(1152, 976, .42, .65, true);

  // Arbolitos / sauces bajos aislados a lo largo de la orilla opuesta del Arroyo del Medio
  for (let i = 4; i < ARROYO_PTS.length - 4; i += 4) {
    const [ax, az] = ARROYO_PTS[i];
    if (ax < 700 || ax > 1600) continue;
    const bxx = ax + r(-10, 10), bzz = az + r(16, 26), bs = r(1.3, 2.2);
    if (!inRiver(bxx, bzz, 1)) addBush(bxx, bzz, bs);
  }

  // ---- 7) Sendero del Arroyo: huella de tierra abandonada de punta a punta del Monte, al borde de la barranca ----
  buildMonteSendero(ctx, rng);

  // ---- 8) Maleza cerrada: tapa la vista desde adentro (nunca se ve dónde termina el Monte) ----
  // Por cada celda de 5 m se sortean matorrales altos, renovales y helechos; más cerrado en el borde con el campo, ralo en los claros
  const mal = createMaleza(ctx);
  const MAT_COLS = ['#4a6a32', '#57773a', '#3f5d2c', '#64803f', '#506b30', '#6f7f42', '#466437'];
  const REN_COLS = ['#6d8a62', '#5c7a52', '#7a946a', '#54704a', '#68845a'];
  const HEL_COLS = ['#5f8238', '#6f9142', '#4f7230', '#82984c', '#5a7a3a', '#94934f'];
  const FIELD_EDGE = [...MONTE_POLY.slice(24), ...MONTE_POLY.slice(0, 9)];   // borde que da al campo (sin la ribera)
  const KEEP = [[1015.5, 611.5, 4.5], [1118, 932, 3.4], [1134, 956, 3.4], [1096, 995, 3.4]];   // cartel y mesas
  const roadGap = (x, z) => { let b = 99; for (const [pts, minD] of ALL_ROADS) b = Math.min(b, roadDist(x, z, pts) - minD * .5); return b; };   // distancia al borde del camino más cercano
  const CE = 5;
  for (let gx = mx0; gx < mx1 + 5; gx += CE) for (let gz = mz0; gz < mz1 + 16; gz += CE) {
    const cx = gx + CE / 2, cz = gz + CE / 2;
    const sq = senderoAt(cx, cz), strip = sq && cx > 886 && sq.d < 13;
    if (!inPoly(cx, cz, MONTE_POLY) && !strip) continue;
    const gap = roadGap(cx, cz), edge = distToPolyline(cx, cz, FIELD_EDGE), spine = distToPolyline(cx, cz, PATH_SPINE);
    const claro = inPoly(cx, cz, CLARO_MAIN) ? (CLUMPS.some(([a, b, c]) => Math.hypot(cx - a, cz - b) < c) ? .6 : .08) : inPoly(cx, cz, CLARO_NW) ? .25 : 1;
    const ola = .72 + .42 * Math.sin(cx * .071 + 1.3 * Math.sin(cz * .043)) * Math.cos(cz * .063 - cx * .021);   // manchones más y menos cerrados (quedan pasadizos)
    let dens = claro * ola * (edge < 24 ? 1.9 : 1) * (spine < 10 ? .45 : 1);
    const drop = (inst, n, minGap, fn) => {
      for (let k = Math.floor(n + rng()); k > 0; k--) {
        const x = gx + r(0, CE), z = gz + r(0, CE);
        if (gap < 9 && roadGap(x, z) < minGap) continue;
        if (inRiver(x, z, .5) || KEEP.some(([a, b, c]) => Math.hypot(x - a, z - b) < c)) continue;
        const q = strip ? senderoAt(x, z) : null;
        if (q && q.u > 0 && q.d < 14 && inst !== mal.helecho && rng() < .85) continue;   // del lado del agua queda abierto: se ve el arroyo
        if (q && q.d < (SENDERO_HW[Math.max(0, Math.min(SENDERO.length - 1, Math.round(q.s)))] + minGap * .8)) continue;
        fn(inst, x, z);
      }
    };
    drop(mal.matorral, 1.25 * dens, 1.5, (m, x, z) => { const h = r(1.5, 3.1), w = r(1.5, 2.6); m.add(x, -.06, z, w, h, w * r(.85, 1.15), r(0, 6.28), pk(MAT_COLS)); });
    drop(mal.renoval, .5 * dens, 1.9, (m, x, z) => { const h = r(3.6, 7.2), w = h * r(.62, .85); m.add(x, -.06, z, w, h, w, r(0, 6.28), pk(REN_COLS)); });
    drop(mal.helecho, 2.5 * Math.max(.35, dens > 1.1 ? 1.1 : dens), .35, (m, x, z) => { const w = r(.6, 1.25); m.add(x, -.06, z, w, r(.5, 1.15), w, r(0, 6.28), pk(HEL_COLS)); });
  }
  ctx.monteMaleza = { U: mal.U, groups: mal.build() };
  console.log(`[monte] maleza: ${mal.matorral.list.length} matorrales, ${mal.renoval.list.length} renovales, ${mal.helecho.list.length} helechos`);
}
