// Tres manzanas entre la Gran Av. 25 de Mayo y Buenos Aires, de Bv. Lavalle a Dr. Brunet (fotos de Street View del usuario, jun 2026).
// · Manzana 1 (Bv. Lavalle / 25 de Mayo / San Luis / Buenos Aires): playón de acopio con galpón parabólico abierto y tractor, galpón de chapa
//   con techo oxidado, galpones chicos, silo con noria, tranquera blanca, maquinaria (sembradora con lona verde, cabezal rojo, cisterna),
//   pinar en la esquina de San Luis, galpón parabólico de ladrillo con portones blancos sobre San Luis, casa de ladrillo de la esquina
//   San Luis y Buenos Aires, camiones viejos, tapial premoldeado con portón oxidado, casa rodante, corralón con leña y la casa de pilares
//   de ladrillo con reja y el cerco de ligustro con fotinias de la esquina de Bv. Lavalle.
// · Manzana 2 (San Luis / 25 de Mayo / Jujuy / Buenos Aires): distribuidora de bebidas (galpón blanco con nave abierta y columnas
//   reticuladas), baldío con palmera, casita de galería amarilla, casa moderna de piedra, casa de ladrillo con arcos, galpón parabólico
//   blanco con paño de ladrillo en la esquina de 25 de Mayo, cerco de chapa verde con sauce, casas de galería, la casita vieja de la
//   esquina de Jujuy, casa de ladrillo con reja negra, baldío, casa con pileta y pérgola y la casa moderna pegada al galpón.
// · Manzana 3 (Jujuy / 25 de Mayo / Dr. Brunet / Buenos Aires): tapial de ladrillo con columnas de hormigón y molino, casa crema con
//   tanque, fila de casitas blancas sobre Jujuy, casa moderna beige, pórtico de hormigón, baldío con obra (platea y malla naranja),
//   casa blanca con portón de madera, cerco de ligustro y la casa antigua blanca de zócalo gris de la esquina Dr. Brunet y Buenos Aires.
//
// PROFUNDIDADES (sin parpadeos): ninguna cara comparte plano con otra.
// · Pisos en capas separadas al menos 8 mm: pasto base -0.040, lotes -0.032, tierra -0.024, cemento -0.016, detalles -0.008
//   (todo debajo de ROAD_Y = 0.015). En veredas de hormigón: pasto 0.215 (-> 0.110) y caminos/entradas 0.235 (-> 0.130), lejos de las esquinas.
// · Zócalos, aberturas, marcos, pilares y portones sobresalen 2-6 cm de su pared; las piezas que se tocan se meten una dentro de otra.
// · Techos con caras propias (sin tapas): el muro de la cumbrera queda 1 cm debajo del techo y paralelo a él.
export function buildManzanas25MayoOeste(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, gableIn, hipIn, poleIn, flat, textTex, colLocal,
    addCol, addColOBB, addFloor, addTree, addPalm, addBush, addPine,
    trunks, crowns, poles, trims, tallGrass, AUTUMN,
    plazaRects,
  } = ctx;
  const PI = Math.PI;

  // sin casas, patios ni árboles automáticos en las tres manzanas (incluye las banquinas de las calles de ripio)
  plazaRects.push([-483, -331.5, -394.5, -247], [-483, -238, -398, -153], [-483, -137, -398, -55.5]);

  // RNG determinista (todos los jugadores ven lo mismo)
  let seed = 0x25b0a51e;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rr = (a, b) => a + rng() * (b - a);
  const pk = arr => arr[Math.floor(rng() * arr.length)];

  // ======================================================================
  // TEXTURAS (canvas, en metros reales con UV escaladas)
  // ======================================================================
  const makeTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return t;
  };
  const brickPaint = (base, cols, mortar) => (cx, w, h) => {
    cx.fillStyle = mortar; cx.fillRect(0, 0, w, h);
    let s2 = 97; const r2 = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) { cx.fillStyle = cols[Math.floor(r2() * cols.length)]; cx.fillRect(px + off + 1, py + 1, 18, 6); }
    }
  };
  // 128 px = 1.0 m de ancho x 0.5 m de alto (8 hiladas)
  const TEX = {
    brick: makeTex(128, 64, brickPaint('#94543b', ['#9a553a', '#8a4a33', '#a8613f', '#7f452f', '#9c5c43'], '#b8aa98')),
    brickOld: makeTex(128, 64, brickPaint('#8b5a45', ['#8e5641', '#7b4a39', '#996150', '#6f4536', '#a16d58'], '#a89a88')),
    chapa: makeTex(64, 64, (cx, w, h) => {   // chapa acanalada: 1 m = 8 canales
      for (let px = 0; px < w; px++) { const k = Math.sin(px / w * PI * 16); const v = 200 + k * 26; cx.fillStyle = `rgb(${v},${v + 4},${v + 8})`; cx.fillRect(px, 0, 1, h); }
    }),
    stone: makeTex(128, 128, (cx, w, h) => {   // piedra laja beige en placas
      cx.fillStyle = '#9b8c78'; cx.fillRect(0, 0, w, h);
      let s2 = 331; const r2 = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
      for (let py = 0; py < h; py += 16) for (let px = -(py % 32); px < w; px += 26 + Math.floor(r2() * 14)) {
        const c = ['#c9b79b', '#d6c6aa', '#bfa98a', '#e0d2b8', '#b49e80'][Math.floor(r2() * 5)];
        cx.fillStyle = c; cx.fillRect(px + 1, py + 1, 24 + Math.floor(r2() * 12), 14);
      }
    }),
    premold: makeTex(64, 64, (cx, w, h) => {   // placa premoldeada (1 m): hormigón gris con juntas horizontales cada 0.5 m
      cx.fillStyle = '#9fa09b'; cx.fillRect(0, 0, w, h);
      cx.fillStyle = '#8a8b86'; cx.fillRect(0, 31, w, 2); cx.fillRect(0, 63, w, 1);
    }),
  };
  const matCache = new Map();
  const tmat = (tex, col = '#ffffff') => {
    const k = tex.uuid + col; if (!matCache.has(k)) matCache.set(k, new THREE.MeshLambertMaterial({ map: tex, color: col })); return matCache.get(k);
  };
  // caja con UV en metros (tu x tv metros por repetición)
  const uvBox = (sx, sy, sz, tu, tv) => {
    const g = new THREE.BoxGeometry(sx, sy, sz), uv = g.attributes.uv;
    const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tu, uv.getY(i) * dims[f][1] / tv); }
    return g;
  };

  // ======================================================================
  // MARCOS LOCALES POR FRENTE
  // local: z = 0 es la línea municipal, +z hacia la calle, -z hacia adentro del lote; +x = la derecha de quien mira desde la calle
  // (el orden de las fotos). Los giros son múltiplos de 90°.
  // ======================================================================
  const mine = [];   // grupos propios (para chequear profundidades)
  const mkF = (ox, oz, ry) => {
    const g = group(ox, oz, ry); mine.push(g);
    const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry));
    const W = (x, z) => [ox + x * c + z * s, oz - x * s + z * c];
    return { g, ry, W };
  };
  // caja por extremos locales
  const B = (F, x0, x1, z0, z1, y0, y1, col) => bx(F.g, (x0 + x1) / 2, y0, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), col);
  // caja con textura por extremos locales
  const TB = (F, x0, x1, z0, z1, y0, y1, tex, tu, tv, col) => {
    const sx = Math.abs(x1 - x0), sy = y1 - y0, sz = Math.abs(z1 - z0);
    const m = new THREE.Mesh(uvBox(sx, sy, sz, tu, tv), tmat(tex, col));
    m.position.set((x0 + x1) / 2, y0 + sy / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; F.g.add(m); return m;
  };
  // piso por extremos locales
  const RC = (F, x0, z0, x1, z1, y, col) => {
    const a = F.W(x0, z0), b = F.W(x1, z1);
    flat.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), y, col);
  };
  // colisión por extremos locales (mapa = color en el minimapa, null = sin mancha)
  const CL = (F, x0, z0, x1, z1, map = null) => colLocal(F.g, Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), map);
  // piezas instanciadas (coordenadas locales -> mundo)
  const TR = (F, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) => { const [X, Z] = F.W(x, z); trims.add(X, y, Z, sx, sy, sz, F.ry + ry, col, rx, rz); };
  const PO = (F, x, z, d, h, col, y = 0) => { const [X, Z] = F.W(x, z); poles.add(X, y, Z, d, h, d, 0, col); };
  const TREE = (F, x, z, s, cols, tcol) => { const [X, Z] = F.W(x, z); addTree(X, Z, s, false, cols, tcol); };
  const PINE = (F, x, z, s) => { const [X, Z] = F.W(x, z); addPine(X, Z, s, 0, rng); };
  const PALM = (F, x, z, s) => { const [X, Z] = F.W(x, z); addPalm(X, Z, s); };
  const BUSH = (F, x, z, s) => { const [X, Z] = F.W(x, z); addBush(X, Z, s); };
  const GRASS = (F, x, z, s = 1) => { const [X, Z] = F.W(x, z); tallGrass.add(X, 0, Z, s, s * rr(.7, 1.2), s, rr(0, 6), pk(['#7d8f45', '#8a9a50', '#6f8240', '#99a25c'])); };

  // capas de piso
  const L0 = -0.040, L1 = -0.032, L2 = -0.024, L3 = -0.016, L4 = -0.008, SWG = 0.215, SWP = 0.235;
  const PASTO = '#6a8b40', PASTO2 = '#62843b', SECO = '#86894f', TIERRA = '#8f7a5a', TIERRA2 = '#7d6a4e', CEM = '#b9b5ab', CEM2 = '#a9a59c';

  // ======================================================================
  // PIEZAS DE ARQUITECTURA (en el marco local, frente en z = -sb)
  // ======================================================================
  const TH = .1;   // espesor de chapa/teja de los techos
  // techo a dos aguas con cumbrera paralela a la calle (eje x). h = altura de muro bajo el alero.
  function roofX(F, x0, x1, zf, zb, h, deg, col, wallCol, overZ = .45, overX = .3) {
    const a = deg * PI / 180, ta = Math.tan(a), half = (zf - zb) / 2 + overZ, zm = (zf + zb) / 2;
    const y = h - overZ * ta + TH / (2 * Math.cos(a)) + .01, rise = half * ta, sl = half / Math.cos(a) + .06, L = x1 - x0 + 2 * overX, xc = (x0 + x1) / 2;
    boxIn(F.g, xc, y + rise / 2, zm + half / 2, L, TH, sl, col, a, 0);
    boxIn(F.g, xc, y + rise / 2, zm - half / 2, L, TH, sl, col, -a, 0);
    boxIn(F.g, xc, y + rise + .02, zm, L, .12, .22, col);   // cumbrera
    if (wallCol) gableIn(F.g, xc, h, zm, x1 - x0, (half - overZ) * ta, zf - zb, wallCol);
    return y + rise;
  }
  // techo a dos aguas con cumbrera perpendicular a la calle (eje z): el hastial mira a la calle
  function roofZ(F, x0, x1, zf, zb, h, deg, col, wallCol, overX = .45, overZ = .3) {
    const a = deg * PI / 180, ta = Math.tan(a), half = (x1 - x0) / 2 + overX, xm = (x0 + x1) / 2;
    const y = h - overX * ta + TH / (2 * Math.cos(a)) + .01, rise = half * ta, sl = half / Math.cos(a) + .06, L = zf - zb + 2 * overZ, zc = (zf + zb) / 2;
    boxIn(F.g, xm + half / 2, y + rise / 2, zc, sl, TH, L, col, 0, -a);
    boxIn(F.g, xm - half / 2, y + rise / 2, zc, sl, TH, L, col, 0, a);
    boxIn(F.g, xm, y + rise + .02, zc, .22, .12, L, col);
    if (wallCol) gableIn(F.g, xm, h, zc, zf - zb, (half - overX) * ta, x1 - x0, wallCol, PI / 2);
    return y + rise;
  }
  // techo a cuatro aguas
  function roofHip(F, x0, x1, zf, zb, h, rise, col, over = .45) {
    const sx = x1 - x0 + 2 * over, sz = zf - zb + 2 * over, s = rise / (Math.min(sx, sz) / 2);
    hipIn(F.g, (x0 + x1) / 2, h + .01 - over * s, (zf + zb) / 2, sx, sz, rise, col);
  }
  // losa plana con borde (techo plano)
  function roofFlat(F, x0, x1, zf, zb, h, col, over = .08, parapet = 0, pcol) {
    B(F, x0 - over, x1 + over, zf + over, zb - over, h - .05, h + .16, col);
    if (parapet) {   // carga perimetral (se mete 2 cm en la losa)
      const pc = pcol || col, t = .14;
      B(F, x0 - over - .02, x1 + over + .02, zf + over + .02, zf + over - t, h + .14, h + .16 + parapet, pc);
      B(F, x0 - over - .02, x1 + over + .02, zb - over + t, zb - over - .02, h + .14, h + .16 + parapet, pc);
      B(F, x0 - over - .02, x0 - over + t, zf + over - t + .01, zb - over + t - .01, h + .14, h + .16 + parapet - .01, pc);
      B(F, x1 + over - t, x1 + over + .02, zf + over - t + .01, zb - over + t - .01, h + .14, h + .16 + parapet - .01, pc);
    }
  }
  // techo a un agua (desagua hacia la calle si toStreet)
  function roofShed(F, x0, x1, zf, zb, hFront, hBack, col, over = .35) {
    const run = zf - zb + 2 * over, dy = hBack - hFront, a = Math.atan2(dy, zf - zb), sl = run / Math.cos(a);
    const ym = (hFront + hBack) / 2 + TH / (2 * Math.cos(a)) + .01;
    boxIn(F.g, (x0 + x1) / 2, ym, (zf + zb) / 2, x1 - x0 + 2 * over, TH, sl, col, a, 0);
  }
  // cuña de pared que cierra el triángulo bajo un techo a un agua (1 cm debajo del techo y paralela)
  function wedge(F, x0, x1, zf, zb, y, dh, col) {
    const sh = new THREE.Shape(); sh.moveTo(-zf, 0); sh.lineTo(-zb, 0); sh.lineTo(-zb, dh); sh.lineTo(-zf, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(x0, y, 0);
    const m = new THREE.Mesh(g, ctx.lam({ color: col })); m.castShadow = m.receiveShadow = true; F.g.add(m); return m;
  }
  // abertura (ventana/puerta) apoyada en la cara de una pared frontal en z = zw: sobresale 4 cm, marco 2 cm más afuera
  function win(F, x, y0, w, h, zw, glass = '#2b3640', frame = '#e8e6e0', reja) {
    B(F, x - w / 2 - .06, x + w / 2 + .06, zw + .045, zw - .02, y0 - .06, y0 + h + .06, frame);
    B(F, x - w / 2, x + w / 2, zw + .065, zw - .01, y0, y0 + h, glass);
    if (reja) for (let k = 1; k < Math.round(w / .14); k++) TR(F, x - w / 2 + k * w / Math.round(w / .14), y0, zw + .1, .02, h, .02, reja);
  }
  function door(F, x, w, h, zw, col = '#6b4a2f', frame = '#e8e6e0') {
    B(F, x - w / 2 - .06, x + w / 2 + .06, zw + .065, zw - .02, 0, h + .06, frame);
    B(F, x - w / 2, x + w / 2, zw + .085, zw - .01, .005, h, col);
  }
  // portón de garaje (panel con 3 bandas)
  function garage(F, x, w, h, zw, col = '#f1f1ee') {
    B(F, x - w / 2 - .07, x + w / 2 + .07, zw + .065, zw - .02, 0, h + .08, '#d9d6cf');
    B(F, x - w / 2, x + w / 2, zw + .085, zw - .01, .005, h, col);
    for (let k = 1; k < 4; k++) B(F, x - w / 2 + .05, x + w / 2 - .05, zw + .1, zw + .075, h * k / 4 - .02, h * k / 4 + .02, '#c9c6bf');
  }
  // casa: caja + zócalo + techo + colisión. Devuelve la z de la fachada.
  function house(F, o) {
    const { x0, w, sb, d, h, wall = '#ece8df', tex, tu = 1, tv = .5, zoc, roof = 'x', rc = '#7d8288', deg = 18, rise = 1.6, over = .45, map = '#c9b7a0', parapet = 0, pcol } = o;
    const x1 = x0 + w, zf = -sb, zb = -sb - d;
    if (tex) TB(F, x0, x1, zf, zb, 0, h, tex, tu, tv, o.texCol || '#ffffff'); else B(F, x0, x1, zf, zb, 0, h, wall);
    if (zoc) B(F, x0 - .03, x1 + .03, zf + .03, zb - .03, 0, o.zh || .55, zoc);
    const gw = o.gableCol || wall;
    if (roof === 'x') roofX(F, x0, x1, zf, zb, h, deg, rc, tex ? (o.gableCol || '#e4ded3') : gw, over);
    else if (roof === 'z') roofZ(F, x0, x1, zf, zb, h, deg, rc, tex ? (o.gableCol || '#e4ded3') : gw, over);
    else if (roof === 'hip') roofHip(F, x0, x1, zf, zb, h, rise, rc, over);
    else if (roof === 'flat') roofFlat(F, x0, x1, zf, zb, h, rc, .08, parapet, pcol);
    else if (roof === 'shed') { wedge(F, x0, x1, zf, zb, h, (o.dh || .7), tex ? '#9b6a55' : wall); roofShed(F, x0, x1, zf, zb, h, h + (o.dh || .7), rc, over); }
    CL(F, x0, zf, x1, zb, map);
    return zf;
  }
  // tanque de agua negro sobre torre o techo
  function tank(F, x, z, y0, r = .42, col = '#26292c') {
    const [X, Z] = F.W(x, z);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .92, r * 2.1, 14), ctx.lam({ color: col }));
    m.position.set(x, y0 + r * 1.05, z); m.castShadow = true; F.g.add(m);
    B(F, x - r - .05, x + r + .05, z + r + .05, z - r - .05, y0 - .06, y0 + .02, '#8d8f8c');
    return [X, Z];
  }
  function chimney(F, x, z, y0, h, col = '#9b6b52') { B(F, x - .3, x + .3, z + .3, z - .3, y0, y0 + h, col); B(F, x - .38, x + .38, z + .38, z - .38, y0 + h - .02, y0 + h + .1, '#7f7b74'); }

  // galpón de chapa a dos aguas (eje = 'x' paralelo a la calle o 'z' perpendicular)
  function galpon(F, o) {
    const { x0, x1, zf, zb, h, wall = '#a9b0b4', rc = '#8a5a3c', deg = 12, axis = 'x', map = '#9a9fa3', chapa = true } = o;
    if (chapa) TB(F, x0, x1, zf, zb, 0, h, TEX.chapa, .9, 4, wall); else B(F, x0, x1, zf, zb, 0, h, wall);
    const gcol = o.gableCol || (chapa ? '#b8bec2' : wall);
    if (axis === 'x') roofX(F, x0, x1, zf, zb, h, deg, rc, gcol, .35, .25);
    else roofZ(F, x0, x1, zf, zb, h, deg, rc, gcol, .35, .25);
    CL(F, x0, zf, x1, zb, map);
  }
  // galpón parabólico (techo curvo). axis 'z': el arco mira a la calle (frente en zf); 'x': el arco mira a los costados
  function arch(F, o) {
    const { x0, x1, zf, zb, h, rise, axis = 'z', wall = '#cfd3d5', rc = '#a7adb1', endCol, map = '#9a9fa3' } = o;
    const sg = new THREE.Group(); F.g.add(sg);
    const cx = (x0 + x1) / 2, cz = (zf + zb) / 2;
    sg.position.set(cx, 0, cz);
    // en el subgrupo: el largo va en x, la luz (span) en z
    const len = axis === 'z' ? (zf - zb) : (x1 - x0), span = axis === 'z' ? (x1 - x0) : (zf - zb);
    if (axis === 'z') sg.rotation.y = PI / 2;   // x del subgrupo -> -z local: el extremo +len/2 queda hacia el fondo
    const s = span / 2, Rr = (s * s + rise * rise) / (2 * rise), th = Math.asin(Math.min(1, (s + .3) / Rr)), N = 16;
    const yAt = zz => h + Math.sqrt(Math.max(0, Rr * Rr - zz * zz)) - (Rr - rise);
    // techo curvo (doble cara)
    const v = [], L2x = len / 2 + .3;
    for (let i = 0; i < N; i++) {
      const p0 = -th + 2 * th * i / N, p1 = -th + 2 * th * (i + 1) / N;
      const z0 = Rr * Math.sin(p0), z1 = Rr * Math.sin(p1), y0 = yAt(z0) + .03, y1 = yAt(z1) + .03;
      v.push(-L2x, y0, z0, L2x, y0, z0, L2x, y1, z1, -L2x, y0, z0, L2x, y1, z1, -L2x, y1, z1);
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); rg.computeVertexNormals();
    const rm = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ color: rc, side: THREE.DoubleSide })); rm.castShadow = rm.receiveShadow = true; sg.add(rm);
    // muros largos
    const longTex = o.longTex;
    for (const sd of [-1, 1]) {
      const zz = sd * (s - .08);
      if (longTex && (o.longTexSide === 0 || sd === o.longTexSide)) {
        const m = new THREE.Mesh(uvBox(len, h, .16, 1, .5), tmat(longTex)); m.position.set(0, h / 2, zz); m.castShadow = m.receiveShadow = true; sg.add(m);
      } else {
        const m = new THREE.Mesh(uvBox(len, h, .16, .9, 4), tmat(TEX.chapa, wall)); m.position.set(0, h / 2, zz); m.castShadow = m.receiveShadow = true; sg.add(m);
      }
    }
    // testeros (extremos) con el arco arriba; hueco opcional de portón
    const endShape = (hole) => {
      const sh = new THREE.Shape(); sh.moveTo(-s + .02, 0); sh.lineTo(s - .02, 0); sh.lineTo(s - .02, h);
      for (let i = 1; i < N; i++) { const zz = (s - .02) - 2 * (s - .02) * i / N; sh.lineTo(zz, yAt(zz)); }
      sh.lineTo(-s + .02, h); sh.lineTo(-s + .02, 0);
      if (hole) { const hp = new THREE.Path(); hp.moveTo(hole[0], 0.001); hp.lineTo(hole[1], 0.001); hp.lineTo(hole[1], hole[2]); hp.lineTo(hole[0], hole[2]); hp.lineTo(hole[0], 0.001); sh.holes.push(hp); }
      return sh;
    };
    for (const sd of [-1, 1]) {
      const hole = sd === -1 ? o.frontHole : null;   // el extremo -len/2 es el frente (calle) cuando axis 'z'
      const eg = new THREE.ExtrudeGeometry(endShape(hole), { depth: .14, bevelEnabled: false });
      eg.rotateY(PI / 2); eg.translate(sd < 0 ? -len / 2 + .03 : len / 2 - .03 - .14, 0, 0);
      const em = new THREE.Mesh(eg, new THREE.MeshLambertMaterial({ color: (sd === -1 ? o.frontCol : endCol) || endCol || wall }));
      em.castShadow = em.receiveShadow = true; sg.add(em);
    }
    CL(F, x0, zf, x1, zb, map);
    return sg;
  }

  // ======================================================================
  // CERCOS Y MUROS
  // ======================================================================
  // alambrado: postes + 3 hilos (local)
  function wire(F, xa, za, xb, zb, h = 1.3, col = '#6a533c', colide = true) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 3)), ry = Math.atan2(-(zb - za), xb - xa);
    for (let k = 0; k <= n; k++) { const t = k / n; PO(F, xa + (xb - xa) * t, za + (zb - za) * t, k % n === 0 ? .14 : .1, h + (k % n === 0 ? .12 : 0), col); }
    for (const y of [.35, .72, 1.1]) TR(F, (xa + xb) / 2, y, (za + zb) / 2, L, .016, .016, '#9aa0a4', ry);
    if (colide) { const [X0, Z0] = F.W(xa, za), [X1, Z1] = F.W(xb, zb); addColOBB((X0 + X1) / 2, (Z0 + Z1) / 2, L / 2, .1, Math.atan2(-(Z1 - Z0), X1 - X0), h + .2); }
  }
  // muro sobre la línea (o paralelo a la calle): de xa a xb en z
  function wallX(F, xa, xb, z, h, col, t = .2, tex, tu = 1, tv = .5) {
    if (tex) TB(F, xa, xb, z + t / 2, z - t / 2, 0, h, tex, tu, tv); else B(F, xa, xb, z + t / 2, z - t / 2, 0, h, col);
    CL(F, xa, z + t / 2 + .02, xb, z - t / 2 - .02);
  }
  function wallZ(F, x, za, zb, h, col, t = .2, tex, tu = 1, tv = .5) {
    if (tex) TB(F, x - t / 2, x + t / 2, za, zb, 0, h, tex, tu, tv); else B(F, x - t / 2, x + t / 2, za, zb, 0, h, col);
    CL(F, x - t / 2 - .02, za, x + t / 2 + .02, zb);
  }
  // pilares (sobresalen 4 cm a cada lado del muro de espesor t)
  function pillars(F, xa, xb, z, step, h, col, t = .2, w = .34) {
    const n = Math.max(1, Math.round((xb - xa) / step));
    for (let k = 0; k <= n; k++) { const x = xa + (xb - xa) * k / n; B(F, x - w / 2, x + w / 2, z + t / 2 + .04, z - t / 2 - .04, 0, h, col); }
  }
  // reja de barrotes sobre murito (xa..xb, en z)
  function reja(F, xa, xb, z, hMuro, hReja, muroCol, rejaCol = '#1f2224', gaps = []) {
    B(F, xa, xb, z + .1, z - .1, 0, hMuro, muroCol);
    const L = xb - xa, n = Math.round(L / .13);
    for (let k = 0; k <= n; k++) {
      const x = xa + L * k / n; if (gaps.some(([a, b]) => x > a && x < b)) continue;
      TR(F, x, hMuro - .02, z, .022, hReja + .02, .022, rejaCol);
    }
    for (const y of [hMuro + .1, hMuro + hReja - .08]) TR(F, (xa + xb) / 2, y, z, L, .04, .03, rejaCol);
    CL(F, xa, z + .14, xb, z - .14);
  }
  // seto de ligustro (con copitas arriba)
  function hedge(F, xa, xb, za, zb, h, col = '#3c6a2a', flowers) {
    B(F, xa, xb, za, zb, 0, h, col);
    const L = Math.max(Math.abs(xb - xa), Math.abs(zb - za)), n = Math.max(2, Math.round(L / 1.4));
    for (let k = 0; k < n; k++) {
      const t = (k + .5) / n, x = xa + (xb - xa) * t, z = za + (zb - za) * t, [X, Z] = F.W(x, z);
      crowns.add(X, h - .12, Z, rr(.7, 1.0), rr(.35, .55), rr(.6, .85), rr(0, 6), flowers && k % 3 === 1 ? pk(flowers) : pk(['#3a6629', '#43722f', '#355f26']));
    }
    CL(F, Math.min(xa, xb), za, Math.max(xa, xb), zb);
  }
  // árbol pelado de invierno (el que más se ve en las fotos de junio): copa rala marrón/ocre
  const BARE = ['#8a7258', '#93785a', '#7d6a55', '#9b8466', '#6f6352'];
  const LEAFY = ['#3f6b2a', '#4b7a30', '#557f35', '#38602a'];

  // ======================================================================
  // VEHÍCULOS Y MÁQUINAS (decorado, con colisión)
  // ======================================================================
  const sub = (F, x, z, ryL) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ryL; F.g.add(s); return s; };
  const wheel = (g, x, y, z, r, w, col = '#1d1f21') => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14).rotateZ(PI / 2), ctx.lam({ color: col })); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  // colisión de un objeto de largo l (eje x del subgrupo) y ancho w
  const colObj = (F, x, z, ryL, l, w, h = 3) => { const [X, Z] = F.W(x, z); addColOBB(X, Z, l / 2, w / 2, F.ry + ryL, h); };
  // camioneta (pickup) – eje largo en x del subgrupo, trompa hacia +x
  function pickup(F, x, z, ryL, col = '#e9ebec') {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, .78, 0, 5.2, .62, 1.84, col); boxIn(g, .55, 1.36, 0, 1.9, .62, 1.7, col);
    boxIn(g, .58, 1.38, 0, 1.72, .46, 1.74, '#2a333b');   // vidrios (sobresalen 2 cm a los lados)
    boxIn(g, -1.5, 1.12, 0, 2.1, .08, 1.78, '#2c2e30');
    for (const [wx, wz] of [[1.65, .86], [1.65, -.86], [-1.6, .86], [-1.6, -.86]]) wheel(g, wx, .38, wz, .38, .26);
    colObj(F, x, z, ryL, 5.2, 1.9, 1.8);
  }
  function car(F, x, z, ryL, col = '#9aa0a6') {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, .66, 0, 4.3, .56, 1.76, col); boxIn(g, -.15, 1.16, 0, 2.3, .48, 1.6, col);
    boxIn(g, -.15, 1.17, 0, 2.12, .38, 1.64, '#26303a');
    for (const [wx, wz] of [[1.35, .82], [1.35, -.82], [-1.35, .82], [-1.35, -.82]]) wheel(g, wx, .33, wz, .33, .22);
    colObj(F, x, z, ryL, 4.3, 1.8, 1.5);
  }
  // auto tapado con lona
  function coveredCar(F, x, z, ryL) {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, .62, 0, 4.4, .66, 1.86, '#2e3548'); boxIn(g, -.1, 1.14, 0, 2.5, .5, 1.7, '#2b3244');
    for (const [wx, wz] of [[1.35, .84], [1.35, -.84], [-1.35, .84], [-1.35, -.84]]) wheel(g, wx, .3, wz, .3, .2);
    colObj(F, x, z, ryL, 4.4, 1.9, 1.5);
  }
  // camión viejo (cabina + chasis), trompa hacia +x
  function truck(F, x, z, ryL, col = '#eceae3', body) {
    const g = sub(F, x, z, ryL);
    boxIn(g, 3.0, 1.95, 0, 2.0, 2.3, 2.45, col);   // cabina
    boxIn(g, 3.02, 2.35, 0, 1.4, .8, 2.49, '#3a444c');   // parabrisas/ventanillas
    boxIn(g, 4.02, 1.2, 0, .08, .5, 2.2, '#9a9c9e');   // parrilla
    boxIn(g, 4.0, .62, 0, .3, .3, 2.5, '#c9c9c5');     // paragolpes
    boxIn(g, -.8, .95, 0, 6.6, .32, .9, '#2b2d2f');    // chasis
    if (body === 'madera') { boxIn(g, -1.1, 2.0, 0, 6.0, 1.7, 2.5, '#8a6a46'); for (let k = -2; k <= 2; k++) boxIn(g, -1.1 + k * 1.2, 2.0, 0, .08, 1.74, 2.56, '#6d5236'); }
    else if (body === 'lona') { boxIn(g, -1.1, 2.1, 0, 6.0, 1.9, 2.5, '#d8d6cf'); boxIn(g, -1.1, 3.2, 0, 6.1, .36, 2.56, '#3c7a4f'); }
    for (const wx of [3.0, -1.6, -2.9]) for (const wz of [1.05, -1.05]) wheel(g, wx, .52, wz, .52, .36);
    colObj(F, x + Math.cos(ryL) * .7, z - Math.sin(ryL) * .7, ryL, 8.6, 2.5, 3.2);
  }
  // casa rodante
  function caravan(F, x, z, ryL) {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, 1.45, 0, 4.6, 2.1, 2.2, '#e4e1d8'); boxIn(g, 0, 2.55, 0, 4.7, .14, 2.26, '#cfcbbf');
    boxIn(g, .4, 1.8, 1.12, 1.4, .6, .05, '#2c3238'); boxIn(g, -1.4, 1.45, 1.12, .7, 1.7, .05, '#9a9283');
    boxIn(g, 0, .85, 0, 4.7, .22, 2.24, '#b9b39f');
    boxIn(g, 2.9, .55, 0, 1.3, .1, .1, '#444');
    wheel(g, 0, .38, 1.0, .38, .2); wheel(g, 0, .38, -1.0, .38, .2);
    colObj(F, x, z, ryL, 5.2, 2.3, 2.6);
  }
  // sembradora con lona verde
  function seeder(F, x, z, ryL) {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, .9, 0, 2.4, .5, 5.6, '#b8372b'); boxIn(g, 0, 1.55, 0, 2.2, .9, 5.2, '#2f7d5a');   // tolva tapada con lona
    boxIn(g, 2.0, .55, 0, 2.2, .14, .16, '#7c2a22');
    for (let k = -2; k <= 2; k++) wheel(g, 0, .36, k * 1.1, .36, .18, '#262626');
    colObj(F, x, z, ryL, 3.6, 5.6, 2.2);
  }
  // cabezal de cosechadora sobre carro (largo en x)
  function header(F, x, z, ryL, len = 9) {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, .55, 0, len, .2, 1.6, '#b2352a');                     // carro
    boxIn(g, 0, 1.0, -.1, len - .4, .7, 1.4, '#c0392b');              // bandeja
    boxIn(g, 0, 1.45, .55, len - .6, .34, .34, '#2a2a2a');           // molinete
    for (let k = 0; k < len - 1; k += .55) boxIn(g, -len / 2 + .5 + k, 1.25, .5, .05, .62, .7, '#1e1e1e');
    boxIn(g, len / 2 + 1.0, .5, 0, 2.2, .12, .12, '#8b2a22');
    for (const wx of [-len / 2 + 1, len / 2 - 1]) for (const wz of [.7, -.7]) wheel(g, wx, .34, wz, .34, .2);
    colObj(F, x, z, ryL, len + 1.5, 1.8, 2);
  }
  // cisterna verde de fumigación sobre carro
  function tankTrailer(F, x, z, ryL) {
    const g = sub(F, x, z, ryL);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 3.8, 16).rotateZ(PI / 2), ctx.lam({ color: '#4f6b3a' })); m.position.set(0, 1.55, 0); m.castShadow = true; g.add(m);
    boxIn(g, 0, .55, 0, 4.4, .18, 1.6, '#3b3f2c'); boxIn(g, .3, 1.7, .97, 1.4, .6, .03, '#e9e5d0');   // cartel
    wheel(g, -.6, .45, .85, .45, .26); wheel(g, -.6, .45, -.85, .45, .26);
    boxIn(g, 2.8, .5, 0, 1.6, .1, .1, '#333');
    colObj(F, x, z, ryL, 4.4, 2.0, 2.6);
  }
  // tractor (trompa +x)
  function tractor(F, x, z, ryL, col = '#2f5fa8') {
    const g = sub(F, x, z, ryL);
    boxIn(g, .8, 1.25, 0, 2.2, .9, 1.0, col); boxIn(g, -.6, 1.6, 0, 1.4, 1.7, 1.3, col);
    boxIn(g, -.6, 2.15, 0, 1.3, .9, 1.38, '#2a333b'); boxIn(g, -.6, 2.66, 0, 1.6, .1, 1.5, '#e8e8e8');
    wheel(g, -.9, .85, .95, .85, .5); wheel(g, -.9, .85, -.95, .85, .5); wheel(g, 1.5, .5, .8, .5, .32); wheel(g, 1.5, .5, -.8, .5, .32);
    colObj(F, x, z, ryL, 4.2, 2.4, 2.8);
  }
  // carro de caja (acoplado) blanco
  function boxTrailer(F, x, z, ryL, len = 6) {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, 1.75, 0, len, 1.9, 2.4, '#e8e7e1'); boxIn(g, 0, .7, 0, len, .2, 2.0, '#3a3a3a');
    for (const wx of [-len / 2 + 1, -len / 2 + 2.1]) for (const wz of [.95, -.95]) wheel(g, wx, .45, wz, .45, .3);
    boxIn(g, len / 2 + .6, .55, 0, 1.4, .1, .1, '#333'); boxIn(g, len / 2 - .4, .3, 0, .1, .6, .1, '#555');
    colObj(F, x, z, ryL, len, 2.5, 2.8);
  }

  // silo de chapa sobre patas con techo cónico
  function silo(F, x, z, r, h, yLegs = 2.2) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), tmat(TEX.chapa, '#c9cfd3'));
    c.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2 === 0) a[i] = v * (2 * PI * r) / .9; });
    c.position.set(x, yLegs + h / 2, z); c.castShadow = true; F.g.add(c);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r + .12, r * .7, 24), ctx.lam({ color: '#bfc5c9' })); cone.position.set(x, yLegs + h + r * .35 - .02, z); cone.castShadow = true; F.g.add(cone);
    const hop = new THREE.Mesh(new THREE.ConeGeometry(r, yLegs * .8, 24, 1, true).rotateX(PI), ctx.lam({ color: '#aeb4b8', side: THREE.DoubleSide })); hop.position.set(x, yLegs * .6, z); F.g.add(hop);
    for (let k = 0; k < 8; k++) { const a = k * PI / 4; PO(F, x + Math.cos(a) * (r - .15), z + Math.sin(a) * (r - .15), .16, yLegs + .05, '#7d8286'); }
    CL(F, x - r, z + r, x + r, z - r);
  }
  // torre reticulada (noria / molino): 4 parantes + travesaños
  function lattice(F, x, z, w, h, col = '#8a8f93', step = 1.6) {
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) PO(F, x + dx * w / 2, z + dz * w / 2, .09, h, col);
    for (let y = step; y < h; y += step) {
      TR(F, x, y, z + w / 2, w, .05, .05, col); TR(F, x, y, z - w / 2, w, .05, .05, col);
      TR(F, x + w / 2, y, z, .05, .05, w, col); TR(F, x - w / 2, y, z, .05, .05, w, col);
    }
    CL(F, x - w / 2 - .1, z + w / 2 + .1, x + w / 2 + .1, z - w / 2 - .1);
  }
  // cartel nomenclador de esquina (en coordenadas de mundo)
  function streetSign(X, Z, nsName, ewName) {
    const g = group(X, Z, 0); mine.push(g);
    poles.add(X, 0, Z, .085, 2.85, .085, 0, '#26303d');
    const mA = new THREE.MeshLambertMaterial({ map: textTex(nsName, 320, 64, '#1b4b8a', '#ffffff') });
    const mB = new THREE.MeshLambertMaterial({ map: textTex(ewName, 320, 64, '#1b4b8a', '#ffffff') });
    const geo = new THREE.PlaneGeometry(1.38, .28);
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(geo, mA); a.position.set(s * .02, 2.48, 0); a.rotation.y = s > 0 ? PI / 2 : -PI / 2; g.add(a);
      const b = new THREE.Mesh(geo, mB); b.position.set(0, 2.78, s * .02); b.rotation.y = s > 0 ? 0 : PI; g.add(b);
    }
    addCol(X - .14, Z - .14, X + .14, Z + .14, 2.9);
  }
  // caño de alcantarilla de hormigón (acostado a lo largo de x local)
  function culvert(F, x, z, len = 1.6) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, len, 14, 1, true).rotateZ(PI / 2), ctx.lam({ color: '#b9b6ae', side: THREE.DoubleSide }));
    m.position.set(x, .12, z); m.rotation.y = PI / 2; F.g.add(m);
  }
  // pasto de vereda (veredas de hormigón): franja 0..3.3 con cortes [a, b] para caminos/entradas
  function swGrass(F, xa, xb, cuts = []) {
    let cur = xa;
    for (const [a, b, kind] of [...cuts].sort((p, q) => p[0] - q[0])) {
      if (a > cur + .2) RC(F, cur, 0, a, 3.3, SWG, PASTO2);
      RC(F, Math.max(a, xa), 0, Math.min(b, xb), 3.3, SWP, kind === 'tierra' ? '#9c8a68' : '#c2beb4');
      cur = Math.max(cur, b);
    }
    if (xb > cur + .2) RC(F, cur, 0, xb, 3.3, SWG, PASTO2);
  }
  // zanja con pasto oscuro en banquina de ripio (z0..z1 local, afuera de la línea)
  const ditch = (F, xa, xb, z0 = .7, z1 = 2.1) => { RC(F, xa, z0, xb, z1, L1, '#557433'); RC(F, xa, (z0 + z1) / 2 - .3, xb, (z0 + z1) / 2 + .3, L2, '#455f2a'); };

  // ======================================================================
  // PISOS BASE DE LAS TRES MANZANAS
  // ======================================================================
  flat.rect(-483, -331.5, -394.5, -247, L0, PASTO);
  flat.rect(-483, -238, -398, -153, L0, PASTO);
  flat.rect(-483, -137, -398, -55.5, L0, PASTO);

  // ######################################################################
  // MANZANA 1 — Bv. Lavalle / Gran Av. 25 de Mayo / San Luis / Buenos Aires
  // ######################################################################
  {
    const FW = mkF(-480, -328.5, -PI / 2);   // 25 de Mayo: x 0 (Lavalle) -> 78.5 (San Luis)
    const FS = mkF(-480, -250, 0);           // San Luis:   x 0 (25 de Mayo) -> 82.5 (Buenos Aires)
    const FE = mkF(-397.5, -250, PI / 2);    // Buenos Aires: x 0 (San Luis) -> 78.5 (Lavalle)
    const FN = mkF(-397.5, -328.5, PI);      // Bv. Lavalle: x 0 (Buenos Aires) -> 82.5 (25 de Mayo)

    // playón de acopio: tierra pisada y pasto seco
    RC(FW, 4, -2, 62, -46, L1, SECO);
    RC(FN, 24, -1, 56, -40, L2, TIERRA);       // playón de maquinaria y entrada desde Lavalle
    RC(FN, 38, 3, 44, -42, L3, '#9c8a68');     // huella de tierra hasta el silo
    RC(FW, 0, -3, 10, -26, L2, TIERRA2);       // frente del galpón parabólico (esquina Lavalle)
    RC(FW, 64.5, 3, 68.5, -24, L3, '#9c8a68'); // huella de la tranquera
    ditch(FW, 0, 64);
    ditch(FW, 69, 78.5);
    culvert(FW, 64.5, 1.4); culvert(FW, 68.5, 1.4);

    // --- G1: galpón parabólico de la esquina (arco mirando a Lavalle, abierto, tractor adentro)
    // en FW: x 10..36 (z -318.5..-292.5), z -8..-26 (mundo x -472..-454)
    arch(FW, { x0: 10, x1: 36, zf: -8, zb: -26, h: 4.8, rise: 2.9, axis: 'x', wall: '#aab1b5', rc: '#a39d95', endCol: '#b7bdc0', frontCol: '#b7bdc0', frontHole: [-4, 4, 4.4] });
    // el extremo que mira a Lavalle: portones corredizos abiertos y la boca oscura (en el marco de Lavalle)
    {
      // boca: en FN el testero queda en z = -(318.5 - 328.5)... -10.14 ; x de 56.5 a 74.5 (mundo x -454..-472)
      B(FN, 57.2, 61.6, -9.86, -10.02, 0, 4.7, '#c3c8cb');                    // hoja corrida a la izquierda
      B(FN, 69.4, 73.8, -9.86, -10.02, 0, 4.7, '#c3c8cb');                    // hoja corrida a la derecha
      tractor(FN, 65.5, -10.4, -PI / 2, '#2e5aa0');                            // tractor asomado en la boca
      for (const [x, c] of [[59.8, '#2d5fa8'], [60.6, '#2d5fa8'], [70.6, '#3a7bc8']]) { const m = cylIn(FN.g, x, .45, -8.8, .3, .9, c); }
      B(FN, 72.2, 73.4, -8.2, -9.0, 0, .75, '#6d5a43');                       // banco de trabajo
      PO(FN, 76.5, -1.5, .08, 2.4, '#33373a'); B(FN, 76.1, 76.9, -1.47, -1.53, 1.9, 2.4, '#e9e6dc');   // cartelito
    }
    // --- G2: galpón de chapa con techo oxidado (a continuación del parabólico, sobre 25 de Mayo)
    galpon(FW, { x0: 36.4, x1: 55.5, zf: -7, zb: -27, h: 5.2, wall: '#9aa2a7', rc: '#8b5b3d', deg: 11, axis: 'x' });
    B(FW, 43.5, 49.5, -6.94, -7.04, 0, 5.0, '#c4cacd');                     // portón corredizo claro
    TR(FW, 46.5, 5.02, -6.9, 6.2, .1, .1, '#7d8489');                       // riel
    pickup(FW, 41.5, -3.6, 0, '#eceeef');
    // --- galponcito blanco y silo con noria
    galpon(FW, { x0: 57.5, x1: 64, zf: -10, zb: -17.5, h: 4.0, wall: '#e3e3df', rc: '#b9bcbd', deg: 12, axis: 'z', chapa: true });
    silo(FW, 61.2, -23.5, 3.2, 7.2, 2.4);
    lattice(FW, 56.2, -21.4, 1.1, 17.5, '#8a8f93');
    B(FW, 55.4, 57.0, -20.6, -22.2, 17.4, 18.6, '#9ea4a8');                   // cabezal de la noria
    poleIn(FW.g, [56.6, 17.8, -21.6], [61.0, 12.3, -23.3], .14, '#8f9599'); // tubo de descarga al silo
    poleIn(FW.g, [56.0, 17.4, -21.2], [50.0, 6.2, -19.0], .13, '#8f9599');  // tubo al galpón
    for (const k of [0, 1, 2]) poleIn(FW.g, [56.2, 17.6, -21.4], [56.2 + [-9, 6, 2][k], 0, -21.4 + [3, 6, -9][k]], .018, '#5e6266');   // riendas
    // tranquera blanca abierta (hoja girada hacia adentro)
    PO(FW, 64.4, -.2, .16, 1.55, '#e8e6df'); PO(FW, 68.6, -.2, .16, 1.55, '#e8e6df');
    { const g = sub(FW, 64.5, -.25, -1.05); for (const y of [.35, .7, 1.05, 1.35]) boxIn(g, 1.9, y, 0, 3.8, .08, .07, '#efede6'); boxIn(g, 3.75, .75, 0, .1, 1.45, .08, '#efede6'); boxIn(g, 1.9, .85, 0, 3.9, .07, .06, '#efede6', 0, .33); }
    // hilera de árboles pelados delante de los galpones
    for (const x of [13, 20, 27.5, 34, 41, 48.5, 55]) TREE(FW, x, -2.4, rr(1.1, 1.35), BARE, '#5e5144');
    // pinar de la esquina de San Luis
    for (const [x, z] of [[68, -3], [71.5, -6.5], [75, -2.8], [74.2, -10.5], [70, -11.5], [66.5, -8.2], [77, -6.8]]) PINE(FW, x, z, rr(.85, 1.05));
    TREE(FW, 63, -5.5, 1.5, ['#41633a', '#3b5c33'], '#4d3f30');
    streetSign(-481.6, -330.0, 'Gran Av. 25 de Mayo', 'Bv. Lavalle');
    streetSign(-481.6, -248.6, 'Gran Av. 25 de Mayo', 'San Luis');

    // --- Lavalle: G3 galponcito gris de techo rojo, maquinaria, huella
    galpon(FN, { x0: 46.2, x1: 55.2, zf: -4, zb: -13, h: 3.6, wall: '#b4babd', rc: '#8f4b33', deg: 14, axis: 'x' });
    B(FN, 48.5, 52.5, -3.94, -4.04, 0, 3.2, '#d3d7d9');
    seeder(FN, 26, -9, PI / 2 + .2);
    header(FN, 30.5, -17, .08, 9);
    boxTrailer(FN, 34.5, -27, -.15, 6.4);
    tankTrailer(FN, 22.5, -24, 1.2);
    // jardín de la esquina Buenos Aires: ligustro con fotinias y postes
    hedge(FN, .6, 21.5, -.15, -1.0, 1.55, '#3b6829', ['#b8402e', '#c4553a', '#a93a2b']);
    for (let x = 2; x < 21; x += 3.1) PO(FN, x, .25, .12, 1.25, '#7a6a55');
    for (const [x, z] of [[4, -5], [9.5, -4.2], [15, -5.4]]) TREE(FN, x, z, rr(.9, 1.1), pk([LEAFY, BARE]));
    for (const [x, z] of [[24, 1.5], [33, 1.6], [45, 1.5]]) TREE(FN, x, z, rr(.85, 1.1), BARE, '#5e5144');

    // --- San Luis: maquinaria, galpón parabólico de ladrillo, terreno, casa de la esquina
    RC(FS, 13, -1, 41, -16, L1, SECO);
    tankTrailer(FS, 21.5, -7, 0);
    boxTrailer(FS, 32, -15, 0, 7.5);
    tractor(FS, 37.5, -12.5, PI / 2 + .3, '#b23a2c');
    for (const x of [15.5, 27, 38.5]) TREE(FS, x, -1.2, rr(1.0, 1.25), BARE, '#5e5144');
    // G4: parabólico de ladrillo con portones blancos (el arco mira a San Luis), playón de cemento
    RC(FS, 41.5, 3, 54.5, -6, L3, CEM2);
    arch(FS, { x0: 42, x1: 54, zf: -6, zb: -24, h: 4.6, rise: 2.4, axis: 'z', wall: '#a35d43', rc: '#b4b9bc', endCol: '#e8e9e6', frontCol: '#eeeeea', longTex: TEX.brick, longTexSide: 0 });
    // portones del frente (dos hojas grandes) y el muro de ladrillo del otro lado
    for (const [a, b] of [[43.0, 47.9], [48.1, 53.0]]) { B(FS, a, b, -5.88, -6.0, 0, 4.4, '#f3f3ef'); B(FS, (a + b) / 2 - .02, (a + b) / 2 + .02, -5.84, -5.9, 0, 4.4, '#c9cbc8'); }
    B(FS, 55.2, 55.9, -.2, -.9, 0, 1.35, '#a8614a'); B(FS, 55.15, 55.95, -.15, -.95, 1.33, 1.45, '#8f8a82');   // pilar del medidor
    PO(FS, 57.2, .3, .14, 6.5, '#b0473c');                                // poste rojo
    // terreno con alambrado y galponcito blanco del fondo
    wire(FS, 56.5, -.1, 69.8, -.1);
    galpon(FS, { x0: 58.5, x1: 64.5, zf: -15, zb: -21, h: 3.2, wall: '#e6e6e2', rc: '#c3c6c7', deg: 10, axis: 'x' });
    TREE(FS, 61, -6, 1.0, BARE, '#5e5144');
    // H1: casa de ladrillo de la esquina San Luis y Buenos Aires (costado blanco sobre Buenos Aires)
    {
      const x0 = 70.6, w = 10, sb = 4.2, d = 9.4, h = 3.0;
      TB(FS, x0, x0 + w, -sb, -sb - d, 0, h, TEX.brickOld, 1, .5);
      B(FS, x0 + w - .02, x0 + w + .04, -sb + .02, -sb - d - .02, 0, h - .01, '#ecebe6');   // costado revocado blanco (encima del ladrillo)
      B(FS, x0 - .04, x0 + .02, -sb + .02, -sb - d - .02, 0, h - .01, '#e8e5de');
      B(FS, x0 - .05, x0 + w + .06, -sb + .05, -sb - d - .05, 0, .5, '#e9e6df');      // zócalo blanco
      roofX(FS, x0, x0 + w, -sb, -sb - d, h, 16, '#8c9296', '#ecebe6', .5, .35);
      door(FS, x0 + 4.6, .95, 2.1, -sb, '#6a4a32');
      win(FS, x0 + 2.0, .95, 1.2, 1.2, -sb, '#2b3640', '#f0efea'); B(FS, x0 + 1.1, x0 + 1.32, -sb + .03, -sb + .1, .9, 2.2, '#f2f0ea'); B(FS, x0 + 2.68, x0 + 2.9, -sb + .03, -sb + .1, .9, 2.2, '#f2f0ea');
      win(FS, x0 + 7.4, .95, 1.2, 1.2, -sb, '#2b3640', '#f0efea'); B(FS, x0 + 6.5, x0 + 6.72, -sb + .03, -sb + .1, .9, 2.2, '#f2f0ea'); B(FS, x0 + 8.08, x0 + 8.3, -sb + .03, -sb + .1, .9, 2.2, '#f2f0ea');
      B(FS, x0 + 3.9, x0 + 4.1, -sb + .06, -sb + .3, 0, 2.5, '#d9d6cf');        // columnita de la galería
      chimney(FS, x0 + 1.4, -sb - 6.8, 2.2, 3.2, '#8f5a45');
      // costado sobre Buenos Aires: puerta de la galería y ventana
      door(FE, 6.0, .9, 2.0, -1.86, '#5a3f2b');
      CL(FS, x0, -sb, x0 + w, -sb - d, '#c9b7a0');
      // murito blanco del jardín y del costado
      B(FS, 69.6, 82.0, -.05, -.3, 0, .62, '#efede7'); CL(FS, 69.6, -.02, 82.0, -.33);
      B(FS, 81.8, 82.05, -.3, -3.9, 0, .62, '#efede7');
      for (const [x, z] of [[73.5, -2.0], [78.6, -2.4]]) BUSH(FS, x, z, .9);
      TREE(FS, 66.5, -2.6, 1.2, BARE, '#5e5144');
    }
    // cordón de hormigón sobre San Luis y la esquina pintada de amarillo
    TR(FS, 41, .02, 2.92, 56, .14, .2, '#bdb9b0');
    TR(FS, 76, .02, 2.92, 13, .14, .2, '#d8b23a');
    TR(FE, 6, .02, 2.92, 12, .14, .2, '#d8b23a');

    // --- Buenos Aires (de San Luis a Lavalle)
    // camiones viejos en la banquina y casa blanca detrás de un muro
    truck(FE, 18.5, 1.45, 0, '#ecebe4', null);
    truck(FE, 28.5, 1.45, 0, '#f1f1ec', 'madera');
    wallX(FE, 14.2, 20.8, -.1, 1.8, '#e7e5df');
    house(FE, { x0: 14.4, w: 7.4, sb: 5.5, d: 8, h: 2.9, wall: '#ecebe5', roof: 'flat', rc: '#d6d4ce', parapet: .3 });
    // tapial premoldeado gris con portón de chapa oxidado; galpón blanco de techo plano
    TB(FE, 21.2, 31.6, .1, -.1, 0, 2.0, TEX.premold, 1, 1);
    for (let x = 21.2; x <= 31.7; x += 2.08) B(FE, x - .12, x + .12, .16, -.16, 0, 2.15, '#8d8e8a');
    B(FE, 25.55, 29.35, .14, .1, 0, 1.95, '#8e5a3a'); for (let x = 25.7; x < 29.3; x += .25) B(FE, x - .03, x + .03, .15, .13, 0, 1.95, '#7a4b31');
    CL(FE, 21.2, .2, 31.6, -.2);
    house(FE, { x0: 22, w: 10, sb: 6.5, d: 10, h: 4.2, wall: '#eeeeea', roof: 'flat', rc: '#3d4144', map: '#c9c9c4' });
    for (const x of [24.5, 27.5]) win(FE, x, 2.2, 1.6, .9, -6.5, '#39434b', '#d9d9d4');
    BUSH(FE, 31.8, -1.2, 1.1); TREE(FE, 33.8, -1.0, 1.15, BARE, '#5e5144');
    // pasto con casa rodante
    RC(FE, 32, -.2, 42, -14, L1, PASTO2);
    caravan(FE, 37.2, -5.2, 0);
    // corralón: entrada de tierra, galpón de ladrillo abierto, leña, camioneta
    RC(FE, 42, 3, 54, -24, L2, TIERRA);
    {
      const x0 = 45.5, x1 = 53.5, zf = -11, zb = -18;
      TB(FE, x0, x0 + .2, zf, zb + .2, 0, 2.7, TEX.brickOld, 1, .5); TB(FE, x1 - .2, x1, zf, zb + .2, 0, 2.7, TEX.brickOld, 1, .5); TB(FE, x0, x1, zb + .2, zb, 0, 3.2, TEX.brickOld, 1, .5);
      wedge(FE, x0, x0 + .2, zf, zb + .2, 2.7, .45, '#8e5a45'); wedge(FE, x1 - .2, x1, zf, zb + .2, 2.7, .45, '#8e5a45');
      roofShed(FE, x0, x1, zf, zb, 2.7, 3.2, '#8d9296', .3);
      CL(FE, x0, zf, x1, zb, '#a98b74');
      for (let k = 0; k < 6; k++) { const m = cylIn(FE.g, 47 + k * .35, .2 + (k % 2) * .3, -10.2, .13, 1.6, '#7a5a3c', PI / 2); m.rotation.y = .1; }
      B(FE, 46.6, 49.2, -9.6, -10.9, 0, .5, '#6b4d33');
    }
    pickup(FE, 50.3, -5.2, PI / 2 + .12, '#2a2d30');
    // casa gris con media sombra verde
    house(FE, { x0: 54.6, w: 7.2, sb: 5, d: 9, h: 2.8, wall: '#dedbd3', roof: 'x', rc: '#6f7478', deg: 15 });
    win(FE, 57, .9, 1.2, 1.1, -5); door(FE, 59.8, .9, 2.0, -5, '#4d3a2a');
    chimney(FE, 55.6, -11.5, 2.6, 2.6, '#9b8c7d');
    for (let x = 54.8; x < 59.4; x += 2.3) PO(FE, x, -.15, .1, 1.9, '#5b5f61');
    B(FE, 54.8, 59.2, -.12, -.16, .05, 1.85, '#3f7a52'); CL(FE, 54.8, -.05, 59.2, -.25);
    // HB: casa de ladrillo de pilares y reja, portón verde
    house(FE, { x0: 61.5, w: 11.5, sb: 9, d: 10.5, h: 3.0, tex: TEX.brick, roof: 'hip', rc: '#70767b', rise: 1.7 });
    win(FE, 63.6, .95, 1.4, 1.2, -9, '#2b3640', '#efeee9', '#262626'); win(FE, 70.2, .95, 1.4, 1.2, -9, '#2b3640', '#efeee9', '#262626');
    door(FE, 66.8, 1.0, 2.15, -9, '#5c3c27');
    RC(FE, 66.3, 0, 67.3, -9, L3, CEM);
    reja(FE, 60.5, 77.8, -.05, .55, 1.0, '#a5583e', '#222', [[63.6, 66.2]]);
    for (let x = 60.5; x <= 78; x += 2.9) B(FE, x - .2, x + .2, .19, -.29, 0, 1.75, '#9b513a');
    B(FE, 63.7, 66.1, .1, .07, .04, 1.55, '#3c7a52');                       // portón verde
    for (const [x, z] of [[62.5, -4.8], [74, -5.5]]) TREE(FE, x, z, 1.05, LEAFY);
    hedge(FE, 72.6, 78.3, -.35, -1.3, 1.55, '#3b6829', ['#b8402e', '#c4553a']);
    for (const x of [64.5, 71]) TREE(FE, x, 1.6, 1.1, BARE, '#5e5144');
  }

  // ######################################################################
  // MANZANA 2 — San Luis / Gran Av. 25 de Mayo / Jujuy / Buenos Aires
  // ######################################################################
  {
    const FN = mkF(-398, -235, PI);          // San Luis: x 0 (Buenos Aires) -> 82 (25 de Mayo)
    const FW = mkF(-480, -235, -PI / 2);     // 25 de Mayo: x 0 (San Luis) -> 82 (Jujuy)
    const FS = mkF(-480, -153, 0);           // Jujuy: x 0 (25 de Mayo) -> 82 (Buenos Aires)
    const FE = mkF(-398, -153, PI / 2);      // Buenos Aires: x 0 (Jujuy) -> 82 (San Luis)

    // --- Distribuidora de bebidas (esquina San Luis y Buenos Aires)
    {
      const x0 = 5, x1 = 30, zf = -4, zb = -30, h = 6.4, bay0 = 21.6;
      TB(FN, x0, bay0, zf, zb, 2.24, h, TEX.chapa, .9, 4.2, '#f2f2f0');              // chapa blanca arriba
      B(FN, x0 - .03, bay0 - .01, zf + .03, zb - .03, 0, 2.27, '#a7b6c3');                                  // bloque pintado gris celeste abajo
      // nave abierta: fondo, techo y columnas reticuladas
      TB(FN, bay0, x1, zf - 9, zb, 0, h, TEX.chapa, .9, 4.2, '#eeeeec');
      B(FN, bay0, x1 - .16, zf - 8.8, zf - 9.0, 0, h - .2, '#4a4e52');                    // fondo oscuro de la nave
      TB(FN, x1 - .16, x1, zf, zf - 9, 0, h, TEX.chapa, .9, 4.2, '#eeeeec');         // lateral de la nave
      B(FN, bay0 - .2, x1 + .05, zf + .05, zf - 8.98, h - .35, h + .03, '#e9e9e6');   // dintel/techo de la nave
      for (const x of [bay0 + .2, x1 - .3]) lattice(FN, x, zf - .25, .38, h - .4, '#d9dcdd', .7);
      // pallets de cajones y la Kangoo blanca adentro
      for (let k = 0; k < 5; k++) for (let j = 0; j < 2; j++) B(FN, 26.6 + j * 1.15, 27.6 + j * 1.15, -6 - k * 1.15, -7 - k * 1.15, 0, rr(1.0, 1.7), pk(['#c0392b', '#2e5aa8', '#d64a2f', '#e0b23a']));
      car(FN, 24.2, -8.2, PI / 2, '#f0f0ee'); CL(FN, 26.6, -6, 28.75, -12.6);
      roofFlat(FN, x0, x1, zf, zb, h, '#d2d4d4', .1, .35, '#ededeb');
      CL(FN, x0, zf, bay0, zb, '#c9c9c4'); CL(FN, bay0, zf - 9, x1, zb, '#c9c9c4'); CL(FN, x1 - .2, zf, x1, zf - 9);
      RC(FN, 20.5, 3, 30.5, -4, L3, CEM2);                                          // entrada de cemento
      for (let k = 0; k < 4; k++) B(FN, 18.3, 19.7, -1 - k * .02, -1.4 - k * .02, k * .2, k * .2 + .2, '#b9b8b2');   // pila de bloques
      // ventanas del lado de Buenos Aires (en FE la pared está en z = -5)
      for (const x of [56.5, 61, 65.5]) win(FE, x, 1.4, 1.6, .9, -5, '#2f3a44', '#e0e2e2', '#333');
      B(FE, 67.8, 71.8, -4.93, -5.0, 0, 4.0, '#d7dbdc');                           // portón corredizo
      TR(FE, 69.8, 4.02, -4.92, 4.6, .1, .1, '#8d9396');
      // volumen blanco de la esquina (entrada)
      house(FE, { x0: 72.4, w: 5.4, sb: 3.2, d: 6, h: 5.4, wall: '#f4f4f1', roof: 'flat', rc: '#e7e7e4', map: '#c9c9c4' });
      door(FE, 74.2, 1.0, 2.2, -3.2, '#8a8f93'); B(FE, 76.6, 77.4, -3.15, -3.3, 0, .55, '#e04a3a');
      RC(FE, 52, 0, 78, -4.9, L1, PASTO2);
    }
    // --- baldío con palmera, muro blanco del fondo
    RC(FN, 30.3, -.2, 37, -24, L2, '#8b7d5c');
    wallX(FN, 30.3, 37.2, -24, 2.1, '#ecebe6');
    PALM(FN, 35, -21.5, 1.05);
    for (let k = 0; k < 6; k++) GRASS(FN, rr(31, 36.5), rr(-3, -20), rr(.7, 1));
    // --- casita blanca con galería amarilla y galpón gris al lado
    house(FN, { x0: 37.4, w: 8.8, sb: 6.2, d: 8, h: 2.7, wall: '#eeece6', roof: 'shed', rc: '#9aa0a3', dh: .5 });
    for (const x of [37.8, 41.6, 45.6]) B(FN, x - .08, x + .08, -1.6, -1.76, 0, 2.55, '#d8b02e');
    roofShed(FN, 37.4, 46.2, -1.6, -6.2, 2.45, 2.7, '#d9b437', .2);
    win(FN, 40, .95, 1.2, 1.0, -6.2); door(FN, 43.5, .9, 2.0, -6.2, '#c9a227');
    TB(FN, 46.4, 50.6, -.3, -.5, 0, 2.4, TEX.chapa, .9, 4, '#9fa6aa'); CL(FN, 46.4, -.25, 50.6, -.55);
    galpon(FN, { x0: 46.6, x1: 50.6, zf: -4, zb: -14, h: 3.4, wall: '#a3aaae', rc: '#9aa0a3', deg: 9, axis: 'z' });
    // --- casa moderna de piedra (techo plano, columnas, cochera) con muro blanco al costado
    wallZ(FN, 50.9, 0, -6, 2.3, '#f1f0ec');
    {
      const x0 = 51.2, x1 = 61.4, zf = -5.2, zb = -16;
      TB(FN, x0, 57.4, zf, zb, 0, 3.4, TEX.stone, 1, 1, '#e8dfcf');
      B(FN, 57.4, x1, zf - 1.6, zb, 0, 3.4, '#e2d3ba');
      roofFlat(FN, x0, x1, zf + 1.8, zb, 3.4, '#cdbb9d', .1, .25, '#d8c7aa');
      for (const x of [57.6, 61.2]) TB(FN, x - .25, x + .25, zf + 1.6, zf + 1.1, 0, 3.4, TEX.stone, 1, 1, '#e8dfcf');   // columnas de la cochera
      win(FN, 52.8, .5, 1.1, 2.1, zf, '#2b3640', '#6b5a48'); win(FN, 55.2, .9, 1.6, 1.4, zf, '#2b3640', '#6b5a48');
      door(FN, 58.6, 1.0, 2.2, zf - 1.6, '#5f4734', '#6b5a48');
      CL(FN, x0, zf, x1, zb, '#d8c8b0');
      RC(FN, 57.4, 3, 61.4, -6.8, L3, CEM);
      RC(FN, 52, -.2, 57.2, -5.0, L1, '#5c8236');
      for (const x of [52.8, 55.8]) BUSH(FN, x, -3.6, .7);
    }
    // --- casa de ladrillo con arcos (puerta y garaje) y muro blanco con ventana enrejada
    {
      const x0 = 62, x1 = 69, zf = -4.2, zb = -14;
      TB(FN, x0, x1, zf, zb, 0, 3.1, TEX.brick, 1, .5);
      roofFlat(FN, x0, x1, zf, zb, 3.1, '#c8c4bb', .08, .3, '#ebe8e2');
      wallX(FN, 69.2, 70.2, -1.5, 2.2, '#f1efe9', .2);
      B(FN, 66.0, 68.6, zf + .03, zf - .02, 0, 2.5, '#b16a45'); B(FN, 66.1, 68.5, zf + .08, zf + .02, 0, 2.2, '#c87a4e');   // garaje en arco
      door(FN, 63.6, 1.0, 2.2, zf, '#6b3f27');
      win(FN, 64.9, 1.0, .5, 1.2, zf, '#2b3640', '#d9d5cd', '#222');
      CL(FN, x0, zf, x1, zb, '#c9a088');
      RC(FN, 65.8, 3, 68.8, -4.2, L3, '#b55e46');
      BUSH(FN, 69.8, -2.4, .9);
    }
    for (const x of [33, 44, 55, 66]) TREE(FN, x, 1.4, rr(1.0, 1.25), BARE, '#5e5144');
    TR(FN, 41, .02, 2.92, 44, .14, .2, '#bdb9b0');                       // cordón de San Luis

    // --- GB: galpón parabólico blanco de la esquina 25 de Mayo (arco a San Luis, paño de ladrillo)
    arch(FW, { x0: 2, x1: 26, zf: -1, zb: -12, h: 4.6, rise: 2.4, axis: 'x', wall: '#ecedea', rc: '#dfe1e0', endCol: '#f1f1ee', frontCol: '#f1f1ee', longTex: TEX.brick, longTexSide: 1 });
    // en el testero que mira a San Luis (FN x 70..81, z -2.0): paño de ladrillo y puertita
    TB(FN, 75.4, 80.4, -1.99, -2.2, 0, 3.9, TEX.brick, 1, .5);
    door(FN, 72.4, .95, 2.05, -2.03, '#eeeeea', '#d6d6d1');
    B(FN, 80.6, 81.6, -.6, -1.6, 0, 2.3, '#a8614a');                                    // pilar de ladrillo de la esquina
    B(FW, 21.5, 25.5, -.94, -1.0, 0, 4.0, '#dfe2e1');                                    // portón de chapa sobre 25 de Mayo
    TR(FW, 23.5, 4.02, -.92, 4.6, .08, .08, '#9aa0a3');
    streetSign(-481.6, -236.4, 'Gran Av. 25 de Mayo', 'San Luis');
    // --- 25 de Mayo: cerco de chapa verde y sauce, casa de galería, auto tapado, gomas, terreno, casita rústica
    ditch(FW, 0, 82);
    culvert(FW, 30.5, 1.4); culvert(FW, 35.5, 1.4); culvert(FW, 50.0, 1.4);
    TB(FW, 26.4, 38.2, .1, -.1, 0, 1.9, TEX.chapa, .9, 4, '#4b7d5c'); CL(FW, 26.4, .15, 38.2, -.15);
    for (let x = 26.4; x <= 38.3; x += 2.95) B(FW, x - .05, x + .05, .17, -.17, 0, 2.0, '#3b3f3d');
    hedge(FW, 30.3, 34.0, .9, -.2, 1.7, '#3c6a2a');
    TREE(FW, 29.5, -6.5, 1.6, ['#9db35a', '#a9bd62', '#8fa64f'], '#6a5a3e');            // sauce
    house(FW, { x0: 39.6, w: 11.4, sb: 7.4, d: 9, h: 2.9, tex: TEX.brickOld, roof: 'x', rc: '#8b9196', deg: 14 });
    for (const x of [40.2, 44.4, 48.6]) B(FW, x - .09, x + .09, -2.9, -3.08, 0, 2.6, '#f2efe8');
    roofShed(FW, 39.6, 51.0, -2.9, -7.4, 2.55, 2.85, '#9aa0a5', .25);
    win(FW, 42, .95, 1.3, 1.15, -7.4, '#2b3640', '#f0eee7'); door(FW, 45.8, .95, 2.05, -7.4, '#4b3826'); win(FW, 48.6, .95, 1.3, 1.15, -7.4, '#2b3640', '#f0eee7');
    B(FW, 38.4, 39.3, .1, -.1, 0, 1.7, '#3d7a52'); CL(FW, 38.4, .15, 39.3, -.15);         // portoncito verde
    hedge(FW, 49.5, 55.5, -.2, -1.2, 1.4, '#3a6629');
    coveredCar(FW, 44.6, -4.4, 0);
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(.32, .11, 6, 12), ctx.lam({ color: '#1f2021' })); m.position.set(39.8 + k * .85, .14, -.6); m.rotation.x = PI / 2 + .9; FW.g.add(m); }
    PO(FW, 54.2, 1.1, .16, 1.9, '#f1efe8'); B(FW, 53.9, 54.5, 1.07, 1.03, 1.35, 1.95, '#f6f5f1');      // postecito blanco
    for (const x of [41.5, 45.5, 49.5, 58]) TREE(FW, x, -1.8, rr(1.05, 1.3), BARE, '#5e5144');
    RC(FW, 55.5, -.2, 70, -30, L1, SECO);
    TREE(FW, 60.5, -12, 1.7, ['#355a2a', '#2f5226'], '#4b3b2c');
    house(FW, { x0: 65.6, w: 8.2, sb: 7.5, d: 6.5, h: 2.6, wall: '#e2ddd2', roof: 'shed', rc: '#8f8d86', dh: .4 });
    roofShed(FW, 65.6, 73.8, -4.6, -7.5, 2.3, 2.55, '#7f7c74', .2);
    for (const x of [66.0, 69.7, 73.4]) PO(FW, x, -4.7, .12, 2.3, '#6b5540');
    // --- HC: casita vieja blanca de la esquina 25 de Mayo y Jujuy (sobre Jujuy) con tanque en poste
    {
      const x0 = 2.2, w = 7.8, sb = 2.2, d = 7.2, h = 2.8;
      house(FS, { x0, w, sb, d, h, wall: '#dcd8cf', roof: 'flat', rc: '#b9b5ac', parapet: .35, pcol: '#d9d5cb', map: '#c9b7a0' });
      TB(FS, x0 + 5.6, x0 + w + .07, -sb + .07, -sb - 2.4, 0, h + .56, TEX.brickOld, 1, .5);   // pilar/paño de ladrillo
      B(FS, x0 + 2.4, x0 + 4.0, -sb + .05, -sb - .02, 1.3, 2.1, '#5b5f61');   // ventana tapiada
      B(FS, x0 - .04, x0 + w + .04, -sb + .04, -sb - d - .04, 0, .45, '#a7a297');
      PO(FS, x0 + w + 1.6, -2.4, .18, 4.2, '#d8d5cd'); tank(FS, x0 + w + 1.6, -2.4, 4.2, .45, '#2a2c2e');
      roofShed(FS, x0 - 3.2, x0, -sb - 1, -sb - 6.5, 2.2, 2.4, '#7d7a72', .1);   // tinglado del costado
      for (const z of [-3.4, -8.2]) PO(FS, x0 - 3.0, z, .12, 2.2, '#5d4a36');
      TREE(FS, 14.2, -1.6, 1.55, ['#3d6a2c', '#457533'], '#4d3f30');
      streetSign(-481.6, -151.4, 'Gran Av. 25 de Mayo', 'Jujuy');
    }

    // --- Jujuy (de 25 de Mayo a Buenos Aires)
    swGrass(FS, 5, 77, [[16, 20, 'tierra'], [33.4, 34.6], [63.9, 64.9]]);
    RC(FS, 16, 0, 20, -12, L2, TIERRA);                                              // entrada de tierra
    B(FS, 20.2, 20.8, .02, -.58, 0, 1.75, '#9a553a');                                // pilar de ladrillo
    // casa de ladrillo de techo de tejas con reja negra y pilares
    house(FS, { x0: 24.5, w: 18.5, sb: 8.2, d: 10.5, h: 3.0, tex: TEX.brick, roof: 'hip', rc: '#9a4a32', rise: 1.8 });
    for (const x of [26.6, 30.4, 37.6, 40.8]) win(FS, x, .95, 1.5, 1.2, -8.2, '#2b3640', '#f2f0ea', '#262626');
    door(FS, 34.0, 1.0, 2.15, -8.2, '#5c3c27');
    roofShed(FS, 32.0, 36.0, -6.6, -8.2, 2.45, 2.6, '#9a4a32', .1);
    reja(FS, 21.2, 47.6, -.1, .5, 1.15, '#a5583e', '#1d1f21', [[33.3, 34.7]]);
    for (let x = 21.2; x <= 47.7; x += 3.3) B(FS, x - .2, x + .2, .14, -.34, 0, 1.8, '#9b513a');
    RC(FS, 33.4, 0, 34.6, -8.2, L3, CEM);
    for (const [x, z] of [[23, -4.6], [45.5, -5.2]]) TREE(FS, x, z, 1.1, BARE, '#5e5144');
    // baldío grande
    RC(FS, 48, -.1, 62, -40, L1, '#6f9142');
    // casita de ladrillo de techo de chapa (cerca de Buenos Aires) con caminito
    house(FS, { x0: 59, w: 9, sb: 9.2, d: 8, h: 2.8, tex: TEX.brickOld, roof: 'x', rc: '#7a8086', deg: 15 });
    win(FS, 61.2, .95, 1.3, 1.1, -9.2); door(FS, 64.4, .9, 2.0, -9.2, '#3e3a37'); win(FS, 66.5, .95, 1.0, 1.0, -9.2);
    B(FS, 67.2, 68.1, -9.13, -9.3, 1.9, 2.4, '#e2e2de');                         // aire acondicionado
    chimney(FS, 66.6, -15.4, 2.6, 2.4, '#9a6a55');
    RC(FS, 63.9, 0, 64.9, -9.2, L3, CEM);
    PO(FS, 62.6, -2.2, .2, 1.2, '#cfcac0');                                     // pilar de luz

    // --- Buenos Aires (de Jujuy a San Luis)
    swGrass(FE, 5, 77, [[5.6, 6.6], [37.8, 40], [46.8, 50.2], [67.6, 72]]);
    // casita crema de techo plano con chimenea (esquina Jujuy)
    house(FE, { x0: 2.6, w: 7.6, sb: 6.2, d: 7, h: 2.7, wall: '#e9e1cf', roof: 'flat', rc: '#d9d0bd', parapet: .2 });
    win(FE, 4.2, .95, 1.0, 1.0, -6.2); door(FE, 6.1, .85, 2.0, -6.2, '#7a6a55');
    chimney(FE, 3.4, -10.5, 2.9, 1.7, '#ece4d2');
    RC(FE, 5.6, 0, 6.6, -6.2, L3, CEM2);
    wire(FE, 14, -6, 17.5, -6, 1.0, '#555'); wire(FE, 17.5, -6, 17.5, -9, 1.0, '#555'); wire(FE, 14, -9, 17.5, -9, 1.0, '#555'); wire(FE, 14, -6, 14, -9, 1.0, '#555');   // canil
    for (const [x, z] of [[12, -2], [20, -2.5], [26, -3]]) TREE(FE, x, z, rr(1.0, 1.2), BARE, '#5e5144');
    house(FE, { x0: 13, w: 8, sb: 24, d: 7, h: 2.7, wall: '#e6e0d4', roof: 'x', rc: '#7c8186', deg: 12 });
    // lote con pileta, deck, pérgola y quincho; pilares de ladrillo con alambre
    for (let x = 24; x <= 37.6; x += 3.4) B(FE, x - .2, x + .2, 0, -.4, 0, 1.6, '#a1593f');
    for (let x = 24; x < 37.5; x += 3.4) for (const y of [.4, .8, 1.2]) TR(FE, x + 1.7, y, -.2, 3.0, .014, .014, '#9aa0a4');
    CL(FE, 24, -.02, 37.6, -.4);
    B(FE, 37.8, 40.0, .04, -.06, 0, 1.7, '#8b5e3c');                            // portón de madera
    B(FE, 26.5, 33.5, -6.5, -11.5, -.05, .12, '#9a7651'); addFloor(...FE.W(26.5, -6.5), ...FE.W(33.5, -11.5), .12);   // deck
    B(FE, 27.4, 31.2, -7.3, -10.7, .1, .14, '#3fa8d8');                         // agua (sobresale 2 cm del deck)
    for (const [x, z] of [[33.8, -12.8], [38.2, -12.8], [33.8, -16.6], [38.2, -16.6]]) PO(FE, x, z, .14, 2.4, '#6b4a30');
    for (let k = 0; k < 7; k++) TR(FE, 36, 2.42, -12.8 - k * .63, 4.8, .08, .1, '#6b4a30');
    house(FE, { x0: 27.2, w: 9.6, sb: 17.5, d: 6, h: 2.6, tex: TEX.brick, roof: 'shed', rc: '#8b9196', dh: .5 });
    RC(FE, 24.2, -.3, 37.6, -17.5, L1, '#5f8a3a');
    // casa moderna beige de techo plano con reja negra
    house(FE, { x0: 41, w: 10.2, sb: 5, d: 10, h: 3.1, wall: '#d8cbb2', roof: 'flat', rc: '#cfc2a8', parapet: .3, pcol: '#d2c4aa' });
    win(FE, 42.8, .9, 1.4, 1.2, -5, '#2b3640', '#3a3c3e'); win(FE, 45.4, .9, 1.4, 1.2, -5, '#2b3640', '#3a3c3e'); door(FE, 43.9 + 3.8, 1.0, 2.2, -5, '#35383b');
    garage(FE, 49.5, 2.2, 2.2, -5, '#3a3d40');
    reja(FE, 40.2, 52, -.1, .3, 1.3, '#d2c4aa', '#1b1d1f', [[46.8, 50.2]]);
    RC(FE, 46.8, 0, 50.2, -5, L3, CEM);
    TREE(FE, 44, 1.6, 1.15, BARE, '#5e5144');
  }

  // ######################################################################
  // MANZANA 3 — Jujuy / Gran Av. 25 de Mayo / Dr. Brunet / Buenos Aires
  // ######################################################################
  {
    const FN = mkF(-398, -137, PI);          // Jujuy: x 0 (Buenos Aires) -> 82 (25 de Mayo)
    const FW = mkF(-480, -137, -PI / 2);     // 25 de Mayo: x 0 (Jujuy) -> 81.5 (Dr. Brunet)
    const FS = mkF(-480, -55.5, 0);          // Dr. Brunet: x 0 (25 de Mayo) -> 82 (Buenos Aires)
    const FE = mkF(-398, -55.5, PI / 2);     // Buenos Aires: x 0 (Dr. Brunet) -> 81.5 (Jujuy)

    // --- 25 de Mayo: tapial de ladrillo con columnas de hormigón
    ditch(FW, 0, 81.5);
    culvert(FW, 44.5, 1.4); culvert(FW, 57, 1.4);
    B(FW, 1.0, 5.6, .1, -.12, 0, .5, '#c9c6bd'); for (const x of [1.0, 3.3]) B(FW, x - .17, x + .17, .14, -.19, 0, 1.25, '#e9e7e1');
    CL(FW, 1, .15, 5.6, -.2);
    TB(FW, 5.6, 44, .1, -.1, 0, 2.2, TEX.brick, 1, .5);
    for (let x = 5.6; x <= 44.05; x += 3.84) B(FW, x - .17, x + .17, .15, -.15, 0, 2.32, '#c5c3bc');
    CL(FW, 5.6, .2, 44, -.2);
    // detrás del tapial: casa gris con tanques, galpón blanco y molino
    house(FW, { x0: 9, w: 10, sb: 8, d: 7, h: 3.0, wall: '#b4b6b3', roof: 'flat', rc: '#9c9e9b', parapet: .25 });
    tank(FW, 11.5, -12, 3.2, .5); tank(FW, 13.2, -12, 3.2, .5);
    galpon(FW, { x0: 30, x1: 42, zf: -6, zb: -20, h: 4.4, wall: '#eeeeeb', rc: '#c9cccd', deg: 14, axis: 'z' });
    {
      const mx = 25, mz = -13, mh = 10.5;
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) poleIn(FW.g, [mx + dx * 1.1, 0, mz + dz * 1.1], [mx + dx * .2, mh, mz + dz * .2], .06, '#9aa0a4');
      for (let y = 1.6; y < mh; y += 2.2) { const w = 2.2 - 1.8 * y / mh; TR(FW, mx, y, mz + w / 2, w, .04, .04, '#9aa0a4'); TR(FW, mx, y, mz - w / 2, w, .04, .04, '#9aa0a4'); TR(FW, mx + w / 2, y, mz, .04, .04, w, '#9aa0a4'); TR(FW, mx - w / 2, y, mz, .04, .04, w, '#9aa0a4'); }
      const rot = sub(FW, mx + .35, mz, 0);
      for (let k = 0; k < 18; k++) { const a = k * PI / 9; const bl = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.25, .2), ctx.lam({ color: '#e9e9e6' })); bl.position.set(.2, mh + .6 + Math.cos(a) * .72, Math.sin(a) * .72); bl.rotation.x = -a; rot.add(bl); }
      boxIn(rot, -.4, mh + .6, 0, 1.1, .22, .22, '#8a8f93'); boxIn(rot, -1.5, mh + .7, 0, .9, .7, .03, '#e5e5e2');
      CL(FW, mx - 1.2, mz + 1.2, mx + 1.2, mz - 1.2);
    }
    // casa crema con techo gris, torre de tanque, palmeras, muro de bloque con puertas negras
    RC(FW, 44, 3, 46, -8, L3, '#9c8a68');
    house(FW, { x0: 47, w: 10.6, sb: 7, d: 9, h: 2.9, wall: '#e6dcc4', roof: 'x', rc: '#8d9296', deg: 15 });
    win(FW, 49.2, .95, 1.3, 1.2, -7, '#2b3640', '#f2efe6'); win(FW, 54.8, .95, 1.3, 1.2, -7, '#2b3640', '#f2efe6'); door(FW, 52.0, .9, 2.05, -7, '#6a563f');
    B(FW, 58.2, 60.2, -12.0, -14.0, 0, 4.8, '#d9cfb8'); tank(FW, 59.2, -13.0, 4.8, .55, '#c9c9c6');
    wallX(FW, 46.2, 62.4, -.1, 1.7, '#d9d1bf', .22);
    door(FW, 51.4, .95, 1.95, .01, '#1f2224', '#1f2224');
    garage(FW, 57.6, 3.2, 1.6, .01, '#22262a');
    PALM(FW, 48.6, -3.2, .95); PALM(FW, 60.6, -4.0, 1.05);
    // baldío hasta la esquina de Dr. Brunet
    for (let k = 0; k < 14; k++) GRASS(FW, rr(63, 80), rr(-1, -24), rr(.8, 1.2));
    streetSign(-481.6, -53.9, 'Gran Av. 25 de Mayo', 'Dr. Brunet');

    // --- Jujuy (de Buenos Aires a 25 de Mayo)
    swGrass(FN, 5, 77, [[9.6, 10.6], [21, 24, 'auto'], [42.5, 43.5], [61.6, 64.4, 'auto'], [70, 73, 'auto']]);
    // casita blanca con tanque
    house(FN, { x0: 7, w: 6.4, sb: 7.2, d: 6, h: 2.7, wall: '#f1f0ec', roof: 'shed', rc: '#d4d4d0', dh: .35 });
    tank(FN, 9.4, -10.4, 3.1, .4); door(FN, 10.1, .9, 2.0, -7.2, '#e9e8e3', '#d0cfca'); win(FN, 12.0, 1.0, 1.0, .9, -7.2);
    RC(FN, 9.6, 0, 10.6, -7.2, L3, CEM);
    // casa blanca de techo gris con cerco de chapa verde (auto en la entrada)
    house(FN, { x0: 15.6, w: 9.6, sb: 5.4, d: 9, h: 2.8, wall: '#efeeea', roof: 'x', rc: '#8b9196', deg: 13 });
    win(FN, 17.4, .95, 1.4, 1.1, -5.4); door(FN, 20, .9, 2.05, -5.4, '#cfd2d2');
    TB(FN, 15.0, 20.4, .1, -.1, 0, 1.8, TEX.chapa, .9, 4, '#48795b'); CL(FN, 15, .15, 20.4, -.15);
    car(FN, 22.5, -2.6, PI / 2, '#5c6168');
    RC(FN, 21, 0, 24, -5.4, L3, CEM);
    galpon(FN, { x0: 25.8, x1: 31.4, zf: -3.6, zb: -13, h: 3.3, wall: '#8e9599', rc: '#7b8186', deg: 8, axis: 'z', chapa: false });
    // fila de casitas blancas de plan de vivienda
    for (const [x0, k] of [[32.6, 0], [39.8, 1], [47, 2]]) {
      house(FN, { x0, w: 6.6, sb: 6.4, d: 8, h: 2.6, wall: k === 1 ? '#f2f1ec' : '#ecebe6', roof: 'x', rc: '#a9aeb1', deg: 12, over: .35 });
      win(FN, x0 + 1.6, 1.0, 1.1, 1.0, -6.4); door(FN, x0 + 4.4, .85, 2.0, -6.4, '#f3f3f0', '#d1d0cb');
      tank(FN, x0 + 1.6, -12, 2.55 + .85, .38);
      PO(FN, x0 + 1.6, -12, .1, 3.35, '#d6d6d2');
    }
    coveredCar(FN, 35.2, -2.8, PI / 2 + .2);
    for (const x of [34.5, 41.5]) { B(FN, x - .55, x + .55, -2.0, -2.9, 0, .5, '#8a6a46'); }   // tarimas/pallets
    RC(FN, 42.5, 0, 43.5, -6.4, L3, CEM);
    // casa moderna beige de techo a cuatro aguas con garaje blanco y torre de tanque
    house(FN, { x0: 54, w: 11.6, sb: 6.4, d: 10, h: 3.0, wall: '#d9c7a6', roof: 'hip', rc: '#808589', rise: 1.5 });
    win(FN, 56.2, .9, 1.8, 1.3, -6.4, '#2b3640', '#f2efe8'); door(FN, 58.8, .9, 2.1, -6.4, '#f2efe8'); garage(FN, 63.0, 2.6, 2.2, -6.4);
    B(FN, 58.4, 60.0, -16.6, -18.2, 0, 4.9, '#e6e5e1'); tank(FN, 59.2, -17.4, 4.9, .5, '#2b2e31');
    wallZ(FN, 53.8, 0, -6.2, 1.6, '#ebe9e4');
    RC(FN, 61.6, 0, 64.4, -6.4, L3, CEM);
    // casa con muro de ladrillo y reja, garaje blanco
    TB(FN, 65.8, 67.6, .1, -.1, 0, 1.5, TEX.brick, 1, .5); CL(FN, 65.8, .15, 67.6, -.15);
    reja(FN, 67.6, 69.9, -.06, .3, 1.2, '#dedad2');
    house(FN, { x0: 66, w: 8.6, sb: 4.8, d: 9, h: 2.8, wall: '#8f8677', roof: 'flat', rc: '#7d756a', parapet: .25, pcol: '#8a8172' });
    win(FN, 67.6, 1.0, 1.1, 1.0, -4.8); garage(FN, 71.5, 2.6, 2.1, -4.8, '#f4f4f2');
    tank(FN, 67.4, -9, 3.05 + .2, .42);
    RC(FN, 70, 0, 73, -4.8, L3, CEM);
    TREE(FN, 75.2, -3.2, 1.25, ['#2f5c27', '#376630'], '#4d3f30');
    // pórtico de hormigón con murito blanco y casita gris con tanque
    B(FN, 76.4, 76.8, .1, -.3, 0, 2.7, '#e3e1dc'); B(FN, 78.6, 79.0, .1, -.3, 0, 2.7, '#e3e1dc'); B(FN, 76.3, 79.1, .12, -.32, 2.62, 2.92, '#e3e1dc');
    CL(FN, 76.4, .1, 76.8, -.3); CL(FN, 78.6, .1, 79.0, -.3);
    B(FN, 72.8, 76.3, .1, -.12, 0, .55, '#eeede9');
    house(FN, { x0: 76.2, w: 3.6, sb: 6, d: 5.6, h: 2.5, wall: '#8d8f8e', roof: 'flat', rc: '#7f817f' });
    tank(FN, 78.0, -8.4, 2.7, .38);
    for (const x of [6.5, 27, 45, 66]) TREE(FN, x, 1.6, rr(1.0, 1.2), BARE, '#5e5144');

    // --- Dr. Brunet (de 25 de Mayo a Buenos Aires)
    swGrass(FS, 5, 77, [[47.3, 49.7, 'auto'], [53.5, 54.5], [72.4, 73.6]]);
    RC(FS, 0, -.2, 34, -30, L1, '#728f44');
    for (let k = 0; k < 10; k++) GRASS(FS, rr(2, 32), rr(-1, -28), rr(.8, 1.2));
    for (const [x, z] of [[8, -6], [22, -12]]) BUSH(FS, x, z, rr(1.0, 1.4));
    // obra: platea de hormigón con malla naranja
    B(FS, 35.6, 45.2, -3, -12.6, -.05, .26, '#b8b5ad'); addFloor(...FS.W(35.6, -3), ...FS.W(45.2, -12.6), .26);
    for (const [xa, za, xb, zb] of [[34.8, -2.2, 46.0, -2.2], [46.0, -2.2, 46.0, -13.4], [34.8, -13.4, 46.0, -13.4], [34.8, -2.2, 34.8, -13.4]]) {
      const L = Math.hypot(xb - xa, zb - za);
      TR(FS, (xa + xb) / 2, .05, (za + zb) / 2, za === zb ? L : .03, 1.0, za === zb ? .03 : L, '#ff6a1f');
      for (let k = 0; k <= Math.round(L / 2.4); k++) PO(FS, xa + (xb - xa) * k / Math.round(L / 2.4), za + (zb - za) * k / Math.round(L / 2.4), .07, 1.15, '#6e6a62');
    }
    CL(FS, 34.8, -2.1, 46.0, -13.5);
    { const m = new THREE.Mesh(new THREE.ConeGeometry(1.3, .9, 10), ctx.lam({ color: '#c9b48a' })); m.position.set(40, .7, -8); FS.g.add(m); }
    B(FS, 37, 38.2, -4.0, -4.8, .26, .6, '#d9d6cf');
    // casa blanca con portón de madera, reja y arbolitos
    house(FS, { x0: 49.6, w: 7.6, sb: 4.4, d: 10, h: 2.9, wall: '#f1f0ec', roof: 'flat', rc: '#d9d8d3', parapet: .3 });
    win(FS, 51.4, .95, 1.4, 1.2, -4.4, '#2b3640', '#f6f5f1', '#262626'); door(FS, 54.0, .9, 2.05, -4.4, '#6c4b2e'); win(FS, 56.0, .95, 1.0, 1.2, -4.4, '#2b3640', '#f6f5f1', '#262626');
    tank(FS, 51, -12, 3.1, .45, '#3a3d40');
    B(FS, 46.8, 47.4, .12, -.48, 0, 1.6, '#f1f0ec'); B(FS, 47.4, 49.6, .06, -.04, 0, 1.75, '#7a5232');    // pilar del buzón + portón de madera
    for (let x = 47.6; x < 49.5; x += .22) B(FS, x - .04, x + .04, .09, .05, .05, 1.7, '#6a4428');
    reja(FS, 49.8, 57.2, -.1, .55, .9, '#f1f0ec', '#1e2022', [[53.5, 54.5]]);
    for (const x of [51.2, 55.6]) TREE(FS, x, -2.2, .75, ['#4d7d33', '#5a8a3a']);
    RC(FS, 47.4, 0, 49.6, -4.4, L3, CEM);
    hedge(FS, 57.4, 66.6, -.1, -1.1, 2.2, '#335f27');
    // HE: casa antigua blanca de la esquina Dr. Brunet y Buenos Aires (zócalo gris oscuro, molduras grises)
    {
      const x0 = 66.8, x1 = 81.4, zf = -2.6, zb = -14.6, h = 3.6;
      B(FS, x0, x1, zf, zb, 0, h, '#f1f0eb');
      B(FS, x0 - .04, x1 + .04, zf + .04, zb - .04, 0, .7, '#5b605f');                // zócalo
      B(FS, x0 - .06, x1 + .06, zf + .06, zb - .06, h - .3, h - .1, '#d9dad6');       // cornisa
      roofFlat(FS, x0, x1, zf, zb, h, '#cfcfc9', .06, .45, '#f1f0eb');
      for (const x of [69.2, 76.6]) { win(FS, x, 1.0, 1.1, 1.5, zf, '#2b3640', '#808683', '#222'); B(FS, x - .75, x + .75, zf + .025, zf - .03, .9, 2.65, '#9aa09e'); }
      B(FS, 71.9, 74.1, zf + .065, zf - .01, .005, 2.75, '#9aa09e'); door(FS, 73.0, 1.1, 2.4, zf + .05, '#3d2c22', '#9aa09e');
      chimney(FS, 70, -9, h + .2, 1.1, '#e9e8e3');
      // costado sobre Buenos Aires (en FE la pared está en z = -1.0... la casa llega a 1 m de la línea)
      garage(FE, 11.6, 2.6, 2.3, -(-398 - (-480 + x1)) + .04, '#f4f3ef');
      door(FE, 6.4, 1.4, 2.35, -(-398 - (-480 + x1)) + .04, '#f4f3ef', '#d8d6cf');
      CL(FS, x0, zf, x1, zb, '#c9b7a0');
      reja(FS, 66.6, 72.4, -.1, .55, .8, '#5b605f', '#1e2022');
      reja(FS, 73.6, 80.2, -.1, .55, .8, '#5b605f', '#1e2022');
      RC(FS, 66.8, 0, 81.4, -2.5, L1, '#5c8737');
      RC(FS, 72.4, 0, 73.6, -2.6, L3, '#bdb6a9');
    }

    // --- Buenos Aires (de Dr. Brunet a Jujuy)
    const fx = -(-398 - (-480 + 81.4));   // z local (FE) de la pared este de la casa de la esquina
    swGrass(FE, 5, 77, [[5.6, 7.2], [10.2, 13, 'auto'], [16, 19, 'auto'], [28.1, 29.1], [43, 49, 'auto'], [54.1, 55.1]]);
    RC(FE, 3, 0, 14.6, fx + .02, L3, '#b8b2a6');
    // muro de ladrillo con portón blanco, muro blanco y portón oscuro
    TB(FE, 15.0, 21, .1, -.12, 0, 2.4, TEX.brickOld, 1, .5); garage(FE, 17.5, 2.8, 2.2, .1, '#f2f1ed'); CL(FE, 15, .15, 21, -.15);
    wallX(FE, 21, 25, -.02, 2.2, '#efede8'); B(FE, 22.4, 24.4, .1, .06, 0, 1.95, '#2c2f31');
    // casa con galería y paño celeste y blanco; árbol frondoso
    house(FE, { x0: 25.4, w: 10.4, sb: 4.6, d: 10, h: 2.9, wall: '#ece5d6', roof: 'shed', rc: '#8f9497', dh: .5 });
    roofShed(FE, 25.4, 35.8, -1.6, -4.6, 2.55, 2.85, '#8f9497', .2);
    for (const x of [25.8, 30.6, 35.4]) B(FE, x - .12, x + .12, -1.6, -1.84, 0, 2.6, '#e6dfd0');
    for (const [y, c] of [[1.0, '#6fa8dc'], [1.3, '#f4f4f2'], [1.6, '#6fa8dc']]) B(FE, 31.4, 34.4, -4.6 + .05, -4.6 - .02, y, y + .3, c);
    door(FE, 28.6, .95, 2.05, -4.6, '#5a3d2a');
    TREE(FE, 29.5, -2.4, 1.55, ['#4f7d2e', '#5a8a35', '#47722b'], '#4d3f30');
    RC(FE, 28.1, 0, 29.1, -4.6, L3, CEM);
    // casa beige con puertas blancas y portón de chapa blanco; casita gris con aire
    house(FE, { x0: 36.2, w: 10, sb: 3.2, d: 10, h: 2.9, wall: '#d7bfa1', roof: 'x', rc: '#8b9196', deg: 13 });
    door(FE, 38.6, 1.4, 2.1, -3.2, '#f4f3ef', '#e1ddd3'); win(FE, 41.2, 1.0, 1.2, 1.0, -3.2, '#2b3640', '#f4f3ef'); garage(FE, 44.6, 2.6, 2.2, -3.2);
    B(FE, 46.4, 49, .08, -.04, 0, 2.0, '#efeeea'); CL(FE, 46.4, .12, 49, -.08);
    RC(FE, 43, 0, 49, -3.2, L3, CEM);
    house(FE, { x0: 49.4, w: 6.6, sb: 4.2, d: 8, h: 2.7, wall: '#9fa3a3', roof: 'flat', rc: '#8f9393' });
    win(FE, 51.6, 1.0, 1.1, 1.0, -4.2); B(FE, 52.55, 53.45, -4.12, -4.3, 1.75, 2.3, '#ecebe7'); door(FE, 54.6, .85, 2.0, -4.2, '#e9e8e4');
    RC(FE, 54.1, 0, 55.1, -4.2, L3, CEM);
    // terreno hasta Jujuy con casita gris al fondo
    RC(FE, 56.4, -.2, 77, -30, L1, '#6c8f41');
    house(FE, { x0: 63, w: 7.4, sb: 16, d: 7, h: 2.6, wall: '#a7aaa9', roof: 'x', rc: '#8a8f93', deg: 10 });
    for (const [x, z] of [[60, -3], [69, -2.5], [74, -4]]) TREE(FE, x, z, rr(1.0, 1.25), BARE, '#5e5144');

    // pulmones de manzana: patios y arboleda
    RC(FS, 47, -15, 66, -40, L1, PASTO2);
    for (const [x, z] of [[24, -42], [32, -52], [44, -60], [56, -46], [62, -58], [14, -56]]) TREE(FS, x, z, rr(1.1, 1.5), pk([LEAFY, BARE]));
  }

  // pulmón de la manzana 2 y fondo de la 1
  {
    const F = mkF(-480, -153, 0);
    for (const [x, z] of [[30, -30], [40, -44], [46, -58], [24, -60], [60, -44], [34, -48]]) TREE(F, x, z, rr(1.1, 1.5), pk([LEAFY, BARE]));
    const F1 = mkF(-480, -250, 0);
    for (const [x, z] of [[46, -40], [58, -32], [66, -50], [74, -40]]) TREE(F1, x, z, rr(1.0, 1.4), pk([LEAFY, BARE]));
  }

  // marca para el chequeo de profundidades
  for (const g of mine) g.traverse(o => { if (o.isMesh) o.userData.mz25 = true; });
}
