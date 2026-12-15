// Gran Prix Peyranense: circuito callejero de Fórmula 1 armado con un código del creador de carreras.
// Arriba del recorrido se arma una pista de verdad que SOLO existe durante la carrera (para el que corre):
// paredes de hormigón con publicidad y alambrado (con física), todo el recorrido asfaltado, cordones pintados en las curvas,
// gomas del lado de afuera, tribunas con público, pórtico de largada, grilla pintada y bandera a cuadros.
// En las avenidas con cantero se corre por la mano derecha (las paredes van del cantero al cordón).
export const GPP_CODE = 'PEY1-AR9+IIGB++9PowAAADcAAAH0BQAA+iUFAAD6VgUAAPaHBQAA8rgFAADu6QUAAOsaBQAA50sF++fhRAX+8twUBf+s1yAF++zSzQUB385GBQIQx1gFAgi82AUB+7IaBQH2px8FAe-eaQUB7Jr+BQKJl1kFBZiaRwUI+J6GBQ8qpkQFFe-uvgUbYLWOBR9wuhgFJEG9sQUoj7+YBS09wXYFL9XCPwUspcTfBSmZx2AFJRTLGAUiVM1bBSGO0GoFINTTkAUfC9XkBRxH2UoFGdncRgUVJuILBRMc5IsFEQzm+wUOw-dLBQxs50sFB57nSwUHnusaBQee7ukFB57yuAULbfK4BQtt9ocFC236VgULbf4lBQee+iUFB54FwwUAAAXDBfM0';

const STEP = 4;          // metros entre muestras del recorrido
const WALL_H = 1.15;     // alto de la pared de hormigón
const FENCE_H = 2.4;     // alambrado arriba de la pared
const TAPER = 30;        // metros para pasar de calle a avenida (las paredes se corren de a poco)
const hyp = Math.hypot;

