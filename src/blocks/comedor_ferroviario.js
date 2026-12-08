// Comedor Comunitario Peyrano, junto al paso a nivel de la RP 10-S (lado SO de las vías), según el dibujo del usuario,
// el satélite y Street View: lote con alambrado sobre zócalo bajo, comedor rosado de techo de chapa con aberturas verdes,
// camino de entrada desde la ruta, faroles naranjas, banco y cesto verde, muchos árboles, y del lado de la vía, afuera
// del lote, los "galpones misteriosos": uno grande de ladrillo al que se puede entrar y dos chicos de chapa.
export function buildComedorFerroviario(ctx) {
  const { THREE, group, bx, boxIn, cylIn, poleIn, colLocal, flat, addTree, addBush, addPalm, poles, plazaRects, mapLabels, lam } = ctx;

  // ejes de la manzana: u = a lo largo de la vía (hacia el paso a nivel), v = perpendicular (hacia el Bv. Ferrocarril)
  const RY = Math.atan2(-0.310, 0.951), U = [0.951, 0.310], V = [-0.310, 0.951];
  const C0 = [-108, 191.8];
  const W = (lx, lz) => [C0[0] + lx * U[0] + lz * V[0], C0[1] + lx * U[1] + lz * V[1]];
  const g = group(C0[0], C0[1], RY);
  const quad = (x0, z0, x1, z1, y, col) => flat.quad(W(x0, z0), W(x1, z0), W(x1, z1), W(x0, z1), y, col);
  const X0 = -16, X1 = 8.5, Z0 = -15, Z1 = 15;            // lote (local): entre el alambrado y la calle del paso a nivel queda la vereda
  const GATE = [-3, 0];                                  // portón sobre el lado de la ruta (x = X1), entre z −3 y 0

  // --- piso: pasto del predio, camino de cemento hasta la puerta del comedor
  quad(X0, Z0, X1, Z1, .052, '#6f9a45');
  quad(-2.6, -2.1, 12.4, -.9, .07, '#bdb8ae');                           // camino de entrada (dibujo: celeste) hasta la vereda
  // vereda de la calle del paso a nivel (borde de la calzada en x ≈ 16,2) y del Bv. Ferrocarril (borde en z ≈ 26,2):
  // pasto, vereda de cemento, cordón; los faroles y árboles van en el pasto, nunca en la calle (Street View)
  quad(X1 + .1, -18, 16.15, 22, .054, '#78a24c'); quad(12.4, -18, 13.8, 22, .075, '#c9c4b8');
  bx(g, 16.12, 0, 2, .2, .16, 40, '#b8b4aa');
  quad(-26, Z1 + .1, X1 + .1, 26.1, .054, '#78a24c'); quad(X1 + .1, 22, 12.4, 26.1, .054, '#78a24c'); quad(-26, 21.2, 12.4, 22.4, .075, '#c9c4b8');
  bx(g, -6.8, 0, 26.12, 38.4, .16, .2, '#b8b4aa');
  quad(-3.4, -1.9, -2.2, .6, .072, '#bdb8ae');                           // remate frente a la puerta

  // --- alambrado de alrededor sobre zócalo bajo de ladrillo, con postes de cemento (dibujo: azul)
  const ZOC = '#9c5a46', POST = '#c9c4b8';
  const tramo = (ax, az, bx2, bz2) => {
    const len = Math.hypot(bx2 - ax, bz2 - az); if (len < .3) return;
    const along = Math.abs(bx2 - ax) > Math.abs(bz2 - az), cx = (ax + bx2) / 2, cz = (az + bz2) / 2;
    bx(g, cx, 0, cz, along ? len : .2, .4, along ? .2 : len, ZOC);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.35), new THREE.MeshLambertMaterial({ color: 0x8d8f8c, transparent: true, opacity: .33, side: THREE.DoubleSide, depthWrite: false }));
    mesh.position.set(cx, 1.08, cz); if (!along) mesh.rotation.y = Math.PI / 2; g.add(mesh);
    bx(g, cx, 1.75, cz, along ? len : .03, .03, along ? .03 : len, '#7d807d');
    for (let k = 0; k <= Math.round(len / 2.5); k++){ const t = k / Math.max(1, Math.round(len / 2.5)); bx(g, ax + (bx2 - ax) * t, 0, az + (bz2 - az) * t, .14, 1.85, .14, POST); }
    colLocal(g, Math.min(ax, bx2) - .12, Math.min(az, bz2) - .12, Math.max(ax, bx2) + .12, Math.max(az, bz2) + .12, null);
  };
  tramo(X0, Z0, X1, Z0); tramo(X0, Z1, X1, Z1); tramo(X0, Z0, X0, Z1);
  tramo(X1, Z0, X1, GATE[0]); tramo(X1, GATE[1], X1, Z1);
  // portón de caños pintados de verde, abierto hacia adentro
  for (const z of GATE) bx(g, X1, 0, z, .22, 2.0, .22, POST);
  { const pg = new THREE.Group(); pg.position.set(X1, 0, GATE[0]); pg.rotation.y = -1.1; g.add(pg);
    for (const y of [.15, 1.75]) bx(pg, 0, y, 1.5, .05, .05, 2.9, '#2e5a3a'); for (const z of [.05, 2.95]) bx(pg, 0, .15, z, .05, 1.65, .05, '#2e5a3a');
    for (let z = .3; z < 2.9; z += .25) bx(pg, 0, .15, z, .02, 1.6, .02, '#2e5a3a'); }

  // --- el comedor: casa larga de techo de tejas a dos aguas; del lado de la vía y del paso a nivel es blanca con aberturas azules,
  //     del lado del parque (Bv. Ferrocarril) es rosada con aberturas verdes (es la misma casa vista desde los dos lados)
  const CC = [-6.5, 4.4], CL = 15, CD = 7, CH = 3.3;
  const PINK = '#e3968b', PINK2 = '#c7786d', VERDE = '#2f4a3a', BLANCO = '#eeebe4', AZUL = '#2f5f8a';
  {
    const c = group(...W(CC[0], CC[1]), RY);
    bx(c, 0, 0, 0, CL, CH, CD, PINK);
    bx(c, 0, 0, 0, CL + .06, .6, CD + .06, PINK2);                              // zócalo
    bx(c, 0, CH, 0, CL + .1, .14, CD + .1, '#d9d3c7');                          // cornisa
    const roof = new THREE.Mesh(new THREE.BufferGeometry(), lam({ color: 0xb5532f, side: THREE.DoubleSide }));   // tejas
    { const hw = CL / 2 + .45, hd = CD / 2 + .5, y0 = CH + .15, y1 = CH + 1.45;
      const v = [-hw, y0, -hd, hw, y0, -hd, hw, y1, 0, -hw, y0, -hd, hw, y1, 0, -hw, y1, 0,  -hw, y0, hd, -hw, y1, 0, hw, y1, 0, -hw, y0, hd, hw, y1, 0, hw, y0, hd];
      roof.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); roof.geometry.computeVertexNormals(); }
    roof.castShadow = roof.receiveShadow = true; c.add(roof);
    for (const s of [-1, 1]){                                                    // tímpanos rosados
      const tg = new THREE.BufferGeometry(); const hw = s * (CL / 2 + .01), y0 = CH + .14, y1 = CH + 1.38, hd = CD / 2 - .02;
      tg.setAttribute('position', new THREE.Float32BufferAttribute([hw, y0, -hd, hw, y0, hd, hw, y1, 0], 3)); tg.computeVertexNormals();
      c.add(new THREE.Mesh(tg, lam({ color: s > 0 ? BLANCO : PINK, side: THREE.DoubleSide })));
    }
    const ventana = (x, zf, sgn) => {
      bx(c, x, .95, zf + sgn * .03, 1.3, 1.45, .05, sgn < 0 ? AZUL : VERDE);   // marco
      bx(c, x, 1.05, zf + sgn * .06, 1.05, 1.25, .03, '#22303a');               // vidrio
      bx(c, x, .9, zf + sgn * .1, 1.45, .08, .16, '#d9d3c7');                   // alféizar
      for (let k = -2; k <= 2; k++) bx(c, x + k * .2, 1.0, zf + sgn * .13, .03, 1.35, .03, '#1d1e20');   // reja
    };
    for (const sgn of [-1, 1]){ const zf = sgn * CD / 2; for (const x of [-5.3, -2.6, 2.6, 5.3]) ventana(x, zf, sgn); }
    bx(c, 0, 0, -CD / 2 - .03, 1.15, 2.25, .06, AZUL); bx(c, 0, 0, -CD / 2 - .06, .95, 2.1, .03, '#3b6f9c');   // puerta azul (lado del camino)
    bx(c, 0, .6, -CD / 2 - .01, CL, CH - .6, .02, BLANCO);                     // revoque blanco del lado de la vía
    bx(c, CL / 2 + .01, .6, 0, .02, CH - .6, CD, BLANCO);                      // y del lado del paso a nivel
    bx(c, 0, 0, -CD / 2 - .5, 1.9, .15, .9, '#bdb8ae');                          // escalón
    bx(c, 0, 2.45, -CD / 2 - .9, 2.2, .06, 1.8, '#b5532f');                     // alerito de tejas sobre la puerta
    for (const x of [-.95, .95]) bx(c, x, 0, -CD / 2 - 1.7, .08, 2.45, .08, '#5a5d60');
    { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshLambertMaterial({ map: (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#2f4a3a'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COMEDOR COMUNITARIO', 256, 50); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
      sg.position.set(0, 2.85, -CD / 2 - .04); sg.rotation.y = Math.PI; c.add(sg); }
    bx(c, 4.5, CH + .6, 1.5, .6, 1.4, .6, PINK2);                               // chimenea
    colLocal(c, -CL / 2, -CD / 2, CL / 2, CD / 2, '#e3968b');
  }

  // --- faroles naranjas (como en Street View), banco de cemento y cesto verde junto al camino
  const farol = (lx, lz) => { bx(g, lx, 0, lz, .12, 3.6, .12, '#e0602a'); bx(g, lx, 3.55, lz + .25, .1, .08, .55, '#e0602a'); bx(g, lx, 3.35, lz + .5, .3, .2, .3, '#2b2b2b');
    const [x, z] = W(lx, lz); ctx.addCol(x - .12, z - .12, x + .12, z + .12); };
  for (const [lx, lz] of [[15.2, -14], [15.2, -4.5], [15.2, 6], [15.2, 16], [4, -2.6], [-1, -2.6], [-14, 25], [-4, 25], [6, 25]]) farol(lx, lz);
  bx(g, 10.6, 0, 4.5, .45, .42, 1.8, '#b9b4aa'); for (const z of [3.8, 5.2]) bx(g, 10.6, 0, z, .4, .4, .25, '#a9a49a');   // banco en la vereda
  cylIn(g, 11.6, .55, -3.0, .28, .7, '#4e8a3a'); bx(g, 11.6, 0, -3.0, .06, .25, .06, '#4e8a3a');   // cesto verde

  // --- árboles (dibujo: verde) adentro del lote, alrededor y sobre la ruta
  const arbol = (lx, lz, s = 1, cols) => { const [x, z] = W(lx, lz); addTree(x, z, s, false, cols); };
  for (const [lx, lz, s] of [[-14, -12, 1.2], [-13.5, -4, 1.1], [-14, 12, 1.2], [-6, 12.5, 1.0], [3, 12.8, 1.1], [6.5, 11, 1.2], [6.5, -12.5, 1.3], [1, -12.5, 1.1], [-5, -12.8, 1.0], [6, 4, .9], [5, -7, .8]]) arbol(lx, lz, s);
  for (const [lx, lz, s] of [[-30.3, -8.9, 1.2], [-20.5, 7.5, 1.4], [-19, 16, 1.2], [-9, 18.5, 1.3], [2, 19, 1.2], [11, 19.5, 1.4], [10.6, -11, 1.1], [14.9, -8, 1.0], [10.6, 9, 1.2], [14.9, 11, 1.1], [14.9, 1, .9], [-2, -19, 1.2], [6, -18, 1.1]]) arbol(lx, lz, s, ['#5e8a3a', '#4b7a30', '#6b8f3d', '#3f6b2a']);
  for (const [lx, lz] of [[-12, -1], [-1.5, -5], [8, 8.5], [-11, 8]]){ const [x, z] = W(lx, lz); addBush(x, z, 1.1); }
  // ligustro contra el alambrado del lado de la vía y del paso a nivel (se ve desde el paso a nivel)
  for (let lx = X0 + 1.2; lx < X1 - .8; lx += 1.5){ if (lx > 3.5 && lx < 6.5) continue; const [x, z] = W(lx, Z0 + .8); addBush(x, z, 1.15); }
  for (let lz = Z0 + 2; lz < GATE[0] - .6; lz += 1.5){ const [x, z] = W(X1 - .8, lz); addBush(x, z, 1.1); }
  plazaRects.push([Math.min(...[W(X0 - 6, Z0 - 6), W(X1 + 4, Z0 - 6), W(X0 - 6, Z1 + 6), W(X1 + 4, Z1 + 6)].map(p => p[0])), Math.min(...[W(X0 - 6, Z0 - 6), W(X1 + 4, Z0 - 6), W(X0 - 6, Z1 + 6), W(X1 + 4, Z1 + 6)].map(p => p[1])),
    Math.max(...[W(X0 - 6, Z0 - 6), W(X1 + 4, Z0 - 6), W(X0 - 6, Z1 + 6), W(X1 + 4, Z1 + 6)].map(p => p[0])), Math.max(...[W(X0 - 6, Z0 - 6), W(X1 + 4, Z0 - 6), W(X0 - 6, Z1 + 6), W(X1 + 4, Z1 + 6)].map(p => p[1]))]);
  mapLabels.push([...W(CC[0], CC[1]), 'Comedor Comunitario']);

  // =========================================================================================
  // Galpones "misteriosos" junto a la vía (afuera del lote). Al grande se puede entrar.
  // =========================================================================================
  // chicos: chapa gris, cerrados
  const galponChico = (wx, wz, L, D, H, col) => {
    const sg = group(wx, wz, RY);
    bx(sg, 0, 0, 0, L, H, D, col); bx(sg, 0, H, 0, L + .4, .08, D + .5, '#7d8388');
    for (let x = -L / 2 + .2; x < L / 2; x += .25) bx(sg, x, .1, D / 2 + .01, .03, H - .2, .02, '#8c9398');   // acanalado
    bx(sg, L * .2, 0, D / 2 + .03, 1.0, 2.0, .04, '#5a6066');
    colLocal(sg, -L / 2, -D / 2, L / 2, D / 2, '#9aa1a6');
  };
  galponChico(-126.6, 188.4, 3.6, 2.9, 2.6, '#a3aaaf');
  galponChico(-125.4, 184.9, 3.2, 3.0, 2.4, '#959ca1');

  // grande: todo de chapa, una caja larga de techo plano con dos portones de chapa del lado de la vía (uno a medio abrir)
  {
    const GD = 6.6, GH = 4.4, T = .12, XW = -7.6, XE = 3.8, GL = XE - XW, XC = (XW + XE) / 2;   // largo 11,4 m
    const gg = group(-125.1, 176.9, RY);
    const CHAPA = '#9ba2a7', CHAPA2 = '#868d92', LAD = CHAPA;
    const pared = (x, z, sx, sz, h = GH, y0 = 0) => { bx(gg, x, y0, z, sx, h, sz, CHAPA); colLocal(gg, x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, null); };
    const acanalado = (x0, x1, z, dir) => { for (let x = x0 + .15; x < x1; x += .3) bx(gg, x, .05, z + dir * .03, .06, GH - .1, .03, CHAPA2); };
    pared(XW + T / 2, 0, T, GD); pared(XE - T / 2, 0, T, GD);
    pared(XC, GD / 2 - T / 2, GL, T);
    const P0 = .5, P1 = 3.2, Q0 = -5.2, Q1 = -2.5;                               // portón abierto (P) y portón cerrado (Q), en x local
    pared((XW + Q0) / 2, -GD / 2 + T / 2, Q0 - XW, T); pared((Q1 + P0) / 2, -GD / 2 + T / 2, P0 - Q1, T); pared((P1 + XE) / 2, -GD / 2 + T / 2, XE - P1, T);
    pared((Q0 + Q1) / 2, -GD / 2 + T / 2, Q1 - Q0, T, GH);                       // detrás del portón cerrado
    bx(gg, (P0 + P1) / 2, 3.0, -GD / 2 + T / 2, P1 - P0, GH - 3.0, T, CHAPA);    // dintel del portón abierto
    // chapa acanalada por fuera (vertical), en los cuatro lados
    acanalado(XW, XE, GD / 2, 1); acanalado(XW, Q0, -GD / 2, -1); acanalado(Q1, P0, -GD / 2, -1); acanalado(P1, XE, -GD / 2, -1);
    for (const x of [XW, XE]) for (let z = -GD / 2 + .15; z < GD / 2; z += .3) bx(gg, x + (x < 0 ? -.03 : .03), .05, z, .03, GH - .1, .06, CHAPA2);
    // portones de chapa: el cerrado (Q) y el corredizo a medio abrir (P), con su riel arriba
    const porton = (cx, w) => { bx(gg, cx, .04, -GD / 2 - .1, w, 2.95, .05, '#7f868b'); for (let x = cx - w / 2 + .15; x < cx + w / 2; x += .3) bx(gg, x, .06, -GD / 2 - .14, .06, 2.9, .03, '#6f767b'); bx(gg, cx + w * .3, 1.2, -GD / 2 - .17, .08, .3, .04, '#3a3d40'); };
    porton((Q0 + Q1) / 2, Q1 - Q0 + .1);
    porton(P0 + .3, 2.8); colLocal(gg, P0 - 1.1, -GD / 2 - .2, P0 + 1.7, -GD / 2 - .05, null);   // medio abierto: queda 1,3 m para pasar
    bx(gg, XC, 3.0, -GD / 2 - .17, GL, .08, .08, '#3a3d40');
    // techo plano de chapa con un poco de caída hacia el fondo (se esconde cuando entrás, para ver adentro)
    const roof = new THREE.Group(); gg.add(roof);
    const noMerge = () => roof.traverse(o => { o.userData.noMerge = true; });   // el techo no se fusiona: se esconde al entrar
    boxIn(roof, XC, GH + .14, 0, GL + .5, .08, GD + .6, '#8c9398', -.03);
    for (let x = XW; x <= XE + .01; x += .35) boxIn(roof, x, GH + .2, 0, .05, .04, GD + .6, '#7b8287', -.03);
    bx(roof, XC, GH - .04, 0, GL - .3, .04, GD - .3, '#3a3634'); noMerge();     // cielorraso oscuro
    // una chapa transparente rota en el techo deja pasar luz
    { const shaft = new THREE.Mesh(new THREE.BoxGeometry(.9, 4.2, .9), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: .1, depthWrite: false }));
      shaft.position.set(-2.3, 2.1, 1.4); gg.add(shaft); }
    // adentro: piso de cemento manchado, una zorra vieja sobre dos rieles cortados, tambores, cajones, mesa con un farol,
    // un tablero con papeles clavados, una escalera a un entrepiso de madera y un candado en una puerta del fondo
    bx(gg, XC, .01, 0, GL - .3, .03, GD - .3, '#5c5852');
    for (const [x, z, s] of [[-1.5, -1.2, 1.6], [1.2, 1.5, 1.1], [.3, -2, .8]]) bx(gg, x, .045, z, s, .005, s * .7, '#3f3c38');
    for (const z of [-.45, .45]) bx(gg, 0, .05, z, 5.2, .1, .08, '#6b625a');
    for (let x = -2.4; x <= 2.4; x += .6) bx(gg, x, .02, 0, .2, .05, 1.4, '#4a3a2a');
    bx(gg, -.6, .2, 0, 1.6, .25, 1.2, '#4b4440'); bx(gg, -.6, .45, 0, 1.4, .06, 1.0, '#6a5038');       // zorra
    for (const x of [-1.2, 0]) for (const z of [-.55, .55]) cylIn(gg, x, .2, z, .2, .08, '#2b2b2b', Math.PI / 2);
    poleIn(gg, [-.6, .5, 0], [-.6, 1.3, 0], .03, '#3a3a3a'); poleIn(gg, [-.95, 1.3, 0], [-.25, 1.3, 0], .03, '#3a3a3a');
    for (const [x, z, c] of [[3.05, -.35, '#3e5a7a'], [3.05, .3, '#7a3e2e'], [2.55, 0, '#4f5a3a']]) cylIn(gg, x, .45, z, .28, .9, c);   // tambores
    for (const [x, z, y, s] of [[-3.0, 2.4, 0, .9], [-2.1, 2.5, 0, .8], [-2.7, 2.4, .9, .7]]) bx(gg, x, y, z, s, s * .9, s, '#8a6a42');   // cajones
    // del lado largo nuevo: algo tapado con una lona (¿un auto viejo?) y una estantería con faroles ferroviarios y frascos
    bx(gg, -5.9, 0, .1, 1.9, 1.1, 4.0, '#4b5a63'); boxIn(gg, -5.9, 1.25, 0, 1.6, .35, 2.2, '#4b5a63'); bx(gg, -5.9, 0, 2.2, 2.1, .25, .3, '#3e4b53');
    colLocal(gg, -6.9, -1.95, -4.9, 2.35, null);
    { const sz = GD / 2 - T - .25; bx(gg, -4.4, 0, sz, 2.4, 2.2, .4, '#5a4632'); for (const y of [.6, 1.2, 1.8]) bx(gg, -4.4, y, sz, 2.4, .04, .42, '#6e5838');
      for (const [x, y, c] of [[-5.2, .64, '#b3261e'], [-4.6, .64, '#2f6f3a'], [-3.9, 1.24, '#c9a227'], [-5.0, 1.84, '#b3261e'], [-3.7, 1.84, '#7a8a8f']]) bx(gg, x, y, sz, .22, .3, .22, c);
      colLocal(gg, -5.6, sz - .25, -3.2, GD / 2 - T, null); }
    bx(gg, 2.3, 0, 2.3, 1.6, .78, .8, '#6a4a2e'); bx(gg, 2.3, .78, 2.3, 1.7, .05, .9, '#5a3e26');       // mesa
    { const lm = lam({ color: 0xffc46a, emissive: 0xff9a2a, emissiveIntensity: 1.6 }); const lp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .26, 8), lm); lp.position.set(2.6, .96, 2.3); gg.add(lp); (ctx.warmBulbMats = ctx.warmBulbMats || []).push(lm); }   // farol a kerosene
    bx(gg, 1.9, .83, 2.2, .4, .02, .3, '#e8e0c8'); bx(gg, 2.0, .84, 2.45, .3, .02, .22, '#d8d0b8');   // papeles
    bx(gg, XW + T + .03, 1.2, -1.4, .04, 1.1, 1.6, '#6a5a44');             // tablero
    for (const [z, y] of [[-1.9, 1.9], [-1.3, 1.6], [-.9, 2.0], [-1.6, 1.35]]) bx(gg, XW + T + .06, y, z, .02, .26, .2, '#ece4cc');
    { const tz = [-1.9, -1.3, -.9, -1.6], ty = [1.9, 1.6, 2.0, 1.35];                  // hilo rojo entre los papeles
      for (let k = 0; k < 3; k++) poleIn(gg, [XW + T + .08, ty[k] + .1, tz[k]], [XW + T + .08, ty[k + 1] + .1, tz[k + 1]], .006, '#b3261e'); }
    bx(gg, -1.6, 2.6, -2.2, 3.4, .12, 1.5, '#6e5236');                          // entrepiso
    for (const x of [-3.2, -0]) bx(gg, x, 0, -1.55, .12, 2.6, .12, '#5a4028');
    for (let k = 0; k < 8; k++) bx(gg, -3.0 + k * .02, .3 + k * .3, -.4 - k * .12, .7, .05, .25, '#6e5236');   // escalera al entrepiso
    bx(gg, -.8, 0, GD / 2 - T - .02, 1.0, 2.1, .05, '#4a4f53'); bx(gg, -.5, 1.0, GD / 2 - T - .06, .1, .14, .05, '#c9b26a');   // puerta del fondo con candado
    colLocal(gg, 2.2, -.7, 3.5, .65, null); colLocal(gg, -3.5, 1.9, -1.6, 3.0, null); colLocal(gg, 1.45, 1.85, 3.15, 2.75, null);
    // interior: al entrar, la cámara se acerca y el techo se esconde (lo maneja game.js con ctx.interiors)
    const inv = new THREE.Matrix4();
    (ctx.interiors = ctx.interiors || []).push({
      cam: 3.4,
      test(x, z){ gg.updateMatrixWorld(); inv.copy(gg.matrixWorld).invert(); const p = new THREE.Vector3(x, 0, z).applyMatrix4(inv); return p.x > XW + .1 && p.x < XE - .1 && Math.abs(p.z) < GD / 2 - .1; },
      setInside(v){ roof.visible = !v; },
    });
    mapLabels.push([-125.1, 176.9, 'Galpón']);
  }

  // =========================================================================================
  // Del otro lado de la vía (NE), entre el paso a nivel, la calle que sigue al norte y el predio de la mesa giratoria
  // (Street View del usuario): zanja y vereda de pasto sobre la calle, faroles naranjas, árboles grandes, palmeras,
  // cartel verde S.A.M.Co / Polideportivo / Guardia Urbana, alambrados con postes de madera y la vieja torre de
  // señales con forma de "4"; más allá ya está el terreno del vivero / huerta.
  // =========================================================================================
  {
    const PX = -81.5, PZ = 177;                                                    // centro del paso a nivel
    const Pc = (a, b) => [PX - a * U[0] + b * -V[0], PZ - a * U[1] + b * -V[1]];  // a: hacia el NO por la vía, b: alejándose de la vía (lado NE)
    const D = [0.304, -0.953], N = [-0.953, -0.304];                              // calle hacia el norte y su lado oeste
    const Pd = (t, w) => [PX + t * D[0] + w * N[0], PZ + t * D[1] + w * N[1]];
    const quadW = (p0, p1, p2, p3, y, col) => flat.quad(p0, p1, p2, p3, y, col);
    // Referencias (marco de la calle: t = metros hacia el norte desde el cruce, w = metros hacia el oeste):
    //  - el desvío viejo sale de la calle en t ≈ 10 y va derecho al oeste hasta w ≈ 24; ahí dobla hacia la mesa giratoria
    //  - mesa giratoria en (t 43,7, w 44,6), radio 9; la quinta/vivero arranca en la esquina (t 47,7, w 11,7)
    //  Nada (alambrado, torre, árboles) se pone arriba de las vías ni de sus terraplenes.
    const PD = (t, w) => Pd(t, w);
    const quadD = (t0, w0, t1, w1, y, col) => flat.quad(PD(t0, w0), PD(t1, w0), PD(t1, w1), PD(t0, w1), y, col);
    // vereda de pasto y zanja sobre la calle, del desvío hasta la quinta
    quadD(13.5, 4.6, 46, 12, .054, '#78a24c');
    quadD(13.5, 6.3, 46, 7.7, .06, '#4f6b33');
    // terreno del predio entre el desvío, la calle, la mesa giratoria y el vivero: pasto alto, más verde y desparejo
    const AREA = [[15, 12.5], [14.5, 21], [19, 40], [28, 33], [38, 29], [44, 15], [44, 12.5]];
    { const pts = AREA.map(([t, w]) => PD(t, w)); for (let i = 1; i < pts.length - 1; i++) flat.tri(pts[0], pts[i], pts[i + 1], .052, '#6f9a45'); }
    const wg = group(0, 0);
    const alambrado = pts => {
      for (let i = 0; i < pts.length - 1; i++){
        const [ax, az] = pts[i], [bx2, bz] = pts[i + 1], len = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(len / 2.8));
        for (let k = 0; k <= n; k++){ const x = ax + (bx2 - ax) * k / n, z = az + (bz - az) * k / n; poles.add(x, 0, z, .12, 1.35, .12, 0, '#7a5f43'); ctx.addCol(x - .08, z - .08, x + .08, z + .08); }
        for (const y of [.45, .85, 1.2]) poleIn(wg, [ax, y, az], [bx2, y, bz], .01, '#8f918e');
      }
    };
    // alambrado: sobre la calle hasta el cerco del vivero, y del lado de las vías siguiendo el desvío (sin cruzarlo);
    // queda abierto donde el ramal entra a la mesa giratoria
    alambrado([PD(46.3, 9.4), PD(13.9, 9.4), PD(13.9, 23.2), PD(20, 44.1), PD(29, 35)]);
    // faroles naranjas sobre la vereda
    for (const t of [17, 33]){ const [x, z] = PD(t, 5.3); const fg = group(x, z, Math.atan2(-N[0], -N[1])); bx(fg, 0, 0, 0, .12, 3.6, .12, '#e0602a'); bx(fg, 0, 3.55, .25, .1, .08, .55, '#e0602a'); bx(fg, 0, 3.35, .5, .3, .2, .3, '#2b2b2b'); ctx.addCol(x - .12, z - .12, x + .12, z + .12); }
    // árboles grandes de la vereda y el relleno del predio (fijo: igual para todos los jugadores)
    for (const [t, w, s] of [[16, 11, 1.3], [24, 10.8, 1.5], [31, 11.2, 1.3], [39, 11, 1.4]]) addTree(...PD(t, w), s, false, ['#6b7a3a', '#7d8a4a', '#5e7a35', '#8a7a4a']);
    {
      let seed = 9173; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const inArea = (t, w) => { let c = false; for (let i = 0, j = AREA.length - 1; i < AREA.length; j = i++){ const [ti, wi] = AREA[i], [tj, wj] = AREA[j]; if ((wi > w) !== (wj > w) && t < (tj - ti) * (w - wi) / (wj - wi) + ti) c = !c; } return c && Math.hypot(t - 43.7, w - 44.6) > 12.5; };
      const spot = margin => { for (let k = 0; k < 40; k++){ const t = 15 + rnd() * 29, w = 12.5 + rnd() * 28; if (inArea(t, w) && inArea(t + margin, w) && inArea(t - margin, w) && inArea(t, w + margin) && inArea(t, w - margin)) return PD(t, w); } return null; };
      for (let k = 0; k < 14; k++){ const p = spot(2.2); if (p) addTree(p[0], p[1], .9 + rnd() * .6, false, ['#5e8a3a', '#4b7a30', '#6b8f3d', '#3f6b2a', '#7a8a4a']); }
      for (let k = 0; k < 3; k++){ const p = spot(2); if (p) addPalm(p[0], p[1], 1 + rnd() * .2); }
      for (let k = 0; k < 26; k++){ const p = spot(1); if (p) addBush(p[0], p[1], .8 + rnd() * .8); }
      for (let k = 0; k < 50; k++){ const p = spot(.5); if (p) ctx.addGrassTuft(p[0], p[1]); }
    }
    // cartel verde con flechas: S.A.M.Co · Polideportivo · Guardia Urbana (mira a la calle)
    { const [x, z] = PD(21, 6.1), sg = group(x, z, Math.atan2(-N[0], -N[1]));
      for (const s of [-.5, .5]) bx(sg, s, 0, 0, .07, 2.3, .07, '#d8dcdf');
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 224; const c = cv.getContext('2d');
      c.fillStyle = '#1e5a4c'; c.fillRect(0, 0, 256, 224); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(4, 4, 248, 216);
      c.fillStyle = '#ffffff'; c.textBaseline = 'middle';
      [['S.A.M.Co.', 40], ['POLIDEPORTIVO', 112], ['GUARDIA URBANA', 184]].forEach(([tx, y]) => { c.font = 'bold 24px Arial'; c.fillText(tx, 14, y); c.beginPath(); c.moveTo(214, y); c.lineTo(240, y - 12); c.lineTo(240, y + 12); c.fill(); });
      for (const y of [76, 148]){ c.fillRect(8, y, 240, 2); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.1), new THREE.MeshLambertMaterial({ map: tx })); pl.position.set(0, 1.75, .05); sg.add(pl);
      bx(sg, 0, 1.2, -.01, 1.28, 1.13, .04, '#2a2e30'); colLocal(sg, -.6, -.1, .6, .1, null); }
    // torre de señales con forma de "4", junto a las vías pero afuera de los terraplenes (7 m al norte del desvío)
    { const [x, z] = PD(17.6, 15.5), tg = group(x, z, Math.atan2(D[0], D[1]));   // local −z = hacia las vías
      const OX = '#5d4a3c';
      const mastil = (mz, h) => {
        for (const [dx, dz] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) bx(tg, dx, 0, mz + dz, .06, h, .06, OX);
        for (let y = .4; y < h; y += .8){ poleIn(tg, [-.22, y, mz - .22], [.22, y + .8, mz - .22], .02, OX); poleIn(tg, [-.22, y, mz + .22], [.22, y + .8, mz + .22], .02, OX);
          poleIn(tg, [-.22, y, mz - .22], [-.22, y + .8, mz + .22], .02, OX); poleIn(tg, [.22, y, mz - .22], [.22, y + .8, mz + .22], .02, OX); }
        bx(tg, 0, h, mz, .55, .08, .55, OX);
      };
      mastil(-1.4, 10.2); mastil(1.4, 9.2); colLocal(tg, -.4, -1.8, .4, 1.8, null);
      // plataforma horizontal hacia la vía (−z local) a 5 m, con baranda, y la diagonal que forma el "4"
      bx(tg, 0, 5.0, -1.6, .9, .1, 4.4, OX); for (const s of [-.42, .42]) bx(tg, s, 5.1, -1.6, .04, .9, 4.4, OX);
      for (let zz = -3.6; zz <= .4; zz += .8) for (const s of [-.42, .42]) bx(tg, s, 5.1, zz, .05, .9, .05, OX);
      poleIn(tg, [0, 2.4, 1.4], [0, 5.0, -3.6], .07, OX);                        // diagonal del "4"
      poleIn(tg, [0, 10.1, -1.4], [0, 5.9, -3.6], .015, '#3a3a3a'); poleIn(tg, [0, 9.1, 1.4], [0, 5.9, -3.6], .015, '#3a3a3a');   // tensores
      poleIn(tg, [0, 10.1, -1.4], [0, 9.1, 1.4], .02, '#3a3a3a');
      bx(tg, .3, 8.3, -1.4, .08, .5, .9, '#c9b26a'); bx(tg, -.3, 7.6, 1.4, .08, .4, .8, '#b3261e');   // restos de los brazos del semáforo
      mapLabels.push([x, z, 'Torre de señales']);
    }
  }
}
