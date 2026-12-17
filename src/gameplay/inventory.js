// Inventario (5 lugares + puños), HUD de abajo a la derecha (arma, balas, vida y stamina), armas y armería:
// · Teclas 1 a 5 eligen el lugar del inventario; apretar el mismo número otra vez (o 0) vuelve a los puños. Tab / X alterna rápido.
// · Click izquierdo (con el mouse capturado) o F: piña, golpe o disparo (las automáticas tiran mientras lo mantenés).
// · Click derecho (mantener): apuntar con la mira (zoom, menos dispersión; el francotirador usa mira telescópica). R: recargar.
// · I abre el inventario grande. En el patio de la Comisaría está la armería: E agarra un arma, la caja recarga la munición.
// · Los tiros van exactamente a donde está la mira, en primera y en tercera persona (se calcula el rayo desde la cámara).
import { WEAPONS, weaponStats, buildWeaponMesh, mountWeapon, poseArms, buildArmory } from './weapons.js';

const POOL_SIZE = 10;
const ROCKET_SPEED = 54;       // m/s
const ROCKET_GRAV = 3.6;       // ligera caída balística
const ROCKET_TTL = 4.5;        // segundos máximos de vuelo
const GREN_FUSE = 2.2;
const BLAST_R = 11.0;          // radio de onda expansiva sobre vehículos
const MAX_SLOTS = 5;

const FISTS = { id: 'fists', d: { id: 'fists', name: 'Puños', icon: '👊', type: 'fists', desc: 'Click izquierdo o F: piña. Les pegás a los otros jugadores (online).' } };
const STATS_FISTS = 'Daño 12 · alcance 1,7 m';

// compatibilidad: el RPG para los avatares de los otros jugadores
export function buildRpgMesh(THREE, lam) { const g = mountWeapon(THREE, lam, 'rpg'); return { g, warhead: g.userData.warhead }; }

