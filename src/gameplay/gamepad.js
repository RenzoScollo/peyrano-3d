// Mando (Xbox, PlayStation o cualquiera que reconozca el navegador). Cada acción se puede poner en el botón que quieras
// (Opciones → 🎮 BOTONES DEL MANDO); se guarda en este navegador. Los botones aprietan las mismas teclas del teclado,
// así anda en todo el juego. Para manejar, acelerar y frenar además son analógicos (de a poco según cuánto apretás).
// Fijos: stick izquierdo = caminar / doblar (analógico), stick derecho = cámara.
const ACTIONS = [
  ['acc', 'Acelerar', 'KeyW', 'b7'], ['brk', 'Frenar / reversa', 'KeyS', 'b6'],
  ['jump', 'Saltar / freno de mano', 'Space', 'b0'], ['use', 'Subir, bajar y usar (E)', 'KeyE', 'b1'],
  ['turbo', 'Turbo / DRS (Shift)', 'ShiftLeft', 'b2'], ['run', 'Correr (Shift)', 'ShiftLeft', 'b10'],
  ['r', 'Recargar / volver al último aro (R)', 'KeyR', 'b3'], ['f', 'Disparar / cargar nafta (F)', 'KeyF', 'b5'],
  ['q', 'Salir del juego o carrera (Q)', 'KeyQ', 'b4'], ['horn', 'Bocina (H)', 'KeyH', 'b13'],
  ['ready', 'Listo en las carreras (L)', 'KeyL', 'b12'], ['emo', 'Gestos (G)', 'KeyG', 'b14'],
  ['inv', 'Inventario (I)', 'KeyI', 'b15'], ['paint', 'Cuerpo a tierra / Pintura (C)', 'KeyC', 'b11'],
  ['map', 'Mapa (M)', 'KeyM', 'b8'], ['pause', 'Pausa', 'Escape', 'b9'],
];
const BNAME_PS = ['✕ (Cruz)', '○ (Círculo)', '□ (Cuadrado)', '△ (Triángulo)', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3 (Stick izq.)', 'R3 (Stick der.)', 'Cruz ↑', 'Cruz ↓', 'Cruz ←', 'Cruz →', 'Botón PS'];
const BNAME_XBOX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View / Back', 'Menu / Start', 'LS (Stick izq.)', 'RS (Stick der.)', 'D-Pad ↑', 'D-Pad ↓', 'D-Pad ←', 'D-Pad →', 'Botón Xbox'];
const DZ = .16, LS = 'peyrano-mando', LS_TYPE = 'peyrano-mando-tipo';
const DEF = () => Object.fromEntries(ACTIONS.map(a => [a[0], a[3]]));

export function createGamepad({ look, playing, onMenuA, onConnect, optsEl }) {
  let map = DEF();
  let padType = 'xbox';
  try { const t = localStorage.getItem(LS_TYPE); if (t === 'ps' || t === 'xbox') padType = t; } catch (e) {}
  try { const o = JSON.parse(localStorage.getItem(LS) || 'null'); if (o) for (const a of ACTIONS) if (typeof o[a[0]] === 'string') map[a[0]] = o[a[0]]; } catch (e) {}
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(map)); } catch (e) {} };
  const saveType = () => { try { localStorage.setItem(LS_TYPE, padType); } catch (e) {} };
  // "b7" = botón 7 · "a5:-1:1" = eje 5, que en reposo vale -1 y se aprieta hacia +1 (mandos que traen los gatillos como ejes)
  const bindName = b => {
    const names = padType === 'ps' ? BNAME_PS : BNAME_XBOX;
    return !b ? 'sin asignar' : b[0] === 'b' ? (names[+b.slice(1)] || 'Botón ' + b.slice(1)) : `Eje ${b.split(':')[0].slice(1)} ${+b.split(':')[2] > 0 ? '+' : '−'}`;
  };
  function val(p, b){
    if (!b) return 0;
    if (b[0] === 'b'){ const x = p.buttons[+b.slice(1)]; return x ? (x.value || (x.pressed ? 1 : 0)) : 0; }
    const [i, rest, dir] = b.slice(1).split(':').map(Number), v = p.axes[i] ?? rest;
    return Math.max(0, Math.min(1, (v - rest) / (dir - rest)));
  }

  const on = {}, count = {};
  const fire = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true, cancelable: true }));
  // varias fuentes pueden apretar la misma tecla (stick arriba y gatillo = W): se suelta cuando la suelta la última
  function set(src, code, v){
    const k = src + ':' + code; if (!!on[k] === v) return; on[k] = v;
    const n = (count[code] || 0) + (v ? 1 : -1); count[code] = Math.max(0, n);
    if (v && n === 1) fire(code, true); else if (!v && n <= 0) fire(code, false);
  }
  function releaseAll(){ for (const k in on) if (on[k]){ const i = k.indexOf(':'); set(k.slice(0, i), k.slice(i + 1), false); } }
  const dz = v => Math.abs(v) < DZ ? 0 : (v - Math.sign(v) * DZ) / (1 - DZ);
  let had = false, menuA = false, drive = { st: null, thr: null }, padId = '';
  addEventListener('gamepadconnected', e => onConnect?.(e.gamepad?.id || 'Mando'));

  // ---------- panel para elegir los botones ----------
  const css = document.createElement('style');
  css.textContent = `#padCfg{position:fixed;inset:0;display:none;align-items:center;justify-content:center;z-index:60;background:rgba(5,8,12,.6)}
  #padCfg .pc{background:rgba(14,20,28,.97);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:16px 18px;color:#fff;width:min(560px,94vw);max-height:90vh;overflow:auto;font-size:13.5px}
  #padCfg h3{margin:0 0 4px;font-size:18px}#padCfg .ps{opacity:.7;font-size:12px;margin-bottom:10px}
  #padCfg .pr{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07)}
  #padCfg .pr span{flex:1}#padCfg .pr b{min-width:150px;text-align:right;color:#f2c21b;font-weight:700}
  #padCfg .pr.wait b{color:#5ec8ff;animation:pcB .5s infinite alternate}@keyframes pcB{to{opacity:.35}}
  #padCfg button{background:#2a3441;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:7px;padding:5px 10px;cursor:pointer;font-weight:700}
  #padCfg button:hover{background:#384556}#padCfg .pb{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
  #padCfg .pad-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 6px}
  #padCfg .pad-opt{display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.18);text-align:center;transition:transform .14s,border-color .14s,background .14s}
  #padCfg .pad-opt:hover{transform:translateY(-2px)}
  #padCfg .pad-opt.ps:hover,#padCfg .pad-opt.ps.sel{border-color:#3b82f6;background:rgba(59,130,246,.16)}
  #padCfg .pad-opt.xbox:hover,#padCfg .pad-opt.xbox.sel{border-color:#22c55e;background:rgba(34,197,94,.16)}
  #padCfg .pad-ico{font-size:28px;line-height:1}
  #padCfg .pad-title{font-size:17px;font-weight:800;letter-spacing:.4px}
  #padCfg .pad-sub{font-size:12px;opacity:.8;font-weight:500}
  #padCfg .pad-tag{font-size:10px;padding:2px 8px;border-radius:99px;background:rgba(242,194,27,.2);color:#f2c21b;border:1px solid rgba(242,194,27,.5);margin-top:2px}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'padCfg'; document.body.appendChild(box);
  let open = false, view = 'pick', waitFor = null, waitBase = null;
  function draw(){
    const padStatus = padId ? 'Mando: ' + padId.replace(/[<>&]/g, '').slice(0, 60) : 'No veo ningún mando: conectalo y apretá cualquier botón.';
    if (view === 'pick') {
      box.innerHTML = `<div class="pc"><h3>🎮 Elegí tu control</h3>
        <div class="ps">${padStatus}<br>Seleccioná el tipo de control que vas a usar para ver y configurar sus botones.</div>
        <div class="pad-grid">
          <button type="button" class="pad-opt ps${padType === 'ps' ? ' sel' : ''}" data-pad="ps">
            <span class="pad-ico">🎮</span>
            <span class="pad-title">PlayStation</span>
            <span class="pad-sub">✕ ○ □ △ · L1/L2 · R1/R2</span>
            ${padType === 'ps' ? '<span class="pad-tag">Seleccionado</span>' : ''}
          </button>
          <button type="button" class="pad-opt xbox${padType === 'xbox' ? ' sel' : ''}" data-pad="xbox">
            <span class="pad-ico">🕹️</span>
            <span class="pad-title">Xbox</span>
            <span class="pad-sub">A B X Y · LB/LT · RB/RT</span>
            ${padType === 'xbox' ? '<span class="pad-tag">Seleccionado</span>' : ''}
          </button>
        </div>
        <div class="pb"><button data-a="close">Volver</button></div></div>`;
      return;
    }
    const labelType = padType === 'ps' ? 'PlayStation' : 'Xbox';
    box.innerHTML = `<div class="pc"><h3>🎮 Botones del mando · ${labelType}</h3>
      <div class="ps">${padStatus}<br>Tocá <b>Cambiar</b> y apretá el botón (o gatillo) que quieras para esa acción. Esc cancela. Los sticks son fijos: el izquierdo camina y dobla, el derecho mueve la cámara.</div>
      ${ACTIONS.map(a => `<div class="pr${waitFor === a[0] ? ' wait' : ''}"><span>${a[1]}</span><b>${waitFor === a[0] ? 'Apretá un botón…' : bindName(map[a[0]])}</b><button data-k="${a[0]}">Cambiar</button><button data-x="${a[0]}" title="Dejar sin botón">✕</button></div>`).join('')}
      <div class="pb"><button data-a="pick">Cambiar control</button><button data-a="reset">Restaurar</button><button data-a="close">Listo</button></div></div>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pad){ padType = b.dataset.pad; saveType(); view = 'cfg'; waitFor = null; }
    else if (b.dataset.a === 'pick'){ view = 'pick'; waitFor = null; }
    else if (b.dataset.k){ waitFor = b.dataset.k; waitBase = null; }
    else if (b.dataset.x){ map[b.dataset.x] = ''; save(); }
    else if (b.dataset.a === 'reset'){ map = DEF(); save(); waitFor = null; }
    else if (b.dataset.a === 'close'){ close(); return; }
    draw();
  });
  addEventListener('keydown', e => { if (open && e.code === 'Escape'){ e.stopImmediatePropagation(); e.preventDefault(); if (waitFor){ waitFor = null; draw(); } else close(); } }, true);
  function show(){ open = true; view = 'pick'; waitFor = null; releaseAll(); draw(); box.style.display = 'flex'; }
  function close(){ open = false; waitFor = null; box.style.display = 'none'; }
  if (optsEl){   // botón en Opciones (usa el slot dentro de Jugabilidad si existe)
    const slotBtn = optsEl.querySelector('#oGamepadBtn');
    if (slotBtn) slotBtn.onclick = show;
    else {
      const btn = document.createElement('button'); btn.className = 'mb sm'; btn.type = 'button'; btn.textContent = '🎮 BOTONES DEL MANDO';
      btn.style.cssText = 'display:block;margin:10px auto 0;width:260px';
      btn.onclick = show;
      const btns = optsEl.querySelector('.btns'); optsEl.insertBefore(btn, btns || null);
    }
  }
  // esperando un botón: el primero que se apriete (o el eje que se mueva mucho desde donde estaba) queda para esa acción
  function capture(p){
    const now = { b: p.buttons.map(x => !!(x.pressed || x.value > .5)), a: [...p.axes] };
    if (!waitBase){ waitBase = now; return; }   // lo que ya estaba apretado al tocar "Cambiar" no cuenta
    let got = '';
    now.b.forEach((v, i) => { if (!got && v && !waitBase.b[i]) got = 'b' + i; });
    if (!got) now.a.forEach((v, i) => { const r = waitBase.a[i] ?? 0; if (!got && i > 3 && Math.abs(v - r) > .6) got = `a${i}:${Math.round(r)}:${v > r ? 1 : -1}`; });   // ejes 0-3: los sticks
    if (!got) return;
    for (const k in map) if (map[k] === got && k !== waitFor && !(ACTIONS.find(a => a[0] === k)[2] === ACTIONS.find(a => a[0] === waitFor)[2])) map[k] = '';   // un botón, una acción
    map[waitFor] = got; save(); waitFor = null; draw();
  }

  function update(dt){
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    let p = null; for (const g of list || []) if (g && g.connected && g.axes?.length >= 2){ p = g; break; }
    if ((p?.id || '') !== padId){ padId = p?.id || ''; if (open) draw(); }
    if (!p){ if (had){ releaseAll(); had = false; } drive = { st: null, thr: null }; return; }
    had = true;
    if (open){ releaseAll(); drive = { st: null, thr: null }; if (waitFor) capture(p); return; }
    const ax = i => dz(p.axes[i] || 0);
    const lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3);
    if (!playing()){   // en el menú: el botón de saltar juega
      const a = val(p, map.jump) > .5; if (a && !menuA) onMenuA?.(); menuA = a;
      releaseAll(); drive = { st: null, thr: null }; return;
    }
    const acc = val(p, map.acc), brk = val(p, map.brk);
    for (const a of ACTIONS) if (a[0] !== 'acc' && a[0] !== 'brk') set(a[0], a[2], val(p, map[a[0]]) > .5);
    set('acc', 'KeyW', acc > .12); set('brk', 'KeyS', brk > .12);
    set('s', 'KeyA', lx < -.5); set('s', 'KeyD', lx > .5); set('s', 'KeyW', ly < -.5); set('s', 'KeyS', ly > .5);
    // analógico para manejar: el centro del stick es más fino que las puntas
    const curve = v => Math.sign(v) * Math.pow(Math.abs(v), 1.6);
    drive = { st: lx ? -curve(lx) : null, thr: acc > .05 || brk > .05 ? acc - brk : ly ? -ly : null };
    if (rx || ry) look(curve(rx) * dt * 820, curve(ry) * dt * 620);
  }
  function reset(){ map = DEF(); save(); waitFor = null; if (open) draw(); }
  function isDefault(){ const d = DEF(); return Object.keys(d).every(k => map[k] === d[k]); }
  return { update, releaseAll, show, reset, isDefault, get drive(){ return drive; } };
}
