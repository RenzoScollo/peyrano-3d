// "Los Ruanos Custom": el taller de la Shell (Ruano Hnos), con un menú como el de Los Santos Customs del GTA V.
// Se entra manejando por el portón del taller pasante y con E; si el vehículo está roto, la grúa lo trae (F).
// Para agregar algo nuevo (llantas, polarizado, motor…) alcanza con sumar una entrada en CATEGORIAS.

// el logo se dibuja acá y lo usan el cartel del techo y el encabezado del menú
export function drawRuanosLogo(c, w, h){
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#26090b'); g.addColorStop(.5, '#101317'); g.addColorStop(1, '#2b2106');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
  c.globalAlpha = .9;   // franjas en diagonal, con los colores de la Shell
  for (const [x, a, col] of [[.015, .03, '#d7261e'], [.055, .012, '#f3b21c'], [.94, .03, '#d7261e'], [.915, .012, '#f3b21c']]){ c.fillStyle = col; c.beginPath(); c.moveTo(w * x + h * .16, 0); c.lineTo(w * (x + a) + h * .16, 0); c.lineTo(w * (x + a) - h * .16, h); c.lineTo(w * x - h * .16, h); c.fill(); }
  c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const word = (t, x, y, px, max, fill, line, lw) => {
    c.save(); c.translate(x, y); c.transform(1, 0, -.2, 1, 0, 0); c.font = `900 ${px}px Impact, "Arial Black", Arial, sans-serif`;
    const k = Math.min(1, max / Math.max(1, c.measureText(t).width)); c.scale(k, 1);
    c.lineWidth = lw; c.strokeStyle = line; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore();
  };
  word('RUANOS', w * .5, h * .47, h * .62, w * .66, '#f3b21c', '#8f120d', h * .07);
  word('LOS', w * .2, h * .17, h * .25, w * .2, '#ffffff', '#101317', h * .05);
  word('C U S T O M', w * .62, h * .86, h * .22, w * .5, '#ffffff', '#d7261e', h * .07);
  c.restore();
}

// lugares donde se atiende: adentro del taller y, si hay alguien, en el playón justo afuera. Todos miran a la salida (oeste).
const ADENTRO = { x: 32.5, z: -600.65, in: true }, AFUERA = [{ x: 21.3, z: -600.65 }, { x: 21.3, z: -597.2 }], SALIDA = -Math.PI / 2;
const ZONA = [25.2, -605, 39.5, -596.3];                         // donde aparece "E: entrar"
const CAJA = [28.7, .55, -604.1, 36.3, 3.15, -597.4];              // hasta dónde puede ir la cámara adentro

const COLORES = [
  ['Clásicos', [['Blanco nieve', '#f2f4f7'], ['Crema', '#e9dfc4'], ['Gris plata', '#b4bac1'], ['Gris titanio', '#5c626a'], ['Grafito', '#33373d'], ['Negro', '#181a1e'], ['Beige', '#c2ab86'], ['Marrón', '#5a3a26']]],
  ['Rojos y naranjas', [['Rojo', '#d62828'], ['Rojo Shell', '#dd1d21'], ['Rojo carrera', '#a80f14'], ['Bordó', '#7f1d2d'], ['Ladrillo', '#a94a32'], ['Naranja', '#f76b1c'], ['Mandarina', '#ff9130']]],
  ['Amarillos y verdes', [['Amarillo', '#f2c40f'], ['Amarillo Shell', '#f7d117'], ['Dorado', '#d4a017'], ['Verde lima', '#65c438'], ['Verde inglés', '#12472d'], ['Verde militar', '#3e5c3e'], ['Verde agua', '#4fc3a1'], ['Oliva', '#75752f']]],
  ['Azules y celestes', [['Celeste', '#4db8e8'], ['Celeste y blanca', '#74acdf'], ['Azul', '#1d63dc'], ['Azul Francia', '#0f3fa8'], ['Azul noche', '#14213d'], ['Turquesa', '#0fa3b1'], ['Petróleo', '#1f4e5a']]],
  ['Violetas y rosas', [['Violeta', '#7c3aed'], ['Uva', '#4a1d6e'], ['Lila', '#b79ae6'], ['Rosa', '#ec4899'], ['Fucsia', '#d6127e'], ['Rosa pálido', '#f3b8cd']]],
];

