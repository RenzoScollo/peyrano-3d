// Comedor Comunitario Peyrano, junto al paso a nivel de la RP 10-S (lado SO de las vías), según el dibujo del usuario,
// el satélite y Street View: lote con alambrado sobre zócalo bajo, comedor rosado de techo de chapa con aberturas verdes,
// camino de entrada desde la ruta, faroles naranjas, banco y cesto verde, muchos árboles, y del lado de la vía, afuera
// del lote, los "galpones misteriosos": uno grande de ladrillo al que se puede entrar y dos chicos de chapa.
export function buildComedorFerroviario(ctx) {
  const { THREE, group, bx, boxIn, cylIn, poleIn, colLocal, flat, addTree, addBush, plazaRects, mapLabels, lam } = ctx;

  // ejes de la manzana: u = a lo largo de la vía (hacia el paso a nivel), v = perpendicular (hacia el Bv. Ferrocarril)
  const RY = Math.atan2(-0.310, 0.951), U = [0.951, 0.310], V = [-0.310, 0.951];
  const C0 = [-108, 191.8];
  const W = (lx, lz) => [C0[0] + lx * U[0] + lz * V[0], C0[1] + lx * U[1] + lz * V[1]];
  const g = group(C0[0], C0[1], RY);
  const quad = (x0, z0, x1, z1, y, col) => flat.quad(W(x0, z0), W(x1, z0), W(x1, z1), W(x0, z1), y, col);
  const X0 = -16, X1 = 15.5, Z0 = -15, Z1 = 15;           // lote (local)
  const GATE = [-3, 0];                                  // portón sobre el lado de la ruta (x = X1), entre z −3 y 0

  // --- piso: pasto del predio, camino de cemento hasta la puerta del comedor
  quad(X0, Z0, X1, Z1, .052, '#6f9a45');
  quad(-2.6, -1.9, X1 + 3.2, -1.1, .07, '#bdb8ae');                      // camino de entrada (dibujo: celeste)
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
  for (const [lx, lz] of [[X1 + 2.6, -2.6], [X1 + 2.6, 1.6], [7, -2.6], [-1, -2.6], [X1 + 2.4, 9], [X1 + 2.4, -10], [0, Z1 + 2.5], [-10, Z1 + 2.5]]) farol(lx, lz);
  bx(g, 9.5, 0, .6, 1.8, .42, .45, '#b9b4aa'); for (const x of [8.8, 10.2]) bx(g, x, 0, .6, .25, .4, .4, '#a9a49a');   // banco
  cylIn(g, X1 + 1.6, .55, .4, .28, .7, '#4e8a3a'); bx(g, X1 + 1.6, 0, .4, .06, .25, .06, '#4e8a3a');   // cesto verde

  // --- árboles (dibujo: verde) adentro del lote, alrededor y sobre la ruta
  const arbol = (lx, lz, s = 1, cols) => { const [x, z] = W(lx, lz); addTree(x, z, s, false, cols); };
  for (const [lx, lz, s] of [[-14, -12, 1.2], [-13.5, -4, 1.1], [-14, 12, 1.2], [-6, 12.5, 1.0], [3, 12.8, 1.1], [12.5, 11, 1.2], [13, -12.5, 1.3], [5, -12.5, 1.1], [-5, -12.8, 1.0], [12.5, 4, .9], [9, -6, .8]]) arbol(lx, lz, s);
  for (const [lx, lz, s] of [[-22, -14, 1.2], [-20.5, 7.5, 1.4], [-19, 16, 1.2], [-9, 18.5, 1.3], [2, 19, 1.2], [11, 19.5, 1.4], [18, 13, 1.1], [18, 5, 1.0], [-2, -19, 1.2], [9, -18, 1.1]]) arbol(lx, lz, s, ['#5e8a3a', '#4b7a30', '#6b8f3d', '#3f6b2a']);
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

  // grande: ladrillo viejo con techo de chapa oxidada; portón corredizo a medio abrir hacia el comedor
  {
    const GL = 7.6, GD = 6.6, GH = 4.6, T = .25;
    const gg = group(-125.1, 176.9, RY);
    const LAD = '#9a5038', LAD2 = '#7f3f2c';
    const pared = (x, z, sx, sz, h = GH, y0 = 0) => { bx(gg, x, y0, z, sx, h, sz, LAD); colLocal(gg, x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, null); };
    // paredes: la del lado de la vía (−z) tiene el portón de 2,7 m; las otras tres son ciegas
    pared(-GL / 2 + T / 2, 0, T, GD); pared(GL / 2 - T / 2, 0, T, GD);
    pared(0, GD / 2 - T / 2, GL, T);
    const P0 = .5, P1 = 3.2;                                                     // hueco del portón (x local)
    pared((-GL / 2 + P0) / 2, -GD / 2 + T / 2, P0 + GL / 2, T);
    pared((P1 + GL / 2) / 2, -GD / 2 + T / 2, GL / 2 - P1, T);
    bx(gg, (P0 + P1) / 2, 2.9, -GD / 2 + T / 2, P1 - P0, GH - 2.9, T, LAD);       // dintel
    for (const [x, z, sx, sz] of [[-GL / 2 - .02, 0, .06, GD + .04], [GL / 2 + .02, 0, .06, GD + .04], [0, GD / 2 + .02, GL + .04, .06], [(-GL / 2 + P0) / 2, -GD / 2 - .02, P0 + GL / 2, .06], [(P1 + GL / 2) / 2, -GD / 2 - .02, GL / 2 - P1, .06]]) bx(gg, x, 0, z, sx, .5, sz, LAD2);   // zócalo más oscuro (solo por fuera)
    bx(gg, 0, GH, 0, GL + .1, .12, GD + .1, '#6e3a2a');                          // cornisa
    // portón de chapa corrido a medio abrir, colgado afuera
    bx(gg, P0 - 1.0, 0, -GD / 2 - .12, 2.3, 2.85, .06, '#6a6f73'); bx(gg, 0, 2.85, -GD / 2 - .14, GL, .08, .08, '#3a3d40');
    // techo de chapa oxidada a dos aguas (se esconde cuando entrás, para ver adentro)
    const roof = new THREE.Group(); gg.add(roof);
    const noMerge = () => roof.traverse(o => { o.userData.noMerge = true; });   // el techo no se fusiona: se esconde al entrar
    { const hw = GL / 2 + .35, hd = GD / 2 + .4, y0 = GH + .12, y1 = GH + 1.25, m = new THREE.Mesh(new THREE.BufferGeometry(), lam({ color: 0x8a6550, side: THREE.DoubleSide }));
      m.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-hw, y0, -hd, hw, y0, -hd, hw, y1, 0, -hw, y0, -hd, hw, y1, 0, -hw, y1, 0, -hw, y0, hd, -hw, y1, 0, hw, y1, 0, -hw, y0, hd, hw, y1, 0, hw, y0, hd], 3));
      m.geometry.computeVertexNormals(); m.castShadow = true; roof.add(m);
      for (const s of [-1, 1]){ const tg = new THREE.BufferGeometry(), x = s * (GL / 2 - .01); tg.setAttribute('position', new THREE.Float32BufferAttribute([x, GH + .11, -GD / 2 + .02, x, GH + .11, GD / 2 - .02, x, GH + 1.2, 0], 3)); tg.computeVertexNormals(); roof.add(new THREE.Mesh(tg, lam({ color: LAD, side: THREE.DoubleSide }))); }
      bx(roof, 0, GH + .02, 0, GL - .4, .06, GD - .4, '#3a3634'); noMerge(); }   // cielorraso oscuro
    // ventanas altas tapiadas con chapa y una rota que deja pasar luz
    for (const z of [-GD / 2 - .02, GD / 2 + .02]) for (const x of [-2, 1.4]) bx(gg, x, 3.1, z, 1.2, .9, .04, '#5d6266');
    { const shaft = new THREE.Mesh(new THREE.BoxGeometry(.9, 3.6, .7), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: .12, depthWrite: false }));
      shaft.position.set(-2.3, 1.9, 1.6); shaft.rotation.x = -.35; gg.add(shaft);
      bx(gg, -2, 3.1, GD / 2 + .02, .6, .5, .05, '#22262a'); }
    // adentro: piso de cemento manchado, una zorra vieja sobre dos rieles cortados, tambores, cajones, mesa con un farol,
    // un tablero con papeles clavados, una escalera a un entrepiso de madera y un candado en una puerta del fondo
    bx(gg, 0, .01, 0, GL - .5, .03, GD - .5, '#5c5852');
    for (const [x, z, s] of [[-1.5, -1.2, 1.6], [1.2, 1.5, 1.1], [.3, -2, .8]]) bx(gg, x, .045, z, s, .005, s * .7, '#3f3c38');
    for (const z of [-.45, .45]) bx(gg, 0, .05, z, 5.2, .1, .08, '#6b625a');
    for (let x = -2.4; x <= 2.4; x += .6) bx(gg, x, .02, 0, .2, .05, 1.4, '#4a3a2a');
    bx(gg, -.6, .2, 0, 1.6, .25, 1.2, '#4b4440'); bx(gg, -.6, .45, 0, 1.4, .06, 1.0, '#6a5038');       // zorra
    for (const x of [-1.2, 0]) for (const z of [-.55, .55]) cylIn(gg, x, .2, z, .2, .08, '#2b2b2b', Math.PI / 2);
    poleIn(gg, [-.6, .5, 0], [-.6, 1.3, 0], .03, '#3a3a3a'); poleIn(gg, [-.95, 1.3, 0], [-.25, 1.3, 0], .03, '#3a3a3a');
    for (const [x, z, c] of [[3.05, -.35, '#3e5a7a'], [3.05, .3, '#7a3e2e'], [2.55, 0, '#4f5a3a']]) cylIn(gg, x, .45, z, .28, .9, c);   // tambores
    for (const [x, z, y, s] of [[-3.0, 2.4, 0, .9], [-2.1, 2.5, 0, .8], [-2.7, 2.4, .9, .7]]) bx(gg, x, y, z, s, s * .9, s, '#8a6a42');   // cajones
    bx(gg, 2.3, 0, 2.3, 1.6, .78, .8, '#6a4a2e'); bx(gg, 2.3, .78, 2.3, 1.7, .05, .9, '#5a3e26');       // mesa
    { const lm = lam({ color: 0xffc46a, emissive: 0xff9a2a, emissiveIntensity: 1.6 }); const lp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .26, 8), lm); lp.position.set(2.6, .96, 2.3); gg.add(lp); (ctx.warmBulbMats = ctx.warmBulbMats || []).push(lm); }   // farol a kerosene
    bx(gg, 1.9, .83, 2.2, .4, .02, .3, '#e8e0c8'); bx(gg, 2.0, .84, 2.45, .3, .02, .22, '#d8d0b8');   // papeles
    bx(gg, -GL / 2 + T + .03, 1.2, -1.4, .04, 1.1, 1.6, '#6a5a44');             // tablero
    for (const [z, y] of [[-1.9, 1.9], [-1.3, 1.6], [-.9, 2.0], [-1.6, 1.35]]) bx(gg, -GL / 2 + T + .06, y, z, .02, .26, .2, '#ece4cc');
    { const tz = [-1.9, -1.3, -.9, -1.6], ty = [1.9, 1.6, 2.0, 1.35];                  // hilo rojo entre los papeles
      for (let k = 0; k < 3; k++) poleIn(gg, [-GL / 2 + T + .08, ty[k] + .1, tz[k]], [-GL / 2 + T + .08, ty[k + 1] + .1, tz[k + 1]], .006, '#b3261e'); }
    bx(gg, -1.6, 2.6, -2.2, 3.4, .12, 1.5, '#6e5236');                          // entrepiso
    for (const x of [-3.2, -0]) bx(gg, x, 0, -1.55, .12, 2.6, .12, '#5a4028');
    for (let k = 0; k < 8; k++) bx(gg, -3.0 + k * .02, .3 + k * .3, -.4 - k * .12, .7, .05, .25, '#6e5236');   // escalera al entrepiso
    bx(gg, -.8, 0, GD / 2 - T - .02, 1.0, 2.1, .05, '#4a4f53'); bx(gg, -.5, 1.0, GD / 2 - T - .06, .1, .14, .05, '#c9b26a');   // puerta del fondo con candado
    colLocal(gg, 2.2, -.7, 3.5, .65, null); colLocal(gg, -3.5, 1.9, -1.6, 3.0, null); colLocal(gg, 1.45, 1.85, 3.15, 2.75, null);
    // interior: al entrar, la cámara se acerca y el techo se esconde (lo maneja game.js con ctx.interiors)
    const inv = new THREE.Matrix4();
    (ctx.interiors = ctx.interiors || []).push({
      cam: 3.4,
      test(x, z){ gg.updateMatrixWorld(); inv.copy(gg.matrixWorld).invert(); const p = new THREE.Vector3(x, 0, z).applyMatrix4(inv); return Math.abs(p.x) < GL / 2 - .1 && Math.abs(p.z) < GD / 2 - .1; },
      setInside(v){ roof.visible = !v; },
    });
    mapLabels.push([-125.1, 176.9, 'Galpón']);
  }
}
