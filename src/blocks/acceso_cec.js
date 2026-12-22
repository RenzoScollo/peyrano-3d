// Centro Empleados de Comercio de Peyrano (CEC) — Acceso a Peyrano, lado oeste (curva S, x ≈ -82..21, z ≈ -1245..-1125)
// Modelado según fotos reales (aéreas, Street View y fotos de piso):
// · Portón de acceso de ladrillo visto con pilares rematados en pirámide, muros laterales unidos al alambrado, doble portón blanco abierto y camino de tierra
// · Cartel "CENTRO EMPLEADOS DE COMERCIO" entre pilares de ladrillo sobre el frente del Acceso + pilar eléctrico de ladrillo + poste en A
// · Salón Principal (paredes blancas, mojinetes y techo a dos aguas verde oscuro, ventanales y bancos)
// · Escenario Techado / Anfiteatro "CENTRO EMPLEADOS DE COMERCIO DE PEYRANO" (escenario elevado de ladrillo mirando al oeste, escalera verde,
//   pared trasera gris con 2 pilastras azules, zócalo de ladrillo y doble hilera de respiraderos cuadrados mirando al Acceso)
// · Torre metálica con tanque de agua blanco, mangrullo infantil con puente y tobogán tubular multicolor, mesas redondas blancas con bancos,
//   parrilleros de ladrillo, tacho rojo, torre de reflectores, alambrado perimetral cerrado con tranquera y arboleda verde.

