// El Monte de la Cacería ("El Pombero sos vos", caceria.js): todo lo que aparece SOLO durante una partida y se borra al terminar.
// · Cercado especial alrededor del bosque (alambre de púa viejo, postes torcidos y cintas rojas) con dos salidas cerradas:
//   la tranquera de la entrada y el paso del puente de fierro
// · Lugares que cambian en cada partida (salen unos 48, de 37 tipos, en claros distintos; los altos se suben por escaleras caminando): cabaña, casa del árbol, ruinas de una capilla,
//   cruz gigante, cementerito, tapera, pozo, auto abandonado, tendedero con sábanas, fogón, espantapájaros y galpón de chapa
// · Más árboles, maleza y troncos caídos que cortan caminos (así nadie se aprende el mapa)
// · v30: 16 lugares más (28 en total; salen unos 30 por partida, algunos repetidos), cosas sueltas (hongos que brillan,
//   calaveras de vaca, piedras, tocones, cintas, cruces, luciérnagas) y TRAMPAS: cepos, hilos con cascabeles y ramas secas
// Todo sale de una semilla: con la misma semilla, todos los de la sala ven exactamente el mismo monte.
import { rng } from './monte_net.js';

export const CZ_LUGARES = ['Casona', 'Escuela rural', 'Pulpería', 'Mausoleo', 'Invernadero', 'Silos', 'Tanque elevado', 'Mirador', 'Capilla', 'Cabaña', 'Casa del árbol', 'Ruinas de la capilla', 'Cruz gigante', 'Cementerito', 'Tapera', 'Pozo', 'Auto abandonado', 'Tendedero', 'Fogón', 'Espantapájaros', 'Galpón',
  'Gauchito Gil', 'Difunta Correa', 'Vagón', 'Molino', 'Campamento', 'Corral', 'Horno de ladrillos', 'Círculo de piedras', 'Columpio', 'Árbol de las muñecas', 'Carreta', 'Colmenas', 'Tractor', 'Puesto de caza', 'Casa rodante', 'Aserradero'];
const REPITEN = ['Gauchito Gil', 'Fogón', 'Pozo', 'Espantapájaros', 'Auto abandonado', 'Campamento', 'Tendedero', 'Corral', 'Tapera', 'Círculo de piedras', 'Cementerito', 'Cruz gigante', 'Puesto de caza', 'Cabaña', 'Galpón', 'Mirador', 'Capilla', 'Casa del árbol'];   // los que pueden salir más de una vez
const GRANDES = new Set(['Casona', 'Silos', 'Escuela rural', 'Pulpería', 'Mausoleo', 'Invernadero', 'Galpón', 'Ruinas de la capilla', 'Cementerito', 'Aserradero', 'Vagón', 'Molino', 'Tanque elevado', 'Cabaña']);
const CHICOS = new Set(['Gauchito Gil', 'Difunta Correa', 'Pozo', 'Fogón', 'Espantapájaros', 'Columpio', 'Colmenas', 'Cruz gigante', 'Tendedero', 'Árbol de las muñecas', 'Carreta']);

// geometría unida con colores por vértice (un solo dibujo por lugar)
let BASE = null;
function merger(THREE){
  const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const B = BASE || (BASE = (() => { const ni = g => g.index ? g.toNonIndexed() : g; return { BOX: ni(new THREE.BoxGeometry(1, 1, 1)), CYL: ni(new THREE.CylinderGeometry(1, 1, 1, 8)), CYL6: ni(new THREE.CylinderGeometry(1, 1, 1, 6)), BALL: ni(new THREE.IcosahedronGeometry(1, 1)), PLANE: ni(new THREE.PlaneGeometry(1, 1)) }; })());
  const { BOX, CYL, CYL6, BALL, PLANE } = B;
  function add(geo, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0){
    e.set(rx, ry, rz, 'YXZ'); q.setFromEuler(e); m.compose(v.set(x, y, z), q, s.set(sx, sy, sz));
    const p = geo.attributes.position, n = geo.attributes.normal; c.set(color);
    const nm = new THREE.Matrix3().getNormalMatrix(m), a = new THREE.Vector3();
    for (let i = 0; i < p.count; i++){
      a.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m); pos.push(a.x, a.y, a.z);
      a.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(nm).normalize(); nor.push(a.x, a.y, a.z);
      col.push(c.r, c.g, c.b);
    }
  }
  return {
    box: (x, y, z, sx, sy, sz, color, rx, ry, rz) => add(BOX, x, y, z, sx, sy, sz, color, rx, ry, rz),
    cyl: (x, y, z, r, h, color, rx, ry, rz, r2 = r) => add(CYL, x, y, z, r, h, r2, color, rx, ry, rz),
    cyl6: (x, y, z, r, h, color, rx, ry, rz) => add(CYL6, x, y, z, r, h, r, color, rx, ry, rz),
    ball: (x, y, z, sx, sy, sz, color) => add(BALL, x, y, z, sx, sy, sz, color),
    plane: (x, y, z, sx, sy, color, rx, ry, rz) => add(PLANE, x, y, z, sx, sy, 1, color, rx, ry, rz),
    get empty(){ return pos.length === 0; },
    geo(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingSphere(); return g; },
  };
}

