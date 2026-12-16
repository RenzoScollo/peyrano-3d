// Mástil central, las 4 plazas (ejercicios, Festival, juegos, pérgola) y letras PEYRANO
export function buildPlazas(ctx) {
  const {
    GRAVEL, MX, MZ, OSM, R, SCHOOL_GATE_Z, ST, THREE, addBench, addBush, addCol, addTree, anims, box, boxIn, bx, canvas, colLocal, cylIn, faceTo, fillPlants, flat, group, inner, keepRect, keepSeg, lam, lampSpots, mapRects, mapRoads, mesh, plazaBase, plazaRects, poleIn, roadLayer, scene, signIn, trims, walls
  } = ctx;

{
  box(MX, 0, MZ, 3.8, .3, 3.8, '#f1eee8');
  box(MX, .30, MZ, 3.0, .3, 3.0, '#f1eee8');
  mesh(new THREE.CylinderGeometry(.95, 1.45, 3.2, 4).translate(0, 1.6, 0), '#f6f4ef', MX, .60, MZ, Math.PI/4);
  for (const [dx, dz, ry] of [[0, 1.2, 0], [0, -1.2, Math.PI], [1.2, 0, Math.PI/2], [-1.2, 0, -Math.PI/2]])
    box(MX + dx, 1.45, MZ + dz, 1.1, .8, .12, '#6b6f74', ry);
  mesh(new THREE.CylinderGeometry(.07, .13, 11, 10).translate(0, 5.5, 0), '#e8e8e8', MX, 3.80, MZ);
  mesh(new THREE.SphereGeometry(.22, 10, 8), '#d4af37', MX, 14.95, MZ);
  // bandera
  const cv = document.createElement('canvas'); cv.width = 180; cv.height = 120;
  const c = cv.getContext('2d');
  c.fillStyle = '#74acdf'; c.fillRect(0, 0, 180, 120); c.fillStyle = '#fff'; c.fillRect(0, 40, 180, 40);
  c.fillStyle = '#f6b40e'; c.beginPath(); c.arc(90, 60, 11, 0, Math.PI*2); c.fill();
  const flagGeo = new THREE.PlaneGeometry(3.6, 2.4, 18, 8).translate(1.8, 0, 0);
  const base = flagGeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
  flag.map && (flag.map.colorSpace = THREE.SRGBColorSpace);
  flag.material.map.colorSpace = THREE.SRGBColorSpace;
  flag.position.set(MX + .08, 13.45, MZ); flag.rotation.y = .6; flag.castShadow = true; scene.add(flag);
  let flagT = 99;
  anims.push((t, dt = .016) => {
    if (ctx.camera) {
      const dx = ctx.camera.position.x - MX, dz = ctx.camera.position.z - MZ;
      if (dx * dx + dz * dz > 180 * 180) return;
    }
    if ((flagT += dt) < .032) return;
    flagT = 0;
    const a = flagGeo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3){ const x = base[i]; a[i+2] = Math.sin(x * 1.7 - t * 5 + base[i+1] * .4) * .25 * (x / 3.6); }
    flagGeo.attributes.position.needsUpdate = true; flagGeo.computeVertexNormals();
  });
  addCol(MX - 2.0, MZ - 2.0, MX + 2.0, MZ + 2.0);
  mapRects.push([MX - 2.0, MZ - 2.0, MX + 2.0, MZ + 2.0, '#f1eee8']);
}

