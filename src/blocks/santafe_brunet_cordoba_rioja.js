// Manzana (3, 6): Santa Fe / Dr. Brunet / Córdoba / La Rioja
// Esquina NE (Córdoba × Dr. Brunet): histórico edificio "LA IMPERIAL" (ochava, ladrillo visto en PB,
// persianas metálicas blancas, marquesina perimetral, letras corpóreas 3D, planta alta revocada y local abierto al oeste).
export function buildSantaFeBrunetCordobaRioja(ctx) {
  const {
    THREE, lam, group, bx, poleIn, extrudePoly,
    flat, addCol, addColOBB, signIn, plazaRects, mapRects, mapLabels,
  } = ctx;

  // Excluir relleno automático en toda la cuadra norte (Dr. Brunet sur: La Imperial hasta esquina Santa Fe)
  plazaRects.push([-187.5, -40.0, -105.0, -28.0]);
  plazaRects.push([-187.5, -40.0, -176.0, -23.8]);

  // Texturas procedurales compartidas (fusionadas por mergeStaticMeshes)
  const makeBrickTex = () => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#c8bfb2'; c.fillRect(0, 0, 256, 256);
    const cols = ['#b85c42', '#c3664a', '#a95139', '#bd6046', '#b0553c'];
    const rows = 16, bw = 32, bh = 16;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let x = -bw; x < 256 + bw; x += bw) {
        c.fillStyle = cols[(r * 7 + ((x / bw) | 0) * 13 + 99) % cols.length];
        c.fillRect(x + off + 1, r * bh + 1, bw - 2, bh - 2);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const makePlasterTex = () => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#d3d0c7'; c.fillRect(0, 0, 512, 256);
    const grd = c.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, 'rgba(92, 94, 84, 0.34)');
    grd.addColorStop(0.45, 'rgba(130, 128, 118, 0.14)');
    grd.addColorStop(1, 'rgba(110, 108, 100, 0.08)');
    c.fillStyle = grd; c.fillRect(0, 0, 512, 256);
    let sd = 413;
    const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 180; i++) {
      const x = rn() * 512, y = rn() * 190, rx = 8 + rn() * 34, ry = 10 + rn() * 44;
      c.fillStyle = `rgba(${78 + ((rn() * 35) | 0)}, ${80 + ((rn() * 32) | 0)}, ${72 + ((rn() * 26) | 0)}, ${(0.04 + rn() * 0.10).toFixed(3)})`;
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const makeShutterTex = () => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#ecece8'; c.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 6) {
      c.fillStyle = '#f6f6f2'; c.fillRect(0, y, 128, 2);
      c.fillStyle = '#d3d3ce'; c.fillRect(0, y + 3, 128, 2);
      c.fillStyle = '#bdbdb7'; c.fillRect(0, y + 5, 128, 1);
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const brickTex = makeBrickTex();
  const plasterTex = makePlasterTex();
  const shutterTex = makeShutterTex();
  const brickMat = (rx = 1, ry = 1) => {
    const t = brickTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return lam({ map: t });
  };
  const plasterMat = (rx = 1, ry = 1) => {
    const t = plasterTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return lam({ map: t });
  };
  const shutterMat = lam({ map: shutterTex });

  const ZOC = '#b5b1a6';
  const BRK_COL = '#b85c42';
  const BRK_DARK = '#8e422e';
  const PLASTER_COL = '#ccc9bf';
  const TRIM_CONC = '#9f9c92';
  const STEEL = '#545c63';
  const GLASS_UP = '#6e7e7d';
  const GLASS_SHOP = '#2c363e';
  const WHITE = '#f0efe9';
  const ROOF = '#6e6c66';

  // Dimensiones reales ajustadas a Street View (21.0 m sobre Dr. Brunet × 10.7 m sobre Córdoba)
  const X_E = -105.5, X_W = -126.5, Z_N = -39.5, Z_S = -28.8, CH = 3.0;
  const X_CH = X_E - CH;   // -108.5
  const Z_CH = Z_N + CH;   // -36.5
  const X_SPLIT = -120.6;  // junta vertical donde sube levemente el parapeto del local oeste
  const H_MAIN = 6.65, H_WEST = 6.90;

  // ---- 1) Vereda de baldosas y franjas de pasto (sin invadir calzada, cerrando el triángulo de la ochava) ----
  flat.rect(X_W, Z_N - 3.5, X_E + 3.5, Z_N, .204, '#cbc5b8');          // vereda Dr. Brunet
  flat.rect(X_E, Z_N, X_E + 3.5, Z_S, .204, '#cbc5b8');                 // vereda Córdoba
  flat.rect(X_CH, Z_N, X_E, Z_CH, .204, '#cbc5b8');                     // triángulo pavimentado delante de la ochava NE
  // Franjas de pasto junto al cordón (dejando la ochava y la entrada del portón Bay 4 libres)
  flat.rect(X_W + 0.4, Z_N - 3.42, -120.4, Z_N - 2.32, .208, '#6b9440');
  flat.rect(-117.2, Z_N - 3.42, X_CH - 0.3, Z_N - 2.32, .208, '#6b9440');
  flat.rect(X_E + 2.32, Z_CH + 0.5, X_E + 3.42, Z_S - 0.25, .208, '#6b9440');

  // ---- 2) Volúmenes estructurales base (dos bloques con ochava NE + parapetos y azotea) ----
  const mainPoly = [[X_SPLIT, Z_N], [X_CH, Z_N], [X_E, Z_CH], [X_E, Z_S], [X_SPLIT, Z_S]];
  const westPoly = [[X_W, Z_N], [X_SPLIT, Z_N], [X_SPLIT, Z_S], [X_W, Z_S]];

  extrudePoly(mainPoly, 0, H_MAIN, PLASTER_COL);
  extrudePoly(westPoly, 0, H_WEST, '#d3d0c8');

  extrudePoly(mainPoly, H_MAIN + 0.015, 0.13, TRIM_CONC);
  extrudePoly(westPoly, H_WEST + 0.015, 0.13, TRIM_CONC);

  const gRoof = group(0, 0);
  bx(gRoof, (X_SPLIT + X_CH) / 2, H_MAIN + 0.15, (Z_N + Z_S) / 2, (X_CH - X_SPLIT) - 0.7, 0.04, (Z_S - Z_N) - 0.7, ROOF);
  bx(gRoof, (X_W + X_SPLIT) / 2, H_WEST + 0.15, (Z_N + Z_S) / 2, (X_SPLIT - X_W) - 0.7, 0.04, (Z_S - Z_N) - 0.7, ROOF);

  // Helper: letras corpóreas 3D metálicas con separadores a la pared (cero Z-fighting, fusionables)
  const add3DLetters = (g, text, cx, y0, zFront, h = 0.44, depth = 0.085) => {
    const t = h * 0.145;
    const faceCol = '#d7dce0', sideCol = '#474d53';
    const widths = { I: 0.28, L: 0.56, M: 0.78, ' ': 0.36 };
    const gap = h * 0.16;
    const chars = [...text];
    let totalW = 0;
    for (let i = 0; i < chars.length; i++) {
      totalW += h * (widths[chars[i]] || 0.62) + (i ? gap : 0);
    }
    const bar = (x, yb, w, hh, rz = 0) => {
      // Fondo oscuro levemente más profundo para dar canto/sombra metálica
      bx(g, x, yb, zFront - depth * 0.55, w + 0.008, hh + 0.008, depth * 0.7, sideCol, 0, rz);
      bx(g, x, yb, zFront, w, hh, depth * 0.55, faceCol, 0, rz);
    };
    const diag = (x0, yA, x1, yB) => {
      const dx = x1 - x0, dy = yB - yA, len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) - Math.PI / 2;
      const mx = (x0 + x1) / 2, my = (yA + yB) / 2;
      const d = new THREE.Mesh(new THREE.BoxGeometry(t, len, depth * 0.55), lam({ color: faceCol }));
      d.position.set(mx, my, zFront); d.rotation.z = ang; d.castShadow = true; g.add(d);
      const b = new THREE.Mesh(new THREE.BoxGeometry(t + 0.008, len + 0.008, depth * 0.65), lam({ color: sideCol }));
      b.position.set(mx, my, zFront - depth * 0.52); b.rotation.z = ang; g.add(b);
    };
    let curX = cx - totalW / 2;
    for (const ch of chars) {
      const w = h * (widths[ch] || 0.62);
      const xL = curX + t / 2, xR = curX + w - t / 2, xM = curX + w / 2;
      if (ch === 'L') {
        bar(xL, y0, t, h);
        bar(xM, y0, w, t);
      } else if (ch === 'A') {
        diag(xL, y0, xM, y0 + h);
        diag(xR, y0, xM, y0 + h);
        bar(xM, y0 + h * 0.34, w * 0.58, t);
      } else if (ch === 'I') {
        bar(xM, y0, t * 1.1, h);
      } else if (ch === 'M') {
        bar(xL, y0, t, h);
        bar(xR, y0, t, h);
        diag(xL + t * 0.25, y0 + h - t * 0.3, xM, y0 + h * 0.36);
        diag(xR - t * 0.25, y0 + h - t * 0.3, xM, y0 + h * 0.36);
      } else if (ch === 'P') {
        bar(xL, y0, t, h);
        bar(xM, y0 + h - t, w, t);
        bar(xM, y0 + h * 0.48, w, t);
        bar(xR, y0 + h * 0.48, t, h * 0.52);
      } else if (ch === 'E') {
        bar(xL, y0, t, h);
        bar(xM, y0 + h - t, w, t);
        bar(xM - w * 0.06, y0 + h * 0.46, w * 0.86, t);
        bar(xM, y0, w, t);
      } else if (ch === 'R') {
        bar(xL, y0, t, h);
        bar(xM, y0 + h - t, w, t);
        bar(xM, y0 + h * 0.48, w, t);
        bar(xR, y0 + h * 0.48, t, h * 0.52);
        diag(xM + t * 0.1, y0 + h * 0.48, xR, y0);
      }
      curX += w + gap;
    }
  };

  // Helper: ventanal metálico industrial de planta alta
  const addUpperWin = (g, cx, y0, w, h, zOff = 0.045) => {
    bx(g, cx, y0, zOff, w + 0.12, h + 0.10, 0.075, '#4a5056');
    bx(g, cx, y0 + 0.05, zOff + 0.015, w, h, 0.045, GLASS_UP);
    for (let k = 1; k <= 3; k++) {
      bx(g, cx, y0 + 0.05 + (h * k) / 4, zOff + 0.04, w, 0.028, 0.03, STEEL);
    }
    for (let k = 1; k <= 4; k++) {
      bx(g, cx - w / 2 + (w * k) / 5, y0 + 0.05, zOff + 0.04, 0.028, h, 0.03, STEEL);
    }
    bx(g, cx, y0 - 0.055, zOff + 0.045, w + 0.20, 0.07, 0.12, TRIM_CONC);
    bx(g, cx, y0 + h + 0.085, zOff + 0.065, w + 0.28, 0.09, 0.17, TRIM_CONC);
  };

  const addPanel = (g, cx, cy, zOff, w, h, mat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(cx, cy, zOff);
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  const addShutterBay = (g, cx, w, fullDown = false) => {
    const yBot = fullDown ? 0.08 : 0.62;
    const hSh = 2.94 - yBot;
    if (!fullDown) bx(g, cx, 0, 0.04, w + 0.10, 0.62, 0.075, ZOC);
    bx(g, cx, 2.92, 0.05, w + 0.08, 0.07, 0.08, '#7a7d7e');
    bx(g, cx - w / 2 - 0.025, yBot, 0.048, 0.05, hSh, 0.075, '#96999a');
    bx(g, cx + w / 2 + 0.025, yBot, 0.048, 0.05, hSh, 0.075, '#96999a');
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w, hSh), shutterMat);
    sh.position.set(cx, yBot + hSh / 2, 0.052);
    sh.receiveShadow = true;
    g.add(sh);
    bx(g, cx, yBot, 0.062, w, 0.08, 0.028, '#b8bbb8');
  };

  const addMarqueeStrip = (g, cx, len, overhang = 0.50) => {
    bx(g, cx, 3.12, overhang / 2 + 0.02, len, 0.20, overhang, BRK_COL);
    bx(g, cx, 3.10, overhang / 2 + 0.02, len - 0.02, 0.028, overhang - 0.04, '#e2ddd2');
    bx(g, cx, 3.32, overhang / 2 + 0.02, len + 0.02, 0.04, overhang + 0.04, BRK_DARK);
    bx(g, cx, 3.36, 0.035, len, 0.26, 0.055, BRK_DARK);
    const nV = Math.max(2, Math.floor(len / 0.75));
    for (let k = 0; k < nV; k++) {
      const vx = cx - len / 2 + (k + 0.5) * (len / nV);
      bx(g, vx, 3.40, 0.068, (len / nV) * 0.62, 0.16, 0.028, '#3b241c');
    }
  };

  // ---- 3) FACHADA OCHAVA (esquina NE: ancho 4.24 m, ry = +3π/4) ----
  {
    const W_CH = Math.hypot(CH, CH);   // 4.243 m
    const g = group((X_CH + X_E) / 2, (Z_N + Z_CH) / 2, Math.PI * 0.75);
    addPanel(g, 0, 5.05, 0.032, W_CH - 0.06, 3.18, plasterMat(1.0, 1.0));
    addPanel(g, 0, 1.84, 0.032, W_CH - 0.06, 2.52, brickMat(1.7, 1.3));
    bx(g, -W_CH / 2 + 0.22, 0, 0.04, 0.44, 3.12, 0.08, BRK_COL);
    bx(g,  W_CH / 2 - 0.22, 0, 0.04, 0.44, 3.12, 0.08, BRK_COL);
    bx(g, -W_CH / 2 + 0.22, 0, 0.052, 0.46, 0.62, 0.08, ZOC);
    bx(g,  W_CH / 2 - 0.22, 0, 0.052, 0.46, 0.62, 0.08, ZOC);
    addShutterBay(g, 0, W_CH - 0.98, true);
    addMarqueeStrip(g, 0, W_CH + 0.36, 0.54);
    // Letras corpóreas 3D "LA IMPERIAL" sobre la ochava
    add3DLetters(g, 'LA IMPERIAL', 0, 3.84, 0.115, 0.43, 0.085);
    // Ménsulas metálicas de cables a ambos costados
    for (const sx of [-1.86, 1.86]) {
      poleIn(g, [sx, 4.10, 0.03], [sx * 1.04, 4.30, 0.48], 0.02, '#34383c');
      poleIn(g, [sx, 3.90, 0.03], [sx * 1.03, 4.18, 0.36], 0.016, '#34383c');
    }
    addUpperWin(g, 0, 4.68, 2.05, 1.02, 0.045);
  }

  // ---- 4) FACHADA CÓRDOBA (x = -105.5, mirando +X, z = -36.5 .. -28.8, largo = 7.7 m) ----
  {
    const LEN = Z_S - Z_CH;   // 7.7 m
    const g = group(X_E, Z_CH, Math.PI / 2);
    const cx = -LEN / 2;
    addPanel(g, cx, 5.05, 0.032, LEN - 0.06, 3.18, plasterMat(1.8, 1.0));
    addPanel(g, cx, 1.84, 0.032, LEN - 0.06, 2.52, brickMat(3.0, 1.3));
    bx(g, cx, 0, 0.042, LEN, 0.62, 0.075, ZOC);
    bx(g, -0.45, 0.62, 0.042, 0.90, 2.50, 0.075, BRK_COL);
    bx(g, -LEN + 0.60, 0.62, 0.042, 1.20, 2.50, 0.075, BRK_COL);
    addShutterBay(g, cx + 0.12, 4.55, false);
    // Toldo beige arrollado sobre la persiana de Córdoba
    bx(g, cx + 0.12, 2.90, 0.14, 4.65, 0.18, 0.20, '#d9cdb8');
    bx(g, cx + 0.12, 2.78, 0.22, 4.62, 0.14, 0.035, '#cfc1a8');
    signIn(g, 'La Imperial', cx + 0.12, 2.85, 0.255, 1.0, 0.20, '#cfc1a8', '#2a4a2a', 0);
    addMarqueeStrip(g, cx, LEN + 0.18, 0.50);
    addUpperWin(g, cx + 0.18, 4.68, 2.25, 1.05, 0.045);
    bx(g, -LEN + 0.07, 0, 0.048, 0.14, H_MAIN, 0.075, '#9b988e');
  }

  // ---- 5) FACHADA DR. BRUNET (z = -39.5, mirando -Z, x = -108.5 .. -126.5, largo = 18.0 m) ----
  {
    const LEN = X_CH - X_W;       // 18.0 m
    const SPLIT_L = X_CH - X_SPLIT;   // 12.1 m
    const g = group(X_CH, Z_N, Math.PI);

    addPanel(g, SPLIT_L / 2, 5.05, 0.032, SPLIT_L - 0.08, 3.18, plasterMat(2.8, 1.0));
    addPanel(g, SPLIT_L + (LEN - SPLIT_L) / 2, 5.18, 0.038, (LEN - SPLIT_L) - 0.08, 3.44, plasterMat(1.4, 1.05));
    bx(g, SPLIT_L, 3.35, 0.052, 0.09, H_WEST - 3.35, 0.075, '#959288');

    addPanel(g, LEN / 2, 1.84, 0.032, LEN - 0.08, 2.52, brickMat(7.0, 1.3));
    addMarqueeStrip(g, LEN / 2, LEN + 0.18, 0.50);

    // Pilastras de ladrillo visto + zócalo entre los 5 vanos principales
    const piers = [0.28, 3.22, 6.26, 9.30, 12.58, 16.62, 17.78];
    const pWids = [0.56, 0.54, 0.54, 0.54, 1.12, 0.48, 0.44];
    for (let i = 0; i < piers.length; i++) {
      bx(g, piers[i], 0.62, 0.042, pWids[i], 2.50, 0.075, BRK_COL);
      bx(g, piers[i], 0, 0.046, pWids[i] + 0.03, 0.62, 0.08, ZOC);
    }

    // Bays 1, 2 y 3: persianas metálicas blancas con zócalo + ventanales superiores
    for (const bxC of [1.75, 4.74, 7.78]) {
      addShutterBay(g, bxC, 2.46, false);
      addUpperWin(g, bxC, 4.68, 1.85, 1.04, 0.045);
    }

    // Bay 4 (portón/persiana hasta el piso + toldo blanco)
    addShutterBay(g, 10.78, 2.38, true);
    bx(g, 10.78, 2.94, 0.12, 2.48, 0.14, 0.18, '#ebeae4');
    addUpperWin(g, 10.78, 4.68, 1.92, 1.04, 0.045);

    // Pilar entre Bay 4 y Bay 5: escudo y "MARIBEL"
    signIn(g, 'MARIBEL', 12.58, 2.08, 0.088, 0.85, 0.18, BRK_COL, '#2d1c16', 0);
    const crest = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), lam({ color: '#e8e2d4' }));
    crest.position.set(12.58, 2.40, 0.088);
    g.add(crest);

    // Bay 5 (vidriera abierta con carpintería blanca de 4 hojas y exhibidor interior cálido)
    {
      const cx = 14.76, w = 3.16;
      bx(g, cx, 2.42, 0.055, w, 0.50, 0.075, '#e8e8e4');
      bx(g, cx, 0.08, 0.035, w, 2.34, 0.04, GLASS_SHOP);
      const shopGlow = lam({ color: '#ffecd0', emissive: '#ffcf88', emissiveIntensity: 0.45 });
      (ctx.warmBulbMats ||= []).push(shopGlow);
      const glowBar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.35, 0.07, 0.045), shopGlow);
      glowBar.position.set(cx, 2.30, 0.058);
      g.add(glowBar);
      for (const sx of [-1.0, -0.32, 0.36, 1.02]) {
        bx(g, cx + sx, 0.16, 0.06, 0.30, 1.22, 0.028, sx < 0 ? '#5c4b3f' : '#c8c4b8');
      }
      bx(g, cx, 0.08, 0.072, w + 0.06, 0.20, 0.045, WHITE);
      bx(g, cx, 2.36, 0.072, w + 0.06, 0.08, 0.045, WHITE);
      bx(g, cx, 1.38, 0.072, w, 0.06, 0.04, WHITE);
      for (let k = 0; k <= 4; k++) {
        bx(g, cx - w / 2 + (w * k) / 4, 0.08, 0.072, 0.065, 2.34, 0.045, WHITE);
      }
      addUpperWin(g, cx, 4.74, 2.35, 1.08, 0.048);
    }

    // Bay 6 (extremo oeste: puerta de madera rojiza con numeración)
    bx(g, 17.20, 0.08, 0.048, 0.80, 2.12, 0.075, '#5a2a1e');
    bx(g, 17.20, 0.08, 0.066, 0.68, 2.02, 0.055, '#7a3424');
    bx(g, 17.48, 1.02, 0.10, 0.05, 0.10, 0.035, '#d8c59a');
    bx(g, 16.65, 1.92, 0.088, 0.16, 0.10, 0.02, '#1f4d8a');
  }

  // ---- 6) Colisiones precisas (2 AABBs + OBB de ochava) ----
  addCol(X_W, Z_N, X_CH, Z_S);
  addCol(X_CH, Z_CH, X_E, Z_S);
  addColOBB((X_CH + X_E) / 2 - 0.5, (Z_N + Z_CH) / 2 + 0.5, 2.05, 1.0, Math.PI * 0.75);

  // ---- 7) Registro en minimapa y mapa grande (La Imperial) ----
  mapRects.push([X_W, Z_N, X_E, Z_S, BRK_COL]);
  mapLabels.push([-115, -34, 'La Imperial']);

  // =========================================================================
  // TRAMO OESTE SOBRE DR. BRUNET (x = -126.5 .. -158.8, mirando -Z)
  // =========================================================================

  // ---- CASA 1 (x = -126.5 .. -135.5, 2 plantas crema moderna con portón de madera + pasillo verde menta -135.5..-137.0) ----
  {
    const xE = -126.5, xW = -135.5, W = xE - xW, D = 10.4, H = 6.20;
    const g = group(xE, Z_N, Math.PI);   // local +X va hacia -X (oeste), +Z hacia -Z (calle)
    const CREM = '#e4ddd0', CREM2 = '#d4cbbd', WOOD_G = '#7d5031';

    // Vereda de baldosas + pasto + entrada vehicular hormigón frente al garaje (x = -132.0 .. -135.2)
    flat.rect(-137.0, Z_N - 3.5, xE, Z_N, .204, '#cbc5b8');
    flat.rect(-131.6, Z_N - 3.42, xE - 0.2, Z_N - 2.32, .208, '#6b9440');
    flat.rect(-135.2, Z_N - 3.48, -131.8, Z_N - 2.22, .214, '#c4bfb4');

    // Volumen 2 plantas (PB retranqueada 0.75 m en lado este para galería/porche)
    bx(g, W / 2, 0, -D / 2 - 0.35, W, 3.10, D - 0.70, CREM);          // cuerpo PB
    bx(g, 7.10, 0, -0.35, 3.80, 3.10, 0.70, CREM);                     // frente garaje al ras de línea municipal
    bx(g, 0.28, 0, -0.35, 0.56, 3.10, 0.70, CREM);                     // pilar este del porche
    bx(g, 5.15, 0, -0.35, 0.45, 3.10, 0.70, CREM);                     // pilar central entre porche y garaje
    bx(g, W / 2, 3.10, -D / 2, W, H - 3.10, D, CREM);                  // planta alta completa en voladizo
    bx(g, W / 2, 3.06, 0.04, W + 0.04, 0.14, 0.10, CREM2);             // faja/moldura entre plantas
    bx(g, W / 2, H - 0.12, 0.04, W + 0.06, 0.16, 0.12, CREM2);         // cornisa superior
    bx(g, W / 2, H + 0.01, -D / 2, W - 0.4, 0.05, D - 0.4, ROOF);

    // PB Este: ventana horizontal con reja de barrotes horizontales grises + puerta entrada en el rincón
    bx(g, 2.35, 0.95, -0.68, 2.35, 1.55, 0.06, '#363d42');
    bx(g, 2.35, 0.95, -0.64, 2.42, 0.06, 0.09, WHITE);
    bx(g, 2.35, 2.46, -0.64, 2.42, 0.06, 0.09, WHITE);
    for (let k = 0; k <= 10; k++) {
      bx(g, 2.35, 1.02 + k * 0.14, -0.62, 2.32, 0.022, 0.03, '#72787e');
    }
    // Puerta de madera en el hueco del porche
    bx(g, 4.35, 0.04, -0.66, 0.96, 2.25, 0.08, '#734a2d');

    // PB Oeste: portón de madera con paños horizontales y 2 manijas verticales plateadas
    bx(g, 7.10, 0.04, 0.02, 2.90, 2.45, 0.08, '#4e311d');
    bx(g, 7.10, 0.04, 0.05, 2.76, 2.36, 0.06, WOOD_G);
    bx(g, 7.10, 0.04, 0.085, 0.03, 2.36, 0.02, '#422817');             // división central
    for (let k = 1; k <= 5; k++) {
      bx(g, 7.10, 0.04 + k * 0.39, 0.085, 2.74, 0.022, 0.018, '#b8b4aa');
    }
    for (const sx of [-0.14, 0.14]) bx(g, 7.10 + sx, 0.96, 0.105, 0.032, 0.56, 0.028, '#cfd4d8');

    // PA: dos ventanas horizontales de aluminio blanco con taparrollo
    for (const wx of [2.55, 7.10]) {
      bx(g, wx, 4.15, 0.03, 2.35, 1.18, 0.06, '#38444d');
      bx(g, wx, 4.15, 0.055, 2.42, 0.06, 0.08, WHITE);
      bx(g, wx, 5.28, 0.055, 2.42, 0.06, 0.08, WHITE);
      bx(g, wx, 4.15, 0.055, 0.06, 1.18, 0.08, WHITE);
      bx(g, wx - 1.18, 4.15, 0.055, 0.06, 1.18, 0.08, WHITE);
      bx(g, wx + 1.18, 4.15, 0.055, 0.06, 1.18, 0.08, WHITE);
      bx(g, wx, 5.34, 0.05, 2.44, 0.28, 0.08, '#eceae2');              // taparrollo
    }

    // Dos cestos de basura en la vereda (uno blanco y uno negro)
    poleIn(g, [3.8, 0, 2.05], [3.8, 1.15, 2.05], 0.028, '#464a4e');
    bx(g, 3.55, 0.85, 2.05, 0.32, 0.42, 0.28, '#ecece6');
    bx(g, 4.05, 0.85, 2.05, 0.32, 0.42, 0.28, '#2b2e32');

    // Pasillo lateral verde menta con puerta blanca y maceta (lx = 9.0 .. 10.5, x = -135.5 .. -137.0)
    const MINT = '#6eb574';
    bx(g, 9.75, 0, -2.5, 1.50, 2.85, 5.0, '#d6d4cc');                  // fondo pasillo
    bx(g, 9.16, 0, -0.25, 0.32, 2.80, 0.55, MINT);                     // jamba verde este
    bx(g, 10.34, 0, -0.25, 0.32, 2.80, 0.55, MINT);                    // jamba verde oeste
    bx(g, 9.75, 2.52, -0.25, 1.50, 0.32, 0.58, MINT);                  // dintel verde menta
    bx(g, 9.75, 0.04, -0.35, 0.92, 2.38, 0.06, WHITE);                 // puerta blanca
    bx(g, 9.75, 1.55, -0.32, 0.72, 0.68, 0.04, '#8fa3ad');             // vidrios superiores puerta
    // Maceta terracota con plantita
    bx(g, 9.25, 0.04, 0.22, 0.30, 0.34, 0.30, '#b55a3c');
    bx(g, 9.25, 0.38, 0.22, 0.42, 0.62, 0.38, '#3f6e32');

    addCol(-137.0, Z_N, xE, Z_N + D);
    mapRects.push([-137.0, Z_N, xE, Z_N + D, CREM]);
  }

  // ---- CASA 2 (x = -137.0 .. -147.8: casa blanca baja 6.6 m + garaje blanco más alto 4.2 m con 4 ventanitas) ----
  {
    const xE = -137.0, xMid = -143.6, xW = -147.8;
    const W1 = xE - xMid, W2 = xMid - xW, D = 9.8, H1 = 3.65, H2 = 4.65;
    const g = group(xE, Z_N, Math.PI);
    const WHT = '#ebe9e2', WHT2 = '#d4d1c8', GRY = '#b4b2aa';

    // Vereda + franjas de pasto + entrada vehicular hormigón frente al garaje (x = -144.0 .. -147.6)
    flat.rect(xW, Z_N - 3.5, xE, Z_N, .204, '#cbc5b8');
    flat.rect(xMid + 0.2, Z_N - 3.42, xE - 0.2, Z_N - 2.32, .208, '#6b9440');
    flat.rect(xW + 0.1, Z_N - 3.48, xMid - 0.1, Z_N - 2.22, .214, '#c4bfb4');

    // Parte este: casa blanca baja simétrica
    bx(g, W1 / 2, 0, -D / 2, W1, H1, D, WHT);
    bx(g, W1 / 2, 0, 0.03, W1, 0.88, 0.06, '#dedcd4');                 // zócalo revocado
    bx(g, W1 / 2, 0.88, 0.04, W1 + 0.02, 0.07, 0.08, GRY);             // filete de zócalo
    bx(g, W1 / 2, H1 - 0.22, 0.04, W1 + 0.04, 0.10, 0.10, GRY);        // cornisa
    bx(g, W1 / 2, H1 + 0.01, -D / 2, W1 - 0.4, 0.04, D - 0.4, ROOF);

    // 2 ventanas con persiana enrollable blanca + puerta central gris/vidrio
    for (const wx of [1.75, 4.95]) {
      bx(g, wx, 1.10, 0.03, 1.85, 1.28, 0.06, '#908d84');
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.20), shutterMat);
      sh.position.set(wx, 1.74, 0.068); g.add(sh);
      bx(g, wx, 1.06, 0.05, 1.98, 0.07, 0.12, WHT2);                   // alfeizar
    }
    bx(g, 3.35, 0.04, 0.03, 0.92, 2.32, 0.06, '#7a7e7e');              // marco puerta central
    bx(g, 3.35, 0.06, 0.055, 0.82, 2.24, 0.04, '#b8bcb8');             // hoja
    bx(g, 3.35, 1.45, 0.078, 0.56, 0.72, 0.02, '#5a666b');             // vidrio superior

    // Tanque de agua negro sobre la azotea (visible en Street View)
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.95, 10), lam({ color: '#26292d' }));
    tk.position.set(2.4, H1 + 0.65, -3.8); g.add(tk);

    // Parte oeste: garaje blanco más alto con portón blanco y 4 ventanitas horizontales arriba
    const gx = W1 + W2 / 2;
    bx(g, gx, 0, -D / 2, W2, H2, D, '#f0eee8');
    bx(g, gx, H2 - 0.16, 0.04, W2 + 0.04, 0.12, 0.10, GRY);
    bx(g, gx, H2 + 0.01, -D / 2, W2 - 0.4, 0.04, D - 0.4, ROOF);
    // Portón blanco con 4 paños vidriados oscuros en la parte superior
    bx(g, gx, 0.04, 0.03, 3.25, 2.48, 0.06, '#d8d8d4');
    bx(g, gx, 0.04, 0.055, 3.12, 2.40, 0.04, '#f4f4f0');
    for (let k = 0; k < 4; k++) {
      bx(g, gx - 1.12 + k * 0.75, 2.08, 0.08, 0.56, 0.24, 0.025, '#343b40');
    }

    addCol(xW, Z_N, xE, Z_N + D);
    mapRects.push([xW, Z_N, xE, Z_N + D, WHT]);
  }

  // ---- CASA 3 (x = -147.8 .. -156.5: casa crema clásica con celosías oscuras, puertas de madera y bicis + portón negro -156.5..-158.8) ----
  {
    const xE = -147.8, xW = -156.5, W = xE - xW, D = 9.6, H = 3.95;
    const g = group(xE, Z_N, Math.PI);
    const CREM = '#e6d5bc', CREM_TOP = '#d8c5a8', SHUT_DK = '#33383a', WOOD_D = '#9b643b';

    // Vereda + pasto + entrada vehicular del portón negro (x = -156.5 .. -158.8)
    flat.rect(-158.8, Z_N - 3.5, xE, Z_N, .204, '#cbc5b8');
    flat.rect(xW + 0.2, Z_N - 3.42, xE - 0.2, Z_N - 2.32, .208, '#6b9440');
    flat.rect(-158.8, Z_N - 3.48, xW, Z_N - 2.22, .214, '#c4bfb4');

    // Cuerpo principal crema
    bx(g, W / 2, 0, -D / 2, W, H, D, CREM);
    bx(g, W / 2, H - 0.14, 0.04, W + 0.04, 0.12, 0.09, CREM_TOP);
    bx(g, W / 2, H + 0.01, -D / 2, W - 0.4, 0.04, D - 0.4, ROOF);

    // 1) Ventana-puerta este con celosías negras abiertas a ambos lados (lx = 1.45)
    bx(g, 1.45, 0.42, 0.03, 0.96, 2.36, 0.06, WOOD_D);
    bx(g, 1.45, 0.56, 0.055, 0.78, 1.98, 0.04, '#6b4830');
    bx(g, 0.72, 0.42, 0.065, 0.46, 2.36, 0.04, SHUT_DK);
    bx(g, 2.18, 0.42, 0.065, 0.46, 2.36, 0.04, SHUT_DK);

    // 2) Puerta principal alta de madera natural (lx = 3.75) + farolito
    bx(g, 3.75, 0.04, 0.03, 1.06, 2.74, 0.06, '#5c3820');
    bx(g, 3.75, 0.04, 0.055, 0.92, 2.66, 0.04, WOOD_D);
    bx(g, 4.46, 2.15, 0.10, 0.14, 0.24, 0.14, '#2a2d30');              // farolito de pared

    // 3) Puerta-vidriera de madera con reja negra (lx = 5.45)
    bx(g, 5.45, 0.04, 0.03, 1.12, 2.74, 0.06, WOOD_D);
    bx(g, 5.45, 0.95, 0.055, 0.94, 1.72, 0.04, '#889aa3');
    for (let k = -2; k <= 2; k++) bx(g, 5.45 + k * 0.20, 0.95, 0.08, 0.022, 1.72, 0.02, '#2a2e32');
    for (let k = 0; k <= 3; k++) bx(g, 5.45, 1.05 + k * 0.52, 0.08, 0.96, 0.022, 0.02, '#2a2e32');

    // 4) Ventana oeste con celosías negras abiertas (lx = 7.20)
    bx(g, 7.20, 0.42, 0.03, 0.96, 2.36, 0.06, '#889aa3');
    bx(g, 6.47, 0.42, 0.065, 0.46, 2.36, 0.04, SHUT_DK);
    bx(g, 7.93, 0.42, 0.065, 0.46, 2.36, 0.04, SHUT_DK);

    // Bicicletas estacionadas en la vereda (detalle característico de la cuadra)
    const addParkedBike = (bx0, bz0, ry, frameCol, basket = false) => {
      const bg = new THREE.Group();
      bg.position.set(bx0, 0.21, bz0); bg.rotation.y = ry;
      const wGeo = new THREE.TorusGeometry(0.28, 0.028, 5, 12);
      const wMat = lam({ color: '#26292c' });
      for (const wx of [-0.46, 0.46]) {
        const w = new THREE.Mesh(wGeo, wMat); w.position.set(wx, 0.30, 0); bg.add(w);
      }
      poleIn(bg, [-0.46, 0.30, 0], [-0.08, 0.66, 0], 0.02, frameCol);
      poleIn(bg, [-0.08, 0.66, 0], [0.34, 0.68, 0], 0.02, frameCol);
      poleIn(bg, [0.46, 0.30, 0], [0.30, 0.88, 0], 0.02, frameCol);
      poleIn(bg, [0.30, 0.88, -0.22], [0.30, 0.88, 0.22], 0.018, '#cfd4d8');  // manubrio
      bx(bg, -0.10, 0.72, 0, 0.20, 0.05, 0.11, '#222426');                     // asiento
      if (basket) bx(bg, 0.46, 0.66, 0, 0.22, 0.20, 0.28, '#c8a674');          // canasto mimbre
      g.add(bg);
    };
    addParkedBike(1.10, 1.35, 0.25, '#2b5e4e', true);
    addParkedBike(2.25, 1.05, -0.18, '#9e2e2a', false);
    addParkedBike(3.05, 1.55, 0.45, '#3b7a68', true);
    addParkedBike(7.05, 0.85, 0.08, '#2f3438', true);

    // Portón negro de chapa al oeste (lx = 8.70 .. 11.00, x = -156.5 .. -158.8)
    bx(g, 9.85, 0.04, -0.55, 2.30, 2.02, 0.08, '#34383d');
    bx(g, 9.85, 2.06, -0.55, 2.30, 0.04, 0.09, '#222528');
    bx(g, 9.85, 2.26, -0.55, 2.30, 0.025, 0.025, '#222528');           // barrote superior

    addCol(xW, Z_N, xE, Z_N + D);
    addCol(-158.8, Z_N, xW, Z_N + 1.2);
    mapRects.push([xW, Z_N, xE, Z_N + D, CREM]);
  }

  // ---- CASA 4 (x = -158.8 .. -168.6: chalet de tejas a un agua escalonado, ladrillo visto + revoque blanco y portón de madera con reja) ----
  {
    const xE = -158.8, xW = -168.6, W = xE - xW, D = 10.2;
    const g = group(xE, Z_N, Math.PI);
    const WHT = '#ece9e0', FASC = '#b7a978', WOOD_M = '#b87846', WOOD_DK = '#6e4223', TILE_C = '#9e5340', BRK_C = '#b56347';

    // Textura de tejas españolas/francesas envejecidas para el techo inclinado
    const tileTex = (() => {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      const c = cv.getContext('2d');
      c.fillStyle = '#8b4636'; c.fillRect(0, 0, 256, 256);
      const tCols = ['#a65946', '#974c3b', '#b26752', '#8e4535', '#aa604d'];
      for (let r = 0; r < 16; r++) {
        for (let k = 0; k < 16; k++) {
          c.fillStyle = tCols[(r * 5 + k * 11) % tCols.length];
          c.fillRect(k * 16 + 1, r * 16 + 1, 14, 13);
          c.fillStyle = 'rgba(42, 18, 12, 0.35)';
          c.fillRect(k * 16, r * 16 + 14, 16, 2);
          c.fillRect(k * 16 + 14, r * 16, 2, 16);
        }
      }
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3.2, 4.5);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const tileMat = lam({ map: tileTex });

    // Vereda de baldosas + pasto + entrada vehicular amplia frente al garaje (x = -164.6 .. -168.6)
    flat.rect(xW, Z_N - 3.5, xE, Z_N, .204, '#cbc5b8');
    flat.rect(-164.2, Z_N - 3.42, xE - 0.2, Z_N - 2.32, .208, '#6b9440');
    flat.rect(xW, Z_N - 3.48, -164.4, Z_N - 2.22, .214, '#d2cdc2');

    // Volúmenes base: cuerpo este blanco + nichos retranqueados + cuerpo garaje oeste en ladrillo visto
    bx(g, 2.75, 0, -D / 2, 5.50, 2.82, D, WHT);
    bx(g, 7.65, 0, -D / 2, 4.30, 2.82, D, BRK_C);
    // Cenefa beige-oliva corrida debajo de las tejas + canaleta fina oscura
    bx(g, W / 2, 2.66, 0.24, W + 0.16, 0.26, 0.54, FASC);
    bx(g, W / 2, 2.63, 0.48, W + 0.16, 0.04, 0.06, '#6a5d42');
    // Revestimiento ladrillo del garaje (oeste) y pilares de ladrillo visto
    addPanel(g, 7.65, 1.33, 0.032, 4.24, 2.64, brickMat(2.2, 1.3));
    addPanel(g, 0.90, 1.33, 0.032, 1.78, 2.64, brickMat(1.0, 1.3));
    bx(g, 0.18, 0, 0.045, 0.36, 2.66, 0.08, BRK_C);
    bx(g, 5.48, 0, 0.045, 0.44, 2.66, 0.08, BRK_C);
    bx(g, 9.62, 0, 0.045, 0.36, 2.66, 0.08, BRK_C);

    // Techos inclinados de tejas a un agua (este más bajo 2.94->4.35, oeste más empinado 2.94->5.15)
    const addSlopedRoof = (cx, w, yFront, yBack) => {
      const rise = yBack - yFront, run = D + 0.60;
      const hyp = Math.hypot(rise, run), ang = Math.atan2(rise, run);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, hyp), tileMat);
      roof.position.set(cx, (yFront + yBack) / 2, -D / 2 + 0.18);
      roof.rotation.x = ang; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
      bx(g, cx, yFront - 0.12, -D + 0.18, w - 0.06, rise + 0.12, 0.34, '#d6d2c8');
    };
    addSlopedRoof(2.75, 5.56, 2.94, 4.38);
    addSlopedRoof(7.65, 4.34, 2.94, 5.15);
    // Mojinete/tímpano blanco triangular del escalón entre ambos techos (en lx = 5.50)
    const stepShape = new THREE.Shape();
    stepShape.moveTo(0, 0); stepShape.lineTo(D, 0); stepShape.lineTo(D, 5.10 - 2.94); stepShape.closePath();
    const stepGeo = new THREE.ExtrudeGeometry(stepShape, { depth: 0.22, bevelEnabled: false });
    stepGeo.rotateY(Math.PI / 2);
    const stepMesh = new THREE.Mesh(stepGeo, lam({ color: '#ddd8ce' }));
    stepMesh.position.set(5.46, 2.92, 0.10);
    g.add(stepMesh);

    // Tanque elevado en torre metálica detrás del techo
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.90, 10), lam({ color: '#787d80' }));
    tk.position.set(8.6, 5.45, -7.8); g.add(tk);

    // Sector este (lx = 0..1.85): macetón terracota + ventana persiana madera + puerta de vidrio con reja artística negra
    bx(g, 0.28, 0.04, 0.24, 0.38, 0.38, 0.36, '#b25b3d');
    bx(g, 0.28, 0.42, 0.24, 0.56, 0.56, 0.48, '#3f6e32');
    bx(g, 0.72, 0.90, 0.04, 0.72, 1.32, 0.055, WOOD_M);
    bx(g, 1.48, 0.04, 0.04, 0.86, 2.26, 0.06, WOOD_DK);
    bx(g, 1.48, 0.04, 0.06, 0.74, 2.18, 0.04, WOOD_M);
    bx(g, 1.48, 1.15, 0.082, 0.62, 0.96, 0.02, '#465258');
    for (let k = -2; k <= 2; k++) bx(g, 1.48 + k * 0.14, 0.06, 0.095, 0.018, 2.16, 0.018, '#222528');
    for (let k = 0; k <= 4; k++) bx(g, 1.48, 0.30 + k * 0.42, 0.095, 0.74, 0.018, 0.018, '#222528');

    // Sector central blanco (lx = 1.85..5.25): chapita numeración + gran ventana con persiana de madera + cantero de ladrillo con plantas
    bx(g, 2.02, 2.02, 0.05, 0.22, 0.14, 0.02, '#9a8c74');
    bx(g, 3.12, 0.92, 0.04, 2.12, 1.36, 0.06, WOOD_DK);
    bx(g, 3.12, 0.96, 0.062, 2.00, 1.28, 0.04, WOOD_M);
    for (let k = 1; k <= 8; k++) bx(g, 3.12, 0.98 + k * 0.14, 0.084, 1.98, 0.016, 0.014, '#8b562e');
    // Cantero bajo de ladrillo visto con plantas verdes y yuca alta
    bx(g, 3.55, 0.04, 0.24, 3.35, 0.34, 0.42, BRK_C);
    bx(g, 2.85, 0.38, 0.24, 1.10, 0.38, 0.34, '#4c7536');
    bx(g, 4.75, 0.38, 0.26, 1.15, 0.95, 0.46, '#3e692f');
    bx(g, 4.95, 1.15, 0.26, 0.55, 0.75, 0.36, '#4d7c38');

    // Sector garaje oeste (lx = 5.5..9.8): puerta lateral vidriada con luz + gran portón madera con reja negra artística
    bx(g, 6.22, 0.04, 0.04, 0.88, 2.28, 0.06, WOOD_DK);
    bx(g, 6.22, 0.04, 0.06, 0.76, 2.20, 0.04, WOOD_M);
    bx(g, 6.22, 1.12, 0.082, 0.62, 1.02, 0.02, '#424c52');
    for (let k = 1; k <= 3; k++) bx(g, 6.22, 1.12 + k * 0.26, 0.095, 0.64, 0.022, 0.018, '#e8e4da');
    // Gran portón doble de madera con grilla superior de vidrios y reja artística negra
    bx(g, 8.15, 0.04, 0.04, 2.66, 2.38, 0.06, WOOD_DK);
    bx(g, 8.15, 0.04, 0.06, 2.52, 2.30, 0.04, WOOD_M);
    bx(g, 8.15, 1.24, 0.082, 2.42, 0.98, 0.025, '#3b4348');
    // Listones verticales de madera abajo + travesaños blancos en vidrios + reja negra delante
    for (let k = -5; k <= 5; k++) bx(g, 8.15 + k * 0.22, 0.08, 0.082, 0.018, 1.14, 0.015, '#86522b');
    for (let k = -3; k <= 3; k++) bx(g, 8.15 + k * 0.36, 0.06, 0.098, 0.024, 2.28, 0.02, '#222528');
    for (let k = 0; k <= 4; k++) bx(g, 8.15, 0.34 + k * 0.46, 0.098, 2.50, 0.024, 0.02, '#222528');

    addCol(xW, Z_N, xE, Z_N + D);
    mapRects.push([xW, Z_N, xE, Z_N + D, TILE_C]);
  }

  // ---- CASA 5 (x = -168.6 .. -176.6: casa crema-blanca plana con alero, reja blanca, entrada rehundida y portón blanco) ----
  {
    const xE = -168.6, xW = -176.6, W = xE - xW, D = 9.6, H = 3.55;
    const g = group(xE, Z_N, Math.PI);
    const WHT = '#e9e4d9', WHT2 = '#d4cfc4';

    // Vereda + pasto + entrada vehicular hormigón frente al garaje (x = -173.4 .. -176.5)
    flat.rect(xW, Z_N - 3.5, xE, Z_N, .204, '#cbc5b8');
    flat.rect(-173.2, Z_N - 3.42, xE - 0.2, Z_N - 2.32, .208, '#6b9440');
    flat.rect(xW + 0.1, Z_N - 3.48, -173.4, Z_N - 2.22, .214, '#c4bfb4');

    // Volúmenes con porche central rehundido (lx = 2.9 .. 5.2)
    bx(g, W / 2, 0, -D / 2 - 0.5, W, H, D - 1.0, WHT);
    bx(g, 1.45, 0, -0.5, 2.90, H, 1.0, WHT);                           // bloque este
    bx(g, 6.60, 0, -0.5, 2.80, H, 1.0, WHT);                           // bloque garaje oeste
    bx(g, W / 2, 2.74, 0.16, W + 0.06, 0.16, 0.36, WHT2);              // alero corrido
    bx(g, W / 2, H - 0.10, 0.04, W + 0.04, 0.10, 0.08, WHT2);          // borde parapeto
    bx(g, W / 2, H + 0.01, -D / 2, W - 0.4, 0.04, D - 0.4, ROOF);

    // Ventana este con reja blanca (lx = 1.45)
    bx(g, 1.45, 0.88, 0.03, 1.92, 1.38, 0.06, '#4c565c');
    bx(g, 1.45, 0.88, 0.06, 1.98, 0.05, 0.06, '#f4f4f0');
    bx(g, 1.45, 2.22, 0.06, 1.98, 0.05, 0.06, '#f4f4f0');
    for (let k = -4; k <= 4; k++) bx(g, 1.45 + k * 0.22, 0.88, 0.075, 0.024, 1.38, 0.02, '#f2f2ee');
    for (let k = 0; k <= 2; k++) bx(g, 1.45, 1.15 + k * 0.44, 0.075, 1.94, 0.024, 0.02, '#f2f2ee');

    // Entrada central rehundida (puerta blanca + ventanita con reja)
    bx(g, 3.65, 0.04, -0.96, 0.90, 2.22, 0.06, '#f0eee8');
    bx(g, 4.72, 0.90, -0.96, 0.72, 1.25, 0.05, '#4c565c');
    bx(g, 4.75, 0.04, -0.55, 0.65, 0.55, 0.45, '#466e34');             // macetero verde

    // Portón garaje blanco con 2 franjas verticales vidriadas oscuras (lx = 6.60)
    bx(g, 6.60, 0.04, 0.03, 2.48, 2.38, 0.06, '#f2f1ec');
    bx(g, 6.10, 0.14, 0.065, 0.16, 2.18, 0.025, '#3b4248');
    bx(g, 7.10, 0.14, 0.065, 0.16, 2.18, 0.025, '#3b4248');

    addCol(xW, Z_N, xE, Z_N + D);
    mapRects.push([xW, Z_N, xE, Z_N + D, WHT]);
  }

  // ---- LOTE ESQUINA NO (x = -176.6 .. -187.0, z = -39.5 .. -24.0: tapial blanqueado + portón chapa blanco EN OCHAVA) ----
  {
    const xE = -176.6, xW = -187.0, zN = Z_N, zS = -24.0, CH_NW = 2.8;
    const xCh = xW + CH_NW, zCh = zN + CH_NW;   // (-184.2, -36.7)
    const wN = xE - xCh, dW = zS - zCh;          // 7.6 m sobre Dr. Brunet, 12.7 m sobre Santa Fe
    const wCh = Math.hypot(CH_NW, CH_NW);        // 3.96 m diagonal de ochava

    // Pasto natural en vereda de esquina y terreno interior
    flat.rect(xW - 3.5, zN - 3.5, xE, zN, .206, '#648f3c');            // vereda verde Dr. Brunet esquina
    flat.rect(xW - 3.5, zN, xW, zS, .206, '#648f3c');                  // vereda verde Santa Fe esquina
    flat.rect(xW, zN, xE, zS, .06, '#5c8536');                         // interior baldío/patio

    // Tapial blanqueado sobre Dr. Brunet (x = -176.6 .. -184.2, h = 2.25 m)
    const gN = group(xE, zN, Math.PI);
    bx(gN, wN / 2, 0, -0.14, wN, 2.25, 0.28, '#d4cdc2');
    addPanel(gN, wN / 2, 1.12, 0.015, wN - 0.1, 2.20, brickMat(3.4, 1.1));
    bx(gN, wN / 2, 2.24, -0.14, wN + 0.04, 0.10, 0.32, '#a36b54');

    // Portón blanco de chapa acanalada EN OCHAVA 45° (de (-184.2, -39.5) a (-187.0, -36.7), mirando NO: ry = -3π/4)
    const gCh = group((xCh + xW) / 2, (zN + zCh) / 2, -Math.PI * 0.75);
    // Pilares blancos de mampostería en ambos extremos de la ochava
    bx(gCh, -wCh / 2 + 0.22, 0, -0.14, 0.46, 2.48, 0.38, '#e2dfd7');
    bx(gCh,  wCh / 2 - 0.22, 0, -0.14, 0.46, 2.48, 0.38, '#e2dfd7');
    const gW_gate = wCh - 0.88;
    bx(gCh, 0, 0.04, -0.06, gW_gate, 2.22, 0.08, '#eceee8');
    for (let k = -6; k <= 6; k++) bx(gCh, k * (gW_gate / 13), 0.06, -0.01, 0.025, 2.18, 0.02, '#cdd0ca');
    bx(gCh, 0, 0.06, 0.00, 0.04, 2.20, 0.03, '#8c9094');               // junta central portón

    // Tapial de ladrillo visto sobre Santa Fe (z = -36.7 .. -24.0, h = 2.25 m)
    const gW = group(xW, zCh, -Math.PI / 2);   // local +X va hacia +Z (sur), +Z hacia -X (Santa Fe)
    bx(gW, dW / 2, 0, -0.14, dW, 2.25, 0.28, '#a65a40');
    addPanel(gW, dW / 2, 1.12, 0.015, dW - 0.1, 2.20, brickMat(5.4, 1.1));
    // Escalón final más alto junto a la casa vecina de Santa Fe (últimos 4 m)
    bx(gW, dW - 2.0, 2.25, -0.14, 4.0, 0.35, 0.28, '#d2cdc4');

    // Árboles y vegetación asomando por encima del tapial de la esquina
    if (ctx.addTree) {
      ctx.addTree(-181.2, -33.0, 1.15, false, ['#4c7a30', '#5b8a3a']);
      ctx.addTree(-183.0, -35.2, 0.85, false, ['#5a8436', '#4a722c']);
      ctx.addTree(-179.0, -31.5, 0.92, false, ['#527e32', '#648f40']);
    }

    addCol(xCh, zN, xE, zN + 0.45);
    addCol(xW, zCh, xW + 0.45, zS);
    addColOBB((xCh + xW) / 2, (zN + zCh) / 2, wCh / 2, 0.35, -Math.PI * 0.75);
    mapRects.push([xW, zN, xE, zS, '#648f3c']);
  }

  // ---- ÁRBOLES DE VEREDA ALINEADOS CONTRA EL CORDÓN EN LAS FRANJAS VERDES ----
  if (ctx.addTree) {
    // Dr. Brunet sur (franja verde z = -42.92 .. -41.82 → centro z = -42.38, respetando entradas vehiculares)
    const brunetTrees = [-111.5, -115.6, -122.4, -128.8, -138.8, -142.2, -150.2, -154.5, -160.2, -163.0, -171.2, -180.5];
    for (const tx of brunetTrees) {
      ctx.addTree(tx, Z_N - 2.88, 0.82, false, ['#4c7b30', '#588838', '#45722b']);
    }
    // Córdoba oeste (franja verde x = -103.18 .. -102.08 → centro x = -102.62)
    ctx.addTree(X_E + 2.88, -32.2, 0.82, false, ['#4c7b30', '#588838']);
  }
}
