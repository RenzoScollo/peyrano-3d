// Manzana completa Bv. Lavalle / Santa Fe / Monguillot / Bv. Independencia (sector inner(2, 2))
// Modelada a mano a partir del mapa satelital y todas las fotos de Street View de los 4 frentes:
// · Esquina Monguillot y Bv. Independencia: quinta con casa blanca de zócalo de piedra y techo inclinado de tejas naranja,
//   cochera lateral, volumen trasero/quincho con dos chimeneas blancas, pileta rectangular al oeste y cerco vivo alto de fotinia.
// · Monguillot (centro a Santa Fe) + Santa Fe (norte a sur): alambrado perimetral olímpico, 3 esquinas con empalizada rústica
//   de tronquitos verticales y cortaderas, cuadrícula ordenada de arbolitos frutales y franja de pasto con árboles en vereda verde.
// · Bv. Independencia y Bv. Lavalle (suroeste): potrero/campito abierto sin alambrado con canchita de fútbol (2 arcos blancos)
//   y arbolado perimetral + postes eléctricos y nomencladores. Cero autos, bicis, personas ni animales.

export function buildLavalleSfMongInd(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, poleIn, flat, lam, signIn,
    addCol, addColOBB, addTree, addBush,
    trunks, crowns, pineCrowns, poles, trims, tallGrass,
    mapRects, mapLabels, plazaRects,
  } = ctx;

  // Excluir casas, tapiales, medianeras y dosel automático en toda la manzana (2, 2)
  plazaRects.push([-283.0, -430.5, -202.5, -349.5]);

  // RNG determinista propio (todos los jugadores ven lo mismo en multijugador)
  let seed = 0x4c534d49;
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
  // 1) TEXTURAS PROCEDURALES CACHEADAS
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
  const texBox = (parent, x, y0, z, sx, sy, sz, map, col = 0xffffff, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), lam({ map, color: col }));
    m.position.set(x, y0 + sy / 2, z);
    if (rx) m.rotation.x = rx;
    if (rz) m.rotation.z = rz;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Piedra laja beige del frente y zócalo de la casa quinta
  const lajaTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#a88c66';
    cx.fillRect(0, 0, w, h);
    const cols = ['#c8b08a', '#b6976e', '#d6c19f', '#9c7e57', '#be9f77'];
    let s2 = 733;
    const rr = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    for (let row = 0; row < 10; row++) {
      let px = -6;
      const py = row * 13;
      while (px < w) {
        const bw = 18 + Math.floor(rr() * 20);
        cx.fillStyle = cols[Math.floor(rr() * cols.length)];
        cx.fillRect(px + 1, py + 1, bw - 2, 11);
        px += bw;
      }
    }
  }, 3, 2);

  // Tejas coloniales naranja/terracota
  const tejaTex = makeTex(128, 128, (cx, w, h) => {
    cx.fillStyle = '#b94e28';
    cx.fillRect(0, 0, w, h);
    const cols = ['#c85a30', '#b14823', '#d46b40', '#9f3e1e'];
    for (let py = 0; py < h; py += 16) {
      for (let px = 0; px < w; px += 12) {
        cx.fillStyle = cols[((px / 12) + (py / 16)) % cols.length];
        cx.fillRect(px + 1, py + 1, 10, 14);
      }
      cx.fillStyle = 'rgba(55, 18, 8, 0.36)';
      cx.fillRect(0, py + 14, w, 2);
    }
  }, 5, 4);

  // =========================================================================
  // 2) SUELOS PLANOS, VEREDAS VERDES DE CÉSPED Y ENTRADA DE QUINTA
  // =========================================================================
  flat.rect(-282.5, -429.5, -203.0, -350.5, 0.048, '#65883d');       // base pasto interior manzana
  flat.rect(-282.0, -429.5, -242.0, -398.5, 0.056, '#5a8235');       // jardín casa quinta
  flat.rect(-242.0, -429.5, -203.0, -398.5, 0.056, '#6a8e40');       // monte de frutales sobre Monguillot
  flat.rect(-231.0, -398.5, -203.0, -350.5, 0.056, '#688c3e');       // franja cercada sobre Santa Fe
  flat.rect(-282.0, -398.5, -231.0, -350.5, 0.056, '#6d8b44');       // potrero abierto
  flat.rect(-269.0, -394.5, -253.0, -358.0, 0.062, '#78904a');       // canchita de fútbol (desgaste parejo)

  // Veredas verdes (sin baldosas) + bordes hacia las 4 calles
  flat.rect(-203.0, -431.5, -199.54, -349.5, 0.215, '#66893e');      // vereda verde Santa Fe al ras del cordón
  flat.rect(-282.5, -432.95, -199.54, -429.5, 0.005, '#6c8a43');     // vereda verde Monguillot
  flat.rect(-284.0, -431.5, -282.0, -348.55, 0.005, '#6c8a43');      // vereda verde Bv. Independencia
  flat.rect(-284.0, -350.5, -199.54, -348.55, 0.005, '#6c8a43');     // vereda verde Bv. Lavalle

  // Entrada adoquinada terracota + acceso peatonal de la quinta sobre Monguillot
  flat.rect(-265.2, -432.85, -249.6, -429.5, 0.011, '#a27459');
  flat.rect(-264.6, -429.5, -250.2, -422.2, 0.068, '#ac7d62');
  flat.rect(-263.4, -422.2, -257.6, -417.0, 0.068, '#b5ac9c');       // acceso a la cochera

  // Cordones bajos de hormigón sobre Monguillot y Bv. Lavalle + boca de tormenta esquina Sta. Fe & Monguillot
  trims.add(-242.5, -0.02, -432.92, 81.5, 0.14, 0.14, 0, '#c2bdb3');
  trims.add(-242.5, -0.02, -348.62, 81.5, 0.14, 0.14, 0, '#c2bdb3');
  // Cordón amarillo en la esquina curva de Santa Fe y Bv. Lavalle
  trims.add(-201.4, -0.02, -348.62, 3.6, 0.16, 0.14, 0, '#d4a51f');
  trims.add(-199.55, -0.02, -350.4, 0.14, 0.16, 3.6, 0, '#d4a51f');
  // Boca de tormenta (tapa verde/gris + abertura al cordón) en esquina Sta. Fe & Monguillot
  bx(g, -201.4, 0.08, -431.9, 1.35, 0.14, 1.15, '#c4bfb4');
  bx(g, -201.4, 0.222, -431.9, 0.85, 0.015, 0.65, '#465848');
  bx(g, -201.4, 0.02, -432.5, 1.05, 0.10, 0.12, '#1f2225');

  // =========================================================================
  // 3) HELPERS DE CERCO VIVO, ALAMBRADO, EMPALIZADAS Y ÁRBOLES
  // =========================================================================
  const FOL_VERDE = ['#39592b', '#416431', '#314f25', '#476b35'];
  const FOL_ROJO = ['#6d362b', '#7a3f32', '#5b3027', '#4e592d'];

  // Cerco vivo alto y tupido de fotinia (follaje denso + puntas rojizas + alambrado + colisión)
  const addFotiniaHedge = (pts, h = 2.05) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
      const len = Math.hypot(bx2 - ax, bz2 - az);
      if (len < 0.3) continue;
      const ry = Math.atan2(-(bz2 - az), bx2 - ax);
      const mx = (ax + bx2) / 2, mz = (az + bz2) / 2;
      // Cuerpo tupido del cerco + franja superior de brotes nuevos rojizos
      trims.add(mx, 0.08, mz, len, h * 0.82, 0.56, ry, pk(FOL_VERDE));
      trims.add(mx, 0.08 + h * 0.78, mz, len + 0.06, h * 0.24, 0.60, ry, '#69342a');
      // Postes de madera exteriores cada ~3.5 m
      const np = Math.max(1, Math.round(len / 3.5));
      for (let k = 0; k <= np; k++) {
        const t = k / np;
        const px = ax + (bx2 - ax) * t, pz = az + (bz2 - az) * t;
        poles.add(px, 0, pz, 0.10, h * 0.88, 0.10, 0, '#625342');
      }
      // Hojas redondeadas superiores (instanciadas en crowns) para aspecto orgánico natural
      const nc = Math.max(2, Math.round(len / 1.35));
      for (let k = 0; k < nc; k++) {
        const t = (k + 0.5) / nc;
        const px = ax + (bx2 - ax) * t + r(-0.12, 0.12);
        const pz = az + (bz2 - az) * t + r(-0.12, 0.12);
        crowns.add(px, h * 0.88, pz, r(0.38, 0.52), r(0.28, 0.40), r(0.38, 0.52), r(0, 6), pk(FOL_ROJO));
      }
      addColOBB(mx, mz, len / 2, 0.34, ry, h);
    }
  };

  // Alambrado olímpico/tejido con postes de madera y hilos tensados
  const addChainFence = (pts, h = 1.55, step = 3.8) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
      const len = Math.hypot(bx2 - ax, bz2 - az);
      if (len < 0.25) continue;
      const n = Math.max(1, Math.round(len / step));
      const ry = Math.atan2(-(bz2 - az), bx2 - ax);
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const px = ax + (bx2 - ax) * t, pz = az + (bz2 - az) * t;
        const thick = (k === 0 || k === n) ? 0.13 : 0.095;
        poles.add(px, 0, pz, thick, h, thick, 0, '#625241');
      }
      const mx = (ax + bx2) / 2, mz = (az + bz2) / 2;
      for (const wy of [0.28, 0.62, 0.96, 1.30, 1.52]) {
        trims.add(mx, wy, mz, len, 0.024, 0.024, ry, '#8d9399');
      }
      addColOBB(mx, mz, len / 2, 0.14, ry, h);
    }
  };

  // Esquina rústica de tronquitos verticales con puntal diagonal
  const addRusticCorner = (cx, cz, armA, armB, braceDir = [1, 1], h = 1.65) => {
    const drawArm = (dx, dz, L) => {
      const n = Math.max(4, Math.round(L / 0.18));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const px = cx + dx * t * L, pz = cz + dz * t * L;
        const ph = h + r(-0.08, 0.06);
        poles.add(px, 0, pz, 0.13, ph, 0.13, r(0, 0.4), pk(['#6a5b4a', '#5b4d3e', '#746452']));
      }
      addColOBB(cx + dx * L * 0.5, cz + dz * L * 0.5, L * 0.5 + 0.1, 0.16, Math.atan2(-dz, dx), h);
    };
    drawArm(armA[0], armA[1], armA[2]);
    drawArm(armB[0], armB[1], armB[2]);
    if (braceDir) {
      const [bx2, bz2] = braceDir;
      poleIn(g, [cx + bx2 * 0.1, h * 0.68, cz + bz2 * 0.1], [cx + bx2 * 1.45, 0.02, cz + bz2 * 1.45], 0.055, '#594a3b');
    }
  };

  // Cortadera / cola de zorro (matas densas con penachos altos crema)
  const addCortadera = (cx, cz, sc = 1) => {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + r(0, 0.5), d = r(0.1, 0.55) * sc;
      crowns.add(cx + Math.cos(a) * d, 0.48 * sc, cz + Math.sin(a) * d, 0.52 * sc, 0.48 * sc, 0.52 * sc, r(0, 6), pk(['#5d6e3e', '#6f7e48', '#4f6034']));
    }
    for (let k = 0; k < 10; k++) {
      const a = r(0, Math.PI * 2), d = r(0.08, 0.55) * sc;
      const px = cx + Math.cos(a) * d, pz = cz + Math.sin(a) * d;
      const h = r(1.3, 2.05) * sc;
      tallGrass.add(px, 0.05, pz, 0.42 * sc, h, 0.42 * sc, r(0, 6), '#c9c19f');
    }
  };

  // Árbol de vereda con ramas y copa frondosa verde
  const addWinterTree = (x, z, s = 1.0, withLeaves = true, lean = 0, ry = 0) => {
    trunks.add(x, 0, z, 0.34 * s, 2.35 * s, 0.34 * s, ry, '#695747', lean, 0);
    addCol(x - 0.18 * s, z - 0.18 * s, x + 0.18 * s, z + 0.18 * s);
    const colB = '#5d4e40';
    for (let k = 0; k < 5; k++) {
      const a = ry + (k / 5) * Math.PI * 2 + r(-0.2, 0.2);
      const bx2 = x + Math.cos(a) * 1.05 * s, bz2 = z + Math.sin(a) * 1.05 * s;
      poles.add((x + bx2) / 2, 2.2 * s, (z + bz2) / 2, 0.09 * s, 2.4 * s, 0.09 * s, -a, colB, 0.58, 0);
      poles.add(bx2, 3.65 * s, bz2, 0.055 * s, 1.55 * s, 0.055 * s, -a + 0.35, colB, 0.42, 0);
    }
    if (withLeaves) {
      const cols = ['#487030', '#588238', '#3d6328', '#669042', '#4f7a34'];
      crowns.add(x, 3.85 * s, z, 2.05 * s, 1.65 * s, 2.05 * s, ry, pk(cols));
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + ry;
        crowns.add(x + Math.cos(a) * 0.95 * s, 3.45 * s, z + Math.sin(a) * 0.95 * s, 1.35 * s, 1.15 * s, 1.35 * s, ry + k, pk(cols));
      }
      crowns.add(x, 4.65 * s, z, 1.3 * s, 1.05 * s, 1.3 * s, ry + 0.7, pk(cols));
    }
  };

  // Arbolito frutal de monte ordenado (bajo, copa frondosa verde)
  const addFruitTree = (x, z, s = 1, denseGreen = false) => {
    const h = 1.35 * s;
    trunks.add(x, 0, z, 0.16 * s, h, 0.16 * s, r(0, 6), '#6b5743');
    if (denseGreen) {
      crowns.add(x, h + 0.65 * s, z, 1.15 * s, 0.95 * s, 1.15 * s, r(0, 6), '#436e2c');
      crowns.add(x + 0.3 * s, h + 0.9 * s, z - 0.2 * s, 0.78 * s, 0.7 * s, 0.78 * s, r(0, 6), '#527e35');
    } else {
      const cols = ['#4c7830', '#5c8a3b', '#3f6a29', '#679443'];
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + r(-0.3, 0.3);
        poles.add(x + Math.cos(a) * 0.38 * s, h + 0.35 * s, z + Math.sin(a) * 0.38 * s, 0.055 * s, 1.15 * s, 0.055 * s, -a, '#68523d', 0.65, 0);
      }
      crowns.add(x, h + 0.85 * s, z, 1.1 * s, 0.85 * s, 1.1 * s, r(0, 6), pk(cols));
    }
    addCol(x - 0.22 * s, z - 0.22 * s, x + 0.22 * s, z + 0.22 * s);
  };

  // =========================================================================
  // 4) ZONA 1 — CASA QUINTA ESQUINA MONGUILLOT & BV. INDEPENDENCIA
  // =========================================================================
  // Esquina rústica NW (tablas de madera) + cerco vivo alto de fotinia
  addRusticCorner(-281.2, -429.2, [1, 0, 1.4], [0, 1, 1.2], null, 2.05);
  addFotiniaHedge([
    [-279.8, -429.2], [-263.5, -429.2],
  ], 2.05);
  addFotiniaHedge([
    [-281.2, -428.0], [-281.2, -398.5], [-231.0, -398.5],
  ], 2.05);
  // Tapial blanco/gris este de la quinta (separa la casa del monte de frutales)
  bx(g, -242.0, 0, -413.8, 0.28, 2.05, 30.8, '#cac8c0');
  addCol(-242.2, -429.2, -241.8, -398.4);

  // Frente de la casa sobre Monguillot (x: -263.5 .. -242.0, z = -429.2)
  // Pilar izquierdo (-263.3, con farolito) + Pilar central (-257.4) + Pilar derecho (-249.6) + remate (-242.2)
  bx(g, -263.3, 0, -429.15, 0.56, 2.05, 0.56, '#f2efe8');
  bx(g, -263.3, 2.05, -429.15, 0.64, 0.12, 0.64, '#dfd8cb');
  // Farolito negro sobre pilar izquierdo del portón
  bx(g, -263.3, 2.17, -429.15, 0.26, 0.34, 0.26, '#23262a');
  bx(g, -263.3, 2.24, -429.15, 0.18, 0.18, 0.28, '#fff0c4');
  bx(g, -257.4, 0, -429.15, 0.48, 2.02, 0.48, '#f2efe8');
  bx(g, -249.6, 0, -429.15, 0.44, 1.98, 0.44, '#f2efe8');
  bx(g, -242.3, 0, -429.15, 0.44, 1.98, 0.44, '#f2efe8');

  // Portón vehicular doble negro con arcos (-263.0 .. -257.7)
  {
    const px = -260.35, pz = -429.15, pw = 5.3;
    bx(g, px, 0.04, pz, pw, 0.08, 0.06, '#22252a');
    bx(g, px, 0.92, pz, pw, 0.06, 0.06, '#22252a');
    bx(g, px, 1.56, pz, pw, 0.06, 0.06, '#22252a');
    for (let k = 0; k <= 24; k++) {
      const bx2 = px - pw / 2 + (pw * k) / 24;
      const u = ((k % 12) - 6) / 6;
      const arcH = 1.62 + 0.34 * (1 - u * u);
      bx(g, bx2, 0.04, pz, 0.032, arcH, 0.035, '#1e2125');
    }
    bx(g, px, 0.08, pz, pw - 0.1, 0.78, 0.02, '#2d3136');   // chapa baja oscura
    addCol(px - pw / 2, pz - 0.2, px + pw / 2, pz + 0.2);
  }

  // Murete bajo de piedra laja + reja negra + puertita peatonal (-257.4 .. -242.4)
  texBox(g, -249.9, 0, -429.15, 14.8, 0.56, 0.26, lajaTex, 0xffffff);
  bx(g, -249.9, 0.56, -429.15, 14.8, 0.08, 0.32, '#d8d0c2');
  for (let kx = -257.1; kx <= -242.6; kx += 0.22) {
    bx(g, kx, 0.64, -429.15, 0.03, 1.24, 0.03, '#22252a');
  }
  bx(g, -249.9, 1.78, -429.15, 14.8, 0.04, 0.04, '#22252a');
  addCol(-257.4, -429.35, -242.2, -428.95);

  // Canasto de basura negro en la vereda de Monguillot
  poles.add(-251.5, 0, -431.4, 0.06, 0.92, 0.06, 0, '#1f2226');
  bx(g, -251.5, 0.85, -431.4, 0.54, 0.36, 0.38, '#23272c');
  bx(g, -251.5, 0.92, -431.4, 0.42, 0.22, 0.28, '#dcdad0');
  addCol(-251.8, -431.7, -251.2, -431.1);

  // CASA PRINCIPAL DE LA QUINTA (x: -263.5 .. -245.5, z: -424.5 .. -412.5)
  // Cuerpo principal blanco + zócalo laja beige + techo inclinado a un agua de tejas naranja
  bx(g, -254.2, 0, -420.5, 8.8, 3.05, 6.8, '#f3f1ea');
  texBox(g, -254.2, 0, -423.94, 8.84, 0.85, 0.08, lajaTex);   // zócalo frente a Monguillot
  bx(g, -255.8, 0.85, -423.95, 1.1, 2.05, 0.06, '#eceae2');    // puerta blanca entrada
  bx(g, -255.8, 1.55, -423.98, 0.55, 0.85, 0.04, '#33424c');
  for (const wx of [-253.2, -251.2]) {
    bx(g, wx, 1.05, -423.95, 1.25, 1.1, 0.06, '#e8e5dc');
    bx(g, wx, 1.10, -423.98, 1.12, 0.96, 0.04, '#2d3b45');
  }
  // Remate triangular blanco arriba del cuerpo principal (techo sube hacia +X / izquierda vista desde calle)
  {
    const shape = new THREE.Shape();
    shape.moveTo(-4.4, 3.05);
    shape.lineTo(4.4, 3.05);
    shape.lineTo(4.4, 4.65);
    shape.closePath();
    const ext = new THREE.ExtrudeGeometry(shape, { depth: 6.8, bevelEnabled: false });
    ext.translate(0, 0, -3.4);
    const gm = new THREE.Mesh(ext, lam({ color: '#f3f1ea' }));
    gm.position.set(-254.2, 0, -420.5);
    gm.castShadow = true; gm.receiveShadow = true;
    g.add(gm);
  }
  // Faldón inclinado de tejas naranja subiendo hacia el este (+X) + cumbrera + cenefa
  const roofAng = Math.atan2(1.6, 8.8);
  const roofLen = Math.hypot(8.8, 1.6) + 0.7;
  texBox(g, -254.2, 3.72, -420.5, roofLen, 0.16, 7.3, tejaTex, 0xffffff, 0, roofAng);
  bx(g, -254.2, 3.68, -424.12, roofLen, 0.14, 0.12, '#c86036', 0, roofAng);
  // Chimenea negra metálica + antena parabólica pequeña
  cylIn(g, -253.6, 4.65, -421.8, 0.14, 1.2, '#222428');
  bx(g, -253.6, 5.22, -421.8, 0.36, 0.08, 0.36, '#2a2d32');
  poleIn(g, [-255.2, 3.7, -420.6], [-255.2, 4.4, -420.6], 0.04, '#888d92');
  bx(g, -255.1, 4.35, -420.7, 0.55, 0.45, 0.10, '#cfd4d8', 0.35, 0);

  // Ala derecha vista desde Monguillot (-X): cochera cubierta + galería abierta
  bx(g, -260.8, 0, -420.5, 4.4, 2.75, 6.2, '#e6e3da');
  bx(g, -260.8, 0.05, -423.62, 3.8, 2.25, 0.08, '#1e262e');   // vano cochera sombreado
  texBox(g, -260.8, 2.74, -420.5, 4.8, 0.16, 6.6, tejaTex, 0xffffff, 0, 0.10);

  // Ala izquierda vista desde Monguillot (+X): cuerpo bajo de tejas con ventana enrejada
  bx(g, -247.5, 0, -421.2, 4.4, 2.75, 5.2, '#f3f1ea');
  texBox(g, -247.5, 0, -423.82, 4.42, 0.85, 0.06, lajaTex);
  bx(g, -247.5, 1.12, -423.84, 1.4, 1.05, 0.06, '#e8e5dc');
  bx(g, -247.5, 1.17, -423.87, 1.25, 0.92, 0.04, '#2d3b45');
  for (let gx = -248.05; gx <= -246.95; gx += 0.18) bx(g, gx, 1.17, -423.91, 0.02, 0.92, 0.02, '#22252a');
  texBox(g, -247.5, 2.76, -421.2, 4.8, 0.18, 5.6, tejaTex, 0xffffff, 0.12, 0);

  // Volumen posterior más alto (quincho blanco + 2 chimeneas blancas rectangulares visibles desde calle)
  bx(g, -254.0, 0, -413.2, 10.6, 4.15, 5.2, '#f2efe8');
  bx(g, -254.0, 4.15, -413.2, 10.8, 0.22, 5.4, '#e2dfd6');
  bx(g, -249.8, 4.15, -411.8, 0.95, 1.85, 0.72, '#f4f2ec');   // chimenea grande quincho
  bx(g, -255.8, 4.15, -411.6, 0.72, 1.45, 0.62, '#f4f2ec');
  addCol(-263.2, -424.1, -245.1, -410.4);

  // PILETA RECTANGULAR CON SOLÁRIUM (oeste de la casa, detrás del cerco vivo)
  flat.rect(-277.8, -418.2, -267.8, -405.8, 0.066, '#dfd9cb');   // solárium claro
  bx(g, -272.8, 0.05, -412.0, 4.6, 0.08, 8.4, '#ebe5d8');        // borde atérmico
  bx(g, -272.8, 0.09, -412.0, 3.8, 0.06, 7.6, '#39a3db');        // espejo de agua celeste

  // =========================================================================
  // 5) ZONA 2 — MONTE DE FRUTALES + FRANJA CERCADA DE SANTA FE
  // =========================================================================
  // Alambrado olímpico desde fin del muro quinta por Monguillot -> Santa Fe -> Lavalle -> divisoria interior
  addChainFence([
    [-241.8, -429.2], [-204.4, -429.2],
  ], 1.55, 3.8);
  addChainFence([
    [-203.2, -427.8], [-203.2, -352.0],
  ], 1.55, 3.8);
  addChainFence([
    [-204.5, -350.6], [-229.8, -350.6],
  ], 1.55, 3.8);
  addChainFence([
    [-231.0, -352.0], [-231.0, -398.5],
  ], 1.55, 3.8);

  // 3 esquinas con empalizada rústica de tronquitos verticales + puntales diagonales
  addRusticCorner(-203.2, -429.2, [-1, 0, 1.35], [0, 1, 1.35], [-1, 1], 1.68);   // Santa Fe & Monguillot
  addRusticCorner(-203.2, -350.6, [-1, 0, 1.35], [0, -1, 1.35], [-1, -1], 1.65); // Santa Fe & Bv. Lavalle
  addRusticCorner(-231.0, -350.6, [1, 0, 1.35], [0, -1, 1.35], [1, -1], 1.65);   // Divisoria potrero en Bv. Lavalle

  // Cortaderas en las esquinas de Santa Fe (bien visibles en fotos de Sta. Fe y Monguillot)
  addCortadera(-204.7, -427.5, 1.25);
  addCortadera(-205.2, -352.2, 0.85);

  // Arbolito frondoso verde junto al muro de la quinta (visible en Monguillot 4 y 5)
  addFruitTree(-239.2, -423.8, 1.45, true);

  // Cuadrícula ordenada de ~24 frutales jóvenes en el monte norte (Monguillot & Santa Fe)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const fx = -236.5 + col * 5.2 + r(-0.35, 0.35);
      const fz = -424.5 + row * 5.2 + r(-0.35, 0.35);
      addFruitTree(fx, fz, r(0.88, 1.15), false);
    }
  }

  // Arbustos y arbolitos en la franja media / sur sobre Santa Fe (según satélite y Sta. Fe 4-7)
  addBush(-215.5, -403.5, 1.15);
  addBush(-212.0, -401.0, 0.95);
  addBush(-221.5, -386.5, 1.35);
  for (const [tx, tz, sc] of [[-225.5, -395.5, 0.72], [-217.0, -392.5, 0.65], [-212.5, -394.0, 0.68], [-223.0, -365.5, 0.75]]) {
    addTree(tx, tz, sc, true);
  }

  // =========================================================================
  // 6) ZONA 3 — POTRERO ABIERTO Y CANCHITA DE FÚTBOL
  // =========================================================================
  const addGoal = (gx, gz, rotZ = 0) => {
    const gg = group(gx, gz, rotZ);
    const W2 = 2.3, H = 2.15, D = 0.85, col = '#f1f3f5';
    poleIn(gg, [-W2, 0, 0], [-W2, H, 0], 0.055, col);
    poleIn(gg, [W2, 0, 0], [W2, H, 0], 0.055, col);
    poleIn(gg, [-W2 - 0.04, H, 0], [W2 + 0.04, H, 0], 0.055, col);
    poleIn(gg, [-W2, H, 0], [-W2, H, -D], 0.036, col);
    poleIn(gg, [W2, H, 0], [W2, H, -D], 0.036, col);
    poleIn(gg, [-W2, 0, -D], [-W2, H, -D], 0.036, col);
    poleIn(gg, [W2, 0, -D], [W2, H, -D], 0.036, col);
    poleIn(gg, [-W2, 0, 0], [-W2, 0, -D], 0.036, col);
    poleIn(gg, [W2, 0, 0], [W2, 0, -D], 0.036, col);
    poleIn(gg, [-W2, 0, -D], [W2, 0, -D], 0.036, col);
    addCol(gx - W2 - 0.12, gz - D - 0.1, gx - W2 + 0.12, gz + 0.12);
    addCol(gx + W2 - 0.12, gz - D - 0.1, gx + W2 + 0.12, gz + 0.12);
  };
  addGoal(-261.0, -358.8, Math.PI);   // arco sur (hacia Bv. Lavalle)
  addGoal(-261.0, -392.2, 0);         // arco norte (hacia el cerco)

  // Árbol frondoso grande junto a la esquina interior del potrero y el alambrado divisorio (Bv. Lavalle 1-2)
  addTree(-234.2, -356.5, 0.92, true);
  // Pequeños arbustos aislados al fondo del potrero junto al cerco
  addBush(-276.5, -396.5, 0.85);
  addBush(-247.5, -396.2, 0.95);

  // =========================================================================
  // 7) ARBOLADO PERIMETRAL, POSTES ELÉCTRICOS Y CARTELES DE LOS 4 FRENTES
  // =========================================================================
  // A) Calle Santa Fe (vereda oeste, x ≈ -201.3, de Bv. Lavalle a Monguillot)
  addWinterTree(-201.3, -356.2, 0.88, true, 0.04, 0.4);
  addWinterTree(-201.3, -361.5, 0.96, true, -0.05, 1.6);
  addWinterTree(-201.3, -366.8, 0.92, true, 0.06, 2.5);
  // Tramo medio despejado (solo 1 arbolito chico joven junto a la columna) + grupo frondoso 3 árboles (Sta. Fe 6-11)
  addWinterTree(-201.4, -384.5, 0.98, true, -0.05, 0.8);
  addTree(-201.3, -391.2, 1.05, false);                     // copa verde-claro frondosa (sauce/árbol alto central)
  addWinterTree(-201.4, -397.5, 0.94, true, 0.08, 3.1);
  addWinterTree(-201.4, -404.0, 0.62, true, 0.02, 1.1);    // arbolito chico joven hacia Monguillot

  // B) Calle Monguillot (postes de esquina)
  poles.add(-279.8, 0, -431.4, 0.14, 7.6, 0.14, 0, '#6a5b48');
  poles.add(-277.0, 0, -430.8, 0.13, 6.8, 0.13, 0, '#6a5b48');
  addCol(-280.0, -431.6, -279.6, -431.2);
  addCol(-277.2, -431.0, -276.8, -430.6);

  // Helpers para carteles nomencladores completos estilo Comuna de Peyrano
  const makeStreetNameTex = (street, nL, nR) => makeTex(256, 112, (cx, w, h) => {
    cx.fillStyle = '#183566';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#f2f4f8';
    cx.lineWidth = 5;
    cx.beginPath();
    cx.roundRect(5, 5, w - 10, h - 10, 10);
    cx.stroke();
    cx.fillStyle = '#e5ebf5';
    cx.font = 'bold 13px sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText('COMUNA DE PEYRANO', w / 2, 21);
    cx.fillStyle = '#ffffff';
    cx.font = 'bold 26px sans-serif';
    cx.fillText(street, w / 2, 56);
    cx.font = 'bold 17px sans-serif';
    cx.textAlign = 'left';
    cx.fillText(nL, 18, h - 20);
    cx.textAlign = 'right';
    cx.fillText(nR, w - 18, h - 20);
  });

  const makeArrowTex = (dir) => makeTex(112, 112, (cx, w, h) => {
    cx.fillStyle = '#1b2c44';
    cx.fillRect(0, 0, w, h);
    cx.strokeStyle = '#f2f4f8';
    cx.lineWidth = 5;
    cx.beginPath();
    cx.roundRect(5, 5, w - 10, h - 10, 10);
    cx.stroke();
    cx.fillStyle = '#ffffff';
    cx.save();
    cx.translate(w / 2, h / 2);
    if (dir === 'right') cx.scale(-1, 1);
    cx.beginPath();
    cx.moveTo(-32, 0);
    cx.lineTo(-4, -24);
    cx.lineTo(-4, -10);
    cx.lineTo(30, -10);
    cx.lineTo(30, 10);
    cx.lineTo(-4, 10);
    cx.lineTo(-4, 24);
    cx.closePath();
    cx.fill();
    cx.restore();
  });

  const edgeMat = lam({ color: '#183566' });
  const addPlaqueBox = (x, yCenter, z, w, h, d, frontTex, backTex, ry = 0) => {
    const mats = [
      edgeMat, edgeMat, edgeMat, edgeMat,
      lam({ map: frontTex }),
      lam({ map: backTex }),
    ];
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
    m.position.set(x, yCenter, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  // C) Bv. Independencia (x ≈ -282.8, norte a sur)
  // 5 árboles frente al cerco vivo de la quinta (incluye pino grande + fresnos con copa verde)
  pineCrowns.add(-282.7, 3.2, -424.5, 2.35, 6.2, 2.35, 0.4, '#244225');
  trunks.add(-282.7, 0, -424.5, 0.34, 3.8, 0.34, 0, '#5a4938');
  addCol(-282.92, -424.72, -282.48, -424.28);
  addWinterTree(-282.8, -417.5, 1.12, true, 0.03, 0.9);
  addWinterTree(-282.8, -410.5, 1.06, true, -0.03, 2.0);
  addWinterTree(-282.8, -403.5, 1.02, true, 0.04, 3.1);
  // Cartel nomenclador doble faz + flecha al término del cerco vivo + hilera arbolada frente al potrero
  poles.add(-282.3, 0, -397.8, 0.055, 2.55, 0.055, 0, '#23272e');
  addPlaqueBox(
    -282.3, 2.36, -398.19, 0.72, 0.31, 0.035,
    makeStreetNameTex('Bv. Independencia', '1050', '1000'),
    makeStreetNameTex('Bv. Independencia', '1000', '1050'),
    -Math.PI / 2,
  );
  addPlaqueBox(
    -282.3, 2.36, -397.59, 0.31, 0.31, 0.035,
    makeArrowTex('left'),
    makeArrowTex('right'),
    -Math.PI / 2,
  );
  for (const [iz, sc] of [[-391.5, 1.08], [-384.5, 1.02], [-377.5, 1.15], [-369.5, 1.08], [-361.5, 1.10], [-353.5, 0.98]]) {
    addWinterTree(-282.8, iz, sc, true, r(-0.04, 0.04), r(0, 6));
  }
  // Poste eléctrico + cartel nomenclador completo esquina Bv. Independencia y Bv. Lavalle
  poles.add(-281.5, 0, -352.2, 0.14, 7.6, 0.14, 0, '#6a5b48');
  addCol(-281.7, -352.4, -281.3, -352.0);
  poles.add(-281.0, 0, -351.23, 0.055, 2.72, 0.055, 0, '#23272e');
  bx(g, -281.0, 0, -351.23, 0.11, 0.06, 0.11, '#2a2f37');
  bx(g, -281.0, 2.46, -351.23, 0.09, 0.06, 0.09, '#1f2329');
  bx(g, -281.0, 2.10, -351.23, 0.09, 0.06, 0.09, '#1f2329');
  addPlaqueBox(
    -281.0, 2.48, -351.62, 0.72, 0.31, 0.035,
    makeStreetNameTex('Bv. Independencia', '1050', '1000'),
    makeStreetNameTex('Bv. Independencia', '1000', '1050'),
    -Math.PI / 2,
  );
  addPlaqueBox(
    -281.0, 2.48, -351.02, 0.31, 0.31, 0.035,
    makeArrowTex('left'),
    makeArrowTex('right'),
    -Math.PI / 2,
  );
  addPlaqueBox(
    -281.21, 2.12, -351.23, 0.31, 0.31, 0.035,
    makeArrowTex('left'),
    makeArrowTex('right'),
    0,
  );
  addPlaqueBox(
    -280.61, 2.12, -351.23, 0.68, 0.31, 0.035,
    makeStreetNameTex('Bv. Lavalle', '200', '250'),
    makeStreetNameTex('Bv. Lavalle', '250', '200'),
    0,
  );

  // D) Bv. Lavalle (z ≈ -349.6, de Bv. Independencia hacia Santa Fe)
  // 7 árboles medianos frente al potrero abierto, dejando bajada libre en x ≈ -236
  for (const [lx, sc] of [[-275.5, 0.86], [-269.5, 0.90], [-263.0, 0.96], [-256.5, 0.92], [-249.5, 0.98], [-243.0, 0.94]]) {
    addWinterTree(lx, -349.6, sc, true, r(-0.05, 0.05), r(0, 6));
  }
  // Poste de madera eléctrico en la entrada abierta al potrero (-237.5, -350.0)
  poles.add(-237.5, 0, -350.0, 0.14, 7.6, 0.14, 0, '#6a5b48');
  trims.add(-237.5, 7.35, -350.0, 1.2, 0.08, 0.08, 0, '#5a4c3d');
  addCol(-237.7, -350.2, -237.3, -349.8);
  // 4 árboles frente al alambrado (tramo divisoria -> Santa Fe) + poste en esquina Santa Fe
  for (const [lx, sc] of [[-225.5, 0.96], [-219.5, 0.92], [-213.5, 0.95], [-207.5, 0.90]]) {
    addWinterTree(lx, -349.6, sc, true, r(-0.05, 0.05), r(0, 6));
  }
  poles.add(-205.2, 0, -349.9, 0.14, 7.6, 0.14, 0, '#6a5b48');
  addCol(-205.4, -350.1, -205.0, -349.7);

  // =========================================================================
  // 8) MINIMAPA / MAPA GRANDE
  // =========================================================================
  mapRects.push([-281.2, -429.2, -242.0, -398.5, '#4b7433']);   // quinta
  mapRects.push([-258.5, -424.0, -249.6, -412.5, '#c95c31']);   // techo casa quinta
  mapRects.push([-274.8, -416.2, -270.8, -407.8, '#39a3db']);   // pileta quinta
  mapRects.push([-242.0, -429.2, -203.2, -398.5, '#668b3e']);   // monte frutales
  mapRects.push([-231.0, -398.5, -203.2, -350.6, '#65883c']);   // franja Santa Fe
  mapRects.push([-282.0, -398.5, -231.0, -350.5, '#72904a']);   // potrero / canchita
  mapLabels.push([-256.5, -375.5, 'Canchita']);
}
