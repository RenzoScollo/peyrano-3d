// Configuración de teclas del teclado (Opciones -> Jugabilidad -> Teclas del teclado)
// Mapea las teclas elegidas en fase captura a las teclas base que usa el juego y guarda todo en localStorage.
const KB_ACTIONS = [
  ['fwd', 'Avanzar / Acelerar', 'KeyW'],
  ['back', 'Retroceder / Frenar', 'KeyS'],
  ['left', 'Izquierda / Doblar izq.', 'KeyA'],
  ['right', 'Derecha / Doblar der.', 'KeyD'],
  ['jump', 'Saltar / Freno de mano', 'Space'],
  ['run', 'Correr / Turbo', 'ShiftLeft'],
  ['use', 'Subir, bajar y usar', 'KeyE'],
  ['act', 'Pegar / Disparar / Cargar nafta', 'KeyF'],
  ['reload', 'Recargar arma', 'KeyR'],
  ['swap', 'Alternar arma / puños', 'KeyX'],
  ['inv', 'Inventario', 'KeyI'],
  ['emo', 'Rueda de gestos', 'KeyG'],
  ['map', 'Mapa grande', 'KeyM'],
  ['horn', 'Bocina', 'KeyH'],
  ['paint', 'Cuerpo a tierra / Pintura / Sumergirse', 'KeyC'],
  ['voice', 'Hablar por voz (proximidad)', 'KeyK'],
  ['chat', 'Chat multijugador', 'KeyT'],
  ['roster', 'Lista de jugadores', 'Tab'],
  ['quit', 'Salir de minijuego / carrera', 'KeyQ'],
];

const LS = 'peyrano-teclas';
const DEF = () => Object.fromEntries(KB_ACTIONS.map(a => [a[0], a[2]]));
const SPECIAL_NAMES = {
  Space: 'Espacio',
  ShiftLeft: 'Shift izq.',
  ShiftRight: 'Shift der.',
  ControlLeft: 'Ctrl izq.',
  ControlRight: 'Ctrl der.',
  AltLeft: 'Alt izq.',
  AltRight: 'AltGr',
  Tab: 'Tab',
  Enter: 'Enter',
  NumpadEnter: 'Num Enter',
  Backspace: 'Retroceso',
  CapsLock: 'Bloq Mayús',
  ArrowUp: 'Flecha ↑',
  ArrowDown: 'Flecha ↓',
  ArrowLeft: 'Flecha ←',
  ArrowRight: 'Flecha →',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
};

function keyName(code) {
  if (!code) return 'sin asignar';
  if (SPECIAL_NAMES[code]) return SPECIAL_NAMES[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return code;
}

const isTyping = el => !!(el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable));
const RESERVED = new Set(['F2', 'F3', 'Backquote']);