export function createInventory(env) {
  const { THREE, CANNON, scene, camera, lam, P, api } = env;
  const inst = id => ({ id, d: WEAPONS[id], ammo: WEAPONS[id].mag, res: WEAPONS[id].reserve });

  // ---------- estado ----------
  const slots = [null, null, null, null, null];   // se arranca sin nada: las armas salen de la armería, si un admin la abre
  let sel = -1;                // -1 = puños; 0..4 = lugar del inventario
  let lastSel = 0;             // para el cambio rápido (Tab / X)
  let modalOpen = false;
  let cd = 0, reloadT = 0, reloadDur = 1, recoilT = 0, bloom = 0;
  let trig = false, aimHeld = false, aimToggle = false, adsT = 0, guardT = 0, hitT = 0, dmgT = 0;
  let activeCount = 0, armory = null;
  const cur = () => (sel >= 0 && slots[sel]) || FISTS;
  const isRanged = d => d.type === 'gun' || d.type === 'rocket' || d.type === 'throw';

  // ---------- arma visible: en el personaje (3ra persona) y en la cámara (1ra persona) ----------
  if (!camera.parent) scene.add(camera);
  let tp = null, tpId = '', fp = null, fpId = '';
  function ensureMeshes(id) {
    if (tpId !== id) {
      tp?.parent?.remove(tp); tp?.traverse(o => o.geometry?.dispose?.()); tp = id ? mountWeapon(THREE, lam, id) : null; tpId = id;
    }
    if (fpId !== id) {
      if (fp) { camera.remove(fp); fp.traverse(o => o.geometry?.dispose?.()); }
      fp = id ? buildWeaponMesh(THREE, lam, id) : null; fpId = id;
      if (fp) { fp.rotation.y = Math.PI; fp.scale.setScalar(.72); fp.visible = false; camera.add(fp); fp.traverse(o => { o.castShadow = false; }); }
    }
  }

  // ---------- pools: cohetes / granadas, trazadoras, fogonazos y partículas de impacto ----------
  const rockets = [];
  {
    const gBody = new THREE.CylinderGeometry(.045, .045, .58, 6).rotateX(Math.PI / 2);
    const gCone = new THREE.ConeGeometry(.075, .24, 6).rotateX(Math.PI / 2);
    const gFlame = new THREE.ConeGeometry(.065, .28, 6).rotateX(-Math.PI / 2);
    const mBody = lam({ color: 0x3a4a32 }), mCone = lam({ color: 0xc93524 }), mFlame = new THREE.MeshBasicMaterial({ color: 0xffb338 });
    for (let i = 0; i < POOL_SIZE; i++) {
      const grp = new THREE.Group();
      const rk = new THREE.Group();
      const b = new THREE.Mesh(gBody, mBody);
      const c = new THREE.Mesh(gCone, mCone); c.position.z = .38;
      const f = new THREE.Mesh(gFlame, mFlame); f.position.z = -.40;
      rk.add(b, c, f);
      const gr = buildWeaponMesh(THREE, lam, 'granada'); gr.scale.setScalar(1.2);
      grp.add(rk, gr);
      grp.visible = false; grp.frustumCulled = false;
      scene.add(grp);
      rockets.push({ active: false, visual: false, kind: 'rocket', grp, rk, gr, flame: f, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, smokeT: 0 });
    }
  }
  const tracers = [];
  {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .9, depthWrite: false }));
      m.visible = false; m.frustumCulled = false; scene.add(m); tracers.push({ m, life: 0 });
    }
  }
  const flashes = [];
  {
    const geo = new THREE.OctahedronGeometry(.11, 0);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffc04a, transparent: true, opacity: .95, depthWrite: false }));
      m.visible = false; m.frustumCulled = false; scene.add(m); flashes.push({ m, life: 0 });
    }
  }
  const parts = [];
  {
    const geo = new THREE.BoxGeometry(.05, .05, .05);
    for (let i = 0; i < 60; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x999999 }));
      m.visible = false; m.frustumCulled = false; scene.add(m); parts.push({ m, life: 0, vx: 0, vy: 0, vz: 0 });
    }
  }
  let trI = 0, flI = 0, ptI = 0, anyFx = 0;
  function tracer(ax, ay, az, bx, by, bz, color = 0xffe9a0) {
    const len = Math.hypot(bx - ax, by - ay, bz - az); if (len < .3) return;
    const t = tracers[trI++ % tracers.length];
    t.m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    t.m.lookAt(bx, by, bz); t.m.scale.set(.022, .022, len);
    t.m.material.color.setHex(color); t.m.material.opacity = .9; t.m.visible = true; t.life = .07; anyFx = .6;
  }
  function flash(x, y, z) { const f = flashes[flI++ % flashes.length]; f.m.position.set(x, y, z); f.m.rotation.set(Math.random() * 3, Math.random() * 3, 0); f.m.scale.setScalar(.8 + Math.random() * .6); f.m.visible = true; f.life = .05; anyFx = .6; }
  function puff(x, y, z, color, n = 5, sp = 2.2) {
    for (let i = 0; i < n; i++) {
      const p = parts[ptI++ % parts.length];
      p.m.position.set(x, y, z); p.m.material.color.setHex(color); p.m.visible = true; p.life = .35 + Math.random() * .25;
      p.vx = (Math.random() - .5) * sp; p.vy = Math.random() * sp; p.vz = (Math.random() - .5) * sp;
    }
    anyFx = .8;
  }

  const _dir = new THREE.Vector3(), _origin = new THREE.Vector3(), _look = new THREE.Vector3(), _v = new THREE.Vector3(), _mz = new THREE.Vector3(), _cp = new THREE.Vector3();

  // ---------- CSS + DOM: HUD, mira, marcador de impacto, mira telescópica y modal ----------
  const css = document.createElement('style');
  css.textContent = `
  #phud{position:fixed;right:14px;bottom:14px;z-index:24;width:318px;font-family:system-ui,Segoe UI,sans-serif;color:#fff;user-select:none;display:none;
    background:linear-gradient(160deg,rgba(18,26,38,.86),rgba(10,14,22,.86));border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:10px 12px 11px;
    box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
  #phud .ph-top{display:flex;align-items:center;gap:10px;margin-bottom:8px}
  #phud .ph-wic{width:50px;height:50px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:28px;background:radial-gradient(circle at 30% 25%,rgba(242,194,27,.4),rgba(242,194,27,.08));border:1.5px solid rgba(242,194,27,.65)}
  #phud .ph-wn{flex:1;min-width:0}
  #phud .ph-wn b{display:block;font-size:14px;letter-spacing:.6px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #phud .ph-wn small{font-size:10px;opacity:.6;letter-spacing:.5px}
  #phud .ph-ammo{text-align:right;line-height:1}
  #phud .ph-ammo .a1{font-size:30px;font-weight:900;color:#ffe066;text-shadow:0 2px 6px rgba(0,0,0,.6)}
  #phud .ph-ammo .a1.low{color:#ff6b5b}
  #phud .ph-ammo .a2{font-size:13px;font-weight:700;opacity:.65;margin-left:3px}
  #phud .ph-ammo small{display:block;font-size:9px;letter-spacing:1.2px;opacity:.55;margin-top:2px}
  #phud .ph-slots{display:flex;gap:5px;margin-bottom:9px}
  #phud .ph-s{position:relative;flex:1;height:44px;border-radius:9px;border:1.5px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#fff;font-size:21px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .1s,border-color .1s,background .1s}
  #phud .ph-s b{position:absolute;left:4px;top:2px;font-size:9px;font-weight:800;opacity:.7}
  #phud .ph-s.empty{opacity:.35}
  #phud .ph-s.sel{border-color:#f2c21b;background:rgba(242,194,27,.22);transform:translateY(-3px);box-shadow:0 0 12px rgba(242,194,27,.4)}
  #phud .ph-s.fist{flex:.85;background:rgba(255,255,255,.09)}
  #phud .ph-s .cd{position:absolute;left:0;bottom:0;height:3px;width:0;background:#f2c21b;border-radius:0 0 0 8px}
  #phud .ph-bag{width:34px;flex:none;font-size:17px}
  #phud .ph-bar{display:flex;align-items:center;gap:7px;margin-top:5px;font-size:12px;font-weight:800}
  #phud .ph-bar i{font-style:normal;width:16px;text-align:center}
  #phud .ph-bar .tr{flex:1;height:11px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;position:relative}
  #phud .ph-bar .fl{position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:6px;transition:width .15s}
  #phud .ph-hp .fl{background:linear-gradient(90deg,#e0453a,#ff7a59)}
  #phud .ph-hp.ok .fl{background:linear-gradient(90deg,#2fbf5b,#7ee08a)}
  #phud .ph-st .fl{background:linear-gradient(90deg,#2f9be0,#7fd3ff)}
  #phud .ph-st.tired .fl{background:linear-gradient(90deg,#8a8f98,#b9bec6)}
  #phud .ph-bar span{width:30px;text-align:right;font-variant-numeric:tabular-nums;opacity:.9}
  #phud.hit{animation:phHit .35s}
  @keyframes phHit{0%{box-shadow:0 0 0 3px rgba(224,69,58,.9)}100%{box-shadow:0 10px 30px rgba(0,0,0,.45)}}
  #invAim{position:fixed;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:23;display:none;--g:8px}
  #invAim i{position:absolute;background:rgba(255,255,255,.95);box-shadow:0 0 2px #000,0 0 1px #000}
  #invAim .u{left:-1px;width:2px;height:8px;bottom:var(--g)} #invAim .d{left:-1px;width:2px;height:8px;top:var(--g)}
  #invAim .l{top:-1px;height:2px;width:8px;right:var(--g)} #invAim .r{top:-1px;height:2px;width:8px;left:var(--g)}
  #invAim .c{left:-1.5px;top:-1.5px;width:3px;height:3px;border-radius:50%}
  #invAim.cd i{background:rgba(242,194,27,.6)}
  #invAim.melee .u,#invAim.melee .d,#invAim.melee .l,#invAim.melee .r{display:none}
  #invHit{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;pointer-events:none;z-index:23;opacity:0}
  #invHit:before,#invHit:after{content:'';position:absolute;left:12px;top:-2px;width:2px;height:30px;background:#fff;box-shadow:0 0 3px #000}
  #invHit:before{transform:rotate(45deg)} #invHit:after{transform:rotate(-45deg)}
  #invHit.hs:before,#invHit.hs:after{background:#ff4b3a}
  #invScope{position:fixed;inset:0;pointer-events:none;z-index:22;display:none;
    background:radial-gradient(circle at center,transparent 0,transparent 36vmin,rgba(0,0,0,.9) 36.4vmin,#000 40vmin)}
  #invScope:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(0,0,0,.85)}
  #invScope:after{content:'';position:absolute;top:50%;left:0;right:0;height:1px;background:rgba(0,0,0,.85)}
  #invScope i{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#e0221b}
  #invDmg{position:fixed;inset:0;pointer-events:none;z-index:21;opacity:0;background:radial-gradient(circle at center,transparent 45%,rgba(200,20,20,.55) 100%)}
  #invRel{position:fixed;left:50%;top:calc(50% + 34px);transform:translateX(-50%);z-index:23;pointer-events:none;display:none;width:90px;height:5px;border-radius:3px;background:rgba(0,0,0,.45);overflow:hidden}
  #invRel b{display:block;height:100%;width:0;background:#f2c21b}
  #invModal{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,13,20,.65);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:46;color:#fff;font-family:system-ui,Segoe UI,sans-serif}
  #invModal .im-box{width:460px;max-width:calc(100% - 28px);background:rgba(16,22,30,.96);border:2px solid #f2c21b;border-radius:14px;padding:16px 18px;box-shadow:0 16px 48px rgba(0,0,0,.55)}
  #invModal .im-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  #invModal .im-top h3{margin:0;font-size:18px;letter-spacing:1.2px;color:#f2c21b}
  #invModal .im-close{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:6px;padding:3px 9px;cursor:pointer;font-weight:700}
  #invModal .im-close:hover{background:#e0453a;border-color:#e0453a}
  #invModal .im-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:12px}
  #invModal .im-cell{position:relative;aspect-ratio:1;border-radius:10px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;padding:6px;font-size:24px}
  #invModal .im-cell b{position:absolute;left:5px;top:3px;font-size:9px;opacity:.7}
  #invModal .im-cell span{font-size:9px;font-weight:700;opacity:.85;text-align:center;line-height:1.1}
  #invModal .im-cell.empty{opacity:.3;cursor:default}
  #invModal .im-cell.sel{border-color:#f2c21b;background:rgba(242,194,27,.18)}
  #invModal .im-info{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.45}
  #invModal .im-info b{color:#f2c21b;font-size:15px}
  #invModal .im-stats{margin-top:4px;font-size:11px;color:#93c5fd;font-weight:700}
  #invModal .im-foot{margin-top:10px;font-size:11px;opacity:.72;text-align:center}
  body.nohud #phud,body.nohud #invAim,body.inveh #phud,body.inveh #invAim,body.inpen #phud,body.inpen #invAim{display:none !important}
  body.touch #phud{right:auto;left:50%;bottom:4px;transform:translateX(-50%);width:214px;padding:5px 7px 6px;border-radius:10px;background:rgba(12,18,28,.74)}
  body.touch #phud .ph-top{gap:6px;margin-bottom:4px}
  body.touch #phud .ph-wic{width:26px;height:26px;border-radius:6px;font-size:15px}
  body.touch #phud .ph-wn b{font-size:11px;letter-spacing:.3px}
  body.touch #phud .ph-wn small{display:none}
  body.touch #phud .ph-ammo .a1{font-size:16px}
  body.touch #phud .ph-ammo .a2{font-size:10px}
  body.touch #phud .ph-ammo small{display:none}
  body.touch #phud .ph-slots{gap:3px;margin-bottom:4px}
  body.touch #phud .ph-s{height:28px;border-radius:6px;font-size:15px}
  body.touch #phud .ph-s b{font-size:7px;left:2px;top:1px}
  body.touch #phud .ph-bag{display:none}
  body.touch #phud .ph-bars{display:flex;gap:6px}
  body.touch #phud .ph-bar{flex:1;gap:4px;margin-top:0;font-size:10px}
  body.touch #phud .ph-bar i{width:11px;font-size:10px}
  body.touch #phud .ph-bar .tr{height:6px}
  body.touch #phud .ph-bar span{width:22px;font-size:9px}
  #prompt{bottom:40px}
  body.touch #prompt{bottom:84px}`;
  document.head.appendChild(css);

  const hudEl = document.createElement('div'); hudEl.id = 'phud';
  hudEl.innerHTML = `
    <div class="ph-top"><div class="ph-wic" id="phIc">👊</div><div class="ph-wn"><b id="phName">Puños</b><small id="phKey">CLICK / F: PEGAR</small></div>
      <div class="ph-ammo" id="phAmmo"></div></div>
    <div class="ph-slots" id="phSlots"></div>
    <div class="ph-bars">
      <div class="ph-bar ph-hp ok" id="phHp"><i>❤</i><div class="tr"><div class="fl"></div></div><span>100</span></div>
      <div class="ph-bar ph-st" id="phSt"><i>⚡</i><div class="tr"><div class="fl"></div></div><span>100</span></div>
    </div>`;
  const aimEl = document.createElement('div'); aimEl.id = 'invAim'; aimEl.innerHTML = '<i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i><i class="c"></i>';
  const hitEl = document.createElement('div'); hitEl.id = 'invHit';
  const scopeEl = document.createElement('div'); scopeEl.id = 'invScope'; scopeEl.innerHTML = '<i></i>';
  const dmgEl = document.createElement('div'); dmgEl.id = 'invDmg';
  const relEl = document.createElement('div'); relEl.id = 'invRel'; relEl.innerHTML = '<b></b>';
  const modalEl = document.createElement('div'); modalEl.id = 'invModal';
  modalEl.innerHTML = `<div class="im-box">
    <div class="im-top"><h3>🎒 INVENTARIO</h3><button class="im-close" id="imClose">✕</button></div>
    <div class="im-grid" id="imGrid"></div>
    <div class="im-info" id="imInfo"></div>
    <div class="im-foot"><b>1-5</b>: elegir · <b>0</b> o el mismo número: puños · <b>X</b>: cambio rápido · <b>Click / F</b>: usar · <b>Click derecho</b>: apuntar · <b>R</b>: recargar · <b>I</b>: cerrar<br>Más armas en la <b>armería detrás de la Comisaría</b></div>
  </div>`;
  document.body.append(hudEl, aimEl, hitEl, scopeEl, dmgEl, relEl, modalEl);
  const relBar = relEl.querySelector('b');

  const $ = id => hudEl.querySelector('#' + id);
  const icEl = $('phIc'), nameEl = $('phName'), keyEl = $('phKey'), ammoEl = $('phAmmo'), slotsEl = $('phSlots');
  const hpEl = $('phHp'), stEl = $('phSt'), hpFl = hpEl.querySelector('.fl'), stFl = stEl.querySelector('.fl'), hpTx = hpEl.querySelector('span'), stTx = stEl.querySelector('span');
  const imGrid = modalEl.querySelector('#imGrid'), imInfo = modalEl.querySelector('#imInfo');

  // lugares: puños + 5 + mochila
  const slotEls = [];
  const mkSlot = (i) => {
    const b = document.createElement('button');
    b.className = 'ph-s' + (i < 0 ? ' fist' : '');
    b.innerHTML = `<b>${i < 0 ? 0 : i + 1}</b><span></span><i class="cd"></i>`;
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (i < 0) selectFists(); else if (slots[i]) select(i, true); });
    slotsEl.appendChild(b);
    return b;
  };
  const fistEl = mkSlot(-1);
  for (let i = 0; i < MAX_SLOTS; i++) slotEls.push(mkSlot(i));
  const bagBtn = document.createElement('button');
  bagBtn.className = 'ph-s ph-bag'; bagBtn.title = 'Inventario (I)'; bagBtn.textContent = '🎒';
  bagBtn.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); toggleModal(); });
  slotsEl.appendChild(bagBtn);

  let ammoSig = '';
  function renderAmmo() {
    const c = cur(), d = c.d;
    let html;
    if (d.type === 'fists' || d.type === 'melee') html = '<span class="a1">—</span><small>CUERPO A CUERPO</small>';
    else if (d.type === 'throw') html = `<span class="a1${c.ammo + c.res <= 1 ? ' low' : ''}">${c.ammo + c.res}</span><small>GRANADAS</small>`;
    else html = `<span class="a1${c.ammo <= Math.ceil(d.mag / 4) ? ' low' : ''}">${c.ammo}</span><span class="a2">/ ${c.res}</span><small>${reloadT > 0 ? 'RECARGANDO…' : d.type === 'rocket' ? 'COHETES' : 'BALAS'}</small>`;
    if (html !== ammoSig) { ammoSig = html; ammoEl.innerHTML = html; }
  }
  function renderUI() {
    fistEl.querySelector('span').textContent = FISTS.d.icon;
    fistEl.classList.toggle('sel', sel < 0);
    for (let i = 0; i < MAX_SLOTS; i++) {
      const it = slots[i], el = slotEls[i];
      el.querySelector('span').textContent = it ? it.d.icon : '';
      el.classList.toggle('empty', !it); el.classList.toggle('sel', i === sel);
      el.title = it ? it.d.name : 'Vacío';
      if (i !== sel) el.querySelector('.cd').style.width = '0';
    }
    const c = cur(), d = c.d;
    icEl.textContent = d.icon; nameEl.textContent = d.name;
    keyEl.textContent = d.type === 'fists' ? 'CLICK / F: PEGAR · CLIC DER: PELEA (4° GOLPE PATADA)' : d.type === 'melee' ? 'CLICK / F: PEGAR' : d.type === 'throw' ? 'CLICK / F: TIRAR · CLIC DER: APUNTAR' : 'CLICK: TIRAR · CLIC DER: APUNTAR · R';
    renderAmmo();
    if (modalOpen) {
      const cells = [[-1, FISTS], ...slots.map((it, i) => [i, it])];
      imGrid.innerHTML = cells.map(([i, it]) =>
        `<button class="im-cell${it ? '' : ' empty'}${i === sel ? ' sel' : ''}" data-i="${i}"><b>${i < 0 ? 0 : i + 1}</b>${it ? `${it.d.icon}<span>${it.d.name}</span>` : '<span>Vacío</span>'}</button>`
      ).join('');
      imInfo.innerHTML = `<b>${d.icon} ${d.name}</b><div>${d.desc}</div><div class="im-stats">${d.type === 'fists' ? STATS_FISTS : weaponStats(d)}</div>`;
    }
  }
  imGrid.addEventListener('click', e => {
    const c = e.target.closest('.im-cell'); if (!c) return;
    const i = +c.dataset.i;
    if (i < 0) { selectFists(); closeModal(true); } else if (slots[i]) { select(i); closeModal(true); }
  });
  modalEl.querySelector('#imClose').addEventListener('click', () => closeModal(true));
  modalEl.addEventListener('click', e => { if (e.target === modalEl) closeModal(true); });

  function switched() { reloadT = 0; trig = false; cd = Math.max(cd, .25); bloom = 0; api.onSwitch?.(); renderUI(); }
  // elegir lugar (si ya lo tenías en la mano y toggle = true, guardás el arma y quedás con los puños)
  function select(i, toggle = true) {
    if (i < 0) return selectFists();
    if (!slots[i]) return;
    if (toggle && sel === i) { selectFists(); return; }
    sel = i; lastSel = i; switched();
  }
  function selectFists() { if (sel >= 0) lastSel = sel; sel = -1; switched(); }
  function quickToggle() { if (sel >= 0) selectFists(); else select(slots[lastSel] ? lastSel : slots.findIndex(Boolean), false); }
  function openModal() {
    if (modalOpen || !api.canOpenModal()) return;
    modalOpen = true; modalEl.style.display = 'flex'; renderUI(); api.onModalOpen();
  }
  function closeModal(relock = true) {
    if (!modalOpen) return;
    modalOpen = false; modalEl.style.display = 'none';
    if (relock) api.onModalClose();
  }
  function toggleModal() { if (modalOpen) closeModal(true); else openModal(); }

  // ---------- rayo de la mira: a qué le pega lo que está en el centro de la pantalla ----------
  const insideBuilding = (x, y, z) => y <= 14.5 && api.insideCol(x, z);
  function raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, r) {
    const lx = cx - ox, ly = cy - oy, lz = cz - oz, tc = lx * dx + ly * dy + lz * dz;
    const d2 = lx * lx + ly * ly + lz * lz - tc * tc; if (d2 > r * r) return -1;
    const t = tc - Math.sqrt(r * r - d2); return t > 0 ? t : (tc > 0 ? tc : -1);
  }
  function rayCast(o, d, maxT, tStart = 0) {
    let best = { t: maxT, kind: 'none', ref: null, hs: false };
    const consider = (t, kind, ref, hs = false) => { if (t > tStart && t < best.t) best = { t, kind, ref, hs }; };
    // jugadores remotos (cápsula vertical)
    for (const rm of api.remoteMarkers()) {
      if (rm.mode !== 'foot' && rm.mode !== 'rag') continue;
      const rag = rm.mode === 'rag', pr = !rag && !!rm.prone, y0 = (rm.y || 0) + (rag ? -.2 : pr ? .02 : .05), y1 = (rm.y || 0) + (rag ? 1.1 : pr ? .62 : 1.85), r = rag ? .55 : pr ? .48 : .36;
      const hx = rm.x - o.x, hz = rm.z - o.z, den = d.x * d.x + d.z * d.z;
      if (den < 1e-6) { if (Math.hypot(hx, hz) < r) { const t = d.y < 0 ? (o.y - y1) : (y0 - o.y); consider(Math.abs(t), 'player', rm, !rag); } continue; }
      const tc = (hx * d.x + hz * d.z) / den, px = o.x + d.x * tc - rm.x, pz = o.z + d.z * tc - rm.z, h2 = px * px + pz * pz;
      if (h2 > r * r) continue;
      const te = tc - Math.sqrt((r * r - h2) / den);
      for (const t of [te, tc]) { const y = o.y + d.y * t; if (y >= y0 && y <= y1) { consider(t, 'player', rm, !rag && (pr ? y > (rm.y || 0) + .42 : y > (rm.y || 0) + 1.5)); break; } }
    }
    // mis autos (caja girada)
    for (const c of api.cars()) {
      const s = c.state; if (!s) continue;
      const sh = Math.sin(s.h || 0), ch = Math.cos(s.h || 0), hl = (c.def?.len || 4.4) / 2;
      const px = o.x - s.x, py = o.y - (s.y + .7), pz = o.z - s.z;
      const lo = [px * ch - pz * sh, py, px * sh + pz * ch], ld = [d.x * ch - d.z * sh, d.y, d.x * sh + d.z * ch], half = [1.0, .85, hl];
      let t0 = 0, t1 = maxT, ok = true;
      for (let k = 0; k < 3 && ok; k++) {
        if (Math.abs(ld[k]) < 1e-6) { if (Math.abs(lo[k]) > half[k]) ok = false; continue; }
        let a = (-half[k] - lo[k]) / ld[k], b = (half[k] - lo[k]) / ld[k]; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) ok = false;
      }
      if (ok) consider(t0, 'car', c);
    }
    const h = api.heli();
    if (h && h.spawned) { const t = raySphere(o.x, o.y, o.z, d.x, d.y, d.z, h.x, h.y + 1.2, h.z, 2.4); if (t > 0) consider(t, 'heli', h); }
    for (const rv of api.remoteVehicles?.() || []) { const t = raySphere(o.x, o.y, o.z, d.x, d.y, d.z, rv.pos.x, rv.pos.y + .8, rv.pos.z, rv.rad); if (t > 0) consider(t, 'rveh', rv); }
    // mundo: piso y edificios (marcha de 30 cm)
    for (let t = Math.max(.2, tStart); t < best.t; t += .3) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y <= api.groundY(x, z, y + .5)) { best = { t, kind: 'ground', ref: null, hs: false }; break; }
      if (insideBuilding(x, y, z)) { best = { t: Math.max(tStart, t - .15), kind: 'wall', ref: null, hs: false }; break; }
    }
    return best;
  }
  // origen y dirección de la mira; tStart: el rayo arranca a la altura del jugador (no le pega a lo que está entre la cámara y vos)
  function aimRay() {
    camera.getWorldPosition(_origin); camera.getWorldDirection(_dir);
    const p = api.pos(), prK = api.proneK?.() || 0;
    _cp.set(p.x - _origin.x, p.y + (1.4 - .95 * prK) - _origin.y, p.z - _origin.z);
    return Math.max(0, _cp.dot(_dir));
  }
  function syncWeaponPose(ok, isFp, wid, d, c, scoped) {
    ensureMeshes(ok ? wid : '');
    const a = Math.max(-1.2, Math.min(1.2, -api.pitch()));   // ángulo de apuntado (arriba +)
    const pk = api.proneK?.() || 0;
    if (tp) {
      const par = tp.userData.hold === 'shoulder' ? P.g : P.armR;
      if (tp.parent !== par) par.add(tp);
      tp.visible = ok && !isFp;
      if (ok) {
        poseArms(P, tp.userData.hold, tp.userData.two, a - recoilT * .08, pk);
        if (tp.userData.hold === 'shoulder') tp.rotation.x = Math.max(-.7, Math.min(.9, -a)) - recoilT * .1 - (Math.PI / 2) * pk;
        if (tp.userData.warhead) tp.userData.warhead.visible = c.ammo > 0 && reloadT <= 0;
      }
    }
    if (fp) {
      fp.visible = ok && isFp && !scoped;
      if (ok && isFp) {
        // En 1ra persona el arma queda abajo a la derecha (sin tapar la mira al apuntar ni meterse en el near plane)
        const isLong = !!d.two;
        const hip = d.hold === 'shoulder' ? [.32, -.24, -.64] : d.type === 'melee' ? [.28, -.28, -.46] : d.type === 'throw' ? [.24, -.24, -.42] : isLong ? [.26, -.24, -.54] : [.23, -.21, -.44];
        const ads = d.hold === 'shoulder' ? [.21, -.20, -.60] : d.type === 'throw' ? [.18, -.20, -.42] : isLong ? [.13, -.215, -.52] : [.11, -.175, -.42];
        const k = adsT, rl = reloadT > 0 ? Math.sin(Math.min(1, 1 - reloadT / reloadDur) * Math.PI) : 0;
        fp.position.set(hip[0] + (ads[0] - hip[0]) * k, hip[1] + (ads[1] - hip[1]) * k + recoilT * .014 - rl * .12, hip[2] + (ads[2] - hip[2]) * k + recoilT * .055);
        fp.rotation.set(recoilT * .09 - rl * .55, Math.PI, k * (d.hold === 'shoulder' ? .02 : .06) + rl * .35);
        if (d.type === 'melee' && api.punchT?.() < .32) fp.rotation.x = -Math.sin(Math.min(1, api.punchT() / .32) * Math.PI) * 1.2;
        if (fp.userData.warhead) fp.userData.warhead.visible = c.ammo > 0 && reloadT <= 0;
      }
    }
  }
  function muzzleWorld(out) {
    const ok = usable(), isFp = !!api.isFirstPerson?.(), c = cur(), d = c.d, wid = d.type === 'fists' ? '' : d.id;
    const scoped = ok && d.scope && adsT > .6;
    syncWeaponPose(ok, isFp, wid, d, c, scoped);
    if (isFp) {
      camera.updateMatrixWorld(true);
      if (scoped || !fp?.userData.muzzle) return out.set(0, -.07, -.55).applyMatrix4(camera.matrixWorld);
      return fp.userData.muzzle.getWorldPosition(out);
    }
    P.g.updateMatrixWorld(true);
    const m = tp?.userData.muzzle;
    if (m) m.getWorldPosition(out); else { const p = api.pos(); out.set(p.x, p.y + 1.45, p.z); }
    return out;
  }
  function aimPoint(range, out) {
    const t0 = aimRay(), hit = rayCast(_origin, _dir, range, t0);
    return out.copy(_origin).addScaledVector(_dir, hit.t);
  }

  // ---------- usar lo que tenés en la mano ----------
  const usable = () => api.canUseWeapon() && !api.isEmoting?.();
  function use() {
    if (!api.canUseWeapon()) return false;
    const c = cur(), d = c.d;
    if (d.type === 'fists') return api.punch?.();
    if (api.isEmoting?.()) return false;
    if (d.type === 'melee') { if (cd > 0) return true; cd = d.rate; return api.punch?.({ dmg: d.dmg, reach: d.reach, knock: d.knock, cd: d.rate }) || true; }
    return shoot();
  }
  function triggerDown() { trig = true; return use(); }
  function triggerUp() { trig = false; }

  function startReload() {
    const c = cur(), d = c.d;
    if (!slots.includes(c) || d.type === 'melee' || reloadT > 0 || c.ammo >= d.mag || c.res <= 0) return false;
    reloadT = reloadDur = d.reload; api.playClick?.(2, .25, 1500);
    return true;
  }
  function shoot() {
    const c = cur(), d = c.d;
    if (cd > 0 || reloadT > 0) return true;
    if (c.ammo <= 0) { if (!startReload()) { api.playClick?.(1); cd = .25; } return true; }
    c.ammo--; cd = d.rate;
    const p = api.pos();
    if (d.type === 'rocket') fireRocket(c);
    else if (d.type === 'throw') throwGrenade();
    else fireGun(c);
    recoilT = 1;
    if (d.recoil) api.kick?.(d.recoil * (adsT > .5 ? .55 : 1), (Math.random() - .5) * d.recoil * .6);
    if (c.ammo <= 0 && c.res > 0) setTimeout(() => { if (cur() === c && c.ammo <= 0) startReload(); }, d.type === 'throw' ? 0 : 250);
    renderAmmo();
    return true;
  }
  function spreadNow(d) {
    const v = api.vitals?.() || {}, moving = Math.min(1, (v.speed || 0) / 5), air = v.air ? 1 : 0;
    const base = d.spread + (d.ads - d.spread) * adsT;
    const pk = api.proneK?.() || 0;
    return (base * (1 + bloom * .8) + moving * .012 * (1 - adsT * .6) + air * .03) * (1 - .45 * pk);
  }
  function fireGun(c) {
    const d = c.d, t0 = aimRay(), sp = spreadNow(d);
    muzzleWorld(_mz);
    const ends = [], dmgBy = new Map();
    let vehHit = null, hsAny = false;
    for (let k = 0; k < (d.pellets || 1); k++) {
      // dirección con dispersión dentro de un cono
      const a = Math.random() * Math.PI * 2, r = sp * Math.sqrt(Math.random());
      _v.copy(_dir);
      const ux = Math.abs(_dir.y) < .95 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const s1 = new THREE.Vector3().crossVectors(_dir, ux).normalize(), s2 = new THREE.Vector3().crossVectors(_dir, s1);
      _v.addScaledVector(s1, Math.cos(a) * r).addScaledVector(s2, Math.sin(a) * r).normalize();
      const hit = rayCast(_origin, _v, d.range, t0);
      const ex = _origin.x + _v.x * hit.t, ey = _origin.y + _v.y * hit.t, ez = _origin.z + _v.z * hit.t;
      ends.push([+ex.toFixed(2), +ey.toFixed(2), +ez.toFixed(2)]);
      tracer(_mz.x, _mz.y, _mz.z, ex, ey, ez, d.tracer || 0xffe9a0);
      if (hit.kind === 'player') {
        const fall = Math.max(.5, 1 - Math.max(0, hit.t - d.range * .5) / d.range);   // pierde fuerza a lo lejos
        const dm = d.dmg * (hit.hs ? d.hs || 2 : 1) * fall;
        dmgBy.set(hit.ref.id, (dmgBy.get(hit.ref.id) || 0) + dm); if (hit.hs) hsAny = true;
        puff(ex, ey, ez, 0xb3121b, 6, 2.6);
      } else if (hit.kind === 'car' || hit.kind === 'heli' || hit.kind === 'rveh') {
        puff(ex, ey, ez, 0xffd27a, 4, 3.5);
        if (hit.kind === 'car' && d.carDmg) { api.damageCar(hit.ref, d.carDmg); hit.ref.chassis?.wakeUp?.(); hit.ref.chassis?.applyImpulse?.(new CANNON.Vec3(_v.x * 60 * d.carDmg, 0, _v.z * 60 * d.carDmg), new CANNON.Vec3(0, .3, 0)); }
        if (hit.kind === 'heli' && d.carDmg) api.damageHeli(d.carDmg, 0, 0, 0);
        if (hit.kind === 'rveh') vehHit = [ex, ey, ez];
      } else if (hit.kind === 'ground' || hit.kind === 'wall') puff(ex, ey, ez, hit.kind === 'wall' ? 0xc9c2b4 : 0x8a7a5a, 4, 1.8);
    }
    flash(_mz.x, _mz.y, _mz.z);
    api.playShot?.(d.snd, 1);
    // el que recibió más daño (la escopeta puede pegarle a uno solo con varios perdigones)
    let to = '', dm = 0;
    for (const [id, v] of dmgBy) if (v > dm) { dm = v; to = id; }
    if (to) { hitT = 1; hitEl.classList.toggle('hs', hsAny); api.playClick?.(1, 0, 3200); }
    api.sendShot?.({ w: d.id, p: [+_mz.x.toFixed(2), +_mz.y.toFixed(2), +_mz.z.toFixed(2)], es: ends.slice(0, 9), to, d: Math.round(dm), st: d.stun && to ? 1 : 0, v: vehHit ? 1 : 0, vd: d.carDmg || 0 });
    bloom = Math.min(1.5, bloom + (d.auto ? .18 : .5));
  }
  function launch(r, kind, x, y, z, vx, vy, vz, visual) {
    if (!r.active) activeCount++;
    r.active = true; r.visual = visual; r.kind = kind;
    r.x = x; r.y = y; r.z = z; r.vx = vx; r.vy = vy; r.vz = vz;
    r.t = 0; r.smokeT = 0;
    r.rk.visible = kind === 'rocket'; r.gr.visible = kind === 'gren';
    r.grp.position.set(x, y, z);
    _look.set(x + vx, y + vy, z + vz); r.grp.lookAt(_look);
    r.grp.visible = true;
  }
  const freeRocket = () => rockets.find(x => !x.active) || rockets.reduce((a, b) => a.t > b.t ? a : b);
  function fireRocket() {
    aimPoint(300, _look);
    muzzleWorld(_mz);
    const p = api.pos();
    // sale de la boca del lanzador hacia el punto exacto de la mira (en 3ra persona la cámara está atrás y arriba)
    _v.subVectors(_look, _mz); if (_v.lengthSq() < 1) camera.getWorldDirection(_v); _v.normalize();
    api.faceToward(_v.x, _v.z);
    const ox = _mz.x + _v.x * .6, oy = _mz.y + _v.y * .6, oz = _mz.z + _v.z * .6;
    const r = freeRocket();
    launch(r, 'rocket', ox, oy, oz, _v.x * ROCKET_SPEED, _v.y * ROCKET_SPEED + .6, _v.z * ROCKET_SPEED, false);
    api.sendRocket?.(r.x, r.y, r.z, r.vx, r.vy, r.vz, 0);
    api.playRocket();
    api.emitSmoke(p.x - _v.x * .6, p.y + 1.42, p.z - _v.z * .6, false);
    api.emitSmoke(p.x - _v.x * .9, p.y + 1.46, p.z - _v.z * .9, false);
  }
  function throwGrenade() {
    aimPoint(60, _look);
    const p = api.pos();
    _mz.set(p.x, p.y + 1.7, p.z);
    _v.subVectors(_look, _mz); const dist = Math.hypot(_v.x, _v.z);
    _v.normalize();
    const sp = Math.min(19, 9 + dist * .35);
    const r = freeRocket();
    launch(r, 'gren', _mz.x + _v.x * .5, _mz.y, _mz.z + _v.z * .5, _v.x * sp, _v.y * sp + 4.2, _v.z * sp, false);
    api.sendRocket?.(r.x, r.y, r.z, r.vx, r.vy, r.vz, 1);
    api.faceToward(_v.x, _v.z);
    api.playClick?.(1, 0, 900);
  }
  // cohete / granada de otro jugador: solo se ve (la explosión llega aparte por la red)
  function remoteRocket(x, y, z, vx, vy, vz, g = 0) { launch(freeRocket(), g ? 'gren' : 'rocket', x, y, z, vx, vy, vz, true); if (!g) api.playRocket?.(); }
  // tiro de otro jugador: trazadoras, fogonazo y sonido según la distancia
  function remoteShot(e) {
    if (!Array.isArray(e.p) || !Array.isArray(e.es)) return;
    const d = WEAPONS[e.w] || WEAPONS.pistola;
    const [px, py, pz] = e.p.map(Number);
    for (const q of e.es.slice(0, 9)) if (Array.isArray(q)) { tracer(px, py, pz, +q[0], +q[1], +q[2], d.tracer || 0xffe9a0); puff(+q[0], +q[1], +q[2], 0xc9c2b4, 2, 1.5); }
    flash(px, py, pz);
    const me = api.pos(), dist = Math.hypot(me.x - px, me.z - pz);
    api.playShot?.(d.snd, Math.max(0, 1 - dist / 220));
  }

  function hitBuilding(x, y, z) { return insideBuilding(x, y, z); }
  function retire(r) { r.active = false; r.grp.visible = false; activeCount = Math.max(0, activeCount - 1); }
  function detonate(r, x, y, z) {
    retire(r);
    if (r.visual) return;
    api.explodeAt(x, Math.max(.2, y), z, true);   // explosión, sonido, ragdoll y aviso a la sala
    blast(x, y, z);
  }
  // onda expansiva sobre MIS vehículos (autos y helicóptero). La llama también cada jugador cuando le llega la explosión de
  // otro: así los cohetes de los demás dañan y empujan el auto que estás manejando (y los tuyos estacionados).
  function blast(x, y, z) {
    for (const c of api.cars()) {
      const s = c.state, dx = s.x - x, dy = (s.y + .7) - y, dz = s.z - z, d = Math.hypot(dx, dy, dz);
      if (d < BLAST_R) {
        const f = Math.pow(1 - d / BLAST_R, 1.15), dl = Math.hypot(dx, dz) || 1;
        c.chassis.wakeUp();
        const imp = 4600 * f * (c.def.mass / 1200);
        c.chassis.applyImpulse(new CANNON.Vec3((dx / dl) * imp, (3400 + 2600 * f) * (c.def.mass / 1200), (dz / dl) * imp), new CANNON.Vec3(0, -.2, 0));
        const dmg = Math.round(75 * f);
        if (dmg > 4) api.damageCar(c, dmg);
      }
    }
    const h = api.heli();
    if (h && h.spawned) {
      const dx = h.x - x, dy = (h.y + 1.2) - y, dz = h.z - z, d = Math.hypot(dx, dy, dz);
      if (d < BLAST_R + 2) {
        const f = 1 - d / (BLAST_R + 2), dl = Math.hypot(dx, dz) || 1;
        api.damageHeli(Math.round(80 * f), (dx / dl) * 9 * f, 6 * f, (dz / dl) * 9 * f);
      }
    }
  }

  // ---------- armería (patio de la Comisaría) ----------
  function initArmory(addCol, groundY) { if (!armory) armory = buildArmory(THREE, lam, scene, addCol, groundY); }
  // la abre o la cierra un admin para toda la sala; al cerrarla se devuelven todas las armas
  function setArmory(open) {
    armory?.setOpen(open);
    if (open || !slots.some(Boolean)) return;
    slots.fill(null); sel = -1; lastSel = 0; trig = aimHeld = aimToggle = false; reloadT = 0;
    closeModal(modalOpen); switched();
  }
  function nearArmory() {
    if (!armory || !api.canUseWeapon()) return null;
    const p = api.pos();
    if (!api.armoryOpen()) return p.x > armory.front.x0 && p.x < armory.front.x1 && Math.abs(p.z - armory.front.z) < 1.9 ? { closed: true } : null;
    if (Math.abs(p.x - armory.ammo.x) > 14 || Math.abs(p.z - armory.ammo.z) > 14) return null;
    let best = null, bd = 1.25;
    for (const s of armory.stands) { const d = Math.hypot(p.x - s.x, p.z - s.z); if (d < bd) { bd = d; best = s; } }
    if (best) return best;
    if (Math.hypot(p.x - armory.ammo.x, p.z - armory.ammo.z) < 1.35) return { ammo: true };
    return null;
  }
  function prompt() {
    const n = nearArmory(); if (!n) return '';
    if (n.closed) return api.isAdmin() ? 'E: abrir la armería para toda la sala' : '🔒 Armería cerrada: solo un admin la puede abrir';
    if (n.ammo) return 'E: recargar la munición de todas tus armas';
    const d = WEAPONS[n.id], have = slots.find(s => s && s.id === n.id);
    if (have) return `E: recargar ${d.name}`;
    const free = slots.findIndex(s => !s), swap = free < 0 ? slots[sel >= 0 ? sel : lastSel] : null;
    return `E: agarrar ${d.icon} ${d.name}${swap ? ` (cambia por ${swap.d.name})` : ''} — ${weaponStats(d)}`;
  }
  function tryPickup() {
    const n = nearArmory(); if (!n) return false;
    if (n.closed) { if (api.isAdmin()) api.openArmory(); else api.playClick?.(1, 0, 500); return true; }
    if (n.ammo) { for (const s of slots) if (s) { s.ammo = s.d.mag; s.res = s.d.reserve; } reloadT = 0; api.playClick?.(3, .12, 1400); renderUI(); return true; }
    let i = slots.findIndex(s => s && s.id === n.id);
    if (i >= 0) { slots[i] = inst(n.id); }
    else {
      i = slots.findIndex(s => !s);
      if (i < 0) i = sel >= 0 ? sel : lastSel;
      slots[i] = inst(n.id);
    }
    sel = i; lastSel = i; api.playClick?.(2, .1, 1200); switched();
    return true;
  }

  // ---------- por cuadro ----------
  let vHp = -1, vSt = -1, vTired = null;
  function update(dt) {
    const ok = usable();
    const isFp = !!api.isFirstPerson?.();
    const c = cur(), d = c.d, wid = d.type === 'fists' ? '' : d.id;
    const ranged = ok && isRanged(d);
    armory?.update(dt);

    // apuntar (clic derecho / botón): armas con zoom o postura de pelea con puños
    const aiming = ranged && (aimHeld || aimToggle) && !modalOpen && reloadT <= 0;
    const canGuard = ok && d.type === 'fists' && !modalOpen && (api.proneK?.() || 0) < .2;
    const guarding = canGuard && (aimHeld || aimToggle);
    adsT += ((aiming ? 1 : 0) - adsT) * (1 - Math.exp(-14 * dt));
    guardT += ((guarding ? 1 : 0) - guardT) * (1 - Math.exp(-14 * dt));
    if (!ranged && !canGuard) aimToggle = false;
    if (cd > 0) cd = Math.max(0, cd - dt);
    bloom = Math.max(0, bloom - dt * (d.auto ? 2.2 : 3));
    if (recoilT > 0) recoilT = Math.max(0, recoilT - dt * 6);
    const scoped = ok && d.scope && adsT > .6;
    // modelos del arma ANTES de disparar (evita que en ráfaga automática el brazo quede abajo y las balas salgan del pie)
    syncWeaponPose(ok, isFp, wid, d, c, scoped);
    if (ranged && d.auto && trig && cd <= 0) {
      shoot();
      syncWeaponPose(ok, isFp, wid, d, c, scoped);
    }
    // mira, marcador de impacto y mira telescópica
    const showAim = ok && !modalOpen && (d.type !== 'fists' || guarding) && !scoped;
    aimEl.style.display = showAim ? 'block' : 'none';
    if (showAim) {
      aimEl.classList.toggle('cd', cd > .12 || reloadT > 0);
      aimEl.classList.toggle('melee', d.type === 'melee' || d.type === 'fists');
      if (isRanged(d)) {
        const fovR = (camera.fov * Math.PI / 180) / 2, px = Math.tan(spreadNow(d)) / Math.tan(fovR) * (innerHeight / 2);
        aimEl.style.setProperty('--g', (4 + Math.min(80, px)).toFixed(1) + 'px');
      }
    }
    scopeEl.style.display = scoped ? 'block' : 'none';
    if (hitT > 0) { hitT = Math.max(0, hitT - dt * 4); hitEl.style.opacity = hitT.toFixed(2); }
    if (dmgT > 0) { dmgT = Math.max(0, dmgT - dt * 1.6); dmgEl.style.opacity = dmgT.toFixed(2); }

    hudEl.style.display = api.showHud() ? 'block' : 'none';

    // vida y stamina
    const v = api.vitals();
    const hp = Math.round(v.hp), st = Math.round(v.st);
    if (hp !== vHp) { if (hp < vHp) { hudEl.classList.remove('hit'); void hudEl.offsetWidth; hudEl.classList.add('hit'); } vHp = hp; hpFl.style.width = hp + '%'; hpTx.textContent = hp; hpEl.classList.toggle('ok', hp > 35); }
    if (st !== vSt) { vSt = st; stFl.style.width = st + '%'; stTx.textContent = st; }
    if (v.tired !== vTired) { vTired = v.tired; stEl.classList.toggle('tired', !!v.tired); }

    // recarga
    if (reloadT > 0) {
      reloadT = Math.max(0, reloadT - dt);
      const cdEl = sel >= 0 ? slotEls[sel].querySelector('.cd') : null, pr = 1 - reloadT / reloadDur;
      if (cdEl) cdEl.style.width = (pr * 100).toFixed(1) + '%';
      relEl.style.display = 'block'; relBar.style.width = (pr * 100).toFixed(1) + '%';
      if (reloadT <= 0) {
        const n = Math.min(c.d.mag - c.ammo, c.res); c.ammo += n; c.res -= n;
        if (cdEl) cdEl.style.width = '0'; relEl.style.display = 'none';
        api.playClick?.(1, 0, 2200);
      }
      renderAmmo();
    } else if (relEl.style.display !== 'none') relEl.style.display = 'none';
    if (c !== FISTS) renderAmmo();

    // efectos (trazadoras, fogonazos, chispas)
    if (anyFx > 0) {
      anyFx -= dt;
      for (const t of tracers) if (t.life > 0) { t.life -= dt; t.m.material.opacity = Math.max(0, t.life / .07) * .9; if (t.life <= 0) t.m.visible = false; }
      for (const f of flashes) if (f.life > 0) { f.life -= dt; if (f.life <= 0) f.m.visible = false; }
      for (const p of parts) if (p.life > 0) {
        p.life -= dt; p.vy -= 9 * dt;
        p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
        p.m.scale.setScalar(Math.max(.1, p.life * 2.2));
        if (p.life <= 0) p.m.visible = false;
      }
    }

    if (activeCount === 0) return;   // nada volando: cero CPU

    const cars = api.cars(), heli = api.heli(), remotes = api.remoteMarkers();
    for (let i = 0; i < POOL_SIZE; i++) {
      const r = rockets[i];
      if (!r.active) continue;
      r.t += dt;
      if (r.kind === 'gren') {
        // granada: cae, rebota en el piso y en las paredes, y explota a los 2,2 s
        if (r.t >= GREN_FUSE) { detonate(r, r.x, r.y + .2, r.z); continue; }
        r.vy -= 15 * dt;
        const nx = r.x + r.vx * dt, ny = r.y + r.vy * dt, nz = r.z + r.vz * dt;
        if (hitBuilding(nx, ny, nz)) { r.vx *= -.4; r.vz *= -.4; }
        else { r.x = nx; r.z = nz; }
        r.y = ny;
        const gy = api.groundY(r.x, r.z, r.y + .5) + .07;
        if (r.y <= gy) { r.y = gy; if (r.vy < 0) r.vy = -r.vy * .35; r.vx *= .62; r.vz *= .62; if (Math.abs(r.vy) < .6) r.vy = 0; }
        r.grp.position.set(r.x, r.y, r.z);
        r.grp.rotation.x += dt * Math.hypot(r.vx, r.vz) * 2; r.grp.rotation.z += dt * 3;
        continue;
      }
      if (r.t >= ROCKET_TTL) { detonate(r, r.x, r.y, r.z); continue; }
      r.vy -= ROCKET_GRAV * dt;
      const stepDist = Math.hypot(r.vx, r.vy, r.vz) * dt;
      const steps = Math.min(4, Math.max(1, Math.ceil(stepDist / .85)));
      const h = dt / steps;
      let hit = false;
      for (let k = 0; k < steps && !hit; k++) {
        r.x += r.vx * h; r.y += r.vy * h; r.z += r.vz * h;
        const gy = api.groundY(r.x, r.z, r.y);
        if (r.y <= gy + .12) { detonate(r, r.x, gy + .15, r.z); hit = true; break; }
        if (hitBuilding(r.x, r.y, r.z)) { detonate(r, r.x, r.y, r.z); hit = true; break; }
        if (r.visual) continue;   // el cohete de otro: el que lo tiró decide dónde explota
        for (let ci = 0; ci < cars.length; ci++) {
          const s = cars[ci].state;
          if (Math.abs(r.x - s.x) < 2.2 && Math.abs(r.z - s.z) < 2.2 && Math.abs(r.y - (s.y + .75)) < 1.35) { detonate(r, r.x, r.y, r.z); hit = true; break; }
        }
        if (hit) break;
        if (heli && heli.spawned && Math.abs(r.x - heli.x) < 3.2 && Math.abs(r.z - heli.z) < 3.2 && Math.abs(r.y - (heli.y + 1.2)) < 1.9) { detonate(r, r.x, r.y, r.z); hit = true; break; }
        for (let ri = 0; ri < remotes.length; ri++) {
          const rm = remotes[ri], rad = rm.mode === 'foot' ? .9 : 2.3;
          if (Math.abs(r.x - rm.x) < rad && Math.abs(r.z - rm.z) < rad && r.y < (rm.y || 0) + 2.2 && r.y > (rm.y || 0) - .5) { detonate(r, r.x, r.y, r.z); hit = true; break; }
        }
      }
      if (hit) continue;
      r.grp.position.set(r.x, r.y, r.z);
      _look.set(r.x + r.vx, r.y + r.vy, r.z + r.vz); r.grp.lookAt(_look);
      r.flame.scale.setScalar(.85 + Math.sin(r.t * 55) * .22);
      r.smokeT += dt;
      if (r.smokeT >= .045) { r.smokeT = 0; api.emitSmoke(r.x, r.y, r.z, false); }
    }
  }

  renderUI();

  const armedNow = () => usable() && isRanged(cur().d);
  return {
    update, fire: use, use, triggerDown, triggerUp, select, selectFists, quickToggle, openModal, closeModal, toggleModal, remoteRocket, remoteShot, blast,
    reload: () => { if (usable()) startReload(); },
    setAim: on => { aimHeld = !!on; },
    toggleAim: () => { aimToggle = !aimToggle && (armedNow() || (usable() && cur().d.type === 'fists')); },
    flashDamage: (k = 1) => { dmgT = Math.min(1, dmgT + .5 * k); },
    initArmory, setArmory, prompt, tryPickup,
    get modalOpen() { return modalOpen; },
    get hasRpg() { return usable() && cur().id === 'rpg'; },
    get armed() { return armedNow(); },
    get guard() { return guardT; },
    get guarding() { return usable() && cur().d.type === 'fists' && !modalOpen && (api.proneK?.() || 0) < .2 && (aimHeld || aimToggle); },
    get holding() { return usable() && cur() !== FISTS; },
    get aiming() { return adsT; },
    get zoom() { const d = cur().d; return armedNow() ? 1 + ((d.zoom || 1) - 1) * adsT : (1 - guardT * .07); },
    get speedMult() { const d = cur().d; return (usable() && d.slow ? d.slow : 1) * (1 - adsT * .35 - guardT * .20); },
    get shownWeapon() { return usable() && cur() !== FISTS ? cur().id : ''; },
    get equippedId() { return cur().id; },
  };
}
