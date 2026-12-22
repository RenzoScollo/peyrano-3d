// LOD (nivel de detalle) por distancia a la cámara + mipmaps.
// Cada cosa registrada tiene 2 o más versiones de su geometría y se le cambia sola según a cuántos metros está de la cámara:
// · instanciadas (árboles, postes, alambrados): una versión con menos polígonos por grupo de copias -> inst()
// · zonas de edificios fusionados: sin las piezas que de lejos miden menos de un pixel y con las curvas simplificadas -> swap()
// · autos: las piezas fijas se dibujan juntas (una llamada en vez de decenas) y de lejos todo el auto es una malla liviana -> addCar()
// · personajes de los otros jugadores: cada brazo, pierna y el cuerpo van en una sola malla -> addAvatar()
// Nada se agrega ni se saca de la escena al cambiar de nivel: solo se apunta a otra geometría, así no hay tirones.
// Hay un margen del 12 % entre ir y volver para que no parpadee justo en el límite. Con la mira telescópica cuenta el zoom.
export function createLod({ THREE, scene, camera, renderer }) {
  const HYST = 1.12, items = [], cars = new Map(), carGeo = new Map();
  let k = 1, acc = 99, texAcc = 28;
  const stats = { total: 0, low: 0, tex: 0 };
  const tris = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
  const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4();

  // ---------- geometrías livianas ----------
  // versión con menos gajos de una geometría de Three (cilindro, esfera, cono, toro...); null si no hay nada que ahorrar
  function simpler(g) {
    const p = g.parameters; if (!p) return null;
    const c = (n, max) => Math.min(n, max);
    let o = null;
    if (g.type === 'CylinderGeometry') o = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, c(p.radialSegments, 6), 1, p.openEnded, p.thetaStart, p.thetaLength);
    else if (g.type === 'ConeGeometry') o = new THREE.ConeGeometry(p.radius, p.height, c(p.radialSegments, 6), 1, p.openEnded, p.thetaStart, p.thetaLength);
    else if (g.type === 'SphereGeometry') o = new THREE.SphereGeometry(p.radius, c(p.widthSegments, 7), c(p.heightSegments, 5), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
    else if (g.type === 'TorusGeometry') o = new THREE.TorusGeometry(p.radius, p.tube, c(p.radialSegments, 3), c(p.tubularSegments, 10), p.arc);
    else if (g.type === 'CapsuleGeometry') o = new THREE.CapsuleGeometry(p.radius, p.length, 1, c(p.radialSegments, 6));
    else if (g.type === 'CircleGeometry') o = new THREE.CircleGeometry(p.radius, c(p.segments, 9), p.thetaStart, p.thetaLength);
    if (!o || tris(o) >= tris(g) * .8) { o?.dispose(); return null; }
    // si al original lo movieron o giraron después de crearlo (rotateX, translate), los parámetros ya no alcanzan: se compara la caja
    g.computeBoundingBox(); o.computeBoundingBox();
    const a = g.boundingBox, b = o.boundingBox, s = a.getSize(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
    const L = Math.max(s.x, s.y, s.z), near = (x, y) => Math.abs(x - y) < L * .16;
    if (near(s.x, t.x) && near(s.y, t.y) && near(s.z, t.z)) {
      const ca = a.getCenter(new THREE.Vector3()), cb = b.getCenter(new THREE.Vector3()); o.translate(ca.x - cb.x, ca.y - cb.y, ca.z - cb.z);
      return o;
    }
    // giro de 90° (cilindros acostados): se prueba en los otros dos ejes
    for (const r of ['rotateX', 'rotateZ']) {
      const q = o.clone()[r](Math.PI / 2); q.computeBoundingBox(); const u = q.boundingBox.getSize(new THREE.Vector3());
      const radTop = p.radiusTop, sym = radTop === undefined || radTop === p.radiusBottom;
      if (sym && g.type !== 'ConeGeometry' && near(s.x, u.x) && near(s.y, u.y) && near(s.z, u.z)) {
        const ca = a.getCenter(new THREE.Vector3()), cb = q.boundingBox.getCenter(new THREE.Vector3()); q.translate(ca.x - cb.x, ca.y - cb.y, ca.z - cb.z);
        o.dispose(); return q;
      }
      q.dispose();
    }
    o.dispose(); return null;
  }
  const simplerMemo = new WeakMap();
  const simple = g => { if (!simplerMemo.has(g)) simplerMemo.set(g, simpler(g)); return simplerMemo.get(g); };
  // medidas reales de una pieza ya ubicada (de mayor a menor)
  function sizes(g, m) {
    if (!g.boundingBox) g.computeBoundingBox();
    const s = g.boundingBox.getSize(_v), e = m.elements;
    return [s.x * Math.hypot(e[0], e[1], e[2]), s.y * Math.hypot(e[4], e[5], e[6]), s.z * Math.hypot(e[8], e[9], e[10])].sort((a, b) => b - a);
  }
  // ¿de lejos no llega a un pixel? (varillas, manijas, molduras)
  const tiny = (g, m, thin, small) => { const [a, b] = sizes(g, m); return b < thin || a < small; };
  // junta piezas [{ g, m, c }] (geometría, matriz, color) en una sola; col = false: sin color por vértice
  function join(parts, col = true) {
    let n = 0; const gs = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); if (!g.attributes.normal) g.computeVertexNormals(); g.applyMatrix4(p.m); n += g.attributes.position.count; return g; });
    if (!n) return null;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = col ? new Float32Array(n * 3) : null; let o = 0;
    gs.forEach((g, i) => {
      const q = g.attributes.position.count; P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o);
      if (C) { const c = parts[i].c; for (let j = 0; j < q; j++) { C[o + j * 3] = c.r; C[o + j * 3 + 1] = c.g; C[o + j * 3 + 2] = c.b; } }
      o += q * 3; g.dispose();
    });
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    if (C) r.setAttribute('color', new THREE.BufferAttribute(C, 3));
    r.computeBoundingSphere();
    return r;
  }

  // ---------- registro ----------
  // levels: [[desde qué distancia, geometría], ...]; la geometría de cerca es la que ya tiene. null = no se dibuja
  function swap(mesh, levels) {
    const bs = mesh.boundingSphere || mesh.geometry.boundingSphere || (mesh.geometry.computeBoundingSphere(), mesh.geometry.boundingSphere);
    const c = bs.center.clone(); if (!mesh.isInstancedMesh) c.applyMatrix4(mesh.matrixWorld);
    items.push({ mesh, x: c.x, y: c.y, z: c.z, r: bs.radius, base: mesh.geometry, levels, lv: 0 });
  }
  const inst = (meshes, levels) => { for (const m of meshes || []) if (m.count && m.boundingSphere) swap(m, levels); };

  // piezas que se pueden juntar sin que cambie nada a la vista: opacas, sin textura, sin brillo propio
  const plain = o => o.isMesh && !o.isInstancedMesh && o.visible && !o.children.length && o.geometry?.attributes?.position && !Array.isArray(o.material)
    && o.material.isMeshLambertMaterial && !o.material.map && !o.material.transparent && !o.material.vertexColors && !o.material.flatShading && !o.material.polygonOffset && o.material.side === THREE.FrontSide && o.material.emissive.getHex() === 0 && !o.userData.noLod;
  function collect(root, stops, out = []) {
    for (const c of root.children) { if (stops.has(c) || !c.visible) continue; if (plain(c)) out.push(c); else if (c.children.length) collect(c, stops, out); }
    return out;
  }
  const local = (o, inv) => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
  const vcMat = flat => new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: flat });
  function addTo(root, geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.userData.lod = true; root.add(m); return m; }

  // ---------- autos ----------
  function addCar(key, model) {
    const g = model.g; if (cars.has(g)) return;
    g.updateMatrixWorld(true); _i.copy(g.matrixWorld).invert();
    const stops = new Set([...(model.flames || []), ...(model.moving || [])]), wheels = [];   // moving: piezas que se mueven o se caen (alerones del F1)
    for (const w of model.wheels || []) { let p = w; while (p.parent && p.parent !== g) p = p.parent; if (p.parent === g) { stops.add(p); wheels.push(p); } }
    const body = collect(g, stops);
    if (body.length < 3) return;
    let G = carGeo.get(key);
    if (!G) {   // la primera vez que aparece cada modelo; los demás del mismo modelo comparten las geometrías
      const part = (o, low) => ({ g: low && simple(o.geometry) || o.geometry, m: local(o, _i), c: o.material.color });
      const isB = o => o.material === model.bodyMat, wh = wheels.flatMap(w => collect(w, new Set()));
      const far = [...body, ...wh].filter(o => !tiny(o.geometry, o.matrixWorld, .09, .16));
      carGeo.set(key, G = {
        n: body.length,
        paint: join(body.filter(isB).map(o => part(o)), false), rest: join(body.filter(o => !isB(o)).map(o => part(o))),
        paintF: join(far.filter(isB).map(o => part(o, true)), false), restF: join(far.filter(o => !isB(o)).map(o => part(o, true))),
      });
    }
    if (G.n !== body.length || !G.paint || !G.rest || !G.paintF || !G.restF) return;
    for (const o of body) g.remove(o), o.parent?.remove(o);
    const e = { g, G, wheels, paint: addTo(g, G.paint, model.bodyMat), rest: addTo(g, G.rest, vcMat(false)), extra: g.children.filter(c => c.isMesh && !c.userData.lod && !stops.has(c)), far: false };
    cars.set(g, e);
    // motos: las ruedas y el tren delantero tienen muchas piezas chicas; cada grupo que se mueve queda en una o dos piezas
    if (model.groups) {
      const all = new Set(model.groups), P = G.groups ||= [];
      model.groups.forEach((root, i) => {
        const s = new Set(all); s.delete(root);
        const list = collect(root, s); root.updateWorldMatrix(true, false); _i.copy(root.matrixWorld).invert();
        const q = P[i] ||= [true, false].map(b => { const l = list.filter(o => (o.material === model.bodyMat) === b); return l.length ? join(l.map(o => ({ g: o.geometry, m: local(o, _i), c: o.material.color })), !b) : null; });
        for (const o of list) o.parent.remove(o);
        if (q[0]) addTo(root, q[0], model.bodyMat); if (q[1]) addTo(root, q[1], e.rest.material);
      });
    }
  }
  // ---------- personajes ----------
  function addAvatar(av) {
    const limbs = [av.legL, av.legR, av.armL, av.armR, av.kneeL, av.kneeR, av.elbowL, av.elbowR, av.head, av.body].filter(Boolean), stops = new Set(limbs);
    av.g.updateMatrixWorld(true);
    for (const root of [...new Set([av.g, ...limbs])]) {
      const s = new Set(stops); s.delete(root);
      const list = collect(root, s); if (list.length < 2) continue;
      _i.copy(root.matrixWorld).invert();
      const geo = join(list.map(o => ({ g: o.geometry, m: local(o, _i), c: o.material.color })));
      const sh = list.some(o => o.castShadow);
      for (const o of list) { o.parent.remove(o); o.geometry.dispose(); }
      const m = addTo(root, geo, vcMat(false)); m.castShadow = sh; av._mats?.push(m.material);
    }
  }
  function remove(g) { const e = cars.get(g); if (e) { e.rest.material.dispose(); cars.delete(g); } }

  // ---------- mipmaps ----------
  // De lejos la GPU usa copias más chicas de cada textura: no titilan y se leen más rápido. Se revisa cada tanto por las que aparecen después.
  const seen = new WeakSet(), TEX = ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'bumpMap', 'aoMap', 'specularMap', 'lightMap'];
  const aniso = Math.min(renderer?.capabilities?.getMaxAnisotropy?.() || 1, 8);
  function mipmap(t) {
    if (!t || seen.has(t)) return; seen.add(t);
    if (t.isVideoTexture || t.isRenderTargetTexture || t.isCompressedTexture || t.isDepthTexture || t.isCubeTexture || t.magFilter === THREE.NearestFilter || t.userData?.noMip) return;
    const change = !t.generateMipmaps || t.minFilter !== THREE.LinearMipmapLinearFilter || t.anisotropy < aniso;
    if (change) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = Math.max(t.anisotropy, aniso); if (t.image) t.needsUpdate = true; }
    stats.tex++;
  }
  function mipmaps() { scene.traverse(o => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) for (const n of TEX) if (m[n]) mipmap(m[n]); }); }

  // ---------- lo que no se llega a ver ----------
  // Detrás de la niebla todo tiene el mismo color que ella, pero la placa lo dibujaba igual: desde adentro del Monte se dibujaba el pueblo
  // entero sin que se viera nada. Tampoco se dibujan los carteles y piezas sueltas que de lejos no llegan a 4 pixeles.
  // Se apagan con las capas (layers) y no con visible, así no se pisa con lo que prende y apaga cada cosa por su cuenta.
  const far = [], FOG_M = 24, SMALL = .0035;
  let farAcc = 99, lastFarLim = -1, lastFarZ = -1; const farP = new THREE.Vector3(1e9, 0, 0);
  function addFar(skip) {   // todo lo que ya está armado en el mapa, menos lo de skip
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (skip.has(o) || !o.frustumCulled || !(o.isMesh || o.isLine) || !o.geometry?.attributes?.position) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      if (ms.some(m => !m || m.isShaderMaterial || m.fog === false)) return;
      if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); } else if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const s = (o.isInstancedMesh ? o : o.geometry).boundingSphere; if (!(s.radius >= 0)) return;
      const m = o.matrixWorld.elements, c = s.center;
      const r = s.radius * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10]));
      far.push({
        o, c: c.clone(), r: s.radius, wr: r, stat: !o.matrixAutoUpdate,
        wx: m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12],
        wy: m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13],
        wz: m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14],
        small: !o.isInstancedMesh && ms.every(mat => mat.isMeshLambertMaterial) ? ms : null,
        mask: o.layers.mask, off: false,
      });
    });
  }
  function cullFar(dt) {
    farAcc += dt;
    const lim = (scene.fog ? scene.fog.far : 1e9) + FOG_M, z = Math.tan(camera.fov * Math.PI / 360) / .577 / k;
    const moved2 = farP.distanceToSquared(camera.position);
    if (moved2 < 144) {
      if (farAcc < .1) return;
      if (moved2 < 2.25 && Math.abs(lim - lastFarLim) < .5 && Math.abs(z - lastFarZ) < 1e-4 && farAcc < .45) return;
    }
    farAcc = 0; farP.copy(camera.position); lastFarLim = lim; lastFarZ = z;
    const p = camera.position, px = p.x, py = p.y, pz = p.z;
    const zSmall = z * SMALL;
    let n = 0;
    for (let i = 0; i < far.length; i++) {
      const e = far[i];
      let dx, dy, dz, r;
      if (e.stat) {
        dx = e.wx - px; dy = e.wy - py; dz = e.wz - pz; r = e.wr;
      } else {
        const m = e.o.matrixWorld.elements, c = e.c;
        const sx = Math.sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]);
        const sy = Math.sqrt(m[4] * m[4] + m[5] * m[5] + m[6] * m[6]);
        const sz = Math.sqrt(m[8] * m[8] + m[9] * m[9] + m[10] * m[10]);
        r = e.r * (sx > sy ? (sx > sz ? sx : sz) : (sy > sz ? sy : sz));
        dx = m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12] - px;
        dy = m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13] - py;
        dz = m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14] - pz;
      }
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      let off = d - r > lim - (e.off ? 8 : 0);
      if (!off && e.small && r < d * zSmall * (e.off ? 1.12 : 1)) {
        const sm = e.small; let lit = false;
        for (let j = 0; j < sm.length; j++) if (sm[j].emissive.getHex() !== 0) { lit = true; break; }
        if (!lit) off = true;   // los focos prendidos se ven de lejos aunque sean chiquitos
      }
      if (off) n++;
      if (off !== e.off) { e.off = off; e.o.layers.mask = off ? 0 : e.mask; }
    }
    stats.hidden = n;
  }

  // ---------- por cuadro ----------
  function level(levels, d, cur) {
    let lv = 0;
    for (let i = 0; i < levels.length; i++) if (d > levels[i][0] * (cur > i ? 1 : HYST)) lv = i + 1;
    return lv;
  }
  function update(dt) {
    if ((texAcc += dt) > 30) { texAcc = 0; mipmaps(); }
    if ((acc += dt) < .15) return;
    acc = 0;
    const p = camera.position, px = p.x, py = p.y, pz = p.z, z = Math.tan(camera.fov * Math.PI / 360) / .577 / k;   // k: opción "Detalle a distancia"
    let low = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i], dx = it.x - px, dy = it.y - py, dz = it.z - pz;
      const d = Math.max(0, Math.sqrt(dx * dx + dy * dy + dz * dz) - it.r) * z, lv = level(it.levels, d, it.lv);
      if (lv) low++;
      if (lv === it.lv) continue;
      it.lv = lv;
      it.mesh.geometry = lv ? it.levels[lv - 1][1] : it.base;
    }
    for (const e of cars.values()) {
      const q = e.g.position, dx = q.x - px, dy = q.y - py, dz = q.z - pz;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) * z, far = d > (e.far ? 60 : 67);
      if (far) low++;
      if (far === e.far) continue;
      e.far = far;
      e.paint.geometry = far ? e.G.paintF : e.G.paint; e.rest.geometry = far ? e.G.restF : e.G.rest;
      for (const w of e.wheels) w.visible = !far;
      for (const x of e.extra) x.visible = !far;
    }
    stats.total = items.length + cars.size; stats.low = low;
  }
  return { swap, inst, simple, tiny, join, addCar, addAvatar, remove, mipmaps, update, addFar, cullFar, stats, setDetail(v) { k = v; acc = farAcc = 99; }, _items: items, _cars: cars };
}
