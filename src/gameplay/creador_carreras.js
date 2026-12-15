// Creador de carreras (mostrador de la Comuna): mapa para marcar largada, puntos de control y llegada, buscador de direcciones y cruces,
// reglas, prueba en solitario y código para llevarse la carrera a otra sala. No guarda nada: la carrera ES el código.
// El armado de la carrera en el mundo y la sincronización con la sala están en races.js.
import { CARS, SIZES, HOURS, SPEEDS, TURBOS, COUNTS, MAX_PTS, MAX_LAPS, MAP_LIM, NAME_MAX, DESC_MAX, blank, clean, problem, encode, decode } from './carreras_datos.js';

const COLORS = ['#ff4fa3', '#e0302a', '#f76b1c', '#f2c40f', '#3fd16a', '#2ec4b6', '#38bdf8', '#1d63dc', '#9b5de5', '#f2f4f7'];

export function createCreador({ CAR_DEFS, races, calles, off, OFF, MAPROT, mapLabels, streetNames, api }) {
  const css = document.createElement('style');
  css.textContent = `
  #rcUI{position:fixed;inset:0;display:none;grid-template-columns:minmax(0,1fr) 372px;background:#0e151d;color:#fff;z-index:60;font:13px/1.4 system-ui,Segoe UI,sans-serif;outline:0}
  #rcUI.on{display:grid}#rcUI *{box-sizing:border-box}
  #rcUI .map{position:relative;overflow:hidden;min-width:0}#rcUI canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
  #rcUI button{font:inherit;font-weight:700;color:#fff;background:#26323f;border:1px solid #3d4c5b;border-radius:7px;padding:7px 10px;cursor:pointer}
  #rcUI button:hover{background:#31404f}#rcUI button.on{background:#f2c21b;border-color:#f2c21b;color:#141b24}#rcUI button:disabled{opacity:.4;cursor:default}
  #rcUI button:focus-visible,#rcUI input:focus-visible,#rcUI textarea:focus-visible,#rcUI select:focus-visible{outline:2px solid #5ec8ff;outline-offset:1px}
  #rcUI input[type=text],#rcUI textarea,#rcUI select{font:inherit;width:100%;color:#fff;background:#16202b;border:1px solid #3d4c5b;border-radius:7px;padding:8px 10px;user-select:text;-webkit-user-select:text}
  #rcUI select option{background:#16202b}
  #rcFind{position:absolute;left:12px;top:12px;width:min(380px,calc(100% - 24px));z-index:2}
  #rcFind input{box-shadow:0 3px 12px rgba(0,0,0,.45)}#rcRes{margin-top:4px;border-radius:7px;overflow:hidden;background:#16202b;box-shadow:0 6px 18px rgba(0,0,0,.5)}
  #rcRes button{display:block;width:100%;text-align:left;border:0;border-radius:0;background:none;font-weight:500;border-bottom:1px solid #26323f}#rcRes button:hover,#rcRes button.sel{background:#2b3a49}
  #rcRes p{margin:0;padding:8px 10px;opacity:.75}
  #rcTools{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:5px;z-index:1}#rcTools button{min-width:38px;padding:7px;background:rgba(22,32,43,.92)}
  #rcBar{position:absolute;left:12px;bottom:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;pointer-events:none}#rcBar>*{pointer-events:auto}#rcBar button{background:rgba(22,32,43,.92)}#rcBar button.on{background:#f2c21b}
  #rcInfo{background:rgba(14,21,29,.9);border-radius:7px;padding:7px 11px;font-weight:600;pointer-events:none}
  #rcUI .side{display:flex;flex-direction:column;min-height:0;border-left:1px solid #2a3744;background:#121b25}
  #rcUI .top{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid #2a3744}#rcUI .top b{font-size:16px;flex:1}
  #rcTabs{display:flex;gap:5px;padding:10px 14px 0}#rcTabs button{flex:1}
  #rcBody{flex:1;overflow-y:auto;padding:12px 14px;min-height:0}
  #rcBody h4{margin:14px 0 6px;font-size:12px;font-weight:700;color:#9fb0c0}#rcBody h4:first-child{margin-top:0}
  #rcUI .row{display:flex;gap:6px;flex-wrap:wrap}#rcUI .row>button{flex:1}
  #rcUI .pt{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:7px;cursor:pointer;border:1px solid transparent}#rcUI .pt:hover{background:#1b2733}#rcUI .pt.sel{background:#22303e;border-color:#f2c21b}
  #rcUI .pt i{font-style:normal;min-width:24px;height:24px;border-radius:12px;background:#3d4c5b;display:grid;place-items:center;font-size:12px;font-weight:800}
  #rcUI .pt span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#rcUI .pt small{opacity:.65;white-space:nowrap}
  #rcUI .edit{background:#1b2733;border-radius:8px;padding:9px;margin:4px 0 8px;display:grid;gap:7px}
  #rcUI .chk{display:flex;gap:9px;align-items:center;padding:5px 0;cursor:pointer}#rcUI .chk input{width:17px;height:17px;accent-color:#f2c21b}
  #rcUI .cols{display:flex;gap:6px;flex-wrap:wrap}#rcUI .cols button{width:28px;height:28px;padding:0;border:2px solid transparent}#rcUI .cols button.on{border-color:#fff;box-shadow:0 0 0 2px #f2c21b}
  #rcUI .code{font-family:ui-monospace,Consolas,monospace;font-size:12px;word-break:break-all;resize:none;height:88px}
  #rcUI .rc{display:flex;gap:6px;align-items:center;padding:7px 0;border-bottom:1px solid #26323f}#rcUI .rc span{flex:1;min-width:0}#rcUI .rc small{display:block;opacity:.65}
  #rcMsg{padding:0 14px;color:#ffd977;font-weight:600}#rcMsg:not(:empty){padding:8px 14px}
  #rcUI .go{display:flex;gap:8px;padding:10px 14px 14px;border-top:1px solid #2a3744}#rcUI .go button{flex:1;padding:12px 8px;font-size:14px}
  #rcUI .go .main{background:#2c9d51;border-color:#2c9d51}#rcUI .go .main:hover{background:#35b45e}
  #rcUI p.h{margin:4px 0;color:#9fb0c0}
  @media (max-width:860px){#rcUI{grid-template-columns:minmax(0,1fr) min(300px,48%)}#rcUI .top b{font-size:14px}}`;
  document.head.appendChild(css);

  const root = document.createElement('div'); root.id = 'rcUI'; root.tabIndex = -1;
  root.innerHTML = `<div class="map"><canvas></canvas>
      <div id="rcFind"><input type="text" id="rcQ" autocomplete="off" spellcheck="false" maxlength="60" placeholder="Dirección o cruce: Córdoba 850, Jujuy y Mendoza…" aria-label="Buscar dirección, cruce o lugar"><div id="rcRes"></div></div>
      <div id="rcTools"><button data-a="zi" title="Acercar">+</button><button data-a="zo" title="Alejar">−</button><button data-a="fit" title="Ver todo el recorrido">⤢</button></div>
      <div id="rcBar"><button data-a="snap" title="Los puntos se acomodan solos en la calle o esquina más cercana"></button><button data-a="undo" title="Ctrl + Z">↶ Deshacer</button><button data-a="rev">⇄ Invertir</button><button data-a="clear">Borrar todo</button><div id="rcInfo"></div></div></div>
    <div class="side"><div class="top"><b>🏁 Creador de carreras</b><button data-a="close" aria-label="Cerrar">✕</button></div>
      <div id="rcTabs"><button data-tab="path">Recorrido</button><button data-tab="rules">Autos y reglas</button><button data-tab="code">Código</button></div>
      <div id="rcBody"></div><div id="rcMsg" role="status"></div>
      <div class="go"><button data-a="test">Probar</button><button class="main" data-a="pub">Publicar en la sala</button></div></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s), cv = $('canvas'), c = cv.getContext('2d'), body = $('#rcBody'), qEl = $('#rcQ'), resEl = $('#rcRes');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const km = m => m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(2).replace('.', ',')} km`;

  // ---------- estado (vive mientras esté abierta la página) ----------
  let spec = blank(), sel = -1, tab = 'path', snap = true, on = false, undo = [], legs = [], results = [], resSel = 0;
  const view = { x: 0, z: -200, k: .5, set: false };   // centro del mapa (m) y pixeles por metro
  const msg = t => { $('#rcMsg').textContent = t || ''; };
  const save = () => { undo.push(JSON.stringify(spec)); if (undo.length > 60) undo.shift(); };
  function changed(full = true) {
    legs = spec.pts.length > 1 ? races.legsOf(spec) : [];
    if (sel >= spec.pts.length) sel = -1;
    info(); if (full) panel(); draw();
  }
  function info() {
    const len = legs.reduce((s, g) => s + g.len, 0), n = spec.pts.length;
    $('#rcInfo').textContent = !n ? 'Tocá el mapa para poner la largada' : n === 1 ? 'Ahora tocá el primer punto de control (o la llegada)' : `${n} puntos · ${km(len)}${spec.closed && spec.laps > 1 ? ` × ${spec.laps} vueltas = ${km(len * spec.laps)}` : ''}`;
    const b = root.querySelector('[data-a=snap]'); b.textContent = snap ? '🧲 Pegar a la calle' : '🧲 Punto libre'; b.classList.toggle('on', snap);
    root.querySelector('[data-a=undo]').disabled = !undo.length;
    root.querySelector('[data-a=rev]').disabled = n < 2; root.querySelector('[data-a=clear]').disabled = !n;
  }

  // ---------- puntos ----------
  const role = i => i === 0 ? (spec.closed ? 'Largada y llegada' : 'Largada') : i === spec.pts.length - 1 && !spec.closed ? 'Llegada' : `Control ${i}`;
  const badge = i => i === 0 ? '🟢' : i === spec.pts.length - 1 && !spec.closed ? '🏁' : i;
  const onRoad = p => !!calles.nearest(p.x, p.z, 10);
  // acomoda un punto: a la esquina o calle más cercana (si está activado) y nunca adentro de una construcción. null = no hay lugar
  function settle(x, z, stick = snap) {
    if (Math.max(Math.abs(x), Math.abs(z)) > MAP_LIM) { msg('Eso queda afuera del mapa'); return null; }
    if (stick) {
      const m = Math.max(12, Math.min(30, 16 / view.k)), e = calles.corner(x, z, m), s = e || calles.nearest(x, z, m);
      if (s) return { x: s.x, z: s.z };
    }
    if (!api.solid(x, z)) return { x, z };
    for (let r = 3; r <= 36; r += 3) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a * Math.PI / 8) * r, pz = z + Math.sin(a * Math.PI / 8) * r; if (!api.solid(px, pz)) { msg('Ahí hay una construcción: el punto quedó al lado'); return { x: px, z: pz }; } }
    msg('Ahí no se puede: hay construcciones'); return null;
  }
  function addPoint(x, z, at = spec.pts.length, stick = snap) {
    msg('');
    if (spec.pts.length >= MAX_PTS) { msg(`El máximo es ${MAX_PTS} puntos`); return false; }
    const p = settle(x, z, stick); if (!p) return false;
    const prev = spec.pts[at - 1], next = spec.pts[at];
    if ([prev, next].some(q => q && Math.hypot(q.x - p.x, q.z - p.z) < 12)) { msg('Está muy pegado a otro punto'); return false; }
    save();
    const st = onRoad(p) ? 1 : 0;
    spec.pts.splice(at, 0, { x: p.x, z: p.z, r: prev ? prev.r : 1, s: prev ? st && onRoad(prev) ? 1 : 0 : st });
    if (next && !st) next.s = 0;
    sel = at; changed(); water(spec.pts[at]); return true;
  }
  function water(p) { if (api.deep(p.x, p.z) && spec.cars.some(k => !CAR_DEFS[k]?.snorkel)) msg('Ese punto está en lo hondo del arroyo: solo lo cruza la Ranger'); }
  function delPoint(i) { if (!spec.pts[i]) return; save(); spec.pts.splice(i, 1); sel = -1; changed(); }
  function move(i, j) { if (j < 0 || j >= spec.pts.length || i === j) return; save(); const [p] = spec.pts.splice(i, 1); spec.pts.splice(j, 0, p); sel = j; changed(); }
  function reverse() {
    save(); const p = spec.pts, s = p.map(q => q.s);
    if (spec.closed) { spec.pts = [p[0], ...p.slice(1).reverse()]; const n = p.length; spec.pts.forEach((q, i) => { q.s = s[(n - i + 1) % n]; }); }
    else { spec.pts = [...p].reverse(); const n = p.length; spec.pts.forEach((q, i) => { q.s = i ? s[n - i] : s[0]; }); }
    sel = -1; spec.ang = -1; changed();
  }
  function load(s) { save(); spec = clean(s); sel = -1; tab = 'path'; changed(); fit(); }

  // ---------- mapa ----------
  const cosR = Math.cos(MAPROT), sinR = Math.sin(MAPROT);
  let W = 1, H = 1, dpr = 1, queued = false;
  const toScr = (x, z) => { const dx = (x - view.x) * view.k, dz = (z - view.z) * view.k; return [W / 2 + dx * cosR - dz * sinR, H / 2 + dx * sinR + dz * cosR]; };
  const toMap = (a, b) => { const u = (a - W / 2) / view.k, v = (b - H / 2) / view.k; return [view.x + u * cosR + v * sinR, view.z - u * sinR + v * cosR]; };
  function zoom(f, a = W / 2, b = H / 2) {
    const [x, z] = toMap(a, b); view.k = Math.max(.1, Math.min(6, view.k * f));
    const [x2, z2] = toMap(a, b); view.x += x - x2; view.z += z - z2; draw();
  }
  function fit() {
    const P = legs.length ? legs.flatMap(g => g.line) : spec.pts.map(p => [p.x, p.z]);
    if (!P.length) { view.x = 0; view.z = 0; view.k = Math.min(W, H) / 1500; draw(); return; }
    const u = P.map(([x, z]) => [x * cosR - z * sinR, x * sinR + z * cosR]), lo = [0, 1].map(i => Math.min(...u.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...u.map(p => p[i])));
    const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
    view.x = m[0] * cosR + m[1] * sinR; view.z = -m[0] * sinR + m[1] * cosR;
    view.k = Math.max(.1, Math.min(2.2, (W - 160) / Math.max(60, hi[0] - lo[0]), (H - 190) / Math.max(60, hi[1] - lo[1]))); draw();
  }
  function size() {
    const w = cv.clientWidth || 800, h = cv.clientHeight || 600; dpr = Math.min(2, devicePixelRatio || 1);
    W = w; H = h; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  }
  function draw() { if (!on || queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (on) paint(); }); }
  function txt(t, x, y, font, fill = '#fff') { c.font = font; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.8)'; c.strokeText(t, x, y); c.fillStyle = fill; c.fillText(t, x, y); }
  function paint() {
    size(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#2b3a24'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.rotate(MAPROT); c.scale(view.k, view.k); c.drawImage(off, -(view.x + OFF / 2), -(view.z + OFF / 2), OFF, OFF); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (view.k > .42) for (const [x, z, hz, name] of streetNames) {
      const [a, b] = toScr(x, z); if (a < -60 || b < -20 || a > W + 60 || b > H + 20) continue;
      const [dx, dz] = Array.isArray(hz) ? hz : hz ? [10, 0] : [0, 10], [a2, b2] = toScr(x + dx, z + dz); let g = Math.atan2(b2 - b, a2 - a); if (g > Math.PI / 2) g -= Math.PI; if (g < -Math.PI / 2) g += Math.PI;
      c.save(); c.translate(a, b); c.rotate(g); txt(name, 0, 0, '600 11px system-ui'); c.restore();
    }
    const boxes = [];
    if (view.k > .25) for (const [x, z, t] of mapLabels) {
      const [a, b] = toScr(x, z); if (a < 0 || b < 0 || a > W || b > H) continue;
      c.font = '600 10.5px system-ui'; const w = c.measureText(t).width / 2 + 5; if (boxes.some(q => Math.abs(q[0] - a) < q[2] + w && Math.abs(q[1] - b) < 17)) continue;
      boxes.push([a, b, w]); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(a - w, b - 8, w * 2, 16); c.fillStyle = '#1c242c'; c.fillText(t, a, b);
    }
    // recorrido: línea llena por las calles, cortada a campo traviesa
    c.lineJoin = c.lineCap = 'round';
    for (const g of legs) {
      const path = () => { c.beginPath(); g.line.forEach((p, i) => { const [a, b] = toScr(p[0], p[1]); if (i) c.lineTo(a, b); else c.moveTo(a, b); }); };
      c.setLineDash([]); path(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 8; c.stroke();
      if (!g.street) c.setLineDash([10, 9]); path(); c.strokeStyle = spec.color; c.lineWidth = 4.5; c.stroke(); c.setLineDash([]);
      const n = Math.floor(g.len * view.k / 90);   // flechitas del sentido
      let acc = 0, next = 45 / view.k; if (n) for (let i = 1; i < g.line.length; i++) {
        const p = g.line[i - 1], q = g.line[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        while (next < acc + l) { const t = (next - acc) / l, [a, b] = toScr(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t), [a0, b0] = toScr(...p), [a1, b1] = toScr(...q); arrow(a, b, Math.atan2(b1 - b0, a1 - a0), 6, '#fff'); next += 90 / view.k; }
        acc += l;
      }
    }
    if (legs.length) { const h = races.startDir(spec, legs), p = spec.pts[0], [a, b] = toScr(p.x, p.z), [a1, b1] = toScr(p.x + Math.sin(h) * 10, p.z + Math.cos(h) * 10), g = Math.atan2(b1 - b, a1 - a); arrow(a + Math.cos(g) * 27, b + Math.sin(g) * 27, g, 11, '#3fd16a'); }
    spec.pts.forEach((p, i) => {
      const [a, b] = toScr(p.x, p.z), R = SIZES[p.r][1] * view.k, end = i === spec.pts.length - 1 && !spec.closed;
      if (R > 14) { c.beginPath(); c.arc(a, b, R, 0, 7); c.fillStyle = 'rgba(94,200,255,.22)'; c.fill(); c.strokeStyle = '#5ec8ff'; c.lineWidth = 1.5; c.stroke(); }
      c.beginPath(); c.arc(a, b, i === sel ? 14 : 11, 0, 7); c.fillStyle = i === 0 ? '#2c9d51' : end ? '#111' : '#1d63dc'; c.fill(); c.lineWidth = i === sel ? 4 : 2; c.strokeStyle = i === sel ? '#f2c21b' : '#fff'; c.stroke();
      c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(i === 0 ? 'L' : end ? '🏁' : String(i), a, b + .5);
    });
    c.textAlign = 'left';
  }
  function arrow(a, b, g, s, col) { c.save(); c.translate(a, b); c.rotate(g); c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * .7, -s * .8); c.lineTo(-s * .25, 0); c.lineTo(-s * .7, s * .8); c.closePath(); c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = 1.5; c.fill(); c.stroke(); c.restore(); }

  // ---------- mouse y dedos sobre el mapa ----------
  const rot = () => document.body.classList.contains('rot90');   // celular parado: el juego se dibuja girado 90°
  const at = e => { const r = cv.getBoundingClientRect(); return rot() ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; };
  const hitPt = (a, b, m) => { let best = -1, bd = m; spec.pts.forEach((p, i) => { const [x, y] = toScr(p.x, p.z), d = Math.hypot(x - a, y - b); if (d < bd) { bd = d; best = i; } }); return best; };
  function hitLeg(a, b, m) {
    let best = -1, bd = m;
    legs.forEach((g, i) => { for (let j = 1; j < g.line.length; j++) { const p = toScr(...g.line[j - 1]), q = toScr(...g.line[j]), dx = q[0] - p[0], dy = q[1] - p[1], d2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((a - p[0]) * dx + (b - p[1]) * dy) / d2)), d = Math.hypot(a - p[0] - dx * t, b - p[1] - dy * t); if (d < bd) { bd = d; best = i; } } });
    return best;
  }
  const ptrs = new Map(); let g = null;   // g: gesto en curso { pt, a0, b0, a, b, moved, pinch }
  cv.addEventListener('pointerdown', e => {
    root.focus({ preventScroll: true }); closeRes(); cv.setPointerCapture?.(e.pointerId);
    const [a, b] = at(e); ptrs.set(e.pointerId, [a, b]);
    if (ptrs.size === 2) { if (g?.snap) { spec = JSON.parse(g.snap); changed(); } const [p, q] = [...ptrs.values()]; g = { pinch: Math.hypot(p[0] - q[0], p[1] - q[1]), a: (p[0] + q[0]) / 2, b: (p[1] + q[1]) / 2, moved: true }; return; }
    const touch = e.pointerType === 'touch';
    if (e.button === 2) { const i = hitPt(a, b, 16); if (i >= 0) delPoint(i); g = null; return; }
    if (e.button) return;
    g = { pt: hitPt(a, b, touch ? 24 : 16), a0: a, b0: b, a, b, moved: false, tol: touch ? 9 : 4 };
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const [a, b] = at(e); ptrs.set(e.pointerId, [a, b]); if (!g) return;
    if (g.pinch) { if (ptrs.size < 2) return; const [p, q] = [...ptrs.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), ma = (p[0] + q[0]) / 2, mb = (p[1] + q[1]) / 2; pan(ma - g.a, mb - g.b); if (d > 8) zoom(d / g.pinch, ma, mb); g.pinch = Math.max(8, d); g.a = ma; g.b = mb; return; }
    if (!g.moved && Math.hypot(a - g.a0, b - g.b0) < g.tol) return;
    if (!g.moved) { g.moved = true; if (g.pt >= 0) { g.snap = JSON.stringify(spec); sel = g.pt; } }
    if (g.pt >= 0) { const [x, z] = toMap(a, b), p = spec.pts[g.pt]; p.x = Math.max(-MAP_LIM, Math.min(MAP_LIM, x)); p.z = Math.max(-MAP_LIM, Math.min(MAP_LIM, z)); changed(false); } else pan(a - g.a, b - g.b);
    g.a = a; g.b = b;
  });
  function pan(da, db) { view.x -= (da * cosR + db * sinR) / view.k; view.z -= (-da * sinR + db * cosR) / view.k; view.x = Math.max(-MAP_LIM, Math.min(MAP_LIM, view.x)); view.z = Math.max(-MAP_LIM, Math.min(MAP_LIM, view.z)); draw(); }
  const up = e => {
    if (!ptrs.delete(e.pointerId) || !g) return;
    if (g.pinch) { if (!ptrs.size) g = null; return; }
    const q = g; g = null;
    if (e.type === 'pointercancel') { if (q.snap) { spec = JSON.parse(q.snap); changed(); } return; }
    if (q.pt >= 0) {
      if (!q.moved) { sel = q.pt; tab = 'path'; changed(); return; }
      msg(''); const p = spec.pts[q.pt], s = settle(p.x, p.z), near = s && spec.pts.some((o, i) => i !== q.pt && Math.abs(i - q.pt) === 1 && Math.hypot(o.x - s.x, o.z - s.z) < 12);
      if (!s || near) { spec = JSON.parse(q.snap); if (near) msg('Está muy pegado a otro punto'); } else { undo.push(q.snap); p.x = s.x; p.z = s.z; if (!onRoad(p)) { p.s = 0; const n = spec.pts[q.pt + 1] || (spec.closed ? spec.pts[0] : null); if (n) n.s = 0; } water(p); }
      changed(); return;
    }
    if (q.moved) return;
    const i = hitLeg(q.a0, q.b0, 9);   // tocar la línea mete un punto en el medio; el resto del mapa agrega al final
    addPoint(...toMap(q.a0, q.b0), i >= 0 ? i + 1 : spec.pts.length);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...at(e)); }, { passive: false });
  root.addEventListener('wheel', e => e.stopPropagation(), { passive: true });

  // ---------- buscador ----------
  const ICON = { cruce: '✚', altura: '📍', lugar: '★' };
  function closeRes() { results = []; resEl.innerHTML = ''; }
  function find() {
    results = calles.search(qEl.value); resSel = 0;
    resEl.innerHTML = results.length ? results.map((r, i) => `<button data-r="${i}" class="${i ? '' : 'sel'}">${ICON[r.kind]} ${esc(r.txt)}</button>`).join('') : qEl.value.trim().length > 1 ? '<p>No encontré esa dirección. Probá con dos calles ("Jujuy y Mendoza") o una calle y altura ("Córdoba 850").</p>' : '';
  }
  function take(r) {
    if (!r) return;
    closeRes(); view.x = r.x; view.z = r.z; view.k = Math.max(view.k, .9);
    if (addPoint(r.x, r.z, spec.pts.length, true)) qEl.value = ''; draw();
  }
  qEl.addEventListener('input', find);
  qEl.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); if (!results.length) find(); take(results[resSel]); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) { e.preventDefault(); resSel = (resSel + (e.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length; resEl.querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i === resSel)); }
  });

  // ---------- panel ----------
  const opts = (key, list) => `<div class="row">${list.map((t, i) => `<button data-set="${key}" data-v="${i}" class="${spec[key] === i ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const chk = (key, t) => `<label class="chk"><input type="checkbox" data-chk="${key}" ${spec[key] ? 'checked' : ''}>${t}</label>`;
  function editHtml(i) {
    const p = spec.pts[i], n = spec.pts.length, arr = i > 0 || spec.closed;
    return `<div class="edit">
      ${arr ? `<div><p class="h">Cómo se llega acá</p><div class="row"><button data-leg="1" class="${p.s ? 'on' : ''}">Por las calles</button><button data-leg="0" class="${p.s ? '' : 'on'}">Derecho, a campo</button></div></div>` : ''}
      ${arr ? `<div><p class="h">Tamaño del aro</p><div class="row">${SIZES.map(([t], k) => `<button data-size="${k}" class="${p.r === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>` : ''}
      ${i === 0 ? `<div><p class="h">Hacia dónde larga: ${spec.ang < 0 ? 'automático' : 'a mano'}</p><div class="row"><button data-ang="-3">↺ Girar</button><button data-ang="0" class="${spec.ang < 0 ? 'on' : ''}">Automático</button><button data-ang="3">Girar ↻</button></div></div>` : ''}
      <div class="row">${i ? '<button data-mv="first">🟢 Es la largada</button>' : ''}${i < n - 1 && !spec.closed ? '<button data-mv="last">🏁 Es la llegada</button>' : ''}</div>
      <div class="row"><button data-mv="up" ${i ? '' : 'disabled'}>▲ Antes</button><button data-mv="down" ${i < n - 1 ? '' : 'disabled'}>▼ Después</button><button data-mv="del">Quitar</button></div></div>`;
  }
  function panel() {
    root.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const keep = body.scrollTop;
    if (tab === 'path') {
      body.innerHTML = `<h4>Nombre de la carrera</h4><input type="text" data-txt="name" maxlength="${NAME_MAX}" value="${esc(spec.name)}" placeholder="Ej.: La vuelta del arroyo">
        <h4>Tipo</h4><div class="row"><button data-set="closed" data-v="0" class="${spec.closed ? '' : 'on'}">De punta a punta</button><button data-set="closed" data-v="1" class="${spec.closed ? 'on' : ''}">Circuito cerrado</button></div>
        ${spec.closed ? `<div class="row" style="align-items:center;margin-top:7px"><button data-lap="-1">−</button><b style="flex:2;text-align:center">${spec.laps} ${spec.laps > 1 ? 'vueltas' : 'vuelta'}</b><button data-lap="1">+</button></div>` : ''}
        <h4>Puntos</h4>${spec.pts.length ? spec.pts.map((p, i) => `<div class="pt${i === sel ? ' sel' : ''}" data-p="${i}" title="${role(i)}"><i>${badge(i)}</i><span>${esc(calles.label(p.x, p.z))}</span><small>${i ? (legs[i - 1]?.street ? 'calle' : 'campo') + ' · ' + km(legs[i - 1]?.len || 0) : 'largada'}</small></div>${i === sel ? editHtml(i) : ''}`).join('')
          : `<p class="h">Tocá el mapa o escribí una dirección arriba. El primer punto es la largada y el último la llegada; los del medio son los puntos de control.</p><p class="h">Para ir por el medio del campo, tocá directamente ahí. Arrastrá un punto para moverlo, tocá la línea para meter otro en el medio y usá clic derecho para quitarlo.</p>
          <h4>O partí de una carrera que ya existe</h4><select data-base><option value="">Elegir…</option>${races.RACES.filter(r => !r.hidden).map(r => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select>`}`;
    } else if (tab === 'rules') {
      body.innerHTML = `<h4>Vehículos permitidos (uno o varios): autos o motos</h4><div class="row">${CARS.map(k => `<button data-car="${k}" style="flex:1 1 45%" class="${spec.cars.includes(k) ? 'on' : ''}">${k === 'f1' ? '🏎️ Fórmula 1 (3 escuderías)' : CAR_DEFS[k].icon + ' ' + esc(CAR_DEFS[k].name.replace(' de la Comuna', ''))}</button>`).join('')}</div>
        ${spec.cars.length > 1 ? `<div class="row" style="margin-top:7px"><button data-set="pick" data-v="0" class="${spec.pick ? '' : 'on'}">Cada uno elige</button><button data-set="pick" data-v="1" class="${spec.pick ? 'on' : ''}">Al azar</button></div>` : ''}
        <h4>Velocidad de los vehículos</h4>${opts('speed', SPEEDS.map(s => s[0]))}
        <h4>Turbo</h4>${opts('turbo', TURBOS)}
        <h4>Hora del día (solo la ven los que corren)</h4>${opts('hour', HOURS.map(s => s[0]))}
        <h4>Cuenta regresiva</h4>${opts('count', COUNTS.map(s => s + ' s'))}
        <h4>Reglas</h4>${chk('crash', 'Los vehículos se chocan entre sí')}${chk('dmg', 'Los choques rompen el vehículo')}${chk('heal', 'Cada aro repara un poco el vehículo')}${chk('draft', 'Rebufo: ir pegado atrás de otro da impulso')}${chk('last', 'El último va un poco más rápido')}${chk('signs', 'Carteles en las esquinas y banderines en el campo')}${spec.cars.includes('f1') ? chk('drs', 'Zonas de DRS en las rectas largas (Fórmula 1): a menos de 1 s del de adelante, Shift abre el alerón') : ''}
        <h4>Color</h4><div class="cols">${COLORS.map(k => `<button data-col="${k}" aria-label="Color ${k}" style="background:${k}" class="${spec.color === k ? 'on' : ''}"></button>`).join('')}</div>
        <h4>Descripción (opcional)</h4><input type="text" data-txt="desc" maxlength="${DESC_MAX}" value="${esc(spec.desc)}" placeholder="Lo que leen los demás en el círculo">`;
    } else {
      const bad = problem(spec), list = races.customs();
      body.innerHTML = `<h4>Código de tu carrera</h4>${bad ? `<p class="h">${bad}. Cuando el recorrido esté completo, acá aparece el código.</p>` : `<textarea class="code" id="rcCode" readonly>${encode(spec)}</textarea><div class="row" style="margin-top:6px"><button data-a="copy">Copiar código</button></div><p class="h">Guardalo donde quieras: trae el recorrido, los autos y las reglas. Si cambiás algo, el código cambia.</p>`}
        <h4>Cargar una carrera</h4><textarea class="code" id="rcPaste" maxlength="6000" placeholder="Pegá acá un código que empiece con PEY1-"></textarea><div class="row" style="margin-top:6px"><button data-a="loadpub">Cargar y publicar</button><button data-a="load">Cargar para editar</button></div>
        <h4>Carreras creadas en esta sala</h4>${list.length ? list.map(r => `<div class="rc"><span>${esc(r.name)}<small>de ${esc(r.by)} · ${km(r.len)}</small></span><button data-go="${r.id}" title="Ir al círculo de largada">Ir</button><button data-cp="${r.id}" title="Copiar el código">Copiar</button><button data-ed="${r.id}" title="Abrir una copia para editar">Editar</button>${races.canRemove(r) ? `<button data-rm="${r.id}" aria-label="Quitar de la sala">✕</button>` : ''}</div>`).join('') : '<p class="h">Todavía no hay ninguna.</p>'}`;
    }
    body.scrollTop = keep;
  }
  // las carreras fijas del juego como punto de partida
  function fromRace(r) {
    if (r.custom) return load(r.spec);
    const closed = r.laps > 1, P = r.route.map(([x, z]) => ({ x, z, r: 0, s: 1 })), pts = [];
    for (const p of P) { const l = pts[pts.length - 1]; if (!l || Math.hypot(l.x - p.x, l.z - p.z) >= 25) pts.push(p); }
    if (closed) pts.pop();
    load({ ...blank(), name: `${r.name} 2`.slice(0, NAME_MAX), color: r.color, cars: [r.car], closed, laps: r.laps, pts });
  }
  async function copy(t, ta) {
    try { await navigator.clipboard.writeText(t); msg('Código copiado'); return; } catch (e) { /* sin permiso: se copia a mano */ }
    const el = ta || Object.assign(document.createElement('textarea'), { value: t }); if (!ta) root.appendChild(el);
    el.focus(); el.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* nada */ } if (!ta) el.remove();
    msg(ok ? 'Código copiado' : ta ? 'Quedó seleccionado: copialo con Ctrl + C' : 'No se pudo copiar: abrí la carrera con Editar y copiá el código de arriba');
  }
  function publish() {
    const err = races.publish(spec); if (err) { msg(err); return; }
    tab = 'code'; panel(); msg('¡Publicada! Le avisé a toda la sala. Tocá "Ir" para ir al círculo de largada.');
  }
  function test() {
    const keep = JSON.stringify(spec); hide(false);
    const err = races.test(spec, ms => { const res = ms == null ? 'Prueba abandonada' : `Terminaste la prueba en ${races.fmt(ms)}`; api.back(() => { spec = JSON.parse(keep); open(); msg(res); }); });
    if (err) { open(); msg(err); } else { api.relock(); api.toast('Prueba: Q la termina y volvés a la Comuna'); }
  }
  const acts = {
    close: () => hide(true), zi: () => zoom(1.35), zo: () => zoom(1 / 1.35), fit, rev: reverse, pub: publish, test,
    snap: () => { snap = !snap; info(); }, undo: () => { if (undo.length) { spec = JSON.parse(undo.pop()); sel = -1; msg(''); changed(); } },
    clear: () => { save(); spec.pts = []; spec.ang = -1; sel = -1; msg('Borrado. Con Deshacer lo recuperás'); changed(); },
    copy: () => copy(encode(spec), $('#rcCode')),
    load: () => { const s = decode($('#rcPaste').value); if (s) { load(s); msg('Carrera cargada'); } else msg('Ese código no sirve: fijate que esté completo'); },
    loadpub: () => { const s = decode($('#rcPaste').value); if (s) { load(s); publish(); } else msg('Ese código no sirve: fijate que esté completo'); },
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button,.pt'); if (!b || b.disabled) return;
    const d = b.dataset, p = spec.pts[sel], set = f => { save(); msg(''); f(); changed(); };
    if (d.a) acts[d.a]();
    else if (d.tab) { tab = d.tab; msg(''); panel(); }
    else if (d.r) take(results[+d.r]);
    else if (d.p) { const i = +d.p; sel = sel === i ? -1 : i; if (sel >= 0) { const [a, q] = toScr(spec.pts[i].x, spec.pts[i].z); if (a < 40 || q < 60 || a > W - 40 || q > H - 60) { view.x = spec.pts[i].x; view.z = spec.pts[i].z; } } changed(); }
    else if (d.set) set(() => { spec[d.set] = +d.v; if (d.set === 'closed' && !+d.v) spec.laps = 1; });
    else if (d.lap) set(() => { spec.laps = Math.max(1, Math.min(MAX_LAPS, spec.laps + +d.lap)); });
    else if (d.car) set(() => { const has = spec.cars.includes(d.car); if (has && spec.cars.length === 1) { msg('Tiene que quedar al menos un vehículo'); return; } spec.cars = CARS.filter(k => k === d.car ? !has : spec.cars.includes(k)); });
    else if (d.col) set(() => { spec.color = d.col; });
    else if (d.leg && p) { set(() => { p.s = +d.leg; }); const g2 = legs[(sel || legs.length) - 1]; if (p.s && g2 && !g2.street) msg('Alguno de los dos puntos está lejos de las calles: el tramo queda a campo'); }
    else if (d.size && p) set(() => { p.r = +d.size; });
    else if (d.ang) set(() => { if (d.ang === '0') spec.ang = -1; else { const cur = spec.ang >= 0 ? spec.ang : legs.length ? Math.round(races.startDir(spec, legs) * 36 / Math.PI) : 0; spec.ang = ((cur - +d.ang) % 72 + 72) % 72; } });
    else if (d.mv) { const n = spec.pts.length - 1; ({ first: () => move(sel, 0), last: () => move(sel, n), up: () => move(sel, sel - 1), down: () => move(sel, sel + 1), del: () => delPoint(sel) })[d.mv](); }
    else { const r = races.RACES.find(q => q.id === (d.go || d.cp || d.ed || d.rm)); if (!r) { panel(); return; } if (d.go) { hide(true); api.goTo(r.circle[0], r.circle[1], r.h0); } else if (d.cp) copy(r.code); else if (d.ed) { load(r.spec); msg('Es una copia: la de la sala no cambia'); } else { races.unpublish(r.id); panel(); } }
  });
  root.addEventListener('input', e => { const k = e.target.dataset.txt; if (k) spec[k] = e.target.value; });
  root.addEventListener('change', e => {
    const t = e.target; if (t.dataset.chk) { save(); spec[t.dataset.chk] = t.checked ? 1 : 0; info(); }
    else if (t.dataset.base !== undefined && t.value) { const r = races.RACES.find(q => q.id === t.value); if (r) fromRace(r); }
  });
  // el teclado es del creador: nada de lo que se escribe acá mueve al personaje ni abre otros menús
  root.addEventListener('keydown', e => {
    e.stopPropagation();
    const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox';
    if (e.key === 'Escape') { e.preventDefault(); if (results.length) closeRes(); else hide(true); return; }
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); acts.undo(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && sel >= 0) { e.preventDefault(); delPoint(sel); }
  });
  addEventListener('resize', () => draw());

  function open() {
    on = true; root.classList.add('on'); api.release(); size(); closeRes(); msg('');
    changed(); if (!view.set) { view.set = true; fit(); }
    root.focus({ preventScroll: true });
  }
  function hide(relock) { if (!on) return; on = false; root.classList.remove('on'); ptrs.clear(); g = null; document.activeElement?.blur?.(); if (relock) api.relock(); }
  return { open, close: () => hide(true), get isOpen() { return on; } };
}
