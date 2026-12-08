// Editor de personaje estilo "creación de superviviente": a la izquierda las categorías con barras, opciones y colores,
// a la derecha el personaje en 3D girando (se arrastra para rotarlo, la rueda acerca). Guardar aplica el look y lo manda a la sala.
import { LOOK_OPTS, LOOK_DEFAULT, SKIN_TONES, HAIR_COLORS, CLOTH_COLORS, cleanLook, randomLook, buildAvatar, applyLook } from './avatar.js';

const EYES = ['#111111', '#3b2a1a', '#6b4423', '#2f6fb5', '#2e9a55', '#8a8a8a'];
const TABS = [
  ['cuerpo', '🧍 Cuerpo', [
    ['slider', 'h', 'Altura'], ['slider', 'build', 'Contextura'], ['slider', 'muscle', 'Músculos'], ['slider', 'belly', 'Panza'], ['slider', 'head', 'Tamaño de cabeza'],
    ['color', 'skin', 'Color de piel', SKIN_TONES], ['opt', 'tattoo', 'Tatuajes (se ven en la piel al aire)'],
  ]],
  ['cara', '🙂 Cara y pelo', [
    ['opt', 'hair', 'Peinado'], ['color', 'hairCol', 'Color de pelo y barba', HAIR_COLORS], ['opt', 'beard', 'Barba'],
    ['color', 'eyeCol', 'Ojos', EYES], ['opt', 'face', 'Marcas en la cara'], ['opt', 'glasses', 'Anteojos'],
  ]],
  ['cabeza', '🎩 Gorros', [['opt', 'hat', 'Gorro / sombrero'], ['color', 'hatCol', 'Color', CLOTH_COLORS], ['opt', 'mask', 'Máscara'], ['color', 'maskCol', 'Color de la máscara', CLOTH_COLORS]]],
  ['arriba', '👕 Arriba', [['opt', 'top', 'Prenda'], ['color', 'topCol', 'Color principal', CLOTH_COLORS], ['opt', 'pattern', 'Estampado'],
    ['color', 'top2Col', 'Color de detalles y estampado', CLOTH_COLORS], ['slider', 'num', 'Número en la espalda', 99]]],
  ['abajo', '👖 Abajo', [['opt', 'pants', 'Prenda'], ['color', 'pantsCol', 'Color', CLOTH_COLORS], ['color', 'pants2Col', 'Detalles (raya, cinto, tobillo)', CLOTH_COLORS],
    ['opt', 'shoes', 'Calzado'], ['color', 'shoesCol', 'Color del calzado', CLOTH_COLORS]]],
  ['extra', '🎒 Accesorios', [['opt', 'neck', 'Cuello'], ['color', 'neckCol', 'Color', CLOTH_COLORS], ['opt', 'acc', 'Espalda / cintura'], ['color', 'accCol', 'Color (también el paraguas)', CLOTH_COLORS],
    ['opt', 'hand', 'En la mano'], ['opt', 'gloves', 'Guantes'], ['color', 'gloveCol', 'Color de los guantes', CLOTH_COLORS]]],
];

