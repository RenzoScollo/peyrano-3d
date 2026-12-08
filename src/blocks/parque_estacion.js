// Parque de la Estación: toda la franja entre Chacabuco (Bv. Ferrocarril lado SO) y las vías, desde el paso a nivel oeste
// hasta el Comedor Comunitario (dibujo del usuario sobre el satélite + Street View de Chacabuco, jun 2026):
// cordón, vereda de pasto con hilera de árboles, sendero de cemento paralelo a la calle, faroles naranjas, la radio con su
// antena al lado de la Estación, juegos (hamacas, tobogán,
// torre), mesas, el playón de básquet y fútbol, la canchita de pasto gastado con solo los arcos, montones de árboles del
// lado de la vía, alambrado de palos con montículos de tierra y carteles amarillos. Ninguna cosa va sobre la calle ni la vía.
export function buildParqueEstacion(ctx) {
  const { THREE, group, bx, boxIn, cylIn, poleIn, colLocal, flat, addTree, addBush, addBench, addCol, mapLabels, mapRects,
    railDist, AB, OSM, distToPolyline, R, poles, trims, ledHeads, lampSpots, signIn, gableIn, ruralExcl } = ctx;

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
  //      sin solapes coplanares para evitar z-fighting en la vereda del Bv. Ferrocarril
  for (let t = T0; t < T1; t += 5){ const t1 = Math.min(T1, t + 5); flat.quad(P(t, 10.5), P(t1, 10.5), P(t1, wT(t1) + 3), P(t, wT(t) + 3), .05, '#6f9a45'); }
  quad(T0, 4.7, T1, 10.5, .052, '#79a34b');
  const ENTR = [[175, 4], [236, 2.6], [270, 2.4]];        // bocas de los caminos que salen de la calle (cordón amarillo)
  B((T0 + T1) / 2, 0, 4.6, T1 - T0, .16, .22, '#b8b4aa');
  for (const [t, a] of ENTR) B(t, 0, 4.6, a + 2.5, .17, .24, '#e2b52a');
  quad(T0, 10.6, T1, 12.1, .072, '#c9c4b8');
  // empalme con la vereda del Comedor (su vereda de cemento va en w ≈ 9,1 y arranca en t ≈ 365): sin cortes ni solape
  quad(T1, 4.7, 366, 10.5, .052, '#79a34b'); quad(T1, 10.5, 362, 34, .05, '#6f9a45');
  B((T1 + 365.5) / 2, 0, 4.6, 365.5 - T1, .16, .22, '#b8b4aa');
  flat.ribbon([P(T1, 11.35), P(360, 11.3), P(363.5, 10), P(366, 9.1)], 1.5, .075, '#c9c4b8');

  // entrada a la Estación (satélite): camino de cemento en diagonal desde Chacabuco hasta el frente, y vereda a lo largo
  // del edificio; al playón un caminito recto. Alturas escalonadas (>= 6 mm) para cero z-fighting en cruces.
  const DG = [[236, 4.7], [208, 39]];
  flat.ribbon([P(...DG[0]), P(...DG[1])], 2, .079, '#c9c4b8');
  flat.ribbon([P(194, 38.4), P(228, 38.4)], 1.6, .085, '#c9c4b8');
  quad(268.9, 4.7, 271.1, 10.6, .072, '#c9c4b8');
  quad(268.9, 12.1, 271.1, 14.4, .072, '#c9c4b8');
  const TIERRA = '#ad9c7e';
  // caminos de tierra (dibujo del usuario): dos huellas trenzadas a lo largo de la vía desde el paso a nivel oeste,
  // unidas por atajos; la de la vía cruza las vías (t ≈ 150) y sigue por el descampado junto al alambrado del Semillero
  // hasta la calle del otro lado. RUTAS en (t, w).
  const RUTAS = [
    [[4, 17], [12, 21], [24, 21.5], [62, 28], [94, 29], [125, 24], [147, 18], [162, 14], [171, 9.5], [176, 4.7]],          // huella del lado de la calle (sale a Chacabuco antes de la Estación)
    [[12, 21], [24, 31], [60, 36], [81, 37], [110, 38.6], [130, 40], [144, 42], [150, 50.5], [155, 60], [161, 78], [164.5, 100], [165.5, 120], [164, 141]],   // huella de la vía, cruce y descampado
    [[150, 50.5], [158, 63], [161, 90], [162, 118], [161.5, 141]],                                                        // segunda huella del descampado
    [[62, 28], [72, 36.6]], [[94, 29], [110, 38.6]], [[125, 24], [140, 41]],
    [[173, 4.7], [166, 14], [152, 28], [138, 40.8]], [[163, 11.4], [146, 24], [126, 33], [118, 39]],   // huellas en diagonal desde la vereda (corrección del usuario)
    [[165, 11.4], [165, 47.5]], [[192, 36.5], [192, 45.5]]                     // derecho hasta la vía (al lado de la casita) y del andén al desnivel          // atajos
  ];
  for (const r of RUTAS) flat.ribbon(r.map(p => P(...p)), 3.4, .061, TIERRA);
  const cercaRuta = (t, w, m) => RUTAS.some(r => r.some((p, i) => { if (!i) return false; const [a0, b0] = r[i - 1], [a1, b1] = p, dt = a1 - a0, dw = b1 - b0, k = Math.max(0, Math.min(1, ((t - a0) * dt + (w - b0) * dw) / (dt * dt + dw * dw))); return Math.hypot(t - a0 - k * dt, w - b0 - k * dw) < m; }));
  const enDiag = (t, w, m) => { const [a0, b0] = DG[0], [a1, b1] = DG[1], dt = a1 - a0, dw = b1 - b0, k = Math.max(0, Math.min(1, ((t - a0) * dt + (w - b0) * dw) / (dt * dt + dw * dw))); return Math.hypot(t - a0 - k * dt, w - b0 - k * dw) < m; };

  // ---- faroles naranjas del parque (columna fina con el brazo curvo y la luz para la noche)
  const farol = (t, w, dir = 1, haciaT = 0) => {                 // haciaT: brazo a lo largo de t (±1) en vez de w
    const [x, z] = P(t, w), dx = haciaT ? U[0] * haciaT : -N[0] * dir, dz = haciaT ? U[1] * haciaT : -N[1] * dir, ry = Math.atan2(dx, dz);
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

  // ---- RADIO FM SOL 88.7: ala de ladrillo visto pegada a la punta SE de la Casa de la Cultura + antena con riendas
  {
    const at = 231.5, aw = 43.8, H = 34, r = .55;
    for (let s = 0; s < H; s += 4){
      const s1 = Math.min(H, s + 4), k = [0, 1, 2].map(i => i * Math.PI * 2 / 3);
      k.forEach((a, i) => { const a2 = k[(i + 1) % 3];
        poleIn(g, [at + Math.cos(a) * r, s, -aw + Math.sin(a) * r], [at + Math.cos(a) * r, s1, -aw + Math.sin(a) * r], .045, '#9aa0a4');
        poleIn(g, [at + Math.cos(a) * r, s, -aw + Math.sin(a) * r], [at + Math.cos(a2) * r, s1, -aw + Math.sin(a2) * r], .02, '#9aa0a4'); });
    }
    for (const a of [.2, 2.1, 4.3]){ const ex = at + Math.cos(a) * 6.5, ez = -aw + Math.sin(a) * 6.5; poleIn(g, [at, H * .8, -aw], [ex, 0, ez], .012, '#6c6f72'); poleIn(g, [at, H * .45, -aw], [ex, 0, ez], .012, '#6c6f72'); Bc(ex, .15, -ez, .4, .3, .4, '#9a958a'); }
    const lmp = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 })); lmp.position.set(at, H + .2, -aw); g.add(lmp); lmp.userData.noMerge = true;
    ctx.anims.push(t => { lmp.visible = Math.sin(t * 2.6) > 0; });
    const [ax, az] = P(at, aw); addCol(ax - .6, az - .6, ax + .6, az + .6);
    mapLabels.push([...P(224, 44), 'FM Sol 88.7']);
  }

  // ---- fachada de la Estación / CASA DE LA CULTURA hacia el parque (fotos reales):
  //      ladrillo visto rojo con cornisa denticulada en todo el frente, ala izquierda revocada blanca con 2 ventanitas oscuras
  //      y pilastra de ladrillo en la esquina, 3 ventanas en arco rebajado con marco verde oscuro y reja, puerta doble vidriada
  //      verde oscuro con reja negra y "CASA DE LA CULTURA" curvo sobre el arco, 2 banderas argentinas, maceteros de cemento,
  //      bajadas de desagüe amarillentas y bolardos bajos blanco y negro en el pasto.
  {
    const [sx0, sz0] = ctx.latLonToXZ(-33.5394806, -60.8067806), ang = ctx.railAngAt(85), gs = group(sx0, sz0, ang);
    const d0 = [sx0 - S0[0], sz0 - S0[1]], sT = d0[0] * U[0] + d0[1] * U[1], sW = d0[0] * N[0] + d0[1] * N[1], fw = sW - 4.04;
    const zs = Math.sign(Math.sin(ang) * U[0] + Math.cos(ang) * U[1]) || 1, xs = Math.sign(-(Math.cos(ang) * N[0] - Math.sin(ang) * N[1])) || 1;
    const F = (t, y, off, st, h, c, thick = .06) => bx(gs, xs * (4.0 + off), y, zs * (t - sT), thick, h, st, c);
    const LAD = '#963b2d', LAD_D = '#7a2e22', LAD_L = '#ab4a39', VERDE_M = '#1c3b2e', VID = '#5b6f6a', VID_C = '#b7c4be';

    // líneas sutiles de hiladas de ladrillo en la parte de ladrillo visto
    for (let y = .45; y < 4.55; y += .42) F(sT + 3.4, y, .012, 19.2, .022, LAD_D, .02);

    // cornisa superior de ladrillo con dentículos a lo largo de los 26 m (incluyendo sobre el ala blanca)
    F(sT, 4.62, .05, 26.12, .12, LAD_D, .12);
    for (let t = sT - 12.7; t <= sT + 12.7; t += .38) F(t, 4.74, .06, .18, .15, LAD_L, .12);
    F(sT, 4.90, .08, 26.20, .34, LAD, .16);
    F(sT, 5.24, .09, 26.26, .16, '#4d3b34', .18);

    // ala izquierda (NO): revoque blanco, pilastra de ladrillo en la esquina, zócalo gris suave y 2 ventanitas oscuras
    F(sT - 9.35, .04, .035, 6.25, 4.58, '#e6e4dc', .06);
    F(sT - 12.72, 0, .05, .58, 4.64, LAD, .10);                // pilastra izquierda de ladrillo
    F(sT - 9.35, 0, .045, 6.25, .28, '#c9c6bd', .06);          // zócalo bajo ala blanca
    F(sT - 10.95, 1.35, .06, .66, 1.15, '#1d2122', .05);       // ventana izquierda oscura
    F(sT - 10.95, 1.29, .075, .74, .06, '#b8b4aa', .08);       // alféizar
    F(sT - 8.35, 1.75, .06, .56, .74, '#1d2122', .05);         // ventanita cuadrada derecha
    F(sT - 8.35, 1.69, .075, .64, .06, '#b8b4aa', .08);

    // bajadas pluviales verticales color crema/amarillo (como en las fotos)
    for (const t of [sT - 6.2, sT - 9.2, sT + 3.45, sT + 12.65]) {
      F(t, 0, .08, .11, 4.65, '#d6c46a', .11);
      for (const y of [1.1, 2.5, 3.9]) F(t, y, .09, .16, .06, '#7a7254', .13);
    }

    // 3 ventanas en arco rebajado (1 a la izquierda de la puerta, 2 a la derecha) con marco verde oscuro y cuadrícula
    for (const t of [sT - 3.6, sT + 5.65, sT + 9.95]) {
      F(t, .92, .055, 1.44, .10, '#b5aea2', .12);              // alféizar de cemento
      F(t, 1.02, .04, 1.32, 1.92, VERDE_M, .06);               // marco verde oscuro
      F(t, 1.10, .055, 1.14, 1.74, VID, .04);                  // vidrio verdoso oscuro
      F(t, 1.10, .072, .05, 1.74, VERDE_M, .03);               // parante central
      for (const dt of [-.30, .30]) F(t + dt, 1.10, .07, .025, 1.74, '#162820', .025);
      for (const dy of [1.45, 1.85, 2.25, 2.60]) F(t, dy, .072, 1.16, .03, VERDE_M, .03);
      // arco rebajado de ladrillo arriba de la ventana
      F(t, 2.94, .055, 1.44, .22, LAD_D, .09);
      F(t, 3.04, .065, 1.05, .14, LAD_L, .09);
    }

    // entrada principal: puerta doble verde oscuro con vidrio/cortina clara, reja negra en hoja izquierda y banderola
    const td = sT + .85;
    F(td, 0, .045, 1.92, 2.92, VERDE_M, .07);                  // marco exterior
    F(td, 0, .065, 1.72, .86, '#183327', .04);                 // zócalo sólido inferior verde oscuro
    F(td, .86, .065, 1.72, 1.46, VID_C, .04);                  // vidrios con cortina clara interior
    F(td, 2.38, .065, 1.72, .46, '#2a3d36', .04);              // banderola superior
    F(td, 0, .078, .08, 2.86, VERDE_M, .04);                   // parante central entre hojas
    F(td, 2.32, .078, 1.82, .08, VERDE_M, .05);                // travesaño de banderola
    // cuadrícula verde en la hoja derecha
    F(td + .43, .86, .076, .04, 1.46, VERDE_M, .03);
    for (const dy of [1.32, 1.80]) F(td + .43, dy, .076, .80, .04, VERDE_M, .03);
    // reja negra en la hoja izquierda y parte superior
    for (let k = -.76; k <= -.06; k += .14) F(td + k, .05, .085, .025, 2.78, '#1a1c1c', .025);
    for (const dy of [.86, 1.45, 2.02, 2.55]) F(td - .41, dy, .085, .82, .03, '#1a1c1c', .025);
    for (let k = -.75; k <= .75; k += .18) F(td + k, 2.38, .082, .025, .46, '#1a1c1c', .025);

    // arco de ladrillo sobre la entrada + letras blancas curvas "CASA DE LA CULTURA"
    F(td, 2.92, .055, 2.26, .42, LAD_D, .09);
    {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
      const cx = cv.getContext('2d');
      cx.clearRect(0, 0, 512, 128);
      cx.fillStyle = '#f4efe2'; cx.font = 'bold 34px system-ui, Segoe UI, sans-serif';
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const txt = 'CASA DE LA CULTURA';
      for (let i = 0; i < txt.length; i++) {
        const u = (i / (txt.length - 1)) - .5;
        const a = u * .42;
        cx.save();
        cx.translate(256 + u * 430, 88 - Math.cos(a * 2.2) * 32);
        cx.rotate(a * .55);
        cx.fillText(txt[i], 0, 0);
        cx.restore();
      }
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .55), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.position.set(xs * 4.115, 3.16, zs * (td - sT)); m.rotation.y = xs * Math.PI / 2;
      m.userData.noMerge = true; gs.add(m);
    }

    // dos banderas argentinas en astas cortas a los costados de la entrada
    for (const side of [-1, 1]) {
      const ft = td + side * 1.48;
      F(ft, 2.42, .09, .05, .82, '#ecebe6', .05);              // asta blanca
      const bxOff = ft + side * .26;
      F(bxOff, 2.96, .12, .52, .11, '#75aadb', .03);           // franja celeste sup
      F(bxOff, 2.85, .12, .52, .11, '#f4f4f2', .03);           // franja blanca
      F(bxOff, 2.74, .12, .52, .11, '#75aadb', .03);           // franja celeste inf
      F(bxOff, 2.87, .135, .07, .07, '#e6b822', .02);          // sol
    }
    // buzón / cajita negra a la derecha de la puerta + dos maceteros cilíndricos de cemento con plantitas
    F(td + 1.38, 1.05, .08, .22, .30, '#1e2022', .10);
    for (const side of [-1, 1]) {
      const pt = td + side * 1.42;
      cylIn(gs, xs * 4.26, .28, zs * (pt - sT), .20, .56, '#949088');
      cylIn(gs, xs * 4.26, .64, zs * (pt - sT), .26, .24, '#4e7a35');
    }

    // anexo FM SOL 88.7 pegado a la punta SE de la Casa de la Cultura (mismo ladrillo visto, cornisa y aberturas)
    {
      const fmZ = zs * 16.0;                                    // z = 13..19 pegado sin espacio a la Estación
      bx(gs, 0, 0, fmZ, 8.0, 3.85, 6.0, LAD);
      bx(gs, 0, 0, fmZ, 8.08, .26, 6.08, LAD_D);
      bx(gs, 0, 3.85, fmZ, 8.18, .16, 6.18, LAD_D);
      bx(gs, 0, 3.85, fmZ, 7.6, .18, 5.6, '#59534e');
      // dentículos de ladrillo en la cornisa del anexo
      for (let dt = 13.3; dt <= 18.7; dt += .42) bx(gs, xs * 4.06, 3.68, zs * dt, .10, .14, .18, LAD_L);
      // puerta y ventana verde oscuro hacia el parque + cartel chico blanco con letras azules "FM SOL 88.7"
      const fmDoorT = sT + 14.6, fmWinT = sT + 17.3;
      F(fmDoorT, 0, .045, 1.15, 2.25, VERDE_M, .06);
      F(fmDoorT, 0, .065, .96, 2.12, '#183327', .04);
      F(fmDoorT, 1.12, .072, .76, .82, VID, .03);
      signIn(gs, 'FM SOL 88.7', xs * 4.10, 2.62, zs * (fmDoorT - sT), 1.45, .36, '#f4f4f0', '#164ea6', xs * Math.PI / 2);
      F(fmWinT, 1.05, .055, 1.32, .09, '#b5aea2', .11);
      F(fmWinT, 1.14, .04, 1.22, 1.48, VERDE_M, .06);
      F(fmWinT, 1.22, .06, 1.04, 1.30, VID, .04);
      F(fmWinT, 1.22, .075, .04, 1.30, VERDE_M, .03);
      F(fmWinT, 1.85, .075, 1.06, .04, VERDE_M, .03);
      colLocal(gs, -4.1, Math.min(zs * 13, zs * 19.1), 4.1, Math.max(zs * 13, zs * 19.1), LAD);
    }

    // vereda angosta de cemento pegada al frente del edificio + bolardos bajos blanco y negro en el pasto (foto 3)
    for (const t of [sT - 7.8, sT - 4.5, sT - 1.2, sT + 2.6, sT + 6.8]) {
      B(t, 0, fw - 3.6, .11, .45, .11, '#232629');
      B(t, .45, fw - 3.6, .11, .32, .11, '#f0efe9');
    }
  }
  {
    // descampado antes del paso a nivel oeste (fotos reales + Street View):
    // 1) viejo tanque de agua ferroviario de ladrillo visto con arcos, escalera oxidada, tanque de hierro negro remachado
    //    y el caño de agua saliendo hacia el edificio gris de enfrente;
    // 2) edificio/casilla gris de hormigón revocado con cornisa, pilastras y puerta remetida.
    {
      const t0 = 96.6, t1 = 104.0, w0 = 41.2, w1 = 46.8, tc = (t0 + t1) / 2, wc = (w0 + w1) / 2;
      const LAD = '#a95236', LAD_D = '#853a24', LAD_L = '#ba6546', ZOC = '#9c6e53';
      const st = t1 - t0, sw = w1 - w0;
      // cuerpo de ladrillo visto con zócalo desgastado, hiladas y pilastras en las esquinas
      B(tc, 0, wc, st, 4.15, sw, LAD);
      B(tc, 0, wc, st + .12, .52, sw + .12, ZOC);
      for (let y = .75; y < 3.9; y += .46) {
        B(tc, y, w0 - .015, st + .02, .03, .02, LAD_D);
        B(tc, y, w1 + .015, st + .02, .03, .02, LAD_D);
      }
      for (const sx of [t0 + .22, t1 - .22]) for (const sz of [w0 + .22, w1 - .22]) B(sx, .5, sz, .52, 3.65, .52, LAD_L);
      // cornisa escalonada de ladrillo en 3 niveles (como en la foto) + matitas verdes en el borde
      B(tc, 3.85, wc, st + .22, .12, sw + .22, LAD_D);
      B(tc, 3.97, wc, st + .34, .12, sw + .34, LAD_L);
      B(tc, 4.09, wc, st + .42, .12, sw + .42, LAD_D);
      for (const [mt, mw] of [[t0 + 1.2, w0 - .1], [t1 - 1.5, w1 + .1], [tc, w0 - .1]]) B(mt, 4.18, mw, .55, .18, .22, '#5c7a38');
      // tanque de chapa/hierro negro arriba con costillas verticales oxidadas y borde oxidado
      B(tc, 4.21, wc, st - .08, 1.38, sw - .08, '#2b2c2a');
      B(tc, 5.56, wc, st + .06, .16, sw + .06, '#6b3822');           // coronamiento oxidado
      for (let k = t0 + .6; k < t1 - .3; k += 1.05) {
        B(k, 4.21, w0 + .01, .06, 1.38, .06, '#5c3422');
        B(k, 4.21, w1 - .01, .06, 1.38, .06, '#5c3422');
      }
      for (let k = w0 + .7; k < w1 - .3; k += 1.1) {
        B(t0 + .01, 4.21, k, .06, 1.38, .06, '#5c3422');
        B(t1 - .01, 4.21, k, .06, 1.38, .06, '#5c3422');
      }
      // aberturas en arco de medio punto (2 en caras largas, 2 en caras cortas)
      const arcoL = (t, w, y0, wide, h) => {
        B(t, y0, w, wide, h, .12, '#241f1c');
        B(t, y0 + h, w, wide + .18, .16, .14, LAD_D);
        B(t, y0 - .06, w, wide + .16, .08, .16, ZOC);
        for (let k = -wide * .3; k <= wide * .31; k += wide * .3) B(t + k, y0, w, .025, h, .14, '#3a2d24');
      };
      for (const dt of [t0 + 1.9, t1 - 1.9]) {
        arcoL(dt, w0 - .03, 1.05, .88, 1.35);
        arcoL(dt, w1 + .03, 1.05, .88, 1.35);
      }
      for (const dw of [w0 + 1.55, w1 - 1.55]) {
        B(t0 - .03, .95, dw, .12, 1.55, .85, '#241f1c'); B(t0 - .04, 2.50, dw, .14, .16, 1.0, LAD_D);
        B(t1 + .03, .95, dw, .12, 1.55, .85, '#241f1c'); B(t1 + .04, 2.50, dw, .14, .16, 1.0, LAD_D);
      }
      // escalera metálica oxidada subiendo por la esquina hacia el tanque negro
      for (const ox of [-.18, .18]) poleIn(g, [t0 + .75 + ox, 0, -(w0 - .14)], [t0 + .75 + ox, 5.65, -(w0 - .14)], .025, '#5e3420');
      for (let y = .35; y <= 5.4; y += .36) poleIn(g, [t0 + .57, y, -(w0 - .14)], [t0 + .93, y, -(w0 - .14)], .02, '#5e3420');
      col(t0, w0, t1, w1, LAD);

      // caño de agua saliendo del tanque MIRANDO HACIA EL EDIFICIO GRIS (en dirección -w, desde w0 hasta w = 33.9)
      const pt = 100.0;
      // codo y brida de hierro fundido oxidado en la pared del tanque
      cylIn(g, pt, 3.25, -(w0 - .22), .18, 1.05, '#6b3b22');
      cylIn(g, pt, 3.72, -(w0 - .22), .22, .14, '#542d1a');
      // tramo horizontal galvanizado hacia el edificio gris con bridas y parantes de apoyo
      poleIn(g, [pt, 3.55, -(w0 - .15)], [pt, 3.55, -33.7], .13, '#9da3a7');
      for (const fw of [39.5, 37.0, 34.8]) {
        cylIn(g, pt, 3.55, -fw, .17, .08, '#7a8084');
      }
      for (const sw2 of [38.2, 35.6]) {
        poleIn(g, [pt, 0, -sw2], [pt, 3.48, -sw2], .065, '#6a6f72');
      }

      // edificio gris (casilla de bombeo de hormigón/revoque gris claro, Street View) frente al tanque
      const gt = 100.0, gw = 32.3, gsT = 3.4, gsW = 3.2, gh = 4.05;
      B(gt, 0, gw, gsT, gh, gsW, '#8f8d86');                        // cuerpo principal gris claro revocado
      B(gt, 0, gw, gsT + .14, .46, gsW + .14, '#76746e');           // zócalo de hormigón
      B(gt, gh, gw, gsT + .34, .22, gsW + .34, '#7a7872');          // cornisa plana sobresaliente
      // pilastras en las 4 esquinas para dar relieve al revoque
      for (const sx of [-gsT / 2 + .18, gsT / 2 - .18]) for (const sz of [-gsW / 2 + .18, gsW / 2 - .18]) {
        B(gt + sx, .45, gw + sz, .40, gh - .45, .40, '#9a9891');
      }
      // puerta remetida clara y ventanita superior hacia Bv. Ferrocarril
      B(gt, 0, gw - gsW / 2 - .02, 1.05, 2.15, .08, '#5a5750');
      B(gt, .04, gw - gsW / 2 - .04, .88, 2.02, .06, '#a9a59b');
      B(gt, 2.95, gw - gsW / 2 - .03, .72, .45, .08, '#2d2f30');
      // caño que baja desde la entrada del caño del tanque en la pared trasera
      poleIn(g, [pt, 3.55, -(gw + gsW / 2 + .12)], [pt, .4, -(gw + gsW / 2 + .12)], .11, '#858a8e');
      col(gt - gsT / 2, gw - gsW / 2, gt + gsT / 2, gw + gsW / 2, '#8f8d86');
    }

    // edificio chico de ladrillo de la estación (foto 2): cuerpo escalonado de ladrillo visto con zócalo blanco alto
    // y cornisas blancas molduradas + cartel vintage detallado de madera "PEYRANO" (doble cartel sobre postes)
    {
      const bt = 172.0, bw = 43.2;
      const LAD = '#a84632', LAD_D = '#863424', BL = '#d8d5cd', BL_S = '#bab6ad';
      // cuerpo principal más alto (izq/atrás)
      B(bt - .7, 0, bw, 3.4, 3.15, 3.1, LAD);
      B(bt - .7, 0, bw, 3.52, .56, 3.22, BL);                       // zócalo blanco prominente
      for (const sx of [-1.52, 1.52]) for (const sz of [-1.42, 1.42]) B(bt - .7 + sx, .56, bw + sz, .42, 2.58, .42, LAD);
      B(bt - .7, 2.98, bw, 3.58, .12, 3.28, BL_S);                  // moldura cornisa inf
      B(bt - .7, 3.10, bw, 3.74, .22, 3.44, BL);                    // cornisa blanca superior
      // cuerpo anexo más bajo (der/frente, como en la foto)
      B(bt + 1.85, 0, bw - .1, 2.0, 2.10, 2.75, LAD);
      B(bt + 1.85, 0, bw - .1, 2.12, .56, 2.87, BL);                // zócalo blanco continuo
      B(bt + 1.85, 2.02, bw - .1, 2.18, .18, 2.93, BL);             // cornisa blanca del anexo bajo
      B(bt + 1.85, 1.94, bw - .1, 2.10, .08, 2.85, BL_S);
      // puertita oscura en el lateral
      B(bt - .7, .56, bw - 1.57, .85, 1.90, .06, '#232624');
      col(bt - 2.45, bw - 1.65, bt + 2.90, bw + 1.65, LAD);

      // cartel ferroviario histórico "PEYRANO" (foto 2): 2 postes de madera marrón oscuro, cartel principal largo de madera
      // envejecida con letras blancas en relieve (con la N gastada/quebrada real) + cartel chico superior enmarcado en marrón
      const ct = 166.8, cw = 41.2;
      const cg = new THREE.Group(); cg.position.set(ct, 0, -cw); cg.rotation.y = .12; g.add(cg);
      const MAD = '#5c3118', MAD_O = '#6f3d1e';
      // 2 postes de madera altos
      bx(cg, -1.10, 0, 0, .14, 2.65, .14, MAD);
      bx(cg, 1.05, 0, 0, .15, 3.65, .15, MAD);
      // tablero inferior principal (3.6 m × 0.66 m) de madera oscura envejecida con textura detallada en ambas caras
      bx(cg, 0, 1.92, 0, 3.65, .66, .09, '#3a3731');
      {
        const cv = document.createElement('canvas'); cv.width = 768; cv.height = 160;
        const cx = cv.getContext('2d');
        // fondo de tablas de madera envejecida
        cx.fillStyle = '#3c3932'; cx.fillRect(0, 0, 768, 160);
        for (let y = 0; y < 160; y += 6) {
          cx.fillStyle = y % 36 === 0 ? 'rgba(18,16,14,.55)' : (y % 12 === 0 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)');
          cx.fillRect(0, y, 768, y % 36 === 0 ? 3 : 2);
        }
        // letras "PEYRANO" blancas/crema envejecidas con relieve y sombra (la N con el quiebre característico de la foto)
        cx.font = '900 112px Impact, Arial Black, sans-serif';
        cx.textAlign = 'center'; cx.textBaseline = 'middle';
        const lets = ['P', 'E', 'Y', 'R', 'A', 'N', 'O'];
        const xsPos = [68, 174, 282, 392, 502, 608, 704];
        for (let i = 0; i < lets.length; i++) {
          cx.save();
          cx.translate(xsPos[i], 86);
          if (i === 5) {
            // letra N parcialmente rota/gastada (como en la foto real de Peyrano)
            cx.fillStyle = '#1d1b18'; cx.fillText('N', 4, 4);
            cx.fillStyle = '#cfc9b3';
            cx.beginPath(); cx.rect(-45, -62, 50, 124); cx.clip();
            cx.fillText('N', 0, 0);
          } else {
            cx.fillStyle = '#1d1b18'; cx.fillText(lets[i], 4, 4);
            cx.fillStyle = '#d8d2bc'; cx.fillText(lets[i], 0, 0);
            cx.strokeStyle = 'rgba(90,82,65,.45)'; cx.lineWidth = 2; cx.strokeText(lets[i], 0, 0);
          }
          cx.restore();
        }
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        for (const s of [-1, 1]) {
          const p = new THREE.Mesh(new THREE.PlaneGeometry(3.62, .64), mat);
          p.position.set(0, 2.25, s * .05); if (s < 0) p.rotation.y = Math.PI;
          p.userData.noMerge = true; cg.add(p);
        }
      }
      // cartel chico superior enmarcado en madera rojiza/marrón (montado sobre el poste derecho)
      bx(cg, .45, 2.95, 0, 1.98, .52, .10, MAD_O);
      bx(cg, .45, 3.00, 0, 1.84, .42, .11, '#34322c');
      {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#33312b'; cx.fillRect(0, 0, 512, 128);
        cx.strokeStyle = '#754020'; cx.lineWidth = 10; cx.strokeRect(5, 5, 502, 118);
        cx.fillStyle = '#d8d3be'; cx.font = '800 76px Arial Narrow, Arial, sans-serif';
        cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('PEYRANO', 256, 68);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        for (const s of [-1, 1]) {
          const p = new THREE.Mesh(new THREE.PlaneGeometry(1.86, .44), mat);
          p.position.set(.45, 3.21, s * .06); if (s < 0) p.rotation.y = Math.PI;
          p.userData.noMerge = true; cg.add(p);
        }
      }
      col(ct - 1.2, cw - .2, ct + 1.2, cw + .2);
    }
    // desnivel de ladrillos rojos al oeste de la Estación (corrección del usuario): bordito bajo de la vereda hasta
    // el frente de la Estación, con dos árboles grandes del lado de las huellas
    for (let k = 0; k < 8; k++){
      const a = k / 8, b = (k + 1) / 8, ta = 188.5 + 3 * a, tb = 188.5 + 3 * b, wa = 12.6 + 23.9 * a, wb = 12.6 + 23.9 * b;
      const L = wb - wa, tm = (ta + tb) / 2, wm = (wa + wb) / 2;
      Bc(tm, 0, wm, .42, .42, L + .05, '#9c4a36'); Bc(tm, .2, wm, .44, .025, L + .06, '#7d3a2a');
      Bc(tm, .42, wm, .5, .06, L + .05, '#b5654c');
    }
    for (const [t, w, s] of [[185.5, 31, 1.6], [185, 17.5, 1.7]]){ const [x, z] = P(t, w); addTree(x, z, s, false, ARB); }
  }

  // ---- juegos sobre el pasto (satélite + foto): el ROBOT gigante con dos toboganes de tubo, hamacas verde-amarillas,
  //      trepador blanco, caballito de resorte, mesa roja y bancos — entre la Estación y el playón (después del camino en diagonal)
  {
    // robot (foto real, escala aumentada 1.22x): dos piernas azul marino sobre patitas con escalera central,
    // jaula roja/naranja de barrotes, jaula verde oscuro de barrotes, cabeza amarilla de reja abierta con orejas naranjas,
    // ojos redondos y antenas rojas, y dos toboganes cortos en V (tubo anillado arriba → canaleta curva en embudo abajo).
    const rt = 250, rw = 23, RS = 1.22;
    const rg = new THREE.Group(); rg.position.set(rt, 0, -rw); rg.scale.setScalar(RS); g.add(rg);
    const RB = (x, y, z, sx, sy, sz, c) => bx(rg, x, y, z, sx, sy, sz, c);
    const AZUL = '#1c2d5a', AZUL_D = '#132042', ROJO = '#b83c24', ROJO_D = '#8e2b18';
    const VERDE = '#1f5a33', VERDE_D = '#164225', AMAR = '#d9a426', NAR = '#c84820';
    const TUBO = '#d5d6c8', ANILLO = '#b8baa8', METAL = '#4b5054';

    // piernas azul marino separadas (con 4 patitas metálicas cada una) + escalera central
    for (const sx of [-.72, .72]) {
      RB(sx, .28, 0, .86, 1.26, 1.45, AZUL);
      RB(sx, .26, 0, .90, .06, 1.49, AZUL_D);
      for (const ox of [-.34, .34]) for (const oz of [-.60, .60]) RB(sx + ox, 0, oz, .08, .28, .08, METAL);
    }
    // escalera metálica central entre las piernas (frente = +z en rg, que corresponde a -w hacia el parque)
    for (const sx of [-.20, .20]) RB(sx, 0, .55, .045, 1.62, .045, METAL);
    for (let k = 0; k < 5; k++) RB(0, .22 + k * .30, .55, .44, .04, .04, METAL);

    // jaula intermedia ROJA/NARANJA (y = 1.54..2.84) con barrotes abiertos y escalerita interior
    RB(0, 1.54, 0, 2.52, .10, 2.08, ROJO_D);
    RB(0, 2.78, 0, 2.52, .08, 2.08, ROJO);
    for (const [ax, az] of [[-1.22, -1.0], [1.22, -1.0], [-1.22, 1.0], [1.22, 1.0]]) RB(ax, 1.54, az, .11, 1.32, .11, ROJO);
    for (let k = -1.04; k <= 1.05; k += .19) {
      RB(k, 1.62, 1.0, .035, 1.18, .035, ROJO);
      RB(k, 1.62, -1.0, .035, 1.18, .035, ROJO);
    }
    for (let k = -.82; k <= .83; k += .20) for (const sx of [-1.22, 1.22]) RB(sx, 1.62, k, .035, 1.18, .035, ROJO);
    for (const sx of [-.18, .18]) RB(sx, 1.62, -.15, .04, 1.26, .04, METAL);
    for (let k = 0; k < 4; k++) RB(0, 1.85 + k * .28, -.15, .38, .035, .035, METAL);

    // jaula superior VERDE OSCURO (y = 2.86..4.16) con barrotes abiertos
    RB(0, 2.86, 0, 2.56, .10, 2.12, VERDE_D);
    RB(0, 4.10, 0, 2.56, .12, 2.12, VERDE);
    for (const [ax, az] of [[-1.24, -1.02], [1.24, -1.02], [-1.24, 1.02], [1.24, 1.02]]) RB(ax, 2.86, az, .12, 1.32, .12, VERDE);
    for (let k = -1.05; k <= 1.06; k += .18) {
      RB(k, 2.94, 1.02, .035, 1.18, .035, VERDE);
      RB(k, 2.94, -1.02, .035, 1.18, .035, VERDE);
    }
    for (let k = -.84; k <= .85; k += .20) for (const sx of [-1.24, 1.24]) {
      if (Math.abs(k) < .45) continue;   // hueco para las bocas de los toboganes
      RB(sx, 2.94, k, .035, 1.18, .035, VERDE);
    }

    // cabeza AMARILLA (reja abierta con barrotes finos, orejas naranjas, ojos redondos y antenas rojas en V)
    RB(0, 4.22, 0, 1.68, .08, 1.36, AMAR);
    RB(0, 5.14, 0, 1.68, .08, 1.36, AMAR);
    for (const [ax, az] of [[-.81, -.65], [.81, -.65], [-.81, .65], [.81, .65]]) RB(ax, 4.22, az, .08, .98, .08, AMAR);
    for (let k = -.64; k <= .65; k += .16) {
      RB(k, 4.28, .65, .028, .88, .028, AMAR);
      RB(k, 4.28, -.65, .028, .88, .028, AMAR);
    }
    for (let k = -.48; k <= .49; k += .16) for (const sx of [-.81, .81]) RB(sx, 4.28, k, .028, .88, .028, AMAR);
    for (const sx of [-.92, .92]) RB(sx, 4.46, 0, .18, .36, .34, NAR);
    for (const sx of [-.34, .34]) {
      const mkDisc = (r, len, col, offZ) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14).rotateX(Math.PI / 2), ctx.lam({ color: col }));
        m.position.set(sx, 4.78, .68 + offZ); rg.add(m);
      };
      mkDisc(.21, .06, '#232830', 0);
      mkDisc(.155, .07, '#f2f2ee', .015);
      mkDisc(.08, .08, '#1b2028', .03);
    }
    RB(0, 4.44, .70, .42, .08, .06, '#8a5a18');
    for (const sx of [-1, 1]) {
      poleIn(rg, [sx * .26, 5.20, 0], [sx * .44, 5.82, 0], .032, '#c0281e');
      cylIn(rg, sx * .44, 5.84, 0, .055, .08, '#c0281e');
    }

    // dos toboganes más compactos en V: tubo anillado arriba → canaleta curva abierta que remata en embudo ensanchado
    const matTubo = ctx.lam({ color: TUBO, side: THREE.DoubleSide });
    const matAnillo = ctx.lam({ color: ANILLO, side: THREE.DoubleSide });
    const mkHalfPipe = (p0, p1, r0, r1, mat) => {
      const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1);
      const yAxis = b.clone().sub(a), len = yAxis.length();
      yAxis.normalize();
      const xAxis = new THREE.Vector3(0, 1, 0).cross(yAxis).normalize();
      const zAxis = xAxis.clone().cross(yAxis).normalize();   // apunta hacia abajo = fondo de la canaleta
      const geo = new THREE.CylinderGeometry(r1, r0, len, 16, 1, true, -Math.PI * .55, Math.PI * 1.10);
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(a).add(b).multiplyScalar(.5);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis));
      m.castShadow = true; m.receiveShadow = true;
      rg.add(m);
    };
    for (const s of [-1, 1]) {
      const tubePts = [
        [s * 1.24, 3.35, .05],
        [s * 1.65, 2.88, .75],
        [s * 2.05, 2.25, 1.55],
        [s * 2.40, 1.55, 2.35],
      ];
      for (let i = 0; i < tubePts.length - 1; i++) {
        const [a0, y0, z0] = tubePts[i], [a1, y1, z1] = tubePts[i + 1];
        poleIn(rg, [a0, y0, z0], [a1, y1, z1], .44, TUBO);
        const mx = (a0 + a1) * .5, my = (y0 + y1) * .5, mz = (z0 + z1) * .5;
        const dx = a1 - a0, dy = y1 - y0, dz = z1 - z0, l = Math.hypot(dx, dy, dz);
        poleIn(rg, [mx - dx / l * .05, my - dy / l * .05, mz - dz / l * .05], [mx + dx / l * .05, my + dy / l * .05, mz + dz / l * .05], .49, ANILLO);
      }
      // anillo de transición y boca oscura del tubo
      const [ex, ey, ez] = tubePts[tubePts.length - 1];
      poleIn(rg, [ex, ey, ez], [ex + s * .06, ey - .08, ez + .12], .48, ANILLO);
      poleIn(rg, [ex, ey, ez], [ex + s * .09, ey - .12, ez + .18], .37, '#222420');

      // canaleta abierta en U que termina ensanchándose en forma de embudo
      const chPts = [
        [ex, ey, ez],
        [s * 2.68, .92, 3.15],
        [s * 2.88, .48, 3.90],
        [s * 3.00, .32, 4.45],
      ];
      const chR = [.44, .46, .52, .64];   // se ensancha al final formando el embudo
      for (let i = 0; i < chPts.length - 1; i++) {
        mkHalfPipe(chPts[i], chPts[i + 1], chR[i], chR[i + 1], matTubo);
      }
      // borde redondeado en el labio final del embudo
      const [fx, fy, fz] = chPts[chPts.length - 1];
      mkHalfPipe([fx - s * .04, fy + .02, fz - .08], [fx + s * .02, fy - .01, fz + .08], .64, .68, matAnillo);
      // patas metálicas finas sosteniendo el tobogán
      for (const [pt, py, pz] of [[s * 2.05, 1.9, 1.55], [s * 2.68, .65, 3.15]]) {
        poleIn(rg, [pt, 0, pz], [pt, py, pz], .035, '#8c928e');
      }
      col(Math.min(rt + s * 1.3 * RS, rt + s * 3.2 * RS) - .4, rw - 4.7 * RS, Math.max(rt + s * 1.3 * RS, rt + s * 3.2 * RS) + .4, rw - .1);
    }
    col(rt - 1.35 * RS, rw - 1.15 * RS, rt + 1.35 * RS, rw + 1.15 * RS);
    // hamacas: travesaño verde-amarillo, patas blancas
    const hamacas = (t, w) => {
      for (const s of [-2.1, 2.1]) for (const d of [-.9, .9]) poleIn(g, [t + s, 0, -(w + d)], [t + s, 2.5, -w], .05, '#e8e8e4');
      poleIn(g, [t - 2.2, 2.5, -w], [t + 2.2, 2.5, -w], .07, '#b8c83a');
      for (const s of [-1, 1]){ for (const d of [-.25, .25]) poleIn(g, [t + s + d, 2.5, -w], [t + s + d, .55, -w], .01, '#777777'); B(t + s, .5, w, .6, .05, .26, '#2a2a2a'); }
      col(t - 2.2, w - 1, t + 2.2, w + 1);
    };
    hamacas(258.5, 28); hamacas(243, 18.5);
    // trepador blanco (escalerita horizontal sobre dos caballetes) y caballito de resorte negro
    for (const s of [-1.1, 1.1]){ poleIn(g, [256 + s, 0, -16.6], [256 + s, 1.1, -17], .04, '#f2f2f0'); poleIn(g, [256 + s, 0, -17.4], [256 + s, 1.1, -17], .04, '#f2f2f0'); }
    for (const d of [-.25, .25]) poleIn(g, [254.6, 1.1, -(17 + d)], [257.4, 1.1, -(17 + d)], .035, '#f2f2f0');
    for (let k = 254.8; k < 257.4; k += .4) poleIn(g, [k, 1.1, -16.75], [k, 1.1, -17.25], .025, '#f2f2f0');
    col(254.6, 16.5, 257.4, 17.5);
    cylIn(g, 254, .25, -21, .12, .5, '#333333'); B(254, .5, 21, .35, .5, .8, '#1e1e1e'); B(254, .9, 21.3, .25, .3, .25, '#1e1e1e');
    // mesa roja con bancos
    B(244, .72, 28, 2.2, .08, 1, '#a8322a'); for (const s of [-.9, .9]) B(244 + s, 0, 28, .1, .72, .9, '#a8322a');
    for (const s of [-.95, .95]){ B(244, .42, 28 + s, 2.2, .06, .35, '#a8322a'); for (const e of [-.9, .9]) B(244 + e, 0, 28 + s, .08, .42, .08, '#a8322a'); }
    col(242.8, 26.8, 245.2, 29.2);
    for (const [t, w] of [[247, 15.4], [240, 15.4], [199, 34], [204, 34], [218, 34], [262, 13.7], [130, 13.7], [80, 13.7]]){ const [x, z] = P(t, w), [x2, z2] = P(t, w - 3); addBench(x, z, Math.atan2(x2 - x, z2 - z)); }
    for (const [t, w, s] of [[246.5, 31.5, 1.5], [263, 23, 1.4], [240, 25, 1.3], [203, 24, 1.5], [214, 19, 1.4], [199, 16, 1.3], [223, 31, 1.3]]){ const [x, z] = P(t, w); addTree(x, z, s, false, ARB); }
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
    poleIn(g, [296.6, 0, -13.4], [296.6, 7.5, -13.4], .045, '#e8e8e6'); B(297.15, 6.6, 13.4, 1.1, .7, .02, '#f4f4f4');   // mástil
  }

  // ---- entre el playón y la canchita: 9 árboles grandotes en ta-te-ti (3 × 3) y, a su sombra, entre ellos y las vías,
  //      las mesas de cemento y las parrillas de ladrillo
  {
    for (const t of [299.5, 305, 310.5]) for (const w of [16.5, 21.5, 26.5]){ const [x, z] = P(t, w); addTree(x, z, R(1.65, 1.9), false, ['#3f6a2c', '#4a7432', '#56803a']); }
    for (const t of [299, 305.5, 312]){
      const w = 30.2;
      B(t, 0, w, .4, .7, .4, '#a9a49a'); B(t, .7, w, 1.8, .08, 1, '#bab5ab');
      for (const s of [-1, 1]){ B(t, 0, w + s * .95, .3, .42, .3, '#a9a49a'); B(t, .42, w + s * .95, 1.8, .07, .32, '#bab5ab'); }
      col(t - .9, w - 1.1, t + .9, w + 1.1);
    }
    for (const t of [302.2, 308.8]){
      const w = 33.1;
      B(t, 0, w, 1.6, .95, .9, '#a65a40'); B(t, .95, w, 1.4, .06, .7, '#2a2a2a');          // parrilla: base de ladrillo y la grilla
      for (let k = -.6; k <= .6; k += .15) B(t + k, 1.0, w, .02, .02, .7, '#4a4a4a');
      B(t, .95, w + .4, 1.6, .7, .12, '#a65a40'); B(t - .55, 1.65, w + .35, .35, .9, .3, '#9a523a');   // respaldo y chimenea
      col(t - .8, w - .45, t + .8, w + .45);
    }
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

  // ---- lote con alambrado de palos (dibujo: celeste) en la punta oeste, de la calle casi hasta la vía; abierto donde
  //      entran y salen las huellas de tierra
  {
    const LT0 = 18, LT1 = 88, LW0 = 13.6, LW1 = 44.5, PALO = '#7a5f42';
    const lado = (a0, b0, a1, b1, gaps = []) => {                 // tramo recto de (t,w) a (t,w) con huecos [desde, hasta] (en metros)
      const L = Math.hypot(a1 - a0, b1 - b0), at = s => [a0 + (a1 - a0) * s / L, b0 + (b1 - b0) * s / L];
      let s0 = 0; const cortes = [...gaps.map(([p, q]) => [p, q]), [L, L]].sort((p, q) => p[0] - q[0]);
      for (const [g0, g1] of cortes){
        if (g0 - s0 > .5){
          const [ta, wa] = at(s0), [tb, wb] = at(g0);
          for (let s = s0; s <= g0 + .01; s += 3){ const [t, w] = at(Math.min(s, g0)); B(t, 0, w, .14, 1.35, .14, PALO); }
          B(tb, 0, wb, .16, 1.45, .16, PALO);
          for (const y of [.45, .8, 1.15]) poleIn(g, [ta, y, -wa], [tb, y, -wb], .008, '#6b6b6b');
          col(Math.min(ta, tb) - .08, Math.min(wa, wb) - .08, Math.max(ta, tb) + .08, Math.max(wa, wb) + .08);
          if (s0 > 0) B(ta, 0, wa, .16, 1.45, .16, PALO);
        }
        s0 = g1;
      }
    };
    lado(LT0, LW0, LT1, LW0);                                    // sobre el sendero (sin huecos)
    lado(LT0, LW1, LT1, LW1);                                    // del lado de la vía
    lado(LT0, LW0, LT0, LW1, [[4, 20]]);                         // punta del paso a nivel: entran las dos huellas
    lado(LT1, LW0, LT1, LW1, [[12, 26.5]]);                      // punta de la Estación: salen las huellas
  }

  // ---- DESCAMPADO del otro lado de las vías (dibujo: verde punteado): pasto, árboles y maleza en manchones, y la
  //      montaña de piedras junto al camino (es una rampa: ver RAMPS en game.js, la loma con piedras encima)
  {
    const manchas = [[24, 85, 3], [57, 88, 3], [85, 69, 4], [92, 87, 3], [105, 84, 3], [112, 94, 4], [130, 98, 3], [144, 120, 4], [137, 59, 3]];   // manchas rojas del dibujo
    for (const [t0, w0, n] of manchas){
      for (let k = 0; k < n; k++){ const t = t0 + R(-5, 5), w = w0 + R(-5, 5); if (cercaRuta(t, w, 3)) continue; const [x, z] = P(t, w); addTree(x, z, R(1, 1.6), false, ['#4a6a2e', '#5a7a36', '#6b7f3e', '#7d8746']); }
      for (let k = 0; k < n * 3; k++){ const t = t0 + R(-8, 8), w = w0 + R(-8, 8); if (cercaRuta(t, w, 2.5)) continue; const [x, z] = P(t, w); addBush(x, z, R(.9, 1.8)); }
    }
    // maleza pegada a la vía de este lado (punta oeste) y del lado de las casillas
    for (let k = 0; k < 22; k++){ const t = R(78, 96), w = R(46, 49.5); const [x, z] = P(t, w); addBush(x, z, R(.9, 1.6)); }
    for (let k = 0; k < 7; k++){ const t = R(79, 95), w = R(47, 49); const [x, z] = P(t, w); addTree(x, z, R(.9, 1.3), false, ARB); }
    for (let k = 0; k < 30; k++){ const t = R(133, 160), w = R(40, 49); if (cercaRuta(t, w, 2.5) || (t > 169 && t < 175)) continue; const [x, z] = P(t, w); addBush(x, z, R(.9, 1.6)); }
    for (const [t, w] of [[135, 45.5], [139, 41.5], [141, 47], [146, 43.5], [151, 46.5], [154, 40.8], [157, 44.2]]){ if (cercaRuta(t, w, 2.8)) continue; const [x, z] = P(t, w); addTree(x, z, R(1.1, 1.5), false, ARB); }
    // piedras sueltas arriba y alrededor de la loma (la loma en sí, con su física, está en game.js)
    const PIE = ['#8d8a83', '#9b978e', '#7d7a73', '#a8a399', '#6f6b64'];
    for (let k = 0; k < 70; k++){
      const u = R(-1, 19.5), v = R(-8.5, 8.5), sz = R(.25, .75);
      const fu = u < 9 ? u / 9 : u < 11.5 ? 1 : 1 - (u - 11.5) / 8, fv = Math.abs(v) < 3.5 ? 1 : 1 - (Math.abs(v) - 3.5) / 6;
      const h = 3.2 * Math.max(0, Math.min(fu, fv)); if (h <= 0 && R(0, 1) < .6) continue;
      const t = 142 + v * .0 + 0, w = 66 + u;                          // la loma sube hacia la calle del descampado (eje = w)
      Bc(t + v, Math.max(0, h - sz * .35) + sz / 2, w, sz * R(1, 1.6), sz, sz * R(1, 1.5), PIE[k % PIE.length], R(-.3, .3), R(-.3, .3));
    }
    // vista desde la Plaza del Inmigrante (Street View): arco de fútbol del lado del Semillero y, del lado del
    // cementerio, otro arco de fútbol con los palos que siguen para arriba como uno de rugby; árboles contra la calle
    // (Maipú) y la torre de electricidad de hormigón (dos postes con crucetas y aisladores) con su línea
    {
      const AW = 108, BL = '#f4f4f2';
      const arcoD = (e, s, rugby) => {                                  // s: hacia dónde queda la cancha
        for (const d of [-3.66, 3.66]){ B(e, 0, AW + d, .14, rugby ? 9.5 : 2.44, .14, BL); col(e - .12, AW + d - .12, e + .12, AW + d + .12); }
        B(e, 2.38, AW, .14, .14, 7.46, BL);
        for (const d of [-3.66, 3.66]) poleIn(g, [e, 2.4, -(AW + d)], [e - s * 1.6, 0, -(AW + d)], .04, '#e6e6e4');
        quad(Math.min(e, e + s * 7), AW - 4.5, Math.max(e, e + s * 7), AW + 4.5, .058, '#a8966a');   // pasto gastado en el arco
      };
      arcoD(72, -1, false);                                             // hacia el Semillero, a unos 42 m del otro
      arcoD(30, 1, true);                                               // lado del cementerio (con palos de rugby)
      // línea eléctrica a lo largo de la calle: postes simples y la torre doble
      const HORM = '#b9b3a6', LW = 131, TT = 42, HT = 9.6;
      const cruceta = (t, w) => {
        B(t, HT - .3, w, .3, .22, 3.4, HORM);
        for (const d of [-1.3, 0, 1.3]) for (let k = 0; k < 3; k++) B(t, HT - .08 + k * .1, w + d, .2, .07, .2, '#5a3a2e');
      };
      for (const t of [12, 76, 110, 142, 170]){ B(t, 0, LW, .3, HT, .3, HORM); cruceta(t, LW); col(t - .2, LW - .2, t + .2, LW + .2); }
      for (const d of [-.85, .85]){ B(TT, 0, LW + d, .4, HT + .3, .4, HORM); col(TT - .25, LW + d - .25, TT + .25, LW + d + .25); }
      B(TT, 6, LW, .32, .3, 2.1, HORM); B(TT, 3.1, LW, .34, .34, 2.1, HORM);                       // travesaños
      B(TT - .7, 3.1, LW, 1.4, .3, .5, HORM); B(TT, .5, LW, .6, .5, 2.6, HORM);                  // ménsula y base
      cruceta(TT, LW);
      for (const t of [TT - .55, TT + .55]) for (const d of [-1.4, 1.4]) for (let k = 0; k < 4; k++) B(t, HT - 1.1 + k * .1, LW + d, .22, .07, .22, '#5a3a2e');
      const postes = [12, TT, 76, 110, 142, 170];
      for (let i = 1; i < postes.length; i++) for (const d of [-1.3, 0, 1.3])
        poleIn(g, [postes[i - 1], HT + .2, -(LW + d)], [postes[i], HT + .2, -(LW + d)], .018, '#2a2a2a');
      // árboles contra la calle
      for (let t = 14; t < 168; t += R(7.5, 10.5)){
        const w = (t < 38 ? 132.8 : 134.2) + R(-.6, .5); if (cercaRuta(t, w, 4) || postes.some(p => Math.abs(p - t) < 3)) continue;
        const [x, z] = P(t, w); addTree(x, z, R(1.1, 1.6), false, ARB);
      }
    }
    // vereda de cemento (Street View): sale de la esquina del parque sobre Chacabuco, pasa el paso a nivel al costado de la
    // calle, sigue por todo el costado del descampado y por Maipú hasta enfrente de la Plaza de los Inmigrantes, donde baja
    // a la calle y se termina; con faroles naranjas del lado de adentro y el brazo hacia la calle
    {
      const VER = [[11.95, 11.35], [9.5, 12.5], [8.1, 15], [8.1, 126.5], [9.3, 131], [12.5, 134.4], [16, 136.2], [31, 136.5], [33.5, 138.2], [34.5, 139.8]];
      flat.ribbon(VER.map(p => P(...p)), 1.8, .078, '#c9c4b8');
      for (const w of [27, 40, 68, 92, 116]) farol(9.6, w, 1, -1);
      farol(24, 134.6, -1);
    }

    // ---- esquina de 25 de Mayo y Bv. Ferrocarril (Street View, del lado de atrás de la vía): todo lo que se ve en las fotos
    //      la calle del paso a nivel corre por t ≈ 0..4,5; acá van la zanja con borde de ladrillo, la boca de tierra con su
    //      alcantarilla, carteles, el farol alto de la esquina, los rieles viejos que cruzan la calle con la cruz de San
    //      Andrés, los montículos de tierra del lote y la línea eléctrica a lo largo de la calle
    {
    const LAD = '#9c5a43', ZAN = '#56623a', HOR = '#a19d93', BL = '#f2f2ee';
    // zanja a lo largo de la calle (lado del parque, con borde de ladrillo) y del lado del descampado
    for (const [w0, w1, lad] of [[12.6, 13.6, true], [20.4, 45, true], [61.5, 126, false]]){
      quad(5, w0, 6.4, w1, .057, ZAN); quad(5.25, w0 + .3, 6.15, w1 - .3, .059, '#46512f');
      if (lad){ B(6.55, 0, (w0 + w1) / 2, .3, .3, w1 - w0, LAD); for (let w = w0 + .5; w < w1; w += .6) B(6.55, .13, w, .31, .025, .02, '#7d4535'); }
    }
    // zanja de Chacabuco en la esquina, con el caño de la alcantarilla donde la cruza la vereda
    quad(4.3, 5.6, 10.8, 7.4, .057, ZAN); quad(4.6, 5.9, 10.5, 7.1, .059, '#46512f');
    B(10.9, 0, 6.5, .3, .55, 1.9, HOR); B(10.74, .08, 6.5, .03, .38, .38, '#2a2a26');
    // boca de tierra de la entrada (la huella sale derecho de la calle hacia el tanque) y su alcantarilla con cabezales
    quad(3.5, 13.6, 7, 20.4, .062, '#ad9c7e');
    for (const w of [13.4, 20.6]){ B(5.7, 0, w, 1.8, .45, .3, HOR); }
    // cartel redondo de velocidad máxima 20 (a la izquierda de la entrada, mirando a la calle)
    {
      const t = 4.45, w = 22.2;
      B(t, 0, w, .07, 2.3, .07, '#9a9a9a');
      cylIn(g, t - .05, 2.3, -w, .4, .03, '#c8202a', Math.PI / 2); cylIn(g, t - .07, 2.3, -w, .32, .03, BL, Math.PI / 2);
      signIn(g, '20', t - .09, 2.3, -w, .44, .3, BL, '#111111', -Math.PI / 2);
      signIn(g, '20', t + .01, 2.3, -w, .44, .3, '#cfcfcf', '#cfcfcf', Math.PI / 2);
    }
    // carteles de flechas (chevrones blancos con flechas negras) sobre dos patas, mirando a la calle
    const chevron = (t, w, ancho, alto, conFlecha) => {
      for (const d of [-ancho * .32, ancho * .32]) B(t + .06, 0, w + d, .08, 1.5, .08, BL);
      B(t + .06, 1.5, w, .05, alto + .08, ancho + .08, '#1c1c1c');
      signIn(g, '<<  >>', t, 1.5 + alto / 2 + .04, -w, ancho, alto, BL, '#111111', -Math.PI / 2);
      if (conFlecha) signIn(g, '<———>', t, 1.5 + alto + .25, -w, ancho * .9, .3, BL, '#111111', -Math.PI / 2), B(t + .06, 1.5 + alto + .1, w, .05, .34, ancho * .92, '#1c1c1c');
    };
    chevron(4.4, 24.2, .55, .4, false);
    chevron(4.4, 27.6, 1.15, .6, true);
    // cartel verde de dirección (dos patas, letras blancas y flecha)
    for (const d of [-.45, .45]) B(4.5, 0, 26 + d, .07, 1.6, .07, '#8f9396');
    B(4.56, 1.6, 26, .04, .62, 1.24, '#e8e8e8');
    signIn(g, 'PREDIO FFCC  →', 4.52, 1.91, -26, 1.2, .58, '#1f6b3a', '#ffffff', -Math.PI / 2);
    // cartel de la esquina con los nombres de las calles (chapas azules)
    {
      const t = 4.7, w = 5.1;
      B(t, 0, w, .07, 2.9, .07, '#2c3a6e');
      signIn(g, 'BV. FERROCARRIL', t + .45, 2.75, -(w - .04), 1, .2, '#24346f', '#ffffff', 0);
      signIn(g, 'BV. FERROCARRIL', t + .45, 2.75, -(w + .04), 1, .2, '#24346f', '#ffffff', Math.PI);
      signIn(g, '25 DE MAYO', t - .04, 2.5, -(w + .45), 1, .2, '#24346f', '#ffffff', -Math.PI / 2);
      signIn(g, '25 DE MAYO', t + .04, 2.5, -(w + .45), 1, .2, '#24346f', '#ffffff', Math.PI / 2);
    }
    // cartel de paso a nivel (triángulo con la locomotora) sobre Chacabuco, del otro lado de la calle, para los que vienen
    {
      const t = 26, w = -5.6, y = 2.25, L = 1;
      B(t, 0, w, .07, y - .45, .07, '#9a9a9a');
      B(t - .04, y - .27, w, .02, .05, .7, BL); B(t - .04, y - .1, w, .02, .25, .5, BL); B(t - .04, y + .1, w, .02, .2, .3, BL);
      for (const [a, dy, dw] of [[0, -.43, 0], [Math.PI / 3, .03, -.27], [-Math.PI / 3, .03, .27]]) Bc(t - .06, y + dy, w + dw, .04, .09, L, '#c8202a', a);
      B(t - .08, y - .2, w, .02, .16, .3, '#1c1c1c'); B(t - .08, y - .05, w + .08, .02, .14, .1, '#1c1c1c');   // locomotora
    }
    // farol alto de la esquina (columna naranja con el brazo largo curvo sobre la calle)
    const farolAlto = (t, w, colr) => {
      poleIn(g, [t, 0, -w], [t, 8.2, -w], .09, colr);
      poleIn(g, [t, 8.2, -w], [t - .7, 9.1, -w], .06, colr); poleIn(g, [t - .7, 9.1, -w], [t - 3.2, 9.6, -w], .05, colr);
      B(t - 3.4, 9.42, w, .7, .2, .32, '#3a3a3a'); B(t - 3.4, 9.4, w, .55, .03, .24, '#fff2d8');
      B(t - .13, 3.4, w, .14, .32, .22, '#e8e8e8');
      const [lx, lz] = P(t - 3.4, w); lampSpots.push([lx, lz, 0, -U[0], -U[1]]); col(t - .12, w - .12, t + .12, w + .12);
    };
    farolAlto(6.95, 14.3, '#d0552a');
    farolAlto(6.95, 29.4, '#8e9094');                               // el gris de la foto del paso a nivel
    // cruz de San Andrés junto a la calle, antes de las vías
    {
      const ct = 6.95, cw = 43.4;
      B(ct, 0, cw, .08, 2.6, .08, '#8e9094');
      for (const a2 of [Math.PI / 5, -Math.PI / 5]) Bc(ct - .06, 2.85, cw, .03, .2, 1.25, BL, a2);
    }
    // montículos de tierra dentro del lote (los que se ven detrás del alambrado)
    {
      const geo = new THREE.SphereGeometry(1, 10, 6), mat = new THREE.MeshLambertMaterial({ color: '#7a6448' });
      for (const [t, w, st, h, sw] of [[21, 38.4, 2.6, .95, 1.7], [26.5, 39.8, 2.2, 1.1, 1.6], [32.5, 40.6, 2.8, .9, 1.5], [39.5, 40.2, 2.3, 1.05, 1.6], [46, 41, 2.6, .85, 1.4]]){
        if (cercaRuta(t, w, 3)) continue;
        const m = new THREE.Mesh(geo, mat); m.position.set(t, 0, -w); m.scale.set(st, h, sw); m.castShadow = m.receiveShadow = true; g.add(m);
        col(t - st * .7, w - sw * .7, t + st * .7, w + sw * .7);
      }
    }
    // línea eléctrica a lo largo de la calle del paso a nivel (postes de madera, del lado de afuera de la vereda)
    {
      const PW = [10, 40.5, 70, 100, 126], H = 8;
      for (const w of PW){ B(6.95, 0, w, .26, H, .26, '#6b5a45'); B(6.95, H - .4, w, .2, .14, 1.6, '#6b5a45'); col(6.82, w - .13, 7.08, w + .13); }
      for (let i = 1; i < PW.length; i++) for (const d of [-.7, .7]) poleIn(g, [6.95, H - .3, -(PW[i - 1] + d)], [6.95, H - .3, -(PW[i] + d)], .016, '#2a2a2a');
    }
    }
    mapLabels.push([...P(150, 100), 'Descampado']);
  }

  // ---- letras PEYRANO junto a la Estación / Casa de la Cultura (video de la Comuna, nov. 2025): del lado de la vía, a la
  //      altura del edificio, un poco giradas mirando en diagonal hacia la derecha. Base blanca con cantero de tierra roja;
  //      cada letra de un color del arcoíris, pintada con soles, corazones, flores y firuletes (diseño de Emilio Ferrero,
  //      pintado por Adriana Luporini). Se arman en su propio grupo girado.
  {
    const K = .74, TC = 185.2, WC = 41.6, GIRO = .3;
    const [cx, cz] = P(TC, WC), th = RY + GIRO, gl = group(cx, cz, th);
    const Lw = (x, z) => [cx + x * Math.cos(th) + z * Math.sin(th), cz - x * Math.sin(th) + z * Math.cos(th)];
    const PASO = 1.62 * K, s = .3 * K, DEP = .34 * K, Y0 = .5, HL = 1.95 * K, AL = 1.3 * K, LARGO = 7 * PASO - (PASO - AL);
    const x0 = -LARGO / 2;
    { const a = Lw(x0 - .9, -1.4), b = Lw(-x0 + .9, -1.4), c = Lw(-x0 + .9, 1.4), d = Lw(x0 - .9, 1.4); flat.quad(a, b, c, d, .062, '#9b4a36'); }   // cantero
    bx(gl, 0, 0, 0, LARGO + .7, Y0, 1, '#f2f2ee'); bx(gl, 0, Y0, 0, LARGO + .78, .05, 1.06, '#e2e2dc');                      // base blanca
    colLocal(gl, -LARGO / 2 - .35, -.5, LARGO / 2 + .35, .5);
    const xk = k => x0 + k * PASO;
    const L = (k, c) => ({
      r: (u0, v0, u1, v1) => bx(gl, xk(k) + (u0 + u1) * K / 2, Y0 + v0 * K, 0, (u1 - u0) * K, (v1 - v0) * K, DEP, c),
      d: (u0, v0, u1, v1) => boxIn(gl, xk(k) + (u0 + u1) * K / 2, Y0 + (v0 + v1) * K / 2, 0, Math.hypot(u1 - u0, v1 - v0) * K + s * .6, s, DEP, c, 0, Math.atan2(v1 - v0, u1 - u0)),
    });
    const COL = ['#e2262b', '#ef5a2a', '#f2cf1d', '#2fa84f', '#2f7fd6', '#8f8fe0', '#8e3fae'], S = .3, H = 1.95, A = 1.3;
    { const { r } = L(0, COL[0]); r(0, 0, S, H); r(0, H - S, A, H); r(0, .95, A, .95 + S); r(A - S, .95, A, H); }                        // P
    { const { r } = L(1, COL[1]); r(0, 0, S, H); r(0, H - S, A, H); r(0, .82, A - .2, .82 + S); r(0, 0, A, S); }                          // E
    { const { r, d } = L(2, COL[2]); r(A / 2 - S / 2, 0, A / 2 + S / 2, 1.05); d(A / 2, 1.05, .12, H - .1); d(A / 2, 1.05, A - .12, H - .1); }   // Y
    { const { r, d } = L(3, COL[3]); r(0, 0, S, H); r(0, H - S, A, H); r(0, .95, A, .95 + S); r(A - S, .95, A, H); d(.55, .95, A - .12, .1); }   // R
    { const { r, d } = L(4, COL[4]); d(.12, .08, A / 2, H - .1); d(A - .12, .08, A / 2, H - .1); r(.32, .62, A - .32, .62 + S * .9); }         // A
    { const { r, d } = L(5, COL[5]); r(0, 0, S, H); r(A - S, 0, A, H); d(S / 2 + .05, H - .12, A - S / 2 - .05, .12); }                        // N
    { const { r } = L(6, COL[6]); r(0, .25, S, H - .25); r(A - S, .25, A, H - .25); r(.2, 0, A - .2, S); r(.2, H - S, A - .2, H);
      for (const [u, v] of [[.12, .16], [A - .12, .16], [.12, H - .16], [A - .12, H - .16]]) boxIn(gl, xk(6) + u * K, Y0 + v * K, 0, .32 * K, .32 * K, DEP, COL[6], 0, Math.PI / 4); }   // O
    // pintura: dibujos claros en el frente de cada letra (mirando a la calle)
    const zf = DEP / 2 + .012, CREMA = '#f4e9cf';
    const dib = (k, u, v, sz, c, rot = 0) => boxIn(gl, xk(k) + u * K, Y0 + v * K, zf, sz * K, sz * K, .02, c, 0, rot);
    dib(0, .15, 1.55, .26, '#f6d02a', Math.PI / 4); dib(0, .15, 1.55, .12, '#2a2a2a');                    // P: sol con carita
    const flores = [[0, .15, .55], [1, .15, 1.2], [1, .9, .97], [2, A / 2, .45], [3, .15, .5], [3, 1.0, 1.4], [4, A / 2, .75], [5, .15, 1.3], [5, A - .15, .6], [6, .15, 1.0], [6, A - .15, 1.25]];
    for (let k = 0; k < 7; k++){
      for (let i = 0; i < 5; i++) dib(k, k === 2 || k === 4 ? A / 2 : .15, .2 + i * .36, .07, CREMA);    // firulete del palo
      for (const [kk, u, v] of flores) if (kk === k){
        for (let a = 0; a < 5; a++) dib(k, u + Math.cos(a * 1.257) * .07, v + Math.sin(a * 1.257) * .07, .06, ['#f6d02a', '#ffffff', '#f19ac2', '#7fd0f0'][(k + a) % 4]);
        dib(k, u, v, .05, '#e2262b');
      }
    }
    for (const [k, u, v] of [[2, A / 2, 1.25], [4, A / 2, 1.3], [6, .15, .55]]){                         // corazones
      dib(k, u - .05, v + .04, .09, '#e8463c', Math.PI / 4); dib(k, u + .05, v + .04, .09, '#e8463c', Math.PI / 4); dib(k, u, v - .02, .11, '#e8463c', Math.PI / 4);
    }
    mapLabels.push([cx, cz, 'Letras PEYRANO']);
  }

  // ---- chacra de la esquina de 25 de Mayo y la RP 26-S (Street View: a la izquierda del camino de tierra al cementerio).
  //      Coordenadas de MUNDO (las construcciones van derechas con la grilla, como las huellas de Overture). El galpón
  //      grande de ladrillo es GALP26 (oeste_ferrocarril_rural.js); acá: casilla de ladrillo, galpón de bloques con su
  //      tinglado, galpón de chapa, tanque de agua con antena, silo con chimango, ruedas de carro, zanja con alcantarilla,
  //      alambrado con tranqueras y la hilera de plátanos sobre la RP 26-S desde la esquina
  {
    const OX = -510, OZ = 105, gw = group(OX, OZ);
    const Wb = (x, y, z, sx, sy, sz, c, rx = 0, rz = 0) => bx(gw, x - OX, y, z - OZ, sx, sy, sz, c, rx, rz);       // base en y
    const Wc = (x, y, z, sx, sy, sz, c, rx = 0, rz = 0) => boxIn(gw, x - OX, y, z - OZ, sx, sy, sz, c, rx, rz);   // centrada
    const colW = (x0, z0, x1, z1) => colLocal(gw, x0 - OX, z0 - OZ, x1 - OX, z1 - OZ);
    const caño = (a, b, r, c) => poleIn(gw, [a[0] - OX, a[1], a[2] - OZ], [b[0] - OX, b[1], b[2] - OZ], r, c);
    const cil = (x, y, z, r, h, c) => cylIn(gw, x - OX, y, z - OZ, r, h, c);
    const fq = (x0, z0, x1, z1, y, c) => flat.quad([x0, z0], [x1, z0], [x1, z1], [x0, z1], y, c);
    const LADR = '#9c5a43', JUNTA = '#7d4535', BLOQ = '#b3ada0', CHAPA = '#a3a7a8', POSTE = '#7a6448', ALAM = '#8f8f8a';
    // borde oeste del asfalto: 25 de Mayo (x = −487,5, 9 m) y, al norte de la esquina, la calle del paso a nivel en diagonal
    const xe = z => z >= 96.8 ? -492.1 : -488.3 + (96.8 - z) * 0.3144 - 4.7;
    ruralExcl.push([-531, 70, -489, 131]);

    // zanja a lo largo de la calle con la alcantarilla de la entrada (cabezales de hormigón) y el camino de cemento
    for (let z = 72; z < 126; z += 1){
      if (z + 1 > 100.2 && z < 103.8) continue;
      flat.quad([xe(z) - .4, z], [xe(z + 1) - .4, z + 1], [xe(z + 1) - 2.4, z + 1], [xe(z) - 2.4, z], .057, '#56623a');
      flat.quad([xe(z) - .8, z], [xe(z + 1) - .8, z + 1], [xe(z + 1) - 2, z + 1], [xe(z) - 2, z], .059, '#46512f');
    }
    for (const z of [100, 103.9]){ Wb(xe(z) - 1.4, 0, z, 2.4, .5, .3, '#a19d93'); colW(xe(z) - 2.6, z - .15, xe(z) - .2, z + .15); }
    fq(-504, 100.4, xe(102), 103.6, .072, '#bdb8ac');
    fq(-507, 99.2, -500.5, 108.2, .066, '#a89676');                                     // patio de tierra
    fq(-506.7, 86, -503.5, 99.2, .066, '#a89676');                                      // frente del galpón grande

    // alambrado sobre la calle (postes de madera, tres hilos) con la tranquera de caño abierta y la de tablas blancas
    const XF = z => xe(z) - 3;
    const tramo = (z0, z1) => {
      let prev = null;
      for (let z = z0; z <= z1 + .01; z += 3){
        const zz = Math.min(z, z1), x = XF(zz);
        Wb(x, 0, zz, .14, 1.4, .14, POSTE); colW(x - .1, zz - .1, x + .1, zz + .1);
        if (prev) for (const y of [.5, .85, 1.2]) caño([prev[0], y, prev[1]], [x, y, zz], .012, ALAM);
        prev = [x, zz];
        if (zz === z1) break;
      }
    };
    tramo(79, 99.8); tramo(104.2, 126);
    { const x = XF(99.8);                                                               // tranquera de caño, abierta hacia adentro
      for (const y of [.35, .75, 1.15]) caño([x, y, 99.8], [x - 3.2, y, 100.4], .035, '#c9c9c4');
      caño([x, .35, 99.8], [x - 3.2, 1.15, 100.4], .03, '#c9c9c4'); caño([x - 3.2, .3, 100.4], [x - 3.2, 1.2, 100.4], .035, '#c9c9c4'); }
    { const x = XF(104.2) - .35;                                                         // tranquera de tablas blancas apoyada
      for (let k = 0; k < 5; k++) Wc(x, .3 + k * .25, 105.3, .05, .12, 1.9, '#ecebe6', 0, -.08);
      for (const dz of [-.9, 0, .9]) Wc(x, .85, 105.3 + dz, .06, 1.3, .1, '#ecebe6', 0, -.08); }

    // casilla de ladrillo con la puerta blanca hacia la calle
    { const x0 = -502.8, x1 = -498, z0 = 95, z1 = 98.8, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      Wb(cx, 0, cz, x1 - x0, 2.7, z1 - z0, LADR); Wb(cx, 2.7, cz, x1 - x0 + .25, .14, z1 - z0 + .25, '#86817a');
      for (let y = .3; y < 2.7; y += .45) Wb(x1 + .01, y, cz, .02, .03, z1 - z0, JUNTA);
      Wb(x1 + .02, 0, cz + .7, .05, 2, .85, '#eeeeea'); Wb(x1 + .04, 1, cz + .38, .03, .08, .04, '#555555');
      colW(x0, z0, x1, z1); }

    // galpón de bloques de cemento (techo a dos aguas): ventana de vidrios y portón hacia la calle, extractor en el techo
    { const x0 = -511, x1 = -503, z0 = 108.5, z1 = 116.5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = 3.4;
      Wb(cx, 0, cz, x1 - x0, H, z1 - z0, BLOQ); Wb(cx, 0, cz, x1 - x0 + .06, .35, z1 - z0 + .06, '#9a958a');
      gableIn(gw, cx - OX, H, cz - OZ, x1 - x0 + .6, 1.5, z1 - z0 + .6, '#a9adb0');
      Wb(x1 + .02, 1.5, z0 + 2.2, .05, 1.05, 2.4, '#2f3a40');                            // ventana
      for (let k = -1; k <= 1; k++) Wb(x1 + .05, 1.5, z0 + 2.2 + k * .6, .03, 1.05, .05, '#8a8f8c');
      Wb(x1 + .05, 2.02, z0 + 2.2, .03, .05, 2.4, '#8a8f8c');
      Wb(x1 + .02, 0, z1 - 2.4, .05, 2.6, 2.7, '#dcd6c8');                                // portón (persiana) con manchas rojas
      for (let y = .2; y < 2.6; y += .22) Wb(x1 + .05, y, z1 - 2.4, .02, .03, 2.7, '#b9b2a2');
      Wb(x1 + .06, .2, z1 - 2.9, .02, .8, .9, '#b5503a');
      cil(cx, H + 1.7, cz, .32, .6, '#c9ccce'); cil(cx, H + 2.05, cz, .4, .1, '#b9bcbe');  // extractor
      caño([x1 + .15, 0, z0 + .2], [x1 + .15, H, z0 + .2], .06, '#c8c6c0');                // caño de bajada
      Wb(x1 + 1.6, 0, z0 + .6, 1.4, .45, .6, '#a19d93');                                  // bloque de hormigón suelto
      colW(x0, z0, x1, z1); }

    // tinglado de chapa sobre postes (al fondo del galpón de bloques) con tanque blanco y tarimas
    { const x0 = -524, x1 = -511.5, z0 = 108, z1 = 121, H = 4.3;
      for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]){ caño([x, 0, z], [x, H, z], .09, '#6e7073'); colW(x - .1, z - .1, x + .1, z + .1); }
      for (const z of [z0, z1]) Wb((x0 + x1) / 2, H - .25, z, x1 - x0, .25, .15, '#6e7073');
      Wb((x0 + x1) / 2, H, (z0 + z1) / 2, x1 - x0 + .8, .1, z1 - z0 + .8, '#8d9296', 0, 0);
      cil(-514, 1, 111, .9, 2, '#e9e9e4');
      for (const [x, z] of [[-518, 110], [-520, 110], [-518, 118.5]]) Wb(x, 0, z, 1.2, .15, 1, '#a07a4e'); }

    // galpón de chapa con el frente de ladrillo
    { const x0 = -527, x1 = -512.5, z0 = 100.5, z1 = 107.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = 4.1;
      Wb(cx, 0, cz, x1 - x0, H, z1 - z0, CHAPA);
      for (let x = x0 + .4; x < x1; x += .45) Wb(x, 0, z1 + .01, .05, H, .02, '#8f9394');
      Wb(x1 + .1, 0, cz, .2, H, z1 - z0, LADR);
      gableIn(gw, cx - OX, H, cz - OZ, x1 - x0 + .6, 1.2, z1 - z0 + .6, '#b2a58a');
      Wb(x0 + 4, 0, z1 + .03, 3.5, 3.2, .05, '#5f6366');
      colW(x0, z0, x1 + .2, z1); }

    // tanque de agua sobre torre de hierro reticulada, con antena arriba
    { const x = -509.5, z = 104, H = 9;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]){ caño([x + sx * 1.1, 0, z + sz * 1.1], [x + sx * .6, H, z + sz * .6], .06, '#8a8c8e'); colW(x + sx * 1.1 - .1, z + sz * 1.1 - .1, x + sx * 1.1 + .1, z + sz * 1.1 + .1); }
      for (let y = 1.5; y < H; y += 2.5){ const a = 1.1 - .5 * y / H, b = 1.1 - .5 * Math.min(H, y + 2.5) / H;
        for (const [p, q] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]){
          caño([x + p[0] * a, y, z + p[1] * a], [x + q[0] * a, y, z + q[1] * a], .03, '#8a8c8e');
          caño([x + p[0] * a, y, z + p[1] * a], [x + q[0] * b, Math.min(H, y + 2.5), z + q[1] * b], .02, '#8a8c8e'); } }
      Wb(x, H, z, 1.6, .12, 1.6, '#8a8c8e');
      cil(x, H + 1, z, 1.05, 1.9, '#b9b3a3'); cil(x, H + 2, z, .7, .2, '#a39d8e');
      caño([x, H + 2, z], [x, H + 5, z], .04, '#9a9a9a');
      for (const y of [H + 3.6, H + 4.3]) caño([x - .7, y, z], [x + .7, y, z], .02, '#9a9a9a');
      caño([x + .6, H, z], [x + .6, .5, z - 1.4], .05, '#7c7e80'); }

    // silo con fondo cónico rojo sobre patas y el chimango (sinfín naranja) apoyado
    { const x = -505.5, z = 121.5, r = 1.7;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]){ caño([x + sx * 1.2, 0, z + sz * 1.2], [x + sx * 1.2, 2.4, z + sz * 1.2], .07, '#7d7f81'); colW(x + sx * 1.2 - .1, z + sz * 1.2 - .1, x + sx * 1.2 + .1, z + sz * 1.2 + .1); }
      const cono = (y, rr, h, c, abajo) => { const m = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 16), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x - OX, y, z - OZ); if (abajo) m.rotation.x = Math.PI; m.castShadow = true; gw.add(m); };
      cono(2.4 + .8, r, 1.6, '#c8382c', true);
      cil(x, 4 + 1.8, z, r, 3.6, '#b8bcbf');
      for (let y = 4.3; y < 7.6; y += .6) cil(x, y, z, r + .02, .05, '#9ea3a6');
      cono(7.6 + .55, r + .1, 1.1, '#aeb2b5', false);
      caño([x + 6.5, .6, z + 3.5], [x + .3, 8.3, z + .2], .18, '#c0632a');              // chimango
      caño([x + 4.2, 0, z + 2.3], [x + 4.2, 3.4, z + 2.3], .06, '#c0632a');
      cil(x + 6.5, .35, z + 3.2, .35, .15, '#2a2a2a'); cil(x + 6.5, .35, z + 3.9, .35, .15, '#2a2a2a'); }

    // ruedas de carro viejas apoyadas al lado del patio
    { const geoR = new THREE.TorusGeometry(.75, .045, 6, 20), matR = new THREE.MeshLambertMaterial({ color: '#4a4038' });
      for (const [x, z, inc] of [[-504.8, 99.3, .1], [-503.3, 99.4, -.12]]){
        const m = new THREE.Mesh(geoR, matR); m.position.set(x - OX, .78, z - OZ); m.rotation.z = inc; gw.add(m);
        for (let k = 0; k < 6; k++) Wc(x, .78, z, 1.45, .04, .04, '#5a4e44', 0, inc + k * Math.PI / 6);
        cil(x, .78, z, .12, .12, '#3a332d'); } }

    // galpón grande: alero de chapa del lado oeste con la tolva roja y un acoplado
    { const x0 = -525.6, x1 = -521.75, z0 = 85, z1 = 96;
      for (const z of [z0, (z0 + z1) / 2, z1]){ caño([x0, 0, z], [x0, 3.3, z], .08, '#6e7073'); colW(x0 - .1, z - .1, x0 + .1, z + .1); }
      Wc((x0 + x1) / 2, 3.7, (z0 + z1) / 2, x1 - x0 + .6, .1, z1 - z0 + .4, '#9aa0a3', 0, -.2);
      cil(-523.6, 1.6, 89, .85, 1.4, '#c8382c');
      for (const sx of [-1, 1]) caño([-523.6 + sx * .6, 0, 89], [-523.6 + sx * .6, 1, 89], .05, '#555555');
      Wb(-523.6, .5, 93, 1.8, .9, 2.6, '#c8382c'); cil(-523.6, .35, 92, .35, .2, '#222222'); }

    // hilera de plátanos sobre la RP 26-S desde la esquina (la de más adelante está en oeste_ferrocarril_rural.js)
    // y el alambrado de ese lado hasta donde arranca el otro (corrido, sin entrada desde la ruta de tierra)
    { const S26 = [-478.9, 66.9], u = [-0.9505, -0.3109], n = [-0.3109, 0.9505];
      const q = (d, t) => [S26[0] + u[0] * d + n[0] * t, S26[1] + u[1] * d + n[1] * t];
      const PLAT = ['#b08a3e', '#a5773a', '#93a04a', '#8aa552', '#b5733e'];
      for (const d of [9.5, 15, 20.5]){ const [x, z] = q(d, 10); addTree(x, z, R(1.3, 1.55), false, PLAT); }
      // el senderito al cementerio arranca en la calle de cemento: puentecito con barandas de caño sobre la zanja
      flat.ribbon([q(7.4, 12.6), q(18.6, 12.6)], 1.9, .074, '#a8825a');
      flat.ribbon([q(3.9, 12.6), q(7.6, 12.6)], 2.3, .1, '#c9c6bd');
      for (const s of [-1.2, 1.2]){
        let pv = null;
        for (const d of [4.2, 5.8, 7.4]){ const [x, z] = q(d, 12.6 + s); caño([x, 0, z], [x, 1.05, z], .04, '#8d8f8c'); colW(x - .08, z - .08, x + .08, z + .08); if (pv) caño([pv[0], 1.05, pv[1]], [x, 1.05, z], .035, '#8d8f8c'); pv = [x, z]; }
      }
      for (const d of [4.6, 7]){ const [x, z] = q(d, 12.6); Wc(x, .22, z, .35, .44, 2.6, '#a19d93', 0, 0).rotation.y = Math.atan2(-u[1], u[0]); }
      let prev = null;
      for (let d = 7; d <= 40.01; d += 3.2){
        const [x, z] = q(d, 14.8);
        Wb(x, 0, z, .14, 1.35, .14, POSTE); colW(x - .1, z - .1, x + .1, z + .1);
        if (prev) for (const y of [.5, .85, 1.2]) caño([prev[0], y, prev[1]], [x, y, z], .012, ALAM);
        prev = [x, z];
      } }
  }

  // ---- carteles amarillos (niños jugando y lomo de burro a 50 m) sobre la vereda de pasto
  const cartel = (t, txt) => {
    B(t, 0, 5.4, .07, 2.05, .07, '#9a9a9a');
    Bc(t, 2.2, 5.36, .78, .78, .02, '#1c1c1c', 0, Math.PI / 4); Bc(t, 2.2, 5.34, .7, .7, .02, '#f0c419', 0, Math.PI / 4);
    signIn(g, txt, t, 2.2, -5.31, .55, .2, '#f0c419', '#1c1c1c', Math.PI);
  };
  cartel(140, 'NIÑOS'); cartel(258, '50 mts');

  // ---- árboles: grupos grandes del lado de la vía (dibujo verde), al lado de la Estación y alrededor de los juegos
  const ocupado = (t, w) =>
    cercaRuta(t, w, 3) ||                                            // caminos de tierra
    (t > 84 && t < 105 && w > 31 && w < 48) || (t > 168 && t < 176 && w > 40) ||   // tanque, caño, casilla oscura y casita de ladrillo
    (Math.abs(t - 18) < 1.5 || Math.abs(t - 88) < 1.5 || ((t > 17 && t < 89) && (Math.abs(w - 44.5) < 1.5))) ||   // alambrado del lote
    (t > 180 && t < 236 && w > 33) ||                                // Estación, radio y antena
    (t > 179 && t < 191.5 && w > 37.5 && w < 46) ||                    // letras PEYRANO
    (t > 238 && t < 266 && w < 32.5) || (t > 194 && t < 222 && w > 32) ||                              // juegos
    enDiag(t, w, 3) ||                                               // camino en diagonal a la Estación
    (t > 264 && t < 296.5 && w < 30) ||                              // playón
    (t > 296.5 && t < 315) ||                                        // ta-te-ti, mesas y parrillas
    (t > 313 && t < 354 && w < 31) ||                                // canchita
    (w < 14.8);                                                      // sendero y alambrado del lote
  const puestos = [];
  const grupo = (ta, tb, wa, n, s0, s1, sep = 4.2) => {
    for (let k = 0, tries = 0; k < n && tries < n * 12; tries++){
      const t = R(ta, tb), wMax = wT(t) - 1, w = R(wa, wMax); if (w > wMax || ocupado(t, w)) continue;
      if (puestos.some(([a, b]) => Math.hypot(a - t, b - w) < sep)) continue;
      puestos.push([t, w]); const [x, z] = P(t, w); addTree(x, z, R(s0, s1), false, ARB); k++;
    }
  };
  grupo(224, 264, 14, 9, 1, 1.5, 6);          // sueltos entre la diagonal y el playón
  grupo(224, 357, 29.5, 40, 1.1, 1.7, 3.6);   // el monte grande entre el playón/canchita y la vía
  for (let k = 0; k < 18; k++){ const t = R(112, 350), w = R(29.5, wT(t)); if (!ocupado(t, w) && w < wT(t) - 1){ const [x, z] = P(t, w); addBush(x, z, R(.9, 1.5)); } }
}
