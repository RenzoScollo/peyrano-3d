// Gran Prix Peyranense: circuito callejero de Fórmula 1 armado con un código del creador de carreras.
// Arriba del recorrido se arma una pista que SOLO existe durante la carrera (para el que corre), pensada como un circuito
// urbano de verdad metido en el pueblo:
//  · en el pueblo las barreras van contra el cordón (las veredas, las casas y los árboles quedan a la vista, con gente
//    mirando desde la vereda) y en las esquinas la calle que sigue derecho queda abierta como escapatoria con gomas al fondo
//  · en la avenida se usa TODA la calzada: las dos manos, con el cantero en el medio como isla
//  · en el campo el guardarraíl va más atrás (pasto a los costados) y en las curvas hay trampas de arena que frenan
//  · cordones rojos y blancos en el vértice y a la salida de cada curva, carteles de frenado (150 / 100 / 50 m),
//    tribunas donde hay lugar, pórtico de largada, grilla pintada y bandera a cuadros
export const GPP_CODE = 'PEY1-AR9+IIGB++9PowAAADcAAAH0BQAA+iUFAAD6VgUAAPaHBQAA8rgFAADu6QUAAOsaBQAA50sF++fhRAX+8twUBf+s1yAF++zSzQUB385GBQIQx1gFAgi82AUB+7IaBQH2px8FAe-eaQUB7Jr+BQKJl1kFBZiaRwUI+J6GBQ8qpkQFFe-uvgUbYLWOBR9wuhgFJEG9sQUoj7+YBS09wXYFL9XCPwUspcTfBSmZx2AFJRTLGAUiVM1bBSGO0GoFINTTkAUfC9XkBRxH2UoFGdncRgUVJuILBRMc5IsFEQzm+wUOw-dLBQxs50sFB57nSwUHnusaBQee7ukFB57yuAULbfK4BQtt9ocFC236VgULbf4lBQee+iUFB54FwwUAAAXDBfM0';

const STEP = 4;          // metros entre muestras del recorrido
const WALL_H = 1.15;     // alto de la pared de hormigón (pueblo)
const FENCE_H = 2.4;     // alambrado arriba de la pared, solo cerca de la largada y las tribunas
const TAPER = 30;        // metros para pasar de calle a avenida (las paredes se corren de a poco)
const MEDIAN = 1.6;      // medio ancho del cantero de la avenida (no se asfalta)
const SAND_DRAG = 1.1;   // freno de la arena (fracción de la velocidad por segundo)
const GRASS_DRAG = .25;  // freno del pasto
const hyp = Math.hypot;
const inTown = (x, z) => Math.abs(x) <= 505 && z > -650 && z < 650;