export function createCustomizer({ THREE, lam, getLook, onSave }) {
  const css = document.createElement('style');
  css.textContent = `
  #ccWrap{position:fixed;inset:0;z-index:80;display:none;font-family:system-ui,Segoe UI,sans-serif;color:#e8eef6;user-select:none;
    background:radial-gradient(ellipse at 70% 45%,#2a3b4f 0%,#101820 60%,#070b10 100%)}
  #ccWrap.on{display:flex}
  #ccSide{width:390px;max-width:52%;display:flex;flex-direction:column;background:linear-gradient(90deg,rgba(6,10,16,.92),rgba(10,16,24,.82));border-right:1px solid rgba(120,200,255,.25);box-shadow:8px 0 30px rgba(0,0,0,.4)}
  #ccSide h2{margin:0;padding:16px 18px 6px;font-size:20px;letter-spacing:3px;color:#7fd3ff;text-shadow:0 0 12px rgba(80,180,255,.5)}
  #ccSide .sub{padding:0 18px 10px;font-size:11px;opacity:.6;letter-spacing:1px}
  #ccTabs{display:flex;flex-wrap:wrap;gap:4px;padding:0 12px 10px;border-bottom:1px solid rgba(120,200,255,.18)}
  #ccTabs button{flex:1 1 30%;background:rgba(255,255,255,.06);color:#cfe3ff;border:1px solid rgba(120,200,255,.2);border-radius:6px;padding:7px 4px;font:700 12px system-ui;cursor:pointer}
  #ccTabs button.on{background:linear-gradient(#2a6aa8,#1d4b7a);color:#fff;border-color:#7fd3ff;box-shadow:0 0 10px rgba(80,180,255,.35)}
  #ccBody{flex:1;overflow-y:auto;padding:10px 18px 14px}
  #ccBody .f{margin:12px 0 4px;font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#9fc6ea;display:flex;justify-content:space-between}
  #ccBody .f span{color:#ffe066}
  #ccBody input[type=range]{width:100%;accent-color:#4fb4ff;margin:2px 0}
  #ccBody .opts{display:flex;flex-wrap:wrap;gap:5px}
  #ccBody .opts button{background:rgba(255,255,255,.06);color:#e8eef6;border:1px solid rgba(255,255,255,.18);border-radius:5px;padding:5px 9px;font:600 12px system-ui;cursor:pointer}
  #ccBody .opts button.on{background:rgba(79,180,255,.28);border-color:#7fd3ff;color:#fff}
  #ccBody .cols{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  #ccBody .cols button{width:24px;height:24px;border-radius:5px;border:2px solid rgba(255,255,255,.25);padding:0;cursor:pointer}
  #ccBody .cols button.on{border-color:#ffe066;transform:scale(1.15);box-shadow:0 0 0 2px rgba(255,224,102,.35)}
  #ccBody .cols input[type=color]{width:30px;height:26px;border:0;padding:0;background:none;cursor:pointer}
  #ccFoot{display:flex;gap:6px;padding:12px 14px;border-top:1px solid rgba(120,200,255,.18)}
  #ccFoot button{flex:1;padding:10px 4px;border-radius:7px;font:800 12px system-ui;letter-spacing:1px;cursor:pointer;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff}
  #ccFoot .ok{background:linear-gradient(#2fbf5b,#1f8a40);border-color:#7ee08a}
  #ccFoot .no{background:rgba(224,69,58,.25);border-color:#e0453a}
  #ccView{flex:1;position:relative;min-width:0}
  #ccView canvas{width:100%;height:100%;display:block;cursor:grab}
  #ccView canvas:active{cursor:grabbing}
  #ccView .hint{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:12px;opacity:.55;letter-spacing:1px;pointer-events:none}
  @media (max-height:520px){ #ccSide h2{padding:8px 14px 2px;font-size:16px} #ccSide .sub{display:none} #ccTabs button{padding:4px} #ccFoot button{padding:7px 4px} }`;
  document.head.appendChild(css);

  const wrap = document.createElement('div'); wrap.id = 'ccWrap';
  wrap.innerHTML = `<div id="ccSide"><h2>CREÁ TU PERSONAJE</h2><div class="sub">ASÍ TE VAN A VER LOS DEMÁS EN LA SALA</div>
    <div id="ccTabs">${TABS.map(([id, t], i) => `<button data-t="${id}"${i ? '' : ' class="on"'}>${t}</button>`).join('')}</div>
    <div id="ccBody"></div>
    <div id="ccFoot"><button class="rnd">🎲 ALEATORIO</button><button class="rst">↺ ORIGINAL</button><button class="no">✖ CANCELAR</button><button class="ok">✔ GUARDAR</button></div></div>
    <div id="ccView"><canvas></canvas><div class="hint">ARRASTRÁ PARA GIRAR · RUEDA PARA ACERCAR</div></div>`;
  document.body.appendChild(wrap);
  const bodyEl = wrap.querySelector('#ccBody'), cv = wrap.querySelector('canvas'), viewEl = wrap.querySelector('#ccView');

  let L = { ...LOOK_DEFAULT }, tab = 'cuerpo', open = false;
  let renderer = null, scene, camera, av = null, raf = 0, yawV = .5, zoom = 1, dragX = null, idleT = 0;

  function renderFields() {
    const fields = TABS.find(t => t[0] === tab)[2];
    bodyEl.innerHTML = fields.map(([kind, key, label, pal]) => {
      if (kind === 'slider') { const mx = pal || 100, v = Math.round(L[key] * mx); return `<div class="f">${label}<span>${v}</span></div><input type="range" min="0" max="${mx}" value="${v}" data-k="${key}">`; }
      if (kind === 'opt') return `<div class="f">${label}</div><div class="opts">${LOOK_OPTS[key].map(([id, n]) => `<button data-k="${key}" data-v="${id}"${L[key] === id ? ' class="on"' : ''}>${n}</button>`).join('')}</div>`;
      return `<div class="f">${label}</div><div class="cols">${pal.map(c => `<button data-k="${key}" data-c="${c}" style="background:${c}"${L[key] === c ? ' class="on"' : ''}></button>`).join('')}<input type="color" data-k="${key}" value="${L[key]}" title="Otro color"></div>`;
    }).join('');
  }
  const changed = () => { if (av) applyLook(THREE, lam, av, L, false); };
  bodyEl.addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    if (e.target.type === 'range') { L[k] = +e.target.value / +e.target.max; e.target.previousElementSibling.querySelector('span').textContent = e.target.value; }
    else if (e.target.type === 'color') { L[k] = e.target.value; e.target.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === L[k])); }
    changed();
  });
  bodyEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (b.dataset.v) L[k] = b.dataset.v; else if (b.dataset.c) L[k] = b.dataset.c; else return;
    renderFields(); changed();
  });
  wrap.querySelector('#ccTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tab = b.dataset.t; wrap.querySelectorAll('#ccTabs button').forEach(x => x.classList.toggle('on', x === b)); renderFields();
  });
  wrap.querySelector('.rnd').onclick = () => { L = randomLook(); renderFields(); changed(); };
  wrap.querySelector('.rst').onclick = () => { L = { ...LOOK_DEFAULT }; renderFields(); changed(); };
  wrap.querySelector('.no').onclick = () => close();
  wrap.querySelector('.ok').onclick = () => { onSave(cleanLook(L)); close(); };

  // ---------- vista previa 3D (un renderer aparte, solo mientras el editor está abierto) ----------
  function initView() {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
    scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x30281e, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1 }); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fd3ff, .9); rim.position.set(-3, 2.5, -3); scene.add(rim);
    // plataforma redonda con aro brillante
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, .12, 48), new THREE.MeshLambertMaterial({ color: 0x1b2633 })); base.position.y = -.06; base.receiveShadow = true; scene.add(base);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, .025, 8, 64), new THREE.MeshBasicMaterial({ color: 0x4fb4ff })); ring.rotation.x = Math.PI / 2; ring.position.y = .005; scene.add(ring);
    av = buildAvatar(THREE, lam, L, true); scene.add(av.g);
    av.g.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    cv.addEventListener('pointerdown', e => { dragX = e.clientX; cv.setPointerCapture?.(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (dragX != null) { yawV += (e.clientX - dragX) * .012; dragX = e.clientX; idleT = 0; } });
    const up = () => { dragX = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(.45, Math.min(1.3, zoom * (e.deltaY > 0 ? 1.08 : .92))); }, { passive: false });
  }
  function frame(t) {
    if (!open) return;
    raf = requestAnimationFrame(frame);
    const w = viewEl.clientWidth, h = viewEl.clientHeight;
    if (cv.width !== Math.floor(w * renderer.getPixelRatio()) || cv.height !== Math.floor(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); }
    idleT += 1 / 60;
    if (dragX == null && idleT > 2.5) yawV += .004;   // gira solo si no lo tocás
    av.g.rotation.y = yawV;
    const s = Math.sin(t / 700);
    av.armL.rotation.x = s * .06; av.armR.rotation.x = -s * .06; av.armL.rotation.z = -.06; av.armR.rotation.z = .06;   // respira
    const dist = 4.6 * zoom, ty = .95 + (1 - zoom) * .7;
    camera.position.set(0, ty + .25, dist); camera.lookAt(0, ty, 0);
    renderer.render(scene, camera);
  }
  function show() {
    if (open) return;
    L = cleanLook(getLook());
    if (!renderer) initView(); else applyLook(THREE, lam, av, L, false);
    tab = 'cuerpo'; wrap.querySelectorAll('#ccTabs button').forEach((x, i) => x.classList.toggle('on', i === 0));
    renderFields();
    open = true; wrap.classList.add('on'); idleT = 0;
    raf = requestAnimationFrame(frame);
  }
  function close() { open = false; wrap.classList.remove('on'); cancelAnimationFrame(raf); }
  addEventListener('keydown', e => { if (open && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } else if (open) e.stopImmediatePropagation(); }, true);

  return { open: show, close, get isOpen() { return open; } };
}
