// Acceso a Peyrano (lado SE, km ~0.6):
// · Fila continua de pinos detrás del alambrado desde la Virgen de Luján hasta el comienzo del pueblo (sin tocar los árboles existentes)
// · Santuario Virgen de Luján: techo curvo con 4 columnas blancas, vitrina de vidrio con la Virgen y flores, placa de bronce,
//   macetero metálico con flores, 5 bancos de mampostería crema, piso de lajas con borde de ladrillo rojo, mojón de piedra y pino grande detrás
// · Camino de tierra hacia el SE + entrada y predio del "Centro Tradicionalista La Posta":
//   doble tranquera de madera (una hoja abierta para pasar), cerco de tablas horizontales, cartel 3D "CENTRO TRADICIONALISTA LA POSTA",
//   mástil con bandera, 2 farolas curvas oxidadas con cables, quincho/galpón criollo, corrales con palenques, palmera y monte de eucaliptos.
export function buildAccesoPosta(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, gableIn, poleIn, flat, fillPoly, roadLayer, lam, signIn,
    addCol, addColOBB, addFloor, addFloorOBB, addTree, addPine, addPalm, addEucalyptus, addBush,
    crowns, poles, trims, tallGrass,
    mapRoads, mapLabels, mapRects, ruralExcl,
    ACC_PTS, ST,
  } = ctx;

  // Excluir casas/árboles/alambrados rurales genéricos dentro del sector Virgen de Luján + La Posta
  ruralExcl.push([42, -1370, 225, -1265]);

  let seed = 0x7a41c92b;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = (a, b) => a + rng() * (b - a);

  // =========================================================================
  // 1) FILA DE PINOS DETRÁS DEL ALAMBRADO (desde la Virgen de Luján hasta el comienzo del pueblo, lado SE +X)
  // No toca los árboles existentes del túnel del Acceso (+8.6..10 m); se ubican detrás del alambrado (+13.5 m) a +16.4..17.6 m
  // =========================================================================
  {
    let acc = 0, passed = 0;
    for (let i = 1; i < ACC_PTS.length; i++) {
      const [x0, z0] = ACC_PTS[i - 1], [x1, z1] = ACC_PTS[i];
      const l = Math.hypot(x1 - x0, z1 - z0) || 1;
      const tx = (x1 - x0) / l, tz = (z1 - z0) / l;
      const nx = -tz, nz = tx;   // normal hacia el SE (+X, lado de la Virgen y La Posta)
      for (; acc < l; acc += 6.2) {
        const d = passed + acc;
        const px = x0 + tx * acc, pz = z0 + tz * acc;
        // desde el inicio del pueblo (Iriondo, z ≈ -648) hasta la Virgen de Luján (z ≈ -1272)
        if (d > 12 && pz < -648 && pz > -1272) {
          const off = r(16.2, 17.8), jitter = r(-1.0, 1.0);
          addPine(px + nx * off + tx * jitter, pz + nz * off + tz * jitter, r(.88, 1.18), 0, rng);
        }
      }
      acc -= l; passed += l;
    }
  }

  // =========================================================================
  // 2) SANTUARIO VIRGEN DE LUJÁN (posición exacta de Street View: [60.8, -1279.0], mirando al Acceso -X)
  // · Escalones amplios de lajas con frente de ladrillo rojo subiendo hasta la plataforma de la Virgen
  // · 3 bancos de mampostería crema en diagonal a la izquierda + 3 bancos en diagonal a la derecha (forma en V abierta)
  // · Techo a dos aguas suave/curvo sobre 4 columnas blancas, pedestal escalonado, vitrina de vidrio con la Virgen y pinos densos detrás
  // =========================================================================
  {
    const VX = 60.8, VZ = -1279.0, VANG = -Math.PI / 2 - .18;   // perpendicular a la curva del Acceso en [-1272.7 -> -1290.6]
    const vg = group(VX, VZ, VANG);   // local: +z mira hacia el Acceso (NO), +x = derecha (SO), -x = izquierda (NE)
    const toWorld = (lx, lz) => {
      const c = Math.cos(VANG), s = Math.sin(VANG);
      return [VX + lx * c + lz * s, VZ - lx * s + lz * c];
    };
    const CRM = '#e8dfc4', CRM2 = '#d7ceb2', WHT = '#f2f1ec', BRK = '#a84b36', LAJA = '#7d7a76';

    // Banquina de pasto cuidado alrededor del santuario (sin z-fighting bajo ROAD_Y)
    flat.rect(50.5, -1289.0, 68.5, -1269.0, -.045, '#5a7e39');

    // Plataforma superior de la Virgen + escalones en diagonal frente a cada ala de bancos (con borde de ladrillo rojo y lajas grises)
    const addDiagStep = (lx, lz, w, d, h, ry = 0) => {
      const sg = new THREE.Group(); sg.position.set(lx, 0, lz); sg.rotation.y = ry; vg.add(sg);
      bx(sg, 0, 0, 0, w, h, d, BRK);
      bx(sg, 0, h - .03, 0, w - .12, .035, d - .10, LAJA);
      bx(sg, -w * .22, h + .004, -.04, w * .34, .008, d * .58, '#6d6b68');
      bx(sg,  w * .22, h + .004,  .05, w * .32, .008, d * .54, '#8a8680');
      const [wx, wz] = toWorld(lx, lz);
      addFloorOBB(wx, wz, w / 2, d / 2, VANG + ry, h);
    };
    // Plataforma central donde apoya la Virgen (y = 0.44) + descanso delantero (y = 0.34)
    addDiagStep(0, 0.0, 3.4, 1.85, .44, 0);
    addDiagStep(0, 1.45, 3.1, 1.35, .32, 0);
    addDiagStep(0, 2.55, 2.7, 1.15, .18, 0);
    // Escalones en diagonal frente a los 3 bancos izquierdos (paralelos al ángulo +0.46 de los bancos!)
    addDiagStep(-2.15, 2.15, 1.85, 1.45, .28,  .46);
    addDiagStep(-3.60, 2.92, 1.85, 1.45, .18,  .46);
    addDiagStep(-5.05, 3.68, 1.85, 1.45, .09,  .46);
    // Escalones en diagonal frente a los 3 bancos derechos (paralelos al ángulo -0.46 de los bancos!)
    addDiagStep( 2.15, 2.15, 1.85, 1.45, .28, -.46);
    addDiagStep( 3.60, 2.92, 1.85, 1.45, .18, -.46);
    addDiagStep( 5.05, 3.68, 1.85, 1.45, .09, -.46);

    const PY = .44;   // altura de la plataforma superior del santuario
    // 4 columnas cilíndricas blancas sosteniendo el techo curvo/abovedado de hormigón (fotos 6, 10, 11 y Street View)
    for (const sx of [-1.05, 1.05]) for (const sz of [-.38, .40]) {
      cylIn(vg, sx, PY + 1.56, sz, .105, 3.12, WHT);
    }
    // Techo curvo / a dos aguas suave de hormigón crema (ExtrudeGeometry)
    {
      const sh = new THREE.Shape();
      sh.moveTo(-1.58, 0);
      sh.quadraticCurveTo(0, .58, 1.58, 0);
      sh.lineTo(1.58, -.16);
      sh.quadraticCurveTo(0, .40, -1.58, -.16);
      sh.closePath();
      const rg = new THREE.ExtrudeGeometry(sh, { depth: 1.85, bevelEnabled: false });
      const rm = new THREE.Mesh(rg, lam({ color: 0xe3dac0 }));
      rm.position.set(0, PY + 3.10, -.88); rm.castShadow = rm.receiveShadow = true; vg.add(rm);
    }

    // Pedestal escalonado crema en 2 cuerpos sobre la plataforma superior
    bx(vg, 0, PY, 0, 1.28, .92, 1.12, CRM);
    bx(vg, 0, PY + .92, 0, 1.02, .74, .88, CRM2);
    // Macetero metálico gris con flores rosadas, corales y blancas en el frente inferior
    bx(vg, 0, PY + .28, .60, .88, .18, .18, '#7a7e82');
    for (const [fx, fy, col] of [[-.32, .44, '#f5f5f2'], [-.16, .46, '#e85d7a'], [0, .48, '#f0748e'], [.16, .46, '#e86878'], [.32, .44, '#f5f5f2']]) {
      bx(vg, fx, PY + fy, .62, .16, .16, .16, col);
    }
    // Placa de bronce oscura + virgencita chica sobre base verde agua escalonada
    bx(vg, 0, PY + 1.24, .45, .56, .34, .03, '#4c4f4d');
    bx(vg, 0, PY + .92, .52, .26, .08, .22, '#6cb8a4');
    bx(vg, 0, PY + 1.00, .52, .12, .22, .10, '#f2f0ea');
    bx(vg, 0, PY + 1.16, .52, .16, .12, .05, '#d9b53b');
    // Vitrina de vidrio con marco blanco arriba del pedestal
    const VY = PY + 1.66, VH = .96, VW = .86, VD = .74;
    for (const sx of [-VW / 2, VW / 2]) for (const sz of [-VD / 2, VD / 2]) bx(vg, sx, VY, sz, .05, VH, .05, WHT);
    for (const sy of [VY, VY + VH - .04]) {
      bx(vg, 0, sy, VD / 2, VW, .05, .05, WHT);
      bx(vg, 0, sy, -VD / 2, VW, .05, .05, WHT);
      bx(vg, -VW / 2, sy, 0, .05, .05, VD, WHT);
      bx(vg, VW / 2, sy, 0, .05, .05, VD, WHT);
    }
    bx(vg, 0, VY, -VD / 2 + .02, VW - .04, VH - .04, .03, '#c8bfa4');
    bx(vg, 0, VY + VH, 0, VW + .08, .05, VD + .08, '#967652');
    const glassMat = lam({ color: 0xd8eef8, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false });
    const gFront = new THREE.Mesh(new THREE.PlaneGeometry(VW - .08, VH - .08), glassMat);
    gFront.position.set(0, VY + VH / 2, VD / 2); vg.add(gFront);
    for (const sx of [-VW / 2, VW / 2]) {
      const gSide = new THREE.Mesh(new THREE.PlaneGeometry(VD - .08, VH - .08), glassMat);
      gSide.position.set(sx, VY + VH / 2, 0); gSide.rotation.y = Math.PI / 2; vg.add(gSide);
    }
    // Estatua de la Virgen de Luján adentro de la vitrina + flores a los lados
    bx(vg, 0, VY + .04, -.04, .32, .48, .22, '#3d6ea8');
    bx(vg, 0, VY + .08, .04, .18, .44, .10, '#f4f2ec');
    bx(vg, 0, VY + .52, -.02, .12, .14, .12, '#e8cbb4');
    bx(vg, 0, VY + .64, -.04, .22, .10, .04, '#e5b822');
    for (const [fx, fy, col] of [[-.26, VY + .28, '#f0d8a8'], [.26, VY + .32, '#e05882'], [-.24, VY + .12, '#5a94c8'], [.24, VY + .16, '#f2b8c6']]) {
      bx(vg, fx, fy, .06, .14, .20, .14, col);
    }
    bx(vg, 0, VY + VH + .05, .04, .10, .24, .08, WHT);
    addColOBB(VX, VZ, 1.15, 1.05, VANG, 4.0);

    // 6 bancos de mampostería crema EN DIAGONAL a cada costado (3 a la izquierda + 3 a la derecha en V abierta, igual a Street View!)
    const benchDiag = (lx, lz, y0, ry, withDome = false) => {
      const bg = new THREE.Group(); bg.position.set(lx, y0, lz); bg.rotation.y = ry; vg.add(bg);
      bx(bg, 0, 0, -.32, 1.55, .94, .22, CRM2);
      for (const sx of [-.68, .68]) bx(bg, sx, 0, 0, .22, .94, .82, CRM2);
      bx(bg, 0, .42, .02, 1.20, .10, .58, '#c6bfb0');
      if (withDome) bx(bg, -.68, .94, .05, .42, .18, .38, '#d6d4cc');
      const [wx, wz] = toWorld(lx, lz);
      addColOBB(wx, wz, .82, .46, VANG + ry, y0 + 1.05);
    };
    // Ala izquierda (-X local, en diagonal abriendo hacia el Acceso): 3 bancos escalonados
    benchDiag(-2.10, 1.10, .26,  .46);
    benchDiag(-3.55, 1.88, .14,  .46);
    benchDiag(-5.00, 2.66, .02,  .46);
    // Ala derecha (+X local, en diagonal abriendo simétrica hacia el Acceso): 3 bancos escalonados
    benchDiag( 2.10, 1.10, .26, -.46, true);
    benchDiag( 3.55, 1.88, .14, -.46);
    benchDiag( 5.00, 2.66, .02, -.46);

    // Cantero bajo de ladrillo rojo + mata gris-verdosa (lavanda/romero) delante a la izquierda (libre de los escalones diagonales!)
    bx(vg, -3.2, 0, 5.1, 2.0, .20, 1.15, BRK);
    bx(vg, -3.2, .16, 5.1, 1.76, .06, .92, '#587c38');
    { const [bx2, bz2] = toWorld(-2.9, 5.05); crowns.add(bx2, .48, bz2, 1.15, .56, .88, .4, '#8fa396'); }

    // Pinos bien ubicados DETRÁS del santuario (sin tapar nunca los bancos ni el frente!) + árbol y arbusto a la izquierda
    { const [p1x, p1z] = toWorld(3.0, -5.2), [p2x, p2z] = toWorld(6.4, -4.4);
      addPine(p1x, p1z, .95, 0, rng);
      addPine(p2x, p2z, .88, 0, rng); }
    { const [t1x, t1z] = toWorld(-9.5, 2.2), [b1x, b1z] = toWorld(-6.8, 3.0), [b2x, b2z] = toWorld(6.8, 3.4);
      addTree(t1x, t1z, 1.25, false, ['#6f7c46', '#7c864e', '#5a6e38']);
      addBush(b1x, b1z, 1.35);
      addBush(b2x, b2z, 1.15); }

    // Mojón de piedra/hormigón entre la Virgen y el camino a La Posta + poste de madera con cables (foto 9)
    const MX2 = 63.5, MZ2 = -1317.8, mg = group(MX2, MZ2, 0);
    bx(mg, 0, 0, 0, .92, .30, .72, '#b9b4a8');
    bx(mg, 0, .30, 0, .74, 1.35, .54, '#cec9be');
    bx(mg, 0, 1.15, -.28, .58, .36, .03, '#a8a398');
    addCol(MX2 - .5, MZ2 - .4, MX2 + .5, MZ2 + .4, 1.7);
    poles.add(64.8, 0, -1319.4, .22, 7.6, .22, 0, '#5a4532');
    bx(group(64.8, -1319.4, 0), 0, 6.7, 0, .14, .14, 1.5, '#5a4532');
    addCol(64.6, -1319.6, 65.0, -1319.2, 7.6);

    mapLabels.push([VX - 5, VZ, 'Virgen de Luján']);
  }

  // =========================================================================
  // 3) CAMINO DE TIERRA + TRANQUERA + CENTRO TRADICIONALISTA "LA POSTA"
  //    (sale del Acceso en [53.2, -1327.2] hacia el SE +X; tranquera en x = 108, z = -1327.5)
  // =========================================================================
  {
    const POSTA_ROAD = [[53.2, -1327.2], [75.0, -1327.4], [108.0, -1327.5], [136.0, -1329.5], [164.0, -1332.0]];
    roadLayer.addRibbon(POSTA_ROAD, 6.8, 25, ST.dirt.c, 0, true, true);
    mapRoads.push({ pts: POSTA_ROAD, w: 6.8, col: ST.dirt.map, y: ST.dirt.y });

    // Suelo de pasto cuidado del frente y predio de La Posta (bajo ROAD_Y = 0.015 → cero z-fighting)
    flat.rect(56, -1358, 218, -1286, -.058, '#62893e');
    // Parche de cultivo verde (maizal bajo) al costado derecho delante del alambrado (foto 8 y 9)
    flat.rect(68, -1314, 106, -1290, -.050, '#4f7a32');
    for (let x = 70; x <= 104; x += 2.8) {
      for (let z = -1312; z <= -1292; z += 3.2) {
        tallGrass.add(x + r(-.5, .5), 0, z + r(-.5, .5), 1.35, r(1.1, 1.6), 1.35, r(0, 6.28), '#4d7c30');
      }
    }
    // Alambrado rural corto entre el camino de tierra y el cultivo (fotos 8 y 9)
    for (let x = 68; x <= 106; x += 4.2) poles.add(x, 0, -1314.5, .13, 1.25, .13, 0, '#6a533c');
    for (const wy of [.35, .70, 1.05]) trims.add(87, wy, -1314.5, 38, .022, .022, 0, '#9fa6ad');

    const TX = 108.0, TZ = -1327.5;   // centro de la doble tranquera
    const lg = group(0, 0);
    const W1 = '#7d4b2b', W2 = '#6a3d21', W3 = '#8c5836';

    // 2 farolas curvas oxidadas flanqueando el acceso delante de la tranquera + cables aéreos (fotos 7, 8, 9)
    const addCurvedLamp = (lx, lz, aimDir) => {
      const cg = group(lx, lz, aimDir);
      cylIn(cg, 0, 3.8, 0, .065, 7.6, '#8b4a36');
      poleIn(cg, [0, 7.6, 0], [0, 8.15, .45], .05, '#8b4a36');
      poleIn(cg, [0, 8.15, .45], [0, 8.28, 1.85], .042, '#8b4a36');
      bx(cg, 0, 8.22, 1.95, .28, .12, .52, '#b8b4aa');
      addCol(lx - .14, lz - .14, lx + .14, lz + .14, 8.2);
    };
    addCurvedLamp(96.0, -1340.5, 0);          // farola izquierda (norte) mirando hacia el camino (+Z)
    addCurvedLamp(96.0, -1314.5, Math.PI);    // farola derecha (sur) mirando hacia el camino (-Z)
    // Cables aéreos desde el poste de la Virgen (64.8, -1319.4) a las 2 farolas
    poleIn(lg, [64.8, 6.7, -1319.4], [96.0, 7.5, -1340.5], .018, '#26282b');
    poleIn(lg, [64.8, 6.7, -1319.4], [96.0, 7.5, -1314.5], .018, '#26282b');
    poleIn(lg, [96.0, 7.5, -1340.5], [96.0, 7.5, -1314.5], .018, '#26282b');

    // Cerco frontal de tablas horizontales de madera marrón (fotos 7 y 8):
    // Tramo norte (-1352..-1331.4) + Tramo sur (-1323.6..-1302)
    const plankFenceZ = (x, z0, z1) => {
      const len = z1 - z0, zc = (z0 + z1) / 2;
      const n = Math.max(2, Math.round(len / 2.6));
      for (let k = 0; k <= n; k++) {
        const pz = z0 + len * k / n;
        const end = k === 0 || k === n;
        bx(lg, x, 0, pz, end ? .22 : .14, end ? 1.58 : 1.42, end ? .22 : .14, W2);
      }
      for (const y of [.38, .76, 1.14]) bx(lg, x, y, zc, .06, .18, len, W1);
      addCol(x - .18, z0, x + .18, z1, 1.6);
    };
    plankFenceZ(TX, -1352.0, TZ - 3.9);
    plankFenceZ(TX, TZ + 3.9, -1302.0);
    // Retornos laterales del cerco hacia adentro del predio
    const plankFenceX = (z, x0, x1) => {
      const len = x1 - x0, xc = (x0 + x1) / 2;
      const n = Math.max(2, Math.round(len / 3.2));
      for (let k = 0; k <= n; k++) bx(lg, x0 + len * k / n, 0, z, .14, 1.40, .14, W2);
      for (const y of [.38, .76, 1.14]) bx(lg, xc, y, z, len, .18, .06, W1);
      addCol(x0, z - .18, x1, z + .18, 1.5);
    };
    plankFenceX(-1352.0, TX, 198.0);
    plankFenceX(-1302.0, TX, 198.0);

    // Doble tranquera clásica de madera con crucetas diagonales (foto 7 y 8):
    // Hoja norte cerrada, hoja sur abierta hacia adentro (+58°) para poder pasar caminando o en auto!
    const makeGateLeaf = (px, pz, len, openAng) => {
      const gg = group(px, pz, openAng);
      const dir = len > 0 ? 1 : -1, L = Math.abs(len);
      bx(gg, 0, 0, dir * .08, .12, 1.42, .12, W2);
      bx(gg, 0, 0, dir * (L - .08), .10, 1.38, .10, W2);
      bx(gg, 0, 0, dir * (L * .5), .08, 1.36, .08, W2);
      for (const y of [.26, .58, .90, 1.22]) bx(gg, 0, y, dir * (L / 2), .06, .12, L, W3);
      // travesaños diagonales característicos de tranquera
      poleIn(gg, [0, .28, dir * .1], [0, 1.22, dir * (L * .5)], .045, W2);
      poleIn(gg, [0, 1.22, dir * (L * .5)], [0, .28, dir * (L - .1)], .045, W2);
      poleIn(gg, [0, .28, dir * (L * .5)], [0, 1.22, dir * (L - .1)], .045, W2);
      return gg;
    };
    makeGateLeaf(TX, TZ - 3.9, 3.85, 0);          // hoja norte cerrada
    addCol(TX - .16, TZ - 3.9, TX + .16, TZ - .05, 1.5);
    makeGateLeaf(TX, TZ + 3.9, -3.85, -1.02);     // hoja sur abierta hacia adentro (+X) dejando paso libre!

    // Cartel icónico de 3 líneas "CENTRO / TRADICIONALISTA / LA POSTA" detrás del cerco izquierdo (fotos 7 y 8)
    {
      const sx = TX + 2.4, sz = TZ - 9.2;
      const sg = group(sx, sz, -Math.PI / 2);
      for (const px of [-2.4, 2.4]) bx(sg, px, 0, -.08, .14, 3.25, .14, W2);
      for (const py of [1.82, 2.38, 2.94]) bx(sg, 0, py, -.04, 5.2, .12, .06, W1);
      // textura transparente con letras blancas grandes en 3 filas (igual que las letras caladas de la foto)
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = 640; cv.height = 256;
        const c = cv.getContext('2d');
        c.clearRect(0, 0, 640, 256);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 7; c.strokeStyle = '#3b2415'; c.fillStyle = '#f6f4ee';
        const lines = [['CENTRO', 56, 54], ['TRADICIONALISTA', 132, 50], ['LA POSTA', 208, 56]];
        for (const [txt, y, szf] of lines) {
          c.font = `900 ${szf}px Arial Black, Impact, sans-serif`;
          c.strokeText(txt, 320, y); c.fillText(txt, 320, y);
        }
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .15, side: THREE.DoubleSide });
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), mat);
        pl.position.set(0, 2.42, .04); sg.add(pl);
      }
      addCol(sx - .25, sz - 2.6, sx + .25, sz + 2.6, 3.3);
    }

    // Mástil alto con bandera verde/amarilla/blanca junto al cartel (fotos 7 y 8)
    {
      const fx = TX + 2.8, fz = TZ - 5.2;
      poleIn(lg, [fx, 0, fz], [fx, 9.6, fz], .055, '#c4cacf');
      if (typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = 96; cv.height = 64;
        const c = cv.getContext('2d');
        c.fillStyle = '#e8e5d8'; c.fillRect(0, 0, 96, 64);
        c.fillStyle = '#4e7c3e'; c.fillRect(0, 0, 96, 18);
        c.fillStyle = '#d4b43a'; c.fillRect(0, 46, 96, 18);
        c.fillStyle = '#6b482c'; c.beginPath(); c.arc(48, 32, 10, 0, Math.PI * 2); c.fill();
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .95), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
        fl.position.set(fx + .1, 8.95, fz - .72); fl.rotation.y = Math.PI / 2 + .22; lg.add(fl);
      }
      addCol(fx - .15, fz - .15, fx + .15, fz + .15, 9.6);
    }

    // Parte interior del predio de La Posta:
    // · Campo de jineteada / corral de doma con palenques (x = 122..172, z = -1322..-1306)
    const COR = '#6d4428';
    for (let x = 124; x <= 172; x += 4.0) {
      bx(lg, x, 0, -1321.5, .13, 1.32, .13, COR);
      bx(lg, x, 0, -1305.5, .13, 1.32, .13, COR);
    }
    for (let z = -1321.5; z <= -1305.5; z += 4.0) {
      bx(lg, 124, 0, z, .13, 1.32, .13, COR);
      bx(lg, 172, 0, z, .13, 1.32, .13, COR);
    }
    for (const y of [.45, .95]) {
      bx(lg, 148, y, -1321.5, 48, .10, .06, W1);
      bx(lg, 148, y, -1305.5, 48, .10, .06, W1);
      bx(lg, 124, y, -1313.5, .06, .10, 16, W1);
      bx(lg, 172, y, -1313.5, .06, .10, 16, W1);
    }
    // 3 palenques criollos dentro del campo de doma
    for (const px of [136, 148, 160]) {
      poles.add(px, 0, -1313.5, .24, 1.75, .24, 0, '#5a3a22');
      addCol(px - .2, -1313.7, px + .2, -1313.3, 1.8);
    }

    // · Quincho / Galpón criollo de La Posta (x = 152, z = -1342, con galería abierta, mesas y fogón)
    {
      const qg = group(154, -1343, 0);
      bx(qg, 0, 0, 0, 16, 3.6, 8.4, '#e6dfd0');
      bx(qg, 0, 0, 0, 16.1, .75, 8.5, '#9d4c36');
      gableIn(qg, 0, 3.6, 0, 16.6, 2.2, 9.0, '#787e85', 0);
      // galería frontal hacia el sur (+Z)
      boxIn(qg, 0, 2.95, 5.7, 16.4, .10, 3.4, '#6e757c', .12);
      for (let x = -7.6; x <= 7.6; x += 3.8) poles.add(154 + x, 0, -1336.0, .14, 2.85, .14, 0, W2);
      bx(qg, 0, 0, 4.24, 2.4, 2.4, .08, '#5a3a24');    // portón doble de madera
      for (const wx of [-4.6, 4.6]) bx(qg, wx, 1.2, 4.24, 1.8, 1.2, .08, '#3d4c55');
      // fogón / asador criollo junto al quincho
      bx(qg, -9.8, 0, 1.5, 2.2, 1.0, 1.2, '#9c4c35');
      bx(qg, -9.8, 1.0, 1.5, 2.3, .12, 1.3, '#cfc8b8');
      bx(qg, -9.8, 1.12, 1.1, 1.8, 1.2, .4, '#9c4c35');
      bx(qg, -9.8, 2.32, 1.1, .55, 1.1, .45, '#863f2b');
      addCol(146, -1347.2, 162, -1338.8, 5.8);
      mapRects.push([146, -1347.2, 162, -1338.8, '#787e85']);
    }

    // · Palmera icónica detrás de la tranquera (se ve en el fondo de las fotos 7 y 8!) + arboleda criolla
    addPalm(144, -1324.5, 1.15);
    for (const [tx, tz, s] of [
      [122, -1338, 1.25], [134, -1344, 1.15], [174, -1342, 1.35],
      [118, -1348, 1.05], [182, -1324, 1.30], [188, -1334, 1.20],
    ]) addTree(tx, tz, s, false, ['#48722d', '#3c6325', '#588236']);
    addBush(114, -1342, 1.3); addBush(126, -1335, 1.15);

    // · Monte compacto de eucaliptos altos en el borde derecho/sur de La Posta (se ve bien claro en fotos 4, 7 y 8!)
    for (let x = 120; x <= 198; x += 11.5) {
      for (let z = -1299; z <= -1287; z += 9.5) {
        addEucalyptus(x + r(-2.8, 2.8), z + r(-2.2, 2.2), r(.78, 1.02), 0, rng);
      }
    }

    // Pastos altos silvestres junto a los alambrados y zanjas de entrada
    for (let i = 0; i < 42; i++) {
      const gx = r(62, 114), gz = rng() < .5 ? r(-1352, -1334) : r(-1321, -1304);
      tallGrass.add(gx, 0, gz, r(.95, 1.5), r(.85, 1.45), r(.95, 1.5), r(0, 6.28), '#6c883d');
    }

    mapLabels.push([132, -1328, 'La Posta']);
  }
}