export function buildAccesoCec(ctx) {
  const {
    THREE, group, bx, cylIn, gableIn, hipIn, fillPoly, roadLayer, lam, signIn,
    addColOBB, addFloorOBB, addTree, addPine, addPalm, addBush,
    mapRoads, mapLabels, mapRects, ruralExcl,
  } = ctx;

  // Excluir casas, árboles y alambrados rurales genéricos dentro del predio del CEC
  ruralExcl.push([-108, -1255, 22, -1120]);

  let seed = 0x5c3e91a7;
  const rng = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = (a, b) => a + rng() * (b - a);

  const BRK = '#9b4b38';
  const BRK2 = '#863e2d';
  const WHT = '#ecece8';
  const GRN = '#1f5939';
  const GRN2 = '#286e47';
  const BLU = '#2a5fa8';
  const ROOF = '#c0c7cc';
  const GRY = '#d4d6d2';
  const STL = '#4c545c';
  const CONC = '#c2c5c2';
  const WOOD = '#6f533a';

  // Ángulo de Salón y Escenario (~+22.7° respecto al eje Z)
  const ANG = 0.395;

  // =========================================================================
  // 1) CÉSPED DEL PREDIO, CAMINO DE ENTRADA DE TIERRA Y ETIQUETA DEL MAPA
  // =========================================================================
  const LAWN_POLY = [
    [-15.8, -1126.0], [-14.0, -1160.0], [1.0, -1198.0], [10.8, -1220.0], [20.8, -1241.6],
    [-72.0, -1244.0], [-82.0, -1134.0],
  ];
  fillPoly(LAWN_POLY, -0.058, '#628a3d');

  // Camino de tierra/ripio entrando desde el Acceso por el portón de ladrillo hasta el playón interno
  const DRIVE_PTS = [
    [18.2, -1203.0],
    [10.2, -1206.5],
    [3.8, -1209.5],
    [-10.5, -1204.5],
    [-22.5, -1193.5],
    [-29.5, -1185.0],
  ];
  roadLayer.addRibbon(DRIVE_PTS, 5.2, 7, '#b59b75');
  mapRoads.push({ pts: DRIVE_PTS, w: 5.0, col: '#b59b75', y: 0.06 });
  mapLabels.push([-34, -1173, 'Centro Empleados de Comercio']);

  // Helper para tramos de alambrado rural perimetral (cierre exacto sin huecos)
  const addFenceRun = (ax, az, bx2, bz2, gapMid = false) => {
    const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
    if (L < 0.8) return;
    const ry = Math.atan2(-dz, dx);
    const step = 4.0;
    const g = group((ax + bx2) / 2, (az + bz2) / 2, ry);
    for (let u = -L / 2; u <= L / 2 + 0.1; u += step) {
      if (gapMid && Math.abs(u) < 2.4) continue;
      cylIn(g, u, 0.65, 0, 0.065, 1.32, '#69533c');
    }
    cylIn(g, -L / 2, 0.65, 0, 0.07, 1.32, '#69533c');
    cylIn(g, L / 2, 0.65, 0, 0.07, 1.32, '#69533c');
    for (const wy of [0.35, 0.68, 1.02, 1.24]) {
      if (gapMid) {
        const half = L / 2 - 2.3;
        if (half > 1) {
          bx(g, -(2.3 + half / 2), wy, 0, half, 0.02, 0.02, '#9fa6ac');
          bx(g, +(2.3 + half / 2), wy, 0, half, 0.02, 0.02, '#9fa6ac');
        }
      } else {
        bx(g, 0, wy, 0, L, 0.02, 0.02, '#9fa6ac');
      }
    }
    if (gapMid) {
      // Tranquera rural de madera en el paso norte (foto cec_p1)
      for (const ty of [0.32, 0.66, 1.00, 1.26]) {
        bx(g, 0, ty, 0, 4.4, 0.08, 0.05, '#7c5d3f');
      }
      for (const tx of [-2.15, 0, 2.15]) bx(g, tx, 0.25, 0, 0.08, 1.08, 0.06, '#7c5d3f');
    }
    addColOBB((ax + bx2) / 2, (az + bz2) / 2, L / 2, 0.16, ry, 1.35);
  };

  // =========================================================================
  // 2) PORTÓN DE LADRILLO VISTO EN LA ENTRADA ([3.8, -1209.5], alineado al alambrado del Acceso)
  //    2 pilares altos con capitel piramidal + muros ala + doble portón blanco abierto + unión al alambrado
  // =========================================================================
  {
    const PX = 3.8, PZ = -1209.5, PRY = -0.43;
    const g = group(PX, PZ, PRY);
    const toWorld = (lx, lz) => {
      const c = Math.cos(PRY), s = Math.sin(PRY);
      return [PX + lx * c + lz * s, PZ - lx * s + lz * c];
    };

    const pyrGeo = new THREE.CylinderGeometry(0.06, 0.68, 0.78, 4);
    const pyrMat = lam({ color: BRK2 });

    for (const s of [-1, 1]) {
      const zp = s * 2.95;
      // Pilar principal de ladrillo (0.95 x 0.95 x 3.15 m)
      bx(g, 0, 0, zp, 0.95, 3.15, 0.95, BRK);
      bx(g, 0, 0, zp, 1.02, 0.22, 1.02, BRK2);
      bx(g, 0, 3.08, zp, 1.04, 0.10, 1.04, BRK2);
      const cap = new THREE.Mesh(pyrGeo, pyrMat);
      cap.position.set(0, 3.15 + 0.39, zp);
      cap.rotation.y = Math.PI / 4;
      g.add(cap);

      // Muro lateral de ladrillo (3.0 m de largo x 1.85 m de alto)
      const zw = s * (2.95 + 0.475 + 1.50);
      bx(g, 0, 0, zw, 0.36, 1.85, 3.00, BRK);
      bx(g, 0, 1.84, zw, 0.42, 0.08, 3.06, CONC);

      // Colisión de pilar + muro ala
      const [wx, wz] = toWorld(0, s * 4.45);
      addColOBB(wx, wz, 0.52, 2.00, PRY, 3.2);

      // Hoja del portón de hierro blanco abierta hacia adentro (-x)
      const gate = new THREE.Group();
      gate.position.set(-0.22, 0, s * 2.45);
      gate.rotation.y = s * 1.48;
      g.add(gate);
      const gl = 2.35;
      bx(gate, 0, 0.25, -s * gl / 2, 0.06, 0.07, gl, '#eaeceb');
      bx(gate, 0, 1.65, -s * gl / 2, 0.06, 0.07, gl, '#eaeceb');
      bx(gate, 0, 0.95, -s * gl / 2, 0.05, 0.05, gl, '#eaeceb');
      bx(gate, 0, 0.25, -s * 0.04, 0.07, 1.48, 0.07, '#eaeceb');
      bx(gate, 0, 0.25, -s * (gl - 0.04), 0.07, 1.48, 0.07, '#eaeceb');
      for (let k = 1; k <= 9; k++) {
        bx(gate, 0, 0.28, -s * (k * gl / 10), 0.03, 1.38, 0.03, '#dfe2e0');
      }
    }
    // Plaquita blanca en el ala derecha
    bx(g, 0.21, 1.20, -4.6, 0.03, 0.38, 0.56, '#f2f3f0');

    // Conectar ambos extremos de los muros ala directamente al alambrado del Acceso (cierre total del frente!)
    const [sEndX, sEndZ] = toWorld(0, 6.40);
    const [nEndX, nEndZ] = toWorld(0, -6.40);
    addFenceRun(sEndX, sEndZ, 0.75, -1198.0, false);
    addFenceRun(nEndX, nEndZ, 10.85, -1220.0, false);

    // Hilera de palmeritas jóvenes al norte del portón (foto cec_p1 / a6ebc875)
    for (let k = 0; k < 4; k++) {
      const [px, pz] = toWorld(-3.5 - k * 1.2, -9.5 - k * 5.0);
      addPalm(px, pz, r(0.55, 0.78), rng);
    }
  }

  // =========================================================================
  // 3) CARTEL "CENTRO EMPLEADOS DE COMERCIO" SOBRE EL ACCESO + PILAR ELÉCTRICO + POSTE EN A
  // =========================================================================
  {
    // Cartel entre 2 pilares de ladrillo mirando hacia el Acceso ([-15.5, -1171.5])
    const SX = -15.5, SZ = -1171.5, SRY = 0.28;
    const g = group(SX, SZ, SRY);
    for (const s of [-1, 1]) {
      bx(g, 0, 0, s * 2.95, 0.68, 2.65, 0.68, BRK);
      bx(g, 0, 2.64, s * 2.95, 0.76, 0.09, 0.76, CONC);
    }
    // Tablero celeste/blanco con texto azul oscuro en ambas caras (signIn: text, x, y, z, w, h, bg, fg, ry)
    bx(g, 0, 1.22, 0, 0.14, 0.90, 5.30, '#c8dce8');
    signIn(g, 'CENTRO EMPLEADOS DE COMERCIO', 0.09, 1.67, 0, 5.15, 0.80, '#d9eaf4', '#18375c', Math.PI / 2);
    signIn(g, 'CENTRO EMPLEADOS DE COMERCIO', -0.09, 1.67, 0, 5.15, 0.80, '#d9eaf4', '#18375c', -Math.PI / 2);
    addColOBB(SX, SZ, 0.45, 3.35, SRY, 2.7);
  }
  {
    // Pilar eléctrico de ladrillo + poste de madera con cruceta (al sur del cartel)
    const g = group(-16.6, -1150.0, 0.12);
    bx(g, 0, 0, 0, 0.82, 2.55, 0.82, BRK);
    bx(g, 0, 2.54, 0, 0.90, 0.08, 0.90, CONC);
    bx(g, 0.43, 1.25, 0, 0.08, 0.45, 0.35, '#8c949c');
    cylIn(g, 0, 4.5, 0, 0.05, 4.0, '#5a6065');
    bx(g, 0, 6.25, 0, 0.08, 0.08, 1.4, '#454a4f');
    cylIn(g, 0.3, 4.4, -2.2, 0.11, 8.8, '#665442');
    addColOBB(-16.6, -1150.0, 0.5, 0.5, 0.12, 2.6);
  }
  {
    // Poste en A de madera (2 postes inclinados unidos arriba)
    const g = group(-11.5, -1182.0, 0.32);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 7.6, 7), lam({ color: '#6a5844' }));
    p1.position.set(0, 3.7, -0.75); p1.rotation.x = 0.15; g.add(p1);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 7.6, 7), lam({ color: '#6a5844' }));
    p2.position.set(0, 3.7, 0.75); p2.rotation.x = -0.15; g.add(p2);
    bx(g, 0, 5.4, 0, 0.10, 0.12, 1.15, '#594937');
  }

  // =========================================================================
  // 4) SALÓN PRINCIPAL ([-33.5, -1173.5], 21.0 x 8.4 m, ry = 0.395)
  //    Paredes blancas, mojinetes y TECHO A DOS AGUAS VERDE OSCURO, puerta/ventanas y bancos
  // =========================================================================
  {
    const SX = -33.5, SZ = -1173.5;
    const W = 8.4, L = 21.0, H = 3.25, RH = 1.55;
    const g = group(SX, SZ, ANG);

    // Base / vereda perimetral de hormigón
    bx(g, 0, 0, 0, W + 0.7, 0.18, L + 0.7, CONC);
    // Cuerpo principal blanco
    bx(g, 0, 0.18, 0, W, H, L, WHT);
    // Zócalo perimetral gris suave
    bx(g, 0, 0.18, 0, W + 0.05, 0.34, L + 0.05, '#c5c9c6');

    // Mojinetes triangulares verde oscuro (extremos norte y sur, z = ±L/2)
    gableIn(g, 0, 0.18 + H, -L / 2, W, RH, 0.24, GRN);
    gableIn(g, 0, 0.18 + H, L / 2, W, RH, 0.24, GRN);
    bx(g, 0, 0.18 + H - 0.06, -L / 2 - 0.02, W + 0.10, 0.14, 0.18, GRN);
    bx(g, 0, 0.18 + H - 0.06, L / 2 + 0.02, W + 0.10, 0.14, 0.18, GRN);

    // Techo a dos aguas de chapa VERDE OSCURO con aleros
    const halfSpan = W / 2 + 0.42;
    const slopeLen = Math.hypot(halfSpan, RH + 0.14);
    const slopeAng = Math.atan2(RH + 0.14, halfSpan);
    const roofMat = lam({ color: GRN });
    for (const s of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.10, L + 0.85), roofMat);
      panel.position.set(s * halfSpan / 2, 0.18 + H + (RH + 0.14) / 2 + 0.05, 0);
      panel.rotation.z = -s * slopeAng;
      g.add(panel);
    }
    // Cumbrera verde oscuro
    bx(g, 0, 0.18 + H + RH + 0.16, 0, 0.28, 0.10, L + 0.88, '#17452b');

    // Fachada Este (+x, hacia el Acceso): puerta doble vidriada + 4 ventanales + 2 bancos afuera
    const fx = W / 2;
    bx(g, fx + 0.03, 0.18, -1.5, 0.08, 2.35, 2.25, '#dfe4e6');
    bx(g, fx + 0.05, 0.28, -1.5, 0.05, 2.15, 2.05, '#2b4052');
    bx(g, fx + 0.07, 0.28, -1.5, 0.04, 2.15, 0.07, '#eaeceb');
    bx(g, fx + 0.07, 1.32, -1.5, 0.04, 0.07, 2.05, '#eaeceb');
    bx(g, fx + 0.55, 0, -1.5, 1.1, 0.16, 2.6, '#b8bcbd');

    for (const wz of [-7.2, -4.4, 2.6, 6.8]) {
      bx(g, fx + 0.03, 1.12, wz, 0.07, 1.38, 1.95, '#dfe4e6');
      bx(g, fx + 0.05, 1.20, wz, 0.05, 1.22, 1.79, '#2a3d4d');
      bx(g, fx + 0.07, 1.20, wz, 0.03, 1.22, 0.05, '#dfe4e6');
      bx(g, -fx - 0.03, 1.12, wz, 0.07, 1.38, 1.95, '#dfe4e6');
      bx(g, -fx - 0.05, 1.20, wz, 0.05, 1.22, 1.79, '#2a3d4d');
      bx(g, -fx - 0.07, 1.20, wz, 0.03, 1.22, 0.05, '#dfe4e6');
    }

    // Puerta metálica verde oscura en el extremo norte (-z)
    bx(g, 0.8, 0.18, -L / 2 - 0.03, 1.05, 2.15, 0.08, GRN);
    bx(g, -1.6, 1.45, -L / 2 - 0.03, 1.15, 0.85, 0.07, '#dfe4e6');
    bx(g, -1.6, 1.52, -L / 2 - 0.05, 1.00, 0.71, 0.05, '#2a3d4d');

    // 2 bancos verdes y blancos afuera del Salón
    for (const bz of [-6.0, 4.8]) {
      bx(g, fx + 1.35, 0, bz - 0.65, 0.45, 0.46, 0.10, WHT);
      bx(g, fx + 1.35, 0, bz + 0.65, 0.45, 0.46, 0.10, WHT);
      bx(g, fx + 1.35, 0.44, bz, 0.48, 0.07, 1.55, GRN2);
    }

    addColOBB(SX, SZ, W / 2 + 0.1, L / 2 + 0.1, ANG, H + RH);
    mapRects.push([SX - 6, SZ - 10, SX + 6, SZ + 10, '#2a6b46']);
  }

  // =========================================================================
  // 5) ESCENARIO TECHADO / ANFITEATRO "CENTRO EMPLEADOS DE COMERCIO DE PEYRANO"
  //    ([-35.0, -1153.8], 12.4 m ancho x 8.4 m prof, ry = 0.395)
  // =========================================================================
  {
    const EX = -35.0, EZ = -1153.8;
    const D = 8.4, W = 12.4, SH = 1.12;
    const g = group(EX, EZ, ANG);
    const toWorld = (lx, lz) => {
      const c = Math.cos(ANG), s = Math.sin(ANG);
      return [EX + lx * c + lz * s, EZ - lx * s + lz * c];
    };

    // Plataforma elevada del escenario (frente de ladrillo visto + losa gris caminable)
    bx(g, 0, 0, 0, D, SH - 0.10, W, BRK);
    bx(g, 0, SH - 0.10, 0, D + 0.12, 0.12, W + 0.12, CONC);
    addFloorOBB(EX, EZ, D / 2, W / 2, ANG, SH);
    addColOBB(EX, EZ, D / 2, W / 2, ANG, SH - 0.12);

    // Pared trasera sólida (+x = +D/2 - 0.18, mirando al Acceso)
    const bxWall = D / 2 - 0.18;
    const wallH = 5.45;
    bx(g, bxWall, 0, 0, 0.34, wallH, W, GRY);
    bx(g, bxWall + 0.19, 0, 0, 0.04, 1.15, W + 0.02, BRK);
    for (const pz of [-2.4, 2.4]) {
      bx(g, bxWall + 0.21, 0, pz, 0.14, wallH, 0.38, BLU);
    }
    bx(g, bxWall + 0.04, wallH - 0.18, 0, 0.44, 0.22, W + 0.20, '#363d44');
    for (const ryRow of [4.62, 4.96]) {
      for (let k = -8; k <= 8; k++) {
        const vz = k * 0.68;
        if (Math.abs(vz - 2.4) < 0.36 || Math.abs(vz + 2.4) < 0.36) continue;
        bx(g, bxWall + 0.195, ryRow, vz, 0.03, 0.16, 0.18, '#262b30');
      }
    }
    {
      const [wx, wz] = toWorld(bxWall, 0);
      addColOBB(wx, wz, 0.26, W / 2, ANG, wallH);
    }

    // 2 columnas metálicas reticuladas delanteras (-x) + barandas laterales verdes
    const fxCol = -D / 2 + 0.28;
    const frontH = 6.25;
    for (const sz of [-1, 1]) {
      const cz = sz * (W / 2 - 0.28);
      for (const ox of [-0.14, 0.14]) for (const oz of [-0.14, 0.14]) {
        bx(g, fxCol + ox, SH, cz + oz, 0.05, frontH - SH, 0.05, GRN);
      }
      for (let y = SH + 0.5; y < frontH; y += 0.65) {
        bx(g, fxCol, y, cz, 0.32, 0.04, 0.32, GRN);
      }
      bx(g, 0.2, SH + 0.85, sz * (W / 2 - 0.08), D - 1.2, 0.05, 0.05, GRN2);
      bx(g, 0.2, SH + 0.45, sz * (W / 2 - 0.08), D - 1.2, 0.04, 0.04, GRN2);
      for (let rx = -D / 2 + 1.0; rx <= D / 2 - 0.8; rx += 1.6) {
        bx(g, rx, SH, sz * (W / 2 - 0.08), 0.05, 0.90, 0.05, GRN2);
      }
    }

    // Cabriada frontal + cartel "CENTRO EMPLEADOS DE COMERCIO DE PEYRANO" mirando al oeste (-x)
    bx(g, fxCol, frontH - 0.78, 0, 0.24, 0.82, W + 0.25, '#dfe4e8');
    signIn(g, 'CENTRO EMPLEADOS DE COMERCIO DE PEYRANO', fxCol - 0.15, frontH - 0.37, 0, W - 0.4, 0.70, '#eef3f6', '#163c6b', -Math.PI / 2);

    // Techo de chapa inclinado a un agua
    const roofSpan = D + 0.9;
    const dy = (frontH + 0.08) - (wallH + 0.04);
    const rLen = Math.hypot(roofSpan, dy);
    const rAng = Math.atan2(dy, roofSpan);
    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.10, W + 0.7), lam({ color: ROOF }));
    roofMesh.position.set(0, (frontH + wallH) / 2 + 0.08, 0);
    roofMesh.rotation.z = -rAng;
    g.add(roofMesh);

    // Escalera metálica verde en el costado norte (-z)
    for (let st = 0; st < 5; st++) {
      const sy = (st + 1) * (SH / 5);
      const szStep = -W / 2 - 1.65 + st * 0.34;
      bx(g, -1.8, sy - 0.06, szStep, 1.35, 0.07, 0.34, GRN2);
      const [wx, wz] = toWorld(-1.8, szStep);
      addFloorOBB(wx, wz, 0.68, 0.18, ANG, sy);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.05), lam({ color: GRN2 }));
    rail.position.set(-2.45, SH / 2 + 0.72, -W / 2 - 0.9);
    rail.rotation.x = -0.52;
    g.add(rail);

    mapRects.push([EX - 6, EZ - 7, EX + 6, EZ + 7, '#b4bcc2']);
  }

  // =========================================================================
  // 6) TORRE METÁLICA CON TANQUE DE AGUA BLANCO ([-39.5, -1190.5])
  // =========================================================================
  {
    const TX = -39.5, TZ = -1190.5;
    const g = group(TX, TZ, 0.25);
    const TH = 8.2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, TH + 0.3, 6), lam({ color: '#7a5b4a' }));
      leg.position.set(sx * 0.82, TH / 2, sz * 0.82);
      leg.rotation.z = sx * 0.055;
      leg.rotation.x = -sz * 0.055;
      g.add(leg);
    }
    for (let y = 1.6; y <= TH; y += 1.65) {
      const s = 1.0 - (y / TH) * 0.35;
      const w = 1.95 * s;
      bx(g, 0, y, -w / 2, w, 0.05, 0.05, '#7a5b4a');
      bx(g, 0, y, w / 2, w, 0.05, 0.05, '#7a5b4a');
      bx(g, -w / 2, y, 0, 0.05, 0.05, w, '#7a5b4a');
      bx(g, w / 2, y, 0, 0.05, 0.05, w, '#7a5b4a');
    }
    bx(g, 0, TH, 0, 1.85, 0.10, 1.85, STL);
    cylIn(g, 0, TH + 1.05, 0, 0.88, 1.90, '#eff1ef');
    cylIn(g, 0, TH + 2.04, 0, 0.92, 0.12, '#dfe3e0');
    cylIn(g, 0, TH / 2, 0, 0.07, TH, '#626a70');
    addColOBB(TX, TZ, 1.05, 1.05, 0.25, TH);
  }

  // =========================================================================
  // 7) JUEGOS INFANTILES: MANGRULLO CON PUENTE Y TOBOGÁN TUBULAR MULTICOLOR ([-47.0, -1204.0])
  // =========================================================================
  {
    const JX = -47.0, JZ = -1204.0;
    const g = group(JX, JZ, 0.35);

    const buildTower = (tx, tz, roofCol) => {
      for (const sx of [-0.65, 0.65]) for (const sz of [-0.65, 0.65]) {
        bx(g, tx + sx, 0, tz + sz, 0.10, 2.55, 0.10, WOOD);
      }
      bx(g, tx, 1.35, tz, 1.45, 0.10, 1.45, '#b8834a');
      bx(g, tx, 2.0, tz - 0.65, 1.4, 0.07, 0.06, '#e5b82e');
      bx(g, tx, 2.0, tz + 0.65, 1.4, 0.07, 0.06, '#e5b82e');
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 1.22, 0.85, 4), lam({ color: roofCol }));
      cap.position.set(tx, 2.55 + 0.42, tz);
      cap.rotation.y = Math.PI / 4;
      g.add(cap);
    };

    buildTower(-2.2, 0, '#d63b32');
    buildTower(2.2, 0, '#2a6ec4');

    for (let k = -4; k <= 4; k++) {
      const px = k * 0.34;
      const sag = (1 - (k / 4.5) * (k / 4.5)) * 0.18;
      bx(g, px, 1.35 - sag, 0, 0.26, 0.07, 1.15, '#9d6b3b');
    }
    for (const sz of [-0.60, 0.60]) {
      bx(g, 0, 2.05, sz, 3.1, 0.05, 0.05, '#2b8a4e');
    }

    const segCols = ['#d9382e', '#f0c420', '#2b70c9', '#2fa34b', '#d9382e', '#f0c420'];
    for (let k = 0; k < segCols.length; k++) {
      const t = k / (segCols.length - 1);
      const sx = 2.2 + Math.sin(t * 1.15) * 1.35;
      const sy = 1.45 - t * 1.12;
      const sz = 0.85 + t * 2.75;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.62, 10), lam({ color: segCols[k] }));
      seg.position.set(sx, sy, sz);
      seg.rotation.x = 1.12;
      seg.rotation.z = -0.25 * Math.cos(t * 1.15);
      g.add(seg);
    }

    bx(g, -5.6, 2.45, 1.8, 2.8, 0.08, 0.08, '#d63b32');
    for (const sx of [-1.3, 1.3]) {
      for (const sz of [-0.6, 0.6]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.65, 6), lam({ color: '#2a6ec4' }));
        leg.position.set(-5.6 + sx, 1.25, 1.8 + sz * 0.5);
        leg.rotation.x = -sz * 0.42;
        g.add(leg);
      }
    }
    for (const ox of [-0.55, 0.55]) {
      bx(g, -5.6 + ox, 0.62, 1.8, 0.44, 0.06, 0.24, '#f0c420');
      bx(g, -5.6 + ox - 0.18, 0.65, 1.8, 0.02, 1.8, 0.02, '#606870');
      bx(g, -5.6 + ox + 0.18, 0.65, 1.8, 0.02, 1.8, 0.02, '#606870');
    }

    addColOBB(JX, JZ, 3.6, 2.2, 0.35, 3.2);
  }

  // =========================================================================
  // 8) MESAS REDONDAS BLANCAS DE HORMIGÓN CON BANCOS
  // =========================================================================
  const addPicnicTable = (tx, tz) => {
    const g = group(tx, tz, rng() * Math.PI);
    cylIn(g, 0, 0.38, 0, 0.16, 0.76, '#e2e4e2');
    cylIn(g, 0, 0.79, 0, 0.66, 0.08, '#f0f1ee');
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      const bg = new THREE.Group();
      bg.position.set(Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15);
      bg.rotation.y = -a + Math.PI / 2;
      g.add(bg);
      bx(bg, -0.28, 0, 0, 0.10, 0.42, 0.24, '#dfe1df');
      bx(bg, 0.28, 0, 0, 0.10, 0.42, 0.24, '#dfe1df');
      bx(bg, 0, 0.42, 0, 0.88, 0.07, 0.32, '#f0f1ee');
    }
    addColOBB(tx, tz, 0.75, 0.75, 0, 0.85);
  };
  for (const [tx, tz] of [
    [-40.5, -1200.5], [-36.5, -1209.0], [-46.0, -1193.5],
    [-52.0, -1187.5], [-54.5, -1196.5],
  ]) addPicnicTable(tx, tz);

  // =========================================================================
  // 9) PARRILLEROS DE LADRILLO + FOGONERO + TACHO ROJO ([-58.5, -1203.5])
  // =========================================================================
  {
    const GX = -58.5, GZ = -1203.5;
    const g = group(GX, GZ, 0.35);
    bx(g, 0, 0, -1.3, 4.2, 0.62, 0.28, BRK);
    bx(g, -1.96, 0, 0, 0.28, 0.62, 2.6, BRK);
    bx(g, 1.96, 0, 0, 0.28, 0.62, 2.6, BRK);
    bx(g, 0, 0.02, 0, 3.6, 0.06, 2.1, '#4c4946');
    bx(g, -3.5, 0, 0.5, 1.85, 0.92, 0.95, BRK);
    bx(g, -3.5, 0.92, 0.5, 1.95, 0.08, 1.02, WHT);
    bx(g, -3.5, 1.00, 0.45, 1.35, 0.04, 0.65, '#2b2d30');
    bx(g, 3.6, 0, 0.4, 1.55, 0.95, 0.90, BRK);
    bx(g, 3.6, 0.95, 0.4, 1.62, 0.08, 0.96, WHT);
    bx(g, 3.6, 1.03, 0.08, 1.50, 1.15, 0.22, BRK);
    bx(g, 3.6, 2.18, 0.25, 0.55, 0.95, 0.55, BRK2);
    cylIn(g, 1.6, 0.46, 2.1, 0.30, 0.92, '#b82e24');
    addColOBB(GX, GZ, 4.6, 1.6, 0.35, 1.2);
  }

  // =========================================================================
  // 10) TORRE DE REFLECTORES DETRÁS DEL SALÓN ([-51.5, -1172.0])
  // =========================================================================
  {
    const FX = -51.5, FZ = -1172.0;
    const g = group(FX, FZ, ANG);
    cylIn(g, 0, 6.8, 0, 0.11, 13.6, '#b8bec2');
    bx(g, 0, 13.45, 0, 0.12, 0.12, 1.9, '#9ba2a8');
    for (const lz of [-0.7, 0, 0.7]) {
      bx(g, 0.14, 13.52, lz, 0.22, 0.26, 0.34, '#383e45');
      bx(g, 0.26, 13.55, lz, 0.04, 0.20, 0.28, '#fff7dc');
    }
    addColOBB(FX, FZ, 0.25, 0.25, ANG, 13.6);
  }

  // =========================================================================
  // 11) ALAMBRADO PERIMETRAL CERRADO (conecta exacto con el alambrado oeste del Acceso)
  // =========================================================================
  addFenceRun(20.8, -1241.6, -72.0, -1244.0, true);   // Norte (con tranquera)
  addFenceRun(-72.0, -1244.0, -82.0, -1134.0, false); // Oeste
  addFenceRun(-82.0, -1134.0, -15.8, -1126.0, false); // Sur

  // =========================================================================
  // 12) ARBOLEDA VERDE Y ARBUSTOS EN EL PERÍMETRO Y SOMBRA DEL PREDIO
  // =========================================================================
  const TREES = [
    // Arboleda sur (costado del escenario)
    [-25, -1133, 1.05], [-36, -1134, 1.15], [-49, -1136, 1.18], [-63, -1138, 1.12], [-74, -1140, 1.10],
    // Fondo oeste (detrás del escenario y salón)
    [-73, -1158, 1.12], [-75, -1176, 1.18], [-72, -1196, 1.10], [-69, -1216, 1.08], [-66, -1234, 1.10],
    // Sector norte / sombra alrededor de juegos y parrilleros
    [-55, -1233, 1.05], [-40, -1234, 1.10], [-25, -1233, 1.02], [-10, -1232, 0.96],
    [-33, -1202, 0.90], [-52, -1181, 0.95],
    // Árbol joven frente al salón
    [-22, -1167, 0.65],
  ];
  for (const [tx, tz, sc] of TREES) {
    addTree(tx, tz, sc, false);
  }
  // Cortina de pinos/cipreses en esquina SO
  for (const [px, pz] of [[-78, -1146], [-77, -1153], [-79, -1161]]) {
    addPine(px, pz, r(0.95, 1.18), 0, rng);
  }
  // Arbustos cerca del cartel y portón
  for (const [bx0, bz0] of [[-6, -1196], [-12, -1192], [-4, -1222], [-16, -1224]]) {
    addBush(bx0, bz0, r(0.8, 1.25), rng);
  }

  // =========================================================================
  // 13) CRIADERO DE POLLOS Y DIVISIÓN DE LOTES SOBRE EL ACCESO (z = -1244..-925, x = -212..-15.5)
  // =========================================================================
  ruralExcl.push([-225, -1245, -15, -915]);

  // División de lotes y colores según foto satelital (sin solapamientos para cero Z-fighting)
  const LOTS = [
    // 1) Potrero verde natural entre el Acceso y los 3 galpones
    { poly: [[-15.8, -1126.0], [-111.0, -1126.0], [-111.0, -1019.5], [-15.5, -1019.5]], col: '#628c3a', rect: [-111, -1126, -15.5, -1019.5] },
    // 2) Predio de tierra/pasto seco donde están los 3 galpones de pollos
    { poly: [[-111.0, -1126.0], [-212.0, -1126.0], [-212.0, -1014.0], [-111.0, -1014.0]], col: '#a38766', rect: [-212, -1126, -111, -1014] },
    // 3) Potrero verde oliva al norte de los galpones y oeste del CEC
    { poly: [[-72.0, -1244.0], [-212.0, -1244.0], [-212.0, -1126.0], [-82.0, -1134.0]], col: '#6e8c44', rect: [-212, -1244, -82, -1126] },
    // 4) Campo rastrojo marrón-oliva al sur del camino (lado oeste)
    { poly: [[-105.0, -1008.5], [-212.0, -1008.5], [-212.0, -920.0], [-105.0, -920.0]], col: '#8e7d52', rect: [-212, -1008.5, -105, -920] },
    // 5) Sector norte de la Planta de Acopio (pasto seco/tierra con silobolsa)
    { poly: [[-15.5, -1008.5], [-105.0, -1008.5], [-105.0, -975.0], [-15.5, -975.0]], col: '#b5a278', rect: [-105, -1008.5, -15.5, -975] },
    // 6) Playón de ripio principal de la Planta de Acopio (galpón, silos y balanza)
    { poly: [[-15.5, -975.0], [-105.0, -975.0], [-105.0, -924.0], [-15.5, -924.0]], col: '#b8ac98', rect: [-105, -975, -15.5, -924] },
  ];
  for (const lot of LOTS) {
    fillPoly(lot.poly, -0.058, lot.col);
    mapRects.push([...lot.rect, lot.col]);
  }

  // Camino de ripio/tierra desde el Acceso hacia el oeste hasta los galpones
  const POLLO_DRIVE = [[-2.0, -1014.0], [-16.0, -1014.0], [-110.0, -1014.0], [-194.0, -1014.0]];
  roadLayer.addRibbon(POLLO_DRIVE, 4.6, 7, '#a59a88');
  mapRoads.push({ pts: POLLO_DRIVE, w: 4.4, col: '#a59a88', y: 0.06 });
  mapLabels.push([-145, -1065, 'Criadero de Pollos']);

  // Alambrados divisorios de lotes (en z = -1008.5 desde -15.5 a -105 va el tejido olímpico del acopio)
  addFenceRun(-15.5, -1019.5, -15.5, -1028.0, false);  // cierre norte de la entrada contra el alambrado del Acceso
  addFenceRun(-15.5, -1019.5, -111.0, -1019.5, false); // norte del camino
  addFenceRun(-105.0, -1008.5, -212.0, -1008.5, false); // sur del camino (tramo oeste, el este lleva tejido)
  addFenceRun(-111.0, -1019.5, -111.0, -1126.0, false); // división potrero verde / galpones
  addFenceRun(-82.0, -1134.0, -111.0, -1126.0, false);  // cierre esquina SO del CEC
  addFenceRun(-111.0, -1126.0, -212.0, -1126.0, false); // división galpones / potrero oliva norte
  addFenceRun(-212.0, -1014.0, -212.0, -1126.0, false); // fondo oeste de los galpones
  addFenceRun(-105.0, -1008.5, -105.0, -924.0, false);  // fondo oeste de la Planta de Acopio

  // Cortina tupida y frondosa de árboles verdes sobre el lado del camino (del lado norte del tejido, foto pollos_2)
  for (let tx = -22; tx >= -184; tx -= 7.5) {
    addTree(tx, -1010.2, r(1.38, 1.65), false);
  }
  // Monte/isleta de árboles verdes en el potrero entre el Acceso y los galpones (foto satelital)
  for (const [tx, tz, sc] of [
    [-36, -1086, 1.18], [-44, -1080, 1.25], [-52, -1086, 1.12],
    [-40, -1072, 1.15], [-30, -1078, 1.08],
  ]) addTree(tx, tz, sc, false);

  // Silobolsa blanco en el lote beige al sur del camino (visible en pollos_2 y satelital)
  {
    const g = group(-56.0, -982.0, 0.05);
    const sb = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 22.0, 10), lam({ color: '#ecece8' }));
    sb.rotation.z = Math.PI / 2;
    sb.position.set(0, 0.78, 0);
    g.add(sb);
    addColOBB(-56.0, -982.0, 11.2, 1.3, 0.05, 1.9);
  }

  // 3 galpones avícolas largos en sus footprints exactos de Overture + silo de alimento en cada uno
  const BARNS = [
    { cx: -119.4, cz: -1063.9, w: 8.4, l: 80.0, rustHalf: false },
    { cx: -145.2, cz: -1073.6, w: 9.4, l: 66.4, rustHalf: true },
    { cx: -174.9, cz: -1055.6, w: 10.5, l: 63.7, rustHalf: false },
  ];
  const barnRoofMat = lam({ color: '#cfd5d8' });
  const barnRustMat = lam({ color: '#9e5638' });
  const siloConGeo = new THREE.CylinderGeometry(0.18, 1.15, 1.05, 10);
  const siloMat = lam({ color: '#b4bcc2' });
  for (const b of BARNS) {
    const g = group(b.cx, b.cz, 0);
    const H = 2.55, RH = 0.85;
    bx(g, 0, 0, 0, b.w, H, b.l, '#e3e0c8');
    bx(g, 0, 0, 0, b.w + 0.05, 0.42, b.l + 0.05, '#a8aca8');
    gableIn(g, 0, H, -b.l / 2, b.w, RH, 0.20, '#d8d6c2');
    gableIn(g, 0, H, b.l / 2, b.w, RH, 0.20, '#d8d6c2');

    // Techo de chapa gris a dos aguas suave (mitad sur oxidada en el galpón central, como en la foto satelital)
    const halfSpan = b.w / 2 + 0.35;
    const sLen = Math.hypot(halfSpan, RH + 0.08);
    const sAng = Math.atan2(RH + 0.08, halfSpan);
    for (const s of [-1, 1]) {
      if (b.rustHalf) {
        const halfL = (b.l + 0.6) / 2;
        const pN = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.08, halfL), barnRoofMat);
        pN.position.set(s * halfSpan / 2, H + (RH + 0.08) / 2 + 0.04, -halfL / 2);
        pN.rotation.z = -s * sAng;
        g.add(pN);
        const pS = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.08, halfL), barnRustMat);
        pS.position.set(s * halfSpan / 2, H + (RH + 0.08) / 2 + 0.04, halfL / 2);
        pS.rotation.z = -s * sAng;
        g.add(pS);
      } else {
        const p = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.08, b.l + 0.6), barnRoofMat);
        p.position.set(s * halfSpan / 2, H + (RH + 0.08) / 2 + 0.04, 0);
        p.rotation.z = -s * sAng;
        g.add(p);
      }
    }
    for (let ez = -b.l / 2 + 8; ez <= b.l / 2 - 8; ez += 12) {
      bx(g, 0, H + RH + 0.06, ez, 0.65, 0.42, 0.65, '#687076');
    }
    const szSilo = b.l / 2 + 2.2;
    cylIn(g, 0, 3.0, szSilo, 1.12, 3.4, '#bcc4ca');
    const topCone = new THREE.Mesh(siloConGeo, siloMat);
    topCone.position.set(0, 5.22, szSilo);
    g.add(topCone);
    for (const lx of [-0.75, 0.75]) for (const lz of [-0.75, 0.75]) {
      cylIn(g, lx, 0.75, szSilo + lz, 0.06, 1.5, '#7a8288');
    }

    addColOBB(b.cx, b.cz, b.w / 2 + 0.1, b.l / 2 + 0.1, 0, H + RH);
    mapRects.push([b.cx - b.w / 2, b.cz - b.l / 2, b.cx + b.w / 2, b.cz + b.l / 2, b.rustHalf ? '#b89684' : '#d2d6d4']);
  }

  // Casita/galpón de servicio detrás ([-192, -1036])
  {
    const g = group(-192.0, -1036.0, 0);
    bx(g, 0, 0, 0, 6.2, 2.9, 10.5, '#dedbd0');
    bx(g, 0, 2.9, 0, 6.7, 0.18, 11.0, '#aeb6bc');
    addColOBB(-192.0, -1036.0, 3.2, 5.3, 0, 3.1);
    mapRects.push([-195, -1041, -189, -1031, '#c8c4b8']);
  }

  // =========================================================================
  // 14) PLANTA DE ACOPIO SOBRE EL ACCESO (x = -105..-15.5, z = -1008.5..-924)
  //     · Tejido olímpico con postes de hormigón con brazo inclinado + zócalo de cemento y 2 portones
  //     · Galpón parabólico grande (36.3 x 12.7 m), 6 silos con patas/tolvas + noria alta con caños,
  //       oficina/casilla blanca de balanza + báscula, casilla NE, árboles al sur y cartel de curva en S
  // =========================================================================
  mapLabels.push([-45, -952, 'Planta de Acopio']);

  // Textura procedural de tejido romboidal semitransparente
  const meshTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const x = c.getContext('2d');
    x.clearRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(130,138,142,0.72)';
    x.lineWidth = 2.2;
    for (let i = -64; i <= 128; i += 16) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke();
      x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  })();

  // Helper de tejido olímpico con zócalo de hormigón, postes olímpicos con codo a 45°, malla y 3 hilos de púas
  const addTejidoRun = (ax, az, bx2, bz2, outwardSign = 1) => {
    const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
    if (L < 1) return;
    const ry = Math.atan2(-dz, dx);
    const g = group((ax + bx2) / 2, (az + bz2) / 2, ry);

    // Zócalo bajo de hormigón premoldeado
    bx(g, 0, 0, 0, L, 0.26, 0.16, '#8f8d85');

    // Malla romboidal semitransparente (0.26 .. 2.02 m)
    const tClone = meshTex.clone();
    tClone.needsUpdate = true;
    tClone.repeat.set(Math.max(1, Math.round(L * 1.4)), 2.5);
    const mMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(L, 1.76),
      new THREE.MeshLambertMaterial({ map: tClone, transparent: true, side: THREE.DoubleSide, depthWrite: false })
    );
    mMesh.position.set(0, 0.26 + 0.88, 0);
    g.add(mMesh);

    // 3 hilos de alambre de púas en la parte inclinada superior + alambre de tensión superior
    bx(g, 0, 2.02, 0, L, 0.025, 0.025, '#8c949a');
    for (const k of [0.14, 0.28, 0.42]) {
      bx(g, 0, 2.02 + k * 0.72, outwardSign * k * 0.72, L, 0.018, 0.018, '#7a8288');
    }

    // Postes olímpicos de hormigón cada 3.6 m (tronco vertical + brazo a 45° hacia afuera)
    const postMat = lam({ color: '#bab8b0' });
    const armGeo = new THREE.BoxGeometry(0.10, 0.52, 0.10);
    const step = 3.6;
    const nPosts = Math.max(2, Math.round(L / step) + 1);
    for (let i = 0; i < nPosts; i++) {
      const u = -L / 2 + (L * i) / (nPosts - 1);
      bx(g, u, 0, 0, 0.12, 2.05, 0.12, '#bab8b0');
      const arm = new THREE.Mesh(armGeo, postMat);
      arm.position.set(u, 2.04 + 0.18, outwardSign * 0.18);
      arm.rotation.x = outwardSign * 0.78;
      g.add(arm);
    }

    addColOBB((ax + bx2) / 2, (az + bz2) / 2, L / 2, 0.16, ry, 2.35);
  };

  // Helper de portón metálico con marco de caño y malla
  const addTejidoGate = (gx, gz, width, openAngle = 0) => {
    const g = group(gx, gz, 0);
    const hw = width / 2;
    for (const s of [-1, 1]) {
      bx(g, 0, 0, s * hw, 0.16, 2.15, 0.16, '#bab8b0'); // pilar de sostén
      const leaf = new THREE.Group();
      leaf.position.set(0, 0, s * (hw - 0.08));
      leaf.rotation.y = s * openAngle;
      g.add(leaf);
      const lw = hw - 0.12;
      const cz = -s * lw / 2;
      bx(leaf, 0, 0.18, cz, 0.05, 0.05, lw, '#8f8474');
      bx(leaf, 0, 1.98, cz, 0.05, 0.05, lw, '#8f8474');
      bx(leaf, 0, 1.08, cz, 0.04, 0.04, lw, '#8f8474');
      bx(leaf, 0, 0.18, -s * 0.03, 0.05, 1.85, 0.05, '#8f8474');
      bx(leaf, 0, 0.18, -s * (lw - 0.03), 0.05, 1.85, 0.05, '#8f8474');
      const gt = meshTex.clone(); gt.needsUpdate = true; gt.repeat.set(Math.max(1, Math.round(lw * 1.4)), 2.4);
      const pm = new THREE.Mesh(
        new THREE.PlaneGeometry(lw, 1.76),
        new THREE.MeshLambertMaterial({ map: gt, transparent: true, side: THREE.DoubleSide, depthWrite: false })
      );
      pm.position.set(0, 1.08, cz);
      pm.rotation.y = Math.PI / 2;
      leaf.add(pm);
    }
  };

  // Tejido olímpico perimetral del frente sobre el Acceso (con 2 portones: z = -972.5 abierto y z = -936 semiabierto)
  addTejidoRun(-15.5, -1008.5, -15.5, -976.2, 1);   // tramo norte del frente
  addTejidoRun(-15.5, -968.8, -15.5, -939.8, 1);    // tramo medio del frente
  addTejidoRun(-15.5, -932.2, -15.5, -924.0, 1);    // tramo sur del frente
  addTejidoRun(-15.5, -1008.5, -105.0, -1008.5, -1); // lado norte (junto al camino del criadero)
  addTejidoRun(-15.5, -924.0, -105.0, -924.0, 1);   // lado sur (junto a la cortina de árboles)

  addTejidoGate(-15.5, -972.5, 7.4, 1.45); // entrada principal de camiones (abierta hacia adentro)
  addTejidoGate(-15.5, -936.0, 7.6, 0.12); // entrada al galpón parabólico

  // Entradas de ripio desde el Acceso hacia los 2 portones de la planta
  const ACOPIO_ENT_1 = [[-2.0, -972.5], [-16.0, -972.5], [-55.0, -972.0]];
  const ACOPIO_ENT_2 = [[-2.0, -936.0], [-16.0, -936.0], [-24.0, -936.0]];
  roadLayer.addRibbon(ACOPIO_ENT_1, 6.2, 7, '#aea28e');
  roadLayer.addRibbon(ACOPIO_ENT_2, 6.2, 7, '#aea28e');
  mapRoads.push({ pts: ACOPIO_ENT_1, w: 5.5, col: '#aea28e', y: 0.06 });
  mapRoads.push({ pts: ACOPIO_ENT_2, w: 5.5, col: '#aea28e', y: 0.06 });

  // A) Galpón parabólico grande (footprint exacto Overture: [-39.6, -936.1], 36.3 x 12.7 m, acopio_3.jpg)
  {
    const GX = -39.6, GZ = -936.1, L = 36.3, W = 12.7, H = 3.75, AH = 2.05;
    const g = group(GX, GZ, 0);
    bx(g, 0, 0, 0, L, H, W, '#d8d8d2');
    bx(g, 0, 0, 0, L + 0.06, 0.35, W + 0.06, '#b0b2ac');
    // Portón corredizo doble gris oscuro en la cara este (+x, mirando al Acceso)
    bx(g, L / 2 + 0.04, 0, 0, 0.08, 3.55, 4.8, '#465059');
    bx(g, L / 2 + 0.09, 1.25, 0.85, 0.04, 0.95, 0.90, '#c6c9c8'); // parche claro en hoja derecha (foto acopio_3)
    bx(g, L / 2 + 0.06, 3.60, 0, 0.10, 0.12, 9.6, '#363d44'); // riel superior
    // Techo parabólico / abovedado de chapa gris con mancha de óxido
    const archShape = new THREE.Shape();
    archShape.moveTo(-W / 2 - 0.25, 0);
    for (let i = 0; i <= 14; i++) {
      const t = -1 + (2 * i) / 14;
      archShape.lineTo(t * (W / 2 + 0.25), AH * (1 - t * t));
    }
    archShape.lineTo(-W / 2 - 0.25, 0);
    const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: L + 0.5, bevelEnabled: false });
    archGeo.rotateY(Math.PI / 2);
    archGeo.translate(-(L + 0.5) / 2, H - 0.04, 0);
    const archMesh = new THREE.Mesh(archGeo, lam({ color: '#6c747a' }));
    g.add(archMesh);
    // Franja oxidada en la zona alta del techo (foto acopio_2 / sat_acopio_s)
    bx(g, 4.0, H + AH - 0.14, 0, 14.0, 0.18, 4.2, '#8b573c');

    addColOBB(GX, GZ, L / 2 + 0.1, W / 2 + 0.1, 0, H + AH);
    mapRects.push([GX - L / 2, GZ - W / 2, GX + L / 2, GZ + W / 2, '#9fa6aa']);
  }

  // B) Batería de 6 silos metálicos con tolvas y patas + Noria elevadora alta + caños de bajada (acopio_2/3/4)
  {
    const NX = -41.5, NZ = -954.5, NH = 19.2;
    const ng = group(NX, NZ, 0);
    // Torre de noria (tubo elevador central + estructura reticulada + cabezal superior)
    bx(ng, 0, 0, 0, 0.72, NH, 0.72, '#8e8474');
    for (const sx of [-0.65, 0.65]) for (const sz of [-0.65, 0.65]) {
      bx(ng, sx, 0, sz, 0.08, NH - 1.2, 0.08, '#7a7266');
    }
    for (let y = 2.0; y < NH - 1.5; y += 2.2) {
      bx(ng, 0, y, -0.65, 1.35, 0.06, 0.06, '#7a7266');
      bx(ng, 0, y, 0.65, 1.35, 0.06, 0.06, '#7a7266');
      bx(ng, -0.65, y, 0, 0.06, 0.06, 1.35, '#7a7266');
      bx(ng, 0.65, y, 0, 0.06, 0.06, 1.35, '#7a7266');
    }
    bx(ng, 0, NH - 0.8, 0, 2.2, 0.14, 2.2, '#62686e'); // plataforma superior
    bx(ng, 0, NH, 0, 1.2, 1.1, 1.2, '#7d7568'); // cabezal motor
    addColOBB(NX, NZ, 0.9, 0.9, 0, NH);

    const SILOS = [
      { x: -33.5, z: -950.4, r: 2.35, h: 5.4, base: 1.9 },
      { x: -38.2, z: -953.0, r: 2.75, h: 6.2, base: 1.9 },
      { x: -44.1, z: -949.3, r: 2.85, h: 6.0, base: 1.9 },
      { x: -50.6, z: -950.5, r: 2.35, h: 5.2, base: 1.9 },
      { x: -37.2, z: -960.4, r: 2.85, h: 7.4, base: 0.4 }, // silo más alto al frente-norte (foto acopio_2)
      { x: -43.8, z: -958.5, r: 2.65, h: 6.0, base: 1.9 },
    ];
    const roofSiloMat = lam({ color: '#8c6750' });
    const pipeMat = lam({ color: '#7a8288' });
    for (const s of SILOS) {
      const sg = group(s.x, s.z, 0);
      // Cuerpo cilíndrico chapa galvanizada azul-gris
      cylIn(sg, 0, s.base + s.h / 2, 0, s.r, s.h, '#88939d');
      // Techo cónico levemente oxidado
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, s.r + 0.12, 1.55, 14), roofSiloMat);
      cone.position.set(0, s.base + s.h + 0.77, 0);
      sg.add(cone);
      // Si es silo aéreo sobre patas: tolva cónica inferior + 6 patas metálicas amarillo-gris
      if (s.base > 1.0) {
        const hop = new THREE.Mesh(new THREE.CylinderGeometry(s.r, 0.35, 1.35, 12), lam({ color: '#6f7982' }));
        hop.position.set(0, s.base - 0.68, 0);
        sg.add(hop);
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI * 2) / 6;
          cylIn(sg, Math.cos(a) * (s.r - 0.18), s.base / 2, Math.sin(a) * (s.r - 0.18), 0.08, s.base, '#9c9258');
        }
      }
      // Caño de bajada inclinado desde la cima de la noria hasta la cúspide del silo
      const dx = s.x - NX, dz = s.z - NZ;
      const topY = s.base + s.h + 1.45;
      const dy = topY - (NH - 0.4);
      const len = Math.hypot(dx, dy, dz);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, len, 6), pipeMat);
      pipe.position.set(dx / 2, (NH - 0.4 + topY) / 2, dz / 2);
      pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      ng.add(pipe);

      addColOBB(s.x, s.z, s.r, s.r, 0, s.base + s.h + 1.5);
      mapRects.push([s.x - s.r, s.z - s.r, s.x + s.r, s.z + s.r, '#8d969e']);
    }
    // Chimango / tornillo inclinado frente a los silos (foto acopio_2)
    {
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 7.5, 8), lam({ color: '#d2d6d8' }));
      ch.position.set(8.8, 2.2, -3.5);
      ch.rotation.z = -0.92;
      ng.add(ch);
    }
  }

  // C) Oficina / Casilla de Balanza blanca + Báscula de camiones ([-43.8, -966.3], 14.3 x 4.6 m, acopio_1/2)
  {
    const OX = -43.8, OZ = -966.3, L = 14.3, W = 4.6, H = 2.85;
    const g = group(OX, OZ, 0);
    bx(g, 0, 0, 0, L + 0.5, 0.18, W + 0.5, CONC);
    bx(g, -1.1, 0.18, 0, L - 2.2, H, W, WHT);
    // Galería/porche frontal en el extremo este (+x) con 2 columnitas blancas (foto acopio_2)
    bx(g, L / 2 - 0.2, 0.18, -W / 2 + 0.22, 0.16, H, 0.16, WHT);
    bx(g, L / 2 - 0.2, 0.18, W / 2 - 0.22, 0.16, H, 0.16, WHT);
    bx(g, L / 2 - 2.22, 0.18, 0, 0.06, 2.05, 0.95, '#6d5846'); // puerta
    // Ventanas en fachada norte (-z, foto acopio_1)
    for (const wx of [-4.6, -1.8, 1.2]) {
      bx(g, wx, 1.25, -W / 2 - 0.03, 1.35, 1.05, 0.06, '#dfe2e4');
      bx(g, wx, 1.32, -W / 2 - 0.05, 1.20, 0.90, 0.04, '#2c3d4d');
    }
    // Techo a cuatro aguas de chapa gris
    hipIn(g, 0, 0.18 + H, 0, L + 0.65, W + 0.65, 1.25, '#b2bac0');
    // Plataforma de báscula / balanza de camiones al norte de la oficina (z = -971.5)
    bx(g, 0, 0, -5.2, 16.0, 0.10, 3.6, '#929699');
    bx(g, 0, 0.08, -5.2, 15.2, 0.04, 3.0, '#787d82');

    addColOBB(OX, OZ, L / 2 + 0.1, W / 2 + 0.1, 0, H + 1.2);
    mapRects.push([OX - L / 2, OZ - W / 2, OX + L / 2, OZ + W / 2, '#e6e6e2']);
  }

  // D) Casilla metálica gris de bombeo en esquina NE + tambores (acopio_1/4)
  {
    const g = group(-19.5, -1005.5, 0);
    bx(g, 0, 0, 0, 2.4, 1.65, 1.8, '#8a9298');
    cylIn(g, -1.6, 0.45, 0.2, 0.28, 0.90, '#9e432e'); // tambor oxidado
    cylIn(g, 0.8, 0.45, 39.5, 0.28, 0.90, '#2a62a8'); // tambor azul junto al tejido
  }

  // E) Fila de árboles verdes separando el acopio del campo sembrado al sur (sat_acopio_s / acopio_3)
  for (let tx = -24; tx >= -100; tx -= 12.5) {
    addTree(tx, -921.5, r(1.05, 1.30), false);
  }

  // F) Cartel vial amarillo rombo de contracurva / curva en S sobre la banquina este del Acceso (foto acopio_5)
  {
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 256; signCanvas.height = 256;
    const sc = signCanvas.getContext('2d');
    sc.fillStyle = '#f2c21b';
    sc.fillRect(0, 0, 256, 256);
    sc.strokeStyle = '#181818';
    sc.lineWidth = 14;
    sc.strokeRect(14, 14, 228, 228);
    // Flecha negra de curva en S (contracurva hacia la derecha y luego izquierda)
    sc.save();
    sc.translate(128, 128);
    sc.rotate(-Math.PI / 4); // compensa la rotación de 45° del rombo!
    sc.strokeStyle = '#181818';
    sc.fillStyle = '#181818';
    sc.lineWidth = 22;
    sc.lineCap = 'round';
    sc.lineJoin = 'round';
    sc.beginPath();
    sc.moveTo(-26, 72);
    sc.lineTo(-26, 18);
    sc.lineTo(26, -18);
    sc.lineTo(26, -54);
    sc.stroke();
    sc.beginPath();
    sc.moveTo(26, -84);
    sc.lineTo(-2, -46);
    sc.lineTo(54, -46);
    sc.closePath();
    sc.fill();
    sc.restore();

    const sTex = new THREE.CanvasTexture(signCanvas);
    const sg = group(2.6, -1020.0, 0); // banquina este (+X), delante de los árboles y fuera del asfalto
    cylIn(sg, 0, 1.35, 0, 0.045, 2.70, '#787e84');
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.82, 0.04),
      [
        lam({ color: '#222' }), lam({ color: '#222' }), lam({ color: '#222' }), lam({ color: '#222' }),
        new THREE.MeshLambertMaterial({ map: sTex }), // cara +Z (mira a los que salen de Peyrano hacia la curva S)
        lam({ color: '#9ba2a8' }),
      ]
    );
    plate.position.set(0, 2.55, 0.05);
    plate.rotation.z = Math.PI / 4;
    sg.add(plate);
  }

  // =========================================================================
  // 15) ESQUINA NO DE ACCESO A PEYRANO E IRIONDO (x = -76..-10, z = -692..-636)
  //     · Casa moderna gris hormigón con ochava, torre tanque, porche y vereda a Iriondo (iri_3/4/5)
  //     · Portón beige, tapial premoldeado de placas, cactus cardón gigante, palmera fénix y árboles (iri_1/2/3)
  //     · Carteles viales de "lomo de burro" (amarillo) y "¡ATENCIÓN! DESVÍO" (iri_2/4)
  //     · Terreno verde lindero y quinta/construcción de bloques sin revocar con tingladito y entrada de tierra (iri_6/7)
  // =========================================================================
  ruralExcl.push([-78, -694, -10, -634]);
  fillPoly([[-76, -692], [-10, -692], [-10, -636], [-76, -636]], -0.058, '#658c3c');

  // A) Casa moderna gris hormigón en esquina NO (x = -29.0..-13.5, z = -656.5..-642.5)
  {
    const g = group(-21.2, -649.5, 0);
    const CONC_W = '#bab9b2';
    const CONC_D = '#a6a59e';
    const FRM = '#262a2e';
    const GLS = '#2a3b48';

    // Cuerpo principal (dejando esquina SE para la ochava y el centro sur para el porche remetido)
    bx(g, -2.5, 0, 0, 10.6, 3.45, 13.8, CONC_W);        // ala oeste + centro
    bx(g, 4.9, 0, -1.6, 5.2, 3.55, 10.6, CONC_W);       // ala este principal (hasta z = +3.7)
    bx(g, 3.6, 0, 5.1, 2.6, 3.55, 3.6, CONC_W);         // tramo sur-este antes de la ochava
    // Ochava en esquina SE (45° mirando a Acceso x Iriondo, iri_4 y iri_5)
    {
      const och = new THREE.Group();
      och.position.set(6.05, 0, 5.05);
      och.rotation.y = Math.PI / 4;
      g.add(och);
      bx(och, 0, 0, 0, 3.7, 3.55, 1.4, CONC_W);
      // 2 ventanas verticales angostas en la ochava
      for (const ox of [-0.62, 0.58]) {
        bx(och, ox, 1.05, 0.72, 0.36, 1.72, 0.06, FRM);
        bx(och, ox, 1.11, 0.75, 0.26, 1.60, 0.04, GLS);
      }
    }
    // Ala trasera norte más baja (z = -6.9 .. -8.8) + torre alta de escalera/tanque (iri_3/4)
    bx(g, 4.5, 0, -8.2, 6.0, 2.65, 3.0, CONC_W);
    bx(g, 5.3, 0, -3.5, 3.0, 5.45, 2.9, CONC_D);        // torre alta rectangular
    bx(g, 2.2, 3.45, -2.4, 2.4, 0.95, 2.4, CONC_D);     // caja tanque baja al lado

    // Frente Sur (hacia calle Iriondo, +z = +6.9, iri_5)
    // Porche remetido con alero fino de hormigón + puerta de madera
    bx(g, -0.3, 2.68, 7.15, 7.2, 0.14, 0.85, '#c8c7c0'); // alero horizontal
    bx(g, -0.3, 0.06, 6.94, 1.15, 2.22, 0.08, '#7d5336'); // puerta madera
    // Ventana grande 3 paños a la derecha de la puerta
    bx(g, 2.25, 0.92, 6.94, 2.55, 1.62, 0.07, FRM);
    bx(g, 2.25, 0.98, 6.97, 2.40, 1.50, 0.04, GLS);
    for (const mx of [1.45, 3.05]) bx(g, mx, 0.98, 6.99, 0.05, 1.50, 0.04, FRM);
    // Ventana mediana 2 paños a la izquierda + 2 ventanitas cuadradas altas
    bx(g, -2.55, 1.48, 6.94, 1.55, 0.98, 0.07, FRM);
    bx(g, -2.55, 1.53, 6.97, 1.42, 0.86, 0.04, GLS);
    bx(g, -2.55, 1.53, 6.99, 0.05, 0.86, 0.04, FRM);
    for (const sx of [-5.2, -6.6]) {
      bx(g, sx, 1.95, 6.94, 0.56, 0.52, 0.07, FRM);
      bx(g, sx, 1.99, 6.97, 0.44, 0.40, 0.04, GLS);
    }
    // Vereda recta de hormigón desde la puerta hasta el cordón de Iriondo (z = -636)
    bx(g, -0.3, 0.02, 10.2, 1.45, 0.08, 6.6, '#c2c4be');

    // Fachada Este (hacia el Acceso, +x = +7.5, iri_3 y iri_4)
    bx(g, 7.55, 2.45, 2.0, 0.36, 0.58, 0.82, '#eceee8'); // aire acondicionado split
    bx(g, 7.54, 1.15, 0.5, 0.07, 0.48, 2.05, FRM);       // ventana horizontal baja
    bx(g, 7.57, 1.19, 0.5, 0.04, 0.38, 1.93, GLS);
    for (const wz of [-2.2, -4.6]) {
      bx(g, 7.54, 1.95, wz, 0.07, 0.34, 1.05, FRM);      // 2 ventanitas horizontales altas
      bx(g, 7.57, 1.98, wz, 0.04, 0.25, 0.95, GLS);
    }

    addColOBB(-21.2, -649.5, 7.8, 7.2, 0, 3.6);
    mapRects.push([-29.0, -657.0, -13.5, -642.5, '#bab9b2']);
  }

  // B) Portón beige-rosado + camino de tierra + tapial premoldeado de placas cerrando todo el patio de la casa moderna
  {
    const g = group(-13.5, -666.0, 0);
    // Portón doble beige (z = -659.5 .. -665.5)
    bx(g, 0, 0, 3.5, 0.22, 1.95, 6.0, '#cdbba4');
    bx(g, 0.04, 0, 3.5, 0.24, 2.05, 0.08, '#5a544c');
    // Tapial premoldeado gris frente este (z = -665.5 .. -674.5)
    bx(g, 0, 0, -4.0, 0.16, 2.15, 9.0, '#c2c4be');
    for (let y = 0.42; y < 2.1; y += 0.42) bx(g, 0, y, -4.0, 0.20, 0.03, 9.0, '#9fa29c');
    for (let pz = 0.5; pz >= -8.5; pz -= 2.25) bx(g, 0, 0, pz, 0.26, 2.22, 0.22, '#b4b6b0');
    // Tapial premoldeado fondo norte del patio (z = -674.5, x = -13.5 .. -29.5)
    bx(g, -8.0, 0, -8.5, 16.0, 2.15, 0.16, '#c2c4be');
    for (let y = 0.42; y < 2.1; y += 0.42) bx(g, -8.0, y, -8.5, 16.0, 0.03, 0.20, '#9fa29c');
    for (let px = -2.0; px >= -16.0; px -= 2.33) bx(g, px, 0, -8.5, 0.22, 2.22, 0.26, '#b4b6b0');
    // Tapial premoldeado cierre oeste del patio (x = -29.5, z = -674.5 .. -656.5, conecta con la casa)
    bx(g, -16.0, 0, 0.5, 0.16, 2.15, 18.0, '#c2c4be');
    for (let y = 0.42; y < 2.1; y += 0.42) bx(g, -16.0, y, 0.5, 0.20, 0.03, 18.0, '#9fa29c');
    for (let pz = -8.5; pz <= 9.5; pz += 2.25) bx(g, -16.0, 0, pz, 0.26, 2.22, 0.22, '#b4b6b0');

    addColOBB(-13.5, -666.5, 0.3, 8.0, 0, 2.2);
    addColOBB(-21.5, -674.5, 8.0, 0.25, 0, 2.2);
    addColOBB(-29.5, -665.5, 0.25, 9.0, 0, 2.2);
  }
  // Entrada de tierra desde el Acceso hacia el portón beige (iri_3)
  roadLayer.addRibbon([[-2.0, -662.5], [-13.5, -662.5]], 4.0, 7, '#a89678');

  // C) Árboles grandes altos + tranquera de madera + palmera fénix al norte del tapial (iri_8)
  addBush(-13.2, -676.0, 1.15, rng);
  addTree(-11.2, -680.5, 2.00, false);
  addTree(-13.5, -684.8, 1.90, false);
  addPalm(-13.2, -688.2, 0.85, rng);
  addTree(-11.8, -691.5, 1.85, false);
  // Alambrado perimetral completo cerrando la quinta (este con tranquera + norte + oeste hasta Iriondo)
  addFenceRun(-13.5, -674.5, -13.5, -692.0, true);
  addFenceRun(-13.5, -692.0, -76.0, -692.0, false);
  addFenceRun(-76.0, -692.0, -76.0, -639.0, false);

  // D) Pilar eléctrico de ladrillo + poste en esquina SE + carteles viales (lomo de burro y DESVÍO, iri_2/4/5)
  {
    const pg = group(-11.5, -640.5, 0);
    bx(pg, 0, 0, 0, 0.68, 2.15, 0.68, '#98634a');
    cylIn(pg, -0.8, 4.4, 0.1, 0.11, 8.8, '#6a5844');
    bx(pg, -0.8, 8.2, 0.1, 1.8, 0.10, 0.12, '#5a4938');
    addColOBB(-11.5, -640.5, 0.45, 0.45, 0, 2.2);
  }
  // Cartel amarillo rombo "Lomo de burro" (iri_4, banquina oeste mirando al norte -Z)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#f2c21b'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#181818'; x.lineWidth = 14; x.strokeRect(14, 14, 228, 228);
    x.save(); x.translate(128, 128); x.rotate(-Math.PI / 4);
    x.fillStyle = '#181818';
    x.fillRect(-74, 16, 148, 16);
    x.beginPath(); x.arc(0, 18, 42, Math.PI, 0, false); x.closePath(); x.fill();
    x.restore();
    const t = new THREE.CanvasTexture(c);
    const sg = group(-5.8, -644.5, 0);
    cylIn(sg, 0, 1.20, 0, 0.045, 2.40, '#6a6258');
    const pl = new THREE.Mesh(
      new THREE.BoxGeometry(0.80, 0.80, 0.04),
      [lam({ color: '#222' }), lam({ color: '#222' }), lam({ color: '#222' }), lam({ color: '#222' }), lam({ color: '#9ba2a8' }), new THREE.MeshLambertMaterial({ map: t })]
    );
    pl.position.set(0, 2.30, -0.05);
    pl.rotation.z = Math.PI / 4;
    sg.add(pl);
  }
  // Cartel "¡ATENCIÓN! DESVÍO" (iri_2, banquina oeste mirando al norte -Z hacia los que entran al pueblo)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
    const x = c.getContext('2d');
    x.fillStyle = '#eceee8'; x.fillRect(0, 0, 512, 320);
    x.strokeStyle = '#9aa0a6'; x.lineWidth = 8; x.strokeRect(4, 4, 504, 312);
    x.fillStyle = '#c82a2a'; x.fillRect(16, 16, 480, 56);
    x.fillStyle = '#ffffff'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center';
    x.fillText('¡ATENCIÓN!  DESVÍO', 256, 56);
    x.fillStyle = '#1e242b'; x.font = 'bold 20px sans-serif';
    x.fillText('CIRCULACIÓN OBLIGATORIA DE CAMIONES', 256, 108);
    x.font = 'bold 22px sans-serif'; x.textAlign = 'left';
    x.fillText('Por calles:', 44, 152);
    x.fillStyle = '#c82a2a';
    x.fillText('→ IRIONDO', 44, 188);
    x.fillText('→ 25 DE MAYO', 44, 222);
    x.fillText('→ AV. 3 DE FEBRERO', 44, 256);
    x.fillStyle = '#1f7a38'; x.beginPath(); x.arc(420, 210, 44, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f2c21b'; x.beginPath(); x.arc(420, 210, 28, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#c82a2a'; x.font = 'bold 32px sans-serif'; x.textAlign = 'center';
    x.fillText('→   →   →', 256, 302);
    const t = new THREE.CanvasTexture(c);
    const sg = group(-5.6, -666.0, 0);
    for (const sx of [-0.72, 0.72]) cylIn(sg, sx, 1.35, 0, 0.04, 2.70, '#787e84');
    const pl = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.35, 0.05),
      [lam({ color: '#777' }), lam({ color: '#777' }), lam({ color: '#777' }), lam({ color: '#777' }), lam({ color: '#b0b5ba' }), new THREE.MeshLambertMaterial({ map: t })]
    );
    pl.position.set(0, 2.05, -0.04);
    sg.add(pl);
  }

  // E) Casa/quinta rústica de bloques y ladrillo bien detallada, galpón con tinglado y patio (iri_6/7/9)
  roadLayer.addRibbon([[-59.0, -636.0], [-59.0, -660.0]], 3.6, 7, '#9e8e72');
  {
    const BLCK = '#8d887e';
    const BLCK2 = '#7a756c';
    const BRK_R = '#9b5c46';
    const FRM_D = '#353a40';
    const GLS_D = '#263440';

    // Galponcito de bloques delantero ([-56.0, -653.0]) + anexo bajo de chapa + tinglado abierto al oeste
    const g1 = group(-56.0, -653.0, 0);
    bx(g1, 0, 0, 0, 4.3, 2.85, 11.2, BLCK);
    bx(g1, 0, 0, 0, 4.36, 0.38, 11.26, '#6e6a62');          // zócalo oscuro
    bx(g1, 0, 2.85, 0, 4.65, 0.14, 11.5, '#9ea4a8');        // losa/chapa techo
    // Portón corredizo gris hacia el sur (+z) y puerta de chapa + 2 ventanitas con reja al este (+x)
    bx(g1, 0, 0, 5.63, 2.6, 2.35, 0.08, '#5a6168');
    bx(g1, 0, 2.38, 5.65, 3.8, 0.08, 0.08, '#383d42');
    for (const wz of [-2.4, 2.2]) {
      bx(g1, 2.18, 1.55, wz, 0.06, 0.82, 1.10, FRM_D);
      bx(g1, 2.21, 1.60, wz, 0.04, 0.70, 0.98, GLS_D);
      bx(g1, 2.23, 1.55, wz, 0.03, 0.06, 1.18, '#b4b2aa');  // antepecho
    }
    // Anexo bajo de chapa inclinada al costado este (foto iri_9)
    bx(g1, 3.0, 0, -3.2, 1.8, 2.05, 3.2, BRK_R);
    bx(g1, 3.1, 2.05, -3.2, 2.1, 0.10, 3.5, '#8f969c');
    // Tinglado abierto de caños para auto al costado oeste (-x)
    bx(g1, -4.4, 2.48, 1.5, 4.5, 0.08, 5.2, '#7d848a');
    for (const px of [-6.4, -2.5]) for (const pz of [-0.9, 3.9]) {
      cylIn(g1, px, 1.24, pz, 0.045, 2.48, '#4e5459');
    }
    addColOBB(-56.0, -653.0, 2.2, 5.6, 0, 2.9);
    mapRects.push([-58.2, -658.6, -53.8, -647.4, BLCK]);

    // Casilla baja de bloques con enredadera/arbusto y farolito de patio ([-51.5, -652.0], iri_9)
    const g2 = group(-51.5, -652.0, 0);
    bx(g2, 0, 0, 0, 2.3, 1.90, 2.3, BLCK2);
    bx(g2, 0, 1.90, 0, 2.45, 0.10, 2.45, '#a8a69e');
    bx(g2, 0, 0.25, 1.17, 0.85, 1.35, 0.06, '#5e5042');     // puertita de servicio
    cylIn(g2, -2.0, 1.65, -2.5, 0.04, 3.3, '#52585e');      // farolito de patio
    bx(g2, -2.0, 3.32, -2.5, 0.38, 0.10, 0.24, '#e6e8e0');
    addBush(-51.5, -650.2, 0.95, rng);
    addColOBB(-51.5, -652.0, 1.2, 1.2, 0, 1.95);

    // Casa trasera detallada de bloques/ladrillo con galería, ventanas con reja, tanque y parrilla ([-47.2, -678.0])
    const g3 = group(-47.2, -678.0, 0);
    // Cuerpo principal + ala oeste en L + ala baja este (foto iri_9)
    bx(g3, 0, 0, 0, 13.2, 3.25, 6.4, BLCK);
    bx(g3, 0, 0, 0, 13.28, 0.42, 6.48, '#6e6a62');          // zócalo
    bx(g3, 0, 3.22, 0, 13.35, 0.16, 6.55, '#a8a69e');       // carga/cornisa techo
    bx(g3, -5.8, 0, 7.0, 4.4, 2.95, 8.4, '#968f84');        // ala oeste hacia el sur
    bx(g3, -5.8, 2.92, 7.0, 4.55, 0.14, 8.55, '#a8a69e');
    bx(g3, 8.6, 0, 0.4, 4.2, 2.55, 5.2, BRK_R);             // galponcito/anexo ladrillo al este (iri_9)
    bx(g3, 8.6, 2.55, 0.4, 4.5, 0.12, 5.5, '#92989e');
    // Galería semi-cubierta frontal (cara sur +z) con piso de cemento, 3 columnas y techo de chapa
    bx(g3, 1.2, 0, 4.4, 9.6, 0.14, 2.4, '#b8b6ae');
    bx(g3, 1.2, 2.68, 4.4, 9.8, 0.10, 2.6, '#848c92');
    for (const cx of [-3.2, 1.2, 5.6]) bx(g3, cx, 0.14, 5.45, 0.16, 2.54, 0.16, '#c4c2ba');
    // Puerta principal madera + 3 ventanas con marco, vidrio y barrotes de reja en el frente sur
    bx(g3, -0.8, 0.14, 3.23, 1.05, 2.12, 0.08, '#6e4930');
    bx(g3, -0.8, 1.15, 3.29, 0.08, 0.16, 0.05, '#c8b478');  // picaporte
    for (const wx of [1.8, 4.4, -3.6]) {
      const wz = wx < -3 ? 6.8 : 3.23;
      const isSide = wx < -3;
      if (!isSide) {
        bx(g3, wx, 1.12, wz, 1.55, 1.18, 0.07, FRM_D);
        bx(g3, wx, 1.18, wz + 0.03, 1.40, 1.04, 0.04, GLS_D);
        for (const bar of [-0.45, 0, 0.45]) bx(g3, wx + bar, 1.18, wz + 0.06, 0.03, 1.06, 0.03, '#22262a');
        bx(g3, wx, 1.08, wz + 0.04, 1.65, 0.06, 0.12, '#b4b2aa');
      } else {
        // Ventanas del ala oeste mirando al patio (+x)
        for (const swz of [5.5, 8.8]) {
          bx(g3, -3.57, 1.15, swz, 0.07, 1.10, 1.35, FRM_D);
          bx(g3, -3.54, 1.20, swz, 0.04, 0.98, 1.22, GLS_D);
        }
      }
    }
    // Aire acondicionado exterior + 2 chimeneas de ladrillo con sombrerete + tanque de agua + antena TV
    bx(g3, 3.1, 2.15, 3.36, 0.78, 0.52, 0.30, '#e8eae4');
    bx(g3, -1.8, 3.35, 0.4, 0.56, 1.05, 0.56, BRK_R);
    bx(g3, -1.8, 4.40, 0.4, 0.70, 0.08, 0.70, '#787e84');
    bx(g3, 0.6, 3.35, -0.5, 0.68, 1.25, 0.58, BRK_R);
    bx(g3, 0.6, 4.60, -0.5, 0.82, 0.08, 0.72, '#787e84');
    bx(g3, -5.8, 3.05, 3.8, 1.35, 0.85, 1.35, BLCK2);       // base tanque
    cylIn(g3, -5.8, 4.45, 3.8, 0.62, 1.15, '#3b4248');      // tanque de agua
    cylIn(g3, 4.5, 4.6, -1.2, 0.025, 2.6, '#7a8086');       // mástil antena
    bx(g3, 4.5, 5.75, -1.2, 1.1, 0.03, 0.03, '#7a8086');
    // Parrilla de ladrillo en el patio junto al anexo este
    bx(g3, 8.6, 0, 4.8, 1.65, 1.05, 0.95, BRK_R);
    bx(g3, 8.6, 1.05, 4.45, 1.65, 1.05, 0.22, BRK_R);
    bx(g3, 8.6, 2.10, 4.55, 0.55, 0.85, 0.55, BRK_R);

    addColOBB(-47.2, -678.0, 6.7, 3.3, 0, 3.4);
    addColOBB(-53.0, -671.0, 2.3, 4.3, 0, 3.1);
    addColOBB(-38.6, -677.6, 2.2, 2.7, 0, 2.6);
    mapRects.push([-53.8, -681.2, -36.5, -674.8, BLCK]);

    // Pilar de ladrillo + poste sobre Iriondo ([-58.0, -640.5]) + alambrado oeste
    const p2 = group(-58.0, -640.5, 0);
    bx(p2, 0, 0, 0, 0.65, 2.05, 0.65, '#98634a');
    cylIn(p2, -0.75, 3.8, 0, 0.09, 7.6, '#6a5844');
    addFenceRun(-61.5, -639.0, -76.0, -639.0, false);

    // Árboles en el terreno verde sobre Iriondo y detrás de la quinta (iri_6/7/9)
    for (const [tx, tz, sc] of [
      [-31, -639, 1.25], [-63, -647, 1.25], [-66, -655, 1.18], [-38, -670, 1.05], [-65, -675, 1.15], [-26, -686, 1.20],
    ]) addTree(tx, tz, sc, false);
  }
}