export function createGranPrix({ THREE, calles, solid, reliefY }) {
  const yAt = (x, z) => reliefY(x, z);

  // ---------- geometría ----------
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
      else if (dot > .9 && Math.abs(off[k] - off[(k - 1 + n) % n]) > .3){   // cambia el ancho en una recta: diagonal larga
        const ta = Math.max(A.l / 2, A.l - TAPER), ub = Math.min(B.l / 2, TAPER);
        out.push([[A.ax + A.dx * ta, A.az + A.dz * ta], [B.ax + B.dx * ub, B.az + B.dz * ub]]);
      }
      else out.push([[A.ax + A.dx * A.l, A.az + A.dz * A.l], [B.ax, B.az]]);
    }
    return out;
  }
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // arma la pista sobre r.path (circuito cerrado) y acomoda grilla y aros
  function track(r){
    const P = r.path.map(p => [p[0], p[1]]);
    if (P.length > 2 && hyp(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1) P.pop();
    const S = [];
    for (let i = 0; i < P.length; i++){
      const a = P[i], b = P[(i + 1) % P.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .3) continue;
      S.push(a); for (let d = STEP; d < l - 1; d += STEP) S.push(lerp2(a, b, d / l));
    }
    const n = S.length, W = S.map(p => calles.nearest(p[0], p[1], 16)?.w || 9);
    // tipo de tramo: D = avenida con cantero, T = calle del pueblo, C = campo
    const kind = S.map((p, i) => W[i] >= 15 ? 'D' : inTown(p[0], p[1]) ? 'T' : 'C');
    for (let it = 0; it < 6; it++){   // cruces sueltos no cuentan (una avenida de menos de 40 m es una bocacalle)
      const R0 = runs(kind); if (R0.length < 2) break; let ch = false;
      R0.forEach((q, j) => { if (q.m < 10){ const pv = R0[(j - 1 + R0.length) % R0.length].v; for (let t = 0; t < q.m; t++) kind[(q.s + t) % n] = pv; ch = true; } });
      if (!ch) break;
    }
    let RR = runs(kind);
    if (RR.length === 1){ const h = n >> 1; RR = [{ s: 0, m: h, v: kind[0] }, { s: h, m: n - h, v: kind[0] }]; }
    // en el campo el guardarraíl se aleja hasta donde no haya árboles, casas ni alambrados
    const setback = (q, sg, hw) => {
      const pts = []; for (let j = 0; j < q.m; j += 2){ const a = S[(q.s + j) % n], b = S[(q.s + j + 1) % n], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; pts.push([a, [-(b[1] - a[1]) / l * sg, (b[0] - a[0]) / l * sg]]); }
      for (const s of [10, 7, 4, 2]){
        let bad = 0;
        for (const [a, o] of pts) if ([hw + 1.2, hw + s * .5 + .6, hw + s + .4].some(d => solid(a[0] + o[0] * d, a[1] + o[1] * d))) bad++;
        if (bad <= Math.max(1, pts.length * .04)) return s;
      }
      return 0;
    };
    const V = [], off = [];
    for (const q of RR){
      const ws = []; for (let j = 0; j < q.m; j++){ const w = W[(q.s + j) % n]; if ((w >= 15) === (q.v === 'D')) ws.push(w); }
      ws.sort((a, b) => a - b); const w = ws.length ? ws[ws.length >> 1] : (q.v === 'D' ? 18 : 9);
      const hw = Math.max(4.4, w / 2 + .2), sl = q.v === 'C' ? setback(q, -1, hw) : 0, sr = q.v === 'C' ? setback(q, 1, hw) : 0;
      const pts = []; for (let j = 0; j <= q.m; j++) pts.push(S[(q.s + j) % n]);
      const sp = dp(pts, 1.5); for (let j = 0; j < sp.length - 1; j++){ V.push(sp[j]); off.push({ hw, sl, sr, k: q.v }); }
    }
    const Le = offsetLoop(V, off.map(o => -o.hw)), Re = offsetLoop(V, off.map(o => o.hw));
    const Lw = offsetLoop(V, off.map(o => -o.hw - o.sl)), Rw = offsetLoop(V, off.map(o => o.hw + o.sr));
    // cortes cada ~4 m: bordes del asfalto (l, r) y líneas de barrera (lw, rw)
    const X = [];
    for (let k = 0; k < V.length; k++){
      const k2 = (k + 1) % V.length, o = off[k];
      if (Le[k][0] !== Le[k][1] || Re[k][0] !== Re[k][1] || Lw[k][0] !== Lw[k][1] || Rw[k][0] !== Rw[k][1]){ const op = off[(k - 1 + V.length) % V.length]; X.push({ l: Le[k][0], r: Re[k][0], lw: Lw[k][0], rw: Rw[k][0], k: op.k }); }
      const A = [Le[k][1], Re[k][1], Lw[k][1], Rw[k][1]], B = [Le[k2][0], Re[k2][0], Lw[k2][0], Rw[k2][0]];
      const len = Math.max(...A.map((a, i) => hyp(B[i][0] - a[0], B[i][1] - a[1]))), m = Math.max(1, Math.ceil(len / STEP));
      for (let j = 0; j < m; j++){ const t = j / m; X.push({ l: lerp2(A[0], B[0], t), r: lerp2(A[1], B[1], t), lw: lerp2(A[2], B[2], t), rw: lerp2(A[3], B[3], t), k: o.k }); }
    }
    let s = 0;
    X.forEach((c, i) => { c.m = [(c.l[0] + c.r[0]) / 2, (c.l[1] + c.r[1]) / 2]; c.hw = hyp(c.l[0] - c.r[0], c.l[1] - c.r[1]) / 2; c.div = c.k === 'D'; });
    X.forEach((c, i) => { const p = X[(i - 1 + X.length) % X.length]; if (i) s += hyp(c.m[0] - p.m[0], c.m[1] - p.m[1]); c.s = s;
      const q = X[(i + 1) % X.length], dx = q.m[0] - c.m[0], dz = q.m[1] - c.m[1], dl = hyp(dx, dz); c.d = dl > 1e-3 ? [dx / dl, dz / dl] : null; });
    X.forEach((c, i) => { if (!c.d){ let j = i; do { j = (j - 1 + X.length) % X.length; } while (!X[j].d && j !== i); c.d = X[j].d || [0, 1]; } });
    const total = s + hyp(X[0].m[0] - X[X.length - 1].m[0], X[0].m[1] - X[X.length - 1].m[1]);
    const G = new Map();
    X.forEach((c, i) => { const k = Math.floor(c.m[0] / 24) * 65536 + Math.floor(c.m[1] / 24); if (!G.has(k)) G.set(k, []); G.get(k).push(i); });
    const nearCut = (x, z) => { let best = -1, bd = 1e9; const gx = Math.floor(x / 24), gz = Math.floor(z / 24);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of G.get((gx + i) * 65536 + gz + j) || []){ const d = hyp(X[q].m[0] - x, X[q].m[1] - z); if (d < bd){ bd = d; best = q; } }
      if (best < 0) X.forEach((c, q) => { const d = hyp(c.m[0] - x, c.m[1] - z); if (d < bd){ bd = d; best = q; } });
      return { i: best, d: bd }; };
    const atS = sv => { sv = ((sv % total) + total) % total; let i = 0; while (i < X.length - 1 && X[i + 1].s <= sv) i++; return X[i]; };
    const sOf = (x, z) => X[nearCut(x, z).i].s;
    // aros al medio de la pista, del ancho de toda la calzada (en la avenida toman las dos manos); al volver con R, a la mano derecha
    // (los aros de cada vuelta comparten el mismo punto: se calcula una vez por punto y se copia a todas las vueltas)
    const fit = new Map();
    for (const cp of r.cps){
      let f = fit.get(cp.p);
      if (!f){ const c = X[nearCut(cp.p[0], cp.p[1]).i]; f = { R: Math.max(4.4, c.hw - .2), lo: c.div ? 5 : 0 }; cp.p[0] = c.m[0]; cp.p[1] = c.m[1]; fit.set(cp.p, f); }
      cp.R = f.R; cp.lo = f.lo;
    }
    // grilla de largada: de a dos, escalonados (en la avenida, uno por mano)
    const s0 = sOf(r.start[0], r.start[1]);
    r.slot = q => { const row = Math.floor(q / 2), col = q % 2, c = atS(s0 - 8 - row * 7.4 - col * 3.2), lat = (c.div ? 5 : Math.min(1.9, c.hw - 1.5)) * (col ? 1 : -1), rx = -c.d[1], rz = c.d[0];
      return { x: c.m[0] + rx * lat, z: c.m[1] + rz * lat, h: Math.atan2(c.d[0], c.d[1]), row }; };

    // curvas: vértices donde se dobla más de ~25°
    const corners = [];
    for (let k = 0; k < V.length; k++){
      const a = V[(k - 1 + V.length) % V.length], b = V[k], c = V[(k + 1) % V.length];
      const l1 = hyp(b[0] - a[0], b[1] - a[1]), l2 = hyp(c[0] - b[0], c[1] - b[1]); if (l1 < 1 || l2 < 1) continue;
      const d1 = [(b[0] - a[0]) / l1, (b[1] - a[1]) / l1], d2 = [(c[0] - b[0]) / l2, (c[1] - b[1]) / l2];
      const ang = Math.acos(Math.max(-1, Math.min(1, d1[0] * d2[0] + d1[1] * d2[1]))); if (ang < .45) continue;
      const rt = d1[0] * d2[1] - d1[1] * d2[0] > 0;   // dobla a la derecha
      const oa = off[(k - 1 + V.length) % V.length], ob = off[k];
      corners.push({ k, V: b, d1, d2, l1, l2, ang, inSide: rt ? 1 : -1, inEdge: (rt ? Re : Le)[k], outEdge: (rt ? Le : Re)[k], outWall: (rt ? Lw : Rw)[k],
        hwA: oa.hw, hwB: ob.hw, kA: oa.k, kB: ob.k, outSet: rt ? Math.min(oa.sl, ob.sl) : Math.min(oa.sr, ob.sr), s: sOf(b[0], b[1]) });
    }
    // corners muy pegados (chicanas): cuentan como uno para los carteles
    // ---------- barreras ----------
    const poly = pairs => { const o = []; for (const [a, b] of pairs) for (const p of [a, b]) if (!o.length || hyp(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > .05) o.push(p); return o; };
    let walls = [];
    const addWall = (a, b, side, type) => {
      const l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .05) return;
      const k = Math.ceil(l / 5);
      for (let j = 0; j < k; j++){
        const [x0, z0] = lerp2(a, b, j / k), [x1, z1] = lerp2(a, b, (j + 1) / k), dx = x1 - x0, dz = z1 - z0, pl = hyp(dx, dz), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
        walls.push({ x0, z0, x1, z1, x, z, y: yAt(x, z), hl: pl / 2 + .12, a: Math.atan2(-dz, dx), side, type: type || (inTown(x, z) ? 'wall' : 'rail') });
      }
    };
    for (const [pl, side] of [[poly(Lw), -1], [poly(Rw), 1]]) for (let i = 0; i < pl.length; i++) addWall(pl[i], pl[(i + 1) % pl.length], side);
    // escapatorias en las esquinas del pueblo: la calle que sigue derecho queda abierta ~30 m, con gomas al fondo
    const escapes = [];
    for (const c of corners){
      if (c.kA === 'C' || c.kB === 'C' || c.ang < 1.2 || c.ang > 1.95) continue;
      const nOut = [c.d1[1] * c.inSide, -c.d1[0] * c.inSide];   // hacia afuera de la curva (perpendicular al tramo de llegada)
      const ahead = s => [c.V[0] + c.d1[0] * s, c.V[1] + c.d1[1] * s];
      const st = calles.nearest(...ahead(c.hwB + 10), 3);
      if (!st) continue;
      const sd = [st.s.b[0] - st.s.a[0], st.s.b[1] - st.s.a[1]], sl = hyp(sd[0], sd[1]) || 1;
      if (Math.abs((sd[0] * c.d1[0] + sd[1] * c.d1[1]) / sl) < .9) continue;
      let E = 0;
      for (let s2 = c.hwB + 2; s2 <= c.hwB + 32; s2 += 3){
        const p = ahead(s2), q = nearCut(p[0], p[1]);
        if (solid(p[0], p[1]) || solid(p[0] + nOut[0] * (c.hwA - 1), p[1] + nOut[1] * (c.hwA - 1)) || solid(p[0] - nOut[0] * (c.hwA - 1), p[1] - nOut[1] * (c.hwA - 1)) || (q.d < X[q.i].hw + 3 && Math.abs(X[q.i].s - c.s) > 60)) break;
        E = s2 - c.hwB;
      }
      if (E < 14) continue;
      const O = c.outWall[0], P1 = [c.V[0] - nOut[0] * c.hwA + c.d1[0] * c.hwB, c.V[1] - nOut[1] * c.hwA + c.d1[1] * c.hwB];
      // se saca la barrera de la boca de la escapatoria
      const mx = P1[0] - O[0], mz = P1[1] - O[1], ml = hyp(mx, mz) || 1;
      walls = walls.filter(w => { const t = ((w.x - O[0]) * mx + (w.z - O[1]) * mz) / (ml * ml), d = Math.abs((w.x - O[0]) * mz - (w.z - O[1]) * mx) / ml; return !(t > .02 && t < .98 && d < .9); });
      const O2 = [O[0] + c.d1[0] * E, O[1] + c.d1[1] * E], P2 = [P1[0] + c.d1[0] * E, P1[1] + c.d1[1] * E];
      addWall(O, O2, -c.inSide); addWall(P1, P2, c.inSide); addWall(O2, P2, 0, 'tires');
      escapes.push({ a: O, b: P1, c: P2, d: O2 });
    }
    // seguridad: ninguna barrera adentro del asfalto (curvas muy cerradas con el guardarraíl lejos)
    walls = walls.filter(w => { const q = nearCut(w.x, w.z); return q.d > X[q.i].hw - .35; });
    for (const w of walls) w.s = sOf(w.x, w.z);
    // trampas de arena del lado de afuera de las curvas del campo (donde el guardarraíl quedó lejos)
    const sand = [];
    for (const c of corners){
      if (c.outSet < 3) continue;
      const reach = Math.min(45, 14 + c.ang * 18);
      let i0 = nearCut(c.V[0], c.V[1]).i;
      for (let j = -Math.ceil(reach / STEP); j < Math.ceil(reach / STEP * 1.3); j++){
        const a = X[(i0 + j + X.length * 4) % X.length], b = X[(i0 + j + 1 + X.length * 4) % X.length];
        const side = c.inSide > 0 ? 'l' : 'r', ws = side + 'w';
        const ea = lerp2(a[side], a[ws], .08), eb = lerp2(b[side], b[ws], .08), wa = lerp2(a[side], a[ws], .9), wb = lerp2(b[side], b[ws], .9);
        if (hyp(a[ws][0] - a[side][0], a[ws][1] - a[side][1]) < 2.5) continue;
        sand.push([ea, eb, wb, wa]);
      }
    }
    const SG = new Map();
    sand.forEach((q, i) => { const xs = q.map(p => p[0]), zs = q.map(p => p[1]);
      for (let gx = Math.floor(Math.min(...xs) / 16); gx <= Math.floor(Math.max(...xs) / 16); gx++) for (let gz = Math.floor(Math.min(...zs) / 16); gz <= Math.floor(Math.max(...zs) / 16); gz++){ const k = gx * 65536 + gz; if (!SG.has(k)) SG.set(k, []); SG.get(k).push(i); } });
    const inTri = (x, z, a, b, c) => { const s1 = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]), s2 = (c[0] - b[0]) * (z - b[1]) - (c[1] - b[1]) * (x - b[0]), s3 = (a[0] - c[0]) * (z - c[1]) - (a[1] - c[1]) * (x - c[0]); return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0); };
    const sandAt = (x, z) => { for (const i of SG.get(Math.floor(x / 16) * 65536 + Math.floor(z / 16)) || []){ const q = sand[i]; if (inTri(x, z, q[0], q[1], q[2]) || inTri(x, z, q[0], q[2], q[3])) return true; } return false; };
    r.gpT = { X, walls, corners, escapes, sand, sandAt, total, s0, atS, nearCut };
  }

  // la arena y el pasto frenan (se llama en cada cuadro de la carrera con el auto propio)
  function surface(r, c, dt){
    const b = c.chassis; if (!b || !r.gpT) return '';
    const x = b.position.x, z = b.position.z, q = r.gpT.nearCut(x, z), cut = r.gpT.X[q.i];
    if (q.d < cut.hw + .4 || inTown(x, z)) return 'asfalto';   // en el pueblo, afuera del asfalto solo hay escapatorias
    const sand = r.gpT.sandAt(x, z), f = Math.max(0, 1 - (sand ? SAND_DRAG : GRASS_DRAG) * dt);
    b.velocity.x *= f; b.velocity.z *= f;
    if (sand && Math.hypot(b.velocity.x, b.velocity.z) > 4) b.angularVelocity.x += (Math.random() - .5) * 2.4 * dt;
    return sand ? 'arena' : 'pasto';
  }

  // ---------- texturas ----------
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t; };
  const font = (x, px) => { x.font = `900 ${px}px Arial Black, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; };
  const noise = (x, w, h, n, base, amp) => { for (let i = 0; i < n; i++){ const g = base + Math.random() * amp | 0; x.fillStyle = `rgb(${g},${g - 4},${g - 14})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
  let T = null;
  function textures(){
    if (T) return T;
    T = {};
    T.wall = tex(2048, 128, (x, w, h) => {   // carteles de publicidad del pueblo + franja de hormigón arriba (para la tapa)
      const ads = [['#38bdf8', '#fff', 'GRAN PRIX'], ['#f4f4f4', '#d62828', 'PEYRANO'], ['#14181f', '#f2c40f', 'FÓRMULA PEYRANO'], ['#2e9a55', '#fff', 'CLUB RIVADAVIA'], ['#d62828', '#fff', 'COMUNA DE PEYRANO'], ['#f2c40f', '#14181f', 'ESTACIÓN PEYRANO'], ['#f4f4f4', '#1d63dc', 'AV. CENTENARIO'], ['#1d63dc', '#fff', 'GRAN PRIX']];
      ads.forEach(([bg, fg, t], i) => { x.fillStyle = bg; x.fillRect(i * 256, 0, 256, h); x.fillStyle = fg; font(x, t.length > 12 ? 24 : t.length > 8 ? 30 : 38); x.fillText(t, i * 256 + 128, h * .52); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(i * 256, 0, 3, h); });
      x.fillStyle = '#a3a7ab'; x.fillRect(0, 0, w, 14); x.fillStyle = '#8b9095'; x.fillRect(0, h - 10, w, 10);
    }, true);
    T.fence = tex(64, 64, (x) => { x.strokeStyle = 'rgba(190,196,204,1)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke(); x.fillStyle = '#6d737a'; x.fillRect(0, 0, 5, 64); }, true);
    T.road = tex(128, 128, (x, w, h) => {
      x.fillStyle = '#2d3034'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++){ const g = 34 + Math.random() * 26 | 0; x.fillStyle = `rgb(${g},${g + 2},${g + 5})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.fillStyle = '#eef0f2'; x.fillRect(5, 0, 4, h); x.fillRect(w - 9, 0, 4, h);   // líneas blancas de los bordes
    }, true);
    T.sand = tex(128, 128, (x, w, h) => { x.fillStyle = '#c9ad7a'; x.fillRect(0, 0, w, h); noise(x, w, h, 1400, 150, 70); }, true);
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
    T.brake = [150, 100, 50].map(v => tex(64, 96, (x, w, h) => { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#111'; font(x, v > 99 ? 26 : 34); x.fillText(String(v), w / 2, h / 2); }));
    return T;
  }

  // ---------- todo lo que se ve (una sola vez, la primera carrera) ----------
  function decorate(r, group){
    if (r.gpBuilt) return; r.gpBuilt = true;
    const t = textures(), { X, walls, corners, escapes, sand, s0, atS, nearCut, total } = r.gpT;
    const lam = o => new THREE.MeshLambertMaterial(o);
    const geoOf = (pos, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
    const quad = (pos, uv, a, b, c, d, ua, ub, uc, ud) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(...ua, ...ub, ...uc, ...ua, ...uc, ...ud); };
    const G3 = (p, dy) => [p[0], yAt(p[0], p[1]) + dy, p[1]];
    const flat = (pos, uv, mat, po) => { if (!pos.length) return; const m = new THREE.Mesh(geoOf(pos, uv), lam({ ...mat, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: po, polygonOffsetUnits: po * 2 })); m.receiveShadow = true; m.frustumCulled = false; group.add(m); };
    const nearStart = s => { const d = Math.abs(s - s0); return Math.min(d, total - d) < 220; };

    // asfalto de punta a punta (en la avenida, las dos manos sin tapar el cantero) y el de las escapatorias
    { const pos = [], uv = [], N = X.length;
      for (let i = 0; i < N; i++){
        const a = X[i], b = X[(i + 1) % N], va = a.s / 9, vb = (i + 1 < N ? b.s : a.s + hyp(b.m[0] - a.m[0], b.m[1] - a.m[1])) / 9;
        if (a.div && b.div){
          const cut = (c, sg) => { const ux = (c.r[0] - c.l[0]) / (2 * c.hw), uz = (c.r[1] - c.l[1]) / (2 * c.hw); return [c.m[0] + ux * MEDIAN * sg, c.m[1] + uz * MEDIAN * sg]; };
          quad(pos, uv, G3(a.l, .08), G3(cut(a, -1), .08), G3(cut(b, -1), .08), G3(b.l, .08), [0, va], [.47, va], [.47, vb], [0, vb]);
          quad(pos, uv, G3(cut(a, 1), .08), G3(a.r, .08), G3(b.r, .08), G3(cut(b, 1), .08), [.53, va], [1, va], [1, vb], [.53, vb]);
        } else quad(pos, uv, G3(a.l, .08), G3(a.r, .08), G3(b.r, .08), G3(b.l, .08), [0, va], [1, va], [1, vb], [0, vb]);
      }
      for (const e of escapes) quad(pos, uv, G3(e.a, .08), G3(e.b, .08), G3(e.c, .08), G3(e.d, .08), [.3, 0], [.7, 0], [.7, 3], [.3, 3]);
      flat(pos, uv, { map: t.road }, -2); }

    // arena
    { const pos = [], uv = [];
      for (const q of sand) quad(pos, uv, ...q.map(p => G3(p, .1)), ...q.map(p => [p[0] / 6, p[1] / 6]));
      flat(pos, uv, { map: t.sand }, -3); }

    // barreras: hormigón con publicidad en el pueblo, guardarraíl en el campo, gomas al fondo de las escapatorias
    { const pos = [], uv = [], fp = [], fu = [], rp = [], ru = [], posts = [], tires = [], h = .3;
      const cum = { '-1': 0, '1': 0, '0': 0 };
      for (const w of walls){
        const dx = w.x1 - w.x0, dz = w.z1 - w.z0, l = hyp(dx, dz) || 1, y0 = yAt(w.x0, w.z0), y1 = yAt(w.x1, w.z1);
        if (w.type === 'tires'){ for (let s = 0; s < l; s += .75) tires.push([w.x0 + dx * s / l, w.z0 + dz * s / l, 2]); continue; }
        const u = cum[w.side] = (cum[w.side] || 0) + l;
        if (w.type === 'rail'){
          const nx = -dz / l * .08, nz = dx / l * .08;
          for (const sg of [1, -1]) quad(rp, ru, [w.x0 + nx * sg, y0 + .42, w.z0 + nz * sg], [w.x1 + nx * sg, y1 + .42, w.z1 + nz * sg], [w.x1 + nx * sg, y1 + .78, w.z1 + nz * sg], [w.x0 + nx * sg, y0 + .78, w.z0 + nz * sg], [0, 0], [1, 0], [1, 1], [0, 1]);
          posts.push([w.x0, w.z0]);
          continue;
        }
        const nx = -dz / l * h, nz = dx / l * h, u0 = (u - l) / 16, u1 = u / 16;
        for (const sg of [1, -1]){
          const ax = w.x0 + nx * sg, az = w.z0 + nz * sg, bx = w.x1 + nx * sg, bz = w.z1 + nz * sg;
          quad(pos, uv, [ax, y0 - .3, az], [bx, y1 - .3, bz], [bx, y1 + WALL_H, bz], [ax, y0 + WALL_H, az], [u0, .02], [u1, .02], [u1, .88], [u0, .88]);
        }
        quad(pos, uv, [w.x0 + nx, y0 + WALL_H, w.z0 + nz], [w.x1 + nx, y1 + WALL_H, w.z1 + nz], [w.x1 - nx, y1 + WALL_H, w.z1 - nz], [w.x0 - nx, y0 + WALL_H, w.z0 - nz], [u0, .95], [u1, .95], [u1, .95], [u0, .95]);
        if (nearStart(w.s)){ const f0 = (u - l) / 3, f1 = u / 3;
          quad(fp, fu, [w.x0, y0 + WALL_H, w.z0], [w.x1, y1 + WALL_H, w.z1], [w.x1, y1 + WALL_H + FENCE_H, w.z1], [w.x0, y0 + WALL_H + FENCE_H, w.z0], [f0, 0], [f1, 0], [f1, FENCE_H / 1.2], [f0, FENCE_H / 1.2]); }
      }
      if (pos.length){ const m = new THREE.Mesh(geoOf(pos, uv), lam({ map: t.wall, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
      if (fp.length){ const f = new THREE.Mesh(geoOf(fp, fu), lam({ map: t.fence, side: THREE.DoubleSide, alphaTest: .45 })); f.frustumCulled = false; group.add(f); }
      if (rp.length){ const m = new THREE.Mesh(geoOf(rp, ru), new THREE.MeshStandardMaterial({ color: 0xc9cfd6, metalness: .7, roughness: .35, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; group.add(m); }
      if (posts.length){ const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .9, .12).translate(0, .45, 0), lam({ color: 0x8d949b }), posts.length), o = new THREE.Object3D();
        posts.forEach((p, i) => { o.position.set(p[0], yAt(p[0], p[1]), p[1]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; group.add(im); }
      // gomas: delante de la barrera de afuera en cada curva
      for (const c of corners){
        const O = c.outWall[0], ow = -c.inSide;
        for (const [d, len, back] of [[c.d1, Math.min(16, c.l1 * .4), true], [c.d2, Math.min(18, c.l2 * .45), false]]){
          const rx = -d[1] * -ow, rz = d[0] * -ow;
          for (let s = 0; s <= len; s += .75){ const p = back ? [O[0] - d[0] * s, O[1] - d[1] * s] : [O[0] + d[0] * s, O[1] + d[1] * s]; const x = p[0] + rx * .62, z = p[1] + rz * .62, q = nearCut(x, z); if (q.d > X[q.i].hw - .2) tires.push([x, z, 3]); }
        }
      }
      if (tires.length){
        const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.36, .36, .26, 10), lam({ color: 0xffffff }), tires.length * 3), o = new THREE.Object3D(), col = new THREE.Color();
        let n = 0;
        tires.forEach((p, i) => { for (let lv = 0; lv < 3; lv++){ o.position.set(p[0], yAt(p[0], p[1]) + .13 + lv * .26, p[1]); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n++, col.set(lv === 2 && i % 2 ? (i % 4 === 1 ? 0xd62828 : 0xf4f4f4) : 0x1b1d20)); } });
        im.frustumCulled = false; group.add(im);
      }
    }

    // cordones: en el vértice (adentro) y a la salida (afuera) de cada curva, sobre el borde del asfalto
    { const pos = [], uv = [];
      const strip = (P, d, len, back, inw) => {
        const rx = -d[1] * -inw, rz = d[0] * -inw, a = back ? [P[0] - d[0] * len, P[1] - d[1] * len] : P, b = back ? P : [P[0] + d[0] * len, P[1] + d[1] * len];
        const k = Math.max(1, Math.ceil(len / 2));
        for (let j = 0; j < k; j++){
          const p0 = lerp2(a, b, j / k), p1 = lerp2(a, b, (j + 1) / k), Y = (p, o) => [p[0] + rx * o, yAt(p[0], p[1]) + .1, p[1] + rz * o];
          quad(pos, uv, Y(p0, -.15), Y(p1, -.15), Y(p1, 1.05), Y(p0, 1.05), [j * .5, 0], [(j + 1) * .5, 0], [(j + 1) * .5, 1], [j * .5, 1]);
        }
      };
      for (const c of corners){
        strip(c.inEdge[0], c.d1, Math.min(18, c.l1 * .4), true, c.inSide); strip(c.inEdge[0], c.d2, Math.min(18, c.l2 * .4), false, c.inSide);
        const E = c.outEdge[1], d = c.d2, start = [E[0] + d[0] * Math.min(10, c.l2 * .2), E[1] + d[1] * Math.min(10, c.l2 * .2)];
        strip(start, d, Math.min(22, c.l2 * .35), false, -c.inSide);
      }
      flat(pos, uv, { map: t.kerb }, -4); }

    // carteles de frenado 150 / 100 / 50 m del lado de afuera antes de cada curva fuerte (no en chicanas pegadas)
    { const postG = new THREE.BoxGeometry(.1, 1.6, .1).translate(0, .8, 0), postM = lam({ color: 0x8d949b }), board = new THREE.PlaneGeometry(.75, 1.1), mats = t.brake.map(m => lam({ map: m, side: THREE.DoubleSide }));
      let lastS = -1e9;
      for (const c of corners){
        if (c.ang < .9 || c.l1 < 170) continue;
        if (Math.abs(c.s - lastS) < 120){ lastS = c.s; continue; } lastS = c.s;
        [150, 100, 50].forEach((dist, i) => {
          const cc = atS(c.s - dist - 6), side = c.inSide > 0 ? 'lw' : 'rw', P = cc[side], sg = c.inSide > 0 ? -1 : 1, ox = -cc.d[1] * sg, oz = cc.d[0] * sg;
          const x = P[0] + ox * (inTown(P[0], P[1]) ? .9 : -.8), z = P[1] + oz * (inTown(P[0], P[1]) ? .9 : -.8), y = yAt(x, z);
          const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.atan2(-cc.d[0], -cc.d[1]);
          g.add(new THREE.Mesh(postG, postM)); const b = new THREE.Mesh(board, mats[i]); b.position.y = 1.9; g.add(b); group.add(g);
        });
      }
    }

    // largada: bandera a cuadros en el piso, cajones de la grilla y pórtico con el cartel
    { const c = atS(s0), y = yAt(c.m[0], c.m[1]);
      const line = new THREE.Mesh(new THREE.PlaneGeometry(c.hw * 2 - .6, 1.6).rotateX(-Math.PI / 2), lam({ map: t.check, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
      t.check.repeat.set(Math.max(1, Math.round((c.hw * 2) / 4)), 1);
      line.position.set(c.m[0], y + .1, c.m[1]); line.rotation.y = Math.atan2(c.d[0], c.d[1]); group.add(line);
      const boxM = lam({ map: t.box, transparent: true, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), boxG = new THREE.PlaneGeometry(2.3, 4.6).rotateX(-Math.PI / 2);
      for (let q = 0; q < 12; q++){ const sl = r.slot(q), b = new THREE.Mesh(boxG, boxM); b.position.set(sl.x + Math.sin(sl.h) * .4, yAt(sl.x, sl.z) + .1, sl.z + Math.cos(sl.h) * .4); b.rotation.y = sl.h + Math.PI; group.add(b); }
      const g = atS(s0 + 14), gy = yAt(g.m[0], g.m[1]), wd = g.hw * 2 + 1.6, H = 6.4;
      const P = new THREE.Group(); P.position.set(g.m[0], gy, g.m[1]); P.rotation.y = Math.atan2(g.d[0], g.d[1]);
      const steel = lam({ color: 0x2b2f36 });
      for (const sx of [-wd / 2, wd / 2]){ const col = new THREE.Mesh(new THREE.BoxGeometry(.5, H + .9, .5), steel); col.position.set(sx, (H + .9) / 2, 0); col.castShadow = true; P.add(col); }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(wd + .5, 1.5, .45), steel); beam.position.y = H; P.add(beam);
      const bm = lam({ map: t.banner });
      for (const sz of [-1, 1]){ const b = new THREE.Mesh(new THREE.PlaneGeometry(wd - .2, 1.3), bm); b.position.set(0, H, sz * .24); if (sz < 0) b.rotation.y = Math.PI; P.add(b); }
      group.add(P);
    }

    // gente: en el pueblo, mirando desde las veredas detrás de las barreras; y tribunas donde haya lugar
    const people = [];
    for (const w of walls){
      if (w.type !== 'wall' || !w.side || Math.random() > .42) continue;
      const dx = w.x1 - w.x0, dz = w.z1 - w.z0, l = hyp(dx, dz) || 1, ox = -dz / l * w.side, oz = dx / l * w.side;
      for (let k = 0; k < 2; k++){
        const off = 1.1 + Math.random() * 1.3, along = Math.random(), x = w.x0 + dx * along + ox * off, z = w.z0 + dz * along + oz * off;
        if (solid(x, z)) continue; const q = nearCut(x, z); if (q.d < X[q.i].hw + .9) continue;
        people.push([x, yAt(x, z) + .1, z, Math.atan2(-ox, -oz)]);
      }
    }
    { const stands = [], step = 6, isFree = (x, z) => { if (solid(x, z)) return false; const q = nearCut(x, z); return q.d > X[q.i].hw + 1.4; };
      const tryAt = c => {
        if (stands.some(s => Math.abs(s.s - c.s) < 170)) return false;
        for (const side of [1, -1]){
          const ox = -c.d[1] * side, oz = c.d[0] * side, base = side > 0 ? c.rw : c.lw, bx = base[0] + ox * 1.8, bz = base[1] + oz * 1.8;
          let ok = true;
          for (const a of [-12, -6, 0, 6, 12]){ for (const b of [.4, 4, 8.4]) if (!isFree(bx + c.d[0] * a + ox * b, bz + c.d[1] * a + oz * b)){ ok = false; break; } if (!ok) break; }
          if (ok){ stands.push({ s: c.s, x: bx, z: bz, ox, oz }); return true; }
        }
        return false;
      };
      for (const c of X) if (Math.abs(c.s - s0) < 260 && stands.length < 2) tryAt(c);
      for (const c of corners) if (stands.length < 8) tryAt(atS(c.s + 25));   // a la salida de las curvas se ve la frenada
      for (let i = 0; i < X.length && stands.length < 14; i += step) tryAt(X[i]);
      const steps = lam({ color: 0x8d949b }), roofM = lam({ color: 0x1d63dc }), postM = lam({ color: 0x3a3f46 }), flags = [];
      for (const s of stands){
        const g = new THREE.Group(), y = yAt(s.x, s.z); g.position.set(s.x, y, s.z); g.rotation.y = Math.atan2(s.ox, s.oz); g.updateMatrixWorld(true);
        const v = new THREE.Vector3();
        for (let i = 0; i < 6; i++){ const h = .5 + i * .55, b = new THREE.Mesh(new THREE.BoxGeometry(24, h, 1.25), steps); b.position.set(0, h / 2, .65 + i * 1.25); b.castShadow = b.receiveShadow = true; g.add(b);
          for (let k = 0; k < 30; k++) if (Math.random() > .14){ v.set(-11.6 + k * .8 + (Math.random() - .5) * .2, h - .4, .55 + i * 1.25).applyMatrix4(g.matrixWorld); people.push([v.x, v.y, v.z, g.rotation.y + Math.PI]); } }
        for (const px of [-11.8, 0, 11.8]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.25, 6.6, .25), postM); p.position.set(px, 3.3, 8.2); g.add(p); }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(25, .2, 8.6), roofM); roof.position.set(0, 6.6, 4.1); roof.rotation.x = -.08; roof.castShadow = true; g.add(roof);
        const ban = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.1), lam({ map: t.banner, side: THREE.DoubleSide })); ban.position.set(0, 7.2, .02); g.add(ban);
        for (const px of [-12.4, 12.4]) flags.push({ g, x: px });
        group.add(g);
      }
      const pole = new THREE.CylinderGeometry(.05, .06, 9, 6).translate(0, 4.5, 0), poleM = lam({ color: 0xd8dde3 }), flagG = new THREE.PlaneGeometry(1.8, 1.2).translate(.9, 0, 0);
      flags.forEach((f, i) => { const p = new THREE.Mesh(pole, poleM); p.position.set(f.x, 0, 8.4); f.g.add(p); const fl = new THREE.Mesh(flagG, lam({ map: i % 2 ? t.chk : t.flag, side: THREE.DoubleSide })); fl.position.set(f.x, 8.3, 8.4); f.g.add(fl); });
    }
    if (people.length){   // cuerpo de color y cabeza
      const N = Math.min(people.length, 2600), body = new THREE.InstancedMesh(new THREE.BoxGeometry(.46, 1.05, .3).translate(0, .52, 0), lam({ color: 0xffffff }), N);
      const head = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 8, 6).translate(0, 1.25, 0), lam({ color: 0xffffff }), N), o = new THREE.Object3D(), col = new THREE.Color();
      const pal = [0x74acdf, 0xffffff, 0xd62828, 0xf2c40f, 0x1d63dc, 0x2e9a55, 0x222222, 0xf76b1c, 0xec4899, 0x74acdf, 0x8a5a3a], skin = [0xe8c3a0, 0xd7a57d, 0xb98060, 0xf1d2b6];
      for (let i = 0; i < N; i++){ const p = people[i]; o.position.set(p[0], p[1], p[2]); o.rotation.y = p[3]; o.scale.setScalar(.9 + Math.random() * .2); o.updateMatrix();
        body.setMatrixAt(i, o.matrix); head.setMatrixAt(i, o.matrix); body.setColorAt(i, col.set(pal[(Math.random() * pal.length) | 0])); head.setColorAt(i, col.set(skin[(Math.random() * skin.length) | 0])); }
      body.frustumCulled = head.frustumCulled = false; group.add(body, head);
    }
  }
  return { track, decorate, surface };
}
