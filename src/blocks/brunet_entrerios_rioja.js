// Manzana Dr. Brunet / Entre Ríos / La Rioja / Av. Centenario (mitad este + frentes completos de Dr. Brunet, Entre Ríos y La Rioja)
// El frente sobre Av. Centenario (incluyendo Franchelli, Lotería y la esquina de La Rioja hasta x = 44) ya vive en sur_clubes_diablito.js.
// Este módulo completa todo el perímetro restante y el pulmón interior, con CERO autos, CERO animales, CERO humanos y CERO bicicletas:
// · Dr. Brunet (x = 32.0..89.5): casa piedra y alero tejas (DB1) · casa revoque gastado y garaje madera (DB2) · casa blanca marcos oliva y portón 3 vidrios (DB3) ·
//   Panadería "La Baguette" con marquesina, cortinas amarillas, bandera argentina y cartel (DB4) · garaje blanco 4 vidrios + pasillo (DB5) ·
//   chalet crema techo chapa gris oscuro (DB6) · casita con ladrillo y garaje miel a un agua con dos huellas (DB7) · esquina verde con eje de carro (DB8/ER1).
// · Entre Ríos (z = -22.5..+42.0): Autoservicio "La Novedad" 2 pisos con toldo, pizarrones y balcón (ER2) · casa retiro reja negra y tejas (ER3) ·
//   casa moderna hormigón visto gris (ER4) · casa gris techo plano con cochera azul oscuro y portón blanco oxidado (ER5) · casona italiana antigua
//   puertas mostaza (ER6) · Entre Ríos 620 casa beige moderna + portones de madera horizontal y tapial con listones de madera en ochava (ER7/LR1).
// · La Rioja (x = 89.5..44.0): largo cerco vivo de hiedra oscura (LR1) · casona crema restaurada + portón madera arqueado (LR2) ·
//   sede histórica "Partido Justicialista Peyrano" ladrillo blanco y celeste (LR3) · casa blanca columna piedra central (LR4) ·
//   casa blanca mansarda tejas oscuras (LR5) · casa frente de piedra laja con portón madera y baranda arriba empalmando en x = 44 (LR6).
// · Pulmón interior: 3 piletas del mapa satelital, medianeras, patios, galpones traseros y arboleda densa.