// Plaza noroeste (4,2): máquinas de ejercicio en el medio
{
  const [x0, z0, x1, z1, cx, cz] = plazaBase(4, 2);
  flat.rect(cx - 10, cz - 10, cx + 10, cz + 10, .188, '#6f8290'); keepRect(cx - 11, cz - 11, cx + 11, cz + 11);
  for (const [ax, az, bx, bz] of [[x0, cz, cx - 10, cz], [x1, cz, cx + 10, cz], [cx, z0, cx, cz - 10], [cx, z1, cx, cz + 10]]){ flat.ribbon([[ax, az], [bx, bz]], 3, .192, GRAVEL); keepSeg(ax, az, bx, bz, 3.5); }
  const Y = '#f2c230', Gn = '#2e9a4a', Bl = '#2d6fb8';
  const build = [
    g => { poleIn(g, [-1, 0, 0], [-1, 2.3, 0], .06, Bl); poleIn(g, [1, 0, 0], [1, 2.3, 0], .06, Bl); poleIn(g, [-1.05, 2.2, 0], [1.05, 2.2, 0], .04, Y); },
    g => { for (const sx of [-.3, .3]){ poleIn(g, [sx, 0, -1], [sx, 1.15, -1], .05, Gn); poleIn(g, [sx, 0, 1], [sx, 1.15, 1], .05, Gn); poleIn(g, [sx, 1.15, -1.1], [sx, 1.15, 1.1], .04, Y); } },
    g => { poleIn(g, [0, 0, 0], [0, 1.9, 0], .08, Gn); poleIn(g, [-.55, 1.8, 0], [.55, 1.8, 0], .06, Gn);
           for (const sx of [-.45, .45]){ poleIn(g, [sx, 1.8, 0], [sx, .3, 0], .04, Y); boxIn(g, sx, .28, .12, .25, .05, .42, Y); poleIn(g, [sx, 1.8, 0], [sx, 1.5, .5], .03, Y); } },
    g => { boxIn(g, 0, .55, 0, .5, .08, 1.9, Y, -.3); poleIn(g, [0, 0, .8], [0, .8, .8], .05, Bl); poleIn(g, [0, 0, -.8], [0, .3, -.8], .05, Bl); },
    g => { poleIn(g, [0, 0, 0], [0, 1.3, 0], .07, Bl); poleIn(g, [-.45, 1.3, 0], [.45, 1.3, 0], .04, Y); cylIn(g, 0, .2, .55, .35, .06, Y); poleIn(g, [0, 0, .55], [0, .2, .55], .04, Bl); },
    g => { poleIn(g, [0, 0, 0], [0, 1.7, 0], .08, Gn); for (const sx of [-.3, .3]){ cylIn(g, sx, 1.45, 0, .42, .05, Y, Math.PI/2); poleIn(g, [sx * 1.1, 1.45, .3], [sx * 1.6, 1.45, .3], .03, Bl); } },
  ];
  build.forEach((fn, k) => {
    const a = k / build.length * Math.PI * 2 + .5, x = cx + Math.cos(a) * 6, z = cz + Math.sin(a) * 6;
    fn(group(x, z, faceTo(x, z, cx, cz)));
    addCol(x - 1, z - 1, x + 1, z + 1);
  });
  for (const [x, z] of [[cx - 8.5, cz - 8.5], [cx + 8.5, cz + 8.5]]) addBench(x, z, faceTo(x, z, cx, cz));
  // frente libre para el museo y salida trasera de los bomberos
  flat.rect(x0, -365, x0 + 10, -357, .192, '#b9b1a3'); keepRect(x0, -370, x0 + 14, -352);
  flat.rect(x0, -394, x0 + 9, -376, .192, '#bdb6a8'); keepRect(x0, -398, x0 + 11, -372);
  fillPlants(x0 + 3, z0 + 3, x1 - 3, z1 - 3, 140);
}

