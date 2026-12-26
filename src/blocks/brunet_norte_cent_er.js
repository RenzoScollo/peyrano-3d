// Manzana (5,5) — Dr. Brunet lado norte (x = 28.5..89.5, z = -55.5), Entre Ríos lado oeste completo (z = -55.5..-137.0) y esquina Jujuy (x = 72.0..89.5)
// Modelado fiel en 3D real según 20 fotos Street View (cuadra_1..10 + er55_1..10) + satélite (csat_full):
//  Dr. Brunet norte:
//  · BN2 (x = 28.5..42.5): casa/estudio beige-taupe con faldón mansarda gris, balcón 2° piso con techo pizarra, portón y puerta madera miel, vereda roja con guarda blanca
//  · BN3 (x = 42.5..50.2): doble garaje de ladrillo visto oscuro envejecido con portones terracota/salmón y rombos
//  · BN4 (x = 50.2..60.8): chalet blanco de piedra/ladrillo rugoso con 3 aleros escalonados de tejas francesas oscuras, portón y puerta tallados en caoba y vereda roja
//  · BN5 (x = 60.8..68.8): casona histórica descascarada de 2 niveles con puerta turquesa, celosías blancas y pila de ladrillos en la vereda
//  · BN6 (x = 68.8..72.6): pasillo vehicular abierto con 2 huellas de cemento, portón de madera abierto y galponcito blanco al fondo
//  · BN7 (x = 72.6..83.4): casona italiana antigua patinada con pilastras, frontón curvo clásico, 2 copones, mástil, puertas celeste-gris y vereda de césped
//  · BN8 (x = 83.4..89.5 + Entre Ríos z = -55.5..-79.0): casa esquina de ladrillo visto marrón con OCHAVA real a 45°, garaje 4 paneles blancos y tapial/portones blancos
//  Entre Ríos oeste (z = -79.0..-137.0) + Jujuy (x = 72.0..89.5):
//  · ER1 (z = -79.0..-94.5): tapial bajo de ladrillo visto con pilares rematados y reja negra alta de lanzas frente al gran jardín
//  · ER2 (z = -94.5..-104.5): icónico chalet modernista de losa inclinada a dos aguas hasta el suelo, tragaluz, garage y ventanas de 2° piso remetidas y chimenea amarilla alta
//  · ER3 (z = -104.5..-117.5): casa revestida en piedra/travertino crema detrás de reja blanca alta de lanzas + portón blanco acanalado y arbustos podados redondos
//  · ER4 (z = -117.5..-126.2): casa verde petróleo/turquesa gastada con zócalo cerámico, friso gris, 2 ventanales simétricos, puerta blanca y vereda roja
//  · ER5 (z = -126.2..-128.5): patio lateral con murete bajo, tejido, puertita de madera y gran árbol sobre el cordón
//  · ER6 (z = -128.5..-137.0 + Jujuy x = 72.0..89.5): casona antigua oscura patinada con OCHAVA NE real a 45°, portón bordó 3 hojas, puerta caoba alta, molduras clásicas, cartel calle y césped envolvente
export function buildBrunetNorteCentER(ctx) {
  const {
    THREE, addCol, addColOBB, bx, crowns, cylIn, extrudePoly, fillPoly, flat, gableIn, group, lam, mapRects, plazaRects, poleIn, poles, signIn, trunks
  } = ctx;

  const g = group(0, 0);
  const ZB = -55.5;    // línea municipal norte de Dr. Brunet (mira +z; cordón en z = -52.00)
  const XE = 89.5;     // línea municipal oeste de Entre Ríos (mira +x; cordón en x = 93.00)
  const ZJ = -137.0;   // línea municipal sur de Jujuy (mira -z; cordón en z = -140.50)
  plazaRects.push([13.5, ZJ, XE, ZB]);

  const hsh = k => { const s = Math.sin(k * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };
  const arbol = (x, z, s, cols, k) => {
    const th = 3.4 * s, cr = 1.82 * s * (.9 + hsh(k) * .2);
    trunks.add(x, 0, z, .23 * s, th, .23 * s, 0, '#5a4938');
    crowns.add(x, th + cr * .68, z, cr, cr * .84, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * .95 * s, th + cr * 1.05, z + (hsh(k + 9) - .5) * .95 * s, cr * .62, cr * .58, cr * .62, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .18 * s, z - .18 * s, x + .18 * s, z + .18 * s);
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#22262a', step = .14) => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .03, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .03, z, x1 - x0, .03, .03, col);
    for (let x = x0; x <= x1 + .01; x += step) bx(g, x, y0, z, .022, h, .022, col);
  };
  const rejaX = (x, z0, z1, y0, h, col = '#22262a', step = .14) => {
    bx(g, x, y0, (z0 + z1) / 2, .03, .03, z1 - z0, col);
    bx(g, x, y0 + h - .03, (z0 + z1) / 2, .03, .03, z1 - z0, col);
    for (let z = z0; z <= z1 + .01; z += step) bx(g, x, y0, z, .022, h, .022, col);
  };
  // Fachada 3D real con huecos remetidos (dirZ = +1 mira +z, dirZ = -1 mira -z)
  const frontBandZ = (zFront, depth, y0, y1, x0, x1, holes, col, dirZ = 1) => {
    const zc = zFront - dirZ * depth / 2;
    const cols = [];
    for (const h of [...holes].sort((a, b) => a[0] - b[0])) {
      const last = cols[cols.length - 1];
      if (last && h[0] < last.b - .01) { last.a = Math.min(last.a, h[0]); last.b = Math.max(last.b, h[1]); last.ys.push([h[2], h[3]]); }
      else cols.push({ a: h[0], b: h[1], ys: [[h[2], h[3]]] });
    }
    let cur = x0;
    for (const c of cols) {
      if (c.a > cur + .01) bx(g, (cur + c.a) / 2, y0, zc, c.a - cur, y1 - y0, depth, col);
      let cy = y0;
      for (const [hy0, hy1] of c.ys.sort((u, v) => u[0] - v[0])) {
        if (hy0 > cy + .01) bx(g, (c.a + c.b) / 2, cy, zc, c.b - c.a, hy0 - cy, depth, col);
        cy = Math.max(cy, hy1);
      }
      if (y1 > cy + .01) bx(g, (c.a + c.b) / 2, cy, zc, c.b - c.a, y1 - cy, depth, col);
      cur = c.b;
    }
    if (x1 > cur + .01) bx(g, (cur + x1) / 2, y0, zc, x1 - cur, y1 - y0, depth, col);
  };
  // Fachada 3D real sobre eje Z (frente mirando a +x, profundidad hacia -x)
  const frontBandX = (xFront, depth, y0, y1, z0, z1, holes, col) => {
    const xc = xFront - depth / 2;
    const cols = [];
    for (const h of [...holes].sort((a, b) => a[0] - b[0])) {
      const last = cols[cols.length - 1];
      if (last && h[0] < last.b - .01) { last.a = Math.min(last.a, h[0]); last.b = Math.max(last.b, h[1]); last.ys.push([h[2], h[3]]); }
      else cols.push({ a: h[0], b: h[1], ys: [[h[2], h[3]]] });
    }
    let cur = z0;
    for (const c of cols) {
      if (c.a > cur + .01) bx(g, xc, y0, (cur + c.a) / 2, depth, y1 - y0, c.a - cur, col);
      let cy = y0;
      for (const [hy0, hy1] of c.ys.sort((u, v) => u[0] - v[0])) {
        if (hy0 > cy + .01) bx(g, xc, cy, (c.a + c.b) / 2, depth, hy0 - cy, c.b - c.a, col);
        cy = Math.max(cy, hy1);
      }
      if (y1 > cy + .01) bx(g, xc, cy, (c.a + c.b) / 2, depth, y1 - cy, c.b - c.a, col);
      cur = c.b;
    }
    if (z1 > cur + .01) bx(g, xc, y0, (cur + z1) / 2, depth, y1 - y0, z1 - cur, col);
  };

  // ---- Texturas procedurales 512×512 en metros reales (cero estiramiento y cero Z-fighting) ----
  const makeTex = (fn) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    fn(cv.getContext('2d'));
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  };
  const texBrick = (bg, cols, rowH = 22, colW = 64, grime = 0) => makeTex(c => {
    c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += rowH) {
      const off = (Math.floor(y / rowH) % 2) ? colW / 2 : 0;
      for (let x = -colW; x < 512; x += colW) {
        c.fillStyle = cols[Math.floor(hsh(x * 1.9 + y * 3.7) * cols.length)];
        c.fillRect(x + off + 2, y + 2, colW - 4, rowH - 4);
      }
    }
    if (grime > 0) {
      for (let i = 0; i < 60; i++) {
        const gx = hsh(i * 11.3) * 512, gw = 10 + hsh(i * 5.7) * 32;
        const gr = c.createLinearGradient(0, 0, 0, 320);
        gr.addColorStop(0, `rgba(48,46,38,${grime})`); gr.addColorStop(1, 'rgba(48,46,38,0)');
        c.fillStyle = gr; c.fillRect(gx, 0, gw, 320);
      }
    }
  });
  const texDarkBrick  = texBrick('#48403a', ['#6a5c52', '#5c4f46', '#74665b', '#52473f', '#63564c'], 20, 58, .35);
  const texBrownBrick = texBrick('#9c948a', ['#7d5848', '#6f4c3d', '#886252', '#68473a', '#785343'], 22, 62, .08);
  const texWhiteStone = texBrick('#c8c5bc', ['#eceae2', '#e2dfd7', '#f0eee8', '#d9d6ce'], 28, 76, 0);
  const texTravertine = texBrick('#c6c0b0', ['#ded9c8', '#d3cdbc', '#e5e0d0', '#cac4b2'], 30, 80, 0);
  const texRuina = makeTex(c => {
    c.fillStyle = '#9c907c'; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 20) {
      const off = (Math.floor(y / 20) % 2) ? 28 : 0;
      for (let x = -28; x < 512; x += 56) {
        const v = hsh(x * 2.3 + y * 4.1);
        if (v < .52) {
          c.fillStyle = ['#866452', '#755646', '#947460', '#6d5042'][Math.floor(v * 7.6)];
          c.fillRect(x + off + 2, y + 2, 52, 16);
        }
      }
    }
    for (let i = 0; i < 90; i++) {
      c.fillStyle = i % 2 ? 'rgba(176,166,146,0.55)' : 'rgba(92,84,70,0.32)';
      c.fillRect(hsh(i * 17.1) * 512, hsh(i * 29.3) * 512, 24 + hsh(i * 7.3) * 70, 22 + hsh(i * 13.7) * 65);
    }
  });
  const texCasonaPatina = makeTex(c => {
    c.fillStyle = '#e0ded4'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = ['#d0cec4', '#c2c0b6', '#eae8e0', '#b4b2a8'][i % 4];
      c.fillRect(hsh(i * 13.1) * 512, hsh(i * 19.7) * 512, 4 + hsh(i * 7.1) * 12, 4 + hsh(i * 5.3) * 16);
    }
    for (let i = 0; i < 110; i++) {
      const sx = hsh(i * 23.7) * 512, sw = 3 + hsh(i * 11.9) * 14, sh = 140 + hsh(i * 31.1) * 370;
      const gr = c.createLinearGradient(0, 0, 0, sh);
      gr.addColorStop(0, 'rgba(66,68,62,0.44)'); gr.addColorStop(.45, 'rgba(78,80,72,0.24)'); gr.addColorStop(1, 'rgba(78,80,72,0)');
      c.fillStyle = gr; c.fillRect(sx, 0, sw, sh);
    }
  });
  const texDarkPatina = makeTex(c => {
    c.fillStyle = '#7e7970'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2000; i++) {
      c.fillStyle = ['#6c6860', '#8b867d', '#5c5852', '#99948b'][i % 4];
      c.fillRect(hsh(i * 17.3) * 512, hsh(i * 23.1) * 512, 6 + hsh(i * 5.7) * 16, 6 + hsh(i * 7.9) * 20);
    }
    for (let i = 0; i < 80; i++) {
      const sx = hsh(i * 19.3) * 512, sw = 6 + hsh(i * 9.7) * 20;
      const gr = c.createLinearGradient(0, 0, 0, 420);
      gr.addColorStop(0, 'rgba(42,40,36,0.52)'); gr.addColorStop(1, 'rgba(42,40,36,0)');
      c.fillStyle = gr; c.fillRect(sx, 0, sw, 420);
    }
  });
  const texTealWeathered = makeTex(c => {
    c.fillStyle = '#5c7c76'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = ['#51706a', '#688882', '#4c6864', '#72908a'][i % 4];
      c.fillRect(hsh(i * 11.7) * 512, hsh(i * 21.3) * 512, 6 + hsh(i * 6.1) * 14, 6 + hsh(i * 8.3) * 14);
    }
    // Parches descascarados claros típicos de er55_7
    for (let i = 0; i < 14; i++) {
      c.fillStyle = 'rgba(210,204,192,0.72)';
      c.fillRect(hsh(i * 37.1) * 460, 120 + hsh(i * 19.9) * 340, 14 + hsh(i * 7.7) * 24, 24 + hsh(i * 13.3) * 44);
    }
  });
  const texTejasOscuras = makeTex(c => {
    c.fillStyle = '#4e2924'; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      for (let x = 0; x < 512; x += 28) {
        c.fillStyle = ['#7a453b', '#6d3c33', '#854d42', '#64362e'][Math.floor(hsh(x * 3.1 + y * 5.7) * 4)];
        c.fillRect(x + 2, y + 2, 24, 27);
        c.fillStyle = 'rgba(30,14,12,0.42)'; c.fillRect(x + 2, y + 26, 24, 4);
      }
    }
  });
  const texPortonTallado = makeTex(c => {
    c.fillStyle = '#46261a'; c.fillRect(0, 0, 512, 512);
    const cols = 4, rows = 4, cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
      const x = col * cw, y = r * rh;
      c.fillStyle = '#683b28'; c.fillRect(x + 7, y + 7, cw - 14, rh - 14);
      c.fillStyle = '#502c1e'; c.fillRect(x + 17, y + 17, cw - 34, rh - 34);
      c.strokeStyle = '#7c4a34'; c.lineWidth = 5;
      c.strokeRect(x + 14, y + 14, cw - 28, rh - 28);
      c.beginPath(); c.moveTo(x + 26, y + 26); c.lineTo(x + cw - 26, y + rh - 26);
      c.moveTo(x + cw - 26, y + 26); c.lineTo(x + 26, y + rh - 26); c.stroke();
      c.fillStyle = '#8b573e'; c.beginPath(); c.arc(x + cw / 2, y + rh / 2, 9, 0, Math.PI * 2); c.fill();
    }
  });
  const addTexPlane = (parent, w, h, x, y, z, ry, tx, tileW, tileH) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tileW), uv.getY(i) * (h / tileH));
    uv.needsUpdate = true;
    const m = new THREE.Mesh(geo, lam({ map: tx }));
    m.rotation.y = ry; m.position.set(x, y, z); parent.add(m);
  };
  const makeMatScaled = (tx, repX, repY) => {
    const t = tx.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY);
    return lam({ map: t });
  };

  // =========================================================================
  // 1) VEREDAS, PASTO Y ENTRADAS VEHICULARES (CERO Z-FIGHTING!)
  // =========================================================================
  flat.rect(31.5, ZJ, XE, ZB, .065, '#6b9442');
  // Base verde continua de vereda Dr. Brunet + Entre Ríos oeste + Jujuy sur completa hasta Diablito Bar siguiendo los arcos SE y NE
  {
    const arcSE = [], arcNE = [];
    for (let k = 0; k <= 8; k++) {
      const a = (k / 8) * (Math.PI / 2);
      arcSE.push([90.0 + Math.sin(a) * 2.86, -55.0 + Math.cos(a) * 2.86]);
      arcNE.push([90.0 + Math.cos(a) * 2.86, -137.5 - Math.sin(a) * 2.86]);
    }
    fillPoly([
      [16.0, ZB], [16.0, -52.14], ...arcSE, ...arcNE,
      [31.5, -140.36], [31.5, ZJ], [XE, ZJ], [XE, ZB]
    ], .2052, '#6f9a47');
  }
  // Dr. Brunet norte: veredas y entradas vehiculares (BN1..BN8)
  flat.rect(16.0, ZB, 25.0, -54.1, .2074, '#bcb6aa');
  flat.rect(25.0, ZB, 28.5, -52.00, .2082, '#c4bdb0');             // BN1 garaje
  flat.rect(28.5, ZB, 31.8, -52.00, .2084, '#9e625c');             // BN2 garaje miel
  flat.rect(28.5, ZB, 28.72, -52.00, .2088, '#e6e2da');
  flat.rect(31.58, ZB, 31.8, -52.00, .2088, '#e6e2da');
  flat.rect(31.8, ZB, 42.5, -53.85, .2076, '#9e625c');
  flat.rect(31.8, -54.02, 42.5, -53.85, .2080, '#e6e2da');
  flat.rect(36.2, -53.85, 37.3, -52.14, .2078, '#9e625c');
  flat.rect(36.2, -53.85, 36.38, -52.14, .2082, '#e6e2da');
  flat.rect(37.12, -53.85, 37.3, -52.14, .2082, '#e6e2da');
  flat.rect(42.5, ZB, 50.2, -52.00, .2082, '#bdb7ac');             // BN3 doble garaje
  flat.rect(42.7, -53.6, 43.9, -52.3, .2086, '#5c5244');
  flat.rect(49.2, -53.6, 50.1, -52.3, .2086, '#5c5244');
  flat.rect(50.2, ZB, 53.8, -52.00, .2084, '#9a645d');             // BN4 garaje caoba
  flat.rect(53.8, ZB, 60.8, -53.9, .2076, '#9a645d');
  flat.rect(58.8, -53.9, 60.8, -52.14, .2078, '#9a645d');
  flat.rect(60.8, ZB, 68.8, -53.8, .2074, '#aea89c');              // BN5
  flat.rect(68.8, ZB, 72.6, -52.00, .2080, '#b8b0a2');             // BN6 pasillo
  flat.rect(69.55, -73.0, 70.15, ZB, .082, '#c8c3b8');
  flat.rect(71.25, -73.0, 71.85, ZB, .082, '#c8c3b8');
  // BN8 ochava SE + Entre Ríos sur
  flat.rect(83.4, ZB, 86.7, -53.7, .2076, '#c0bab0');
  flat.rect(XE, -69.5, 91.3, -58.3, .2076, '#c0bab0');
  fillPoly([[86.7, ZB], [XE, -58.3], [91.3, -58.3], [91.3, -53.7], [86.7, -53.7]], .2076, '#c0bab0');
  flat.rect(XE, -68.6, 93.00, -65.8, .2082, '#c4bdb0');
  flat.rect(XE, -72.8, 93.00, -69.5, .2082, '#b8a898');
  flat.rect(XE, -79.0, 93.00, -76.0, .2082, '#b8a898');
  // Entre Ríos norte (ER2..ER6): veredas y entradas vehiculares (extendidas hasta el fondo de garage/acceso de ER2 para cero pasto adentro!)
  flat.rect(84.0, -104.2, 93.00, -101.0, .2082, '#c8c0b4');        // ER2 piso y entrada garage chalet A-frame (CAR_OPEN)
  flat.rect(84.0, -101.0, 91.1, -94.5, .2076, '#a46c60');          // ER2 piso porche acceso y veredita rojiza
  flat.rect(91.1, -97.0, 92.86, -95.8, .2076, '#a46c60');          // sendero peatonal ER2
  flat.rect(XE, -113.8, 91.2, -104.5, .2076, '#c2bcb2');           // vereda ER3 frente reja blanca
  flat.rect(XE, -117.5, 93.00, -113.8, .2082, '#c2bcb2');          // entrada portón blanco acanalado ER3 (CAR_OPEN)
  flat.rect(XE, -124.2, 91.2, -117.5, .2076, '#a86b5e');           // vereda rojiza casa verde petróleo ER4
  flat.rect(91.2, -121.4, 92.86, -120.2, .2076, '#a86b5e');        // sendero central ER4
  flat.rect(XE, -131.2, 93.00, -128.4, .2082, '#bfb8ac');          // entrada portón bordó ER6 (CAR_OPEN)
  // Veredas y entradas sobre Jujuy lado sur (x = 80.0..31.5, juj55_1..8)
  flat.rect(71.2, -138.6, 80.0, ZJ, .2074, '#b8aea0');             // J1 vereda baldosas gastadas
  flat.rect(62.4, -138.6, 71.2, ZJ, .2076, '#cec7ba');             // J2 vereda damero claro
  flat.rect(69.6, -140.36, 71.2, -138.6, .2076, '#c6bfb2');        // J2 acceso peatonal al cordón
  flat.rect(54.4, -138.6, 62.4, ZJ, .2074, '#c4bdb0');             // J3 vereda hormigón
  flat.rect(51.4, -140.50, 54.4, ZJ, .2082, '#beb6a8');            // J4 entrada portón gris este (CAR_OPEN)
  flat.rect(46.4, -138.6, 51.4, ZJ, .2074, '#c4bdb0');             // J4 vereda frente a casita de piedra
  flat.rect(48.0, -140.36, 49.4, -138.6, .2076, '#c4bdb0');        // J4 acceso portoncito
  flat.rect(41.5, -140.50, 46.4, ZJ, .2082, '#beb6a8');            // J4 entrada portón gris + portón chapa (CAR_OPEN)
  flat.rect(37.4, -140.50, 41.5, ZJ, .2082, '#c8c1b4');            // J5 entrada peluquería (CAR_OPEN)
  flat.rect(31.5, -138.8, 37.4, ZJ, .2076, '#c4bdb0');             // J5 vereda hasta Diablito Bar

  // =========================================================================
  // 2) BN2 — CASA / ESTUDIO BEIGE-TAUPE CON FALDÓN GRIS Y BALCÓN 2° PISO (x = 28.5..42.5)
  // =========================================================================
  {
    const TAUPE = '#b4a898', MOLD = '#e5dfd4', HONEY = '#d88e24', FALD = '#8d867c';
    bx(g, 35.5, 0, -63.0, 14.0, 4.25, 14.2, TAUPE);
    frontBandZ(ZB, .44, 0, 3.15, 28.5, 42.5, [
      [28.95, 31.65, .04, 2.48], [32.35, 34.75, .86, 2.42],
      [35.35, 37.65, .86, 2.42], [38.45, 39.85, .04, 2.48], [40.35, 42.25, .86, 2.42]
    ], TAUPE);
    {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0); sh.lineTo(.46, 0); sh.lineTo(.46, 1.18); sh.lineTo(.26, 1.18); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 10.72, bevelEnabled: false }), lam({ color: FALD }));
      m.rotation.y = Math.PI / 2; m.position.set(31.8, 3.12, ZB + .38); m.castShadow = m.receiveShadow = true; g.add(m);
    }
    bx(g, 35.5, 3.04, ZB + .19, 14.06, .13, .40, '#9b9388');
    // 2° piso sobre garaje izquierdo (x = 28.5..31.8)
    bx(g, 30.15, 3.55, -57.2, 3.28, 2.25, 3.4, '#d8d2c6');
    bx(g, 30.15, 3.62, -55.48, 2.65, 1.65, .08, '#e8e6de');
    for (let py = 3.74; py <= 5.15; py += .14) bx(g, 30.15, py, -55.43, 2.60, .02, .02, '#c4c2ba');
    bx(g, 30.15, 3.16, ZB + .34, 3.32, .38, .18, FALD);
    bx(g, 28.62, 3.16, ZB + .08, .22, 2.45, .74, FALD);
    bx(g, 31.68, 3.16, ZB + .08, .22, 2.45, .74, FALD);
    bx(g, 30.15, 3.78, ZB + .34, 2.95, .08, .08, '#6c4d3a');
    bx(g, 30.15, 3.60, ZB + .34, 2.95, .05, .05, '#6c4d3a');
    gableIn(g, 30.15, 5.72, -57.4, 3.85, .92, 4.8, '#363c42', 0);
    const frameZ = (xa, xb, ya, yb) => {
      bx(g, (xa + xb) / 2, yb, ZB + .03, xb - xa + .20, .09, .08, MOLD);
      bx(g, (xa + xb) / 2, ya - .09, ZB + .03, xb - xa + .20, .09, .08, MOLD);
      bx(g, xa - .05, ya - .09, ZB + .03, .10, yb - ya + .18, .08, MOLD);
      bx(g, xb + .05, ya - .09, ZB + .03, .10, yb - ya + .18, .08, MOLD);
    };
    frameZ(28.95, 31.65, .04, 2.48); frameZ(32.35, 34.75, .86, 2.42);
    frameZ(35.35, 37.65, .86, 2.42); frameZ(38.45, 39.85, .04, 2.48); frameZ(40.35, 42.25, .86, 2.42);
    bx(g, 30.30, .04, ZB - .26, 2.66, 2.42, .08, HONEY);
    for (let y = .28; y <= 2.30; y += .24) bx(g, 30.30, y, ZB - .21, 2.62, .02, .02, '#a86918');
    bx(g, 30.30, .04, ZB - .21, .03, 2.40, .03, '#8f5610');
    bx(g, 30.18, 1.02, ZB - .18, .04, .46, .04, '#d8dcde');
    bx(g, 33.55, .86, ZB - .24, 2.36, 1.54, .08, '#eae8e0');
    for (let y = .98; y <= 2.34; y += .12) bx(g, 33.55, y, ZB - .19, 2.32, .018, .02, '#c8c6be');
    bx(g, 33.4, .88, ZB - .10, .75, .14, .20, '#8a8278'); crowns.add(33.4, 1.16, ZB - .10, .32, .26, .18, .4, '#4e763a');
    for (const [xa, xb] of [[35.35, 37.65], [40.35, 42.25]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, .86, ZB - .28, w, 1.54, .08, '#364048');
      bx(g, cx, 1.98, ZB - .22, w, .38, .06, '#e6e4dc');
      for (let rx = xa + .24; rx < xb - .1; rx += .38) bx(g, rx, .86, ZB - .20, .025, 1.16, .025, '#252a2e');
      bx(g, cx, .88, ZB - .10, w * .55, .14, .18, '#7a6858'); crowns.add(cx, 1.12, ZB - .10, .38, .22, .16, cx, '#446e32');
    }
    bx(g, 38.98, .04, ZB - .26, 1.02, 2.42, .08, HONEY);
    for (let y = .38; y <= 2.20; y += .34) bx(g, 38.98, y, ZB - .21, .98, .02, .02, '#a86918');
    bx(g, 39.32, .98, ZB - .18, .035, .54, .04, '#d8dcde');
    bx(g, 39.66, .04, ZB - .26, .30, 2.42, .08, '#2b3238');
    bx(g, 38.05, 1.65, ZB + .04, .34, .44, .03, '#f2f1ec');
    for (let k = 0; k < 4; k++) poleIn(g, [34.4 + k * .26, 0, -53.1], [34.4 + k * .26, .38, -53.1], .02, '#3a3e42');
    for (const [dx, dz] of [[-.24, -.18], [.24, -.18], [-.24, .18], [.24, .18]]) poleIn(g, [41.2 + dx, 0, -53.2 + dz], [41.2 + dx, .72, -53.2 + dz], .018, '#3a3e42');
    bx(g, 41.2, .34, -53.2, .52, .38, .40, '#444a4e');
    cylIn(g, 41.15, .54, -53.2, .16, .36, '#d46232');
    addCol(40.9, -53.45, 41.5, -52.95);
    poles.add(42.4, 0, -55.0, .16, 7.6, .16, 0, '#6e5c4a'); addCol(42.25, -55.15, 42.55, -54.85);
    arbol(31.9, -53.0, 1.05, ['#4c7832', '#5b863b'], 11);
    arbol(39.8, -53.0, 1.18, ['#426e2b', '#527f35'], 12);
    addCol(28.5, -70.0, 42.5, ZB);
    mapRects.push([28.5, -70.0, 42.5, ZB, TAUPE]);
  }

  // =========================================================================
  // 3) BN3 — DOBLE GARAJE DE LADRILLO VISTO OSCURO ENVEJECIDO (x = 42.5..50.2)
  // =========================================================================
  {
    const DBR = '#5f5249', GATE = '#a66e60';
    bx(g, 46.35, 0, -63.0, 7.7, 4.25, 14.2, DBR);
    frontBandZ(ZB, .44, 0, 4.25, 42.5, 50.2, [
      [43.25, 45.95, .04, 2.52], [46.90, 49.75, .04, 2.72]
    ], DBR);
    addTexPlane(g, 7.7, 1.50, 46.35, 3.48, ZB + .025, 0, texDarkBrick, 2.2, 2.2);
    addTexPlane(g, .75, 2.72, 42.875, 1.36, ZB + .025, 0, texDarkBrick, 2.2, 2.2);
    addTexPlane(g, .95, 2.72, 46.425, 1.36, ZB + .025, 0, texDarkBrick, 2.2, 2.2);
    addTexPlane(g, .45, 2.72, 49.975, 1.36, ZB + .025, 0, texDarkBrick, 2.2, 2.2);
    bx(g, 44.60, .04, ZB - .24, 2.66, 2.46, .08, GATE);
    bx(g, 44.60, 2.12, ZB - .19, 2.62, .36, .04, '#363434');
    for (let rx = 43.45; rx <= 45.75; rx += .32) {
      bx(g, rx, 2.15, ZB - .16, .03, .30, .03, '#c8c0b6', 0, .65);
      bx(g, rx, 2.15, ZB - .16, .03, .30, .03, '#c8c0b6', 0, -.65);
    }
    for (const gx of [44.15, 45.05]) bx(g, gx, .06, ZB - .19, .03, 2.08, .03, '#7c4e42');
    bx(g, 48.32, .04, ZB - .24, 2.82, 2.66, .08, GATE);
    bx(g, 48.32, .06, ZB - .19, .03, 2.62, .03, '#7c4e42');
    bx(g, 48.32, 2.45, ZB - .18, .18, .18, .04, '#e6e2da', 0, Math.PI / 4);
    arbol(43.2, -53.0, 1.28, ['#3d6b29', '#4d7a34'], 13);
    arbol(49.6, -53.0, 1.15, ['#487530', '#58843a'], 14);
    addCol(42.5, -70.0, 50.2, ZB);
    mapRects.push([42.5, -70.0, 50.2, ZB, DBR]);
  }

  // =========================================================================
  // 4) BN4 — CHALET BLANCO CON TEJAS FRANCESAS OSCURAS Y PORTÓN TALLADO CAOBA (x = 50.2..60.8)
  // =========================================================================
  {
    const WST = '#e6e3da', TILE = '#724036';
    bx(g, 55.5, 0, -63.0, 10.6, 5.15, 14.2, WST);
    frontBandZ(ZB, .48, 0, 3.55, 50.2, 60.8, [
      [50.85, 53.55, .04, 2.48], [54.85, 57.05, .94, 2.38],
      [57.85, 59.55, .66, 2.38], [59.80, 60.62, .04, 2.48]
    ], WST);
    addTexPlane(g, 10.6, 1.05, 55.5, 3.02, ZB + .025, 0, texWhiteStone, 2.2, 2.2);
    addTexPlane(g, 1.30, 2.48, 54.20, 1.24, ZB + .025, 0, texWhiteStone, 2.2, 2.2);
    addTexPlane(g, 2.20, .94, 55.95, .47, ZB + .025, 0, texWhiteStone, 2.2, 2.2);
    addTexPlane(g, .80, 2.48, 57.45, 1.24, ZB + .025, 0, texWhiteStone, 2.2, 2.2);
    const tileSlope = (cx, w, yBot, yTop, zBack, zFront) => {
      const dz = zFront - zBack, dy = yTop - yBot, len = Math.hypot(dz, dy), ang = Math.atan2(dy, dz);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, .14, len), makeMatScaled(texTejasOscuras, w / 1.4, len / 1.4));
      m.position.set(cx, (yBot + yTop) / 2, (zBack + zFront) / 2);
      m.rotation.x = ang; m.castShadow = m.receiveShadow = true; g.add(m);
      bx(g, cx, yBot - .06, zFront - .04, w + .06, .14, .10, '#5a322a');
    };
    tileSlope(52.10, 3.85, 2.95, 4.62, -57.2, ZB + .50);
    tileSlope(55.80, 3.65, 3.40, 4.62, -57.0, ZB + .34);
    tileSlope(59.20, 3.25, 2.92, 4.08, -57.2, ZB + .44);
    { const pm = new THREE.Mesh(new THREE.BoxGeometry(2.66, 2.42, .08), lam({ map: texPortonTallado })); pm.position.set(52.20, 1.25, ZB - .28); g.add(pm); }
    crowns.add(50.72, .95, ZB - .05, .20, .82, .18, .2, '#3d632a');
    crowns.add(53.68, .85, ZB - .05, .20, .72, .18, .9, '#3d632a');
    bx(g, 53.72, 2.24, ZB + .08, .14, .24, .14, '#1e2022');
    bx(g, 55.95, .94, ZB - .24, 2.16, 1.42, .08, '#5a3524');
    for (let wy = 1.02; wy <= 2.30; wy += .10) bx(g, 55.95, wy, ZB - .19, 2.12, .02, .02, '#3d2216');
    bx(g, 58.70, 0, ZB + .12, 1.85, .48, .42, WST); addCol(57.75, ZB, 59.65, ZB + .35);
    bx(g, 58.70, .66, ZB - .28, 1.66, 1.70, .08, '#2d353c');
    rejaZ(57.88, 59.52, ZB - .16, .66, 1.70, '#24282c', .18);
    { const dm = new THREE.Mesh(new THREE.BoxGeometry(.80, 2.42, .08), makeMatScaled(texPortonTallado, .48, 1.0)); dm.position.set(60.21, 1.25, ZB - .26); g.add(dm); }
    bx(g, 59.65, 2.26, ZB + .06, .12, .22, .12, '#1e2022');
    arbol(54.4, -53.0, .95, ['#4e7b34', '#5c883d'], 15);
    arbol(58.4, -53.0, 1.12, ['#436e2c', '#507d34'], 16);
    addCol(50.2, -70.0, 60.8, ZB);
    mapRects.push([50.2, -70.0, 60.8, ZB, TILE]);
  }

  // =========================================================================
  // 5) BN5 — CASONA ANTIGUA DESCASCARADA DE 2 NIVELES Y PILA DE LADRILLOS (x = 60.8..68.8)
  // =========================================================================
  {
    const RU = '#8d806e';
    bx(g, 64.8, 0, -62.5, 8.0, 5.15, 13.4, RU);
    frontBandZ(ZB, .44, 0, 5.15, 60.8, 68.8, [
      [62.05, 63.35, .04, 2.42], [61.95, 62.95, 3.20, 4.22],
      [64.15, 65.05, .04, 2.42], [66.20, 68.25, .52, 2.38], [66.10, 68.30, 3.18, 4.20]
    ], RU);
    addTexPlane(g, 8.0, .92, 64.8, 4.68, ZB + .025, 0, texRuina, 2.6, 2.6);
    addTexPlane(g, 8.0, .78, 64.8, 2.80, ZB + .025, 0, texRuina, 2.6, 2.6);
    addTexPlane(g, 1.25, 2.42, 61.425, 1.21, ZB + .025, 0, texRuina, 2.6, 2.6);
    addTexPlane(g, .80, 2.42, 63.75, 1.21, ZB + .025, 0, texRuina, 2.6, 2.6);
    addTexPlane(g, 1.15, 2.42, 65.625, 1.21, ZB + .025, 0, texRuina, 2.6, 2.6);
    bx(g, 64.8, 4.88, ZB + .06, 8.04, .24, .16, '#847866');
    bx(g, 62.70, .04, ZB - .24, 1.26, 2.36, .08, '#4f8c7d');
    bx(g, 62.70, 1.15, ZB - .19, 1.16, 1.08, .04, '#3a6e60');
    bx(g, 62.45, 3.20, ZB - .28, .96, 1.00, .08, '#262422');
    bx(g, 64.60, .04, ZB - .24, .88, 2.36, .08, '#eceae4');
    poles.add(64.55, 0, -54.85, .15, 7.6, .15, 0, '#6e5c4a'); addCol(64.4, -55.0, 64.7, -54.7);
    for (const sx of [66.55, 67.22, 67.88]) bx(g, sx, .52, ZB - .22, .56, 1.84, .08, '#e4e2da');
    bx(g, 67.20, 3.18, ZB - .24, 2.16, 1.00, .08, '#384048');
    for (let wx = 66.25; wx <= 68.15; wx += .48) bx(g, wx, 3.18, ZB - .19, .05, 1.00, .04, '#dedcd4');
    bx(g, 65.7, 0, -54.75, 1.95, .98, .68, '#8a5c4a');
    addTexPlane(g, 1.95, .98, 65.7, .49, -54.39, 0, texBrownBrick, 1.0, 1.0);
    addCol(64.7, -55.1, 66.7, -54.4);
    cylIn(g, 61.6, .48, -54.4, .18, .44, '#36689c'); addCol(61.4, -54.6, 61.8, -54.2);
    arbol(62.5, -53.2, 1.10, ['#4a7531', '#5a843a'], 17);
    arbol(66.8, -53.0, 1.08, ['#366226', '#42702e'], 18);
    addCol(60.8, -69.5, 68.8, ZB);
    mapRects.push([60.8, -69.5, 68.8, ZB, RU]);
  }

  // =========================================================================
  // 6) BN6 — PASILLO VEHICULAR VERDE CON 2 HUELLAS Y GALPONCITO BLANCO AL FONDO (x = 68.8..72.6)
  // =========================================================================
  {
    bx(g, 72.35, 0, -57.2, .10, 2.18, 2.4, '#6b513e');
    for (let gz = -58.3; gz <= -56.1; gz += .18) bx(g, 72.28, .04, gz, .04, 2.10, .04, '#4e392a');
    bx(g, 72.5, 0, -64.5, .24, 2.65, 14.0, '#8d6552');
    crowns.add(71.8, .95, -63.0, .85, .80, 1.4, .5, '#3b6428');
    bx(g, 70.6, 0, -73.8, 3.6, 3.25, 4.2, '#e4e4e0');
    bx(g, 70.6, 3.26, -73.8, 3.8, .12, 4.4, '#b8bcc0');
    addCol(68.8, -76.0, 72.4, -71.8);
    mapRects.push([68.8, -75.8, 72.4, -71.8, '#e4e4e0']);
  }

  // =========================================================================
  // 7) BN7 — CASONA ITALIANA ANTIGUA PATINADA CON FRONTÓN CURVO Y COPONES (x = 72.6..83.4)
  // =========================================================================
  {
    const PAT = '#d8d6cc', DRB = '#90a2ae', WOOD = '#b49e82', COR = '#b8b6ac';
    const H = 4.25;
    // Volumen posterior estrictamente remetido detrás de frontBandZ (cero Z-fighting) + techo plano oculto tras parapeto
    bx(g, 78.0, 0, -62.02, 10.8, H - .18, 12.0, '#c8c6bc');
    bx(g, 78.0, H - .18, -62.02, 10.6, .10, 11.8, '#8a867e');

    // Fachada 3D real con 5 vanos bien proporcionados (puerta izq, 2 ventanas, portón doble monumental, ventana der)
    frontBandZ(ZB, .48, 0, H, 72.6, 83.4, [
      [73.15, 73.95, .06, 2.52],
      [75.30, 76.40, 1.18, 2.22],
      [77.70, 78.80, 1.18, 2.22],
      [80.35, 81.65, .08, 2.64],
      [82.68, 83.32, 1.18, 2.22]
    ], PAT);

    // Cobertura COMPLETA de textura patinada sin dejar franjas lisas ni tapar ningún vano
    const patRect = (xa, xb, ya, yb) => {
      const w = xb - xa, h = yb - ya;
      if (w > .02 && h > .02) addTexPlane(g, w, h, (xa + xb) / 2, (ya + yb) / 2, ZB + .024, 0, texCasonaPatina, 3.0, 3.0);
    };
    patRect(72.60, 83.40, 2.64, H);
    patRect(72.60, 73.15, 0, 2.64);
    patRect(73.15, 73.95, 2.52, 2.64);
    patRect(73.95, 75.30, 0, 2.64);
    patRect(75.30, 76.40, 0, 1.18); patRect(75.30, 76.40, 2.22, 2.64);
    patRect(76.40, 77.70, 0, 2.64);
    patRect(77.70, 78.80, 0, 1.18); patRect(77.70, 78.80, 2.22, 2.64);
    patRect(78.80, 80.35, 0, 2.64);
    patRect(81.65, 82.68, 0, 2.64);
    patRect(82.68, 83.32, 0, 1.18); patRect(82.68, 83.32, 2.22, 2.64);
    patRect(83.32, 83.40, 0, 2.64);

    // Zócalo clásico SOLO en tramos ciegos (nunca tapa las puertas!)
    for (const [xa, xb] of [[72.60, 73.15], [73.95, 80.35], [81.65, 83.40]]) {
      const w = xb - xa, cx = (xa + xb) / 2;
      bx(g, cx, 0, ZB + .035, w, .70, .06, '#c4c2b8');
      bx(g, cx, .70, ZB + .045, w, .06, .08, '#aeaca2');
    }

    // Cornisa horizontal y carga oscura en alas izquierda y derecha
    for (const [xa, xb] of [[72.60, 79.36], [82.64, 83.40]]) {
      const w = xb - xa, cx = (xa + xb) / 2;
      bx(g, cx, 3.74, ZB + .05, w, .10, .10, '#c6c4ba');
      bx(g, cx, 3.84, ZB + .07, w, .12, .14, COR);
      bx(g, cx, 3.96, ZB + .04, w, .29, .08, '#8d8b82');
    }

    // Pilastras del ala izquierda
    for (const px of [72.72, 74.22, 77.05]) {
      bx(g, px, .74, ZB + .05, .24, 3.00, .08, '#d4d2c8');
      bx(g, px, 3.64, ZB + .06, .30, .10, .10, '#c2c0b6');
    }

    // Pabellón central-derecho monumental (x = 79.35..82.65) con pilastras acanaladas, entablamento, frontón curvo suave y 2 copones
    for (const px of [79.55, 82.45]) {
      bx(g, px, 0, ZB + .06, .36, 4.28, .12, '#dad8ce');
      bx(g, px, 0, ZB + .08, .42, .74, .14, '#c4c2b8');
      bx(g, px, 4.14, ZB + .08, .44, .14, .15, '#c2c0b6');
      for (const fl of [-.09, 0, .09]) bx(g, px + fl, .84, ZB + .125, .025, 3.20, .02, '#a8a69c');
    }
    // Recuadro en relieve sobre la puerta principal + 3 ménsulas pequeñas bajo la cornisa
    bx(g, 81.00, 2.86, ZB + .035, 1.56, .06, .05, '#bab8ae');
    bx(g, 81.00, 3.44, ZB + .035, 1.56, .06, .05, '#bab8ae');
    bx(g, 80.24, 2.86, ZB + .035, .06, .64, .05, '#bab8ae');
    bx(g, 81.76, 2.86, ZB + .035, .06, .64, .05, '#bab8ae');
    for (const mx of [79.88, 81.00, 82.12]) bx(g, mx, 4.02, ZB + .08, .10, .14, .12, '#86847c');

    // Entablamento superior y cornisa volada del pabellón (y = 4.25..4.72)
    bx(g, 81.00, 4.25, ZB - .14, 3.30, .44, .56, '#d6d4ca');
    addTexPlane(g, 3.30, .44, 81.00, 4.47, ZB + .155, 0, texCasonaPatina, 3.0, 3.0);
    bx(g, 81.00, 4.25, ZB + .12, 3.38, .10, .16, '#c6c4ba');
    bx(g, 81.00, 4.58, ZB + .14, 3.44, .14, .22, '#9a988e');

    // Frontón curvo italiano extruido suave (sin escalones pixelados!) + moldura superior + 2 copones esculpidos
    {
      const pedW = 2.96, shH = .34, archR = .58;
      const sh = new THREE.Shape();
      sh.moveTo(-pedW / 2, 0);
      sh.lineTo(-pedW / 2, shH);
      sh.lineTo(-archR - .24, shH);
      sh.quadraticCurveTo(-archR - .08, shH + .04, -archR, shH + .14);
      const segs = 18;
      for (let i = 0; i <= segs; i++) {
        const a = Math.PI - (i / segs) * Math.PI;
        sh.lineTo(Math.cos(a) * archR, shH + .14 + Math.sin(a) * .48);
      }
      sh.quadraticCurveTo(archR + .08, shH + .04, archR + .24, shH);
      sh.lineTo(pedW / 2, shH);
      sh.lineTo(pedW / 2, 0);
      sh.closePath();
      const pedGeo = new THREE.ExtrudeGeometry(sh, { depth: .34, bevelEnabled: false });
      const pedMat = lam({ map: texCasonaPatina, color: '#cbc9bf' });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.position.set(81.00, 4.72, ZB - .24);
      ped.castShadow = ped.receiveShadow = true;
      g.add(ped);
      // Ribete superior oscuro del arco
      const rim = new THREE.Shape();
      rim.moveTo(-pedW / 2 - .04, shH);
      rim.lineTo(-archR - .24, shH);
      rim.quadraticCurveTo(-archR - .08, shH + .04, -archR, shH + .14);
      for (let i = 0; i <= segs; i++) {
        const a = Math.PI - (i / segs) * Math.PI;
        rim.lineTo(Math.cos(a) * archR, shH + .14 + Math.sin(a) * .48);
      }
      rim.quadraticCurveTo(archR + .08, shH + .04, archR + .24, shH);
      rim.lineTo(pedW / 2 + .04, shH);
      rim.lineTo(pedW / 2 + .04, shH + .08);
      rim.lineTo(archR + .22, shH + .08);
      for (let i = segs; i >= 0; i--) {
        const a = Math.PI - (i / segs) * Math.PI;
        rim.lineTo(Math.cos(a) * (archR + .04), shH + .22 + Math.sin(a) * .50);
      }
      rim.lineTo(-archR - .22, shH + .08);
      rim.lineTo(-pedW / 2 - .04, shH + .08);
      rim.closePath();
      const rimMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(rim, { depth: .40, bevelEnabled: false }), lam({ color: '#7e7c74' }));
      rimMesh.position.set(81.00, 4.72, ZB - .26);
      g.add(rimMesh);
      // 2 pilares esquineros con copones clásicos (urna + cuello + bolita)
      for (const fx of [79.52, 82.48]) {
        bx(g, fx, 4.72, ZB - .07, .34, .56, .38, '#a4a298');
        bx(g, fx, 5.26, ZB - .07, .40, .08, .44, '#88867e');
        cylIn(g, fx, 5.40, ZB - .07, .12, .12, '#8e8c84');
        cylIn(g, fx, 5.56, ZB - .07, .14, .22, '#9a9890');
        cylIn(g, fx, 5.72, ZB - .07, .07, .10, '#86847c');
      }
      // Mástil fino sobre el lateral izquierdo del frontón
      poleIn(g, [79.72, 4.9, -56.0], [79.72, 7.8, -56.0], .022, '#5a5e62');
    }

    // Puerta izquierda celeste-gris con paño superior vidriado y escalón (x = 73.15..73.95)
    bx(g, 73.55, .06, ZB - .26, .78, 2.46, .08, DRB);
    bx(g, 73.55, 1.38, ZB - .21, .56, .92, .04, '#3c4850');
    bx(g, 73.55, 1.82, ZB - .18, .56, .04, .03, DRB);
    bx(g, 73.55, 1.38, ZB - .18, .04, .92, .03, DRB);
    bx(g, 73.55, .14, ZB - .21, .60, .96, .04, '#7d8e98');
    bx(g, 73.55, 0, ZB + .04, .96, .08, .28, '#9e9c94');

    // Portón doble monumental celeste-gris gastado con zócalo madera natural (x = 80.35..81.65)
    bx(g, 81.00, .08, ZB - .26, 1.28, 2.56, .08, DRB);
    for (const sx of [80.67, 81.33]) {
      bx(g, sx, .14, ZB - .21, .54, .58, .04, WOOD);
      bx(g, sx, .84, ZB - .21, .52, 1.66, .03, '#9cafba');
    }
    for (let px = 80.44; px <= 81.56; px += .14) bx(g, px, .14, ZB - .19, .016, 2.40, .02, '#70808a');
    bx(g, 81.00, .08, ZB - .19, .045, 2.54, .04, '#60707a');
    bx(g, 81.00, 1.26, ZB - .17, .14, .05, .04, '#3c4044');
    bx(g, 81.00, 0, ZB + .06, 1.48, .10, .34, '#a2a096');

    // 3 ventanas horizontales con cajón de persiana enrollada arriba, 2 hojas y alféizar
    for (const [xa, xb] of [[75.30, 76.40], [77.70, 78.80], [82.68, 83.32]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 1.18, ZB - .26, w, 1.04, .08, '#3f4a52');
      bx(g, cx, 1.96, ZB - .21, w, .26, .05, '#c2c4be');
      for (let sy = 1.99; sy <= 2.19; sy += .05) bx(g, cx, sy, ZB - .18, w - .04, .014, .02, '#949690');
      bx(g, cx, 1.18, ZB - .20, .05, .78, .04, '#b8bab4');
      bx(g, cx, 1.20, ZB - .20, w, .05, .04, '#b8bab4');
      bx(g, cx, 1.12, ZB - .12, w + .14, .07, .26, '#a4a29a');
    }
    // Cajita de medidor a la derecha de la 2ª ventana
    bx(g, 79.10, 1.24, ZB + .035, .20, .28, .05, '#b8bab6');

    // Unidad exterior de aire acondicionado al lado de la puerta izquierda
    bx(g, 74.68, 2.04, ZB + .17, .74, .46, .28, '#eaeae6');
    cylIn(g, 74.56, 2.27, ZB + .32, .15, .04, '#363c42', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);

    // Poste de madera con cruceta y rollo circular de cable negro entre las 2 ventanas + farol callejero naranja
    poles.add(77.15, 0, -54.7, .15, 7.2, .15, 0, '#6c5a48'); addCol(77.0, -54.85, 77.3, -54.55);
    bx(g, 77.15, 6.75, -54.7, .95, .08, .08, '#584a3c');
    {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(.30, .035, 8, 16), lam({ color: '#222426' }));
      coil.position.set(77.15, 4.45, -54.58);
      g.add(coil);
    }
    poleIn(g, [82.8, 0, -53.2], [82.8, 6.8, -53.2], .065, '#c46c52');
    poleIn(g, [82.8, 6.8, -53.2], [82.8, 7.2, -51.5], .045, '#c46c52');
    addCol(82.7, -53.3, 82.9, -53.1);
    arbol(73.1, -53.2, .92, ['#487430', '#58843a'], 19);
    arbol(83.2, -53.0, 1.06, ['#3d6b29', '#4c7932'], 20);
    addCol(72.6, -68.0, 83.4, ZB);
    mapRects.push([72.6, -68.0, 83.4, ZB, '#8a867e']);
  }

  // =========================================================================
  // 8) BN8 — CASA ESQUINA LADRILLO VISTO MARRÓN CON OCHAVA REAL A 45° + ENTRE RÍOS (z = -55.5..-79.0)
  // =========================================================================
  {
    const BRK = '#785444', WH = '#eae8e2', CH = 2.8, H = 3.65;
    const footInner = [[83.4, -69.5], [89.02, -69.5], [89.02, -58.5], [86.5, -55.98], [83.4, -55.98]];
    extrudePoly(footInner, 0, H, BRK);
    const roofPoly = [[83.3, -69.6], [89.65, -69.6], [89.65, -58.25], [86.75, -55.35], [83.3, -55.35]];
    extrudePoly(roofPoly, H, .20, '#a4aab0');
    extrudePoly(roofPoly, H + .20, .32, '#8d949a');

    // Dr. Brunet (x = 83.4..86.7)
    frontBandZ(ZB, .48, 0, H, 83.4, 86.7, [
      [83.72, 84.98, 1.15, 2.42], [85.32, 86.48, 1.15, 2.42]
    ], BRK);
    addTexPlane(g, 3.3, 1.12, 85.05, .56, ZB + .025, 0, texBrownBrick, 2.0, 2.0);
    addTexPlane(g, 3.3, 1.22, 85.05, 3.04, ZB + .025, 0, texBrownBrick, 2.0, 2.0);
    bx(g, 85.05, 0, ZB + .035, 3.34, .30, .06, WH);
    bx(g, 83.48, 0, ZB + .035, .14, H, .06, WH);
    bx(g, 86.66, 0, ZB + .035, .14, H, .06, WH);
    for (const [xa, xb] of [[83.72, 84.98], [85.32, 86.48]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 1.15, ZB - .24, w, 1.25, .08, '#dad8d0');
      rejaZ(xa + .04, xb - .04, ZB - .06, 1.17, 1.21, '#22262a', .13);
      bx(g, cx, 2.42, ZB + .04, w + .16, .08, .08, WH);
      bx(g, cx, 1.09, ZB + .04, w + .16, .08, .08, WH);
      bx(g, xa - .04, 1.09, ZB + .04, .08, 1.40, .08, WH);
      bx(g, xb + .04, 1.09, ZB + .04, .08, 1.40, .08, WH);
    }
    bx(g, 85.15, 2.55, ZB + .18, .72, .45, .28, '#eaeae6');

    // Ochava SE a 45° conectando (86.7, -55.5) con (89.5, -58.3) + colisión OBB exacta
    {
      const ochLen = Math.hypot(CH, CH) + .10;
      const og = group(88.1, -56.9, Math.PI / 4);
      g.add(og);
      bx(og, 0, 0, -.24, ochLen, H, .48, BRK);
      addTexPlane(og, ochLen, H, 0, H / 2, .025, 0, texBrownBrick, 2.0, 2.0);
      bx(og, 0, 0, .035, ochLen, .30, .06, WH);
      bx(og, -ochLen / 2 + .07, 0, .035, .14, H, .06, WH);
      bx(og,  ochLen / 2 - .07, 0, .035, .14, H, .06, WH);
      bx(og, 0, 1.15, .03, 2.18, 1.32, .08, WH);
      bx(og, 0, 1.21, .06, 2.02, 1.20, .05, '#dcdad2');
      for (let rx = -.96; rx <= .98; rx += .13) bx(og, rx, 1.21, .09, .022, 1.20, .022, '#22262a');
      bx(og, 0, 1.21, .09, 2.00, .025, .025, '#22262a');
      bx(og, 0, 2.39, .09, 2.00, .025, .025, '#22262a');
      addColOBB(88.1, -56.9, ochLen / 2, .30, Math.PI / 4);
    }

    // Frente Entre Ríos (z = -58.3..-69.5)
    frontBandX(XE, .48, 0, H, -69.5, -58.3, [
      [-61.10, -60.15, .06, 2.42], [-64.45, -62.45, 1.15, 2.42], [-68.55, -65.85, .04, 2.52]
    ], BRK);
    addTexPlane(g, 11.2, 1.22, XE + .025, 3.04, -63.9, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    addTexPlane(g, 1.85, 2.42, XE + .025, 1.21, -59.225, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    addTexPlane(g, 1.35, 2.42, XE + .025, 1.21, -61.775, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    addTexPlane(g, 2.00, 1.12, XE + .025, .56, -63.45, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    addTexPlane(g, 1.40, 2.42, XE + .025, 1.21, -65.15, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    addTexPlane(g, .95, 2.42, XE + .025, 1.21, -69.025, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    bx(g, XE + .035, 0, -59.22, .06, .30, 1.88, WH);
    bx(g, XE + .035, 0, -63.45, .06, .30, 4.75, WH);
    bx(g, XE + .035, 0, -69.02, .06, .30, .98, WH);
    bx(g, XE - .24, .06, -60.62, .08, 2.36, .92, '#f2f2ee');
    bx(g, XE + .12, 0, -60.62, .30, .10, 1.02, '#c8c4bc');
    bx(g, XE + .18, 2.45, -61.8, .28, .46, .74, '#eaeae6');
    bx(g, XE - .24, 1.15, -63.45, .08, 1.25, 1.96, '#dad8d0');
    rejaX(XE - .06, -64.40, -62.50, 1.17, 1.21, '#22262a', .13);
    bx(g, XE + .04, 2.42, -63.45, .08, .08, 2.14, WH);
    bx(g, XE + .04, 1.09, -63.45, .08, .08, 2.14, WH);
    bx(g, XE - .24, .04, -67.20, .08, 2.46, 2.66, '#f2f2ee');
    bx(g, XE - .19, .06, -67.20, .03, 2.42, .04, '#c8c8c2');
    for (const gz of [-67.85, -66.55]) for (const gy of [.38, 1.40]) bx(g, XE - .18, gy, gz, .03, .82, .96, '#e2e2dc');

    // Tapial de ladrillo + 2 portones blancos (z = -69.5..-79.0) + cesto de basura doble (er55_1)
    bx(g, XE - .32, 0, -71.05, .10, 2.12, 3.05, '#eae8e2');
    for (let gz = -72.5; gz <= -69.6; gz += .22) bx(g, XE - .25, .04, gz, .03, 2.04, .03, '#c8c6be');
    bx(g, XE - .16, 0, -74.30, .32, 2.22, 3.45, BRK);
    addTexPlane(g, 3.45, 2.18, XE + .025, 1.09, -74.30, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    bx(g, XE + .035, 0, -74.30, .05, .26, 3.48, WH);
    bx(g, XE - .16, 2.20, -74.30, .38, .08, 3.52, WH);
    bx(g, XE - .32, 0, -77.50, .10, 2.12, 2.95, '#eae8e2');
    for (let gz = -78.9; gz <= -76.1; gz += .22) bx(g, XE - .25, .04, gz, .03, 2.04, .03, '#c8c6be');
    // Cesto de basura metálico con tachos amarillo/blanco frente al tapial de ladrillo (er55_1)
    for (const [dx, dz] of [[-.20, -.28], [.20, -.28], [-.20, .28], [.20, .28]]) poleIn(g, [91.4 + dx, 0, -75.2 + dz], [91.4 + dx, .82, -75.2 + dz], .018, '#282c30');
    bx(g, 91.4, .42, -75.2, .42, .38, .58, '#2e3236');
    bx(g, 91.4, .44, -75.34, .34, .36, .24, '#e6b832');
    bx(g, 91.4, .44, -75.06, .34, .36, .24, '#e2e0d8');
    addCol(91.15, -75.55, 91.65, -74.85);

    poles.add(89.9, 0, -58.2, .16, 7.6, .16, 0, '#72604e'); addCol(89.75, -58.35, 90.05, -58.05);
    bx(g, 89.9, 7.3, -58.2, .12, .10, 1.4, '#5c4c3c');
    arbol(84.4, -53.2, .95, ['#487430', '#58843a'], 21);
    arbol(86.2, -53.2, 1.08, ['#3d6b29', '#4c7932'], 22);
    arbol(91.8, -60.5, 1.15, ['#46722e', '#558238'], 23);
    arbol(91.8, -65.5, 1.28, ['#3b6826', '#4a7731'], 24);
    arbol(91.8, -71.5, .92, ['#547f38', '#628d42'], 25);
    arbol(91.8, -77.5, 1.02, ['#487430', '#568239'], 26);
    addCol(83.4, -69.5, XE, -58.3); addCol(83.4, -58.3, 86.7, ZB); addCol(89.1, -79.0, XE, -69.5);
    mapRects.push([83.4, -69.5, XE, ZB, BRK]);
  }

  // =========================================================================
  // 9) ER1 — TAPIAL BAJO DE LADRILLO VISTO CON PILARES Y REJA NEGRA DE LANZAS (z = -79.0..-94.5, er55_2 & er55_3)
  // =========================================================================
  {
    const BRK = '#7c5848';
    bx(g, XE - .18, 0, -86.75, .30, 1.12, 15.5, BRK);
    addTexPlane(g, 15.5, 1.10, XE - .015, .55, -86.75, Math.PI / 2, texBrownBrick, 2.0, 2.0);
    bx(g, XE - .18, 1.12, -86.75, .36, .08, 15.54, '#6d4b3c');     // hilada superior de ladrillo
    for (let pz = -79.1; pz >= -94.5; pz -= 3.08) {
      bx(g, XE - .18, 0, pz, .42, 2.28, .42, BRK);
      bx(g, XE - .18, 2.28, pz, .48, .10, .48, '#654436');         // capitel del pilar
      bx(g, XE - .18, 2.38, pz, .34, .12, .34, '#725042');
    }
    rejaX(XE - .16, -94.4, -79.2, 1.18, 1.08, '#1e2226', .15);     // reja negra vertical de lanzas arriba del murete
    // Parque interior verde y árboles detrás de la reja (er55_2 & satélite csat_full)
    arbol(83.5, -83.5, 1.25, ['#2e5824', '#3b682c'], 31);
    arbol(79.0, -88.5, 1.35, ['#38642b', '#467432'], 32);
    arbol(91.8, -85.2, 1.05, ['#4c7932', '#5b873b'], 33);
    arbol(91.8, -92.6, .82, ['#548238', '#628e42'], 34);
    addCol(XE - .38, -94.5, XE, -79.0);
  }

  // =========================================================================
  // 10) ER2 — ICÓNICO CHALET MODERNISTA DE LOSA INCLINADA A DOS AGUAS CON TRAGALUZ Y CHIMENEA AMARILLA (z = -94.5..-104.5, er2_zoom)
  // =========================================================================
  {
    const SLAB = '#bfb59e', YEL = '#c8b25a', WH = '#eeece6', BRN = '#583522';
    const texConcArenoso = makeTex(c => {
      c.fillStyle = SLAB; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2200; i++) {
        c.fillStyle = ['#b2a890', '#cac0aa', '#a49a82', '#d2c8b2'][i % 4];
        c.fillRect(hsh(i * 15.1) * 512, hsh(i * 27.3) * 512, 4 + hsh(i * 9.1) * 12, 4 + hsh(i * 6.7) * 14);
      }
      for (let i = 0; i < 45; i++) {
        const gr = c.createLinearGradient(0, 0, 0, 420);
        gr.addColorStop(0, 'rgba(68,64,52,0.22)'); gr.addColorStop(1, 'rgba(68,64,52,0)');
        c.fillStyle = gr; c.fillRect(hsh(i * 31.7) * 512, 0, 10 + hsh(i * 11.3) * 28, 420);
      }
    });
    // Perfil exacto de la pendiente frontal única: de cumbrera (x = 81.6, y = 6.35) a borde frontal (x = 89.2, y = 0.92)
    // y(x) = 6.35 - (x - 81.6) * (5.43 / 7.6) = 6.35 - (x - 81.6) * 0.7145
    const ySlope = x => 6.35 - (x - 81.6) * (5.43 / 7.6);
    const slopeAng = Math.atan2(5.43, 7.6);
    const slopeSlab = (z0, z1, xTop, xBot, colMat) => {
      const yTop = ySlope(xTop), yBot = ySlope(xBot);
      const len = Math.hypot(xBot - xTop, yTop - yBot);
      const mat = typeof colMat === 'string' ? lam({ color: colMat }) : colMat;
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, .24, z1 - z0), mat);
      m.position.set((xTop + xBot) / 2, (yTop + yBot) / 2, (z0 + z1) / 2);
      m.rotation.z = -slopeAng; m.castShadow = m.receiveShadow = true; g.add(m);
    };
    const cheekWall = (zPos, thick, xStart, xEnd, col = '#8c8578') => {
      const sh = new THREE.Shape();
      sh.moveTo(xStart, 0); sh.lineTo(xEnd, 0); sh.lineTo(xEnd, Math.max(.2, ySlope(xEnd)));
      sh.lineTo(xStart, ySlope(xStart)); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }), lam({ color: col }));
      m.position.set(0, 0, zPos); m.castShadow = m.receiveShadow = true; g.add(m);
    };

    // Cuerpo trasero cerrado hasta x = 84.2 (donde empiezan los nichos remetidos del garaje y acceso!)
    bx(g, 80.1, 0, -99.5, 8.2, 4.45, 9.8, WH);
    // 2 muros testeros laterales blancos (rebajados 10 cm bajo la losa del techo -> CERO Z-fighting en el borde!)
    {
      const shTri = new THREE.Shape();
      shTri.moveTo(76.0, 0); shTri.lineTo(89.1, 0); shTri.lineTo(89.1, .84);
      shTri.lineTo(81.6, 6.22); shTri.lineTo(76.0, 4.82); shTri.closePath();
      const geo = new THREE.ExtrudeGeometry(shTri, { depth: .28, bevelEnabled: false });
      for (const gz of [-94.80, -104.46]) {
        const m = new THREE.Mesh(geo, lam({ color: WH }));
        m.position.set(0, 0, gz); m.castShadow = m.receiveShadow = true; g.add(m);
      }
    }
    // Paredes laterales interiores (mejillas triangulares rebajadas 10 cm bajo la losa)
    cheekWall(-104.18, .34, 84.1, 89.1, '#7d7a72');
    cheekWall(-101.12, .30, 84.1, 89.1, '#a8a08e');
    cheekWall(-97.72,  .26, 84.1, 89.1, '#a8a08e');
    cheekWall(-95.62,  .26, 84.1, 87.6, '#b8b09c');

    // Gran losa inclinada de hormigón arenoso EN UNA SOLA PENDIENTE CONTINUA (costilla norte y rampa central de una sola pieza -> CERO línea ni Z-fighting!)
    const matRoofTop = makeMatScaled(texConcArenoso, 1.4, 2.0);
    const matRoofMid = makeMatScaled(texConcArenoso, 2.8, 1.3);
    slopeSlab(-104.54, -103.82, 81.55, 89.25, makeMatScaled(texConcArenoso, 2.8, .35)); // costilla norte CONTINUA de cumbrera a vereda!
    slopeSlab(-103.82, -101.10, 81.55, 83.68, makeMatScaled(texConcArenoso, 1.2, 1.0)); // techo sobre garaje (cumbrera -> alero 2° piso)
    slopeSlab(-101.10, -97.60,  81.55, 89.25, matRoofMid);                              // gran rampa central CONTINUA de cumbrera a vereda!
    slopeSlab(-97.60,  -94.46,  81.55, 83.68, matRoofTop);                              // techo sobre acceso sur
    slopeSlab(-95.60,  -94.46,  86.85, 89.25, makeMatScaled(texConcArenoso, 1.0, .5));  // alerito bajo sur sobre cantero izq
    // Faldón trasero hacia el oeste
    {
      const dx = 81.6 - 76.0, dy = 6.35 - 4.95, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, .24, 10.0), lam({ color: '#b4ac98' }));
      m.position.set(78.8, 5.65, -99.5); m.rotation.z = ang; m.castShadow = m.receiveShadow = true; g.add(m);
    }
    // Tragaluz sutil bien apoyado sobre la rampa central (er55_3 & er55_6)
    {
      const sk = new THREE.Mesh(new THREE.BoxGeometry(1.55, .10, 1.05), lam({ color: '#d4cebc' }));
      sk.position.set(85.8, ySlope(85.8) + .12, -99.35); sk.rotation.z = -slopeAng; g.add(sk);
      const skg = new THREE.Mesh(new THREE.BoxGeometry(1.38, .12, .88), lam({ color: '#78848c' }));
      skg.position.set(85.8, ySlope(85.8) + .13, -99.35); skg.rotation.z = -slopeAng; g.add(skg);
    }
    // Chimenea rectangular amarilla-ocre muy alta sobresaliendo de la cumbrera
    bx(g, 81.3, 5.7, -99.8, 1.05, 2.55, 1.45, YEL);
    bx(g, 81.3, 8.20, -99.8, 1.12, .12, 1.52, '#b49e48');
    // Canteros frontales bajos con zócalo amarillo (centro y sur, alineados a x = 89.2, er2_zoom)
    bx(g, 88.85, 0, -99.35, .72, .96, 3.54, '#aba492');
    bx(g, 89.23, 0, -99.35, .06, .20, 3.58, YEL);
    bx(g, 88.85, 0, -95.05, .72, .96, 1.15, '#aba492');
    bx(g, 89.23, 0, -95.05, .06, .20, 1.18, YEL);

    // Bahía sur remetida (acceso peatonal + alcoba amarilla 2° piso DENTRO del perfil del techo, x = 84.2!)
    bx(g, 84.15, 0, -96.60, .32, 4.75, 2.20, YEL);
    bx(g, 84.35, .04, -96.55, .08, 2.25, .96, BRN);                // puerta madera remetida
    bx(g, 84.85, 2.52, -96.60, 1.45, .28, 2.15, YEL);              // losa entrepiso remetida (termina en x = 85.57, dentro del techo!)
    bx(g, 84.38, 2.95, -96.60, .08, 1.45, 1.75, '#2b343c');        // ventana 2° piso remetida
    for (let gz = -97.4; gz <= -95.8; gz += .42) bx(g, 84.44, 2.95, gz, .04, 1.45, .05, BRN);
    // Bahía norte remetida: GARAGE oscuro PB + ventanal multipanel marrón 2° piso (TODO remetido en x = 84.0..85.2, bajo la pendiente!)
    bx(g, 84.05, 0, -102.48, .32, 4.75, 2.75, YEL);
    bx(g, 84.25, .04, -102.48, .10, 2.48, 2.58, '#4a2b1a');        // portón madera oscura remetido
    for (let gz = -103.68; gz <= -101.28; gz += .18) bx(g, 84.32, .06, gz, .03, 2.44, .03, '#331c10');
    bx(g, 84.80, 2.52, -102.48, 1.55, .36, 2.74, YEL);             // dintel/viga amarilla remetida (x = 84.0..85.58, sin salir del techo!)
    bx(g, 84.35, 2.92, -102.48, .10, 1.68, 2.58, '#2b343c');       // ventanal 2° piso remetido
    for (let gz = -103.65; gz <= -101.30; gz += .44) bx(g, 84.42, 2.92, gz, .05, 1.68, .06, BRN);
    for (const gy of [2.95, 3.72, 4.54]) bx(g, 84.42, gy, -102.48, .05, .06, 2.60, BRN);
    bx(g, 85.45, 2.88, -102.48, .10, .28, 2.68, '#426b2a');        // enredadera colgando sobre la viga amarilla (er2_zoom!)

    // Pilar amarillo norte + poste madera + columna salmón
    bx(g, XE - .22, 0, -104.55, .44, 1.98, .44, YEL);
    poles.add(90.3, 0, -104.8, .15, 7.6, .15, 0, '#6e5c4a'); addCol(90.15, -104.95, 90.45, -104.65);
    poleIn(g, [92.1, 0, -105.1], [92.1, 7.0, -105.1], .065, '#c46c52');
    poleIn(g, [92.1, 7.0, -105.1], [93.8, 7.4, -105.1], .045, '#c46c52');
    addCol(92.0, -105.2, 92.2, -105.0);
    arbol(91.8, -95.2, .92, ['#4c7832', '#5b863b'], 35);
    arbol(91.8, -99.8, .98, ['#44702d', '#548037'], 36);
    addCol(76.0, -104.5, 84.3, -94.5); addCol(84.3, -101.1, 89.3, -97.6);
    mapRects.push([76.0, -104.5, 89.2, -94.5, SLAB]);
  }

  // =========================================================================
  // 11) ER3 — CASA DE PIEDRA/TRAVERTINO CREMA CON PORCHE REMETIDO, TECHO ESCALONADO, 2 AIRES, REJA BLANCA Y JARDÍN (z = -104.6..-117.5, er3_z1 & er3_z2)
  // =========================================================================
  {
    const TRV = '#dad4c4', BRN = '#6e3b26', WH = '#f2f2ee', CRM = '#ebe6d8';
    // Reja blanca delantera alta de lanzas con ornamentos inferiores sobre murete piedra (x = 89.2, z = -104.6..-113.8)
    bx(g, XE - .25, 0, -106.55, .26, .48, 3.9, '#c8c2b4');
    bx(g, XE - .25, 0, -111.70, .26, .48, 4.2, '#c8c2b4');
    rejaX(XE - .25, -108.5, -104.65, .48, 1.56, WH, .14);
    rejaX(XE - .25, -113.8, -109.60, .48, 1.56, WH, .14);
    rejaX(XE - .25, -109.6, -108.50, .08, 1.96, WH, .14);         // portoncito peatonal blanco
    bx(g, XE - .25, .86, -106.55, .035, .035, 3.85, WH);           // barra ornamental inferior
    bx(g, XE - .25, .86, -111.70, .035, .035, 4.20, WH);

    // Piso patio delantero y veredita interior hasta el porche (cero pasto debajo del porche!)
    flat.rect(84.8, -112.4, 89.5, -104.6, .085, '#cfc8bc');        // solado delantero detrás de la reja
    flat.rect(75.5, -113.5, 89.2, -112.4, .082, '#c8c2b6');        // veredita lateral hacia el fondo

    // A) Ala sur adelantada revestida en piedra/travertino (x = 76.0..86.5, z = -104.62..-108.45, h = 3.72 m)
    // Núcleo interior retrocedido 46 cm (x = 76.0..86.04) -> CERO Z-fighting con frontBandX!
    bx(g, 81.02, 0, -106.54, 10.04, 3.70, 3.82, TRV);
    frontBandX(86.50, .46, 0, 3.30, -108.45, -104.62, [
      [-107.45, -105.60, .92, 2.46]
    ], TRV);
    // Textura travertino en todos los paños del ala sur (respetando la ventana!)
    addTexPlane(g, 3.83, .84,  86.525, 2.88, -106.535, Math.PI / 2, texTravertine, 2.2, 2.2);
    addTexPlane(g, .98,  2.46, 86.525, 1.23, -105.11,  Math.PI / 2, texTravertine, 2.2, 2.2);
    addTexPlane(g, 1.85, .92,  86.525, .46,  -106.525, Math.PI / 2, texTravertine, 2.2, 2.2);
    addTexPlane(g, 1.00, 2.46, 86.525, 1.23, -107.95,  Math.PI / 2, texTravertine, 2.2, 2.2);
    // Cornisa estriada vertical saliente del ala sur (y = 3.30..3.74) + sobreelevación blanca inclinada atrás (er3_z1!)
    bx(g, 86.54, 3.30, -106.54, .34, .44, 3.92, '#d2ccbe');
    for (let cz = -108.42; cz <= -104.66; cz += .22) bx(g, 86.72, 3.32, cz, .03, .40, .06, '#b4ae9f');
    bx(g, 81.8, 3.70, -106.54, 7.6, .60, 3.82, '#f0efe9');         // parapeto blanco escalonado sur
    bx(g, 81.8, 4.31, -106.54, 7.8, .12, 3.94, '#dcdbd4');         // remate sin superposición (4.31 > 4.30 -> cero Z-fighting!)
    // Ventana con postigos de madera marrón oscura remetida + medidor/buzón
    bx(g, 86.20, .92, -106.525, .08, 1.52, 1.82, BRN);
    for (let wz = -107.35; wz <= -105.70; wz += .24) bx(g, 86.25, .94, wz, .03, 1.48, .03, '#4c2618');
    bx(g, 86.54, 1.45, -108.12, .12, .26, .18, '#dcdad2');

    // B) Ala norte con PORCHE REMETIDO (pared en x = 85.10, galería cubierta hasta x = 86.50, z = -108.45..-112.25, er3_z1 & er3_z2)
    bx(g, 79.80, 0, -110.35, 9.70, 3.45, 3.80, CRM);               // cuerpo profundo hasta x = 74.95 (visible en er3_z2!)
    frontBandX(85.10, .44, 0, 3.10, -112.25, -108.45, [
      [-109.60, -108.65, .06, 2.42], [-111.75, -109.95, .92, 2.42]
    ], TRV);
    addTexPlane(g, 3.80, .68,  85.125, 2.76, -110.35, Math.PI / 2, texTravertine, 2.2, 2.2);
    addTexPlane(g, .35,  2.42, 85.125, 1.21, -109.775, Math.PI / 2, texTravertine, 2.2, 2.2);
    addTexPlane(g, 1.80, .92,  85.125, .46,  -110.85, Math.PI / 2, texTravertine, 2.2, 2.2);
    addTexPlane(g, .50,  2.42, 85.125, 1.21, -112.00, Math.PI / 2, texTravertine, 2.2, 2.2);
    // Techo / alero saliente del porche norte con cornisa estriada + columna esquina travertino (er3_z1)
    bx(g, 85.85, 3.06, -110.35, 1.65, .38, 3.92, '#d2ccbe');
    for (let cz = -112.22; cz <= -108.50; cz += .22) bx(g, 86.69, 3.08, cz, .03, .34, .06, '#b4ae9f');
    bx(g, 86.25, 0, -112.05, .42, 3.08, .42, TRV);                 // pilar esquina norte del porche
    addTexPlane(g, .42, 3.06, 86.475, 1.53, -112.05, Math.PI / 2, texTravertine, 2.2, 2.2);
    bx(g, 80.5, 3.45, -110.35, 8.6, .56, 3.76, '#f0efe9');         // parapeto blanco escalonado norte (más bajo que el sur!)
    bx(g, 80.5, 4.02, -110.35, 8.8, .10, 3.88, '#dcdbd4');
    // Puerta principal y ventanal ancho de madera marrón oscura dentro del porche
    bx(g, 84.80, .06, -109.125, .08, 2.34, .92, BRN);
    bx(g, 84.80, .92, -110.85,  .08, 1.48, 1.76, BRN);
    for (let wz = -111.65; wz <= -110.05; wz += .24) bx(g, 84.85, .94, wz, .03, 1.44, .03, '#4c2618');

    // C) Fachada lateral norte de ER3 mirando al jardín (z = -112.25, x = 74.95..85.10, er3_z2!): 2 aires split, puertita lateral, alero inclinado blanco y volumen trasero!
    bx(g, 83.2, .06, -112.28, .88, 2.15, .08, '#9c7858');          // puerta lateral al patio
    bx(g, 81.2, 1.15, -112.28, 1.25, 1.02, .08, '#4e3424');        // ventana lateral
    for (const ax of [81.6, 79.4]) {                               // 2 unidades exteriores split AC blancos (er3_z2!)
      bx(g, ax, 2.52, -112.44, .78, .50, .32, '#ecece8');
      cylIn(g, ax - .12, 2.76, -112.61, .16, .04, '#2d3238', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
    }
    // Alero blanco lateral continuo (sin gableIn metiéndose adentro del parapeto plano!)
    bx(g, 80.0, 3.32, -112.55, 10.2, .14, .70, '#eceae2');
    bx(g, 76.2, 3.45, -108.6, 2.8, .48, 7.2, '#e4e0d4');           // volumen trasero bajo detrás de los parapetos blancos

    // D) Portón blanco acanalado + jardín lateral con farola, galponcito al fondo y pino alto detrás de la casa (er3_z1 & er3_z2!)
    bx(g, XE - .32, 0, -115.65, .12, 2.18, 3.65, '#dfe1de');
    for (let gz = -117.4; gz <= -113.9; gz += .22) bx(g, XE - .24, .04, gz, .03, 2.10, .03, '#b8beba');
    poleIn(g, [85.2, 0, -114.6], [85.2, 2.35, -114.6], .035, '#dce0e2'); // farolita de jardín blanca
    bx(g, 85.2, 2.35, -114.6, .22, .30, .22, '#f8f4d8');
    crowns.add(85.8, .55, -115.6, .62, .52, .62, .5, '#3b6428');
    // Galpón/quincho trasero de ladrillo y chapa al fondo del jardín (x = 71.5..75.5, z = -112.5..-117.4, er3_z1!)
    bx(g, 73.5, 0, -114.95, 4.0, 2.85, 4.8, '#8a6252');
    bx(g, 73.5, 2.88, -114.95, 4.3, .12, 5.1, '#7e8286', 0, -.08);
    // Gran pino/ciprés oscuro icónico asomando detrás del techo blanco (er3_z1 & er3_z2!)
    trunks.add(73.8, 0, -107.8, .32, 3.6, .32, 0, '#4f3e2e');
    for (let k = 0; k < 4; k++) crowns.add(73.8, 4.0 + k * 1.55, -107.8, 2.6 - k * .48, 1.75, 2.6 - k * .48, k * .8, k % 2 ? '#294c24' : '#325a2b');
    // 2 arbustos redondos podados icónicos en la vereda
    for (const [az, s] of [[-107.2, 1.15], [-111.2, .92]]) {
      trunks.add(91.5, 0, az, .18, .95, .18, 0, '#4f4030');
      crowns.add(91.5, 1.25 * s, az, 1.05 * s, .78 * s, 1.05 * s, az, '#385e26');
      addCol(91.1, az - .4, 91.9, az + .4);
    }
    addCol(75.0, -112.3, 86.5, -104.6); addCol(XE - .4, -117.5, XE, -104.6);
    mapRects.push([75.0, -112.3, 86.5, -104.6, TRV]);
  }

  // =========================================================================
  // 12) ER4 — CASA VERDE PETRÓLEO / TURQUESA GASTADA SIMÉTRICA (z = -117.5..-126.2, er55_7 & er55_8)
  // =========================================================================
  {
    const TEAL = '#5c7c76', ZOC = '#c8beb2';
    bx(g, 83.2, 0, -120.85, 12.6, 4.35, 6.7, '#b4b0a6');           // cuerpo con medianeras de ladrillo blanqueado
    frontBandX(XE, .46, 0, 4.35, -124.2, -117.5, [
      [-120.00, -118.15, .74, 2.38], [-121.32, -120.38, .06, 2.40], [-123.55, -121.70, .74, 2.38]
    ], TEAL);
    addTexPlane(g, 6.7, 1.28, XE + .025, 3.02, -120.85, Math.PI / 2, texTealWeathered, 2.6, 2.6);
    addTexPlane(g, .65, 2.38, XE + .025, 1.19, -117.825, Math.PI / 2, texTealWeathered, 2.6, 2.6);
    addTexPlane(g, .38, 2.38, XE + .025, 1.19, -120.19, Math.PI / 2, texTealWeathered, 2.6, 2.6);
    addTexPlane(g, .38, 2.38, XE + .025, 1.19, -121.51, Math.PI / 2, texTealWeathered, 2.6, 2.6);
    addTexPlane(g, .65, 2.38, XE + .025, 1.19, -123.875, Math.PI / 2, texTealWeathered, 2.6, 2.6);
    // Friso gris gastado superior (y = 3.65..4.35) + zócalo beige cerámico continuo (y = 0..0.74)
    bx(g, XE + .03, 3.65, -120.85, .07, .70, 6.74, '#989a98');
    bx(g, XE + .035, 0, -118.92, .06, .74, 2.84, ZOC);
    bx(g, XE + .035, 0, -122.78, .06, .74, 2.84, ZOC);
    // Puerta central blanca con reja + farol negro arriba + 2 ventanales simétricos con celosía marrón y reja
    bx(g, XE - .22, .06, -120.85, .08, 2.34, .92, '#e6e4de');
    rejaX(XE - .08, -121.28, -120.42, .08, 2.30, '#e2e0da', .16);
    bx(g, XE + .07, 2.75, -120.85, .12, .22, .12, '#1e2022');      // farol centrado
    for (const [za, zb] of [[-120.00, -118.15], [-123.55, -121.70]]) {
      const cz = (za + zb) / 2, w = zb - za;
      bx(g, XE - .22, .74, cz, .08, 1.64, w, '#7a5a44');
      rejaX(XE - .06, za + .04, zb - .04, .76, 1.60, '#2c2e30', .16);
    }
    // Portón de madera oscuro norte + arbusto frondoso asomando arriba (z = -124.2..-126.2, er55_7 & er55_8)
    bx(g, XE - .38, 0, -125.2, .10, 2.15, 2.0, '#4f3a2e');
    crowns.add(89.0, 2.6, -125.8, 1.15, 1.05, 1.25, .7, '#2f5624');
    // 2 arbolitos jóvenes finos simétricos a ambos lados del sendero rojo (er55_7)
    arbol(91.7, -118.4, .74, ['#507d34', '#5e8b3d'], 37);
    arbol(91.7, -123.3, .74, ['#507d34', '#5e8b3d'], 38);
    crowns.add(91.5, .75, -125.2, .65, .60, .65, 1.4, '#6b4844');  // arbusto rojizo bajo
    addCol(76.9, -124.2, XE, -117.5); addCol(XE - .45, -126.2, XE, -124.2);
    mapRects.push([76.9, -124.2, XE, -117.5, TEAL]);
  }

  // =========================================================================
  // 13) ER5 — PATIO CON MURETE GRIS, TEJIDO Y ÁRBOL ALTO (z = -126.2..-128.5, er55_8)
  // =========================================================================
  {
    bx(g, XE - .22, 0, -127.35, .28, 1.05, 2.3, '#88857a');
    rejaX(XE - .22, -128.4, -126.3, 1.05, 1.25, '#2b2f32', .24);
    bx(g, XE - .22, 0, -128.32, .14, 2.18, .72, '#5a3828');        // puertita angosta de madera junto a ER6
    arbol(91.8, -127.4, 1.38, ['#3d6b29', '#4c7932'], 39);
    addCol(XE - .38, -128.5, XE, -126.2);
  }

  // =========================================================================
  // 14) ER6 — CASONA ANTIGUA OSCURA PATINADA ESQUINA ENTRE RÍOS × JUJUY CON OCHAVA NE (x = 80.0..89.5, z = -128.5..-137.0, er55_8..10)
  // =========================================================================
  {
    const DRK = '#6e6a62', CH = 2.4, H = 4.85;
    const footInner = [[80.0, -136.52], [87.0, -136.52], [89.02, -134.5], [89.02, -128.5], [80.0, -128.5]];
    extrudePoly(footInner, 0, H, DRK);
    const roofPoly = [[80.0, ZJ], [87.1, ZJ], [XE, -134.6], [XE, -128.5], [80.0, -128.5]];
    extrudePoly(roofPoly, H, .14, '#66625a');

    // A) Frente Entre Ríos (x = 89.5, z = -128.5..-134.6)
    frontBandX(XE, .48, 0, H, -134.6, -128.5, [
      [-131.05, -128.75, .04, 2.38], [-132.75, -131.60, .06, 2.95], [-134.35, -133.10, 1.12, 2.55]
    ], DRK);
    addTexPlane(g, 6.10, 1.88, XE + .025, 3.88, -131.55, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .25,  2.95, XE + .025, 1.48, -128.625, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, 2.30, .57,  XE + .025, 2.665, -129.90, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .55,  2.95, XE + .025, 1.48, -131.325, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .35,  2.95, XE + .025, 1.48, -132.925, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, 1.25, 1.12, XE + .025, .56,  -133.725, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, 1.25, .40,  XE + .025, 2.75, -133.725, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .25,  2.95, XE + .025, 1.48, -134.475, Math.PI / 2, texDarkPatina, 2.8, 2.8);
    bx(g, XE + .04, 0, -133.70, .08, .72, 1.80, '#5a564f');
    bx(g, XE + .04, 4.18, -131.55, .10, .14, 6.10, '#5d5952');
    bx(g, XE - .24, .04, -129.90, .08, 2.32, 2.26, '#76383a');
    for (const gz of [-130.60, -129.90, -129.20]) bx(g, XE - .19, 1.92, gz, .04, .34, .52, '#2a2c30');
    for (const gz of [-130.25, -129.55]) bx(g, XE - .19, .06, gz, .03, 2.28, .03, '#4e2224');
    bx(g, XE + .04, 2.38, -129.90, .16, .12, 2.48, '#58544d');
    bx(g, XE - .24, .06, -132.18, .08, 2.88, 1.12, '#4e2b1e');
    bx(g, XE - .19, 1.35, -132.18, .04, 1.35, .94, '#361c12');
    bx(g, XE + .04, 2.95, -132.18, .12, .14, 1.34, '#5a564f');
    bx(g, XE - .24, 1.12, -133.72, .08, 1.42, 1.22, '#3a2218');
    bx(g, XE - .19, 2.12, -133.72, .05, .42, 1.18, '#dcdad2');
    bx(g, XE - .18, 1.14, -133.72, .04, 1.00, .05, '#5a3626');

    // B) OCHAVA NE REAL a 45° conectando (89.5, -134.6) con (87.1, -137.0)
    {
      const ochLen = Math.hypot(CH, CH) + .04;
      const og = group(88.3, -135.8, -Math.PI / 4);
      g.add(og);
      bx(og, 0, 0, .24, ochLen, H, .48, DRK);
      addTexPlane(og, ochLen, H, 0, H / 2, -.025, Math.PI, texDarkPatina, 2.8, 2.8);
      bx(og, 0, 0, -.04, ochLen, .72, .08, '#5a564f');
      bx(og, 0, 4.18, -.04, ochLen + .04, .14, .10, '#5d5952');
      bx(og, 0, 1.12, -.02, 1.28, 1.48, .10, '#55514a');
      bx(og, 0, 1.16, -.05, 1.14, 1.38, .06, '#3a2218');
      bx(og, 0, 1.16, -.08, .05, 1.38, .03, '#5a3626');
      addColOBB(88.3, -135.8, ochLen / 2, .30, -Math.PI / 4);
    }

    // C) Frente Jujuy compacto real (x = 80.0..87.1): puerta caoba vidriada + 2 ranuras horizontales en gris oscuro patinado!
    frontBandZ(ZJ, .48, 0, H, 80.0, 87.1, [
      [82.95, 84.25, .06, 2.82], [85.05, 85.95, 2.15, 2.48], [81.25, 82.15, 2.15, 2.48]
    ], DRK, -1);
    addTexPlane(g, 7.10, 2.00, 83.55, 3.84, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, 1.25, 2.84, 80.625, 1.42, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .90,  2.15, 81.70, 1.075, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .90,  .36,  81.70, 2.66, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .80,  2.84, 82.55, 1.42, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .80,  2.84, 84.65, 1.42, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .90,  2.15, 85.50, 1.075, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, .90,  .36,  85.50, 2.66, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    addTexPlane(g, 1.15, 2.84, 86.525, 1.42, ZJ - .025, Math.PI, texDarkPatina, 2.8, 2.8);
    bx(g, 81.47, 0, ZJ - .04, 2.94, .72, .08, '#5a564f');
    bx(g, 85.68, 0, ZJ - .04, 2.84, .72, .08, '#5a564f');
    bx(g, 83.55, 4.18, ZJ - .05, 7.10, .16, .12, '#5d5952');
    bx(g, 83.55, 4.38, ZJ - .04, 7.10, .46, .08, '#66625a');
    bx(g, 83.60, .06, ZJ + .24, 1.26, 2.74, .08, '#6e3a28');
    for (const gx of [83.25, 83.95]) for (const gy of [1.05, 1.65, 2.25]) bx(g, gx, gy, ZJ + .19, .38, .44, .04, '#2a3238');
    for (const vx of [85.50, 81.70]) bx(g, vx, 2.15, ZJ + .24, .88, .32, .08, '#2d2926');

    {
      const sg = group(91.2, -137.4);
      poleIn(sg, [0, 0, 0], [0, 2.95, 0], .04, '#1f3a8a');
      bx(sg, 0, 2.66, 0, .035, .24, 1.16, '#1f3a8a');
      signIn(sg, 'Entre Ríos 700-800', -.025, 2.78, 0, 1.14, .22, '#1f3a8a', '#ffffff', -Math.PI / 2);
      signIn(sg, 'Entre Ríos 700-800', .025, 2.78, 0, 1.14, .22, '#1f3a8a', '#ffffff', Math.PI / 2);
      bx(sg, 0, 2.38, 0, .96, .24, .035, '#1f3a8a');
      signIn(sg, 'Jujuy', 0, 2.50, .025, .94, .22, '#1f3a8a', '#ffffff', 0);
      signIn(sg, 'Jujuy', 0, 2.50, -.025, .94, .22, '#1f3a8a', '#ffffff', Math.PI);
      addCol(91.1, -137.5, 91.3, -137.3);
    }
    poles.add(89.8, 0, -135.8, .15, 7.6, .15, 0, '#6e5c4a'); addCol(89.65, -135.95, 89.95, -135.65);
    poleIn(g, [80.4, 0, -139.4], [80.4, 6.8, -139.4], .065, '#c46c52');
    poleIn(g, [80.4, 6.8, -139.4], [80.4, 7.2, -141.1], .045, '#c46c52');
    addCol(80.3, -139.5, 80.5, -139.3);
    arbol(91.7, -133.5, .98, ['#4c7832', '#5b863b'], 40);
    arbol(87.6, -139.2, 1.15, ['#426e2b', '#527f35'], 41);
    arbol(82.4, -139.2, 1.12, ['#4e7b34', '#5c883d'], 42);
    addCol(80.0, ZJ, 87.1, -128.5); addCol(87.1, -134.6, XE, -128.5);
    mapRects.push([80.0, ZJ, XE, -128.5, DRK]);
  }

  // =========================================================================
  // 15) JUJUY LADO SUR — J1..J5 (x = 80.0 -> 31.5 hasta el alero verde menta de Diablito Bar, juj55_1..8)
  // =========================================================================
  // Textura realista de piedra laja anaranjada irregular con juntas claras (J3 y J4)
  const texPiedraLaja = makeTex(c => {
    c.fillStyle = '#ddd4c4'; c.fillRect(0, 0, 512, 512);
    const cols = ['#c97b52', '#d48d62', '#b56742', '#cc835a', '#bd704a', '#dda078'];
    for (let row = 0; row < 12; row++) {
      const y0 = row * 43, rh = 38;
      let x = -((row % 3) * 28);
      while (x < 512) {
        const w = 48 + Math.floor(hsh(x * 1.7 + row * 13.3) * 58);
        c.fillStyle = cols[Math.floor(hsh(x * 3.1 + row * 7.9) * cols.length)];
        c.beginPath();
        c.moveTo(x + 4, y0 + 4);
        c.lineTo(x + w - 4, y0 + 2 + hsh(x + row) * 6);
        c.lineTo(x + w - 2, y0 + rh - 2);
        c.lineTo(x + 2, y0 + rh - hsh(x * 2 + row) * 5);
        c.closePath(); c.fill();
        x += w;
      }
    }
  });
  const texLadBlancoR = texBrick('#d8d2c8', ['#b87d68', '#c68d78', '#ad725e', '#d29c88'], 18, 52, 0);

  // ---- J1) Casa crema-amarillenta con viga/visera horizontal, puerta madera miel y 2 ventanas corredizas (x = 71.2..80.0, juj55_1 & 2) ----
  {
    const YCR = '#e8deba', FRZ = '#c4ba9a';
    bx(g, 75.6, 0, -130.6, 8.8, 4.65, 11.8, YCR);
    frontBandZ(ZJ, .46, 0, 4.65, 71.2, 80.0, [
      [77.05, 78.65, 1.12, 2.38], [74.65, 75.85, .06, 2.42], [72.05, 73.75, 1.12, 2.38]
    ], YCR, -1);
    bx(g, 75.6, 4.02, ZJ - .05, 8.82, .16, .12, FRZ);
    bx(g, 75.6, 4.22, ZJ - .04, 8.80, .42, .08, '#b6ac8c');
    bx(g, 75.6, 2.44, ZJ - .18, 8.80, .14, .42, '#cfc4a0');
    bx(g, 75.25, .06, ZJ + .24, 1.16, 2.34, .08, '#c68b38');
    bx(g, 75.55, .12, ZJ + .20, .32, 2.22, .04, '#5a4428');
    for (const [xa, xb] of [[77.05, 78.65], [72.05, 73.75]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 1.12, ZJ + .24, w, 1.24, .08, '#2d353c');
      bx(g, cx, 2.02, ZJ + .19, w, .32, .05, '#f0eee8');
      bx(g, cx, 1.12, ZJ + .18, .05, 1.22, .04, '#f0eee8');
    }
    arbol(76.2, -139.2, 1.15, ['#487430', '#58843a'], 43);
    arbol(71.8, -139.2, 1.02, ['#4e7b34', '#5c883d'], 44);
    addCol(71.2, ZJ, 80.0, -124.8);
    mapRects.push([71.2, ZJ, 80.0, -124.8, YCR]);
  }

  // ---- J2) Casa crema-amarillenta con viga borde mostaza, zócalo de ladrillo blanqueado + pilares rojos y porche remis (x = 62.4..71.2, juj55_2 & 3) ----
  {
    const YCR = '#eae0bc', MST = '#c89e44';
    bx(g, 66.8, 0, -130.6, 8.8, 4.65, 11.8, YCR);
    frontBandZ(ZJ, .46, 0, 4.65, 62.4, 71.2, [
      [69.75, 70.95, .06, 2.45], [67.15, 68.55, 1.12, 2.40],
      [64.55, 65.95, 1.12, 2.40], [62.65, 63.85, 1.12, 2.40]
    ], YCR, -1);
    bx(g, 66.8, 2.45, ZJ - .20, 8.82, .14, .46, MST);
    bx(g, 66.8, 4.18, ZJ - .05, 8.82, .14, .10, '#c8be9c');
    bx(g, 66.0, 0, ZJ - .03, 7.2, .96, .06, '#d8c2b6');
    addTexPlane(g, 7.2, .94, 66.0, .47, ZJ - .065, Math.PI, texLadBlancoR, 2.0, 2.0);
    for (const px of [69.55, 66.50, 63.95]) bx(g, px, 0, ZJ - .05, .28, .98, .08, '#a85a44');
    bx(g, 70.35, .06, ZJ + .32, 1.14, 2.38, .08, '#8a442c');
    for (const [xa, xb] of [[67.15, 68.55], [64.55, 65.95], [62.65, 63.85]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 1.12, ZJ + .24, w, 1.26, .08, '#363e44');
      bx(g, cx, 1.65, ZJ + .19, w, .72, .05, '#f2f0ea');
    }
    poles.add(66.4, 0, -137.4, .15, 7.6, .15, 0, '#9c988e'); addCol(66.25, -137.55, 66.55, -137.25);
    arbol(67.6, -139.2, 1.22, ['#426e2b', '#527f35'], 45);
    arbol(63.4, -139.2, 1.18, ['#487430', '#58843a'], 46);
    addCol(62.4, ZJ, 71.2, -124.8);
    mapRects.push([62.4, ZJ, 71.2, -124.8, YCR]);
  }

  // ---- J3) Casa crema con piedra laja naranja irregular, zaguán remetido con farol colgante, persiana y triple cornisa (x = 54.4..62.4, juj_d1) ----
  {
    const CR = '#ece7dc';
    bx(g, 58.4, 0, -130.5, 8.0, 4.35, 11.4, CR);                   // retrocedido a z = -136.20 para permitir zaguán bien profundo!
    frontBandZ(ZJ, .62, 0, 4.35, 54.4, 62.4, [
      [59.88, 61.62, .98, 2.42], [56.32, 58.18, .06, 2.48]
    ], CR, -1);
    // Triple cornisa clásica escalonada + visera saliente (juj_d1)
    bx(g, 58.4, 2.52, ZJ - .18, 8.04, .14, .40, '#dfd9cc');        // visera horizontal sobre aberturas
    bx(g, 58.4, 3.55, ZJ - .05, 8.04, .10, .10, '#d8d2c6');        // moldura inferior del friso
    bx(g, 58.4, 3.88, ZJ - .06, 8.06, .12, .12, '#cec8bc');        // moldura media
    bx(g, 58.4, 4.12, ZJ - .07, 8.08, .18, .14, '#bfb9ac');        // cornisa superior
    bx(g, 58.4, 4.30, ZJ - .05, 8.04, .08, .10, '#9c9688');        // remate gastado
    // Pilar central y zócalo continuo de PIEDRA LAJA ANARANJADA irregular (juj_d1)
    bx(g, 59.03, 0, ZJ - .03, 1.70, 2.52, .06, '#c87c52');
    addTexPlane(g, 1.70, 2.50, 59.03, 1.25, ZJ - .065, Math.PI, texPiedraLaja, 1.6, 1.6);
    bx(g, 58.95, 1.48, ZJ - .09, .18, .24, .04, '#2c2e30');        // medidor / timbre sobre el pilar de piedra
    bx(g, 60.95, 0, ZJ - .03, 2.90, .62, .06, '#c87c52');
    addTexPlane(g, 2.90, .60, 60.95, .30, ZJ - .065, Math.PI, texPiedraLaja, 1.6, 1.6);
    bx(g, 55.36, 0, ZJ - .03, 1.92, .62, .06, '#c87c52');
    addTexPlane(g, 1.92, .60, 55.36, .30, ZJ - .065, Math.PI, texPiedraLaja, 1.6, 1.6);
    // Ventana izquierda con persiana blanca acanalada + alféizar + puertita de servicio baja debajo (juj_d1)
    bx(g, 60.75, .98, ZJ + .26, 1.70, 1.42, .08, '#f0eee8');
    for (let wy = 1.06; wy <= 2.34; wy += .10) bx(g, 60.75, wy, ZJ + .21, 1.66, .018, .02, '#ccc8be');
    bx(g, 60.75, .94, ZJ + .08, 1.80, .06, .36, '#dcd6c8');
    bx(g, 61.35, .06, ZJ - .04, .48, .86, .06, '#e4e0d8');         // nicho/puertita baja blanca
    // Zaguán remetido profundo (x = 56.32..58.18): escalón, puerta blanca tablerada + 2 paños vidriados laterales + farol colgante de bronce!
    bx(g, 57.25, 0, ZJ + .25, 1.84, .12, .62, '#dcd6ca');          // escalón de entrada
    bx(g, 57.25, .12, ZJ + .54, .98, 2.30, .08, '#f4f2ec');        // puerta blanca principal
    for (const py of [.45, 1.35]) bx(g, 57.25, py, ZJ + .49, .72, .72, .03, '#e2ded6');
    bx(g, 57.25, 1.38, ZJ + .47, .07, .07, .04, '#8c7248');        // picaporte / llamador central
    for (const sx of [56.56, 57.94]) {                             // 2 paños vidriados laterales con rejita fina
      bx(g, sx, .18, ZJ + .54, .38, 2.22, .08, '#c8d0d4');
      bx(g, sx, .18, ZJ + .49, .025, 2.22, .025, '#8c8880');
    }
    poleIn(g, [56.65, 2.15, ZJ + .28], [56.65, 2.48, ZJ + .28], .018, '#3a2c24'); // farol colgante del zaguán
    bx(g, 56.65, 1.98, ZJ + .28, .20, .24, .20, '#6e4c36');
    arbol(60.6, -139.2, 1.15, ['#4c7932', '#5b873b'], 47);
    bx(g, 60.6, 1.25, -139.48, .28, .32, .22, '#4a4e52');          // tachito colgado en el tronco (juj_d1)
    arbol(57.8, -139.2, .95, ['#528036', '#608d40'], 48);
    addCol(54.4, ZJ, 62.4, -125.0);
    mapRects.push([54.4, ZJ, 62.4, -125.0, CR]);
  }

  // ---- J4) Portón carbón + Casita ocre/piedra con techo chapa negra acanalada, reja con faroles, poste y portón chapa (x = 41.5..54.4, juj_d2 & juj_d3) ----
  {
    const OCH = '#c89c5e', PLK = '#424846';
    // 1) Portón de tablas verticales gris carbón este (x = 51.4..54.4) + tinglado blanco curvo atrás (juj_d2)
    bx(g, 52.9, 0, ZJ + .26, 3.0, 2.24, .10, PLK);
    for (let gx = 51.48; gx <= 54.32; gx += .16) bx(g, gx, .04, ZJ + .19, .025, 2.16, .03, '#2d3230');
    bx(g, 52.9, 1.52, ZJ + .18, .22, .28, .03, '#f2f0ea');         // cartelito blanco "E"
    bx(g, 54.15, 1.12, ZJ + .18, .05, .18, .04, '#b8bcc0');        // pestillo
    // Tinglado blanco parabólico bajo visible atrás del portón carbón (juj_d2)
    { const sh = new THREE.Shape(); sh.moveTo(-2.1, 0); sh.quadraticCurveTo(0, .75, 2.1, 0); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 6.2, bevelEnabled: false }), lam({ color: '#e6e4dc' }));
      m.position.set(52.8, 2.55, -134.5); g.add(m); }
    // 2) Cerco frontal de piedra laja + 4 pilares con farolitos + reja negra ornamental con banda doble (x = 46.4..51.4, juj_d2 & juj_d3!)
    bx(g, 50.15, 0, ZJ + .10, 2.50, .54, .26, '#c89462');
    addTexPlane(g, 2.50, .52, 50.15, .26, ZJ - .04, Math.PI, texPiedraLaja, 1.4, 1.4);
    bx(g, 47.35, 0, ZJ + .10, 1.90, .54, .26, '#c89462');
    addTexPlane(g, 1.90, .52, 47.35, .26, ZJ - .04, Math.PI, texPiedraLaja, 1.4, 1.4);
    for (const px of [51.35, 49.02, 48.10, 46.45]) {
      bx(g, px, 0, ZJ + .10, .40, 2.06, .40, '#c89462');
      addTexPlane(g, .40, 2.04, px, 1.02, ZJ - .11, Math.PI, texPiedraLaja, 1.4, 1.4);
      bx(g, px, 2.06, ZJ + .10, .48, .09, .48, '#e6e0d4');         // capitel blanco
      bx(g, px, 1.78, ZJ - .12, .12, .18, .08, '#f4ebd0');         // farolito aplique en cada pilar (juj_d3!)
    }
    rejaZ(49.22, 51.15, ZJ + .10, .54, 1.42, '#1e2226', .13);
    rejaZ(46.65, 47.90, ZJ + .10, .54, 1.42, '#1e2226', .13);
    rejaZ(48.28, 48.86, ZJ + .10, .08, 1.88, '#1e2226', .13);      // portoncito peatonal
    // Franjas ornamentales horizontales en la reja + farol/buzón de pie adentro del jardín (juj_d3)
    for (const ry of [.76, 1.76]) {
      bx(g, 50.18, ry, ZJ + .10, 1.95, .025, .03, '#1e2226');
      bx(g, 47.28, ry, ZJ + .10, 1.25, .025, .03, '#1e2226');
    }
    poleIn(g, [47.72, 0, -136.1], [47.72, 1.25, -136.1], .03, '#262a2e');
    bx(g, 47.72, 1.22, -136.1, .22, .26, .18, '#363c40');
    flat.rect(47.9, -137.0, 49.2, -134.1, .085, '#cfc8bc');        // caminito de acceso al porche
    // 3) Casita retirada ocre/piedra en 3D real con faldón de chapa negra acanalada 3D + remate de ladrillo visto arriba! (juj_d2 & juj_d3!)
    bx(g, 48.9, 0, -129.0, 5.0, 3.55, 9.6, OCH);                   // núcleo retrocedido a z = -133.80
    frontBandZ(-134.2, .42, 0, 3.25, 46.4, 51.4, [
      [49.45, 50.55, .95, 2.18], [48.10, 48.95, .06, 2.24], [46.65, 47.75, .95, 2.18]
    ], OCH, -1);
    // Revestimiento piedra laja en esquina este de la casita (x = 50.55..51.4, juj_d2)
    addTexPlane(g, .85, 2.45, 50.975, 1.225, -134.225, Math.PI, texPiedraLaja, 1.4, 1.4);
    // Ventana izq persiana blanca + puerta blanca vidriada + ventana der con reja negra y cortina
    bx(g, 50.00, .95, -133.96, 1.06, 1.22, .08, '#eae8e0');
    for (let wy = 1.04; wy <= 2.10; wy += .10) bx(g, 50.00, wy, -134.01, 1.02, .018, .02, '#c8c6be');
    bx(g, 48.52, .06, -133.96, .82, 2.18, .08, '#f2f0ea');
    bx(g, 48.52, 1.15, -134.01, .52, .92, .04, '#3a464e');
    bx(g, 47.20, .95, -133.96, 1.06, 1.22, .08, '#dcdad2');
    rejaZ(46.68, 47.72, -134.12, .96, 1.20, '#22262a', .14);
    // Faldón inclinado de chapa trapezoidal negra con nervaduras 3D + remate de ladrillo visto arriba (juj_d2 & juj_d3!)
    {
      const rf = new THREE.Mesh(new THREE.BoxGeometry(5.26, .12, 1.38), lam({ color: '#393e42' }));
      rf.position.set(48.9, 2.86, -134.62); rf.rotation.x = -.66; rf.castShadow = true; g.add(rf);
      for (let rx = 46.45; rx <= 51.35; rx += .32) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(.045, .15, 1.38), lam({ color: '#262a2e' }));
        rib.position.set(rx, 2.88, -134.62); rib.rotation.x = -.66; g.add(rib);
      }
      // Hilada superior de ladrillo visto rematando el techo de chapa negra (juj_d2 & juj_d3)
      bx(g, 48.9, 3.24, -134.12, 5.06, .34, .34, '#b87b5e');
      addTexPlane(g, 5.06, .32, 48.9, 3.40, -134.30, Math.PI, texPiedraLaja, 1.6, 1.6);
      poleIn(g, [46.65, 3.4, -134.2], [46.65, 5.2, -134.2], .02, '#9ca0a4'); // antenita
    }
    // Cesto de basura en vereda + árboles
    for (const [dx, dz] of [[-.28, -.18], [.28, -.18], [-.28, .18], [.28, .18]]) poleIn(g, [49.4 + dx, 0, -139.2 + dz], [49.4 + dx, .76, -139.2 + dz], .018, '#282c30');
    bx(g, 49.4, .38, -139.2, .60, .38, .40, '#363c40'); addCol(49.05, -139.45, 49.75, -138.95);
    arbol(52.4, -139.2, 1.08, ['#4e7b34', '#5c883d'], 49);
    arbol(49.6, -139.2, 1.25, ['#426e2b', '#527f35'], 50);
    // 4) Portón carbón oeste (x = 43.6..46.4) + poste hormigón + pilar de ladrillo con arbusto + portón chapa galvanizada (x = 41.5..43.6)
    bx(g, 45.0, 0, ZJ + .26, 2.8, 2.24, .10, PLK);
    for (let gx = 43.68; gx <= 46.32; gx += .16) bx(g, gx, .04, ZJ + .19, .025, 2.16, .03, '#2d3230');
    poles.add(45.2, 0, -139.4, .22, 8.2, .22, 0, '#b8b4aa'); addCol(45.0, -139.6, 45.4, -139.2);
    bx(g, 43.55, 0, ZJ + .20, .52, 2.38, .44, '#9a6852');
    crowns.add(43.55, 2.68, ZJ + .45, .68, .55, .62, .4, '#3b6428');
    bx(g, 42.55, 0, ZJ + .28, 1.95, 1.72, .08, '#a4aaa6');
    for (const ry of [.65, 1.25, 1.68]) bx(g, 42.55, ry, ZJ + .22, 1.95, .045, .04, '#8c523c');
    addCol(46.4, -134.2, 51.4, -124.5); addCol(41.5, ZJ, 54.4, ZJ + .4);
    mapRects.push([46.4, -134.2, 51.4, -124.5, OCH]);
  }

  // ---- J5) Local blanco / peluquería con friso ladrillo visto, interior vidriado, reja abierta, AC + ala beige con toldo curvo (x = 31.5..41.5, juj_d4) ----
  {
    const WH = '#f2f1ec', TAN = '#cfc1a2';
    // Cuerpo principal retrocedido (z = -134.6..-124.8) para dejar interior real de la peluquería detrás del ventanal!
    bx(g, 38.15, 0, -129.8, 6.7, 5.05, 9.8, '#5a5c5e');            // medianera este oscura (juj55_6)
    // Antena satelital DirecTV arriba de la medianera este (juj_d2 & juj55_6!)
    poleIn(g, [41.3, 4.95, -134.2], [41.3, 5.55, -134.2], .025, '#6a7076');
    cylIn(g, 41.3, 5.58, -134.2, .32, .06, '#9ca2a8', Math.PI / 2).rotation.set(.45, .3, 0);
    frontBandZ(ZJ, .52, 0, 5.05, 34.8, 41.5, [
      [40.42, 41.08, .06, 2.24], [40.36, 41.14, 2.86, 3.78],
      [37.25, 38.62, .06, 2.36], [35.12, 36.45, 1.12, 2.22]
    ], WH, -1);
    // Friso superior de ladrillo visto antiguo (escalón más alto en el sector este x = 37.6..41.5, juj_d4!) + pilar este de ladrillo visto
    addTexPlane(g, 6.70, 1.12, 38.15,  4.48, ZJ - .025, Math.PI, texLadBlancoR, 1.9, 1.9);
    bx(g, 39.55, 5.05, ZJ + .26, 3.90, .20, .52, '#c4907c');       // parapeto escalonado más alto en mitad izq (juj_d4)
    addTexPlane(g, .38,  3.92, 40.19,  1.96, ZJ - .025, Math.PI, texLadBlancoR, 1.9, 1.9);
    addTexPlane(g, .36,  3.92, 41.32,  1.96, ZJ - .025, Math.PI, texLadBlancoR, 1.9, 1.9);
    addTexPlane(g, .78,  .64,  40.75,  2.55, ZJ - .025, Math.PI, texLadBlancoR, 1.9, 1.9);
    bx(g, 38.15, 4.94, ZJ - .05, 6.72, .12, .12, '#a8725e');       // cornisa de ladrillo
    bx(g, 37.90, 3.30, ZJ - .04, 1.25, .08, .06, '#dcd8ce');       // moldura dintel flotante sobre peluquería (juj_d4)
    bx(g, 35.80, 3.30, ZJ - .04, 1.15, .08, .06, '#dcd8ce');       // moldura dintel sobre ventana verde
    bx(g, 36.55, 0, ZJ - .03, 3.50, .38, .06, '#8a584a');          // zócalo húmedo rojizo abajo (juj_d4)
    // Puerta y ventana alta este con marcos blancos + farolito (juj_d4)
    bx(g, 40.75, .06,  ZJ + .26, .64, 2.18, .08, '#5a3a28');
    bx(g, 40.75, 2.86, ZJ + .26, .74, .90,  .08, '#4e3c32');
    bx(g, 40.75, 2.42, ZJ - .08, .12, .20,  .12, '#222426');       // farolito arriba puerta izq
    // Unidad split AC blanco con caño curvo + reja corrediza negra abierta al lado del ventanal (juj_d4!)
    bx(g, 39.65, 2.95, ZJ - .18, .76, .48,  .30, '#ecece8');
    cylIn(g, 39.78, 3.18, ZJ - .34, .16, .04, '#2d3238', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
    rejaZ(38.68, 40.02, ZJ - .08, .06, 2.34, '#22262a', .13);
    for (const ry of [.75, 1.55]) bx(g, 39.35, ry, ZJ - .08, 1.34, .025, .025, '#22262a');
    // Interior 3D real de la PELUQUERÍA (x = 37.25..38.62, z = ZJ..ZJ+2.2) con sillón, espejo, luz cálida y farol arriba! (juj_d4!)
    bx(g, 37.94, 0, ZJ + 1.15, 1.50, .08, 2.20, '#8c8a86');        // piso interior
    bx(g, 37.94, 2.42, ZJ + 1.15, 1.50, .08, 2.20, '#dcdad4');     // cielorraso interior
    bx(g, 37.18, 0, ZJ + 1.15, .08, 2.42, 2.20, '#c8ccc8');        // pared interior oeste
    bx(g, 38.70, 0, ZJ + 1.15, .08, 2.42, 2.20, '#c8ccc8');        // pared interior este
    bx(g, 37.94, .45, ZJ + 1.55, .48, .55, .48, '#282c30');        // sillón de peluquería!
    poleIn(g, [37.94, .08, ZJ + 1.55], [37.94, .48, ZJ + 1.55], .06, '#b8bcc0');
    bx(g, 38.30, .08, ZJ + .22, .56, 2.26, .04, '#b8c4c8');        // cortina/vidrio esmerilado lateral izq
    bx(g, 37.94, 2.52, ZJ - .09, .14, .24, .14, '#222426');        // farol colonial sobre la entrada
    // Ventana verde salvia con reja + arbolito fino contra la pared (juj_d4)
    bx(g, 35.78, 1.12, ZJ + .26, 1.30, 1.08, .08, '#364442');
    rejaZ(35.15, 36.42, ZJ - .02, 1.14, 1.04, '#5a7a54', .18);
    bx(g, 35.78, 1.66, ZJ - .02, 1.28, .03, .03, '#5a7a54');
    trunks.add(36.75, 0, ZJ - .55, .04, 1.75, .04, 0, '#5a4938');
    crowns.add(36.75, 1.85, ZJ - .55, .36, .42, .36, .7, '#5a4c42');
    // Ala oeste contigua beige envejecida con toldo curvo de chapa oxidada + lateral triangular cerrando contra J5 (x = 31.5..34.8, juj_d4!)
    bx(g, 33.15, 0, -130.8, 3.3, 5.05, 11.4, TAN);
    addTexPlane(g, 3.30, 1.12, 33.15, 4.48, ZJ - .025, Math.PI, texLadBlancoR, 1.9, 1.9);
    bx(g, 33.15, 4.94, ZJ - .05, 3.32, .12, .12, '#a8725e');
    bx(g, 34.15, .06, ZJ - .04, .92, 2.25, .08, '#324834');        // puerta verde oscura con reja
    rejaZ(33.72, 34.58, ZJ - .09, .08, 2.20, '#223224', .16);
    bx(g, 33.42, 1.25, ZJ - .05, .28, .42, .06, '#dcd8cc');        // caja medidor
    bx(g, 32.55, .78, ZJ - .04, 1.25, 1.32, .08, '#b6ac94');       // ventana tapiada vieja
    // Toldo de chapa oxidada inclinado + faldón lateral triangular este apuntando hacia la calle (-z, juj_d4!)
    bx(g, 33.20, 2.66, ZJ - 1.22, 3.42, .09, 2.55, '#a89684', -.16, 0);
    { const sk = new THREE.Shape(); sk.moveTo(0, 0); sk.lineTo(2.45, .68); sk.lineTo(0, 1.04); sk.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sk, { depth: .06, bevelEnabled: false }), lam({ color: '#9c8c7c' }));
      m.rotation.y = Math.PI / 2; m.position.set(34.86, 1.78, ZJ); g.add(m); }
    for (const px of [31.65, 33.45, 34.88]) poleIn(g, [px, 0, ZJ - 2.42], [px, 2.46, ZJ - 2.42], .035, '#4c524e');
    arbol(39.6, -139.2, 1.28, ['#3d6b29', '#4c7932'], 51);
    addCol(31.5, ZJ, 41.5, -124.8);
    mapRects.push([31.5, ZJ, 41.5, -124.8, WH]);
  }

  // =========================================================================
  // 16) INTERIOR REAL DE LA MANZANA (5,5) SEGÚN SATÉLITE (csat_full): galpones oxidados centrales, pileta, patios y arboleda
  // =========================================================================
  {
    // Medianeras divisorias interiores
    bx(g, 54.0, 0, -98.0, 36.0, 1.95, .20, '#c8c2b4');
    bx(g, 56.0, 0, -104.0, .20, 1.95, 44.0, '#c4beb2');
    bx(g, 73.5, 0, -96.0, .20, 1.95, 52.0, '#c4beb2');
    // Gran galpón central de techo de chapa oxidada a dos aguas + anexo blanco (satélite csat_full: x = 44..64, z = -108..-86!)
    bx(g, 53.5, 0, -93.0, 14.0, 3.65, 11.0, '#c8c2b6');
    gableIn(g, 53.5, 3.65, -93.0, 14.2, 1.45, 11.2, '#8b5e4a', 0);
    bx(g, 56.0, 0, -103.5, 11.5, 3.45, 9.5, '#d4cec2');
    bx(g, 56.0, 3.46, -103.5, 11.8, .14, 9.8, '#926754', .06, 0);
    bx(g, 64.5, 0, -86.5, 9.5, 3.25, 8.8, '#e6e4de');              // volumen techo blanco junto al galpón central
    bx(g, 64.5, 3.26, -86.5, 9.7, .12, 9.0, '#d2d0ca');
    // Pequeña pileta celeste en patio interior norte (visible en satélite csat_full: x = 51..56, z = -117..-113)
    flat.rect(50.8, -117.4, 56.2, -112.8, .088, '#d4cec2');
    flat.rect(51.4, -116.8, 55.6, -113.4, .098, '#46a8d4');
    // Galponcito techo chapa atrás de Jujuy (x = 38..48, z = -121..-115)
    bx(g, 43.0, 0, -118.0, 9.5, 3.10, 6.2, '#cfc8bc');
    bx(g, 43.0, 3.12, -118.0, 9.8, .12, 6.5, '#8c9298', .08, 0);
    // Arboleda interior real de patios (satélite csat_full)
    const intCols = ['#2c5422', '#356028', '#3f6d2e', '#264a1e'];
    for (const [tx, tz, s, k] of [
      [42.5, -78.5, 1.35, 91], [48.5, -81.0, 1.25, 92], [58.0, -78.0, 1.40, 93],
      [66.5, -96.5, 1.45, 94], [69.5, -102.0, 1.30, 95], [64.0, -114.0, 1.35, 96],
      [69.0, -119.5, 1.25, 97], [44.0, -105.0, 1.30, 98], [39.5, -92.5, 1.25, 99], [78.5, -75.5, 1.25, 100]
    ]) arbol(tx, tz, s, intCols, k);
    addCol(46.5, -98.5, 60.5, -87.5); addCol(50.2, -108.2, 61.8, -98.8); addCol(59.8, -90.9, 69.2, -82.1);
    mapRects.push([46.5, -98.5, 60.5, -87.5, '#8b5e4a'], [50.2, -108.2, 61.8, -98.8, '#926754'], [59.8, -90.9, 69.2, -82.1, '#e6e4de']);
  }
}
