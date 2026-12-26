// Manzana (1,6) — Triángulo/trapecio Dr. Brunet sur (x = -382.0..-303.0, z = -39.5), Bv. Independencia oeste (x = -303.0, z = -39.5..+1.5), Buenos Aires este (x = -382.0) y Bv. Ferrocarril NE
// Modelado fiel en 3D real según 10 fotos Street View (mz_next_1..10) + satélite (mz_next_sat):
//  · Gálibo "ALTURA MAXIMA 2.40 MTS" (invertido como en la realidad!) sobre Bv. Independencia mano oeste
//  · Lote 1 (x = -318.2..-303.0): casa esquina blanca con OCHAVA NE real a 45°, zócalo de tejuela roja vertical, doble faja superior de ladrillo/tejuela, viseras y terreno baldío al sur + galpón oscuro de ladrillo
//  · Lote 2 (x = -332.8..-318.2): portón amarillo calado con cochera, edificio blanco de 2 pisos con local comercial de marco ROJO y vidriera blanca, y patio vehicular abierto con portón de malla metálica transparente
//  · Lote 3 (x = -343.6..-332.8): gran tinglado industrial de techo blanco inclinado + cerco frontal de chapa galvanizada en pendiente con portón corredizo marrón óxido y columna callejera
//  · Lote 4 (x = -354.6..-343.6): casa blanca baja con friso superior ocre-arena, ventanas con reja, puerta madera con farolito, portón blanco vidriado con cortina rayada roja y arbusto grande con flores rojas
//  · Lote 5 (x = -365.4..-354.6): casa retro de ladrillo visto rojo, zócalo de piedra laja crema poligonal, franja superior blanca con 3 líneas horizontales escalonadas de ladrillo, postigos blancos + puertita roja y tapial
//  · Lote 6 (x = -372.6..-365.4): casa blanca con 3 fajas escalonadas terracota, postigos blancos y zócalo de piedra laja roja con juntas blancas
//  · Lote 7 (x = -382.0..-372.6): gran cerco/tapial cubierto de enredadera verde frondosa + casita blanca envejecida en la esquina de Buenos Aires + arboleda densa sobre Bv. Ferrocarril NE
export function buildBrunetSurIndBA(ctx) {
  const {
    THREE, addCol, addColOBB, bx, crowns, cylIn, extrudePoly, fillPoly, flat, gableIn, group, lam, mapRects, plazaRects, poleIn, poles, signIn, trunks
  } = ctx;

  const g = group(0, 0);
  const ZF = -39.5;     // línea municipal sur de Dr. Brunet (mira -z; cordón en z = -43.00)
  const XI = -303.0;    // línea municipal oeste de Bv. Independencia (mira +x; cordón en x = -301.00)
  const XBA = -382.0;   // línea municipal este de Buenos Aires (mira -x; cordón en x = -385.50)
  const zDiag = x => 3.943 + (x + 296.841) * 0.342728;   // borde NE exacto de Bv. Ferrocarril NE (ripio)
  plazaRects.push([XBA, ZF, XI, 2.0]);

  const hsh = k => { const s = Math.sin(k * 78.233 + 19.71) * 43758.5453; return s - Math.floor(s); };
  const arbol = (x, z, s, cols, k) => {
    const th = 3.35 * s, cr = 1.78 * s * (.88 + hsh(k) * .22);
    trunks.add(x, 0, z, .22 * s, th, .22 * s, 0, '#5a4938');
    crowns.add(x, th + cr * .66, z, cr, cr * .84, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * .9 * s, th + cr * 1.04, z + (hsh(k + 9) - .5) * .9 * s, cr * .62, cr * .56, cr * .62, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .18 * s, z - .18 * s, x + .18 * s, z + .18 * s);
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#22262a', step = .14) => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .03, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .03, z, x1 - x0, .03, .03, col);
    for (let x = x0; x <= x1 + .01; x += step) bx(g, x, y0, z, .022, h, .022, col);
  };
  // Fachada 3D real con huecos remetidos (dirZ = -1 mira hacia -z / Dr. Brunet)
  const frontBandZ = (zFront, depth, y0, y1, x0, x1, holes, col, dirZ = -1) => {
    const zc = zFront - dirZ * depth / 2;
    const cols = [];
    for (const h of [...holes].sort((a, b) => a[0] - b[0])) {
      const last = cols[cols.length - 1];
      if (last && h[0] < last.b - .01) { last.a = Math.min(last.a, h[0]); last.b = Math.max(last.b, h[1]); last.ys.push([h[2], h[3]]); }
      else cols.push({ a: h[0], b: h[1], ys: [[h[2], h[3]]] });
    }
    let cur = x0;
    for (const c of cols) {
      if (c.a > cur + .01) bx(g, (cur + c.a) / 2, y0, zc, c.a - cur, y1 - y0, depth, col);
      let cy = y0;
      for (const [hy0, hy1] of c.ys.sort((u, v) => u[0] - v[0])) {
        if (hy0 > cy + .01) bx(g, (c.a + c.b) / 2, cy, zc, c.b - c.a, hy0 - cy, depth, col);
        cy = Math.max(cy, hy1);
      }
      if (y1 > cy + .01) bx(g, (c.a + c.b) / 2, cy, zc, c.b - c.a, y1 - cy, depth, col);
      cur = c.b;
    }
    if (x1 > cur + .01) bx(g, (cur + x1) / 2, y0, zc, x1 - cur, y1 - y0, depth, col);
  };
  // Fachada 3D real sobre eje Z mirando +x (Bv. Independencia)
  const frontBandX = (xFront, depth, y0, y1, z0, z1, holes, col) => {
    const xc = xFront - depth / 2;
    const cols = [];
    for (const h of [...holes].sort((a, b) => a[0] - b[0])) {
      const last = cols[cols.length - 1];
      if (last && h[0] < last.b - .01) { last.a = Math.min(last.a, h[0]); last.b = Math.max(last.b, h[1]); last.ys.push([h[2], h[3]]); }
      else cols.push({ a: h[0], b: h[1], ys: [[h[2], h[3]]] });
    }
    let cur = z0;
    for (const c of cols) {
      if (c.a > cur + .01) bx(g, xc, y0, (cur + c.a) / 2, depth, y1 - y0, c.a - cur, col);
      let cy = y0;
      for (const [hy0, hy1] of c.ys.sort((u, v) => u[0] - v[0])) {
        if (hy0 > cy + .01) bx(g, xc, cy, (c.a + c.b) / 2, depth, hy0 - cy, c.b - c.a, col);
        cy = Math.max(cy, hy1);
      }
      if (y1 > cy + .01) bx(g, xc, cy, (c.a + c.b) / 2, depth, y1 - cy, c.b - c.a, col);
      cur = c.b;
    }
    if (z1 > cur + .01) bx(g, xc, y0, (cur + z1) / 2, depth, y1 - y0, z1 - cur, col);
  };

  // ---- Texturas procedurales 512×512 en metros reales ----
  const makeTex = (fn) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    fn(cv.getContext('2d'));
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  };
  const makeMatScaled = (baseTex, rx, ry, color = '#ffffff', side = THREE.FrontSide) => {
    const t = baseTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return lam({ map: t, color, side });
  };
  const addTexPlane = (parent, w, h, x, y, z, ry, baseTex, tileW = 2.0, tileH = 2.0, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), makeMatScaled(baseTex, w / tileW, h / tileH, color));
    m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; parent.add(m); return m;
  };

  // Tejuela cerámica vertical terracota/roja (zócalo y fajas de Lote 1)
  const texTejuelaVert = makeTex(c => {
    c.fillStyle = '#c4bab0'; c.fillRect(0, 0, 512, 512);
    const colW = 32, rowH = 128;
    const cols = ['#a8563c', '#984a33', '#b46246', '#8d432e', '#a25238'];
    for (let y = 0; y < 512; y += rowH) {
      for (let x = 0; x < 512; x += colW) {
        c.fillStyle = cols[Math.floor(hsh(x * 3.1 + y * 1.7) * cols.length)];
        c.fillRect(x + 2, y + 3, colW - 4, rowH - 6);
      }
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = 'rgba(52,38,30,0.16)';
      c.fillRect(hsh(i * 17.3) * 512, 0, 12 + hsh(i * 5.9) * 28, 512);
    }
  });
  // Ladrillo visto rojo-terracota (Lote 5)
  const texRedBrick = makeTex(c => {
    c.fillStyle = '#c8c0b4'; c.fillRect(0, 0, 512, 512);
    const cols = ['#a8523e', '#9c4836', '#b65d46', '#8e4232', '#a44e3c'];
    for (let y = 0; y < 512; y += 22) {
      const off = (Math.floor(y / 22) % 2) ? 31 : 0;
      for (let x = -31; x < 512; x += 62) {
        c.fillStyle = cols[Math.floor(hsh(x * 2.1 + y * 4.3) * cols.length)];
        c.fillRect(x + off + 2, y + 2, 58, 18);
      }
    }
  });
  // Ladrillo oscuro envejecido (galpón trasero Lote 1)
  const texDarkBrick = makeTex(c => {
    c.fillStyle = '#4c443c'; c.fillRect(0, 0, 512, 512);
    const cols = ['#66544a', '#584840', '#705c50', '#4f423b'];
    for (let y = 0; y < 512; y += 22) {
      const off = (Math.floor(y / 22) % 2) ? 30 : 0;
      for (let x = -30; x < 512; x += 60) {
        c.fillStyle = cols[Math.floor(hsh(x * 1.9 + y * 3.7) * cols.length)];
        c.fillRect(x + off + 2, y + 2, 56, 18);
      }
    }
  });
  // Piedra laja poligonal (fábrica reutilizable: crema para Lote 5, roja terracota para Lote 6)
  const makeLajaTex = (grout, cols) => makeTex(c => {
    c.fillStyle = grout; c.fillRect(0, 0, 512, 512);
    const nx = 6, ny = 6, cw = 512 / nx, ch = 512 / ny;
    const pts = [];
    for (let j = 0; j <= ny; j++) {
      pts[j] = [];
      for (let i = 0; i <= nx; i++) {
        const jx = (i === 0 || i === nx) ? 0 : (hsh(i * 17.3 + j * 31.1) - .5) * cw * .54;
        const jy = (j === 0 || j === ny) ? 0 : (hsh(i * 23.7 + j * 13.9) - .5) * ch * .54;
        pts[j][i] = [i * cw + jx, j * ch + jy];
      }
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const poly = [pts[j][i], pts[j][i + 1], pts[j + 1][i + 1], pts[j + 1][i]];
      c.fillStyle = cols[Math.floor(hsh(i * 11.7 + j * 29.3) * cols.length)];
      c.beginPath(); c.moveTo(poly[0][0], poly[0][1]);
      for (let k = 1; k < 4; k++) c.lineTo(poly[k][0], poly[k][1]);
      c.closePath(); c.fill();
      c.strokeStyle = grout; c.lineWidth = 5; c.stroke();
    }
  });
  const texLajaCrema = makeLajaTex('#a8a090', ['#dcd5c4', '#d2cab8', '#e4decb', '#c8c0ae', '#d8d0be']);
  const texLajaRoja  = makeLajaTex('#e6e2da', ['#b65042', '#a8463a', '#c25c4c', '#9c4034', '#b04c3e']);
  // Chapa galvanizada ondulada con manchas de óxido (tinglado Lote 3)
  const texChapaGalv = makeTex(c => {
    c.fillStyle = '#c4c7c8'; c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 12) {
      c.fillStyle = (x / 12) % 2 ? '#d6d8d8' : '#a9aeb0';
      c.fillRect(x, 0, 6, 512);
    }
    for (let i = 0; i < 26; i++) {
      const rx = hsh(i * 19.3) * 512, ry = hsh(i * 27.1) * 512;
      const rw = 24 + hsh(i * 7.7) * 70, rh = 30 + hsh(i * 11.3) * 110;
      c.fillStyle = `rgba(148,76,46,${(.14 + hsh(i * 5.1) * .28).toFixed(2)})`;
      c.fillRect(rx, ry, rw, rh);
    }
  });
  // Enredadera densa verde (cerco Lote 7)
  const texEnredadera = makeTex(c => {
    c.fillStyle = '#2e481e'; c.fillRect(0, 0, 512, 512);
    const cols = ['#3c5c26', '#4a6e2e', '#2c461c', '#587c36', '#355220', '#64863e'];
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = cols[i % cols.length];
      c.beginPath();
      c.ellipse(hsh(i * 13.7) * 512, hsh(i * 29.1) * 512, 6 + hsh(i * 7.3) * 10, 4 + hsh(i * 11.9) * 8, hsh(i * 3.1) * 3.14, 0, Math.PI * 2);
      c.fill();
    }
  });
  // Revoque antiguo descascarado con manchas de humedad (ruina esquina Buenos Aires × F.C.C.A., diag_1..3)
  const texRuinaPlaster = makeTex(c => {
    c.fillStyle = '#aba396'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = ['#968e80', '#bfb8aa', '#7e7668', '#c8c2b6', '#8a7e6e'][i % 5];
      c.fillRect(hsh(i * 11.3) * 512, hsh(i * 17.9) * 512, 8 + hsh(i * 5.7) * 24, 8 + hsh(i * 7.1) * 26);
    }
    for (let i = 0; i < 45; i++) {
      c.fillStyle = i % 2 ? 'rgba(68,62,54,0.34)' : 'rgba(220,216,208,0.42)';
      c.fillRect(hsh(i * 23.1) * 480, hsh(i * 31.7) * 480, 22 + hsh(i * 9.3) * 70, 26 + hsh(i * 13.1) * 85);
    }
  });
  // Ladrillo visto claro/tostado envejecido (galpón parabólico Lote 1, diag_6..7)
  const texTanBrick = makeTex(c => {
    c.fillStyle = '#9e9486'; c.fillRect(0, 0, 512, 512);
    const cols = ['#9a826c', '#8c745f', '#a68e76', '#826b58', '#947c66'];
    for (let y = 0; y < 512; y += 22) {
      const off = (Math.floor(y / 22) % 2) ? 30 : 0;
      for (let x = -30; x < 512; x += 60) {
        c.fillStyle = cols[Math.floor(hsh(x * 2.3 + y * 4.1) * cols.length)];
        c.fillRect(x + off + 2, y + 2, 56, 18);
      }
    }
  });
  // Tapial premoldeado de placas horizontales de hormigón (diag_4..6)
  const texPremoldeado = makeTex(c => {
    c.fillStyle = '#b4ada2'; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 102) {
      c.fillStyle = ['#aba498', '#b8b1a6', '#a49d92', '#b2aba0'][(y / 102) % 4];
      c.fillRect(0, y + 4, 512, 96);
      c.fillStyle = '#787268'; c.fillRect(0, y, 512, 5);
    }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = 'rgba(72,68,60,0.16)';
      c.fillRect(hsh(i * 13.7) * 512, hsh(i * 19.3) * 512, 16 + hsh(i * 7.1) * 44, 18 + hsh(i * 5.9) * 50);
    }
  });

  // =========================================================================
  // 0) PASTO BASE DE MANZANA (1,6) + VEREDAS + ENTRADAS VEHICULARES + GÁLIBOS 2.40 MTS
  // =========================================================================
  // Trapecio interior exacto llegando al borde interior del cordón diagonal (cero pasto escapando del cordón!)
  fillPoly([[XBA, ZF], [XI, ZF], [XI, zDiag(XI) - .14], [XBA, zDiag(XBA) - .14]], .065, '#6d9442');

  // Franjas verdes de vereda sobre Dr. Brunet, Bv. Independencia y Buenos Aires recortadas en diagonal exacta al cordón!
  flat.rect(XBA, -42.88, XI, ZF, .2060, '#729446');
  fillPoly([[XI, ZF], [-301.08, ZF], [-301.08, zDiag(-301.08) - .14], [XI, zDiag(XI) - .14]], .2060, '#729446');
  fillPoly([[-385.42, ZF], [XBA, ZF], [XBA, zDiag(XBA) - .14], [-385.42, zDiag(-385.42) - .14]], .2060, '#729446');
  // Vereda de baldosas rojizas envolviendo esquina Lote 1 (Bv. Independencia + ochava + Dr. Brunet)
  flat.rect(-318.2, -41.45, -304.2, ZF, .2074, '#b6786a');
  flat.rect(XI, -38.2, -301.14, -24.5, .2074, '#b6786a');
  flat.rect(-306.6, -42.90, -304.5, -41.35, .2078, '#c6bfb2');   // rampita hormigón en la ochava
  flat.rect(-301.14, -27.2, -301.00, -26.2, .2078, '#c6bfb2');
  flat.rect(-303.0, -27.2, -301.00, -26.2, .2078, '#c6bfb2');    // sendero de acceso a puerta Bv. Independencia
  // Lote 2: entrada portón amarillo (CAR_OPEN), vereda frente al local rojo, y entrada patio malla (CAR_OPEN)
  flat.rect(-321.6, -43.00, -318.2, ZF, .2082, '#c2bab0');
  flat.rect(-329.0, -41.35, -321.6, ZF, .2076, '#cec8bc');
  flat.rect(-324.4, -42.88, -323.2, -41.35, .2078, '#cec8bc');   // sendero peatonal a puerta local rojo
  flat.rect(-332.8, -43.00, -329.0, ZF, .2082, '#c8c0b4');
  // Lote 3: acceso cemento ancho al tinglado (CAR_OPEN) + franja frente a chapa
  flat.rect(-343.6, -41.20, -332.8, ZF, .2074, '#bfb8ac');
  flat.rect(-341.2, -43.00, -337.0, ZF, .2082, '#c8c0b2');
  // Lote 4: vereda frente a casa ocre + sendero peatonal + entrada garaje blanco (CAR_OPEN)
  flat.rect(-354.6, -41.35, -343.6, ZF, .2076, '#c8c0b2');
  flat.rect(-349.8, -42.88, -348.6, -41.35, .2078, '#c8c0b2');
  flat.rect(-354.4, -43.00, -351.8, ZF, .2082, '#c6beb0');
  // Lote 5: vereda de baldosas claras casa ladrillo/laja crema + sendero central
  flat.rect(-363.2, -41.45, -354.6, ZF, .2076, '#cec2a8');
  flat.rect(-359.5, -42.88, -358.5, -41.45, .2078, '#c8c0b0');
  // Lote 6: vereda fina de tierra/pasto y baldosas hasta la esquina Buenos Aires
  flat.rect(-372.6, -40.80, -365.4, ZF, .2072, '#bfb8ac');

  // Helper de cartel "ALTURA MAXIMA 2.40 MTS" (al derecho y con buen margen respecto a las franjas rojas)
  const makeAlturaMat = () => {
    const cv = document.createElement('canvas'); cv.width = 768; cv.height = 112;
    const c = cv.getContext('2d');
    c.fillStyle = '#eceae4'; c.fillRect(0, 0, 768, 112);
    c.fillStyle = '#c43228';
    for (const startX of [0, 658]) {
      for (let sx = startX; sx < startX + 110; sx += 34) {
        c.beginPath(); c.moveTo(sx, 112); c.lineTo(sx + 16, 112); c.lineTo(sx + 42, 0); c.lineTo(sx + 26, 0); c.closePath(); c.fill();
      }
    }
    c.fillStyle = '#be2c24'; c.font = 'bold 34px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('ALTURA MAXIMA 2.40 MTS', 384, 58);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    return lam({ map: tx, side: THREE.DoubleSide });
  };
  const matAltura = makeAlturaMat();
  const makeAlturaSign = (w, h) => new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), [
    lam({ color: '#d8d6d0' }), lam({ color: '#d8d6d0' }), lam({ color: '#d8d6d0' }), lam({ color: '#d8d6d0' }), matAltura, matAltura
  ]);

  // 1° Gálibo metálico "ALTURA MAXIMA 2.40 MTS" sobre mano oeste de Bv. Independencia
  {
    const GZ = -7.5, GX0 = -301.1, GX1 = -294.5, GH = 3.15;
    poleIn(g, [GX0, 0, GZ], [GX0, GH, GZ], .062, '#c4c4be');
    poleIn(g, [GX1, 0, GZ], [GX1, GH, GZ], .062, '#c4c4be');
    poleIn(g, [GX0, GH, GZ], [GX1, GH, GZ], .062, '#c4c4be');
    addCol(GX0 - .12, GZ - .12, GX0 + .12, GZ + .12);
    addCol(GX1 - .12, GZ - .12, GX1 + .12, GZ + .12);
    for (const sx of [GX0 + 1.4, GX1 - 1.4]) bx(g, sx, GH, GZ, .06, .30, .06, '#b4b4ae');
    const signM = makeAlturaSign(4.8, .50);
    signM.position.set((GX0 + GX1) / 2, GH + .44, GZ);
    signM.castShadow = true; g.add(signM);
  }
  // 2° Gálibo "ALTURA MAXIMA 2.40 MTS" sobre Buenos Aires (ambos postes sobre los cordones, fuera del cruce con F.C.C.A.!)
  {
    const GZ = -31.8, GX0 = -394.5, GX1 = -385.5, GH = 3.20;
    poleIn(g, [GX0, 0, GZ], [GX0, GH, GZ], .062, '#c8c6be');
    poleIn(g, [GX1, 0, GZ], [GX1, GH, GZ], .062, '#c8c6be');
    poleIn(g, [GX0, GH, GZ], [GX1, GH, GZ], .062, '#c8c6be');
    addCol(GX0 - .12, GZ - .12, GX0 + .12, GZ + .12);
    addCol(GX1 - .12, GZ - .12, GX1 + .12, GZ + .12);
    const signM = makeAlturaSign(5.2, .48);
    signM.position.set((GX0 + GX1) / 2, GH - .32, GZ);
    signM.castShadow = true; g.add(signM);
    // Cartel azul callejero doble en la esquina Buenos Aires × F.C.C.A.
    poleIn(g, [-384.4, 0, -27.2], [-384.4, 2.75, -27.2], .032, '#2d3240');
    signIn(g, 'Buenos Aires 100-200', -384.4, 2.52, -27.2, .88, .22, '#263868', '#ffffff', 0);
    signIn(g, 'F.C.C.A. N° 100-200', -384.4, 2.28, -27.2, .88, .22, '#263868', '#ffffff', Math.PI / 2);
  }
  // Cordón de hormigón continuo de esquina a esquina sobre el borde exacto del ripio de Bv. Ferrocarril NE (cero pasto afuera!)
  {
    const x0 = -385.5, x1 = -301.0, z0 = zDiag(x0) - .06, z1 = zDiag(x1) - .06;
    const len = Math.hypot(x1 - x0, z1 - z0), ang = -Math.atan2(z1 - z0, x1 - x0);
    const cg = group((x0 + x1) / 2, (z0 + z1) / 2, ang);
    g.add(cg);
    bx(cg, 0, .02, 0, len, .20, .24, '#bcb6aa');
    bx(cg, -len / 2 + 2.5, .03, .01, 5.0, .21, .26, '#d8b238');   // cordón amarillo en la esquina Buenos Aires
  }

  // =========================================================================
  // 1) LOTE 1 — ESQUINA BLANCA CON OCHAVA NE A 45°, TEJUELA ROJA + BALDÍO SUR (x = -318.2..-303.0)
  // =========================================================================
  {
    const WH = '#edeae2', BRI = '#a4523a', CH = 3.0, H = 4.10;
    // Cuerpo interior en L con chaflán 45° estrictamente remetido detrás de frontBandZ/frontBandX
    const innerFoot = [[-318.2, -24.5], [-303.52, -24.5], [-303.52, -36.5], [-306.0, -38.98], [-318.2, -38.98]];
    extrudePoly(innerFoot, 0, H - .22, WH);
    extrudePoly([[-318.1, -24.6], [-303.54, -24.6], [-303.54, -36.5], [-306.0, -38.96], [-318.1, -38.96]], H - .22, .14, '#c2beb4');

    // Frente Dr. Brunet (x = -318.2..-306.0, z = ZF, mira -z)
    frontBandZ(ZF, .48, 0, H, -318.2, -306.0, [
      [-317.45, -316.50, .04, 2.26],   // puerta lateral blanca vidriada oeste
      [-315.40, -314.80, 1.72, 2.24],  // ventanita cuadrada
      [-314.00, -312.25, 1.38, 2.26],  // ventana horizontal persiana blanca
      [-309.60, -308.85, 1.24, 2.42],  // ventana vertical gemela 1
      [-308.65, -307.90, 1.24, 2.42]   // ventana vertical gemela 2
    ], WH, -1);
    // Zócalo continuo de tejuela roja vertical (cortado en la puerta -317.45..-316.50)
    for (const [xa, xb] of [[-318.2, -317.45], [-316.50, -306.0]]) {
      addTexPlane(g, xb - xa, .95, (xa + xb) / 2, .475, ZF - .025, Math.PI, texTejuelaVert, .95, .95);
    }
    // Doble faja horizontal de tejuela roja arriba (y = 3.08..3.28 y 3.44..3.64) + 2 pilastras verticales
    addTexPlane(g, 12.2, .20, -312.1, 3.18, ZF - .025, Math.PI, texTejuelaVert, 1.0, .6);
    addTexPlane(g, 12.2, .20, -312.1, 3.54, ZF - .025, Math.PI, texTejuelaVert, 1.0, .6);
    for (const px of [-318.08, -311.35]) {
      bx(g, px, 0, ZF - .03, .26, H, .06, BRI);
      addTexPlane(g, .26, H, px, H / 2, ZF - .065, Math.PI, texTejuelaVert, .5, 1.0);
    }
    // Aberturas y viseras sobre Dr. Brunet
    bx(g, -316.975, .04, ZF + .24, .92, 2.22, .08, '#eceae4');
    bx(g, -316.975, .75, ZF + .19, .68, 1.38, .04, '#3c4852');
    bx(g, -316.975, 1.44, ZF + .17, .68, .04, .03, '#eceae4');
    bx(g, -316.975, 2.28, ZF - .20, 1.24, .12, .44, '#e2dfd6');
    bx(g, -315.10, 1.72, ZF + .24, .58, .50, .08, '#6e5846');
    bx(g, -315.10, 2.26, ZF - .16, .82, .10, .34, '#e2dfd6');
    bx(g, -313.125, 1.38, ZF + .24, 1.72, .86, .08, '#3c464e');
    bx(g, -313.125, 1.78, ZF + .19, 1.68, .44, .04, '#eceae4');
    bx(g, -313.125, 2.28, ZF - .20, 2.04, .12, .44, '#e2dfd6');
    for (const cx of [-309.225, -308.275]) bx(g, cx, 1.24, ZF + .24, .72, 1.16, .08, '#6b5642');
    bx(g, -308.75, 2.44, ZF - .20, 2.08, .12, .44, '#e2dfd6');

    // Ochava NE real a 45° conectando (-306.0, -39.5) con (-303.0, -36.5) — local -z apunta hacia NE!
    {
      const ochLen = Math.hypot(CH, CH) + .12;
      const og = group(-304.5, -38.0, -Math.PI / 4);
      g.add(og);
      bx(og, 0, 0, .24, ochLen, H, .48, WH);
      // Zócalo tejuela a ambos lados de la puerta central (puerta x = -0.52..+0.52)
      addTexPlane(og, ochLen / 2 - .54, .95, -(ochLen / 2 + .54) / 2, .475, -.025, Math.PI, texTejuelaVert, .95, .95);
      addTexPlane(og, ochLen / 2 - .54, .95,  (ochLen / 2 + .54) / 2, .475, -.025, Math.PI, texTejuelaVert, .95, .95);
      // Doble faja superior tejuela continua con las otras 2 fachadas
      addTexPlane(og, ochLen, .20, 0, 3.18, -.025, Math.PI, texTejuelaVert, 1.0, .6);
      addTexPlane(og, ochLen, .20, 0, 3.54, -.025, Math.PI, texTejuelaVert, 1.0, .6);
      // Puerta de madera oscura en tablas + banderola oscura arriba + visera blanca + escalón
      bx(og, 0, .06, -.04, 1.04, 2.16, .08, '#5c3c28');
      for (let lx = -.42; lx <= .42; lx += .14) bx(og, lx, .08, -.08, .016, 2.12, .02, '#3d2517');
      bx(og, 0, 2.22, -.04, 1.06, .34, .08, '#464d52');
      bx(og, 0, 2.58, -.24, 1.82, .12, .48, '#e2dfd6');
      bx(og, 0, 0, -.12, 1.24, .08, .28, '#c8c4bc');
      addColOBB(-304.5, -38.0, ochLen / 2, .30, -Math.PI / 4);
    }

    // Frente Bv. Independencia (z = -36.5..-24.5, x = XI, mira +x)
    frontBandX(XI, .48, 0, H, -36.5, -24.5, [
      [-34.20, -32.00, 2.00, 2.52],   // ventana horizontal alta norte
      [-27.15, -26.25, .04, 2.24]     // puerta gris con reja vertical sur
    ], WH);
    addTexPlane(g, 9.35, .95, XI + .025, .475, -31.825, Math.PI / 2, texTejuelaVert, .95, .95);
    addTexPlane(g, 1.75, .95, XI + .025, .475, -25.375, Math.PI / 2, texTejuelaVert, .95, .95);
    addTexPlane(g, 12.0, .20, XI + .025, 3.18, -30.5, Math.PI / 2, texTejuelaVert, 1.0, .6);
    addTexPlane(g, 12.0, .20, XI + .025, 3.54, -30.5, Math.PI / 2, texTejuelaVert, 1.0, .6);
    // Pilastra extrema sur de ladrillo/tejuela (mz_next_2 izq)
    bx(g, XI + .02, 0, -24.66, .08, H, .36, BRI);
    addTexPlane(g, .36, H, XI + .065, H / 2, -24.66, Math.PI / 2, texTejuelaVert, .5, 1.0);
    // Ventana alta con visera + puerta gris con barrotes + escalón
    bx(g, XI - .24, 2.00, -33.10, .08, .50, 2.16, '#483b32');
    bx(g, XI + .20, 2.54, -33.10, .44, .12, 2.48, '#e2dfd6');
    bx(g, XI - .24, .04, -26.70, .08, 2.18, .88, '#6a747c');
    for (let rz = -27.06; rz <= -26.34; rz += .12) bx(g, XI - .16, .85, rz, .02, 1.32, .02, '#b8bec2');
    // Pared medianera sur revocada envejecida mirando al baldío (z = -24.5) + GALPÓN DE LADRILLO CON TECHO PARABÓLICO Y PORTÓN GRIS (diag_6, diag_7 y mz_next_1!)
    bx(g, -310.8, 0, -24.5, 15.6, 3.92, .32, '#c8c0b2');
    bx(g, -316.0, 0, -24.5, 12.0, 2.45, .28, '#b4aca0');
    {
      const GX0 = -320.8, GX1 = -314.2, GW = GX1 - GX0, GCX = (GX0 + GX1) / 2;
      const GZ0 = -23.5, GZ1 = -10.0, GD = GZ1 - GZ0, GCZ = (GZ0 + GZ1) / 2, GH = 3.10;
      bx(g, GCX, 0, GCZ, GW, GH, GD, '#947e6a');
      // Caras laterales y frontal revestidas en ladrillo visto claro/oscuro según fotos
      addTexPlane(g, GD, GH, GX1 + .025, GH / 2, GCZ, Math.PI / 2, texDarkBrick, 2.2, 2.2);   // cara este (mz_next_1)
      addTexPlane(g, GD, GH, GX0 - .025, GH / 2, GCZ, -Math.PI / 2, texTanBrick, 2.2, 2.2);   // cara oeste (diag_6)
      addTexPlane(g, GW, GH, GCX, GH / 2, GZ1 + .025, 0, texTanBrick, 2.2, 2.2);               // cara sur frontal (diag_7)
      // 2 ventanitas altas en cara este (mz_next_1) + 2 aberturas en cara oeste (diag_6)
      for (const wz of [-19.4, -14.2]) bx(g, GX1 + .02, 2.15, wz, .08, .44, 1.65, '#8c9296');
      bx(g, GX0 - .03, 1.15, -16.2, .08, 1.18, 1.45, '#464e54');
      for (let rz = -16.85; rz <= -15.55; rz += .20) bx(g, GX0 - .08, 1.15, rz, .02, 1.18, .02, '#282c30');
      bx(g, GX0 - .08, 1.72, -16.2, .02, .025, 1.40, '#282c30');
      bx(g, GX0 - .03, 1.10, -19.6, .08, 1.35, .86, '#3c342e');
      // Frente parabólico de ladrillo extruido + bóveda parabólica de chapa gris (diag_7!)
      const arch = new THREE.Shape();
      arch.moveTo(-GW / 2, 0);
      for (let i = 0; i <= 14; i++) {
        const u = -1 + (i / 14) * 2;
        arch.lineTo(u * (GW / 2), .58 * (1 - u * u));
      }
      arch.lineTo(GW / 2, 0); arch.closePath();
      const archGeo = new THREE.ExtrudeGeometry(arch, { depth: GD, bevelEnabled: false });
      const archMesh = new THREE.Mesh(archGeo, lam({ color: '#907662' }));
      archMesh.position.set(GCX, GH, GZ0);
      archMesh.castShadow = archMesh.receiveShadow = true; g.add(archMesh);
      // Chapa superior curva blanca-gris brillante (visible en satélite y diag_7!)
      const rArch = new THREE.Shape();
      for (let i = 0; i <= 14; i++) {
        const u = -1 + (i / 14) * 2;
        if (i === 0) rArch.moveTo(u * (GW / 2 + .12), .58 * (1 - u * u));
        else rArch.lineTo(u * (GW / 2 + .12), .58 * (1 - u * u));
      }
      for (let i = 14; i >= 0; i--) {
        const u = -1 + (i / 14) * 2;
        rArch.lineTo(u * (GW / 2 + .12), .58 * (1 - u * u) + .12);
      }
      rArch.closePath();
      const roofVault = new THREE.Mesh(new THREE.ExtrudeGeometry(rArch, { depth: GD + .24, bevelEnabled: false }), lam({ color: '#d8dce0' }));
      roofVault.position.set(GCX, GH + .01, GZ0 - .12);
      roofVault.castShadow = roofVault.receiveShadow = true; g.add(roofVault);
      // Portón corredizo alto de chapa gris ondulada + riel superior bordó (diag_7!)
      bx(g, -316.65, .04, GZ1 + .04, 4.10, 2.68, .08, '#aeb4b8');
      for (let gx = -318.55; gx <= -314.75; gx += .24) bx(g, gx, .06, GZ1 + .09, .025, 2.64, .02, '#868c90');
      bx(g, GCX + .5, 2.74, GZ1 + .06, 5.2, .10, .12, '#7c382c');
      // Huellas de hormigón recortadas en diagonal exacta hasta el borde interior del cordón (nunca escapa al ripio!)
      fillPoly([[-318.6, GZ1], [-314.6, GZ1], [-314.6, zDiag(-314.6) - .18], [-318.6, zDiag(-318.6) - .18]], .082, '#aba496');
      addCol(GX0, GZ0, GX1, GZ1);
      mapRects.push([GX0, GZ0, GX1, GZ1, '#d8dce0']);
    }

    // Postes y arbolado frente a Lote 1 (mz_next_1, 2, 3, 4)
    poles.add(-302.1, 0, -35.6, .15, 7.4, .15, 0, '#6a5a48'); addCol(-302.25, -35.75, -301.95, -35.45);
    poles.add(-302.3, 0, -20.5, .15, 7.2, .15, 0, '#6a5a48'); addCol(-302.45, -20.65, -302.15, -20.35);
    poles.add(-306.8, 0, -40.8, .15, 7.4, .15, 0, '#6a5a48'); addCol(-306.95, -40.95, -306.65, -40.65);
    arbol(-301.9, -29.8, .72, ['#4e7b34', '#5c8a3d'], 1);
    arbol(-311.5, -41.9, 1.05, ['#487430', '#588238'], 2);
    arbol(-317.4, -41.9, 1.08, ['#3f6b2a', '#4e7a34'], 3);
    addCol(-318.2, -39.5, -306.0, -24.5);
    addCol(-306.0, -36.5, -303.0, -24.5);
    mapRects.push([-318.2, -39.5, -303.0, -24.5, '#d4d0c8']);
  }

  // =========================================================================
  // 2) LOTE 2 — PORTÓN AMARILLO CALADO + EDIFICIO 2 PISOS MARCO ROJO + PATIO MALLA (x = -332.8..-318.2)
  // =========================================================================
  {
    // 2A) Portón amarillo calado + pilares + cochera trasera (x = -321.6..-318.2, mz_next_5 izq)
    for (const px of [-318.45, -321.35]) {
      bx(g, px, 0, ZF + .18, .48, 2.48, .36, '#eceae2');
      addTexPlane(g, .48, .92, px, .46, ZF - .025, Math.PI, texTejuelaVert, .95, .95);
    }
    bx(g, -321.35, 1.45, ZF - .03, .22, .30, .06, '#a8543a');   // buzoncito/placa en pilar derecho
    // Portón amarillo/ocre calado (x = -321.1..-318.7)
    rejaZ(-321.1, -318.7, ZF + .12, .06, 2.28, '#d4b242', .16);
    for (let gy = .26; gy <= 2.16; gy += .22) bx(g, -319.9, gy, ZF + .12, 2.42, .035, .03, '#d4b242');
    bx(g, -319.9, .06, ZF + .12, .05, 2.28, .05, '#b89632');
    addCol(-321.6, ZF, -318.2, ZF + .38);
    // Techo de cochera/galería al fondo detrás del portón amarillo + aire acondicionado
    bx(g, -319.9, 2.65, -32.2, 3.3, .12, 8.6, '#b8bcb8');
    bx(g, -319.9, 2.25, -34.5, .70, .44, .26, '#e8e8e4');
    bx(g, -318.25, 0, -32.2, .18, 3.8, 13.5, '#b4aca0');
    flat.rect(-321.6, ZF, -318.2, -25.0, .082, '#c8c2b6');

    // 2B) Edificio blanco de 2 PISOS con local comercial de marco ROJO (x = -329.0..-321.6, H = 6.25 m, mz_next_5 y 6)
    const W2 = '#f2f2ee', RED = '#c42e32', H2 = 6.25;
    bx(g, -325.3, 0, -32.3, 7.4, H2 - .12, 13.4, W2);
    frontBandZ(ZF, .46, 0, H2, -329.0, -321.6, [
      [-325.15, -321.95, .04, 2.76],   // gran vidriera + puerta local rojo
      [-327.25, -326.05, 1.18, 2.24],  // ventana con reja planta baja
      [-328.45, -328.05, 1.82, 2.74],  // ventanita vertical estrecha PB
      [-325.25, -322.15, 3.55, 5.55],  // logia/balcón 2° piso
      [-328.40, -328.00, 4.25, 5.45]   // ventanita escalera 2° piso
    ], W2, -1);
    bx(g, -325.3, H2 - .14, ZF - .04, 7.46, .16, .14, '#dcdad2');
    // Marco ROJO icónico rodeando todo el frente del local (x = -325.35..-321.70)
    bx(g, -321.75, 0, ZF - .06, .34, 3.12, .14, RED);
    bx(g, -325.30, 0, ZF - .06, .34, 3.12, .14, RED);
    bx(g, -323.525, 2.76, ZF - .06, 3.88, .36, .14, RED);
    // Vidriera blanca de aluminio con paños, cortina interior clara y puerta a la derecha (oeste del local)
    bx(g, -323.55, .04, ZF + .24, 3.18, 2.70, .08, '#303a42');
    bx(g, -322.90, .48, ZF + .20, 1.82, 1.80, .03, '#c8cec8');   // cortina clara interior
    bx(g, -323.55, .04, ZF + .18, 3.18, .44, .05, '#f0f0ec');    // zócalo blanco de aluminio
    bx(g, -323.55, 2.28, ZF + .18, 3.18, .06, .05, '#f0f0ec');
    for (const mx of [-325.10, -324.22, -323.50, -322.74, -321.98]) bx(g, mx, .04, ZF + .18, .06, 2.70, .05, '#f0f0ec');
    // Zócalo bajo terracota en la mitad oeste + ventana cuadrada con reja + ventanitas 2° piso
    bx(g, -327.18, 0, ZF - .03, 3.65, .28, .06, '#b46a52');
    bx(g, -326.65, 1.18, ZF + .24, 1.16, 1.04, .08, '#46525c');
    rejaZ(-327.20, -326.10, ZF + .10, 1.20, 1.00, '#303438', .22);
    bx(g, -328.25, 1.82, ZF + .24, .38, .90, .08, '#38302a');
    bx(g, -323.70, 3.55, ZF + .28, 3.06, 1.98, .08, '#34302c');
    rejaZ(-325.20, -322.20, ZF + .08, 3.55, .96, '#26282a', .18);
    bx(g, -328.20, 4.25, ZF + .24, .38, 1.18, .08, '#34302c');
    // Aberturas y balconcito lateral en medianera oeste + tanque de agua elevado en azotea (visible en diag_6 y diag_7!)
    bx(g, -329.02, 3.85, -36.5, .08, 1.10, 1.20, '#3a4248');
    bx(g, -329.02, 3.45, -32.2, .12, 1.00, 2.20, '#2a2c2e');
    bx(g, -326.8, 4.10, -25.55, 1.40, 1.15, .08, '#5a6670');
    for (const [dx, dz] of [[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]]) poleIn(g, [-325.2 + dx, H2 - .12, -27.5 + dz], [-325.2 + dx, H2 + 1.45, -27.5 + dz], .03, '#52565a');
    cylIn(g, -325.2, H2 + 2.05, -27.5, .56, 1.18, '#6c7276');
    addCol(-329.0, -39.5, -321.6, -25.6);
    mapRects.push([-329.0, -39.5, -321.6, -25.6, '#d8d8d4']);

    // 2C) Patio vehicular abierto con portón de malla transparente (x = -332.8..-329.0, mz_next_6 der)
    flat.rect(-332.8, ZF, -329.0, -24.0, .082, '#b88a78');   // solado rojizo del patio visible tras la reja
    // Marco y hojas de malla metálica (se ve el patio a través!)
    for (const px of [-329.08, -330.90, -332.72]) bx(g, px, 0, ZF + .10, .06, 2.38, .06, '#4c4640');
    bx(g, -330.90, 2.35, ZF + .10, 3.68, .06, .06, '#4c4640');
    rejaZ(-332.72, -329.08, ZF + .10, .06, 2.28, '#5a524a', .24);
    for (let gy = .42; gy <= 2.02; gy += .40) bx(g, -330.90, gy, ZF + .10, 3.66, .022, .022, '#5a524a');
    addCol(-332.8, ZF, -329.0, ZF + .26);
    // Tapial lateral de ladrillo del patio + fondo blanco
    bx(g, -332.75, 0, -31.5, .24, 2.40, 15.6, '#7d5646');
    bx(g, -330.9, 0, -23.8, 3.7, 2.50, .28, '#dcd8d0');
    // Canastos de basura metálicos + árboles sobre Dr. Brunet (mz_next_5 y 6)
    for (const cx of [-318.9, -328.4]) {
      for (const [dx, dz] of [[-.26, -.20], [.26, -.20], [-.26, .20], [.26, .20]]) poleIn(g, [cx + dx, 0, -42.1 + dz], [cx + dx, .85, -42.1 + dz], .016, '#62666a');
      bx(g, cx, .48, -42.1, .56, .34, .44, '#505458');
    }
    arbol(-324.8, -41.9, 1.18, ['#46722e', '#568438'], 4);
    arbol(-327.6, -41.9, 1.12, ['#4e7834', '#5c863c'], 5);
  }

  // =========================================================================
  // 3) LOTE 3 — GRAN TINGLADO INDUSTRIAL BLANCO + CERCO CHAPA EN PENDIENTE Y PORTÓN ÓXIDO (x = -343.6..-332.8)
  // =========================================================================
  {
    const TX0 = -343.6, TX1 = -332.8, TW = TX1 - TX0, TCX = (TX0 + TX1) / 2;
    // Cerco frontal de chapa galvanizada con pendiente ascendente hacia el oeste (2.65 m → 3.85 m, mz_next_7!)
    {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0); sh.lineTo(TW, 0); sh.lineTo(TW, 3.85); sh.lineTo(0, 2.65); sh.closePath();
      const fw = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }), makeMatScaled(texChapaGalv, .45, .45));
      // x local 0 = TX1 (-332.8), x local +TW = TX0 (-343.6) al rotar Math.PI en Y!
      fw.position.set(TX1, 0, ZF + .18);
      fw.rotation.y = Math.PI;
      fw.castShadow = fw.receiveShadow = true;
      g.add(fw);
      // Manchas de chapa más oxidada en el tramo oeste del cerco (mz_next_7 der)
      addTexPlane(g, 2.35, 3.45, -342.4, 1.78, ZF + .01, Math.PI, texChapaGalv, 1.8, 1.8, '#d49a7e');
    }
    // Portón corredizo industrial ancho color marrón óxido (x = -341.0..-337.2, mz_next_7 centro!)
    bx(g, -339.10, .04, ZF - .03, 3.82, 2.52, .12, '#8d4834');
    for (let px = -340.85; px <= -337.35; px += .35) bx(g, px, .08, ZF - .10, .025, 2.44, .02, '#6c3424');
    bx(g, -339.10, 2.54, ZF - .06, 4.04, .12, .14, '#7a5846');   // riel superior
    for (const px of [-341.04, -337.16]) {
      bx(g, px, 0, ZF - .06, .12, 2.74, .14, '#7c4c3a');
      cylIn(g, px, 2.80, ZF - .06, .06, .12, '#7c4c3a');
    }
    addCol(TX0, ZF, TX1, ZF + .32);

    // Gran tinglado blanco inclinado detrás del cerco (z = -36.8..-18.8, estrictamente detrás del tapial diagonal!)
    const TZ0 = -36.8, TZ1 = -18.8, TD = TZ1 - TZ0, TCZ = (TZ0 + TZ1) / 2;
    const hE = 3.75, hW = 5.45;
    // Columnas y cabriadas metálicas visibles por encima del cerco (mz_next_7!)
    for (const sz of [-36.4, -32.0, -27.6, -23.2, -19.2]) {
      bx(g, TX1 - .25, 0, sz, .22, hE, .22, '#6e767c');
      bx(g, TX0 + .25, 0, sz, .22, hW, .22, '#6e767c');
      poleIn(g, [TX1 - .25, hE - .25, sz], [TX0 + .25, hW - .25, sz], .08, '#4e565c');
      poleIn(g, [TX1 - .25, hE - .75, sz], [TX0 + .25, hW - .75, sz], .05, '#4e565c');
    }
    // Paredes laterales del tinglado (fondo ABIERTO mirando a Bv. Ferrocarril NE como en diag_5 y diag_6!)
    bx(g, TX1 - .14, 0, TCZ, .14, hE - .3, TD, '#a8aeb2');
    bx(g, TX0 + .14, 0, TCZ, .14, hW - .3, TD, '#b6bcc0');
    // Techo inclinado brillante blanco + faldón frontal alto blanco (mz_next_7 y mz_next_sat!)
    {
      const slopeLen = Math.hypot(TW + .6, hW - hE), ang = Math.atan2(hW - hE, TW);
      const roofM = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, .16, TD + .5), lam({ color: '#eef0ee' }));
      roofM.position.set(TCX, (hE + hW) / 2 + .06, TCZ);
      roofM.rotation.z = -ang;
      roofM.castShadow = roofM.receiveShadow = true;
      g.add(roofM);
      // Faldón/cenefa frontal blanca visible arriba del cerco (mz_next_7)
      const fsh = new THREE.Shape();
      fsh.moveTo(0, hE - .55); fsh.lineTo(TW, hW - .95); fsh.lineTo(TW, hW + .12); fsh.lineTo(0, hE + .12); fsh.closePath();
      const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fsh, { depth: .10, bevelEnabled: false }), lam({ color: '#f0f2f0' }));
      fm.position.set(TX1, 0, TZ0 + .06);
      fm.rotation.y = Math.PI;
      g.add(fm);
    }
    // Columna alta naranja-oxidada sobre pedestal de hormigón + árbol grande frente al tinglado (mz_next_7 y 6)
    bx(g, -343.3, 0, -42.55, .44, .34, .44, '#c2bcb2');
    poleIn(g, [-343.3, .34, -42.55], [-343.3, 7.6, -42.55], .075, '#c87252');
    addCol(-343.55, -42.8, -343.05, -42.3);
    arbol(-334.6, -41.9, 1.28, ['#426e2c', '#507c34'], 6);
    addCol(TX0, TZ0, TX1, TZ1);
    mapRects.push([TX0, TZ0, TX1, TZ1, '#eef0ee']);
  }

  // =========================================================================
  // 4) LOTE 4 — CASA BLANCA BAJA CON FRISO OCRE-ARENA, PORTÓN BLANCO Y ARBUSTO FLORES ROJAS (x = -354.6..-343.6)
  // =========================================================================
  {
    const WH = '#eae8e2', SAND = '#b8926a', H = 3.85;
    bx(g, -349.1, 0, -32.2, 11.0, H - .14, 13.6, WH);
    frontBandZ(ZF, .46, 0, 3.06, -354.6, -343.6, [
      [-346.65, -345.05, 1.24, 2.22],  // ventana izquierda con reja
      [-348.75, -347.85, .04, 2.30],   // puerta de madera con farolito
      [-351.05, -349.45, 1.24, 2.22],  // ventana derecha con reja (detrás del arbusto)
      [-354.05, -351.85, .04, 2.38]    // portón garaje blanco vidriado
    ], WH, -1);
    // Friso/parapeto superior continuo ocre-arena (y = 3.06..3.85) + pilar blanco más alto en medianera oeste (mz_next_8 der)
    bx(g, -349.1, 3.06, ZF + .23, 11.0, .79, .46, SAND);
    bx(g, -354.38, 0, ZF + .20, .44, 4.18, .50, WH);
    // Zócalo bajo gris-crema (cortado en puerta y garaje!)
    for (const [xa, xb] of [[-347.85, -343.6], [-351.85, -348.75]]) {
      bx(g, (xa + xb) / 2, 0, ZF - .025, xb - xa, .66, .05, '#d4d1c8');
    }
    // 2 ventanas con reja cuadriculada negra + medidor/buzón este
    for (const [xa, xb] of [[-346.65, -345.05], [-351.05, -349.45]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 1.24, ZF + .24, w, .96, .08, '#38444e');
      rejaZ(xa + .04, xb - .04, ZF + .08, 1.26, .92, '#24282c', .20);
      for (let ry = 1.48; ry <= 2.02; ry += .24) bx(g, cx, ry, ZF + .08, w - .06, .022, .022, '#24282c');
    }
    bx(g, -344.10, 1.98, ZF - .03, .26, .34, .06, '#a4a6a2');
    bx(g, -344.10, 1.38, ZF - .04, .22, .32, .08, '#8a5e3c');
    // Puerta cálida de madera + farolito arriba + placa blanca a la derecha
    bx(g, -348.30, .04, ZF + .24, .88, 2.24, .08, '#9a704c');
    bx(g, -348.30, 2.38, ZF - .05, .14, .20, .12, '#242628');
    bx(g, -349.15, 1.92, ZF - .025, .44, .36, .04, '#f0f0ec');
    // Portón blanco vidriado con cortina rayada roja y blanca detrás (mz_next_8 der!)
    bx(g, -352.95, .04, ZF + .24, 2.18, 2.32, .08, '#eceae4');
    for (let sx = -353.88; sx <= -352.02; sx += .26) bx(g, sx, .10, ZF + .20, .10, 2.20, .02, '#c83c34');
    bx(g, -352.95, .04, ZF + .14, 2.18, .08, .05, '#f2f2ee');
    bx(g, -352.95, 1.05, ZF + .14, 2.18, .08, .05, '#f2f2ee');
    bx(g, -352.95, 2.30, ZF + .14, 2.18, .08, .05, '#f2f2ee');
    for (let mx = -354.00; mx <= -351.90; mx += .42) bx(g, mx, .04, ZF + .14, .06, 2.32, .05, '#f2f2ee');
    // Poste hormigón + árbol + icónico ARBUSTO GRANDE CON FLORES ROJAS en la vereda (mz_next_8!)
    poles.add(-351.55, 0, -41.4, .14, 7.2, .14, 0, '#9a9890'); addCol(-351.7, -41.55, -351.4, -41.25);
    arbol(-346.1, -41.9, 1.15, ['#48722e', '#588238'], 7);
    crowns.add(-350.0, 1.15, -41.5, 1.18, 1.25, 1.05, .4, '#5e8430');
    crowns.add(-349.5, .85, -41.2, .85, .88, .82, 1.2, '#6a8e36');
    for (let fk = 0; fk < 14; fk++) {
      const a = fk * 1.9, rr = .65 + hsh(fk * 5.3) * .45;
      crowns.add(-349.9 + Math.cos(a) * rr, .55 + hsh(fk * 9.7) * 1.45, -41.4 + Math.sin(a) * rr * .8, .12, .12, .12, fk, '#d43238');
    }
    addCol(-354.6, -39.5, -343.6, -25.4);
    mapRects.push([-354.6, -39.5, -343.6, -25.4, '#c8c4bc']);
  }

  // =========================================================================
  // 5) LOTE 5 — CASA LADRILLO VISTO ROJO, PIEDRA LAJA CREMA Y 3 LÍNEAS ESCALONADAS + TAPIAL (x = -365.4..-354.6)
  // =========================================================================
  {
    const H = 3.80, X0 = -363.2, X1 = -354.6, W5 = X1 - X0, CX5 = (X0 + X1) / 2;
    bx(g, CX5, 0, -33.2, W5, H - .12, 11.6, '#b86850');
    frontBandZ(ZF, .46, 0, H, X0, X1, [
      [-357.85, -356.25, 1.20, 2.24],  // ventana este postigo blanco
      [-359.35, -358.45, .04, 2.30],   // puerta madera marrón oscura central
      [-361.75, -360.15, 1.20, 2.24]   // ventana oeste postigo blanco
    ], '#a4503c', -1);
    // Zócalo poligonal de piedra laja crema (y = 0..1.18, cortado en la puerta central!)
    addTexPlane(g, 3.85, 1.18, -356.525, .59, ZF - .025, Math.PI, texLajaCrema, 1.8, 1.8);
    addTexPlane(g, 3.85, 1.18, -361.275, .59, ZF - .025, Math.PI, texLajaCrema, 1.8, 1.8);
    // Franja intermedia de ladrillo visto rojo (y = 1.18..2.32, entre y alrededor de aberturas)
    for (const [xa, xb] of [[-356.25, X1], [-358.45, -357.85], [-360.15, -359.35], [X0, -361.75]]) {
      addTexPlane(g, xb - xa, 1.14, (xa + xb) / 2, 1.75, ZF - .025, Math.PI, texRedBrick, 1.8, 1.8);
    }
    // Remate superior de ladrillo visto (y = 3.60..3.80) y ribetes laterales
    addTexPlane(g, W5, .20, CX5, 3.70, ZF - .025, Math.PI, texRedBrick, 1.8, 1.8);
    addTexPlane(g, .26, 1.28, X1 - .13, 2.96, ZF - .025, Math.PI, texRedBrick, 1.2, 1.8);
    addTexPlane(g, .26, 1.28, X0 + .13, 2.96, ZF - .025, Math.PI, texRedBrick, 1.2, 1.8);
    // Gran franja superior lisa BLANCA (y = 2.32..3.60) con las 3 LÍNEAS ESCALONADAS DE LADRILLO (mz_next_9!)
    bx(g, CX5, 2.32, ZF - .02, W5 - .48, 1.28, .05, '#f2f2ee');
    for (const [yy, len] of [[2.58, 2.55], [2.94, 4.35], [3.30, 6.20]]) {
      bx(g, X1 - .24 - len / 2, yy, ZF - .055, len, .11, .05, '#a4503c');
    }
    // 2 ventanas con postigos blancos de celosía + puerta central marrón tablerada
    for (const [xa, xb] of [[-357.85, -356.25], [-361.75, -360.15]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 1.20, ZF + .22, w, 1.02, .08, '#f0f0ec');
      for (let sy = 1.26; sy <= 2.16; sy += .08) bx(g, cx, sy, ZF + .17, w - .08, .022, .02, '#d2d4d0');
      bx(g, cx, 1.20, ZF + .16, .04, 1.02, .03, '#c8cac4');
    }
    bx(g, -358.90, .04, ZF + .24, .88, 2.24, .08, '#4e3b30');
    bx(g, -358.90, .20, ZF + .19, .62, .72, .03, '#3c2c23');
    bx(g, -358.90, 1.12, ZF + .19, .62, .94, .03, '#3c2c23');
    bx(g, -358.90, 0, ZF - .04, 1.04, .08, .22, '#bdb6a8');
    // Puertita lateral roja + tapial blanco/ladrillo envejecido (x = -365.4..-363.2, mz_next_9 der!)
    bx(g, -363.65, .04, ZF + .12, .82, 1.94, .08, '#964034');
    bx(g, -364.10, 0, ZF + .12, .22, 2.04, .26, '#dcd8d0');
    bx(g, -364.80, 0, ZF + .12, 1.25, 1.96, .24, '#d8d2c6');
    bx(g, -364.3, 0, -32.0, 2.2, 3.25, 9.0, '#6a6660');   // volumen gris oscuro alto detrás del tapial
    arbol(-355.0, -41.9, 1.15, ['#4c7632', '#5c863a'], 8);
    poleIn(g, [-362.7, 0, -41.7], [-362.7, 2.1, -41.7], .035, '#6a5844');   // tutor de arbolito joven
    addCol(-365.4, -39.5, -354.6, -27.2);
    mapRects.push([-365.4, -39.5, -354.6, -27.2, '#b86850']);
  }

  // =========================================================================
  // 6) LOTE 6 — CASA BLANCA CON 3 FAJAS TERRACOTA Y ZÓCALO DE PIEDRA LAJA ROJA (x = -372.6..-365.4, mz_next_10 izq)
  // =========================================================================
  {
    const X0 = -372.6, X1 = -365.4, W6 = X1 - X0, CX6 = (X0 + X1) / 2, H = 3.65;
    bx(g, CX6, 0, -34.2, W6, H - .10, 9.6, '#eceae4');
    frontBandZ(ZF, .44, 0, H, X0, X1, [
      [-370.45, -368.85, 1.38, 2.28]   // ventana blanca de postigos
    ], '#eceae4', -1);
    // Zócalo alto de piedra laja ROJA poligonal con juntas blancas (y = 0..1.28, mz_next_10!)
    addTexPlane(g, W6, 1.28, CX6, .64, ZF - .025, Math.PI, texLajaRoja, 1.8, 1.8);
    // Alféizar rojo saliente bajo la ventana + 3 fajas horizontales escalonadas terracota en el muro blanco
    bx(g, -369.65, 1.28, ZF - .06, 1.88, .12, .12, '#b04e40');
    bx(g, CX6, 2.52, ZF - .035, W6, .12, .05, '#b65446');
    bx(g, X1 - 2.65, 2.94, ZF - .035, 5.30, .12, .05, '#b65446');
    bx(g, X1 - 1.65, 3.36, ZF - .035, 3.30, .12, .05, '#b65446');
    bx(g, CX6, H - .08, ZF - .035, W6 + .04, .10, .06, '#b65446');
    bx(g, X0 + .08, 0, ZF - .035, .16, H, .06, '#b65446');
    // Postigos blancos de celosía
    bx(g, -369.65, 1.38, ZF + .22, 1.56, .88, .08, '#f0f0ec');
    for (let sy = 1.44; sy <= 2.20; sy += .07) bx(g, -369.65, sy, ZF + .17, 1.48, .02, .02, '#d4d4ce');
    bx(g, -369.65, 1.38, ZF + .16, .04, .88, .03, '#c8c8c2');
    addCol(X0, -39.5, X1, -29.2);
    mapRects.push([X0, -39.5, X1, -29.2, '#dcd8d0']);
  }

  // =========================================================================
  // 7) LOTE 7 — CERCO DE ENREDADERA VERDE FRONDOSA + CASITA ESQUINA BUENOS AIRES (x = -382.0..-372.6, mz_next_10)
  // =========================================================================
  {
    // Gran tapial/cerco cubierto de enredadera verde densa (x = -378.8..-372.6, H = 2.75 m, mz_next_10!)
    bx(g, -375.7, 0, ZF + .24, 6.2, 2.65, .48, '#385624');
    addTexPlane(g, 6.2, 2.65, -375.7, 1.325, ZF - .025, Math.PI, texEnredadera, 2.0, 2.0);
    for (let ix = -378.4; ix <= -373.0; ix += 1.05) {
      crowns.add(ix, 1.55 + hsh(ix * 7.1) * .9, ZF - .10, .82, .95, .48, hsh(ix * 3.3) * 6, '#3e6226');
      crowns.add(ix + .3, 2.65 + hsh(ix * 11.3) * .5, ZF + .15, .78, .75, .62, hsh(ix * 5.7) * 6, '#4d742f');
    }
    addCol(-378.8, ZF, -372.6, ZF + .55);

    // Casita/ruina esquina Buenos Aires × Dr. Brunet + tapial en ruinas sobre Bv. Ferrocarril NE (diag_1, diag_2, diag_3!)
    const CW = '#e6e4de', CH7 = 3.25;
    bx(g, -380.4, 0, -35.15, 3.2, CH7, 8.7, CW);
    bx(g, -380.4, CH7 - .10, -35.15, 3.26, .12, 8.76, '#c4c0b6');
    // Cara blanca sobre Buenos Aires con pilastra sutil (diag_1!) + ventana tapiada sobre Dr. Brunet (mz_next_10)
    bx(g, XBA - .03, 0, -35.6, .06, CH7, .75, '#f0eee8');
    bx(g, -380.4, 1.15, ZF - .03, 1.38, 1.05, .08, '#c6c2b8');
    bx(g, -380.4, 1.22, ZF - .05, 1.24, .90, .06, '#eceae2');
    // Muro sur de la casita esquina (conectado sin huecos a la línea diagonal de ruinas y tapiales!)
    addTexPlane(g, 3.2, CH7, -380.4, CH7 / 2, -30.77, 0, texRuinaPlaster, 2.2, 2.2);
    bx(g, -380.3, 1.25, -30.76, .88, .78, .08, '#36322e');
    rejaZ(-380.72, -379.88, -30.71, 1.27, .74, '#242220', .22);
    addCol(XBA, ZF, -378.8, -30.5);
    mapRects.push([XBA, ZF, -378.8, -30.8, '#d6d2c8']);

    // Postes y árbol frente a la enredadera (mz_next_10 y diag_1)
    poles.add(-382.3, 0, -39.2, .15, 7.6, .15, 0, '#6a5a48'); addCol(-382.45, -39.35, -382.15, -39.05);
    poles.add(-375.5, 0, -40.8, .14, 7.2, .14, 0, '#9e9c94'); addCol(-375.65, -40.95, -375.35, -40.65);
    arbol(-376.4, -41.9, 1.05, ['#48722e', '#588238'], 9);
  }

  // =========================================================================
  // 8) FRENTE DIAGONAL SOBRE BV. FERROCARRIL NE (RUINA + TAPIALES ALTOS CERRADOS + PORTONES + REJA — diag_2..7!)
  // =========================================================================
  // Galponcito trasero de Lote 4 (estrictamente detrás del tapial diagonal, cero clipeo!) + medianeras internas
  bx(g, -321.6, 0, -18.5, .24, 2.20, 14.0, '#b4aca0');
  bx(g, -332.8, 0, -19.5, .24, 2.20, 11.0, '#a89e92');
  bx(g, -349.0, 0, -23.7, 6.4, 2.95, 3.4, '#d8d4cc');
  bx(g, -349.0, 1.25, -21.98, 1.35, 1.05, .08, '#46525c');
  addCol(-352.2, -25.4, -345.8, -22.0);
  mapRects.push([-352.2, -25.4, -345.8, -22.0, '#d8d4cc']);

  // Línea ÚNICA continua y cerrada de fondos paralela a Bv. Ferrocarril NE, desde la casita esquina (-378.8) hasta el galpón de ladrillo (-320.8)!
  {
    const xA = -378.8, xB = -320.8;
    const zA = zDiag(xA) - 5.4, zB = zDiag(xB) - 5.4;
    const totalLen = Math.hypot(xB - xA, zB - zA);   // 61.31 m continuos sin ningún hueco!
    const angDiag = Math.atan2(zB - zA, xB - xA);
    const fg = group(xA, zA, -angDiag);   // local +x va hacia SE (de xA a xB); local +z mira SW hacia Bv. Ferrocarril NE!
    g.add(fg);
    // Retorno corto cerrando la unión exacta entre la casita esquina (-378.8, -30.8) y el arranque de la ruina diagonal (-378.8, zA = -29.54)
    bx(g, -378.8, 0, (-30.8 + zA) / 2, .36, 3.05, Math.abs(zA - (-30.8)) + .3, '#a69e90');
    const premPanel = (u0, u1, h) => {
      const w = u1 - u0, cx = (u0 + u1) / 2;
      bx(fg, cx, 0, 0, w, h, .16, '#b0a99e');
      addTexPlane(fg, w, h, cx, h / 2, .095, 0, texPremoldeado, 2.2, 2.1);
      for (let px = u0; px <= u1 + .05; px += 2.2) bx(fg, px, 0, 0, .16, h + .05, .20, '#969086');
    };
    // Tramo 0 (u = 0..13.0): muro en ruinas descascarado con 3 ventanitas oscuras (diag_2 y diag_3!)
    bx(fg, 6.5, 0, 0, 13.0, 3.05, .36, '#a69e90');
    addTexPlane(fg, 13.0, 3.05, 6.5, 1.525, .20, 0, texRuinaPlaster, 2.4, 2.4);
    for (const [wu, ww] of [[3.2, .76], [7.2, .96], [10.4, .92]]) {
      bx(fg, wu, 1.32, .19, ww, .78, .08, '#38302a');
      bx(fg, wu, 1.32, .22, ww + .08, .05, .04, '#5a4a3c');
    }
    // Tramo 1 (u = 13.0..26.8): tapial premoldeado ALTO detrás de Lotes 5–6 (diag_4 izq)
    premPanel(13.0, 26.8, 2.55);
    // Tramo 2 (u = 26.8..39.8): tapial premoldeado ALTO + PORTÓN BLANCO ACANALADO + premoldeado hasta tinglado (diag_4 y diag_5)
    premPanel(26.8, 29.0, 2.68);
    bx(fg, 30.75, .04, 0, 3.45, 2.58, .08, '#dce0e2');
    for (let gx = 29.15; gx <= 32.35; gx += .22) bx(fg, gx, .06, .05, .025, 2.54, .02, '#b4b8bc');
    bx(fg, 30.75, .04, .06, .04, 2.58, .03, '#8c9094');
    premPanel(32.5, 39.8, 2.68);
    // Tramo 3 (u = 39.8..51.6): cercos de chapa ondulada + portón VERDE + portón gris-celeste + premoldeado bajo tinglado abierto (diag_5!)
    bx(fg, 41.1, 0, 0, 2.5, 2.42, .08, '#9a9e9e');
    addTexPlane(fg, 2.5, 2.42, 41.1, 1.21, .06, 0, texChapaGalv, 1.6, 1.6);
    bx(fg, 43.35, .04, 0, 1.95, 2.55, .08, '#426b4a');   // portón de chapa verde oscuro
    bx(fg, 45.85, .04, 0, 2.95, 2.50, .08, '#88949a');   // portón gris-celeste vertical
    for (let gx = 44.50; gx <= 47.20; gx += .32) bx(fg, gx, .06, .05, .025, 2.44, .02, '#626c72');
    premPanel(47.35, 51.6, 2.55);
    // Tramo 4 (u = 51.6..totalLen): murete con 3 pilares altos + reja metálica + tejido hasta el galpón de ladrillo (diag_6 y diag_7!)
    bx(fg, 54.8, 0, 0, 6.4, .62, .24, '#9a9488');
    for (const px of [51.7, 54.8, 57.9]) bx(fg, px, 0, 0, .44, 2.25, .40, '#969084');
    for (let rx = 51.9; rx <= 57.7; rx += .18) bx(fg, rx, .62, 0, .02, 1.56, .02, '#484a4c');
    bx(fg, 54.8, 2.16, 0, 6.0, .03, .03, '#484a4c');
    for (let rx = 58.1; rx <= totalLen; rx += .42) bx(fg, rx, 0, 0, .02, 1.85, .02, '#6c7274');
    bx(fg, (58.1 + totalLen) / 2, 1.84, 0, totalLen - 58.1, .03, .03, '#6c7274');
    // Colisión OBB continua sin huecos
    addColOBB((xA + xB) / 2, (zA + zB) / 2, totalLen / 2, .26, -angDiag);

    // Detalles reales sobre la banquina verde de Bv. Ferrocarril NE (diag_4, diag_5, diag_6!)
    for (const [dx, dz, sx, sy, sz, col] of [
      [35.8, 1.6, 2.8, .75, 1.9, '#9a9084'], [35.2, 1.9, 1.6, .52, 1.3, '#887c6e'], [36.6, 1.4, 1.4, .45, 1.2, '#b0a698']
    ]) bx(fg, dx, 0, dz, sx, sy, sz, col, .12, .08);
    {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(.42, .16, 10, 16), lam({ color: '#26282a' }));
      tire.rotation.x = Math.PI / 2; tire.position.set(46.4, .16, 2.2); fg.add(tire);
    }
    cylIn(fg, 53.4, .24, 2.0, .24, .48, '#284488');
  }

  // Farol callejero oxidado sobre la banquina diagonal (diag_3!)
  poleIn(g, [-367.5, 0, zDiag(-367.5) - 2.2], [-367.5, 7.0, zDiag(-367.5) - 2.2], .07, '#a86452');
  addCol(-367.65, zDiag(-367.5) - 2.35, -367.35, zDiag(-367.5) - 2.05);

  // Hilera densa de árboles sobre la banquina verde ancha de Bv. Ferrocarril NE (diag_1..7 y mz_next_sat!)
  const diagTrees = [
    [-306.5, 1.44, ['#2f5a20', '#3a6827']], [-312.0, 1.40, ['#366224', '#44722c']],
    [-319.4, 1.46, ['#2f5a20', '#3d6b28']], [-324.2, 1.38, ['#3a6827', '#4a7630']],
    [-330.0, 1.44, ['#356024', '#44722c']], [-336.5, 1.38, ['#3d6b28', '#4c7832']],
    [-343.0, 1.42, ['#366224', '#46722e']], [-350.0, 1.40, ['#48722e', '#588238']],
    [-356.5, 1.46, ['#8c5a34', '#9e683c']], [-362.5, 1.42, ['#946036', '#a47040']],   // plátanos otoñales (diag_2..4!)
    [-369.5, 1.38, ['#3a6626', '#4a742e']], [-374.8, 1.44, ['#2f5a20', '#3e6a28']],
    [-379.5, 1.38, ['#366224', '#46702c']]
  ];
  diagTrees.forEach(([tx, sc, cols], idx) => {
    const tz = zDiag(tx) - 3.45;
    arbol(tx, tz, sc, cols, 30 + idx);
  });
  // Árboles extra en el interior de los patios de Lotes 5, 6 y 7
  arbol(-361.5, -24.5, 1.14, ['#4e6e2e', '#6a7836'], 50);
  arbol(-370.5, -26.5, 1.18, ['#366224', '#46722e'], 51);
  arbol(-376.8, -33.2, 1.24, ['#2e581e', '#3d6a28'], 52);
}
