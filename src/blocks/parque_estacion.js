// Parque de la Estación: toda la franja entre Chacabuco (Bv. Ferrocarril lado SO) y las vías, desde el paso a nivel oeste
// hasta el Comedor Comunitario (dibujo del usuario sobre el satélite + Street View de Chacabuco, jun 2026):
// cordón, vereda de pasto con hilera de árboles, sendero de cemento paralelo a la calle, faroles naranjas, la radio con su
// antena al lado de la Estación, casillas de ladrillo con su playa de tierra y bolardos de madera, juegos (hamacas, tobogán,
// torre), mesas, el playón de básquet y fútbol, la canchita de pasto gastado con solo los arcos, montones de árboles del
// lado de la vía, alambrado de palos con montículos de tierra y carteles amarillos. Ninguna cosa va sobre la calle ni la vía.
export function buildParqueEstacion(ctx) {
  const { THREE, group, bx, boxIn, cylIn, poleIn, colLocal, flat, addTree, addBush, addBench, addCol, mapLabels, mapRects,
    railDist, AB, OSM, distToPolyline, R, poles, trims, ledHeads, lampSpots, signIn } = ctx;

  // marco: t = a lo largo de Chacabuco (0 = paso a nivel oeste, crece hacia el comedor), w = desde el eje de la calle hacia las vías
  const S0 = [-488.3, 96.8], U = [0.9482, 0.3181], N = [0.3181, -0.9482];
  const P = (t, w) => [S0[0] + t * U[0] + w * N[0], S0[1] + t * U[1] + w * N[1]];
  const RY = Math.atan2(-U[1], U[0]);                       // grupo: local +x = t, local +z = −w
  const g = group(S0[0], S0[1], RY);
  const B = (t, y, w, st, h, sw, col, rx = 0, rz = 0) => bx(g, t, y, -w, st, h, sw, col, rx, rz);
  const Bc = (t, y, w, st, h, sw, col, rx = 0, rz = 0) => boxIn(g, t, y, -w, st, h, sw, col, rx, rz);
  const col = (t0, w0, t1, w1, c = null) => colLocal(g, t0, -w1, t1, -w0, c);
  const quad = (t0, w0, t1, w1, y, c) => flat.quad(P(t0, w0), P(t1, w0), P(t1, w1), P(t0, w1), y, c);
  const T0 = 12, T1 = 357;                                  // del paso a nivel oeste al lote del comedor

  // ---- borde de las vías: el parque termina a 7 m del riel (y lejos de los desvíos viejos)
  const sid = (OSM.siding || []).map(s => { const p = []; for (let i = 0; i < s.p.length; i += 2) p.push([s.p[i], s.p[i + 1]]); return p; })
    .filter(p => p.some(([x, z]) => x > -500 && x < -90 && z > 20 && z < 240));
  const libre = (t, w) => { const [x, z] = P(t, w); if (railDist(...AB(x, z)) < 7) return false; for (const p of sid) if (distToPolyline(x, z, p) < 5) return false; return true; };
  const WT = []; for (let t = 0; t <= T1 + 10; t += 5){ let w = 12; while (w < 95 && libre(t, w + 1)) w++; WT.push(w); }
  const wT = t => { const i = Math.max(0, Math.min(WT.length - 2, Math.floor(t / 5))), f = Math.min(1, Math.max(0, t / 5 - i)); return WT[i] * (1 - f) + WT[i + 1] * f; };

  // ---- pasto de todo el parque (tapa la playa ferroviaria), cordón, vereda de pasto y sendero de cemento
  for (let t = T0; t < T1; t += 5){ const t1 = Math.min(T1, t + 5); flat.quad(P(t, 4.7), P(t1, 4.7), P(t1, wT(t1) + 3), P(t, wT(t) + 3), .05, '#6f9a45'); }
  quad(T0, 4.7, T1, 10.5, .052, '#79a34b');
  const ENTR = [[168, 2.4], [203, 2.4], [270, 2.4]];        // bocas de los caminos que salen de la calle (cordón amarillo)
  B((T0 + T1) / 2, 0, 4.6, T1 - T0, .16, .22, '#b8b4aa');
  for (const [t, a] of ENTR) B(t, 0, 4.6, a + 2.5, .17, .24, '#e2b52a');
  quad(T0, 10.6, T1, 12.1, .072, '#c9c4b8');

  // caminos perpendiculares: a las casillas, a la Estación y al playón; y uno que serpentea por los juegos
  for (const [t, w1] of [[168, 30], [203, 39.3], [270, 16]]) quad(t - 1.1, 4.7, t + 1.1, w1, .073, '#c9c4b8');
  flat.ribbon([P(212, 12), P(224, 15.5), P(238, 17), P(252, 16), P(262, 14), P(266, 14)], 1.5, .073, '#c4bfb4');
  flat.ribbon([P(298, 12), P(306, 15), P(316, 15.5), P(332, 13), P(345, 12.1)], 1.3, .072, '#c4bfb4');

  // ---- faroles naranjas del parque (columna fina con el brazo curvo y la luz para la noche)
  const farol = (t, w, dir = 1) => {
    const [x, z] = P(t, w), dx = -N[0] * dir, dz = -N[1] * dir, ry = Math.atan2(dx, dz);
    poles.add(x, 0, z, .13, 6.2, .13, 0, '#d8622c');
    trims.add(x + dx * .45, 6.15, z + dz * .45, .1, .1, .9, ry, '#d8622c');
    const lx = x + dx * .9, lz = z + dz * .9;
    trims.add(lx, 6.02, lz, .32, .22, .5, ry, '#2e2e2e'); ledHeads.add(lx, 5.9, lz, .26, .04, .4, ry, '#fff2d8');
    lampSpots.push([lx, lz, 0, dx, dz]); addCol(x - .12, z - .12, x + .12, z + .12);
  };
  for (let t = 22; t < T1 - 4; t += 27) farol(t, 13.2);

  // ---- hilera de árboles en la vereda de pasto (entre el cordón y el sendero), dejando libres las bocas de los caminos
  const ARB = ['#4f7a33', '#5d8a3a', '#6b8c3e', '#7a8a4a', '#8a8f5c', '#5f7f3a'];
  for (let t = 18; t < T1 - 3; t += R(7, 10)){
    if (ENTR.some(([c]) => Math.abs(t - c) < 3.5)) continue;
    const [x, z] = P(t, R(7, 8.6)); addTree(x, z, R(.95, 1.35), false, ARB);
  }

  // ---- RADIO al lado de la Estación (casita blanca) y su antena alta con riendas
  {
    const t0 = 186.6, t1 = 194, w0 = 40, w1 = 47.4;
    B((t0 + t1) / 2, 0, (w0 + w1) / 2, t1 - t0, 3.3, w1 - w0, '#efede6'); B((t0 + t1) / 2, 3.3, (w0 + w1) / 2, t1 - t0 + .3, .35, w1 - w0 + .3, '#dedbd2');
    B((t0 + t1) / 2, 0, (w0 + w1) / 2, t1 - t0 + .06, .45, w1 - w0 + .06, '#b9b4aa');
    B(189, 0, w0 - .03, 1, 2.1, .08, '#2b2b2b'); B(192, 1, w0 - .03, 1.3, 1, .08, '#3a4248');   // puerta y ventana hacia el parque
    Bc(190.3, 2.75, w0 - .05, 2.6, .45, .05, '#1d4f8a'); signIn(g, 'RADIO FM', 190.3, 2.75, -(w0 - .1), 2.4, .38, '#1d4f8a', '#ffffff', Math.PI);
    col(t0, w0, t1, w1, '#efede6');
    const at = 183, aw = 44, H = 34, r = .55;
    for (let s = 0; s < H; s += 4){
      const s1 = Math.min(H, s + 4), k = [0, 1, 2].map(i => i * Math.PI * 2 / 3);
      k.forEach((a, i) => { const a2 = k[(i + 1) % 3];
        poleIn(g, [at + Math.cos(a) * r, s, -aw + Math.sin(a) * r], [at + Math.cos(a) * r, s1, -aw + Math.sin(a) * r], .045, '#9aa0a4');
        poleIn(g, [at + Math.cos(a) * r, s, -aw + Math.sin(a) * r], [at + Math.cos(a2) * r, s1, -aw + Math.sin(a2) * r], .02, '#9aa0a4'); });
    }
    for (const a of [.4, 2.5, 4.6]){ const ex = at + Math.cos(a) * 11, ez = -aw + Math.sin(a) * 11; poleIn(g, [at, H * .8, -aw], [ex, 0, ez], .012, '#6c6f72'); poleIn(g, [at, H * .45, -aw], [ex, 0, ez], .012, '#6c6f72'); Bc(ex, .15, -ez, .4, .3, .4, '#9a958a'); }
    const lmp = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 })); lmp.position.set(at, H + .2, -aw); g.add(lmp); lmp.userData.noMerge = true;
    ctx.anims.push(t => { lmp.visible = Math.sin(t * 2.6) > 0; });
    const [ax, az] = P(at, aw); addCol(ax - .6, az - .6, ax + .6, az + .6);
    mapLabels.push([...P(190, 44), 'Radio']);
  }

  // ---- casillas de ladrillo con su playa de tierra (camión cisterna verde y un auto), bolardos de madera
  quad(146, 15, 199, 34, .056, '#a59b84');
  {
    const casilla = (t0, t1, w0, w1, h) => {
      B((t0 + t1) / 2, 0, (w0 + w1) / 2, t1 - t0, h, w1 - w0, '#a65a40'); B((t0 + t1) / 2, h, (w0 + w1) / 2, t1 - t0 + .3, .18, w1 - w0 + .3, '#8d8a84');
      for (let y = .35; y < h; y += .7) B((t0 + t1) / 2, y, w0 - .02, t1 - t0 + .02, .05, .04, '#8e4a35');   // hiladas
      B((t0 + t1) / 2, 0, w0 - .04, 1, 2.05, .06, '#3c3a36'); col(t0, w0, t1, w1, '#a65a40');
    };
    casilla(158, 165, 31, 37, 3.1); casilla(171, 175, 32, 36, 4.6);
    B(173, 3.2, 31.97, .8, .5, .06, '#2a2a2a');                  // ventanita alta de la casilla torre
    // camión cisterna verde y blanco
    const ct = 183, cw = 27, tr = new THREE.Group(); tr.position.set(ct, 0, -cw); g.add(tr);
    for (const [x, z] of [[-2.6, .95], [-2.6, -.95], [1.2, .95], [1.2, -.95], [2.6, .95], [2.6, -.95]]){ const wh = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .32, 12).rotateX(Math.PI / 2), ctx.lam({ color: 0x222222 })); wh.position.set(x, .48, z); tr.add(wh); }
    bx(tr, 0, .55, 0, 7.4, .35, 2.1, '#2d2d2d'); bx(tr, -2.75, .8, 0, 1.9, 2.2, 2.3, '#2f8a3c'); bx(tr, -3.68, 1.75, 0, .06, .8, 1.9, '#24323c');
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.8, 16).rotateZ(Math.PI / 2), ctx.lam({ color: 0xeef0ee })); tank.position.set(1.2, 2.0, 0); tank.castShadow = true; tr.add(tank);
    bx(tr, 1.2, .95, 0, 4.9, .14, 2.2, '#2f8a3c');
    colLocal(g, ct - 3.8, -cw - 1.2, ct + 3.8, -cw + 1.2, null);
    // auto blanco estacionado
    bx(g, 165, .3, -24, 4.2, .62, 1.75, '#e8e8e6'); bx(g, 164.8, .92, -24, 2.1, .5, 1.6, '#2c3a44'); bx(g, 164.8, 1.42, -24, 2, .07, 1.62, '#e8e8e6');
    for (const [x, z] of [[163.6, -23.2], [163.6, -24.8], [166.4, -23.2], [166.4, -24.8]]) cylIn(g, x, .32, z, .32, .22, '#222222', Math.PI / 2);
    col(162.9, 23.1, 167.1, 24.9);
    // bolardos de madera (cortos, cabeza amarilla) que separan la playa de tierra del parque
    for (let t = 146; t <= 199; t += 1.7){ if (Math.abs(t - 168) < 1.6 || Math.abs(t - 203) < 1.6) continue; B(t, 0, 14.4, .18, .62, .18, '#8b6a44'); B(t, .62, 14.4, .19, .08, .19, '#e2b52a'); }
    for (let w = 16; w <= 38; w += 1.7) B(205, 0, w, .18, .62, .18, '#8b6a44');
  }

  // ---- juegos: hamacas, tobogán, torre naranja, mesa roja y bancos (Street View: delante de la Estación)
  quad(224, 18.5, 252, 31, .058, '#cdbb8f');
  {
    const hamacas = (t, w) => {
      for (const s of [-2.1, 2.1]) for (const d of [-.9, .9]) poleIn(g, [t + s, 0, -(w + d)], [t + s, 2.5, -w], .06, '#3d6fa8');
      poleIn(g, [t - 2.1, 2.5, -w], [t + 2.1, 2.5, -w], .06, '#3d6fa8');
      for (const s of [-1, 1]){ for (const d of [-.25, .25]) poleIn(g, [t + s + d, 2.5, -w], [t + s + d, .55, -w], .01, '#777777'); B(t + s, .5, w, .6, .05, .26, '#2a2a2a'); }
      col(t - 2.2, w - 1, t + 2.2, w + 1);
    };
    hamacas(228, 22); hamacas(236, 22);
    // torre naranja con techito y tobogán
    B(243, 0, 25, 2.2, 1.6, 2.2, '#e0702e'); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) B(243 + a, 1.6, 25 + b, .14, 1.8, .14, '#e0702e');
    Bc(243, 3.55, -25, 2.5, .2, 2.5, '#5b6470'); B(243, 1.6, 25, 2.2, .1, 2.2, '#c9a24a');
    Bc(245.6, .9, -25, 3.4, .1, .7, '#d9c13a', 0, .43); for (const s of [-.37, .37]) Bc(245.6, 1.05, -(25 + s), 3.4, .22, .05, '#d9c13a', 0, .43);
    for (let k = 0; k < 4; k++) B(241.6, .3 + k * .4, 25, .1, .06, .8, '#3d6fa8');
    col(241.9, 23.9, 244.1, 26.1);
    // tobogán chico y sube y baja
    poleIn(g, [249, 0, -21.4], [249, 1.6, -21.4], .05, '#3d6fa8'); poleIn(g, [249, 0, -22.4], [249, 1.6, -22.4], .05, '#3d6fa8'); Bc(250.4, .85, -21.9, 3, .08, .7, '#d14c3a', 0, -.55);
    B(231, .1, 28.5, 3.4, .1, .3, '#d14c3a', 0, .12); B(231, 0, 28.5, .3, .45, .3, '#3d6fa8');
    // mesa roja con bancos (de madera pintada) y bancos de plaza
    B(255, .72, 30, 2.2, .08, 1, '#a8322a'); for (const s of [-.9, .9]) B(255 + s, 0, 30, .1, .72, .9, '#a8322a');
    for (const s of [-.95, .95]){ B(255, .42, 30 + s, 2.2, .06, .35, '#a8322a'); for (const e of [-.9, .9]) B(255 + e, 0, 30 + s, .08, .42, .08, '#a8322a'); }
    col(253.8, 28.8, 256.2, 31.2);
    for (const [t, w] of [[226, 16.6], [240, 17.4], [250, 33.5], [218, 13.7], [262, 13.7], [300, 13.7], [130, 13.7], [80, 13.7]]){ const [x, z] = P(t, w), [x2, z2] = P(t, w - 3); addBench(x, z, Math.atan2(x2 - x, z2 - z)); }
  }

  // ---- PLAYÓN de básquet y fútbol (cemento con líneas, aros en las dos puntas, arcos chicos, columnas de luz)
  {
    const t0 = 268, t1 = 294, w0 = 14.4, w1 = 27.4, tc = (t0 + t1) / 2, wc = (w0 + w1) / 2;
    quad(t0 - 1, w0 - 1, t1 + 1, w1 + 1, .074, '#b5b1a8'); quad(t0, w0, t1, w1, .078, '#c2beb5');
    const LN = '#f2f2ee', ln = (a0, b0, a1, b1) => quad(a0, b0, a1, b1, .082, LN);
    ln(t0, w0, t1, w0 + .1); ln(t0, w1 - .1, t1, w1); ln(t0, w0, t0 + .1, w1); ln(t1 - .1, w0, t1, w1); ln(tc - .05, w0, tc + .05, w1);
    { const pts = []; for (let k = 0; k <= 24; k++){ const a = k / 24 * Math.PI * 2; pts.push(P(tc + Math.cos(a) * 2.8, wc + Math.sin(a) * 2.8)); } flat.ribbon(pts, .1, .083, LN); }
    for (const [e, s] of [[t0, 1], [t1, -1]]){ const pts = []; for (let k = 0; k <= 16; k++){ const a = -Math.PI / 2 + k / 16 * Math.PI; pts.push(P(e + s * Math.cos(a) * 6, wc + Math.sin(a) * 6)); } flat.ribbon(pts, .1, .083, LN); }
    for (const [e, s] of [[t0, 1], [t1, -1]]){
      // aro de básquet: caño, tablero blanco, aro naranja
      const pt = e - s * .9; B(pt, 0, wc, .16, 3.4, .16, '#6c7176'); B(pt + s * .5, 3.2, wc, 1.1, .12, .12, '#6c7176');
      B(e + s * .15, 2.85, wc, .06, 1.1, 1.8, '#f4f4f2'); B(e + s * .14, 3.05, wc, .065, .45, .6, '#c23b2b');
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.23, .02, 5, 14).rotateX(Math.PI / 2), ctx.lam({ color: 0xe0602a })); rim.position.set(e + s * .45, 3.05, -wc); g.add(rim);
      col(pt - .15, wc - .15, pt + .15, wc + .15);
      // arco chico de fútbol (blanco) debajo
      for (const d of [-1.5, 1.5]){ B(e + s * .05, 0, wc + d, .09, 2, .09, '#f4f4f2'); B(e - s * .7, 0, wc + d, .07, .07, 1.5, '#f4f4f2'); }
      B(e + s * .05, 2, wc, .09, .09, 3.09, '#f4f4f2');
    }
    for (const [t, w, d] of [[t0 - 1.6, w0 - 1.4, -1], [t1 + 1.6, w0 - 1.4, -1], [t0 - 1.6, w1 + 1.4, 1], [t1 + 1.6, w1 + 1.4, 1]]) farol(t, w, d);
    { const cs = [P(t0, w0), P(t1, w0), P(t1, w1), P(t0, w1)]; mapRects.push([Math.min(...cs.map(c => c[0])), Math.min(...cs.map(c => c[1])), Math.max(...cs.map(c => c[0])), Math.max(...cs.map(c => c[1])), '#c2beb5']); }
    mapLabels.push([...P(tc, wc), 'Playón']);
    // mesas de cemento con bancos al lado del playón y el mástil
    for (const [t, w] of [[300, 18], [300, 23.5], [305.5, 20.8]]){
      B(t, 0, w, .4, .7, .4, '#a9a49a'); B(t, .7, w, 1.8, .08, 1, '#bab5ab');
      for (const s of [-1, 1]){ B(t, 0, w + s * .95, .3, .42, .3, '#a9a49a'); B(t, .42, w + s * .95, 1.8, .07, .32, '#bab5ab'); }
      col(t - .9, w - 1.1, t + .9, w + 1.1);
    }
    poleIn(g, [297, 0, -14.2], [297, 7.5, -14.2], .045, '#e8e8e6'); B(297.55, 6.6, 14.2, 1.1, .7, .02, '#f4f4f4');
  }

  // ---- canchita de pasto gastado: solo los arcos
  {
    const t0 = 316, t1 = 350, w0 = 14.4, w1 = 28.6, wc = (w0 + w1) / 2;
    quad(t0, w0, t1, w1, .055, '#93a35c');
    for (const e of [t0 + 3, t1 - 3]) quad(e - 3, wc - 4, e + 3, wc + 4, .058, '#a8966a');
    quad((t0 + t1) / 2 - 4, wc - 3, (t0 + t1) / 2 + 4, wc + 3, .057, '#a39a6e');
    for (const [e, s] of [[t0 + .5, 1], [t1 - .5, -1]]){
      for (const d of [-2.5, 2.5]){ B(e, 0, wc + d, .12, 2.1, .12, '#f4f4f2'); col(e - .1, wc + d - .1, e + .1, wc + d + .1); }
      B(e, 2.04, wc, .12, .12, 5.12, '#f4f4f2');
      for (const d of [-2.5, 2.5]) poleIn(g, [e, 2.1, -(wc + d)], [e - s * 1.2, 0, -(wc + d)], .04, '#e6e6e4');
    }
    mapLabels.push([...P((t0 + t1) / 2, wc), 'Canchita']);
  }

  // ---- alambrado de palos de madera con montículos de tierra (punta oeste del parque)
  {
    const w = 16.5, ta = 26, tb = 128;
    for (let t = ta; t <= tb; t += 3){ B(t, 0, w, .14, 1.35, .14, '#7a5f42'); if ((t - ta) % 15 === 0 && t < tb) Bc(t + .9, .62, -w, .1, 1.7, .1, '#6e5640', 0, -.95); }
    for (const y of [.45, .8, 1.15]) poleIn(g, [ta, y, -w], [tb, y, -w], .008, '#6b6b6b');
    col(ta, w - .08, tb, w + .08);
    for (const [t, ww, r] of [[58, 22, 2.2], [92, 21, 1.8], [104, 24, 1.4]]){ const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), ctx.lam({ color: 0x6e5236 })); m.scale.y = .45; m.position.set(t, 0, -ww); g.add(m); }
  }

  // ---- carteles amarillos (niños jugando y lomo de burro a 50 m) sobre la vereda de pasto
  const cartel = (t, txt) => {
    B(t, 0, 5.4, .07, 2.05, .07, '#9a9a9a');
    Bc(t, 2.2, -5.36, .78, .78, .02, '#1c1c1c', 0, Math.PI / 4); Bc(t, 2.2, -5.34, .7, .7, .02, '#f0c419', 0, Math.PI / 4);
    signIn(g, txt, t, 2.2, -5.31, .55, .2, '#f0c419', '#1c1c1c', Math.PI);
  };
  cartel(140, 'NIÑOS'); cartel(258, '50 mts');

  // ---- árboles: grupos grandes del lado de la vía (dibujo verde), al lado de la Estación y alrededor de los juegos
  const ocupado = (t, w) =>
    (t > 145 && t < 200 && w > 14 && w < 38.5) ||                      // playa de tierra y casillas
    (t > 180 && t < 226 && w > 35) ||                                // radio, antena y Estación con su andén
    (t > 222 && t < 258 && w < 32.5) ||                                // juegos
    (t > 264 && t < 310 && w < 30) ||                                // playón y mesas
    (t > 313 && t < 354 && w < 31) ||                                // canchita
    (w < 13.5) || (t > 24 && t < 130 && Math.abs(w - 16.5) < 1.5);   // sendero y alambrado
  const puestos = [];
  const grupo = (ta, tb, wa, n, s0, s1, sep = 4.2) => {
    for (let k = 0, tries = 0; k < n && tries < n * 12; tries++){
      const t = R(ta, tb), wMax = wT(t) - 1, w = R(wa, wMax); if (w > wMax || ocupado(t, w)) continue;
      if (puestos.some(([a, b]) => Math.hypot(a - t, b - w) < sep)) continue;
      puestos.push([t, w]); const [x, z] = P(t, w); addTree(x, z, R(s0, s1), false, ARB); k++;
    }
  };
  grupo(112, 146, 17, 14, 1.1, 1.6);          // montecito al NO de la Estación, pegado a la vía
  grupo(146, 186, 38.5, 4, 1, 1.4);
  grupo(198, 224, 15, 6, .9, 1.3);            // al lado de la Estación, hacia Chacabuco
  grupo(224, 357, 29.5, 44, 1.1, 1.7, 3.6);   // el monte grande entre el playón/canchita y la vía
  grupo(256, 266, 15, 5, 1, 1.5); grupo(309, 315, 15, 4, 1, 1.4);
  grupo(20, 112, 19, 12, 1, 1.5, 7);          // algunos sueltos en la punta oeste
  for (let k = 0; k < 18; k++){ const t = R(112, 350), w = R(29.5, wT(t)); if (!ocupado(t, w) && w < wT(t) - 1){ const [x, z] = P(t, w); addBush(x, z, R(.9, 1.5)); } }
}
