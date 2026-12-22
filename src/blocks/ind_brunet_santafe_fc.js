// Manzana (2, 6): Bv. Independencia / Dr. Brunet / Santa Fe / Bv. Ferrocarril NE
// Frente este sobre Santa Fe oeste (x = -203.0, mirando +X, desde Dr. Brunet z = -39.5 hasta Bv. Ferrocarril NE z = +27.5)
export function buildIndBrunetSantaFeFc(ctx) {
  const {
    THREE, lam, group, bx, poleIn, extrudePoly, fillPoly,
    flat, addCol, signIn, plazaRects, mapRects,
  } = ctx;

  const X_SFW = -203.0; // línea municipal lado oeste de Santa Fe (cordón en x = -199.5)

  // Excluir relleno automático en el frente este de Manzana (2, 6) sobre Santa Fe
  plazaRects.push([-220.0, -40.0, -202.5, 36.0]);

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

  // ---- Vereda continua sobre Santa Fe oeste (x = -203.0 .. -199.5, z = -39.5 .. +35.0) ----
  flat.rect(X_SFW, -39.5, -199.5, 34.8, .204, '#cbc5b8');
  // Franjas de pasto junto al cordón (x = -200.9 .. -199.58), dejando libres entradas vehiculares
  flat.rect(-200.9, -39.0, -199.58, -26.2, .212, '#6b9440');   // frente a SW1
  flat.rect(-200.9, -23.6, -199.58, -22.9, .212, '#6b9440');   // pastito entre los 2 garajes SW2
  flat.rect(-200.9, -14.2, -199.58, -7.2, .212, '#6b9440');    // frente a SW3 vivienda
  flat.rect(-200.9, -3.5, -199.58, 13.8, .212, '#6b9440');     // frente a SW4 izquierda y SW5
  flat.rect(-200.9, 17.2, -199.58, 22.8, .212, '#6b9440');     // frente a SW6 izquierda
  // Esquina SE abierta sobre Bv. Ferrocarril NE: pasto ancho + triángulo peatonal
  fillPoly([[-219.5, 29.8], [X_SFW, 27.5], [-199.58, 27.5], [-199.58, 35.2], [-219.5, 29.8]], .208, '#6b9440');
  flat.rect(-206.5, 23.2, -199.5, 27.5, .212, '#c8c2b6');      // entrada de hormigón hacia galponcito SW7

  // ---- SW1 (z = -26.5 .. -39.5, ancho 13.0 m): casa esquina NE crema con esquina redondeada, zócalo terracota y persianas madera ----
  {
    const zS = -26.5, zN = -39.5, W = zS - zN, D = 12.0, H = 4.30;
    const CRM = '#e4e0d4', TER = '#9a5c4c', WOOD = '#6a381e';
    const g = group(X_SFW, zS, Math.PI / 2);

    // Volumen principal hasta lx = W - 1.5 + cilindro redondeado en la esquina NE
    bx(g, (W - 1.4) / 2, 0, -D / 2, W - 1.4, H, D, CRM);
    bx(g, W - 0.7, 0, -D / 2 - 0.7, 1.4, H, D - 1.4, CRM);
    const cylBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, H, 16, 1, false, 0, Math.PI / 2), lam({ color: CRM }));
    cylBase.position.set(W - 1.4, H / 2, -1.4); cylBase.rotation.y = 0; g.add(cylBase);
    // Zócalo terracota continuo (recto + curvo en esquina)
    bx(g, (W - 1.4) / 2, 0, 0.04, W - 1.4, 0.92, 0.08, TER);
    const cylZoc = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, 0.92, 16, 1, false, 0, Math.PI / 2), lam({ color: TER }));
    cylZoc.position.set(W - 1.4, 0.46, -1.4); g.add(cylZoc);
    // Parapeto alto envejecido + cornisa saliente
    const par1 = new THREE.Mesh(new THREE.BoxGeometry(W - 1.4, 1.15, 0.06), plasterMat(3.2, 0.8));
    par1.position.set((W - 1.4) / 2, 3.15 + 0.575, 0.02); g.add(par1);
    bx(g, (W - 1.4) / 2, 3.05, 0.12, W - 1.3, 0.14, 0.26, '#9e9a90');
    // 3 ventanas con marco crema y persianas de madera marrón + AC de ventana izq
    for (const wx of [3.2, 7.6, 10.1]) {
      bx(g, wx, 0.96, 0.045, 1.72, 1.45, 0.06, '#d4cec2');
      bx(g, wx, 1.00, 0.085, 1.56, 1.36, 0.04, WOOD);
      for (let k = 0; k < 8; k++) bx(g, wx, 1.08 + k * 0.16, 0.115, 1.52, 0.02, 0.015, '#4e2814');
    }
    bx(g, 1.55, 1.95, 0.08, 0.62, 0.42, 0.22, '#9a9e9e');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, CRM]);
  }

  // ---- SW2 (z = -20.0 .. -26.5, ancho 6.5 m): 2 garajes bajos envejecidos (portón rojo-terracota + persiana blanca) ----
  {
    const zS = -20.0, zN = -26.5, W = zS - zN, D = 11.5;
    const g = group(X_SFW, zS, Math.PI / 2);

    // Garaje izquierdo/sur (lx = 0 .. 3.3, H = 3.15): portón rojo-terracota con 2 franjas verdes oscuras
    bx(g, 1.65, 0, -D / 2 - 0.04, 3.30, 3.15, D - 0.04, '#9e9a92');
    const w2a = new THREE.Mesh(new THREE.BoxGeometry(3.30, 3.15, 0.06), plasterMat(1.5, 1.2));
    w2a.position.set(1.65, 3.15 / 2, 0.00); g.add(w2a);
    bx(g, 1.65, 0.06, 0.045, 2.38, 2.15, 0.06, '#5a3228');
    bx(g, 1.65, 0.08, 0.085, 2.24, 2.08, 0.04, '#8c3828');
    for (const sx of [-0.52, 0.52]) bx(g, 1.65 + sx, 0.10, 0.115, 0.16, 2.02, 0.02, '#2d4a36');

    // Garaje derecho/norte (lx = 3.3 .. 6.5, H = 3.55): persiana metálica blanca enrollable
    bx(g, 4.90, 0, -D / 2 - 0.04, 3.20, 3.55, D - 0.04, '#9a968e');
    const w2b = new THREE.Mesh(new THREE.BoxGeometry(3.20, 3.55, 0.06), plasterMat(1.5, 1.4));
    w2b.position.set(4.90, 3.55 / 2, 0.00); g.add(w2b);
    bx(g, 4.90, 0.06, 0.045, 2.38, 2.28, 0.06, '#7a7e80');
    const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 2.20), shutterMat);
    sh2.position.set(4.90, 1.18, 0.095); g.add(sh2);

    // Poste de madera + canasto metálico negro en el extremo norte
    poleIn(g, [6.30, 0.20, 0.45], [6.30, 6.20, 0.45], 0.085, '#7a7268');
    poleIn(g, [6.45, 0.20, 2.55], [6.45, 0.92, 2.55], 0.026, '#383c3e');
    bx(g, 6.45, 0.62, 2.55, 0.85, 0.52, 0.46, '#484c4a');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, '#9c9890']);
  }

  // ---- SW3 (z = -7.2 .. -20.0, ancho 12.8 m): casa/taller gris oscuro envejecido con 2 portones + arbusto verde ----
  {
    const zS = -7.2, zN = -20.0, W = zS - zN, D = 12.0, H = 3.60;
    const g = group(X_SFW, zS, Math.PI / 2);

    bx(g, W / 2, 0, -D / 2 - 0.04, W, H, D - 0.04, '#8c8880');
    const w3 = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.06), plasterMat(4.0, 1.2));
    w3.position.set(W / 2, H / 2, 0.00); g.add(w3);
    // Izquierda (vivienda): ventana con persiana blanca + AC split + puerta angosta + ventana blanca
    addAc(g, 1.55, 2.62, 0.05);
    for (const wx of [1.55, 5.45]) {
      bx(g, wx, 1.05, 0.045, 1.56, 1.22, 0.06, '#7a7e80');
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.14), shutterMat);
      sh.position.set(wx, 1.66, 0.095); g.add(sh);
    }
    bx(g, 3.65, 0.12, 0.045, 0.92, 2.15, 0.06, '#6a6e70');
    bx(g, 3.65, 0.14, 0.085, 0.80, 2.08, 0.04, '#dcdcd6');
    // Derecha (taller): portón marrón oxidado de 3 hojas + portón blanco viejo con vidrios
    bx(g, 8.45, 0.06, 0.045, 2.55, 2.25, 0.06, '#4e3426');
    bx(g, 8.45, 0.08, 0.085, 2.42, 2.18, 0.04, '#7a442e');
    bx(g, 8.45, 0.08, 0.115, 0.72, 2.16, 0.02, '#a49a90'); // hoja central despintada
    bx(g, 11.25, 0.06, 0.045, 2.25, 2.25, 0.06, '#7a7e80');
    bx(g, 11.25, 0.08, 0.085, 2.12, 2.18, 0.04, '#d8dad4');
    for (const sx of [-0.62, 0, 0.62]) bx(g, 11.25 + sx, 1.25, 0.115, 0.48, 0.85, 0.02, '#5a6668');
    // Arbusto verde frondoso en la vereda frente a la puerta
    const bush = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), lam({ color: '#3a6828' }));
    bush.scale.set(1.25, 0.85, 0.85); bush.position.set(3.2, 0.88, 1.95); g.add(bush);
    poleIn(g, [0.22, 0.20, 0.45], [0.22, 6.20, 0.45], 0.085, '#7a7268');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, '#8c8880']);
  }

  // ---- SW4 (z = +3.2 .. -7.2, ancho 10.4 m): casa moderna beige ESCALONADA EN 3D REAL (jardín delantero, cuerpo saliente, porche elevado con puerta lateral, cochera profunda) ----
  {
    const zS = 3.2, zN = -7.2, W = zS - zN, D = 12.2, H = 3.55, HC = 3.35;
    const BGE = '#cec3b4', TPE = '#7d6858', WOOD = '#68361a';
    const g = group(X_SFW, zS, Math.PI / 2);

    // 1) Frente en línea municipal (z = 0): pilar taupe izquierdo + cierre lateral del tapial + piso continuo de patio/porche/cochera
    bx(g, 0.30, 0, -0.18, 0.60, 2.08, 0.36, TPE);                   // pilar taupe izquierdo (con tablero eléctrico)
    bx(g, 0.30, 1.30, 0.02, 0.22, 0.30, 0.04, '#24282c');           // medidor/buzón
    bx(g, 0.14, 0, -1.05, 0.26, 2.08, 1.75, '#b8b0a2');             // cierre del tapial lateral entre SW5 y cuerpo SW4 (sin hueco)
    bx(g, 2.40, 0, -0.14, 3.80, 0.34, 0.24, TPE);                   // murete bajo separando vereda del patio delantero
    bx(g, 5.30, 0.04, -1.68, 10.20, 0.18, 3.40, '#c4bdb0');         // piso continuo embaldosado (sin hueco verde frente al porche)

    // 2) Cuerpo izquierdo saliente (lx = 0.55 .. 4.35, z = -1.65 .. -12.2, H = 3.55)
    bx(g, 2.45, 0, -6.92, 3.80, H, 10.55, BGE);
    // Lateral sur envejecido visible hacia el tapial SW5
    const sw4Side = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, 10.50), plasterMat(3.0, 1.2));
    sw4Side.position.set(0.53, H / 2, -6.92); g.add(sw4Side);
    // Cornisa/viga marrón-taupe superior sobre cuerpo izquierdo + porche (lx = 0.52 .. 7.15)
    bx(g, 3.84, H - 0.34, -1.56, 6.66, 0.34, 0.26, TPE);
    // Gran ventanal izquierdo con marco oscuro, cortina clara y reja fina + macetero bajo
    bx(g, 2.45, 0.92, -1.61, 2.28, 1.56, 0.06, '#3a3430');
    bx(g, 2.45, 0.98, -1.57, 2.14, 1.44, 0.03, '#dad8d0');
    for (let k = -4; k <= 4; k++) bx(g, 2.45 + k * 0.24, 0.94, -1.53, 0.022, 1.52, 0.02, '#242628');
    for (const sy of [1.32, 1.72, 2.12]) bx(g, 2.45, sy, -1.53, 2.18, 0.022, 0.02, '#242628');
    bx(g, 2.45, 0.22, -1.25, 1.25, 0.24, 0.30, '#a8a296');          // macetero bajo delante de la ventana

    // 3) Porche central retranqueado y elevado (lx = 4.35 .. 7.15, terraza z = -1.20 .. -3.55, fondo en z = -3.55)
    bx(g, 5.75, 0.04, -2.38, 2.84, 0.32, 2.38, '#b8b2a6');          // plataforma elevada del porche (y = 0.36)
    bx(g, 5.75, 0.22, -1.19, 2.86, 0.14, 0.06, '#88847c');          // borde frontal oscuro del escalón
    bx(g, 5.75, 3.16, -2.60, 2.84, 0.39, 1.98, BGE);                // techo del porche
    bx(g, 5.75, 0, -7.88, 2.84, H, 8.65, BGE);                      // volumen detrás del porche (z = -3.55 .. -12.2)
    // Puerta principal de madera en la pared lateral izquierda del porche (lx = 4.36, mirando +X local hacia el porche!)
    bx(g, 4.37, 0.36, -2.60, 0.06, 2.15, 0.96, '#482614');
    bx(g, 4.40, 0.40, -2.60, 0.04, 2.08, 0.84, WOOD);
    // Ventana en el fondo del porche (z = -3.55) con cortina blanca y reja oscura
    bx(g, 5.85, 1.02, -3.51, 1.56, 1.48, 0.06, '#3a3430');
    bx(g, 5.85, 1.08, -3.47, 1.44, 1.36, 0.03, '#dad8d0');
    for (let k = -3; k <= 3; k++) bx(g, 5.85 + k * 0.22, 1.04, -3.43, 0.022, 1.44, 0.02, '#242628');
    for (const sy of [1.44, 1.84, 2.24]) bx(g, 5.85, sy, -3.43, 1.46, 0.022, 0.02, '#242628');
    // Silla negra apoyada en el porche
    bx(g, 5.42, 0.36, -2.28, 0.48, 0.42, 0.44, '#1e2022');
    bx(g, 5.42, 0.78, -2.48, 0.48, 0.46, 0.06, '#1e2022');

    // 4) Cochera derecha profunda (lx = 7.15 .. 10.40, abierta 3.25 m desde la línea municipal, portón en z = -3.25)
    bx(g, 8.78, 0, -7.75, 3.25, HC, 8.95, BGE);                     // volumen desde el portón (-3.25) hacia atrás
    bx(g, 8.78, HC - 0.34, -2.55, 3.28, 0.34, 1.45, BGE);           // alero/techo saliente sobre el portón
    bx(g, 8.78, HC - 0.34, -1.86, 3.28, 0.34, 0.22, TPE);           // viga frontal taupe de la cochera (20 cm más baja que cuerpo izq)
    // Portón de madera barnizada de 4 hojas con barrotes/vidrios verticales en z = -3.25
    bx(g, 8.78, 0.20, -3.22, 2.86, 2.38, 0.08, '#4a2814');
    bx(g, 8.78, 0.22, -3.18, 2.74, 2.30, 0.04, WOOD);
    for (const sx of [-0.94, -0.32, 0.32, 0.94]) bx(g, 8.78 + sx, 0.56, -3.14, 0.40, 1.72, 0.02, '#3a464e');
    // Volumen blanco de 2do nivel / tanque atrás de la cochera + antena parabólica chica
    bx(g, 8.80, HC, -7.20, 2.95, 1.10, 3.80, '#dcdcd6');
    bx(g, 9.45, HC + 1.10, -7.80, 1.35, 0.85, 1.35, '#e6e6e0');
    // Canasto de basura en el pasto frente al pilar izquierdo
    poleIn(g, [0.55, 0.20, 2.35], [0.55, 0.92, 2.35], 0.026, '#383c3e');
    bx(g, 0.55, 0.62, 2.35, 0.85, 0.52, 0.46, '#484c4a');

    // Colisiones respetando la cochera abierta y el porche en 3D
    addCol(X_SFW - D, zS - 4.35, X_SFW - 1.65, zS - 0.55);
    addCol(X_SFW - D, zN, X_SFW - 3.25, zS - 4.35);
    mapRects.push([X_SFW - D, zN, X_SFW - 1.65, zS, BGE]);
  }

  // ---- SW5 (z = +14.0 .. +3.2, ancho 10.8 m): casa vieja ladrillo/revoque "ACCORONI VENDE" + tapial con puertita oxidada ----
  {
    const zS = 14.0, zN = 3.2, W = zS - zN, D = 11.5, H = 3.70;
    const g = group(X_SFW, zS, Math.PI / 2);

    // Casa vieja (lx = 0 .. 8.0) con banda media de ladrillo visto rojo + revoque descascarado arriba y abajo
    bx(g, 4.00, 0, -D / 2 - 0.04, 8.00, H, D - 0.04, '#a8a298');
    const bBot = new THREE.Mesh(new THREE.BoxGeometry(8.00, 1.15, 0.06), plasterMat(2.5, 0.7));
    bBot.position.set(4.00, 0.575, 0.00); g.add(bBot);
    const bMid = new THREE.Mesh(new THREE.BoxGeometry(8.00, 1.35, 0.06), brickMat(3.2, 0.9));
    bMid.position.set(4.00, 1.15 + 0.675, 0.00); g.add(bMid);
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(8.00, H - 2.50, 0.06), plasterMat(2.5, 0.8));
    bTop.position.set(4.00, 2.50 + (H - 2.50) / 2, 0.00); g.add(bTop);
    // 2 ventanas con persiana madera marrón + puerta central vieja + cartel "ACCORONI VENDE"
    for (const wx of [1.85, 6.25]) {
      bx(g, wx, 1.18, 0.045, 1.38, 1.18, 0.06, '#5a3622');
      bx(g, wx, 1.22, 0.085, 1.26, 1.10, 0.04, '#7a4a2c');
    }
    bx(g, 4.05, 0.14, 0.045, 0.98, 2.15, 0.06, '#7a7874');
    bx(g, 4.05, 0.16, 0.085, 0.86, 2.08, 0.04, '#c4c0b8');
    signIn(g, 5.15, 1.65, 0.12, 1.05, 0.72, 'ACCORONI\nVENDE', '#f2f0ea', '#b81d1d', 0);

    // Tapial derecho (lx = 8.0 .. 10.8) con puertita oxidada + muro revocado
    bx(g, 9.40, 0, -0.15, 2.80, 2.35, 0.24, '#b8b0a2');
    bx(g, 8.48, 0.08, 0.02, 0.86, 2.12, 0.06, '#845238');
    // Poste rojo de alumbrado en la vereda
    poleIn(g, [6.95, 0.20, 2.85], [6.95, 7.20, 2.85], 0.085, '#c84b31');

    addCol(X_SFW - D, zS - 8.0, X_SFW, zS);
    addCol(X_SFW - 0.5, zN, X_SFW, zS - 8.0);
    mapRects.push([X_SFW - D, zS - 8.0, X_SFW, zS, '#a89686']);
  }

  // ---- SW6 (z = +22.8 .. +14.0, ancho 8.8 m): chalet de piedra laja + siding crema + techo tejas coloniales + cochera abierta ----
  {
    const zS = 22.8, zN = 14.0, W = zS - zN, D = 11.8, H = 3.25;
    const CRM = '#e4e0d4', TILE = '#c25c3c';
    const g = group(X_SFW, zS, Math.PI / 2);

    // Volumen izquierdo sobre línea municipal (lx = 0 .. 4.6) + volumen derecho retranqueado 2.2 m detrás de la galería (lx = 4.6 .. 8.8)
    bx(g, 2.30, 0, -D / 2 - 0.04, 4.60, H, D - 0.04, CRM);
    bx(g, 6.70, 0, -D / 2 - 1.1, 4.20, H, D - 2.2, CRM);
    // Piedra laja irregular en base y pilastra izquierda + siding crema arriba
    const stL = new THREE.Mesh(new THREE.BoxGeometry(1.15, H, 0.06), stoneMat(0.9, 1.8));
    stL.position.set(0.58, H / 2, 0.00); g.add(stL);
    const stB = new THREE.Mesh(new THREE.BoxGeometry(3.45, 1.15, 0.06), stoneMat(2.0, 0.8));
    stB.position.set(2.88, 0.575, 0.00); g.add(stB);
    for (let k = 0; k < 5; k++) bx(g, 2.88, 1.35 + k * 0.34, 0.03, 3.45, 0.025, 0.02, '#c6c2b6');
    // Gran ventana con persiana blanca cerrada (lx = 2.65)
    bx(g, 2.65, 1.22, 0.045, 2.15, 1.32, 0.06, '#9a9c98');
    const sh6 = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.24), shutterMat);
    sh6.position.set(2.65, 1.88, 0.095); g.add(sh6);

    // Galería / cochera abierta derecha (lx = 4.6 .. 8.8, z = 0 .. -2.2): piso, viga superior y pilar derecho con base piedra
    bx(g, 6.70, 0.04, -1.10, 4.20, 0.18, 2.20, '#cbc5b8');
    bx(g, 6.70, 2.68, -1.10, 4.24, 0.56, 2.24, CRM);
    bx(g, 8.58, 1.05, -0.18, 0.42, 1.70, 0.36, CRM);
    const stP = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.05, 0.40), stoneMat(0.5, 0.8));
    stP.position.set(8.58, 0.525, -0.18); g.add(stP);
    // Fondo de galería (z = -2.2): puerta blanca + ventana interior con persiana
    bx(g, 5.45, 0.22, -2.16, 0.92, 2.12, 0.06, '#ecece6');
    bx(g, 7.15, 1.05, -2.16, 1.65, 1.30, 0.06, '#485258');

    // Doble frontón triangular a dos aguas con tejas coloniales naranjas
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
    addGable(W / 2, W + 0.2, 1.18, 0.06, 9.5);
    addGable(2.35, 4.9, 0.78, 0.16, 2.4);

    // Arbusto verde en la vereda derecha + canasto de basura izquierdo
    const bush6 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), lam({ color: '#3b6a28' }));
    bush6.position.set(6.5, 0.85, 2.15); g.add(bush6);
    poleIn(g, [1.2, 0.20, 2.45], [1.2, 0.92, 2.45], 0.026, '#383c3e');
    bx(g, 1.2, 0.62, 2.45, 0.82, 0.52, 0.46, '#484c4a');

    addCol(X_SFW - D, zN, X_SFW, zS);
    mapRects.push([X_SFW - D, zN, X_SFW, zS, CRM]);
  }

  // ---- SW7 (z = +27.5 .. +22.8): garaje viejo oxidado retranqueado + ala lateral blanca sobre Bv. FC + cartel "Santa Fe 600/700" ----
  {
    const zS = 27.5, zN = 22.8;
    const g = group(X_SFW, zS, Math.PI / 2);

    // Garaje viejo retranqueado 1.2 m con portón blanco MUY oxidado y 4 vidrios oscuros arriba
    bx(g, 1.85, 0, -5.8, 3.60, 3.45, 9.2, '#9c9890');
    const w7 = new THREE.Mesh(new THREE.BoxGeometry(3.60, 3.45, 0.06), plasterMat(1.6, 1.4));
    w7.position.set(1.85, 3.45 / 2, -1.18); g.add(w7);
    bx(g, 1.85, 0.06, -1.12, 2.95, 2.35, 0.06, '#584438');
    bx(g, 1.85, 0.08, -1.08, 2.82, 1.80, 0.04, '#b8bec2');
    bx(g, 1.15, 0.95, -1.04, 0.95, 0.72, 0.02, '#7c3f2a');  // mancha de óxido
    bx(g, 2.05, 0.24, -1.04, 1.80, 0.35, 0.02, '#7c3f2a');  // óxido inferior
    for (const sx of [-1.02, -0.34, 0.34, 1.02]) bx(g, 1.85 + sx, 1.92, -1.05, 0.58, 0.42, 0.02, '#24282c');

    // Ala lateral blanca baja extendiéndose hacia el oeste (-X) a lo largo de la esquina SE
    bx(g, 1.60, 0, -14.8, 3.40, 2.65, 11.5, '#e2e0da');
    for (const wz of [-10.8, -13.4, -16.8]) bx(g, -0.12, 1.15, wz, 0.06, 0.95, 1.15, '#465056');

    addCol(X_SFW - 20.5, zS - 3.6, X_SFW - 1.2, zS);
    mapRects.push([X_SFW - 20.5, zS - 3.6, X_SFW - 1.2, zS, '#b8b4ac']);

    // Cartel azul nomenclador "Santa Fe 600 / 700" en la esquina SE (x = -202.2, z = 31.8)
    const sg = group(-202.2, 31.8, 0.35);
    poleIn(sg, [0, 0.20, 0], [0, 2.55, 0], 0.032, '#2b3440');
    signIn(sg, 0, 2.38, 0.04, 0.92, 0.28, 'Santa Fe 600-700', '#163a70', '#ffffff', 0);
    signIn(sg, 0, 2.38, -0.04, 0.92, 0.28, 'Santa Fe 600-700', '#163a70', '#ffffff', Math.PI);
    poleIn(group(-204.2, 29.0, 0), [0, 0.20, 0], [0, 6.80, 0], 0.09, '#7a7268');
  }

  // ---- ÁRBOLES DE VEREDA SOBRE SANTA FE OESTE (alineados contra el cordón x = -200.12) ----
  if (ctx.addTree) {
    const sfwTrees = [-38.2, -34.2, -31.2, -28.2, -24.5, -18.8, -13.5, -7.8, -1.8, 5.2, 8.8, 11.8, 22.8, 30.8];
    for (const tz of sfwTrees) {
      ctx.addTree(-200.12, tz, 0.90, false, ['#4c7b30', '#588838', '#45722b']);
    }
  }
}
