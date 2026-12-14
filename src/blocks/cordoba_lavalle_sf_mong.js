// Manzana completa Córdoba / Bv. Lavalle / Santa Fe / Monguillot (centro-norte, junto a Plaza Rocha y frente al Museo)
// Modelada a mano a partir del mapa satelital, huellas Overture y las 37 fotos de Street View de los 4 frentes:
// · Esquina Santa Fe y Bv. Lavalle: gran galpón parabólico de ladrillo y chapa de zinc (portones corredizos dobles en Santa Fe y Bv. Lavalle,
//   portón marrón de madera, mural gastado "MIGRA", cartel nomenclador, cordón amarillo, postes con rollo de fibra y parral + pileta en el pasillo).
// · Bv. Lavalle (oeste a este): casa beige/topo con anexo y persiana a medio bajar · casa blanca de techo plano con garaje de ladrillo (portón blanco
//   y dos huellas) · casa de piedra laja y cerámicos damero con portón blanco oxidado · portón negro + casa beige de piedra clara y adoquines grises
//   con portón vidriado y galería enrejada · esquina Bv. Lavalle y Córdoba: casa moderna de hormigón visto con alero volado y baranda de vidrio esmerilado.
// · Córdoba (sur a norte): frente de cocheras de la casa de hormigón + utilitario blanco estacionado · muro curvo de ladrillo con yucas y cactus +
//   casa beige/gris tras reja baja y cerco de piedra · casa crema con zócalo de piedra, cenefa terracota, cochera y túnel abierto · casa crema retirada
//   de tejas rojas con caminito rojo y filodendro · casa gris tras reja negra alta · galpón de ladrillo a un agua · esquina Monguillot: obra abierta
//   de bloques de hormigón sin techo (ventana tapiada de ladrillo rojo, alcantarilla y montículo de escombros).
// · Monguillot (este a oeste): obra abierta · baldío alambrado con sauces dorados · casa blanca/crema de techo rojo-naranja con chimenea y callejón
//   con implemento rojo oxidado · gran lote verde alambrado esquina Santa Fe con acoplado chata de madera, máquina tolva amarilla/crema y perrito blanco y negro.
// · Santa Fe (norte a sur): lote alambrado · casita baja gastada de puerta celeste · casa blanca con cerco blanco, pilares, reja baja, banquito y ligustros ·
//   casa blanca retirada de chapa gris con postigos marrones, caminito de ladrillo y SUV gris/beige (EcoSport) · tapial premoldeado gris + portón blanco de chapa.
// · Pulmón interior de manzana: medianeras, patios, galpones traseros/quinchos, arboleda densa y pileta de natación azul en el centro-oeste.