// Plaza noreste (5,2): escenario del Festival en diagonal con el cartel arriba del escenario
{
  const [x0, z0, x1, z1, cx, cz] = plazaBase(5, 2);
  const sx0 = x0 + 4, sx1 = x1 - 4, sz0 = z0 + 4, sz1 = z1 - 4;
  flat.rect(sx0, sz0, sx1, sz1, .188, '#c9c6bf'); keepRect(sx0 - 1, sz0 - 1, sx1 + 1, sz1 + 1);
  for (let x = sx0 + 5; x < sx1; x += 5) flat.rect(x - .05, sz0, x + .05, sz1, .191, '#b3afa7');
  for (let z = sz0 + 5; z < sz1; z += 5) flat.rect(sx0, z - .05, sx1, z + .05, .191, '#b3afa7');
  // Escenario en diagonal en la esquina NE de la plaza, mirando al SO (hacia el mástil y la avenida)
  const stx = sx1 - 7.5, stz = sz0 + 7.5;
  const sg = group(stx, stz, -Math.PI / 4);
  bx(sg, 0, 0, 0, 12, 1.1, 7.2, '#9e8e7a');                       // tarima baja de piedra/ladrillo
  bx(sg, 0, 1.1, -3.1, 11.4, 4.95, .35, '#191c20');               // fondo negro hasta el tope del techo
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) bx(sg, s * (6.2 + k * .35), 0, 1.5, .35, 1.1 - k * .26, 2.2, '#8f8a81');
  for (const [px, pz] of [[-5.7, -3.3], [5.7, -3.3], [-5.7, 3.3], [5.7, 3.3], [-5.7, 0], [5.7, 0]]) bx(sg, px, 1.1, pz, .26, 4.9, .26, '#6f7780');
  for (const pz of [-3.3, 0, 3.1]) bx(sg, 0, 5.8, pz, 11.8, .28, .16, '#6f7780');
  for (const px of [-5.7, 5.7]) bx(sg, px, 5.8, 0, .16, .28, 6.8, '#6f7780');
  bx(sg, 0, 6.08, -.15, 12.2, .14, 7.0, '#b9bec4');               // techo metálico detrás del cartel (no lo atraviesa)
  // Cartel "Festival Folklórico de Peyrano" limpio al frente
  bx(sg, 0, 5.55, 3.65, 12.4, 1.18, .16, '#cfd8e0');
  signIn(sg, 'Festival Folklórico de Peyrano', 0, 6.14, 3.76, 12.0, 1.0, '#cfd8e0', '#1d3958');
  signIn(sg, 'Festival Folklórico de Peyrano', 0, 6.14, 3.54, 12.0, 1.0, '#cfd8e0', '#1d3958', Math.PI);
  colLocal(sg, -6.4, -3.8, 6.4, 3.8, '#a19c93');
  for (const [x, z] of [[sx0, sz0], [sx1, sz0], [sx0, sz1], [sx1, sz1]]) lampSpots.push([x, z]);
  mapRects.push([sx0, sz0, sx1, sz1, '#c9c6bf']);
  fillPlants(x0 + 3, z0 + 3, x1 - 3, z1 - 3, 95);
}

// Plaza suroeste (4,3): juegos para niños

