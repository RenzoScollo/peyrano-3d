// Planta de silos del Semillero entre las vías y Maipú (dibujo del usuario sobre el satélite). Los galpones (civic.js, OSM),
// los silos de ladrillo (OSM) y la batería de 10 silos galvanizados (oeste_ferrocarril_rural.js) ya estaban; acá se suma:
// alambrado alto con 3 portones en la punta oeste y 2 sobre Maipú, playón de tierra, el grupo de silitos con su maquinaria
// junto a la punta del galpón largo (lado de las vías), norias con caños a los silos, secadora, el escalonado del galpón
// grande, balanza de camiones con su casilla y un camión. Las vías del predio se cortan en el alambrado (civic.js).
export function buildSemilleroMaipu(ctx) {
  const { THREE, group, bx, boxIn, cylIn, poleIn, colLocal, flat, lam, mapLabels, SEMILLERO_POLY } = ctx;

  // marco de la planta: u = a lo largo de las vías (hacia el este / la mesa giratoria), v = hacia las vías (sur)
  const O = [-225, 85], U = [0.951, 0.310], V = [-0.310, 0.951];
  const RY = Math.atan2(-U[1], U[0]);                       // grupo con local +x = u, local +z = v
  const P = (u, v) => [O[0] + u * U[0] + v * V[0], O[1] + u * U[1] + v * V[1]];
  const g = group(O[0], O[1], RY);
  const U0 = -72, U1 = 85.5, V0 = -41.5, V1 = 31;           // alambrado (Maipú en v = −41,5; vías en v = +31)

  // --- playón de tierra/ripio de toda la planta
  flat.quad(P(U0, V0), P(U1, V0), P(U1, V1), P(U0, V1), .057, '#9d927e');
  flat.quad(P(-20, -41), P(30, -41), P(30, -22), P(-20, -22), .059, '#b1a893');        // ripio de la entrada de camiones

  // --- alambrado alto (2,6 m) con postes de cemento inclinados arriba y tres hilos de púas; portones de caño y malla
  const POST = '#c9c4b8';
  const tramo = (a, b, fixed, along) => {
    const len = b - a; if (len < .3) return;
    const c = (a + b) / 2;
    const at = (s, h) => along === 'u' ? [s, h, fixed] : [fixed, h, s];
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.3), new THREE.MeshLambertMaterial({ color: 0x8d8f8c, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }));
    const [mx, , mz] = at(c, 0); mesh.position.set(mx, 1.2, mz); if (along === 'v') mesh.rotation.y = Math.PI / 2; g.add(mesh);
    for (const y of [2.42, 2.55, 2.68]){ const [x0, , z0] = at(a, 0), [x1, , z1] = at(b, 0); poleIn(g, [x0, y, z0], [x1, y, z1], .008, '#5a5c5e'); }
    for (let k = 0, n = Math.max(1, Math.round(len / 3)); k <= n; k++){ const [x, , z] = at(a + len * k / n, 0); bx(g, x, 0, z, .15, 2.45, .15, POST); boxIn(g, x + (along === 'v' ? -.12 : 0), 2.6, z + (along === 'u' ? -.12 : 0), .1, .35, .1, POST, along === 'u' ? -.5 : 0, along === 'v' ? .5 : 0); }
    if (along === 'u') colLocal(g, a, fixed - .1, b, fixed + .1, null); else colLocal(g, fixed - .1, a, fixed + .1, b, null);
  };
  const conPortones = (a, b, fixed, along, gates) => {            // gates: [[centro, ancho], ...] — quedan abiertos para pasar
    let s = a;
    for (const [c, w] of gates.sort((p, q) => p[0] - q[0])){
      tramo(s, c - w / 2, fixed, along);
      for (const e of [c - w / 2, c + w / 2]){ const [x, z] = along === 'u' ? [e, fixed] : [fixed, e]; bx(g, x, 0, z, .3, 2.7, .3, POST); }
      // hoja del portón de caño y malla, abierta hacia adentro de la planta
      const hg = new THREE.Group(); const [hx, hz] = along === 'u' ? [c - w / 2, fixed] : [fixed, c - w / 2]; hg.position.set(hx, 0, hz);
      hg.rotation.y = along === 'u' ? (fixed < 0 ? -1.2 : 1.2) : (fixed < 0 ? Math.PI / 2 + 1.2 : Math.PI / 2 - 1.2); g.add(hg);
      for (const y of [.1, 2.2]) bx(hg, w / 2, y, 0, w, .06, .06, '#55595c'); for (const x of [.05, w - .05]) bx(hg, x, .1, 0, .06, 2.1, .06, '#55595c');
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.1), new THREE.MeshLambertMaterial({ color: 0x8d8f8c, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })); m.position.set(w / 2, 1.15, 0); hg.add(m);
      s = c + w / 2;
    }
    tramo(s, b, fixed, along);
  };
  conPortones(U0, U1, V0, 'u', [[14, 6], [22.5, 5]]);           // Maipú: dos portones juntos (entrada de camiones)
  tramo(U0, U1, V1, 'u');                                         // lado de las vías
  conPortones(V0, V1, U0, 'v', [[-28.5, 4.5], [-18.3, 5], [6.4, 4.5]]);   // punta oeste: tres portones
  tramo(V0, V1, U1, 'v');                                         // punta este (junto a la huerta)

  // --- balanza de camiones con su casilla, junto a la entrada de Maipú
  bx(g, 18, 0, -31, 18, .18, 3.4, '#a8a39a'); for (const s of [-1.75, 1.75]) bx(g, 18, 0, -31 + s, 18.4, .3, .15, '#ffd23a');
  bx(g, 26.5, 0, -39.1, 3.0, 2.7, 2.6, '#eceae4'); bx(g, 26.5, 2.7, -39.1, 3.4, .12, 3.0, '#8f979c');
  bx(g, 26.5, 1.1, -37.78, 1.6, .9, .04, '#2b3440'); bx(g, 25.4, 0, -37.78, .8, 2.0, .04, '#5a6066'); colLocal(g, 25, -40.4, 28, -37.8, '#eceae4');
  // camión cerealero esperando en la balanza (chasis rojo, caja con lona verde)
  { const tg = new THREE.Group(); tg.position.set(14, .18, -31); g.add(tg);
    bx(tg, 4.6, .6, 0, 2.2, 2.2, 2.4, '#b3261e'); bx(tg, 5.65, 1.6, 0, .05, .9, 2.0, '#22303a');
    bx(tg, -1.2, .9, 0, 9.4, 1.9, 2.5, '#d4c9a8'); bx(tg, -1.2, 2.8, 0, 9.4, .25, 2.55, '#3e5a3a'); bx(tg, .4, .4, 0, 13, .3, 1.2, '#2b2b2b');
    for (const x of [4.6, -2.5, -4.2]) for (const s of [-1.1, 1.1]) cylIn(tg, x, .5, s, .5, .35, '#1b1b1b', Math.PI / 2);
    colLocal(g, 7.5, -32.3, 20.3, -29.7, null); }

  // --- escalonado del galpón grande sobre el lado de las vías (dibujo): dos cuerpos más bajos de chapa
  const anexo = (u0, u1, v0, v1, h) => { bx(g, (u0 + u1) / 2, 0, (v0 + v1) / 2, u1 - u0, h, v1 - v0, '#a9afb3'); bx(g, (u0 + u1) / 2, h, (v0 + v1) / 2, u1 - u0 + .3, .1, v1 - v0 + .3, '#8f979c');
    for (let x = u0 + .3; x < u1; x += .9) bx(g, x, .1, v1 + .02, .06, h - .2, .05, '#969ca0'); colLocal(g, u0, v0, u1, v1, '#a9afb3'); };
  anexo(52, 68, -24.6, -20.5, 5.2); anexo(68, 84.4, -24.6, -18.2, 4.6);

  // --- grupo de silitos junto a la punta del galpón largo (lado de las vías) con su maquinaria (dibujo: rojo)
  const silito = (u, v, r, h, col = 0xb9c0c5) => {
    const [x, z] = P(u, v), sg = group(x, z);
    sg.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18).translate(0, h / 2 + 1.6, 0), lam({ color: col })), { castShadow: true }));
    sg.add(new THREE.Mesh(new THREE.ConeGeometry(r + .12, r * .7, 18).translate(0, h + 1.6 + r * .35, 0), lam({ color: 0x9aa1a6 })));
    sg.add(new THREE.Mesh(new THREE.ConeGeometry(r, 1.6, 18).rotateX(Math.PI).translate(0, .8 + .0, 0), lam({ color: col })));   // tolva de abajo
    for (const [dx, dz] of [[-r * .7, -r * .7], [r * .7, -r * .7], [-r * .7, r * .7], [r * .7, r * .7]]) bx(sg, dx, 0, dz, .14, 1.8, .14, '#6a6f73');
    ctx.addCol(x - r, z - r, x + r, z + r);
    return [u, v, h + 1.6 + r * .7];
  };
  const chicos = [];
  for (const u of [-13, -8, -3]) for (const v of [13, 19.2]) chicos.push(silito(u, v, 2.2, 8.5));
  // noria (torre elevadora reticulada) con caños inclinados a los silitos y a los dos silos grandes
  const noria = (u, v, H, destinos) => {
    const [x, z] = P(u, v), t = group(x, z, RY);
    for (const [px, pz] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) poleIn(t, [px, 0, pz], [px, H, pz], .09, '#b8bcbf');
    for (let y = 1.5; y < H; y += 3){ poleIn(t, [-.9, y, -.9], [.9, y + 3, -.9], .05, '#b8bcbf'); poleIn(t, [-.9, y, .9], [.9, y + 3, .9], .05, '#b8bcbf'); poleIn(t, [-.9, y, -.9], [-.9, y + 3, .9], .05, '#b8bcbf'); }
    bx(t, 0, H, 0, 2.6, 2.2, 2.6, '#c9cdd0'); bx(t, 0, 0, 0, 2.2, 1.2, 2.2, '#7d8388');
    for (const [du, dv, dh] of destinos) poleIn(t, [0, H + .5, 0], [du - u, dh + .2, dv - v], .16, '#d6d9db');
    ctx.addCol(x - 1.3, z - 1.3, x + 1.3, z + 1.3);
  };
  noria(2.5, 9, 24, [...chicos, [-9.6, -11.1, 23], [6.6, -11.7, 23], [10.9, 20.3, 23]]);
  // secadora de granos (torre de chapa con ductos) y cintas transportadoras inclinadas
  { const [x, z] = P(-17, 6), sg = group(x, z, RY);
    bx(sg, 0, 0, 0, 3.2, 13, 3.2, '#c4c9cc'); bx(sg, 0, 13, 0, 3.6, .3, 3.6, '#8f979c'); for (let y = 1; y < 13; y += 1.3) bx(sg, 0, y, 1.62, 3.0, .08, .05, '#9aa1a6');
    bx(sg, 2.6, 0, 0, 2, 2.6, 2.4, '#7d8388'); cylIn(sg, 2.6, 3.6, 0, .5, 2, '#5d6266');
    ctx.addCol(x - 2.2, z - 2.2, x + 2.2, z + 2.2); }
  poleIn(g, [-15, 13, 6], [2.5, 22, 9], .14, '#d6d9db');                                 // de la secadora a la noria
  poleIn(g, [-20, .6, 22], [-13, 7, 19.2], .35, '#5a5f63'); poleIn(g, [-24, .4, 10], [-17, 6, 6], .35, '#5a5f63');   // cintas de carga
  // noria y cabezal de la batería de 10 silos galvanizados (junto al galpón grande)
  { const bat = []; for (let k = 0; k < 5; k++) for (const dv of [-4, 4]) bat.push([23 + k * 8, -13.7 + dv, 18]);
    noria(59, -13.7, 26, bat.filter((_, i) => i % 2 === 0 || i > 6)); }
  // tolva de descarga de camiones (rejilla en el piso) y tablero eléctrico
  bx(g, 2, .0, -20, 4.5, .08, 3.5, '#4a4f53'); for (let x = .1; x < 4; x += .35) bx(g, x, .09, -20, .05, .02, 3.3, '#2b2e31');
  bx(g, 12, 0, -4, 1.6, 2.1, .7, '#d9d6cf'); bx(g, 12, 2.1, -4, 1.8, .08, .9, '#8f979c');
  mapLabels.push([...P(5, -5), 'Planta de silos']);
}