export function buildCordobaLavalleSfMong(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, gableIn, poleIn, flat, lam, signIn, colLocal,
    addCol, addColOBB, addFloor, addTree, addBush,
    trunks, crowns, poles, trims, tallGrass, cacti,
    mapRects, plazaRects,
  } = ctx;

  // Excluir casas, patios, medianeras y dosel automático en toda la manzana (3, 2)
  plazaRects.push([-187.5, -430.0, -105.0, -350.0]);

  // RNG determinista propio (todos los jugadores en multijugador ven exactamente lo mismo)
  let seed = 0x4c617632;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = (a, b) => a + rng() * (b - a);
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

  const checkeredTex = makeTex(128, 128, (ctx2, w, h) => {
    const cols = ['#dfd4c2', '#6f5542', '#9d836b', '#ebe3d5'];
    const sz = 16;
    for (let py = 0; py < h; py += sz) {
      for (let px = 0; px < w; px += sz) {
        const idx = ((px / sz) + (py / sz)) % 2 === 0 ? 0 : (((px / sz) % 3 === 0) ? 2 : 1);
        ctx2.fillStyle = cols[idx];
        ctx2.fillRect(px, py, sz, sz);
        ctx2.strokeStyle = 'rgba(70,50,35,0.22)';
        ctx2.strokeRect(px, py, sz, sz);
      }
    }
  }, 4, 1);

  const stoneTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#736c62';
    ctx2.fillRect(0, 0, w, h);
    const st = ['#a79986', '#8d806f', '#b5aa97', '#7b7166', '#9a8670', '#c2b8a3'];
    let s2 = 913;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 6; row++) {
      let cx = -8;
      const y = row * 21;
      while (cx < w) {
        const bw = 18 + Math.floor(rr() * 20), bh = 16 + Math.floor(rr() * 4);
        ctx2.fillStyle = st[Math.floor(rr() * st.length)];
        ctx2.fillRect(cx + 2, y + 2, bw - 3, bh - 3);
        cx += bw;
      }
    }
  }, 2, 1.5);

  const rustyGateTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#dddcd6';
    ctx2.fillRect(0, 0, w, h);
    ctx2.fillStyle = '#5c402d';
    const spots = [[12, 75, 22, 34], [38, 86, 18, 28], [66, 72, 26, 36], [94, 82, 24, 32], [24, 34, 14, 18], [84, 38, 16, 22]];
    for (const [x, y, rw, rh] of spots) {
      ctx2.fillRect(x, y, rw, rh);
    }
    ctx2.fillStyle = '#8b5e3c';
    ctx2.fillRect(6, 108, w - 12, 14);
    ctx2.fillStyle = '#40484e';
    ctx2.fillRect(22, 14, 18, 20);
    ctx2.fillRect(88, 14, 18, 20);
    ctx2.strokeStyle = '#6f6c66';
    ctx2.lineWidth = 3;
    ctx2.beginPath(); ctx2.moveTo(w / 2, 0); ctx2.lineTo(w / 2, h); ctx2.stroke();
  });

  const precastTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#7e8380';
    ctx2.fillRect(0, 0, w, h);
    const bh = 16, bw = 32;
    for (let py = 0; py < h; py += bh) {
      const off = ((py / bh) % 2) * (bw / 2);
      for (let px = -bw; px < w + bw; px += bw) {
        ctx2.fillStyle = (px + py) % 64 === 0 ? '#8c908c' : '#7a7f7c';
        ctx2.fillRect(px + off + 1, py + 1, bw - 2, bh - 2);
      }
    }
  }, 2, 2);

  const rawConcTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#9b9e9a';
    ctx2.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx2.fillStyle = (x / 16) % 2 ? 'rgba(65,68,64,0.12)' : 'rgba(220,224,218,0.08)';
      ctx2.fillRect(x, 0, 15, h);
      ctx2.fillStyle = 'rgba(50,52,48,0.18)';
      ctx2.fillRect(x + 15, 0, 1, h);
    }
    ctx2.fillStyle = 'rgba(55,58,52,0.18)';
    ctx2.fillRect(0, 0, w, 10);
  }, 3, 1);

  const muralTex = makeTex(256, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#474f41';
    ctx2.fillRect(0, 0, w, h);
    ctx2.fillStyle = '#6c725e';
    ctx2.fillRect(8, 8, w - 16, h - 16);
    ctx2.fillStyle = 'rgba(130,115,92,0.42)';
    for (let x = 10; x < w; x += 26) ctx2.fillRect(x, 0, 10, h);
    ctx2.fillStyle = '#d4c686';
    ctx2.font = 'bold 40px sans-serif';
    ctx2.textAlign = 'center';
    ctx2.textBaseline = 'middle';
    ctx2.fillText('MIGRA', w * 0.62, h * 0.72);
    ctx2.fillStyle = '#b9bca7';
    ctx2.font = 'bold 20px sans-serif';
    ctx2.fillText('CASA', w * 0.34, h * 0.34);
  });

  const tileRoofTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#92402b';
    ctx2.fillRect(0, 0, w, h);
    const cols = ['#9b4731', '#873b27', '#b05a40', '#7e3724'];
    for (let py = 0; py < h; py += 16) {
      for (let px = 0; px < w; px += 12) {
        ctx2.fillStyle = cols[((px / 12) + (py / 16)) % cols.length];
        ctx2.fillRect(px + 1, py + 1, 10, 14);
      }
      ctx2.fillStyle = 'rgba(42,18,12,0.42)';
      ctx2.fillRect(0, py + 14, w, 2);
    }
  }, 5, 3);

  const brickTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#8b8378';
    ctx2.fillRect(0, 0, w, h);
    const cols = ['#8c523c', '#784330', '#9e6249', '#6b4534', '#854e38'];
    let s2 = 317;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 8, row++) {
      const off = (row % 2) * 10;
      for (let px = -20; px < w + 20; px += 20) {
        ctx2.fillStyle = cols[Math.floor(rr() * cols.length)];
        ctx2.fillRect(px + off + 1, py + 1, 18, 6);
      }
    }
    ctx2.fillStyle = 'rgba(38,34,26,0.22)';
    ctx2.fillRect(0, h - 18, w, 18);
  }, 4, 2.5);

  const blockWallTex = makeTex(128, 128, (ctx2, w, h) => {
    ctx2.fillStyle = '#62655e';
    ctx2.fillRect(0, 0, w, h);
    const cols = ['#80827c', '#72756e', '#8e918a', '#787b74'];
    let s2 = 541;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let py = 0, row = 0; py < h; py += 16, row++) {
      const off = (row % 2) * 16;
      for (let px = -32; px < w + 32; px += 32) {
        ctx2.fillStyle = cols[Math.floor(rr() * cols.length)];
        ctx2.fillRect(px + off + 1, py + 1, 30, 14);
      }
    }
    ctx2.fillStyle = 'rgba(64,84,42,0.28)';
    ctx2.fillRect(0, 0, w, 24);
    ctx2.fillRect(0, h - 28, w, 28);
  }, 3, 2);

  // =========================================================================
  // HELPERS DE CONSTRUCCIÓN
  // =========================================================================
  const rejaV = (p, x, y0, z, w, h, col, step = 0.14) => {
    const n = Math.max(2, Math.round(w / step));
    for (let k = 0; k <= n; k++) {
      bx(p, x - w / 2 + (w * k) / n, y0, z, 0.028, h, 0.028, col);
    }
    bx(p, x, y0 + 0.01, z, w + 0.02, 0.035, 0.035, col);
    bx(p, x, y0 + h - 0.04, z, w + 0.02, 0.035, 0.035, col);
  };

  // Ventana genérica mirando al +lz dentro del grupo local `p`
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
      // persiana enrollada (ratio 0..1 desde arriba)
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

  // Árbol invernal / seco (tronco + ramas finas instanciadas en `poles`, opcional brotes finos)
  const addBareTree = (x, z, s = 1.0, sparse = false, crownCols = null, ry = 0) => {
    const h = 3.8 * s;
    trunks.add(x, 0, z, 0.36 * s, 2.1 * s, 0.36 * s, ry, '#695747');
    const bPts = [
      [[-0.08, 1.8, 0], [-0.95, 3.6, 0.45]],
      [[0.08, 1.9, 0], [0.95, 3.7, -0.35]],
      [[0, 2.0, 0.06], [0.25, 3.9, 0.95]],
      [[0, 2.0, -0.06], [-0.35, 3.8, -0.9]],
    ];
    for (const [a, b] of bPts) {
      poleIn(g, [x + a[0] * s, a[1] * s, z + a[2] * s], [x + b[0] * s, b[1] * s, z + b[2] * s], 0.065 * s, '#6c5a49');
    }
    if (!sparse && crownCols) {
      for (let k = 0; k < 5; k++) {
        crowns.add(x + r(-0.9, 0.9) * s, h * r(0.75, 1.05), z + r(-0.9, 0.9) * s, 1.2 * s, 0.95 * s, 1.2 * s, r(0, 6), pk(crownCols));
      }
    }
  };

  // Poste de madera o cemento con cruceta y aisladores
  const addUtilityPole = (x, z, h = 7.4, col = '#6f5c4a', rPole = 0.11, crossAng = 0, coil = false) => {
    poles.add(x, 0, z, rPole * 1.4, h, rPole * 1.4, 0, col);
    addCol(x - 0.16, z - 0.16, x + 0.16, z + 0.16, h);
    if (crossAng !== null) {
      trims.add(x, h - 0.35, z, 1.45, 0.09, 0.09, crossAng, col);
      for (const s of [-0.55, 0, 0.55]) {
        const ix = x + Math.cos(crossAng) * s, iz = z - Math.sin(crossAng) * s;
        trims.add(ix, h - 0.25, iz, 0.07, 0.12, 0.07, 0, '#d8dde2');
      }
    }
    if (coil) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 14), lam({ color: '#1e2022' }));
      m.position.set(x, h - 1.35, z);
      m.rotation.y = crossAng || 0;
      g.add(m);
    }
  };

  // Cesto metálico de basura sobre vereda
  const addTrashBin = (x, z, openLid = false) => {
    const bg = group(x, z);
    poles.add(x, 0, z, 0.055, 0.95, 0.055, 0, '#222426');
    bx(bg, 0, 0.85, 0, 0.52, 0.36, 0.38, '#26292d');
    bx(bg, 0, 0.92, 0, 0.40, 0.22, 0.28, '#dcdad2');   // bolsita adentro
    if (openLid) boxIn(bg, 0, 1.36, -0.14, 0.52, 0.03, 0.38, '#2f3439', -1.05, 0);
  };

  // Cerco de alambre rural/urbano (postes instanciados + hilos + colisión)
  const addWireFence = (pts, h = 1.25, step = 2.8, wires = [0.35, 0.72, 1.08], withCol = true) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
      const len = Math.hypot(bx2 - ax, bz2 - az);
      if (len < 0.2) continue;
      const n = Math.max(1, Math.round(len / step));
      const ry = Math.atan2(-(bz2 - az), bx2 - ax);
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const px = ax + (bx2 - ax) * t, pz = az + (bz2 - az) * t;
        const thick = (k === 0 || k === n) ? 0.13 : 0.08;
        poles.add(px, 0, pz, thick, h, thick, 0, '#5a4938');
      }
      const mx = (ax + bx2) / 2, mz = (az + bz2) / 2;
      for (const wy of wires) trims.add(mx, wy, mz, len, 0.022, 0.022, ry, '#9ba1a8');
      if (withCol) addColOBB(mx, mz, len / 2, 0.12, ry, h);
    }
  };

  // =========================================================================
  // 1) SUELO GENERAL DE MANZANA, PASTO DE VEREDAS, ENTRADAS Y CORDON AMARILLO
  //    Y-layers estrictas:
  //    · Borde Monguillot (ripio, ROAD_Y=0.015): pasto 0.004, entradas 0.010
  //    · Interior manzana: pasto base 0.048, variantes lote 0.056, patios 0.068, pileta 0.076/0.088
  //    · Veredas pavimentadas (0.095 auto, cordón 0.112): pasto 0.205 (->0.100), entradas/caminos 0.213 (->0.108)
  // =========================================================================
  flat.rect(-187.0, -429.5, -105.5, -350.5, 0.048, '#668b3d');
  // Variantes de pasto por lotes interiores y del pulmón de manzana
  flat.rect(-187.0, -429.5, -165.0, -409.5, 0.056, '#6f9440');   // gran lote esquina Monguillot/Santa Fe
  flat.rect(-149.0, -429.5, -121.5, -408.5, 0.056, '#6c913e');   // baldío Monguillot
  flat.rect(-186.5, -390.5, -155.0, -372.0, 0.056, '#5c8237');   // jardín casa blanca Santa Fe + zona pileta
  flat.rect(-135.5, -392.0, -106.0, -352.0, 0.056, '#628a3a');   // jardines lado SE (C1/L5/L6)
  // Borde verde de Monguillot (sin vereda pavimentada) y entradas vehiculares / callejones
  flat.rect(-187.0, -433.0, -105.5, -429.5, 0.004, '#6b8e41');
  flat.rect(-187.0, -432.9, -106.0, -431.7, 0.008, '#c2bdb3');   // cordón/vereda de hormigón Monguillot
  flat.rect(-147.8, -431.7, -140.2, -429.5, 0.010, '#8e9655');   // entrada abierta al baldío M2b
  flat.rect(-147.5, -429.5, -140.5, -393.0, 0.058, '#7e9348');
  flat.rect(-145.4, -429.5, -142.2, -394.0, 0.062, '#9c9365');   // huella de tierra central M2b hasta el tapial blanco
  flat.rect(-151.8, -432.9, -149.4, -429.5, 0.011, '#c8c3b8');   // entrada garage hormigón izquierda M3
  flat.rect(-151.8, -429.5, -149.4, -415.0, 0.068, '#c8c3b8');
  flat.rect(-168.0, -432.9, -162.8, -429.5, 0.011, '#9c8b70');   // callejón abierto de tierra M3c
  flat.rect(-168.0, -429.5, -162.8, -404.0, 0.064, '#a29073');

  // Franjas de pasto de vereda en las 3 calles pavimentadas
  flat.rect(-190.4, -429.5, -187.0, -350.5, 0.205, '#6d9142');   // Santa Fe (oeste)
  flat.rect(-187.0, -350.5, -105.5, -348.6, 0.205, '#6a8e40');   // Bv. Lavalle (sur)
  flat.rect(-105.5, -429.5, -102.1, -350.5, 0.205, '#6c9041');   // Córdoba (este)

  // Entradas y caminos en vereda de Santa Fe (y = 0.213 -> 0.228)
  flat.rect(-190.5, -365.2, -186.8, -354.6, 0.213, '#bdb8ac');   // playón hormigón galpón L1 Santa Fe
  flat.rect(-190.5, -384.6, -187.0, -383.2, 0.213, '#a35542');   // caminito ladrillo rojo S4
  flat.rect(-187.0, -384.6, -181.8, -383.2, 0.185, '#a35542');   // continuación interior caminito ladrillo
  flat.rect(-190.5, -396.5, -186.6, -394.8, 0.213, '#c2bdb2');   // acceso peatonal S3

  // Entradas y caminos en vereda de Bv. Lavalle (y = 0.213 -> 0.108)
  flat.rect(-178.9, -352.4, -173.9, -348.6, 0.213, '#b8b3a7');   // acceso hormigón portón galpón L1 Lavalle
  flat.rect(-164.0, -354.5, -158.8, -348.6, 0.213, '#c8c3b8');   // patio/vereda rajada L2
  flat.rect(-155.2, -354.5, -153.8, -348.6, 0.213, '#c3beb2');   // camino peatonal L3
  flat.rect(-150.2, -354.5, -149.4, -348.6, 0.213, '#c6c1b6');   // huella izquierda garaje L3
  flat.rect(-148.2, -354.5, -147.4, -348.6, 0.213, '#c6c1b6');   // huella derecha garaje L3
  flat.rect(-145.6, -353.8, -135.6, -351.8, 0.068, '#b47c67');   // patio delantero embaldosado L4
  flat.rect(-145.2, -351.8, -141.6, -348.6, 0.213, '#b47c67');   // entrada coche embaldosada L4
  flat.rect(-139.6, -351.8, -138.2, -348.6, 0.213, '#b47c67');   // caminito entrada L4
  flat.rect(-135.4, -354.2, -126.8, -348.6, 0.213, '#9d9fa2');   // entrada ancha adoquines grises (portón negro + garaje L5)
  flat.rect(-125.0, -354.2, -122.0, -351.6, 0.068, '#a0a2a5');   // palier adoquines L5
  flat.rect(-124.2, -351.6, -122.9, -348.6, 0.213, '#a0a2a5');   // caminito adoquines L5
  // Caminito diagonal hormigón esquina moderna L6 (de esquina Bv. Lavalle/Córdoba al porche)
  flat.quad([-116.5, -348.6], [-114.6, -348.6], [-110.2, -356.2], [-112.0, -356.2], 0.213, '#c6c5bf');

  // Entradas y caminos en vereda de Córdoba (y = 0.213 -> 0.228)
  flat.rect(-108.5, -369.8, -102.0, -364.4, 0.213, '#cbc8c0');   // acceso cocheras casa hormigón C1
  flat.rect(-105.5, -379.5, -102.0, -371.6, 0.213, '#cfc2a8');   // vereda embaldosada crema C2
  flat.rect(-109.0, -390.0, -102.0, -380.6, 0.213, '#d4c9b2');   // explanada embaldosada + garaje C3
  flat.rect(-105.6, -401.6, -104.2, -392.2, 0.213, '#bdb9b0');   // vereda gris frente murete C4
  flat.rect(-104.2, -397.7, -102.0, -396.3, 0.213, '#b8b4ab');   // sendero acceso vereda C4
  flat.rect(-105.6, -406.5, -102.0, -405.4, 0.213, '#beb9ae');   // caminito peatonal al portón verde C5
  flat.rect(-111.5, -397.8, -105.6, -396.0, 0.068, '#b9654f');   // rampa acceso terracota C4
  flat.rect(-105.6, -408.2, -102.1, -407.1, 0.213, '#b9b5ac');   // sendero peatonal reja C5
  flat.rect(-111.4, -408.4, -109.8, -405.8, 0.072, '#dbd7cd');   // piso galería C5
  flat.rect(-106.4, -420.9, -102.1, -416.0, 0.213, '#c5c0b5');   // entrada portón galpón ladrillo C6

  // Cordón amarillo pintado en esquinas sobre Bv. Lavalle (Santa Fe / Lavalle y Lavalle / Córdoba)
  bx(g, -188.0, 0.112, -348.56, 5.2, 0.014, 0.14, '#d8b13a');
  bx(g, -190.56, 0.112, -351.2, 0.14, 0.014, 5.2, '#d8b13a');
  bx(g, -104.8, 0.112, -348.56, 5.4, 0.014, 0.14, '#d8b13a');
  bx(g, -102.06, 0.112, -351.2, 0.14, 0.014, 5.4, '#d8b13a');

  // =========================================================================
  // 2) L1 / S6 — GRAN GALPÓN PARABÓLICO (esquina Santa Fe y Bv. Lavalle)
  //    x ∈ [-186.8, -170.8] (16 m), z ∈ [-367.6, -352.4] (15.2 m)
  // =========================================================================
  {
    const gg = group(-178.8, -360.0);
    const W2 = 7.6, HL = 8.0, HB = 3.85, HP = 7.45; // W2 = mitad de Z (15.2/2), HL = mitad de X (16/2)
    const BRICK = '#9b634b';

    // Base de ladrillo visto (0..3.85 m) + pilastras
    bx(gg, 0, 0, 0, 2 * HL, HB, 2 * W2, BRICK);
    for (let px = -HL + 0.25; px <= HL - 0.25; px += 5.1) {
      bx(gg, px, 0, W2 + 0.05, 0.34, HB, 0.12, '#8b553f');
      bx(gg, px, 0, -W2 - 0.05, 0.34, HB, 0.12, '#8b553f');
    }
    for (let pz = -W2 + 0.25; pz <= W2 - 0.25; pz += 4.9) {
      bx(gg, -HL - 0.05, 0, pz, 0.12, HB, 0.34, '#8b553f');
    }

    // Parte superior lateral de chapa gris vertical (norte y sur, 3.85..5.05 m)
    bx(gg, 0, HB, W2 - 0.12, 2 * HL, 1.25, 0.16, '#9da2a5');
    bx(gg, 0, HB, -W2 + 0.12, 2 * HL, 1.25, 0.16, '#9da2a5');
    for (let lx = -HL + 0.35; lx < HL; lx += 0.55) {
      bx(gg, lx, HB, W2 + 0.02, 0.04, 1.22, 0.02, '#7d8285');
    }

    // Tímpanos parabólicos de chapa (oeste en Santa Fe y este hacia el patio)
    const archY = z => HB + (HP - HB) * Math.max(0, 1 - (z / W2) ** 2);
    const sh = new THREE.Shape();
    sh.moveTo(-W2, HB);
    for (let k = 0; k <= 18; k++) {
      const pz = -W2 + (2 * W2 * k) / 18;
      sh.lineTo(pz, archY(pz));
    }
    sh.lineTo(W2, HB);
    sh.closePath();
    const gableGeo = new THREE.ShapeGeometry(sh);
    gableGeo.rotateY(Math.PI / 2); // ahora el perfil está en plano ZY, mirando por X
    for (const sx of [-HL - 0.01, HL + 0.01]) {
      const m = new THREE.Mesh(gableGeo, lam({ color: '#9ea3a6', side: THREE.DoubleSide }));
      m.position.set(sx, 0, 0);
      m.castShadow = m.receiveShadow = true;
      gg.add(m);
    }

    // Bóveda parabólica del techo (10 paños de chapa oxidada marrón-rojizo como en satélite)
    const NSEG = 10;
    for (let k = 0; k < NSEG; k++) {
      const z0 = -W2 + (2 * W2 * k) / NSEG, z1 = -W2 + (2 * W2 * (k + 1)) / NSEG;
      const y0 = archY(z0), y1 = archY(z1);
      const zm = (z0 + z1) / 2, ym = (y0 + y1) / 2;
      const len = Math.hypot(z1 - z0, y1 - y0) + 0.08;
      const ang = Math.atan2(y1 - y0, z1 - z0);
      boxIn(gg, 0, ym + 0.04, zm, 2 * HL + 0.35, 0.1, len, k % 2 ? '#87513c' : '#7b4936', -ang, 0);
    }

    // Frente Santa Fe (x = -HL, sv_sf1): muro base ladrillo visto a la izquierda, enorme portón corredizo doble de chapa con riel + paño de chapa bajando sobre el portón marrón embutido con 4 vidrios
    bx(gg, -HL - 0.06, 0, 1.8, 0.12, 4.55, 5.8, '#a6abb0');      // portón corredizo chapa
    bx(gg, -HL - 0.13, 0, 1.8, 0.04, 4.55, 0.06, '#6e7378');     // unión central
    for (let pz = -0.9; pz < 4.5; pz += 0.24) bx(gg, -HL - 0.13, 0.05, pz, 0.02, 4.45, 0.03, '#767c82');
    // Muro lateral norte de ladrillo visto (z = -W2..-4.9, y = 0..3.65)
    texBox(gg, -HL - 0.04, 0, -5.85, 0.10, 3.65, 1.9, brickTex, 0xd4c2b6);
    // Paño vertical de chapa acanalada sobre el portón marrón (y = 2.70..5.05, z = -4.9..-1.1)
    bx(gg, -HL - 0.05, 2.70, -3.0, 0.10, 2.38, 3.85, '#9ea4a9');
    for (let pz = -4.85; pz <= -1.2; pz += 0.24) bx(gg, -HL - 0.11, 2.74, pz, 0.02, 2.32, 0.03, '#747a80');
    bx(gg, -HL - 0.14, 4.62, 0.2, 0.1, 0.1, 12.2, '#7d503a');    // riel metálico superior oxidado

    // Portón marrón embutido a la izquierda (norte en Santa Fe, z = -3.4) con marco hormigón, tablas verticales y 4 vidrios claros
    bx(gg, -HL - 0.03, 0.20, -4.92, 0.18, 2.48, 0.16, '#848078'); // jamba izq hormigón
    bx(gg, -HL - 0.03, 0.20, -1.88, 0.18, 2.48, 0.16, '#848078'); // jamba der hormigón
    bx(gg, -HL - 0.05, 2.55, -3.4, 0.20, 0.18, 3.22, '#7c7870');  // dintel hormigón
    bx(gg, -HL - 0.02, 0.20, -3.4, 0.06, 2.35, 2.92, '#693924');  // hoja izq oscura
    bx(gg, -HL - 0.03, 0.20, -2.68, 0.06, 2.35, 1.44, '#80482d'); // hoja der más clara
    for (let pz = -4.75; pz <= -2.05; pz += 0.16) bx(gg, -HL - 0.07, 0.22, pz, 0.02, 1.78, 0.02, '#4a2819');
    for (const vz of [-4.32, -3.70, -3.08, -2.46]) bx(gg, -HL - 0.07, 2.02, vz, 0.03, 0.36, 0.50, '#cfd8de');
    cylIn(gg, -HL - 0.24, 0.42, -5.05, 0.16, 0.36, '#e6e6e2');    // tacho blanco al costado del portón
    // Farol exterior sobre dintel
    bx(gg, -HL - 0.06, 5.15, -1.65, 0.04, 0.38, 0.44, '#8d533a');
    bx(gg, -HL - 0.38, 4.92, -1.65, 0.22, 0.08, 0.22, '#dcd8cf');

    // Frente Bv. Lavalle (z = W2): mural "MIGRA", enorme portón corredizo con puerta peatonal y puerta ciega
    texBox(gg, -4.6, 1.15, W2 + 0.03, 4.6, 2.05, 0.04, muralTex);
    bx(gg, 2.4, 0, W2 + 0.06, 4.6, 4.4, 0.12, '#a7acaf');
    bx(gg, 2.4, 0, W2 + 0.13, 0.06, 4.4, 0.04, '#6d7276');
    for (let px = 0.25; px < 4.55; px += 0.32) bx(gg, px, 0.05, W2 + 0.13, 0.03, 4.3, 0.02, '#84898e');
    bx(gg, 1.65, 0.02, W2 + 0.14, 0.88, 1.85, 0.05, '#969c9f');   // puerta peatonal dentro del portón
    colLocal(gg, -HL, -W2, HL, W2, '#8b5740');
  }
  // Vereda esquina Santa Fe y Bv. Lavalle: postes, rollo fibra, cartel nomenclador y árboles
  addUtilityPole(-184.9, -351.3, 7.6, '#5f4e3c', 0.11, 0, true);
  poles.add(-182.0, 0, -350.0, 0.13, 7.6, 0.13, 0, '#9e9b93');   // poste hormigón vereda Lavalle
  addBareTree(-179.4, -350.1, 1.15, true);                       // crespón seco frente al galpón
  addBareTree(-170.2, -350.0, 1.25, true);                       // árbol seco multifuste esquina SE del galpón
  // Cartel nomenclador Santa Fe / Bv. Lavalle
  {
    const sg = group(-189.2, -350.2);
    poleIn(sg, [0, 0, 0], [0, 2.8, 0], 0.045, '#2b3038');
    signIn(sg, 'Sta. Fe 1100-1000', 0, 2.65, 0, 1.35, 0.24, '#1b365d', '#ffffff', -Math.PI / 2);
    signIn(sg, 'Bv. Lavalle 300-400', 0, 2.38, 0, 1.35, 0.24, '#1b365d', '#ffffff', 0);
  }
  // Pasillo verde entre galpón y L2: parral de enredadera y pileta pelopincho azul redonda atrás
  for (const pz of [-360.0, -363.2, -366.4]) {
    poleIn(g, [-170.3, 0, pz], [-167.2, 2.25, pz], 0.045, '#594a3c');
    poleIn(g, [-167.2, 0, pz], [-167.2, 2.25, pz], 0.045, '#594a3c');
  }
  bx(g, -168.7, 2.25, -363.2, 3.1, 0.08, 6.6, '#48682f');
  cylIn(g, -168.4, 0.48, -371.5, 2.05, 0.96, '#235fc6');   // pileta pelopincho azul
  addCol(-170.5, -373.6, -166.3, -369.4, 1.0);

  // =========================================================================
  // 3) RESTO DEL FRENTE BV. LAVALLE (oeste -> este, x = -166.5 -> -107.2)
  // =========================================================================
  // L2 — Casa beige/topo de techo plano (x ∈ [-166.5, -158.0], z ∈ [-366.0, -354.5])
  {
    const c = group(-162.25, -354.5); // +Z = Lavalle, +X = este
    bx(c, 0, 0, -5.75, 8.5, 3.2, 11.5, '#b6a796');
    bx(c, -2.95, 0, -5.4, 2.6, 2.85, 8.2, '#c5b7a5');   // anexo oeste
    bx(c, 0, 2.95, -5.75, 8.7, 0.32, 11.7, '#5c534b');  // cenefa oscura
    doorZ(c, -3.1, 0, -1.3, 0.85, 2.1, '#ebe8e2', '#9d958c');   // puerta blanca lateral del anexo
    winZ(c, -2.5, 1.95, -1.3, 1.15, 0.48, { frame: '#554d46' });
    bx(c, 0.2, 0, 0.06, 5.2, 0.12, 1.1, '#8c867e');    // piso galería
    bx(c, 0.2, 2.65, 0.45, 5.3, 0.14, 1.1, '#4b453f'); // alero galería
    doorZ(c, 0.35, 0.12, -0.02, 0.95, 2.15, '#5b3922', '#4c453e');
    winZ(c, -1.15, 0.72, 0.01, 1.75, 1.45, { frame: '#6a4834', roller: 0.46, rollerCol: '#eceae4' }); // persiana a medio bajar
    winZ(c, 2.6, 0.82, 0.01, 1.3, 1.3, { frame: '#d8d5ce', roller: 0.95, rollerCol: '#eceae4' });
    bx(c, -1.15, 0.12, 0.35, 1.85, 0.45, 0.55, '#686058'); // cantero
    addBush(-163.4, -354.1, 0.45, 0.52);
    // Chimenea metálica en diagonal + tanque de agua en techo
    poleIn(c, [-2.2, 2.9, -2.5], [-2.55, 4.45, -2.1], 0.07, '#4b4e52');
    bx(c, -0.4, 3.25, -4.5, 1.1, 0.8, 1.1, '#6c6862');
    cylIn(c, -0.4, 4.6, -4.5, 0.52, 1.1, '#34383d');
    // Medianera de ladrillo lado este
    bx(c, 4.2, 0, -2.5, 0.26, 2.4, 6.2, '#9a644e');
    colLocal(c, -4.25, -11.5, 4.25, 0, '#b6a796');
  }
  poles.add(-167.2, 0, -352.0, 0.12, 7.2, 0.12, 0, '#96938c');
  addBareTree(-160.2, -350.0, 1.1, false, ['#3f6b2a', '#4b7a30']);

  // L3 — Casa blanca de techo plano + garaje de ladrillo (x ∈ [-158.0, -145.6])
  {
    const c = group(-151.8, -354.5);
    // Casa blanca oeste (lx -6.0..1.2 -> x -157.8..-150.6)
    bx(c, -2.4, 0, -5.2, 7.2, 3.2, 10.4, '#e5e3dd');
    bx(c, -2.4, 3.12, -5.2, 7.3, 0.22, 10.5, '#c6c3bb');
    bx(c, -2.4, 2.65, 0.48, 7.2, 0.12, 1.0, '#c6c3bb'); // alero delantero
    poleIn(c, [-5.85, 0, 0.9], [-5.85, 2.65, 0.9], 0.045, '#2b2e33');
    doorZ(c, -2.5, 0, 0.01, 0.95, 2.15, '#7e938d', '#d8d6cf'); // puerta verde-grisácea
    winZ(c, -4.4, 0.85, 0.01, 1.3, 1.2, { grille: '#26292d' });
    winZ(c, -0.9, 0.85, 0.01, 1.35, 1.2, { grille: '#26292d' });
    winZ(c, 0.45, 0.85, 0.01, 0.95, 1.2, { grille: '#26292d' });
    // Pilar blanco del medidor
    bx(c, 1.1, 0, 0.6, 0.5, 1.55, 0.42, '#ebe9e3');
    // Garaje de ladrillo visto con textura real + marco negro + portón vertical blanco acanalado (sv_g5, lx 1.2..4.6)
    texBox(c, 2.9, 0, -4.4, 3.4, 2.85, 8.8, brickTex, 0xd8c8be);
    bx(c, 2.9, 2.85, -4.4, 3.55, 0.14, 9.0, '#96989b');
    bx(c, 2.9, 0.20, 0.03, 2.70, 2.28, 0.06, '#23262a');                 // marco negro del portón
    bx(c, 2.9, 0.22, 0.06, 2.54, 2.20, 0.04, '#e6e8e9');                 // portón vertical blanco
    for (let px = 1.75; px < 4.1; px += 0.20) bx(c, px, 0.24, 0.09, 0.025, 2.16, 0.02, '#b9bdc2');
    bx(c, 2.25, 1.72, 0.09, 0.26, 0.34, 0.02, '#2d3740');                // ventanita puerta izq
    // Cerco blanco vertical acanalado a la derecha del garaje
    bx(c, 5.4, 0, -0.4, 1.6, 2.0, 0.10, '#dfe2e5');
    for (let px = 4.72; px <= 6.08; px += 0.18) bx(c, px, 0.04, -0.34, 0.025, 1.94, 0.02, '#b8bec4');
    colLocal(c, -6.0, -10.4, 4.6, 0, '#e5e3dd');
  }
  addBareTree(-153.2, -350.0, 1.15, false, ['#3f6b2a', '#4b7a30']);
  addUtilityPole(-146.4, -351.0, 7.6, '#695645', 0.1, 0);

  // L4 — Casa de piedra laja y cerámicos damero con galería central REMETIDA real (sv_g4, x ∈ [-145.6, -135.6])
  {
    const c = group(-140.6, -353.8);
    // Cuerpo dividido para dejar la galería central realmente hundida (lx -0.05..+2.45, lz -1.55..0)
    bx(c, -2.55, 0, -5.2, 4.9, 3.55, 10.4, '#b8a995');                   // ala izquierda (portón oxidado)
    bx(c, 3.72, 0, -5.2, 2.55, 3.55, 10.4, '#b8a995');                   // ala derecha (ventana derecha)
    bx(c, 1.20, 0, -5.98, 2.65, 3.55, 8.85, '#b8a995');                  // fondo detrás de la galería
    bx(c, 1.20, 2.75, -0.78, 2.65, 0.80, 1.56, '#b8a995');               // dintel superior galería
    bx(c, 1.20, 0, -0.78, 2.65, 0.24, 1.56, '#c8bba8');                  // piso galería
    // Cenefa superior damero continua + damero sobre portón, arriba y abajo de ventana central y bajo ventana derecha
    texBox(c, 0, 2.75, 0.04, 10.05, 0.78, 0.08, checkeredTex);
    texBox(c, -2.5, 2.38, 0.03, 3.25, 0.37, 0.06, checkeredTex);         // damero sobre portón oxidado
    texBox(c, 0.65, 0.22, -1.52, 1.35, 0.66, 0.05, checkeredTex);        // delantal damero ventana galería
    texBox(c, 0.65, 2.18, -1.52, 1.35, 0.56, 0.05, checkeredTex);        // paño damero arriba ventana galería
    texBox(c, 3.75, 0.22, 0.03, 1.45, 0.66, 0.06, checkeredTex);         // delantal damero ventana derecha
    // Pilares y laterales de piedra laja
    for (const [px, pw] of [[-4.55, 0.9], [-0.45, 0.9], [2.75, 0.65], [4.65, 0.7]]) {
      texBox(c, px, 0, 0.05, pw, 2.75, 0.12, stoneTex);
    }
    // Portón blanco oxidado a la izquierda con 2 ventanitas cuadradas arriba
    texBox(c, -2.5, 0.20, 0.03, 3.2, 2.18, 0.06, rustyGateTex);
    for (const vx of [-2.95, -2.05]) bx(c, vx, 1.62, 0.075, 0.34, 0.34, 0.02, '#4a545e');
    // Interior de la galería remetida: ventana blanca con reja + puerta blanca con vidriecito
    winZ(c, 0.65, 0.88, -1.52, 1.25, 1.30, { grille: '#eceae4', rollerCol: '#dcd9d0' });
    doorZ(c, 1.95, 0.24, -1.52, 0.92, 2.12, '#f0efea', '#d4d0c8', true);
    // Ventana derecha con reja blanca
    winZ(c, 3.75, 0.88, 0.03, 1.35, 1.30, { grille: '#eceae4', rollerCol: '#e4e2da' });
    cylIn(c, 1.5, 4.1, -6.0, 0.45, 0.9, '#9da2a6');
    colLocal(c, -5.0, -10.4, 5.0, 0, '#b8a995');
  }
  addBareTree(-143.2, -350.0, 1.15, false, ['#3f6b2a', '#4b7a30']);
  addBareTree(-136.6, -350.0, 1.15, false, ['#3f6b2a', '#4b7a30']);
  addBush(-139.2, -353.3, 0.55, 0.05);

  // L5 — Portón negro doble + Casa beige con piedra gris y adoquines (x ∈ [-135.6, -121.8])
  {
    // Portón negro + tapiales + casilla atrás (x -135.4..-130.8)
    bx(g, -135.2, 0, -354.2, 0.45, 2.15, 0.35, '#c5b8a4');
    bx(g, -133.1, 0, -354.2, 3.9, 2.1, 0.08, '#23262b');
    for (let px = -134.9; px < -131.2; px += 0.28) bx(g, px, 0.04, -354.14, 0.025, 2.02, 0.02, '#3d424a');
    bx(g, -132.4, 0, -360.5, 3.2, 2.6, 4.4, '#e2e4e6'); // cobertizo blanco atrás
    addCol(-135.4, -354.4, -130.8, -354.0, 2.2);

    // Casa beige L5 (x ∈ [-130.8, -121.8], z ∈ [-365.5, -354.2])
    const c = group(-126.3, -354.2);
    bx(c, 0, 0, -5.65, 9.0, 3.35, 11.3, '#cbbca7');
    bx(c, 0, 2.95, -5.65, 9.15, 0.42, 11.45, '#a89884');
    texBox(c, -1.65, 0, 0.02, 5.7, 0.62, 0.06, stoneTex, 0xd8dcd8);
    // Portón garage beige vidriado 3 hojas (lx -4.0..-1.1)
    bx(c, -2.55, 0, 0.04, 2.75, 2.35, 0.06, '#a5937e');
    for (const s of [-0.88, 0, 0.88]) {
      bx(c, -2.55 + s, 1.15, 0.08, 0.72, 1.05, 0.02, '#3c454e');
    }
    // Ventana central con reja blanca
    winZ(c, 0.15, 0.78, 0.04, 1.7, 1.35, { roller: 0.95, rollerCol: '#eceae4', grille: '#e8e7e2' });
    // Galería derecha techada con chapa oscura + reja negra alta cerrando el frente
    bx(c, 2.95, 0, -1.0, 2.9, 2.6, 2.0, '#bfb19d');
    boxIn(c, 2.95, 2.72, -0.1, 3.1, 0.12, 2.2, '#43464b', 0.22, 0);
    rejaV(c, 2.95, 0, 0.75, 2.85, 2.35, '#1d2024', 0.13);
    bx(c, 4.42, 0, 0.0, 0.35, 2.85, 1.7, '#d9cbb7');
    doorZ(c, 2.4, 0, -1.98, 0.88, 2.1, '#705136', '#e6e2da');
    winZ(c, 3.3, 0.78, -1.98, 1.15, 1.2, { roller: 0.95, rollerCol: '#eceae4' });
    addBush(c.position.x + 3.9, c.position.z + 0.2, 0.45, 0.05);
    colLocal(c, -4.5, -11.3, 4.5, 0.85, '#cbbca7');
  }
  addUtilityPole(-127.6, -352.0, 7.6, '#6e5a47', 0.1, 0);
  addBareTree(-129.6, -350.0, 1.05, false, ['#3f6b2a', '#4b7a30']);
  addBareTree(-121.6, -350.0, 1.2, false, ['#3f6b2a', '#4b7a30']);
  addTrashBin(-120.5, -350.0, true);   // cesto metálico con tapa abierta

  // =========================================================================
  // 4) L6 / C1 — CASA MODERNA DE HORMIGÓN VISTO (esquina Bv. Lavalle & Córdoba)
  //    x ∈ [-121.5, -107.2], z ∈ [-369.5, -355.2]
  // =========================================================================
  {
    const c = group(-114.2, -361.5);
    const CONC = '#989a97';
    // Ala principal sobre Bv. Lavalle (x -121.4..-111.0, z -364.5..-356.5)
    texBox(c, -2.0, 0, 1.0, 10.4, 3.55, 8.0, rawConcTex, 0xf2f3ef);
    bx(c, -2.0, 3.55, 1.0, 10.55, 0.18, 8.15, '#8b8d8a');
    // Gran ventana horizontal larga con marco blanco + agapanthus al pie
    bx(c, -2.3, 1.28, 5.04, 6.4, 0.74, 0.08, '#eff1ee');
    bx(c, -2.3, 1.36, 5.08, 6.1, 0.58, 0.04, '#2d3b46');
    for (let lx = -5.1; lx <= 0.6; lx += 1.45) bx(c, lx, 1.36, 5.10, 0.06, 0.58, 0.03, '#eff1ee');
    for (let lx = -120.6; lx <= -113.8; lx += 0.95) {
      crowns.add(lx, 0.28, -356.0, 0.85, 0.46, 0.7, r(0, 6), '#2f5927');
    }

    // Torre alta del tanque de agua de hormigón visto
    texBox(c, 2.2, 3.55, 0.2, 2.2, 2.55, 2.2, rawConcTex, 0xf0f1ed);

    // Ala sobre Córdoba + pared trasera del porche + porche volado en la esquina (x -116.5..-107.2, z -369.5..-355.2)
    texBox(c, 2.8, 0, -2.8, 5.6, 3.55, 8.8, rawConcTex, 0xf2f3ef);
    texBox(c, 2.8, 0, 2.6, 5.6, 3.55, 2.0, rawConcTex, 0xf2f3ef);
    // Losa volada del porche esquina (y = 3.15..3.78) sobre 3 columnas finas
    texBox(c, 4.1, 3.15, 3.85, 5.8, 0.62, 4.9, rawConcTex, 0xf5f6f2);
    for (const [cx, cz] of [[1.6, 6.0], [6.65, 6.0], [6.65, 1.65]]) {
      bx(c, cx, 0, cz, 0.24, 3.15, 0.24, CONC);
    }
    // Plataforma porche + puerta oscura + paño vidrio vertical + baranda de vidrio esmerilado
    bx(c, 4.2, 0, 3.6, 5.0, 0.22, 4.4, '#b8bab6');
    doorZ(c, 2.95, 0.22, 3.6, 1.15, 2.55, '#4c3424', '#332419');
    bx(c, 3.85, 0.22, 3.62, 0.6, 2.55, 0.06, '#e8eef2');
    const frost = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.88, 0.06),
      new THREE.MeshLambertMaterial({ color: '#cfe0e6', transparent: true, opacity: 0.78 })
    );
    frost.position.set(5.35, 0.72, 5.65);
    c.add(frost);

    // Frente sobre Córdoba del ala norte (sv_m1): losa volada de hormigón visto, ventana baja rasante, paño vertical esmerilado y portón triple gris-azulado
    texBox(c, 3.0, 2.76, -3.1, 6.2, 0.72, 10.6, rawConcTex, 0xe2e3df);   // losa/cenefa volada superior
    // Ventana horizontal baja rasante con marco blanco y vidrio celeste-verdoso
    bx(c, 5.64, 0.24, 0.35, 0.08, 0.68, 3.4, '#eef0ec');
    bx(c, 5.68, 0.30, 0.35, 0.04, 0.56, 3.24, '#7a959c');
    for (const wz of [-0.55, 0.35, 1.25]) bx(c, 5.71, 0.30, wz, 0.02, 0.56, 0.04, '#eef0ec');
    // Paño vertical alto de vidrio esmerilado / cortina blanca de piso a losa
    bx(c, 5.65, 0.24, -1.75, 0.10, 2.52, 0.92, '#eef0ec');
    bx(c, 5.71, 0.30, -1.75, 0.03, 2.40, 0.78, '#d5e0e4');
    // Portón triple gris-azulado de listones horizontales (paño fijo izq + columna hormigón + doble portón corredizo)
    bx(c, 5.64, 0.20, -3.25, 0.10, 2.56, 1.95, '#6c747e');
    bx(c, 5.66, 0.20, -4.35, 0.18, 2.56, 0.22, CONC);                    // columna divisoria de hormigón
    bx(c, 5.64, 0.20, -6.55, 0.10, 2.56, 4.15, '#6c747e');               // doble portón corredizo
    bx(c, 5.71, 0.22, -6.55, 0.02, 2.52, 0.035, '#464d55');              // unión vertical central
    bx(c, 5.72, 1.10, -4.60, 0.03, 0.42, 0.04, '#363b42');               // manija vertical
    for (let py = 0.42; py < 2.70; py += 0.24) {
      bx(c, 5.71, py, -3.25, 0.02, 0.025, 1.90, '#4a515a');
      bx(c, 5.71, py, -6.55, 0.02, 0.025, 4.10, '#4a515a');
    }
    bx(c, 5.65, 0, -8.85, 0.32, 2.76, 0.55, CONC);
    // Arriba del techo: aire acondicionado blanco, bloque de hormigón y palmera/follaje asomando
    bx(c, 4.2, 3.48, 0.45, 0.42, 0.62, 0.82, '#eceee9');
    cylIn(c, 4.42, 3.79, 0.55, 0.22, 0.04, '#3a4046', Math.PI / 2);
    texBox(c, 3.8, 3.48, -0.85, 1.1, 0.95, 1.1, rawConcTex, 0xdfe0dc);
    for (const cz of [-1.2, -4.0]) cylIn(c, 1.6, 4.1, cz, 0.2, 1.1, '#a9acaf');
    for (let k = 0; k < 5; k++) crowns.add(-110.2 + (k % 2) * 0.9, 4.55 + (k % 3) * 0.45, -363.2 - k * 0.55, 1.15, 0.85, 1.15, k * 1.1, k % 2 ? '#3e6e2b' : '#4f7f34');

    // En la vereda de pasto a la izquierda: 2 pallets de ladrillos huecos con tarimas claras + bolsón blanco de obra con yuyos
    for (const [px, pz] of [[-107.6, -361.4], [-107.6, -362.55]]) {
      bx(g, px, 0.21, pz, 0.92, 0.78, 0.96, '#b85234');
      bx(g, px, 0.99, pz, 0.96, 0.08, 1.00, '#d8ccb6');
    }
    cylIn(g, -106.4, 0.48, -362.4, 0.44, 0.54, '#eceee8');
    crowns.add(-106.4, 0.82, -362.4, 0.45, 0.24, 0.45, 0.4, '#4e7c30');

    colLocal(c, -7.2, -3.0, 3.2, 5.0, '#a3a5a1');
    colLocal(c, 0.0, -7.2, 5.6, 3.6, '#a3a5a1');
    colLocal(c, 4.0, 5.5, 6.7, 5.8, null);
  }
  // Arbolitos con tutores, postes, poste naranja/blanco y cartel Bv. Lavalle / Córdoba
  addUtilityPole(-108.2, -352.0, 7.6, '#766452', 0.1, Math.PI / 2);
  poles.add(-110.5, 0, -350.8, 0.12, 7.5, 0.12, 0, '#9a968e');
  poles.add(-104.0, 0, -361.0, 0.08, 6.2, 0.08, 0, '#d86c2c');
  addBareTree(-106.5, -353.5, 1.2, false, ['#3f6b2a', '#4b7a30']);
  for (const [ax, az] of [[-113.2, -351.8], [-119.5, -352.2]]) {
    trunks.add(ax, 0, az, 0.08, 2.0, 0.08, 0, '#5a4938');
    crowns.add(ax, 2.1, az, 0.85, 0.7, 0.85, 0, '#6a963e');
    poleIn(g, [ax - 0.35, 0, az], [ax, 1.9, az], 0.03, '#7e6950');
    poleIn(g, [ax + 0.35, 0, az], [ax, 1.9, az], 0.03, '#7e6950');
  }
  {
    const sg = group(-104.2, -351.8);
    poleIn(sg, [0, 0, 0], [0, 2.75, 0], 0.045, '#2b3038');
    signIn(sg, 'Bv. Lavalle 300', 0, 2.58, 0, 1.3, 0.24, '#1b365d', '#ffffff', 0);
    signIn(sg, 'Córdoba', 0, 2.32, 0, 1.0, 0.22, '#1b365d', '#ffffff', Math.PI / 2);
  }

  // =========================================================================
  // 5) FRENTE CÓRDOBA (sur -> norte, z = -370.0 -> -429.1, mirando al +X)
  // =========================================================================
  // C2 — Muro curvo de ladrillo + yucas/cactus + Casa hormigón/beige con galería, cerco de piedra con pilares y portón chapa blanca (sv_m2 & sv_m3, z ∈ [-380.2, -370.0])
  {
    const c = group(-105.5, -375.0, Math.PI / 2); // +Z local = +X mundo (Córdoba), +X local = -Z mundo (norte)
    // Muro escalonado/curvo sur de ladrillo visto + pilita de lajas al pie
    texBox(c, -4.6, 0, -1.1, 1.2, 1.85, 1.6, brickTex, 0xd8c8be);
    texBox(c, -3.9, 0, -0.55, 0.85, 1.55, 1.1, brickTex, 0xd8c8be);
    bx(c, -3.5, 0.20, 0.12, 0.55, 0.36, 0.45, '#a89f90');
    // Cuerpo principal izquierdo más alto + ala derecha más baja con galería/porche
    bx(c, -1.5, 0, -7.0, 4.8, 3.35, 7.6, '#c9c2b7');
    bx(c, 1.8, 0, -7.8, 2.6, 2.95, 6.0, '#d2cbc0');
    // Galería derecha con losa volada horizontal y 2 columnas cuadradas
    bx(c, 1.85, 2.65, -3.75, 3.1, 0.28, 2.4, '#c4bdb2');
    bx(c, 3.22, 0, -2.68, 0.26, 2.65, 0.26, '#c4bdb2');
    bx(c, 0.55, 0, -2.68, 0.26, 2.65, 0.26, '#c4bdb2');
    bx(c, 1.85, 0, -3.75, 2.9, 0.26, 2.3, '#c8c3b8');                    // piso galería
    winZ(c, -1.75, 1.05, -3.18, 1.55, 1.25, { grille: '#1e2124', curtain: '#9e252e' });
    winZ(c, 1.65, 1.05, -4.78, 1.45, 1.15, { grille: '#1e2124', curtain: '#4a433e' });
    doorZ(c, 2.75, 0.26, -3.95, 0.88, 2.08, '#ecebe6', '#b8b2a7');       // puerta blanca en la galería
    bx(c, 1.35, 0.26, -3.85, 0.95, 0.46, 0.42, '#7d563c');               // banquito de madera en el porche
    // Entrada vehicular norte con 2 huellas de cemento + gran portón alto de chapa corrugada blanca al fondo
    flat.rect(-111.5, -379.8, -106.0, -378.9, 0.19, '#c2bdb3');
    flat.rect(-111.5, -378.1, -106.0, -377.2, 0.19, '#c2bdb3');
    bx(c, 4.15, 0, -4.5, 2.95, 2.15, 0.12, '#dfe2e5');
    for (let px = 2.78; px <= 5.52; px += 0.22) bx(c, px, 0.04, -4.42, 0.04, 2.08, 0.03, '#b8bec4');
    bx(c, 2.72, 0, -4.45, 0.12, 2.22, 0.14, '#34383d');
    bx(c, 5.58, 0, -4.45, 0.12, 2.22, 0.14, '#34383d');
    // Cerco frontal de piedra rústica con 5 pilares + reja negra baja + portoncito peatonal
    texBox(c, -2.4, 0, -0.55, 2.3, 0.65, 0.26, stoneTex);
    texBox(c, 1.05, 0, -0.55, 3.1, 0.65, 0.26, stoneTex);
    rejaV(c, -2.4, 0.65, -0.55, 2.2, 0.48, '#1e2124', 0.14);
    rejaV(c, 1.05, 0.65, -0.55, 3.0, 0.48, '#1e2124', 0.14);
    rejaV(c, -0.82, 0.22, -0.55, 0.86, 0.90, '#1e2124', 0.14);           // portoncito peatonal
    for (const px of [-3.55, -1.28, -0.38, 1.15, 2.65]) texBox(c, px, 0, -0.55, 0.34, 0.90, 0.32, stoneTex);
    // Pilar alto de piedra con medidor y caño de bajada eléctrica en límite norte (entre C2 y C3)
    texBox(c, 5.15, 0, -0.55, 0.56, 1.95, 0.50, stoneTex);
    bx(c, 5.15, 1.15, -0.28, 0.26, 0.32, 0.04, '#5a3a28');
    poleIn(c, [5.15, 1.95, -0.55], [5.15, 4.45, -0.55], 0.038, '#6e7276');
    colLocal(c, -5.0, -10.8, 3.5, -0.4, '#c9c2b7');
  }
  // Yucas/drácenas altas de varios troncos junto al muro curvo + cactus tuna grande (sv_m2)
  for (const [yx, yz, h, rot] of [[-106.8, -370.1, 2.4, 0.12], [-107.3, -370.5, 2.9, -0.15], [-106.5, -370.8, 2.1, 0.08]]) {
    trunks.add(yx, 0.2, yz, 0.14, h, 0.14, rot, '#5c4b3c');
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; crowns.add(yx + Math.cos(a) * 0.42, h + 0.35 + (k % 2) * 0.18, yz + Math.sin(a) * 0.42, 0.55, 0.16, 0.18, -a, '#3a682a'); }
  }
  cacti.add(-106.2, 0.2, -371.4, 0.85, 2.2, 0.85, 0, '#446a37');
  addBush(-107.6, -370.4, 0.75, 0.2);

  // C3 — Casa crema con zócalo de piedra, cenefa terracota en 2 alturas, porche remetido, portón 4 hojas y garaje abierto adelantado (sv_m4, z ∈ [-389.6, -380.6])
  {
    const c = group(-108.8, -385.1, Math.PI / 2); // frente en x = -108.8
    const CRM = '#e6dcc6', TER = '#963c24';
    // Cuerpo principal izquierdo + porche central REMETIDO real (lx -1.65..+0.25, lz -1.55..0) + bloque central
    bx(c, -3.05, 0, -5.8, 2.9, 3.28, 11.6, CRM);                         // ala izq (ventana)
    bx(c, -0.70, 0, -6.58, 1.9, 3.28, 10.05, CRM);                       // fondo detrás del porche remetido
    bx(c, -0.70, 2.58, -0.78, 1.9, 0.70, 1.56, CRM);                     // techo del porche remetido
    bx(c, -0.70, 0, -0.78, 1.9, 0.24, 1.56, '#cfc4ae');                  // piso del porche
    bx(c, 1.45, 0, -5.8, 2.4, 3.35, 11.6, CRM);                          // cuerpo central (portón aluminio)
    // Zócalo continuo de piedra laja
    texBox(c, -3.05, 0, 0.03, 2.92, 0.74, 0.06, stoneTex, 0xe8e0d0);
    texBox(c, -0.15, 0, -0.12, 0.95, 0.74, 0.24, stoneTex, 0xe8e0d0);    // murete bajo de piedra a la der. del porche
    // Cenefa terracota escalonada: fina sobre casa/porche, gruesa y alta sobre el portón de aluminio
    bx(c, -1.65, 3.06, 0.05, 5.72, 0.26, 0.12, TER);
    bx(c, 1.45, 2.64, 0.07, 2.52, 0.74, 0.14, TER);
    // Ventana izquierda con marco grueso terracota y persiana blanca cerrada
    bx(c, -3.15, 0.92, 0.03, 1.48, 1.32, 0.08, TER);
    bx(c, -3.15, 1.00, 0.07, 1.24, 1.14, 0.04, '#f1efe8');
    for (let ly = 1.06; ly < 2.10; ly += 0.09) bx(c, -3.15, ly, 0.095, 1.20, 0.02, 0.02, '#d8d4c8');
    // Interior del porche remetido: puerta blanca con paneles + ventanita derecha con cortina blanca
    doorZ(c, -1.12, 0.24, -1.52, 0.90, 2.12, '#f2f1ec', '#d8d4cb', false);
    winZ(c, -0.18, 1.05, -1.52, 0.72, 1.08, { frame: '#f0efe9', curtain: '#eceae4' });
    // Portón central de aluminio plateado de 4 hojas con vidrios verticales
    bx(c, 1.45, 0.22, 0.03, 2.28, 2.28, 0.06, '#cfd3d7');
    for (let k = -0.78; k <= 0.80; k += 0.52) {
      bx(c, 1.45 + k, 0.78, 0.07, 0.36, 1.54, 0.02, '#5a6570');
      bx(c, 1.45 + k, 0.78, 0.085, 0.025, 1.54, 0.015, '#d8dce0');
    }
    // Bloque derecho (norte): garaje más bajo ADELANTADO con hueco abierto real y profundo (lx +2.65..+4.65)
    bx(c, 2.82, 0, -4.6, 0.34, 2.75, 11.4, CRM);                         // pared lateral izquierda adelantada
    bx(c, 4.48, 0, -4.6, 0.34, 2.75, 11.4, CRM);                         // pared lateral derecha adelantada
    bx(c, 3.65, 2.38, -4.6, 2.02, 0.38, 11.4, CRM);                      // losa techo del garaje adelantado
    bx(c, 3.65, 0, -10.1, 1.72, 2.40, 0.24, '#36322f');                  // fondo oscuro interior del garaje
    texBox(c, 2.82, 0, 1.12, 0.36, 0.74, 0.06, stoneTex, 0xe8e0d0);
    texBox(c, 4.48, 0, 1.12, 0.36, 0.74, 0.06, stoneTex, 0xe8e0d0);
    texBox(c, 2.63, 0, 0.55, 0.06, 0.74, 1.12, stoneTex, 0xe8e0d0);      // zócalo costado izq adelantado
    // Tanque de agua blanco arriba del techo
    cylIn(c, -0.35, 3.92, -4.5, 0.52, 1.08, '#eceff2');
    colLocal(c, -4.5, -11.6, 2.65, 0, CRM);
    colLocal(c, 4.32, -11.6, 4.65, 1.1, null);
  }
  // Canasto metálico cónico sobre caño fino con tachito blanco adentro (sv_m4 izquierda)
  {
    const cg = group(-104.2, -382.6);
    poleIn(cg, [0, 0.2, 0], [0, 1.38, 0], 0.022, '#6b4232');
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.34, 8, 1, true), lam({ color: '#6b4232', side: THREE.DoubleSide }));
    cone.position.set(0, 1.48, 0); cg.add(cone);
    cylIn(cg, 0.03, 1.54, 0, 0.13, 0.26, '#f0f0ec', 0.22);
    addCol(-104.35, -382.75, -104.05, -382.45, 1.7);
  }

  // C4 — Casa crema retirada con techo de tejas texturado, porche hundido, muretes en diagonal y filodendro (z ∈ [-401.8, -392.0])
  {
    const c = group(-110.2, -396.9, Math.PI / 2); // +Z local = +X mundo (Córdoba), +X local = -Z mundo (norte)
    // Cuerpo con entrada central hundida real (lx -1.1..1.1, lz -1.2..0)
    bx(c, -2.9, 0, -4.75, 3.6, 2.95, 9.5, '#eae6d9');
    bx(c, 2.9, 0, -4.75, 3.6, 2.95, 9.5, '#f0ebc8');
    bx(c, 0, 0, -5.35, 2.2, 2.95, 8.3, '#eee8c2');
    bx(c, 0, 2.84, 0.04, 9.65, 0.22, 0.16, '#eceae2'); // cenefa / alero blanco frontal
    bx(c, 0, 0, -0.58, 2.2, 0.10, 1.25, '#c8c3b8');  // piso del porche hundido

    // Techo a dos aguas con textura de tejas españolas + tímpanos laterales cerrados
    {
      const ang = Math.atan2(1.45, 5.0), sl = Math.hypot(1.45, 5.0);
      for (const s of [-1, 1]) {
        const slope = new THREE.Mesh(
          new THREE.BoxGeometry(9.9, 0.14, sl),
          lam({ map: tileRoofTex })
        );
        slope.position.set(0, 3.05 + 0.725 + 0.05, -4.75 + s * 2.5);
        slope.rotation.x = s * ang;
        slope.castShadow = slope.receiveShadow = true;
        c.add(slope);
      }
      const gSh = new THREE.Shape();
      gSh.moveTo(-4.75, 2.95);
      gSh.lineTo(0, 4.50);
      gSh.lineTo(4.75, 2.95);
      gSh.closePath();
      const gGeo = new THREE.ShapeGeometry(gSh);
      gGeo.rotateY(-Math.PI / 2);
      for (const sx of [-4.68, 4.68]) {
        const gm = new THREE.Mesh(gGeo, lam({ color: '#ece6d4', side: THREE.DoubleSide }));
        gm.position.set(sx, 0, -4.75);
        gm.castShadow = gm.receiveShadow = true;
        c.add(gm);
      }
    }

    // Alero terracota rojo profundo del porche + puerta blanca con 3 vidrios verticales adentro
    bx(c, 0, 2.38, 0.15, 2.6, 0.44, 1.45, '#9a3e28');
    bx(c, 0, 2.35, 0.15, 2.48, 0.05, 1.35, '#823320');
    bx(c, 0, 0.10, -1.16, 1.0, 2.15, 0.06, '#ecebe6'); // puerta blanca
    for (const gx of [-0.26, 0, 0.26]) {
      bx(c, gx, 0.24, -1.12, 0.17, 1.85, 0.03, '#2a3036'); // 3 franjas de vidrio verticales
    }
    bx(c, 0.78, 1.82, -1.18, 0.24, 0.16, 0.02, '#e2dfd6'); // chapita numérica

    // Ventana izquierda ancha con persiana crema cerrada + hueco oscuro de ventilación/aire abajo
    winZ(c, -2.75, 0.92, 0.02, 2.0, 1.18, { frame: '#dcd6c4', roller: 1.0, rollerCol: '#dbd2ba' });
    bx(c, -2.75, 0, 0.24, 3.3, 0.36, 0.45, '#e2ddd0');   // borde cantero
    bx(c, -2.55, 0.32, 0.04, 0.58, 0.36, 0.08, '#2b2926'); // hueco aire bajo ventana izq
    // Ventana derecha con persiana crema cerrada
    winZ(c, 2.45, 0.92, 0.02, 1.25, 1.18, { frame: '#dcd6c4', roller: 1.0, rollerCol: '#e2d9c2' });

    // Muretes inclinados en diagonal flanqueando el caminito rojo + cordón de ladrillo arriba
    {
      const rSh = new THREE.Shape();
      rSh.moveTo(0, 0);
      rSh.lineTo(4.45, 0);
      rSh.lineTo(4.45, 0.45);
      rSh.lineTo(0, 1.55);
      rSh.closePath();
      const rGeo = new THREE.ExtrudeGeometry(rSh, { depth: 0.18, bevelEnabled: false });
      rGeo.rotateY(-Math.PI / 2);
      const rAng = Math.atan2(1.10, 4.45), rLen = Math.hypot(4.45, 1.10);
      for (const sx of [-1.1, 1.1]) {
        const rm = new THREE.Mesh(rGeo, lam({ color: '#ebe7d4' }));
        rm.position.set(sx + 0.09, 0, 0);
        rm.castShadow = rm.receiveShadow = true;
        c.add(rm);
        boxIn(c, sx, (1.55 + 0.45) / 2 + 0.03, 4.45 / 2, 0.22, 0.08, rLen, '#b5553e', rAng, 0);
      }
    }
    // Muretes bajos frontales con cortes de bloques + medianera blanca izq
    for (const [mx, mw] of [[-2.95, 3.6], [2.95, 3.6]]) {
      bx(c, mx, 0, 4.55, mw, 0.45, 0.22, '#dedbd0');
    }
    bx(c, -4.85, 0, 2.2, 0.22, 1.95, 4.7, '#eae8e1');

    colLocal(c, -4.7, -9.5, 4.7, 0, '#eae6d9');
    colLocal(c, -4.75, 4.4, -1.1, 4.7, null);
    colLocal(c, 1.1, 4.4, 4.75, 4.7, null);
  }
  // Arbusto delgado jardín izquierdo + filodendro de hojas anchas en el derecho
  addBush(-109.2, -394.1, 0.55, 0);
  {
    const ph = group(-108.3, -399.3);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + (k % 2) * 0.2;
      const dist = 0.52 + (k % 3) * 0.22;
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.05, 0.92),
        lam({ color: k % 2 ? '#3a6b28' : '#4c7f33' })
      );
      leaf.position.set(Math.cos(a) * dist, 0.48 + (k % 3) * 0.16, Math.sin(a) * dist);
      leaf.rotation.set(0.32, -a, 0.18);
      ph.add(leaf);
    }
  }
  // Dos árboles de vereda enmarcando C4 + tacho azul y blanco tirado de costado
  addTree(-103.5, -393.0, 1.25, false, ['#4d7432', '#5f873f']);
  addTree(-103.5, -400.4, 1.2, false, ['#4d7432', '#5f873f']);
  {
    const tk = group(-104.1, -400.0, 0.65);
    cylIn(tk, 0, 0.16, 0, 0.15, 0.40, '#2b5ca8', Math.PI / 2);
    cylIn(tk, 0.1, 0.16, 0, 0.155, 0.12, '#ecebe6', Math.PI / 2);
  }

  // C5 — Casa gris/topo extensa con porche vidriado, chimenea alta, cochera techada abierta y reja en todo el frente (z ∈ [-412.2, -402.0])
  {
    const c = group(-105.6, -407.1, Math.PI / 2); // +Z = Córdoba (x=-105.6), +X = norte (-Z), lx ∈ [-5.1, +5.1]
    // Medianera blanca inclinada al sur (separación con C4 en z = -402.0)
    bx(c, -4.95, 0, -8.5, 0.24, 3.05, 11.4, '#ecebe7');
    // Cuerpo principal de la casa (lx -5.0..+1.3 -> z -402.0..-408.4, retirado en lz -4.6..-13.4)
    bx(c, -1.85, 0, -9.0, 6.3, 3.15, 8.8, '#7d7775');
    bx(c, -0.3, 0, -5.0, 3.2, 3.05, 1.6, '#e6e2da'); // paredes claras galería derecha
    bx(c, -1.85, 3.10, -9.0, 6.5, 0.16, 9.0, '#b0b4b7');
    bx(c, 0.25, 2.72, -4.1, 2.7, 0.14, 1.8, '#b4b8bb'); // alero galería
    poleIn(c, [1.22, 0, -3.3], [1.22, 2.72, -3.3], 0.055, '#ebeae4');
    winZ(c, -3.5, 0.9, -4.58, 1.4, 1.25, { frame: '#55504b', grille: '#222' });
    doorZ(c, 0.15, 0, -5.78, 0.95, 2.15, '#eceae4', '#dcd8cf', true); // puerta blanca vidriada galería
    // Chimenea blanca + caño metálico alto y fino
    bx(c, 0.9, 3.15, -5.2, 0.55, 0.65, 0.55, '#dcdad2');
    poleIn(c, [0.9, 3.8, -5.2], [0.9, 6.2, -5.2], 0.065, '#6d4634');

    // Cochera / garaje abierto techado al norte (lx 1.3..5.1 -> z -408.4..-412.2, pegado a C6!)
    bx(c, 3.2, 2.65, -7.8, 3.8, 0.12, 8.4, '#969b9f');
    bx(c, 3.2, 2.57, -7.8, 3.76, 0.06, 8.35, '#46494c'); // cielorraso oscuro
    for (const [px, pz] of [[1.38, -3.8], [5.0, -3.8], [5.0, -7.8], [5.0, -11.5]]) {
      poleIn(c, [px, 0, pz], [px, 2.65, pz], 0.045, '#2b2f2c');
    }

    // Reja alta vertical de todo el frente (lx -4.6..+5.1 en lz = 0, zócalo mínimo)
    bx(c, 0.25, 0, 0, 9.8, 0.14, 0.2, '#8a8780');
    rejaV(c, 0.25, 0.14, 0, 9.75, 1.54, '#25332b', 0.15);
    bx(c, 0.7, 0.14, 0.02, 0.04, 1.56, 0.04, '#25332b');  // marco portoncito peatonal
    bx(c, 1.75, 0.14, 0.02, 0.04, 1.56, 0.04, '#25332b');
    // Pilar de hormigón del medidor + caño de bajada eléctrica (esquina sur z = -402.2)
    bx(c, -4.85, 0, 0.05, 0.5, 1.85, 0.45, '#bab8b1');
    poleIn(c, [-4.85, 1.85, 0.05], [-4.85, 4.0, 0.05], 0.045, '#6e7275');

    colLocal(c, -5.0, -13.4, 1.3, -4.6, '#7d7775');
    colLocal(c, -5.1, -0.2, 5.1, 0.2, null);
  }
  // Árbol grande tupido gris-oliva adentro del patio izquierdo de C5 (fiel a Cordoba Real 2)
  {
    const olx = -107.6, olz = -404.8;
    trunks.add(olx, 0, olz, 0.34, 1.75, 0.34, 0.3, '#5c4b3c');
    const olCols = ['#5f734e', '#6d825b', '#4f6340', '#798d68'];
    for (const [dx, dy, dz, sx, sy, sz, ci] of [
      [0, 2.55, 0, 2.1, 1.45, 2.1, 0],
      [-0.85, 2.25, 0.85, 1.45, 1.15, 1.45, 1],
      [0.9, 2.3, -0.8, 1.4, 1.15, 1.4, 2],
      [-0.5, 2.85, -0.6, 1.35, 1.1, 1.35, 3],
      [0.7, 2.75, 0.65, 1.3, 1.05, 1.3, 1],
      [-1.05, 1.95, -0.45, 1.15, 0.95, 1.15, 2],
    ]) {
      crowns.add(olx + dx, dy, olz + dz, sx, sy, sz, (ci + 1) * 0.9, olCols[ci]);
    }
  }
  addTrashBin(-104.2, -404.8, true);

  // C6 — Galpón de ladrillo visto a un agua (x ∈ [-120.2, -106.4], z ∈ [-421.2, -412.2])
  // PEGADO pared con pared al C7/M1 en z = -421.2 y alineado en Córdoba (x = -106.4)
  {
    const gg = group(-113.3, -416.7, Math.PI / 2); // +X = -Z (norte), +Z = +X (Córdoba)
    const W = 9.0, D = 13.8, HS = 4.65, HN = 3.35;
    const sh = new THREE.Shape();
    sh.moveTo(-W / 2, 0);
    sh.lineTo(-W / 2, HS);
    sh.lineTo(W / 2, HN);
    sh.lineTo(W / 2, 0);
    sh.closePath();
    const gGeo2 = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false });
    gGeo2.translate(0, 0, -D / 2);
    const matBrick = new THREE.MeshLambertMaterial({ map: brickTex });
    const mesh2 = new THREE.Mesh(gGeo2, matBrick);
    mesh2.castShadow = mesh2.receiveShadow = true;
    gg.add(mesh2);
    // Frente Córdoba en ladrillo texturado nitido + remate superior inclinado + techo
    texBox(gg, 0, 0, D / 2 - 0.04, W, HN, 0.1, brickTex);
    const slope = Math.atan2(HS - HN, W);
    boxIn(gg, 0, (HS + HN) / 2 + 0.08, 0, Math.hypot(W, HS - HN) + 0.5, 0.14, D + 0.35, '#8a8d90', 0, -slope);
    // Chapita blanca alta a la izquierda + puertita marrón sur + gran portón corredizo chapa con puerta peatonal
    bx(gg, -3.3, 3.55, D / 2 + 0.04, 0.65, 0.42, 0.03, '#ecebe6');
    doorZ(gg, -3.65, 0, D / 2 + 0.02, 0.85, 2.15, '#683c27', '#864e36');
    bx(gg, 1.9, 0, D / 2 + 0.04, 4.5, 3.05, 0.08, '#aeb3b7');
    bx(gg, 1.45, 3.05, D / 2 + 0.08, 5.4, 0.14, 0.16, '#8e9398'); // riel superior
    for (let px = -0.25; px <= 4.05; px += 0.24) bx(gg, px, 0.04, D / 2 + 0.09, 0.028, 2.95, 0.02, '#82878c');
    bx(gg, 2.55, 0.02, D / 2 + 0.10, 0.84, 1.85, 0.04, '#9ba0a4'); // puertita peatonal en portón
    colLocal(gg, -W / 2, -D / 2, W / 2, D / 2, '#9b5c43');
  }
  // Pilar de unión entre C6 y C7 con medidor, 2 hiladas de ladrillo rojo y mástil eléctrico alto (z = -421.35)
  bx(g, -106.38, 0, -421.35, 0.28, 2.75, 0.55, '#a9a69d');
  bx(g, -106.22, 1.45, -421.35, 0.06, 0.44, 0.34, '#f0efea');
  bx(g, -106.38, 2.75, -421.35, 0.26, 0.42, 0.55, '#b5523b');
  addUtilityPole(-106.38, -421.35, 6.6, '#7a7d80', 0.055, 0);

  // =========================================================================
  // 6) C7 / M1 — ESQUINA CÓRDOBA Y MONGUILLOT: ESTRUCTURA DE BLOQUES SIN TECHO
  //    x ∈ [-120.2, -106.4], z ∈ [-429.1, -421.2], h = 3.05 m — ¡ENTRADA TRANSITABLE!
  // =========================================================================
  {
    const H = 3.05;
    // Muro sur compartido pegado a C6 (z = -421.35) y muro oeste (x = -120.2)
    texBox(g, -113.3, 0, -421.35, 13.8, H, 0.24, blockWallTex);
    texBox(g, -120.2, 0, -425.15, 0.24, H, 7.9, blockWallTex);
    // Muro este hacia Córdoba (x = -106.4): paño sur sólido, ENTRADA ANCHA ABIERTA (z -425.7..-428.45), dintel ladrillo rojo y pilar norte
    texBox(g, -106.4, 0, -423.65, 0.24, H, 4.1, blockWallTex);
    bx(g, -106.4, 2.28, -427.075, 0.24, 0.24, 2.75, '#b5523b'); // dintel ladrillo hueco rojo sobre entrada
    texBox(g, -106.4, 2.52, -427.075, 0.24, 0.53, 2.75, blockWallTex);
    texBox(g, -106.4, 0, -428.775, 0.24, H, 0.65, blockWallTex);
    // Muro norte hacia Monguillot (z = -429.1) con vano largo izq, ventana tapiada de ladrillo rojo al centro y vano der
    texBox(g, -106.8, 0, -429.1, 0.8, H, 0.24, blockWallTex);
    texBox(g, -108.5, 0, -429.1, 2.6, 1.05, 0.24, blockWallTex);
    bx(g, -108.5, 2.28, -429.1, 2.6, 0.24, 0.24, '#b5523b');
    texBox(g, -108.5, 2.52, -429.1, 2.6, 0.53, 0.24, blockWallTex);
    texBox(g, -111.0, 0, -429.1, 2.4, H, 0.24, blockWallTex);
    texBox(g, -113.4, 0, -429.1, 2.4, 1.05, 0.24, blockWallTex);
    bx(g, -113.4, 1.05, -429.1, 2.25, 1.25, 0.20, '#b5533c'); // ventana tapiada con ladrillo hueco rojo
    texBox(g, -113.4, 2.30, -429.1, 2.4, 0.75, 0.24, blockWallTex);
    texBox(g, -115.9, 0, -429.1, 2.6, H, 0.24, blockWallTex);
    texBox(g, -118.1, 0, -429.1, 1.8, 1.05, 0.24, blockWallTex);
    texBox(g, -118.1, 2.30, -429.1, 1.8, 0.75, 0.24, blockWallTex);
    texBox(g, -119.6, 0, -429.1, 1.2, H, 0.24, blockWallTex);

    // Piso interior transitable + bloques apilados contra pared sur + escombros lado oeste
    flat.rect(-120.1, -429.0, -106.5, -421.45, 0.068, '#7a7560');
    bx(g, -110.5, 0, -422.1, 1.4, 0.42, 0.55, '#8c8e88');
    bx(g, -110.5, 0.42, -422.1, 1.6, 0.06, 0.42, '#7d6045');
    addCol(-111.3, -422.4, -109.7, -421.8, 0.6);

    // Montículo natural de tierra/escombro ("montaña pequeña") y casilla blanca atrás (M2a)
    {
      const mg = group(-122.8, -425.2);
      cylIn(mg, 0, 0.25, 0, 1.85, 0.50, '#7d705c');
      cylIn(mg, -0.3, 0.55, 0.2, 1.35, 0.55, '#6d634f');
      cylIn(mg, 0.4, 0.72, -0.2, 0.95, 0.52, '#786954');
      cylIn(mg, -0.5, 0.22, -0.5, 1.1, 0.42, '#6b7c42');
      poleIn(mg, [0.2, 0.7, 0.2], [0.95, 1.32, 0.6], 0.04, '#5a4a39');
      poleIn(mg, [-0.4, 0.6, -0.1], [-1.05, 1.15, -0.5], 0.035, '#5a4a39');
      addCol(-124.6, -426.8, -121.0, -423.6, 1.3);
    }
    // Casilla/garaje blanco atrás (sv_g1): frente norte blanco largo, costado OESTE de ladrillo visto con portón gris-azulado acanalado, techo chapa y tanque blanco
    {
      const cs = group(-125.5, -421.2);
      bx(cs, 0, 0, 0, 6.2, 2.85, 5.2, '#e6e6e2');
      texBox(cs, -3.12, 0, 0, 0.12, 2.85, 5.22, brickTex, 0xd4c4b8);     // muro oeste de ladrillo visto
      bx(cs, -3.20, 0.20, -0.2, 0.08, 2.38, 2.95, '#596672');            // portón gris-azulado mirando al oeste
      for (let pz = -1.55; pz <= 1.15; pz += 0.22) bx(cs, -3.25, 0.24, pz, 0.02, 2.30, 0.03, '#414c56');
      bx(cs, 0, 2.85, 0, 6.45, 0.14, 5.45, '#9a9ea2');
      cylIn(cs, -2.2, 3.45, -1.6, 0.52, 1.02, '#eceee9');                // tanque blanco esquina NO
      addCol(-128.6, -423.8, -122.4, -418.6, 2.9);
    }
    // Tapial blanco largo al fondo del patio de Monguillot (sv_g1)
    bx(g, -133.5, 0, -413.5, 10.5, 2.05, 0.22, '#ecece8');

    // Colisiones reales de los muros (DEJANDO TOTALMENTE LIBRE el vano de entrada z = -428.45..-425.7!)
    addCol(-120.3, -421.5, -106.3, -421.1, H);
    addCol(-120.4, -429.2, -120.0, -421.2, H);
    addCol(-106.6, -425.7, -106.2, -421.2, H);
    addCol(-106.6, -429.2, -106.2, -428.45, H);
    addCol(-120.3, -429.3, -106.3, -428.9, H);
    mapRects.push([-120.2, -429.1, -106.4, -421.2, '#8b8e88']);
    // Caño hormigón de alcantarilla y poste esquina Córdoba / Monguillot
    cylIn(g, -116.5, 0.06, -432.6, 0.22, 3.2, '#9a968e', Math.PI / 2);
  }
  addUtilityPole(-105.0, -430.2, 7.6, '#675544', 0.11, 0);

  // =========================================================================
  // 7) FRENTE MONGUILLOT (este -> oeste, x = -120.2 -> -187.0, z = -429.5)
  // =========================================================================
  // M2a — Patio cercado con alambrado continuo (desde C7 -120.2 hasta entrada abierta -139.0), plantitas y sauce dorado
  addWireFence([[-120.2, -429.5], [-139.0, -429.5]], 1.28, 2.4);
  for (const [bx2, bz2, bs] of [
    [-127.0, -426.8, 0.75], [-129.5, -427.6, 0.85], [-131.5, -425.8, 0.7],
    [-134.2, -427.2, 0.9], [-136.5, -426.8, 0.8], [-126.2, -424.5, 0.7]
  ]) addBush(bx2, bz2, bs, 0);
  addTree(-133.5, -420.5, 1.45, false, ['#355c27', '#426d30']);
  // Sauce llorón verde en ramas bajas y colgantes (en M2a, x = -137.0)
  {
    const sx = -137.0, sz = -425.2;
    trunks.add(sx, 0, sz, 0.36, 2.3, 0.36, 0.2, '#645240');
    const sc = ['#4c7a32', '#5b8a3a', '#3f6b2a', '#689442'];
    for (const [dx, dy, dz, rx, ry, rz, ci] of [
      [0, 3.6, 0, 2.2, 1.4, 2.2, 0],
      [-1.1, 2.7, 0.5, 1.2, 1.5, 1.2, 1],
      [1.1, 2.8, -0.4, 1.2, 1.4, 1.2, 2],
      [0.2, 2.4, 1.1, 1.15, 1.5, 1.15, 3],
      [-0.5, 4.5, -0.3, 1.4, 1.1, 1.4, 0],
    ]) crowns.add(sx + dx, dy, sz + dz, rx, ry, rz, ci * 0.8, sc[ci]);
  }
  addUtilityPole(-126.5, -430.5, 7.6, '#6d5a48', 0.1, 0);
  addUtilityPole(-139.0, -430.8, 7.6, '#6d5a48', 0.1, Math.PI / 2);

  // M2b — Entrada abierta ancha de pasto hacia el fondo de la manzana (x ∈ [-149.0, -139.0], sin alambrado!)
  addWireFence([[-149.0, -429.0], [-149.0, -408.0]], 1.2, 2.6);
  {
    const sx = -147.6, sz = -426.2;
    trunks.add(sx, 0, sz, 0.32, 2.2, 0.32, -0.3, '#62503e');
    const sc = ['#4c7a32', '#5b8a3a', '#3f6b2a', '#689442'];
    for (const [dx, dy, dz, rx, ry, rz, ci] of [
      [0, 3.5, 0, 1.9, 1.3, 1.9, 0],
      [0.85, 2.6, 0.4, 1.05, 1.4, 1.05, 1],
      [-0.85, 2.7, -0.4, 1.05, 1.35, 1.05, 2],
      [0.1, 4.3, 0.1, 1.25, 1.0, 1.25, 3],
    ]) crowns.add(sx + dx, dy, sz + dz, rx, ry, rz, ci * 0.7, sc[ci]);
  }

  // M3 — Casa blanca/crema techo rojo-naranja CON ENTRADA GARAGE LATERAL DE HORMIGÓN AL ESTE (x ∈ [-159.4, -149.2])
  // Pilar blanco del medidor en el borde oeste de la entrada abierta
  bx(g, -149.2, 0, -429.2, 0.48, 1.85, 0.45, '#f0eee8');
  bx(g, -149.2, 1.15, -429.44, 0.22, 0.26, 0.04, '#8a4a38');
  poleIn(g, [-149.2, 1.85, -429.2], [-149.2, 5.8, -429.2], 0.045, '#7a7e82');
  {
    const c = group(-155.6, -423.75, Math.PI); // +Z = Monguillot (-Z), -X = este (+X, hacia entrada garage), +X = oeste (-X)
    // Cuerpo blanco-crema de techo plano escalonado con cenefas rojo-naranja y HUECO REAL del porche/garaje este (sv_g3)
    bx(c, 1.35, 0, 0, 4.9, 3.05, 8.5, '#eceae3');                        // cuerpo principal oeste
    bx(c, -2.45, 0, -0.92, 2.7, 3.05, 6.65, '#eceae3');                  // fondo detrás del porche este
    bx(c, -2.45, 2.68, 3.32, 2.7, 0.37, 1.86, '#eceae3');                // techo del porche este
    bx(c, 0, 2.95, 0, 7.9, 0.26, 8.8, '#cf5634');                        // cenefa rojo-naranja perimetral
    bx(c, 0.5, 3.21, -0.8, 5.8, 0.75, 5.4, '#e8e5dc');                   // volumen alto superior (clerestorio)
    bx(c, 0.5, 3.92, -0.8, 6.0, 0.20, 5.6, '#cf5634');
    bx(c, -1.6, 3.2, 1.6, 0.55, 1.65, 0.55, '#c9482a');                  // chimenea roja
    // Porche abierto real lado este (lx -3.8..-1.1, lz +2.4..+4.25) + columna fina blanca + puerta blanca al fondo
    bx(c, -2.45, 0, 3.32, 2.7, 0.22, 1.86, '#c8c3b8');
    bx(c, -3.72, 0.22, 4.16, 0.14, 2.48, 0.14, '#f2f1ec');
    doorZ(c, -2.45, 0.22, 2.42, 1.0, 2.12, '#f0efeb', '#7b432b', true);
    winZ(c, 1.6, 0.9, 4.26, 1.35, 1.2, { frame: '#7a492b', grille: '#2a2d32' });
    // Ventana lateral con postigos de madera mirando al pasillo de entrada garage (lx = -3.8)
    bx(c, -3.82, 0.95, 1.2, 0.05, 1.15, 1.4, '#2f3d47');
    bx(c, -3.83, 0.95, 0.3, 0.06, 1.15, 0.42, '#7d4b2d');
    bx(c, -3.83, 0.95, 2.1, 0.06, 1.15, 0.42, '#7d4b2d');
    colLocal(c, -3.8, -4.25, 3.8, 4.25, '#cf5634');
  }
  addBush(-157.2, -428.5, 0.9, 0);
  addBareTree(-158.0, -429.6, 1.05, false, ['#3f6b2a', '#4b7a30']);
  addUtilityPole(-155.2, -430.2, 7.6, '#6e5a47', 0.1, 0);
  poles.add(-156.8, 0, -431.4, 0.08, 6.2, 0.08, 0.04, '#d8652b');
  trims.add(-156.8, 6.1, -432.2, 0.08, 0.08, 1.6, 0, '#d8652b');

  // M3c — Patio separado de M3 por alambrado, con entrada ANCHA de tierra y 3 CARRITOS decorativos adentro (x ∈ [-168.5, -159.5])
  addWireFence([[-159.5, -429.2], [-159.5, -408.0]], 1.2, 2.6);
  addWireFence([[-159.5, -429.2], [-162.8, -429.2]], 1.15, 2.2);
  addBush(-161.2, -428.4, 0.85, 0);
  // Helper para carritos de tiro (solo decoración)
  const addTrailer = (x, z, ry, makeBody) => {
    const tr = group(x, z, ry);
    makeBody(tr);
    poleIn(tr, [0, 0.35, -0.95], [0, 0.25, -2.0], 0.04, '#2c2f33'); // lanza al norte
    for (const sx of [-0.72, 0.72]) cylIn(tr, sx, 0.32, 0.05, 0.32, 0.2, '#222426', Math.PI / 2);
    addColOBB(x, z, 0.9, 1.2, ry, 1.4);
  };
  // Carrito 1: acopladito rojo abierto
  addTrailer(-160.8, -426.2, 0.25, tr => {
    bx(tr, 0, 0.38, 0, 1.2, 0.58, 1.9, '#a83c2a');
    bx(tr, 0, 0.96, 0, 1.12, 0.05, 1.82, '#7d2a1c');
  });
  // Carrito 2: carrito oscuro con lona abombada gris/negra
  addTrailer(-161.6, -423.0, 0.12, tr => {
    bx(tr, 0, 0.38, 0, 1.3, 0.55, 2.1, '#2c3036');
    bx(tr, 0, 0.93, 0, 1.26, 0.28, 2.04, '#3a4048');
  });
  // Carrito 3: icónico carrito con tanque cilíndrico blanco al fondo del callejón
  addTrailer(-163.0, -418.8, 0.05, tr => {
    bx(tr, 0, 0.34, 0, 1.3, 0.14, 1.8, '#2c3035');
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 1.65, 16).rotateX(Math.PI / 2),
      lam({ color: '#eceee9' })
    );
    tank.position.set(0, 0.96, 0.05);
    tank.castShadow = true;
    tr.add(tank);
    bx(tr, 0, 1.52, 0.05, 0.24, 0.12, 0.24, '#2c3035');
  });
  // Galponcito de pallets/lona verde al costado oeste del callejón de M3c
  bx(g, -167.2, 0, -416.5, 2.4, 1.55, 1.8, '#9b8970');
  addCol(-168.4, -417.5, -166.0, -415.5, 1.6);
  flat.rect(-167.8, -422.5, -165.4, -420.5, 0.068, '#2d9968'); // lona turquesa/verde en el pasto

  // M4 / S1 — Campo verde esquina Monguillot y Santa Fe CON ACCESO ABIERTO (sin alambrado en x -173.2..-168.5 ni en z -429.5..-424.5)
  addWireFence([[-173.2, -429.5], [-187.0, -429.5], [-187.0, -409.5], [-168.5, -409.5], [-168.5, -424.5]], 1.18, 2.9);
  addBareTree(-185.0, -427.5, 1.2, true);
  addUtilityPole(-173.5, -430.8, 7.6, '#6d5a48', 0.1, 0);
  poles.add(-188.2, 0, -427.0, 0.09, 7.2, 0.09, 0, '#dfe0dc');

  // Acoplado chata de madera con barandas caladas (4.8 m x 2.05 m) en M4
  {
    const ch = group(-173.5, -424.2, 0.20);
    bx(ch, 0, 0.65, 0, 4.8, 0.20, 2.05, '#856548');
    for (const ry2 of [0.88, 1.14, 1.40]) {
      for (const sz of [-1.0, 1.0]) bx(ch, 0, ry2, sz, 4.8, 0.09, 0.06, '#76573c');
      for (const sx of [-2.36, 2.36]) bx(ch, sx, ry2, 0, 0.06, 0.09, 2.05, '#76573c');
    }
    for (const sx of [-2.36, 0, 2.36]) {
      for (const sz of [-1.0, 1.0]) bx(ch, sx, 0.72, sz, 0.08, 0.78, 0.08, '#664a32');
    }
    for (const [wx, wz] of [[-1.35, -0.98], [-1.35, 0.98], [1.35, -0.98], [1.35, 0.98]]) {
      cylIn(ch, wx, 0.36, wz, 0.36, 0.22, '#222426', Math.PI / 2);
    }
    poleIn(ch, [-2.4, 0.58, 0], [-3.7, 0.18, 0], 0.045, '#3b3b3d');
    addColOBB(-173.5, -424.2, 2.5, 1.15, 0.20, 1.8);
  }
  // Máquina agrícola amarilla/crema tipo tolva (x = -179.5, z = -416.5)
  {
    const tv = group(-179.5, -416.5, 0.15);
    bx(tv, 0, 0.55, 0, 2.6, 0.25, 1.5, '#72523a');
    const hopper = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 0.35, 1.85, 8),
      lam({ color: '#d4a84c' })
    );
    hopper.position.set(0.3, 1.85, 0);
    hopper.castShadow = true;
    tv.add(hopper);
    cylIn(tv, -0.8, 1.25, 0, 0.58, 1.1, '#c99c42', Math.PI / 2);
    for (const sz of [-0.85, 0.85]) cylIn(tv, 0, 0.42, sz, 0.42, 0.22, '#232629', Math.PI / 2);
    addCol(-181.0, -417.6, -178.0, -415.4, 2.6);
  }
  addTree(-184.5, -410.5, 1.35, false, ['#497834', '#58883e']);
  addTree(-179.0, -410.0, 1.25, false, ['#3c6629', '#4b7834']);
  addTree(-173.0, -411.5, 1.20, false, ['#547f38', '#426b2a']);
  // Perrito blanco y negro en la banquina verde de Monguillot
  {
    const dog = group(-176.2, -430.8, 0.7);
    bx(dog, 0, 0.22, 0, 0.58, 0.26, 0.22, '#ecece8');
    bx(dog, -0.08, 0.23, 0, 0.24, 0.27, 0.23, '#222428');
    bx(dog, 0.32, 0.36, 0, 0.22, 0.2, 0.18, '#222428');
    bx(dog, 0.44, 0.38, 0, 0.1, 0.1, 0.11, '#ecece8');
    for (const [lx, lz] of [[-0.2, -0.07], [-0.2, 0.07], [0.2, -0.07], [0.2, 0.07]]) {
      bx(dog, lx, 0, lz, 0.06, 0.22, 0.06, '#ecece8');
    }
  }

  // =========================================================================
  // 8) FRENTE SANTA FE (norte -> sur, z = -409.5 -> -367.6, mirando al -X)
  //    Todos los lotes cerrados con tapiales divisorios y laterales completos (cero huecos abiertos!)
  // =========================================================================
  // Cierre norte de S2 conectando con el alambrado de S1 (z = -409.5..-408.0)
  addWireFence([[-187.0, -409.5], [-187.0, -408.0], [-184.0, -408.0]], 1.25, 1.8);

  // S2 — Casita baja gastada escalonada en 2 cuerpos (norte más bajo con puerta celeste remetida, sur más alto con persiana marrón) + cierre completo con S3 (sv_sf4, z ∈ [-408.0, -401.4])
  {
    const c = group(-184.0, -405.25, -Math.PI / 2); // +Z local = -X mundo (Santa Fe), +X local = +Z mundo (sur)
    // Cuerpo norte más bajo (lx -2.75..-0.55) con zócalo gastado y puerta celeste remetida
    bx(c, -1.65, 0, -3.55, 2.25, 2.55, 5.8, '#b8b6af');
    bx(c, -1.65, 0.20, -0.62, 2.26, 0.38, 0.04, '#8e8c85');              // zócalo manchado/gastado
    bx(c, -1.65, 2.45, -3.55, 2.34, 0.14, 5.9, '#98968f');
    doorZ(c, -1.38, 0.20, -0.60, 0.86, 1.96, '#8eb5c2', '#5e6468', true); // puerta celeste con ventana superior enrejada
    rejaV(c, -1.38, 1.48, -0.56, 0.62, 0.50, '#464a4e', 0.12);
    // Cuerpo sur más alto (lx -0.55..+2.85) con cornisa sobresaliente y ventana con persiana de madera marrón
    bx(c, 1.15, 0, -3.25, 3.45, 3.08, 6.5, '#d4d2cb');
    bx(c, 1.15, 0.20, 0.02, 3.46, 0.36, 0.04, '#a6a49d');                // zócalo gastado
    bx(c, 1.15, 2.90, -3.25, 3.60, 0.20, 6.68, '#9e9c95');               // cornisa superior
    bx(c, 1.15, 0.94, 0.02, 1.42, 1.24, 0.06, '#5c3b24');                // marco ventana
    bx(c, 1.15, 1.00, 0.06, 1.28, 1.12, 0.03, '#805232');                // persiana madera marrón
    for (let ly = 1.06; ly < 2.06; ly += 0.09) bx(c, 1.15, ly, 0.085, 1.24, 0.02, 0.02, '#5e3a22');
    bx(c, 1.15, 0.88, 0.06, 1.50, 0.07, 0.14, '#b8b4ac');                // alféizar
    bx(c, 1.2, 0, -8.5, 4.8, 2.8, 6.0, '#d8d5ce');                       // anexo trasero
    // Cierre lateral sur completo entre S2 y S3 (lx = +2.85..+3.85): tapial blanco + pilar ancho escalonado en línea municipal + portón de reja + pérgola/galería blanca atrás
    bx(c, 2.85, 0, -1.3, 0.22, 2.25, 5.2, '#dcdad2');                    // tapial divisorio S2/S3
    bx(c, 3.30, 0, 2.45, 0.90, 1.72, 0.26, '#e6e6e0');                   // pilar blanco ancho escalonado (sv_sf3 & sv_sf4)
    bx(c, 3.62, 0, 2.45, 0.48, 1.02, 0.26, '#e6e6e0');
    bx(c, 4.42, 0, 2.45, 1.45, 0.26, 0.14, '#c8c6be');                   // zócalo portón
    rejaV(c, 4.42, 0.26, 2.45, 1.42, 0.88, '#6a7262', 0.15);             // portoncito de reja bajo entre S2 y S3
    bx(c, 4.42, 0, -2.6, 2.9, 2.55, 4.2, '#e4e2da');                     // cierre/galería trasera blanca entre S2 y S3
    bx(c, 4.42, 2.48, -0.5, 2.9, 0.12, 1.6, '#d8d6ce');                  // alero pérgola
    colLocal(c, -2.85, -6.5, 2.85, 0, '#cac8c1');
    colLocal(c, -1.2, -11.5, 3.6, -6.5, '#d8d5ce');
  }
  addTree(-188.5, -408.5, 1.05, false, ['#5a7a36', '#6b8c42']);
  addUtilityPole(-188.4, -405.5, 7.6, '#6d5a47', 0.1, 0);

  // S3 — Casa blanca techo plano + cerco blanco continuo con 6 pilares, reja clara, banquito y TAPIAL LATERAL SUR COMPLETO (sv_sf3, z ∈ [-401.4, -391.0])
  {
    const c = group(-183.6, -395.1, -Math.PI / 2);
    bx(c, 0, 0, -4.15, 7.8, 3.18, 8.3, '#ecebe6');
    bx(c, 0, 3.06, -4.15, 7.98, 0.18, 8.48, '#d4d2cb');
    bx(c, 0, 0.20, 0.02, 7.82, 0.34, 0.04, '#cfc9be');                   // zócalo suave
    doorZ(c, 0.2, 0.20, 0.02, 0.95, 2.12, '#7c5334', '#e6e4de');
    winZ(c, -2.1, 0.92, 0.02, 1.38, 1.22, { frame: '#7a5233', shutter: '#6e472a' });
    winZ(c, 2.2, 0.92, 0.02, 1.38, 1.22, { frame: '#7a5233', shutter: '#6e472a' });
    cylIn(c, -1.8, 3.72, -5.2, 0.48, 0.95, '#e8ebee');                   // tanque de agua blanco
    colLocal(c, -3.9, -8.3, 3.9, 0, '#ecebe6');
  }
  // Cerco blanco frontal continuo (x = -186.6, z = -401.4..-391.0) con 6 pilares + tapitas + reja clara + banquito + TAPIAL SUR COMPLETO
  {
    bx(g, -186.6, 0, -393.0, 0.24, 0.52, 4.0, '#e8e8e2');
    bx(g, -186.6, 0, -399.1, 0.24, 0.52, 4.6, '#e8e8e2');
    for (const pz of [-401.4, -399.2, -397.0, -394.8, -392.9, -391.0]) {
      bx(g, -186.6, 0, pz, 0.40, 1.10, 0.40, '#e6e6e0');
      bx(g, -186.6, 1.10, pz, 0.46, 0.06, 0.46, '#d4d4ce');
    }
    for (let pz = -401.2; pz <= -397.2; pz += 0.14) bx(g, -186.6, 0.52, pz, 0.025, 0.50, 0.025, '#a8aca8');
    for (let pz = -394.6; pz <= -391.2; pz += 0.14) bx(g, -186.6, 0.52, pz, 0.025, 0.50, 0.025, '#a8aca8');
    bx(g, -186.6, 1.00, -399.2, 0.04, 0.035, 4.2, '#a8aca8');
    bx(g, -186.6, 1.00, -392.9, 0.04, 0.035, 3.5, '#a8aca8');
    // Banquito hormigón junto al cerco norte
    bx(g, -186.18, 0.20, -398.2, 0.55, 0.42, 1.38, '#c6c3bc');
    // Tapial lateral SUR COMPLETO separando S3 de S4 (sv_sf2 borde izquierdo: z = -391.0, x = -186.6..-175.0, h = 2.18 m!)
    bx(g, -180.8, 0, -391.0, 11.6, 2.18, 0.24, '#e4e2dc');
    bx(g, -180.8, 2.18, -391.0, 11.65, 0.08, 0.30, '#cccac2');
    addCol(-186.9, -401.5, -186.3, -397.0, 1.15);
    addCol(-186.9, -394.9, -186.3, -391.0, 1.15);
    addCol(-186.6, -391.15, -175.0, -390.85, 2.2);
  }
  addTree(-188.6, -399.5, 1.35, false, ['#3a522a', '#2e4221', '#485f33']);
  addTree(-188.6, -393.5, 1.3, false, ['#3c552b', '#2f4522', '#4c6336']);

  // S4 — Casa blanca retirada con techo de chapa gris claro a baja pendiente, porche con ménsula, puerta madera miel con arco, postigos caoba abiertos y cierres COMPLETOS (sv_sf2, z ∈ [-391.0, -378.5])
  {
    const c = group(-182.2, -383.0, -Math.PI / 2); // +Z = -X (Santa Fe), +X = +Z (sur)
    // Cuerpo principal izq + volumen der ligeramente adelantado (0.95 m) + anexo lavadero/cochera norte
    bx(c, -1.65, 0, -6.0, 4.6, 3.05, 12.0, '#f2f0ea');                   // cuerpo izq (puerta + ventana izq)
    bx(c, 2.25, 0, -5.52, 3.45, 3.05, 12.95, '#f2f0ea');                 // cuerpo der adelantado
    bx(c, -4.75, 0, -4.5, 1.65, 2.65, 9.2, '#eae8e2');                   // anexo cochera/lavadero norte
    bx(c, -4.75, 2.65, -4.5, 1.80, 0.14, 9.4, '#aeb2b0');
    // Techo de chapa gris claro a baja pendiente con alero frontal volado y cenefa
    gableIn(c, 0.15, 3.05, -5.7, 8.8, 0.80, 13.8, '#b5b9b7', 0);
    bx(c, 0.15, 2.98, 1.15, 8.85, 0.12, 0.10, '#969a98');                // cenefa frontal de chapa
    // Porche de entrada: piso terracota/ladrillo + puerta madera miel con arco + farol negro + ménsula inclinada + macetas
    bx(c, -1.65, 0, 0.35, 4.6, 0.24, 0.72, '#b0644a');
    doorZ(c, -0.45, 0.24, 0.02, 0.92, 2.10, '#b27846', '#7d4b26', true);
    bx(c, -1.08, 2.12, 0.10, 0.14, 0.22, 0.16, '#232629');               // farolito negro
    bx(c, -1.02, 1.48, 0.04, 0.16, 0.36, 0.02, '#2a2d30');               // numeración vertical
    poleIn(c, [-0.95, 2.28, 0.04], [-0.95, 2.98, 0.78], 0.045, '#5a3a24'); // ménsula inclinada bajo alero
    for (const mx of [-1.02, -3.55]) {
      cylIn(c, mx, 0.42, 0.38, 0.18, 0.38, '#b85a38');
      crowns.add(c.position.x - 0.38, 0.70, c.position.z + mx, 0.26, 0.22, 0.26, mx, '#3f6e2c');
    }
    // Ventana izquierda con marco madera y POSTIGOS CAOBA ABIERTOS a ambos lados (sv_sf2)
    winZ(c, -2.35, 0.90, 0.02, 1.18, 1.24, { frame: '#6e3a1e' });
    for (const sx of [-3.22, -1.48]) {
      bx(c, sx, 0.90, 0.06, 0.52, 1.24, 0.04, '#7a3d20');
      for (let ly = 0.98; ly < 2.08; ly += 0.12) bx(c, sx, ly, 0.085, 0.46, 0.025, 0.02, '#5a2b14');
    }
    // Ventana derecha (en cuerpo adelantado) con marco madera y POSTIGOS CAOBA ABIERTOS
    winZ(c, 2.20, 0.90, 0.96, 1.45, 1.24, { frame: '#6e3a1e' });
    for (const sx of [1.18, 3.22]) {
      bx(c, sx, 0.90, 1.00, 0.56, 1.24, 0.04, '#7a3d20');
      for (let ly = 0.98; ly < 2.08; ly += 0.12) bx(c, sx, ly, 1.025, 0.50, 0.025, 0.02, '#5a2b14');
    }
    // Anexo izquierdo (puerta madera clara + ventana apaisada)
    doorZ(c, -4.75, 0.20, 0.12, 0.88, 2.04, '#b07848', '#7d4b26', true);
    winZ(c, -4.75, 1.35, 0.12, 1.20, 0.82, { frame: '#6e3a1e' });
    colLocal(c, -5.58, -12.0, 3.98, 0.98, '#f2f0ea');
  }
  // Cierre completo norte de S4 (portón/cerco alto de reja negra cerrando el fondo entre el anexo de S4 y el tapial de S3 en x = -182.2, z = -391.0..-387.8) + arbustos frondosos!
  {
    bx(g, -182.2, 0, -389.4, 0.08, 0.24, 3.25, '#6e706d');
    for (let pz = -390.9; pz <= -387.9; pz += 0.14) bx(g, -182.2, 0.24, pz, 0.03, 1.78, 0.03, '#1b1e21');
    bx(g, -182.2, 1.98, -389.4, 0.05, 0.05, 3.25, '#1b1e21');
    bx(g, -182.2, 1.05, -389.4, 0.05, 0.04, 3.25, '#1b1e21');
    addCol(-182.35, -391.0, -182.05, -387.8, 2.05);
    addBush(-185.2, -390.0, 1.15, 0.2);
    addBush(-184.0, -389.8, 0.95, 0.2);
  }
  // TAPIAL LATERAL SUR COMPLETO de S4 (z = -378.55, x = -186.6..-176.0, h = 2.08 m) empalmando SIN HUECO con el tapial premoldeado de S5!
  {
    bx(g, -181.3, 0, -378.55, 10.6, 2.08, 0.24, '#ebeae4');
    bx(g, -181.3, 2.08, -378.55, 10.65, 0.08, 0.30, '#d2d0c8');
    addCol(-186.6, -378.7, -176.0, -378.4, 2.15);
  }
  addBush(-185.2, -380.4, 0.72, 0.2);
  addBush(-184.4, -381.4, 0.60, 0.2);
  addTrashBin(-187.8, -385.5, false);
  addBareTree(-188.6, -386.0, 1.2, false, ['#3f6b2a', '#4b7a30']);
  addBareTree(-188.6, -381.0, 1.2, false, ['#3f6b2a', '#4b7a30']);

  // S5 — Tapial premoldeado gris (empalmando exacto con S4 en -378.5) + Portón blanco de chapa (empalmando exacto con galpón L1 en -367.6)
  {
    texBox(g, -186.6, 0, -375.05, 0.16, 2.08, 7.0, precastTex);
    for (const pz of [-378.5, -376.2, -373.9, -371.6]) {
      bx(g, -186.6, 0, pz, 0.26, 2.14, 0.26, '#8d9290');
    }
    // Portón blanco vertical de chapa (z = -371.6..-367.6) con marco superior y cierre exacto al galpón L1
    bx(g, -186.6, 0, -369.6, 0.12, 2.08, 4.1, '#dfe3e6');
    bx(g, -186.6, 2.08, -369.6, 0.18, 0.10, 4.15, '#9ea4a8');
    for (let pz = -371.4; pz < -367.7; pz += 0.22) bx(g, -186.67, 0.04, pz, 0.02, 2.00, 0.03, '#b4bac0');
    // Tapial lateral de cierre norte del patio de S5 hacia el fondo (evita rendijas hacia el pulmón interior)
    bx(g, -181.3, 0, -367.65, 10.6, 2.08, 0.22, '#c8c4bc');
    addCol(-186.8, -378.55, -186.4, -367.55, 2.15);
  }
  addTree(-188.5, -376.5, 1.15, false, ['#4d7a36', '#5c8a40']);
  addTree(-188.5, -370.5, 1.25, false, ['#8fa362', '#7a924b', '#a8b778']); // ligustro variegado
  poles.add(-188.2, 0, -370.2, 0.09, 7.6, 0.09, 0, '#e6e7e3');

  // =========================================================================
  // 9) PULMÓN INTERIOR DE MANZANA (Satélite + Overture: medianeras, quinchos,
  //    galponcitos, patios, pileta de natación azul y arboleda densa)
  // =========================================================================
  // Pileta de natación azul del centro-oeste (detrás de S4, como en el satélite)
  flat.rect(-164.0, -388.0, -156.0, -383.0, 0.076, '#e7e2d7');   // deck / borde perimetral
  flat.rect(-163.2, -387.2, -156.8, -383.8, 0.088, '#2ea3d4');   // agua turquesa
  for (const [px, pz, sx, sz] of [[-160.0, -387.4, 6.8, 0.35], [-160.0, -383.6, 6.8, 0.35], [-163.35, -385.5, 0.35, 3.8], [-156.65, -385.5, 0.35, 3.8]]) {
    bx(g, px, 0.05, pz, sx, 0.14, sz, '#dcd6c8');
  }
  addCol(-164.0, -388.0, -156.0, -383.0, 0.3);
  mapRects.push([-164.0, -388.0, -156.0, -383.0, '#2ea3d4']);

  // Patios interiores y galponcitos/quinchos traseros (Overture + satélite)
  const addRearShed = (x0, z0, x1, z1, h = 2.75, wall = '#e2ddd2', roof = '#9aa0a4') => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    bx(g, cx, 0, cz, w, h, d, wall);
    bx(g, cx, h, cz, w + 0.3, 0.18, d + 0.3, roof);
    addCol(x0, z0, x1, z1, h);
    mapRects.push([x0, z0, x1, z1, wall]);
  };
  flat.rect(-158.0, -412.5, -149.2, -403.5, 0.068, '#b8b3a8');
  addRearShed(-158.0, -409.4, -149.2, -404.2, 2.85, '#e8e3d8', '#a0a6aa');   // galpón detrás de M3
  addRearShed(-154.5, -372.0, -148.5, -366.0, 2.70, '#d8d2c6', '#8d9296');   // galpón detrás de L2/L3
  addRearShed(-134.5, -380.8, -129.2, -373.8, 2.85, '#ddd7cb', '#7c4c39');   // quincho detrás de L4/L5
  flat.rect(-135.5, -382.5, -127.0, -372.5, 0.068, '#bfb8ab');

  // Medianeras divisorias interiores (bajan el ruido visual y ordenan los fondos como en satélite)
  const medWall = (x0, z0, x1, z1, h = 2.05, col = '#c8c0b2') => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.max(w, 0.22), h, Math.max(d, 0.22), col);
    addCol(Math.min(x0, x1) - 0.11, Math.min(z0, z1) - 0.11, Math.max(x0, x1) + 0.11, Math.max(z0, z1) + 0.11, h);
  };
  medWall(-170.0, -391.2, -135.5, -391.2, 2.15, '#eae8e2');
  medWall(-135.5, -392.0, -120.5, -392.0, 2.1, '#a9745d');
  medWall(-135.6, -391.5, -135.6, -365.5, 2.1, '#c8c0b2');
  medWall(-121.6, -421.5, -121.6, -369.5, 2.1, '#a86b52');
  medWall(-157.8, -391.0, -157.8, -365.5, 2.05, '#b67d66');

  // Arboleda interior de los pulmones de manzana (siguiendo exactamente la foto satelital)
  const interiorTrees = [
    [-168.5, -398.5, 1.35, ['#396327', '#487532']],
    [-165.5, -393.5, 1.45, ['#2f5623', '#3e692c']],
    [-168.0, -384.0, 1.40, ['#345c26', '#467230']],
    [-164.5, -376.5, 1.30, ['#436e2c', '#548038']],
    [-153.0, -393.5, 1.45, ['#315824', '#406b2e']],
    [-147.0, -396.5, 1.35, ['#3e692c', '#4e7a36']],
    [-140.0, -397.5, 1.30, ['#386227', '#497633']],
    [-133.5, -403.5, 1.40, ['#325925', '#426e30']],
    [-128.0, -396.0, 1.25, ['#487431', '#5a873d']],
    [-144.0, -377.0, 1.35, ['#376028', '#487533']],
    [-139.0, -370.5, 1.20, ['#467330', '#58863c']],
    [-125.0, -376.5, 1.25, ['#3b662a', '#4b7834']],
    [-159.5, -415.5, 1.30, ['#5e7d36', '#748e3f']],
    [-176.5, -407.5, 1.15, ['#4a7534', '#5b8740']],
  ];
  for (const [tx, tz, ts, tc] of interiorTrees) addTree(tx, tz, ts, false, tc);

  // Mata de pasto alto / maleza decorativa en baldíos de Monguillot (instanciado, sin sombra)
  for (let k = 0; k < 28; k++) {
    const gx = r(-186.0, -166.0), gz = r(-428.5, -410.5);
    tallGrass.add(gx, 0.04, gz, r(0.7, 1.2), r(0.5, 0.9), r(0.7, 1.2), r(0, 6), pk(['#789042', '#8a9b4c', '#6a8238']));
  }
  for (let k = 0; k < 24; k++) {
    const gx = r(-148.0, -122.0), gz = r(-428.5, -410.5);
    tallGrass.add(gx, 0.04, gz, r(0.7, 1.2), r(0.5, 0.9), r(0.7, 1.2), r(0, 6), pk(['#789042', '#8a9b4c', '#6a8238']));
  }
}
