// Inventario (5 lugares + puños), HUD de abajo a la derecha (arma, balas, vida y stamina) y lanzacohetes RPG-7:
// · Teclas 1 a 5 eligen el lugar del inventario; apretar el mismo número otra vez (o 0) vuelve a los puños. Tab / X alterna rápido.
// · Click izquierdo (con el mouse capturado) o F: piña con los puños o disparo con el arma que tengas en la mano.
// · I abre el inventario grande.
// · Lanzacohetes: pool fijo de 6 cohetes (cero allocations por frame); los de los otros jugadores se ven volar igual.

const POOL_SIZE = 8;
const ROCKET_SPEED = 54;       // m/s
const ROCKET_GRAV = 3.6;       // ligera caída balística
const ROCKET_TTL = 4.5;        // segundos máximos de vuelo
const BLAST_R = 11.0;          // radio de onda expansiva sobre vehículos
const RELOAD_TIME = 1.15;      // segundos entre disparos
const MAX_SLOTS = 5;

const FISTS = { id: 'fists', name: 'Puños', icon: '👊', desc: 'Click izquierdo o F: piña. Les pegás a los otros jugadores (online).', stats: 'Daño 12 · alcance 1,7 m', ammo: null };
const ITEMS = {
  rpg: { id: 'rpg', name: 'Lanzacohetes', icon: '🚀', desc: 'RPG-7. Lanza cohetes explosivos con onda expansiva sobre autos y jugadores.', stats: 'Recarga 1,15 s · Radio 11 m · Munición ∞', ammo: Infinity, mag: Infinity },
};

// modelo del RPG-7 (lo usa el jugador local y también los avatares de los otros jugadores)
// en el hombro va bien por fuera (.43, 1.54, .14) para no clipear con la cabeza, el brazo ni el gorrito
export function buildRpgMesh(THREE, lam) {
  const g = new THREE.Group();
  g.position.set(.43, 1.54, .14);
  const mTube = lam({ color: 0x3b4834 }), mWood = lam({ color: 0x7a4b2a }), mDark = lam({ color: 0x222528 }), mHead = lam({ color: 0x2e4228 });
  const mk = (geo, mat, x, y, z, rx = 0, parent = g) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); if (rx) me.rotation.x = rx; parent.add(me); return me; };
  mk(new THREE.CylinderGeometry(.048, .048, .92, 8), mTube, 0, 0, .02, Math.PI / 2);    // tubo (eje +Z hacia adelante)
  mk(new THREE.CylinderGeometry(.076, .046, .18, 8), mDark, 0, 0, -.50, Math.PI / 2);   // tobera
  mk(new THREE.CylinderGeometry(.062, .062, .32, 8), mWood, 0, 0, .06, Math.PI / 2);    // guardamanos
  mk(new THREE.BoxGeometry(.045, .15, .065), mDark, 0, -.095, .13, .2);                 // empuñadura
  mk(new THREE.BoxGeometry(.022, .09, .028), mDark, 0, .08, .40);                       // mira
  const warhead = new THREE.Group(); g.add(warhead);                                     // ojiva (se oculta mientras recarga)
  mk(new THREE.CylinderGeometry(.022, .022, .20, 6), mDark, 0, 0, .52, Math.PI / 2, warhead);
  mk(new THREE.ConeGeometry(.082, .26, 8), mHead, 0, 0, .66, Math.PI / 2, warhead);
  mk(new THREE.ConeGeometry(.030, .08, 6), mDark, 0, 0, .81, Math.PI / 2, warhead);
  return { g, warhead };
}

