// Interior de la Parroquia Nuestra Señora de Luján (Peyrano) — espacio interactivo con tecla E
export function buildIglesiaInterior(ctx) {
  const { THREE, scene, group, boxIn, bx, cylIn, poleIn, lam, addCol, addFloor, addFloorOBB } = ctx;

  const IX = 8400, IZ = 8000;
  // Puerta doble exterior en civic.js (-19.8, -263.85) y escalinata delantera hacia Av. Centenario
  const DOOR_OUT = [-18.9, -263.85];
  const EXIT_OUT = [-15.6, -263.85];
  const DOOR_IN  = [IX, IZ + 15.8];
  const SPAWN_IN = [IX, 0, IZ + 14.4];

  const g = group(IX, IZ);
  g.visible = false;   // solo se dibuja cuando entrás a la iglesia (0 impacto en FPS afuera)

  // Iluminación cálida propia del interior (encendida solo adentro)
  const lHall = new THREE.PointLight(0xfff1dc, 0, 22, 1.35);
  lHall.position.set(IX, 6.2, IZ + 13.0);
  const lNave = new THREE.PointLight(0xfff0d4, 0, 34, 1.25);
  lNave.position.set(IX, 7.2, IZ + 1.5);
  const lAltar = new THREE.PointLight(0xfff4df, 0, 28, 1.25);
  lAltar.position.set(IX, 6.5, IZ - 14.5);
  scene.add(lHall, lNave, lAltar);

  const setActive = on => {
    const k = on ? 1 : 0;
    g.visible = !!on;
    lHall.intensity = 1.45 * k;
    lNave.intensity = 1.65 * k;
    lAltar.intensity = 1.75 * k;
  };

  // Helper de colisión en coordenadas locales de la parroquia
  const colL = (x0, z0, x1, z1, maxY) => addCol(IX + x0, IZ + z0, IX + x1, IZ + z1, maxY);
  const floorL = (x0, z0, x1, z1, y) => addFloor(IX + x0, IZ + z0, IX + x1, IZ + z1, y);

  // Materiales especiales (paneles, placas, carteles y vidrios luminosos)
  const mkTex = (w, h, drawFn, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (rx > 1 || ry > 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
    return t;
  };

  // Mosaico calcáreo antiguo (crema, gris oscuro y flor terracota/pizarra)
  const tileTex = mkTex(256, 256, (c, w, h) => {
    c.fillStyle = '#d7cfb9'; c.fillRect(0, 0, w, h);
    const step = 64;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      c.strokeStyle = '#6f6b64'; c.lineWidth = 2; c.strokeRect(x, y, step, step);
      c.fillStyle = '#474542';
      c.beginPath(); c.moveTo(x + step / 2, y + 6); c.lineTo(x + step - 6, y + step / 2); c.lineTo(x + step / 2, y + step - 6); c.lineTo(x + 6, y + step / 2); c.closePath(); c.fill();
      c.fillStyle = '#ddd4be';
      c.beginPath(); c.arc(x + step / 2, y + step / 2, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = ((x + y) / step) % 2 === 0 ? '#a84e3d' : '#585c62';
      c.beginPath(); c.arc(x + step / 2, y + step / 2, 9, 0, Math.PI * 2); c.fill();
    }
  }, 11, 18);

  // Placa de mosaicos apenas entrás a la nave: "DONACION DE LUIS CASTAGNINO 1900"
  const plaqueTex = mkTex(512, 256, (c, w, h) => {
    c.fillStyle = '#d4cab3'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8b8373'; c.lineWidth = 3;
    for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#c9a662'; c.fillRect(0, h - 26, w, 26);
    c.fillStyle = '#174e8c';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 34px Georgia, serif';
    c.fillText('DONACION', w / 2, 34);
    c.fillText('DE', w / 2, 82);
    c.fillText('LUIS CASTAGNINO', w / 2, 134);
    c.fillText('1900', w / 2, 188);
  });

  // Mantel rojo/blanco "Sagrado Corazón de Jesús en vos confío"
  const clothCorazonTex = mkTex(512, 128, (c, w, h) => {
    c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b42b2b';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'italic bold 34px Georgia, serif';
    c.fillText('Sagrado Corazón de Jesús', w / 2, 46);
    c.font = 'italic 26px Georgia, serif';
    c.fillText('en vos confío', w / 2, 90);
  });

  // Pasacalle alto sobre el altar mayor: "CON MARIA CONSTRUYAMOS UNA PATRIA PARA TODOS"
  const bannerTex = mkTex(1024, 160, (c, w, h) => {
    c.fillStyle = '#eef2f6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b8c4d0'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#1c63ab';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 44px system-ui, sans-serif';
    c.fillText('CON MARIA CONSTRUYAMOS', w / 2, 54);
    c.fillText('UNA PATRIA PARA TODOS', w / 2, 112);
  });

  // Cuadro Jesús Misericordioso (nicho trasero derecho)
  const miseriTex = mkTex(128, 192, (c, w, h) => {
    c.fillStyle = '#181412'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8e2d4'; c.fillRect(46, 52, 36, 115);
    c.fillStyle = '#cfa97a'; c.beginPath(); c.arc(64, 38, 13, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(235,60,60,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 78); c.lineTo(28, 148); c.stroke();
    c.strokeStyle = 'rgba(180,225,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 78); c.lineTo(98, 148); c.stroke();
  });

  const WALL = '#efe6d0', DADO = '#a87846', PIL = '#d4b782', CAP = '#5a3f26', ROOF = '#28180e';
  const WOOD = '#6d3e20', WOOD2 = '#8c552b', MARB = '#ebe7de', GOLD = '#d4ab48', IRON = '#202429';
  const emitMat = col => new THREE.MeshBasicMaterial({ color: col });

  // =========================================================
  // 1) PISOS Y TECHO GENERALES
  // =========================================================
  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 28.4), lam({ map: tileTex }));
  mainFloor.rotation.x = -Math.PI / 2; mainFloor.position.set(0, 0, 2.2); g.add(mainFloor);

  // Piso hueco de la escalera caracol (izquierda del hall)
  const stairFloorMat = lam({ map: mkTex(128, 128, (c, w, h) => {
    c.fillStyle = '#d7cfb9'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#474542'; c.fillRect(16, 16, 32, 32); c.fillRect(80, 16, 32, 32); c.fillRect(16, 80, 32, 32); c.fillRect(80, 80, 32, 32);
  }, 2, 2) });
  const stairFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.4), stairFloorMat);
  stairFloor.rotation.x = -Math.PI / 2; stairFloor.position.set(-9.4, .004, 13.2); g.add(stairFloor);

  // Placa incrustada apenas entrás por la puerta central de la parroquia
  const plq = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.35), lam({ map: plaqueTex }));
  plq.rotation.x = -Math.PI / 2; plq.position.set(0, .012, 9.35); g.add(plq);

  // Techo de madera oscura (hall + nave + presbiterio) con solapamiento total sin rendijas al cielo
  bx(g, 0, 7.45, 13.25, 15.8, .25, 6.9, ROOF);
  bx(g, -9.4, 8.45, 13.2, 5.0, .25, 6.2, ROOF);
  bx(g, 0, 8.2, -.9, 15.8, .28, 22.8, ROOF);
  bx(g, 0, 7.35, -15.8, 10.2, .25, 8.4, ROOF);
  // Cornisas laterales
  for (const sx of [-7.25, 7.25]) bx(g, sx, 7.1, 2.2, .35, .42, 28.4, PIL);

  // =========================================================
  // 2) HALL DE ENTRADA (z = +10.2 .. +16.2)
  // =========================================================
  // Pared frontal hacia la calle (z = +16.2) con doble puerta de roble y herrajes negros
  bx(g, -4.4, 0, 16.2, 6.2, 7.75, .36, WALL);
  bx(g,  4.4, 0, 16.2, 6.2, 7.75, .36, WALL);
  bx(g, 0, 3.45, 16.2, 2.8, 4.30, .36, WALL);
  // Zócalo ocre y 4 pilastras con capiteles en la pared frontal
  for (const zx of [-4.4, 4.4]) bx(g, zx, 0, 15.98, 6.0, 1.15, .06, DADO);
  for (const px of [-6.95, -2.15, 2.15, 6.95]) {
    bx(g, px, 0, 15.96, .46, 1.24, .16, DADO);
    bx(g, px, 1.24, 15.96, .38, 5.75, .14, PIL);
    bx(g, px, 6.98, 15.94, .54, .38, .22, CAP);
  }
  // Puerta doble entrada (cerrada, interactuable con E para salir)
  bx(g, 0, 0, 16.05, 2.75, 3.45, .18, '#3b2415');
  for (const dx of [-.63, .63]) {
    bx(g, dx, .02, 15.98, 1.20, 3.30, .10, '#9b5c2d');
    for (const fy of [.22, 1.15, 2.12, 3.05]) bx(g, dx, fy, 15.91, 1.16, .06, .04, IRON);
    bx(g, dx + (dx < 0 ? .52 : -.52), 1.35, 15.89, .05, .34, .06, IRON);
  }
  const tubeFront = new THREE.Mesh(new THREE.BoxGeometry(2.6, .08, .08), emitMat(0xf4fbff));
  tubeFront.position.set(0, 3.68, 15.95); g.add(tubeFront);

  // Pared derecha del hall (x = +7.35, z = +10.2 .. +16.2)
  bx(g, 7.35, 0, 13.2, .35, 7.75, 6.3, WALL);
  bx(g, 7.15, 0, 13.2, .06, 1.15, 6.0, DADO);

  // Pared izquierda del hall (x = -7.35) con abertura alta hacia la escalera caracol (z = +11.1 .. +15.1)
  bx(g, -7.35, 0, 10.65, .35, 8.70, 1.1, WALL);
  bx(g, -7.35, 0, 15.70, .35, 8.70, 1.3, WALL);
  bx(g, -7.35, 5.5, 13.1, .35, 3.20, 4.0, WALL);
  bx(g, -7.15, 0, 10.65, .06, 1.15, 1.0, DADO);
  bx(g, -7.15, 0, 15.70, .06, 1.15, 1.2, DADO);

  // ---- Receso y Escalera Caracol Alta hacia la Torre (x = -11.5..-7.3, z = +10.5..+15.9) ----
  bx(g, -11.55, 0, 13.2, .35, 8.70, 5.8, WALL);
  bx(g, -9.45, 0, 10.45, 4.4, 8.70, .35, WALL);
  bx(g, -9.45, 0, 15.95, 4.4, 8.70, .35, WALL);
  bx(g, -11.34, 0, 13.2, .06, 1.15, 5.4, DADO);
  bx(g, -9.45, 0, 10.66, 4.0, 1.15, .06, DADO);
  bx(g, -9.45, 0, 15.74, 4.0, 1.15, .06, DADO);
  // Ventana luminosa en lo alto del cubo de la torre
  const twWin = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), emitMat(0xfff4cf));
  twWin.position.set(-11.35, 6.6, 13.2); twWin.rotation.y = Math.PI / 2; g.add(twWin);

  // Escalera caracol caminable de hierro negro + madera (26 peldaños subiendo hasta y = 5.2)
  const SX = -9.35, SZ = 13.25;
  cylIn(g, SX, 4.1, SZ, .12, 8.2, IRON);
  const STEPS = 26, STEP_H = 5.2 / STEPS;
  for (let i = 0; i < STEPS; i++) {
    const a = -0.3 + i * (Math.PI * 2.15 / STEPS);
    const sy = (i + 1) * STEP_H;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Brazo del peldaño desde poste central hasta r = 1.65 m
    const mx = SX + ca * .92, mz = SZ + sa * .92;
    boxIn(g, mx, sy - .05, mz, 1.56, .08, .44, IRON, 0, 0).rotation.y = -a;
    boxIn(g, mx, sy - .005, mz, 1.48, .035, .42, WOOD2).rotation.y = -a;
    // Balaustre exterior vertical + tramo pasamano
    const bx1 = SX + ca * 1.64, bz1 = SZ + sa * 1.64;
    cylIn(g, bx1, sy + .45, bz1, .022, .92, IRON);
    if (i < STEPS - 1) {
      const a2 = -0.3 + (i + 1) * (Math.PI * 2.15 / STEPS);
      poleIn(g, [bx1, sy + .90, bz1], [SX + Math.cos(a2) * 1.64, sy + STEP_H + .90, SZ + Math.sin(a2) * 1.64], .028, IRON);
    }
  }
  // Entrepiso superior de la torre alrededor de la escalera (solo visual; acceso bloqueado desde el hall)
  bx(g, -9.45, 5.15, 11.0, 3.8, .18, 1.1, WOOD);
  bx(g, -9.45, 5.15, 15.3, 3.8, .18, 1.0, WOOD);
  bx(g, -11.05, 5.15, 13.2, .75, .18, 3.4, WOOD);
  bx(g, -7.8, 5.15, 13.2, .85, .18, 3.4, WOOD);
  // Baranda superior alrededor del hueco de la escalera
  for (const [ax, az, bx2, bz2] of [
    [-10.65, 11.6, -8.1, 11.6], [-8.1, 11.6, -8.1, 14.8], [-8.1, 14.8, -10.65, 14.8]
  ]) {
    poleIn(g, [ax, 6.2, az], [bx2, 6.2, bz2], .03, IRON);
    for (let u = 0; u <= 6; u++) {
      const px = ax + (bx2 - ax) * u / 6, pz = az + (bz2 - az) * u / 6;
      cylIn(g, px, 5.75, pz, .02, .92, IRON);
    }
  }

  // ---- Pared divisoria entre hall y nave (z = +10.2) con LAS 3 PUERTAS ABIERTAS (llega hasta techo 8.55 para cerrar cielo) ----
  bx(g, -6.35, 0, 10.2, 2.0, 8.55, .34, WALL); // extremo izq (-7.35..-5.35)
  bx(g, -2.62, 0, 10.2, 2.6, 8.55, .34, WALL); // pilar izq-centro (-3.92..-1.32)
  bx(g,  2.62, 0, 10.2, 2.6, 8.55, .34, WALL); // pilar der-centro (+1.32..+3.92)
  bx(g,  6.35, 0, 10.2, 2.0, 8.55, .34, WALL); // extremo der (+5.35..+7.35)
  bx(g, -4.65, 3.15, 10.2, 1.5, 5.40, .34, WALL); // dintel puerta izq
  bx(g,  0.00, 3.45, 10.2, 2.8, 5.10, .34, WALL); // dintel puerta central
  bx(g,  4.65, 3.15, 10.2, 1.5, 5.40, .34, WALL); // dintel puerta der
  for (const px of [-6.35, -2.62, 2.62, 6.35]) {
    const pw = Math.abs(px) > 5 ? 1.9 : 2.5;
    bx(g, px, 0, 10.40, pw, 1.15, .04, DADO);
    bx(g, px, 0, 10.00, pw, 1.15, .04, DADO);
  }
  // Pilastras y pilas de agua bendita en la pared interior del portal
  for (const px of [-1.75, 1.75]) {
    bx(g, px, 0, 9.95, .48, 1.24, .18, DADO);
    bx(g, px, 1.24, 9.96, .38, 5.75, .14, PIL);
    bx(g, px, 6.98, 9.94, .54, .38, .22, CAP);
    cylIn(g, px, 1.28, 9.80, .20, .14, MARB); // pila de agua bendita
  }
  // Puerta central abierta hacia adentro (hojas dobles con reja y vidrio arriba)
  for (const side of [-1, 1]) {
    const dg = new THREE.Group();
    dg.position.set(side * 1.28, 0, 10.05);
    dg.rotation.y = side * -1.38;
    bx(dg, -side * .60, 0, 0, 1.22, 3.38, .08, WOOD);
    bx(dg, -side * .60, 1.15, .05, .72, 1.35, .02, '#9fb6c8');
    bx(dg, -side * .60, 2.65, .05, .72, .55, .02, '#c8d6df');
    g.add(dg);
  }
  const tubeMid = new THREE.Mesh(new THREE.BoxGeometry(2.7, .08, .08), emitMat(0xf4fbff));
  tubeMid.position.set(0, 3.65, 10.40); g.add(tubeMid);

  // Puertas laterales izquierda y derecha abiertas con vidrio ÁMBAR AMARILLO
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xe6a825 });
  for (const px of [-4.65, 4.65]) {
    const side = px < 0 ? -1 : 1;
    const dg = new THREE.Group();
    dg.position.set(px + side * .68, 0, 10.12);
    dg.rotation.y = side * -1.25;
    bx(dg, -side * .66, 0, 0, 1.34, 3.08, .08, WOOD2);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(.82, 2.15, .09), amberMat);
    gl.position.set(-side * .66, 1.75, 0); dg.add(gl);
    g.add(dg);
  }

  // =========================================================
  // 3) NAVE PRINCIPAL (z = -12.0 .. +10.2, paredes en x = ±7.35)
  // =========================================================
  for (const side of [-1, 1]) {
    const wx = side * 7.35;
    bx(g, wx, 0, -.9, .36, 8.3, 22.4, WALL);
    bx(g, side * 7.15, 0, -.9, .05, 1.15, 22.0, DADO);
    // 4 pilastras por muro con capitel
    for (const pz of [9.6, 1.5, -5.2, -11.6]) {
      bx(g, side * 7.10, 0, pz, .18, 1.20, .48, DADO);
      bx(g, side * 7.12, 1.20, pz, .14, 5.85, .38, PIL);
      bx(g, side * 7.08, 7.05, pz, .24, .38, .54, CAP);
    }
    // 2 grandes ventanales arqueados luminosos por lado
    for (const vz of [-1.2, -7.8]) {
      bx(g, side * 7.14, 2.1, vz, .08, 2.75, 1.45, '#593c26');
      const wPane = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 2.48), emitMat(0xffefb8));
      wPane.position.set(side * 7.09, 3.45, vz);
      wPane.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(wPane);
      const arch = new THREE.Mesh(new THREE.CircleGeometry(.61, 14, 0, Math.PI), emitMat(0xffe082));
      arch.position.set(side * 7.09, 4.68, vz);
      arch.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(arch);
      // Cruces finas del vitral
      bx(g, side * 7.07, 2.2, vz, .03, 2.55, .05, '#47301d');
      bx(g, side * 7.07, 3.4, vz, .03, .05, 1.24, '#47301d');
    }
    // Ventiladores de pared, parlantes negros y apliques dobles
    for (const fz of [6.5, -3.5]) {
      cylIn(g, side * 6.85, 3.25, fz, .32, .05, '#2b3036', Math.PI / 2);
      const spk = bx(g, side * 6.95, 4.6, fz - 1.2, .32, .45, .36, '#181a1d');
      spk.rotation.z = side * .25;
      bx(g, side * 7.08, 3.65, fz + .8, .12, .22, .32, '#c8b89a');
    }
  }

  // 3 Arañas doradas de cristal colgadas sobre el pasillo central
  for (const cz of [4.6, -2.0, -8.2]) {
    cylIn(g, 0, 6.75, cz, .025, 2.9, GOLD);
    cylIn(g, 0, 5.45, cz, .68, .08, GOLD);
    cylIn(g, 0, 5.05, cz, .36, .16, '#dbe6f0');
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 6), emitMat(0xfff4c2));
      bulb.position.set(Math.cos(a) * .64, 5.62, cz + Math.sin(a) * .64);
      g.add(bulb);
    }
  }

  // 20 Bancos de madera (10 filas × 2 lados) + mesita redonda de entrada
  for (let row = 0; row < 10; row++) {
    const bz = 6.8 - row * 1.65;
    for (const side of [-1, 1]) {
      const px = side * 3.55;
      bx(g, px, .44, bz, 3.7, .07, .46, WOOD);       // asiento
      bx(g, px, .50, bz + .20, 3.7, .44, .06, WOOD); // respaldo
      bx(g, px, .14, bz + .42, 3.5, .05, .20, WOOD2); // reclinatorio
      for (const lx of [-1.72, 0, 1.72]) bx(g, px + lx, 0, bz + .04, .08, .50, .46, WOOD);
      colL(px - 1.85, bz - .26, px + 1.85, bz + .32);
    }
  }
  // Mesita redonda con mantel blanco de encaje a la derecha al entrar
  cylIn(g, 2.95, .36, 8.35, .08, .72, WOOD);
  cylIn(g, 2.95, .74, 8.35, .44, .08, '#f5f3ee');
  colL(2.55, 7.95, 3.35, 8.75);

  // ---- ALTAR LATERAL IZQUIERDO: Sagrado Corazón de Jesús (x = -7.05, z = +4.2) ----
  {
    const ax = -7.02, az = 4.2;
    bx(g, ax + .42, 0, az, .86, 1.12, 2.45, MARB); // mesa altar
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(1.95, .62), lam({ map: clothCorazonTex }));
    cl.position.set(ax + .87, .76, az); cl.rotation.y = Math.PI / 2; g.add(cl);
    bx(g, ax + .32, 1.12, az, .58, .75, 2.55, MARB); // grada retablo
    bx(g, ax + .15, 1.87, az, .26, 3.25, 2.65, MARB); // cuerpo blanco con arco
    bx(g, ax + .22, 2.25, az, .18, 2.15, 1.05, '#d9d3c5'); // nicho
    for (const cz of [az - .88, az + .88]) {
      cylIn(g, ax + .34, 3.35, cz, .13, 2.75, '#1b1d20'); // columnas mármol negro
      bx(g, ax + .34, 4.72, cz, .34, .24, .34, MARB);
    }
    bx(g, ax + .26, 5.02, az, .42, .45, 2.9, MARB); // frontón superior
    // Sagrado Corazón de Jesús
    bx(g, ax + .34, 2.02, az, .36, 1.15, .44, '#f2ead4'); // túnica
    bx(g, ax + .36, 2.42, az, .38, .72, .46, '#c93a48'); // manto rojo
    bx(g, ax + .40, 2.75, az, .10, .14, .14, '#e2b22c'); // corazón dorado
    const jH = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), lam({ color: '#e6be9c' })); jH.position.set(ax + .34, 3.32, az); g.add(jH);
    // 2 Santos laterales + 6 candelabros dorados con velitas encendidas
    for (const sz of [az - 1.15, az + 1.15]) {
      bx(g, ax + .36, 1.87, sz, .28, 1.05, .32, '#2d2520');
      const sH = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), lam({ color: '#e6be9c' })); sH.position.set(ax + .36, 3.04, sz); g.add(sH);
    }
    for (const cz of [-.92, -.58, -.28, .28, .58, .92]) {
      cylIn(g, ax + .48, 1.98, az + cz, .035, .28, GOLD);
      cylIn(g, ax + .48, 2.24, az + cz, .022, .26, '#fff8e8');
      const fl = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 6), emitMat(0xffcc44));
      fl.position.set(ax + .48, 2.40, az + cz); g.add(fl);
    }
    colL(-7.3, az - 1.35, -6.10, az + 1.35);
  }

  // ---- ALTAR LATERAL DERECHO: Virgen María (x = +7.02, z = +4.2) ----
  {
    const ax = 7.02, az = 4.2;
    bx(g, ax - .42, 0, az, .86, 1.12, 2.45, MARB);
    bx(g, ax - .86, .52, az, .05, .60, 2.25, '#f6f4ef'); // mantel blanco
    bx(g, ax - .32, 1.12, az, .58, .75, 2.55, MARB);
    bx(g, ax - .15, 1.87, az, .26, 3.25, 2.65, MARB);
    bx(g, ax - .22, 2.25, az, .18, 2.15, 1.05, '#dfd8c8'); // nicho
    for (const cz of [az - .88, az + .88]) {
      cylIn(g, ax - .34, 3.35, cz, .13, 2.75, '#a8563a'); // columnas terracota
      bx(g, ax - .34, 4.72, cz, .34, .24, .34, MARB);
    }
    bx(g, ax - .26, 5.02, az, .42, .45, 2.9, MARB);
    // Estatua Virgen María (túnica crema, manto celeste amplio y velo blanco)
    bx(g, ax - .34, 2.02, az, .34, 1.18, .44, '#f6eed8');
    bx(g, ax - .36, 2.25, az, .38, .92, .62, '#5394cf');
    const vH = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), lam({ color: '#f0ccb0' })); vH.position.set(ax - .34, 3.32, az); g.add(vH);
    bx(g, ax - .32, 3.16, az, .28, .34, .36, '#f6f4f0'); // velo blanco
    // Florero con flores + velita + 2 cuadritos enmarcados
    cylIn(g, ax - .55, 1.25, az, .08, .26, '#88949e');
    const flw = new THREE.Mesh(new THREE.IcosahedronGeometry(.18, 0), lam({ color: '#4c8036', flatShading: true }));
    flw.position.set(ax - .55, 1.48, az); g.add(flw);
    for (const qz of [az - 2.1, az + 2.1]) bx(g, ax + .04, 2.45, qz, .06, .68, .54, '#8d7248');
    colL(6.10, az - 1.35, 7.3, az + 1.35);
  }

  // =========================================================
  // 4) ARCO TRIUNFAL, NICHOS TRASEROS Y PRESBITERIO / ALTAR MAYOR (z = -12.0..-19.5)
  // =========================================================
  // Pared del arco triunfal (abertura central x = -4.3 .. +4.3, alt = 6.2 m)
  bx(g, -5.85, 0, -12.0, 3.1, 8.3, .45, WALL);
  bx(g,  5.85, 0, -12.0, 3.1, 8.3, .45, WALL);
  bx(g, 0, 6.2, -12.0, 8.8, 2.2, .45, WALL);
  for (const px of [-4.45, 4.45]) {
    bx(g, px, 0, -11.75, .44, 6.3, .18, PIL);
    bx(g, px, 6.2, -11.72, .56, .36, .24, CAP);
  }

  // Nicho trasero izq (Virgen de Luján) + Ambón blanco frente izq
  bx(g, -5.8, 0, -11.45, 1.75, 1.05, .75, MARB);
  bx(g, -5.8, 1.75, -11.72, .85, 1.35, .28, '#5b412c');
  bx(g, -5.8, 1.85, -11.58, .32, .88, .30, '#4f8ac8'); // manto Luján
  const lujH = new THREE.Mesh(new THREE.SphereGeometry(.10, 8, 6), lam({ color: '#f0ccb0' })); lujH.position.set(-5.8, 2.85, -11.58); g.add(lujH);
  bx(g, -3.55, 0, -11.15, .95, 1.25, .65, MARB); // ambón
  colL(-6.75, -11.85, -4.85, -11.0); colL(-4.08, -11.52, -3.02, -10.75);

  // Nicho trasero der (Jesús Misericordioso + Sagrario dorado + San José)
  bx(g, 5.8, 0, -11.45, 1.85, 1.0, .75, MARB);
  bx(g, 5.8, .38, -11.06, 1.65, .62, .04, '#5a738a'); // mantel azul-gris
  bx(g, 5.8, 1.02, -11.50, .42, .56, .34, GOLD); // sagrario
  const mis = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.15), emitMat(0xffffff));
  mis.material.map = miseriTex; mis.material.needsUpdate = true;
  mis.position.set(5.8, 2.85, -11.72); g.add(mis);
  colL(4.85, -11.85, 6.75, -11.0);

  // Presbiterio elevado: 2 escalones caminables (y = 0.18 y y = 0.36) + suelo de granito claro
  bx(g, 0, 0, -15.65, 9.2, .18, 7.9, '#c8c4bc'); floorL(-4.6, -19.6, 4.6, -11.6, .18);
  bx(g, 0, .18, -16.00, 9.0, .18, 7.1, '#dedad2'); floorL(-4.5, -19.6, 4.5, -12.35, .36);
  // Paredes del presbiterio + óculos luminosos + puertas de sacristía
  bx(g, 0, 0, -19.55, 9.8, 7.65, .42, WALL);
  bx(g, -4.65, 0, -15.8, .38, 7.65, 7.8, WALL);
  bx(g,  4.65, 0, -15.8, .38, 7.65, 7.8, WALL);
  for (const sx of [-4.43, 4.43]) {
    bx(g, sx, .36, -14.8, .08, 2.45, 1.15, WOOD); // puerta sacristía
    const oculo = new THREE.Mesh(new THREE.CircleGeometry(.52, 14), emitMat(0xfff5d4));
    oculo.position.set(sx, 4.85, -15.2);
    oculo.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(oculo);
  }

  // Altar Mayor central + mantel blanco + 6 candelabros + alfombras rojas
  bx(g, 0, .36, -15.2, 3.6, .03, 1.85, '#b61e2a'); // alfombra roja
  bx(g, 0, .36, -15.2, 2.55, 1.02, .96, MARB);
  bx(g, 0, .92, -14.70, 2.75, .50, .06, '#f6f4ef'); // mantel
  bx(g, 0, .62, -14.69, .92, .42, .05, '#a88338'); // relieve dorado frontal
  for (const lx of [-1.05, -.75, -.45, .45, .75, 1.05]) {
    cylIn(g, lx, 1.54, -15.25, .035, .32, GOLD);
    cylIn(g, lx, 1.82, -15.25, .022, .26, '#fff8ea');
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.034, 6, 6), emitMat(0xffcc44));
    fl.position.set(lx, 1.98, -15.25); g.add(fl);
  }
  colL(-1.35, -15.72, 1.35, -14.68);

  // Sede presidencial atrás del altar (blanca con terciopelo bordó) + Cruz grande detrás
  bx(g, 0, .36, -18.0, 1.05, .62, .75, '#f2efe6');
  bx(g, 0, .98, -18.25, .92, 1.15, .14, '#f2efe6');
  bx(g, 0, 1.02, -18.17, .66, .95, .06, '#841925');
  colL(-.55, -18.4, .55, -17.6);
  // Crucifijo principal en la pared del fondo (y = 3.8..5.2)
  bx(g, 0, 3.15, -19.28, .18, 2.15, .10, '#5a341a');
  bx(g, 0, 4.55, -19.28, 1.35, .16, .10, '#5a341a');
  bx(g, 0, 3.72, -19.21, .20, .86, .10, '#e5d4b8');
  bx(g, 0, 4.45, -19.21, .95, .12, .08, '#e5d4b8');

  // Pasacalle blanco arriba: "CON MARIA CONSTRUYAMOS UNA PATRIA PARA TODOS"
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.12), lam({ map: bannerTex, side: THREE.DoubleSide }));
  ban.position.set(0, 6.25, -18.7); g.add(ban);

  // Bandera Argentina (izq) y Bandera Papal (der) + macetas con plantas
  for (const [fx, c1, c2, c3] of [[-3.85, '#6eb9e8', '#ffffff', '#6eb9e8'], [3.85, '#f2c21b', '#ffffff', '#ffffff']]) {
    cylIn(g, fx, 1.85, -13.1, .03, 3.0, '#d8c49a');
    bx(g, fx + (fx < 0 ? .24 : -.24), 2.1, -13.1, .52, 1.05, .04, c1);
    bx(g, fx + (fx < 0 ? .24 : -.24), 2.1, -13.06, .18, 1.05, .05, c2);
    void c3;
  }
  for (const px of [-3.35, 3.35]) {
    bx(g, px, .36, -13.25, .62, .52, .62, '#9c968b');
    const pt = new THREE.Mesh(new THREE.IcosahedronGeometry(.38, 0), lam({ color: '#3b6f2b', flatShading: true }));
    pt.position.set(px, 1.15, -13.25); g.add(pt);
    colL(px - .35, -13.6, px + .35, -12.9);
  }

  // Colisiones perimetrales completas (engrosadas hacia afuera para frenar cámara y jugador)
  colL(-8.6, 16.05, 8.6, 17.6);    // frente calle
  colL(7.18, -12.4, 8.6, 17.2);    // pared derecha nave+hall
  colL(-8.6, -12.4, -7.18, 11.1);  // pared izq nave+inicio hall
  colL(-8.6, 15.1, -7.18, 17.2);   // muro izq cierre frente
  colL(-7.55, 10.9, -7.05, 15.3);  // pared invisible: bloquea acceso a la escalera caracol
  colL(-11.8, 10.3, -7.2, 10.75);  // cubo escalera sur/nave
  colL(-11.8, 15.7, -7.2, 16.2);   // cubo escalera norte/calle
  colL(-11.9, 10.3, -11.35, 16.2); // fondo cubo escalera
  colL(SX - .18, SZ - .18, SX + .18, SZ + .18); // poste central escalera caracol
  // Tabique 3 puertas (deja abiertas las 3 aberturas caminables)
  colL(-7.35, 10.02, -5.35, 10.38);
  colL(-3.92, 10.02, -1.32, 10.38);
  colL(1.32, 10.02, 3.92, 10.38);
  colL(5.35, 10.02, 7.35, 10.38);
  // Arco triunfal y presbiterio
  colL(-8.6, -12.4, -4.35, -11.78);
  colL(4.35, -12.4, 8.6, -11.78);
  colL(-5.8, -20.8, -4.45, -11.8);
  colL(4.45, -20.8, 5.8, -11.8);
  colL(-5.8, -20.8, 5.8, -19.3);

  const inDoor = x => Math.abs(x) < 1.12 || Math.abs(Math.abs(x) - 4.65) < .62;
  const clampCam = (camPos, playerPos) => {
    let lx = Math.max(-6.82, Math.min(6.82, camPos.x - IX));
    let lz = Math.max(-19.0, Math.min(15.65, camPos.z - IZ));
    const px = playerPos.x - IX, pz = playerPos.z - IZ;
    if ((pz - 10.2) * (lz - 10.2) < 0 && !inDoor(px) && !inDoor(lx)) {
      lz = pz > 10.2 ? 10.65 : 9.75;
    }
    if (lz < -11.55) {
      if (pz >= -12.0 && Math.abs(px) >= 4.05 && Math.abs(lx) >= 4.05) lz = -11.55;
      else lx = Math.max(-4.12, Math.min(4.12, lx));
    }
    const maxY = lz < -11.6 ? 7.00 : (lz > 10.2 ? 7.10 : 7.80);
    camPos.x = IX + lx;
    camPos.z = IZ + lz;
    if (camPos.y < .35) camPos.y = .35;
    if (camPos.y > maxY) camPos.y = maxY;
  };

  return { IX, IZ, DOOR_OUT, EXIT_OUT, DOOR_IN, SPAWN_IN, group: g, setActive, clampCam };
}
