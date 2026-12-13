// El Monte de la Cacería ("El Pombero sos vos", caceria.js): todo lo que aparece SOLO durante una partida y se borra al terminar.
// · Cercado especial alrededor del bosque (alambre de púa viejo, postes torcidos y cintas rojas) con dos salidas cerradas:
//   la tranquera de la entrada y el paso del puente de fierro
// · Lugares que cambian en cada partida (salen 6 a 8 de 12, en claros distintos): cabaña, casa del árbol, ruinas de una capilla,
//   cruz gigante, cementerito, tapera, pozo, auto abandonado, tendedero con sábanas, fogón, espantapájaros y galpón de chapa
// · Más árboles, maleza y troncos caídos que cortan caminos (así nadie se aprende el mapa)
// Todo sale de una semilla: con la misma semilla, todos los de la sala ven exactamente el mismo monte.
import { rng } from './monte_net.js';

export const CZ_LUGARES = ['Cabaña', 'Casa del árbol', 'Ruinas de la capilla', 'Cruz gigante', 'Cementerito', 'Tapera', 'Pozo', 'Auto abandonado', 'Tendedero', 'Fogón', 'Espantapájaros', 'Galpón'];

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
  const despejado = (x, z, r) => { for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2; if (!libre(x + Math.sin(a) * r, z + Math.cos(a) * r)) return false; } return libre(x, z); };

  const spots = [], escondites = [], ladders = [], lugares = [], altares = [];
  const spot = (x, y, z, lugar = '') => spots.push({ x, y, z, lugar });

  // ---------- los 12 lugares ----------
  // cada uno arma su dibujo en coordenadas locales (m) y devuelve choques/puntos con toW (pasa de local a mundo)
  const LUG = {
    'Cabaña'(m, w){
      const c = '#5a4434', c2 = '#4a372a', piso = '#3d2e22';
      m.box(0, .08, 0, 6.2, .16, 5.2, piso);
      // paredes de troncos con dos puertas (adelante y atrás, corridas) y una ventana
      const pared = (x, z, lx, lz, huecos = []) => { // pared a lo largo de x (lz chico) o de z
        const L = Math.max(lx, lz), alongX = lx > lz; let a = -L / 2;
        const tramos = []; for (const [h0, h1] of huecos){ tramos.push([a, h0]); a = h1; } tramos.push([a, L / 2]);
        for (const [t0, t1] of tramos){ if (t1 - t0 < .05) continue; const mid = (t0 + t1) / 2, len = t1 - t0;
          for (let y = .35; y < 2.5; y += .32) alongX ? m.box(x + mid, y, z, len, .3, .3, y % .64 < .32 ? c : c2) : m.box(x, y, z + mid, .3, .3, len, y % .64 < .32 ? c : c2);
          alongX ? w.col(x + mid, z, len / 2, .2, 3) : w.col(x, z + mid, .2, len / 2, 3); }
        for (const [h0, h1] of huecos){ const mid = (h0 + h1) / 2, len = h1 - h0; for (let y = 2.15; y < 2.6; y += .32) alongX ? m.box(x + mid, y, z, len, .3, .3, c2) : m.box(x, y, z + mid, .3, .3, len, c2); }
      };
      pared(0, -2.5, 6.2, .3, [[-1.9, -.8]]); pared(0, 2.5, 6.2, .3, [[.9, 2]]); pared(-3, 0, .3, 5, []); pared(3, 0, .3, 5, [[-.4, .6]]);
      // techo a dos aguas, medio hundido
      for (const sg of [-1, 1]) m.box(0, 2.95, sg * 1.4, 6.8, .12, 3.2, '#2f2a26', sg * .42, 0, sg > 0 ? .06 : 0);
      m.box(0, 3.55, 0, 6.9, .18, .2, '#2a221c');
      // adentro: mesa, silla volcada, ropero
      m.box(.8, .8, -.3, 1.4, .08, .8, '#5d4632'); for (const [a, b] of [[-.6, -.33], [.6, -.33], [-.6, .33], [.6, .33]]) m.box(.8 + a, .4, -.3 + b, .07, .8, .07, '#4b3828');
      m.box(1.9, .25, .8, .5, .08, .5, '#4b3828', 1.4, .4, 0);
      m.box(-2.3, 1.05, 1.6, 1.1, 2.1, .65, '#3b2a1e'); m.box(-2.3, 1.05, 1.27, .02, 1.9, .02, '#20160f');
      w.col(-2.3, 1.6, .55, .33, 2.2);
      w.esc(-2.3, .95, 'ropero', 'el ropero de la cabaña');
      w.spot(.8, .9, -.3); w.spot(2.4, .2, -1.9);
      // farolito colgado apagado
      m.box(0, 2.4, 0, .18, .25, .18, '#2b2b2b');
    },
    'Casa del árbol'(m, w){
      const tr = '#6f675b', pl = '#6a5038', TOP = 3.7;
      m.cyl(0, 6, 0, .7, 12, tr, 0, 0, 0, .85); m.cyl(0, 11.5, 0, .45, 3, tr);
      for (const [a, l] of [[.5, 3], [2.4, 2.6], [4.2, 2.8]]) m.cyl(Math.sin(a) * l / 2, 9 + l * .3, Math.cos(a) * l / 2, .18, l, tr, .9, a, 0);
      // plataforma
      m.box(.4, TOP - .08, 0, 3.6, .16, 3.6, pl); for (const [x, z] of [[-1.3, -1.6], [2.1, -1.6], [-1.3, 1.6], [2.1, 1.6]]) m.box(x, TOP / 2, z, .16, TOP, .16, '#4f3b29');
      // baranda con hueco donde llega la escalera (lado -z)
      for (const [x, z, lx, lz] of [[.4, 1.8, 3.6, .1], [2.2, 0, .1, 3.6], [-1.4, 0, .1, 3.6], [1.3, -1.8, 1.8, .1]]){ m.box(x, TOP + .9, z, lx, .1, lz, pl); m.box(x, TOP + .45, z, lx, .08, lz, pl); w.col(x, z, lx / 2 + .05, lz / 2 + .05, TOP + 1.1, TOP - .3); }
      // casita arriba (medio techo)
      m.box(1.2, TOP + 1.6, 1.2, 1.8, .1, 1.6, '#3e3127', .25, 0, 0);
      // escalera de tablitas clavadas al tronco
      for (let y = .4; y < TOP; y += .38) m.box(-.75, y, -1.75, .7, .07, .1, '#7b5e43');
      for (const x of [-1.08, -.42]) m.box(x, TOP / 2, -1.78, .07, TOP + .3, .07, '#5f4733');
      w.col(0, 0, .8, .8, 14);
      w.floor(.4, 0, 1.8, 1.8, TOP);
      w.ladder(-.75, -2.4, -.4, -1.1, TOP);
      w.spot(1.6, TOP + .1, 1.2);
    },
    'Ruinas de la capilla'(m, w){
      const pi = '#8d877c', pi2 = '#77726a';
      const muro = (x, z, lx, lz, h) => { m.box(x, h / 2, z, lx, h, lz, chance(.5) ? pi : pi2); w.col(x, z, lx / 2, lz / 2, h); };
      muro(-4, 0, .6, 12, 2.2); muro(4, -3, .6, 6, 1.6); muro(4, 4.2, .6, 3.6, 2.6); muro(-1.8, -6, 4.4, .6, 1.2); muro(2.6, -6, 2.6, .6, 2.4);
      muro(0, 2, .5, 3.4, 1.1); muro(-1.5, -2.2, 3, .5, .9);
      // arco roto del frente
      m.box(-1.6, 1.9, 6, .7, 3.8, .7, pi); m.box(1.6, 1.4, 6, .7, 2.8, .7, pi2); m.box(-.9, 3.9, 6, 2, .5, .7, pi, 0, 0, -.2);
      w.col(-1.6, 6, .35, .35, 4); w.col(1.6, 6, .35, .35, 3);
      // altar de piedra y escombros
      m.box(0, .45, -4.6, 2, .9, 1, '#9a9488'); for (let k = 0; k < 9; k++) m.box(R(-3.5, 3.5), .15, R(-5.5, 5.5), R(.3, .8), R(.2, .4), R(.3, .7), pi2, R(0, 1), R(0, 3), R(0, 1));
      w.col(0, -4.6, 1, .5, 1);
      w.spot(0, .95, -4.6); w.spot(-3.3, .1, 4.5);
    },
    'Cruz gigante'(m, w){
      m.box(0, .3, 0, 2.4, .6, 2.4, '#7c776e'); m.box(0, .75, 0, 1.6, .3, 1.6, '#8a857b');
      m.box(0, 4.4, 0, .45, 7.6, .45, '#3b2c20', 0, 0, .04); m.box(.1, 6.2, 0, 3.4, .42, .42, '#3b2c20', 0, 0, .04);
      m.box(.05, 5.6, .24, .6, .9, .04, '#6b1010', 0, 0, .3);   // trapo rojo atado
      for (let k = 0; k < 6; k++) m.cyl(R(-.7, .7), 1, R(-.7, .7), .04, .2, '#e6dcc4');   // velas
      w.col(0, 0, 1.2, 1.2, 1);
      w.spot(.7, .95, .5); w.spot(-.6, .95, -.4);
      w.ros(.0, .95, .7); w.ros(-.8, .65, 1.25);
    },
    'Cementerito'(m, w){
      for (let k = 0; k < 9; k++){
        const x = (k % 3 - 1) * 2.4 + R(-.3, .3), z = (Math.floor(k / 3) - 1) * 2.8 + R(-.3, .3), tl = R(-.25, .25), c = pick(['#d8d2c4', '#5b4636', '#8a8478']);
        m.box(x, .1, z, .9, .2, 1.8, '#4a4038'); m.box(x, .65, z - .8, .1, 1.1, .1, c, tl, 0, tl); m.box(x, .9, z - .8, .6, .1, .1, c, tl, 0, tl);
        if (chance(.5)) m.cyl(x + .3, .25, z - .5, .04, .16, '#e6dcc4');
      }
      // rejita oxidada alrededor (con una puerta abierta)
      for (const [x, z, lx, lz] of [[0, -4.6, 8.4, .05], [-4.2, 0, .05, 9.2], [4.2, 0, .05, 9.2], [-2.6, 4.6, 3.2, .05], [2.6, 4.6, 3.2, .05]]){ m.box(x, .9, z, lx, .05, lz, '#4b3326'); for (let t = -.5; t <= .5; t += lx > lz ? .5 / (lx / .3) : .5 / (lz / .3)) m.box(x + t * lx, .5, z + t * lz, .03, 1, .03, '#4b3326'); w.col(x, z, lx / 2 + .05, lz / 2 + .05, 1); }
      w.spot(0, .2, 0); w.spot(2.4, .2, 2.8);
      w.velas([[-2.1, .35, -.3], [2.7, .35, 2.5], [.3, .35, -2.3]]);
    },
    'Tapera'(m, w){
      const ad = '#8f7356', ad2 = '#7b6249';
      const muro = (x, z, lx, lz, h, ry = 0) => { m.box(x, h / 2, z, lx, h, lz, chance(.5) ? ad : ad2, 0, ry, 0); w.col(x, z, lx / 2, lz / 2, h); };
      muro(0, -2, 4.4, .4, 2); muro(-2.2, 0, .4, 4.4, 1.7); muro(2.2, -.9, .4, 2.2, 1.3); muro(-1.2, 2, 2.2, .4, .9);
      m.box(.4, 1.4, .2, 3.6, .1, 2.4, '#5b4b38', .5, .2, .15);   // techo caído de paja y palos
      for (let k = 0; k < 7; k++) m.cyl(R(-1.5, 1.5), 1.2, R(-1.2, 1.4), .05, 2.6, '#6b5a44', R(-1, 1), R(0, 3), R(.8, 1.4));
      m.box(-1.4, .4, -1.4, .9, .8, .5, '#5a4c3e');   // horno de barro roto
      w.spot(-1.4, .85, -1.4);
    },
    'Pozo'(m, w){
      for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; m.box(Math.sin(a) * .95, .4, Math.cos(a) * .95, .5, .8, .3, chance(.5) ? '#857d71' : '#6f685e', 0, a, 0); }
      m.cyl(0, .02, 0, .8, .04, '#0a0d10');
      for (const sg of [-1, 1]) m.box(sg * 1.05, 1.3, 0, .14, 2.6, .14, '#4a3828');
      m.box(0, 2.5, 0, 2.3, .12, .12, '#4a3828'); m.cyl(.2, 1.6, 0, .015, 1.8, '#9a9184'); m.cyl(.2, .75, 0, .16, .3, '#5d5b55');
      w.col(0, 0, 1.2, 1.2, 1);
      w.spot(1.05, .82, .3);
    },
    'Auto abandonado'(m, w){
      const ox = '#6b4128', ox2 = '#5a3a26';
      m.box(0, .62, 0, 1.8, .55, 4.2, ox); m.box(0, 1.15, -.2, 1.6, .55, 2.1, ox2);
      m.box(0, 1.15, .9, 1.5, .5, .04, '#0f1416', -.35, 0, 0); m.box(0, 1.15, -1.28, 1.5, .45, .04, '#0f1416', .3, 0, 0);
      for (const sg of [-1, 1]) m.box(sg * .81, 1.15, -.2, .03, .38, 1.9, '#0f1416');
      for (const [x, z] of [[-.9, 1.35], [.9, 1.35], [-.9, -1.35], [.9, -1.35]]) m.cyl(x, .3, z, .3, .2, '#1d1b1a', 0, 0, Math.PI / 2);
      m.box(.3, .95, 2.05, .3, .12, .06, '#c9c2a8'); m.box(-.4, .98, 2.08, .3, .18, .06, '#8d8a80', .2, .3, 0);
      for (let k = 0; k < 14; k++) m.ball(R(-1.4, 1.4), R(.2, .6), R(-2.4, 2.4), R(.3, .6), R(.3, .7), R(.3, .6), pick(['#2f3d22', '#3a4a28', '#2a361e']));
      w.col(0, 0, .95, 2.15, 1.7);
      w.esc(1.25, 0, 'auto', 'el auto abandonado');
      w.spot(-1.2, .1, -1.8);
    },
    'Tendedero'(m, w){
      for (const x of [-3.6, 3.6]) m.box(x, 1.15, 0, .12, 2.3, .12, '#5c4a39');
      m.cyl(0, 2.1, 0, .012, 7.2, '#b6b0a2', 0, 0, Math.PI / 2);
      w.col(-3.6, 0, .1, .1, 2.3); w.col(3.6, 0, .1, .1, 2.3);
      w.sabanas([[-2.2, 1.6], [0, 1.9], [2.2, 1.5]]);
      m.box(2.9, .25, .9, .7, .4, .5, '#8a7556');   // canasto
      w.esc(0, .3, 'sabanas', 'abajo de las sábanas');
      w.spot(2.9, .5, .9);
    },
    'Fogón'(m, w){
      for (let k = 0; k < 10; k++){ const a = k / 10 * Math.PI * 2; m.box(Math.sin(a) * .9, .14, Math.cos(a) * .9, .35, .28, .3, '#5d5850', 0, a, 0); }
      for (let k = 0; k < 4; k++) m.cyl(0, .2, 0, .07, 1.3, '#2a1d14', Math.PI / 2, k * .8, .2);
      for (const [x, z, a] of [[0, 2.4, 0], [2.3, -.6, 1.3], [-2.2, -.9, -1.2]]) m.cyl(x, .28, z, .25, 2, '#4e3a2a', 0, a, Math.PI / 2);
      w.brasas(0, .22, 0);
      w.spot(2.2, .55, -.6);
    },
    'Espantapájaros'(m, w){
      m.box(0, 1.2, 0, .1, 2.4, .1, '#4c3a2a'); m.box(0, 1.75, 0, 1.6, .08, .08, '#4c3a2a');
      m.box(0, 1.45, 0, .55, .75, .3, '#4f5b3a'); m.box(0, 1.75, 0, 1.5, .25, .24, '#4f5b3a');
      for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) m.box(sg * .78, 1.62 - k * .04, 0, .05, .2, .05, '#c9b06a', 0, 0, sg * (.3 + k * .2));
      w.cabeza(0, 2.15, 0);
      w.col(0, 0, .2, .2, 2.4);
      w.spot(.5, .1, .6);
    },
    'Galpón'(m, w){
      const ch = '#6f7378', ch2 = '#5e6266', ox = '#7a4a2e';
      m.box(0, .05, 0, 8, .1, 6, '#55524c');
      for (const sg of [-1, 1]){ m.box(sg * 4, 1.6, 0, .08, 3.2, 6, sg > 0 ? ch : ch2); w.col(sg * 4, 0, .1, 3, 3.2); }
      m.box(0, 1.6, -3, 8, 3.2, .08, ch2); w.col(0, -3, 4, .1, 3.2);
      m.box(-2.6, 1.6, 3, 2.8, 3.2, .08, ch); w.col(-2.6, 3, 1.4, .1, 3.2);   // frente medio abierto
      for (let x = -4; x <= 4; x += .5) m.box(x, 3.3, 0, .52, .06, 6.4, x % 1 === 0 ? ch : ox, .08, 0, 0);
      // cajones, tambores y un fardo
      m.box(2.6, .55, -2.2, 1.6, 1.1, 1.1, '#6a5238'); m.box(2.6, 1.15, -2.2, 1.6, .06, 1.1, '#5a4430');
      w.col(2.6, -2.2, .8, .55, 1.2); w.esc(2.6, -1.4, 'cajon', 'el cajón del galpón');
      for (const [x, z] of [[-3.2, -2.2], [-2.5, -2.4]]){ m.cyl(x, .45, z, .3, .9, '#3d4d5a'); w.col(x, z, .3, .3, .9); }
      m.box(-.5, .45, -2.3, 1.4, .9, .8, '#b39a5a'); w.col(-.5, -2.3, .7, .4, .9);
      w.spot(-.5, .95, -2.3); w.spot(-3.2, .95, -2.2);
    },
  };

  // ---------- armar 6 a 8 lugares en claros distintos ----------
  const elegidos = CZ_LUGARES.slice().sort(() => R0() - .5).slice(0, 9 + Math.floor(R0() * 3));   // 9 a 11 de 12: el monte es enorme
  const sabanasMats = [];
  for (const nombre of elegidos){
    const p = punto(25, 22, 600, (x, z) => despejado(x, z, 6)) || punto(20, 16, 300); if (!p) continue;
    const [X, Z] = p, ry = R(0, Math.PI * 2), Y = relief(X, Z), c = Math.cos(ry), s = Math.sin(ry);
    ocupados.push([X, Z, 18]); lugares.push({ x: X, z: Z, nombre });
    const toW = (lx, lz) => [X + lx * c + lz * s, Z - lx * s + lz * c];
    const g = new THREE.Group(); g.position.set(X, Y, Z); g.rotation.y = ry; root.add(g);
    const m = merger(THREE);
    const w = {
      col: (lx, lz, hx, hz, maxY, minY) => { const [x, z] = toW(lx, lz); col(x, z, hx, hz, ry, maxY, minY); },
      floor: (lx, lz, hx, hz, top) => { const [x, z] = toW(lx, lz); floor(x, z, hx, hz, ry, top); },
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
    { // farol de kerosene colgado de una estaca torcida: de lejos es un puntito cálido entre los árboles
      const fx = R(-1, 1) > 0 ? 3.2 : -3.2, fz = R(2.5, 3.5), fm = merger(THREE);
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
    for (let k = 0; k < 170; k++){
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
    for (let k = 0; k < 520; k++){ const x = R(870, 1530), z = R(595, 1370); if (!dentro(x, z) || distBorde(x, z) < 2 || !lejosDeSalidas(x, z, 14) || !libreDe(x, z, 2)) continue; mat.push([x, z, R(.5, 1.5)]); }
    const mm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam({ color: 0xffffff }), mat.length);
    mat.forEach(([x, z, r], i) => { E.set(0, R(0, 6), 0); Q.setFromEuler(E); M4.compose(V.set(x, relief(x, z) + r * .35, z), Q, S.set(r * R(1, 1.6), r * R(.6, 1), r * R(1, 1.6))); mm.setMatrixAt(i, M4); mm.setColorAt(i, C.setHSL(R(.2, .3), R(.25, .45), R(.07, .15))); });
    for (let k = 0; k < 30; k++){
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
  return { root, SAL, abrir, spots, escondites, ladders, lugares, altares, arboles, salida, afuera, pombero, dentro, distBorde, lugarAzar, update, dispose, POLY };
}