{
  const [x0, z0, x1, z1, cx, cz] = plazaBase(4, 3);
  flat.rect(cx - 15, cz - 12, cx + 15, cz + 12, .188, '#b5553f'); keepRect(cx - 16, cz - 13, cx + 16, cz + 13);
  flat.ribbon([[x1 - 1.5, z0 + 1.5], [cx + 15, cz - 12]], 3, .193, GRAVEL); keepSeg(x1, z0, cx + 15, cz - 12, 3.5);
  flat.ribbon([[x0, Math.max(z0 + 4, Math.min(z1 - 4, SCHOOL_GATE_Z))], [cx - 15, cz + 6]], 3.5, .193, GRAVEL); keepSeg(x0, Math.max(z0 + 4, Math.min(z1 - 4, SCHOOL_GATE_Z)), cx - 15, cz + 6, 4);
  // torre con tobogán de tubo
  { const g = group(cx - 8, cz - 5), T = 2.2;
    for (const [px, pz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) poleIn(g, [px, 0, pz], [px, 3.4, pz], .07, '#f2c230');
    boxIn(g, 0, T, 0, 2.2, .15, 2.2, '#3a8f4a');
    for (const pz of [-1, 1]) boxIn(g, 0, T + .45, pz, 2, .5, .06, '#d8392b');
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.2, 4).translate(0, .6, 0), lam({ color: 0xd8392b })); roof.position.y = 3.4; roof.rotation.y = Math.PI/4; roof.castShadow = true; g.add(roof);
    poleIn(g, [-1.1, 0, -.35], [-1.6, T, -.35], .04, '#2d6fb8'); poleIn(g, [-1.1, 0, .35], [-1.6, T, .35], .04, '#2d6fb8');
    for (let k = 1; k < 6; k++){ const t = k / 6; poleIn(g, [-1.1 - .5*t, T*t, -.35], [-1.1 - .5*t, T*t, .35], .03, '#2d6fb8'); }
    const pts = []; for (let k = 0; k <= 30; k++){ const t = k / 30, a = Math.PI + t * Math.PI * 1.6; pts.push(new THREE.Vector3(2.7 + Math.cos(a) * 1.8, T + .4 - t * 2.1, Math.sin(a) * 1.8)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .48, 14, false), lam({ color: 0x2a7fd4, side: THREE.DoubleSide })); tube.castShadow = true; g.add(tube);
    addCol(cx - 9.8, cz - 6.2, cx - 6.8, cz - 3.8); addCol(cx - 6.6, cz - 7, cx - 3.3, cz - 3);
  }
  // hamacas
  { const g = group(cx + 8, cz - 6);
    for (const sx of [-3, 3]){ poleIn(g, [sx, 0, -1.2], [sx, 2.7, 0], .07, '#2d6fb8'); poleIn(g, [sx, 0, 1.2], [sx, 2.7, 0], .07, '#2d6fb8'); }
    poleIn(g, [-3.1, 2.7, 0], [3.1, 2.7, 0], .08, '#f2c230');
    for (const [k, sx] of [[0, -1.4], [1, 1.4]]){
      const p = new THREE.Group(); p.position.set(sx, 2.7, 0); g.add(p);
      poleIn(p, [-.25, 0, 0], [-.25, -2.15, 0], .015, '#888'); poleIn(p, [.25, 0, 0], [.25, -2.15, 0], .015, '#888');
      boxIn(p, 0, -2.18, 0, .65, .06, .3, '#d8392b');
      anims.push(t => { p.rotation.x = Math.sin(t * 2.2 + k * 1.7) * .35; });
    }
    addCol(cx + 4.8, cz - 7.4, cx + 11.2, cz - 4.6);
  }
  // sube y baja
  { const g = group(cx + 8, cz + 6);
    boxIn(g, 0, .25, 0, .35, .5, .35, '#2d6fb8');
    const p = new THREE.Group(); p.position.y = .55; g.add(p);
    boxIn(p, 0, 0, 0, 4.2, .1, .35, '#f2c230');
    for (const sx of [-1.7, 1.7]) poleIn(p, [sx, 0, -.15], [sx, .45, -.15], .03, '#d8392b');
    anims.push(t => { p.rotation.z = Math.sin(t * 1.6) * .22; });
    addCol(cx + 7.6, cz + 5.6, cx + 8.4, cz + 6.4);
  }
  // calesita
  { const g = group(cx - 8, cz + 6);
    const p = new THREE.Group(); g.add(p);
    cylIn(p, 0, .35, 0, 1.9, .15, '#e04b3a');
    poleIn(p, [0, 0, 0], [0, 1.2, 0], .06, '#f2c230');
    for (let k = 0; k < 4; k++){ const a = k * Math.PI / 2; poleIn(p, [0, 1.1, 0], [Math.cos(a) * 1.7, .9, Math.sin(a) * 1.7], .04, '#f2c230'); poleIn(p, [Math.cos(a) * 1.7, .42, Math.sin(a) * 1.7], [Math.cos(a) * 1.7, .9, Math.sin(a) * 1.7], .04, '#f2c230'); }
    anims.push((t, dt) => { p.rotation.y += dt * .9; });
    addCol(cx - 9.6, cz + 4.4, cx - 6.4, cz + 7.6);
  }
  // arenero
  flat.rect(cx - 2.5, cz - 2.5, cx + 2.5, cz + 2.5, .193, '#e3cf9a');
  for (const [x, z, sx, sz] of [[cx, cz - 2.5, 5.3, .3], [cx, cz + 2.5, 5.3, .3], [cx - 2.5, cz, .3, 5.3], [cx + 2.5, cz, .3, 5.3]]) trims.add(x, 0, z, sx, .3, sz, 0, '#c9c3b5');
  for (const dz of [-6, 0, 6]) addBench(cx + 17, cz + dz, faceTo(cx + 17, 0, cx, 0));
  for (const dz of [-8, -2]) addBench(cx - 17, cz + dz, faceTo(cx - 17, 0, cx, 0));
  fillPlants(x0 + 3, z0 + 3, x1 - 3, z1 - 3, 110);
}

