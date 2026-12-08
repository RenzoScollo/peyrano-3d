// Monte de Eucaliptus de Peyrano (datos reales de OpenStreetMap + foto satelital):
// · Continuación de Chacabuco (de tierra) hasta el Monte y el Arroyo del Medio
// · Caminos internos reales del Monte (ways 1020309802-1020309806) y continuación de Av. 9 de Julio con puente sobre el arroyo
// · Arroyo del Medio (límite Santa Fe / Buenos Aires) con barrancas/playita arenosa
// · Bosque de eucaliptus altos con densidad variable, claros centrales y bosquecitos aislados
export function buildMonteEucaliptus(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, poleIn, flat, fillPoly, roadLayer, distToPolyline, inPoly, bboxOf,
    addEucalyptus, addBush, addBench, addCol, signIn, mapRoads, mapLabels, mapRects, ruralExcl,
    MONTE_POLY, CHACABUCO_EXT, ARROYO_PTS, ST,
  } = ctx;

  // Excluir árboles rurales genéricos de todo el sector del Monte y el Arroyo
  ruralExcl.push([830, 560, 1600, 1430]);

  // RNG determinista propio (todos los jugadores en multijugador ven exactamente los mismos árboles)
  let seed = 0x51a7e9c3;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = (a, b) => a + rng() * (b - a);

  // ---- 1) Caminos reales de tierra (OpenStreetMap) ----
  const PATH_CROSS  = [[1007.7,601.0],[1025.8,609.8],[1047.7,626.0],[1057.3,633.0],[1059.8,645.3],[1065.3,860.1],[1062.0,889.7],[1066.8,1242.0]];
  const PATH_NW     = [[1065.3,860.1],[894.3,805.2]];
  const PATH_SPINE  = [[1065.3,860.1],[1351.2,959.5],[1380.8,975.1],[1407.1,1012.6],[1431.4,1056.0],[1474.0,1139.2],[1504.2,1214.8],[1523.2,1261.4],[1526.7,1284.9],[1521.2,1307.8],[1527.5,1335.7]];
  const PATH_EAST   = [[1057.3,633.0],[1117.2,682.3],[1215.0,770.6],[1306.3,869.4],[1360.4,941.8],[1365.7,953.5],[1380.8,975.1]];
  const PATH_NE     = [[1027.5,574.4],[1040.9,576.9],[1117.8,635.6],[1179.3,682.7]];
  const AV9_SUR     = [[487.5,634.0],[491.9,640.5],[495.3,781.7],[498.0,795.5],[511.0,820.6],[732.5,1212.5],[764.0,1267.5],[772.0,1289.1],[777.9,1312.4],[835.0,1485.0]];

  const drawDirt = (pts, w, prio = 22) => {
    roadLayer.addRibbon(pts, w, prio, ST.dirt.c, 0, true, true);
    mapRoads.push({ pts, w, col: ST.dirt.map, y: ST.dirt.y });
  };
  drawDirt(CHACABUCO_EXT, 7.6, 26);   // Chacabuco de tierra desde 9 de Julio hasta el Monte y más allá
  drawDirt(AV9_SUR, 7.2, 25);         // Av. 9 de Julio sur hacia el puente del Arroyo del Medio
  drawDirt(PATH_CROSS, 5.6, 24);      // calle principal que atraviesa el Monte hasta la playita del arroyo
  drawDirt(PATH_SPINE, 5.4, 24);      // avenida central del Monte hacia la punta sur sobre el arroyo
  drawDirt(PATH_EAST, 4.8, 23);       // camino curvo por el borde este
  drawDirt(PATH_NW, 4.4, 23);         // ramal interno hacia el NO
  drawDirt(PATH_NE, 4.4, 23);         // acceso secundario NE

  const ALL_ROADS = [
    [CHACABUCO_EXT, 7.2], [PATH_CROSS, 6.0], [PATH_SPINE, 5.8],
    [PATH_EAST, 5.2], [PATH_NW, 4.8], [PATH_NE, 4.8], [AV9_SUR, 6.8],
  ];

  // ---- 2) Arroyo del Medio (cauce de agua + barrancas + playita arenosa + puentes) ----
  flat.ribbon(ARROYO_PTS, 30, -.008, '#7e765a');     // orillas / barrancas de tierra y pasto bajo
  flat.ribbon(ARROYO_PTS, 18, .004, '#4a7d94');      // agua del Arroyo del Medio (empalma con OSM.waterway)
  mapRoads.push({ pts: ARROYO_PTS, w: 18, col: '#4f7f99', y: .06 });
  mapLabels.push([1068, 1244, 'Playita del Arroyo']);

  // playita / barranca arenosa clara junto a la bajada del camino al arroyo (se ve en las fotos satelitales)
  fillPoly([[881,1273],[1030,1284],[1048,1245],[1076,1234],[1108,1258],[1080,1252],[1058,1254],[1052,1284],[1025,1306],[888,1288]], -.001, '#b9aa8c');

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

  // ---- 3) Suelo del Monte + claro central soleado (coincide con el satélite) ----
  fillPoly(MONTE_POLY, -.024, '#465d32');            // suelo sombreado del monte de eucaliptus
  const CLARO_MAIN = [[1072,866],[1225,845],[1338,935],[1320,1035],[1185,1085],[1076,1055]];
  const CLARO_NW   = [[998,770],[1054,790],[1054,855],[985,830]];
  fillPoly(CLARO_MAIN, -.016, '#6e8c44');            // claro de pasto central-este visible en el satélite
  fillPoly(CLARO_NW, -.016, '#6a8842');              // claro menor al NO del cruce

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

  // ---- 4) Densidad variable de eucaliptus (NO uniforme: claros, bosquecitos y franjas densas) ----
  // Bosquecitos / isletas de árboles sueltos dentro del claro central (como se ven en la foto 2)
  const CLUMPS = [
    [1145, 915, 22], [1228, 955, 26], [1165, 1015, 24],
    [1265, 895, 20], [1110, 968, 18], [1280, 995, 22],
  ];

  const densityAt = (x, z) => {
    // variación orgánica natural en toda la superficie
    const wave = .5 + .5 * Math.sin(x * .023 + z * .017) * Math.cos(x * .014 - z * .027);
    // claro central-este: muy abierto, salvo las isletas de eucaliptus
    if (inPoly(x, z, CLARO_MAIN)) {
      for (const [cx, cz, cr] of CLUMPS) {
        if (Math.hypot(x - cx, z - cz) < cr) return .78;
      }
      return .10 + wave * .08;
    }
    // claro menor al NO del cruce
    if (inPoly(x, z, CLARO_NW)) return .22 + wave * .12;
    // punta norte (más rala y joven hacia el acceso)
    if (z < 710) return .58 + wave * .24;
    // bloque denso oeste, sur y borde este (las zonas bien oscuras del satélite)
    return .78 + wave * .20;
  };

  const nearAnyRoad = (x, z) => {
    for (const [pts, minD] of ALL_ROADS) {
      if (distToPolyline(x, z, pts) < minD) return true;
    }
    return false;
  };

  // Muestreo en grilla con jitter orgánico (espaciado ~15.5 m → ~750-900 eucaliptus = 2 draw calls, 60 FPS)
  const STEP = 15.5;
  for (let gx = mx0 + 4; gx < mx1 - 4; gx += STEP) {
    for (let gz = mz0 + 4; gz < mz1 - 4; gz += STEP) {
      const x = gx + r(-6.2, 6.2), z = gz + r(-6.2, 6.2);
      if (!inPoly(x, z, MONTE_POLY)) continue;
      if (nearAnyRoad(x, z)) continue;
      if (distToPolyline(x, z, ARROYO_PTS) < 15) continue;

      const dens = densityAt(x, z);
      if (rng() > dens) {
        // en los claros y bordes, agregar algún arbusto o mata baja de pasto
        if (rng() < .22) addBush(x, z, r(.9, 1.5));
        continue;
      }
      // altura y porte variados: gigantes de 20-26 m en zonas densas, algunos más jóvenes en bordes/claros
      const scale = dens > .7 ? r(.92, 1.24) : r(.74, 1.05);
      addEucalyptus(x, z, scale, 0, rng);

      // en las zonas más densas del satélite (oeste y sur), sumar un segundo eucalipto compañero cercano
      if (dens > .86 && rng() < .32) {
        const x2 = x + r(-6.5, 6.5), z2 = z + r(-6.5, 6.5);
        if (inPoly(x2, z2, MONTE_POLY) && !nearAnyRoad(x2, z2) && distToPolyline(x2, z2, ARROYO_PTS) >= 15) {
          addEucalyptus(x2, z2, r(.78, 1.12), 0, rng);
        }
      }
    }
  }

  // ---- 5) Detalles del Monte: cartel de entrada, mesas rústicas en el claro y troncos caídos ----
  // Cartel de madera en la entrada desde Chacabuco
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

  // Algunos troncos caídos de eucalipto sobre el suelo del claro y orillas
  for (const [lx, lz, len, ang] of [[1092, 882, 5.2, .4], [1195, 1045, 4.6, 1.1], [1042, 1218, 5.5, -.5], [965, 815, 4.2, .8]]) {
    const lg = group(lx, lz, ang);
    cylIn(lg, 0, .24, 0, .24, len, '#9f9684', 0, Math.PI / 2);
  }

  // Arbolitos / sauces bajos aislados a lo largo de la orilla opuesta del Arroyo del Medio
  for (let i = 4; i < ARROYO_PTS.length - 4; i += 4) {
    const [ax, az] = ARROYO_PTS[i];
    if (ax < 700 || ax > 1600) continue;
    addBush(ax + r(-10, 10), az + r(16, 26), r(1.3, 2.2));
  }
}