// env: { THREE, scene, lam, inPoly, distToPolyline, BOSQUE, relief (relieve rural), groundY, libre, hash, walkHash, CELL, hk, dropStatic }
export function buildCaceriaMapa(env, seed){
  const { THREE, scene, lam, inPoly, BOSQUE, relief, libre, hash, walkHash, CELL, hk, dropStatic = () => {} } = env;
  const R0 = rng(seed), R = (a, b) => a + R0() * (b - a), pick = a => a[Math.floor(R0() * a.length)], chance = p => R0() < p;
  const root = new THREE.Group(); root.name = 'caceria'; scene.add(root);
  const mats = [], disp = [];
  const vmat = () => { const m = lam({ vertexColors: true }); mats.push(m); return m; };
  const anims = [];
  // palo de A a B (cilindro alineado)
  const palo = (m, ax, ay, az, bx, by, bz, r, col) => { const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || 1; m.cyl((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, r, L, col, Math.acos(Math.max(-1, Math.min(1, dy / L))), Math.atan2(dx, dz), 0); };
  // rueda de carreta (en el plano y-z, eje en x)
  const rueda = (m, x, cy, cz, Rr, col, rota = false) => {
    for (let k = 0; k < 16; k++){ const a = k / 16 * Math.PI * 2; m.box(x, cy + Math.cos(a) * Rr, cz + Math.sin(a) * Rr, .1, .14, Rr * .42, col, a, 0, 0); }
    for (let k = 0; k < 8; k++){ if (rota && k % 3 === 1) continue; const a = k / 8 * Math.PI * 2; m.box(x, cy + Math.cos(a) * Rr / 2, cz + Math.sin(a) * Rr / 2, .06, Rr, .06, col, a, 0, 0); }
    m.cyl(x, cy, cz, .16, .22, col, 0, 0, Math.PI / 2);
  };
  // calavera de vaca tirada en el pasto
  const calavera = (m, x, y, z, a = 0) => {
    const c = Math.cos(a), s = Math.sin(a), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    let [px, pz] = P(0, 0); m.box(px, y + .12, pz, .32, .2, .3, '#e8e2d2', 0, a, 0);
    [px, pz] = P(0, .3); m.box(px, y + .08, pz, .2, .13, .4, '#ddd6c4', .15, a, 0);
    for (const sg of [-1, 1]){ [px, pz] = P(sg * .3, -.05); m.box(px, y + .22, pz, .34, .06, .06, '#d8ceb4', 0, a, sg * .5); [px, pz] = P(sg * .09, .155); m.box(px, y + .16, pz, .07, .06, .02, '#1a1410', 0, a, 0); }
  };
  // luciérnagas: puntitos que titilan y flotan
  const luciernagas = (parent, x, y, z, r, n = 26) => {
    const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), base = Array.from({ length: n }, () => [R(-r, r), R(-.8, .8), R(-r, r), R(0, 9), R(.3, .9)]);
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const mt = new THREE.PointsMaterial({ color: 0xd9f26a, size: .09, transparent: true, opacity: .9, depthWrite: false, fog: false });
    const pts = new THREE.Points(geo, mt); pts.position.set(x, y, z); pts.frustumCulled = false; parent.add(pts); disp.push(geo, mt);
    anims.push((dt, t) => { for (let i = 0; i < n; i++){ const [bx, by, bz, o, v] = base[i]; p[i * 3] = bx + Math.sin(t * v + o) * .7; p[i * 3 + 1] = by + Math.sin(t * v * 1.3 + o * 2) * .4; p[i * 3 + 2] = bz + Math.cos(t * v * .8 + o) * .7; } geo.attributes.position.needsUpdate = true; mt.opacity = .55 + .35 * Math.sin(t * 2.1); });
  };

  // ---------- colisiones propias (se sacan todas al terminar) ----------
  const cols = [];
  const ins = (H, b) => { for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++){ const k = hk(i, j); if (!H.has(k)) H.set(k, []); H.get(k).push(b); } cols.push([H, b]); return b; };
  const obb = (cx, cz, hx, hz, ry, o) => { const c = Math.cos(ry), s = Math.sin(ry), ex = Math.abs(c) * hx + Math.abs(s) * hz, ez = Math.abs(s) * hx + Math.abs(c) * hz; return { obb: true, cx, cz, hx, hz, c, s, x0: cx - ex, z0: cz - ez, x1: cx + ex, z1: cz + ez, ...o }; };
  const col = (cx, cz, hx, hz, ry, maxY = 4, minY) => ins(hash, obb(cx, cz, hx, hz, ry, minY !== undefined ? { maxY, minY } : { maxY }));
  const floor = (cx, cz, hx, hz, ry, topY) => ins(walkHash, obb(cx, cz, hx, hz, ry, { topY }));
  const quitar = b => { for (const [H, x] of cols) if (x === b){ for (const l of H.values()){ const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } b.off = true; dropStatic(b); } };

  // ---------- arena: el bosque, con la cerca en su borde ----------
  const POLY = BOSQUE, N = POLY.length;
  const dentro = (x, z) => inPoly(x, z, POLY);
  const segPt = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)); return [ax + dx * t, az + dz * t, t]; };
  const bordeMasCerca = (px, pz) => {
    let best = null, bd = 1e9;
    for (let i = 0; i < N; i++){ const a = POLY[i], b = POLY[(i + 1) % N], [x, z] = segPt(px, pz, a[0], a[1], b[0], b[1]), d = Math.hypot(x - px, z - pz); if (d < bd){ bd = d; best = { x, z, i }; } }
    const a = POLY[best.i], b = POLY[(best.i + 1) % N], tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1;
    let nx = -tz / tl, nz = tx / tl; if (!dentro(best.x + nx * 3, best.z + nz * 3)){ nx = -nx; nz = -nz; }   // n: para adentro
    return { ...best, tx: tx / tl, tz: tz / tl, nx, nz };
  };
  const distBorde = (x, z) => { let bd = 1e9; for (let i = 0; i < N; i++){ const a = POLY[i], b = POLY[(i + 1) % N], [qx, qz] = segPt(x, z, a[0], a[1], b[0], b[1]); bd = Math.min(bd, Math.hypot(qx - x, qz - z)); } return bd; };

  // las dos salidas: la tranquera de la entrada (donde entra el camino del medio) y el paso al puente de fierro
  // un paso cómodo: el punto del borde más cerca de (px, pz) donde se llega bien desde adentro (no en una punta finita del bosque)
  const pasoCerca = (px, pz) => {
    let best = null, bd = 1e9;
    for (let i = 0; i < N; i++){
      const a = POLY[i], b = POLY[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue;
      for (let k = 0; k <= Math.ceil(L / 2); k++){
        const t = k / Math.ceil(L / 2), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, d = Math.hypot(x - px, z - pz); if (d >= bd) continue;
        const q = bordeMasCerca(x, z);
        if (dentro(q.x + q.nx * 8, q.z + q.nz * 8) && !dentro(q.x - q.nx * 6, q.z - q.nz * 6) && distBorde(q.x + q.nx * 8, q.z + q.nz * 8) > 5){ bd = d; best = q; }
      }
    }
    return best || bordeMasCerca(px, pz);
  };
  const SAL = [pasoCerca(1008, 601), pasoCerca(1580, 1353)].map((b, k) => ({ ...b, k, nombre: k ? 'el puente de fierro' : 'la tranquera', abierta: false, cols: [], hojas: [], luces: [] }));
  const HUECO = 4.2;   // medio ancho del paso
  const CORTE = HUECO + 1.4;   // el alambrado se corta un poco más allá del portón (las alas del portón tapan el resto)
  const enHueco = (x, z) => SAL.some(s => Math.hypot(x - s.x, z - s.z) < CORTE);
  const segHueco = (x0, z0, x1, z1) => SAL.some(s => { const dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((s.x - x0) * dx + (s.z - z0) * dz) / L2)); return Math.hypot(x0 + dx * t - s.x, z0 + dz * t - s.z) < CORTE; });

  // ---------- cerca especial ----------
  {
    const postes = [], hilos = [], cintas = [];
    for (let i = 0; i < N; i++){
      const a = POLY[i], b = POLY[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .3) continue;
      const ry = Math.atan2(-dz, dx), n = Math.max(1, Math.round(L / 3.4));
      for (let k = 0; k < n; k++){
        const t = k / n, x = a[0] + dx * t, z = a[1] + dz * t; if (enHueco(x, z)) continue;
        postes.push([x, z, R(-.12, .12), R(-.12, .12), R(1.75, 2.15)]);
        if (chance(.18)) cintas.push([x, z, ry]);
      }
      // hilos de púa en tramos, salteando el hueco de las salidas
      const m = Math.max(1, Math.ceil(L / 1.75));   // tramos cortos: el corte de las salidas queda justo (sin huecos)
      for (let k = 0; k < m; k++){
        const t0 = k / m, t1 = (k + 1) / m, x0 = a[0] + dx * t0, z0 = a[1] + dz * t0, x1 = a[0] + dx * t1, z1 = a[1] + dz * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        if (segHueco(x0, z0, x1, z1)) continue;
        const sl = Math.atan2(relief(x1, z1) - relief(x0, z0), L / m);
        for (const h of [.45, .95, 1.45, 1.85]) hilos.push([mx, relief(mx, mz) + h + R(-.05, .05), mz, L / m + .05, ry, sl + R(-.03, .03)]);
        col(mx, mz, L / m / 2 + .05, .2, ry, 6);
      }
    }
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
    const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, 1, .16).translate(0, .5, 0), lam({ color: 0xffffff }), postes.length);
    postes.forEach(([x, z, a, b, h], i) => { E.set(a, R(0, 3), b); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) - .1, z), Q, S.set(1, h, 1)); pm.setMatrixAt(i, M4); pm.setColorAt(i, C.setHSL(.07, .3, R(.14, .26))); });
    const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .025, .025), lam({ color: 0x6d6a66 }), hilos.length);
    hilos.forEach(([x, y, z, l, ry, sl], i) => { E.set(0, ry, sl, 'YXZ'); Q.setFromEuler(E); M4.compose(V.set(x, y, z), Q, S.set(l, 1, 1)); hm.setMatrixAt(i, M4); });
    const cm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .7).translate(0, -.35, 0), new THREE.MeshLambertMaterial({ color: 0x9a1010, side: THREE.DoubleSide }), cintas.length);
    cintas.forEach(([x, z, ry], i) => { E.set(R(-.3, .3), ry + R(-.5, .5), R(-.4, .4)); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + 1.6, z), Q, S.set(1, R(.7, 1.3), 1)); cm.setMatrixAt(i, M4); });
    if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
    for (const o of [pm, hm, cm]){ o.castShadow = false; o.receiveShadow = true; root.add(o); disp.push(o.geometry, o.material); }
  }
  // portones de las salidas: dos hojas que se abren (tranquera de madera y portón de fierro oxidado)
  for (const s of SAL){
    const g = new THREE.Group(), y0 = relief(s.x, s.z); g.position.set(s.x, y0, s.z); g.rotation.y = Math.atan2(s.tx, s.tz) - Math.PI / 2; root.add(g);
    const madera = s.k === 0, cP = madera ? '#5b4532' : '#4a3a33', cH = madera ? '#8a6a48' : '#6e4a36';
    for (const sg of [-1, 1]){
      const mp = merger(THREE); mp.box(sg * (HUECO + .15), 1.3, 0, .32, 2.6, .32, cP); mp.box(sg * (HUECO + .15), 2.65, 0, .5, .12, .5, cP);
      const pmesh = new THREE.Mesh(mp.geo(), vmat()); g.add(pmesh); disp.push(pmesh.geometry);
      const hoja = new THREE.Group(); hoja.position.set(sg * HUECO, 0, 0); g.add(hoja);
      const mh = merger(THREE), W = HUECO - .05;
      if (madera){ for (const y of [.35, .8, 1.25, 1.7]) mh.box(-sg * W / 2, y, 0, W, .14, .07, cH); mh.box(-sg * W / 2, 1.02, 0, Math.hypot(W, 1.4), .12, .07, cH, 0, 0, sg * Math.atan2(1.4, W)); mh.box(-sg * .1, 1, 0, .14, 1.6, .1, cH); mh.box(-sg * (W - .1), 1, 0, .14, 1.6, .1, cH); }
      else { mh.box(-sg * W / 2, .25, 0, W, .08, .08, cH); mh.box(-sg * W / 2, 1.95, 0, W, .08, .08, cH); for (let x = .1; x < W; x += .28) mh.box(-sg * x, 1.1, 0, .045, 1.75, .045, cH); mh.box(-sg * W / 2, 1.1, 0, Math.hypot(W, 1.7), .07, .07, cH, 0, 0, sg * Math.atan2(1.7, W)); }
      const hm2 = new THREE.Mesh(mh.geo(), vmat()); hm2.castShadow = true; hoja.add(hm2); disp.push(hm2.geometry); s.hojas.push({ hoja, sg });
      // farol a cada lado: rojo cerrado, cálido abierto
      const luz = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8a1408, fog: false })); luz.position.set(sg * (HUECO + .15), 2.85, 0); g.add(luz); s.luces.push(luz); disp.push(luz.geometry, luz.material);
    }
    { // alas: un tramo de alambrado derecho a cada lado, que cierra contra el cerco
      const ma = merger(THREE), c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y), A0 = HUECO + .3, A1 = CORTE + 1.6;
      for (const sg of [-1, 1]){
        for (const xp of [A0 + .55, (A0 + A1) / 2 + .3, A1]) ma.box(sg * xp, .95, 0, .15, 1.9, .15, '#3b2e24');
        for (const h of [.45, .95, 1.45, 1.85]) ma.box(sg * (A0 + A1) / 2, h, 0, A1 - A0, .025, .025, '#6d6a66');
        const lx = sg * (A0 + A1) / 2; col(s.x + lx * c, s.z - lx * sn, (A1 - A0) / 2 + .05, .2, g.rotation.y, 6);
      }
      const am = new THREE.Mesh(ma.geo(), vmat()); g.add(am); disp.push(am.geometry);
    }
    // cartel arriba del paso
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d');
    x.fillStyle = '#2a1f17'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#c9b48a'; x.font = 'bold 50px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(madera ? 'SALIDA' : 'AL PUENTE', 256, 50);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const cartel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide })); cartel.position.set(0, 2.85, 0); g.add(cartel); disp.push(cartel.geometry, cartel.material, tx);
    s.g = g;
    // cerrado: pared en el hueco
    s.cols.push(col(s.x, s.z, HUECO + .2, .3, Math.atan2(-s.tz, s.tx), 8));
  }
  function abrir(k){
    const s = SAL[k]; if (!s || s.abierta) return; s.abierta = true;
    for (const b of s.cols) quitar(b); s.cols = [];
    for (const l of s.luces) l.material.color.setHex(0xffc35a);
    let t = 0; anims.push(dt => { if (t >= 1) return; t = Math.min(1, t + dt * .6); const e = 1 - Math.pow(1 - t, 3); for (const { hoja, sg } of s.hojas) hoja.rotation.y = sg * e * 1.75; });
  }

  // ---------- dónde se puede poner algo ----------
  const lejosDeSalidas = (x, z, d) => SAL.every(s => Math.hypot(x - s.x, z - s.z) > d);
  const ocupados = [];   // [x, z, r]
  const libreDe = (x, z, r) => ocupados.every(([ox, oz, or]) => Math.hypot(x - ox, z - oz) > r + or);
  const punto = (minBorde, r, intentos = 400, extra = () => true) => {
    for (let k = 0; k < intentos; k++){
      const x = R(870, 1530), z = R(595, 1370);
      if (!dentro(x, z) || distBorde(x, z) < minBorde || !lejosDeSalidas(x, z, 60) || !libreDe(x, z, r) || !extra(x, z)) continue;
      if (!libre(x, z)) continue;
      return [x, z];
    }
    return null;
  };
  // claro: saca los árboles del monte de verdad que quedan adentro (solo sus choques; los troncos se ven, por eso los lugares van donde hay lugar)
  const claroLleno = (x, z, r) => { for (let dx = -r; dx <= r; dx += 1.5) for (let dz = -r; dz <= r; dz += 1.5) if (dx * dx + dz * dz <= r * r && !libre(x + dx, z + dz)) return false; return true; };   // sin ningún tronco adentro (los lugares grandes tienen escaleras y paredes)
  const despejado = (x, z, r) => { for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2; if (!libre(x + Math.sin(a) * r, z + Math.cos(a) * r)) return false; } return libre(x, z); };

  const spots = [], escondites = [], ladders = [], lugares = [], altares = [], rarezas = [];
  const spot = (x, y, z, lugar = '') => spots.push({ x, y, z, lugar });

  // ---------- los 12 lugares ----------
  // cada uno arma su dibujo en coordenadas locales (m) y devuelve choques/puntos con toW (pasa de local a mundo)
  const LUG = {
    'Cabaña'(m, w){
      const c = '#5a4434', c2 = '#4a372a', piso = '#3d2e22', pi = '#6e6a62', F = .35;
      // base de piedra, piso y galería con dos escalones
      m.box(0, F / 2, 0, 6.6, F, 5.6, pi); w.floor(0, 0, 3.3, 2.8, F); w.col(0, 0, 3.3, 2.8, F - .05);
      m.box(0, F + .01, 0, 6.2, .03, 5.2, piso);
      m.box(0, F - .05, 3.8, 6.6, .12, 2, '#5d4632'); w.floor(0, 3.8, 3.3, 1, F); for (let x = -3.1; x <= 3.1; x += .3) m.box(x, F + .02, 3.8, .02, .02, 2, '#3a2a1e');
      m.box(0, .12, 5, 1.6, .24, .4, pi); w.floor(0, 5, .8, .2, .2);
      // paredes de troncos (muro + vetas), dos puertas y tres ventanas con postigos
      w.muro(-3.1, 2.6, 3.1, 2.6, 2.4, .32, c, [[2.6, 3.6, 0, 2.05], [.6, 1.6, .9, 1.8], [4.6, 5.6, .9, 1.8]], F, c2);
      w.muro(-3.1, -2.6, 3.1, -2.6, 2.4, .32, c, [[1.2, 2.1, 0, 2.05], [3.8, 4.8, .9, 1.8]], F, c2);
      w.muro(-3.1, -2.6, -3.1, 2.6, 2.4, .32, c, [], F); w.muro(3.1, -2.6, 3.1, 2.6, 2.4, .32, c, [[1.9, 2.9, .9, 1.8]], F, c2);
      for (let y = F + .3; y < F + 2.4; y += .3){ for (const sg of [-1, 1]){ m.box(0, y, sg * 2.77, 6.3, .04, .02, c2); m.box(sg * 3.27, y, 0, .02, .04, 5.3, c2); } }
      for (const [x, z] of [[-3.1, 2.6], [3.1, 2.6], [-3.1, -2.6], [3.1, -2.6]]) for (let y = F + .15; y < F + 2.4; y += .3) m.cyl(x, y, z, .17, .4, '#4e3a2a', Math.PI / 2, (y * 7) % 1.6, 0);
      for (const [x, ry2] of [[-2, 0], [2, 0]]) { m.box(x - .62, F + 1.35, 2.8, .25, 1, .05, '#3e5a3a', 0, ry2 + .5, 0); m.box(x + .62, F + 1.35, 2.82, .25, 1, .05, '#3e5a3a', 0, ry2 - .9, 0); }
      // techo a dos aguas con alero, medio hundido de un lado, y chimenea de piedra
      m.box(-1.8, 3.35, 1.55, 3.8, .12, 3.6, '#2f2a26', .42, 0, 0); m.box(2.2, 3.15, 1.75, 2.6, .12, 3.6, '#2f2a26', .55, 0, .12);
      m.box(0, 3.35, -1.55, 7.2, .12, 3.6, '#2f2a26', -.42, 0, 0); m.box(0, 4.08, 0, 7.3, .2, .24, '#2a221c');
      for (let x = -3.4; x <= 3.4; x += .6) m.box(x, 3.4, -1.55, .05, .04, 3.6, '#24201c', -.42, 0, 0);
      for (const sg of [-1, 1]) for (let k = 0; k < 6; k++) m.box(sg * 3.1, 2.85 + k * .2, 0, .3, .2, 5.0 * (1 - (k + .5) / 6), c);
      m.box(-3.55, 2.4, -1.2, .8, 4.8, 1, pi); m.box(-3.55, 4.95, -1.2, .6, .3, .7, '#55524c'); w.col(-3.55, -1.2, .4, .5, 4.8);
      // galería: postes, techito y un sillón hamaca
      for (const x of [-3, -1, 1, 3]){ m.box(x, F + 1.2, 4.7, .14, 2.4, .14, '#4e3a2a'); w.col(x, 4.7, .08, .08, 2.6); }
      m.box(0, F + 2.45, 3.8, 6.8, .1, 2.2, '#3a332c', .1, 0, 0);
      m.box(-2, F + .45, 3.6, .55, .06, .55, '#4b3828'); m.box(-2, F + .8, 3.38, .55, .7, .05, '#4b3828', -.2); for (const sg of [-1, 1]) m.box(-2 + sg * .26, F + .08, 3.6, .04, .08, .8, '#4b3828', 0, 0, 0);
      // adentro: cama, mesa con silla volcada, estufa, estante con frascos, ropero (escondite)
      m.box(1.9, F + .3, -1.6, 1.0, .12, 1.9, '#4b3828'); m.box(1.9, F + .42, -1.6, .9, .12, 1.8, '#c8bfa8'); m.box(1.9, F + .5, -1.25, .92, .06, 1.1, '#6a2a22'); m.box(1.9, F + .7, -2.45, 1, .7, .06, '#4b3828');
      m.box(.2, F + .8, .2, 1.4, .08, .8, '#5d4632'); for (const [a, b] of [[-.6, -.33], [.6, -.33], [-.6, .33], [.6, .33]]) m.box(.2 + a, F + .4, .2 + b, .07, .8, .07, '#4b3828');
      m.box(1.3, F + .25, 1.1, .45, .06, .45, '#4b3828', 1.4, .4, 0); m.cyl(.0, F + .9, .1, .05, .18, '#c8c0a8'); m.box(.5, F + .88, .3, .2, .14, .14, '#3a2a1e');
      m.box(2.6, F + .5, 1.5, .6, 1, .6, '#2a2826'); m.cyl(2.6, F + 1.9, 1.5, .07, 1.8, '#2a2826'); w.col(2.6, 1.5, .3, .3, F + 1);
      m.box(-.8, F + 1.6, -2.35, 1.6, .05, .25, '#4b3828'); for (let k = 0; k < 5; k++) m.cyl(-1.4 + k * .3, F + 1.72, -2.35, .05, .18, pick(['#6a8a5a', '#8a6a3a', '#5a6a7a']));
      m.box(-2.3, F + 1.05, 1.6, 1.1, 2.1, .65, '#3b2a1e'); m.box(-2.3, F + 1.05, 1.27, .02, 1.9, .02, '#20160f'); w.col(-2.3, 1.6, .55, .33, F + 2.2);
      w.esc(-2.3, .95, 'ropero', 'el ropero de la cabaña');
      w.col(.2, .2, .7, .4, F + .9); w.col(1.9, -1.6, .5, .95, F + .6);
      // afuera: leña, tocón con hacha y un tambor de agua
      for (let f = 0; f < 3; f++) for (let k = 0; k < 6 - f; k++) m.cyl(3.65, .14 + f * .25, -1.6 + (k - (5 - f) / 2) * .27, .12, 1, pick(['#5a3e28', '#6a4a30']), Math.PI / 2, Math.PI / 2, 0);
      w.col(3.65, -1.6, .5, .85, .8);
      m.cyl(-4.2, .3, 3.2, .35, .6, '#4a3626'); m.box(-4.2, .75, 3.2, .06, .5, .06, '#5a4630', 0, 0, .5); m.box(-4.05, .95, 3.2, .25, .12, .03, '#8a8a8a', 0, 0, .5); w.col(-4.2, 3.2, .35, .35, .6);
      m.cyl(4.1, .45, 2.6, .32, .9, '#3d4d5a'); w.col(4.1, 2.6, .32, .32, .9);
      w.spot(.2, F + .9, .2); w.spot(1.9, F + .6, -1.6); w.spot(-1.6, F + .5, 3.6);
    },
    'Casa del árbol'(m, w){
      const tr = '#6a6256', tr2 = '#5a5348', pl = '#6a5038', pl2 = '#5a4230', N = 18, RISE = .25, DA = .37, A0 = .3;
      // un árbol enorme: tronco, raíces y copa
      m.cyl(0, 5.5, 0, .72, 11, tr, 0, 0, 0, .78); m.cyl(0, 11.6, 0, .45, 2.4, tr2);
      for (let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2 + .2; palo(m, Math.cos(a) * .55, .45, -Math.sin(a) * .55, Math.cos(a) * 1.05, 0, -Math.sin(a) * 1.05, .14, tr2); }
      for (const [a, l, y] of [[.5, 3.6, 8.2], [2.2, 3.2, 9], [3.9, 3.4, 8.6], [5.2, 2.8, 9.6]]) palo(m, 0, y, 0, Math.cos(a) * l, y + 1.6, -Math.sin(a) * l, .2, tr2);
      for (let k = 0; k < 16; k++){ const a = R(0, 6.28), d = R(.5, 3.6), r = R(1.8, 3.2); m.ball(Math.cos(a) * d, R(8.8, 12.5), -Math.sin(a) * d, r, r * .7, r, pick(['#2c3d22', '#344a28', '#26361e', '#3a4d2a'])); }
      w.col(0, 0, .58, .58, 14);
      // escalera caracol alrededor del tronco (se sube caminando)
      const E = w.caracol(0, 0, .8, 2.15, A0, N, RISE, DA, pl), TOP = E.top, aF = E.aF, ca = Math.cos(aF), sa = Math.sin(aF);
      const P = (u, v) => [ca * u + sa * v, -sa * u + ca * v];
      // plataforma: sale del tronco donde termina la escalera
      const U0 = 2.15, U1 = 5.7, V = 1.8, [dx, dz] = P((U0 + U1) / 2, 0);
      m.box(dx, TOP - .07, dz, U1 - U0, .14, 2 * V, pl2, 0, aF, 0); w.floorR(dx, dz, (U1 - U0) / 2, V, aF, TOP);
      for (let u = U0 + .15; u < U1; u += .3){ const [x, z] = P(u, 0); m.box(x, TOP + .004, z, .02, .01, 2 * V, '#3a2a1e', 0, aF, 0); }
      for (const [u, v] of [[U0 + .3, -V + .1], [U0 + .3, V - .1], [U1 - .1, -V + .1], [U1 - .1, V - .1]]){ const [x, z] = P(u, v); m.box(x, TOP / 2, z, .18, TOP, .18, '#4f3b29'); w.col(x, z, .1, .1, TOP - .3); }
      for (const v of [-1.2, 1.2]){ const [x0, z0] = P(.6, v * .3), [x1, z1] = P(U0 + 1.2, v); palo(m, x0, TOP - 1.6, z0, x1, TOP - .12, z1, .1, '#4f3b29'); }
      // baranda en tres lados (el del tronco queda abierto: ahí llega la escalera)
      const bar = (u0, v0, u1, v1) => { const [x0, z0] = P(u0, v0), [x1, z1] = P(u1, v1), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        for (const y of [.5, 1]) m.box(cx, TOP + y, cz, L, .07, .07, pl, 0, rot, 0); for (let d = 0; d <= L; d += .45){ const t = d / L; m.box(x0 + (x1 - x0) * t, TOP + .5, z0 + (z1 - z0) * t, .06, 1, .06, pl); }
        w.colR(cx, cz, L / 2, .08, rot, TOP + 1.1, TOP - .2); };
      bar(U1, -V, U1, V); bar(U0 + .1, V, U1, V); bar(U0 + .1, -V, U1, -V);
      // la casita de arriba: tablas, ventanita, puerta hacia la escalera y techo de chapa
      const H0 = 3.4, H1 = 5.3, VV = 1.45, Q = (u, v) => P(u, v);
      const mu = (u0, v0, u1, v1, hu) => { const [x0, z0] = Q(u0, v0), [x1, z1] = Q(u1, v1); w.muro(x0, z0, x1, z1, 2.1, .1, '#7a5e43', hu, TOP, '#5a4230'); };
      mu(H1, -VV, H1, VV, [[1.1, 1.9, .9, 1.5]]); mu(H0, -VV, H1, -VV, [[.6, 1.3, .9, 1.5]]); mu(H0, VV, H1, VV, []); mu(H0, -VV, H0, VV, [[1.0, 1.9, 0, 1.8]]);
      { const [rx, rz] = P((H0 + H1) / 2, -.75), [rx2, rz2] = P((H0 + H1) / 2, .75); m.box(rx, TOP + 2.45, rz, H1 - H0 + .5, .08, 1.7, '#5e6266', -.38, aF, 0); m.box(rx2, TOP + 2.45, rz2, H1 - H0 + .5, .08, 1.7, '#6f7378', .38, aF, 0); }
      { const [x, z] = P(H1 - .5, -.9); m.box(x, TOP + .25, z, .7, .5, .45, '#4a3626', 0, aF, 0); const [x2, z2] = P(H1 - .5, .8); m.box(x2, TOP + .02, z2, .9, .03, .7, '#7a2a22', 0, aF, 0); const [x3, z3] = P(H0 + .5, -1.1); m.box(x3, TOP + .9, z3, .2, .3, .2, '#2b2b2b'); }
      // de una rama cuelga una hamaca de soga y un farolito
      const [hx, hz] = P(-2.4, 1.2); m.cyl(hx, 7.6, hz, .012, 6.6, '#b6a888'); m.cyl(hx + .4, 7.6, hz, .012, 6.6, '#b6a888'); m.box(hx + .2, 1.3, hz, .6, .05, .25, '#5a4630'); palo(m, 0, 8.6, 0, hx + .3, 10.9, hz, .14, tr2);
      const s1 = P(H1 - .5, -.9), s2 = P(H0 + .7, .6); w.spot(s1[0], TOP + .55, s1[1]); w.ros(s2[0], TOP + .05, s2[1]); w.spot(1.6, .1, -1.8);
    },
    'Ruinas de la capilla'(m, w){
      const pi = '#8d877c', pi2 = '#77726a', mu = '#6a7a4a';
      // muros que quedaron en pie, con ventanas en arco y una torre a medio caer
      w.muro(-4, -6, -4, 6, 3.6, .6, pi, [[2, 3, 1.6, 3.0], [5.5, 6.5, 1.6, 3.0], [9, 10, 1.6, 3.0]], 0, pi2);
      w.muro(4, -6, 4, -1, 2.6, .6, pi2, [[2, 3, 1.4, 2.4]], 0, pi2); w.muro(4, 2.4, 4, 6, 3.2, .6, pi, [[1.2, 2.2, 1.6, 2.8]], 0, pi2);
      w.muro(-4, -6, 1, -6, 2.0, .6, pi2); w.muro(2.2, -6, 4, -6, 3.4, .6, pi);
      for (const [x, z, h] of [[-4, 6, 4.4], [4, 6, 3.2], [4, -1, 2.6], [-4, -6, 4]]) m.box(x, h / 2, z, .9, h, .9, pi2);
      for (let k = 0; k < 8; k++) m.box(-3.65, R(.5, 3), R(-5.5, 5.5), .06, R(.5, 1.3), R(.4, 1.1), pick([mu, '#5a6a3a']));
      // frente con arco roto y la torre del campanario
      m.box(-1.6, 1.9, 6, .7, 3.8, .7, pi); m.box(1.6, 1.4, 6, .7, 2.8, .7, pi2); m.box(-.9, 3.9, 6, 2, .5, .7, pi, 0, 0, -.2);
      w.col(-1.6, 6, .35, .35, 4); w.col(1.6, 6, .35, .35, 3);
      w.muro(-6.6, 4, -4.3, 4, 6.4, .5, pi, [[.7, 1.6, 4.4, 5.6]]); w.muro(-6.6, 6.3, -4.3, 6.3, 5.0, .5, pi2, [[.7, 1.6, 3.6, 4.6]]); w.muro(-6.6, 4, -6.6, 6.3, 5.8, .5, pi, [[.7, 1.6, 0, 2.1], [.7, 1.6, 4.0, 5.2]]);
      m.box(-5.45, .02, 5.15, 1.8, .04, 1.8, '#3a3632');
      // campana caída, bancos rotos, vigas del techo que se vinieron abajo
      m.cyl(-2.2, .35, 3.4, .45, .6, '#6a5a2e', .3, 0, 1.3); m.cyl(-2.45, .45, 3.0, .5, .08, '#5a4a26', .3, 0, 1.3);
      for (let k = 0; k < 5; k++){ const z = 3.2 - k * 1.6, tl = R(-.3, .3); m.box(1.4, .45, z, 2.2, .08, .45, '#4a3626', 0, tl, R(-.15, .15)); m.box(1.4, .75, z - .2, 2.2, .5, .05, '#4a3626', 0, tl, 0); if (k % 2) m.box(-1.2, .25, z + .3, 1.6, .08, .45, '#4a3626', .6, .4, 0); w.colR(1.4, z, 1.1, .3, tl, .9); }
      for (const [x, z, a, b] of [[0, 1, .9, .3], [-1, -3, -.7, 1.2], [2.2, -1.8, .5, -.4]]) m.box(x, 1.5, z, .3, .3, 7.4, '#3a2e24', a, b, 0);
      // altar de piedra con una cruz, y escombros
      m.box(0, .25, -4.6, 3, .5, 1.8, pi2); w.floor(0, -4.6, 1.5, .9, .5); m.box(0, .95, -4.9, 2, .9, .8, '#9a9488'); m.box(0, 2.4, -5.6, .2, 2, .12, '#3a2e24'); m.box(0, 2.9, -5.6, 1.1, .16, .12, '#3a2e24');
      for (let k = 0; k < 14; k++) m.box(R(-3.5, 3.5), .15, R(-5.5, 5.5), R(.3, .8), R(.2, .4), R(.3, .7), pi2, R(0, 1), R(0, 3), R(0, 1));
      w.col(0, -4.9, 1, .45, 1.4);
      w.velas([[-.6, 1.45, -4.8], [.5, 1.45, -4.9], [-5.6, .1, 5.4]]);
      w.spot(0, 1.45, -4.8); w.spot(-3.3, .1, 4.5); w.ros(-5.2, .1, 4.8);
    },
    'Galpón'(m, w){
      const ch = '#6f7378', ch2 = '#5e6266', ox = '#7a4a2e', H = 4.6, LO = 2.4;
      m.box(0, .05, 0, 10, .1, 7, '#55524c');
      // chapa acanalada, frente con portón corredizo a medio abrir
      w.muro(-5, -3.5, 5, -3.5, H, .08, ch2); w.muro(-5, -3.5, -5, 3.5, H, .08, ch, [[2.5, 3.5, .9, 1.6]]); w.muro(5, -3.5, 5, 3.5, H, .08, ch, [[1, 2, 0, 2.2]]);
      w.muro(-5, 3.5, 5, 3.5, H, .08, ch, [[2.6, 7.4, 0, 3.6]]);
      for (let x = -4.8; x <= 4.8; x += .4){ m.box(x, H / 2, -3.45, .05, H, .03, ch); if (x < -2.4 || x > 2.4) m.box(x, H / 2, 3.45, .05, H, .03, ch2); }
      m.box(-3.7, 1.8, 3.62, 2.8, 3.6, .06, ox); m.box(-1.3, 3.7, 3.62, 5.8, .1, .1, '#3a3a3a');
      // techo a dos aguas sobre cabriadas de fierro
      for (const sg of [-1, 1]) m.box(0, H + .55, sg * 1.85, 10.4, .07, 3.95, sg > 0 ? ch : ch2, sg * .3, 0, 0);
      for (let x = -4.5; x <= 4.6; x += 1.5){ palo(m, x, H, -3.5, x, H + 1.1, 0, .04, '#3a3a3a'); palo(m, x, H, 3.5, x, H + 1.1, 0, .04, '#3a3a3a'); palo(m, x, H, -3.5, x, H, 3.5, .04, '#3a3a3a'); palo(m, x, H, 0, x, H + 1.1, 0, .03, '#3a3a3a'); }
      // entrepiso al fondo con escalera (se sube caminando): fardos, una radio vieja
      m.box(0, LO - .06, -2.45, 9.8, .12, 2.1, '#5a4630'); w.floor(0, -2.45, 4.9, 1.05, LO);
      for (const x of [-4, -1.3, 1.3]) { m.box(x, LO / 2, -1.45, .14, LO, .14, '#4a3828'); w.col(x, -1.45, .08, .08, LO - .2); }
      m.box(0, LO + .5, -1.42, 6.2, .06, .06, '#4a3828'); for (let x = -3.9; x <= 2.2; x += .6) m.box(x, LO + .25, -1.42, .05, .5, .05, '#4a3828'); w.col(-.85, -1.42, 3.1, .06, LO + 1, LO - .2);
      w.escalera(3.6, 1.6, Math.PI / 2, 10, LO / 10, .3, .9, '#5a4630');
      for (const [x, z, h] of [[-3.6, -2.6, 0], [-2.4, -2.7, 0], [-3.0, -2.6, .55], [.5, -2.8, 0]]){ m.box(x, LO + .28 + h, z, 1.1, .55, .8, '#b39a5a'); m.box(x, LO + .28 + h, z, 1.12, .05, .82, '#8a7442'); }
      m.box(1.8, LO + .2, -3.0, .45, .3, .2, '#3a2a1e'); m.cyl(1.7, LO + .2, -2.89, .08, .02, '#8a8a7a', Math.PI / 2, 0, 0);
      // abajo: cajones (escondite), tambores, un tractorcito desarmado y herramientas
      m.box(1.6, .55, -.6, 1.6, 1.1, 1.1, '#6a5238'); m.box(1.6, 1.15, -.6, 1.6, .06, 1.1, '#5a4430'); w.col(1.6, -.6, .8, .55, 1.2); w.esc(1.6, .2, 'cajon', 'el cajón del galpón');
      for (const [x, z] of [[-4.3, 2.6], [-3.6, 2.8], [-4.2, 1.9]]){ m.cyl(x, .45, z, .3, .9, '#3d4d5a'); w.col(x, z, .3, .3, .9); }
      m.box(-1, .7, .4, 1.2, .8, 2, '#8a3a1e'); m.cyl(-1.65, .55, -.3, .55, .3, '#1d1b1a', 0, 0, Math.PI / 2); m.cyl(-.35, .3, 1.1, .3, .2, '#1d1b1a', 0, 0, Math.PI / 2); m.box(-1, 1.3, .9, .5, .4, .4, '#3a3a3a'); w.col(-1, .4, .7, 1.1, 1.3);
      m.box(4.9, 1.6, -1.5, .05, 1.4, 1.6, '#5a4630'); for (let k = 0; k < 5; k++) m.box(4.85, 1.2 + k * .2, -2 + k * .25, .03, .5, .05, '#8a8a8a', 0, 0, .2);
      w.spot(-3.0, LO + 1.1, -2.6); w.ros(.8, LO + .05, -2.2); w.spot(-3.6, .95, 2.6);
    },
    'Pozo'(m, w){
      for (let k = 0; k < 14; k++){ const a = k / 14 * Math.PI * 2; m.box(Math.sin(a) * .95, .45, Math.cos(a) * .95, .45, .9, .32, chance(.5) ? '#857d71' : '#6f685e', 0, a, 0); if (chance(.35)) m.box(Math.sin(a) * 1.13, R(.2, .7), Math.cos(a) * 1.13, .04, R(.2, .5), .25, '#4a5a32', 0, a, 0); }
      m.cyl(0, .92, 0, 1.12, .08, '#7a746a'); m.cyl(0, .05, 0, .78, .04, '#05080a');
      for (const sg of [-1, 1]) m.box(sg * 1.05, 1.5, 0, .16, 3, .16, '#4a3828');
      for (const sg of [-1, 1]) m.box(0, 3.15, sg * .55, 2.8, .07, 1.3, '#7a3a28', sg * .55, 0, 0);
      m.box(0, 3.45, 0, 2.8, .1, .1, '#3a2a1e');
      m.cyl(0, 2.35, 0, .12, 1.9, '#5a4630', 0, 0, Math.PI / 2); m.box(1.2, 2.35, .18, .05, .05, .4, '#3a3a3a'); m.box(1.2, 2.2, .36, .05, .3, .05, '#3a3a3a');
      m.cyl(.1, 1.75, 0, .012, 1.2, '#9a9184'); m.cyl(.1, 1.0, 0, .17, .3, '#5d5b55'); m.cyl(-1.4, .17, .6, .17, .3, '#6a6a62', .3, 0, .2);
      w.col(0, 0, 1.2, 1.2, 1);
      w.spot(1.05, .97, .3); w.spot(-1.4, .1, .9);
    },
    'Puesto de caza'(m, w){
      const pa = '#5d4a36', TOP = 4.25, H = 1.3;
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) palo(m, x * 1.45, 0, z * 1.45, x * 1.15, TOP + 1.9, z * 1.15, .1, pa);
      for (const y of [1.4, 2.8]) for (const [x, z, lx, lz] of [[0, -1.38, 2.7, .06], [0, 1.38, 2.7, .06], [-1.38, 0, .06, 2.7], [1.38, 0, .06, 2.7]]) m.box(x, y, z, lx, .07, lz, pa);
      for (const sg of [-1, 1]) palo(m, -1.42, .2, sg * 1.42, 1.42, 2.8, -sg * 1.42, .04, pa);
      m.box(0, TOP - .07, 0, 2.7, .14, 2.7, '#4a3a2a'); w.floor(0, 0, 1.35, 1.35, TOP);
      // escalera recta de verdad (se sube caminando) que llega al hueco de la baranda
      w.escalera(-.62, -1.35 - 17 * .3, -Math.PI / 2, 17, TOP / 17, .3, .9, pa);
      // paredes bajas de tablas con troneras y techo
      const mu = (x1, z1, x2, z2, hu) => w.muro(x1, z1, x2, z2, H, .08, '#6a5440', hu, TOP);
      mu(-1.35, 1.35, 1.35, 1.35, [[.8, 1.9, .8, 1.15]]); mu(1.35, -1.35, 1.35, 1.35, [[.8, 1.9, .8, 1.15]]); mu(-1.35, -1.35, -1.35, 1.35, [[.8, 1.9, .8, 1.15]]); mu(-.15, -1.35, 1.35, -1.35, []);
      for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) m.box(x, TOP + 1.3, z, .08, 1.3, .08, pa);
      m.box(0, TOP + 2.0, 0, 3.1, .08, 3.1, '#3e3a34', .14, 0, 0);
      m.box(.7, TOP + .2, .9, .5, .4, .35, '#3d4d5a'); m.box(-.7, TOP + .45, .9, .3, .02, .3, '#c8c0a8'); m.box(.9, TOP + .7, -1.25, .15, .6, .04, '#2a2a2a', 0, 0, .3);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.col(x * 1.35, z * 1.35, .13, .13, TOP - .3);
      w.spot(.6, TOP + .45, .9); w.ros(-.6, TOP + .05, .5);
    },
    'Cruz gigante'(m, w){
      const pi = '#7c776e', pi2 = '#8a857b', ma = '#3b2c20';
      // tres escalones de piedra, cruz de quebracho con clavos, y el altar de las promesas
      m.box(0, .2, 0, 4, .4, 4, pi); m.box(0, .55, 0, 3, .3, 3, pi2); m.box(0, .85, 0, 2, .3, 2, pi); w.floor(0, 0, 2, 2, .4); w.floor(0, 0, 1.5, 1.5, .7); w.floor(0, 0, 1, 1, 1);
      for (let k = 0; k < 10; k++) m.box(R(-1.9, 1.9), .41, R(-1.9, 1.9), R(.2, .5), .02, R(.2, .5), '#4a5a32');
      m.box(0, 5.2, 0, .5, 8.4, .5, ma, 0, 0, .04); m.box(.12, 7.1, 0, 3.8, .46, .46, ma, 0, 0, .04);
      for (const [x, y] of [[0, 3], [0, 4.5], [-1.4, 7.1], [1.6, 7.1], [.1, 7.1]]) m.box(x, y, .26, .08, .08, .1, '#2a2a2a');
      m.box(.05, 6.4, .27, .7, 1, .04, '#6b1010', 0, 0, .3); m.box(-1.5, 6.8, .25, .2, .6, .03, '#d8d2c4', 0, 0, .1);
      m.cyl(0, 7.9, 0, .5, .04, '#5a4a26', Math.PI / 2, 0, 0); for (let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; m.box(Math.cos(a) * .55, 7.9 + Math.sin(a) * .55, .02, .1, .1, .03, '#6a5a2e', 0, 0, a); }
      for (let k = 0; k < 12; k++) m.cyl(R(-.9, .9), 1.1, R(-.9, .9), .04, R(.12, .3), '#e6dcc4');
      for (let k = 0; k < 6; k++){ const a = R(0, 6.28); m.box(Math.cos(a) * 1.7, .72, Math.sin(a) * 1.7, .25, .02, .35, pick(['#d8d2c4', '#c9b88a']), 0, a, 0); }
      for (const [x, z] of [[-1.3, .95], [1.2, -.9]]){ m.cyl(x, .95, z, .1, .2, '#5a6a8a'); m.ball(x, 1.15, z, .14, .1, .14, pick(['#a33', '#cc5', '#ddd'])); }
      w.col(0, 0, .3, .3, 9); w.velas([[.6, 1.2, .5], [-.5, 1.2, -.6], [.2, 1.2, -.8]]);
      w.spot(.7, 1.05, .6); w.spot(-.6, 1.05, -.4); w.ros(.0, 1.05, .8); w.ros(-1.2, .75, 1.3);
    },
    'Cementerito'(m, w){
      const fe = '#4b3326';
      for (let k = 0; k < 12; k++){
        const x = (k % 4 - 1.5) * 2.2 + R(-.25, .25), z = (Math.floor(k / 4) - 1) * 3 + R(-.3, .3), tl = R(-.25, .25), tipo = Math.floor(R(0, 3.99)), c = pick(['#d8d2c4', '#bdb6a6', '#8a8478']);
        m.box(x, .08, z, 1, .16, 2, '#4a4038'); m.box(x, .18, z + .2, .8, .06, 1.5, chance(.5) ? '#3d4a2a' : '#5a4c3e');
        if (tipo === 0){ m.box(x, .65, z - .85, .1, 1.1, .1, '#5b4636', tl, 0, tl); m.box(x, .9, z - .85, .6, .1, .1, '#5b4636', tl, 0, tl); }
        else if (tipo === 1){ m.box(x, .55, z - .85, .7, .9, .14, c, tl * .5, 0, tl * .3); m.cyl(x, 1.0, z - .85, .35, .14, c, Math.PI / 2, 0, 0); }
        else if (tipo === 2){ for (let t = -.4; t <= .4; t += .2){ m.box(x + t, .4, z - .95, .03, .5, .03, fe); m.box(x + t, .4, z + .95, .03, .5, .03, fe); } m.box(x, .65, z - .95, .9, .03, .03, fe); m.box(x, .65, z + .95, .9, .03, .03, fe); m.box(x, .9, z - .9, .06, .7, .06, fe); m.box(x, 1.05, z - .9, .4, .06, .06, fe); }
        else { m.box(x, .4, z, .9, .5, 1.9, c, 0, 0, tl * .2); m.box(x, .9, z - .8, .5, .7, .12, c); }
        if (chance(.5)) m.cyl(x + .3, .25, z - .5, .04, .16, '#e6dcc4');
        if (chance(.4)){ m.cyl(x - .3, .3, z - .6, .07, .2, '#6a7a9a'); m.ball(x - .3, .45, z - .6, .12, .08, .12, pick(['#a33', '#dd5', '#eee', '#c6c'])); }
        w.col(x, z, .5, 1, .5);
      }
      // panteón chiquito al fondo, con rejita y ángel
      m.box(0, 1.3, -5.3, 2.4, 2.6, 1.8, '#c9c2b2'); m.box(0, 2.75, -5.3, 2.7, .3, 2.1, '#b8b1a1'); m.box(0, 3.15, -5.3, 1.6, .5, .3, '#b8b1a1', 0, 0, 0);
      m.box(0, 1, -4.38, 1, 2, .04, '#1a1a1a'); for (let t = -.4; t <= .4; t += .13) m.box(t, 1, -4.34, .03, 2, .03, '#3a3a3a');
      m.box(0, 3.65, -5.3, .3, .6, .25, '#d8d2c4'); for (const sg of [-1, 1]) m.box(sg * .3, 3.75, -5.35, .4, .5, .04, '#d8d2c4', 0, sg * .5, sg * .3); m.ball(0, 4.05, -5.3, .14, .16, .14, '#d8d2c4');
      w.col(0, -5.3, 1.25, .95, 3.4);
      // reja oxidada alrededor con portón de dos hojas medio caído
      for (const [x, z, lx, lz] of [[0, -6.5, 10, .05], [-5, -.75, .05, 11.5], [5, -.75, .05, 11.5], [-3.1, 5, 3.8, .05], [3.1, 5, 3.8, .05]]){
        m.box(x, 1.2, z, lx, .05, lz, fe); m.box(x, .25, z, lx, .05, lz, fe);
        const L = Math.max(lx, lz), n = Math.round(L / .25); for (let i = 0; i <= n; i++){ const t = i / n - .5; m.box(x + t * lx, .7, z + t * lz, .03, 1.1, .03, fe); m.box(x + t * lx, 1.32, z + t * lz, .05, .12, .05, fe); }
        w.col(x, z, lx / 2 + .03, lz / 2 + .03, 1.3);
      }
      for (const sg of [-1, 1]) m.box(sg * 1.2, 1.4, 5, .25, 2.8, .25, '#8a8478');
      m.box(-.75, .7, 5.45, .9, 1.1, .03, fe, 0, -1.1, 0); m.box(.9, .45, 5.25, .9, 1.1, .03, fe, 0, .5, 1.2);
      m.box(0, 2.9, 5, 2.7, .1, .1, fe); m.box(0, 3.1, 5, 1.3, .3, .04, fe);
      w.spot(-1.1, .2, 0); w.spot(2.2, .2, 3); w.ros(0, .1, -4.1);
      w.velas([[-2.1, .35, -.3], [2.7, .35, 2.5], [.3, .35, -2.3], [.5, .1, -4.2], [-.5, .1, -4.2]]);
    },
    'Tapera'(m, w){
      const ad = '#8f7356', ad2 = '#7b6249';
      // rancho de adobe derrumbado: paredes mordidas, una puerta, la ventanita, el techo de paja caído y el horno de barro
      w.muro(-2.6, -2.2, 2.6, -2.2, 2.2, .42, ad, [[1.4, 2.0, .9, 1.5]]); w.muro(-2.6, -2.2, -2.6, 2.2, 1.9, .42, ad2, [[1.6, 2.6, 0, 1.8]]);
      w.muro(2.6, -2.2, 2.6, .6, 1.3, .42, ad); w.muro(-2.6, 2.2, -.6, 2.2, .9, .42, ad2);
      for (let k = 0; k < 14; k++) m.box(R(-2.4, 2.4), R(.3, 1.8), chance(.5) ? -2.42 : -1.98, R(.2, .6), R(.15, .4), .03, pick(['#6a5440', '#a08262']));
      for (let k = 0; k < 10; k++) m.box(R(-1, 3), .15, R(.5, 3), R(.3, .7), R(.2, .35), R(.3, .6), ad2, R(0, .5), R(0, 3), R(0, .5));
      m.box(.4, 1.3, .2, 4, .14, 2.8, '#7a6544', .5, .2, .15); for (let k = 0; k < 9; k++) m.cyl(R(-1.5, 2), 1.2, R(-1.2, 1.4), .05, 3, '#6b5a44', R(-1, 1), R(0, 3), R(.8, 1.4));
      for (let k = 0; k < 18; k++) m.box(R(-1.4, 2.2), R(1, 1.7), R(-.9, 1.3), .02, .02, R(.4, .9), '#a8925e', R(0, 1), R(0, 3), R(0, 1));
      m.ball(-4, .7, -.6, .9, .75, .9, '#8a5a3a'); m.box(-3.2, .45, -.6, .25, .4, .35, '#1a120c'); m.cyl(-4, 1.45, -.6, .12, .3, '#7a4a2e'); w.col(-4, -.6, .85, .85, 1.4);
      m.box(-1.4, .4, -1.5, .7, .8, .5, '#5a4c3e'); m.box(1.2, .25, -1.6, .5, .5, .5, '#5a3e28', 0, .4, 0); m.cyl(1.9, .2, -1.4, .2, .4, '#6a6a62', 0, 0, 1.2);
      palo(m, 3.6, 0, 1.6, 3.6, 1.8, 1.6, .06, '#5c4a39'); m.box(3.6, 1.3, 1.35, .5, .6, .04, '#8a3a1e', 0, .3, 0);
      w.spot(-1.4, .85, -1.5); w.esc(-3.2, -.6, 'horno', 'el horno de barro');
    },
    'Auto abandonado'(m, w){
      const ox = '#6b4128', ox2 = '#5a3a26', vi = '#0f1416';
      // un Falcon viejo hundido en la maleza, con el capó abierto y una puerta caída
      m.box(0, .58, 0, 1.85, .5, 4.6, ox); m.box(0, .86, 1.55, 1.8, .06, 1.3, ox2, -.6, 0, 0); m.box(0, .86, -1.75, 1.8, .06, 1.1, ox2);
      m.box(0, 1.12, -.25, 1.6, .5, 2.1, ox2); m.box(0, 1.1, .92, 1.5, .48, .04, vi, -.4, 0, 0); m.box(0, 1.1, -1.37, 1.5, .44, .04, vi, .35, 0, 0);
      m.box(.82, 1.12, -.25, .03, .38, 1.9, vi); m.box(-.82, 1.12, .2, .03, .38, .9, vi);
      m.box(-1.45, .2, .4, .9, .06, 1.2, ox, 0, .3, Math.PI / 2 - .1);
      for (const [x, z, f] of [[-.92, 1.45, 1], [.92, 1.45, 1], [-.92, -1.45, 0], [.92, -1.45, 1]]) if (f) m.cyl(x, .3, z, .3, .2, '#1d1b1a', 0, 0, Math.PI / 2); else m.box(x, .18, z, .3, .3, .6, '#3a2a1e');
      m.box(.55, .7, 2.32, .3, .14, .04, '#c9c2a8'); m.box(-.55, .7, 2.32, .3, .14, .04, '#3a3a3a'); m.box(0, .45, 2.33, 1.8, .1, .04, '#8d8a80');
      m.box(0, .95, 1.55, 1.2, .4, .9, '#2a2826'); m.box(.3, .55, .1, .5, .4, .5, '#5a4630'); m.box(-.4, .85, -.6, .6, .1, .5, '#3a2a1e');
      for (let k = 0; k < 22; k++) m.ball(R(-1.6, 1.6), R(.15, .6), R(-2.8, 2.8), R(.3, .6), R(.3, .8), R(.3, .6), pick(['#2f3d22', '#3a4a28', '#2a361e', '#44522e']));
      for (let k = 0; k < 6; k++) palo(m, R(-.8, .8), .9, R(-1, 1), R(-1.5, 1.5), R(1.5, 2.2), R(-1.5, 1.5), .02, '#3a4a28');
      m.cyl(1.9, .25, -1.8, .3, .2, '#1d1b1a', Math.PI / 2, 0, 0); m.cyl(1.9, .45, -1.8, .3, .2, '#1d1b1a', Math.PI / 2, 0, 0);
      w.col(0, 0, .95, 2.35, 1.7); w.esc(1.25, 0, 'auto', 'el auto abandonado');
      w.spot(-1.3, .1, -1.8); w.spot(.3, .8, .1);
    },
    'Tendedero'(m, w){
      const pa = '#5c4a39';
      for (const x of [-4.6, 0, 4.6]){ m.box(x, 1.2, 0, .12, 2.4, .12, pa); m.box(x, 2.3, 0, .1, .1, 1.4, pa); w.col(x, 0, .1, .1, 2.4); }
      for (const z of [-.6, .6]) m.cyl(0, 2.25, z, .012, 9.2, '#b6b0a2', 0, 0, Math.PI / 2);
      w.sabanas([[-3.4, 1.6], [-1.2, 1.9], [1.2, 1.5], [3.3, 1.8]]);
      w.tela([[-4.4, 2.2, .6, .5, .6, '#7a2a22'], [2, 2.2, .6, .4, .5, '#3a4a6a'], [-2.4, 2.2, .6, .35, .45, '#c9c2a8']]);
      m.box(2.9, .25, 1.4, .7, .4, .5, '#8a7556'); m.box(2.9, .5, 1.4, .6, .1, .4, '#d9d4c6'); m.box(-3, .2, 1.6, .5, .4, .5, '#5a6a7a');
      m.box(4, .5, -1.6, .9, 1, .04, '#5a4c3e', -.3, .3, 0); m.box(-4.4, .03, -1.4, 1.2, .04, 2, '#c9c2a8', 0, .3, 0);
      w.esc(-1.2, .3, 'sabanas', 'abajo de las sábanas'); w.esc(3.3, .3, 'sabanas', 'entre las sábanas');
      w.spot(2.9, .5, 1.4);
    },
    'Fogón'(m, w){
      for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; m.box(Math.sin(a) * .95, .14, Math.cos(a) * .95, .38, .28, .3, pick(['#5d5850', '#4a4640']), 0, a, 0); }
      for (let k = 0; k < 5; k++) m.cyl(0, .22, 0, .07, 1.3, '#2a1d14', Math.PI / 2, k * .7, .2);
      for (const [x, z, a] of [[0, 2.5, 0], [2.4, -.6, 1.3], [-2.3, -.9, -1.2]]) m.cyl(x, .28, z, .25, 2, '#4e3a2a', 0, a, Math.PI / 2);
      palo(m, -.6, 0, -.4, 0, 1.6, 0, .03, '#3a3a3a'); palo(m, .6, 0, -.4, 0, 1.6, 0, .03, '#3a3a3a'); palo(m, 0, 0, .7, 0, 1.6, 0, .03, '#3a3a3a');
      m.cyl(0, 1.1, 0, .012, 1, '#3a3a3a'); m.cyl(0, .55, 0, .22, .3, '#1d1b1a'); m.cyl(0, .72, 0, .23, .03, '#2a2826');
      m.box(1.4, .15, 1.4, .3, .25, .3, '#8a8a8a', 0, .5, 0); m.cyl(1.7, .12, 1.1, .05, .24, '#3a6a3a', 0, 0, 1.5); m.cyl(-1.6, .1, 1.3, .08, .2, '#a33', 0, 0, 1.2);
      m.box(-2.7, .02, 1.9, 1.8, .04, .9, '#6a5a44'); m.box(-2.7, .1, 1.9, 1.6, .1, .7, '#4a5a6a');
      w.brasas(0, .22, 0); w.col(0, 0, .95, .95, .3);
      w.spot(2.3, .55, -.6); w.spot(-2.6, .2, 1.9);
    },
    'Espantapájaros'(m, w){
      m.box(0, 1.25, 0, .1, 2.5, .1, '#4c3a2a'); m.box(0, 1.8, 0, 1.7, .08, .08, '#4c3a2a');
      m.box(0, 1.45, 0, .6, .8, .32, '#4f5b3a'); m.box(0, 1.8, 0, 1.6, .26, .26, '#4f5b3a'); m.box(-.15, 1.3, .17, .2, .25, .02, '#6a2a22'); m.box(.2, 1.6, .17, .15, .15, .02, '#8a7a4a');
      m.box(0, .9, 0, .55, .5, .3, '#3a3f52'); for (const sg of [-1, 1]) m.box(sg * .15, .6, 0, .2, .4, .25, '#3a3f52', 0, 0, sg * .1);
      for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) m.box(sg * .83, 1.66 - k * .04, 0, .05, .22, .05, '#c9b06a', 0, 0, sg * (.3 + k * .18));
      for (let k = 0; k < 4; k++) m.box(R(-.1, .1), .45, R(-.1, .1), .04, .3, .04, '#c9b06a', R(-.4, .4), 0, R(-.4, .4));
      w.cabeza(0, 2.2, 0); w.col(0, 0, .2, .2, 2.5);
      // cuervos posados en el palo y en el alambrado, y un surco de maíz seco
      for (const [x, y, z] of [[.7, 1.88, 0], [-2.2, 1.12, -1.6], [2.4, 1.12, -1.6]]){ m.ball(x, y + .08, z, .1, .1, .16, '#141414'); m.ball(x, y + .2, z + .1, .06, .06, .07, '#141414'); m.box(x, y + .2, z + .18, .02, .02, .08, '#5a4a2a'); }
      for (let x = -3; x <= 3; x += .5){ palo(m, x, 0, -1.6, x, 1.1, -1.6, .03, '#5c4a39'); } m.box(0, 1, -1.6, 6.2, .02, .02, '#6a6a62'); m.box(0, .6, -1.6, 6.2, .02, .02, '#6a6a62');
      for (let k = 0; k < 26; k++){ const x = R(-3, 3), z = R(1, 3.5); palo(m, x, 0, z, x + R(-.2, .2), R(1, 1.8), z + R(-.2, .2), .025, '#a8925e'); m.box(x, R(.6, 1.4), z, .5, .02, .08, '#9a8656', 0, R(0, 3), R(-.6, .6)); }
      w.spot(.5, .1, .6);
    },
    'Casona'(m, w){
      // casona de dos pisos abandonada: se entra, se sube por la escalera de adentro y se sale al balcón
      const re = '#b8ad98', re2 = '#a39882', zo = '#6a6256', ma = '#4a3626', F = .3, P2 = 3.3, H1 = 3, H2 = 2.6;
      m.box(0, F / 2, 0, 10.4, F, 8.4, zo); w.floor(0, 0, 5.2, 4.2, F); w.col(0, 0, 5.2, 4.2, F - .05);
      m.box(0, F + .01, 0, 9.8, .02, 7.8, '#4a3a2c');
      // galería del frente con columnas y escalinata
      m.box(0, F / 2, 5.2, 10.4, F, 2, zo); w.floor(0, 5.2, 5.2, 1, F); m.box(0, .1, 6.45, 3, .2, .5, zo); w.floor(0, 6.45, 1.5, .25, .15);
      for (const x of [-4.9, -2.4, 2.4, 4.9]){ m.cyl(x, F + 1.5, 6, .16, 3, '#cfc6b2'); m.box(x, F + .1, 6, .4, .2, .4, '#cfc6b2'); m.box(x, P2 - .1, 6, .4, .2, .4, '#cfc6b2'); w.col(x, 6, .18, .18, P2); }
      // planta baja: puerta grande, ventanas altas con rejas, tabique con puerta
      const vb = [.95, 2.4], fr = [[1, 2.2, ...vb], [3.2, 4.4, ...vb], [4.4, 5.6, 0, 2.6], [5.8, 7, ...vb], [8, 9.2, ...vb]];
      w.muro(-5, 4, 5, 4, H1, .3, re, fr, F, '#d0c7b3'); w.muro(-5, -4, 5, -4, H1, .3, re2, [[1.4, 2.6, ...vb], [7.4, 8.6, ...vb]], F, '#d0c7b3');
      w.muro(-5, -4, -5, 4, H1, .3, re2, [[2.5, 3.7, ...vb], [5.2, 6.4, ...vb]], F, '#d0c7b3'); w.muro(5, -4, 5, 4, H1, .3, re, [[1.2, 2.2, 0, 2.2], [5, 6.2, ...vb]], F, '#d0c7b3');
      w.muro(1, -4, 1, 4, H1, .16, '#c2b8a2', [[4.6, 5.6, 0, 2.2]], F);
      for (const [x0, x1] of [[-4, -2.8], [-1.8, -.6], [.8, 2], [3, 4.2]]) for (let x = x0 + .1; x < x1; x += .18) m.box(x, F + 1.7, 4.18, .025, 1.45, .025, '#2a2a2a');
      // escalera de adentro (se sube caminando) contra la pared del fondo
      const E = w.escalera(-3.9, -3.3, 0, 10, .3, .3, .9, ma, F);
      // entrepiso con el hueco de la escalera, y baranda alrededor del hueco
      m.box(0, P2 - .1, .6, 10, .2, 6.8, '#5a4630'); m.box(2.1, P2 - .1, -3.35, 5.8, .2, 1.1, '#5a4630'); m.box(-4.5, P2 - .1, -3.35, 1, .2, 1.1, '#5a4630');
      w.floor(0, .6, 5, 3.4, P2); w.floor(2.1, -3.35, 2.9, .55, P2);
      m.box(-2.3, P2 + .95, -2.78, 3.1, .07, .07, ma); for (let x = -3.8; x <= -.8; x += .3) m.box(x, P2 + .48, -2.78, .05, .95, .05, ma); w.col(-2.3, -2.78, 1.55, .06, P2 + 1.1, P2 - .2);
      for (let x = -4.8; x <= 4.8; x += .6) m.box(x, P2 - .22, 0, .12, .2, 7.8, '#3a2a1e');
      // planta alta: paredes más bajas, puerta al balcón, ventanas sin vidrio
      const va = [.9, 2.1];
      w.muro(-5, 4, 5, 4, H2, .26, re, [[1.2, 2.4, ...va], [4.4, 5.6, 0, 2.2], [7.6, 8.8, ...va]], P2, '#d0c7b3'); w.muro(-5, -4, 5, -4, H2, .26, re2, [[2, 3.2, ...va], [6.8, 8, ...va]], P2, '#d0c7b3');
      w.muro(-5, -4, -5, 4, H2, .26, re2, [[3.4, 4.6, ...va]], P2, '#d0c7b3'); w.muro(5, -4, 5, 4, H2, .26, re, [[3.4, 4.6, ...va]], P2, '#d0c7b3');
      // balcón con baranda de hierro
      m.box(0, P2 - .1, 5.2, 10.4, .2, 2.1, '#cfc6b2'); w.floor(0, 4.8, 2, .8, P2);
      for (const [x, z, lx, lz] of [[0, 5.55, 4, .05], [-1.98, 4.8, .05, 1.5], [1.98, 4.8, .05, 1.5]]){ m.box(x, P2 + 1, z, lx, .06, lz, '#2a2a2a'); const n = Math.round(Math.max(lx, lz) / .15); for (let i = 0; i <= n; i++){ const t = i / n - .5; m.box(x + t * lx, P2 + .5, z + t * lz, .025, 1, .025, '#2a2a2a'); } w.col(x, z, lx / 2 + .03, lz / 2 + .03, P2 + 1.1, P2 - .2); }
      // techo de chapa de cuatro aguas, con un agujero
      const TY = P2 + H2;
      m.box(0, TY + .9, 2.3, 10.8, .1, 4.9, '#5e5a52', .38, 0, 0); m.box(-2.4, TY + .9, -2.3, 6, .1, 4.9, '#5e5a52', -.38, 0, 0); m.box(3.9, TY + .7, -2.3, 3, .1, 4.9, '#6a5a4a', -.5, 0, .2);
      for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) m.box(sg * 5, TY + .2 + k * .35, 0, .26, .35, 8 * (1 - (k + .5) / 5), re);
      m.box(-3, TY + 1.4, -1.5, .7, 2, .7, '#7a5a44'); m.box(-3, TY + 2.45, -1.5, .85, .12, .85, '#5a4434');
      // adentro: sillones podridos, un piano, cuadros torcidos, ropero (escondite), cama de hierro arriba, muñeca
      m.box(3, F + .35, 2.5, 1.8, .5, .8, '#5a2a26'); m.box(3, F + .75, 2.85, 1.8, .5, .15, '#5a2a26'); w.col(3, 2.5, .9, .4, F + 1);
      m.box(-3.6, F + .6, 1.2, .6, 1.2, 1.6, '#1d1714'); m.box(-3.25, F + .95, 1.2, .3, .05, 1.5, '#d8d2c4'); w.col(-3.6, 1.2, .35, .8, F + 1.3);
      for (const [x, z, r] of [[-2, 3.83, .2], [2.6, 3.83, -.15], [4.83, -1, 0]]) m.box(x, F + 1.9, z, r === 0 ? .04 : .7, .9, r === 0 ? .6 : .04, '#3a2a1e', 0, 0, r);
      m.box(4.5, F + 1.05, -.6, .65, 2.1, 1.1, '#3b2a1e'); w.col(4.5, -.6, .33, .55, F + 2.2); w.esc(3.85, -.6, 'ropero', 'el ropero de la casona');
      m.box(2.5, P2 + .35, -1.8, 1, .1, 2, '#c8bfa8'); m.box(2.5, P2 + .75, -2.8, 1, .8, .05, '#2a2a2a'); m.box(2.5, P2 + .55, -.8, 1, .4, .05, '#2a2a2a'); w.col(2.5, -1.8, .5, 1, P2 + .6, P2 - .2);
      m.box(-3.4, P2 + .2, 2.5, .2, .4, .15, '#c9a0a0'); m.ball(-3.4, P2 + .5, 2.5, .12, .14, .12, '#e0c8b0');
      m.box(-1, P2 + .5, 3.5, 1.2, 1, .45, '#4a3626'); w.col(-1, 3.5, .6, .25, P2 + 1, P2 - .2); w.esc(-1, 2.9, 'baul', 'el baúl de arriba');
      w.spot(3, F + .65, 2.4); w.spot(2.5, P2 + .45, -1.6); w.ros(-3.4, P2 + .05, 2.2); w.spot(1.2, P2 + .05, 4.8);
    },
    'Escuela rural'(m, w){
      // escuelita de campo: aula con pupitres, pizarrón, mástil, campana y hamaca
      const bl = '#d9d2c2', bl2 = '#c8c0ae', F = .3, H = 3;
      m.box(0, F / 2, 0, 9.4, F, 6.4, '#8a8478'); w.floor(0, 0, 4.7, 3.2, F); w.col(0, 0, 4.7, 3.2, F - .05);
      w.muro(-4.5, 3, 4.5, 3, H, .26, bl, [[.8, 2, .9, 2.3], [3.9, 5.1, 0, 2.3], [7, 8.2, .9, 2.3]], F, '#fff');
      w.muro(-4.5, -3, 4.5, -3, H, .26, bl2, [[1.2, 2.4, .9, 2.3], [4, 5.2, .9, 2.3], [6.8, 8, .9, 2.3]], F, '#fff');
      w.muro(-4.5, -3, -4.5, 3, H, .26, bl2, [], F); w.muro(4.5, -3, 4.5, 3, H, .26, bl, [[2.2, 3.4, .9, 2.3]], F, '#fff');
      m.box(0, F + .4, 3.15, 9.2, .8, .04, '#4a6a8a'); m.box(0, F + .4, -3.15, 9.2, .8, .04, '#4a6a8a');
      for (const sg of [-1, 1]) m.box(0, F + H + .55, sg * 1.7, 9.8, .1, 3.7, '#7a3a28', sg * .32, 0, 0);
      for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) m.box(sg * 4.5, F + H + .15 + k * .25, 0, .26, .25, 6 * (1 - (k + .5) / 4), bl);
      m.box(0, F + H + .7, 3.6, 2.6, .4, .06, '#e8e2d2'); m.box(0, F + H + .7, 3.64, 2.2, .18, .02, '#2a3a6a');
      // pizarrón con algo escrito, escritorio de la maestra, pupitres de a dos (algunos tirados)
      m.box(-4.33, F + 1.6, 0, .05, 1.1, 2.8, '#1e2a22'); m.box(-4.3, F + 1.05, 0, .1, .05, 2.8, '#6a5a44');
      for (let k = 0; k < 5; k++) m.box(-4.3, F + 1.9 - k * .18, R(-.8, .3), .01, .03, R(.5, 1.6), '#d8d8d0');
      m.box(-3.3, F + .75, 1.6, 1.4, .06, .7, '#5a4630'); m.box(-3.3, F + .4, 1.6, 1.3, .7, .6, '#4a3626'); w.col(-3.3, 1.6, .7, .35, F + .8);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++){
        const x = -1.4 + r * 1.6, z = c ? 1.2 : -1.2, caido = chance(.25), rz = caido ? 1.4 : 0;
        m.box(x, F + .7, z, .5, .05, 1.2, '#7a5e43', 0, 0, rz); m.box(x + .55, F + .45, z, .4, .05, 1.1, '#7a5e43', 0, 0, rz);
        for (const sz of [-.5, .5]) m.box(x, F + .35, z + sz, .05, .7, .05, '#3a3a3a', 0, 0, rz);
        if (!caido) w.col(x + .2, z, .45, .6, F + .8);
      }
      m.box(3.6, F + 1, -2.6, 1.2, 2, .5, '#5a4630'); for (let k = 0; k < 6; k++) m.box(3.2 + k * .15, F + 1.5, -2.45, .1, .32, .3, pick(['#8a3a2a', '#3a5a7a', '#c9b06a', '#4a6a3a'])); w.col(3.6, -2.6, .6, .25, F + 2);
      m.box(1.5, F + .02, 0, 1.4, .02, .8, '#8a7a5a', 0, .4, 0); m.box(2.2, F + .1, -1.8, .3, .2, .2, '#a33', 0, .5, 0);
      // patio: mástil con bandera rota, campana colgada, hamaca y tobogán oxidado
      m.cyl(0, 3.5, 6.5, .06, 7, '#aaa'); m.ball(0, 7.05, 6.5, .1, .1, .1, '#c9a84a'); w.col(0, 6.5, .1, .1, 7);
      w.tela([[0, 6.6, 6.5, 1.3, .8, '#8ab4d8']]);
      palo(m, 3.4, 0, 4.5, 3.4, 2.6, 4.5, .07, '#4a3626'); m.box(3.4, 2.6, 4.75, .1, .1, .6, '#4a3626'); m.cyl(3.4, 2.3, 5, .16, .25, '#6a5a2e'); w.col(3.4, 4.5, .1, .1, 2.6);
      for (const sg of [-1, 1]) { palo(m, -4 + sg * .9, 0, 5.4, -4 + sg * .4, 2.3, 5, .05, '#7a4a2e'); palo(m, -4 + sg * .9, 0, 4.6, -4 + sg * .4, 2.3, 5, .05, '#7a4a2e'); }
      m.cyl(-4, 2.3, 5, .04, 1.9, '#7a4a2e', 0, 0, Math.PI / 2); for (const x of [-4.3, -3.7]) m.cyl(x, 1.6, 5, .01, 1.4, '#888');
      m.box(-4, .9, 5, .5, .04, .2, '#5a4630', 0, 0, .25);
      w.spot(-3.3, F + .85, 1.6); w.spot(1.8, F + .8, 1.2); w.ros(3.6, F + .05, -2.1);
    },
    'Pulpería'(m, w){
      // almacén de ramos generales: mostrador con reja, estantes con botellas, sulky en la puerta, palenque
      const ad = '#c4a882', ad2 = '#b39670', F = .25, H = 3.1;
      m.box(0, F / 2, 0, 8.4, F, 6.4, '#6e665a'); w.floor(0, 0, 4.2, 3.2, F); w.col(0, 0, 4.2, 3.2, F - .05);
      m.box(0, F / 2 - .03, 4.3, 8.4, F - .06, 2.2, '#5d4632'); w.floor(0, 4.3, 4.2, 1.1, F - .03);
      w.muro(-4, 3, 4, 3, H, .4, ad, [[1, 2, .9, 2], [3.4, 4.6, 0, 2.4], [6, 7, .9, 2]], F, '#8a6a4a'); w.muro(-4, -3, 4, -3, H, .4, ad2, [[3.4, 4.4, .9, 1.8]], F, '#8a6a4a');
      w.muro(-4, -3, -4, 3, H, .4, ad2, [], F); w.muro(4, -3, 4, 3, H, .4, ad, [[2.2, 3.2, 0, 2.2]], F);
      for (let k = 0; k < 16; k++) m.box(R(-3.8, 3.8), R(.6, 3), chance(.5) ? 3.21 : -3.21, R(.3, .8), R(.2, .4), .02, pick(['#9a7a58', '#d8c4a2', '#8a6a4a']));
      m.box(0, F + H + .3, 0, 9, .14, 7, '#4a4038', 0, 0, .05); for (let x = -4.2; x <= 4.2; x += .7) m.box(x, F + H + .2, 0, .1, .16, 7, '#3a2a1e');
      m.box(0, F + H - .05, 4.3, 8.6, .08, 2.4, '#3a332c', .12, 0, 0); for (const x of [-3.9, -1.5, 1.5, 3.9]){ m.box(x, (F + H) / 2, 5.3, .16, F + H, .16, '#4e3a2a'); w.col(x, 5.3, .09, .09, F + H); }
      m.box(0, F + H + .55, 3.25, 3.4, .6, .06, '#e8dcc0'); m.box(0, F + H + .55, 3.29, 3, .3, .02, '#7a2a22');
      // adentro: mostrador con reja hasta el techo, estanterías con botellas y latas, barriles, mesa con naipes
      m.box(0, F + .55, -.6, 5.2, 1.1, .7, '#5a4630'); m.box(0, F + 1.12, -.6, 5.3, .06, .8, '#4a3626'); w.col(0, -.6, 2.6, .4, F + 1.2);
      for (let x = -2.5; x <= 2.5; x += .2) m.box(x, F + 2.1, -.6, .025, 1.9, .025, '#2a2a2a'); m.box(0, F + 3.05, -.6, 5.2, .05, .05, '#2a2a2a');
      for (const y of [.6, 1.2, 1.8, 2.4]){ m.box(0, F + y, -2.6, 7.2, .05, .5, '#4a3626'); for (let k = 0; k < 22; k++){ if (chance(.3)) continue; const x = -3.4 + k * .32; if (chance(.5)){ m.cyl(x, F + y + .17, -2.6, .045, .3, pick(['#2a4a2a', '#5a3a1a', '#1a2a3a', '#8a8a7a'])); m.cyl(x, F + y + .36, -2.6, .02, .08, '#2a2a2a'); } else m.box(x, F + y + .1, -2.6, .18, .2, .14, pick(['#c9b06a', '#7a2a22', '#3a5a7a', '#d8d2c4'])); } }
      w.col(0, -2.6, 3.6, .3, F + 2.6);
      for (const [x, z] of [[3.3, 1.8], [3.4, 1], [2.7, 2.3]]){ m.cyl(x, F + .45, z, .32, .9, '#6a4a2e', 0, 0, 0, .32); m.cyl(x, F + .25, z, .34, .05, '#3a3a3a'); m.cyl(x, F + .7, z, .34, .05, '#3a3a3a'); w.col(x, z, .32, .32, F + .9); }
      m.box(-2.4, F + .75, 1.6, 1.2, .06, .9, '#5a4630'); for (const [a, b] of [[-.5, -.35], [.5, -.35], [-.5, .35], [.5, .35]]) m.box(-2.4 + a, F + .38, 1.6 + b, .06, .75, .06, '#4a3626'); w.col(-2.4, 1.6, .6, .45, F + .8);
      for (let k = 0; k < 6; k++) m.box(-2.4 + R(-.4, .4), F + .79, 1.6 + R(-.3, .3), .07, .005, .1, '#e8e2d2', 0, R(0, 3), 0); m.cyl(-2.1, F + .9, 1.4, .04, .22, '#2a4a2a');
      m.box(-1.6, F + .25, 2.2, .45, .05, .45, '#4a3626', 1.4, .3, 0);
      w.esc(1.8, -1.3, 'mostrador', 'atrás del mostrador');
      // afuera: palenque, sulky con una rueda rota, bebedero
      for (const x of [-3, -1.2]){ palo(m, x, 0, 7, x, 1.1, 7, .06, '#5a4630'); w.col(x, 7, .08, .08, 1.1); } m.box(-2.1, 1, 7, 2, .08, .08, '#5a4630');
      m.cyl(2.8, .7, 7, .7, .05, '#4a3626', 0, 0, Math.PI / 2); m.box(2.2, .9, 7, .9, .5, 1.2, '#3a2a1e', 0, 0, .25); palo(m, 2, .9, 7.4, 1, .1, 9.2, .04, '#4a3626'); palo(m, 2, .9, 6.6, 1, .1, 4.8, .04, '#4a3626'); m.box(1.6, .3, 7, .1, .6, .6, '#3a2a1e', 0, 0, 1.2);
      w.col(2.4, 7, .6, .8, 1.3);
      m.box(-4.8, .3, 4.5, .6, .6, 2, '#6a6a62'); m.box(-4.8, .58, 4.5, .45, .04, 1.8, '#18262a'); w.col(-4.8, 4.5, .3, 1, .6);
      w.spot(-2.4, F + .85, 1.6); w.spot(0, F + 1.2, -.6); w.ros(3.4, F + .95, 1.0);
    },
    'Mausoleo'(m, w){
      // panteón familiar de mármol gris: escalinata, columnas, puerta de hierro entreabierta y nichos adentro
      const ma = '#a8a49a', ma2 = '#93907f', F = .9;
      for (let k = 0; k < 3; k++){ m.box(0, k * .3 + .15, 0, 7.4 - k * .5, .3, 9 - k * .5, k % 2 ? ma2 : ma); w.floor(0, 0, 3.7 - k * .25, 4.5 - k * .25, (k + 1) * .3); }
      w.muro(-2.6, -3.2, 2.6, -3.2, 3.6, .4, ma, [], F); w.muro(-2.6, -3.2, -2.6, 2.4, 3.6, .4, ma2, [[3, 3.6, 1.6, 2.6]], F, ma); w.muro(2.6, -3.2, 2.6, 2.4, 3.6, .4, ma2, [[3, 3.6, 1.6, 2.6]], F, ma);
      w.muro(-2.6, 2.4, 2.6, 2.4, 3.6, .4, ma, [[1.9, 3.3, 0, 2.6]], F);
      m.box(-.45, F + 1.3, 2.75, .7, 2.6, .05, '#1a1a1a', 0, -.8, 0); m.box(.95, F + 1.3, 2.75, .7, 2.6, .05, '#1a1a1a', 0, .8, 0);
      for (const x of [-2.2, 2.2]){ m.cyl(x, F + 1.8, 3.6, .22, 3.6, '#bdb9ae'); m.box(x, F + 3.65, 3.6, .55, .15, .55, ma); m.box(x, F + .07, 3.6, .55, .15, .55, ma); w.col(x, 3.6, .25, .25, F + 3.7); }
      m.box(0, F + 3.85, .2, 6.2, .3, 7.4, ma2); m.box(0, F + 4.4, 3.8, 5.6, .8, .2, ma, 0, 0, 0);
      for (const sg of [-1, 1]) m.box(sg * 1.4, F + 4.5, 3.8, 3, .1, .25, ma, 0, 0, -sg * .28);
      m.box(0, F + 4.25, 3.92, 2.4, .3, .02, '#3a3632'); m.box(0, F + 5.1, 3.8, .14, .9, .14, ma2); m.box(0, F + 5.3, 3.8, .5, .12, .14, ma2);
      // adentro: nichos con placas, un cajón caído, flores secas y velas
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++){ const x = -1.8 + c * 1.2, y = F + .5 + r * .95; m.box(x, y, -2.95, 1, .8, .06, chance(.15) ? '#0a0a0a' : '#c9c4b8'); m.box(x, y, -2.91, .4, .14, .01, '#6a5a2e'); }
      m.box(1.2, F + .3, -.6, .7, .5, 1.9, '#3a2a1e', 0, .3, .15); m.box(1.05, F + .62, -.7, .72, .06, 1.95, '#4a3626', 0, .5, .45);
      for (let k = 0; k < 6; k++) m.cyl(R(-2, 2), F + .25, R(-2.6, 1.8), .06, .4, '#6a7a8a');
      w.col(1.2, -.6, .45, .95, F + .6);
      w.velas([[-1.5, F + .1, -2.6], [-.3, F + .1, -2.7], [1.6, F + .1, 1.6], [-1.8, .95, 4.2]]);
      w.spot(-1.2, F + .1, -1.6); w.ros(1.6, F + .7, -.5); w.esc(-1.6, 1.4, 'nicho', 'el rincón oscuro del panteón');
    },
    'Invernadero'(m, w){
      // invernadero de vidrio roto: caños de hierro, mesas con macetas, plantas que se escaparon
      const fe = '#4a4f4a', L = 10, A = 6, H = 2.4;
      for (let x = -L / 2; x <= L / 2; x += 2){ for (const sg of [-1, 1]){ m.box(x, H / 2, sg * A / 2, .07, H, .07, fe); w.col(x, sg * A / 2, .06, .06, H); } for (let k = 0; k < 8; k++){ const a0 = k / 8 * Math.PI, a1 = (k + 1) / 8 * Math.PI; palo(m, x, H + Math.sin(a0) * 1.5, -Math.cos(a0) * A / 2, x, H + Math.sin(a1) * 1.5, -Math.cos(a1) * A / 2, .035, fe); } }
      for (const sg of [-1, 1]){ m.box(0, H, sg * A / 2, L, .06, .06, fe); m.box(0, .5, sg * A / 2, L, .06, .06, fe); }
      m.box(0, H + 1.5, 0, L, .06, .06, fe);
      const vs = [];
      for (let x = -L / 2 + 1; x < L / 2; x += 2) for (const sg of [-1, 1]){ if (chance(.7)){ vs.push([x, H / 2 + .25, sg * A / 2, 1.9, H - .5, .02, '#bcd6d0']); w.col(x, sg * A / 2, .95, .06, H); } for (let k = 0; k < 8; k++){ if (chance(.4)) continue; const a = (k + .5) / 8 * Math.PI; vs.push([x, H + Math.sin(a) * 1.45, -Math.cos(a) * A / 2 * .98, 1.9, .02, .6, '#bcd6d0', a - Math.PI / 2, 0, 0]); } }
      w.vidrio(vs.map(b => b.length > 7 ? [b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], 0, 0] : b));
      m.box(L / 2, H / 2, 0, .05, H, .05, fe); m.box(L / 2 + .5, 1.1, 1.1, 1, 2.2, .05, fe, 0, -.8, 0);
      for (let k = 0; k < 18; k++) m.box(R(-L / 2, L / 2), .02, R(-A / 2 - 1, A / 2 + 1), R(.1, .4), .01, R(.1, .3), '#cfe2dc', 0, R(0, 3), 0);
      // mesas con macetas y plantas secas, una enredadera que se trepa por los caños
      for (const z of [-1.6, 1.6]){ m.box(0, .8, z, L - 2, .06, 1.1, '#6a5a44'); for (let x = -3.8; x <= 3.8; x += 1.9) for (const sz of [-.45, .45]) m.box(x, .4, z + sz, .06, .8, .06, '#4a3a2a'); w.col(0, z, L / 2 - 1, .55, .9);
        for (let x = -3.8; x <= 3.8; x += .5){ if (chance(.2)) continue; m.cyl(x, .95, z + R(-.3, .3), .12, .24, '#a85a3a', 0, 0, 0, .12); if (chance(.6)) m.ball(x, 1.2, z, R(.12, .25), R(.15, .35), R(.12, .25), pick(['#4a5a2a', '#6a5a3a', '#3a4a22'])); } }
      for (let k = 0; k < 4; k++) m.cyl(R(-3, 3), .12, R(-.4, .4), .12, .24, '#a85a3a', Math.PI / 2, R(0, 3), 0);
      for (let k = 0; k < 40; k++){ const x = -L / 2 + R(0, 3), a = R(0, Math.PI); m.ball(x, H + Math.sin(a) * 1.5, -Math.cos(a) * A / 2, R(.2, .4), R(.2, .4), R(.2, .4), pick(['#2c3d22', '#344a28', '#3a4d2a'])); }
      for (let k = 0; k < 14; k++) m.ball(R(-L / 2, L / 2), R(.2, .5), R(-.5, .5), R(.3, .6), R(.3, .6), R(.3, .6), pick(['#2c3d22', '#3a4d2a']));
      m.cyl(-4.3, .6, -2.4, .4, 1.2, '#3d4d5a'); m.box(3.8, .3, 2.6, .7, .6, .5, '#6a5238'); w.col(3.8, 2.6, .35, .25, .6);
      w.spot(-2, .95, -1.6); w.spot(2.4, .95, 1.6); w.esc(0, 0, 'plantas', 'entre las plantas del invernadero');
    },
    'Silos'(m, w){
      // tres silos de chapa con escalera caracol pegada al más alto, una noria y una tolva
      const ch = '#8a8e92', ch2 = '#7a7e82', R1 = 2.4, H1 = 8;
      for (const [x, z, r, h, c, big] of [[0, 0, R1, H1, ch, 1], [6.2, -.6, 2, 6.4, ch2, 0], [3.2, 5, 1.7, 5.4, ch, 0]]){
        m.cyl(x, h / 2, z, r, h, c); for (let y = .8; y < h; y += .8) m.cyl(x, y, z, r + .03, .05, '#6a6e72');
        m.cyl(x, h + .02, z, r + .1, .1, '#5a5e62');
        if (!big){ m.cyl(x, h + .5, z, r * .55, 1, c, 0, 0, 0); for (let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; palo(m, x + Math.cos(a) * r, h, z + Math.sin(a) * r, x + Math.cos(a) * r * .55, h + 1, z + Math.sin(a) * r * .55, .03, c); } m.cyl(x, h + 1.15, z, .3, .3, '#5a5e62'); }
        else { m.box(x + .6, h + .25, z - .6, .8, .3, .8, '#5a5e62'); m.box(x + .6, h + .42, z - .6, .7, .04, .7, '#3a3e42', 0, 0, .5); } m.box(x + r * .7, .9, z + r * .7, .9, 1.8, .05, '#3a3e42', 0, -Math.PI / 4, 0);
        for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; w.colR(x + Math.cos(a) * r * .97, z - Math.sin(a) * r * .97, .7, .15, a + Math.PI / 2, h); }
      }
      // escalera caracol por afuera del silo grande (se sube caminando) hasta la pasarela de arriba
      const E = w.caracol(0, 0, R1 + .1, R1 + 1.05, 0, 28, .29, .38, '#5a5e62');
      const ca = Math.cos(E.aF), sa = -Math.sin(E.aF), mx = ca * (R1 + .55), mz = sa * (R1 + .55);
      m.box(mx, E.top - .05, mz, 1.6, .1, 1.6, '#4a4e52'); w.floor(mx, mz, .8, .8, E.top);
      w.floor(0, 0, R1 * .8, R1 * .8, H1 + .1);
      for (let k = 0; k < 16; k++){ const a = k / 16 * Math.PI * 2, x = Math.cos(a) * (R1 - .05), z = -Math.sin(a) * (R1 - .05); m.box(x, H1 + .5, z, .04, 1, .04, '#3a3e42'); m.box(x, H1 + 1, z, .95, .05, .05, '#3a3e42', 0, a + Math.PI / 2, 0); if (Math.abs(((a - E.aF) % 6.283 + 6.283) % 6.283) > .5) w.colR(x, z, .48, .06, a + Math.PI / 2, H1 + 1.1, H1 - .2); }
      // la noria (pata de elevador) y tolva con un acoplado
      m.box(-4.4, 5, -1.2, .5, 10, .5, '#7a5a3a'); m.box(-4.4, 10.1, -1.2, .8, .5, .8, '#6a4a2e'); palo(m, -4.4, 9.8, -1.2, -.6, H1 + .9, -.2, .12, '#7a5a3a'); w.col(-4.4, -1.2, .3, .3, 10);
      m.box(-4.2, 1.6, 4.2, 2, .8, 2, '#6a6e72', 0, .3, 0); m.box(-4.2, .5, 4.2, .5, 1, .5, '#5a5e62'); for (const [a, b] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) m.box(-4.2 + a, .9, 4.2 + b, .08, 1.8, .08, '#5a5e62');
      m.box(-7, .9, 4.6, 2, 1, 3.6, '#8a3a22'); for (const z of [3.4, 5.8]) m.cyl(-7, .4, z, .4, 2.2, '#1d1b1a', 0, 0, Math.PI / 2); palo(m, -7, .6, 2.8, -7, .3, 1.6, .05, '#3a3a3a'); w.col(-7, 4.6, 1.05, 1.85, 1.4);
      for (let k = 0; k < 10; k++) m.box(R(-6, 7), .05, R(-4, 7), R(.3, 1), .1, R(.3, 1), '#b39a5a', 0, R(0, 3), 0);
      w.spot(.4, H1 + .15, .4); w.spot(-4.2, .1, 2.8); w.ros(-6.8, 1.45, 4.4); w.esc(-4.2, 4.2, 'tolva', 'abajo de la tolva');
    },
    'Tanque elevado'(m, w){
      // tanque de agua de hormigón en altura con escalera de caracol de fierro por el medio de las patas
      const ho = '#9a968c', ho2 = '#86827a', H = 9, RT = 2.6;
      for (let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2; const x = Math.cos(a) * 2.2, z = -Math.sin(a) * 2.2; m.box(x, H / 2, z, .4, H, .4, ho); w.col(x, z, .22, .22, H); }
      for (const y of [3, 6]) for (let k = 0; k < 6; k++){ const a0 = k / 6 * Math.PI * 2, a1 = (k + 1) / 6 * Math.PI * 2; palo(m, Math.cos(a0) * 2.2, y, -Math.sin(a0) * 2.2, Math.cos(a1) * 2.2, y, -Math.sin(a1) * 2.2, .14, ho2); }
      const T0 = H + 2.4; for (let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2; m.box(Math.cos(a) * 2.2, H + 1.2, -Math.sin(a) * 2.2, .4, 2.4, .4, ho); }
      m.cyl(0, T0 + .2, 0, RT + .4, .4, ho2); m.cyl(0, T0 + 1.7, 0, RT, 2.6, ho); m.cyl(0, T0 + 3.1, 0, RT + .15, .2, ho2); m.cyl(0, T0 + 3.4, 0, RT * .6, .4, ho);
      for (let k = 0; k < 7; k++) m.box(R(-1, 1) * RT * .7, T0 + R(.6, 2.8), RT * .98, R(.3, .9), R(.2, .6), .03, pick(['#6a6a5e', '#5a6a4a', '#7a6a52']));
      m.cyl(0, H / 2, 0, .1, H, '#3a3a3a');
      // caracol de fierro (se sube caminando) hasta la plataforma de abajo del tanque
      const N = Math.round((H - .1) / .27), E = w.caracol(0, 0, .2, 1.25, 0, N, (H - .1) / N, .42, '#4a4a48');
      // plataforma con baranda alrededor del tanque
      for (let k = 0; k < 16; k++){ const a = (k + .5) / 16 * Math.PI * 2, rm = (1.35 + RT + 1.2) / 2; m.box(Math.cos(a) * rm, H - .05, -Math.sin(a) * rm, RT + 1.2 - 1.35, .1, 2 * Math.PI * (RT + 1.2) / 16 + .05, '#5a5a56', 0, a, 0); }
      w.floor(0, 0, RT + .9, RT + .9, H - .02);
      for (let k = 0; k < 20; k++){ const a = k / 20 * Math.PI * 2, x = Math.cos(a) * (RT + 1.15), z = -Math.sin(a) * (RT + 1.15); m.box(x, H + .5, z, .04, 1, .04, '#3a3a3a'); m.box(x, H + 1, z, 1.2, .05, .05, '#3a3a3a', 0, a + Math.PI / 2, 0); w.colR(x, z, .62, .06, a + Math.PI / 2, H + 1.1, H - .3); }
      m.box(0, T0 - .1, 0, .3, .2, .3, '#3a3a3a');
      w.col(0, 0, .12, .12, H);
      for (let k = 0; k < 5; k++) m.box(R(-3, 3), .03, R(-3, 3), R(1, 2), .02, R(.5, 1.5), '#2a3a3a', 0, R(0, 3), 0);
      w.spot(1.8, H + .05, 1.8); w.ros(-1.8, H + .05, -1.8); w.spot(3.2, .1, 0);
    },
    'Mirador'(m, w){
      // torre de madera de tres pisos para ver el monte; arriba se ve más lejos (y te ven)
      const pa = '#5d4a36', pa2 = '#4e3d2c', L1 = 3.2, L2 = 6.4, S = 1.8;
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){ palo(m, x * 2.1, 0, z * 2.1, x * S, L2 + 2.2, z * S, .14, pa); w.col(x * 2.05, z * 2.05, .16, .16, L2 + 2); }
      for (const y of [1.6, 4.8]) for (const [x0, z0, x1, z1] of [[-1, -1, 1, 1], [1, -1, -1, 1]]) palo(m, x0 * 2.1, y - 1.5, z0 * 2.1, x1 * 2, y + 1.4, z1 * 2, .05, pa2);
      // escalera por afuera hasta el primer piso, y otra por adentro hasta el segundo (se suben caminando)
      m.box(0, L1 - .07, 0, 4, .14, 4, '#4a3a2a'); w.floor(0, 0, 2, 2, L1);
      m.box(0, L2 - .07, .3, 3.6, .14, 3, '#4a3a2a'); m.box(1.345, L2 - .07, -1.5, .91, .14, .6, '#4a3a2a'); w.floor(0, .3, 1.8, 1.5, L2); w.floor(1.345, -1.5, .455, .3, L2);
      w.escalera(1.6, 2.6, Math.PI, 11, L1 / 11, .27, .7, pa);
      w.escalera(-1.75, -1.55, 0, 11, (L2 - L1) / 11, .24, .6, pa, L1, false);
      const rail = (x, z, lx, lz, y) => { m.box(x, y + 1, z, lx, .07, lz, pa); m.box(x, y + .5, z, lx, .05, lz, pa); const n = Math.round(Math.max(lx, lz) / .5); for (let i = 0; i <= n; i++){ const t = i / n - .5; m.box(x + t * lx, y + .5, z + t * lz, .05, 1, .05, pa); } w.col(x, z, lx / 2 + .03, lz / 2 + .03, y + 1.1, y - .2); };
      rail(0, -2, 4, .06, L1); rail(-2, 0, .06, 4, L1); rail(2, 0, .06, 4, L1); rail(-1.8, 2, .4, .06, L1); rail(.7, 2, 2.6, .06, L1);
      rail(0, 1.8, 3.6, .06, L2); rail(-1.8, 0, .06, 3.6, L2); rail(1.8, 0, .06, 3.6, L2); rail(0, -1.8, 3.6, .06, L2); rail(-.455, -1.2, 2.69, .06, L2);
      m.box(0, L2 + 2.3, 0, 4.2, .1, 4.2, '#3e3a34', .1, 0, .1); m.box(0, L2 + 2.6, 0, 1, .5, 1, '#3e3a34');
      m.box(.8, L2 + .3, 1.1, .5, .6, .4, '#3d4d5a'); m.box(-.4, L2 + .05, .9, 1.2, .05, .6, '#7a2a22');
      w.spot(.8, L2 + .65, 1.1); w.spot(1.2, L1 + .1, 1.2); w.ros(-1.2, L2 + .05, .6);
    },
    'Capilla'(m, w){
      // capillita de campo entera: espadaña con campana, bancos, Virgen con velas; la puerta está abierta
      const bl = '#e2dccc', bl2 = '#d0c9b7', F = .35, H = 3.4;
      m.box(0, F / 2, 0, 5.6, F, 9.2, '#8a8478'); w.floor(0, 0, 2.8, 4.6, F); w.col(0, 0, 2.8, 4.6, F - .05); m.box(0, .1, 5, 2, .2, .8, '#8a8478'); w.floor(0, 5, 1, .4, .18);
      w.muro(-2.5, 4.3, 2.5, 4.3, H, .35, bl, [[1.9, 3.1, 0, 2.5]], F); w.muro(-2.5, -4.3, 2.5, -4.3, H, .35, bl2, [], F);
      w.muro(-2.5, -4.3, -2.5, 4.3, H, .35, bl2, [[2, 2.8, 1.3, 2.6], [5.8, 6.6, 1.3, 2.6]], F, '#9a7a4a'); w.muro(2.5, -4.3, 2.5, 4.3, H, .35, bl, [[2, 2.8, 1.3, 2.6], [5.8, 6.6, 1.3, 2.6]], F, '#9a7a4a');
      for (const [x, z] of [[-2.5, -2], [-2.5, 1.8], [2.5, -2], [2.5, 1.8]]) w.vidrio([[x, F + 1.95, z, .03, 1.3, .8, pick(['#c84a4a', '#4a6ac8', '#c8b04a'])]]);
      for (const sg of [-1, 1]) m.box(sg * 1.45, F + H + .9, 0, 3.4, .12, 9.4, '#7a3a28', 0, 0, sg * -.55);
      for (let k = 0; k < 5; k++) m.box(0, F + H + .15 + k * .36, 4.3, 5 * (1 - (k + .5) / 5), .36, .35, bl);
      // espadaña con campana que se mueve sola cada tanto
      m.box(0, F + H + 1.35, 4.35, 1.6, .5, .4, bl); for (const sg of [-1, 1]) m.box(sg * .6, F + H + 2.4, 4.35, .4, 2.6, .4, bl); m.box(0, F + H + 3.5, 4.35, 1.6, .4, .4, bl); m.box(0, F + H + 3.85, 4.35, .9, .3, .4, bl); m.box(0, F + H + 4.3, 4.35, .1, .6, .1, '#3a3a3a'); m.box(0, F + H + 4.4, 4.35, .35, .08, .08, '#3a3a3a');
      w.pieza(0, F + H + 2.8, 4.35, (q, g) => { q.cyl(0, -.3, 0, .28, .55, '#7a6a2e', 0, 0, 0); q.cyl(0, -.58, 0, .33, .08, '#6a5a26'); const o = R(0, 9); w.anim((dt, t) => { g.rotation.x = Math.sin(t * 1.1 + o) * .4 * Math.max(0, Math.sin(t * .07 + o)); }); });
      // adentro: altar, la Virgen en su nicho, bancos, reclinatorio caído, flores
      m.box(0, F + .5, -3.4, 2.2, 1, .9, bl2); m.box(0, F + 1.02, -3.4, 2.4, .05, 1, '#e8e2d2'); w.col(0, -3.4, 1.1, .45, F + 1.05);
      m.box(0, F + 2.1, -4.05, .9, 1.8, .2, '#5a6a9a'); m.box(0, F + 1.75, -3.95, .36, .9, .16, '#7a9ac8'); m.ball(0, F + 2.35, -3.95, .12, .14, .12, '#e0c8b0'); m.box(0, F + 1.95, -3.9, .5, .05, .05, '#e8d080');
      for (let k = 0; k < 5; k++){ const z = 2.6 - k * 1.1; for (const sg of [-1, 1]){ const x = sg * 1.25; m.box(x, F + .45, z, 1.4, .06, .4, '#5a4630'); m.box(x, F + .75, z + .2, 1.4, .5, .05, '#5a4630'); m.box(x, F + .22, z, 1.3, .44, .06, '#4a3626'); w.col(x, z, .7, .25, F + .9); } }
      m.box(1, F + .15, -2.4, .9, .1, .3, '#4a3626', 0, .5, 1.2);
      for (let k = 0; k < 4; k++){ m.cyl(R(-.9, .9), F + 1.25, -3.25, .06, .4, '#6a7a9a'); m.ball(R(-.9, .9), F + 1.5, -3.25, .14, .1, .14, pick(['#d33', '#eee', '#dd5'])); }
      w.velas([[-.8, F + 1.1, -3.1], [.7, F + 1.1, -3.2], [.1, F + 1.1, -3.0], [-.3, F + .05, -2.6]]);
      w.spot(.6, F + 1.1, -3.3); w.ros(-.6, F + 1.1, -3.5); w.esc(0, -2.7, 'altar', 'atrás del altar de la capilla');
    },
    'Gauchito Gil'(m, w){
      const rojo = '#b3121a', rojo2 = '#8c0e14';
      m.box(0, .2, 0, 2.2, .4, 1.8, '#8a8378');
      m.box(0, 1.05, 0, 1.3, 1.3, 1.1, rojo); m.box(0, 1.0, .56, .8, .8, .02, '#2a0a0a');
      for (const sg of [-1, 1]) m.box(sg * .36, 1.92, 0, .9, .08, 1.35, rojo2, 0, 0, sg * -.62);
      m.box(0, 2.42, 0, .06, .5, .06, '#e8e0d0'); m.box(0, 2.5, 0, .3, .06, .06, '#e8e0d0');
      m.box(0, 1.1, .54, .3, .42, .02, '#d9c27a');
      for (const [x, z] of [[-.25, .45], [.25, .45]]) m.cyl(x, .5, z, .035, .2, '#e6dcc4');
      w.velas([[-.25, .64, .45], [.25, .64, .45]]);
      w.col(0, 0, 1.1, .9, 1.7);
      const banderas = [];
      for (let k = 0; k < 7; k++){ const a = -1.3 + k * .43 + R(-.1, .1), r = R(2.3, 3.2), x = Math.sin(a) * r, z = Math.cos(a) * r - .3, h = R(2.6, 3.8);
        m.cyl(x, h / 2, z, .03, h, '#8a7a5a', R(-.05, .05), 0, R(-.05, .05)); banderas.push([x, h - .08, z, R(.7, 1), R(.45, .6), chance(.5) ? rojo : rojo2]); w.col(x, z, .06, .06, h); }
      w.tela(banderas);
      for (let k = 0; k < 6; k++) m.cyl(R(-1, 1), .15, R(1, 1.5), .045, .3, pick(['#2e5d2a', '#6b3a1a', '#a8b6b0']));
      for (const sg of [-1, 1]) m.cyl(sg * 1.6, .17, .9, .36, .2, '#c41a1a');
      w.spot(.6, .45, .75); w.spot(-1.6, .1, -.6);
      w.ros(0, .42, .7);
    },
    'Difunta Correa'(m, w){
      m.box(0, .15, 0, 2.6, .3, 2, '#9a958a');
      m.box(0, .9, -.3, 1.2, 1.2, 1, '#e8e4da'); for (const sg of [-1, 1]) m.box(sg * .33, 1.66, -.3, .8, .07, 1.2, '#7a2a1e', 0, 0, sg * -.7);
      m.box(0, .95, .21, .5, .7, .02, '#1a1410');
      m.box(0, 2.15, -.3, .05, .5, .05, '#3a2a1c'); m.box(0, 2.25, -.3, .28, .05, .05, '#3a2a1c');
      for (let k = 0; k < 80; k++){ const a = R(0, Math.PI * 2), r = Math.sqrt(R(0, 1)) * 1.7, x = Math.sin(a) * r, z = .6 + Math.cos(a) * r * .7; if (Math.abs(x) < .75 && z < .35) continue;
        const y = .3 + (1.7 - r) * R(0, .3); m.cyl(x, y + .13, z, .05, .26, pick(['#8fb8c8', '#a9cbd6', '#7aa6b8', '#c9dde2']), chance(.3) ? Math.PI / 2 : 0, R(0, 3), 0); }
      w.velas([[-.3, .45, .4], [.35, .45, .5]]);
      w.col(0, -.3, .65, .55, 1.6); w.col(0, .6, 1.4, .9, .45);
      w.spot(1.5, .1, -.9);
    },
    'Vagón'(m, w){
      const ma = '#6b3f2a', ma2 = '#5a3424', ox = '#4a3a33', L = 9, A = 2.8, H = 2.5, y0 = .3;
      for (let k = -6; k <= 6; k++) m.box(0, .04, k * .9, 2.4, .1, .22, '#4a4038');
      for (const sg of [-1, 1]) m.box(sg * .72, .12, 0, .08, .1, 12, '#5d4a3e');
      for (const zb of [-3, 3]) for (const sg of [-1, 1]) for (const dz of [-.7, .7]) m.cyl(sg * 1.2, .3, zb + dz, .38, .12, '#3a3532', 0, 0, Math.PI / 2);
      m.box(0, y0, 0, A, .14, L, '#4a3a2c'); w.floor(0, 0, A / 2 - .1, L / 2 - .1, y0 + .07);
      const tabla = (x, z, lx, lz) => { let i = 0; for (let y = y0 + .2; y < y0 + H; y += .3) m.box(x, y + .1, z, lx, .27, lz, i++ % 2 ? ma : ma2); };
      tabla(-A / 2, 0, .1, L); w.col(-A / 2, 0, .08, L / 2, y0 + H);
      tabla(A / 2, -2.85, .1, 3.3); tabla(A / 2, 2.85, .1, 3.3); w.col(A / 2, -2.85, .08, 1.65, y0 + H); w.col(A / 2, 2.85, .08, 1.65, y0 + H);
      for (const sg of [-1, 1]){ tabla(0, sg * L / 2, A, .1); w.col(0, sg * L / 2, A / 2, .08, y0 + H); }
      m.box(A / 2 + .12, y0 + H / 2 + .1, 2.5, .08, H, 2.4, '#7a4a30');
      m.box(A / 2 + .14, y0 + H + .18, 0, .1, .1, 7, ox);
      for (const [x, r] of [[-.95, .2], [0, 0], [.95, -.2]]) m.box(x, y0 + H + .32 - Math.abs(x) * .1, 0, 1.05, .08, L + .3, '#3d3a37', 0, 0, r);
      m.box(A / 2 + .4, .12, 0, .6, .14, .9, ox);
      m.box(-.8, y0 + .5, -3.2, .9, .8, .9, '#6a5238'); m.box(-.85, y0 + .32, 3.4, .8, .5, 1.2, '#a8915a'); m.box(-.7, y0 + .25, 1.8, .6, .35, .9, '#7a6a4a');
      w.col(-.8, -3.2, .45, .45, y0 + .9);
      for (let k = 0; k < 8; k++) m.ball(R(-2.4, 2.4), R(.2, .5), R(-5, 5), R(.3, .6), R(.3, .6), R(.3, .6), pick(['#2f3d22', '#3a4a28', '#2a361e']));
      w.esc(.4, 0, 'vagon', 'el vagón');
      w.spot(-.8, y0 + .95, -3.2); w.spot(.6, y0 + .1, 3.6);
    },
    'Molino'(m, w){
      const fe = '#5d5a55', ox = '#6e4a32', TOP = 6;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) palo(m, sx * 1.05, 0, sz * 1.05, sx * .7, TOP + .4, sz * .7, .05, fe);
      for (let y = 1.1; y < TOP; y += 1.2){ const e = 1.02 - y * .055; for (const [x, z, lx, lz] of [[0, -e, 2 * e, .05], [0, e, 2 * e, .05], [-e, 0, .05, 2 * e], [e, 0, .05, 2 * e]]) m.box(x, y, z, lx, .05, lz, fe); }
      m.box(0, TOP - .05, 0, 1.9, .1, 1.9, '#4a3a2a'); w.floor(0, 0, .95, .95, TOP);
      for (const [x, z, lx, lz] of [[0, .95, 1.9, .06], [.95, 0, .06, 1.9], [-.95, 0, .06, 1.9], [.45, -.95, 1, .06]]){ m.box(x, TOP + .9, z, lx, .06, lz, fe); m.box(x, TOP + .45, z, lx, .05, lz, fe); w.col(x, z, lx / 2 + .04, lz / 2 + .04, TOP + 1.1, TOP - .3); }
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.col(sx * 1, sz * 1, .1, .1, TOP - .4);
      w.escalera(-.5, -.95 - 20 * .25, -Math.PI / 2, 20, TOP / 20, .25, .8, fe);
      m.box(0, TOP + 1.2, 0, .2, 2.4, .2, fe); m.box(0, TOP + 2.25, -1.2, .07, .07, 2.4, fe); m.box(0, TOP + 2.45, -2.4, .04, .9, 1.1, '#7a7670');
      w.pieza(0, TOP + 2.25, .25, (q, g) => {
        for (let k = 0; k < 18; k++){ const a = k / 18 * Math.PI * 2; q.box(Math.sin(a) * 1.1, Math.cos(a) * 1.1, 0, .3, .9, .03, '#8a8680', 0, 0, -a); }
        q.cyl(0, 0, 0, .2, .2, '#3d3a37', Math.PI / 2, 0, 0);
        const o = R(0, 9); w.anim((dt, t) => { g.rotation.z += dt * (.7 + .5 * Math.sin(t * .23 + o)); });
      });
      const TX = 5.6, TR = 3.2;
      for (let k = 0; k < 24; k++){ const a = k / 24 * Math.PI * 2; m.box(TX + Math.sin(a) * TR, .8, Math.cos(a) * TR, .85, 1.6, .07, k % 2 ? ox : '#7a5236', 0, a, 0); }
      m.cyl(TX, 1.3, 0, TR - .06, .04, '#18262a');
      for (let k = 0; k < 12; k++){ const a = (k + .5) / 12 * Math.PI * 2; w.colR(TX + Math.sin(a) * TR, Math.cos(a) * TR, .88, .12, a, 1.6); }
      palo(m, .3, 1.2, .3, TX - TR, 1.5, 0, .05, fe);
      w.spot(.3, TOP + .1, .4); w.spot(1.7, .1, 1.6);
    },
    'Campamento'(m, w){
      const lona = '#6f7a4a', lona2 = '#5d6740';
      for (const sg of [-1, 1]) m.box(sg * .55, .78, 0, .06, 1.75, 2.6, sg > 0 ? lona : lona2, 0, 0, sg * .62);
      m.box(0, .03, 0, 1.9, .04, 2.6, '#3a3a2c');
      for (const z of [-1.3, 1.3]) m.box(0, .72, z, .05, 1.44, .05, '#5a4a3a');
      m.box(0, .5, -1.3, 1.3, .9, .04, lona2); m.box(.35, .45, 1.45, .7, .85, .04, lona, .5, .3, 0);
      w.col(0, 0, 1.05, 1.35, 1.6);
      w.esc(0, 1.9, 'carpa', 'la carpa');
      for (let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; m.box(3 + Math.sin(a) * .55, .1, 1.5 + Math.cos(a) * .55, .22, .2, .2, '#5d5850', 0, a, 0); }
      w.brasas(3, .12, 1.5);
      m.cyl(3, .45, 1.5, .2, .28, '#2b2b2b'); for (const sg of [-1, 1]) m.box(3 + sg * .5, .45, 1.5, .04, .9, .04, '#2b2b2b'); m.box(3, .88, 1.5, 1.05, .04, .04, '#2b2b2b');
      m.box(-1.8, .3, 1.6, .45, .6, .3, '#7a3a24', .2, .4, 0); m.box(-1.8, .63, 1.6, .4, .08, .3, '#5a2a1a', .2, .4, 0);
      for (const [x, z, rx, ry] of [[1.6, 3, 1.2, .7], [4.2, -.2, -1.3, -.3]]){ m.box(x, .25, z, .5, .05, .5, '#2f5d7a', rx, ry, 0); m.box(x, .1, z + .2, .45, .04, .04, '#888', 0, ry, 0); }
      m.box(-1.2, .06, -2.2, .22, .1, .08, '#d9d9d9');
      w.spot(-1.8, .1, 2.2); w.spot(3.6, .1, .6);
    },
    'Corral'(m, w){
      const pa = '#5d4a36', R0 = 5;
      for (let k = 0; k < 18; k++){
        const a0 = k / 18 * Math.PI * 2, a1 = (k + 1) / 18 * Math.PI * 2, x0 = Math.sin(a0) * R0, z0 = Math.cos(a0) * R0, x1 = Math.sin(a1) * R0, z1 = Math.cos(a1) * R0;
        m.box(x0, .8, z0, .16, 1.6, .16, pa, R(-.05, .05), 0, R(-.05, .05));
        if (k === 4) continue;   // la tranquera, abierta
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0);
        for (const y of [.45, .95, 1.4]) if (!(k === 11 && y === .95)) m.box(mx, y + R(-.04, .04), mz, L + .1, .1, .07, pa, 0, rot, R(-.03, .03));
        w.colR(mx, mz, L / 2 + .05, .12, rot, 1.6);
      }
      { const a = 4 / 18 * Math.PI * 2, x = Math.sin(a) * R0, z = Math.cos(a) * R0; for (const y of [.4, .8, 1.2]) m.box(x + .9, y, z + .9, 1.9, .09, .06, '#6b5640', 0, -.75, 0); m.box(x + 1.55, .8, z + 1.5, .1, 1.4, .1, '#6b5640'); }
      m.box(1.2, .3, -1.5, 2.6, .5, .7, '#4a4a48'); m.box(1.2, .53, -1.5, 2.4, .02, .5, '#1d2a2c'); w.col(1.2, -1.5, 1.3, .35, .55);
      m.box(-R0 + .2, 1.5, .4, .5, .2, .7, '#5a2e1a', 0, 0, .1);
      calavera(m, -1.5, 0, 1.4, .8);
      w.spot(-1.5, .1, 2.1); w.spot(2.6, .58, -1.5);
    },
    'Horno de ladrillos'(m, w){
      const la = '#8a4a32', la2 = '#7a3e2a', ho = '#2a1a14';
      m.box(0, 1.4, 0, 4.6, 2.8, 3.6, la); m.box(0, 2.9, 0, 4.2, .2, 3.2, la2);
      for (const x of [-1.2, 1.2]){ m.box(x, .7, 1.81, 1, 1.2, .04, ho); m.box(x, 1.35, 1.81, .7, .2, .04, ho); }
      m.box(1.6, 3.8, -1, .7, 2, .7, la2); m.box(1.6, 4.85, -1, .82, .1, .82, '#3a2a22');
      w.col(0, 0, 2.3, 1.8, 3);
      for (const [x, z, n] of [[-3.6, 1.2, 5], [-3.4, -1.4, 4], [3.6, 2.4, 3]]){
        for (let y = 0; y < n; y++) for (let k = 0; k < 3; k++) m.box(x + (y % 2 ? (k - 1) * .26 : 0), .07 + y * .13, z + (y % 2 ? 0 : (k - 1) * .26), y % 2 ? .24 : .78, .12, y % 2 ? .78 : .24, k % 2 ? la : la2);
        w.col(x, z, .42, .42, .15 + n * .13);
      }
      w.brasas(-1.2, .32, 1.95);
      w.spot(1.2, .1, 2.4); w.spot(-3.6, .75, 1.2);
    },
    'Círculo de piedras'(m, w){
      for (let k = 0; k < 9; k++){ const a = k / 9 * Math.PI * 2 + R(-.1, .1), r = 4.2 + R(-.2, .3), h = R(1.2, 2.3), x = Math.sin(a) * r, z = Math.cos(a) * r;
        m.box(x, h / 2 - .05, z, R(.5, .8), h, R(.35, .5), pick(['#6f6b63', '#7a766c', '#5f5b54']), R(-.08, .08), a, R(-.08, .08)); w.colR(x, z, .33, .26, a, h); }
      m.box(0, .25, 0, 1.6, .5, 1.1, '#6a665e'); w.col(0, 0, .8, .55, .5);
      m.box(0, .51, 0, 1.2, .02, .08, '#8a1010'); m.box(.1, .51, .2, .9, .02, .07, '#8a1010', 0, .8, 0);
      const vl = [[-.5, .3], [.55, -.25], [0, -.4], [-.3, -.35]];
      for (const [x, z] of vl) m.cyl(x, .58, z, .035, .14, '#e6dcc4');
      w.velas(vl.map(([x, z]) => [x, .7, z]));
      w.luciernagas(0, 1.3, 0, 5);
      w.spot(.4, .52, .25); w.ros(-.4, .52, -.1);
    },
    'Columpio'(m, w){
      const tr = '#5a4c3e';
      m.cyl(0, 4, 0, .75, 8, tr, 0, 0, 0, .8); m.cyl(0, 8.5, 0, .5, 2, tr);
      palo(m, 0, 4.8, 0, 4.8, 6.4, 0, .22, tr); palo(m, 0, 6.5, 0, -2.2, 8.4, 1, .25, tr); palo(m, 0, 7, 0, .6, 9.2, -2.4, .2, tr);
      for (let k = 0; k < 6; k++) m.ball(R(-3, 4.5), R(8, 10.5), R(-2.5, 2.5), R(1.8, 2.8), R(1, 1.6), R(1.8, 2.8), pick(['#25301c', '#2c3a22']));
      w.col(0, 0, .8, .8, 9);
      w.pieza(3.4, 5.92, 0, (q, g) => {
        for (const sz of [-.3, .3]) q.box(0, -2.3, sz, .025, 4.6, .025, '#9a8a6a');
        q.box(0, -4.6, 0, .35, .05, .8, '#5a4636');
        const o = R(0, 9); w.anim((dt, t) => { g.rotation.z = Math.sin(t * 1.15 + o) * (.2 + .1 * Math.sin(t * .21)); });
      });
      w.spot(-1.2, .1, 1.4);
    },
    'Árbol de las muñecas'(m, w){
      const tr = '#4a443c';
      m.cyl(0, 3.4, 0, .42, 6.8, tr, 0, 0, 0, .48);
      const puntas = [];
      for (let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2 + R(-.3, .3), y = R(3.2, 5.6), l = R(1.8, 3.2), bx = Math.sin(a) * l, bz = Math.cos(a) * l, by = y + R(.4, 1.4);
        palo(m, 0, y, 0, bx, by, bz, .09, tr); palo(m, bx * .6, y + (by - y) * .6, bz * .6, bx * .95 + R(-.5, .5), by + R(.6, 1.2), bz * .95 + R(-.5, .5), .05, tr);
        puntas.push([bx * .75, y + (by - y) * .75 - .06, bz * .75]); }
      w.col(0, 0, .5, .5, 7);
      for (const [x, y, z] of puntas.slice(0, 6)){ const hl = R(.6, 1.5), ves = pick(['#d8c8c0', '#c9b8a8', '#b8c4cc', '#e0d4c0', '#a89888']);
        w.pieza(x, y, z, (q, g) => {
          q.box(0, -hl / 2, 0, .015, hl, .015, '#8a8070'); q.ball(0, -hl - .08, 0, .08, .085, .08, '#e8dccc'); q.box(0, -hl - .28, 0, .16, .26, .09, ves); q.box(0, -hl - .45, 0, .2, .1, .11, ves);
          for (const sg of [-1, 1]){ q.box(sg * .11, -hl - .24, 0, .04, .16, .04, '#e8dccc', 0, 0, sg * .2); q.box(sg * .04, -hl - .58, 0, .04, .14, .04, '#e8dccc'); }
          q.box(-.03, -hl - .07, .075, .025, .025, .01, '#111'); if (chance(.6)) q.box(.03, -hl - .07, .075, .025, .025, .01, '#111');
          const o = R(0, 9), sp = R(.6, 1.1); w.anim((dt, t) => { g.rotation.z = Math.sin(t * sp + o) * .08; g.rotation.y = Math.sin(t * sp * .5 + o) * .6; });
        });
      }
      w.spot(.9, .1, -1.1);
    },
    'Carreta'(m, w){
      const ma = '#6b5038', ma2 = '#57412d';
      m.box(0, 1.15, 0, 1.9, .12, 3.4, ma);
      for (const sg of [-1, 1]) m.box(sg * .92, 1.5, 0, .08, .6, 3.4, ma2);
      m.box(0, 1.5, -1.7, 1.9, .6, .08, ma2);
      rueda(m, -1.1, .95, 0, .95, '#4a3828'); rueda(m, 1.1, .95, 0, .95, '#4a3828', true);
      m.box(0, .95, 0, 2.4, .1, .1, '#3a2c20');
      palo(m, 0, 1.1, 1.7, 0, .06, 4.6, .08, ma2); m.box(0, .1, 4.7, 1.6, .12, .12, ma2);
      for (let k = 0; k < 7; k++) m.ball(R(-.6, .6), R(1.4, 1.8), R(-1.3, 1.3), R(.4, .6), R(.3, .45), R(.5, .8), pick(['#b59a52', '#a68a45', '#c2a85e']));
      w.col(0, 0, 1.2, 1.75, 2);
      w.esc(1.9, .6, 'carreta', 'el heno de la carreta');
      w.spot(-1.9, .1, -1.2);
    },
    'Colmenas'(m, w){
      for (let k = 0; k < 5; k++){ const x = (k - 2) * 1.5, z = R(-.3, .3), n = 2 + (k % 2);
        for (const sg of [-1, 1]) for (const dz of [-.22, .22]) m.box(x + sg * .22, .25, z + dz, .06, .5, .06, '#4a3a2a');
        for (let j = 0; j < n; j++) m.box(x, .62 + j * .26, z, .5, .24, .42, j % 2 ? '#d8cfa8' : '#cbbd8a');
        m.box(x, .5 + n * .26 + .03, z, .58, .06, .5, '#6e6a62');
        m.box(x, .55, z + .22, .2, .03, .02, '#1a1410');
        w.col(x, z, .3, .25, .7 + n * .26); }
      m.cyl(-3.3, .2, 1.2, .1, .3, '#8a8a8a'); m.box(-3.3, .4, 1.2, .1, .1, .1, '#5a5a5a');
      w.abejas(0, 1.1, 0);
      w.spot(-3.7, .1, .3); w.spot(3.5, .1, .9);
    },
    'Tractor'(m, w){
      const ro = '#7a3a22', ro2 = '#5e2e1c', ne = '#1e1c1a';
      for (const sg of [-1, 1]){ m.cyl(sg * .95, .85, -.6, .85, .45, ne, 0, 0, Math.PI / 2); m.cyl(sg * .96, .85, -.6, .45, .47, '#6e5a3a', 0, 0, Math.PI / 2); m.cyl(sg * .62, .42, 1.6, .42, .24, ne, 0, 0, Math.PI / 2); }
      m.box(0, .95, .6, .75, .7, 2.2, ro); m.box(0, 1.33, .6, .7, .08, 2.1, ro2);
      m.box(0, 1.1, -.55, 1, .9, .8, ro2);
      m.cyl(0, 1.85, .3, .06, 1.1, '#2a2826');
      m.box(0, 1.62, -.75, .45, .08, .4, '#3a3632'); m.box(0, 1.85, -.95, .45, .45, .06, '#3a3632');
      palo(m, 0, 1.55, -.2, 0, 1.95, .05, .03, '#2a2826'); m.cyl(0, 1.97, .08, .2, .04, '#2a2826', -.6, 0, 0);
      for (const sg of [-1, 1]) m.box(sg * .95, 1.74, -.6, .5, .05, 1.2, ro2);
      for (let k = 0; k < 12; k++) m.ball(R(-1.4, 1.4), R(.2, .6), R(-1.6, 2.2), R(.3, .6), R(.3, .7), R(.3, .6), pick(['#2f3d22', '#3a4a28', '#2a361e']));
      m.box(2.5, .3, -1.5, .15, .15, 2.2, '#4a3a33'); for (const z of [-2.2, -1.5, -.8]) m.box(2.5, .2, z, .5, .35, .08, '#5a4030', .4, 0, 0);
      w.col(0, .3, 1.2, 1.9, 2); w.col(2.5, -1.5, .3, 1.15, .5);
      w.spot(-1.7, .1, 1.7);
    },
    'Casa rodante'(m, w){
      const bl = '#d9d2c0', fr = '#7a8a6a';
      m.box(0, 1.4, 0, 2.2, 1.9, 5, bl); m.box(0, 2.4, 0, 2.05, .2, 4.85, '#cfc7b4');
      m.box(1.11, 1.1, 0, .02, .22, 4.9, fr); m.box(-1.11, 1.1, 0, .02, .22, 4.9, fr);
      m.box(1.12, 1.15, -1, .02, 1.6, .7, '#b8b0a0'); m.box(1.13, 1.2, -1.22, .02, .06, .06, '#333');
      for (const z of [.6, 1.8]) m.box(1.12, 1.78, z, .02, .5, .8, '#1c2226');
      m.box(-1.12, 1.78, -1.6, .02, .5, .9, '#1c2226'); m.box(-1.12, 1.78, .9, .02, .5, 1.4, '#1c2226');
      for (const sg of [-1, 1]) m.cyl(sg * 1.15, .42, .3, .42, .25, '#1e1c1a', 0, 0, Math.PI / 2);
      for (const z of [-1.8, 1.8]) m.box(0, .22, z, .4, .44, .4, '#8a857b');
      m.box(0, .5, 3.15, .1, .1, 1.3, '#3a3632');
      for (let k = 0; k < 9; k++) m.ball(R(-1.3, 1.3), R(.3, 1.6), pick([-2.55, 2.55]) + R(-.2, .2), R(.3, .55), R(.3, .7), R(.2, .4), pick(['#2f3d22', '#3a4a28', '#2a361e']));
      w.col(0, 0, 1.15, 2.55, 2.4);
      w.esc(1.75, -1, 'rodante', 'la casa rodante');
      w.spot(-1.8, .1, 2.2);
    },
    'Aserradero'(m, w){
      const ma = '#6a5440';
      for (const [x, z] of [[-2.5, -1.8], [2.5, -1.8], [-2.5, 1.8], [2.5, 1.8]]){ m.box(x, 1.4, z, .16, 2.8, .16, ma); w.col(x, z, .1, .1, 2.8); }
      m.box(0, 2.9, 0, 5.8, .06, 4.4, '#5e6266', .1, 0, 0);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) m.cyl(0, .28 + r * .48, 3.2 + k * .56 + r * .28, .28, 4, pick(['#6a5038', '#5a4430', '#76583c']), 0, 0, Math.PI / 2);
      w.col(0, 4.05, 2.05, 1.2, 1.4);
      for (const x of [-1, .6]) for (const t of [.4, -.4]) m.box(x, .45, 0, .08, .95, .06, ma, t, 0, 0);
      m.cyl(-.2, .9, 0, .22, 3, '#6a5038', 0, 0, Math.PI / 2);
      m.box(-.2, 1.25, .15, .9, .28, .02, '#9a9a9a', 0, 0, .3);
      w.col(-.2, 0, 1.5, .35, 1.2);
      m.cyl(1.9, .3, -1, .35, .6, '#5a4430'); palo(m, 1.9, .62, -1, 2.2, 1.25, -1.2, .03, '#7a5a3a'); m.box(1.92, .68, -1, .22, .14, .03, '#8a8a88', 0, .45, 0);
      for (let k = 0; k < 16; k++) m.box(1.3 + R(-.7, .7), .04, -1.7 + R(-.6, .6), .06, .06, R(.3, .6), '#8a6a48', 0, R(0, 3), 0);
      m.ball(-1.8, .1, -1, 1, .2, .8, '#b8945a');
      w.col(1.9, -1, .35, .35, .6);
      w.spot(-1.8, .2, -1); w.spot(2.4, .1, .5);
    },
  };

  // ---------- armar 6 a 8 lugares en claros distintos ----------
  // unos 48 por partida: 31 a 35 de los 37 distintos, más 14 a 17 repetidos (el monte es enorme y no tiene que sentirse vacío)
  const elegidos = CZ_LUGARES.slice().sort(() => R0() - .5).slice(0, 31 + Math.floor(R0() * 5)).concat(REPITEN.slice().sort(() => R0() - .5).slice(0, 14 + Math.floor(R0() * 4)));
  const sabanasMats = [];
  for (const nombre of elegidos){
    const chico = CHICOS.has(nombre), grande = GRANDES.has(nombre), rr = chico ? 12 : 18, rc = grande ? 9 : chico ? 4 : 6.5;
    const p = punto(25, rr + 4, 900, (x, z) => despejado(x, z, rc) && claroLleno(x, z, rc)) || punto(25, rr, 600, (x, z) => claroLleno(x, z, rc - 1.5)) || punto(20, rr - 2, 400, (x, z) => despejado(x, z, chico ? 3 : 5)); if (!p) continue;
    const [X, Z] = p, ry = R(0, Math.PI * 2), Y = relief(X, Z), c = Math.cos(ry), s = Math.sin(ry);
    ocupados.push([X, Z, rr]); lugares.push({ x: X, z: Z, nombre, ry });
    const toW = (lx, lz) => [X + lx * c + lz * s, Z - lx * s + lz * c];
    const g = new THREE.Group(); g.position.set(X, Y, Z); g.rotation.y = ry; root.add(g);
    const m = merger(THREE), lcols = [];   // lcols: choques en coordenadas del lugar (para no poner el farol encima de algo)
    const w = {
      col: (lx, lz, hx, hz, maxY, minY) => { lcols.push([lx, lz, hx, hz]); const [x, z] = toW(lx, lz); col(x, z, hx, hz, ry, maxY, minY); },
      colR: (lx, lz, hx, hz, rot, maxY, minY) => { const e = Math.max(hx, hz); lcols.push([lx, lz, e, e]); const [x, z] = toW(lx, lz); col(x, z, hx, hz, ry + rot, maxY, minY); },
      anim: fn => anims.push(fn),
      pieza: (lx, ly, lz, build) => { const pg = new THREE.Group(); pg.position.set(lx, ly, lz); g.add(pg); const q = merger(THREE); build(q, pg); if (!q.empty){ const pm = new THREE.Mesh(q.geo(), vmat()); pm.castShadow = true; pg.add(pm); disp.push(pm.geometry); } return pg; },
      tela: list => { for (const [lx, ly, lz, wd, h, color] of list){ const geo = new THREE.PlaneGeometry(wd, h, 6, 3).translate(wd / 2, -h / 2, 0), mt = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }); const tm = new THREE.Mesh(geo, mt); tm.position.set(lx, ly, lz); tm.rotation.y = R(0, Math.PI * 2); g.add(tm); disp.push(geo, mt); const base = geo.attributes.position.array.slice(), o = R(0, 9);
        anims.push((dt, t) => { const q = geo.attributes.position; for (let i = 0; i < q.count; i++){ const x0 = base[i * 3], k = x0 / wd; q.setZ(i, Math.sin(t * 3.2 + x0 * 3 + o) * .14 * k); q.setY(i, base[i * 3 + 1] - k * k * .06); } q.needsUpdate = true; }); } },
      abejas: (lx, ly, lz) => { const n = 60, geo = new THREE.BufferGeometry(), q = new Float32Array(n * 3), b = Array.from({ length: n }, () => [R(-3.4, 3.4), R(.4, 1.4), R(.3, 1.2), R(0, 9), R(1.5, 4)]); geo.setAttribute('position', new THREE.BufferAttribute(q, 3)); const mt = new THREE.PointsMaterial({ color: 0x2a220c, size: .045 }); const pts = new THREE.Points(geo, mt); pts.position.set(lx, ly, lz); pts.frustumCulled = false; g.add(pts); disp.push(geo, mt);
        anims.push((dt, t) => { for (let i = 0; i < n; i++){ const [bx, by, br, o, v] = b[i]; q[i * 3] = bx + Math.sin(t * v + o) * br; q[i * 3 + 1] = by * .6 + Math.sin(t * v * 1.7 + o) * .3; q[i * 3 + 2] = Math.cos(t * v + o) * br; } geo.attributes.position.needsUpdate = true; }); },
      luciernagas: (lx, ly, lz, r) => luciernagas(g, lx, ly, lz, r),
      floor: (lx, lz, hx, hz, top) => { const [x, z] = toW(lx, lz); floor(x, z, hx, hz, ry, top); },
      // ---- v32: piezas para armar casas y escaleras de verdad (se suben caminando) ----
      floorR: (lx, lz, hx, hz, rot, top) => { const [x, z] = toW(lx, lz); floor(x, z, hx, hz, ry + rot, top); },
      // pared de (x1,z1) a (x2,z2), alto h, espesor t, desde y0; huecos: [desde, hasta, abajo, arriba] medidos sobre la pared (puertas: abajo = 0)
      muro: (x1, z1, x2, z2, h, t, cl, huecos = [], y0 = 0, cl2) => {
        const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, rot = Math.atan2(-dz, dx);
        const pz = (a, b, ya, yb, choca) => { if (b - a < .02 || yb - ya < .02) return; const c = (a + b) / 2, cx = x1 + ux * c, cz = z1 + uz * c; m.box(cx, y0 + (ya + yb) / 2, cz, b - a, yb - ya, t, cl, 0, rot, 0); if (choca) w.colR(cx, cz, (b - a) / 2, t / 2 + .04, rot, y0 + yb - .06, y0 > .5 ? y0 - .2 : undefined); };   // un poquito más bajo que la pared: el piso de arriba no se traba con la de abajo
        const hs = huecos.slice().sort((p, q) => p[0] - q[0]); let a = 0;
        for (const [h0, h1, ya, yb] of hs){ pz(a, h0, 0, h, true); pz(h0, h1, 0, ya, ya > .4); pz(h0, h1, yb, h, false); if (cl2 && ya > .4) m.box(x1 + ux * (h0 + h1) / 2, y0 + ya - .04, z1 + uz * (h0 + h1) / 2, h1 - h0 + .12, .08, t + .1, cl2, 0, rot, 0); a = h1; }
        pz(a, L, 0, h, true);
      },
      // escalera recta: arranca en (x, z) y sube hacia rot (eje x local girado); n escalones de alto rise y pisada run
      escalera: (x, z, rot, n, rise, run, ancho, cl, y0 = 0, baranda = true) => {
        const ux = Math.cos(rot), uz = -Math.sin(rot), nx = -uz, nz = ux;
        for (let k = 0; k < n; k++){ const d = (k + .5) * run, cx = x + ux * d, cz = z + uz * d, top = y0 + (k + 1) * rise;
          m.box(cx, top - .04, cz, run + .03, .08, ancho, cl, 0, rot, 0); m.box(cx - ux * run * .45, top - rise / 2, cz - uz * run * .45, .03, rise, ancho - .04, cl, 0, rot, 0);
          w.floorR(cx, cz, run / 2 + .02, ancho / 2, rot, top); }
        const L = n * run, H = n * rise;
        for (const sg of [-1, 1]){ const ox = nx * sg * ancho / 2, oz = nz * sg * ancho / 2; palo(m, x + ox, y0, z + oz, x + ux * L + ox, y0 + H, z + uz * L + oz, .05, cl);
          if (baranda){ palo(m, x + ox, y0 + 1, z + oz, x + ux * L + ox, y0 + H + 1, z + uz * L + oz, .03, cl); for (let k = 0; k <= n; k += 3){ const d = k * run; palo(m, x + ux * d + ox, y0 + k * rise, z + uz * d + oz, x + ux * d + ox, y0 + k * rise + 1, z + uz * d + oz, .025, cl); } } }
        return { x: x + ux * L, z: z + uz * L, top: y0 + H };
      },
      // escalera caracol alrededor de (cx, cz): escalones de r0 a r1, empezando en el ángulo a0 y girando da por escalón
      caracol: (cx, cz, r0, r1, a0, n, rise, da, cl, baranda = true, y0 = 0) => {
        const rm = (r0 + r1) / 2, tw = da * r1 + .06; let prev = null;
        for (let k = 0; k < n; k++){ const a = a0 + k * da, ca = Math.cos(a), sa = -Math.sin(a), top = y0 + (k + 1) * rise, x = cx + ca * rm, z = cz + sa * rm;
          m.box(x, top - .04, z, r1 - r0, .08, tw, cl, 0, a, 0); m.box(cx + ca * (r0 + .1), top - .2, cz + sa * (r0 + .1), .14, .28, .14, '#3a2c20', 0, a, 0);
          w.floorR(x, z, (r1 - r0) / 2, tw / 2, a, top);
          if (baranda && k < n - 2){ const px = cx + ca * (r1 - .04), pz = cz + sa * (r1 - .04); palo(m, px, top, pz, px, top + 1, pz, .025, cl); if (prev) palo(m, prev[0], prev[1] + 1, prev[2], px, top + 1, pz, .03, cl); prev = [px, top, pz]; } }
        const aF = a0 + (n - 1) * da; return { aF, top: y0 + n * rise };
      },
      // vidrios (transparentes, aparte)
      vidrio: list => { const q = merger(THREE); for (const b of list) q.box(...b); const mt = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide }); mats.push(mt); const vm = new THREE.Mesh(q.geo(), mt); vm.renderOrder = 2; g.add(vm); disp.push(vm.geometry); },
      spot: (lx, ly, lz) => { const [x, z] = toW(lx, lz); spot(x, Y + ly, z, nombre); },
      ros: (lx, ly, lz) => { const [x, z] = toW(lx, lz); spots.push({ x, y: Y + ly, z, lugar: nombre, ros: true }); },
      esc: (lx, lz, kind, txt) => { const [x, z] = toW(lx, lz); escondites.push({ x, z, y: Y, kind, txt, lugar: nombre }); },
      ladder: (bx, bz, tx, tz, top) => { const [x0, z0] = toW(bx, bz), [x1, z1] = toW(tx, tz); ladders.push({ bx: x0, bz: z0, tx: x1, tz: z1, top, ry }); },
      velas: list => { for (const [lx, ly, lz] of list){ const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffb347, fog: false })); f.position.set(lx, ly, lz); g.add(f); disp.push(f.geometry, f.material); const o = R(0, 9); anims.push((dt, t) => { f.scale.setScalar(.8 + .35 * Math.sin(t * 13 + o) * Math.sin(t * 7.3 + o)); }); } },
      brasas: (lx, ly, lz) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 5).scale(1, .25, 1), new THREE.MeshBasicMaterial({ color: 0x8a2a08, fog: false })); b.position.set(lx, ly, lz); g.add(b); disp.push(b.geometry, b.material); anims.push((dt, t) => b.material.color.setRGB(.45 + .15 * Math.sin(t * 2.3) * Math.sin(t * 5.1), .12, .02)); },
      sabanas: list => { for (const [lx, h] of list){ const geo = new THREE.PlaneGeometry(1.9, h, 6, 6).translate(0, -h / 2, 0), mt = new THREE.MeshLambertMaterial({ color: 0xd9d4c6, side: THREE.DoubleSide }); const sm = new THREE.Mesh(geo, mt); sm.position.set(lx, 2.1, 0); g.add(sm); disp.push(geo, mt); const base = geo.attributes.position.array.slice(), o = R(0, 9);
        anims.push((dt, t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++){ const y0 = base[i * 3 + 1], k = -y0 / h; p.setZ(i, Math.sin(t * 1.7 + base[i * 3] * 1.3 + o) * .25 * k + Math.sin(t * 3.1 + o) * .08 * k); } p.needsUpdate = true; }); } },
      cabeza: (lx, ly, lz) => { const cg = new THREE.Group(); cg.position.set(lx, ly, lz); g.add(cg); const cm = merger(THREE); cm.ball(0, 0, 0, .26, .3, .26, '#b9a57a'); cm.cyl(0, .22, 0, .42, .04, '#5a4a30'); cm.cyl(0, .34, 0, .2, .26, '#5a4a30'); cm.box(-.08, .03, .24, .06, .06, .02, '#111'); cm.box(.08, .03, .24, .06, .06, .02, '#111'); cm.box(0, -.12, .24, .16, .03, .02, '#111');
        const hm = new THREE.Mesh(cm.geo(), vmat()); cg.add(hm); disp.push(hm.geometry); let T = R(10, 25), giro = 0, obj = 0;   // de vez en cuando gira la cabeza para mirarte
        anims.push((dt, t, cam) => { if ((T -= dt) <= 0){ T = R(14, 30); obj = cam ? Math.atan2(cam.x - X, cam.z - Z) - ry : R(-1.5, 1.5); } giro += (obj - giro) * Math.min(1, dt * 7); cg.rotation.y = giro; }); },
    };
    LUG[nombre](m, w);
    if (!chico){ // farol de kerosene colgado de una estaca torcida: de lejos es un puntito cálido entre los árboles
      const cand = [[3.2, 3], [-3.2, 3], [3.2, -3], [-3.2, -3], [4.6, 0], [-4.6, 0], [0, 4.6], [0, -4.6], [6.2, 2], [-6.2, 2], [6.2, -2], [-6.2, -2], [0, 6.4], [0, -6.4]];
      const libreF = ([x, z]) => lcols.every(([lx, lz, hx, hz]) => Math.abs(x + .42 - lx) > hx + 1 || Math.abs(z - lz) > hz + 1) && escondites.every(e => e.lugar !== nombre || Math.hypot(toW(x, z)[0] - e.x, toW(x, z)[1] - e.z) > 2);
      const off = Math.floor(R0() * 4), [fx, fz] = cand.slice(off).concat(cand.slice(0, off)).find(libreF) || [3.2, 3], fm = merger(THREE);
      fm.box(fx, 1.1, fz, .1, 2.2, .1, '#4a3a2a', .1, 0, .05); fm.box(fx + .22, 2.12, fz, .5, .06, .06, '#4a3a2a');
      fm.box(fx + .42, 1.86, fz, .2, .03, .2, '#2c2a26'); fm.box(fx + .42, 1.6, fz, .2, .03, .2, '#2c2a26'); fm.cyl(fx + .42, 1.98, fz, .03, .2, '#2c2a26');
      for (const [ax, az] of [[-.09, -.09], [.09, -.09], [-.09, .09], [.09, .09]]) fm.box(fx + .42 + ax, 1.73, fz + az, .02, .26, .02, '#2c2a26');
      const fmesh = new THREE.Mesh(fm.geo(), vmat()); g.add(fmesh); disp.push(fmesh.geometry);
      const vid = new THREE.Mesh(new THREE.BoxGeometry(.15, .22, .15), new THREE.MeshBasicMaterial({ color: 0xffa640, fog: false, transparent: true, opacity: .9 }));
      vid.position.set(fx + .42, 1.73, fz); g.add(vid); disp.push(vid.geometry, vid.material);
      const f0 = R(0, 9), cA = new THREE.Color(0xffb54a), cB = new THREE.Color(0xc8661c);
      anims.push((dt, t) => { const k = .5 + .5 * Math.sin(t * 9.1 + f0) * Math.sin(t * 3.7 + f0 * 2); vid.material.color.copy(cB).lerp(cA, k); });
    }
    const mesh = new THREE.Mesh(m.geo(), vmat()); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); disp.push(mesh.geometry);
  }

  // ---------- más árboles, maleza y troncos caídos ----------
  const arboles = [];
  {
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
    const tron = [], copa = [];
    for (let k = 0; k < 330; k++){
      const p = punto(4, 1.6, 30); if (!p) continue;
      const [x, z] = p, r = R(.28, .5), h = R(13, 21); ocupados.push([x, z, 1.6]);
      tron.push([x, z, r, h, R(-.06, .06), R(-.06, .06)]); arboles.push({ x, z, r });
      for (let j = 0; j < 3; j++) copa.push([x + R(-2, 2), relief(x, z) + h - R(0, 3), z + R(-2, 2), R(2.2, 3.8)]);
      col(x, z, r * .85, r * .85, 0, 20);
    }
    const tm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.7, 1, 1, 7).translate(0, .5, 0), lam({ color: 0xffffff }), tron.length);
    tron.forEach(([x, z, r, h, a, b], i) => { E.set(a, R(0, 6), b); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) - .2, z), Q, S.set(r, h, r)); tm.setMatrixAt(i, M4); tm.setColorAt(i, C.setHSL(.09, R(.05, .15), R(.32, .5))); });
    const cpm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), lam({ color: 0xffffff }), copa.length);
    copa.forEach(([x, y, z, r], i) => { M4.compose(V.set(x, y, z), Q.identity(), S.set(r, r * .55, r)); cpm.setMatrixAt(i, M4); cpm.setColorAt(i, C.setHSL(R(.22, .3), R(.2, .35), R(.1, .18))); });
    const mat = [], logs = [];
    for (let k = 0; k < 1400; k++){ const x = R(870, 1530), z = R(595, 1370); if (!dentro(x, z) || distBorde(x, z) < 2 || !lejosDeSalidas(x, z, 14) || !libreDe(x, z, 2)) continue; mat.push([x, z, R(.5, 1.5)]); }
    const mm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam({ color: 0xffffff }), mat.length);
    mat.forEach(([x, z, r], i) => { E.set(0, R(0, 6), 0); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + r * .35, z), Q, S.set(r * R(1, 1.6), r * R(.6, 1), r * R(1, 1.6))); mm.setMatrixAt(i, M4); mm.setColorAt(i, C.setHSL(R(.2, .3), R(.25, .45), R(.07, .15))); });
    for (let k = 0; k < 45; k++){
      const p = punto(6, 5, 40); if (!p) continue;
      const [x, z] = p, L = R(6, 11), r = R(.3, .48), a = R(0, Math.PI);
      logs.push([x, z, L, r, a]); ocupados.push([x, z, L / 2]); col(x, z, L / 2, r, a, r * 1.8);
    }
    const lm = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 7), lam({ color: 0xffffff }), logs.length);
    logs.forEach(([x, z, L, r, a], i) => { E.set(0, a, Math.PI / 2, 'YXZ'); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + r * .8, z), Q, S.set(r, L, r)); lm.setMatrixAt(i, M4); lm.setColorAt(i, C.setHSL(.08, .2, R(.2, .32))); });
    for (const o of [tm, cpm, mm, lm]){ o.castShadow = o !== mm; o.receiveShadow = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; root.add(o); disp.push(o.geometry, o.material); }
  }

  // ---------- más lugares para ofrendas y rosarios (además de los de los lugares): al pie de árboles, troncos y matas ----------
  for (let k = 0; k < 70; k++){ const p = punto(10, 3, 60); if (!p) continue; ocupados.push([p[0], p[1], 3]); spot(p[0], relief(p[0], p[1]) + .05, p[1], ''); }
  // altares: 3 claros posibles, bien separados
  for (let k = 0; k < 40 && altares.length < 3; k++){
    const p = punto(30, 10, 200, (x, z) => altares.every(a => Math.hypot(a.x - x, a.z - z) > 160) && despejado(x, z, 4)); if (!p) continue;
    ocupados.push([p[0], p[1], 10]); altares.push({ x: p[0], z: p[1], y: relief(p[0], p[1]) });
  }
  while (altares.length < 3){ const p = punto(20, 6, 400) || [1150, 950]; altares.push({ x: p[0], z: p[1], y: relief(p[0], p[1]) }); }

  // ---------- cosas sueltas: hongos que brillan, piedras, tocones, calaveras, cruces, cintas rojas y luciérnagas ----------
  {
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
    const mm2 = merger(THREE);
    // hongos: casi siempre al pie de un árbol; brillan apenitas (de cerca)
    const hongos = [];
    for (let k = 0; k < 75; k++){
      let x, z;
      if (arboles.length && chance(.6)){ const a = arboles[Math.floor(R0() * arboles.length)], an = R(0, 6.28), d = a.r + R(.2, .7); x = a.x + Math.sin(an) * d; z = a.z + Math.cos(an) * d; }
      else { const p = punto(4, .5, 20); if (!p) continue; [x, z] = p; }
      if (!dentro(x, z)) continue;
      const n = 3 + Math.floor(R0() * 5); for (let j = 0; j < n; j++) hongos.push([x + R(-.4, .4), z + R(-.4, .4), R(.04, .11)]);
    }
    const hm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), hongos.length);
    const hp = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .3, 1, 5).translate(0, .5, 0), lam({ color: 0xd8d2c0 }), hongos.length);
    hongos.forEach(([x, z, r], i) => { const y = relief(x, z); M4.compose(V.set(x, y + r * 1.15, z), Q.identity(), S.set(r, r * .55, r)); hm.setMatrixAt(i, M4); hm.setColorAt(i, C.setHSL(R(.42, .52), .6, R(.4, .56))); M4.compose(V.set(x, y - .02, z), Q.identity(), S.set(r, r * 1.2, r)); hp.setMatrixAt(i, M4); });
    // piedras con musgo
    const piedras = [];
    for (let k = 0; k < 90; k++){ const p = punto(3, 1.2, 20); if (!p) continue; const [x, z] = p, sx = R(.3, .95), sy = R(.2, .6), sz = R(.3, .95); piedras.push([x, z, sx, sy, sz, R(0, 6)]); ocupados.push([x, z, Math.max(sx, sz)]); if (sy > .35) col(x, z, Math.min(sx, sz) * .75, Math.min(sx, sz) * .75, 0, sy); }
    const pm2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), lam({ color: 0xffffff }), piedras.length);
    piedras.forEach(([x, z, sx, sy, sz, a], i) => { E.set(0, a, 0); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + sy * .3, z), Q, S.set(sx, sy, sz)); pm2.setMatrixAt(i, M4); pm2.setColorAt(i, C.setHSL(R(.18, .3), R(.05, .2), R(.22, .34))); });
    // tocones (con la cara de arriba clarita)
    const tocones = [];
    for (let k = 0; k < 55; k++){ const p = punto(3, 1, 20); if (!p) continue; const [x, z] = p, r = R(.25, .45), h = R(.25, .6); tocones.push([x, z, r, h]); ocupados.push([x, z, r + .3]); col(x, z, r * .9, r * .9, 0, h); }
    const tcm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.85, 1, 1, 8).translate(0, .5, 0), lam({ color: 0xffffff }), tocones.length);
    tocones.forEach(([x, z, r, h], i) => { const y = relief(x, z) - .05; M4.compose(V.set(x, y, z), Q.identity(), S.set(r, h, r)); tcm.setMatrixAt(i, M4); tcm.setColorAt(i, C.setHSL(.08, R(.15, .3), R(.2, .3))); mm2.cyl(x, y + h + .006, z, r * .78, .012, '#9a8060'); });
    // calaveras de vaca y crucecitas de palo (algunas con un trapo rojo)
    for (let k = 0; k < 14; k++){ const p = punto(5, 1, 20); if (!p) continue; calavera(mm2, p[0], relief(p[0], p[1]), p[1], R(0, 6)); ocupados.push([p[0], p[1], 1]); }
    for (let k = 0; k < 18; k++){
      const p = punto(5, 1, 20); if (!p) continue; const [x, z] = p, y = relief(x, z), a = R(0, 6), tl = R(-.2, .2), h = R(.8, 1.4);
      mm2.box(x, y + h / 2, z, .07, h, .07, '#4a3a2a', tl, a, 0); mm2.box(x + Math.sin(tl) * Math.sin(a) * h * .22, y + h * .72, z + Math.sin(tl) * Math.cos(a) * h * .22, h * .5, .06, .06, '#4a3a2a', tl, a, 0);
      if (chance(.4)) mm2.box(x, y + h * .6, z, .08, .35, .02, '#8a1010', tl, a, .2);
      ocupados.push([x, z, .8]);
    }
    // cintas rojas atadas a los árboles
    const cintas = [];
    for (let k = 0; k < 45 && arboles.length; k++){ const a = arboles[Math.floor(R0() * arboles.length)], an = R(0, 6.28); cintas.push([a.x + Math.sin(an) * (a.r + .03), a.z + Math.cos(an) * (a.r + .03), an, R(1.4, 2.1)]); }
    const cim = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .7).translate(0, -.35, 0), new THREE.MeshLambertMaterial({ color: 0x9a1010, side: THREE.DoubleSide }), cintas.length);
    cintas.forEach(([x, z, an, h], i) => { E.set(R(-.2, .2), an + Math.PI / 2, R(-.3, .3)); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + h, z), Q, S.set(1, R(.7, 1.3), 1)); cim.setMatrixAt(i, M4); });
    for (const o of [hm, hp, pm2, tcm, cim]){ o.castShadow = o === pm2 || o === tcm; o.receiveShadow = o !== hm; if (o.instanceColor) o.instanceColor.needsUpdate = true; root.add(o); disp.push(o.geometry, o.material); }
    if (!mm2.empty){ const o = new THREE.Mesh(mm2.geo(), vmat()); o.castShadow = true; o.receiveShadow = true; root.add(o); disp.push(o.geometry); }
    // luciérnagas sueltas
    for (let k = 0; k < 12; k++){ const p = punto(8, 2, 20); if (p) luciernagas(root, p[0], relief(p[0], p[1]) + 1.2, p[1], R(3, 6)); }
  }

  // ---------- cosas tiradas por el monte (v31): rastros de gente que entró y no salió ----------
  // bicis, sillas solas, muñecas, osos de peluche, teles viejas (alguna prendida), carteles, huesos, tumbas recién hechas, velas,
  // valijas, heladeras, colchones, zapatillas colgadas de una rama, tranqueras solas, apachetas de piedra...
  {
    const mmR = merger(THREE), mmG = merger(THREE);   // mmG: lo que brilla un poco (llamitas, pantallas)
    const loc = (m, x, y, z, a) => { const c = Math.cos(a), sn = Math.sin(a), P = (lx, lz) => [x + lx * c + lz * sn, z - lx * sn + lz * c];
      return {
        box: (lx, ly, lz, sx, sy, sz, cl, rx = 0, ry = 0, rz = 0) => { const [px, pz] = P(lx, lz); m.box(px, y + ly, pz, sx, sy, sz, cl, rx, a + ry, rz); },
        cyl: (lx, ly, lz, r, h, cl, rx = 0, ry = 0, rz = 0, r2) => { const [px, pz] = P(lx, lz); m.cyl(px, y + ly, pz, r, h, cl, rx, a + ry, rz, r2 ?? r); },
        ball: (lx, ly, lz, sx, sy, sz, cl) => { const [px, pz] = P(lx, lz); m.ball(px, y + ly, pz, sx, sy, sz, cl); },
        w: P
      };
    };
    const silla = (o, lx, lz, ry = 0, cl = '#5a4030') => { const c = Math.cos(ry), sn = Math.sin(ry), Q = (qx, qz) => [lx + qx * c + qz * sn, lz - qx * sn + qz * c];
      for (const [qx, qz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]){ const [a, b] = Q(qx, qz); o.box(a, .23, b, .04, .46, .04, cl, 0, ry); }
      let [a, b] = Q(0, 0); o.box(a, .47, b, .42, .04, .42, cl, 0, ry);
      for (const qx of [-.18, .18]){ [a, b] = Q(qx, -.19); o.box(a, .72, b, .04, .5, .04, cl, 0, ry); }
      for (const h of [.7, .86]){ [a, b] = Q(0, -.19); o.box(a, h, b, .38, .07, .025, cl, 0, ry); } };
    const COSAS = {
      bici(o){ for (const lx of [-.52, .52]){ o.cyl(lx, .025, 0, .34, .04, '#1a1a1a'); o.cyl(lx, .03, 0, .06, .05, '#6a6a6a'); }
        o.box(0, .06, 0, 1.0, .04, .045, '#7a2a1a'); o.box(-.12, .06, .05, .55, .04, .04, '#7a2a1a', 0, .6); o.box(.5, .07, .02, .05, .04, .55, '#3a3a3a'); o.box(-.28, .08, .05, .24, .05, .1, '#1a1410'); },
      silla(o){ silla(o, 0, 0, 0, pick(['#5a4030', '#3a4a3a', '#6a6a6a'])); },
      ronda(o){ o.cyl(0, .22, 0, .3, .44, '#4a3626'); for (let k = 0; k < 3; k++){ const a = k / 3 * Math.PI * 2 + R(-.2, .2); silla(o, Math.sin(a) * 1.2, Math.cos(a) * 1.2, a + Math.PI); } o.cyl(0, .45, 0, .04, .1, '#e8dcc0'); },
      muneca(o){ o.box(0, .05, 0, .14, .08, .24, '#c8909a'); o.ball(0, .07, .2, .075, .075, .075, '#ecd4c4'); o.ball(0, .09, .17, .08, .06, .07, '#3a2418');
        o.box(-.11, .04, .03, .05, .04, .16, '#ecd4c4', 0, .5); o.box(.1, .04, .06, .05, .04, .16, '#ecd4c4', 0, -.3); o.box(-.04, .03, -.2, .05, .04, .16, '#ecd4c4'); o.box(.05, .03, -.19, .05, .04, .16, '#ecd4c4', 0, -.2);
        o.box(-.025, .14, .26, .02, .02, .01, '#101010'); o.box(.025, .14, .26, .02, .02, .01, '#101010'); },
      zapas(o){ for (const [lx, a] of [[-.08, .2], [.14, -.4]]){ o.box(lx, .05, 0, .11, .08, .27, pick(['#d8d8d8', '#3a4a8a', '#8a2a2a']), 0, a); o.box(lx, .012, 0, .12, .025, .28, '#eeeeee', 0, a); } },
      goma(o){ o.cyl(0, .11, 0, .37, .22, '#1b1b1b'); o.cyl(0, .115, 0, .19, .225, '#090909'); },
      tambor(o){ if (chance(.5)){ o.cyl(0, .45, 0, .3, .9, '#6e3518'); for (const h of [.2, .7]) o.cyl(0, h, 0, .31, .04, '#4a2410'); return 'col'; }
        o.cyl(0, .3, 0, .3, .9, '#6e3518', 0, 0, Math.PI / 2); for (const lx of [-.25, .25]) o.cyl(lx, .3, 0, .31, .04, '#4a2410', 0, 0, Math.PI / 2); return 'col'; },
      tele(o, m2){ o.box(0, .22, 0, .56, .44, .44, '#3a3530'); o.box(.2, .3, .225, .06, .06, .02, '#9a9a90'); o.box(.2, .18, .225, .06, .06, .02, '#9a9a90');
        o.cyl(-.05, .52, -.05, .008, .4, '#8a8a8a', 0, 0, .5); o.cyl(.05, .52, -.05, .008, .4, '#8a8a8a', 0, 0, -.5);
        if (chance(.35)) m2.box(-.06, .23, .222, .4, .32, .01, '#4a8a8a'); else o.box(-.06, .23, .222, .4, .32, .01, '#1d2a2a'); },
      cartel(o){ o.box(0, .7, 0, .08, 1.4, .08, '#4a3a2a', R(-.1, .1)); o.box(0, 1.25, .05, .8, .5, .04, '#d8d0b8', R(-.12, .12));
        if (chance(.5)){ for (const r of [.55, -.55]) o.box(0, 1.25, .075, .85, .06, .01, '#9a1010', 0, 0, r); } else { o.box(0, 1.36, .075, .7, .07, .01, '#9a1010'); o.box(0, 1.2, .075, .55, .05, .01, '#2a2a2a'); o.box(0, 1.1, .075, .45, .05, .01, '#2a2a2a'); } },
      huesos(o){ for (let k = 0; k < 6; k++) o.cyl(R(-.5, .5), .03, R(-.5, .5), .025, R(.25, .45), '#e0d8c4', 0, R(0, 6), Math.PI / 2); o.box(R(-.3, .3), .05, R(-.3, .3), .3, .08, .12, '#d8ceb4', 0, R(0, 6)); },
      carretilla(o){ o.box(0, .28, 0, .62, .3, .85, '#5a6a6a', 0, 0, 2.7); o.cyl(.2, .2, .5, .2, .07, '#1a1a1a', 0, 0, Math.PI / 2); for (const lx of [-.25, .25]) o.box(lx, .12, -.6, .04, .04, .7, '#4a3a2a', .2); },
      valija(o){ o.box(0, .08, 0, .62, .16, .42, '#5a3a22'); o.box(0, .3, -.26, .62, .44, .05, '#5a3a22', -.4); o.box(0, .15, 0, .55, .04, .36, pick(['#8a7a9a', '#9a8a6a', '#6a8a9a'])); o.box(.1, .19, .05, .2, .05, .15, '#c8c0b0', 0, .4); },
      osito(o){ o.ball(0, .2, 0, .17, .21, .15, '#7a5232'); o.ball(0, .46, 0, .14, .13, .13, '#7a5232'); for (const s2 of [-1, 1]){ o.ball(s2 * .1, .57, 0, .05, .05, .03, '#6a4428'); o.ball(s2 * .16, .22, .04, .06, .1, .06, '#7a5232'); o.ball(s2 * .09, .06, .1, .07, .06, .1, '#7a5232'); }
        o.ball(0, .43, .11, .06, .045, .04, '#b08a62'); o.box(-.05, .49, .125, .025, .025, .01, '#0a0a0a'); o.box(.05, .5, .12, .03, .008, .01, '#2a1a10'); },
      velas(o, m2){ o.box(0, .006, 0, .8, .01, .8, '#7a1010'); for (let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2, h = R(.08, .2), lx = Math.sin(a) * .55, lz = Math.cos(a) * .55; o.cyl(lx, h / 2, lz, .03, h, '#e8dcc0'); m2.box(lx, h + .035, lz, .025, .05, .025, '#ffb04a'); } },
      tumba(o){ o.ball(0, .08, 0, .6, .22, 1.05, '#4a3424'); o.cyl(.55, .6, .3, .025, 1.2, '#6a5030', .25, 0, -.3); o.box(.68, .1, .32, .2, .26, .03, '#7a7a7a', .25, 0, -.3); o.box(0, .45, -1.05, .05, .7, .05, '#3a2a1c'); o.box(0, .6, -1.05, .35, .05, .05, '#3a2a1c'); },
      balde(o){ o.cyl(0, .14, 0, .16, .28, '#7a7a72', chance(.5) ? Math.PI / 2 : 0); },
      botellas(o){ for (let k = 0; k < 4; k++){ const cl = pick(['#2a5a2a', '#5a3a1a', '#3a6a5a']); if (chance(.5)) o.cyl(R(-.4, .4), .14, R(-.4, .4), .04, .28, cl); else o.cyl(R(-.4, .4), .04, R(-.4, .4), .04, .28, cl, 0, R(0, 6), Math.PI / 2); } },
      tranquera(o){ for (const lx of [-1.6, 1.6]) o.box(lx, .7, 0, .14, 1.4, .14, '#4a3a2a'); for (let k = 0; k < 5; k++) o.box(.1, .25 + k * .25, .6, 2.9, .07, .05, '#6a5640', 0, -.35); return 'col'; },
      lena(o){ for (let f = 0; f < 3; f++) for (let k = 0; k < 4 - f; k++) o.cyl((k - (3 - f) / 2) * .3, .14 + f * .25, 0, .13, 1.1, pick(['#5a3e28', '#6a4a30']), Math.PI / 2); return 'col'; },
      apacheta(o){ let h = 0; for (let k = 0; k < 5; k++){ const r = .4 - k * .07; o.ball(R(-.03, .03), h + r * .55, R(-.03, .03), r, r * .6, r, pick(['#6a6a62', '#7a766a', '#5a5a56'])); h += r * 1.05; } return 'col'; },
      heladera(o){ o.box(0, .36, 0, .72, .72, 1.5, '#d8d4c8'); o.box(.37, .4, .2, .03, .3, .06, '#9a9a90'); o.box(0, .73, -.7, .7, .03, .05, '#8a8478'); return 'col'; },
      colchon(o){ o.box(0, .08, 0, 1.0, .16, 1.9, '#a89a78', R(-.05, .05)); o.box(.2, .165, .3, .4, .01, .5, '#6a5a3a'); o.box(-.25, .165, -.5, .3, .01, .3, '#5a4a30'); },
      espejo(o, m2){ o.box(0, .55, 0, .55, 1.0, .05, '#4a3020', -.18); m2.box(0, .56, .03, .45, .88, .01, '#5c6a6e', -.18); },
      cuna(o){ o.box(0, .35, 0, .7, .04, 1.1, '#cfc2a8'); for (const lx of [-.33, .33]) for (let k = 0; k < 9; k++) o.box(lx, .55, -.5 + k * .125, .025, .42, .025, '#cfc2a8'); for (const lz of [-.53, .53]) o.box(0, .55, lz, .7, .42, .03, '#cfc2a8'); for (const [lx, lz] of [[-.33, -.53], [.33, -.53], [-.33, .53], [.33, .53]]) o.box(lx, .2, lz, .05, .4, .05, '#cfc2a8'); return 'col'; },
    };
    const PESO = [['bici', 2], ['silla', 3], ['ronda', 1], ['muneca', 3], ['zapas', 2], ['goma', 2], ['tambor', 2], ['tele', 2], ['cartel', 3], ['huesos', 3], ['carretilla', 1], ['valija', 2], ['osito', 2], ['velas', 2], ['tumba', 2], ['balde', 1], ['botellas', 2], ['tranquera', 1], ['lena', 2], ['apacheta', 2], ['heladera', 1], ['colchon', 1], ['espejo', 1], ['cuna', 1]];
    const tot = PESO.reduce((a, q) => a + q[1], 0), elegir = () => { let r = R0() * tot; for (const [k, w] of PESO){ if ((r -= w) <= 0) return k; } return 'silla'; };
    for (let k = 0; k < 170; k++){
      const tipo = elegir(), grande = ['ronda', 'tranquera', 'colchon', 'tumba', 'heladera'].includes(tipo), p = punto(5, grande ? 2.4 : 1.4, 30); if (!p) continue;
      const [x, z] = p, a = R(0, 6.28), y = relief(x, z) - .02, o = loc(mmR, x, y, z, a), o2 = loc(mmG, x, y, z, a);
      const c = COSAS[tipo](o, o2); ocupados.push([x, z, grande ? 2.4 : 1.2]); rarezas.push({ x, z, a, tipo });
      if (c === 'col') col(x, z, tipo === 'tranquera' ? 1.6 : tipo === 'heladera' ? .45 : tipo === 'cuna' ? .4 : .35, tipo === 'heladera' ? .8 : tipo === 'cuna' ? .6 : tipo === 'tranquera' ? .2 : .35, a, tipo === 'apacheta' ? 1.1 : .9);
      if (tipo === 'ronda') col(x, z, .3, .3, 0, .5);
    }
    // de las ramas: zapatillas colgadas de un hilo y trapos
    for (let k = 0; k < 26 && arboles.length; k++){
      const t = arboles[Math.floor(R0() * arboles.length)], an = R(0, 6.28), y0 = relief(t.x, t.z), bx = t.x + Math.sin(an) * 1.1, bz = t.z + Math.cos(an) * 1.1;
      palo(mmR, t.x + Math.sin(an) * t.r * .8, y0 + 3.3, t.z + Math.cos(an) * t.r * .8, bx, y0 + 3.4, bz, .045, '#4a3a2a');
      if (chance(.5)){ mmR.box(bx, y0 + 2.95, bz, .008, .9, .008, '#c8c0a8'); for (const d of [-.07, .07]) mmR.box(bx + d, y0 + 2.45, bz, .1, .08, .26, '#d8d8d8', .6, an, 0); }
      else mmR.box(bx, y0 + 3.0, bz, .4, .75, .015, pick(['#7a6a5a', '#8a8a7a', '#6a2a22', '#d8d0c0']), R(-.1, .1), an + Math.PI / 2, R(-.15, .15));
    }
    if (!mmR.empty){ const o = new THREE.Mesh(mmR.geo(), vmat()); o.castShadow = true; o.receiveShadow = true; root.add(o); disp.push(o.geometry); }
    if (!mmG.empty){ const mt = new THREE.MeshBasicMaterial({ vertexColors: true }); mats.push(mt); const o = new THREE.Mesh(mmG.geo(), mt); root.add(o); disp.push(o.geometry); }
  }

  // ---------- el suelo alrededor tuyo (v31): pasto, helechos, hojarasca, ramitas, piedritas y niebla baja ----------
  // es mucho para todo el monte, así que se arma solo cerca de la cámara (celdas de 9 m, hasta ~50 m) y siempre igual en cada celda
  {
    const CS = 9, RAD = 5, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color();
    const conColor = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++){ const k = f(p.getX(i), p.getY(i), p.getZ(i)); c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
    // mata de pasto: 7 hojitas finas que se abren (más oscuras abajo)
    const pasto = (() => { const pos = []; for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2 + Math.sin(i * 3.1) * .4, l = .1 + (i % 3) * .05, h = .5 + (i % 4) * .13, w = .028, ca = Math.cos(a), sa = Math.sin(a);
      const bx = ca * .03, bz = sa * .03, tx = ca * l * 2.2, tz = sa * l * 2.2; pos.push(bx - sa * w, 0, bz + ca * w, bx + sa * w, 0, bz - ca * w, tx, h, tz); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return conColor(g, (x, y) => .45 + y * .9); })();
    // helecho: 7 hojas largas que se arquean
    const helecho = (() => { const pos = []; for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), pts = [[0, 0, .07], [.35, .32, .11], [.7, .38, .07], [1, .2, 0]];
      for (let j = 0; j < 3; j++){ const [r0, y0, w0] = pts[j], [r1, y1, w1] = pts[j + 1]; const A = [ca * r0 - sa * w0, y0, sa * r0 + ca * w0], B = [ca * r0 + sa * w0, y0, sa * r0 - ca * w0], Cc = [ca * r1 - sa * w1, y1, sa * r1 + ca * w1], D = [ca * r1 + sa * w1, y1, sa * r1 - ca * w1]; pos.push(...A, ...B, ...Cc, ...B, ...D, ...Cc); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return conColor(g, (x, y) => .55 + y * .9); })();
    // hojarasca: un manchón chato e irregular
    const hoja = (() => { const g = new THREE.CircleGeometry(1, 9); const p = g.attributes.position; for (let i = 1; i < p.count; i++){ const k = .7 + .3 * Math.sin(i * 2.7) * Math.cos(i * 1.3); p.setXY(i, p.getX(i) * k, p.getY(i) * k); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; })();
    const niebTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); disp.push(t); return t; })();
    const niebMat = new THREE.MeshLambertMaterial({ map: niebTex, color: 0xb8c4c0, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }); mats.push(niebMat);
    const TIPOS = [   // geometría, material, por celda (mín, máx), tamaño, colores (hsl)
      { g: pasto, m: lam({ vertexColors: true, side: THREE.DoubleSide }), n: [22, 40], s: [.42, .9], h: [.2, .3], sat: [.25, .45], l: [.14, .27] },
      { g: helecho, m: lam({ vertexColors: true, side: THREE.DoubleSide }), n: [1, 4], s: [.5, 1.1], h: [.24, .32], sat: [.3, .5], l: [.12, .22] },
      { g: hoja, m: lam({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n: [2, 5], s: [.35, 1.0], h: [.06, .1], sat: [.25, .45], l: [.09, .16], flat: 1 },
      { g: new THREE.BoxGeometry(1, 1, 1), m: lam({ color: 0xffffff }), n: [3, 7], s: [1, 1], h: [.07, .09], sat: [.2, .35], l: [.15, .28], palo: 1 },
      { g: new THREE.IcosahedronGeometry(1, 0), m: lam({ color: 0xffffff }), n: [0, 3], s: [.08, .22], h: [.1, .2], sat: [.03, .1], l: [.26, .38], piedra: 1 },
      { g: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m: niebMat, n: [0, 2], s: [7, 15], niebla: 1 },
    ];
    const N = (2 * RAD + 1) ** 2, cerca = [...lugares.map(l => [l.x, l.z, 9]), ...altares.map(a => [a.x, a.z, 4]), ...SAL.map(q => [q.x, q.z, 8])];
    const meshes = TIPOS.map(T => { const o = new THREE.InstancedMesh(T.g, T.m, N * T.n[1]); o.count = 0; o.frustumCulled = false; o.receiveShadow = !T.niebla; if (T.niebla) o.renderOrder = 3; root.add(o); disp.push(T.g, T.m); return o; });
    const cache = new Map();
    const celda = (cx, cz) => {
      const key = cx + ',' + cz; let c = cache.get(key); if (c) return c;
      const r = rng((Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ seed) >>> 0), RR = (a, b) => a + r() * (b - a); c = TIPOS.map(() => []);
      TIPOS.forEach((T, ti) => {
        const n = Math.floor(RR(T.n[0], T.n[1] + .999));
        for (let i = 0; i < n; i++){
          const x = (cx + r()) * CS, z = (cz + r()) * CS;
          if (!dentro(x, z) || cerca.some(([qx, qz, qr]) => Math.hypot(x - qx, z - qz) < qr)) continue;
          if (!T.niebla && !libre(x, z)) continue;
          const y = relief(x, z), sc = RR(T.s[0], T.s[1]);
          if (T.niebla){ E.set(0, RR(0, 6), 0); Q.setFromEuler(E); M4.compose(V.set(x, y + RR(.35, 1.1), z), Q, SC.set(sc, 1, sc)); c[ti].push(M4.clone(), null); continue; }
          if (T.palo){ const L = RR(.35, 1.1); E.set(0, RR(0, 6), RR(-.08, .08)); Q.setFromEuler(E); M4.compose(V.set(x, y + .02, z), Q, SC.set(L, .025, .03)); }
          else if (T.piedra){ E.set(RR(0, 1), RR(0, 6), 0); Q.setFromEuler(E); M4.compose(V.set(x, y + sc * .25, z), Q, SC.set(sc * RR(1, 1.6), sc * .7, sc)); }
          else if (T.flat){ E.set(0, RR(0, 6), 0); Q.setFromEuler(E); M4.compose(V.set(x, y + .02, z), Q, SC.set(sc, 1, sc * RR(.6, 1))); }
          else { E.set(RR(-.12, .12), RR(0, 6), RR(-.12, .12)); Q.setFromEuler(E); M4.compose(V.set(x, y - .02, z), Q, SC.set(sc, sc * RR(.8, 1.25), sc)); }
          c[ti].push(M4.clone(), C.setHSL(RR(T.h[0], T.h[1]), RR(T.sat[0], T.sat[1]), RR(T.l[0], T.l[1])).clone());
        }
      });
      cache.set(key, c); if (cache.size > 900) cache.delete(cache.keys().next().value);
      return c;
    };
    let ccx = 1e9, ccz = 1e9;
    anims.push((dt, t, cam) => {
      if (!cam) return;
      const cx = Math.floor(cam.x / CS), cz = Math.floor(cam.z / CS); if (cx === ccx && cz === ccz) return; ccx = cx; ccz = cz;
      const cnt = TIPOS.map(() => 0);
      for (let i = -RAD; i <= RAD; i++) for (let j = -RAD; j <= RAD; j++){
        if (i * i + j * j > RAD * RAD + 2) continue;
        const c = celda(cx + i, cz + j);
        c.forEach((L, ti) => { const o = meshes[ti]; for (let k = 0; k < L.length; k += 2){ if (cnt[ti] >= o.instanceMatrix.count) break; o.setMatrixAt(cnt[ti], L[k]); if (L[k + 1]) o.setColorAt(cnt[ti], L[k + 1]); cnt[ti]++; } });
      }
      meshes.forEach((o, ti) => { o.count = cnt[ti]; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; });
    });
  }

  // ---------- TRAMPAS (solo las pisan los humanos; el Pombero se entera) ----------
  // · cepos: escondidos entre las hojas; si pisás uno quedás agarrado unos segundos y el Pombero sabe dónde
  // · hilos con cascabeles a la altura del tobillo: si los cruzás caminando suenan (saltándolos, no)
  // · ramas secas: si pasás corriendo crujen (caminando, no)
  const trampas = { cepos: [], hilos: [], ramas: [] };
  const sinCol = (x, z, pad = .4) => { for (const [, b] of cols){ if (x < b.x0 - pad || x > b.x1 + pad || z < b.z0 - pad || z > b.z1 + pad) continue; const dx = x - b.cx, dz = z - b.cz, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) <= b.hx + pad && Math.abs(lz) <= b.hz + pad) return false; } return true; };
  const lejosDeCosas = (x, z, d) => spots.every(q => Math.hypot(q.x - x, q.z - z) > d) && escondites.every(q => Math.hypot(q.x - x, q.z - z) > d + .5) && ladders.every(q => Math.hypot(q.bx - x, q.bz - z) > d + .5) && altares.every(q => Math.hypot(q.x - x, q.z - z) > 5);
  const alrededor = (cx, cz, r0, r1, n, fn) => { for (let k = 0; k < n; k++){ const a = R(0, Math.PI * 2), r = R(r0, r1); fn(cx + Math.sin(a) * r, cz + Math.cos(a) * r, a); } };
  const ponerCepo = (x, z) => {
    if (trampas.cepos.length >= 26 || !dentro(x, z) || distBorde(x, z) < 4 || !lejosDeSalidas(x, z, 22) || !libre(x, z) || !lejosDeCosas(x, z, 2.5) || !sinCol(x, z)) return false;
    if (trampas.cepos.some(c => Math.hypot(c.x - x, c.z - z) < 5)) return false;
    trampas.cepos.push({ x, z, y: relief(x, z), ry: R(0, 6.28), cerrado: false }); ocupados.push([x, z, 1]); return true;
  };
  const ponerHilo = (cx, cz, ang, L) => {
    if (trampas.hilos.length >= 44) return false;
    const dx = Math.cos(ang) * L / 2, dz = Math.sin(ang) * L / 2, ax = cx - dx, az = cz - dz, bx = cx + dx, bz = cz + dz;
    for (const t of [0, .25, .5, .75, 1]){ const x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (!dentro(x, z) || distBorde(x, z) < 3 || !lejosDeSalidas(x, z, 22) || !lejosDeCosas(x, z, 2) || !sinCol(x, z, .25)) return false; }
    if (!libre(ax, az) || !libre(bx, bz)) return false;
    if (trampas.hilos.some(h => Math.hypot((h.ax + h.bx) / 2 - cx, (h.az + h.bz) / 2 - cz) < 7)) return false;
    trampas.hilos.push({ ax, az, bx, bz, ya: relief(ax, az), yb: relief(bx, bz), L, ring: 0 }); return true;
  };
  for (const a of altares) alrededor(a.x, a.z, 6, 13, 3, (x, z) => ponerCepo(x, z));
  for (const l of lugares) alrededor(l.x, l.z, 7, 15, chance(.5) ? 2 : 1, (x, z) => ponerCepo(x, z));
  for (let k = 0; k < 300 && trampas.cepos.length < 26; k++){ const p = punto(6, 1, 10); if (p) ponerCepo(p[0], p[1]); }
  // los hilos cruzan los caminos de llegada (de costado a los lugares y al altar)
  for (const a of altares) alrededor(a.x, a.z, 9, 18, 4, (x, z, an) => ponerHilo(x, z, -an + R(-.3, .3), R(5, 8)));
  for (const l of lugares) alrededor(l.x, l.z, 10, 18, 2, (x, z, an) => ponerHilo(x, z, -an + R(-.3, .3), R(5, 9)));
  for (let k = 0; k < 500 && trampas.hilos.length < 44; k++){ const p = punto(6, 1, 10); if (p) ponerHilo(p[0], p[1], R(0, Math.PI), R(5, 9)); }
  for (let k = 0; k < 300 && trampas.ramas.length < 32; k++){ const p = punto(5, 3, 10); if (!p) continue; const [x, z] = p; if (!lejosDeCosas(x, z, 2.5)) continue; trampas.ramas.push({ x, z, r: R(1.8, 3) }); ocupados.push([x, z, 3]); }
  let cerrarCepo = () => {}, sonarHilo = () => {};
  {
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
    const mt = merger(THREE);
    // cepos: estaca, cadena y hojas encima; las dos quijadas aparte (se cierran)
    const jaw = merger(THREE);
    for (let k = 0; k <= 10; k++){ const a = k / 10 * Math.PI, x = Math.cos(a) * .3, z = Math.sin(a) * .3; jaw.box(x, 0, z, .1, .035, .05, '#4a4440', 0, -a - Math.PI / 2, 0); if (k % 2 === 0 && k > 0 && k < 10) jaw.box(x * .86, .04, z * .86, .025, .06, .025, '#8a8680'); }
    const jm = new THREE.InstancedMesh(jaw.geo(), vmat(), Math.max(1, trampas.cepos.length * 2)); jm.count = trampas.cepos.length * 2;
    const setJaw = (i, th) => { const c = trampas.cepos[i]; for (let j = 0; j < 2; j++){ E.set(-th, c.ry + Math.PI * j, 0, 'YXZ'); Q.setFromEuler(E); M4.compose(V.set(c.x, c.y + .05, c.z), Q, S.set(1, 1, 1)); jm.setMatrixAt(i * 2 + j, M4); } jm.instanceMatrix.needsUpdate = true; };
    trampas.cepos.forEach((c, i) => {
      setJaw(i, 0);
      const cc = Math.cos(c.ry), sc = Math.sin(c.ry), P = (lx, lz) => [c.x + lx * cc + lz * sc, c.z - lx * sc + lz * cc];
      mt.cyl(c.x, c.y + .03, c.z, .12, .03, '#5a5450');
      for (let k = 1; k <= 6; k++){ const [x, z] = P(0, -.3 - k * .1); mt.box(x, c.y + .03, z, .04, .03, .08, '#4a4440', 0, c.ry + (k % 2) * .6, 0); }
      { const [x, z] = P(0, -1); mt.box(x, c.y + .1, z, .06, .3, .06, '#3a2a1e', .2, c.ry, 0); }
      for (let k = 0; k < 5; k++){ const a = R(0, 6.28), d = R(.05, .35); mt.box(c.x + Math.sin(a) * d, c.y + .075, c.z + Math.cos(a) * d, R(.12, .2), .008, R(.08, .12), pick(['#5a4024', '#6b4a28', '#4a3a22']), 0, R(0, 3), 0); }
    });
    cerrarCepo = i => { const c = trampas.cepos[i]; if (!c || c.cerrado) return; c.cerrado = true; let t = 0; anims.push(dt => { if (t >= 1) return; t = Math.min(1, t + dt * 9); setJaw(i, t * Math.PI / 2); }); };
    // hilos: dos estaquitas y el hilo a 25 cm del piso, con cascabeles colgando
    const bells = [];
    trampas.hilos.forEach((h, i) => {
      for (const [x, z, y] of [[h.ax, h.az, h.ya], [h.bx, h.bz, h.yb]]) mt.box(x, y + .2, z, .05, .45, .05, '#5a4632', R(-.1, .1), R(0, 3), R(-.1, .1));
      palo(mt, h.ax, h.ya + .27, h.az, h.bx, h.yb + .27, h.bz, .007, '#c9c2b0');
      const n = 3 + Math.floor(h.L / 3); h.b0 = bells.length; h.nb = n;
      for (let k = 0; k < n; k++) bells.push([i, (k + .5 + R(-.2, .2)) / n]);
    });
    const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 6, 4), lam({ color: 0xc9a23a }), Math.max(1, bells.length)); bm.count = bells.length;
    const setBells = (h, t) => {
      const dx = h.bx - h.ax, dz = h.bz - h.az, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L;
      for (let k = 0; k < h.nb; k++){ const [, u] = bells[h.b0 + k], f = h.ring > 0 ? Math.sin(t * 22 + k * 1.7) * Math.min(1, h.ring) * .9 : 0;
        const x = h.ax + dx * u + px * Math.sin(f) * .07, z = h.az + dz * u + pz * Math.sin(f) * .07, y = h.ya + (h.yb - h.ya) * u + .27 - Math.cos(f) * .07;
        M4.compose(V.set(x, y, z), Q.identity(), S.set(1, 1, 1)); bm.setMatrixAt(h.b0 + k, M4); }
      bm.instanceMatrix.needsUpdate = true;
    };
    for (const h of trampas.hilos) setBells(h, 0);
    sonarHilo = i => { const h = trampas.hilos[i]; if (!h) return; const ya = h.ring > 0; h.ring = 2.4; if (!ya) anims.push((dt, t) => { if (h.ring <= 0) return; h.ring = Math.max(0, h.ring - dt); setBells(h, t); }); };
    // ramas secas: palitos claros y hojas secas tiradas
    const palitos = [], hojas = [];
    for (const r of trampas.ramas){ for (let k = 0; k < 16; k++){ const a = R(0, 6.28), d = Math.sqrt(R0()) * r.r; palitos.push([r.x + Math.sin(a) * d, r.z + Math.cos(a) * d, R(.3, .9), R(0, 6.28), R(-.2, .2)]); } for (let k = 0; k < 26; k++){ const a = R(0, 6.28), d = Math.sqrt(R0()) * r.r; hojas.push([r.x + Math.sin(a) * d, r.z + Math.cos(a) * d, R(0, 6.28)]); } }
    const pam = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .03, .03), lam({ color: 0xffffff }), Math.max(1, palitos.length)); pam.count = palitos.length;
    palitos.forEach(([x, z, l, a, tl], i) => { E.set(0, a, tl); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + .03, z), Q, S.set(l, 1, 1)); pam.setMatrixAt(i, M4); pam.setColorAt(i, C.setHSL(.09, R(.25, .4), R(.4, .55))); });
    const hom = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .006, .08), lam({ color: 0xffffff }), Math.max(1, hojas.length)); hom.count = hojas.length;
    hojas.forEach(([x, z, a], i) => { E.set(0, a, 0); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + .02, z), Q, S.set(1, 1, 1)); hom.setMatrixAt(i, M4); hom.setColorAt(i, C.setHSL(R(.06, .11), R(.4, .6), R(.25, .4))); });
    for (const o of [jm, bm, pam, hom]){ o.castShadow = false; o.receiveShadow = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; root.add(o); disp.push(o.geometry); if (o !== jm) disp.push(o.material); }
    if (!mt.empty){ const o = new THREE.Mesh(mt.geo(), vmat()); o.receiveShadow = true; root.add(o); disp.push(o.geometry); }
  }

  // dónde arranca cada uno: los humanos adentro de la tranquera; el Pombero bien lejos, en lo hondo
  const T0 = SAL[0], salida = [T0.x + T0.nx * 14, T0.z + T0.nz * 14];
  const afuera = (k = 0) => { const s = SAL[k]; return [s.x - s.nx * 9, s.z - s.nz * 9]; };
  let pombero = null;
  for (let k = 0; k < 300 && !pombero; k++){ const p = punto(30, 3, 50); if (p && Math.hypot(p[0] - T0.x, p[1] - T0.z) > 300) pombero = p; }
  pombero ||= [1300, 1100];

  // un lugar al azar del monte (para el Remolino y los perdidos): con una semilla aparte, para que dé lo mismo en todas las compus
  const lugarAzar = (r, lejos = [], dmin = 0, minBorde = 15) => {
    for (let k = 0; k < 300; k++){
      const x = 870 + r() * 660, z = 595 + r() * 775;
      if (!dentro(x, z) || distBorde(x, z) < minBorde || !libre(x, z) || lejos.some(q => Math.hypot(q.x - x, q.z - z) < dmin)) continue;
      return [x, z];
    }
    return [1150, 950];
  };

  function update(dt, t, cam){ for (const a of anims) a(dt, t, cam); }
  function dispose(){
    for (const [H, b] of cols){ for (const l of H.values()){ const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } b.off = true; dropStatic(b); }
    cols.length = 0;
    scene.remove(root);
    root.traverse(o => { if (o.geometry && !disp.includes(o.geometry)) o.geometry.dispose(); });
    for (const d of disp) d.dispose?.();
    for (const m of mats) m.dispose();
  }
  // ¿se puede caer acá con el Remolino? (adentro, lejos del borde, no adentro de algo)
  const puedeCaer = (x, z) => dentro(x, z) && distBorde(x, z) >= 10 && libre(x, z) && lejosDeSalidas(x, z, 25);
  return { root, SAL, abrir, rarezas, spots, escondites, ladders, lugares, altares, arboles, salida, afuera, pombero, dentro, distBorde, lugarAzar, puedeCaer, trampas, cerrarCepo, sonarHilo, update, dispose, POLY };
}