// Plaza sureste (5,3) ("Plaza 2"): camino en diagonal con pérgola de arcos blancos, mesas de cemento y árboles altos
{
  const [x0, z0, x1, z1] = plazaBase(5, 3);
  for (const r of [[x0+5, z0+5, x1-5, z0+8], [x0+5, z1-8, x1-5, z1-5], [x0+5, z0+5, x0+8, z1-5], [x1-8, z0+5, x1-5, z1-5]]){ flat.rect(...r, .191, GRAVEL); keepRect(r[0] - .8, r[1] - .8, r[2] + .8, r[3] + .8); }
  flat.ribbon([[x0 + 1.5, z0 + 1.5], [x1 - 1.5, z1 - 1.5]], 4, .193, GRAVEL); keepSeg(x0, z0, x1, z1, 5.5);
  const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
  // Pérgola de arcos metálicos blancos sobre el camino diagonal
  const pg = group((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(dx, dz));
  for (let u = -9; u <= 9; u += 3){
    for (const sx of [-2.2, 2.2]) poleIn(pg, [sx, 0, u], [sx, 2.3, u], .05, '#e8ecee');
    for (let k = 0; k < 8; k++){
      const a0 = k / 8 * Math.PI, a1 = (k + 1) / 8 * Math.PI;
      poleIn(pg, [Math.cos(a0) * 2.2, 2.3 + Math.sin(a0) * 1.45, u], [Math.cos(a1) * 2.2, 2.3 + Math.sin(a1) * 1.45, u], .04, '#e8ecee');
    }
  }
  for (const sx of [-2.2, 2.2]) poleIn(pg, [sx, 2.3, -9], [sx, 2.3, 9], .035, '#e8ecee');
  poleIn(pg, [0, 3.75, -9], [0, 3.75, 9], .035, '#e8ecee');
  // Mesas de cemento con banquitos + bancos de plaza
  for (const t of [.32, .68]) for (const s of [-1, 1]){
    const x = x0 + dx * t + nx * 4.4 * s, z = z0 + dz * t + nz * 4.4 * s;
    if (s > 0){
      const tg = group(x, z);
      bx(tg, 0, 0, 0, .55, .75, .55, '#d5d1c8'); bx(tg, 0, .75, 0, 1.35, .1, 1.35, '#e2dfd7');
      for (const [bx2, bz2] of [[-1.05, 0], [1.05, 0], [0, -1.05], [0, 1.05]]) bx(tg, bx2, 0, bz2, .42, .45, .42, '#d5d1c8');
      addCol(x - 1.2, z - 1.2, x + 1.2, z + 1.2);
    } else addBench(x, z, Math.atan2(-nx * s, -nz * s));
  }
  fillPlants(x0 + 3, z0 + 3, x1 - 3, z1 - 3, 160);
}


// Mini monumento "PEYRANO" en la cabecera redondeada del cantero de Bv. Lavalle, frente al mástil (3 fotos Street View):
// base de hormigón con rampa inclinada + 2 placas conmemorativas, 7 pilares verticales acanalados con letras celestes "PEYRANO",
// cantero semicircular con cordón amarillo, cerquito verde de arquitos, lavandas/romeros, yucas y farola roja detrás
{
  const g = group(15.2, MZ);   // local -x = hacia el mástil, +x = hacia el bulevar Lavalle
  // Cantero redondeado en la cabecera con cordón amarillo y tierra/césped encima del cantero del bulevar (cero Z-fighting!)
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.95, .30, 32).translate(0, .15, 0), lam({ color: 0xd8b13a }));
  curb.position.set(-.45, 0, 0); curb.scale.set(1.02, 1, .86); curb.receiveShadow = true; g.add(curb);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.66, .32, 32).translate(0, .16, 0), lam({ color: 0x525a3c }));
  soil.position.set(-.45, 0, 0); soil.scale.set(1.02, 1, .86); soil.receiveShadow = true; g.add(soil);

  // Cerquito bajo verde de arquitos bordeando todo el semicírculo delantero (mirando al mástil)
  const FCOL = '#2e5d3a';
  for (let k = 0; k <= 20; k++) {
    const a = Math.PI * .52 + (k / 20) * Math.PI * .96;
    const fx = -.45 + Math.cos(a) * 2.52 * 1.02, fz = Math.sin(a) * 2.52 * .86;
    poleIn(g, [fx, .30, fz], [fx, .62, fz], .014, FCOL);
    if (k < 20) {
      const a2 = Math.PI * .52 + ((k + 1) / 20) * Math.PI * .96;
      const fx2 = -.45 + Math.cos(a2) * 2.52 * 1.02, fz2 = Math.sin(a2) * 2.52 * .86;
      poleIn(g, [fx, .60, fz], [fx2, .60, fz2], .012, FCOL);
      poleIn(g, [fx, .44, fz], [fx2, .44, fz2], .010, FCOL);
    }
  }

  // Base escalonada + rampa frontal inclinada de hormigón (ExtrudeGeometry) + 2 placas oscuras sobre la rampa
  const CONC = '#cdd2d6', CONCD = '#aeb4ba';
  bx(g, -1.22, .30, 0, .60, .16, 2.25, '#c2c7cc');             // escalón bajo delantero (x = -1.52..-0.92)
  { const rSh = new THREE.Shape();
    rSh.moveTo(0, 0); rSh.lineTo(.92, 0); rSh.lineTo(.92, .68); rSh.lineTo(0, .16); rSh.closePath();
    const rMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(rSh, { depth: 2.84, bevelEnabled: false }), lam({ color: '#cfd4d8' }));
    rMesh.position.set(-.92, .30, -1.42); rMesh.castShadow = rMesh.receiveShadow = true; g.add(rMesh); }
  const rAng = Math.atan2(.52, .92);                            // ángulo exacto de la rampa (~29.5°)
  for (const pz of [-.56, .56]) {
    boxIn(g, -.46, .74, pz, .48, .04, .68, '#b8bec4', 0, rAng); // marco placa
    boxIn(g, -.48, .77, pz, .42, .03, .60, '#3e3a35', 0, rAng); // placa oscura conmemorativa
  }

  // Respaldo de hormigón sin solapes + 7 pilares verticales acanalados con letras celestes "PEYRANO"
  bx(g, .19, .30, 0, .38, 1.58, 3.16, CONCD);                   // núcleo oscuro entre ranuras verticales (x = 0.00..0.38)
  bx(g, .53, .30, 0, .30, 1.62, 3.24, CONC);                    // cara trasera limpia (x = 0.38..0.68)
  [...'PEYRANO'].forEach((ch, i) => {
    const z = -1.32 + i * .44;
    bx(g, -.02, .88, z, .22, 1.04, .35, CONC);                  // pilar vertical en relieve con ranura de 9 cm entre letras
    signIn(g, ch, -.155, 1.66, z, .31, .40, CONC, '#4c8ec9', -Math.PI / 2);
  });

  // Cantero tupido de lavandas, romeros y arbustos bajos rodeando el monumento
  const bushCols = ['#3c6132', '#5b6c5a', '#6d776f', '#4a6b3a', '#7c7682', '#335429'];
  const spots = [
    [-2.15, -.75, .52], [-2.28, 0, .58], [-2.12, .78, .54], [-1.72, -1.42, .56], [-1.68, 1.44, .58],
    [-1.48, -.88, .48], [-1.52, -.28, .46], [-1.50, .35, .50], [-1.45, .95, .48],
    [-.85, -1.82, .62], [-.82, 1.80, .64], [-.15, -1.92, .58], [-.12, 1.92, .60],
    [.55, -1.68, .54], [.60, 1.65, .56], [-1.95, -1.18, .44], [-1.92, 1.18, .46]
  ];
  spots.forEach(([bx2, bz2, r], idx) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), lam({ color: bushCols[idx % bushCols.length] }));
    m.position.set(bx2, .30 + r * .62, bz2); m.scale.set(1.15, .82, 1.15); m.rotation.y = idx * .9;
    m.castShadow = m.receiveShadow = true; g.add(m);
  });

  // 2 yucas/palmeritas en punta verde oscuro detrás del monumento
  for (const [yx, yz, yh] of [[1.25, -.45, 1.35], [1.45, .48, 1.15]]) {
    poleIn(g, [yx, .30, yz], [yx, .30 + yh, yz], .09, '#5e4c3a');
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.ConeGeometry(.14, .88, 4), lam({ color: k % 2 ? '#2c5424' : '#3a682e' }));
      fr.position.set(yx + Math.cos(a) * .34, .30 + yh + .18 + (k % 2) * .16, yz + Math.sin(a) * .34);
      fr.rotation.z = -Math.cos(a) * .78; fr.rotation.x = Math.sin(a) * .78;
      g.add(fr);
    }
  }

  addCol(12.6, MZ - 2.3, 17.5, MZ + 2.3);
}