export function createGranPrix({ THREE, calles, solid, reliefY }) {
  const yAt = (x, z) => reliefY(x, z);

  // ---------- geometría de la pista ----------
  function dp(P, eps){   // simplifica una línea abierta (Douglas-Peucker)
    if (P.length < 3) return P;
    const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dz = b[1] - a[1], L = hyp(dx, dz) || 1;
    let dm = 0, ix = 0;
    for (let i = 1; i < P.length - 1; i++){ const d = Math.abs((P[i][0] - a[0]) * dz - (P[i][1] - a[1]) * dx) / L; if (d > dm){ dm = d; ix = i; } }
    if (dm < eps) return [a, b];
    return [...dp(P.slice(0, ix + 1), eps).slice(0, -1), ...dp(P.slice(ix), eps)];
  }
  function runs(arr){   // tramos seguidos iguales en una lista circular
    const n = arr.length; let st = 0;
    while (st < n && arr[st] === arr[(st - 1 + n) % n]) st++;
    if (st >= n) return [{ s: 0, m: n, v: arr[0] }];
    const out = []; let i = st, cnt = 0;
    while (cnt < n){ const v = arr[i % n]; let m = 0; while (m + cnt < n && arr[(i + m) % n] === v) m++; out.push({ s: i % n, m, v }); i += m; cnt += m; }
    return out;
  }
  // línea corrida al costado (o = metros a la derecha, uno por tramo). Por vértice da [entrada, salida]: iguales si la esquina
  // cierra en punta; si no (tramos casi alineados con distinto corrimiento, o curvas muy cerradas) quedan separados
  function offsetLoop(V, off){
    const n = V.length, out = [];
    const seg = i => { const a = V[i], b = V[(i + 1) % n], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, o = off[i];
      return { ax: a[0] - dz * o, az: a[1] + dx * o, dx, dz, l }; };
    for (let k = 0; k < n; k++){
      const A = seg((k - 1 + n) % n), B = seg(k), cr = A.dx * B.dz - A.dz * B.dx, dot = A.dx * B.dx + A.dz * B.dz;
      let p = null;
      if (Math.abs(cr) > .08){
        const t = ((B.ax - A.ax) * B.dz - (B.az - A.az) * B.dx) / cr;
        p = [A.ax + A.dx * t, A.az + A.dz * t];
        const lim = 3 * Math.max(Math.abs(off[k]), Math.abs(off[(k - 1 + n) % n])) + 3;
        if (hyp(p[0] - V[k][0], p[1] - V[k][1]) > lim) p = null;
      }
      if (p) out.push([p, p]);
      else if (dot > .9 && Math.abs(off[k] - off[(k - 1 + n) % n]) > .3){   // de calle a avenida en una recta: diagonal larga
        const ta = Math.max(A.l / 2, A.l - TAPER), ub = Math.min(B.l / 2, TAPER);
        out.push([[A.ax + A.dx * ta, A.az + A.dz * ta], [B.ax + B.dx * ub, B.az + B.dz * ub]]);
      }
      else out.push([[A.ax + A.dx * A.l, A.az + A.dz * A.l], [B.ax, B.az]]);
    }
    return out;
  }

  // arma la pista sobre r.path (circuito cerrado) y acomoda grilla y aros al carril
  function track(r){
    const P = r.path.map(p => [p[0], p[1]]);
    if (P.length > 2 && hyp(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1) P.pop();
    const S = [];
    for (let i = 0; i < P.length; i++){
      const a = P[i], b = P[(i + 1) % P.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .3) continue;
      S.push(a); for (let d = STEP; d < l - 1; d += STEP) S.push([a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]);
    }
    const n = S.length, W = S.map(p => calles.nearest(p[0], p[1], 16)?.w || 9), div = W.map(w => w >= 15);
    // cruces sueltos no cuentan: una avenida de menos de 40 m es una bocacalle, y al revés
    for (const from of [true, false]) for (const q of runs(div)) if (q.v === from && q.m < 10) for (let j = 0; j < q.m; j++) div[(q.s + j) % n] = !from;
    let RR = runs(div);
    if (RR.length === 1){ const h = n >> 1; RR = [{ s: 0, m: h, v: div[0] }, { s: h, m: n - h, v: div[0] }]; }
    const V = [], off = [];
    for (const q of RR){
      const ws = []; for (let j = 0; j < q.m; j++){ const w = W[(q.s + j) % n]; if ((w >= 15) === q.v) ws.push(w); }
      ws.sort((a, b) => a - b); const w = ws.length ? ws[ws.length >> 1] : (q.v ? 17 : 9);
      const lo = q.v ? 1.6 : -Math.max(4.6, w / 2 + .2), ro = q.v ? Math.max(6.6, w / 2 - .1) : -lo;
      const pts = []; for (let j = 0; j <= q.m; j++) pts.push(S[(q.s + j) % n]);
      const sp = dp(pts, 1.5); for (let j = 0; j < sp.length - 1; j++){ V.push(sp[j]); off.push([lo, ro]); }
    }
    const Lw = offsetLoop(V, off.map(o => o[0])), Rw = offsetLoop(V, off.map(o => o[1]));
    // cortes de la pista: [izquierda, derecha] cada ~4 m (para el asfalto, la grilla y las tribunas)
    const X = [];
    const cut = (l, rr) => X.push({ l, r: rr, m: [(l[0] + rr[0]) / 2, (l[1] + rr[1]) / 2] });
    for (let k = 0; k < V.length; k++){
      const k2 = (k + 1) % V.length, a = [Lw[k][1], Rw[k][1]], b = [Lw[k2][0], Rw[k2][0]];
      if (Lw[k][0] !== Lw[k][1] || Rw[k][0] !== Rw[k][1]) cut(Lw[k][0], Rw[k][0]);
      const len = Math.max(hyp(b[0][0] - a[0][0], b[0][1] - a[0][1]), hyp(b[1][0] - a[1][0], b[1][1] - a[1][1])), m = Math.max(1, Math.ceil(len / STEP));
      for (let j = 0; j < m; j++){ const t = j / m; cut([a[0][0] + (b[0][0] - a[0][0]) * t, a[0][1] + (b[0][1] - a[0][1]) * t], [a[1][0] + (b[1][0] - a[1][0]) * t, a[1][1] + (b[1][1] - a[1][1]) * t]); }
    }
    let s = 0;
    X.forEach((c, i) => { const p = X[(i - 1 + X.length) % X.length]; if (i) s += hyp(c.m[0] - p.m[0], c.m[1] - p.m[1]); c.s = s; c.hw = hyp(c.l[0] - c.r[0], c.l[1] - c.r[1]) / 2;
      const q = X[(i + 1) % X.length], dx = q.m[0] - c.m[0], dz = q.m[1] - c.m[1], dl = hyp(dx, dz) || 1; c.d = [dx / dl, dz / dl]; });
    X.forEach((c, i) => { if (!c.d[0] && !c.d[1]) c.d = X[(i - 1 + X.length) % X.length].d; });
    const total = s + hyp(X[0].m[0] - X[X.length - 1].m[0], X[0].m[1] - X[X.length - 1].m[1]);
    // grilla rápida para buscar el corte más cercano
    const G = new Map(), gk = (x, z) => Math.floor(x / 24) * 65536 + Math.floor(z / 24);
    X.forEach((c, i) => { const k = gk(c.m[0], c.m[1]); if (!G.has(k)) G.set(k, []); G.get(k).push(i); });
    const nearCut = (x, z) => { let best = -1, bd = 1e9; const gx = Math.floor(x / 24), gz = Math.floor(z / 24);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of G.get((gx + i) * 65536 + gz + j) || []){ const d = hyp(X[q].m[0] - x, X[q].m[1] - z); if (d < bd){ bd = d; best = q; } }
      if (best < 0) X.forEach((c, q) => { const d = hyp(c.m[0] - x, c.m[1] - z); if (d < bd){ bd = d; best = q; } });
      return { i: best, d: bd }; };
    const atS = sv => { sv = ((sv % total) + total) % total; let i = 0; while (i < X.length - 1 && X[i + 1].s <= sv) i++; return X[i]; };
    const sOf = (x, z) => X[nearCut(x, z).i].s;
    // aros al medio del carril (en las avenidas, sobre la mano derecha y no arriba del cantero) y más justos al ancho de la pista
    const seen = new Set();
    for (const cp of r.cps){ if (seen.has(cp.p)) continue; seen.add(cp.p); const c = X[nearCut(cp.p[0], cp.p[1]).i]; cp.p[0] = c.m[0]; cp.p[1] = c.m[1]; }
    for (const cp of r.cps){ cp.R = Math.min(cp.R, 4.4); cp.lo = 0; }
    // grilla de largada: de a dos, escalonados, detrás de la línea
    const s0 = sOf(r.start[0], r.start[1]);
    const slot = q => { const row = Math.floor(q / 2), col = q % 2, c = atS(s0 - 8 - row * 7.4 - col * 3.2), lat = Math.min(1.9, c.hw - 1.5) * (col ? 1 : -1), rx = -c.d[1], rz = c.d[0];
      return { x: c.m[0] + rx * lat, z: c.m[1] + rz * lat, h: Math.atan2(c.d[0], c.d[1]), row }; };
    r.slot = slot;
    // paredes: polilíneas cerradas → pedazos de hasta 5 m (los mismos para dibujar y para la física)
    const poly = pairs => { const o = []; for (const [a, b] of pairs){ for (const p of [a, b]) if (!o.length || hyp(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > .05) o.push(p); } return o; };
    const walls = [];
    for (const [pl, side] of [[poly(Lw), -1], [poly(Rw), 1]]){
      let cum = 0;
      for (let i = 0; i < pl.length; i++){
        const a = pl[i], b = pl[(i + 1) % pl.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .05) continue;
        const k = Math.ceil(l / 5);
        for (let j = 0; j < k; j++){
          const x0 = a[0] + (b[0] - a[0]) * j / k, z0 = a[1] + (b[1] - a[1]) * j / k, x1 = a[0] + (b[0] - a[0]) * (j + 1) / k, z1 = a[1] + (b[1] - a[1]) * (j + 1) / k;
          const dx = (x1 - x0), dz = (z1 - z0), pl2 = hyp(dx, dz), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
          walls.push({ x0, z0, x1, z1, x, z, y: yAt(x, z), hl: pl2 / 2 + .12, a: Math.atan2(-dz, dx), u0: cum, side }); cum += pl2;
        }
      }
    }
    // curvas: vértices donde se dobla más de ~25°
    const corners = [];
    for (let k = 0; k < V.length; k++){
      const a = V[(k - 1 + V.length) % V.length], b = V[k], c = V[(k + 1) % V.length];
      const l1 = hyp(b[0] - a[0], b[1] - a[1]), l2 = hyp(c[0] - b[0], c[1] - b[1]); if (l1 < 1 || l2 < 1) continue;
      const d1 = [(b[0] - a[0]) / l1, (b[1] - a[1]) / l1], d2 = [(c[0] - b[0]) / l2, (c[1] - b[1]) / l2];
      const ang = Math.acos(Math.max(-1, Math.min(1, d1[0] * d2[0] + d1[1] * d2[1]))); if (ang < .45) continue;
      const cr = d1[0] * d2[1] - d1[1] * d2[0];   // > 0: dobla a la derecha
      corners.push({ k, d1, d2, l1, l2, ang, inner: cr > 0 ? Rw[k] : Lw[k], outer: cr > 0 ? Lw[k] : Rw[k], inSide: cr > 0 ? 1 : -1 });
    }
    r.gpT = { X, walls, corners, total, s0, atS, nearCut };
  }

  // ---------- texturas ----------
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t; };
  const font = (x, px) => { x.font = `900 ${px}px Arial Black, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; };
  let T = null;
  function textures(){
    if (T) return T;
    T = {};
    T.wall = tex(2048, 128, (x, w, h) => {   // 4 carteles de publicidad + franja de hormigón arriba (para la tapa)
      const ads = [['#38bdf8', '#fff', 'GRAN PRIX'], ['#f4f4f4', '#d62828', 'PEYRANO'], ['#14181f', '#f2c40f', 'FÓRMULA PEYRANO'], ['#d62828', '#fff', 'COMUNA DE PEYRANO']];
      ads.forEach(([bg, fg, t], i) => { x.fillStyle = bg; x.fillRect(i * 512, 0, 512, h); x.fillStyle = fg; font(x, t.length > 12 ? 40 : 58); x.fillText(t, i * 512 + 256, h * .5); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i * 512, 0, 4, h); });
      x.fillStyle = '#a3a7ab'; x.fillRect(0, 0, w, 14); x.fillStyle = '#8b9095'; x.fillRect(0, h - 10, w, 10);
    }, true);
    T.fence = tex(64, 64, (x) => { x.strokeStyle = 'rgba(190,196,204,1)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke(); x.fillStyle = '#6d737a'; x.fillRect(0, 0, 5, 64); }, true);
    T.road = tex(128, 128, (x, w, h) => {
      x.fillStyle = '#2d3034'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++){ const g = 34 + Math.random() * 26 | 0; x.fillStyle = `rgb(${g},${g + 2},${g + 5})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.fillStyle = '#eef0f2'; x.fillRect(6, 0, 4, h); x.fillRect(w - 10, 0, 4, h);   // líneas blancas de los bordes
    }, true);
    T.kerb = tex(64, 16, (x) => { x.fillStyle = '#d62828'; x.fillRect(0, 0, 32, 16); x.fillStyle = '#f4f4f4'; x.fillRect(32, 0, 32, 16); }, true);
    T.check = tex(64, 16, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++){ x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(i * 4, j * 4, 4, 4); } }, true);
    T.box = tex(64, 128, (x) => { x.clearRect(0, 0, 64, 128); x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, 64, 6); x.fillRect(0, 0, 6, 40); x.fillRect(58, 0, 6, 40); });
    T.banner = tex(1024, 128, (x, w, h) => {
      x.fillStyle = '#0f2f57'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++){ x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); x.fillRect(w - 128 + i * 16, j * 16, 16, 16); }
      x.fillStyle = '#fff'; font(x, 62); x.fillText('GRAN PRIX PEYRANENSE', w / 2, h / 2 + 3);
    });
    T.flag = tex(96, 64, (x) => { x.fillStyle = '#74acdf'; x.fillRect(0, 0, 96, 64); x.fillStyle = '#fff'; x.fillRect(0, 21, 96, 22); x.fillStyle = '#f6b40e'; x.beginPath(); x.arc(48, 32, 7, 0, 7); x.fill(); });
    T.chk = tex(96, 64, (x) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++){ x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } });
    return T;
  }

  // ---------- todo lo que se ve (una sola vez, la primera carrera) ----------
  function decorate(r, group){
    if (r.gpBuilt) return; r.gpBuilt = true;
    const t = textures(), { X, walls, corners, s0, atS } = r.gpT;
    const lam = o => new THREE.MeshLambertMaterial(o);
    const geoOf = (pos, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
    const quad = (pos, uv, a, b, c, d, ua, ub, uc, ud) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud); };

    // asfalto de punta a punta
    { const pos = [], uv = [], N = X.length;
      for (let i = 0; i < N; i++){
        const a = X[i], b = X[(i + 1) % N], va = a.s / 9, vb = (i + 1 < N ? b.s : a.s + hyp(b.m[0] - a.m[0], b.m[1] - a.m[1])) / 9;
        const P = p => [p[0], yAt(p[0], p[1]) + .08, p[1]];
        quad(pos, uv, P(a.l), P(a.r), P(b.r), P(b.l), [0, va], [1, va], [1, vb], [0, vb]);
      }
      const m = new THREE.Mesh(geoOf(pos, uv), lam({ map: t.road, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      m.receiveShadow = true; m.frustumCulled = false; group.add(m); }

    // paredes de hormigón con carteles y alambrado arriba
    { const pos = [], uv = [], fp = [], fu = [], h = .3;
      for (const w of walls){
        const dx = w.x1 - w.x0, dz = w.z1 - w.z0, l = hyp(dx, dz) || 1, nx = -dz / l * h, nz = dx / l * h, y0 = yAt(w.x0, w.z0), y1 = yAt(w.x1, w.z1);
        const u0 = w.u0 / 24, u1 = (w.u0 + l) / 24;
        for (const sg of [1, -1]){
          const ax = w.x0 + nx * sg, az = w.z0 + nz * sg, bx = w.x1 + nx * sg, bz = w.z1 + nz * sg;
          quad(pos, uv, [ax, y0 - .3, az], [bx, y1 - .3, bz], [bx, y1 + WALL_H, bz], [ax, y0 + WALL_H, az], [u0, .02], [u1, .02], [u1, .88], [u0, .88]);
        }
        quad(pos, uv, [w.x0 + nx, y0 + WALL_H, w.z0 + nz], [w.x1 + nx, y1 + WALL_H, w.z1 + nz], [w.x1 - nx, y1 + WALL_H, w.z1 - nz], [w.x0 - nx, y0 + WALL_H, w.z0 - nz], [u0, .95], [u1, .95], [u1, .95], [u0, .95]);
        const f0 = w.u0 / 3, f1 = (w.u0 + l) / 3;
        quad(fp, fu, [w.x0, y0 + WALL_H, w.z0], [w.x1, y1 + WALL_H, w.z1], [w.x1, y1 + WALL_H + FENCE_H, w.z1], [w.x0, y0 + WALL_H + FENCE_H, w.z0], [f0, 0], [f1, 0], [f1, FENCE_H / 1.2], [f0, FENCE_H / 1.2]);
      }
      const m = new THREE.Mesh(geoOf(pos, uv), lam({ map: t.wall, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      const f = new THREE.Mesh(geoOf(fp, fu), lam({ map: t.fence, side: THREE.DoubleSide, alphaTest: .45, transparent: false })); f.frustumCulled = false;
      group.add(m, f); }

    // cordones rojos y blancos adentro de cada curva y gomas del lado de afuera
    { const pos = [], uv = [], tires = [];
      for (const c of corners){
        const P = c.inner[0], inw = c.inSide;   // derecha (+1) o izquierda (-1)
        for (const [d, len, back] of [[c.d1, Math.min(16, c.l1 * .45), true], [c.d2, Math.min(16, c.l2 * .45), false]]){
          const rx = -d[1] * -inw, rz = d[0] * -inw;   // hacia adentro de la pista
          const a = back ? [P[0] - d[0] * len, P[1] - d[1] * len] : P, b = back ? P : [P[0] + d[0] * len, P[1] + d[1] * len];
          const k = Math.max(1, Math.ceil(len / 2));
          for (let j = 0; j < k; j++){
            const p0 = [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k], p1 = [a[0] + (b[0] - a[0]) * (j + 1) / k, a[1] + (b[1] - a[1]) * (j + 1) / k];
            const Y = (p, o) => [p[0] + rx * o, yAt(p[0], p[1]) + .1, p[1] + rz * o];
            quad(pos, uv, Y(p0, .3), Y(p1, .3), Y(p1, 1.35), Y(p0, 1.35), [j * 2 / 4, 0], [(j + 1) * 2 / 4, 0], [(j + 1) * 2 / 4, 1], [j * 2 / 4, 1]);
          }
        }
        const O = c.outer[0], ow = -c.inSide;
        for (const [d, len, back] of [[c.d1, Math.min(14, c.l1 * .4), true], [c.d2, Math.min(14, c.l2 * .4), false]]){
          const rx = -d[1] * -ow, rz = d[0] * -ow;
          for (let s = 0; s <= len; s += .75){ const p = back ? [O[0] - d[0] * s, O[1] - d[1] * s] : [O[0] + d[0] * s, O[1] + d[1] * s]; tires.push([p[0] + rx * .62, p[1] + rz * .62]); }
        }
      }
      if (pos.length){ const m = new THREE.Mesh(geoOf(pos, uv), lam({ map: t.kerb, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); m.frustumCulled = false; group.add(m); }
      if (tires.length){
        const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.36, .36, .78, 10), lam({ color: 0xffffff }), tires.length), o = new THREE.Object3D(), col = new THREE.Color();
        tires.forEach((p, i) => { o.position.set(p[0], yAt(p[0], p[1]) + .39, p[1]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(i % 5 === 0 ? 0xd62828 : i % 5 === 3 ? 0xf4f4f4 : 0x1b1d20)); });
        im.frustumCulled = false; group.add(im);
      }
    }

    // largada: bandera a cuadros en el piso, cajones de la grilla y pórtico con el cartel
    { const c = atS(s0), y = yAt(c.m[0], c.m[1]);
      const line = new THREE.Mesh(new THREE.PlaneGeometry(c.hw * 2 - .6, 1.6).rotateX(-Math.PI / 2), lam({ map: t.check, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
      t.check.repeat.set(Math.max(1, Math.round((c.hw * 2) / 4)), 1);
      line.position.set(c.m[0], y + .1, c.m[1]); line.rotation.y = Math.atan2(c.d[0], c.d[1]); group.add(line);
      const boxM = lam({ map: t.box, transparent: true, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), boxG = new THREE.PlaneGeometry(2.3, 4.6).rotateX(-Math.PI / 2);
      for (let q = 0; q < 12; q++){ const sl = r.slot(q), b = new THREE.Mesh(boxG, boxM); b.position.set(sl.x + Math.sin(sl.h) * .4, yAt(sl.x, sl.z) + .1, sl.z + Math.cos(sl.h) * .4); b.rotation.y = sl.h + Math.PI; group.add(b); }
      // pórtico unos metros adelante de la línea
      const g = atS(s0 + 14), gy = yAt(g.m[0], g.m[1]), wd = g.hw * 2 + 1.6, H = 6.4;
      const P = new THREE.Group(); P.position.set(g.m[0], gy, g.m[1]); P.rotation.y = Math.atan2(g.d[0], g.d[1]);
      const steel = lam({ color: 0x2b2f36 });
      for (const sx of [-wd / 2, wd / 2]){ const col = new THREE.Mesh(new THREE.BoxGeometry(.5, H + .9, .5), steel); col.position.set(sx, (H + .9) / 2, 0); col.castShadow = true; P.add(col); }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(wd + .5, 1.5, .45), steel); beam.position.y = H; P.add(beam);
      const bm = lam({ map: t.banner });
      for (const sz of [-1, 1]){ const b = new THREE.Mesh(new THREE.PlaneGeometry(wd - .2, 1.3), bm); b.position.set(0, H, sz * .24); if (sz < 0) b.rotation.y = Math.PI; P.add(b); }
      group.add(P);
    }

    // tribunas con público: donde haya lugar afuera de las paredes (la primera, cerca de la largada)
    { const stands = [], step = 6, isFree = (x, z) => { if (solid(x, z)) return false; const q = r.gpT.nearCut(x, z); return q.d > X[q.i].hw + 1.4; };
      const tryAt = c => {
        if (stands.some(s => Math.abs(s.s - c.s) < 170)) return false;
        for (const side of [1, -1]){
          const ox = -c.d[1] * side, oz = c.d[0] * side, base = side > 0 ? c.r : c.l, bx = base[0] + ox * 1.8, bz = base[1] + oz * 1.8;
          let ok = true;
          for (const a of [-12, -6, 0, 6, 12]) { for (const b of [.4, 4, 8.4]) if (!isFree(bx + c.d[0] * a + ox * b, bz + c.d[1] * a + oz * b)){ ok = false; break; } if (!ok) break; }
          if (ok){ stands.push({ s: c.s, x: bx, z: bz, ox, oz, d: c.d }); return true; }
        }
        return false;
      };
      for (const c of X) if (Math.abs(c.s - s0) < 260 && stands.length < 2) tryAt(c);
      for (let i = 0; i < X.length && stands.length < 14; i += step) tryAt(X[i]);
      if (stands.length){
        const steps = lam({ color: 0x8d949b }), roofM = lam({ color: 0x1d63dc }), postM = lam({ color: 0x3a3f46 });
        const crowd = [], flags = [];
        for (const s of stands){
          const g = new THREE.Group(), y = yAt(s.x, s.z); g.position.set(s.x, y, s.z); g.rotation.y = Math.atan2(s.ox, s.oz);
          for (let i = 0; i < 6; i++){ const h = .5 + i * .55, b = new THREE.Mesh(new THREE.BoxGeometry(24, h, 1.25), steps); b.position.set(0, h / 2, .65 + i * 1.25); b.castShadow = b.receiveShadow = true; g.add(b);
            for (let k = 0; k < 30; k++) crowd.push({ g, x: -11.6 + k * .8 + (Math.random() - .5) * .2, y: h + .38, z: .55 + i * 1.25, skip: Math.random() < .14 }); }
          for (const px of [-11.8, 0, 11.8]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.25, 6.6, .25), postM); p.position.set(px, 3.3, 8.2); g.add(p); }
          const roof = new THREE.Mesh(new THREE.BoxGeometry(25, .2, 8.6), roofM); roof.position.set(0, 6.6, 4.1); roof.rotation.x = -.08; roof.castShadow = true; g.add(roof);
          const ban = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.1), lam({ map: t.banner, side: THREE.DoubleSide })); ban.position.set(0, 7.2, .02); g.add(ban);
          for (const px of [-12.4, 12.4]) flags.push({ g, x: px });
          group.add(g);
        }
        const people = crowd.filter(p => !p.skip), im = new THREE.InstancedMesh(new THREE.BoxGeometry(.46, .76, .36), lam({ color: 0xffffff }), people.length), o = new THREE.Object3D(), col = new THREE.Color(), v = new THREE.Vector3();
        const pal = [0x74acdf, 0xffffff, 0xd62828, 0xf2c40f, 0x1d63dc, 0x2e9a55, 0x111111, 0xf76b1c, 0xec4899, 0x74acdf];
        people.forEach((p, i) => { p.g.updateMatrixWorld(true); v.set(p.x, p.y, p.z).applyMatrix4(p.g.matrixWorld); o.position.copy(v); o.rotation.y = p.g.rotation.y; o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(pal[(Math.random() * pal.length) | 0])); });
        im.frustumCulled = false; group.add(im);
        const pole = new THREE.CylinderGeometry(.05, .06, 9, 6).translate(0, 4.5, 0), poleM = lam({ color: 0xd8dde3 }), flagG = new THREE.PlaneGeometry(1.8, 1.2).translate(.9, 0, 0);
        flags.forEach((f, i) => { const p = new THREE.Mesh(pole, poleM); p.position.set(f.x, 0, 8.4); f.g.add(p); const fl = new THREE.Mesh(flagG, lam({ map: i % 2 ? t.chk : t.flag, side: THREE.DoubleSide })); fl.position.set(f.x, 8.3, 8.4); f.g.add(fl); });
      }
    }
  }
  return { track, decorate };
}
