// Huellas del Monte (dibujo): todos los caminos internos y el Sendero del Arroyo. Es una huella de tierra descuidada con pozos, charcos, raíces, ramas y hojarasca, más lo que fue quedando:
// cartel viejo, hamaca de cubierta, altarcito con cintas rojas, rincón de pesca abandonado y postes vencidos.
// La traza y el relieve salen de world/sendero.js (los mismos números que usan el jugador y los autos).
import { TRAILS, TRAIL } from '../world/sendero.js';

export function buildMonteSendero(ctx, rng){
  const { THREE, scene, lam, flat, group, bx, signIn, anims, crowns, eucLogs, tallGrass, addEucalyptus, addCol, addColOBB, mapRoads, mapLabels, ruralExcl, inPoly, MONTE_POLY, ST, inRiver } = ctx;
  // camino en el que se está trabajando (todas las funciones de abajo usan el actual)
  let SENDERO, SENDERO_HW, SENDERO_NRM, SENDERO_POZOS, senderoH, N, ID;
  const use = t => { SENDERO = t.P; SENDERO_HW = t.HW; SENDERO_NRM = t.NRM; SENDERO_POZOS = t.POZOS; senderoH = t.H; N = t.P.length; ID = t.id; };
  use(TRAIL.arroyo); if (N < 50) return;
  const tierra = [], sueltos = [];   // mallas por tramo (el juego apaga las que quedan detrás de la bruma)
  const tramo = (g, m, list) => { g.computeBoundingSphere(); m.boundingSphere = g.boundingSphere; m.receiveShadow = true; scene.add(m); list.push(m); };
  const r = (a, b) => a + rng() * (b - a), pk = a => a[Math.floor(rng() * a.length)];
  // (s, u) de la huella → mundo. u > 0 es el lado del arroyo, u < 0 el lado del Monte
  const at = (s, u) => { const i = Math.max(0, Math.min(N - 2, Math.floor(s))), t = Math.max(0, Math.min(1, s - i)), a = SENDERO[i], b = SENDERO[i + 1], n = SENDERO_NRM[i], m = SENDERO_NRM[i + 1]; return [a[0] + (b[0] - a[0]) * t + (n[0] + (m[0] - n[0]) * t) * u, a[1] + (b[1] - a[1]) * t + (n[1] + (m[1] - n[1]) * t) * u]; };
  const yawAt = s => { const n = SENDERO_NRM[Math.max(0, Math.min(N - 1, Math.round(s)))]; return Math.atan2(n[0], n[1]); };   // eje x local = a lo largo de la huella, z local = hacia el arroyo

  for (const t of TRAILS) mapRoads.push({ pts: t.map, w: t.hw0 * 1.8, col: ST.dirt.map, y: ST.dirt.y });
  mapLabels.push([...SENDERO[Math.round(N * .72)], 'Sendero del Arroyo']);
  ruralExcl.push([760, 1260, 834, 1294]);

  // ---- 1) Suelo de bosque en la franja entre el Monte y la barranca ----
  for (let i = 0; i < N - 4; i += 4){
    if (SENDERO[i][0] < 882) continue;
    const a = at(i, -15), b = at(i, 3.1), c = at(i + 4, 3.1), d = at(i + 4, -15);
    flat._triRaw(a, b, c, -.072, '#4a5c34'); flat._triRaw(a, c, d, -.072, '#4a5c34');
  }

  // ---- 2) Huella con relieve (tramos de 60 m para que se recorten fuera de cámara) ----
  const DS = .75, pud = [];
  const cDry = new THREE.Color('#8d7453'), cWet = new THREE.Color('#4b3b2a'), cPale = new THREE.Color('#a48b66'), cWeed = new THREE.Color('#56653a'), C = new THREE.Color();
  const dirtMat = lam({ vertexColors: true });
  for (const tr of TRAILS){ use(tr);
  const w0 = tr.hw0 / 1.95, US = [-2.9 * w0, -2.4 * w0, -2 * w0, -1.6 * w0, -1.2, -.82, -.45, 0, .45, .82, 1.2, 1.6 * w0, 2 * w0, 2.4 * w0, 2.9 * w0];
  for (let s0 = 0; s0 < N - 1; s0 += 60){
    const s1 = Math.min(N - 1, s0 + 60), n = Math.max(1, Math.round((s1 - s0) / DS)), p = [], c = [], ix = [];
    for (let k = 0; k <= n; k++){
      const s = s0 + (s1 - s0) * k / n;
      for (const u of US){
        const [x, z] = at(s, u), h = senderoH(s, u), e = Math.abs(u) / SENDERO_HW[Math.round(s)];
        p.push(x, h, z);
        C.copy(cDry).lerp(cPale, Math.max(0, Math.min(1, (h - .13) * 9))).lerp(cWet, Math.max(0, Math.min(1, (.11 - h) * 10)) * (e < .8 ? 1 : .3));
        C.lerp(cWeed, Math.max(0, Math.min(.85, (e - .62) * 1.9)) + (Math.abs(u) < .3 ? .3 * (.5 + .5 * Math.sin(s * .37)) : 0));
        C.multiplyScalar(.93 + .14 * rng()); c.push(C.r, C.g, C.b);
      }
    }
    const W = US.length;
    for (let k = 0; k < n; k++) for (let j = 0; j < W - 1; j++){ const a = k * W + j, b = a + 1, d = a + W, e = d + 1; ix.push(a, b, d, b, e, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    tramo(g, new THREE.Mesh(g, dirtMat), tierra);
  }
  }

  // ---- 3) Detalles sueltos: se juntan en una malla por tramo ----
  const bins = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Yv = new THREE.Vector3(0, 1, 0), v3 = (x, y, z) => new THREE.Vector3(x, y, z), T = new THREE.Vector3(), NM = new THREE.Matrix3();
  const put = (geo, m, col, s) => {
    const k = ID + Math.floor(s / 60); let b = bins.get(k); if (!b) bins.set(k, b = { p: [], n: [], c: [] });
    const P = geo.attributes.position, Nn = geo.attributes.normal; NM.getNormalMatrix(m); C.set(col);
    for (let i = 0; i < P.count; i++){ T.fromBufferAttribute(P, i).applyMatrix4(m); b.p.push(T.x, T.y, T.z); T.fromBufferAttribute(Nn, i).applyMatrix3(NM).normalize(); b.n.push(T.x, T.y, T.z); b.c.push(C.r, C.g, C.b); }
  };
  const STICK = new THREE.CylinderGeometry(.38, .5, 1, 5, 1, true).toNonIndexed(), ROCK = new THREE.IcosahedronGeometry(1, 0), BOX = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const LEAF = new THREE.PlaneGeometry(1, .34).rotateX(-Math.PI / 2).toNonIndexed(), DISC = new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2).toNonIndexed();
  const stick = (a, b, w, col, s) => { const d = v3().subVectors(b, a), l = d.length(); if (l < .01) return; Q.setFromUnitVectors(Yv, d.divideScalar(l)); M.compose(v3().addVectors(a, b).multiplyScalar(.5), Q, v3(w, l, w)); put(STICK, M, col, s); };
  const blob = (geo, x, y, z, sx, sy, sz, ry, col, s, rx = 0) => { M.compose(v3(x, y, z), Q.setFromEuler(new THREE.Euler(rx, ry, 0)), v3(sx, sy, sz)); put(geo, M, col, s); };
  const P3 = (s, u, dy = 0) => { const [x, z] = at(s, u); return v3(x, Math.max(-.05, senderoH(s, u)) + dy, z); };
  const WOOD = ['#6f5f4b', '#7d6d58', '#5d4e3d', '#8a7c68'], ROOT = ['#5a4634', '#6a5440', '#4d3b2b'];

  for (const tr of TRAILS){ use(tr);
  for (let s = 6; s < N - 6; s += r(5, 12)){              // ramas caídas, atravesadas de cualquier manera
    const u = r(-1.9, 1.9), l = r(.5, 1.5), a = r(0, 6.28), w = r(.04, .1), col = pk(WOOD);
    const A = P3(s - Math.cos(a) * l, u - Math.sin(a) * l, w * .5), B = P3(s + Math.cos(a) * l, u + Math.sin(a) * l, w * .5); stick(A, B, w, col, s);
    for (let k = 0; k < 3; k++){ const p = v3().lerpVectors(A, B, r(.35, .95)); stick(p, v3(p.x + r(-.45, .45), p.y + r(.02, .3), p.z + r(-.45, .45)), w * .5, col, s); }
  }
  for (let s = 16; s < N - 12; s += r(11, 24)){           // raíces que salen del lado del Monte y cruzan la huella
    if (SENDERO[Math.round(s)][0] < 890) continue;
    const sd = ID === 'arroyo' || rng() < .5 ? 1 : -1;
    for (let k = 0, n = 2 + Math.floor(r(0, 3)); k < n; k++){
      let ss = s + r(-1, 1), u = -3, w = r(.12, .22), prev = P3(ss, u * sd, .06); const end = r(-.3, 2.3), col = pk(ROOT), dir = r(-.5, .5);
      while (u < end){ u += r(.5, .8); ss += dir * r(.2, .9) + r(-.25, .25); w *= .86; const p = P3(ss, u * sd, u >= end ? -.05 : r(0, .06)); stick(prev, p, w, col, s); prev = p; }
    }
  }
  for (let s = 3; s < N - 3; s += .3){                    // hojarasca de eucalipto
    if (SENDERO[Math.round(s)][0] < 880 && rng() < .8) continue;
    const u = r(-2.3, 2.3), p = P3(s, u, .014), l = r(.14, .3); if (p.y < 0) continue;
    blob(LEAF, p.x, p.y, p.z, l, 1, l, r(0, 6.28), pk(['#7a5a34', '#8f6b3c', '#6b4a2a', '#9a7d4a', '#6d6a3c', '#a0603a']), s, r(-.12, .12));
  }
  for (let s = 5; s < N - 5; s += r(3, 8)){ const p = P3(s, r(-2.2, 2.2)), q = r(.05, .16); blob(ROCK, p.x, p.y + q * .2, p.z, q * 1.3, q * .7, q, r(0, 6), pk(['#8a8272', '#7b7466', '#6c665a']), s); }
  for (let s = 4; s < N - 4; s += r(1.2, 2.8)){           // el yuyo se la va comiendo: matas en el lomo del medio y en los bordes
    const mid = rng() < .35, u = mid ? r(-.25, .25) : (rng() < .5 ? -1 : 1) * r(1.5, 2.6), p = P3(s, u), w = r(.4, .8) * (mid ? .6 : 1);
    tallGrass.add(p.x, p.y - .02, p.z, w, r(.3, .75) * (mid ? .5 : 1), w, r(0, 6.28), pk(['#6b863c', '#7c9345', '#8d994c', '#5a7533', '#a19d55']));
  }
  {                                                       // charcos en los pozos más hondos
    for (const [s, u, pr, , agua] of SENDERO_POZOS) if (agua){ const [x, z] = at(s, u), y = Math.max(.034, senderoH(s, u) + .03), n = 12; for (let k = 0; k < n; k++){ const q = j => { const a = j / n * 6.283, R = pr * (.62 + .1 * Math.sin(a * 3 + s)); return [x + Math.cos(a) * R, y, z - Math.sin(a) * R]; }; pud.push(x, y, z, ...q(k), ...q((k + 1) % n)); } }
  }
  }
  {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pud, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: 0x55503f, specular: 0xc8d4d8, shininess: 60, transparent: true, opacity: .8, depthWrite: false })); m.receiveShadow = true; scene.add(m);
  }

  use(TRAIL.arroyo);
  // ---- 4) Eucaliptus en la franja sin árboles entre el Monte y la huella, y troncos que la tapan a medias ----
  for (let s = 100; s < N - 20; s += r(5, 8)){
    const [x, z] = at(s, -r(4.6, 10)); if (x < 888 || inRiver(x, z, 2) || (Math.hypot(x - 1066, z - 1236) < 14) || TRAILS.some(t => (t.at(x, z)?.d ?? 99) < 4)) continue;
    addEucalyptus(x, z, r(.8, 1.15), 0, rng);
  }
  for (const [id, s, u0, len, tilt] of [['arroyo', 232, -6.6, 6.4, .25], ['arroyo', 505, -7.2, 7, -.3], ['arroyo', 742, -6.8, 6.6, .2], ['cross', 150, -7, 6.6, .3], ['cross', 455, 7, -6.5, .25], ['spine', 170, -7, 6.7, -.3], ['spine', 520, -6.8, 6.4, .2], ['nw', 95, 6.4, -6.2, .2]]){   // tapan media huella y dejan paso del otro lado
    use(TRAIL[id]); if (s > N - 15) continue;
    const [x0, z0] = at(s, u0), [x1, z1] = at(s + tilt * len, u0 + len), L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0), sc = L / 10;
    eucLogs.add((x0 + x1) / 2, .04, (z0 + z1) / 2, sc, sc * 1.3, sc * 1.3, ang, pk(['#9f9684', '#8f8676']));
    addColOBB((x0 + x1) / 2, (z0 + z1) / 2, L * .48, .3, ang, .8);
  }
  use(TRAIL.arroyo);
  {                                                       // eucalipto vencido que quedó apoyado en un tronco seco: se pasa por abajo
    const s = 590, a = P3(s, -5.4, -.1), b = P3(s + 1.2, 3.2, 5.4), top = P3(s + 1.5, 4.1, 6.1);
    stick(a, top, .62, '#a39a88', s); stick(P3(s + 1.2, 3, -.1), v3(b.x, b.y + 1.2, b.z), .5, '#7d7567', s);
    for (let k = 0; k < 9; k++){ const p = v3().lerpVectors(a, top, r(.45, 1)); stick(p, v3(p.x + r(-.7, .7), p.y - r(.3, 1.5), p.z + r(-.7, .7)), r(.03, .07), pk(WOOD), s); }   // ramas y colgajos de corteza
    addCol(a.x - .4, a.z - .4, a.x + .4, a.z + .4, 1.2); addCol(b.x - .3, b.z - .3, b.x + .3, b.z + .3);
  }
  for (let s = 8; s < 118; s += r(6, 9)){ const p = P3(s, -2.9 + r(-.3, .2)); stick(v3(p.x, -.2, p.z), v3(p.x + r(-.4, .4), r(.8, 1.25), p.z + r(-.4, .4)), .13, pk(WOOD), s); }   // postes vencidos de un alambrado viejo

  // ---- 5) Cosas que fueron quedando ----
  const spot = (s, u, turn = 0) => { const [x, z] = at(s, u); return group(x, z, yawAt(s) + turn); };
  { // cartel escrito a mano donde la huella entra al Monte
    const g = spot(128, -3.3, Math.PI / 2 * -1 + .3); g.rotation.z = .07;
    bx(g, 0, 0, 0, .11, 1.75, .11, '#5b4a38'); bx(g, 0, 1.12, .07, 1.5, .58, .04, '#6d5840');
    signIn(g, 'DE NOCHE NO ENTRE', 0, 1.41, .096, 1.4, .46, '#6d5840', '#d9cdb2'); signIn(g, 'DE NOCHE NO ENTRE', 0, 1.41, .045, 1.4, .46, '#6d5840', '#d9cdb2', Math.PI);
  }
  let hamaca = null;
  { // hamaca de cubierta colgada de una rama: se mueve sola
    const s = 415, [x, z] = at(s, -3.6); hamaca = [x, z];
    const t0 = P3(s - 2.2, -5.2, -.1), t1 = v3(t0.x, 6.4, t0.z); stick(t0, t1, .6, '#a39a88', s); addCol(t0.x - .35, t0.z - .35, t0.x + .35, t0.z + .35);
    const e0 = v3(t0.x, 4.5, t0.z), dx = x - t0.x, dz = z - t0.z; stick(e0, v3(t0.x + dx * 1.5, 4.75, t0.z + dz * 1.5), .22, '#948b7c', s);
    const g = new THREE.Group(); g.position.set(x, 4.62, z); g.rotation.order = 'YXZ'; g.rotation.y = yawAt(s); scene.add(g);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 3.3, 4), lam({ color: '#a8946a' })); rope.position.y = -1.65; g.add(rope);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(.36, .12, 6, 14), lam({ color: '#1d1d1f' })); tire.position.y = -3.75; tire.castShadow = true; g.add(tire);
    anims.push(t => { const k = .07 + .16 * Math.max(0, Math.sin(t * .11)) ** 2; g.rotation.x = Math.sin(t * 1.62) * k; g.rotation.z = Math.sin(t * .7) * k * .25; });
  }
  { // altarcito rojo al costado del camino, con cintas, botellas y velas que de noche están prendidas
    const g = spot(655, -3.9), red = '#a3211c';
    bx(g, 0, 0, 0, 1.1, .4, .8, '#8b8375'); bx(g, 0, .4, -.32, .9, .8, .06, red); for (const x of [-.42, .42]) bx(g, x, .4, 0, .06, .8, .7, red); bx(g, 0, 1.2, 0, 1.06, .07, .9, '#7d1915');
    bx(g, 0, .42, -.12, .12, .42, .1, '#c9a27c'); bx(g, 0, .62, -.11, .2, .2, .14, red); bx(g, 0, .84, -.12, .1, .1, .1, '#2a1c14');
    const fl = lam({ color: 0xffc46a, emissive: 0xff8a2a, emissiveIntensity: .6 }); (ctx.warmBulbMats = ctx.warmBulbMats || []).push(fl);
    for (const [x, z, h] of [[-.3, .2, .14], [-.18, .3, .09], [.22, .24, .17], [.33, .12, .1], [.05, .32, .07]]){ bx(g, x, .4, z, .05, h, .05, '#e8dfcc'); const f = new THREE.Mesh(new THREE.ConeGeometry(.02, .07, 5), fl); f.position.set(x, .44 + h, z); g.add(f); }
    for (const [x, z, c] of [[-.75, .1, '#3d5b35'], [-.85, .3, '#5b3a22'], [.78, .2, '#3d5b35']]) bx(g, x, 0, z, .08, .28, .08, c);
    for (let k = 0; k < 5; k++){ const x = -1.5 + k * .75, h = r(1.9, 2.7); bx(g, x, 0, -.75, .05, h, .05, '#5d4e3d'); const f = new THREE.Mesh(new THREE.PlaneGeometry(.5, .34), lam({ color: k % 2 ? '#b3261f' : '#8e1c18', side: THREE.DoubleSide })); f.position.set(x + .26, h - .2, -.75); f.rotation.set(.1, r(-.5, .5), -.25); g.add(f); }
    const [x, z] = at(655, -3.9); addCol(x - .6, z - .6, x + .6, z + .6, 1.3);
    mapLabels.push([x, z, 'Altarcito']);
  }
  { // rincón de pesca abandonado: fogón apagado, tronco para sentarse, horquetas y una bota
    const s = 800, c = P3(s, -3.7); c.y = -.03;
    for (let k = 0; k < 9; k++){ const a = k / 9 * 6.283; blob(ROCK, c.x + Math.cos(a) * .55, .03, c.z + Math.sin(a) * .55, .17, .13, .15, a, pk(['#6c665a', '#565047', '#7b7466']), s); }
    blob(DISC, c.x, .012, c.z, .45, 1, .45, 0, '#26221f', s); for (let k = 0; k < 4; k++){ const a = r(0, 6.28); stick(v3(c.x - Math.cos(a) * .3, .05, c.z - Math.sin(a) * .3), v3(c.x + Math.cos(a) * .3, .12, c.z + Math.sin(a) * .3), .07, '#1c1917', s); }
    stick(P3(s - 1.3, -5, .2), P3(s + 1, -5.2, .2), .42, '#8f8676', s);
    for (const d of [-.7, .7]){ const q = P3(s + d, 2.9); stick(v3(q.x, -.1, q.z), v3(q.x, .75, q.z), .05, WOOD[0], s); const n = P3(s + d, 6.2); stick(v3(q.x - (n.x - q.x) * .3, .45, q.z - (n.z - q.z) * .3), v3(n.x, 1.5, n.z), .03, '#8a6d3f', s); }
    const b = P3(s + 1.5, -3.1); blob(BOX, b.x, .16, b.z, .13, .32, .14, .4, '#2b2a22', s); blob(BOX, b.x + .08, .05, b.z + .02, .28, .1, .13, .4, '#2b2a22', s);
  }
  { // crucecita de madera con flores secas, casi tapada
    const p = P3(318, -3.2); stick(v3(p.x, -.1, p.z), v3(p.x + .05, .85, p.z), .07, '#bdb4a2', 318); const n = SENDERO_NRM[318]; stick(v3(p.x + n[1] * .24, .6, p.z - n[0] * .24), v3(p.x - n[1] * .24, .64, p.z + n[0] * .24), .06, '#bdb4a2', 318);
    for (let k = 0; k < 4; k++) crowns.add(p.x + r(-.2, .2), .06, p.z + r(-.2, .2), .07, .06, .07, 0, pk(['#8c6a4a', '#9a5a4a', '#a38c5a']));
  }

  const dm = lam({ vertexColors: true, side: THREE.DoubleSide });
  for (const b of bins.values()){
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
    tramo(g, new THREE.Mesh(g, dm), sueltos);
  }
  ctx.monteHuellas = [{ list: tierra, maxD: 9999, sh: false }, { list: sueltos, maxD: 110, sh: false }];
  ctx.monteHamaca = hamaca;
}