export function createRuanos({ taller, api }){
  const css = document.createElement('style');
  css.textContent = `
  #rcCustom{position:fixed;inset:0;z-index:46;display:none;color:#fff;font:15px/1.3 system-ui,Segoe UI,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
  #rcCustom.on{display:block}#rcCustom *{box-sizing:border-box}
  #rcCustom .m{position:absolute;left:max(24px,env(safe-area-inset-left));top:24px;width:min(370px,44%);max-height:calc(100% - 48px);display:flex;flex-direction:column}
  #rcCustom canvas{display:block;width:100%;flex:none}
  #rcCustom .t{display:flex;align-items:center;gap:8px;background:#000;padding:0 12px 0 0;height:38px;flex:none;font-weight:600}
  #rcCustom .t b{flex:1;font-weight:700;color:#f3b21c}#rcCustom .t span{color:#f3b21c;font-variant-numeric:tabular-nums}
  #rcCustom .t button{all:unset;cursor:pointer;height:38px;padding:0 12px;font-weight:700}#rcCustom .t button:hover{background:#d7261e}
  #rcCustom .l{overflow-y:auto;min-height:0;background:rgba(0,0,0,.68);touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#f3b21c transparent}
  #rcCustom .i{display:flex;align-items:center;gap:10px;min-height:38px;padding:5px 12px;cursor:pointer}
  #rcCustom .i.s{background:#f4f4f4;color:#0c0c0c}#rcCustom .i.x{color:#98a0a8}#rcCustom .i.x.s{color:#5c636a}
  #rcCustom .i span{flex:1;min-width:0}#rcCustom .i em{font-style:normal;font-weight:600;white-space:nowrap}
  #rcCustom .i i{width:22px;height:22px;border-radius:4px;border:1px solid rgba(255,255,255,.5);flex:none}#rcCustom .i.s i{border-color:#0c0c0c}
  #rcCustom .i input{width:46px;height:26px;padding:0;border:0;background:none;cursor:pointer}
  #rcCustom .d{margin-top:4px;border-top:2px solid #000;background:rgba(0,0,0,.72);padding:9px 12px;flex:none;min-height:38px}
  #rcCustom .v{position:absolute;right:28px;bottom:58px;width:min(280px,34%);text-align:right;text-shadow:0 2px 6px #000}
  #rcCustom .v b{display:block;font-size:26px;line-height:1.1;margin-bottom:8px}
  #rcCustom .v div{display:flex;align-items:center;gap:10px;font-weight:600}#rcCustom .v u{flex:1;height:9px;background:rgba(0,0,0,.6);overflow:hidden}#rcCustom .v u s{display:block;height:100%;width:100%;transform-origin:0 0}
  #rcCustom .k{position:absolute;right:28px;bottom:20px;background:rgba(0,0,0,.6);padding:6px 12px;font-size:13px}
  #rcCustom .k kbd{font:inherit;font-weight:700;color:#f3b21c}
  #rcCustom .n{position:absolute;left:58%;top:24%;transform:translate(-50%,-50%);font-size:30px;font-weight:800;text-shadow:0 3px 12px #000;opacity:0;transition:opacity .25s;text-align:center}
  #rcCustom .f{position:absolute;inset:0;background:#000;pointer-events:none}
  body.encustom #hud,body.encustom #street,body.encustom #mini,body.encustom #prompt,body.encustom #carhud{display:none !important}
  @media (pointer:coarse){#rcCustom .k{display:none}#rcCustom .v{bottom:20px}}
  @media (max-height:480px){#rcCustom .m{top:8px;max-height:calc(100% - 16px);width:min(310px,44%)}#rcCustom .i{min-height:34px}#rcCustom .v b{font-size:20px}}
  body.rot90 #rcCustom .m{max-height:calc(100% - 16px)}`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'rcCustom';
  root.innerHTML = `<div class="m"><canvas width="740" height="200"></canvas><div class="t"><button type="button" aria-label="Volver">‹ Volver</button><b></b><span></span></div><div class="l" role="listbox"></div><div class="d"></div></div>
    <div class="v"><b></b><div>Estado<u><s></s></u><em style="font-style:normal"></em></div></div>
    <div class="k"><kbd>↑ ↓</kbd> mover · <kbd>Enter</kbd> elegir · <kbd>Esc</kbd> volver · <kbd>A D</kbd> girar la cámara</div><div class="n"></div><div class="f"></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s), list = $('.l'), fade = $('.f'), note = $('.n'), menuEl = $('.m');
  drawRuanosLogo($('canvas').getContext('2d'), 740, 200);

  let open = false, phase = '', phT = 0, c = null, spot = null, tow = false, work = null, noteT = 0, hpShown = '';
  let ang = 0, angTo = 0, up = .24, touched = false, door = 0, t = 0;
  const held = { l: false, r: false };
  let stack = [];   // [{ node, sel }]

  // ---- categorías del menú ----
  // cada ítem: label, desc, right (texto a la derecha), swatch, off (no se puede elegir), sub (submenú), preview(), apply()
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const colorItem = ([label, hex]) => ({ label, swatch: hex, right: same(api.colorOf(c), hex) ? 'Puesto' : '', desc: 'Así queda. Elegilo para pintarlo.', preview: () => api.preview(c, hex), apply: () => pintar(hex, label) });
  const CATEGORIAS = [
    () => {
      const hp = c.state.hp, sano = hp >= 99.5 && !c.state.broken;
      return { label: 'Reparar', right: sano ? 'Impecable' : `${Math.floor(hp)} %`, off: sano, apply: reparar,
        desc: sano ? 'No tiene ni un rayón.' : c.state.drowned ? 'Se le metió agua al motor. Lo secamos y queda como nuevo.' : c.state.broken ? 'No arranca. Chapa y motor, todo a nuevo.' : 'Chapa y motor, todo a nuevo.' };
    },
    () => ({ label: 'Pintura', desc: 'Cambiale el color. Se va viendo mientras elegís.', sub: {
      title: 'Pintura', items: () => [
        ...COLORES.map(([label, cols]) => ({ label, right: cols.some(q => same(q[1], api.colorOf(c))) ? 'Puesto' : '', desc: `${cols.length} colores.`, sub: { title: label, items: () => cols.map(colorItem), start: () => Math.max(0, cols.findIndex(q => same(q[1], api.colorOf(c)))) } })),
        { label: 'Color a elección', picker: true, desc: 'Cualquier color que se te ocurra.' },
        { label: 'Color original', swatch: api.originalOf(c), right: same(api.colorOf(c), api.originalOf(c)) ? 'Puesto' : '', desc: 'Como salió de fábrica.', preview: () => api.preview(c, api.originalOf(c)), apply: () => pintar(null, 'Color original') },
      ] } }),
    () => {
      if (c.def.turbo) return { label: 'Turbo', right: 'De fábrica', off: true, desc: 'Este vehículo ya viene con turbo de fábrica (usalo con Shift).' };
      const on = api.hasCustomTurbo?.(c);
      return { label: 'Turbo', right: on ? 'Instalado' : 'Sin turbo', desc: 'Instalale turbo deportivo (+24 % vel. máx., usalo con Shift).', sub: {
        title: 'Turbo',
        start: () => on ? 1 : 0,
        items: () => [
          { label: 'Sin turbo', right: !on ? 'Puesto' : '', desc: 'Configuración original de fábrica.', apply: () => setTurbo(false) },
          { label: 'Turbo deportivo', right: on ? 'Puesto' : 'Instalar', desc: 'Más empuje y +24 % de velocidad máxima apretando Shift.', apply: () => setTurbo(true) },
        ],
      } };
    },
  ];
  const MAIN = { title: 'Categorías', items: () => [...CATEGORIAS.map(f => f()), { label: 'Salir del taller', desc: 'Volver a la calle.', apply: () => leave() }] };

  const say = s => { note.textContent = s; note.style.opacity = 1; noteT = 1.9; };
  function setTurbo(on){
    const curOn = !!api.hasCustomTurbo?.(c);
    if (curOn === on){ say(on ? 'Ya tiene turbo' : 'No tiene turbo'); return; }
    say(on ? 'Instalando turbo…' : 'Sacando turbo…');
    work = { t: 0, dur: 1.3, k: 'fix', n: 0, end: () => { api.setCustomTurbo?.(c, on); api.sfx('ok'); say(on ? '¡Turbo instalado!' : 'Turbo quitado'); } };
  }
  function pintar(hex, label){
    if (same(api.colorOf(c), hex || api.originalOf(c))){ api.preview(c, null); say('Ya tiene ese color'); return; }
    api.preview(c, null); work = { t: 0, dur: .7, k: 'spray', end: () => { api.paint(c, hex); say(label); } };
    if (hex) api.preview(c, hex); else api.preview(c, api.originalOf(c));
    api.sfx('spray');
  }
  function reparar(){ api.preview(c, null); say('Reparando…'); work = { t: 0, dur: 2, k: 'fix', n: 0, end: () => { api.repair(c); api.sfx('ok'); say('Como nuevo'); } }; }

  // ---- dibujo del menú ----
  let items = [], rows = [], custom = '';
  const top = () => stack[stack.length - 1];
  function render(){
    const s = top(); items = s.node.items(); s.sel = Math.min(s.sel, items.length - 1);
    menuEl.querySelector('.t b').textContent = s.node.title;
    list.textContent = '';
    rows = items.map((it, i) => {
      const el = document.createElement('div'); el.className = 'i' + (it.off ? ' x' : ''); el.setAttribute('role', 'option');
      if (it.swatch){ const b = document.createElement('i'); b.style.background = it.swatch; el.append(b); }
      const n = document.createElement('span'); n.textContent = it.label; el.append(n);
      if (it.picker){
        const p = document.createElement('input'); p.type = 'color'; p.value = custom || api.colorOf(c); p.setAttribute('aria-label', it.label);
        p.oninput = () => { if (work || !open) return; custom = p.value; api.preview(c, p.value); };
        p.onchange = () => { if (work || !open) return; custom = p.value; pintar(p.value, 'Color a elección'); };
        p.onclick = e => e.stopPropagation();
        it.apply = () => { try { p.showPicker(); } catch (e) { p.click(); } };
        el.append(p);
      } else { const r = document.createElement('em'); r.textContent = it.right || (it.sub ? '›' : ''); el.append(r); }
      el.onpointermove = e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) select(i, false); };
      el.onclick = () => { if (work || phase !== 'on') return; select(i, false); choose(); };
      list.append(el); return el;
    });
    mark(true);
  }
  function mark(scroll){
    const s = top(), it = items[s.sel];
    rows.forEach((r, i) => { r.classList.toggle('s', i === s.sel); r.setAttribute('aria-selected', i === s.sel); });
    if (scroll) rows[s.sel]?.scrollIntoView?.({ block: 'nearest' });
    menuEl.querySelector('.t span').textContent = `${s.sel + 1} / ${items.length}`;
    $('.d').textContent = it?.desc || '';
    api.preview(c, null); it?.preview?.();
  }
  function select(i, scroll = true){ if (work || phase !== 'on' || i === top().sel) return; top().sel = (i + items.length) % items.length; api.sfx('move'); mark(scroll); }
  function choose(){
    if (work || phase !== 'on') return;
    const it = items[top().sel]; if (!it) return;
    if (it.off){ api.sfx('no'); say(it.right || 'No hace falta'); return; }
    api.sfx('pick');
    if (it.sub){ api.preview(c, null); stack.push({ node: it.sub, sel: it.sub.start?.() || 0 }); render(); } else it.apply?.();
  }
  function back(){ if (work || phase !== 'on') return; if (stack.length > 1){ api.sfx('move'); stack.pop(); render(); } else leave(); }
  menuEl.querySelector('.t button').onclick = back;

  // ---- entrar y salir ----
  const inZone = s => s.x > ZONA[0] && s.x < ZONA[2] && s.z > ZONA[1] && s.z < ZONA[3];
  const free = (q, me) => !api.vehicles().some(v => v.uid !== me.uid && Math.abs(v.x - q.x) < (q.in ? 6.4 : 5.6) && Math.abs(v.z - q.z) < (q.in ? 4.2 : 2.6));
  const pickSpot = me => [ADENTRO, ...AFUERA].find(q => free(q, me)) || null;
  function enter(car, withTow = false){
    if (open) return false;
    if (!pickSpot(car)){ api.toast('El taller está lleno: esperá a que salga alguno'); return false; }
    open = true; phase = 'in'; phT = 0; c = car; tow = withTow; work = null; held.l = held.r = false; custom = '';
    api.release(); document.body.classList.add('encustom'); root.classList.add('on'); menuEl.style.visibility = 'hidden'; $('.v').style.visibility = 'hidden'; fade.style.opacity = 0; note.style.opacity = 0;
    if (tow) say('Viene la grúa…');
    return true;
  }
  function arrive(){
    spot = pickSpot(c);
    if (!spot){ api.toast('El taller está lleno: esperá a que salga alguno'); close(); return; }
    api.place(c, spot.x, spot.z, SALIDA);
    ang = angTo = SALIDA + .75; up = .24; touched = false; door = spot.in ? 1 : 0; api.light(!!spot.in);
    phase = 'on'; phT = 0; stack = [{ node: MAIN, sel: 0 }];
    menuEl.style.visibility = $('.v').style.visibility = ''; $('.v b').textContent = c.def.name; hpShown = '';
    render();
  }
  function leave(){ if (phase !== 'on' || work) return; api.preview(c, null); phase = 'out'; phT = 0; }
  function close(relock = true){   // también la llaman al bajarte, caerte o perder el vehículo
    if (!open) return;
    if (c) api.preview(c, null);
    open = false; phase = ''; work = null; c = null; spot = null; api.light(false);
    root.classList.remove('on'); document.body.classList.remove('encustom');
    if (relock) api.relock();
  }
  function update(dt){
    t += dt;
    // cortinas: bajan mientras te atienden adentro (solo las ve el que está en el menú)
    const want = open && spot?.in && phase !== 'out' ? 1 : 0;
    door = want ? 1 : Math.max(0, door - dt * 1.1);
    if (taller) for (const s of taller.cortinas) s.scale.y = .05 + .95 * door;
    if (!open) return;
    if (!api.ok(c)){ close(false); return; }
    phT += dt;
    if (phase === 'in'){ const d = tow ? 1 : .3; fade.style.opacity = Math.min(1, phT / d); if (phT >= d + .12) arrive(); }
    else if (phase === 'on') fade.style.opacity = Math.max(0, 1 - phT / .4);
    else if (phase === 'out'){
      fade.style.opacity = Math.min(1, phT / .3);
      if (phT >= .4){ const q = spot.in && AFUERA.find(o => free(o, c)); if (q) api.place(c, q.x, q.z, SALIDA); close(); return; }
    }
    if (noteT > 0 && (noteT -= dt) <= 0) note.style.opacity = 0;
    if (work){
      work.t += dt;
      if (work.k === 'fix' && work.t > work.n * .28){ work.n++; api.sfx('fix'); }
      if (work.t >= work.dur){ const w = work; work = null; w.end(); render(); }
    }
    const hp = work?.k === 'fix' ? c.state.hp + (100 - c.state.hp) * work.t / work.dur : c.state.hp, k = hp.toFixed(0);
    if (k !== hpShown){ hpShown = k; const b = $('.v s'); b.style.width = k + '%'; b.style.background = hp > 55 ? '#4cc94c' : hp > 25 ? '#e8b923' : '#e0453a'; $('.v em').textContent = k + ' %'; }
    const g = (held.r ? 1 : 0) - (held.l ? 1 : 0); if (g){ angTo += g * 1.7 * dt; touched = true; }
  }
  // cámara de vidriera: gira alrededor del vehículo y adentro no atraviesa las paredes; el auto queda a la derecha del menú
  const ready = () => open && (phase === 'on' || phase === 'out');
  function cam(dt, camera, w){
    ang += ((touched ? angTo : angTo + Math.sin(t * .22) * .4) - ang) * (1 - Math.exp(-5 * dt));
    const s = c.state, bike = !!c.def.bike, y = s.y + (bike ? .7 : .75), dx = Math.sin(ang) * Math.cos(up), dy = Math.sin(up), dz = Math.cos(ang) * Math.cos(up);
    let d = bike ? 3.3 : c.def.len + 1.6;
    if (spot.in){
      const lim = (o, v, a, b) => v > 1e-4 ? (b - o) / v : v < -1e-4 ? (a - o) / v : 1e9;
      d = Math.min(d, lim(s.x, dx, CAJA[0], CAJA[3]), lim(y, dy, s.y + CAJA[1], s.y + CAJA[4]), lim(s.z, dz, CAJA[2], CAJA[5]));
    }
    camera.position.set(s.x + dx * d, Math.max(s.y + .4, y + dy * d), s.z + dz * d);
    camera.lookAt(s.x, y, s.z);
    const f = Math.min(.46, menuEl.offsetWidth / Math.max(1, w)), hw = Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    camera.rotateY(Math.atan(f * hw));
  }
  // arrastrar (mouse o dedo) gira la cámara
  let drag = null;
  root.addEventListener('pointerdown', e => { if (!e.target.closest('.m')) drag = [e.clientX, e.clientY]; });
  addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
  root.addEventListener('pointermove', e => {
    if (!drag || phase !== 'on') return;
    let dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY];
    if (api.rot90()) [dx, dy] = [dy, -dx];
    if (!touched){ touched = true; angTo = ang; }
    angTo -= dx * .008; up = Math.max(.06, Math.min(.5, up + dy * .004));
  });
  addEventListener('keyup', e => { if (e.code === 'KeyA' || e.code === 'ArrowLeft') held.l = false; if (e.code === 'KeyD' || e.code === 'ArrowRight') held.r = false; });
  addEventListener('blur', () => { held.l = held.r = false; });
  function key(e){
    const k = e.code; if (/^F\d+$/.test(k)) return; e.preventDefault();
    if (k === 'ArrowUp' || k === 'KeyW' || k === 'Numpad8') select(top() ? top().sel - 1 : 0);
    else if (k === 'ArrowDown' || k === 'KeyS' || k === 'Numpad2') select(top() ? top().sel + 1 : 0);
    else if (k === 'KeyA' || k === 'ArrowLeft' || k === 'KeyD' || k === 'ArrowRight'){ if (!touched){ touched = true; angTo = ang; } held[k === 'KeyA' || k === 'ArrowLeft' ? 'l' : 'r'] = true; }
    else if (e.repeat) return;
    else if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || k === 'KeyE') choose();
    else if (k === 'Escape' || k === 'Backspace') back();
  }
  return { get isOpen(){ return open; }, ready, inZone, enter, close, update, cam, key, ADENTRO };
}
