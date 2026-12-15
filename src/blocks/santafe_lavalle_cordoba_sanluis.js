// Manzana completa Santa Fe / Bv. Lavalle / Córdoba / San Luis (frente al Museo y Plaza Colón, armada a mano)
// Sector inner(3, 3): x = -187.0..-105.5, z = -329.5..-250.5
// CERO autos, CERO camionetas, CERO bicicletas, CERO personas y CERO animales.

export function buildSantaFeLavalleCordobaSanLuis(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, gableIn, poleIn, flat, lam, signIn, colLocal,
    addCol, addColOBB, addTree, addBush, addPalm,
    trunks, crowns, poles,
    mapRects, plazaRects,
  } = ctx;

  plazaRects.push([-187.0, -329.5, -105.5, -250.5]);

  // RNG determinista para que multijugador vea siempre los mismos árboles y variaciones
  let seed = 0x53464C43;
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

  const brickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#8b8276';
    cx.fillRect(0, 0, w, h);
    const cols = ['#8f513b', '#794330', '#9f6148', '#6e4534', '#854e38'];
    let s2 = 311;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
  }, 3, 2);

  const tanBrickTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#c8bfb0';
    cx.fillRect(0, 0, w, h);
    const cols = ['#c5ae93', '#b89f82', '#d0bca2', '#ae9477', '#c2aa8e'];
    let s2 = 419;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
  }, 3, 3);

  const whiteStoneTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#d4d1c8';
    cx.fillRect(0, 0, w, h);
    const st = ['#eceae2', '#dcd9d0', '#f4f2ec', '#cbc7bd', '#e3e0d6'];
    let s2 = 521;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 10; row++) {
      let x = -6;
      const y = row * 13;
      while (x < w) {
        const bw = 16 + Math.floor(rr() * 18);
        cx.fillStyle = st[Math.floor(rr() * st.length)];
        cx.fillRect(x + 1, y + 1, bw - 2, 11);
        x += bw;
      }
    }
  }, 2, 2);

  const greyStoneTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#5a5c5e';
    cx.fillRect(0, 0, w, h);
    const st = ['#868788', '#737476', '#9a9a98', '#666769', '#8f8e8c'];
    let s2 = 641;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 12; row++) {
      let x = -8;
      const y = row * 11;
      while (x < w) {
        const bw = 15 + Math.floor(rr() * 18);
        cx.fillStyle = st[Math.floor(rr() * st.length)];
        cx.fillRect(x + 1, y + 1, bw - 2, 9);
        x += bw;
      }
    }
  }, 2, 2.5);

  const stoneTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#8b7f6e';
    cx.fillRect(0, 0, w, h);
    const st = ['#b4a087', '#9c866e', '#c5b59d', '#86725e', '#a98e72', '#cfc4b0'];
    let s2 = 773;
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

  const weatheredTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#ddd7c9';
    cx.fillRect(0, 0, w, h);
    let s2 = 433;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let k = 0; k < 44; k++) {
      cx.fillStyle = k % 2 ? 'rgba(138,124,98,0.20)' : 'rgba(245,242,235,0.24)';
      cx.fillRect(rr() * w, rr() * h, 14 + rr() * 28, 10 + rr() * 26);
    }
    cx.fillStyle = 'rgba(105,94,76,0.24)';
    cx.fillRect(0, h - 18, w, 18);
  }, 2, 1.5);

  const weatheredGreyTex = makeTex(256, 128, (cx, w, h) => {
    cx.fillStyle = '#c5c4be';
    cx.fillRect(0, 0, w, h);
    let s2 = 887;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let k = 0; k < 60; k++) {
      cx.fillStyle = k % 3 === 0 ? 'rgba(232,232,226,0.34)' : 'rgba(116,115,110,0.28)';
      cx.fillRect(rr() * w, rr() * h, 10 + rr() * 34, 8 + rr() * 28);
    }
    cx.fillStyle = 'rgba(84,84,80,0.34)';
    cx.fillRect(0, 0, w, 10);
    cx.fillRect(0, h - 16, w, 16);
  }, 2, 1);

  const tileRoofTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#b45633';
    cx.fillRect(0, 0, w, h);
    const cols = ['#be5e39', '#a64d2d', '#cc6b44', '#9a4629'];
    for (let py = 0; py < h; py += 16) {
      for (let px = 0; px < w; px += 12) {
        cx.fillStyle = cols[((px / 12) + (py / 16)) % cols.length];
        cx.fillRect(px + 1, py + 1, 10, 14);
      }
      cx.fillStyle = 'rgba(54,22,12,0.36)';
      cx.fillRect(0, py + 14, w, 2);
    }
  }, 4, 2);

  const precastWallTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#ecebe6';
    cx.fillRect(0, 0, w, h);
    for (let py = 0; py < h; py += 24) {
      cx.fillStyle = '#c8c7c1';
      cx.fillRect(0, py, w, 3);
      cx.fillStyle = 'rgba(255,255,255,0.25)';
      cx.fillRect(0, py + 3, w, 3);
    }
  }, 4, 1);

  const wireMeshTex = makeTex(128, 128, (cx, w, h) => {
    cx.clearRect(0, 0, w, h);
    cx.strokeStyle = '#ecebe6';
    cx.lineWidth = 4;
    cx.strokeRect(2, 2, w - 4, h - 4);
    cx.fillStyle = '#dfe0dc';
    for (let x = 14; x < w - 8; x += 14) cx.fillRect(x, 0, 2, h);
    for (let y = 14; y < h - 8; y += 14) cx.fillRect(0, y, w, 2);
  });

  const seVendeTex = makeTex(256, 128, (cx, w, h) => {
    cx.fillStyle = '#f8f8f5';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#1b3668';
    cx.lineWidth = 8;
    cx.strokeRect(4, 4, w - 8, h - 8);
    cx.fillStyle = '#c82b2b';
    cx.font = 'bold 42px sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText('SE VENDE', w / 2, 46);
    cx.fillStyle = '#1b3668';
    cx.font = 'bold 20px sans-serif';
    cx.fillText('PEYRANO · PROP.', w / 2, 92);
  }, 1, 1, { clamp: true });

  const schoolSignTex = makeTex(128, 128, (cx, w, h) => {
    cx.clearRect(0, 0, w, h);
    cx.save();
    cx.translate(w / 2, h / 2);
    cx.rotate(Math.PI / 4);
    cx.fillStyle = '#f5f5f2';
    cx.fillRect(-42, -42, 84, 84);
    cx.strokeStyle = '#22262a';
    cx.lineWidth = 5;
    cx.strokeRect(-39, -39, 78, 78);
    cx.restore();
    cx.fillStyle = '#1d2024';
    cx.beginPath(); cx.arc(54, 44, 6, 0, Math.PI * 2); cx.fill();
    cx.fillRect(49, 51, 10, 22);
    cx.fillRect(48, 73, 5, 14);
    cx.fillRect(55, 73, 5, 14);
    cx.beginPath(); cx.arc(76, 56, 5, 0, Math.PI * 2); cx.fill();
    cx.fillRect(72, 62, 8, 16);
    cx.fillRect(72, 78, 3, 10);
    cx.fillRect(77, 78, 3, 10);
  }, 1, 1, { clamp: true });

  const ferreteriaAwningTex = makeTex(512, 128, (cx, w, h) => {
    cx.fillStyle = '#1f5e3b';
    cx.fillRect(0, 0, w, h);
    cx.fillStyle = '#17482d';
    cx.fillRect(0, h - 18, w, 18);
    cx.fillStyle = '#f5f5f0';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = 'bold 18px sans-serif';
    cx.fillText('ART. ELECTRICIDAD · PINTURAS', 100, 44);
    cx.font = 'bold 46px sans-serif';
    cx.fillText('FERRETERÍA', 274, 54);
    cx.font = 'bold 16px sans-serif';
    cx.fillText('TERMOFUSIÓN · HERRAMIENTAS', 426, 44);
  }, 1, 1, { clamp: true });

  const loDeArribaSignTex = makeTex(128, 256, (cx, w, h) => {
    cx.fillStyle = '#f4f4f0';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#b92c2c';
    cx.lineWidth = 6;
    cx.strokeRect(4, 4, w - 8, h - 8);
    cx.fillStyle = '#b92c2c';
    cx.fillRect(10, 10, w - 20, 62);
    cx.fillStyle = '#ffffff';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = 'bold 18px sans-serif';
    cx.fillText('LO DE', w / 2, 28);
    cx.fillText('ARRIBA', w / 2, 54);
    cx.fillStyle = '#1b4f33';
    cx.font = 'bold 15px sans-serif';
    cx.fillText('FERRETERÍA', w / 2, 98);
    cx.fillStyle = '#24292e';
    cx.font = '12px sans-serif';
    cx.fillText('PINTURAS', w / 2, 134);
    cx.fillText('HERRAMIENTAS', w / 2, 162);
    cx.fillText('ELECTRICIDAD', w / 2, 190);
    cx.fillText('CAÑERÍAS', w / 2, 218);
  }, 1, 1, { clamp: true });

  const chalkboardTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#20262a';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#6f777c';
    cx.lineWidth = 6;
    cx.strokeRect(3, 3, w - 6, h - 6);
    cx.fillStyle = '#ece9dd';
    cx.font = 'bold 14px sans-serif';
    cx.textAlign = 'center';
    cx.fillText('OFERTAS', 64, 24);
    cx.font = 'bold 12px sans-serif';
    cx.fillText('PASTINA', 64, 50);
    cx.fillText('PINTURA', 64, 72);
    cx.fillText('CARRETILLAS', 64, 94);
    cx.fillText('HERRAMIENTAS', 64, 114);
  }, 1, 1, { clamp: true });

  // =========================================================================
  // 2) HELPERS DE CONSTRUCCIÓN Y ARBOLADO VERDE
  // =========================================================================
  const rejaV = (p, x, y0, z, w, h, col = '#1d2023', step = 0.16, withSpears = false) => {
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
    if (opts.shutter) {
      const sw = w * 0.42;
      bx(p, x - w / 2 - sw / 2 - 0.02, y0 + 0.02, z + 0.025, sw, h + 0.02, 0.04, opts.shutter);
      bx(p, x + w / 2 + sw / 2 + 0.02, y0 + 0.02, z + 0.025, sw, h + 0.02, 0.04, opts.shutter);
    }
    if (opts.roller) {
      const rh = h * opts.roller;
      bx(p, x, y0 + 0.04 + (h - rh), z + 0.035, w - 0.04, rh, 0.02, opts.rollerCol || '#e4e2dc');
      for (let py = y0 + 0.08 + (h - rh); py < y0 + h; py += 0.12) {
        bx(p, x, py, z + 0.045, w - 0.04, 0.014, 0.01, '#b6b1a8');
      }
    }
    if (opts.grille) rejaV(p, x, y0 + 0.04, z + 0.055, w, h, opts.grille, 0.15, false);
  };
  const doorZ = (p, x, y0, z, w = 0.92, h = 2.15, col = '#6b472d', frame = '#e8e4da', glassTop = false) => {
    bx(p, x, y0, z, w + 0.08, h + 0.04, 0.05, frame);
    bx(p, x, y0, z + 0.015, w, h, 0.04, col);
    if (glassTop) bx(p, x, y0 + h * 0.62, z + 0.025, w * 0.60, h * 0.28, 0.02, '#2d3b46');
  };
  const addStreetTree = (x, z, s = 1.0, crownCols = null) => {
    const pal = crownCols || ['#3c6b2c', '#497834', '#335d25', '#53823a'];
    const th = 2.25 * s;
    trunks.add(x, 0, z, 0.36 * s, th, 0.36 * s, 0, '#5b4330');
    const cr = 2.05 * s;
    crowns.add(x, th + cr * 0.65, z, cr, cr * 0.92, cr, rng() * 6, pk(pal));
    crowns.add(x + (rng() - 0.5) * 0.85 * s, th + cr * 1.06, z + (rng() - 0.5) * 0.85 * s, cr * 0.72, cr * 0.68, cr * 0.72, rng() * 6, pk(pal));
    addCol(x - 0.25 * s, z - 0.25 * s, x + 0.25 * s, z + 0.25 * s, 3.0);
  };
  const addUtilityPole = (x, z, h = 7.6, col = '#6e5a47', crossAng = 0, coil = false) => {
    poles.add(x, 0, z, 0.14, h, 0.14, 0, col);
    addCol(x - 0.16, z - 0.16, x + 0.16, z + 0.16, h);
    if (crossAng !== null) {
      const len = 1.4;
      bx(g, x, h - 0.35, z, Math.abs(Math.cos(crossAng)) * len + 0.12, 0.09, Math.abs(Math.sin(crossAng)) * len + 0.12, col);
    }
    if (coil) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.036, 6, 14), lam({ color: '#1e2022' }));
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
  // 3) SUELO GENERAL, VEREDAS, ENTRADAS VEHICULARES Y CORDONES AMARILLOS
  // =========================================================================
  flat.rect(-187.0, -329.5, -105.5, -250.5, 0.048, '#668b3d');
  flat.rect(-144.0, -329.0, -106.0, -295.0, 0.056, '#5c8436');   // gran jardín verde NE (L4/L5/C2)
  flat.rect(-155.0, -309.0, -135.0, -295.0, 0.064, '#b8a88a');   // playón de tierra detrás del galpón parabólico
  flat.rect(-156.5, -274.0, -136.5, -250.5, 0.064, '#a69e90');   // patio de ripio frente al galpón parabólico (SL4)
  flat.rect(-187.0, -291.5, -162.0, -287.5, 0.066, '#9b886d');   // callejón de tierra S4 hasta el fondo
  flat.rect(-175.0, -329.5, -157.0, -313.5, 0.056, '#628739');   // patio L2

  // Veredas verdes de los 4 frentes (y = 0.205 -> 0.100)
  flat.rect(-187.0, -331.4, -105.5, -329.5, 0.205, '#6b8f40');   // Bv. Lavalle
  flat.rect(-105.5, -329.5, -102.1, -250.5, 0.205, '#6c9041');   // Córdoba
  flat.rect(-187.0, -250.5, -105.5, -247.1, 0.205, '#6a8e40');   // San Luis
  flat.rect(-190.4, -329.5, -187.0, -250.5, 0.205, '#6d9142');   // Santa Fe

  // Baldosas, entradas de garaje y caminos peatonales (y = 0.213 -> 0.108)
  // Bv. Lavalle
  flat.rect(-187.0, -331.4, -178.0, -329.5, 0.213, '#c8c3b8');   // esquina L1/S7
  flat.rect(-160.2, -331.4, -156.8, -329.5, 0.213, '#c6c1b6');   // entrada garaje L2
  flat.rect(-155.5, -331.4, -140.2, -329.5, 0.213, '#c8c3b8');   // vereda y entradas L3/L4
  flat.rect(-139.0, -331.4, -112.4, -329.5, 0.213, '#cac5ba');   // vereda L4/L5/L6
  flat.rect(-129.5, -331.4, -126.2, -329.5, 0.214, '#c2bdb2');   // entrada vidriada L5
  flat.rect(-116.4, -331.4, -112.8, -329.5, 0.214, '#c5c0b5');   // entrada garaje L6
  flat.rect(-110.5, -331.4, -105.5, -329.5, 0.213, '#cac5ba');   // esquina L6/C1

  // Córdoba
  flat.rect(-105.5, -329.5, -102.1, -317.8, 0.213, '#cac5ba');   // vereda y entrada C1
  flat.rect(-105.5, -306.5, -102.1, -302.8, 0.213, '#bfb9ad');   // entrada arco C3
  flat.rect(-105.5, -296.5, -102.1, -290.0, 0.213, '#c6c0b2');   // vereda y entrada C4
  flat.rect(-105.5, -290.0, -103.8, -282.5, 0.213, '#c6c1b6');   // vereda C5
  flat.rect(-105.5, -282.5, -103.6, -268.8, 0.213, '#c9c4b9');   // vereda C6/C7
  flat.rect(-105.5, -282.4, -102.1, -279.0, 0.214, '#c4bfb4');   // entrada cochera C6
  flat.rect(-105.5, -272.2, -102.1, -268.8, 0.214, '#c4bfb4');   // entrada cochera C7
  flat.rect(-105.5, -262.5, -102.1, -250.5, 0.213, '#cbc6bc');   // vereda ancha C8/SL1

  // San Luis
  flat.rect(-121.0, -250.5, -105.5, -247.1, 0.213, '#cbc6bc');   // esquina SL1 + garaje blanco
  flat.rect(-127.0, -250.5, -121.5, -247.1, 0.213, '#b8b3a8');   // playón hormigón SL2
  flat.rect(-136.5, -249.1, -127.5, -247.1, 0.213, '#c4bfb4');   // frente SL3
  flat.rect(-151.2, -250.5, -145.8, -247.1, 0.213, '#c5c0b5');   // entrada abierta al galpón parabólico SL4
  flat.rect(-166.0, -249.1, -156.5, -247.1, 0.213, '#c6c1b6');   // entrada peatonal SL5
  flat.rect(-175.0, -250.5, -166.0, -247.1, 0.213, '#c7c2b7');   // vereda + entrada SL6
  flat.rect(-187.0, -250.5, -175.0, -247.1, 0.213, '#c9c4b8');   // esquina SL7/S1 + entrada garaje madera

  // Santa Fe
  flat.rect(-190.4, -269.5, -187.0, -250.5, 0.213, '#c9c4b8');   // esquina S1 + entrada garaje S2
  flat.rect(-190.4, -287.5, -187.0, -275.5, 0.213, '#c4bfb4');   // vereda y garaje S3
  flat.rect(-190.4, -291.5, -187.0, -287.5, 0.213, '#9b886d');   // salida callejón de tierra S4
  flat.rect(-190.4, -299.0, -188.6, -291.5, 0.213, '#cbc6bc');   // playón Ferretería Lo de Arriba S5
  flat.rect(-190.4, -313.5, -187.0, -299.0, 0.213, '#c4a98f');   // vereda y entrada chalet S6
  flat.rect(-190.4, -329.5, -187.0, -313.5, 0.213, '#c7c2b7');   // esquina S7/L1 + garaje miel

  // Cordones amarillos pintados en las 4 esquinas (y = 0.112)
  bx(g, -183.6, 0.112, -331.46, 6.2, 0.014, 0.14, '#d8b13a');
  bx(g, -190.46, 0.112, -326.0, 0.14, 0.014, 6.2, '#d8b13a');
  bx(g, -108.6, 0.112, -331.46, 6.0, 0.014, 0.14, '#d8b13a');
  bx(g, -102.04, 0.112, -326.0, 0.14, 0.014, 6.0, '#d8b13a');
  bx(g, -108.6, 0.112, -247.04, 6.0, 0.014, 0.14, '#d8b13a');
  bx(g, -102.04, 0.112, -253.8, 0.14, 0.014, 6.2, '#d8b13a');
  bx(g, -183.6, 0.112, -247.04, 6.2, 0.014, 0.14, '#d8b13a');
  bx(g, -190.46, 0.112, -253.8, 0.14, 0.014, 6.2, '#d8b13a');

  // =========================================================================
  // 4) FRENTE BV. LAVALLE (oeste -> este: x = -187.0 -> -105.5, z = -329.5, ry = Math.PI)
  //    +X local = oeste (-X), -X local = este (+X), +Z local = calle (-Z)
  // =========================================================================
  // L1 / S7 — Esquina Santa Fe y Bv. Lavalle: ala de porche "SE VENDE", casa de 2 plantas crema/piedra y garaje miel
  // Ala esquina 1 planta (-186.5..-179.0, z = -328.8..-322.5)
  bx(g, -182.75, 0, -325.65, 7.5, 2.75, 6.3, '#efe9da');
  texBox(g, -182.75, 0, -328.83, 7.54, 0.72, 0.08, stoneTex);
  texBox(g, -186.53, 0, -325.65, 0.08, 0.72, 6.34, stoneTex);
  {
    // Techo piramidal gris sobre ala esquina
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(5.3, 1.35, 4), lam({ color: '#aba79e' }));
    pyr.position.set(-182.75, 3.40, -325.65);
    pyr.rotation.y = Math.PI / 4;
    pyr.castShadow = pyr.receiveShadow = true;
    g.add(pyr);
  }
  // Ventana persiana marrón + cartel "SE VENDE" hacia Bv. Lavalle (z = -328.8)
  {
    const c = group(-182.75, -328.8, Math.PI);
    winZ(c, 0.4, 0.88, 0.04, 1.85, 1.25, { roller: 1.0, rollerCol: '#6d442b' });
    texBox(c, 0.4, 2.18, 0.06, 1.35, 0.56, 0.03, seVendeTex);
    colLocal(c, -3.8, -6.3, 3.8, 0, '#efe9da');
  }
  // Casa principal de 2 plantas detrás (-186.5..-176.8, z = -325.0..-316.8, h = 5.95 m) + porche entrada en Santa Fe
  bx(g, -181.65, 0, -320.9, 9.7, 5.95, 8.2, '#f2ead9');
  bx(g, -181.65, 5.95, -320.9, 9.9, 0.16, 8.4, '#cfc7b5');
  texBox(g, -186.52, 0, -320.2, 0.06, 0.78, 6.8, stoneTex);
  addCol(-186.5, -325.0, -176.8, -316.8, 6.0);
  // Porche de entrada en Santa Fe (entre ala 1 planta y cuerpo 2 plantas, z = -322.5..-319.8)
  bx(g, -186.52, 0.06, -321.4, 0.08, 2.18, 0.92, '#7d4422');
  bx(g, -186.52, 0.86, -320.2, 0.06, 1.32, 0.36, '#28333c');
  bx(g, -187.0, 0, -321.2, 0.95, 0.10, 1.65, '#b65b44');
  // Fachada oeste de 2 plantas sobre Santa Fe (4 ventanas marrón + 2 rajas verticales de escalera en centro)
  {
    const sf2 = group(-186.5, -320.9, -Math.PI / 2);
    winZ(sf2, -2.5, 0.92, 0.04, 1.85, 1.28, { roller: 1.0, rollerCol: '#6d442b' });
    winZ(sf2, 2.5, 0.92, 0.04, 1.85, 1.28, { roller: 1.0, rollerCol: '#6d442b' });
    winZ(sf2, -2.5, 3.85, 0.04, 1.85, 1.28, { roller: 1.0, rollerCol: '#6d442b' });
    winZ(sf2, 2.5, 3.85, 0.04, 1.85, 1.28, { roller: 1.0, rollerCol: '#6d442b' });
    // Dos rajas verticales angostas de la escalera
    winZ(sf2, -0.35, 3.45, 0.04, 0.34, 0.85, { frame: '#dcd6c8' });
    winZ(sf2, 0.35, 3.45, 0.04, 0.34, 0.85, { frame: '#dcd6c8' });
  }
  // Garaje lateral sur en Santa Fe (-186.5..-176.8, z = -316.8..-313.5) con portón miel + techo zinc
  bx(g, -181.65, 0, -315.15, 9.7, 3.15, 3.3, '#f2ead9');
  {
    const rfG = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.14, 3.4), lam({ color: '#9ea3a8' }));
    rfG.position.set(-181.65, 3.22, -315.15);
    rfG.rotation.x = 0.08;
    g.add(rfG);
  }
  bx(g, -186.53, 0, -315.4, 0.08, 2.38, 2.35, '#c67a36');
  for (const gz of [-315.9, -314.9]) bx(g, -186.57, 0.08, gz, 0.02, 2.22, 0.03, '#8e511e');
  bx(g, -186.54, 0.35, -313.85, 0.06, 1.95, 0.35, '#2b363f');
  bx(g, -186.52, 0.31, -313.85, 0.04, 2.03, 0.43, '#dcd6c8');
  addCol(-186.5, -316.8, -176.8, -313.5, 3.3);
  // Tapial blanco gastado desde esquina hasta L2 (x = -179.0..-171.0, z = -329.3) + tapial medianero cerrando patio L1/L2 + enredadera
  texBox(g, -175.0, 0, -329.3, 8.0, 2.35, 0.24, weatheredTex);
  bx(g, -171.0, 0, -329.2, 0.42, 2.35, 0.42, '#e2ddd0');
  bx(g, -171.0, 0, -321.35, 0.24, 2.35, 15.7, '#e2ddd0');   // medianera entre L1 y L2
  bx(g, -173.9, 0, -313.5, 5.8, 2.35, 0.24, '#dcd6c8');     // cierre fondo L1
  addCol(-171.2, -329.4, -170.8, -313.4, 2.4);
  addCol(-176.8, -313.7, -171.0, -313.3, 2.4);
  addBush(-177.2, -329.1, 0.85, 0);
  addCol(-179.0, -329.5, -171.0, -329.1, 2.4);

  // L2 — Chalet retirado de piedra blanca y tejas naranjas con reja negra (x = -171.0..-157.0)
  {
    const c = group(-164.0, -324.2, Math.PI);
    texBox(c, 0, 0, -5.0, 13.6, 3.15, 10.0, whiteStoneTex);
    gableIn(c, 0, 3.15, -5.0, 14.2, 2.15, 10.6, '#b85a35', 0);
    // Este (-X local = -158.6): portón de madera marrón en garaje; centro/oeste: puerta y ventanas blancas
    bx(c, -4.8, 0, 0.03, 2.65, 2.35, 0.08, '#874f2c');
    for (const px of [-5.4, -4.2]) bx(c, px, 0.1, 0.07, 0.03, 2.15, 0.02, '#5a3118');
    doorZ(c, -1.2, 0, 0.02, 0.92, 2.2, '#7d4827', '#e6e2d8');
    winZ(c, 1.2, 0.88, 0.02, 1.65, 1.25, { roller: 1.0, rollerCol: '#eceae4', grille: '#222528' });
    winZ(c, 4.2, 0.88, 0.02, 1.55, 1.25, { roller: 1.0, rollerCol: '#eceae4', grille: '#222528' });
    colLocal(c, -6.8, -10.0, 6.8, 0, '#b85a35');
  }
  // Reja negra delantera sobre murete piedra blanco + postes de portón (x = -171.0..-157.0, z = -329.2)
  texBox(g, -165.4, 0, -329.2, 11.2, 0.48, 0.22, whiteStoneTex);
  for (let px = -170.9; px <= -157.1; px += 0.18) {
    const inGate = (px > -163.5 && px < -162.3) || px > -160.2;
    bx(g, px, inGate ? 0.08 : 0.48, -329.2, 0.03, inGate ? 1.80 : 1.40, 0.03, '#1d2023');
    bx(g, px, 1.84, -329.2, 0.055, 0.10, 0.055, '#1d2023');
  }
  for (const px of [-170.8, -163.5, -162.3, -160.2, -157.1]) bx(g, px, 0, -329.2, 0.08, 1.94, 0.08, '#1d2023');
  bx(g, -164.0, 1.72, -329.2, 13.8, 0.04, 0.04, '#1d2023');
  addCol(-171.0, -329.4, -157.0, -329.0, 1.9);
  addBush(-168.5, -327.6, 0.78, 0);
  addBush(-165.5, -327.2, 0.70, 0);

  // L3 — Casa blanca clásica techo gris a dos aguas + portón de chapa blanco al este (x = -157.0..-144.5)
  {
    const c = group(-153.0, -329.5, Math.PI);
    bx(c, 0, 0, -5.5, 8.0, 2.85, 11.0, '#f3f2ee');
    gableIn(c, -1.2, 2.85, -5.5, 5.8, 1.85, 11.2, '#4d5359', Math.PI / 2);
    winZ(c, 2.5, 0.9, 0.03, 1.35, 1.18, { grille: '#2b2e32', roller: 0.45 });
    doorZ(c, 0.4, 0, 0.02, 0.90, 2.15, '#7c482a', '#d8d4ca');
    winZ(c, -1.8, 0.9, 0.03, 1.65, 1.25, { grille: '#2b2e32', roller: 0.35 });
    colLocal(c, -4.0, -11.0, 4.0, 0, '#4d5359');
  }
  // Portón chapa blanco L3 al este (-149.0..-144.5, z = -329.2)
  bx(g, -146.75, 0, -329.2, 4.4, 2.25, 0.10, '#eef0ee');
  for (let px = -148.8; px <= -144.7; px += 0.36) bx(g, px, 0.04, -329.27, 0.025, 2.18, 0.02, '#c8ccc8');
  addCol(-149.0, -329.4, -144.5, -329.0, 2.3);

  // L4 — Portón gris oliva 8 paños + 5 tramos largos de tapial blanco premoldeado (x = -144.5..-129.5)
  bx(g, -142.35, 0, -329.2, 4.2, 2.22, 0.12, '#8d9484');
  for (const [gx, gy] of [[-143.8, 0.55], [-142.8, 0.55], [-141.8, 0.55], [-140.8, 0.55], [-143.8, 1.5], [-142.8, 1.5], [-141.8, 1.5], [-140.8, 1.5]]) {
    bx(g, gx, gy, -329.28, 0.80, 0.72, 0.02, '#7c8474');
  }
  texBox(g, -134.85, 0, -329.2, 10.6, 2.25, 0.16, precastWallTex);
  for (let px = -140.1; px <= -129.6; px += 2.12) bx(g, px, 0, -329.2, 0.18, 2.32, 0.24, '#e4e3de');
  addCol(-144.5, -329.4, -129.5, -329.0, 2.3);

  // L5 — Casa blanca con característica cenefa superior CORAL/SALMÓN y puertas vidriadas oeste (x = -129.5..-116.5)
  {
    const c = group(-123.0, -329.5, Math.PI);
    bx(c, 0, 0, -6.0, 13.0, 3.05, 11.0, '#f4f3ef');
    // Banda superior coral-salmón (ala derecha/oeste y ala izquierda/este)
    bx(c, 4.2, 2.68, 0.02, 4.6, 0.42, 0.14, '#c96756');
    bx(c, -4.3, 2.68, 0.02, 4.4, 0.42, 0.14, '#c96756');
    bx(c, 0.0, 2.48, -0.35, 3.8, 0.34, 0.14, '#c96756');
    // Oeste (+X = -129.5..-126.2): puertas vidriadas de 4 paños
    bx(c, 4.9, 0, 0.03, 2.55, 2.28, 0.06, '#ecece6');
    for (const gx of [4.0, 4.6, 5.2, 5.8]) bx(c, gx, 0.18, 0.07, 0.44, 1.95, 0.02, '#2d3740');
    // Ventana persiana blanca
    winZ(c, 2.2, 0.88, 0.03, 1.65, 1.25, { roller: 1.0, rollerCol: '#f2f1ec' });
    // Centro metido con ventanita horizontal horizontal alta + puerta naranja ladrillo
    winZ(c, 0.1, 1.72, -0.4, 1.45, 0.42, { frame: '#8a5232' });
    doorZ(c, -1.6, 0, -0.45, 0.90, 2.15, '#c45a28', '#e6e2d8', true);
    // Ala este (-X = -121.0..-116.5): ventanal persiana blanca con zócalo manchado
    bx(c, -4.3, 0, 0.02, 4.4, 0.58, 0.08, '#959188');
    winZ(c, -4.3, 0.88, 0.03, 1.75, 1.25, { roller: 1.0, rollerCol: '#f2f1ec' });
    colLocal(c, -6.5, -11.0, 6.5, 0, '#c96756');
  }
  addBush(-122.0, -328.9, 0.72, 0);
  // Antena delgada reticulada detrás de L5
  poleIn(g, [-123.5, 0, -315.0], [-123.5, 11.2, -315.0], 0.04, '#8d9298');

  // L6 / C1 — CASA MODERNA ESQUINA BV. LAVALLE & CÓRDOBA (x = -116.5..-105.5, z = -329.5..-318.0)
  // Cuerpo ligeramente remetido bajo alero volado para que la puerta miel y torre de piedra gris se luzcan sin z-fighting
  bx(g, -111.6, 0, -323.75, 10.6, 3.25, 11.5, '#d1cbc0');
  bx(g, -111.2, 3.25, -323.75, 11.6, 0.22, 11.7, '#bdb6aa');
  // Frente Bv. Lavalle de L6
  {
    const c = group(-111.0, -329.5, Math.PI);
    bx(c, 3.6, 0, 0.04, 2.85, 2.32, 0.06, '#f4f4f0');      // portón blanco 3 paños
    for (const gx of [2.75, 3.6, 4.45]) bx(c, gx, 1.72, 0.08, 0.65, 0.42, 0.02, '#2d3740');
    winZ(c, 0.5, 1.15, 0.03, 1.85, 0.98, { frame: '#3d4145' });
    winZ(c, -2.5, 1.15, 0.03, 1.95, 1.05, { frame: '#3d4145' });
  }
  // Fachada sobre Córdoba (C1: x = -106.3, torre de piedra gris saliente + puerta moderna de madera + patio)
  {
    const c = group(-106.3, -323.75, Math.PI / 2);
    winZ(c, 4.1, 1.15, 0.03, 1.85, 1.05, { frame: '#3d4145' }); // ventanal esquina norte
    // Torre prominente de piedra gris apilada saliendo al frente (h = 4.65 m)
    texBox(c, 0.4, 0, 0.55, 2.25, 4.65, 2.25, greyStoneTex);
    doorZ(c, 2.1, 0, 0.03, 0.95, 2.2, '#b26832', '#3d4145'); // puerta miel moderna + paño vidrio lado
    winZ(c, 2.8, 0.08, 0.03, 0.46, 2.05, { frame: '#3d4145' });
    winZ(c, -2.4, 1.15, 0.03, 1.55, 1.05, { frame: '#3d4145' });
    bx(c, -4.6, 0, 0.45, 2.2, 2.15, 0.22, '#cfc9be');      // murete bajo transición a C2
    poleIn(c, [3.2, 3.4, -2.8], [3.2, 4.5, -2.8], 0.05, '#25282c');
  }
  addCol(-116.9, -329.5, -105.5, -318.0, 4.7);

  // Arbolado verde y postes de vereda Bv. Lavalle
  for (const tx of [-180.5, -164.5, -153.5, -135.5, -122.0, -110.2]) addStreetTree(tx, -330.6, 1.08);
  addUtilityPole(-183.2, -330.5, 7.6, '#8a867e', 0, false);
  addUtilityPole(-156.5, -330.4, 7.6, '#6e5a47', 0, false);
  addUtilityPole(-116.5, -330.4, 7.6, '#6e5a47', 0, false);
  addTrashBin(-168.5, -330.6, true);
  addTrashBin(-136.5, -330.6, true);
  {
    const sg = group(-189.2, -330.8);
    poleIn(sg, [0, 0, 0], [0, 2.75, 0], 0.045, '#2b3038');
    signIn(sg, 'Bv. Lavalle', 0, 2.58, 0, 1.15, 0.24, '#1b365d', '#ffffff', 0);
    signIn(sg, 'Santa Fe', 0, 2.32, 0, 1.15, 0.24, '#1b365d', '#ffffff', Math.PI / 2);
  }
  {
    const sg = group(-103.5, -330.8);
    poleIn(sg, [0, 0, 0], [0, 2.75, 0], 0.045, '#2b3038');
    signIn(sg, 'Bv. Lavalle', 0, 2.58, 0, 1.15, 0.24, '#1b365d', '#ffffff', 0);
    signIn(sg, 'Córdoba', 0, 2.32, 0, 1.15, 0.24, '#1b365d', '#ffffff', Math.PI / 2);
  }

  // =========================================================================
  // 5) FRENTE CÓRDOBA (norte -> sur: z = -318.0 -> -250.5, x = -105.5, ry = Math.PI / 2)
  //    +X local = norte (-Z = derecha), -X local = sur (+Z = izquierda), +Z local = calle (+X)
  // =========================================================================
  // C2 — Tapial largo de ladrillo visto gastado (z = -318.0..-307.5)
  texBox(g, -105.8, 0, -312.75, 0.28, 2.05, 10.5, brickTex);
  addCol(-106.0, -318.0, -105.6, -307.5, 2.1);

  // C3 — Fachada antigua verde menta y rosa vieja con portal de arco alto y portón chapa gris (z = -307.5..-297.5)
  {
    const c = group(-105.5, -302.5, Math.PI / 2);
    // Pilar derecho (norte z = -307.5..-306.4) + viga alta verde del arco sobre entrada (-306.4..-302.6)
    bx(c, 4.4, 0, -0.3, 1.2, 2.45, 0.6, '#d4959c');
    texBox(c, 4.4, 0, 0.03, 0.9, 1.15, 0.06, brickTex);
    bx(c, 2.1, 2.35, -0.3, 4.0, 0.72, 0.6, '#8bb88c');      // dintel/arco verde alto
    bx(c, 2.1, 0, -0.8, 3.6, 2.05, 0.12, '#8d9298');        // portón chapa acanalada gris metido
    // Cuerpo sur (-X = -302.6..-297.5): rosa abajo, ladrillos bajos y verde arriba
    bx(c, -2.5, 0, -4.5, 5.2, 1.65, 9.0, '#d4959c');
    bx(c, -2.5, 1.65, -4.5, 5.2, 1.45, 9.0, '#8bb88c');
    texBox(c, -2.5, 0, 0.03, 4.8, 0.95, 0.06, brickTex);
    bx(c, -0.8, 0, 0.03, 1.15, 2.15, 0.06, '#cfc9bd');      // cortina metálica
    winZ(c, -3.5, 0.95, 0.03, 1.25, 1.15, { roller: 0.75, rollerCol: '#e4dfd0' });
    colLocal(c, -5.0, -9.0, 5.0, 0, '#8bb88c');
  }
  // Cartel cruce escolar en diamante blanco en vereda C3
  {
    const sc = group(-103.8, -306.2);
    poleIn(sc, [0, 0, 0], [0, 2.1, 0], 0.035, '#8a8d92');
    texBox(sc, 0, 1.45, 0, 0.04, 0.65, 0.65, schoolSignTex, 0xffffff, { transparent: true, alphaTest: 0.25 });
  }

  // C4 — Edificio de 2 pisos en ladrillo visto claro tostado con garaje oscuro al norte (z = -297.5..-290.0)
  {
    const c = group(-105.5, -293.75, Math.PI / 2);
    texBox(c, 0, 0, -5.0, 7.5, 6.2, 10.0, tanBrickTex);
    bx(c, 0, 3.05, 0.04, 7.56, 0.18, 0.12, '#8e7459');
    bx(c, 0, 6.08, 0.04, 7.58, 0.22, 0.14, '#7d654d');
    winZ(c, 1.85, 3.85, 0.03, 1.55, 1.2, { frame: '#2a2e33', glass: '#1f2830' });
    winZ(c, -1.65, 3.85, 0.03, 1.55, 1.2, { frame: '#2a2e33', glass: '#1f2830' });
    bx(c, 0.4, 0, -0.25, 2.6, 2.4, 0.5, '#1e2824');        // nicho garaje oscuro triple paño
    colLocal(c, -3.75, -10.0, 3.75, 0, '#c5ae93');
  }
  addTrashBin(-103.6, -291.5, true);

  // C5 — Casa baja revoque crema con cenefa marrón oscuro, cantero de ladrillo, porche y puerta madera (z = -290.0..-282.5)
  {
    const c = group(-105.5, -286.25, Math.PI / 2);
    bx(c, 0, 0, -5.0, 7.5, 2.75, 10.0, '#ddd6c8');
    bx(c, 0, 2.75, -4.6, 7.6, 0.42, 10.4, '#6d5648');      // cenefa marrón oscuro
    bx(c, 0.6, 0, -0.35, 1.85, 2.35, 0.7, '#d0c9ba');       // porche hundido puerta + maceta
    doorZ(c, 0.6, 0, -0.68, 0.88, 2.15, '#7c4724', '#d8d2c6');
    winZ(c, 2.6, 0.85, 0.03, 1.55, 1.15, { grille: '#222528', roller: 0.4 });
    winZ(c, -1.7, 0.85, 0.03, 1.65, 1.15, { grille: '#222528', roller: 0.25 });
    texBox(c, 0, 0, 0.32, 7.2, 0.42, 0.46, brickTex);       // cantero bajo de ladrillo
    bx(c, 3.4, 0, 0.05, 0.55, 2.3, 0.06, '#5c2d1f');        // puertita angosta al norte
    colLocal(c, -3.75, -10.0, 3.75, 0, '#ddd6c8');
  }
  poles.add(-103.5, 0, -283.8, 0.11, 7.2, 0.11, 0, '#d05434');

  // C6 — Casa blanca retirada de 2 niveles con zócalo de piedra oscura y reja negra sobre murete (z = -282.5..-272.5)
  {
    const c = group(-109.2, -277.5, Math.PI / 2);
    bx(c, 0, 0, -4.5, 9.2, 3.25, 9.0, '#eae7df');
    bx(c, 1.4, 3.25, -3.8, 4.2, 0.45, 7.6, '#dad5ca');
    bx(c, 0, 0, 0.03, 9.22, 0.82, 0.06, '#484d4f');        // zócalo piedra gris oscura
    winZ(c, 2.2, 0.92, 0.04, 1.55, 1.25, { grille: '#232629', roller: 1.0, rollerCol: '#eae8e0' });
    winZ(c, -1.8, 0.92, 0.04, 1.55, 1.25, { grille: '#232629', roller: 1.0, rollerCol: '#eae8e0' });
    colLocal(c, -4.6, -9.0, 4.6, 0, '#eae7df');
  }
  texBox(g, -105.7, 0, -276.0, 0.22, 0.42, 6.4, greyStoneTex);
  for (let pz = -282.3; pz <= -272.7; pz += 0.18) {
    bx(g, -105.7, pz < -279.0 ? 0.04 : 0.42, pz, 0.03, pz < -279.0 ? 1.82 : 1.44, 0.03, '#1d2023');
    bx(g, -105.7, 1.84, pz, 0.05, 0.09, 0.05, '#1d2023');
  }
  bx(g, -105.7, 1.72, -277.5, 0.04, 0.04, 9.6, '#1d2023');
  addCol(-105.85, -279.0, -105.55, -272.6, 1.9);
  addCol(-105.85, -282.4, -105.55, -279.0, 1.9);
  addBush(-107.2, -275.5, 0.95, 0);
  addBush(-107.2, -278.0, 0.90, 0);

  // C7 — Cochera con portón azul-negro al norte + galería crema con rejas negras + pilar de piedra claro al sur (z = -272.5..-262.5)
  {
    const c = group(-105.5, -267.5, Math.PI / 2);
    // Cuerpo trasero de galería + cuerpo sur frente de piedra claro
    bx(c, -0.8, 0, -4.5, 8.4, 3.05, 8.2, '#e8dcc6');
    bx(c, 3.6, 0, -0.25, 2.8, 2.75, 0.5, '#dfd9cc');       // pared blanca entrada cochera
    bx(c, 2.9, 0, -0.05, 3.2, 2.15, 0.08, '#27303c');       // portón chapa azul-negro (z = -272.2..-268.8)
    // Galería central con rejas negras verticales piso-a-techo
    rejaV(c, -0.6, 0, 0.02, 3.8, 2.65, '#1d2023', 0.16, false);
    winZ(c, -0.6, 0.85, -0.8, 1.55, 1.25, { roller: 1.0, rollerCol: '#eae8e0' });
    // Lado sur (-X = -265.2..-262.5): frente en piedra blanca apilada + ventana y puerta
    texBox(c, -3.7, 0, -0.05, 2.6, 3.15, 0.5, whiteStoneTex);
    doorZ(c, -2.9, 0, 0.22, 0.78, 2.1, '#d8d6cf', '#34383c', true);
    winZ(c, -3.9, 0.85, 0.22, 0.95, 1.25, { roller: 1.0, rollerCol: '#eceae4', grille: '#222528' });
    colLocal(c, -5.0, -9.0, 5.0, 0, '#e8dcc6');
  }
  addTrashBin(-103.6, -264.5, true);

  // C8 / SL1 — ESQUINA HORMIGÓN VISTO GASTADO, PAÑO DE PIEDRA GRIS Y PORCHE ESQUINERO HUECO CON VENTANALES (z = -262.5..-250.5, x = -121.0..-105.5)
  // Cuerpo en L (dejando libre la ochava cubierta de 3.3 x 3.3 m en x=-108.8..-105.5, z=-253.8..-250.5)
  texBox(g, -114.9, 0, -256.5, 12.2, 2.85, 12.0, weatheredGreyTex);
  texBox(g, -107.15, 0, -258.15, 3.3, 2.85, 8.7, weatheredGreyTex);
  texBox(g, -113.25, 2.85, -256.5, 15.5, 0.70, 12.0, weatheredGreyTex); // alero superior continuo
  bx(g, -105.7, 0, -250.7, 0.34, 2.85, 0.34, '#b8b7b0');      // pilar esquinero del porche
  texBox(g, -105.48, 0, -261.25, 0.16, 3.55, 2.5, greyStoneTex); // faja piedra gris en extremo norte de Córdoba
  bx(g, -105.38, 1.15, -261.25, 0.06, 0.95, 0.42, '#2a3640'); // raja vidrio en faja de piedra
  // Fachada Córdoba (-260.0..-250.5) + pared oeste abierta del porche esquinero
  {
    const c = group(-105.5, -256.5, Math.PI / 2);
    winZ(c, 2.0, 0.95, 0.03, 1.45, 1.15, { roller: 1.0, rollerCol: '#eae8e2' });
    winZ(c, 0.6, 0.95, 0.03, 0.36, 1.15, { frame: '#8a8882' });
    winZ(c, -0.8, 0.95, 0.03, 1.45, 1.15, { roller: 1.0, rollerCol: '#eae8e2' });
    // Ventanal amplio y puerta madera cálida dentro del porche abierto (a -3.3 m hacia el interior)
    winZ(c, -4.4, 0.45, -3.28, 2.0, 2.05, { frame: '#7d8084' });
    doorZ(c, -3.1, 0, -0.02, 0.92, 2.2, '#b86c34', '#7d8084');
  }
  for (const pz of [-252.6, -251.5]) cylIn(g, -108.1, 0, pz, 0.20, 0.36, '#26292d'); // macetones del porche
  addCol(-121.0, -262.5, -105.5, -250.5, 3.6);

  // Arbolado verde y postes de vereda Córdoba
  for (const tz of [-324.2, -314.0, -309.5, -299.5, -286.0, -276.0, -266.0, -256.5]) addStreetTree(-103.5, tz, 1.08);
  addUtilityPole(-104.2, -317.8, 7.6, '#6e5a47', Math.PI / 2, false);
  addUtilityPole(-104.2, -307.2, 7.6, '#6e5a47', Math.PI / 2, true);
  addUtilityPole(-104.2, -262.5, 7.6, '#6e5a47', Math.PI / 2, false);

  // =========================================================================
  // 6) FRENTE SAN LUIS (este -> oeste: x = -105.5 -> -187.0, z = -250.5, ry = 0)
  //    +X local = este (+X = derecha), -X local = oeste (-X = izquierda), +Z local = calle (+Z)
  // =========================================================================
  // SL1 (continuación San Luis de C8/SL1, x = -121.0..-105.5)
  {
    const c = group(-113.25, -250.5, 0);
    // Ventanal del porche en pared norte abierta (z = -253.8) + pilar alto de piedra gris (x = -110.8, h = 4.45 m) + ventanas + portón blanco 5 paños
    winZ(c, 6.1, 0.45, -3.28, 2.2, 2.05, { frame: '#7d8084' });
    texBox(c, 2.4, 0, -0.2, 1.85, 4.45, 1.6, greyStoneTex);
    winZ(c, -0.4, 0.85, 0.04, 1.25, 1.15, { frame: '#8a8882' });
    winZ(c, -2.5, 1.25, 0.04, 1.65, 0.65, { frame: '#8a8882' });
    bx(c, -5.6, 0, 0.04, 3.6, 2.28, 0.06, '#eceee9');       // portón blanco ancho 5 paños
    for (let px = -7.0; px <= -4.2; px += 0.7) bx(c, px, 0.06, 0.08, 0.03, 2.18, 0.02, '#c5c7c2');
  }
  addTrashBin(-121.6, -248.4, true);

  // SL2 — Galpón/taller de hormigón gastado con portón doble alto ROJO ÓXIDO y puerta roja lateral (x = -127.5..-121.0)
  {
    const c = group(-124.25, -250.5, 0);
    texBox(c, 0, 0, -5.5, 6.5, 4.35, 11.0, weatheredGreyTex);
    bx(c, 0.5, 0, 0.03, 3.4, 3.55, 0.08, '#9d3f32');        // gran portón rojo óxido
    bx(c, 0.5, 2.55, 0.08, 3.2, 0.88, 0.02, '#b9c0c4');     // 4 paños traslúcidos superiores
    for (const gx of [-0.3, 0.5, 1.3]) bx(c, gx, 2.55, 0.10, 0.04, 0.88, 0.02, '#6f2c22');
    doorZ(c, -2.2, 0, 0.03, 0.82, 2.25, '#9d3f32', '#b2aba0', true);
    colLocal(c, -3.25, -11.0, 3.25, 0, '#9d3f32');
  }

  // SL3 — Casa blanca gastada con zócalo de piedra irregular y porche metido (x = -136.5..-127.5)
  {
    const c = group(-132.0, -250.5, 0);
    texBox(c, 0, 0, -5.0, 9.0, 3.45, 10.0, weatheredTex);
    texBox(c, 0, 0, 0.03, 9.04, 0.72, 0.08, stoneTex);
    winZ(c, -2.5, 0.92, 0.04, 1.55, 1.25, { roller: 1.0, rollerCol: '#e4e2dc', grille: '#2d3136' });
    // Porche metido este (x = -131..-128.5): puerta blanca con 2 rajas laterales
    bx(c, 2.1, 0, -0.45, 2.6, 2.45, 0.9, '#eae7df');
    doorZ(c, 2.1, 0, -0.88, 1.15, 2.15, '#f2f1ed', '#686a6d', true);
    cylIn(c, 3.0, 3.45, -1.5, 0.5, 1.05, '#25272a');        // tanque negro en el techo
    colLocal(c, -4.5, -10.0, 4.5, 0, '#ddd7c9');
  }

  // SL4 — GRAN PREDIO DEL GALPÓN PARABÓLICO: tejido blanco en frente con ABERTURA CAMINABLE (x = -156.5..-136.5, SIN camionetas!)
  {
    // Cordón bajo de ladrillo + paños de reja de malla blanca (abierto en x = -151.2..-145.8 para pasar caminando!)
    texBox(g, -141.15, 0, -250.5, 9.3, 0.34, 0.20, brickTex);
    texBox(g, -153.85, 0, -250.5, 5.3, 0.34, 0.20, brickTex);
    texBox(g, -141.15, 0.34, -250.5, 9.3, 1.72, 0.05, wireMeshTex, 0xffffff, { transparent: true, alphaTest: 0.2 });
    texBox(g, -153.85, 0.34, -250.5, 5.3, 1.72, 0.05, wireMeshTex, 0xffffff, { transparent: true, alphaTest: 0.2 });
    for (const px of [-156.4, -153.8, -151.2, -145.8, -141.2, -136.6]) bx(g, px, 0, -250.5, 0.14, 2.12, 0.14, '#7d4a36');
    addCol(-145.8, -250.65, -136.5, -250.35, 2.1);
    addCol(-156.5, -250.65, -151.2, -250.35, 2.1);
    // Galpón parabólico principal de chapa y ladrillo en el patio (x = -155.5..-139.0, z = -296.0..-272.0)
    {
      const sw = 16.5, sd = 24.0, wallH = 4.6, archH = 2.8;
      const sx0 = -155.5, sx1 = sx0 + sw, scx = (sx0 + sx1) / 2;
      bx(g, scx, 0, -284.0, sw, wallH, sd, '#c5c0b6');
      texBox(g, scx - 4.0, 0, -271.97, 8.2, wallH, 0.08, weatheredTex);
      // Enormes puertas corredizas rojo óxido hacia San Luis
      bx(g, scx + 3.2, 0, -271.96, 7.6, wallH - 0.1, 0.08, '#953e30');
      bx(g, scx + 1.8, 0, -271.92, 1.8, wallH - 0.2, 0.06, '#22262a'); // hoja entreabierta al interior oscuro
      // Techo parabólico real extruido
      const shp = new THREE.Shape();
      shp.moveTo(-sw / 2 - 0.2, 0);
      for (let k = 0; k <= 12; k++) {
        const t = -1 + (2 * k) / 12;
        shp.lineTo(t * (sw / 2 + 0.2), archH * (1 - t * t));
      }
      shp.closePath();
      const archGeo = new THREE.ExtrudeGeometry(shp, { depth: sd + 0.4, bevelEnabled: false });
      const archMesh = new THREE.Mesh(archGeo, lam({ color: '#9aa3aa' }));
      archMesh.position.set(scx, wallH, -296.2);
      archMesh.castShadow = archMesh.receiveShadow = true;
      g.add(archMesh);
      addCol(sx0, -296.0, sx1, -272.0, wallH + archH);
    }
    // Paredes medianeras cerrando por completo el predio SL4 para no pasar hacia las casas vecinas
    texBox(g, -136.5, 0, -261.35, 0.26, 2.55, 21.7, weatheredTex); // cierre este (hacia SL3)
    addCol(-136.75, -272.5, -136.25, -250.5, 3.0);
    texBox(g, -156.5, 0, -261.35, 0.26, 2.55, 21.7, brickTex);     // cierre oeste (hacia SL5)
    addCol(-156.75, -272.5, -156.25, -250.5, 3.0);
    addBush(-155.8, -264.0, 0.9, 0);
    addBush(-155.8, -269.0, 0.9, 0);
    texBox(g, -137.75, 0, -272.0, 2.5, 2.55, 0.26, weatheredTex);  // sello hueco este junto al galpón
    addCol(-139.2, -272.3, -136.3, -271.7, 3.0);
    texBox(g, -156.0, 0, -272.0, 1.2, 2.55, 0.26, brickTex);        // sello hueco oeste junto al galpón
    addCol(-156.7, -272.3, -155.3, -271.7, 3.0);
    // Implemento agrícola decorativo oxidado naranja + arcos metálicos en el patio (cero vehículos!)
    bx(g, -142.8, 0.45, -261.0, 2.6, 0.24, 1.9, '#b85a2c');
    poleIn(g, [-144.0, 0, -260.0], [-144.0, 1.45, -260.0], 0.05, '#b85a2c');
    poleIn(g, [-141.6, 0, -260.0], [-141.6, 1.45, -260.0], 0.05, '#b85a2c');
  }

  // SL5 — Casita blanca baja con zócalo verde grisáceo, porche metido visible con mini reja y pérgola lateral (x = -166.0..-156.5)
  {
    const c = group(-161.25, -250.5, 0);
    bx(c, 0, 0, -5.5, 8.4, 3.15, 9.0, '#f0efea');           // cuerpo principal atrás (lz = -10..-1.0)
    bx(c, -2.6, 0, -0.5, 3.2, 3.15, 1.0, '#f0efea');         // ala oeste saliente
    bx(c, 3.9, 0, -0.5, 0.6, 3.15, 1.0, '#f0efea');          // pilar este
    bx(c, 0.6, 2.45, -0.5, 7.2, 0.70, 1.0, '#f0efea');       // alero superior del porche
    bx(c, -2.6, 0, 0.03, 3.22, 0.58, 0.06, '#a8b3ac');
    winZ(c, -2.5, 0.88, 0.04, 1.55, 1.25, { grille: '#262a2e' });
    bx(c, -2.5, 2.35, 0.18, 0.72, 0.46, 0.28, '#dcdad4');
    // Porche metido abierto: puerta blanca y ventana con reja visibles sobre fondo a lz = -0.96
    bx(c, 1.1, 0, -0.5, 4.4, 0.06, 1.0, '#d8d4ca');
    doorZ(c, 0.1, 0.06, -0.96, 0.85, 2.1, '#f2f1ed', '#686a6d', true);
    winZ(c, 1.7, 0.88, -0.96, 1.25, 1.15, { grille: '#262a2e' });
    bx(c, 1.1, 0, 0.02, 4.3, 0.36, 0.14, '#e6e4de');
    rejaV(c, 1.1, 0.36, 0.02, 4.2, 0.76, '#1d2023', 0.16, false);
    // Paso al este con media sombra marrón
    bx(c, 4.4, 2.15, -1.8, 1.3, 0.12, 3.6, '#5e422e');
    colLocal(c, -4.2, -10.0, 4.2, 0, '#f0efea');
  }

  // SL6 — Casa retirada tras reja BLANCA vertical alta con portón cochera blanco y 2 arbustos (x = -175.0..-166.0)
  {
    const c = group(-170.5, -255.0, 0);
    bx(c, 0, 0, -4.5, 8.6, 3.05, 9.0, '#eae2d2');
    texBox(c, 0, 0, 0.03, 8.64, 0.65, 0.08, brickTex);
    winZ(c, -2.2, 0.88, 0.04, 1.55, 1.25, { grille: '#2d3136' });
    doorZ(c, 0.4, 0, 0.02, 0.88, 2.15, '#7c482a', '#d8d2c6');
    bx(c, 2.6, 0, 0.03, 2.4, 2.25, 0.08, '#7a4526');        // portón madera interior
    colLocal(c, -4.3, -9.0, 4.3, 0, '#eae2d2');
  }
  rejaV(g, -170.5, 0, -250.5, 8.8, 1.95, '#f2f2ee', 0.17, true);
  bx(g, -174.9, 0, -250.5, 0.28, 2.05, 0.28, '#e8e5dc');
  addCol(-175.0, -250.65, -166.0, -250.35, 2.0);
  addBush(-172.6, -252.2, 0.85, 0);
  addBush(-170.0, -252.2, 0.85, 0);

  // SL7 / S1 — Esquina San Luis & Santa Fe: garaje madera en pilastras piedra blanca + galería abierta con reja madera + pared Santa Fe
  bx(g, -180.9, 0, -256.45, 11.8, 2.80, 8.1, '#e8e2d4');    // cuerpo principal remetido (z = -260.5..-252.4)
  bx(g, -177.0, 0, -251.45, 4.0, 2.80, 1.9, '#e8e2d4');     // volumen saliente del garaje este
  bx(g, -180.9, 2.80, -255.5, 11.8, 0.45, 10.0, '#e2dccd');  // techo continuo volado cubriendo toda la galería
  bx(g, -182.8, 0, -251.45, 7.6, 0.06, 1.9, '#c8c2b4');      // piso embaldosado de galería abierta
  // Pilastras y portón de madera con tableros (este x = -179.0..-175.0)
  texBox(g, -175.4, 0, -250.45, 0.72, 2.85, 0.18, whiteStoneTex);
  texBox(g, -178.9, 0, -250.45, 0.72, 2.85, 0.18, whiteStoneTex);
  bx(g, -177.15, 0, -250.48, 2.75, 2.38, 0.08, '#8d4822');
  for (const px of [-178.1, -177.15, -176.2]) bx(g, px, 0.12, -250.42, 0.03, 2.15, 0.02, '#5c2d14');
  // Galería esquinera cubierta abierta: murete piedra rústica partido + baranda madera vertical + columnas + puerta y ventanas visibles
  texBox(g, -184.85, 0, -250.5, 3.5, 0.62, 0.22, stoneTex);
  texBox(g, -180.6, 0, -250.5, 3.0, 0.62, 0.22, stoneTex);
  rejaV(g, -184.85, 0.62, -250.5, 3.4, 0.42, '#5f3a24', 0.16, false);
  rejaV(g, -180.6, 0.62, -250.5, 2.9, 0.42, '#5f3a24', 0.16, false);
  rejaV(g, -182.6, 0.12, -250.5, 0.85, 0.90, '#5f3a24', 0.15, false); // portoncito galería
  for (const px of [-186.5, -184.1, -181.6, -179.2]) bx(g, px, 0, -250.6, 0.24, 2.80, 0.24, '#e0dacb');
  winZ(g, -184.8, 0.92, -252.38, 1.55, 1.25, { frame: '#5f3a24', glass: '#313a42' });
  doorZ(g, -182.6, 0.06, -252.38, 0.88, 2.15, '#7a4526', '#d8d2c6');
  winZ(g, -180.5, 0.92, -252.38, 1.55, 1.25, { frame: '#5f3a24', glass: '#313a42' });
  addCol(-186.8, -260.5, -175.0, -250.5, 3.3);
  addBush(-185.6, -251.4, 0.64, 0);
  addBush(-179.8, -251.4, 0.68, 0);
  // Lado Santa Fe de la esquina (S1: z = -265.0..-250.5): pared lateral blanca prolija + tapial gastado
  bx(g, -186.8, 0, -255.5, 0.25, 3.25, 9.8, '#eceae4');
  texBox(g, -186.8, 0, -262.75, 0.26, 2.15, 4.7, weatheredTex);
  addCol(-187.0, -265.0, -186.6, -250.5, 2.2);

  // Arbolado verde, faroles y postes en San Luis
  for (const tx of [-112.5, -131.5, -141.5, -154.5, -162.5, -171.5, -182.0]) addStreetTree(tx, -248.4, 1.08);
  poles.add(-111.0, 0, -248.4, 0.10, 6.8, 0.10, 0, '#d04a32');
  poles.add(-182.5, 0, -248.4, 0.10, 6.8, 0.10, 0, '#d04a32');
  addUtilityPole(-143.5, -248.4, 7.6, '#6e5a47', 0, false);
  addUtilityPole(-164.5, -248.4, 7.6, '#6e5a47', 0, false);
  addTrashBin(-125.0, -248.4, true);
  addTrashBin(-142.5, -248.4, true);
  {
    const sg = group(-103.5, -248.4);
    poleIn(sg, [0, 0, 0], [0, 2.75, 0], 0.045, '#2b3038');
    signIn(sg, 'San Luis', 0, 2.58, 0, 1.15, 0.24, '#1b365d', '#ffffff', 0);
    signIn(sg, 'Córdoba', 0, 2.32, 0, 1.15, 0.24, '#1b365d', '#ffffff', Math.PI / 2);
  }
  {
    const sg = group(-189.0, -248.4);
    poleIn(sg, [0, 0, 0], [0, 2.75, 0], 0.045, '#2b3038');
    signIn(sg, 'San Luis', 0, 2.58, 0, 1.15, 0.24, '#1b365d', '#ffffff', 0);
    signIn(sg, 'Santa Fe', 0, 2.32, 0, 1.15, 0.24, '#1b365d', '#ffffff', Math.PI / 2);
  }

  // =========================================================================
  // 7) FRENTE SANTA FE (sur -> norte: z = -265.0 -> -313.5, x = -187.0, ry = -Math.PI / 2)
  //    +X local = sur (+Z = derecha), -X local = norte (-Z = izquierda), +Z local = calle (-X)
  // =========================================================================
  // S2 — Garaje blanco gastado con portón gris ranurado + columna alta y largo cerco vivo de hiedra (z = -275.5..-265.0)
  {
    const c = group(-186.8, -267.25, -Math.PI / 2);
    texBox(c, 0, 0, -4.5, 4.5, 3.15, 9.0, weatheredTex);
    bx(c, 0, 0, 0.04, 2.65, 2.28, 0.06, '#b8bdbd');
    for (let px = -1.1; px <= 1.1; px += 0.28) bx(c, px, 0.16, 0.08, 0.08, 1.95, 0.02, '#484d52');
    colLocal(c, -2.25, -9.0, 2.25, 0, '#d8d4ca');
  }
  bx(g, -186.8, 0, -269.6, 0.85, 3.65, 0.95, '#2b4f22');   // columna alta de hiedra
  bx(g, -186.8, 0, -272.7, 0.65, 1.98, 5.4, '#2f5625');    // cerco vivo denso oscuro
  addCol(-187.1, -275.4, -186.5, -269.5, 2.1);
  addTrashBin(-188.6, -271.5, true);

  // S3 — Casa moderna de ladrillo visto bajo alero blanco ancho + porche metido visible + garaje blanco amplio al norte (z = -287.5..-275.5)
  {
    const c = group(-186.5, -281.5, -Math.PI / 2);
    // Volumen trasero continuo + alero blanco ancho superior sobre toda la casa
    texBox(c, 0, 0, -6.15, 12.0, 2.95, 9.7, brickTex);
    bx(c, 0, 2.95, -5.2, 12.2, 0.34, 11.6, '#f4f4f0');
    // Ala sur (ventanales ladrillo + zócalo piedra irregular + persianas blancas + murete césped + AC)
    texBox(c, 3.25, 0, -0.65, 5.5, 2.95, 1.3, brickTex);
    for (const wx of [3.8, 1.4]) {
      winZ(c, wx, 0.85, 0.04, 1.55, 1.2, { roller: 0.48, rollerCol: '#eceae4' });
      texBox(c, wx, 0, 0.04, 1.55, 0.82, 0.06, stoneTex);
    }
    texBox(c, 2.6, 0, 0.65, 5.2, 0.34, 0.24, brickTex);
    bx(c, 0.8, 2.25, 0.16, 0.7, 0.48, 0.28, '#e8e7e2');
    // Porche metido blanco al centro (lx = -2.2..+0.5) con pilar delgado, puerta blanca y ventanita visibles
    bx(c, -0.85, 0, -0.65, 2.7, 0.06, 1.3, '#e6e4de');
    bx(c, -2.1, 0, -0.08, 0.16, 2.95, 0.16, '#f4f4f0');
    bx(c, -0.85, 0.06, -1.28, 2.7, 2.89, 0.06, '#f4f4f0');
    doorZ(c, -1.0, 0.06, -1.24, 0.88, 2.15, '#f2f1ed', '#c5c2b8');
    winZ(c, -0.1, 0.92, -1.24, 0.55, 0.95, { frame: '#c5c2b8' });
    // Ala norte (garaje ladrillo con amplio portón blanco de 2 paños visible al frente, lx = -6.0..-2.2)
    texBox(c, -4.1, 0, -0.65, 3.8, 2.95, 1.3, brickTex);
    bx(c, -4.1, 0, 0.04, 3.2, 2.35, 0.08, '#f4f4f0');
    bx(c, -4.1, 0.08, 0.09, 0.03, 2.22, 0.02, '#c5c3bc');
    colLocal(c, -6.0, -11.0, 6.0, 0, '#8f513b');
  }

  // S4 — Callejón abierto de tierra (z = -291.5..-287.5, cerrado al fondo e impermeable hacia lotes linderos)
  texBox(g, -174.75, 0, -291.42, 23.5, 1.85, 0.18, weatheredTex); // pared norte hacia Ferretería
  texBox(g, -174.75, 0, -287.55, 23.5, 1.95, 0.18, brickTex);     // pared sur hacia S3
  texBox(g, -163.0, 0, -289.5, 0.24, 2.15, 4.0, weatheredTex);     // portón/muro de cierre al fondo del callejón
  addCol(-186.6, -291.6, -162.8, -291.3, 2.1);
  addCol(-186.6, -287.7, -162.8, -287.4, 2.1);
  addCol(-163.2, -291.6, -162.8, -287.4, 2.2);

  // S5 — FERRETERÍA "LO DE ARRIBA" (2 pisos: planta baja roja con toldo verde "FERRETERÍA", planta alta blanca con cortina metálica, z = -299.0..-291.5)
  {
    const c = group(-186.5, -295.25, -Math.PI / 2);
    // Planta baja roja + marquesina volada roja + planta alta blanca hasta 6.30 m
    bx(c, 0, 0, -5.5, 7.5, 3.15, 11.0, '#b82e2e');
    bx(c, 0, 2.85, 0.45, 7.6, 0.38, 1.1, '#b82e2e');
    bx(c, 0, 3.23, -5.5, 7.5, 3.05, 11.0, '#f3f2ee');
    bx(c, 0, 6.18, 0.04, 7.6, 0.20, 0.12, '#dcdad4');
    // Planta alta: gran persiana metálica blanca enrollable centrada
    bx(c, 0, 3.65, 0.04, 2.6, 2.15, 0.06, '#e0dfda');
    for (let py = 3.72; py < 5.75; py += 0.14) bx(c, 0, py, 0.075, 2.55, 0.02, 0.02, '#b8b6af');
    // Toldo verde con faldón frontal vertical legible "FERRETERÍA" + vidriera + cartel "LO DE ARRIBA" + pizarra
    {
      const aw = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 1.12), lam({ color: '#1f5e3b' }));
      aw.position.set(0.5, 2.68, 0.58);
      aw.rotation.x = 0.26;
      c.add(aw);
    }
    texBox(c, 0.5, 2.18, 1.13, 5.6, 0.44, 0.05, ferreteriaAwningTex);
    winZ(c, 0.5, 0.12, 0.04, 3.6, 2.25, { frame: '#d8d6cf', glass: '#323d46' });
    texBox(c, -1.6, 0.25, 0.08, 0.85, 1.85, 0.04, loDeArribaSignTex);
    doorZ(c, -2.95, 0, 0.04, 0.9, 2.25, '#dcdad2', '#52565a', true);
    texBox(c, -2.25, 0.08, 0.72, 0.68, 1.05, 0.06, chalkboardTex);
    // Hormigonera roja low-poly + carretilla verde fuera de la ferretería (cero bicicletas!)
    cylIn(c, 2.65, 0.35, 0.72, 0.28, 0.55, '#c4362c', 0.45);
    bx(c, -3.15, 0.22, 0.75, 0.75, 0.28, 0.48, '#2f7a38');
    colLocal(c, -3.75, -11.0, 3.75, 0, '#b82e2e');
  }
  addTrashBin(-188.6, -298.8, true);

  // S6 — Chalet ancho de tejas naranjas: mitad sur piedra blanca + garaje metido + mitad norte galería y reja verde oscura (z = -313.5..-299.0)
  {
    const c = group(-186.5, -306.25, -Math.PI / 2);
    // Cuerpo principal remetido (-12.0..-1.4) + techado correcto con cumbrera paralela a Santa Fe (ry = 0)
    bx(c, 0, 0, -6.7, 14.5, 2.95, 10.6, '#f2eee6');
    gableIn(c, 0, 2.95, -5.8, 14.8, 1.65, 12.6, '#b85a35', 0);
    // Ala sur saliente (living piedra blanca y ventanales madera, lx = +1.9..+7.25)
    bx(c, 4.575, 0, -0.7, 5.35, 2.95, 1.4, '#f2eee6');
    for (const px of [6.8, 4.4, 2.2]) texBox(c, px, 0, 0.04, 0.55, 2.85, 0.22, whiteStoneTex);
    winZ(c, 5.6, 0.85, 0.03, 1.45, 1.25, { frame: '#5e371f', glass: '#36271c' });
    winZ(c, 3.3, 0.85, 0.03, 1.45, 1.25, { frame: '#5e371f', glass: '#36271c' });
    // Entrada y portón de madera remetidos visibles a lz = -1.36
    bx(c, -0.2, 0, -0.7, 3.8, 0.05, 1.4, '#cfc9bd');
    doorZ(c, 1.15, 0.05, -1.36, 0.88, 2.15, '#7a4526', '#d8d2c6');
    bx(c, -0.35, 0.05, -1.36, 2.35, 2.28, 0.08, '#8a4b24');
    for (const px of [-1.05, -0.35, 0.35]) bx(c, px, 0.14, -1.31, 0.03, 2.12, 0.02, '#5c2e14');
    // Mitad norte (-X = -313.5..-306.0): galería abierta con chimenea alta de ladrillo y reja VERDE OSCURO
    texBox(c, -1.8, 3.15, -3.5, 0.85, 2.4, 0.85, brickTex);
    bx(c, -4.4, 0, -0.7, 5.6, 0.05, 1.4, '#c8c2b4');
    doorZ(c, -3.5, 0.05, -1.36, 1.15, 2.1, '#5e371f', '#d8d2c6', true);
    winZ(c, -5.5, 0.85, -1.36, 1.45, 1.2, { frame: '#5e371f', glass: '#313a42' });
    bx(c, -4.4, 0, 0.12, 5.8, 0.32, 0.22, '#8b513b');
    rejaV(c, -4.4, 0.32, 0.12, 5.8, 1.62, '#264c34', 0.16, true);
    for (const px of [-7.2, -5.2, -3.2, -1.6]) texBox(c, px, 0, 0.12, 0.42, 2.15, 0.42, brickTex);
    colLocal(c, -7.25, -12.0, 7.25, 0, '#b85a35');
  }
  addBush(-187.4, -299.8, 1.15, 0);
  addBush(-187.2, -309.5, 0.85, 0);

  // Arbolado verde y postes de vereda Santa Fe (despejando Ferretería y ventana S3)
  for (const tz of [-256.5, -262.0, -273.5, -277.8, -291.8, -301.0, -310.0, -322.0]) addStreetTree(-188.6, tz, 1.08);
  poles.add(-188.6, 0, -276.8, 0.10, 6.8, 0.10, 0, '#d04a32');
  addUtilityPole(-188.6, -269.5, 7.6, '#6e5a47', Math.PI / 2, false);
  addUtilityPole(-188.6, -287.5, 7.6, '#6e5a47', Math.PI / 2, false);
  addUtilityPole(-188.6, -327.0, 7.6, '#8a867e', Math.PI / 2, false);

  // =========================================================================
  // 8) PULMÓN INTERIOR DE LA MANZANA (2 piletas, galpón anexo, medianeras y arboleda del satélite)
  // =========================================================================
  // Galpón anexo pequeño al norte del parabólico principal
  bx(g, -157.5, 0, -299.5, 11.0, 3.6, 9.0, '#b6bac0');
  addCol(-163.0, -304.0, -152.0, -295.0, 3.8);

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
  addPool(-163.0, -313.0, -156.5, -308.0);
  addPool(-153.5, -315.5, -149.0, -312.0);

  const medWall = (x0, z0, x1, z1, h = 2.05, col = '#ccc4b6') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.max(w, 0.22), h, Math.max(d, 0.22), col);
    addCol(Math.min(x0, x1) - 0.11, Math.min(z0, z1) - 0.11, Math.max(x0, x1) + 0.11, Math.max(z0, z1) + 0.11, h);
  };
  medWall(-144.0, -306.0, -118.0, -306.0, 2.05, '#cfc7b9');
  medWall(-138.0, -290.0, -116.0, -290.0, 2.05, '#b67d66');
  medWall(-136.0, -320.0, -136.0, -270.0, 2.05, '#c8c0b2');
  medWall(-163.0, -274.0, -156.0, -274.0, 2.05, '#cfc7b9');

  // Árbol frondoso protagonista en el jardín NE + palmera detrás de S2/S3 + arboleda de pulmón
  addTree(-126.0, -304.0, 2.5, false, ['#23471e', '#2c5424']);
  addPalm(-173.0, -276.0, 1.15);
  for (const [tx, tz, ts, tc] of [
    [-168.0, -314.0, 1.35, ['#396327', '#487532']],
    [-144.0, -317.0, 1.30, ['#2f5623', '#3e692c']],
    [-122.0, -315.0, 1.35, ['#386227', '#497633']],
    [-124.0, -296.0, 1.40, ['#315824', '#406b2e']],
    [-132.0, -276.0, 1.35, ['#376028', '#487533']],
    [-166.0, -266.0, 1.30, ['#3b662a', '#4b7834']],
  ]) addTree(tx, tz, ts, false, tc);
}
