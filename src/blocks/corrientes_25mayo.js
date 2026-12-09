// Manzana Gran Av. 25 de Mayo / Corrientes / Buenos Aires / Av. 3 de Febrero (extremo SO)
// Modelada a mano a partir del mapa satelital y las 14 fotos de Street View de todos sus frentes:
// · Esquina Gran Av. 25 de Mayo y Corrientes: casa de techo verde a un agua, galería de chapa oxidada,
//   bandera argentina, mostrador/kiosco de madera con vitrina, chimenea, escalera, anexo trasero de ladrillo
//   con pila de ladrillos huecos, lona verde, tender y sauce detrás.
// · Casa del medio sobre Corrientes: frente blanco de techo plano, cortina verde, rejas frontales, chulengo y perrito.
// · Casa de la izquierda sobre Corrientes: porche central celeste con bicicleta, techo mixto (zinc/oxidado),
//   antena satelital, puente de hormigón sobre la zanja, auto sedán gris con llantas azules y obra abierta de ladrillo hueco rojo.
// · Esquina Corrientes y Buenos Aires: media sombra verde/turquesa, tapialito blanco con casita de chapa atrás,
//   portón marrón oxidado, cerco alto de cañas en la esquina, cartel nomenclador, entrada de tierra con huellas
//   sobre Buenos Aires, portón de tejido, palmera y SUV gris adentro.
// · Hacia Av. 3 de Febrero: palmera grande con agave en la base, corral de tierra marrón cercado con cobertizos/chiqueros
//   de chapa oxidada y tarimas, 3 árboles, chanchitos, bolsas/cajas y gran descampado de pastizal alto hasta la esquina
//   de Av. 25 de Mayo y Av. 3 de Febrero con su cartel nomenclador entre los yuyos.
export function buildCorrientes25Mayo(ctx) {
  const {
    THREE, group, bx, boxIn, cylIn, gableIn, poleIn, flat, lam, signIn, textTex, colLocal,
    addCol, addColOBB, addFloor, addTree, addPalm, addBush,
    trunks, crowns, poles, trims, bikeWheels, tallGrass, cacti,
    mapRects, mapLabels, plazaRects,
  } = ctx;

  // Excluir casas, patios y árboles aleatorios de autofill en toda la manzana (0, 12)
  plazaRects.push([-484, 541, -394, 631]);

  // RNG determinista propio (todos los jugadores ven exactamente el mismo pastizal/arbustos)
  let seed = 0x25a3c91f;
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
  // 1) SUELOS Y ZANJAS (todos por debajo de ROAD_Y = 0.015 → cero z-fighting)
  // =========================================================================
  // Base general de pasto de la manzana (hasta el borde de las 4 calles de tierra/ripio)
  flat.rect(-482.8, 542.2, -394.7, 630.3, -0.028, '#668b3f');
  // Zona verde de las casas sobre Corrientes y la esquina de Buenos Aires
  flat.rect(-479.8, 544.5, -397.8, 580.8, -0.021, '#5d843a');
  flat.rect(-478.5, 545.2, -444.0, 554.5, -0.017, '#798c4b');   // pasto más pisado delante de las 3 casas
  flat.rect(-444.0, 545.5, -427.5, 576.0, -0.017, '#648b3e');   // lote verde abierto entre casas y esquina
  flat.rect(-426.5, 550.5, -398.5, 579.5, -0.017, '#567c36');   // patio sombreado de la esquina Buenos Aires

  // Gran descampado / yuyal hacia Av. 3 de Febrero y Gran Av. 25 de Mayo (manchones secos y tierra)
  flat.rect(-479.5, 567.0, -428.0, 626.8, -0.020, '#788645');
  flat.rect(-475.5, 576.5, -428.5, 623.5, -0.015, '#86874d');
  flat.rect(-428.5, 614.5, -398.0, 626.8, -0.017, '#6f8942');   // esquina Buenos Aires / 3 de Febrero
  for (let k = 0; k < 26; k++) {
    const px = r(-475, -430), pz = r(577, 622);
    const pw = r(3.2, 8.5), pd = r(3.0, 7.5);
    flat.rect(px, pz, Math.min(-428.5, px + pw), Math.min(624.0, pz + pd), -0.011,
      pk(['#8f8158', '#7d744d', '#6d8240', '#968a62', '#707e43']));
  }

  // Corral de tierra marrón sobre el lado de Buenos Aires (z = 584.5..615.0)
  flat.rect(-428.0, 584.5, -400.0, 615.0, -0.012, '#6d553e');
  flat.rect(-422.5, 591.0, -403.0, 612.8, -0.008, '#5b4531');   // barro pisado en los chiqueros
  flat.rect(-415.0, 608.3, -410.6, 611.2, -0.004, '#475952');   // charco de agua en el corral

  // Zanjas perimetrales con pasto oscuro y agua estancada en Corrientes (cortadas en las entradas)
  const ditchX = (x0, x1, z0, z1, water = false) => {
    flat.rect(x0, z0, x1, z1, -0.009, '#4c6a2f');
    const zm = (z0 + z1) / 2;
    flat.rect(x0 + .2, zm - .5, x1 - .2, zm + .5, -0.005, '#3a5122');
    if (water) flat.rect(x0 + .5, zm - .3, x1 - .5, zm + .3, -0.001, '#3c585c');
  };
  ditchX(-479.5, -474.2, 542.5, 544.8, false);
  ditchX(-472.0, -455.5, 542.5, 544.8, true);
  ditchX(-450.2, -421.2, 542.5, 544.8, true);
  ditchX(-418.8, -399.0, 542.5, 544.8, true);
  flat.rect(-482.2, 545.5, -479.9, 626.0, -0.009, '#527033');   // zanja Gran Av. 25 de Mayo
  flat.rect(-479.0, 627.3, -398.5, 629.6, -0.009, '#527033');   // zanja Av. 3 de Febrero
  flat.rect(-397.7, 545.5, -395.3, 568.4, -0.009, '#527033');   // zanja Buenos Aires norte
  flat.rect(-397.7, 573.1, -395.3, 626.0, -0.009, '#527033');   // zanja Buenos Aires sur

  // Entrada de tierra con dos huellas sobre Buenos Aires (z = 568.5..573.0)
  flat.rect(-407.5, 568.5, -394.8, 573.0, -0.002, '#7b8048');
  flat.rect(-411.5, 569.2, -394.8, 570.1, 0.005, '#9d8766');
  flat.rect(-411.5, 571.4, -394.8, 572.3, 0.005, '#9d8766');

  // Helper simple para cercos de alambre (postes instanciados + hilos + colisión)
  const addWireFence = (pts, h = 1.28, step = 3.2, wires = [.36, .74, 1.12], withCol = true) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx2, bz2] = pts[i + 1];
      const L = Math.hypot(bx2 - ax, bz2 - az);
      if (L < .5) continue;
      const ry = Math.atan2(-(bz2 - az), bx2 - ax);
      const n = Math.max(1, Math.round(L / step));
      for (let k = 0; k <= n; k++) {
        if (i > 0 && k === 0) continue;
        const t = k / n, px = ax + (bx2 - ax) * t, pz = az + (bz2 - az) * t;
        const corner = k === 0 || k === n;
        poles.add(px, 0, pz, corner ? .15 : .11, corner ? h + .14 : h, corner ? .15 : .11, 0, '#6a533c');
      }
      for (const wy of wires) trims.add((ax + bx2) / 2, wy, (az + bz2) / 2, L, .018, .018, ry, '#9ba2a8');
      if (withCol) addColOBB((ax + bx2) / 2, (az + bz2) / 2, L / 2, .12, ry, h + .2);
    }
  };

  // Helper de cartel nomenclador azul oficial
  const addStreetSign = (x, z, nameNS, nameEW, ry = 0) => {
    const sg = group(x, z, ry);
    poles.add(x, 0, z, .085, 2.85, .085, 0, '#26303d');
    const matA = new THREE.MeshLambertMaterial({ map: textTex(nameNS, 320, 64, '#1b4b8a', '#ffffff') });
    const matB = new THREE.MeshLambertMaterial({ map: textTex(nameEW, 320, 64, '#1b4b8a', '#ffffff') });
    const geo = new THREE.PlaneGeometry(1.38, .28);
    for (const s of [-1, 1]) {
      const ma = new THREE.Mesh(geo, matA); ma.position.set(s * .02, 2.48, 0); ma.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; sg.add(ma);
      const mb = new THREE.Mesh(geo, matB); mb.position.set(0, 2.78, s * .02); mb.rotation.y = s > 0 ? 0 : Math.PI; sg.add(mb);
    }
    addCol(x - .14, z - .14, x + .14, z + .14, 2.9);
  };

  // =========================================================================
  // 2) CASA ESQUINA GRAN AV. 25 DE MAYO Y CORRIENTES ("la derecha del todo")
  // =========================================================================
  {
    const CX = -472.2, CZ = 556.8;
    const h1 = group(CX, CZ, Math.PI);   // +lz = hacia Corrientes (-Z), +lx = hacia 25 de Mayo (-X)
    const GRIS = '#c7c2b6', GRIS_D = '#afa99d', VERDE_CH = '#487340', OX = '#8d4f35', OX2 = '#78402a';

    // Cuerpo principal con techo inclinado a un agua (más alto atrás, baja hacia Corrientes)
    {
      const sh = new THREE.Shape();
      sh.moveTo(-3.0, 0); sh.lineTo(3.0, 0); sh.lineTo(3.0, 2.55); sh.lineTo(-3.0, 3.85); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 7.4, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2);
      const wall = new THREE.Mesh(geo, lam({ color: GRIS }));
      wall.position.set(3.7, 0, 0);
      wall.castShadow = wall.receiveShadow = true;
      h1.add(wall);
    }
    // Revoque más oscuro abajo / manchón en el muro lateral hacia 25 de Mayo
    bx(h1, 3.72, 0, -.5, .04, .75, 4.4, GRIS_D);
    bx(h1, 3.72, 0, -2.5, .04, 1.4, .9, '#a5674c');   // ladrillo asomando en la esquina trasera

    // Techo de chapa verde acanalada inclinado
    {
      const ang = Math.atan2(3.85 - 2.55, 6.0);
      const slopeLen = Math.hypot(6.0, 1.30) + .65;
      const rg = new THREE.Group();
      rg.position.set(0, (3.85 + 2.55) / 2 + .06, 0);
      rg.rotation.x = ang;
      h1.add(rg);
      bx(rg, 0, 0, 0, 7.85, .08, slopeLen, VERDE_CH);
      for (let kx = -3.7; kx <= 3.71; kx += .42) bx(rg, kx, .07, 0, .06, .035, slopeLen, '#3c6135');
    }
    // Chimenea de ladrillo rojo visto en la parte trasera izquierda del techo
    bx(h1, -2.4, 3.4, -2.15, .95, 1.05, .62, '#a7553c');
    bx(h1, -2.4, 4.45, -2.15, 1.05, .10, .72, '#8d4630');

    // Galería delantera de chapa oxidada sobre postes de madera (sobresale ~1 m hacia 25 de Mayo)
    bx(h1, .5, 0, 4.35, 8.2, .06, 2.75, '#bdb7ab');      // losa piso galería
    addFloor(CX - 4.6, CZ - 5.72, CX + 3.6, CZ - 2.98, 0.06);
    for (const px of [-3.4, -.5, 2.0, 4.45]) bx(h1, px, .06, 5.58, .13, 2.05, .13, '#5a4330');
    bx(h1, .52, 2.04, 5.58, 8.2, .11, .12, '#6b513b');
    for (const sx of [-3.4, 4.45]) bx(h1, sx, 2.08, 4.28, .10, .10, 2.65, '#6b513b');
    // Chapa del techo de la galería (mitad zinc claro, mitad muy oxidada como en la foto)
    {
      const pg = new THREE.Group();
      pg.position.set(.52, 2.28, 4.35);
      pg.rotation.x = .12;
      h1.add(pg);
      bx(pg, 0, 0, 0, 8.45, .05, 2.95, '#aeb3b6');
      for (const [rx, rw, col] of [[-2.4, 2.6, OX], [.3, 2.1, OX2], [2.8, 2.4, OX]]) {
        bx(pg, rx, .03, 0, rw, .03, 2.94, col);
      }
      for (let kx = -4.0; kx <= 4.05; kx += .36) bx(pg, kx, .055, 0, .04, .025, 2.92, '#7d4b37');
    }

    // Abertura con cortina gris, ventana + Bandera Argentina + mostrador/kiosco de madera con vitrina
    bx(h1, -1.9, .06, 3.01, 1.55, 2.02, .08, '#26292c');   // entrada izquierda
    for (let k = 0; k < 6; k++) bx(h1, -2.55 + k * .22, .10, 3.05, .17, 1.94, .03, k % 2 ? '#969ca2' : '#aeb4b9');
    bx(h1, 1.25, .95, 3.01, 1.85, 1.08, .07, '#2d3740');   // ventana derecha detrás de bandera
    // Bandera Argentina colgada en el frente bajo la galería
    if (typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128;
      const c = cv.getContext('2d');
      c.fillStyle = '#4aa6dc'; c.fillRect(0, 0, 192, 42); c.fillRect(0, 86, 192, 42);
      c.fillStyle = '#f5f6f7'; c.fillRect(0, 42, 192, 44);
      c.fillStyle = '#e6b830'; c.beginPath(); c.arc(96, 64, 13, 0, Math.PI * 2); c.fill();
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.28), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
      fl.position.set(1.25, 1.48, 3.09); h1.add(fl);
    }
    // Mostrador de madera con vitrina transparente/oscura en el medio
    bx(h1, 1.25, .06, 4.82, 3.65, 1.02, .76, '#c29868');
    for (let sx = -.45; sx <= 2.96; sx += .24) bx(h1, sx, .08, 5.21, .03, .98, .02, '#9e7448');
    bx(h1, 1.25, 1.08, 4.82, 3.74, .06, .84, '#a67b4d');
    bx(h1, 1.25, .28, 5.22, 1.35, .56, .04, '#dce6ec');
    bx(h1, 1.25, .32, 5.19, 1.20, .46, .04, '#2f3840');
    // Mesita y silla bajo el alero izquierdo (foto 2) + maceta colgante
    bx(h1, -2.55, .06, 4.5, .82, .72, .62, '#8b6643');
    bx(h1, -1.65, .06, 4.65, .42, .45, .42, '#222428');
    bx(h1, -2.95, 1.45, 5.35, .24, .22, .24, '#b86240');
    poleIn(h1, [-2.95, 1.67, 5.35], [-2.95, 2.08, 5.35], .015, '#555555');

    // Escalera de madera apoyada a la izquierda de la galería + pilar de ladrillo con buzón negro
    for (const dx of [-.24, .24]) poleIn(h1, [-3.9 + dx, .02, 4.35], [-3.9 + dx, 2.55, 3.15], .038, '#735338');
    for (let k = 0; k < 7; k++) {
      const t = (k + .7) / 7.5;
      bx(h1, -3.9, t * 2.52, 4.35 - t * 1.20, .52, .04, .06, '#846042');
    }
    bx(h1, -4.45, 0, 5.65, .46, 1.42, .46, '#9c563f');     // pilar de ladrillo
    bx(h1, -4.22, .68, 5.65, .08, .34, .26, '#e6e3da');    // caja medidor
    bx(h1, -4.45, .95, 5.91, .28, .22, .18, '#232629');    // buzón negro
    bx(h1, -2.6, 0, 6.2, 1.05, .36, .34, '#8d533d');       // murete bajo / banco de ladrillo junto al caminito

    // Costado mirando a 25 de Mayo (+lx = -X world): ventana con reja, lona verde, anexo de ladrillo y pila de ladrillos huecos
    bx(h1, 3.72, .95, .75, .06, .95, 1.22, '#2f3a42');
    for (let rz = .22; rz <= 1.28; rz += .21) bx(h1, 3.76, .95, rz, .025, .95, .025, '#22262a');
    for (const ry of [1.18, 1.42, 1.66]) bx(h1, 3.76, ry, .75, .025, .025, 1.24, '#22262a');
    bx(h1, 4.18, 0, -1.65, .95, .72, 1.45, '#2b7d34');    // lona verde doblada contra la pared

    // Anexo trasero de ladrillo / revoque descascarado con cortina rosa-crema
    bx(h1, 2.4, 0, -4.9, 3.6, 2.28, 3.8, '#a4563d');
    bx(h1, 4.22, .35, -3.7, .05, 1.75, 1.25, '#d8d2c6');   // parche de revoque blanco
    bx(h1, 4.22, .25, -6.1, .05, 1.85, 1.25, '#d2cbbd');
    bx(h1, 4.22, 0, -4.9, .06, 1.92, .96, '#d9bebe');      // puerta con cortina clara
    // Pila de ladrillos huecos rojos + tender de ropa al lado (foto 2)
    bx(h1, 5.05, 0, -4.4, 1.1, .88, 1.85, '#c95d3b');
    bx(h1, 5.05, .88, -4.7, .7, .38, 1.1, '#bd5433');
    bx(h1, 5.55, 0, -5.5, .42, .68, 1.2, '#40454a');       // tender con ropa
    bx(h1, 5.55, .48, -5.5, .45, .36, .85, '#d9483b');

    // Caminito de cemento hasta Corrientes (con losa sobre la zanja)
    flat.rect(-474.0, 542.2, -472.2, 552.0, 0.008, '#bdb8ab');
    bx(h1, 1.0, 0, 13.4, 1.75, .14, 2.35, '#bdb8ab');
    addFloor(-474.1, 542.3, -472.2, 544.7, 0.14);

    // Poste de luz de madera junto a la casa sobre 25 de Mayo + poste delante del frente + arbolito + sauce atrás
    poles.add(-477.5, 0, 560.4, .18, 6.8, .18, 0, '#6a5540');
    trims.add(-478.2, 6.65, 560.4, 1.5, .10, .12, -.35, '#594736');
    poles.add(-468.3, 0, 550.2, .16, 7.0, .16, 0, '#b5b0a4');
    poleIn(g, [-477.5, 6.6, 560.4], [-468.3, 6.8, 550.2], .014, '#242628');
    addTree(-477.6, 551.8, .68, false, ['#5c9236', '#6da142']);   // arbolito joven en la esquina
    addTree(-472.8, 565.5, 1.48, false, ['#4d7c30', '#5c8d3a', '#436e29']);   // sauce grande detrás
    addTree(-476.4, 566.2, 1.15, false, ['#5a863a', '#6d9848']);

    colLocal(h1, -3.7, -3.0, 3.75, 3.0, VERDE_CH);
    colLocal(h1, .6, -6.8, 4.25, -3.0, '#a4563d');
    colLocal(h1, 4.4, -6.1, 5.8, -3.4, '#c95d3b');
    colLocal(h1, -.6, 4.4, 3.1, 5.25, null);   // mostrador bajo la galería
    mapRects.push([-476.2, 551.0, -468.2, 560.2, VERDE_CH]);
    addCol(-476.8, 551.0, -476.4, 551.4, 2.1);   // poste derecho galería
    addCol(-469.0, 551.0, -468.6, 551.4, 2.1);   // poste izquierdo galería
    addCol(-468.0, 550.9, -467.5, 551.4, 1.5);   // pilar con buzón
  }

  // =========================================================================
  // 3) CASA DEL MEDIO SOBRE CORRIENTES (blanca techo plano, cortina verde, reja, chulengo)
  // =========================================================================
  {
    const CX = -464.7, CZ = 556.8;
    const h2 = group(CX, CZ, Math.PI);
    const BL = '#eceae4', GR = '#8b8b86';

    bx(h2, 0, 0, 0, 5.7, 2.95, 5.6, BL);
    bx(h2, -2.86, 0, 0, .04, 2.95, 5.6, GR);       // pared lateral este gris revocada (foto 1 de izq)
    bx(h2, -2.89, 1.05, -.2, .05, 1.05, 1.25, '#343c42');   // ventana lateral con reja
    bx(h2, 0, 2.95, 0, 5.8, .12, 5.7, '#d8d5cc');  // losa / parapeto techo
    for (const rx of [-2.2, -.7, .8, 2.2]) bx(h2, rx, 3.07, 2.65, .36, .16, .22, '#b66144');   // ladrillos huecos en borde techo

    // Cortina verde central + 2 ventanas con reja a los lados
    bx(h2, .1, 0, 2.82, 1.25, 2.12, .06, '#1f2326');
    for (let k = 0; k < 7; k++) bx(h2, -.44 + k * .18, .04, 2.86, .15, 2.04, .03, k % 2 ? '#138a3d' : '#18a84b');
    for (const wx of [-1.75, 1.85]) {
      bx(h2, wx, .98, 2.82, 1.15, 1.02, .06, '#394650');
      for (let rx = wx - .46; rx <= wx + .47; rx += .23) bx(h2, rx, .98, 2.86, .03, 1.02, .03, '#232629');
      for (const ry of [1.28, 1.68]) bx(h2, wx, ry, 2.86, 1.16, .03, .03, '#232629');
    }

    // Reja negra delantera en la mitad izquierda del frente + sillita blanca
    for (let rx = -2.8; rx <= -.5; rx += .22) bx(h2, rx, 0, 4.95, .03, 1.65, .03, '#25282c');
    for (const ry of [.15, 1.58]) bx(h2, -1.65, ry, 4.95, 2.35, .04, .04, '#25282c');
    bx(h2, -1.25, 0, 3.45, .52, .45, .50, '#ecece8'); bx(h2, -1.25, .45, 3.23, .52, .48, .06, '#ecece8');

    // Chulengo / parrilla de tambor a la izquierda (x ≈ -460.6, z ≈ 551.8) + bolsa de carbón roja
    bx(h2, -4.1, .68, 4.8, 1.05, .44, .58, '#8d7f5a');
    for (const [lx, lz] of [[-4.55, 4.58], [-3.65, 4.58], [-4.55, 5.02], [-3.65, 5.02]]) bx(h2, lx, 0, lz, .06, .72, .06, '#3a3d40');
    bx(h2, -4.45, .95, 4.8, .12, .52, .12, '#4a4e52');
    bx(h2, -4.95, 0, 5.65, .42, .48, .28, '#c6362c');   // bolsa roja de carbón

    // Perrito blanco con mancha marrón acostado en el pasto adelante
    bx(h2, -3.2, 0, 6.9, .78, .34, .42, '#f2efe9');
    bx(h2, -2.75, .18, 6.9, .28, .28, .26, '#965e3a');

    colLocal(h2, -2.85, -2.8, 2.85, 2.8, BL);
    addCol(-464.2, 551.7, -461.8, 552.0, 1.7);   // reja frente
    addCol(-461.2, 551.6, -460.0, 552.4, 1.3);   // chulengo
    mapRects.push([-467.6, 554.0, -461.8, 559.6, '#dcd9d0']);
  }

  // =========================================================================
  // 4) CASA DE LA IZQUIERDA (porche celeste, bici, auto gris llantas azules, obra ladrillo hueco)
  // =========================================================================
  // Separación: cerco inclinado + bolsa blanca + cactus + árbol con aro de ladrillo en la base
  addWireFence([[-459.4, 548.5], [-459.4, 559.5]], 1.25, 2.6, [.42, .88], true);
  bx(g, -459.2, 0, 549.4, 1.15, .36, .78, '#e8e7e2');   // bolsa blanca / lona en el pasto
  cacti.add(-458.8, 0, 553.2, .95, 1.95, .95, .4, '#3f6c35');
  addCol(-459.2, 552.8, -458.4, 553.6, 2.0);
  addTree(-457.8, 551.4, 1.15, false, ['#6f8545', '#829552', '#5f7638']);
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2;
    const m = boxIn(g, -457.8 + Math.cos(a) * .95, .24, 551.4 + Math.sin(a) * .95, .62, .48, .24, '#a9583e');
    m.rotation.y = Math.PI / 2 - a;
  }
  addTree(-457.0, 560.8, 1.12, false, ['#5a853c', '#6c9648']);

  {
    const CX = -453.2, CZ = 556.8;
    const h3 = group(CX, CZ, Math.PI);   // +lz = hacia Corrientes (-Z), +lx = hacia Casa 2 (-X), -lx = hacia obra ladrillo (+X)
    const BL = '#eceae3', CEL = '#88bedf', CH_GR = '#b6babe', CH_OX = '#8b533a', LAD = '#ba5438';

    // Cuerpo trasero común y parapeto de ladrillo más alto atrás
    bx(h3, 0, 0, -1.6, 7.6, 3.18, 4.4, BL);
    bx(h3, 0, 2.75, -1.1, 7.62, .56, 3.6, '#a8745a');
    // Ala derecha mirando desde Corrientes (+lx = lado oeste): pared blanca + techo oxidado + ventana con postigo
    bx(h3, 2.55, 0, 1.7, 2.5, 2.65, 2.2, BL);
    {
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(2.7, .07, 2.5), lam({ color: CH_OX }));
      r1.position.set(2.55, 2.72, 1.75); r1.rotation.x = .12; r1.castShadow = true; h3.add(r1);
    }
    bx(h3, 2.55, 1.15, 2.82, 1.35, 1.05, .06, '#d9d3c5');   // ventana con persiana/postigo claro
    for (let ry = 1.25; ry <= 2.05; ry += .16) bx(h3, 2.55, ry, 2.86, 1.28, .03, .02, '#8b8375');

    // Ala izquierda mirando desde Corrientes (-lx = lado este): pared blanca + techo de zinc gris + ventana horizontal
    bx(h3, -2.55, 0, 1.7, 2.5, 2.65, 2.2, BL);
    {
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(2.7, .07, 2.5), lam({ color: CH_GR }));
      r2.position.set(-2.55, 2.72, 1.75); r2.rotation.x = .12; r2.castShadow = true; h3.add(r2);
    }
    bx(h3, -2.55, 1.22, 2.82, 1.25, .78, .06, '#36414a');
    bx(h3, -2.55, 1.61, 2.86, 1.26, .04, .03, '#222629');

    // Porche central remitido pintado de celeste + puerta blanca + bicicleta adentro
    bx(h3, 0, 0, 1.7, 2.6, .04, 2.2, '#c8c3b8');          // piso del porche
    bx(h3, 0, 0, .62, 2.6, 2.68, .06, CEL);                // pared fondo celeste
    bx(h3, 1.28, 0, 1.7, .06, 2.68, 2.2, CEL);             // pared lateral celeste derecha
    bx(h3, -1.28, 0, 1.7, .06, 2.68, 2.2, CEL);            // pared lateral celeste izquierda
    bx(h3, .05, 0, .66, .92, 2.05, .05, '#f2f1ec');        // puerta blanca
    bx(h3, -.62, .95, .66, .34, .95, .04, '#8d969e');      // ventanita/vidrio al lado
    bx(h3, 0, 2.72, 1.75, 2.65, .08, 2.45, '#9ea2a6');     // techo sobre porche celeste
    addFloor(CX - 1.3, CZ - 2.8, CX + 1.3, CZ - .6, .04);
    // Bicicleta apoyada en el porche celeste (lx = -0.95, lz = 1.9)
    {
      const bxW = CX + .95, bzW = CZ - 1.85;
      for (const dz of [-.48, .48]) bikeWheels.add(bxW, .34, bzW + dz, .92, .92, .92, Math.PI / 2, '#1f2226');
      trims.add(bxW, .55, bzW, .05, .05, .95, 0, '#2a62a8');
      trims.add(bxW, .78, bzW + .28, .36, .04, .04, 0, '#cfd4d8');
    }

    // Antena parabólica satelital en esquina superior derecha de la casa (vista desde Corrientes)
    {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(.38, .08, .12, 14), lam({ color: '#8f9499' }));
      ant.position.set(3.85, 2.58, 2.65); ant.rotation.set(Math.PI / 3, .4, 0); h3.add(ant);
      poleIn(h3, [3.78, 2.25, 2.60], [3.85, 2.58, 2.65], .03, '#6e7378');
    }

    // Losa/puente de hormigón sobre la zanja + poste finito a la izquierda en el pasto
    bx(g, -453.0, 0, 543.65, 4.9, .10, 2.35, '#c4bfb2');
    addFloor(-455.45, 542.48, -450.55, 544.82, 0.10);
    poles.add(-449.5, 0, 546.2, .05, 1.45, .05, 0, '#6e4e3a');
    trims.add(-449.5, 1.35, 546.2, .55, .035, .035, 0, '#6e4e3a');

    // Obra sin techar de ladrillo hueco rojo adosada al lado este (x = -449.4..-445.0, z = 553.6..559.8)
    {
      const OX0 = -449.4, OX1 = -445.0, OZ0 = 553.6, OZ1 = 559.8, OH = 2.75;
      flat.rect(OX0, OZ0, OX1, OZ1, .006, '#8f7d6c');
      // Pared norte (Corrientes), oeste y sur
      bx(g, (OX0 + OX1) / 2, 0, OZ0 + .12, OX1 - OX0, OH, .22, LAD);
      bx(g, (OX0 + OX1) / 2, 0, OZ1 - .12, OX1 - OX0, OH, .22, LAD);
      // Pared este con 2 aberturas reales de ventana (como se ve en foto 2!)
      bx(g, OX1 - .12, 0, (OZ0 + OZ1) / 2, .22, 1.05, OZ1 - OZ0, LAD);       // antepecho inferior
      bx(g, OX1 - .12, 2.10, (OZ0 + OZ1) / 2, .22, .65, OZ1 - OZ0, LAD);     // dintel superior
      for (const pz of [OZ0 + .38, (OZ0 + OZ1) / 2, OZ1 - .38]) {
        bx(g, OX1 - .12, 1.05, pz, .22, 1.05, .75, LAD);                     // pilares entre ventanas
      }
      for (let ry = .35; ry < OH; ry += .35) {
        if (ry < 1.02 || ry > 2.12) bx(g, OX1 + .005, ry, (OZ0 + OZ1) / 2, .015, .025, OZ1 - OZ0, '#964229');
        else for (const pz of [OZ0 + .38, (OZ0 + OZ1) / 2, OZ1 - .38]) bx(g, OX1 + .005, ry, pz, .015, .025, .75, '#964229');
      }
      addCol(OX0, OZ0, OX1, OZ0 + .3, OH);
      addCol(OX0, OZ1 - .3, OX1, OZ1, OH);
      addCol(OX1 - .3, OZ0, OX1, OZ1, OH);
      mapRects.push([OX0, OZ0, OX1, OZ1, LAD]);
      // Pilar de luz de hormigón delante de la esquina de ladrillo hueco
      bx(g, -445.2, 0, 550.2, .42, 1.65, .42, '#c5c0b4');
      poles.add(-445.2, 1.65, 550.2, .06, 1.35, .06, 0, '#6e7378');
      addCol(-445.5, 549.9, -444.9, 550.5, 2.0);
    }

    // Auto sedán gris claro con llantas azules estacionado delante de la casa y la obra (foto 1 y 2)
    {
      const car = group(-449.2, 550.5, -1.48);   // paralelo a Corrientes mirando hacia la derecha (-X)
      bx(car, 0, .24, 0, 1.68, .54, 4.15, '#c6cacf');
      bx(car, 0, .78, -.18, 1.46, .48, 2.05, '#2b3640');
      bx(car, 0, 1.24, -.18, 1.50, .06, 1.95, '#c6cacf');
      bx(car, 0, .24, 2.09, 1.68, .14, .12, '#2a2c2e');
      bx(car, 0, .24, -2.09, 1.68, .14, .12, '#2a2c2e');
      for (const sx of [-.56, .56]) {
        bx(car, sx, .50, 2.09, .34, .16, .04, '#eef1d8');
        bx(car, sx, .50, -2.09, .34, .14, .04, '#b82820');
      }
      for (const [wx, wz] of [[-.84, 1.28], [.84, 1.28], [-.84, -1.28], [.84, -1.28]]) {
        const t = cylIn(car, wx, .28, wz, .28, .20, '#1f2224'); t.rotation.z = Math.PI / 2;
        const rM = cylIn(car, wx + (wx > 0 ? .04 : -.04), .28, wz, .17, .16, '#2774d8'); rM.rotation.z = Math.PI / 2;
      }
      addColOBB(-449.2, 550.5, .86, 2.1, -1.48, 1.4);
    }

    colLocal(h3, -3.8, -3.8, 3.8, -.6, BL);
    colLocal(h3, -3.8, -.6, -1.3, 2.8, CH_GR);
    colLocal(h3, 1.3, -.6, 3.8, 2.8, CH_OX);
    mapRects.push([-457.0, 553.0, -445.0, 560.6, '#d6d2c9']);
  }

  // =========================================================================
  // 5) LOTE VERDE VACÍO EN CORRIENTES (x = -444.5 .. -428.0)
  // =========================================================================
  // Poste de luz de madera junto al lote verde y tendido eléctrico a lo largo de Corrientes
  poles.add(-443.4, 0, 546.8, .17, 7.2, .17, 0, '#bdb8ac');   // poste de luz (libre de farol LED en -440.7)
  poleIn(g, [-468.3, 6.8, 550.2], [-443.4, 7.0, 546.8], .014, '#242628');
  poleIn(g, [-443.4, 7.0, 546.8], [-399.4, 7.0, 546.0], .014, '#242628');
  addBush(-434.5, 548.8, .9, 0);
  addTree(-438.2, 565.0, 1.38, false, ['#466f2e', '#567f36']);
  addTree(-432.5, 562.5, 1.18, false, ['#5a823a', '#6d9548']);

  // =========================================================================
  // 6) ESQUINA CORRIENTES Y BUENOS AIRES (media sombra verde, casita de chapa, cerco de cañas, entrada Buenos Aires)
  // =========================================================================
  {
    // Cerco vivo tupido + árbol nudoso sin hojas + agave seco en el límite oeste del lote
    for (let pz = 547.0; pz <= 558.5; pz += 1.9) addBush(-427.6, pz, r(1.0, 1.35), 0);
    addCol(-428.2, 546.8, -427.0, 559.0, 2.1);
    trunks.add(-426.0, 0, 546.2, .35, 3.2, .35, .4, '#6e5842');   // tronco nudoso seco adelante del cerco vivo
    bx(g, -427.5, 0, 545.6, .85, .65, .85, '#9b9582');           // cepa seca de agave
    addTree(-424.5, 556.5, 1.25, false, ['#3f6b2a', '#4e7c33']);

    // Media sombra verde/turquesa (x = -426.2 .. -422.4, z = 546.8) + pilar con medidor
    bx(g, -424.4, .05, 546.8, 3.7, 1.72, .06, '#28a87a');
    bx(g, -422.4, 0, 546.8, .44, 1.85, .44, '#dad6cb');
    addCol(-426.3, 546.6, -422.2, 547.0, 1.9);

    // Frente de entrada: tapialito blanco bajo, portón abierto, puente de hormigón, canasto con 2 baldes y perrito blanco
    bx(g, -421.4, 0, 546.8, 1.5, .68, .20, '#eceae2');     // tapialito blanco izq
    bx(g, -417.9, 0, 546.8, 1.8, .68, .20, '#eceae2');     // tapialito blanco der
    bx(g, -420.65, 0, 546.8, .12, 1.45, .12, '#3b4044');   // poste portón
    bx(g, -418.85, 0, 546.8, .12, 1.45, .12, '#3b4044');
    // hoja del portón abierta hacia adentro
    {
      const gt = group(-418.85, 546.8, .95);
      bx(gt, -.72, .05, 0, 1.4, 1.25, .04, '#3b4044');
    }
    flat.rect(-420.5, 542.2, -419.0, 556.0, 0.008, '#c6c1b5');   // caminito hormigón + huella entrada
    bx(g, -419.75, 0, 543.6, 1.7, .10, 2.3, '#c8c3b6');
    addFloor(-420.6, 542.45, -418.9, 544.75, 0.10);
    // Baranditas curvas blancas en el borde de la calle + canasto con 2 baldes blancos + perrito blanco
    for (const bxR of [-421.3, -418.2]) bx(g, bxR, 0, 542.5, .75, .42, .12, '#f0f0ec');
    bx(g, -421.4, .58, 545.2, .72, .06, .48, '#4a4e52');
    bx(g, -421.4, 0, 545.2, .06, .62, .06, '#4a4e52');
    cylIn(g, -421.58, .74, 545.2, .14, .28, '#f2f2ee');
    cylIn(g, -421.22, .74, 545.2, .14, .28, '#e8e8e2');
    bx(g, -422.5, 0, 546.0, .42, .30, .28, '#f4f2ec');    // perrito blanco
    poles.add(-418.2, 0, 545.8, .05, 2.1, .05, 0, '#36383a');

    // Casita compacta retirada (x = -422.3 .. -416.9, z = 556.2 .. 562.4, techo de chapa galvanizada)
    {
      const CX = -419.6, CZ = 559.3;
      const h4 = group(CX, CZ, Math.PI);
      bx(h4, 0, 0, 0, 5.4, 2.75, 6.2, '#dcdad2');
      gableIn(h4, 0, 2.75, 0, 5.7, .85, 6.5, '#b8bec4', Math.PI / 2);
      bx(h4, 0, .95, 3.12, 1.15, .98, .06, '#36414a');     // ventana con reja
      for (let rx = -.46; rx <= .47; rx += .23) bx(h4, rx, .95, 3.16, .03, .98, .03, '#222629');
      bx(h4, -1.35, 0, 3.12, .88, 2.05, .06, '#5a4332');   // puerta
      bx(h4, 1.35, 3.4, -.8, .12, 1.4, .12, '#6a4a3a');     // caño chimenea
      colLocal(h4, -2.7, -3.1, 2.7, 3.1, '#b8bec4');
      mapRects.push([-422.4, 556.2, -416.8, 562.4, '#b8bec4']);
    }
    // Cañaveral tupido detrás de la casita
    for (let cx = -423.5; cx <= -415.5; cx += .75) poles.add(cx, 0, 563.5 + r(-.4, .4), .06, r(3.2, 4.4), .06, 0, '#728d40');

    // Portón marrón oxidado hacia la esquina (x = -416.8 .. -411.5, z = 547.0)
    bx(g, -414.15, 0, 547.0, 5.2, 1.55, .08, '#8b523b');
    bx(g, -411.55, 0, 547.0, .14, 1.68, .14, '#5a402e');
    addCol(-416.8, 546.8, -411.5, 547.2, 1.7);
    bx(g, -411.1, 0, 546.6, .55, .95, .55, '#467432');     // yuca junto al portón
    addTree(-414.2, 545.2, .65, false, ['#b59848', '#8ea048']);

    // Cerco alto de cañas envolviendo la esquina Corrientes / Buenos Aires (x = -411.5..-398.8, z = 547.0..566.8)
    const addCaneFence = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const fg = group(mx, mz, ry);
      bx(fg, 0, 0, 0, L, 1.82, .10, '#9c9074');
      for (let u = -L / 2 + .25; u < L / 2; u += .36) bx(fg, u, 0, 0, .06, r(1.75, 1.95), .12, pk(['#8c8066', '#aa9e82', '#978b70']));
      for (const y of [.45, 1.25]) bx(fg, 0, y, 0, L, .05, .13, '#6e5640');
      addColOBB(mx, mz, L / 2, .12, ry, 1.9);
    };
    addCaneFence(-411.5, 547.0, -398.8, 547.0);
    addCaneFence(-398.8, 547.0, -398.8, 567.0);
    // Vegetación frondosa detrás y en la esquina (árboles otoñales dorados + cerco vivo + poste de luz en la esquina)
    for (const [bx2, bz2, s] of [[-407, 547.8, 1.2], [-403, 548.2, 1.4], [-399.8, 550.0, 1.3], [-399.5, 555.0, 1.4], [-399.5, 560.5, 1.3]]) {
      addBush(bx2, bz2, s, 0);
    }
    addTree(-408.5, 551.5, 1.35, false, ['#cfa046', '#d8ae54', '#9c8a44']);   // árbol dorado
    addTree(-403.5, 553.0, 1.55, false, ['#3a6427', '#4a7632']);
    addTree(-402.0, 560.5, 1.25, false, ['#537f35', '#426b2a']);
    poles.add(-399.4, 0, 546.0, .18, 7.2, .18, 0, '#6a5540');               // poste de luz esquina Corrientes / Buenos Aires
    addStreetSign(-396.2, 543.4, 'BUENOS AIRES', 'CORRIENTES', 0);

    // Entrada vehicular sobre Buenos Aires (z = 567.0 .. 573.8): baranditas bajas + tranquera de tejido abierta + SUV gris adentro
    for (const bz of [567.8, 573.4]) {
      addWireFence([[-396.8, bz], [-399.2, bz]], .78, 1.2, [.38, .72], false);
    }
    poles.add(-398.8, 0, 567.2, .15, 1.85, .15, 0, '#6a533c');
    poles.add(-398.8, 0, 573.6, .15, 1.85, .15, 0, '#6a533c');
    {
      // Hoja del portón de tejido abierta hacia adentro del patio para poder entrar
      const gg = group(-398.8, 567.2, -1.15);
      bx(gg, 0, .08, 1.45, .05, 1.45, 2.8, '#5a605d');
    }
    addPalm(-404.5, 565.5, .88);
    addTree(-411.0, 566.0, 1.35, false, ['#4c7a30', '#5b8a3a']);
    addTree(-412.5, 574.0, 1.42, false, ['#436e29', '#538236']);
    // Quincho/cochera sombreado al fondo del patio + SUV gris estacionada mirando hacia Buenos Aires (foto 5)
    bx(g, -416.2, 0, 571.0, 5.2, 2.5, 5.8, '#363b3f');
    addCol(-418.8, 568.1, -413.6, 573.9, 2.6);
    {
      const suv = group(-407.5, 570.8, Math.PI / 2);
      bx(suv, 0, .28, 0, 1.78, .66, 4.1, '#cdd1d6');
      bx(suv, 0, .94, -.2, 1.56, .54, 2.4, '#2d3740');
      bx(suv, 0, 1.48, -.2, 1.58, .06, 2.3, '#cdd1d6');
      for (const [wx, wz] of [[-.90, 1.3], [.90, 1.3], [-.90, -1.3], [.90, -1.3]]) {
        const w = cylIn(suv, wx, .30, wz, .30, .20, '#1f2124'); w.rotation.z = Math.PI / 2;
      }
      addCol(-409.6, 569.9, -405.4, 571.7, 1.6);
    }
    // Alambrado sur del patio de la esquina (z = 578.5)
    addWireFence([[-427.6, 578.5], [-398.8, 578.5]], 1.25, 3.2, [.36, .74, 1.12], true);
  }

  // =========================================================================
  // 7) PALMERA CON AGAVE + CORRAL DE TIERRA Y COBERTIZOS SOBRE BUENOS AIRES
  // =========================================================================
  {
    // Palmera grande + roseta gigante de agave azul-verde en la base (fotos 1 y 2 del resto)
    const AX = -401.4, AZ = 582.5;
    addPalm(AX, AZ, .94);
    const ag = group(AX, AZ - .4, 0);
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2, tilt = .45 + (k % 3) * .28, len = 1.65 + (k % 2) * .45;
      const lf = new THREE.Mesh(new THREE.ConeGeometry(.24, len, 4), lam({ color: pk(['#6a9486', '#79a395', '#5a8275']) }));
      lf.position.set(Math.cos(a) * .55, .62, Math.sin(a) * .55);
      lf.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
      lf.castShadow = true; ag.add(lf);
    }
    addCol(AX - 1.2, AZ - 1.4, AX + 1.2, AZ + 1.0, 1.4);

    // Basura / cajas de cartón, bolsas blancas y tambor junto al alambrado de Buenos Aires (foto 2 y 3)
    for (const [cx, cz, sx, sy, sz, col] of [
      [-399.8, 588.2, .75, .42, .65, '#b68c5c'], [-399.4, 589.1, .68, .38, .55, '#c79d6e'],
      [-400.2, 589.8, .92, .26, .85, '#e2e4e6'], [-399.6, 591.2, .75, .28, .65, '#dcded9'],
      [-400.2, 608.5, .52, .78, .52, '#6b4232'], [-400.5, 609.4, .52, .78, .52, '#5a5d60'],
    ]) bx(g, cx, 0, cz, sx, sy, sz, col);

    // Alambrado del corral sobre Buenos Aires (z = 573.8 .. 615.0) y cerramiento interno
    addWireFence([[-398.8, 573.8], [-398.8, 615.0]], 1.25, 3.2, [.36, .74, 1.12], true);
    addWireFence([[-428.0, 584.5], [-405.5, 584.5]], 1.22, 3.4, [.36, .74, 1.12], true);
    addWireFence([[-428.0, 584.5], [-428.0, 615.0], [-398.8, 615.0]], 1.22, 3.4, [.36, .74, 1.12], true);

    // Cobertizo largo de chapa oxidada y palos + sub-corrales (foto 2)
    {
      const sg = group(-411.5, 593.5, -.18);
      for (const sx of [-4.2, -1.4, 1.4, 4.2]) {
        bx(sg, sx, 0, -1.3, .12, 1.75, .12, '#68503c');
        bx(sg, sx, 0, 1.3, .12, 1.42, .12, '#68503c');
      }
      bx(sg, 0, 0, -1.32, 8.8, 1.35, .08, '#7a6048');   // pared trasera de madera
      const rf = new THREE.Mesh(new THREE.BoxGeometry(9.2, .06, 3.1), lam({ color: '#8d6249' }));
      rf.position.set(0, 1.65, 0); rf.rotation.x = .12; rf.castShadow = true; sg.add(rf);
      addColOBB(-411.5, 593.5, 4.5, 1.5, -.18, 1.8);
      mapRects.push([-416.0, 591.5, -407.0, 595.5, '#8d6249']);
    }
    // 3 árboles medianos dando sombra al corral + chanchitos en el barro
    for (const [tx, tz, s] of [[-419.5, 591.0, .92], [-420.5, 596.8, 1.05], [-419.5, 602.5, .85]]) {
      addTree(tx, tz, s, false, ['#5c7f3b', '#6c8d47', '#4e6f32']);
    }
    for (const [px, pz, ry, col] of [[-416.2, 596.5, .4, '#d8a39d'], [-415.0, 597.4, -.6, '#484442'], [-413.4, 598.2, 1.1, '#c98e87'], [-417.0, 603.2, 2.0, '#d8a39d']]) {
      const pg = group(px, pz, ry);
      bx(pg, 0, .14, 0, .42, .42, .85, col);
      bx(pg, 0, .24, .44, .28, .26, .24, col);
    }

    // Cluster de chiqueros / ranchitos rústicos de chapa y tarimas + charco + casilla + refugio inclinado (foto 3 y 4)
    for (const [rx, rz, w, h, d, ry, rcol, wcol] of [
      [-407.5, 607.5, 4.2, 1.35, 2.8, .12, '#8b553d', '#755a44'],
      [-411.8, 606.2, 3.4, 1.25, 2.4, -.08, '#9a9e9f', '#6b4735'],
      [-406.5, 611.2, 3.2, 1.18, 2.2, .05, '#7c533c', '#826a52'],
    ]) {
      const rg = group(rx, rz, ry);
      bx(rg, 0, 0, 0, w, h, d, wcol);
      const rf = new THREE.Mesh(new THREE.BoxGeometry(w + .4, .06, d + .4), lam({ color: rcol }));
      rf.position.set(0, h + .08, 0); rf.rotation.x = .14; rf.castShadow = true; rg.add(rf);
      addColOBB(rx, rz, w / 2, d / 2, ry, h + .2);
      mapRects.push([rx - w / 2, rz - d / 2, rx + w / 2, rz + d / 2, rcol]);
    }
    // Casilla chica de chapa + refugio inclinado de chapa sobre 4 postes (foto 3)
    bx(g, -417.8, 0, 609.5, 2.2, 1.25, 1.8, '#6e4736');
    {
      const rf = new THREE.Mesh(new THREE.BoxGeometry(2.5, .05, 2.1), lam({ color: '#9a9e9f' }));
      rf.position.set(-417.8, 1.32, 609.5); rf.rotation.x = .15; rf.castShadow = true; g.add(rf);
    }
    addCol(-419.0, 608.5, -416.6, 610.5, 1.4);
    {
      const rg = group(-423.5, 612.0, .2);
      for (const sx of [-1.2, 1.2]) { bx(rg, sx, 0, -.9, .10, 1.45, .10, '#6a523c'); bx(rg, sx, 0, .9, .10, .82, .10, '#6a523c'); }
      const rf = new THREE.Mesh(new THREE.BoxGeometry(2.7, .05, 2.2), lam({ color: '#9ca0a4' }));
      rf.position.set(0, 1.15, 0); rf.rotation.x = .28; rf.castShadow = true; rg.add(rf);
      addColOBB(-423.5, 612.0, 1.3, 1.0, .2, 1.4);
    }
  }

  // =========================================================================
  // 8) DESCAMPADO / PASTIZAL ALTO HACIA AV. 3 DE FEBRERO Y GRAN AV. 25 DE MAYO
  // =========================================================================
  // Alambrado perimetral del baldío/descampado (borde Gran Av. 25 de Mayo, curva esquina, Av. 3 de Febrero y Buenos Aires)
  addWireFence([
    [-479.8, 567.0],
    [-479.8, 621.0],
    [-474.0, 626.8],   // esquina chaflanada/curva interior siguiendo la traza del yuyal
    [-398.8, 626.8],
    [-398.8, 615.0],
  ], 1.24, 3.6, [.36, .74, 1.12], true);

  // Poste de luz de madera en Gran Av. 25 de Mayo (con montículo de tierra en la base, foto 5 y 6)
  poles.add(-480.8, 0, 577.5, .17, 7.0, .17, 0, '#6a5540');
  trims.add(-481.4, 6.85, 577.5, 1.4, .10, .12, .1, '#5a4836');
  {
    const mnd = new THREE.Mesh(new THREE.ConeGeometry(1.1, .52, 8), lam({ color: '#786248' }));
    mnd.position.set(-480.8, .22, 577.5); g.add(mnd);
  }

  // Lona blanca tirada en medio de los yuyos altos (foto 5 y 6)
  bx(g, -463.5, 0, 611.0, 1.85, .28, 1.35, '#e2e4e6', .1, .08);

  // Pastizal alto, cardos y malezas instanciadas (`tallGrass` = ultra liviano, sin castShadow)
  const GRASS_COLS = ['#5c8237', '#6d9142', '#7f994a', '#929b52', '#4e7330', '#738c40'];
  for (let gx = -478.6; gx <= -429.2; gx += 2.35) {
    for (let gz = 568.5; gz <= 625.5; gz += 2.35) {
      if (rng() < .18) continue;
      const px = gx + r(-.95, .95), pz = gz + r(-.95, .95);
      // En la esquina SO mantener el pastizal dentro de la línea chaflanada del alambrado
      if (px < -474.0 && pz > 621.0 && (px + 479.8) + (626.8 - pz) < 5.2) continue;
      const w = r(.95, 1.65), h = r(.78, 1.55);
      tallGrass.add(px, 0, pz, w, h, w, r(0, 6.28), pk(GRASS_COLS));
      if (rng() < .055) addBush(px, pz, r(.55, .95), 0);
    }
  }
  // Esquina SE (Buenos Aires y 3 de Febrero) + bordes de zanjas con yuyos
  for (let gx = -428.0; gx <= -399.8; gx += 2.2) {
    for (let gz = 615.5; gz <= 625.8; gz += 2.2) {
      if (rng() < .22) continue;
      tallGrass.add(gx + r(-.8, .8), 0, gz + r(-.8, .8), r(.95, 1.55), r(.80, 1.45), r(.95, 1.55), r(0, 6.28), pk(GRASS_COLS));
    }
  }
  for (let gz = 569.0; gz <= 622.0; gz += 3.0) {
    tallGrass.add(-480.8 + r(-.5, .5), 0, gz, r(.9, 1.4), r(.65, 1.15), r(.9, 1.4), r(0, 6.28), pk(GRASS_COLS));
    if (gz > 574.0) tallGrass.add(-397.2 + r(-.4, .4), 0, gz, r(.9, 1.4), r(.65, 1.25), r(.9, 1.4), r(0, 6.28), pk(GRASS_COLS));
  }

  // Cartel nomenclador en la esquina entre los yuyos altos (Av. 25 de Mayo y Av. 3 de Febrero, foto 7!)
  addStreetSign(-477.6, 624.8, 'AV. 25 DE MAYO', 'AV. 3 DE FEBRERO', .25);

  // Etiqueta y contorno general en el mapa/minimapa
  mapRects.push([-428.0, 584.5, -400.0, 615.0, '#6d553e']);
  mapLabels.push([-452.0, 538.5, 'Corrientes y 25 de Mayo']);
}