// ---- Cuatro plazas de Bv. Independencia × Bv. Lavalle (i = 2, j = 3; centro -292.5, -340):
// · Las 2 de abajo ((1,3) SO y (2,3) SE) tienen calle perimetral en L de ripio (empalma al ras sin pisar Bv. Lavalle) y cordón sin vereda.
// · La superior izquierda ((1,2) NO) sin calle interna, subdividida con alambrado.
// · La superior derecha ((2,2) NE) se arma completa en src/blocks/lavalle_sf_mong_ind.js.
{
  const IX = -292.5, IZ = -340, PSZ = 50, RW = 7.5, hw = RW / 2;
  const fg = group(0, 0);
  const alamSub = (ax, az, bx2, bz) => {
    const L = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.round(L / 3.2)), H = 1.65;
    for (let i = 0; i <= n; i++){
      const px = ax + (bx2 - ax) * i / n, pz = az + (bz - az) * i / n;
      walls.add(px, 0, pz, .10, H, .10, 0, '#9a968e');
    }
    for (const y of [.40, .82, 1.24, 1.58]) poleIn(fg, [ax, y, az], [bx2, y, bz], .014, '#8d949a');
    addCol(Math.min(ax, bx2) - .08, Math.min(az, bz) - .08, Math.max(ax, bx2) + .08, Math.max(az, bz) + .08);
  };
  const curbLine = (ax, az, bx2, bz) => {
    const L = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.ceil(L / 9)), step = L / n, horiz = Math.abs(bx2 - ax) > Math.abs(bz - az);
    for (let k = 0; k < n; k++){
      const t = (k + .5) / n, x = ax + (bx2 - ax) * t, z = az + (bz - az) * t;
      trims.add(x, -.04, z, horiz ? step + .02 : .14, .285, horiz ? .14 : step + .02, 0, '#a9aaa8');
    }
  };
  const gravelPatches = (x0, z0, x1, z1) => {
    let seed = Math.abs(Math.round(x0 * 13 + z0 * 31)) || 1;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const horiz = (x1 - x0) > (z1 - z0);
    if (horiz){
      for (let u = x0 + 1; u < x1 - 2; u += 4 + rnd() * 5){
        const w = 1.4 + rnd() * 2.2, l = 2 + rnd() * 3.5, z = z0 + .8 + rnd() * (z1 - z0 - 1.6 - w);
        flat.rect(u, Math.max(z0 + .3, z), Math.min(x1 - .3, u + l), Math.min(z1 - .3, z + w), .027, rnd() < .5 ? '#66696e' : '#8b8f94');
      }
    } else {
      for (let u = z0 + 1; u < z1 - 2; u += 4 + rnd() * 5){
        const w = 1.4 + rnd() * 2.2, l = 2 + rnd() * 3.5, x = x0 + .8 + rnd() * (x1 - x0 - 1.6 - w);
        flat.rect(Math.max(x0 + .3, x), u, Math.min(x1 - .3, x + w), Math.min(z1 - .3, u + l), .027, rnd() < .5 ? '#66696e' : '#8b8f94');
      }
    }
  };
  for (const [i, j] of [[1, 2], [2, 2], [1, 3], [2, 3]]){
    const [bx0, bz0, bx1, bz1] = inner(i, j);
    const nx = Math.abs(bx0 - IX) < Math.abs(bx1 - IX), nz = Math.abs(bz0 - IZ) < Math.abs(bz1 - IZ);
    const rx0 = nx ? bx0 : bx1 - PSZ, rx1 = nx ? bx0 + PSZ : bx1;
    const rz0 = nz ? bz0 : bz1 - PSZ, rz1 = nz ? bz0 + PSZ : bz1;
    plazaRects.push([rx0, rz0, rx1, rz1]);
    if (j === 3){
      // Plazas inferiores (SO y SE): calle perimetral en L de ripio (empalma al ras sin pisar Bv. Lavalle ni Bv. Independencia) + cordones sin vereda
      const ex = nx ? rx1 - hw : rx0 + hw, ez = rz1 - hw;
      const zLavEdge = -331.5, xIndEdge = nx ? -284.0 : -301.0;
      const vx0 = ex - hw, vx1 = ex + hw, vz0 = zLavEdge, vz1 = ez + hw;
      const hx0 = Math.min(xIndEdge, ex - hw), hx1 = Math.max(xIndEdge, ex + hw), hz0 = ez - hw, hz1 = ez + hw;
      roadLayer.addRect(vx0, vz0, vx1, vz1, 32, ST.gravel.c);
      roadLayer.addRect(hx0, hz0, hx1, hz1, 32, ST.gravel.c);
      gravelPatches(vx0, vz0, vx1, vz1);
      gravelPatches(hx0, hz0, hx1, hz1);
      mapRoads.push({ pts: [[ex, zLavEdge], [ex, ez], [xIndEdge, ez]], w: RW, col: ST.gravel.map, y: .12 });
      const x0 = nx ? -284.0 : rx0 + RW, x1 = nx ? rx1 - RW : -301.0, z0 = -331.5, z1 = rz1 - RW;
      flat.rect(x0, z0, x1, z1, .025, '#5f9140');
      const cxEdge = nx ? x1 : x0;
      curbLine(cxEdge, z0, cxEdge, z1);
      curbLine(x0, z1, x1, z1);
      curbLine(nx ? x0 : x1, z0, nx ? x0 : x1, z1);
      if (nx) curbLine(x0, z0, x1, z0);
      mapRects.push([x0, z0, x1, z1, '#3f9a3a']);
      // Árboles perimetrales frondosos verdes (según satélite y Street View)
      const GCOLS = ['#2e6b28', '#3a7a30', '#34702c', '#428236', '#285e23'];
      const pTree = (tx, tz, sc, k) => addTree(tx, tz, sc, false, [GCOLS[k % GCOLS.length]], '#5b4a3a', .02);
      if (!nx){
        // Plaza SO (1,3): fila densa sobre Bv. Independencia + 3 arbolitos chicos aislados
        [-326.0, -320.0, -314.0, -308.0, -302.0, -296.0, -290.5].forEach((tz, k) => pTree(x1 - 2.2, tz, 1.15 + (k % 3) * .10, k));
        [[-336.5, -324.0, .55], [-334.5, -310.0, .52], [-322.0, -324.5, .58]].forEach(([tx, tz, sc], k) => pTree(tx, tz, sc, k + 2));
      } else {
        // Plaza SE (2,3): corona perimetral verde en los 4 bordes, centro abierto
        [-274.5, -267.5, -260.5, -253.5, -245.5].forEach((tx, k) => pTree(tx, z0 + 2.3, 1.18 + (k % 3) * .10, k));
        [-324.0, -317.0, -310.0, -292.0].forEach((tz, k) => pTree(x0 + 2.5, tz, 1.22 + (k % 2) * .14, k + 1));
        [-279.0, -272.0, -265.0, -258.0, -251.0, -244.0, -239.5].forEach((tx, k) => pTree(tx, z1 - 2.3, 1.20 + (k % 3) * .10, k + 2));
        [-295.0, -302.0, -309.0, -316.0, -323.0].forEach((tz, k) => pTree(x1 - 2.3, tz, 1.18 + (k % 3) * .10, k + 3));
      }
    } else if (!nx){
      // Plaza superior izquierda (NO): pasto al ras (sin hueco con el piso), subdividida con alambrado
      const gx0 = rx0, gx1 = -301.0, gz1 = -348.5;
      flat.rect(gx0, rz0, gx1, gz1, .025, '#5f9140');
      mapRects.push([gx0, rz0, gx1, gz1, '#3f9a3a']);
      const fx = rx0;
      alamSub(fx, rz0, fx, gz1);
      alamSub(gx0, rz0, gx1, rz0);
    }
  }
}

// Acceso a Peyrano (traza real curva de OSM hasta el empalme con la Ruta 18)
}
