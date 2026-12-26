// Zona Sur y Clubes: Club Rivadavia, Pilates Gym, Diablito Bar, Av. Centenario S, Escuela Dr. Brunet y Dr. Brunet/Independencia
export function buildSurClubesDiablito(ctx) {
  const {
    G, R, S, THREE, addBush, addCarCol, addCol, addColOBB, addFloor, addTree, anims, balls, box, boxIn, bx, canvas, civic, colLocal, crowns, cylIn, extrudePoly, fillPoly, flat, frustumMesh, gableIn, group, inner, lam, makeCar, mapLabels, mapRects, mapRoads, mesh, offsetPoly, palmTrunks, pick, plazaRects, poleIn, poles, rnd, roadLayer, ruralReliefY, scene, signIn, swimPools, textTex, treeSpots, trims, trunks, walls, zs
  } = ctx;

{
  const [x0, z0, x1, z1] = inner(6, 7);   // x: 105.5..187.0, z: 58.0..139.5
  plazaRects.push([x0, z0, x1, z1]);
  flat.rect(x0, z0, x1, z1, .048, '#5a833b');
  // Cancha de fútbol 11 ocupando la mayor parte de la manzana (arcos hacia Entre Ríos y Mendoza)
  const fx0 = x0 + 4.5, fx1 = x1 - 4.5, fz0 = z0 + 25, fz1 = z1 - 5.5;
  const fcx = (fx0 + fx1) / 2, fcz = (fz0 + fz1) / 2;
  flat.rect(fx0, fz0, fx1, fz1, .056, '#488832');
  const FL = (ax, az, bx2, bz) => flat.rect(Math.min(ax, bx2) - .07, Math.min(az, bz) - .07, Math.max(ax, bx2) + .07, Math.max(az, bz) + .07, .064, '#f2f2f2');
  FL(fx0 + 1, fz0 + 1, fx1 - 1, fz0 + 1); FL(fx0 + 1, fz1 - 1, fx1 - 1, fz1 - 1);
  FL(fx0 + 1, fz0 + 1, fx0 + 1, fz1 - 1); FL(fx1 - 1, fz0 + 1, fx1 - 1, fz1 - 1);
  FL(fcx, fz0 + 1, fcx, fz1 - 1);
  const cr = []; for (let k = 0; k <= 32; k++){ const t = k / 32 * Math.PI * 2; cr.push([fcx + Math.cos(t) * 6.5, fcz + Math.sin(t) * 6.5]); }
  flat.ribbon(cr, .14, .064, '#f2f2f2');
  for (const s of [-1, 1]){
    const gx = s < 0 ? fx0 + 1 : fx1 - 1, dir = -s;
    FL(gx, fcz - 11, gx + dir * 11, fcz - 11); FL(gx, fcz + 11, gx + dir * 11, fcz + 11); FL(gx + dir * 11, fcz - 11, gx + dir * 11, fcz + 11);
    FL(gx, fcz - 5, gx + dir * 4, fcz - 5); FL(gx, fcz + 5, gx + dir * 4, fcz + 5); FL(gx + dir * 4, fcz - 5, gx + dir * 4, fcz + 5);
    const gg = group(gx - dir * .5, fcz);
    poleIn(gg, [0, 0, -3.6], [0, 2.45, -3.6], .07, '#ffffff'); poleIn(gg, [0, 0, 3.6], [0, 2.45, 3.6], .07, '#ffffff'); poleIn(gg, [0, 2.45, -3.6], [0, 2.45, 3.6], .07, '#ffffff');
    // el fútbol con autos los saca mientras se juega (tiene sus arcos grandes en el mismo lugar)
    const rg = scene.userData.rivaGoals || (scene.userData.rivaGoals = { groups: [], cols: [] });
    rg.groups.push(gg);
    rg.cols.push(addCol(gx - dir * .5 - .15, fcz - 3.7, gx - dir * .5 + .15, fcz - 3.5), addCol(gx - dir * .5 - .15, fcz + 3.5, gx - dir * .5 + .15, fcz + 3.7));
  }
  // Torres reticuladas de iluminación (como se ven en las fotos desde Mendoza y Entre Ríos) y bancos de suplentes del lado de Catamarca
  const floodMat = lam({ color: 0xfffaf0, emissive: 0xfff5dc, emissiveIntensity: .25 });
  (ctx.stadiumFloodMats || (ctx.stadiumFloodMats = [])).push(floodMat);
  const floodLights = ctx.stadiumFloodLights || (ctx.stadiumFloodLights = []);
  const addFloodLight = (x, y, z) => {
    const pl = new THREE.PointLight(0xfff6e0, 0, 74, 1.5);
    pl.position.set(x, y, z); scene.add(pl); floodLights.push(pl);
  };
  for (const [tx, tz] of [[112.5, 81.3], [176.5, 81.05], [fx0 + 10, 137.4], [fx1 - 10, 137.4]]){   // afuera del alambrado (corridos para liberar pasillo y entrada a la cancha)
    const dirZ = tz < fcz ? 1 : -1;
    const tg = group(tx, tz), Lg = [0, 1, 2].map(k => k * Math.PI * 2 / 3).map(a => [Math.cos(a) * .42, Math.sin(a) * .42]);
    for (let s = 0; s < 15; s += 1.5){ const s1 = s + 1.5, k0 = 1 - s / 30, k1 = 1 - s1 / 30;
      Lg.forEach(([a, b], k) => { const [c2, d2] = Lg[(k + 1) % 3]; poleIn(tg, [a * k0, s, b * k0], [a * k1, s1, b * k1], .045, '#a7adb3'); poleIn(tg, [a * k0, s, b * k0], [c2 * k1, s1, d2 * k1], .02, '#a7adb3'); }); }
    bx(tg, 0, 15, 0, 2.4, .12, .9, '#8f969c');
    for (const u of [-.8, 0, .8]){
      bx(tg, u, 15.15, 0, .6, .55, .3, '#3d4348');
      const fm = new THREE.Mesh(new THREE.BoxGeometry(.5, .45, .04), floodMat);
      fm.position.set(u, 15.42, dirZ * .16); tg.add(fm);
    }
    addFloodLight(tx, 14.6, tz + dirZ * 3.5);
    addCol(tx - .35, tz - .35, tx + .35, tz + .35);
  }
  // Bancos de suplentes abiertos hacia la cancha (-z) con techo inclinado amarillo, fondo azul, laterales y asiento interior
  for (const sx of [fcx - 10, fcx + 10]){
    const bg = group(sx, 134.85);
    bx(bg, 0, 0, 0, 5.0, .12, 1.55, '#c6c2b8');                  // platea de hormigón
    bx(bg, 0, .12, .68, 4.9, 1.98, .12, '#16448a');              // pared trasera azul
    bx(bg, 0, .12, .61, 4.9, .45, .04, '#f2c21b');               // zócalo amarillo interior
    for (const s of [-1, 1]){
      bx(bg, s * 2.40, .12, 0, .12, 1.98, 1.44, '#16448a');      // laterales azules
      bx(bg, s * 2.40, .12, -.68, .08, 2.08, .08, '#e8e8e4');    // parantes frontales
    }
    bx(bg, 0, .12, -.68, .07, 2.08, .07, '#e8e8e4');             // parante central
    // asiento y respaldo interior del banco
    bx(bg, 0, .48, .22, 4.5, .07, .46, '#2b5cb0');
    bx(bg, 0, .82, .52, 4.5, .36, .06, '#2b5cb0');
    for (const lx of [-1.8, 0, 1.8]) bx(bg, lx, .12, .22, .08, .36, .38, '#5a6066');
    // techo amarillo levemente inclinado hacia atrás
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.15, .14, 1.78), lam({ color: '#f2c21b' }));
    roof.position.set(0, 2.22, -.02); roof.rotation.x = .08; roof.castShadow = true; bg.add(roof);
    addCol(sx - 2.5, 134.1, sx + 2.5, 135.6);
  }

  // ======== Edificios y tapiales (Street View de las esquinas Entre Ríos y La Rioja, La Rioja de punta a punta, Mendoza y huellas) ========
  // Entre Ríos = x 105.5 (frente mira a -x) · La Rioja = z 58 (mira a -z) · Mendoza = x 187 (mira a +x) · Catamarca = z 139.5 (mira a +z)
  const g = group(0, 0);
  const AZ = '#3f63b8', AMA = '#e6b92e', BCO = '#efeee8', CREMA = '#e3c47c', GRIS = '#a7acba';
  const hs = k => { const s = Math.sin(k * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  // dibujo de una fachada en metros (y para arriba); la textura es del tamaño justo de la pared
  const tela = (w, h, draw, px = 48) => {
    const cv = document.createElement('canvas'); cv.width = Math.min(2048, Math.ceil(w * px)); cv.height = Math.min(1024, Math.ceil(h * px));
    const c = cv.getContext('2d'); c.scale(cv.width / w, cv.height / h); c.translate(0, h); c.scale(1, -1); draw(c, w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const R2 = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const letra = (c, s, x, y, size, fill, stroke, font = 'bold') => { c.save(); c.translate(x, y); c.scale(1, -1); c.font = `${font} ${size}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (stroke){ c.lineWidth = size * .14; c.strokeStyle = stroke; c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore(); };
  const ladrillos = (c, x0, y0, x1, y1, cols = ['#b5826a', '#a8735c', '#bf8f75', '#9e6c55'], junta = '#cdb9a6', k = 1) => {
    R2(c, x0, y0, x1 - x0, y1 - y0, junta);
    for (let y = y0, r = 0; y < y1; y += .075, r++) for (let x = x0 - (r % 2) * .13; x < x1; x += .26){ c.fillStyle = cols[Math.floor(hs(r * 31 + x * 7 + k) * cols.length)]; c.fillRect(Math.max(x0, x), y + .012, Math.min(.245, x1 - Math.max(x0, x)), Math.min(.063, y1 - y - .012)); }
  };
  const manchas = (c, x0, x1, y0, y1, col, k = 0) => {   // pintadas amarillas gastadas sobre el blanco
    c.fillStyle = col; for (let x = x0, i = 0; x < x1; x += .35 + hs(i + k) * .9, i++){ if (hs(i * 3 + k) < .3) continue; c.globalAlpha = .35 + hs(i * 7 + k) * .5; c.fillRect(x, y0 + hs(i * 5 + k) * .25, .3 + hs(i * 11 + k) * 1.1, (y1 - y0) * (.4 + hs(i * 13 + k) * .6)); }
    c.globalAlpha = 1;
  };
  const reja = (c, x, y, w, h, fondo = '#2b343c', barra = '#e8e8e4', paso = .12) => { R2(c, x, y, w, h, fondo); c.fillStyle = barra; for (let u = x; u <= x + w + .001; u += paso) c.fillRect(u - .015, y, .03, h); for (const v of [y, y + h / 2, y + h - .03]) c.fillRect(x, v, w, .03); };
  const escudo = (c, x, y, s) => {   // escudo del club: azul con rayas blancas y "C.A.B.R."
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-.5, .55); c.lineTo(.5, .55); c.lineTo(.5, .05); c.quadraticCurveTo(.45, -.4, 0, -.6); c.quadraticCurveTo(-.45, -.4, -.5, .05); c.closePath();
    c.fillStyle = '#2f55b5'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ffffff'; for (const u of [-.27, 0, .27]) c.fillRect(u - .06, -.7, .12, 1.05); c.restore();
    c.lineWidth = .06; c.strokeStyle = '#f2f2f2'; c.stroke(); R2(c, -.5, .3, 1, .25, '#f2f2f2'); letra(c, 'C.A.B.R', 0, .42, .2, '#2f55b5'); c.restore();
  };
  // pared plana con dibujo: centro (cx, cz), base y0, ancho w, alto h, mirando hacia ry (0: +z)
  const cara = (cx, y0, cz, w, h, ry, draw, alpha = false) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial(alpha ? { map: tela(w, h, draw), transparent: true, alphaTest: .4 } : { map: tela(w, h, draw) }));
    m.position.set(cx, y0 + h / 2, cz); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m;
  };
  const N = Math.PI, O = -Math.PI / 2, E = Math.PI / 2;   // hacia La Rioja (-z), Entre Ríos (-x), Mendoza (+x); Catamarca es 0

  // ---- 1) Esquina Entre Ríos × La Rioja: Gimnasio retirado (x = 108.8, z = 61.8) + Conserjería crema-amarilla con atrio abierto + anexo vidriado adelantado ----
  flat.rect(102.4, 55.2, 119.8, 61.9, .213, '#d7cbb4');
  flat.rect(102.4, 61.9, 108.8, 77.8, .213, '#d7cbb4');
  flat.rect(102.4, 77.8, 105.6, 85.5, .213, '#d7cbb4');
  { const X0 = 108.8, X1 = 119.6, Z0 = 61.8, ZR = 72.65, Z1 = 75.5, H = 7.4;
    const CONS_CREMA = '#ebdaac';
    // Cuerpo principal del gimnasio RETIRADO a x = 108.8 y z = 61.8
    bx(g, (X0 + X1) / 2, 0, (Z0 + ZR) / 2, X1 - X0, H, ZR - Z0, CONS_CREMA);
    bx(g, (X0 + .9 + X1) / 2, 0, (ZR + Z1) / 2, X1 - X0 - .9, H, Z1 - ZR, '#e6e3da');
    bx(g, (X0 + X1) / 2, H, (Z0 + Z1) / 2, X1 - X0 + .1, .12, Z1 - Z0 + .1, '#8d939f');
    // Frente sobre Entre Ríos (-x = 108.8): franja superior gris-celeste, 3 paños crema-amarillo con lonas azules y 4 pilastras gris-celeste
    bx(g, X0 - .05, 6.05, (Z0 + ZR) / 2, .1, 1.35, ZR - Z0, '#8d98a8');
    for (const [a, b] of [[62.35, 65.05], [65.75, 68.45], [69.15, 71.95]]){
      bx(g, X0 - .03, .45, (a + b) / 2, .06, 5.60, b - a, '#e7ca84');
      const lona = new THREE.Mesh(new THREE.BoxGeometry(.08, 2.75, b - a - .1, 1, 1, 6), lam({ color: '#1f3f90' }));
      const p = lona.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) < 0) p.setX(i, p.getX(i) - Math.abs(Math.sin(p.getZ(i) * 4.1)) * .05);
      lona.position.set(X0 - .1, .45 + 1.375, (a + b) / 2); lona.castShadow = true; g.add(lona);
      bx(g, X0 - .12, 3.2, (a + b) / 2, .14, .05, b - a, '#192d6b');
    }
    for (const z of [62.05, 65.40, 68.80, 72.3]){
      bx(g, X0 - .24, 0, z, .48, 7.25, .66, '#8fa0ba');
      bx(g, X0 - .45, 7.28, z, .35, .20, .42, '#3a3f45'); bx(g, X0 - .62, 7.16, z, .08, .28, .38, '#e9f0f5');
    }
    bx(g, X0 - .32, 0, (Z0 + ZR) / 2, .48, .42, ZR - Z0 + .3, '#4c6fa8');
    cara(X0 + .86, 4.1, (ZR + Z1) / 2, 2.7, 2.35, O, c => reja(c, 0, 0, 2.7, 2.35, '#22409a', '#4e75c9', .12));
    for (const z of [ZR + .05, Z1 - .2]) bx(g, X0 + .55, 3.5, z, .5, 3.9, .3, '#8fa0ba');

    // Cara norte del gimnasio (z = 61.8, tono amarillo crema como la pared del gimnasio + puerta CONSERJERIA)
    cara((X0 + X1) / 2, 0, Z0 - .02, X1 - X0, H, N, c => {
      const W = X1 - X0, U = x => X1 - x;
      R2(c, 0, 0, W, H, CONS_CREMA);
      R2(c, 0, 5.85, W, H - 5.85, '#a8b7c9');
      R2(c, U(109.35), 0, .55, 1.85, '#5b7eb0');
      R2(c, U(112.1), .18, 2.65, 2.75, '#1f2326');
      R2(c, U(112.0), .24, 1.18, 2.30, '#2c353d'); R2(c, U(110.72), .24, 1.18, 2.30, '#2c353d');
      R2(c, U(112.0), 1.12, 2.46, .05, '#9ea6ae');
      R2(c, U(112.0), 2.58, 2.46, .28, '#14171a');
      letra(c, 'CONSERJERIA', U(110.78), 2.72, .20, '#f4f4f0');
      escudo(c, U(111.42), 1.86, .52); escudo(c, U(110.14), 1.86, .52);
      reja(c, U(118.4), 3.75, 3.2, 1.15, '#34404a', '#dfe3e6', .18);
    });

    // ANEXO BAJO VIDRIADO DE LA CONSERJERÍA ADELANTADO sobre La Rioja (x = 112.6..119.6, z = 58.35..61.8, mismo tono crema-amarillo!)
    const AX0 = 112.6, AX1 = 119.6, AH = 3.15, AZ0 = 58.35;
    bx(g, (AX0 + AX1) / 2, 0, (AZ0 + Z0) / 2, AX1 - AX0, AH, Z0 - AZ0, CONS_CREMA);
    bx(g, (AX0 + AX1) / 2, AH, (AZ0 + Z0) / 2, AX1 - AX0 + .16, .22, Z0 - AZ0 + .16, '#ebeae4');
    bx(g, (AX0 + AX1) / 2, AH - .08, AZ0 - .04, AX1 - AX0 + .10, .10, .06, '#e5a82a');
    cara((AX0 + AX1) / 2, 0, AZ0 - .02, AX1 - AX0, AH, N, c => {
      const W = AX1 - AX0;
      R2(c, 0, 0, W, AH, CONS_CREMA);
      R2(c, 0, 0, W, .68, '#4d74ad');
      manchas(c, 0, W, .75, 1.65, '#e2b548', 11);
      for (const [vx, vw] of [[.28, 2.08], [2.70, 2.08], [5.12, 1.60]]){
        R2(c, vx, .72, vw, 1.98, '#3d68a8');
        const cols = vw > 2.0 ? 3 : 2, cw = (vw - .12) / cols, ch = (1.98 - .12) / 2;
        for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++){
          R2(c, vx + .06 + i * cw + .03, .78 + j * ch + .03, cw - .06, ch - .06, '#2b3944');
        }
      }
    });
    cara(AX0 - .02, 0, (AZ0 + Z0) / 2, Z0 - AZ0, AH, O, c => {
      const W = Z0 - AZ0;
      R2(c, 0, 0, W, AH, CONS_CREMA);
      R2(c, 0, 0, W, .68, '#4d74ad');
      R2(c, .15, .18, 1.20, 2.52, '#3d68a8');
      R2(c, .23, .24, 1.04, .50, '#4d74ad');
      R2(c, .23, .82, 1.04, 1.78, '#2b3944');
      R2(c, 1.48, .72, 1.75, 1.98, '#3d68a8');
      R2(c, 1.56, .80, 1.59, 1.82, '#2b3944');
    });
    bx(g, AX0 - .04, AH - .08, (AZ0 + Z0) / 2, .06, .10, Z0 - AZ0 + .10, '#e5a82a');
    bx(g, AX0 - .35, 0, Z0 - .45, .65, .68, .85, '#4d74ad');
    bx(g, AX0 - .35, .68, Z0 - .45, .36, .34, .36, '#d9c298');
    crowns.add(AX0 - .35, 1.15, Z0 - .45, .24, .22, .24, 0, '#4f7d36');

    // PÓRTICO DE ENTRADA DE LADRILLO VISTO CON TECHO DE HORMIGÓN (x = 119.6..122.6)
    {
      const PX0 = 119.6, PX1 = 122.6, PZ0 = 58.35, PZ1 = 61.8;
      bx(g, PX0 + .28, 0, PZ0 + .28, .56, 2.92, .56, '#b07b62');
      bx(g, PX1 - .28, 0, PZ0 + .28, .56, 2.92, .56, '#b07b62');
      bx(g, (PX0 + PX1) / 2, 2.92, (PZ0 + PZ1) / 2, PX1 - PX0 + .2, .26, PZ1 - PZ0 + .2, '#b8b6ae');
      flat.rect(PX0, 55.2, PX1, PZ1, .213, '#cbc5b8');
      bx(g, (PX0 + PX1) / 2, 0, PZ1 - .1, PX1 - PX0, 2.92, .2, '#e2dfd6');
      bx(g, PX0 + .85, .21, PZ1 - .22, .88, 2.15, .06, '#e8e6de');
      bx(g, PX1 - .85, .21, PZ1 - .22, .88, 2.15, .06, '#1f2226');
      bx(g, PX0 + .28, 1.65, PZ0 - .02, .28, .36, .03, '#f2f2ee');
      bx(g, PX0 + .28, 1.65, PZ0 - .04, .18, .18, .02, '#c82824');
      addCol(PX0, PZ0, PX1, PZ1);
    }
    // Cara sur del gimnasio hacia la cancha (z = 75.5, cabr1 y cabr3): planta baja azul marino con 2 aires acondicionados, balcón volado amarillo con baranda azul, planta alta amarilla con lona azul + ventana + franja superior azul oscuro
    { const GW = X1 - X0, GZ = Z1;
      cara((X0 + X1) / 2, 0, GZ + .02, GW, H, 0, c => {
        R2(c, 0, 0, GW, 3.05, '#153766');
        R2(c, 0, 3.05, GW, 3.10, '#e5b822');
        R2(c, 0, 6.15, GW, H - 6.15, '#1d3c78');
        // lona azul central y ventanal horizontal derecho en planta alta
        R2(c, 2.5, 3.75, 4.4, 2.15, '#1e3e8f');
        R2(c, 7.6, 4.35, 2.6, 1.45, '#d5dae0'); R2(c, 7.68, 4.43, 1.20, 1.29, '#2a3742'); R2(c, 8.92, 4.43, 1.20, 1.29, '#2a3742');
      });
      // dos unidades exteriores de aire acondicionado blancas bajo la viga amarilla (cabr1)
      for (const [ax, red] of [[112.2, true], [116.2, false]]){
        bx(g, ax, 2.15, GZ + .22, .86, .58, .38, '#e8e8e4');
        bx(g, ax - .12, 2.22, GZ + .42, .44, .44, .03, '#2b3036');
        if (red) bx(g, ax + .26, 2.52, GZ + .42, .18, .14, .03, '#b82532');
      }
      // losa/balcón amarillo volado + baranda metálica azul oscuro (cabr1), alineado a y = 3.13 para caminar desde el descanso
      bx(g, (X0 + X1) / 2, 2.73, GZ + .62, GW + .2, .40, 1.24, '#d8ae1e');
      addFloor(X0, GZ, X1, GZ + 1.24, 3.13);
      poleIn(g, [X0, 4.10, GZ + 1.18], [X1, 4.10, GZ + 1.18], .03, '#1a3868');
      cara((X0 + X1) / 2, 3.13, GZ + 1.18, GW, .97, 0, (c, w, h) => { for (let u = 0; u < w; u += .14) R2(c, u, 0, .03, h, '#1a3868'); }, true);
    }
    // Cierre del hueco entre gimnasio (x = 119.6) y galpón (x = 122.6) + descanso superior caminable que une escalera, balcón amarillo y galería de ladrillos
    bx(g, 121.1, 0, 75.3, 3.1, 6.6, .45, '#9e6c56');
    bx(g, 121.05, 2.95, 78.15, 1.15, .18, 5.30, '#c8c4ba');
    addFloor(119.5, 75.5, 122.0, 80.80, 3.13);
    // Escalera azul con laterales amarillos (cabr1 y cabr2): pegada al voladizo amarillo (z = 76.78..78.55), sube de OESTE (x = 116.6, y = 0) hasta el borde del descanso (x = 120.48, y = 3.13) sin clipear arriba
    { const SX0 = 116.6, SX1 = 120.48, SZ0 = 76.78, SZ1 = 78.55, SW = SZ1 - SZ0, NS = 12, dxS = (SX1 - SX0) / NS;
      for (let i = 0; i < NS; i++){
        const hStep = (i + 1) * (3.13 / NS), xStep = SX0 + (i + .5) * dxS;
        bx(g, xStep, 0, (SZ0 + SZ1) / 2, dxS + .04, hStep, SW, '#4f8ec4');
        addFloor(xStep - dxS / 2 - .04, SZ0, xStep + dxS / 2 + .04, SZ1, hStep);
      }
      // laterales amarillos escalonados al ras del descanso (sin sobresalir por arriba) + baranda azul al frente
      for (const sz of [SZ0 - .08, SZ1 + .08]){
        for (let i = 0; i < 6; i++){
          const hh = Math.min(3.12, (i + 1) * .52), xx = SX0 + (i + .5) * ((SX1 - SX0) / 6);
          bx(g, xx, 0, sz, (SX1 - SX0) / 6 + .04, hh, .16, '#e0b81c');
        }
      }
      poleIn(g, [SX0, 1.10, SZ1 + .08], [SX1, 4.10, SZ1 + .08], .035, '#1a3868');
    }
    // Columna alta de hormigón con escalerita y reflectores detrás de la escalera (cabr1 y cabr3)
    { const px = 120.9, pz = 75.3;
      cylIn(g, px, 7.2, pz, .22, 14.4, '#a8a59c');
      bx(g, px, 13.8, pz + .25, 1.6, 1.1, .3, '#2d3238');
      const fm = new THREE.Mesh(new THREE.BoxGeometry(1.4, .9, .08), floodMat); fm.position.set(px, 14.35, pz + .42); g.add(fm);
    }
    addCol(X0, Z0, X1, Z1);
    addCol(AX0, AZ0, AX1, Z0);
    mapRects.push([X0, Z0, X1, Z1, '#e7ca84']);
    mapRects.push([AX0, AZ0, AX1, Z0, '#4d74ad']);
  }

  // ---- 2) Ala baja azul sobre Entre Ríos en 2 escalones reales (sv_riv_ent.jpg!):
  //    Salitas (x = 107.6, un poco adelante del gimnasio 108.8) -> en z = 77.8 sale el muro perpendicular hacia la calle (x = 105.6..107.6)
  //    con el rectángulo blanco arriba y la PUERTITA DE REJAS AZULES mirando al norte (-z) para entrar derecho a la cancha!
  //    Luego en x = 105.6 (z = 77.8..85.5) corre el frente adelantado con el portón doble azul CERRADO.
  { const XA = 107.6, XB = 105.6, ZA = 72.65, ZB = 77.8, ZE = 85.5;
    const PD0 = 79.8, PD1 = 82.8, PH = 3.6;
    // Salitas retiradas a x = 107.6 (1.2 m adelante del gimnasio 108.8, dejando 2.0 m de paso real en la puerta perpendicular!)
    bx(g, (XA + 111.4) / 2, 0, (ZA + ZB) / 2, 111.4 - XA, 3.35, ZB - ZA, '#7f96c4');
    bx(g, (XA + 111.4) / 2, 3.35, (ZA + ZB) / 2, 111.4 - XA + .08, .1, ZB - ZA + .08, '#c9c5b8');
    // Cara norte del pequeño escalón entre gimnasio (108.8) y salitas (107.6)
    bx(g, (XA + 108.8) / 2, 0, ZA + .08, 108.8 - XA, 2.55, .16, '#6d89bf');
    bx(g, (XA + 108.8) / 2, 2.55, ZA + .08, 108.8 - XA, .80, .16, '#ebc988');
    addCol(XA, ZA, 111.4, ZB);
    cara(XA - .02, 0, (ZA + ZB) / 2, ZB - ZA, 3.35, O, c => {
      const W = ZB - ZA, U = z => z - ZA;
      R2(c, 0, 0, W, 3.35, '#6d89bf'); R2(c, 0, 2.55, W, .80, '#ebc988');
      for (let i = 0; i < 24; i++){ c.globalAlpha = .14; R2(c, hs(i) * W, hs(i + 9) * 2.5, .3 + hs(i + 3), .2 + hs(i + 4) * .5, hs(i + 5) < .5 ? '#9db0d8' : '#526ca8'); } c.globalAlpha = 1;
      R2(c, 0, 0, W, .08, '#4e6392');
      R2(c, U(73.95), .18, .98, 2.32, '#f4f4f0'); R2(c, U(73.95) + .08, .24, .82, 1.88, '#28343d'); R2(c, U(73.95) + .08, 2.18, .82, .26, '#4c5b66'); R2(c, U(73.95) + .08, 1.18, .82, .05, '#f4f4f0');
      R2(c, U(75.65), .18, 1.65, 2.25, '#526ca8'); R2(c, U(75.65) + .08, .24, 1.49, 2.12, '#ece8e0');
      for (let u = .14; u < 1.45; u += .18) R2(c, U(75.65) + .08 + u, .24, .04, 2.12, '#d5cec0');
      escudo(c, U(75.65) + .82, 1.25, .88);
    });
    bx(g, XA - .28, 2.58, 73.35, .55, .05, .65, '#d6d4cc');

    // Muro perpendicular en z = 77.8 (x = 105.6..107.6, mirando al norte -z, sv_riv_ent.jpg!):
    // Arriba: rectángulo BLANCO (y = 2.45..3.60) + mástil blanco; Abajo: PASO LIBRE CAMINABLE con las 2 hojas de reja azul!
    bx(g, (XB + XA) / 2, 2.45, ZB + .12, XA - XB, PH - 2.45, .24, '#f5f4f0');
    bx(g, XB + .20, 0, ZB + .12, .40, 2.45, .24, '#6986bd'); // jamba oeste
    bx(g, XA - .14, 0, ZB + .12, .28, 2.45, .24, '#6986bd'); // jamba este
    poleIn(g, [XA - .1, PH, ZB + .12], [XA - .1, 8.8, ZB + .12], .045, '#f2f2ee');
    // 2 hojas de la puertita de rejas azules en la cara perpendicular (una cerrada/semiabierta y otra abierta hacia el norte, dejando paso libre!)
    { const h1 = new THREE.Group(); h1.position.set(XB + .42, 0, ZB + .12); h1.rotation.y = 1.25; g.add(h1);
      bx(h1, .34, .18, 0, .68, 1.05, .05, '#28479c'); bx(h1, .34, 2.38, 0, .68, .06, .05, '#28479c');
      for (let x = .06; x <= .64; x += .11) bx(h1, x, 1.23, 0, .025, 1.15, .025, '#3658b8');
      const h2 = new THREE.Group(); h2.position.set(XA - .30, 0, ZB + .12); h2.rotation.y = -1.35; g.add(h2);
      bx(h2, -.34, .18, 0, .68, 1.05, .05, '#28479c'); bx(h2, -.34, 2.38, 0, .68, .06, .05, '#28479c');
      for (let x = -.64; x <= -.06; x += .11) bx(h2, x, 1.23, 0, .025, 1.15, .025, '#3658b8'); }

    // Frente adelantado sobre Entre Ríos (x = 105.6, z = 77.8..85.5) con portón doble azul CERRADO
    bx(g, XB + .15, 0, (ZB + ZE) / 2, .30, PH, ZE - ZB, '#6986bd');
    bx(g, XB + .15, PH, (ZB + ZE) / 2, .34, .08, ZE - ZB, '#d8d2c4');
    cara(XB - .02, 0, (ZB + ZE) / 2, ZE - ZB, PH, O, c => {
      const W = ZE - ZB, U = z => z - ZB;
      R2(c, 0, 0, W, PH, '#6986bd');
      R2(c, 0, 2.75, W - 2.0, PH - 2.75, '#ebc988');
      const pw = PD1 - PD0, px = U(PD0);
      R2(c, px, .18, pw, 2.52, '#203b8c');
      R2(c, px + .06, .24, pw / 2 - .09, 1.18, '#2b4ba8');
      R2(c, px + pw / 2 + .03, .24, pw / 2 - .09, 1.18, '#2b4ba8');
      reja(c, px + .06, 1.45, pw / 2 - .09, 1.20, '#1e2c38', '#2b4ba8', .14);
      reja(c, px + pw / 2 + .03, 1.45, pw / 2 - .09, 1.20, '#1e2c38', '#2b4ba8', .14);
    });
    // Cara interior azul marino hacia el pasillo de la cancha + dos sillitas blancas (cabr2)
    cara(XB + .32, 0, (ZB + ZE) / 2, ZE - ZB, PH, E, c => {
      const W = ZE - ZB, U = z => ZE - z;
      R2(c, 0, 0, W, PH, '#0e2d66');
      const pw = PD1 - PD0, px = U(PD1);
      R2(c, px, .14, pw, 2.48, '#173e8c');
      R2(c, px + .06, 1.12, pw / 2 - .09, 1.44, '#0f2f72');
      R2(c, px + pw / 2 + .03, 1.12, pw / 2 - .09, 1.44, '#0f2f72');
    });
    for (const cz of [80.7, 81.6]){
      bx(g, XB + .62, .42, cz, .42, .05, .42, '#cfd4d8');
      bx(g, XB + .44, .45, cz, .05, .48, .42, '#cfd4d8');
      for (const [dx, dz] of [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]]) bx(g, XB + .62 + dx, 0, cz + dz, .04, .42, .04, '#bcc2c7');
    }
    addCol(XB, ZB, XB + .32, ZE);
    flat.rect(XB + .3, 75.5, 162.0, 81.6, .062, '#a4a096');
    mapRects.push([XA, ZA, 111.4, ZB, '#6b86c6']);
  }

  // ---- 3) Galpón grande de ladrillo sobre La Rioja (x = 122.6..153.5, Z0 = 58.35, sv_cr1 y sv_cr2):
  //    tres franjas bien marcadas abajo (azul, blanca, amarilla), ladrillo visto con pilastras blancas verticales, "1940", placa, escudo y portón doble blanco ----
  { const X0 = 122.6, X1 = 153.5, Z0 = 58.35, Z1 = 77, H = 8.2, W = X1 - X0, U = x => X1 - x;
    bx(g, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, W, H, Z1 - Z0, '#be8e76');
    cara((X0 + X1) / 2, 0, Z0 - .02, W, H, N, c => {
      ladrillos(c, 0, 2.65, W, H, ['#c9967c', '#ba866d', '#d3a288', '#b07b62'], '#d9c7b6', 3);
      // tres franjas reales en la parte baja: azul abajo, blanca ancha al medio y amarilla arriba (sv_cr1 y sv_cr2)
      R2(c, 0, 0, W, .52, '#4572b8');
      R2(c, 0, .52, W, 1.72, '#f5f4f0');
      R2(c, 0, 2.24, W, .44, '#e6b828');
      // pilastras verticales blancas de hormigón cada ~6 m en la pared de ladrillos (sv_cr2)
      for (const px of [125.5, 131.8, 138.0, 144.2, 150.4]) R2(c, U(px) - .16, 2.65, .32, H - 2.95, '#e6e3dc');
      R2(c, 0, H - .28, W, .28, '#6a584c');
      // ventanas rectangulares de aluminio arriba (3 paños como en sv_cr2)
      for (const x of [128.6, 134.9, 141.1, 147.3]){
        R2(c, U(x) - 1.05, 5.20, 2.10, 1.25, '#e8e8e4');
        for (let k = 0; k < 3; k++) R2(c, U(x) - .98 + k * .67, 5.27, .61, 1.11, '#3d4c58');
      }
      // gran portón doble blanco con vidrios cuadriculados arriba y chapa abajo (sv_cr2)
      R2(c, U(141.1) - 2.05, .14, 4.10, 2.52, '#1f2328');
      R2(c, U(141.1) - 2.00, .18, 1.96, 2.44, '#f2f2ee');
      R2(c, U(141.1) + .04, .18, 1.96, 2.44, '#e8e8e2');
      for (const gx of [U(141.1) - 1.92, U(141.1) + .12]){
        for (let c2 = 0; c2 < 4; c2++) for (let r2 = 0; r2 < 2; r2++) R2(c, gx + c2 * .45, 1.02 + r2 * .74, .39, .66, '#586773');
        R2(c, gx, .24, 1.80, .68, '#e3e2dc');
      }
      // "1940" en azul + placa blanca redonda + escudo del club sobre la franja blanca (sv_cr1 y sv_cr2)
      letra(c, '1940', U(145.6), 1.02, .38, '#2b4d8e');
      R2(c, U(145.1) - .45, 2.65, .90, .95, '#f2f1ec');
      escudo(c, U(130.6), 1.26, .62);
    });
    // farolito curvo arriba del portón central (sv_cr2)
    bx(g, 141.1, 7.1, Z0 - .22, .32, .22, .38, '#dad8d0');
    const techo = new THREE.Mesh(new THREE.CylinderGeometry((Z1 - Z0) / 2 + .2, (Z1 - Z0) / 2 + .2, W + .3, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), lam({ color: '#6c6560', side: THREE.DoubleSide }));
    techo.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2); techo.scale.set(1, .2, 1); techo.castShadow = true; g.add(techo);
    for (const x of [X0 + .1, X1 - .1]){ const tapa = new THREE.Mesh(new THREE.CircleGeometry((Z1 - Z0) / 2 + .2, 24, 0, Math.PI).rotateY(Math.PI / 2), lam({ color: '#c4967e', side: THREE.DoubleSide })); tapa.position.set(x, H, (Z0 + Z1) / 2); tapa.scale.set(1, .2, 1); g.add(tapa); }
    for (const x of [126.5, 146.5]) treeSpots.push([x, 56.2, 1.15, false]);
    addCol(X0, Z0, X1, Z1);
    mapRects.push([X0, Z0, X1, Z1, '#be8e76']);
  }

  // ---- 4) Sede "C.A.B.R." blanca de dos pisos AL MISMO NIVEL (Z0 = 58.35, x = 153.5..162.0), dejando pasillo abierto en planta baja atrás (x = 158.0..162.0, z = 71.0..77.0) para pasar al buffet y a la entrada de la cancha ----
  { const X0 = 153.5, X1 = 162.0, Z0 = 58.35, Z1 = 77.0, ZP = 71.0, XP = 158.0, H = 6.7, W = X1 - X0, U = x => X1 - x;
    bx(g, (X0 + X1) / 2, 0, (Z0 + ZP) / 2, W, H, ZP - Z0, '#f4f4f1');
    bx(g, (X0 + XP) / 2, 0, (ZP + Z1) / 2, XP - X0, H, Z1 - ZP, '#f4f4f1');
    bx(g, (XP + X1) / 2, 3.0, (ZP + Z1) / 2, X1 - XP, H - 3.0, Z1 - ZP, '#f4f4f1');
    flat.rect(XP, ZP, X1, 79.5, .062, '#a4a096');
    // ---- BUFFET a la izquierda dentro del pasillo (x = 158.0, mirando al este +x, z = 71.0..77.0, fotos reales del buffet) ----
    { const BW = Z1 - ZP;
      cara(XP + .02, 0, (ZP + Z1) / 2, BW, 3.0, E, c => {
        const U = z => Z1 - z;
        // ladrillo visto cálido + viga superior amarilla brillante
        ladrillos(c, 0, 0, BW, 2.42, ['#b26d4f', '#9f5d42', '#bd7858', '#96563c'], '#cbb6a2', 71);
        R2(c, 0, 2.42, BW, .58, '#e8b814');
        // cartel blanco "BUFFET" centrado sobre la viga amarilla
        R2(c, BW / 2 - .82, 2.47, 1.64, .46, '#ecebe4');
        letra(c, 'BUFFET', BW / 2, 2.70, .30, '#1c1f24');
        // dos ventanales de atención con cortina enrollable azul oscuro semi-baja y fondo interior azul/heladera
        for (const [vz, vw] of [[72.2, 2.15], [75.3, 2.05]]){
          const vx = U(vz) - vw / 2;
          R2(c, vx, 1.02, vw, 1.38, '#173878');
          R2(c, vx + .12, 1.06, vw * .42, 1.15, '#1d4690');
          R2(c, vx + vw * .58, 1.06, vw * .34, 1.24, '#dadcd8'); // heladera blanca adentro
          // cortina enrollable azul oscuro arriba con tablillas horizontales
          R2(c, vx, 1.92, vw, .50, '#142c72');
          for (let y = 1.95; y < 2.40; y += .07) R2(c, vx, y, vw, .02, '#2446a8');
        }
        // cartelito blanco informativo en el pilar central de ladrillo
        R2(c, BW / 2 - .34, 1.48, .68, .58, '#f4f4f0');
        R2(c, BW / 2 - .26, 1.88, .52, .08, '#1e428c');
        R2(c, BW / 2 - .26, 1.66, .52, .08, '#c63626');
      });
      // barra/mostrador blanco de mármol saliendo del buffet + luz LED blanca en el cielorraso del pasillo
      bx(g, XP + .22, .96, (ZP + Z1) / 2, .44, .09, BW - .3, '#efeee8');
      bx(g, XP + .14, 0, (ZP + Z1) / 2, .28, .96, BW - .3, '#8b4e38');
      bx(g, (XP + X1) / 2, 2.97, (ZP + Z1) / 2, .85, .04, .35, '#ffffff');
    }
    // ---- Pared superior sobre el pasillo (x = 162.0, mirando al este +x, y = 3.0..6.7, foto real): viga hormigón gastada, caño blanco, pilares de ladrillo y galería semicubierta con lona blanca ----
    cara(X1 + .02, 3.0, (ZP + Z1) / 2, Z1 - ZP, H - 3.0, E, c => {
      const W2 = Z1 - ZP, H2 = H - 3.0;
      // interior oscuro de la planta alta semiabierta + lona/toldo blanco gastado colgando + estructura metálica
      R2(c, 0, 0, W2, H2, '#262b30');
      R2(c, .55, .95, W2 - 1.1, 1.85, '#c8c3b8');
      for (let u = .55; u < W2 - .55; u += .45) R2(c, u, .85, .04, 2.05, '#7e868c');
      for (let v = 1.05; v < 2.75; v += .35) R2(c, .55, v, W2 - 1.1, .03, '#9a968c');
      // dos pilares de ladrillo visto en los extremos izquierdo y derecho
      ladrillos(c, 0, 0, .58, H2, ['#a86f56', '#945f48', '#b57b60'], '#cfc2b2', 75);
      ladrillos(c, W2 - .58, 0, W2, H2, ['#a86f56', '#945f48', '#b57b60'], '#cfc2b2', 77);
      // viga de hormigón manchada abajo + viga de techo arriba
      R2(c, 0, 0, W2, .68, '#b5b1a8');
      for (let i = 0; i < 18; i++){ c.globalAlpha = .25; R2(c, hs(i + 80) * W2, hs(i + 83) * .55, .3 + hs(i) * .8, .25, '#5b5852'); } c.globalAlpha = 1;
      R2(c, 0, H2 - .30, W2, .30, '#8d9296');
    });
    // caño blanco horizontal cruzando arriba de la viga de hormigón
    poleIn(g, [X1 + .10, 3.78, ZP + .15], [X1 + .10, 3.78, Z1 - .15], .065, '#ecece8');
    bx(g, (X0 + X1) / 2, H, (Z0 + Z1) / 2, W + .1, .14, Z1 - Z0 + .1, '#d2d2cc');
    cara((X0 + X1) / 2, 0, Z0 - .02, W, H, N, c => {
      R2(c, 0, 0, W, H, '#f4f4f1');
      reja(c, U(159.3) - .75, 4.35, 1.5, 1.18, '#6e4738', '#ecece8', .14);
      reja(c, U(156.2) - .75, 4.35, 1.5, 1.18, '#4c545c', '#ecece8', .14);
      R2(c, U(159.3) - .78, .20, 1.56, 2.38, '#f6f6f3');
      R2(c, U(159.3) - .70, .26, .66, 2.24, '#8b969e'); R2(c, U(159.3) + .04, .26, .66, 2.24, '#4e5d68');
      R2(c, U(156.0) - 1.05, .95, 2.1, 1.32, '#f6f6f3');
      R2(c, U(156.0) - .98, 1.02, .96, 1.18, '#6e7c86'); R2(c, U(156.0) + .02, 1.02, .96, 1.18, '#6e7c86');
    });
    cara(157.75, 3.12, Z0 - .05, 4.2, .75, N, c => { for (const [i, t] of ['C', '.', 'A', '.', 'B', '.', 'R'].entries()) letra(c, t, .35 + i * .585, .38, t === '.' ? .5 : .62, '#e7c45a', '#2f55b5'); }, true);
    flat.rect(X0, 57.1, X1, Z0, .213, '#cbc5b8');
    flat.rect(158.5, 55.2, 160.1, 57.1, .213, '#cbc5b8');
    { const b = new THREE.Group(); b.position.set(161.3, .21, 57.8); b.rotation.y = .15; const goma = lam({ color: '#1c1c1c' }), cuadro = '#5b6b78';
      for (const x of [-.52, .52]){ const r = new THREE.Mesh(new THREE.TorusGeometry(.32, .025, 6, 18), goma); r.position.set(x, .34, 0); b.add(r); }
      poleIn(b, [-.52, .34, 0], [0, .38, 0], .02, cuadro); poleIn(b, [0, .38, 0], [.38, .78, 0], .02, cuadro); poleIn(b, [-.52, .34, 0], [-.18, .8, 0], .02, cuadro);
      poleIn(b, [-.18, .8, 0], [.38, .78, 0], .02, cuadro); poleIn(b, [.52, .34, 0], [.38, .78, 0], .02, cuadro); poleIn(b, [.38, .78, 0], [.42, .98, 0], .02, cuadro); poleIn(b, [.42, .98, -.25], [.42, .98, .25], .015, '#2a2a2a');
      bx(b, -.2, .82, 0, .22, .05, .1, '#222222'); g.add(b); }
    addCol(X0, Z0, X1, ZP);
    addCol(X0, ZP, XP, Z1);
    mapRects.push([X0, Z0, X1, Z1, '#f4f4f1']);
  }

  // ---- 5) Club de Bochas / Galpón techo curvo REDUCIDO A LA MITAD EN PROFUNDIDAD (x = 162.0..180.0, Z0 = 58.35..68.0) ----
  { const X0 = 162.0, X1 = 180.0, Z0 = 58.35, Z1 = 68.0, H = 3.55, W = X1 - X0, U = x => X1 - x;
    bx(g, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, W, H, Z1 - Z0, '#f0efe9');
    cara((X0 + X1) / 2, 0, Z0 - .02, W, H, N, c => {
      R2(c, 0, 0, W, H, '#f2f1ec'); R2(c, 0, 0, W, .62, '#3d63b6'); manchas(c, 0, W, 1.55, 2.30, '#e6ab2c', 9);
      R2(c, 0, H - .82, W, .82, '#b9c0b6');
      for (let u = 0; u < W; u += .14) R2(c, u, H - .82, .04, .82, '#99a196');
      R2(c, U(163.6) - 1.15, .20, 2.30, 2.35, '#f4f4f0');
      reja(c, U(163.6) - 1.05, .75, 2.10, 1.72, '#5a636b', '#f4f4f0', .16);
      reja(c, U(171.8) - .75, 1.25, 1.50, 1.25, '#2b3238', '#22262a', .14);
      reja(c, U(176.8) - .75, 1.25, 1.50, 1.25, '#2b3238', '#22262a', .14);
    });
    for (const bxB of [166.3, 168.6]){
      bx(g, bxB, .48, Z0 - .45, 1.85, .08, .48, '#b5a892');
      for (const lx of [-.65, .65]) bx(g, bxB + lx, .20, Z0 - .45, .14, .28, .42, '#9e978b');
    }
    flat.rect(162.4, 55.2, 164.8, Z0, .213, '#cbc5b8');
    const ct = tela(12, 4, c => { for (let x = 0, i = 0; x < 12; x += .18, i++){ R2(c, x, 0, .18, 4, hs(i) < .35 ? '#8f5538' : hs(i + 1) < .5 ? '#757d73' : '#828780'); R2(c, x + .16, 0, .02, 4, '#5a5f59'); } });
    ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(2, 1);
    const curvo = new THREE.Mesh(new THREE.CylinderGeometry((Z1 - Z0) / 2 + .2, (Z1 - Z0) / 2 + .2, W + .3, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), lam({ map: ct, side: THREE.DoubleSide }));
    curvo.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2); curvo.scale.set(1, .42, 1); curvo.castShadow = true; g.add(curvo);
    for (const x of [X0 + .1, X1 - .1]){ const tapa = new THREE.Mesh(new THREE.CircleGeometry((Z1 - Z0) / 2 + .2, 24, 0, Math.PI).rotateY(Math.PI / 2), lam({ map: ct, side: THREE.DoubleSide })); tapa.position.set(x, H, (Z0 + Z1) / 2); tapa.scale.set(1, .42, 1); g.add(tapa); }
    for (const [x, s] of [[165.0, 1.15], [171.2, 1.25]]) treeSpots.push([x, 56.2, s, false]);
    addCol(X0, Z0, X1, Z1);
    mapRects.push([X0, Z0, X1, Z1, '#7d8379']);
  }

  // ---- 6) Casilla de bloque/ladrillo blanco desgastado en la esquina de Mendoza (x = 180.0..183.6, Z0 = 58.35..68.0) ----
  { const X0 = 180.0, X1 = 183.6, Z0 = 58.35, Z1 = 68.0, H = 3.25;
    const blanco = (c, w, h, k) => { ladrillos(c, 0, 0, w, h, ['#eeeeea', '#e4e5e0', '#f3f3ef', '#dcded8'], '#c9cac4', k); for (let i = 0; i < 24; i++){ c.globalAlpha = .14; R2(c, hs(i + k) * w, hs(i + k + 3) * h * .75, .5 + hs(i) * 1.4, .4 + hs(i + 1) * 1.5, '#68706b'); } c.globalAlpha = 1; };
    bx(g, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, X1 - X0, H, Z1 - Z0, '#e8e8e3');
    cara(X1 + .02, 0, (Z0 + Z1) / 2, Z1 - Z0, H, E, c => {
      blanco(c, Z1 - Z0, H, 21); const U = z => Z1 - z;
      for (const z of [66.6, 65.2]) reja(c, U(z) - .42, 1.65, .84, .56, '#263440', '#2b3238', .14);
      R2(c, U(63.2) - .78, 1.15, 1.56, 1.38, '#26323a'); R2(c, U(63.2) - .03, 1.15, .06, 1.38, '#d8dde2'); R2(c, U(63.2) - .78, 1.82, 1.56, .05, '#d8dde2');
      R2(c, 0, 2.72, Z1 - Z0, .05, '#505860');
    });
    cara((X0 + X1) / 2, 0, Z0 - .02, X1 - X0, H, N, c => blanco(c, X1 - X0, H, 27));
    const chapa = lam({ color: '#9c5d40' }); const t = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + .4, .08, Z1 - Z0 + .3), chapa);
    t.position.set((X0 + X1) / 2, H + .25, (Z0 + Z1) / 2); t.rotation.z = -.08; t.castShadow = true; g.add(t);
    bx(g, X1 - .8, H, Z0 + .75, .62, .92, .62, '#b8b1a2');
    poleIn(g, [X1 - .8, H + .92, Z0 + .75], [X1 - .8, H + 2.35, Z0 + .75], .065, '#4c4640');
    // Muro blanco de transición desde la casilla angosta (183.6) hasta la línea de Mendoza (186.7) en z = 68.0
    bx(g, (X1 + 186.7) / 2, 0, Z1 - .12, 186.7 - X1, 2.35, .24, '#e6e6e0');
    addCol(X1, Z1 - .24, 186.7, Z1);
    addCol(X0, Z0, X1, Z1);
    mapRects.push([X0, Z0, X1, Z1, '#e8e8e3']);
  }

  // ---- 6b) Cara del edificio de ladrillos hacia la cancha (cabr1, cabr3, cabr4): SIN columnas azules en el pasillo, galería en voladizo, ladrillo visto con pilastras blancas, ventanas de aluminio, banners C.A.B.R. y paso abierto al buffet al fondo (x = 158.0..161.6) ----
  { const X0 = 121.6, X1 = 162.0, XP = 158.0, Z0 = 77.0, Z1 = 79.5, H = 6.6, W = X1 - X0, WP = XP - X0;
    // Planta baja cerrada hasta XP = 158.0; de 158.0 a 161.6 queda PASO ABIERTO hacia atrás (buffet) con pilar en 161.8
    bx(g, (X0 + XP) / 2, 0, (Z0 + Z1) / 2, WP, 3.0, Z1 - Z0, '#9e6c56');
    bx(g, X1 - .22, 0, Z1 - .22, .44, 3.0, .44, '#e2e0da');
    bx(g, (X0 + X1) / 2, 3.0, (Z0 + Z1) / 2, W, H - 3.0, Z1 - Z0, '#9e6c56');
    bx(g, (X0 + X1) / 2, H, (Z0 + Z1) / 2, W + .1, .14, Z1 - Z0 + .2, '#7d5a48');
    // Planta baja (ladrillo visto hasta XP = 158.0)
    cara((X0 + XP) / 2, 0, Z1 + .02, WP, 3.0, 0, c => {
      ladrillos(c, 0, 0, WP, 3.0, ['#a8745e', '#96634e', '#b37f68', '#8c5c48'], '#cfc5b8', 41);
      R2(c, 0, 0, 2.6, 3.0, '#194278');
      R2(c, .95, .05, 1.05, 2.25, '#12325c'); R2(c, 1.02, .12, .91, 2.12, '#1f4e8c');
      for (let x = 2.8; x < WP - .3; x += 4.5) R2(c, x - .16, 0, .32, 3.0, '#e2e0da');
      for (const px of [18.5, 32.2]){
        R2(c, px, .05, 1.65, 2.28, '#ecebe6');
        R2(c, px + .08, .12, .72, 2.12, '#cfd3d6');
        R2(c, px + .85, .12, .72, 2.12, '#cfd3d6');
      }
    });
    // Planta alta (ladrillo visto completo hasta X1 = 162.0)
    cara((X0 + X1) / 2, 3.0, Z1 + .02, W, H - 3.0, 0, c => {
      ladrillos(c, 0, 0, W, H - 3.0, ['#a8745e', '#96634e', '#b37f68', '#8c5c48'], '#cfc5b8', 43);
      for (let x = 2.8; x < W - .4; x += 4.5){
        R2(c, x - .16, 0, .32, H - 3.2, '#e2e0da');
        if (x + 2.4 < W){
          R2(c, x + 1.55, 1.15, 1.38, 1.02, '#c8cdd2');
          R2(c, x + 1.62, 1.22, .60, .88, '#303b45');
          R2(c, x + 2.26, 1.22, .60, .88, '#303b45');
        }
      }
      R2(c, 12.2, 2.45, 16.5, .52, '#1f4496');
      R2(c, 0, H - 3.22, W, .22, '#7a5444');
    });
    // Galería superior EN VOLADIZO (sin columnas azules abajo!): losa gris con borde azul en esquina oeste + baranda metálica fina + piso caminable
    bx(g, (X0 + X1) / 2, 2.95, Z1 + .65, W, .18, 1.30, '#c8c4ba');
    addFloor(X0, Z1, X1, Z1 + 1.30, 3.13);
    bx(g, X0 + 1.3, 2.78, Z1 + 1.24, 2.6, .35, .14, '#245892');
    bx(g, (X0 + 2.6 + X1) / 2, 2.95, Z1 + 1.26, W - 2.6, .20, .10, '#e2e0da');
    poleIn(g, [X0 + .1, 4.05, Z1 + 1.25], [X1 - .1, 4.05, Z1 + 1.25], .03, '#464d54');
    poleIn(g, [X0 + .1, 3.58, Z1 + 1.25], [X1 - .1, 3.58, Z1 + 1.25], .018, '#464d54');
    cara((X0 + X1) / 2, 3.12, Z1 + 1.25, W - .2, .92, 0, (c, w, h) => { for (let u = 0; u < w; u += .15) R2(c, u, 0, .025, h, '#464d54'); }, true);
    // Cartel "C.A.B.R. PEYRANO" y banderas amarillas en el tramo derecho de la baranda (cabr3)
    cara(155.2, 3.16, Z1 + 1.29, 3.8, .92, 0, c => {
      R2(c, 0, 0, 3.8, .92, '#1a3c82');
      letra(c, 'C.A.B.R.', 1.9, .62, .34, '#f4f4f0');
      letra(c, 'PEYRANO', 1.9, .24, .28, '#f0c63a');
    });
    for (const bxF of [151.6, 158.6, 160.6]) bx(g, bxF, 3.18, Z1 + 1.29, 1.55, .86, .04, '#e6be2e');
    // Columna de reflectores a la altura de C.A.B.R. (cabr3)
    cylIn(g, 152.6, 7.0, Z1 + .6, .18, 14.0, '#a8a59c');
    bx(g, 152.6, 13.6, Z1 + .82, 1.4, .95, .28, '#2d3238');
    { const fm = new THREE.Mesh(new THREE.BoxGeometry(1.2, .75, .06), floodMat); fm.position.set(152.6, 14.08, Z1 + .98); g.add(fm); }
    addFloodLight(152.6, 13.8, Z1 + 4.0);
    // Colisión solo hasta XP = 158.0 para dejar caminable el paso al buffet (158..161.6)
    addCol(X0, Z0, XP, Z1 + .15);
    mapRects.push([X0, Z0, X1, Z1, '#9e6c56']);
  }

  // ---- 6b-este) Sector derecho frente a la cancha: pared de ladrillos PEGADA al galpón de atrás (Z0 = 68.0..71.0), escalera azul retirada atrás (x = 162.0..165.6), piso de pasto y muro con portones blancos hacia Mendoza ----
  { flat.rect(162.0, 71.0, 186.4, 81.6, .055, '#4f8434');
    // Bloque bajo de ladrillo visto PEGADO al fondo del Club de Bochas (Z0 = 68.0..71.0) dejando asomar el techo curvo oxidado arriba (cabr3)
    const X0 = 162.0, X1 = 179.5, Z0 = 68.0, Z1 = 71.0, H = 3.55, W = X1 - X0;
    bx(g, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, W, H, Z1 - Z0, '#a36e58');
    bx(g, (X0 + X1) / 2, H, (Z0 + Z1) / 2, W + .1, .12, Z1 - Z0 + .1, '#85604f');
    cara((X0 + X1) / 2, 0, Z1 + .02, W, H, 0, c => {
      ladrillos(c, 0, 0, W, H, ['#a8745e', '#96634e', '#b07c66', '#8d5d4a'], '#cfc5b8', 53);
      for (const dx of [5.8, 9.6]){
        R2(c, dx, .05, 2.35, 2.35, '#1e4a96');
        R2(c, dx + 1.15, .05, .05, 2.35, '#112c5c');
      }
      for (let x = 3.5; x < W - .5; x += 4.2) R2(c, x, 0, .24, H, '#d8d5cc');
    });
    addCol(X0, Z0, X1, Z1);
    mapRects.push([X0, Z0, X1, Z1, '#a36e58']);
    // Escalera de metal desplegado (patrón diagonal) ALINEADA con la galería de C.A.B.R. (z = 79.55..80.75, x = 162.0 -> 165.8), con hitbox caminable escalón por escalón
    { const SX0 = 162.0, SX1 = 165.8, SZ0 = 79.55, SZ1 = 80.75, NS = 11;
      const metalMesh = (() => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
        c.strokeStyle = '#4e555c'; c.lineWidth = 5;
        for (let d = -64; d <= 128; d += 16){
          c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 64, 64); c.stroke();
          c.beginPath(); c.moveTo(d, 64); c.lineTo(d + 64, 0); c.stroke();
        }
        const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.5); return t;
      })();
      const matStep = new THREE.MeshLambertMaterial({ map: metalMesh, transparent: true, alphaTest: .3, side: THREE.DoubleSide });
      const dxS = (SX1 - SX0) / NS, dyS = 3.13 / NS;
      for (let i = 0; i < NS; i++){
        const xx = SX0 + (i + .5) * dxS, yy = (NS - i) * dyS;
        const stM = new THREE.Mesh(new THREE.BoxGeometry(dxS + .04, .05, SZ1 - SZ0), matStep);
        stM.position.set(xx, yy, (SZ0 + SZ1) / 2); g.add(stM);
        addFloor(xx - dxS / 2 - .04, SZ0, xx + dxS / 2 + .04, SZ1, yy + .03);
      }
      // zancas metálicas laterales + barandas con malla diagonal (metal desplegado)
      for (const sz of [SZ0, SZ1]){
        poleIn(g, [SX0, 3.13, sz], [SX1, .05, sz], .045, '#3b4147');
        poleIn(g, [SX0, 4.13, sz], [SX1, 1.05, sz], .03, '#3b4147');
        for (let k = 0; k <= 4; k++){
          const f = k / 4;
          poleIn(g, [SX0 + (SX1 - SX0) * f, 3.13 * (1 - f), sz], [SX0 + (SX1 - SX0) * f, 3.13 * (1 - f) + 1.0, sz], .025, '#3b4147');
        }
      }
      // malla diagonal en el costado sur de la escalera (patrón romboidal)
      const sideM = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(SX1 - SX0, 3.13), .95), matStep);
      sideM.position.set((SX0 + SX1) / 2, 2.09, SZ1 + .02);
      sideM.rotation.z = -Math.atan2(3.08, SX1 - SX0); g.add(sideM);
    }
    // Recuadro de alambrado con lona azul (x = 162.0..167.2, z = 74.5..81.6): cerrado al pasillo oeste con lona y ABIERTO del lado de la cancha para entrar y subir la escalera
    { const RX0 = 162.0, RX1 = 167.2, RZ0 = 74.5, RZ1 = 81.6, RH = 2.45;
      const lonaWall = (ax, az, bx2, bz) => {
        const L = Math.hypot(bx2 - ax, bz - az), cx = (ax + bx2) / 2, cz = (az + bz) / 2, ry = Math.atan2(-(bz - az), bx2 - ax);
        const m = new THREE.Mesh(new THREE.BoxGeometry(L, RH - .2, .06), lam({ color: '#1b3f8c' }));
        m.position.set(cx, .15 + (RH - .2) / 2, cz); m.rotation.y = ry; m.castShadow = true; g.add(m);
        const n = Math.max(1, Math.ceil(L / 2.4));
        for (let i = 0; i <= n; i++){
          const px = ax + (bx2 - ax) * i / n, pz = az + (bz - az) * i / n;
          walls.add(px, 0, pz, .09, RH + .08, .09, 0, '#8d949a');
        }
        poleIn(g, [ax, RH, az], [bx2, RH, bz], .03, '#9aa1a7');
        addCol(Math.min(ax, bx2) - .06, Math.min(az, bz) - .06, Math.max(ax, bx2) + .06, Math.max(az, bz) + .06);
      };
      lonaWall(RX0, RZ0, RX1, RZ0);   // fondo norte del recuadro
      lonaWall(RX1, RZ0, RX1, RZ1);   // lateral este del recuadro (separa de la entrada a la cancha)
      lonaWall(RX0, RZ0, RX0, RZ1);   // lateral oeste completo con lona cerrando el hueco hacia el pasillo
    }
    // Muro bajo de ladrillo/gris con portones blancos entre el bloque (179.5) y Mendoza (186.4) pegado a z = 71.0
    bx(g, 183.0, 0, 70.9, 6.8, 2.35, .24, '#a68270');
    for (const gx of [181.2, 184.5]) bx(g, gx, 0, 70.95, 2.2, 2.15, .08, '#e6e6e2');
    addCol(179.5, 70.7, 186.4, 71.1);
    // Tercera columna de reflectores del lado derecho (cabr3)
    cylIn(g, 175.4, 7.0, 72.0, .18, 14.0, '#a8a59c');
    bx(g, 175.4, 13.6, 72.22, 1.4, .95, .28, '#2d3238');
    { const fm = new THREE.Mesh(new THREE.BoxGeometry(1.2, .75, .06), floodMat); fm.position.set(175.4, 14.08, 72.38); g.add(fm); }
  }

  // ---- 6c) Alambrado alrededor de la cancha; entre el alambrado y los tapiales se para la gente a ver el partido ----
  { const A0 = 108.4, A1 = 184.2, B0 = 81.6, B1 = 135.8;
    // piso de los costados (tierra apisonada y pasto gastado; cemento del pasillo solo hasta x = 162.0)
    flat.rect(106.2, 83.5, A0, 139.1, .052, '#a39a82'); flat.rect(106.2, B1, 186.4, 139.1, .052, '#a39a82');
    flat.rect(A1, 79.5, 186.4, 139.1, .052, '#a39a82'); flat.rect(110.2, 79.5, 162.0, B0, .052, '#b3ad9f');
    const malla = (() => {   // tejido romboidal
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
      c.strokeStyle = '#c9ced2'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 32); c.lineTo(32, 0); c.lineTo(64, 32); c.lineTo(32, 64); c.closePath(); c.stroke();
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
    })();
    const AH = 2.5;
    const alam = (ax, az, bx2, bz, posteBlanco = false) => {
      const L = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.ceil(L / 2.5)), t = malla.clone(); t.needsUpdate = true; t.repeat.set(L / .55, AH / .55);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(L, AH - .1), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .35, side: THREE.DoubleSide }));
      m.position.set((ax + bx2) / 2, .05 + (AH - .1) / 2, (az + bz) / 2); m.rotation.y = Math.atan2(-(bz - az), bx2 - ax); g.add(m);
      for (let i = 0; i <= n; i++){
        const x = ax + (bx2 - ax) * i / n, z = az + (bz - az) * i / n;
        walls.add(x, 0, z, posteBlanco ? .12 : .08, AH + .05, posteBlanco ? .12 : .08, 0, posteBlanco ? '#e8e8e4' : '#8d949a');
        if (posteBlanco) poleIn(g, [x, AH, z], [x, AH + .45, z - .38], .045, '#e2c63a');
      }
      poleIn(g, [ax, AH, az], [bx2, AH, bz], .03, '#9aa1a7'); poleIn(g, [ax, .1, az], [bx2, .1, bz], .015, '#7c8389');
      addCol(Math.min(ax, bx2) - .06, Math.min(az, bz) - .06, Math.max(ax, bx2) + .06, Math.max(az, bz) + .06);
    };
    const puerta = (x, z, ancho, ry) => {   // marco de la puerta del alambrado
      const g2 = group(x, z); g2.rotation.y = ry;
      for (const s of [-1, 1]) bx(g2, s * ancho / 2, 0, 0, .1, AH + .1, .1, '#7c8389');
      bx(g2, 0, AH, 0, ancho, .08, .08, '#7c8389');
    };
    // norte (contra el edificio): cerrado en la entrada principal (A0..162.0), abierto en el recuadro de la escalera (162.0..167.2), entrada a la cancha más angosta (167.4..170.6)
    alam(A0, B0, 162.0, B0, true); puerta(169.0, B0, 3.2, 0); alam(170.6, B0, A1, B0, true);
    // sur (Catamarca): puerta frente a los bancos de suplentes
    alam(A0, B1, 145.6, B1); alam(146.8, B1, A1, B1); puerta(146.2, B1, 1.2, 0);
    // cabeceras (Entre Ríos cerrado hasta B0 y Mendoza)
    alam(A0, B0, A0, B1); alam(A1, B0, A1, B1);
  }

  // ---- 7) Fondo sobre Mendoza (sv_riv9 y sv_riv10): muro blanco desgastado, portón corredizo semiabierto, ladrillo con portón chapa vertical y tapial azul y amarillo ----
  const XM = 186.7;
  { const tramo = (a, b, h, draw) => { bx(g, XM - .12, 0, (a + b) / 2, .24, h, b - a, '#d9d4c8'); cara(XM + .005, 0, (a + b) / 2, b - a, h, E, draw); cara(XM - .245, 0, (a + b) / 2, b - a, h, O, draw); };
    tramo(68.0, 85.8, 2.35, (c, w, h) => { ladrillos(c, 0, 0, w, h, ['#eeeeea', '#e2e3de', '#f1f1ec'], '#c9cac4', 5); for (let i = 0; i < 16; i++){ c.globalAlpha = .16; R2(c, hs(i) * w, hs(i + 4) * h, .6, .9, '#6e7370'); } c.globalAlpha = 1; });
    bx(g, XM - .12, 0, 85.9, .32, 2.45, .32, '#d8d5cc'); // pilar
    // Portón corredizo de chapa acanalada gris horizontal semiabierto (z = 86.0..91.2, sv_riv10!)
    tramo(88.6, 91.2, 2.15, (c, w, h) => { R2(c, 0, 0, w, h, '#c9cfd3'); for (let y = 0; y < h; y += .11) R2(c, 0, y, w, .045, '#9ea5aa'); });
    const ladr = (c, w, h) => { ladrillos(c, 0, 0, w, h, ['#9e7d6c', '#8f7060', '#a88876', '#856b5d'], '#c4bbb0', 8); c.globalAlpha = .25; R2(c, 0, 0, w, h, '#78736c'); c.globalAlpha = 1; };
    tramo(91.2, 95.0, 2.25, ladr); tramo(98.4, 102.4, 2.25, ladr);
    for (const z of [91.3, 94.9, 98.5, 102.3]) bx(g, XM - .14, 0, z, .36, 2.35, .36, '#968276');
    // Portón doble cerrado de chapa acanalada vertical gris con mojón blanco (z = 95.0..98.4, sv_riv10)
    for (const s of [0, 1]){ const a = 95.0 + s * 1.7; cara(XM + .01, 0, a + .85, 1.68, 2.45, E, c => { R2(c, 0, 0, 1.68, 2.45, '#bfc5c8'); for (let u = 0; u < 1.68; u += .15) R2(c, u, 0, .05, 2.45, '#9ca3a6'); R2(c, 0, 0, 1.68, .1, '#8b9295'); }); bx(g, XM - .08, 0, a + .85, .05, 2.45, 1.68, '#b5bbbe'); }
    bx(g, XM + .55, 0, 96.4, .16, .58, .16, '#dcd8cc');   // mojón
    addCol(XM - .3, 68.0, XM + .1, 86.0);
    addCol(XM - .3, 88.6, XM + .1, 102.4);
  }
  // tapial premoldeado: paños azules y amarillos, postes con brazo inclinado hacia afuera y alambre de púa
  const tapial = (ax, az, bx2, bz, ox, oz, k0 = 0) => {
    const L = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(L / 2.45)), ux = (bx2 - ax) / L, uz = (bz - az) / L, ry = Math.atan2(-uz, ux), along = Math.abs(ux) > .5;
    for (let i = 0; i < n; i++){
      const t0 = i / n, t1 = (i + 1) / n, cx = ax + (bx2 - ax) * (t0 + t1) / 2, cz = az + (bz - az) * (t0 + t1) / 2, w = L / n - .18;
      const col = (i + k0) % 2 ? '#2f55b5' : '#e2c63a';
      walls.add(cx, 0, cz, along ? w : .12, 2.2, along ? .12 : w, 0, col);
      for (const y of [.55, 1.1, 1.65]) walls.add(cx, y, cz, along ? w : .135, .025, along ? .135 : w, 0, (i + k0) % 2 ? '#26479b' : '#c9ab2c');
    }
    for (let i = 0; i <= n; i++){
      const px = ax + (bx2 - ax) * i / n, pz = az + (bz - az) * i / n;
      walls.add(px, 0, pz, .2, 2.45, .2, 0, '#c5c1b4');
      poleIn(g, [px, 2.4, pz], [px + ox * .42, 2.82, pz + oz * .42], .045, '#bdb8aa');
    }
    for (const f of [.4, .7, 1]) poleIn(g, [ax + ox * .42 * f, 2.4 + .42 * f, az + oz * .42 * f], [bx2 + ox * .42 * f, 2.4 + .42 * f, bz + oz * .42 * f], .01, '#6f757a');
    addCol(Math.min(ax, bx2) - .15, Math.min(az, bz) - .15, Math.max(ax, bx2) + .15, Math.max(az, bz) + .15);
  };
  tapial(XM - .1, 102.4, XM - .1, 139.2, 1, 0);           // Mendoza (fotos 10 y 11)
  tapial(105.95, 139.2, XM - .1, 139.2, 0, 1, 1);         // Catamarca, de esquina a esquina
  tapial(105.95, 85.5, 105.95, 139.2, -1, 0);             // Entre Ríos, después del ala azul
  // red alta detrás del arco de Mendoza, con postes reticulados
  const reticulado = (x, z, H, r = .3) => {
    const L = [0, 1, 2].map(k => k * Math.PI * 2 / 3 + .4).map(a => [Math.cos(a) * r, Math.sin(a) * r]);
    for (let s = 0; s < H; s += 1.6){ const s1 = Math.min(H, s + 1.6);
      L.forEach(([a, b], k) => { const [c2, d2] = L[(k + 1) % 3]; poleIn(g, [x + a, s, z + b], [x + a, s1, z + b], .04, '#b9bec3'); poleIn(g, [x + a, s, z + b], [x + c2, s1, z + d2], .018, '#b9bec3'); }); }
    addCol(x - r, z - r, x + r, z + r);
  };
  { const xr = 185.9, H = 10, zs = [95.5, 108.5, 121.5];
    for (const z of zs) reticulado(xr, z, H);
    const red = new THREE.Mesh(new THREE.PlaneGeometry(zs[2] - zs[0], H - 2.4), new THREE.MeshLambertMaterial({ color: 0xdde2e6, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false }));
    red.position.set(xr, 2.4 + (H - 2.4) / 2, (zs[0] + zs[2]) / 2); red.rotation.y = Math.PI / 2; g.add(red);
    poleIn(g, [xr, H, zs[0]], [xr, H, zs[2]], .03, '#8a9096'); }
  mapRects.push([fx0, fz0, fx1, fz1, '#488832']);
  mapLabels.push([fcx, fcz, 'Club Rivadavia']);
}

// Gimnasio "Pilates Gym" (esquina SO de La Rioja y Entre Ríos, manzana (5,7), con ochava real en NE — enfrente del Club Rivadavia)
{
  const [, z0, x1] = inner(5, 7);   // x1 = 89.5 (Entre Ríos, mira +x), z0 = 58.0 (La Rioja, mira -z)
  const g = group(x1, z0);          // (0,0) = esquina NE teórica del lote: +x = Entre Ríos (este), -x = La Rioja (oeste), +z = sur
  const CH = 3.2;                   // ochava real en la esquina La Rioja × Entre Ríos: (-CH, 0) -> (0, CH)
  const makeLogoMat = (bg, fg, accent) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, 512, 128); }
    c.fillStyle = fg; c.strokeStyle = fg;
    for (const [bx2, dir] of [[44, 1], [468, -1]]) {
      c.lineWidth = 5; c.beginPath(); c.moveTo(bx2 - dir * 26, 64); c.lineTo(bx2 + dir * 18, 64); c.stroke();
      for (const [dx, h] of [[0, 44], [-dir * 9, 32], [-dir * 17, 22]]) c.fillRect(bx2 + dx - 3, 64 - h / 2, 6, h);
    }
    c.font = 'italic bold 54px Georgia, serif'; c.textBaseline = 'middle';
    c.textAlign = 'right'; c.fillText('Pilates', 248, 66);
    c.textAlign = 'left';  c.fillText('Gym', 274, 66);
    c.strokeStyle = accent || fg; c.fillStyle = accent || fg;
    c.lineWidth = 4.5; c.beginPath(); c.moveTo(260, 22); c.quadraticCurveTo(251, 64, 262, 108); c.stroke();
    c.beginPath(); c.arc(263, 34, 6, 0, Math.PI * 2); c.fill();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshLambertMaterial({ map: t, transparent: !bg });
  };
  const logoMat      = makeLogoMat('#f2f1ed', '#1e2024', '#1e2024');       // logo negro sobre tapial y portón blanco
  const logoRustMat  = makeLogoMat(null, '#9e4726', '#2b2b2b');            // cartel corpóreo terracota/óxido arriba de la puerta vidriada
  const doorBannerMat = (() => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 384;
    const c = cv.getContext('2d');
    c.fillStyle = '#181c20'; c.fillRect(0, 0, 128, 384);
    c.save(); c.translate(64, 192); c.rotate(-Math.PI / 2);
    c.fillStyle = '#d4d8dc'; c.font = 'italic bold 38px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Pilates Gym', 0, 0);
    c.restore();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshLambertMaterial({ map: t });
  })();
  const posterMat = (() => {
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 256;
    const c = cv.getContext('2d');
    const cols = ['#7a523c', '#5e564e', '#4c5c6c', '#3d4c5c', '#6e5244', '#584e42'];
    for (let r = 0; r < 2; r++) for (let col = 0; col < 3; col++) {
      const px = col * 128, py = r * 128;
      c.fillStyle = cols[r * 3 + col]; c.fillRect(px + 4, py + 4, 120, 120);
      // silueta fitness estilizada en cada afiche
      c.fillStyle = '#d4a684'; c.beginPath(); c.arc(px + 64, py + 42, 16, 0, Math.PI * 2); c.fill();
      c.fillRect(px + 44, py + 60, 40, 50);
      c.fillStyle = '#22262a'; c.fillRect(px + 12, py + 104, 104, 14);
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshLambertMaterial({ map: t });
  })();
  const putLogo = (x, y, z, w, h, ry, mat = logoMat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  };

  // ---- 1) Esquina en ochava real (NE) y tapial blanco sobre Entre Ríos (z = 3.2..9.2) y La Rioja (x = -4.8..-3.2) ----
  bx(g, -.15, 0, 6.2, .3, 2.28, 6.0, '#f2f1ed');                   // tapial blanco sobre Entre Ríos (z = 3.2..9.2)
  bx(g, -.13, 0, 6.2, .32, .22, 6.0, '#727578');                   // zócalo gris
  bx(g, -4.0, 0, .15, 1.6, 2.28, .3, '#f2f1ed');                   // tramo sobre La Rioja hasta el portón
  bx(g, -4.0, 0, .13, 1.6, .22, .32, '#727578');
  // Paño en ochava a 45° conectando (-CH, 0) sobre La Rioja con (0, CH) sobre Entre Ríos
  {
    const ochLen = Math.hypot(CH, CH) + .22;
    const og = group(0, 0); g.add(og); og.position.set(-CH / 2, 0, CH / 2); og.rotation.y = -Math.PI / 4;
    bx(og, 0, 0, .15, ochLen, 2.28, .30, '#f2f1ed');
    bx(og, 0, 0, .13, ochLen, .22, .32, '#727578');
    bx(og, 0, 2.26, .15, ochLen + .04, .07, .34, '#e2e0da');       // remate superior de tapial
  }
  // Cartel pintado "|≡Pilates Gym≡|" en el tapial sobre Entre Ríos (gym_1)
  putLogo(.025, 1.56, 6.25, 2.85, .68, Math.PI / 2);
  // Poste de madera eléctrico en la esquina de la ochava (gym_1)
  poles.add(x1 + .22, 0, z0 + CH - .05, .17, 7.6, .17, 0, '#766350');
  bx(g, .22, 7.3, CH - .05, 1.4, .10, .12, '#625242');
  // Patio cubierto y cuerpo gris retirado detrás del tapial (gym_1)
  bx(g, -4.8, 0, 5.6, 7.8, 3.35, 7.2, '#9ca0a4');
  bx(g, -4.8, 3.22, 5.6, 7.9, .18, 7.3, '#dcdad4');
  bx(g, -1.6, 2.28, 6.2, 2.8, .48, 5.6, '#262422');                // sombra bajo el alero detrás del tapial
  bx(g, -1.5, 2.74, 6.2, 3.1, .08, 5.8, '#7a5a48', 0, -.08);       // techo de chapa inclinado del patio

  // ---- 2) Portón blanco sobre La Rioja con logo "Pilates Gym" y techo de chapa abierto (x = -4.8..-9.4) ----
  bx(g, -4.8, 0, .18, .38, 2.55, .38, '#f4f3ef');
  bx(g, -9.2, 0, .18, .38, 2.85, .38, '#f4f3ef');
  bx(g, -7.0, 0, .16, 4.1, 2.25, .14, '#f6f6f4');
  for (let x = -8.8; x <= -5.2; x += .35) bx(g, x, .08, .08, .04, 2.1, .04, '#dcdad3');
  putLogo(-7.0, 1.35, .06, 2.7, .66, Math.PI);
  bx(g, -7.0, 2.25, 1.6, 4.3, .85, 3.0, '#1e1c1a');
  bx(g, -8.9, 2.25, .22, .65, 1.0, .2, '#9aa1a8');
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, .1, 5.2), lam({ color: 0x8e5d45 }));
  shedRoof.position.set(-7.0, 3.28, 2.5); shedRoof.rotation.x = -.12; g.add(shedRoof);
  flat.rect(x1 - 9.2, z0 - 3.36, x1 - 4.8, z0 + .2, .2076, '#c8c2b6');

  // ---- 3) Volumen blanco central sobre Entre Ríos con puerta vidriada vertical y cartel óxido arriba (z = 9.2..15.2, gym_1 & gym_2) ----
  bx(g, -5.2, 0, 12.2, 10.4, 3.58, 6.0, '#f2f1ed');
  bx(g, -.1, 3.55, 12.2, .36, .14, 6.04, '#e4e2dc');
  bx(g, .02, 0, 12.2, .08, .22, 6.0, '#727578');
  // Ventanal/puerta vidriada con marco aluminio, banner negro vertical izquierdo ("Pilates Gym") y franjas esmeriladas derechas
  bx(g, .03, .10, 12.25, .08, 2.38, 1.98, '#c8ccd0');
  bx(g, .06, .16, 11.78, .05, 2.24, .92, '#4a545e');               // hoja norte vidriada
  for (let y = .35; y <= 2.15; y += .22) bx(g, .09, y, 11.78, .02, .08, .84, '#b6bcc2');   // franjas esmeriladas
  { const bm = new THREE.Mesh(new THREE.PlaneGeometry(.88, 2.22), doorBannerMat);
    bm.position.set(.095, 1.28, 12.72); bm.rotation.y = Math.PI / 2; g.add(bm); }
  bx(g, .09, .14, 12.25, .04, 2.28, .06, '#d8dce0');               // parante central
  putLogo(.08, 2.86, 12.25, 2.75, .64, Math.PI / 2, logoRustMat);  // logo terracota/óxido sobre la puerta

  // ---- 4) Volumen sur salmón/blanco con frontón curvo, vidriera con afiches y guirnalda verde (z = 15.2..23.0, gym_2 & gym_3) ----
  const SALMON = '#d89a86', WH = '#f2f1ed';
  bx(g, -5.6, 0, 19.1, 11.2, 3.85, 7.8, SALMON);
  bx(g, .03, 0, 19.1, .10, 1.72, 7.8, WH);                         // faja baja blanca (llega casi a mitad de altura, gym_2)
  // Frontón curvo salmón (arco rebajado suave)
  for (let k = -7; k <= 7; k++) {
    const u = k / 7.5, dz = u * 3.8, ah = Math.sqrt(Math.max(0, 1 - u * u)) * 1.12;
    bx(g, -.18, 3.85, 19.1 + dz, .36, ah, .56, SALMON);
    bx(g, -.14, 3.85 + ah, 19.1 + dz, .40, .10, .58, '#c68874');
  }
  // Vidriera triple 3×2 con afiches fitness y guirnalda verde arriba (gym_1 & gym_2)
  bx(g, .05, .08, 18.85, .08, 2.24, 2.66, WH);
  { const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.50, 2.08), posterMat);
    pm.position.set(.105, 1.20, 18.85); pm.rotation.y = Math.PI / 2; g.add(pm); }
  for (const dz of [-.84, .84]) bx(g, .115, .10, 18.85 + dz, .04, 2.18, .07, WH);
  bx(g, .115, 1.18, 18.85, .04, .07, 2.58, WH);
  bx(g, .12, 2.18, 18.85, .08, .18, 2.68, '#3f6a32');              // guirnalda verde sobre el dintel
  // Techo de chapa a dos aguas detrás del frontón
  gableIn(g, -5.8, 3.85, 16.4, 10.8, 1.35, 13.4, '#8b634e', 0);
  // Bicicletero negro en la vereda junto a la puerta (gym_1 & gym_2)
  for (let k = 0; k < 5; k++) poleIn(g, [.45, 0, 14.2 + k * .30], [.45, .36, 14.2 + k * .30], .02, '#22252a');
  poleIn(g, [.28, .05, 14.1], [.28, .05, 15.5], .025, '#22252a');
  poleIn(g, [.62, .05, 14.1], [.62, .05, 15.5], .025, '#22252a');

  // Vereda limpia sin Z-fighting (pasto verde siguiendo el arco NE del cordón amarillo + vereda de cemento con ochava)
  {
    const arcNE = [];
    for (let k = 0; k <= 8; k++) {
      const a = (k / 8) * (Math.PI / 2);                           // de (90.0, 54.64) a (92.86, 57.5)
      arcNE.push([x1 + .5 + Math.sin(a) * 2.86, z0 - .5 - Math.cos(a) * 2.86]);
    }
    fillPoly([[x1 - 4.8, z0 - 3.36], ...arcNE, [x1 + 3.36, z0 + 23.0], [x1 + 1.65, z0 + 23.0], [x1 + 1.65, z0 + CH], [x1 - CH, z0 - 1.65], [x1 - 4.8, z0 - 1.65]], .2052, '#6f9a47');
  }
  flat.rect(x1 - .08, z0 + CH, x1 + 1.65, z0 + 23.0, .2076, '#c2bbb0');
  flat.rect(x1 - 4.8, z0 - 1.65, x1 - CH, z0 + .08, .2076, '#c2bbb0');
  fillPoly([[x1 - CH, z0 + .08], [x1 + .08, z0 + CH], [x1 + 1.65, z0 + CH], [x1 + 1.65, z0 - 1.65], [x1 - CH, z0 - 1.65]], .2076, '#c2bbb0');
  // Árbol grande en la vereda frente al límite blanco/salmón + arbolito en la esquina de La Rioja (gym_1 & gym_2)
  trunks.add(x1 + 2.45, 0, z0 + 15.3, .28, 3.3, .28, 0, '#5a4938');
  crowns.add(x1 + 2.45, 4.9, z0 + 15.3, 2.15, 1.85, 2.15, .4, '#4e7934');
  crowns.add(x1 + 2.1, 5.5, z0 + 15.9, 1.35, 1.25, 1.35, 1.8, '#5c873c');
  addCol(x1 + 2.25, z0 + 15.1, x1 + 2.65, z0 + 15.5);
  trunks.add(x1 + .55, 0, z0 - 2.35, .17, 2.3, .17, 0, '#5a4938');
  crowns.add(x1 + .55, 3.3, z0 - 2.35, 1.25, 1.05, 1.25, 2.1, '#588238');
  addCol(x1 + .40, z0 - 2.50, x1 + .70, z0 - 2.20);

  colLocal(g, -9.5, 0, .3, 23.0, '#d89a86');
  mapLabels.push([x1 - 5, z0 + 12, 'Pilates Gym']);
}

// "Diablito Bar" (esquina de Jujuy 781 y Av. Centenario 768 — esquina NO de la manzana (5,5), con mesas, banquetas y lucecitas afuera)
{
  const [x0, z0] = inner(5, 5);   // x0 = 13.5 (sobre Av. Centenario, mira al -x), z0 = -137.0 (sobre Jujuy, mira al -z)
  // Vereda amplia de baldosas rojizas/terracota en toda la esquina y ochava (sin superposición en la esquina ni hueco en la puerta)
  flat.rect(x0 - 3.8, z0 - 2.6, x0 + 21.5, z0 + 2.2, .204, '#b8826e');
  flat.rect(x0 - 3.8, z0 + 2.2, x0 + 2.2, z0 + 15.5, .204, '#b8826e');
  flat.tri([x0 + 2.2, z0 + 2.2], [x0 + 5.3, z0 + 2.2], [x0 + 2.2, z0 + 5.3], .204, '#b8826e');
  const g = group(x0 + 1.4, z0 + 1.4);   // (0,0) = esquina NO del edificio; +x = este por Jujuy, +z = sur por Av. Centenario
  const CH = 3.8, BRICK = '#b86b52', BRICK_D = '#944e38', WH = '#f0ede5', ROOF_R = '#b9483e';
  const foot = [[CH, 0], [12.2, 0], [12.2, 12.6], [0, 12.6], [0, CH]];
  const extrudeIn = (poly, y0, h, col) => {
    const sh = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, lam({ color: col })); m.position.y = y0; m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  // Planta baja de ladrillo visto, faja superior blanca y cornisa antigua escalonada de ladrillo
  extrudeIn(offsetPoly(foot, .06), 0, .35, BRICK_D);
  extrudeIn(foot, .35, 2.45, BRICK);
  extrudeIn(foot, 2.8, 1.55, WH);
  extrudeIn(offsetPoly(foot, .14), 4.35, .22, BRICK);
  extrudeIn(offsetPoly(foot, .24), 4.57, .24, BRICK_D);
  extrudeIn(offsetPoly(foot, .12), 4.81, .22, BRICK);
  extrudeIn(offsetPoly(foot, -.2), 5.03, .1, '#7a756c');
  // Alero perimetral continuo de chapa roja inclinada envolviendo Jujuy, la ochava y Av. Centenario
  g.add(frustumMesh(offsetPoly(foot, 1.45), offsetPoly(foot, .04), 2.15, .72, ROOF_R));
  // Pilares blancos en los extremos de la ochava
  for (const [px, pz] of [[CH, -.06], [-.06, CH]]) bx(g, px, 0, pz, .32, 4.35, .32, WH);

  // Puerta en la ochava con reja, aire acondicionado arriba y cartel de "DIABLITO BAR"
  const och = group(0, 0); g.add(och); och.position.set(CH / 2, 0, CH / 2); och.rotation.y = -Math.PI * 3 / 4;
  bx(och, 0, 0, .05, 1.5, 2.18, .12, '#3b261c');
  for (let k = -2; k <= 2; k++) bx(och, k * .28, .05, .13, .04, 2.1, .04, '#d8d2c8');
  for (const y of [.55, 1.1, 1.65]) bx(och, 0, y, .13, 1.35, .04, .04, '#d8d2c8');
  // Aire acondicionado split blanco sobre el alero de la ochava
  bx(och, 0, 3.1, .18, .85, .52, .34, '#f4f4f2');
  cylIn(och, -.15, 3.36, .36, .18, .04, '#2a2e33', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
  // Un solo cartel de Diablito Bar en la ochava
  signIn(och, 'DIABLITO BAR', 0, 3.92, .16, 3.4, .58, '#1b1212', '#ffcf38');

  // Ventanas con rejas y maceteros sobre Jujuy (z = 0) y sobre Av. Centenario (x = 0)
  const barWin = (wx, wz, alongX) => {
    const sx = alongX ? 1.55 : .12, sz = alongX ? .12 : 1.55;
    bx(g, wx, .85, wz, sx, 1.25, sz, '#241e1c');
    bx(g, wx, .72, wz + (alongX ? -.12 : 0), alongX ? 1.7 : .24, .14, alongX ? .24 : 1.7, BRICK_D);
    for (let k = -2; k <= 2; k++){
      const ox = alongX ? k * .3 : -.08, oz = alongX ? -.08 : k * .3;
      bx(g, wx + ox, .85, wz + oz, .04, 1.25, .04, '#cfc9be');
    }
  };
  barWin(5.8, -.04, true);  barWin(9.3, -.04, true);     // 2 ventanas sobre Jujuy
  barWin(-.04, 5.8, false); barWin(-.04, 9.4, false);    // 2 ventanas sobre Av. Centenario

  // Extensión blanca hacia el este sobre Jujuy con alero verde menta y columnas finas (termina en x = 31.5 donde empalma con J5 en brunet_norte_cent_er.js)
  bx(g, 14.4, 0, 5.5, 4.4, 4.4, 11.0, WH);
  bx(g, 14.4, 4.4, 5.5, 4.6, .45, 11.2, BRICK);
  bx(g, 14.8, 0, -.05, 2.2, 2.3, .12, '#d8ceb8');        // puerta doble beige
  bx(g, 12.9, 0, -.05, .95, 2.2, .12, '#3a4a3e');
  // Alero verde menta sobre la vereda de Jujuy con 2 caños de soporte
  bx(g, 14.5, 2.42, -1.55, 4.4, .22, 3.1, '#8fb49c');
  for (const px of [12.5, 16.5]) poleIn(g, [px, 0, -2.95], [px, 2.42, -2.95], .045, '#5e7e68');

  // Rejitas bajas negras (corralitos) en el borde de la vereda junto al cordón (Fotos 1 y 2)
  const lowRail = (ax, az, bx2, bz) => {
    poleIn(g, [ax, 0, az], [ax, .75, az], .03, '#22252a'); poleIn(g, [bx2, 0, bz], [bx2, .75, bz], .03, '#22252a');
    poleIn(g, [ax, .75, az], [bx2, .75, bz], .025, '#22252a'); poleIn(g, [ax, .18, az], [bx2, .18, bz], .02, '#22252a');
  };
  lowRail(3.2, -3.1, 7.6, -3.1); lowRail(-3.2, 4.5, -3.2, 8.6);

  // ---- Mesas y banquetas de bar afuera (sobre la vereda de la ochava, Jujuy y Av. Centenario) ----
  const addBarTable = (tx, tz) => {
    // Mesa de bar con pata central negra, tapa de madera y vasitos/botella encima
    poleIn(g, [tx, .2, tz], [tx, .92, tz], .05, '#22252a');
    bx(g, tx, .2, tz, .48, .04, .48, '#22252a');
    cylIn(g, tx, .94, tz, .48, .05, '#7c4c2b');
    cylIn(g, tx - .12, 1.06, tz + .08, .045, .18, '#2e6b34');        // botella
    cylIn(g, tx + .14, 1.02, tz - .06, .04, .1, '#f5d46b');          // vaso de cerveza
    cylIn(g, tx + .04, 1.02, tz + .16, .04, .1, '#f5d46b');
    // 4 banquetas altas (taburetes) alrededor de cada mesa
    for (const [dx, dz] of [[-.68, 0], [.68, 0], [0, -.68], [0, .68]]){
      const sx = tx + dx, sz = tz + dz;
      for (const [lx, lz] of [[-.11, -.11], [.11, -.11], [-.11, .11], [.11, .11]])
        poleIn(g, [sx + lx, .2, sz + lz], [sx + lx * .8, .66, sz + lz * .8], .02, '#22252a');
      cylIn(g, sx, .68, sz, .18, .045, '#8c5834');
    }
    addCol(x0 + 1.4 + tx - .85, z0 + 1.4 + tz - .85, x0 + 1.4 + tx + .85, z0 + 1.4 + tz + .85);
  };
  // Mesas distribuidas sobre las veredas laterales (dejando libre la esquina de la ochava)
  for (const [tx, tz] of [
    [5.2, -1.8], [8.8, -1.8],                                          // vereda sobre Jujuy
    [-2.1, 5.2], [-2.1, 8.6], [-2.1, 11.6]                             // vereda ancha sobre Av. Centenario
  ]) addBarTable(tx, tz);

  // ---- Guirnaldas de lucecitas cálidas colgando sobre las mesas de afuera (material cálido propio, separado de los faroles LED fríos) ----
  const posts = [[3.8, -3.1], [7.2, -3.1], [10.6, -3.1], [-3.4, 3.8], [-3.4, 7.6], [-3.4, 11.8]];
  for (const [px, pz] of posts) poleIn(g, [px, .2, pz], [px, 3.05, pz], .035, '#22252a');
  const warmBulbGeo = new THREE.SphereGeometry(.075, 8, 6);
  const warmBulbMatA = lam({ color: 0xffe49e, emissive: 0xffb347, emissiveIntensity: .65 });
  const warmBulbMatB = lam({ color: 0xffca72, emissive: 0xff9429, emissiveIntensity: .65 });
  (ctx.warmBulbMats = ctx.warmBulbMats || []).push(warmBulbMatA, warmBulbMatB);
  const stringLights = (ax, ay, az, bx2, by, bz, n = 9) => {
    const pts = [];
    for (let k = 0; k <= n; k++){
      const t = k / n, sag = Math.sin(t * Math.PI) * .32;
      const lx = ax + (bx2 - ax) * t, ly = ay + (by - ay) * t - sag, lz = az + (bz - az) * t;
      pts.push([lx, ly, lz]);
      if (k > 0 && k < n){
        // Foquito cálido colgante (amarillo-ámbar propio que no se vuelve celeste de noche)
        const b = new THREE.Mesh(warmBulbGeo, k % 2 === 0 ? warmBulbMatA : warmBulbMatB);
        b.position.set(lx, ly - .06, lz);
        g.add(b);
      }
    }
    for (let k = 0; k < pts.length - 1; k++) poleIn(g, pts[k], pts[k + 1], .012, '#22252a');
  };
  // Tiras de lucecitas sobre las mesas de Jujuy y Av. Centenario
  stringLights(3.8, 2.85, -.3, 3.8, 3.0, -3.1, 7);
  stringLights(7.2, 2.85, -.3, 7.2, 3.0, -3.1, 7);
  stringLights(10.6, 2.85, -.3, 10.6, 3.0, -3.1, 7);
  stringLights(3.8, 3.0, -3.1, 7.2, 3.0, -3.1, 8);
  stringLights(7.2, 3.0, -3.1, 10.6, 3.0, -3.1, 8);
  stringLights(-.3, 2.85, 3.8, -3.4, 3.0, 3.8, 7);
  stringLights(-.3, 2.85, 7.6, -3.4, 3.0, 7.6, 7);
  stringLights(-.3, 2.85, 11.6, -3.4, 3.0, 11.8, 7);
  stringLights(-3.4, 3.0, 3.8, -3.4, 3.0, 7.6, 8);
  stringLights(-3.4, 3.0, 7.6, -3.4, 3.0, 11.8, 8);
  // Luces cálidas puntuales ámbar iluminando las mesas del bar (se intensifican al anochecer)
  ctx.warmLights = ctx.warmLights || [];
  for (const [lx, ly, lz] of [[x0 + 7.2, 3.1, z0 - .6], [x0 - .2, 3.1, z0 + .2], [x0 - .8, 3.1, z0 + 8.6]]){
    const bl = new THREE.PointLight(0xffa93d, .45, 22, 1.35);
    bl.position.set(lx, ly, lz);
    scene.add(bl);
    ctx.warmLights.push(bl);
  }

  // Colisión en L + pared exacta de la ochava en OBB (deja libre el triángulo frente a la puerta de Diablito Bar)
  colLocal(g, CH, 0, 20.6, 12.6, '#b86b52');
  colLocal(g, 0, CH, CH, 12.6, null);
  addColOBB(x0 + 1.4 + CH / 2, z0 + 1.4 + CH / 2, CH * Math.SQRT1_2, 0.22, -Math.PI * 3 / 4);
  mapLabels.push([x0 + 7, z0 + 6, 'Diablito Bar']);
}

// =========================================================================
// Av. Centenario lado este, de Diablito Bar hacia la esquina de Dr. Brunet (fotos de Street View del usuario, en orden):
// 1 local viejo con parapeto de hormigón con relieves, alerito de tejas, persiana blanca y cortina metálica oxidada ·
// 2 casa con galería de techo de tejas, pilares de ladrillo y pared naranja · 3 casa blanca con ladrillo, puerta de vidrio y terraza
// con paneles blancos · 4 casa beige baja con cornisa, galería con persianas y portón de chapa oxidada con enredadera ·
// 5 casona verde y blanca con local vidriado, toldo gris, ojo de buey y zócalo de laja · 6 casa vieja blanca con molduras,
// tramo gris con reja de rombos, puerta roja y cochera · 7 casita blanca con porche hundido ·
// 8 esquina con ochava: toldo verde sobre postes, ventanas con reja de rombos y frente largo sobre Dr. Brunet; cartel de la esquina.
// =========================================================================
{
  const XE = 13.5;
  // local: frente en z = 0 sobre la línea municipal, +z = hacia la avenida (-x), +x = hacia Dr. Brunet (+z) = la derecha en las fotos
  const casaE = (z0, z1) => { const zc = (z0 + z1) / 2; return { g: group(XE, zc, -Math.PI / 2), w: z1 - z0, zc, Wd: (lx, lz) => [XE - lz, zc + lx] }; };
  const body = (g, x0, x1, d0, d1, h, col) => { bx(g, (x0 + x1) / 2, 0, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, col); colLocal(g, x0, -d1, x1, -d0, col); };
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const romboTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const rombos = (g, x, y0, z, w, h, col) => {   // ventana con reja de rombos (textura recortada al marco)
    bx(g, x, y0, z, w, h, .03, '#3b4a55');
    const t = romboTex.clone(); t.needsUpdate = true; t.repeat.set(w / .35, h / .35);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, color: col, transparent: true, alphaTest: .5 })); m.position.set(x, y0 + h / 2, z + .04); g.add(m);
    bx(g, x, y0 - .06, z + .02, w + .14, .08, .08, col); bx(g, x, y0 + h - .02, z + .02, w + .14, .08, .08, col); for (const s of [-1, 1]) bx(g, x + s * (w / 2 + .03), y0, z + .02, .08, h, .08, col);
  };
  const ventana = (g, x, y0, z, w, h, marco = '#e6e3dc', rej = null) => { bx(g, x, y0 - .07, z + .02, w + .18, h + .14, .06, marco); bx(g, x, y0, z + .04, w, h, .04, '#3b4a55'); if (rej) rejaV(g, x, y0, z + .1, w, h, rej); };
  const persiana = (g, x, y0, z, w, h, col = '#dcd4c2', lin = '#c2b9a4') => { bx(g, x, y0 - .07, z + .02, w + .16, h + .14, .06, '#e6e3dc'); bx(g, x, y0, z + .05, w, h, .04, col); for (let y = y0 + .1; y < y0 + h - .05; y += .11) bx(g, x, y, z + .075, w, .02, .01, lin); };
  const puerta = (g, x, z, w, h, col) => { bx(g, x, 0, z + .02, w + .14, h + .07, .06, '#e6e3dc'); bx(g, x, 0, z + .05, w, h, .06, col); bx(g, x + w * .33, h * .45, z + .1, .06, .06, .06, '#c9a227'); };
  const pasto = (za, zb, col = '#7d8a4a') => flat.rect(9, za, 10.6, zb, .205, col);   // franja de tierra/pasto junto al cordón
  const arbol = (z, s = 1) => addTree(9.8, z, s, false, ['#3f6b2a', '#4b7a30', '#557f35', '#6d843a']);
  const LADR = '#b5603a', MANCHA = '#cfc9bb';

  // 1) local viejo: parapeto de hormigón con relieves geométricos, alerito de tejas, persiana blanca, cortina metálica oxidada, puerta con vidrio
  { const { g, w, zc } = casaE(-123, -114.4);   // w = 8.6 · local -4.3..4.3
    body(g, -w / 2, w / 2, 0, 12, 3.1, '#e9e6de');
    bx(g, 0, 0, .03, w, .5, .06, LADR); bx(g, -4.1, 0, .04, .4, 3.0, .08, '#9a5a40'); bx(g, 4.0, 0, .04, .6, 3.0, .08, LADR);
    boxIn(g, 0, 3.05, .25, w + .2, .1, .6, '#b5483a', -.3);                                          // alerito de tejas
    bx(g, -.3, 3.1, -.1, 7.8, 1.9, .3, '#b9b5aa');                                                   // parapeto de hormigón
    for (const x of [-3.6, -2.0, -.3, 1.4, 3.0]) bx(g, x, 3.1, .07, .25, 1.9, .06, '#a7a397');
    for (const x of [-1.15, 2.2]) boxIn(g, x, 4.05, .07, .7, .7, .05, '#a7a397', 0, Math.PI / 4);   // rombos en relieve
    bx(g, -.3, 2.3, .02, 7.4, .6, .04, '#f2f1ec');
    persiana(g, -2.6, .7, 0, 1.6, 1.4, '#f2f1ec', '#d9d6cf');
    bx(g, .3, .05, .04, 2.9, 2.6, .06, '#8a6a52'); for (let y = .15; y < 2.6; y += .13) bx(g, .3, y, .08, 2.9, .03, .02, '#6f5340');   // cortina metálica oxidada
    puerta(g, 2.75, 0, .8, 2.2, '#f2f2ee'); bx(g, 2.75, .9, .1, .5, 1.1, .02, '#3b4a55');
    for (const [x, y, ww, hh] of [[-3.2, 1.9, .8, .6], [1.9, .6, .5, 1.2], [-1.2, .5, .6, .4]]) bx(g, x, y, .06, ww, hh, .02, MANCHA);
    pasto(-123, -114.4, '#8f7a5a'); arbol(zc + 2.8, 1.0);
  }
  // 2) casa con galería: techo de tejas a un agua sobre la galería, pilares y murito de ladrillo, pared naranja, puerta de madera
  { const { g, w, zc } = casaE(-114.4, -106.4);   // w = 8
    body(g, -w / 2, w / 2, 2.6, 12, 3.3, '#e89a3c');
    boxIn(g, 0, 3.0, -1.3, w + .3, .14, 3.0, '#b5483a', -.32);                                       // techo de tejas de la galería
    for (let k = 0; k < 18; k++) boxIn(g, -w / 2 + .2 + k * w / 18, 3.08, -1.3, .07, .1, 3.0, '#9a3a2e', -.32);
    for (const x of [-3.85, -1.2, 1.5, 3.85]) bx(g, x, 0, -.2, .45, 2.75, .45, LADR);
    bx(g, 2.7, 0, -.2, 2.3, .55, .3, LADR); bx(g, -2.5, 0, -.2, 2.2, .55, .3, LADR);
    puerta(g, -2.5, -2.6, .9, 2.2, '#7a4a30');
    bx(g, 1.3, .9, -2.56, 1.8, 1.3, .05, '#e9dcc8'); bx(g, 1.3, .85, -2.53, 2.0, .06, .06, '#7a4a30');   // ventana con cortinas
    bx(g, .6, 0, -1.6, 1.6, .45, .45, '#7a5a3a');                                                    // banco
    for (const x of [2.4, -.4]) { cylIn(g, x, .2, -1.0, .2, .4, '#b5603a'); }
    rectAt(g, -w / 2, 0, w / 2, -2.6, '#b8826e');
    colLocal(g, -4.1, -.45, -3.6, 0, null); colLocal(g, 3.6, -.45, 4.1, 0, null);
    pasto(-114.4, -106.4, '#8f7a5a');
  }
  // 3) casa blanca con base y fajas de ladrillo, ventana, puerta de vidrio de aluminio y terraza arriba con paneles blancos
  { const { g, w, zc } = casaE(-106.4, -99.4);   // w = 7
    body(g, -w / 2, w / 2, 0, 12, 3.2, '#f0eee8');
    bx(g, 0, 0, .03, w, .9, .06, LADR); bx(g, 0, 2.75, .03, w, .45, .06, LADR);
    ventana(g, -1.7, 1.0, 0, 1.4, 1.4); bx(g, -.1, 2.2, .2, .8, .5, .3, '#efefec');
    bx(g, 1.7, 0, .03, 1.9, 2.4, .05, '#d9dcdf'); for (const x of [1.0, 1.7, 2.4]) bx(g, x, 0, .07, .05, 2.4, .03, '#b9bec2'); bx(g, 1.7, 1.9, .07, 1.9, .04, .03, '#b9bec2');
    bx(g, 1.7, 0, .3, 2.1, .18, .5, '#c9c6bd');                                                      // escalón
    for (const x of [-2.4, -.8, .8, 2.4]) bx(g, x, 3.2, -.05, 1.5, 1.05, .05, '#f4f4f2');            // paneles blancos de la terraza
    bx(g, 0, 3.2, -.05, w, .1, .1, '#e2dfd8');
    bx(g, .5, 3.2, -6.5, 6, 3.0, 7, '#c9764a'); bx(g, .5, 6.2, -6.5, 6.2, .14, 7.2, '#e2dfd8');      // planta alta de ladrillo naranja, retirada
    bx(g, -1.6, 4.2, -2.98, 1.2, 1.1, .05, '#3b4a55');
    pasto(-106.4, -99.4, '#8f7a5a'); arbol(zc + .6, 1.05);
  }
  // 4) casa beige baja con cornisa de hormigón, ventana con persiana de madera, galería hundida, puerta de vidrio y portón de chapa oxidada
  { const { g, w, zc } = casaE(-99.4, -89.4);   // w = 10 · local -5..5
    const BE = '#e6dcc6';
    body(g, -w / 2, -2.3, 0, 12, 3.1, BE); body(g, -2.3, .4, 1.6, 12, 3.1, '#e9dfc9'); body(g, .4, 2.2, 0, 12, 3.1, BE);
    bx(g, -1.4, 2.85, -.3, 7.4, .28, .9, '#cdbf9e');                                                 // cornisa de hormigón
    persiana(g, -3.7, .85, 0, 1.8, 1.3, '#9a6a45', '#7a4f30');
    persiana(g, -.95, .85, -1.6, 1.5, 1.2, '#9a6a45', '#7a4f30'); bx(g, -.95, 2.25, -1.52, .7, .4, .25, '#efefec');
    rectAt(g, -2.3, 0, .4, -1.6, '#cfc6b4');
    puerta(g, 1.25, 0, .85, 2.2, '#e9e9e6'); bx(g, 1.25, .2, .1, .55, 1.8, .02, '#3b4a55'); bx(g, .7, 2.0, .06, .2, .2, .05, '#e9e9e6');
    bx(g, 3.6, 0, -.1, 2.8, 2.2, .08, '#a06a48'); for (let x = 2.4; x < 5; x += .3) bx(g, x, 0, -.04, .04, 2.2, .03, '#8a5638');   // portón de chapa oxidada
    bx(g, 3.6, 1.1, -.04, 2.8, .05, .04, '#7a4a30'); colLocal(g, 2.2, -.2, w / 2, 0, null);
    bx(g, 4.85, 0, -6, .3, 3.6, 12, '#e8e8e0');                                                      // pared lateral de la casona (con enredadera)
    for (let k = 0; k < 14; k++) crowns.add(XE + .2 + (k % 4) * .9, R(2.4, 3.6), zc + 4.65, .7, .6, .35, R(0, 6), pick(['#3f6b2a', '#4c7a30', '#55803a']));   // enredadera asomando sobre el portón
    pasto(-99.4, -89.4, '#6f8f45'); arbol(zc - .5, 1.05);
  }
  // 5) casona verde y blanca: local vidriado con toldo gris y ojo de buey, puertas de madera verdosa, molduras verdes y zócalo de laja
  { const { g, w, zc } = casaE(-89.4, -76.4);   // w = 13 · local -6.5..6.5
    const VE = '#7ccf6a', BL = '#eef0e8', LAJA = '#a89880';
    body(g, -w / 2, w / 2, 0, 12, 4.2, BL);
    bx(g, 0, 3.85, .04, w, .35, .1, VE); bx(g, 0, 4.2, -.05, w + .1, .12, .3, '#5fb04f');
    for (const x of [-6.35, -3.0, 1.0, 6.35]) bx(g, x, .6, .04, .3, 3.25, .1, VE);
    bx(g, 0, 0, .05, w, .6, .08, LAJA); for (let x = -6.2; x < 6.4; x += .55) bx(g, x, R(.05, .4), .1, R(.3, .5), .18, .02, pick(['#8f8070', '#b9aa92', '#9c8d78']));
    bx(g, -4.65, 2.6, .04, 3.0, .7, .06, VE);                                                       // paño verde sobre el local
    bx(g, -4.65, .6, .04, 2.6, 2.0, .06, '#2e3a44'); for (const x of [-5.5, -4.65, -3.8]) bx(g, x, .6, .08, .04, 2.0, .03, '#9aa3aa');   // vidriera
    boxIn(g, -4.65, 2.55, .45, 3.0, .06, .9, '#b9bec2', -.35);                                       // toldo gris
    cylIn(g, -4.65, 3.4, .08, .32, .08, VE, Math.PI / 2).rotation.set(Math.PI / 2, 0, 0); cylIn(g, -4.65, 3.4, .12, .22, .04, '#2e3a44', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);   // ojo de buey
    bx(g, -6.0, .8, .12, .55, .45, .25, '#efefec');                                                  // aire acondicionado
    puerta(g, -1.6, 0, 1.0, 2.6, '#7f8f7a');
    puerta(g, 2.3, 0, 1.0, 2.6, '#4f8f6a'); bx(g, 2.3, 2.75, .06, 1.4, .3, .08, VE);
    persiana(g, 4.2, 1.0, 0, 1.0, 1.6, '#f2f2ee', '#d9d6cf'); bx(g, 4.2, 2.75, .06, 1.4, .3, .08, VE);
    puerta(g, 5.6, 0, .85, 2.6, '#4f8f6a');
    for (const x of [1.6, 4.95]) { bx(g, x, 2.1, .1, .14, .25, .14, '#3a3a3a'); }                   // faroles
    pasto(-89.4, -76.4, '#8f7a5a'); arbol(zc - 2.5, 1.1); arbol(zc + 4.2, 1.05);
    { const [x, z] = [10.2, zc + .8]; const cg = group(x, z); poleIn(cg, [0, 0, 0], [0, .7, 0], .03, '#3a3a3a'); bx(cg, 0, .7, 0, .9, .5, .5, '#4a5a4a'); addCol(x - .1, z - .1, x + .1, z + .1); }   // cesto
  }
  // 6) casa vieja blanca con molduras y relieves arriba, ventana con persiana y reja, tramo gris con reja de rombos, puerta roja y cochera
  { const { g, w, zc } = casaE(-76.4, -65.4);   // w = 11 · local -5.5..5.5
    body(g, -w / 2, w / 2, 0, 12, 4.0, '#f0efea');
    bx(g, -.5, .05, .04, 3.0, 3.6, .05, '#c9c7c4');                                                  // tramo gris
    bx(g, 0, 3.55, .06, w, .12, .12, '#dcd9d2'); bx(g, 0, 3.95, .03, w + .1, .15, .2, '#dcd9d2');
    for (const x of [-4, -1.5, 1.5, 4]) bx(g, x, 3.0, .06, 1.6, .18, .08, '#d6d3cc');                // relieves alargados
    bx(g, 0, 0, .05, w, .5, .07, '#b5a38a');
    persiana(g, -4.3, .9, 0, 1.3, 1.4, '#f2f2ee', '#d9d6cf'); rejaV(g, -4.3, .9, .12, 1.3, 1.4, '#6a6a6a');
    puerta(g, -3.0, 0, .8, 2.3, '#e9e6de');
    rombos(g, -.5, .8, .03, 1.6, 1.5, '#5a5a5a');
    ventana(g, 1.8, 1.0, 0, 1.0, 1.3, '#e6e3dc', '#5a5a5a');
    puerta(g, 3.0, 0, .8, 2.2, '#b03a2a');
    bx(g, 4.55, 0, .04, 1.8, 2.3, .06, '#c8cccf'); bx(g, 4.55, 0, .08, .04, 2.3, .02, '#a9adb0'); for (const x of [4.1, 5.0]) bx(g, x, 1.6, .08, .5, .25, .02, '#3b4a55');
    for (const [x, y, ww, hh] of [[-2.2, .6, .7, .9], [.9, 2.4, 1.1, .4], [3.8, .5, .5, .7]]) bx(g, x, y, .06, ww, hh, .02, MANCHA);
    pasto(-76.4, -65.4, '#6f8f45'); arbol(zc - 3.4, 1.0); arbol(zc + 3.0, 1.05);
  }
  // 7) casita blanca baja con cornisa, ventana con reja y porche hundido con puerta de madera y ventana con persiana
  { const { g, w, zc } = casaE(-65.4, -60.4);   // w = 5 · local -2.5..2.5
    body(g, -w / 2, -.1, 0, 6, 3.4, '#f0eee8'); body(g, -.1, w / 2, 1.8, 6, 3.4, '#e9d9b8');
    bx(g, 0, 3.15, -.2, w + .1, .2, .7, '#dcd9d2');
    ventana(g, -1.3, 1.0, 0, 1.3, 1.25, '#e6e3dc', '#3a3a3a');
    puerta(g, .55, -1.8, .85, 2.2, '#7a4a30'); persiana(g, 1.8, 1.0, -1.8, 1.0, 1.1);
    bx(g, 1.2, 0, -.1, 2.6, .7, .2, '#f0eee8'); rectAt(g, -.1, 0, w / 2, -1.8, '#cfc6b4');
    colLocal(g, -.1, -.3, w / 2, 0, null);
  }
  // 8) esquina con ochava: casa crema manchada, toldo verde sobre postes, ventanas con reja de rombos y frente real sobre Dr. Brunet (cuadra_1, x = 13.5..28.5)
  {
    const ZB = -55.5, CR = '#d8ccc2', H = 4.35;
    const foot = [[13.5, -60.4], [13.5, -58], [16, ZB], [28.5, ZB], [28.5, -64.5], [19.5, -64.5], [19.5, -60.4]];
    extrudePoly(foot, 0, H, CR); extrudePoly(foot, H, .14, '#c8bcb2');
    addCol(13.5, -60.4, 19.5, -58); addCol(14.7, -58.6, 28.5, ZB); addCol(19.5, -64.5, 28.5, -58); mapRects.push([13.5, -64.5, 28.5, ZB, CR]);
    bx(group(0, 0), 15.2, H + .14, -59.5, 1.2, .7, 1.0, CR);
    // frente a la avenida (2,4 m): puerta con reja blanca y ventana con reja de rombos
    { const g = group(XE, -59.2, -Math.PI / 2);
      puerta(g, -.6, 0, .85, 2.2, '#efefea'); rejaV(g, -.6, 0, .1, .85, 2.2, '#f4f4f2', .1);
      rombos(g, .55, .9, .02, .8, 1.2, '#7a4a30');
      for (const [x, y, ww, hh] of [[.2, .1, .9, .7], [-1, 1.8, .5, .5]]) bx(g, x, y, .03, ww, hh, .02, '#c4b8ae'); }
    // ochava con ventana grande con reja de rombos
    { const g = group(14.75, -56.75, -Math.PI / 4); rombos(g, 0, .7, .03, 1.7, 1.6, '#7a4a30'); bx(g, .7, 0, .03, .6, .6, .02, '#c4b8ae'); }
    // frente sobre Dr. Brunet fiel a cuadra_1 (x = 16.0..28.5, mira al +z): ventana 3 paños, puerta celeste-gris, portón 3 hojas con barras + ventanita alta 4 paños
    { const g = group(0, ZB, 0);
      bx(g, 22.25, 0, .025, 12.5, .45, .04, '#bfb4aa');                                                // zócalo gastado
      // ventana horizontal 3 paños con marco blanco y cortina/reja rojiza (x = 18.8)
      bx(g, 18.8, 1.02, .03, 1.98, 1.08, .06, '#e2dfd8');
      bx(g, 18.8, 1.07, .05, 1.86, .98, .04, '#7d4a3a');
      for (const wx of [18.22, 18.80, 19.38]) bx(g, wx, 1.07, .07, .05, .98, .03, '#e2dfd8');
      // puerta celeste-gris vidriada con dintel saliente (x = 23.6)
      bx(g, 23.6, .04, .03, 1.06, 2.12, .06, '#a8b4bc');
      bx(g, 23.6, .10, .05, .94, 2.02, .04, '#8b99a4');
      bx(g, 23.6, 2.18, .05, 1.24, .08, .08, '#cfc5bc');
      // portón 3 hojas celeste-gris con barrotes verticales arriba y chapa abajo (x = 26.5) + ventanita 4 paños arriba (y = 2.65..3.30)
      bx(g, 26.5, .04, .03, 2.58, 2.16, .06, '#a8b6c0');
      bx(g, 26.5, .72, .05, 2.46, 1.42, .04, '#36424c');
      for (let gx = 25.35; gx <= 27.65; gx += .18) bx(g, gx, .72, .07, .03, 1.42, .03, '#b8c4cc');
      for (const gx of [26.07, 26.93]) bx(g, gx, .06, .07, .05, 2.12, .04, '#92a0aa');
      bx(g, 26.5, 2.22, .05, 2.74, .08, .08, '#cfc5bc');
      bx(g, 26.5, 2.66, .03, .68, .66, .06, '#dedad2');                                                // ventanita cuadrada 4 paños arriba
      bx(g, 26.5, 2.71, .05, .56, .56, .04, '#364048');
      bx(g, 26.5, 2.71, .07, .04, .56, .03, '#dedad2'); bx(g, 26.5, 2.97, .07, .56, .04, .03, '#dedad2');
      bx(g, 26.5, 3.34, .05, .80, .07, .07, '#cfc5bc');
      // poste madera en esquina + columna alumbrado oxidada + arbolito vereda (cuadra_1)
      poles.add(16.4, 0, ZB + .55, .15, 7.2, .15, 0, '#6e5c4a');
      poleIn(g, [19.4, 0, 2.6], [19.4, 6.8, 2.6], .065, '#c46c52');
      poleIn(g, [19.4, 6.8, 2.6], [19.4, 7.2, 4.3], .045, '#c46c52');
      trunks.add(22.8, 0, ZB + 2.3, .16, 2.4, .16, 0, '#5a4938');
      crowns.add(22.8, 3.4, ZB + 2.3, 1.25, 1.10, 1.25, 1.1, '#4c7832');
      addCol(22.65, ZB + 2.15, 22.95, ZB + 2.45);
    }
    // toldo verde de chapa sobre postes en la vereda de la avenida (delante del porche de la casita y de la esquina)
    { const g = group(0, 0);
      bx(g, 12.2, 2.75, -60.5, 2.7, .08, 5.6, '#3f8a5a'); for (const z of [-63.2, -60.5, -57.8]) { poleIn(g, [10.95, 0, z], [10.95, 2.75, z], .05, '#2f6b45'); addCol(10.85, z - .1, 11.05, z + .1); }
      poleIn(g, [10.95, 2.75, -63.3], [10.95, 2.75, -57.7], .04, '#2f6b45'); for (const z of [-63.2, -57.8]) poleIn(g, [10.95, 2.4, z], [13.5, 2.4, z], .035, '#2f6b45'); }
    // poste de luz de hormigón en la ochava y cartel de la esquina
    poles.add(12.6, 0, -56.4, .16, 8.5, .16, 0, '#bdb8ac'); addCol(12.45, -56.55, 12.75, -56.25);
    { const sg = group(10.6, -54.3); poleIn(sg, [0, 0, 0], [0, 3.0, 0], .05, '#2a3b6b');
      for (const s of [-1, 1]) signIn(sg, 'Av. Centenario  800 · 700', s * .03, 2.75, 0, 1.4, .3, '#1f3a8a', '#ffffff', s * Math.PI / 2);   // paralelo a la avenida
      for (const s of [-1, 1]) signIn(sg, 'Dr. Brunet', 0, 2.4, s * .03, 1.1, .28, '#1f3a8a', '#ffffff', s > 0 ? 0 : Math.PI);           // paralelo a Dr. Brunet
      addCol(10.5, -54.4, 10.7, -54.2); }
    pasto(-60.4, -55.5, '#6f8f45'); flat.rect(9, -55.5, 12.5, -53.5, .205, '#6f8f45');
  }
  pasto(-65.4, -60.4, '#6f8f45');
  plazaRects.push([13.5, -123, 36, -55.5]);   // sin árboles ni casas al azar en estos lotes
  function rectAt(g, lx0, lz0, lx1, lz1, col){   // piso dentro de un lote (en coordenadas locales del grupo)
    g.updateMatrixWorld(true); const a = new THREE.Vector3(lx0, 0, lz0).applyMatrix4(g.matrixWorld), b = new THREE.Vector3(lx1, 0, lz1).applyMatrix4(g.matrixWorld);
    flat.rect(Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), .06, col);
  }
}

// SAMCo Peyrano (Tucumán 162, al oeste de Esc. Especial 2086)
{
  const g = group(-356, 253.5, Math.PI);
  bx(g, 0, 0, -7, 20, 4.6, 14, '#f5f6f7');
  bx(g, 0, 4.6, -7, 20.2, .55, 14.2, '#2573b8');
  bx(g, 0, 0, .03, 20.1, .5, .1, '#2573b8');
  bx(g, 1.5, 0, .05, 2.4, 2.5, .12, '#2b475c');
  bx(g, 7.2, 2.2, .08, .42, 1.35, .1, '#d62828');
  bx(g, 7.2, 2.66, .08, 1.35, .42, .1, '#d62828');
  for (const wx of [-2, 4]) bx(g, wx, 1.1, .05, 2.0, 1.5, .12, '#2b3c4a');
  signIn(g, 'SAMCo PEYRANO · CENTRO DE SALUD', 0, 4.05, .12, 14, .68, '#ffffff', '#2573b8');
  // Alero
  bx(g, -6, 3.2, 1.1, 6.4, .22, 3.0, '#dce6f0');
  bx(g, -6, 3.25, 2.62, 6.4, .28, .08, '#2573b8');
  for (const px of [-9, -3]) poleIn(g, [px, 0, 2.4], [px, 3.2, 2.4], .08, '#9aa4ad');
  colLocal(g, -10.2, -14.2, 10.2, .3, '#f5f6f7');
  mapLabels.push([-356, 260, 'SAMCo']);
}

// E.E.S.O.P.I. N° 8135 (escuela secundaria, Dr. Brunet lado sur, enfrente de la Biblioteca) y las casas hasta la esquina de Santa Fe
// (fotos de Street View del usuario, en orden hacia la esquina; anchos de las huellas de edificios):
//  · escuela de dos plantas, blanca con textura de piedra, ventanas de marco verde con cortinas, entrada metida con puertas verdes y
//    alerito; en la vereda pasto, caminito de baldosas y barandas verdes con bicicletas
//  · local lila (librería / juguetería) con vidrieras, puerta y vidriera con carteles azules
//  · casa blanca con la planta alta de ladrillo, balcón con baranda, persianas de madera y techo de chapa
//  · portón de chapa blanco y tapial blanco
//  · casa de la esquina: dos plantas, esquina redondeada, zócalo de granito rosado, porch con reja y ventana roja sobre Brunet,
//    tres aberturas angostas sobre Santa Fe
{
  const g = group(0, 0), ZF = -39.5;   // línea municipal de Dr. Brunet (lado sur); el frente mira al -z
  const hsh = k => { const s = Math.sin(k * 57.3 + 9.1) * 43758.5453; return s - Math.floor(s); };
  const reja = (x0, x1, z, y0, h, col = '#2a2626') => { for (let x = x0 + .1; x < x1; x += .14) bx(g, x, y0, z, .03, h, .03, col); bx(g, (x0 + x1) / 2, y0 + h - .04, z, x1 - x0, .05, .05, col); };
  // bicicleta (ruedas en el plano local x-y; largo a lo largo del +x local)
  const ruedaBici = new THREE.TorusGeometry(.33, .025, 6, 18), ruedaBiciMat = lam({ color: 0x1d1d1d });
  const bici = (x, z, ry, col) => {
    const b = group(x, z, ry);
    for (const dx of [-.52, .52]){ const m = new THREE.Mesh(ruedaBici, ruedaBiciMat); m.position.set(dx, .35, 0); b.add(m); }
    poleIn(b, [-.52, .35, 0], [-.05, .78, 0], .02, col); poleIn(b, [-.05, .78, 0], [.42, .82, 0], .02, col); poleIn(b, [.42, .82, 0], [.52, .35, 0], .02, col);
    poleIn(b, [-.52, .35, 0], [.1, .35, 0], .02, col); poleIn(b, [.1, .35, 0], [-.05, .78, 0], .02, col); poleIn(b, [.1, .35, 0], [.42, .82, 0], .02, col);
    bx(b, -.08, .82, 0, .22, .05, .1, '#222222'); poleIn(b, [.42, .82, 0], [.4, .98, 0], .015, '#555555'); bx(b, .4, .98, 0, .05, .03, .5, '#333333');
  };
  const BICI_COLS = ['#2c5aa8', '#c0392b', '#1d1d1d', '#e67e22', '#7f8c8d', '#8e44ad', '#d9d9d9', '#27ae60', '#f1c40f'];

  // ---- vereda de la escuela: pasto, caminito de baldosas y barandas verdes con bicicletas ----
  const X0 = -250, X1 = -231.3, XE = -240.6;   // frente de la escuela y eje de la entrada
  flat.rect(-256, -42.9, X1, ZF, .2062, '#6f9a47');
  flat.rect(XE - 1.5, -43, XE + 1.5, ZF, .2072, '#d7d3c8');
  for (const [a, b] of [[-256, XE - 1.7], [XE + 1.7, X1 - .2]]){
    for (let x = a; x <= b + .01; x += 2.1) bx(g, Math.min(x, b), .2, -42.55, .06, 1.0, .06, '#5f9a4c');
    for (const y of [1.15, .65]) bx(g, (a + b) / 2, y, -42.55, b - a, .05, .05, '#5f9a4c');
    addCol(a, -42.65, b, -42.45);
  }
  [[-254.6, -40.9, .3], [-253.6, -41.2, -.2], [-252.4, -40.7, .1], [-249.6, -41.6, 0], [-248.5, -41.3, .2], [-246.1, -41.4, 0], [-244.9, -41.4, 0],
   [-237.8, -40.6, .5], [-236.4, -41.6, -.1], [-235.1, -40.8, .2], [-233.4, -41.5, .1], [-232.2, -41.0, -.2]].forEach(([x, z, r], k) => bici(x, z, r, BICI_COLS[k % BICI_COLS.length]));

  // ---- escuela: dos plantas, textura de piedra blanca, ventanas verdes, entrada metida ----
  { const H = 7.4, Z1 = -9;
    bx(g, (X0 + X1) / 2, 0, (ZF + Z1) / 2, X1 - X0, H, Z1 - ZF, '#eeebe4');
    bx(g, (X0 + X1) / 2, H, (ZF + Z1) / 2, X1 - X0 + .2, .35, Z1 - ZF + .2, '#e2ded5');
    for (let k = 0; k < 46; k++){ const x = X0 + .4 + hsh(k) * (X1 - X0 - .8), y = .3 + hsh(k + 99) * (H - .8); bx(g, x, y, ZF - .03, .5 + hsh(k + 7) * .7, .32, .02, hsh(k + 3) > .5 ? '#dcd7cc' : '#e6e2da'); }   // piedras
    bx(g, (X0 + X1) / 2, 3.55, ZF - .05, X1 - X0, .12, .06, '#d9d4ca');   // línea de losa
    const ventana = (x, y) => {
      bx(g, x, y, ZF - .05, 2.3, 1.55, .06, '#3f8a4a');
      for (const dx of [-.56, .56]) bx(g, x + dx, y + .08, ZF - .08, 1.0, 1.39, .02, '#e8ece6');
      bx(g, x, y, ZF - .1, .08, 1.55, .03, '#3f8a4a'); bx(g, x, y + .5, ZF - .1, 2.3, .06, .03, '#3f8a4a');
    };
    for (const x of [-248.2, -245.3, -242.6, -238.5, -235.7, -232.8]) ventana(x, 1.0);
    for (const x of [-248.2, -245.3, -242.6, -240.6, -238.5, -235.7, -232.8]) ventana(x, 4.6);
    // entrada metida con puertas verdes de reja y alerito
    bx(g, XE, 0, ZF - .06, 2.6, 2.6, .05, '#2e3532');
    bx(g, XE - .85, 0, ZF - .09, .85, 2.4, .05, '#3f8a4a'); bx(g, XE + .85, 0, ZF - .09, .85, 2.4, .05, '#3f8a4a');
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) bx(g, XE + s * .85, .6 + k * .14, ZF - .12, .6, .05, .02, '#9fb0a6');
    bx(g, XE, 2.75, ZF - .7, 3.4, .14, 1.4, '#d8d8d4');
    bx(g, XE, 0, ZF - .9, 3.2, .06, 1.8, '#c9c4b8');   // escalón
    // equipos de aire, placa con el nombre y mástil
    for (const [x, y] of [[-249.2, 3.0], [-233.6, 6.3]]) bx(g, x, y, ZF - .25, .85, .55, .4, '#f2f2f0');
    signIn(g, 'E.E.S.O.P.I. N° 8135', XE, 3.3, ZF - .08, 2.6, .32, '#ffffff', '#2f6b3a', Math.PI);
    addCol(X0, ZF, X1, Z1);
    mapRects.push([X0, ZF, X1, Z1, '#e8e4dc']);
    mapLabels.push([XE, -26, 'Escuela Secundaria']);
  }

  // ---- local lila (librería / juguetería) ----
  { const a = X1, b = -223.8, h = 4.6, c = (a + b) / 2, LI = '#9b5fb5';
    bx(g, c, 0, ZF + 6, b - a, h, 12, '#f4f1f6');
    bx(g, c, 0, ZF - .05, b - a, .55, .06, LI);                               // zócalo lila
    for (const x of [a + .2, b - .2, -227.6]) bx(g, x, 0, ZF - .06, .35, h - .3, .07, LI);   // pilastras
    bx(g, a + 2.1, 3.1, ZF - .06, 3.9, .3, .07, LI); bx(g, b - 1.9, 4.0, ZF - .06, 3.1, .25, .07, LI); bx(g, b - .55, 2.6, ZF - .06, .3, 1.6, .07, LI);
    const vidriera = (x, w) => { bx(g, x, .75, ZF - .05, w, 1.45, .06, '#ffffff'); bx(g, x, .85, ZF - .08, w - .25, 1.25, .02, '#5a6a7a');
      for (let k = 0; k < 6; k++) bx(g, x - w / 2 + .3 + k * (w - .5) / 5, .9 + hsh(k + x) * .5, ZF - .1, .3, .4, .02, ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22', '#9b59b6'][k]); };
    vidriera(-229.9, 1.9); vidriera(-226.4, 1.9);
    bx(g, -228.3, 0, ZF - .05, .9, 2.2, .06, '#ffffff'); bx(g, -228.3, .1, ZF - .08, .7, 2.0, .02, '#6c7c8a');
    bx(g, -224.8, 0, ZF - .05, 1.7, 2.3, .06, '#ffffff'); bx(g, -225.25, .1, ZF - .08, .7, 2.1, .02, '#2f6fb5'); bx(g, -224.4, .1, ZF - .08, .7, 2.1, .02, '#5d8fd0');
    bici(-227.4, -40.1, 0, '#7fc6a8');
    flat.rect(a, -43, b, ZF, .2072, '#d9d5cb');
    addCol(a, ZF, b, ZF + 12);
    mapRects.push([a, ZF, b, ZF + 12, '#c9a6dc']);
  }

  // ---- casa blanca con la planta alta de ladrillo y balcón ----
  { const a = -223.8, b = -214.7, c = (a + b) / 2;
    bx(g, c, 0, ZF + 4.5, b - a, 3.0, 9, '#f2f0ea');
    bx(g, a + .35, 0, ZF - .05, .7, 3.0, .08, '#b0704f');                     // pilastra de ladrillo
    for (let y = .15; y < 3; y += .22) bx(g, a + .35, y, ZF - .1, .7, .02, .02, '#d9c8b8');
    bx(g, -222.1, .9, ZF - .05, 1.4, 1.5, .06, '#e8e4da'); bx(g, -222.1, 1.6, ZF - .08, 1.2, .75, .02, '#f0ece4'); bx(g, -222.1, .95, ZF - .08, 1.2, .6, .02, '#6a4a32');   // ventana con persiana
    bx(g, -219.4, .9, ZF - .05, 2.2, .6, .06, '#2f3a40');                       // ventana baja
    bx(g, -217.3, .9, ZF - .05, .25, 1.6, .06, '#2b2b2b');
    bx(g, -215.7, 0, ZF - .05, 1.0, 2.15, .06, '#b57a45');                      // puerta de madera
    bx(g, c, 3.0, ZF + .1, b - a + .2, .22, 1.0, '#f2f0ea');                    // losa del balcón
    bx(g, c, 3.22, ZF + 4.8, b - a - .2, 2.6, 8.6, '#a8654a');                  // planta alta de ladrillo
    for (let y = 3.4; y < 5.8; y += .24) bx(g, c, y, ZF + .48, b - a - .2, .02, .02, '#c99a80');
    for (const x of [-221.6, -218.9, -216.4]) bx(g, x, 3.5, ZF + .47, 1.5, 1.9, .05, '#9a6a40');   // persianas de madera
    reja(a + .2, b - .2, ZF + .15, 3.22, .95, '#2a2a2a');
    bx(g, c, 5.82, ZF + 4.5, b - a + .4, .12, 9.6, '#8e959b', .06);             // techo de chapa
    bx(g, -218.8, .2, ZF - .45, 1.2, .25, .4, '#9c7a52');                       // banco
    bici(-219.7, -40.3, 0, '#7fc6a8');
    flat.rect(a, -42.4, b, ZF, .2072, '#b97a62');   // vereda de baldosas coloradas
    addCol(a, ZF, b, ZF + 9);
  }

  // ---- portón de chapa blanco y tapial blanco ----
  { bx(g, -213.2, 0, ZF - .02, 2.9, 2.3, .08, '#f2f2ef'); bx(g, -213.2, 0, ZF - .07, .04, 2.3, .03, '#cfcfcb');
    bx(g, -210.6, 0, ZF + .1, 2.3, 2.9, .25, '#f2f0ea');
    for (const x of [-214.7, -211.75]) bx(g, x, 0, ZF + .1, .3, 2.5, .3, '#f2f0ea');
    addCol(-214.7, ZF - .1, -209.5, ZF + .3);
    flat.rect(-214.7, -43, -211.7, ZF, .2072, '#cfcac0'); }

  // ---- casa de la esquina: dos plantas con la esquina redondeada ----
  { const XS = -203, R1 = 3, cx = XS - R1, cz = ZF + R1, ZB = -26.4;
    const arco = (r, y0, h, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18, 1, false, Math.PI / 2, Math.PI / 2), lam({ color: col })); m.position.set(cx, y0 + h / 2, cz); m.castShadow = m.receiveShadow = true; scene.add(m); };
    const volumen = (ins, y0, h, col, zb) => {   // planta con la esquina redondeada, metida "ins" de las líneas municipales
      bx(g, (-209.5 + ins + cx) / 2, y0, (ZF + ins + zb) / 2, cx - (-209.5 + ins), h, zb - (ZF + ins), col);
      bx(g, (cx + XS - ins) / 2, y0, (cz + zb) / 2, XS - ins - cx, h, zb - cz, col);
      arco(R1 - ins, y0, h, col);
    };
    volumen(-.03, 0, .9, '#d8a99a', ZB);   // zócalo de granito rosado
    volumen(0, 0, 3.2, '#f1efe9', ZB);
    volumen(-.15, 3.2, .22, '#8f8f88', ZB + .2);   // borde de la losa
    volumen(.5, 3.42, 2.6, '#ece9e2', ZB - 2);
    volumen(.4, 6.0, .3, '#8f8f88', ZB - 1.8);     // parapeto curvo
    // sobre Brunet: porch con reja y ventana roja; balcón arriba
    bx(g, -208.3, 0, ZF - .02, 1.9, 2.6, .04, '#4a4038'); reja(-209.25, -207.35, ZF - .06, 0, 2.5, '#3a3434');
    bx(g, -206.7, .9, ZF - .04, 1.1, 1.5, .05, '#c44a2a'); reja(-207.25, -206.15, ZF - .08, .9, 1.5, '#3a3434');
    reja(-209.4, -207, ZF + .45, 3.42, 1.0, '#e8e8e4');
    // sobre Santa Fe: tres aberturas angostas de madera
    for (const z of [-34.6, -32.8, -31]) bx(g, XS + .03, .3, z, .05, 2.2, .75, '#8a5a3a');
    bx(g, XS + .03, 1.0, -28.6, .05, 1.2, 1.3, '#3a3f44');
    addCol(-209.5, ZF, XS, ZB);
    mapRects.push([-209.5, ZF, XS, ZB, '#e8e8e8']);
    // vereda de baldosas en la esquina y franja de pasto contra el cordón sobre Brunet y Santa Fe
    flat.rect(-209.5, -42.6, -200, ZF, .2072, '#cfb79c'); flat.rect(XS, ZF, -200, ZB, .2072, '#cfb79c');
    flat.rect(-209.5, -43, -201, -42.6, .2062, '#6f9a47'); flat.rect(-199.6, -38, -199, ZB, .2062, '#6f9a47');
    // cartel de la esquina
    const sg = group(-199.6, -42.6); poleIn(sg, [0, 0, 0], [0, 2.9, 0], .04, '#1f3a8a');
    signIn(sg, 'Dr. Brunet', 0, 2.75, .03, 1.0, .24, '#1f3a8a', '#ffffff'); signIn(sg, 'Santa Fe', 0, 2.45, 0, 1.0, .24, '#1f3a8a', '#ffffff', Math.PI / 2);
    addCol(-199.7, -42.7, -199.5, -42.5);
  }
}

// Dr. Brunet lado sur, de la Escuela Secundaria hacia el oeste hasta la esquina de Bv. Independencia, y doblando por Independencia
// (fotos de Street View + dibujo del usuario sobre el satelital):
//  · casa blanca pegada a la escuela: portón de garaje blanco, ventanita con reja, entrada metida con reja y farol, planta alta retirada
//  · terreno de la casa de techo azul, en L alrededor del terreno de la esquina: sale a Brunet (cerco de pilares y zócalo de piedra con
//    tablas de madera y el portón grande con faroles) y a Bv. Independencia (tejido con portón de hierro); chalet de madera con techo azul
//  · terreno de la esquina, ajeno a la casa y medio abandonado: tapial blanco y tejido con murito de ladrillo, portón de hierro trabajado,
//    tuyas crecidas, yuyos y un tinglado de chapa en la esquinita contra la casa; cartel amarillo de "Lomo de burro 50 mts"
{
  const g = group(0, 0), ZF = -39.5, XI = -282;   // líneas municipales de Dr. Brunet (sur) y de Bv. Independencia (este)
  const XR = -269.5, ZR = -27.5;                 // límites del terreno de la esquina (hacia el este y hacia el sur)
  const XB = -259.5, ZBk = -16.8;                // fondo del terreno de la casa azul (casa blanca de al lado / fondo sobre Independencia)
  const hsh = k => { const s = Math.sin(k * 33.7 + 4.9) * 43758.5453; return s - Math.floor(s); };
  const arbol = (x, z, s, cols, k) => {
    const th = 2.4 * s, cr = 2.4 * s * (.88 + hsh(k) * .25);
    trunks.add(x, 0, z, .45 * s, th, .45 * s, 0, '#5b4330');
    crowns.add(x, th + cr * .7, z, cr, cr * (.88 + hsh(k + 7) * .2), cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.6 * s, th + cr * 1.2, z + (hsh(k + 9) - .5) * 1.6 * s, cr * .7, cr * .7, cr * .7, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .3 * s, z - .3 * s, x + .3 * s, z + .3 * s);
  };
  const tuya = (x, z, h, k) => { trunks.add(x, 0, z, .25, .8, .25, 0, '#5b4632'); crowns.add(x, h * .42 + .3, z, 1.25 + hsh(k + 20) * .4, h * .45, 1.25 + hsh(k + 21) * .4, hsh(k) * 6, '#4f7a35'); crowns.add(x + .2, h * .75, z - .1, .85, h * .25, .85, 1, '#5a8540'); addCol(x - .4, z - .4, x + .4, z + .4); };
  const reja = (x0, x1, z, y0, h, col = '#2a2626') => { for (let x = x0 + .1; x < x1; x += .14) bx(g, x, y0, z, .03, h, .03, col); bx(g, (x0 + x1) / 2, y0 + h - .04, z, x1 - x0, .05, .05, col); };
  const farol = (p, x, y, z) => { bx(p, x, y, z, .28, .38, .28, '#2b2b2b'); bx(p, x, y + .05, z, .22, .28, .22, '#f3ead0'); bx(p, x, y + .38, z, .34, .06, .34, '#2b2b2b'); };
  const PIEDRA = ['#b7a58c', '#c8b9a2', '#9c8a72', '#d4c6ae', '#a8957b', '#8c7a63'];
  const piedras = (x0, x1, z, y0, y1, k0, zs = -1) => {
    const n = Math.round((x1 - x0) * (y1 - y0) * 5);
    for (let k = 0; k < n; k++){ const x = x0 + .12 + hsh(k0 + k) * (x1 - x0 - .24), y = y0 + .08 + hsh(k0 + k + 500) * (y1 - y0 - .16);
      bx(g, x, y - .08, z + zs * .02, .2 + hsh(k0 + k + 900) * .2, .14 + hsh(k0 + k + 1300) * .1, .05, PIEDRA[(k0 + k) % PIEDRA.length]); }
  };

  // vereda de pasto con caminitos de cemento (como en las fotos)
  flat.rect(XI, -43, -250, ZF, .2062, '#6f9a47');
  for (const [a, b] of [[-265.8, -263.2], [-258.6, -257.2], [-256.4, -252.2]]) flat.rect(a, -43, b, ZF, .2072, '#c8c3b8');
  flat.rect(-270.5, -42.4, -250, -41.6, .2072, '#c8c3b8');
  flat.rect(-284, ZF, XI, ZBk, .2062, '#6f9a47');
  for (const [a, b] of [[-33.4, -30.2], [-22.8, -19.6]]) flat.rect(-284, a, XI, b, .2072, '#bdb3a2');

  // ---- casa blanca pegada a la escuela ----
  { const a = XB, b = -250, c = (a + b) / 2, h = 3.4;
    bx(g, c, 0, ZF + 7.5, b - a, h, 15, '#f3f2ee');
    bx(g, c, h, ZF + 7.5, b - a + .2, .25, 15.2, '#e7e5df');
    bx(g, -251.6, 0, ZF - .04, 2.8, 2.35, .05, '#f7f7f5'); bx(g, -251.6, 2.35, ZF - .06, 3.0, .08, .08, '#dcdcd8');   // portón de garaje
    bx(g, -253.9, 1.2, ZF - .05, .6, .8, .05, '#2f3a44'); reja(-254.2, -253.6, ZF - .08, 1.2, .8, '#3a3a3a');
    bx(g, -255.4, 1.3, ZF - .05, .7, .7, .05, '#e8e4da'); bx(g, -255.4, 1.4, ZF - .08, .5, .45, .02, '#c0392b');   // cartelito
    bx(g, -256.9, 0, ZF + .5, 1.9, 2.4, .05, '#3a3430'); reja(-257.85, -255.95, ZF - .02, 0, 2.4, '#2e2a28');        // entrada metida con reja
    bx(g, -257.9, 0, ZF - .02, .12, 2.5, .12, '#f3f2ee'); bx(g, -255.9, 0, ZF - .02, .12, 2.5, .12, '#f3f2ee');
    crowns.add(-256.9, .6, ZF + .2, .35, .45, .3, 0, '#4f8a3a');
    farol(g, -255.5, 2.65, ZF - .25);
    bx(g, -258.8, 1.05, ZF - .05, 1.0, .9, .05, '#2f3a44'); bx(g, -258.8, .45, ZF - .07, .7, .2, .03, '#9a9a9a');   // ventana y buzón
    bx(g, -255.2, h + .25, ZF + 5, 6.4, 2.7, 7, '#f3f2ee'); bx(g, -255.2, h + 2.95, ZF + 5, 6.6, .2, 7.2, '#e7e5df');   // planta alta retirada
    bx(g, -256.3, h + 1.2, ZF + 1.48, 1.4, 1.1, .05, '#3a4148');
    for (const y of [h + .6, h + 1.0]) bx(g, c, y, ZF + .15, b - a - .4, .04, .04, '#9a9a96');
    for (let x = a + .3; x < b; x += 2) bx(g, x, h + .25, ZF + .15, .05, .85, .05, '#9a9a96');
    addCol(a, ZF, b, ZF + 15);
    mapRects.push([a, ZF, b, ZF + 15, '#e8e8e8']);
  }

  // ---- terreno de la casa azul: frente sobre Brunet con el cerco de piedra y madera y el portón grande ----
  { const PIL = [-269.05, -266.6, -262.85, -259.95], zf = ZF + .15;
    const pilar = (x, k) => { bx(g, x, 0, zf, .9, 2.55, .9, '#a8957b'); piedras(x - .45, x + .45, zf - .45, 0, 2.55, k); bx(g, x, 2.55, zf, 1.0, .1, 1.0, '#9c8a72'); addCol(x - .45, zf - .45, x + .45, zf + .45); };
    const tablas = (x0, x1, base, hMid, hEnd, col) => {   // paño de tablas verticales con remate curvo
      for (let x = x0 + .07; x < x1; x += .15){ const t = (x - x0) / (x1 - x0), hh = hEnd + (hMid - hEnd) * Math.sin(t * Math.PI);
        bx(g, x, base, zf, .13, hh - base, .05, (Math.round(x * 7) % 3) ? col : '#7a5534'); }
      bx(g, (x0 + x1) / 2, base + .5, zf + .06, x1 - x0, .1, .06, '#6a4a2c');
    };
    PIL.forEach((x, k) => pilar(x, k * 97));
    for (let i = 0; i < PIL.length - 1; i++){
      const x0 = PIL[i] + .45, x1 = PIL[i + 1] - .45;
      if (i === 1){   // portón grande con placa y faroles en arco sobre los pilares
        tablas(x0, x1, 0, 2.55, 2.3, '#8a6440'); bx(g, (x0 + x1) / 2, 1.9, zf - .06, .9, .25, .03, '#c9a46a'); bx(g, (x0 + x1) / 2, 1.96, zf - .08, .7, .12, .02, '#5a4026');   // placa
        for (const x of [PIL[i], PIL[i + 1]]){ const d = x === PIL[i] ? .4 : -.4; poleIn(g, [x, 2.65, zf], [x + d, 3.15, zf], .02, '#e0e0dc'); farol(g, x + d, 2.75, zf); }
        addCol(x0, zf - .1, x1, zf + .1);
      } else {
        bx(g, (x0 + x1) / 2, 0, zf, x1 - x0, .95, .35, '#a8957b'); piedras(x0, x1, zf - .18, 0, .95, 300 + i * 61);
        tablas(x0, x1, .95, 2.35, 2.1, '#8f6942');
        addCol(x0, zf - .18, x1, zf + .18);
      }
    }
    // casita de madera de techo azul sobre la vereda y el bolsón
    { const c = group(-261.4, -41.9); bx(c, 0, 0, 0, .1, .5, .1, '#6a4a2c'); bx(c, 0, .5, 0, .75, .75, .55, '#8a5a36');
      for (let y = .58; y < 1.2; y += .12) bx(c, 0, y, -.28, .75, .02, .02, '#6e4428');
      for (const s of [-1, 1]) bx(c, s * .22, 1.25, 0, .55, .05, .7, '#2f5aa8', 0, -s * .6); addCol(-261.8, -42.2, -261, -41.6); }
    { bx(g, -267.9, .2, -41.7, .95, .95, .95, '#f2f2ee'); for (const s of [-1, 1]) bx(g, -267.9 + s * .4, 1.15, -41.7, .06, .25, .06, '#e0e0dc'); bx(g, -267.9, .65, -42.18, .6, .25, .02, '#1f5aa8');
      addCol(-268.4, -42.2, -267.4, -41.2); }
  }

  // ---- cercos con murito de ladrillo y tejido, pilares de ladrillo y portones de hierro trabajado ----
  const tejidoMat = new THREE.MeshLambertMaterial({ color: 0xbfc5c2, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
  const pilarL = (x, z) => { bx(g, x, 0, z, .45, 1.9, .45, '#b0704f'); for (let y = .12; y < 1.9; y += .2) bx(g, x, y, z, .47, .02, .47, '#d6c3b2'); addCol(x - .23, z - .23, x + .23, z + .23); };
  const tejidoZ = (x, z0, z1) => {   // murito de ladrillo con tejido a lo largo de z
    bx(g, x, 0, (z0 + z1) / 2, .22, .5, z1 - z0, '#c9c3b8');
    for (let z = z0; z <= z1 + .01; z += 2.5) bx(g, x, .5, Math.min(z, z1), .05, 1.4, .05, '#9a9a96');
    const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 1.35), tejidoMat); m.position.set(x, 1.18, (z0 + z1) / 2); m.rotation.y = Math.PI / 2; scene.add(m);
    addCol(x - .12, z0, x + .12, z1);
  };
  const portonHierro = (x, z0, z1) => {
    for (let z = z0 + .12; z < z1; z += .2) bx(g, x, .1, z, .03, 1.55, .03, '#3a3a36');
    for (const y of [.1, .9, 1.62]) bx(g, x, y, (z0 + z1) / 2, .04, .05, z1 - z0, '#3a3a36');
    for (const [zz, y] of [[z0 + .45, 1.25], [z1 - .45, 1.25], [(z0 + z1) / 2, 1.3]]){ const t = new THREE.Mesh(new THREE.TorusGeometry(.18, .02, 5, 14), lam({ color: 0x3a3a36 })); t.position.set(x, y, zz); t.rotation.y = Math.PI / 2; scene.add(t); }
    addCol(x - .05, z0, x + .05, z1);
  };

  // ---- terreno de la esquina (ajeno a la casa, medio abandonado) ----
  // sobre Brunet: tejido desde la esquina y después el tapial blanco hasta el cerco de piedra
  bx(g, (XI + -278.3) / 2, 0, ZF + .15, -278.3 - XI, .5, .22, '#c9c3b8');
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(-278.3 - XI, 1.35), tejidoMat); m.position.set((XI + -278.3) / 2, 1.18, ZF + .15); scene.add(m); addCol(XI, ZF, -278.3, ZF + .3); }
  pilarL(XI + .1, ZF + .15); pilarL(-278.1, ZF + .15);
  bx(g, (-277.9 + -269.5) / 2, 0, ZF + .15, 8.4, 2.2, .25, '#f2f0ea'); bx(g, (-277.9 + -269.5) / 2, 0, ZF + .02, 8.4, .25, .02, '#d8d2c4'); addCol(-277.9, ZF, -269.5, ZF + .3);
  // sobre Independencia: tejido, portón de hierro con la tablita turquesa, tejido hasta el terreno de la casa
  tejidoZ(XI + .1, ZF + .3, -33.6); pilarL(XI + .1, -33.4); portonHierro(XI + .1, -33.2, -30.4); pilarL(XI + .1, -30.2);
  bx(g, XI + .28, 0, -31.8, .05, 1.8, .45, '#2f8a8a');
  tejidoZ(XI + .1, -30, ZR - .2); pilarL(XI + .1, ZR);
  // medianeras con el terreno de la casa (en L)
  bx(g, (XI + XR) / 2, 0, ZR, XR - XI, 1.8, .2, '#a9a59c'); bx(g, XR, 0, (ZF + ZR) / 2, .2, 1.8, ZR - ZF, '#a9a59c');
  addCol(XI, ZR - .1, XR, ZR + .1); addCol(XR - .1, ZF, XR + .1, ZR);
  // yuyos, tuyas crecidas, ladrillos y un tambor viejo
  flat.rect(XI, ZF, XR, ZR, .07, '#7a8f48');
  for (let k = 0; k < 16; k++){ const x = XI + 1 + hsh(k + 60) * (XR - XI - 2), z = ZF + 1 + hsh(k + 80) * (ZR - ZF - 2); flat.rect(x, z, x + 1 + hsh(k) * 2, z + .8 + hsh(k + 3) * 1.6, .072, k % 3 ? '#8c9a50' : '#a39a62'); }
  for (let k = 0; k < 22; k++){ const x = XI + .8 + hsh(k + 140) * (XR - XI - 1.6), z = ZF + .8 + hsh(k + 170) * (ZR - ZF - 1.6); crowns.add(x, .3, z, .45 + hsh(k + 7) * .4, .35 + hsh(k + 9) * .4, .45, hsh(k) * 6, k % 2 ? '#7f8f45' : '#96a058'); }
  [[-280.3, -37.6, 4.8], [-279.6, -35.2, 5.4], [-280.2, -29.4, 5.6], [-277.6, -37.4, 4.2], [-274.6, -36.6, 5.0]].forEach(([x, z, h], k) => tuya(x, z, h, k));
  bx(g, -276.2, 0, -33.2, 1.4, .5, .9, '#a65a3e'); cylIn(g, -272.8, .45, -34.8, .3, .9, '#7a4a32');
  // tinglado de chapa en la esquinita contra la casa
  { const t0 = -274.2, t1 = XR - .15, u0 = -31.6, u1 = ZR - .15;
    for (const [x, z] of [[t0, u0], [t1, u0], [t0, u1], [t1, u1]]) bx(g, x, 0, z, .14, 2.4, .14, '#6a4a2c');
    bx(g, (t0 + t1) / 2, 0, u1 - .05, t1 - t0, 2.3, .06, '#7a5236'); bx(g, t1 - .05, 0, (u0 + u1) / 2, .06, 2.3, u1 - u0, '#7a5236');
    bx(g, (t0 + t1) / 2, 2.45, (u0 + u1) / 2, t1 - t0 + .6, .08, u1 - u0 + .6, '#2f5aa8', -.12);
    addCol(t0 - .1, u0 - .1, t1 + .1, u1 + .1);
    mapRects.push([t0, u0, t1, u1, '#2f5aa8']); }

  // ---- terreno de la casa azul sobre Independencia: tejido hasta -21.0 donde empalma con el cerco de piedra y madera ----
  tejidoZ(XI + .1, ZR + .2, -21.0); pilarL(XI + .1, -21.0);
  bx(g, (XI + XB) / 2, 0, ZBk, XB - XI, 1.9, .2, '#b9b2a4'); addCol(XI, ZBk - .1, XB, ZBk + .1);   // medianera del fondo
  flat.rect(XR, ZF, XB, ZR, .07, '#6e9a45'); flat.rect(XI, ZR, XB, ZBk, .07, '#6e9a45');
  flat.rect(-265.5, ZF, -263.9, -29.4, .072, '#b9b3a6'); flat.rect(XI, -22.4, -278.6, -20, .072, '#b9b3a6');   // caminitos a los portones

  // ---- chalet de madera con techo azul: cuerpo principal con el frente triangular mirando a Brunet y ala hacia Independencia ----
  const chaletVol = (a, b, z0, z1, H, rise, alongZ) => {   // alongZ: cumbrera a lo largo de z (hastiales al norte y al sur)
    const cx = (a + b) / 2, cz = (z0 + z1) / 2, w = b - a, d = z1 - z0;
    bx(g, cx, 0, cz, w, H, d, '#7a5236');
    const span = alongZ ? w : d, ang = Math.atan2(rise, span / 2), L = Math.hypot(rise, span / 2);
    for (let k = 0; k < 7; k++){ const ww = span * (1 - (k + .5) / 7), y = H + k * rise / 7;
      if (alongZ) for (const z of [z0 - .02, z1 + .02]) bx(g, cx, y, z, ww, rise / 7, .08, k % 2 ? '#6e4a2e' : '#7a5236');
      else for (const x of [a - .02, b + .02]) bx(g, x, y, cz, .08, rise / 7, ww, k % 2 ? '#6e4a2e' : '#7a5236'); }
    for (const s of [-1, 1]){
      if (alongZ) bx(g, cx + s * w / 4, H + rise / 2 - .06, cz, L + .5, .12, d + 1.0, '#2f56b8', 0, -s * ang);
      else bx(g, cx, H + rise / 2 - .06, cz + s * d / 4, w + 1.0, .12, L + .5, '#2f56b8', s * ang, 0);
    }
    addCol(a, z0, b, z1); mapRects.push([a, z0, b, z1, '#2f56b8']);
  };
  chaletVol(-271.5, -260.5, -27, -18, 2.7, 2.4, true);
  chaletVol(-279.5, -271.5, -25.5, -18.5, 2.5, 1.7, false);
  for (let x = -271.3; x < -260.5; x += .35) bx(g, x, 0, -27.03, .04, 2.7, .02, '#5e3e28');
  bx(g, -264.7, .1, -27.06, 1.1, 2.1, .04, '#3e2a1c'); for (const x of [-268.9, -262.2]) bx(g, x, 1.0, -27.06, 1.3, 1.0, .04, '#2b3138');
  bx(g, -279.53, 1.0, -22, .04, 1.0, 1.3, '#2b3138');
  bx(g, -265.2, 2.65, -28.4, 8.2, .12, 2.8, '#6e4a2e'); for (const x of [-268.9, -261.5]) bx(g, x, 0, -29.6, .18, 2.65, .18, '#5e3e28');   // galería hacia el portón
  addCol(-269, -29.7, -268.8, -29.5); addCol(-261.6, -29.7, -261.4, -29.5);
  // jardín: palmera, árboles y arbustos
  palmTrunks.add(-267.3, 0, -35.8, .35, 4.2, .35, 0, '#7a6a4a'); addCol(-267.5, -36, -267.1, -35.6);
  for (let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2; crowns.add(-267.3 + Math.cos(a) * 1.0, 4.4, -35.8 + Math.sin(a) * 1.0, 1.3, .18, .35, -a, '#4f7a35'); }
  arbol(-262, -34, 1.1, ['#4b7a30', '#5e8a3a'], 4); arbol(-260.6, -31.6, .8, ['#3f6b2a', '#4b7a30', '#6d843a'], 3); arbol(-275.5, -17.6, .9, ['#3f6b2a', '#4b7a30', '#38602a'], 1);
  tuya(-280.4, -25.6, 4.6, 9); tuya(-280.3, -18, 5, 10);
  crowns.add(-264, .6, -31.2, .8, .6, .7, 0, '#4b7a33'); crowns.add(-268.6, .55, -31.4, .7, .55, .6, 1, '#3e6a2e');

  // ---- cartel "Lomo de burro 50 mts" sobre Independencia ----
  { const sg = group(-283.4, -25.5); poleIn(sg, [0, 0, 0], [0, 2.2, 0], .035, '#7a7a76');
    const d = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshLambertMaterial({ map: textTex('LOMO DE BURRO', 80, 80, '#f2d21b', '#111111'), side: THREE.DoubleSide }));
    d.position.set(0, 2.15, 0); d.rotation.set(0, Math.PI / 2, Math.PI / 4); sg.add(d);
    signIn(sg, '50 mts', 0, 1.55, 0, .6, .22, '#f2d21b', '#111111', Math.PI / 2); signIn(sg, '50 mts', -.01, 1.55, 0, .6, .22, '#f2d21b', '#111111', -Math.PI / 2);
    addCol(-283.5, -25.6, -283.3, -25.4); }
}

// Jardín de Infantes N° 1186 "Niño Jesús" (Santa Fe 461, lado oeste)
civic(-33.540797, -60.806948, { w: 18, d: 12, h: 3.8, wall: '#fff3d6', trim: '#f28b30', sign: 'JARDÍN DE INFANTES N° 1186 "NIÑO JESÚS"', signBg: '#f28b30', signFg: '#ffffff', signW: 12, label: 'Jardín 1186', door: '#2c82c9',
  windows: [-6, -3.5, 3.5, 6],
  extra: (g, w, d, h) => {
    gableIn(g, 0, h + .25, -d/2, w + .6, 1.8, d + .6, '#c85a3a', 0);
    bx(g, 0, 2.6, .65, 3.2, .22, 1.3, '#f28b30');
    const cols = ['#e63946','#f4a261','#2a9d8f','#457b9d','#e9c46a'];
    for (let k = -8; k <= 8; k++){ if (Math.abs(k) < 1.5) continue; bx(g, k, 0, .65, .35, .95, .1, cols[Math.abs(k) % cols.length]); }
    bx(g, -5.2, .45, .65, 7.2, .12, .12, '#ffffff'); bx(g, 5.2, .45, .65, 7.2, .12, .12, '#ffffff');
  } });

// =========================================================================
// Polideportivo Gral. San Martín (predio centrado en Bv. Independencia y Bv. Gálvez, lado SO)
// Rehecho por completo según vista satelital + Street View + fotos internas:
//  - Portal criollo blanco con arco rebajado, escudo heráldico, ventanitas con reja verde y portón verde abierto
//  - Zona de pileta (NO): tapial premoldeado gris con brazo inclinado, edificio largo de vestuarios/baños de ladrillo visto
//    con tanque de agua en torre de ladrillo, kiosko de ladrillo visto con postigos verdes en esquina, solárium elevado 3D,
//    pileta principal + pileta infantil con escalinata, duchas/lavapiés azul, caseta de bomba blanca con techo verde,
//    cerco interior con portón azul abierto y arboleda de sauces
//  - Gran quincho/galpón abierto de techo verde a dos aguas con cerchas blancas
//  - Playón de básquet/futsal con 2 arcos blancos, 2 torres principales y tableros laterales + arboleda con mesas celestes
//  - Cancha de tenis de polvo de ladrillo con zócalo de hormigón, lona verde TOPPER, cinta verde oscura, casita, rodillo y 4 torres
//  - Cancha de beach vóley + playón y portón vehicular este
//  - Cancha de fútbol principal (alineada paralela al predio) con líneas reglamentarias, 2 arcos con red, 6 torres de luz,
//    alambrado olímpico interno bajo y bancos de suplentes
//  - Eucaliptos gigantes en esquina SO, arboleda densa en SE y cerco olímpico perimetral completo con brazos inclinados
// =========================================================================
{
  const x0 = -346, z0 = 386, x1 = -238, z1 = 497, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; // cx=-292, cz=441.5
  const FX0 = -344.2, FX1 = -239.8, FZ0 = 387.5, FZ1 = 495.5;  // línea del cerco/muros (deja ~2.6 m de vereda de pasto)
  plazaRects.push([x0 - 8, z0 - 8, x1 + 8, z1 + 8], [-322, 348, -262, 386]);

  // Base verde del predio y veredas de pasto (estrictamente dentro del borde de la calle perimetral)
  flat.rect(-347.0, 385.0, -237.0, 498.0, .048, '#628d3e');
  mapRects.push([FX0, FZ0, FX1, FZ1, '#5d8a3a']);

  // Anillo vial pavimentado en hormigón gris claro rodeando el predio + cordón cuneta 3D
  const RING = '#c0bcb3', ro = 3.6;
  roadLayer.addRect(x0 - ro - 2.5, z0 - ro - 2.5, x1 + ro + 2.5, z0 - ro + 2.5, 45, RING);
  roadLayer.addRect(x0 - ro - 2.5, z1 + ro - 2.5, x1 + ro + 2.5, z1 + ro + 2.5, 45, RING);
  roadLayer.addRect(x0 - ro - 2.5, z0 - ro + 2.5, x0 - ro + 2.5, z1 + ro - 2.5, 45, RING);
  roadLayer.addRect(x1 + ro - 2.5, z0 - ro + 2.5, x1 + ro + 2.5, z1 + ro - 2.5, 45, RING);
  for (const pts of [
    [[x0 - ro, z0 - ro], [x1 + ro, z0 - ro]],
    [[x1 + ro, z0 - ro], [x1 + ro, z1 + ro]],
    [[x1 + ro, z1 + ro], [x0 - ro, z1 + ro]],
    [[x0 - ro, z1 + ro], [x0 - ro, z0 - ro]]
  ]) mapRoads.push({ pts, w: 5, col: '#b8b4ab', y: .11 });

  const gPoli = group(0, 0);

  // Cordón cuneta de hormigón en el borde interior de la calle perimetral (con rebajes en portal y portón este)
  const addCurbH = (a, b, z) => bx(gPoli, (a + b) / 2, .018, z, b - a, .13, .22, '#d6d2c8');
  const addCurbV = (x, a, b) => bx(gPoli, x, .018, (a + b) / 2, .22, .13, b - a, '#d6d2c8');
  addCurbH(-347.0, -294.2, 385.02); addCurbH(-289.8, -237.0, 385.02);   // borde norte (abierto en portal)
  addCurbH(-347.0, -237.0, 497.98);                                     // borde sur
  addCurbV(-346.98, 385.0, 498.0);                                      // borde oeste
  addCurbV(-237.02, 385.0, 419.5); addCurbV(-237.02, 427.5, 498.0);     // borde este (abierto en portón vehicular)

  // ---------- Texturas procedurales reutilizables (1 ladrillo, 1 escudo, 1 lona TOPPER) ----------
  const mkBrickTex = (repX, repY, base = '#98533b', mortar = '#bfb6a8') => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = mortar; c.fillRect(0, 0, 256, 256);
    const cols = ['#9c553c', '#8e4b34', '#a85f44', '#864530', '#965139', '#a25a40'];
    const rows = 12, bh = 256 / rows, bw = 64;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let x = -bw; x < 256 + bw; x += bw) {
        c.fillStyle = cols[((r * 7 + Math.round(x / bw) * 13) & 255) % cols.length];
        c.fillRect(x + off + 2, r * bh + 2, bw - 4, bh - 3.5);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    return t;
  };
  const brickWall = (cxw, y0, czw, sx, sy, sz) => {
    const longSide = Math.max(sx, sz);
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      new THREE.MeshLambertMaterial({ map: mkBrickTex(Math.max(1, longSide * .65), Math.max(1, sy * .7)) })
    );
    m.position.set(cxw, y0 + sy / 2, czw); m.castShadow = m.receiveShadow = true;
    gPoli.add(m);
  };
  const shieldMat = (() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 280;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 256, 280);
    c.fillStyle = '#e7e3d4'; c.strokeStyle = '#9c9684'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(28, 22); c.quadraticCurveTo(128, 6, 228, 22);
    c.lineTo(222, 148); c.quadraticCurveTo(212, 224, 128, 266);
    c.quadraticCurveTo(44, 224, 34, 148); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5a734a'; c.font = 'bold 21px sans-serif'; c.textAlign = 'center';
    c.fillText('POLIDEPORTIVO', 128, 62);
    c.font = 'bold 18px sans-serif'; c.fillText('GRAL. SAN MARTÍN', 128, 88);
    // laureles y emblema dorado estilizado
    c.strokeStyle = '#b4943e'; c.lineWidth = 7;
    c.beginPath(); c.arc(128, 152, 44, .3, Math.PI - .3); c.stroke();
    c.beginPath(); c.arc(92, 134, 24, 0, Math.PI * 1.4); c.stroke();
    c.beginPath(); c.arc(164, 134, 24, -Math.PI * .4, Math.PI); c.stroke();
    c.fillStyle = '#b4943e'; c.beginPath(); c.arc(128, 138, 14, 0, Math.PI * 2); c.fill();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshLambertMaterial({ map: t, transparent: true, side: THREE.DoubleSide });
  })();
  const topperMat = (() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#8ec7a2'; c.fillRect(0, 0, 512, 128);
    c.fillStyle = 'rgba(255,255,255,0.16)';
    for (let x = 0; x < 512; x += 8) c.fillRect(x, 0, 2, 128);
    c.fillStyle = '#f2f7f3'; c.font = 'italic bold 42px sans-serif'; c.textAlign = 'center';
    for (const px of [128, 384]) {
      c.beginPath(); c.arc(px, 46, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#8ec7a2'; c.beginPath(); c.arc(px + 6, 44, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f2f7f3'; c.fillText('TOPPER', px, 108);
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping; t.repeat.set(2.2, 1);
    return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide });
  })();
  const chainMeshMat = new THREE.MeshLambertMaterial({ color: 0x8e969d, transparent: true, opacity: .27, side: THREE.DoubleSide, depthWrite: false });
  const greenShadeMat = new THREE.MeshLambertMaterial({ color: 0x2c693c, side: THREE.DoubleSide });
  const whiteNetMat = new THREE.MeshLambertMaterial({ color: 0xf0f2f4, transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false });

  // Helper: alambrado olímpico real con postes de hormigón + brazo inclinado a 45° hacia afuera + alambre + tejido
  // outX, outZ indican hacia afuera del predio para inclinar el brazo superior
  const olympicFence = (ax, az, bx2, bz, outX, outZ, { h = 2.05, step = 3.0, zocalo = false, braces = false, col = true } = {}) => {
    const l = Math.hypot(bx2 - ax, bz - az);
    if (l < .2) return;
    const n = Math.max(1, Math.round(l / step));
    const ux = (bx2 - ax) / l, uz = (bz - az) / l;
    const yaw = Math.atan2(-(bz - az), bx2 - ax);
    for (let k = 0; k <= n; k++) {
      const t = k / n, px = ax + (bx2 - ax) * t, pz = az + (bz - az) * t;
      poles.add(px, 0, pz, .09, h, .09, 0, '#c6c1b7');
      // brazo inclinado superior con alambre de púa
      poleIn(gPoli, [px, h, pz], [px + outX * .36, h + .34, pz + outZ * .36], .038, '#c6c1b7');
      // puntales diagonales en A en puntos intermedios (como sv08 y sv09)
      if (braces && k > 0 && k < n && k % 6 === 3) {
        poleIn(gPoli, [px - ux * 1.15, 0, pz - uz * 1.15], [px, h * .84, pz], .042, '#c6c1b7');
        poleIn(gPoli, [px + ux * 1.15, 0, pz + uz * 1.15], [px, h * .84, pz], .042, '#c6c1b7');
      }
    }
    if (zocalo) {
      const zb = new THREE.Mesh(new THREE.BoxGeometry(l, .44, .14), lam({ color: '#c4bfb4' }));
      zb.position.set((ax + bx2) / 2, .22, (az + bz) / 2); zb.rotation.y = yaw;
      zb.castShadow = zb.receiveShadow = true; gPoli.add(zb);
    }
    // 3 hilos de alambre arriba y 1 tensor abajo
    for (const [f, dy] of [[.35, .11], [.7, .22], [1.0, .33]]) {
      poleIn(gPoli, [ax + outX * .36 * f, h + dy, az + outZ * .36 * f], [bx2 + outX * .36 * f, h + dy, bz + outZ * .36 * f], .012, '#7c8288');
    }
    poleIn(gPoli, [ax, h - .05, az], [bx2, h - .05, bz], .018, '#7c8288');
    const mh = zocalo ? h - .44 : h - .08, my = zocalo ? .44 + mh / 2 : .08 + mh / 2;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, mh), chainMeshMat);
    m.position.set((ax + bx2) / 2, my, (az + bz) / 2); m.rotation.y = yaw; gPoli.add(m);
    if (col) addCol(Math.min(ax, bx2) - .14, Math.min(az, bz) - .14, Math.max(ax, bx2) + .14, Math.max(az, bz) + .14);
  };

  // Helper: tapial premoldeado de hormigón gris con placas horizontales + pilares con brazo inclinado (sv10)
  const precastWall = (ax, az, bx2, bz, outX, outZ, h = 2.15) => {
    const l = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(l / 2.4));
    const yaw = Math.atan2(-(bz - az), bx2 - ax);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(l, h, .16), lam({ color: '#c4bfb3' }));
    wall.position.set((ax + bx2) / 2, h / 2, (az + bz) / 2); wall.rotation.y = yaw;
    wall.castShadow = wall.receiveShadow = true; gPoli.add(wall);
    // líneas horizontales de placas premoldeadas (separadas 0.015 m para cero Z-fighting)
    for (const yj of [.45, .92, 1.38, 1.84]) {
      const j = new THREE.Mesh(new THREE.BoxGeometry(l, .035, .19), lam({ color: '#9c978b' }));
      j.position.set((ax + bx2) / 2, yj, (az + bz) / 2); j.rotation.y = yaw; gPoli.add(j);
    }
    for (let k = 0; k <= n; k++) {
      const t = k / n, px = ax + (bx2 - ax) * t, pz = az + (bz - az) * t;
      bx(gPoli, px, 0, pz, .22, h + .04, .22, '#b3aea2');
      poleIn(gPoli, [px, h, pz], [px + outX * .34, h + .34, pz + outZ * .34], .045, '#b3aea2');
    }
    poleIn(gPoli, [ax + outX * .32, h + .31, az + outZ * .32], [bx2 + outX * .32, h + .31, bz + outZ * .32], .012, '#7b8085');
    addCol(Math.min(ax, bx2) - .18, Math.min(az, bz) - .18, Math.max(ax, bx2) + .18, Math.max(az, bz) + .18);
  };

  // =========================================================================
  // 1) PORTAL PRINCIPAL CRIOLLO BLANCO (x = -291.5, z = 387.5) — sv01 & sv02
  //    Abertura amplia libre (3.9 m) con hitboxes estrictamente en los muros laterales
  // =========================================================================
  {
    const px = -291.5, pz = FZ0, CREAM = '#ebe7dc', GREEN = '#2c5838';
    // Acceso de hormigón desde el cordón + sendero interior hacia el predio
    flat.rect(px - 2.3, 384.95, px + 2.3, FZ0 + 1.2, .056, '#c8c4ba');
    flat.rect(px - 1.6, FZ0 + 1.2, px + 1.6, 408.5, .055, '#aba69c');
    // Caminito suave de tierra/ripio desde el portal bordeando el quincho hacia el portón este
    const PATH = [[px, 407], [-292.5, 417], [-291.5, 426], [-282, 427], [-264, 425], [-248, 423.5]];
    flat.ribbon(PATH, 2.3, .054, '#a68762');
    mapRoads.push({ pts: PATH, w: 2.3, col: '#a68762', y: .054 });

    const pg = group(px, pz);
    const sh = new THREE.Shape();
    sh.moveTo(-5.2, 0);
    sh.lineTo(-5.2, 2.08);
    sh.lineTo(-2.95, 2.08);
    sh.quadraticCurveTo(-2.30, 2.12, -2.20, 2.88);
    sh.lineTo(-2.20, 3.16);
    sh.quadraticCurveTo(0, 4.06, 2.20, 3.16);
    sh.lineTo(2.20, 2.88);
    sh.quadraticCurveTo(2.30, 2.12, 2.95, 2.08);
    sh.lineTo(4.3, 2.08);
    sh.lineTo(4.3, 0);
    sh.lineTo(1.95, 0);
    sh.lineTo(1.95, 2.66);
    sh.quadraticCurveTo(0, 3.36, -1.95, 2.66);
    sh.lineTo(-1.95, 0);
    sh.closePath();
    for (const wx of [-3.65, 3.15]) {
      const hole = new THREE.Path();
      hole.moveTo(wx - .36, .96); hole.lineTo(wx + .36, .96);
      hole.lineTo(wx + .36, 1.66); hole.lineTo(wx - .36, 1.66); hole.closePath();
      sh.holes.push(hole);
    }
    const archGeo = new THREE.ExtrudeGeometry(sh, { depth: .42, bevelEnabled: false });
    archGeo.translate(0, 0, -.21);
    const archMesh = new THREE.Mesh(archGeo, lam({ color: CREAM }));
    archMesh.userData.noCol = true;   // sus choques son los muros de abajo: la caja automática tapaba el paso del arco
    archMesh.castShadow = archMesh.receiveShadow = true; pg.add(archMesh);

    for (const wx of [-3.65, 3.15]) {
      bx(pg, wx, .96, 0, .74, .05, .08, GREEN); bx(pg, wx, 1.62, 0, .74, .05, .08, GREEN);
      for (let k = -2; k <= 2; k++) bx(pg, wx + k * .17, .96, 0, .035, .70, .06, GREEN);
    }
    for (const sx of [-1.98, 1.98]) bx(pg, sx, 2.86, -.225, .10, .10, .03, '#2d3135');
    const escF = new THREE.Mesh(new THREE.PlaneGeometry(.82, .90), shieldMat);
    escF.position.set(0, 3.50, -.245); escF.rotation.y = Math.PI; pg.add(escF);
    const escB = new THREE.Mesh(new THREE.PlaneGeometry(.82, .90), shieldMat);
    escB.position.set(0, 3.50, .245); pg.add(escB);

    // Portón metálico verde de 2 hojas abiertas (totalmente fuera del paso libre)
    const mkGateLeaf = (hingeX, hingeZ, ry, dir = 1) => {
      const lg = new THREE.Group(); lg.position.set(hingeX, 0, hingeZ); lg.rotation.y = ry;
      const w = 1.75, h = 2.15;
      bx(lg, dir * w / 2, .05, 0, w, .07, .06, GREEN);
      bx(lg, dir * w / 2, h - .07, 0, w, .07, .06, GREEN);
      bx(lg, dir * w / 2, h * .48, 0, w, .06, .06, GREEN);
      bx(lg, 0, .05, 0, .07, h - .05, .07, GREEN);
      bx(lg, dir * w, .05, 0, .07, h - .05, .07, GREEN);
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(w - .1, h - .16), chainMeshMat);
      gm.position.set(dir * w / 2, h / 2, 0); lg.add(gm);
      pg.add(lg);
    };
    mkGateLeaf(1.94, -.22, .04, 1);            // hoja este rebatida contra el muro (+x)
    mkGateLeaf(-1.94, .22, -Math.PI * .49, 1); // hoja oeste abierta 90° hacia adentro (+z)

    // Murete blanco con reja verde entre el kiosko (x = -298.6) y el ala oeste del portal (x = -296.7)
    const mr0 = -298.6, mr1 = px - 5.2; // -298.6 .. -296.7 (1.9 m)
    bx(gPoli, (mr0 + mr1) / 2, 0, pz, mr1 - mr0, 1.05, .36, CREAM);
    bx(gPoli, (mr0 + mr1) / 2, 1.05, pz, mr1 - mr0 + .06, .08, .42, '#dfdacf');
    bx(gPoli, (mr0 + mr1) / 2, 2.02, pz, mr1 - mr0, .06, .06, GREEN);
    bx(gPoli, (mr0 + mr1) / 2, 1.54, pz, mr1 - mr0, .045, .05, GREEN);
    for (let rx = mr0 + .05; rx <= mr1 + .01; rx += .92) bx(gPoli, rx, 1.08, pz, .06, .98, .06, GREEN);
    const grMesh = new THREE.Mesh(new THREE.PlaneGeometry(mr1 - mr0, .92), chainMeshMat);
    grMesh.position.set((mr0 + mr1) / 2, 1.56, pz); gPoli.add(grMesh);

    // Hitboxes estrictamente en los muros laterales (deja 3.96 m 100% libres en el centro!)
    addCol(mr0, pz - .18, px - 1.98, pz + .18, 2.4);
    addCol(px + 1.98, pz - .18, px + 4.3, pz + .18, 2.4);
  }

  // =========================================================================
  // 2) ZONA DE PILETA (NEGRO), VESTUARIOS, PASILLITO DE BAÑOS, DEPÓSITO Y KIOSKO (ROJO)
  //    Recinto pileta: x ∈ [-344.2, -304.8], z ∈ [387.5, 421.5]
  //    Kiosko AFUERA del alambrado de la pileta: x ∈ [-304.4, -298.6], z ∈ [387.5, 393.0]
  // =========================================================================
  {
    const px0 = FX0, pz0 = FZ0, px1 = -304.8, pz1 = 421.5;
    flat.rect(px0, pz0, px1, pz1, .050, '#699543');

    // Tapial premoldeado gris (lado oeste completo + tramo norte esquina NO hasta vestuarios) — sv10, photo2
    precastWall(px0, pz0, px0, pz1, -1, 0, 2.15);
    precastWall(px0, pz0, -333.0, pz0, 0, -1, 2.15);

    // ---- Edificio de Vestuarios + Zona VIOLETA (2 Baños + Galpón separados de la pileta por alambrado) (x = -333.0..-304.8) ----
    {
      const vx0 = -333.0, vxBath = -316.5, vxDep = -310.5, vx1 = px1; // -333..-316.5 vestuarios, -316.5..-310.5 baños (violeta), -310.5..-304.8 galpón (violeta)
      const vz0 = pz0, vz1 = 392.0, vzHall = 390.2;
      const totW = vx1 - vx0, totCx = (vx0 + vx1) / 2, totD = vz1 - vz0, totCz = (vz0 + vz1) / 2;

      // 2A) Vestuarios principales (x = -333.0..-316.5, z = 387.5..392.0)
      brickWall((vx0 + vxBath) / 2, 0, totCz, vxBath - vx0, 3.05, totD);
      // 2B) Baños en zona violeta con galería cubierta (x = -316.5..-310.5, z = 387.5..390.2)
      brickWall((vxBath + vxDep) / 2, 0, (vz0 + vzHall) / 2, vxDep - vxBath, 3.05, vzHall - vz0);
      // 2C) Galpón / depósito en zona violeta (x = -310.5..-304.8, z = 387.5..392.6)
      brickWall((vxDep + vx1) / 2, 0, (vz0 + 392.6) / 2, vx1 - vxDep, 3.05, 392.6 - vz0);

      // Veredita de hormigón frente a vestuarios, baños y galpón
      flat.rect(vx0 - .4, vzHall, vx1 + .2, 393.5, .064, '#cfc9bc');
      // Techo continuo de chapa gris-verdosa + cenefa clara
      bx(gPoli, totCx, 3.05, totCz, totW + .35, .14, totD + .55, '#68786e');
      bx(gPoli, totCx, 2.98, vz1 + .22, totW + .35, .16, .08, '#e3e2dc');

      // Espalda hacia la calle (-z, sv11): respiraderos + caño en L + torre de ladrillo con tanque blanco
      for (const rx of [-330.2, -327.0, -313.5, -307.5]) bx(gPoli, rx, 2.48, vz0 - .03, .58, .24, .05, '#2b2f33');
      poleIn(gPoli, [-321.5, .18, vz0 - .16], [-321.5, 1.55, vz0 - .16], .04, '#8d9296');
      poleIn(gPoli, [-321.5, .18, vz0 - .16], [-314.0, .18, vz0 - .16], .04, '#8d9296');
      brickWall(-329.8, 3.05, vz0 + 1.1, 2.1, 1.15, 2.1);
      cylIn(gPoli, -329.8, 4.95, vz0 + 1.1, .92, 1.5, '#eaeae4');
      cylIn(gPoli, -329.8, 5.73, vz0 + 1.1, .98, .12, '#d8d8d2');

      // Frente interior vestuarios (+z): 5 ventanitas altas + 2 puertas blancas
      for (const wx of [-331.0, -328.5, -326.0, -320.5, -318.0]) {
        bx(gPoli, wx, 2.28, vz1 + .025, 1.45, .42, .05, '#ecebe5');
        bx(gPoli, wx, 2.34, vz1 + .055, 1.25, .28, .03, '#384652');
      }
      for (const dx of [-324.0, -322.4]) {
        bx(gPoli, dx, 0, vz1 + .025, 1.04, 2.16, .05, '#d7d5ce');
        bx(gPoli, dx, .02, vz1 + .055, .90, 2.08, .04, '#f0efe9');
        bx(gPoli, dx + .33, 1.0, vz1 + .085, .06, .14, .04, '#5e646a');
      }

      // Zona VIOLETA — 2 baños (x = -316.5..-310.5): 2 puertas blancas + ventanitas altas
      for (const bxDoor of [-314.8, -312.2]) {
        bx(gPoli, bxDoor, 0, vzHall + .025, 1.08, 2.16, .05, '#d7d5ce');
        bx(gPoli, bxDoor, .02, vzHall + .055, .92, 2.08, .04, '#f2f1eb');
        bx(gPoli, bxDoor + .33, 1.0, vzHall + .085, .06, .14, .04, '#5e646a');
        bx(gPoli, bxDoor, 2.38, vzHall + .025, 1.15, .36, .05, '#ecebe5');
        bx(gPoli, bxDoor, 2.43, vzHall + .055, .98, .24, .03, '#384652');
      }
      // Zona VIOLETA — Galpón (x = -310.5..-304.8): puerta doble más ancha y verde oscuro + ventanita alta
      bx(gPoli, -307.6, 0, 392.625, 2.65, 2.25, .06, '#1f4a2e');
      bx(gPoli, -307.6, .02, 392.665, .045, 2.20, .03, '#102819');
      bx(gPoli, -307.6, 2.44, 392.625, 1.55, .36, .05, '#ecebe5');
      bx(gPoli, -307.6, 2.49, 392.655, 1.35, .24, .03, '#384652');

      // Alambrado divisorio separando el galpón y los 2 baños de la pileta, dejando ENTRADA LIBRE desde afuera (lado kiosko)!
      {
        const azF = 394.4;
        olympicFence(vxBath, vz1, vxBath, azF, -1, 0, { h: 1.95, step: 1.8, zocalo: false });
        olympicFence(vxBath, azF, px1, azF, 0, 1, { h: 1.95, step: 2.5, zocalo: false });
      }

      addCol(vx0, vz0, vxBath, vz1);
      addCol(vxBath, vz0, vxDep, vzHall);
      addCol(vxDep, vz0, vx1, 392.6);
      mapRects.push([vx0, vz0, vx1, vz1, '#9c553c']);
    }

    // ---- KIOSKO / CANTINA (marcado en ROJO: AFUERA / más adelante del alambrado de la pileta!) ----
    // x = -304.4..-298.6, z = 387.5..393.0 (en el patio exterior entre el alambrado de la pileta y el portal blanco)
    {
      const kx0 = -304.4, kx1 = -298.6, kz0 = pz0, kz1 = 393.0;
      const kcx = (kx0 + kx1) / 2, kcz = (kz0 + kz1) / 2, kw = kx1 - kx0, kd = kz1 - kz0;
      // Base / veredita de cemento gris perimetral (photo3)
      bx(gPoli, kcx, 0, kcz, kw + .6, .14, kd + .6, '#c2bdb3');
      // Cuerpo principal de ladrillo visto
      brickWall(kcx, .14, kcz, kw, 2.86, kd);
      // Techo de chapa gris + carga superior blanca (sin solaparse, y = 3.125)
      bx(gPoli, kcx, 3.0, kcz, kw + .24, .12, kd + .24, '#7d8489');
      bx(gPoli, kcx, 3.125, kz1 - .06, kw + .14, .26, .16, '#eceae2');
      bx(gPoli, kx1 - .06, 3.125, (kz0 + kz1 - .16) / 2, .16, .26, kd - .08, '#eceae2');
      // Puerta blanca mirando a +z (hacia el patio frente al portón azul, photo3)
      bx(gPoli, kx0 + 1.05, .14, kz1 + .025, 1.0, 2.12, .05, '#f0efe9');
      bx(gPoli, kx0 + 1.05, .16, kz1 + .055, .86, 2.02, .04, '#e4e2da');
      // Ventanal amplio en +z y 2 ventanas en +x con marco blanco, mostrador y postigos verde oscuro (photo3)
      const kWin = (cxw, czw, w, alongX) => {
        const sx = alongX ? w : .07, sz = alongX ? .07 : w;
        const sxI = alongX ? w - .18 : .04, szI = alongX ? .04 : w - .18;
        const dx = alongX ? 0 : .03, dz = alongX ? .03 : 0;
        bx(gPoli, cxw, 1.18, czw, sx, 1.24, sz, '#f0efe9');
        bx(gPoli, cxw + dx, 1.26, czw + dz, sxI, 1.08, szI, '#2c5a3a');
        bx(gPoli, cxw + dx * 1.4, 1.12, czw + dz * 1.4, alongX ? w + .18 : .22, .09, alongX ? .22 : w + .18, '#e8e5dc');
      };
      kWin(kx0 + 3.55, kz1 + .025, 2.35, true);
      kWin(kx1 + .025, kz0 + 1.95, 1.55, false);
      kWin(kx1 + .025, kz0 + 3.85, 1.55, false);
      // Tacho metálico oxidado al costado del kiosko (photo4_new)
      cylIn(gPoli, kx0 + .6, .48, kz1 + 1.3, .30, .92, '#9a4a2e');
      addCol(kx0, kz0, kx1, kz1);
      mapRects.push([kx0, kz0, kx1, kz1, '#8d4c37']);
    }

    // ---- PILETAS 3D REALES HUNDIDAS Y NADABLES + SOLÁRIUM ANGOSTO EN L + DUCHAS EN EJE Z (photo1, photo2) ----
    {
      const poolBaseY = ruralReliefY(-322, 406);
      const poolGrp = new THREE.Group();
      poolGrp.position.set(0, poolBaseY, 0);
      poolGrp.userData.noRelief = true;
      poolGrp.userData.noMerge = true;
      scene.add(poolGrp);

      const SOL = '#d8d2c5', BLUE = '#2472b4', WALL_B = '#388ec9', FLOOR_B = '#277bb5';
      const mkBoxP = (cxw, y0, czw, sx, sy, sz, col, ro = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), lam({ color: col }));
        m.position.set(cxw, y0 + sy / 2, czw);
        m.castShadow = ro === 0; m.receiveShadow = true;
        if (ro) m.renderOrder = ro;
        m.userData.noRelief = true; m.userData.noMerge = true;
        poolGrp.add(m);
        return m;
      };

      // Coordenadas exactas según satélite + fotos reales:
      // Pileta principal (NEGRO): x = -336.5..-315.5 (21.0 m), z = 403.5..414.5 (11.0 m), fondo = -1.65 m
      // Pileta chiquita (ROJO, pegada al borde norte -z de la mitad este de la grande!): x = -321.5..-314.5 (7.0 m), z = 396.0..402.7 (6.7 m), fondo = -0.65 m
      // Filtro (AZUL): caseta blanca de ladrillo con techito verde pegada al borde norte del solárium en x = -329.4..-326.2, z = 398.8..401.7
      const solSlab = (ax, az, bx2, bz) => {
        mkBoxP((ax + bx2) / 2, -.18, (az + bz) / 2, bx2 - ax, .39, bz - az, SOL);
        addFloor(ax, az, bx2, bz, .21);
      };
      // Solárium pileta principal
      solSlab(-338.3, 401.7, -336.5, 416.3);   // borde oeste grande (1.8 m)
      solSlab(-336.5, 401.7, -321.5, 403.5);   // borde norte mitad oeste grande (1.8 m)
      solSlab(-336.5, 414.5, -313.7, 416.3);   // borde sur grande (1.8 m)
      solSlab(-315.5, 403.5, -313.7, 414.5);   // borde este grande (1.8 m)
      // Tabique fino entre pileta grande y pileta chica + solárium de la pileta chica (ROJO)
      solSlab(-321.5, 402.7, -314.5, 403.5);   // tabique divisorio entre ambas piletas (0.8 m)
      solSlab(-323.3, 394.4, -321.5, 402.7);   // borde oeste pileta chica (1.8 m)
      solSlab(-321.5, 394.4, -312.7, 396.0);   // borde norte pileta chica (1.6 m)
      solSlab(-314.5, 396.0, -312.7, 403.5);   // borde este pileta chica (1.8 m)
      // Saliente del solárium en esquina NO de la pileta chica y apoyo sur de ducha
      solSlab(-324.4, 395.5, -323.3, 398.5);
      solSlab(-333.2, 416.3, -330.0, 417.5);

      // Filo exterior azul pintado del solárium (fotos reales)
      mkBoxP((-338.3 - 323.3) / 2, -.05, 401.65, 15.0, .265, .10, BLUE);
      mkBoxP((-338.3 - 313.7) / 2, -.05, 416.35, 24.6, .265, .10, BLUE);
      mkBoxP(-338.35, -.05, (401.7 + 416.3) / 2, .10, .265, 14.6, BLUE);
      mkBoxP(-313.65, -.05, (403.5 + 416.3) / 2, .10, .265, 12.8, BLUE);
      mkBoxP((-323.3 - 312.7) / 2, -.05, 394.35, 10.6, .265, .10, BLUE);
      mkBoxP(-312.65, -.05, (394.4 + 403.5) / 2, .10, .265, 9.1, BLUE);
      mkBoxP(-323.35, -.05, (398.5 + 401.7) / 2, .10, .265, 3.2, BLUE);

      // Recorte stencil (stencilRef: 2) para agujerear el terreno verde y mostrar las piletas 3D hundidas
      const poolMarcaMat = new THREE.ShaderMaterial({
        vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n#include <logdepthbuf_vertex>\n}',
        fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nvoid main(){ gl_FragColor = vec4(0.0);\n#ifdef USE_LOGDEPTHBUF\ngl_FragDepth = log2(max(1.0, vFragDepth * .95 - .1)) * logDepthBufFC * .5;\n#else\ngl_FragDepth = gl_FragCoord.z;\n#endif\n}',
        colorWrite: false, depthWrite: false, side: THREE.DoubleSide,
        stencilWrite: true, stencilRef: 2, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
      });
      const poolCapMat = new THREE.ShaderMaterial({
        stencilWrite: true, stencilRef: 2, stencilFunc: THREE.EqualStencilFunc,
        vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); gl_FragDepth = 1.0; }',
        colorWrite: false, depthWrite: true, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide,
      });

      // Shader de agua celeste/turquesa animada, translúcida y visible desde arriba y desde abajo al sumergirse
      const poolUni = { uTime: { value: 0 } };
      const poolWaterMat = new THREE.MeshPhongMaterial({ color: 0x3ec2ee, specular: 0xcff2ff, shininess: 95, transparent: true, opacity: .58, depthWrite: false, side: THREE.DoubleSide });
      poolWaterMat.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, poolUni);
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vPWP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vPWP;')
          .replace('#include <color_fragment>', `#include <color_fragment>
float w1 = sin(vPWP.x * 1.9 + uTime * 2.1) * cos(vPWP.z * 2.3 - uTime * 1.7);
float w2 = sin((vPWP.x - vPWP.z) * 3.4 - uTime * 2.8);
float caus = smoothstep(.25, .95, (w1 + w2) * .5 + .5);
diffuseColor.rgb = mix(vec3(.14, .64, .88), vec3(.52, .88, .98), caus * .55);`);
      };
      anims.push(t => { poolUni.uTime.value = t % 3600; });

      const buildRealPool = (ax, az, bx2, bz, floorY, waterY, lanes = false) => {
        const pcx = (ax + bx2) / 2, pcz = (az + bz) / 2, pw = bx2 - ax, pd = bz - az;
        const wallH = .21 - floorY;
        // 1) Stencil + Depth Clear en la boca de la pileta (y = +0.13)
        const maskGeo = new THREE.PlaneGeometry(pw, pd).rotateX(-Math.PI / 2);
        const mk = new THREE.Mesh(maskGeo, poolMarcaMat);
        mk.position.set(pcx, .13, pcz); mk.renderOrder = -8.5; mk.userData.noRelief = true; mk.userData.noMerge = true; poolGrp.add(mk);
        const cp = new THREE.Mesh(maskGeo, poolCapMat);
        cp.position.set(pcx, .13, pcz); cp.renderOrder = -8; cp.userData.noRelief = true; cp.userData.noMerge = true; poolGrp.add(cp);

        // 2) Vaso 3D hundido (piso + andariveles + 4 paredes azules bajando hasta floorY)
        mkBoxP(pcx, floorY - .08, pcz, pw + .1, .08, pd + .1, FLOOR_B, -7);
        if (lanes) {
          for (let k = 1; k < 5; k++) {
            const lz = az + k * (pd / 5);
            mkBoxP(pcx, floorY + .005, lz, pw - 1.2, .015, .12, '#175488', -7);
          }
        }
        mkBoxP(pcx, floorY, az + .05, pw, wallH, .10, WALL_B, -7);
        mkBoxP(pcx, floorY, bz - .05, pw, wallH, .10, WALL_B, -7);
        mkBoxP(ax + .05, floorY, pcz, .10, wallH, pd - .2, WALL_B, -7);
        mkBoxP(bx2 - .05, floorY, pcz, .10, wallH, pd - .2, WALL_B, -7);

        // 3) Reborde superior pintado azul alrededor del vaso (y = 0.212, sin solaparse)
        mkBoxP(pcx, .212, az - .09, pw + .36, .022, .18, BLUE);
        mkBoxP(pcx, .212, bz + .09, pw + .36, .022, .18, BLUE);
        mkBoxP(ax - .09, .212, pcz, .18, .022, pd, BLUE);
        mkBoxP(bx2 + .09, .212, pcz, .18, .022, pd, BLUE);

        // 4) Superficie de agua animada translúcida
        const wm = new THREE.Mesh(new THREE.PlaneGeometry(pw - .12, pd - .12).rotateX(-Math.PI / 2), poolWaterMat);
        wm.position.set(pcx, waterY, pcz); wm.renderOrder = -2; wm.userData.noRelief = true; wm.userData.noMerge = true; poolGrp.add(wm);

        // 5) Registrar pileta nadable (sin choques: la gente se tira y los vehículos se caen adentro, ver "Piletas" en game.js)
        swimPools.push({ x0: ax + .15, z0: az + .15, x1: bx2 - .15, z1: bz - .15, waterY: poolBaseY + waterY, floorY: poolBaseY + floorY });
        mapRects.push([ax, az, bx2, bz, lanes ? '#2c94ca' : '#65c4ea']);
      };

      // Pileta principal (NEGRO: 21.0 × 11.0 m, 1.71 m de agua — nadable y sumergible!)
      buildRealPool(-336.5, 403.5, -315.5, 414.5, -1.65, .06, true);
      // 2 escaleritas metálicas plateadas bajando hasta el fondo en el borde este y 1 en el norte
      for (const lz of [405.4, 412.6]) {
        for (const dz of [-.24, .24]) {
          poleIn(poolGrp, [-315.22, .21, lz + dz], [-315.22, .94, lz + dz], .024, '#dfe4e8');
          poleIn(poolGrp, [-315.22, .94, lz + dz], [-315.62, .94, lz + dz], .024, '#dfe4e8');
          poleIn(poolGrp, [-315.62, .94, lz + dz], [-315.62, -1.35, lz + dz], .024, '#dfe4e8');
        }
        for (const sy of [-1.05, -.65, -.25, .15]) mkBoxP(-315.62, sy, lz, .07, .035, .48, '#dfe4e8', -6);
      }

      // Pileta chiquita (ROJO: pegada al norte de la mitad este, 7.0 × 6.7 m, 0.71 m de agua)
      buildRealPool(-321.5, 396.0, -314.5, 402.7, -.65, .06, false);
      // Escalinata real de 3 escalones celestes en la esquina NO de la pileta chica
      mkBoxP(-320.85, -.65, 396.65, 1.15, .22, 1.25, '#6fcbf0', -6);
      mkBoxP(-321.05, -.43, 396.48, .78, .22, .88, '#85d6f5', -6);
      mkBoxP(-321.22, -.21, 396.32, .45, .22, .52, '#9ce0fa', -6);

      // Duchas exteriores / Lavapiés azul PEGADO al borde este (sin hueco!), con borde elevado y caños más altos (3.15 m)
      {
        const dx = -313.05, dz = 403.5, dw = 1.35, dl = 4.30;
        mkBoxP(dx, .16, dz, dw, .22, dl, BLUE);                           // base piletón
        // Pequeño borde elevado en los 4 lados del lavapiés
        mkBoxP(dx, .38, dz - dl / 2 + .07, dw, .10, .14, '#3a8fd0');
        mkBoxP(dx, .38, dz + dl / 2 - .07, dw, .10, .14, '#3a8fd0');
        mkBoxP(dx - dw / 2 + .07, .38, dz, .14, .10, dl, '#3a8fd0');
        mkBoxP(dx + dw / 2 - .07, .38, dz, .14, .10, dl, '#3a8fd0');
        for (const sz of [402.3, 404.7]) {
          poleIn(poolGrp, [dx, .38, sz], [dx, 3.15, sz], .042, '#4ba2df');
          poleIn(poolGrp, [dx, 3.12, sz - .34], [dx, 3.12, sz + .34], .024, '#7d8a94');
        }
      }
      // Ducha celeste en el rectángulo saliente oeste de la pileta chica (-324.4..-323.3, 395.5..398.5) — más bajita
      {
        const dx = -323.85, dz = 397.0, dw = 1.05, dl = 2.65;
        mkBoxP(dx, .21, dz, dw, .14, dl, '#3ca2dc');
        mkBoxP(dx, .35, dz - dl / 2 + .06, dw, .08, .12, '#62bcf0');
        mkBoxP(dx, .35, dz + dl / 2 - .06, dw, .08, .12, '#62bcf0');
        mkBoxP(dx - dw / 2 + .06, .35, dz, .12, .08, dl, '#62bcf0');
        mkBoxP(dx + dw / 2 - .06, .35, dz, .12, .08, dl, '#62bcf0');
        poleIn(poolGrp, [dx, .35, dz], [dx, 2.35, dz], .04, '#4eb4ec');
        poleIn(poolGrp, [dx, 2.32, dz], [dx + .38, 2.32, dz], .024, '#7d8a94');
      }
      // Ducha celeste en el rectángulo saliente sur de la pileta grande (-333.2..-330.0, 416.3..417.5)
      {
        const dx = -331.6, dz = 416.9, dw = 2.85, dl = 1.10;
        mkBoxP(dx, .21, dz, dw, .14, dl, '#3ca2dc');
        mkBoxP(dx, .35, dz - dl / 2 + .06, dw, .08, .12, '#62bcf0');
        mkBoxP(dx, .35, dz + dl / 2 - .06, dw, .08, .12, '#62bcf0');
        mkBoxP(dx - dw / 2 + .06, .35, dz, .12, .08, dl, '#62bcf0');
        mkBoxP(dx + dw / 2 - .06, .35, dz, .12, .08, dl, '#62bcf0');
        poleIn(poolGrp, [dx, .35, dz], [dx, 3.15, dz], .04, '#4eb4ec');
        poleIn(poolGrp, [dx, 3.12, dz], [dx, 3.12, dz - .38], .024, '#7d8a94');
      }
      // Marcar todos los hijos de poolGrp como noRelief/noMerge para mantener el espejo de agua 100% horizontal
      poolGrp.traverse(ch => { ch.userData.noRelief = true; ch.userData.noMerge = true; });

      // Caseta blanca de FILTRO/BOMBA (AZUL en satélite, fotos reales 3 y 4): ladrillo blanco + techito verde oscuro a dos aguas pegada al borde norte de la pileta principal
      bx(gPoli, -327.8, .05, 400.2, 3.2, 1.38, 2.5, '#f0eee8');
      bx(gPoli, -327.8, .35, 401.47, .42, .16, .04, '#2f3438'); // rejilla ventilación baja
      bx(gPoli, -327.8, 1.12, 401.47, .42, .16, .04, '#2f3438'); // rejilla ventilación alta
      gableIn(gPoli, -327.8, 1.43, 400.2, 3.45, .52, 2.75, '#265c3b', 0);
      addCol(-329.4, 398.95, -326.2, 401.45);
      // Cantero blanco con plantita/arbusto entre el filtro azul y la pileta chica (foto real 3!)
      bx(gPoli, -324.8, .05, 399.8, 1.8, .32, 1.5, '#eceae2');
      bx(gPoli, -324.8, .37, 399.8, 1.9, .05, 1.6, BLUE);
      addBush(-324.8, 399.8, .75, .36);
      // 2 techitos de sombra VERDES en diagonal hacia el lado este (+x) con mesitas largas al otro costado (-x) SIN bancos
      for (const [gxS, gzS, mxS, mzS] of [
        [-326.2, 419.0, -329.2, 419.1],
        [-318.8, 419.0, -321.8, 419.1],
      ]) {
        const sg = group(gxS, gzS, 0.52);
        for (const sx of [-1.25, 1.25]) for (const sz of [-.95, .95]) bx(sg, sx, 0, sz, .08, 2.25, .08, '#4d5d51');
        gableIn(sg, 0, 2.25, 0, 2.75, .55, 2.15, '#2f6a3f', 0);
        addCol(gxS - 1.2, gzS - 1.1, gxS + 1.2, gzS + 1.1, 2.3);
        // Mesita celeste al lado, orientación inversa (eje Z), más larga (2.65 m) y SIN bancos para sentarse
        const mg = group(mxS, mzS, Math.PI / 2);
        bx(mg, 0, .74, 0, 2.65, .08, .85, '#3b88cc');
        for (const lx of [-.95, .95]) bx(mg, lx, 0, 0, .14, .74, .7, '#eae7de');
        addCol(mxS - .5, mzS - 1.35, mxS + .5, mzS + 1.35);
      }
      // Techito DOBLE de ancho (5.45 m) en la orientación diagonal opuesta abajo del árbol grande (sin mesita al lado)
      {
        const dg = group(-340.2, 414.5, -1.05);
        for (const sx of [-2.55, 0, 2.55]) for (const sz of [-.95, .95]) bx(dg, sx, 0, sz, .08, 2.25, .08, '#4d5d51');
        gableIn(dg, 0, 2.25, 0, 5.45, .62, 2.15, '#2f6a3f', 0);
        addCol(-342.0, 412.2, -338.4, 416.8, 2.3);
      }
    }

    // Cerco interior de la zona de pileta (sur z = 421.5 y este x = -304.8 arrancando desde z = 394.4 para dejar entrada libre al galpón desde afuera!)
    olympicFence(px0, pz1, px1, pz1, 0, 1, { h: 1.95, step: 2.6, zocalo: true });
    olympicFence(px1, 394.4, px1, 397.2, 1, 0, { h: 1.95, step: 2.6, zocalo: true });
    olympicFence(px1, 401.2, px1, pz1, 1, 0, { h: 1.95, step: 2.6, zocalo: true });

    // Portón metálico azul doble de ingreso a la pileta (z = 397.2..401.2 — 4 m libres, corrido hacia la izquierda / pileta!)
    {
      const pg = group(px1, 397.2, 0);
      bx(pg, 0, 0, 0, .14, 2.05, .14, '#c4bfb3');
      bx(pg, 0, 0, 4.0, .14, 2.05, .14, '#c4bfb3');
      for (const [hz, ry] of [[.08, .28], [3.92, -.28]]) {
        const h1 = new THREE.Group(); h1.position.set(0, 0, hz); h1.rotation.y = ry;
        bx(h1, -.85, .08, 0, 1.65, .06, .05, '#2b6cb0'); bx(h1, -.85, 1.92, 0, 1.65, .06, .05, '#2b6cb0');
        bx(h1, -.85, 1.0, 0, 1.65, .05, .05, '#2b6cb0'); bx(h1, -1.65, .08, 0, .06, 1.9, .05, '#2b6cb0');
        const m1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), chainMeshMat); m1.position.set(-.85, 1.0, 0); h1.add(m1);
        pg.add(h1);
      }
    }

    // Arbustos en el alambrado sur de la pileta SOLAMENTE en la parte más derecha (+x, x = -315.5..-305.5 — photo4_new)
    for (let bxA = -315.2; bxA <= -305.6; bxA += 1.55) {
      addBush(bxA, pz1 - .55, R(.85, 1.15), .05);
    }

    // Árboles dentro de la pileta (contra el tapial oeste + frente al galpón del otro lado del alambrado + esquina contra los parrilleros!)
    for (const [tx, tz, sc] of [
      [-341.8, 391.2, 1.25], [-341.5, 400.5, 1.3], [-341.6, 410.0, 1.15],
      [-340.5, 418.2, 1.35],
      [-325.2, 396.4, 1.15], // atrás de la ducha de la pileta chiquita
      [-308.5, 396.6, 1.15], // frente al galpón del otro lado del alambrado
      [-306.8, 419.2, 1.35], // esquina SE contra los parrilleros
    ]) treeSpots.push([tx, tz, sc, false]);
  }

  // =========================================================================
  // 3) TECHITO / QUINCHO ABIERTO DE TECHO VERDE AL COSTADO ESTE DE LA PILETA
  //    x = -304.2..-295.8 (8.4 m), z = 407.5..421.5 (14.0 m) — termina exactamente donde termina el alambrado de la pileta (z = 421.5)!
  //    Parrilleros adentro contra el alambrado de la pileta SOLAMENTE en la parte trasera
  // =========================================================================
  {
    const qx0 = -304.2, qx1 = -295.8, qz0 = 407.5, qz1 = 421.5;
    const qcx = (qx0 + qx1) / 2, qcz = (qz0 + qz1) / 2, qw = qx1 - qx0, qd = qz1 - qz0;
    const qg = group(qcx, qcz);
    // Piso de hormigón gris del techito (100% transitable!)
    flat.rect(qx0 - .35, qz0 - .35, qx1 + .35, qz1 + .35, .056, '#b7b3a9');
    // Columnas metálicas oscuras perimetrales (solo las columnas llevan colisión!)
    for (const lx of [-qw / 2 + .2, qw / 2 - .2]) {
      for (const lz of [-qd / 2 + .2, -qd / 6, qd / 6, qd / 2 - .2]) {
        bx(qg, lx, 0, lz, .18, 2.75, .18, '#262a2e');
        addCol(qcx + lx - .14, qcz + lz - .14, qcx + lx + .14, qcz + lz + .14, 2.8);
      }
    }
    // Vigas laterales corriendo en Z y cerchas metálicas blancas en X (frente triangular hacia la entrada -z, photo4_new)
    for (const lx of [-qw / 2 + .2, qw / 2 - .2]) bx(qg, lx, 2.66, 0, .12, .14, qd, '#e6e8ea');
    for (const lz of [-qd / 2 + .2, -qd / 6, qd / 6, qd / 2 - .2]) {
      poleIn(qg, [-qw / 2 + .2, 2.72, lz], [qw / 2 - .2, 2.72, lz], .04, '#e6e8ea');
      poleIn(qg, [-qw / 2 + .2, 2.72, lz], [0, 3.68, lz], .045, '#e6e8ea');
      poleIn(qg, [qw / 2 - .2, 2.72, lz], [0, 3.68, lz], .045, '#e6e8ea');
      poleIn(qg, [0, 2.72, lz], [0, 3.68, lz], .035, '#e6e8ea');
      for (const s of [-1, 1]) poleIn(qg, [s * qw * .25, 2.72, lz], [s * qw * .25, 3.20, lz], .028, '#e6e8ea');
    }
    // Dos faldones de techo verde oscuro a dos aguas cayendo hacia -x (pileta) y +x (patio)
    const halfSpan = qw / 2 + .42, rise = 1.02, slope = Math.hypot(halfSpan, rise), ang = Math.atan2(rise, halfSpan);
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(slope, .09, qd + .65), lam({ color: '#3b6a44' }));
      f.position.set(s * halfSpan / 2, 2.74 + rise / 2, 0);
      f.rotation.z = -s * ang; f.castShadow = f.receiveShadow = true; qg.add(f);
    }
    // Cumbrera verde corriendo en Z
    bx(qg, 0, 2.74 + rise + .02, 0, .24, .08, qd + .70, '#2f5837');

    // Parrilleros adentro contra el alambrado de la pileta (-x), SOLAMENTE en la parte trasera (z = 415.5..421.2)
    for (const pzP of [416.2, 418.3, 420.4]) {
      const lx = -qw / 2 + .55, lz = pzP - qcz;
      bx(qg, lx, 0, lz, .88, .92, 1.85, '#9b5840');           // base de ladrillo
      bx(qg, lx, .92, lz, .94, .08, 1.92, '#ccc7bc');        // mesada de hormigón
      bx(qg, lx - .34, 1.0, lz, .18, .95, 1.85, '#8f4f39');  // respaldo contra el alambrado de la pileta
      bx(qg, lx + .06, 1.0, lz, .66, .06, 1.45, '#2e3236');  // parrilla metálica / brasero
      addCol(qx0, pzP - .95, qx0 + 1.05, pzP + .95, 1.95);
    }
    mapRects.push([qx0, qz0, qx1, qz1, '#3b6a44']);
  }

  // =========================================================================
  // 4) PLAYÓN POLIDEPORTIVO DE BÁSQUET / FUTSAL (sv02, sv03, sv04, satelital)
  //    x = -286.5..-267.5 (19 m), z = 388.5..401.5 (13 m)
  // =========================================================================
  {
    const bx0 = -286.5, bx1 = -267.5, bz0 = 388.5, bz1 = 401.5;
    const bxc = (bx0 + bx1) / 2, bzc = (bz0 + bz1) / 2;
    flat.rect(bx0, bz0, bx1, bz1, .056, '#65696f');
    // Leves parches de desgaste del hormigón
    flat.rect(bx0 + 3, bz0 + 2, bx0 + 8, bz1 - 2, .0575, '#70747a');
    flat.rect(bx1 - 8, bz0 + 3, bx1 - 3, bz1 - 3, .0575, '#5d6167');
    mapRects.push([bx0, bz0, bx1, bz1, '#65696f']);

    // Helper: torre/tablero de básquet blanco con recuadro negro y aro naranja (sv03, sv04)
    const addHoop = (hx, hz, ry, big = true) => {
      const hg = group(hx, hz, ry);
      const h = big ? 3.15 : 2.75, bw = big ? 1.65 : 1.25, bh = big ? 1.05 : .82;
      poleIn(hg, [0, 0, -.55], [0, h + .2, -.55], .065, '#ecebe6');
      poleIn(hg, [0, h + .18, -.55], [0, h + .18, 0], .06, '#ecebe6');
      poleIn(hg, [0, h - .45, -.55], [0, h + .12, -.05], .04, '#ecebe6');
      boxIn(hg, 0, h + .22, .02, bw, bh, .06, '#f4f4f0');
      boxIn(hg, 0, h + .08, .06, .56, .42, .02, '#282c30');
      boxIn(hg, 0, h + .08, .072, .46, .32, .015, '#f4f4f0');
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.23, .024, 6, 16).rotateX(Math.PI / 2), lam({ color: 0xe0601e }));
      rim.position.set(0, h - .08, .31); hg.add(rim);
      addCol(hx - .25, hz - .25, hx + .25, hz + .25);
    };
    // 2 arcos de futsal blancos + 2 torres principales de básquet exactamente enfrentadas en ambos extremos
    for (const s of [-1, 1]) {
      const gx = s < 0 ? bx0 + .4 : bx1 - .4, ry = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      const ag = group(gx, bzc, ry);
      poleIn(ag, [-1.5, 0, 0], [-1.5, 2.05, 0], .055, '#ecebe6');
      poleIn(ag, [1.5, 0, 0], [1.5, 2.05, 0], .055, '#ecebe6');
      poleIn(ag, [-1.5, 2.05, 0], [1.5, 2.05, 0], .055, '#ecebe6');
      poleIn(ag, [-1.5, 2.05, 0], [-1.5, 0, -.9], .032, '#cfd3d6');
      poleIn(ag, [1.5, 2.05, 0], [1.5, 0, -.9], .032, '#cfd3d6');
      addHoop(gx - s * .35, bzc, ry, true);
    }
  }

  // =========================================================================
  // 5) ARBOLEDA CENTRAL, MESAS CELESTES Y ASADORES (sv01..sv04, satelital)
  // =========================================================================
  {
    for (const [tx, tz, sc] of [
      [-288.5, 412.5, 1.2], [-284.5, 409.5, 1.25], [-281.0, 414.5, 1.3],
      [-276.8, 410.5, 1.15], [-283.0, 419.5, 1.1], [-278.0, 418.0, 1.0]
    ]) treeSpots.push([tx, tz, sc, false]);

    // 5 mesas de camping con bancos pintadas celeste/azul y blanco (sv01..sv04)
    for (const [mx, mz, ry] of [
      [-287.5, 412.0, .1], [-284.2, 413.2, -.08], [-281.0, 411.5, .05],
      [-277.5, 413.2, -.1], [-283.8, 417.2, .15]
    ]) {
      const mg = group(mx, mz, ry);
      bx(mg, 0, .74, 0, 1.9, .08, .85, '#3b88cc');
      for (const lx of [-.65, .65]) bx(mg, lx, 0, 0, .14, .74, .7, '#eae7de');
      for (const sz of [-.72, .72]) {
        bx(mg, 0, .44, sz, 1.9, .07, .32, '#3b88cc');
        for (const lx of [-.65, .65]) bx(mg, lx, 0, sz, .12, .44, .26, '#eae7de');
      }
      addCol(mx - 1.0, mz - .9, mx + 1.0, mz + .9);
    }
    // 2 parrilleros/asadores bajos blancos al borde de la arboleda (sv03, sv04)
    for (const [ax, az] of [[-276.2, 408.2], [-281.5, 406.8]]) {
      bx(gPoli, ax, 0, az, 1.7, .95, .85, '#e8e5dc');
      bx(gPoli, ax, .95, az - .25, 1.7, .42, .22, '#e8e5dc');
      bx(gPoli, ax, .95, az + .08, 1.45, .06, .52, '#3a3d40');
      addCol(ax - .9, az - .45, ax + .9, az + .45);
    }
  }

  // =========================================================================
  // 6) CANCHA DE TENIS DE POLVO DE LADRILLO (sv05, sv06, sv07, satelital)
  //    x = -264.5..-240.2 (24.3 m), z = 388.2..404.2 (16.0 m)
  // =========================================================================
  {
    const tx0 = -264.5, tx1 = FX1, tz0 = FZ0, tz1 = 404.2;
    const tcx = (tx0 + tx1) / 2, tcz = (tz0 + tz1) / 2;
    flat.rect(tx0, tz0, tx1, tz1, .056, '#c96a3e');
    mapRects.push([tx0, tz0, tx1, tz1, '#c96a3e']);
    // Líneas reglamentarias blancas
    const TL = (ax, az, bx2, bz) => flat.rect(Math.min(ax, bx2) - .045, Math.min(az, bz) - .045, Math.max(ax, bx2) + .045, Math.max(az, bz) + .045, .062, '#f5f5f2');
    const hl = 10.6, hw = 5.3, hws = 4.0, srv = 5.8;
    TL(tcx - hl, tcz - hw, tcx + hl, tcz - hw); TL(tcx - hl, tcz + hw, tcx + hl, tcz + hw);
    TL(tcx - hl, tcz - hw, tcx - hl, tcz + hw); TL(tcx + hl, tcz - hw, tcx + hl, tcz + hw);
    TL(tcx - hl, tcz - hws, tcx + hl, tcz - hws); TL(tcx - hl, tcz + hws, tcx + hl, tcz + hws);
    TL(tcx - srv, tcz - hws, tcx - srv, tcz + hws); TL(tcx + srv, tcz - hws, tcx + srv, tcz + hws);
    TL(tcx - srv, tcz, tcx + srv, tcz);
    // Red central
    {
      const ng = group(tcx, tcz, Math.PI / 2);
      poleIn(ng, [-6.0, 0, 0], [-6.0, 1.08, 0], .05, '#2a3846');
      poleIn(ng, [6.0, 0, 0], [6.0, 1.08, 0], .05, '#2a3846');
      bx(ng, 0, .12, 0, 12.0, .86, .04, '#2d3136');
      bx(ng, 0, .98, 0, 12.0, .08, .06, '#f4f4f0');
      addCol(tcx - .2, tcz - 6.1, tcx + .2, tcz + 6.1);
    }
    // Cerco alto de tenis (3.8 m) con zócalo de hormigón en los 4 lados + puerta abierta al sur
    const tennisFence = (ax, az, bx2, bz, ox, oz) => {
      olympicFence(ax, az, bx2, bz, ox, oz, { h: 2.1, step: 3.0, zocalo: true, col: true });
      // Extensión metálica superior hasta 3.8 m (sv06)
      const l = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(l / 4.2));
      const yaw = Math.atan2(-(bz - az), bx2 - ax);
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        poles.add(ax + (bx2 - ax) * t, 2.0, az + (bz - az) * t, .055, 1.85, .055, 0, '#6a4c3e');
      }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, 1.75), chainMeshMat);
      m.position.set((ax + bx2) / 2, 2.95, (az + bz) / 2); m.rotation.y = yaw; gPoli.add(m);
    };
    tennisFence(tx0, tz0, tx1, tz0, 0, -1);                    // norte (frente calle)
    tennisFence(tx1, tz0, tx1, tz1, 1, 0);                     // este (sv06)
    tennisFence(tx0, tz0, tx0, tz1, -1, 0);                    // oeste (hacia playón)
    tennisFence(tx0, tz1, tcx - 1.2, tz1, 0, 1);               // sur (puerta abierta en centro)
    tennisFence(tcx + 1.2, tz1, tx1, tz1, 0, 1);

    // Lona verde menta TOPPER en el frente norte (sv05, x = -250.1..-240.0)
    {
      const l = 10.1, tMesh = new THREE.Mesh(new THREE.PlaneGeometry(l, 1.48), topperMat);
      tMesh.position.set(-245.05, 1.22, tz0 - .09); gPoli.add(tMesh);
    }
    // Cinta cubre-cerco verde oscuro en el costado este (sv06) y oeste
    {
      const eMesh = new THREE.Mesh(new THREE.PlaneGeometry(tz1 - tz0 - .4, 1.25), greenShadeMat);
      eMesh.position.set(tx1 + .09, 1.25, tcz); eMesh.rotation.y = Math.PI / 2; gPoli.add(eMesh);
      const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(tz1 - tz0 - .4, 1.25), greenShadeMat);
      wMesh.position.set(tx0 - .09, 1.25, tcz); wMesh.rotation.y = Math.PI / 2; gPoli.add(wMesh);
    }
    // Casita de ladrillo pintado blanco/gris (sv05, pegada al borde norte)
    bx(gPoli, -251.5, 0, tz0 + 1.15, 2.5, 2.35, 2.1, '#dcd8cf');
    bx(gPoli, -251.5, 2.35, tz0 + 1.15, 2.7, .14, 2.3, '#7d858c');
    bx(gPoli, -251.5, 0, tz0 + 2.22, .85, 1.9, .05, '#594233');
    addCol(-252.8, tz0, -250.2, tz0 + 2.3);
    // Carrito/rodillo metálico blanco al costado de la casita (sv05)
    {
      const rg = group(-254.4, tz0 + 1.15);
      cylIn(rg, 0, .34, 0, .34, 1.15, '#d8dce0', Math.PI / 2);
      poleIn(rg, [-.58, .34, 0], [-.32, 1.05, 1.0], .028, '#e8ecee');
      poleIn(rg, [.58, .34, 0], [.32, 1.05, 1.0], .028, '#e8ecee');
      poleIn(rg, [-.32, 1.05, 1.0], [.32, 1.05, 1.0], .028, '#e8ecee');
    }
    // 4 torres de iluminación de la cancha de tenis (sv05, sv06)
    for (const [lx, lz] of [[tx0 + 4.5, tz0 - .35], [tx1 - 4.5, tz0 - .35], [tx0 + 4.5, tz1 + .35], [tx1 - 4.5, tz1 + .35]]) {
      poles.add(lx, 0, lz, .14, 8.8, .14, 0, '#7c8288');
      trims.add(lx, 8.8, lz, 1.1, .32, .28, 0, '#eef2f5');
    }
  }

  // =========================================================================
  // 7) CANCHA DE BEACH VÓLEY + PLAYÓN Y PORTÓN VEHICULAR ESTE (sv07, satelital)
  // =========================================================================
  {
    const vx0 = -264.8, vx1 = -249.2, vz0 = 406.6, vz1 = 417.6;
    const vcx = (vx0 + vx1) / 2, vcz = (vz0 + vz1) / 2;
    flat.rect(vx0, vz0, vx1, vz1, .056, '#e1d1a4');
    for (let k = 0; k < 12; k++) {
      const rx = R(vx0 + 1, vx1 - 1), rz = R(vz0 + 1, vz1 - 1);
      flat.rect(rx - .7, rz - .45, rx + .7, rz + .45, .059, '#d1bd8a');
    }
    // Borde bajo de madera/cemento rodeando la arena
    bx(gPoli, vcx, .05, vz0, vx1 - vx0, .14, .16, '#b8a88a');
    bx(gPoli, vcx, .05, vz1, vx1 - vx0, .14, .16, '#b8a88a');
    bx(gPoli, vx0, .05, vcz, .16, .14, vz1 - vz0, '#b8a88a');
    bx(gPoli, vx1, .05, vcz, .16, .14, vz1 - vz0, '#b8a88a');
    // Red de beach vóley
    const ng = group(vcx, vcz, Math.PI / 2);
    poleIn(ng, [-4.2, 0, 0], [-4.2, 2.5, 0], .05, '#7a6c5a');
    poleIn(ng, [4.2, 0, 0], [4.2, 2.5, 0], .05, '#7a6c5a');
    const net = new THREE.Mesh(new THREE.PlaneGeometry(8.4, .92), new THREE.MeshLambertMaterial({ color: 0x35383c, transparent: true, opacity: .52, side: THREE.DoubleSide }));
    net.position.set(0, 1.98, 0); ng.add(net);
    bx(ng, 0, 2.42, 0, 8.4, .06, .05, '#f0f0ec');
    addCol(vcx - .15, vcz - 4.3, vcx + .15, vcz - 4.1);
    addCol(vcx - .15, vcz + 4.1, vcx + .15, vcz + 4.3);
    mapRects.push([vx0, vz0, vx1, vz1, '#e1d1a4']);

    // Playón de hormigón + portón vehicular este (sv07, x = -239.8, z = 423.5)
    flat.rect(-248.5, 419.5, -236.9, 427.5, .055, '#ccc8bd');
    const eg = group(FX1, 420.5);
    bx(eg, 0, 0, 0, .15, 2.15, .15, '#c4bfb4'); bx(eg, 0, 0, 6.0, .15, 2.15, .15, '#c4bfb4');
    // Hoja norte abierta hacia adentro (-x) para entrar vehículos libremente
    const eh = new THREE.Group(); eh.position.set(0, 0, .08); eh.rotation.y = -.15;
    bx(eh, -1.5, .1, 0, 2.95, .07, .06, '#cfd4d8'); bx(eh, -1.5, 2.0, 0, 2.95, .07, .06, '#cfd4d8');
    bx(eh, -1.5, 1.05, 0, 2.95, .05, .05, '#cfd4d8'); bx(eh, -2.95, .1, 0, .07, 1.95, .06, '#cfd4d8');
    const em = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.85), chainMeshMat); em.position.set(-1.5, 1.05, 0); eh.add(em);
    eg.add(eh);
  }

  // =========================================================================
  // 8) CANCHA DE FÚTBOL PRINCIPAL (marcada en AZUL — sv07, sv08, sv09, satelital)
  //    Alineada paralela al predio (ry = 0), centro (-296, 460), 76 m × 46 m
  //    Arcos en x = -334 y x = -258 (sincronizado con src/gameplay/penales.js!)
  // =========================================================================
  {
    const gx = -296.0, gz = 460.0, HL = 38.0, HW = 23.0;
    const fx0 = gx - HL, fx1 = gx + HL, fz0 = gz - HW, fz1 = gz + HW;
    flat.rect(fx0 - 2.6, fz0 - 2.6, fx1 + 2.6, fz1 + 2.6, .052, '#538238');
    // Césped rústico de cancha de pueblo (variaciones naturales de pasto sin franjas de estadio ni rectángulos en los arcos)
    for (let k = 0; k < 28; k++) {
      const rx = R(fx0 + 3, fx1 - 3), rz = R(fz0 + 2, fz1 - 2), rw = R(2.2, 6.5), rd = R(1.8, 4.8);
      const colP = k % 3 === 0 ? '#628a3d' : k % 3 === 1 ? '#4b7832' : '#6c8743';
      flat.rect(rx - rw, rz - rd, rx + rw, rz + rd, .0532 + (k % 3) * .0003, colP);
    }

    // Líneas reglamentarias blancas algo gastadas (y = 0.058)
    const LN = (ax, az, bx2, bz) => flat.rect(Math.min(ax, bx2) - .07, Math.min(az, bz) - .07, Math.max(ax, bx2) + .07, Math.max(az, bz) + .07, .058, '#e3e1d6');
    LN(fx0, fz0, fx1, fz0); LN(fx0, fz1, fx1, fz1); LN(fx0, fz0, fx0, fz1); LN(fx1, fz0, fx1, fz1);
    LN(gx, fz0, gx, fz1);
    // Círculo central + punto central
    {
      const ring = [];
      for (let k = 0; k <= 36; k++) { const t = k / 36 * Math.PI * 2; ring.push([gx + Math.cos(t) * 7.5, gz + Math.sin(t) * 7.5]); }
      flat.ribbon(ring, .14, .058, '#f4f4f2');
      flat.rect(gx - .25, gz - .25, gx + .25, gz + .25, .059, '#f4f4f2');
    }
    // Áreas grandes, áreas chicas, puntos penales (a 11 m exactos para penales.js!) y medialunas
    for (const s of [-1, 1]) {
      const e = gx + s * HL, dir = -s;
      const aG = e + dir * 14.5, aC = e + dir * 5.2, pen = e + dir * 11.0;
      LN(e, gz - 15, aG, gz - 15); LN(e, gz + 15, aG, gz + 15); LN(aG, gz - 15, aG, gz + 15);
      LN(e, gz - 7.0, aC, gz - 7.0); LN(e, gz + 7.0, aC, gz + 7.0); LN(aC, gz - 7.0, aC, gz + 7.0);
      flat.rect(pen - .22, gz - .22, pen + .22, gz + .22, .059, '#f4f4f2');
      // Medialuna de área (radio 7.5 m desde punto penal, por fuera de la línea del área grande)
      const arc = [];
      for (let k = 0; k <= 18; k++) {
        const a = -0.92 + (k / 18) * 1.84;
        const ax = pen + dir * Math.cos(a) * 7.5, az = gz + Math.sin(a) * 7.5;
        if ((dir > 0 && ax >= aG) || (dir < 0 && ax <= aG)) arc.push([ax, az]);
      }
      if (arc.length >= 2) flat.ribbon(arc, .14, .058, '#f4f4f2');

      // Arco reglamentario blanco (7.32 m × 2.44 m) con red blanca semi-transparente (sv09)
      const gg = group(e, gz, s > 0 ? -Math.PI / 2 : Math.PI / 2);
      poleIn(gg, [-3.66, 0, 0], [-3.66, 2.44, 0], .065, '#f6f6f4');
      poleIn(gg, [3.66, 0, 0], [3.66, 2.44, 0], .065, '#f6f6f4');
      poleIn(gg, [-3.66, 2.44, 0], [3.66, 2.44, 0], .065, '#f6f6f4');
      // Soportes traseros del arco
      poleIn(gg, [-3.66, 2.44, 0], [-3.66, 2.2, -1.6], .032, '#dcded8');
      poleIn(gg, [3.66, 2.44, 0], [3.66, 2.2, -1.6], .032, '#dcded8');
      poleIn(gg, [-3.66, 2.2, -1.6], [-3.66, 0, -2.0], .032, '#dcded8');
      poleIn(gg, [3.66, 2.2, -1.6], [3.66, 0, -2.0], .032, '#dcded8');
      poleIn(gg, [-3.66, 0, -2.0], [3.66, 0, -2.0], .032, '#dcded8');
      poleIn(gg, [-3.66, 2.2, -1.6], [3.66, 2.2, -1.6], .032, '#dcded8');
      // Red del arco (fondo, techo y laterales)
      const nBack = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 2.35), whiteNetMat);
      nBack.position.set(0, 1.15, -1.8); nBack.rotation.x = .17; gg.add(nBack);
      const nTop = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 1.65), whiteNetMat);
      nTop.position.set(0, 2.32, -.8); nTop.rotation.x = Math.PI / 2 - .14; gg.add(nTop);
      for (const ls of [-1, 1]) {
        const nSide = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.3), whiteNetMat);
        nSide.position.set(ls * 3.66, 1.15, -.95); nSide.rotation.y = Math.PI / 2; gg.add(nSide);
      }
      addCol(e - .18, gz - 3.76, e + .18, gz - 3.56);
      addCol(e - .18, gz + 3.56, e + .18, gz + 3.76);
    }

    // 6 Torres de iluminación reales (3 en lateral norte con la central corrida a la derecha + 3 en lateral sur)
    for (const tz of [fz0 - 3.4, fz1 + 3.4]) {
      const xs = tz < gz ? [gx - 26, gx + 6.5, gx + 26] : [gx - 26, gx, gx + 26];
      for (const tx of xs) {
        poles.add(tx, 0, tz, .24, 13.5, .24, 0, '#7e786f');
        trims.add(tx, 13.4, tz, 2.1, .28, .28, 0, '#9aa2aa');
        for (const ox of [-.75, 0, .75]) trims.add(tx + ox, 13.78, tz, .45, .36, .28, 0, '#eef3f7');
        addCol(tx - .22, tz - .22, tx + .22, tz + .22);
      }
    }

    // Alambrado olímpico rústico con palos de madera y alambres (sin malla) rodeando la cancha y entrada norte chica (6 m)
    const fieldRail = (ax, az, bx2, bz) => {
      const l = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(l / 3.0));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        poles.add(ax + (bx2 - ax) * t, 0, az + (bz - az) * t, .085, 1.32, .085, 0, k % 2 ? '#6e5239' : '#5e4530');
      }
      poleIn(gPoli, [ax, 1.22, az], [bx2, 1.22, bz], .018, '#a6acb0');
      poleIn(gPoli, [ax, .68, az], [bx2, .68, bz], .015, '#a6acb0');
      addCol(Math.min(ax, bx2) - .1, Math.min(az, bz) - .1, Math.max(ax, bx2) + .1, Math.max(az, bz) + .1);
    };
    const rx0 = fx0 - 3.6, rx1 = fx1 + 3.6, rz0 = fz0 - 3.6, rz1 = fz1 + 3.6;
    fieldRail(rx0, rz0, gx - 3, rz0); fieldRail(gx + 3, rz0, rx1, rz0);     // norte (entrada chica de 6 m)
    fieldRail(rx0, rz1, rx1, rz1);                                          // sur
    fieldRail(rx0, rz0, rx0, rz1);                                          // oeste cerrado atrás del arco
    fieldRail(rx1, rz0, rx1, rz1);                                          // este cerrado completo atrás del arco

    mapRects.push([fx0, fz0, fx1, fz1, '#4f8c36']);
  }

  // =========================================================================
  // 9) CERCO PERIMETRAL EXTERIOR OLÍMPICO COMPLETO + POSTES DE ALUMBRADO
  // =========================================================================
  // Norte (z = FZ0): desde el portal (+x = -287.2) hasta la cancha de tenis
  olympicFence(-287.2, FZ0, -264.5, FZ0, 0, -1, { h: 2.05, step: 3.2 });
  // Este (x = FX1): debajo de la cancha de tenis hasta el portón vehicular, y luego hasta la esquina SE
  olympicFence(FX1, 404.2, FX1, 420.5, 1, 0, { h: 2.05, step: 3.1 });
  olympicFence(FX1, 426.5, FX1, FZ1, 1, 0, { h: 2.05, step: 3.2, braces: true });
  // Sur (z = FZ1): completo de esquina a esquina (sv08)
  olympicFence(FX0, FZ1, FX1, FZ1, 0, 1, { h: 2.05, step: 3.2, braces: true });
  // Oeste (x = FX0): desde el tapial de la pileta (z = 421.5) hasta la esquina SO (sv09)
  olympicFence(FX0, 421.5, FX0, FZ1, -1, 0, { h: 2.05, step: 3.2, braces: true });

  // Postes de alumbrado rojo-óxido en L sobre la vereda norte (sv01, sv02) + poste de luz esquina tenis (sv05)
  for (const lx of [-303.5, -287.5, -267.0]) {
    poleIn(gPoli, [lx, 0, 385.55], [lx, 6.4, 385.55], .065, '#a84432');
    poleIn(gPoli, [lx, 6.4, 385.55], [lx, 6.4, 383.8], .055, '#a84432');
    bx(gPoli, lx, 6.28, 383.75, .28, .12, .52, '#d8dce0');
    addCol(lx - .15, 385.4, lx + .15, 385.7);
  }
  poles.add(-249.5, 0, 385.6, .22, 8.2, .22, 0, '#9c978d');

  // =========================================================================
  // 10) ARBOLEDAS REALES: EUCALIPTOS GIGANTES (SO, sv08) + MACIZO SE (sv06, sv07)
  // =========================================================================
  // Gran cortina de eucaliptos gigantes en esquina SO (troncos claros altos y copas múltiples — sv08)
  const addEucalipto = (ex, ez, sc, seed) => {
    const th = (7.5 + (seed % 4) * 1.1) * sc, cr = (3.4 + (seed % 3) * .55) * sc;
    trunks.add(ex, 0, ez, .44 * sc, th, .44 * sc, 0, '#9e9f95');
    crowns.add(ex, th + cr * .62, ez, cr, cr * .92, cr, seed * 1.3, '#4c7831');
    crowns.add(ex + Math.cos(seed) * 1.8 * sc, th + cr * .98, ez + Math.sin(seed) * 1.8 * sc, cr * .78, cr * .75, cr * .78, seed * 2.1, '#5b8a3b');
    crowns.add(ex - Math.cos(seed) * 1.4 * sc, th + cr * .35, ez - Math.sin(seed) * 1.4 * sc, cr * .7, cr * .65, cr * .7, seed * .7, '#3f6928');
    addCol(ex - .42 * sc, ez - .42 * sc, ex + .42 * sc, ez + .42 * sc);
  };
  const eucSpots = [
    [-341.0, 491.5, 1.15], [-334.5, 492.0, 1.25], [-327.0, 491.8, 1.2], [-319.5, 492.2, 1.1],
    [-311.5, 491.8, 1.15], [-303.5, 492.0, 1.05], [-340.5, 483.5, 1.2], [-341.2, 474.5, 1.1],
    [-335.0, 486.5, 1.05], [-323.5, 487.5, 1.0], [-314.0, 488.0, 1.0]
  ];
  eucSpots.forEach(([ex, ez, sc], i) => addEucalipto(ex, ez, sc, i + 1));

  // Macizo denso de árboles grandes en esquina SE (satelital, sv06, sv07)
  for (const [tx, tz, sc] of [
    [-258.0, 490.5, 1.45], [-251.5, 491.0, 1.55], [-244.5, 489.5, 1.5],
    [-243.5, 481.5, 1.45], [-248.5, 484.0, 1.35], [-244.0, 473.5, 1.4],
    [-253.5, 486.0, 1.3], [-243.0, 464.5, 1.25]
  ]) treeSpots.push([tx, tz, sc, false]);

  mapLabels.push([cx, cz, 'Polideportivo']);
}


// =========================================================================
// Av. Centenario lado este, de Dr. Brunet (z = -39.5) hasta La Rioja (z = +42.0) + vueltas por Dr. Brunet y La Rioja (rehecho en 3D real con profundidad):
//  · aberturas genuinamente remetidas (0.45–2.2 m de profundidad), aleros volados reales, mochetas, dinteles, antepechos,
//    cargas medianeras inclinadas bajo techos de tejas y texturas 512×512 con UVs en metros reales sin estiramientos
// =========================================================================
{
  const g = group(0, 0), XF = 13.5, ZN = -39.5, ZS = 42.0;
  plazaRects.push([XF, ZN, 42, -25], [XF, -25, 38, 18], [XF, 18, 46, ZS]);
  const hsh = k => { const s = Math.sin(k * 97.3 + 53.1) * 43758.5453; return s - Math.floor(s); };
  const arbolVereda = (x, z, s, cols, k) => {
    const th = 3.45 * s, cr = 1.95 * s * (.9 + hsh(k) * .2);
    trunks.add(x, 0, z, .26 * s, th, .26 * s, 0, '#5a4634');
    crowns.add(x, th + cr * .72, z, cr, cr * .88, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.1 * s, th + cr * 1.12, z + (hsh(k + 9) - .5) * 1.1 * s, cr * .65, cr * .62, cr * .65, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .22 * s, z - .22 * s, x + .22 * s, z + .22 * s);
  };
  const rejaX = (x, z0, z1, y0, h, col = '#262a2e', step = .17) => {
    bx(g, x, y0, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    bx(g, x, y0 + h - .035, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    for (let z = z0; z <= z1 + .01; z += step) bx(g, x, y0, z, .024, h, .024, col);
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#262a2e', step = .17) => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .035, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .035, z, x1 - x0, .035, .03, col);
    for (let x = x0; x <= x1 + .01; x += step) bx(g, x, y0, z, .024, h, .024, col);
  };
  // Fachada 3D real mirando a -x con huecos GENUINAMENTE REMETIDOS (soporta varios huecos apilados en la misma columna, ej. puerta + banderola!)
  const frontBandX = (xFront, depth, y0, y1, z0, z1, holes, col) => {
    const xc = xFront + depth / 2;
    const cols = [];
    for (const h of [...holes].sort((a, b) => a[0] - b[0])) {
      const last = cols[cols.length - 1];
      if (last && h[0] < last.b - .01) {
        last.a = Math.min(last.a, h[0]); last.b = Math.max(last.b, h[1]);
        last.ys.push([h[2], h[3]]);
      } else cols.push({ a: h[0], b: h[1], ys: [[h[2], h[3]]] });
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
  // Fachada 3D real mirando a +z (La Rioja) o -z (Dr. Brunet) con huecos genuinamente remetidos (soporta huecos apilados verticalmente)
  const frontBandZ = (zFront, depth, dir, y0, y1, x0, x1, holes, col) => {
    const zc = zFront - dir * depth / 2;
    const cols = [];
    for (const h of [...holes].sort((a, b) => a[0] - b[0])) {
      const last = cols[cols.length - 1];
      if (last && h[0] < last.b - .01) {
        last.a = Math.min(last.a, h[0]); last.b = Math.max(last.b, h[1]);
        last.ys.push([h[2], h[3]]);
      } else cols.push({ a: h[0], b: h[1], ys: [[h[2], h[3]]] });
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
  // Carga medianera trapezoidal inclinada bajo techos de tejas (cierra y remata sobre la teja sin huecos en el alero)
  const cargaInclinadaZ = (xFront, xBack, yBase, yFront, yBack, zPos, thickZ, col, capCol) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(xBack - xFront, 0); sh.lineTo(xBack - xFront, yBack - yBase); sh.lineTo(0, yFront - yBase); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: thickZ, bevelEnabled: false }), lam({ color: col }));
    m.position.set(xFront, yBase, zPos - thickZ / 2);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    if (capCol) {
      const ang = Math.atan2(yBack - yFront, xBack - xFront), len = Math.hypot(xBack - xFront, yBack - yFront);
      bx(g, (xFront + xBack) / 2, (yFront + yBack) / 2 + .02, zPos, len + .08, .08, thickZ + .08, capCol, 0, ang);
    }
  };
  // Texturas 512×512 nítidas + plano con UVs en metros reales (sin estirar nunca entre paños chicos y grandes!)
  const makeStoneTex = (bg, cols, mode) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    if (mode === 'speckle') {
      for (let y = 0; y < 512; y += 14) {
        const off = (y % 28 === 0) ? 0 : 22;
        for (let x = -22; x < 512; x += 48) {
          const r = hsh(x * 1.9 + y * 5.3);
          c.fillStyle = r < .18 ? cols[0] : r < .42 ? cols[1] : cols[2];
          c.fillRect(x + off, y + 2, 42, 10);
        }
      }
    } else if (mode === 'whiteStone') {
      for (let y = 0; y < 512; y += 26) {
        const off = (y % 52 === 0) ? 0 : 34;
        for (let x = -34; x < 512; x += 72) {
          const r = hsh(x * 2.3 + y * 3.7);
          c.fillStyle = cols[Math.floor(r * cols.length)];
          c.fillRect(x + off, y + 2, 68, 22);
        }
      }
    } else {
      for (let i = 0; i < 140; i++) {
        const px = hsh(i * 11 + 1) * 480, py = hsh(i * 17 + 3) * 480;
        const w = 36 + hsh(i * 23) * 44, h = 28 + hsh(i * 29) * 34;
        c.fillStyle = cols[i % cols.length];
        c.beginPath(); c.moveTo(px, py + 6); c.lineTo(px + w * .85, py); c.lineTo(px + w, py + h * .72); c.lineTo(px + w * .18, py + h); c.closePath();
        c.fill(); c.strokeStyle = bg; c.lineWidth = 4; c.stroke();
      }
    }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  };
  const addTexPlane = (parent, w, h, x, y, z, ry, tx, tileW, tileH, uOff = 0, vOff = 0) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tileW) + uOff, uv.getY(i) * (h / tileH) + vOff);
    uv.needsUpdate = true;
    const m = new THREE.Mesh(geo, lam({ map: tx }));
    m.rotation.y = ry; m.position.set(x, y, z); parent.add(m);
  };
  const texPiedraMoteada = makeStoneTex('#f2f1ec', ['#7a7d80', '#d0cfc8', '#f8f7f2'], 'speckle');
  const texPiedraBlanca  = makeStoneTex('#e4e1d8', ['#f5f4ee', '#eceae2', '#f0eee7', '#e7e4db'], 'whiteStone');
  const texLajaNaranja   = makeStoneTex('#b88b6e', ['#c2683d', '#cf7c52', '#a85532', '#be7049', '#b2613b'], 'flag');
  const texZocaloMarron  = makeStoneTex('#b5a998', ['#9e7b63', '#8c6a54', '#ac8a72', '#7e604b'], 'flag');

  // ---- Pastos de lote y veredas limpias (extendidas hasta x = 14.8 y umbrales para que nunca asome pasto verde bajo puertas/garajes!) ----
  flat.rect(14.8, ZN, 42, -25, .065, '#6e9844');
  flat.rect(14.8, -25, 38, 18, .065, '#6e9844');
  flat.rect(14.8, 18, 35.0, ZS, .065, '#6e9844');
  flat.rect(11.3, ZN, 14.8, ZS, .2072, '#ccbfa8');
  flat.rect(9.2, ZN, 11.3, -33.2, .2062, '#6f9a47');
  flat.rect(9.2, -33.2, 11.3, -23.0, .2072, '#cfc9be');
  flat.rect(9.2, -23.0, 11.3, -10.2, .2062, '#6f9a47');
  flat.rect(9.2, -10.2, 11.3, -7.2, .2072, '#cdc7bb');
  flat.rect(9.2, -7.2, 11.3, 3.6, .2062, '#6f9a47');
  flat.rect(9.2, 3.6, 11.3, 14.8, .2072, '#ccbfa8');
  flat.rect(9.2, 14.8, 11.3, 17.0, .2062, '#6f9a47');
  flat.rect(9.2, 17.0, 11.3, 20.4, .2072, '#cdc5b8');
  flat.rect(9.2, 20.4, 11.3, 42.0, .2062, '#6f9a47');
  // Vereda Dr. Brunet sur (extendida hasta -37.8 para cubrir umbrales remetidos)
  flat.rect(9.2, -42.8, XF, ZN, .2062, '#6f9a47');
  flat.rect(XF, -41.4, 42.0, -37.8, .2072, '#ccbfa8');
  flat.rect(XF, -42.8, 42.0, -41.4, .2062, '#6f9a47');
  // Vereda La Rioja norte + triángulo de baldosas frente a la ochava (corta en x = 34.5 donde arranca brunet_entrerios_rioja.js)
  flat.rect(9.2, ZS, 11.3, 45.3, .2062, '#6f9a47');
  flat.rect(11.3, 41.3, 34.5, 43.8, .2072, '#ccbfa8');
  flat.rect(XF, 39.0, 17.0, ZS, .2072, '#ccbfa8');
  flat.rect(11.3, 43.8, 25.0, 45.3, .2062, '#6f9a47');
  flat.rect(25.0, 43.8, 26.6, 45.3, .2072, '#cfc9be');
  flat.rect(26.6, 43.8, 30.8, 45.3, .2062, '#6f9a47');
  flat.rect(30.8, 43.8, 34.5, 45.3, .2072, '#cfc9be');

  // ---- 1) Esquina Dr. Brunet: Subestación EPE + Local blanco remetido "DUEÑO VENDE" + Casa Dr. Brunet + Garajes cemento/ladrillo (fotos 9, 10 y 11) ----
  {
    // Subestación transformadora EPE en la esquina (4 columnas estilizadas como en foto 10)
    const tx = 10.6, tz = -35.6;
    for (const dx of [-.62, .62]) for (const dz of [-1.22, 1.22]) {
      cylIn(g, tx + dx, 4.2, tz + dz, .14, 8.4, '#aba9a1');
      addCol(tx + dx - .18, tz + dz - .18, tx + dx + .18, tz + dz + .18);
    }
    bx(g, tx, 4.05, tz, 2.0, .20, 3.35, '#b8b5ad');
    for (const s of [-1, 1]) {
      poleIn(g, [tx + s * .94, 4.25, tz - 1.6], [tx + s * .94, 5.10, tz - 1.6], .022, '#5a5f64');
      poleIn(g, [tx + s * .94, 4.25, tz + 1.6], [tx + s * .94, 5.10, tz + 1.6], .022, '#5a5f64');
      poleIn(g, [tx + s * .94, 5.08, tz - 1.6], [tx + s * .94, 5.08, tz + 1.6], .022, '#5a5f64');
      poleIn(g, [tx + s * .94, 4.66, tz - 1.6], [tx + s * .94, 4.66, tz + 1.6], .018, '#5a5f64');
    }
    for (const sz of [-1.6, 1.6]) poleIn(g, [tx - .94, 5.08, tz + sz], [tx + .94, 5.08, tz + sz], .022, '#5a5f64');
    bx(g, tx, 4.25, tz, 1.0, 1.15, 1.30, '#787e84');
    for (let z = tz - .52; z <= tz + .53; z += .18) bx(g, tx - .52, 4.35, z, .05, .92, .045, '#595f65');
    cylIn(g, tx + .08, 5.68, tz, .19, .90, '#bfc3c8', Math.PI / 2);
    for (const cy of [6.55, 7.45]) bx(g, tx, cy, tz, 1.9, .16, 2.85, '#a2a098');
    for (const dz of [-.85, 0, .85]) cylIn(g, tx, 7.75, tz + dz, .075, .36, '#7a4532');

    // A) Local esquina blanco EN OCHAVA REAL ("DUEÑO VENDE", sv_b1) con vidriera y cartel en la ochava a 45° + puerta y vidriera remetidas sobre Dr. Brunet
    const WH = '#f4f3ee', PAR = '#cfc8b8';
    const OCH = 3.2; // corte de ochava de 3.2 m en (13.8, -39.2) -> diagonal de (13.8, -36.0) a (17.0, -39.2)
    // Cuerpo principal en polígono con ochava real a 45°
    {
      const poly = [[13.8, -34.2], [22.6, -34.2], [22.6, -39.2], [17.0, -39.2], [13.8, -36.0]];
      const sh = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 3.58, bevelEnabled: false }).rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, lam({ color: WH })); m.castShadow = m.receiveShadow = true; g.add(m);
      // Friso / parapeto superior manchado apoyado arriba sin solapamiento (cero Z-fighting!)
      const parGeo = new THREE.ExtrudeGeometry(sh, { depth: .48, bevelEnabled: false }).rotateX(-Math.PI / 2);
      const pm = new THREE.Mesh(parGeo, lam({ color: PAR })); pm.position.y = 3.585; pm.castShadow = pm.receiveShadow = true; g.add(pm);
    }
    // Fachada de la OCHAVA a 45° (centro en x = 15.4, z = -37.6, mirando a NO: ry = -Math.PI * 3 / 4)
    {
      const oc = group(15.4, -37.6, -Math.PI * 3 / 4);
      bx(oc, 0, .82, .02, 2.38, 1.46, .14, '#6b4228');            // marco madera de la vidriera en la ochava
      bx(oc, 0, .90, .06, 2.20, 1.30, .06, '#e6e0d0');            // cortina clara detrás del vidrio
      for (const vx of [-.55, .55]) bx(oc, vx, .90, .10, .06, 1.30, .04, '#6b4228');
      bx(oc, 0, .76, .08, 2.46, .08, .16, '#dcd6ca');             // alféizar blanco
      // Cartel "DUEÑO VENDE" sobre la vidriera en la ochava (sv_b1)
      const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180;
      const cx = cv.getContext('2d');
      cx.fillStyle = '#f4f3ee'; cx.fillRect(0, 0, 320, 180);
      cx.fillStyle = '#26292d'; cx.textAlign = 'center';
      cx.font = 'bold 30px Arial'; cx.fillText('DUEÑO VENDE', 160, 48);
      cx.font = '24px Arial'; cx.fillText('71.56 m²', 160, 86);
      cx.font = 'bold 22px Arial'; cx.fillText('341 156668756', 160, 120);
      cx.fillStyle = '#c23028'; cx.font = 'bold 22px Arial'; cx.fillText('SOLO WHATSAPP', 160, 156);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.10), lam({ map: tx }));
      sm.position.set(0, 2.90, .06); oc.add(sm);
      bx(oc, -1.15, 3.45, .14, .18, .12, .22, '#3a3e42');         // reflector pequeño arriba izq de la ochava
    }
    // Fachada Dr. Brunet (-z = -39.2, x = 17.0..22.6): puerta madera a la derecha + vidriera 3 paños contigua remetida (sv_b1)
    bx(g, 19.35, .20, -39.22, 3.55, 2.12, .12, '#4a3020');        // fondo oscuro del vano
    bx(g, 20.62, .20, -39.24, .96, 2.10, .08, '#6e452a');         // puerta de madera (derecha en sv_b1)
    bx(g, 20.62, 1.25, -39.29, .68, .86, .03, '#3c4852');         // vidrio superior puerta
    bx(g, 18.88, .86, -39.24, 2.48, 1.42, .08, '#6b4228');        // vidriera 3 paños
    bx(g, 18.88, .94, -39.28, 2.32, 1.26, .04, '#e6e0d0');        // cortina clara
    for (const vx of [18.10, 18.88, 19.66]) bx(g, vx, .94, -39.31, .06, 1.26, .04, '#6b4228');
    // Poste alto en el quiebre de la ochava con base pintada de blanco (sv_b1)
    poles.add(16.6, 0, -39.6, .16, 8.2, .16, 0, '#8d887e');
    bx(g, 16.6, .20, -39.6, .20, 1.85, .20, '#f0efea');
    // Casa lindera al este sobre Dr. Brunet (x = 22.6 .. 32.0, sv_b2): porche remetido 1.2 m + marco de ladrillo 3D saliente + detalles!
    bx(g, 27.3, 0, -34.5, 9.4, 4.02, 7.0, WH);
    frontBandZ(-39.2, 1.20, -1, 0, 4.02, 22.6, 32.0, [[23.6, 25.3, .85, 2.15], [25.8, 27.4, .20, 2.32], [28.0, 29.7, .85, 2.15], [28.0, 29.7, 2.36, 3.12]], WH);
    bx(g, 27.3, 3.84, -39.24, 9.44, .18, .16, '#d8d2c6');       // cornisa blanca superior
    bx(g, 27.3, .20, -39.22, 9.40, .28, .06, '#eceae4');        // zócalo blanco saliente
    bx(g, 26.6, 0, -38.6, 1.6, .25, 1.2, '#d2c9ba');            // piso porche remetido
    bx(g, 26.6, .25, -38.05, .96, 2.06, .08, '#f6f6f2');        // puerta blanca moderna con 4 cuadritos de vidrio + vidrio lateral
    bx(g, 27.20, .25, -38.05, .24, 2.06, .06, '#2d3740');
    for (let k = 0; k < 4; k++) bx(g, 26.6, .52 + k * .38, -38.10, .18, .22, .03, '#2d3740');
    bx(g, 26.25, 1.12, -38.11, .04, .18, .04, '#8d9296');       // picaporte
    bx(g, 26.05, .25, -38.35, .26, .28, .26, '#8d533a'); addBush(26.05, -38.35, .30, .52);
    for (const wx of [24.45, 28.85]) {
      bx(g, wx, .85, -38.42, 1.68, 1.28, .08, '#f2f1ec');       // marco blanco ventana
      bx(g, wx, .93, -38.47, 1.50, 1.12, .04, '#36414a');       // vidrio oscuro
      bx(g, wx, .93, -38.50, .06, 1.12, .03, '#f2f1ec');        // parteluz central
      rejaZ(wx - .80, wx + .80, -38.54, .87, 1.24, '#24272b');
      for (const ry of [1.18, 1.50, 1.82]) bx(g, wx, ry, -38.55, 1.60, .025, .025, '#24272b');
    }
    // Cantero blanco con macetas de colores bajo la ventana izquierda (sv_b2)
    bx(g, 28.85, .24, -38.95, 1.72, .52, .42, '#f2f1ec');
    for (const [mx, col] of [[28.3, '#b84a32'], [28.85, '#c98838'], [29.4, '#8d533a']]) {
      cylIn(g, mx, .86, -38.92, .14, .22, col);
      crowns.add(mx, 1.04, -38.92, .22, .18, .22, mx, '#3f6e2c');
    }
    bx(g, 28.85, 2.36, -38.52, 1.66, .74, .08, '#f2f1ec');
    bx(g, 28.85, 2.42, -38.56, 1.50, .62, .04, '#44505a');
    rejaZ(28.05, 29.65, -38.60, 2.36, .74, '#24272b');
    // Gran marco de ladrillo saliente 18 cm con juntas horizontales
    bx(g, 26.8, 3.24, -39.28, 7.86, .30, .18, '#a65c3e');
    for (const px of [23.05, 30.55]) {
      bx(g, px, .20, -39.28, .38, 3.34, .18, '#a65c3e');
      for (let ly = .36; ly < 3.45; ly += .22) bx(g, px, ly, -39.38, .39, .02, .02, '#7d4028');
    }
    addBush(15.2, -40.8, .75, 0);
    for (let k = 0; k < 5; k++) crowns.add(24.4 + (k - 2) * .22, .35, -41.9, .42, .55, .42, k, '#4e7832');
    { poles.add(18.6, 0, -41.5, .05, .95, .05, 0, '#232629'); bx(g, 18.6, .82, -41.5, .48, .36, .34, '#26292d'); }
    addCol(13.8, -39.2, 22.6, -34.2); addCol(22.6, -39.2, 32.0, -31.0);
    mapRects.push([13.8, -39.2, 22.6, -34.2, WH], [22.6, -39.2, 32.0, -31.0, WH]);

    // B) Tramo viejo beige/ladrillo con portón GENUINAMENTE REMETIDO 65 cm + recuadro moldurado arriba (z = -34.2 .. -30.0, fotos 9 y 10)
    const BEI = '#d2c3ae', CEM = '#c6bfb2';
    bx(g, 19.44, 0, -32.1, 9.92, 3.98, 4.2, BEI);
    frontBandX(13.8, .68, 0, 3.98, -34.2, -30.0, [[-33.4, -30.5, 0, 2.28]], BEI);
    bx(g, 14.44, 0, -31.95, .08, 2.26, 2.88, '#62594e');       // portón viejo remetido
    bx(g, 14.40, 0, -31.95, .04, 2.26, .06, '#3f3932');
    for (let z = -33.2; z <= -30.7; z += .26) bx(g, 14.40, 1.72, z, .03, .45, .05, '#474038');
    // recuadro arquitectónico arriba + parche de ladrillo viejo sutil a ras (foto 9)
    bx(g, 13.76, 3.52, -32.1, .14, .18, 4.2, '#b09e88');
    bx(g, 13.78, 2.38, -33.55, .04, 1.05, .88, '#a87458');     // parche ladrillo descascarado sutil
    bx(g, 13.78, 2.48, -30.3, .05, 1.02, .28, '#c0b09b');

    // C) Tramo cemento gris liso con 3 aberturas GENUINAMENTE REMETIDAS 65 cm (z = -30.0 .. -23.0, foto 9)
    bx(g, 19.6, 0, -26.5, 10.2, 4.05, 7.0, CEM);
    frontBandX(13.8, .68, 0, 4.05, -30.0, -23.0, [[-29.2, -27.55, 0, 2.24], [-29.2, -27.55, 2.74, 3.22], [-26.6, -23.5, 0, 2.32]], CEM);
    bx(g, 13.74, 3.44, -26.5, .18, .16, 7.04, '#aba496');      // cornisa saliente 18 cm
    bx(g, 13.76, 3.60, -26.5, .12, .08, 7.02, '#999284');
    // puerta blanca cuadriculada 8 vidrios remetida (z = -28.38)
    bx(g, 14.44, 0, -28.38, .08, 2.22, 1.62, '#f6f6f2');
    bx(g, 14.40, .12, -28.38, .04, 2.02, 1.44, '#363f47');
    for (let y = .62; y < 2.05; y += .48) bx(g, 14.37, y, -28.38, .04, .065, 1.48, '#f6f6f2');
    bx(g, 14.37, .12, -28.38, .04, 2.02, .085, '#f6f6f2');
    // ventanita alta remetida arriba de la puerta
    bx(g, 14.44, 2.74, -28.38, .08, .48, 1.60, '#323a42');
    bx(g, 14.40, 2.74, -28.38, .04, .48, .06, '#d8dad8');
    // portón madera marrón con 4 vidrios arriba remetido (z = -25.05)
    bx(g, 14.44, 0, -25.05, .08, 2.30, 3.08, '#874627');
    for (let k = 0; k < 4; k++) bx(g, 14.39, 1.94, -26.2 + k * .76, .04, .24, .56, '#e2dfd6');
    for (const gz of [-25.55, -24.55]) bx(g, 14.39, 0, gz, .04, 2.30, .05, '#5c2e18');
    addCol(13.8, -34.2, 24.6, -23.0);
    mapRects.push([13.8, -34.2, 24.6, -23.0, CEM]);
  }

  // ---- 2) Casa blanca con porche remetido 1.15 m, ventanas remetidas con persianas madera y zócalo piedra 3D + Muro blanco y portón verde (z = -23.0 .. -7.2, fotos 8 y 9) ----
  {
    const WH = '#f5f4ef', ZOC = '#bda68e', MAD = '#a3683e';
    bx(g, 20.0, 0, -18.9, 10.1, 4.12, 8.2, WH);
    // frente real con 2 ventanas remetidas 0.50 m y porche central remetido 1.15 m (totalmente cerrado en laterales y cielo!)
    frontBandX(13.8, .50, 0, 4.12, -23.0, -14.8, [[-22.0, -19.7, .92, 2.38], [-18.85, -17.45, 0, 2.42], [-17.1, -15.1, .92, 2.38]], WH);
    bx(g, 14.63, 0, -20.925, .66, 4.12, 4.15, WH);             // cierre detrás de ventana norte y pared lateral norte del porche
    bx(g, 14.63, 0, -16.125, .66, 4.12, 2.65, WH);             // cierre detrás de ventana sur y pared lateral sur del porche
    bx(g, 14.63, 2.42, -18.15, .66, 1.70, 1.40, WH);           // cielorraso del porche remetido
    // nicho profundo del porche de entrada (z = -18.85 .. -17.45, x = 13.8 .. 14.95)
    bx(g, 14.38, 0, -18.15, 1.15, .24, 1.40, '#cec7ba');
    bx(g, 14.92, .24, -18.15, .08, 2.16, 1.05, '#6e3f23');     // puerta madera al fondo del porche
    // 2 ventanas remetidas con persiana madera acanalada + marco madera inferior + vidrio oscuro
    for (const wz of [-20.85, -16.1]) {
      bx(g, 14.26, .92, wz, .08, 1.46, 2.05, '#6b3e22');       // carpintería madera
      bx(g, 14.22, .96, wz, .05, .44, 1.92, '#323a42');        // vidrio abajo
      for (const vz of [-.55, 0, .55]) bx(g, 14.20, .96, wz + vz, .04, .44, .05, '#6b3e22');
      bx(g, 14.21, 1.38, wz, .05, 1.00, 1.98, MAD);            // persiana madera bajada 2/3
      for (let y = 1.46; y < 2.35; y += .10) bx(g, 14.17, y, wz, .02, .022, 1.94, '#7d4d2c');
      bx(g, 14.04, .88, wz, .52, .08, 2.15, '#dad5ca');        // antepecho saliente
    }
    // recuadro de revoque en ventana norte + alero volado 48 cm sobre entrada y ventana sur (foto 9!)
    bx(g, 13.75, 2.38, -20.85, .08, .28, 2.55, '#dcd8cf');
    bx(g, 13.56, 2.44, -16.95, .52, .14, 4.15, '#e6e3da');     // alero real proyectado 48 cm!
    // zócalo de piedra beige con hiladas 3D reales dividido a los lados del porche
    for (const [za, zb] of [[-23.0, -18.88], [-17.42, -14.8]]) {
      bx(g, 13.76, 0, (za + zb) / 2, .10, .90, zb - za, ZOC);
      for (let y = .22; y < .88; y += .22) bx(g, 13.70, y, (za + zb) / 2, .03, .025, zb - za - .04, '#8d7a66');
    }
    addCol(13.8, -23.0, 25.0, -14.8);
    mapRects.push([13.8, -23.0, 25.0, -14.8, WH]);

    // Muro blanco con portón madera remetido 45 cm bajo alero verde corrugado 3D + enredadera cayendo arriba (z = -14.8 .. -7.2, foto 8)
    frontBandX(13.8, .48, 0, 3.12, -14.8, -7.2, [[-10.0, -7.5, 0, 2.30]], '#f2f2ed');
    bx(g, 14.04, 3.12, -11.0, .54, .08, 7.62, '#dcdbd4');      // albardilla superior
    bx(g, 14.24, 0, -8.75, .08, 2.28, 2.50, '#b85e2e');        // portón madera cálida remetido 44 cm
    for (let z = -9.92; z <= -7.58; z += .18) bx(g, 14.19, 0, z, .025, 2.28, .03, '#8c441e');
    // alero verde corrugado 3D (con ondas reales, contenido 100% sobre el portón sin tocar al vecino!)
    bx(g, 13.52, 2.40, -8.75, .64, .10, 2.56, '#5c8749', 0, .34);
    for (let z = -9.95; z <= -7.55; z += .20) bx(g, 13.50, 2.47, z, .62, .04, .06, '#436934', 0, .34);
    // enredadera orgánica cayendo sobre la esquina norte del muro + árboles atrás (foto 8)
    for (const [ex, ey, ez, sx, sy, sz, col] of [
      [14.12, 3.22, -14.35, .58, .44, .58, '#2f5222'],
      [14.08, 3.16, -13.75, .64, .50, .62, '#3a622a'],
      [14.15, 3.24, -13.15, .52, .42, .56, '#2f5222'],
      [14.18, 3.18, -12.60, .44, .36, .48, '#3f682d'],
      [14.02, 2.86, -14.10, .42, .38, .44, '#365b27'],
      [14.04, 2.74, -13.55, .36, .34, .38, '#2c4c1f']
    ]) crowns.add(ex, ey, ez, sx, sy, sz, ex + ez, col);
    crowns.add(16.2, 3.4, -12.6, 1.9, 1.6, 2.1, 2, '#497031');
    cylIn(g, 16.4, 3.4, -10.2, .38, .68, '#9ea4aa');
    addCol(13.8, -14.8, 14.3, -7.2);
  }

  // ---- 3) Casa piedra moteada con alero volado 45 cm + Casa ladrillo/faja salmón volada 65 cm + Casita tejas con cargas (z = -7.2 .. +11.4, fotos 7 y 8) ----
  {
    // A) Casa moderna piedra blanca moteada (z = -7.2 .. -0.4, foto 8): faja blanca VOLADA 45 cm + aberturas remetidas!
    bx(g, 20.1, 0, -3.8, 11.4, 2.72, 6.8, '#f0efe9');
    // gran faja superior blanca proyectada 45 cm adelante (crea sombra arquitectónica real!)
    bx(g, 19.65, 2.70, -3.8, 12.25, .72, 6.84, '#f6f6f2');
    bx(g, 13.52, 2.66, -3.8, .12, .06, 6.84, '#deddd6');
    // muro frontal revestido en piedra moteada (remetido en x = 13.95, con puerta y ventana remetidas 45 cm más!)
    frontBandX(13.95, .45, 0, 2.70, -7.2, -.4, [[-6.85, -5.85, 0, 2.20], [-5.55, -4.05, .78, 2.16]], '#eeede8');
    // paños de textura piedra moteada sin superposición y con UVs en metros reales!
    const addPiedra = (z0, z1, y0, y1) => {
      addTexPlane(g, z1 - z0, y1 - y0, 13.925, (y0 + y1) / 2, (z0 + z1) / 2, -Math.PI / 2, texPiedraMoteada, 2.2, 2.2, (z0 + 7.2) / 2.2, y0 / 2.2);
    };
    addPiedra(-7.20, -6.85, 0, 2.70);
    addPiedra(-6.85, -5.85, 2.20, 2.70);
    addPiedra(-5.85, -5.55, 0, 2.70);
    addPiedra(-5.55, -4.05, 0, .78);
    addPiedra(-5.55, -4.05, 2.16, 2.70);
    addPiedra(-4.05, -.40, 0, 2.70);
    // puerta madera + ventana persiana madera con reja negra (remetidas en x = 14.36!)
    bx(g, 14.36, 0, -6.35, .08, 2.18, .96, '#a4562a');
    bx(g, 14.36, .78, -4.80, .08, 1.36, 1.48, '#8d4d28');
    for (let y = .88; y < 2.10; y += .11) bx(g, 14.32, y, -4.80, .02, .02, 1.42, '#69371b');
    rejaX(14.12, -5.52, -4.08, .78, 1.36, '#262a2e', .16);
    // patio abierto con baranda de madera baja y yuca (z = -0.4 .. +1.8, fotos 7 y 8)
    bx(g, 14.4, 0, .7, .10, .82, 2.2, '#7d4929');
    for (let z = -.3; z <= 1.7; z += .18) bx(g, 14.34, 0, z, .04, .82, .045, '#59331b');
    bx(g, 17.4, 0, .7, 5.2, 2.75, 2.2, '#96624a');             // pared de ladrillo al fondo del patio de la yuca
    palmTrunks.add(14.75, 0, .6, .15, 1.65, .15, 0, '#6a5640');
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(14.75 + Math.cos(a) * .50, 1.82 + (k % 2) * .22, .6 + Math.sin(a) * .50, .66, .13, .20, -a, '#3a662b'); }
    addCol(13.95, -7.2, 25.6, -.4);
    mapRects.push([13.95, -7.2, 25.6, -.4, '#f0efe9']);

    // B) Casa de ladrillo con gran faja salmón VOLADA 65 cm + aberturas remetidas + bici (z = +1.8 .. +7.6, foto 7)
    const LAD = '#c27e5e', SALM = '#e6c0a4';
    bx(g, 20.12, 0, 4.7, 11.16, 2.78, 5.8, LAD);
    frontBandX(13.95, .58, 0, 2.78, 1.8, 7.6, [[2.05, 4.15, .72, 2.34], [4.45, 7.35, 0, 2.34]], LAD);
    // gran viga/faja salmón-durazno VOLADA 65 cm adelante y extendida sobre el patio de la yuca!
    bx(g, 19.5, 2.78, 4.05, 12.45, .74, 7.1, SALM);
    bx(g, 13.30, 2.75, 4.05, .08, .05, 7.12, '#c0987e');
    bx(g, 17.2, 3.52, 3.4, 1.45, 1.55, 1.25, '#f2f1ec');       // chimenea/tanque blanco destacado arriba
    // ventana blanca con cortinas remetida 55 cm (z = 3.10) + marco blanco perimetral
    bx(g, 14.08, .66, 3.10, .46, .08, 2.18, '#f2f1ec');        // antepecho blanco
    bx(g, 14.48, .74, 3.10, .06, 1.58, 2.06, '#e6e8e6');       // cortina blanca luminosa
    bx(g, 14.44, .74, 3.10, .04, 1.58, .08, '#f4f4f0');        // parteluz central blanco
    bx(g, 14.44, .74, 2.10, .04, 1.58, .08, '#f4f4f0');
    bx(g, 14.44, .74, 4.10, .04, 1.58, .08, '#f4f4f0');
    // portón ancho de madera con listones verticales remetido 55 cm (z = 5.90) + marco blanco
    bx(g, 14.48, 0, 5.90, .08, 2.32, 2.86, '#844625');
    for (let z = 4.58; z <= 7.22; z += .20) bx(g, 14.43, .10, z, .03, 2.12, .06, '#572c16');
    bx(g, 13.94, 0, 7.52, .20, 2.78, .18, '#f0efe9');          // pilastra blanca medianera derecha
    // bicicleta negra/roja bien apoyada sobre baldosas (y = .21 base)
    { const bg = group(13.35, 4.25, 0);
      const yb = .21;
      for (const wz of [-.48, .48]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.30, .034, 6, 12), lam({ color: 0x202224 })); wh.rotation.y = Math.PI / 2; wh.position.set(0, yb + .30, wz); bg.add(wh); }
      poleIn(bg, [0, yb + .30, -.48], [0, yb + .70, .08], .025, '#c23a32');
      poleIn(bg, [0, yb + .70, .08], [0, yb + .30, .48], .025, '#26282a');
      poleIn(bg, [0, yb + .30, .48], [0, yb + .84, .36], .025, '#26282a');
      poleIn(bg, [-.20, yb + .84, .36], [.20, yb + .84, .36], .02, '#202224'); }
    addCol(13.95, 1.8, 25.6, 7.6);
    mapRects.push([13.95, 1.8, 25.6, 7.6, SALM]);

    // C) Casita angosta de tejas coloniales con garaje/puerta REMETIDOS 68 cm + cargas medianeras blancas (z = +7.6 .. +11.4, fotos 6 y 7)
    const WHC = '#f0efe9', TEJ1 = '#bf6a44';
    bx(g, 20.08, 0, 9.5, 11.04, 2.70, 3.8, WHC);
    frontBandX(13.8, .75, 0, 2.70, 7.6, 11.4, [[7.8, 10.05, 0, 2.34], [10.48, 11.25, 0, 2.34]], WHC);
    bx(g, 14.50, 0, 8.92, .08, 2.32, 2.24, '#633f28');         // portón madera oscura remetido 70 cm
    for (let z = 7.95; z <= 9.90; z += .26) bx(g, 14.45, .10, z, .025, 2.10, .04, '#462b1b');
    bx(g, 14.50, 0, 10.86, .08, 2.30, .76, '#633f28');         // puerta madera oscura remetida 70 cm
    // techo de tejas alineado exactamente entre cargas medianeras (cero Z-fighting en tejas y medianeras!)
    bx(g, 17.50, 3.70, 9.5, 8.48, .14, 3.46, TEJ1, 0, .26);
    for (let z = 7.88; z <= 11.12; z += .24) bx(g, 17.50, 3.84, z, 8.40, .045, .075, '#9c4e2d', 0, .26);
    bx(g, 23.5, 2.70, 9.5, 4.1, 2.14, 3.60, WHC);              // volumen trasero cerrando debajo del techo inclinado
    cargaInclinadaZ(13.80, 21.60, 2.68, 2.94, 5.02, 7.70, .16, WHC, '#dcd8ce');
    cargaInclinadaZ(13.80, 21.60, 2.68, 2.94, 5.02, 11.30, .16, WHC, '#dcd8ce');
    addCol(13.8, 7.6, 25.6, 11.4);
    mapRects.push([13.8, 7.6, 25.6, 11.4, TEJ1]);
  }

  // ---- 4) Casa blanca con galería profunda/carpintería negra + Casa larga de piedra blanca con faja terracota y galería 2.2 m (z = +11.4 .. +28.2, fotos 5 y 6) ----
  {
    // A) Casa blanca de tejas con galería techada (1.7 m profunda), cerramiento vidriado negro y porche con reja (z = +11.4 .. +17.0, foto 6)
    const WH = '#f5f4ef', TEJ2 = '#cb7347';
    bx(g, 20.6, 0, 14.2, 10.2, 2.82, 5.6, WH);
    // portal de columnas blancas + viga delantera en x = 13.8 (galería real de 1.7 m de profundidad!)
    bx(g, 14.65, 0, 14.2, 1.7, .24, 5.6, '#dad4c8');           // piso galería
    bx(g, 14.65, 2.48, 14.2, 1.7, .34, 5.6, WH);               // viga superior galería
    for (const pz of [11.6, 14.35, 16.85]) bx(g, 13.94, .24, pz, .34, 2.24, .34, WH);
    // cerramiento vidriado negro multipanel (norte, z = 11.8 .. 14.15) con reflejo interior
    bx(g, 14.55, .14, 12.98, .08, 2.34, 2.38, '#283036');
    for (let z = 11.95; z <= 14.05; z += .42) bx(g, 14.50, .14, z, .04, 2.34, .06, '#40484e');
    for (const yy of [.95, 1.75]) bx(g, 14.50, yy, 12.98, .04, .05, 2.36, '#40484e');
    // porche sur con reja negra baja/alta y ventana remetida en el fondo (z = 14.5 .. 16.7)
    rejaX(14.15, 14.55, 16.68, .14, 1.15, '#262a2e', .16);
    bx(g, 15.48, .72, 15.85, .08, 1.48, 1.65, '#3b3530');
    rejaX(15.42, 15.05, 16.65, .72, 1.48, '#262a2e', .16);
    // techo inclinado tejas coloniales alineado entre cargas medianeras (separado limpiamente de ambos vecinos!)
    bx(g, 17.50, 3.80, 14.2, 8.48, .14, 5.20, TEJ2, 0, .26);
    for (let z = 11.72; z <= 16.68; z += .24) bx(g, 17.50, 3.94, z, 8.40, .045, .075, '#a35530', 0, .26);
    bx(g, 23.5, 2.82, 14.2, 4.1, 2.12, 5.20, WH);
    cargaInclinadaZ(13.80, 21.60, 2.80, 3.04, 5.12, 11.52, .16, WH, '#dcd8ce');
    cargaInclinadaZ(13.80, 21.60, 2.80, 3.04, 5.12, 16.86, .16, WH, '#dcd8ce');
    addCol(13.8, 11.4, 25.6, 17.0);
    mapRects.push([13.8, 11.4, 25.6, 17.0, TEJ2]);

    // B) Casa larga de piedra blanca con faja terracota acanalada, garaje blanco remetido y galería profunda 2.2 m (z = +17.0 .. +28.2, fotos 5 y 6)
    const PB = '#f3f2ec', TERR = '#cc6d4d';
    // núcleo trasero (x = 16.4 .. 28.0) + alas adelantadas en piedra blanca (x = 14.2 .. 16.4)
    bx(g, 22.2, 0, 22.6, 11.6, 2.78, 11.2, PB);
    // ala norte garaje adelantada con portón blanco REMETIDO 48 cm!
    frontBandX(14.2, .52, 0, 2.78, 17.0, 20.2, [[17.35, 19.85, 0, 2.26]], PB);
    bx(g, 15.56, 0, 18.6, 1.68, 2.78, 3.2, PB);
    bx(g, 14.68, 0, 18.6, .08, 2.24, 2.48, '#f0f2f0');         // portón blanco remetido
    for (let y = .46; y < 2.2; y += .44) bx(g, 14.63, y, 18.6, .025, .03, 2.42, '#cfd2d0');
    // ala sur adelantada con ventana persiana blanca REMETIDA 42 cm + textura piedra blanca
    frontBandX(14.2, .46, 0, 2.78, 25.8, 28.2, [[26.15, 27.85, .82, 2.22]], PB);
    bx(g, 15.53, 0, 27.0, 1.74, 2.78, 2.4, PB);
    bx(g, 14.62, .82, 27.0, .08, 1.38, 1.68, '#f5f4ef');
    for (let y = .94; y < 2.16; y += .11) bx(g, 14.57, y, 27.0, .02, .02, 1.62, '#d6d4cc');
    bx(g, 14.0, 0, 28.18, .48, 2.78, .16, PB);                 // cierre limpio contra Lotería
    // revestimiento sutil de piedra blanca en los frentes adelantados (UVs en metros reales, sin solapar!)
    const addPB = (z0, z1, y0, y1) => {
      addTexPlane(g, z1 - z0, y1 - y0, 14.175, (y0 + y1) / 2, (z0 + z1) / 2, -Math.PI / 2, texPiedraBlanca, 1.8, 1.8, z0 / 1.8, y0 / 1.8);
    };
    addPB(17.0, 17.35, 0, 2.76); addPB(17.35, 19.85, 2.26, 2.76); addPB(19.85, 20.2, 0, 2.76);
    addPB(25.8, 26.15, 0, 2.76); addPB(26.15, 27.85, 0, .82); addPB(26.15, 27.85, 2.22, 2.76); addPB(27.85, 28.1, 0, 2.76);
    // gran faja terracota volada 40 cm con acanaladuras verticales + techo inclinado apoyado sobre la faja (sin cruzarla ni tocar la carga vecina!)
    bx(g, 20.9, 2.78, 22.62, 14.2, .52, 11.16, TERR);
    for (let z = 17.18; z <= 28.05; z += .38) bx(g, 13.78, 2.78, z, .03, .50, .04, '#ab5539');
    bx(g, 21.1, 4.24, 22.62, 13.8, .14, 11.12, '#d47958', 0, .14);
    for (const cz of [19.4, 25.8]) { bx(g, 19.0, 3.90, cz, .95, .86, .85, '#f2f1ec'); bx(g, 19.0, 4.76, cz, 1.08, .09, .98, TERR); }
    // galería central profunda 2.2 m (x = 14.2 .. 16.4, z = 20.2 .. 25.8): 3 ventanas idénticas con persiana crema y marco madera!
    bx(g, 15.3, 0, 23.0, 2.2, .25, 5.6, '#d8d1c4');
    for (const wz of [21.15, 22.8, 24.45]) {
      bx(g, 16.36, .76, wz, .08, 1.56, 1.36, '#efe9db');       // persiana crema arriba
      for (let y = 1.42; y < 2.28; y += .10) bx(g, 16.31, y, wz, .02, .02, 1.30, '#d8d0be');
      bx(g, 16.33, .76, wz, .06, .62, 1.30, '#6e4024');        // ventana madera abajo
      bx(g, 16.30, .84, wz, .04, .46, 1.18, '#3a424a');
      for (const dz of [-.38, .38]) bx(g, 16.28, .84, wz + dz, .03, .46, .04, '#6e4024');
    }
    bx(g, 15.3, 2.46, 22.8, .14, .24, .14, '#3a3632');         // farolito colgante
    bx(g, 15.3, .25, 25.76, 1.05, 2.10, .08, '#7c3c22');       // puerta lateral madera
    cylIn(g, 14.7, .43, 21.8, .22, .36, '#e8e2d6');            // maceta blanca en la galería (foto 5)
    flat.rect(XF, 17.0, 14.7, 20.2, .2076, '#cdc5b8');
    flat.rect(XF, 22.2, 14.3, 23.5, .2076, '#d8d1c4');
    bx(g, 11.4, 0, 15.6, .05, .95, .05, '#3b3e42'); bx(g, 11.4, .62, 15.6, .55, .52, .48, '#4a4e52');
    bx(g, 11.4, 0, 23.2, .05, .95, .05, '#3b3e42'); bx(g, 11.4, .62, 23.2, .55, .52, .48, '#4a4e52');
    addCol(14.2, 17.0, 28.0, 28.2);
    mapRects.push([14.2, 17.0, 28.0, 28.2, TERR]);
  }

  // ---- 5) Lotería de Santa Fe / Franchelli: marquesina volada 85 cm + 3 vidrieras/accesos REMETIDOS 65 cm con interior + cartel 3D (z = +28.2 .. +36.4, fotos 3 y 4) ----
  {
    const WH = '#f6f6f2', H = 4.24;
    bx(g, 20.75, 0, 32.3, 12.5, H - .04, 8.16, WH);
    // frente real con 3 vanos profundos (0.65 m remetidos!)
    frontBandX(13.8, .65, 0, H, 28.2, 36.4, [[28.5, 30.8, .34, 2.52], [31.1, 33.4, 0, 2.54], [33.7, 36.1, .38, 2.52]], WH);
    // gran marquesina blanca volada 85 cm + molduras horizontales de cornisa
    bx(g, 13.40, 2.58, 32.3, .92, .24, 8.26, '#f0efe9');
    bx(g, 12.94, 2.56, 32.3, .06, .28, 8.28, '#dcdbd4');
    for (const gy of [3.74, 3.98]) bx(g, 13.76, gy, 32.3, .08, .05, 8.22, '#dfded7');
    // 1) vidriera norte ropa (remetida en x = 14.42): fondo claro + prendas de colores + cenefa azul
    bx(g, 14.42, .34, 29.65, .06, 2.18, 2.30, '#303b45');
    bx(g, 14.37, .55, 29.15, .04, .95, .42, '#c8423c');        // prenda roja
    bx(g, 14.37, .55, 29.75, .04, .95, .42, '#e8e8e4');        // prenda blanca
    bx(g, 14.37, .55, 30.30, .04, .88, .38, '#3668a8');        // prenda azul
    bx(g, 13.75, 2.40, 29.65, .20, .14, 2.36, '#264b92');
    // 2) acceso central vidriado con marco aluminio y stickers azules de Lotería (remetido en x = 14.42)
    bx(g, 14.12, 0, 32.25, .65, .10, 2.30, '#d8d2c6');
    bx(g, 14.42, .10, 32.25, .06, 2.42, 2.30, '#2c3a48');
    for (const mz of [31.18, 31.78, 32.25, 32.72, 33.32]) bx(g, 14.36, .10, mz, .05, 2.42, .07, '#eceff2');
    bx(g, 14.36, 2.12, 32.25, .05, .07, 2.30, '#eceff2');
    bx(g, 14.35, .92, 32.25, .03, .68, .48, '#2864c2');
    // 3) vidriera sur Lotería iluminada con estantes y productos (remetida en x = 14.42) + cenefa azul
    bx(g, 14.42, .38, 34.9, .06, 2.14, 2.40, '#e2e8ec');
    for (const sy of [.92, 1.44, 1.96]) bx(g, 14.36, sy, 34.9, .06, .045, 2.34, '#5a646e');
    for (let k = 0; k < 6; k++) bx(g, 14.38, 1.0 + (k % 2) * .52, 34.0 + k * .35, .04, .28, .22, ['#d4523c', '#3c78b8', '#e6b83c', '#4a9a58'][k % 4]);
    bx(g, 13.75, 2.40, 34.9, .20, .14, 2.44, '#264b92');
    // cartel luminoso 3D (caja de 22 cm de espesor!) "Lotería de Santa Fe · Franchelli"
    bx(g, 13.68, 2.84, 34.85, .22, .88, 2.82, '#3d4c68');
    { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const cx = cv.getContext('2d');
      cx.fillStyle = '#5a78b8'; cx.fillRect(0, 0, 256, 160);
      cx.fillStyle = '#e08b44'; cx.fillRect(256, 0, 256, 160);
      cx.fillStyle = '#ffffff'; cx.font = 'bold 34px Arial'; cx.textAlign = 'center';
      cx.fillText('Lotería', 110, 68); cx.fillText('de Santa Fe', 110, 112);
      cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(256, 80, 46, 0, Math.PI * 2); cx.fill();
      cx.strokeStyle = '#d4822a'; cx.lineWidth = 8; cx.stroke();
      cx.fillStyle = '#ffffff'; cx.font = 'bold 36px Arial'; cx.fillText('Franchelli', 400, 92);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.78, .84), lam({ map: tx }));
      sg.rotation.y = -Math.PI / 2; sg.position.set(13.56, 3.28, 34.85); g.add(sg);
    }
    // yuca en esquina norte
    palmTrunks.add(13.05, 0, 28.45, .16, 1.95, .16, 0, '#6a5640');
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(13.05 + Math.cos(a) * .52, 2.15 + (k % 2) * .25, 28.45 + Math.sin(a) * .52, .68, .14, .22, -a, '#3a662b'); }
    addCol(13.8, 28.2, 27.0, 36.4);
    mapRects.push([13.8, 28.2, 27.0, 36.4, WH]);
  }

  // ---- 6) Esquina La Rioja: Casa antigua con ochava de piedra naranja-rojiza (puerta remetida + parapeto elevado) y frente La Rioja 3D achicado a escala real (x = 13.8..34.5) ----
  {
    const CR = '#dfd7c7', COR = '#9c9487';
    // núcleo trasero detrás de fachadas remetidas (x = 14.26..34.50, cero Z-fighting con frontBand ni ochava)
    bx(g, 24.38, 0, 37.90, 20.24, 3.52, 2.70, CR);
    bx(g, 25.85, 0, 40.37, 17.30, 3.52, 2.24, CR);
    // frente sobre Av. Centenario (-x = 13.8, z = 36.4 .. 39.2): 2 ventanas con persianas blancas REMETIDAS 45 cm!
    frontBandX(13.8, .48, 0, 3.55, 36.4, 39.2, [[36.62, 37.72, .88, 2.26], [37.98, 39.02, .88, 2.26]], CR);
    for (const wz of [37.17, 38.50]) {
      bx(g, 14.24, .88, wz, .08, 1.38, 1.08, '#f4f3ee');
      for (let y = .98; y < 2.20; y += .11) bx(g, 14.19, y, wz, .02, .02, 1.02, '#d4d2ca');
    }
    // OCHAVA EN ESQUINA revestida en piedra laja naranja-rojiza con puerta blanca remetida 34 cm + parapeto elevado limpio
    { const og = group(15.2, 40.6, -Math.PI / 4);
      bx(og, 0, 0, -1.10, 3.96, 3.49, 1.5, '#c48d6d');
      bx(og, -1.65, 0, -.17, .66, 3.55, .36, '#c07a52');
      bx(og, -.77, 2.22, -.17, 1.10, 1.33, .36, '#c07a52');
      bx(og, .88, 0, -.17, 2.20, 3.55, .36, '#c07a52');
      bx(og, 0, 3.55, -.17, 3.96, .66, .36, '#b96942');
      const addOch = (x0, x1, y0, y1) => {
        addTexPlane(og, x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, .035, 0, texLajaNaranja, 2.2, 2.2, (x0 + 2) / 2.2, y0 / 2.2);
      };
      addOch(-1.98, -1.32, 0, 3.55);
      addOch(-1.32, -.22, 2.22, 3.55);
      addOch(-.22, 1.98, 0, 3.55);
      addOch(-1.98, 1.98, 3.55, 4.21);
      bx(og, -.77, .21, -.31, 1.08, 2.00, .08, '#f5f4ef');
      bx(og, -.77, 1.35, -.26, .74, .68, .03, '#d6d4cc');
      bx(og, -.77, .40, -.26, .74, .78, .03, '#e4e2da');
    }
    // FRENTE SOBRE LA RIOJA (+z = 42.0, x = 16.6 .. 34.5): 2 ventanas + puerta blanca + 1 ventana + portón reja negra
    frontBandZ(42.0, .48, 1, 0, 3.55, 16.6, 34.5, [
      [17.8, 20.0, .92, 2.26],
      [21.6, 23.8, .92, 2.26],
      [25.15, 26.25, 0, 2.26],
      [27.4, 29.6, .92, 2.26],
      [31.0, 33.7, 0, 2.26],
    ], CR);
    // Pilastra derecha ligeramente elevada (empalma con LR6 piedra laja en x = 34.5)
    bx(g, 34.10, 3.55, 41.80, .80, .38, .48, '#cfc7b8');
    // zócalo de piedra marrón 3D saliente con UVs en metros reales
    for (const [xa, xb] of [[16.6, 25.15], [26.25, 31.0], [33.7, 34.5]]) {
      bx(g, (xa + xb) / 2, 0, 42.04, xb - xa, .92, .08, '#9d7a64');
      addTexPlane(g, xb - xa, .92, (xa + xb) / 2, .46, 42.105, 0, texZocaloMarron, 2.1, .92, xa / 2.1, 0);
    }
    // banda horizontal saliente sobre dinteles + moldura superior
    bx(g, 25.55, 2.26, 42.05, 17.9, .26, .12, COR);
    bx(g, 25.55, 3.45, 42.04, 17.9, .14, .10, '#c8c0b2');
    // 3 persianas blancas remetidas 45 cm + antepechos de piedra
    for (const wx of [18.9, 22.7, 28.5]) {
      bx(g, wx, .92, 41.58, 2.16, 1.34, .08, '#f4f3ee');
      for (let y = 1.02; y < 2.22; y += .11) bx(g, wx, y, 41.63, 2.08, .02, .02, '#d4d2ca');
      bx(g, wx, .88, 41.84, 2.22, .07, .44, '#c4bcb0');
    }
    // puerta blanca clásica remetida 45 cm con llamador de bronce + portón doble oscuro con reja
    bx(g, 25.7, .21, 41.58, 1.06, 2.03, .08, '#f6f5f0');
    bx(g, 25.7, 1.15, 41.63, .12, .12, .03, '#b89448');
    bx(g, 32.35, .21, 41.58, 2.66, 2.03, .08, '#23272b');
    rejaZ(31.06, 33.64, 41.66, .21, 2.24, '#3a4046', .20);
    // chimeneas y casilla sobre el techo
    bx(g, 24.8, 3.55, 39.5, .75, .65, .75, '#7e786e');
    bx(g, 29.4, 3.55, 39.2, 2.6, .75, 2.2, '#c8c0b4');
    // cartel nomenclador azul esquina + palmerita baja
    { const sg = group(11.6, 42.6);
      poleIn(sg, [0, 0, 0], [0, 2.9, 0], .04, '#1f3a8a');
      signIn(sg, 'Av. Centenario', 0, 2.75, .03, 1.2, .24, '#1f3a8a', '#ffffff', Math.PI / 2);
      signIn(sg, 'La Rioja', 0, 2.45, 0, 1.0, .24, '#1f3a8a', '#ffffff');
      addCol(11.5, 42.5, 11.7, 42.7); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(16.2 + Math.cos(a) * .65, .72, 44.3 + Math.sin(a) * .65, .85, .36, .34, -a, '#3a662b'); }
    addCol(13.8, 36.4, 34.5, 42.0);
    mapRects.push([13.8, 36.4, 34.5, 42.0, '#c29072']);
  }

  // ---- Arbolado real de vereda despejado (fotos 1 a 11) y postes ----
  const treeCols = ['#4d7933', '#5c873b', '#416b2b'];
  for (let i = 0; i < 8; i++) {
    const tz = [-19.2, -5.0, 1.2, 11.4, 15.6, 26.2, 33.4, 38.6][i];
    arbolVereda(10.3, tz, .92 + hsh(i + 80) * .18, treeCols, i + 1);
  }
  arbolVereda(27.2, -42.35, .92, treeCols, 14);
  arbolVereda(21.0, 44.5, .82, treeCols, 15);
  for (const [px, pz] of [[12.6, -39.2], [13.2, -7.2], [12.8, 36.5]]) {
    poles.add(px, 0, pz, .22, 8.2, .22, 0, '#969288');
    addCol(px - .15, pz - .15, px + .15, pz + .15);
  }
}


// =========================================================================
// Av. Centenario lado este, de La Rioja (z = +58.0) hasta Catamarca (z = +139.5) + vueltas por La Rioja y Catamarca (11 fotos Street View + satélite):
//  · esquina La Rioja: casona histórica de ladrillo visto con ochava (puerta doble blanca vidriada remetida, zócalo blanco, doble cornisa),
//    ventanal con reja, anexo bajo con puertita, portón de alambre con enredadera, poste doble H y Cotillón "El Ciclón" sobre La Rioja
//  · terreno baldío verde densamente arbolado con matorrales y 3 cipreses altos atrás
//  · cochera / local doble crema bajo con 2 grandes portones vidriados remetidos
//  · casona histórica rosada-crema con balaustrada 3D real, pilastras, zócalo salpicré, puerta tallada y ventanas con reja forjada
//  · cochera techada con reja negra y auto estacionado + casa blanca baja con murete, reja panzona, porche, aleta sur alta y bici blanca
//  · gran parque verde esquinero sobre Catamarca con magnolia, cedro, cartel nomenclador, columna salmón, tapial premoldeado y galpón parabólico
// =========================================================================
{
  const g = group(0, 0), XF = 13.5, ZN = 58.0, ZS = 139.5;
  plazaRects.push([XF, ZN, 89.5, ZS]);
  const hsh = k => { const s = Math.sin(k * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };
  const arbolVereda = (x, z, s, cols, k) => {
    const th = 3.4 * s, cr = 1.85 * s * (.9 + hsh(k) * .2);
    trunks.add(x, 0, z, .24 * s, th, .24 * s, 0, '#5c4b3a');
    crowns.add(x, th + cr * .70, z, cr, cr * .86, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.0 * s, th + cr * 1.08, z + (hsh(k + 9) - .5) * 1.0 * s, cr * .64, cr * .60, cr * .64, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .20 * s, z - .20 * s, x + .20 * s, z + .20 * s);
  };
  const rejaX = (x, z0, z1, y0, h, col = '#262a2e', step = .16) => {
    bx(g, x, y0, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    bx(g, x, y0 + h - .035, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    for (let z = z0; z <= z1 + .01; z += step) bx(g, x, y0, z, .024, h, .024, col);
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#262a2e', step = .16) => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .035, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .035, z, x1 - x0, .035, .03, col);
    for (let x = x0; x <= x1 + .01; x += step) bx(g, x, y0, z, .024, h, .024, col);
  };
  // Fachadas 3D reales con huecos genuinamente remetidos (soporta huecos apilados)
  const frontBandX = (xFront, depth, y0, y1, z0, z1, holes, col) => {
    const xc = xFront + depth / 2;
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
  const frontBandZ = (zFront, depth, dir, y0, y1, x0, x1, holes, col) => {
    const zc = zFront - dir * depth / 2;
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
  // Texturas 512×512 nítidas + UVs en metros reales (cero estiramiento y cero Z-fighting!)
  const makeTex = (bg, cols, mode) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    if (mode === 'oldBrick') {
      for (let y = 0; y < 512; y += 22) {
        const off = (Math.floor(y / 22) % 2) ? 32 : 0;
        for (let x = -32; x < 512; x += 64) {
          const r = hsh(x * 1.7 + y * 3.9);
          c.fillStyle = cols[Math.floor(r * cols.length)];
          c.fillRect(x + off + 2, y + 2, 59, 17);
        }
      }
    } else if (mode === 'salpicre') {
      for (let i = 0; i < 2400; i++) {
        const px = hsh(i * 13.1) * 512, py = hsh(i * 19.7) * 512;
        const sz = 4 + hsh(i * 7.3) * 8;
        c.fillStyle = cols[i % cols.length];
        c.fillRect(px, py, sz, sz);
      }
    } else { // precast concrete brick fence
      for (let y = 0; y < 512; y += 26) {
        const off = (Math.floor(y / 26) % 2) ? 36 : 0;
        for (let x = -36; x < 512; x += 72) {
          const r = hsh(x * 2.1 + y * 4.3);
          c.fillStyle = cols[Math.floor(r * cols.length)];
          c.fillRect(x + off + 2, y + 2, 68, 22);
        }
      }
    }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  };
  const addTexPlane = (parent, w, h, x, y, z, ry, tx, tileW, tileH, uOff = 0, vOff = 0) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tileW) + uOff, uv.getY(i) * (h / tileH) + vOff);
    uv.needsUpdate = true;
    const m = new THREE.Mesh(geo, lam({ map: tx }));
    m.rotation.y = ry; m.position.set(x, y, z); parent.add(m);
  };
  const texLadrilloViejo = makeTex('#cfc5b7', ['#b97a62', '#a86952', '#c48b74', '#9c604b', '#b1735c'], 'oldBrick');
  const texSalpicre      = makeTex('#eceae2', ['#f7f6f2', '#d7d4ca', '#e3e0d6', '#c6c3b8'], 'salpicre');
  const texPremoldeado   = makeTex('#9ea09b', ['#c6c7c1', '#bdbeb8', '#cecfc9', '#b2b4ae'], 'precast');

  // ---- Pastos de lote y veredas fieles a las fotos (con umbrales extendidos bajo aberturas para cero pasto asomando!) ----
  flat.rect(14.8, ZN, 80.5, 82.0, .065, '#6b9442');
  flat.rect(14.8, 82.0, 50.0, ZS, .065, '#6b9442');
  flat.rect(13.5, 72.5, 14.8, 93.5, .065, '#6b9442');
  flat.rect(13.5, 125.5, 14.8, ZS, .065, '#6b9442');
  // Vereda Av. Centenario: tramo 1 (esquina ladrillo + baldío, z = 58.0..93.5): pasto + sendero angosto de losas grises + triángulo de cemento en ochava
  flat.rect(9.2, 54.6, 11.4, 93.5, .2062, '#6f9a47');
  flat.rect(11.4, 61.6, 12.5, 93.5, .2072, '#c8c4b8');
  flat.rect(12.5, 61.6, 13.6, 93.5, .2062, '#6f9a47');
  flat.rect(10.4, 55.2, 16.5, 61.6, .2072, '#cfc9bc');       // playita de cemento saliendo de la ochava (fotos 1 y 2)
  flat.rect(13.6, 61.6, 14.8, 69.2, .2072, '#cfc9bc');       // umbral bajo pared de ladrillo y anexo
  // Tramo 2 (cochera doble crema + casona rosada + cochera abierta + casa blanca, z = 93.5..125.5): vereda ancha de baldosas claras!
  flat.rect(10.6, 93.5, 15.8, 125.5, .2072, '#d5cec0');
  flat.rect(9.2, 93.5, 10.6, 101.4, .2072, '#ccc5b7');       // entrada cochera doble crema
  flat.rect(9.2, 101.4, 10.6, 113.5, .2062, '#6f9a47');      // cordón pasto frente casona rosada
  flat.rect(9.2, 113.5, 10.6, 117.2, .2072, '#ccc5b7');      // entrada vehicular cochera abierta
  flat.rect(9.2, 117.2, 10.6, 121.1, .2062, '#6f9a47');
  flat.rect(9.2, 121.1, 10.6, 122.2, .2072, '#cfc9bc');      // caminito peatonal casa blanca (foto 8)
  flat.rect(9.2, 122.2, 10.6, 125.5, .2062, '#6f9a47');
  // Tramo 3 (gran parque verde esquina Catamarca, z = 125.5..139.5): pasto + sendero angosto de losas + cordón amarillo
  flat.rect(9.22, 125.5, 11.4, 142.86, .2062, '#6f9a47');
  flat.rect(11.4, 125.5, 12.5, 140.2, .2072, '#c8c4b8');
  flat.rect(12.5, 125.5, 13.6, 140.2, .2062, '#6f9a47');
  // Vereda La Rioja sur completa hasta Pilates Gym (x = 16.5..80.2, z = 54.6..58.6)
  flat.rect(16.5, 54.6, 31.5, 58.6, .2062, '#6f9a47');
  flat.rect(16.5, 57.6, 31.5, 58.6, .2072, '#cfc9bc');
  flat.rect(31.5, 56.6, 80.2, 58.6, .2072, '#d5cec0');         // vereda de baldosas claras continua frente a los locales
  // Franja de pasto pegada al cordón (z = 54.6..56.6) con cortes de hormigón en entradas vehiculares y accesos
  for (const [xa, xb, isCem] of [
    [31.5, 34.8, true], [34.8, 38.4, false], [38.4, 40.2, true], [40.2, 42.6, false],
    [42.6, 45.2, true], [45.2, 53.5, false], [53.5, 57.2, true], [57.2, 60.4, false],
    [60.4, 62.2, true], [62.2, 67.6, false], [67.6, 69.5, true], [69.5, 76.8, false], [76.8, 80.2, true],
  ]) flat.rect(xa, 54.6, xb, 56.6, isCem ? .2072 : .2062, isCem ? '#cfc8ba' : '#6f9a47');
  // Vereda Catamarca norte (x = 11.4..50.0, z = 139.5..142.86, libre del cordón en 142.88..143.0)
  flat.rect(11.4, 140.2, 13.6, 142.86, .2062, '#6f9a47');
  flat.rect(13.6, 139.5, 50.0, 142.86, .2062, '#6f9a47');

  // ---- 1) Esquina La Rioja: Casona histórica de ladrillo visto con ochava + anexo + portón alambre + Cotillón El Ciclón (fotos 1, 2 y 3) ----
  {
    const BRK = '#a86b54', ZOC = '#f2f1eb', COR = '#9c604b';
    // núcleo interior de la casona de esquina
    bx(g, 24.1, 0, 62.6, 14.8, 4.65, 8.2, BRK);
    bx(g, 19.5, 0, 63.4, 10.5, 4.65, 4.8, BRK);
    // OCHAVA A 45° mirando al NO (-x, -z) con puerta doble blanca vidriada REMETIDA 42 cm + doble cornisa + parapeto!
    { const og = group(15.3, 59.5, -Math.PI * 3 / 4);
      bx(og, 0, 0, -1.25, 4.24, 4.68, 1.65, BRK);
      // 3 paños alrededor del hueco de puerta [-0.72..+0.72, y = 0.21..2.78]
      bx(og, -1.42, 0, -.21, 1.40, 4.68, .42, BRK);
      bx(og, 1.42, 0, -.21, 1.40, 4.68, .42, BRK);
      bx(og, 0, 2.78, -.21, 1.44, 1.90, .42, BRK);
      // zócalo blanco a ambos lados de la puerta
      bx(og, -1.42, 0, .02, 1.40, .72, .05, ZOC);
      bx(og, 1.42, 0, .02, 1.40, .72, .05, ZOC);
      // paños de ladrillo visto antiguo exactos sin solapes (y = 0.72..4.68)
      const addOchBrk = (x0, x1, y0, y1) => {
        addTexPlane(og, x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, .025, 0, texLadrilloViejo, 2.2, 2.2, (x0 + 2.2) / 2.2, y0 / 2.2);
      };
      addOchBrk(-2.12, -.72, .72, 4.68);
      addOchBrk(.72, 2.12, .72, 4.68);
      addOchBrk(-.72, .72, 2.78, 4.68);
      // doble cornisa horizontal + pilastras de ladrillo en extremos + parapeto escalonado
      bx(og, 0, 3.68, .06, 4.28, .12, .12, COR);
      bx(og, 0, 3.92, .08, 4.32, .18, .16, BRK);
      bx(og, 0, 4.62, .05, 4.28, .10, .10, COR);
      for (const px of [-1.98, 1.98]) bx(og, px, .72, .04, .26, 3.96, .08, COR);
      // marco blanco saliente alrededor de la puerta + puerta doble blanca vidriada remetida 38 cm + exhibidor rojo interior!
      bx(og, -.78, .21, .03, .14, 2.68, .06, ZOC);
      bx(og, .78, .21, .03, .14, 2.68, .06, ZOC);
      bx(og, 0, 2.76, .03, 1.70, .14, .06, ZOC);
      bx(og, 0, .21, -.38, 1.40, 2.54, .06, '#2a2824');         // interior oscuro
      bx(og, -.25, .24, -.29, .56, 1.35, .08, '#c43430');       // cajones/exhibidor rojo visible adentro (foto 1!)
      bx(og, .32, .21, -.28, .66, 2.18, .05, '#f2f1ec');        // hoja derecha blanca con vidrios
      bx(og, .32, 1.02, -.25, .52, 1.24, .02, '#344048');
      bx(og, .32, 1.62, -.23, .54, .04, .02, '#f2f1ec');
      bx(og, .32, 1.02, -.23, .04, 1.24, .02, '#f2f1ec');
      bx(og, 0, 2.40, -.28, 1.38, .34, .05, '#f2f1ec');         // banderola superior
      bx(og, 0, 2.45, -.25, 1.24, .24, .02, '#344048');
    }
    // FACHADA SOBRE AV. CENTENARIO (-x = 13.8, z = 61.0 .. 65.8): ventanal alto con reja remetido 42 cm!
    frontBandX(13.8, .44, 0, 4.68, 61.0, 65.8, [[62.1, 63.8, .76, 2.78]], BRK);
    bx(g, 13.78, 0, 63.4, .06, .72, 4.8, ZOC);
    const addBrkX = (z0, z1, y0, y1) => {
      addTexPlane(g, z1 - z0, y1 - y0, 13.775, (y0 + y1) / 2, (z0 + z1) / 2, -Math.PI / 2, texLadrilloViejo, 2.2, 2.2, z0 / 2.2, y0 / 2.2);
    };
    addBrkX(61.0, 62.1, .72, 4.68); addBrkX(62.1, 63.8, 2.78, 4.68); addBrkX(63.8, 65.8, .72, 4.68);
    bx(g, 13.74, 3.68, 63.4, .12, .12, 4.82, COR);
    bx(g, 13.72, 3.92, 63.4, .16, .18, 4.84, BRK);
    bx(g, 13.75, 4.62, 63.4, .10, .10, 4.82, COR);
    // marco blanco + ventana alta remetida + reja negra trabajada + bicicletero metálico viejo abajo (fotos 2 y 3)
    bx(g, 13.76, .76, 62.03, .06, 2.14, .14, ZOC);
    bx(g, 13.76, .76, 63.87, .06, 2.14, .14, ZOC);
    bx(g, 13.76, 2.78, 62.95, .06, .14, 1.98, ZOC);
    bx(g, 14.20, .76, 62.95, .08, 2.02, 1.66, '#f0efe9');
    bx(g, 14.16, .84, 62.95, .04, 1.86, 1.50, '#2c353c');
    for (let y = 1.25; y < 2.55; y += .42) bx(g, 14.13, y, 62.95, .03, .04, 1.52, '#f0efe9');
    bx(g, 14.13, .84, 62.95, .03, 1.86, .05, '#f0efe9');
    rejaX(13.94, 62.14, 63.76, .78, 1.98, '#282c30', .16);
    for (let z = 62.2; z <= 64.2; z += .50) poleIn(g, [13.42, .21, z], [13.42, .85, z], .022, '#6d7074');
    poleIn(g, [13.42, .85, 62.2], [13.42, .85, 64.2], .024, '#6d7074');
    poleIn(g, [13.42, .52, 62.2], [13.42, .52, 64.2], .02, '#6d7074');

    // Anexo bajo de ladrillo visto con puertita remetida (z = 65.8 .. 69.0, fotos 2 y 3)
    bx(g, 18.0, 0, 67.4, 7.6, 2.95, 3.2, BRK);
    frontBandX(13.8, .42, 0, 2.95, 65.8, 69.0, [[66.5, 67.55, .21, 2.26]], BRK);
    bx(g, 13.78, 0, 66.15, .06, .68, .70, ZOC);
    bx(g, 13.78, 0, 68.28, .06, .68, 1.45, ZOC);
    addBrkX(65.8, 66.5, .68, 2.95); addBrkX(66.5, 67.55, 2.26, 2.95); addBrkX(67.55, 69.0, .68, 2.95);
    bx(g, 13.76, .21, 66.44, .06, 2.15, .12, ZOC); bx(g, 13.76, .21, 67.61, .06, 2.15, .12, ZOC); bx(g, 13.76, 2.26, 67.02, .06, .12, 1.28, ZOC);
    bx(g, 14.18, .21, 67.02, .08, 2.04, 1.02, '#c8b8a4');
    bx(g, 14.14, 1.38, 67.02, .04, .82, .84, '#363c42');
    // Portón de tejido verde/gris + pérgola/techo de enredadera continuando hacia adentro + pared lateral de ladrillo cerrando el patio (z = 69.0 .. 72.5, fotos 3 y 4)
    rejaX(14.05, 69.1, 71.25, .21, 2.05, '#4c5952', .18);
    bx(g, 14.05, 1.15, 70.18, .04, .06, 2.18, '#4c5952');
    // tirantes de pérgola + techo continuo de enredadera verde/seca desde la reja hacia adentro (x = 14.0 .. 19.2)
    for (const px of [14.2, 15.8, 17.4, 19.0]) bx(g, px, 2.26, 70.6, .08, .08, 3.3, '#4c3e32');
    for (const pz of [69.7, 71.4]) bx(g, 16.6, 2.32, pz, 5.0, .06, .06, '#4c3e32');
    for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 3; iz++) {
      const k = ix * 3 + iz;
      crowns.add(14.35 + ix * 1.15, 2.58 + (k % 2) * .16, 69.45 + iz * 1.12, .92, .56, .88, k * 1.3, ['#3f6b2a', '#4b7a30', '#557f35', '#3e5628'][k % 4]);
    }
    // tapial frontal de ladrillo + pared medianera de ladrillo yendo hacia adentro (x = 14.2 .. 22.0, z = 72.3)
    bx(g, 14.0, 0, 71.9, .40, 2.35, 1.2, BRK);
    addBrkX(71.3, 72.5, 0, 2.35);
    bx(g, 18.1, 0, 72.32, 7.8, 2.42, .32, BRK);
    addTexPlane(g, 7.8, 2.42, 18.1, 1.21, 72.505, 0, texLadrilloViejo, 2.2, 2.2, 0, 0);
    addTexPlane(g, 7.8, 2.42, 18.1, 1.21, 72.135, Math.PI, texLadrilloViejo, 2.2, 2.2, 0, 0);
    addCol(14.0, 72.1, 22.0, 72.55);

    // FACHADA SOBRE LA RIOJA (-z = 58.0, x = 16.8 .. 31.5, foto 1): ventana reja + puerta blanca + 2 ventanas tapiadas!
    frontBandZ(58.0, .44, -1, 0, 4.65, 16.8, 31.5, [[18.0, 19.6, .76, 2.78], [22.1, 23.4, .21, 2.72], [25.2, 27.1, .76, 2.15], [28.4, 30.2, .76, 2.15]], BRK);
    bx(g, 19.45, 0, 57.98, 5.3, .72, .06, ZOC);
    bx(g, 27.45, 0, 57.98, 8.1, .72, .06, ZOC);
    const addBrkZ = (x0, x1, y0, y1) => {
      addTexPlane(g, x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, 57.975, Math.PI, texLadrilloViejo, 2.2, 2.2, x0 / 2.2, y0 / 2.2);
    };
    addBrkZ(16.8, 18.0, .72, 4.65); addBrkZ(18.0, 19.6, 2.78, 4.65);
    addBrkZ(19.6, 22.1, .72, 4.65); addBrkZ(22.1, 23.4, 2.72, 4.65);
    addBrkZ(23.4, 25.2, .72, 4.65); addBrkZ(25.2, 27.1, 2.15, 4.65);
    addBrkZ(27.1, 28.4, .72, 4.65); addBrkZ(28.4, 30.2, 2.15, 4.65); addBrkZ(30.2, 31.5, .72, 4.65);
    bx(g, 24.15, 3.68, 57.94, 14.72, .12, .12, COR);
    bx(g, 24.15, 3.92, 57.92, 14.74, .18, .16, BRK);
    bx(g, 24.15, 4.60, 57.95, 14.72, .10, .10, COR);
    for (const px of [20.6, 24.4, 27.7, 31.3]) bx(g, px, .72, 57.95, .24, 3.90, .08, COR);
    // ventana reja con marco blanco (x = 18.8) + puerta blanca (x = 22.75) + 2 ventanas tapiadas blancas (x = 26.15, 29.3)
    bx(g, 17.94, .76, 57.96, .14, 2.14, .06, ZOC); bx(g, 19.66, .76, 57.96, .14, 2.14, .06, ZOC); bx(g, 18.8, 2.78, 57.96, 1.86, .14, .06, ZOC);
    bx(g, 18.8, .76, 58.38, 1.56, 2.00, .08, '#303940'); rejaZ(18.04, 19.56, 58.14, .78, 1.98, '#282c30', .16);
    bx(g, 22.04, .21, 57.96, .14, 2.64, .06, ZOC); bx(g, 23.46, .21, 57.96, .14, 2.64, .06, ZOC);
    bx(g, 22.75, .21, 58.38, 1.26, 2.48, .08, ZOC);
    bx(g, 22.75, 2.72, 57.96, 1.56, .28, .06, '#ece9e0');
    for (const wx of [26.15, 29.3]) {
      bx(g, wx, .76, 58.36, 1.86, 1.38, .08, ZOC);
      bx(g, wx, 2.18, 57.96, 1.88, .58, .04, '#ddd5c8');       // viejo revoque claro sobre ventana tapiada (foto 1)
    }
    // Poste doble de hormigón tipo H en la esquina de La Rioja + columna curva LED (fotos 1 y 2)
    for (const dx of [-.46, .46]) { cylIn(g, 17.6 + dx, 4.4, 55.6, .13, 8.8, '#b5b1a6'); addCol(17.6 + dx - .18, 55.4, 17.6 + dx + .18, 55.8); }
    for (const cy of [2.5, 4.9, 7.1]) bx(g, 17.6, cy, 55.6, 1.35, .24, .26, '#aba79c');
    bx(g, 17.6, 8.75, 55.6, 1.85, .18, .22, '#aba79c');
    poleIn(g, [24.5, 0, 55.5], [24.5, 6.8, 55.5], .06, '#9c8e82');
    poleIn(g, [24.5, 6.8, 55.5], [24.5, 7.3, 53.6], .045, '#9c8e82');
    bx(g, 24.5, 7.26, 53.3, .22, .08, .55, '#d4d6d8');

    // Cotillón "El Ciclón" contiguo sobre La Rioja (x = 31.5 .. 42.5, z = 58.0 .. 69.5, sur_q_1)
    const CWH = '#f5e39e', CORG = '#eb8454';
    bx(g, 37.0, 0, 63.95, 11.0, 4.15, 11.0, CWH);
    frontBandZ(58.0, .45, -1, 0, 2.86, 31.5, 42.5, [
      [32.0, 34.8, .21, 2.48], [35.5, 37.6, .62, 2.48], [38.2, 40.3, .21, 2.52], [40.8, 42.2, .62, 2.48]
    ], CWH);
    // Cenefa saliente naranja-coral + parapeto superior pintado en 4 paños alternados celeste/rosa-salmón con 2 ventiluces
    bx(g, 37.0, 2.86, 57.86, 11.12, .22, .32, CORG);
    for (const [xa, xb, col] of [[31.5, 34.2, '#b9d1e0'], [34.2, 36.9, '#eec0bf'], [36.9, 39.7, '#b5cfe0'], [39.7, 42.5, '#e8a6a4']]) {
      bx(g, (xa + xb) / 2, 3.08, 57.96, xb - xa, 1.07, .08, col);
    }
    for (const vx of [35.9, 40.4]) bx(g, vx, 3.44, 57.90, .68, .26, .06, '#343c44');
    // Zócalo salmón-terracota abajo
    for (const [xa, xb] of [[31.5, 32.0], [34.8, 38.2], [40.3, 42.5]]) bx(g, (xa + xb) / 2, 0, 57.97, xb - xa, .52, .06, '#d98c72');
    // Portón blanco (izq x=32..34.8), vidrieras con cortinas rosadas y puerta doble blanca con rejas trabajadas
    bx(g, 33.4, .21, 58.38, 2.76, 2.26, .08, '#f5f5f2');
    for (let kx = 32.2; kx <= 34.6; kx += .28) bx(g, kx, 2.16, 58.32, .04, .28, .04, '#8d9298');
    for (const [vx, vw] of [[36.55, 2.06], [41.5, 1.36]]) {
      bx(g, vx, .62, 58.40, vw, 1.84, .08, '#38383c');
      bx(g, vx - vw * .36, .64, 58.34, vw * .24, 1.78, .04, '#dd887a');
      bx(g, vx + vw * .36, .64, 58.34, vw * .24, 1.78, .04, '#dd887a');
      bx(g, vx, 2.38, 58.32, vw + .04, .10, .06, '#f4f2ec');
    }
    bx(g, 39.25, .21, 58.36, 2.06, 2.28, .08, '#f5f5f2');
    for (const kx of [38.55, 39.02, 39.48, 39.95]) bx(g, kx, .72, 58.30, .30, 1.56, .04, '#444a50');
    rejaZ(38.38, 40.12, 58.27, .74, 1.52, '#e8e8e4', .22);
    addCol(13.8, 58.0, 31.5, 69.0); addCol(31.5, 58.0, 42.5, 69.5);
    mapRects.push([13.8, 58.0, 31.5, 69.0, BRK], [31.5, 58.0, 42.5, 69.5, CORG]);

    // ---- 1B) Cuadra sur de La Rioja: Patio con portón verde agua + Casa antigua de ladrillo + Edificio 2 plantas amarillito-crema + Heladería + Local celeste y blanco (x = 42.5 .. 80.1, sur_q_2..sur_q_5) ----
    // A) Portón doble con media sombra verde agua (x = 42.5..45.2) + patio con murete blanco y baranda (x = 45.2..49.5) + casa antigua de ladrillo visto (x = 49.5..53.5) (sur_q_2)
    {
      // Medianera gris lateral de El Ciclón hacia el patio (x = 42.5)
      bx(g, 42.6, 0, 64.0, .24, 3.6, 11.5, '#686a6c');
      // Portón doble con tejido y media sombra verde agua (x = 42.6..45.2)
      bx(g, 43.9, .18, 58.12, 2.52, 1.85, .06, '#36a87d');
      rejaZ(42.65, 45.15, 58.08, .18, 1.86, '#5c4e3e', .42);
      for (const px of [42.65, 45.18]) bx(g, px, 0, 58.12, .14, 2.08, .14, '#5a4c3d');
      // Murete bajo blanco + baranda horizontal abierta + puertita de reja (x = 45.2..49.5)
      bx(g, 47.05, 0, 58.12, 3.65, .96, .24, '#f2f1ec');
      for (const ry of [1.18, 1.48]) bx(g, 47.05, ry, 58.12, 3.55, .04, .04, '#8d8274');
      for (const rx of [45.35, 46.5, 47.65, 48.8]) bx(g, rx, .96, 58.12, .05, .60, .05, '#8d8274');
      rejaZ(48.88, 49.50, 58.12, .20, 1.38, '#55585c', .14);
      // Jardín interior con arbustos, pérgola y palmera baja (sur_q_2)
      crowns.add(45.8, 1.2, 64.2, 1.6, 1.1, 1.6, 1.1, '#4c7a30');
      crowns.add(47.4, 2.2, 67.5, 2.2, 1.5, 2.2, 2.4, '#5e8838');
      crowns.add(45.5, 2.8, 72.0, 2.8, 2.2, 2.8, 3.2, '#3d6928');
      addCol(42.5, 58.0, 49.5, 58.35);

      // Casa angosta antigua de ladrillo visto (x = 49.5..53.5, z = 58.0..73.5, h = 4.25 m)
      bx(g, 51.5, 0, 65.8, 4.0, 4.22, 15.2, BRK);
      bx(g, 49.48, 0, 65.8, .08, 4.15, 15.2, '#d4cfc5');       // lateral oeste revocado gris-beige
      frontBandZ(58.0, .38, -1, 0, 4.22, 49.5, 53.5, [[50.15, 51.25, .21, 2.68], [51.95, 53.05, .72, 2.62]], BRK);
      addTexPlane(g, 4.0, 1.54, 51.5, 3.45, 57.975, Math.PI, texLadrilloViejo, 2.0, 2.0, 0, 0);
      addTexPlane(g, .65, 2.7, 49.825, 1.35, 57.975, Math.PI, texLadrilloViejo, 2.0, 2.0, 0, 0);
      addTexPlane(g, .70, 2.7, 51.60, 1.35, 57.975, Math.PI, texLadrilloViejo, 2.0, 2.0, 0, 0);
      addTexPlane(g, .45, 2.7, 53.275, 1.35, 57.975, Math.PI, texLadrilloViejo, 2.0, 2.0, 0, 0);
      // Cornisa y molduras escalonadas de ladrillo arriba + zócalo y marcos blancos salientes
      bx(g, 51.5, 3.55, 57.92, 4.08, .12, .12, COR);
      bx(g, 51.5, 3.85, 57.90, 4.10, .14, .14, BRK);
      bx(g, 51.5, 4.18, 57.93, 4.06, .10, .10, COR);
      bx(g, 51.5, 0, 57.96, 4.02, .45, .06, ZOC);
      // Marco blanco + puerta alta de madera vieja (x = 50.7) y ventana con postigo oscuro (x = 52.5)
      bx(g, 50.06, .21, 57.95, .18, 2.60, .06, ZOC); bx(g, 51.34, .21, 57.95, .18, 2.60, .06, ZOC); bx(g, 50.70, 2.68, 57.95, 1.46, .18, .06, ZOC);
      bx(g, 50.70, .21, 58.32, 1.06, 2.15, .08, '#927962');    // puerta doble madera vieja
      bx(g, 50.70, 2.36, 58.30, 1.06, .32, .06, '#32363a');    // banderola con reja
      bx(g, 51.86, .68, 57.95, .18, 2.06, .06, ZOC); bx(g, 53.14, .68, 57.95, .18, 2.06, .06, ZOC); bx(g, 52.50, 2.62, 57.95, 1.46, .18, .06, ZOC);
      bx(g, 52.50, .72, 58.32, 1.06, 1.88, .08, '#6e6c56');
      addCol(49.5, 58.0, 53.5, 73.5);
      mapRects.push([49.5, 58.0, 53.5, 73.5, BRK]);
    }

    // B) Edificio moderno de dos plantas AMARILLITO-CREMA (x = 53.5..64.8, z = 58.0..75.5, h = 5.45 m, sur_q_3)
    {
      const YEL = '#f4e4ae', YEL2 = '#e8d493', OCH = '#cca152', DARKZ = '#383c40';
      // Núcleo general de 2 plantas
      bx(g, 59.15, 0, 67.4, 11.3, 5.45, 15.8, YEL);
      // Tramo derecho (oeste, x = 53.5..57.1): garaje con portón blanco cuadriculado abajo + 4 ventanas oscuras arriba
      frontBandZ(58.0, .42, -1, 0, 5.45, 53.5, 57.1, [[54.0, 56.75, .21, 2.52], [53.85, 56.85, 3.45, 4.72]], YEL);
      bx(g, 55.3, 2.66, 57.88, 3.65, .22, .28, YEL2);
      bx(g, 55.38, .21, 58.36, 2.72, 2.30, .08, '#f5f5f2');    // portón blanco
      for (let yy = .48; yy <= 2.30; yy += .28) bx(g, 55.38, yy, 58.32, 2.56, .14, .04, '#88939c');
      for (const kx of [54.68, 55.38, 56.08]) bx(g, kx, .21, 58.30, .08, 2.30, .04, '#f5f5f2');
      bx(g, 55.35, 3.45, 58.34, 2.98, 1.25, .08, '#46525c');   // ventanales oscuros planta alta
      for (const mx of [54.55, 55.35, 56.15]) bx(g, mx, 3.45, 58.26, .16, 1.28, .12, YEL);

      // Tramo central (x = 57.1..60.1): hall remetido con columna redonda, macetero verde y ventanal espejado arriba
      bx(g, 58.6, 2.72, 58.85, 3.0, 2.73, 1.7, YEL);           // volumen superior volado sobre el hall
      bx(g, 58.6, 3.48, 57.98, 2.86, 1.24, .08, '#9eb7c9');    // ventanal corrido espejado celeste arriba
      for (const mx of [57.8, 58.6, 59.4]) bx(g, mx, 3.48, 57.93, .06, 1.24, .04, '#d8dde2');
      bx(g, 58.6, 2.66, 57.86, 3.06, .22, .32, YEL2);
      cylIn(g, 59.88, 1.44, 58.22, .11, 2.52, '#f2e4b6');      // columna redonda del hall
      bx(g, 58.6, .21, 59.85, 2.9, 2.50, .08, '#3d4a54');      // fondo vidriado del hall
      for (let yy = .52; yy <= 2.45; yy += .32) bx(g, 58.6, yy, 59.80, 2.84, .05, .04, '#f4f3ee');
      bx(g, 58.55, .21, 58.75, 1.05, .68, .92, YEL2);          // macetero amarillo-crema en el centro del hall
      crowns.add(58.55, 1.22, 58.75, .72, .56, .68, .8, '#3f6e2a');

      // Tramo izquierdo (este, x = 60.1..64.8): fachada ciega arriba + alero ocre + puerta vidriada blanca + ventana ancha remetida + plaquita
      frontBandZ(58.0, .42, -1, 0, 5.45, 60.1, 64.8, [[60.45, 61.65, .21, 2.50], [62.55, 64.25, .75, 2.38]], YEL);
      bx(g, 62.45, 2.66, 57.84, 4.74, .22, .36, OCH);          // alero/cenefa ocre-dorada
      bx(g, 62.45, 0, 57.96, 4.72, .30, .06, DARKZ);           // zócalo oscuro fino
      bx(g, 61.05, .21, 58.36, 1.18, 2.28, .08, '#f4f4f0');    // puerta blanca vidriada
      for (let yy = .48; yy <= 2.25; yy += .28) bx(g, 61.05, yy, 58.32, 1.02, .14, .04, '#58646e');
      bx(g, 63.40, .75, 58.36, 1.68, 1.62, .08, '#ebe0b8');    // ventana ancha con cortina/tapa clara
      bx(g, 63.40, .68, 57.90, 1.84, .10, .18, DARKZ);         // alféizar oscuro
      bx(g, 64.52, 1.75, 57.94, .48, .36, .04, '#b8a074');     // plaquita lateral
      // Canasto de basura metálico en la vereda (x = 54.6, sur_q_3)
      bx(g, 54.6, .62, 55.6, .95, .52, .55, '#7e8488');
      poleIn(g, [54.25, .20, 55.6], [54.25, .64, 55.6], .03, '#4c5054');
      poleIn(g, [54.95, .20, 55.6], [54.95, .64, 55.6], .03, '#4c5054');
      addCol(53.5, 58.0, 64.8, 75.5);
      mapRects.push([53.5, 58.0, 64.8, 75.5, YEL]);
    }

    // C) "HELADERÍA" (x = 64.8..72.3, z = 58.0..73.5, h = 4.65 m, sur_q_4)
    {
      const HWH = '#f5f4f0', HSTR = '#d49a4c';
      bx(g, 68.55, 0, 66.0, 7.5, 4.65, 15.2, HWH);
      frontBandZ(58.0, .40, -1, 0, 2.95, 64.8, 72.3, [
        [65.35, 67.35, .75, 2.52], [68.05, 69.20, .21, 2.52], [69.95, 71.95, .75, 2.52]
      ], HWH);
      bx(g, 68.55, 2.92, 57.82, 7.56, .20, .38, '#ebe9e2');    // alero horizontal blanco
      // Parapeto alto blanco con franjas verticales ocre/amarillas (sur_q_4)
      bx(g, 68.55, 3.12, 57.98, 7.5, 1.53, .12, HWH);
      for (const sx of [65.4, 66.9, 68.4, 69.9, 71.4]) bx(g, sx, 3.12, 57.90, .12, 1.52, .04, HSTR);
      // 2 vidrieras con persianas enrollables claras + puerta doble blanca central
      for (const wx of [66.35, 70.95]) {
        bx(g, wx, .75, 58.34, 1.96, 1.76, .08, '#e8e7e2');
        for (let yy = .85; yy <= 2.40; yy += .14) bx(g, wx, yy, 58.29, 1.92, .03, .02, '#c8c8c2');
      }
      bx(g, 68.62, .21, 58.34, 1.12, 2.30, .08, '#f6f6f3');
      for (const kx of [68.38, 68.86]) bx(g, kx, .85, 58.28, .24, 1.45, .04, '#56626c');
      // Cartel "HELADERIA" en letras naranja-marrón sobre la vidriera izquierda (este, x = 70.95, sur_q_4 / sur_q_5)
      {
        const cv = document.createElement('canvas'); cv.width = 320; cv.height = 64;
        const c = cv.getContext('2d');
        c.fillStyle = HWH; c.fillRect(0, 0, 320, 64);
        c.fillStyle = '#c45a18'; c.font = 'bold 42px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('HELADERIA', 160, 34);
        const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.98, .36), lam({ map: tx }));
        sm.position.set(70.95, 2.74, 57.92); sm.rotation.y = Math.PI; g.add(sm);
      }
      addCol(64.8, 58.0, 72.3, 73.5);
      mapRects.push([64.8, 58.0, 72.3, 73.5, HWH]);
    }

    // D) Local blanco con franjas celestes/azules contiguo a Pilates Gym (x = 72.3..80.1, z = 58.0..73.5, h = 4.65 m, sur_q_5)
    {
      const BWH = '#f5f6f8', BSKY = '#3f92dc';
      bx(g, 76.2, 0, 66.0, 7.8, 4.65, 15.2, BWH);
      frontBandZ(58.0, .40, -1, 0, 2.95, 72.3, 80.1, [
        [73.35, 75.55, .78, 2.52], [77.55, 79.10, .21, 2.52]
      ], BWH);
      bx(g, 76.2, 2.92, 57.82, 7.86, .22, .38, BSKY);          // cornisa celeste horizontal
      bx(g, 76.2, 3.14, 57.98, 7.8, 1.51, .12, BWH);           // parapeto alto blanco
      for (const sx of [72.5, 74.1, 75.7, 77.3, 78.9, 79.95]) bx(g, sx, 3.14, 57.90, .11, 1.50, .04, BSKY);
      for (const px of [72.5, 77.45, 79.95]) bx(g, px, 0, 57.94, .32, 2.94, .12, BSKY);   // pilastras celestes PB
      // Ventanal ancho con cortina azul/celeste adentro (x = 74.45) + puerta verde oliva con ventanita al lado (x = 78.3)
      bx(g, 74.45, .78, 58.34, 2.16, 1.72, .08, '#2f7db8');
      bx(g, 74.45, 2.15, 58.30, 2.16, .35, .05, '#7e8a62');    // persiana arriba del vidrio
      bx(g, 78.65, .21, 58.34, .88, 2.28, .08, '#536c48');     // puerta verde oliva
      bx(g, 78.65, 1.25, 58.29, .62, .95, .04, '#27352c');
      bx(g, 77.88, .95, 58.34, .62, 1.48, .08, '#d4d8d2');     // paño vidriado junto a la puerta
      bx(g, 77.88, 1.35, 58.29, .62, .22, .04, '#5a8254');
      addCol(72.3, 58.0, 80.1, 73.5);
      mapRects.push([72.3, 58.0, 80.1, 73.5, BWH]);
    }

    // Árboles de vereda con hojas verdes sobre toda la cuadra de La Rioja sur (sur_q_1..sur_q_5)
    for (const [tx, s, k] of [
      [35.2, .72, 11], [41.8, 1.15, 12], [45.0, .92, 13], [53.2, .95, 14],
      [57.5, 1.12, 15], [63.2, 1.08, 16], [66.6, .82, 17], [71.2, 1.05, 18], [74.2, .84, 19], [78.4, 1.12, 20]
    ]) arbolVereda(tx, 55.6, s, ['#3d6b28', '#4b7a30', '#548236'], k);
  }

  // ---- 2) Terreno baldío verde densamente vegetado con matorrales y 3 cipreses altos atrás (z = 72.5 .. 93.5, fotos 4, 5 y 6) ----
  {
    const bushCols = ['#3c6128', '#4b7332', '#2f5020', '#7c6a3e', '#635c35'];
    for (let i = 0; i < 24; i++) {
      const bz = 73.2 + i * .84 + (hsh(i * 3) - .5) * .4;
      const bx2 = 15.6 + hsh(i * 7 + 2) * 3.8;
      const r = 1.05 + hsh(i * 11) * .95;
      crowns.add(bx2, r * .72, bz, r * 1.15, r * .92, r * 1.15, hsh(i * 5) * 6, bushCols[i % bushCols.length]);
    }
    // árboles grandes y matorrales profundos en el interior del baldío
    for (const [tx, tz, s, col] of [
      [18.5, 75.5, 1.35, '#355c24'], [23.5, 79.0, 1.5, '#466f2f'], [21.0, 84.5, 1.25, '#3e6629'],
      [26.5, 88.0, 1.4, '#4e7534'], [19.8, 90.0, 1.1, '#587836']
    ]) {
      trunks.add(tx, 0, tz, .28 * s, 3.2 * s, .28 * s, 0, '#5a4634');
      crowns.add(tx, 3.2 * s + 1.5 * s, tz, 2.4 * s, 2.0 * s, 2.4 * s, tx, col);
    }
    // 3 cipreses muy altos verde oscuro sobresaliendo detrás de la cochera doble (fotos 5 y 6!)
    for (const [cx, cz, ch] of [[27.5, 89.2, 11.8], [29.8, 91.5, 10.6], [31.5, 94.2, 11.2]]) {
      trunks.add(cx, 0, cz, .26, 2.4, .26, 0, '#4f3e2e');
      for (let k = 0; k < 4; k++) {
        const t = k / 4, r = (1.15 - t * .68);
        crowns.add(cx, 2.8 + t * (ch - 3.0), cz, r, (ch - 2.4) * .32, r, k * 1.1, k % 2 ? '#294722' : '#325429');
      }
    }
    // poste eléctrico en el borde del baldío (foto 5)
    poles.add(14.8, 0, 82.0, .20, 7.8, .20, 0, '#9a968c');
    bx(g, 14.8, 7.2, 82.0, .14, .12, 1.6, '#7a766e');
  }

  // ---- 3) Cochera / Local doble crema bajo con 2 grandes vanos vidriados REMETIDOS 56 cm (z = 93.5 .. 101.5, fotos 6 y 7) ----
  {
    const CR = '#f3ede0';
    bx(g, 20.9, 0, 97.5, 11.1, 3.12, 8.0, CR);
    frontBandX(14.8, .56, 0, 3.12, 93.5, 101.5, [[94.5, 96.8, .21, 2.38], [98.4, 100.8, .21, 2.38]], CR);
    bx(g, 14.76, 3.02, 97.5, .10, .12, 8.04, '#e2dac8');       // borde cornisa fino
    bx(g, 14.7, 0, 93.15, .55, 1.95, .30, '#e6dfd0');          // murete lateral contra el baldío (foto 6)
    // Vano norte (z = 95.65): puerta-ventanal triple madera/blanco con vidrios texturados
    bx(g, 15.32, .21, 95.65, .08, 2.16, 2.28, '#a67b5b');
    bx(g, 15.27, .32, 95.65, .04, 1.94, 2.12, '#3c4c48');
    for (const mz of [94.58, 95.28, 96.02, 96.72]) bx(g, 15.24, .21, mz, .04, 2.16, .08, mz < 95.0 ? '#f4f4f0' : '#9c6e4c');
    rejaX(15.22, 94.62, 96.68, .32, 1.94, '#b8b4aa', .28);
    // Vano sur (z = 99.60): portón-ventanal triple blanco con vidrios azulados/reja metálica
    bx(g, 15.32, .21, 99.60, .08, 2.16, 2.38, '#f6f6f2');
    bx(g, 15.27, .32, 99.60, .04, 1.94, 2.22, '#3a4a62');
    for (const mz of [98.48, 99.22, 99.98, 100.72]) bx(g, 15.24, .21, mz, .04, 2.16, .08, '#f6f6f2');
    rejaX(15.22, 98.52, 100.68, .32, 1.94, '#d8dee6', .24);
    addCol(14.8, 93.5, 26.5, 101.5);
    mapRects.push([14.8, 93.5, 26.5, 101.5, CR]);
  }

  // ---- 4) Casona histórica rosada-crema con BALAUSTRADA 3D, pilastras, zócalo salpicré y puerta tallada (z = 101.5 .. 113.5, fotos 6, 7 y 8) ----
  {
    const ROS = '#f3e5e2', ROSD = '#dfd0cc', TERR = '#b86344', PAR = '#d9c6b4';
    bx(g, 21.6, 0, 107.5, 13.8, 4.68, 12.0, ROS);
    // frente real con 3 aberturas señoriales REMETIDAS 48 cm
    frontBandX(14.2, .48, 0, 4.68, 101.5, 113.5, [[102.8, 104.3, 1.08, 3.05], [106.7, 108.3, .21, 3.22], [110.7, 112.2, 1.08, 3.05]], ROS);
    // gran zócalo de salpicré/piedra blanca 3D dividido en la puerta central + ventilaciones de sótano
    for (const [za, zb] of [[101.5, 106.7], [108.3, 113.5]]) {
      bx(g, 14.16, 0, (za + zb) / 2, .08, 1.08, zb - za, '#e6e4dc');
      addTexPlane(g, zb - za, 1.08, 14.115, .54, (za + zb) / 2, -Math.PI / 2, texSalpicre, 1.6, 1.08, za / 1.6, 0);
    }
    for (const vz of [103.55, 111.45]) bx(g, 14.10, .28, vz, .04, .26, .42, '#4a3a2e');
    // 4 pilastras clásicas salientes con capiteles + moldura horizontal + almohadillado fino + cornisa clásica escalonada
    for (const pz of [101.85, 105.55, 109.45, 113.15]) {
      bx(g, 14.14, 1.08, pz, .12, 3.16, .34, ROS);
      bx(g, 14.10, 3.88, pz, .18, .22, .44, ROSD);            // capitel moldurado
      bx(g, 14.10, 1.06, pz, .16, .10, .40, '#dcd8ce');
    }
    for (const hy of [1.75, 2.35, 2.95]) for (const [za, zb] of [[101.6, 102.75], [104.35, 106.5], [108.5, 110.65], [112.25, 113.4]]) bx(g, 14.18, hy, (za + zb) / 2, .03, .025, zb - za, ROSD);
    bx(g, 14.18, 3.55, 107.5, .03, .025, 11.9, ROSD);
    bx(g, 14.12, 4.24, 107.5, .18, .14, 12.06, ROSD);
    bx(g, 14.06, 4.38, 107.5, .28, .18, 12.14, ROS);
    bx(g, 14.10, 4.56, 107.5, .22, .12, 12.10, '#c87e62');
    // BALAUSTRADA 3D REAL EN LADRILLO Y PIEDRA (y = 4.68 .. 5.58, fotos 6, 7 y 8!)
    for (const pz of [101.80, 107.50, 113.20]) {
      bx(g, 14.32, 4.68, pz, .42, 1.10, .42, TERR);
      bx(g, 14.32, 5.78, pz, .50, .10, .50, '#9c4e32');
    }
    bx(g, 14.32, 4.68, 107.5, .30, .14, 11.6, TERR);           // zócalo inferior balaustrada
    bx(g, 14.32, 5.44, 107.5, .32, .14, 11.6, TERR);           // pasamanos superior balaustrada
    for (const [za, zb] of [[102.25, 107.05], [107.95, 112.75]]) {
      for (let bz = za; bz <= zb + .01; bz += .34) {
        cylIn(g, 14.32, 5.13, bz, .062, .62, PAR);
        cylIn(g, 14.32, 5.05, bz, .082, .16, PAR);
      }
    }
    // puerta principal tallada marrón remetida 46 cm con marco salpicré + escalón mármol (z = 107.5)
    bx(g, 14.17, .21, 106.58, .08, 3.16, .22, '#e6e4dc');
    bx(g, 14.17, .21, 108.42, .08, 3.16, .22, '#e6e4dc');
    bx(g, 14.17, 3.22, 107.50, .08, .22, 2.06, '#e6e4dc');
    bx(g, 14.44, .21, 107.50, .50, .12, 1.60, '#eceae2');      // escalón mármol
    bx(g, 14.64, .33, 107.50, .08, 2.88, 1.54, '#6b4228');     // puerta doble madera tallada
    bx(g, 14.59, .33, 107.50, .04, 2.88, .06, '#482b18');
    for (const dz of [-.38, .38]) for (const py of [.62, 1.62, 2.48]) bx(g, 14.59, py, 107.50 + dz, .035, .64, .46, '#7e5032');
    // 2 ventanas altas remetidas 46 cm con postigo madera y reja de hierro forjado marrón-óxido
    for (const wz of [103.55, 111.45]) {
      bx(g, 14.64, 1.08, wz, .08, 1.96, 1.46, '#5e3c26');
      bx(g, 14.59, 1.08, wz, .04, 1.96, .06, '#3f2718');
      rejaX(14.38, wz - .70, wz + .70, 1.10, 1.92, '#4e3528', .15);
      for (const ry of [1.55, 2.05, 2.55]) bx(g, 14.38, ry, wz, .03, .035, 1.42, '#4e3528');
    }
    // columna alta de hormigón en vereda (foto 6 y 7)
    poles.add(11.3, 0, 102.2, .26, 8.6, .26, 0, '#9c968a');
    addCol(11.1, 102.0, 11.5, 102.4);
    addCol(14.2, 101.5, 28.5, 113.5);
    mapRects.push([14.2, 101.5, 28.5, 113.5, ROS]);
  }

  // ---- 5) Cochera techada con reja negra + auto estacionado + Casa blanca baja con patio, reja panzona, porche y aleta sur (z = 113.5 .. 125.5, fotos 7, 8 y 9) ----
  {
    const WH = '#f5f4ee', CR = '#eae4d4';
    // A) Cochera abierta entre la casona y la casa blanca (z = 113.5 .. 117.2)
    bx(g, 18.6, 2.74, 115.35, 8.8, .14, 3.7, '#7c8288');       // techo chapa gris cochera
    bx(g, 14.3, .21, 113.68, .24, 2.54, .24, WH);
    bx(g, 14.3, .21, 116.85, .24, 2.54, .24, WH);
    bx(g, 14.32, .21, 115.1, .05, .78, 2.65, '#6a7076');       // chapa baja del portón
    rejaX(14.32, 113.8, 116.4, .98, 1.62, '#282c30', .16);     // reja alta negra cochera
    bx(g, 23.0, 0, 115.35, .3, 2.8, 3.7, '#d4d0c6');           // fondo de la cochera
    addCol(14.2, 113.5, 14.6, 117.2);

    // B) Casa blanca baja moderna retirada con patio delantero, murete, reja panzona, porche profundo (2.5 m) y aleta sur (z = 117.2 .. 125.5, fotos 8 y 9)
    bx(g, 21.4, 0, 120.0, 10.6, 2.94, 5.6, WH);
    bx(g, 21.62, 0, 124.0, 10.16, 2.94, 2.4, WH);              // volumen trasero detrás del porche sur abierto!
    frontBandX(15.6, .48, 0, 2.94, 117.2, 122.8, [[118.0, 120.3, .88, 2.30], [120.9, 122.5, .21, 2.34]], WH);
    // pared lateral sur blanca alta tipo aleta arquitectónica (sin solapamiento!)
    bx(g, 14.8, 0, 125.28, 2.1, 3.92, .28, WH);
    bx(g, 21.25, 0, 125.28, 10.8, 3.30, .28, WH);
    // losa de techo crema/blanca volada cubriendo la casa y el porche sur profundo!
    bx(g, 20.2, 2.94, 121.15, 12.6, .34, 8.15, CR);
    bx(g, 13.92, 2.92, 121.15, .10, .38, 8.18, WH);
    // porche sur profundo (z = 122.8 .. 125.1, x = 14.0 .. 16.5) con puerta al fondo, farolito colgado y macetas
    bx(g, 16.5, .21, 123.95, .08, 2.18, 1.05, '#5a3a26');
    poleIn(g, [15.1, 2.86, 123.95], [15.1, 2.96, 123.95], .014, '#2a2826');
    bx(g, 15.1, 2.66, 123.95, .14, .22, .14, '#36322e');
    for (const [mx, mz, col] of [[14.5, 123.3, '#c84238'], [14.6, 124.2, '#4a7a34'], [15.2, 124.6, '#d4583c']]) {
      cylIn(g, mx, .38, mz, .18, .34, '#b86842');
      crowns.add(mx, .72, mz, .28, .28, .28, mx, col);
    }
    // ventana norte remetida con persiana clara + reja curva panzona negra saliente (foto 8!)
    bx(g, 16.04, .88, 119.15, .08, 1.42, 2.26, '#e6e8e6');
    bx(g, 15.99, .92, 119.15, .04, .58, 2.14, '#343e46');
    rejaX(15.42, 118.02, 120.28, .88, 1.42, '#2a2e32', .18);
    for (const rz of [118.02, 119.15, 120.28]) {
      poleIn(g, [15.62, .88, rz], [15.42, .88, rz], .018, '#2a2e32');
      poleIn(g, [15.62, 2.30, rz], [15.42, 2.30, rz], .018, '#2a2e32');
    }
    // puerta-ventanal central blanca remetida (z = 121.7)
    bx(g, 16.04, .21, 121.7, .08, 2.12, 1.56, '#f4f4f0');
    bx(g, 15.99, .95, 121.7, .04, 1.28, 1.38, '#3a4650');
    bx(g, 15.96, .95, 121.7, .03, 1.28, .06, '#f4f4f0');
    // murete bajo blanco en línea municipal con pilastras y puertita de reja negra al centro (foto 8)
    bx(g, 13.85, .21, 119.1, .22, .72, 3.8, WH);
    bx(g, 13.85, .21, 123.65, .22, .72, 3.1, WH);
    for (const pz of [117.3, 119.4, 120.95, 122.15]) bx(g, 13.85, .21, pz, .30, .92, .30, WH);
    rejaX(13.85, 117.45, 120.80, .93, .26, '#e2e0d8', .22);
    rejaX(13.85, 122.30, 125.10, .93, .26, '#e2e0d8', .22);
    rejaX(13.85, 121.10, 122.00, .21, .92, '#2a2e32', .14);    // puertita de reja central
    // Bicicleta blanca estacionada sobre la vereda a la izquierda (y = .21 base, foto 8!)
    { const bg = group(13.25, 117.55, .15);
      const yb = .21;
      for (const wz of [-.48, .48]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.30, .034, 6, 12), lam({ color: 0x222426 })); wh.rotation.y = Math.PI / 2; wh.position.set(0, yb + .30, wz); bg.add(wh); }
      poleIn(bg, [0, yb + .30, -.48], [0, yb + .70, .08], .025, '#f2f2ee');
      poleIn(bg, [0, yb + .70, .08], [0, yb + .30, .48], .025, '#f2f2ee');
      poleIn(bg, [0, yb + .30, .48], [0, yb + .84, .36], .025, '#d8dad8');
      poleIn(bg, [-.20, yb + .84, .36], [.20, yb + .84, .36], .02, '#242628'); }
    addCol(13.8, 117.2, 26.5, 125.4);
    mapRects.push([13.8, 117.2, 26.5, 125.4, WH]);
  }

  // ---- 6) Esquina Av. Centenario y Catamarca: Casa antigua crema retirada entre los árboles + anexo puerta verde + jardín arbolado + tapial premoldeado + galpón (z = 125.5 .. 139.5, fotos 9, 10, 11 y zoom Catamarca) ----
  {
    // A) Casa retirada crema/marfil dentro del parque arbolado con galería de chapa, mesita de jardín, anexo con puerta verde y tanque elevado atrás
    const CM = '#e8e2d2', CMD = '#d4ccb8', ANX = '#b8b2a6';
    bx(g, 26.65, 0, 128.75, 10.3, 3.25, 5.9, CM);              // núcleo principal
    frontBandZ(132.2, .45, 1, 0, 3.25, 21.5, 31.8, [[22.6, 24.4, .88, 2.15], [25.4, 26.6, .08, 2.24], [27.8, 29.8, .88, 2.15]], CM);
    bx(g, 26.65, 3.22, 129.0, 10.45, .14, 6.55, CMD);          // cornisa plana
    bx(g, 23.2, 3.36, 127.6, .75, .72, .75, '#dcd6c8');        // chimenea sobre el techo
    // puerta madera y 2 ventanas con postigos/reja remetidas mirando a Catamarca
    bx(g, 26.0, .08, 131.78, 1.16, 2.14, .08, '#6e452b');
    for (const wx of [23.5, 28.8]) {
      bx(g, wx, .88, 131.78, 1.76, 1.26, .08, '#5a3a26');
      rejaZ(wx - .85, wx + .85, 132.02, .88, 1.26, '#2a2e32', .17);
    }
    // ventana lateral mirando al oeste (Av. Centenario)
    bx(g, 21.46, .88, 128.9, .08, 1.26, 1.56, '#5a3a26');
    rejaX(21.40, 128.15, 129.65, .88, 1.26, '#2a2e32', .17);
    // galería cubierta con techo de chapa inclinado hacia el jardín + piso + mesita y sillitas de jardín afuera
    bx(g, 26.65, .06, 133.2, 10.3, .10, 2.0, '#cbc4b6');
    bx(g, 26.65, 2.66, 133.25, 10.4, .08, 2.25, '#8c9298', .14, 0);
    for (const cx of [21.7, 25.0, 28.3, 31.6]) poleIn(g, [cx, .16, 134.15], [cx, 2.52, 134.15], .045, '#d6d2c8');
    cylIn(g, 29.8, .72, 135.2, .52, .05, '#b8b4aa'); poleIn(g, [29.8, .06, 135.2], [29.8, .72, 135.2], .04, '#5a5e62');
    for (const [sx, sz] of [[29.1, 135.2], [30.5, 135.2], [29.8, 135.9]]) bx(g, sx, .06, sz, .38, .44, .38, '#7a7e82');
    // anexo contiguo al este (revoque grisáceo/ladrillo con puerta verde oscura + tanque de agua elevado atrás!)
    bx(g, 34.3, 0, 128.75, 5.0, 2.75, 4.5, ANX);
    frontBandZ(131.5, .42, 1, 0, 2.75, 31.8, 36.8, [[32.8, 33.9, .08, 2.12], [34.8, 36.1, .92, 2.02]], ANX);
    bx(g, 33.35, .08, 131.12, 1.06, 2.02, .08, '#2f5638');     // puertita verde oscura visible entre los árboles
    bx(g, 35.45, .92, 131.12, 1.26, 1.08, .08, '#363f46'); rejaZ(34.85, 36.05, 131.34, .92, 1.08, '#2a2e32', .18);
    // torre metálica con tanque de agua elevado detrás del anexo
    for (const dx of [-.42, .42]) for (const dz of [-.42, .42]) poleIn(g, [33.8 + dx, 2.75, 127.8 + dz], [33.8 + dx, 4.85, 127.8 + dz], .03, '#6e5e50');
    bx(g, 33.8, 4.82, 127.8, 1.05, .08, 1.05, '#6e5e50');
    cylIn(g, 33.8, 5.42, 127.8, .46, 1.12, '#c8c6be');
    addCol(21.5, 125.8, 36.8, 132.2);
    mapRects.push([21.5, 125.8, 36.8, 132.2, CM]);

    // B) Jardín arbolado envolviendo la casa en la esquina de Av. Centenario y Catamarca (sin chocar con la casa!)
    for (let k = 0; k < 5; k++) crowns.add(17.2 + (k % 2) * .55, .75 + (k % 3) * .22, 127.6 + k * .32, .85, .65, .85, k, k % 2 ? '#4d8a32' : '#3d7427');
    // gran cedro/pino alto delante de la esquina oeste de la casa (fotos 9 y 10)
    trunks.add(19.8, 0, 132.6, .36, 3.2, .36, 0, '#4f3e2e');
    for (let k = 0; k < 4; k++) crowns.add(19.8, 3.6 + k * 1.9, 132.6, 3.2 - k * .58, 2.1, 3.2 - k * .58, k * .9, k % 2 ? '#2c4f26' : '#355c2d');
    // gran magnolia frondosa verde oscura cerca de la esquina (fotos 9 y 10)
    trunks.add(17.4, 0, 135.4, .32, 1.8, .32, 0, '#4d3d2f');
    crowns.add(17.4, 3.3, 135.4, 2.9, 2.6, 2.9, 1.2, '#2e5423');
    crowns.add(16.2, 2.4, 136.4, 1.8, 1.7, 1.8, 2.4, '#38632a');
    // árboles caducos medianos del jardín delantero sobre Catamarca (fotos 10, 11 y zoom Catamarca)
    for (const [tx, tz, s, col] of [
      [24.8, 137.0, 1.10, '#527d35'], [31.2, 136.6, 1.20, '#466e2e'],
      [35.2, 135.4, 1.05, '#587f39'], [28.2, 138.4, .88, '#4a7331']
    ]) arbolVereda(tx, tz, s, [col, '#3d6328'], Math.round(tx + tz));
    // cartel nomenclador azul doble faz esquina Av. Centenario 400-500 y Catamarca (legible desde todos los ángulos, foto 9)
    { const sg = group(10.6, 139.0);
      poleIn(sg, [0, 0, 0], [0, 3.00, 0], .04, '#1f3a8a');
      bx(sg, 0, 2.68, 0, .035, .24, 1.26, '#1f3a8a');
      signIn(sg, 'Av. Centenario', -.025, 2.80, 0, 1.24, .22, '#1f3a8a', '#ffffff', -Math.PI / 2);
      signIn(sg, 'Av. Centenario', .025, 2.80, 0, 1.24, .22, '#1f3a8a', '#ffffff', Math.PI / 2);
      bx(sg, 0, 2.38, 0, 1.06, .24, .035, '#1f3a8a');
      signIn(sg, 'Catamarca', 0, 2.50, .025, 1.04, .22, '#1f3a8a', '#ffffff', 0);
      signIn(sg, 'Catamarca', 0, 2.50, -.025, 1.04, .22, '#1f3a8a', '#ffffff', Math.PI);
      addCol(10.5, 138.9, 10.7, 139.1); }
    poles.add(12.2, 0, 136.8, .18, 7.6, .18, 0, '#786552');
    bx(g, 12.2, 7.2, 136.8, .14, .12, 1.5, '#685644');
    poleIn(g, [23.5, 0, 141.6], [23.5, 6.8, 141.6], .065, '#c97e68');   // columna salmón Catamarca (foto 10)
    poleIn(g, [23.5, 6.8, 141.6], [23.5, 7.3, 143.4], .045, '#c97e68');
    bx(g, 23.5, 7.26, 143.7, .22, .08, .55, '#d4d6d8');

    // Tapial premoldeado gris tipo ladrillo sobre Catamarca (x = 37.6..44.5) + vuelta al norte + gran galpón metálico parabólico retirado detrás del patio de tierra (gym_12)
    bx(g, 41.05, 0, 139.5, 6.9, 2.10, .16, '#bdbeb8');
    addTexPlane(g, 6.9, 2.08, 41.05, 1.04, 139.605, 0, texPremoldeado, 2.0, 2.0, 0, 0);
    for (let px = 37.6; px <= 44.5; px += 2.3) bx(g, px, 0, 139.5, .18, 2.18, .24, '#d2d3cd');
    bx(g, 37.6, 0, 133.5, .16, 2.10, 12.0, '#bdbeb8');
    addTexPlane(g, 12.0, 2.08, 37.495, 1.04, 133.5, -Math.PI / 2, texPremoldeado, 2.0, 2.0, 0, 0);
    for (let pz = 127.5; pz <= 139.5; pz += 2.0) bx(g, 37.6, 0, pz, .24, 2.18, .18, '#d2d3cd');
    // Galpón parabólico metálico gris largo (20 m de fondo, satélite + gym_12) retirado detrás del portón ancho de alambre
    bx(g, 47.0, 0, 116.5, 10.2, 4.2, 19.0, '#8d9298');
    bx(g, 47.0, 0, 126.02, 9.6, 3.8, .08, '#7b8086');          // portón ancho de chapa gris
    bx(g, 49.4, 0, 126.06, 4.4, .58, .06, '#e6e4de');          // zócalo blanco bajo el portón derecho (gym_12)
    for (let gx = 42.4; gx <= 51.6; gx += .45) bx(g, gx, .06, 126.07, .03, 3.68, .04, '#6a7076');
    { const sh = new THREE.Shape();
      sh.moveTo(-5.18, 0); sh.quadraticCurveTo(0, 2.45, 5.18, 0); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 19.08, bevelEnabled: false }), lam({ color: '#c4c8cc' }));
      m.position.set(47.0, 4.21, 106.96); m.castShadow = m.receiveShadow = true; g.add(m); }
    // Casita chica de ladrillo con techo rojizo pegada al galpón (gym_12)
    bx(g, 53.3, 0, 127.2, 3.0, 2.55, 4.2, '#7d6858');
    bx(g, 53.3, 2.58, 127.2, 3.3, .12, 4.5, '#9b4a3c', .14, 0);
    addCol(37.5, 107.0, 52.1, 126.2); addCol(37.5, 126.2, 37.8, 139.6); addCol(37.5, 139.3, 44.6, 139.7);
    mapRects.push([41.9, 107.0, 52.1, 126.0, '#c4c8cc']);
  }

  // =========================================================================
  // 7) Continuación Entre Ríos oeste (z = 81.0..139.5, gym_3..gym_9) + Catamarca norte (x = 44.5..89.5, gym_9..gym_12) + pulmón interior
  // =========================================================================
  {
    const XE = 89.5;   // línea municipal oeste de Entre Ríos
    const texWhiteBrick = makeTex('#b4b6b2', ['#dcded9', '#d2d4cf', '#e4e5e0', '#c8cac5'], 'precast');
    const texWeathered  = makeTex('#7a7b6e', ['#8e8e80', '#6d7061', '#838375', '#626658', '#98978a'], 'salpicre');
    const texDarkConc   = makeTex('#68655e', ['#7b776e', '#595750', '#86827a', '#4e4c46', '#6e6b64'], 'salpicre');
    const cestoBasura = (cx, cz) => {
      for (const [dx, dz] of [[-.26, -.20], [.26, -.20], [-.26, .20], [.26, .20]]) poleIn(g, [cx + dx, 0, cz + dz], [cx + dx, .72, cz + dz], .018, '#3a3e42');
      bx(g, cx, .44, cz, .56, .28, .44, '#4e545a');
      bx(g, cx, .47, cz, .50, .24, .38, '#282c30');
    };
    const palmera = (px, pz, h) => {
      for (let k = 0; k < 5; k++) trunks.add(px + k * .04, k * (h / 5), pz, .22 - k * .018, h / 5 + .08, .22 - k * .018, k * .2, '#6d5e4c');
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(2.6, .16, .62), lam({ color: a % 2 ? '#396228' : '#467432' }));
        fr.position.set(px + .16 + Math.cos(ang) * 1.15, h + .15, pz + Math.sin(ang) * 1.15);
        fr.rotation.y = -ang; fr.rotation.z = -.32; g.add(fr);
      }
      addCol(px - .2, pz - .2, px + .2, pz + .2);
    };

    // Pasto interior del resto de la manzana (5,7) + veredas base limpias (cero Z-fighting!)
    flat.rect(50.0, 81.0, 89.5, 139.5, .065, '#6b9442');
    flat.rect(89.5, 81.0, 92.86, 142.86, .2052, '#6f9a47');     // vereda verde Entre Ríos (z = 81..142.86)
    flat.rect(50.0, 139.5, 89.5, 142.86, .2052, '#6f9a47');     // vereda verde Catamarca (x = 50..89.5)
    // Veredas pavimentadas y entradas vehiculares sobre Entre Ríos
    flat.rect(84.5, 81.0, 93.00, 84.8, .2082, '#c6bfb2');       // entrada coche norte casa ladrillo blanco (CAR_OPEN)
    flat.rect(89.4, 84.8, 91.2, 98.5, .2076, '#c4bdb0');        // vereda frente casa ladrillo blanco
    flat.rect(91.2, 87.6, 92.86, 88.8, .2076, '#c4bdb0');       // sendero peatonal a la calle
    flat.rect(91.2, 94.0, 93.00, 97.0, .2082, '#c6bfb2');       // entrada garaje 3 hojas (CAR_OPEN)
    flat.rect(80.5, 118.2, 93.00, 122.0, .2082, '#c2b9aa');     // entrada cochera tinglado (CAR_OPEN)
    flat.rect(89.4, 122.0, 91.2, 133.5, .2076, '#c6bfb2');      // veredita frente casa esquina reja rombos
    // Veredas y entradas sobre Catamarca norte
    flat.rect(44.5, 126.0, 52.0, 143.00, .2082, '#a88f74');     // patio y entrada de tierra al galpón parabólico (CAR_OPEN)
    flat.rect(56.8, 136.8, 60.4, 143.00, .2082, '#c6bfb2');     // entrada garaje casa blanca (CAR_OPEN)
    flat.rect(60.4, 135.2, 67.5, 140.4, .2076, '#b88c7a');      // patio de baldosas rojizas detrás de la reja negra
    // Cordón amarillo en la esquina SE (Entre Ríos × Catamarca, gym_8 & gym_9)
    bx(g, 92.92, .02, 138.2, .18, .21, 9.4, '#d8b62c');
    bx(g, 87.0, .02, 142.92, 12.0, .21, .18, '#d8b62c');

    // ---- ER1) Casa de ladrillo blanco con cornisa terracota naranja y galería (z = 81.0..98.5, gym_3 & gym_4) ----
    {
      const WBR = '#d6d7d2', TERRA = '#b55932', WH = '#eceae3', BRN = '#6e4528';
      // Entrada norte (z = 81.0..84.8) con portón metálico gris acanalado retirado en x = 84.5
      bx(g, 84.5, 0, 82.9, .14, 2.08, 3.7, '#6c767e');
      for (let gz = 81.2; gz <= 84.6; gz += .24) bx(g, 84.58, .05, gz, .04, 1.98, .04, '#545e66');
      bx(g, 84.5, 0, 84.85, .34, 2.20, .34, '#c8c6be');
      // Cuerpo principal (z = 84.8..98.5)
      bx(g, 82.2, 0, 91.65, 12.2, 3.02, 13.7, WH);
      // Galería norte cubierta (z = 84.8..87.8) con techo terracota, columna blanca, cantero de ladrillo y puerta madera
      bx(g, 87.6, 2.86, 86.3, 4.1, .14, 3.1, '#dcdad2');
      bx(g, 87.7, 2.98, 86.3, 4.2, .46, 3.2, TERRA);
      bx(g, 89.25, 0, 85.15, .28, 2.88, .28, '#f0eee8');        // columna blanca esquina galería
      bx(g, 87.8, 0, 85.15, 2.8, .52, .72, '#9e543a');          // cantero de ladrillo
      crowns.add(87.6, .75, 85.2, .95, .45, .55, .4, '#3d6b2b');
      crowns.add(88.6, .68, 85.2, .75, .38, .48, 1.2, '#4a7a34');
      bx(g, 88.28, .06, 87.0, .10, 2.15, .96, '#9c5f34');       // puerta principal madera cálida
      bx(g, 88.34, 1.65, 86.25, .04, .18, .32, '#2d2622');      // chapa numeración
      // Fachada principal sobre Entre Ríos (z = 87.8..98.5): ladrillo blanco + faja central lisa + parapeto terracota
      frontBandX(XE - .42, .42, 0, 3.02, 87.8, 98.5, [
        [88.65, 91.35, .86, 2.28], [94.15, 96.85, .05, 2.22]
      ], WBR);
      addTexPlane(g, 2.9, 2.98, XE + .025, 1.49, 89.25, Math.PI / 2, texWhiteBrick, 1.8, 1.8);
      addTexPlane(g, 1.7, 2.98, XE + .025, 1.49, 97.65, Math.PI / 2, texWhiteBrick, 1.8, 1.8);
      addTexPlane(g, 1.4, 2.98, XE + .025, 1.49, 92.25, Math.PI / 2, texWhiteBrick, 1.8, 1.8);
      bx(g, XE + .02, .18, 95.5, .04, 2.75, 3.8, '#e6e4de');    // paño liso blanco rodeando el garaje
      bx(g, XE + .02, 2.95, 93.15, .18, .62, 10.8, TERRA);      // parapeto/cornisa terracota continua
      bx(g, XE + .05, 2.92, 93.15, .12, .06, 10.8, '#f0eee8');  // moldura blanca fina debajo
      // Ventana ancha con persiana marrón arriba y marcos de madera (z = 88.65..91.35)
      bx(g, XE - .22, .88, 90.0, .08, 1.38, 2.66, '#d8d4ca');   // cortinas claras adentro
      bx(g, XE - .14, 1.92, 90.0, .10, .34, 2.68, '#8a5d38');   // persiana enrollable marrón
      for (const wz of [88.70, 89.35, 90.0, 90.65, 91.30]) bx(g, XE - .12, .88, wz, .08, 1.10, .06, BRN);
      bx(g, XE - .12, .86, 90.0, .10, .07, 2.70, BRN);
      // Portón de garaje blanco de 3 hojas con 3 arcos vidriados arriba (z = 94.15..96.85)
      bx(g, XE - .18, .04, 95.5, .10, 2.18, 2.68, '#f4f4f0');
      for (const gz of [94.60, 95.50, 96.40]) {
        bx(g, XE - .12, 1.72, gz, .05, .36, .68, '#2b343c');    // paño vidriado superior
        bx(g, XE - .10, 1.72, gz, .03, .36, .04, '#f4f4f0');    // rayo central abanico
      }
      for (const gz of [95.05, 95.95]) bx(g, XE - .12, .06, gz, .04, 2.14, .04, '#c8c6be');
      cestoBasura(91.8, 88.8);
      poles.add(91.4, 0, 85.8, .16, 7.2, .16, 0, '#72604e');
      bx(g, 91.4, 0, 85.8, .21, 2.6, .21, '#eae8e2');           // base pintada blanca del poste (gym_3)
      arbolVereda(92.1, 92.6, .55, ['#5c8438', '#689042'], 61);
      addCol(76.2, 84.8, XE, 98.5); addCol(84.4, 81.0, 84.7, 84.8);
      mapRects.push([76.2, 84.8, XE, 98.5, WBR]);
    }

    // ---- ER2) Casita vieja de revoque gastado verdoso + pasillo con puertita + portón gris acanalado (z = 98.5..109.5, gym_5) ----
    {
      const OLD = '#848476';
      bx(g, 84.4, 0, 101.35, 10.2, 3.05, 5.7, OLD);
      addTexPlane(g, 5.7, 3.05, XE + .025, 1.525, 101.35, Math.PI / 2, texWeathered, 2.6, 2.6);
      // Puerta blanca gastada (z = 99.6) y ventana con persiana gris cerrada (z = 101.6)
      bx(g, XE + .04, .06, 99.6, .06, 2.08, .92, '#d8d6ce');
      bx(g, XE + .06, .45, 99.92, .03, 1.35, .18, '#3a4248');   // franja vidriada vertical
      bx(g, XE + .04, .92, 101.65, .07, 1.15, 1.48, '#a6a89e'); // persiana gris cerrada
      for (let py = 1.0; py <= 2.0; py += .12) bx(g, XE + .08, py, 101.65, .02, .02, 1.44, '#7e8078');
      cylIn(g, 87.2, 3.45, 102.0, .42, .82, '#b6b8b2');         // tanque de agua arriba del techo
      // Muro bajo intermedio con puertita gastada (z = 104.2..106.5)
      bx(g, XE - .22, 0, 105.35, .36, 2.28, 2.3, OLD);
      bx(g, XE - .02, .05, 105.35, .08, 1.98, .86, '#cbc9be');
      // Portón de chapa gris-azulada (z = 106.5..109.5)
      bx(g, XE - .65, 0, 108.0, .14, 2.12, 2.9, '#6c7780');
      for (let gz = 106.7; gz <= 109.3; gz += .24) bx(g, XE - .56, .04, gz, .04, 2.04, .04, '#566068');
      bx(g, XE - .22, 0, 109.45, .38, 2.28, .38, '#8a867a');
      // Árbol muy alto maduro sobre el cordón + poste madera + columna salmón (gym_5)
      arbolVereda(92.2, 105.5, 1.35, ['#3d6b29', '#4c7a33'], 62);
      arbolVereda(92.1, 98.4, .75, ['#507d34', '#5c883c'], 63);
      poles.add(90.3, 0, 106.8, .16, 7.2, .16, 0, '#6e5c4a');
      poleIn(g, [92.3, 0, 109.2], [92.3, 6.8, 109.2], .065, '#c46c52');
      poleIn(g, [92.3, 6.8, 109.2], [94.0, 7.2, 109.2], .045, '#c46c52');
      addCol(79.3, 98.5, XE, 109.5);
      mapRects.push([79.3, 98.5, XE, 104.2, OLD]);
    }

    // ---- ER3) Casa blanca/crema gastada con murete de caño verde + cochera tinglado con cortina metálica (z = 109.5..122.0, gym_6 & gym_7) ----
    {
      const CR = '#dcd7c9', OCH = '#cfc09e';
      // Murete delantero (z = 109.5..117.8) con pilares y 2 caños horizontales verde esmeralda
      bx(g, XE - .14, 0, 111.15, .24, .72, 3.3, '#8f8c80');
      bx(g, XE - .14, 0, 115.65, .24, .72, 4.3, '#8f8c80');
      for (const pz of [109.6, 111.3, 112.7, 113.6, 115.5, 117.8]) {
        const ph = pz === 117.8 ? 1.88 : (pz === 109.6 ? 1.72 : 1.28);
        bx(g, XE - .14, 0, pz, .34, ph, .34, '#9b978a');
      }
      for (const ry of [.92, 1.14]) {
        bx(g, XE - .14, ry, 111.15, .04, .04, 3.2, '#3d7c58');
        bx(g, XE - .14, ry, 115.70, .04, .04, 4.2, '#3d7c58');
      }
      bx(g, XE - .14, .06, 113.15, .05, 1.18, .86, '#3d7c58');  // puertita verde
      // Casa retirada (x = 76.5..86.8, z = 113.0..118.2) con parapeto sur más alto
      bx(g, 81.65, 0, 115.6, 10.3, 3.25, 5.2, CR);
      bx(g, 86.72, 0, 118.02, .38, 4.05, .42, '#c8c3b4');       // aleta/parapeto sur alto junto al tinglado
      bx(g, 86.83, 1.15, 114.2, .06, .70, .92, '#485056');      // ventanita norte
      bx(g, 86.83, 1.05, 116.5, .06, 1.02, 1.38, '#485056');    // ventana sur
      rejaX(86.88, 115.82, 117.18, 1.05, 1.02, '#2d3236', .16);
      // Cochera tinglado alta (z = 118.2..122.0) + frente garaje ocre con cortina metálica gris (x = 80.5)
      bx(g, 76.5, 0, 120.1, 8.0, 3.05, 3.8, OCH);
      bx(g, 80.52, .05, 120.1, .08, 2.25, 2.65, '#8c8e8a');     // cortina metálica enrollable
      for (let cy = .2; cy <= 2.2; cy += .14) bx(g, 80.57, cy, 120.1, .02, .02, 2.62, '#6a6c68');
      bx(g, 84.8, 3.08, 120.1, 8.8, .10, 4.0, '#787b79', .05, 0); // techo chapa del tinglado
      for (const [px, pz] of [[88.8, 121.8], [84.8, 121.8], [88.8, 118.4]]) poleIn(g, [px, 0, pz], [px, 3.04, pz], .045, '#52565a');
      crowns.add(85.2, 1.3, 121.5, 1.0, 1.3, .85, .6, '#396228'); // arbusto dentro de la cochera (gym_6)
      arbolVereda(92.1, 115.8, 1.05, ['#4c7932', '#5b863a'], 64);
      addCol(76.5, 113.0, 86.9, 118.2); addCol(72.5, 118.2, 80.6, 122.0);
      mapRects.push([76.5, 113.0, 86.8, 118.2, CR], [72.5, 118.2, 80.5, 122.0, OCH]);
    }

    // ---- ER4) Casa esquina blanca/crema con murete calado de rombos + medianera gris gastada + gran césped esquinero (z = 122.0..139.5, gym_7..gym_10) ----
    {
      const WH = '#e6e2d6';
      // Cuerpo principal retirado (x = 76.0..87.2, z = 122.0..133.5)
      bx(g, 81.6, 0, 127.75, 11.2, 3.18, 11.5, WH);
      bx(g, 81.6, 3.16, 127.75, 11.4, .14, 11.7, '#d4cfc2');
      // Galería delantera norte con columnas revestidas en piedra (z = 122.0..127.6, gym_7)
      bx(g, 87.6, 2.78, 124.8, 1.4, .16, 5.6, '#dcd8cc');
      for (const cz of [122.4, 125.0, 127.4]) bx(g, 88.1, 0, cz, .36, 2.80, .36, '#a89a88');
      bx(g, 87.24, .06, 123.6, .08, 2.15, .95, '#6a4832');      // puerta
      bx(g, 87.24, .95, 126.1, .08, 1.18, 1.55, '#3b444c');     // ventana con reja blanca
      rejaX(87.30, 125.35, 126.85, .95, 1.18, '#eceae2', .22);
      // Sector sur con ventana y cica frondosa en el jardincito (z = 127.6..133.5, gym_8)
      bx(g, 87.24, .95, 130.5, .08, 1.18, 1.55, '#3b444c');
      crowns.add(88.2, .85, 130.8, 1.15, .68, 1.15, .8, '#2f5824'); // cica / palmerita baja en el frente
      // Torre del tanque de agua atrás (gym_7, gym_9, gym_10)
      bx(g, 81.2, 3.25, 125.5, 1.35, 2.1, 1.35, '#9e978b');
      cylIn(g, 81.2, 5.75, 125.5, .48, .92, '#d8d8d4');
      // Murete bajo con pilares, macetas y reja blanca de rombos (x = 89.2, z = 122.0..133.5)
      bx(g, XE - .14, 0, 125.2, .22, .68, 6.4, '#d8d2c4');
      bx(g, XE - .14, 0, 131.1, .22, .68, 4.8, '#d8d2c4');
      for (const pz of [122.2, 124.2, 127.8, 129.0, 131.2, 133.4]) bx(g, XE - .14, 0, pz, .36, pz === 133.4 ? 1.55 : 1.05, .36, '#cfc8b8');
      bx(g, XE - .14, .70, 125.2, .04, .32, 6.2, '#e4e2da');
      bx(g, XE - .14, .70, 131.1, .04, .32, 4.6, '#e4e2da');
      bx(g, XE - .14, .06, 128.4, .05, .98, 1.0, '#e0ded6');    // portoncito peatonal
      // Medianera sur de hormigón gris muy gastado mirando a Catamarca (x = 76.0..88.2, z = 133.5, gym_9 & gym_10)
      bx(g, 82.1, 0, 133.5, 12.2, 3.22, .28, '#6a6760');
      addTexPlane(g, 12.2, 3.20, 82.1, 1.60, 133.66, 0, texDarkConc, 3.0, 3.0);
      bx(g, 88.8, 0, 133.5, 1.2, 1.45, .26, '#848078');         // murete bajo rematando la esquina sur
      // Poste de madera esquinero + cartel calle + árboles de esquina (gym_8, gym_9, gym_10)
      poles.add(89.2, 0, 138.8, .17, 7.6, .17, 0, '#6e5c4a');
      bx(g, 89.2, 7.3, 138.8, 1.5, .10, .12, '#5c4c3c');
      poleIn(g, [92.1, 0, 133.2], [92.1, 2.75, 133.2], .035, '#8c9094');
      arbolVereda(92.1, 125.0, .92, ['#507c34', '#5e8a3d'], 65);
      arbolVereda(92.1, 131.8, 1.25, ['#436e2c', '#527e35'], 66);
      arbolVereda(88.5, 141.6, 1.18, ['#487430', '#568239'], 67);
      arbolVereda(80.5, 141.6, 1.15, ['#4e7a34', '#3d6628'], 68);
      poleIn(g, [77.5, 0, 141.8], [77.5, 6.8, 141.8], .065, '#c46c52'); // columna salmón Catamarca (gym_10)
      poleIn(g, [77.5, 6.8, 141.8], [77.5, 7.2, 143.5], .045, '#c46c52');
      addCol(76.0, 122.0, XE, 133.7);
      mapRects.push([76.0, 122.0, 87.2, 133.5, WH]);
    }

    // ---- CAT4) Medianera premoldeada/ladrillo retirada detrás del césped (x = 67.5..76.0, z = 133.5, gym_10 & gym_11) ----
    {
      bx(g, 71.75, 0, 133.5, 8.5, 2.48, .22, '#b6b4ac');
      addTexPlane(g, 8.5, 2.46, 71.75, 1.23, 133.63, 0, texPremoldeado, 2.0, 2.0);
      for (let px = 67.5; px <= 76.0; px += 2.83) bx(g, px, 0, 133.5, .20, 2.54, .28, '#c8c6be');
      cestoBasura(69.0, 141.2);
      arbolVereda(73.5, 141.6, 1.12, ['#4b7731', '#5a863a'], 69);
      addCol(67.5, 133.3, 76.0, 133.7);
    }

    // ---- CAT3) Casa blanca simétrica con garaje 3 hojas vidriadas y reja negra adelante (x = 56.5..67.5, gym_11) ----
    {
      const WH = '#eaeae6';
      // Ala oeste (garaje flush en z = 137.0) + cuerpo central retirado (z = 135.2) + ala este (z = 136.6)
      bx(g, 58.65, 0, 131.5, 4.3, 3.38, 11.0, WH);
      bx(g, 62.10, 0, 130.6, 2.6, 3.12, 9.2, '#deded8');
      bx(g, 65.45, 0, 131.3, 4.1, 3.38, 10.6, WH);
      bx(g, 58.65, 3.34, 131.5, 4.4, .14, 11.1, '#d2d2cc');
      bx(g, 65.45, 3.34, 131.3, 4.2, .14, 10.7, '#d2d2cc');
      bx(g, 62.10, 2.85, 135.7, 2.7, .14, 1.2, '#dcdcd6');       // alero plano del porche central
      // Portón blanco de 3 hojas con rombos vidriados arriba (x = 57.2..60.1)
      bx(g, 58.65, .04, 137.02, 2.86, 2.28, .10, '#f4f4f2');
      for (const gx of [57.70, 58.65, 59.60]) {
        bx(g, gx, 1.56, 137.07, .74, .66, .04, '#364048');
        bx(g, gx, 1.56, 137.09, .74, .03, .03, '#f4f4f2');
        bx(g, gx, 1.56, 137.09, .03, .66, .03, '#f4f4f2');
      }
      for (const gx of [58.18, 59.12]) bx(g, gx, .06, 137.07, .04, 2.24, .04, '#c8c8c2');
      // Puerta vidriada central + ventanita en porche + ventana ala este
      bx(g, 62.25, .06, 135.24, .92, 2.15, .08, '#f0f0ec');
      bx(g, 62.25, .95, 135.28, .62, 1.08, .04, '#323a42');
      bx(g, 65.25, .98, 136.64, 1.85, 1.18, .08, '#9ea2a6');    // ventana con persiana
      // Reja negra delantera alta con puntas de lanza sobre murete blanco (x = 60.8..67.5, z = 139.2)
      bx(g, 61.35, 0, 139.2, 1.1, .44, .22, '#d8d6ce');
      bx(g, 65.15, 0, 139.2, 4.7, .44, .22, '#d8d6ce');
      rejaZ(60.8, 61.9, 139.2, .44, 1.38, '#1e2226', .14);
      rejaZ(62.8, 67.5, 139.2, .44, 1.38, '#1e2226', .14);
      rejaZ(61.9, 62.8, 139.2, .08, 1.72, '#1e2226', .14);      // portón peatonal
      bx(g, 67.55, 0, 139.2, .46, 1.98, .36, '#e2e0d8');        // pilar curvo este junto al poste (gym_11)
      poles.add(68.1, 0, 139.3, .16, 7.2, .16, 0, '#6e5c4a');
      arbolVereda(62.0, 141.6, 1.32, ['#3d6b29', '#4c7932'], 70);
      addCol(56.5, 126.0, 67.5, 137.1); addCol(60.8, 139.0, 67.6, 139.4);
      mapRects.push([56.5, 126.0, 67.5, 137.0, WH]);
    }

    // ---- CAT2 + CAT1) Tapial premoldeado + 2 palmeras altas + portón negro ancho de alambre (x = 44.5..56.5, gym_12) ----
    {
      // Tramo de tapial premoldeado entre el portón ancho y la casa blanca (x = 51.7..56.5)
      bx(g, 54.1, 0, 139.5, 4.8, 2.10, .16, '#bdbeb8');
      addTexPlane(g, 4.8, 2.08, 54.1, 1.04, 139.605, 0, texPremoldeado, 2.0, 2.0);
      for (let px = 51.7; px <= 56.5; px += 2.4) bx(g, px, 0, 139.5, .18, 2.18, .24, '#d2d3cd');
      // 2 palmeras altas pindó asomando detrás del tapial premoldeado (gym_11 & gym_12)
      palmera(53.4, 135.4, 6.4);
      palmera(55.7, 136.2, 5.6);
      // Pilar de ladrillo + poste madera en x = 44.5 + gran portón negro de marco metálico y alambre (x = 44.5..51.7)
      bx(g, 44.55, 0, 139.5, .44, 2.22, .38, '#9e5d48');
      poles.add(44.85, 0, 139.85, .16, 7.6, .16, 0, '#72604e');
      bx(g, 48.1, .12, 139.5, 7.1, .06, .06, '#1e2226');        // travesaño inferior
      bx(g, 48.1, 1.05, 139.5, 7.1, .05, .05, '#1e2226');       // travesaño medio
      bx(g, 48.1, 1.98, 139.5, 7.1, .06, .06, '#1e2226');       // travesaño superior
      for (const px of [44.75, 46.85, 48.95, 50.85, 51.65]) bx(g, px, .10, 139.5, .06, 1.92, .06, '#1e2226');
      arbolVereda(40.5, 141.6, .65, ['#58843a', '#4b7630'], 71);
      arbolVereda(55.2, 141.6, .62, ['#58843a', '#4b7630'], 72);
      addCol(51.7, 139.3, 56.5, 139.7);
    }

    // ---- Interior real de la manzana (5,7) según satélite (sat57_full): patios, galponcitos/quinchos traseros, huerta y arboleda central ----
    // Medianeras divisorias interiores
    bx(g, 63.0, 0, 98.5, 25.0, 1.90, .20, '#cbc5b8');
    bx(g, 63.0, 0, 108.0, .20, 1.90, 26.0, '#c8c2b4');
    bx(g, 74.5, 0, 122.0, 18.0, 1.90, .20, '#c4beb2');
    bx(g, 55.5, 0, 120.0, .20, 1.95, 18.0, '#c4beb2');
    // 1) Anexo trasero techo marrón/óxido detrás del local celeste/blanco de La Rioja (x = 71.5..79.5, z = 73.5..80.8)
    bx(g, 75.5, 0, 77.2, 7.6, 2.85, 6.8, '#d4cec2');
    bx(g, 75.5, 2.88, 77.2, 7.8, .12, 7.0, '#7d5646', .08, 0);
    flat.rect(64.5, 74.0, 71.5, 81.5, .078, '#bfb8aa');        // patio de cemento detrás de La Rioja
    mapRects.push([71.7, 73.8, 79.3, 80.6, '#7d5646']);
    // 2) Quincho / galponcito trasero detrás de ER1 (casa ladrillo blanco, x = 67.5..75.8, z = 86.2..97.2)
    bx(g, 71.6, 0, 91.7, 8.0, 2.75, 10.6, '#d8d2c6');
    bx(g, 71.6, 2.78, 91.7, 8.2, .12, 10.8, '#856252', 0, -.07);
    flat.rect(64.0, 86.0, 67.6, 97.5, .078, '#c4bdb0');
    mapRects.push([67.6, 86.4, 75.6, 97.0, '#856252']);
    // 3) Techo trasero marrón-rojizo detrás de ER2 (casita gastada, x = 70.5..79.0, z = 99.8..107.6)
    bx(g, 74.75, 0, 103.7, 8.2, 2.80, 7.6, '#c8c2b6');
    gableIn(g, 74.75, 2.80, 103.7, 8.4, .95, 7.8, '#8d5744', 0);
    mapRects.push([70.6, 99.9, 78.9, 107.5, '#8d5744']);
    // 4) Galponcitos / depósitos bajos de chapa detrás de CAT3 (x = 56.5..66.8, z = 117.5..124.8)
    bx(g, 60.2, 0, 121.2, 6.8, 2.65, 5.2, '#b8b4aa');
    bx(g, 60.2, 2.68, 121.2, 7.0, .10, 5.4, '#8d9298', .08, 0);
    bx(g, 65.4, 0, 122.4, 3.0, 2.35, 3.8, '#c8c2b6');
    bx(g, 65.4, 2.38, 122.4, 3.2, .10, 4.0, '#9a6854', -.06, 0);
    flat.rect(56.8, 124.0, 67.2, 126.2, .078, '#bfb8aa');
    mapRects.push([56.8, 118.6, 63.6, 123.8, '#8d9298']);
    // 5) Huerta/canteros geométricos al norte del galpón parabólico (satélite: grilla de arbustos bajos en x = 38..47, z = 101..106.5)
    flat.rect(38.0, 100.5, 47.5, 106.8, .075, '#8e8474');
    for (let gx = 39.2; gx <= 46.2; gx += 2.2) for (let gz = 101.6; gz <= 105.6; gz += 2.0) {
      crowns.add(gx, .65, gz, .65, .55, .65, gx + gz, '#3c6629');
    }
    // 6) Arboleda frondosa real del corazón de manzana (satélite: masa verde oscura densa en x = 44..72, z = 75..116)
    const intCols = ['#2c5422', '#356028', '#3f6d2e', '#264a1e'];
    for (const [tx, tz, s, k] of [
      [44.5, 79.5, 1.35, 81], [50.0, 78.0, 1.45, 82], [55.5, 80.5, 1.30, 83], [61.5, 79.5, 1.25, 84],
      [48.5, 85.5, 1.40, 85], [54.5, 87.5, 1.50, 86], [60.5, 86.0, 1.35, 87], [65.5, 83.5, 1.20, 88],
      [46.5, 92.5, 1.30, 89], [53.0, 94.5, 1.45, 90], [59.5, 93.0, 1.35, 91], [65.0, 99.5, 1.25, 92],
      [54.5, 102.5, 1.40, 93], [60.0, 103.5, 1.45, 94], [66.5, 107.0, 1.35, 95], [56.5, 111.5, 1.35, 96],
      [62.5, 112.5, 1.40, 97], [68.5, 114.5, 1.30, 98], [72.5, 112.0, 1.15, 99], [71.5, 125.5, 1.15, 100]
    ]) arbolVereda(tx, tz, s, intCols, k);
    addCol(67.6, 86.4, 75.6, 97.0); addCol(70.6, 99.9, 78.9, 107.5); addCol(56.8, 118.6, 67.0, 124.2);
  }

  // ---- Fila real de árboles de vereda sobre Av. Centenario, La Rioja y Catamarca (fotos 1 a 11) ----
  const treeCols = ['#4d7933', '#5c873b', '#416b2b'];
  const avTrees = [64.8, 71.8, 78.6, 85.4, 92.2, 99.2, 106.4, 113.8, 120.4, 127.2, 134.2];
  for (let i = 0; i < avTrees.length; i++) {
    arbolVereda(10.1, avTrees[i], .92 + hsh(i + 40) * .16, treeCols, i + 1);
  }
  arbolVereda(30.5, 55.5, .86, treeCols, 22);                 // árbol sobre La Rioja frente al Cotillón (foto 1)
  arbolVereda(17.5, 141.6, .95, treeCols, 23);                // árboles sobre Catamarca (fotos 10 y 11)
  arbolVereda(29.8, 141.6, 1.05, treeCols, 24);
}


/* ---------- Complejo ferroviario real (FC Mitre) ---------- */
}