export function buildBrunetEntreRiosRioja(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, gableIn, poleIn, flat, lam, signIn, colLocal,
    addCol, addColOBB, addTree, addBush,
    trunks, crowns, poles,
    mapRects, plazaRects,
  } = ctx;

  // Excluir patios/medianeras/árboles aleatorios de autofill en el sector nuevo (sin pisar las zonas ya excluidas de Av. Centenario)
  plazaRects.push(
    [32.0, -39.5, 89.5, -25.0],
    [38.0, -25.0, 89.5, 18.0],
    [44.0, 18.0, 89.5, 42.0],
  );

  // RNG determinista
  let seed = 0x4252554e;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pk = arr => arr[Math.floor(rng() * arr.length)];

  const g = group(0, 0);

  // =========================================================================
  // TEXTURAS CANVAS PROCEDURALES (cacheadas una sola vez)
  // =========================================================================
  const makeTex = (w, h, draw, repX = 1, repY = 1) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (repX !== 1 || repY !== 1) t.repeat.set(repX, repY);
    return t;
  };
  const texBox = (parent, x, y0, z, sx, sy, sz, map, col = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      new THREE.MeshLambertMaterial({ map, color: col })
    );
    m.position.set(x, y0 + sy / 2, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const tileRoofTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#92402b';
    cx.fillRect(0, 0, w, h);
    const cols = ['#9b4731', '#873b27', '#b05a40', '#7e3724'];
    for (let py = 0; py < h; py += 16) {
      for (let px = 0; px < w; px += 12) {
        cx.fillStyle = cols[((px / 12) + (py / 16)) % cols.length];
        cx.fillRect(px + 1, py + 1, 10, 14);
      }
      cx.fillStyle = 'rgba(42,18,12,0.42)';
      cx.fillRect(0, py + 14, w, 2);
    }
  }, 4, 2);

  const brickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#8b8378';
    cx.fillRect(0, 0, w, h);
    const cols = ['#8c523c', '#784330', '#9e6249', '#6b4534', '#854e38'];
    let s2 = 317;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
  }, 3, 2);

  const lightBrickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#e2ddd3';
    cx.fillRect(0, 0, w, h);
    const cols = ['#d5c5ab', '#cbb79a', '#dfd2bc', '#c2ad8e'];
    let s2 = 463;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
  }, 3, 2);

  const louveredShutterTex = makeTex(64, 128, (cx, w, h) => {
    cx.fillStyle = '#f2f2ee';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#dcdad2';
    cx.lineWidth = 4;
    cx.strokeRect(2, 2, w - 4, h - 4);
    cx.fillStyle = '#c8c8c2';
    for (let py = 10; py < h - 10; py += 6) {
      if (Math.abs(py - h / 2) > 6) cx.fillRect(8, py, w - 16, 2.5);
    }
    cx.fillStyle = '#eae8e0';
    cx.fillRect(4, h / 2 - 4, w - 8, 8);
  });

  const mullionWinTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#29343e';
    cx.fillRect(0, 0, w, h);
    cx.fillStyle = 'rgba(236,238,242,0.22)';
    cx.fillRect(8, 8, 40, h - 16);
    cx.fillRect(w - 48, 8, 40, h - 16);
    cx.fillStyle = '#f0f0ec';
    cx.fillRect(0, 0, w, 6);
    cx.fillRect(0, h - 6, w, 6);
    cx.fillRect(0, 0, 6, h);
    cx.fillRect(w - 6, 0, 6, h);
    for (const gx of [42, 84]) cx.fillRect(gx, 0, 4, h);
    for (const gy of [42, 84]) cx.fillRect(0, gy, w, 4);
  });

  const eavesStripedTex = makeTex(128, 32, (cx, w, h) => {
    cx.fillStyle = '#d8d5ce';
    cx.fillRect(0, 0, w, h);
    for (let px = 0; px < w; px += 8) {
      cx.fillStyle = ((px / 8) & 1) ? '#9b9992' : '#cfccc4';
      cx.fillRect(px, 4, 4, h - 6);
    }
    cx.fillStyle = '#8f8d87';
    cx.fillRect(0, 0, w, 4);
  }, 6, 1);

  const stoneTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#8c7e6d';
    cx.fillRect(0, 0, w, h);
    const st = ['#b39e85', '#99826a', '#c4b49c', '#887460', '#a98e72', '#cfc4b0'];
    let s2 = 821;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 6; row++) {
      let x = -8;
      const y = row * 21;
      while (x < w) {
        const bw = 18 + Math.floor(rr() * 20), bh = 16 + Math.floor(rr() * 4);
        cx.fillStyle = st[Math.floor(rr() * st.length)];
        cx.fillRect(x + 2, y + 2, bw - 3, bh - 3);
        x += bw;
      }
    }
  }, 2, 1.5);

  const cleanWhiteBrickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#d8d5cc';
    cx.fillRect(0, 0, w, h);
    const cols = ['#f4f3ee', '#eeede7', '#f7f6f2', '#e9e7e0'];
    for (let py = 0, row = 0; py < h; py += 10, row++) {
      const off = (row % 2) * 14;
      for (let px = -28; px < w + 28; px += 28) {
        cx.fillStyle = cols[((px / 28 + row) & 3 + 4) & 3];
        cx.fillRect(px + off + 1, py + 1, 26, 8);
      }
    }
  }, 1.5, 2.5);

  const weatheredTerracottaTex = makeTex(256, 128, (cx, w, h) => {
    cx.fillStyle = '#a8523d';
    cx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      cx.fillStyle = 'rgba(72,28,18,0.22)';
      cx.fillRect(x, 0, 2, h);
    }
    let s2 = 503;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let k = 0; k < 28; k++) {
      cx.fillStyle = k % 3 === 0 ? 'rgba(223,216,205,0.55)' : 'rgba(92,40,28,0.34)';
      cx.fillRect(rr() * (w - 18), rr() * (h - 14), 8 + rr() * 24, 6 + rr() * 16);
    }
  }, 2, 1);

  const darkWoodPlankTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#4e301f';
    cx.fillRect(0, 0, w, h);
    const cols = ['#563522', '#492c1c', '#623d28', '#422718'];
    for (let x = 0, i = 0; x < w; x += 16, i++) {
      cx.fillStyle = cols[i % cols.length];
      cx.fillRect(x + 1, 0, 14, h);
      cx.fillStyle = 'rgba(22,12,6,0.45)';
      cx.fillRect(x, 0, 2, h);
    }
  }, 3, 1);

  const weatheredGreyWallTex = makeTex(256, 128, (cx, w, h) => {
    cx.fillStyle = '#c8cbc6';
    cx.fillRect(0, 0, w, h);
    let s2 = 719;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let k = 0; k < 55; k++) {
      cx.fillStyle = k % 3 === 0 ? 'rgba(228,230,224,0.36)' : (k % 2 ? 'rgba(136,142,133,0.28)' : 'rgba(104,110,102,0.24)');
      cx.fillRect(rr() * w, rr() * h, 10 + rr() * 34, 8 + rr() * 28);
    }
    cx.fillStyle = 'rgba(84,88,82,0.32)';
    cx.fillRect(0, h - 18, w, 18);
  }, 2, 1.5);

  const drawPleatedCurtain = (cx, x0, x1, h) => {
    for (let x = x0; x < x1; x += 6) {
      cx.fillStyle = ((x / 6) & 1) ? '#ecc444' : '#cfa228';
      cx.fillRect(x, 0, 5, h);
      cx.fillStyle = '#f6db6b';
      cx.fillRect(x + 1, 0, 2, h);
    }
  };

  const drawBaguetteBadge = (cx, mx, my, alpha = 1) => {
    cx.save();
    cx.globalAlpha = alpha;
    cx.fillStyle = 'rgba(28,22,17,0.72)';
    cx.beginPath();
    cx.ellipse(mx, my, 46, 30, 0, 0, Math.PI * 2);
    cx.fill();
    cx.strokeStyle = '#ffffff';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.ellipse(mx, my, 44, 28, 0, 0, Math.PI * 2);
    cx.stroke();
    // pequeña silueta de pan arriba
    cx.fillStyle = '#f2e8cc';
    cx.beginPath();
    cx.ellipse(mx, my - 17, 13, 4.5, -0.12, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = '#ffffff';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = 'italic bold 19px serif';
    cx.fillText('La Baguette', mx, my - 1);
    cx.font = 'bold 7px sans-serif';
    cx.fillText('PANADERÍA Y CONFITERÍA', mx, my + 16);
    cx.restore();
  };

  const baguetteWinLeftTex = makeTex(256, 256, (cx, w, h) => {
    cx.fillStyle = '#241d17';
    cx.fillRect(0, 0, w, h);
    // estantes tenues del interior
    cx.fillStyle = '#3b2c20';
    cx.fillRect(58, 70, 140, 8);
    cx.fillRect(58, 128, 140, 8);
    drawPleatedCurtain(cx, 0, 42, h);
    drawPleatedCurtain(cx, 214, w, h);
    drawBaguetteBadge(cx, 128, 108, 0.96);
    // banda blanca inferior translúcida
    cx.fillStyle = 'rgba(246,244,238,0.88)';
    cx.fillRect(0, 185, w, 26);
    cx.fillStyle = '#3d2c1e';
    cx.font = 'bold 10px serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText('Empanadas · Sandwiches · Tortas', 128, 198);
  });

  const baguetteDoorTex = makeTex(256, 320, (cx, w, h) => {
    cx.fillStyle = '#462c1d';
    cx.fillRect(0, 0, w, h);
    // zócalos inferiores de madera y divisor central
    cx.fillStyle = '#3a2215';
    cx.fillRect(0, 232, w, 88);
    cx.fillStyle = '#26160d';
    cx.fillRect(126, 0, 4, h);
    for (const [gx, gw] of [[14, 102], [140, 102]]) {
      cx.fillStyle = '#1f1813';
      cx.fillRect(gx, 14, gw, 206);
      // cortina amarilla recogida en reloj de arena
      cx.fillStyle = '#ecc444';
      cx.beginPath();
      cx.moveTo(gx + 10, 14);
      cx.lineTo(gx + gw - 10, 14);
      cx.quadraticCurveTo(gx + gw / 2 + 12, 118, gx + gw - 10, 220);
      cx.lineTo(gx + 10, 220);
      cx.quadraticCurveTo(gx + gw / 2 - 12, 118, gx + 10, 14);
      cx.fill();
      cx.fillStyle = '#c89b24';
      cx.fillRect(gx + gw / 2 - 10, 112, 20, 8);
    }
    // manijas doradas y calcos en hoja izquierda
    cx.fillStyle = '#d6b252';
    cx.fillRect(117, 134, 6, 34);
    cx.fillRect(133, 134, 6, 34);
    cx.fillStyle = '#4aa0e0';
    cx.fillRect(22, 132, 18, 18);
    cx.fillStyle = '#f2f2ee';
    cx.fillRect(24, 156, 16, 12);
  });

  const baguetteWinRightTex = makeTex(256, 256, (cx, w, h) => {
    cx.fillStyle = '#241d17';
    cx.fillRect(0, 0, w, h);
    // bandera argentina vertical centrada
    cx.fillStyle = '#6eb4e8';
    cx.fillRect(76, 0, 34, h);
    cx.fillStyle = '#f4f6f8';
    cx.fillRect(110, 0, 36, h);
    cx.fillStyle = '#e5bd3d';
    cx.beginPath(); cx.arc(128, 96, 8, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#6eb4e8';
    cx.fillRect(146, 0, 34, h);
    cx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let x = 84; x < 176; x += 22) cx.fillRect(x, 0, 5, h);
    drawPleatedCurtain(cx, 0, 42, h);
    drawPleatedCurtain(cx, 214, w, h);
    drawBaguetteBadge(cx, 128, 108, 0.72);
    cx.fillStyle = 'rgba(246,244,238,0.88)';
    cx.fillRect(0, 185, w, 26);
    cx.fillStyle = '#3d2c1e';
    cx.font = 'bold 10px serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText('Facturas · Postres · Masas', 128, 198);
  });

  const whiteBrickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#c5bfb5';
    cx.fillRect(0, 0, w, h);
    const cols = ['#d8d4cb', '#cbc5b9', '#998b7b', '#e2ded6', '#b7afa2'];
    let s2 = 613;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
    cx.fillStyle = 'rgba(72,62,48,0.20)';
    cx.fillRect(0, h - 22, w, 22);
  }, 3, 2);

  const weatheredTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#d3ccb9';
    cx.fillRect(0, 0, w, h);
    let s2 = 409;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let k = 0; k < 42; k++) {
      cx.fillStyle = k % 2 ? 'rgba(135,122,98,0.18)' : 'rgba(240,236,225,0.22)';
      cx.fillRect(rr() * w, rr() * h, 14 + rr() * 28, 10 + rr() * 26);
    }
    cx.fillStyle = 'rgba(105,94,76,0.28)';
    cx.fillRect(0, 0, w, 14);
    cx.fillRect(0, h - 18, w, 18);
  }, 2, 1.5);

  const rustyGateTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#dcdbd5';
    cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#6d452c';
    for (const [x, y, rw, rh] of [[12, 62, 24, 44], [46, 80, 22, 34], [82, 52, 26, 48], [26, 20, 18, 26], [96, 18, 18, 24]]) {
      cx.fillRect(x, y, rw, rh);
    }
    cx.strokeStyle = '#6f6c66';
    cx.lineWidth = 3;
    cx.beginPath(); cx.moveTo(w / 2, 0); cx.lineTo(w / 2, h); cx.stroke();
  });

  const laBaguetteLogoTex = makeTex(256, 128, (cx, w, h) => {
    cx.fillStyle = '#dfc24b';
    cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#25211b';
    cx.fillRect(62, 14, 132, 92);
    cx.strokeStyle = '#ece0b0';
    cx.lineWidth = 4;
    cx.beginPath();
    cx.ellipse(128, 56, 58, 34, 0, 0, Math.PI * 2);
    cx.stroke();
    cx.fillStyle = '#ffffff';
    cx.font = 'bold 24px serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText('La Baguette', 128, 52);
    cx.font = '12px sans-serif';
    cx.fillStyle = '#e8dec0';
    cx.fillText('PANADERÍA', 128, 76);
  });

  const chalkboardTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#242728';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#7e5536';
    cx.lineWidth = 6;
    cx.strokeRect(3, 3, w - 6, h - 6);
    cx.fillStyle = '#ebe8dc';
    cx.font = 'bold 12px sans-serif';
    for (let k = 0; k < 6; k++) {
      cx.fillText('OFERTA $ ' + (1300 + k * 400), 14, 24 + k * 18);
    }
  });

  const laNovedadSignTex = makeTex(128, 256, (cx, w, h) => {
    cx.fillStyle = '#f4f4f0';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#c83434';
    cx.lineWidth = 5;
    cx.strokeRect(4, 4, w - 8, h - 8);
    cx.strokeStyle = '#1d3268';
    cx.lineWidth = 3;
    cx.strokeRect(10, 10, w - 20, h - 20);
    cx.fillStyle = '#1d3268';
    cx.font = 'bold 16px sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    const col1 = 'AUTOSERVICIO', col2 = 'LA NOVEDAD';
    for (let i = 0; i < col1.length; i++) cx.fillText(col1[i], 38, 28 + i * 18);
    for (let i = 0; i < col2.length; i++) cx.fillText(col2[i], 90, 38 + i * 20);
  });

  const pjSignTex = makeTex(256, 96, (cx, w, h) => {
    cx.fillStyle = '#eef2f6';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#4e7aa8';
    cx.lineWidth = 4;
    cx.strokeRect(4, 4, w - 8, h - 8);
    cx.fillStyle = '#1e4276';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = 'bold 26px sans-serif';
    cx.fillText('PARTIDO', 128, 24);
    cx.fillText('JUSTICIALISTA', 128, 52);
    cx.font = 'italic 18px serif';
    cx.fillText('Peyrano', 128, 78);
  });

  // =========================================================================
  // HELPERS DE CONSTRUCCIÓN
  // =========================================================================
  const rejaV = (p, x, y0, z, w, h, col, step = 0.14) => {
    const n = Math.max(2, Math.round(w / step));
    for (let k = 0; k <= n; k++) bx(p, x - w / 2 + (w * k) / n, y0, z, 0.026, h, 0.026, col);
    bx(p, x, y0 + 0.01, z, w + 0.02, 0.035, 0.035, col);
    bx(p, x, y0 + h - 0.04, z, w + 0.02, 0.035, 0.035, col);
  };
  const rejaH = (p, x, y0, z, w, h, col, step = 0.14) => {
    for (let py = y0 + 0.06; py < y0 + h; py += step) bx(p, x, py, z, w, 0.026, 0.026, col);
    for (const sx of [-w / 2, 0, w / 2]) bx(p, x + sx, y0, z, 0.04, h, 0.04, col);
  };
  const winZ = (p, x, y0, z, w, h, opts = {}) => {
    const frame = opts.frame || '#eceae4';
    const glass = opts.glass || '#2f3d47';
    bx(p, x, y0, z, w + 0.08, h + 0.08, 0.05, frame);
    bx(p, x, y0 + 0.04, z + 0.015, w, h, 0.04, glass);
    if (opts.shutter) {
      const sw = w * 0.42;
      bx(p, x - w / 2 - sw / 2 - 0.02, y0 + 0.02, z + 0.025, sw, h + 0.02, 0.04, opts.shutter);
      bx(p, x + w / 2 + sw / 2 + 0.02, y0 + 0.02, z + 0.025, sw, h + 0.02, 0.04, opts.shutter);
    }
    if (opts.roller) {
      const rh = h * opts.roller;
      bx(p, x, y0 + 0.04 + (h - rh), z + 0.035, w - 0.04, rh, 0.02, opts.rollerCol || '#e4e2dc');
      for (let py = y0 + 0.08 + (h - rh); py < y0 + h; py += 0.11) {
        bx(p, x, py, z + 0.045, w - 0.04, 0.014, 0.01, '#b8b4ac');
      }
    }
    if (opts.curtain) {
      bx(p, x - w * 0.28, y0 + 0.06, z + 0.028, w * 0.25, h - 0.08, 0.015, opts.curtain);
      bx(p, x + w * 0.28, y0 + 0.06, z + 0.028, w * 0.25, h - 0.08, 0.015, '#eceae4');
    }
    if (opts.grille) rejaV(p, x, y0 + 0.04, z + 0.06, w, h, opts.grille, 0.14);
  };
  const doorZ = (p, x, y0, z, w = 0.95, h = 2.15, col = '#6b472d', frame = '#e8e4da', glassTop = false) => {
    bx(p, x, y0, z, w + 0.08, h + 0.04, 0.05, frame);
    bx(p, x, y0, z + 0.015, w, h, 0.04, col);
    if (glassTop) bx(p, x, y0 + h * 0.62, z + 0.025, w * 0.62, h * 0.28, 0.02, '#2d3b46');
  };
  const addBareTree = (x, z, s = 1.0, _sparse = false, crownCols = null) => {
    const pal = crownCols || ['#3e6e2c', '#4a7a34', '#376127', '#54843b'];
    const th = 2.2 * s;
    trunks.add(x, 0, z, 0.36 * s, th, 0.36 * s, 0, '#5b4330');
    const cr = 2.05 * s;
    crowns.add(x, th + cr * 0.65, z, cr, cr * 0.92, cr, rng() * 6, pk(pal));
    crowns.add(x + (rng() - 0.5) * 0.85 * s, th + cr * 1.08, z + (rng() - 0.5) * 0.85 * s, cr * 0.72, cr * 0.68, cr * 0.72, rng() * 6, pk(pal));
    addCol(x - 0.25 * s, z - 0.25 * s, x + 0.25 * s, z + 0.25 * s, 3.0);
  };
  const addUtilityPole = (x, z, h = 7.6, col = '#6f5c4a', rPole = 0.1, crossAng = 0, coil = false) => {
    poles.add(x, 0, z, rPole * 1.4, h, rPole * 1.4, 0, col);
    addCol(x - 0.16, z - 0.16, x + 0.16, z + 0.16, h);
    if (crossAng !== null) {
      const len = 1.4;
      bx(g, x, h - 0.35, z, Math.abs(Math.cos(crossAng)) * len + 0.12, 0.09, Math.abs(Math.sin(crossAng)) * len + 0.12, col);
    }
    if (coil) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.038, 6, 14), lam({ color: '#1e2022' }));
      m.position.set(x, h - 1.35, z);
      m.rotation.y = crossAng || 0;
      g.add(m);
    }
  };
  const addTrashBin = (x, z, withBag = true) => {
    const bg = group(x, z);
    poles.add(x, 0, z, 0.055, 0.95, 0.055, 0, '#222426');
    bx(bg, 0, 0.85, 0, 0.52, 0.36, 0.38, '#26292d');
    if (withBag) bx(bg, 0, 0.92, 0, 0.38, 0.22, 0.26, '#2e3136');
  };

  // =========================================================================
  // 1) SUELO INTERIOR, VEREDAS SIN SOLAPAR A sur_clubes_diablito.js Y CORDÓN AMARILLO
  // =========================================================================
  // Pasto base interior (empieza después de x=42 / x=38 / x=46 donde ya puso pasto sur_clubes_diablito.js)
  flat.rect(42.0, -39.5, 89.5, -25.0, 0.048, '#658b3d');
  flat.rect(38.0, -25.0, 89.5, 18.0, 0.048, '#658b3d');
  flat.rect(46.0, 18.0, 89.5, 42.0, 0.048, '#658b3d');
  flat.rect(81.8, -39.5, 89.5, -22.5, 0.056, '#6e9442');   // terreno verde esquina Dr. Brunet / Entre Ríos

  // Pasto de vereda (y = 0.205 -> 0.100) y entradas/baldosas (y = 0.213 -> 0.108)
  // Dr. Brunet (arranca en x = 42.0 para cero overlap con sur_clubes_diablito.js)
  flat.rect(42.0, -42.9, 89.5, -39.5, 0.205, '#6c9041');
  flat.rect(42.0, -42.9, 52.6, -39.5, 0.213, '#cbc4b8');   // vereda embaldosada DB2/DB3
  flat.rect(52.6, -42.9, 61.8, -39.5, 0.213, '#b86852');   // vereda baldosas terracota Panadería La Baguette DB4
  flat.rect(61.8, -42.9, 65.8, -39.5, 0.213, '#c8c3b8');   // entrada garaje DB5
  flat.rect(65.8, -42.9, 73.0, -39.5, 0.213, '#c9c4b9');   // vereda embaldosada chalet DB6
  flat.rect(73.0, -40.9, 83.4, -39.5, 0.213, '#cac5ba');   // vereda junto a casa DB7 (franja verde al borde)
  flat.rect(75.1, -42.9, 76.2, -40.9, 0.213, '#cac5ba');   // caminito hacia la puerta de DB7
  flat.rect(79.3, -42.9, 79.95, -40.9, 0.213, '#c5c0b5');  // huella derecha garaje miel DB7
  flat.rect(80.65, -42.9, 81.3, -40.9, 0.213, '#c5c0b5');  // huella izquierda garaje miel DB7

  // Entre Ríos (x = 89.5..92.9, z = -39.5..42.0)
  flat.rect(89.5, -39.5, 92.9, 42.0, 0.205, '#6b8f40');
  flat.rect(89.5, -22.5, 92.9, -11.5, 0.213, '#b86852');   // vereda baldosas rojas Autoservicio La Novedad
  flat.rect(89.5, -11.5, 92.9, -2.5, 0.213, '#c6c2b8');    // entrada ER3
  flat.rect(89.5, 7.2, 92.9, 11.2, 0.213, '#c4bfb4');      // entrada cochera azul ER5
  flat.rect(89.5, 16.0, 92.9, 18.8, 0.213, '#c4bfb4');     // entrada portón oxidado ER5
  flat.rect(89.5, 18.8, 92.9, 42.0, 0.213, '#c9c5bc');     // vereda embaldosada ER6 + Entre Ríos 620 + ochava

  // La Rioja (z = 42.0..45.4, arranca en x = 45.0 para cero overlap con sur_clubes_diablito.js)
  flat.rect(45.0, 42.0, 89.5, 45.4, 0.205, '#6b8f40');
  flat.rect(45.0, 42.0, 46.8, 45.4, 0.213, '#c5c0b5');     // entrada garaje madera LR6
  flat.rect(46.8, 42.0, 57.2, 43.8, 0.213, '#be7a63');     // vereda terracota LR5/LR6
  flat.rect(57.2, 42.0, 62.4, 43.8, 0.213, '#c2937c');     // vereda LR4
  flat.rect(59.2, 43.8, 60.6, 45.4, 0.213, '#bdb9b0');     // caminito LR4
  flat.rect(62.4, 42.0, 64.8, 45.4, 0.213, '#c2bdb2');     // entrada portón madera LR4
  flat.rect(71.4, 42.0, 75.8, 43.8, 0.213, '#c9c5bc');     // vereda LR2
  flat.rect(75.8, 42.0, 78.2, 45.4, 0.213, '#c4bfb5');     // entrada portón madera arqueado LR2
  flat.rect(78.2, 42.0, 92.9, 43.8, 0.213, '#cac6bd');     // vereda larga junto a hiedra + esquina Entre Ríos

  // Cordones amarillos en esquina Dr. Brunet/Entre Ríos y esquina Entre Ríos/La Rioja
  bx(g, 87.2, 0.112, -39.56, 5.2, 0.014, 0.14, '#d8b13a');
  bx(g, 92.96, 0.112, -37.2, 0.14, 0.014, 5.0, '#d8b13a');
  bx(g, 87.2, 0.112, 45.46, 5.2, 0.014, 0.14, '#d8b13a');
  bx(g, 92.96, 0.112, 40.0, 0.14, 0.014, 5.2, '#d8b13a');

  // =========================================================================
  // 2) FRENTE DR. BRUNET (x = 32.0 -> 89.5, z = -39.5, mirando a -Z)
  //    Con ry = Math.PI: +X local = oeste (-X), -X local = este (+X), +Z local = calle (-Z)
  // =========================================================================
  // DB1 — Casa blanca con zócalo de piedra, reja de rombos y alero inclinado de tejas rojas (x = 32.0..37.6)
  {
    const c = group(34.8, -39.5, Math.PI);
    bx(c, 0, 0, -4.5, 5.6, 3.65, 9.0, '#f2f1ec');
    texBox(c, 1.35, 0, 0.03, 2.8, 0.92, 0.08, stoneTex);
    winZ(c, 1.35, 0.96, 0.02, 1.5, 1.25, { grille: '#262a2e' });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.25), lam({ map: tileRoofTex }));
    roof.position.set(-1.35, 2.55, 0.45);
    roof.rotation.x = 0.42;
    roof.castShadow = true;
    c.add(roof);
    doorZ(c, -1.35, 0, 0.02, 0.9, 2.15, '#e8e6e0', '#8d7a64', true);
    colLocal(c, -2.8, -9.0, 2.8, 0, '#f2f1ec');
  }
  addBush(36.1, -40.2, 0.8, 0);

  // DB2 — Casa revoque gastado manchado con portón madera doble y 2 ventanas con persiana (x = 37.6..45.8)
  {
    const c = group(41.7, -39.5, Math.PI);
    texBox(c, 0, 0, -5.5, 8.2, 3.55, 11.0, weatheredTex);
    bx(c, 0, 3.55, -5.5, 8.35, 0.16, 11.15, '#a8a296');
    // Portón doble madera a la derecha (oeste, lx = +1.3..+3.9 -> x = 37.8..40.4)
    bx(c, 2.65, 0, -0.05, 2.55, 2.35, 0.12, '#6b4228');
    for (const sx of [2.05, 3.25]) bx(c, sx, 1.65, 0.03, 0.85, 0.45, 0.02, '#34414c');
    doorZ(c, -0.45, 0, 0.02, 0.88, 2.15, '#7c4c2f', '#bcb4a4');
    winZ(c, 0.78, 0.9, 0.02, 1.15, 1.15, { roller: 1.0, rollerCol: '#e4dfd0' });
    winZ(c, -2.15, 0.9, 0.02, 1.35, 1.15, { roller: 1.0, rollerCol: '#e4dfd0' });
    colLocal(c, -4.1, -11.0, 4.1, 0, '#cfc8b8');
  }

  // DB3 — Casa blanca prolija con marco/cenefa/zócalo beige-oliva, puerta angosta y portón 3 vidrios (x = 45.8..52.6)
  {
    const c = group(49.2, -39.5, Math.PI);
    bx(c, 0, 0, -6.5, 6.8, 3.65, 13.0, '#f4f4f0');
    bx(c, 0, 3.30, 0.04, 6.85, 0.36, 0.12, '#b9b59a');     // cenefa oliva arriba
    bx(c, 0, 0, 0.03, 6.82, 0.68, 0.08, '#b9b59a');        // zócalo oliva
    for (const px of [-3.32, 3.32]) bx(c, px, 0, 0.04, 0.20, 3.65, 0.10, '#b9b59a');
    // Portón blanco 3 paños con 3 rajas verticales de vidrio (oeste x = 46.0..48.6)
    bx(c, 1.95, 0, 0.04, 2.55, 2.28, 0.06, '#ecece6');
    for (const gx of [1.28, 1.95, 2.62]) bx(c, gx, 0.68, 0.08, 0.16, 1.25, 0.02, '#2d3740');
    doorZ(c, -0.15, 0, 0.04, 0.88, 2.25, '#f2f2ee', '#b9b59a', true);
    winZ(c, -1.95, 0.92, 0.04, 1.45, 1.18, { roller: 1.0, rollerCol: '#eae8e0' });
    bx(c, -2.95, 1.7, 0.04, 0.38, 0.34, 0.04, '#8b7b65');
    colLocal(c, -3.4, -13.0, 3.4, 0, '#f4f4f0');
  }
  addBareTree(41.8, -41.5, 1.05);
  addBareTree(48.4, -41.6, 1.1);

  // DB4 — PANADERÍA "LA BAGUETTE" (x = 52.6..61.8, fidela fotos reales sin autos ni bicicletas!)
  {
    const c = group(57.2, -39.5, Math.PI);
    // Cuerpo trasero + fachada crema cálida
    bx(c, 0, 0, -6.55, 9.2, 4.15, 11.9, '#f1e8da');
    bx(c, 0, 2.60, -0.30, 9.2, 1.55, 0.62, '#f1e8da');
    bx(c, -3.25, 0, -0.30, 2.70, 2.62, 0.62, '#f1e8da');
    bx(c, 4.16, 0, -0.35, 0.88, 2.62, 0.50, '#f1e8da');
    // Friso superior salmón-terracota con molduras + pilastra izquierda + zócalo residencial
    bx(c, 0, 3.56, 0.03, 9.24, 0.59, 0.12, '#c9765f');
    bx(c, 0, 3.52, 0.04, 9.26, 0.06, 0.14, '#e7ddd0');
    bx(c, 0, 4.11, 0.04, 9.26, 0.06, 0.14, '#b4604c');
    bx(c, -4.50, 0, 0.03, 0.22, 4.15, 0.12, '#c9765f');
    bx(c, -3.25, 0, 0.02, 2.72, 0.68, 0.08, '#b85c48');
    // Puerta blanca residencial a la izquierda (este) con reja vertical y dintel marrón
    doorZ(c, -3.72, 0, 0.02, 0.90, 2.10, '#f2f2ee', '#d8d2c6');
    bx(c, -3.72, 0.22, 0.045, 0.16, 1.58, 0.02, '#2d3740');
    bx(c, -3.72, 2.12, 0.04, 1.14, 0.32, 0.08, '#7c4b2c');
    // Marquesina inclinada de chapa salmón desgastada + cenefa de madera vertical + cielorraso oscuro
    {
      const mq = new THREE.Mesh(new THREE.BoxGeometry(6.62, 0.08, 0.84), lam({ map: weatheredTerracottaTex }));
      mq.position.set(1.28, 2.68, 0.38);
      mq.rotation.x = 0.34;
      mq.castShadow = mq.receiveShadow = true;
      c.add(mq);
    }
    texBox(c, 1.28, 2.36, 0.32, 6.54, 0.28, 0.06, darkWoodPlankTex);
    bx(c, 1.28, 2.48, -0.25, 6.50, 0.12, 0.62, '#3a2418');
    // Cartel colgante de hierro perpendicular sobre la entrada
    bx(c, 0.58, 3.00, 0.18, 0.08, 0.08, 0.52, '#2b2420');
    bx(c, 0.58, 3.85, 0.18, 0.08, 0.08, 0.52, '#2b2420');
    bx(c, 0.58, 2.98, 0.42, 0.08, 0.96, 0.44, '#362922');
    bx(c, 0.58, 3.04, 0.42, 0.10, 0.22, 0.34, '#6e4c36');
    bx(c, 0.58, 3.44, 0.42, 0.10, 0.26, 0.36, '#d6b665');
    // Hall de acceso hundido (piso) + puertas dobles centrales hundidas con cortinas reloj de arena
    bx(c, 0.60, 0.01, -0.28, 1.70, 0.06, 0.64, '#d6cdbe');
    texBox(c, 0.60, 0.05, -0.56, 1.62, 2.30, 0.06, baguetteDoorTex);
    // Vidriera izquierda (este, lx = -1.06): zócalo madera + vidrio "La Baguette" + retorno 3D hacia puerta
    texBox(c, -1.06, 0, -0.28, 1.68, 0.56, 0.58, darkWoodPlankTex);
    texBox(c, -1.06, 0.56, 0.01, 1.68, 1.78, 0.04, baguetteWinLeftTex);
    texBox(c, -0.22, 0.56, -0.29, 0.04, 1.78, 0.58, baguetteWinLeftTex);
    for (const px of [-1.90, -0.22]) bx(c, px, 0, 0.02, 0.08, 2.36, 0.08, '#3b2417');
    // Vidriera derecha (oeste, lx = +2.22): zócalo madera + vidrio con bandera argentina + retorno 3D hacia puerta
    texBox(c, 2.22, 0, -0.28, 1.60, 0.56, 0.58, darkWoodPlankTex);
    texBox(c, 2.22, 0.56, 0.01, 1.60, 1.78, 0.04, baguetteWinRightTex);
    texBox(c, 1.42, 0.56, -0.29, 0.04, 1.78, 0.58, baguetteWinRightTex);
    for (const px of [1.42, 3.02]) bx(c, px, 0, 0.02, 0.08, 2.36, 0.08, '#3b2417');
    // Pilar blanco de ladrillos a la derecha de la vidriera + puerta marrón angosta + pilar exterior
    texBox(c, 3.36, 0, 0.02, 0.68, 2.40, 0.64, cleanWhiteBrickTex);
    bx(c, 4.12, 0, -0.10, 0.84, 2.34, 0.08, '#663d24');
    bx(c, 4.12, 1.18, -0.05, 0.86, 0.08, 0.04, '#452818');
    bx(c, 4.55, 0, 0.02, 0.14, 2.40, 0.60, '#f2f1ec');
    colLocal(c, -4.6, -12.5, 4.6, 0.4, '#c9765f');
  }
  addUtilityPole(59.1, -41.3, 7.6, '#6d5a47', 0.1, 0, true);
  addBareTree(52.8, -41.5, 1.12);

  // DB5 — Garaje blanco 4 vidrios + pasillo con pilar (x = 61.8..65.8)
  {
    const c = group(63.8, -39.5, Math.PI);
    bx(c, 0.5, 0, -4.5, 3.0, 3.35, 9.0, '#eceae3');
    bx(c, 0.5, 0, 0.03, 2.55, 2.28, 0.06, '#f2f1ed');
    for (let gx = -0.35; gx <= 1.40; gx += 0.58) bx(c, gx, 1.72, 0.07, 0.42, 0.32, 0.02, '#34414c');
    bx(c, -1.5, 0, 0.02, 1.0, 2.35, 0.22, '#eceae3');      // tapial blanco junto al pasillo
    colLocal(c, -2.0, -9.0, 2.0, 0, '#eceae3');
  }
  addBareTree(62.4, -41.5, 1.08);

  // DB6 — Chalet crema techo de chapa gris oscuro a dos aguas (x = 65.8..73.0)
  {
    const c = group(69.4, -39.5, Math.PI);
    bx(c, 0, 0, -6.0, 7.2, 2.95, 12.0, '#eeeae0');
    gableIn(c, 0, 2.95, -6.0, 7.6, 1.85, 12.4, '#484e54', 0);
    bx(c, 0, 2.86, 0.22, 7.5, 0.16, 0.12, '#f2f1ec');      // cenefa calada blanca
    // Portón marrón a la derecha (oeste x = 66.2..68.8), ventana, puerta y ventana + AC a la izquierda
    bx(c, 2.15, 0, 0.04, 2.45, 2.28, 0.06, '#753f28');
    for (const px of [1.55, 2.75]) bx(c, px, 0.12, 0.08, 0.88, 2.05, 0.02, '#5c2f1c');
    winZ(c, 0.18, 0.85, 0.04, 1.35, 1.25, { roller: 1.0, rollerCol: '#eceae4', grille: '#2d3136' });
    doorZ(c, -1.25, 0, 0.03, 0.85, 2.15, '#784028', '#d6d2c8');
    winZ(c, -2.55, 0.85, 0.04, 1.35, 1.25, { roller: 1.0, rollerCol: '#eceae4', grille: '#2d3136' });
    bx(c, -3.35, 0.18, 0.22, 0.65, 0.5, 0.3, '#dcdad4');     // equipo aire acondicionado bajo
    colLocal(c, -3.6, -12.0, 3.6, 0, '#484e54');
  }
  addTrashBin(73.8, -41.6, true);
  addBareTree(69.6, -41.5, 1.12);

  // DB7 — Casa blanca con porche metido, paneles de ladrillo visto y garaje alto a un agua con portón miel (x = 73.0..81.8)
  {
    const c = group(77.4, -39.5, Math.PI);
    // Cuerpo principal detrás del porche (lx = -1.55..+4.40) y piso del porche derecho
    bx(c, 1.42, 0, -5.75, 5.95, 2.80, 9.40, '#f3f2ee');
    bx(c, 2.75, 0, -0.25, 3.10, 0.08, 1.65, '#e6e2d8');
    // Pilar divisorio blanco a la derecha (oeste x = 73.0) y canterito bajo del frente con arbusto
    bx(c, 4.32, 0, 0.20, 0.26, 2.75, 0.90, '#f2f1ec');
    bx(c, 3.30, 0, 0.42, 2.05, 0.26, 0.14, '#f2f1ec');
    // Porche metido: ventana derecha con persiana + tiras de ladrillo visto a ambos lados + puerta vertical de madera miel
    winZ(c, 3.10, 0.96, -1.03, 1.48, 1.18, { roller: 1.0, rollerCol: '#eae8e0' });
    for (const bx2 of [2.25, 3.95]) texBox(c, bx2, 0.92, -1.01, 0.24, 1.24, 0.06, brickTex);
    doorZ(c, 1.70, 0.08, -1.03, 0.86, 2.06, '#b86c34', '#dcd8ce');
    for (const gx of [1.46, 1.70, 1.94]) bx(c, gx, 0.10, -0.99, 0.015, 2.02, 0.02, '#8c4d20');
    bx(c, 2.24, 1.78, -0.99, 0.18, 0.14, 0.02, '#2d3136'); // plaquita chapa domicilio
    // Cuerpo central saliente: pared blanca baja/alta + dos paños de ladrillo visto flanqueando ventana central
    bx(c, -0.18, 0, -0.55, 2.74, 1.02, 1.02, '#f4f3ef');
    bx(c, -0.18, 2.36, -0.55, 2.74, 0.22, 1.02, '#f4f3ef');
    texBox(c, 0.74, 1.02, -0.02, 0.88, 1.34, 0.06, brickTex);
    winZ(c, -0.28, 1.04, -0.02, 1.16, 1.28, { roller: 1.0, rollerCol: '#f2f1ec' });
    texBox(c, -1.20, 1.02, -0.02, 0.68, 1.34, 0.06, brickTex);
    // Alero plano de hormigón volado sobre porche y frente central
    bx(c, 1.42, 2.58, -0.14, 6.04, 0.22, 1.44, '#f2f1ec');
    bx(c, 1.42, 2.58, 0.58, 6.04, 0.22, 0.05, '#a6a094');
    // Carga superior sobre techo del porche derecho
    bx(c, 2.35, 2.80, -2.25, 3.45, 0.62, 4.20, '#dcd7cc');
    bx(c, 2.35, 3.42, -2.25, 3.50, 0.08, 4.25, '#9c968a');
    bx(c, -0.40, 2.80, -2.60, 2.30, 0.36, 4.60, '#e4e0d6');
    // Volumen alto izquierdo (este) con techo inclinado pegado SIN HUECO (THREE.Shape extruido)
    {
      const shp = new THREE.Shape();
      shp.moveTo(-4.40, 0);
      shp.lineTo(-1.55, 0);
      shp.lineTo(-1.55, 4.18);
      shp.lineTo(-4.40, 3.18);
      shp.closePath();
      const geo = new THREE.ExtrudeGeometry(shp, { depth: 10.5, bevelEnabled: false });
      const gm = new THREE.Mesh(geo, lam({ color: '#f4f3ef' }));
      gm.position.set(0, 0, -10.5);
      gm.castShadow = gm.receiveShadow = true;
      c.add(gm);
      // Losa inclinada apoyada al ras (sin separación)
      const ang = Math.atan2(1.00, 2.85);
      const rf = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.16, 10.85), lam({ color: '#dcdad4' }));
      rf.position.set(-3.00, 3.76, -5.25);
      rf.rotation.z = ang;
      rf.castShadow = rf.receiveShadow = true;
      c.add(rf);
      // Borde frontal blanco de la losa
      const rfLip = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.16, 0.08), lam({ color: '#f4f3ef' }));
      rfLip.position.set(-3.00, 3.76, 0.18);
      rfLip.rotation.z = ang;
      c.add(rfLip);
    }
    // Pared escalonada oeste en ladrillo visto + chimenea metálica + portón miel + lateral este revocado hacia Entre Ríos
    texBox(c, -1.53, 2.78, -5.25, 0.06, 1.38, 10.35, brickTex);
    poleIn(c, [-1.65, 4.18, -1.2], [-1.65, 4.68, -1.2], 0.04, '#484c50');
    bx(c, -2.95, 0, 0.02, 2.35, 2.28, 0.08, '#d88b48');
    bx(c, -2.95, 0.06, 0.055, 2.22, 2.16, 0.02, '#b66c30');
    bx(c, -2.95, 0.10, 0.068, 2.10, 2.08, 0.02, '#d88b48');
    for (const px of [-2.95, -2.28, -3.62]) bx(c, px, 0.10, 0.08, 0.03, 2.08, 0.015, '#bd7438');
    texBox(c, -4.42, 0, -5.25, 0.06, 3.16, 10.50, weatheredGreyWallTex);
    colLocal(c, -4.4, -10.5, 4.4, 0, '#d88b48');
  }
  addBush(73.7, -39.75, 0.55, 0);
  // Tapial desgastado extendiéndose hacia el este con cantero bajo (x = 81.8..83.4)
  texBox(g, 82.6, 0, -39.5, 1.6, 2.08, 0.26, weatheredTex);
  bx(g, 82.6, 0, -39.9, 1.6, 0.24, 0.55, '#e8e5dc');
  addCol(81.8, -39.7, 83.4, -39.3, 2.1);
  addBareTree(78.7, -41.5, 1.05);

  // DB8 / ER1 — Lote verde abierto esquina Dr. Brunet y Entre Ríos (x = 81.8..89.5, z = -39.5..-22.5)
  // Edificio anexo trasero gastado con techito plano al ras y dos ventanitas hacia Entre Ríos
  texBox(g, 77.9, 0, -26.9, 7.8, 2.65, 4.2, weatheredGreyWallTex);
  bx(g, 77.9, 2.65, -26.9, 8.0, 0.13, 4.35, '#7b7f82');
  bx(g, 81.82, 1.48, -27.7, 0.08, 0.44, 0.58, '#2d353b');
  bx(g, 81.82, 1.48, -26.4, 0.08, 0.44, 0.36, '#2d353b');
  addCol(74.0, -29.0, 81.8, -24.8, 2.8);
  // Pared divisoria de ladrillo hacia el norte de Autoservicio La Novedad + patio norte en ladrillo (sin perro ni bicis)
  texBox(g, 81.8, 0, -23.65, 0.24, 2.05, 2.3, brickTex);
  addCol(81.68, -24.8, 81.92, -22.5, 2.1);
  texBox(g, 86.75, 0, -22.56, 5.1, 2.10, 0.22, brickTex);
  addCol(84.2, -22.7, 89.3, -22.4, 2.1);
  // Implemento oxidado de 2 ruedas en el pasto verde
  {
    const ct = group(83.2, -30.5, 0.42);
    bx(ct, 0, 0.34, 0, 1.4, 0.12, 0.65, '#5b4334');
    poleIn(ct, [0, 0.34, 0], [0, 0.62, -1.05], 0.035, '#5b4334');
    for (const sx of [-0.78, 0.78]) cylIn(ct, sx, 0.34, 0, 0.34, 0.14, '#232629', Math.PI / 2);
  }
  addBareTree(90.6, -25.0, 1.05);
  addUtilityPole(90.0, -38.8, 7.6, '#6e5a47', 0.1, 0);
  poles.add(91.6, 0, -31.2, 0.085, 6.8, 0.085, 0, '#c85832');
  {
    const sg = group(90.5, -40.8);
    poleIn(sg, [0, 0, 0], [0, 2.75, 0], 0.045, '#2b3038');
    signIn(sg, 'Dr. Brunet', 0, 2.58, 0, 1.1, 0.24, '#1b365d', '#ffffff', 0);
    signIn(sg, 'Entre Ríos', 0, 2.32, 0, 1.1, 0.24, '#1b365d', '#ffffff', Math.PI / 2);
  }

  // =========================================================================
  // 3) FRENTE ENTRE RÍOS (z = -22.5 -> +42.0, x = 89.5, mirando a +X)
  //    Con ry = Math.PI / 2: +Z local = +X (Entre Ríos), +X local = -Z (norte/der), -X local = +Z (sur/izq)
  // =========================================================================
  // ER2 — AUTOSERVICIO "LA NOVEDAD" (2 pisos, z = -22.5..-11.5)
  {
    const c = group(89.2, -17.0, Math.PI / 2);
    // Planta baja blanca con zócalo, pilastras y banda de ladrillo visto
    bx(c, 0, 0, -5.0, 11.0, 3.1, 10.0, '#f2f1ec');
    texBox(c, 0, 0, 0.03, 11.04, 0.65, 0.08, brickTex);
    texBox(c, 0, 2.65, 0.03, 11.04, 0.5, 0.10, brickTex);
    for (const px of [-2.4, 2.2]) texBox(c, px, 0.65, 0.04, 0.72, 2.0, 0.08, brickTex);
    // Sur (-X local = +Z): toldo blanco + vidriera con reja blanca + cantero blanco + cartel vertical "AUTOSERVICIO LA NOVEDAD"
    boxIn(c, -3.8, 2.55, 0.52, 2.8, 0.08, 1.1, '#f4f4f0', 0.35, 0);
    winZ(c, -3.8, 0.78, 0.03, 2.15, 1.45, { grille: '#eceae4', curtain: '#d9d3c4' });
    bx(c, -3.8, 0, 0.55, 1.5, 0.34, 0.45, '#f2f2ee');
    texBox(c, -2.38, 0.85, 0.08, 0.72, 1.45, 0.03, laNovedadSignTex);
    // Centro: puerta doble vidriada metálica gris · Norte: portón gris
    doorZ(c, 0.0, 0, 0.03, 1.75, 2.25, '#bfc4c8', '#7d8388', true);
    bx(c, 3.7, 0, 0.04, 2.35, 2.35, 0.06, '#b8bdc2');
    for (let gx = 2.75; gx <= 4.7; gx += 0.24) bx(c, gx, 0.06, 0.08, 0.03, 2.22, 0.02, '#82878c');

    // Planta alta crema con balcón de baranda blanca, 3 ventanales, 2 aires y techo de tejas
    bx(c, 0, 3.1, -5.8, 10.8, 2.95, 8.4, '#e6dcbe');
    bx(c, 0, 3.1, -0.9, 10.9, 0.18, 1.4, '#dcd5c4');     // losa balcón
    rejaV(c, 0, 3.28, -0.22, 10.8, 0.92, '#f2f2ee', 0.16);
    for (const ax of [-3.5, 0, 3.5]) {
      doorZ(c, ax, 3.28, -1.58, 1.35, 2.25, '#f2f1ed', '#b89f84', false);
    }
    for (const acx of [-1.75, 1.75]) bx(c, acx, 5.15, -1.45, 0.72, 0.48, 0.28, '#e8e7e2');
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.14, 9.2), lam({ map: tileRoofTex }));
    roof.position.set(0, 6.08, -5.5);
    roof.rotation.x = 0.025;
    roof.castShadow = true;
    c.add(roof);
    colLocal(c, -5.5, -10.0, 5.5, 0, '#c67c5c');
  }
  // 2 pizarrones de ofertas del autoservicio sobre la vereda (sin perro ni bicis!)
  texBox(g, 90.8, 0.08, -13.2, 0.08, 1.15, 0.75, chalkboardTex);
  {
    const cab = group(90.6, -15.8, 0.2);
    texBox(cab, 0, 0.08, 0.18, 0.65, 0.98, 0.06, chalkboardTex);
    bx(cab, 0, 0.08, -0.18, 0.65, 0.98, 0.06, '#7a5234');
  }
  addBareTree(90.6, -13.8, 1.2, true);
  addBareTree(90.6, -19.2, 1.05, true);

  // ER3 — Casa ladrillo claro escalonada en dos cuerpos con postigos blancos, alero rayado, tanque y reja con entrada peatonal caminable (z = -11.5..-2.5)
  {
    // Suelo de entrada peatonal (camino al frente de puerta) + cochera lateral sur
    flat.rect(85.7, -8.25, 89.5, -7.05, 0.214, '#cbc6bc');
    flat.rect(80.5, -4.75, 89.5, -2.65, 0.068, '#c5c0b6');

    // Medianera sur de ladrillo visto + pilar con medidor + arbusto en cochera (z = -4.8..-2.55)
    texBox(g, 83.8, 0, -2.55, 10.6, 2.05, 0.22, brickTex);
    addCol(78.5, -2.68, 89.1, -2.42, 2.1);
    texBox(g, 89.1, 0, -2.60, 0.36, 2.15, 0.36, brickTex);
    bx(g, 89.29, 1.05, -2.60, 0.05, 0.34, 0.26, '#e2dfd6');
    addBush(87.4, -3.1, 0.65, 0);

    // Portón vehicular doble de reja negra con puntas de lanza (sin tapial abajo)
    for (let pz = -4.76; pz <= -2.80; pz += 0.16) {
      bx(g, 89.1, 0.04, pz, 0.03, 1.80, 0.03, '#1d2023');
      bx(g, 89.1, 1.80, pz, 0.055, 0.09, 0.055, '#1d2023');
    }
    for (const ry of [0.16, 0.96, 1.72]) bx(g, 89.1, ry, -3.78, 0.04, 0.04, 2.02, '#1d2023');
    for (const pz of [-4.80, -3.82, -3.76, -2.78]) bx(g, 89.1, 0, pz, 0.07, 1.92, 0.07, '#1d2023');

    // Cuerpo A (sur/izq): más bajo y retirado (z = -8.15..-4.80, frente x = 85.70)
    texBox(g, 81.60, 0, -6.475, 8.20, 2.72, 3.35, lightBrickTex);
    bx(g, 85.72, 2.08, -6.375, 0.04, 0.52, 1.65, '#ece8de');
    texBox(g, 85.73, 0.92, -6.38, 0.06, 1.16, 1.08, mullionWinTex);
    texBox(g, 85.75, 0.92, -5.58, 0.06, 1.16, 0.46, louveredShutterTex);
    texBox(g, 85.75, 0.92, -7.18, 0.06, 1.16, 0.46, louveredShutterTex);
    // Puerta de entrada blanca hundida en el quiebre junto al Cuerpo B + escalón + aplique
    bx(g, 85.88, 0, -7.72, 0.34, 0.06, 0.96, '#a6a29a');
    bx(g, 85.73, 0.06, -7.72, 0.06, 2.08, 0.84, '#f2f1ed');
    bx(g, 85.76, 1.32, -7.72, 0.03, 0.56, 0.42, '#313e48');
    bx(g, 85.76, 1.78, -7.18, 0.04, 0.14, 0.18, '#2d3136');
    // Alero rayado saliente y techo inclinado de tejas + torre de ladrillo con tanque
    texBox(g, 85.94, 2.56, -6.475, 0.50, 0.22, 3.45, eavesStripedTex);
    {
      const rfA = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.14, 3.45), lam({ map: tileRoofTex }));
      rfA.position.set(81.9, 2.79, -6.475);
      rfA.rotation.z = -0.016;
      rfA.castShadow = true;
      g.add(rfA);
    }
    for (const [px, pz] of [[82.65, -6.95], [83.55, -6.95], [82.65, -6.05], [83.55, -6.05]]) {
      bx(g, px, 2.84, pz, 0.18, 0.78, 0.18, '#8a553e');
    }
    bx(g, 83.1, 3.62, -6.5, 1.15, 0.12, 1.15, '#cbc7be');
    cylIn(g, 83.1, 3.74, -6.5, 0.48, 1.05, '#eceee9');
    cylIn(g, 83.1, 4.79, -6.5, 0.22, 0.10, '#d8dad5');
    poleIn(g, [82.55, 3.62, -6.0], [82.55, 4.95, -6.0], 0.03, '#4c5054');
    addCol(77.50, -8.15, 85.75, -4.80, 3.0);

    // Cuerpo B (norte/der): más alto y adelantado +0.55 m (z = -11.48..-8.15, frente x = 86.25)
    texBox(g, 81.875, 0, -9.815, 8.75, 3.08, 3.33, lightBrickTex);
    bx(g, 86.27, 2.08, -9.80, 0.04, 0.90, 1.64, '#ece8de');
    texBox(g, 86.28, 0.92, -9.80, 0.06, 1.16, 1.08, mullionWinTex);
    texBox(g, 86.30, 0.92, -9.00, 0.06, 1.16, 0.46, louveredShutterTex);
    texBox(g, 86.30, 0.92, -10.60, 0.06, 1.16, 0.46, louveredShutterTex);
    texBox(g, 86.48, 2.94, -9.815, 0.48, 0.22, 3.38, eavesStripedTex);
    {
      const rfB = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.14, 3.40), lam({ map: tileRoofTex }));
      rfB.position.set(82.2, 3.16, -9.815);
      rfB.rotation.z = -0.016;
      rfB.castShadow = true;
      g.add(rfB);
    }
    addCol(77.50, -11.48, 86.30, -8.15, 3.4);

    // Reja delantera negra con puntas de lanza sobre tapialito de ladrillo + ENTRADA PEATONAL ABIERTA (z = -8.22..-7.12)
    texBox(g, 89.1, 0, -9.85, 0.20, 0.48, 3.26, brickTex);
    texBox(g, 89.1, 0, -5.96, 0.20, 0.48, 2.32, brickTex);
    for (const [zA, zB] of [[-11.46, -8.24], [-7.10, -4.82]]) {
      for (let pz = zA; pz <= zB; pz += 0.16) {
        bx(g, 89.1, 0.48, pz, 0.03, 1.38, 0.03, '#1d2023');
        bx(g, 89.1, 1.84, pz, 0.055, 0.11, 0.055, '#1d2023');
      }
      const len = zB - zA, mz = (zA + zB) / 2;
      bx(g, 89.1, 0.56, mz, 0.04, 0.04, len, '#1d2023');
      bx(g, 89.1, 1.72, mz, 0.04, 0.04, len, '#1d2023');
    }
    for (const pz of [-11.44, -8.22, -7.12, -4.82]) bx(g, 89.1, 0, pz, 0.08, 1.94, 0.08, '#1d2023');
    // Hoja de portoncito peatonal abierta hacia adentro (pivot en z = -8.22)
    for (let px = 88.14; px <= 89.08; px += 0.16) {
      bx(g, px, 0.12, -8.22, 0.03, 1.70, 0.03, '#1d2023');
      bx(g, px, 1.80, -8.22, 0.05, 0.10, 0.05, '#1d2023');
    }
    bx(g, 88.61, 0.20, -8.22, 0.96, 0.04, 0.04, '#1d2023');
    bx(g, 88.61, 1.70, -8.22, 0.96, 0.04, 0.04, '#1d2023');
    addCol(88.95, -11.48, 89.25, -8.22, 1.9);
    addCol(88.95, -7.12, 89.25, -2.55, 1.9);

    // Farolito negro de jardín junto a la entrada + macetas de terracota con plantitas
    poleIn(g, [88.65, 0, -8.40], [88.65, 1.48, -8.40], 0.032, '#1d2023');
    bx(g, 88.65, 1.46, -8.40, 0.20, 0.26, 0.20, '#2a3238');
    bx(g, 88.65, 1.72, -8.40, 0.25, 0.05, 0.25, '#1d2023');
    for (const [mx, mz] of [[86.05, -5.55], [86.05, -7.05], [86.65, -9.15], [86.65, -10.55]]) {
      cylIn(g, mx, 0, mz, 0.18, 0.28, '#b35c38');
      bx(g, mx, 0.26, mz, 0.30, 0.28, 0.30, '#3b6d2a');
    }
  }

  // ER4 — Casa moderna gris liso con torre de tanque y reja horizontal gris-oscura (z = -2.5..+7.0)
  {
    const c = group(85.6, 2.25, Math.PI / 2);
    bx(c, 0, 0, -4.5, 9.2, 3.45, 9.0, '#9e9d97');
    bx(c, 1.8, 3.45, -1.8, 2.4, 1.95, 2.4, '#9a9993');   // torre tanque cuadrada
    bx(c, -1.8, 0, -0.35, 3.4, 2.8, 1.2, '#868580');
    doorZ(c, -1.8, 0, -0.9, 0.95, 2.2, '#f0efea', '#56595d', true);
    winZ(c, 1.4, 0.95, 0.02, 0.72, 1.35, { frame: '#525558' });
    winZ(c, 2.5, 0.95, 0.02, 0.72, 1.35, { frame: '#525558' });
    colLocal(c, -4.6, -9.0, 4.6, 0, '#9e9d97');
  }
  // Pilares grises y reja de listones horizontales negros (x = 89.1, z = -2.5..+7.0)
  bx(g, 89.1, 0, 2.25, 0.24, 0.45, 9.5, '#a8a6a0');
  for (const pz of [-2.3, 0.4, 2.1, 6.8]) bx(g, 89.1, 0, pz, 0.44, 2.0, 0.44, '#9e9d97');
  for (let py = 0.6; py <= 1.88; py += 0.18) bx(g, 89.1, py, 2.25, 0.04, 0.035, 9.2, '#222528');
  addCol(88.95, -2.5, 89.25, 7.0, 2.0);
  addTrashBin(90.5, -1.2, true);
  addBareTree(90.6, 1.5, 1.15, true);

  // ER5 — Casa gris techo plano con cochera azul oscuro a la derecha, 2 ventanas cuadrícula y portón oxidado a la izquierda (z = +7.0..+18.8)
  {
    const c = group(87.6, 11.8, Math.PI / 2); // cuerpo casa z = +7.4..+16.2
    bx(c, 0, 0, -5.8, 8.8, 3.25, 11.6, '#d2d0c9');
    bx(c, 0, 3.15, -5.8, 8.95, 0.22, 11.75, '#7e7d78');
    // Cochera norte (+X = -Z = +7.4..+10.6) con fondo azul oscuro!
    bx(c, 3.0, 0, -0.35, 2.8, 2.45, 0.9, '#1f3654');
    winZ(c, -0.1, 0.85, 0.02, 1.65, 1.25, { grille: '#2d3136', roller: 1.0, rollerCol: '#e4e3de' });
    doorZ(c, -1.5, 0, -0.2, 0.85, 2.15, '#7c4829', '#c9c6be');
    winZ(c, -2.9, 0.85, 0.02, 1.65, 1.25, { grille: '#2d3136', roller: 1.0, rollerCol: '#e4e3de' });
    bx(c, -4.1, 1.85, 0.16, 0.65, 0.44, 0.26, '#e2e1db'); // aire arriba izquierda
    colLocal(c, -4.4, -11.6, 4.4, 0, '#d2d0c9');
  }
  // Portón blanco oxidado sur de ER5 (x = 88.8, z = +16.2..+18.8)
  texBox(g, 88.8, 0, 17.5, 0.1, 2.1, 2.6, rustyGateTex);
  addCol(88.65, 16.2, 88.95, 18.8, 2.1);
  addUtilityPole(90.4, 9.2, 7.6, '#6e5a47', 0.1, 0);
  addBareTree(90.6, 13.5, 0.95, true);
  addBareTree(90.6, 16.5, 0.95, true);

  // ER6 — Casona antigua clásica moldurada sobre línea municipal con puertas mostaza a la izquierda (z = +18.8..+29.0)
  {
    const c = group(89.2, 23.9, Math.PI / 2);
    texBox(c, 0, 0, -5.0, 10.2, 4.35, 10.0, weatheredTex, 0xeee8d6);
    bx(c, 0, 3.85, 0.06, 10.25, 0.24, 0.14, '#b8b09c');  // cornisa clásica
    for (const px of [-5.0, -1.8, 1.6, 5.0]) bx(c, px, 0, 0.04, 0.42, 4.1, 0.10, '#c6beaa');
    // Sur (-X local = +Z = izquierda en foto): puerta doble mostaza/amarillo vidriada
    doorZ(c, -3.4, 0, 0.02, 1.45, 2.45, '#c99c38', '#8d6c22', true);
    // Centro: puerta doble gris/blanca clásica con banderola
    doorZ(c, -0.1, 0, 0.02, 1.15, 2.75, '#dad9d2', '#9b968a', true);
    // Norte (+X): ventana alta con postigo madera
    winZ(c, 3.2, 0.95, 0.02, 1.15, 1.95, { shutter: '#88684b', frame: '#b4ac98' });
    colLocal(c, -5.1, -10.0, 5.1, 0, '#c9c1ab');
  }
  addBareTree(90.4, 27.6, 1.25, true);

  // ER7 / LR1 — Esquina Entre Ríos 620: portón madera + casa moderna beige 2 ventanas + cerco horizontal madera en ochava (z = +29.0..+42.0)
  // Portón corredizo madera horizontal derecha (z = +29.2..+33.2)
  bx(g, 88.9, 0, 31.2, 0.14, 2.35, 4.0, '#7d4b2d');
  for (let py = 0.22; py < 2.25; py += 0.24) bx(g, 88.98, py, 31.2, 0.02, 0.03, 3.9, '#4c2c18');
  bx(g, 88.92, 2.32, 31.2, 0.18, 0.1, 4.1, '#1d2023');
  addCol(88.7, 29.2, 89.1, 33.2, 2.4);
  {
    const c = group(89.0, 36.0, Math.PI / 2); // casa beige moderna 2 ventanas + 2 faroles (z = +33.2..+38.8)
    bx(c, 0, 0, -4.5, 5.6, 3.65, 9.0, '#c2b9ad');
    bx(c, 0, 3.55, 0.04, 5.7, 0.16, 0.10, '#a89f93');
    winZ(c, -1.45, 1.1, 0.02, 1.45, 1.18, { frame: '#1e2124', curtain: '#e4e2dc' });
    winZ(c, 1.45, 1.1, 0.02, 1.45, 1.18, { frame: '#1e2124', curtain: '#e4e2dc' });
    for (const lx of [-2.45, 2.45]) bx(c, lx, 2.7, 0.08, 0.14, 0.26, 0.14, '#222528');
    colLocal(c, -2.8, -9.0, 2.8, 0, '#c2b9ad');
  }
  addBareTree(90.5, 32.0, 1.15, true);
  addBareTree(90.5, 36.5, 1.15, true);
  poles.add(90.8, 0, 39.2, 0.085, 6.2, 0.085, 0, '#d04632');

  // Cerco crema bajo + listones horizontales de madera marrón doblando en ochava (Entre Ríos -> La Rioja)
  {
    const fenceWoodSeg = (ax, az, bx2, bz2) => {
      const len = Math.hypot(bx2 - ax, bz2 - az);
      const mx = (ax + bx2) / 2, mz = (az + bz2) / 2;
      const ry = Math.atan2(-(bz2 - az), bx2 - ax);
      const fg = group(mx, mz, ry);
      bx(fg, 0, 0, 0, len, 0.72, 0.24, '#e2dbd0');
      for (let py = 0.80; py <= 1.92; py += 0.18) {
        bx(fg, 0, py, 0, len, 0.13, 0.06, '#7a4d30');
      }
      addColOBB(mx, mz, len / 2, 0.15, ry, 2.0);
    };
    fenceWoodSeg(89.0, 38.8, 89.0, 40.6);
    fenceWoodSeg(89.0, 40.6, 87.2, 42.0);
    fenceWoodSeg(87.2, 42.0, 83.2, 42.0);
    bx(g, 83.0, 0, 42.0, 0.55, 2.9, 0.45, '#e2dbd0'); // pilar alto crema en transición a hiedra LR1
  }
  addUtilityPole(90.6, 40.8, 7.6, '#6e5a47', 0.1, 0);
  addBareTree(91.4, 43.2, 1.2, true);

  // =========================================================================
  // 4) FRENTE LA RIOJA (x = 89.5 -> 44.0, z = +42.0, mirando a +Z)
  // =========================================================================
  // LR1 — Largo cerco vivo de hiedra verde oscura + casa tejas atrás (x = 78.0..83.2)
  bx(g, 80.6, 0, 41.9, 5.2, 2.15, 0.38, '#2e4f23');     // cerco vivo denso de hiedra
  bx(g, 82.4, 0, 41.9, 1.2, 3.15, 0.42, '#28451e');     // remate alto de hiedra
  addCol(78.0, 41.7, 83.2, 42.1, 3.2);
  {
    const h = group(81.5, 34.5);
    bx(h, 0, 0, 0, 8.2, 2.8, 6.2, '#ebe4d6');
    const rf = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.14, 6.5), lam({ map: tileRoofTex }));
    rf.position.set(0, 3.1, 0);
    rf.rotation.x = 0.2;
    h.add(rf);
    colLocal(h, -4.1, -3.1, 4.1, 3.1, '#ebe4d6');
  }
  addBareTree(78.8, 44.0, 1.1, true);
  addBareTree(83.8, 44.0, 1.1, true);

  // LR2 — Portón madera arqueado (x = 75.8..78.0) + Casona crema restaurada italiana (x = 71.4..75.8)
  bx(g, 76.9, 0, 42.0, 2.2, 2.1, 0.1, '#8a5430');       // portón madera
  bx(g, 78.0, 0, 42.0, 0.32, 2.35, 0.35, '#dcd3be');
  addCol(75.8, 41.8, 78.1, 42.2, 2.3);
  {
    const c = group(73.6, 42.0); // +Z = La Rioja, -X = oeste, +X = este
    bx(c, 0, 0, -4.8, 4.4, 4.55, 9.6, '#dcd3be');
    bx(c, 0, 4.15, 0.05, 4.5, 0.28, 0.14, '#c4bba5');
    for (const px of [-2.05, 0.0, 2.05]) bx(c, px, 0, 0.04, 0.28, 4.2, 0.08, '#cdc4ae');
    doorZ(c, 0.95, 0, 0.02, 1.0, 2.75, '#7c4826', '#724222', true);
    winZ(c, -1.05, 0.95, 0.02, 1.05, 1.9, { shutter: '#7a4626', grille: '#26292d' });
    bx(c, 2.05, 0, 0.12, 0.4, 4.55, 0.24, '#365a2a');   // hiedra trepando borde este
    colLocal(c, -2.2, -9.6, 2.2, 0, '#dcd3be');
  }

  // LR3 — Sede "PARTIDO JUSTICIALISTA Peyrano" ladrillo blanco y celeste (x = 64.6..71.4)
  {
    const c = group(68.0, 42.0);
    texBox(c, 0, 0, -4.6, 6.8, 4.25, 9.2, whiteBrickTex);
    bx(c, 0, 3.9, 0.05, 6.85, 0.32, 0.12, '#8b7e6d');
    bx(c, 1.7, 0, 0.03, 3.4, 0.72, 0.06, '#89a8c4');
    for (const px of [0.35, 3.05]) bx(c, px, 0, 0.04, 0.38, 3.35, 0.08, '#89a8c4');
    doorZ(c, 1.7, 0, 0.03, 1.0, 2.55, '#eceae4', '#89a8c4', true);
    texBox(c, 1.7, 2.74, 0.05, 1.15, 0.44, 0.03, pjSignTex);
    bx(c, -1.7, 0, 0.03, 3.4, 0.65, 0.06, '#766152');
    winZ(c, -1.4, 0.95, 0.03, 0.9, 0.65, { grille: '#2d3136' });
    colLocal(c, -3.4, -9.2, 3.4, 0, '#d8d4cb');
  }
  addBareTree(65.4, 44.0, 1.15, true);

  // LR4 — Portón madera (62.4..64.6) + Casa blanca con columna central de piedra (x = 57.2..62.4)
  bx(g, 63.5, 0, 42.0, 2.2, 2.1, 0.1, '#844e2b');
  addCol(62.4, 41.8, 64.6, 42.2, 2.2);
  {
    const c = group(59.8, 40.8);
    bx(c, 0, 0, -4.5, 5.2, 3.15, 9.0, '#eceae4');
    winZ(c, -1.25, 0.85, 0.02, 1.55, 1.25, { roller: 1.0, rollerCol: '#e4e2dc' });
    texBox(c, 0.25, 0, 0.06, 0.92, 4.15, 0.18, stoneTex);
    doorZ(c, 1.65, 0, 0.02, 0.88, 2.15, '#6c4328', '#d6d2c8');
    bx(c, -0.4, 0, 1.15, 4.4, 0.42, 0.22, '#cfc9bd');
    addBush(58.0, 41.2, 0.75, 0);
    colLocal(c, -2.6, -9.0, 2.6, 0.2, '#eceae4');
  }
  poles.add(62.0, 0, 44.1, 0.08, 6.2, 0.08, 0, '#d04632');
  addBareTree(59.5, 44.0, 1.1, true);

  // LR5 — Casa blanca techo mansarda tejas oscuras (x = 50.6..57.2)
  {
    const c = group(53.9, 41.2);
    bx(c, 0, 0, -4.5, 6.0, 2.95, 9.0, '#ebe7de');
    const rf = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 1.75), lam({ color: '#6a4136' }));
    rf.position.set(0, 3.15, -0.35);
    rf.rotation.x = 0.85;
    c.add(rf);
    for (const px of [-2.65, 2.65]) texBox(c, px, 0, 0.04, 0.72, 2.55, 0.10, stoneTex);
    winZ(c, 1.35, 0.85, 0.02, 1.65, 1.25, { roller: 1.0, rollerCol: '#e4e2dc' });
    bx(c, -1.25, 0, -0.45, 1.9, 2.55, 0.9, '#dedad0');
    doorZ(c, -0.7, 0, -0.9, 0.85, 2.15, '#eceae4', '#cfc9be');
    winZ(c, -1.65, 0.85, -0.9, 0.75, 1.2, { roller: 1.0, rollerCol: '#e4e2dc' });
    colLocal(c, -3.0, -9.0, 3.0, 0, '#6a4136');
  }

  // LR6 — Casa frente de piedra laja irregular completa: portón madera con baranda + ventanal reja + puerta madera (x = 44.0..50.6)
  {
    const c = group(47.3, 42.0);
    texBox(c, 0, 0, -4.5, 6.6, 3.45, 9.0, stoneTex);
    bx(c, -2.0, 0, 0.04, 2.35, 2.35, 0.08, '#8f4a32');  // portón madera izquierda (empalma en x = 44.0)
    bx(c, -2.0, 2.45, 0.05, 2.55, 0.95, 0.05, '#26292d'); // baranda terraza arriba del garaje
    winZ(c, 0.55, 0.85, 0.02, 2.15, 1.45, { frame: '#6e4228', grille: '#4a2f1d' });
    doorZ(c, 2.45, 0, 0.02, 0.9, 2.15, '#7c4026', '#d6cfc2');
    bx(c, 2.45, 3.45, -0.4, 1.6, 0.85, 0.2, '#b88262');  // parapeto ladrillo calado arriba
    colLocal(c, -3.3, -9.0, 3.3, 0, '#a37b5f');
  }
  addUtilityPole(44.0, 44.0, 7.6, '#6e5a47', 0.1, 0);
  addTrashBin(54.2, 44.1, true);

  // =========================================================================
  // 5) PULMÓN INTERIOR DE MANZANA (3 piletas del satélite, medianeras y arboleda)
  // =========================================================================
  const addPool = (x0, z0, x1, z1) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    flat.rect(x0, z0, x1, z1, 0.076, '#e7e2d7');
    flat.rect(x0 + 0.45, z0 + 0.45, x1 - 0.45, z1 - 0.45, 0.088, '#2ea3d4');
    bx(g, cx, 0.05, z0 + 0.2, w, 0.12, 0.35, '#dcd6c8');
    bx(g, cx, 0.05, z1 - 0.2, w, 0.12, 0.35, '#dcd6c8');
    bx(g, x0 + 0.2, 0.05, cz, 0.35, 0.12, d, '#dcd6c8');
    bx(g, x1 - 0.2, 0.05, cz, 0.35, 0.12, d, '#dcd6c8');
    addCol(x0, z0, x1, z1, 0.3);
    mapRects.push([x0, z0, x1, z1, '#2ea3d4']);
  };
  addPool(46.0, -20.0, 53.0, -15.0);   // Pileta 1 detrás DB2/DB3
  addPool(64.0, -12.0, 70.0, -6.0);    // Pileta 2 detrás La Baguette/ER3
  addPool(76.0, 28.0, 82.0, 33.0);     // Pileta 3 detrás LR1/ER7

  const medWall = (x0, z0, x1, z1, h = 2.05, col = '#ccc4b6') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.max(w, 0.22), h, Math.max(d, 0.22), col);
    addCol(Math.min(x0, x1) - 0.11, Math.min(z0, z1) - 0.11, Math.max(x0, x1) + 0.11, Math.max(z0, z1) + 0.11, h);
  };
  medWall(42.0, -14.0, 74.0, -14.0, 2.0, '#cfc7b9');
  medWall(42.0, 14.0, 76.0, 14.0, 2.0, '#bdb5a6');
  medWall(58.0, -25.0, 58.0, 31.0, 2.05, '#c8c0b2');
  medWall(72.0, -22.0, 72.0, 31.0, 2.05, '#b67d66');

  // Arboleda interior según satélite
  for (const [tx, tz, ts, tc] of [
    [45.5, -24.5, 1.3, ['#396327', '#487532']],
    [54.5, -24.0, 1.35, ['#2f5623', '#3e692c']],
    [61.5, -21.5, 1.25, ['#436e2c', '#548038']],
    [49.5, -4.0, 1.4, ['#315824', '#406b2e']],
    [54.0, 8.0, 1.45, ['#386227', '#497633']],
    [65.5, 4.5, 1.3, ['#325925', '#426e30']],
    [70.0, 19.5, 1.35, ['#487431', '#5a873d']],
    [52.5, 22.0, 1.35, ['#376028', '#487533']],
    [62.0, 25.0, 1.25, ['#3b662a', '#4b7834']],
  ]) addTree(tx, tz, ts, false, tc);
}
