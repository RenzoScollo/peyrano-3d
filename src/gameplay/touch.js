// Controles táctiles para jugar desde el celular o la tablet.
// · Joystick a la izquierda (aparece donde apoyás el pulgar): caminar / doblar / inclinar el helicóptero.
// · Arrastrar el dedo en el resto de la pantalla mueve la cámara; pellizcar con dos dedos hace zoom.
// · Botones a la derecha según lo que estés haciendo (a pie, en auto, en helicóptero, en un minijuego) y arriba a la izquierda
//   pausa, mapa, chat y abandonar. Tocar el cartel de abajo ("E: ...") es lo mismo que apretar E.
// No hay lógica de juego acá: todo se traduce a las mismas teclas que usa la compu (KeyW, Space, KeyE...).

export function isTouchDevice(){
  try { return matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches); }
  catch (e) { return false; }
}

// Si el celular está parado (o tiene la rotación automática bloqueada, o es un iPhone que no deja forzarla),
// mientras se juega giramos todo el juego 90° por CSS: se ve acostado igual. viewSize() da el ancho y alto "de juego".
export const isRot90 = () => !!document.body?.classList.contains('rot90');
export const viewSize = () => isRot90() ? [innerHeight, innerWidth] : [innerWidth, innerHeight];

export function createTouch({ canvas, look, zoom, pause, toggleFP, state }){
  document.body.classList.add('touch');
  const css = document.createElement('style');
  css.textContent = `
  body.touch{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
  body.touch canvas#game{touch-action:none}
  body.touch #menu{overflow-y:auto;align-items:flex-start;padding-top:12px;padding-bottom:12px}
  body.touch #hud{display:none !important}
  body.touch #mini{top:8px;right:8px;bottom:auto;width:90px;height:90px}
  body.touch #carhud,body.touch #helihud{top:56px;bottom:auto;left:8px;transform:scale(.72);transform-origin:top left}
  body.touch #mpHud{display:none !important}
  body.touch #mpChat{bottom:auto;top:62px}
  body.touch #prompt{pointer-events:auto;cursor:pointer;bottom:84px;font-size:13px;max-width:46vw;text-align:center}
  #tc{position:fixed;inset:0;pointer-events:none;z-index:30;display:none;font-family:system-ui,Segoe UI,sans-serif}
  #tc.on{display:block}
  #tcJoy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.45);display:none}
  #tcJoy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 2px 8px rgba(0,0,0,.4)}
  #tcHint{position:absolute;left:28px;bottom:28px;width:110px;height:110px;border-radius:50%;border:2px dashed rgba(255,255,255,.35);color:rgba(255,255,255,.6);font-size:12px;display:flex;align-items:center;justify-content:center;text-align:center}
  #tcBtns{position:absolute;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;flex-direction:row-reverse;flex-wrap:wrap-reverse;width:210px;gap:8px;align-items:center;justify-content:flex-start}
  #tcTop{position:absolute;left:max(10px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));display:flex;gap:6px;z-index:35}
  #tc button{pointer-events:auto;border:2px solid rgba(255,255,255,.55);background:rgba(14,20,28,.55);color:#fff;font-weight:800;border-radius:50%;width:54px;height:54px;font-size:12px;line-height:1.05;padding:0;touch-action:none;-webkit-tap-highlight-color:transparent;text-shadow:0 1px 2px #000}
  #tc button.big{width:72px;height:72px;font-size:14px;background:rgba(40,120,60,.55)}
  #tc button.red{background:rgba(150,40,35,.6)}
  #tc button.down{background:rgba(255,225,74,.75);color:#111;text-shadow:none}
  #tc button.on{background:rgba(63,209,106,.7);color:#111;text-shadow:none}
  #tcTop button{width:40px;height:40px;border-radius:10px;font-size:16px}
  #tcTop button.fp{width:auto;padding:0 10px;font-size:12px;letter-spacing:.3px}
  #tcTop button.q{width:auto;padding:0 12px;font-size:13px;background:rgba(150,40,35,.7)}
  #tcEmo{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:190px;display:none;gap:8px}
  #tcEmo.on{display:flex}
  #tcEmo button{width:50px;height:50px;font-size:24px}
  #tcRot{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:none;z-index:70;background:rgba(12,18,26,.92);color:#fff;padding:14px 20px;border-radius:12px;font-size:16px;font-weight:700;text-align:center;pointer-events:none}
  body.rot90{position:fixed;left:0;top:0;transform-origin:0 0;transform:rotate(90deg) translateY(-100%);overflow:hidden}
  @media (max-height:520px){
    body.touch #menu .card{padding:14px 18px;margin:auto 0}
    body.touch #menu h1{font-size:32px;letter-spacing:4px} body.touch #menu h2{font-size:20px;margin-bottom:8px}
    body.touch #menu .sub{margin-bottom:8px}
    body.touch #menu button.mb{margin:6px 0;padding:8px 0;font-size:16px}
    body.touch #opts .row{margin:5px 0}
  }`;
  document.head.appendChild(css);

  const root = document.createElement('div'); root.id = 'tc';
  root.innerHTML = `<div id="tcHint">mové con<br>el pulgar</div><div id="tcJoy"><i></i></div><div id="tcTop"></div><div id="tcEmo"></div><div id="tcBtns"></div>`;
  document.body.appendChild(root);
  const joyEl = root.querySelector('#tcJoy'), knob = joyEl.querySelector('i'), hintEl = root.querySelector('#tcHint');
  const btnsEl = root.querySelector('#tcBtns'), topEl = root.querySelector('#tcTop'), emoEl = root.querySelector('#tcEmo');

  // ---------- teclas simuladas (cada tecla puede estar apretada por varias fuentes: joystick, botón...) ----------
  const fire = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true, cancelable: true }));
  const held = new Map();
  function hold(src, code, on){
    let s = held.get(code); if (!s){ s = new Set(); held.set(code, s); }
    const was = s.size > 0; if (on) s.add(src); else s.delete(src);
    if (was !== s.size > 0) fire(code, s.size > 0);
  }
  const tap = code => { fire(code, true); setTimeout(() => fire(code, false), 80); };
  const activeHoldPtrs = new Map();   // pointerId -> () => void
  function releaseAll(){ for (const [code, s] of held) if (s.size){ s.clear(); fire(code, false); } activeHoldPtrs.clear(); running = false; }

  // ---------- joystick y cámara ----------
  let joy = null;            // { id, x0, y0, dx, dy }
  const looks = new Map();   // dedos que mueven la cámara: id -> { x, y }
  let pinch = 0, running = false, mode = 'foot';
  const JR = 55;
  const JOY_CODES = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  function applyJoy(){
    const want = new Set();
    if (joy){
      const mx = joy.dx / JR, my = joy.dy / JR, T = .32;
      if (mode === 'heli'){
        if (my < -T) want.add('ArrowUp'); if (my > T) want.add('ArrowDown'); if (mx < -T) want.add('ArrowLeft'); if (mx > T) want.add('ArrowRight');
      } else {
        if (my < -T) want.add('KeyW'); if (my > T) want.add('KeyS'); if (mx < -T) want.add('KeyA'); if (mx > T) want.add('KeyD');
      }
    }
    for (const c of JOY_CODES) hold('joy', c, want.has(c));
  }
  // coordenadas del dedo en el "marco de juego" (si giramos la pantalla por CSS, se rotan igual que el dibujo)
  const P = t => isRot90() ? { x: t.clientY, y: innerWidth - t.clientX } : { x: t.clientX, y: t.clientY };
  const inJoyZone = (x, y) => { const [w, h] = viewSize(); return x < w * .42 && y > h * .3; };
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    for (const t of e.changedTouches){
      const q = P(t);
      if (!joy && inJoyZone(q.x, q.y)){
        joy = { id: t.identifier, x0: q.x, y0: q.y, dx: 0, dy: 0 };
        joyEl.style.display = 'block'; joyEl.style.left = q.x + 'px'; joyEl.style.top = q.y + 'px'; knob.style.transform = '';
        hintEl.style.display = 'none';
      } else looks.set(t.identifier, q);
    }
    pinch = 0;
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches){
      if (joy && t.identifier === joy.id){
        const q = P(t);
        let dx = q.x - joy.x0, dy = q.y - joy.y0; const l = Math.hypot(dx, dy);
        if (l > JR){ dx *= JR / l; dy *= JR / l; }
        joy.dx = dx; joy.dy = dy; knob.style.transform = `translate(${dx}px,${dy}px)`; applyJoy();
      }
    }
    if (looks.size >= 2){   // pellizco: zoom
      const [a, b] = [...looks.keys()].slice(0, 2).map(id => [...e.touches].find(t => t.identifier === id)).filter(Boolean);
      if (a && b){ const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zoom(pinch / d); pinch = d; }
      for (const t of e.touches) if (looks.has(t.identifier)) looks.set(t.identifier, P(t));
      return;
    }
    for (const t of e.changedTouches){
      const p = looks.get(t.identifier); if (!p) continue;
      const q = P(t); look(q.x - p.x, q.y - p.y); p.x = q.x; p.y = q.y;
    }
  }, { passive: false });
  const end = e => {
    for (const t of e.changedTouches){
      if (joy && t.identifier === joy.id){ joy = null; joyEl.style.display = 'none'; applyJoy(); }
      looks.delete(t.identifier);
    }
    pinch = 0;
  };
  canvas.addEventListener('touchend', end); canvas.addEventListener('touchcancel', end);

  // el cartel de abajo ("E: subir al auto", "E: empezar"...) se toca
  const promptEl = document.getElementById('prompt');
  promptEl?.addEventListener('click', () => tap('KeyE'));

  // ---------- botones ----------
  // [tecla, texto, tipo: 'hold' (mantener) | 'tap' | 'run' (prende y apaga correr) | 'emo' (abre los gestos), clase]
  function buttonsFor(s){
    if (s.flying) return [['KeyW', '⬆<br>Subir', 'hold', 'big'], ['KeyS', '⬇<br>Bajar', 'hold'], ['KeyE', 'Bajarse', 'tap', 'red'], ['KeyA', '⟲<br>Girar', 'hold'], ['KeyD', '⟳<br>Girar', 'hold']];
    if (s.driving){
      const b = [['KeyW', '⬆<br>Acelerar', 'hold', 'big'], ['KeyS', '⬇<br>Freno', 'hold'], ['ShiftLeft', s.bike ? '🏍️<br>Willy' : '🔥<br>Turbo', 'hold'], ['Space', 'Freno<br>mano', 'hold'], ['KeyH', '📯', 'tap'], ['KeyE', 'Bajar', 'tap', 'red']];
      if (s.racing) b.push(['KeyR', 'R<br>Volver', 'hold']);
      if (s.tow) b.push(['KeyF', 'Grúa', 'tap', 'big']);
      return b;
    }
    if (s.riding && s.bike) return [['KeyE', 'Bajar', 'tap', 'red'], ['Digit1', '🏍️<br>Adelante', 'tap']];
    if (s.riding) return [['KeyE', 'Bajar', 'tap', 'red'], ['Digit1', '🛞<br>Volante', 'tap'], ['Digit2', 'Asiento<br>2', 'tap'], ['Digit3', 'Asiento<br>3', 'tap'], ['Digit4', 'Asiento<br>4', 'tap']];
    if (s.social) return [['KeyE', 'E', 'tap', 'big']];
    if (s.pen) return [['Space', 'Espacio', 'hold', 'big']];
    if (s.game) return [['Space', 'Saltar', 'hold', 'big'], ['KeyE', 'E', 'tap']];
    const shoot = s.armed ? ['KeyF', '🔫<br>Disparar', 'hold', 'red'] : ['KeyF', s.holding ? '🏏<br>Pegar' : '👊<br>Pegar', 'tap', 'red'];
    const b = [['Space', s.rag ? 'Levan-<br>tarse' : 'Saltar', 'hold', 'big'], shoot, ['KeyE', 'E<br>Acción', 'tap'], ['run', '🏃<br>Correr', 'run'], ['KeyC', '⬇️<br>Tierra', 'tap', s.prone ? 'on' : ''], ['KeyG', '😀<br>Gestos', 'tap']];
    if (s.armed) b.push(['KeyZ', '🎯<br>Apuntar', 'tap'], ['KeyR', '🔄<br>Recargar', 'tap']);
    return b;
  }
  function topFor(s){
    const b = [['pause', '⏸', 'pause'], ['KeyM', '🗺', 'tap'], ['fp', s.fp ? '👁 1P' : '👁 3P', 'fp', s.fp ? 'fp on' : 'fp']];
    if (s.connected) b.push(['KeyT', '💬', 'tap']);
    if (s.connected && s.voiceOn) b.push(['KeyK', s.talking ? '🟢 🎙' : '🎙️', 'hold', s.talking ? 'fp on' : 'fp']);
    if (s.game || s.social || s.testing) b.push(['KeyQ', '✖ Salir', 'tap', 'q']);
    return b;
  }
  const endHoldPtr = e => { const fn = activeHoldPtrs.get(e.pointerId); if (fn){ activeHoldPtrs.delete(e.pointerId); fn(); } };
  window.addEventListener('pointerup', endHoldPtr);
  window.addEventListener('pointercancel', endHoldPtr);
  function makeBtn([code, label, kind, cls]){
    const b = document.createElement('button'); b.innerHTML = label; if (cls) b.className = cls;
    const src = 'btn:' + code;
    let ptrCount = 0;
    const down = e => {
      e.preventDefault(); e.stopPropagation();
      if (kind === 'hold'){
        ptrCount++;
        b.classList.add('down');
        hold(src, code, true);
        activeHoldPtrs.set(e.pointerId, () => {
          ptrCount = Math.max(0, ptrCount - 1);
          if (ptrCount === 0){ b.classList.remove('down'); hold(src, code, false); }
        });
      } else if (kind === 'tap'){ b.classList.add('down'); tap(code); setTimeout(() => b.classList.remove('down'), 120); }
      else if (kind === 'pause'){ b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); if (pause) pause(); else tap('Escape'); }
      else if (kind === 'fp'){ b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); toggleFP?.(); }
      else if (kind === 'run'){
        running = !running;
        hold('run', 'ShiftLeft', running);
        fire('ShiftLeft', running);   // garantiza sincronización con keys.ShiftLeft
        b.classList.toggle('on', running);
      }
      else if (kind === 'emo'){ emoEl.classList.toggle('on'); }
    };
    b.addEventListener('pointerdown', down);
    b.addEventListener('contextmenu', e => e.preventDefault());
    if (kind === 'run' && running) b.classList.add('on');
    return b;
  }

  // ---------- acostado por software ----------
  let rotKey = '';
  function checkRot(){
    const B = document.body, want = B.classList.contains('tcplay') && innerHeight > innerWidth * 1.05;
    const k = want ? innerWidth + 'x' + innerHeight : '';
    if (k === rotKey) return;
    const changed = want !== isRot90();
    rotKey = k; B.classList.toggle('rot90', want);
    B.style.width = want ? innerHeight + 'px' : ''; B.style.height = want ? innerWidth + 'px' : '';
    if (changed){ releaseAll(); joy = null; joyEl.style.display = 'none'; looks.clear(); }
    window.dispatchEvent(new Event('resize'));   // el juego vuelve a medir el canvas con viewSize()
  }
  window.addEventListener('resize', checkRot);
  window.addEventListener('orientationchange', () => setTimeout(checkRot, 250));

  let key = '';
  function update(){
    const s = state();
    const show = s.gs === 'play' && !s.menu;
    root.classList.toggle('on', show); document.body.classList.toggle('tcplay', s.gs === 'play');
    checkRot();
    if (!show){ if (key){ releaseAll(); key = ''; joy = null; joyEl.style.display = 'none'; looks.clear(); emoEl.classList.remove('on'); } return; }
    const newMode = s.flying ? 'heli' : s.driving ? 'car' : s.riding ? 'ride' : 'foot';
    const k = [newMode, s.map, s.racing, s.testing, s.riding, s.bike, s.social, s.pen, s.game, s.connected, s.armed, s.holding, s.rag, s.fp].join('|');
    if (k === key) return;
    // cambió lo que estás haciendo: se sueltan las teclas y se arman los botones de nuevo
    releaseAll(); mode = newMode; key = k; applyJoy();
    btnsEl.innerHTML = ''; topEl.innerHTML = ''; emoEl.classList.remove('on');
    if (s.map){ topEl.appendChild(makeBtn(['KeyM', '✖', 'tap', 'q'])); hintEl.style.display = 'none'; return; }
    for (const b of buttonsFor(s)) btnsEl.appendChild(makeBtn(b));
    for (const b of topFor(s)) topEl.appendChild(makeBtn(b));
  }

  // pantalla completa y acostado (Android; en iPhone el navegador no lo permite)
  function fullscreen(){
    const el = document.documentElement;
    try { const p = (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el, { navigationUI: 'hide' }); p?.then?.(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch?.(() => {}); } catch (e) {}
  }

  return { update, fullscreen, releaseAll };
}
