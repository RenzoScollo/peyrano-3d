// Calles de Peyrano para el creador de carreras: buscar direcciones ("Córdoba 850"), cruces ("Córdoba y San Luis") y lugares,
// pegar un punto a la calle más cercana y encontrar el camino más corto por las calles entre dos puntos.
// Todo sale de los datos del mapa; la red de calles se arma la primera vez que se usa.
export function createCalles(ctx) {
  const { mapRoads, mapLabels, segs, G, S, CA, CB, nameA, nameB, streetAt } = ctx;
  const NO_CALLE = new Set(['#6b5546', '#4f7f99']), LIM = 3250, GC = 64;   // colores de las vías y del arroyo en el mapa
  const hyp = Math.hypot;
  const proj = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], d2 = dx * dx + dz * dz, t = d2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / d2)); return { t, x: a[0] + dx * t, z: a[1] + dz * t, d: hyp(x - a[0] - dx * t, z - a[1] - dz * t) }; };
  // cruce de dos tramos: [t en el primero, u en el segundo] o null
  function cross(a, b, c, d) {
    const rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], den = rx * sz - rz * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [t, u] : null;
  }

  // ---------- red de calles ----------
  let net = null;
  function build() {
    const L = [], grid = new Map();
    for (const r of mapRoads) {
      if (NO_CALLE.has(r.col)) continue;
      for (let i = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1], b = r.pts[i], len = hyp(b[0] - a[0], b[1] - a[1]);
        if (len < .05 || Math.max(Math.abs(a[0]), Math.abs(a[1]), Math.abs(b[0]), Math.abs(b[1])) > LIM * 2) continue;
        L.push({ a, b, w: r.w, len, cuts: [] });
      }
    }
    L.forEach((s, i) => {
      const m = 14;
      for (let gx = Math.floor((Math.min(s.a[0], s.b[0]) - m) / GC); gx <= Math.floor((Math.max(s.a[0], s.b[0]) + m) / GC); gx++)
        for (let gz = Math.floor((Math.min(s.a[1], s.b[1]) - m) / GC); gz <= Math.floor((Math.max(s.a[1], s.b[1]) + m) / GC); gz++) {
          const k = gx * 65536 + gz; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i);
        }
    });
    // nodos: puntas, cruces y empalmes (una calle que termina contra otra)
    const N = [], E = [], nGrid = new Map();
    const node = (x, z) => {
      const gx = Math.floor(x / 4), gz = Math.floor(z / 4);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const n of nGrid.get((gx + i) * 65536 + gz + j) || []) if (hyp(N[n][0] - x, N[n][1] - z) < 2) return n;
      N.push([x, z]); E.push([]); const k = gx * 65536 + gz; if (!nGrid.has(k)) nGrid.set(k, []); nGrid.get(k).push(N.length - 1); return N.length - 1;
    };
    const link = (a, b) => { if (a === b) return; const d = hyp(N[a][0] - N[b][0], N[a][1] - N[b][1]); E[a].push([b, d]); E[b].push([a, d]); };
    const at = (s, t) => { const n = node(s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t); s.cuts.push([t, n]); return n; };
    for (const s of L) { at(s, 0); at(s, 1); }
    const seen = new Set();
    for (const l of grid.values()) for (let p = 0; p < l.length; p++) for (let q = p + 1; q < l.length; q++) {
      const i = l[p], j = l[q], k = i * L.length + j; if (seen.has(k)) continue; seen.add(k);
      const s = L[i], o = L[j], c = cross(s.a, s.b, o.a, o.b);
      if (c) { link(at(s, c[0]), at(o, c[1])); continue; }
      for (const [u, v] of [[s, o], [o, s]]) for (const [t, e] of [[0, u.a], [1, u.b]]) {
        const h = proj(e[0], e[1], v.a, v.b);
        if (h.d < v.w / 2 + 4) link(at(u, t), at(v, h.t));
      }
    }
    for (const s of L) { s.cuts.sort((a, b) => a[0] - b[0]); for (let i = 1; i < s.cuts.length; i++) link(s.cuts[i - 1][1], s.cuts[i][1]); }
    return { L, grid, N, E };
  }
  const red = () => net || (net = build());
  // calle más cercana a menos de max metros (max hasta ~60): { x, z, d, w, s, t }
  function nearest(x, z, max = 14) {
    const { L, grid } = red(), n = Math.ceil(max / GC), gx = Math.floor(x / GC), gz = Math.floor(z / GC); let best = null, bd = max;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const k of grid.get((gx + i) * 65536 + gz + j) || []) {
      const s = L[k], h = proj(x, z, s.a, s.b); if (h.d < bd) { bd = h.d; best = { x: h.x, z: h.z, d: h.d, w: s.w, s, t: h.t }; }
    }
    return best;
  }
  // camino más corto por las calles: lista de puntos [x, z] o null si alguno de los dos está lejos de toda calle
  const memo = new Map();
  function route(p, q) {
    const key = [p.x, p.z, q.x, q.z].join(); if (memo.has(key)) return memo.get(key);
    if (memo.size > 600) memo.clear();
    const r = find(p, q); memo.set(key, r); return r;
  }
  function find(p, q) {
    const A = nearest(p.x, p.z, 30), B = nearest(q.x, q.z, 30); if (!A || !B) return null;
    const ends = h => { let i = 1; while (i < h.s.cuts.length - 1 && h.s.cuts[i][0] < h.t) i++; return [h.s.cuts[i - 1], h.s.cuts[i]].map(c => [c[1], Math.abs(c[0] - h.t) * h.s.len]); };
    const { N, E } = red(), dist = new Float64Array(N.length).fill(Infinity), prev = new Int32Array(N.length).fill(-1), heap = [];
    const push = (d, n) => { heap.push([d, n]); let i = heap.length - 1; while (i) { const u = (i - 1) >> 1; if (heap[u][0] <= heap[i][0]) break; [heap[u], heap[i]] = [heap[i], heap[u]]; i = u; } };
    const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return top; };
    for (const [n, d] of ends(A)) if (d < dist[n]) { dist[n] = d; push(d, n); }
    const goal = ends(B); let best = A.s === B.s ? Math.abs(A.t - B.t) * A.s.len : Infinity, last = -1;
    while (heap.length) {
      const [d, n] = pop(); if (d > dist[n]) continue; if (d >= best) break;
      for (const [g, e] of goal) if (g === n && d + e < best) { best = d + e; last = n; }
      for (const [m, l] of E[n]) if (d + l < dist[m]) { dist[m] = d + l; prev[m] = n; push(d + l, m); }
    }
    if (best === Infinity) return null;
    const mid = []; for (let n = last; n >= 0; n = prev[n]) mid.push(N[n]); mid.reverse();
    return simplify([[p.x, p.z], [A.x, A.z], ...mid, [B.x, B.z], [q.x, q.z]]);
  }
  function simplify(P) {   // sin puntos repetidos ni alineados
    const o = [];
    for (const p of P) {
      const l = o[o.length - 1]; if (l && hyp(l[0] - p[0], l[1] - p[1]) < .6) continue;
      while (o.length > 1 && proj(o[o.length - 1][0], o[o.length - 1][1], o[o.length - 2], p).d < .35) o.pop();
      o.push(p);
    }
    const e = P[P.length - 1]; if (o.length < 2) return [P[0], e]; o[0] = P[0]; o[o.length - 1] = e; return o;
  }

  // ---------- nombres, cruces y direcciones ----------
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.,"°º]/g, ' ').replace(/\s+/g, ' ').trim();
  const SKIP = new Set(['calle', 'av', 'avda', 'avenida', 'bv', 'bvd', 'blvd', 'bulevar', 'boulevard', 'dr', 'doctor', 'de', 'del', 'la', 'el', 'al', 'a']);
  const toks = s => norm(s).replace(/[-/()]/g, ' ').split(' ').filter(t => t && !SKIP.has(t));
  const fits = (q, name) => { const n = toks(name); return q.length > 0 && q.every(t => n.some(u => u.startsWith(t))); };
  const yy = (a, b) => `${a} ${/^i/i.test(b) ? 'e' : 'y'} ${b}`;
  let idx = null;
  function index() {
    if (idx) return idx;
    const st = new Map(), add = (name, a, b, g) => { let s = st.get(name); if (!s) st.set(name, s = { name, parts: [] }); s.parts.push({ a, b, g }); };
    for (const s of segs) {
      const k = Math.round(s.v / G), A = s.axis === 'A', w = (a, b) => [(a - CA) * S, (b - CB) * S];
      add(A ? nameA(k, s.reg) : nameB(k, s.reg), A ? w(s.v, s.s0) : w(s.s0, s.v), A ? w(s.v, s.s1) : w(s.s1, s.v), s);
    }
    const line = (name, pts) => { for (let i = 1; i < (pts || []).length; i++) if (Math.max(...pts[i].map(Math.abs), ...pts[i - 1].map(Math.abs)) < LIM) add(name, pts[i - 1], pts[i], null); };
    line('Acceso a Peyrano', ctx.ACC_PTS); line('Ruta Provincial 18', ctx.R18_PTS); line('Ruta Provincial 10-S', ctx.RP10S_E);
    line('Bv. Ferrocarril', ctx.BV_FC_NE); line('Bv. Ferrocarril', ctx.PASO_OESTE); line('Bv. Ferrocarril', ctx.BV_FC_SO);
    line('Chacabuco', ctx.CHACABUCO_PTS); line('Chacabuco', ctx.CHACABUCO_EXT);
    const list = [...st.values()], cr = [];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const got = [], put = (x, z) => { if (!got.some(g => hyp(g[0] - x, g[1] - z) < 25)) got.push([x, z]); };
      for (const p of list[i].parts) for (const q of list[j].parts) {
        if (Math.min(p.a[0], p.b[0]) > Math.max(q.a[0], q.b[0]) + 12 || Math.min(q.a[0], q.b[0]) > Math.max(p.a[0], p.b[0]) + 12 || Math.min(p.a[1], p.b[1]) > Math.max(q.a[1], q.b[1]) + 12 || Math.min(q.a[1], q.b[1]) > Math.max(p.a[1], p.b[1]) + 12) continue;
        const c = cross(p.a, p.b, q.a, q.b);
        if (c) { put(p.a[0] + (p.b[0] - p.a[0]) * c[0], p.a[1] + (p.b[1] - p.a[1]) * c[0]); continue; }
        for (const [e, o] of [[p.a, q], [p.b, q], [q.a, p], [q.b, p]]) { const h = proj(e[0], e[1], o.a, o.b); if (h.d < 10) { put(h.x, h.z); break; } }
      }
      for (const [x, z] of got) cr.push({ a: list[i].name, b: list[j].name, x, z });
    }
    return idx = { streets: list, cr };
  }
  // altura -> punto en el eje de la calle (la cuenta inversa del cartel con el nombre de la calle)
  function numbered(s, n) {
    for (const p of s.parts) {
      const g = p.g; if (!g) return null;
      const t = g.axis === 'B' ? n / 100 * G : g.reg === 'NE' ? (1300 - n) / 100 * G : 390 + (400 - n) / 100 * G;
      if (t >= g.s0 - .01 && t <= g.s1 + .01) return g.axis === 'A' ? [(g.v - CA) * S, (t - CB) * S] : [(t - CA) * S, (g.v - CB) * S];
    }
    return null;
  }
  // [{ txt, x, z, kind: 'cruce' | 'altura' | 'lugar' }]
  function search(q, max = 8) {
    const { streets, cr } = index(), n = norm(q), out = []; if (n.length < 2) return out;
    const add = o => { if (out.length < max && !out.some(p => p.txt === o.txt && hyp(p.x - o.x, p.z - o.z) < 25)) out.push(o); };
    const two = n.split(/\s+(?:y|e|esq|esquina|con|casi)\s+(?:esq(?:uina)?\s+)?|\s*[&/+]\s*/).filter(Boolean);
    if (two.length > 1) {
      const [p, r] = two.map(toks);
      for (const c of cr) { if (fits(p, c.a) && fits(r, c.b)) add({ txt: yy(c.a, c.b), x: c.x, z: c.z, kind: 'cruce' }); else if (fits(p, c.b) && fits(r, c.a)) add({ txt: yy(c.b, c.a), x: c.x, z: c.z, kind: 'cruce' }); }
      return out;
    }
    const num = /^(.*\D)\s*(\d{1,4})$/.exec(n);
    if (num) { const t = toks(num[1]); for (const s of streets) if (fits(t, s.name)) { const p = numbered(s, +num[2]); if (p) add({ txt: `${s.name} ${+num[2]}`, x: p[0], z: p[1], kind: 'altura' }); } }
    const t = toks(n.replace(/\s+(y|e|esq|esquina)$/, ''));
    for (const [x, z, l] of mapLabels) if (fits(t, l) && Math.max(Math.abs(x), Math.abs(z)) < LIM) add({ txt: l, x, z, kind: 'lugar' });
    for (const c of cr) { if (fits(t, c.a)) add({ txt: yy(c.a, c.b), x: c.x, z: c.z, kind: 'cruce' }); else if (fits(t, c.b)) add({ txt: yy(c.b, c.a), x: c.x, z: c.z, kind: 'cruce' }); }
    return out;
  }
  const corner = (x, z, max = 14) => { let b = null, bd = max; for (const c of index().cr) { const d = hyp(c.x - x, c.z - z); if (d < bd) { bd = d; b = c; } } return b; };
  // cómo se llama un punto cualquiera
  function label(x, z) {
    const c = corner(x, z, 13); if (c) return yy(c.a, c.b);
    if (nearest(x, z, 14)) { const s = streetAt(x, z); return s === 'Zona rural' ? 'Camino rural' : s; }
    let b = null, bd = 70; for (const [lx, lz, l] of mapLabels) { const d = hyp(lx - x, lz - z); if (d < bd) { bd = d; b = l; } }
    const s = streetAt(x, z), afuera = Math.abs(x) > 530 || Math.abs(z) > 680;
    return b ? `Cerca de ${b}` : afuera && /\d+$/.test(s) || /rural/i.test(s) ? 'En medio del campo' : /\d+$/.test(s) ? `Cerca de ${s}` : s;
  }
  return { nearest, route, search, corner, label, _red: red, _index: index };
}
