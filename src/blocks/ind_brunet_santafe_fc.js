// Manzana (2, 6): Bv. Independencia / Dr. Brunet / Santa Fe / Bv. Ferrocarril NE
// Frente este sobre Santa Fe oeste (x = -203.0, mirando +X, desde Dr. Brunet z = -39.5 hasta Bv. Ferrocarril NE z = +27.5)
export function buildIndBrunetSantaFeFc(ctx) {
  const {
    THREE, lam, group, bx, poleIn, extrudePoly, fillPoly,
    flat, addCol, signIn, plazaRects, mapRects,
  } = ctx;

  const X_SFW = -203.0; // línea municipal lado oeste de Santa Fe (cordón en x = -199.5)

  // Excluir relleno automático en toda la mitad sur y frente este de Manzana (2, 6) (junto a ESC_BRUNET y BRUNET_IND cierra el 100% de la manzana)
  plazaRects.push([-220.0, -40.0, -202.5, 36.0]);
  plazaRects.push([-282.5, -16.5, -202.5, 36.0]);

  // Texturas procedurales locales
  const makePlasterTex = () => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#aba69e'; c.fillRect(0, 0, 512, 256);
    let sd = 617;
    const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 240; i++) {
      const x = rn() * 512, y = rn() * 256, rx = 8 + rn() * 34, ry = 8 + rn() * 38;
      const v = 64 + ((rn() * 52) | 0);
      c.fillStyle = `rgba(${v},${v - 2},${v - 6},${(0.08 + rn() * 0.16).toFixed(3)})`;
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const makeBrickTex = () => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#bfb7aa'; c.fillRect(0, 0, 256, 256);
    const cols = ['#a8523c', '#b45c44', '#984632', '#ad563e'];
    for (let r = 0; r < 16; r++) {
      const off = (r % 2) * 16;
      for (let x = -32; x < 288; x += 32) {
        c.fillStyle = cols[(r * 7 + ((x / 32) | 0) * 11 + 53) % cols.length];
        c.fillRect(x + off + 1, r * 16 + 1, 30, 14);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const makeStoneTex = () => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#9e9588'; c.fillRect(0, 0, 256, 256);
    const cols = ['#c2b29c', '#a89680', '#b8a48c', '#948676', '#cabca8'];
    let sd = 823;
    const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 150; i++) {
      const cx = rn() * 256, cy = rn() * 256, rx = 10 + rn() * 22, ry = 8 + rn() * 16;
      c.fillStyle = cols[(rn() * cols.length) | 0];
      c.beginPath();
      const n = 5 + ((rn() * 3) | 0);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + rn() * 0.28;
        const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
        if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#746c62'; c.lineWidth = 2; c.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const makeShutterTex = () => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#ecece8'; c.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 6) {
      c.fillStyle = '#f6f6f2'; c.fillRect(0, y, 128, 2);
      c.fillStyle = '#d2d2cc'; c.fillRect(0, y + 3, 128, 2);
      c.fillStyle = '#b8b8b2'; c.fillRect(0, y + 5, 128, 1);
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const plasterTex = makePlasterTex();
  const plasterMat = (rx = 2, ry = 1) => { const t = plasterTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return lam({ map: t }); };
  const brickTex = makeBrickTex();
  const brickMat = (rx = 2, ry = 1) => { const t = brickTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return lam({ map: t }); };
  const stoneTex = makeStoneTex();
  const stoneMat = (rx = 2, ry = 1) => { const t = stoneTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return lam({ map: t }); };
  const shutterMat = lam({ map: makeShutterTex() });

  const addAc = (g, cx, cy, cz) => {
    bx(g, cx, cy, cz + 0.14, 0.72, 0.48, 0.28, '#e2e2dc');
    bx(g, cx - 0.12, cy + 0.06, cz + 0.30, 0.34, 0.34, 0.03, '#363a3e');
  };

  // ---- Vereda continua sobre Santa Fe oeste (x = -203.0 .. -199.5, z = -39.5 .. +36.2) ----
  flat.rect(X_SFW, -39.5, -199.5, 36.2, .204, '#cbc5b8');
  // Franjas de pasto junto al cordón (x = -200.9 .. -199.58), dejando libres entradas vehiculares
  flat.rect(-200.9, -39.0, -199.58, -27.2, .212, '#6b9440');   // frente a SW1
  flat.rect(-200.9, -24.8, -199.58, -24.1, .212, '#6b9440');   // pastito entre los 2 garajes SW2
  flat.rect(-200.9, -15.8, -199.58, -9.5, .212, '#6b9440');    // frente a SW3 vivienda
  flat.rect(-200.9, -5.8, -199.58, 10.2, .212, '#6b9440');     // frente a SW4 izquierda y SW5
  flat.rect(-200.9, 13.8, -199.58, 18.7, .212, '#6b9440');     // frente a SW6 izquierda

  // ---- SW1 (z = -27.5 .. -39.5, ancho 12.0 m): casa esquina NE crema con esquina redondeada, zócalo terracota y persianas madera ----
  {
    const zS = -27.5, zN = -39.5, W = zS - zN, D = 12.0, H = 4.30;
    const CRM = '#e4e0d4', TER = '#9a5c4c', WOOD = '#6a381e';
    const g = group(X_SFW, zS, Math.PI / 2);

    // Volumen principal hasta lx = W - 1.4 + cilindro redondeado en la esquina NE
    bx(g, (W - 1.4) / 2, 0, -D / 2, W - 1.4, H, D, CRM);
    bx(g, W - 0.7, 0, -D / 2 - 0.7, 1.4, H, D - 1.4, CRM);
    const cylBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, H, 16, 1, false, 0, Math.PI / 2), lam({ color: CRM }));
    cylBase.position.set(W - 1.4, H / 2, -1.4); g.add(cylBase);
    // Zócalo terracota continuo (recto + curvo en esquina)
    bx(g, (W - 1.4) / 2, 0, 0.04, W - 1.4, 0.92, 0.08, TER);
    const cylZoc = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, 0.92, 16, 1, false, 0, Math.PI / 2), lam({ color: TER }));
    cylZoc.position.set(W - 1.4, 0.46, -1.4); g.add(cylZoc);
    // Parapeto alto envejecido + cornisa saliente
    const par1 = new THREE.Mesh(new THREE.BoxGeometry(W - 1.4, 1.15, 0.06), plasterMat(3.0, 0.8));
    par1.position.set((W - 1.4) / 2, 3.15 + 0.575, 0.02); g.add(par1);
    bx(g, (W - 1.4) / 2, 3.05, 0.12, W - 1.3, 0.14, 0.26, '#9e9a90');
    // 3 ventanas con marco crema y persianas de madera marrón + AC de ventana izq
    for (const wx of [2.9, 6.8, 9.2]) {
      bx(g, wx, 0.96, 0.045, 1.66, 1.45, 0.06, '#d4cec2');
      bx(g, wx, 1.00, 0.085, 1.50, 1.36, 0.04, WOOD);
      for (let k = 0; k < 8; k++) bx(g, wx, 1.08 + k * 0.16, 0.115, 1.46, 0.02, 0.015, '#4e2814');
    }
    bx(g, 1.35, 1.95, 0.08, 0.62, 0.42, 0.22, '#9a9e9e');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, CRM]);
  }

  // ---- SW2 (z = -21.5 .. -27.5, ancho 6.0 m): 2 garajes bajos envejecidos (portón rojo-terracota + persiana blanca) ----
  {
    const zS = -21.5, zN = -27.5, W = zS - zN, D = 11.5;
    const g = group(X_SFW, zS, Math.PI / 2);

    bx(g, 1.50, 0, -D / 2 - 0.04, 3.00, 3.15, D - 0.04, '#9e9a92');
    const w2a = new THREE.Mesh(new THREE.BoxGeometry(3.00, 3.15, 0.06), plasterMat(1.4, 1.2));
    w2a.position.set(1.50, 3.15 / 2, 0.00); g.add(w2a);
    bx(g, 1.50, 0.06, 0.045, 2.26, 2.15, 0.06, '#5a3228');
    bx(g, 1.50, 0.08, 0.085, 2.14, 2.08, 0.04, '#8c3828');
    for (const sx of [-0.48, 0.48]) bx(g, 1.50 + sx, 0.10, 0.115, 0.16, 2.02, 0.02, '#2d4a36');

    bx(g, 4.50, 0, -D / 2 - 0.04, 3.00, 3.55, D - 0.04, '#9a968e');
    const w2b = new THREE.Mesh(new THREE.BoxGeometry(3.00, 3.55, 0.06), plasterMat(1.4, 1.4));
    w2b.position.set(4.50, 3.55 / 2, 0.00); g.add(w2b);
    bx(g, 4.50, 0.06, 0.045, 2.26, 2.28, 0.06, '#7a7e80');
    const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 2.20), shutterMat);
    sh2.position.set(4.50, 1.18, 0.095); g.add(sh2);

    poleIn(g, [5.85, 0.20, 0.45], [5.85, 6.20, 0.45], 0.085, '#7a7268');
    poleIn(g, [5.95, 0.20, 2.55], [5.95, 0.92, 2.55], 0.026, '#383c3e');
    bx(g, 5.95, 0.62, 2.55, 0.85, 0.52, 0.46, '#484c4a');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, '#9c9890']);
  }

  // ---- SW3 (z = -9.5 .. -21.5, ancho 12.0 m): casa/taller gris oscuro envejecido con 2 portones + arbusto verde ----
  {
    const zS = -9.5, zN = -21.5, W = zS - zN, D = 12.0, H = 3.60;
    const g = group(X_SFW, zS, Math.PI / 2);

    bx(g, W / 2, 0, -D / 2 - 0.04, W, H, D - 0.04, '#8c8880');
    const w3 = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.06), plasterMat(3.8, 1.2));
    w3.position.set(W / 2, H / 2, 0.00); g.add(w3);
    addAc(g, 1.45, 2.62, 0.05);
    for (const wx of [1.45, 5.10]) {
      bx(g, wx, 1.05, 0.045, 1.48, 1.22, 0.06, '#7a7e80');
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.14), shutterMat);
      sh.position.set(wx, 1.66, 0.095); g.add(sh);
    }
    bx(g, 3.40, 0.12, 0.045, 0.88, 2.15, 0.06, '#6a6e70');
    bx(g, 3.40, 0.14, 0.085, 0.76, 2.08, 0.04, '#dcdcd6');
    bx(g, 7.90, 0.06, 0.045, 2.42, 2.25, 0.06, '#4e3426');
    bx(g, 7.90, 0.08, 0.085, 2.28, 2.18, 0.04, '#7a442e');
    bx(g, 7.90, 0.08, 0.115, 0.68, 2.16, 0.02, '#a49a90');
    bx(g, 10.55, 0.06, 0.045, 2.15, 2.25, 0.06, '#7a7e80');
    bx(g, 10.55, 0.08, 0.085, 2.02, 2.18, 0.04, '#d8dad4');
    for (const sx of [-0.58, 0, 0.58]) bx(g, 10.55 + sx, 1.25, 0.115, 0.44, 0.85, 0.02, '#5a6668');
    const bush = new THREE.Mesh(new THREE.SphereGeometry(1.10, 10, 8), lam({ color: '#3a6828' }));
    bush.scale.set(1.25, 0.85, 0.85); bush.position.set(3.0, 0.88, 1.95); g.add(bush);
    poleIn(g, [0.22, 0.20, 0.45], [0.22, 6.20, 0.45], 0.085, '#7a7268');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, '#8c8880']);
  }

  // ---- SW4 (z = +0.3 .. -9.5, ancho 9.8 m): casa moderna beige ESCALONADA EN 3D REAL (jardín delantero, cuerpo saliente, porche elevado con puerta lateral, cochera profunda) ----
  {
    const zS = 0.3, zN = -9.5, W = zS - zN, D = 12.2, H = 3.55, HC = 3.35;
    const BGE = '#cec3b4', TPE = '#7d6858', WOOD = '#68361a';
    const g = group(X_SFW, zS, Math.PI / 2);

    bx(g, 0.28, 0, -0.18, 0.56, 2.08, 0.36, TPE);
    bx(g, 0.28, 1.30, 0.02, 0.22, 0.30, 0.04, '#24282c');
    bx(g, 0.14, 0, -1.05, 0.26, 2.08, 1.75, '#b8b0a2');
    bx(g, 2.25, 0, -0.14, 3.60, 0.34, 0.24, TPE);
    bx(g, 5.00, 0.04, -1.68, 9.60, 0.18, 3.40, '#c4bdb0');

    bx(g, 2.30, 0, -6.92, 3.60, H, 10.55, BGE);
    const sw4Side = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, 10.50), plasterMat(3.0, 1.2));
    sw4Side.position.set(0.48, H / 2, -6.92); g.add(sw4Side);
    bx(g, 3.62, H - 0.34, -1.56, 6.26, 0.34, 0.26, TPE);
    bx(g, 2.30, 0.92, -1.61, 2.15, 1.56, 0.06, '#3a3430');
    bx(g, 2.30, 0.98, -1.57, 2.02, 1.44, 0.03, '#dad8d0');
    for (let k = -4; k <= 4; k++) bx(g, 2.30 + k * 0.22, 0.94, -1.53, 0.022, 1.52, 0.02, '#242628');
    for (const sy of [1.32, 1.72, 2.12]) bx(g, 2.30, sy, -1.53, 2.06, 0.022, 0.02, '#242628');
    bx(g, 2.30, 0.22, -1.25, 1.20, 0.24, 0.30, '#a8a296');

    bx(g, 5.42, 0.04, -2.38, 2.66, 0.32, 2.38, '#b8b2a6');
    bx(g, 5.42, 0.22, -1.19, 2.68, 0.14, 0.06, '#88847c');
    bx(g, 5.42, 3.16, -2.60, 2.66, 0.39, 1.98, BGE);
    bx(g, 5.42, 0, -7.88, 2.66, H, 8.65, BGE);
    bx(g, 4.12, 0.36, -2.60, 0.06, 2.15, 0.96, '#482614');
    bx(g, 4.15, 0.40, -2.60, 0.04, 2.08, 0.84, WOOD);
    bx(g, 5.50, 1.02, -3.51, 1.48, 1.48, 0.06, '#3a3430');
    bx(g, 5.50, 1.08, -3.47, 1.36, 1.36, 0.03, '#dad8d0');
    for (let k = -3; k <= 3; k++) bx(g, 5.50 + k * 0.20, 1.04, -3.43, 0.022, 1.44, 0.02, '#242628');
    for (const sy of [1.44, 1.84, 2.24]) bx(g, 5.50, sy, -3.43, 1.38, 0.022, 0.02, '#242628');
    bx(g, 5.12, 0.36, -2.28, 0.48, 0.42, 0.44, '#1e2022');
    bx(g, 5.12, 0.78, -2.48, 0.48, 0.46, 0.06, '#1e2022');

    bx(g, 8.28, 0, -7.75, 3.04, HC, 8.95, BGE);
    bx(g, 8.28, HC - 0.34, -2.55, 3.08, 0.34, 1.45, BGE);
    bx(g, 8.28, HC - 0.34, -1.86, 3.08, 0.34, 0.22, TPE);
    bx(g, 8.28, 0.20, -3.22, 2.70, 2.38, 0.08, '#4a2814');
    bx(g, 8.28, 0.22, -3.18, 2.58, 2.30, 0.04, WOOD);
    for (const sx of [-0.88, -0.30, 0.30, 0.88]) bx(g, 8.28 + sx, 0.56, -3.14, 0.38, 1.72, 0.02, '#3a464e');
    bx(g, 8.30, HC, -7.20, 2.80, 1.10, 3.80, '#dcdcd6');
    bx(g, 8.90, HC + 1.10, -7.80, 1.30, 0.85, 1.30, '#e6e6e0');
    poleIn(g, [0.55, 0.20, 2.35], [0.55, 0.92, 2.35], 0.026, '#383c3e');
    bx(g, 0.55, 0.62, 2.35, 0.85, 0.52, 0.46, '#484c4a');

    addCol(X_SFW - D, zS - 4.10, X_SFW - 1.65, zS - 0.50);
    addCol(X_SFW - D, zN, X_SFW - 3.25, zS - 4.10);
    mapRects.push([X_SFW - D, zN, X_SFW - 1.65, zS, BGE]);
  }

  // ---- SW5 (z = +10.3 .. +0.3, ancho 10.0 m): casa vieja ladrillo/revoque "ACCORONI VENDE" + tapial con puertita oxidada ----
  {
    const zS = 10.3, zN = 0.3, W = zS - zN, D = 11.5, H = 3.70;
    const g = group(X_SFW, zS, Math.PI / 2);

    bx(g, 3.70, 0, -D / 2 - 0.04, 7.40, H, D - 0.04, '#a8a298');
    const bBot = new THREE.Mesh(new THREE.BoxGeometry(7.40, 1.15, 0.06), plasterMat(2.4, 0.7));
    bBot.position.set(3.70, 0.575, 0.00); g.add(bBot);
    const bMid = new THREE.Mesh(new THREE.BoxGeometry(7.40, 1.35, 0.06), brickMat(3.0, 0.9));
    bMid.position.set(3.70, 1.15 + 0.675, 0.00); g.add(bMid);
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(7.40, H - 2.50, 0.06), plasterMat(2.4, 0.8));
    bTop.position.set(3.70, 2.50 + (H - 2.50) / 2, 0.00); g.add(bTop);
    for (const wx of [1.70, 5.75]) {
      bx(g, wx, 1.18, 0.045, 1.32, 1.18, 0.06, '#5a3622');
      bx(g, wx, 1.22, 0.085, 1.20, 1.10, 0.04, '#7a4a2c');
    }
    bx(g, 3.75, 0.14, 0.045, 0.94, 2.15, 0.06, '#7a7874');
    bx(g, 3.75, 0.16, 0.085, 0.82, 2.08, 0.04, '#c4c0b8');
    signIn(g, 4.78, 1.65, 0.12, 1.00, 0.70, 'ACCORONI\nVENDE', '#f2f0ea', '#b81d1d', 0);

    bx(g, 8.70, 0, -0.15, 2.60, 2.35, 0.24, '#b8b0a2');
    bx(g, 7.85, 0.08, 0.02, 0.84, 2.12, 0.06, '#845238');
    poleIn(g, [6.45, 0.20, 2.85], [6.45, 7.20, 2.85], 0.085, '#c84b31');

    addCol(X_SFW - D, zS - 7.4, X_SFW, zS);
    addCol(X_SFW - 0.5, zN, X_SFW, zS - 7.4);
    mapRects.push([X_SFW - D, zS - 7.4, X_SFW, zS, '#a89686']);
  }

  // ---- SW6 (z = +18.7 .. +10.3, ancho 8.4 m): chalet de piedra laja + siding crema + techo tejas coloniales + cochera abierta ----
  {
    const zS = 18.7, zN = 10.3, W = zS - zN, D = 11.8, H = 3.25;
    const CRM = '#e4e0d4', TILE = '#c25c3c';
    const g = group(X_SFW, zS, Math.PI / 2);

    bx(g, 2.20, 0, -D / 2 - 0.04, 4.40, H, D - 0.04, CRM);
    bx(g, 6.40, 0, -D / 2 - 1.1, 4.00, H, D - 2.2, CRM);
    const stL = new THREE.Mesh(new THREE.BoxGeometry(1.10, H, 0.06), stoneMat(0.9, 1.8));
    stL.position.set(0.55, H / 2, 0.00); g.add(stL);
    const stB = new THREE.Mesh(new THREE.BoxGeometry(3.30, 1.15, 0.06), stoneMat(1.9, 0.8));
    stB.position.set(2.75, 0.575, 0.00); g.add(stB);
    for (let k = 0; k < 5; k++) bx(g, 2.75, 1.35 + k * 0.34, 0.03, 3.30, 0.025, 0.02, '#c6c2b6');
    bx(g, 2.55, 1.22, 0.045, 2.05, 1.32, 0.06, '#9a9c98');
    const sh6 = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.24), shutterMat);
    sh6.position.set(2.55, 1.88, 0.095); g.add(sh6);

    bx(g, 6.40, 0.04, -1.10, 4.00, 0.18, 2.20, '#cbc5b8');
    bx(g, 6.40, 2.68, -1.10, 4.04, 0.56, 2.24, CRM);
    bx(g, 8.20, 1.05, -0.18, 0.40, 1.70, 0.36, CRM);
    const stP = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.05, 0.40), stoneMat(0.5, 0.8));
    stP.position.set(8.20, 0.525, -0.18); g.add(stP);
    bx(g, 5.20, 0.22, -2.16, 0.90, 2.12, 0.06, '#ecece6');
    bx(g, 6.85, 1.05, -2.16, 1.58, 1.30, 0.06, '#485258');

    const addGable = (cx, span, peakH, z0, depth) => {
      const sh = new THREE.Shape();
      sh.moveTo(-span / 2, 0); sh.lineTo(0, peakH); sh.lineTo(span / 2, 0); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
      geo.translate(0, 0, -depth);
      const m = new THREE.Mesh(geo, lam({ color: CRM }));
      m.position.set(cx, H, z0); g.add(m);
      const slopeLen = Math.hypot(span / 2 + 0.35, peakH + 0.12), ang = Math.atan2(peakH, span / 2);
      for (const s of [-1, 1]) {
        const rf = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, depth + 0.45), lam({ color: TILE }));
        rf.position.set(cx + s * (span / 4 + 0.06), H + peakH / 2 + 0.04, z0 - depth / 2 + 0.12);
        rf.rotation.z = -s * ang; g.add(rf);
      }
    };
    addGable(W / 2, W + 0.2, 1.15, 0.06, 9.5);
    addGable(2.25, 4.7, 0.76, 0.16, 2.4);

    const bush6 = new THREE.Mesh(new THREE.SphereGeometry(0.92, 10, 8), lam({ color: '#3b6a28' }));
    bush6.position.set(6.2, 0.85, 2.15); g.add(bush6);
    poleIn(g, [1.1, 0.20, 2.45], [1.1, 0.92, 2.45], 0.026, '#383c3e');
    bx(g, 1.1, 0.62, 2.45, 0.82, 0.52, 0.46, '#484c4a');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, CRM]);
  }

  // ---- SW7 + DIAGONAL BV. FERROCARRIL NE COMPLETA (desde Santa Fe x = -203.2 hasta esquina SO BAR en Bv. Independencia x = -282.0) ----
  {
    // Ecuación exacta del cordón norte de Bv. Ferrocarril NE ([-188.1, 45.4] -> [-224.3, 33.1] -> [-282.8, 13.3], pendiente +0.3398)
    const SLOPE = 0.3398;
    const curbZ = (x) => 36.75 + (x - (-199.5)) * SLOPE;    // cordón norte real de Bv. Ferrocarril NE (en -282 -> +8.72)
    const walkZ = (x) => curbZ(x) - 8.20;                   // borde sur de la vereda interior en esquina SE
    // Línea de fachada a lo largo de Bv. FC: en Santa Fe (-203.4) queda en +24.0 (~11.4 m de retiro);
    // hacia el BAR (-273.0) se acerca suavemente a +3.2 (~5.5 m de retiro, tal como en Street View!)
    const faceZ = (x) => 24.0 + (x - (-203.4)) * 0.2988;

    // 1) Gran franja verde + vereda interior + playón a lo largo de toda la diagonal (-199.5 .. -285.5)
    const xE = -199.5, xMid = -226.0, xPlayonW = -239.0, xInd = -285.5;
    // Base completa de vereda/hormigón desde Santa Fe hasta Bv. Independencia
    fillPoly([[xE, 18.7], [xE, curbZ(xE)], [xInd, curbZ(xInd)], [xInd, -21.0], [-282.0, -21.0], [-282.0, 5.5], [-203.5, faceZ(-203.5) - 0.5]], .204, '#cbc5b8');
    // Gran paño de pasto verde en la esquina SE (entre cordón y vereda interior, x = -199.5 .. -226.0)
    fillPoly([[xE - 0.15, walkZ(xE) + 0.2], [xE - 0.15, curbZ(xE) - 0.12], [xMid, curbZ(xMid) - 0.12], [xMid, walkZ(xMid) + 0.2]], .212, '#6b9440');
    // Franja verde delgada pegada al edificio blanco FC1
    fillPoly([[-204.0, faceZ(-204.0)], [-204.0, faceZ(-204.0) + 1.15], [-222.5, faceZ(-222.5) + 1.15], [-222.5, faceZ(-222.5)]], .212, '#6b9440');
    // Gran pasto verde continuo desde el oeste del playón (FC2) hasta la esquina del BAR y Bv. Independencia
    fillPoly([[xPlayonW, faceZ(xPlayonW) + 2.8], [xPlayonW, curbZ(xPlayonW) - 0.12], [xInd + 0.2, curbZ(xInd) - 0.12], [xInd + 0.2, -21.0], [-282.2, -21.0], [-282.2, 5.8], [-273.0, faceZ(-273.0) + 2.2]], .212, '#6b9440');
    // Entrada vehicular de tierra/hormigón hacia el galpón blanco FC3
    fillPoly([[-241.5, faceZ(-241.5) - 1.5], [-241.5, curbZ(-241.5) - 0.1], [-245.5, curbZ(-245.5) - 0.1], [-245.5, faceZ(-245.5) - 1.5]], .216, '#b8ae9c');
    // Vereda de ladrillo/baldosa frente a la casa blanca FC5
    fillPoly([[-264.8, faceZ(-264.8)], [-264.8, faceZ(-264.8) + 2.4], [-273.0, faceZ(-273.0) + 2.4], [-273.0, faceZ(-273.0)]], .216, '#bfb6aa');
    // Vereda + 2 huellas de acceso al portón de madera sobre Bv. Independencia (-285.5 .. -282.0, z = -21.0 .. -8.5)
    flat.rect(-283.4, -21.0, -282.0, -8.5, .216, '#cbc5b8');
    flat.rect(-285.4, -16.8, -283.3, -16.1, .216, '#cbc5b8');
    flat.rect(-285.4, -15.2, -283.3, -14.5, .216, '#cbc5b8');

    // 2) Edificio largo blanco con raya horizontal azul (FC1) + SU EXTENSIÓN ESTE (garaje oxidado SW7 integrado sin clipping!),
    //    TODO PARALELO a Bv. Ferrocarril NE desde (-230.8) hasta (-203.4) -> largo 29.0 m
    {
      const ax = -230.8, az = faceZ(ax), bx2 = -203.4, bz2 = faceZ(bx2);
      const dx = bx2 - ax, dz = bz2 - az, LEN = Math.hypot(dx, dz); // ~29.0 m
      const ry = -Math.atan2(dz, dx); // local +X va hacia Santa Fe (SE), local +Z apunta a Bv. Ferrocarril NE (SO)
      const H = 2.95, D = 4.6;
      const WHT = '#dfddd6', BLU = '#3a5b8c';
      const g = group(ax, az, ry);

      // Tramo oeste (lx = 0 .. 3.8): garaje viejo con portón metálico gris retranqueado
      bx(g, 1.90, 0, -D / 2 - 0.3, 3.80, H - 0.15, D - 0.3, '#a4a098');
      bx(g, 1.90, 0.06, -0.26, 2.85, 2.25, 0.08, '#7e8488');
      bx(g, 1.90, 2.34, -0.24, 2.85, 0.28, 0.08, '#4a3e38');

      // Tramo centro-oeste (lx = 3.8 .. 10.6): pared blanca + raya azul + lona gris + puerta madera
      bx(g, 7.20, 0, -D / 2, 6.80, H, D, WHT);
      bx(g, 7.20, 1.38, 0.03, 6.80, 0.14, 0.04, BLU);
      bx(g, 7.20, H - 0.42, 0.04, 6.84, 0.42, 0.08, '#9e988e');
      bx(g, 9.65, 0.08, 0.04, 0.92, 2.08, 0.06, '#c4b8a4');
      bx(g, 7.10, 0.10, 0.35, 1.45, 1.35, 0.65, '#8c9094');

      // Separador angosto de ladrillo oscuro (lx = 10.6 .. 11.7)
      bx(g, 11.15, 0, -D / 2 - 0.2, 1.10, H - 0.1, D - 0.2, '#6e4e44');

      // Tramo centro-este (lx = 11.7 .. LEN - 3.2): edificio largo blanco con raya azul continua, puerta y 3 ventanas
      const L2 = LEN - 14.9;
      bx(g, 11.7 + L2 / 2, 0, -D / 2, L2, H, D, WHT);
      bx(g, 11.7 + L2 / 2, 1.38, 0.03, L2, 0.14, 0.04, BLU);
      bx(g, 11.7 + L2 / 2, H - 0.36, 0.04, L2 + 0.04, 0.36, 0.08, '#9e9a92');
      bx(g, 14.8, 0.08, 0.045, 0.96, 2.15, 0.06, '#a4a49e');
      bx(g, 14.8, 0.12, 0.085, 0.84, 2.06, 0.04, '#e6e6e0');
      bx(g, 19.6, 1.15, 0.045, 1.56, 1.12, 0.06, '#3e4448');
      for (let k = -3; k <= 3; k++) bx(g, 19.6 + k * 0.22, 1.15, 0.085, 0.022, 1.12, 0.02, '#c8ccc8');
      bx(g, 22.0, 1.18, 0.045, 1.25, 1.05, 0.06, '#d4d2cc');
      bx(g, 24.0, 1.18, 0.045, 1.15, 1.05, 0.06, '#2c3236');
      bx(g, 23.0, 0.35, 0.38, 4.6, 0.12, 0.35, '#8c6848');

      // Extensión este integrada (lx = LEN - 3.2 .. LEN): garaje gris desgastado con portón oxidado mirando a Santa Fe (+X local)!
      const gx0 = LEN - 3.2, Hg = 3.45;
      bx(g, gx0 + 1.6, 0, -D / 2, 3.2, Hg, D, '#9c9890');
      const wEast = new THREE.Mesh(new THREE.BoxGeometry(0.06, Hg, D), plasterMat(1.6, 1.4));
      wEast.position.set(LEN + 0.01, Hg / 2, -D / 2); g.add(wEast);
      // Portón blanco muy oxidado + 4 vidrios oscuros arriba en la cara este (lx = LEN, mirando Santa Fe)
      bx(g, LEN + 0.04, 0.06, -D / 2, 0.06, 2.35, 3.20, '#584438');
      bx(g, LEN + 0.08, 0.08, -D / 2, 0.04, 1.80, 3.06, '#b8bec2');
      bx(g, LEN + 0.11, 0.95, -D / 2 - 0.65, 0.02, 0.72, 1.05, '#7c3f2a');
      bx(g, LEN + 0.11, 0.24, -D / 2 + 0.35, 0.02, 0.35, 1.85, '#7c3f2a');
      for (const sz of [-1.12, -0.38, 0.38, 1.12]) bx(g, LEN + 0.10, 1.92, -D / 2 + sz, 0.02, 0.42, 0.62, '#24282c');

      ctx.addColOBB((ax + bx2) / 2 + 0.75, (az + bz2) / 2 - 2.15, LEN / 2, D / 2, ry);
      mapRects.push([ax, bz2 - 4.5, bx2, az, WHT]);
    }

    // Textura de chapa acanalada vertical blanca (galpón FC3) + hiedra densa (tapial FC4)
    const makeCorrugatedTex = () => {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
      const c = cv.getContext('2d');
      c.fillStyle = '#e6e8ea'; c.fillRect(0, 0, 128, 128);
      for (let x = 0; x < 128; x += 8) {
        c.fillStyle = '#f2f4f6'; c.fillRect(x, 0, 3, 128);
        c.fillStyle = '#cfd4d8'; c.fillRect(x + 4, 0, 3, 128);
        c.fillStyle = '#b6bcc2'; c.fillRect(x + 7, 0, 1, 128);
      }
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const makeIvyTex = () => {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
      const c = cv.getContext('2d');
      c.fillStyle = '#22361a'; c.fillRect(0, 0, 128, 128);
      const cols = ['#2c4820', '#385c28', '#466e32', '#1e3216'];
      let sd = 419; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < 320; i++) {
        c.fillStyle = cols[(rn() * cols.length) | 0];
        c.beginPath(); c.ellipse(rn() * 128, rn() * 128, 3 + rn() * 5, 2 + rn() * 4, rn() * Math.PI, 0, Math.PI * 2); c.fill();
      }
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const corrTex = makeCorrugatedTex();
    const corrMat = (rx = 3, ry = 1) => { const t = corrTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return lam({ map: t }); };
    const ivyTex = makeIvyTex();
    const ivyMat = (rx = 2, ry = 1) => { const t = ivyTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return lam({ map: t }); };

    // 3) Local blanco comercial FC2 con ALA LATERAL LARGA hacia el fondo + chulengo + vidriera detallada (fc26c_7, fc26c_8)
    {
      const ax = -238.5, az = faceZ(ax), bx2 = -232.0, bz2 = faceZ(bx2);
      const dx = bx2 - ax, dz = bz2 - az, LEN = Math.hypot(dx, dz);
      const ry = -Math.atan2(dz, dx);
      const H = 3.95, D = 5.2;
      const g = group(ax, az, ry);

      // Cuerpo frontal comercial (H = 3.95 m, prolijo blanco) + ala trasera baja más larga hacia el fondo (D = 12 m, H = 3.05 m)
      bx(g, LEN / 2, 0, -D / 2, LEN, H, D, '#ecece6');
      bx(g, LEN / 2 + 0.6, 0, -D - 4.8, LEN - 1.2, 3.05, 9.6, '#e6e6e0');
      bx(g, LEN / 2 + 0.6, 3.05, -D - 4.8, LEN - 1.0, 0.12, 9.8, '#8a8e92'); // alero fino chapa
      // 2 ventanas enrejadas en la pared lateral oeste del ala trasera (mirando al pasaje del galpón FC3, fc26c_7)
      for (const wz of [-7.2, -10.4]) {
        bx(g, 1.18, 1.15, wz, 0.06, 1.18, 1.56, '#485056');
        for (let k = -3; k <= 3; k++) bx(g, 1.14, 1.15, wz + k * 0.22, 0.02, 1.18, 0.02, '#2a2e32');
      }
      // Plataforma elevada de hormigón delante del local con cordoncito perimetral
      bx(g, LEN / 2, 0.04, 1.55, LEN + 0.3, 0.20, 3.10, '#c6c0b4');
      bx(g, LEN / 2, 0.22, 3.08, LEN + 0.35, 0.08, 0.14, '#9a9488');
      // Vidriera comercial de 3 paños de aluminio blanco + puerta central + afiches + interior visible
      bx(g, LEN / 2, 0.24, -0.20, 3.40, 2.48, 0.45, '#2c3236');       // interior oscuro profundo
      bx(g, LEN / 2, 0.26, -0.35, 3.20, 2.38, 0.08, '#d4cec2');       // pared interior clara
      for (const sx of [-1.65, -0.55, 0.55, 1.65]) bx(g, LEN / 2 + sx, 0.24, 0.02, 0.06, 2.48, 0.08, '#e8eae8');
      bx(g, LEN / 2, 2.68, 0.02, 3.36, 0.06, 0.08, '#e8eae8');
      bx(g, LEN / 2 - 1.10, 1.05, 0.05, 0.78, 1.15, 0.02, '#d67c78'); // afiche rojo/rosa izq
      bx(g, LEN / 2, 1.35, 0.05, 0.72, 0.65, 0.02, '#e8e6e0');        // cartel puerta
      bx(g, LEN / 2, 2.86, 0.16, 0.22, 0.18, 0.22, '#f6f2d4');        // aplique luminoso
      // Chulengo/parrillero metálico sobre patas en la vereda izquierda (fc26c_7)
      {
        const cg = new THREE.Group(); cg.position.set(1.1, 0.24, 1.35);
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.92, 12), lam({ color: '#8c908c' }));
        drum.rotation.z = Math.PI / 2; drum.position.set(0, 0.92, 0); cg.add(drum);
        for (const px of [-0.38, 0.38]) for (const pz of [-0.20, 0.20]) poleIn(cg, [px, 0, pz], [px, 0.85, pz], 0.022, '#3a3e42');
        g.add(cg);
      }
      // Poste de cemento + pilares bajos a la derecha separando del playón
      poleIn(g, [LEN + 0.65, 0.20, 0.65], [LEN + 0.65, 6.80, 0.65], 0.11, '#a6a29a');
      bx(g, LEN + 0.35, 0, 0.20, 0.45, 1.55, 0.45, '#b4aea2');

      ctx.addColOBB((ax + bx2) / 2 + 1.5, (az + bz2) / 2 - 4.5, LEN / 2, 5.5, ry);
      mapRects.push([ax, bz2 - 10, bx2, az, '#ecece6']);
    }

    // 4) Galpón alto de chapa blanca acanalada vertical FC3 (fc26c_7, fc26c_6: retranqueado al fondo del pasaje verde)
    {
      const ax = -247.8, az = faceZ(ax) - 6.2, bx2 = -239.2, bz2 = faceZ(bx2) - 6.2;
      const dx = bx2 - ax, dz = bz2 - az, LEN = Math.hypot(dx, dz);
      const ry = -Math.atan2(dz, dx);
      const H = 4.95, D = 8.5;
      const g = group(ax, az, ry);

      // Cuerpo principal en chapa blanca acanalada vertical (textura directa sobre BoxGeometry)
      const galp = new THREE.Mesh(new THREE.BoxGeometry(LEN, H, D), corrMat(4.5, 1));
      galp.position.set(LEN / 2, H / 2, -D / 2); g.add(galp);
      // Gran boca oscura del portón abierto + dintel interior naranja/amarillo + 2 ventiluces superiores con reja
      bx(g, LEN / 2, 0.08, 0.04, 3.60, 3.75, 0.14, '#1c2024');
      bx(g, LEN / 2, 3.48, 0.09, 3.45, 0.32, 0.06, '#c87c24');
      for (const vx of [LEN / 2 - 1.2, LEN / 2 + 1.2]) bx(g, vx, 4.18, 0.06, 0.95, 0.62, 0.06, '#586066');
      // Pared medianera oeste desgastada de ladrillo/revoque + pilares del frente en línea municipal
      const sideW = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 0.30), plasterMat(1.6, 1.2));
      sideW.position.set(-1.6, 1.8, -0.2); g.add(sideW);
      bx(g, 0.8, 0, 6.1, 2.8, 1.65, 0.30, '#a8a296');
      for (const px of [-0.5, 2.2]) bx(g, px, 0, 6.1, 0.48, 2.35, 0.48, '#9a9488');

      ctx.addColOBB((ax + bx2) / 2 + 1.3, (az + bz2) / 2 - 4.0, LEN / 2, D / 2, ry);
      mapRects.push([ax, bz2 - 8, bx2, az, '#dfe2e4']);
    }

    // 5) Terreno con tapial viejo texturizado, enredadera densa, portón reja y casita trasera FC4 (fc26c_4, fc26c_5, fc26c_6)
    {
      const ax = -264.8, az = faceZ(ax), bx2 = -248.0, bz2 = faceZ(bx2);
      const dx = bx2 - ax, dz = bz2 - az, LEN = Math.hypot(dx, dz);
      const ry = -Math.atan2(dz, dx);
      const g = group(ax, az, ry);

      // Tapial izquierdo con textura envejecida + tramo de enredadera densa con textura de hojas + tapial central
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.98, 0.24), plasterMat(1.4, 0.8));
      t1.position.set(1.7, 0.99, -0.14); g.add(t1);
      const iv4 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.98, 0.32), ivyMat(2.0, 1.2));
      iv4.position.set(4.7, 0.99, -0.14); g.add(iv4);
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.98, 0.24), plasterMat(2.2, 0.8));
      t2.position.set(8.8, 0.99, -0.14); g.add(t2);
      // Portón de reja metálica negra (lx = 11.6 .. 14.0)
      bx(g, 12.8, 1.62, -0.14, 2.4, 0.05, 0.05, '#24282c');
      bx(g, 12.8, 0.20, -0.14, 2.4, 0.05, 0.05, '#24282c');
      for (let k = 0; k <= 12; k++) bx(g, 11.65 + k * 0.19, 0.20, -0.14, 0.025, 1.44, 0.025, '#24282c');
      // Murete bajo derecho con tablas de madera apiladas + pilares
      const t3 = new THREE.Mesh(new THREE.BoxGeometry(LEN - 14.0, 1.32, 0.24), plasterMat(1.6, 0.6));
      t3.position.set(14.0 + (LEN - 14.0) / 2, 0.66, -0.14); g.add(t3);
      bx(g, 16.0, 1.32, -0.35, 2.4, 0.55, 0.30, '#7a5a3c');           // maderas apiladas sobre el murete
      for (const px of [11.5, 14.1, LEN - 0.2]) bx(g, px, 0, -0.14, 0.42, 2.08, 0.42, '#9a9488');
      // Casita vieja trasera detallada (techo de chapa, puerta, ventana con lona azul como en fc26c_5)
      bx(g, 12.4, 0, -6.6, 7.6, 3.15, 6.2, '#b6b2a8');
      bx(g, 12.4, 3.15, -6.6, 7.9, 0.22, 6.6, '#7e8488');
      bx(g, 11.2, 0.08, -3.46, 0.92, 2.08, 0.06, '#84523a');
      bx(g, 13.4, 1.15, -3.46, 1.35, 1.15, 0.06, '#2a4a7a');          // lona azul en ventana trasera

      ctx.addColOBB((ax + bx2) / 2, (az + bz2) / 2 - 0.14, LEN / 2, 0.25, ry);
    }

    // 6) Casa blanca baja + garaje oxidado FC5 (x = -273.0 .. -264.8, ancho ~8.6 m, PARALELO a Bv. FC)
    {
      const ax = -273.0, az = faceZ(ax), bx2 = -264.8, bz2 = faceZ(bx2);
      const dx = bx2 - ax, dz = bz2 - az, LEN = Math.hypot(dx, dz);
      const ry = -Math.atan2(dz, dx);
      const H = 3.55, D = 9.0;
      const g = group(ax, az, ry);

      // Cuerpo blanco principal (0 .. 5.8) con leve relieve superior
      bx(g, 2.90, 0, -D / 2, 5.80, H, D, '#eaeae4');
      bx(g, 2.90, H, -0.18, 5.84, 0.08, 0.36, '#c8c6be');
      // Puerta blanca rehundida con reja romboidal + medidores + farolito
      bx(g, 1.25, 0.08, 0.045, 0.96, 2.18, 0.06, '#767a7e');
      bx(g, 1.25, 0.10, 0.085, 0.84, 2.10, 0.04, '#e6e8e4');
      bx(g, 1.25, 0.72, 0.115, 0.62, 1.32, 0.02, '#424c52');
      for (const sx of [-0.18, 0, 0.18]) bx(g, 1.25 + sx, 0.72, 0.138, 0.02, 1.32, 0.015, '#c8ccc8');
      for (const sy of [1.02, 1.38, 1.74]) bx(g, 1.25, sy, 0.138, 0.62, 0.02, 0.015, '#c8ccc8');
      bx(g, 0.50, 1.35, 0.05, 0.24, 0.32, 0.05, '#9a9e9e');
      bx(g, 1.25, 2.42, 0.09, 0.22, 0.12, 0.14, '#dcdad0');
      // Ventana derecha con persiana blanca
      bx(g, 3.85, 1.05, 0.045, 1.56, 1.22, 0.06, '#7c8084');
      const sh5 = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.14), shutterMat);
      sh5.position.set(3.85, 1.66, 0.095); g.add(sh5);
      // Garaje derecho más bajo con textura envejecida + portón oxidado
      const gw = LEN - 5.8;
      bx(g, 5.8 + gw / 2, 0, -D / 2 - 0.04, gw, 3.05, D - 0.04, '#cfcdc6');
      const gwF = new THREE.Mesh(new THREE.BoxGeometry(gw, 3.05, 0.06), plasterMat(1.2, 1.0));
      gwF.position.set(5.8 + gw / 2, 1.525, 0.00); g.add(gwF);
      bx(g, 5.8 + gw / 2, 0.06, 0.045, Math.min(2.45, gw - 0.35), 2.22, 0.06, '#5a5854');
      bx(g, 5.8 + gw / 2, 0.08, 0.085, Math.min(2.34, gw - 0.45), 2.14, 0.04, '#dcd8ce');
      bx(g, 5.8 + gw / 2, 2.14, 0.115, Math.min(2.34, gw - 0.45), 0.12, 0.02, '#282c30');
      bx(g, 5.8 + gw / 2, 0.45, 0.115, Math.min(1.80, gw - 0.65), 0.72, 0.02, '#a8784e');
      bx(g, 5.8 + gw / 2, 0.08, 0.125, 0.03, 2.10, 0.02, '#9a968e');

      ctx.addColOBB((ax + bx2) / 2 + 1.4, (az + bz2) / 2 - 4.2, LEN / 2, D / 2, ry);
      mapRects.push([ax, bz2 - 8, bx2, az, '#eaeae4']);
    }

    // 7) ESQUINA SO HISTÓRICO "BAR" ART DÉCO DETALLADO (x = -282.0 .. -273.0, z = -8.5 .. +5.5 -> 11.6 m sobre Bv. Independencia!)
    {
      const xW = -282.0, xE = -273.0, zN = -8.5;
      const zSE = faceZ(xE);          // ~ +3.20
      const zSW = 5.50;               // 3.2 m al norte del cordón de Bv. FC (8.72), como en Street View!
      const xCh = xW + 2.4, zCh = zSW - 2.4;  // ochava (-282.0, +3.1) -> (-279.6, +5.5) => cara Bv. Ind = 11.6 m!
      const H = 4.55;
      const BRN = '#8c7e6e', WHT = '#d8d8d0', ZOC = '#b4afa4';

      const polyBar = [[xW, zN], [xE, zN], [xE, zSE], [xCh, zSW], [xW, zCh]];
      extrudePoly(polyBar, 0, H, BRN);
      extrudePoly(polyBar, H + 0.015, 0.10, '#6e6458');

      // Bloque Art Déco característico del BAR: cornisa saliente gruesa + 4 pilastras verticales + 2 fajas horizontales cruzadas
      const addArtDecoCrown = (g, cx, yBase, w, colBase, colRib) => {
        bx(g, cx, yBase - 0.14, 0.14, w + 0.24, 0.16, 0.28, colBase);
        bx(g, cx, yBase, 0.06, w + 0.10, H - yBase + 0.16, 0.12, colBase);
        for (let k = -1.5; k <= 1.5; k += 1) {
          bx(g, cx + k * (w * 0.24), yBase + 0.10, 0.14, 0.20, H - yBase + 0.08, 0.10, colRib);
        }
        for (const hy of [yBase + 0.55, yBase + 1.05]) {
          bx(g, cx, hy, 0.12, w + 0.06, 0.09, 0.08, colRib);
        }
      };

      // Cara Bv. Ferrocarril NE ((xCh, zSW) -> (xE, zSE), largo ~7.0 m, fc26c_2 y fc26c_3)
      {
        const dx = xE - xCh, dz = zSE - zSW, LEN = Math.hypot(dx, dz);
        const g = group(xCh, zSW, -Math.atan2(dz, dx));
        const wL = new THREE.Mesh(new THREE.BoxGeometry(LEN * 0.58, H, 0.06), plasterMat(1.6, 1.4));
        wL.position.set(LEN * 0.29, H / 2, 0.02); g.add(wL);
        bx(g, LEN / 2, 0, 0.07, LEN, 0.65, 0.08, ZOC);
        // Ventana marco rojo-terracota con 2 hojas oscuras (lx = 2.4)
        bx(g, 2.40, 0.85, 0.07, 1.52, 1.56, 0.08, '#ad4536');
        bx(g, 2.40, 0.92, 0.12, 1.36, 1.42, 0.04, '#243c4c');
        bx(g, 2.40, 0.92, 0.15, 0.06, 1.42, 0.03, '#ad4536');
        addArtDecoCrown(g, 2.40, 2.75, 1.75, WHT, '#bebcb4');
        // Puerta blanca con 2 paños laterales vidriados en nicho (lx = 5.1)
        bx(g, 5.10, 0.08, 0.04, 1.32, 2.22, 0.10, '#2a2622');
        bx(g, 5.10, 0.10, 0.09, 0.82, 2.15, 0.04, '#e4e2da');
        for (const sx of [-0.52, 0.52]) bx(g, 5.10 + sx, 0.55, 0.09, 0.18, 1.65, 0.03, '#545c60');
      }

      // Ochava SO ((xW, zCh) -> (xCh, zSW), largo 3.39 m): puerta roja descascarada + "BAR" horizontal y vertical
      {
        const dx = xCh - xW, dz = zSW - zCh, W_CH = Math.hypot(dx, dz);
        const g = group((xW + xCh) / 2, (zCh + zSW) / 2, -Math.atan2(dz, dx));
        const wCh = new THREE.Mesh(new THREE.BoxGeometry(W_CH, H, 0.06), plasterMat(1.2, 1.4));
        wCh.position.set(0, H / 2, 0.02); g.add(wCh);
        bx(g, 0, 0.06, 0.05, 1.72, 2.38, 0.12, '#1e1a18');
        bx(g, -0.52, 0.08, 0.11, 0.58, 2.32, 0.05, '#a43b30');
        bx(g, 0.58, 0.08, 0.11, 0.48, 2.32, 0.05, '#a43b30');
        bx(g, 0, 2.40, 0.12, 1.82, 0.10, 0.18, '#a43b30');
        signIn(g, 0, 2.74, 0.09, 1.72, 0.44, 'BAR', '#d8d8d0', '#484a4c', 0);
        signIn(g, -1.08, 1.72, 0.09, 0.34, 1.25, 'B\nA\nR', '#d8d8d0', '#585a5c', 0);
        addArtDecoCrown(g, 0, 3.12, 2.25, WHT, '#bebcb4');
        poleIn(g, [W_CH / 2 + 0.25, 0.20, 0.45], [W_CH / 2 + 0.25, 7.10, 0.45], 0.11, '#a6a49c');
      }

      // Cara Bv. Independencia (x = -282.0, z = -8.5 .. +3.1, LEN = 11.6 m, mirando -X, fc26c_1)
      {
        const LEN = zCh - zN;   // 11.6 m!
        const g = group(xW, zN, -Math.PI / 2);
        // Tercio sur (junto a la ochava, 3.8 m) pintado de blanco desgastado; dos tercios norte (7.8 m) marrón-gris oscuro
        const wS = new THREE.Mesh(new THREE.BoxGeometry(3.8, H, 0.06), plasterMat(1.4, 1.4));
        wS.position.set(LEN - 1.9, H / 2, 0.02); g.add(wS);
        const wN = new THREE.Mesh(new THREE.BoxGeometry(LEN - 3.8, H, 0.06), lam({ color: BRN }));
        wN.position.set((LEN - 3.8) / 2, H / 2, 0.02); g.add(wN);
        bx(g, LEN / 2, 0, 0.07, LEN, 0.65, 0.10, ZOC);
        for (const hy of [3.45, 3.92]) bx(g, LEN / 2, hy, 0.06, LEN, 0.07, 0.06, '#7a6e5e');
        // Vano 1 (norte, lx = 2.0): puerta doble verde agua con 6 vidrios oscuros + bloque Art Déco
        bx(g, 2.00, 0.08, 0.06, 1.18, 2.22, 0.10, '#222624');
        bx(g, 2.00, 0.10, 0.11, 1.04, 2.15, 0.04, '#88a294');
        for (const sx of [-0.24, 0.24]) for (const sy of [1.18, 1.68]) bx(g, 2.00 + sx, sy, 0.14, 0.36, 0.38, 0.02, '#1e2824');
        addArtDecoCrown(g, 2.00, 2.62, 1.85, BRN, '#7a6e5e');
        // Vano 2 (centro, lx = 5.8, marrón): ventana ancha persiana blanca + nichito medidor + bloque Art Déco
        bx(g, 5.80, 0.85, 0.06, 1.85, 1.52, 0.08, '#6e6860');
        const shB1 = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.44), shutterMat);
        shB1.position.set(5.80, 1.61, 0.115); g.add(shB1);
        bx(g, 4.45, 1.15, 0.07, 0.20, 0.26, 0.06, '#262422');
        addArtDecoCrown(g, 5.80, 2.62, 2.05, BRN, '#7a6e5e');
        // Vano 3 (sur, lx = 9.6, blanco manchado): ventana persiana blanca + nichito + bloque Art Déco
        bx(g, 9.60, 0.85, 0.06, 1.85, 1.52, 0.08, '#848682');
        const shB2 = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.44), shutterMat);
        shB2.position.set(9.60, 1.61, 0.115); g.add(shB2);
        bx(g, 10.85, 1.15, 0.07, 0.20, 0.26, 0.06, '#262422');
        addArtDecoCrown(g, 9.60, 2.62, 2.05, WHT, '#bebcb4');
        // Poste blanco + barrera roja y blanca al costado norte del BAR (fc26c_1)
        poleIn(g, [0.45, 0.20, 2.85], [0.45, 2.65, 2.85], 0.065, '#ecece6');
        bx(g, -2.2, 2.25, 2.85, 5.2, 0.10, 0.08, '#ecece6');
        for (const rx of [-3.8, -2.6, -1.4, -0.2]) bx(g, rx, 2.25, 2.90, 0.45, 0.11, 0.02, '#cc2420');
      }

      const sb = group(-283.6, zSW + 1.8, -0.6);
      poleIn(sb, [0, 0.20, 0], [0, 2.55, 0], 0.032, '#2b3440');
      signIn(sb, 0, 2.38, 0.04, 0.92, 0.28, 'Bv. Independ.', '#163a70', '#ffffff', 0);

      addCol(xW, zN, xE, zCh);
      mapRects.push([xW, zN, xE, zSW, BRN]);
    }

    // 8) CERCO DE PIEDRA RÚSTICA Y MADERA CON PORTÓN CURVO SOBRE BV. INDEPENDENCIA (x = -282.0, z = -21.0 .. -8.5 -> 12.5 m exactos sin invadir ni el BAR ni la esquina!)
    {
      const zN = -21.0, zS = -8.5, LEN = zS - zN; // 12.5 m exactos
      const g = group(-282.0, zN, -Math.PI / 2);
      const WOOD = '#7c5232', WOOD_D = '#5e3c22';
      const P_COL = ['#b7a58c', '#c8b9a2', '#9c8a72', '#d4c6ae', '#a8957b', '#8c7a63'];
      let sdP = 311; const rnP = () => { sdP = (sdP * 16807) % 2147483647; return sdP / 2147483647; };

      const addStones3D = (a, b, y0, y1, zFace) => {
        const n = Math.max(8, Math.round((b - a) * (y1 - y0) * 6));
        for (let k = 0; k < n; k++) {
          const px = a + 0.08 + rnP() * Math.max(0.05, b - a - 0.16);
          const py = y0 + 0.08 + rnP() * Math.max(0.05, y1 - y0 - 0.16);
          bx(g, px, py - 0.06, zFace, 0.16 + rnP() * 0.16, 0.11 + rnP() * 0.09, 0.06, P_COL[k % P_COL.length]);
        }
      };

      // 5 pilares gruesos de piedra rústica con faroles curvos de hierro negro (bien espaciados en 12.5 m)
      const pilXs = [0.35, 3.05, 5.45, 9.25, LEN - 0.35];
      for (const px of pilXs) {
        const pm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.35, 0.68), stoneMat(0.7, 1.9));
        pm.position.set(px, 1.175, -0.10); g.add(pm);
        addStones3D(px - 0.34, px + 0.34, 0.05, 2.30, 0.25);
        bx(g, px, 2.35, -0.10, 0.76, 0.08, 0.76, '#9c8a72');
        poleIn(g, [px, 2.42, -0.10], [px, 2.86, 0.18], 0.025, '#2a2e32');
        bx(g, px, 2.66, 0.24, 0.22, 0.30, 0.22, '#363a3e');
      }
      const addWoodSpan = (a, b) => {
        const w = b - a, cx = (a + b) / 2;
        const st = new THREE.Mesh(new THREE.BoxGeometry(w, 0.82, 0.36), stoneMat(w * 0.6, 0.8));
        st.position.set(cx, 0.41, -0.10); g.add(st);
        addStones3D(a, b, 0.05, 0.78, 0.09);
        const nS = Math.max(8, Math.round(w / 0.17));
        for (let k = 0; k < nS; k++) {
          const u = (k + 0.5) / nS, arch = Math.sin(u * Math.PI) * 0.30;
          bx(g, a + u * w, 0.82, -0.08, w / nS - 0.025, 1.38 + arch, 0.06, k % 2 ? WOOD : WOOD_D);
        }
      };
      addWoodSpan(0.69, 2.71);
      addWoodSpan(3.39, 5.11);
      addWoodSpan(9.59, LEN - 0.69);

      // Gran portón central curvo de madera vertical (entre pilares 5.45 y 9.25 -> 3.12 m) + cartelito
      {
        const a = 5.79, b = 8.91, w = b - a, nS = 18;
        for (let k = 0; k < nS; k++) {
          const u = (k + 0.5) / nS, arch = Math.sin(u * Math.PI) * 0.36;
          bx(g, a + u * w, 0.06, -0.06, w / nS - 0.025, 2.15 + arch, 0.07, k % 2 ? WOOD : WOOD_D);
        }
        bx(g, (a + b) / 2, 1.92, 0.02, 0.72, 0.18, 0.04, '#c4a878');
      }
      // Bolsón blanco de arena/escombros en el pasto frente al cerco (fc26b_10)
      bx(g, 3.6, 0.20, 2.35, 0.92, 0.88, 0.92, '#e6e8ea');
      bx(g, 3.6, 0.68, 2.83, 0.36, 0.28, 0.02, '#24529a');

      addCol(-282.3, zN, -281.7, zS);
    }

    // 9) Cartel azul "Santa Fe 600-700", postes y arbolado a lo largo de toda la diagonal Bv. Ferrocarril NE
    const sg = group(-202.2, 32.8, 0.35);
    poleIn(sg, [0, 0.20, 0], [0, 2.55, 0], 0.032, '#2b3440');
    signIn(sg, 0, 2.38, 0.04, 0.92, 0.28, 'Santa Fe 600-700', '#163a70', '#ffffff', 0);
    signIn(sg, 0, 2.38, -0.04, 0.92, 0.28, 'Santa Fe 600-700', '#163a70', '#ffffff', Math.PI);
    poleIn(group(-204.2, 29.8, 0), [0, 0.20, 0], [0, 6.80, 0], 0.09, '#7a7268');
    poleIn(group(-214.0, 25.5, 0), [0, 0.20, 0], [0, 6.80, 0], 0.08, '#b86842');
    poleIn(group(-246.0, 17.5, 0), [0, 0.20, 0], [0, 7.20, 0], 0.085, '#c84b31');

    if (ctx.addTree) {
      // Árboles altos alineados cerca del cordón de Bv. Ferrocarril NE (de Santa Fe a Bv. Independencia)
      for (const tx of [-205.5, -212.5, -219.0, -238.5, -246.5, -252.0, -257.5, -263.0, -268.5, -274.0]) {
        ctx.addTree(tx, curbZ(tx) - 1.45, 0.98, false, ['#4c7b30', '#588838', '#45722b']);
      }
      // 4 arbolitos/arbustos coposos alineados sobre el borde interior del pasto en la esquina SE
      for (const tx of [-206.5, -212.0, -217.5, -223.0]) {
        ctx.addTree(tx, walkZ(tx) + 1.15, 0.62, false, ['#3b6a28', '#487a32']);
      }
      // Arbolitos jóvenes sobre Bv. Independencia frente al BAR y el cerco de piedra
      ctx.addTree(-284.2, -1.5, 0.55, false, ['#4c7b30', '#588838']);
      ctx.addTree(-284.2, -7.2, 0.52, false, ['#4c7b30', '#588838']);
    }
  }

  // ---- ÁRBOLES DE VEREDA SOBRE SANTA FE OESTE (alineados contra el cordón x = -200.12) ----
  if (ctx.addTree) {
    const sfwTrees = [-38.2, -34.2, -31.2, -28.2, -25.2, -19.8, -14.8, -9.8, -3.5, 2.8, 6.5, 9.5, 18.8];
    for (const tz of sfwTrees) {
      ctx.addTree(-200.12, tz, 0.90, false, ['#4c7b30', '#588838', '#45722b']);
    }
  }

  // ==================================================================================================
  // INTERIOR DE LA MANZANA (2, 6) — Pulmón interior (detrás de Santa Fe oeste, Bv. FC NE y Bv. Independencia,
  // respetando la Escuela Secundaria en x=-257..-231, z=-39.5..-8 y la casa azul en x=-282..-257, z=-39.5..-16.8)
  // ==================================================================================================
  {
    const g = group(0, 0, 0);
    // Base verde interior en forma de polígono que bordea Escuela Secundaria, casa azul y espalda de Bv. FC NE
    fillPoly([
      [-231.0, -25.5], [-214.5, -25.5], [-214.5, 16.5],
      [-239.0, 9.5], [-273.0, -1.5], [-281.5, -8.5],
      [-281.5, -16.8], [-257.0, -16.8], [-257.0, -8.0], [-231.0, -8.0]
    ], .04, '#5a8238');

    // Patios traseros embaldosados detrás de SW2..SW6 y detrás del cerco de piedra / BAR
    flat.rect(-230.5, -24.0, -214.8, -10.0, .048, '#cfc9bd');
    flat.rect(-229.0, -7.0, -214.8, 12.0, .048, '#d4cec2');
    flat.rect(-281.0, -16.4, -264.0, -9.0, .048, '#cbc5b8');

    // Pileta de natación interior en patio trasero (detrás de SW4)
    {
      const cx = -223.5, cz = -4.2, w = 6.8, d = 3.6;
      flat.rect(cx - w / 2 - 0.5, cz - d / 2 - 0.5, cx + w / 2 + 0.5, cz + d / 2 + 0.5, .055, '#dcd6ca');
      flat.rect(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, .068, '#3aa2ce');
      if (ctx.swimPools) ctx.swimPools.push([cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]);
    }

    // Quinchos, galponcitos de patio y depósitos traseros
    bx(g, -223.5, 0, -18.5, 8.5, 3.05, 5.2, '#c8c2b6');              // galpón/quincho detrás de SW2-SW3
    bx(g, -223.5, 3.05, -18.5, 8.9, 0.16, 5.6, '#7e8488');
    bx(g, -222.0, 0, 5.5, 9.0, 2.95, 5.0, '#d2ccc0');                // quincho trasero detrás de SW5
    bx(g, -222.0, 2.95, 5.5, 9.4, 0.16, 5.4, '#9a543c');
    bx(g, -234.5, 0, 1.5, 8.0, 3.10, 5.5, '#c4beb2');                // depósito interior detrás de FC1-FC2
    bx(g, -234.5, 3.10, 1.5, 8.4, 0.16, 5.9, '#848a8e');
    bx(g, -269.0, 0, -12.5, 7.5, 2.90, 4.8, '#c8b8a4');              // quincho/galería en quinta detrás del cerco de piedra
    bx(g, -269.0, 2.90, -12.5, 7.9, 0.18, 5.2, '#8a4e36');

    // Medianeras divisorias internas (H = 2.10 m)
    const WALL = '#c2bcb0';
    bx(g, -231.0, 0, -2.0, 0.24, 2.10, 22.0, WALL);                  // división oeste de lotes de Santa Fe
    bx(g, -248.0, 0, -4.0, 0.24, 2.10, 14.0, WALL);                  // división interna centro
    bx(g, -264.0, 0, -8.5, 0.24, 2.10, 15.0, WALL);                  // división entre quinta Bv. Ind y FC4-FC5
    bx(g, -222.5, 0, -9.5, 16.5, 2.10, 0.24, WALL);                  // medianera E-O entre SW3 y SW4
    bx(g, -222.5, 0, 0.5, 16.5, 2.10, 0.24, WALL);                   // medianera E-O entre SW4 y SW5

    // Arboleda frondosa interior + palmeras altas visibles desde Bv. Ferrocarril NE (fc26c_7, fc26c_8)
    if (ctx.addTree) {
      const innerTrees = [
        // Arboleda frondosa detrás del cerco de piedra y del BAR (muy visible en fc26b_10 y fc26c_1)
        [-276.5, -13.5, 1.35], [-273.5, -11.0, 1.40], [-278.5, -10.5, 1.25],
        [-264.5, -12.5, 1.30], [-261.0, -9.5, 1.35],
        // Arboleda central detrás de FC4 y FC5 (visible en fc26c_4, fc26c_5)
        [-256.5, -4.5, 1.40], [-252.0, -3.5, 1.35], [-246.5, -5.0, 1.25],
        [-261.5, -3.0, 1.30], [-267.5, -5.5, 1.20],
        // Palmeras/árboles altos detrás de FC1-FC2 (visibles sobre los techos en fc26c_7 y fc26c_8)
        [-226.0, 11.5, 1.45], [-221.5, 13.0, 1.50], [-231.5, 8.5, 1.40],
        [-238.0, -2.5, 1.25], [-226.5, -12.5, 1.15], [-218.5, -14.0, 1.10],
      ];
      for (const [tx, tz, sc] of innerTrees) {
        ctx.addTree(tx, tz, sc, false, ['#3c6a26', '#4a7a30', '#335c20']);
      }
    }
  }
}