export function createKeybinds({ optsEl, active, onChange }) {
  let map = DEF();
  try {
    const o = JSON.parse(localStorage.getItem(LS) || 'null');
    if (o) for (const a of KB_ACTIONS) if (typeof o[a[0]] === 'string') map[a[0]] = o[a[0]];
  } catch (e) {}
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(map)); } catch (e) {} };

  const physToCanon = new Map();
  const disabledDefaults = new Set();
  function rebuild() {
    physToCanon.clear();
    disabledDefaults.clear();
    const usedPhys = new Set();
    for (const [id, , defCode] of KB_ACTIONS) {
      const bound = map[id];
      if (bound) {
        usedPhys.add(bound);
        if (bound !== defCode) physToCanon.set(bound, defCode);
      }
    }
    for (const [id, , defCode] of KB_ACTIONS) {
      if (map[id] !== defCode && !usedPhys.has(defCode)) {
        disabledDefaults.add(defCode);
      }
    }
  }
  rebuild();

  // Estilos y modal (#keyCfg) siguiendo la estética de #padCfg
  const css = document.createElement('style');
  css.textContent = `#keyCfg{position:fixed;inset:0;display:none;align-items:center;justify-content:center;z-index:60;background:rgba(5,8,12,.6)}
  #keyCfg .kc{background:rgba(14,20,28,.97);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:16px 18px;color:#fff;width:min(560px,94vw);max-height:90vh;overflow:auto;font-size:13.5px}
  #keyCfg h3{margin:0 0 4px;font-size:18px}#keyCfg .ks{opacity:.72;font-size:12px;margin-bottom:10px}
  #keyCfg .kr{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07)}
  #keyCfg .kr span{flex:1}#keyCfg .kr b{min-width:130px;text-align:right;color:#f2c21b;font-weight:700}
  #keyCfg .kr.wait b{color:#5ec8ff;animation:kcB .5s infinite alternate}@keyframes kcB{to{opacity:.35}}
  #keyCfg button{background:#2a3441;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:7px;padding:5px 10px;cursor:pointer;font-weight:700}
  #keyCfg button:hover{background:#384556}#keyCfg .kb{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}`;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.id = 'keyCfg';
  document.body.appendChild(box);
  let open = false, waitFor = null;

  function draw() {
    box.innerHTML = `<div class="kc"><h3>⌨️ Teclas del teclado</h3>
      <div class="ks">Tocá <b>Cambiar</b> y apretá la tecla que quieras para esa acción. Esc cancela. También siguen funcionando las flechas para moverte si no las reasignás.</div>
      ${KB_ACTIONS.map(a => `<div class="kr${waitFor === a[0] ? ' wait' : ''}"><span>${a[1]}</span><b>${waitFor === a[0] ? 'Apretá una tecla…' : keyName(map[a[0]])}</b><button type="button" data-k="${a[0]}">Cambiar</button><button type="button" data-x="${a[0]}" title="Dejar sin tecla">✕</button></div>`).join('')}
      <div class="kb"><button type="button" data-a="reset">Restaurar</button><button type="button" data-a="close">Listo</button></div></div>`;
  }

  function show() { open = true; waitFor = null; draw(); box.style.display = 'flex'; }
  function close() { open = false; waitFor = null; box.style.display = 'none'; }

  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.k) { waitFor = b.dataset.k; }
    else if (b.dataset.x) { map[b.dataset.x] = ''; save(); rebuild(); onChange?.(); }
    else if (b.dataset.a === 'reset') { map = DEF(); save(); rebuild(); waitFor = null; onChange?.(); }
    else if (b.dataset.a === 'close') { close(); return; }
    draw();
  });

  // Interceptar teclas en fase captura: configuración del modal y remapeo transparente durante la partida
  const onKey = e => {
    if (open) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.type !== 'keydown') return;
      if (e.code === 'Escape') {
        if (waitFor) { waitFor = null; draw(); }
        else close();
        return;
      }
      if (waitFor && !RESERVED.has(e.code)) {
        for (const k in map) if (map[k] === e.code && k !== waitFor) map[k] = '';
        map[waitFor] = e.code;
        save();
        rebuild();
        waitFor = null;
        onChange?.();
        draw();
      }
      return;
    }

    if (!e.isTrusted || !active() || isTyping(e.target)) return;
    if (physToCanon.has(e.code)) {
      const canon = physToCanon.get(e.code);
      e.stopImmediatePropagation();
      if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow') || canon === 'Space' || canon === 'Tab')) {
        e.preventDefault();
      }
      window.dispatchEvent(new KeyboardEvent(e.type, {
        code: canon,
        key: canon,
        repeat: e.repeat,
        bubbles: true,
        cancelable: true,
      }));
    } else if (disabledDefaults.has(e.code)) {
      e.stopImmediatePropagation();
    }
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onKey, true);

  if (optsEl) {
    const slotBtn = optsEl.querySelector('#oKeysBtn');
    if (slotBtn) slotBtn.onclick = show;
  }

  function reset() {
    map = DEF();
    save();
    rebuild();
    waitFor = null;
    onChange?.();
    if (open) draw();
  }

  function isDefault() {
    const d = DEF();
    return Object.keys(d).every(k => map[k] === d[k]);
  }

  return { show, close, reset, isDefault, getKeyName: id => map[id] ? keyName(map[id]) : '—' };
}
