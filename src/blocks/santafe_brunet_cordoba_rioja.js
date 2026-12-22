// Manzana (3, 6): Santa Fe / Dr. Brunet / Córdoba / La Rioja
// Esquina NE (Córdoba × Dr. Brunet): histórico edificio "LA IMPERIAL" (ochava, ladrillo visto en PB,
// persianas metálicas blancas, marquesina perimetral, letras corpóreas 3D, planta alta revocada y local abierto al oeste).
export function buildSantaFeBrunetCordobaRioja(ctx) {
  const {
    THREE, lam, group, bx, poleIn, extrudePoly, fillPoly,
    flat, addCol, addColOBB, signIn, plazaRects, mapRects, mapLabels,
  } = ctx;

  // Excluir relleno automático en toda la Manzana (3, 6) completa (Dr. Brunet, Santa Fe, La Rioja y Córdoba)
  plazaRects.push([-187.5, -40.0, -105.0, 42.5]);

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

  // ---- LOTE ESQUINA NO (x = -176.6 .. -187.0, z = -39.5 .. -28.2: tapial corto blanqueado + portón chapa blanco EN OCHAVA) ----
  {
    const xE = -176.6, xW = -187.0, zN = Z_N, zS = -28.2, CH_NW = 2.8;
    const xCh = xW + CH_NW, zCh = zN + CH_NW;   // (-184.2, -36.7)
    const wN = xE - xCh, dW = zS - zCh;          // 7.6 m sobre Dr. Brunet, 8.5 m sobre Santa Fe (largo real)
    const wCh = Math.hypot(CH_NW, CH_NW);        // 3.96 m diagonal de ochava

    // Pasto natural en vereda de esquina y terreno interior
    flat.rect(xW - 3.5, zN - 3.5, xE, zN, .206, '#648f3c');
    flat.rect(xW - 3.5, zN, xW, zS, .206, '#648f3c');
    flat.rect(xW, zN, xE, zS, .06, '#5c8536');

    // Tapial blanqueado sobre Dr. Brunet (x = -176.6 .. -184.2, h = 2.25 m)
    const gN = group(xE, zN, Math.PI);
    bx(gN, wN / 2, 0, -0.14, wN, 2.25, 0.28, '#d4cdc2');
    addPanel(gN, wN / 2, 1.12, 0.015, wN - 0.1, 2.20, brickMat(3.4, 1.1));
    bx(gN, wN / 2, 2.24, -0.14, wN + 0.04, 0.10, 0.32, '#a36b54');

    // Portón blanco de chapa acanalada EN OCHAVA 45° (de (-184.2, -39.5) a (-187.0, -36.7), mirando NO: ry = -3π/4)
    const gCh = group((xCh + xW) / 2, (zN + zCh) / 2, -Math.PI * 0.75);
    bx(gCh, -wCh / 2 + 0.22, 0, -0.14, 0.46, 2.48, 0.38, '#e2dfd7');
    bx(gCh,  wCh / 2 - 0.22, 0, -0.14, 0.46, 2.48, 0.38, '#e2dfd7');
    const gW_gate = wCh - 0.88;
    bx(gCh, 0, 0.04, -0.06, gW_gate, 2.22, 0.08, '#eceee8');
    for (let k = -6; k <= 6; k++) bx(gCh, k * (gW_gate / 13), 0.06, -0.01, 0.025, 2.18, 0.02, '#cdd0ca');
    bx(gCh, 0, 0.06, 0.00, 0.04, 2.20, 0.03, '#8c9094');

    // Tapial corto sobre Santa Fe (8.5 m: tramo norte ladrillo visto bajo 3.6 m + tramo sur ladrillo blanqueado más alto 4.9 m)
    const gW = group(xW, zCh, -Math.PI / 2);
    bx(gW, 1.80, 0, -0.14, 3.60, 2.05, 0.28, '#9c563e');
    addPanel(gW, 1.80, 1.02, 0.015, 3.55, 2.00, brickMat(1.8, 1.0));
    bx(gW, 6.05, 0, -0.14, 4.90, 2.62, 0.28, '#cfc9bf');
    addPanel(gW, 6.05, 1.31, 0.015, 4.85, 2.58, brickMat(2.4, 1.25));
    // Revoque blanqueado desgastado encima del ladrillo del tramo sur
    bx(gW, 6.05, 1.85, 0.018, 4.80, 0.72, 0.02, '#d8d5cc');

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

  // =========================================================================
  // CUADRA OESTE SOBRE SANTA FE (x = -187.0, mirando -X, z = -28.2 .. +42.0)
  // =========================================================================
  const X_SF = -187.0, Z_LR = 42.0;

  // Textura de piedra/canto rodado para SF2
  const stoneTex = (() => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#9c9486'; c.fillRect(0, 0, 128, 128);
    let sd = 911; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 320; i++) {
      const v = 115 + ((rn() * 85) | 0);
      c.fillStyle = `rgb(${v},${v - 5},${v - 14})`;
      c.beginPath(); c.arc(rn() * 128, rn() * 128, 2 + rn() * 3.5, 0, Math.PI * 2); c.fill();
    }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const stoneMat = (rx = 2, ry = 1) => { const t = stoneTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return lam({ map: t }); };

  // Helper reutilizable para unidad exterior de aire acondicionado (caja + ventilador circular + cañería)
  const addAcUnit = (g, x, y, z, w = 0.72, h = 0.52, d = 0.30) => {
    bx(g, x, y, z + d / 2, w, h, d, '#ecece6');
    bx(g, x - w * 0.14, y + h * 0.12, z + d + 0.012, h * 0.72, h * 0.72, 0.02, '#3a3e42');
    for (let k = -2; k <= 2; k++) bx(g, x - w * 0.14, y + h * 0.48 + k * 0.06, z + d + 0.025, h * 0.70, 0.015, 0.015, '#c8c8c2');
    bx(g, x + w * 0.28, y + h * 0.15, z + d + 0.01, w * 0.24, h * 0.70, 0.015, '#dadad2');
    for (const sx of [-w * 0.35, w * 0.35]) bx(g, x + sx, y - 0.18, z + d * 0.35, 0.04, 0.22, d * 0.7, '#7c8084');
    // Cañería vertical bajando a la pared
    poleIn(g, [x + w * 0.38, y, z + 0.06], [x + w * 0.38, 0.35, z + 0.06], 0.02, '#d8d8d0');
  };

  // ---- SF1 (z = -28.2 .. -15.0): garaje persiana oxidada + casa Art Déco blanca simétrica con cuadrícula en relieve ----
  {
    const zN = -28.2, zS = -15.0, D = 10.5;
    const g = group(X_SF, zN, -Math.PI / 2);
    const WHT = '#e4e2db', GRY = '#b8b6ae', RUST = '#966442';

    flat.rect(X_SF - 3.5, zN, X_SF, zS, .206, '#648f3c');

    // Garaje norte (lx = 0 .. 4.4, H = 3.20 m) con persiana metálica oxidada
    bx(g, 2.20, 0, -D / 2, 4.40, 3.20, D, '#cccac2');
    bx(g, 2.20, 0.04, 0.04, 2.80, 2.40, 0.06, '#5a3c28');
    bx(g, 2.20, 0.06, 0.08, 2.68, 2.34, 0.04, RUST);
    for (let k = 1; k <= 14; k++) bx(g, 2.20, 0.08 + k * 0.16, 0.115, 2.66, 0.02, 0.016, '#784c30');

    // Casa Art Déco simétrica (lx = 4.4 .. 13.2): 2 alas laterales (3.1 m, H=4.35) + porche central rehundido (2.6 m, H=3.45)
    bx(g, 8.80, 0, -D / 2 - 0.65, 8.80, 3.45, D - 1.30, WHT);
    for (const wx of [5.95, 11.65]) {
      bx(g, wx, 0, -D / 2, 3.10, 4.35, D, WHT);
      bx(g, wx, 0, 0.045, 3.12, 1.18, 0.08, GRY);
      bx(g, wx, 1.18, 0.06, 3.16, 0.06, 0.10, '#a6a49c');
      bx(g, wx, 4.28, 0.05, 3.16, 0.12, 0.10, '#a6a49c');
      bx(g, wx, 1.24, 0.045, 1.72, 1.05, 0.06, '#6a6c68');
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.98), shutterMat);
      sh.position.set(wx, 1.76, 0.105); g.add(sh);
      bx(g, wx, 2.34, 0.045, 1.82, 1.74, 0.05, '#eceae2');
      for (let k = -1; k <= 1; k++) bx(g, wx + k * 0.45, 2.34, 0.09, 0.028, 1.74, 0.025, '#b0aea6');
      for (let k = 1; k <= 3; k++) bx(g, wx, 2.34 + k * 0.42, 0.09, 1.82, 0.028, 0.025, '#b0aea6');
    }
    bx(g, 8.50, 0, -0.05, 1.55, 0.74, 0.22, GRY);
    bx(g, 9.35, 0, -0.05, 0.26, 1.04, 0.26, GRY);
    for (const hy of [0.84, 1.00]) bx(g, 8.50, hy, -0.05, 1.50, 0.03, 0.03, '#4c5054');
    bx(g, 8.40, 1.18, -1.25, 1.25, 1.10, 0.06, '#7a6856');
    bx(g, 9.50, 0.06, -1.25, 0.85, 2.18, 0.06, '#8c9094');

    addCol(X_SF, zN, X_SF + D, zS);
    mapRects.push([X_SF, zN, X_SF + D, zS, WHT]);
  }

  // ---- SF2 (z = -15.0 .. -5.4, 9.6 m): casa blanca con piedra/canto rodado + COCHERA/ENTRADA INTERIOR 3D REAL + cantero elevado ----
  {
    const zN = -15.0, zS = -5.4, W = zS - zN, D = 10.2, H = 3.65;
    const g = group(X_SF, zN, -Math.PI / 2);
    const WHT = '#eceae4';
    const C0 = 5.15, C1 = 8.15, CD = 3.60, CH_H = 2.48;

    flat.rect(X_SF - 3.5, zN, X_SF, zS, .204, '#c8c3b8');
    flat.rect(X_SF - 3.5, zN + C0 - 0.3, X_SF + CD, zN + C1 + 0.3, .212, '#bfb9ae');
    bx(g, 4.3, 0.20, 2.55, 2.55, 0.34, 1.48, '#b8b4aa');
    bx(g, 4.3, 0.50, 2.55, 2.30, 0.08, 1.22, '#4f7a32');
    const tacho = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.42, 8), lam({ color: '#e6e6e0' }));
    tacho.position.set(8.55, 0.42, 2.65); g.add(tacho);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 5), lam({ color: '#222428' }));
    bag.position.set(8.55, 0.66, 2.65); g.add(bag);

    bx(g, C0 / 2, 0, -D / 2, C0, H, D, WHT);
    bx(g, (C1 + W) / 2, 0, -D / 2, W - C1, H, D, WHT);
    bx(g, (C0 + C1) / 2, CH_H, -D / 2, C1 - C0, H - CH_H, D, WHT);
    bx(g, (C0 + C1) / 2, 0, -(D + CD) / 2, C1 - C0, CH_H, D - CD, '#a85a42');
    bx(g, W / 2, H + 0.01, -D / 2, W - 0.3, 0.04, D - 0.3, ROOF);

    addPanel(g, (C0 + C1) / 2, CH_H / 2, -CD + 0.035, C1 - C0 - 0.04, CH_H - 0.06, brickMat(2.0, 1.3));
    const wallL = new THREE.Mesh(new THREE.PlaneGeometry(CD, CH_H), brickMat(2.0, 1.3));
    wallL.position.set(C0 + 0.035, CH_H / 2, -CD / 2); wallL.rotation.y = Math.PI / 2; g.add(wallL);
    const wallR = new THREE.Mesh(new THREE.PlaneGeometry(CD, CH_H), brickMat(2.0, 1.3));
    wallR.position.set(C1 - 0.035, CH_H / 2, -CD / 2); wallR.rotation.y = -Math.PI / 2; g.add(wallR);
    bx(g, C0 + 0.85, 1.15, -CD + 0.07, 1.18, 0.96, 0.06, '#e8e8e2');
    bx(g, C0 + 0.85, 1.21, -CD + 0.11, 1.06, 0.84, 0.04, '#5a686e');
    bx(g, C0 + 0.85, 1.21, -CD + 0.145, 0.04, 0.84, 0.02, WHITE);
    bx(g, C1 - 0.72, 0.22, -CD + 0.07, 0.90, 2.12, 0.06, '#ecebe5');
    bx(g, C1 - 0.72, 1.92, -CD + 0.115, 0.64, 0.28, 0.02, '#3c464c');
    const bulbMat = lam({ color: '#fff0d0', emissive: '#ffd28a', emissiveIntensity: 0.55 });
    (ctx.warmBulbMats ||= []).push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bulbMat);
    bulb.position.set((C0 + C1) / 2, CH_H - 0.08, -CD / 2); g.add(bulb);
    const bWg = new THREE.TorusGeometry(0.28, 0.025, 5, 10), bWm = lam({ color: '#24272b' });
    for (const bz of [-1.2, -2.1]) { const bw = new THREE.Mesh(bWg, bWm); bw.position.set(C1 - 0.14, 0.50, bz); bw.rotation.y = Math.PI / 2; g.add(bw); }

    addPanel(g, W / 2, H - 0.30, 0.035, W, 0.60, stoneMat(5.6, 0.45));
    addPanel(g, 0.25, H / 2, 0.035, 0.50, H - 0.62, stoneMat(0.35, 2.2));
    addPanel(g, C0 / 2, 0.30, 0.035, C0, 0.60, stoneMat(3.0, 0.45));
    addPanel(g, (C1 + W) / 2, 0.30, 0.035, W - C1, 0.60, stoneMat(1.0, 0.45));

    bx(g, 1.95, 0.08, 0.04, 2.10, 2.30, 0.06, '#e2e2dc');
    bx(g, 1.95, 0.16, 0.08, 1.94, 2.14, 0.04, '#546268');
    for (const sx of [-0.64, 0, 0.64]) bx(g, 1.95 + sx, 0.10, 0.115, 0.07, 2.22, 0.03, WHITE);
    for (let k = -3; k <= 3; k++) bx(g, 1.95 + k * 0.27, 0.16, 0.135, 0.016, 2.10, 0.015, '#c4c8c6');
    bx(g, 4.20, 0.08, 0.04, 0.80, 2.20, 0.06, '#b8bcb8');
    bx(g, 4.20, 1.25, 0.085, 0.62, 0.88, 0.025, '#525e64');

    const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.85, 10), lam({ color: '#24272b' }));
    tk.position.set(1.2, H + 0.55, -2.5); g.add(tk);

    addCol(X_SF, zN, X_SF + D, zN + C0);
    addCol(X_SF, zN + C1, X_SF + D, zS);
    addCol(X_SF + CD, zN + C0, X_SF + D, zN + C1);
    mapRects.push([X_SF, zN, X_SF + D, zS, WHT]);
  }

  // ---- SF3 (z = -5.4 .. +1.5, 6.9 m): portón chapa crema + tapial blanqueado escalonado ----
  {
    const zN = -5.4, zS = 1.5;
    const g = group(X_SF, zN, -Math.PI / 2);
    flat.rect(X_SF - 3.5, zN, X_SF, zS, .206, '#648f3c');
    flat.rect(X_SF - 3.5, zN, X_SF, zN + 3.4, .210, '#9e9788');
    flat.rect(X_SF, zN, X_SF + 12.0, zS, .06, '#5c8536');

    bx(g, 0.18, 0, -0.14, 0.36, 2.38, 0.34, '#c4bfb6');
    bx(g, 1.85, 0.04, -0.06, 3.05, 2.18, 0.08, '#d4caa8');
    for (let k = -6; k <= 6; k++) bx(g, 1.85 + k * 0.22, 0.06, -0.01, 0.025, 2.12, 0.02, '#b8ae8e');
    bx(g, 4.20, 0, -0.14, 1.65, 2.35, 0.28, '#cfc9be');
    bx(g, 5.95, 0, -0.14, 1.90, 2.95, 0.28, '#d9d6ce');

    if (ctx.addTree) ctx.addTree(X_SF + 5.5, zN + 3.5, 0.95, false, ['#4c7a30', '#5a8838']);
    addCol(X_SF, zN, X_SF + 0.5, zS);
    mapRects.push([X_SF, zN, X_SF + 10.0, zS, '#7a8f4c']);
  }

  // ---- SF4 (z = +1.5 .. +22.0, 20.5 m, ALTA H = 5.30 m): casona clásica beige, cero Z-fighting, 2 escalones en puerta ----
  {
    const zN = 1.5, zS = 22.0, W = zS - zN, D = 10.6, H = 5.30;
    const g = group(X_SF, zN, -Math.PI / 2);
    const BEIGE = '#d8d1c2', BEIGE_D = '#c2bab0', BRK_S = '#b5563c';

    // Vereda de baldosas + pasto contra el cordón + sendero peatonal a la puerta + entrada garaje sur (z = 17.8 .. 21.8)
    flat.rect(X_SF - 3.5, zN, X_SF, zS, .204, '#cbc5b8');
    flat.rect(X_SF - 3.42, zN + 0.2, X_SF - 2.32, 17.6, .208, '#6b9440');
    flat.rect(X_SF - 3.48, zN + 5.9, X_SF - 2.22, zN + 7.3, .212, '#cbc5b8');
    flat.rect(X_SF - 3.48, 17.8, X_SF - 2.22, 21.8, .214, '#c4bfb4');

    // Cuerpo principal retraído 0.04 m para que la cara texturada de revoque quede en z = 0.00 sin planos coplanares
    bx(g, W / 2, 0, -D / 2 - 0.04, W, H, D - 0.04, BEIGE);
    addPanel(g, W / 2, H / 2, 0.00, W, H, plasterMat(4.2, 1.2));
    bx(g, W / 2, H + 0.01, -D / 2 - 0.02, W - 0.4, 0.04, D - 0.4, ROOF);

    // Cornisa moldeada superior + hilera corrida de tejas coloniales en relieve
    bx(g, W / 2, H - 0.24, 0.14, W + 0.10, 0.24, 0.26, BEIGE_D);
    bx(g, W / 2, H - 0.56, 0.07, W + 0.06, 0.09, 0.12, BEIGE_D);
    for (let k = 0; k < 62; k++) {
      bx(g, 0.16 + k * 0.33, H + 0.03, 0.16, 0.23, 0.22, 0.28, k % 2 ? '#b86044' : '#a45238', 0.28);
    }

    // Zócalo continuo y 5 pilastras de ladrillo visto con textura DIRECTA sobre la caja (0% Z-fighting!)
    const zocMesh = new THREE.Mesh(new THREE.BoxGeometry(W, 0.72, 0.10), brickMat(10.5, 0.4));
    zocMesh.position.set(W / 2, 0.36, 0.05); zocMesh.castShadow = true; zocMesh.receiveShadow = true; g.add(zocMesh);
    const pilMat = brickMat(0.45, 2.0);
    for (const px of [0.32, 8.15, 12.30, 16.45, 20.18]) {
      const pm = new THREE.Mesh(new THREE.BoxGeometry(0.60, H - 1.28, 0.11), pilMat);
      pm.position.set(px, 0.72 + (H - 1.28) / 2, 0.055); pm.castShadow = true; pm.receiveShadow = true; g.add(pm);
      bx(g, px, H - 0.58, 0.08, 0.70, 0.14, 0.14, BEIGE_D);
    }

    // Molduras horizontales/verticales claramente separadas (z = 0.05, frente 0.08)
    for (const [a, b] of [[0.72, 7.75], [8.55, 11.90], [12.70, 16.05], [16.85, 19.78]]) {
      const mw = b - a, mc = (a + b) / 2;
      bx(g, mc, 4.18, 0.05, mw, 0.08, 0.06, BEIGE_D);
      bx(g, mc, 4.55, 0.05, mw, 0.06, 0.06, BEIGE_D);
      bx(g, a, 3.30, 0.05, 0.07, 1.30, 0.06, BEIGE_D);
      bx(g, b, 3.30, 0.05, 0.07, 1.30, 0.06, BEIGE_D);
    }

    // ---- TRAMO 1 (lx = 0.65 .. 7.80): arco ciego real + persiana blanca + AC + puerta con 2 ESCALONES ----
    // Arco ciego (separación >= 3 cm entre fondo 0.00, nicho 0.035 y marco 0.07)
    bx(g, 1.85, 0.72, 0.035, 1.42, 2.40, 0.05, '#c4bdb0');
    bx(g, 1.85, 0.76, 0.068, 1.18, 2.22, 0.028, '#dbd5c8');
    const archCrown = new THREE.Mesh(new THREE.CircleGeometry(0.71, 16, 0, Math.PI), lam({ color: '#c4bdb0' }));
    archCrown.position.set(1.85, 3.12, 0.065); g.add(archCrown);
    const archInner = new THREE.Mesh(new THREE.CircleGeometry(0.59, 16, 0, Math.PI), lam({ color: '#dbd5c8' }));
    archInner.position.set(1.85, 3.08, 0.092); g.add(archInner);

    // Ventana alta con persiana blanca cerrada + alfeizar de ladrillo (lx = 4.30)
    bx(g, 4.30, 0.84, 0.045, 2.08, 2.18, 0.06, '#8e8b82');
    const sh1 = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.08), shutterMat);
    sh1.position.set(4.30, 1.92, 0.105); g.add(sh1);
    bx(g, 4.30, 0.72, 0.095, 2.16, 0.14, 0.14, BRK_S);

    // Equipo AC + puerta principal gris elevada con 2 ESCALONES de hormigón, banderola y farolito (lx = 6.72)
    addAcUnit(g, 5.72, 2.45, 0.06, 0.74, 0.54, 0.30);
    // 2 escalones salientes para entrar a la puerta (sobre vereda y=0.204)
    bx(g, 6.72, 0.204, 0.34, 1.38, 0.15, 0.62, '#c8c4ba');              // 1er escalón inferior
    bx(g, 6.72, 0.354, 0.20, 1.26, 0.15, 0.34, '#d2cec4');              // 2do escalón / umbral superior (tope y=0.504)
    bx(g, 6.72, 0.504, 0.055, 1.10, 2.74, 0.06, '#6e7274');             // marco puerta + banderola (frente 0.085)
    bx(g, 6.72, 0.52, 0.095, 0.94, 2.12, 0.04, '#b8bcb8');              // hoja puerta (frente 0.115)
    for (const sx of [-0.22, 0.22]) bx(g, 6.72 + sx, 0.68, 0.132, 0.30, 1.76, 0.02, '#a0a4a2');
    bx(g, 6.72, 2.70, 0.098, 0.94, 0.48, 0.04, '#3a464c');              // banderola vidriada superior
    bx(g, 7.46, 2.84, 0.16, 0.16, 0.28, 0.16, '#2b2e32');               // farolito de entrada

    // ---- TRAMOS 2 y 3 (lx = 8.15 .. 16.45): ventanas altas con persiana a medio bajar + aluminio + cortina + ménsula + AC ----
    for (const [wx, acX] of [[10.18, 11.45], [14.32, 15.60]]) {
      bx(g, wx, 0.86, 0.045, 1.92, 2.15, 0.06, '#586268');
      bx(g, wx, 0.90, 0.088, 1.82, 1.02, 0.03, '#c8c8c0');
      bx(g, wx, 0.90, 0.118, 0.05, 1.02, 0.02, '#e2e4e6');
      bx(g, wx, 1.40, 0.118, 1.82, 0.04, 0.02, '#e2e4e6');
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.15), shutterMat);
      sh.position.set(wx, 2.42, 0.125); g.add(sh);
      bx(g, wx, 0.72, 0.095, 2.02, 0.14, 0.14, BRK_S);
      bx(g, wx, 3.38, 0.09, 2.08, 0.12, 0.16, BEIGE_D);
      addAcUnit(g, acX, 2.48, 0.06, 0.64, 0.48, 0.28);
    }

    // Canasto metálico de basura en la vereda + bici estacionada
    poleIn(g, [9.25, 0.20, 2.35], [9.25, 1.05, 2.35], 0.025, '#464a4e');
    bx(g, 9.25, 0.72, 2.35, 0.65, 0.48, 0.40, '#6a6e6a');
    {
      const bg = new THREE.Group(); bg.position.set(4.50, 0.21, 2.55); bg.rotation.y = 0.22;
      const wg = new THREE.TorusGeometry(0.28, 0.026, 5, 10), wm = lam({ color: '#24272b' });
      for (const wx of [-0.46, 0.46]) { const w = new THREE.Mesh(wg, wm); w.position.set(wx, 0.30, 0); bg.add(w); }
      poleIn(bg, [-0.46, 0.30, 0], [-0.08, 0.66, 0], 0.02, '#4a3a5c');
      poleIn(bg, [-0.08, 0.66, 0], [0.34, 0.68, 0], 0.02, '#4a3a5c');
      poleIn(bg, [0.46, 0.30, 0], [0.30, 0.88, 0], 0.02, '#4a3a5c');
      bx(bg, 0.46, 0.66, 0, 0.22, 0.22, 0.26, '#36383c');
      g.add(bg);
    }

    // ---- TRAMO 4 (lx = 16.45 .. 20.18): portal gris cemento + portón garaje blanco con 2 vidrios ----
    bx(g, 18.32, 0, 0.06, 3.45, 3.05, 0.08, '#7e807e');
    bx(g, 18.32, 0.06, 0.115, 2.75, 2.68, 0.04, '#f0f0ec');
    bx(g, 18.32, 0.06, 0.145, 0.04, 2.68, 0.02, '#9a9e9e');
    for (let k = 1; k <= 5; k++) bx(g, 18.32, 0.08 + k * 0.38, 0.145, 2.72, 0.02, 0.015, '#d6d8d6');
    for (const sx of [-0.66, 0.66]) bx(g, 18.32 + sx, 2.18, 0.148, 1.14, 0.46, 0.02, '#2c343a');
    bx(g, 18.32, 3.55, 0.09, 2.15, 0.12, 0.16, BEIGE_D);

    addCol(X_SF, zN, X_SF + D, zS);
    mapRects.push([X_SF, zN, X_SF + D, zS, BEIGE]);
  }

  // ---- SF5 (z = +22.0 .. +35.4 en Santa Fe, doblando en diagonal hacia La Rioja/Maipú hasta (-175.0, 38.74)):
  //      esquina SO Art Déco blanca (achicada a 9.4 m en X para que entren todas las casas hasta Córdoba) + VEREDA DE DOS NIVELES ----
  {
    const zN = 22.0, zCh = 32.4, xW = X_SF, xCh = -184.4, zSW = 35.4, xE = -175.0, zSE = 38.74;
    const H = 5.20;
    const WHT = '#e4e3de', WHT2 = '#c8c6be';

    // Polígono real NO RECTANGULAR de la esquina SO (sigue la línea diagonal paralela a Bv. Ferrocarril NE)
    const polySW = [[xW, zN], [xE, zN], [xE, zSE], [xCh, zSW], [xW, zCh]];
    extrudePoly(polySW, 0, H, WHT);
    extrudePoly(polySW, H + 0.015, 0.12, WHT2);

    // ---- VEREDA DE DOS NIVELES EN LA ESQUINA SO (calculada contra el cordón real de Bv. Ferrocarril NE: 4.5 m del eje) ----
    const SLOPE = 0.3542, CX0 = -185.498, CZ0 = 41.548;
    const curbZ = (x) => CZ0 + (x - CX0) * SLOPE - 0.15;            // borde interior del cordón de Bv. Ferrocarril NE
    const faceZ = (x) => zSW + (x - xCh) * ((zSE - zSW) / (xE - xCh)); // línea de fachada diagonal
    const stepZ = (x) => faceZ(x) + 3.15;                           // escalón entre vereda alta y baja
    const XS = -190.5;                                              // borde exacto del cordón de Santa Fe

    // Vereda normal sobre Santa Fe hasta la esquina de la ochava (y=.204 -> .219)
    flat.rect(XS, zN, xW, zCh, .204, '#cbc5b8');
    flat.rect(XS + 0.18, zN + 0.2, XS + 1.48, 31.8, .212, '#6b9440');   // pasto junto al cordón de Santa Fe
    flat.rect(XS + 0.08, 24.4, XS + 1.58, 27.6, .218, '#c4bfb4');       // entrada persiana marrón

    // Nivel BAJO / playón de hormigón (y=.208 -> .223, por encima de SW_Y=0.215 para tapar parches/esquinas automáticas)
    const lowPts = [[XS, zCh], [xE, zSE], [xE, curbZ(xE)], [XS, curbZ(XS)]];
    fillPoly(lowPts, .208, '#c2bcb0');

    // Nivel ALTO de baldosas junto a la fachada (y=0.308, escalón real de ~8.5 cm sobre el playón)
    const upPts = [[xW, zCh], [xCh, zSW], [xE, zSE], [xE, stepZ(xE)], [XS, stepZ(XS)], [XS, zCh]];
    fillPoly(upPts, .308, '#cbc5b8');

    // Helper para cordón/escalón sólido alineado entre dos puntos
    const addSolidCurb = (ax, az, bx2, bz2, y0, h, w = 0.20, col = '#b4afa4') => {
      const len = Math.hypot(bx2 - ax, bz2 - az);
      const gc = group((ax + bx2) / 2, (az + bz2) / 2, -Math.atan2(bz2 - az, bx2 - ax));
      bx(gc, 0, y0, 0, len + 0.06, h, w, col);
    };
    // Escalón/contrahuella sólido entre nivel alto (0.308) y nivel bajo (0.223): tope en 0.302 (< 0.308) para CERO Z-fighting
    addSolidCurb(XS, stepZ(XS) - 0.06, xE, stepZ(xE) - 0.06, 0.208, 0.094, 0.14, '#b4afa4');
    // Tapas laterales del nivel alto (oeste en Santa Fe, este en x = xE), también con tope en 0.302
    addSolidCurb(XS + 0.07, zCh, XS + 0.07, stepZ(XS) - 0.06, 0.208, 0.094, 0.14, '#b4afa4');
    addSolidCurb(xE - 0.07, zSE, xE - 0.07, stepZ(xE) - 0.06, 0.208, 0.094, 0.14, '#b4afa4');
    // Cordón exterior del nivel bajo sobre Bv. Ferrocarril NE (desde la calle y=.015 hasta el nivel bajo y=.223)
    addSolidCurb(XS, curbZ(XS), xE, curbZ(xE), 0.012, 0.214, 0.20, '#aba69b');
    const addDecoCrown = (g, cx, w, hExtra = 0.48) => {
      bx(g, cx, H, 0.03, w, hExtra, 0.28, WHT);
      bx(g, cx, H + hExtra, 0.04, w + 0.06, 0.08, 0.32, WHT2);
      const nF = Math.max(3, Math.floor(w / 0.32));
      for (let k = 0; k < nF; k++) {
        bx(g, cx - w / 2 + (k + 0.5) * (w / nF), H - 0.58, 0.075, 0.06, hExtra + 0.48, 0.04, '#b8b6ae');
      }
    };

    // Cara Santa Fe (x = -187.0, mirando -X, z = 22.0 .. 32.4, largo 10.4 m)
    {
      const LEN = zCh - zN;
      const g = group(xW, zN, -Math.PI / 2);
      for (const hy of [3.45, 3.98, 4.52]) bx(g, LEN / 2, hy, 0.045, LEN, 0.09, 0.06, WHT2);
      bx(g, 3.80, 0.04, 0.04, 2.45, 2.75, 0.06, '#483428');
      bx(g, 3.80, 0.06, 0.08, 2.34, 2.68, 0.04, '#634838');
      bx(g, 3.80, 2.84, 0.18, 2.70, 0.10, 0.34, '#b5b2a8');
      bx(g, 7.95, 0.95, 0.04, 2.25, 1.42, 0.06, '#6e7678');
      for (let k = -4; k <= 4; k++) bx(g, 7.95 + k * 0.24, 0.95, 0.095, 0.022, 1.42, 0.02, '#d8d8d2');
      bx(g, 9.55, 1.55, 0.16, 0.62, 0.45, 0.28, '#c8c6be');
      bx(g, 6.25, 3.05, 0.18, 0.65, 0.50, 0.30, '#4a4c4e');
      bx(g, 8.20, 2.86, 0.28, 4.40, 0.16, 0.58, WHT2);
      addDecoCrown(g, 3.8, 2.6, 0.42);
      addDecoCrown(g, 8.2, 2.8, 0.48);
    }

    // Ochava SO (de (-187.0, 32.4) a (-184.4, 35.4), largo 3.97 m)
    {
      const dx = xCh - xW, dz = zSW - zCh, W_CH = Math.hypot(dx, dz);
      const ryCh = -Math.atan2(dz, dx);
      const g = group((xW + xCh) / 2, (zCh + zSW) / 2, ryCh);
      bx(g, 0, 2.86, 0.30, W_CH + 0.48, 0.16, 0.62, WHT2);
      bx(g, 0, 0.06, 0.04, 2.60, 2.45, 0.06, '#4a2e1c');
      bx(g, 0, 0.14, 0.08, 2.44, 2.28, 0.04, '#2a363c');
      for (const sx of [-0.50, 0.50]) bx(g, sx, 0.08, 0.11, 0.08, 2.40, 0.04, '#6b4228');
      bx(g, 0, 1.05, 0.11, 0.98, 0.06, 0.03, '#6b4228');
      addDecoCrown(g, 0, W_CH - 0.15, 0.56);
    }

    // Cara sur diagonal paralela a Bv. Ferrocarril NE (de (-184.4, 35.4) a (-175.0, 38.74), largo 9.98 m)
    {
      const dx = xE - xCh, dz = zSE - zSW, LEN = Math.hypot(dx, dz);
      const ryS = -Math.atan2(dz, dx);
      const g = group(xCh, zSW, ryS);
      bx(g, LEN / 2, 2.86, 0.28, LEN + 0.30, 0.16, 0.58, WHT2);
      for (const hy of [3.75, 4.35]) bx(g, LEN / 2, hy, 0.045, LEN, 0.09, 0.06, WHT2);
      // Ventana ancha persiana gris + AC + ventana reja + puerta lateral (proporcional a 9.98 m)
      bx(g, 2.45, 0.90, 0.04, 2.20, 1.52, 0.06, '#7a7c78');
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.10, 1.44), shutterMat);
      sh.position.set(2.45, 1.66, 0.10); g.add(sh);
      bx(g, 4.35, 1.80, 0.16, 0.54, 0.42, 0.26, '#5c4b3c');
      bx(g, 6.25, 0.90, 0.04, 1.85, 1.52, 0.06, '#485258');
      for (let k = -3; k <= 3; k++) bx(g, 6.25 + k * 0.25, 0.90, 0.095, 0.024, 1.52, 0.02, '#c8c8c2');
      bx(g, 8.65, 0.06, 0.04, 0.88, 2.45, 0.06, '#383c40');
      addDecoCrown(g, 2.5, 2.5, 0.48);
      addDecoCrown(g, 7.9, 2.1, 0.38);
    }

    // Colisiones siguiendo el volumen real en diagonal
    addCol(xW, zN, xE, zCh);
    addColOBB((xCh + xE) / 2, (zCh + zSE) / 2 - 0.5, 5.1, 2.8, -Math.atan2(zSE - zSW, xE - xCh));
    mapRects.push([xW, zN, xE, zSW, WHT]);
  }

  // ---- ÁRBOLES DE VEREDA SOBRE SANTA FE (alineados contra el cordón x = -189.88 + árbol en cantero SF2) ----
  if (ctx.addTree) {
    const sfTrees = [-25.5, -18.5, -15.5, 0.5, 4.2, 9.8, 14.8, 23.4];
    for (const tz of sfTrees) {
      ctx.addTree(X_SF - 2.88, tz, 0.85, false, ['#4c7b30', '#588838', '#45722b']);
    }
    // Árbol frondoso dentro del cantero elevado de cemento en SF2
    ctx.addTree(X_SF - 2.55, -10.7, 0.85, false, ['#46782d', '#548a38']);
  }

  // ==================================================================================================
  // LADO SUR — LA RIOJA / MAIPÚ (continuación desde SF5 en (-172.0, 39.2) hasta x = -132.4,
  // dejando ~27 m libres hacia Córdoba x = -105.5 para las casas restantes de la cuadra)
  // ==================================================================================================
  const makeStoneTex = () => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#9c9488'; c.fillRect(0, 0, 256, 256);
    const cols = ['#b5a694', '#9e8f7e', '#c2b6a4', '#8b7f72', '#a8927c', '#92887c'];
    let sd = 731;
    const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 160; i++) {
      const cx = rn() * 256, cy = rn() * 256, rx = 10 + rn() * 22, ry = 8 + rn() * 16;
      c.fillStyle = cols[(rn() * cols.length) | 0];
      c.beginPath();
      const n = 5 + ((rn() * 3) | 0);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + rn() * 0.3;
        const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
        if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#6c655c'; c.lineWidth = 2; c.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const makeIvyTex = () => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#1e3218'; c.fillRect(0, 0, 256, 256);
    const cols = ['#284420', '#335528', '#3f6732', '#223a1b', '#497338', '#2d4d23'];
    let sd = 919;
    const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 650; i++) {
      const x = rn() * 256, y = rn() * 256, r = 3 + rn() * 6;
      c.fillStyle = cols[(rn() * cols.length) | 0];
      c.beginPath(); c.ellipse(x, y, r, r * 0.72, rn() * Math.PI, 0, Math.PI * 2); c.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const lrStoneTex = makeStoneTex();
  const lrStoneMat = (rx = 2, ry = 1) => {
    const t = lrStoneTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return lam({ map: t });
  };
  const ivyTex = makeIvyTex();
  const ivyMat = (rx = 3, ry = 2) => {
    const t = ivyTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return lam({ map: t });
  };

  const addAcSmall = (g, cx, cy, cz) => {
    bx(g, cx, cy, cz + 0.14, 0.72, 0.48, 0.28, '#e2e2dc');
    bx(g, cx - 0.12, cy + 0.06, cz + 0.30, 0.34, 0.34, 0.03, '#363a3e');
    bx(g, cx + 0.20, cy + 0.08, cz + 0.295, 0.14, 0.30, 0.02, '#b8bcb8');
  };

  const Z_RIOJA = 42.0; // línea municipal recta de La Rioja (calzada eje z = 50.0, cordón z = 45.5)

  // Textura de ladrillo visto claro/arena para LR6
  const makeTanBrickTex = () => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#c2b9aa'; c.fillRect(0, 0, 256, 256);
    const cols = ['#ab927c', '#b69d87', '#9c836e', '#a58c76', '#b09782'];
    const rows = 16, bw = 32, bh = 16;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let x = -bw; x < 256 + bw; x += bw) {
        c.fillStyle = cols[(r * 5 + ((x / bw) | 0) * 11 + 41) % cols.length];
        c.fillRect(x + off + 1, r * bh + 1, bw - 2, bh - 2);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const tanBrickTex = makeTanBrickTex();
  const tanBrickMat = (rx = 2, ry = 2) => {
    const t = tanBrickTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return lam({ map: t });
  };

  // ---- LR1 (de (-175.0, 38.74) a (-166.6, 42.0), largo diagonal 9.01 m):
  //      casa celeste/menta de 2 plantas con franja y zócalo verde salvia oscuro, portón de 3 hojas en arco ----
  {
    const x0 = -175.0, z0 = 38.74, x1 = -166.6, z1 = Z_RIOJA;
    const zBack = 29.2, H = 5.15;
    const MINT = '#b5cfc9', SAGE = '#4f7363', WHT = '#ecece6';
    const dx = x1 - x0, dz = z1 - z0, LEN = Math.hypot(dx, dz);
    const ry = -Math.atan2(dz, dx);

    const polyLR1 = [[x0, zBack], [x1, zBack], [x1, z1], [x0, z0]];
    extrudePoly(polyLR1, 0, H, MINT);
    extrudePoly(polyLR1, H + 0.015, 0.10, '#6a726c');

    // Vereda diagonal de transición (mismo nivel .208 -> .223 que playón SF5, empalmando con cordón de La Rioja en x=-171.25)
    const curb0 = 45.12, xJoin = -171.25, curb1 = 45.50;
    fillPoly([[x0, z0], [x1, z1], [x1, curb1], [xJoin, curb1], [x0, curb0]], .208, '#cbc5b8');
    // Pastos elevados (+1.4 cm sobre vereda para cero Z-fighting)
    fillPoly([[-174.6, 41.6], [-171.6, 42.6], [-171.2, 45.32], [-174.6, 44.98]], .222, '#6b9440');
    fillPoly([[-168.8, 43.3], [-166.7, 43.5], [-166.7, 45.38], [-168.4, 45.38]], .222, '#6b9440');
    // Cordón sólido solo en el tramo diagonal (-175.0 .. -171.25) antes de que arranque el cordón automático de La Rioja
    {
      const clen = Math.hypot(xJoin - x0, curb1 - curb0);
      const gc = group((x0 + xJoin) / 2, (curb0 + curb1) / 2, -Math.atan2(curb1 - curb0, xJoin - x0));
      bx(gc, 0, 0.012, 0, clen + 0.08, 0.214, 0.20, '#aba69b');
    }

    const g = group(x0, z0, ry);
    bx(g, LEN / 2, H - 0.62, 0.045, LEN, 0.62, 0.06, SAGE);
    // Zócalo en tramos separados (sin cruzarse con las puertas/portón para cero Z-fighting)
    bx(g, 0.26, 0, 0.045, 0.52, 0.62, 0.06, SAGE);
    bx(g, 2.48, 0, 0.045, 1.42, 0.62, 0.06, SAGE);
    bx(g, 6.06, 0, 0.045, 0.72, 0.62, 0.06, SAGE);
    bx(g, 8.45, 0, 0.045, 1.12, 0.62, 0.06, SAGE);
    bx(g, LEN / 2, 2.84, 0.24, LEN + 0.12, 0.15, 0.48, SAGE);
    addAcSmall(g, 0.58, 2.99, 0.06);

    bx(g, 1.15, 0.06, 0.055, 1.24, 2.38, 0.06, '#7a7e7c');
    bx(g, 1.15, 0.10, 0.105, 1.08, 2.28, 0.04, '#cfd3d0');
    for (const sx of [-0.24, 0.24]) bx(g, 1.15 + sx, 0.55, 0.135, 0.38, 1.65, 0.02, '#4a5458');
    for (let k = -3; k <= 3; k++) bx(g, 1.15 + k * 0.16, 0.14, 0.155, 0.022, 2.18, 0.02, '#2e3234');
    bx(g, 2.30, 0.65, 0.055, 0.88, 1.10, 0.03, '#9a968c');

    bx(g, 4.45, 0.04, 0.055, 2.52, 2.36, 0.06, '#7c827e');
    bx(g, 4.45, 0.06, 0.105, 2.36, 2.28, 0.04, WHT);
    for (const sx of [-0.76, 0, 0.76]) {
      bx(g, 4.45 + sx, 0.98, 0.138, 0.56, 1.22, 0.02, '#485258');
      bx(g, 4.45 + sx, 1.58, 0.155, 0.56, 0.04, 0.02, WHT);
      bx(g, 4.45 + sx, 1.28, 0.155, 0.56, 0.04, 0.02, WHT);
      bx(g, 4.45 + sx, 0.98, 0.155, 0.04, 1.22, 0.02, WHT);
    }
    for (const sx of [-0.39, 0.39]) bx(g, 4.45 + sx, 0.08, 0.142, 0.035, 2.24, 0.02, '#b6bab6');

    bx(g, 6.05, 2.02, 0.14, 0.18, 0.30, 0.18, '#26292c');

    bx(g, 7.15, 0.04, 0.055, 1.46, 2.36, 0.06, '#7c827e');
    bx(g, 7.15, 0.06, 0.105, 1.32, 2.28, 0.04, WHT);
    for (const sx of [-0.30, 0.30]) {
      bx(g, 7.15 + sx, 0.98, 0.138, 0.44, 1.20, 0.02, '#485258');
      bx(g, 7.15 + sx, 1.38, 0.155, 0.44, 0.035, 0.02, WHT);
    }

    for (const wx of [4.45, 7.15]) {
      bx(g, wx, 3.48, 0.055, 1.24, 0.98, 0.06, SAGE);
      bx(g, wx, 3.54, 0.095, 1.08, 0.84, 0.03, '#a8aaa6');
      bx(g, wx, 3.54, 0.125, 0.04, 0.84, 0.02, '#626868');
    }

    {
      const bg = new THREE.Group(); bg.position.set(8.25, 0.21, 0.42); bg.rotation.y = 0.08;
      const wg = new THREE.TorusGeometry(0.28, 0.025, 5, 10), wm = lam({ color: '#24272b' });
      for (const wx of [-0.46, 0.46]) { const w = new THREE.Mesh(wg, wm); w.position.set(wx, 0.30, 0); bg.add(w); }
      poleIn(bg, [-0.46, 0.30, 0], [-0.05, 0.66, 0], 0.02, '#2d5c4e');
      poleIn(bg, [-0.05, 0.66, 0], [0.34, 0.68, 0], 0.02, '#2d5c4e');
      poleIn(bg, [0.46, 0.30, 0], [0.30, 0.86, 0], 0.02, '#2d5c4e');
      g.add(bg);
    }
    poleIn(g, [1.6, 0.20, 3.65], [1.6, 0.92, 3.65], 0.028, '#383c3e');
    bx(g, 1.6, 0.62, 3.65, 0.82, 0.55, 0.50, '#4a4e4c');

    addCol(x0, zBack, x1, z0);
    addColOBB((x0 + x1) / 2, (z0 + z1) / 2 - 1.2, LEN / 2, 1.6, ry);
    mapRects.push([x0, zBack, x1, z1, MINT]);
  }

  // ---- Vereda recta sobre La Rioja completa (x = -166.6 .. -102.0, z = 42.0 .. 45.5) + esquina SE Córdoba + ochava pavimentada ----
  flat.rect(-166.6, Z_RIOJA, -102.0, 45.5, .204, '#cbc5b8');
  flat.rect(-105.5, 30.0, -102.0, 42.0, .204, '#cbc5b8');
  flat.rect(-108.3, 39.2, -105.5, 42.0, .204, '#cbc5b8');       // triángulo pavimentado delante de la ochava SE
  // Franjas de pasto contra el cordón de La Rioja (sin superponer con huellas ni entradas -> cero Z-fighting)
  flat.rect(-166.4, 43.45, -158.8, 45.42, .212, '#6b9440');    // frente a LR2
  flat.rect(-155.4, 43.45, -154.2, 45.42, .212, '#6b9440');    // entre LR3 y LR4
  flat.rect(-151.2, 43.45, -141.3, 45.42, .212, '#6b9440');    // frente a LR4 derecha y LR5
  flat.rect(-138.3, 43.45, -128.4, 45.42, .212, '#6b9440');    // frente a LR6 (casa ladrillo) y LR7 izq
  // Frente a LR7 der, LR8 (dejando hueco limpio para las 2 huellas de hormigón sin superposición!) y LR9
  flat.rect(-125.6, 43.45, -122.45, 45.42, .212, '#6b9440');
  flat.rect(-121.80, 43.45, -121.15, 45.42, .212, '#6b9440');
  flat.rect(-120.50, 43.45, -108.4, 45.42, .212, '#6b9440');
  // Pasto sobre Córdoba (lado oeste de la vereda frente a LR9)
  flat.rect(-103.5, 30.2, -102.08, 39.4, .212, '#6b9440');

  // ---- LR2 (x = -166.6 .. -159.8, ancho 6.8 m): casa baja de piedra irregular/laja + parapeto revocado ----
  {
    const x0 = -166.6, x1 = -159.8, W = x1 - x0, D = 11.5, H = 3.65;
    const g = group(x0, Z_RIOJA, 0);

    bx(g, W / 2, 0, -D / 2 - 0.04, W, H, D - 0.04, '#aca69c');
    const stBox = new THREE.Mesh(new THREE.BoxGeometry(W, 1.85, 0.06), lrStoneMat(2.8, 1.2));
    stBox.position.set(W / 2, 0.65 + 0.925, 0.00); g.add(stBox);
    bx(g, W / 2, 0, 0.015, W, 0.65, 0.06, '#6e5e56');
    const parBox = new THREE.Mesh(new THREE.BoxGeometry(W, H - 2.50, 0.06), plasterMat(2.2, 0.8));
    parBox.position.set(W / 2, 2.50 + (H - 2.50) / 2, 0.00); g.add(parBox);
    bx(g, W / 2, 2.46, 0.055, W + 0.04, 0.09, 0.12, '#9e988e');
    addAcSmall(g, 0.54, 2.28, 0.04);

    bx(g, 1.42, 1.05, 0.045, 1.38, 1.18, 0.06, '#848682');
    const shL = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.96), shutterMat);
    shL.position.set(1.42, 1.72, 0.095); g.add(shL);
    bx(g, 1.42, 1.02, 0.085, 1.44, 0.08, 0.12, '#d8d4cc');

    bx(g, 3.05, 0.22, 0.045, 0.88, 2.12, 0.06, '#888a86');
    bx(g, 3.05, 0.24, 0.085, 0.76, 2.04, 0.04, '#ecece8');
    bx(g, 2.32, 0.36, 0.055, 0.32, 0.44, 0.06, '#e0dfd8');

    bx(g, 5.05, 1.05, 0.045, 1.85, 1.22, 0.06, '#50585c');
    bx(g, 5.05, 1.10, 0.082, 1.74, 0.65, 0.03, '#d4d6d2');
    for (let k = -3; k <= 3; k++) bx(g, 5.05 + k * 0.24, 1.10, 0.105, 0.024, 0.65, 0.02, '#ecece6');
    const shR = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.52), shutterMat);
    shR.position.set(5.05, 2.00, 0.108); g.add(shR);
    bx(g, 5.05, 1.02, 0.085, 1.92, 0.08, 0.12, '#d8d4cc');
    bx(g, 3.4, H, -5.2, 0.90, 0.95, 0.90, '#3e4246');

    addCol(x0, Z_RIOJA - D, x1, Z_RIOJA);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, '#9e9284']);
  }

  // ---- LR3 (x = -159.8 .. -154.6, ancho 5.2 m): garaje bajo beige con portón blanco de 3 hojas ----
  {
    const x0 = -159.8, x1 = -154.6, W = x1 - x0, D = 11.0, H = 3.55;
    const g = group(x0, Z_RIOJA, 0);

    bx(g, W / 2, 0, -D / 2, W, H, D, '#cfc9bc');
    const par3 = new THREE.Mesh(new THREE.BoxGeometry(W, 0.95, 0.06), plasterMat(1.8, 0.7));
    par3.position.set(W / 2, 2.60 + 0.475, 0.01); g.add(par3);
    bx(g, W / 2, 2.52, 0.06, W + 0.04, 0.12, 0.14, '#a69e90');
    bx(g, W / 2, H - 0.14, 0.055, W + 0.04, 0.14, 0.12, '#8e867a');

    bx(g, W / 2, 0.06, 0.045, 2.58, 2.26, 0.06, '#9c9890');
    bx(g, W / 2, 0.08, 0.085, 2.44, 2.18, 0.04, '#eeeeea');
    for (const sx of [-0.40, 0.40]) bx(g, W / 2 + sx, 0.08, 0.115, 0.03, 2.16, 0.02, '#c0c2be');
    bx(g, W / 2, 1.15, 0.115, 2.42, 0.03, 0.02, '#c8cac6');

    addCol(x0, Z_RIOJA - D, x1, Z_RIOJA);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, '#cfc9bc']);
  }

  // ---- LR4 (x = -154.6 .. -148.0, ancho 6.6 m): casa blanca prolija (n° 305) con portón + puerta + ventana + moto roja ----
  {
    const x0 = -154.6, x1 = -148.0, W = x1 - x0, D = 11.5, H = 3.95;
    const WHT = '#ecece8';
    const g = group(x0, Z_RIOJA, 0);

    bx(g, W / 2, 0, -D / 2, W, H, D, WHT);
    bx(g, W - 0.44, H, -0.35, 0.88, 0.24, 0.70, WHT);

    bx(g, 1.48, 0.04, 0.045, 2.42, 2.58, 0.06, '#a4a6a2');
    bx(g, 1.48, 0.06, 0.085, 2.28, 2.50, 0.04, '#f4f4f0');
    for (const sx of [-0.38, 0.38]) bx(g, 1.48 + sx, 0.08, 0.118, 0.03, 2.02, 0.02, '#c4c6c2');
    for (const sx of [-0.74, 0, 0.74]) bx(g, 1.48 + sx, 2.18, 0.118, 0.64, 0.30, 0.02, '#3a444a');

    bx(g, 3.22, 0.08, 0.045, 0.88, 2.24, 0.06, '#a4a6a2');
    bx(g, 3.22, 0.10, 0.085, 0.76, 2.16, 0.04, '#f4f4f0');
    bx(g, 3.22, 0.204, 0.18, 0.88, 0.10, 0.24, '#d8d8d2');

    bx(g, 5.10, 1.15, 0.045, 1.48, 1.08, 0.06, '#40484e');
    for (let k = -3; k <= 3; k++) bx(g, 5.10 + k * 0.20, 1.15, 0.095, 0.022, 1.08, 0.02, '#2a2e32');
    bx(g, 5.10, 1.65, 0.095, 1.48, 0.025, 0.02, '#2a2e32');
    bx(g, 4.62, 1.82, 0.105, 0.28, 0.18, 0.02, '#f2f0e6');
    bx(g, 6.08, 1.18, 0.05, 0.24, 0.34, 0.05, '#2b2e32');

    bx(g, 4.2, H, -3.5, 0.85, 0.95, 0.85, '#b8b4aa');
    poleIn(g, [6.25, 0.20, 2.35], [6.25, 0.92, 2.35], 0.026, '#383c3e');
    bx(g, 6.25, 0.62, 2.35, 0.82, 0.52, 0.44, '#484c4a');
    poleIn(g, [0.10, 0.20, 0.42], [0.10, 6.20, 0.42], 0.09, '#7a7268');

    addCol(x0, Z_RIOJA - D, x1, Z_RIOJA);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, WHT]);
  }

  // ---- LR5 (x = -148.0 .. -141.2, ancho 6.8 m): casa icónica cubierta de enredadera verde con aberturas violetas ----
  {
    const x0 = -148.0, x1 = -141.2, W = x1 - x0, D = 11.0, H = 3.75;
    const VIO = '#7e5d92', VIO_D = '#5e4370', CREAM = '#dad4c8';
    const g = group(x0, Z_RIOJA, 0);

    bx(g, W / 2, 0, -D / 2 - 0.05, W, H, D - 0.05, '#c8c2b6');
    const ivyFront = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, H + 0.04, 0.09), ivyMat(3.0, 1.8));
    ivyFront.position.set(W / 2, H / 2, 0.01); g.add(ivyFront);
    // Costado este visible hacia la cochera de LR6 también cubierto de enredadera
    const ivySide = new THREE.Mesh(new THREE.BoxGeometry(0.08, H + 0.04, D), ivyMat(4.5, 1.8));
    ivySide.position.set(W + 0.01, H / 2, -D / 2); g.add(ivySide);

    bx(g, 1.60, 1.12, 0.075, 1.24, 1.24, 0.07, CREAM);
    bx(g, 1.60, 1.18, 0.115, 1.06, 1.08, 0.04, VIO_D);
    for (const sx of [-0.26, 0, 0.26]) bx(g, 1.60 + sx, 1.18, 0.145, 0.04, 1.08, 0.02, VIO);
    for (const sy of [1.46, 1.72, 1.98]) bx(g, 1.60, sy, 0.145, 1.06, 0.04, 0.02, VIO);

    bx(g, 3.62, 0.12, 0.075, 1.02, 2.24, 0.07, CREAM);
    bx(g, 3.62, 0.14, 0.115, 0.86, 2.14, 0.04, VIO);
    for (const sx of [-0.18, 0, 0.18]) bx(g, 3.62 + sx, 0.72, 0.145, 0.10, 1.18, 0.02, '#5a4468');

    bx(g, 5.35, 1.16, 0.075, 1.14, 1.18, 0.07, CREAM);
    bx(g, 5.35, 1.22, 0.115, 0.96, 1.02, 0.04, VIO_D);
    for (const sx of [-0.24, 0, 0.24]) bx(g, 5.35 + sx, 1.22, 0.145, 0.04, 1.02, 0.02, VIO);
    for (const sy of [1.50, 1.74, 1.98]) bx(g, 5.35, sy, 0.145, 0.96, 0.04, 0.02, VIO);

    poleIn(g, [W - 0.18, 0.20, 0.35], [W - 0.18, 6.10, 0.35], 0.085, '#7a7268');

    addCol(x0, Z_RIOJA - D, x1, Z_RIOJA);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, '#335528']);
  }

  // ---- LR6 (x = -141.2 .. -131.0, ancho 10.2 m): CASA DE 2 PISOS DE LADRILLO VISTO CON ARCOS, GALERÍA, TERRAZA BALCÓN Y COCHERA ----
  {
    const x0 = -141.2, x1 = -131.0, W = x1 - x0, D = 12.2;
    const BRK = '#a88e78', WOOD = '#8b5328', WOOD_D = '#683c1b', IRON = '#222528', TRIM_W = '#e4e2dc', TILE = '#9a4f3d';
    const g = group(x0, Z_RIOJA, 0);

    // Helper para pared/caja con textura de ladrillo claro
    const brickBox = (cx, y0, cz, w, h, d, rx = 2, ry = 1.5) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tanBrickMat(rx, ry));
      m.position.set(cx, y0 + h / 2, cz); g.add(m);
    };

    // Helper para arco 3D relleno (spandrel + borde interior curvo con dovelas, sin Z-fighting)
    const addArchSpandrel = (cx, ySpring, zCenter, span, rise, topY, depth, rx = 1.5, ry = 0.8) => {
      const sh = new THREE.Shape();
      const hw = span / 2;
      sh.moveTo(-hw, 0);
      const segs = 14;
      for (let i = 0; i <= segs; i++) {
        const a = Math.PI - (i / segs) * Math.PI;
        sh.lineTo(Math.cos(a) * hw, Math.sin(a) * rise);
      }
      sh.lineTo(hw, topY - ySpring);
      sh.lineTo(-hw, topY - ySpring);
      sh.closePath();
      const geom = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
      geom.translate(0, 0, -depth / 2);
      const mesh = new THREE.Mesh(geom, tanBrickMat(rx * 0.25, ry * 0.25));
      mesh.position.set(cx, ySpring, zCenter);
      g.add(mesh);
    };

    // Helper para baranda de hierro negro (con barrotes finos y pasamanos)
    const addIronRailing = (ax, az, bx2, bz2, y0, h) => {
      const len = Math.hypot(bx2 - ax, bz2 - az);
      const rg = new THREE.Group();
      rg.position.set(ax, y0, az);
      rg.rotation.y = -Math.atan2(bz2 - az, bx2 - ax);
      bx(rg, len / 2, h - 0.04, 0, len, 0.04, 0.04, IRON);
      bx(rg, len / 2, 0.06, 0, len, 0.03, 0.03, IRON);
      bx(rg, len / 2, h * 0.52, 0, len, 0.025, 0.025, IRON);
      const n = Math.max(3, Math.round(len / 0.14));
      for (let i = 0; i <= n; i++) bx(rg, (i / n) * len, 0, 0, 0.022, h, 0.022, IRON);
      g.add(rg);
    };

    // Helper para maceta de terracota con planta/flores rojas
    const addFlowerPot = (cx, y0, cz, w = 0.42) => {
      bx(g, cx, y0, cz, w, 0.26, 0.24, '#a6543a');
      bx(g, cx, y0 + 0.26, cz, w * 0.92, 0.16, 0.20, '#2f5d24');
      bx(g, cx - w * 0.2, y0 + 0.38, cz + 0.02, 0.10, 0.10, 0.10, '#c82828');
      bx(g, cx + w * 0.18, y0 + 0.40, cz - 0.02, 0.10, 0.10, 0.10, '#d83830');
    };

    // ---- 1) COCHERA PASANTE IZQUIERDA (lx = 0.0 .. 2.75) ----
    // Piso hormigón cochera + patio interior
    bx(g, 1.38, 0.04, -D / 2, 2.76, 0.16, D, '#bcb8ae');
    // Reja y portón vehicular negro en línea municipal (lx = 0.0..2.75, z = 0.02)
    addIronRailing(0.04, 0.02, 2.72, 0.02, 0.20, 2.05);
    bx(g, 1.38, 0.20, 0.02, 0.05, 2.08, 0.05, IRON); // parante central del portón doble
    // Techo de cochera pasante + cuerpo trasero 2do piso (z = -4.2 .. -12.2)
    bx(g, 1.38, 2.86, -8.2, 2.76, 0.22, 8.0, TRIM_W);
    brickBox(1.38, 3.08, -9.2, 2.72, 2.65, 6.0, 2.2, 1.8);
    bx(g, 1.38, 5.73, -9.1, 2.86, 0.16, 6.4, TRIM_W); // alero blanco cuerpo trasero
    // Puerta-ventana de madera en 2do piso trasero + baranda de balcón sobre cochera
    bx(g, 1.78, 3.12, -6.16, 1.15, 2.05, 0.08, WOOD);
    bx(g, 1.78, 3.30, -6.11, 0.92, 1.65, 0.04, '#36424a');
    addIronRailing(0.05, -4.30, 2.70, -4.30, 3.08, 0.95);
    // Camioneta pick-up blanca/gris estacionada adentro de la cochera (z = -6.5)
    {
      const cg = new THREE.Group(); cg.position.set(1.38, 0.20, -6.4);
      bx(cg, 0, 0.42, 0, 1.68, 0.72, 3.6, '#d6d8d8');          // carrocería
      bx(cg, 0, 1.14, -0.35, 1.54, 0.68, 1.65, '#e2e4e4');     // cabina
      bx(cg, 0, 1.20, 0.49, 1.38, 0.54, 0.04, '#2a3640');      // parabrisas
      bx(cg, 0, 0.56, 1.82, 1.20, 0.32, 0.05, '#2b2e32');      // parrilla negra
      for (const sx of [-0.62, 0.62]) bx(cg, sx, 0.72, 1.82, 0.28, 0.18, 0.05, '#f0f0e4'); // faros
      bx(cg, 0, 0.34, 1.86, 1.68, 0.16, 0.12, '#3a3e42');      // paragolpes
      for (const sx of [-0.82, 0.82]) for (const sz of [-1.15, 1.15]) bx(cg, sx, 0.04, sz, 0.22, 0.56, 0.56, '#1e2022');
      g.add(cg);
    }

    // ---- 2) CUERPO CENTRAL DE 2 PISOS CON ARCOS DE MEDIO PUNTO (lx = 2.75 .. 4.75, retranqueado z = -1.65) ----
    // Piso baldosa roja en patio de entrada + reja negra de frente
    bx(g, 3.75, 0.04, -0.85, 2.00, 0.17, 1.75, TILE);
    addIronRailing(2.78, 0.02, 4.72, 0.02, 0.21, 2.05);
    // Volumen principal central (z = -1.65 .. -12.2, altura total 6.05 m)
    brickBox(3.75, 0, -7.2, 2.00, 6.05, 10.5, 2.0, 3.8);
    // PB: arco de medio punto + puerta-ventana de madera barnizada con vidrios repartidos + farolito
    bx(g, 3.75, 0.22, -1.92, 1.48, 2.38, 0.10, '#2a343c');     // fondo vidriado
    bx(g, 3.75, 0.22, -1.84, 1.44, 2.34, 0.05, WOOD);          // marco madera
    for (const sx of [-0.34, 0.34]) {
      bx(g, 3.75 + sx, 0.80, -1.80, 0.52, 1.35, 0.03, '#3c4a52');
      bx(g, 3.75 + sx, 1.25, -1.78, 0.52, 0.03, 0.02, WOOD);
      bx(g, 3.75 + sx, 1.65, -1.78, 0.52, 0.03, 0.02, WOOD);
    }
    addArchSpandrel(3.75, 2.05, -1.66, 1.56, 0.65, 3.05, 0.32, 1.6, 0.8);
    bx(g, 3.75, 2.32, -1.52, 0.16, 0.24, 0.16, IRON);          // farol colgante
    addFlowerPot(3.08, 0.21, -0.95, 0.36);

    // PA: gran ventanal en arco de medio punto + baranda negra + 2 macetas con flores rojas
    bx(g, 3.75, 3.12, -1.90, 1.52, 2.25, 0.08, '#323e46');
    bx(g, 3.75, 3.12, -1.83, 0.06, 2.15, 0.04, WOOD);
    bx(g, 3.75, 4.15, -1.83, 1.48, 0.05, 0.04, WOOD);
    addArchSpandrel(3.75, 4.45, -1.66, 1.58, 0.72, 6.05, 0.32, 1.6, 1.0);
    addIronRailing(2.82, -1.46, 4.68, -1.46, 3.12, 0.92);
    addFlowerPot(3.25, 3.12, -1.56, 0.44);
    addFlowerPot(4.25, 3.12, -1.56, 0.44);
    // Moldura intermedia horizontal entre PB y PA
    bx(g, 3.75, 2.98, -1.56, 2.06, 0.14, 0.36, '#9a806c');

    // ---- 3) CUERPO PRINCIPAL DERECHO DE 2 PISOS (lx = 4.75 .. 10.20, W = 5.45 m) ----
    // A) PLANTA BAJA CON GALERÍA DE 2 ARCOS REALES (z = 0.0 .. -0.92) + VOLUMEN DETRÁS (z = -0.92 .. -12.2)
    brickBox(7.48, 0, -6.56, 5.45, 3.18, 11.28, 3.6, 2.2);
    // Piso interior galería + escalón de mármol blanco
    bx(g, 7.48, 0.04, -0.46, 5.42, 0.17, 0.92, '#c8c4bc');
    bx(g, 5.95, 0.21, -0.10, 1.38, 0.12, 0.42, '#dedcd6');
    // 3 pilares de ladrillo visto en línea municipal (z = -0.18, profundidad 0.36 m)
    brickBox(4.92, 0, -0.18, 0.36, 3.18, 0.36, 0.4, 2.2);
    brickBox(6.88, 0, -0.18, 0.36, 3.18, 0.36, 0.4, 2.2);
    brickBox(9.96, 0, -0.18, 0.36, 3.18, 0.36, 0.4, 2.2);
    // 2 arcos curvos reales sobre la galería (izq: puerta; der: gran ventanal ancho)
    addArchSpandrel(5.90, 2.02, -0.18, 1.62, 0.62, 3.18, 0.36, 1.8, 0.9);
    addArchSpandrel(8.42, 1.98, -0.18, 2.74, 0.72, 3.18, 0.36, 2.6, 0.9);
    // Losa/techo de la galería (= piso de la terraza-balcón) + cornisa fina de ladrillo
    bx(g, 7.48, 3.06, -0.95, 5.52, 0.16, 1.98, '#967c68');
    // Pared lateral oeste de la galería (lx = 4.76)
    brickBox(4.84, 0, -0.58, 0.18, 3.18, 0.85, 0.6, 2.2);
    // Pilastra blanca de medianera en borde derecho (lx = 10.14)
    bx(g, 10.14, 0, -0.18, 0.16, 6.18, 0.42, TRIM_W);

    // Fondo de la galería (z = -0.92): puerta de madera barnizada + gran ventanal con cuadrícula de madera
    // Puerta izquierda (lx = 5.90)
    bx(g, 5.90, 0.24, -0.89, 1.24, 2.38, 0.06, WOOD_D);
    bx(g, 5.90, 0.28, -0.85, 1.08, 2.24, 0.04, WOOD);
    bx(g, 5.90, 0.96, -0.82, 0.82, 1.38, 0.02, '#3c4a52');
    bx(g, 5.90, 1.42, -0.80, 0.82, 0.035, 0.02, WOOD);
    bx(g, 5.90, 1.88, -0.80, 0.82, 0.035, 0.02, WOOD);
    bx(g, 5.90, 0.96, -0.80, 0.035, 1.38, 0.02, WOOD);
    // Gran ventanal derecho con 4 columnas × 3 filas de vidrios repartidos en madera + cantero de ladrillo al pie
    bx(g, 8.42, 0.32, -0.89, 2.68, 2.26, 0.06, WOOD_D);
    bx(g, 8.42, 0.68, -0.85, 2.54, 1.82, 0.03, '#3c4c54');
    bx(g, 8.42, 0.32, -0.85, 2.54, 0.38, 0.04, WOOD);         // zócalo de madera inferior
    for (const sx of [-0.64, 0, 0.64]) bx(g, 8.42 + sx, 0.34, -0.82, 0.05, 2.18, 0.03, WOOD);
    for (const sy of [1.14, 1.60, 2.06]) bx(g, 8.42, sy, -0.82, 2.56, 0.05, 0.03, WOOD);
    brickBox(8.42, 0.20, -0.18, 2.68, 0.30, 0.34, 2.0, 0.4);  // cantero de ladrillo
    bx(g, 8.42, 0.50, -0.18, 2.48, 0.14, 0.22, '#345e28');    // plantitas verdes en el cantero

    // B) PLANTA ALTA RETRANQUEADA (lx = 4.75 .. 10.08, z = -1.90 .. -12.2, y = 3.22 .. 6.18)
    brickBox(7.42, 3.22, -7.05, 5.32, 2.96, 10.3, 3.6, 2.0);
    // Columna blanca en esquina delantera izquierda de PA + viga/alero blanco + techo inclinado claro
    bx(g, 4.92, 3.22, -1.68, 0.28, 2.72, 0.28, TRIM_W);
    bx(g, 7.45, 5.88, -1.58, 5.45, 0.22, 0.72, TRIM_W);
    bx(g, 7.45, 6.10, -6.4, 5.48, 0.24, 10.4, '#b8b2a6');
    // Amplio ventanal/puerta-balcón de madera barnizada con postigos en PA
    bx(g, 7.65, 3.24, -1.88, 2.96, 2.26, 0.08, WOOD_D);
    bx(g, 7.65, 3.30, -1.83, 2.78, 2.14, 0.04, '#36444c');
    for (const sx of [-0.92, -0.32, 0.32, 0.92]) bx(g, 7.65 + sx, 3.30, -1.80, 0.06, 2.14, 0.03, WOOD);
    for (const sy of [3.95, 4.55, 5.10]) bx(g, 7.65, sy, -1.80, 2.78, 0.04, 0.03, WOOD);
    // Postigo abierto a la izquierda del ventanal + AC apoyado en la terraza
    bx(g, 5.95, 3.30, -1.78, 0.42, 2.10, 0.05, WOOD);
    addAcSmall(g, 5.48, 3.24, -1.65);

    // Baranda de hierro negro rodeando la terraza-balcón (frente + costado izq) + macetas con flores rojas
    addIronRailing(4.78, -0.08, 10.02, -0.08, 3.22, 0.98);
    addIronRailing(4.78, -0.08, 4.78, -1.75, 3.22, 0.98);
    addFlowerPot(5.40, 3.22, -0.26, 0.48);
    addFlowerPot(9.55, 3.22, -0.26, 0.48);

    // Soporte metálico de residuos/cartelito en el pasto frente a la entrada
    poleIn(g, [5.85, 0.20, 2.15], [5.85, 1.38, 2.15], 0.022, '#4a4e52');
    bx(g, 5.85, 1.36, 2.15, 0.48, 0.05, 0.14, '#5a5e62');

    addCol(x0 + 2.75, Z_RIOJA - D, x1, Z_RIOJA);
    addCol(x0, Z_RIOJA - D, x0 + 2.75, Z_RIOJA - 4.2);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, BRK]);
  }

  // ---- LR7 (x = -131.0 .. -123.0, ancho 8.0 m): viejo comercio Art Déco beige con persianas marrones oxidadas ----
  {
    const x0 = -131.0, x1 = -123.0, W = x1 - x0, D = 12.0, H = 4.45;
    const BEIGE = '#d2ccc0', RUST = '#78523a', RUST_D = '#5c3c28';
    const g = group(x0, Z_RIOJA, 0);

    bx(g, W / 2, 0, -D / 2, W, H, D, BEIGE);
    // Parapeto Art Déco escalonado envejecido + 3 molduras horizontales a cada lado
    const par7 = new THREE.Mesh(new THREE.BoxGeometry(W, 1.30, 0.06), plasterMat(2.5, 0.8));
    par7.position.set(W / 2, 3.18 + 0.65, 0.01); g.add(par7);
    bx(g, W / 2, H, -0.30, 3.2, 0.22, 0.60, '#9e9a90');
    bx(g, W / 2, H + 0.22, -0.30, 1.8, 0.16, 0.60, '#969288');
    bx(g, W / 2, 3.12, 0.09, W + 0.06, 0.14, 0.20, '#b0aaa0');
    for (const sy of [3.55, 3.78, 4.02]) {
      bx(g, 1.55, sy, 0.06, 2.65, 0.07, 0.06, '#a6a096');
      bx(g, W - 1.55, sy, 0.06, 2.65, 0.07, 0.06, '#a6a096');
    }
    // Zócalo gris piedra
    bx(g, W / 2, 0, 0.04, W, 0.56, 0.08, '#8a867e');
    // 4 pilares salientes dividiendo los 3 vanos
    for (const px of [0.46, 2.86, 5.14, W - 0.46]) bx(g, px, 0.54, 0.07, 0.78, 2.58, 0.14, BEIGE);
    // Vano izquierdo y derecho: persianas oxidadas marrones
    for (const vx of [1.66, W - 1.66]) {
      bx(g, vx, 0.56, 0.035, 1.62, 2.50, 0.05, RUST);
      for (let k = 0; k < 14; k++) bx(g, vx, 0.66 + k * 0.17, 0.068, 1.58, 0.02, 0.015, RUST_D);
    }
    // Vano central: portón oxidado con rejas verticales + persiana enrollable arriba
    bx(g, W / 2, 0.06, 0.035, 1.52, 2.98, 0.05, '#3a3430');
    bx(g, W / 2, 0.08, 0.065, 1.44, 2.20, 0.03, RUST_D);
    for (let k = -3; k <= 3; k++) bx(g, W / 2 + k * 0.20, 0.98, 0.095, 0.028, 1.24, 0.02, '#2a2624');
    bx(g, W / 2, 2.30, 0.075, 1.46, 0.72, 0.03, '#a49b8e'); // persiana superior

    addCol(x0, Z_RIOJA - D, x1, Z_RIOJA);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, BEIGE]);
  }

  // ---- LR8 (x = -123.0 .. -117.2, ancho 5.8 m): casa rosada de 2 pisos con parapeto ondulado y AC empotrado ----
  {
    const x0 = -123.0, x1 = -117.2, W = x1 - x0, D = 11.5, H = 5.25;
    const PINK = '#dfa09c', ZOC_G = '#8a8c90';
    const g = group(x0, Z_RIOJA, 0);

    bx(g, W / 2, 0, -D / 2, W, H, D, PINK);
    bx(g, W / 2, 0, 0.04, W, 0.52, 0.08, ZOC_G);
    // Remate superior festoneado/ondulado
    for (let k = 0; k < 14; k++) bx(g, 0.22 + k * 0.41, H, -0.10, 0.28, 0.14, 0.24, PINK);
    // PB: puerta blanca vidriada izquierda + ventana persiana blanca + tablero blanco inferior
    bx(g, 0.96, 0.08, 0.045, 0.88, 2.15, 0.06, '#a48a88');
    bx(g, 0.96, 0.10, 0.085, 0.78, 2.08, 0.04, '#f0f0ec');
    bx(g, 0.96, 0.82, 0.115, 0.52, 1.18, 0.02, '#485258');
    bx(g, 3.22, 1.05, 0.045, 1.98, 1.24, 0.06, '#96807e');
    const sh8 = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.16), shutterMat);
    sh8.position.set(3.22, 1.67, 0.095); g.add(sh8);
    bx(g, 3.22, 0.16, 0.055, 0.92, 0.86, 0.04, '#ecece8');
    bx(g, 5.25, 1.18, 0.05, 0.26, 0.34, 0.05, '#34383c');
    // PA: ventana izq + ventana ancha derecha con reja blanca + AC de ventana empotrado
    bx(g, 1.02, 3.35, 0.045, 0.96, 1.06, 0.06, '#96807e');
    const sh8u1 = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.98), shutterMat);
    sh8u1.position.set(1.02, 3.88, 0.095); g.add(sh8u1);
    bx(g, 3.18, 3.35, 0.045, 1.82, 1.06, 0.06, '#96807e');
    const sh8u2 = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.98), shutterMat);
    sh8u2.position.set(3.18, 3.88, 0.095); g.add(sh8u2);
    for (let k = -4; k <= 4; k++) bx(g, 3.18 + k * 0.20, 3.35, 0.115, 0.022, 1.06, 0.02, '#e8e8e2');
    bx(g, 4.66, 3.92, 0.10, 0.72, 0.48, 0.22, '#62686c');   // AC de ventana empotrado
    bx(g, 4.66, 3.96, 0.22, 0.58, 0.38, 0.03, '#3c4044');

    // Canasto de basura en el pasto
    poleIn(g, [4.6, 0.20, 2.25], [4.6, 0.92, 2.25], 0.026, '#383c3e');
    bx(g, 4.6, 0.62, 2.25, 0.85, 0.52, 0.46, '#484c4a');

    addCol(x0, Z_RIOJA - D, x1, Z_RIOJA);
    mapRects.push([x0, Z_RIOJA - D, x1, Z_RIOJA, PINK]);
  }

  // ---- LR9 (x = -117.2 .. -105.5, z = 34.6 .. 42.0): ESQUINA SE ART DÉCO GRIS-BEIGE CON OCHAVA SOBRE CÓRDOBA ----
  {
    const x0 = -117.2, xE = -105.5, zN = 34.6, zS = Z_RIOJA, CH = 2.8;
    const xCh = xE - CH, zCh = zS - CH; // (-108.3, 42.0) -> (-105.5, 39.2)
    const H = 4.80;
    const GRY = '#c0bbb0', ZOC_D = '#787e84';

    const polySE = [[x0, zN], [xE, zN], [xE, zCh], [xCh, zS], [x0, zS]];
    extrudePoly(polySE, 0, H, GRY);
    extrudePoly(polySE, H + 0.015, 0.10, '#969288');

    // Helper para las 3 acanaladuras Art Déco verticales sobre dintel
    const addDecoFlutes = (g, cx, y0, yTop) => {
      bx(g, cx, y0 - 0.10, 0.08, 1.85, 0.10, 0.16, '#aba69a');
      for (const sx of [-0.42, 0, 0.42]) bx(g, cx + sx, y0, 0.055, 0.24, yTop - y0, 0.07, '#b4afa2');
    };

    // Cara La Rioja (x = -117.2 .. -108.3, largo 8.9 m, mirando +Z)
    {
      const LEN = xCh - x0;
      const g = group(x0, zS, 0);
      bx(g, LEN / 2, 0, 0.04, LEN, 0.78, 0.08, ZOC_D);
      // Puerta doble blanca descascarada con vidrios repartidos + persiana blanca + 3 acanaladuras arriba
      bx(g, 2.45, 0.08, 0.05, 1.48, 2.95, 0.06, '#585c60');
      bx(g, 2.45, 0.10, 0.09, 1.34, 2.15, 0.04, '#eaeae4');
      for (const sx of [-0.32, 0.32]) bx(g, 2.45 + sx, 1.15, 0.12, 0.46, 0.95, 0.02, '#b4946c');
      const shD = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.76), shutterMat);
      shD.position.set(2.45, 2.62, 0.10); g.add(shD);
      addDecoFlutes(g, 2.45, 3.12, H + 0.16);
      // Vano alto cegado blanco (lx = 5.45)
      bx(g, 5.45, 0.10, 0.05, 1.18, 2.65, 0.06, '#dcdcd6');
      bx(g, 5.45, 2.82, 0.08, 1.32, 0.10, 0.14, '#aba69a');
      // Ventana derecha con persiana blanca cerrada (lx = 7.45)
      bx(g, 7.45, 0.92, 0.05, 1.56, 1.62, 0.06, '#84888c');
      const shW = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.52), shutterMat);
      shW.position.set(7.45, 1.73, 0.10); g.add(shW);
      bx(g, 7.45, 2.62, 0.08, 1.68, 0.10, 0.14, '#aba69a');
    }

    // Ochava SE ((-108.3, 42.0) -> (-105.5, 39.2), largo 3.96 m, mirando SE)
    {
      const dx = xE - xCh, dz = zCh - zS, W_CH = Math.hypot(dx, dz);
      const g = group((xCh + xE) / 2, (zS + zCh) / 2, -Math.atan2(dz, dx));
      bx(g, 0, 0, 0.04, W_CH, 0.78, 0.08, ZOC_D);
      // Puerta comercial rehundida blanca vidriada + persiana enrollable arriba + 3 acanaladuras Art Déco
      bx(g, 0, 0.08, 0.04, 1.68, 3.12, 0.08, '#4a5054');
      bx(g, 0, 0.10, 0.08, 1.48, 2.15, 0.04, '#e6e8ea');
      bx(g, 0, 0.35, 0.11, 0.62, 1.78, 0.02, '#3a4a52');
      const shCh = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.95), shutterMat);
      shCh.position.set(0, 2.70, 0.10); g.add(shCh);
      addDecoFlutes(g, 0, 3.30, H + 0.24);
      // 2 maceteros bajos redondos de terracota con plantas a ambos lados de la ochava
      for (const mx of [-2.45, 2.45]) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.28, 12), lam({ color: '#b46e52' }));
        pot.position.set(mx, 0.34, 3.35); g.add(pot);
        const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 10), lam({ color: '#3b6a2c' }));
        pl.position.set(mx, 0.50, 3.35); g.add(pl);
      }
    }

    // Cara Córdoba (x = -105.5, z = 39.2 .. 30.0, mirando +X)
    {
      const LEN = zCh - zN;
      const g = group(xE, zCh, Math.PI / 2);
      bx(g, LEN / 2, 0, 0.04, LEN, 0.78, 0.08, ZOC_D);
      bx(g, 2.25, 0.86, 0.05, 1.56, 1.88, 0.06, '#48545c');
      bx(g, 2.25, 1.48, 0.09, 1.44, 0.04, 0.02, '#e4e4de');
      const shC = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.58), shutterMat);
      shC.position.set(2.25, 2.42, 0.10); g.add(shC);
      bx(g, 2.25, 2.80, 0.08, 1.68, 0.10, 0.14, '#aba69a');
    }

    // Poste rojo de alumbrado público sobre La Rioja en esquina SE
    poleIn(group(-111.0, 44.8, 0), [0, 0.20, 0], [0, 7.2, 0], 0.085, '#c84b31');

    addCol(x0, zN, xE, zCh);
    addCol(x0, zCh, xCh, zS);
    mapRects.push([x0, zN, xE, zS, GRY]);
  }

  // ---- ÁRBOLES DE VEREDA SOBRE LA RIOJA COMPLETA (alineados contra el cordón z = 44.85) ----
  if (ctx.addTree) {
    const lrTrees = [
      [-166.8, 44.95, 0.90],   // entre LR1 y LR2
      [-159.8, 44.85, 1.05],   // árbol grande entre LR2 y LR3
      [-154.6, 44.85, 0.85],   // frente a LR3/LR4
      [-147.0, 44.85, 1.00],   // frente a LR5 izquierda
      [-141.5, 44.85, 1.00],   // frente a LR5 derecha / cochera LR6
      [-132.5, 44.85, 1.05],   // frente a LR6 derecha
      [-128.8, 44.85, 1.00],   // frente a LR7 izquierda
      [-122.2, 44.85, 1.05],   // frente a LR8 rosada
      [-113.0, 44.85, 1.05],   // frente a LR9 esquina SE
      [-108.5, 44.85, 0.95],   // cerca de ochava SE
    ];
    for (const [tx, tz, sc] of lrTrees) {
      ctx.addTree(tx, tz, sc, false, ['#4c7b30', '#588838', '#45722b']);
    }
  }

  // ==================================================================================================
  // LADO ESTE — CALLE CÓRDOBA OESTE (x = -105.5, desde esquina SE LR9 z = +34.6 hasta La Imperial z = -28.8)
  // ==================================================================================================
  const X_CB = -105.5;
  // Vereda continua sobre Córdoba (-28.8 .. +34.6, x = -105.5 .. -102.0)
  flat.rect(X_CB, -28.8, -102.0, 34.6, .204, '#cbc5b8');
  // Franjas de pasto junto al cordón de Córdoba (dejando libres entradas vehiculares CB3, CB5, CB6, CB7)
  flat.rect(-103.5, 25.0, -102.08, 34.4, .212, '#6b9440');     // frente a CB1
  flat.rect(-103.5, 14.6, -102.08, 24.4, .212, '#6b9440');     // frente a CB2 y CB3 casa
  flat.rect(-103.5, 0.4, -102.08, 11.4, .212, '#6b9440');      // frente a CB4 y CB5 casa
  flat.rect(-103.5, -14.8, -102.08, -3.6, .212, '#6b9440');    // frente a CB6 vidrieras
  flat.rect(-103.5, -28.6, -102.08, -22.0, .212, '#6b9440');   // frente a CB7 casa

  // ---- CB1 (z = +34.6 .. +25.0, ancho 9.6 m): local de ropa en hormigón gris con viga taupe saliente ----
  {
    const zS = 34.6, zN = 25.0, W = zS - zN, D = 11.8, H = 5.10;
    const GRY = '#bdb8b0', TAUPE = '#8e7c6a';
    // group(x, z, Math.PI/2): local +X apunta hacia -Z (norte), local +Z apunta hacia +X (calle Córdoba)
    const g = group(X_CB, zS, Math.PI / 2);

    bx(g, W / 2, 0, -D / 2, W, H, D, GRY);
    // Franja/viga taupe saliente entre PB y PA (y = 2.85 .. 3.72)
    bx(g, W / 2, 2.85, 0.14, W, 0.88, 0.28, TAUPE);
    // Pilares y ventanitas verticales enrejadas en PA (2 a la izq, 3 a la der)
    bx(g, 0.60, 3.72, 0.08, 1.20, 1.38, 0.14, GRY);
    bx(g, 3.35, 3.72, 0.08, 1.35, 1.38, 0.14, GRY);
    bx(g, 7.65, 3.72, 0.08, 3.90, 1.38, 0.14, GRY);
    for (const vx of [1.55, 2.35, 4.35, 4.95, 5.55]) {
      bx(g, vx, 3.72, 0.05, 0.34, 1.05, 0.06, '#32383e');
      bx(g, vx, 3.72, 0.09, 0.03, 1.05, 0.02, '#c8c4bc');
    }
    // 2 grandes vidrieras rehundidas con interior visible + cartelito redondo + maceta negra + AC
    for (const [vx, vw] of [[1.95, 2.05], [5.15, 2.35]]) {
      bx(g, vx, 0.08, -0.10, vw, 2.52, 0.22, '#2a2e32');
      bx(g, vx, 0.14, 0.02, vw - 0.12, 2.36, 0.04, '#8a7e6e');
      bx(g, vx, 0.90, 0.06, 0.42, 0.85, 0.03, '#e4e0d6');  // maniquí/prenda clara
    }
    bx(g, 3.35, 0.20, 0.35, 0.34, 0.72, 0.34, '#1e2022');  // maceta negra alta
    bx(g, 3.35, 0.92, 0.35, 0.48, 0.46, 0.48, '#2d5228');  // planta
    bx(g, 3.35, 3.05, 0.36, 0.32, 0.32, 0.08, '#1e2022');  // cartelito redondo negro
    addAcSmall(g, 7.25, 2.15, 0.06);
    // Poste rojo de alumbrado en extremo sur
    poleIn(g, [0.55, 0.20, 2.85], [0.55, 7.20, 2.85], 0.085, '#c84b31');

    addCol(X_CB - D, zN, X_CB, zS);
    mapRects.push([X_CB - D, zN, X_CB, zS, GRY]);
  }

  // ---- CB2 (z = +25.0 .. +21.4, ancho 3.6 m): "Beauty Diva" lila pastel + PA con persiana blanca ----
  {
    const zS = 25.0, zN = 21.4, W = zS - zN, D = 11.5, H = 4.95;
    const LIL = '#cfb0ca';
    const g = group(X_CB, zS, Math.PI / 2);

    bx(g, W / 2, 0, -D / 2, W, H, D, '#c6c2ba');
    bx(g, W / 2, 0, 0.04, W, 2.88, 0.08, LIL);
    bx(g, W / 2, 2.88, 0.16, W + 0.04, 0.14, 0.34, '#a6a29a');
    // PB: puerta izq + vidriera con persiana blanca + puerta der + cartelito "Beauty Diva"
    bx(g, 0.48, 0.06, 0.09, 0.72, 2.25, 0.04, '#e6e4de');
    bx(g, 1.85, 0.72, 0.09, 1.56, 1.62, 0.04, '#888a8c');
    const sh2 = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.54), shutterMat);
    sh2.position.set(1.85, 1.53, 0.13); g.add(sh2);
    bx(g, 3.02, 0.06, 0.09, 0.72, 2.25, 0.04, '#e6e4de');
    signIn(g, 2.05, 2.62, 0.12, 1.75, 0.34, 'Beauty Diva', '#7e487a', '#f6eef5', 0);
    // PA: gran persiana blanca cerrada
    bx(g, W / 2, 3.12, 0.06, 2.25, 1.52, 0.06, '#7a7c7e');
    const sh2u = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.44), shutterMat);
    sh2u.position.set(W / 2, 3.88, 0.11); g.add(sh2u);

    addCol(X_CB - D, zN, X_CB, zS);
    mapRects.push([X_CB - D, zN, X_CB, zS, LIL]);
  }

  // ---- CB3 (z = +21.4 .. +11.6, ancho 9.8 m): casa de piedra blanca en listones + cochera cubierta ----
  {
    const zS = 21.4, zN = 11.6, W = zS - zN, D = 11.8, H = 4.90;
    const WHT = '#e6e4de', DRK = '#3a2a22';
    const g = group(X_CB, zS, Math.PI / 2);

    // Casa principal (lx = 0 .. 7.0)
    bx(g, 3.50, 0, -D / 2, 7.0, H, D, WHT);
    const par3 = new THREE.Mesh(new THREE.BoxGeometry(7.0, H - 2.85, 0.06), plasterMat(2.2, 0.8));
    par3.position.set(3.50, 2.85 + (H - 2.85) / 2, 0.02); g.add(par3);
    // Listones horizontales sutiles en PB piedra blanca + cornisa intermedia
    bx(g, W / 2, 2.78, 0.16, W + 0.04, 0.14, 0.34, '#c4c0b6');
    for (let k = 1; k <= 8; k++) bx(g, 3.50, k * 0.31, 0.03, 6.98, 0.02, 0.02, '#cfcdc6');
    // Ventana ancha marrón oscura izq + puerta oscura + ventana marrón derecha
    bx(g, 2.05, 1.05, 0.05, 2.15, 1.38, 0.06, DRK);
    bx(g, 4.78, 0.06, 0.05, 0.92, 2.38, 0.06, DRK);
    bx(g, 6.02, 1.05, 0.05, 1.32, 1.38, 0.06, DRK);
    // Cochera cubierta norte (lx = 7.0 .. 9.8): techo + fondo retranqueado con portón doble madera oscura
    bx(g, 8.40, 2.78, -4.5, 2.80, 0.24, 9.0, '#d2cec4');
    bx(g, 8.40, 0, -8.5, 2.80, 2.80, 5.5, '#d6d2c8');
    bx(g, 8.40, 0.06, -1.20, 2.72, 2.12, 0.12, '#3d2a20');
    bx(g, 8.40, 0.06, -1.12, 0.04, 2.12, 0.04, '#241812');

    addCol(X_CB - D, zS - 7.0, X_CB, zS);
    addCol(X_CB - D, zN, X_CB - 1.4, zS - 7.0);
    mapRects.push([X_CB - D, zN, X_CB, zS, WHT]);
  }

  // ---- CB4 (z = +11.6 .. +5.4, ancho 6.2 m): Pollería "El Chompi" verde con cartel amarillo-lima ----
  {
    const zS = 11.6, zN = 5.4, W = zS - zN, D = 11.0, H = 3.85;
    const GRN = '#197038';
    const g = group(X_CB, zS, Math.PI / 2);

    bx(g, W / 2, 0, -D / 2, W, H, D, '#a8a298');
    bx(g, W / 2, 0, 0.04, W, 2.72, 0.08, GRN);
    // Ventanal izquierdo con reja blanca + puerta con reja blanca
    bx(g, 1.55, 0.65, 0.09, 2.15, 1.75, 0.04, '#36444a');
    for (let k = -5; k <= 5; k++) bx(g, 1.55 + k * 0.20, 0.65, 0.13, 0.025, 1.75, 0.02, '#ecece6');
    bx(g, 3.05, 0.06, 0.09, 0.85, 2.34, 0.04, '#4c3224');
    for (let k = -2; k <= 2; k++) bx(g, 3.05 + k * 0.18, 0.06, 0.13, 0.024, 2.34, 0.02, '#ecece6');
    // Vidriera derecha + gran cartel "POLLERÍA El Chompi" amarillo-lima
    bx(g, 4.78, 0.08, 0.09, 2.25, 2.34, 0.04, '#2a3236');
    signIn(g, 4.78, 1.15, 0.15, 2.20, 1.42, 'POLLERÍA\n"El Chompi"', '#c8e028', '#1a2810', 0);

    addCol(X_CB - D, zN, X_CB, zS);
    mapRects.push([X_CB - D, zN, X_CB, zS, GRN]);
  }

  // ---- CB5 (z = +5.4 .. -3.4, ancho 8.8 m): casita vieja tapiada (5.2 m) + pasaje abierto con galpón atrás (3.6 m) ----
  {
    const zS = 5.4, zN = -3.4, W = zS - zN, D = 12.0, H = 4.45;
    const g = group(X_CB, zS, Math.PI / 2);

    // Casita vieja tapiada (lx = 0 .. 5.2)
    bx(g, 2.60, 0, -D / 2 - 0.04, 5.20, H, D - 0.04, '#c8c2b6');
    const wall5 = new THREE.Mesh(new THREE.BoxGeometry(5.20, H - 0.72, 0.06), plasterMat(2.0, 1.5));
    wall5.position.set(2.60, 0.72 + (H - 0.72) / 2, 0.01); g.add(wall5);
    bx(g, 2.60, 0, 0.02, 5.20, 0.72, 0.06, '#b49e7e');
    bx(g, 2.60, H - 0.30, 0.06, 5.24, 0.14, 0.12, '#9c968a');
    bx(g, 1.25, 1.10, 0.055, 1.10, 1.95, 0.06, '#a49e94'); // ventana tapiada
    bx(g, 3.65, 0.06, 0.055, 1.25, 2.75, 0.06, '#a49e94'); // puerta tapiada

    // Pasaje/entrada abierta (lx = 5.2 .. 8.8) con piso hormigón, 4 bidones blancos, portón abierto y galpón con camioneta roja al fondo
    bx(g, 7.00, 0.04, -6.5, 3.60, 0.16, 13.0, '#b2aca2');
    bx(g, 7.00, 0, -12.5, 3.80, 3.80, 5.5, '#9ea4a8');    // galpón al fondo
    bx(g, 7.00, 0.18, -9.6, 2.80, 2.95, 0.25, '#262a2e'); // boca oscura del galpón
    bx(g, 7.15, 0.35, -9.1, 1.45, 1.15, 1.8, '#b82820');  // camioneta/tractor rojo adentro
    for (let k = 0; k < 4; k++) {
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.85, 10), lam({ color: '#ecece8' }));
      tk.position.set(8.45, 0.62, -4.2 - k * 0.65); g.add(tk);
    }
    bx(g, 8.70, 0.06, -0.55, 0.12, 2.35, 1.55, '#cfd3d6'); // hoja abierta del portón

    addCol(X_CB - D, zS - 5.2, X_CB, zS);
    addCol(X_CB - D - 3, zN, X_CB - 9.5, zS - 5.2);
    mapRects.push([X_CB - D, zS - 5.2, X_CB, zS, '#c0bab0']);
  }

  // ---- CB6 (z = -3.4 .. -18.2, ancho 14.8 m): gran edificio comercial ocre-mostaza y terracota con rejas romboidales ----
  {
    const zS = -3.4, zN = -18.2, W = zS - zN, D = 13.0, H = 5.65;
    const OCH = '#b6893e', OCH_L = '#c6984a', TER = '#a85f42', PIL = '#a48672', ZOC = '#cdc2b0';
    const g = group(X_CB, zS, Math.PI / 2);

    bx(g, W / 2, 0, -D / 2, W, H, D, OCH);
    // Viga superior terracota + marquesina continua de ladrillo terracota
    bx(g, W / 2, H - 0.38, 0.14, W + 0.04, 0.38, 0.32, TER);
    bx(g, W / 2, 3.08, 0.22, W + 0.08, 0.28, 0.48, TER);
    // Pilastras verticales en PA (ritmo característico)
    for (let k = 0; k <= 10; k++) bx(g, 0.20 + k * (W - 0.40) / 10, 3.36, 0.08, 0.32, 1.92, 0.14, OCH_L);
    // 2 grandes persianas blancas en PA (extremos sur y norte)
    for (const px of [1.85, W - 1.85]) {
      const sh6 = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 1.82), shutterMat);
      sh6.position.set(px, 4.30, 0.17); g.add(sh6);
    }
    // PB: 6 pilares de hormigón/piedra dividiendo 4 grandes vidrieras enrejadas + 1 portón blanco norte
    for (let k = 0; k <= 5; k++) bx(g, 0.24 + k * (W - 0.48) / 5, 0, 0.12, 0.42, 3.10, 0.26, PIL);
    const bayW = (W - 0.48) / 5;
    for (let b = 0; b < 4; b++) {
      const cx = 0.24 + (b + 0.5) * bayW;
      bx(g, cx, 0, 0.04, bayW - 0.42, 0.52, 0.08, ZOC);
      bx(g, cx, 0.52, 0.03, bayW - 0.42, 2.48, 0.05, '#525a60');
      // Reja metálica sobre cada vidriera
      for (let r = -4; r <= 4; r++) bx(g, cx + r * 0.26, 0.54, 0.085, 0.022, 2.44, 0.02, '#c8ccc8');
      for (const ry of [1.15, 1.75, 2.35]) bx(g, cx, ry, 0.085, bayW - 0.46, 0.025, 0.02, '#c8ccc8');
    }
    // Tramo norte: portón metálico blanco de 3 hojas
    {
      const cx = 0.24 + 4.5 * bayW;
      bx(g, cx, 0.04, 0.06, bayW - 0.44, 2.95, 0.06, '#e2e4e4');
      for (const sx of [-0.45, 0.45]) bx(g, cx + sx, 0.06, 0.10, 0.03, 2.90, 0.02, '#b0b4b6');
      bx(g, cx, 2.35, 0.10, bayW - 0.48, 0.03, 0.02, '#b0b4b6');
    }

    addCol(X_CB - D, zN, X_CB, zS);
    mapRects.push([X_CB - D, zN, X_CB, zS, OCH]);
  }

  // ---- CB7 (z = -18.2 .. -28.8, ancho 10.6 m): casa rosado-viejo con balaustrada blanca, porche en arco y garaje doble ----
  {
    const zS = -18.2, zN = -28.8, W = zS - zN, D = 12.2, H = 4.45, HG = 3.55;
    const PNK = '#c9aca6', TER = '#a86852', WHT = '#ecece6', WOOD = '#6c3a1e';
    const g = group(X_CB, zS, Math.PI / 2);

    // Garaje doble izquierdo (lx = 0 .. 3.6, alto HG) + reja blanca alta sobre terraza
    bx(g, 1.80, 0, -D / 2, 3.60, HG, D, PNK);
    bx(g, 1.80, HG, 0.02, 3.60, 0.08, 0.16, '#b6b2aa');
    bx(g, 1.80, HG + 1.28, 0.02, 3.56, 0.04, 0.04, WHT);
    for (let k = 0; k <= 16; k++) bx(g, 0.10 + k * 0.21, HG + 0.08, 0.02, 0.024, 1.20, 0.024, WHT);
    for (const gx of [0.88, 2.68]) {
      bx(g, gx, 0.06, 0.04, 1.56, 2.48, 0.06, '#585c60');
      bx(g, gx, 0.08, 0.08, 1.46, 2.42, 0.04, WHT);
      for (const sx of [-0.46, 0, 0.46]) bx(g, gx + sx, 0.42, 0.11, 0.28, 1.92, 0.02, '#3a464e');
    }

    // Casa principal derecha (lx = 3.6 .. 10.6, ancho 7.0 m, empalmando exacto con La Imperial en z = -28.8)
    bx(g, 7.10, 0, -D / 2, 7.00, H, D, PNK);
    bx(g, 7.10, 0, 0.04, 7.00, 0.56, 0.08, TER);               // zócalo terracota
    bx(g, 7.10, H - 0.62, 0.08, 7.04, 0.16, 0.18, TER);        // cornisa terracota
    bx(g, 7.10, H - 0.08, 0.08, 7.04, 0.12, 0.18, '#b4aca4');  // coronamiento balaustrada
    // Pilares y balaustres blancos en el parapeto
    for (const px of [3.80, 5.75, 8.45, 10.40]) bx(g, px, H - 0.46, 0.06, 0.36, 0.46, 0.14, '#b8b0a8');
    for (let k = 0; k < 22; k++) {
      const bx2 = 4.08 + k * 0.29;
      if (Math.abs(bx2 - 5.75) < 0.25 || Math.abs(bx2 - 8.45) < 0.25) continue;
      bx(g, bx2, H - 0.44, 0.05, 0.09, 0.38, 0.09, WHT);
    }
    // Porche central retranqueado (lx = 7.10) con marco blanco, puerta de madera lustrada y vidrios laterales
    bx(g, 7.10, 0.12, 0.06, 2.28, 2.75, 0.12, WHT);
    bx(g, 7.10, 0.16, 0.10, 1.96, 2.52, 0.08, '#9e847c');
    bx(g, 7.10, 0.20, 0.15, 0.92, 2.18, 0.04, WOOD);           // puerta de madera
    for (const sx of [-0.66, 0.66]) {
      bx(g, 7.10 + sx, 0.55, 0.15, 0.34, 1.75, 0.03, '#46545c');
      bx(g, 7.10 + sx, 0.55, 0.175, 0.03, 1.75, 0.02, WHT);
    }
    // Ventanas izquierda y derecha con marco blanco, persiana madera y reja oscura
    for (const wx of [4.85, 9.30]) {
      bx(g, wx, 1.05, 0.05, 1.56, 1.38, 0.08, WHT);
      bx(g, wx, 1.12, 0.10, 1.38, 1.22, 0.04, '#7a4826');
      for (let k = -3; k <= 3; k++) bx(g, wx + k * 0.20, 1.12, 0.13, 0.022, 1.22, 0.02, '#2a2624');
    }
    addAcSmall(g, 5.75, 2.15, 0.06);
    bx(g, 8.28, 1.85, 0.10, 0.52, 0.36, 0.20, '#8a867e');      // AC de ventana chico
    // Poste rojo de alumbrado en límite con La Imperial
    poleIn(g, [10.45, 0.20, 2.85], [10.45, 7.20, 2.85], 0.085, '#c84b31');

    addCol(X_CB - D, zN, X_CB, zS);
    mapRects.push([X_CB - D, zN, X_CB, zS, PNK]);
  }

  // ---- ÁRBOLES DE VEREDA SOBRE CÓRDOBA (alineados contra el cordón x = -102.62) ----
  if (ctx.addTree) {
    const cbTrees = [25.5, 15.8, 9.8, 1.5, -5.5, -14.2, -23.5];
    for (const tz of cbTrees) {
      ctx.addTree(-102.62, tz, 0.92, false, ['#4c7b30', '#588838', '#45722b']);
    }
  }

  // ==================================================================================================
  // INTERIOR DE LA MANZANA (3, 6) — Pulmón de manzana real (satélite):
  // 3 piletas de natación, patios de baldosas, medianeras, quinchos/galpones internos y arboleda
  // ==================================================================================================
  {
    const g = group(0, 0, 0);
    // Base verde continua del pulmón interior (y = 0.04)
    flat.rect(-176.0, -28.8, -116.5, 31.0, .04, '#5a8238');

    // Helper para pileta de natación (borde blanco de laja + agua celeste + escalerita)
    const addPool = (cx, cz, w, d) => {
      flat.rect(cx - w / 2 - 0.55, cz - d / 2 - 0.55, cx + w / 2 + 0.55, cz + d / 2 + 0.55, .055, '#dcd6ca');
      flat.rect(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, .068, '#3aa2ce');
      bx(g, cx - w / 2 + 0.35, 0.06, cz - d / 2 - 0.12, 0.55, 0.42, 0.08, '#cfd4d8');
      if (ctx.swimPools) ctx.swimPools.push([cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]);
    };

    // 3 piletas visibles en el satélite de Manzana (3, 6)
    addPool(-144.0, -17.5, 8.8, 4.4);   // Pileta 1 (centro-norte, detrás de Dr. Brunet)
    addPool(-159.5, 8.0, 6.8, 3.8);     // Pileta 2 (centro-oeste, detrás de SF4 / LR1-LR2)
    addPool(-123.5, -13.5, 4.6, 8.6);   // Pileta 3 (este, detrás de CB6-CB7)

    // Patios interiores embaldosados / playones detrás de las casas
    flat.rect(-174.5, -26.0, -152.0, -14.0, .048, '#cfc9bd');
    flat.rect(-166.5, 2.0, -146.0, 29.0, .048, '#d4cec2');
    flat.rect(-146.0, 14.0, -118.0, 30.0, .048, '#cac4b8');
    flat.rect(-134.0, -27.5, -117.0, -20.0, .048, '#c6c0b4');

    // Quinchos, galerías traseras y galpones internos
    bx(g, -158.0, 0, -23.2, 11.0, 3.10, 4.8, '#c8c2b6');              // quincho/galpón detrás de Dr. Brunet oeste
    bx(g, -158.0, 3.10, -23.2, 11.4, 0.18, 5.2, '#8a543c');           // techo teja/chapa oxidada
    bx(g, -124.5, 0, -24.8, 9.5, 3.40, 5.6, '#b8b4ac');               // depósito trasero de La Imperial / CB7
    bx(g, -124.5, 3.40, -24.8, 9.8, 0.18, 6.0, '#787e84');
    bx(g, -151.0, 0, 18.5, 10.5, 2.95, 5.2, '#d4cec2');               // quincho/galería trasera sobre LR2-LR4
    bx(g, -151.0, 2.95, 18.5, 10.8, 0.16, 5.6, '#84888c');
    bx(g, -134.5, 0, 21.0, 9.0, 3.15, 5.0, '#c4b09e');                // quincho trasero detrás de LR6 (casa ladrillo)
    bx(g, -134.5, 3.15, 21.0, 9.4, 0.18, 5.4, '#9a523e');
    bx(g, -126.5, 0, 10.5, 8.2, 3.00, 6.2, '#ccc6ba');                // patio techado/depósito detrás de CB3-CB4
    bx(g, -126.5, 3.00, 10.5, 8.5, 0.16, 6.5, '#7e8488');

    // Tapiales y medianeras divisorias internas (H = 2.15 m)
    const WALL = '#c4beb2';
    bx(g, -146.5, 0, -6.5, 56.0, 2.15, 0.24, WALL);                   // medianera principal E-O dividiendo mitad norte y sur
    bx(g, -152.5, 0, -17.5, 0.24, 2.15, 22.0, WALL);                  // división norte-oeste
    bx(g, -135.5, 0, -17.5, 0.24, 2.15, 22.0, WALL);                  // división norte-este (entre pileta 1 y arboleda)
    bx(g, -146.0, 0, 11.5, 0.24, 2.15, 34.0, WALL);                   // división sur-oeste / sur-este
    bx(g, -131.5, 0, 11.5, 0.24, 2.15, 34.0, WALL);                   // división junto a patios de Córdoba

    // Arboleda frondosa interior (bosquecito centro-este entre piletas 1 y 3 + árboles de patio)
    if (ctx.addTree) {
      const innerTrees = [
        // Gran arboleda densa centro-este (muy visible en satélite)
        [-133.0, -21.0, 1.35], [-129.5, -18.5, 1.45], [-131.5, -14.0, 1.40],
        [-128.0, -10.5, 1.30], [-134.0, -9.5, 1.25], [-137.5, -13.5, 1.20],
        // Arboleda esquina NO interior (detrás de Casa 5 y tapial NO)
        [-173.0, -22.5, 1.35], [-168.5, -20.0, 1.25], [-171.5, -15.5, 1.20],
        [-166.5, -13.0, 1.15],
        // Árboles en patios centrales y sur
        [-156.5, -10.5, 1.15], [-142.0, -10.0, 1.10], [-149.0, 2.0, 1.20],
        [-138.0, 5.5, 1.25], [-141.5, 13.5, 1.10], [-124.5, 19.0, 1.15],
        [-121.0, -3.5, 1.05], [-167.0, 16.0, 1.10],
      ];
      for (const [tx, tz, sc] of innerTrees) {
        ctx.addTree(tx, tz, sc, false, ['#3c6a26', '#4a7a30', '#335c20']);
      }
    }
  }
}
