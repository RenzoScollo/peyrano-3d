// Mando (Xbox, PlayStation o cualquiera que el navegador reconozca con el mapeo estándar).
// Los botones se traducen a las mismas teclas del teclado (así anda en todo el juego sin tocar nada más);
// para manejar, el stick y los gatillos además son analógicos: doblás y acelerás de a poco.
//   Stick izq.: caminar / doblar      Stick der.: cámara
//   RT: acelerar   LT: frenar / reversa   A: saltar / freno de mano   B: subir, bajar, usar (E)
//   X: turbo / DRS / correr (Shift)   Y: R (recargar, volver al último aro)   RB: F   LB: Q
//   Cruz: arriba L (listo) · abajo bocina · izquierda gestos · derecha inventario   Select: mapa   Start: pausa
const BTN = { 0: 'Space', 1: 'KeyE', 2: 'ShiftLeft', 3: 'KeyR', 4: 'KeyQ', 5: 'KeyF', 8: 'KeyM', 9: 'Escape', 10: 'ShiftLeft', 11: 'KeyC', 12: 'KeyL', 13: 'KeyH', 14: 'KeyG', 15: 'KeyI' };
const DZ = .16;

export function createGamepad({ look, playing, onMenuA, onConnect }) {
  const on = {}, count = {};
  const fire = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true, cancelable: true }));
  // varias fuentes pueden apretar la misma tecla (stick arriba y gatillo = W): se suelta cuando la suelta la última
  function set(src, code, v){
    const k = src + ':' + code; if (!!on[k] === v) return; on[k] = v;
    const n = (count[code] || 0) + (v ? 1 : -1); count[code] = Math.max(0, n);
    if (v && n === 1) fire(code, true); else if (!v && n <= 0) fire(code, false);
  }
  function releaseAll(){ for (const k in on) if (on[k]){ const [src, code] = k.split(':'); set(src, code, false); } }
  const dz = v => Math.abs(v) < DZ ? 0 : (v - Math.sign(v) * DZ) / (1 - DZ);
  let had = false, menuA = false, drive = { st: null, thr: null };
  addEventListener('gamepadconnected', e => onConnect?.(e.gamepad?.id || 'Mando'));
  function update(dt){
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    let p = null; for (const g of list || []) if (g && g.connected && g.axes?.length >= 2){ p = g; break; }
    if (!p){ if (had){ releaseAll(); had = false; } drive = { st: null, thr: null }; return; }
    had = true;
    const ax = i => dz(p.axes[i] || 0), bt = i => p.buttons[i] || { pressed: false, value: 0 };
    const lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3), rt = bt(7).value || (bt(7).pressed ? 1 : 0), lt = bt(6).value || (bt(6).pressed ? 1 : 0);
    if (!playing()){   // en el menú: A juega, Start/B vuelven
      if (bt(0).pressed && !menuA) onMenuA?.(); menuA = bt(0).pressed;
      releaseAll(); drive = { st: null, thr: null }; return;
    }
    for (const i in BTN) set('b' + i, BTN[i], !!bt(+i).pressed);
    set('s', 'KeyA', lx < -.5); set('s', 'KeyD', lx > .5); set('s', 'KeyW', ly < -.5); set('s', 'KeyS', ly > .5);
    set('t', 'KeyW', rt > .12); set('t', 'KeyS', lt > .12);
    // analógico para manejar: el centro del stick es más fino que las puntas
    const curve = v => Math.sign(v) * Math.pow(Math.abs(v), 1.6);
    drive = { st: lx ? -curve(lx) : null, thr: rt > .05 || lt > .05 ? rt - lt : ly ? -ly : null };
    if (rx || ry) look(curve(rx) * dt * 820, curve(ry) * dt * 620);
  }
  return { update, releaseAll, get drive(){ return drive; } };
}
