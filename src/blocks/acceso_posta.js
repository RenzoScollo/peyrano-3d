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
    // camino de tierra: de la tranquera derecho al SE entre los campos (~230 m) y en el codo dobla hacia el predio (vista satelital)
    const POSTA_ROAD = [[53.2, -1327.2], [75.0, -1327.4], [108.0, -1327.5], [150.0, -1326.2], [294.0, -1318.0]];
    roadLayer.addRibbon(POSTA_ROAD, 6.8, 25, ST.dirt.c, 0, true, true);
    mapRoads.push({ pts: POSTA_ROAD, w: 6.8, col: ST.dirt.map, y: ST.dirt.y });
    ruralExcl.push([100, -1345, 312, -1300], [270, -1322, 320, -1170], [190, -1210, 385, -1025]);

    // Suelo de pasto cuidado del frente de La Posta (bajo ROAD_Y = 0.015 → cero z-fighting)
    flat.rect(56, -1358, 122, -1290, -.058, '#62893e');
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
    plankFenceX(-1352.0, TX, TX + 8);
    plankFenceX(-1302.0, TX, TX + 8);
    // y sigue con alambrado rural (postes de madera, 5 hilos) a los dos lados del camino hasta el codo
    const wireFence = (ax, az, bx2, bz2, step = 3.6) => {
      const L = Math.hypot(bx2 - ax, bz2 - az), n = Math.max(1, Math.round(L / step)), ry = Math.atan2(-(bz2 - az), bx2 - ax);
      for (let k = 0; k <= n; k++){ const t = k / n, big = k === 0 || k === n || k % 8 === 0; poles.add(ax + (bx2 - ax) * t, 0, az + (bz2 - az) * t, big ? .2 : .12, big ? 1.5 : 1.3, big ? .2 : .12, 0, big ? '#5e4630' : '#6f5840'); }
      for (const wy of [.3, .55, .8, 1.02, 1.22]) trims.add((ax + bx2) / 2, wy, (az + bz2) / 2, L, .018, .018, ry, '#a3aab0');
      addColOBB((ax + bx2) / 2, (az + bz2) / 2, L / 2, .12, ry, 1.35);
    };
    wireFence(TX + 8, -1352.0, 300, -1352.0);
    wireFence(TX + 8, -1302.0, 286, -1302.0);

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

    // Pastos altos silvestres junto a los alambrados y zanjas de entrada
    for (let i = 0; i < 42; i++) {
      const gx = r(62, 114), gz = rng() < .5 ? r(-1352, -1334) : r(-1321, -1304);
      tallGrass.add(gx, 0, gz, r(.95, 1.5), r(.85, 1.45), r(.95, 1.5), r(0, 6.28), '#6c883d');
    }

    // =====================================================================
    // PREDIO DEL CENTRO TRADICIONALISTA LA POSTA (calcado de la vista satelital):
    // · el camino dobla en el codo y baja derecho entre dos hileras de árboles hasta el predio
    // · camino de tierra en anillo alrededor de todo el predio, con arboleda frondosa a los dos lados (da sombra a casi todo el camino)
    // · adentro, el descampado de las jineteadas: alambrado de 5 hilos con tranquera del lado del galponcito, palenques y palco del locutor
    // · galponcito principal con parrillas (esquina NO, edificio real de Overture) y los baños al lado
    // =====================================================================
    {
      const PN = [216, -1176], PE = [357, -1186], PS = [353, -1060], PW = [212, -1052];   // esquinas del anillo de tierra
      const P = (u, v) => [PN[0] * (1 - u) * (1 - v) + PE[0] * u * (1 - v) + PS[0] * u * v + PW[0] * (1 - u) * v,
                           PN[1] * (1 - u) * (1 - v) + PE[1] * u * (1 - v) + PS[1] * u * v + PW[1] * (1 - u) * v];
      const CEN = P(.5, .5);
      const JX = 297, JZ = PN[1] + (PE[1] - PN[1]) * (JX - PN[0]) / (PE[0] - PN[0]);   // donde el camino de acceso entra al anillo
      const CONN = [[294, -1318], [295.5, -1250], [JX, JZ]];
      const LOOP = [PN, PE, PS, PW, PN];
      roadLayer.addRibbon(CONN, 6.4, 25, ST.dirt.c, 0, true, true);
      roadLayer.addRibbon(LOOP, 6.2, 25, ST.dirt.c, 0, true, true);
      mapRoads.push({ pts: CONN, w: 6.4, col: ST.dirt.map, y: ST.dirt.y }, { pts: LOOP, w: 6.2, col: ST.dirt.map, y: ST.dirt.y });

      // suelos: pasto a la sombra de la arboleda, el descampado verde claro y la tierra pisada del redondel y del claro del galpón
      fillPoly([P(-.12, -.12), P(1.12, -.12), P(1.12, 1.12), P(-.12, 1.12)], -.058, '#4f7535');
      const F = [P(.24, .24), P(.76, .24), P(.76, .76), P(.24, .76)];
      fillPoly(F, -.05, '#7dab4a');
      flat.rect(219, -1156, 246, -1090, -.054, '#66903f');
      flat.rect(226, -1150, 245, -1120, -.047, '#9a8660');
      { const c = []; for (let k = 0; k < 20; k++){ const a = k / 20 * Math.PI * 2; c.push([CEN[0] + Math.cos(a) * 12, CEN[1] + Math.sin(a) * 12]); } fillPoly(c, -.045, '#a08a62'); }

      // ---- arboleda frondosa ----
      const TC = ['#2f5a22', '#36632a', '#2a4f1f', '#3f6b2c', '#47742f', '#335d25'];
      const clear = (x, z) => x > 217.5 && x < 254 && z > -1160 && z < -1086;   // claro del galpón, los baños y la tranquera del campo
      const tree = (x, z, s) => { x += r(-.9, .9); z += r(-.9, .9); if (!clear(x, z)) addTree(x, z, s, false, TC, '#4a3a2a'); };
      for (const [A, B] of [[PN, PE], [PE, PS], [PS, PW], [PW, PN]]){
        const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L;
        let nx = -dz, nz = dx;
        if (nx * (CEN[0] - (A[0] + B[0]) / 2) + nz * (CEN[1] - (A[1] + B[1]) / 2) < 0){ nx = -nx; nz = -nz; }   // n: hacia adentro
        for (let t = 4; t < L - 3; t += 7.4){
          const x = A[0] + dx * t, z = A[1] + dz * t;
          const ox = x - nx * 6.6, oz = z - nz * 6.6;
          if (!(Math.abs(ox - JX) < 8.5 && oz < JZ)) tree(ox, oz, r(1.45, 1.95));                       // hilera de afuera
          if (t > 12 && t < L - 12) tree(x + nx * 6.6, z + nz * 6.6, r(1.45, 1.95));                     // hilera de adentro
          const t2 = t + 3.7;
          if (t2 > 18 && t2 < L - 18) tree(A[0] + dx * t2 + nx * 12.6, A[1] + dz * t2 + nz * 12.6, r(1.3, 1.8));   // segunda hilera (tupida)
          if (rng() < .45){ const bxp = x + nx * r(8.5, 16), bzp = z + nz * r(8.5, 16); if (!clear(bxp, bzp)) addBush(bxp, bzp, r(1.1, 1.7)); }
        }
      }
      // hileras del camino de acceso (de las dos manos, desde el codo hasta el anillo)
      for (let z = -1307; z < JZ - 9; z += 7.4){
        const x = 294 + (z + 1318) / (JZ + 1318) * (JX - 294);
        tree(x - 6.6, z, r(1.45, 1.95)); tree(x + 6.6, z, r(1.45, 1.95));
      }

      // ---- descampado de las jineteadas: alambrado de 5 hilos con tranquera del lado del galponcito ----
      const v0 = .24 + (-1124 - F[0][1]) / (F[3][1] - F[0][1]) * .52;   // la tranquera queda frente al extremo sur del galpón
      const GC = P(.24, v0), ga = P(.24, v0 - .05), gb = P(.24, v0 + .05);
      let ddx = gb[0] - ga[0], ddz = gb[1] - ga[1]; const dl = Math.hypot(ddx, ddz); ddx /= dl; ddz /= dl;   // dirección del lado oeste (hacia el sur)
      const Gn = [GC[0] - ddx * 2.25, GC[1] - ddz * 2.25], Gs = [GC[0] + ddx * 2.25, GC[1] + ddz * 2.25];
      wireFence(F[0][0], F[0][1], F[1][0], F[1][1], 3);
      wireFence(F[1][0], F[1][1], F[2][0], F[2][1], 3);
      wireFence(F[2][0], F[2][1], F[3][0], F[3][1], 3);
      wireFence(F[3][0], F[3][1], Gs[0], Gs[1], 3);
      wireFence(Gn[0], Gn[1], F[0][0], F[0][1], 3);
      for (const q of F) poles.add(q[0], 0, q[1], .28, 1.7, .28, 0, '#4f3a26');   // esquineros
      for (const q of [Gn, Gs]){ poles.add(q[0], 0, q[1], .3, 1.85, .3, 0, '#4f3a26'); addCol(q[0] - .18, q[1] - .18, q[0] + .18, q[1] + .18, 1.9); }
      const gry = Math.atan2(ddx, ddz);
      makeGateLeaf(Gn[0], Gn[1], 2.2, gry);           // hoja cerrada
      addColOBB(Gn[0] + ddx * 1.1, Gn[1] + ddz * 1.1, .12, 1.1, gry, 1.5);
      makeGateLeaf(Gs[0], Gs[1], -2.2, gry - 1.1);    // hoja abierta hacia adentro del campo

      // palenques (donde se ata el caballo para montar) en el medio del redondel
      for (const k of [-1, 0, 1]){
        const px = CEN[0] + k * 9 * .99, pz = CEN[1] + k * 9 * .1;
        poles.add(px, 0, pz, .42, k ? 2.0 : 2.4, .42, 0, '#4b3220');
        trims.add(px, k ? 1.85 : 2.25, pz, .5, .12, .12, 0, '#5a3d26');
        addCol(px - .25, pz - .25, px + .25, pz + .25, 2.4);
      }
      // palco del locutor y el jurado (madera, sobre pilotes, techito de chapa, bocinas)
      {
        const [px, pz] = P(.31, .3), pg = group(px, pz, gry + Math.PI / 2);   // mira hacia el redondel (+z local)
        const WD = '#7a5233', WD2 = '#5e3e25';
        for (const sx of [-1.4, 1.4]) for (const sz of [-1.2, 1.2]) bx(pg, sx, 0, sz, .18, 4.6, .18, WD2);
        bx(pg, 0, 2.0, 0, 3.2, .14, 2.8, WD);
        for (const y of [2.5, 2.95]) { bx(pg, 0, y, 1.36, 3.0, .08, .06, WD); bx(pg, -1.45, y, 0, .06, .08, 2.6, WD); bx(pg, 1.45, y, 0, .06, .08, 2.6, WD); }
        boxIn(pg, 0, 4.7, 0, 3.6, .07, 3.2, '#9aa1a6', .12);
        for (let k = 0; k < 7; k++) bx(pg, 2.05, k * .3, -1.0 + k * .08, .5, .05, .22, WD);                  // escalera
        poleIn(pg, [2.3, 0, -1.0], [1.55, 2.1, -.4], .04, WD2); poleIn(pg, [1.8, 0, -1.0], [1.05, 2.1, -.4], .04, WD2);
        bx(pg, 0, 2.14, -.4, 1.6, .75, .5, WD2);                                                              // mesa del locutor
        cylIn(pg, -1.25, 5.3, 1.1, .05, 1.2, '#8c9196');
        for (const a of [-.5, .5]) { const bo = new THREE.Mesh(new THREE.CylinderGeometry(.24, .07, .5, 10), lam({ color: 0xd9d9d4 })); bo.position.set(-1.25 + Math.sin(a) * .2, 5.7, 1.1 + .1); bo.rotation.set(Math.PI / 2 - .2, 0, a); pg.add(bo); }
        addColOBB(px, pz, 1.6, 1.4, gry + Math.PI / 2, 4.8);
      }
      // bancos de tablones afuera del alambrado para mirar la jineteada
      for (const t of [.52, .6, .68]){
        const [qx, qz] = P(.205, t), bg = group(qx, qz, gry + Math.PI / 2);
        bx(bg, 0, .42, 0, 3.4, .07, .38, '#8a6240'); for (const sx of [-1.4, 1.4]) bx(bg, sx, 0, 0, .1, .42, .32, '#5e3e25');
        addColOBB(qx, qz, 1.7, .2, gry + Math.PI / 2, .5);
      }

      // ---- cantina y salón comedor de La Posta (x 235.8..243.8, z -1145.85..-1131.25) ----
      // Modelado fiel por dentro y por fuera según fotos desde el portón del fondo y desde el parrillero
      {
        const WOOD = '#7c5534';
        {
        const GX = 239.8, GZ = -1138.55, g = group(GX, GZ, 0);
        const W = 8.0, L = 14.6, HW = W / 2, HL = L / 2, H = 4.55, PEAK = 6.10, WT = .18;
        const WALL = '#e5e2d9', ZOC = '#8b8378', ROOF = '#8d9297', ROOF_IN = '#757b81', TRUSS = '#4c5055';
        const GREEN = '#175c2a', GREEN_L = '#1e6e34', RED = '#8f1c1c', RED_D = '#751515';
        const BRK = '#94513a', BRK2 = '#7a3f2b', TBL_WOOD = '#b37e4c', TBL_D = '#6e4526', IRON = '#23262a';

        // Helper para unir piezas simples en una única geometría instanciable (60 FPS en PC y celular)
        const mergeGeos = (geos) => {
          const pos = [], norm = [];
          for (const src of geos) {
            const gi = src.index ? src.toNonIndexed() : src;
            const pa = gi.attributes.position.array, na = gi.attributes.normal.array;
            for (let i = 0; i < pa.length; i++) { pos.push(pa[i]); norm.push(na[i]); }
            if (gi !== src) gi.dispose();
            src.dispose();
          }
          const out = new THREE.BufferGeometry();
          out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          out.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
          return out;
        };
        const mkBox = (sx, sy, sz, tx, ty, tz, rx = 0, ry = 0, rz = 0) => {
          const b = new THREE.BoxGeometry(sx, sy, sz);
          if (rx) b.rotateX(rx);
          if (ry) b.rotateY(ry);
          if (rz) b.rotateZ(rz);
          b.translate(tx, ty, tz);
          return b;
        };

        // Luz interior cálida/neutra (sin sombras para no recargar)
        const ilight = new THREE.PointLight(0xfff7ea, 1.4, 26);
        ilight.position.set(0, H - .25, 0);
        g.add(ilight);
        (ctx.staticLights ||= []).push(ilight);

        // Piso de cemento gastado caminable + manchones sutiles
        bx(g, 0, 0, 0, W + .3, .06, L + .3, '#8b8479');
        for (const [px, pz, pw, pd, col] of [
          [-1.5, -3.2, 2.6, 3.4, '#7d766b'], [1.8, 1.4, 2.4, 3.8, '#817a6f'], [0, 5.2, 5.4, 2.2, '#787166'],
        ]) bx(g, px, .055, pz, pw, .01, pd, col);
        addFloor(GX - HW - .15, GZ - HL - .15, GX + HW + .15, GZ + HL + .15, .06);

        // Helper de pared con zócalo exterior gris (las aberturas de puertas/ventanas quedan libres)
        const wallZ = (x, z0, z1, y0 = 0, y1 = H, extSide = 1) => {
          const len = z1 - z0, zc = (z0 + z1) / 2;
          bx(g, x, y0, zc, WT, y1 - y0, len, WALL);
          if (y0 < .05) bx(g, x + extSide * (WT / 2 + .015), 0, zc, .03, .45, len, ZOC);
        };
        const wallX = (z, x0, x1, y0 = 0, y1 = H, extSide = 1) => {
          const len = x1 - x0, xc = (x0 + x1) / 2;
          bx(g, xc, y0, z, len, y1 - y0, WT, WALL);
          if (y0 < .05) bx(g, xc, 0, z + extSide * (WT / 2 + .015), len, .45, .03, ZOC);
        };

        // ---- Pared Norte (lz = -HL = -7.3): portón corredizo doble verde del fondo + tímpano ----
        wallX(-HL, -HW + WT / 2, -1.8, 0, H, -1);
        wallX(-HL, 1.8, HW - WT / 2, 0, H, -1);
        wallX(-HL, -1.8, 1.8, 3.10, H, -1);
        // Riel superior largo del portón corredizo + 4 carros colgantes
        bx(g, 0, 3.18, -HL + .14, 5.4, .07, .08, GREEN);
        for (const hx of [-1.45, -.35, .35, 1.45]) bx(g, hx, 3.06, -HL + .14, .07, .22, .06, IRON);
        // Dos hojas verdes con listones verticales, marco y cruces en X
        for (const s of [-1, 1]) {
          const px = s * .90;
          bx(g, px, .04, -HL + .06, 1.76, 3.04, .06, GREEN);
          for (let kx = -.68; kx <= .69; kx += .23) bx(g, px + kx, .06, -HL + .10, .03, 2.98, .02, '#10461e');
          for (const ry of [.08, 1.54, 3.00]) bx(g, px, ry, -HL + .10, 1.76, .08, .04, GREEN_L);
          for (const ex of [-.84, .84]) bx(g, px + ex, .04, -HL + .10, .08, 3.04, .04, GREEN_L);
          for (const cy of [.81, 2.27]) {
            poleIn(g, [px - .80, cy - .64, -HL + .10], [px + .80, cy + .64, -HL + .10], .032, GREEN_L);
            poleIn(g, [px - .80, cy + .64, -HL + .10], [px + .80, cy - .64, -HL + .10], .032, GREEN_L);
          }
        }
        bx(g, 0, 1.15, -HL + .12, .22, .35, .04, IRON);   // cerrojo central

        // ---- Pared Sur (lz = +HL = +7.3): detrás del parrillero ----
        wallX(HL, -HW + WT / 2, HW - WT / 2, 0, H, 1);

        // Tímpanos triangulares blancos en Norte y Sur (y = H .. PEAK)
        {
          const sh = new THREE.Shape();
          sh.moveTo(-HW, 0); sh.lineTo(HW, 0); sh.lineTo(0, PEAK - H); sh.closePath();
          const gabGeo = new THREE.ExtrudeGeometry(sh, { depth: WT, bevelEnabled: false });
          for (const gz of [-HL - WT / 2, HL - WT / 2]) {
            const gm = new THREE.Mesh(gabGeo, lam({ color: WALL }));
            gm.position.set(0, H, gz); gm.castShadow = gm.receiveShadow = true; g.add(gm);
          }
        }

        // ---- Pared Oeste (lx = -HW = -4.0, da a las mesas de afuera): puerta abierta + 2 puertitas al fondo + freezer ----
        wallZ(-HW, -HL - WT / 2, 1.8, 0, H, -1);
        wallZ(-HW, 1.8, 3.0, 2.22, H, -1);
        wallZ(-HW, 3.0, HL + WT / 2, 0, H, -1);
        bx(g, -HW, 2.18, 2.4, .22, .06, 1.24, GREEN);
        for (const pz of [1.80, 3.00]) bx(g, -HW, 0, pz, .22, 2.22, .06, GREEN);
        {
          const dl = new THREE.Group();
          dl.position.set(-HW + .15, 0, 3.00);
          dl.rotation.y = .10;
          g.add(dl);
          bx(dl, 0, .02, .56, .05, 2.16, 1.12, GREEN_L);
          bx(dl, .028, 1.05, .56, .02, .06, 1.04, GREEN);
          bx(dl, .028, 1.08, 1.02, .03, .14, .06, '#cfd4d8');
        }
        signIn(g, 'CANTINA', -HW - .12, 2.75, 2.4, 1.8, .40, '#7a3b22', '#f3e6c8', -Math.PI / 2);
        // Dos puertitas verdes angostas cerca de la esquina del portón (foto desde parrillero, izquierda)
        for (const dz of [-5.6, -4.3]) {
          bx(g, -HW + .10, 0, dz, .04, 2.10, .82, GREEN);
          bx(g, -HW + .125, 1.38, dz, .02, .26, .20, '#ffffff');
          bx(g, -HW + .13, 1.38, dz, .02, .18, .12, '#1c4d8c');
          bx(g, -HW + .125, 1.02, dz + .30, .03, .08, .04, IRON);
        }
        // Freezer horizontal blanco + bidón azul en esquina SO (foto desde portón, derecha al fondo)
        bx(g, -HW + .45, .06, 4.95, .70, .86, 1.48, '#f0f1ef');
        bx(g, -HW + .45, .92, 4.95, .72, .06, 1.50, '#ffffff');
        cylIn(g, -HW + .45, .28, 6.00, .17, .44, '#1b5bb8');

        // ---- Pared Este (lx = +HW = +4.0, da al campo): 2 ventanales con postigo abierto + puerta abierta + ventanita ----
        wallZ(HW, -HL - WT / 2, -4.2, 0, H, 1);
        for (const [w0, w1] of [[-4.2, -1.8], [-0.8, 1.6]]) {
          wallZ(HW, w0, w1, 0, 1.15, 1);
          wallZ(HW, w0, w1, 2.30, H, 1);
          const wm = (w0 + w1) / 2, ww = w1 - w0;
          bx(g, HW, 1.15, wm, .20, .05, ww, GREEN);
          bx(g, HW, 2.27, wm, .20, .05, ww, GREEN);
          for (const ez of [w0, w1]) bx(g, HW, 1.15, ez, .20, 1.15, .05, GREEN);
          const aw = new THREE.Group();
          aw.position.set(HW + .08, 2.27, wm);
          aw.rotation.z = .88;   // abierta hacia afuera ~50°
          g.add(aw);
          const lh = 1.12, lw = ww - .08;
          bx(aw, 0, -lh, 0, .05, lh, lw, GREEN_L);
          // marco perimetral y travesaños visibles desde adentro y afuera (como en las fotos)
          for (const ez of [-lw / 2 + .04, 0, lw / 2 - .04]) bx(aw, -.028, -lh, ez, .03, lh, .07, GREEN);
          for (const ey of [-lh, -.07]) bx(aw, -.028, ey, 0, .03, .07, lw, GREEN);
          poleIn(g, [HW + .06, 1.18, wm - ww * .38], [HW + .08 + lh * Math.sin(.88), 2.27 - lh * Math.cos(.88), wm - ww * .38], .014, '#cfd4d8');
          poleIn(g, [HW + .06, 1.18, wm + ww * .38], [HW + .08 + lh * Math.sin(.88), 2.27 - lh * Math.cos(.88), wm + ww * .38], .014, '#cfd4d8');
        }
        wallZ(HW, -1.8, -0.8, 0, H, 1);
        wallZ(HW, 1.6, 2.6, 0, H, 1);
        wallZ(HW, 2.6, 3.8, 2.22, H, 1);   // puerta este abierta
        wallZ(HW, 3.8, 4.6, 0, H, 1);
        wallZ(HW, 4.6, 5.4, 0, 1.15, 1);   // ventanita junto al parrillero
        wallZ(HW, 4.6, 5.4, 2.15, H, 1);
        for (let rz = 4.72; rz <= 5.28; rz += .18) bx(g, HW, 1.15, rz, .03, 1.0, .03, IRON);
        wallZ(HW, 5.4, HL + WT / 2, 0, H, 1);
        bx(g, HW, 2.18, 3.2, .22, .06, 1.24, GREEN);
        for (const pz of [2.60, 3.80]) bx(g, HW, 0, pz, .22, 2.22, .06, GREEN);
        {
          const dr = new THREE.Group();
          dr.position.set(HW - .15, 0, 3.80);
          dr.rotation.y = -.10;
          g.add(dr);
          bx(dr, 0, .02, .56, .05, 2.16, 1.12, GREEN_L);
          bx(dr, -.028, 1.05, .56, .02, .06, 1.04, GREEN);
          bx(dr, -.028, 1.08, 1.02, .03, .14, .06, '#cfd4d8');
        }
        // 2 matafuegos rojos + luz de emergencia vertical en pared este
        for (const mz of [-5.8, 2.15]) {
          bx(g, HW - .12, 1.48, mz, .03, .42, .34, '#ffffff');
          bx(g, HW - .13, 1.82, mz, .03, .08, .34, '#c8221c');
          cylIn(g, HW - .22, 1.38, mz, .095, .48, '#c8221c');
          bx(g, HW - .22, 1.62, mz, .06, .08, .06, IRON);
        }
        bx(g, HW - .12, 1.88, -5.0, .06, .52, .10, '#dde2e6');   // luz de emergencia

        // ---- Techo a dos aguas de chapa galvanizada + 5 cabriadas metálicas + 4 tubos fluorescentes ----
        {
          const sl = Math.hypot(HW + .45, PEAK - H), ang = Math.atan2(PEAK - H, HW), ym = (H + PEAK) / 2;
          for (const s of [-1, 1]) {
            const rp = new THREE.Mesh(new THREE.BoxGeometry(sl, .07, L + .7), lam({ color: ROOF, side: THREE.DoubleSide }));
            rp.position.set(s * (HW / 2 + .12), ym + .04, 0); rp.rotation.z = -s * ang; rp.castShadow = rp.receiveShadow = true; g.add(rp);
            const ri = new THREE.Mesh(new THREE.BoxGeometry(sl - .1, .03, L + .2), lam({ color: ROOF_IN }));
            ri.position.set(s * (HW / 2 + .10), ym - .01, 0); ri.rotation.z = -s * ang; g.add(ri);
          }
          for (const px of [-2.8, -1.4, 0, 1.4, 2.8]) {
            const py = PEAK - Math.abs(px) / HW * (PEAK - H) - .06;
            bx(g, px, py, 0, .06, .07, L + .2, TRUSS);
          }
          for (const tz of [-6.0, -3.0, 0, 3.0, 6.0]) {
            poleIn(g, [-HW + .1, H - .02, tz], [HW - .1, H - .02, tz], .028, TRUSS);
            poleIn(g, [-HW + .1, H - .02, tz], [0, PEAK - .05, tz], .028, TRUSS);
            poleIn(g, [HW - .1, H - .02, tz], [0, PEAK - .05, tz], .028, TRUSS);
            poleIn(g, [0, H - .02, tz], [0, PEAK - .05, tz], .022, TRUSS);
            for (const s of [-1, 1]) {
              poleIn(g, [s * 1.9, H - .02, tz], [s * 1.9, H + (PEAK - H) * .52, tz], .02, TRUSS);
              poleIn(g, [0, H - .02, tz], [s * 1.9, H + (PEAK - H) * .52, tz], .018, TRUSS);
            }
          }
          const tubeMat = new THREE.MeshBasicMaterial({ color: 0xf7fbff });
          for (const lx of [-1.75, 1.75]) for (const lz of [-3.4, 1.6]) {
            bx(g, lx, H - .12, lz, .22, .05, 1.55, '#cfd4d8');
            const tb = new THREE.Mesh(new THREE.BoxGeometry(.16, .035, 1.48), tubeMat);
            tb.position.set(lx, H - .14, lz); g.add(tb);
          }
        }

        // ---- Zona Parrillero y Barra Roja (extremo Sur, lz = +4.2..+7.2) ----
        bx(g, .92, .06, 4.55, 5.92, .96, .68, RED);
        bx(g, .92, 1.02, 4.55, 6.04, .07, .80, TBL_D);
        bx(g, -1.65, 1.09, 4.55, .36, .34, .36, '#1a1c1e');

        // Parrillero grande rojo con boca negra, parrilla, brasas, split AC y chimenea de ladrillo
        bx(g, .70, .06, 6.60, 5.80, .86, 1.18, RED);
        bx(g, .70, 2.02, 6.60, 5.80, 1.04, 1.18, RED_D);
        for (const sx of [-1.95, 3.35]) bx(g, sx, .92, 6.60, .48, 1.10, 1.18, RED);
        bx(g, .70, .92, 6.68, 4.85, 1.10, .96, '#17171a');
        bx(g, .70, 1.94, 6.02, 5.05, .14, .12, IRON);
        bx(g, .70, .92, 6.62, 4.65, .05, .86, '#343638');
        for (let kx = -1.5; kx <= 2.9; kx += .24) bx(g, kx, .97, 6.62, .025, .025, .84, IRON);
        bx(g, .2, .94, 6.62, 1.5, .03, .45, '#d94e1f');
        bx(g, .70, 2.58, 5.96, 1.25, .32, .22, '#ede8d8');   // split AC blanco/crema
        bx(g, .70, 2.60, 5.84, 1.15, .06, .03, '#b8b3a4');
        bx(g, .70, 3.06, 6.58, 1.15, 3.74, .85, BRK);       // chimenea ladrillo
        bx(g, .70, 6.80, 6.58, 1.32, .12, 1.02, BRK2);

        // Armario oscuro al lado del parrillero (lx = -3.4..-2.25) con 3 repasadores blancos colgados
        bx(g, -2.85, .06, 6.62, 1.10, 2.15, .98, '#462317');
        bx(g, -2.85, 2.22, 6.08, 1.06, .05, .05, IRON);
        for (const tx of [-3.12, -2.85, -2.58]) bx(g, tx, 1.82, 6.05, .20, .38, .02, '#efefef');

        // ---- 2 Mesas largas de tablones con caballetes (lx = ±1.68, lz = -4.1..+1.5) ----
        for (const mx of [-1.68, 1.68]) {
          bx(g, mx, .74, -1.3, .88, .06, 5.60, TBL_WOOD);
          for (const dx of [-.22, .22]) bx(g, mx + dx, .795, -1.3, .018, .012, 5.60, TBL_D);
          for (const tz of [-3.7, -1.3, 1.1]) {
            bx(g, mx, .68, tz, .80, .06, .08, TBL_WOOD);
            for (const s of [-1, 1]) poleIn(g, [mx + s * .38, .06, tz], [mx + s * .10, .70, tz], .038, TBL_D);
            bx(g, mx, .24, tz, .62, .05, .05, TBL_D);
          }
        }

        // ---- Geometrías instanciadas: 24 sillas azules + 4 banquetas + 4 ventiladores de pared ----
        {
          const cParts = [
            mkBox(.42, .04, .42, 0, .44, 0),
            mkBox(.40, .40, .05, 0, .65, -.19, -.10),
            mkBox(.045, .44, .045, -.17, .22, -.17), mkBox(.045, .44, .045, .17, .22, -.17),
            mkBox(.045, .44, .045, -.17, .22, .17),  mkBox(.045, .44, .045, .17, .22, .17),
          ];
          const chairMesh = new THREE.InstancedMesh(mergeGeos(cParts), lam({ color: '#1674cc' }), 24);
          chairMesh.castShadow = chairMesh.receiveShadow = true;
          const dObj = new THREE.Object3D();
          let ci = 0;
          for (const mx of [-1.68, 1.68]) {
            for (const side of [-1, 1]) {
              for (let k = 0; k < 6; k++) {
                dObj.position.set(mx + side * (.60 + r(-.03, .03)), .06, -3.55 + k * .90 + r(-.04, .04));
                dObj.rotation.set(0, (side > 0 ? -Math.PI / 2 : Math.PI / 2) + r(-.14, .14), 0);
                dObj.updateMatrix();
                chairMesh.setMatrixAt(ci++, dObj.matrix);
              }
            }
          }
          g.add(chairMesh);
        }
        {
          const sParts = [mkBox(.34, .05, .34, 0, .68, 0)];
          for (const sx of [-.14, .14]) for (const sz of [-.14, .14]) sParts.push(mkBox(.045, .68, .045, sx, .34, sz));
          for (const sz of [-.14, .14]) sParts.push(mkBox(.28, .04, .04, 0, .24, sz));
          const stoolMesh = new THREE.InstancedMesh(mergeGeos(sParts), lam({ color: '#9c6e42' }), 4);
          stoolMesh.castShadow = stoolMesh.receiveShadow = true;
          const dObj = new THREE.Object3D();
          [-1.5, .1, 1.6, 3.0].forEach((sx, idx) => {
            dObj.position.set(sx, .06, 3.68 + r(-.05, .05));
            dObj.rotation.set(0, r(-.2, .2), 0);
            dObj.updateMatrix();
            stoolMesh.setMatrixAt(idx, dObj.matrix);
          });
          g.add(stoolMesh);
        }
        {
          const cage = new THREE.TorusGeometry(.30, .022, 6, 16);
          const fParts = [
            mkBox(.08, .22, .08, 0, 0, 0),
            mkBox(.05, .05, .34, 0, .06, .16, -.22),
            mkBox(.12, .12, .16, 0, .14, .32),
            cage.clone().translate(0, .14, .42),
            mkBox(.48, .08, .02, 0, .14, .40, 0, 0, .5),
            mkBox(.08, .48, .02, 0, .14, .40, 0, 0, .5),
          ];
          cage.dispose();
          const fanMesh = new THREE.InstancedMesh(mergeGeos(fParts), lam({ color: '#1e2125' }), 4);
          const dObj = new THREE.Object3D();
          [[-HW + .10, -3.0, Math.PI / 2], [-HW + .10, 1.3, Math.PI / 2], [HW - .10, -4.7, -Math.PI / 2], [HW - .10, 2.1, -Math.PI / 2]].forEach(([fx, fz, ry], idx) => {
            dObj.position.set(fx, 2.85, fz);
            dObj.rotation.set(0, ry, 0);
            dObj.updateMatrix();
            fanMesh.setMatrixAt(idx, dObj.matrix);
          });
          g.add(fanMesh);
        }

        // ---- Colisiones limpias (dejan totalmente transitables las 2 puertas abiertas y pasillos) ----
        addCol(GX - HW - .12, GZ - HL - .12, GX + HW + .12, GZ - HL + .12, PEAK);   // pared norte (portón)
        addCol(GX - HW - .12, GZ + HL - .12, GX + HW + .12, GZ + HL + .12, PEAK);   // pared sur
        addCol(GX - HW - .12, GZ - HL, GX - HW + .12, GZ + 1.75, H);                // pared oeste norte (hasta puerta)
        addCol(GX - HW - .12, GZ + 3.05, GX - HW + .12, GZ + HL, H);                // pared oeste sur (desde puerta)
        addCol(GX + HW - .12, GZ - HL, GX + HW + .12, GZ + 2.55, H);                // pared este norte (hasta puerta)
        addCol(GX + HW - .12, GZ + 3.85, GX + HW + .12, GZ + HL, H);                // pared este sur (desde puerta)
        addCol(GX - 2.08, GZ + 4.18, GX + 3.92, GZ + 4.92, 1.15);                    // barra roja
        addCol(GX - 2.25, GZ + 6.00, GX + 3.65, GZ + 7.20, 3.1);                    // parrillero
        addCol(GX - 3.45, GZ + 6.10, GX - 2.25, GZ + 7.15, 2.2);                    // armario
        addCol(GX - HW + .10, GZ + 4.18, GX - HW + .82, GZ + 5.72, 1.0);            // freezer
        for (const mx of [-1.68, 1.68]) addCol(GX + mx - .52, GZ - 4.15, GX + mx + .52, GZ + 1.55, .82);
        mapRects.push([GX - HW - .15, GZ - HL - .15, GX + HW + .15, GZ + HL + .15, ROOF]);
      }
        // mesas afuera, a la sombra, entre el galpón y el camino
        for (const [tx, tz] of [[230.5, -1146], [230.5, -1139], [230.5, -1132], [233.5, -1125]]){
          const tg = group(tx, tz, r(-.1, .1));
          bx(tg, 0, .72, 0, .9, .06, 2.4, WOOD); for (const s of [-1, 1]) bx(tg, 0, 0, s * 1.0, .7, .72, .08, '#5e3e25');
          for (const s of [-1, 1]) bx(tg, s * .75, .42, 0, .3, .05, 2.4, WOOD);
          addCol(tx - .5, tz - 1.2, tx + .5, tz + 1.2, .78);
        }
        // palenque de atar caballos (barandal de palo) y mástil con la bandera argentina frente al galpón
        poles.add(229.5, 0, -1118, .2, 1.2, .2, 0, '#5a3d26'); poles.add(229.5, 0, -1112, .2, 1.2, .2, 0, '#5a3d26');
        trims.add(229.5, 1.05, -1115, .12, .12, 6.4, 0, '#6b4a2d'); addCol(229.35, -1118.2, 229.65, -1111.8, 1.2);
        poleIn(lg, [234, 0, -1155.5], [234, 8.5, -1155.5], .05, '#c8cdd1'); addCol(233.85, -1155.65, 234.15, -1155.35, 8.5);
        if (typeof document !== 'undefined'){
          const cv = document.createElement('canvas'); cv.width = 96; cv.height = 60; const c = cv.getContext('2d');
          c.fillStyle = '#74acdf'; c.fillRect(0, 0, 96, 60); c.fillStyle = '#ffffff'; c.fillRect(0, 20, 96, 20);
          c.fillStyle = '#f6b40e'; c.beginPath(); c.arc(48, 30, 6, 0, Math.PI * 2); c.fill();
          const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
          const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .95), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
          fl.position.set(234.75, 7.95, -1155.5); lg.add(fl);
        }
      }

      // ---- baños (edificio real: x 223.3..228.4, z -1104.8..-1097.9) ----
      {
        const BX = 225.85, BZ = -1101.35, g = group(BX, BZ, 0);
        const WALL = '#efeae0';
        bx(g, 0, 0, 0, 5.1, 2.7, 6.9, WALL); bx(g, 0, 0, 0, 5.16, .5, 6.96, '#4f7f8f');   // paredes y zócalo
        boxIn(g, 0, 2.95, 0, 5.6, .07, 7.4, '#a3abb1', 0, .1);                          // techo de chapa a un agua
        bx(g, 0, 2.7, 0, 5.1, .2, 6.9, '#d9d3c6');
        // dos puertas mirando al galpón y al campo (este): damas y caballeros, con su cartelito y ventiluz arriba
        for (const [z, txt] of [[-1.7, 'DAMAS'], [1.7, 'CABALLEROS']]){
          bx(g, 2.57, 0, z, .05, 2.05, .9, '#3f6b7c');
          signIn(g, txt, 2.6, 2.3, z, 1.1, .26, '#ffffff', '#1d3a4a', Math.PI / 2);
          bx(g, 2.57, 2.05, z + (z < 0 ? -1.15 : 1.15), .05, .3, .6, '#38434b');
        }
        bx(g, 2.75, .8, 0, .45, .12, .9, '#d8d8d2'); bx(g, 2.75, 0, 0, .3, .8, .3, '#c9c9c3');   // pileta para lavarse las manos
        // tanque de agua negro arriba
        bx(g, -1.2, 2.8, -2.0, 1.4, .15, 1.4, '#8a8f93');
        { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.62, .55, 1.25, 16), lam({ color: 0x1c1d1f })); tk.position.set(-1.2, 3.58, -2.0); tk.castShadow = true; g.add(tk);
          const tp = new THREE.Mesh(new THREE.CylinderGeometry(.3, .62, .2, 16), lam({ color: 0x1c1d1f })); tp.position.set(-1.2, 4.3, -2.0); g.add(tp); }
        addCol(BX - 2.6, BZ - 3.5, BX + 2.6, BZ + 3.5, 4.4);
        mapRects.push([223.3, -1104.8, 228.4, -1097.9, '#a3abb1']);
      }

      mapLabels.push([CEN[0], CEN[1], 'C. T. La Posta']);
    }
  }
}
