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
    tejido: makeTex(64, 64, (cx, w, h) => {   // tejido romboidal metálico en diagonal (para alambrados interiores de patios)
      cx.clearRect(0, 0, w, h);
      cx.strokeStyle = 'rgba(175, 182, 188, 0.92)';
      cx.lineWidth = 2.2;
      for (let i = -w; i <= w * 2; i += 16) {
        cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i + h, h); cx.stroke();
        cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i - h, h); cx.stroke();
      }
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
    if (o.frontHole && axis === 'x') {   // portón abierto: se puede entrar, chocan solo los muros
      const t = .25, ha = cz - o.frontHole[1], hb = cz - o.frontHole[0];
      CL(F, x0, zf, x1, zf - t, map); CL(F, x0, zb + t, x1, zb, map); CL(F, x1 - t, zf, x1, zb, map);
      CL(F, x0, zf, x0 + t, hb, map); CL(F, x0, ha, x0 + t, zb, map);
    } else CL(F, x0, zf, x1, zb, map);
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
  // pared de tejido romboidal diagonal (alambrados interiores de patios)
  function wireMesh(F, xa, za, xb, zb, h = 1.45, postCol = '#7a7e82', colide = false, yOff = 0) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 2.8)), ry = Math.atan2(-(zb - za), xb - xa);
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      PO(F, xa + (xb - xa) * t, za + (zb - za) * t, k % n === 0 ? .10 : .075, h + .08, postCol, yOff);
    }
    const tex = TEX.tejido.clone();
    tex.needsUpdate = true; tex.repeat.set(Math.max(1, L / .9), Math.max(1, h / .9));
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .28, side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L, h), mat);
    m.position.set((xa + xb) / 2, h / 2, (za + zb) / 2);
    m.rotation.y = ry;
    F.g.add(m);
    for (const y of [.08, h - .04]) TR(F, (xa + xb) / 2, y + yOff, (za + zb) / 2, L, .022, .022, '#9fa6ac', ry);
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
  const BARE = ['#3f6b2a', '#4b7a30', '#557f35', '#38602a', '#5e8a3a'];
  const LEAFY = ['#3f6b2a', '#4b7a30', '#557f35', '#38602a'];

  // ======================================================================
  // VEHÍCULOS Y MÁQUINAS (decorado, con colisión)
  // ======================================================================
  const sub = (F, x, z, ryL) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ryL; F.g.add(s); return s; };
  const wheel = (g, x, y, z, r, w, col = '#1d1f21') => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14).rotateX(PI / 2), ctx.lam({ color: col })); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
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

  // ======================================================================
  // DETALLES QUE SE REPITEN EN LAS FOTOS
  // ======================================================================
  // poste de luz de hormigón con cruceta (los de la cooperativa, en las banquinas y veredas)
  function pole(F, x, z, h = 8.2) {
    PO(F, x, z, .26, h, '#b9b6ae');
    TR(F, x, h - .45, z, .1, .1, 1.5, '#8f8b83');
    for (const s of [-.6, 0, .6]) TR(F, x, h - .33, z + s, .06, .14, .06, '#e6e3dc');
    const [X, Z] = F.W(x, z); addCol(X - .15, Z - .15, X + .15, Z + .15, h);
  }
  // árbol de vereda podado "a cabeza" (plátanos/fresnos de Brunet y Buenos Aires): tronco, nudos y varitas
  // árbol podado de vereda con copa verde frondosa (hojas en verano)
  function pruned(F, x, z, s = 1) {
    const [X, Z] = F.W(x, z), y0 = F.g.position.y || 0;
    trunks.add(X, y0, Z, .34 * s, 2.5 * s, .34 * s, 0, '#7c7468');
    for (let k = 0; k < 4; k++) {
      const a = k * PI / 2 + rr(-.4, .4), d = .45 * s;
      trunks.add(X + Math.cos(a) * d * .5, y0 + 2.3 * s, Z + Math.sin(a) * d * .5, .18 * s, .75 * s, .18 * s, 0, '#726a5e');
      crowns.add(X + Math.cos(a) * d * 1.35, y0 + 3.45 * s, Z + Math.sin(a) * d * 1.35, 1.15 * s, 1.05 * s, 1.15 * s, rr(0, 6), pk(LEAFY));
    }
    crowns.add(X, y0 + 4.1 * s, Z, 1.45 * s, 1.25 * s, 1.45 * s, rr(0, 6), pk(LEAFY));
    addCol(X - .2, Z - .2, X + .2, Z + .2, 3);
  }
  // arbolito redondo de vereda (citrus/ligustrina recortada)
  const ballTree = (F, x, z, s = 1) => { const [X, Z] = F.W(x, z); trunks.add(X, 0, Z, .16 * s, 1.5 * s, .16 * s, 0, '#5d4a37'); crowns.add(X, 1.55 * s, Z, 1.5 * s, 1.3 * s, 1.5 * s, rr(0, 6), pk(['#5f8a2f', '#6b9636', '#577f2c'])); };
  // ventana en una pared lateral (mira a +x si dir = 1, a -x si dir = -1)
  function sideWin(F, xw, z, y0, w, h, dir, glass = '#2b3640', frame = '#e8e6e0', reja) {
    const a = xw - .02 * dir, b = xw + .045 * dir, c = xw + .065 * dir;
    B(F, Math.min(a, b), Math.max(a, b), z + w / 2 + .06, z - w / 2 - .06, y0 - .06, y0 + h + .06, frame);
    B(F, Math.min(xw - .01 * dir, c), Math.max(xw - .01 * dir, c), z + w / 2, z - w / 2, y0, y0 + h, glass);
    if (reja) for (let k = 1; k < Math.round(w / .14); k++) TR(F, xw + .1 * dir, y0, z - w / 2 + k * w / Math.round(w / .14), .02, h, .02, reja);
  }
  function sideDoor(F, xw, z, w, h, dir, col = '#6b4a2f', frame = '#e8e6e0') {
    const a = xw - .02 * dir, b = xw + .065 * dir, c = xw + .085 * dir;
    B(F, Math.min(a, b), Math.max(a, b), z + w / 2 + .06, z - w / 2 - .06, 0, h + .06, frame);
    B(F, Math.min(xw - .01 * dir, c), Math.max(xw - .01 * dir, c), z + w / 2, z - w / 2, .005, h, col);
  }
  // persianas de madera/PVC abiertas a los costados de una ventana del frente
  const shutters = (F, x, y0, w, h, zw, col = '#f1efe9') => { for (const s of [-1, 1]) B(F, x + s * (w / 2 + .1) - .26, x + s * (w / 2 + .1) + .26, zw + .1, zw + .05, y0 - .04, y0 + h + .04, col); };
  // aire acondicionado sobre la fachada
  const ac = (F, x, y, zw) => { B(F, x - .42, x + .42, zw + .32, zw + .02, y, y + .55, '#e9e9e6'); B(F, x - .3, x + .3, zw + .335, zw + .3, y + .08, y + .47, '#b7bab9'); };
  // galería: columnas al frente y techito a un agua desde la pared (zw) hasta zw + dep
  function gallery(F, x0, x1, zw, dep, h, postCol = '#e6e2da', roofCol = '#8b9196', posts = 3) {
    for (let k = 0; k < posts; k++) { const x = x0 + .12 + (x1 - x0 - .24) * k / (posts - 1); B(F, x - .09, x + .09, zw + dep - .02, zw + dep - .2, 0, h - .1, postCol); }
    roofShed(F, x0, x1, zw + dep, zw + .02, h - .12, h + .16, roofCol, .15);
    RC(F, x0, zw + dep, x1, zw, L4, '#b3aca0');
  }
  // buzón/pilar de luz de mampostería con medidor
  const meter = (F, x, z, col = '#a8614a') => { B(F, x - .32, x + .32, z + .25, z - .25, 0, 1.45, col); B(F, x - .38, x + .38, z + .31, z - .31, 1.43, 1.53, '#8f8a82'); B(F, x - .2, x + .2, z + .27, z + .24, .7, 1.2, '#d9d7d0'); const [X, Z] = F.W(x, z); addCol(X - .35, Z - .35, X + .35, Z + .35, 1.5); };
  // bicicleta tirada o apoyada
  function bike(F, x, z, ryL, lying) {
    const g = sub(F, x, z, ryL); if (lying) g.rotation.z = PI / 2 - .05;
    for (const wx of [-.52, .52]) { const m = new THREE.Mesh(new THREE.TorusGeometry(.33, .025, 6, 18), ctx.lam({ color: '#202224' })); m.position.set(wx, lying ? .05 : .35, 0); if (lying) m.rotation.x = PI / 2; g.add(m); }
    if (!lying) { boxIn(g, 0, .55, 0, 1.0, .04, .04, '#3c6fb0'); boxIn(g, -.12, .45, 0, .04, .5, .04, '#3c6fb0', 0, .4); boxIn(g, .42, .7, 0, .04, .7, .04, '#3c6fb0', 0, -.3); }
    else boxIn(g, 0, .06, 0, 1.0, .04, .04, '#3c6fb0');
  }
  // moto estacionada
  function moto(F, x, z, ryL, col = '#1d1f22') {
    const g = sub(F, x, z, ryL);
    for (const wx of [-.65, .65]) wheel(g, wx, .3, 0, .3, .1);
    boxIn(g, 0, .62, 0, 1.1, .3, .26, col); boxIn(g, -.2, .82, 0, .6, .1, .24, '#151515'); boxIn(g, .6, .95, 0, .06, .5, .5, '#2a2a2a');
    colObj(F, x, z, ryL, 1.9, .6, 1.1);
  }
  // perro (para darle vida a las veredas de las fotos)
  function dog(F, x, z, ryL, col = '#c9a46e') {
    const g = sub(F, x, z, ryL);
    boxIn(g, 0, .42, 0, .7, .26, .22, col); boxIn(g, .42, .58, 0, .22, .2, .18, col); boxIn(g, .55, .54, 0, .12, .1, .12, '#3a2c20');
    for (const [lx, lz] of [[.25, .07], [.25, -.07], [-.25, .07], [-.25, -.07]]) boxIn(g, lx, .15, lz, .06, .3, .06, col);
    boxIn(g, -.4, .5, 0, .2, .05, .05, col, 0, .5);
  }
  // pila de leña
  const lenia = (F, x, z, n = 14) => { for (let k = 0; k < n; k++) { const m = cylIn(F.g, x + (k % 5) * .26 - .5, .14 + Math.floor(k / 5) * .25, z, .12, 1.4, '#7a5a3c', PI / 2); m.rotation.y = PI / 2 + rr(-.1, .1); } };
  // tanque de agua sobre torre de caños (los de las casitas del plan)
  function tankTower(F, x, z, h, r = .45) { lattice(F, x, z, .7, h, '#c9c9c4', 1.2); B(F, x - .45, x + .45, z + .45, z - .45, h - .02, h + .06, '#a9aaa6'); tank(F, x, z, h + .06, r); }
  // casita de techo plano tipo vivienda social (con tanque arriba)
  function casita(F, x0, w, sb, d, wall, o = {}) {
    house(F, { x0, w, sb, d, h: 2.7, wall, roof: o.roof || 'shed', rc: o.rc || '#c9cbc9', dh: .35, map: '#d6d0c4', ...o });
    const zf = -sb;
    door(F, x0 + (o.doorAt ?? w * .32), .85, 2.0, zf, o.doorCol || '#efeeea', '#cfcdc7');
    win(F, x0 + (o.winAt ?? w * .72), 1.0, 1.1, 1.0, zf, '#2b3640', '#ebeae5', o.reja);
    if (o.tank !== false) tank(F, x0 + (o.tankAt ?? w * .3), zf - d * .55, 2.7 + (o.roof === 'flat' ? .2 : .55), .4, '#2a2c2e');
  }

  // ######################################################################
  // MANZANA 1 — Bv. Lavalle / Gran Av. 25 de Mayo / San Luis / Buenos Aires
  // (posiciones medidas sobre la foto satelital)
  // ######################################################################
  {
    const FW = mkF(-480, -328.5, -PI / 2);   // 25 de Mayo: x 0 (Lavalle) -> 78.5 (San Luis)
    const FS = mkF(-480, -250, 0);           // San Luis:   x 0 (25 de Mayo) -> 82.5 (Buenos Aires)
    const FE = mkF(-397.5, -250, PI / 2);    // Buenos Aires: x 0 (San Luis) -> 78.5 (Lavalle)
    const FN = mkF(-397.5, -328.5, PI);      // Bv. Lavalle: x 0 (Buenos Aires) -> 82.5 (25 de Mayo)

    // ---- pisos: mitad oeste de pasto seco (acopio), potrero del medio, huella de tierra desde Lavalle
    RC(FW, .2, -.2, 78.3, -46, L1, SECO);
    RC(FN, .2, -.2, 36.4, -30, L1, PASTO);
    RC(FN, 50, 3, 55, -28.5, L3, '#9c8a68');             // huella de tierra que entra desde Lavalle
    RC(FW, 67.6, 3, 71.4, -18, L3, '#9c8a68');           // huella de la tranquera de 25 de Mayo
    ditch(FW, 0, 66.6); ditch(FW, 72.4, 78.5);
    culvert(FW, 67.2, 1.4); culvert(FW, 71.8, 1.4);

    // ---- G1: galpón parabólico grande de chapa oxidada, boca abierta a Lavalle, tractor adentro
    arch(FW, { x0: .5, x1: 28, zf: -3.2, zb: -21.2, h: 5.2, rise: 3.4, axis: 'x', wall: '#9aa1a5', rc: '#8e4f36', endCol: '#a9b0b3', frontCol: '#a9b0b3', frontHole: [-4, 4, 4.6] });
    B(FW, .32, .42, -3.6, -8.0, 0, 4.6, '#b9bfc2');                 // portón corredizo corrido a un lado
    B(FW, .32, .42, -16.4, -20.8, 0, 4.6, '#b9bfc2');               // y la otra hoja
    TR(FW, .37, 4.86, -12.2, .08, .08, 17.6, '#7d8489');             // riel
    tractor(FW, 7, -12.2, PI, '#2e5aa0');
    for (const [x, z, c] of [[22.6, -4.4, '#2d5fa8'], [23.5, -4.4, '#2d5fa8'], [25.6, -19.8, '#3a7bc8']]) cylIn(FW.g, x, .45, z, .3, .9, c);
    B(FW, 18.8, 20.0, -19.6, -20.6, 0, .78, '#6d5a43');               // banco de trabajo de chapa
    cylIn(FW.g, 21.4, .28, -19.8, .28, .56, '#8b3a2a');                // tambor rojo
    header(FW, 16, -8, 0, 8);                                           // cabezal guardado
    // anexo de chapa oxidada (pegado al galpón, sobre Lavalle) y alero largo de chapa
    galpon(FW, { x0: .5, x1: 7.2, zf: -21.4, zb: -26, h: 4.2, wall: '#9da3a6', rc: '#8b4f34', deg: 12, axis: 'x' });
    B(FW, .38, .46, -22.4, -25.0, 0, 3.6, '#b4babd');
    galpon(FW, { x0: 7.4, x1: 29.8, zf: -21.4, zb: -27.4, h: 4.4, wall: '#a4aaad', rc: '#8f7a66', deg: 6, axis: 'x' });
    // ---- edificio blanco alto (secadora), noria reticulada y silo
    house(FW, { x0: 28.4, w: 9.3, sb: 10, d: 10, h: 6.2, wall: '#e9e9e5', roof: 'flat', rc: '#cfd1d0', parapet: .3, pcol: '#e2e2de', map: '#c9c9c4' });
    B(FW, 30.4, 33.4, -9.93, -10.02, 0, 3.6, '#c9cdcf');
    silo(FW, 41.5, -14, 3.6, 7.6, 2.4);
    lattice(FW, 38.8, -19.2, 1.1, 17, '#8a8f93');
    B(FW, 38.0, 39.6, -18.4, -20.0, 16.9, 18.1, '#9ea4a8');
    poleIn(FW.g, [39.4, 17.6, -18.6], [41.5, 10.6, -14.6], .14, '#8f9599');     // caño al silo
    poleIn(FW.g, [38.2, 17.4, -19.6], [29.4, 6.6, -12.0], .13, '#8f9599');     // caño a la secadora
    for (const k of [0, 1, 2]) poleIn(FW.g, [38.8, 17.6, -19.2], [38.8 + [-6, 7, 2][k], 0, -19.2 + [6, 4, -9][k]], .018, '#5e6266');   // vientos
    // ---- cortina de árboles sobre 25 de Mayo y monte que cruza hasta el medio de la manzana
    for (const x of [6, 11, 16, 21, 26, 31, 36.5, 46.5, 51.5, 56, 61, 64.4, 74.4, 77.6]) TREE(FW, x + rr(-.6, .6), -1.4, rr(1.15, 1.45), LEAFY, '#4d3f30');
    for (const [x, z] of [[4, -24.5], [9, -30], [14, -26], [19.5, -33], [25, -27], [30, -34], [35.5, -27.5], [41, -33], [46, -26], [50, -32], [5, -34], [24.5, -36.5], [40, -24]])
      TREE(FS, x + rr(-.8, .8), z + rr(-.8, .8), rr(1.35, 1.7), ['#2f5226', '#355a2a', '#3d6a2c'], '#4b3b2c');
    PO(FW, 67.5, -.2, .16, 1.55, '#e8e6df'); PO(FW, 71.5, -.2, .16, 1.55, '#e8e6df');
    { const g = sub(FW, 71.5, -.25, PI + 1.1); for (const y of [.35, .7, 1.05, 1.35]) boxIn(g, 1.9, y, 0, 3.8, .08, .07, '#efede6'); boxIn(g, 3.75, .75, 0, .1, 1.45, .08, '#efede6'); boxIn(g, 1.9, .85, 0, 3.9, .07, .06, '#efede6', 0, .33); }
    for (let x = 0; x < 66.5; x += 3.2) PO(FW, x + .4, -.4, .1, 1.2, '#6a533c');   // alambrado del frente
    for (const y of [.4, .8, 1.1]) TR(FW, 33.4, y, -.4, 66, .016, .016, '#9aa0a4');
    pole(FW, 2, 2.6); pole(FW, 40, 2.6); pole(FW, 76, 2.6);
    streetSign(-481.6, -330.0, 'Gran Av. 25 de Mayo', 'Bv. Lavalle');
    streetSign(-481.6, -248.6, 'Gran Av. 25 de Mayo', 'San Luis');
    truck(FS, 6.5, 1.5, 0, '#f0f0ec', 'lona');                       // camión blanco estacionado en San Luis

    // ---- Bv. Lavalle: tolva amarilla, acoplados, sembradora sobre la huella, potrero
    header(FN, 45.2, -1.6, 0, 8.6);
    boxTrailer(FN, 31.6, -2.6, .35, 5.6);
    seeder(FN, 51.8, -20, PI / 2);
    tankTrailer(FN, 36.6, -24, PI / 2);
    for (const [x, z] of [[38, -1.2], [39.4, -1.4], [40.8, -1.1]]) B(FN, x - .55, x + .55, z + .45, z - .45, 0, .8, '#ecebe6');   // bolsones blancos
    PO(FN, 49.5, -.8, .2, 1.1, '#e2e0da');                                       // mojón blanco de la entrada
    for (const [x, z] of [[26, -12], [33, -18], [42, -9], [46, -24]]) GRASS(FN, x, z, 1.1);
    // jardín cercado de la esquina con Buenos Aires: ligustro con fotinias, postes y alambrado
    hedge(FN, .6, 22.4, -.3, -1.1, 1.6, '#3b6829', ['#b8402e', '#c4553a', '#a93a2b']);
    for (let x = 1.4; x < 22.4; x += 2.9) PO(FN, x, .3, .14, 1.25, '#7a6a55');
    wire(FN, 27, -1.2, 27, -16.6, 1.3, '#6a533c');
    wire(FN, 22.6, -1.2, 27, -1.2, 1.3, '#6a533c');
    wire(FN, .4, -16.6, 27, -16.6, 1.3, '#6a533c');
    for (const [x, z] of [[4, -5], [9.5, -4.2], [16, -4.4], [22.5, -5.6]]) TREE(FN, x, z, rr(.9, 1.1), BARE);
    TREE(FN, 6, -10, 1.3, LEAFY);
    for (const x of [3, 10, 17, 25, 33]) TREE(FN, x, 1.6, rr(.85, 1.05), BARE, '#5e5144');
    pole(FN, 21, 2.2); pole(FN, 57, 2.2);

    // ---- San Luis: acoplados y tractor sobre la tierra, parabólico de ladrillo, terreno con árboles
    RC(FS, 25, -.4, 45, -20, L2, TIERRA);
    { const g = sub(FS, 20.7, -15, 0); boxIn(g, 0, 1.25, 0, 7.4, 1.5, 2.4, '#2f6d7d'); boxIn(g, 0, .38, 0, 7.4, .22, 2.2, '#3a3a3a'); for (const wx of [-2.4, -1.4, 2.6]) for (const wz of [1.0, -1.0]) wheel(g, wx, .42, wz, .42, .28); colObj(FS, 20.7, -15, 0, 7.4, 2.6, 2.1); }   // acoplado con lona
    tankTrailer(FS, 34, -13, PI / 2);
    boxTrailer(FS, 36.9, -15, PI / 2, 7);
    tractor(FS, 30.6, -5.5, PI / 2 + .2, '#b23a2c');
    B(FS, 33, 35.6, -5, -8.7, 0, 1.5, '#2e5aa8'); CL(FS, 33, -5, 35.6, -8.7);             // cajón azul
    for (let x = 25; x < 45.5; x += 3.4) PO(FS, x, -.3, .11, 1.25, '#6a533c');
    for (const y of [.45, .85]) TR(FS, 35.2, y, -.3, 20.4, .016, .016, '#9aa0a4');
    for (const x of [3, 9.5, 16, 27]) TREE(FS, x, -1.3, rr(1.05, 1.3), LEAFY, '#4d3f30');
    // anexo bajo pegado al galpón (puerta y ventanita)
    house(FS, { x0: 45.2, w: 2.4, sb: 5.4, d: 6.6, h: 3.0, tex: TEX.brickOld, roof: 'flat', rc: '#d8d6d0', map: '#a98b74' });
    door(FS, 46.4, .9, 2.0, -5.4, '#6a4a32');
    meter(FS, 44.6, -.6); PO(FS, 44.1, .4, .14, 7.2, '#b0473c');
    // G4: parabólico de ladrillo (costados de ladrillo, portones blancos de 3 hojas), largo hacia el fondo
    RC(FS, 47.4, 3, 56.3, -.3, L3, CEM2);
    arch(FS, { x0: 47.8, x1: 55.9, zf: -.4, zb: -24.5, h: 4.4, rise: 2.4, axis: 'z', wall: '#a35d43', rc: '#c9cdcf', endCol: '#e8e9e6', frontCol: '#eeeeea', longTex: TEX.brick, longTexSide: 0 });
    for (let k = 0; k < 3; k++) { const a = 48.3 + k * 2.4; B(FS, a + .04, a + 2.36, -.34, -.4, .01, 4.1, '#f4f4f0'); B(FS, a + 1.17, a + 1.23, -.31, -.35, .01, 4.1, '#cfd1ce'); }
    TR(FS, 51.85, 4.2, -.3, 7.8, .1, .1, '#9aa0a3');
    // terreno arbolado con alambrado y cerquito de madera
    for (let x = 57; x < 66.5; x += 2.4) PO(FS, x, -.2, .1, 1.2, '#6a533c');
    for (const y of [.45, .85]) TR(FS, 61.8, y, -.2, 9.6, .016, .016, '#9aa0a4');
    for (let x = 60; x < 63.4; x += .35) B(FS, x - .05, x + .05, -9.9, -10.05, 0, rr(.9, 1.15), '#8a6a46');
    for (const [x, z] of [[58.6, -14], [62.2, -20], [64.6, -13.4], [59.2, -22.6], [61.6, -5.4]]) TREE(FS, x, z, rr(1.1, 1.35), LEAFY, '#4d3f30');
    // galpón parabólico blanco (cerrado) detrás de la casita blanca
    arch(FS, { x0: 67.2, x1: 76.1, zf: -13.1, zb: -23.3, h: 3.8, rise: 1.9, axis: 'z', wall: '#e4e6e5', rc: '#dcdfdf', endCol: '#e9eae8', frontCol: '#eef0ef' });
    B(FS, 70.2, 73.2, -13.03, -13.1, .01, 2.4, '#dfe2e1');
    house(FS, { x0: 67.2, w: 3.8, sb: 8.6, d: 4.3, h: 2.6, wall: '#eeeeea', roof: 'flat', rc: '#d6d6d1', parapet: .15 });
    door(FS, 68.6, .85, 2.0, -8.6, '#8a8f93');
    RC(FS, 71.2, -.2, 73.6, -13, L3, CEM);
    // H1: casa de ladrillo visto de la esquina San Luis y Buenos Aires (mz_sl_1 / mz_sl_2: techo de chapa a dos aguas, costado blanco liso con puerta hacia Buenos Aires, murete blanco bajo con pilarcito de ladrillo)
    {
      const x0 = 73.2, w = 8.0, sb = 1.4, d = 7.4, h = 2.95;
      TB(FS, x0, x0 + w, -sb, -sb - d, 0, h, TEX.brickOld, 1, .5);
      // Costado este (hacia Buenos Aires) y oeste revocados en blanco liso (sin galería falsa)
      B(FS, x0 + w - .02, x0 + w + .04, -sb + .02, -sb - d - .02, 0, h - .01, '#ecebe6');
      B(FS, x0 - .04, x0 + .02, -sb + .02, -sb - d - .02, 0, h - .01, '#e8e5de');
      roofX(FS, x0, x0 + w, -sb, -sb - d, h, 17, '#a5abaf', '#ecebe6', .42, .32);
      // Frente sobre San Luis: ventanita izq, ventana con postigos blancos, puerta blanca en entrada y ventana der con postigos
      win(FS, x0 + 1.15, 1.0, .65, 1.15, -sb, '#2b3640', '#f0efea');
      win(FS, x0 + 2.95, 1.0, 1.15, 1.15, -sb, '#2b3640', '#f0efea'); shutters(FS, x0 + 2.95, 1.0, 1.15, 1.15, -sb);
      door(FS, x0 + 4.95, .92, 2.05, -sb, '#eceae4', '#d8d5ce');
      win(FS, x0 + 6.75, 1.0, 1.15, 1.15, -sb, '#2b3640', '#f0efea'); shutters(FS, x0 + 6.75, 1.0, 1.15, 1.15, -sb);
      chimney(FS, x0 + 1.3, -sb - 5.2, 2.4, 3.3, '#8f5a45');
      // Costado blanco sobre Buenos Aires: puerta oscura cerca de la esquina delantera
      door(FE, 2.2, .88, 2.02, -1.3, '#46382d', '#d8d5ce');
      CL(FS, x0, -sb, x0 + w, -sb - d, '#c9b7a0');
      // Murete bajo blanco en el frente con entrada al medio y pilarcito de ladrillo visto
      B(FS, 70.6, 77.2, -.05, -.28, 0, .66, '#ebe8e0'); CL(FS, 70.6, -.02, 77.2, -.30);
      B(FS, 78.6, 81.4, -.05, -.28, 0, .66, '#ebe8e0'); CL(FS, 78.6, -.02, 81.4, -.30);
      TB(FS, 78.3, 78.95, .02, -.55, 0, 1.48, TEX.brickOld, 1, .5);
      B(FS, 78.25, 79.0, .06, -.60, 1.46, 1.56, '#b7b3aa');
      RC(FS, 77.2, 2.6, 78.6, -1.4, L3, CEM);
      bike(FS, 78.4, 1.4, .45, true);
      moto(FE, 10, -1.2, PI / 2);
    }
    TR(FS, 41, .02, 2.92, 56, .14, .2, '#bdb9b0');
    TR(FS, 76, .02, 2.92, 13, .14, .2, '#d8b23a');
    TR(FE, 6, .02, 2.92, 12, .14, .2, '#d8b23a');
    car(FS, 66.5, 1.6, PI, '#2a2e33');
    pole(FS, 58, 2.6); pole(FS, 80.6, 2.6);

    // ---- Buenos Aires (de San Luis a Lavalle)
    truck(FE, 18, 1.45, 0, '#ecebe4', null);
    truck(FE, 28, 1.45, 0, '#f1f1ec', 'madera');
    truck(FE, 38.5, 1.45, 0, '#eeeeea', 'lona');
    // muro de bloque blanco (detrás asoma el parabólico blanco)
    wallX(FE, 14.2, 21.4, -.1, 1.8, '#e7e5df');
    TREE(FE, 12.4, -2.6, 1.0, LEAFY, '#4d3f30');
    // tapial premoldeado gris con portón de chapa oxidado; detrás la casa de ladrillo de techo gris
    TB(FE, 21.8, 32, .1, -.1, 0, 2.0, TEX.premold, 1, 1);
    for (let x = 21.8; x <= 32.1; x += 2.04) B(FE, x - .12, x + .12, .16, -.16, 0, 2.15, '#8d8e8a');
    B(FE, 26.15, 29.85, .14, .1, 0, 1.95, '#8e5a3a'); for (let x = 26.3; x < 29.8; x += .25) B(FE, x - .03, x + .03, .15, .13, 0, 1.95, '#7a4b31');
    CL(FE, 21.8, .2, 32, -.2);
    house(FE, { x0: 26.2, w: 7.6, sb: 5, d: 7.5, h: 2.8, tex: TEX.brickOld, roof: 'x', rc: '#a3a9ad', deg: 14, gableCol: '#9a6450' });
    win(FE, 28, .95, 1.2, 1.1, -5); door(FE, 31.4, .9, 2.0, -5, '#4b3826');
    TREE(FE, 24.4, -3.2, 1.0, LEAFY, '#4d3f30');
    BUSH(FE, 33.4, -1.4, 1.1);
    caravan(FE, 37, -4.4, .1);
    // corralón: tierra, galpón de ladrillo abierto al fondo, leña, grúa roja, camionetas, moto
    RC(FE, 33.6, 3, 47.4, -36, L3, TIERRA);
    {
      const x0 = 44, x1 = 51, zf = -27, zb = -33;
      TB(FE, x0, x0 + .2, zf, zb + .2, 0, 2.7, TEX.brickOld, 1, .5); TB(FE, x1 - .2, x1, zf, zb + .2, 0, 2.7, TEX.brickOld, 1, .5); TB(FE, x0, x1, zb + .2, zb, 0, 3.2, TEX.brickOld, 1, .5);
      wedge(FE, x0, x0 + .2, zf, zb + .2, 2.7, .45, '#8e5a45'); wedge(FE, x1 - .2, x1, zf, zb + .2, 2.7, .45, '#8e5a45');
      roofShed(FE, x0, x1, zf, zb, 2.7, 3.2, '#8d9296', .3);
      CL(FE, x0, zf, x1, zb, '#a98b74');
    }
    lenia(FE, 36, -21, 15);
    { const g = sub(FE, 38.2, -16, .3); boxIn(g, 0, .7, 0, 3, .5, 1.6, '#c0392b'); poleIn(g, [0, 1, 0], [1.6, 4.2, 0], .14, '#c0392b'); boxIn(g, 0, 1.3, 0, .8, .8, .8, '#a93226'); colObj(FE, 38.2, -16, .3, 3, 1.8, 2); }
    pickup(FE, 41.4, -7, PI / 2 + .1, '#2a2d30');
    pickup(FE, 44.8, -14, PI / 2 - .06, '#26282b');
    moto(FE, 43.4, -2.6, PI / 2 + .4, '#20252b');
    // Casa grande de ladrillo oscuro sobre Buenos Aires con garaje vidriado, portón negro, reja de pilares de ladrillo y gran jardín esquinero hasta Bv. Lavalle (mz_sl_3..mz_sl_6)
    {
      // 1) Cuerpo izquierdo: garaje/quincho de ladrillo visto con costado revocado claro y techo plano oscuro
      const gx0 = 49.0, gw = 5.4, gsb = 5.4, gd = 11.2, gh = 3.05;
      TB(FE, gx0, gx0 + gw, -gsb, -gsb - gd, 0, gh, TEX.brickOld, 1, .5);
      B(FE, gx0 - .04, gx0 + .02, -gsb + .02, -gsb - gd - .02, 0, gh, '#e2e0da');       // costado revocado gris-blanco (mz_sl_3)
      for (const wz of [-7.4, -10.2, -13.0]) sideWin(FE, gx0 - .04, wz, 1.75, 1.0, .52, -1, '#323c45', '#d5d4ce');
      // Portón de garaje amplio oscuro vidriado con paños (mz_sl_4)
      B(FE, gx0 + .75, gx0 + 4.45, -gsb + .06, -gsb - .04, 0, 2.38, '#1d2024');
      for (let yy = .45; yy < 2.3; yy += .46) B(FE, gx0 + .82, gx0 + 4.38, -gsb + .08, -gsb + .05, yy, yy + .05, '#3b4248');
      for (const vx of [gx0 + 1.95, gx0 + 3.20]) B(FE, vx - .03, vx + .03, -gsb + .08, -gsb + .05, .04, 2.34, '#3b4248');
      roofFlat(FE, gx0, gx0 + gw, -gsb, -gsb - gd, gh, '#2f353d', .14, .18, '#282d34');
      CL(FE, gx0, -gsb, gx0 + gw, -gsb - gd, '#8f5a45');
      // Chimenea de ladrillo visto en el encuentro entre el garaje y la casa principal (mz_sl_3 / mz_sl_4 / mz_sl_6)
      chimney(FE, gx0 + gw + .1, -gsb - 2.6, 2.9, 1.55, '#864e3a');

      // 2) Cuerpo principal de ladrillo visto oscuro con techo de chapa oscura a dos/cuatro aguas (mz_sl_4 / mz_sl_6)
      const hx0 = 54.4, hw = 10.6, hsb = 5.4, hd = 12.6, hh = 3.10;
      TB(FE, hx0, hx0 + hw, -hsb, -hsb - hd, 0, hh, TEX.brickOld, 1, .5);
      roofHip(FE, hx0, hx0 + hw, -hsb, -hsb - hd, hh, 1.55, '#30363e', .45);
      win(FE, hx0 + 1.55, .95, .78, 1.25, -hsb, '#232c34', '#d8d5ce', '#1f2226');       // ventana vertical izquierda (mz_sl_4)
      win(FE, hx0 + 4.65, .95, 1.55, 1.20, -hsb, '#232c34', '#4a3525', '#1f2226');
      door(FE, hx0 + 7.20, .98, 2.15, -hsb, '#4c3423', '#3b291c');
      win(FE, hx0 + 9.25, .95, 1.45, 1.20, -hsb, '#232c34', '#4a3525', '#1f2226');
      CL(FE, hx0, -hsb, hx0 + hw, -hsb - hd, '#8a523e');

      // 3) Frente sobre línea municipal: cerco verde con enredadera en el límite izquierdo + portón corredizo negro ciego (mz_sl_3 / mz_sl_4)
      B(FE, 48.2, 48.55, -.1, -5.4, 0, 1.95, '#2b6b47');                                 // media sombra verde lateral con enredadera
      hedge(FE, 48.0, 48.7, -.2, -4.8, 2.05, '#2f5a25');
      B(FE, 48.6, 53.75, .08, -.08, .02, 1.92, '#1d2024');                               // portón negro ciego del garaje
      CL(FE, 48.6, .12, 53.75, -.12);
      RC(FE, 48.6, 2.6, 53.8, -5.4, L3, TIERRA);

      // 4) Reja negra sobre murete bajo con pilares de ladrillo visto (FE x = 53.8..66.4) + portón verde entre pilares anchos (66.4..69.6)
      reja(FE, 53.8, 66.4, -.05, .44, 1.38, '#8d503a', '#1e2124', []);
      for (const px of [53.8, 56.95, 60.1, 63.25, 66.4]) {
        TB(FE, px - .22, px + .22, .22, -.24, 0, 1.90, TEX.brickOld, 1, .5);
        B(FE, px - .26, px + .26, .26, -.28, 1.88, 1.98, '#b8b4ab');
      }
      // Dos pilares anchos de ladrillo flanqueando el portón verde del jardín (mz_sl_4 / mz_sl_5)
      TB(FE, 66.15, 66.95, .26, -.28, 0, 2.00, TEX.brickOld, 1, .5);
      B(FE, 66.10, 67.00, .30, -.32, 1.98, 2.08, '#b8b4ab');
      TB(FE, 69.25, 70.05, .26, -.28, 0, 2.00, TEX.brickOld, 1, .5);
      B(FE, 69.20, 70.10, .30, -.32, 1.98, 2.08, '#b8b4ab');
      B(FE, 66.95, 69.25, .06, -.04, .05, 1.65, '#2e7552');                              // portón verde
      for (let rx = 67.15; rx < 69.2; rx += .22) B(FE, rx - .02, rx + .02, .10, .06, .04, 1.82, '#222629');
      CL(FE, 66.1, .28, 70.1, -.30);

      // 5) Gran jardín esquinero cercado con ligustro (FE x = 70.0..78.3) y 4 arbolitos redondos de vereda (mz_sl_5)
      hedge(FE, 70.05, 78.3, -.2, -1.2, 1.90, '#2f5a25');
      for (const tx of [69.0, 72.3, 75.2, 77.6]) ballTree(FE, tx, 1.85, 1.05);
      // Árboles grandes de la vereda frente a la casa (con hojas verdes) y sauce/copa grande dentro del jardín (mz_sl_3 / mz_sl_4 / mz_sl_6)
      for (const tx of [51.8, 61.6]) TREE(FE, tx, 1.9, 1.25, LEAFY, '#5a4e42');
      TREE(FE, 65.8, -19.5, 1.55, LEAFY, '#4d3f30');
      TREE(FN, 16.5, -10.5, 1.55, ['#5c7c32', '#6b8a3a', '#4f702b'], '#524538');
    }
    for (const x of [8, 24, 34, 45]) TREE(FE, x, 1.9, rr(1.0, 1.25), LEAFY, '#5e5144');
    car(FE, 59.5, 1.5, 0, '#c8ccd0'); pickup(FE, 68.5, 1.5, 0, '#f1f1ef');
    pole(FE, 13, 2.4); pole(FE, 43, 2.4); pole(FE, 58.2, 1.6);
    { const [X, Z] = FE.W(73.7, 1.9); poles.add(X, 0, Z, .13, 7.2, .13, 0, '#c65032'); }
    // cercos de fondo entre lotes
    wire(FE, 47.4, -14.6, 47.4, -38, 1.2, '#6a533c', false);
    wire(FE, 13, -24, 13, -38, 1.2, '#6a533c', false);
  }

  // ######################################################################
  // MANZANA 2 — San Luis / Gran Av. 25 de Mayo / Jujuy / Buenos Aires
  // (posiciones medidas sobre la foto satelital)
  // ######################################################################
  {
    const FN = mkF(-398, -235, PI);          // San Luis: x 0 (Buenos Aires) -> 82 (25 de Mayo)
    const FW = mkF(-480, -235, -PI / 2);     // 25 de Mayo: x 0 (San Luis) -> 82 (Jujuy)
    const FS = mkF(-480, -153, 0);           // Jujuy: x 0 (25 de Mayo) -> 82 (Buenos Aires)
    const FE = mkF(-398, -153, PI / 2);      // Buenos Aires: x 0 (Jujuy) -> 82 (San Luis)

    // ---- San Luis lado sur (de Buenos Aires x=0 a Av. 25 de Mayo x=82) — nivelado a y = 0.11 y detallado (m2s_1..m2s_8) ----
    FN.g.position.y = .11;
    swGrass(FN, 0, 81.5, [[10.8, 15.4, 'auto'], [47.5, 48.7], [50.0, 52.8, 'auto'], [59.8, 63.0, 'auto']]);
    RC(FN, 0, .05, 81.5, -26.0, SWG, PASTO2);

    // 1) Distribuidora de bebidas: galpón alto de chapa, cerrado a la izquierda y nave abierta a la derecha (m2n_6/m2s_1)
    {
      const x0 = 6.6, x1 = 15.2, bay0 = 11, zf = -3.6, zb = -18.8, h = 6.0;
      TB(FN, x0, bay0, zf, zb, 2.24, h, TEX.chapa, .9, 4.2, '#f2f2f0');
      B(FN, x0 - .03, bay0 - .01, zf + .03, zb - .03, 0, 2.27, '#a7b6c3');
      B(FN, x0 + .6, bay0 - .6, zf + .035, zf + .02, 2.6, 4.4, '#c9cfd2');           // paño de chapa más claro (cartel viejo)
      TB(FN, bay0, x1, zb + 3.8, zb, 0, h, TEX.chapa, .9, 4.2, '#eeeeec');            // fondo de la nave
      TB(FN, x1 - .16, x1, zf, zb + 3.8, 0, h, TEX.chapa, .9, 4.2, '#eeeeec');        // costado de la nave
      B(FN, bay0, x1 - .16, zb + 3.85, zb + 3.8, 0, h - .2, '#4a4e52');
      B(FN, bay0 - .05, x1 + .05, zf + .05, zf - .12, h - .4, h - .02, '#e9e9e6');    // dintel
      for (const x of [bay0 + .25, x1 - .35]) lattice(FN, x, zf - .3, .36, h - .45, '#d9dcdd', .7);
      for (let k = 0; k < 6; k++) TR(FN, (bay0 + x1) / 2, h - .39, zf - 1 - k * 2, x1 - bay0, .08, .08, '#9aa0a3');   // cabriadas
      for (let k = 0; k < 6; k++) B(FN, 11.3, 12.4, -4.6 - k * 1.5, -5.7 - k * 1.5, 0, rr(1.0, 1.8), pk(['#c0392b', '#2e5aa8', '#d64a2f', '#e0b23a']));   // cajones
      roofFlat(FN, x0, x1, zf, zb, h, '#d2d4d4', .1, .35, '#ededeb');
      CL(FN, x0, zf, bay0, zb, '#c9c9c4'); CL(FN, bay0, zb + 3.8, x1, zb, '#c9c9c4'); CL(FN, x1 - .2, zf, x1, zb + 3.8); CL(FN, 11.2, -4.4, 12.5, -12.9);
      RC(FN, 10.8, 3.0, 15.4, -3.6, SWP, CEM2);
      for (let k = 0; k < 4; k++) B(FN, 9.6, 10.7, -3.0 - k * .02, -3.4 - k * .02, k * .2, k * .2 + .2, '#b9b8b2');   // bloques apilados (m2n_6)
      { const [X, Z] = FN.W(5.4, .9), [X2, Z2] = FN.W(5.4, 2.0); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.5, '#c96e5c'); }
      // lado de Buenos Aires (pared del galpón en z = -6.6 del marco FE, m2n_4/m2n_5): cortina metálica gris + 3 ventanas enrejadas
      B(FE, 63.4, 67.6, -6.50, -6.60, 0, 3.65, '#bfc4c8');
      for (let yy = .14; yy < 3.60; yy += .16) B(FE, 63.45, 67.55, -6.48, -6.52, yy, yy + .035, '#9ca2a8');
      for (const x of [70.0, 73.8, 77.0]) win(FE, x, 1.22, 1.65, .86, -6.56, '#2f3a44', '#e0e2e2', '#333');
    }

    // 2) Terreno de tierra cercado con alambre, muro blanco al fondo, ladrillos y palmeras (x = 15.2..28.8, m2s_1/m2s_2)
    RC(FN, 15.4, -.1, 28.6, -18.0, SWP, '#9b8d72');
    wallX(FN, 15.4, 28.8, -18.0, 2.2, '#f0efeb');
    PALM(FN, 17.6, -20.5, 1.15); PALM(FN, 24.5, -21.0, .95);
    { const m = new THREE.Mesh(new THREE.ConeGeometry(1.1, .55, 8), ctx.lam({ color: '#9c5b3e' })); m.position.set(20.6, .25, -10.8); FN.g.add(m); }
    B(FN, 27.6, 28.5, -16.2, -17.4, 0, .85, '#1d56b5');                               // tachos azules al fondo (m2s_1/m2s_2)
    for (let x = 16.0; x < 28.6; x += 2.5) PO(FN, x, -.25, .09, 1.1, '#6a533c', .11);
    for (const y of [.45, .88]) TR(FN, 22.0, y + .11, -.25, 12.6, .016, .016, '#9aa0a4');
    house(FN, { x0: 21, w: 7.6, sb: 18.8, d: 3.5, h: 2.7, wall: '#efeeea', roof: 'flat', rc: '#dcdcd8', parapet: .2 });
    house(FN, { x0: 23.8, w: 4.8, sb: 22.3, d: 7.6, h: 2.7, wall: '#efeeea', roof: 'flat', rc: '#dcdcd8', parapet: .2 });
    B(FN, 15.6, 19.3, -23.7, -30.3, -.05, .12, '#e3e0d8'); addFloor(...FN.W(15.6, -23.7), ...FN.W(19.3, -30.3), .23);
    B(FN, 15.9, 19, -24, -30, .1, .14, '#3fa8d8');

    // 3) Casita larga prefabricada/de placas con galería amarilla a la izquierda y frente blanco a la derecha (x = 28.8..36.2, m2s_1..m2s_4)
    {
      // costado largo de placas premoldeadas grises mirando al baldío (m2s_1/m2s_2)
      TB(FN, 28.8, 36.2, -7.2, -19.2, 0, 2.70, TEX.premold, 1, 1);
      roofShed(FN, 28.8, 36.2, -5.2, -19.2, 2.68, 3.10, '#9fa5a9', .22);
      // frente derecho blanco proyectado con ventana enrejada (m2s_3/m2s_4)
      B(FN, 32.6, 36.2, -5.2, -7.2, 0, 2.70, '#f2f0ea');
      win(FN, 34.7, 1.12, 1.45, .95, -5.2, '#2b3640', '#e6e4de', '#26282a');
      // galería amarilla a la izquierda (x = 28.8..32.6, z = -5.2..-7.2, m2s_1..m2s_3) con puerta amarilla y vidrio lateral
      B(FN, 28.82, 32.6, -7.15, -7.25, 0, 2.66, '#e2c45a');
      B(FN, 32.52, 32.62, -5.2, -7.2, 0, 2.66, '#e2c45a');
      door(FN, 31.8, .86, 2.02, -7.15, '#d6b446', '#f2e8b8');
      B(FN, 28.82, 28.92, -5.25, -7.15, .95, 2.35, '#8fa3ad');                         // ventanal vidriado lateral del porche
      B(FN, 28.80, 32.65, -5.18, -5.28, 2.38, 2.68, '#d9b848');
      PO(FN, 28.9, -5.25, .09, 2.45, '#bfa03a', .11);
      RC(FN, 28.8, -5.0, 32.6, -7.2, SWP, '#c8c2b6');
      // pilar de luz con enredadera adelante + tanque alto atrás + mata densa de cañas verdes (m2s_2..m2s_4)
      TB(FN, 31.5, 32.0, -2.0, -2.5, 0, 1.75, TEX.brickOld, 1, .5);
      BUSH(FN, 31.8, -1.9, .75);
      PO(FN, 29.8, -21.2, .16, 4.8, '#8a8c8a', .11); tank(FN, 29.8, -21.2, 4.8, .42, '#9a9890');
      for (const [bx2, bz2, bs] of [[36.4, -1.0, 1.05], [37.4, -.5, 1.15], [38.2, -.9, .95]]) BUSH(FN, bx2, bz2, bs);
      CL(FN, 28.8, -5.2, 36.2, -19.2, '#e2dfd6');
    }

    // 4) Terreno verde abierto con galpón de chapa gris al fondo (x = 36.2..41.2, m2s_4)
    {
      TB(FN, 36.2, 41.2, -10.5, -18.8, 0, 3.35, TEX.chapa, .9, 4, '#b6bcbf');
      B(FN, 36.6, 40.8, -10.44, -10.52, 0, 2.85, '#c4c9cc');                           // portón ancho de chapa acanalada
      B(FN, 36.6, 40.8, -10.42, -10.46, 0, .42, '#9a684a');                            // óxido abajo del portón (m2s_4)
      roofShed(FN, 36.2, 41.2, -10.5, -18.8, 3.35, 3.85, '#8e5a42', .2);
      CL(FN, 36.2, -10.5, 41.2, -18.8, '#9fa5a8');
    }

    // 5) Casa moderna arena/beige con piedra, pérgola negra y cochera pasante (x = 41.2..52.8, m2s_4..m2s_6)
    {
      const AR = '#cfb18a', AR2 = '#bc9c74', WH = '#eef0ef', DK = '#24272b';
      // cuerpo principal izquierdo (x = 41.2..46.8, z = -4.8..-15.6, h = 3.45) con pared lateral izquierda lisa blanca (m2s_4)
      B(FN, 41.26, 46.8, -4.8, -15.6, 0, 3.45, AR);
      B(FN, 41.18, 41.26, -3.4, -15.6, 0, 3.20, WH);                                   // muro lateral blanco liso (sin Z-fighting!)
      B(FN, 41.26, 41.58, -3.4, -4.8, 0, 2.35, AR);                                    // punta delantera arena
      // galería frontal izquierda con pilar central de piedra laja, murete bajo y 2 postes negros (m2s_5)
      B(FN, 41.26, 46.8, -3.4, -4.8, 2.48, 3.45, AR);                                  // viga/dintel superior
      B(FN, 41.26, 46.8, -3.4, -3.65, 0, .68, AR2);                                    // murete bajo del frente
      TB(FN, 43.35, 45.05, -3.36, -4.82, 0, 3.45, TEX.stone, 1, 1, '#e6dccb');         // pilar ancho de piedra central
      for (const px of [42.25, 45.90]) B(FN, px - .04, px + .04, -3.46, -3.54, .68, 2.50, DK);
      win(FN, 42.45, 1.05, 1.15, 1.25, -4.8, '#2b3640', '#f1f0ec');
      win(FN, 45.85, 1.05, 1.15, 1.25, -4.8, '#2b3640', '#f1f0ec');
      // cuerpo derecho de entrada (x = 46.8..50.0, z = -4.6..-15.6, h = 3.55) con alero negro y columnas arena/piedra (m2s_5/m2s_6)
      B(FN, 46.8, 50.0, -4.6, -15.6, 0, 3.55, AR);
      B(FN, 46.8, 47.25, -3.2, -3.65, 0, 2.70, AR2);                                   // columna izq porche
      B(FN, 49.55, 50.0, -3.2, -3.65, 0, 2.70, AR2);                                   // columna der porche
      B(FN, 46.7, 50.1, -2.95, -4.65, 2.66, 2.86, DK);                                 // alero horizontal oscuro (m2s_5)
      B(FN, 47.9, 50.0, -3.2, -3.48, 0, .75, AR2);                                     // murete bajo derecho
      door(FN, 48.2, .95, 2.20, -4.6, '#f1f0ec', '#dcdad2');
      // pórtico de cochera pasante a la derecha (x = 50.0..52.8, z = -4.6..-12.5, m2s_6) con portón blanco al fondo
      B(FN, 50.0, 52.85, -4.55, -5.05, 2.68, 3.30, AR);
      B(FN, 52.45, 52.85, -4.55, -5.05, 0, 3.30, AR);
      B(FN, 50.0, 52.85, -12.2, -15.6, 0, 3.25, AR);
      garage(FN, 51.4, 2.45, 2.25, -12.2, '#f2f2ee');
      CL(FN, 41.2, -3.4, 50.0, -15.6, AR); CL(FN, 52.4, -4.5, 52.9, -15.6);
      // explanada de cemento al frente + vereda peatonal + rampa ancha de cochera + cesto metálico (m2s_5/m2s_6)
      RC(FN, 41.2, -1.6, 50.0, -4.8, SWP, '#d4d0c6');
      RC(FN, 47.5, 2.8, 48.7, -1.6, SWP, '#ccc8be');
      RC(FN, 50.0, 2.8, 52.8, -12.2, SWP, '#ccc8be');
      { const cx = 42.6, cz = 1.0;
        PO(FN, cx, cz, .05, .65, '#444', .11);
        B(FN, cx - .45, cx + .45, cz + .28, cz - .28, .55, 1.05, '#7c7e80'); }
      house(FN, { x0: 41.2, w: 10.6, sb: 17.6, d: 8.4, h: 2.8, wall: '#d9dad6', roof: 'flat', rc: '#b9bbb9' });   // construcción del fondo
    }

    // 6) Casa blanca con ventana enrejada + galería de ladrillo con dos arcos rebajados (x = 53.8..63.2, m2s_6/m2s_7)
    {
      const x0 = 53.8, x1 = 63.2, zf = -4.6, zb = -14.2;
      // volumen izquierdo blanco revocado con gran ventana de reja blanca vertical (m2s_6/m2s_7)
      B(FN, x0, 57.1, zf, zb, 0, 3.15, '#f3f2ee');
      roofShed(FN, x0, 57.1, zf, zb, 3.15, 3.55, '#d6d4cd', .06);
      B(FN, 54.45, 56.35, zf + .05, zf - .02, .85, 2.25, '#e8e7e2');
      B(FN, 54.52, 56.28, zf + .065, zf + .01, .92, 2.18, '#dcdad4');
      for (let rx = 54.58; rx < 56.25; rx += .15) B(FN, rx - .015, rx + .015, zf + .10, zf + .07, .82, 2.30, '#8d9296');
      for (const ry of [1.18, 1.92]) B(FN, 54.45, 56.35, zf + .10, zf + .07, ry - .02, ry + .02, '#8d9296');
      // cuerpo derecho de ladrillo visto con 2 arcos rebajados (galería entrada + garaje madera, m2s_7)
      TB(FN, 57.1, x1, zf - 1.2, zb, 0, 3.15, TEX.brickOld, 1, .5);
      // frente de arcos en z = zf: 3 pilares + dintel de ladrillo + tejas en el alero
      for (const px of [57.1, 59.65, 62.85]) TB(FN, px, px + .36, zf + .05, zf - 1.2, 0, 2.95, TEX.brickOld, 1, .5);
      TB(FN, 57.1, x1, zf + .05, zf - .35, 2.38, 2.95, TEX.brickOld, 1, .5);
      // esquinas rebajadas simulando arcos en cada vano
      for (const [a, b] of [[57.46, 59.65], [60.01, 62.85]]) {
        TB(FN, a, a + .32, zf + .05, zf - .35, 2.16, 2.38, TEX.brickOld, 1, .5);
        TB(FN, b - .32, b, zf + .05, zf - .35, 2.16, 2.38, TEX.brickOld, 1, .5);
      }
      roofFlat(FN, 57.1, x1, zf + .25, zb, 2.95, '#9d6b4c', .06, .18, '#b58464');
      // aberturas bajo arco izquierdo (puerta madera + ventana enrejada) y portón de madera barnizada bajo arco derecho
      door(FN, 57.95, .86, 2.12, zf - 1.2, '#7d4b2a', '#5a361e');
      win(FN, 59.15, .95, .95, 1.15, zf - 1.2, '#2b3640', '#efeee9', '#222');
      B(FN, 60.15, 62.75, zf - 1.12, zf - 1.22, .02, 2.28, '#9e5d32');                 // portón doble madera barnizada (m2s_7)
      B(FN, 61.42, 61.48, zf - 1.10, zf - 1.14, .02, 2.28, '#5a3218');
      for (const gx of [60.55, 61.05, 61.85, 62.35]) for (const gy of [.55, 1.15, 1.75])
        B(FN, gx - .16, gx + .16, zf - 1.10, zf - 1.13, gy - .20, gy + .20, '#b57242');
      // murito blanco + gran arbusto verde a la derecha + entrada de ladrillo/cemento (m2s_7)
      B(FN, 63.2, 65.4, zf - .4, zf - 3.6, 0, 1.85, '#efeee9');
      BUSH(FN, 64.2, -5.2, 1.35);
      RC(FN, 59.8, 2.8, 63.0, zf - 1.2, SWP, '#bfa492');
      RC(FN, 57.5, 2.8, 58.6, zf - 1.2, SWP, '#c2beb4');
      CL(FN, x0, zf, x1, zb, '#c9a088');
      house(FN, { x0: 53.8, w: 9.4, sb: 18.8, d: 6.6, h: 2.9, wall: '#aeb2b3', roof: 'flat', rc: '#9a9fa1' });
    }

    // 7) Arboleda verde en vereda de San Luis + luminaria + pilar y postes (m2s_1..m2s_8)
    for (const x of [16.5, 24.5, 31.5, 38.2, 42.2, 49.4, 57.2, 66.2, 69.2]) TREE(FN, x, 1.55, rr(.95, 1.18), LEAFY, '#524436');
    PO(FN, 53.0, 1.4, .16, 7.6, '#7a6550', .11);
    { const [X, Z] = FN.W(74.2, 1.85), [X2, Z2] = FN.W(74.2, 2.85); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.2, '#c96e5c'); }
    TB(FN, 79.4, 79.95, -1.9, -2.45, 0, 1.95, TEX.brickOld, 1, .5);                   // pilar de luz esquina 25 de Mayo (m2s_8)
    B(FN, 79.52, 79.83, -1.86, -1.92, 1.15, 1.52, '#efeee9');
    PO(FN, 79.68, -2.25, .035, 4.8, '#d5d7d6', .11);
    PO(FN, 80.6, -.6, .18, 7.8, '#c8c6be', .11);

    // ---- Av. 25 de Mayo lado este (de San Luis x=0 a Jujuy x=82) — nivelado a y = 0.11, sin tubos y detallado (m2w_1..m2w_5) ----
    FW.g.position.y = .11;
    RC(FW, 0, .05, 82.0, -26.0, SWG, PASTO2);
    ditch(FW, 3.6, 81.5);

    // 1) GB: galpón parabólico blanco de la esquina 25 de Mayo y San Luis (m2w_1/m2w_2)
    arch(FW, { x0: 5.5, x1: 19.5, zf: -3, zb: -12.5, h: 4.4, rise: 2.2, axis: 'x', wall: '#ecedea', rc: '#dfe1e0', endCol: '#f1f1ee', frontCol: '#f1f1ee', longTex: TEX.brick, longTexSide: 1 });
    TB(FN, 74.4, 78.6, -5.3, -5.5, 0, 3.6, TEX.brick, 1, .5);
    door(FN, 71.6, .95, 2.05, -5.53, '#eeeeea', '#d6d6d1');
    // pilastras de hormigón + banda superior de chapa + gran portón corredizo de chapa galvanizada sobre 25 de Mayo (m2w_1)
    for (const px of [9.6, 13.6]) B(FW, px - .14, px + .14, -2.92, -3.04, 0, 3.65, '#c5c2b9');
    TB(FW, 5.5, 19.5, -2.93, -3.02, 3.55, 4.42, TEX.chapa, .8, 3, '#dfe2e4');
    TB(FW, 14.5, 19.45, -2.90, -2.98, 0, 4.22, TEX.chapa, .8, 3, '#e2e5e7');
    TR(FW, 15.0, 4.35, -2.86, 8.6, .08, .08, '#9aa0a3');
    streetSign(-481.6, -236.4, 'Gran Av. 25 de Mayo', 'San Luis');

    // 2) Cerco con media sombra verde, enredadera frondosa y sauce (x = 19.5..31.5, m2w_1..m2w_3)
    B(FW, 19.5, 31.5, -2.96, -3.04, .06, 1.85, '#3e7c54');
    for (let px = 19.5; px <= 31.55; px += 2.4) B(FW, px - .05, px + .05, -2.92, -3.08, 0, 1.92, '#4a4e4c');
    B(FW, 19.5, 31.5, -2.92, -3.08, 1.82, 1.90, '#4a4e4c');
    CL(FW, 19.5, -2.90, 31.5, -3.10);
    hedge(FW, 21.8, 26.8, -2.4, -3.5, 2.05, '#3a6a2a');
    TREE(FW, 25.0, -8.0, 1.55, ['#7da642', '#6a9636', '#8ab04c'], '#63533c');           // sauce frondoso (m2w_2)
    galpon(FW, { x0: 27.2, x1: 31.6, zf: -9.5, zb: -15.5, h: 2.6, wall: '#a8aeb2', rc: '#8b9094', deg: 6, axis: 'x' });
    { const [X, Z] = FW.W(31.8, -1.2), [X2, Z2] = FW.W(31.8, .2); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.2, '#7c6852'); }

    // 3) Casa de galería con garaje de chapa, ligustro recortado y casilla de ladrillo (x = 32.0..47.8, m2w_2..m2w_4)
    {
      // tejido metálico izquierdo + garaje de chapa + bici + tanque y chimenea atrás (m2w_3)
      wireMesh(FW, 31.8, -3.1, 37.0, -3.1, 1.55, '#7a7e82', false, .11);
      TB(FW, 32.8, 36.6, -6.4, -12.6, 0, 2.65, TEX.chapa, .8, 3, '#c8cdcf');
      roofFlat(FW, 32.8, 36.6, -6.4, -12.6, 2.65, '#aeb3b6', .05);
      bike(FW, 35.4, -5.5, .15);
      chimney(FW, 36.2, -10.2, 2.65, 2.2, '#9a6850');
      PO(FW, 35.6, -11.5, .14, 4.4, '#8d9092', .11); tank(FW, 35.6, -11.5, 4.4, .42, '#24272b');
      // cuerpo principal con galería delantera blanca y techo de chapa a dos aguas (m2w_3)
      house(FW, { x0: 36.6, w: 8.2, sb: 7.4, d: 8.8, h: 2.80, tex: TEX.brickOld, roof: 'x', rc: '#cfd4d7', deg: 13, gableCol: '#9a6a55' });
      gallery(FW, 36.6, 44.8, -7.4, 2.0, 2.55, '#eceae4', '#c5cacd', 4);
      win(FW, 38.6, .95, 1.25, 1.15, -7.4, '#2b3640', '#f0eee7');
      door(FW, 41.2, .92, 2.05, -7.4, '#6e322a');
      win(FW, 43.2, .95, 1.25, 1.15, -7.4, '#2b3640', '#f0eee7');
      // ligustro verde recortado adelante + entrada de tierra (m2w_3)
      hedge(FW, 37.0, 41.0, -2.8, -3.7, 1.65, '#386828');
      RC(FW, 41.2, 3.0, 44.6, -5.6, SWP, '#8d7a5e');
      // casilla de ladrillo a la derecha con puerta blanca de chapa y chimenea (m2w_3/m2w_4)
      TB(FW, 44.8, 47.8, -6.2, -11.4, 0, 2.65, TEX.brickOld, 1, .5);
      roofFlat(FW, 44.8, 47.8, -6.2, -11.4, 2.65, '#9ea3a6', .05);
      TB(FW, 45.7, 46.7, -6.14, -6.22, .02, 2.05, TEX.chapa, .8, 3, '#e8eae9');
      chimney(FW, 47.2, -9.8, 2.65, 1.35, '#9a6850');
      CL(FW, 32.8, -6.2, 47.8, -16.2, '#b99b84');
    }

    // 4) Gran baldío verde arbolado hasta la casita de la esquina de Jujuy (x = 48.0..69.0, m2w_4/m2w_5)
    for (const x of [39.5, 44.2, 48.2, 53.6, 66.2]) TREE(FW, x, -1.6, rr(1.05, 1.28), LEAFY, '#524436');
    TREE(FW, 54.5, -15.5, 1.65, ['#2f5226', '#355a2a', '#3d662e'], '#4b3b2c');         // gran árbol frondoso del fondo (m2w_4)
    for (const [bx2, bz2, bs] of [[50.5, -12.0, 1.25], [53.2, -11.5, 1.15], [56.8, -13.2, 1.2], [60.5, -14.5, 1.1]]) BUSH(FW, bx2, bz2, bs);
    for (let k = 0; k < 12; k++) GRASS(FW, rr(49.0, 68.0), rr(-2.0, -20.0), rr(.75, 1.15));

    // ---- Jujuy lado norte (de Av. 25 de Mayo x=0 a Buenos Aires x=82) — reconstrucción detallada (m2_1..m2_8) ----
    FS.g.position.y = .11;
    swGrass(FS, 2.5, 84.0, [[26.2, 30.8, 'tierra'], [39.0, 40.3]]);
    RC(FS, 0, .05, 82.0, -57.0, SWG, PASTO2);
    // 1) Esquina 25 de Mayo y Jujuy: casita antigua revocada detallada, anexo de ladrillo, tinglado de chapa y tanque alto (sin caballo, m2w_5 / m2_2..m2_4)
    {
      const x0 = 5.2, x1 = 12.4, zf = -2.8, zb = -10.6, h = 3.10;
      // cuerpo principal revocado off-white con zócalo desgastado, parche de ladrillo a la vista y carga superior escalonada
      B(FS, x0, x1, zf, zb, 0, h, '#d5d1c7');
      B(FS, x0 - .025, x1 + .025, zf + .025, zb - .025, 0, .48, '#a6a195');            // zócalo cementicio gastado
      TB(FS, x0 - .03, x0 + .85, zb + 1.8, zb - .02, 0, 1.55, TEX.brickOld, 1, .5);    // sector descascarado con ladrillo (m2_2)
      B(FS, x0 + .9, x1 - 1.5, zf + .03, zf - .01, .48, 2.65, '#b6b2a8');              // pátina suave sobre Jujuy
      // techo chapa inclinado oculto tras carga perimetral en L (m2_2/m2_3)
      roofShed(FS, x0 + .1, x1 - .1, zf - .1, zb + .1, h - .08, h - .25, '#9ea3a7', .02);
      B(FS, x0 - .04, x1 + .04, zf + .04, zf - .16, h - .05, h + .34, '#cfc9be');      // carga sur (Jujuy)
      B(FS, x0 - .04, x0 + .16, zf + .04, zb - .04, h - .05, h + .36, '#d3cec4');      // carga oeste (25 de Mayo)
      B(FS, x0 - .06, x0 + .18, zf + .06, zb - .06, h + .34, h + .42, '#b9b4a8');      // moldura superior
      // pared oeste (hacia Av. 25 de Mayo, m2w_5 / m2_2): ventana enrejada con marco, caño vertical, ventanita alta y puerta bajo tinglado
      B(FS, x0 - .07, x0 + .02, zf - 1.15, zf - 2.65, 1.02, 2.24, '#e6e3dc');
      B(FS, x0 - .09, x0 - .01, zf - 1.24, zf - 2.56, 1.10, 2.16, '#2f3a44');
      for (let gz = zf - 1.40; gz > zf - 2.52; gz -= .19) B(FS, x0 - .11, x0 - .08, gz + .014, gz - .014, 1.10, 2.16, '#222528');
      for (const gy of [1.45, 1.82]) B(FS, x0 - .11, x0 - .08, zf - 1.24, zf - 2.56, gy - .014, gy + .014, '#222528');
      PO(FS, x0 - .08, zf - 3.9, .055, h + .1, '#8c6b52', .11);                        // caño de bajada vertical
      B(FS, x0 - .07, x0 + .02, zf - 4.75, zf - 5.55, 1.62, 2.18, '#dfddd6');          // ventanita alta con marco
      B(FS, x0 - .08, x0 - .01, zf - 4.82, zf - 5.48, 1.68, 2.12, '#2d3740');
      B(FS, x0 - .18, x0 - .04, zf - 5.8, zf - 6.7, 0, 1.85, '#8a7459');               // maderas apoyadas
      // frente sobre Jujuy (m2_3/m2_4): ventana enrejada + anexo de ladrillo viejo a la derecha (x = 12.2..14.6)
      win(FS, 10.4, 1.08, 1.42, 1.12, zf, '#2f3a44', '#e2dfd8', '#242628');
      TB(FS, 12.2, 14.6, zf, zf - 4.4, 0, 2.78, TEX.brickOld, 1, .5);
      B(FS, 12.15, 14.70, zf + .08, zf - 4.48, 2.78, 2.90, '#9ba0a4');
      B(FS, 12.75, 13.55, zf + .05, zf - .01, 2.16, 2.50, '#2b343c');                  // banderola
      CL(FS, x0, zf, 14.6, zb, '#c4b8a4');
      // tinglado abierto de chapa y postes de madera pegado al norte (m2w_5 / m2_2): sin caballo, con tirantes, tacho azul y mesa de madera afuera
      roofShed(FS, x0 - .25, x0 + 5.9, zb, zb - 5.6, 2.40, 2.70, '#85847e', .16);
      for (const px of [x0, x0 + 2.9, x0 + 5.6]) PO(FS, px, zb - 5.3, .13, 2.66, '#5e4934', .11);
      B(FS, x0 - .15, x0 + 5.75, zb - 5.22, zb - 5.38, 2.52, 2.64, '#5e4934');         // viga de madera frontal
      TB(FS, x0 + .2, x0 + 5.6, zb - 5.4, zb - 5.65, 0, 2.35, TEX.brickOld, 1, .5);    // muro fondo del tinglado
      B(FS, x0 + .25, x0 + .82, zb - 4.1, zb - 4.65, 0, .66, '#1d56b5');               // tacho azul (m2_2)
      // mesa/banco de madera en el patio norte (m2_1/m2w_5)
      B(FS, x0 - 1.2, x0 + .4, zb - 7.2, zb - 8.2, .72, .80, '#7c6248');
      for (const [tx, tz] of [[x0 - 1.1, zb - 7.3], [x0 + .3, zb - 7.3], [x0 - 1.1, zb - 8.1], [x0 + .3, zb - 8.1]]) PO(FS, tx, tz, .06, .74, '#5e4934', .11);
      // tanque negro sobre torre/caño alto atrás de la casa (visible en m2_1..m2_4 / m2w_5)
      PO(FS, 11.8, -12.0, .20, 5.2, '#4a4e52', .11);
      tank(FS, 11.8, -12.0, 5.2, .48, '#222529');
      // lajas de entrada en el pasto de la esquina + entrada de tierra hacia 25 de Mayo (m2_2/m2_3)
      for (const kz of [-.4, -1.6, -2.8]) RC(FS, 3.6, kz + .45, 4.7, kz - .45, SWP, '#b8b4aa');
      RC(FS, -1.0, -7.2, 5.2, -12.2, SWP, TIERRA);
      // árbol frondoso verde pegado al anexo + luminaria colorada en vereda + poste y cartel esquina
      TREE(FS, 15.6, -1.0, 1.25, LEAFY, '#4d3f30');
      { const [X, Z] = FS.W(17.8, 2.3), [X2, Z2] = FS.W(17.8, 3.3); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.2, '#c96e5c'); }
      PO(FS, 3.2, .5, .18, 7.6, '#c8c6bf', .11);
      PO(FS, 10.6, .5, .16, 7.4, '#7d6852', .11);
      streetSign(-481.6, -151.4, 'Gran Av. 25 de Mayo', 'Jujuy');
    }

    // 2) Baldío verde con sauces frondosos y matorrales (x = 14.6..25.8, m2_4..m2_5)
    for (const [bx2, bz2, bs] of [[17.2, -9.5, 1.25], [19.4, -11.5, 1.1], [21.2, -14.2, 1.2], [23.6, -16.5, 1.0]]) BUSH(FS, bx2, bz2, bs);
    TREE(FS, 22.8, -7.2, 1.35, ['#5c8c36', '#4c7c2c', '#699940'], '#524232');          // sauce izquierdo
    TREE(FS, 24.6, -11.8, 1.30, ['#5c8c36', '#4c7c2c', '#699940'], '#524232');         // sauce atrás
    wireMesh(FS, 26.1, -.35, 26.1, -25.0, 1.55, '#7a7e82', false, .11);

    // 3) Entrada de tierra con dos pilares de ladrillo visto y portón de reja negra abierto (x = 25.8..31.4, m2_5)
    {
      RC(FS, 26.2, 2.8, 30.8, -23.0, SWP, '#8d7b60');
      for (const px of [26.1, 31.1]) {
        TB(FS, px - .28, px + .28, .08, -.48, 0, 2.15, TEX.brickOld, 1, .5);
        B(FS, px - .32, px + .32, .12, -.52, 2.13, 2.22, '#c8c4bc');
        CL(FS, px - .30, .10, px + .30, -.50);
      }
      // hojas del portón de reja negra abiertas hacia adentro (m2_5)
      for (const [px, side] of [[26.42, 1], [30.78, -1]]) {
        B(FS, px - .03, px + .03, -.35, -2.25, .14, .20, '#1c1e21');
        B(FS, px - .03, px + .03, -.35, -2.25, 1.72, 1.78, '#1c1e21');
        for (let gz = -.42; gz >= -2.22; gz -= .16) B(FS, px - .015, px + .015, gz + .015, gz - .015, .14, 1.88, '#1c1e21');
        CL(FS, px - .08, -.35, px + .08, -2.25);
      }
      // arboleda del costado del camino y galponcito oscuro al fondo (m2_5)
      TREE(FS, 29.2, -13.5, 1.25, LEAFY, '#4d3f30');
      BUSH(FS, 29.4, -9.8, 1.15); BUSH(FS, 29.6, -16.8, 1.1);
      galpon(FS, { x0: 26.6, x1: 30.4, zf: -23.2, zb: -28.0, h: 2.6, wall: '#5e6266', rc: '#4a4e52', deg: 6, axis: 'x' });
      // cesto metálico negro con bolsas junto al árbol de vereda (m2_5)
      { const cx = 32.2, cz = 1.05;
        PO(FS, cx, cz, .04, .82, '#1f2226', .11);
        B(FS, cx - .32, cx + .32, cz + .24, cz - .24, .52, .94, '#22252a');
        B(FS, cx - .22, cx + .04, cz + .16, cz - .14, .56, .92, '#ebeae6');
        B(FS, cx + .05, cx + .24, cz + .16, cz - .14, .56, .88, '#1c1e22'); }
    }

    // 4) Casa grande de ladrillo visto con techo de tejas a un agua, galería, reja negra y tapial de ladrillo al este (x = 31.1..45.4, m2_5..m2_8)
    {
      const x0 = 32.0, x1 = 45.2, zf = -6.4, zb = -15.8, hF = 2.85, dh = 1.55;
      // cuerpo principal de ladrillo visto + cuña triangular y techo largo de tejas a un agua (m2_5..m2_8)
      TB(FS, x0, x1, zf, zb, 0, hF, TEX.brickOld, 1, .5);
      wedge(FS, x0, x1, zf, zb, hF, dh, '#8c6958');
      roofShed(FS, x0, x1, zf + 1.05, zb, hF - .15, hF + dh, '#96543b', .35);        // alero cubre galería delantera
      // postes de galería delantera (m2_6)
      for (const px of [32.25, 35.6, 38.6]) B(FS, px - .09, px + .09, zf + .92, zf + .74, 0, hF - .10, '#5c3c27');
      RC(FS, x0, zf + 1.05, 38.8, zf, SWP, '#b8b3a8');
      // 3 ventanas grandes con marco blanco y postigos/hojas de madera + puerta en la galería (m2_6)
      for (const wx of [34.2, 39.6, 42.9]) {
        B(FS, wx - .86, wx + .86, zf + .05, zf - .02, .96, 2.28, '#f0eee8');           // marco blanco
        B(FS, wx - .78, wx + .78, zf + .07, zf + .02, 1.04, 2.20, '#7c482d');          // hojas/celosías madera
        B(FS, wx - .03, wx + .03, zf + .085, zf + .04, 1.04, 2.20, '#eceae4');
      }
      door(FS, 37.1, .95, 2.20, zf, '#6c3e26', '#f0eee8');
      // ala trasera / quincho + chimenea de ladrillo + tanque negro sobre base + palmera verde atrás (m2_7/m2_8)
      TB(FS, 36.0, x1, zb, -24.4, 0, 3.05, TEX.brickOld, 1, .5);
      roofShed(FS, 36.0, x1, zb, -24.4, 3.05, 3.65, '#8c5038', .2);
      chimney(FS, 44.3, -22.2, 3.55, 1.45, '#8b6250');
      B(FS, 42.6, 43.8, -16.1, -17.3, 3.45, 4.45, '#8c6958');
      tank(FS, 43.2, -16.7, 4.45, .44, '#24272b');
      PALM(FS, 45.8, -27.5, 1.15);
      CL(FS, x0, zf, x1, -24.4, '#a57c66');

      // reja negra de hierro con puntas sobre zócalo bajo (x = 31.3..42.5, m2_5..m2_7) y portoncito peatonal
      B(FS, 31.3, 39.0, -.08, -.32, 0, .26, '#b8b4aa');
      B(FS, 40.3, 42.5, -.08, -.32, 0, .26, '#b8b4aa');
      for (const [a, b] of [[31.3, 39.0], [40.3, 42.5]]) {
        B(FS, a, b, -.17, -.23, .34, .39, '#1b1d20');
        B(FS, a, b, -.17, -.23, 1.48, 1.53, '#1b1d20');
        for (let rx = a + .12; rx < b - .05; rx += .15) B(FS, rx - .013, rx + .013, -.18, -.22, .26, 1.68, '#1b1d20');
        for (let px = a; px <= b + .05; px += 2.55) B(FS, px - .05, px + .05, -.15, -.25, 0, 1.72, '#1b1d20');
        CL(FS, a, -.05, b, -.35);
      }
      // caminito peatonal de cemento hacia la puerta (m2_6)
      RC(FS, 39.0, 2.8, 40.3, -6.4, SWP, '#c2beb4');
      // tapial de ladrillo en L en la esquina derecha con medidor blanco y continuación larga hacia el fondo (m2_7/m2_8)
      TB(FS, 42.5, 45.4, -.08, -.34, 0, 2.08, TEX.brickOld, 1, .5);
      B(FS, 42.85, 43.20, -.03, -.09, 1.05, 1.48, '#efeee9');                          // caja blanca de luz (m2_7)
      PO(FS, 43.02, -.20, .035, 4.9, '#d6d8d7', .11);
      CL(FS, 42.5, -.05, 45.4, -.36);
      TB(FS, 45.15, 45.42, -.34, -25.4, 0, 2.15, TEX.brickOld, 1, .5);
      CL(FS, 45.10, -.34, 45.46, -25.4);
      // arbustos en jardín delantero y vereda (m2_6/m2_7)
      for (const [bx2, bz2, bs] of [[33.4, -2.5, .75], [36.4, -3.2, .7], [41.2, -2.2, .65], [34.2, 1.1, .6], [39.5, 1.2, .65], [43.8, 1.2, .55]]) BUSH(FS, bx2, bz2, bs);
      // árboles verdes de vereda + retoño joven + poste de madera (m2_5..m2_7)
      TREE(FS, 33.4, 1.35, 1.08, LEAFY, '#524436');
      TREE(FS, 39.0, 1.45, 1.05, LEAFY, '#524436');
      { const [X, Z] = FS.W(43.2, 1.45); trunks.add(X, .11, Z, .05, 2.1, .05, 0, '#6a5642'); crowns.add(X, 2.75, Z, .72, .85, .72, 1, '#4c7c2c'); addCol(X - .08, Z - .08, X + .08, Z + .08); }
      PO(FS, 38.4, 2.0, .16, 7.6, '#7a6550', .11);
    }

    // 5) Gran terreno baldío verde abierto (x = 45.4..65.8, m2_7..m2_8) y casa de la esquina Jujuy y Buenos Aires (x = 65.8..78.5, m2e_1..m2e_4)
    for (let k = 0; k < 12; k++) GRASS(FS, rr(47.5, 64.8), rr(-1.5, -34.0), rr(.75, 1.1));
    { const [X, Z] = FS.W(62.5, 1.7); trunks.add(X, .11, Z, .06, 2.8, .06, 0, '#6a5642'); crowns.add(X, 3.6, Z, .95, 1.1, .95, 2, '#4d7e2e'); addCol(X - .1, Z - .1, X + .1, Z + .1); }
    PO(FS, 58.0, 2.1, .16, 7.6, '#7a6550', .11);

    // 6) Casa de la esquina Jujuy y Buenos Aires (proporciones reales según m2e_1..m2e_5: cuerpo compacto con gran patio cercado al norte)
    {
      const CR = '#e2d8c5', x0 = 69.8, x1 = 77.6, zf = -6.0, zb = -11.8, hF = 2.68, dh = .82;
      // cochera/portón de chapa marrón oscura a la izquierda (FS x = 66.2..69.8, m2e_1)
      TB(FS, 66.2, 69.8, zf - .4, zb + .2, 0, 2.55, TEX.chapa, .8, 3, '#4c4239');
      roofFlat(FS, 66.2, 69.8, zf - .4, zb + .2, 2.55, '#68625b', .05);
      CL(FS, 66.2, zf - .4, 69.8, zb + .2, '#5a5046');
      RC(FS, 66.6, 2.6, 69.5, zf - .4, SWP, '#8b7b60');                               // huellas de entrada
      // cuerpo principal compacto (5.8 m de profundidad): frente de ladrillo visto hacia Jujuy, costados revocados crema (m2e_1..m2e_5)
      B(FS, x0, x1, zf - .16, zb, 0, hF, CR);
      TB(FS, x0, x1, zf, zf - .18, 0, hF, TEX.brickOld, 1, .5);
      wedge(FS, x0, x1, zf, zb, hF, dh, CR);
      roofShed(FS, x0, x1, zf, zb, hF, hF + dh, '#adb2b6', .22);                       // techo chapa a un agua subiendo al norte
      // porche izquierdo + ventana madera + puerta entrada (m2e_1)
      B(FS, 70.3, 73.1, zf + .03, zf - .52, 0, 2.34, '#2a2725');
      B(FS, 70.5, 72.15, zf - .40, zf - .53, .92, 2.08, '#efeee9');
      B(FS, 70.6, 72.05, zf - .38, zf - .48, 1.00, 2.00, '#7c4c2f');
      B(FS, 72.4, 73.02, zf - .42, zf - .53, .02, 2.12, '#dedbd4');
      // lado derecho del frente: ventana con postigos madera, AC blanco arriba y ventanita vertical angosta (m2e_1)
      B(FS, 73.9, 75.4, zf + .05, zf - .02, .92, 2.08, '#efeee9');
      B(FS, 74.0, 75.3, zf + .07, zf + .02, 1.00, 2.00, '#7c4c2f');
      ac(FS, 75.95, 2.12, zf);
      B(FS, 76.45, 77.15, zf + .05, zf - .02, .90, 2.14, '#f1f0ec');
      B(FS, 76.54, 77.06, zf + .07, zf + .02, .98, 2.06, '#7c4c2f');
      // ala trasera más baja y retirada hacia adentro (deja patio amplio hacia Buenos Aires, m2e_5)
      B(FS, 70.2, 75.4, zb, -15.0, 0, 2.55, CR);
      roofShed(FS, 70.2, 75.4, zb, -15.0, 2.88, 2.50, '#aeb3b7', .15);
      B(FS, 72.6, 74.0, -14.98, -15.06, 1.02, 1.98, '#f0eee8');
      B(FS, 72.7, 73.9, -15.00, -15.08, 1.09, 1.91, '#7c4c2f');
      // torre crema de tanque/chimenea en esquina NE con puerta trasera, rejilla y tanque claro arriba (m2e_2/m2e_5)
      B(FS, 75.7, x1 + .05, -10.8, -12.6, 0, 4.05, '#ebe5d8');
      B(FS, x1 + .03, x1 + .09, -11.3, -12.0, 1.95, 2.42, '#6b5542');
      tank(FS, 76.65, -11.7, 4.05, .42, '#d9d7d0');
      CL(FS, x0, zf, x1, -15.0, CR);
      // pilar de luz de ladrillo + caminito de cemento y lajas a Jujuy + luminaria colorada (m2e_1)
      TB(FS, 73.65, 74.11, -1.6, -2.06, 0, 1.88, TEX.brickOld, 1, .5);
      B(FS, 73.75, 74.01, -1.56, -1.62, 1.08, 1.45, '#efeee9');
      PO(FS, 73.88, -1.88, .035, 5.2, '#d5d7d6', .11);
      CL(FS, 73.63, -1.58, 74.13, -2.08);
      RC(FS, 72.2, -2.2, 73.4, zf, SWP, '#c4c0b6');
      for (let k = 0; k < 4; k++) RC(FS, 72.35, .1 - k * .62, 73.25, -.38 - k * .62, SWP, '#c0bcb2');
      { const [X, Z] = FS.W(77.8, 1.7), [X2, Z2] = FS.W(77.8, 2.7); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.2, '#c96e5c'); }
    }

    // ---- Buenos Aires (de Jujuy x=0 a San Luis x=82) — nivelado a y = 0.11 ----
    FE.g.position.y = .11;
    swGrass(FE, 0, 81.5, [[4.5, 5.3], [45.2, 49.4, 'tierra'], [57.9, 59.0], [60.2, 63.8, 'auto']]);
    RC(FE, 0, .05, 81.5, -37.0, SWG, PASTO2);
    // gran patio cercado de la casa de la esquina (x = 5.4..24.2, ~9 m de césped libre al norte de la casa, m2e_2..m2e_5)
    for (let k = 0; k < 10; k++) RC(FE, 4.55, 2.4 - k * .62, 5.25, 1.92 - k * .62, SWP, '#c2beb4');   // lajas vereda (m2e_2)
    { const cx = 7.6, cz = .75;
      PO(FE, cx, cz, .04, .75, '#1f2226', .11);
      B(FE, cx - .34, cx + .34, cz + .24, cz - .24, .56, .98, '#26292d');
      B(FE, cx - .14, cx + .14, cz + .14, cz - .14, .58, .86, '#2a8a56'); }            // cesto negro con balde verde (m2e_2)
    wireMesh(FE, 5.4, -2.3, 24.2, -2.3, 1.45, '#7a7e82', false, .11);                  // tejido frente a Buenos Aires
    wireMesh(FE, 5.4, -2.3, 5.4, -4.4, 1.45, '#7a7e82', false, .11);                   // cierre sur hacia la esquina de la casa
    wireMesh(FE, 24.2, -2.3, 24.2, -16.8, 1.45, '#7a7e82', false, .11);                // tejido lateral norte del patio
    wireMesh(FE, 15.0, -16.8, 24.2, -16.8, 1.45, '#7a7e82', false, .11);               // cierre trasero del patio
    B(FE, 24.14, 24.26, -2.4, -9.8, .08, 1.38, '#8d6b54');                             // media sombra marrón en extremo norte (m2e_3..m2e_5)
    BUSH(FE, 23.4, -3.1, .8);
    PO(FE, 20.4, -4.4, .05, 1.65, '#ecebe6', .11);                                     // palo blanco tendedero en el patio (m2e_5)
    // pérgola de madera libre en el fondo del patio (m2e_3..m2e_5)
    for (const [px, pz] of [[18.8, -11.5], [22.6, -11.5], [18.8, -15.2], [22.6, -15.2]]) PO(FE, px, pz, .09, 2.35, '#5a4636', .11);
    B(FE, 18.6, 22.8, -11.3, -15.4, 2.32, 2.42, '#6b5340');
    // gran baldío verde (x = 24.2..39.0) + ligustro con alambrada al fondo (reemplaza el tapial blanco, m2e_4 + foto real)
    for (let k = 0; k < 10; k++) GRASS(FE, rr(25.2, 38.0), rr(-2.5, -34.0), rr(.75, 1.1));
    wireMesh(FE, 24.2, -36.6, 39.0, -36.6, 1.50, '#7a7e82', false, .11);
    hedge(FE, 24.2, 39.2, -37.0, -38.2, 1.95, '#355f24');                              // ligustro al fondo con alambrada
    for (const [tx, tz] of [[26.5, -39.2], [31.5, -39.5], [36.5, -39.2]]) TREE(FE, tx, tz, rr(1.2, 1.45), LEAFY, '#4d3f30');
    // lote con pilares de ladrillo, tejido continuo, portón de madera con marco bordó, pileta con deck, pérgola y casa de ladrillo con AC (foto real + m2n_1/m2n_2)
    for (const px of [39.0, 42.2, 45.2, 49.4]) TB(FE, px - .22, px + .22, .0, -.44, 0, 1.82, TEX.brickOld, 1, .5);
    wireMesh(FE, 39.0, -.22, 45.2, -.22, 1.55, '#7a7e82', false, .11);
    wireMesh(FE, 49.4, -.22, 51.3, -.22, 1.55, '#7a7e82', false, .11);
    // portón doble de tablas verticales de madera con marco rojo/bordó entre los pilares x=45.2..49.4 (m2n_1/m2n_2)
    B(FE, 45.42, 49.18, -.12, -.30, .06, .14, '#7d2a2a');
    B(FE, 45.42, 49.18, -.12, -.30, 1.66, 1.74, '#7d2a2a');
    for (const bx2 of [45.46, 47.30, 49.14]) B(FE, bx2 - .04, bx2 + .04, -.12, -.30, .06, 1.74, '#7d2a2a');
    for (let sx = 45.58; sx < 49.06; sx += .18) B(FE, sx - .06, sx + .06, -.15, -.25, .12, 1.68, '#8a6240');
    RC(FE, 45.4, 2.8, 49.2, -13.0, SWP, '#8a7a60');                                    // entrada de tierra/pasto al garaje
    for (const pz of [-4.2, -8.4, -12.6, -16.8]) TB(FE, 38.82, 39.22, pz + .20, pz - .20, 0, 1.75, TEX.brickOld, 1, .5);
    wireMesh(FE, 39.02, -.4, 39.02, -23.8, 1.55, '#7a7e82', false, .11);               // alambrado continuo por el costado sur hasta pasar la casa (m2e_6)
    TB(FE, 38.90, 39.14, -23.8, -36.6, 0, 2.05, TEX.brickOld, 1, .5);                  // continuación del tapial de ladrillo detrás de la casa hasta el fondo (m2e_6)
    CL(FE, 38.86, -23.8, 39.18, -36.6);
    CL(FE, 38.8, .02, 51.3, -.46);
    // pileta celeste sobre deck de madera al frente (m2n_1/m2n_2) + pérgola oscura detrás de la pileta
    B(FE, 40.4, 44.8, -3.5, -8.2, -.05, .20, '#8d6546'); addFloor(...FE.W(40.4, -3.5), ...FE.W(44.8, -8.2), .31);
    B(FE, 41.0, 44.2, -4.1, -7.6, .18, .22, '#2490d8');
    for (const [px, pz] of [[40.5, -8.6], [44.7, -8.6], [40.5, -12.4], [44.7, -12.4]]) PO(FE, px, pz, .12, 2.48, '#4c3222', .11);
    B(FE, 40.3, 44.9, -8.4, -12.6, 2.45, 2.58, '#5a3a26');
    // casa de ladrillo visto con techo a dos aguas (mojinete mirando al baldío), AC blanco en pared sur y cochera abierta al costado (m2n_1/m2n_2)
    house(FE, { x0: 40.2, w: 7.4, sb: 14.2, d: 10.6, h: 2.95, tex: TEX.brickOld, roof: 'x', rc: '#b4babd', deg: 14, gableCol: '#917464' });
    B(FE, 40.12, 40.20, -16.4, -17.3, .02, 2.15, '#e8e6df');
    B(FE, 39.92, 40.22, -18.8, -19.65, 2.38, 2.90, '#f2f2ee');                         // AC blanco pared sur
    B(FE, 39.90, 39.94, -18.95, -19.38, 2.46, 2.82, '#2d3136');
    roofShed(FE, 47.6, 50.8, -14.2, -21.5, 2.55, 2.75, '#7a7e82', .1);                 // galería/cochera al costado derecho (m2n_1/m2n_2)
    PO(FE, 50.5, -14.5, .12, 2.55, '#555', .11);
    // galpón trasero del fondo
    galpon(FE, { x0: 40.3, x1: 46.3, zf: -28.3, zb: -37.6, h: 3.0, wall: '#a3aaae', rc: '#8b5b3d', deg: 8, axis: 'z' });
    // tapial premoldeado gris separando el lote de la pileta de la casa moderna (m2n_1/m2n_2)
    TB(FE, 51.25, 51.45, -.4, -18.0, 0, 2.05, TEX.premold, 1, 1);
    CL(FE, 51.22, -.4, 51.48, -18.0);
    { const [X, Z] = FE.W(41.2, 2.0), [X2, Z2] = FE.W(41.2, 3.0); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.2, '#c96e5c'); }

    // --- CASA MODERNA GRIS-TAUPE DE TECHO PLANO Y REJA NEGRA DE MALLA (FE x = 51.4..63.8, m2n_3..m2n_5) ---
    {
      const TP = '#a3998e', DK = '#24272b';
      // cuerpo principal más alto (x = 51.6..60.3, z = -3.4..-12.0, h = 3.25) con cenefa oscura arriba
      B(FE, 51.6, 60.3, -3.4, -12.0, 0, 3.25, TP);
      B(FE, 51.54, 60.36, -3.34, -12.06, 3.16, 3.32, DK);
      // dos ventanas negras corredizas con cortinas claras (m2n_3/m2n_4)
      for (const wx of [54.1, 56.8]) {
        B(FE, wx - .86, wx + .86, -3.34, -3.42, 1.02, 2.26, DK);
        B(FE, wx - .78, wx + .78, -3.32, -3.38, 1.09, 2.19, '#d8dad8');
        B(FE, wx - .03, wx + .03, -3.30, -3.35, 1.09, 2.19, DK);
      }
      // porche de entrada hundido + alero oscuro + ventanal en esquina (x = 58.1..60.3, m2n_3/m2n_4)
      B(FE, 58.1, 59.1, -3.36, -4.3, 0, 2.38, '#1f2226');
      B(FE, 58.0, 60.38, -2.95, -3.45, 2.36, 2.48, DK);                                // alero horizontal
      B(FE, 59.25, 60.25, -3.34, -3.42, 1.32, 2.22, DK);
      B(FE, 59.32, 60.18, -3.32, -3.38, 1.38, 2.16, '#cfd4d6');
      // volumen derecho más bajo del garaje (x = 60.3..63.8, h = 2.92) con portón oscuro y AC blanco en el escalón (m2n_4/m2n_5)
      B(FE, 60.3, 63.8, -3.4, -12.0, 0, 2.92, TP);
      B(FE, 60.26, 63.86, -3.34, -12.06, 2.84, 2.98, DK);
      B(FE, 60.65, 63.45, -3.34, -3.44, .02, 2.34, '#25282c');                         // portón oscuro
      B(FE, 60.32, 60.62, -3.10, -3.75, 2.35, 2.88, '#f0f0ec');                        // unidad exterior AC en el escalón
      // AC en pared sur mirando al lote de la pileta (visible en m2n_1)
      B(FE, 51.34, 51.62, -4.2, -5.0, 2.22, 2.74, '#f0f0ec');
      // chimenea metálica plateada + tanque en el techo (m2n_4/m2n_5)
      PO(FE, 60.9, -9.8, .12, 5.2, '#cfd3d6', .11);
      tank(FE, 61.4, -10.5, 3.15, .40, '#8d9296');
      CL(FE, 51.6, -3.4, 63.8, -12.0, TP);

      // pilar de ladrillo izquierdo con medidor + reja moderna negra con 3 franjas horizontales y malla (x = 51.4..63.8, m2n_3..m2n_5)
      TB(FE, 51.35, 51.85, -.12, -.62, 0, 1.72, TEX.brickOld, 1, .5);
      B(FE, 51.46, 51.74, -.08, -.14, .95, 1.32, '#efeee9');
      const rSec = [[51.85, 57.9], [59.0, 60.2], [60.2, 63.8]];
      for (const [a, b] of rSec) {
        B(FE, a, b, -.30, -.38, .08, .15, DK);
        B(FE, a, b, -.30, -.38, .78, .85, DK);
        B(FE, a, b, -.30, -.38, 1.48, 1.56, DK);
        B(FE, a, b, -.32, -.36, .15, 1.48, '#3f444a');                                 // panel malla oscura semiopaca
        for (let px = a; px <= b + .05; px += (b - a > 3 ? 2.0 : (b - a))) B(FE, px - .05, px + .05, -.28, -.40, 0, 1.60, DK);
      }
      CL(FE, 51.35, -.12, 57.9, -.62); CL(FE, 59.0, -.25, 63.8, -.42);
      // vereda peatonal + ancha rampa de cemento del garaje + cesto negro + arbolito joven (m2n_3/m2n_4)
      RC(FE, 57.9, 2.9, 59.0, -3.4, SWP, '#ccc8be');
      RC(FE, 60.2, 2.9, 63.8, -3.4, SWP, '#ccc8be');
      { const cx = 56.6, cz = 1.15;
        PO(FE, cx, cz, .04, .75, DK, .11);
        B(FE, cx - .34, cx + .34, cz + .24, cz - .24, .52, .96, DK); }
      { const [X, Z] = FE.W(59.6, 1.45); trunks.add(X, .11, Z, .04, 1.55, .04, 0, '#6a5642'); crowns.add(X, 2.05, Z, .52, .58, .52, 2, '#4d7e2e'); }
    }
    for (const x of [11.5, 24.5, 36.5, 49.8, 53.0, 57.6, 75.5]) TREE(FE, x, 1.6, rr(.95, 1.15), LEAFY, '#524436');
    PO(FE, 32.5, 1.7, .18, 7.8, '#d4d3cc', .11);
    PO(FE, 51.4, 1.6, .18, 7.8, '#d4d3cc', .11);
    // cercos de tejido romboidal interiores entre lotes de Buenos Aires y el pulmón central (nivelados a y = 0.11)
    wireMesh(FE, 51.35, -18.0, 51.35, -36.6, 1.45, '#7a7e82', false, .11);
    wireMesh(FE, 39.0, -36.6, 64.0, -36.6, 1.45, '#7a7e82', false, .11);

    // ---- interior de la manzana (alineado a huellas reales Overture y nivelado a y = 0.11): galpones, pileta, tejidos divisorios y arboleda
    galpon(FS, { x0: 22.6, x1: 28.7, zf: -23.5, zb: -35.5, h: 3.5, wall: '#efefeb', rc: '#dcdedd', deg: 10, axis: 'z' });
    house(FS, { x0: 19.6, w: 3.2, sb: 35.3, d: 4.3, h: 2.5, wall: '#e4e2dc', roof: 'flat', rc: '#c9cccd' });
    B(FS, 37, 41.5, -46, -53.4, -.05, .12, '#e9e7e1'); addFloor(...FS.W(37, -46), ...FS.W(41.5, -53.4), .23);
    B(FS, 37.4, 41.1, -46.4, -53, .1, .14, '#3fa8d8');
    galpon(FS, { x0: 10.8, x1: 20.4, zf: -47.2, zb: -51.2, h: 2.6, wall: '#e6e6e2', rc: '#8f5a40', deg: 6, axis: 'x' });
    galpon(FS, { x0: 25.2, x1: 32.0, zf: -46.0, zb: -51.0, h: 2.6, wall: '#eeeeea', rc: '#d6d8d8', deg: 6, axis: 'x' });
    // tejidos divisorios del pulmón central
    wireMesh(FS, 15.0, -40.5, 45.2, -40.5, 1.45, '#7a7e82', false, .11);
    wireMesh(FS, 26.1, -25.0, 26.1, -40.5, 1.45, '#7a7e82', false, .11);
    wireMesh(FS, 45.2, -39.0, 45.2, -56.0, 1.45, '#7a7e82', false, .11);
    for (const [x, z] of [[16, -24], [14, -36], [18, -42], [32, -35], [34, -43], [42, -41], [44, -56], [56, -46], [52, -55], [34, -26]])
      TREE(FS, x + rr(-.5, .5), z + rr(-.5, .5), rr(1.1, 1.4), LEAFY, '#4b3b2c');
  }

  // ######################################################################
  // MANZANA 3 — Jujuy / Gran Av. 25 de Mayo / Dr. Brunet / Buenos Aires
  // (posiciones medidas sobre la foto satelital)
  // ######################################################################
  {
    const FN = mkF(-398, -137, PI);          // Jujuy: x 0 (Buenos Aires) -> 82 (25 de Mayo)
    const FW = mkF(-480, -137, -PI / 2);     // 25 de Mayo: x 0 (Jujuy) -> 81.5 (Dr. Brunet)
    const FS = mkF(-480, -55.5, 0);          // Dr. Brunet: x 0 (25 de Mayo) -> 82 (Buenos Aires)
    const FE = mkF(-398, -55.5, PI / 2);     // Buenos Aires: x 0 (Dr. Brunet) -> 81.5 (Jujuy)

    // ---- Av. 25 de Mayo lado este (de Jujuy x=0 a Dr. Brunet x=81.5) — reconstrucción detallada (5 fotos Street View fw1..fw5) ----
    FW.g.position.y = .11;
    RC(FW, 0, .05, 81.5, -26, SWG, PASTO2);
    ditch(FW, 3.6, 81.5);

    // 1) Esquina Jujuy (x = 0..4.2): murito bajo blanco y tapial de ladrillo alineados exactamente con el alambrado interior (z = -2.5, vuelta en x = 30.1)
    B(FW, .0, 4.2, -2.42, -2.62, 0, .68, '#f1f0ec');
    CL(FW, .0, -2.38, 4.2, -2.66);
    TB(FW, 4.2, 30.1, -2.40, -2.62, 0, 2.08, TEX.brick, 1, .5);
    for (let x = 4.2; x <= 30.15; x += 3.7) B(FW, x - .17, x + .17, -2.35, -2.67, 0, 2.18, '#c5c3bc');
    CL(FW, 4.2, -2.32, 30.1, -2.68);
    // vuelta del tapial de ladrillo hacia adentro cerrando el fondo del lote esquina (x = 30.1, z = -2.5..-16.6, unido al tapial de Casa 5!)
    TB(FW, 30.0, 30.22, -2.5, -16.6, 0, 2.08, TEX.brick, 1, .5);
    for (let pz = -6.0; pz >= -16.6; pz -= 3.55) B(FW, 29.96, 30.26, pz + .15, pz - .15, 0, 2.16, '#c5c3bc');
    CL(FW, 29.96, -2.5, 30.26, -16.6);
    // molino de viento en el centro de la manzana detrás del lote (fuera de la pileta de Casa 5)
    {
      const mx = 34.0, mz = -27.5, mh = 11.2;
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) poleIn(FW.g, [mx + dx * 1.1, 0, mz + dz * 1.1], [mx + dx * .2, mh, mz + dz * .2], .06, '#9aa0a4');
      for (let y = 1.6; y < mh; y += 2.2) { const w = 2.2 - 1.8 * y / mh; TR(FW, mx, y + .11, mz + w / 2, w, .04, .04, '#9aa0a4'); TR(FW, mx, y + .11, mz - w / 2, w, .04, .04, '#9aa0a4'); TR(FW, mx + w / 2, y + .11, mz, .04, .04, w, '#9aa0a4'); TR(FW, mx - w / 2, y + .11, mz, .04, .04, w, '#9aa0a4'); }
      const rot = sub(FW, mx + .35, mz, 0);
      for (let k = 0; k < 18; k++) { const a = k * PI / 9; const bl = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.25, .2), ctx.lam({ color: '#e9e9e6' })); bl.position.set(.2, mh + .6 + Math.cos(a) * .72, Math.sin(a) * .72); bl.rotation.x = -a; rot.add(bl); }
      boxIn(rot, -.4, mh + .6, 0, 1.1, .22, .22, '#8a8f93'); boxIn(rot, -1.5, mh + .7, 0, .9, .7, .03, '#e5e5e2');
      CL(FW, mx - 1.2, mz + 1.2, mx + 1.2, mz - 1.2);
    }
    // poste blanco de hormigón en la esquina del tapial de ladrillo (fw2/fw3)
    PO(FW, 31.2, -1.5, .22, 8.2, '#e2e1dc', .11);
    CL(FW, 31.05, -1.35, 31.35, -1.65);

    // 2) Casa moderna de revoque gris-arena con techo de chapa a dos aguas y porche izquierdo (x = 38.5..49.5, sin Z-fighting)
    {
      const x0 = 38.5, x1 = 49.5, zf = -6.4, zb = -15.2, REV = '#c5beb0', WH = '#f1f0ec';
      B(FW, x0 + .02, x1, zf - 1.35, zb, 0, 3.55, REV);                           // cuerpo trasero (separado 2 cm de la pared blanca lateral)
      B(FW, x0 - .05, x0 + .02, zf, zb, 0, 3.53, WH);                             // costado izquierdo pintado blanco (sin coplanaridad!)
      B(FW, x0 + .02, x0 + .38, zf, zf - 1.35, 0, 3.55, REV);                     // pilastra izq del porche
      B(FW, x0 + 4.7, x1, zf, zf - 1.35, 0, 3.55, REV);                           // ala derecha proyectada al frente
      B(FW, x0 + .02, x1, zf, zf - 1.35, 3.05, 3.55, REV);                        // dintel continuo del porche
      // aberturas del porche izquierdo (ventana blanca repartida + puerta blanca)
      B(FW, x0 + 1.15, x0 + 2.35, zf - 1.28, zf - 1.36, 1.05, 2.45, '#efeee9');
      B(FW, x0 + 1.22, x0 + 2.28, zf - 1.26, zf - 1.32, 1.12, 2.38, '#2f3d47');
      for (const rx of [x0 + 1.57, x0 + 1.92]) B(FW, rx - .02, rx + .02, zf - 1.24, zf - 1.28, 1.12, 2.38, '#efeee9');
      for (const ry of [1.54, 1.96]) B(FW, x0 + 1.22, x0 + 2.28, zf - 1.24, zf - 1.28, ry - .02, ry + .02, '#efeee9');
      B(FW, x0 + 2.95, x0 + 3.90, zf - 1.28, zf - 1.36, .02, 2.35, '#f4f4f0');    // puerta blanca
      // ventanal doble repartido en el ala derecha proyectada (fw3/fw4)
      for (const wx of [x0 + 6.55, x0 + 7.75]) {
        B(FW, wx - .52, wx + .52, zf + .05, zf - .02, 1.05, 2.45, '#efeee9');
        B(FW, wx - .46, wx + .46, zf + .07, zf + .02, 1.12, 2.38, '#2f3d47');
        B(FW, wx - .02, wx + .02, zf + .08, zf + .04, 1.12, 2.38, '#efeee9');
        for (const ry of [1.54, 1.96]) B(FW, wx - .46, wx + .46, zf + .08, zf + .04, ry - .02, ry + .02, '#efeee9');
      }
      // techo de chapa galvanizada a dos aguas con tímpano izquierdo blanco y derecho gris
      roofX(FW, x0, x1, zf, zb, 3.55, 16, '#cfd4d7', WH, .35, .28);
      // torre de hormigón del tanque atrás del techo (fw2/fw3/fw4)
      B(FW, x0 + 4.0, x0 + 5.7, zb + 3.4, zb + 1.9, 3.9, 5.7, '#d6d2c8');
      B(FW, x0 + 4.3, x0 + 5.4, zb + 3.45, zb + 1.85, 4.1, 4.85, '#9d9a92');
      // montículo chico de tierra adelante (fw3/fw4)
      { const m = new THREE.Mesh(new THREE.ConeGeometry(1.05, .45, 9), ctx.lam({ color: '#9c8c6c' })); m.position.set(x0 + 5.2, .22, zf + 1.2); FW.g.add(m); }
      CL(FW, x0, zf, x1, zb, REV);
    }
    { const [X, Z] = FW.W(48.1, 1.4); trunks.add(X, .11, Z, .06, 2.2, .06, 0, '#6a5642'); crowns.add(X, 2.9, Z, .88, 1.0, .88, 1, '#4b7a30'); addCol(X - .1, Z - .1, X + .1, Z + .1); }

    // 3) Tapial gris liso con pilar de luz, portón negro y puerta negra (x = 49.5..64.5, fw3/fw4/fw5)
    {
      const GR = '#c0bbb1';
      // pilar de luz izquierdo
      B(FW, 49.5, 49.95, -6.2, -6.7, 0, 2.45, GR);
      B(FW, 49.60, 49.85, -6.16, -6.22, 1.45, 1.80, '#2a2d32');
      PO(FW, 49.72, -6.5, .035, 5.2, '#d8dad9', .11);
      // tapial liso gris de 2.15 m (x = 49.95..58.6)
      B(FW, 49.95, 58.6, -6.32, -6.56, 0, 2.15, GR);
      for (const wx of [52.6, 55.8]) B(FW, wx - .12, wx + .12, -6.29, -6.33, .14, .28, '#26282b');
      // pórtico gris más alto (x = 58.6..64.5, h = 2.75 m) con puerta negra y portón negro
      B(FW, 58.6, 64.5, -6.32, -6.56, 2.22, 2.78, GR);                            // dintel alto
      B(FW, 58.6, 59.15, -6.32, -6.56, 0, 2.22, GR);
      B(FW, 60.05, 61.45, -6.32, -6.56, 0, 2.22, GR);
      B(FW, 64.05, 64.5, -6.32, -6.56, 0, 2.22, GR);
      B(FW, 59.15, 60.05, -6.38, -6.48, 0, 2.22, '#1d2024');                      // puerta peatonal negra
      B(FW, 61.45, 64.05, -6.38, -6.48, 0, 2.22, '#202429');                      // portón vehicular negro
      B(FW, 61.3, 62.6, -5.4, -6.2, 0, .14, '#8a6c48');                           // pallet tirado adelante
      CL(FW, 49.5, -6.2, 64.5, -6.65);
      // tapial lateral de ladrillo visto volviendo hacia adentro al costado derecho del portón (fw5)
      TB(FW, 64.4, 64.62, -6.55, -24.0, 0, 2.05, TEX.brick, 1, .5);
      CL(FW, 64.35, -6.55, 64.66, -24.0);
      // dos palmeras verdes asomando detrás del tapial gris (fw3/fw4)
      PALM(FW, 53.5, -10.5, 1.0); PALM(FW, 55.8, -10.8, 1.05);
      // poste blanco de hormigón junto al portón (fw4/fw5)
      PO(FW, 64.9, .4, .22, 8.2, '#e2e1dc', .11);
      CL(FW, 64.75, .55, 65.05, .25);
    }

    // 4) Baldío verde abierto hasta la esquina de Dr. Brunet (x = 64.8..81.5, fw5)
    for (let k = 0; k < 18; k++) GRASS(FW, rr(66, 80.5), rr(-1, -26), rr(.8, 1.2));
    PO(FW, 79.5, 2.1, .22, 8.0, '#e2e1dc', .11);
    streetSign(-481.6, -53.9, 'Gran Av. 25 de Mayo', 'Dr. Brunet');

    // ---- Jujuy lado sur (de Buenos Aires x=0 a Av. 25 de Mayo x=82) — reconstrucción completa y detallada (8 fotos Street View) ----
    FN.g.position.y = .11;                                                        // todo el frente al mismo nivel que la vereda de pasto (SWG = 0.110)
    swGrass(FN, -3.4, 85.4, [[9.1, 10.1], [24.6, 25.6], [32.3, 33.3], [48.1, 48.9], [50.4, 51.2], [56.8, 57.8], [61.5, 65.1, 'auto'], [70.1, 71.0]]);
    RC(FN, 0, .05, 82, -28, SWG, PASTO2);                                         // césped interior continuo al mismo nivel que la vereda (sin escalón)
    // también tapar el resto de las esquinas de pavimento sobre Buenos Aires y 25 de Mayo al norte de la manzana
    RC(FE, 78.0, 0, 81.6, 3.3, SWG, PASTO2);
    RC(FW, 0, 0, 3.6, 3.3, SWG, PASTO2);

    // Helpers específicos de esta cuadra (todo apoyado en y = 0.11 para quedar al ras del césped):
    const Y0 = .11;
    // 1) Retoño joven (tronco fino + copa chica verde + tutor opcional)
    const retono = (x, z, h = 2.4, cr = .72, tutor = true) => {
      const [X, Z] = FN.W(x, z);
      trunks.add(X, Y0, Z, .055, h * .72, .055, 0, '#6a5642');
      if (tutor) trunks.add(X + .14, Y0, Z + .06, .028, h * .55, .028, .08, '#7a644c');
      crowns.add(X, Y0 + h * .78 + cr * .35, Z, cr, cr * 1.12, cr, rr(0, 6), pk(LEAFY));
      crowns.add(X + cr * .28, Y0 + h * .78 + cr * .62, Z - cr * .18, cr * .62, cr * .68, cr * .62, rr(0, 6), pk(LEAFY));
      addCol(X - .08, Z - .08, X + .08, Z + .08, h);
    };
    // 2) Pilar de luz de hormigón blanco con medidor y caño de bajada
    const pilarLuz = (x, z) => {
      B(FN, x - .18, x + .18, z + .18, z - .18, 0, 1.78, '#edece7');
      B(FN, x - .21, x + .21, z + .21, z - .21, 1.76, 1.84, '#dedcd5');
      B(FN, x - .11, x + .11, z + .20, z + .17, 1.05, 1.38, '#5a5e63');          // caja de medidor
      PO(FN, x, z - .06, .032, 4.6, '#d8dad9', Y0);                               // caño de bajada
      CL(FN, x - .20, z + .20, x + .20, z - .20);
    };
    // 3) Puerta blanca con 6 vidrios repartidos arriba (típica de las 4 casas del plan)
    const puertaPlan = (x, z) => {
      B(FN, x - .50, x + .50, z + .04, z - .01, 0, 2.28, '#deddd8');              // marco
      B(FN, x - .44, x + .44, z + .06, z + .02, .02, 2.24, '#f4f4f0');            // hoja blanca
      for (const r of [0, 1]) for (const c of [-1, 0, 1])
        B(FN, x + c * .23 - .085, x + c * .23 + .085, z + .08, z + .055, 1.58 + r * .26, 1.80 + r * .26, '#2f3c46');
      B(FN, x + .32, x + .37, z + .09, z + .06, 1.02, 1.11, '#8a8e92');           // picaporte
    };
    // 4) Ventana blanca corrediza con reja fina y alféizar
    const ventPlan = (x, y0, w, h, z, reja = false) => {
      B(FN, x - w / 2 - .06, x + w / 2 + .06, z + .05, z - .01, y0 - .05, y0 + h + .05, '#efeee9');
      B(FN, x - w / 2, x + w / 2, z + .065, z + .03, y0, y0 + h, '#2c3944');
      B(FN, x - .025, x + .025, z + .075, z + .04, y0, y0 + h, '#efeee9');        // parante central
      B(FN, x - w / 2 - .09, x + w / 2 + .09, z + .10, z - .01, y0 - .08, y0 - .03, '#dedcd5');
      if (reja) {
        for (let bx2 = x - w / 2 + .12; bx2 < x + w / 2 - .05; bx2 += .16)
          B(FN, bx2 - .012, bx2 + .012, z + .09, z + .065, y0, y0 + h, '#e8e8e4');
        for (const yy of [y0 + .28, y0 + h - .28])
          B(FN, x - w / 2, x + w / 2, z + .092, z + .068, yy - .014, yy + .014, '#e8e8e4');
      }
    };
    // 5) Techo a un agua (pendiente en X: hL en x0 -> hR en x1, sin Z-fighting)
    const techo1Agua = (x0, x1, zf, zb, hL, hR, col = '#b8bec2') => {
      const sh = new THREE.Shape();
      sh.moveTo(x0 - .22, hL); sh.lineTo(x1 + .22, hR);
      sh.lineTo(x1 + .22, hR + .12); sh.lineTo(x0 - .22, hL + .12); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: (zf - zb) + .44, bevelEnabled: false });
      geo.translate(0, 0, zb - .22);
      const m = new THREE.Mesh(geo, ctx.lam({ color: col }));
      m.castShadow = m.receiveShadow = true; FN.g.add(m);
    };
    // 6) Muro trapecial frontal/trasero bajo techo a un agua (x0..x1, altura hL..hR)
    const muroTrap = (x0, x1, z0, z1, hL, hR, col) => {
      const sh = new THREE.Shape();
      sh.moveTo(x0, 0); sh.lineTo(x1, 0); sh.lineTo(x1, hR - .01); sh.lineTo(x0, hL - .01); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.abs(z0 - z1), bevelEnabled: false });
      geo.translate(0, 0, Math.min(z0, z1));
      const m = new THREE.Mesh(geo, ctx.lam({ color: col }));
      m.castShadow = m.receiveShadow = true; FN.g.add(m);
    };
    // 7) Prototipo repetido de las 4 casas del plan (sv8, sv7, sv6, sv1/sv2)
    const casitaPlan = (x0, opts = {}) => {
      const {
        w = 6.2, d = 8.4, sb = 7.0, mirror = false,
        frontCol = '#f2f1ec', sideCol = '#9b9a92', roofCol = '#bfc4c7',
        wingSide = 0, wingCol = '#eeede8', acLeft = false, macetas = false,
        tankSide = 1, zocaloCol = null
      } = opts;
      const x1 = x0 + w, zf = -sb, zb = zf - d;
      const hL = mirror ? 3.30 : 3.95, hR = mirror ? 3.95 : 3.30;
      // volumen principal trapecial (frente pintado, costados revoque gris o pintado)
      muroTrap(x0, x1, zf, zb, hL, hR, sideCol);
      muroTrap(x0 + .01, x1 - .01, zf + .02, zf - .06, hL - .02, hR - .02, frontCol);   // capa frontal limpia
      if (zocaloCol) B(FN, x0 - .02, x1 + .02, zf + .03, zf - .04, 0, .65, zocaloCol);
      techo1Agua(x0, x1, zf, zb, hL, hR, roofCol);
      CL(FN, x0, zf, x1, zb, frontCol);
      // aberturas frontales (puerta 6 vidrios + aplique negro + ventana)
      const dx = mirror ? x1 - 1.35 : x0 + 1.35;
      const wx = mirror ? x0 + 2.15 : x1 - 2.15;
      puertaPlan(dx, zf + .02);
      ventPlan(wx, 1.15, 1.60, 1.28, zf + .02, false);
      B(FN, (dx + wx) / 2 - .07, (dx + wx) / 2 + .07, zf + .10, zf + .02, 2.34, 2.58, '#24272b');  // aplique farolito
      if (macetas) {
        for (let k = 0; k < 5; k++) {
          const mx = x0 + 1.9 + k * .78;
          B(FN, mx - .12, mx + .12, zf + .26, zf + .04, 0, .20, k % 2 ? '#b8543a' : '#8a684a');
          B(FN, mx - .10, mx + .10, zf + .24, zf + .06, .20, .34, '#3e6e2c');
        }
      }
      if (acLeft) {
        B(FN, x0 - .28, x0 - .01, zf - .9, zf - 1.75, 2.60, 3.16, '#ecebe6');
        B(FN, x0 - .30, x0 - .26, zf - 1.05, zf - 1.55, 2.70, 3.08, '#44484d');
      }
      // ala lateral retraída (como se ve en sv8 y sv7)
      if (wingSide !== 0) {
        const wx0 = wingSide < 0 ? x0 - 2.6 : x1;
        const wx1 = wingSide < 0 ? x0 : x1 + 2.6;
        B(FN, wx0, wx1, zf - 2.2, zb - .6, 0, 3.25, wingCol);
        B(FN, wx0 - .15, wx1 + .15, zf - 2.05, zb - .75, 3.25, 3.36, roofCol);
        CL(FN, wx0, zf - 2.2, wx1, zb - .6, wingCol);
      }
      // tanque de agua negro elevado sobre torre metálica atrás
      const tx = tankSide > 0 ? x1 - 1.45 : x0 + 1.45;
      const th = tankSide > 0 ? hR : hL;
      for (const ox of [-.35, .35]) for (const oz of [-.35, .35])
        PO(FN, tx + ox, zb + 1.6 + oz, .03, th + 1.25, '#5a5e63', Y0);
      tank(FN, tx, zb + 1.6, th + 1.25, .44, '#24272b');
    };

    // --- CASA 1 (sv8, esquina Buenos Aires, x = 8.0..14.2) ---
    casitaPlan(8.0, { sb: 7.2, frontCol: '#f3f2ee', sideCol: '#9b988f', wingSide: -1, wingCol: '#f1f0ec', macetas: true, tankSide: 1 });
    RC(FN, 9.1, .05, 10.1, -7.2, SWP, '#c2beb4');                                 // caminito a la puerta
    pilarLuz(7.5, -2.6);
    dog(FN, 5.2, -3.2, 1.0, '#eae3d6');                                           // perrito blanco/marrón en el césped
    dog(FN, 9.1, -6.5, 1.3, '#8b684a');                                           // perrito junto a la puerta
    retono(5.8, 1.5, 2.1, .52, true);
    retono(15.2, 1.5, 2.2, .56, true);

    // --- CERCO DE TEJIDO + MEDIA SOMBRA VERDE entre Casa 1 y Casa 2 (x = 14.4..20.6) ---
    B(FN, 14.4, 17.5, -6.2, -6.32, 0, 1.68, '#2b5938');                           // media sombra verde oscura
    for (let cx = 14.4; cx <= 20.6; cx += 1.55) PO(FN, cx, -6.25, .045, 1.75, '#9ea4a8', Y0);
    for (const yy of [.15, .90, 1.68]) B(FN, 17.5, 20.6, -6.22, -6.28, yy - .025, yy + .025, '#aeb4b8');
    CL(FN, 14.4, -6.15, 20.6, -6.35);

    // --- CASA 2 (sv7 centro, espejo con techo subiendo hacia derecha y cesto de madera, x = 20.8..27.0) ---
    casitaPlan(20.8, { sb: 7.2, mirror: true, frontCol: '#f2f1ec', sideCol: '#9a988f', wingSide: 1, wingCol: '#efeeea', tankSide: -1 });
    RC(FN, 24.6, .05, 25.6, -7.2, SWP, '#c2beb4');                                // caminito a la puerta derecha
    RC(FN, 27.0, -7.4, 29.8, -11.6, SWP, '#d2d0ca');                              // patio de cemento al costado
    pilarLuz(26.4, -3.4);
    B(FN, 21.6, 22.8, -6.6, -6.9, 0, .82, '#8a6c48');                             // pallet apoyado
    // cesto de basura de listones de madera (sv7 derecha)
    { const cx = 27.8, cz = 1.1;
      for (const ox of [-.42, .42]) for (const oz of [-.24, .24]) PO(FN, cx + ox, cz + oz, .035, 1.02, '#6b5a46', Y0);
      for (const yy of [.58, .74, .90]) {
        B(FN, cx - .46, cx + .46, cz + .26, cz + .22, yy, yy + .10, '#a89f92');
        B(FN, cx - .46, cx + .46, cz - .22, cz - .26, yy, yy + .10, '#a89f92');
      }
      B(FN, cx - .16, cx + .18, cz + .14, cz - .14, .88, 1.24, '#f0f0ec');        // bolsa blanca asomando
      CL(FN, cx - .48, cz + .28, cx + .48, cz - .28); }
    retono(23.2, 1.4, 2.2, .52, true);
    retono(28.5, 1.4, 2.3, .56, true);
    pole(FN, 29.4, 2.1);                                                          // poste blanco de hormigón (sv6/sv7)

    // --- CASA 3 (sv6 centro, frente blanco/gris cemento con AC al costado izquierdo, x = 31.6..37.8) ---
    casitaPlan(31.6, { sb: 7.4, frontCol: '#e9e8e2', sideCol: '#929189', acLeft: true, tankSide: 1 });
    RC(FN, 32.3, .05, 33.3, -7.4, SWP, '#c2beb4');                                // caminito a la puerta
    B(FN, 29.6, 30.8, -7.8, -8.8, 0, .32, '#d9d8d2');                             // bolsas/pallet en baldío lindero
    retono(34.6, 1.5, 3.3, .92, false);                                           // árbol joven mediano
    retono(38.9, 1.5, 3.2, .90, false);

    // --- CASA 4 (sv5, gran casa moderna beige con techo de chapa, ventanal doble en nicho, porche con banco y cochera doble, x = 39.8..52.2) ---
    {
      const x0 = 39.8, x1 = 52.2, zf = -5.8, zb = -14.8, BEIGE = '#cdb89d', BEIGE2 = '#bfa98d', CH = '#c2c7ca';
      // muro medianero izquierdo beige + pilar de luz
      B(FN, x0 - .22, x0, -1.6, zf, 0, 1.72, BEIGE2);
      CL(FN, x0 - .24, -1.6, x0 + .02, zf);
      pilarLuz(x0 - .18, -1.35);
      // muro medianero derecho de cemento gris (separa de Casa 5)
      B(FN, x1 + .05, x1 + .25, -1.6, zf - 1.2, 0, 1.65, '#9d9a92');
      CL(FN, x1 + .03, -1.6, x1 + .27, zf - 1.2);
      // cuerpo principal con nicho izquierdo, porche central y cochera derecha remetida (altura realista 3.70 m)
      B(FN, x0, x1, zf - 1.1, zb, 0, 3.70, BEIGE);                                // bloque trasero completo
      B(FN, x0, x0 + 1.35, zf, zf - 1.1, 0, 3.70, BEIGE);                         // pilastra izq ventanal
      B(FN, x0 + 3.45, x0 + 5.05, zf, zf - 1.1, 0, 3.70, BEIGE);                  // muro centro-izq
      B(FN, x0 + 7.65, x0 + 8.05, zf, zf - 1.2, 0, 3.70, BEIGE);                  // columna entre porche y cochera
      B(FN, x1 - .55, x1, zf, zf - 1.2, 0, 3.70, BEIGE);                          // pilastra derecha cochera
      B(FN, x0, x1, zf, zf - 1.2, 3.20, 3.70, BEIGE);                             // dintel continuo al frente
      // fondo pintado claro en nicho y porche
      B(FN, x0 + 1.35, x0 + 3.45, zf - 1.04, zf - 1.12, 0, 3.20, '#f1f0ec');
      B(FN, x0 + 5.05, x0 + 7.65, zf - 1.04, zf - 1.12, 0, 3.20, '#f1f0ec');
      B(FN, x0 + 8.05, x1 - .55, zf - 1.12, zf - 1.20, 0, 3.20, '#e8e7e2');
      // doble ventanal alto con rejas blancas y macetitas en el nicho izquierdo
      ventPlan(x0 + 1.92, .25, .96, 2.48, zf - 1.04, true);
      ventPlan(x0 + 2.92, .25, .96, 2.48, zf - 1.04, true);
      for (let k = 0; k < 5; k++) {
        const mx = x0 + 1.55 + k * .42;
        B(FN, mx - .08, mx + .08, zf - .84, zf - 1.02, 0, .16, '#b85a3a');
        B(FN, mx - .07, mx + .07, zf - .86, zf - 1.00, .16, .28, '#41702d');
      }
      // porche central: ventana con reja + banco de madera + puerta blanca moderna
      ventPlan(x0 + 5.75, 1.05, 1.05, 1.55, zf - 1.04, true);
      B(FN, x0 + 5.30, x0 + 6.22, zf - .42, zf - .88, .40, .48, '#8a5c36');       // asiento banco
      B(FN, x0 + 5.30, x0 + 6.22, zf - .82, zf - .88, .48, .86, '#7a4f2d');       // respaldo banco
      for (const bx2 of [x0 + 5.36, x0 + 6.16]) B(FN, bx2 - .04, bx2 + .04, zf - .46, zf - .84, 0, .42, '#5a3a20');
      B(FN, x0 + 6.55, x0 + 7.42, zf - .98, zf - 1.06, .02, 2.40, '#f5f5f2');     // puerta principal blanca
      for (let k = 0; k < 4; k++) B(FN, x0 + 6.72, x0 + 7.26, zf - .96, zf - .985, 1.32 + k * .24, 1.42 + k * .24, '#3a4652');
      // portón blanco ancho de cochera (4 paños horizontales + vidrios arriba)
      B(FN, x0 + 8.35, x1 - .85, zf - 1.06, zf - 1.14, .02, 2.65, '#f6f6f3');
      for (const yy of [.68, 1.34, 1.98]) B(FN, x0 + 8.35, x1 - .85, zf - 1.04, zf - 1.065, yy, yy + .025, '#d2d4d6');
      for (let k = 0; k < 4; k++) B(FN, x0 + 8.55 + k * .72, x0 + 9.15 + k * .72, zf - 1.03, zf - 1.06, 2.20, 2.42, '#4a5662');
      // techo de chapa acanalada a dos aguas suave con cenefa blanca y tímpanos laterales grises (sv5/sv6)
      roofX(FN, x0, x1, zf, zb, 3.70, 10, CH, '#9b9a92', .30, .22);
      B(FN, x0 - .24, x1 + .24, zf + .32, zf + .22, 3.60, 3.75, '#f2f1ec');       // cenefa blanca
      // torre blanca elevada de tanque + termotanque solar + sombrerete metálico
      for (const ox of [-.75, .75]) for (const oz of [-.55, .55])
        B(FN, x0 + 4.4 + ox - .12, x0 + 4.4 + ox + .12, zb + 3.2 + oz + .12, zb + 3.2 + oz - .12, 4.15, 5.55, '#efeee9');
      B(FN, x0 + 3.55, x0 + 5.25, zb + 3.85, zb + 2.55, 5.50, 6.70, '#f4f3ef');   // caja blanca del tanque
      B(FN, x0 + 5.55, x0 + 6.75, zb + 3.6, zb + 2.4, 4.50, 5.20, '#415870');     // colector termotanque solar
      PO(FN, x0 + 8.1, zf - 3.0, .09, 5.15, '#b8bec2', Y0);                       // chimenea + sombrerete
      // dos huellas paralelas de cemento hacia la cochera + pisada de porche
      RC(FN, x0 + 8.3, .05, x0 + 9.1, zf, SWP, '#c2beb4');
      RC(FN, x0 + 10.6, .05, x0 + 11.4, zf, SWP, '#c2beb4');
      RC(FN, x0 + 5.1, zf + .8, x0 + 11.4, zf - 1.1, SWP, '#c2beb4');
      CL(FN, x0, zf, x1, zb, BEIGE);
      retono(41.2, 1.4, 2.3, .55, true);
      retono(48.0, 1.4, 2.4, .58, true);
      pole(FN, 52.6, 1.8);                                                        // poste blanco de hormigón (sv4/sv5)
      // cesto negro metálico lleno de bolsas sobre el cordón (sv4/sv5)
      { const cx = 53.6, cz = 1.3;
        for (const ox of [-.34, .34]) for (const oz of [-.24, .24]) PO(FN, cx + ox, cz + oz, .025, .86, '#22252a', Y0);
        B(FN, cx - .38, cx + .38, cz + .26, cz - .26, .42, .88, '#262a2f');
        B(FN, cx - .28, cx - .02, cz + .20, cz - .18, .48, .76, '#b83c32');
        B(FN, cx + .04, cx + .28, cz + .20, cz - .18, .48, .76, '#2d5aa8');
        CL(FN, cx - .4, cz + .3, cx + .4, cz - .3); }
    }

    // --- CASA 5 (c5_a/c5_b/c5_c: casa moderna topo/oliva con pared blanca integrada, garaje extendido contra la vereda, tapial de ladrillos en todo el perímetro y pileta adentro del patio) ---
    {
      const OLIV = '#7d705a', PIED = '#9b9488';
      // TAPIAL DE LADRILLO VISTO CON COLUMNAS DE HORMIGÓN EN TODO EL PERÍMETRO DEL PATIO (x = 53.1..65.4, z = -0.1..-28.5)
      // 1) Lateral izquierdo (x = 53.1, de la reja hasta el fondo)
      TB(FN, 53.0, 53.22, -.1, -28.5, 0, 2.05, TEX.brick, 1, .5);
      for (let pz = -.2; pz >= -28.55; pz -= 3.55) B(FN, 52.96, 53.26, pz + .15, pz - .15, 0, 2.14, '#c5c3bc');
      CL(FN, 52.95, -.1, 53.26, -28.5);
      // 2) Lateral derecho unido al costado del garaje y al murito blanco de Casa 6 (x = 65.4, de la línea municipal al fondo — c5_c)
      TB(FN, 65.3, 65.52, -.1, -28.5, 0, 2.05, TEX.brick, 1, .5);
      for (let pz = -7.2; pz >= -28.55; pz -= 3.55) B(FN, 65.26, 65.56, pz + .15, pz - .15, 0, 2.14, '#c5c3bc');
      B(FN, 65.22, 65.62, .12, -.28, 0, 1.95, '#f2f1ec');                         // pilar blanco de unión entre garaje Casa 5 y murito Casa 6
      CL(FN, 65.25, -.1, 65.56, -28.5);
      // 3) Tapial de fondo cerrando el patio (z = -28.5, x = 53.1..65.4)
      TB(FN, 53.1, 65.4, -28.4, -28.62, 0, 2.05, TEX.brick, 1, .5);
      for (let px = 56.2; px <= 62.5; px += 3.1) B(FN, px - .15, px + .15, -28.36, -28.66, 0, 2.14, '#c5c3bc');
      CL(FN, 53.1, -28.36, 65.4, -28.66);

      // cuerpo principal de la casa (x = 56.2..60.8, w = 4.6 m, zf = -6.8) con continuación izquierda blanca de la misma casa (x = 54.2..56.2)
      muroTrap(56.2, 60.8, -6.8, -14.8, 4.08, 3.45, OLIV);
      B(FN, 56.16, 60.84, -6.74, -6.84, 0, .95, PIED);                            // zócalo de piedra laja
      techo1Agua(56.2, 60.8, -6.8, -14.8, 4.08, 3.45, '#9ea4a8');
      puertaPlan(57.25, -6.78);
      ventPlan(59.35, 1.18, 1.28, 1.24, -6.78, true);
      ac(FN, 58.85, 2.82, -6.76);                                                 // aire acondicionado sobre ventana
      // continuidad izquierda blanca de la misma casa (mismo techo bajo, unida sin corte)
      B(FN, 54.2, 56.22, -7.8, -14.8, 0, 3.35, '#ecebe7');
      B(FN, 54.12, 56.26, -7.72, -14.88, 3.35, 3.46, '#aeb4b8');
      CL(FN, 54.2, -6.8, 60.8, -14.8, OLIV);
      // GARAJE EXTENDIDO CONTRA LA VEREDA (x = 60.9..65.3, w = 4.4 m, de z = -0.25 hasta z = -11.4 pegado a la casa y al tapial derecho!)
      B(FN, 60.9, 65.3, -.25, -11.4, 0, 3.45, OLIV);
      B(FN, 60.86, 65.34, -.19, -.29, 0, .95, PIED);                              // zócalo de piedra al frente
      B(FN, 60.84, 60.94, -.21, -7.22, 0, .95, PIED);                             // zócalo de piedra en lateral izq
      B(FN, 60.82, 65.38, -.17, -11.48, 3.45, 3.56, '#9aa0a4');                   // techo plano chapa
      // portón blanco seccional contra la vereda con 6 vidrios arriba + farolito
      B(FN, 61.70, 64.60, -.17, -.27, .02, 2.58, '#f6f6f3');
      for (let k = 0; k < 6; k++) B(FN, 61.85 + k * .44, 62.20 + k * .44, -.15, -.18, 2.14, 2.38, '#3a4652');
      B(FN, 63.05, 63.25, -.13, -.21, 2.84, 3.04, '#f2f2ee');                     // aplique arriba del portón
      // puerta-ventana vidriada en la pared lateral izquierda del garaje mirando al patio (c5_a/c5_b)
      B(FN, 60.84, 60.92, -1.6, -3.0, .04, 2.42, '#efeee9');
      B(FN, 60.82, 60.87, -1.68, -2.92, .10, 2.34, '#364652');
      CL(FN, 60.9, -.25, 65.3, -11.4, OLIV);
      // dos tanques negros sobre los techos
      tank(FN, 58.6, -12.8, 4.10, .44, '#24272b');
      tank(FN, 63.2, -9.2, 3.78, .44, '#24272b');
      // reja negra alta al frente (x = 53.2..60.9) alineada con el frente del garaje + pilar blanco + caminito
      for (let rx = 53.2; rx <= 60.9; rx += .14) {
        if (rx > 56.8 && rx < 57.8) continue;
        B(FN, rx - .012, rx + .012, -.14, -.17, 0, 1.72, '#1d2024');
      }
      for (const yy of [.12, 1.66]) B(FN, 53.2, 60.9, -.13, -.18, yy, yy + .04, '#1d2024');
      CL(FN, 53.2, -.08, 60.9, -.22);
      pilarLuz(56.6, -.16);
      RC(FN, 56.8, .05, 57.8, -6.8, SWP, '#c2beb4');
      // PILETA PROLIJA ADENTRO DEL PATIO DE CASA 5 (solárium crema, borde blanco, agua celeste y escalerita)
      {
        const px0 = 55.6, px1 = 62.6, pz0 = -17.4, pz1 = -24.6;
        B(FN, px0 - 1.1, px1 + 1.1, pz0 + 1.0, pz1 - 1.0, 0, .07, '#dfd9cc');     // solárium travertino crema
        B(FN, px0 - .32, px1 + .32, pz0 + .32, pz1 - .32, .06, .13, '#f2f0ea');   // borde perimetral blanco
        B(FN, px0, px1, pz0, pz1, .08, .15, '#2da4dc');                           // agua celeste brillante
        for (const ox of [-.24, .24]) PO(FN, px0 + 1.2 + ox, pz0 - .05, .025, .75, '#cfd4d8', Y0 + .12);
        addFloor(...FN.W(px0 - 1.1, pz0 + 1.0), ...FN.W(px1 + 1.1, pz1 - 1.0), Y0 + .13);
      }
      retono(55.4, -3.2, 3.1, .85, false);                                        // arbolito joven dentro del patio
      retono(56.4, 1.5, 2.4, .58, true);
      retono(61.5, 1.5, 3.2, .88, false);
    }

    // --- CASA 6 (sv1 y sv2, esquina Jujuy y Av. 25 de Mayo: casita marrón/blanca, cochera abierta, murito blanco unido al pilar de Casa 5 con pórtico, x = 65.5..82.0) ---
    {
      casitaPlan(68.2, { sb: 7.4, w: 6.4, d: 8.8, frontCol: '#7b6653', sideCol: '#f2f1ec', roofCol: '#9ea4a8', tankSide: 1 });
      // detalle bicolor real del frente (franja superior derecha gris revoque sin pintar, sv1/sv2)
      B(FN, 71.2, 74.62, -7.36, -7.42, 1.60, 3.32, '#a8a39a');
      // cochera metálica techada a la derecha (sin auto cuadrado)
      for (const ox of [74.7, 78.2]) for (const oz of [-8.0, -13.2]) PO(FN, ox, oz, .055, 2.82, '#383b40', Y0);
      B(FN, 74.6, 78.4, -7.8, -13.4, 2.80, 2.90, '#6e7378');
      // murito bajo blanco unido al pilar blanco de Casa 5 (x = 65.5) + pórtico blanco peatonal + abertura vehicular (termina en x = 79.5 unido al tapial de 25 de Mayo)
      B(FN, 65.5, 69.8, .08, -.12, 0, .68, '#f1f0ec'); CL(FN, 65.5, .12, 69.8, -.16);
      B(FN, 71.3, 74.8, .08, -.12, 0, .68, '#f1f0ec'); CL(FN, 71.3, .12, 74.8, -.16);
      B(FN, 77.6, 79.6, .08, -.12, 0, .68, '#f1f0ec'); CL(FN, 77.6, .12, 79.6, -.16);
      // pórtico de hormigón blanco (sv1/sv2)
      B(FN, 69.8, 70.12, .12, -.16, 0, 2.48, '#f2f1ec');
      B(FN, 71.02, 71.34, .12, -.16, 0, 2.48, '#f2f1ec');
      B(FN, 69.76, 71.38, .14, -.18, 2.36, 2.62, '#f2f1ec');
      CL(FN, 69.8, .14, 70.14, -.18); CL(FN, 71.0, .14, 71.36, -.18);
      pilarLuz(71.55, -.04);
      RC(FN, 70.1, .05, 71.0, -7.4, SWP, '#c2beb4');                              // caminito al pórtico
      // pila de ladrillos huecos en la esquina del patio (sv2)
      B(FN, 79.8, 81.0, -2.6, -3.7, 0, .95, '#b65a3a');
      // árbol verde frondoso único en el jardín izquierdo de la esquina (sv1/sv2)
      TREE(FN, 68.4, -2.6, 1.15, ['#315e28', '#3c6c30', '#487a38'], '#4d3f30');
      retono(67.1, 1.5, 3.3, .88, false);
      retono(72.0, 1.4, 2.0, .48, true);
      pole(FN, 81.4, 1.9);                                                        // poste blanco esquina 25 de Mayo (sv1)
    }

    // fondos: pileta de Casa 4, galponcito y alambrados internos entre lotes (sin atravesar el patio de Casa 5)
    B(FN, 41.2, 46.8, -19.5, -25.8, 0, .08, '#dfd9cc'); addFloor(...FN.W(41.2, -19.5), ...FN.W(46.8, -25.8), Y0 + .12);
    B(FN, 41.6, 46.4, -19.9, -25.4, .06, .14, '#2da4dc');
    house(FN, { x0: 39.8, w: 3.6, sb: 26.2, d: 2.9, h: 2.3, wall: '#efeeea', roof: 'flat', rc: '#dcdcd8' });
    // alambrados interiores de patios con pared de tejido romboidal diagonal (sin superponer con el tapial de ladrillo de Casa 5 ni Casa 6)
    for (const x of [14.5, 29.8, 39.5]) wireMesh(FN, x, -16, x, -30.1, 1.45, '#7a7e82', false, Y0);
    wireMesh(FN, 14.5, -30.1, 53.0, -30.1, 1.45, '#7a7e82', false, Y0);

    // ---- Dr. Brunet (de 25 de Mayo x=0 a Buenos Aires x=82) — reconstrucción detallada (fs1..fs5), sin pavimento en esquina ----
    FS.g.position.y = .11;
    swGrass(FS, -3.4, 85.4, [[44.8, 47.4, 'auto'], [52.4, 53.5], [78.2, 79.4]]);
    RC(FS, 0, .05, 82, -28, SWG, PASTO2);
    RC(FW, 78.0, 0, 81.6, 3.3, SWG, PASTO2);                                     // tapa el pavimento de la esquina Dr. Brunet × 25 de Mayo
    RC(FE, 0, 0, 3.6, 3.3, SWG, PASTO2);                                          // tapa el pavimento de la esquina Dr. Brunet × Buenos Aires
    for (let k = 0; k < 12; k++) GRASS(FS, rr(2, 31), rr(-1, -26), rr(.7, 1.0));
    for (const [x, z] of [[21, -2.5], [29, -2.2]]) BUSH(FS, x, z, rr(.85, 1.15));
    // obra: platea de hormigón con malla naranja y arena (fs1)
    B(FS, 33.4, 42.8, -5, -14, 0, .28, '#c2bfb6'); addFloor(...FS.W(33.4, -5), ...FS.W(42.8, -14), .39);
    for (const [xa, za, xb, zb] of [[32.6, -4.2, 43.4, -4.2], [43.4, -4.2, 43.4, -14.8], [32.6, -14.8, 43.4, -14.8], [32.6, -4.2, 32.6, -14.8]]) {
      const L = Math.hypot(xb - xa, zb - za), n = Math.round(L / 2.4);
      TR(FS, (xa + xb) / 2, .16, (za + zb) / 2, za === zb ? L : .03, 1.0, za === zb ? .03 : L, '#ff6a1f');
      for (let k = 0; k <= n; k++) PO(FS, xa + (xb - xa) * k / n, za + (zb - za) * k / n, .07, 1.15, '#6e6a62', .11);
    }
    CL(FS, 32.6, -4.1, 43.4, -14.9);
    { const m = new THREE.Mesh(new THREE.ConeGeometry(1.3, .85, 10), ctx.lam({ color: '#c9b48a' })); m.position.set(38.2, .7, -10); FS.g.add(m); }
    B(FS, 42.2, 43.4, -4.6, -5.6, 0, .35, '#ecebe6');                             // bolsas blancas junto a la obra (fs1)
    // medianera gris-ladrillo separando la obra de la casa blanca (x = 43.8, fs1)
    TB(FS, 43.7, 43.92, -1.6, -18.5, 0, 2.05, TEX.brick, 1, .5);
    CL(FS, 43.65, -1.6, 43.95, -18.5);
    // poste rayado rojo y blanco + postes de luz junto a la entrada (fs1/fs2)
    { for (let k = 0; k < 5; k++) PO(FS, 43.9, 1.6, .065, .28, k % 2 ? '#e64228' : '#f4f4f0', .11 + k * .28); }

    // casa blanca con zócalo de piedra laja, portón corredizo de madera, patio embaldosado, reja negra y 4 arbolitos redondos (x = 44.0..58.2, fs1/fs2/fs3)
    {
      // pilar blanco grueso + maceta + portón de madera entreabierto + entrada de cemento + perrito blanco (fs2)
      B(FS, 44.0, 44.85, .14, -.55, 0, 2.05, '#f2f1ec');
      B(FS, 43.94, 44.91, .20, -.61, 2.02, 2.12, '#e2e0d8');
      CL(FS, 43.95, .18, 44.90, -.60);
      B(FS, 44.2, 44.62, .52, .16, 0, .48, '#a6a8a5');                            // maceta gris junto al pilar
      B(FS, 44.9, 46.7, .06, -.04, 0, 1.85, '#7a5232');                           // hoja izquierda cerrada del portón de madera
      for (let x = 45.02; x < 46.65; x += .18) B(FS, x - .03, x + .03, .09, .05, .06, 1.80, '#5e3c22');
      B(FS, 47.3, 47.42, -.02, -.95, 0, 1.85, '#7a5232');                         // hoja derecha abierta hacia adentro
      RC(FS, 44.8, .05, 47.4, -13.5, SWP, '#c2beb4');
      dog(FS, 46.2, .6, -PI / 2, '#eee8dc');                                      // perrito blanco sentado en la entrada (fs2)
      // cuerpo principal blanco (h = 3.55 m) con zócalo de piedra laja (TEX.stone) y cenefa gris arriba
      B(FS, 47.5, 58.0, -5.2, -13.8, 0, 3.55, '#f2f1ec');
      TB(FS, 47.45, 58.05, -5.14, -5.22, 0, 1.18, TEX.stone, 1.2, .7);            // zócalo de piedra laja (fs2/fs3)
      B(FS, 47.42, 58.08, -5.10, -13.88, 3.35, 3.62, '#7d8286');                  // cenefa gris superior
      B(FS, 47.46, 58.04, -5.16, -13.84, 3.55, 3.66, '#cfd1ce');                  // losa/techo plano
      CL(FS, 47.5, -5.2, 58.0, -13.8, '#f2f1ec');
      // aberturas frontales (puerta lateral izq con reja, ventana central, puerta blanca repartida + farol, ventana derecha)
      door(FS, 48.35, .85, 2.25, -5.16, '#e8e7e2', '#d0cfca');
      win(FS, 51.3, 1.18, 1.65, 1.32, -5.16, '#2b3640', '#f6f5f1', '#262626');
      door(FS, 53.0, .95, 2.25, -5.16, '#f4f4f0', '#dcdbd6');
      win(FS, 55.7, 1.18, 1.85, 1.32, -5.16, '#2b3640', '#f6f5f1', '#262626');
      tank(FS, 49.4, -11.4, 3.75, .45, '#3a3d40');
      // patio embaldosado al frente + reja negra alta + 4 arbolitos redondos con tronco blanco abajo (fs2/fs3)
      RC(FS, 47.5, .05, 58.0, -5.2, SWP, '#c2beb4');
      for (let rx = 47.5; rx <= 58.0; rx += .15) {
        if (rx > 52.4 && rx < 53.5) continue;
        B(FS, rx - .012, rx + .012, -.08, -.11, 0, 1.72, '#1f2226');
      }
      for (const yy of [.12, 1.66]) B(FS, 47.5, 58.0, -.07, -.12, yy, yy + .04, '#1f2226');
      CL(FS, 47.5, -.05, 58.0, -.16);
      for (const ax of [49.4, 52.5, 55.6, 58.0]) {
        const [X, Z] = FS.W(ax, 1.8);
        trunks.add(X, .11, Z, .11, 1.15, .11, 0, '#ecebe6');                      // base pintada de cal blanca (fs2)
        trunks.add(X, 1.25, Z, .10, .95, .10, 0, '#5d4a37');
        crowns.add(X, 2.85, Z, 1.05, 1.0, 1.05, rr(0, 6), pk(['#4d7d33', '#5a8a3a', '#42702b']));
        addCol(X - .14, Z - .14, X + .14, Z + .14, 2.8);
      }
      { const [X, Z] = FS.W(43.4, 2.6), [X2, Z2] = FS.W(43.4, 3.6); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.5, '#c96e5c'); }
    }

    // cerco alto de ligustro y, detrás, casa blanca con fondo oscuro y anexo gris (fs3/fs4)
    hedge(FS, 58.4, 72.4, -.15, -1.15, 2.25, '#335f27');
    house(FS, { x0: 60, w: 7.5, sb: 3.2, d: 10, h: 3.3, wall: '#efeeea', roof: 'flat', rc: '#dcdbd6', parapet: .22 });
    house(FS, { x0: 60.1, w: 7.2, sb: 13.25, d: 5.4, h: 3.0, wall: '#e9e8e3', roof: 'flat', rc: '#2b2f3a' });
    house(FS, { x0: 55, w: 4.9, sb: 13.3, d: 6.6, h: 2.9, wall: '#b4b8b8', roof: 'flat', rc: '#9fa3a3' });

    // HE: casa antigua blanca de la esquina Dr. Brunet y Buenos Aires (fs4/fs5: molduras y zócalo gris-oliva #6e7262, porche remetido, murito con barandas)
    {
      const x0 = 72.6, x1 = 81.4, zf = -2.6, zb = -15.2, h = 3.75, GR = '#6e7262', WH = '#f2f1ec';
      B(FS, x0, x1, zf, zb, 0, h, WH);
      B(FS, x0 - .04, x1 + .04, zf + .04, zb - .04, 0, .74, GR);                  // zócalo gris-oliva (fs4/fs5)
      B(FS, x0 - .06, x1 + .06, zf + .06, zb - .06, h - .28, h, GR);              // faja superior gris-oliva
      roofFlat(FS, x0, x1, zf, zb, h, '#cfcfc9', .06, .28, WH);
      // pilastras gris-oliva enmarcando el frente (fs4)
      for (const px of [x0 + .22, 76.4, x1 - .22]) B(FS, px - .20, px + .20, zf + .10, zf - .01, .72, h - .26, GR);
      // ventana izquierda con marco gris-oliva + reja negra; puerta de madera derecha
      B(FS, 73.65, 75.35, zf + .06, zf - .02, 1.05, 2.55, GR);
      win(FS, 74.5, 1.15, 1.35, 1.28, zf + .03, '#2b3640', '#f4f3ef', '#222');
      B(FS, 78.15, 79.45, zf + .06, zf - .02, .02, 2.55, GR);
      door(FS, 78.8, 1.05, 2.40, zf + .04, '#5a3a28', GR);
      chimney(FS, 76.2, -9.0, h + .2, 1.1, '#ecebe6');
      // costado sobre Buenos Aires (fs5): ventana con reja, puerta doble blanca con vidrios laterales y portón blanco
      const fx = -(-398 - (-480 + x1)) + .04;
      win(FE, 2.6, 1.15, 1.35, 1.35, fx, '#2b3640', GR, '#222');
      B(FE, 5.2, 8.2, fx + .05, fx - .04, .02, 2.45, '#f5f4f0');                  // doble puerta blanca con paños vidriados
      for (const sx of [6.05, 7.35]) B(FE, sx - .09, sx + .09, fx + .07, fx + .02, .22, 2.28, '#4a565e');
      garage(FE, 12.2, 2.8, 2.35, fx, '#f4f3ef');
      CL(FS, x0, zf, x1, zb, '#d2cec4');
      // murito bajo gris-oliva con 2 barandas negras horizontales y puertita peatonal (fs4/fs5)
      B(FS, 72.4, 78.2, .06, -.16, 0, .70, GR);
      B(FS, 79.4, 81.6, .06, -.16, 0, .70, GR);
      for (const px of [72.5, 75.2, 78.1, 79.5, 81.5]) B(FS, px - .16, px + .16, .10, -.20, 0, 1.02, GR);
      for (const yy of [.82, .98]) {
        B(FS, 72.5, 78.1, -.02, -.06, yy, yy + .03, '#222528');
        B(FS, 79.5, 81.5, -.02, -.06, yy, yy + .03, '#222528');
      }
      for (let gx = 78.3; gx < 79.35; gx += .14) B(FS, gx - .015, gx + .015, -.02, -.06, .05, .96, '#222528');
      CL(FS, 72.4, .10, 78.2, -.20); CL(FS, 79.4, .10, 81.6, -.20);
      RC(FS, 72.5, .05, 81.5, -2.6, SWP, '#b8b2a6');
      ac(FS, 80.6, 2.35, zf);
    }
    for (const x of [63, 68.5, 74.2]) pruned(FS, x, 2.0, 1.0);
    pole(FS, 10, 3.0); pole(FS, 42.6, 2.2); pole(FS, 80.8, 2.4);

    // ---- Buenos Aires (de Dr. Brunet x=0 a Jujuy x=81.5) — nivelado a y = 0.11 y detallado según fe1/fe2 ----
    FE.g.position.y = .11;
    const fx = -(-398 - (-480 + 81.4));
    swGrass(FE, 0, 81.5, [[5.4, 7.4], [10.2, 13, 'auto'], [16, 19, 'auto'], [25.9, 26.9], [38.3, 39.4], [54.1, 55.1]]);
    RC(FE, 0, .05, 81.5, -28, SWG, PASTO2);
    RC(FE, 2.5, .05, 14.6, fx + .02, SWP, '#b8b2a6');
    // muro de ladrillo con portón blanco de chapa y techito atrás (sv_ba769)
    TB(FE, 15.0, 21.0, .1, -.12, 0, 2.52, TEX.brickOld, 1, .5);
    TB(FE, 17.6, 20.8, .12, .06, .02, 2.24, TEX.chapa, .8, 3, '#ecebe7');
    roofShed(FE, 15.1, 20.9, -.12, -3.2, 2.48, 2.72, '#8b9094', .1);
    CL(FE, 15, .15, 21, -.15);
    // casa de la bandera (sv_ba769): frente oscuro sobre línea municipal (portón marrón oscuro + reja entrada + ventana con bandera argentina) y casa crema detrás con tanque
    {
      const DK = '#3e332e', CR = '#dcd6c8';
      // cuerpo delantero bajo (garaje + galería de entrada) casi sobre línea municipal
      B(FE, 21.0, 28.8, -.35, -4.4, 0, 2.68, DK);
      B(FE, 20.95, 28.85, -.30, -4.45, 2.68, 2.80, '#78746c');                         // cenefa/techo plano gris
      // portón doble marrón oscuro (izquierda)
      B(FE, 21.25, 24.05, -.29, -.37, .02, 2.38, '#362722');
      B(FE, 22.62, 22.68, -.27, -.31, .02, 2.38, '#1e1613');
      // entrada central con reja negra vertical
      B(FE, 24.25, 25.95, -.31, -.37, .02, 2.38, '#231d1a');
      for (let gx = 24.35; gx < 25.92; gx += .18) B(FE, gx - .015, gx + .015, -.28, -.32, .02, 2.38, '#1a1b1d');
      // paño derecho con bandera argentina detrás de rejas verticales
      B(FE, 26.15, 28.55, -.31, -.37, .02, 2.38, '#25211e');
      for (const [y0, y1, c] of [[1.05, 1.42, '#6fa8dc'], [1.42, 1.79, '#f4f4f2'], [1.79, 2.16, '#6fa8dc']]) {
        B(FE, 26.45, 28.25, -.30, -.33, y0, y1, c);
      }
      B(FE, 27.25, 27.45, -.29, -.31, 1.52, 1.69, '#e0b22c');                           // sol de la bandera
      for (let gx = 26.25; gx < 28.52; gx += .22) B(FE, gx - .015, gx + .015, -.27, -.30, .02, 2.38, '#1d1f22');
      // cuerpo principal crema más alto atrás, con ventanita alta y tanque negro sobre base de ladrillo
      B(FE, 21.2, 28.8, -4.4, -12.6, 0, 3.55, CR);
      roofFlat(FE, 21.2, 28.8, -4.4, -12.6, 3.55, '#b8b3a8', .08, .22, CR);
      win(FE, 25.2, 2.85, .95, .48, -4.38, '#2b3640', '#eae9e4');
      B(FE, 23.1, 24.1, -6.3, -7.3, 3.55, 4.15, '#7d6856');
      tank(FE, 23.6, -6.8, 4.15, .44, '#24272b');
      CL(FE, 21.0, -.35, 28.8, -12.6, CR);
      // playón de cemento al frente + dos huellas hacia el cordón
      RC(FE, 21.2, .05, 28.5, -.35, SWP, '#c8c3b8');
      RC(FE, 23.8, 2.9, 24.45, .05, SWP, '#c2beb4');
      RC(FE, 25.55, 2.9, 26.2, .05, SWP, '#c2beb4');
    }
    B(FE, 29.8, 30.8, -.1, -.7, .7, 1.1, '#3a3d40'); PO(FE, 30.3, -.4, .07, .7, '#3a3d40', .11);

    // helpers locales para techos a un agua en FE
    const muroTrapFE = (x0, x1, z0, z1, hL, hR, col) => {
      const sh = new THREE.Shape();
      sh.moveTo(x0, 0); sh.lineTo(x1, 0); sh.lineTo(x1, hR - .01); sh.lineTo(x0, hL - .01); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.abs(z0 - z1), bevelEnabled: false });
      geo.translate(0, 0, Math.min(z0, z1));
      const m = new THREE.Mesh(geo, ctx.lam({ color: col }));
      m.castShadow = m.receiveShadow = true; FE.g.add(m);
    };
    const techo1AguaFE = (x0, x1, zf, zb, hL, hR, col = '#b8bec2') => {
      const sh = new THREE.Shape();
      sh.moveTo(x0 - .22, hL); sh.lineTo(x1 + .22, hR);
      sh.lineTo(x1 + .22, hR + .12); sh.lineTo(x0 - .22, hL + .12); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: (zf - zb) + .44, bevelEnabled: false });
      geo.translate(0, 0, zb - .22);
      const m = new THREE.Mesh(geo, ctx.lam({ color: col }));
      m.castShadow = m.receiveShadow = true; FE.g.add(m);
    };

    // --- CASA TERRACOTA/DURAZNO con doble techo a un agua, ventanal de 3 hojas y garaje blanco + cactus (x = 32.5..46.2, fe1/fe2) ---
    {
      const TER = '#b88d68', WH = '#f4f4f0', CH = '#b5bbc0';
      // ala izquierda (x = 32.5..37.2, techo bajando a izquierda) con gran puerta-balcón blanca de 3 hojas
      muroTrapFE(32.5, 37.2, -6.8, -15.2, 3.10, 3.62, TER);
      techo1AguaFE(32.5, 37.2, -6.8, -15.2, 3.10, 3.62, CH);
      B(FE, 33.25, 36.45, -6.74, -6.82, .02, 2.38, WH);                           // marco puerta-balcón 3 hojas
      for (const bx2 of [33.75, 34.85, 35.95]) {
        B(FE, bx2 - .44, bx2 + .44, -6.72, -6.76, 1.05, 2.26, '#c8d4dc');         // paños vidriados claros
        B(FE, bx2 - .44, bx2 + .44, -6.72, -6.76, .08, .96, '#eaeae5');           // tablero inferior blanco
      }
      // cuerpo central más alto (x = 37.2..42.4, techo bajando a derecha) con puerta blanca y ventana con reja
      muroTrapFE(37.2, 42.4, -6.5, -15.2, 4.05, 3.45, TER);
      techo1AguaFE(37.2, 42.4, -6.5, -15.2, 4.05, 3.45, CH);
      door(FE, 38.05, .92, 2.25, -6.48, WH, '#e6e5e0');
      win(FE, 40.35, 1.25, 1.45, 1.15, -6.48, '#2f3c46', WH, '#e8e8e4');
      tank(FE, 38.8, -12.6, 4.05, .44, '#24272b');
      // garaje terracota adosado a la derecha (x = 42.4..46.2) con portón blanco de 8 vidrios y cactus en maceta
      B(FE, 42.4, 46.2, -6.5, -14.6, 0, 3.12, TER);
      B(FE, 42.36, 46.24, -6.46, -14.64, 3.12, 3.22, CH);
      B(FE, 42.90, 45.55, -6.44, -6.52, .02, 2.38, WH);                           // portón blanco doble
      B(FE, 44.20, 44.26, -6.42, -6.46, .02, 2.38, '#d4d5d2');
      for (let k = 0; k < 6; k++) B(FE, 43.02 + k * .41, 43.34 + k * .41, -6.42, -6.45, 1.94, 2.22, '#3a4652');
      // maceta con cactus junto al portón (fe2)
      B(FE, 45.65, 46.05, -6.05, -6.45, 0, .42, '#8d7a66');
      B(FE, 45.80, 45.92, -6.18, -6.30, .42, 1.18, '#3d6e32');
      B(FE, 45.66, 45.80, -6.20, -6.28, .68, .96, '#3d6e32');
      CL(FE, 32.5, -6.5, 46.2, -15.2, TER);
      // pilar de luz color terracota + caminito de cemento (fe1)
      B(FE, 37.9, 38.26, -2.02, -2.38, 0, 1.82, TER);
      B(FE, 37.97, 38.19, -1.99, -2.03, 1.08, 1.42, '#5a5e63');
      PO(FE, 38.08, -2.26, .032, 4.6, '#d8dad9', .11);
      CL(FE, 37.88, -2.0, 38.28, -2.4);
      RC(FE, 38.3, .05, 39.4, -6.5, SWP, '#c2beb4');
    }

    // --- PORTÓN DE CHAPA BLANCA ACANALADA + CASITA GRIS DEL PLAN con AC, bici y cesto negro (x = 46.2..56.0, fe1/fe2) ---
    {
      // portón/cerco de chapa blanca acanalada (x = 46.2..50.4, z = -6.6)
      TB(FE, 46.2, 50.4, -6.52, -6.68, 0, 2.28, TEX.chapa, .8, 3, '#ecebe7');
      CL(FE, 46.2, -6.48, 50.4, -6.72);
      // casita gris sin pintar con techo a un agua subiendo a la derecha (x = 50.4..55.8)
      muroTrapFE(50.4, 55.8, -6.6, -15.0, 3.35, 4.05, '#9d9b93');
      techo1AguaFE(50.4, 55.8, -6.6, -15.0, 3.35, 4.05, '#b6bcc0');
      win(FE, 52.35, 1.18, 1.45, 1.18, -6.58, '#2b3640', '#efeee9', '#d8d8d4');
      ac(FE, 51.85, 2.68, -6.56);                                                 // aire acondicionado sobre ventana (fe2)
      door(FE, 54.65, .92, 2.25, -6.58, '#f4f4f0', '#deddd8');
      CL(FE, 50.4, -6.6, 55.8, -15.0, '#9d9b93');
      // tanque negro sobre torre atrás (fe2)
      for (const ox of [-.35, .35]) for (const oz of [-.35, .35]) PO(FE, 49.0 + ox, -14.2 + oz, .03, 4.8, '#5a5e63', .11);
      tank(FE, 49.0, -14.2, 4.8, .44, '#24272b');
      // bici apoyada al costado derecho + caminito + pilar blanco + cesto metálico negro con bolsa (fe2)
      bike(FE, 56.2, -6.2, -.2);
      RC(FE, 54.1, .05, 55.1, -6.6, SWP, '#c2beb4');
      B(FE, 55.4, 55.76, -2.6, -2.96, 0, 1.82, '#edece7');
      B(FE, 55.47, 55.69, -2.57, -2.61, 1.08, 1.42, '#5a5e63');
      PO(FE, 55.58, -2.84, .032, 4.6, '#d8dad9', .11);
      CL(FE, 55.38, -2.58, 55.78, -2.98);
      // cesto negro metálico con bolsa negra (fe2)
      { const cx = 56.8, cz = 1.05;
        PO(FE, cx, cz, .045, .85, '#22252a', .11);
        B(FE, cx - .36, cx + .36, cz + .26, cz - .26, .62, 1.05, '#25282d');
        B(FE, cx - .24, cx + .24, cz + .18, cz - .18, .66, .98, '#181a1e');
        CL(FE, cx - .38, cz + .28, cx + .38, cz - .28); }
    }

    // terreno abierto con pasto hasta Jujuy y árboles verdes en vereda de Buenos Aires
    for (let k = 0; k < 8; k++) GRASS(FE, rr(58, 76), rr(-2, -26), rr(.7, 1.0));
    for (const x of [3, 9, 14.6, 21]) pruned(FE, x, 2.0, 1.0);
    for (const x of [30.5, 44.5, 53.6, 65.0, 74.0]) TREE(FE, x, 1.7, rr(.92, 1.12), LEAFY, '#5e5144');
    pole(FE, 28.0, 2.2); pole(FE, 58.6, 2.2);
    { const [X, Z] = FE.W(20.6, 2.9), [X2, Z2] = FE.W(20.6, 3.9); ctx.addStreetLamp(X, Z, Math.atan2(Z2 - Z, X2 - X), 7.5, '#c96e5c'); }

    // ---- interior de la manzana: casa grande con pileta larga, pérgola, piletas del lado de Buenos Aires, cercos
    house(FS, { x0: 34.4, w: 8.6, sb: 16.6, d: 10.2, h: 2.9, wall: '#efeeea', roof: 'z', rc: '#e4e4e0', deg: 10 });
    win(FS, 36.4, .95, 1.2, 1.1, -16.6); door(FS, 38.7, .9, 2.05, -16.6, '#6a563f'); win(FS, 41, .95, 1.2, 1.1, -16.6);
    B(FS, 31.4, 33.9, -16.6, -26.6, -.05, .12, '#d9d6cf'); addFloor(...FS.W(31.4, -16.6), ...FS.W(33.9, -26.6), .12);
    B(FS, 31.7, 33.6, -16.9, -26.3, .1, .14, '#1d3442');
    // tapial: sigue el muro de bloque de 25 de Mayo y cierra el lote de la casa
    wallX(FS, 14.05, 46.4, -15.6, 2.0, '#bfbcb4', .22);
    wallZ(FS, 30.8, -15.71, -28.19, 2.0, '#bfbcb4', .22); wallZ(FS, 46.4, -15.71, -28.19, 2.0, '#bfbcb4', .22);
    wallX(FS, 30.69, 46.51, -28.3, 2.0, '#bfbcb4', .22);
    { for (const [x, z] of [[40.2, -34.6], [47.5, -34.6], [40.2, -36.3], [47.5, -36.3]]) PO(FN, x, z, .14, 2.4, '#3a3530'); for (let k = 0; k < 9; k++) TR(FN, 40.4 + k * .88, 2.42, -35.45, .1, .1, 2.1, '#3a3530'); }   // pérgola oscura
    B(FE, 33.4, 36.8, -21.8, -26.2, -.05, .12, '#d9d6cf'); addFloor(...FE.W(33.4, -21.8), ...FE.W(36.8, -26.2), .12);
    B(FE, 33.8, 36.4, -22.2, -25.8, .1, .13, '#a9adab');                            // pileta vacía
    B(FE, 20.7, 26.0, -17.3, -21.05, -.05, .12, '#e9e7e1'); addFloor(...FE.W(20.7, -17.3), ...FE.W(26.0, -21.05), .12);
    B(FE, 21, 25.7, -17.6, -20.75, .1, .14, '#3fa8d8');
    galpon(FE, { x0: 25.6, x1: 28, zf: -22, zb: -27.4, h: 2.3, wall: '#a3aaae', rc: '#8b5b3d', deg: 6, axis: 'z' });
    wireMesh(FS, 5, -39.5, 70, -39.5, 1.45, '#7a7e82', false, .11);
    wireMesh(FS, 16, -28.2, 30.6, -28.2, 1.45, '#7a7e82', false, .11); wireMesh(FS, 46.6, -28.2, 55, -28.2, 1.45, '#7a7e82', false, .11);
    wireMesh(FS, 43.75, -51.2, 43.75, -28.4, 1.45, '#7a7e82', false, .11);
    wireMesh(FS, 70, -48.5, 70, -32, 1.45, '#7a7e82', false, .11);
    for (const [x, z] of [[20, -44], [24, -34], [46, -44], [50, -34], [60, -44], [63, -29], [14, -46], [66, -36]]) TREE(FS, x, z, rr(1.1, 1.5), pk([LEAFY, BARE]));
  }

  // marca para el chequeo de profundidades
  for (const g of mine) g.traverse(o => { if (o.isMesh) o.userData.mz25 = true; });
}