export function createInventory(env) {
  const { THREE, CANNON, scene, camera, lam, P, api } = env;

  // ---------- estado ----------
  const slots = [ITEMS.rpg, null, null, null, null];
  let sel = -1;                // -1 = puños; 0..4 = lugar del inventario
  let lastSel = 0;             // para el cambio rápido (Tab / X)
  let modalOpen = false;
  let reloadT = 0;
  let recoilT = 0;
  let activeCount = 0;
  const cur = () => (sel >= 0 && slots[sel]) || FISTS;

  // ---------- RPG en el hombro del jugador ----------
  const rpg = buildRpgMesh(THREE, lam);
  rpg.g.visible = false;
  P.g.add(rpg.g);
  // 1ra persona: montado en el espacio de la cámara (cero clipping)
  if (!camera.parent) scene.add(camera);
  const fpRpg = buildRpgMesh(THREE, lam);
  fpRpg.g.position.set(.34, -.26, -.58);
  fpRpg.g.rotation.set(0, Math.PI + .06, 0);
  fpRpg.g.scale.setScalar(.88);
  fpRpg.g.visible = false;
  camera.add(fpRpg.g);

  // ---------- pool fijo de cohetes ----------
  const rockets = [];
  {
    const gBody = new THREE.CylinderGeometry(.045, .045, .58, 6).rotateX(Math.PI / 2);
    const gCone = new THREE.ConeGeometry(.075, .24, 6).rotateX(Math.PI / 2);
    const gFlame = new THREE.ConeGeometry(.065, .28, 6).rotateX(-Math.PI / 2);
    const mBody = lam({ color: 0x3a4a32 }), mCone = lam({ color: 0xc93524 }), mFlame = new THREE.MeshBasicMaterial({ color: 0xffb338 });
    for (let i = 0; i < POOL_SIZE; i++) {
      const grp = new THREE.Group();
      const b = new THREE.Mesh(gBody, mBody);
      const c = new THREE.Mesh(gCone, mCone); c.position.z = .38;
      const f = new THREE.Mesh(gFlame, mFlame); f.position.z = -.40;
      grp.add(b, c, f);
      grp.visible = false; grp.frustumCulled = false;
      scene.add(grp);
      rockets.push({ active: false, visual: false, grp, flame: f, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, smokeT: 0 });
    }
  }
  const _dir = new THREE.Vector3(), _origin = new THREE.Vector3(), _look = new THREE.Vector3();

  // ---------- CSS + DOM: HUD abajo a la derecha, mira y modal ----------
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
  #invAim{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:22px;height:22px;pointer-events:none;z-index:23;display:none}
  #invAim:before,#invAim:after{content:'';position:absolute;background:rgba(255,255,255,.92);box-shadow:0 0 3px #000}
  #invAim:before{left:10px;top:0;width:2px;height:22px}
  #invAim:after{top:10px;left:0;height:2px;width:22px}
  #invAim.cd:before,#invAim.cd:after{background:rgba(242,194,27,.55)}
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
  body.touch #phud{right:auto;left:50%;bottom:6px;transform:translateX(-50%) scale(.72);transform-origin:bottom center}
  body.touch #phud .ph-bag{display:none}
  #prompt{bottom:40px}
  body.touch #prompt{bottom:150px}`;
  document.head.appendChild(css);

  const hudEl = document.createElement('div'); hudEl.id = 'phud';
  hudEl.innerHTML = `
    <div class="ph-top"><div class="ph-wic" id="phIc">👊</div><div class="ph-wn"><b id="phName">Puños</b><small id="phKey">CLICK / F: PEGAR</small></div>
      <div class="ph-ammo" id="phAmmo"></div></div>
    <div class="ph-slots" id="phSlots"></div>
    <div class="ph-bar ph-hp ok" id="phHp"><i>❤</i><div class="tr"><div class="fl"></div></div><span>100</span></div>
    <div class="ph-bar ph-st" id="phSt"><i>⚡</i><div class="tr"><div class="fl"></div></div><span>100</span></div>`;
  const aimEl = document.createElement('div'); aimEl.id = 'invAim';
  const modalEl = document.createElement('div'); modalEl.id = 'invModal';
  modalEl.innerHTML = `<div class="im-box">
    <div class="im-top"><h3>🎒 INVENTARIO</h3><button class="im-close" id="imClose">✕</button></div>
    <div class="im-grid" id="imGrid"></div>
    <div class="im-info" id="imInfo"></div>
    <div class="im-foot"><b>1-5</b>: elegir · <b>0</b> o el mismo número: puños · <b>Tab / X</b>: cambio rápido · <b>Click / F</b>: usar · <b>I</b>: cerrar</div>
  </div>`;
  document.body.append(hudEl, aimEl, modalEl);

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
  const cdEl = () => sel >= 0 ? slotEls[sel].querySelector('.cd') : null;

  function renderUI() {
    fistEl.querySelector('span').textContent = FISTS.icon;
    fistEl.classList.toggle('sel', sel < 0);
    for (let i = 0; i < MAX_SLOTS; i++) {
      const it = slots[i], el = slotEls[i];
      el.querySelector('span').textContent = it ? it.icon : '';
      el.classList.toggle('empty', !it); el.classList.toggle('sel', i === sel);
      el.title = it ? it.name : 'Vacío';
      if (i !== sel) el.querySelector('.cd').style.width = '0';
    }
    const c = cur();
    icEl.textContent = c.icon; nameEl.textContent = c.name;
    keyEl.textContent = c.id === 'fists' ? 'CLICK / F: PEGAR' : 'CLICK / F: DISPARAR';
    ammoEl.innerHTML = c.ammo == null ? '<span class="a1">—</span><small>CUERPO A CUERPO</small>'
      : `<span class="a1">${c.ammo === Infinity ? '∞' : c.ammo}</span><span class="a2">/ ${c.mag === Infinity ? '∞' : c.mag}</span><small>BALAS</small>`;
    if (modalOpen) {
      const cells = [[-1, FISTS], ...slots.map((it, i) => [i, it])];
      imGrid.innerHTML = cells.map(([i, it]) =>
        `<button class="im-cell${it ? '' : ' empty'}${i === sel ? ' sel' : ''}" data-i="${i}"><b>${i < 0 ? 0 : i + 1}</b>${it ? `${it.icon}<span>${it.name}</span>` : '<span>Vacío</span>'}</button>`
      ).join('');
      imInfo.innerHTML = `<b>${c.icon} ${c.name}</b><div>${c.desc}</div><div class="im-stats">${c.stats}</div>`;
    }
  }
  imGrid.addEventListener('click', e => {
    const c = e.target.closest('.im-cell'); if (!c) return;
    const i = +c.dataset.i;
    if (i < 0) { selectFists(); closeModal(true); } else if (slots[i]) { select(i); closeModal(true); }
  });
  modalEl.querySelector('#imClose').addEventListener('click', () => closeModal(true));
  modalEl.addEventListener('click', e => { if (e.target === modalEl) closeModal(true); });

  // elegir lugar (si ya lo tenías en la mano y toggle = true, guardás el arma y quedás con los puños)
  function select(i, toggle = true) {
    if (i < 0) return selectFists();
    if (!slots[i]) return;
    if (toggle && sel === i) { selectFists(); return; }
    sel = i; lastSel = i; api.onSwitch?.();
    renderUI();
  }
  function selectFists() { if (sel >= 0) lastSel = sel; sel = -1; api.onSwitch?.(); renderUI(); }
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

  // ---------- usar lo que tenés en la mano ----------
  function canUseRpg() { return cur().id === 'rpg' && api.canUseWeapon() && !api.isEmoting?.(); }
  function use() {
    if (!api.canUseWeapon()) return false;
    if (cur().id === 'rpg') return fire();
    if (cur().id === 'fists') return api.punch?.();
    return false;
  }

  function launch(r, x, y, z, vx, vy, vz, visual) {
    if (!r.active) activeCount++;
    r.active = true; r.visual = visual;
    r.x = x; r.y = y; r.z = z; r.vx = vx; r.vy = vy; r.vz = vz;
    r.t = 0; r.smokeT = 0;
    r.grp.position.set(x, y, z);
    _look.set(x + vx, y + vy, z + vz); r.grp.lookAt(_look);
    r.grp.visible = true;
  }
  const freeRocket = () => rockets.find(x => !x.active) || rockets.reduce((a, b) => a.t > b.t ? a : b);

  function fire() {
    if (!canUseRpg() || reloadT > 0) return false;
    const r = freeRocket();
    camera.getWorldDirection(_dir);
    api.faceToward(_dir.x, _dir.z);
    const p = api.pos();
    _origin.set(p.x, p.y + 1.48, p.z).addScaledVector(_dir, 1.05);   // boca del lanzador, 1 m adelante para no autoexplotar
    launch(r, _origin.x, _origin.y, _origin.z, _dir.x * ROCKET_SPEED, _dir.y * ROCKET_SPEED + 1.2, _dir.z * ROCKET_SPEED, false);
    api.sendRocket?.(r.x, r.y, r.z, r.vx, r.vy, r.vz);   // los demás lo ven volar
    reloadT = RELOAD_TIME;
    recoilT = 1;
    rpg.warhead.visible = false; fpRpg.warhead.visible = false;
    api.playRocket();
    api.emitSmoke(p.x - _dir.x * .6, p.y + 1.42, p.z - _dir.z * .6, false);
    api.emitSmoke(p.x - _dir.x * .9, p.y + 1.46, p.z - _dir.z * .9, false);
    return true;
  }
  // cohete de otro jugador: solo se ve (la explosión llega aparte por la red)
  function remoteRocket(x, y, z, vx, vy, vz) { launch(freeRocket(), x, y, z, vx, vy, vz, true); api.playRocket?.(); }

  function hitBuilding(x, y, z) { return y <= 14.5 && api.insideCol(x, z); }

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

  let vHp = -1, vSt = -1, vTired = null;
  function update(dt) {
    const usable = api.canUseWeapon();
    const fp = !!api.isFirstPerson?.();
    const rpgOn = usable && !api.isEmoting?.() && cur().id === 'rpg';   // durante un gesto se guarda el arma

    hudEl.style.display = api.showHud() ? 'block' : 'none';
    aimEl.style.display = rpgOn && !modalOpen ? 'block' : 'none';
    aimEl.classList.toggle('cd', reloadT > 0);
    rpg.g.visible = rpgOn && !fp;
    fpRpg.g.visible = rpgOn && fp;
    if (rpgOn && !fp) rpg.g.rotation.x = Math.max(-.45, Math.min(.55, api.pitch()));
    if (recoilT > 0) recoilT = Math.max(0, recoilT - dt * 4.5);
    if (rpgOn && fp) { fpRpg.g.position.set(.34, -.26 + recoilT * .03, -.58 + recoilT * .10); fpRpg.g.rotation.x = -recoilT * .12; }

    // vida y stamina
    const v = api.vitals();
    const hp = Math.round(v.hp), st = Math.round(v.st);
    if (hp !== vHp) { if (hp < vHp) { hudEl.classList.remove('hit'); void hudEl.offsetWidth; hudEl.classList.add('hit'); } vHp = hp; hpFl.style.width = hp + '%'; hpTx.textContent = hp; hpEl.classList.toggle('ok', hp > 35); }
    if (st !== vSt) { vSt = st; stFl.style.width = st + '%'; stTx.textContent = st; }
    if (v.tired !== vTired) { vTired = v.tired; stEl.classList.toggle('tired', !!v.tired); }

    // recarga
    if (reloadT > 0) {
      reloadT = Math.max(0, reloadT - dt);
      const ri = slots.findIndex(s => s && s.id === 'rpg'), cd = ri >= 0 ? slotEls[ri].querySelector('.cd') : null;
      if (cd) cd.style.width = ((reloadT / RELOAD_TIME) * 100).toFixed(1) + '%';
      if (reloadT <= 0) { rpg.warhead.visible = true; fpRpg.warhead.visible = true; if (cd) cd.style.width = '0'; }
    }

    if (activeCount === 0) return;   // nada volando: cero CPU

    const cars = api.cars(), heli = api.heli(), remotes = api.remoteMarkers();
    for (let i = 0; i < POOL_SIZE; i++) {
      const r = rockets[i];
      if (!r.active) continue;
      r.t += dt;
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

  return {
    update, fire, use, select, selectFists, quickToggle, openModal, closeModal, toggleModal, remoteRocket, blast,
    get modalOpen() { return modalOpen; },
    get hasRpg() { return canUseRpg(); },
    get equippedId() { return cur().id; },
  };
}
