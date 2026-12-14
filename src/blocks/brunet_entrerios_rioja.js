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

  const rustyGateTex = makeTex(256, 256, (cx, w, h) => {
    cx.fillStyle = '#dddcd6';
    cx.fillRect(0, 0, w, h);
    let s3 = 919;
    const rr = () => { s3 = (s3 * 16807) % 2147483647; return (s3 - 1) / 2147483646; };
    // Pliegues verticales suaves de chapa
    for (let x = 0; x < w; x += 16) {
      cx.fillStyle = x % 32 === 0 ? 'rgba(130,126,118,0.12)' : 'rgba(255,255,255,0.10)';
      cx.fillRect(x, 0, 6, h);
    }
    // Motitas finas y descascarado sutil de óxido realista
    for (let k = 0; k < 220; k++) {
      const rx = rr() * w, ry = rr() * h;
      const rw = 2 + rr() * 9, rh = 2 + rr() * 14;
      cx.fillStyle = k % 3 === 0 ? 'rgba(128,74,44,0.42)' : k % 3 === 1 ? 'rgba(154,96,58,0.30)' : 'rgba(104,64,42,0.28)';
      cx.fillRect(rx, ry, rw, rh);
    }
    // Juntas de hojas + borde inferior más gastado
    cx.fillStyle = 'rgba(116,72,44,0.28)';
    cx.fillRect(0, h - 18, w, 18);
    cx.strokeStyle = '#68645e';
    cx.lineWidth = 3;
    cx.beginPath(); cx.moveTo(w / 2, 0); cx.lineTo(w / 2, h); cx.stroke();
    cx.strokeRect(2, 2, w - 4, h - 4);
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
    cx.fillText('GVP 🏝️', 128, 24);
    cx.fillText('2027', 128, 52);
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
  flat.rect(35.0, 18.0, 89.5, 42.0, 0.048, '#658b3d');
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
  flat.rect(89.5, 7.2, 92.9, 11.2, 0.213, '#c8bfa8');      // entrada baldosas cochera azul ER5
  flat.rect(89.5, 13.0, 92.9, 14.0, 0.213, '#c8c3b8');     // caminito peatonal ER5
  flat.rect(89.5, 16.0, 92.9, 18.8, 0.213, '#c4bfb4');     // entrada portón oxidado ER5
  flat.rect(89.5, 18.8, 92.9, 42.0, 0.213, '#c9c5bc');     // vereda embaldosada ER6 + Entre Ríos 620 + ochava

  // La Rioja (z = 42.0..45.4, arranca en x = 34.5 donde termina la casa esquina achicada de sur_clubes_diablito.js)
  flat.rect(34.5, 42.0, 89.5, 45.4, 0.205, '#6b8f40');
  flat.rect(34.5, 42.0, 37.8, 45.4, 0.213, '#c5c0b5');     // entrada garaje madera LR6
  flat.rect(37.8, 42.0, 52.2, 43.8, 0.213, '#be7a63');     // vereda terracota LR6 y LR5
  flat.rect(52.2, 42.0, 54.4, 45.4, 0.213, '#c4bfb4');     // entrada pasillo/rampa lateral LR5
  flat.rect(54.4, 42.0, 61.4, 43.8, 0.213, '#c2937c');     // vereda LR4
  flat.rect(59.4, 43.8, 60.8, 45.4, 0.213, '#bdb9b0');     // caminito LR4
  flat.rect(61.4, 42.0, 64.0, 45.4, 0.213, '#c2bdb2');     // entrada portón madera LR4
  flat.rect(71.4, 42.0, 76.2, 43.8, 0.213, '#c9c5bc');     // vereda LR2 (frente a LR3 GVP es pasto verde real)
  flat.rect(76.2, 42.0, 78.4, 45.4, 0.213, '#c4bfb5');     // entrada portón madera arqueado LR2
  flat.rect(78.4, 42.0, 92.9, 43.8, 0.213, '#cac6bd');     // vereda larga junto a hiedra + esquina Entre Ríos

  // Cordones amarillos en esquina Dr. Brunet/Entre Ríos y esquina Entre Ríos/La Rioja (alineados a h = 0.245)
  bx(g, 87.2, 0.245, -39.56, 5.2, 0.014, 0.14, '#d8b13a');
  bx(g, 92.96, 0.245, -37.2, 0.14, 0.014, 5.0, '#d8b13a');
  bx(g, 87.2, 0.245, 45.46, 5.2, 0.014, 0.14, '#d8b13a');
  bx(g, 92.96, 0.245, 40.0, 0.14, 0.014, 5.2, '#d8b13a');

  // =========================================================================
  // 2) FRENTE DR. BRUNET (x = 32.0 -> 89.5, z = -39.5, mirando a -Z)
  //    Con ry = Math.PI: +X local = oeste (-X), -X local = este (+X), +Z local = calle (-Z)
  // =========================================================================
  // DB1 — Casa blanca con zócalo de piedra, reja de rombos y porche remetido real bajo alero inclinado de tejas rojas (sv_b3, x = 32.0..37.6)
  {
    const c = group(34.8, -39.5, Math.PI);
    c.scale.y = 1.18;
    // Ala derecha (oeste, lx 0..+2.8): pared blanca con zócalo piedra laja, cornisa y ventana con reja romboidal
    bx(c, 1.40, 0, -4.5, 2.8, 3.65, 9.0, '#f2f1ec');
    bx(c, 1.40, 3.48, 0.05, 2.86, 0.18, 0.14, '#dcd6ca');
    texBox(c, 1.40, 0.20, 0.03, 2.82, 0.86, 0.08, stoneTex);
    winZ(c, 1.40, 1.06, 0.02, 1.55, 1.24, { roller: 1.0, rollerCol: '#eceae2', grille: '#262a2e' });
    // Ala izquierda (este, lx -2.8..0): PORCHE REMETIDO REAL (1.2 m) bajo alero inclinado de tejas rojas + pilar izq piedra
    bx(c, -1.40, 0, -5.1, 2.8, 3.55, 7.8, '#f2f1ec');
    bx(c, -1.40, 0, -0.6, 2.8, 0.24, 1.2, '#d8d2c6');
    bx(c, -2.62, 0, -0.20, 0.36, 2.25, 0.45, '#f2f1ec');
    texBox(c, -2.62, 0.20, 0.04, 0.38, 0.86, 0.08, stoneTex);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 1.55), lam({ map: tileRoofTex }));
    roof.position.set(-1.40, 2.52, -0.25);
    roof.rotation.x = 0.42;
    roof.castShadow = true;
    c.add(roof);
    doorZ(c, -1.05, 0.24, -1.18, 0.90, 2.08, '#eceae4', '#8d7a64', true);
    winZ(c, -2.02, 1.02, -1.18, 0.82, 1.15, { grille: '#262a2e', roller: 1.0, rollerCol: '#eceae2' });
    colLocal(c, -2.8, -9.0, 2.8, 0, '#f2f1ec');
  }
  addBush(35.6, -40.3, 0.95, 0.2);

  // DB2 — Casa revoque gastado manchado con portón madera doble remetido, puerta remetida y 2 ventanas con persiana (sv_b4, x = 37.6..45.8)
  {
    const c = group(41.7, -39.5, Math.PI);
    c.scale.y = 1.18;
    texBox(c, 0, 0, -5.5, 8.2, 3.55, 11.0, weatheredTex);
    bx(c, 0, 3.12, 0.04, 8.24, 0.44, 0.08, '#b5afa2');                   // parapeto superior desgastado
    bx(c, 0, 3.55, -5.5, 8.35, 0.14, 11.15, '#9e988c');
    // Portón doble madera a la derecha (oeste, lx = +1.3..+3.9) con marco rehundido y 2 vidrios enrejados arriba
    bx(c, 2.65, 0.20, 0.02, 2.65, 2.18, 0.08, '#3b2518');
    bx(c, 2.65, 0.20, 0.04, 2.48, 2.14, 0.06, '#6e452b');
    for (const sx of [2.05, 3.25]) bx(c, sx, 1.72, 0.08, 0.85, 0.42, 0.02, '#34414c');
    // Puerta madera central en nicho + 2 ventanas con persianas crema + rejilla de aire al extremo este
    bx(c, -0.45, 0.20, 0.02, 1.00, 2.14, 0.06, '#46382e');
    doorZ(c, -0.45, 0.20, 0.04, 0.86, 2.08, '#7c4c2f', '#bcb4a4');
    winZ(c, 0.78, 0.92, 0.03, 1.18, 1.15, { frame: '#6e5842', roller: 1.0, rollerCol: '#e4dfd0' });
    winZ(c, -2.15, 0.92, 0.03, 1.38, 1.15, { frame: '#6e5842', roller: 1.0, rollerCol: '#e4dfd0' });
    bx(c, -3.55, 1.35, 0.04, 0.56, 0.34, 0.04, '#5a5248');               // hueco/aire acondicionado extremo este
    colLocal(c, -4.1, -11.0, 4.1, 0, '#cfc8b8');
  }

  // DB3 — Casa blanca prolija con marco/cenefa/zócalo beige-oliva, puerta angosta remetida y portón 3 vidrios (sv_b5, x = 45.8..52.6)
  {
    const c = group(49.2, -39.5, Math.PI);
    c.scale.y = 1.18;
    bx(c, 0, 0, -6.5, 6.8, 3.65, 13.0, '#f4f4f0');
    bx(c, 0, 3.30, 0.04, 6.85, 0.36, 0.12, '#b9b59a');     // cenefa oliva arriba
    bx(c, -1.75, 0.20, 0.03, 3.3, 0.56, 0.08, '#b9b59a');  // zócalo oliva izquierda (este)
    for (const px of [-3.32, 3.32]) bx(c, px, 0, 0.04, 0.20, 3.65, 0.10, '#b9b59a');
    // Portón blanco 3 paños con 3 rajas verticales de vidrio (oeste x = 46.0..48.6)
    bx(c, 1.85, 0.20, 0.03, 2.62, 2.18, 0.06, '#ecece6');
    bx(c, 1.85, 2.38, 0.05, 2.66, 0.12, 0.10, '#d8d6ce');
    for (const gx of [1.18, 1.85, 2.52]) bx(c, gx, 0.72, 0.075, 0.16, 1.25, 0.02, '#2d3740');
    doorZ(c, -0.15, 0.20, 0.04, 0.88, 2.15, '#f2f2ee', '#b9b59a', true);
    winZ(c, -1.95, 0.94, 0.04, 1.48, 1.18, { roller: 1.0, rollerCol: '#f0eee8' });
    bx(c, -2.95, 1.72, 0.04, 0.44, 0.34, 0.04, '#8b7b65');
    colLocal(c, -3.4, -13.0, 3.4, 0, '#f4f4f0');
  }
  addBareTree(41.8, -42.25, 1.05);
  addBareTree(48.4, -42.25, 1.1);

  // DB4 — PANADERÍA "LA BAGUETTE" (x = 52.6..61.8, fidela fotos reales sin autos ni bicicletas!)
  {
    const c = group(57.2, -39.5, Math.PI);
    c.scale.y = 1.10;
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
  addBareTree(52.8, -42.25, 1.12);

  // DB5 — Garaje blanco 4 vidrios + tapial alto blanco con galería/patio trasero (sv_b6 & sv_b7, x = 61.8..65.8)
  {
    const c = group(63.8, -39.5, Math.PI);
    c.scale.y = 1.18;
    bx(c, 0.5, 0, -4.5, 3.0, 3.35, 9.0, '#eceae3');
    bx(c, 0.5, 0.20, 0.03, 2.55, 2.15, 0.06, '#f2f1ed');
    for (let gx = -0.35; gx <= 1.40; gx += 0.58) bx(c, gx, 1.78, 0.07, 0.42, 0.30, 0.02, '#34414c');
    // Tapial alto blanco con medidor cerrando el pasillo hacia DB6 + galería techada atrás
    bx(c, -1.5, 0, 0.02, 1.05, 2.45, 0.24, '#f0efea');
    bx(c, -1.5, 1.45, 0.15, 0.24, 0.30, 0.04, '#5a5e62');
    bx(c, -1.5, 0, -5.8, 1.8, 2.65, 6.4, '#d8d4cc');
    colLocal(c, -2.0, -9.0, 2.0, 0, '#eceae3');
  }
  addBareTree(62.4, -42.25, 1.08);

  // DB6 — Chalet crema techo de chapa gris oscuro a dos aguas con escalón oscuro, cenefa calada y 2 tapiales laterales blancos (sv_b7, x = 65.8..73.0)
  {
    const c = group(69.4, -39.5, Math.PI);
    c.scale.y = 1.22;
    bx(c, 0, 0, -6.25, 7.2, 2.95, 11.5, '#eeeae0');
    bx(c, 0, 0, -0.05, 7.2, 0.28, 0.95, '#3b3d3e');                      // escalón/vereda oscura de galería
    gableIn(c, 0, 2.95, -5.8, 7.6, 1.90, 13.0, '#484e54', 0);
    bx(c, 0, 2.86, 0.66, 7.55, 0.16, 0.10, '#f2f1ec');                   // cenefa calada blanca bajo alero
    // Tapiales laterales blancos flanqueando la galería (sv_b7)
    bx(c, 3.62, 0, 0.20, 0.26, 2.45, 1.15, '#f2f1ec');
    bx(c, -3.62, 0, 0.20, 0.26, 2.45, 1.15, '#f2f1ec');
    // Portón marrón a la derecha (oeste x = 66.2..68.8) con 4 cuadraditos arriba, ventana, puerta marrón y ventana ancha + AC a la izquierda
    bx(c, 2.15, 0.28, -0.46, 2.45, 2.12, 0.06, '#753f28');
    for (const px of [1.55, 2.75]) bx(c, px, 0.36, -0.42, 0.88, 1.92, 0.02, '#5c2f1c');
    winZ(c, 0.18, 0.92, -0.46, 1.38, 1.24, { roller: 1.0, rollerCol: '#eceae4', grille: '#e8e8e2' });
    doorZ(c, -1.25, 0.28, -0.46, 0.85, 2.10, '#784028', '#d6d2c8');
    winZ(c, -2.55, 0.92, -0.46, 1.50, 1.24, { roller: 1.0, rollerCol: '#eceae4', grille: '#e8e8e2' });
    bx(c, -3.22, 0.28, -0.18, 0.65, 0.50, 0.30, '#e6e4de');              // equipo aire acondicionado apoyado en escalón
    cylIn(c, -3.22, 0.53, -0.02, 0.18, 0.04, '#363a3e', Math.PI / 2);
    colLocal(c, -3.6, -12.0, 3.6, 0.5, '#484e54');
  }
  addTrashBin(73.8, -41.6, true);
  addBareTree(69.6, -42.25, 1.12);

  // DB7 — Casa blanca con porche metido, paneles de ladrillo visto y garaje alto a un agua con portón miel (x = 73.0..81.8)
  {
    const c = group(77.4, -39.5, Math.PI);
    c.scale.y = 1.22;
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
    // Cuerpo central saliente: pared blanca completa (sin hueco!) + dos paños de ladrillo visto flanqueando ventana central
    bx(c, -0.18, 0, -0.55, 2.74, 2.58, 1.02, '#f4f3ef');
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
  addBareTree(78.7, -42.25, 1.05);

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
    c.scale.y = 1.15;
    // Planta baja blanca con zócalo, pilastras y banda de ladrillo visto
    bx(c, 0, 0, -5.0, 11.0, 3.1, 10.0, '#f2f1ec');
    texBox(c, 0, 0, 0.03, 11.04, 0.65, 0.08, brickTex);
    texBox(c, 0, 2.65, 0.03, 11.04, 0.5, 0.10, brickTex);
    for (const px of [-2.4, 2.2]) texBox(c, px, 0.65, 0.04, 0.72, 2.0, 0.08, brickTex);
    // Pilar blanco de ladrillo pintado en borde sur (-X) con caja de medidor
    texBox(c, -5.36, 0, 0.14, 0.34, 2.55, 0.32, whiteBrickTex);
    bx(c, -5.36, 1.15, 0.31, 0.22, 0.30, 0.04, '#dcd9d0');
    // Sur (-X local = +Z): toldo blanco + vidriera con reja blanca + cantero blanco + cartel vertical "AUTOSERVICIO LA NOVEDAD"
    boxIn(c, -3.8, 2.55, 0.52, 2.8, 0.08, 1.1, '#f4f4f0', 0.35, 0);
    winZ(c, -3.8, 0.78, 0.03, 2.15, 1.45, { grille: '#eceae4', curtain: '#d9d3c4' });
    bx(c, -3.8, 0.20, 0.55, 1.5, 0.34, 0.45, '#f2f2ee');
    texBox(c, -2.38, 0.85, 0.09, 0.72, 1.45, 0.03, laNovedadSignTex);
    // Centro: puerta doble vidriada metálica gris · Norte: portón gris vidriado arriba + banda verde cerámico
    doorZ(c, 0.0, 0.20, 0.03, 1.75, 2.15, '#bfc4c8', '#7d8388', true);
    bx(c, 3.7, 2.38, 0.05, 2.55, 0.26, 0.08, '#2f6a50'); // banda cerámico verde sobre portón
    bx(c, 3.7, 0.20, 0.04, 2.35, 2.16, 0.06, '#b8bdc2');
    for (const wx of [2.95, 3.45, 3.95, 4.45]) bx(c, wx, 1.52, 0.08, 0.36, 0.62, 0.02, '#3a4b56');
    for (let gx = 2.75; gx <= 4.7; gx += 0.24) bx(c, gx, 0.24, 0.08, 0.03, 1.24, 0.02, '#82878c');

    // Planta alta crema con balcón de baranda blanca, 3 ventanales, 2 aires y techo de tejas
    bx(c, 0, 3.1, -5.8, 10.8, 2.95, 8.4, '#e6dcbe');
    bx(c, 0, 3.1, -0.9, 10.9, 0.18, 1.4, '#dcd5c4');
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
  // 2 pizarrones de ofertas del autoservicio sobre la vereda
  texBox(g, 90.8, 0.20, -13.2, 0.08, 1.15, 0.75, chalkboardTex);
  {
    const cab = group(90.6, -15.8, 0.2);
    texBox(cab, 0, 0.20, 0.18, 0.65, 0.98, 0.06, chalkboardTex);
    bx(cab, 0, 0.20, -0.18, 0.65, 0.98, 0.06, '#7a5234');
  }
  addBareTree(91.7, -13.8, 1.15, true);
  addBareTree(91.7, -19.2, 1.05, true);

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
    c.scale.y = 1.18;
    bx(c, 0, 0, -4.5, 9.2, 3.45, 9.0, '#9e9d97');
    bx(c, 0, 3.36, 0.05, 9.3, 0.16, 0.12, '#898882');
    bx(c, 1.8, 3.45, -1.8, 2.4, 1.95, 2.4, '#9a9993');   // torre tanque cuadrada
    bx(c, 1.8, 5.36, -1.8, 2.52, 0.12, 2.52, '#86857f');
    bx(c, -1.8, 0, -0.35, 3.4, 2.8, 1.2, '#868580');
    doorZ(c, -1.8, 0.20, -0.9, 0.95, 2.1, '#f0efea', '#56595d', true);
    winZ(c, 1.4, 0.95, 0.02, 0.72, 1.35, { frame: '#525558' });
    winZ(c, 2.5, 0.95, 0.02, 0.72, 1.35, { frame: '#525558' });
    colLocal(c, -4.6, -9.0, 4.6, 0, '#9e9d97');
  }
  // Pilares grises y reja de listones horizontales negros (portón peatonal + portón vehicular, x = 89.1, z = -2.5..+7.0)
  bx(g, 89.1, 0, -0.95, 0.24, 0.48, 3.1, '#a8a6a0');
  for (const pz of [-2.35, 0.45, 2.05, 6.82]) bx(g, 89.1, 0, pz, 0.44, 2.05, 0.44, '#9e9d97');
  for (let py = 0.56; py <= 1.88; py += 0.16) bx(g, 89.1, py, -0.95, 0.04, 0.04, 2.7, '#222528');
  for (let py = 0.28; py <= 1.88; py += 0.16) bx(g, 89.1, py, 1.25, 0.04, 0.045, 1.28, '#222528'); // puerta peatonal
  for (let py = 0.28; py <= 1.88; py += 0.16) bx(g, 89.1, py, 4.44, 0.04, 0.045, 4.44, '#222528'); // portón vehicular
  bx(g, 89.1, 0.20, 4.44, 0.06, 1.76, 0.06, '#222528'); // división central portón
  addCol(88.95, -2.5, 89.25, 7.0, 2.0);
  addTrashBin(91.5, -1.2, true);
  addBareTree(91.7, 1.5, 1.12, true);

  // ER5 — Casa gris techo plano con cochera azul profunda, puerta en nicho real, 2 ventanas cuadrícula fina, cerco bajo y portón chapa vieja (z = +7.0..+18.8)
  {
    const c = group(87.6, 11.8, Math.PI / 2); // cuerpo casa z = +7.2..+16.0 (+X = norte/der, -X = sur/izq)
    c.scale.y = 1.18;
    // Cuerpo principal partido en 3 tramos para dejar NICHO REAL de puerta (-1.95..-0.95) y COCHERA PROFUNDA (+1.25..+4.25)
    bx(c, -3.175, 0, -5.8, 2.45, 3.05, 11.6, '#cfcdc6');    // tramo sur (izq) con ventana izq + aire
    bx(c, -1.45, 0, -6.15, 1.00, 3.05, 10.9, '#c2c0b9');    // fondo nicho puerta remetido 0.70 m
    bx(c, -1.45, 2.40, -0.35, 1.04, 0.65, 0.70, '#cfcdc6'); // dintel sobre nicho puerta
    bx(c, 0.15, 0, -5.8, 2.20, 3.05, 11.6, '#cfcdc6');      // tramo centro con ventana der
    bx(c, 2.75, 0, -6.55, 3.00, 3.05, 10.1, '#c4c2bb');     // fondo cochera remetido 1.50 m
    bx(c, 2.75, 2.42, -0.75, 3.04, 0.63, 1.50, '#cfcdc6');  // dintel cochera
    bx(c, 4.30, 0, -5.8, 0.28, 3.05, 11.6, '#c8c6bf');      // pilastra norte cochera
    // Cenefa superior pesada de hormigón gris oscuro (muy marcada en sv_new_er5)
    bx(c, 0, 3.02, -5.65, 8.98, 0.44, 11.95, '#7c7e80');
    bx(c, 0, 3.44, -5.65, 9.04, 0.06, 12.02, '#696b6d');
    // Fondo azul marino real con pliegues verticales dentro de la cochera
    bx(c, 2.75, 0.20, -1.44, 2.86, 2.22, 0.08, '#1b3b6b');
    for (let px = 1.52; px <= 4.00; px += 0.32) bx(c, px, 0.20, -1.39, 0.04, 2.20, 0.04, '#132c52');
    // 2 ventanas anchas con persiana clara + reja cuadriculada fina (vertical + horizontal)
    for (const wx of [-2.95, 0.08]) {
      winZ(c, wx, 0.88, 0.02, 1.72, 1.24, { roller: 1.0, rollerCol: '#dcdbd5', frame: '#8a8983' });
      rejaV(c, wx, 0.90, 0.085, 1.68, 1.20, '#3a3e42', 0.13);
      rejaH(c, wx, 0.90, 0.085, 1.68, 1.20, '#3a3e42', 0.14);
    }
    // Puerta madera marrón dentro del nicho remetido + escalón
    doorZ(c, -1.45, 0.22, -0.68, 0.86, 2.12, '#733e22', '#dad7cf', true);
    bx(c, -1.45, 0.18, -0.35, 0.96, 0.06, 0.70, '#b9b6ae');
    // Aire acondicionado de ventana viejo a la izquierda
    bx(c, -4.05, 1.78, 0.16, 0.58, 0.40, 0.28, '#e0dfd9');
    bx(c, -4.05, 1.82, 0.31, 0.44, 0.28, 0.02, '#4c5054');
    // Chimenea cuadrada y caños sobre el techo
    bx(c, 0.1, 3.48, -2.5, 0.65, 0.75, 0.65, '#b8b3a8');
    poleIn(c, [-0.9, 3.48, -1.8], [-0.9, 4.15, -1.8], 0.04, '#6e7276');
    colLocal(c, -4.45, -11.6, 4.45, 0, '#cfcdc6');
  }
  // Cerco bajo adelante del jardín ER5 con abertura peatonal entre 2 pilarcitos (z = +10.8..+16.0)
  bx(g, 89.05, 0, 11.88, 0.22, 0.40, 2.16, '#9c9a94');
  bx(g, 89.05, 0, 15.00, 0.22, 0.40, 2.00, '#9c9a94');
  bx(g, 89.05, 0, 12.96, 0.30, 0.88, 0.30, '#bab8b0'); // pilarcito norte acceso peatonal
  bx(g, 89.05, 0, 14.04, 0.30, 0.88, 0.30, '#bab8b0'); // pilarcito sur acceso peatonal
  for (const [za, zb] of [[10.85, 12.82], [14.18, 15.95]]) {
    const mz = (za + zb) / 2, lz = zb - za;
    for (const py of [0.54, 0.74]) bx(g, 89.05, py, mz, 0.025, 0.02, lz, '#2a2e32');
    for (let pz = za + 0.10; pz < zb; pz += 0.20) bx(g, 89.05, 0.40, pz, 0.02, 0.42, 0.02, '#2a2e32');
  }
  addCol(88.90, 10.8, 89.20, 13.0, 0.90);
  addCol(88.90, 14.0, 89.20, 16.0, 0.90);
  // Pilar blanco grueso con medidor + Portón chapa vieja blanca con óxido sutil (x = 88.8, z = +16.0..+18.8)
  bx(g, 88.95, 0, 16.12, 0.42, 2.25, 0.44, '#d6d2c8');
  bx(g, 89.17, 1.32, 16.12, 0.04, 0.28, 0.22, '#5a5e62');
  texBox(g, 88.8, 0.20, 17.56, 0.10, 1.98, 2.48, rustyGateTex);
  addCol(88.65, 16.0, 88.95, 18.8, 2.2);
  addUtilityPole(91.5, 9.2, 7.6, '#6e5a47', 0.1, 0);
  addBareTree(91.7, 13.0, 0.62, true);
  addBareTree(91.7, 17.4, 0.62, true);

  // ER6 — Casona antigua italiana moldurada con puerta mostaza vidriada, puerta blanca tallada y celosía alta remetida (z = +18.8..+29.0, sv_new_er6)
  {
    const c = group(89.2, 23.9, Math.PI / 2); // +X = norte (der en foto), -X = sur (izq en foto)
    c.scale.y = 1.18;
    // Cuerpo de revoque envejecido gris-arena con mochetas reales (vanos remetidos 24 cm)
    texBox(c, 0, 0, -5.12, 10.2, 4.35, 9.76, weatheredTex, 0xd8d1bc);
    // Frente en tramos alrededor de los 3 vanos (puerta mostaza -4.02..-2.48, puerta blanca -0.65..+0.55, ventana celosía +2.70..+3.80)
    const fw = (x0, x1, y0, y1) => {
      texBox(c, (x0 + x1) / 2, y0, -0.12, x1 - x0, y1 - y0, 0.24, weatheredTex, 0xd8d1bc);
    };
    fw(-5.10, -4.02, 0, 4.35);
    fw(-4.02, -2.48, 2.58, 4.35);
    fw(-2.48, -0.65, 0, 4.35);
    fw(-0.65, 0.55, 2.98, 4.35);
    fw(0.55, 2.70, 0, 4.35);
    fw(2.70, 3.80, 0, 0.84);
    fw(2.70, 3.80, 2.92, 4.35);
    fw(3.80, 5.10, 0, 4.35);
    // Zócalo moldurado cortado en las dos puertas (cero solapamiento!)
    for (const [xa, xb] of [[-5.10, -4.02], [-2.48, -0.65], [0.55, 5.10]]) {
      bx(c, (xa + xb) / 2, 0.20, 0.03, xb - xa, 0.52, 0.06, '#beb7a2');
      bx(c, (xa + xb) / 2, 0.72, 0.045, xb - xa, 0.07, 0.09, '#b0a994');
    }
    // 4 pilastras clásicas + cornisa italiana en 3 niveles salientes
    for (const px of [-4.90, -1.65, 1.55, 4.90]) {
      bx(c, px, 0.20, 0.035, 0.36, 3.58, 0.07, '#c7c0ab');
      bx(c, px, 3.62, 0.05, 0.44, 0.14, 0.10, '#bab39e');
    }
    bx(c, 0, 3.74, 0.05, 10.28, 0.12, 0.10, '#b7b09b');
    bx(c, 0, 3.86, 0.09, 10.38, 0.14, 0.18, '#aba48f');
    bx(c, 0, 4.00, 0.14, 10.48, 0.16, 0.26, '#a09984');
    bx(c, 0, 4.16, 0.03, 10.26, 0.22, 0.08, '#c2bba6'); // parapeto superior
    // Guardapolvos/molduras horizontales salientes sobre puerta blanca y ventana celosía
    bx(c, -0.05, 3.10, 0.07, 1.48, 0.12, 0.14, '#b0a994');
    bx(c, 3.25, 3.06, 0.07, 1.38, 0.12, 0.14, '#b0a994');

    // 1) Sur/Izq (-3.25): Puerta doble vidriada MOSTAZA/OCRE remetida 20 cm
    bx(c, -3.25, 0.20, -0.18, 1.54, 2.38, 0.08, '#b88a24');
    bx(c, -3.25, 0.20, -0.12, 1.54, 0.05, 0.18, '#a6a092'); // umbral
    for (const sx of [-0.38, 0.38]) {
      bx(c, -3.25 + sx, 0.96, -0.13, 0.60, 1.48, 0.03, '#cfa33a'); // paños vidriados ocre translúcido
      bx(c, -3.25 + sx, 0.30, -0.13, 0.60, 0.56, 0.03, '#a87d1e'); // tablero bajo
      for (const gy of [1.34, 1.72, 2.10]) bx(c, -3.25 + sx, gy, -0.11, 0.62, 0.03, 0.02, '#8d6818');
    }
    bx(c, -3.25, 0.22, -0.11, 0.05, 2.32, 0.03, '#8d6818');

    // 2) Centro (-0.05): Puerta doble antigua BLANCA/GRISÁCEA con banderola oscura y tableros tallados
    bx(c, -0.05, 0.20, -0.18, 1.20, 2.78, 0.08, '#d4d5d0');
    bx(c, -0.05, 0.20, -0.10, 1.22, 0.06, 0.22, '#9e9a90'); // umbral piedra
    bx(c, -0.05, 2.52, -0.13, 1.06, 0.38, 0.03, '#2d363d'); // banderola vidrio oscuro
    bx(c, -0.05, 2.45, -0.12, 1.18, 0.07, 0.05, '#c2c3be'); // travesaño
    for (const sx of [-0.28, 0.28]) {
      bx(c, -0.05 + sx, 1.22, -0.13, 0.42, 1.06, 0.03, '#e2e3de'); // tablero largo sup
      bx(c, -0.05 + sx, 0.38, -0.13, 0.42, 0.66, 0.03, '#dcdcd7'); // tablero bajo
    }
    bx(c, -0.05, 0.22, -0.11, 0.04, 2.22, 0.03, '#8e908c'); // junta central
    bx(c, 0.88, 0.96, 0.04, 0.16, 0.22, 0.05, '#25282b');   // caja medidor/timbre

    // 3) Norte/Der (+3.25): Ventana alta angosta remetida con CELOSÍA clara desgastada (sv_new_er6!)
    bx(c, 3.25, 0.84, -0.18, 1.10, 2.08, 0.07, '#c2bcb0');
    bx(c, 3.25, 0.80, -0.04, 1.22, 0.08, 0.22, '#b0a994'); // antepecho
    for (let ly = 0.92; ly <= 2.82; ly += 0.11) {
      bx(c, 3.25, ly, -0.13, 0.98, 0.045, 0.03, '#696256'); // tablillas celosía
    }
    bx(c, 3.25, 0.86, -0.11, 0.045, 2.02, 0.03, '#8f887b'); // parante central celosía
    colLocal(c, -5.1, -10.0, 5.1, 0, '#c9c1ab');
  }
  addBareTree(91.7, 27.6, 1.15, true);

  // ER7 / LR1 — Esquina Entre Ríos 620: portón madera + casa moderna beige 2 ventanas + cerco horizontal madera en ochava (z = +29.0..+42.0)
  // Portón corredizo madera horizontal derecha (z = +29.2..+33.2)
  bx(g, 88.9, 0.20, 31.2, 0.14, 2.18, 4.0, '#7d4b2d');
  for (let py = 0.36; py < 2.28; py += 0.22) bx(g, 88.98, py, 31.2, 0.02, 0.03, 3.9, '#4c2c18');
  bx(g, 88.92, 2.34, 31.2, 0.18, 0.10, 4.1, '#1d2023');
  addCol(88.7, 29.2, 89.1, 33.2, 2.4);
  {
    const c = group(89.0, 36.0, Math.PI / 2); // casa beige moderna 2 ventanas + 2 faroles (z = +33.2..+38.8)
    c.scale.y = 1.18;
    bx(c, 0, 0, -4.5, 5.6, 3.65, 9.0, '#c2b9ad');
    bx(c, 0, 0.20, 0.03, 5.64, 0.44, 0.06, '#b0a79b');
    bx(c, 0, 3.55, 0.04, 5.7, 0.16, 0.10, '#a89f93');
    winZ(c, -1.45, 1.1, 0.02, 1.45, 1.18, { frame: '#1e2124', curtain: '#e4e2dc' });
    winZ(c, 1.45, 1.1, 0.02, 1.45, 1.18, { frame: '#1e2124', curtain: '#e4e2dc' });
    for (const lx of [-2.45, 2.45]) bx(c, lx, 2.7, 0.08, 0.14, 0.26, 0.14, '#222528');
    colLocal(c, -2.8, -9.0, 2.8, 0, '#c2b9ad');
  }
  addBareTree(91.7, 32.0, 1.12, true);
  addBareTree(91.7, 36.5, 1.12, true);
  poles.add(91.6, 0, 39.2, 0.085, 6.2, 0.085, 0, '#d04632');

  // Cerco crema bajo + listones horizontales de madera marrón doblando en ochava (Entre Ríos -> La Rioja)
  {
    const fenceWoodSeg = (ax, az, bx2, bz2) => {
      const len = Math.hypot(bx2 - ax, bz2 - az);
      const mx = (ax + bx2) / 2, mz = (az + bz2) / 2;
      const ry = Math.atan2(-(bz2 - az), bx2 - ax);
      const fg = group(mx, mz, ry);
      bx(fg, 0, 0, 0, len, 0.72, 0.24, '#e2dbd0');
      for (const px of [-len / 2 + 0.06, len / 2 - 0.06]) bx(fg, px, 0.72, 0, 0.08, 1.32, 0.08, '#232629');
      for (let py = 0.80; py <= 1.94; py += 0.18) {
        bx(fg, 0, py, 0, len, 0.13, 0.06, '#7a4d30');
      }
      addColOBB(mx, mz, len / 2, 0.15, ry, 2.0);
    };
    fenceWoodSeg(89.0, 38.8, 89.0, 40.6);
    fenceWoodSeg(89.0, 40.6, 87.2, 42.0);
    fenceWoodSeg(87.2, 42.0, 83.2, 42.0);
    bx(g, 83.0, 0, 42.0, 0.55, 2.9, 0.45, '#e2dbd0'); // pilar alto crema en transición a hiedra LR1
  }
  addUtilityPole(91.4, 40.8, 7.6, '#6e5a47', 0.1, 0);
  addBareTree(91.6, 43.4, 1.15, true);

  // =========================================================================
  // 4) FRENTE LA RIOJA (x = 83.2 -> 34.5, z = +42.0, mirando a +Z)
  // =========================================================================
  // LR1 — Largo cerco vivo de hiedra verde oscura sobre muro crema (x = 78.4..83.2; patio y pileta SE modelados en sección 5)
  bx(g, 80.7, 0, 41.78, 4.6, 2.15, 0.22, '#dfd7c8');
  bx(g, 80.7, 0, 41.96, 4.7, 2.25, 0.34, '#2e4f23');     // cerco vivo denso de hiedra
  bx(g, 82.35, 0, 41.98, 1.35, 3.15, 0.40, '#26431d');   // remate alto de hiedra junto al pilar
  bx(g, 79.3, 1.65, 42.04, 1.8, 0.72, 0.26, '#39612b');  // volumen orgánico superior
  addCol(78.4, 41.7, 83.2, 42.15, 3.2);
  addBareTree(78.8, 44.5, 1.08, true);
  addBareTree(83.8, 44.5, 1.08, true);

  // LR2 — Portón madera arqueado (x = 76.2..78.4) + Casona crema italiana restaurada (x = 71.4..76.2, sv_new_lr23)
  {
    const pg = group(77.3, 42.0);
    bx(pg, 0, 0.20, 0, 2.16, 1.98, 0.10, '#8a5430');
    bx(pg, 0, 2.18, 0, 1.70, 0.16, 0.10, '#8a5430');
    bx(pg, 0, 2.32, 0, 1.00, 0.12, 0.10, '#8a5430');
    for (let px = -0.96; px <= 0.97; px += 0.24) bx(pg, px, 0.24, 0.06, 0.025, 1.92, 0.02, '#5c361d');
    bx(pg, 0, 0.20, 0.065, 0.04, 2.20, 0.025, '#3b2415');
    bx(pg, 1.14, 0, 0, 0.34, 2.55, 0.36, '#dcd3be');
    addCol(76.2, 41.8, 78.4, 42.2, 2.5);
  }
  {
    const c = group(73.8, 42.0); // x = 71.4..76.2 (+Z = La Rioja, -X = oeste, +X = este)
    c.scale.y = 1.18;
    // Cuerpo de revoque arena/crema cálido con mochetas reales (ventana -1.88..-0.64, puerta +0.42..+1.78)
    bx(c, 0, 0, -4.92, 4.8, 4.65, 9.36, '#ded4be');
    const fw = (x0, x1, y0, y1) => bx(c, (x0 + x1) / 2, y0, -0.12, x1 - x0, y1 - y0, 0.24, '#ded4be');
    fw(-2.40, -1.88, 0, 4.65);
    fw(-1.88, -0.64, 0, 0.90);
    fw(-1.88, -0.64, 2.86, 4.65);
    fw(-0.64, 0.42, 0, 4.65);
    fw(0.42, 1.78, 3.04, 4.65);
    fw(1.78, 2.40, 0, 4.65);
    // Zócalo moldurado con doble filete (cortado en la puerta!)
    for (const [xa, xb] of [[-2.40, 0.42], [1.78, 2.40]]) {
      bx(c, (xa + xb) / 2, 0.20, 0.03, xb - xa, 0.56, 0.06, '#d5cab2');
      bx(c, (xa + xb) / 2, 0.76, 0.045, xb - xa, 0.06, 0.09, '#c7bca3');
    }
    // 3 pilastras lisas + cornisa italiana de 4 molduras escalonadas + parapeto
    for (const px of [-2.26, -0.10, 2.26]) bx(c, px, 0.20, 0.035, 0.26, 3.68, 0.07, '#d4c9b0');
    bx(c, 0, 3.86, 0.04, 4.84, 0.10, 0.08, '#cfc4ab');
    bx(c, 0, 3.96, 0.08, 4.90, 0.12, 0.16, '#c5ba9f');
    bx(c, 0, 4.08, 0.13, 4.96, 0.14, 0.24, '#bbb095');
    bx(c, 0, 4.22, 0.03, 4.82, 0.44, 0.08, '#d2c7ae');
    // Guardapolvos salientes sobre ventana y puerta + ventilaciones semicirculares
    bx(c, -1.26, 3.12, 0.07, 1.46, 0.10, 0.14, '#c7bca3');
    bx(c, -0.70, 3.22, 0.05, 0.24, 0.14, 0.08, '#6e6556');
    bx(c, 1.10, 3.24, 0.07, 1.60, 0.10, 0.14, '#c7bca3');
    bx(c, 1.72, 3.34, 0.05, 0.24, 0.14, 0.08, '#6e6556');
    // Ventana izquierda alta remetida: madera barnizada cálida con vidrios repartidos + reja negra
    bx(c, -1.26, 0.86, -0.04, 1.32, 0.07, 0.22, '#c7bca3');
    bx(c, -1.26, 0.90, -0.18, 1.24, 1.96, 0.07, '#874c27');
    for (const sx of [-0.30, 0.30]) {
      for (const gy of [1.14, 1.56, 1.98, 2.40]) {
        bx(c, -1.26 + sx, gy, -0.14, 0.46, 0.34, 0.03, '#3c4954');
      }
    }
    rejaV(c, -1.26, 0.92, -0.02, 1.20, 1.92, '#222528', 0.18);
    rejaH(c, -1.26, 0.92, -0.02, 1.20, 1.92, '#222528', 0.46);
    bx(c, -0.72, 0.36, 0.07, 0.22, 0.26, 0.03, '#1f2225'); // rejilla ventilación zócalo
    // Puerta derecha doble madera barnizada con cuarterones en relieve + banderola 2 vidrios + umbral mármol
    bx(c, 1.10, 0.20, -0.08, 1.42, 0.05, 0.24, '#eceae4'); // umbral mármol blanco
    bx(c, 1.10, 0.24, -0.18, 1.36, 2.80, 0.07, '#8a4e26');
    for (const sx of [-0.32, 0.32]) {
      bx(c, 1.10 + sx, 2.66, -0.13, 0.54, 0.30, 0.03, '#d4dde2'); // banderola clara
      bx(c, 1.10 + sx, 1.72, -0.13, 0.48, 0.78, 0.03, '#9e5c2f'); // cuarterón superior
      bx(c, 1.10 + sx, 1.00, -0.13, 0.48, 0.58, 0.03, '#9e5c2f'); // cuarterón medio
      bx(c, 1.10 + sx, 0.38, -0.13, 0.48, 0.48, 0.03, '#9e5c2f'); // cuarterón bajo
    }
    bx(c, 1.10, 0.24, -0.11, 0.045, 2.38, 0.03, '#542e16');
    // Farol colonial negro a la derecha + nichitos
    bx(c, 2.02, 2.15, 0.08, 0.14, 0.30, 0.16, '#1f2326');
    bx(c, 2.02, 2.45, 0.08, 0.20, 0.06, 0.20, '#1f2326');
    bx(c, 2.04, 1.05, 0.05, 0.16, 0.22, 0.04, '#4f483d');
    // Enredadera orgánica escalonada en borde este (en vez de bloque rectangular sólido!)
    const ivyP = [
      [2.32, 1.05, 0.14, 0.34, 0.55, 0.22, '#24421b'],
      [2.24, 1.52, 0.16, 0.42, 0.62, 0.24, '#2f5423'],
      [2.34, 2.08, 0.15, 0.38, 0.68, 0.26, '#39632a'],
      [2.26, 2.68, 0.16, 0.44, 0.64, 0.24, '#27471e'],
      [2.32, 3.25, 0.17, 0.42, 0.68, 0.28, '#325925'],
      [2.24, 3.85, 0.16, 0.48, 0.64, 0.26, '#233f1a'],
      [2.34, 4.38, 0.15, 0.50, 0.42, 0.26, '#3a662b'],
    ];
    for (const [ix, iy, iz, iw, ih, id, ic] of ivyP) bx(c, ix, iy, iz, iw, ih, id, ic);
    colLocal(c, -2.4, -9.6, 2.4, 0, '#ded4be');
  }

  // LR3 — Sede "PARTIDO JUSTICIALISTA / GVP" ladrillo blanqueado y celeste (x = 64.0..71.4, sv_lr6 y sv_new_lr23) — cartel pjSignTex intacto!
  {
    const c = group(67.7, 42.0);
    c.scale.y = 1.18;
    // Cuerpo de ladrillo blanqueado con mochetas reales para puerta (+1.26..+2.44) y ventanita (-2.30..-1.20)
    texBox(c, 0, 0, -4.72, 7.4, 4.18, 8.96, whiteBrickTex);
    const fw = (x0, x1, y0, y1) => texBox(c, (x0 + x1) / 2, y0, -0.12, x1 - x0, y1 - y0, 0.24, whiteBrickTex);
    fw(-3.70, -2.30, 0, 4.18);
    fw(-2.30, -1.20, 0, 0.96);
    fw(-2.30, -1.20, 1.66, 4.18);
    fw(-1.20, 1.26, 0, 4.18);
    fw(1.26, 2.44, 2.74, 4.18);
    fw(2.44, 3.70, 0, 4.18);
    // Cornisa superior escalonada en 3 hiladas de ladrillo visto (sv_lr6)
    texBox(c, 0, 3.58, 0.04, 7.44, 0.16, 0.09, brickTex);
    texBox(c, 0, 3.74, 0.08, 7.48, 0.18, 0.16, whiteBrickTex);
    texBox(c, 0, 3.92, 0.12, 7.52, 0.24, 0.22, brickTex);
    // Mitad derecha (este): pilastras celestes + zócalo celeste PARTIDO a izquierda y derecha de la puerta!
    texBox(c, 0.22, 0.20, 0.04, 0.36, 3.38, 0.08, whiteBrickTex, 0x8faec9);
    texBox(c, 3.48, 0.20, 0.04, 0.38, 3.38, 0.08, whiteBrickTex, 0x8faec9);
    texBox(c, 0.72, 0.20, 0.035, 1.06, 0.68, 0.07, whiteBrickTex, 0x8faec9); // zócalo izq puerta
    texBox(c, 2.98, 0.20, 0.035, 1.06, 0.68, 0.07, whiteBrickTex, 0x8faec9); // zócalo der puerta
    // Marco celeste en 3 lados + puerta blanca antigua doble hoja remetida con banderola y paños vidriados
    bx(c, 1.24, 0.20, 0.02, 0.12, 2.54, 0.10, '#8faec9');
    bx(c, 2.46, 0.20, 0.02, 0.12, 2.54, 0.10, '#8faec9');
    bx(c, 1.85, 2.68, 0.02, 1.34, 0.12, 0.10, '#8faec9');
    bx(c, 1.85, 0.20, -0.06, 1.18, 0.06, 0.22, '#a8a39a'); // umbral
    bx(c, 1.85, 0.24, -0.18, 1.14, 2.46, 0.07, '#e2e0d8'); // hojas blancas desgastadas
    bx(c, 1.85, 2.32, -0.13, 0.98, 0.30, 0.03, '#46525c'); // banderola
    for (const sx of [-0.26, 0.26]) {
      bx(c, 1.85 + sx, 1.14, -0.13, 0.40, 1.02, 0.03, '#cdd3d8'); // paños vidriados con cortina blanca
      for (const gy of [1.46, 1.80]) bx(c, 1.85 + sx, gy, -0.11, 0.42, 0.025, 0.02, '#a8a59c');
      bx(c, 1.85 + sx, 0.38, -0.13, 0.40, 0.60, 0.03, '#d2cfc5'); // tablero bajo
    }
    bx(c, 1.85, 0.24, -0.11, 0.04, 2.04, 0.03, '#8c8a82');
    // Cartel del usuario (pjSignTex) intacto arriba del marco celeste
    texBox(c, 1.85, 2.86, 0.055, 1.28, 0.48, 0.03, pjSignTex);
    // Mitad izquierda (oeste): pilastra oscura + zócalo ladrillo marrón + ventanita cuadriculada remetida + arco tapiado
    texBox(c, -3.54, 0.20, 0.035, 0.32, 3.38, 0.07, brickTex, 0x8b7566);
    texBox(c, -1.85, 0.20, 0.035, 3.70, 0.70, 0.07, brickTex, 0x765e4f);
    bx(c, -1.75, 0.96, -0.18, 1.08, 0.68, 0.07, '#4c5256');
    rejaV(c, -1.75, 0.98, -0.06, 1.04, 0.64, '#8b7e6d', 0.22);
    rejaH(c, -1.75, 0.98, -0.06, 1.04, 0.64, '#8b7e6d', 0.20);
    // Antiguo vano tapiado + hilada saliente de dintel arriba
    texBox(c, -1.75, 1.72, 0.02, 1.18, 1.02, 0.04, whiteBrickTex, 0xeae6dc);
    texBox(c, -1.75, 2.76, 0.04, 1.38, 0.14, 0.08, brickTex, 0xb8a894);
    bx(c, -3.12, 1.08, 0.04, 0.14, 0.22, 0.04, '#2f2924'); // nichito buzón
    colLocal(c, -3.7, -9.2, 3.7, 0, '#d8d4cb');
  }
  addBareTree(65.4, 44.5, 0.62, true);

  // LR4 — Portón madera arqueado (x = 61.4..64.0) + Casa blanca con columna/chimenea central de piedra (x = 54.4..61.4)
  {
    const pg = group(62.7, 42.0);
    bx(pg, 0, 0.20, 0, 2.52, 1.98, 0.10, '#844e2b');
    bx(pg, 0, 2.18, 0, 1.96, 0.16, 0.10, '#844e2b');
    bx(pg, 0, 2.32, 0, 1.16, 0.12, 0.10, '#844e2b');
    for (let px = -1.12; px <= 1.13; px += 0.28) bx(pg, px, 0.24, 0.06, 0.025, 1.92, 0.02, '#58321a');
    bx(pg, 0, 0.20, 0.065, 0.04, 2.20, 0.025, '#3b2415');
    bx(pg, -1.30, 0, 0, 0.30, 2.40, 0.34, '#e6e2d8');
    addCol(61.4, 41.8, 64.0, 42.2, 2.4);
  }
  {
    const c = group(57.9, 40.6); // x = 54.4..61.4
    c.scale.y = 1.18;
    bx(c, 0, 0, -4.5, 7.0, 3.15, 9.0, '#efede7');
    bx(c, 0, 3.06, 0.25, 7.18, 0.22, 0.65, '#dcd8cf');
    winZ(c, -1.75, 0.88, 0.02, 1.95, 1.28, { roller: 1.0, rollerCol: '#e4e2dc', frame: '#6e472c', grille: '#2d3136' });
    texBox(c, 0.35, 0, 0.08, 1.08, 4.35, 0.24, stoneTex);
    bx(c, 0.35, 4.35, 0.08, 1.16, 0.08, 0.32, '#c8c3b8');
    boxIn(c, 0.16, 4.52, 0.08, 0.42, 0.04, 0.28, '#6d7278', 0, 0.48);
    boxIn(c, 0.54, 4.52, 0.08, 0.42, 0.04, 0.28, '#6d7278', 0, -0.48);
    doorZ(c, 2.15, 0.26, 0.02, 0.94, 2.08, '#5e3820', '#d6d2c8');
    bx(c, 2.15, 0.18, 0.24, 1.18, 0.10, 0.46, '#c4bfb4');
    bx(c, 1.48, 1.85, 0.06, 0.12, 0.20, 0.10, '#2a2e32');
    texBox(c, -0.95, 0, 1.32, 5.0, 0.50, 0.24, stoneTex);
    bx(c, -0.95, 0.50, 1.32, 5.06, 0.07, 0.28, '#cfc9bd');
    texBox(c, 3.15, 0, 1.32, 0.70, 0.50, 0.24, stoneTex);
    addBush(55.6, 41.3, 0.78, 0);
    for (const [fx, fy, fz] of [[55.3, 0.72, 41.6], [55.8, 0.85, 41.5], [56.1, 0.65, 41.65]]) {
      bx(g, fx, fy, fz, 0.18, 0.16, 0.18, '#c94b78');
    }
    colLocal(c, -3.5, -9.0, 3.5, 0.2, '#efede7');
  }
  poles.add(61.8, 0, 44.5, 0.08, 6.2, 0.08, 0, '#d04632');
  addBareTree(57.0, 44.5, 1.08, true);

  // LR5 — Casa blanca techo mansarda chapa oxidada con PORCHE REMETIDO REAL a la izquierda (x = 44.2..52.2 + pasillo 52.2..54.4, sv_lr4)
  {
    const c = group(48.2, 41.6); // casa x = 44.2..52.2
    c.scale.y = 1.18;
    // Mitad derecha adelantada hasta z = 0 (lx = -0.25..+4.0)
    bx(c, 1.875, 0, -4.6, 4.25, 2.68, 9.2, '#e8e4da');
    bx(c, 1.50, 0.20, 0.025, 2.55, 0.56, 0.04, '#c7c0b3');  // revoque gastado abajo
    texBox(c, 3.38, 0, 0.04, 1.24, 2.56, 0.10, stoneTex);   // pilastra piedra derecha
    winZ(c, 1.48, 0.88, 0.025, 2.12, 1.38, { roller: 1.0, rollerCol: '#e4e2dc', frame: '#cfc9bc' });
    bx(c, 1.48, 0.84, 0.06, 2.22, 0.06, 0.12, '#bfb8ab');
    // Mitad izquierda REMETIDA 1.10 m hacia atrás (porche real abierto!)
    bx(c, -2.125, 0, -5.15, 3.75, 2.68, 8.10, '#e3dfd5');   // pared fondo porche en z = -1.10
    bx(c, -2.125, 0, -0.55, 3.75, 0.28, 1.12, '#d2cdc2');   // piso elevado del porche
    texBox(c, -3.78, 0, -0.05, 0.44, 2.56, 0.40, stoneTex); // pilar piedra izquierdo
    texBox(c, -2.55, 0.28, -1.06, 2.05, 0.62, 0.10, stoneTex); // zócalo piedra bajo ventana porche
    winZ(c, -2.55, 0.90, -1.08, 1.85, 1.24, { roller: 0.85, rollerCol: '#e6e3db', frame: '#d0cbc0' });
    doorZ(c, -0.85, 0.28, -1.08, 0.92, 2.10, '#edeae2', '#cfc9be');
    // Cielorraso blanco del porche + alero blanco continuo + mansarda inclinada de chapa oxidada
    bx(c, 0, 2.52, -0.35, 8.10, 0.14, 1.55, '#eceae3');
    const rf = new THREE.Mesh(new THREE.BoxGeometry(8.18, 0.14, 1.75), lam({ color: '#6b3e34' }));
    rf.position.set(0, 3.16, -0.35);
    rf.rotation.x = 0.90;
    c.add(rf);
    // Nervaduras de chapa acanalada sobre la mansarda
    for (let rx = -3.8; rx <= 3.81; rx += 0.48) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.72), lam({ color: '#532e26' }));
      rib.position.set(rx, 3.22, -0.28);
      rib.rotation.x = 0.90;
      c.add(rib);
    }
    colLocal(c, -4.0, -9.2, 4.0, 0, '#6b3e34');
  }
  // Pasillo/rampa lateral este de LR5 (x = 52.2..54.4) con murete lateral
  bx(g, 54.30, 0, 40.0, 0.20, 0.72, 4.2, '#cfc9bd');
  bx(g, 53.3, 0.20, 37.8, 2.2, 2.15, 0.12, '#6d7276');
  addCol(52.2, 37.6, 54.4, 38.0, 2.2);
  addTrashBin(46.8, 44.5, true);
  addBareTree(48.8, 44.5, 0.85, true);

  // LR6 — Casa frente de piedra laja irregular completa: portón 3 hojas cuarterones + baranda vertical + ventanal reja + PORCHE PUERTA REAL + parapeto ladrillo calado (x = 34.5..44.2, sv_lr3)
  {
    const c = group(39.35, 42.0);
    c.scale.y = 1.18;
    // Cuerpo de piedra laja con NICHO REAL a la derecha (puerta +2.70..+4.15 remetida 0.60 m) y rebaje arriba del garaje
    texBox(c, 0, 0, -4.90, 9.7, 3.45, 8.60, stoneTex);      // núcleo atrás desde z = -0.60
    texBox(c, -0.95, 0, -0.30, 7.80, 3.45, 0.60, stoneTex); // frente izq+centro (-4.85..+2.95)
    texBox(c, 4.50, 0, -0.30, 0.70, 3.45, 0.60, stoneTex);  // pilastra derecha (+4.15..+4.85)
    texBox(c, 3.55, 2.55, -0.30, 1.24, 0.90, 0.60, stoneTex); // dintel sobre nicho puerta
    // Cenefa superior clara de hormigón/laja + franja laja clara sobre el ventanal
    bx(c, 0.80, 3.22, 0.04, 8.15, 0.28, 0.12, '#c8c0b4');
    bx(c, 0.45, 2.40, 0.04, 2.86, 0.36, 0.08, '#d2cbc0');
    // Izquierda (oeste): portón madera marrón rojizo 3 hojas con cuarterones en relieve + baranda vertical de terraza arriba
    bx(c, -3.22, 0.20, 0.02, 2.76, 2.22, 0.08, '#7a3e28');
    for (const hx of [-4.12, -3.22, -2.32]) {
      bx(c, hx, 0.26, 0.065, 0.80, 2.10, 0.03, '#8c4a32');
      for (const cy of [0.46, 0.96, 1.46, 1.94]) {
        for (const cx2 of [-0.18, 0.18]) bx(c, hx + cx2, cy, 0.085, 0.28, 0.34, 0.02, '#9e583e');
      }
    }
    bx(c, -3.22, 2.46, 0.06, 3.00, 0.10, 0.16, '#c8c0b4'); // losa balcón
    rejaV(c, -3.22, 2.56, 0.06, 2.90, 0.82, '#5a3222', 0.14); // baranda VERTICAL marrón (sv_lr3!)
    // Centro: ventanal amplio de madera con 3 hojas vidriadas + reja negra vertical y horizontal
    bx(c, 0.45, 0.82, 0.05, 2.90, 0.08, 0.14, '#b8a898');
    bx(c, 0.45, 0.88, 0.02, 2.76, 1.50, 0.06, '#743e24');
    for (const sx of [-0.88, 0, 0.88]) bx(c, 0.45 + sx, 0.96, 0.055, 0.78, 1.34, 0.03, '#394650');
    rejaV(c, 0.45, 0.90, 0.09, 2.72, 1.46, '#232629', 0.16);
    rejaH(c, 0.45, 0.90, 0.09, 2.72, 1.46, '#232629', 0.46);
    // Derecha (este): PUERTA DE MADERA VISIBLE dentro del nicho real (z = -0.58) + escalón + aplique + portero
    bx(c, 3.55, 0.18, -0.30, 1.20, 0.06, 0.60, '#b9b4aa');
    bx(c, 3.55, 0.24, -0.56, 0.98, 2.20, 0.08, '#7e412b');
    for (const cy of [0.46, 0.96, 1.46, 1.96]) {
      for (const cx2 of [-0.20, 0.20]) bx(c, 3.55 + cx2, cy, -0.50, 0.30, 0.34, 0.02, '#965238');
    }
    bx(c, 4.06, 2.15, -0.22, 0.14, 0.22, 0.14, '#24272a'); // aplique luz
    bx(c, 4.35, 1.35, 0.04, 0.16, 0.22, 0.04, '#2d3136');  // portero eléctrico
    // Parapeto superior de ladrillo calado sobre el lado derecho
    bx(c, 3.65, 3.45, -0.30, 2.30, 0.12, 0.22, '#b88262');
    bx(c, 3.65, 4.24, -0.30, 2.30, 0.12, 0.22, '#b88262');
    for (let px = 2.60; px <= 4.70; px += 0.24) bx(c, px, 3.57, -0.30, 0.10, 0.67, 0.18, '#b88262');
    for (const py of [3.78, 4.00]) bx(c, 3.65, py, -0.30, 2.20, 0.07, 0.18, '#a87252');
    colLocal(c, -4.85, -9.2, 4.85, 0, '#a37b5f');
  }
  addUtilityPole(34.5, 44.6, 7.6, '#6e5a47', 0.1, 0);
  addBareTree(38.4, 44.5, 0.58, true);

  // =========================================================================
  // 5) PULMÓN INTERIOR DE MANZANA SEGÚN VISTA SATELITAL REAL (x = 28..88, z = -31..+40)
  // =========================================================================
  const addPool = (x0, z0, x1, z1, waterCol = '#2a9fd0', deck = 0.65) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    flat.rect(x0 - deck, z0 - deck, x1 + deck, z1 + deck, 0.072, '#e2ddd2');
    flat.rect(x0, z0, x1, z1, 0.080, '#efeae0');
    flat.rect(x0 + 0.42, z0 + 0.42, x1 - 0.42, z1 - 0.42, 0.092, waterCol);
    bx(g, cx, 0.05, z0 + 0.20, w, 0.13, 0.36, '#e6e0d4');
    bx(g, cx, 0.05, z1 - 0.20, w, 0.13, 0.36, '#e6e0d4');
    bx(g, x0 + 0.20, 0.05, cz, 0.36, 0.13, d, '#e6e0d4');
    bx(g, x1 - 0.20, 0.05, cz, 0.36, 0.13, d, '#e6e0d4');
    // Escalerita metálica en un extremo
    for (const dx of [-0.22, 0.22]) poleIn(g, [cx + dx, 0.12, z0 + 0.35], [cx + dx, 0.72, z0 + 0.35], 0.024, '#d8dde2');
    poleIn(g, [cx - 0.22, 0.70, z0 + 0.35], [cx + 0.22, 0.70, z0 + 0.35], 0.024, '#d8dde2');
    addCol(x0, z0, x1, z1, 0.35);
    mapRects.push([x0, z0, x1, z1, waterCol]);
  };

  const addShed = (x0, z0, x1, z1, h, wallCol, roofCol, roofTex = null, pitched = 0) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    bx(g, cx, 0, cz, w, h, d, wallCol);
    if (roofTex) {
      const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, 0.16, d + 0.26), lam({ map: roofTex }));
      rf.position.set(cx, h + 0.09, cz);
      if (pitched) rf.rotation.z = pitched;
      rf.castShadow = rf.receiveShadow = true;
      g.add(rf);
    } else {
      bx(g, cx, h, cz, w + 0.18, 0.16, d + 0.18, roofCol);
      bx(g, cx, h + 0.16, cz, w - 0.24, 0.12, d - 0.24, '#9a968e');
    }
    addCol(x0, z0, x1, z1, h + 0.2);
    mapRects.push([x0, z0, x1, z1, roofCol]);
  };

  const addQuincho = (x0, z0, x1, z1, h, roofCol, openSide = 'S') => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    flat.rect(x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.2, 0.074, '#cfc9bd');
    // Paredes cerradas en 3 lados (o 2) + columnas en lado abierto + parrillero
    if (openSide !== 'N') bx(g, cx, 0, z0 + 0.12, w, h, 0.24, '#dfd9cc');
    if (openSide !== 'S') bx(g, cx, 0, z1 - 0.12, w, h, 0.24, '#dfd9cc');
    if (openSide !== 'W') bx(g, x0 + 0.12, 0, cz, 0.24, h, d, '#dfd9cc');
    if (openSide !== 'E') bx(g, x1 - 0.12, 0, cz, 0.24, h, d, '#dfd9cc');
    // Columnas en frente abierto
    for (const [px, pz] of [[x0 + 0.16, z0 + 0.16], [x1 - 0.16, z0 + 0.16], [x0 + 0.16, z1 - 0.16], [x1 - 0.16, z1 - 0.16]]) {
      bx(g, px, 0, pz, 0.28, h, 0.28, '#d4cec2');
    }
    // Techo
    bx(g, cx, h, cz, w + 0.30, 0.16, d + 0.30, roofCol);
    // Parrillero de ladrillo con chimenea
    const bxP = openSide === 'W' ? x1 - 0.65 : x0 + 0.65;
    texBox(g, bxP, 0, cz, 0.85, 2.35, 1.55, brickTex);
    bx(g, bxP, 0.88, cz, 0.90, 0.10, 1.60, '#a6a098');
    texBox(g, bxP, 2.35, cz, 0.52, 1.45, 0.52, brickTex);
    addCol(x0, z0, x1, z1, h + 0.2);
    mapRects.push([x0, z0, x1, z1, roofCol]);
  };

  const addLounger = (x, z, ry = 0) => {
    const lg = group(x, z, ry);
    bx(lg, 0, 0.22, 0, 0.72, 0.08, 1.85, '#eceae2');
    boxIn(lg, 0, 0.44, -0.68, 0.70, 0.08, 0.62, '#eceae2', 0.58, 0);
    for (const sx of [-0.30, 0.30]) for (const sz of [-0.72, 0.72]) bx(lg, sx, 0, sz, 0.06, 0.24, 0.06, '#b8b4aa');
  };

  const medWall = (x0, z0, x1, z1, h = 2.05, col = '#ccc4b6', isBrick = false) => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (isBrick) texBox(g, cx, 0, cz, Math.max(w, 0.22), h, Math.max(d, 0.22), brickTex);
    else bx(g, cx, 0, cz, Math.max(w, 0.22), h, Math.max(d, 0.22), col);
    addCol(Math.min(x0, x1) - 0.11, Math.min(z0, z1) - 0.11, Math.max(x0, x1) + 0.11, Math.max(z0, z1) + 0.11, h);
  };

  // --- A) SECTOR NOROESTE (x = 29..57, z = -31..-5) ---
  // Cuadra / galpón largo de techo marrón rojizo bajando desde la panadería DB4 (x = 49.5..57.0, z = -30.5..-19.5)
  addShed(49.5, -30.5, 57.0, -19.5, 3.25, '#dcd6c8', '#7a463a', tileRoofTex);
  // Galpón/quincho largo de chapa gris oscura N-S (x = 53.0..56.8, z = -18.5..-6.2)
  addShed(53.0, -18.5, 56.8, -6.2, 2.85, '#d2cdc2', '#4c535a');
  // Gran pileta blanca NO con solárium amplio (x = 30.8..41.2, z = -15.4..-8.8)
  addPool(30.8, -15.4, 41.2, -8.8, '#238bb5', 0.95);
  addLounger(34.5, -16.2, Math.PI / 2);
  addLounger(37.2, -16.2, Math.PI / 2);
  // Patio / galería oeste junto a la pileta NO
  flat.rect(28.2, -16.5, 30.8, -7.2, 0.072, '#d6d0c4');
  // Techo/galería trasera de casa sobre Dr. Brunet (x = 30..42, z = -28..-22)
  addShed(31.5, -28.0, 41.8, -22.5, 2.95, '#e2dcd0', '#8d5b49', tileRoofTex);

  // --- B) SECTOR NORESTE (x = 57..78, z = -30..-6) ---
  // Gran parque verde detrás de DB6 con pileta rectangular orientada N-S (x = 60.4..64.2, z = -20.6..-12.6)
  addPool(60.4, -20.6, 64.2, -12.6, '#2ca3d4', 0.85);
  addLounger(58.8, -17.5, 0);
  addLounger(58.8, -14.8, 0);
  // Patio de baldosas entre la pileta NE y la medianera sur
  flat.rect(57.4, -11.8, 65.5, -6.0, 0.070, '#c7bfb2');
  // Quincho doble al este de la pileta: ala norte chapa oscura + ala sur losa blanca
  addQuincho(65.5, -18.2, 74.8, -14.4, 2.90, '#444a50', 'W');
  addShed(65.5, -14.4, 71.5, -6.8, 2.85, '#e6e2d8', '#d8d4ca');
  // Depósito/casita blanca detrás de DB7 (x = 71.2..74.8, z = -27.5..-18.6)
  addShed(71.2, -27.5, 74.8, -18.6, 2.80, '#eae6dc', '#dcd8ce');

  // --- C) FRANJA CENTRAL (x = 32..79, z = -6..+13) ---
  // Quinchito blanco oeste (x = 36.5..42.5, z = -3.2..+1.0)
  addShed(36.5, -3.2, 42.5, 1.0, 2.75, '#e8e4da', '#d6d2c8');
  // Quincho/galpón largo blanco central orientado E-O (x = 52.5..66.8, z = -3.2..+1.4)
  addQuincho(52.5, -3.2, 66.8, 1.4, 2.95, '#e5e2d9', 'S');
  flat.rect(66.8, -4.5, 74.0, 2.0, 0.070, '#cfc8bc'); // patio trasero ER4
  // Extensión/galpón trasero de ER5 techo blanco (x = 69.5..78.5, z = +7.4..+11.4)
  addShed(69.5, 7.4, 78.5, 11.4, 2.85, '#e4e0d6', '#d8d4ca');

  // --- D) SECTOR SUROESTE (x = 32..55, z = +14..+32) ---
  // Pileta rectangular SO con solárium gris (x = 38.0..44.2, z = +15.2..+19.4)
  addPool(38.0, 15.2, 44.2, 19.4, '#2795c2', 0.70);
  // Quincho/depósito blanco junto a pileta SO (x = 46.5..51.8, z = +17.5..+21.5)
  addShed(46.5, 17.5, 51.8, 21.5, 2.75, '#eae6dc', '#d8d4ca');
  // Fondos/galerías traseras de casas sobre La Rioja (LR6 y LR5)
  flat.rect(35.0, 20.5, 52.0, 32.0, 0.068, '#ccc5b8');
  addShed(35.2, 26.2, 40.6, 32.2, 2.95, '#e2dbd0', '#a95b45', tileRoofTex);
  addShed(40.8, 25.4, 46.2, 32.2, 2.85, '#dfd9cd', '#c2bdb3');
  addShed(47.2, 24.4, 52.2, 32.2, 2.90, '#e6e2d8', '#c8c3b9');

  // --- E) SECTOR SURESTE (x = 56..88, z = +14..+40) ---
  // Gran casa trasera detrás de LR4/LR3: cuerpo losa blanca + ala este tejas terracota (x = 56.5..70.6, z = +20.2..+32.2)
  addShed(56.5, 20.2, 67.2, 32.2, 3.25, '#ece8de', '#dbd7ce');
  addShed(67.2, 20.4, 70.8, 32.2, 3.15, '#e5ded2', '#b3664b', tileRoofTex);
  // Gran jardín verde detrás de ER6/ER7/LR1 con pileta paralela a La Rioja (x = 76.6..85.2, z = +36.8..+40.0)
  addPool(76.6, 36.8, 85.2, 40.0, '#2aa3d4', 0.55);
  // Quincho/galería angosta al este del jardín SE (x = 85.6..88.4, z = +32.0..+39.4)
  addQuincho(85.6, 32.0, 88.4, 39.4, 2.85, '#dcd7cd', 'W');

  // --- F) MEDIANERAS REALES DE LOTES INTERIORES ---
  medWall(31.0, -5.6, 78.0, -5.6, 2.05, '#cfc7b9');           // gran medianera central norte
  medWall(32.0, 13.5, 78.0, 13.5, 2.05, '#c2bab0');           // gran medianera central sur
  medWall(57.2, -30.0, 57.2, -5.6, 2.10, '#c8c0b2');          // divisoria parque NE / panadería
  medWall(71.5, -28.0, 71.5, -5.6, 2.05, '#b67d66', true);    // medianera ladrillo este NE
  medWall(51.5, -5.6, 51.5, 13.5, 2.05, '#c7bfb2');           // divisoria pulmón central
  medWall(67.2, -5.6, 67.2, 13.5, 2.05, '#b67d66', true);     // divisoria central este
  medWall(54.4, 13.5, 54.4, 32.2, 2.05, '#c8c0b2');           // divisoria LR5/LR4
  medWall(71.4, 13.5, 71.4, 32.5, 2.10, '#b67d66', true);     // divisoria LR3/LR2 hacia jardín SE

  // --- G) ARBOLEDA INTERIOR FRONDOSA SEGÚN SATÉLITE ---
  for (const [tx, tz, ts, tc] of [
    // Sector norte
    [45.5, -20.5, 1.35, ['#345e24', '#44702f']],
    [48.0, -11.5, 1.45, ['#2d5320', '#3d662b']],
    [60.0, -26.5, 1.25, ['#3d6a2b', '#4d7a36']],
    [75.5, -22.0, 1.20, ['#366026', '#457131']],
    // Gran masa arbolada central (muy visible en satélite en z = +4..+16)
    [47.0, 4.5, 1.35, ['#315824', '#406b2e']],
    [52.5, 6.0, 1.55, ['#2b501f', '#3a6229']],
    [56.0, 11.5, 1.50, ['#345c25', '#447030']],
    [61.5, 9.5, 1.45, ['#2e5421', '#3e682c']],
    [64.5, 14.0, 1.40, ['#386227', '#487533']],
    [54.0, 18.0, 1.35, ['#315924', '#426d2f']],
    // Arboleda jardín sureste (detrás de ER7)
    [77.5, 23.5, 1.35, ['#376228', '#487533']],
    [81.5, 26.5, 1.45, ['#2e5421', '#3e682c']],
    [79.0, 30.0, 1.30, ['#3b662a', '#4c7935']],
  ]) addTree(tx, tz, ts, false, tc);
}
