// Manzana completa (2, 3): Santa Fe (E), Bv. Lavalle (N), Bv. Independencia (O) y San Luis (S).
// Sector de Plaza SE y calle perimetral en L (ripio) ya construidos en plazas.js (NO pisar).
// Convención Three.js:
// - Santa Fe (x = -203.0, frente hacia +X): ry = +Math.PI / 2 -> lz < 0 hacia OESTE (-X, interior), +lx hacia NORTE (-Z), -lx hacia SUR (+Z).
// - Bv. Independencia (x = -282.0, frente hacia -X): ry = -Math.PI / 2 -> lz < 0 hacia ESTE (+X, interior), +lx hacia SUR (+Z), -lx hacia NORTE (-Z).
// - San Luis (z = -250.5, frente hacia +Z): ry = 0 -> lz < 0 hacia NORTE (-Z, interior), +lx hacia ESTE (+X), -lx hacia OESTE (-X).
// CERO vehículos, CERO personas y CERO animales. TODOS los árboles con copas verdes frondosas.

export function buildIndLavalleSfSanLuis(ctx) {
  const {
    THREE, group, bx, cylIn, gableIn, poleIn, flat, lam, colLocal,
    addCol, addTree, addBush, addPalm, addStreetLamp,
    trunks, crowns, poles,
    mapRects, plazaRects,
  } = ctx;

  // Excluir únicamente la L construida para no pisar la plaza SE ni la calle de ripio
  plazaRects.push([-232.0, -329.5, -203.0, -250.5]);
  plazaRects.push([-282.0, -279.5, -232.0, -250.5]);

  // RNG determinista
  let seed = 0x494C534C;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pk = arr => arr[Math.floor(rng() * arr.length)];

  const g = group(0, 0);

  // =========================================================================
  // 1) TEXTURAS CANVAS PROCEDURALES
  // =========================================================================
  const makeTex = (w, h, draw, repX = 1, repY = 1, opts = {}) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    if (repX !== 1 || repY !== 1) t.repeat.set(repX, repY);
    return t;
  };

  const texBox = (parent, x, y0, z, sx, sy, sz, map, col = 0xffffff, matOpts = {}) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      lam({ map, color: col, ...matOpts })
    );
    m.position.set(x, y0 + sy / 2, z);
    m.castShadow = !matOpts.transparent;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const stoneBrownTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#745b49';
    cx.fillRect(0, 0, w, h);
    const st = ['#9f7b5d', '#8c694e', '#b38d6e', '#785a44', '#6d503c', '#a98566'];
    let s2 = 179;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 8; row++) {
      let x = -8;
      const y = row * 16;
      while (x < w) {
        const bw = 16 + Math.floor(rr() * 20);
        cx.fillStyle = st[Math.floor(rr() * st.length)];
        cx.fillRect(x + 1, y + 1, bw - 3, 13);
        x += bw;
      }
    }
  }, 2, 1.5);

  const stoneGrayTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#4b4d51';
    cx.fillRect(0, 0, w, h);
    const st = ['#75777a', '#646669', '#8a8c8f', '#57595c', '#7e8083'];
    let s2 = 313;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 9; row++) {
      let x = -6;
      const y = row * 14;
      while (x < w) {
        const bw = 14 + Math.floor(rr() * 18);
        cx.fillStyle = st[Math.floor(rr() * st.length)];
        cx.fillRect(x + 1, y + 1, bw - 3, 11);
        x += bw;
      }
    }
  }, 2, 1.5);

  const brickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#8b8276';
    cx.fillRect(0, 0, w, h);
    const cols = ['#8f513b', '#794330', '#9f6148', '#6e4534', '#854e38'];
    let s2 = 401;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
  }, 2, 2);

  const whiteBrickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#dad8d2';
    cx.fillRect(0, 0, w, h);
    const cols = ['#f2f1ec', '#e8e6e0', '#efede7', '#dcd9d2', '#f5f4f0'];
    let s2 = 509;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
  }, 4, 2);

  const weatheredBrickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#8b7e73';
    cx.fillRect(0, 0, w, h);
    const cols = ['#986c57', '#866b5c', '#a28e7f', '#746358', '#8f796a'];
    let s2 = 617;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 10, row++) {
      const off = (row % 2) * 12;
      for (let px = -24; px < w + 24; px += 24) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 21, 8);
      }
    }
    cx.fillStyle = 'rgba(72,68,62,0.28)';
    for (let k = 0; k < 22; k++) cx.fillRect(rr() * w, rr() * h, 10 + rr() * 24, 6 + rr() * 14);
  }, 3, 2);

  const corrugatedSilverTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#adb4ba';
    cx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      cx.fillStyle = '#c8cfd4';
      cx.fillRect(x, 0, 4, h);
      cx.fillStyle = '#848b91';
      cx.fillRect(x + 4, 0, 4, h);
    }
  }, 5, 2);

  const corrugatedBrownTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#5c4132';
    cx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      cx.fillStyle = '#735240';
      cx.fillRect(x, 0, 4, h);
      cx.fillStyle = '#473124';
      cx.fillRect(x + 4, 0, 4, h);
    }
  }, 3, 1.5);

  const precastFenceTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#d3cfc6';
    cx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 26) {
      cx.fillStyle = '#b4b0a7';
      cx.fillRect(0, y, w, 3);
      cx.fillStyle = 'rgba(255,255,255,0.24)';
      cx.fillRect(0, y + 3, w, 3);
    }
  }, 3, 1);

  const tileOrangeTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#b85a35';
    cx.fillRect(0, 0, w, h);
    const cols = ['#c4633c', '#a94e2c', '#d06f47', '#9c4526'];
    for (let py = 0; py < h; py += 16) {
      for (let px = 0; px < w; px += 12) {
        cx.fillStyle = cols[((px / 12) + (py / 16)) % cols.length];
        cx.fillRect(px + 1, py + 1, 10, 14);
      }
      cx.fillStyle = 'rgba(54,22,12,0.34)';
      cx.fillRect(0, py + 14, w, 2);
    }
  }, 3, 2);

  const woodSlatsTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#6f482a';
    cx.fillRect(0, 0, w, h);
    const cols = ['#7f5332', '#643f24', '#8b5c39', '#734a2c'];
    for (let x = 0; x < w; x += 10) {
      cx.fillStyle = cols[(x / 10) % cols.length];
      cx.fillRect(x + 1, 0, 8, h);
      cx.fillStyle = '#4a2e19';
      cx.fillRect(x + 9, 0, 1, h);
    }
  }, 2, 1);

  const woodPanelDoorTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#5c381f';
    cx.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        cx.fillStyle = '#7b4c2c';
        cx.fillRect(col * 32 + 4, row * 32 + 4, 24, 24);
        cx.strokeStyle = '#472a16';
        cx.lineWidth = 2;
        cx.strokeRect(col * 32 + 4, row * 32 + 4, 24, 24);
      }
    }
  }, 1, 1, { clamp: true });

  const hedgeTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#335923';
    cx.fillRect(0, 0, w, h);
    const cols = ['#27491b', '#416c2d', '#4f7c37', '#2f5321', '#5a8740'];
    let s2 = 743;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let k = 0; k < 420; k++) {
      cx.fillStyle = cols[Math.floor(rr() * cols.length)];
      cx.fillRect(rr() * w, rr() * h, 3 + rr() * 5, 3 + rr() * 5);
    }
  }, 4, 1.5);

  const wireMeshTex = makeTex(128, 128, (cx, w, h) => {
    cx.clearRect(0, 0, w, h);
    cx.strokeStyle = '#9aa0a4';
    cx.lineWidth = 4;
    cx.strokeRect(2, 2, w - 4, h - 4);
    cx.fillStyle = '#8b9296';
    for (let x = 14; x < w - 8; x += 14) cx.fillRect(x, 0, 2, h);
    for (let y = 14; y < h - 8; y += 14) cx.fillRect(0, y, w, 2);
  });

  const officePlaqueTex = makeTex(128, 256, (cx, w, h) => {
    cx.fillStyle = '#f5f6f8';
    cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#1b559c';
    cx.fillRect(8, 8, w - 16, 130);
    cx.fillStyle = '#ffffff';
    cx.fillRect(36, 30, 56, 56);
    cx.fillStyle = '#1b559c';
    cx.fillRect(46, 42, 36, 8);
    cx.fillRect(46, 56, 36, 8);
    cx.fillStyle = '#1c3b68';
    cx.fillRect(18, 158, w - 36, 14);
    cx.fillRect(24, 186, w - 48, 10);
    cx.fillRect(28, 208, w - 56, 10);
  }, 1, 1, { clamp: true });

  const streetBladeTex = (streetName, nLeft, nRight) => makeTex(256, 80, (cx, w, h) => {
    cx.fillStyle = '#293e75';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#e7ecf5';
    cx.lineWidth = 3;
    cx.strokeRect(3, 3, w - 6, h - 6);
    cx.fillStyle = '#ffffff';
    cx.fillRect(w - 58, 10, 48, h - 20);
    cx.fillStyle = '#293e75';
    cx.beginPath();
    cx.moveTo(w - 48, h / 2);
    cx.lineTo(w - 30, h / 2 - 14);
    cx.lineTo(w - 30, h / 2 - 5);
    cx.lineTo(w - 16, h / 2 - 5);
    cx.lineTo(w - 16, h / 2 + 5);
    cx.lineTo(w - 30, h / 2 + 5);
    cx.lineTo(w - 30, h / 2 + 14);
    cx.closePath();
    cx.fill();
    cx.fillStyle = '#ffffff';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = streetName.length > 14 ? 'bold 17px sans-serif' : 'bold 21px sans-serif';
    cx.fillText(streetName, (w - 60) / 2, 26);
    cx.font = 'bold 17px sans-serif';
    cx.fillText(nLeft, 48, 56);
    cx.fillText(nRight, 146, 56);
  }, 1, 1, { clamp: true });

  const addCornerSign = (x, z, topName, topL, topR, topRy, botName, botL, botR, botRy) => {
    const sg = group(x, z);
    poles.add(x, 0, z, 0.045, 2.85, 0.045, 0, '#2a2e35');
    const tTop = streetBladeTex(topName, topL, topR);
    const tBot = streetBladeTex(botName, botL, botR);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.30, 0.04), lam({ map: tTop }));
    b1.position.set(0, 2.68, 0); b1.rotation.y = topRy; b1.castShadow = true; sg.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.30, 0.04), lam({ map: tBot }));
    b2.position.set(0, 2.34, 0); b2.rotation.y = botRy; b2.castShadow = true; sg.add(b2);
    addCol(x - 0.10, z - 0.10, x + 0.10, z + 0.10, 2.85);
  };

  // =========================================================================
  // 2) HELPERS DE CONSTRUCCIÓN Y PORCHES METIDOS REALES EN 3D
  // =========================================================================
  // Arma un volumen [x0..x1] x [-d..0] x [0..h] dejando una cavidad abierta real en el frente [rx0..rx1] x [-rd..0] x [0..rh]
  const boxWithRecess = (p, x0, x1, d, h, wallCol, rx0, rx1, rd, rh, recessCol = wallCol) => {
    const wRear = x1 - x0;
    if (d > rd) bx(p, (x0 + x1) / 2, 0, -(d + rd) / 2, wRear, h, d - rd, wallCol);
    if (rx0 > x0) bx(p, (x0 + rx0) / 2, 0, -rd / 2, rx0 - x0, h, rd, wallCol);
    if (x1 > rx1) bx(p, (rx1 + x1) / 2, 0, -rd / 2, x1 - rx1, h, rd, wallCol);
    if (h > rh) bx(p, (rx0 + rx1) / 2, rh, -rd / 2, rx1 - rx0, h - rh, rd, wallCol);
    // Revestimiento del hueco (fondo, laterales, cielo raso y piso del porche)
    const rw = rx1 - rx0;
    bx(p, (rx0 + rx1) / 2, 0, -rd - 0.01, rw, rh, 0.04, recessCol);
    bx(p, rx0 + 0.02, 0, -rd / 2, 0.04, rh, rd, recessCol);
    bx(p, rx1 - 0.02, 0, -rd / 2, 0.04, rh, rd, recessCol);
    bx(p, (rx0 + rx1) / 2, rh - 0.03, -rd / 2, rw, 0.04, rd, recessCol);
    bx(p, (rx0 + rx1) / 2, 0, -rd / 2, rw, 0.05, rd, '#c9c3b8');
  };

  const rejaV = (p, x, y0, z, w, h, col = '#1e2125', step = 0.16, withSpears = false) => {
    const n = Math.max(2, Math.round(w / step));
    for (let k = 0; k <= n; k++) {
      const px = x - w / 2 + (w * k) / n;
      bx(p, px, y0, z, 0.028, h, 0.028, col);
      if (withSpears) bx(p, px, y0 + h - 0.03, z, 0.052, 0.09, 0.052, col);
    }
    bx(p, x, y0 + 0.06, z, w + 0.02, 0.035, 0.035, col);
    bx(p, x, y0 + h - 0.14, z, w + 0.02, 0.035, 0.035, col);
  };

  const winZ = (p, x, y0, z, w, h, opts = {}) => {
    const frame = opts.frame || '#eceae4';
    const glass = opts.glass || '#2a3640';
    bx(p, x, y0, z, w + 0.08, h + 0.08, 0.05, frame);
    bx(p, x, y0 + 0.04, z + 0.015, w, h, 0.04, glass);
    if (opts.mullions) {
      bx(p, x, y0 + 0.04, z + 0.035, 0.03, h, 0.02, frame);
      bx(p, x, y0 + 0.04 + h * 0.5, z + 0.035, w, 0.03, 0.02, frame);
    }
    if (opts.openShutters) {
      const sw = w * 0.40;
      bx(p, x - w / 2 - sw / 2 - 0.02, y0 + 0.04, z + 0.03, sw, h, 0.04, opts.openShutters);
      bx(p, x + w / 2 + sw / 2 + 0.02, y0 + 0.04, z + 0.03, sw, h, 0.04, opts.openShutters);
    }
    if (opts.closedShutters) {
      bx(p, x - w * 0.255, y0 + 0.04, z + 0.03, w * 0.47, h, 0.03, opts.closedShutters);
      bx(p, x + w * 0.255, y0 + 0.04, z + 0.03, w * 0.47, h, 0.03, opts.closedShutters);
    }
    if (opts.roller) {
      const rh = h * opts.roller;
      bx(p, x, y0 + 0.04 + (h - rh), z + 0.035, w - 0.04, rh, 0.02, opts.rollerCol || '#eae7df');
      for (let py = y0 + 0.08 + (h - rh); py < y0 + h; py += 0.12) {
        bx(p, x, py, z + 0.045, w - 0.04, 0.012, 0.01, '#b8b3aa');
      }
    }
    if (opts.grille) rejaV(p, x, y0 + 0.04, z + 0.055, w, h, opts.grille, 0.15, false);
    if (opts.hGrille) {
      for (let py = y0 + 0.16; py < y0 + h; py += 0.20) {
        bx(p, x, py, z + 0.055, w + 0.02, 0.026, 0.026, opts.hGrille);
      }
      for (const vx of [x - w * 0.25, x + w * 0.25]) bx(p, vx, y0 + 0.04, z + 0.05, 0.024, h, 0.024, opts.hGrille);
    }
  };

  const doorZ = (p, x, y0, z, w = 0.92, h = 2.15, col = '#6b472d', frame = '#e8e4da', glassTop = false) => {
    bx(p, x, y0, z, w + 0.08, h + 0.04, 0.05, frame);
    bx(p, x, y0, z + 0.015, w, h, 0.04, col);
    if (glassTop) bx(p, x, y0 + h * 0.62, z + 0.025, w * 0.58, h * 0.28, 0.02, '#2d3b46');
  };

  const addPotPlant = (p, x, y0, z, potCol = '#b8633d', bushCol = '#3b6d2c') => {
    cylIn(p, x, y0 + 0.18, z, 0.17, 0.36, potCol);
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), lam({ color: bushCol }));
    f.position.set(x, y0 + 0.48, z);
    f.castShadow = true;
    p.add(f);
  };

  const addAcUnit = (p, x, y0, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.48, 0.26), lam({ color: '#eceae2' }));
    m.position.set(x, y0 + 0.24, z); m.rotation.y = ry; m.castShadow = true; p.add(m);
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 12), lam({ color: '#393e44' }));
    fan.rotation.x = Math.PI / 2;
    if (ry) fan.rotation.z = ry;
    fan.position.set(x - 0.10 * Math.cos(ry), y0 + 0.24, z + 0.13 * Math.cos(ry));
    p.add(fan);
  };

  // TODOS los árboles con copa verde frondosa
  const LEAF_PAL = ['#2f6b28', '#3c7a30', '#346e2b', '#448336', '#285c22'];
  const addStreetTree = (x, z, s = 1.0, crownCols = LEAF_PAL) => {
    const th = 2.25 * s;
    trunks.add(x, 0, z, 0.34 * s, th, 0.34 * s, 0, '#5b4330');
    const cr = 2.0 * s;
    crowns.add(x, th + cr * 0.65, z, cr, cr * 0.92, cr, rng() * 6, pk(crownCols));
    crowns.add(x + (rng() - 0.5) * 0.8 * s, th + cr * 1.05, z + (rng() - 0.5) * 0.8 * s, cr * 0.72, cr * 0.68, cr * 0.72, rng() * 6, pk(crownCols));
    addCol(x - 0.25 * s, z - 0.25 * s, x + 0.25 * s, z + 0.25 * s, 3.0);
  };

  const addPineTree = (x, z, s = 1.0) => {
    const pg = group(x, z);
    cylIn(pg, 0, 2.2 * s, 0, 0.22 * s, 4.4 * s, '#574333');
    const cols = ['#234f21', '#2b5d27', '#20461e'];
    for (let k = 0; k < 4; k++) {
      const r = (2.1 - k * 0.38) * s;
      const h = (2.4 - k * 0.22) * s;
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), lam({ color: cols[k % cols.length] }));
      c.position.set(0, (3.2 + k * 1.35) * s, 0);
      c.castShadow = c.receiveShadow = true;
      pg.add(c);
    }
    addCol(x - 0.32 * s, z - 0.32 * s, x + 0.32 * s, z + 0.32 * s, 4.0);
  };

  const addUtilityPole = (x, z, h = 7.6, col = '#6e5a47', crossAng = 0) => {
    poles.add(x, 0, z, 0.14, h, 0.14, 0, col);
    addCol(x - 0.16, z - 0.16, x + 0.16, z + 0.16, h);
    const len = 1.35;
    bx(g, x, h - 0.35, z, Math.abs(Math.cos(crossAng)) * len + 0.12, 0.09, Math.abs(Math.sin(crossAng)) * len + 0.12, col);
  };

  const addTrashBin = (x, z, withBag = true) => {
    const bg = group(x, z);
    poles.add(x, 0, z, 0.055, 0.95, 0.055, 0, '#222426');
    bx(bg, 0, 0.85, 0, 0.52, 0.36, 0.38, '#26292d');
    if (withBag) bx(bg, 0, 0.92, 0, 0.38, 0.22, 0.26, '#2e3136');
  };

  const medWall = (x0, z0, x1, z1, h = 2.05, col = '#cbc4b7') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.max(w, 0.22), h, Math.max(d, 0.22), col);
    addCol(Math.min(x0, x1) - 0.11, Math.min(z0, z1) - 0.11, Math.max(x0, x1) + 0.11, Math.max(z0, z1) + 0.11, h);
  };

  // =========================================================================
  // 3) SUELO GENERAL EN L, PATIOS, VEREDAS Y CORDONES AMARILLOS
  // =========================================================================
  flat.rect(-232.0, -329.5, -203.0, -250.5, 0.048, '#658b3d');
  flat.rect(-282.0, -279.5, -232.0, -250.5, 0.048, '#658b3d');
  mapRects.push([-232.0, -329.5, -203.0, -250.5, '#5b8337']);
  mapRects.push([-282.0, -279.5, -232.0, -250.5, '#5b8337']);

  // Patios y playones interiores
  flat.rect(-231.5, -329.0, -215.0, -314.0, 0.056, '#588234');  // jardín esquina NE cerrado con ligustrina
  flat.rect(-254.0, -263.5, -239.0, -250.5, 0.056, '#5b8437');  // jardín delantero SL4
  flat.rect(-210.0, -259.5, -203.0, -250.5, 0.056, '#578035');  // jardín esquina SE (palmera)
  flat.rect(-254.5, -279.5, -233.5, -277.0, 0.064, '#bcb6aa');  // playón hormigón galpón parabólico
  flat.rect(-232.0, -294.2, -231.0, -288.0, 0.064, '#c0bab0');  // entrada garaje bordó (calle L)
  flat.rect(-223.5, -298.0, -216.0, -270.0, 0.060, '#b5ada0');  // playón interno entre casas de Santa Fe y calle L

  // Veredas verdes perimetrales (y = 0.205)
  flat.rect(-232.0, -331.5, -203.0, -329.5, 0.205, '#6a8e40');  // Bv. Lavalle este
  flat.rect(-203.0, -329.5, -199.5, -250.5, 0.205, '#6c9041');  // Santa Fe oeste
  flat.rect(-282.0, -250.5, -203.0, -247.0, 0.205, '#6a8e40');  // San Luis sur
  flat.rect(-284.0, -279.5, -282.0, -250.5, 0.205, '#6b8f40');  // Bv. Independencia sur

  // Baldosas, caminitos y entradas vehiculares en vereda (y = 0.213..0.214)
  // Santa Fe
  flat.rect(-203.0, -322.2, -199.5, -317.8, 0.213, '#c7c2b7');  // entrada + garaje SF1
  flat.rect(-203.0, -305.5, -199.5, -297.0, 0.213, '#c4bfb4');  // porche + cochera SF3
  flat.rect(-203.0, -295.0, -199.5, -286.0, 0.213, '#c6c1b6');  // entrada + seccional SF4
  flat.rect(-203.0, -283.5, -199.5, -271.5, 0.213, '#c5c0b5');  // pérgola + portón chapa + entrada SF5
  flat.rect(-203.0, -267.5, -199.5, -259.2, 0.213, '#c8c3b8');  // porche + cochera SF6
  flat.rect(-203.0, -257.5, -199.5, -254.0, 0.213, '#c6c1b6');  // acceso peatonal esquina SE
  // San Luis
  flat.rect(-219.5, -250.5, -215.5, -247.0, 0.213, '#c7c2b7');  // garaje blanco SL1
  flat.rect(-234.2, -250.5, -226.8, -247.0, 0.213, '#c5c0b5');  // acceso + garaje madera SL3
  flat.rect(-253.5, -250.5, -244.0, -247.0, 0.213, '#c6c1b6');  // portón + acceso SL4
  flat.rect(-261.2, -250.5, -254.2, -248.3, 0.213, '#a46956');  // vereda ladrillo/baldosa rojiza SL5
  flat.rect(-266.2, -250.5, -264.0, -247.0, 0.213, '#c4bfb4');  // acceso SL6
  flat.rect(-282.0, -250.5, -269.0, -247.0, 0.213, '#4c5258');  // vereda gris oscura esquina SW y frente SL7/SL8
  // Bv. Independencia (sendero angosto + acceso BI2)
  flat.rect(-283.3, -275.0, -282.5, -250.5, 0.212, '#bfb9ad');
  flat.rect(-284.0, -257.0, -282.0, -250.5, 0.213, '#4c5258');

  // Cordones amarillos en esquinas exteriores
  bx(g, -206.5, 0.112, -331.54, 6.2, 0.014, 0.14, '#d8b13a');
  bx(g, -199.44, 0.112, -326.0, 0.14, 0.014, 6.2, '#d8b13a');
  bx(g, -199.44, 0.112, -254.0, 0.14, 0.014, 6.2, '#d8b13a');
  bx(g, -206.5, 0.112, -246.94, 6.2, 0.014, 0.14, '#d8b13a');
  bx(g, -278.5, 0.112, -246.94, 6.2, 0.014, 0.14, '#d8b13a');
  bx(g, -284.06, 0.112, -254.0, 0.14, 0.014, 6.2, '#d8b13a');

  // =========================================================================
  // 4) FRENTE SANTA FE Y ESQUINA NE (ry = +Math.PI / 2, x = -203.0)
  //    TODO construido en lz <= 0 (x <= -203.0), +lx hacia NORTE, -lx hacia SUR
  // =========================================================================

  // SF1 — Esquina NE (Santa Fe & Bv. Lavalle): Casa blanca moderna 2 pisos + patio con ligustrina (z = -329.5..-316.5)
  {
    const c = group(-203.0, -323.0, Math.PI / 2);
    // Planta baja (lx = -6.5..+6.5 => z = -329.5..-316.5, lz = -12.0..0 => x = -215.0..-203.0)
    bx(c, 0, 0, -6.0, 13.0, 3.12, 12.0, '#f2f0ea');
    // Voladizo perimetral entre PB y PA (sobresale en frente Santa Fe y esquina NE sin pasarse de la línea)
    bx(c, 0.05, 3.06, -5.85, 13.1, 0.22, 12.3, '#f7f5ef');
    // Planta alta: bloque centro-norte con terraza abierta a la izquierda (sur) y balcón NE a la derecha
    bx(c, -0.1, 3.28, -6.7, 9.2, 2.95, 10.2, '#f2f0ea');
    bx(c, -0.1, 6.23, -6.7, 9.4, 0.20, 10.4, '#eceae3');
    cylIn(c, -3.5, 6.75, -8.5, 0.48, 1.00, '#d5d8dc');

    // Aberturas frente SANTA FE (+Z = lz 0)
    // Garaje puerta doble madera oscura apanelada a la IZQUIERDA (-lx = sur, lx = -4.2)
    texBox(c, -4.2, 0, 0.02, 2.65, 2.30, 0.06, woodPanelDoorTex);
    bx(c, -4.2, 2.32, 0.03, 2.75, 0.08, 0.08, '#dedbd2');
    // Puerta principal madera oscura + farol + maceta (centro, lx = -1.1)
    doorZ(c, -1.15, 0, 0.02, 0.96, 2.20, '#4f331f', '#e5e2d8', true);
    bx(c, -1.80, 1.72, 0.06, 0.16, 0.24, 0.12, '#24272b');
    addPotPlant(c, -0.35, 0, 0.30);
    // Ventana amplia 3 hojas madera oscura frente Santa Fe (DERECHA, lx = +2.1)
    winZ(c, 2.15, 0.65, 0.02, 2.45, 1.65, { frame: '#4a3120', glass: '#26313a', mullions: true });
    // Ventana en esquina hacia NE (lx = +5.2)
    winZ(c, 5.35, 0.85, 0.02, 1.35, 1.30, { frame: '#4a3120', glass: '#26313a', hGrille: '#1b1e22' });

    // Aberturas frente BV. LAVALLE (lx = +6.5 = pared norte)
    for (const wz of [-2.8, -6.2, -9.2]) {
      if (wz > -7) {
        bx(c, 6.52, 0.85, wz, 0.05, 1.35, 2.15, '#4a3120');
        bx(c, 6.54, 0.91, wz, 0.03, 1.23, 2.02, '#27323b');
        for (let py = 0.98; py < 2.12; py += 0.20) bx(c, 6.56, py, wz, 0.02, 0.026, 2.08, '#1b1e22');
      }
    }
    // Postigos superiores mirando a Bv. Lavalle (lx = +4.5 = pared norte de PA)
    bx(c, 4.52, 3.85, -3.4, 0.05, 1.25, 1.80, '#8a5233');
    bx(c, 4.52, 3.85, -7.2, 0.05, 1.25, 1.25, '#8a5233');

    // Terraza alta con baranda negra en frente Santa Fe + ventana postigos + puerta balcón + split A/C
    rejaV(c, -2.0, 3.28, -0.15, 8.6, 0.92, '#1d2024', 0.18, false);
    bx(c, -6.35, 3.28, -5.8, 0.04, 0.92, 11.0, '#1d2024');
    winZ(c, -1.2, 3.85, -1.58, 1.85, 1.25, { closedShutters: '#8a5233' });
    doorZ(c, 2.2, 3.28, -1.58, 1.35, 2.15, '#593722', '#e5e2d8', true);
    addAcUnit(c, 4.05, 4.85, -1.45);
    // Ventanas traseras (hacia el jardín oeste y calle L)
    bx(c, 0.0, 3.85, -11.82, 1.80, 1.15, 0.04, '#5a3a26');
    bx(c, 2.8, 3.85, -11.82, 1.35, 1.15, 0.04, '#5a3a26');

    colLocal(c, -6.5, -12.0, 6.5, 0, '#f2f0ea');

    // Cerco vivo alto de LIGUSTRINA rodeando el jardín oeste sobre Bv. Lavalle y calle L
    texBox(g, -223.3, 0, -329.15, 16.6, 1.85, 0.65, hedgeTex);
    addCol(-231.8, -329.5, -215.0, -328.8, 2.0);
    // Bajada por calle L (x = -231.65) con PORTÓN DOBLE OSCURO (-323.5..-320.0)
    texBox(g, -231.65, 0, -326.3, 0.65, 1.85, 5.7, hedgeTex);
    addCol(-232.0, -329.2, -231.3, -323.5, 2.0);
    bx(g, -231.65, 0, -321.75, 0.14, 1.92, 3.45, '#23262a');
    for (let pz = -323.3; pz <= -320.2; pz += 0.22) bx(g, -231.73, 0.04, pz, 0.04, 1.84, 0.06, '#363b40');
    addCol(-231.85, -323.5, -231.45, -320.0, 2.0);
    texBox(g, -231.65, 0, -317.0, 0.65, 1.85, 6.0, hedgeTex);
    addCol(-232.0, -320.0, -231.3, -314.0, 2.0);
    mapRects.push([-231.8, -329.2, -215.0, -314.0, '#4f7c37']);
  }

  // Cartel municipal doble de esquina NE: Santa Fe 900/1000 y Bv. Lavalle 200/250
  addCornerSign(-200.4, -330.6, 'Santa Fe', '900', '1000', Math.PI / 2, 'Bv. Lavalle', '200', '250', 0);

  // SF2 — Tapial gris de hormigón con puertita lateral de madera junto a SF1 (z = -316.5..-306.5)
  {
    bx(g, -203.15, 0, -311.5, 0.28, 2.15, 10.0, '#a8a49c');
    bx(g, -203.15, 2.15, -311.5, 0.34, 0.10, 10.05, '#918d85');
    bx(g, -203.00, 0, -315.9, 0.06, 2.02, 0.96, '#5c3b24');
    addCol(-203.35, -316.5, -203.0, -306.5, 2.2);
  }

  // SF3 — Casa rústica blanca con tejas naranjas, zócalo piedra marrón, porche real metido y cochera madera (z = -306.5..-296.0)
  {
    const c = group(-203.0, -301.25, Math.PI / 2);
    // +lx = norte (-Z = derecha mirando desde Santa Fe: cochera madera), -lx = sur (+Z = izquierda: parapeto con tejas)
    boxWithRecess(c, -5.25, 5.25, 12.5, 2.95, '#ede9df', -1.8, 0.8, 1.0, 2.45, '#dad4c8');
    // Techo a dos aguas naranja trasero visible desde arriba
    gableIn(c, -1.5, 2.95, -7.2, 12.0, 1.35, 7.6, '#b55632', 0);
    // Sección DERECHA (norte, lx = +0.8..+5.25): cochera madera listones + alero de tejas naranjas
    texBox(c, 2.7, 0, -0.25, 3.6, 2.25, 0.08, woodSlatsTex);
    texBox(c, 4.9, 0, -0.02, 0.72, 0.92, 0.08, stoneBrownTex);
    const roofCoch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.30), lam({ map: tileOrangeTex }));
    roofCoch.position.set(2.9, 2.68, -0.40); roofCoch.rotation.x = 0.28; roofCoch.castShadow = true; c.add(roofCoch);
    // Centro (lx = -1.8..+0.8): porche metido real con reja blanca baja + techo tejas naranjas
    doorZ(c, -0.3, 0, -0.98, 0.90, 2.08, '#6a442a', '#e4dfd4');
    winZ(c, -1.3, 0.90, -0.98, 0.75, 1.00, { closedShutters: '#6f482b' });
    rejaV(c, -0.5, 0, -0.06, 2.5, 0.98, '#e8e6e0', 0.16, false);
    const roofPorch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.25), lam({ map: tileOrangeTex }));
    roofPorch.position.set(-0.5, 2.62, -0.38); roofPorch.rotation.x = 0.30; roofPorch.castShadow = true; c.add(roofPorch);
    // Sección IZQUIERDA (sur, lx = -5.25..-1.8): parapeto alto coronado con tejas naranjas + ventana y zócalo piedra
    bx(c, -3.52, 2.95, -0.5, 3.45, 0.35, 1.0, '#ede9df');
    texBox(c, -3.52, 3.30, -0.45, 3.50, 0.20, 1.05, tileOrangeTex);
    texBox(c, -3.52, 0, -0.02, 3.45, 0.92, 0.08, stoneBrownTex);
    winZ(c, -3.2, 1.05, -0.02, 1.10, 1.05, { closedShutters: '#6f482b', frame: '#e5e1d8' });
    const miniAwn = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.10, 0.50), lam({ map: tileOrangeTex }));
    miniAwn.position.set(-3.2, 2.28, -0.18); miniAwn.rotation.x = 0.36; c.add(miniAwn);
    doorZ(c, -4.65, 0, -0.02, 0.78, 2.02, '#6a442a', '#e4dfd4');
    colLocal(c, -5.25, -12.5, 5.25, 0, '#e2dac9');
  }

  // SF4 — Casa/estudio moderno gris con porche real metido, reja baja, cartel azul/blanco y seccional blanco (z = -296.0..-284.5)
  {
    const c = group(-203.0, -290.25, Math.PI / 2);
    // Izquierda/centro (lx = -5.75..+1.0): estudio gris con hueco real de entrada (-3.8..0.0)
    boxWithRecess(c, -5.75, 5.75, 13.5, 3.25, '#8d9095', -3.6, 0.2, 1.25, 2.65, '#72757a');
    texBox(c, -4.65, 0, -0.02, 2.1, 0.92, 0.06, stoneGrayTex);
    texBox(c, 3.0, 0, -0.02, 5.5, 0.92, 0.06, stoneGrayTex);
    bx(c, 0, 3.25, -0.14, 11.55, 0.22, 0.32, '#74777c');
    // Entrada vidriada remetida + reja baja con murete piedra gris
    doorZ(c, -1.7, 0, -1.22, 1.15, 2.20, '#2a3742', '#d7d9dc', true);
    winZ(c, -2.9, 0.80, -1.22, 1.05, 1.40, { frame: '#d7d9dc', glass: '#293742' });
    texBox(c, -1.7, 0, -0.04, 3.8, 0.65, 0.12, stoneGrayTex);
    rejaV(c, -1.7, 0.65, -0.04, 3.6, 0.85, '#3b4046', 0.14, false);
    // Cartel azul y blanco arriba del ingreso
    texBox(c, -1.7, 2.38, -0.04, 0.95, 1.18, 0.06, officePlaqueTex);
    // Derecha (norte, lx = +1.0..+5.75): portón seccional horizontal blanco
    bx(c, 3.0, 0, -0.02, 3.4, 2.35, 0.06, '#eceee9');
    for (let py = 0.32; py < 2.30; py += 0.38) bx(c, 3.0, py, -0.01, 3.36, 0.03, 0.04, '#c8cbc7');
    cylIn(c, 0.8, 3.72, -7.2, 0.52, 0.95, '#d5ccb8');
    colLocal(c, -5.75, -13.5, 5.75, 0, '#8d9095');
  }

  // SF5 — Casita blanca zócalo piedra gris oscuro + portón doble chapa + pérgola de ladrillo (z = -284.5..-269.5)
  {
    const c = group(-203.0, -277.0, Math.PI / 2);
    // Sur (izquierda, lx = -7.5..-0.2): casa blanca con zócalo piedra gris oscuro + porche real metido
    boxWithRecess(c, -7.5, -0.2, 14.5, 3.05, '#f0ece3', -4.8, -2.5, 1.2, 2.45, '#dad5ca');
    bx(c, -3.85, 3.05, -0.10, 7.35, 0.18, 0.24, '#dcd8cf');
    texBox(c, -6.15, 0, -0.02, 2.7, 1.02, 0.06, stoneGrayTex);
    texBox(c, -1.35, 0, -0.02, 2.3, 1.02, 0.06, stoneGrayTex);
    winZ(c, -6.1, 1.02, -0.02, 1.45, 1.15, { frame: '#f5f4f0', closedShutters: '#f5f4f0', grille: '#22262a' });
    winZ(c, -1.4, 1.02, -0.02, 1.35, 1.15, { frame: '#f5f4f0', closedShutters: '#f5f4f0', grille: '#22262a' });
    doorZ(c, -3.65, 0, -1.18, 0.95, 2.15, '#f4f3ef', '#dcd8cf', true);
    rejaV(c, -3.65, 0, -0.04, 2.25, 2.15, '#1e2125', 0.16, false);
    // Norte (derecha, lx = -0.2..+7.5): portón doble chapa galvanizada + pérgola de entrada + pilar ladrillo
    texBox(c, 0.3, 0, -0.25, 0.65, 2.35, 0.65, stoneGrayTex);
    texBox(c, 2.1, 0, -0.15, 2.95, 2.15, 0.08, corrugatedSilverTex);
    texBox(c, 3.85, 0, -0.25, 0.65, 2.35, 0.65, stoneGrayTex);
    rejaV(c, 5.4, 0, -0.12, 2.2, 1.95, '#1d2024', 0.16, true);
    bx(c, 5.4, 2.60, -2.5, 2.8, 0.14, 4.6, '#4a3d33');
    for (const px of [4.1, 6.7]) {
      poleIn(c, [px, 0, -0.2], [px, 2.65, -0.2], 0.07, '#4a3d33');
      poleIn(c, [px, 0, -4.5], [px, 2.65, -4.5], 0.07, '#4a3d33');
    }
    texBox(c, 7.1, 0, -0.25, 0.72, 2.55, 0.72, brickTex);
    // Ala trasera de techo turquesa/verde-azulado visible desde arriba (del satélite)
    bx(c, -2.5, 0, -10.5, 8.5, 2.95, 7.2, '#4d7c73');
    colLocal(c, -7.5, -14.5, 7.5, 0, '#e5e0d5');
  }

  // SF6 — Casa moderna crema con zócalo piedra marrón, cenefa verde oliva y porche real con columnita (z = -269.5..-258.5)
  {
    const c = group(-203.0, -264.0, Math.PI / 2);
    // Izquierda (sur, lx = -5.5..-1.5): garaje crema adjunto con portón blanco rejas
    bx(c, -3.5, 0, -5.2, 4.0, 2.95, 10.4, '#ebe2cf');
    texBox(c, -3.5, 0, -0.02, 4.0, 0.90, 0.06, stoneBrownTex);
    bx(c, -3.5, 2.70, -0.04, 4.05, 0.28, 0.16, '#4a5c3a');
    bx(c, -3.5, 0, -0.02, 2.55, 2.20, 0.06, '#f1efe8');
    rejaV(c, -3.5, 0.05, -0.01, 2.45, 2.12, '#d6d4cc', 0.18, false);
    // Derecha (norte, lx = -1.5..+5.5): cuerpo principal con porche real metido (lx = -1.2..+2.0) y ala saliente
    boxWithRecess(c, -1.5, 5.5, 13.5, 3.10, '#ebe2cf', -1.2, 2.1, 1.35, 2.75, '#ddd3c0');
    bx(c, 2.0, 2.82, -0.04, 7.05, 0.30, 0.18, '#4a5c3a');  // cenefa verde oliva
    texBox(c, 3.8, 0, -0.02, 3.4, 0.90, 0.06, stoneBrownTex);
    winZ(c, 3.8, 0.96, -0.02, 1.65, 1.25, { frame: '#f4f2ec', glass: '#28343d', grille: '#f4f2ec' });
    // Porche metido con ventana con reja blanca, puerta, columnita verde oliva y macetas
    winZ(c, 0.1, 0.96, -1.33, 1.40, 1.20, { frame: '#f4f2ec', glass: '#28343d', grille: '#f4f2ec' });
    doorZ(c, 1.5, 0, -1.33, 0.92, 2.12, '#593b25', '#f0ede5', true);
    poleIn(c, [0.4, 0, -0.08], [0.4, 2.78, -0.08], 0.055, '#3b4a2e');
    addPotPlant(c, -0.7, 0, -0.45);
    addPotPlant(c, 1.7, 0, -0.45);
    colLocal(c, -5.5, -13.5, 5.5, 0, '#ebe2cf');
  }

  // =========================================================================
  // 5) ESQUINA SE (Santa Fe & San Luis): Chalet blanco con palmera y parapeto limpio (SIN studs!)
  // =========================================================================
  {
    // Ala San Luis pegada AL RAS a SL2 en x = -220.5 (x = -220.5..-209.5, z = -258.5..-250.65)
    bx(g, -215.0, 0, -254.58, 11.0, 3.08, 7.85, '#f2efe8');
    texBox(g, -215.0, 0, -250.62, 11.0, 0.72, 0.08, stoneBrownTex);
    // Cornisa superior blanca prolija con mini moldura escalonada limpia
    bx(g, -215.0, 3.08, -250.65, 11.1, 0.16, 0.22, '#e8e4da');
    for (let px = -220.0; px <= -210.0; px += 0.95) {
      bx(g, px, 3.24, -250.65, 0.48, 0.10, 0.14, '#f2efe8');
    }
    // Portón doble garaje blanco con frontón triangular (x = -219.2..-216.0)
    bx(g, -217.6, 0, -250.60, 3.10, 2.28, 0.08, '#f5f4ef');
    bx(g, -217.6, 0.05, -250.56, 0.04, 2.18, 0.02, '#c8c5bc');
    gableIn(g, -217.6, 2.34, -250.60, 3.30, 0.38, 0.18, '#e8e5dc', 0);
    // Ventanas blancas con cortina enrollable hacia San Luis
    const slW = group(-212.5, -250.65, 0);
    winZ(slW, -1.2, 0.92, 0.02, 1.30, 1.15, { roller: 0.85, rollerCol: '#f2f0ea' });
    winZ(slW, 1.3, 0.92, 0.02, 1.30, 1.15, { roller: 0.85, rollerCol: '#f2f0ea' });
    addCol(-220.5, -258.5, -209.5, -250.65, 3.4);

    // Ala Chalet esquinero retraída detrás del jardín (x = -209.5..-205.2, z = -258.5..-253.0)
    bx(g, -207.35, 0, -255.75, 4.3, 3.05, 5.5, '#f2efe8');
    texBox(g, -205.17, 0, -255.75, 0.08, 0.72, 5.5, stoneBrownTex);
    gableIn(g, -207.35, 3.05, -255.75, 5.7, 1.50, 4.8, '#b55632', Math.PI / 2);
    const shG = new THREE.Shape();
    shG.moveTo(-2.75, 0); shG.lineTo(2.75, 0); shG.lineTo(0, 1.48); shG.closePath();
    const mTim = new THREE.Mesh(new THREE.ShapeGeometry(shG), lam({ color: '#f2efe8', side: THREE.DoubleSide }));
    mTim.position.set(-205.18, 3.05, -255.75); mTim.rotation.y = Math.PI / 2; g.add(mTim);
    // Frente Santa Fe del chalet (ry = +Math.PI/2)
    const pSf = group(-205.20, -255.75, Math.PI / 2);
    doorZ(pSf, 0, 0, 0.02, 0.92, 2.12, '#6b4228', '#edeae2');
    winZ(pSf, -1.65, 0.92, 0.02, 1.15, 1.10, { roller: 0.85 });
    winZ(pSf, 1.65, 0.92, 0.02, 1.15, 1.10, { roller: 0.85 });
    gableIn(pSf, 0, 2.38, 0.45, 1.8, 0.48, 1.05, '#b55632', 0);
    addCol(-209.5, -258.5, -205.2, -253.0, 4.4);
    mapRects.push([-220.5, -258.5, -205.2, -250.65, '#f2efe8']);

    // Cerco blanco bajo con pilares y barandas grises rodeando el jardín esquinero SE
    bx(g, -206.3, 0, -250.65, 6.4, 0.68, 0.22, '#f2f0ea');
    rejaV(g, -206.3, 0.68, -250.65, 6.1, 0.46, '#959ca3', 0.18, false);
    bx(g, -203.15, 0, -254.5, 0.22, 0.68, 7.8, '#f2f0ea');
    rejaV(g, -203.15, 0.68, -254.5, 0.03, 0.46, '#959ca3', 0.18, false);
    for (const [px, pz] of [[-203.15, -250.65], [-203.15, -254.2], [-203.15, -258.2], [-206.5, -250.65], [-209.5, -250.65]]) {
      bx(g, px, 0, pz, 0.34, 1.15, 0.34, '#f2f0ea');
    }
    addCol(-209.6, -250.8, -203.0, -250.5, 1.2);
    addCol(-203.3, -258.5, -203.0, -250.5, 1.2);
    addPalm(-206.4, -252.4, 1.15);
    addBush(-207.8, -251.5, 0.90, 0);
  }

  // =========================================================================
  // 6) FRENTE SAN LUIS (ry = 0, z = -250.5, todo en lz <= 0)
  // =========================================================================

  // SL2 — Tapial blanco al ras entre SL1 y SL3 dejando ver atrás el galpón plateado (x = -226.5..-220.5)
  {
    bx(g, -223.5, 0, -250.70, 6.0, 2.30, 0.26, '#f1efe8');
    texBox(g, -223.5, 0, -250.56, 6.0, 0.65, 0.08, stoneBrownTex);
    bx(g, -223.5, 2.30, -250.70, 6.05, 0.10, 0.32, '#dad7cf');
    addCol(-226.5, -250.9, -220.5, -250.5, 2.4);
  }

  // SL3 — Casa crema/arena 2 pisos con garaje madera apanelada derecha y porche real metido (x = -239.0..-226.5)
  {
    const c = group(-232.75, -250.5, 0);
    // Garaje este (lx = +2.25..+6.25 => x = -230.5..-226.5) + murete jardín medio
    bx(c, 4.25, 0, -5.5, 4.0, 3.00, 11.0, '#dfd3b3');
    texBox(c, 4.25, 0, 0.02, 4.0, 0.80, 0.06, stoneBrownTex);
    texBox(c, 4.25, 0, 0.03, 2.85, 2.25, 0.08, woodPanelDoorTex, 0xdfb98f);
    bx(c, 1.5, 0, -0.05, 1.5, 2.45, 0.28, '#dfd3b3');
    texBox(c, 1.5, 0, 0.06, 1.5, 0.80, 0.06, stoneBrownTex);
    // Cuerpo principal oeste (lx = -6.25..+0.75 => x = -239.0..-232.0) con porche real metido (lx = -2.2..+0.2)
    boxWithRecess(c, -6.25, 0.75, 12.5, 3.25, '#dfd3b3', -2.1, 0.3, 1.25, 2.55, '#cbbd9c');
    texBox(c, -4.2, 0, 0.02, 4.1, 0.80, 0.06, stoneBrownTex);
    texBox(c, 0.5, 0, 0.02, 0.5, 0.80, 0.06, stoneBrownTex);
    bx(c, -2.75, 3.25, -0.10, 7.2, 0.22, 0.42, '#eee8d6');  // cornisa saliente
    winZ(c, -4.2, 0.90, 0.02, 1.55, 1.20, { closedShutters: '#9c5c2e', frame: '#efe9db' });
    // Porche metido con puerta madera, ventana y reja negra frontal
    doorZ(c, -1.45, 0, -1.23, 0.88, 2.12, '#6d4124', '#efe9db');
    winZ(c, -0.30, 0.90, -1.23, 0.85, 1.10, { closedShutters: '#9c5c2e', frame: '#efe9db' });
    rejaV(c, -0.9, 0, -0.04, 2.35, 2.50, '#1e2125', 0.16, false);
    // Segunda planta retirada con ventana marrón y baranda negra
    bx(c, -1.8, 3.47, -7.0, 6.8, 2.75, 7.6, '#dfd3b3');
    bx(c, -1.8, 6.22, -7.0, 7.0, 0.18, 7.8, '#eee8d6');
    winZ(c, -2.2, 4.10, -3.18, 1.55, 1.18, { closedShutters: '#9c5c2e', frame: '#efe9db' });
    rejaV(c, -1.0, 3.47, -0.06, 5.2, 0.90, '#22252a', 0.18, false);
    colLocal(c, -6.25, -12.5, 6.25, 0, '#dfd3b3');
    addBush(-231.0, -249.6, 1.05, 0);
  }

  // SL4 — Casa doble lote blanca: porche de tejas rojas a la derecha + patio/jardín abierto + ala al fondo (x = -254.0..-239.0)
  {
    // Cerco frontal sobre San Luis: portón doble izquierdo (x = -253.5..-249.5) + murete/reja beige
    rejaV(g, -251.5, 0.05, -250.65, 3.9, 1.65, '#2b3036', 0.16, true);
    bx(g, -244.25, 0, -250.65, 10.5, 0.78, 0.24, '#d8cdb9');
    rejaV(g, -244.25, 0.78, -250.65, 10.2, 0.92, '#25292e', 0.17, false);
    for (const px of [-253.8, -249.4, -244.5, -239.1]) bx(g, px, 0, -250.65, 0.34, 1.82, 0.34, '#d8cdb9');
    addCol(-254.0, -250.85, -239.0, -250.5, 1.9);

    // Casa este (x = -247.5..-239.2, z = -262.0..-252.6) con porche de tejas naranjas
    const cE = group(-243.35, -252.6, 0);
    boxWithRecess(cE, -4.15, 4.15, 9.4, 3.10, '#f4f2ec', -3.6, 0.4, 1.3, 2.45, '#eae7df');
    gableIn(cE, 0, 3.10, -4.7, 8.6, 1.45, 9.8, '#b54d2b', Math.PI / 2);
    const pRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 1.85), lam({ map: tileOrangeTex }));
    pRoof.position.set(-1.6, 2.58, -0.35); pRoof.rotation.x = 0.28; pRoof.castShadow = true; cE.add(pRoof);
    poleIn(cE, [-3.3, 0, 0.35], [-3.3, 2.38, 0.35], 0.07, '#e8e5dc');
    poleIn(cE, [0.1, 0, 0.35], [0.1, 2.38, 0.35], 0.07, '#e8e5dc');
    doorZ(cE, -1.6, 0, -1.28, 1.45, 2.20, '#f0ede6', '#d8d4ca', true);
    winZ(cE, 2.2, 0.90, 0.02, 1.45, 1.22, { frame: '#edeae2', glass: '#26323a', grille: '#22262a' });
    colLocal(cE, -4.15, -9.4, 4.15, 0, '#f4f2ec');

    // Ala oeste retraída al fondo del jardín verde (x = -253.8..-247.6, z = -263.5..-258.2)
    const cW = group(-250.7, -258.2, 0);
    bx(cW, 0, 0, -2.65, 6.2, 2.95, 5.3, '#f1efe8');
    bx(cW, -1.4, 0, 0.02, 2.35, 2.18, 0.06, '#eae7df');
    winZ(cW, 0.7, 0.95, 0.02, 1.10, 1.10, { grille: '#23272c' });
    doorZ(cW, 2.1, 0, 0.02, 0.85, 2.08, '#e8e4da', '#d4d0c6', true);
    cylIn(cW, 1.2, 3.38, -2.8, 0.45, 0.85, '#33373d');
    colLocal(cW, -3.1, -5.3, 3.1, 0, '#f1efe8');
    addBush(-242.5, -251.4, 1.05, 0);
    addBush(-252.2, -251.8, 0.85, 0);
  }

  // SL5 — Casa topo/arena con porche real metido (ventana + puerta madera + macetas) y 2da planta chica (x = -261.5..-254.0)
  {
    const c = group(-257.75, -250.5, 0);
    boxWithRecess(c, -3.75, 3.75, 12.5, 3.15, '#c8b7a8', 0.2, 3.35, 1.35, 2.60, '#b5a394');
    bx(c, 0, 3.15, -0.08, 7.6, 0.22, 0.26, '#b7a595');
    winZ(c, -1.65, 0.90, 0.02, 1.85, 1.25, { roller: 0.90, frame: '#e3dfd6' });
    addAcUnit(c, -3.1, 2.05, 0.14);
    // Porche derecho metido visible: ventana cortina + puerta madera marrón + 2 macetas
    winZ(c, 1.1, 0.95, -1.32, 1.15, 1.12, { roller: 0.80, frame: '#e6e1d7' });
    doorZ(c, 2.55, 0, -1.32, 0.92, 2.15, '#68442a', '#e6e1d7', true);
    addPotPlant(c, 0.55, 0, -0.45);
    addPotPlant(c, 1.75, 0, -0.45);
    // 2da planta chica arriba con tanque plateado
    bx(c, 0.2, 3.37, -7.2, 4.4, 2.45, 5.4, '#c8b7a8');
    winZ(c, 0.2, 4.05, -4.48, 1.35, 1.05, { frame: '#e5e0d6', glass: '#29343d' });
    cylIn(c, -1.4, 6.25, -7.4, 0.48, 1.00, '#c8ced4');
    colLocal(c, -3.75, -12.5, 3.75, 0, '#c8b7a8');
  }

  // SL6 — Casita simple crema/amarilla con porche real metido en el centro y techo naranja atrás (x = -268.5..-261.5)
  {
    const c = group(-265.0, -250.5, 0);
    boxWithRecess(c, -3.5, 3.5, 12.0, 3.00, '#e8dab8', -0.9, 0.9, 1.0, 2.40, '#d8c9a5');
    bx(c, 0, 3.00, -0.06, 7.1, 0.16, 0.20, '#d8c8a4');
    winZ(c, -2.2, 0.98, 0.02, 1.15, 1.10, { roller: 0.90, frame: '#e5dfd0' });
    doorZ(c, 0.0, 0, -0.98, 0.90, 2.10, '#69442a', '#ebe7db');
    winZ(c, 2.1, 0.98, 0.02, 1.25, 1.10, { roller: 0.90, frame: '#e5dfd0' });
    bx(c, 2.1, 0, 0.22, 1.55, 0.34, 0.32, '#d4ccb8');
    gableIn(c, 0, 3.00, -8.5, 7.0, 1.15, 6.0, '#b85a35', Math.PI / 2);
    colLocal(c, -3.5, -12.0, 3.5, 0, '#e8dab8');
  }

  // SL7 — Casa gris clara con marco TRAPECIO en ventana, porche real metido con reja y jardín lateral izquierdo (x = -277.5..-268.5)
  {
    const c = group(-273.0, -250.5, 0);
    // Ala principal + porche central metido detrás de reja (lx = -2.2..+4.5)
    boxWithRecess(c, -2.2, 4.5, 12.5, 3.15, '#dfe2e5', -2.1, -0.2, 1.35, 2.60, '#c8ccd0');
    texBox(c, 2.1, 0, 0.02, 4.7, 0.78, 0.06, stoneGrayTex);
    bx(c, 2.1, 2.95, -0.02, 4.8, 0.22, 0.18, '#92989f');
    bx(c, -0.05, 0, 0.02, 0.32, 3.15, 0.12, '#92989f');
    bx(c, 4.35, 0, 0.02, 0.32, 3.15, 0.12, '#92989f');
    // Marco TRAPECIO saliente gris alrededor de la ventana con postigos blancos abiertos
    winZ(c, 2.1, 0.95, 0.02, 1.45, 1.18, { openShutters: '#f4f5f6', frame: '#8d939a' });
    bx(c, 2.1, 2.18, 0.08, 2.15, 0.16, 0.16, '#8d939a');
    bx(c, 2.1, 0.84, 0.08, 1.72, 0.14, 0.16, '#8d939a');
    const trapL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.42, 0.16), lam({ color: '#8d939a' }));
    trapL.position.set(1.14, 1.51, 0.08); trapL.rotation.z = 0.18; c.add(trapL);
    const trapR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.42, 0.16), lam({ color: '#8d939a' }));
    trapR.position.set(3.06, 1.51, 0.08); trapR.rotation.z = -0.18; c.add(trapR);

    // Porche metido con puerta oscura + ventana visible detrás de reja negra
    doorZ(c, -0.75, 0, -1.32, 0.88, 2.15, '#4b382b', '#eceef0', true);
    winZ(c, -1.75, 0.95, -1.32, 0.72, 1.05, { openShutters: '#eceef0' });
    bx(c, -1.15, 0, -0.04, 1.9, 0.65, 0.16, '#969ca3');
    rejaV(c, -1.15, 0.65, -0.04, 1.85, 1.35, '#1c1f24', 0.15, true);

    // Jardín lateral oeste (lx = -4.5..-2.2) con murete gris y reja ornamental negra + cuartito al fondo
    bx(c, -3.35, 0, -0.04, 2.3, 0.72, 0.20, '#969ca3');
    rejaV(c, -3.35, 0.72, -0.04, 2.2, 1.25, '#1c1f24', 0.15, true);
    bx(c, -3.35, 0, -7.2, 2.3, 2.75, 6.4, '#e4e6e8');
    winZ(c, -3.35, 0.90, -3.98, 1.10, 1.15, { roller: 0.75 });
    addBush(-276.2, -252.5, 0.95, 0);
    colLocal(c, -2.2, -12.5, 4.5, 0, '#dfe2e5');
    addCol(-277.5, -250.7, -275.0, -250.4, 2.0);
  }

  // =========================================================================
  // 7) ESQUINA SW (San Luis & Bv. Independencia) + BV. INDEPENDENCIA (ry = -Math.PI/2, x = -282.0)
  // =========================================================================

  // SL8 / BI1 — Garaje de ladrillo pintado blanco en esquina SW + tapial blanco largo sobre Bv. Independencia
  {
    texBox(g, -279.75, 0, -253.75, 4.5, 3.00, 6.5, whiteBrickTex);
    bx(g, -279.75, 3.00, -253.75, 4.60, 0.18, 6.60, '#9ea3a8');
    // Portón doble verde oliva oscuro mirando a San Luis
    bx(g, -279.75, 0, -250.48, 3.20, 2.32, 0.06, '#535952');
    for (let px = -281.2; px <= -278.3; px += 0.22) bx(g, px, 0.05, -250.44, 0.04, 2.22, 0.02, '#3d423c');
    addCol(-282.0, -257.0, -277.5, -250.5, 3.1);
    mapRects.push([-282.0, -257.0, -277.5, -250.5, '#eae8e2']);

    // Largo tapial de ladrillo pintado blanco sobre Bv. Independencia (z = -265.5..-257.0, al ras dentro del lote!)
    texBox(g, -281.85, 0, -261.25, 0.28, 2.15, 8.5, whiteBrickTex);
    addCol(-282.0, -265.5, -281.7, -257.0, 2.2);
    texBox(g, -277.5, 0, -261.25, 0.26, 2.15, 8.5, whiteBrickTex);
    addCol(-277.65, -265.5, -277.35, -257.0, 2.2);
  }

  // Cartel municipal doble de esquina SW: Bv. Independencia 950/900 y San Luis 200/300
  addCornerSign(-282.9, -248.6, 'Bv. Independencia', '950', '900', 0, 'San Luis', '200', '300', Math.PI / 2);

  // BI2 — Casita baja durazno/crema sobre Bv. Independencia con porche real metido durazno rosado (z = -274.5..-265.5)
  {
    const c = group(-282.0, -270.0, -Math.PI / 2);
    // ry = -PI/2 -> lz < 0 va hacia ESTE (+X interior), +lx va hacia SUR (+Z = derecha mirando desde Bv. Indep), -lx hacia NORTE (-Z = izquierda)
    boxWithRecess(c, -4.5, 4.5, 11.0, 2.88, '#e8ddd4', -1.8, 1.0, 1.25, 2.48, '#eab69d');
    bx(c, 0, 2.88, -0.06, 9.05, 0.16, 0.22, '#cfc8bf');
    // Derecha (sur, lx = +1.0..+4.5): zócalo de piedra marrón + ventana blanca con marco saliente rectangular
    texBox(c, 2.75, 0, -0.02, 3.5, 0.85, 0.06, stoneBrownTex);
    bx(c, 2.75, 0.85, 0.02, 1.55, 1.25, 0.08, '#efeae2');
    winZ(c, 2.75, 0.92, 0.04, 1.32, 1.10, { roller: 0.90, frame: '#e5dfd6' });
    // Centro (lx = -1.8..+1.0): porche metido real durazno rosado con ventana izquierda y puerta blanca derecha
    winZ(c, -1.0, 0.95, -1.22, 0.92, 1.02, { roller: 0.90 });
    doorZ(c, 0.35, 0, -1.22, 0.88, 2.08, '#f3f1eb', '#e2ddd4', true);
    // Izquierda (norte, lx = -4.5..-1.8): paño gris claro parchado igual a la foto
    bx(c, -3.2, 0.45, -0.02, 1.45, 1.85, 0.04, '#c7c2ba');
    colLocal(c, -4.5, -11.0, 4.5, 0, '#e8ddd4');
  }

  // BI3 — Esquina Bv. Independencia y calle L sur: galponcito de bloques/ladrillo gastado + cerco rústico (SIN autos/carros!)
  {
    texBox(g, -275.0, 0, -277.0, 14.0, 2.85, 5.0, weatheredBrickTex);
    bx(g, -275.0, 2.85, -277.0, 14.1, 0.16, 5.1, '#8b867d');
    // Ventanita con reja blanca y puerta hacia calle L sur (z = -279.5)
    winZ(g, -273.5, 1.15, -279.52, 1.15, 0.72, { frame: '#f2f1ec', glass: '#263038', mullions: true });
    bx(g, -270.0, 0, -279.52, 1.25, 2.08, 0.06, '#4a3c30');
    addCol(-282.0, -279.5, -268.0, -274.5, 3.0);
    mapRects.push([-282.0, -279.5, -268.0, -274.5, '#a0968c']);

    // Cerco de alambre + marco rústico sobre calle L sur (x = -268.0..-258.5, z = -279.2)
    bx(g, -263.25, 0, -279.2, 9.5, 0.35, 0.18, '#7a6f62');
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 1.25), lam({ map: wireMeshTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }));
    fm.position.set(-263.25, 0.98, -279.2); g.add(fm);
    for (let px = -267.8; px <= -258.5; px += 2.3) poleIn(g, [px, 0, -279.2], [px, 1.65, -279.2], 0.055, '#685543');
    bx(g, -262.0, 2.05, -279.2, 2.8, 0.10, 0.12, '#685543');
    addCol(-268.0, -279.4, -258.5, -279.0, 1.7);
  }

  // =========================================================================
  // 8) CALLE PERIMETRAL EN L — GALPÓN PARABÓLICO PLATEADO (eje X!), GARAJE BORDÓ Y MEDIANERAS
  // =========================================================================

  // Gran Galpón Parabólico: su frente largo (x = -254.5..-233.5) da al NORTE sobre calle L sur (z = -277.2)
  // y la bóveda parabólica corre en dirección ESTE-OESTE (curva visible en los extremos E/O y desde San Luis!)
  {
    const gx0 = -254.5, gx1 = -233.5, gz0 = -277.2, gz1 = -264.2;
    const gw = gx1 - gx0, gd = gz1 - gz0, gcx = (gx0 + gx1) / 2, gcz = (gz0 + gz1) / 2;
    const wallH = 4.30, archH = 2.60;

    bx(g, gcx, 0, gcz, gw, wallH, gd, '#c4beb3');
    // Franja superior de chapa plateada en el frente norte antes del alero + riel rojo óxido largo
    texBox(g, gcx, 3.65, gz0 - 0.04, gw, 0.72, 0.08, corrugatedSilverTex, 0xd8dee2);
    bx(g, gcx - 2.0, 4.05, gz0 - 0.10, 12.0, 0.12, 0.14, '#7c3f28');
    // Enorme portón corredizo de chapa acanalada plateada mirando a la calle L sur (z = -277.2)
    texBox(g, gcx + 0.4, 0, gz0 - 0.07, 6.2, 4.05, 0.10, corrugatedSilverTex, 0xd4dade);
    bx(g, gcx + 0.4, 0.1, gz0 - 0.12, 0.06, 3.9, 0.04, '#5a6066');
    // Ventanita cuadriculada pequeña al costado del portón
    winZ(g, gcx + 4.3, 1.10, gz0 - 0.05, 0.75, 1.15, { frame: '#5a6066', glass: '#333b42', mullions: true });

    // Bóveda parabólica extruida a lo largo de X (eje E-O): perfil curvo en Z (-gd/2..+gd/2)
    const shp = new THREE.Shape();
    shp.moveTo(-gd / 2 - 0.25, 0);
    for (let k = 0; k <= 14; k++) {
      const t = -1 + (2 * k) / 14;
      shp.lineTo(t * (gd / 2 + 0.25), archH * (1 - t * t));
    }
    shp.closePath();
    const archGeo = new THREE.ExtrudeGeometry(shp, { depth: gw + 0.5, bevelEnabled: false });
    const archMesh = new THREE.Mesh(archGeo, lam({ map: corrugatedSilverTex, color: 0xe6ebef }));
    archMesh.rotation.y = Math.PI / 2;
    archMesh.position.set(gx0 - 0.25, wallH, gcz);
    archMesh.castShadow = archMesh.receiveShadow = true;
    g.add(archMesh);

    addCol(gx0, gz0, gx1, gz1, wallH + archH);
    mapRects.push([gx0, gz0, gx1, gz1, '#a9b2ba']);

    // Tapial blanco y palmera alta a la derecha (oeste del frente norte, x = -258.5..-254.5)
    bx(g, -256.5, 0, -277.8, 4.0, 2.15, 0.26, '#eceae3');
    addCol(-258.5, -278.0, -254.5, -277.6, 2.2);
    addPalm(-257.0, -278.3, 1.25);

    // Muro gris con puertitas dobles verde oliva a la izquierda (este del frente, x = -233.5..-231.6)
    bx(g, -232.55, 0, -278.2, 2.0, 2.40, 0.28, '#b5b1a8');
    bx(g, -232.55, 0, -278.36, 1.45, 2.00, 0.06, '#59644d');
    addCol(-233.5, -278.5, -231.6, -278.0, 2.5);
  }

  // Brazo Este de la calle L (sur -> norte: z = -279.5 -> -314.0, x = -232.0)
  // 1) Tapial de placas premoldeadas gris + cerco de chapa marrón oscura (z = -288.0..-279.5)
  {
    texBox(g, -231.85, 0, -282.0, 0.24, 2.12, 5.0, precastFenceTex);
    texBox(g, -231.85, 0, -286.25, 0.16, 2.12, 3.5, corrugatedBrownTex);
    addCol(-232.05, -288.0, -231.65, -279.5, 2.2);
  }

  // 2) GARAJE BORDÓ de techo inclinado hacia calle L + alita de puerta blanca al norte (z = -295.8..-288.0)
  {
    const gw = 7.7, gd = 6.0, gcz = -291.0;
    const shpB = new THREE.Shape();
    shpB.moveTo(-gd / 2, 0);
    shpB.lineTo(gd / 2, 0);
    shpB.lineTo(gd / 2, 4.25);    // lado sur más alto (+Z)
    shpB.lineTo(-gd / 2, 3.15);   // lado norte más bajo (-Z)
    shpB.closePath();
    const bgGeo = new THREE.ExtrudeGeometry(shpB, { depth: gw, bevelEnabled: false });
    const bgMesh = new THREE.Mesh(bgGeo, lam({ color: '#8f575b' }));
    bgMesh.rotation.y = -Math.PI / 2;
    bgMesh.position.set(-223.8, 0, gcz);
    bgMesh.castShadow = bgMesh.receiveShadow = true;
    g.add(bgMesh);
    // Zócalo oscuro + portón seccional blanco con 4 ventanitas arriba
    bx(g, -231.53, 0, gcz, 0.08, 0.45, gd, '#6e4346');
    bx(g, -231.54, 0, gcz, 0.08, 2.38, 3.10, '#f2f1ec');
    for (let pz = gcz - 1.1; pz <= gcz + 1.1; pz += 0.72) bx(g, -231.59, 1.95, pz, 0.03, 0.28, 0.56, '#2a3640');
    // Ala baja adjunta con puertita blanca peatonal (z = -295.8..-294.0)
    bx(g, -227.65, 0, -294.9, gw, 2.60, 1.8, '#8f575b');
    bx(g, -231.54, 0, -294.9, 0.08, 2.12, 0.96, '#f2f1ec');
    addCol(-231.6, -295.8, -223.8, -288.0, 4.3);
    mapRects.push([-231.6, -295.8, -223.8, -288.0, '#8f575b']);
  }

  // 3) Tapial crema premoldeado + viejo garaje gris hormigón + fondo abierto con alambrado (z = -314.0..-295.8)
  {
    texBox(g, -231.85, 0, -299.2, 0.24, 2.10, 6.8, precastFenceTex, 0xeae4d6);
    addCol(-232.05, -302.6, -231.65, -295.8, 2.2);

    bx(g, -227.7, 0, -305.5, 7.6, 2.85, 5.8, '#959189');
    bx(g, -227.7, 2.85, -305.5, 7.75, 0.16, 5.95, '#7e7a72');
    texBox(g, -231.54, 0, -305.5, 0.08, 2.15, 2.65, woodSlatsTex, 0x9c8672);
    addCol(-231.6, -308.4, -223.8, -302.6, 3.0);
    mapRects.push([-231.6, -308.4, -223.8, -302.6, '#959189']);

    const lm = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.55), lam({ map: wireMeshTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }));
    lm.rotation.y = Math.PI / 2;
    lm.position.set(-231.8, 0.85, -311.2);
    g.add(lm);
    for (let pz = -313.8; pz <= -308.5; pz += 2.65) poleIn(g, [-231.8, 0, pz], [-231.8, 1.68, pz], 0.048, '#645443');
    addCol(-232.0, -314.0, -231.6, -308.4, 1.7);
  }

  // Medianeras interiores de manzana (separando fondos de lotes, estilo satélite real)
  medWall(-231.5, -314.0, -216.0, -314.0, 2.0, '#c8c1b4');
  medWall(-216.0, -314.0, -216.0, -264.0, 2.0, '#c8c1b4');
  medWall(-224.0, -279.0, -216.0, -279.0, 2.0, '#c2bab0');
  medWall(-268.0, -274.5, -268.0, -262.5, 2.0, '#c8c1b4');
  medWall(-271.0, -265.5, -262.0, -265.5, 2.0, '#c8c1b4');

  // =========================================================================
  // 9) ARBOLADO FRONDOSO VERDE, PINOS, POSTES Y CESTOS DE BASURA
  // =========================================================================
  // Bv. Lavalle tramo este (frente a ligustrina y esquina NE)
  for (const tx of [-228.5, -222.0, -216.0]) addStreetTree(tx, -330.6, 1.12);
  addUtilityPole(-231.5, -330.6, 7.6, '#756654', 0);

  // Fila de 5 pinos verdes altos junto al borde este de la calle L
  for (const [px, pz, ps] of [
    [-230.6, -327.0, 1.02],
    [-230.6, -323.2, 0.96],
    [-230.6, -315.4, 1.04],
    [-230.6, -311.6, 0.94],
    [-230.6, -307.6, 0.98],
  ]) addPineTree(px, pz, ps);

  // Vereda SANTA FE (copas verdes frondosas sin tapar garajes)
  for (const tz of [-325.2, -314.0, -308.0, -295.0, -284.0, -271.2, -255.8]) {
    addStreetTree(-200.9, tz, 1.08);
  }
  addStreetLamp(-200.9, -316.8, Math.PI, 6.8, '#d04a32');
  addStreetLamp(-200.9, -274.5, Math.PI, 6.8, '#d04a32');
  addUtilityPole(-200.9, -307.2, 7.6, '#6e5a47', Math.PI / 2);
  addUtilityPole(-200.9, -285.2, 7.6, '#6e5a47', Math.PI / 2);
  addUtilityPole(-200.9, -258.6, 7.6, '#8a867e', Math.PI / 2);
  addTrashBin(-200.8, -315.6, true);
  addTrashBin(-200.8, -273.5, true);

  // Vereda SAN LUIS (copas verdes frondosas sin tapar portones)
  for (const tx of [-211.0, -223.8, -236.2, -252.5, -264.5, -274.5]) {
    addStreetTree(tx, -248.4, 1.08);
  }
  addUtilityPole(-203.8, -248.4, 7.6, '#8a867e', 0);
  addUtilityPole(-239.2, -248.4, 7.6, '#6e5a47', 0);
  addUtilityPole(-277.6, -248.4, 7.6, '#8a867e', 0);
  addTrashBin(-222.2, -248.4, true);
  addTrashBin(-259.8, -248.4, true);

  // Vereda BV. INDEPENDENCIA sur (arbolitos frondosos verdes + postes)
  addStreetTree(-283.0, -259.0, 0.72);
  addStreetTree(-283.0, -263.5, 0.68);
  addStreetTree(-283.0, -273.2, 0.88);
  addUtilityPole(-282.8, -252.0, 7.6, '#756654', Math.PI / 2);
  addUtilityPole(-282.8, -278.5, 7.6, '#756654', Math.PI / 2);

  // Arbolito verde en esquina del galpón parabólico (sobre la calle L, como en la foto) + arboleda de pulmón interior
  addStreetTree(-235.2, -278.5, 0.88);
  for (const [tx, tz, ts] of [
    [-222.5, -323.5, 1.15],
    [-221.0, -310.0, 1.05],
    [-220.5, -274.0, 1.18],
    [-264.0, -269.0, 1.12],
    [-249.5, -254.5, 0.85],
  ]) addTree(tx, tz, ts, false, ['#336a2a', '#417934', '#2b5d23']);
}
