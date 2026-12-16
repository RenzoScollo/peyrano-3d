import { ruralReliefY } from '../world/terrain.js';

// Manzana completa (2,2): Bv. Independencia (O, x = -284.0, sin cordón), Monguillot (N, z = -433.0, cordón),
// Santa Fe (E, x = -199.5, cordón) y Bv. Lavalle (S, z = -348.5, cordón).
// Base elevada a altura de manzana con cordón (.205 -> .220) sin veredas de cemento y talud suave en Bv. Independencia.
// Esquina NO (Bv. Independencia × Monguillot): casa quinta blanca con zócalo de piedra laja, techo inclinado de tejas naranja,
// cochera, ala baja, quincho trasero con 2 chimeneas, pileta con solárium, portón de doble arco, murete/reja, tapial y cerco vivo de fotinia.
// Resto del lote (en L): alambrado perimetral, frutales, casilla de madera, cortaderas y árboles de pimienta sobre Santa Fe.
// Cuadrante SO: plaza / potrero abierto con canchita de fútbol (2 arcos blancos simples, penales en arco norte) y arbolado verde.
export function buildLavalleSfMongInd(ctx) {
  const {
    THREE, addBush, addCarCol, addCol, addFloor, addTree, bx, cylIn, flat,
    group, lam, mapLabels, mapRects, plazaRects, poleIn, poles, scene, trims, walls
  } = ctx;

  const X0 = -284.0, X1 = -199.5, Z0 = -433.0, Z1 = -348.5;
  const Y0 = .22;            // altura física/visual de la manzana elevada (flat.rect .205 -> .220)
  const SLOPE_W = .75;       // transición suave de pasto sobre Bv. Independencia (sin cordón)

  // Excluir toda la manzana de relleno automático y árboles aleatorios
  plazaRects.push([X0 - 1, Z0 - 1, X1 + 1, Z1 + 1]);

  // 1) Base elevada de césped (sin veredas de cemento) + piso físico
  flat.rect(X0 + SLOPE_W, Z0, X1, Z1, .205, '#5f9140');
  addFloor(X0 + SLOPE_W, Z0, X1, Z1, Y0);
  mapRects.push([X0, Z0, X1, Z1, '#4c8e3d']);

  // Talud verde inclinado sobre Bv. Independencia (x = X0..X0+SLOPE_W) para cerrar sin hueco hasta la calle de ripio
  {
    const segs = 12, pos = [], idx = [];
    for (let k = 0; k <= segs; k++) {
      const z = Z0 + (Z1 - Z0) * k / segs;
      pos.push(X0, .022, z, X0 + SLOPE_W, Y0, z);
      if (k < segs) {
        const b = k * 2;
        idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
    }
    const gSlope = new THREE.BufferGeometry();
    gSlope.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    gSlope.setIndex(idx);
    gSlope.computeVertexNormals();
    const mSlope = new THREE.Mesh(gSlope, lam({ color: '#5f9140', side: THREE.DoubleSide }));
    mSlope.receiveShadow = true;
    scene.add(mSlope);
  }

  // 2) Cordones de hormigón gris en Monguillot (N), Santa Fe (E) y Bv. Lavalle (S) — NO en Bv. Independencia (O)
  const curbLine = (ax, az, bx2, bz) => {
    const L = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.ceil(L / 9)), step = L / n;
    const horiz = Math.abs(bx2 - ax) > Math.abs(bz - az);
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, tm = (k + .5) / n;
      const x0 = ax + (bx2 - ax) * t0, z0 = az + (bz - az) * t0;
      const x1 = ax + (bx2 - ax) * t1, z1 = az + (bz - az) * t1;
      const x = ax + (bx2 - ax) * tm, z = az + (bz - az) * tm;
      const dy = ruralReliefY(x1, z1) - ruralReliefY(x0, z0);
      const rx = horiz ? 0 : -Math.atan2(dy, step);
      const rz = horiz ? Math.atan2(dy, step) : 0;
      trims.add(x, -.04, z, horiz ? step + .02 : .14, .285, horiz ? .14 : step + .02, 0, '#a9aaa8', rx, rz);
    }
  };
  // Monguillot (N), con rebaje vehicular frente al portón de la casa (x = -263.4..-257.4)
  curbLine(X0 + SLOPE_W, Z0, -263.5, Z0);
  curbLine(-257.3, Z0, X1, Z0);
  addCarCol(X0 + SLOPE_W, Z0 - .1, -263.5, Z0 + .2);
  addCarCol(-257.3, Z0 - .1, X1, Z0 + .2);
  // Santa Fe (E)
  curbLine(X1, Z0, X1, Z1);
  addCarCol(X1 - .2, Z0, X1 + .1, Z1);
  // Bv. Lavalle (S)
  curbLine(X0 + SLOPE_W, Z1, X1, Z1);
  addCarCol(X0 + SLOPE_W, Z1 - .2, X1, Z1 + .1);

  // 3) Subdivisión: Plaza / potrero (SO: x = -284..-230, z = -402.5..-348.5)
  const PLAZA_X1 = -230.0, PLAZA_Z0 = -402.5;
  const gBlock = group(0, 0);

  // Canchita de fútbol de potrero: 2 arcos metálicos blancos simples (sin palo de apoyo atrás)
  // Arco norte en z = -393.25 (equidistancia entre -384 y ligustros -402.5; sede de penales)
  // Arco sur en z = -356.0 (cerca de Bv. Lavalle)
  const addSimpleGoal = (gx, gz) => {
    const gg = group(gx, gz);
    const W = 4.6, H = 2.15, r = .042, col = '#e2e5e8';
    poleIn(gg, [-W / 2, Y0, 0], [-W / 2, Y0 + H, 0], r, col);
    poleIn(gg, [W / 2, Y0, 0], [W / 2, Y0 + H, 0], r, col);
    poleIn(gg, [-W / 2 - .04, Y0 + H, 0], [W / 2 + .04, Y0 + H, 0], r, col);
    addCol(gx - W / 2 - .1, gz - .1, gx - W / 2 + .1, gz + .1);
    addCol(gx + W / 2 - .1, gz - .1, gx + W / 2 + .1, gz + .1);
  };
  addSimpleGoal(-257.0, -356.0);    // arco sur (cerca de Bv. Lavalle)
  addSimpleGoal(-257.0, -393.25);   // arco norte (equidistante a los ligustros, con minijuego de penales)
  mapLabels.push([-257.0, -374.6, 'Canchita']);

  // Postes de madera del tendido eléctrico sobre Bv. Lavalle
  for (const px of [-276.5, -254.0, -231.5, -208.5]) {
    const pg = group(px, -351.8);
    cylIn(pg, 0, Y0 + 3.7, 0, .11, 7.4, '#7d6e5c');
    bx(pg, 0, Y0 + 7.15, 0, 1.55, .11, .11, '#6e5f4e');
    for (const ax of [-.65, 0, .65]) cylIn(pg, ax, Y0 + 7.34, 0, .055, .14, '#8d969c');
    addCol(px - .15, -351.95, px + .15, -351.65);
  }

  // 4) Perímetros: esquina NO (casa quinta + pileta) y resto del lote cercado con alambrado
  const FENCE_S = -352.0, FENCE_E = -202.2, FENCE_N = -429.2, FENCE_W = -281.0;
  const HOUSE_X0 = -263.5, HOUSE_X1 = -242.0;
  const meshMat = lam({ color: '#7e868c', transparent: true, opacity: .30, side: THREE.DoubleSide });

  const addWireFence = (ax, az, bx2, bz, hasMesh = true) => {
    const L = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(L / 3.4)), H = 1.65;
    for (let i = 0; i <= n; i++) {
      const px = ax + (bx2 - ax) * i / n, pz = az + (bz - az) * i / n;
      walls.add(px, Y0, pz, .11, H, .11, 0, '#786e60');
    }
    for (const y of [.38, .82, 1.24, 1.58]) poleIn(gBlock, [ax, Y0 + y, az], [bx2, Y0 + y, bz], .014, '#8f969c');
    if (hasMesh && L > .4) {
      const ang = Math.atan2(-(bz - az), bx2 - ax);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(L, H - .14), meshMat);
      m.position.set((ax + bx2) / 2, Y0 + H / 2 + .04, (az + bz) / 2);
      m.rotation.y = ang;
      scene.add(m);
    }
    addCol(Math.min(ax, bx2) - .10, Math.min(az, bz) - .10, Math.max(ax, bx2) + .10, Math.max(az, bz) + .10);
  };

  // Esquinero robusto de palos de quebracho + riendas diagonales en (-230, -352)
  {
    const eg = group(PLAZA_X1, FENCE_S);
    for (let k = 0; k < 5; k++) cylIn(eg, k * .19 - .05, Y0 + .86, 0, .095, 1.72, k % 2 ? '#6e6050' : '#7b6c5a');
    poleIn(eg, [.72, Y0 + 1.48, 0], [2.1, Y0, 0], .065, '#6e6050');
    poleIn(eg, [0, Y0 + 1.48, -.08], [0, Y0, -1.65], .065, '#6e6050');
    addCol(PLAZA_X1 - .2, FENCE_S - .2, PLAZA_X1 + .9, FENCE_S + .2);
  }

  // Perímetro de alambrado del parque (resto de la manzana)
  addWireFence(PLAZA_X1 + .85, FENCE_S, FENCE_E, FENCE_S);       // frente Bv. Lavalle (sector SE)
  addWireFence(PLAZA_X1, FENCE_S, PLAZA_X1, PLAZA_Z0);           // divisoria interna Este (plaza | parque)
  addWireFence(FENCE_E, FENCE_S, FENCE_E, FENCE_N);              // frente Santa Fe (E)
  addWireFence(FENCE_E, FENCE_N, HOUSE_X1, FENCE_N);             // frente Monguillot al este del tapial

  // Cerco vivo tupido de ligustros/fotinia (verde con puntas rojizas) rodeando la esquina NO y borde norte de la plaza
  const addPhotiniaHedge = (ax, az, bx2, bz, h = 2.05, w = .95) => {
    const L = Math.hypot(bx2 - ax, bz - az), horiz = Math.abs(bx2 - ax) > Math.abs(bz - az);
    const cx = (ax + bx2) / 2, cz = (az + bz) / 2;
    walls.add(cx, Y0, cz, horiz ? L : w, h - .18, horiz ? w : L, 0, '#2d5e26');
    walls.add(cx, Y0 + h - .20, cz, horiz ? L : w * .92, .22, horiz ? w * .92 : L, 0, '#6e3226');
    const n = Math.max(2, Math.round(L / 4.0));
    for (let k = 0; k < n; k++) {
      const t = (k + .5) / n, px = ax + (bx2 - ax) * t, pz = az + (bz - az) * t;
      walls.add(px, Y0 + h * .48, pz, horiz ? 2.2 : w + .24, h * .50, horiz ? w + .24 : 2.2, 0, k % 2 ? '#346b2c' : '#265420');
    }
    addCol(Math.min(ax, bx2) - w / 2, Math.min(az, bz) - w / 2, Math.max(ax, bx2) + w / 2, Math.max(az, bz) + w / 2);
    mapRects.push([Math.min(ax, bx2) - w / 2, Math.min(az, bz) - w / 2, Math.max(ax, bx2) + w / 2, Math.max(az, bz) + w / 2, '#2d6326']);
  };
  addPhotiniaHedge(FENCE_W, PLAZA_Z0, PLAZA_X1, PLAZA_Z0);       // divisoria norte plaza (ligustros)
  addPhotiniaHedge(FENCE_W, FENCE_N, FENCE_W, PLAZA_Z0);         // borde Bv. Independencia norte
  addPhotiniaHedge(FENCE_W, FENCE_N, HOUSE_X0 - .3, FENCE_N);    // borde Monguillot al oeste de la casa
  addWireFence(FENCE_W - .55, FENCE_N, FENCE_W - .55, PLAZA_Z0, false);
  addWireFence(FENCE_W, FENCE_N - .55, HOUSE_X0 - .3, FENCE_N - .55, false);

  // =========================================================================
  // 5) CASA QUINTA ESQUINA MONGUILLOT & BV. INDEPENDENCIA (modelo detallado + tapial + pileta)
  // =========================================================================
  {
    const g = group(0, 0);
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

    // Entrada adoquinada terracota + acceso a la cochera (sobre la base elevada)
    flat.rect(-265.2, -432.85, -249.6, -429.2, .210, '#a27459');
    flat.rect(-264.6, -429.2, -250.2, -422.2, .210, '#ac7d62');
    flat.rect(-263.4, -422.2, -257.6, -417.0, .210, '#b5ac9c');

    // Tapial blanco/gris este de la quinta (separa la casa del monte de frutales hasta el cerco de la plaza)
    const tapLen = PLAZA_Z0 - FENCE_N;
    const tapCz = (FENCE_N + PLAZA_Z0) / 2;
    bx(g, -242.0, Y0, tapCz, 0.28, 2.05, tapLen, '#cac8c0');
    bx(g, -242.0, Y0 + 2.05, tapCz, 0.34, 0.08, tapLen + 0.1, '#b5b2aa');
    addCol(-242.2, FENCE_N, -241.8, PLAZA_Z0);
    mapRects.push([-242.2, FENCE_N, -241.8, PLAZA_Z0, '#b5b2aa']);

    // Frente de la casa sobre Monguillot (x: -263.5 .. -242.0, z = -429.15)
    bx(g, -263.3, Y0, -429.15, 0.56, 2.05, 0.56, '#f2efe8');
    bx(g, -263.3, Y0 + 2.05, -429.15, 0.64, 0.12, 0.64, '#dfd8cb');
    // Farolito negro sobre pilar izquierdo del portón
    bx(g, -263.3, Y0 + 2.17, -429.15, 0.26, 0.34, 0.26, '#23262a');
    bx(g, -263.3, Y0 + 2.24, -429.15, 0.18, 0.18, 0.28, '#fff0c4');
    bx(g, -257.4, Y0, -429.15, 0.48, 2.02, 0.48, '#f2efe8');
    bx(g, -249.6, Y0, -429.15, 0.44, 1.98, 0.44, '#f2efe8');
    bx(g, -242.3, Y0, -429.15, 0.44, 1.98, 0.44, '#f2efe8');

    // Portón vehicular doble negro con arcos (-263.0 .. -257.7)
    {
      const px = -260.35, pz = -429.15, pw = 5.3;
      bx(g, px, Y0 + 0.04, pz, pw, 0.08, 0.06, '#22252a');
      bx(g, px, Y0 + 0.92, pz, pw, 0.06, 0.06, '#22252a');
      bx(g, px, Y0 + 1.56, pz, pw, 0.06, 0.06, '#22252a');
      for (let k = 0; k <= 24; k++) {
        const bx2 = px - pw / 2 + (pw * k) / 24;
        const u = ((k % 12) - 6) / 6;
        const arcH = 1.62 + 0.34 * (1 - u * u);
        bx(g, bx2, Y0 + 0.04, pz, 0.032, arcH, 0.035, '#1e2125');
      }
      bx(g, px, Y0 + 0.08, pz, pw - 0.1, 0.78, 0.02, '#2d3136');
      addCol(px - pw / 2, pz - 0.2, px + pw / 2, pz + 0.2);
    }

    // Murete bajo de piedra laja + reja negra (-257.4 .. -242.4)
    texBox(g, -249.9, Y0, -429.15, 14.8, 0.56, 0.26, lajaTex, 0xffffff);
    bx(g, -249.9, Y0 + 0.56, -429.15, 14.8, 0.08, 0.32, '#d8d0c2');
    for (let kx = -257.1; kx <= -242.6; kx += 0.22) {
      bx(g, kx, Y0 + 0.64, -429.15, 0.03, 1.24, 0.03, '#22252a');
    }
    bx(g, -249.9, Y0 + 1.78, -429.15, 14.8, 0.04, 0.04, '#22252a');
    addCol(-257.4, -429.35, -242.2, -428.95);

    // Canasto de basura negro en la vereda de Monguillot
    poles.add(-251.5, Y0, -431.4, 0.06, 0.92, 0.06, 0, '#1f2226');
    bx(g, -251.5, Y0 + 0.85, -431.4, 0.54, 0.36, 0.38, '#23272c');
    bx(g, -251.5, Y0 + 0.92, -431.4, 0.42, 0.22, 0.28, '#dcdad0');
    addCol(-251.8, -431.7, -251.2, -431.1);

    // CASA PRINCIPAL DE LA QUINTA (x: -263.5 .. -245.5, z: -424.5 .. -410.4)
    bx(g, -254.2, Y0, -420.5, 8.8, 3.05, 6.8, '#f3f1ea');
    texBox(g, -254.2, Y0, -423.94, 8.84, 0.85, 0.08, lajaTex);
    bx(g, -255.8, Y0 + 0.85, -423.95, 1.1, 2.05, 0.06, '#eceae2');
    bx(g, -255.8, Y0 + 1.55, -423.98, 0.55, 0.85, 0.04, '#33424c');
    for (const wx of [-253.2, -251.2]) {
      bx(g, wx, Y0 + 1.05, -423.95, 1.25, 1.1, 0.06, '#e8e5dc');
      bx(g, wx, Y0 + 1.10, -423.98, 1.12, 0.96, 0.04, '#2d3b45');
    }
    // Remate triangular blanco arriba del cuerpo principal
    {
      const shape = new THREE.Shape();
      shape.moveTo(-4.4, 3.05);
      shape.lineTo(4.4, 3.05);
      shape.lineTo(4.4, 4.65);
      shape.closePath();
      const ext = new THREE.ExtrudeGeometry(shape, { depth: 6.8, bevelEnabled: false });
      ext.translate(0, 0, -3.4);
      const gm = new THREE.Mesh(ext, lam({ color: '#f3f1ea' }));
      gm.position.set(-254.2, Y0, -420.5);
      gm.castShadow = true; gm.receiveShadow = true;
      g.add(gm);
    }
    // Faldón inclinado de tejas naranja + cenefa + chimenea negra metálica + antena parabólica
    const roofAng = Math.atan2(1.6, 8.8);
    const roofLen = Math.hypot(8.8, 1.6) + 0.7;
    texBox(g, -254.2, Y0 + 3.72, -420.5, roofLen, 0.16, 7.3, tejaTex, 0xffffff, 0, roofAng);
    bx(g, -254.2, Y0 + 3.68, -424.12, roofLen, 0.14, 0.12, '#c86036', 0, roofAng);
    cylIn(g, -253.6, Y0 + 4.65, -421.8, 0.14, 1.2, '#222428');
    bx(g, -253.6, Y0 + 5.22, -421.8, 0.36, 0.08, 0.36, '#2a2d32');
    poleIn(g, [-255.2, Y0 + 3.7, -420.6], [-255.2, Y0 + 4.4, -420.6], 0.04, '#888d92');
    bx(g, -255.1, Y0 + 4.35, -420.7, 0.55, 0.45, 0.10, '#cfd4d8', 0.35, 0);

    // Ala oeste: cochera cubierta con vano sombreado y techo de tejas
    bx(g, -260.8, Y0, -420.5, 4.4, 2.75, 6.2, '#e6e3da');
    bx(g, -260.8, Y0 + 0.05, -423.62, 3.8, 2.25, 0.08, '#1e262e');
    texBox(g, -260.8, Y0 + 2.74, -420.5, 4.8, 0.16, 6.6, tejaTex, 0xffffff, 0, 0.10);

    // Ala este: cuerpo bajo de tejas con zócalo de laja y ventana enrejada
    bx(g, -247.5, Y0, -421.2, 4.4, 2.75, 5.2, '#f3f1ea');
    texBox(g, -247.5, Y0, -423.82, 4.42, 0.85, 0.06, lajaTex);
    bx(g, -247.5, Y0 + 1.12, -423.84, 1.4, 1.05, 0.06, '#e8e5dc');
    bx(g, -247.5, Y0 + 1.17, -423.87, 1.25, 0.92, 0.04, '#2d3b45');
    for (let gx = -248.05; gx <= -246.95; gx += 0.18) bx(g, gx, Y0 + 1.17, -423.91, 0.02, 0.92, 0.02, '#22252a');
    texBox(g, -247.5, Y0 + 2.76, -421.2, 4.8, 0.18, 5.6, tejaTex, 0xffffff, 0.12, 0);

    // Volumen posterior más alto (quincho blanco + 2 chimeneas blancas rectangulares)
    bx(g, -254.0, Y0, -413.2, 10.6, 4.15, 5.2, '#f2efe8');
    bx(g, -254.0, Y0 + 4.15, -413.2, 10.8, 0.22, 5.4, '#e2dfd6');
    bx(g, -249.8, Y0 + 4.15, -411.8, 0.95, 1.85, 0.72, '#f4f2ec');
    bx(g, -255.8, Y0 + 4.15, -411.6, 0.72, 1.45, 0.62, '#f4f2ec');
    addCol(-263.2, -424.1, -245.1, -410.4);
    mapRects.push([-263.2, -424.1, -245.1, -410.4, '#c95c31']);

    // PILETA RECTANGULAR CON SOLÁRIUM (oeste de la casa, detrás del cerco vivo)
    flat.rect(-277.8, -418.2, -267.8, -405.8, .210, '#dfd9cb');
    bx(g, -272.8, Y0 + 0.01, -412.0, 4.6, 0.08, 8.4, '#ebe5d8');
    bx(g, -272.8, Y0 + 0.05, -412.0, 3.8, 0.06, 7.6, '#39a3db');
    mapRects.push([-274.8, -416.2, -270.8, -407.8, '#39a3db']);
  }

  // Casilla/galponcito chico de madera en el parque SE
  {
    const cg = group(-220.5, -395.5);
    bx(cg, 0, Y0, 0, 2.6, 1.95, 2.2, '#7d6248');
    bx(cg, 0, Y0 + 1.95, 0, 2.9, .16, 2.5, '#634d38');
    addCol(-221.9, -396.7, -219.1, -394.3);
    mapRects.push([-221.9, -396.7, -219.1, -394.3, '#7d6248']);
  }

  // Mata grande de cortaderas en la esquina Monguillot × Santa Fe
  {
    const cg = group(-203.2, -428.2);
    addBush(-203.2, -428.2, 1.7, Y0);
    for (const [dx, dz, h] of [[-.5, -.3, 2.5], [.2, -.5, 2.7], [.6, .2, 2.4], [-.2, .5, 2.6], [.1, .1, 2.8]]) {
      poleIn(cg, [dx * .4, Y0 + .5, dz * .4], [dx, Y0 + h, dz], .03, '#7b8c52');
      cylIn(cg, dx, Y0 + h + .18, dz, .11, .45, '#d8ceb4');
    }
  }

  // 6) Árboles (TODOS con hojas verdes de verano!) y árboles de pimienta (aguaribay) sobre Santa Fe
  const LEAF_COLS = ['#2e6b28', '#3a7a30', '#34702c', '#428236', '#285e23'];
  const greenTree = (x, z, sc = 1, k = 0) => addTree(x, z, sc, false, [LEAF_COLS[k % LEAF_COLS.length]], '#5b4a3a', Y0);

  // Árbol de pimienta (aguaribay): tronco inclinado/ramificado + copa amplia colgante verde claro-grisáceo
  const addPepperTree = (x, z, sc = 1, rot = 0) => {
    const pg = group(x, z, rot);
    const trunkCol = '#5c4b3c';
    const leafA = '#587d4b', leafB = '#678c58', leafC = '#486c3d';
    poleIn(pg, [0, Y0, 0], [.45 * sc, Y0 + 1.8 * sc, .15 * sc], .24 * sc, trunkCol);
    poleIn(pg, [.45 * sc, Y0 + 1.8 * sc, .15 * sc], [1.1 * sc, Y0 + 3.4 * sc, .35 * sc], .16 * sc, trunkCol);
    poleIn(pg, [.35 * sc, Y0 + 1.5 * sc, .10 * sc], [-.65 * sc, Y0 + 3.1 * sc, -.35 * sc], .15 * sc, trunkCol);
    const blobs = [
      [.2, 4.4, .1, 2.5, 1.9, 2.5, leafA],
      [1.4, 3.8, .5, 1.9, 1.6, 1.9, leafB],
      [-1.1, 3.7, -.4, 1.8, 1.5, 1.8, leafA],
      [.3, 5.4, -.1, 1.9, 1.5, 1.9, leafB],
      [1.7, 2.7, .6, 1.3, 1.4, 1.3, leafC],
      [-1.3, 2.6, -.5, 1.2, 1.3, 1.2, leafC],
      [.1, 3.1, 1.3, 1.5, 1.4, 1.5, leafA],
      [-.1, 3.2, -1.2, 1.5, 1.4, 1.5, leafB],
    ];
    for (const [bx2, by2, bz2, sx, sy, sz, col] of blobs) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), lam({ color: col }));
      m.scale.set(sx * sc, sy * sc, sz * sc);
      m.position.set(bx2 * sc, Y0 + by2 * sc, bz2 * sc);
      m.castShadow = true; m.receiveShadow = true;
      pg.add(m);
    }
    addCol(x - .35, z - .35, x + .35, z + .35);
  };

  // Fila de árboles grandes sobre Bv. Lavalle (entre cordón y potrero/alambrado)
  const lavXs = [-279.0, -271.5, -263.5, -256.0, -248.0, -240.0, -233.5, -225.5, -216.5, -206.5];
  lavXs.forEach((tx, k) => greenTree(tx, -350.8, 1.05 + (k % 3) * .12, k));
  addBush(-264.4, -351.2, 1.15, Y0);

  // Fila de árboles grandes sobre Bv. Independencia
  const indZs = [-355.5, -363.5, -371.5, -379.5, -387.5, -395.5, -403.5, -414.0, -424.5];
  indZs.forEach((tz, k) => greenTree(-281.4, tz, 1.15 + (k % 3) * .12, k + 1));

  // Árboles del lado de adentro de la plaza contra los ligustros (5 marcados) y contra el alambrado este (4 en total)
  const plazaEdgeTrees = [
    [-275.5, -400.0, 1.45],
    [-269.5, -400.3, 1.05],
    [-254.0, -400.4, .95],
    [-246.5, -400.4, 1.00],
    [-238.5, -399.8, 1.48],
    [-232.3, -361.5, 1.38],
    [-232.3, -369.5, 1.08],
    [-232.3, -377.5, 1.12],
    [-232.3, -386.5, 1.12],
  ];
  plazaEdgeTrees.forEach(([tx, tz, sc], k) => greenTree(tx, tz, sc, k + 2));

  // Árboles de pimienta (aguaribay) sobre la vereda de pasto de Santa Fe
  addPepperTree(-200.9, -388.5, 1.15, .4);
  addPepperTree(-200.9, -376.5, 1.25, 2.1);
  addPepperTree(-200.9, -364.5, 1.18, 4.2);
  greenTree(-200.9, -382.5, .62, 2);
  greenTree(-200.9, -354.5, .95, 1);

  // Arbolito verde pegado al lado este del tapial de la casa
  greenTree(-240.2, -424.5, .75, 1);

  // Parque abierto al este del tapial: grilla ordenada de frutales + arbolitos dispersos hacia Bv. Lavalle
  const parkSmallTrees = [
    [-235, -424, .65], [-228, -424, .60], [-221, -424, .64], [-214, -424, .58],
    [-235, -417, .62], [-228, -417, .66], [-221, -417, .60], [-214, -417, .62],
    [-235, -410, .64], [-228, -410, .60], [-221, -410, .65], [-214, -410, .58],
    [-222, -399, 1.22],
    [-225, -388, .66], [-215, -386, .60], [-207, -388, .64],
    [-224, -374, .62], [-215, -372, .58], [-208, -374, .60],
    [-222, -360, .56], [-213, -359, .52]
  ];
  parkSmallTrees.forEach(([tx, tz, sc], k) => greenTree(tx, tz, sc, k));
  for (const [bx2, bz2, sc] of [[-219, -357, 1.05], [-210, -365, 1.15], [-216, -377, 1.0], [-209, -405, 1.15]]) {
    addBush(bx2, bz2, sc, Y0);
  }
}
