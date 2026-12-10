// Centro Oeste: Comisaría, Jujuy SO/N, Av. Centenario O, Farmacia Ferretti, Dr. Brunet N/S, Lo del Ariga y Córdoba E
export function buildCentroOesteBrunet(ctx) {
  const {
    BUSH_W, FLAT_W, G, GROUP_W, MZ, NA, R, THREE, TREE_W, W, addBush, addCol, addPalm, addTree, boxIn, bx, canvas, colLocal, crowns, cylIn, extrudePoly, fillPoly, flat, group, lam, lampSpots, makeCar, mapLabels, mapRects, palmTrunks, pick, plazaRects, poleIn, poles, signIn, trims, trunks, zs
  } = ctx;

// (el Correo Argentino se arma junto a la Plaza de Malvinas, en el bloque "Plaza Islas Malvinas y Correo")
// =========================================================================
// COMISARÍA de Peyrano (sobre Jujuy, pegada a la Plaza Islas Malvinas del lado oeste) — fotos de Street View del usuario
// Edificio blanco de techo plano con cenefa gris arriba y zócalo gris, ventanas con marco gris ancho y persianas, puerta doble de hierro
// trabajado con placa, farolitos, banderas de Santa Fe y de Peyrano a los costados de la puerta, mástil con la bandera argentina,
// patio lateral hacia la plaza con murito de ladrillo blanqueado, tinglado y cedros; patrullero negro estacionado en Jujuy.
// =========================================================================
{
  const ZF = -153, X1 = -44.2, W = 12.5, D = 11, H = 4.2, XC = X1 - W / 2;   // frente sobre Jujuy (mira al +z), del patio lateral hacia el oeste
  const g = group(XC, ZF, 0);   // local: +z = hacia Jujuy, +x = hacia la plaza (este) = la derecha en las fotos
  const BL = '#f1f1ee', GR = '#7d8288', GR2 = '#8c9197';
  bx(g, 0, 0, -D / 2, W, H, D, BL);
  bx(g, 0, H - .55, -D / 2, W + .12, .55, D + .12, GR);                     // cenefa gris
  bx(g, 0, H, -D / 2, W + .2, .12, D + .2, GR2);
  bx(g, 0, 0, -D / 2, W + .08, .45, D + .08, GR);                            // zócalo gris
  colLocal(g, -W / 2, -D, W / 2, 0, BL);
  // ventanas altas con marco gris ancho y persianas de madera verde grisácea
  const ventana = (x, z, ry = 0) => { const v = group(0, 0); g.add(v); v.position.set(x, 0, z); v.rotation.y = ry;
    bx(v, 0, .95, .02, 1.45, 2.0, .14, GR); bx(v, 0, 1.13, .1, 1.0, 1.64, .02, '#8f9a8a'); for (let y = 1.2; y < 2.75; y += .1) bx(v, 0, y, .115, .98, .02, .01, '#76806f'); bx(v, 0, .88, .12, 1.5, .08, .2, GR); };
  ventana(-4.85, 0); ventana(.8, 0); ventana(4.2, 0);
  ventana(W / 2, -2.6, Math.PI / 2); ventana(W / 2, -7.4, Math.PI / 2);                    // costado hacia la plaza
  // puerta doble de hierro trabajado con vidrio, escalones, placa y farolitos
  bx(g, -2.25, 0, .02, 1.5, 2.75, .12, GR);
  for (const s of [-1, 1]){ const x = -2.25 + s * .33; bx(g, x, .05, .09, .6, 2.6, .04, '#9fb0a6'); bx(g, x, .4, .12, .44, 1.9, .02, '#2e3a40');
    for (let k = 0; k < 5; k++) bx(g, x - .18 + k * .09, .45, .14, .02, 1.8, .02, '#c9d3cd'); for (const y of [.9, 1.5, 2.0]) bx(g, x, y, .14, .44, .02, .02, '#c9d3cd'); boxIn(g, x, 1.35, .15, .22, .22, .02, '#c9d3cd', 0, Math.PI / 4); }
  bx(g, -2.25, 0, .3, 1.8, .15, .6, '#c9c6bd'); bx(g, -2.25, 0, .55, 1.8, .08, .4, '#c9c6bd');
  bx(g, -2.25, 3.05, .04, 1.6, .6, .05, '#3a3d40');
  signIn(g, 'COMISARÍA 1° PEYRANO', -2.25, 3.22, .08, 1.5, .17, '#3a3d40', '#e8e8e8'); signIn(g, 'POLICÍA DE LA PROV. SANTA FE', -2.25, 2.95, .08, 1.5, .15, '#3a3d40', '#d0d0d0');
  for (const x of [-3.45, -1.05]){ bx(g, x, 2.25, .06, .08, .3, .1, '#2a2a2a'); const l = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), lam({ color: 0xf6f3ea, emissive: 0x2a2a22 })); l.position.set(x, 2.5, .2); g.add(l); }
  bx(g, -.75, 1.4, .05, .25, .3, .04, '#c9a46a');                                            // plaquita de bronce
  bx(g, 2.3, 3.1, .2, .85, .5, .32, '#f4f4f2');                                              // aire acondicionado
  bx(g, W / 2 + .2, 2.5, -4.5, .32, .5, .85, '#f4f4f2');
  // banderas de Santa Fe (izquierda de la puerta) y de Peyrano (derecha), en mástiles cortos inclinados desde la pared
  const flagTex = draw => { const c = document.createElement('canvas'); c.width = 96; c.height = 64; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const santaFe = flagTex(x => { x.fillStyle = '#d22630'; x.fillRect(0, 0, 96, 22); x.fillStyle = '#ffffff'; x.fillRect(0, 21, 96, 22); x.fillStyle = '#5ba4e0'; x.fillRect(0, 42, 96, 22); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, 0); x.lineTo(26, 32); x.lineTo(0, 64); x.closePath(); x.fill(); });
  const peyrano = flagTex(x => { x.fillStyle = '#2f8a3c'; x.fillRect(0, 0, 96, 64); x.fillStyle = '#f2c21b'; x.beginPath(); x.moveTo(96, 0); x.lineTo(96, 64); x.lineTo(0, 64); x.closePath(); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 64); x.lineTo(96, 0); x.stroke(); });
  const argentina = flagTex(x => { x.fillStyle = '#74acdf'; x.fillRect(0, 0, 96, 64); x.fillStyle = '#ffffff'; x.fillRect(0, 21, 96, 22); x.fillStyle = '#f6b40e'; x.beginPath(); x.arc(48, 32, 7, 0, 7); x.fill(); });
  const flag = (parent, tex, x, y, z, w, h, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };
  for (const [x, tex] of [[-3.55, santaFe], [-.4, peyrano]]){
    poleIn(g, [x, 1.25, .08], [x, 3.0, 1.0], .025, '#4a4a4a'); bx(g, x, 1.15, .05, .12, .2, .1, '#4a4a4a');
    const f = flag(g, tex, x, 2.45, .78, .9, .6, Math.PI / 2); f.rotation.z = -.5;           // cuelga del mástil inclinado
  }
  // mástil con la bandera argentina en la esquina de la vereda, sobre base escalonada
  { const fx = XC - W / 2 + .9, fz = ZF + 1.6, mg = group(fx, fz);
    for (let k = 0; k < 3; k++) bx(mg, 0, k * .18, 0, 1.3 - k * .35, .18, 1.3 - k * .35, '#5a6f8f');
    poleIn(mg, [0, .5, 0], [0, 7.5, 0], .05, '#eeeeee'); const fl = flag(mg, argentina, .62, 6.9, 0, 1.2, .8); fl.rotation.y = .3;
    addCol(fx - .65, fz - .65, fx + .65, fz + .65); }
  // vereda de baldosas amarillas al frente y franja de pasto con arbolito y cesto
  flat.rect(XC - W / 2, ZF, X1, ZF + 2.2, .206, '#c9b27a');
  flat.rect(XC - W / 2, ZF + 2.2, X1 + 3.3, ZF + 3.5, .207, '#6f8f45');
  addTree(XC + 2.0, ZF + 2.9, .6, false, ['#8a6a3a', '#9c7a45']);
  { const cx = XC + 4.6, cz = ZF + 2.8, cg = group(cx, cz); poleIn(cg, [0, 0, 0], [0, .6, 0], .03, '#2a2a2a'); bx(cg, 0, .6, 0, .7, .8, .55, '#2f3236'); addCol(cx - .1, cz - .1, cx + .1, cz + .1); }
  // patio lateral hacia la plaza: murito de ladrillo blanqueado, tinglado con techo de chapa, piso de lajas y cedros
  { const pg = group(0, 0), PX0 = X1, PX1 = -40.75;
    bx(pg, (PX0 + PX1 - 1.35) / 2, 0, ZF - .15, PX1 - PX0 - 1.35, 1.0, .28, '#e4e0d8'); addCol(PX0, ZF - .3, PX1 - 1.35, ZF);
    signIn(pg, '🔫 ARMERÍA →', PX0 + .06, 2.25, ZF - 1.4, 1.25, .28, '#14181d', '#f2c21b', Math.PI / 2);
    // (el costado hacia la plaza lo cierra la pared de murales de la Plaza Malvinas)
    flat.rect(PX0, ZF - 12, PX1, ZF, .055, '#b8b2a6');
    boxIn(pg, (PX0 + PX1) / 2, 2.55, ZF - 5, PX1 - PX0 + .3, .06, 5.5, '#a9adb0', .06); for (const [x, z] of [[PX1 - .3, ZF - 2.4], [PX1 - .3, ZF - 7.6]]) bx(pg, x, 0, z, .1, 2.5, .1, '#6a6e72');
    bx(pg, PX0 + .55, 0, ZF - 6.5, .75, .9, .75, '#3f8a5a');                                    // tacho verde contra la pared
    // paso libre hacia el patio trasero donde está la Armería; cedros corridos a los rincones
    addTree(PX1 - .9, ZF - 9.2, 1.35, false, ['#2c4a26', '#34552b', '#2f5a24']);
    addTree(-55.7, -165.4, 1.45, false, ['#2c4a26', '#34552b', '#2f5a24']);
    // puerta trasera y ventana con reja en la contrafachada de la Comisaría (z = -164)
    bx(pg, -47.2, 0, -164.04, 1.15, 2.2, .08, '#4e555c');
    bx(pg, -51.4, 1.1, -164.04, 1.5, 1.2, .08, '#364047');
    for (let rx = -52.0; rx <= -50.8; rx += .2) bx(pg, rx, 1.1, -164.08, .03, 1.2, .03, '#c8cdd2'); }
  // patrullero negro con "POLICÍA" estacionado sobre Jujuy
  { const pc = makeCar(0x1d2127); pc.g.position.set(XC + .5, 0, ZF + 4.7); pc.g.rotation.y = Math.PI / 2;
    const lb = new THREE.Mesh(new THREE.BoxGeometry(1.1, .15, .3), lam({ color: 0x2255ff, emissive: 0x112266 })); lb.position.set(0, 1.52, -.3); pc.g.add(lb);
    for (const s of [-1, 1]) signIn(pc.g, 'POLICÍA', s * .93, .75, .2, 2.4, .42, '#1d2127', '#ffffff', s * Math.PI / 2);
    addCol(XC - 1.7, ZF + 3.8, XC + 2.7, ZF + 5.6); }
  plazaRects.push([XC - W / 2, ZF - 14, -40.75, ZF]);
  mapLabels.push([XC, ZF - 5, 'Comisaría']);
}

// =========================================================================
// Jujuy lado sur, de la Comisaría hacia la esquina de Córdoba (fotos de Street View del usuario, en orden hacia la izquierda):
// 1 casa baja con losa de hormigón gris, pilastras de piedra laja, persianas blancas, jardín y cochera con pared de piedra y portón de madera ·
// 2 casa amarilla y ladrillo con portón de garaje con ventanitas en arco, ventana de bloques de vidrio, persiana y puerta de madera ·
// 3 casa blanca con listones de piedra gris, ventanal con reja blanca, cenefa salmón y entrada hundida ·
// 4 casa de la esquina: beige con zócalo de laja, rejas oscuras, galería con portón de reja, chimenea de piedra y jardín con murito y reja.
// =========================================================================
{
  const ZF = -153;
  // local: frente en z = 0 sobre la línea de Jujuy, +z = hacia la calle, +x = hacia la Comisaría (este) = la derecha en las fotos
  const casa = (x0, x1) => { const cx = (x0 + x1) / 2; return { g: group(cx, ZF, 0), w: x1 - x0, cx }; };
  const body = (g, x0, x1, d0, d1, h, col) => { bx(g, (x0 + x1) / 2, 0, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, col); colLocal(g, x0, -d1, x1, -d0, col); };
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const persiana = (g, x, y0, z, w, h, col = '#f2f2ee', lin = '#d9d6cf') => { bx(g, x, y0 - .07, z + .02, w + .16, h + .14, .06, '#e6e3dc'); bx(g, x, y0, z + .05, w, h, .04, col); for (let y = y0 + .1; y < y0 + h - .05; y += .11) bx(g, x, y, z + .075, w, .02, .01, lin); };
  const puerta = (g, x, z, w, h, col) => { bx(g, x, 0, z + .02, w + .14, h + .07, .06, '#e6e3dc'); bx(g, x, 0, z + .05, w, h, .06, col); bx(g, x + w * .33, h * .45, z + .1, .06, .06, .06, '#c9a227'); };
  const tex = (draw, w = 128, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const laja = tex((x, W, H) => { x.fillStyle = '#8f8576'; x.fillRect(0, 0, W, H); for (let k = 0; k < 70; k++){ x.fillStyle = pick(['#c9bba2', '#b9a98e', '#d6c9b0', '#a89880', '#bfae92', '#cbb99c']); const px = R(0, W), py = R(0, H), w = R(14, 34), h = R(9, 20); x.beginPath(); x.moveTo(px, py); x.lineTo(px + w, py + R(-3, 3)); x.lineTo(px + w + R(-4, 4), py + h); x.lineTo(px + R(-4, 4), py + h + R(-3, 3)); x.closePath(); x.fill(); } });
  const listones = tex((x, W, H) => { for (let y = 0; y < H; y += 6){ let px = -R(0, 20); while (px < W){ const L = R(16, 40); x.fillStyle = pick(['#a9a9a6', '#8f908e', '#bdbdb9', '#9c9d9a', '#b3b2ae']); x.fillRect(px, y, L - 1, 5); px += L; } } });
  const plano = (g, x, y, z, w, h, t, rx, ry, rotY = 0) => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: tt })); m.position.set(x, y, z); m.rotation.y = rotY; g.add(m); return m; };
  const piedra = (g, x, y0, z, w, h, rotY = 0) => plano(g, x, y0 + h / 2, z, w, h, laja, w / 1.4, h / 1.4, rotY);
  const pasto = (x0, x1) => flat.rect(x0, -150.8, x1, -149.64, .205, '#6f8f45');   // franja de pasto junto al cordón

  // 1) casa baja con losa de hormigón gris, pilastras de piedra, persianas blancas, jardín y cochera
  { const { g, w, cx } = casa(-67.2, -56.7);   // w = 10.5 · local -5.25..5.25
    body(g, -5.25, 2.6, 3, 13, 2.85, '#ecebe4');
    bx(g, 0, 2.85, -6.5, w + .2, .35, 7.8, '#a9a59b'); bx(g, 0, 2.85, -2.4, w + .3, .35, .5, '#b5b1a7');   // losa gruesa con alero (también techa la cochera)
    for (const [x, ww] of [[-2.0, .85], [2.25, .75]]) piedra(g, x, 0, -2.95, ww, 2.85);
    persiana(g, -3.4, 1.15, -3, 1.6, .95); bx(g, -3.4, .75, -2.95, 1.6, .38, .05, '#dfe6e8');      // persiana blanca con vidrios abajo
    puerta(g, -1.05, -3, .8, 2.1, '#f4f4f2'); bx(g, -.45, .9, -2.95, .3, 1.2, .04, '#dfe6e8');
    persiana(g, .95, 1.15, -3, 1.6, .95); bx(g, .95, .75, -2.95, 1.6, .38, .05, '#dfe6e8');
    bx(g, -2.55, 2.0, -2.92, .14, .25, .14, '#2a2a2a');                                              // farolito
    // cochera: pared lateral de piedra (contra la Comisaría), portón de madera blanco al fondo y piso de piedra
    piedra(g, 5.08, 0, -3, 6, 2.6, -Math.PI / 2); bx(g, 5.2, 0, -3, .2, 2.6, 6, '#e9e6de'); colLocal(g, 5.1, -6, 5.3, 0, null);
    bx(g, 3.9, 0, -4.2, 2.5, 1.9, .08, '#f2efe6'); for (let x = 2.75; x < 5.1; x += .18) bx(g, x, 0, -4.15, .03, 1.9, .02, '#d9d4c8');
    rectG(g, 2.6, 0, 5.25, -4.2, '#9a958a');
    colLocal(g, 2.6, -4.4, 5.25, -4.1, null);
    // jardín con pasto, caminito al frente y plantas
    rectG(g, -5.25, 0, 2.6, -3, '#6a9a45'); rectG(g, -1.5, 0, -.6, -3, '#a9a59b');
    for (const [lx, s] of [[-4.6, .7], [-3.6, .5], [.2, .6], [1.0, .55], [1.8, .6]]) addBush(cx + lx, ZF - 2.6, s, 0);
    addTree(cx - 4.4, ZF - 1.2, .55, false, ['#4b7a30', '#5e8a3a']);
    cylIn(g, -.2, 3.55, -6, .45, 1.1, '#efefec'); bx(g, 3.1, 3.2, -7, .9, .7, .9, '#efefec');       // tanque y cajita en el techo
    pasto(cx - w / 2, cx + w / 2);
    { const kx = cx + 3.8, kz = -150.2, cg = group(kx, kz); poleIn(cg, [0, 0, 0], [0, .65, 0], .03, '#3a3a3a'); bx(cg, 0, .65, 0, 1.0, .5, .6, '#8d9296'); boxIn(cg, 0, 1.2, 0, 1.1, .05, .7, '#c9cdd0', .1); addCol(kx - .1, kz - .1, kx + .1, kz + .1); }   // cesto con techito
  }
  // 2) casa amarilla y ladrillo: portón de garaje blanco con ventanitas en arco, bloques de vidrio, persiana blanca, puerta de madera con vidrios
  { const { g, w, cx } = casa(-76.2, -67.2);   // w = 9 · local -4.5..4.5
    const AM = '#ecd27a', LA = '#8f3f2f';
    // (sobre la línea de la vereda, a diferencia de la casa de su derecha que está retirada con jardín)
    body(g, -w / 2, w / 2, 0, 13, 3.6, AM);
    bx(g, -3.5, 0, .05, 1.0, 2.55, .06, LA); bx(g, -.5, 0, .05, .4, 2.55, .06, LA); bx(g, 2.0, 0, .05, .8, 2.55, .06, LA); bx(g, 4.0, 0, .05, 1.0, 2.55, .06, LA);
    bx(g, -.75, 0, .05, .9, .95, .06, LA); bx(g, .3, 0, .05, 1.1, .95, .06, LA);
    for (const x of [-4.45, 1.0]) bx(g, x, 0, .1, .15, 3.5, .12, '#e3c45f');
    bx(g, -2.0, 0, .06, 1.9, 2.45, .06, '#f4f4f2'); for (const x of [-2.5, -1.5]) bx(g, x, 0, .11, .03, 2.45, .02, '#d9d6cf');   // portón de garaje
    for (const x of [-2.6, -2.0, -1.4]){ bx(g, x, 1.75, .12, .45, .35, .02, '#3b4a55'); cylIn(g, x, 2.0, .12, .22, .02, '#3b4a55', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0); }
    bx(g, -.75, .95, .06, .85, 1.35, .06, '#d6e6ea'); for (let k = 1; k < 4; k++) bx(g, -.75 - .425 + k * .2125, .95, .11, .02, 1.35, .02, '#b7c9ce'); for (let k = 1; k < 6; k++) bx(g, -.75, .95 + k * .225, .11, .85, .02, .02, '#b7c9ce');   // bloques de vidrio
    persiana(g, .3, .95, 0, 1.0, 1.4);
    bx(g, 2.9, 0, .04, 1.35, 2.3, .06, '#f4f4f2'); puerta(g, 2.9, .05, .55, 2.15, '#9a6a3a'); for (const s of [-1, 1]) bx(g, 2.9 + s * .45, .2, .13, .28, 1.9, .02, '#3b4a55');
    for (const x of [2.2, 3.6]) { cylIn(g, x, .45, .45, .2, .5, '#c9773a'); cylIn(g, x, .9, .45, .3, .4, '#4c7a30'); }   // macetas en la vereda, junto a la puerta
    bx(g, 3.7, 1.9, .1, .2, .2, .04, '#e9e9e6');
    flat.rect(cx - w / 2, ZF, cx + w / 2, -150.8, .207, '#5a5450');                                  // vereda de hormigón estampado oscuro delante de la casa
    cylIn(g, -2.3, 3.95, -7, .45, .7, '#7f878d'); bx(g, -3.0, 3.6, -7, .6, .5, .6, '#b9bdc0');
    pasto(cx - w / 2 + 1.2, cx + w / 2 - .8); addTree(cx - 3.4, -150.2, .9, false); addTree(cx + .6, -150.2, 1.0, false);
    { const kx = cx - 1.2, kz = -150.0, cg = group(kx, kz); poleIn(cg, [0, 0, 0], [0, .6, 0], .03, '#3a3a3a'); bx(cg, 0, .6, 0, .7, .6, .5, '#5a5e62'); for (const s of [-1, 1]) cylIn(cg, s * .15, .9, 0, .14, .4, '#f2f2f2'); addCol(kx - .1, kz - .1, kx + .1, kz + .1); }
  }
  // 3) casa blanca con listones de piedra gris, ventanal con reja blanca, cenefa salmón y entrada hundida con puerta de reja
  { const { g, w, cx } = casa(-82.2, -76.2);   // w = 6 · local -3..3
    body(g, -1.0, 3, 0, 12, 3.0, '#efeee9'); body(g, -2.2, -1.0, 1.2, 12, 3.0, '#e9e8e2'); body(g, -3, -2.2, 0, 12, 3.0, '#efeee9');
    plano(g, 2.6, 1.35, .025, .8, 2.7, listones, .9, 3.0); plano(g, .6, .45, .025, 3.2, .9, listones, 3.4, 1);
    plano(g, -2.6, .45, .025, .8, .9, listones, .9, 1); plano(g, -1.6, 1.35, -1.18, 1.18, 2.7, listones, 1.3, 3.0);
    bx(g, 0, 2.7, .02, w + .2, .32, .45, '#e8a690');                                                // cenefa salmón
    bx(g, .4, .95, .03, 2.6, 1.55, .05, '#3b4a55'); for (let k = 0; k <= 10; k++) bx(g, .4 - 1.3 + k * .26, .95, .08, .04, 1.55, .04, '#f2f2ee'); for (const y of [.95, 1.7, 2.46]) bx(g, .4, y, .08, 2.64, .04, .04, '#f2f2ee');   // ventanal con reja blanca
    bx(g, -1.6, 0, -1.14, .85, 2.2, .05, '#e9e9e6'); bx(g, -1.6, .3, -1.10, .6, 1.7, .02, '#3b4a55'); rejaV(g, -1.6, .3, -1.07, .6, 1.7, '#f2f2ee', .1);
    bx(g, 2.2, 1.9, .05, .35, .35, .04, '#e8a690');
    bx(g, -2.3, 3.0, -1.2, 1.6, .9, .25, '#e8a690'); cylIn(g, 1.3, 4.0, -6, .5, .9, '#7a7e82'); for (const s of [-1, 1]) poleIn(g, [1.3 + s * .35, 3.0, -6], [1.3 + s * .35, 3.6, -6], .03, '#9a9a95');
    pasto(cx - w / 2, cx + w / 2 - .6); addTree(cx - .4, -150.2, .85, false);
  }
  // 4) casa de la esquina de Córdoba: beige con zócalo de laja, rejas oscuras, galería con portón de reja, chimenea de piedra,
  //    jardín en la esquina con murito de laja y reja negra que sigue por Córdoba
  { const { g, w, cx } = casa(-89.5, -82.2);   // w = 7.3 · local -3.65..3.65 (izquierda = esquina)
    const BE = '#d9d4c4', RJ = '#1f2e28';
    body(g, -.9, w / 2, 1.6, 12, 3.1, BE); body(g, -2.4, -.9, 3.2, 12, 3.1, BE);
    bx(g, .7, 3.1, -6.6, 6.6, .25, 11, '#cfc9bb'); bx(g, .7, 2.9, -1.35, 6.8, .25, .7, '#c4beb0');   // losa con alero
    piedra(g, 1.4, 0, -1.58, 4.5, .9); piedra(g, -1.65, 0, -3.18, 1.5, .9);
    for (const x of [.4, 2.6]){ bx(g, x, .95, -1.57, 1.3, 1.4, .04, '#3b4a55'); rejaV(g, x, .95, -1.52, 1.3, 1.4, RJ, .12); bx(g, x, .9, -1.5, 1.4, .06, .14, '#cfc9bb'); }
    bx(g, -1.65, 0, -3.17, .9, 2.2, .05, '#6e5a46'); rejaV(g, -1.65, 0, -.2, 1.5, 1.4, RJ, .12);   // puerta de la galería y portoncito de reja en el hueco del murito
    // costado sobre Córdoba (local -x): dos ventanales con reja, puerta vidriada, alero saliente y banco de madera (c7)
    { const sg = group(0, 0); g.add(sg); sg.position.set(-2.4, 0, -6); sg.rotation.y = -Math.PI / 2;
      bx(sg, 2.2, .92, .02, 1.65, 1.38, .04, '#3b4a55'); rejaV(sg, 2.2, .92, .07, 1.65, 1.38, RJ, .12);
      bx(sg, -.3, 0, .02, 1.1, 2.15, .04, '#5a4a3a'); rejaV(sg, -.3, 0, .07, 1.1, 2.15, RJ, .12);
      bx(sg, -2.5, .92, .02, 1.35, 1.35, .04, '#3b4a55'); rejaV(sg, -2.5, .92, .07, 1.35, 1.35, RJ, .12);
      bx(sg, -.4, 2.86, .45, 9.6, .26, 1.05, '#c7b8a0');   // alero plano beige sobresaliendo sobre el jardín de Córdoba
      bx(sg, -1.4, .42, .45, 1.25, .10, .38, '#a65c2e');   // banco de madera naranja bajo el alero
      piedra(sg, 0, 0, .02, 9.6, .8); }
    bx(g, -2.0, 3.1, -7.5, .9, 1.9, .9, '#a89880'); piedra(g, -2.0, 3.1, -7.04, .9, 1.9);
    cylIn(g, 2.4, 4.0, -9, .45, .8, '#7f878d');
    // murito de laja con reja negra: frente sobre Jujuy (con hueco en la galería) y lado de Córdoba, encerrando el jardín de la esquina
    const murito = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) > Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      bx(g, mx, 0, mz, along ? len : .3, .6, along ? .3 : len, '#b48a64');
      piedra(g, mx, 0, mz + (along ? .16 : 0), along ? len : .3, .6, along ? 0 : 0);
      if (along) rejaV(g, mx, .6, mz, len, .8, '#1a1a1a', .12); else { const sg = group(0, 0); g.add(sg); sg.position.set(mx - .16, 0, mz); sg.rotation.y = -Math.PI / 2; piedra(sg, 0, 0, 0, len, .6); rejaV(sg, 0, .6, .16, len, .8, '#1a1a1a', .12); }
      colLocal(g, Math.min(x0, x1) - .15, Math.min(z0, z1) - .15, Math.max(x0, x1) + .15, Math.max(z0, z1) + .15, null); };
    murito(-w / 2, -.2, -2.4, -.2); murito(-.9, -.2, w / 2, -.2); murito(-w / 2, -.2, -w / 2, -11);
    for (const x of [-w / 2, -2.4, -.9, w / 2]) { bx(g, x, 0, -.2, .45, 1.5, .45, '#b48a64'); }
    rectG(g, -w / 2, -.2, -2.4, -11, '#5f8f3e'); rectG(g, -2.4, -.2, w / 2, -1.6, '#5f8f3e');
    for (const [lx, lz, s] of [[-2.6, -1.2, 1.0], [-2.6, -3.5, .92], [-2.6, -6.5, .85], [-2.6, -9, .92], [1.4, -.9, .8]]) addBush(cx + lx, ZF + lz, s, 0);
    addTree(cx - 2.9, ZF - 4.8, .9, false, ['#4b7a30', '#3f6b2a']);
    // árboles de la vereda (aguaribay), poste de luz y cartel de la esquina
    pasto(cx - w / 2, cx + w / 2); flat.rect(-92.88, -153, -91.4, -162, .205, '#6f8f45');
    for (const x of [cx - 1.6, cx + 2.6]) addTree(x, -150.2, 1.0, false, ['#8fb04a', '#9ab85a', '#7da23f']);
    addTree(-92.2, -158, 1.05, false, ['#8fb04a', '#9ab85a']);
    poles.add(-90.8, 0, -150.4, .16, 8.5, .16, 0, '#bdb8ac'); addCol(-90.95, -150.55, -90.65, -150.25);
    { const sg = group(-92.3, -151.2); poleIn(sg, [0, 0, 0], [0, 2.9, 0], .05, '#2a3b6b');
      for (const s of [-1, 1]) signIn(sg, 'Jujuy', 0, 2.7, s * .03, 1.0, .26, '#1f3a8a', '#ffffff', s > 0 ? 0 : Math.PI);          // paralelo a Jujuy
      for (const s of [-1, 1]) signIn(sg, 'Córdoba', s * .03, 2.38, 0, 1.0, .26, '#1f3a8a', '#ffffff', s * Math.PI / 2);          // paralelo a Córdoba
      addCol(-92.4, -151.3, -92.2, -151.1); }
  }
  plazaRects.push([-89.5, -172, -56.8, ZF]);   // sin árboles ni casas al azar en estos lotes
  function rectG(g, lx0, lz0, lx1, lz1, col){   // piso dentro del lote, en coordenadas locales del grupo (grupos sin giro)
    const x0 = g.position.x + Math.min(lx0, lx1), x1 = g.position.x + Math.max(lx0, lx1), z0 = g.position.z + Math.min(lz0, lz1), z1 = g.position.z + Math.max(lz0, lz1);
    flat.rect(x0, z0, x1, z1, .06, col);
  }
}

// =========================================================================
// INTERIOR COMPLETO DE LA MANZANA DE LA COMISARÍA / JUJUY / PLAZA MALVINAS / CORREO
// (complementa el pulmón norte de sanluis_sur_oeste.js: patio trasero policial con la Armería,
//  polígono/corralón norte, patios de las 4 casas de Jujuy y patios traseros del Correo y la antena)
// =========================================================================
{
  const g = group(0, 0);
  const med = (x0, z0, x1, z1, h = 2.15, col = '#cfc7b8') => {
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, col);
    addCol(x0, z0, x1, z1, h);
  };
  const shed = (x0, z0, x1, z1, h, wCol, rCol) => {
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, wCol);
    bx(g, (x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + .24, .14, z1 - z0 + .24, rCol);
    addCol(x0, z0, x1, z1, h + .3);
    mapRects.push([x0, z0, x1, z1, rCol]);
  };
  const COPA = ['#3f6b2a', '#4b7a30', '#335924', '#557f35'];

  // 1) Patio trasero amplio de la Comisaría (donde está la Armería) + corralón/polígono norte hasta z = -183
  flat.rect(-56.7, -172.0, -40.75, -164.0, .052, '#b6b0a4');   // playón de hormigón/lajas detrás de la Comisaría
  flat.rect(-48.0, -183.0, -40.75, -172.0, .050, '#a8a296');   // patio policial norte (acceso abierto desde la Armería)
  med(-56.82, -172.0, -56.58, -164.0, 2.25, '#c8c2b6');        // medianera oeste de la Comisaría
  med(-40.82, -183.0, -40.58, -168.5, 2.25, '#d6d2c8');        // medianera este (continúa la pared de Plaza Malvinas)
  // Blancos de tiro en la pared norte del patio policial (para probar las 12 armas de la Armería)
  for (const tx of [-46.2, -44.4, -42.6]) {
    poleIn(g, [tx, 0, -182.2], [tx, 1.55, -182.2], .045, '#5a4532');
    bx(g, tx, 1.15, -182.16, .68, .82, .05, '#ece8de');
    bx(g, tx, 1.32, -182.12, .44, .44, .03, '#d93829');
    bx(g, tx, 1.44, -182.10, .20, .20, .03, '#f5f5f2');
    bx(g, tx, 1.50, -182.08, .08, .08, .03, '#d93829');
    addCol(tx - .35, -182.3, tx + .35, -182.1, 1.9);
  }
  // Tambores / cubiertas de práctica y torre chica de agua del patio policial
  for (const [bx2, bz2, col] of [[-47.2, -175.4, '#365880'], [-47.2, -176.2, '#8c3b32'], [-41.6, -178.4, '#4e555c']]) {
    cylIn(g, bx2, .46, bz2, .30, .92, col);
    addCol(bx2 - .32, bz2 - .32, bx2 + .32, bz2 + .32, .95);
  }
  for (const sx of [-47.4, -46.2]) for (const sz of [-179.4, -178.2]) poleIn(g, [sx, 0, sz], [sx, 3.2, sz], .06, '#6a7076');
  bx(g, -46.8, 3.15, -178.8, 1.4, .12, 1.4, '#5a6066');
  cylIn(g, -46.8, 3.9, -178.8, .55, 1.3, '#c8ced4');
  addCol(-47.5, -179.5, -46.1, -178.1, 4.6);

  // 2) Patios traseros de las 4 casas de Jujuy (x = -89.5 .. -56.7, z = -172.0 .. -165.0)
  flat.rect(-89.5, -172.0, -56.7, -164.8, .042, '#5e883d');
  med(-89.6, -172.0, -89.36, -164.0, 2.1, '#c9c2b4');          // cierre sobre Córdoba
  med(-82.32, -172.0, -82.08, -164.8, 2.1, '#d2cbc0');         // divisoria casas 4 / 3
  med(-76.32, -172.0, -76.08, -164.8, 2.1, '#ccc5b8');         // divisoria casas 3 / 2
  med(-67.32, -172.0, -67.08, -165.0, 2.1, '#d5cec2');         // divisoria casas 2 / 1
  // Lote 1 (-67.2..-56.7): patio de baldosas, parrilla de ladrillo, mesita y limonero
  flat.rect(-66.6, -168.4, -57.4, -165.4, .052, '#c8c1b4');
  bx(g, -58.2, 0, -171.3, 1.6, 1.05, .85, '#9e4c36'); bx(g, -58.2, 1.05, -171.3, 1.7, .10, .92, '#c8c0b4');
  bx(g, -58.2, 1.15, -171.55, 1.4, 1.1, .35, '#9e4c36'); bx(g, -58.2, 2.25, -171.55, .45, .85, .35, '#8c422f');
  addCol(-59.1, -171.8, -57.3, -170.8, 3.0);
  bx(g, -62.2, .72, -167.2, 1.6, .08, .9, '#8c623d'); for (const sx of [-.65, .65]) bx(g, -62.2 + sx, 0, -167.2, .1, .72, .7, '#5c3f28');
  addTree(-64.8, -170.0, .95, false, COPA); addBush(-60.4, -170.6, .75);
  // Lote 2 (-76.2..-67.2): galponcito/lavadero trasero, tendedero y jardín
  shed(-75.4, -171.6, -71.2, -168.6, 2.6, '#e6e0d4', '#7a7f84');
  for (const tx of [-70.2, -68.0]) poleIn(g, [tx, 0, -169.8], [tx, 1.9, -169.8], .035, '#8a8e94');
  addTree(-69.2, -170.6, .9, false, COPA); addBush(-74.6, -167.2, .7);
  // Lote 3 (-82.2..-76.2): patio con veredín, pérgola de madera y árbol
  flat.rect(-81.2, -169.4, -77.2, -165.4, .052, '#cfc8bb');
  for (const sx of [-81.0, -77.4]) for (const sz of [-169.2, -166.2]) poleIn(g, [sx, 0, sz], [sx, 2.4, sz], .06, '#6e4c32');
  for (let pz = -169.2; pz <= -166.2; pz += .6) bx(g, -79.2, 2.42, pz, 3.7, .08, .1, '#7c563a');
  addTree(-79.2, -170.6, .95, false, COPA);
  // Lote 4 (-89.5..-82.2): depósito trasero de ladrillo y arboleda
  shed(-86.2, -171.6, -82.6, -168.6, 2.65, '#c49678', '#8d4d3a');
  addTree(-87.8, -169.8, 1.05, false, COPA); addBush(-87.6, -166.8, .85);

  // 3) Patio trasero del Correo y sector detrás de Plaza Malvinas (x = -40.6 .. -30.6, z = -183.0 .. -168.8)
  flat.rect(-40.6, -183.0, -30.6, -168.8, .044, '#608a40');
  flat.rect(-34.6, -182.6, -30.6, -172.0, .050, '#c4beb2');   // patio de servicio del Correo
  shed(-39.8, -182.5, -35.2, -178.4, 2.75, '#e2ddd2', '#70767c');   // depósito trasero del Correo
  addTree(-38.2, -172.2, 1.2, false, COPA);
  addTree(-33.5, -170.6, 1.05, false, COPA);
  addBush(-37.8, -176.2, .9);

  // 4) Entorno de la antena de comunicaciones y patios traseros de Av. Centenario norte del Correo (-35.2..-26.8, -215.5..-188.2)
  flat.rect(-35.2, -215.5, -26.8, -188.2, .040, '#628a41');
  flat.rect(-34.5, -197.5, -27.5, -189.5, .048, '#bdb7ab');   // playón de la torre de comunicaciones
  shed(-34.6, -200.2, -31.2, -197.2, 2.7, '#d8dad8', '#686e74');    // casilla de equipos de la antena
  med(-35.2, -201.5, -26.8, -201.26, 2.1, '#c8c2b4');          // medianera al norte del predio de la antena
  med(-35.2, -208.5, -26.8, -208.26, 2.1, '#cfc8bc');          // divisoria de lotes sobre Av. Centenario
  addTree(-32.2, -204.8, 1.15, false, COPA);
  addTree(-31.4, -212.2, 1.2, false, COPA);
  addBush(-29.0, -203.2, .85);
  plazaRects.push([-56.7, -183.0, -30.6, -164.0], [-35.2, -215.5, -26.8, -188.2]);
}

// =========================================================================
// Jujuy lado norte, del Banco Macro hacia la esquina de Av. Centenario (fotos de Street View del usuario):
// A casa blanca con zócalo de ladrillo, postigos oscuros y baranda de hierro en la terraza + portón de reja con azulejos al patio salmón ·
// B paredón blanco con portón de garaje · C casa retirada con reja negra y jardín · D casa vieja de ladrillo blanqueado con persianas de
// madera y portón de reja verde · E casa crema con faja roja y puerta con abanico · F local con letras rojas y portón de chapa + portón marrón ·
// G esquina de ladrillo con ochava blanca y rejas trabajadas, que sigue por Av. Centenario; poste doble de hormigón y cartel de la esquina.
// =========================================================================
{
  const ZF = -137;
  // local: frente en z = 0 sobre la línea de Jujuy, +z = hacia la calle (-z), +x = hacia el Banco (oeste) = la derecha en las fotos
  const casa = (xa, xb) => { const cx = (xa + xb) / 2; return { g: group(cx, ZF, Math.PI), w: xb - xa, cx }; };
  const body = (g, x0, x1, d0, d1, h, col) => { bx(g, (x0 + x1) / 2, 0, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, col); colLocal(g, x0, -d1, x1, -d0, col); };
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const puerta = (g, x, z, w, h, col) => { bx(g, x, 0, z + .02, w + .14, h + .07, .06, '#e6e3dc'); bx(g, x, 0, z + .05, w, h, .06, col); bx(g, x - w * .33, h * .45, z + .1, .06, .06, .06, '#c9a227'); };
  const postigos = (g, x, y0, w, h, col = '#2f3a30') => { bx(g, x, y0, .03, w, h, .04, '#e9dcc8'); for (const s of [-1, 1]) bx(g, x + s * (w / 2 + w / 4), y0, .06, w / 2, h, .05, col); bx(g, x, y0 - .08, .06, w + .2, .08, .12, '#e6e3dc'); };
  const persianaMadera = (g, x, y0, w, h) => { bx(g, x, y0 - .07, .02, w + .16, h + .14, .06, '#d9d0c0'); bx(g, x, y0, .05, w, h, .04, '#8a6a45'); for (let y = y0 + .08; y < y0 + h - .05; y += .09) bx(g, x, y, .075, w, .02, .01, '#6f5236'); };
  const pastoN = (xa, xb, col = '#8f8a5a') => flat.rect(xa, -140.5, xb, -139.2, .205, col);   // franja junto al cordón
  const vereda = (xa, xb, col) => flat.rect(xa, -139.2, xb, ZF, .206, col);
  const toLocalWorld = (cx, lx, lz) => [cx - lx, ZF - lz];

  // A) casa blanca con zócalo de ladrillo, postigos oscuros, puerta de madera, baranda de hierro arriba + portón de reja con azulejos al patio
  { const { g, w, cx } = casa(-60.9, -50.9);   // w = 10 · local -5..5 (+x = oeste, hacia el banco)
    const LR = '#b5603a';
    body(g, -5, 1.6, 0, 12, 3.3, '#f2f0ea');
    for (const [x, ww] of [[-3.75, 2.3], [-.3, 2.8]]) bx(g, x, 0, .03, ww, .95, .06, LR);
    postigos(g, -3.75, 1.1, .9, 1.3); puerta(g, -1.75, 0, .9, 2.3, '#9a5a3a'); postigos(g, .5, 1.1, .9, 1.3);
    bx(g, 1.45, 0, .02, .4, 3.6, .3, LR);                                                     // pilar de ladrillo
    rejaV(g, -1.7, 3.3, -.1, 6.6, .75, '#2a2a2a', .16); for (const x of [-4.9, -1.7, 1.5]) bx(g, x, 3.3, -.1, .3, .95, .3, LR);   // baranda de la terraza
    cylIn(g, -3.8, 3.75, -3, .25, .9, '#9aa0a5'); cylIn(g, -2.6, 3.65, -2.5, .35, .2, '#b9bdc0', Math.PI / 2).rotation.set(.6, 0, 0);   // caño y antenita
    // patio: pilar blanco con azulejos, portón de reja blanco, pilar salmón con placa, murito blanco; porche salmón al fondo
    bx(g, 2.0, 0, .02, .55, 2.0, .45, '#f2f0ea'); for (const [y, c] of [[.4, '#c0392b'], [.75, '#2f6fb5'], [1.1, '#e8a33a'], [1.45, '#3a8a5a']]) bx(g, 2.0, y, .26, .4, .28, .02, c);
    rejaV(g, 3.0, .05, -.05, 1.5, 1.7, '#f2f2ee', .12); for (const y of [.6, 1.2]) cylIn(g, 3.0, y, -.03, .25, .03, '#f2f2ee', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
    bx(g, 4.05, 0, .02, .55, 2.1, .45, '#e0a37a'); bx(g, 4.05, 1.35, .26, .5, .3, .03, '#c98f68'); signIn(g, 'PORTO GRANADO', 4.05, 1.35, .28, .48, .2, '#c98f68', '#5a2a1a');
    bx(g, 4.65, 0, .02, .7, 1.4, .3, '#f2f0ea');
    colLocal(g, 1.7, -.25, 2.3, .25, null); colLocal(g, 3.8, -.25, 5, .25, null);
    body(g, 1.6, 5, 4, 12, 3.0, '#e8a07a'); bx(g, 3.3, 2.9, -3.6, 3.5, .35, .9, '#e0956c');
    { const [x0, z0] = toLocalWorld(cx, 1.6, 0), [x1, z1] = toLocalWorld(cx, 5, -4); flat.rect(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), .06, '#b55a3a'); }
    bx(g, 2.6, 0, -3.97, .85, 2.1, .05, '#4a4038'); bx(g, 4.1, 1.0, -3.97, 1.2, .8, .05, '#3b4a55');
    for (const x of [3.6, 2.3]) { cylIn(g, x, .25, -2.2, .25, .5, '#b5603a'); cylIn(g, x, .65, -2.2, .3, .35, '#4c7a30'); }
    vereda(-60.9, -50.9, '#c9b7a0'); pastoN(-60.9, -50.9); addTree(cx + 2.2, -139.9, 1.1, false, ['#c9a67a', '#b58f5a', '#9c7a45']);
  }
  // B) paredón blanco con portón de garaje grande
  { const { g, w, cx } = casa(-50.9, -46.4);   // w = 4.5
    body(g, -w / 2, w / 2, 0, 12, 3.6, '#f2f1ec');
    bx(g, 0, 0, .04, 3.0, 2.45, .06, '#f8f8f6'); bx(g, 0, 2.45, .04, 3.2, .1, .08, '#dcd9d2');
    for (const [x, y, ww, hh] of [[1.2, 2.9, 1.2, .5], [-1.6, 2.7, .6, .7]]) bx(g, x, y, .03, ww, hh, .02, '#d4d0c6');
    bx(g, 1.9, 1.5, .05, .2, .25, .04, '#c98f68');
    flat.rect(-50.9, -140.5, -46.4, ZF, .207, '#c4bfb4');                                    // entrada de cemento
  }
  // C) casa blanca retirada con reja negra al frente, jardín con plantas y galería
  { const { g, w, cx } = casa(-46.4, -39.9);   // w = 6.5 · local -3.25..3.25
    body(g, -w / 2, w / 2, 3, 12, 3.0, '#f2f1ec');
    bx(g, 1.5, .95, -2.96, 1.5, 1.2, .05, '#f8f8f6'); bx(g, 1.5, 1.0, -2.93, 1.3, 1.1, .03, '#3b4a55'); for (let k = 1; k < 4; k++) bx(g, 1.5 - .65 + k * .325, 1.0, -2.9, .03, 1.1, .02, '#f8f8f6');
    bx(g, -.6, 2.7, -2.2, 2.4, .12, 1.7, '#e6e3dc'); for (const x of [-1.7, .5]) bx(g, x, 0, -1.45, .14, 2.7, .14, '#f2f1ec');   // galería
    bx(g, -.6, 0, -2.97, .85, 2.1, .05, '#e9e9e6'); bx(g, -.6, .4, -2.93, .6, 1.4, .02, '#3b4a55');
    rejaV(g, 0, 0, -.1, w, 1.4, '#1f1f1f', .12); for (const x of [-w / 2, w / 2]) bx(g, x, 0, -.1, .25, 1.6, .25, '#f2f1ec');
    colLocal(g, -w / 2, -.25, -1.3, 0, null); colLocal(g, .2, -.25, w / 2, 0, null);           // hueco del portoncito
    { const [x0, z0] = toLocalWorld(cx, -w / 2, -.2), [x1, z1] = toLocalWorld(cx, w / 2, -3); flat.rect(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), .05, '#6a9a45'); }
    for (const [lx, s] of [[2.4, .9], [1.4, .7], [-2.6, .6]]) addBush(cx - lx, ZF - 1.4, s, 0);
    for (const lx of [-1.3, .2]) { const [x, z] = toLocalWorld(cx, lx, -1.0); poles.add(x, 0, z, .04, 1.2, .04, 0, '#2a2a2a'); trims.add(x, 1.2, z, .2, .25, .2, 0, '#2a2a2a'); }   // farolitos del jardín
    vereda(-46.4, -39.9, '#c9b7a0'); pastoN(-46.4, -39.9, '#9a9264');
    { const kx = cx - 1.2, kz = -139.7, kg = group(kx, kz); poleIn(kg, [0, 0, 0], [0, .6, 0], .03, '#3a3a3a'); bx(kg, 0, .6, 0, .9, .55, .5, '#6a6e72'); addCol(kx - .1, kz - .1, kx + .1, kz + .1); }
  }
  // D) casa vieja de ladrillo blanqueado con cornisa, persianas de madera viejas y puerta de madera; portón de reja verde al costado
  { const { g, w, cx } = casa(-39.9, -32.4);   // w = 7.5 · local -3.75..3.75
    const BLQ = '#e6ddd0';
    body(g, -3.75, 1.7, 0, 12, 4.3, BLQ);
    for (let k = 0; k < 40; k++) bx(g, R(-3.6, 1.6), R(.6, 4.0), .03, R(.3, .9), R(.08, .2), .02, pick(['#c9a48a', '#b88a70', '#d8c4b2']));   // ladrillo a la vista donde se cayó la cal
    bx(g, -1.0, 3.75, .06, 5.5, .15, .12, '#efe8dc'); bx(g, -1.0, 4.15, .03, 5.6, .25, .2, '#efe8dc'); bx(g, -1.0, 0, .04, 5.45, .55, .06, '#f2efe8');
    persianaMadera(g, -2.85, 1.0, 1.0, 1.8); persianaMadera(g, .5, 1.0, 1.0, 1.8);
    puerta(g, -1.05, 0, .85, 2.5, '#7a5a3a');
    bx(g, 1.85, 0, -2, .3, 3.0, 4, '#b88a70');                                                // medianera de ladrillo
    for (const x of [1.95, 3.6]) bx(g, x, 0, .02, .3, 2.3, .3, '#b88a70');
    bx(g, 2.78, 0, .02, 1.5, 2.15, .04, '#2f4a2f'); rejaV(g, 2.78, 0, .06, 1.5, 2.15, '#4f7a3f', .14); for (const y of [.7, 1.4]) bx(g, 2.78, y, .06, 1.5, .04, .04, '#4f7a3f');   // portón de reja verde
    colLocal(g, 1.8, -.2, 3.75, .2, null);
    vereda(-39.9, -32.4, '#b88a76'); flat.rect(-36, -139.2, -34.6, ZF, .207, '#e2dccd'); pastoN(-39.9, -32.4, '#9a9264');
    addTree(cx + 1.8, -139.9, 1.0, false, ['#c9a67a', '#b58f5a']); addTree(cx - 2.8, -139.9, 1.0, false, ['#c9a67a', '#b58f5a']);
    poles.add(cx - 2.2, 0, -139.6, .13, 6.5, .13, 0, '#d9622b'); addCol(cx - 2.35, -139.75, cx - 2.05, -139.45);
  }
  // E) casa crema con faja roja arriba y zócalo rojo, ventanas, puerta blanca con abanico, banco de madera y macetas
  { const { g, w, cx } = casa(-32.4, -26.4);   // w = 6 · local -3..3
    body(g, -w / 2, w / 2, 0, 12, 3.4, '#ecdfb8');
    bx(g, 0, 3.15, .04, w, .15, .08, '#8f3a2e'); bx(g, 0, 0, .04, w, .35, .06, '#8f3a2e');
    for (const [x, y, ww, hh] of [[-2.3, 1.6, .8, .6], [.9, 2.5, 1.2, .5]]) bx(g, x, y, .03, ww, hh, .02, '#ddd0a8');
    bx(g, -1.75, 1.05, .03, 1.0, 1.0, .05, '#e6e3dc'); bx(g, -1.75, 1.1, .06, .85, .9, .02, '#3b4a55'); bx(g, -1.75, 1.55, .08, .85, .03, .02, '#e6e3dc');
    puerta(g, .05, 0, .8, 2.2, '#f4f4f2'); bx(g, .05, 1.75, .12, .5, .25, .02, '#3b4a55'); cylIn(g, .05, 1.95, .12, .25, .02, '#3b4a55', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
    bx(g, 1.8, 1.05, .03, 1.0, 1.0, .05, '#e6e3dc'); bx(g, 1.8, 1.1, .06, .85, .9, .02, '#f2f1ec');
    bx(g, -.8, 1.3, .06, .2, .3, .1, '#b03a2a');                                              // casita de pájaros roja
    bx(g, -2.5, .45, .35, 1.4, .08, .4, '#8a6a45'); for (const x of [-3.1, -1.9]) bx(g, x, 0, .35, .08, .45, .35, '#5a4a3a');   // banco de madera
    for (const x of [1.0, 1.5]) { cylIn(g, x, .15, .3, .15, .3, '#b5603a'); cylIn(g, x, .45, .3, .2, .3, '#4c7a30'); }
    vereda(-32.4, -26.4, '#c9b7a0'); pastoN(-32.4, -26.4, '#8a7a5a'); addTree(cx + .7, -139.9, 1.0, false, ['#c9a67a', '#b58f5a']);
  }
  // F) imprenta: letras rojas verticales "IMPRENTA" y portón de chapa con barrotes oxidado, enredadera arriba; portón marrón de chapa al lado
  { const { g, w, cx } = casa(-26.4, -21.4);   // w = 5 · local -2.5..2.5 (+x = oeste)
    body(g, -.1, 2.5, 0, 10, 2.8, '#ebe4d6');
    bx(g, 1.35, 0, .04, 1.9, 2.2, .05, '#9a6a48'); rejaV(g, 1.35, .9, .08, 1.9, 1.3, '#6a4a30', .16); bx(g, 1.35, 0, .08, 1.9, .9, .03, '#8a5638');
    bx(g, 1.35, 2.3, .05, 2.2, .1, .06, '#c0392b');
    { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ebe4d6'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#d0302a'; x.font = 'bold 30px Arial'; x.textAlign = 'center'; [...'IMPRENTA'].forEach((ch, i) => x.fillText(ch, 32, 30 + i * 29));
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.4, 1.9), lam({ map: t })); m.position.set(.2, 1.15, .03); g.add(m); }
    for (let k = 0; k < 8; k++){ const [x, z] = toLocalWorld(cx, R(-.1, 2.4), -.15); crowns.add(x, R(2.6, 3.1), z, .55, .4, .35, R(0, 6), pick(['#3f6b2a', '#4c7a30', '#55803a'])); }   // enredadera que asoma arriba
    bx(g, -1.3, 0, -.05, 2.4, 2.2, .06, '#7a4a32'); for (let x = -2.4; x < -.1; x += .2) bx(g, x, 0, -.01, .03, 2.2, .02, '#5f3826');   // portón marrón
    colLocal(g, -2.5, -.2, -.1, .1, null);
    vereda(-26.4, -21.4, '#c4bfb4'); pastoN(-26.4, -21.4, '#8a7a5a');
  }
  // G) esquina de ladrillo viejo con ochava blanca, zócalo y cornisa blancos, ventanas con rejas trabajadas; sigue por Av. Centenario
  {
    const LAD = '#a8735a', BLc = '#f0efea', foot = [[-21.4, ZF], [-16, ZF], [-13.5, -134.5], [-13.5, -120], [-21.4, -120]];
    extrudePoly(foot, 0, 4.3, LAD); extrudePoly(foot, 4.3, .18, BLc);
    addCol(-21.4, -134.5, -13.5, -120); addCol(-21.4, ZF, -16, -134.5); addCol(-16, -136, -14.5, -134.5); mapRects.push([-21.4, -137, -13.5, -120, LAD]);
    const rejaTrab = (gg, x, y0, w, h) => { bx(gg, x, y0, .03, w, h, .04, '#3b4a55'); rejaV(gg, x, y0, .08, w, h, '#f2f2ee', .1); for (let k = 0; k < 3; k++) cylIn(gg, x, y0 + h * (k + .5) / 3, .09, Math.min(w, h / 3) * .32, .03, '#f2f2ee', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0); bx(gg, x, y0 - .1, .05, w + .3, .12, .12, BLc); bx(gg, x, y0 + h + .05, .05, w + .3, .14, .12, BLc); };
    // frente sobre Jujuy (mira al -z)
    { const gj = group(-18.7, ZF, Math.PI);   // local +x = oeste
      bx(gj, 0, 0, .03, 5.4, .75, .06, BLc); bx(gj, 0, 3.85, .05, 5.5, .2, .12, BLc); for (const y of [3.1, 3.4]) bx(gj, 0, y, .04, 5.4, .06, .06, '#8f5e48');
      rejaTrab(gj, -1.3, .9, 1.0, 1.9); rejaTrab(gj, 1.5, .9, 1.0, 1.9); }
    // ochava blanca con puerta con reja
    { const go = group(-14.75, -135.75, Math.PI * 3 / 4);
      bx(go, 0, 0, .03, 3.6, 4.3, .08, BLc); bx(go, 0, 4.1, .1, 3.7, .3, .15, '#e2ddd2'); bx(go, 0, 3.4, .1, 2.6, .12, .1, '#e2ddd2');
      bx(go, 0, 0, .09, 1.2, 2.4, .04, '#3b4a55'); rejaV(go, 0, 0, .13, 1.2, 2.4, '#f2f2ee', .1); bx(go, 0, 0, .3, 1.5, .15, .4, '#c9c6bd'); }
    // frente sobre Av. Centenario (mira al +x): anexo blanco junto a la ochava y ladrillo con ventanas y puerta
    { const ga = group(-13.5, -127.25, Math.PI / 2);   // local +x = hacia el norte (-z), local z -> +x mundo (foto 1 de la cuadra hacia Dr. Brunet)
      // anexo blanco más bajo junto a la ochava, con ventana enrejada
      bx(ga, 5.75, 0, .04, 3.0, 3.1, .1, BLc); bx(ga, 5.75, 3.0, .08, 3.1, .15, .2, '#e2ddd2'); bx(ga, 5.75, 1.1, .1, 1.2, 1.0, .04, '#3b4a55'); rejaV(ga, 5.75, 1.1, .14, 1.2, 1.0, '#2a2a2a', .1);
      // ladrillo viejo: zócalo de cemento gris, dinteles revocados y cornisa
      bx(ga, -1.1, 0, .03, 10.3, .7, .06, '#9a948a'); bx(ga, -1.1, 3.95, .05, 10.4, .2, .14, '#8f5e48');
      for (const x of [3.05, 1.35, -.75, -3.45, -5.75]) bx(ga, x, 2.7, .04, 1.2, .35, .05, '#b9b2a6');
      // ventana con marco revocado y reja, puerta de madera, puerta doble blanca, puerta doble con banderola y ventana con reja
      bx(ga, 3.05, .75, .04, 1.4, 1.75, .05, '#d9d2c4'); bx(ga, 3.05, .95, .08, 1.0, 1.3, .03, '#3b4a55'); rejaV(ga, 3.05, .95, .11, 1.0, 1.3, '#6a6a6a', .12);
      bx(ga, 1.35, 0, .05, .9, 2.3, .05, '#7a5a3a');
      bx(ga, -.75, .1, .05, 1.05, 2.3, .05, '#f2f2ee'); bx(ga, -.75, .1, .08, .04, 2.3, .02, '#c9c6bd'); for (const s of [-1, 1]) bx(ga, -.75 + s * .26, 1.0, .09, .3, 1.0, .02, '#3b4a55');
      bx(ga, -3.45, .1, .05, 1.0, 2.6, .05, '#f2f2ee'); bx(ga, -3.45, 2.3, .09, .9, .3, .02, '#3b4a55'); for (const s of [-1, 1]) bx(ga, -3.45 + s * .25, 1.0, .09, .28, 1.0, .02, '#3b4a55');
      rejaTrab(ga, -5.75, .9, .9, 1.8); }
    // poste doble de hormigón en el cordón de Jujuy y cartel de la esquina
    { const pg = group(-17.6, -139.8); for (const s of [-1, 1]) poleIn(pg, [s * .35, 0, 0], [s * .35, 8, 0], .14, '#c9c4b8'); for (const y of [2.6, 5.4, 7.6]) bx(pg, 0, y, 0, .95, .35, .32, '#c9c4b8'); addCol(-18.1, -140, -17.1, -139.6); }
    { const sg = group(-10.6, -139.6); poleIn(sg, [0, 0, 0], [0, 2.9, 0], .05, '#2a3b6b');
      for (const s of [-1, 1]) signIn(sg, 'Av. Centenario', s * .03, 2.7, 0, 1.2, .26, '#1f3a8a', '#ffffff', s * Math.PI / 2);
      for (const s of [-1, 1]) signIn(sg, 'Jujuy', 0, 2.38, s * .03, .9, .26, '#1f3a8a', '#ffffff', s > 0 ? 0 : Math.PI);
      addCol(-10.7, -139.7, -10.5, -139.5); }
    vereda(-21.4, -13.5, '#c4bfb4'); pastoN(-21.4, -13.5, '#6f8f45'); flat.rect(-11.6, -136, -9, -120, .205, '#6f8f45');
  }
  plazaRects.push([-60.8, -137, -13.5, -118]);   // sin árboles ni casas al azar en estos lotes
}

// =========================================================================
// Av. Centenario lado oeste, de la esquina de Jujuy hacia Dr. Brunet, hasta la Farmacia Ferretti (fotos de Street View del usuario):
// H1 sigue el ladrillo viejo: persiana de enrollar y portón de madera enrollable · H2 ladrillo más bajo con puerta blanca y persiana ·
// H3 frente rojo-anaranjado con portón blanco, vidriera con toldito negro y tramo de ladrillo con portón de madera ·
// H4 casa beige con pilastras naranjas, retirada detrás de una reja negra · H5 dos plantas: planta baja de ladrillo con ventanas de arco
// y arriba violeta · H5b angosta verde con ventanal de arco arriba · H6 dos plantas beige con planta baja de piedra ·
// H7 dos plantas blanca con fajas horizontales, balcón con baranda roja y logo rosa · Farmacia Ferretti en la esquina de Dr. Brunet.
// =========================================================================
{
  const XL = -13.5;
  // local: frente en z = 0 sobre la línea de la avenida, +z = hacia la avenida (+x), +x = hacia Jujuy (-z) = la derecha en las fotos
  const casa = (zN, zS) => { const zc = (zN + zS) / 2; return { g: group(XL, zc, Math.PI / 2), w: zS - zN, zc }; };
  const body = (g, x0, x1, d0, d1, h, col) => { bx(g, (x0 + x1) / 2, 0, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, col); colLocal(g, x0, -d1, x1, -d0, col); };
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const enrollar = (g, x, y0, w, h, col, lin) => { bx(g, x, y0, .04, w, h, .05, col); for (let y = y0 + .1; y < y0 + h - .04; y += .1) bx(g, x, y, .07, w, .02, .01, lin); bx(g, x, y0 + h, .06, w + .1, .18, .1, lin); };
  const puerta = (g, x, z, w, h, col) => { bx(g, x, 0, z + .02, w + .14, h + .07, .06, '#e6e3dc'); bx(g, x, 0, z + .05, w, h, .06, col); bx(g, x - w * .33, h * .45, z + .1, .06, .06, .06, '#c9a227'); };
  const arco = (g, x, y0, w, h, glass = '#dfe8ec', marco = '#f2f2ee') => {   // ventana / puerta con medio punto
    bx(g, x, y0, .05, w, h - w / 2, .05, glass); const a = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 16, 0, Math.PI), lam({ color: glass })); a.position.set(x, y0 + h - w / 2, .08); g.add(a);
    for (const s of [-1, 1]) bx(g, x + s * (w / 2 + .05), y0, .07, .1, h - w / 2, .08, marco); const r = new THREE.Mesh(new THREE.TorusGeometry(w / 2 + .05, .05, 6, 16, Math.PI), lam({ color: marco })); r.position.set(x, y0 + h - w / 2, .08); g.add(r); bx(g, x, y0 + (h - w / 2) * .55, .09, w, .04, .03, marco); };
  const pasto = (zN, zS, col = '#8a8a5a') => flat.rect(-10.6, zN, -9, zS, .205, col);
  const vereda = (zN, zS, col) => flat.rect(-13.5, zN, -10.6, zS, .206, col);
  const arbol = (z, s = 1, cols = ['#c9a67a', '#b58f5a', '#9c7a45']) => addTree(-9.8, z, s, false, cols);
  const LAD = '#9a5a42', ZOC = '#9a948a';

  // H1) sigue el ladrillo viejo de la esquina: persiana de enrollar y portón de madera enrollable
  { const { g, w, zc } = casa(-120, -112);   // w = 8 · local -4..4 (+x = norte)
    body(g, -w / 2, w / 2, 0, 12, 4.3, LAD);
    bx(g, 0, 0, .03, w, .7, .06, ZOC); bx(g, 0, 3.95, .05, w + .05, .2, .14, '#8f5e48');
    enrollar(g, 2.1, .7, 1.3, 1.6, '#c9b89a', '#a89878'); bx(g, 2.1, 2.7, .05, 1.5, .35, .05, '#b9b2a6');
    enrollar(g, -1.6, 0, 1.5, 2.45, '#7a4a32', '#5f3826'); bx(g, -1.6, 2.85, .05, 1.7, .35, .05, '#b9b2a6');
    for (const [x, y, ww, hh] of [[0, .9, .8, .5], [3.4, 1.4, .5, .9], [-3.2, 2.0, .9, .5]]) bx(g, x, y, .04, ww, hh, .02, '#8a4e3a');
    vereda(-120, -112, '#b8826e'); pasto(-120, -115.3); pasto(-113.5, -112); flat.rect(-10.6, -115.3, -9, -113.5, .2058, '#b8826e'); arbol(zc - 2.2, 1.05);
  }
  // H2) ladrillo más bajo con zócalo gris, puerta blanca y persiana blanca de enrollar
  { const { g, w, zc } = casa(-112, -106.5);   // w = 5.5
    body(g, -w / 2, w / 2, 0, 12, 3.3, '#8f5a44');
    bx(g, 0, 0, .03, w, .6, .06, ZOC); bx(g, 0, 3.2, .05, w, .12, .1, '#7f4e3a');
    puerta(g, 1.65, 0, .9, 2.2, '#f2f2ee'); for (const s of [-1, 1]) bx(g, 1.65 + s * .22, 1.1, .1, .3, .8, .02, '#3b4a55');
    enrollar(g, -.6, .75, 1.5, 1.15, '#f2f2ee', '#d9d6cf'); bx(g, -2.3, .2, .05, .3, .2, .03, '#5a5a5a');
    pasto(-112, -106.5, '#7d8f4c'); vereda(-112, -106.5, '#b5ab9a');
  }
  // H3) frente rojo-anaranjado: portón blanco con ventanitas, cartelito, vidriera con toldito negro y luces; tramo de ladrillo retirado con portón de madera
  { const { g, w, zc } = casa(-106.5, -96.5);   // w = 10 · local -5..5
    const RO = '#c1532f';
    body(g, -1.6, w / 2, 0, 12, 3.7, RO); body(g, -w / 2, -1.6, .6, 12, 3.6, '#9a5a42');
    bx(g, 1.7, 3.0, .05, 6.6, .12, .1, '#a8452a'); bx(g, 1.7, 3.6, .05, 6.7, .15, .12, '#a8452a');
    bx(g, 3.4, 0, .04, 2.3, 2.3, .05, '#f8f8f6'); bx(g, 3.4, 0, .08, .03, 2.3, .02, '#d9d6cf'); for (const x of [2.7, 3.4, 4.1]) bx(g, x, 1.75, .08, .5, .25, .02, '#3b4a55');
    bx(g, 1.85, 1.9, .06, .45, .35, .03, '#f2f2ee'); signIn(g, 'B Sito', 1.85, 1.9, .08, .4, .25, '#f2f2ee', '#3a3a3a');
    bx(g, -.2, 0, .03, 2.7, 2.4, .05, '#1f1f1f'); bx(g, -.2, .45, .06, 2.3, 1.85, .02, '#2e3a44'); bx(g, -.2, .4, .07, .05, 1.9, .03, '#1f1f1f');
    bx(g, -.2, 0, .05, 2.7, .45, .06, '#f2f2ee');
    boxIn(g, -.2, 2.65, .35, 2.9, .06, .7, '#1f1f1f', -.15); for (let k = 0; k < 6; k++){ const l = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), lam({ color: 0xfff1c0, emissive: 0x6a5a20 })); l.position.set(-1.4 + k * .48, 2.5, .62); g.add(l); }
    bx(g, -3.3, 0, -.55, 2.5, 2.4, .06, '#9a4a30'); for (let x = -4.45; x < -2.1; x += .25) bx(g, x, 0, -.51, .03, 2.4, .02, '#7a3a24');   // portón de madera
    bx(g, -3.3, 2.45, -.55, 3.4, .25, .06, '#2f2f2f'); for (const x of [-4.9, -1.7]) bx(g, x, 0, -.3, .15, 3.6, .6, '#8f5a44');
    bx(g, -1.1, 0, -.1, .3, 1.4, .4, '#3a3a3a');                                           // cartel de pie
    vereda(-106.5, -96.5, '#c9b7a0'); pasto(-106.5, -101.5, '#6f8f45'); pasto(-100.5, -96.5, '#6f8f45'); arbol(zc + .4, 1.1);
    for (const [z0, z1] of [[-106.2, -103.6], [-99.6, -96.8]]) flat.rect(-10.6, z0, -9, z1, .2058, '#bdb6aa');   // entradas de autos (sin pasto ni cordón)
    { const rg = group(-11.5, zc - 1.1); for (let k = 0; k < 3; k++) poleIn(rg, [-.4 + k * .4, 0, -.3], [-.4 + k * .4, 0, .3], .02, '#8a8a8a'); }   // bicicletero
  }
  // H4) casa beige con pilastras naranjas, retirada, con reja negra moderna al frente (portón y portoncito)
  { const { g, w, zc } = casa(-96.5, -87.5);   // w = 9 · local -4.5..4.5
    const BE = '#d9cbb5', NA = '#e08a3c';
    body(g, -w / 2, 2.6, 3.4, 12, 3.1, BE); body(g, 2.6, w / 2, 1.8, 12, 3.3, '#ddd0bc');
    for (const x of [-4.35, -.9, 2.6, 4.35]) bx(g, x, 0, x > 2 ? -1.75 : -3.35, .35, x > 2 ? 3.3 : 3.1, .12, NA);
    for (const x of [-3.0, -1.7]) { bx(g, x, 1.0, -3.36, 1.1, 1.1, .05, '#e9e6de'); bx(g, x, 1.05, -3.33, .95, 1.0, .02, '#3b4a55'); }
    bx(g, .7, 0, -4.2, 1.0, 2.2, .05, '#7a5a3a'); bx(g, .7, 2.6, -3.8, 2.6, .12, 1.0, BE);
    bx(g, 3.6, 1.6, -1.78, .5, .4, .03, '#f2f2ee');
    rejaV(g, -1.2, .1, -.1, 6.6, 1.5, '#1f1f1f', .9); bx(g, -1.2, .1, -.1, 6.6, .06, .06, '#1f1f1f'); bx(g, -1.2, 1.55, -.1, 6.6, .06, .06, '#1f1f1f');
    rejaV(g, 3.0, .1, -.1, 2.6, 1.5, '#1f1f1f', .9); for (const x of [-4.5, 2.1, 4.4]) bx(g, x, 0, -.1, .12, 1.65, .12, '#1f1f1f');
    bx(g, 3.3, .05, -.08, 1.6, 1.5, .02, '#2a2a2a');                                          // panel del portón de autos
    colLocal(g, -4.5, -.2, 1.0, 0, null); colLocal(g, 1.9, -.2, 4.5, 0, null);
    { const gg = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.4), new THREE.MeshLambertMaterial({ color: 0x2a2a2a, transparent: true, opacity: .25, side: THREE.DoubleSide })); gg.position.set(-1.2, .85, -.1); g.add(gg); }
    flat.rect(-13.5 - 3.4, zc - 4.5, -13.5, zc + 4.5, .06, '#c9c3b6');
    for (const [lx, s] of [[-2.4, .5], [-.4, .45]]) addBush(XL - 2.4, zc - lx, s, 0);
    vereda(-96.5, -87.5, '#c9b7a0'); pasto(-96.5, -87.5, '#6f8f45'); arbol(zc + 1.3, .9);
    flat.rect(-10.6, -96.4, -9, -93.6, .2058, '#bdb6aa');   // entrada de autos frente al portón
    { const kx = -10.2, kz = zc - 5.1, kg = group(kx, kz); poleIn(kg, [0, 0, 0], [0, .65, 0], .03, '#3a3a3a'); bx(kg, 0, .65, 0, .9, .55, .5, '#5a5e62'); addCol(kx - .1, kz - .1, kx + .1, kz + .1); }
  }
  // H5) dos plantas: planta baja de ladrillo con ventanas de arco y puerta, planta alta violeta con ventanita; faroles
  { const { g, w, zc } = casa(-87.5, -80);   // w = 7.5 · local -3.75..3.75
    body(g, -w / 2, w / 2, 0, 12, 3.0, '#9a4a35'); bx(g, 0, 3.0, -6, w, 3.0, 12, '#8a6fb0');
    bx(g, 0, 2.95, .1, w + .1, .15, .3, '#ece9e2'); bx(g, 0, 6.0, -.05, w + .1, .2, .25, '#7c63a0');
    arco(g, 2.0, .3, 1.1, 2.2); arco(g, .55, .3, 1.0, 2.2, '#c9d8e0'); puerta(g, -1.1, 0, .85, 2.3, '#4a3a30'); arco(g, -2.55, 0, 1.0, 2.5);
    bx(g, .9, 3.8, .03, .9, .6, .05, '#3b4a55'); for (const x of [-3.4, 3.4]) { bx(g, x, 2.3, .06, .1, .3, .12, '#2a2a2a'); const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), lam({ color: 0xf6f3ea, emissive: 0x2a2a22 })); l.position.set(x, 2.55, .2); g.add(l); }
    bx(g, -1.9, 1.2, .05, .3, .3, .04, '#f2f2ee');
    vereda(-87.5, -80, '#c9c3b6'); pasto(-87.5, -80, '#6f8f45'); arbol(zc, 1.05);
    { const rg = group(-11.4, zc + 2.6); for (let k = 0; k < 3; k++) poleIn(rg, [0, 0, -.4 + k * .4], [0, .5, -.4 + k * .4], .02, '#8a8a8a'); }
  }
  // H5b) angosta: arriba verde con ventanal de arco de madera, abajo ladrillo con puerta de madera, puerta de vidrio y ventanita redonda
  { const { g, w, zc } = casa(-80, -76);   // w = 4 · local -2..2
    body(g, -w / 2, w / 2, 0, 12, 3.0, '#9a4a35'); bx(g, 0, 3.0, -6, w, 3.0, 12, '#7fd06a'); bx(g, 0, 2.95, .1, w + .1, .15, .3, '#ece9e2'); bx(g, 0, 6.0, -.05, w + .2, .15, .3, '#6fb85a');
    arco(g, 0, 3.4, 1.4, 1.9, '#e8e0d0', '#7a5a3a');
    puerta(g, -1.3, 0, .8, 2.3, '#7a5a3a'); bx(g, .1, .15, .05, 1.0, 2.2, .05, '#f2f2ee'); bx(g, .1, .3, .08, .8, 1.9, .02, '#c9d8e0');
    cylIn(g, 1.35, 1.6, .06, .22, .05, '#f2f2ee', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0); cylIn(g, 1.35, 1.6, .09, .16, .02, '#3b4a55', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
    vereda(-80, -76, '#c9c3b6'); pasto(-80, -76, '#6f8f45');
  }
  // H6) dos plantas beige: planta baja de piedra clara con persiana de enrollar y puerta; arriba ventana y aire acondicionado
  { const { g, w, zc } = casa(-76, -70.5);   // w = 5.5
    body(g, -w / 2, w / 2, 0, 12, 3.0, '#cfc6b2'); bx(g, 0, 3.0, -6, w, 3.3, 12, '#d8c4a2'); bx(g, 0, 6.3, -.05, w + .1, .15, .2, '#c4b08e');
    for (let y = .3; y < 3; y += .3) bx(g, 0, y, .02, w, .02, .02, '#b8ae98');
    enrollar(g, 1.2, .9, 1.3, 1.2, '#f2f2ee', '#d9d6cf'); puerta(g, -1.5, 0, .85, 2.2, '#6e3a2a');
    bx(g, .2, 3.7, .03, 1.3, 1.1, .05, '#3b4a55'); bx(g, -1.7, 4.3, .2, .8, .5, .3, '#efefec');
    vereda(-76, -70.5, '#c9c3b6'); pasto(-76, -70.5, '#7d8f4c'); arbol(zc + .5, .8, ['#4b7a30', '#5e8a3a', '#557f35']);
  }
  // H7) dos plantas blanca con fajas horizontales, puerta doble de madera, vidriera, persiana; balcón retirado con baranda roja; logo rosa
  { const { g, w, zc } = casa(-70.5, -63.5);   // w = 7 · local -3.5..3.5
    body(g, -w / 2, w / 2, 0, 12, 4.2, '#f2f1ec');
    for (let y = 3.0; y < 4.2; y += .2) bx(g, 0, y, .03, w, .04, .05, '#d9d6cf');
    bx(g, 0, 0, .03, w, .45, .05, '#cfcbc2');
    bx(g, 2.2, .45, .04, 1.6, 1.8, .05, '#3b4a55'); bx(g, 2.2, .45, .07, 1.7, .05, .04, '#f2f2ee');
    bx(g, .2, 0, .04, 1.1, 2.3, .05, '#a08a6a'); bx(g, .2, 0, .08, .03, 2.3, .02, '#7a6a50');
    enrollar(g, -2.2, .7, 1.7, 1.5, '#f2f2ee', '#d9d6cf');
    bx(g, 1.4, 3.35, .06, .55, .35, .04, '#e88aa8'); bx(g, 1.4, 3.6, .06, .2, .2, .04, '#e88aa8');
    bx(g, 0, 4.2, -4.5, w, 2.6, 5, '#ece9e2'); bx(g, 0, 4.2, -.4, w, .9, .08, '#9a3a2a'); for (let x = -3.3; x < 3.4; x += .35) bx(g, x, 4.2, -.38, .05, .9, .05, '#9a3a2a');   // balcón con baranda roja
    bx(g, -1.2, 4.5, -1.98, 2.2, 1.2, .05, '#3b4a55'); bx(g, 1.8, 5.6, -1.8, .8, .5, .3, '#efefec');
    vereda(-70.5, -63.5, '#c9c3b6'); pasto(-70.5, -63.5, '#7d8f4c'); arbol(zc - 1.6, 1.0);
  }
  // FARMACIA FERRETTI (esquina Av. Centenario y Dr. Brunet): crema con banda verde, zócalo de piedra clara, vidriera y puerta sobre la avenida,
  // pilastra verde, cruz verde, cartel grande arriba y frente sobre Dr. Brunet con ventanas de persiana
  {
    const ZB = -55.5, XF = -26, CRM = '#f2ecd8', VE = '#2e9a4a', PIE = '#d6cdb8', OCH = 3.6;   // ochava con catetos de 3,6 m (frente de ~5 m)
    const FOOT = [[XF, -63.5], [XL, -63.5], [XL, ZB - OCH], [XL - OCH, ZB], [XF, ZB]];
    extrudePoly(FOOT, 0, 4.6, CRM); extrudePoly(FOOT, 4.6, .15, '#e2dccb');
    addCol(XF, -63.5, XL, ZB - OCH); addCol(XF, ZB - OCH, XL - OCH, ZB); addCol(XL - OCH, ZB - OCH, XL - OCH / 2, ZB - OCH / 2); mapRects.push([XF, -63.5, XL, ZB, CRM]);
    // OCHAVA (la entrada): puerta de vidrio doble, vidrieras a los lados, banda verde y el cartel grande arriba
    { const ax = XL, az = ZB - OCH, bx2 = XL - OCH, bz = ZB, len = Math.hypot(bx2 - ax, bz - az);
      const g = group((ax + bx2) / 2, (az + bz) / 2, Math.PI / 4);   // +z del grupo mira hacia la esquina (+x, +z)
      bx(g, 0, 0, .03, len, .8, .06, PIE); for (let k = 0; k < 9; k++) bx(g, -len / 2 + .3 + k * .55, R(.1, .6), .07, .45, .12, .02, '#c4b89e');
      bx(g, 0, 2.75, .2, len + .1, .2, .45, VE);
      bx(g, 0, 0, .04, 1.7, 2.45, .06, '#f2f2ee'); for (const s of [-1, 1]) bx(g, s * .4, .05, .08, .7, 2.25, .02, '#3b4a55'); bx(g, 0, 0, .09, .05, 2.35, .02, '#f2f2ee');
      bx(g, 0, 0, .35, 2.0, .12, .6, '#c9c6bd');                                              // escalón de la entrada
      for (const s of [-1, 1]) { bx(g, s * 1.7, .8, .04, 1.2, 1.55, .06, '#f2f2ee'); bx(g, s * 1.7, .85, .08, 1.05, 1.45, .02, '#3b5a6a'); }
      { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = CRM; x.fillRect(0, 0, 512, 160);
        x.textAlign = 'center'; x.fillStyle = '#c8261e'; x.font = 'bold 22px Arial'; x.fillText('Farmacia', 256, 32); x.fillStyle = '#1f8a3a'; x.font = 'bold 62px Arial'; x.fillText('Ferretti', 256, 92);
        x.fillStyle = '#c8261e'; x.font = 'bold 20px Arial'; x.fillText('Farmacia - Perfumería - Accesorios', 256, 124); x.strokeStyle = '#c8261e'; x.lineWidth = 3; x.beginPath(); x.moveTo(140, 140); x.bezierCurveTo(220, 128, 290, 152, 372, 138); x.stroke();
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(len - .4, 1.45), lam({ map: t })); m.position.set(0, 3.75, .04); g.add(m); }
      bx(g, 1.9, 3.95, .1, .35, .3, .05, '#3a3d40');
    }
    // frente sobre la avenida (mira al +x): vidriera, pilastra verde, cruz verde y aire acondicionado — local +x = norte
    { const zs = ZB - OCH, zn = -63.5, g = group(XL, (zs + zn) / 2, Math.PI / 2), L = zs - zn;   // L = 4.4
      bx(g, 0, 0, .03, L, .8, .06, PIE); bx(g, 0, 2.75, .2, L + .1, .2, .45, VE); bx(g, L / 2 - .2, 0, .06, .4, 4.6, .14, VE);
      bx(g, -.3, .8, .04, 2.6, 1.6, .06, '#f2f2ee'); bx(g, -.3, .85, .08, 2.4, 1.5, .02, '#3b5a6a'); for (let k = 0; k < 5; k++) bx(g, -1.3 + k * .5, 1.0 + (k % 3) * .35, .1, .3, .25, .1, pick(['#e8f0f4', '#8ac9e8', '#f2c21b', '#e88aa8']));
      { const cg = group(0, 0); g.add(cg); cg.position.set(L / 2 - .8, 3.3, .5); bx(cg, 0, -.35, 0, .25, .7, .12, VE); bx(cg, 0, -.12, 0, .7, .25, .12, VE); poleIn(cg, [0, 0, -.1], [0, 0, -.5], .03, '#888'); }
      bx(g, 1.0, 3.9, .25, .8, .5, .3, '#efefec'); cylIn(g, 1.6, .25, .35, .22, .5, '#5a5a5a');
    }
    // frente sobre Dr. Brunet (mira al +z), según la foto: portón blanco doble con 3 ventanitas, persiana de ventana, persiana de puerta,
    // ventana-vidriera con marco, rejilla arriba y la banda verde fina corrida — local +x = este (hacia la ochava)
    { const xw = XF, xe = XL - OCH, g = group((xw + xe) / 2, ZB, 0), L = xe - xw;   // L = 8.9 · local -4.45..4.45
      bx(g, 0, 0, .03, L, .45, .06, PIE); for (let k = 0; k < 14; k++) bx(g, -4.2 + k * .62, .12, .07, .5, .1, .02, '#c4b89e');
      bx(g, 0, 2.7, .25, L + .1, .1, .5, VE);
      bx(g, -3.75, 0, .04, 1.3, 2.45, .06, '#f2f2ee'); bx(g, -3.75, 0, .08, .03, 2.4, .02, '#d9d6cf');      // portón blanco doble
      for (const x of [-4.15, -3.75, -3.35]) bx(g, x, 1.95, .08, .28, .22, .02, '#3b4a55');
      for (const x of [-3.9, -3.6]) bx(g, x, .2, .08, .2, 1.5, .02, '#e6e3dc');
      enrollar(g, -2.0, .8, 1.05, 1.6, '#e6e1d2', '#cfc8b4');                                               // persiana de ventana
      enrollar(g, 0, 0, .95, 2.35, '#e6e1d2', '#cfc8b4');                                                    // persiana de puerta
      bx(g, 1.8, .55, .04, 1.35, 1.85, .08, '#e9e4d6'); bx(g, 1.8, .65, .09, 1.15, 1.65, .02, '#3b5a6a');   // ventana-vidriera
      bx(g, 1.8, .65, .11, .04, 1.65, .02, '#e9e4d6'); bx(g, 2.15, .7, .12, .3, 1.0, .1, '#5fd06a'); bx(g, 1.45, .7, .12, .35, .5, .1, '#e8f0f4');
      bx(g, 1.8, .45, .12, 1.4, .08, .2, '#d6cdb8');                                                        // alféizar
      bx(g, 3.65, 3.85, .03, .3, .2, .03, '#2a2a2a'); bx(g, 1.2, .12, .05, .25, .18, .03, '#6a6a6a');
    }
    // vereda: pasto con cordón amarillo en la esquina, arbustos pelados y árbol
    flat.rect(-13.5, -63.5, -10.6, ZB, .206, '#c4bfb4'); pasto(-63.5, -55.5, '#6f8f45'); arbol(-62, 1.15);
    flat.rect(XF, ZB, XL - OCH, ZB + 1.9, .206, '#b8a99a'); flat.rect(XF, ZB + 1.9, -13.5, ZB + 3.5, .205, '#6f8f45');
    addTree(-24.3, -53.4, .75, false, ['#9c7a45', '#8a6a3a']); addTree(-22.5, -53.3, .5, false, ['#9c7a45', '#8a6a3a']); addTree(-16.5, -53.2, .45, false, ['#9c7a45', '#8a6a3a']);
    { const cg = group(-23.6, -54.2); bx(cg, 0, .1, 0, .65, .5, .35, '#3a3a3a'); bx(cg, 0, .15, 0, .55, .4, .28, '#9cb0c8'); for (const s of [-1, 1]) bx(cg, s * .28, 0, 0, .04, .6, .04, '#3a3a3a'); }   // canasto de basura
    mapLabels.push([-20, -59.5, 'Farm. Ferretti']);
  }
  plazaRects.push([-42, -120, -13.5, -55.5]);   // sin árboles ni casas al azar en estos lotes
}

// =========================================================================
// Esquina Av. Centenario y Dr. Brunet (lado sur de Brunet, enfrente de la Ferretti): vieja estación de servicio con el kiosco "Lo del Ariga".
// Playón de cemento sin cordón, casilla blanca con paneles rojos y alero redondo sobre una columna, letras "ESTACION DE SERVICIO",
// aleta con torrecita de hierro; atrás galpón blanco con dos portones (uno tapiado con ladrillo), tapial blanco manchado,
// casa con pilastras rosadas sobre Brunet; sobre la avenida edificio blanco con portón de franja roja y el cartel viejo vacío.
// =========================================================================
{
  const WH = '#f2f0ea', RJ = '#c8442a';
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const textoPlano = (txt, w, h, col, font) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = col; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 512, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .3, side: THREE.DoubleSide })); };
  // playón de cemento (con vereda sin cordón sobre Brunet y la avenida) y manchas de tierra
  // forma (dibujo del usuario): playón en L abierto a las dos calles; atrás, el frente del galpón mira a la avenida (x = -31, de Brunet a z -26.6),
  // escalón hasta x -26.2 y la pared norte del edificio de la avenida (z = -24) hasta la esquina de la avenida
  // playón de cemento continuo (con zócalo/rampa en el escalón de vereda para que nunca asome línea verde!)
  flat.rect(-31, -40.2, -12.8, -24, .07, '#c9c5ba'); flat.rect(-31, -43, -13.5, -39.5, .2058, '#c9c5ba'); flat.rect(-13.5, -43, -9, -24, .2058, '#c9c5ba');
  { const sk = group(0, 0);
    bx(sk, -13.5, .06, -31.75, .08, .146, 15.5, '#c1bdb2');
    bx(sk, -22.25, .06, -39.5, 17.5, .146, .08, '#c1bdb2'); }
  for (const [x, z, w, d] of [[-27, -36, 2.4, 1.2], [-24, -38, 1.6, .9], [-19, -26.5, 2.0, 1.0], [-28.5, -30, 1.4, 1.6]]) flat.rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2, .075, '#a89a7a');
  flat.rect(-54, -29, -44, -13, .06, '#a8a088'); mapRects.push([-31, -39.5, -13.5, -24, '#c9c5ba']);
  // KIOSCO "Lo del Ariga" (vieja estación de servicio estilo racionalista / art-decó):
  // casilla blanca con esquinas delanteras redondeadas, zócalo rojo, ventanas curvas con reja, puerta enmarcada en rojo,
  // alero curvo volado de UNA sola pieza extruida (cero Z-fighting!), 3 nervaduras rojas, columna chata sobre isla redondeada única,
  // aleta dorsal curva ascendente (ExtrudeGeometry) y torrecita de hierro oxidado (fotos 1, 2 y 4)
  { const g = group(-19.2, -31.0, 2.5);   // local +z = hacia la esquina (+x, -z)
    // alero volado redondeado en UNA sola extrusión por capa (cero solapes entre caja y cilindro!)
    const extrudeAlero = (hw, z0, zArc, y0, h, col) => {
      const sh = new THREE.Shape();
      sh.moveTo(-hw, -z0); sh.lineTo(hw, -z0); sh.lineTo(hw, -zArc);
      sh.absarc(0, -zArc, hw, 0, -Math.PI, true);
      sh.lineTo(-hw, -z0);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 24 }), lam({ color: col }));
      m.rotation.x = -Math.PI / 2; m.position.y = y0; m.castShadow = m.receiveShadow = true; g.add(m);
    };
    extrudeAlero(2.18, -.35, 5.05, 3.44, .24, '#ece9e2');
    extrudeAlero(2.22, -.38, 5.05, 3.68, .08, '#d5d1c7');
    // 3 aletas/nervaduras rojas escalonadas sin solaparse entre sí (apoyadas limpiamente sobre y = 3.76)
    for (const rx of [-.55, 0, .55]) {
      bx(g, rx, 3.76, 6.20, .14, .14, 1.65, '#a84434');
      bx(g, rx, 3.90, 6.02, .14, .12, 1.32, '#c2523d');
    }
    // columna central estilizada + isla redondeada de hormigón de UNA sola pieza (cero Z-fighting!) + defensas tubulares rojas en U
    bx(g, 0, .14, 4.1, .34, 3.30, .58, '#ece9e2');
    { const sh = new THREE.Shape();
      sh.moveTo(-2.1, -4.6); sh.lineTo(2.1, -4.6); sh.absarc(2.1, -4.1, .50, -Math.PI / 2, Math.PI / 2, false);
      sh.lineTo(-2.1, -3.6); sh.absarc(-2.1, -4.1, .50, Math.PI / 2, Math.PI * 1.5, false);
      const isl = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false, curveSegments: 16 }), lam({ color: '#d8d4ca' }));
      isl.rotation.x = -Math.PI / 2; isl.castShadow = isl.receiveShadow = true; g.add(isl); }
    for (const x of [-2.05, 2.05]) {
      for (const z of [3.82, 4.38]) poleIn(g, [x, .14, z], [x, .78, z], .038, RJ);
      bx(g, x, .76, 4.1, .08, .06, .66, RJ);
    }
    colLocal(g, -.32, 3.7, .32, 4.5, null);
    // letras "ESTACION DE SERVICIO" limpiamente detrás de las 3 nervaduras rojas (z = 4.95) y arriba del alero (sin atravesar nada ni recortarse!)
    { const L = textoPlano('ESTACION DE SERVICIO', 4.3, .56, '#62666a', 'bold 78px Arial'); L.position.set(0, 4.14, 4.95); g.add(L); }
    for (const lx of [-1.7, -.6, .6, 1.7]) poleIn(g, [lx, 3.76, 4.92], [lx, 4.32, 4.92], .012, '#62666a');
    poleIn(g, [-1.45, 3.76, 4.4], [-1.45, 6.4, 4.4], .016, '#7a7e82');

    // cuerpo de la casilla con frente curvo (esquinas redondeadas estilo años 40) + anexo trasero con alerito
    bx(g, 0, 0, -2.0, 4.1, 3.24, 2.8, WH); colLocal(g, -2.15, -3.5, 2.15, .45, WH);
    bx(g, 0, 0, -.35, 2.8, 3.24, .9, WH);
    for (const sx of [-1.35, 1.35]) {
      cylIn(g, sx, 1.61, -.55, .72, 3.22, WH);
      cylIn(g, sx, .13, -.55, .75, .26, RJ);                            // zócalo rojo curvo
      cylIn(g, sx, 3.06, -.55, .76, .28, '#e6e3dc');                    // cornisa curva escalonada
    }
    bx(g, 0, 0, .12, 2.75, .26, .06, RJ);
    bx(g, 0, 2.92, .12, 2.85, .28, .08, '#e6e3dc');
    // paños rojos verticales en ambos extremos + recuadrito rojo sobre la puerta (foto 1)
    bx(g, -2.07, .26, -1.1, .05, 2.15, .62, RJ);
    bx(g, 2.07, .26, -1.1, .05, 2.15, .62, RJ);
    bx(g, .35, 2.52, .14, .22, .24, .03, RJ);
    // ventana curva izquierda con marco blanco, vidrio/cortina naranja y reja blanca + ventana lateral derecha
    bx(g, -.92, .72, .11, 1.25, 1.48, .06, WH);
    bx(g, -.92, .78, .15, 1.10, 1.34, .02, '#c87e52');
    for (let k = 1; k < 5; k++) bx(g, -1.47 + k * .22, .78, .17, .025, 1.34, .02, '#f2f2ee');
    for (let k = 1; k < 6; k++) bx(g, -.92, .78 + k * .22, .17, 1.10, .025, .02, '#f2f2ee');
    bx(g, 1.55, .75, .06, .75, 1.42, .06, WH);
    bx(g, 1.55, .81, .10, .62, 1.28, .02, '#d59a6e');
    // puerta central enmarcada en rojo con vidrio cuadriculado + cartel "LO DEL ARIGA" + papel "VUELVO EN 15"
    bx(g, .35, 0, .11, .92, 2.26, .06, RJ);
    bx(g, .35, .06, .15, .76, 2.12, .03, WH);
    bx(g, .35, .26, .17, .58, 1.82, .02, '#5a6670');
    rejaV(g, .35, .86, .19, .54, 1.12, '#f2f2ee', .09);
    signIn(g, 'LO DEL ARIGA · KIOSCO', -.25, 2.38, .16, 2.25, .26, WH, RJ);
    { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, 128, 160);
      x.fillStyle = '#1f2a6a'; x.textAlign = 'center'; x.font = 'bold 26px Arial'; x.fillText('VUELVO', 64, 46); x.fillText('EN 15', 64, 80); x.font = 'italic 20px Arial'; x.fillText('-el ariga', 64, 122);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Mesh(new THREE.PlaneGeometry(.34, .42), lam({ map: t })); p.position.set(.35, 1.38, .205); p.rotation.z = .04; g.add(p);
      for (const s of [-1, 1]) { const tp = new THREE.Mesh(new THREE.PlaneGeometry(.14, .045), lam({ color: '#e6d9a8' })); tp.position.set(.35 + s * .15, 1.58, .21); tp.rotation.z = s * .6; g.add(tp); } }
    // ala trasera baja con alerito lateral y puerta metálica gris (foto 2) + tachos rojos
    bx(g, 0, 0, -4.1, 3.6, 2.85, 1.4, WH);
    bx(g, 0, 2.85, -4.2, 4.4, .18, 2.1, '#e6e3dc');
    bx(g, 1.83, 0, -4.0, .06, 1.95, 1.15, '#c4c7ca');
    bx(g, 1.86, 0, -4.0, .03, 1.95, .04, '#8e9398');
    cylIn(g, -2.05, .42, -.45, .28, .84, RJ); cylIn(g, 2.05, .40, -.45, .26, .80, RJ);
    // aleta dorsal curva ascendente estilo art-decó (Shape + ExtrudeGeometry) + torrecita escalera de hierro oxidado (fotos 1, 2 y 4)
    { const finSh = new THREE.Shape();
      finSh.moveTo(-2.2, 0); finSh.lineTo(1.6, 0); finSh.quadraticCurveTo(-.1, .45, -.55, 4.5); finSh.lineTo(-1.15, 4.5); finSh.quadraticCurveTo(-1.35, .9, -2.2, 0);
      const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finSh, { depth: .34, bevelEnabled: false }), lam({ color: 0xe6e3dc }));
      fin.rotation.y = -Math.PI / 2;
      fin.position.set(.17, 3.68, -.1);
      fin.castShadow = fin.receiveShadow = true;
      g.add(fin);
    }
    for (const [px, pz] of [[-.32, -.65], [.32, -.65], [-.32, -1.25], [.32, -1.25]]) poleIn(g, [px, 3.7, pz], [px, 8.9, pz], .032, '#9e5c38');
    for (let y = 4.1; y <= 8.8; y += .42) {
      for (const pz of [-.65, -1.25]) bx(g, 0, y, pz, .68, .035, .035, '#9e5c38');
      for (const px of [-.32, .32]) bx(g, px, y, -.95, .035, .035, .62, '#9e5c38');
    }
    bx(g, 0, 8.9, -.95, .74, .08, .70, '#8d4f2e');
  }
  // galpón blanco: frente al playón mirando a la avenida (x = -31), llega hasta la línea de Brunet; su costado sobre Brunet es la pared larga
  // blanca con la parte de abajo gris manchada (local +x = norte, hacia Brunet; la parte sur del frente queda tapada por el cuerpo bajo)
  { const g = group(-31, -26.25, Math.PI / 2);
    bx(g, 0, 0, -6.5, 26.5, 4.4, 13, WH); colLocal(g, -13.25, -13, 13.25, 0, WH);
    bx(g, 6.8, 0, .03, 12.9, .6, .04, '#b8b6ae'); bx(g, 6.8, 4.3, .02, 13, .15, .15, '#e2dfd6');
    bx(g, 6.8, 0, .05, 12.9, 1.5, .04, '#a9a79f'); for (let k = 0; k < 5; k++) bx(g, R(1, 12.5), R(.6, 1.6), .08, R(.8, 2), R(.3, .8), .02, '#b9b7af');   // pared lisa (sin portones), abajo gris manchada
  }   // (este volumen es la casa rosada de Brunet: su frente se arma en el bloque "Dr. Brunet lado sur")
  // (sobre Brunet, la casa rosada que sigue al playón se arma en el bloque "Dr. Brunet lado sur")
  // sobre la avenida: edificio blanco con portón de franja roja (local +x = norte)
  { const g = group(-13.5, -19, Math.PI / 2);
    bx(g, 0, 0, -6.35, 10, 4.3, 12.7, WH); colLocal(g, -5, -12.7, 5, 0, WH); bx(g, 0, 0, .03, 10, .5, .04, '#b8b6ae');   // llega atrás hasta x -26.2
    bx(g, 5.02, 0, -6.35, .04, .5, 12.7, '#b8b6ae');
    // costado largo al playón (mira a Brunet): dos portones viejos tapiados con ladrillo y parches de revoque (world x -23..-20 y -17.9..-14.3)
    for (const [zc, w] of [[-8.0, 3.0], [-2.6, 3.6]]) { bx(g, 5.03, 0, zc, .06, 3.0, w + .2, '#e2dfd6'); bx(g, 5.07, .05, zc, .03, 2.85, w, '#b0705a');
      for (let y = .2; y < 2.9; y += .2) bx(g, 5.09, y, zc, .01, .015, w, '#9a5a48');
      for (let k = 0; k < 3; k++) bx(g, 5.1, R(.3, 2.2), zc + R(-w / 3, w / 3), .02, R(.4, .8), R(.5, 1.1), '#ece9e2'); }
    // frente sobre la avenida: portón de franja roja (hacia el lado del playón) y puerta chica
    bx(g, 1.6, 0, .04, 4.0, 3.1, .06, '#e2dfd6'); bx(g, 1.6, 1.2, .08, 3.8, 1.8, .03, '#f6f6f4'); bx(g, 1.6, .05, .08, 3.8, 1.1, .03, '#8f9296'); bx(g, 1.6, 1.12, .1, 3.8, .08, .02, RJ);
    for (let y = .2; y < 1.1; y += .12) bx(g, 1.6, y, .1, 3.8, .015, .01, '#7a7d82');
    bx(g, -3.0, 0, .04, .95, 2.25, .06, '#e2dfd6'); bx(g, -3.0, .02, .08, .8, 2.15, .03, '#f6f6f4'); bx(g, -1.4, 1.1, .05, .3, .4, .08, '#9a9a96');
  }
  // cuerpo blanco más bajo en el escalón (x -31..-26.2, desde z -26.6 hasta el fondo): une el galpón con el edificio de la avenida, sin callejón
  { const f = group(0, 0);
    bx(f, -28.6, 0, -19.8, 4.8, 3.8, 13.6, WH); addCol(-31, -26.6, -26.2, -13); mapRects.push([-31, -26.6, -26.2, -13, WH]);
    bx(f, -28.6, 0, -26.62, 4.8, .55, .04, '#b8b6ae'); bx(f, -28.6, 3.7, -26.65, 4.85, .12, .12, '#e2dfd6');
    bx(f, -28.75, 0, -26.64, 3.5, 3.1, .06, '#e2dfd6'); bx(f, -28.75, .05, -26.68, 3.3, 2.95, .03, '#f6f6f4');                   // portón blanco del escalón
    for (let y = .6; y < 3; y += .6) bx(f, -28.75, y, -26.71, 3.3, .03, .02, '#d9d6cf');
    bx(f, -26.18, 0, -25.3, .04, .55, 2.6, '#b8b6ae');
    cylIn(f, -26.4, 2.6, -26.4, .9, 5.2, WH);                                                                          // cilindro en la esquina del escalón
  }
  flat.rect(-13.5, -24, -9, -14.0, .2058, '#c9c5ba');   // entrada de autos frente al portón y esquina del cartel alto
  // cartel viejo alto en voladizo (columna naranja oxidada con gran caja metálica vacía vertical, fotos 1 y 4)
  { const sp = group(-10.6, -23.6, .62);
    bx(sp, 0, 0, 0, .26, .95, .18, '#544d47');                         // base oscura gastada
    bx(sp, 0, .95, 0, .26, 7.55, .18, '#b85432');                      // columna metálica naranja oxidada alta (8.5 m)
    bx(sp, 0, .06, 0, .62, .16, 1.15, '#c8c3b8');                      // base de hormigón centrada al pie
    // gran marco cajón vacío en voladizo (1.95 m de ancho × 3.5 m de alto, profundidad 0.34 m)
    const fw = 1.95, y0 = 4.95, y1 = 8.45, dep = .34, RIM = '#c8c4ba', OX = '#9c7d65';
    bx(sp, 0, y0, fw / 2, dep, .14, fw, RIM);                          // borde inferior del cajón
    bx(sp, 0, y1 - .14, fw / 2, dep, .14, fw, OX);                     // borde superior oxidado
    bx(sp, 0, y0 + .14, fw - .07, dep, y1 - y0 - .28, .14, RIM);       // lateral libre exterior
    bx(sp, 0, 5.92, fw / 2, dep * .88, .10, fw - .12, RIM);            // travesaño horizontal inferior
    bx(sp, 0, 6.48, fw / 2, dep * .88, .10, fw - .12, RIM);            // travesaño horizontal medio
    for (const fz of [.55, 1.05, 1.48]) poleIn(sp, [0, 5.05, fz], [0, 6.45, fz], .018, '#8d8b84');   // soportes internos viejos
    addCol(-10.4, -24.0, -9.8, -23.2); }
  // poste de luz blanco junto a la esquina del edificio blanco (foto 4)
  poles.add(-12.9, 0, -23.6, .24, 7.2, .24, 0, '#d8d6d0'); addCol(-13.1, -23.8, -12.7, -23.4);
  mapLabels.push([-22, -31, 'Lo del Ariga']);
  plazaRects.push([-54, -39.5, -13.5, -13]);   // sin árboles ni casas al azar en estos lotes
}

// =========================================================================
// Av. Centenario lado oeste, desde "Lo del Ariga" (z = -14.0) hacia el sur hasta La Rioja (z = +42.0) + vuelta por La Rioja (fotos 4 a 11 + close-ups):
//  · chalet blanco de tejas coloniales: garaje de madera ADELANTADO (x = -15.3) respecto a la entrada/porche remetido (x = -16.8),
//    frontón triangular liso, ventana con reja romboidal contenida, tapial delantero fiel y tapial medianero contra la casa de al lado
//  · chalet moderno topo/beige de techo empinado de chapa gris oscura: SIN portón cerrado (reja negra transparente), entrada con arco tupido
//    de enredadera verde, puerta principal de madera oscura visible atrás, frontón triangular liso, murete de piedra y portón de reja marrón al sur
//  · local comercial blanco chico (H = 4.58 m) + local Art-Decó rojo bordó/gris carbón alto (H = 4.65 m, 5 aletas hasta 4.88 m, sin texto)
//  · portón negro cerrado sin rendijas bajo alero oscuro proyectado + muro largo gris-topo con zócalo de piedra y bici bien apoyada + garaje beige
//  · esquina La Rioja: tapial verde oliva con ochava y palmeras + portón madera + casa moderna de piedra blanca con 2 fajas terracota y acceso remetido
// =========================================================================
{
  const g = group(0, 0), XF = -13.5, ZR = 42.0;
  plazaRects.push([-43, -13.5, XF, 42.5]);
  const hsh = k => { const s = Math.sin(k * 83.1 + 41.9) * 43758.5453; return s - Math.floor(s); };
  // Árbol de vereda alto (tronco despejado ~3.35 m para no tapar las fachadas al caminar)
  const arbolVereda = (x, z, s, cols, k) => {
    const th = 3.35 * s, cr = 2.0 * s * (.9 + hsh(k) * .2);
    trunks.add(x, 0, z, .28 * s, th, .28 * s, 0, '#5a4634');
    crowns.add(x, th + cr * .72, z, cr, cr * .88, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.1 * s, th + cr * 1.12, z + (hsh(k + 9) - .5) * 1.1 * s, cr * .65, cr * .62, cr * .65, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .22 * s, z - .22 * s, x + .22 * s, z + .22 * s);
  };
  const rejaX = (x, z0, z1, y0, h, col = '#262a2e', step = .18) => {
    bx(g, x, y0, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    bx(g, x, y0 + h - .035, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    for (let z = z0; z <= z1 + .01; z += step) bx(g, x, y0, z, .024, h, .024, col);
  };
  const persianaX = (x, z, y0, w, h, col = '#555a60', lin = '#3c4146') => {
    bx(g, x, y0, z, .06, h, w, col);
    for (let y = y0 + .12; y < y0 + h - .05; y += .13) bx(g, x + .035, y, z, .015, .02, w - .04, lin);
  };
  // Tímpano triangular liso (ExtrudeGeometry mirando a +x, sin escalones)
  const timpanoX = (xFace, yBase, zCenter, widthZ, riseY, thickX, col) => {
    const sh = new THREE.Shape();
    sh.moveTo(-widthZ / 2, 0); sh.lineTo(widthZ / 2, 0); sh.lineTo(0, riseY); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: thickX, bevelEnabled: false }), lam({ color: col }));
    m.rotation.y = Math.PI / 2;
    m.position.set(xFace - thickX, yBase, zCenter);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };

  // ---- Pasto de lotes y veredas limpias (baldosas junto a fachadas + franja verde junto al cordón cortada en accesos) ----
  flat.rect(-43, -13.5, XF, ZR, .065, '#6e9844');
  // Vereda Av. Centenario oeste (x = -13.5 .. -9.2, z = -14.0 .. 42.0)
  flat.rect(XF, -14.0, -11.3, 42.0, .2072, '#c8b9a4');
  flat.rect(-11.3, -14.0, -9.2, -11.4, .2072, '#c8c0b4');   // entrada pasillo chalet tejas
  flat.rect(-11.3, -11.4, -9.2, -7.6, .2062, '#6f9a47');
  flat.rect(-11.3, -7.6, -9.2, -4.6, .2072, '#c8c0b4');     // entrada garaje chalet tejas
  flat.rect(-11.3, -4.6, -9.2, -3.6, .2062, '#6f9a47');
  flat.rect(-11.3, -3.6, -9.2, -1.4, .2072, '#c6bdb2');     // entrada cochera reja negra chalet zinc
  flat.rect(-11.3, -1.4, -9.2, 6.2, .2062, '#6f9a47');
  flat.rect(-11.3, 6.2, -9.2, 9.4, .2072, '#c6c0b6');       // entrada portón reja marrón
  flat.rect(-11.3, 9.4, -9.2, 12.6, .2072, '#cac4ba');      // frente local blanco
  flat.rect(-11.3, 12.6, -9.2, 20.4, .2062, '#6f9a47');     // franja verde frente local bordó
  flat.rect(-11.3, 20.4, -9.2, 23.4, .2072, '#c8c3b8');     // entrada portón negro
  flat.rect(-11.3, 23.4, -9.2, 31.8, .2062, '#6f9a47');
  flat.rect(-11.3, 31.8, -9.2, 34.4, .2072, '#c8c3b8');     // entrada portón metálico claro
  flat.rect(-11.3, 34.4, -9.2, 42.0, .2062, '#6f9a47');
  // Vereda La Rioja norte (x = -37 .. -9.2, z = 42.0 .. 45.3)
  flat.rect(-37.0, ZR, -9.2, 43.8, .2072, '#c6b39b');
  flat.rect(-37.0, 43.45, -26.0, 43.65, .2082, '#5a5650');  // guarda oscura característica sobre La Rioja (foto 11)
  flat.rect(-37.0, 43.8, -26.2, 45.3, .2062, '#6f9a47');
  flat.rect(-26.2, 43.8, -21.3, 45.3, .2072, '#c6c0b4');    // entrada portón madera sobre La Rioja
  flat.rect(-21.3, 43.8, -9.2, 45.3, .2062, '#6f9a47');

  // ---- 1) Chalet blanco de tejas coloniales: garaje ADELANTADO (x = -15.3) vs porche/entrada remetidos (x = -16.8) (fotos 4, 5, 6 y fix 1) ----
  {
    const a = -26.5, bPorch = -16.8, bGar = -15.3, z0 = -11.4, zMid = -7.6, z1 = -4.0, H = 2.86;
    const BL = '#f0eee7', TEJA = '#c4683b', TEJAO = '#9c4e2a', TEJAG = '#8e8a7a', MAD = '#b98d52', PIED = '#a69480';
    // Pasillo verde norte con huellas de hormigón y portoncito bajo de reja (z = -14.0 .. -11.4)
    flat.rect(-25.0, -13.6, XF, -12.9, .078, '#c2bdb2');
    flat.rect(-25.0, -12.3, XF, -11.6, .078, '#c2bdb2');
    rejaX(-13.7, -13.85, -11.55, 0, .92, '#4f5458', .24);
    bx(g, -13.7, 0, -13.95, .36, 1.15, .36, '#b8b4aa');

    // A) Cuerpo norte remetido (entrada y ventana bajo galería, x = -26.5 .. -16.8, z = -11.4 .. -7.6)
    bx(g, (a + bPorch) / 2, 0, (z0 + zMid) / 2, bPorch - a, H, zMid - z0, BL);
    // zócalo de piedra bajo la ventana
    bx(g, bPorch + .03, 0, -10.15, .05, .52, 2.5, PIED);
    // puerta principal de madera marrón (z = -8.25, remetida en x = -16.8)
    bx(g, bPorch + .03, 0, -8.25, .06, 2.15, .92, '#734525');
    bx(g, bPorch + .07, 1.35, -8.25, .025, .55, .44, '#363f47');
    // ventana ancha con marco limpio y reja romboidal CONTENIDA adentro del marco (sin sobresalir!)
    bx(g, bPorch + .03, .72, -10.1, .06, 1.38, 1.88, '#968e82');
    { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const cx = cv.getContext('2d');
      cx.fillStyle = '#ddd7cc'; cx.fillRect(0, 0, 256, 192);
      cx.fillStyle = '#6c7278'; cx.fillRect(16, 14, 224, 164);
      cx.fillStyle = '#c8beae'; cx.fillRect(22, 20, 212, 152);
      cx.strokeStyle = '#f2f0ea'; cx.lineWidth = 4;
      for (let d = -220; d <= 440; d += 32) {
        cx.beginPath(); cx.moveTo(d, 0); cx.lineTo(d + 192, 192); cx.stroke();
        cx.beginPath(); cx.moveTo(d, 192); cx.lineTo(d + 192, 0); cx.stroke();
      }
      cx.strokeStyle = '#4a4540'; cx.lineWidth = 8; cx.strokeRect(4, 4, 248, 184);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1.26), lam({ map: tx }));
      wp.rotation.y = Math.PI / 2; wp.position.set(bPorch + .072, 1.41, -10.1); g.add(wp);
    }
    // farolito colonial entre puerta y ventana
    bx(g, bPorch + .14, 2.22, -8.95, .14, .22, .14, '#36322e');
    // galería / porche delantero (x = -16.8 .. -15.3, alineado al frente del garaje!)
    bx(g, -16.05, 0, -9.5, 1.5, .16, 3.8, '#c8b6a0');
    poleIn(g, [-15.42, .16, -11.2], [-15.42, 2.68, -11.2], .055, '#4c4640');
    bx(g, -15.95, 2.64, -9.5, 1.95, .14, 4.08, TEJA, 0, -.20);   // faldón bajo de tejas del porche
    for (let z = -11.4; z <= -7.6; z += .26) bx(g, -15.05, 2.46, z, .22, .12, .16, TEJAO);

    // B) Cuerpo sur ADELANTADO del garaje (x = -26.5 .. -15.3, z = -7.6 .. -4.0 — sobresale 1.5 m!)
    bx(g, (a + bGar) / 2, 0, (zMid + z1) / 2, bGar - a, H, z1 - zMid, BL);
    // zócalo de piedra a los costados del portón del garaje
    bx(g, bGar + .03, 0, -7.32, .05, .48, .54, PIED);
    bx(g, bGar + .03, 0, -4.28, .05, .48, .54, PIED);
    // portón de madera clara vertical con 2 paños vidriados estrechos (foto fix 1)
    bx(g, bGar + .03, 0, -5.80, .06, 2.24, 2.52, MAD);
    for (let z = -6.96; z <= -4.64; z += .24) bx(g, bGar + .07, 0, z, .02, 2.24, .028, '#936b38');
    for (const gz of [-6.35, -5.25]) bx(g, bGar + .078, .28, gz, .025, 1.72, .26, '#5a6e7c');

    // C) Techos fieles a fix 1: frontón triangular LISO sobre el norte + techo de tejas gris-verdoso con borde naranja sobre el garaje
    const gRise = 1.15, gHalf = 2.05, gAng = Math.atan2(gRise, gHalf), gL = Math.hypot(gRise, gHalf);
    timpanoX(bGar + .02, H, -9.5, gHalf * 2 - .15, gRise - .06, bGar - a, BL);   // prisma triangular liso completo sin escalones!
    for (const s of [-1, 1]) {
      bx(g, (a + bGar) / 2 + .18, H + gRise / 2 + .06, -9.5 + s * gHalf / 2, bGar - a + .95, .14, gL + .55, TEJA, s * gAng, 0);
      bx(g, bGar + .62, H + gRise / 2 + .06, -9.5 + s * gHalf / 2, .10, .16, gL + .55, '#8c5634', s * gAng, 0);
    }
    // techo sobre el garaje adelantado (tejas envejecidas grisáceas atrás + franja delantera tejas naranjas como en fix 1)
    bx(g, (a + bGar) / 2 + .2, H + .56, -5.80, bGar - a + .85, .14, 3.85, TEJAG, 0, -.18);
    bx(g, bGar - .25, H + .22, -5.80, 1.55, .15, 3.92, TEJA, 0, -.18);
    for (let z = -7.6; z <= -3.95; z += .26) bx(g, bGar + .48, H + .06, z, .22, .12, .16, TEJAO);
    // chimenea con techito de tejas
    bx(g, -20.4, H + .95, -7.6, 1.45, 1.05, 1.55, BL);
    bx(g, -20.4, H + 2.02, -7.6, 1.78, .14, 1.88, TEJAG);

    // D) Tapial delantero FIEL (fix 1 y foto 5) + TAPIAL MEDIANERO contra la casa de al lado (z = -3.88)
    bx(g, -13.7, 0, -10.0, .26, .68, 2.8, '#b8b3a8');
    bx(g, -13.7, .68, -10.0, .32, .07, 2.84, '#ccc7bc');
    for (const pz of [-11.4, -8.55, -7.5, -5.05, -3.92]) bx(g, -13.7, 0, pz, .38, 1.02, .38, '#b8b3a8');
    rejaX(-13.7, -8.35, -7.7, 0, .86, '#3c4044', .18);      // puertita peatonal baja
    rejaX(-13.7, -7.3, -5.25, 0, .86, '#3c4044', .22);      // portón bajo de reja frente al garaje
    // murete bajo sur con pequeña guarda metálica + 2 tuyas verdes detrás (fix 1)
    bx(g, -13.7, 0, -4.48, .26, .68, 1.15, '#b8b3a8');
    rejaX(-13.7, -4.95, -4.05, .68, .26, '#3c4044', .18);
    crowns.add(-14.92, 1.12, -4.45, .44, 1.08, .44, 1, '#5d8a2d');
    crowns.add(-15.15, 1.02, -4.92, .40, .95, .40, 2, '#6c9835');
    // TAPIAL MEDIANERO blanco/gris separando esta casa de la de al lado (z = -3.88, x = -25.0 .. -13.7, h = 1.95 m)
    bx(g, -19.35, 0, -3.88, 11.3, 1.95, .20, '#dbd8d0');
    bx(g, -19.35, 1.95, -3.88, 11.35, .07, .24, '#c7c3ba');
    addCol(-25.0, -4.0, -13.5, -3.76);
    addCol(-13.9, -11.4, -13.5, -8.55);
    addCol(-13.9, -5.05, -13.5, -3.88);
    flat.rect(bGar, -7.6, XF, -4.0, .078, '#c8b9a4');
    crowns.add(-14.8, .92, -11.5, .95, .88, .92, 1, '#588234');
    addCol(a, z0, bPorch, zMid);
    addCol(a, zMid, bGar, z1);
    mapRects.push([a, z0, bPorch, zMid, TEJA], [a, zMid, bGar, z1, TEJA]);
  }

  // ---- 2) Chalet moderno topo/beige de techo empinado de chapa gris oscura (z = -3.8 .. +9.2, fix 1 y fix 2) ----
  {
    const a = -26.5, b = -17.4, z0 = -3.75, z1 = 5.4, H = 2.95;
    const TOPO = '#b8a694', ZINC = '#485058', ZINCO = '#32383e', MAD = '#5c331c', PIED = '#d0cac0';
    // Cuerpo principal de 2 plantas atrás + pared medianera norte clara (x = -26.5 .. -17.4)
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, TOPO);
    bx(g, -24.0, H, (z0 + z1) / 2, 5.0, 3.25, z1 - z0, '#d8d4cc');
    // Techo empinado de chapa gris oscura acanalada con nervaduras finas
    const rAng = Math.atan2(3.3, 6.2), rLen = Math.hypot(3.3, 6.2);
    bx(g, -20.1, H + 1.72, (z0 + z1) / 2, rLen + .55, .12, z1 - z0 + .4, ZINC, 0, -rAng);
    for (let z = z0 - .05; z <= z1 + .05; z += .36) {
      bx(g, -20.1, H + 1.82, z, rLen + .5, .035, .045, ZINCO, 0, -rAng);
    }
    // Sector norte: cochera al fondo + balcón superior con puerta madera y baranda negra (z = -3.75 .. -1.2)
    bx(g, -18.5, H + .06, -2.45, 2.3, 2.55, 2.5, '#d6d2ca');
    bx(g, -17.32, H + .14, -2.45, .05, 2.15, 1.48, MAD);
    rejaX(-17.22, -3.6, -1.3, H + .08, .98, '#24282c', .16);
    bx(g, b + .03, 0, -2.45, .06, 2.28, 2.15, MAD);
    flat.rect(b, -3.75, XF, -1.2, .078, '#c6b4a0');

    // PUERTA PRINCIPAL de entrada (x = -17.4, z = +1.15) visible detrás del arco de enredadera (fix 2!)
    bx(g, b + .03, 0, 1.15, .06, 2.22, 1.10, '#442614');
    bx(g, b + .07, .04, 1.15, .04, 2.14, .96, MAD);
    bx(g, b + .10, 1.05, .82, .03, .14, .04, '#d0b464');
    bx(g, b + .03, .85, -.35, .05, 1.25, 1.45, '#3b4248');
    flat.rect(b, .4, XF, 1.9, .078, '#c6b4a0');

    // Ala delantera proyectada al sur con FRONTÓN TRIANGULAR LISO (ExtrudeGeometry) (x = -17.4 .. -14.8, z = +1.8 .. +5.4, fix 2)
    bx(g, -16.1, 0, 3.6, 2.6, 2.95, 3.6, TOPO);
    const fRise = 1.95, fHalf = 1.8, fAng = Math.atan2(fRise, fHalf), fL = Math.hypot(fRise, fHalf);
    timpanoX(-14.8, 2.95, 3.6, fHalf * 2 - .12, fRise - .06, 2.6, TOPO);
    for (const s of [-1, 1]) {
      bx(g, -16.1, 2.95 + fRise / 2 + .02, 3.6 + s * (fHalf / 2 + .06), 2.85, .12, fL + .12, ZINC, s * fAng, 0);
      bx(g, -14.72, 2.95 + fRise / 2 + .02, 3.6 + s * (fHalf / 2 + .06), .12, .15, fL + .12, '#4b3d34', s * fAng, 0);
    }
    bx(g, -16.9, 3.1, 2.35, 1.65, 1.82, 1.55, '#59483c');
    // ventana frontal del frontón con postigos marrones y reja negra
    bx(g, -14.76, .78, 3.6, .06, 1.48, 1.72, '#2d3338');
    for (const s of [-.64, .64]) bx(g, -14.72, .80, 3.6 + s, .04, 1.42, .48, MAD);
    rejaX(-14.68, 3.12, 4.08, .78, 1.48, '#202428', .18);

    // ARCO TUPIDO DE ENREDADERA VERDE sobre la entrada peatonal (x = -14.85, z = +0.5 .. +1.85, fix 2!)
    for (const pz of [.52, 1.80]) poleIn(g, [-14.85, 0, pz], [-14.85, 2.25, pz], .035, '#2b2e32');
    for (let k = 0; k <= 8; k++) {
      const angA = k / 8 * Math.PI;
      const az = 1.16 + Math.cos(angA) * .72, ay = 2.15 + Math.sin(angA) * .56;
      crowns.add(-14.85 + (hsh(k + 5) - .5) * .25, ay, az, .52, .44, .46, k, k % 2 ? '#2c4c22' : '#3d632e');
    }
    crowns.add(-14.85, 1.82, .45, .46, .52, .42, 4, '#2f5224');
    crowns.add(-14.85, 1.42, .42, .38, .42, .36, 5, '#3b5f2c');
    crowns.add(-15.75, 1.18, -.35, .78, .86, .78, 6, '#9ca634');

    // Frente sobre línea municipal (x = -13.7): SIN portón ciego! REJA NEGRA TRANSPARENTE de punta a punta + murete de piedra
    bx(g, -13.7, 0, -3.65, .42, 1.98, .42, '#59483c');
    rejaX(-13.7, -3.42, -1.25, 0, 1.92, '#22262a', .16);    // reja negra transparente frente a cochera
    bx(g, -13.7, 0, -.95, .42, .85, .42, PIED);
    for (const [za, zb] of [[-1.05, .45], [1.82, 5.42]]) {
      bx(g, -13.7, 0, (za + zb) / 2, .32, .68, zb - za, PIED);
      bx(g, -13.7, .68, (za + zb) / 2, .36, .06, zb - za + .04, '#ddd8cf');
      rejaX(-13.7, za + .08, zb - .08, .74, 1.26, '#22262a', .16);
      addCol(-13.9, za, -13.5, zb);
    }
    rejaX(-13.7, .52, 1.75, 0, 1.05, '#22262a', .18);       // puertita de reja negra en acceso peatonal

    // Pilar beige sur + muro lateral + portón alto de reja marrón/óxido (z = +5.4 .. +9.2, fix 2 y fix 3)
    bx(g, -13.7, 0, 5.95, .36, 2.28, 1.05, TOPO);
    bx(g, -19.2, 0, 6.25, 10.6, 2.85, .22, '#cbbba8');
    rejaX(-13.7, 6.48, 9.15, 0, 1.88, '#7a6352', .18);
    bx(g, -13.7, .92, 7.82, .04, .05, 2.68, '#7a6352');
    flat.rect(-17.4, 5.5, XF, 9.2, .078, '#c6c0b6');
    bx(g, -10.8, 0, 4.1, .05, .95, .05, '#3b3e42'); bx(g, -10.8, .62, 4.1, .58, .55, .48, '#4a4e52');
    addCol(a, z0, b, z1);
    addCol(-17.4, 1.8, -14.8, 5.4);
    addCol(-13.9, 5.4, -13.5, 9.2);
    mapRects.push([a, z0, b, z1, ZINC], [-17.4, 1.8, -14.8, 5.4, TOPO]);
  }

  // ---- 3) Local comercial blanco chico + Local Art-Decó rojo bordó/gris carbón ALTO (H = 4.65 m, SIN texto, fix 3) ----
  {
    const BL = '#e7e6e1', HB = 4.58;
    bx(g, -18.8, 0, 10.9, 10.6, HB, 3.4, BL);
    for (const ez of [10.65, 10.9, 11.15]) bx(g, XF + .03, 2.85, ez, .04, 1.25, .07, '#d2d0ca');
    bx(g, XF + .03, 4.18, 10.9, .04, .32, 1.55, '#dcdbd5');
    bx(g, XF + .03, 0, 12.1, .06, 2.25, .86, '#c5c3bb');
    bx(g, XF + .06, .98, 12.1, .03, 1.12, .62, '#363f47');
    bx(g, XF + .03, .78, 10.45, .06, 1.48, 1.92, '#2d353c');
    bx(g, XF + .04, .68, 10.45, .10, .10, 2.02, '#d4d3ce');
    addCol(-24.1, 9.2, XF, 12.6);
    mapRects.push([-24.1, 9.2, XF, 12.6, BL]);

    // Local rojo-bordó / gris carbón Art-Decó (H = 4.65 m, 5 aletas hasta 4.88 m, SIN texto!)
    const BORD = '#a64548', GRIS = '#454b51', COR = '#3a4045', HR = 4.65;
    bx(g, -19.2, 0, 16.5, 11.4, HR, 7.8, BORD);
    bx(g, -19.2, 0, 20.43, 11.4, 4.35, .05, '#cc7d64');
    bx(g, XF + .03, 0, 12.80, .05, 1.05, .40, GRIS);
    bx(g, XF + .03, 0, 15.05, .05, 1.05, 2.25, GRIS);
    bx(g, XF + .03, 0, 19.48, .05, 1.05, 1.85, GRIS);
    bx(g, XF + .09, 3.12, 16.5, .22, .18, 7.78, COR);
    for (let k = 0; k < 5; k++) bx(g, XF + .10, 3.30, 16.65 + k * .32, .22, 1.58, .16, COR);
    for (const az of [14.35, 19.65]) bx(g, XF + .08, 3.30, az, .16, 1.35, .16, COR);
    bx(g, XF + .03, 0, 13.42, .06, 2.82, 1.02, '#3c4248');
    for (let y = .48; y < 2.72; y += .42) bx(g, XF + .07, y, 13.42, .02, .035, .94, '#6a7076');
    persianaX(XF + .04, 15.08, 1.05, 1.55, 1.78);
    persianaX(XF + .04, 17.35, .08, 2.32, 2.75);
    persianaX(XF + .04, 19.50, 1.05, 1.48, 1.78);
    poles.add(-12.9, 0, 14.35, .14, 7.6, .14, 0, '#b84b44'); addCol(-13.05, 14.2, -12.75, 14.5);
    addCol(-24.9, 12.6, XF, 20.4);
    mapRects.push([-24.9, 12.6, XF, 20.4, BORD]);
  }

  // ---- 4) Portón negro CERRADO sin rendijas bajo alero oscuro + Muro largo gris-topo con piedra y bici + Garaje beige (z = +20.4 .. +34.4, foto 9 y 10) ----
  {
    bx(g, -14.2, 0, 21.8, .16, 2.52, 2.90, '#2a3134');     // portón oscuro llega hasta y = 2.52 dentro del alero (cero rendija!)
    for (const gz of [21.15, 22.45]) bx(g, -14.10, 0, gz, .03, 2.50, .04, '#1b1f22');   // juntas de hojas del portón
    bx(g, -13.95, 0, 23.22, .85, 2.52, .22, '#9e8f86');    // mocheta lateral sur sellando el receso contra el muro topo (cero pasto visible!)
    bx(g, -14.05, 2.48, 21.8, 1.38, .60, 2.94, '#22262a'); // alero oscuro continuo
    bx(g, -14.7, 2.50, 21.8, .9, .58, 2.90, '#c87e64');    // techo interior durazno sellando el fondo
    flat.rect(-14.2, 20.4, XF, 23.2, .078, '#8d8e8c');
    // Muro largo gris-topo con zócalo de piedra gris oscura (z = +23.2 .. +31.8, h = 3.05 m, foto 9)
    bx(g, -13.65, 0, 27.5, .26, 3.05, 8.64, '#9e8f86');
    bx(g, -13.65, 3.05, 27.5, .32, .08, 8.68, '#8c7e76');
    bx(g, -13.49, .18, 27.5, .05, .78, 8.60, '#6a6e72');
    for (let k = 0; k < 24; k++) bx(g, -13.45, .24 + hsh(k + 10) * .64, 23.4 + k * .35, .025, .14, .22, k % 2 ? '#808488' : '#53575b');
    // Bicicleta bien apoyada SOBRE la vereda (y = .21 base para que las ruedas no se hundan!)
    { const bg = group(-13.22, 23.95, 0);
      const yb = .21;
      for (const wz of [-.48, .48]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.30, .032, 6, 12), lam({ color: 0x26282a })); wh.rotation.y = Math.PI / 2; wh.position.set(0, yb + .30, wz); bg.add(wh); }
      poleIn(bg, [0, yb + .30, -.48], [0, yb + .70, .08], .024, '#c48a96');
      poleIn(bg, [0, yb + .70, .08], [0, yb + .30, .48], .024, '#c48a96');
      poleIn(bg, [0, yb + .30, .48], [0, yb + .84, .36], .024, '#c48a96');
      poleIn(bg, [-.20, yb + .84, .36], [.20, yb + .84, .36], .02, '#26282a'); }
    // Garaje beige con portón metálico gris claro vertical (z = +31.8 .. +34.4, fotos 9 y 10)
    bx(g, -17.3, 0, 33.1, 7.4, 3.22, 2.64, '#b8ae9e');
    bx(g, -19.8, 3.22, 33.1, 2.4, .58, 2.64, '#e8e6e0');
    bx(g, -13.56, .20, 33.1, .06, 2.32, 2.18, '#c8c6c0');
    for (let z = 32.1; z <= 34.1; z += .22) bx(g, -13.51, .20, z, .02, 2.32, .03, '#adaaa2');
    addCol(-14.4, 20.4, XF, 31.8);
    addCol(-21.0, 31.8, XF, 34.4);
    mapRects.push([-21.0, 31.8, XF, 34.4, '#b8ae9e']);
  }

  // ---- 5) Esquina La Rioja: tapial verde oliva + portón madera + casa moderna de piedra blanca con fajas terracota (fotos 10 y 11) ----
  {
    const OLIV = '#6e7352';
    bx(g, -13.65, 0, 37.85, .26, 2.42, 6.9, OLIV);
    bx(g, -17.85, 0, 41.88, 7.3, 2.42, .26, OLIV);
    { const och = group(-13.92, 41.58, -Math.PI / 4); bx(och, 0, 0, 0, .26, 2.42, 1.05, OLIV); }
    addCol(-13.85, 34.4, XF, 42.0);
    addCol(-21.5, 41.7, XF, 42.1);
    for (const [px, pz, h] of [[-18.8, 29.0, 5.4], [-17.5, 37.5, 6.0]]) {
      palmTrunks.add(px, 0, pz, .34, h, .34, 0, '#7a684a');
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(px + Math.cos(a) * 1.25, h + .25 - (k % 2) * .2, pz + Math.sin(a) * 1.25, 1.55, .18, .36, -a, '#4d7a34'); }
    }
    bx(g, -23.75, 0, 41.9, 4.5, 2.38, .10, '#a66335');
    for (let x = -25.9; x <= -21.6; x += .24) bx(g, x, 0, 41.97, .03, 2.38, .025, '#864d26');
    addCol(-26.0, 41.75, -21.5, 42.05);

    // Casa moderna de piedra blanca con 2 fajas terracota sobre La Rioja (x = -37.0 .. -26.0, w = 11 m, sv_01)
    const a = -37.0, b = -26.0, z0 = 26.5, z1 = 42.0, H = 3.96;
    const BEIGE = '#bcae96', TERR = '#a86544', PIED = '#d5d3cc';
    bx(g, (a + b) / 2, 0, 34.05, b - a, H, 15.1, BEIGE);
    bx(g, (a + b) / 2, 2.45, 41.8, b - a, H - 2.45, .40, BEIGE);
    bx(g, -28.45, 0, 41.8, 4.9, 2.45, .40, PIED);
    bx(g, -35.3, 0, 41.8, 3.4, 2.45, .40, PIED);
    for (let k = 0; k < 34; k++) {
      const sx = a + .45 + hsh(k + 5) * 10.1, sy = .22 + hsh(k + 25) * 2.12;
      if ((sx > -33.7 && sx < -30.7) || (sx > -30.1 && sx < -27.8 && sy > .82) || (sx > -36.2 && sx < -34.2 && sy > .82)) continue;
      bx(g, sx, sy, z1 + .02, .55 + hsh(k + 45) * .40, .14, .025, k % 2 ? '#e4e3de' : '#bab8b0');
    }
    bx(g, (a + b) / 2, 2.45, z1 + .06, b - a + .20, .31, .16, TERR);
    bx(g, (a + b) / 2, 3.48, z1 + .06, b - a + .20, .20, .16, TERR);
    // Ventana derecha con reja horizontal (sv_01)
    bx(g, -28.95, .92, z1 + .03, 1.95, 1.44, .05, '#c6c8ca');
    for (let y = 1.02; y < 2.32; y += .13) bx(g, -28.95, y, z1 + .065, 1.88, .02, .02, '#8b9096');
    // Ventana izquierda con reja cuadriculada (sv_01 & sv_02)
    bx(g, -35.2, .92, z1 + .03, 1.65, 1.44, .05, '#c6c8ca');
    for (let y = 1.02; y < 2.32; y += .14) bx(g, -35.2, y, z1 + .065, 1.58, .02, .02, '#8b9096');
    // Portón central blanco de 4 hojas metálicas (sv_01)
    bx(g, -32.2, .20, 41.8, 2.85, .06, .42, '#c6b39b');
    bx(g, -32.2, .20, 41.64, 2.80, 2.25, .06, '#dcded9');
    for (let x = -33.35; x <= -31.05; x += .26) bx(g, x, .68, 41.68, .10, 1.52, .02, '#6d757d');
    bx(g, b + .03, 2.85, 36.2, .05, .42, 1.05, '#dcdcd6');
    bx(g, b + .20, 2.55, 33.4, .36, .48, .75, '#ecebe6');
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, BEIGE]);
  }

  // ---- Arbolado real de vereda despejado (fotos 5 a 11) y postes de luz ----
  const treeCols = ['#4d7933', '#5c873b', '#416b2b'];
  for (let i = 0; i < 8; i++) {
    const tz = [-9.8, -3.2, 5.2, 12.6, 22.8, 30.8, 36.2, 40.8][i];
    arbolVereda(-10.3, tz, .92 + hsh(i + 60) * .18, treeCols, i + 1);
  }
  arbolVereda(-31.8, 44.5, .78, treeCols, 14);
  for (const [px, pz] of [[-12.8, -3.6], [-13.2, 31.8], [-13.2, 41.2]]) {
    poles.add(px, 0, pz, .22, 8.2, .22, 0, '#786855');
    addCol(px - .15, pz - .15, px + .15, pz + .15);
  }
}

// =========================================================================
// Dr. Brunet lado sur, del playón de "Lo del Ariga" (x -31) a la esquina de Córdoba (fotos de Street View del usuario, de este a oeste):
// S1 casa rosada (su costado liso es la pared del playón): ventanas con postigos abiertos, puerta de madera, ventana alta con reja y portón de madera ·
// S2 blanca vieja con galería metida (persiana blanca y puerta con vidrio de arco), chimenea, portón de chapa y puerta roja ·
// S3 blanca retirada con canteros (agave), reja verde, postigos de madera y un tramo sobre la línea con piedra abajo ·
// S4 galpón alto de ladrillo pintado de blanco con portón de chapa acanalada · S5 ladrillo con postigos verdes y puerta naranja ·
// S6 esquina con ochava: puerta de madera alta, cartelito azul, portón enrollable, y en la ochava el PUNTO DIGITAL (persiana levantada,
//    computadoras adentro y un hombre alto usándolas); sobre Córdoba el tramo violeta con la puerta y el aire.
// =========================================================================
{
  const ZS = -39.5;   // línea municipal sur de Brunet · grupos con ry = PI: local +z = hacia la calle (norte), local +x = oeste = la derecha en las fotos
  const body = (g, x0, x1, d0, d1, h, col) => { bx(g, (x0 + x1) / 2, 0, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, col); colLocal(g, x0, -d1, x1, -d0, col); };
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const enrollar = (g, x, y0, w, h, col, lin) => { bx(g, x, y0, .04, w, h, .05, col); for (let y = y0 + .1; y < y0 + h - .04; y += .1) bx(g, x, y, .07, w, .02, .01, lin); bx(g, x, y0 + h, .06, w + .1, .18, .1, lin); };
  const postigos = (g, x, y0, w, h, col, z = 0) => {   // ventana de madera con postigos abiertos a los lados
    bx(g, x, y0, z + .04, w + .14, h + .1, .05, '#f2f2ee'); bx(g, x, y0 + .05, z + .07, w, h, .02, '#3b4a55'); bx(g, x, y0 + .05, z + .09, .04, h, .02, '#6e4a2a');
    for (const s of [-1, 1]) { bx(g, x + s * (w / 2 + w / 4 + .08), y0, z + .1, w / 2, h, .04, col); for (let y = y0 + .12; y < y0 + h; y += .12) bx(g, x + s * (w / 2 + w / 4 + .08), y, z + .13, w / 2 - .06, .02, .01, '#b9b2a2'); } };
  const sub = (g, z) => { const f = group(0, 0); g.add(f); f.position.set(0, 0, z); return f; };   // subgrupo con el frente corrido hacia atrás
  const veredaS = (x0, x1, col = '#c4b6a6', gr = '#6f8f45') => { flat.rect(x1, ZS - 1.9, x0, ZS, .206, col); flat.rect(x1, ZS - 3.5, x0, ZS - 1.9, .205, gr); };   // x0 > x1 (este → oeste)
  const entrada = (x0, x1, col = '#c4b6a6') => flat.rect(x1, ZS - 3.5, x0, ZS - 1.9, .2058, col);   // frente a un portón: vereda en vez de pasto
  const PELADO = ['#9c7a45', '#8a6a3a'];

  // S1) casa rosada (x -31..-44) — el volumen ya está (es la pared lisa del playón); acá va su frente sobre Brunet
  { const g = group(-37.5, ZS, Math.PI);   // local -6.5..6.5
    bx(g, -2.75, 0, .02, 7.5, 4.4, .03, '#f0d3c9'); bx(g, 2.75, 0, .02, 5.5, 4.4, .03, '#f4f2ee'); bx(g, 0, 4.3, .03, 13.05, .12, .15, '#e6c8bc');
    bx(g, 1.0, 0, .04, .06, 4.4, .06, '#d9b8aa');
    postigos(g, -4.6, .9, 1.1, 1.3, '#f2f2ee'); for (let k = 1; k < 4; k++) bx(g, -4.6, .9 + k * .33, .1, 1.1, .03, .03, '#8a5a3a');
    bx(g, -3.5, 1.6, .04, .4, .3, .03, '#f2f2ee');
    bx(g, -2.3, 0, .04, 1.05, 2.4, .06, '#e6e3dc'); bx(g, -2.3, 0, .07, .9, 2.3, .04, '#8a4a2a'); bx(g, -2.3, 1.6, .1, .6, .45, .02, '#3b4a55'); rejaV(g, -2.3, 1.6, .12, .6, .45, '#2a2a2a', .12);   // puerta de madera
    postigos(g, -.45, .9, 1.0, 1.3, '#f2f2ee'); rejaV(g, -.45, .95, .12, 1.0, 1.2, '#4a3a30', .14);
    bx(g, 2.0, 2.2, .04, 2.0, 1.2, .05, '#7a7d82'); rejaV(g, 2.0, 2.2, .09, 2.0, 1.2, '#2f3a40', .16); bx(g, 2.0, 2.75, .1, .3, .3, .02, '#2f3a40');   // ventana alta con reja (corazón)
    bx(g, 4.7, 0, .04, 2.3, 2.45, .06, '#e6e3dc'); bx(g, 4.7, .03, .08, 2.15, 2.35, .04, '#c06a2a'); bx(g, 4.7, .03, .11, .04, 2.35, .02, '#8a4a1a');   // portón de madera
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) bx(g, 4.7 + s * .55 + (k - 1) * .28, 1.75, .11, .22, .22, .02, '#d9dde0');
    veredaS(-31, -44); entrada(-41, -43.5); addTree(-36.6, ZS - 2.7, 1.25, false, ['#4b7a30', '#5e8a3a', '#557f35']);
    { const t = group(-36.4, ZS - 2.4); cylIn(t, 0, 1.3, 0, .18, .45, '#2a2a2a'); poleIn(t, [0, 0, 0], [0, 1.1, 0], .03, '#2a2a2a'); }   // tacho colgado
  }
  // S2) blanca vieja con galería metida (x -44..-55.5): persiana blanca y puerta con vidrio de arco; chimenea; portón de chapa y puerta roja
  { const g = group(-49.75, ZS, Math.PI), W = '#f1efe8';   // local -5.75..5.75
    body(g, -5.75, -5.45, 0, 14, 3.8, W); body(g, -5.45, -1.0, 1.2, 14, 3.8, W); bx(g, -3.2, 2.6, -.6, 4.45, 1.2, 1.2, W); body(g, -1.0, 1.75, 0, 14, 3.8, W);
    body(g, 1.75, 5.75, 0, 14, 3.0, '#ecebe6');
    bx(g, -2.0, 3.55, .1, 7.6, .2, .3, '#e2dfd6'); bx(g, -2.0, 3.8, .05, 7.6, .12, .2, '#d9d6cf'); bx(g, -3.2, 2.55, .03, 4.45, .1, .12, '#e2dfd6');
    bx(g, -3.2, 0, -.6, 4.45, .12, 1.2, '#b8a99a');                                                                             // piso de la galería
    enrollar(sub(g, -1.2), -4.1, .55, 1.6, 1.55, '#f6f6f4', '#dcdad2');
    { const f = sub(g, -1.2); bx(f, -2.05, 0, .04, .9, 2.25, .06, '#e6e3dc'); bx(f, -2.05, 0, .07, .78, 2.2, .04, '#f6f6f4'); bx(f, -2.05, 1.3, .1, .5, .55, .02, '#3b4a55');
      bx(f, -1.4, .3, .05, .25, 1.9, .03, '#8a5a3a'); for (let y = .4; y < 2.1; y += .32) bx(f, -1.4, y, .08, .18, .25, .01, '#d9dde0'); bx(f, -2.9, 2.2, .1, .15, .2, .15, '#2a2a2a'); }
    enrollar(g, .5, .85, 1.5, 1.35, '#f6f6f4', '#dcdad2'); bx(g, .5, .8, .08, 1.65, .06, .15, '#e2dfd6');
    bx(g, -4.6, 3.8, -3, .6, 1.3, .6, '#a8563e');                                                                                  // chimenea de ladrillo
    bx(g, 2.95, 0, .04, 2.4, 2.55, .06, '#c9c9c3'); bx(g, 2.95, .03, .08, 2.25, 2.45, .03, '#e0e0da'); for (const x of [2.2, 2.95, 3.7]) bx(g, x, .05, .11, .03, 2.4, .02, '#a9a9a3');   // portón de chapa emparchado
    bx(g, 3.4, 1.1, .1, .9, .8, .02, '#d2d2cc'); bx(g, 5.0, 0, .04, .85, 2.15, .06, '#e6e3dc'); bx(g, 5.0, .02, .08, .72, 2.08, .04, '#b5503a');   // puerta roja
    for (let k = 0; k < 3; k++) bx(g, R(-5, 1), R(.3, 3), .03, R(.5, 1.2), R(.3, .7), .02, '#e2dfd6');
    veredaS(-44, -55.5); entrada(-51.4, -53.9);
    { const p = group(-55.6, ZS - 2.0); poleIn(p, [0, 0, 0], [0, 8, 0], .13, '#8a8a88'); }
    addTree(-47, ZS - 2.8, .5, false, PELADO); addTree(-56.6, ZS - 2.7, 1.2, false, PELADO);
    { const lg = group(-55.2, ZS - 2.9, .4); for (let k = 0; k < 9; k++) { const m = cylIn(lg, R(-.6, .6), .12 + (k % 3) * .2, R(-.3, .3), .08, R(.8, 1.4), '#8a6a4a'); m.rotation.set(R(-.3, .3), R(0, 3), Math.PI / 2 + R(-.4, .4)); } }   // pila de leña
  }
  // S3) blanca retirada con canteros (x -55.5..-65): reja verde, postigos de madera, agave; tramo sobre la línea con piedra abajo
  { const g = group(-60.25, ZS, Math.PI), W = '#f2f0ea';   // local -4.75..4.75
    body(g, -3.6, 1.5, 2.0, 14, 3.2, W); body(g, 1.5, 4.75, 0, 14, 3.4, W); bx(g, -4.2, 0, -.1, 1.2, 1.6, .2, W);
    rejaV(g, -4.2, .05, .02, 1.1, 1.5, '#3a6a4a', .12);                                                                         // portoncito de reja verde
    { const f = sub(g, -2.0);
      postigos(f, -2.7, .9, 1.1, 1.2, '#9a5a32'); bx(f, -1.3, 0, .04, .85, 2.25, .06, '#e6e3dc'); bx(f, -1.3, 0, .07, .72, 2.2, .04, '#8a4a2a'); bx(f, -1.3, 2.35, .1, .14, .22, .14, '#2a2a2a');
      bx(f, -1.3, 2.5, .3, 1.3, .1, .6, '#e2dfd6'); postigos(f, .3, .9, 1.1, 1.2, '#9a5a32'); bx(f, -1.0, 0, .03, 5.1, .4, .05, '#b9b2a0'); }
    for (const [x0, x1] of [[-3.5, -1.9], [-.8, 1.4]]) { bx(g, (x0 + x1) / 2, 0, -1.0, x1 - x0, .35, 1.4, '#cfc9b8'); flat.rect(-60.25 - x1, ZS + .4, -60.25 - x0, ZS + 1.6, .37, '#7a5a3a'); }   // canteros de piedra
    addBush(-60.25 + 2.7, ZS + 1.0, .7, .3); addBush(-60.25 - .2, ZS + .9, .6, .3); addBush(-60.25 - 1.0, ZS + 1.2, .5, .3);
    { const a = group(-60.25 - .6, ZS + .9); for (let k = 0; k < 9; k++) { const m = bx(a, 0, .3, 0, .1, 1.3, .05, '#6f9a6a'); m.rotation.set(R(-.5, .5), k * .7, R(-.5, .5)); } }   // agave
    bx(g, 3.1, 0, .03, 3.3, .55, .06, '#b9b2a0');
    bx(g, 2.4, 0, .04, .95, 2.3, .06, '#e6e3dc'); bx(g, 2.4, .02, .08, .8, 2.2, .04, '#9a5a32'); rejaV(g, 1.95, .05, .1, .1, 2.2, '#2a2a2a', .05);
    enrollar(g, 3.9, .8, 1.25, 1.35, '#8a8a7a', '#6f6f62');
    veredaS(-55.5, -65); flat.rect(-62.5, ZS - 1.9, -61.5, ZS, .207, '#c9c5ba');
    addTree(-63.6, ZS - 2.8, 1.15, false, PELADO);
    { const m = group(-59.6, ZS - 2.6); for (const [x, z] of [[-.35, -.2], [.35, -.2], [-.35, .2], [.35, .2]]) poleIn(m, [x, 0, z], [x, .75, z], .025, '#6a5a3a'); bx(m, 0, .75, 0, .85, .45, .5, '#8a7a5a'); }   // caja de metal vieja
  }
  // S4) galpón alto de ladrillo pintado de blanco (x -65..-73) con portón de chapa acanalada, puertita y ventana alta
  { const g = group(-69, ZS, Math.PI);   // local -4..4
    body(g, -4, 4, 0, 20, 6.6, '#ecebe6'); for (let y = .2; y < 6.6; y += .2) bx(g, 0, y, .03, 8, .015, .01, '#d9d7d0');
    bx(g, 0, 6.5, .02, 8.05, .12, .1, '#dcdad2');
    bx(g, -1.0, 0, .04, 3.9, 4.6, .06, '#d2d2cc'); bx(g, -1.0, .03, .08, 3.7, 4.5, .03, '#a9b0a8'); for (let x = -2.75; x < .8; x += .2) bx(g, x, .05, .11, .05, 4.45, .02, '#8f968e');   // portón de chapa
    bx(g, 2.5, 0, .04, .9, 2.1, .06, '#e6e3dc'); bx(g, 2.5, .02, .08, .78, 2.0, .04, '#f6f6f4'); bx(g, 2.5, 1.5, .1, .4, .3, .02, '#3b4a55');
    bx(g, 2.3, 4.0, .04, 1.1, .9, .06, '#8a7a6a'); rejaV(g, 2.3, 4.0, .09, 1.1, .9, '#3a3a3a', .14); bx(g, 2.6, 2.6, .05, .4, .5, .02, '#f2f2ee'); bx(g, 2.6, 2.75, .07, .3, .12, .01, '#c8261e');
    veredaS(-65, -73); entrada(-66.1, -69.9, '#c9c5ba'); flat.rect(-69.9, ZS - 1.9, -66.1, ZS, .2065, '#c9c5ba');
    addTree(-70.9, ZS - 2.6, .6, false, PELADO); poleIn(group(-70.6, ZS - .6), [0, 0, 0], [0, 7.5, 0], .12, '#8a8a88');
  }
  // S5) casa de ladrillo (x -73..-79.5): zócalo blanco, postigos verdes, puerta naranja, borde de tejas arriba
  { const g = group(-76.25, ZS, Math.PI);   // local -3.25..3.25
    body(g, -3.25, 3.25, 0, 14, 3.4, '#f2f0ea'); bx(g, 0, .5, .03, 6.5, 2.5, .05, '#b0705a'); for (let y = .6; y < 3.0; y += .15) bx(g, 0, y, .06, 6.5, .015, .01, '#c99a86');
    bx(g, 0, 3.3, .05, 6.6, .12, .3, '#a8563e');
    for (const x of [-1.95, 1.75]) { bx(g, x, .9, .07, 1.3, 1.35, .04, '#f2f0ea'); bx(g, x, 1.0, .1, .85, 1.15, .02, '#7a5a3a'); for (const s of [-1, 1]) bx(g, x + s * .6, 1.0, .13, .35, 1.15, .04, '#2f7a3a'); }
    bx(g, -.15, 0, .07, 1.0, 2.4, .04, '#f2f0ea'); bx(g, -.15, .02, .1, .82, 2.25, .04, '#d27a40'); for (let k = 0; k < 3; k++) bx(g, -.15 - .2 + k * .2, 1.85, .13, .15, .2, .01, '#d9dde0');
    veredaS(-73, -79.5); addTree(-77.2, ZS - 2.6, .6, false, PELADO);
  }
  // S6) ESQUINA Córdoba y Dr. Brunet (lado sur): blanca con ochava; en la ochava el PUNTO DIGITAL con la persiana levantada
  { const XC = -89.5, XE = -79.5, ZF = -32, OC = 3, WH = '#f2f0ea', VIO = '#8a5a8a';
    const P1 = [XC + OC, ZS], P2 = [XC, ZS + OC], IN = OC * .7071;   // la sala de computadoras se mete 3 m desde la ochava
    const FOOT = [[XE, ZS], P1, [P1[0] + IN, P1[1] + IN], [P2[0] + IN, P2[1] + IN], P2, [XC, ZF], [XE, ZF]];
    extrudePoly(FOOT, 0, 4.0, WH); extrudePoly(FOOT, 4.0, .15, '#e2dfd6');
    addCol(XC + OC, ZS, XE, ZF); addCol(XC, ZS + OC, XC + OC, ZF); mapRects.push([XC, ZS, XE, ZF, WH]);
    // frente sobre Brunet (local +x = oeste): puerta de madera alta, cartelito azul, ventana tapiada y portón enrollable blanco
    { const L = XE - (XC + OC), g = group((XE + XC + OC) / 2, ZS, Math.PI);   // L = 7 · local -3.5..3.5
      bx(g, 0, 0, .03, L, .3, .05, '#dcdad2');
      bx(g, -3.0, 0, .04, 1.1, 2.6, .06, '#e6e3dc'); bx(g, -3.0, .02, .08, .95, 2.5, .04, '#7a4a32'); bx(g, -3.0, .05, .11, .03, 2.4, .02, '#5a3420');
      bx(g, -2.0, 2.4, .05, 1.0, .3, .03, '#4a90d0'); bx(g, -1.0, .7, .04, 1.7, 1.5, .06, '#f6f6f4'); bx(g, .3, 0, .06, .25, 4.0, .1, '#e6e3dc');
      enrollar(g, 1.95, 0, 2.4, 2.6, '#f6f6f4', '#dcdad2');
    }
    // ochava: PUNTO DIGITAL — sala abierta con vidriera, persiana levantada, computadoras y un hombre alto usando una
    { const len = OC * Math.SQRT2, og = group((P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2, -3 * Math.PI / 4);   // local +z = hacia la esquina (-x, -z)
      bx(og, 0, 0, -1.5, len, .08, 3, '#cfc8b8'); bx(og, 0, 2.95, -1.5, len, 1.05, 3, WH);                                   // piso y techo de la sala
      { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .6), lam({ color: 0xffffff, emissive: 0xdedad0 })); pl.rotation.x = Math.PI / 2; pl.position.set(0, 2.93, -1.5); og.add(pl); }
      bx(og, 0, 0, -.05, len, .8, .12, VIO); for (const s of [-1, 1]) bx(og, s * (len / 2 - .1), 0, -.05, .2, 2.95, .12, VIO);   // antepecho y jambas violetas
      bx(og, 0, 2.6, .05, len, .35, .3, '#8a8a86'); for (let y = 2.65; y < 2.95; y += .08) bx(og, 0, y, .21, len, .02, .01, '#6f6f6a');   // persiana levantada (enrollada arriba)
      { const gl = new THREE.Mesh(new THREE.PlaneGeometry(len - .4, 1.8), new THREE.MeshLambertMaterial({ color: 0xbcd8e6, transparent: true, opacity: .18, side: THREE.DoubleSide })); gl.position.set(0, 1.7, -.04); og.add(gl); }
      bx(og, 0, 1.7, -.03, .05, 1.8, .04, VIO);
      signIn(og, 'PUNTO DIGITAL', 0, 3.4, .08, 3.4, .42, VIO, '#ffffff');
      colLocal(og, -len / 2, -.12, len / 2, .02, null);
      // escritorios con computadoras (contra el fondo y a un costado)
      const compu = (x, z, ry) => { const c = group(0, 0); og.add(c); c.position.set(x, 0, z); c.rotation.y = ry;
        bx(c, 0, .72, 0, 1.3, .05, .65, '#c9b18a'); for (const [lx, lz] of [[-.6, -.28], [.6, -.28], [-.6, .28], [.6, .28]]) bx(c, lx, 0, lz, .05, .72, .05, '#5a5a5a');
        bx(c, 0, .77, -.15, .1, .2, .1, '#2a2a2a'); bx(c, 0, .95, -.18, .62, .4, .05, '#1f1f1f');
        const s = new THREE.Mesh(new THREE.PlaneGeometry(.56, .34), lam({ color: 0x4a8ad0, emissive: 0x2a5a9a })); s.position.set(0, 1.15, -.15); c.add(s);
        bx(c, 0, .77, .08, .45, .02, .15, '#2a2a2a'); bx(c, .35, .77, .1, .08, .02, .1, '#2a2a2a');
        bx(c, 0, 0, .55, .45, .45, .45, '#3a3a3a'); bx(c, 0, .45, .76, .45, .5, .06, '#3a3a3a'); return c; };
      compu(-.9, -2.55, 0); compu(.95, -2.55, 0); compu(-1.65, -1.2, Math.PI / 2);
      // hombre alto (≈1,95 m) parado usando la computadora de la derecha
      { const m = group(0, 0); og.add(m); m.position.set(.95, 0, -1.5);
        for (const s of [-1, 1]) { bx(m, s * .11, 0, 0, .17, .95, .2, '#2b3445'); bx(m, s * .11, 0, .04, .18, .1, .3, '#1f1f1f'); }
        bx(m, 0, .95, 0, .5, .68, .26, '#c0392b'); bx(m, 0, 1.63, 0, .2, .08, .2, '#e0b08a'); bx(m, 0, 1.68, 0, .26, .27, .26, '#e0b08a'); bx(m, 0, 1.92, .01, .28, .08, .28, '#3a2616');
        for (const s of [-1, 1]) { bx(m, s * .3, 1.25, 0, .13, .38, .14, '#c0392b'); bx(m, s * .27, 1.1, -.22, .12, .12, .42, '#c0392b'); bx(m, s * .25, 1.05, -.45, .1, .1, .1, '#e0b08a'); }
        m.rotation.y = .15; }
    }
    // frente sobre Córdoba (mira al -x, local +x = sur): blanco con la persiana grande de enrollar
    { const L = ZF - (ZS + OC), g = group(XC, (ZS + OC + ZF) / 2, -Math.PI / 2);   // L = 4.5 · local -2.25..2.25
      bx(g, 0, 0, .03, L, .4, .05, '#dcdad2'); enrollar(g, .1, .7, 1.9, 1.6, '#e6e1d2', '#cfc8b4');
    }
    // S7) sobre Córdoba, a la derecha del Punto Digital: FERIA "La Turca" (violeta, x -89.5..-77, z -32..-24) y casa blanca con faja gris (z -24..-19.5)
    { const FT = '#c07aa0', XB = -79.5;   // fondo hasta la casa de ladrillo de Brunet
      extrudePoly([[XC, ZF], [XB, ZF], [XB, -24], [XC, -24]], 0, 4.2, FT); extrudePoly([[XC, ZF], [XB, ZF], [XB, -24], [XC, -24]], 4.2, .12, '#b06a90');
      addCol(XC, ZF, XB, -24); mapRects.push([XC, ZF, XB, -24, FT]);
      const g = group(XC, -28, -Math.PI / 2);   // local -4..4, +x = sur (la derecha en la foto)
      bx(g, 0, 0, .03, 8, .25, .05, '#a86888');
      bx(g, -1.1, 0, .04, 1.15, 2.5, .06, '#d9c9a8'); bx(g, -1.1, .03, .08, 1.0, 2.4, .04, '#a8884a');                                   // puerta de madera con vidrios
      for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) bx(g, -1.33 + i * .46, 1.0 + j * .27, .11, .36, .21, .01, '#3b4a55');
      { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, 256, 96);
        x.fillStyle = '#c8261e'; x.textAlign = 'center'; x.font = 'bold 30px Arial'; x.fillText('FERIA', 110, 36); x.font = 'italic bold 34px Georgia'; x.fillText('La Turca', 110, 78);
        x.fillStyle = '#4a7ac0'; x.fillRect(205, 15, 14, 60); x.fillStyle = '#e88aa8'; x.fillRect(225, 20, 14, 55);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .65), lam({ map: t })); m.position.set(-1.3, 3.0, .05); g.add(m); }
      bx(g, -1.1, 2.55, .1, .12, .2, .14, '#2a2a2a'); bx(g, -.55, 2.25, .2, .8, .55, .3, '#efefec'); bx(g, -3.4, 1.2, .05, .2, .3, .05, '#f2f2ee');
      // maniquí con ropa en la vereda
      { const mq = group(0, 0); g.add(mq); mq.position.set(-1.85, 0, .45); poleIn(mq, [0, 0, 0], [0, .9, 0], .03, '#9a9a9a'); bx(mq, 0, 0, 0, .3, .03, .3, '#9a9a9a');
        for (const s of [-1, 1]) bx(mq, s * .08, .2, 0, .12, .75, .14, '#d8434a'); bx(mq, 0, .95, 0, .36, .55, .2, '#3a5ac0'); bx(mq, 0, 1.5, 0, .1, .1, .1, '#e8dccb'); bx(mq, 0, 1.55, 0, .2, .26, .2, '#e8dccb'); }
      poleIn(group(XC - 2.6, -31.9), [0, 0, 0], [0, 8, 0], .13, '#8a8a88');                                                        // poste
      poleIn(group(XC - 2.2, -27.3), [0, 0, 0], [0, .9, 0], .1, '#8a7a5a');                                                       // poste chico de madera
      addTree(XC - 2.4, -28.1, 1.1, false, PELADO);
      // casa blanca con faja gris arriba y puerta de madera
      extrudePoly([[XC, -24], [XB, -24], [XB, -19.5], [XC, -19.5]], 0, 4.2, '#f2f0ea'); addCol(XC, -24, XB, -19.5); mapRects.push([XC, -24, XB, -19.5, '#f2f0ea']);
      const h = group(XC, -21.75, -Math.PI / 2);   // local -2.25..2.25
      bx(h, 0, 2.9, .02, 4.5, 1.3, .03, '#a9a59a'); bx(h, 0, 2.85, .04, 4.5, .08, .06, '#8f8b80'); bx(h, 0, 0, .03, 4.5, .3, .05, '#c9c5ba');
      bx(h, .2, 0, .04, 1.1, 2.4, .06, '#c9c5ba'); bx(h, .2, .02, .08, .95, 2.3, .04, '#6e5a40'); for (let k = 0; k < 4; k++) bx(h, .2, .3 + k * .5, .11, .85, .03, .01, '#4a3a28');
      for (const [x, y, w, hh] of [[1.4, .4, .8, .3], [-1.5, .5, .6, .25]]) bx(h, x, y, .05, w, hh, .02, '#b0705a');   // revoque caído
      flat.rect(XC - 1.9, ZF, XC, -19.5, .206, '#c4b6a6'); flat.rect(-92.88, ZF, XC - 1.9, -19.5, .205, '#6f8f45');
      flat.rect(-92.88, -28.9, XC - 1.9, -27.1, .2058, '#c4b6a6');   // senderito de cemento hasta la puerta de la feria
      mapLabels.push([-84, -28, 'Feria La Turca']);
    }
    veredaS(XE, XC + OC); entrada(-83.7, -86.1);
    flat.rect(XC - 1.9, ZS, XC, ZF, .206, '#c4b6a6'); flat.rect(-92.88, ZS - 3.38, XC - 1.9, ZF, .205, '#6f8f45');
    flat.rect(XC - 1.9, ZS - 3.38, XC + OC, ZS + OC, .2065, '#c4b6a6');
    addTree(-92.4, -35.5, 1.0, false, PELADO); addTree(-81, ZS - 2.6, .9, false, PELADO);
    mapLabels.push([-86, -36, 'Punto Digital']);
  }
  plazaRects.push([-89.6, -39.5, -44, -18]);   // sin árboles ni casas al azar en estos lotes
}

// =========================================================================
// Córdoba lado este, de Dr. Brunet (casa de chapa verde de la esquina) al Banco Macro (fotos de Street View del usuario, de sur a norte):
// C1 ladrillo viejo con arcos, puerta roja y puerta oscura · C2 revoque verdecito con portón de chapa acanalada · C3 muro de ladrillo con
// puerta blanca y portón de chapa marrón (casita atrás con alero) · C4 casa gris con piedra abajo, galería, murito de piedra con reja y portón de reja ·
// C5 Mutual (blanca, ventanal con reja, torre con el logo, banderas) y local blanco con persiana · C6 casita de ladrillo · C7 muro de ladrillo hasta el Banco.
// =========================================================================

{
  // la cuadra se armó con medidas de -66 a -110 y se comprime (K) para que termine en -106, donde arranca el muro de ladrillo del Banco Macro
  const K = 40 / 44, MZ = z => -66 + (z + 66) * K;
  const group = (x, z, ry = 0) => GROUP_W(x, MZ(z), ry), addTree = (x, z, ...r) => TREE_W(x, MZ(z), ...r), addBush = (x, z, ...r) => BUSH_W(x, MZ(z), ...r);
  const flat = { rect: (x0, z0, x1, z1, ...r) => FLAT_W.rect(x0, MZ(z0), x1, MZ(z1), ...r) };
  const XL = -89.5;   // línea municipal este de Córdoba · grupos con ry = -PI/2: local +z = hacia la calle (oeste), local +x = sur = la derecha en las fotos
  const casa = (zN, zS) => { const zc = (zN + zS) / 2, g = group(XL, zc, -Math.PI / 2); g.scale.x = K; return { g, w: zS - zN, zc }; };
  const body = (g, x0, x1, d0, d1, h, col) => { bx(g, (x0 + x1) / 2, 0, -(d0 + d1) / 2, x1 - x0, h, d1 - d0, col); colLocal(g, x0, -d1, x1, -d0, col); };
  const rejaV = (g, x, y0, z, w, h, col, step = .13) => { for (let k = 1; k < Math.round(w / step); k++) bx(g, x - w / 2 + k * step, y0, z, .03, h, .03, col); for (const y of [y0, y0 + h - .04]) bx(g, x, y, z, w + .04, .04, .04, col); };
  const enrollar = (g, x, y0, w, h, col, lin) => { bx(g, x, y0, .04, w, h, .05, col); for (let y = y0 + .1; y < y0 + h - .04; y += .1) bx(g, x, y, .07, w, .02, .01, lin); bx(g, x, y0 + h, .06, w + .1, .18, .1, lin); };
  const arco = (g, x, y0, w, h, glass = '#3b4a55', marco = '#e6dcc8', z = 0) => {   // ventana / puerta / nicho con medio punto
    bx(g, x, y0, z + .05, w, h - w / 2, .05, glass); const a = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 16, 0, Math.PI), lam({ color: glass })); a.position.set(x, y0 + h - w / 2, z + .08); g.add(a);
    for (const s of [-1, 1]) bx(g, x + s * (w / 2 + .05), y0, z + .07, .1, h - w / 2, .08, marco); const r = new THREE.Mesh(new THREE.TorusGeometry(w / 2 + .05, .05, 6, 16, Math.PI), lam({ color: marco })); r.position.set(x, y0 + h - w / 2, z + .08); g.add(r); };
  const veredaC = (z0, z1, col = '#c4b6a6', gr = '#6f8f45') => { flat.rect(XL - 1.9, z0, XL, z1, .206, col); flat.rect(-92.88, z0, XL - 1.9, z1, .205, gr); };
  const entradaC = (z0, z1, col = '#c4b6a6') => flat.rect(-92.88, z0, XL - 1.9, z1, .2058, col);
  const PELADO = ['#9c7a45', '#8a6a3a'], VERDE = ['#4b7a30', '#5e8a3a', '#557f35'];

  // C1) ladrillo viejo con arcos (z -77..-66): ventana con persiana, puerta blanca, ventana de arco con reja, puerta oscura, puerta roja con nicho de arco
  { const { g, w, zc } = casa(-77, -66), LAD = '#a8604a';   // local -5.5..5.5
    body(g, -5.5, 2.6, 0, 8.5, 4.6, LAD); body(g, 2.6, 5.5, 0, 8.5, 5.2, '#a05a44');
    bx(g, 0, 0, .03, w, .6, .06, '#8a4a3a'); for (let y = .7; y < 4.6; y += .15) bx(g, -1.45, y, .04, 8.1, .015, .01, '#c48a72');
    bx(g, -1.45, 3.75, .08, 8.1, .15, .2, '#9a5440'); bx(g, -1.45, 4.5, .06, 8.2, .12, .15, '#9a5440'); bx(g, 4.05, 5.1, .06, 3.0, .12, .15, '#9a5440');
    for (const x of [-5.4, 2.6, 5.4]) bx(g, x, 0, .08, .35, x === 2.6 ? 5.2 : 4.6, .18, '#9a5440');                                            // pilastras
    bx(g, -4.4, 1.0, .04, 1.1, 1.1, .05, '#e6dcc8'); enrollar(g, -4.4, 1.05, .95, 1.0, '#f2f2ee', '#d9d6cf');
    bx(g, -3.0, 0, .04, .95, 2.3, .06, '#e6dcc8'); bx(g, -3.0, 0, .08, .8, 2.2, .04, '#f2f2ee'); bx(g, -3.0, 1.5, .11, .2, .2, .01, '#3b4a55');
    arco(g, -1.4, .55, 1.0, 2.2); rejaV(g, -1.4, .6, .12, .95, 1.7, '#2a2a2a', .12);
    arco(g, .9, 0, .95, 2.6, '#4a3a30', '#e6dcc8');                                                                            // puerta oscura con arco
    bx(g, 4.1, 0, .04, 1.0, 2.35, .06, '#c9b8a0'); bx(g, 4.1, 0, .08, .85, 2.25, .04, '#7a2a2a'); arco(g, 4.1, 2.9, 1.3, 1.8, '#b0705a', '#c48a72');   // puerta roja y nicho de arco
    for (let y = .6; y < 2.4; y += .15) bx(g, 4.1, y, .02, 1.6, .02, .03, '#7a3a2a');                                         // ladrillo más oscuro abajo
    for (let y = 0; y < 4.2; y += .35) bx(g, .1 + R(-.1, .1), y, .14, .35, .4, .15, '#3f6a2a');   // enredadera
    veredaC(-77, -66); addTree(XL - 2.9, -74.2, 1.15, false, PELADO); poleIn(group(XL - 2.7, -70.3), [0, 0, 0], [0, 8, 0], .12, '#c0703a');
    addBush(XL - 1.2, -76.2, .6, 0); addBush(XL - 2.6, -72.5, .45, 0);
  }
  // C2) revoque verdecito (z -82..-77) con portón de chapa acanalada de dos hojas
  { const { g, w } = casa(-82, -77), VC = '#c9cfa8';   // local -2.5..2.5
    body(g, -2.5, 2.5, 0, 14, 3.6, VC); bx(g, 0, 3.45, .1, w + .1, .2, .3, '#b8bcc0');
    bx(g, .2, 0, .04, 4.1, 2.95, .06, '#d2d2cc'); bx(g, .2, .03, .08, 3.95, 2.85, .03, '#d8dcde'); for (let x = -1.7; x < 2.15; x += .2) bx(g, x, .05, .11, .05, 2.8, .02, '#b4b9bc');
    bx(g, .2, .03, .12, .04, 2.85, .02, '#9a9fa2'); bx(g, -.9, .1, .13, .8, 1.9, .01, '#c4c8ca'); bx(g, .2, 3.1, .15, .2, .12, .15, '#2a2a2a');
    for (const [x, y] of [[-2.3, 1.3], [-2.3, .8]]) bx(g, x, y, .05, .22, .3, .08, '#7a7d82');
    veredaC(-82, -77); entradaC(-81.5, -77.5);
    addBush(XL - 2.6, -76.6, .5, 0); for (let k = 0; k < 4; k++) addBush(XL - R(1.6, 3.2), R(-76.8, -74.6), R(.3, .5), 0);
  }
  // C3) muro de ladrillo con puerta blanca y portón de chapa marrón (z -87.5..-82); atrás casita blanca con alero de chapa
  { const { g, w, zc } = casa(-87.5, -82);   // local -2.75..2.75
    body(g, -2.75, -.75, 0, .3, 2.3, '#b0684a'); for (let y = .15; y < 2.3; y += .15) bx(g, -1.75, y, .02, 2.0, .015, .01, '#c99a86');
    bx(g, -1.85, 0, .03, .85, 2.1, .05, '#f2f2ee'); for (let y = .3; y < 2; y += .3) bx(g, -1.85, y, .06, .7, .02, .01, '#d9d6cf');
    bx(g, .85, 0, -.05, 3.1, 2.1, .08, '#8a5a3a'); for (let x = -.55; x < 2.4; x += .5) bx(g, x, .1, .0, .06, 1.9, .03, '#6e4428');   // portón de chapa marrón
    for (let k = 0; k < 6; k++) bx(g, -.45 + k * .52, 1.75, .02, .3, .3, .02, '#7a4a2e'); rejaV(g, .85, 2.1, -.05, 3.1, .6, '#3a3a3a', .15);
    bx(g, 2.55, 0, -.1, .4, 2.9, .4, '#c9cfa8'); bx(g, -.6, 0, -.1, .3, 2.5, .3, '#f2f2ee');
    colLocal(g, -.75, -.15, 2.75, 0, null);
    body(g, -2.75, 2.2, 4.5, 12, 2.9, '#f2f0ea'); bx(g, 0, 2.6, -2.6, 4.9, .08, 3.8, '#a9b0b4');                                      // casita del fondo y alero de chapa
    bx(g, .6, .9, -4.45, 1.0, .9, .05, '#3b4a55'); rejaV(g, .6, .9, -4.4, 1.0, .9, '#2a2a2a', .12);
    flat.rect(XL, -87.5, XL + 4.5, -82, .065, '#b9b4aa');
    veredaC(-87.5, -82); entradaC(-85.4, -82.3); addTree(XL - 2.9, -81.95, .75, false, PELADO); addTree(XL - 2.9, -87.3, 1.0, false, PELADO);
  }
  // C4) casa gris con piedra abajo (galería con puerta y ventana de vidrio en bloques), murito de piedra con reja y portoncito, portón de reja
  { const { g, w, zc } = casa(-97, -87.5), GR = '#a9b0b8', PIE = '#c9b89a';   // local -4.75..4.75
    body(g, -4.75, -2.3, 0, 12, 3.3, GR); body(g, -2.3, -.1, 1.6, 12, 3.3, GR); bx(g, -1.2, 2.6, -.8, 2.2, .7, 1.6, GR); body(g, -4.75, -.1, 2.5, 12, 4.2, '#b4bac2');
    bx(g, -2.35, 0, -.1, .35, 3.4, .35, '#7a8088');                                                                        // pilar oscuro de la galería
    bx(g, -3.5, 0, .03, 2.5, .9, .06, PIE); bx(g, -1.2, 0, -1.57, 2.2, .9, .06, PIE);
    bx(g, -3.5, 1.1, .04, 1.4, 1.1, .05, '#e6eaee'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) bx(g, -4.0 + i * .33, 1.17 + j * .33, .08, .28, .28, .01, '#cfe0ea');   // ventana de vidrio en bloques
    bx(g, -3.5, 1.0, .08, 1.5, .08, .15, '#d9dde0');
    bx(g, -1.0, 0, -1.57, .95, 2.3, .06, '#e6e3dc'); bx(g, -1.0, 0, -1.53, .8, 2.2, .04, '#c9c2b0'); bx(g, -1.0, 1.2, -1.5, .5, .5, .02, '#3b4a55'); bx(g, -1.7, 0, -1.56, .35, 2.2, .04, '#3b4a55');
    bx(g, -1.2, 0, -.8, 2.2, .08, 1.6, '#b9a58a');
    bx(g, 1.75, 0, -.1, 2.0, .85, .3, PIE); for (const x of [-.05, .75, 2.75]) bx(g, x, 0, -.1, .3, 1.3, .35, '#e2dfd6'); rejaV(g, 1.75, .85, -.1, 1.9, .45, '#b9bdc0', .15);
    rejaV(g, .35, .05, -.05, .5, 1.25, '#9aa0a4', .1);                                                                      // portoncito
    rejaV(g, 3.8, .05, -.05, 1.9, 1.4, '#b9bdc0', .12); bx(g, 4.7, 0, -.1, .15, 1.6, .15, '#e2dfd6');                           // portón de reja del pasillo
    colLocal(g, -.1, -.2, 4.75, 0, null);
    bx(g, 4.62, 0, -6, .25, 2.8, 12, '#f2f0ea'); bx(g, 4.62, 2.8, -6, .32, .08, 12, '#dcdad2'); colLocal(g, 4.5, -12, 4.75, 0, null);   // tapial blanco que la separa de la casa de la derecha
    bx(g, 3.75, 0, -2.6, 1.8, 2.8, .25, '#f2f0ea'); colLocal(g, 2.85, -2.75, 4.75, -2.45, null);                                       // paredón blanco detrás del portón
    body(g, .3, 4.5, 5.5, 12, 3.0, '#f2f0ea'); bx(g, 2.6, 1.0, -5.45, 1.2, 1.0, .05, '#3b4a55'); for (let i = 0; i < 4; i++) bx(g, 2.15 + i * .3, 1.0, -5.42, .03, 1.0, .02, '#f2f0ea');
    flat.rect(XL, -91.5, XL + 5.5, -87.5, .065, '#6f8f45'); flat.rect(XL, -89.4, XL + 5.5, -87.6, .07, '#b9b4aa');
    veredaC(-97, -87.5, '#b8aca0'); entradaC(-89.5, -87.5, '#b8aca0'); flat.rect(-92.88, -96.5, XL - 1.9, -95.6, .2058, '#c9c5ba');
    addTree(XL - 2.8, -90.6, .7, false, PELADO); poleIn(group(XL - 2.9, -95.1), [0, 0, 0], [0, 7.5, 0], .1, '#8a8a88'); addTree(XL - 2.8, -96.6, 1.1, false, VERDE);
  }
  // C5) MUTUAL (blanca: ventanal con reja, torre con el logo, puerta con reja, banderas) y local blanco con persiana gris al lado (z -105.5..-97)
  { const { g, w, zc } = casa(-105.5, -97), WH = '#f2f0ea';   // local -4.25..4.25 (norte → sur)
    body(g, -4.25, -1.6, 0, 12, 3.6, '#ecebe6'); body(g, -1.6, 4.25, 0, 12, 3.8, WH); bx(g, 1.75, 0, .2, .9, 4.7, .4, WH); bx(g, 4.05, 0, .1, .35, 4.0, .25, WH);
    bx(g, -2.9, 3.2, .05, 2.7, .15, .15, '#dcdad2'); bx(g, -3.3, .6, .04, 1.3, 1.7, .05, '#8a8f94'); for (let y = .7; y < 2.3; y += .1) bx(g, -3.3, y, .07, 1.3, .02, .01, '#6f7478');
    bx(g, -2.2, 0, .04, .85, 2.2, .06, '#e6e3dc'); bx(g, -2.2, 0, .08, .72, 2.15, .04, '#f6f6f4');
    bx(g, .05, .35, .04, 2.4, 2.1, .06, '#e6e3dc'); bx(g, .05, .4, .08, 2.25, 2.0, .02, '#3b4a55'); rejaV(g, .05, .4, .11, 2.25, 2.0, '#f2f2ee', .12);   // ventanal con reja
    bx(g, 2.95, 0, .04, 1.2, 2.4, .06, '#e6e3dc'); bx(g, 2.95, .02, .08, 1.05, 2.3, .03, '#3b4a55'); rejaV(g, 2.75, .05, .11, .5, 2.2, '#f2f2ee', .08); bx(g, 3.25, 1.2, .1, .35, .45, .01, '#f6f6f4');
    { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#e8e6e0'; x.fillRect(0, 0, 128, 160);
      x.strokeStyle = '#8a8a86'; x.lineWidth = 6; x.beginPath(); x.moveTo(40, 20); x.lineTo(64, 50); x.lineTo(88, 20); x.moveTo(64, 50); x.lineTo(64, 80); x.moveTo(36, 46); x.lineTo(92, 46); x.stroke();
      x.fillStyle = '#6a6a66'; x.textAlign = 'center'; x.font = 'bold 22px Arial'; x.fillText('Mutual', 64, 118); x.font = '16px Arial'; x.fillText('N.E.K.C.', 64, 142);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.0), lam({ map: t })); m.position.set(1.75, 3.35, .41); g.add(m); }
    for (const [x, c1, c2] of [[1.1, '#3a9a4a', '#f2c21b'], [2.4, '#74acdf', '#ffffff']]) { poleIn(g, [x, 3.2, .2], [x, 4.6, 1.2], .025, '#cfcfcf');
      const f = new THREE.Mesh(new THREE.PlaneGeometry(.55, .38), lam({ color: c1, side: THREE.DoubleSide })); f.position.set(x + .28, 4.3, 1.0); f.rotation.x = -.6; g.add(f);
      const f2 = new THREE.Mesh(new THREE.PlaneGeometry(.55, .13), lam({ color: c2, side: THREE.DoubleSide })); f2.position.set(x + .28, 4.3, 1.02); f2.rotation.x = -.6; g.add(f2); }
    for (const x of [1.15, 2.35]) { cylIn(g, x, 2.6, .12, .17, .04, '#d84a3a', 0).rotation.set(Math.PI / 2, 0, 0); }
    flat.rect(-92.88, -105.5, XL, -97.4, .2062, '#9a9690');                                                                 // vereda de baldosas grises hasta el cordón
    { const bk = group(XL - 2.4, -99.8); for (let k = 0; k < 4; k++) poleIn(bk, [0, .05, -.6 + k * .4], [0, .55, -.6 + k * .4], .025, '#c9c9c9'); poleIn(bk, [0, .55, -.65], [0, .55, .65], .02, '#c9c9c9'); }   // bicicletero
    addTree(XL - 2.6, -97.0, 1.15, false, VERDE);
    mapLabels.push([XL + 4, MZ(-101), 'Mutual']);
  }
  // C6) casita de ladrillo con borde blanco (z -110..-105.5): ventana con reja blanca y puerta blanca con macetero
  { const { g } = casa(-110, -105.5);   // local -2.25..2.25
    body(g, -2.25, 2.25, 0, 12, 3.1, '#f2f0ea'); bx(g, 0, .3, .03, 4.5, 2.45, .05, '#b5603f'); for (let y = .4; y < 2.75; y += .15) bx(g, 0, y, .06, 4.5, .015, .01, '#c99a86');
    bx(g, -1.1, .9, .07, 1.45, 1.2, .04, '#f2f0ea'); enrollar(g, -1.1, .95, 1.3, 1.1, '#f6f6f4', '#dcdad2');
    bx(g, 1.35, 0, .07, 1.0, 2.35, .04, '#f2f0ea'); bx(g, 1.35, .02, .1, .82, 2.2, .04, '#f6f6f4'); bx(g, .95, 0, .3, .3, .5, .3, '#e8e6e0'); bx(g, .95, .5, .3, .35, .3, .35, '#5f8a3a');
    veredaC(-110, -105.5);
    { const m = group(XL - 3.0, -109.2); poleIn(m, [0, 0, 0], [0, .9, 0], .03, '#5a5a5a'); bx(m, 0, .9, 0, .5, .3, .4, '#6a8a6a'); }
  }
  // (el muro de ladrillo con la puerta blanca que sigue hasta el portón del Banco Macro es parte del bloque del banco)
  FLAT_W.rect(XL, -110.2, XL + 12, -106, .065, '#6f8f45'); TREE_W(XL + 6, -108.5, 1.2, false, VERDE);   // patio detrás del muro
  FLAT_W.rect(XL - 1.9, -110.2, XL, -106, .206, '#c4b6a6'); FLAT_W.rect(-92.88, -110.2, XL - 1.9, -106, .205, '#6f8f45');
  TREE_W(XL - 2.8, -108.3, .9, false, PELADO); poleIn(GROUP_W(XL - 2.9, -107.6), [0, 0, 0], [0, 7.5, 0], .1, '#8a8a88');
  { const m = GROUP_W(XL - 3.1, -109.7); for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) poleIn(m, [x, 0, z], [x, .5, z], .02, '#5a5a5a'); bx(m, 0, .5, 0, .7, .4, .7, '#8a9a8a'); }   // canasto de basura
  plazaRects.push([-89.6, -110.2, -70, -66]);   // sin árboles ni casas al azar en estos lotes
}

// =========================================================================
// Callecita en L que rodea la plaza del escenario (fotos del usuario tomadas de espaldas a la plaza):
// lado norte (z = -400.5): a la derecha de la Comuna (su costado blanco da al baldío) el baldío con el techito a dos aguas en el piso,
// y la casa con galería, reja negra y garaje de madera justo antes de doblar ·
// lado este (x = 63.5, hasta Bv. Lavalle): muro de ladrillo con portón de chapa · muro de revoque rústico con puertita negra ·
// galpón de ladrillo con portón rojo y el tractor McCormick Farmall · reja con casa de tejas atrás y portón de madera ·
// galpón de chapa con techo curvo · muro de ladrillo · esquina alta de Lavalle.


// =========================================================================
// Av. Centenario lado oeste, de La Rioja (z = +58.0) hasta Catamarca (z = +139.5) + vueltas por La Rioja y Catamarca (11 fotos Street View):
//  · esquina La Rioja: casa moderna blanca con laja beige flotante, carpinterías de madera rojiza, pérgola/alero plano, torre alta, portón madera y camioneta roja
//  · casa larga de techo gris inclinado, revestimiento cerámico vertical, porche profundo, moto azul 110 y ala sur con reja y aire
//  · casa vintage beige-rosada de 4 paños con murete y reja negra, puerta doble con paños vidriados laterales y portón blanco de 8 vidrios
//  · largo tapial de revoque gris gastado con puertita blanca + casita rústica gris + portón de chapa gris acanalada
//  · chalet de tejas rojas con pilares de ladrillo visto, garaje entreabierto con auto adentro, vereda rosa con guarda blanca y cesto doble + garaje independiente
//  · esquina Catamarca: tapial curvo/ochavado descascarado con parches de ladrillo + casita blanca/crema y casa rosada sobre Catamarca
// =========================================================================
{
  const g = group(0, 0), XF = -13.5, ZN = 58.0, ZS = 139.5;
  plazaRects.push([-43.0, ZN, XF, ZS]);
  const hsh = k => { const s = Math.sin(k * 89.3 + 31.7) * 43758.5453; return s - Math.floor(s); };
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
  // Fachada 3D real lado oeste mirando a +x (profundidad hacia -x!) con huecos genuinamente remetidos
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
  // Texturas 512×512 nítidas con UVs en metros reales (cero estiramiento y cero Z-fighting)
  const makeTex = (bg, cols, mode) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    if (mode === 'lajaBeige') {
      for (let y = 0; y < 512; y += 22) {
        const off = (Math.floor(y / 22) % 2) ? 38 : 0;
        for (let x = -38; x < 512; x += 78) {
          c.fillStyle = cols[Math.floor(hsh(x * 1.9 + y * 4.1) * cols.length)];
          c.fillRect(x + off + 2, y + 2, 74, 18);
        }
      }
    } else if (mode === 'ceramicoVert') {
      for (let x = 0; x < 512; x += 22) {
        for (let y = 0; y < 512; y += 56) {
          c.fillStyle = cols[Math.floor(hsh(x * 3.1 + y * 1.3) * cols.length)];
          c.fillRect(x + 2, y + 2, 18, 52);
        }
      }
    } else if (mode === 'revoque') {
      c.globalAlpha = .24;
      for (let i = 0; i < 900; i++) {
        const px = hsh(i * 11.3) * 512, py = hsh(i * 17.9) * 512;
        const rx = 5 + hsh(i * 5.7) * 18, ry = 12 + hsh(i * 9.1) * 44;
        c.fillStyle = cols[i % cols.length];
        c.fillRect(px, py, rx, ry);
      }
      c.globalAlpha = 1;
    } else if (mode === 'tapialViejo') {
      c.globalAlpha = .22;
      for (let i = 0; i < 800; i++) {
        const px = hsh(i * 13.7) * 512, py = hsh(i * 19.3) * 512;
        const rx = 6 + hsh(i * 7.1) * 20, ry = 14 + hsh(i * 3.9) * 48;
        c.fillStyle = cols[i % cols.length];
        c.fillRect(px, py, rx, ry);
      }
      c.globalAlpha = 1;
      // manchas orgánicas bajas de ladrillo descascarado (1 zona grande irregular y 1 chica, sin grilla repetitiva)
      for (const [bx0, by0, w, h] of [[40, 310, 145, 110], [315, 365, 95, 78]]) {
        for (let y = by0; y < by0 + h; y += 13) {
          for (let x = bx0; x < bx0 + w; x += 26) {
            if (hsh(x * 3.1 + y * 5.7) < .16) continue;
            c.fillStyle = hsh(x + y) < .5 ? '#9c5644' : '#864636';
            c.fillRect(x + ((Math.floor(y / 13) % 2) ? 0 : 12), y, 22, 10);
          }
        }
      }
    } else { // redBrick
      for (let y = 0; y < 512; y += 22) {
        const off = (Math.floor(y / 22) % 2) ? 30 : 0;
        for (let x = -30; x < 512; x += 60) {
          c.fillStyle = cols[Math.floor(hsh(x * 2.3 + y * 5.1) * cols.length)];
          c.fillRect(x + off + 2, y + 2, 56, 18);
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
  const texLajaBeige    = makeTex('#d8cfbe', ['#e6dfd1', '#cfc4b1', '#dcd3c2', '#c5b9a5', '#eae4d7'], 'lajaBeige');
  const texCeramicoVert = makeTex('#8d7262', ['#b3907a', '#a17f6a', '#c29f8a', '#947461'], 'ceramicoVert');
  const texRevoqueViejo = makeTex('#b4b1a8', ['#96938a', '#c8c5bc', '#85827a', '#a7a49b', '#7b7870'], 'revoque');
  const texTapialViejo  = makeTex('#cec9be', ['#b8b3a8', '#dcd8ce', '#9e9a90', '#e3dfd5'], 'tapialViejo');
  const texLadrilloRojo = makeTex('#c4b4a8', ['#a85842', '#994c38', '#b8664e', '#8e4532'], 'redBrick');

  // ---- Pasto de lotes y veredas fieles a las 11 fotos (extendiendo baldosas bajo fachadas hasta x = -15.6 para cero pasto bajo aberturas!) ----
  flat.rect(-43.0, ZN, -14.8, ZS, .065, '#6b9442');
  // Esquina La Rioja: pasto verde con entradas de cemento sobre La Rioja y Av. Centenario
  flat.rect(-13.6, 54.6, -9.2, 76.5, .2062, '#6f9a47');
  flat.rect(-15.5, 69.8, -9.2, 73.6, .2072, '#cbc4b6');       // entrada portón de madera sobre Av. Centenario
  flat.rect(-15.5, 73.6, -13.6, 76.5, .2062, '#6f9a47');
  flat.rect(-43.0, 54.6, -13.6, 60.5, .2062, '#6f9a47');       // vereda verde La Rioja
  flat.rect(-24.5, 54.6, -21.5, 60.5, .2072, '#cbc4b6');       // caminito peatonal acceso La Rioja (foto 11)
  flat.rect(-38.5, 54.6, -34.0, 60.5, .2072, '#cbc4b6');       // entrada garaje sobre La Rioja (camioneta roja)
  // Casa techo gris (z = 76.5..91.5): vereda de baldosas rosa terracota + entrada garaje + caminito peatonal
  flat.rect(-15.6, 76.5, -10.8, 91.5, .2072, '#d8b4a6');
  flat.rect(-10.8, 76.5, -9.2, 80.2, .2072, '#ccc5b7');        // entrada vehicular garaje
  flat.rect(-10.8, 80.2, -9.2, 83.2, .2062, '#6f9a47');
  flat.rect(-10.8, 83.2, -9.2, 84.6, .2072, '#d8b4a6');        // pasillo peatonal
  flat.rect(-10.8, 84.6, -9.2, 91.5, .2062, '#6f9a47');
  // Casa vintage beige-rosada (z = 91.5..104.5): vereda ancha crema + entrada garaje
  flat.rect(-15.6, 91.5, -10.6, 104.5, .2072, '#ded6c8');
  flat.rect(-10.6, 91.5, -9.2, 101.0, .2062, '#6f9a47');
  flat.rect(-10.6, 101.0, -9.2, 104.5, .2072, '#ccc5b7');
  // Largo tapial gris + casita rústica (z = 104.5..118.5): pasto + sendero de losas + plataforma puerta
  flat.rect(-14.2, 104.5, -9.2, 118.5, .2062, '#6f9a47');
  flat.rect(-12.4, 104.5, -11.3, 118.5, .2072, '#c8c4b8');
  flat.rect(-14.5, 112.2, -12.4, 118.5, .2072, '#c8c4b8');     // explanada frente a la casita y portón de chapa
  // Chalet tejas rojas + garaje independiente (z = 118.5..132.2): vereda rosa con guarda blanca limpia (sin Z-fighting!)
  flat.rect(-15.8, 118.5, -10.8, 132.2, .2072, '#c99688');
  flat.rect(-15.2, 118.6, -15.02, 132.0, .2082, '#eceae4');    // guarda blanca interior
  flat.rect(-11.02, 118.6, -10.84, 132.0, .2082, '#eceae4');   // guarda blanca exterior
  flat.rect(-15.02, 118.6, -11.02, 118.78, .2082, '#eceae4');  // guarda blanca norte
  flat.rect(-15.02, 131.82, -11.02, 132.0, .2082, '#eceae4');  // guarda blanca sur
  flat.rect(-10.8, 118.5, -9.2, 122.4, .2072, '#ccc5b7');      // entrada auto chalet
  flat.rect(-10.8, 122.4, -9.2, 129.2, .2062, '#6f9a47');
  flat.rect(-10.8, 129.2, -9.2, 132.2, .2072, '#ccc5b7');      // entrada garaje independiente
  // Esquina Catamarca (z = 132.2..142.86): pasto + senderito losas + cordón amarillo + vereda Catamarca (libre 2 cm antes del cordón)
  flat.rect(-14.5, 132.2, -9.2, 142.86, .2062, '#6f9a47');
  flat.rect(-12.4, 132.2, -11.3, 140.2, .2072, '#c8c4b8');
  bx(g, -9.12, .05, 138.0, .18, .12, 4.8, '#d9b536');          // cordón amarillo esquina Catamarca (foto 1)
  flat.rect(-22.2, 139.5, -13.6, 142.86, .2062, '#6f9a47');    // vereda verde Catamarca frente al tapial de esquina (libre 2 cm del cordón)

  // ---- 1) Esquina La Rioja: Casa moderna blanca con laja beige, madera rojiza, torre alta, portón madera y camioneta roja (fotos 9, 10 y 11) ----
  {
    const WH = '#f5f5f2', MAD = '#be5c3a', MADD = '#9e4729';
    // núcleo principal detrás de aberturas remetidas, dejando libre la esquina NE vidriada (x = -20.25..-15.25, z = 60.2..62.6)
    bx(g, -28.5, 0, 66.25, 25.7, 3.06, 7.30, WH);
    bx(g, -30.8, 0, 61.61, 21.1, 3.06, 1.98, WH);
    bx(g, -17.75, 0, 61.61, 5.0, .85, 1.98, WH);                // base murete bajo en esquina NE bajo ventanal en L
    bx(g, -18.05, .85, 61.85, 4.4, 2.21, 1.50, '#2a3238');      // interior oscuro tras ventanal en L de esquina
    // losa plana blanca saliente cubriendo toda la casa con vuelo hacia La Rioja y Av. Centenario (y = 3.08..3.46)
    bx(g, -28.2, 3.08, 64.9, 26.8, .38, 9.8, WH);
    // 4 aletas blancas salientes dividiendo paños sobre La Rioja (foto 11!)
    for (const fx of [-20.4, -27.2, -33.2, -39.2]) bx(g, fx, 0, 59.85, .24, 3.46, .95, WH);
    // frente sobre La Rioja (z = 60.2, mirando a -z): aberturas REMETIDAS con marcos madera rojiza + esquina NE vidriada en L!
    frontBandZ(60.2, .45, -1, 0, 3.12, -41.4, -15.65, [
      [-37.8, -34.2, .21, 2.52], [-32.8, -28.0, .82, 2.65], [-27.0, -21.2, .82, 2.65],
      [-24.2, -21.8, .21, 2.65], [-20.2, -15.65, .85, 2.94]
    ], WH);
    // puerta doble madera rojiza remetida (x = -23.0)
    bx(g, -23.0, .21, 60.58, 2.24, 2.38, .08, MAD);
    bx(g, -23.0, .21, 60.52, .05, 2.38, .04, MADD);
    // ventanales horizontales con carpintería madera rojiza y vidrio oscuro reflejante
    for (const [xa, xb] of [[-32.8, -28.0], [-26.8, -24.4]]) {
      const cx = (xa + xb) / 2, ww = xb - xa;
      bx(g, cx, .82, 60.58, ww, 1.80, .06, '#343e44');
      bx(g, cx, .82, 60.53, ww, .08, .04, MAD); bx(g, cx, 2.54, 60.53, ww, .08, .04, MAD);
      bx(g, cx, 2.15, 60.53, ww, .06, .04, MAD);
      for (let mx = xa + .04; mx <= xb - .04; mx += (xb - xa) / 3) bx(g, mx, .82, 60.53, .06, 1.80, .04, MAD);
    }
    // gran ventanal en L de la esquina NE (La Rioja x = -20.2..-15.2 + murete cantero bajo en L)
    bx(g, -17.7, .85, 60.58, 4.95, 2.09, .06, '#343e44');
    bx(g, -17.7, .85, 60.53, 4.95, .07, .04, MAD); bx(g, -17.7, 2.88, 60.53, 4.95, .07, .04, MAD);
    bx(g, -17.7, 2.34, 60.53, 4.95, .06, .04, MAD);
    for (let mx = -20.1; mx <= -15.3; mx += 1.2) bx(g, mx, .85, 60.53, .06, 2.09, .04, MAD);
    bx(g, -15.22, .85, 60.40, .12, 2.09, .12, MAD);           // parteluz de esquina NE
    // cantero/murete bajo delantero de esquina sobre La Rioja (sv_fix_esq.jpg)
    bx(g, -17.7, 0, 59.95, 5.2, .85, .45, WH);
    bx(g, -17.7, .72, 59.95, 4.9, .16, .30, '#4d7830');
    // frente sobre Av. Centenario (x = -15.2, z = 60.2 .. 70.0): gran panel flotante de piedra laja beige + ventanales altos madera!
    frontBandX(-15.2, .45, 0, 3.12, 60.2, 70.0, [[60.6, 68.8, 2.34, 2.94], [60.6, 62.6, .85, 2.34]], WH);
    bx(g, -15.16, 2.34, 64.7, .06, .58, 8.1, '#343e44');
    for (let mz = 60.8; mz <= 68.6; mz += 1.55) bx(g, -15.12, 2.34, mz, .04, .58, .06, MAD);
    bx(g, -15.16, .85, 61.6, .06, 1.49, 1.95, '#343e44');
    bx(g, -15.12, .85, 61.6, .04, 1.49, .06, MAD);
    // gran muro flotante revestido en piedra laja beige mirando a Av. Centenario (z = 62.6 .. 68.6, fotos 9 y 10!)
    bx(g, -14.78, .55, 65.6, .28, 1.75, 5.95, '#d8cfbe');
    addTexPlane(g, 5.95, 1.75, -14.62, 1.425, 65.6, Math.PI / 2, texLajaBeige, 2.4, 2.0, 0, 0);
    // murete bajo blanco perimetral apoyado en y = 0 (cero flotación sobre el pasto!)
    for (const [xa, xb] of [[-41.4, -38.5], [-34.0, -24.5], [-21.5, -14.5]]) bx(g, (xa + xb) / 2, 0, 59.2, xb - xa, .48, .20, WH);
    bx(g, -41.4, 0, 59.7, .20, .48, 1.2, WH);
    bx(g, -14.5, 0, 64.6, .20, .48, 11.0, WH);
    // garaje madera rojiza al oeste sobre La Rioja (x = -37.8 .. -34.2) + camioneta roja Hilux estacionada en la entrada!
    bx(g, -36.0, .21, 60.58, 3.55, 2.30, .08, MAD);
    for (let gx = -37.5; gx <= -34.5; gx += .36) bx(g, gx, .21, 60.53, .03, 2.30, .03, MADD);
    { const pk = makeCar(0xc42828); pk.g.position.set(-36.2, .12, 56.6); pk.g.rotation.y = Math.PI / 2; }
    // torre alta blanca atrás con ventanal de esquina y chimeneas metálicas (fotos 9, 10 y 11!)
    bx(g, -30.5, 3.46, 66.8, 3.6, 2.25, 3.6, WH);
    bx(g, -28.68, 4.10, 65.8, .06, 1.15, 1.45, '#343e44');
    bx(g, -29.6, 4.10, 64.98, 1.55, 1.15, .06, '#343e44');
    cylIn(g, -29.4, 4.6, 67.2, .08, 2.6, '#c4c8cc'); cylIn(g, -28.5, 4.3, 66.4, .06, 2.0, '#c4c8cc');
    // patio sur sobre Av. Centenario: portón de madera vertical cálida + muros blancos con pilastras de piedra + cierres perpendiculares sin rendijas!
    bx(g, -15.35, 0, 69.95, 2.4, 2.75, .28, WH);             // cierre norte entre casa moderna y patio sur
    bx(g, -14.2, 0, 70.1, .34, 2.75, .62, '#d8cfbe');
    addTexPlane(g, .62, 2.75, -14.01, 1.375, 70.1, Math.PI / 2, texLajaBeige, 1.8, 2.0, 0, 0);
    bx(g, -14.48, 0, 71.8, .08, 2.69, 2.84, '#a64d26');        // portón madera vertical apoyado al piso
    for (let z = 70.48; z <= 73.12; z += .18) bx(g, -14.42, 0, z, .03, 2.69, .03, '#7d3618');
    bx(g, -14.2, 0, 73.4, .34, 2.75, .52, '#d8cfbe');
    addTexPlane(g, .52, 2.75, -14.01, 1.375, 73.4, Math.PI / 2, texLajaBeige, 1.8, 2.0, 0, 0);
    bx(g, -14.2, 0, 75.05, .36, 2.68, 2.9, WH);
    bx(g, -15.35, 0, 76.42, 2.4, 2.86, .24, WH);             // cierre sur entre patio y casa de tejas grises
    // 2 palmeritas AFUERA en el jardín delantero (sv_fix_esq.jpg) + palmera interna + cartel nomenclador azul esquina
    for (const [px, pz, h] of [[-14.5, 59.4, 2.2], [-29.0, 59.45, 1.9], [-20.5, 72.2, 4.2]]) {
      palmTrunks.add(px, 0, pz, .16, h, .16, 0, '#6a5640');
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(px + Math.cos(a) * .58, h + .2 + (k % 2) * .22, pz + Math.sin(a) * .58, .72, .14, .22, -a, '#3e6e2e'); }
    }
    { const sg = group(-10.6, 56.8);
      poleIn(sg, [0, 0, 0], [0, 2.95, 0], .04, '#1f3a8a');
      bx(sg, 0, 2.68, 0, .035, .24, 1.26, '#1f3a8a');
      signIn(sg, 'Av. Centenario', -.025, 2.80, 0, 1.24, .22, '#1f3a8a', '#ffffff', -Math.PI / 2);
      signIn(sg, 'Av. Centenario', .025, 2.80, 0, 1.24, .22, '#1f3a8a', '#ffffff', Math.PI / 2);
      bx(sg, 0, 2.38, 0, 1.06, .24, .035, '#1f3a8a');
      signIn(sg, 'La Rioja', 0, 2.50, .025, 1.04, .22, '#1f3a8a', '#ffffff', 0);
      signIn(sg, 'La Rioja', 0, 2.50, -.025, 1.04, .22, '#1f3a8a', '#ffffff', Math.PI);
      addCol(-10.7, 56.7, -10.5, 56.9); }
    poles.add(-18.5, 0, 55.6, .24, 9.2, .24, 0, '#9e9a90');
    bx(g, -18.5, 8.6, 55.6, 1.8, .16, .16, '#7a766e'); bx(g, -18.5, 7.6, 55.6, 1.5, .14, .14, '#7a766e');
    addCol(-41.5, 59.8, -14.0, 76.5);
    mapRects.push([-41.5, 59.8, -14.0, 76.5, WH]);
  }

  // ---- 2) Casa larga de techo gris inclinado, revestimiento cerámico vertical, porche profundo y moto azul 110 (z = 76.5 .. 91.5, foto 8) ----
  {
    const CREM = '#eadad0', TEJG = '#9c9488';
    bx(g, -20.95, 0, 84.0, 11.1, 2.88, 15.0, CREM);            // núcleo trasero al ras del porche (-15.40)
    bx(g, -15.06, 0, 78.25, .68, 2.88, 3.5, CREM);              // cierre trasero garaje norte (-15.40..-14.72)
    bx(g, -14.94, 0, 89.35, .92, 2.88, 4.3, '#9c7d6b');         // cierre trasero ala sur (-15.40..-14.48)
    // garaje norte (z = 76.5 .. 80.0): portón madera vertical oscuro REMETIDO 52 cm
    frontBandX(-14.2, .52, 0, 2.88, 76.5, 80.0, [[76.9, 79.7, .21, 2.36]], CREM);
    bx(g, -14.68, .21, 78.3, .08, 2.14, 2.76, '#6e452b');
    for (let z = 77.05; z <= 79.55; z += .22) bx(g, -14.62, .21, z, .03, 2.14, .03, '#4c2e1b');
    // galería/porche central profundo 1.4 m (z = 80.0 .. 87.2, x = -15.4 .. -14.0, sv_fix_dos_puertas.jpg):
    // izq/sur: ventana alta horizontal enrejada; centro: 2 puertas de madera; der/norte: gran ventanal 3 hojas + 2 canteros con pasto!
    bx(g, -14.7, 0, 83.6, 1.4, .24, 7.2, '#d4c9be');
    bx(g, -14.7, 2.48, 83.6, 1.4, .40, 7.2, CREM);
    bx(g, -15.35, .92, 81.55, .08, 1.42, 2.35, '#6b4228');     // gran ventanal 3 hojas madera (norte)
    bx(g, -15.30, .98, 81.55, .04, 1.30, 2.21, '#363f46');
    for (const mz of [80.78, 81.55, 82.32]) bx(g, -15.27, .98, mz, .03, 1.30, .05, '#6b4228');
    bx(g, -15.35, .24, 83.45, .08, 2.18, .92, '#6b4228');      // puerta madera 1
    bx(g, -15.35, .24, 84.55, .08, 2.18, .92, '#6b4228');      // puerta madera 2
    bx(g, -14.05, 0, 84.0, .45, .24, 2.30, '#d4c9be');         // escalón central libre
    bx(g, -15.35, 1.62, 86.18, .08, .60, 1.55, '#2b333a');     // ventana alta horizontal con rejas (sur)
    rejaX(-15.28, 85.45, 86.90, 1.64, .56, '#22201e', .16);
    // 2 canteros bajos de cerámico vertical dejando abierta la entrada central, con pasto adentro!
    bx(g, -14.05, 0, 81.42, .28, .66, 2.75, '#9c7d6b');
    addTexPlane(g, 2.75, .66, -13.89, .33, 81.42, Math.PI / 2, texCeramicoVert, 1.6, .66, 0, 0);
    bx(g, -14.70, .42, 81.42, 1.15, .14, 2.65, '#4f7d32');
    bx(g, -13.78, 0, 88.32, .28, .66, 6.25, '#9c7d6b');
    addTexPlane(g, 6.25, .66, -13.62, .33, 88.32, Math.PI / 2, texCeramicoVert, 1.6, .66, 0, 0);
    bx(g, -14.58, .42, 86.20, 1.40, .14, 1.90, '#4f7d32');
    bx(g, -13.94, .42, 89.32, .22, .14, 4.20, '#4f7d32');
    // ala sur saliente revestida en cerámico vertical (z = 87.2 .. 91.5, x = -15.4 .. -14.0) + ventana horizontal reja + AC + cantero!
    frontBandX(-14.0, .48, 0, 2.88, 87.2, 91.5, [[87.7, 90.3, 1.32, 2.14]], '#9c7d6b');
    const addCerX = (z0, z1, y0, y1) => {
      addTexPlane(g, z1 - z0, y1 - y0, -13.975, (y0 + y1) / 2, (z0 + z1) / 2, Math.PI / 2, texCeramicoVert, 1.6, 1.6, z0 / 1.6, y0 / 1.6);
    };
    addCerX(87.2, 87.7, .21, 2.88); addCerX(87.7, 90.3, .21, 1.32); addCerX(87.7, 90.3, 2.14, 2.88); addCerX(90.3, 91.5, .21, 2.88);
    bx(g, -14.42, 1.32, 89.0, .08, .80, 2.56, '#38322e');
    rejaX(-14.08, 87.75, 90.25, 1.34, .78, '#382a24', .16);
    bx(g, -13.85, 1.72, 90.85, .36, .42, .65, '#eae8e0');     // aire acondicionado ventana
    // techo largo de tejas gris-beige inclinado HACIA la calle (+x) -> rz = -0.24!
    bx(g, -17.6, 3.68, 84.0, 8.6, .16, 15.0, TEJG, 0, -.24);
    for (let z = 76.68; z <= 91.32; z += .26) bx(g, -17.6, 3.79, z, 8.54, .045, .075, '#7e766b', 0, -.24);
    bx(g, -23.6, 2.88, 84.0, 4.6, 1.88, 14.96, CREM);          // volumen trasero bajo techo
    // 2 campanas/sobreelevaciones del techo revestidas en cerámico (z = 81.2 y 85.4, foto 8!)
    for (const dz of [81.4, 85.4]) {
      bx(g, -14.02, 2.88, dz, .38, .48, 1.15, '#9c7d6b');
      addTexPlane(g, 1.15, .48, -13.81, 3.12, dz, Math.PI / 2, texCeramicoVert, 1.6, .6, 0, 0);
    }
    // Moto azul 110 estacionada junto al cordón (y = .21 base, foto 8!)
    { const mg = group(-10.1, 79.8, -.28);
      const yb = .21;
      for (const wz of [-.48, .48]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.26, .055, 6, 12), lam({ color: 0x202224 })); wh.rotation.y = Math.PI / 2; wh.position.set(0, yb + .26, wz); mg.add(wh); }
      bx(mg, 0, yb + .34, 0, .28, .28, 1.05, '#2656b8');
      bx(mg, 0, yb + .62, -.12, .26, .12, .52, '#242628');
      bx(mg, 0, yb + .58, .38, .22, .38, .20, '#2656b8');
      poleIn(mg, [-.26, yb + .92, .36], [.26, yb + .92, .36], .022, '#26282a'); }
    bx(g, -14.70, 0, 91.50, 1.8, 2.88, .22, '#dcd0c4');         // cierre limpio entre ala sur y casa vintage
    addCol(-15.5, 76.5, -26.5, 91.5);
    mapRects.push([-26.5, 76.5, -14.0, 91.5, TEJG]);
  }

  // ---- 3) Casa vintage beige-rosada de 4 paños con murete y reja negra (z = 91.5 .. 104.5, fotos 6 y 7) ----
  {
    const BG = '#dcd0c4', ROS = '#d6b6ac', FAS = '#8d837a';
    bx(g, -20.8, 0, 98.0, 11.4, 3.48, 13.0, BG);
    frontBandX(-14.6, .48, 0, 3.48, 91.5, 104.5, [
      [92.1, 94.3, .88, 2.22], [95.1, 96.9, .21, 2.38], [98.3, 100.1, .21, 2.38], [101.2, 103.9, .21, 2.48]
    ], BG);
    // 5 pilastras proyectadas + gran faja/cornisa doble oscura superior (y = 2.95 .. 3.48)
    for (const pz of [91.75, 94.65, 97.60, 100.70, 104.25]) bx(g, -14.48, .21, pz, .34, 2.80, .38, '#cbbeb2');
    bx(g, -14.42, 2.95, 98.0, .42, .22, 13.04, '#a6988e');
    bx(g, -14.34, 3.17, 98.0, .54, .30, 13.08, FAS);
    // 1) ventana norte con marco salmón (hueco abierto!), postigo blanco y reja horizontal (z = 93.2)
    bx(g, -14.66, .84, 92.12, .12, 1.44, .12, ROS); bx(g, -14.66, .84, 94.28, .12, 1.44, .12, ROS);
    bx(g, -14.66, 2.20, 93.2, .12, .12, 2.28, ROS); bx(g, -14.66, .82, 93.2, .12, .08, 2.28, ROS);
    bx(g, -15.00, .88, 93.2, .08, 1.32, 1.98, '#f4f3ee');
    for (let y = .98; y < 2.14; y += .11) bx(g, -14.95, y, 93.2, .02, .02, 1.92, '#d8d6ce');
    rejaX(-14.66, 92.2, 94.2, .90, 1.30, '#2a2e32', .18);
    // 2) & 3) dos puertas blancas idénticas flanqueadas por vidrios cuadriculados dentro de sus nichos (z = 96.0 y z = 99.2)
    for (const dz of [96.0, 99.2]) {
      bx(g, -14.66, .21, dz - .88, .12, 2.24, .12, ROS); bx(g, -14.66, .21, dz + .88, .12, 2.24, .12, ROS);
      bx(g, -14.66, 2.36, dz, .12, .12, 1.88, ROS);
      bx(g, -15.00, .21, dz, .08, 2.14, .84, '#f5f5f2');       // hoja central puerta blanca
      for (const sd of [-.62, .62]) {
        bx(g, -15.00, .21, dz + sd, .06, 2.14, .36, '#363f46');
        for (let y = .52; y < 2.25; y += .42) bx(g, -14.96, y, dz + sd, .03, .04, .36, '#f5f5f2');
      }
    }
    // 4) portón blanco de 6 ventanitas altas remetido (z = 102.55)
    bx(g, -14.66, .21, 101.20, .12, 2.34, .12, '#cbbeb2'); bx(g, -14.66, .21, 103.90, .12, 2.34, .12, '#cbbeb2');
    bx(g, -14.66, 2.46, 102.55, .12, .12, 2.82, '#cbbeb2');
    bx(g, -15.00, .21, 102.55, .08, 2.24, 2.58, '#f5f5f2');
    bx(g, -14.95, .21, 102.55, .03, 1.82, .05, '#d6d4cc');
    for (let k = 0; k < 6; k++) bx(g, -14.94, 2.02, 101.48 + k * .43, .03, .28, .32, '#343c44');
    // murete bajo gris con pilares y rejas negras en línea municipal (x = -13.85, fotos 6 y 7)
    bx(g, -13.85, .21, 93.75, .20, .52, 4.4, '#8d8a84');
    bx(g, -13.85, .21, 97.60, .20, .52, 2.1, '#8d8a84');
    bx(g, -13.85, .21, 100.35, .20, .52, 1.0, '#8d8a84');
    for (const pz of [91.65, 95.85, 96.45, 98.65, 99.75, 100.85, 104.35]) bx(g, -13.85, .21, pz, .26, .88, .26, '#8d8a84');
    rejaX(-13.85, 91.75, 95.85, .73, .36, '#262a2e', .16);
    rejaX(-13.85, 96.45, 98.65, .73, .36, '#262a2e', .16);
    rejaX(-13.85, 99.75, 100.85, .73, .36, '#262a2e', .16);
    rejaX(-13.85, 101.0, 104.2, .21, .86, '#262a2e', .18);     // reja baja del portón
    // tanque y casilla arriba del techo
    bx(g, -20.5, 3.48, 95.2, 2.6, 1.15, 2.4, '#dfd2c4');
    cylIn(g, -17.5, 4.05, 101.5, .45, .95, '#d8dad8');
    addCol(-14.6, 91.5, -26.5, 104.5);
    mapRects.push([-26.5, 91.5, -14.0, 104.5, BG]);
  }

  // ---- 4) Largo tapial gris gastado + Casita rústica gris + Portón de chapa acanalada (z = 104.5 .. 118.5, fotos 4, 5 y 6) ----
  {
    // A) Tapial gris viejo con puerta blanca en el extremo norte (z = 104.5 .. 112.2, fotos 5 y 6) + cierres sin rendijas!
    bx(g, -14.65, 0, 104.48, 1.6, 2.26, .26, '#a8a49c');       // cierre perpendicular entre casa vintage y tapial gris
    bx(g, -13.85, 0, 104.75, .26, 2.25, .50, '#a8a49c');
    bx(g, -13.85, 0, 109.10, .26, 2.25, 6.20, '#a8a49c');
    bx(g, -13.85, 2.15, 105.50, .26, .12, 1.10, '#a8a49c');    // dintel puerta blanca
    bx(g, -13.94, 0, 105.50, .08, 2.15, .96, '#f4f4f0');       // puerta blanca tapial
    addTexPlane(g, .50, 2.25, -13.71, 1.125, 104.75, Math.PI / 2, texRevoqueViejo, 2.4, 2.2, 0, 0);
    addTexPlane(g, 6.20, 2.25, -13.71, 1.125, 109.10, Math.PI / 2, texRevoqueViejo, 2.4, 2.2, .6, 0);
    bx(g, -14.25, 0, 112.22, .95, 2.26, .24, '#aca9a0');       // cierre entre tapial y casita rústica
    for (const [tx, tz, s, col] of [
      [-17.2, 106.8, 1.45, '#3b6127'], [-19.5, 109.5, 1.55, '#c9a238'], [-16.8, 111.0, 1.25, '#4d7332']
    ]) { trunks.add(tx, 0, tz, .24 * s, 2.8 * s, .24 * s, 0, '#5a4634'); crowns.add(tx, 2.8 * s + 1.4 * s, tz, 2.2 * s, 1.9 * s, 2.2 * s, tx, col); }

    // B) Casita rústica gris de textura moteada con puerta blanca y ventana con reja geométrica (z = 112.2 .. 116.5, foto 4)
    bx(g, -18.55, 0, 114.35, 8.5, 3.18, 4.3, '#aca9a0');
    frontBandX(-13.85, .42, 0, 3.18, 112.2, 116.5, [[112.6, 113.55, .21, 2.26], [114.25, 115.65, 1.34, 2.10]], '#aca9a0');
    const addRevX = (z0, z1, y0, y1) => {
      addTexPlane(g, z1 - z0, y1 - y0, -13.835, (y0 + y1) / 2, (z0 + z1) / 2, Math.PI / 2, texRevoqueViejo, 2.2, 2.2, z0 / 2.2, y0 / 2.2);
    };
    addRevX(112.2, 112.6, .21, 3.18); addRevX(112.6, 113.55, 2.26, 3.18);
    addRevX(113.55, 114.25, .21, 3.18); addRevX(114.25, 115.65, .21, 1.34);
    addRevX(114.25, 115.65, 2.10, 3.18); addRevX(115.65, 116.5, .21, 3.18);
    bx(g, -14.22, .21, 113.08, .08, 2.04, .92, '#f2f2ee');     // puerta blanca remetida
    bx(g, -14.22, 1.34, 114.95, .08, .74, 1.36, '#383e42');    // ventana oscura + reja geométrica crema
    rejaX(-13.92, 114.30, 115.60, 1.36, .70, '#e6e0d4', .26);
    bx(g, -13.92, 1.71, 114.95, .03, .035, 1.32, '#e6e0d4');
    // Portón de chapa gris acanalada (z = 116.5 .. 118.5) con muretes perpendiculares y respaldo cerrado sin rendijas!
    bx(g, -15.20, 0, 116.50, 2.5, 2.26, .24, '#aca9a0');
    bx(g, -14.22, 0, 117.50, .14, 2.24, 2.04, '#8a9096');
    bx(g, -14.1, 0, 117.5, .08, 2.26, 2.00, '#8a9096');
    for (let z = 116.6; z <= 118.4; z += .16) bx(g, -14.04, 0, z, .03, 2.26, .04, '#6e747a');
    bx(g, -15.40, 0, 118.52, 2.8, 2.48, .26, '#f2efe6');       // cierre entre portón gris y chalet de tejas rojas
    addCol(-14.2, 104.5, -22.5, 118.5);
    mapRects.push([-22.5, 112.2, -13.9, 116.5, '#aca9a0']);
  }

  // ---- 5) Chalet de tejas rojas con pilares de ladrillo visto, garaje CERRADO + garaje independiente (z = 118.5 .. 132.2, fotos 2 y 3) ----
  {
    const LAD = '#a85842', CREM = '#f2efe6', TEJR = '#b45c44';
    bx(g, -22.9, 0, 120.35, 6.0, 2.86, 3.7, CREM);
    bx(g, -20.8, 0, 125.8, 10.2, 2.86, 7.2, CREM);              // núcleo casa detrás de galería y cantero
    // garaje norte (z = 118.5 .. 122.2): pilares de ladrillo visto + portón crema CERRADO completo (sin auto atravesado!)
    for (const [pz, w] of [[118.8, .55], [122.0, .65]]) {
      bx(g, -14.35, .21, pz, .68, 2.48, w, LAD);
      addTexPlane(g, w, 2.48, -14.00, 1.45, pz, Math.PI / 2, texLadrilloRojo, 1.8, 1.8, 0, 0);
    }
    bx(g, -14.55, .21, 120.375, .08, 2.28, 2.65, '#ebe6da');   // portón crema cerrado de lado a lado
    for (let z = 119.12; z <= 121.62; z += .18) bx(g, -14.49, .21, z, .03, 2.28, .03, '#ccc6b8');
    // galería central profunda (z = 122.2 .. 126.2) con ventanales blancos, reja negra y macetas
    bx(g, -14.9, 0, 124.2, 1.8, .24, 4.0, '#dad2c4');
    bx(g, -15.68, .24, 124.2, .08, 2.20, 2.40, '#f4f4f0');
    bx(g, -15.62, .32, 124.2, .04, 2.04, 2.24, '#36424a');
    for (const mz of [123.4, 124.2, 125.0]) bx(g, -15.58, .32, mz, .03, 2.04, .05, '#f4f4f0');
    rejaX(-14.12, 122.35, 126.05, .24, 1.85, '#262a2e', .16);
    // cantero elevado de ladrillo sur (z = 126.2 .. 129.4) con reja negra + arbusto frondoso + ventana atrás
    bx(g, -14.55, .21, 127.8, 1.10, .72, 3.2, LAD);
    addTexPlane(g, 3.2, .72, -13.99, .57, 127.8, Math.PI / 2, texLadrilloRojo, 1.8, .72, 0, 0);
    bx(g, -14.35, .21, 129.15, .68, 2.48, .50, LAD);
    addTexPlane(g, .50, 2.48, -14.00, 1.45, 129.15, Math.PI / 2, texLadrilloRojo, 1.8, 1.8, 0, 0);
    rejaX(-14.12, 126.2, 128.9, .93, 1.25, '#262a2e', .16);
    crowns.add(-14.6, 1.65, 127.5, .82, .78, .88, 1.1, '#4c6e32');
    bx(g, -15.68, .95, 127.6, .08, 1.28, 1.80, '#f4f4f0');
    // techo inclinado tejas rojas (rz = -0.24) + cenefa blanca limpia
    bx(g, -14.02, 2.66, 123.95, .24, .18, 10.94, '#f4f4f0');
    bx(g, -17.4, 3.60, 123.95, 8.2, .14, 10.90, TEJR, 0, -.24);
    for (let z = 118.65; z <= 129.25; z += .24) bx(g, -17.4, 3.70, z, 8.12, .045, .07, '#8f412e', 0, -.24);
    bx(g, -23.4, 2.86, 123.95, 4.4, 1.75, 10.86, CREM);

    // Garaje independiente gris al sur (z = 129.4 .. 132.2, foto 2!)
    const GCG = '#bfb8aa';
    bx(g, -18.6, 0, 130.8, 8.5, 2.94, 2.8, GCG);
    frontBandX(-13.85, .48, 0, 2.94, 129.4, 132.2, [[129.8, 131.8, .21, 2.30]], GCG);
    bx(g, -13.82, 2.74, 130.8, .16, .20, 2.84, '#a29b8e');      // cornisa
    bx(g, -14.28, .21, 130.8, .08, 2.08, 1.96, '#d8d4ca');
    for (let z = 129.92; z <= 131.68; z += .18) bx(g, -14.22, .21, z, .03, 2.08, .04, '#88847a');
    // Cesto de basura metálico doble con pie en la franja de pasto (x = -10.8, z = 126.5, foto 3!)
    poleIn(g, [-10.8, .21, 126.5], [-10.8, .92, 126.5], .03, '#4a4e52');
    bx(g, -10.8, .88, 126.5, .52, .38, .68, '#72767a');
    bx(g, -10.8, 1.32, 126.5, .52, .34, .68, '#72767a');
    addCol(-14.0, 118.5, -25.8, 132.2);
    mapRects.push([-25.8, 118.5, -14.0, 132.2, TEJR]);
  }

  // ---- 6) Esquina Catamarca: Tapial viejo descascarado con ladrillo + Casa crema y casa rosada sobre Catamarca (z = 132.2 .. 139.5, fotos 1 y 2) ----
  {
    const TAP = '#c8c3b8';
    // tramo tapial sobre Av. Centenario (z = 132.2 .. 137.4)
    bx(g, -14.1, 0, 134.8, .28, 2.18, 5.2, TAP);
    bx(g, -14.35, 0, 132.20, 1.2, 2.22, .24, '#c8c3b8');        // cierre limpio contra tapial esquina Catamarca
    addTexPlane(g, 5.2, 2.18, -13.94, 1.09, 134.8, Math.PI / 2, texTapialViejo, 3.2, 2.2, 0, 0);
    // ochava curva/diagonal esquina Catamarca (x = -14.1 .. -16.8, z = 137.4 .. 139.4)
    { const og = group(-15.45, 138.4, Math.atan2(2.0, 2.7));
      bx(og, 0, 0, 0, 3.4, 2.18, .28, TAP);
      addTexPlane(og, 3.4, 2.18, 0, 1.09, .16, 0, texTapialViejo, 3.2, 2.2, .4, 0); }
    // tramo tapial descascarado sobre Catamarca hasta el anexo blanco de "SE VENDE" (x = -16.8 .. -22.2, bf1.jpg)
    bx(g, -19.5, 0, 139.4, 5.4, 2.18, .28, TAP);
    addTexPlane(g, 5.4, 2.18, -19.5, 1.09, 139.565, 0, texTapialViejo, 3.4, 2.2, 0, 0);
    for (let x = -22.0; x <= -17.0; x += .9) crowns.add(x, 2.22, 139.32, .52, .24, .34, x, '#4d6630');
    // vegetación densa asomando detrás del tapial + poste grueso de hormigón en la esquina (foto 1!)
    for (const [tx, tz, s, col] of [
      [-17.5, 135.5, 1.25, '#3b6127'], [-20.5, 135.8, 1.30, '#4c7330']
    ]) { trunks.add(tx, 0, tz, .22 * s, 2.5 * s, .22 * s, 0, '#5a4634'); crowns.add(tx, 2.5 * s + 1.3 * s, tz, 2.1 * s, 1.8 * s, 2.1 * s, tx, col); }
    poles.add(-12.6, 0, 138.8, .24, 8.2, .24, 0, '#aba79c'); addCol(-12.8, 138.6, -12.4, 139.0);
    poles.add(-16.5, 0, 140.4, .18, 7.2, .18, 0, '#786858');
    addCol(-22.2, 132.0, -14.0, 139.6);
  }

  // ---- Arbolado real de vereda Av. Centenario / La Rioja / esquina Catamarca ----
  const treeCols = ['#4d7933', '#5c873b', '#416b2b'];
  const avTrees = [64.2, 74.6, 82.0, 88.2, 95.8, 100.4, 107.8, 113.6, 125.6, 133.6];
  for (let i = 0; i < avTrees.length; i++) {
    arbolVereda(-10.1, avTrees[i], .90 + hsh(i + 60) * .18, treeCols, i + 1);
  }
  arbolVereda(-24.8, 55.6, .84, treeCols, 31);                // arbolitos La Rioja
  arbolVereda(-32.2, 55.6, .84, treeCols, 32);
  arbolVereda(-18.8, 141.6, .92, treeCols, 33);               // árbol Catamarca frente al tapial esquina
}

// =========================================================================
// Resto de la manzana sobre Catamarca (lado norte, x = -22.2 .. -52.6) y Bv. Ferrocarril (lado este, bf1 a bf9):
//  · Catamarca: anexo blanco descascarado con puerta vidriada, casa beige clásica "SE VENDE" con pared oeste de ladrillo y moto + balde amarillo,
//    terreno alambrado con portón oxidado + casona/ruina al fondo con tanque elevado, casa clásica rosa y blanca con arcos,
//  · Esquina Catamarca & Bv. Ferrocarril: edificio amarillo manteca "CCA Centro Cristiano de Adoración" con ochava, cartel violeta y frente sobre Bv. FC,
//  · Bv. Ferrocarril hacia el norte: casa baja blanca con zócalo rosa y bici, gran casona colonial histórica de 8 paños con balaustrada de ladrillo rojo
//    (incluyendo tramo roto al norte) y caminito de hormigón, portón de chapa gris acanalada, tapial premoldeado gris con auto gris estacionado,
//    vereda parque ancha con plátanos otoñales de tronco moteado y cordón 3D limpio (amarillo en la esquina).
// =========================================================================
{
  const g = group(0, 0);
  const P0 = [-71.9, 146.9], P1 = [-56.6, 95.6];
  const bdx = P1[0] - P0[0], bdz = P1[1] - P0[1], bL = Math.hypot(bdx, bdz);
  const tx = bdx / bL, tz = bdz / bL;                          // dirección norte a lo largo de Bv. Ferrocarril
  const nx = -bdz / bL, nz = bdx / bL;                         // normal hacia el este (adentro de la manzana)
  const ptBF = (s, d) => [P0[0] + s * tx + d * nx, P0[1] + s * tz + d * nz];
  const ryBF = Math.atan2(-nx, -nz);                           // grupo con +z hacia Bv. FC, +x hacia el sur (derecha en fotos), -x hacia el norte (izquierda)
  const D_FAC = 13.2;                                          // línea municipal sobre Bv. Ferrocarril (parque verde de ~8.5 m desde el cordón d=4.66)
  const hsh = k => { const s = Math.sin(k * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  plazaRects.push([-65.0, 82.0, -22.2, 141.0]);

  // Helper de frente recortado sobre Catamarca (+z) para aberturas remetidas sin Z-fighting
  const frontBandCat = (zFace, recessD, yMin, yMax, x0, x1, holes, col) => {
    const xs = [x0, x1], ys = [yMin, yMax];
    for (const h of holes) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); }
    const ux = [...new Set(xs)].sort((a, b) => a - b), uy = [...new Set(ys)].sort((a, b) => a - b);
    for (let i = 0; i < ux.length - 1; i++) for (let j = 0; j < uy.length - 1; j++) {
      const xa = ux[i], xb = ux[i + 1], ya = uy[j], yb = uy[j + 1];
      if (xb - xa < .02 || yb - ya < .02) continue;
      const mx = (xa + xb) / 2, my = (ya + yb) / 2;
      if (holes.some(h => mx > h[0] && mx < h[1] && my > h[2] && my < h[3])) continue;
      bx(g, mx, ya, zFace - recessD / 2, xb - xa, yb - ya, recessD, col);
    }
  };
  const rejaCat = (x0, x1, z, y0, h, col = '#262a2e', step = .16) => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .032, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .032, z, x1 - x0, .032, .03, col);
    for (let x = x0; x <= x1 + .01; x += step) bx(g, x, y0, z, .022, h, .022, col);
  };
  const makeBrickTex = (bg, cols, brickW = 64, brickH = 22) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += brickH) {
      const off = (Math.floor(y / brickH) % 2) ? brickW / 2 : 0;
      for (let x = -brickW; x < 512; x += brickW) {
        c.fillStyle = cols[Math.floor(hsh(x * 2.1 + y * 5.3) * cols.length)];
        c.fillRect(x + off + 2, y + 2, brickW - 4, brickH - 4);
      }
    }
    const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace;
    tx2.wrapS = tx2.wrapT = THREE.RepeatWrapping; return tx2;
  };
  const makePeelTex = (bg, peelCols) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    c.globalAlpha = .25;
    for (let i = 0; i < 600; i++) {
      c.fillStyle = peelCols[i % peelCols.length];
      c.fillRect(hsh(i * 7.3) * 512, 220 + hsh(i * 11.1) * 290, 12 + hsh(i * 3.7) * 34, 10 + hsh(i * 13.9) * 38);
    }
    c.globalAlpha = 1;
    for (const [px, py, pw, ph] of [[70, 340, 140, 150], [270, 380, 165, 115]]) {
      c.fillStyle = peelCols[0]; c.fillRect(px, py, pw, ph);
      for (let k = 0; k < 28; k++) {
        c.fillStyle = peelCols[k % peelCols.length];
        c.fillRect(px - 18 + hsh(k * 9 + px) * (pw + 26), py - 14 + hsh(k * 5 + py) * (ph + 16), 24, 18);
      }
    }
    const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace;
    return tx2;
  };
  const texTanBrick = makeBrickTex('#b7a892', ['#c9b296', '#b89f82', '#d2bc9f', '#a99175'], 58, 22);
  const texRuinWall = makePeelTex('#c8c3ba', ['#9a7d6c', '#a89d90', '#8d5b49', '#b5ada0']);
  const texWhitePeel = makePeelTex('#ecebe6', ['#b6aea0', '#a0988a', '#c9c2b5']);

  // Helper de arco 3D (arco de medio punto o rebajado) con moldura perimetral saliente y fondo interior sin Z-fighting (lz=0 = plano de pared)
  const addArch = (parent, lx, y0, w, hTot, trimCol, fillCol, mode = 'shutter', archStyle = 'round') => {
    const hw = w / 2, r = archStyle === 'segmental' ? w * .22 : hw;
    const ySpring = hTot - r;
    const mW = .13;
    // 1) Moldura exterior del arco (hollow shape extruida de lz = 0.005 a 0.090)
    const outer = new THREE.Shape();
    outer.moveTo(-(hw + mW), 0);
    outer.lineTo(-(hw + mW), ySpring);
    if (archStyle === 'pointedRim') {
      outer.lineTo(-(hw + mW), hTot + .06);
      outer.lineTo(0, hTot + .22);
      outer.lineTo(hw + mW, hTot + .06);
      outer.lineTo(hw + mW, ySpring);
    } else if (archStyle === 'segmental') {
      outer.quadraticCurveTo(0, hTot + mW + .10, hw + mW, ySpring);
    } else {
      outer.absarc(0, ySpring, hw + mW, Math.PI, 0, true);
    }
    outer.lineTo(hw + mW, 0);
    outer.lineTo(hw, 0);
    outer.lineTo(hw, ySpring);
    if (archStyle === 'segmental') {
      outer.quadraticCurveTo(0, hTot + .06, -hw, ySpring);
    } else {
      outer.absarc(0, ySpring, hw, 0, Math.PI, false);
    }
    outer.lineTo(-hw, 0);
    outer.closePath();
    const trimM = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: .092, bevelEnabled: false, curveSegments: 14 }), lam({ color: trimCol }));
    trimM.position.set(lx, y0, .005); trimM.castShadow = trimM.receiveShadow = true; parent.add(trimM);

    // 2) Relleno interior del arco (lz = 0.036 .. 0.064, siempre delante del zócalo y por detrás de la moldura!)
    const inner = new THREE.Shape();
    inner.moveTo(-hw, 0); inner.lineTo(-hw, ySpring);
    if (archStyle === 'segmental') inner.quadraticCurveTo(0, hTot + .06, hw, ySpring);
    else inner.absarc(0, ySpring, hw, Math.PI, 0, true);
    inner.lineTo(hw, 0); inner.closePath();
    const fillM = new THREE.Mesh(new THREE.ExtrudeGeometry(inner, { depth: .028, bevelEnabled: false, curveSegments: 14 }), lam({ color: fillCol }));
    fillM.position.set(lx, y0, .036); parent.add(fillM);

    // 3) Detalles de carpintería / rejas / banderola (lz = 0.072)
    if (mode === 'shutter') {
      bx(parent, lx, y0, .072, .04, ySpring + r * .82, .022, '#5c3c24');      // junta central postigos
      for (let y = y0 + .18; y < y0 + ySpring - .08; y += .14) bx(parent, lx, y, .068, w - .10, .022, .016, '#6a462c');
    } else if (mode === 'ornateDoor' || mode === 'darkDoor') {
      const fCol = mode === 'ornateDoor' ? '#8c6a48' : '#22262a';
      bx(parent, lx, y0 + ySpring - .04, .076, w - .04, .07, .026, fCol);      // travesaño bajo banderola
      bx(parent, lx, y0, .076, .055, ySpring, .026, fCol);                     // parteluz central
      for (const sx of [-hw * .52, hw * .52]) {
        bx(parent, lx + sx, y0 + .06, .072, hw * .72, .68, .024, fCol);        // tablero inferior de madera
        bx(parent, lx + sx, y0 + .78, .070, hw * .68, ySpring - .88, .02, '#283138'); // vidrio oscuro
      }
      // reja fina de hierro sobre las hojas y rayos en la banderola semicircular
      for (let x = -hw + .14; x <= hw - .12; x += .18) bx(parent, lx + x, y0 + .78, .082, .018, ySpring - .86, .018, '#1e2226');
      for (let k = 1; k <= 4; k++) {
        const ang = (k / 5) * Math.PI;
        poleIn(parent, [lx, y0 + ySpring, .080], [lx + Math.cos(ang) * (hw - .04), y0 + ySpring + Math.sin(ang) * (r - .04), .080], .014, '#1e2226');
      }
    } else if (mode === 'barredWin') {
      const barH = archStyle === 'segmental' ? (ySpring - .02) : (ySpring + r * .52);
      for (let x = -hw + .14; x <= hw - .12; x += .16) bx(parent, lx + x, y0 + .04, .080, .02, barH, .02, '#1d2024');
      for (let y = y0 + .32; y < y0 + ySpring - .06; y += .42) bx(parent, lx, y, .080, w - .06, .022, .02, '#1d2024');
    } else if (mode === 'barnDoor') {
      bx(parent, lx, y0, .076, .06, ySpring + r * .78, .026, '#4d301d');
      for (let x = -hw + .18; x <= hw - .16; x += .20) bx(parent, lx + x, y0 + .04, .068, .025, ySpring + r * .36, .016, '#5c3b24');
      for (const py of [.55, 1.75]) bx(parent, lx, y0 + py, .076, w - .12, .08, .022, '#5c3b24');
    } else if (mode === 'blindVent') {
      bx(parent, lx, y0 + .42, .074, .48, .28, .03, '#4e4c48');
    } else if (mode === 'blindAC') {
      bx(parent, lx, y0 + 1.05, .22, .86, .56, .34, '#e2e0d8');
      cylIn(parent, lx - .14, y0 + 1.33, .40, .20, .03, '#52565a', Math.PI / 2).rotation.set(Math.PI / 2, 0, 0);
      for (const sx of [-.34, .34]) bx(parent, lx + sx, y0 + 1.00, .14, .04, .05, .28, '#8a8c90');
    }
  };

  // =========================================================================
  // 1) VEREDAS, PARQUE DE BV. FERROCARRIL Y CORDÓN 3D (CERO Z-FIGHTING!)
  // =========================================================================
  // Pasto interior de los lotes (x = -56 .. -22.2, z = 82 .. 139.5)
  fillPoly([[-53.5, 84.0], [-22.2, 84.0], [-22.2, 139.5], [-52.6, 139.5], ptBF(15.0, D_FAC), ptBF(53.5, D_FAC), [-41.4, 90.8]], .065, '#6a9442');

  // Vereda Catamarca norte (x = -65.8 .. -22.2, z = 139.5 .. 142.86 — entradas rebajadas en CAR_OPEN llegan limpias al asfalto z = 143.00!)
  flat.rect(-65.8, 139.5, -22.2, 142.86, .2052, '#6f9a47');
  flat.rect(-32.4, 139.5, -22.2, 140.95, .2076, '#9c786c');    // veredita de baldosas rojizas desgastadas frente a "SE VENDE" y anexo blanco (bf1)
  flat.rect(-35.1, 139.5, -32.3, 143.00, .2082, '#c6bfb2');    // entrada vehicular de hormigón del lote alambrado (bf2, sin franja verde!)
  flat.rect(-41.8, 139.5, -39.2, 143.00, .2078, '#9e9688');    // huella de tierra/ladrillo junto a la casa rosa (bf3, sin franja verde!)

  // Gran vereda parque verde de Bv. Ferrocarril (detiene 2 cm detrás del cordón 3D en todo el tramo y curva norte!)
  const parkPoly = [
    ptBF(5.45, 4.68), ptBF(53.5, 4.68), [-51.94, 95.6], [-51.94, 90.9], [-52.94, 88.1], [-55.98, 84.25],
    [-53.0, 79.0], [-46.5, 84.5], [-41.2, 90.8], ptBF(53.5, D_FAC + .3), ptBF(15.0, D_FAC + .3), [-52.6, 139.5], [-65.8, 139.5], [-65.8, 142.86]
  ];
  fillPoly(parkPoly, .2050, '#769146');

  // Parches sutiles de hojas secas otoñales bajo los plátanos de Bv. Ferrocarril (claramente por encima del pasto para cero rasado!)
  for (const [sl, dl, sw, dw] of [
    [17, 6.4, 5.2, 2.4], [24, 7.8, 5.8, 2.8], [32, 6.8, 6.5, 2.8], [40, 8.2, 7.0, 3.0], [47, 6.6, 6.2, 2.6], [55, 7.6, 5.5, 2.6]
  ]) {
    const a = ptBF(sl - sw / 2, dl - dw / 2), b = ptBF(sl + sw / 2, dl - dw / 2);
    const c = ptBF(sl + sw / 2, dl + dw / 2), d = ptBF(sl - sw / 2, dl + dw / 2);
    flat.quad(a, b, c, d, .2074, '#9e8452');
  }

  // Caminito recto de hormigón desde la puerta principal de la casona (s = 30.9) hasta el cordón de Bv. Ferrocarril (bf7.jpg!)
  flat.quad(ptBF(30.35, 4.70), ptBF(31.45, 4.70), ptBF(31.45, D_FAC), ptBF(30.35, D_FAC), .2088, '#cbc5b8');
  // Caminito diagonal de hormigón desde la ochava de CCA hasta la esquina de Catamarca & Bv. Ferrocarril (bf4.jpg!)
  flat.quad([-53.6, 138.1], [-54.4, 137.3], [-59.4, 142.84], [-58.0, 142.84], .2088, '#cbc5b8');

  // Cordón 3D continuo a lo largo de Bv. Ferrocarril lado este (d = 4.52..4.66, h = 0.112) + cordón amarillo en la esquina de Catamarca (bf4!)
  const addCurbSeg = (pA, pB, col = '#c8c3b8') => {
    const dx2 = pB[0] - pA[0], dz2 = pB[1] - pA[1], len = Math.hypot(dx2, dz2);
    const cg = group((pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2, Math.atan2(dx2, dz2));
    bx(cg, 0, 0, 0, .14, .112, len, col);
  };
  addCurbSeg(ptBF(5.45, 4.59), ptBF(10.8, 4.59), '#d9b536');   // cordón amarillo esquina Bv. FC (bf4)
  addCurbSeg(ptBF(10.8, 4.59), ptBF(53.5, 4.59), '#c8c3b8');   // cordón hormigón Bv. FC recto
  addCurbSeg(ptBF(53.5, 4.59), [-52.04, 95.6], '#c8c3b8');     // empalme continuo hacia curva norte (cero cuña verde!)
  addCurbSeg([-52.04, 95.6], [-52.04, 90.9], '#c8c3b8');       // curva norte tramo 1
  addCurbSeg([-52.04, 90.9], [-53.04, 88.1], '#c8c3b8');       // curva norte transición
  addCurbSeg([-53.04, 88.1], [-56.10, 84.2], '#c8c3b8');       // curva norte tramo 2
  bx(g, -61.0, .01, 142.94, 9.6, .112, .14, '#d9b536');        // cordón amarillo esquina sobre Catamarca (bf4)

  // =========================================================================
  // 2) CATAMARCA NORTE (bf1, bf2, bf3): ANEXO BLANCO, CASA "SE VENDE", LOTE ALAMBRADO + RUINA Y CASA ROSA
  // =========================================================================

  // ---- 2A) Anexo bajo blanco descascarado con puerta blanca vidriada (x = -22.2 .. -25.8, z = 132.0 .. 139.5, bf1.jpg) ----
  {
    const AW = '#ecebe6';
    bx(g, -24.0, 0, 135.58, 3.6, 2.68, 7.16, AW);
    frontBandCat(139.5, .34, 0, 2.68, -25.8, -22.2, [[-25.55, -24.65, .05, 2.24]], AW);
    // textura de revoque blanco descascarado al pie derecho del anexo (bf1)
    { const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 2.65), lam({ map: texWhitePeel }));
      pm.position.set(-23.42, 1.33, 139.528); g.add(pm); }
    // puerta estrecha blanca con paño superior vidriado oscuro (bf1)
    bx(g, -25.10, .05, 139.22, .88, 2.18, .06, '#f4f4f0');
    bx(g, -25.10, .92, 139.26, .64, 1.18, .03, '#2d3740');
    bx(g, -25.10, .14, 139.26, .64, .68, .03, '#e4e3de');
    // termotanque/tanque chico asomando atrás en el techo (bf1)
    cylIn(g, -24.2, 3.15, 135.2, .38, .95, '#d6d8da');
    addCol(-25.8, 132.0, -22.2, 139.6);
    mapRects.push([-25.8, 132.0, -22.2, 139.5, AW]);
  }

  // ---- 2B) Casa clásica beige "SE VENDE" (x = -25.8 .. -32.4, z = 128.0 .. 139.5, h = 4.18 m, bf1 y bf2) ----
  {
    const BG = '#dcd3c4', ZOC = '#b7ab98', MLD = '#cfc4b2';
    bx(g, -29.1, 0, 133.55, 6.6, 4.18, 11.10, BG);
    frontBandCat(139.5, .40, 0, 4.18, -32.4, -25.8, [
      [-31.65, -30.15, .78, 1.94], [-29.50, -28.55, .05, 2.26], [-28.00, -26.45, .78, 1.98]
    ], BG);
    // zócalo taupe bajo continuo (entre aberturas y a los lados)
    for (const [xa, xb] of [[-32.4, -29.52], [-28.53, -25.8]]) bx(g, (xa + xb) / 2, 0, 139.53, xb - xa, .72, .05, ZOC);
    // molduras horizontales clásicas, pilastra derecha + media pilastra izquierda + remate superior derecho (bf1 & bf2)
    bx(g, -29.1, 3.30, 139.54, 6.62, .12, .08, MLD);
    bx(g, -29.1, 3.74, 139.55, 6.66, .18, .12, MLD);
    bx(g, -29.1, 3.96, 139.54, 6.64, .22, .10, '#8f8474');
    bx(g, -26.02, .72, 139.53, .42, 3.24, .06, MLD);
    bx(g, -26.02, 4.18, 139.46, .48, .28, .28, '#9c907e');      // pequeño remate elevado en esquina derecha (bf1)
    bx(g, -31.10, 2.15, 139.53, .44, 1.25, .06, MLD);
    // pared oeste de LADRILLO VISTO desgastado mirando al lote baldío (bf2.jpg!)
    { const wm = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 4.16), lam({ map: texTanBrick }));
      wm.rotation.y = -Math.PI / 2; wm.position.set(-32.425, 2.08, 133.75); g.add(wm); }
    // ventana izquierda tapiada/postigos marrón rojizo (x = -30.9, bf1 & bf2)
    bx(g, -30.90, .78, 139.18, 1.46, 1.14, .08, '#935946');
    for (let y = .86; y < 1.88; y += .10) bx(g, -30.90, y, 139.23, 1.42, .025, .02, '#754232');
    // puerta central madera oscura (x = -29.02, bf2)
    bx(g, -29.02, .05, 139.16, .92, 2.18, .08, '#4e483c');
    bx(g, -29.02, 1.38, 139.21, .68, .66, .03, '#333a40');
    // ventana derecha con persiana/vidrio (x = -27.22, bf1)
    bx(g, -27.22, .78, 139.18, 1.50, 1.18, .08, '#6a5d52');
    for (let y = .88; y < 1.90; y += .12) bx(g, -27.22, y, 139.23, 1.46, .02, .02, '#9a8e82');
    // cartel "SE VENDE" arriba de la ventana derecha (bf1 & bf2!)
    { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
      c.fillStyle = '#f5f4ef'; c.fillRect(0, 0, 256, 128);
      c.strokeStyle = '#c83430'; c.lineWidth = 6; c.strokeRect(4, 4, 248, 120);
      c.fillStyle = '#c42220'; c.textAlign = 'center'; c.font = 'bold 46px Arial'; c.fillText('SE VENDE', 128, 56);
      c.fillStyle = '#33363a'; c.font = 'bold 20px Arial'; c.fillText('03460 - 15697719', 128, 88); c.fillText('03460 - 15489763', 128, 112);
      const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace;
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(.92, .46), lam({ map: tx2 }));
      sm.position.set(-27.22, 2.34, 139.535); g.add(sm); }
    // moto oscura 110cc estacionada en la vereda frente a la casa (bf1 & bf2)
    { const mg = group(-29.3, 140.5, 1.45);
      const yb = .21;
      for (const wz of [-.46, .46]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.25, .055, 6, 12), lam({ color: 0x202224 })); wh.rotation.y = Math.PI / 2; wh.position.set(0, yb + .25, wz); mg.add(wh); }
      bx(mg, 0, yb + .34, 0, .26, .28, 1.02, '#222830');
      bx(mg, 0, yb + .62, -.12, .25, .12, .50, '#181a1d');
      bx(mg, 0, yb + .58, .36, .22, .36, .18, '#283448');
      poleIn(mg, [-.24, yb + .90, .34], [.24, yb + .90, .34], .02, '#222426'); }
    addCol(-32.4, 128.0, -25.8, 139.6);
    mapRects.push([-32.4, 128.0, -25.8, 139.5, BG]);
  }

  // ---- 2C) Lote abierto con portón oxidado, alambrado y casona vieja/ruina al fondo con tanque elevado (x = -32.4 .. -41.8, bf2 y bf3) ----
  {
    flat.rect(-41.8, 128.5, -32.4, 139.5, .088, '#baa88e');      // patio de tierra apisonada (sobre pasto interior)
    // portón oxidado de hierro en la entrada derecha (x = -32.4 .. -35.0, z = 139.5)
    rejaCat(-35.0, -32.42, 139.5, .05, 1.55, '#6b4836', .24);
    bx(g, -33.7, .82, 139.5, 2.58, .035, .035, '#6b4836');
    // alambrado con postes de madera y tejido translúcido (x = -35.0 .. -41.6)
    for (const px of [-35.0, -37.2, -39.4, -41.5]) bx(g, px, 0, 139.5, .12, 1.55, .12, '#69533e');
    { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
      c.clearRect(0, 0, 128, 128); c.strokeStyle = 'rgba(135,130,122,0.82)'; c.lineWidth = 3;
      for (let d = -128; d <= 256; d += 18) {
        c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 128, 128); c.stroke();
        c.beginPath(); c.moveTo(d, 128); c.lineTo(d + 128, 0); c.stroke();
      }
      const wt = new THREE.CanvasTexture(cv); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(5, 1.2);
      const wm = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 1.42), new THREE.MeshLambertMaterial({ map: wt, transparent: true, side: THREE.DoubleSide }));
      wm.position.set(-38.25, .74, 139.5); g.add(wm); }
    addCol(-41.6, 139.35, -32.4, 139.65);

    // casona/ruina vieja en el fondo del lote (z = 128.5, x = -41.8 .. -32.4, bf2 & bf3)
    bx(g, -37.1, 0, 127.0, 9.4, 3.35, 3.0, '#b9b4aa');
    { const rm = new THREE.Mesh(new THREE.PlaneGeometry(9.38, 3.32), lam({ map: texRuinWall }));
      rm.position.set(-37.1, 1.67, 128.53); g.add(rm); }
    bx(g, -39.8, .05, 128.56, 1.25, 2.20, .06, '#235e40');       // abertura con lona/puerta verde oscuro (bf2 & bf3)
    bx(g, -36.5, .05, 128.56, 1.15, 2.45, .06, '#23201e');       // pasillo oscuro abierto
    // tanque de agua gris elevado sobre 4 patas en el fondo del lote (bf3 derecha!)
    for (const [lx, lz] of [[-34.4, 128.0], [-33.6, 128.0], [-34.4, 128.8], [-33.6, 128.8]]) poleIn(g, [lx, 3.35, lz], [lx, 4.15, lz], .05, '#787672');
    bx(g, -34.0, 4.15, 128.4, 1.05, .95, 1.05, '#9d9a92');
    // balaustrada vieja asomando atrás + arboleda densa verde oscura detrás de la ruina (bf2 & bf3)
    for (let x = -40.8; x <= -35.0; x += .36) bx(g, x, 3.35, 126.5, .10, .62, .12, '#aba498');
    bx(g, -37.9, 3.96, 126.5, 6.2, .10, .18, '#aba498');
    for (const [tx2, tz2, s, col] of [
      [-34.2, 125.0, 1.45, '#345824'], [-37.5, 124.2, 1.55, '#2d4e20'], [-40.5, 125.5, 1.30, '#3d6329']
    ]) { trunks.add(tx2, 0, tz2, .22 * s, 2.5 * s, .22 * s, 0, '#5a4634'); crowns.add(tx2, 2.5 * s + 1.4 * s, tz2, 2.2 * s, 1.9 * s, 2.2 * s, tx2, col); }
    addCol(-41.8, 125.5, -32.4, 128.6);
  }

  // ---- 2D) Casa clásica rosa oscuro y blanca sobre Catamarca (x = -41.8 .. -48.8, z = 131.8 .. 139.5, h = 4.18 m, bf3 y bf4) ----
  {
    const BLUSH = '#e5dce0', PINK = '#c75b74', PARAP = '#8b7b76';
    bx(g, -45.3, 0, 135.65, 7.0, 4.18, 7.70, BLUSH);
    // pared lateral este blanqueada que da al terreno baldío + puerta lateral (bf2 izquierda!)
    bx(g, -41.78, 0, 135.65, .06, 3.45, 7.66, '#dcdbd6');
    bx(g, -41.74, .05, 132.9, .06, 2.15, .95, '#665346');
    // zócalo rosa, 3 pilastras rosa, ancha faja/entablamento rosa y remate superior de ladrillo desgastado (bf3!)
    bx(g, -45.3, 0, 139.53, 7.0, .66, .06, PINK);
    for (const px of [-42.02, -45.30, -48.58]) bx(g, px, .66, 139.54, .44, 2.60, .09, PINK);
    bx(g, -45.3, 3.24, 139.55, 7.02, .62, .11, PINK);
    bx(g, -45.3, 3.86, 139.54, 7.04, .32, .12, PARAP);
    // 2 arcos moldurados en rosa (izq: ventana alta con reja negra; der: arco ciego blanco con ventanita chica abajo, bf3!)
    { const pg = group(-45.3, 139.5, 0);
      addArch(pg, -1.70, .66, 1.24, 2.34, PINK, '#282c30', 'barredWin', 'pointedRim');
      addArch(pg, 1.65, .66, 1.26, 2.34, PINK, '#e2dce0', 'blindVent', 'pointedRim'); }
    // antena satelital negra chiquita en la unión con la esquina amarilla (bf3 & bf4)
    bx(g, -48.72, 2.72, 139.72, .38, .38, .08, '#262a2e');
    // poste de madera de luz en la vereda (bf3 & bf4)
    poles.add(-47.3, 0, 140.7, .18, 7.6, .18, 0, '#726250');
    bx(g, -47.3, 7.1, 140.7, 1.4, .12, .12, '#625242');
    addCol(-48.8, 131.8, -41.8, 139.6);
    mapRects.push([-48.8, 131.8, -41.8, 139.5, PINK]);
  }

  // =========================================================================
  // 3) ESQUINA CATAMARCA & BV. FERROCARRIL: "CCA Centro Cristiano de Adoración" (bf4 y bf5)
  // =========================================================================
  {
    const YEL = '#e4d898', YELM = '#cfc282', ZG = '#6c6d72', ZGD = '#515054';
    const pCatE = [-48.8, 139.5], pCatW = [-52.6, 139.5], pBfS = ptBF(15.0, D_FAC), pBfN = ptBF(22.0, D_FAC);
    // Volumen pentagonal 100% convexo, monolítico y sin solapes con la casa rosa ni la casa blanca!
    const ccaFoot = [pCatE, pCatW, pBfS, pBfN, [-48.8, 130.83]];
    extrudePoly(ccaFoot, 0, 4.18, YEL);
    extrudePoly(ccaFoot, 4.18, .08, '#9e9784');
    // A) Frente sobre Catamarca (x = -48.8 .. -52.6, z = 139.5, bf4)
    bx(g, -50.7, 0, 139.53, 3.80, .66, .06, ZG);
    bx(g, -50.7, 3.74, 139.55, 3.82, .22, .12, YELM);
    bx(g, -50.7, 3.96, 139.54, 3.82, .22, .10, '#968c74');
    bx(g, -48.95, .66, 139.53, .30, 3.10, .07, YELM);
    // ventana con persiana metálica enrollable gris clara cerrada (bf4!)
    bx(g, -50.85, .88, 139.53, 1.82, 1.66, .06, '#a9a69d');
    bx(g, -50.85, .94, 139.57, 1.68, 1.54, .03, '#cbc8bf');
    for (let y = 1.02; y < 2.46; y += .09) bx(g, -50.85, y, 139.595, 1.66, .018, .012, '#9e9b93');

    // B) Ochava diagonal ([-52.6, 139.5] -> ptBF(15.0, D_FAC), L = 3.98 m, bf4.jpg!)
    { const odx = pBfS[0] - pCatW[0], odz = pBfS[1] - pCatW[1], oL = Math.hypot(odx, odz);
      // normal exterior (hacia SO): (odz/oL, -odx/oL) = (-0.80, +0.59)
      const og = group((pCatW[0] + pBfS[0]) / 2, (pCatW[1] + pBfS[1]) / 2, Math.atan2(odz, -odx));
      bx(og, 0, 3.74, .06, oL + .08, .22, .12, YELM);
      bx(og, 0, 3.96, .05, oL + .08, .22, .10, '#968c74');
      // puerta doble vidriada con reja romboidal negra y escudo blanco (bf4!)
      bx(og, 0, .05, .04, 1.98, 2.40, .07, '#22262a');
      bx(og, 0, .10, .08, 1.82, 2.28, .03, '#3b444c');
      bx(og, .12, .10, .10, .05, 2.28, .02, '#e2e4e6');
      for (let x = -.85; x <= .85; x += .20) bx(og, x, .10, .105, .02, 2.28, .02, '#1d2024');
      for (let y = .40; y <= 2.20; y += .32) bx(og, 0, y, .105, 1.80, .02, .02, '#1d2024');
      bx(og, 0, 2.52, .18, 2.55, .10, .34, '#c8bc82');          // visera delgada sobre la entrada
      // cartel violeta "CCA Centro Cristiano de Adoración" con escudo (bf4.jpg!)
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 176; const c = cv.getContext('2d');
      c.fillStyle = '#583072'; c.fillRect(0, 0, 512, 176);
      c.fillStyle = '#ffffff'; c.font = 'bold 54px Arial'; c.fillText('CCA', 26, 98);
      c.font = 'bold 26px Arial'; c.fillText('Centro Cristiano', 152, 74);
      c.font = '24px Arial'; c.fillText('de Adoración', 152, 108);
      c.font = '13px Arial'; c.fillStyle = '#ddd2e8'; c.fillText('Peyrano · Santa Fe', 152, 140);
      // escudo blanco a la derecha
      c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath();
      c.moveTo(410, 44); c.lineTo(466, 44); c.lineTo(466, 96); c.quadraticCurveTo(438, 138, 410, 96); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(438, 56); c.lineTo(438, 114); c.moveTo(422, 76); c.lineTo(454, 76); c.stroke();
      const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace;
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.85, .96), lam({ map: tx2 }));
      bm.position.set(0, 3.22, .10); og.add(bm);
    }

    // C) Frente sobre Bv. Ferrocarril (s = 15.0 .. 22.0, L = 7.0 m, bf5.jpg!)
    { const mid = ptBF(18.5, D_FAC);
      const fg = group(mid[0], mid[1], ryBF);
      bx(fg, 0, 0, .035, 7.0, .68, .06, ZGD);                  // zócalo gris oscuro (bf5)
      bx(fg, 0, 3.68, .06, 7.02, .22, .12, YELM);
      bx(fg, 0, 3.92, .05, 7.02, .24, .10, '#968c74');
      for (const lx of [-3.32, -.15, 3.30]) bx(fg, lx, .68, .045, .36, 3.00, .08, YELM);
      // paño derecho/sur (lx = +1.65): arco ciego con unidad exterior de aire acondicionado (bf5!)
      addArch(fg, 1.65, .68, 1.38, 2.25, YELM, '#dcd090', 'blindAC', 'round');
      // paño izquierdo/norte (lx = -1.65): puerta alta arqueada oscura de hierro y vidrio (bf5!)
      addArch(fg, -1.65, .05, 1.42, 2.90, YELM, '#1e2428', 'darkDoor', 'round');
    }
    addCol(-54.8, 130.0, -48.8, 139.6);
    mapRects.push([-54.8, 130.2, -48.8, 139.5, YEL]);
  }

  // =========================================================================
  // 4) CASA BAJA BLANCA CON ZÓCALO ROSA SOBRE BV. FERROCARRIL (s = 22.0 .. 29.6, L = 7.6 m, h = 3.25 m, bf5 y bf6)
  // =========================================================================
  {
    const WH = '#f1f0eb', ZROSA = '#c68992', D_WH = 6.0;
    const mid = ptBF(25.8, D_FAC);
    const wg = group(mid[0], mid[1], ryBF);
    bx(wg, 0, 0, -D_WH / 2, 7.6, 3.25, D_WH, WH);
    bx(wg, 0, 3.12, .03, 7.62, .13, .08, '#d4d0c8');           // remate superior sutil
    // zócalo rosa continuo con cortes en las 2 puertas (lx = +3.15 y lx = -0.20)
    for (const [xa, xb] of [[-3.8, -1.25], [.85, 2.68], [3.62, 3.80]]) bx(wg, (xa + xb) / 2, 0, .035, xb - xa, .62, .06, ZROSA);
    // 1) puertita crema derecha junto a CCA (lx = +3.15, bf5 & bf6)
    bx(wg, 3.15, .05, .04, .88, 2.18, .06, '#e6e2d8');
    bx(wg, 3.15, 1.05, .075, .56, .95, .02, '#4a5258');
    // 2) ventana horizontal derecha con persiana/reja clara (lx = +1.70, bf5 & bf6)
    bx(wg, 1.70, 1.02, .04, 1.38, 1.12, .06, '#b8b4aa');
    bx(wg, 1.70, 1.08, .075, 1.24, 1.00, .02, '#d8d4ca');
    for (let y = 1.16; y < 2.04; y += .10) bx(wg, 1.70, y, .092, 1.22, .016, .012, '#9a968e');
    // 3) porche/alero central remetido con puerta blanca y ventanitas laterales (lx = -0.20, bf5 & bf6!)
    bx(wg, -.20, .05, .04, 2.04, 2.22, .06, '#3b3734');        // sombra interior del nicho
    bx(wg, -.20, .05, .075, .82, 2.15, .04, '#f4f4f0');        // puerta blanca central
    bx(wg, -.20, 1.48, .10, .54, .52, .02, '#3a444c');
    for (const sx of [-.72, .72]) {
      bx(wg, -.20 + sx, .62, .075, .44, 1.50, .03, '#4e463e');
      bx(wg, -.20 + sx, 0, .075, .44, .62, .04, ZROSA);
    }
    // 4) ventana horizontal izquierda (lx = -2.35, bf6)
    bx(wg, -2.35, 1.02, .04, 1.44, 1.12, .06, '#b8b4aa');
    bx(wg, -2.35, 1.08, .075, 1.30, 1.00, .02, '#e2dfd6');
    for (let y = 1.16; y < 2.04; y += .10) bx(wg, -2.35, y, .092, 1.28, .016, .012, '#a8a49c');
    // bicicleta apoyada contra la pared cerca de la unión con CCA (lx = +3.65, bf5 & bf6!)
    { const bg = new THREE.Group(); bg.position.set(3.55, .21, .35); bg.rotation.y = .15; wg.add(bg);
      for (const bx2 of [-.42, .42]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.28, .032, 6, 12), lam({ color: 0x202224 })); wh.position.set(bx2, .28, 0); bg.add(wh); }
      poleIn(bg, [-.42, .28, 0], [0, .62, 0], .02, '#2d7a42');
      poleIn(bg, [0, .62, 0], [.36, .66, 0], .02, '#2d7a42');
      poleIn(bg, [.42, .28, 0], [.32, .78, 0], .02, '#2d7a42');
      poleIn(bg, [-.05, .32, 0], [0, .68, 0], .02, '#2d7a42'); }
    colLocal(wg, -3.8, -D_WH, 3.8, .1, WH);
  }

  // =========================================================================
  // 5) GRAN CASONA COLONIAL HISTÓRICA CON BALAUSTRADA DE LADRILLO ROJO (s = 29.6 .. 50.6, L = 21.0 m, bf6..bf9)
  // =========================================================================
  {
    const CAS = '#dfd4bc', ZOC = '#b5a78e', MLD = '#cfc2a6', LADR = '#a44d37', LADRO = '#853c2a', BAL = '#dad0b8';
    const L_CAS = 21.0, D_CAS = 8.4, H_CAS = 4.25;
    const mid = ptBF(40.1, D_FAC);
    const cg = group(mid[0], mid[1], ryBF);
    bx(cg, 0, 0, -D_CAS / 2, L_CAS, H_CAS, D_CAS, CAS);
    // zócalo clásico continuo (lz = 0..0.030, detrás de los arcos lz = 0.036 para cero solape en puertas!) + ladrillo descascarado
    bx(cg, 0, 0, .015, L_CAS, .68, .030, ZOC);
    for (const lx of [-2.4, -4.8, 1.2]) bx(cg, lx, .05, .034, 1.35, .52, .014, '#9a5842');
    // 9 pilastras clásicas dividiendo en 8 paños iguales (2.625 m c/u) + cornisa escalonada proyectada (y = 3.76..4.25)
    const bayW = L_CAS / 8;
    for (let k = 0; k <= 8; k++) {
      const px = L_CAS / 2 - k * bayW;
      const pw = (k === 0 || k === 8) ? .34 : .38;
      const pxAdj = k === 0 ? px - pw / 2 : k === 8 ? px + pw / 2 : px;
      bx(cg, pxAdj, .68, .045, pw, 3.10, .09, MLD);
      bx(cg, pxAdj, 3.58, .065, pw + .12, .16, .13, MLD);      // capitel de pilastra
    }
    bx(cg, 0, 3.76, .06, L_CAS + .06, .14, .14, MLD);
    bx(cg, 0, 3.90, .10, L_CAS + .12, .18, .22, '#c8ba9e');
    bx(cg, 0, 4.08, .06, L_CAS + .08, .17, .14, MLD);

    // BALAUSTRADA DE LADRILLO ROJO Y BALUSTRES CREMA EN TODA LA AZOTEA (y = 4.25 .. 5.28, bf6..bf9!)
    bx(cg, 0, H_CAS, -.14, L_CAS, .18, .28, LADR);             // base corrida de ladrillo
    for (let k = 0; k <= 8; k++) {
      const px = L_CAS / 2 - k * bayW;
      const pxAdj = k === 0 ? px - .22 : k === 8 ? px + .22 : px;
      bx(cg, pxAdj, H_CAS + .18, -.14, .44, .88, .36, LADR);   // pilar cuadrado de ladrillo visto
      bx(cg, pxAdj, H_CAS + 1.06, -.14, .54, .10, .44, LADRO); // sombrerete saliente del pilar
    }
    // tramos de balustres + pasamanos de ladrillo (paños 0..6 íntegros, paño 7 norte con rotura real como en bf8/bf9!)
    for (let b = 0; b < 8; b++) {
      const xR = L_CAS / 2 - b * bayW - .24;
      const xL = L_CAS / 2 - (b + 1) * bayW + .24;
      const span = xR - xL;
      const isBroken = (b === 7);                              // último paño norte tiene el pasamanos roto (bf8 & bf9!)
      const nBal = 8;
      for (let i = 0; i < nBal; i++) {
        if (isBroken && i >= 2 && i <= 5) continue;
        const bx2 = xL + (i + .5) * (span / nBal);
        bx(cg, bx2, H_CAS + .18, -.14, .11, .68, .13, BAL);
        bx(cg, bx2, H_CAS + .36, -.14, .15, .28, .15, '#e2d9c4');
      }
      if (!isBroken) {
        bx(cg, (xL + xR) / 2, H_CAS + .86, -.14, span + .06, .16, .30, LADR);
      } else {
        bx(cg, xR - .25, H_CAS + .86, -.14, .52, .16, .30, LADR);
        bx(cg, xL + .22, H_CAS + .86, -.14, .46, .16, .30, LADR);
      }
    }

    // 8 PAÑOS CON SUS ABERTURAS REALES (orden de sur/derecha b=0 a norte/izquierda b=7, fiel a bf6, bf7, bf8 y bf9!)
    const bayCenter = b => L_CAS / 2 - (b + .5) * bayW;
    // Paño 0 (sur, bf6/bf7): puerta principal doble arqueada con reja artística y banderola + cajita medidor derecha
    addArch(cg, bayCenter(0), .05, 1.38, 3.16, MLD, '#6e523a', 'ornateDoor', 'round');
    bx(cg, bayCenter(0) + 1.02, 1.62, .10, .48, .34, .18, '#b8a890'); // caja/buzón junto a la puerta (bf6 & bf7)
    // Paño 1 (bf7): ventana arqueada con postigos de madera marrón
    addArch(cg, bayCenter(1), .78, 1.24, 2.24, MLD, '#7a5438', 'shutter', 'round');
    // Paño 2 (bf7): arco ciego revocado del mismo color crema
    addArch(cg, bayCenter(2), .78, 1.24, 2.24, MLD, '#d2c6ac', 'blind', 'round');
    // Paño 3 (bf7/bf8): ventana arqueada con postigos de madera desgastada
    addArch(cg, bayCenter(3), .78, 1.24, 2.24, MLD, '#7c5539', 'shutter', 'round');
    // Paño 4 (bf8): segunda puerta alta arqueada de madera oscura con banderola
    addArch(cg, bayCenter(4), .05, 1.26, 3.12, MLD, '#4d3a2c', 'ornateDoor', 'round');
    // Paño 5 (bf8): ventana arqueada con postigos marrones
    addArch(cg, bayCenter(5), .78, 1.20, 2.20, MLD, '#7e583b', 'shutter', 'round');
    // Paño 6 (bf8): ventana ancha de arco rebajado con madera oscura y reja negra
    addArch(cg, bayCenter(6), 1.02, 1.62, 1.48, MLD, '#463326', 'barredWin', 'segmental');
    // Paño 7 (norte, bf8/bf9): gran portón arqueado de madera rústica (cochera/galpón)
    addArch(cg, bayCenter(7), .05, 1.84, 2.84, MLD, '#754e35', 'barnDoor', 'round');

    colLocal(cg, -L_CAS / 2, -D_CAS, L_CAS / 2, .12, CAS);
    mapLabels.push([mid[0] + 4, mid[1], 'Casona Bv. Ferrocarril']);
  }

  // =========================================================================
  // 6) PORTÓN DE CHAPA GRIS + TAPIAL PREMOLDEADO GRIS + CIERRE NORTE E INTERIOR (s = 50.6 .. 62.5+, bf9.jpg)
  // =========================================================================
  // Helper para tapial premoldeado de placas horizontales de hormigón entre columnas H cada 2 m (bf9.jpg)
  const addPrefabWall = (pA, pB, h = 2.38) => {
    const dx2 = pB[0] - pA[0], dz2 = pB[1] - pA[1], len = Math.hypot(dx2, dz2);
    const pg = group((pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2, Math.atan2(dx2, dz2));
    bx(pg, 0, 0, 0, .14, h, len, '#c2c4c2');
    for (let y = .46; y < h - .1; y += .46) bx(pg, 0, y, 0, .165, .025, len, '#96999c');
    const nCol = Math.max(1, Math.round(len / 2.0));
    for (let i = 0; i <= nCol; i++) {
      const z = -len / 2 + (i / nCol) * len;
      bx(pg, 0, 0, z, .22, h + .04, .18, '#9da0a4');
    }
    colLocal(pg, -.15, -len / 2, .15, len / 2, '#b6b8b6');
  };

  // A) Portón de chapa gris acanalada (s = 50.6 .. 53.5, L = 2.9 m, h = 2.28 m, pegado sin rendijas a la casona y al tapial!)
  { const mid = ptBF(52.05, D_FAC);
    const gg = group(mid[0], mid[1], ryBF);
    bx(gg, 0, 0, -.06, 2.92, 2.28, .10, '#8d949a');
    for (let lx = -1.38; lx <= 1.38; lx += .14) bx(gg, lx, 0, .01, .035, 2.26, .03, '#6e757b');
    bx(gg, 0, 2.26, -.04, 2.94, .05, .12, '#6c7278');
    colLocal(gg, -1.46, -.12, 1.46, .08, '#8d949a'); }

  // B) Tapial premoldeado gris recto (s = 53.5 .. 61.2, bf9 y es1) + empalme al ras con la casita crema remetida + cierre este
  const pTap0 = ptBF(53.5, D_FAC);
  const pTap1 = ptBF(61.2, D_FAC);                             // [-41.76, 92.02]
  addPrefabWall(pTap0, pTap1, 2.38);
  addPrefabWall(pTap1, [-41.4, 89.9], 2.38);                   // cierra sin rendija contra el frente sur de la casita crema (fix_curva2!)
  // cierre medianero este desde el tapial norte hasta el fondo de la casa vintage de Av. Centenario (x = -26.5, z = 91.5)
  bx(g, -34.1, 0, 91.55, 15.2, 2.30, .24, '#c4c2bc');
  addCol(-41.8, 91.4, -26.4, 91.7);

  // Casa moderna baja crema/beige detrás del tapial premoldeado (asoma en bf9 izquierda!) + arboleda/palmera interna
  bx(g, -33.8, 0, 94.8, 9.2, 3.35, 7.2, '#e2dad0');
  bx(g, -33.8, 3.35, 94.8, 9.4, .18, 7.4, '#c8c0b4');
  addCol(-38.4, 91.2, -29.2, 98.4);
  mapRects.push([-38.4, 91.2, -29.2, 98.4, '#e2dad0']);
  // auto hatchback gris claro estacionado paralelo afuera del tapial premoldeado (libre de paredes y árboles!) + tacho rojo detrás (fix_curva2!)
  { const [scx, scz] = ptBF(58.4, 11.25);
    const sc = makeCar(0xc4c8cc); sc.g.position.set(scx, .12, scz); sc.g.rotation.y = ryBF + Math.PI / 2; }
  { const [rcx, rcz] = ptBF(55.4, 12.15);
    cylIn(g, rcx, .35, rcz, .26, .68, '#b8342a'); }

  // Arbolado y palmeras del pulmón interior de la manzana (asoman por detrás de los techos en bf1, bf3, bf5 y fix_curva2!)
  for (const [px, pz, h] of [[-32.5, 86.0, 5.4], [-34.5, 117.5, 4.6]]) {
    palmTrunks.add(px, 0, pz, .18, h, .18, 0, '#6a5640');
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(px + Math.cos(a) * .72, h + .25 + (k % 2) * .22, pz + Math.sin(a) * .72, .88, .16, .24, -a, '#3d6b2d'); }
  }
  for (const [tx2, tz2, s, col] of [
    [-31.5, 106.5, 1.40, '#3a6128'], [-34.0, 112.0, 1.50, '#4c7532'], [-32.0, 120.5, 1.30, '#355a24'], [-38.2, 78.2, 1.22, '#466c2e']
  ]) { trunks.add(tx2, 0, tz2, .22 * s, 2.8 * s, .22 * s, 0, '#5a4634'); crowns.add(tx2, 2.8 * s + 1.5 * s, tz2, 2.3 * s, 2.0 * s, 2.3 * s, tx2, col); }

  // =========================================================================
  // 6B) PATIOS CENTRALES DE LA MANZANA (La Rioja / Catamarca / Av. Centenario / Bv. Ferrocarril)
  // Medianeras, piletas, quinchos/parrillas, pérgola, aljibe, galponcitos y jardines internos
  // =========================================================================
  {
    const med = (x0, z0, x1, z1, h = 2.15, col = '#cfc7b8') => {
      bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, col);
      addCol(x0, z0, x1, z1, h);
    };
    const quincho = (x0, z0, x1, z1, h, wCol, rCol) => {
      bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, wCol);
      bx(g, (x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + .28, .15, z1 - z0 + .28, rCol);
      addCol(x0, z0, x1, z1, h + .3);
      mapRects.push([x0, z0, x1, z1, rCol]);
    };
    const parrilla = (x, z, ry = 0) => {
      const pg = group(x, z, ry);
      bx(pg, 0, 0, 0, 1.7, 1.0, .85, '#9d4d37');
      bx(pg, 0, 1.0, 0, 1.8, .10, .92, '#cbc4b6');
      bx(pg, 0, 1.1, -.25, 1.5, 1.15, .36, '#9d4d37');
      bx(pg, 0, 2.25, -.25, .48, .95, .38, '#87412e');
      addCol(x - .95, z - .6, x + .95, z + .6, 3.0);
    };

    // A) Patio Norte detrás de Av. Centenario casa 2 y al este de la casita crema (x = -34.8 .. -26.5, z = 76.5 .. 91.2)
    flat.rect(-34.8, 76.5, -26.5, 91.2, .070, '#5e883e');
    med(-34.8, 76.42, -26.5, 76.66, 2.15, '#c9c2b5');         // medianera norte contra casa esquina La Rioja
    med(-34.92, 76.5, -34.68, 82.2, 2.15, '#d2cbc0');         // cierre oeste hasta la casita crema
    flat.rect(-28.4, 77.2, -26.6, 90.6, .076, '#cfc7ba');     // galería / patio de baldosas trasero
    // Pileta rectangular turquesa + solárium crema (libre de la palmera en [-32.5, 86.0])
    flat.rect(-33.6, 78.2, -29.0, 84.4, .080, '#e5dfd2');     // veredín crema
    flat.rect(-33.1, 78.7, -29.5, 83.9, .088, '#36a2d6');     // agua turquesa
    addCol(-33.2, 78.6, -29.4, 84.0, .45);
    mapRects.push([-33.2, 78.6, -29.4, 84.0, '#36a2d6']);
    quincho(-34.2, 87.6, -29.4, 91.0, 2.75, '#e6dfd2', '#6a7076');
    parrilla(-28.0, 90.4, 0);
    addBush(-33.8, 85.8, .75); addBush(-29.2, 86.4, .7);

    // B) Patio de la Casa Vintage (x = -38.4 .. -26.5, z = 98.4 .. 104.5)
    flat.rect(-38.4, 98.4, -26.5, 104.5, .070, '#638c41');
    med(-38.4, 104.38, -22.5, 104.62, 2.15, '#ccc5b8');       // medianera sur (separa del patio del tapial gris)
    med(-38.52, 98.4, -38.28, 104.5, 2.15, '#d1cac0');        // cierre oeste
    flat.rect(-31.8, 99.0, -26.6, 103.8, .076, '#cbc3b6');    // patio embaldosado
    for (const sx of [-31.4, -27.4]) for (const sz of [99.4, 103.4]) poleIn(g, [sx, 0, sz], [sx, 2.55, sz], .065, '#6d4a30');
    for (let pz = 99.4; pz <= 103.4; pz += .55) bx(g, -29.4, 2.58, pz, 4.1, .08, .10, '#7c5638');
    for (const [cx, cz] of [[-30.6, 100.4], [-28.4, 101.6], [-29.8, 102.6]]) crowns.add(cx, 2.75, cz, 1.35, .42, 1.25, cx, '#4e7a30');
    parrilla(-34.6, 103.7, 0);
    addBush(-36.8, 99.8, .85);

    // C) Gran Patio Este detrás del Tapial Gris y la Casita Rústica (x = -33.5 .. -22.5, z = 104.5 .. 118.5)
    flat.rect(-33.5, 104.5, -22.5, 118.5, .070, '#5a833b');
    med(-33.62, 104.5, -33.38, 118.5, 2.15, '#c8c1b4');       // divisoria central N-S con el patio de la Casona
    med(-39.6, 118.38, -25.8, 118.62, 2.15, '#d0c9bc');       // medianera sur contra el Chalet y el lote alambrado
    flat.rect(-27.6, 106.0, -23.0, 112.0, .080, '#e6e0d4');   // veredín crema
    flat.rect(-27.1, 106.5, -23.5, 111.5, .088, '#36a2d6');   // pileta turquesa
    addCol(-27.2, 106.4, -23.4, 111.6, .45);
    mapRects.push([-27.2, 106.4, -23.4, 111.6, '#36a2d6']);
    quincho(-31.8, 114.6, -26.2, 118.2, 2.8, '#e8e2d6', '#7a4536');  // quincho con techo terracota (libre de palmera -34.5)
    bx(g, -24.8, .72, 115.6, 1.7, .08, .95, '#8a603c');       // mesa de jardín
    for (const sx of [-.65, .65]) bx(g, -24.8 + sx, 0, 115.6, .1, .72, .75, '#5a3d26');
    addCol(-25.8, 115.0, -23.8, 116.2, .9);

    // D) Patio trasero histórico de la Casona Colonial (x = -39.5 .. -33.5, z = 104.5 .. 118.5)
    flat.rect(-39.5, 104.5, -33.5, 118.5, .070, '#628a42');
    flat.rect(-38.8, 106.5, -34.6, 113.2, .076, '#b8ae9e');   // patio empedrado viejo
    // Aljibe clásico de ladrillo revocado con arco metálico
    cylIn(g, -36.6, .48, 109.6, .78, .96, '#d9d0be');
    cylIn(g, -36.6, .98, 109.6, .66, .04, '#243038');
    for (const sx of [-.65, .65]) poleIn(g, [-36.6 + sx, .95, 109.6], [-36.6 + sx, 2.25, 109.6], .04, '#3a3e42');
    bx(g, -36.6, 2.25, 109.6, 1.38, .06, .06, '#3a3e42');
    addCol(-37.4, 108.8, -35.8, 110.4, 2.3);
    quincho(-39.2, 113.8, -35.6, 117.6, 2.6, '#d8d0c0', '#84503c');  // galponcito trasero de la casona
    addBush(-34.8, 105.8, .8);

    // E) Patios traseros del Chalet de Tejas Rojas, Casa "SE VENDE", Lote Alambrado y Casa Rosa (z = 118.5 .. 131.5)
    med(-32.52, 118.5, -32.28, 128.0, 2.1, '#ccc5b8');        // medianera entre Chalet/SE VENDE y el Lote Alambrado
    med(-41.92, 118.5, -41.68, 131.8, 2.1, '#c8c0b4');        // medianera entre Lote Alambrado y Casa Rosa
    flat.rect(-31.8, 123.0, -26.0, 127.6, .076, '#d0c8b8');
    quincho(-30.2, 119.0, -26.2, 122.4, 2.75, '#f0ece2', '#a8543d'); // quincho del chalet (libre del árbol en [-32.0, 120.5])
    parrilla(-27.2, 126.8, Math.PI);
    flat.rect(-41.5, 118.6, -32.6, 125.5, .072, '#6c8844');
    for (const [bx2, bz2, s] of [[-35.0, 123.6, .95], [-40.2, 120.4, 1.05], [-34.2, 120.2, .8]]) addBush(bx2, bz2, s);
    flat.rect(-46.5, 125.5, -42.0, 131.5, .076, '#c8c2b4');
    quincho(-45.8, 128.2, -42.2, 131.4, 2.55, '#ede7dc', '#747a80'); // lavadero trasero Casa Rosa
    for (const tx of [-45.4, -42.8]) poleIn(g, [tx, 0, 126.2], [tx, 1.85, 126.2], .035, '#8a8e94');
  }

  // =========================================================================
  // 7) PLÁTANOS OTOÑALES DE BV. FERROCARRIL, ÁRBOLES DE CATAMARCA Y MOBILIARIO URBANO (bf1..bf9)
  // =========================================================================
  const addPlatano = (x, z, s, k) => {
    const th = 3.9 * s, cr = 2.4 * s * (.9 + hsh(k) * .2);
    const autumnCols = ['#b87c36', '#c9903e', '#9e6230', '#7c7e38'];
    trunks.add(x, 0, z, .34 * s, th, .34 * s, 0, '#b5afa4');   // tronco moteado claro típico del plátano (bf5..bf9!)
    crowns.add(x, th + cr * .70, z, cr, cr * .90, cr, hsh(k + 3) * 6, autumnCols[k % autumnCols.length]);
    crowns.add(x + (hsh(k + 7) - .5) * 1.3 * s, th + cr * 1.15, z + (hsh(k + 11) - .5) * 1.3 * s, cr * .72, cr * .68, cr * .72, hsh(k + 13) * 6, autumnCols[(k + 1) % autumnCols.length]);
    addCol(x - .26 * s, z - .26 * s, x + .26 * s, z + .26 * s);
  };
  // Hilera fiel de plátanos y árboles en la ancha vereda parque de Bv. Ferrocarril (bf4..bf9)
  const bfTrees = [
    [12.8, 7.6, .88], [15.8, 10.6, 1.12], [19.8, 10.4, 1.15], [23.8, 10.6, 1.12],
    [27.8, 10.4, 1.18], [34.2, 8.8, 1.08], [40.8, 8.6, 1.15], [44.6, 8.2, .96],
    [50.2, 9.2, 1.22], [56.8, 8.6, 1.05], [61.2, 8.4, 1.02]
  ];
  bfTrees.forEach(([s, d, sc], idx) => {
    const [wx, wz] = ptBF(s, d);
    addPlatano(wx, wz, sc, idx + 10);
  });

  // Árboles reales sobre la vereda de Catamarca (bf1, bf2, bf3, bf4)
  const addCatTree = (x, z, s, k) => {
    const th = 3.2 * s, cr = 1.9 * s;
    trunks.add(x, 0, z, .28 * s, th, .28 * s, 0, '#625242');
    crowns.add(x, th + cr * .72, z, cr, cr * .88, cr, k, k % 2 ? '#5a7f38' : '#73823d');
    addCol(x - .22 * s, z - .22 * s, x + .22 * s, z + .22 * s);
  };
  addCatTree(-23.3, 141.6, 1.02, 1);                           // árbol alto frente al anexo blanco (bf1)
  addCatTree(-29.7, 141.6, .86, 2);                            // árbol podado frente a "SE VENDE" con balde amarillo colgado de su rama (bf1!)
  poleIn(g, [-29.7, 2.38, 141.6], [-30.08, 2.02, 141.6], .045, '#625242');
  poleIn(g, [-30.08, 2.02, 141.6], [-30.08, 1.84, 141.6], .012, '#3a3a3a');
  cylIn(g, -30.08, 1.67, 141.6, .16, .34, '#e6b822');          // balde amarillo colgado de la rama del árbol (bf1!)
  addCatTree(-36.2, 141.6, 1.05, 3);                           // árbol frente al lote alambrado (bf2)
  addCatTree(-43.6, 141.6, .95, 4);                            // árbol frente a la casa rosa (bf3)
  addCatTree(-50.6, 141.5, .74, 5);                            // arbolito inclinado frente a la ventana de CCA (bf3 & bf4)

  // Mobiliario urbano sobre Bv. Ferrocarril (bf5, bf6, bf8, bf9): tacho gris, cartel blanco informativo y columna de alumbrado óxido
  { const [tx3, tz3] = ptBF(24.4, 6.6);
    cylIn(g, tx3, .30, tz3, .22, .56, '#7a7e82');              // tacho gris en el pasto (bf5 & bf6)
    const [sx, sz] = ptBF(47.2, 6.2);
    const sg = group(sx, sz, ryBF);
    poleIn(sg, [0, 0, 0], [0, 2.05, 0], .03, '#8a8e92');
    bx(sg, 0, 1.45, .03, .55, .72, .03, '#f2f2ee');            // cartelito blanco sobre poste (bf8 & bf9)
    // farola/columna curva color óxido típica de Bv. Ferrocarril (libre entre plátanos 34.2 y 40.8!)
    const [lx, lz] = ptBF(37.6, 5.1);
    const lg = group(lx, lz, ryBF);
    poleIn(lg, [0, 0, 0], [0, 6.8, 0], .065, '#b85a3a');
    poleIn(lg, [0, 6.75, 0], [0, 7.65, 1.35], .045, '#b85a3a');
    bx(lg, 0, 7.62, 1.55, .26, .10, .58, '#c8ccd0');
    lampSpots.push([lx, lz]);
    addCol(lx - .14, lz - .14, lx + .14, lz + .14);
  }
}

// =========================================================================
// Resto de la manzana: La Rioja lado sur (x = -41.4 .. -93.0), curva norte de Bv. Ferrocarril (es1..es4)
// y la histórica Vieja Estación de Servicio / Gomería en la esquina La Rioja × Córdoba × Bv. Ferrocarril (es4..es9):
//  · La Rioja (de este a oeste): cochera abierta blanca con reja baja, casa blanca/crema con garaje de 3 vidrios + auto gris + galería amarilla,
//    cerco vivo tupido + casa de techo verde a dos aguas, casa de 2 plantas con balcón de hierro, tapial blanco + portón rojo metálico + bicicletero,
//  · Curva norte Bv. Ferrocarril (de este a oeste): casita crema remetida con paramento superior, muro revocado + tapial de ladrillo con puerta blanca
//    y fondo amarillo con chimeneas, cerco verde, anexo garaje de 3 arcos blancos + trasera de 2 plantas con balcón, portón oxidado + pilas de cubiertas,
//  · Vieja Estación de Servicio / Gomería: playón abierto sin cordón, taller/gomería con 2 fosas abiertas y franja roja, gran tinglado alto
//    de chapa acanalada sobre vigas y 4 columnas, kiosco blanco racionalista de esquinas redondeadas con parasoles horizontales, marquesina baja curva
//    con surtidores antiguos, isla norte con jaula oxidada, baranda blanca de esquina, camioneta roja vintage, Hilux blanca y auto gris.
// =========================================================================
{
  const g = group(0, 0);
  const ZR = 58.0;                                             // línea municipal sur de La Rioja (cordón 3D en z = 54.50..54.62)
  const hsh = k => { const s = Math.sin(k * 73.1 + 29.7) * 43758.5453; return s - Math.floor(s); };
  plazaRects.push([-93.5, 57.0, -40.5, 85.0]);

  // Helper de frente recortado mirando al norte (-z, sobre La Rioja)
  const frontBandN = (zFace, recessD, yMin, yMax, x0, x1, holes, col) => {
    const xs = [x0, x1], ys = [yMin, yMax];
    for (const h of holes) { xs.push(h[0], h[1]); ys.push(h[2], h[3]); }
    const ux = [...new Set(xs)].sort((a, b) => a - b), uy = [...new Set(ys)].sort((a, b) => a - b);
    for (let i = 0; i < ux.length - 1; i++) for (let j = 0; j < uy.length - 1; j++) {
      const xa = ux[i], xb = ux[i + 1], ya = uy[j], yb = uy[j + 1];
      if (xb - xa < .02 || yb - ya < .02) continue;
      const mx = (xa + xb) / 2, my = (ya + yb) / 2;
      if (holes.some(h => mx > h[0] && mx < h[1] && my > h[2] && my < h[3])) continue;
      bx(g, mx, ya, zFace + recessD / 2, xb - xa, yb - ya, recessD, col);
    }
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#262a2e', step = .16) => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .032, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .032, z, x1 - x0, .032, .03, col);
    for (let x = x0; x <= x1 + .01; x += step) bx(g, x, y0, z, .022, h, .022, col);
  };
  const makeTexNW = (bg, cols, mode) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
    if (mode === 'brick') {
      for (let y = 0; y < 512; y += 22) {
        const off = (Math.floor(y / 22) % 2) ? 30 : 0;
        for (let x = -30; x < 512; x += 60) {
          c.fillStyle = cols[Math.floor(hsh(x * 2.3 + y * 4.7) * cols.length)];
          c.fillRect(x + off + 2, y + 2, 56, 18);
        }
      }
    } else {
      c.globalAlpha = .26;
      for (let i = 0; i < 850; i++) {
        c.fillStyle = cols[i % cols.length];
        c.fillRect(hsh(i * 11.3) * 512, hsh(i * 17.7) * 512, 8 + hsh(i * 5.1) * 26, 14 + hsh(i * 9.3) * 48);
      }
      c.globalAlpha = 1;
    }
    const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace;
    tx2.wrapS = tx2.wrapT = THREE.RepeatWrapping; return tx2;
  };
  const texOldWall = makeTexNW('#b6b1a8', ['#8e8980', '#9f9a91', '#77726a', '#c4bfb6', '#69645e'], 'grime');
  const texRawBrick = makeTexNW('#9c8d7e', ['#965640', '#844834', '#a4644c', '#7b4330'], 'brick');

  // Segmento 3 de Bv. Ferrocarril: [-59.7, 87.0] -> [-96.3, 75.5]
  const Q0 = [-59.7, 87.0], Q1 = [-96.3, 75.5];
  const qdx = Q1[0] - Q0[0], qdz = Q1[1] - Q0[1], qL = Math.hypot(qdx, qdz);
  const qtx = qdx / qL, qtz = qdz / qL;                        // WNW
  const qnx = -qtz, qnz = qtx;                                 // NNE (hacia adentro de la manzana)
  const pt3 = (s, d) => [Q0[0] + s * qtx + d * qnx, Q0[1] + s * qtz + d * qnz];

  // =========================================================================
  // 1) VEREDAS, PLAYÓN DE LA ESTACIÓN DE SERVICIO Y CORDÓN DE BV. FC CURVA NORTE (CERO Z-FIGHTING!)
  // =========================================================================
  // Pasto interior del pulmón NO (detrás de casas de La Rioja hasta la curva de Bv. FC)
  fillPoly([[-73.0, 58.0], [-41.2, 58.0], [-41.2, 84.5], [-53.5, 79.0], [-73.0, 74.0]], .065, '#6a9442');

  // Vereda sur de La Rioja (x = -73.0 .. -41.4, libre 2 cm del cordón 3D z = 54.50..54.62; entradas en CAR_OPEN llegan a z = 54.50!)
  flat.rect(-73.0, 54.64, -41.4, 58.2, .2052, '#6f9a47');
  flat.rect(-47.8, 54.50, -42.8, 64.0, .2082, '#ccc5b8');      // entrada amplia cochera abierta blanca (es12)
  flat.rect(-51.4, 54.50, -50.3, 58.2, .2082, '#ccc5b8');      // huella izquierda auto gris (es11 & es12)
  flat.rect(-49.2, 54.50, -48.3, 58.2, .2082, '#ccc5b8');      // huella derecha auto gris (es11 & es12)
  flat.rect(-54.8, 54.64, -52.2, 58.2, .2076, '#c6bfb2');      // caminito peatonal casa amarilla (es11)
  flat.rect(-68.4, 54.64, -63.2, 58.2, .2076, '#c6bfb2');      // vereda casa 2 plantas (es10)
  flat.rect(-73.0, 54.50, -70.6, 58.2, .2082, '#c6bfb2');      // entrada portón rojo (es9 & es10)

  // Parque verde de la curva norte de Bv. Ferrocarril (empalma al ras con parkPoly en [-56.0, 84.3] -> [-41.2, 90.8] y llega hasta la casita crema remetida en x = -41.4!)
  const nwPark = [
    [-55.98, 84.25], pt3(0.0, 4.68), pt3(15.35, 4.68), [-73.0, 73.0], [-58.2, 76.0], [-49.2, 79.4], [-41.4, 82.0], [-41.2, 90.8], [-46.5, 84.5], [-53.0, 79.0]
  ];
  fillPoly(nwPark, .2050, '#739044');
  // Patio abierto de tierra/ripio delante de la casita crema remetida y hasta el auto gris (fix_curva1 y fix_curva2!)
  fillPoly([[-50.8, 87.6], [-48.2, 80.6], [-41.5, 82.2], [-41.5, 90.2], [-44.2, 96.4], [-49.4, 93.4]], .2072, '#b4a38a');
  // Cordón 3D continuo de Bv. Ferrocarril seg 3 desde la curva hasta el playón de la estación (es1, es2, es3, es4!)
  { const pA = [-56.10, 84.2], pB = pt3(0.0, 4.59), pC = pt3(15.35, 4.59);
    const addCurb = (a, b) => {
      const dx2 = b[0] - a[0], dz2 = b[1] - a[1], len = Math.hypot(dx2, dz2);
      const cg = group((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dx2, dz2));
      bx(cg, 0, 0, 0, .14, .112, len, '#c8c3b8');
    };
    addCurb(pA, pB); addCurb(pB, pC); }

  // GRAN PLAYÓN ABIERTO DE HORMIGÓN DE LA VIEJA ESTACIÓN DE SERVICIO (sin cordón en La Rioja, Córdoba ni Bv. FC, es4..es9!)
  // Extiende 14 cm hasta el borde del asfalto (donde CAR_OPEN quita el cordón) para cero filo verde!
  fillPoly([[-93.14, 54.38], [-73.0, 54.38], [-73.0, 78.15], [-93.14, 71.82]], .2070, '#c0bab0');
  // Juntas de dilatación sutiles en el playón y mancha de tierra/ripio frente a la gomería (es4, es5, es6)
  for (const jx of [-89.0, -85.0, -81.0, -77.0]) flat.rect(jx - .03, 55.0, jx + .03, 72.2, .2086, '#9c968c');
  for (const jz of [58.5, 63.0, 67.5, 71.5]) flat.rect(-92.2, jz - .03, -73.5, jz + .03, .2086, '#9c968c');
  flat.rect(-77.5, 73.2, -73.0, 77.2, .2082, '#a89f92');
  mapRects.push([-93.0, 54.6, -73.0, 74.5, '#c0bab0']);

  // =========================================================================
  // 2) CASAS SOBRE LA RIOJA SUR (de este x = -41.4 hacia el oeste x = -73.0, es12 -> es9)
  // =========================================================================

  // ---- 2A) Cochera / galería blanca abierta con reja baja (x = -41.4 .. -47.8, z = 58.0 .. 70.0, es12.jpg!) ----
  {
    const WH = '#f2f1ec', TAN = '#d4bca0';
    bx(g, -44.6, 0, 67.0, 6.4, 3.25, 6.0, WH);                 // cuerpo de la casa detrás del gran porche abierto
    bx(g, -41.8, 0, 61.0, .80, 3.25, 6.0, WH);                 // pilar ancho este (cierra al ras con la casa moderna!)
    bx(g, -47.4, 0, 61.0, .80, 3.25, 6.0, WH);                 // pilar ancho oeste
    bx(g, -44.6, 2.75, 61.0, 6.4, .52, 6.0, WH);               // losa/techo del porche
    bx(g, -44.6, 2.84, 57.95, 6.6, .16, .55, TAN);             // alero fino color arena saliente (es12)
    bx(g, -44.6, 3.00, 58.05, 6.45, .36, .24, '#b5ada0');      // carga superior envejecida
    // pared del fondo del porche (z = 64.0): puerta blanca, ventana, AC y macetas
    bx(g, -43.0, .05, 63.96, .95, 2.15, .06, '#e6e4de');
    bx(g, -45.5, .05, 63.96, .88, 2.05, .06, '#dcdad4');
    bx(g, -44.3, 2.15, 63.82, .75, .48, .30, '#e8e6e0');       // aire acondicionado interior
    for (const mx of [-43.9, -46.2]) crowns.add(mx, .75, 63.2, .45, .58, .45, mx, '#3b6428');
    // reja baja rústica en el frente del porche (z = 58.2) + cesto de basura de alambre en vereda + poste de madera
    rejaZ(-47.0, -42.2, 58.2, .05, 1.18, '#665b50', .22);
    poles.add(-41.5, 0, 57.6, .16, 7.6, .16, 0, '#726454');
    { const cg = group(-42.8, 56.2); bx(cg, 0, .05, 0, .75, .85, .52, '#6d5e50'); }
    addCol(-47.8, 58.0, -41.4, 70.0);
    mapRects.push([-47.8, 58.0, -41.4, 70.0, WH]);
  }

  // ---- 2B) Casa blanca/crema con garaje de 3 vidrios verticales + auto gris + galería amarilla (x = -47.8 .. -55.2, es11 y es12!) ----
  {
    const WH = '#f5f2e8', OCH = '#ecd896', ZOC = '#e6c884';
    // Ala este: garaje blanco con parapeto almenado/escalonado (x = -47.8 .. -51.6, z = 58.0 .. 70.5, h = 3.55 m)
    bx(g, -49.7, 0, 64.5, 3.8, 3.55, 12.2, WH);
    frontBandN(58.0, .42, 0, 3.55, -51.6, -47.8, [[-51.05, -48.35, .05, 2.38]], WH);
    // zócalo ocre bajo + molduras horizontales + parapeto escalonado (es11!)
    bx(g, -48.05, 0, 57.96, .52, 1.15, .06, ZOC); bx(g, -51.35, 0, 57.96, .52, 1.15, .06, ZOC);
    bx(g, -49.7, 2.48, 57.94, 3.84, .18, .10, '#e8d8b0');
    bx(g, -48.1, 3.55, 58.12, .62, .24, .22, WH); bx(g, -51.3, 3.55, 58.12, .62, .24, .22, WH);
    bx(g, -49.7, 3.55, 58.12, .85, .18, .22, WH);
    // portón blanco con 3 paños verticales oscuros de vidrio (es11 & es12!)
    bx(g, -49.7, .05, 58.36, 2.66, 2.30, .08, '#f6f6f2');
    for (const gx of [-50.45, -49.70, -48.95]) bx(g, gx, .25, 58.31, .22, 1.85, .03, '#3c464e');
    // auto hatchback gris claro estacionado de frente sobre las dos huellas hacia el garaje + balde blanco en vereda (es11 & es12!)
    { const ag = makeCar(0xc8ccd0); ag.g.position.set(-49.7, .12, 56.4); ag.g.rotation.y = 0; }
    cylIn(g, -47.6, .18, 55.4, .16, .34, '#f0f0ec');

    // Ala oeste: galería remetida color amarillo manteca con reja negra y banquito de madera (x = -51.6 .. -55.2, es11!)
    bx(g, -53.4, 0, 66.0, 3.6, 2.95, 9.0, '#e5d4b2');
    bx(g, -53.4, 2.52, 59.7, 3.6, .46, 3.5, OCH);              // fascia amarilla saliente
    bx(g, -55.05, 0, 59.7, .30, 2.95, 3.5, OCH);
    bx(g, -53.4, .05, 61.44, 1.8, 1.4, .06, '#3a4248');        // ventana interior galería
    bx(g, -53.4, .25, 60.4, 1.45, .62, .52, '#9a6b3e');        // banquito de madera en la galería (es11)
    rejaZ(-54.9, -51.65, 58.2, .05, 1.55, '#262a2e', .18);     // reja negra frente a la galería
    bx(g, -52.8, 2.95, 63.2, .72, .85, .58, '#8d5640');        // chimenea de ladrillo arriba del techo (es11)
    addCol(-55.2, 58.0, -47.8, 70.5);
    mapRects.push([-55.2, 58.0, -47.8, 70.5, OCH]);
  }

  // ---- 2C) Cerco vivo verde alto + Casa de techo verde metálico y planta alta (x = -55.2 .. -63.2, es11.jpg derecha!) ----
  {
    const VTE = '#4a7352', CRG = '#dedbc8', VTE2 = '#5e8260';
    // cerco vivo muy tupido verde brillante sobre La Rioja (x = -55.2 .. -59.5, z = 58.2, h = 2.35 m, es11!)
    bx(g, -57.35, 0, 58.25, 4.3, 2.28, .48, '#3f6e26');
    for (let x = -59.3; x <= -55.4; x += .65) crowns.add(x, 1.9 + (hsh(x) - .5) * .35, 58.25, .62, .72, .54, x, '#4d7f2c');
    // casa principal atrás con techo inclinado de chapa verde (x = -55.2 .. -63.2, z = 60.2 .. 71.5)
    bx(g, -59.2, 0, 65.8, 8.0, 2.95, 11.2, CRG);
    // techo verde inclinado hacia La Rioja (-z -> rx = +0.26) + volumen 2do piso verde claro detrás (es11!)
    bx(g, -59.2, 3.65, 64.2, 8.3, .14, 7.6, VTE, .24, 0);
    bx(g, -59.2, 2.95, 69.2, 7.8, 2.35, 5.2, '#d9d8c4');
    bx(g, -59.2, 5.45, 69.2, 8.1, .16, 5.6, VTE2, .16, 0);
    // ventanal blanco cuadriculado en planta baja oeste (x = -60.0 .. -62.8, es11!)
    bx(g, -61.3, .75, 60.16, 2.25, 1.65, .08, '#f4f4f0');
    bx(g, -61.3, .82, 60.11, 2.08, 1.50, .03, '#2d3740');
    for (let x = -62.1; x <= -60.5; x += .40) bx(g, x, .82, 60.08, .03, 1.50, .02, '#f4f4f0');
    for (let y = 1.15; y <= 2.05; y += .36) bx(g, -61.3, y, 60.08, 2.08, .03, .02, '#f4f4f0');
    // canasto de basura metálico en vereda + macetas (es11)
    bx(g, -60.8, .05, 56.2, .72, .72, .52, '#4a4e52');
    addCol(-63.2, 58.2, -55.2, 71.5);
    mapRects.push([-63.2, 60.2, -55.2, 71.5, VTE]);
  }

  // ---- 2D) Casa de 2 plantas color arena con balcón de hierro en AMBOS frentes (La Rioja y Bv. FC) + anexo garaje 3 arcos (x = -63.2 .. -68.5, es10, es3 y es4!) ----
  {
    const AR = '#ddd0b6', GRM = '#bcb7ac', BALC = '#3b332e';
    // Cuerpo principal de 2 pisos cruzando de La Rioja (z = 58.4) a Bv. Ferrocarril (z = 74.5)
    bx(g, -65.85, 0, 66.45, 5.3, 5.95, 16.1, AR);
    // pared lateral oeste lisa grisácea (mira hacia el portón rojo y la estación, es10 & es4!)
    bx(g, -68.52, 0, 66.45, .06, 5.95, 16.05, GRM);
    // A) Frente NORTE sobre La Rioja (z = 58.4, es10.jpg!)
    bx(g, -65.85, 3.12, 57.85, 5.36, .20, 1.15, '#c7b89c');    // losa balcón norte
    rejaZ(-68.4, -63.3, 57.32, 3.32, .94, BALC, .16);          // baranda balcón norte
    bx(g, -68.4, 3.32, 57.85, .04, .94, 1.08, BALC); bx(g, -63.3, 3.32, 57.85, .04, .94, 1.08, BALC);
    bx(g, -65.85, 3.32, 58.36, 1.45, 2.05, .06, '#eeeae0');    // puerta balcón alta
    // ventanal/puerta vidriada en PB con reja blanca y oscura (es10!)
    bx(g, -65.85, .05, 58.36, 2.35, 2.48, .07, '#343c42');
    for (let x = -66.85; x <= -64.85; x += .33) bx(g, x, .05, 58.31, .04, 2.48, .03, '#f2f1ec');
    for (let y = .55; y <= 2.25; y += .45) bx(g, -65.85, y, 58.31, 2.30, .04, .03, '#f2f1ec');

    // B) Frente SUR sobre Bv. Ferrocarril (z = 74.5, es3.jpg y es4.jpg!)
    { const wm = new THREE.Mesh(new THREE.PlaneGeometry(5.28, 5.92), lam({ map: texOldWall }));
      wm.position.set(-65.85, 2.96, 74.53); g.add(wm); }
    bx(g, -65.85, 3.12, 75.05, 5.36, .20, 1.15, '#a8a298');    // losa balcón sur
    rejaZ(-68.4, -63.3, 75.58, 3.32, .94, BALC, .16);          // baranda balcón sur (es3 & es4)
    bx(g, -68.4, 3.32, 75.05, .04, .94, 1.08, BALC); bx(g, -63.3, 3.32, 75.05, .04, .94, 1.08, BALC);
    bx(g, -65.85, 3.32, 74.55, 1.35, 2.05, .05, '#d6d2ca');    // puerta balcón tapiada/blanca sur
    // puerta/ventanal blanco cuadriculado en PB sur (es3 & es4!)
    bx(g, -65.85, .05, 74.56, 2.45, 2.48, .06, '#ecebe6');
    for (let x = -66.8; x <= -64.9; x += .62) bx(g, x, .72, 74.60, .44, 1.65, .03, '#2d353a');
    for (let y = 1.0; y <= 2.15; y += .32) bx(g, -65.85, y, 74.62, 2.38, .035, .02, '#ecebe6');

    // C) Anexo garaje bajo adosado al este sobre Bv. FC con portón blanco de 3 arcos (x = -60.2 .. -63.2, z = 71.5 .. 74.8, es2 y es3!)
    bx(g, -61.7, 0, 73.15, 3.0, 2.75, 3.3, '#bab5ab');
    bx(g, -61.7, 2.95, 73.15, 3.1, .16, 3.5, '#9d988e', 0, -.16); // techo inclinado hacia la derecha (es3)
    bx(g, -61.7, .05, 74.84, 2.25, 2.05, .06, '#f2f2ee');      // portón blanco doble
    for (const ax of [-62.4, -61.7, -61.0]) {
      const semi = new THREE.Mesh(new THREE.CircleGeometry(.24, 12, 0, Math.PI), lam({ color: '#3b444c' }));
      semi.position.set(ax, 1.65, 74.88); g.add(semi);         // 3 ventanitas semicirculares del portón (es2 & es3!)
    }
    cylIn(g, -61.8, 3.85, 72.2, .42, .82, '#2a2e32');          // tanque negro asomando atrás (es3)
    addCol(-68.5, 58.2, -60.2, 74.9);
    mapRects.push([-68.5, 58.4, -63.2, 74.5, AR]);
  }

  // ---- 2E) Muro blanco + Portón metálico rojo sobre La Rioja (x = -68.5 .. -73.0, z = 58.2, es9 y es10!) ----
  {
    bx(g, -69.55, 0, 58.2, 2.1, 2.08, .24, '#eeede8');         // tapial blanco entre casa 2 plantas y portón rojo
    bx(g, -71.8, 0, 58.2, 2.4, 2.18, .12, '#c84c48');          // portón metálico rojo de 2 hojas (es9 & es10!)
    for (const rx of [-72.6, -71.8, -71.0]) bx(g, rx, .05, 58.12, .05, 2.10, .03, '#a23834');
    bx(g, -71.8, 1.05, 58.12, 2.36, .06, .03, '#a23834');
    // cierre trasero interior entre casa 2 plantas y gomería (z = 73.2 se cierra en el bloque de la estación!)
    addCol(-73.0, 58.0, -68.5, 58.4);
  }

  // =========================================================================
  // 3) CURVA NORTE DE BV. FERROCARRIL ENTRE EL TAPIAL PREMOLDEADO Y EL GARAJE DE 3 ARCOS (fix_curva1, fix_curva2, es2, es3!)
  // =========================================================================
  {
    // A) Casita baja crema REMETIDA detrás del patio abierto (x = -41.5 .. -34.8, z = 82.0 .. 90.0, mirando al oeste -x, fix_curva2!)
    const CRM = '#e8e2d5', OCH = '#d4b87e', SAL = '#e0d0c0';
    bx(g, -37.5, 0, 86.0, 5.4, 3.10, 8.0, CRM);                 // cuerpo principal detrás de la galería remetida
    bx(g, -40.85, 0, 86.0, 1.35, .14, 8.0, '#d2ccc0');          // piso de la galería delantera
    bx(g, -40.95, 2.74, 86.0, 1.75, .36, 8.2, CRM);             // losa/cielo de la galería
    bx(g, -38.35, 2.88, 86.0, 7.35, .28, 8.45, OCH);            // alero y cenefa ocre-mostaza característica (fix_curva2!)
    bx(g, -38.35, 3.16, 86.0, 7.38, .06, 8.48, '#a69676');      // borde superior
    // pilares de la galería abierta al oeste (x = -41.32)
    bx(g, -41.32, 0, 82.6, .36, 2.74, 1.2, '#e4ded2');          // pilar esquina norte (empalma con muro gris!)
    bx(g, -41.32, 0, 86.1, .32, 2.74, .32, '#ebe6dc');          // columna central
    bx(g, -41.32, 0, 89.6, .36, 2.74, .80, '#e4ded2');          // pilar esquina sur (empalma con tapial premoldeado!)
    // aberturas sombreadas en el fondo de la galería (x = -40.22)
    bx(g, -40.24, .14, 84.4, .06, 2.16, 1.15, '#c6c2b8');       // marco puerta blanca izquierda
    bx(g, -40.28, .18, 84.4, .04, 2.04, .96, '#d8d5cc');
    bx(g, -40.24, .65, 87.8, .08, 1.60, 1.55, '#2b3035');       // ventanal sombreado derecha
    bx(g, -40.23, .58, 87.8, .06, .08, 1.66, '#dcd6ca');
    // volumen elevado rectangular salmón-arena arriba del techo (fix_curva2 centro!)
    bx(g, -38.1, 3.22, 86.0, 5.0, 1.44, 5.2, SAL);
    for (const pz of [83.65, 88.35]) bx(g, -40.62, 3.22, pz, .06, 1.44, .42, '#c8b8a6');
    bx(g, -38.1, 4.66, 86.0, 5.15, .08, 5.35, '#bdb0a0');
    // ciprés cónico apoyado en el piso delante de la columna central (fix_curva2!)
    trunks.add(-42.3, 0, 86.2, .16, .95, .16, 0, '#5a4634');
    crowns.add(-42.3, 1.25, 86.2, .78, .72, .78, 1.1, '#3e5922');
    crowns.add(-42.3, 2.05, 86.2, .62, .70, .62, 2.4, '#4d682a');
    crowns.add(-42.3, 2.80, 86.2, .40, .58, .40, 3.7, '#456026');
    addCol(-41.5, 82.0, -34.8, 90.0);
    mapRects.push([-41.5, 82.0, -34.8, 90.0, CRM]);

    // B) Muro revocado gris + tapial de ladrillo rústico con puerta blanca + casa amarilla ocre atrás (CERO CLIPPING!, fix_curva1 y fix_curva2!)
    const addSegWall = (pA, pB, h, col, tex = null, hasWhiteDoor = false) => {
      const dx2 = pB[0] - pA[0], dz2 = pB[1] - pA[1], len = Math.hypot(dx2, dz2);
      const wg = group((pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2, Math.atan2(dx2, dz2));
      bx(wg, 0, 0, 0, .24, h, len, col);
      if (tex) {
        // +x local apunta hacia Bv. Ferrocarril (calle, SSW) cuando pA->pB va hacia el oeste!
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(len, h), lam({ map: tex }));
        pm.rotation.y = Math.PI / 2; pm.position.set(.135, h / 2, 0); wg.add(pm);
      }
      if (hasWhiteDoor) {
        bx(wg, .14, .04, .75, .08, 1.98, .92, '#eeede8');      // puertita blanca estrecha despejada (fix_curva1!)
        bx(wg, .15, 2.02, .75, .12, .12, 1.06, '#dedad2');
      }
      colLocal(wg, -.2, -len / 2, .2, len / 2, col);
    };
    addSegWall([-41.5, 82.2], [-49.2, 79.4], 2.60, '#bdb6a8', texOldWall, false);
    // cajita metálica oxidada en el muro revocado gris (fix_curva2)
    bx(g, -46.2, 1.65, 80.65, .62, .48, .12, '#7c5a44');
    addSegWall([-49.2, 79.4], [-58.2, 76.0], 2.15, '#965640', texRawBrick, true);
    // portón metálico bajo + cerco con arbustos tupidos cerrando sin hueco hasta el anexo de 3 arcos ([-58.2, 76.0] -> [-60.2, 74.8], fix_curva1!)
    addSegWall([-58.2, 76.0], [-60.2, 74.8], 1.95, '#3c4248', null, false);
    for (const [bx2, bz2, rx, ry, col] of [
      [-58.8, 76.1, .88, .82, '#3e622a'], [-59.7, 75.5, .82, .78, '#526e2e'],
      [-56.8, 78.7, .82, .62, '#6f5c3a'], [-49.8, 80.3, .62, .52, '#8b7e3e']
    ]) {
      crowns.add(bx2, ry * .85, bz2, rx, ry, rx, bx2, col);
    }

    // C) Casa amarilla ocre detrás del tapial de ladrillo (z = 71.6 .. 74.4, 1.7..5.4 m DETRÁS del tapial -> CERO CLIPPING!, fix_curva1!)
    bx(g, -53.6, 0, 73.0, 8.8, 3.12, 2.8, '#d99f44');           // cuerpo principal amarillo ocre
    bx(g, -56.9, 3.12, 73.0, 2.2, .32, 2.8, '#d99f44');         // parapeto escalonado izquierdo
    bx(g, -49.6, 3.12, 73.5, .80, .38, 1.4, '#d99f44');         // remate esquina derecha
    bx(g, -53.6, 3.08, 74.1, 4.2, .12, 1.2, '#cfd3d6');         // alero horizontal de chapa clara central (fix_curva1!)
    bx(g, -54.5, 1.25, 74.43, 1.25, 1.65, .05, '#256c54');      // puerta/toldo verde azulado bajo alero
    bx(g, -52.4, 2.05, 74.43, .85, .58, .05, '#f2f2ee');        // ventanita blanca a la derecha asomando sobre el tapial
    bx(g, -52.4, 2.12, 74.47, .68, .42, .02, '#4a555e');
    // dos chimeneas rectangulares altas de mampostería sobre el techo (fix_curva1 centro!)
    bx(g, -54.2, 3.12, 72.8, .58, 1.32, .52, '#9a8c7c');
    bx(g, -54.2, 4.44, 72.8, .66, .08, .60, '#7d7266');
    bx(g, -52.8, 3.12, 72.9, .54, 1.18, .48, '#a69888');
    bx(g, -52.8, 4.30, 72.9, .62, .08, .56, '#847a6e');
    // torre alta gris-crema del tanque detrás del muro revocado (fix_curva1 y fix_curva2!)
    bx(g, -45.6, 0, 76.2, 2.5, 5.75, 2.5, '#d6d2c8');
    bx(g, -45.6, 4.30, 77.47, 1.15, 1.05, .06, '#585c5e');
    addCol(-58.0, 71.6, -44.3, 77.6);
  }

  // =========================================================================
  // 4) VIEJA ESTACIÓN DE SERVICIO Y GOMERÍA (es4, es5, es6, es7, es8 y es9!)
  // =========================================================================
  {
    const WH = '#f2f1ed', ROJO = '#a84636', GRIS = '#8e9296', OX = '#7e5642';

    // ---- 4A) Edificio Este: Oficina blanca sobre La Rioja + Taller / Gomería con 2 fosas abiertas (x = -73.0 .. -78.4, z = 59.0 .. 73.2) ----
    // Ala norte blanca lisa mirando a La Rioja (x = -78.4 .. -73.0, z = 59.0 .. 64.6, es8, es9 & es10!)
    bx(g, -75.7, 0, 61.8, 5.4, 3.85, 5.6, WH);
    bx(g, -75.7, 3.72, 59.0, 5.44, .18, .12, '#cfcbc2');
    bx(g, -78.43, .05, 60.5, .06, 2.15, 1.02, '#231e1c');      // puerta oscura oeste (es8 & es9)
    bx(g, -78.43, 1.55, 62.6, .06, .62, .72, '#3a4248');       // ventanita cuadrada oeste (es8 & es9)
    // Bicicletero metálico + bici apoyada sobre la pared blanca de La Rioja + poste de madera (es9 & es10!)
    poles.add(-73.2, 0, 57.2, .16, 7.2, .16, 0, '#726250');
    poleIn(g, [-77.4, .85, 58.5], [-73.8, .85, 58.5], .025, '#868a8e');
    for (const rx of [-77.4, -75.6, -73.8]) poleIn(g, [rx, 0, 58.5], [rx, .85, 58.5], .025, '#868a8e');
    { const bg = group(-73.5, 58.6, .18);
      for (const bx2 of [-.42, .42]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.27, .03, 6, 12), lam({ color: 0x202224 })); wh.position.set(bx2, .27, 0); bg.add(wh); }
      poleIn(bg, [-.42, .27, 0], [0, .60, 0], .02, '#4a4e52'); poleIn(bg, [.42, .27, 0], [.30, .74, 0], .02, '#4a4e52'); }

    // Cuerpo del Taller / Gomería con 2 grandes bocas abiertas hacia el oeste (x = -78.4 .. -73.0, z = 64.6 .. 73.2, es5, es6, es9!)
    bx(g, -73.4, 0, 68.9, .80, 3.95, 8.6, '#d8d4ca');          // muro trasero este
    bx(g, -73.82, 0, 68.9, .06, 1.85, 8.4, '#2d5c3e');         // zócalo interior verde oscuro del taller (es9!)
    bx(g, -75.7, 0, 72.9, 5.4, 3.95, .60, '#b5b0a6');          // muro sur del taller
    bx(g, -75.7, 3.55, 68.9, 5.4, .42, 8.6, '#d6d2c8');        // techo del taller
    bx(g, -78.2, 0, 68.8, .44, 3.55, .48, '#d4d0c6');          // pilar central entre las 2 bocas
    bx(g, -78.2, 0, 64.8, .44, 3.55, .42, '#d4d0c6');          // pilar norte
    bx(g, -78.2, 0, 72.9, .44, 3.55, .52, '#d4d0c6');          // pilar sur
    bx(g, -78.44, 3.24, 68.9, .08, .46, 8.65, ROJO);           // franja roja clásica de estación sobre las bocas (es5, es6, es9!)
    bx(g, -75.7, 3.24, 64.6, 5.4, .46, .08, ROJO);
    addCol(-78.4, 59.0, -73.0, 64.6); addCol(-73.9, 64.6, -73.0, 73.2);

    // Muro sur envejecido + portón oxidado corredizo de la gomería cerrando contra la casa de 2 plantas (x = -78.4 .. -68.4, z = 73.2, es4!)
    bx(g, -75.7, 0, 73.2, 5.4, 3.85, .36, '#b3aea4');
    { const sm = new THREE.Mesh(new THREE.PlaneGeometry(5.36, 3.82), lam({ map: texOldWall }));
      sm.position.set(-75.7, 1.91, 73.40); g.add(sm); }
    bx(g, -76.0, 1.48, 73.42, 1.15, .82, .08, '#4a3a2e');      // ventanita oscura con reja en el muro sur (es4 & es5!)
    bx(g, -70.9, 0, 73.6, 5.1, 3.15, .36, '#b8b3a8');          // muro de unión hasta la casa de 2 plantas (-68.4)
    { const sm2 = new THREE.Mesh(new THREE.PlaneGeometry(5.06, 3.12), lam({ map: texOldWall }));
      sm2.position.set(-70.9, 1.56, 73.80); g.add(sm2); }
    bx(g, -70.7, .05, 73.82, 3.45, 2.55, .08, '#5f5246');      // portón oxidado verde/marrón de chapa (es4 centro!)
    for (let px = -72.0; px <= -69.4; px += .85) bx(g, px, .05, 73.87, .05, 2.55, .03, '#4c4036');
    addCol(-78.4, 72.8, -68.4, 73.9);

    // Pilas de cubiertas negras de gomería + tambores junto al árbol y la columna del tinglado (es4 & es5!)
    const addTireStack = (tx2, tz2, count, tilt = false) => {
      for (let i = 0; i < count; i++) {
        const tm = new THREE.Mesh(new THREE.TorusGeometry(.30, .11, 8, 14), lam({ color: 0x1e2022 }));
        if (tilt) { tm.position.set(tx2, .38, tz2); tm.rotation.y = .4; }
        else { tm.rotation.x = Math.PI / 2; tm.position.set(tx2 + (i % 2) * .03, .12 + i * .22, tz2); }
        g.add(tm);
      }
    };
    addTireStack(-73.9, 75.3, 5);
    addTireStack(-74.6, 75.7, 3);
    addTireStack(-75.2, 74.1, 1, true);
    cylIn(g, -77.6, .42, 73.9, .26, .84, '#b84232');           // tambor rojo de taller junto a la columna (es4)

    // ---- 4B) GRAN TINGLADO ALTO ACANALADO DE CHAPA (x = -91.4 .. -78.0, z = 65.8 .. 73.8, y = 4.92 m, es4..es9!) ----
    {
      const X0 = -91.4, X1 = -78.0, Z0 = 65.8, Z1 = 73.8, YD = 4.92;
      // 4 columnas metálicas grises + 2 apoyos junto al taller + vigas longitudinales oxidadas
      for (const cx of [-87.4, -82.6, -78.3]) for (const cz of [66.8, 72.8]) {
        bx(g, cx, 0, cz, .22, YD - .26, .22, GRIS);
        addCol(cx - .16, cz - .16, cx + .16, cz + .16);
      }
      for (const cz of [66.8, 72.8]) bx(g, (X0 + X1) / 2 + .3, YD - .28, cz, X1 - X0 - .4, .26, .24, OX);
      for (const cx of [-87.4, -82.6, -78.3]) bx(g, cx, YD - .28, (Z0 + Z1) / 2, .20, .24, Z1 - Z0 - 1.2, OX);
      // Techo plegado/acanalado profundo (18 ondas trapezoidales corriendo N-S, igual que es5, es6 y es9!)
      const nWave = 18, step = (X1 - X0) / nWave;
      for (let i = 0; i < nWave; i++) {
        const wx = X0 + (i + .5) * step;
        bx(g, wx - step * .24, YD + .16, (Z0 + Z1) / 2, step * .56, .08, Z1 - Z0 + .2, '#a4a9ae', 0, .62);
        bx(g, wx + step * .24, YD + .16, (Z0 + Z1) / 2, step * .56, .08, Z1 - Z0 + .2, '#7c8288', 0, -.62);
      }
      mapRects.push([X0, Z0, X1, Z1, '#989da2']);
    }

    // ---- 4C) KIOSCO BLANCO RACIONALISTA DE ESQUINAS REDONDEADAS + MARQUESINA BAJA CURVA + SURTIDORES (es5..es9!) ----
    {
      // Cuerpo del kiosco (x = -80.8 .. -86.6, z = 61.4 .. 65.4, h = 3.32 m) con esquinas oeste redondeadas
      bx(g, -83.4, 0, 63.4, 5.2, 3.32, 4.0, WH);
      bx(g, -86.25, 0, 63.4, .70, 3.32, 2.9, WH);
      for (const cz of [61.95, 64.85]) cylIn(g, -86.05, 1.66, cz, .55, 3.32, WH);
      // Zócalo cerámico gris clarito en el lado oeste (es7)
      bx(g, -86.62, 0, 63.4, .05, 1.25, 2.8, '#dcdcd6');
      // Ventanas con parasoles horizontales blancos (2 al norte mirando La Rioja, 2 al sur mirando el playón, es5, es7 & es8!)
      const addLouvers = (wx, wz, dirZ) => {
        bx(g, wx, 1.38, wz + dirZ * .02, 1.48, 1.02, .05, '#2d353c');
        for (let y = 1.46; y <= 2.34; y += .14) bx(g, wx, y, wz + dirZ * .08, 1.56, .045, .10, '#f4f4f0');
      };
      addLouvers(-82.4, 61.4, -1); addLouvers(-84.5, 61.4, -1);
      addLouvers(-82.4, 65.4, 1);  addLouvers(-84.5, 65.4, 1);
      // Puerta oeste con reja gris + ventanitas esquineras con parasoles (es6 & es7!)
      bx(g, -86.63, .05, 63.4, .06, 2.25, 1.05, '#7e8388');
      bx(g, -86.66, .12, 63.4, .03, 2.12, .88, '#363f46');
      for (let y = .40; y <= 2.10; y += .32) bx(g, -86.68, y, 63.4, .02, .025, .88, '#c8ccd0');
      for (const vz of [62.35, 64.45]) {
        bx(g, -86.62, 1.38, vz, .05, .96, .58, '#2d353c');
        for (let y = 1.48; y <= 2.26; y += .14) bx(g, -86.68, y, vz, .10, .04, .62, '#f4f4f0');
      }

      // Marquesina baja monolítica curva (UNA sola extrusión, cero Z-fighting! x = -80.4 .. -90.4, z = 60.8 .. 66.0, y = 3.32 .. 3.96)
      const extrudeCanopy = (y0, h, col, pad = 0) => {
        const sh = new THREE.Shape(), r = .68;
        const xE = -80.4 + pad, xW = -90.4 - pad, zN = 60.8 - pad, zS = 66.0 + pad;
        sh.moveTo(xE, -zN); sh.lineTo(xW + r, -zN);
        sh.absarc(xW + r, -(zN + r), r, Math.PI / 2, Math.PI, false);
        sh.lineTo(xW, -(zS - r));
        sh.absarc(xW + r, -(zS - r), r, Math.PI, Math.PI * 1.5, false);
        sh.lineTo(xE, -zS); sh.closePath();
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 16 }), lam({ color: col }));
        m.rotation.x = -Math.PI / 2; m.position.y = y0; m.castShadow = m.receiveShadow = true; g.add(m);
      };
      extrudeCanopy(3.32, .62, WH, 0);
      extrudeCanopy(3.94, .08, '#b5b2a8', .02);                // borde superior envejecido
      // Franja roja clásica en el frente sur y este de la marquesina baja (es5 & es6!) + frente amarillento desgastado al oeste (es7)
      bx(g, -85.1, 3.44, 66.03, 9.4, .42, .05, ROJO);
      bx(g, -80.37, 3.44, 63.4, .05, .42, 5.2, ROJO);
      bx(g, -90.43, 3.44, 63.4, .05, .36, 3.8, '#b8a662');

      // 2 columnas cilíndricas blancas sobre la isla oeste + 2 surtidores antiguos entre ellas (es6 & es7!)
      bx(g, -89.4, .05, 63.4, 1.35, .18, 3.8, '#e8e6e0');
      for (const cz of [62.1, 64.7]) cylIn(g, -89.4, 1.78, cz, .20, 3.10, WH);
      for (const sz of [62.85, 63.95]) {
        bx(g, -89.4, .23, sz, .44, 1.32, .52, '#d4d6d2');
        bx(g, -89.4, 1.02, sz, .48, .34, .42, '#2d3740');      // visor del surtidor
      }
      // Marco metálico oxidado vacío arriba de la marquesina (es7 & es8!)
      for (const px of [-88.8, -84.2]) poleIn(g, [px, 4.02, 62.6], [px, 5.18, 62.6], .04, OX);
      poleIn(g, [-88.8, 5.15, 62.6], [-84.2, 5.15, 62.6], .04, OX);
      addCol(-86.6, 61.4, -80.8, 65.4); addCol(-90.1, 61.5, -88.7, 65.3);
      mapRects.push([-90.4, 60.8, -80.4, 66.0, WH]);
    }

    // ---- 4D) Isla de surtidor norte sobre La Rioja con jaula tubular oxidada (x = -83.8, z = 59.4, es7 & es8!) ----
    { const ig = group(-83.8, 59.4);
      bx(ig, 0, .05, 0, 1.72, .28, 1.04, '#e6e4de');
      bx(ig, 0, .33, 0, .54, 1.28, .44, '#c4c7c4');            // surtidor viejo gris-plata
      bx(ig, 0, 1.05, -.23, .42, .34, .04, '#2a3238');
      bx(ig, 0, 1.05, .23, .42, .34, .04, '#2a3238');
      // jaula protectora tubular oxidada (es8 primer plano!)
      for (const sx of [-.92, .92]) for (const sz of [-.58, .58]) poleIn(ig, [sx, .05, sz], [sx, .74, sz], .026, OX);
      for (const sz of [-.58, .58]) poleIn(ig, [-.92, .72, sz], [.92, .72, sz], .026, OX);
      for (const sx of [-.92, .92]) poleIn(ig, [sx, .72, -.58], [sx, .72, .58], .026, OX);
      addCol(-84.8, 58.8, -82.8, 60.0); }
    // Surtidor/caja azul del lado sur bajo el tinglado (es5!)
    bx(g, -84.6, .05, 66.3, .72, 1.15, .58, '#46586e');

    // ---- 4E) Baranda blanca horizontal en la esquina Córdoba & La Rioja (es6 & es7!) ----
    { for (const bz of [64.0, 66.6, 69.2]) poleIn(g, [-92.1, .05, bz], [-92.1, 1.05, bz], .045, '#f2f2ee');
      bx(g, -92.1, .86, 66.6, .07, .12, 5.4, '#f2f2ee');
      bx(g, -92.1, .86, 65.2, .08, .12, .75, '#d64c2a');       // franja naranja-roja reflectiva (es6 & es7)
      addCol(-92.3, 63.8, -91.9, 69.4); }

    // ---- 4F) Vehículos icónicos en el playón (es4, es5, es6, es7!): Ford F-100 roja vieja, Hilux blanca y auto gris ----
    // Camioneta vieja roja (Ford F-100) mirando hacia Córdoba/Bv. FC
    { const fg = group(-88.0, 70.6, -.28);
      const RED = '#9e3830', REDO = '#7e2a24';
      bx(fg, 0, .42, 0, 1.88, .54, 4.65, RED);                 // caja y trompa
      bx(fg, 0, .96, -.45, 1.76, .74, 1.65, RED);              // cabina
      bx(fg, 0, 1.04, -.45, 1.80, .54, 1.40, '#2e3840');       // vidrios cabina
      bx(fg, 0, .68, 1.25, 1.64, .32, 1.85, REDO);             // caja trasera abierta con carga
      bx(fg, -.25, .96, 1.05, .65, .36, .65, '#d8c242');       // bolsas/carga en la caja (es6)
      for (const wx of [-.92, .92]) for (const wz of [-1.45, 1.35]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .24, 12).rotateZ(Math.PI / 2), lam({ color: 0x202224 }));
        wh.position.set(wx, .38, wz); fg.add(wh);
      }
      addCol(-90.2, 68.5, -85.8, 72.7); }
    // Hilux blanca moderna con barra antivuelco plateada bajo el borde sur del tinglado (libre de columnas!) (es4, es5, es6!)
    { const hg = group(-80.2, 74.4, -1.35);
      bx(hg, 0, .44, 0, 1.92, .60, 4.85, '#f4f4f2');
      bx(hg, 0, 1.04, -.28, 1.78, .72, 2.05, '#f4f4f2');
      bx(hg, 0, 1.12, -.28, 1.82, .52, 1.82, '#2a333c');
      bx(hg, 0, .74, 1.48, 1.70, .34, 1.55, '#242628');        // caja negra
      for (const rx of [-.80, .80]) poleIn(hg, [rx, 1.04, .78], [rx, 1.66, .78], .038, '#d4d8dc');
      poleIn(hg, [-.80, 1.66, .78], [.80, 1.66, .78], .038, '#d4d8dc');
      for (const wx of [-.94, .94]) for (const wz of [-1.52, 1.45]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(.40, .40, .25, 12).rotateZ(Math.PI / 2), lam({ color: 0x1e2022 }));
        wh.position.set(wx, .40, wz); hg.add(wh);
      }
      addCol(-82.4, 72.8, -78.0, 76.0); }
    // Auto compacto gris estacionado junto al kiosco (centrado entre columnas -82.6 y -78.3, cero choque!) (es5 & es6!)
    { const sc2 = makeCar(0xbac0c6); sc2.g.position.set(-80.5, .12, 68.4); sc2.g.rotation.y = .12; }

    mapLabels.push([-83.0, 66.0, 'Vieja Estación / Gomería']);
  }

  // =========================================================================
  // 5) ARBOLADO DE VEREDA DE LA RIOJA SUR Y CURVA NORTE DE BV. FERROCARRIL (es1..es12)
  // =========================================================================
  const addTreeNW = (x, z, s, cols, k) => {
    const th = 3.25 * s, cr = 1.95 * s;
    trunks.add(x, 0, z, .28 * s, th, .28 * s, 0, '#5f5040');
    crowns.add(x, th + cr * .72, z, cr, cr * .88, cr, k, cols[k % cols.length]);
    addCol(x - .22 * s, z - .22 * s, x + .22 * s, z + .22 * s);
  };
  const gCols = ['#4d7832', '#5d883a', '#6d843c'];
  const aCols = ['#9c763e', '#7c7e38', '#b5843c'];
  // Árboles sobre La Rioja sur (libre del auto gris en x = -49.7!) (es10, es11, es12)
  addTreeNW(-47.4, 55.6, .88, aCols, 1);
  addTreeNW(-54.8, 55.6, .82, gCols, 2);
  addTreeNW(-58.8, 55.6, .86, gCols, 3);
  addTreeNW(-64.2, 55.6, .95, gCols, 4);
  addTreeNW(-69.8, 55.6, 1.02, aCols, 5);
  // Árboles en el parque verde de la curva norte de Bv. Ferrocarril (es1, es2, es3, es4!)
  for (const [tx2, tz2, sc, k] of [
    [-49.5, 84.5, 1.12, 11], [-53.2, 81.8, 1.18, 12], [-58.8, 79.4, .92, 13],
    [-67.2, 77.2, 1.12, 14], [-72.6, 75.8, 1.16, 15]
  ]) addTreeNW(tx2, tz2, sc, aCols, k);
  // Columna de alumbrado color óxido en la curva de Bv. Ferrocarril (libre entre árboles!) (es3.jpg!)
  { const [lx, lz] = pt3(2.2, 5.2);
    poles.add(lx, 0, lz, .13, 7.2, .13, 0, '#b85a3a');
    lampSpots.push([lx, lz]); addCol(lx - .14, lz - .14, lx + .14, lz + .14); }
}

// =========================================================================
// Resto de la manzana Dr. Brunet / Av. Centenario / La Rioja / Córdoba (bloque (4,6)):
//  · La Rioja lado norte (z = 42.0, de x = -42.0 hacia esquina Córdoba x = -89.5):
//    L1 anexo piedra blanca con reja vertical · L2 casa terracota/crema con garaje marrón y franjas art-decó ·
//    L3 localcito blanco/verde con persiana + galpón largo de ladrillo grisáceo con portón blanco ·
//    L4 casona italiana con balaustrada y depósito de cajones · L5 casa 2 plantas ladrillo visto con balcón ·
//    L6 esquina La Rioja × Córdoba con ochava, faja terracota y toldos beige envolventes
//  · Córdoba lado este (x = -89.5, de z = 34.5 hacia norte z = -19.5 donde empalma con Feria La Turca):
//    C1 casona italiana con balaustrada · C2 antiguo edificio "MASSEY HARRIS" / "VERDULERÍA SIGLO XXI" ·
//    C3 gran galpón viejo de ladrillo con frente parabólico curvo y portón de chapa acanalada ·
//    C4 terreno baldío / corralón con alambre, pórtico oxidado, chatarra y palmeras ·
//    C5 casa blanca retirada con tapialito bajo curvo, borde terracota y cochera cubierta
//  · Interior de la manzana cerrado con patios y medianeras (cero huecos).
// =========================================================================
{
  const ZL = 42.0;    // línea municipal norte de La Rioja (+z mira a la calle)
  const XC = -89.5;   // línea municipal este de Córdoba (-x mira a la calle)
  const g = group(0, 0);
  plazaRects.push([-89.6, -39.6, -13.4, 42.5]);

  const rejaV = (parent, x, y0, z, w, h, col, step = .13) => {
    const n = Math.max(2, Math.round(w / step));
    for (let k = 1; k < n; k++) bx(parent, x - w / 2 + k * (w / n), y0, z, .028, h, .028, col);
    for (const y of [y0, y0 + h - .035]) bx(parent, x, y, z, w + .03, .035, .035, col);
  };
  const enrollar = (parent, x, y0, z, w, h, col, lin) => {
    bx(parent, x, y0, z, w, h, .04, col);
    for (let y = y0 + .11; y < y0 + h - .04; y += .11) bx(parent, x, y, z + .026, w - .02, .018, .012, lin);
    bx(parent, x, y0 + h, z + .02, w + .08, .16, .08, lin);
  };
  const balaustrada = (parent, x0, x1, y0, z, bays, colWall, colBal) => {
    const Wtot = x1 - x0, pierW = .55, bayW = (Wtot - pierW * (bays + 1)) / bays;
    bx(parent, (x0 + x1) / 2, y0 + .72, z, Wtot, .14, .22, colWall);
    bx(parent, (x0 + x1) / 2, y0, z, Wtot, .12, .20, colWall);
    for (let i = 0; i <= bays; i++) {
      const px = x0 + pierW / 2 + i * (bayW + pierW);
      bx(parent, px, y0 + .12, z, pierW, .60, .20, colWall);
      if (i < bays) {
        const bx0 = px + pierW / 2, n = Math.max(4, Math.round(bayW / .24));
        for (let k = 1; k < n; k++) cylIn(parent, bx0 + k * (bayW / n), y0 + .42, z, .042, .58, colBal);
      }
    }
  };
  const signCanvas = (parent, txt, x, y, z, w, h, bg, fg, ry = 0, font = 'bold 42px Georgia, serif') => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, 512, 128); }
    c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, 256, 68);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: tex, transparent: !bg }));
    m.position.set(x, y, z); m.rotation.y = ry; parent.add(m);
  };

  // ---- 0) Pasto interior completo de la manzana + veredas de La Rioja norte y Córdoba este ----
  flat.rect(-89.4, -25.4, -37.0, 41.9, .065, '#6a9042');
  // Vereda La Rioja norte (x = -89.5 .. -37.0, libre 2 cm del cordón z = 45.4)
  flat.rect(-89.5, ZL, -37.0, 43.85, .206, '#c7bfb2');
  flat.rect(-89.5, 43.85, -37.0, 45.38, .205, '#6d9144');
  flat.rect(-43.0, ZL, -37.0, 43.85, .2068, '#d4c396');                    // baldosas amarillas L1
  flat.rect(-43.0, 43.45, -37.0, 43.65, .2082, '#5a5650');                 // guarda oscura continua con casa piedra
  flat.rect(-38.8, 43.85, -37.5, 45.38, .2072, '#c6c0b4');                 // senderito peatonal L1
  flat.rect(-48.0, 43.85, -44.0, 45.38, .2072, '#c6c0b4');                 // entrada garaje terracota L2
  flat.rect(-69.0, 43.85, -65.5, 45.38, .2072, '#c6c0b4');                 // entrada portón blanco galpón L3
  flat.rect(-75.2, 43.85, -73.8, 45.38, .2072, '#c6c0b4');                 // senderito casona L4
  flat.rect(-92.88, 40.5, -86.2, 45.38, .2065, '#c7bfb2');                 // vereda ancha esquina La Rioja × Córdoba
  // Cordón amarillo esquina La Rioja × Córdoba (sv_09)
  bx(g, -90.2, .01, 45.42, 5.4, .112, .14, '#d9b536');
  bx(g, -92.95, .01, 42.5, .14, .112, 5.8, '#d9b536');
  // Vereda Córdoba este (z = -19.5 .. 40.5, libre 2 cm del cordón x = -93.0)
  flat.rect(-91.4, -19.5, XC, 40.5, .206, '#c7bfb2');
  flat.rect(-92.88, -19.5, -91.4, 40.5, .205, '#6d9144');
  flat.rect(-92.88, 20.5, -91.4, 22.8, .2072, '#c6c0b4');                  // entrada Siglo XXI
  flat.rect(-92.88, -1.2, -91.4, 4.2, .2072, '#c0b9ac');                   // entrada gran portón parabólico C3
  flat.rect(-92.88, -19.2, -91.4, -16.0, .2072, '#c9c4b8');                // entrada cochera casa blanca C5

  // =========================================================================
  // 1) LA RIOJA LADO NORTE (de este x = -37.0 hacia oeste x = -89.5)
  // =========================================================================

  // L1) Anexo izquierdo de la casa de piedra blanca (x = -43.0 .. -37.0, w = 6.0 m, sv_02)
  { const BEIGE = '#bcae96', TERR = '#a86544', PIED = '#d5d3cc';
    bx(g, -40.0, 0, 34.0, 6.0, 3.18, 12.2, BEIGE);                         // cuerpo remetido (z = 27.9..40.1)
    bx(g, -40.0, 0, 40.12, 6.0, 2.30, .14, PIED);                          // frente de piedra remetido
    bx(g, -40.0, 2.30, 40.18, 6.0, .14, .12, TERR);                        // faja terracota fina
    bx(g, -40.7, 1.05, 40.22, 2.25, 1.12, .04, '#5a626a');                 // ventana horizontal remetida
    rejaV(g, -40.7, 1.05, 40.26, 2.25, 1.12, '#d8dad8', .14);
    bx(g, -38.05, 0, 40.22, 1.08, 2.15, .04, '#dcded9');                   // puerta de acceso remetida
    rejaV(g, -38.05, .05, 40.26, 1.02, 2.08, '#9aa0a6', .12);
    bx(g, -37.35, 2.52, 40.32, .56, .42, .28, '#e8e7e2');                  // equipo de aire acondicionado
    bx(g, -40.75, 0, 41.88, 4.5, .85, .24, PIED);                          // murete delantero de piedra
    rejaV(g, -40.75, .85, 41.88, 4.4, .90, '#e2e4e6', .12);                // reja vertical blanca alta
    bx(g, -42.88, 0, 41.88, .26, 1.80, .26, PIED);                         // pilar izquierdo contra L2
    rejaV(g, -37.9, .05, 41.88, 1.05, 1.72, '#e2e4e6', .11);               // portoncito peatonal
    bx(g, -42.9, 0, 41.0, .22, 3.25, 1.85, BEIGE);                         // cierre lateral oeste contra L2
    flat.rect(-42.9, 40.1, -37.0, 41.9, .10, '#cbc4b6');                   // patio delantero embaldosado
    addCol(-43.0, 27.9, -37.0, 42.0);
    mapRects.push([-43.0, 27.9, -37.0, 42.0, BEIGE]);
  }

  // L2) Casa terracota / crema clásica con garaje marrón y franjas art-decó (x = -56.0 .. -43.0, w = 13.0 m, sv_03 & sv_04)
  { const TER = '#b87158', TER2 = '#9d5843', CRM = '#e4dac2', BRW = '#6b4d44';
    // Garaje terracota (x = -48.8 .. -43.0, z = 28.0 .. 42.0)
    bx(g, -45.9, 0, 35.0, 5.8, 3.62, 14.0, TER);
    bx(g, -46.0, 0, 41.94, 3.35, 2.60, .14, '#543c35');                    // marco portón
    bx(g, -46.0, .02, 42.02, 3.22, 2.54, .04, BRW);                        // portón marrón
    for (const sx of [-46.8, -46.0, -45.2]) bx(g, sx, .04, 42.06, .03, 2.50, .02, '#4d352e');
    bx(g, -46.0, 2.74, 42.06, .16, .16, .12, '#ecebe4');                   // farolito sobre portón
    // Porch remetido (x = -52.2 .. -48.8)
    bx(g, -50.5, 0, 34.0, 3.4, 3.30, 11.8, CRM);                           // cuerpo atrás del porch (z = 28.1..39.9)
    bx(g, -50.5, 0, 39.92, 3.4, 1.10, .06, TER2);                          // zócalo terracota
    bx(g, -50.5, 2.65, 40.8, 3.4, .22, 1.9, '#d6ccb4');                    // losa techito porch
    bx(g, -50.8, 0, 39.95, .95, 2.15, .05, '#ecece6');                     // puerta blanca porch
    for (let y = .35; y < 2.05; y += .22) bx(g, -50.8, y, 39.99, .82, .03, .02, '#62686e');
    bx(g, -50.0, 0, 41.88, 2.4, .92, .22, TER);                            // murete bajo delantero
    for (const y of [1.06, 1.24]) bx(g, -50.0, y, 41.88, 2.35, .03, .03, '#f0efea');   // baranda horizontal blanca
    bx(g, -51.95, 0, 41.88, .48, 1.05, .24, TER);                          // pilarcito junto al paso
    flat.rect(-52.2, 39.9, -48.8, 42.0, .10, '#c6bfb2');
    // Cuerpo oeste con franjas horizontales terracota/crema (x = -56.0 .. -52.2, z = 28.0 .. 42.0)
    bx(g, -54.1, 0, 35.0, 3.8, 3.78, 14.0, CRM);
    bx(g, -54.1, 0, 42.02, 3.8, 1.15, .05, TER2);                          // zócalo terracota
    bx(g, -54.1, 2.95, 42.02, 3.8, .48, .05, TER2);                        // banda superior terracota
    bx(g, -54.1, 2.42, 42.03, 3.8, .12, .06, TER2);                        // moldura bajo banda
    bx(g, -54.1, 1.15, 42.03, 1.56, 1.18, .06, '#5c4234');                 // ventana postigos marrón oscuro
    for (let y = 1.24; y < 2.28; y += .11) bx(g, -54.1, y, 42.07, 1.46, .025, .015, '#463026');
    for (let y = 1.20; y < 2.30; y += .18) {                               // franjas horizontales art-decó
      bx(g, -55.44, y, 42.03, 1.12, .085, .04, TER2);
      bx(g, -52.76, y, 42.03, 1.12, .085, .04, TER2);
    }
    // Cesto de basura de madera pintada en la vereda (sv_03)
    { const cb = group(-51.2, 44.5, .25);
      for (const [px, pz] of [[-.32, -.22], [.32, -.22], [-.32, .22], [.32, .22]]) bx(cb, px, 0, pz, .05, .82, .05, '#d6d4cc');
      for (let y = .25; y <= .74; y += .14) { bx(cb, 0, y, .23, .72, .08, .03, '#e2e0d8'); bx(cb, 0, y, -.23, .72, .08, .03, '#e2e0d8'); bx(cb, .34, y, 0, .03, .08, .48, '#e2e0d8'); bx(cb, -.34, y, 0, .03, .08, .48, '#e2e0d8'); } }
    addCol(-56.0, 28.0, -43.0, 42.0);
    mapRects.push([-56.0, 28.0, -43.0, 42.0, TER]);
  }

  // L3) Localcito blanco/verde con persiana + galpón largo ladrillo grisáceo con portón blanco (x = -69.5 .. -56.0, w = 13.5 m, sv_04 & sv_05)
  { const WH = '#e6e4dc', GRN = '#4a7058', BRK = '#b8ada0';
    // Localcito este (x = -60.8 .. -56.0)
    bx(g, -58.4, 0, 35.0, 4.8, 3.85, 14.0, WH);
    bx(g, -58.4, 0, 42.03, 4.8, .34, .05, GRN);                            // zócalo verde
    bx(g, -58.4, 2.52, 42.12, 4.8, .20, .24, '#5a7a64');                   // cenefa verde saliente
    bx(g, -58.4, 2.72, 42.02, 4.8, 1.15, .06, '#8f998a');                  // frente inclinado/manchado verde-gris
    bx(g, -56.16, 0, 42.04, .32, 4.25, .14, '#c4c2ba');                    // pilastra derecha alta
    bx(g, -58.0, .85, 42.04, 2.55, 1.52, .05, '#e8e6de');                  // persiana enrollable blanca
    enrollar(g, -58.0, .88, 42.06, 2.50, 1.46, '#ecebe4', '#c9c7be');
    bx(g, -58.0, .76, 42.06, 2.62, .10, .10, GRN);                         // alféizar verde
    bx(g, -60.0, 0, 42.04, .88, 2.15, .05, '#d8d8d0');                     // puerta izquierda con reja
    rejaV(g, -60.0, .04, 42.08, .82, 2.08, '#ecebe6', .11);
    // Galpón largo de ladrillo grisáceo (x = -69.5 .. -60.8)
    bx(g, -65.15, 0, 34.5, 8.7, 3.80, 15.0, BRK);
    bx(g, -65.15, 0, 42.02, 8.7, .75, .05, '#9d9386');                     // zócalo ladrillo/revoque
    bx(g, -65.15, .75, 42.04, 8.7, .12, .08, '#c7bfb2');                   // moldura horizontal baja
    for (let y = 1.05; y < 3.70; y += .22) bx(g, -65.15, y, 42.02, 8.65, .016, .01, '#9c9082');
    bx(g, -61.3, 2.05, 42.18, .68, .50, .32, '#e6e6e2');                   // equipo de aire
    // Gran portón blanco industrial (x = -69.0 .. -65.6)
    bx(g, -67.3, 0, 42.03, 3.65, 3.55, .06, '#dcd8ce');                    // marco revoque claro
    bx(g, -67.3, 0, 42.06, 3.15, 3.20, .04, '#ecebe6');                    // hoja blanca
    bx(g, -68.1, 0, 42.09, .95, 2.05, .02, '#dfe0da');                     // puertita peatonal recortada
    addCol(-69.5, 27.0, -56.0, 42.0);
    mapRects.push([-69.5, 27.0, -56.0, 42.0, BRK]);
  }

  // L4) Casona histórica italiana con balaustrada y depósito de cajones (x = -79.0 .. -69.5, w = 9.5 m, sv_05 & sv_06)
  { const STU = '#cfc5b0', COR = '#b5ab96', DRK = '#2b241d';
    bx(g, -74.25, 0, 34.5, 9.5, 4.05, 15.0, STU);
    bx(g, -74.25, 0, 42.03, 9.5, .82, .06, '#b8ae99');                     // zócalo clásico
    bx(g, -74.25, 3.58, 42.08, 9.55, .24, .18, COR);                       // cornisa principal
    bx(g, -74.25, 3.85, 42.06, 9.55, .20, .14, STU);
    balaustrada(g, -78.9, -69.6, 4.05, 42.02, 3, COR, '#e0d8c6');          // balaustrada superior 3 tramos
    for (const px of [-78.82, -73.45, -69.72]) bx(g, px, 0, 42.06, .42, 3.80, .14, COR);   // pilastras
    // Tramo este: depósito con reja y cajones de madera adentro (x = -73.1 .. -70.1)
    bx(g, -71.6, 0, 42.02, 2.45, 2.52, .08, DRK);
    for (let k = 0; k < 6; k++) bx(g, -72.2 + (k % 3) * .60, .35 + Math.floor(k / 3) * .65, 42.05, .48, .50, .06, k % 2 ? '#b88c52' : '#9e743e');   // cajones apilados
    rejaV(g, -71.6, .04, 42.10, 2.40, 2.46, '#2f2e2b', .16);
    bx(g, -71.6, 2.86, 42.06, 1.95, .36, .08, COR);                        // friso decorativo
    // Tramo medio: puerta con cortina verde y banderola (x = -74.6)
    bx(g, -74.6, 0, 42.04, 1.38, 3.05, .07, COR);
    bx(g, -74.6, .04, 42.07, 1.12, 2.25, .04, '#8b8a74');                  // puerta madera
    bx(g, -74.88, .04, 42.11, .52, 2.05, .04, '#1b8a42');                  // cortina verde de tiras
    bx(g, -74.6, 2.35, 42.08, 1.12, .56, .04, '#6d7b82');                  // banderola superior
    // Tramo oeste: ventana alta con postigos celestes/amarillos (x = -77.1)
    bx(g, -77.1, .78, 42.04, 1.50, 2.38, .07, COR);
    bx(g, -77.1, .85, 42.08, 1.24, 1.90, .04, '#7e9aa8');
    bx(g, -77.1, 1.80, 42.11, 1.24, .05, .02, '#c8a64e');
    bx(g, -77.1, .85, 42.11, .05, 1.90, .02, '#c8a64e');
    addCol(-79.0, 27.0, -69.5, 42.0);
    mapRects.push([-79.0, 27.0, -69.5, 42.0, STU]);
  }

  // L5) Casa de 2 plantas de ladrillo visto con balcón (x = -85.2 .. -79.0, w = 6.2 m — proporción real sv_07!)
  { const BR = '#9e4c3a', SL = '#d6d2c8', AL = '#e6e8ea';
    bx(g, -82.1, 0, 35.2, 6.2, 5.75, 13.6, BR);
    bx(g, -82.1, 2.82, 42.04, 6.25, .24, .18, SL);                         // losa entrepiso
    bx(g, -82.1, 5.50, 42.04, 6.25, .24, .16, SL);                         // cornisa techo
    // Planta baja: puerta aluminio izquierda, ventana con reja al medio, puerta doble derecha + dintel blanco corrido
    bx(g, -82.1, 2.35, 42.03, 5.75, .47, .05, '#e8e5dc');                  // friso blanco sobre aberturas PB
    bx(g, -84.15, 0, 42.04, 1.05, 2.35, .05, AL);
    bx(g, -84.15, .05, 42.08, .86, 2.24, .03, '#4e5a64');
    rejaV(g, -84.15, .06, 42.10, .84, 2.20, '#dcded9', .15);
    bx(g, -82.35, .95, 42.04, 1.55, 1.32, .05, AL);
    rejaV(g, -82.35, .98, 42.08, 1.48, 1.26, '#dcded9', .13);
    bx(g, -80.25, 0, 42.04, 1.65, 2.35, .05, AL);
    rejaV(g, -80.25, .06, 42.08, 1.56, 2.24, '#dcded9', .16);
    // Planta alta: 2 amplios ventanales con persiana blanca + baranda de hierro oscura corrida
    for (const wx of [-83.45, -80.75]) enrollar(g, wx, 3.08, 42.04, 1.85, 2.22, '#ecebe6', '#c6c4bc');
    rejaV(g, -82.1, 3.06, 42.18, 6.1, .94, '#2d3136', .20);
    bx(g, -84.65, 3.12, 42.10, .62, .44, .26, '#e6e6e2');                  // equipo de aire en balcón
    addCol(-85.2, 28.4, -79.0, 42.0);
    mapRects.push([-85.2, 28.4, -79.0, 42.0, BR]);
  }

  // L6) ESQUINA La Rioja × Córdoba: comercio crema con faja terracota, ochava y toldos beige (x = -89.5..-85.2, z = 34.5..42.0, sv_08, sv_09, sv_10)
  { const CRM = '#ece6d8', TER = '#b55d42', PLI = '#b5aa98', TOL = '#b8a484', TOL2 = '#b28e7e';
    const foot = [[-85.2, 34.5], [-89.5, 34.5], [-89.5, 40.2], [-87.7, 42.0], [-85.2, 42.0]];
    extrudePoly(foot, 0, .55, PLI);
    extrudePoly(foot, .55, 2.30, CRM);
    extrudePoly(foot, 2.85, 1.12, TER);
    extrudePoly(foot, 3.97, .08, '#944a34');
    // Ventana y toldo sobre La Rioja (x = -87.7 .. -85.2, sv_08 & sv_09)
    bx(g, -86.45, .65, 42.03, 1.95, 1.65, .05, '#46525c');
    rejaV(g, -86.45, .68, 42.07, 1.90, 1.60, '#5a6066', .14);
    bx(g, -86.45, 2.52, 42.75, 2.35, .22, 1.45, TOL2, .38, 0);             // toldo inclinado sobre La Rioja
    // Ochava esquina con puerta y gran toldo beige envolvente (sv_09)
    { const og = group(-88.6, 41.1, -Math.PI / 4);
      bx(og, 0, 0, .04, 1.18, 2.25, .05, '#5a626a');
      bx(og, 0, 2.48, .85, 3.1, .22, 1.70, TOL, .32, 0);                   // toldo esquina
      bx(og, 0, 2.16, 1.66, 3.1, .26, .05, '#a69272'); }                   // faldón frontal toldo
    // Frente sobre Córdoba (z = 34.5 .. 40.2, sv_09 & sv_10)
    { const cg = group(XC, 37.35, -Math.PI / 2);
      bx(cg, .2, .68, .04, 3.6, 1.60, .05, '#48545e');
      rejaV(cg, .2, .70, .08, 3.55, 1.56, '#555c62', .14);
      bx(cg, .2, 2.48, .78, 4.6, .22, 1.55, TOL, .34, 0);                  // toldo beige Córdoba
      bx(cg, .2, 2.16, 1.52, 4.6, .26, .05, '#a69272');
      bx(cg, -2.2, 3.12, .22, .65, .48, .32, '#e8e7e2'); }                 // aire acondicionado alto
    // Cartel nomenclador de calle en esquina La Rioja × Córdoba (sv_09)
    { const sg = group(-91.6, 43.2);
      poleIn(sg, [0, 0, 0], [0, 2.75, 0], .045, '#3b4046');
      signIn(sg, 'La Rioja', 0, 2.50, .025, 1.0, .22, '#1f3a8a', '#ffffff', 0);
      signIn(sg, 'La Rioja', 0, 2.50, -.025, 1.0, .22, '#1f3a8a', '#ffffff', Math.PI);
      signIn(sg, 'Córdoba', .025, 2.24, 0, 1.0, .22, '#1f3a8a', '#ffffff', Math.PI / 2);
      signIn(sg, 'Córdoba', -.025, 2.24, 0, 1.0, .22, '#1f3a8a', '#ffffff', -Math.PI / 2); }
    addCol(-89.5, 34.5, -85.2, 42.0);
    mapRects.push([-89.5, 34.5, -85.2, 42.0, TER]);
  }

  // =========================================================================
  // 2) CÓRDOBA LADO ESTE (x = -89.5, de sur z = 34.5 hacia norte z = -19.5)
  //    Grupos con ry = -Math.PI / 2 -> local +z = calle (-x), local +x = sur (+z)
  // =========================================================================

  // C1) Casona italiana antigua con balaustrada sobre Córdoba (z = 23.5 .. 34.5, w = 11.0 m, sv_10)
  { const STU = '#dcd1b8', COR = '#bfb398', PLI = '#b59f88';
    const cg = group(XC, 29.0, -Math.PI / 2);                              // local x = -5.5..5.5 (+x = sur)
    bx(cg, 0, 0, -6.5, 11.0, 4.10, 13.0, STU);
    bx(cg, 0, 0, .04, 11.0, .72, .06, PLI);                                // zócalo ocre/piedra
    bx(cg, 0, 3.62, .08, 11.05, .24, .18, COR);                            // cornisa
    balaustrada(cg, -5.4, 5.4, 4.10, .02, 3, COR, '#e8dfc9');              // balaustrada 3 tramos
    for (const px of [-5.25, -1.65, 1.65, 5.25]) bx(cg, px, 0, .06, .42, 3.85, .14, COR);
    // Puerta central verde-gris oscura
    bx(cg, 0, 0, .04, 1.48, 3.05, .07, COR);
    bx(cg, 0, .04, .08, 1.22, 2.88, .04, '#59635a');
    bx(cg, 0, 2.38, .10, 1.18, .48, .02, '#41525a');                       // banderola
    // 2 ventanas altas con rejas trabajadas y frontis
    for (const wx of [-3.45, 3.45]) {
      bx(cg, wx, .78, .04, 1.56, 2.42, .07, COR);
      bx(cg, wx, .86, .08, 1.32, 2.22, .04, '#363d42');
      rejaV(cg, wx, .88, .11, 1.28, 2.18, '#232528', .14);
      bx(cg, wx, 3.22, .08, 1.85, .14, .14, COR);
    }
    addCol(XC, 23.5, XC + 13.0, 34.5);
    mapRects.push([XC, 23.5, XC + 13.0, 34.5, STU]);
  }

  // C2) Antiguo edificio abandonado "MASSEY HARRIS" (letras 3D + ventanas rotas) / "VERDULERÍA SIGLO XXI" (z = 13.5 .. 23.5, w = 10.0 m, sv_11)
  { const PCH = '#d6bc98', GRY = '#b4b0a5', WH = '#d8d5cc', DRK = '#191a1c';
    const cg = group(XC, 18.5, -Math.PI / 2);                              // local x = -5..5
    bx(cg, 0, 0, -6.5, 10.0, 3.15, 13.0, PCH);                             // planta baja envejecida
    // Planta alta con huecos reales para ventanas rotas (cuerpo trasero + pilares + dintel)
    bx(cg, 0, 3.15, -6.9, 10.0, 2.35, 12.2, GRY);                          // bloque trasero (z = -13..-0.8)
    bx(cg, 0, 3.15, -.40, 10.0, .70, .80, GRY);                            // antepecho bajo ventanas (y = 3.15..3.85)
    bx(cg, 0, 5.10, -.40, 10.0, .42, .80, '#9a968c');                      // dintel / parapeto manchado (y = 5.10..5.52)
    bx(cg, -4.50, 3.85, -.40, 1.00, 1.25, .80, GRY);                       // pilar izq PA
    bx(cg, -.10, 3.85, -.40, 1.15, 1.25, .80, GRY);                        // pilar central PA
    bx(cg, 4.40, 3.85, -.40, 1.20, 1.25, .80, GRY);                        // pilar der PA
    // Interior oscuro visible a través de los vidrios rotos + vigas de madera viejas
    bx(cg, 0, 3.85, -.78, 8.6, 1.25, .04, DRK);
    for (const bx2 of [-3.1, -1.6, 1.2, 2.7]) bx(cg, bx2, 3.88, -.52, .12, 1.18, .12, '#4a3525');
    // Manchas de humedad, revoque descascarado y suciedad en toda la fachada (sv_11!)
    bx(cg, 0, 0, .04, 10.0, .52, .06, '#8c8376');                          // zócalo muy gastado y manchado
    bx(cg, -4.3, .52, .03, 1.3, 2.10, .04, WH);
    bx(cg, 0, .52, .03, 1.1, 2.10, .04, WH);
    bx(cg, 4.3, .52, .03, 1.3, 2.10, .04, WH);
    for (const [sx, sy, sw, sh, sc] of [
      [-4.2, 5.05, 1.4, .42, '#7d7a72'], [-2.1, 5.12, 2.4, .36, '#87847b'], [1.5, 5.08, 2.8, .40, '#78766e'], [4.0, 5.14, 1.7, .35, '#8a877d'],
      [-4.4, 4.10, .55, .95, '#969288'], [-.15, 4.15, .65, .85, '#8c897f'], [4.35, 3.95, .70, 1.05, '#928f85'],
      [-3.5, 3.22, 1.2, .55, '#8c887e'], [.4, 3.24, 1.6, .50, '#969288'], [3.2, 3.20, 1.5, .58, '#858278'],
      [-4.2, .55, .85, .55, '#a89f90'], [-.05, .60, .75, .48, '#a09788'], [4.25, .58, .80, .62, '#9c9384'],
    ]) bx(cg, sx, sy, .045, sw, sh, .016, sc);
    // 2 persianas enrollables viejas con manchas de óxido + 2 carteles celestes gastados
    enrollar(cg, -2.15, .50, .05, 2.75, 2.12, '#cfc4b4', '#9e9282');
    enrollar(cg, 2.15, .50, .05, 2.75, 2.12, '#cfc4b4', '#9e9282');
    for (const [rx, ry, rw, rh] of [[-2.9, .62, .85, .55], [-1.5, 1.15, .75, .48], [1.4, .68, .95, .52], [2.8, 1.42, .65, .42]]) {
      bx(cg, rx, ry, .09, rw, rh, .012, '#8f6242');                        // manchas de óxido en persianas
    }
    signCanvas(cg, 'VERDULERÍA', -2.15, 2.86, .08, 2.35, .34, '#88b0c0', '#1d3646', 0, 'bold 48px Arial');
    signCanvas(cg, 'SIGLO XXI', 2.15, 2.86, .08, 2.35, .34, '#88b0c0', '#1d3646', 0, 'bold 50px Arial');
    // Marquesina envejecida + LETRAS 3D EXTRUIDAS "MASSEY HARRIS" apoyadas sobre la cornisa (sv_11!)
    bx(cg, 0, 3.12, .22, 10.1, .16, .48, '#aba495');
    { const L3D = '#e2dfd6', d = .085, h = .44, t = .085, y0 = 3.29, z0 = .09;
      const bar = (x, y, w, hh, rz = 0) => bx(cg, x, y, z0, w, hh, d, L3D, 0, rz);
      const glyph = (ch, cx) => {
        if (ch === 'M') { bar(cx - .20, y0, t, h); bar(cx + .20, y0, t, h); bar(cx - .09, y0 + .14, t, .28, -.42); bar(cx + .09, y0 + .14, t, .28, .42); }
        else if (ch === 'A') { bar(cx - .15, y0, t, h, -.22); bar(cx + .15, y0, t, h, .22); bar(cx, y0 + .14, .26, t); }
        else if (ch === 'S') { bar(cx, y0 + h - t, .34, t); bar(cx, y0 + h * .46, .34, t); bar(cx, y0, .34, t); bar(cx - .13, y0 + h * .48, t, h * .50); bar(cx + .13, y0, t, h * .50); }
        else if (ch === 'E') { bar(cx - .14, y0, t, h); bar(cx, y0 + h - t, .34, t); bar(cx - .03, y0 + h * .46, .28, t); bar(cx, y0, .34, t); }
        else if (ch === 'Y') { bar(cx, y0, t, h * .52); bar(cx - .11, y0 + h * .44, t, .26, .45); bar(cx + .11, y0 + h * .44, t, .26, -.45); }
        else if (ch === 'H') { bar(cx - .16, y0, t, h); bar(cx + .16, y0, t, h); bar(cx, y0 + h * .46, .34, t); }
        else if (ch === 'R') { bar(cx - .15, y0, t, h); bar(cx, y0 + h - t, .32, t); bar(cx, y0 + h * .48, .32, t); bar(cx + .13, y0 + h * .48, t, h * .50); bar(cx + .07, y0, t, h * .52, -.38); }
        else if (ch === 'I') { bar(cx, y0, t, h); bar(cx, y0 + h - t, .22, t); bar(cx, y0, .22, t); }
      };
      const word = 'MASSEY HARRIS';
      let curX = -4.05;
      for (const ch of word) {
        if (ch === ' ') { curX += .52; continue; }
        glyph(ch, curX);
        curX += (ch === 'M' ? .72 : ch === 'I' ? .46 : .62);
      }
    }
    // 2 ventanales industriales ROTOS en planta alta: marcos oxidados + vidrios astillados en puntas alrededor de agujeros negros (sv_11!)
    const shardMat = lam({ color: '#4c5b63', side: THREE.DoubleSide });
    const addShard = (wx, wy, pts) => {
      const sh = new THREE.Shape();
      sh.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
      sh.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), shardMat);
      m.position.set(wx, wy, -.04); cg.add(m);
    };
    for (const [wx, w] of [[-2.35, 3.30], [2.15, 3.30]]) {
      // Marco y barrotes metálicos oxidados
      bx(cg, wx, 3.85, -.02, w, .06, .08, '#4f463d');
      bx(cg, wx, 5.04, -.02, w, .06, .08, '#4f463d');
      for (let k = -2; k <= 2; k++) bx(cg, wx + k * (w / 4), 3.85, -.02, .045, 1.25, .06, '#4f463d');
      bx(cg, wx, 4.46, -.02, w, .04, .06, '#4f463d');
      // Vidrios rotos con puntas irregulares dejando huecos negros abiertos
      addShard(wx - w / 2, 3.85, [[0, 0], [1.15, 0], [.55, .42], [.92, .72], [0, 1.22]]);
      addShard(wx - .2, 3.85, [[0, 1.22], [.75, 1.22], [.48, .70], [.18, .92]]);
      addShard(wx + w / 2, 3.85, [[0, 0], [-1.05, 0], [-.38, .35], [-.72, .85], [0, 1.22]]);
      addShard(wx + .15, 3.85, [[0, 0], [.62, 0], [.25, .48]]);
    }
    bx(cg, 0, 5.48, .05, 10.05, .14, .14, '#8d8a80');
    addCol(XC, 13.5, XC + 13.0, 23.5);
    mapRects.push([XC, 13.5, XC + 13.0, 23.5, GRY]);
    mapLabels.push([XC + 5, 18.5, 'Massey Harris / Siglo XXI']);
  }

  // C3) Viejo galpón industrial de ladrillo con frente parabólico curvo y portón de chapa (z = -1.5 .. 13.5, w = 15.0 m, sv_12)
  { const BR = '#9b6b52', BR2 = '#865842', LIN = '#c9bda4';
    const cg = group(XC, 6.0, -Math.PI / 2);                               // local x = -7.5..7.5 (+x = sur)
    // Ala sur plana (local x = -1.5 .. 7.5, w = 9.0 m, h = 4.95 m)
    bx(cg, 3.0, 0, -7.5, 9.0, 4.95, 15.0, BR);
    for (let y = .4; y < 4.8; y += .32) bx(cg, 3.0, y, .02, 8.95, .02, .01, BR2);
    for (const wx of [.75, 5.15]) {
      bx(cg, wx, 1.05, .04, 2.35, 2.10, .06, '#3c4544');                   // ventanal industrial hierro
      for (let k = -2; k <= 2; k++) bx(cg, wx + k * .44, 1.05, .08, .035, 2.10, .02, '#626660');
      for (let y = 1.45; y < 3.05; y += .38) bx(cg, wx, y, .08, 2.35, .035, .02, '#626660');
      bx(cg, wx, 3.16, .08, 2.65, .22, .12, LIN);                          // dintel hormigón
    }
    bx(cg, 5.15, 3.75, .04, 1.75, .82, .06, '#343a3e');                    // ventana alta chica
    bx(cg, 5.15, 3.72, .08, 1.85, .08, .10, LIN);
    // Ala norte con frente parabólico curvo (local x = -7.5 .. -1.5, w = 6.0 m)
    { const sh = new THREE.Shape();
      sh.moveTo(-7.5, 0); sh.lineTo(-1.5, 0); sh.lineTo(-1.5, 4.45);
      sh.quadraticCurveTo(-4.5, 6.85, -7.5, 4.45); sh.lineTo(-7.5, 0);
      const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 15.0, bevelEnabled: false, curveSegments: 16 }), lam({ color: BR }));
      gm.position.set(0, 0, -15.0); gm.castShadow = gm.receiveShadow = true; cg.add(gm); }
    // Enorme portón de chapa acanalada bicolor + puerta peatonal (local x = -4.6)
    bx(cg, -4.6, 0, .05, 4.75, 3.85, .06, '#5c5850');
    bx(cg, -4.6, 2.68, .09, 4.65, 1.12, .04, '#aba88b');                   // banda superior chapa beige-verdosa
    bx(cg, -4.6, 0, .09, 4.65, 2.68, .04, '#838f96');                      // cuerpo chapa gris-azulada
    for (let x = -6.82; x <= -2.38; x += .22) bx(cg, x, .04, .12, .045, 3.76, .02, '#6d777d');
    bx(cg, -4.45, 0, .14, .88, 1.92, .04, '#242a30');                      // puerta peatonal recortada
    addCol(XC, -1.5, XC + 15.0, 13.5);
    mapRects.push([XC, -1.5, XC + 15.0, 13.5, BR]);
  }

  // C4) Terreno baldío / corralón con alambre, pórtico oxidado, chatarra y 2 palmeras (z = -11.5 .. -1.5, w = 10.0 m, sv_13)
  { const OX = '#7e553b';
    const cg = group(XC, -6.5, -Math.PI / 2);                              // local x = -5..5
    // Cerco frontal de alambre tejido / reja oxidada (local z = 0)
    for (let x = -4.9; x <= 4.9; x += 1.6) poleIn(cg, [x, 0, 0], [x, 1.72, 0], .035, OX);
    for (const y of [.45, 1.05, 1.65]) bx(cg, 0, y, 0, 9.9, .03, .03, OX);
    rejaV(cg, 0, .08, 0, 9.8, 1.58, '#6e6456', .24);
    poleIn(cg, [-2.8, 0, .25], [-2.8, 4.6, .25], .065, '#6e462d');         // poste de hierro oxidado al frente
    // Pórtico / aparejo metálico oxidado junto al galpón (local x = 2.6 .. 4.6)
    poleIn(cg, [2.6, 0, -2.2], [2.6, 3.6, -2.2], .08, OX);
    poleIn(cg, [4.6, 0, -2.2], [4.6, 3.6, -2.2], .08, OX);
    bx(cg, 3.6, 3.55, -2.2, 2.2, .16, .16, OX);
    // Tambores oxidados y chatarra en el pastizal
    for (const [tx, tz, col] of [[.2, -2.4, '#5a6066'], [.85, -2.5, '#7a4a36'], [-1.8, -2.0, '#804d32']]) cylIn(cg, tx, .42, tz, .28, .84, col);
    bx(cg, -1.0, 0, -3.2, 1.5, .45, 1.0, '#7c5c44', .1, .15);
    bx(cg, 2.0, 0, -3.4, 1.6, .65, 1.1, '#58827a');
    for (let k = 0; k < 8; k++) addBush(XC + 2.2 + (k % 4) * 2.2, -10.5 + Math.floor(k / 4) * 5.0 + (k % 3) * 1.1, .75 + (k % 3) * .2, 0);
    // 2 palmeras altas características al fondo del baldío (sv_13 & sv_14!)
    for (const [px, pz, h] of [[-78.0, -7.8, 6.8], [-77.5, -2.4, 7.6]]) {
      palmTrunks.add(px, 0, pz, .38, h, .38, 0, '#7a684a');
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(px + Math.cos(a) * 1.4, h + .28 - (k % 2) * .22, pz + Math.sin(a) * 1.4, 1.75, .20, .38, -a, '#487630'); }
    }
    addCol(XC - .15, -11.5, XC + .15, -1.5);
  }

  // C5) Casa blanca retirada con tapialito bajo curvo, borde terracota, cochera cubierta con estrella, auto y cesto (z = -19.5 .. -11.5, w = 8.0 m, sv_14_zoom!)
  { const WH = '#ecebe6', GRY = '#c4c0b8', TER = '#b25034', TER2 = '#99422a';
    const cg = group(XC, -15.5, -Math.PI / 2);                             // local x = -4.0..4.0 (+x = sur, -x = norte -> empalma con z = -19.5!)
    // Tapialito delantero con extremos curvos cóncavos reales (Shape + ExtrudeGeometry!) + zócalo terracota
    { const sh = new THREE.Shape();
      sh.moveTo(-.40, .24); sh.lineTo(4.0, .24); sh.lineTo(4.0, 1.24);
      sh.lineTo(3.68, 1.24); sh.quadraticCurveTo(3.48, .86, 3.05, .86);
      sh.lineTo(.45, .86); sh.quadraticCurveTo(.02, .86, -.16, 1.24);
      sh.lineTo(-.40, 1.24); sh.closePath();
      const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: false, curveSegments: 12 }), lam({ color: GRY }));
      wm.position.set(0, 0, -.20); wm.castShadow = wm.receiveShadow = true; cg.add(wm); }
    bx(cg, 1.80, 0, -.09, 4.42, .24, .24, TER);                            // zócalo terracota del tapialito
    bx(cg, 1.80, .86, -.09, 2.70, .045, .25, TER2);                        // guarda fina superior
    bx(cg, 3.90, 0, -2.2, .22, .24, 4.2, TER);                             // zócalo lateral sur
    bx(cg, 3.90, .24, -2.2, .22, .92, 4.2, WH);                            // tapial blanco lateral cerrando contra C4
    // Jardincito delantero con arbustos y borde terracota
    flat.rect(XC + .2, -15.9, XC + 4.2, -11.6, .09, '#5f873a');
    for (const [bx2, bz2, bs] of [[.8, -1.6, .42], [2.4, -2.0, .48], [3.3, -1.5, .36]]) addBush(XC + (-bz2), -15.5 + bx2, bs, 0);
    // Cochera cubierta al norte (local x = -4.0 .. -.4, empalma con la pared blanca de z = -19.5!)
    bx(cg, -1.2, 2.72, -3.4, 5.65, .24, 6.8, '#d4d0c6');                   // losa plana corrida sobre cochera y galería
    bx(cg, -1.2, 2.94, -.02, 5.65, .07, .12, '#b4b0a6');                   // frente gastado losa
    bx(cg, -.68, 0, -1.8, .36, .34, .36, TER);                             // base terracota pilar cochera
    bx(cg, -.68, .34, -1.8, .36, 2.38, .36, WH);                           // pilar grueso blanco
    bx(cg, -2.35, 0, -6.75, 3.35, 2.74, .24, '#244226');                   // pared/portón verde oscuro al fondo de cochera
    // Estrella pintada en el fondo verde de la cochera (detalle real sv_14_zoom!)
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - Math.PI / 2;
      bx(cg, -2.35 + Math.cos(a) * .28, 1.75 + Math.sin(a) * .28, -6.60, .46, .05, .02, '#4a7048', 0, a + .62);
    }
    // Sedán gris-azulado estacionado adentro de la cochera (libre de la vereda!)
    { const sc = makeCar(0x4b5563); sc.g.position.set(XC + 4.3, .10, -17.85); sc.g.rotation.y = -Math.PI / 2; }
    // Chimenea / conducto de mampostería sobre el techo izquierdo junto al lindero norte (sv_14_zoom)
    bx(cg, -3.55, 2.96, -3.2, .52, 1.15, .52, '#cfc9bc');
    cylIn(cg, -3.55, 4.22, -3.2, .14, .28, '#a6a8ac');
    // Cuerpo de la casa blanca retirada (local z = -4.2 .. -12.5)
    bx(cg, 0, 0, -8.4, 8.0, 3.18, 8.4, WH);
    bx(cg, 1.8, 0, -4.18, 4.4, .34, .06, TER);                             // zócalo terracota casa
    bx(cg, .65, .04, -4.16, 1.45, 2.20, .05, '#dcdad2');                   // marco ventanal galería
    bx(cg, .65, .10, -4.13, 1.25, 2.08, .03, '#46525c');                   // vidrio galería
    bx(cg, 2.55, .78, -4.16, 1.55, 1.38, .05, '#dcdad2');                  // ventana frente jardín
    bx(cg, 2.55, .84, -4.13, 1.38, 1.24, .03, '#46525c');
    rejaV(cg, 2.55, .84, -4.10, 1.36, 1.22, '#ecebe6', .14);
    flat.rect(XC, -19.5, XC + 6.8, -15.9, .10, '#c8c3b8');                 // piso cemento cochera
    // Cesto de basura negro de malla metálica sobre 2 patitas en la vereda (sv_14_zoom!)
    { const bk = group(XC - 2.35, -12.4);
      for (const pz of [-.24, .24]) poleIn(bk, [0, 0, pz], [0, .58, pz], .02, '#222426');
      bx(bk, 0, .58, 0, .52, .42, .68, '#2b2e32');
      bx(bk, 0, .62, 0, .44, .36, .60, '#5a5c5e'); }
    addCol(XC, -19.5, XC + 12.5, -11.5);
    mapRects.push([XC, -19.5, XC + 12.5, -11.5, WH]);
  }

  // =========================================================================
  // 3) INTERIOR DETALLADO DEL CORAZÓN DE LA MANZANA (según foto satelital + plano de lotes a..p)
  //    · Pileta en L y parque verde esquina Av. Centenario × La Rioja
  //    · Techo corrugado óxido + techo terracota naranja detrás de L3
  //    · Extensión profunda del galpón C3 (techo parabólico plateado + nave óxido)
  //    · Medianeras completas de los lotes a..p, quincho/galponcitos y pulmón arbolado central
  // =========================================================================
  const med = (x0, z0, x1, z1, h = 2.35, col = '#c9c2b4') => {
    bx(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, col);
    addCol(x0, z0, x1, z1);
  };
  // Medianeras perimetrales internas según plano de lotes (a..f norte, g..h este, i..n sur, o..p oeste)
  med(-76.5, -19.6, -76.26, 27.2, 2.35, '#c4bdb0');                        // fondo lotes Córdoba vs interior
  med(-56.1, -25.6, -55.86, 28.1, 2.30, '#ccc5b8');                        // eje divisorio central N-S
  med(-43.1, 13.4, -42.86, 28.0, 2.25, '#c8c1b4');                         // cierre entre L1/L2 y patio esquina
  med(-76.5, -1.6, -43.0, -1.36, 2.35, '#b8a898');                         // medianera norte galpón C3
  med(-76.5, 13.4, -26.5, 13.64, 2.30, '#c8c1b4');                         // medianera entre corazón norte y sur
  med(-76.5, 26.8, -37.0, 27.04, 2.30, '#c6bfb2');                         // fondo lotes La Rioja
  med(-37.2, 13.4, -36.96, 26.8, 2.25, '#c9c2b4');                         // cierre oeste del gran patio de la pileta
  // Divisiones secundarias entre fondos de lotes de Dr. Brunet (a..f) y Av. Centenario (g, h)
  med(-65.1, -25.6, -64.86, -1.5, 2.20, '#c6bfb2');
  med(-44.1, -25.6, -43.86, 13.5, 2.20, '#c6bfb2');
  med(-44.0, -13.1, -26.5, -12.86, 2.25, '#c8c1b4');

  // 3A) Gran parque verde + PILETA EN L + quincho detrás de la esquina Av. Centenario × La Rioja (satélite!)
  flat.rect(-36.9, 13.7, -14.2, 41.6, .072, '#5c883b');
  flat.rect(-35.2, 23.2, -25.8, 30.8, .085, '#ddd7c9');                    // solárium / borde perimetral pileta
  // Pileta en L (cuerpo principal + brazo lateral, agua turquesa y bordes blancos sin Z-fighting)
  bx(g, -30.6, .085, 25.8, 7.6, .05, 3.2, '#f2f0ea');                      // borde superior L
  bx(g, -30.6, .125, 25.8, 7.0, .03, 2.6, '#2fa8b8');                      // agua brazo largo
  bx(g, -28.4, .085, 28.4, 3.2, .05, 2.6, '#f2f0ea');                      // borde brazo corto
  bx(g, -28.4, .125, 28.4, 2.6, .03, 2.2, '#2fa8b8');                      // agua brazo corto
  // Quincho / vestuario blanco junto a la esquina Av. Centenario (satélite!)
  bx(g, -18.5, 0, 31.2, 4.4, 2.85, 5.2, '#e8e5dc');
  bx(g, -18.5, 2.85, 31.2, 4.6, .12, 5.4, '#c4bdb0');
  addCol(-20.7, 28.6, -16.3, 33.8);
  mapRects.push([-20.7, 28.6, -16.3, 33.8, '#e8e5dc']);
  // Galpón gris de patio detrás de los locales de Av. Centenario (x = -33..-24, z = 14..22)
  bx(g, -29.2, 0, 18.2, 7.4, 3.15, 7.6, '#cbc6bc');
  bx(g, -29.2, 3.15, 18.2, 7.5, .14, 7.7, '#9e998e');
  addCol(-32.9, 14.4, -25.5, 22.0);
  mapRects.push([-32.9, 14.4, -25.5, 22.0, '#cbc6bc']);

  // 3B) Nave trasera del galpón C3 (techo parabólico plateado + nave óxido, extendiéndose hasta x = -65, satélite!)
  { const cg3 = group(XC + 15.0, 6.0, -Math.PI / 2);                       // continuación hacia el este (+x mundo = -z local)
    // Nave sur óxido (z = 4.5 .. 13.5, x = -74.5 .. -65.5)
    bx(cg3, 3.0, 0, -4.5, 9.0, 4.75, 9.0, '#96664e');
    bx(cg3, 3.0, 4.76, -4.5, 9.1, .16, 9.1, '#7c4c3a');                    // techo chapa oxidada
    // Nave norte parabólica plateada (z = -1.5 .. 4.5, x = -74.5 .. -65.5)
    const sh = new THREE.Shape();
    sh.moveTo(-7.5, 0); sh.lineTo(-1.5, 0); sh.lineTo(-1.5, 4.45);
    sh.quadraticCurveTo(-4.5, 6.75, -7.5, 4.45); sh.lineTo(-7.5, 0);
    const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 9.2, bevelEnabled: false, curveSegments: 14 }), lam({ color: '#b8bec2' }));
    gm.position.set(0, 0, -9.2); gm.castShadow = gm.receiveShadow = true; cg3.add(gm);
    addCol(-74.5, -1.5, -65.3, 13.5);
    mapRects.push([-74.5, -1.5, -65.3, 13.5, '#b8bec2']);
  }

  // 3C) Galpón trasero de techo terracota-naranja brillante detrás de L3 (x = -67..-56.5, z = 14..26.5, satélite!)
  bx(g, -61.8, 0, 20.2, 10.4, 3.35, 11.6, '#d6cfc4');
  bx(g, -61.8, 3.36, 20.2, 10.5, .18, 11.7, '#d47a58');                    // techo naranja-terracota característico
  addCol(-67.0, 14.4, -56.6, 26.0);
  mapRects.push([-67.0, 14.4, -56.6, 26.0, '#d47a58']);
  // Techos de chapa oxidada sobre L3 y C2 vistos desde arriba (satélite!)
  bx(g, -65.15, 3.82, 34.5, 8.6, .14, 14.8, '#885644');                    // techo chapa oxidada L3
  bx(g, -83.0, 5.52, 18.5, 12.8, .12, 9.8, '#7e5242');                     // techo oxidado C2 Massey Harris

  // 3D) Galponcito / lavadero trasero detrás de S2-S3 y patio con baldosas (x = -55..-44, z = -19..-13)
  bx(g, -49.5, 0, -16.5, 8.2, 2.75, 4.8, '#dcd8ce');
  bx(g, -49.5, 2.76, -16.5, 8.3, .12, 4.9, '#b5b8bc');
  addCol(-53.6, -18.9, -45.4, -14.1);
  mapRects.push([-53.6, -18.9, -45.4, -14.1, '#dcd8ce']);

  // 3E) Pulmón arbolado central de la manzana (arboleda tupida real de la foto satelital!)
  const intCols = ['#2f5824', '#3d6b2c', '#4a7a34', '#2a4d20'];
  for (const [tx, tz, sc, k] of [
    [-68.0, -14.0, 1.35, 1], [-61.5, -10.5, 1.45, 2], [-56.0, -7.5, 1.30, 3],
    [-62.5, -2.5, 1.25, 4], [-59.0, 5.5, 1.50, 5], [-52.5, 8.5, 1.45, 6],
    [-47.5, 4.0, 1.30, 7], [-50.5, -2.5, 1.20, 8], [-44.5, -8.5, 1.15, 9],
    [-69.5, 20.5, 1.25, 10], [-74.5, 23.0, 1.15, 11], [-49.5, 21.5, 1.35, 12],
    [-44.0, 23.0, 1.15, 13], [-39.5, 16.5, 1.10, 14], [-22.5, 23.5, 1.05, 15],
  ]) {
    const th = 3.6 * sc, cr = 2.35 * sc;
    trunks.add(tx, 0, tz, .28 * sc, th, .28 * sc, 0, '#544638');
    crowns.add(tx, th + cr * .62, tz, cr, cr * .82, cr, k, intCols[k % intCols.length]);
    addCol(tx - .22 * sc, tz - .22 * sc, tx + .22 * sc, tz + .22 * sc);
  }
  // 2 palmeras internas detrás de L2 (visibles en el satélite al lado del techo naranja!)
  for (const [px, pz, h] of [[-52.0, 23.5, 6.4], [-47.8, 25.2, 5.8]]) {
    palmTrunks.add(px, 0, pz, .34, h, .34, 0, '#7a684a');
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; crowns.add(px + Math.cos(a) * 1.3, h + .26 - (k % 2) * .2, pz + Math.sin(a) * 1.3, 1.6, .18, .36, -a, '#487630'); }
  }

  // =========================================================================
  // 4) ARBOLADO REAL DE VEREDA Y POSTES (La Rioja norte & Córdoba este)
  // =========================================================================
  const addArb = (x, z, s, cols, k) => {
    const th = 3.1 * s, cr = 1.85 * s;
    trunks.add(x, 0, z, .25 * s, th, .25 * s, 0, '#5e4f3f');
    crowns.add(x, th + cr * .72, z, cr, cr * .88, cr, k, cols[k % cols.length]);
    addCol(x - .2 * s, z - .2 * s, x + .2 * s, z + .2 * s);
  };
  const VER = ['#4b7a30', '#5d8a3a', '#436e2b'];
  const OTO = ['#9a7842', '#826a3c', '#a88448'];
  // Árboles La Rioja norte (z = 44.6)
  for (const [ax, sc, cols, k] of [
    [-41.5, .85, OTO, 1], [-50.2, .92, OTO, 2], [-63.2, .84, OTO, 3],
    [-72.8, .75, OTO, 4], [-78.2, 1.05, VER, 5], [-82.5, 1.12, OTO, 6], [-87.4, .95, VER, 7]
  ]) addArb(ax, 44.6, sc, cols, k);
  // Árboles Córdoba este (x = -92.2)
  for (const [az, sc, cols, k] of [
    [35.8, 1.05, OTO, 11], [29.2, .72, OTO, 12], [23.8, 1.02, OTO, 13],
    [17.5, 1.08, OTO, 14], [4.2, 1.12, OTO, 15], [-4.8, 1.10, OTO, 16],
    [-10.2, .88, OTO, 17], [-14.2, .95, VER, 18], [-20.8, .90, OTO, 19]
  ]) addArb(-92.2, az, sc, cols, k);
  // Postes de luz en La Rioja y Córdoba
  for (const [px, pz, col] of [[-38.5, 43.9, '#7a756c'], [-60.8, 43.9, '#7a756c'], [-86.2, 43.9, '#b85a3a'], [-91.6, 28.2, '#7a756c'], [-91.6, -11.5, '#7a756c']]) {
    poles.add(px, 0, pz, .18, 7.6, .18, 0, col);
    addCol(px - .14, pz - .14, px + .14, pz + .14);
  }
}
}
