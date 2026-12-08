// Inventario + Lanzacohetes (RPG-7) optimizado:
// · Pool fijo de 6 cohetes (cero allocations por frame, cero Raycaster pesado, cero luces extra).
// · Reutiliza el pool de humo (emitSmoke) y explosiones (explodeAt) del motor para mantener 60 FPS incluso en celular.
// · Controles: I abre/cierra el inventario · Tab o X alterna rápido · Click izquierdo (con mouse capturado) o F dispara.

const POOL_SIZE = 6;
const ROCKET_SPEED = 54;       // m/s
const ROCKET_GRAV = 3.6;       // ligera caída balística
const ROCKET_TTL = 4.5;        // segundos máximos de vuelo
const BLAST_R = 11.0;          // radio de onda expansiva sobre vehículos
const RELOAD_TIME = 1.15;      // segundos de recarga (evita spam y lag)

const ITEMS = [
  { id: 'hands', name: 'Manos libres', icon: '✋', desc: 'Exploración normal, interactuar (E) y gestos (1-5).', stats: 'Sin equipamiento' },
  { id: 'rpg',   name: 'Lanzacohetes', icon: '🚀', desc: 'RPG-7 optimizado. Lanza cohetes explosivos con onda expansiva sobre autos y jugadores.', stats: 'Recarga 1.15 s · Radio 11 m · Munición ∞' },
];

export function createInventory(env) {
  const { THREE, CANNON, scene, camera, lam, P, api } = env;

  // ---------- estado ----------
  const slots = [ITEMS[0], ITEMS[1], null, null];
  let sel = 0;                 // 0 = manos libres, 1 = lanzacohetes
  let modalOpen = false;
  let reloadT = 0;
  let recoilT = 0;
  let activeCount = 0;

  // ---------- constructor compartido del RPG-7 (3ra persona en el hombro + 1ra persona en la cámara) ----------
  function buildRpgMesh() {
    const grp = new THREE.Group();
    const mTube = lam({ color: 0x3b4834 });
    const mWood = lam({ color: 0x7a4b2a });
    const mDark = lam({ color: 0x222528 });
    const mHead = lam({ color: 0x2e4228 });
    const mk = (geo, mat, x, y, z, rx = 0) => {
      const me = new THREE.Mesh(geo, mat);
      me.position.set(x, y, z); if (rx) me.rotation.x = rx;
      grp.add(me); return me;
    };
    mk(new THREE.CylinderGeometry(.048, .048, .92, 8), mTube, 0, 0, .02, Math.PI / 2);
    mk(new THREE.CylinderGeometry(.076, .046, .18, 8), mDark, 0, 0, -.50, Math.PI / 2);
    mk(new THREE.CylinderGeometry(.062, .062, .32, 8), mWood, 0, 0, .06, Math.PI / 2);
    mk(new THREE.BoxGeometry(.045, .15, .065), mDark, 0, -.095, .13, .2);
    mk(new THREE.BoxGeometry(.022, .09, .028), mDark, 0, .08, .40);
    const warhead = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .20, 6).rotateX(Math.PI / 2), mDark);
    rod.position.set(0, 0, .52);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(.082, .26, 8).rotateX(Math.PI / 2), mHead);
    cone.position.set(0, 0, .66);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.030, .08, 6).rotateX(Math.PI / 2), mDark);
    tip.position.set(0, 0, .81);
    warhead.add(rod, cone, tip);
    grp.add(warhead);
    grp.userData.warhead = warhead;
    return grp;
  }

  // 3ra persona: bien por fuera del hombro derecho para no clipear nunca con la cabeza, brazo o gorrito
  const rpgGroup = buildRpgMesh();
  rpgGroup.position.set(.43, 1.54, .14);
  rpgGroup.visible = false;
  P.g.add(rpgGroup);
  const warheadM = rpgGroup.userData.warhead;

  // 1ra persona: montado en el espacio de la cámara (cero clipping)
  if (!camera.parent) scene.add(camera);
  const fpRpg = buildRpgMesh();
  fpRpg.position.set(.34, -.26, -.58);
  fpRpg.rotation.set(0, Math.PI + .06, 0);
  fpRpg.scale.setScalar(.88);
  fpRpg.visible = false;
  camera.add(fpRpg);
  const warheadFP = fpRpg.userData.warhead;

  // ---------- pool fijo de cohetes (geometrías y materiales compartidos, cero allocations en vuelo) ----------
  const rockets = [];
  {
    const gBody = new THREE.CylinderGeometry(.045, .045, .58, 6).rotateX(Math.PI / 2);
    const gCone = new THREE.ConeGeometry(.075, .24, 6).rotateX(Math.PI / 2);
    const gFlame = new THREE.ConeGeometry(.065, .28, 6).rotateX(-Math.PI / 2);
    const mBody = lam({ color: 0x3a4a32 });
    const mCone = lam({ color: 0xc93524 });
    const mFlame = new THREE.MeshBasicMaterial({ color: 0xffb338 });
    for (let i = 0; i < POOL_SIZE; i++) {
      const grp = new THREE.Group();
      const b = new THREE.Mesh(gBody, mBody);
      const c = new THREE.Mesh(gCone, mCone); c.position.z = .38;
      const f = new THREE.Mesh(gFlame, mFlame); f.position.z = -.40;
      grp.add(b, c, f);
      grp.visible = false; grp.frustumCulled = false;
      scene.add(grp);
      rockets.push({
        active: false, grp, flame: f,
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
        t: 0, smokeT: 0,
      });
    }
  }

  // vectores reutilizables (cero GC por frame)
  const _dir = new THREE.Vector3();
  const _origin = new THREE.Vector3();
  const _look = new THREE.Vector3();

  // ---------- CSS + DOM (hotbar compacta, mira y modal de inventario) ----------
  const css = document.createElement('style');
  css.textContent = `
  #invBar{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;z-index:24;padding:5px 7px;background:rgba(12,18,26,.72);border:1px solid rgba(255,255,255,.22);border-radius:12px;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);font-family:system-ui,Segoe UI,sans-serif;user-select:none}
  #invBar .ib-slot{position:relative;width:46px;height:46px;border-radius:8px;border:1.5px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;display:flex;align-items:center;justify-content:center;font-size:21px;cursor:pointer;padding:0;overflow:hidden;transition:border-color .12s,background .12s,transform .12s}
  #invBar .ib-slot.empty{opacity:.38;cursor:default}
  #invBar .ib-slot.sel{border-color:#f2c21b;background:rgba(242,194,27,.22);transform:translateY(-2px);box-shadow:0 0 10px rgba(242,194,27,.35)}
  #invBar .ib-slot b{position:absolute;top:2px;left:4px;font-size:9px;opacity:.7;font-weight:700}
  #invBar .ib-cd{position:absolute;left:0;bottom:0;height:4px;width:0;background:#f2c21b}
  #invBar .ib-bag{width:38px;height:46px;border-radius:8px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.1);color:#fff;font-size:17px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;gap:2px;padding:0}
  #invBar .ib-bag small{font-size:9px;font-weight:700;opacity:.8}
  #invAim{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:22px;height:22px;pointer-events:none;z-index:23;display:none}
  #invAim:before,#invAim:after{content:'';position:absolute;background:rgba(255,255,255,.92);box-shadow:0 0 3px #000}
  #invAim:before{left:10px;top:0;width:2px;height:22px}
  #invAim:after{top:10px;left:0;height:2px;width:22px}
  #invAim.cd:before,#invAim.cd:after{background:rgba(242,194,27,.55)}
  #invModal{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,13,20,.65);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:46;color:#fff;font-family:system-ui,Segoe UI,sans-serif}
  #invModal .im-box{width:410px;max-width:calc(100vw - 28px);background:rgba(16,22,30,.96);border:2px solid #f2c21b;border-radius:14px;padding:16px 18px;box-shadow:0 16px 48px rgba(0,0,0,.55)}
  #invModal .im-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  #invModal .im-top h3{margin:0;font-size:18px;letter-spacing:1.2px;color:#f2c21b}
  #invModal .im-close{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:6px;padding:3px 9px;cursor:pointer;font-weight:700}
  #invModal .im-close:hover{background:#e0453a;border-color:#e0453a}
  #invModal .im-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}
  #invModal .im-cell{aspect-ratio:1;border-radius:10px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;padding:6px;font-size:26px}
  #invModal .im-cell span{font-size:10px;font-weight:700;opacity:.85;text-align:center;line-height:1.1}
  #invModal .im-cell.empty{opacity:.3;cursor:default}
  #invModal .im-cell.sel{border-color:#f2c21b;background:rgba(242,194,27,.18)}
  #invModal .im-info{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.45}
  #invModal .im-info b{color:#f2c21b;font-size:15px}
  #invModal .im-stats{margin-top:4px;font-size:11px;color:#93c5fd;font-weight:700}
  #invModal .im-foot{margin-top:10px;font-size:11px;opacity:.72;text-align:center}
  body.nohud #invBar,body.nohud #invAim,body.inveh #invBar,body.inveh #invAim,body.inpen #invBar,body.inpen #invAim{display:none !important}
  body.touch #invBar{bottom:8px;padding:4px 5px;gap:4px}
  body.touch #invBar .ib-slot{width:40px;height:40px;font-size:18px}
  body.touch #invBar .ib-bag{width:34px;height:40px;font-size:15px}
  #prompt{bottom:78px}
  body.touch #prompt{bottom:66px}`;
  document.head.appendChild(css);

  const barEl = document.createElement('div'); barEl.id = 'invBar';
  const aimEl = document.createElement('div'); aimEl.id = 'invAim';
  const modalEl = document.createElement('div'); modalEl.id = 'invModal';
  modalEl.innerHTML = `<div class="im-box">
    <div class="im-top"><h3>🎒 INVENTARIO</h3><button class="im-close" id="imClose">✕</button></div>
    <div class="im-grid" id="imGrid"></div>
    <div class="im-info" id="imInfo"></div>
    <div class="im-foot"><b>I</b>: abrir/cerrar · <b>Tab / X</b>: cambiar rápido · <b>Click izq / F</b>: disparar lanzacohetes</div>
  </div>`;
  document.body.append(barEl, aimEl, modalEl);

  const imGrid = modalEl.querySelector('#imGrid');
  const imInfo = modalEl.querySelector('#imInfo');
  const slotEls = [];
  const cdEls = [];

  for (let i = 0; i < slots.length; i++) {
    const it = slots[i];
    const b = document.createElement('button');
    b.className = 'ib-slot' + (it ? '' : ' empty');
    b.title = it ? it.name : 'Vacío';
    b.innerHTML = `<b>${i + 1}</b>${it ? it.icon : ''}<i class="ib-cd"></i>`;
    b.addEventListener('pointerdown', e => { e.stopPropagation(); if (slots[i]) select(i); });
    barEl.appendChild(b);
    slotEls.push(b);
    cdEls.push(b.querySelector('.ib-cd'));
  }
  const bagBtn = document.createElement('button');
  bagBtn.className = 'ib-bag';
  bagBtn.title = 'Abrir inventario (I)';
  bagBtn.innerHTML = '🎒<small>I</small>';
  bagBtn.addEventListener('pointerdown', e => { e.stopPropagation(); toggleModal(); });
  barEl.appendChild(bagBtn);

  function renderUI() {
    for (let i = 0; i < slots.length; i++) slotEls[i].classList.toggle('sel', i === sel);
    if (modalOpen) {
      imGrid.innerHTML = slots.map((it, i) =>
        `<button class="im-cell${it ? '' : ' empty'}${i === sel ? ' sel' : ''}" data-i="${i}">${it ? `${it.icon}<span>${it.name}</span>` : '<span>Vacío</span>'}</button>`
      ).join('');
      const cur = slots[sel] || ITEMS[0];
      imInfo.innerHTML = `<b>${cur.icon} ${cur.name}</b><div>${cur.desc}</div><div class="im-stats">${cur.stats}</div>`;
    }
  }
  imGrid.addEventListener('click', e => {
    const c = e.target.closest('.im-cell'); if (!c) return;
    const i = +c.dataset.i;
    if (slots[i]) { select(i); closeModal(true); }
  });
  modalEl.querySelector('#imClose').addEventListener('click', () => closeModal(true));
  modalEl.addEventListener('click', e => { if (e.target === modalEl) closeModal(true); });

  function select(i) {
    if (!slots[i]) return;
    sel = i;
    renderUI();
  }
  function quickToggle() {
    select(sel === 1 ? 0 : 1);
  }
  function openModal() {
    if (modalOpen || !api.canOpenModal()) return;
    modalOpen = true;
    modalEl.style.display = 'flex';
    renderUI();
    api.onModalOpen();
  }
  function closeModal(relock = true) {
    if (!modalOpen) return;
    modalOpen = false;
    modalEl.style.display = 'none';
    if (relock) api.onModalClose();
  }
  function toggleModal() {
    if (modalOpen) closeModal(true); else openModal();
  }

  // ---------- disparo y física optimizada del lanzacohetes ----------
  function canUseRpg() {
    return slots[sel]?.id === 'rpg' && api.canUseWeapon() && !api.isEmoting();
  }

  function fire() {
    if (!canUseRpg() || reloadT > 0) return false;
    // tomar slot libre del pool (o reciclar el más viejo)
    let r = rockets.find(x => !x.active);
    if (!r) r = rockets.reduce((a, b) => a.t > b.t ? a : b);

    // dirección exacta al centro de la cámara
    camera.getWorldDirection(_dir);
    // orientar al jugador hacia donde apunta
    api.faceToward(_dir.x, _dir.z);
    // boca del lanzador: hombro del jugador + 1.05 m adelante para no autoexplotar
    const p = api.pos();
    _origin.set(p.x, p.y + 1.48, p.z).addScaledVector(_dir, 1.05);

    if (!r.active) activeCount++;
    r.active = true;
    r.x = _origin.x; r.y = _origin.y; r.z = _origin.z;
    r.vx = _dir.x * ROCKET_SPEED;
    r.vy = _dir.y * ROCKET_SPEED + 1.2;
    r.vz = _dir.z * ROCKET_SPEED;
    r.t = 0; r.smokeT = 0;
    r.grp.position.set(r.x, r.y, r.z);
    _look.set(r.x + r.vx, r.y + r.vy, r.z + r.vz);
    r.grp.lookAt(_look);
    r.grp.visible = true;

    reloadT = RELOAD_TIME;
    recoilT = 1;
    warheadM.visible = false;
    warheadFP.visible = false;
    api.playRocket();
    // pequeño fogonazo trasero (backblast) usando el pool de humo ya existente
    api.emitSmoke(p.x - _dir.x * .6, p.y + 1.42, p.z - _dir.z * .6, false);
    api.emitSmoke(p.x - _dir.x * .9, p.y + 1.46, p.z - _dir.z * .9, false);
    return true;
  }

  function hitBuilding(x, y, z) {
    if (y > 14.5) return false;
    return api.insideCol(x, z);
  }

  function detonate(r, x, y, z) {
    r.active = false;
    r.grp.visible = false;
    activeCount = Math.max(0, activeCount - 1);

    // explosión visual, sonido, ragdoll y sincronización multijugador (pool existente)
    api.explodeAt(x, Math.max(.2, y), z, true);

    // onda expansiva física sobre autos spawneados
    for (const c of api.cars()) {
      const s = c.state;
      const dx = s.x - x, dy = (s.y + .7) - y, dz = s.z - z;
      const d = Math.hypot(dx, dy, dz);
      if (d < BLAST_R) {
        const f = Math.pow(1 - d / BLAST_R, 1.15);
        const dl = Math.hypot(dx, dz) || 1;
        c.chassis.wakeUp();
        const imp = 4600 * f * (c.def.mass / 1200);
        c.chassis.applyImpulse(
          new CANNON.Vec3((dx / dl) * imp, (3400 + 2600 * f) * (c.def.mass / 1200), (dz / dl) * imp),
          new CANNON.Vec3(0, -.2, 0)
        );
        const dmg = Math.round(75 * f);
        if (dmg > 4) api.damageCar(c, dmg);
      }
    }

    // onda expansiva sobre helicóptero si está spawneado
    const h = api.heli();
    if (h && h.spawned) {
      const dx = h.x - x, dy = (h.y + 1.2) - y, dz = h.z - z;
      const d = Math.hypot(dx, dy, dz);
      if (d < BLAST_R + 2) {
        const f = 1 - d / (BLAST_R + 2);
        const dl = Math.hypot(dx, dz) || 1;
        api.damageHeli(Math.round(80 * f), (dx / dl) * 9 * f, 6 * f, (dz / dl) * 9 * f);
      }
    }
  }

  function update(dt) {
    const usable = api.canUseWeapon();
    const emoting = api.isEmoting();
    const fp = api.isFirstPerson();
    const rpgOn = usable && !emoting && slots[sel]?.id === 'rpg';

    // visibilidad del HUD, mira y modelo 3D (se oculta durante emotes; en 1ra persona usa el viewmodel en cámara)
    barEl.style.display = usable ? 'flex' : 'none';
    aimEl.style.display = rpgOn && !modalOpen ? 'block' : 'none';
    aimEl.classList.toggle('cd', reloadT > 0);
    rpgGroup.visible = rpgOn && !fp;
    fpRpg.visible = rpgOn && fp;
    if (rpgOn && !fp) {
      rpgGroup.rotation.x = Math.max(-.45, Math.min(.55, api.pitch()));
    }
    if (recoilT > 0) recoilT = Math.max(0, recoilT - dt * 4.5);
    if (rpgOn && fp) {
      fpRpg.position.set(.34, -.26 + recoilT * .03, -.58 + recoilT * .10);
      fpRpg.rotation.x = -recoilT * .12;
    }

    // recarga
    if (reloadT > 0) {
      reloadT = Math.max(0, reloadT - dt);
      cdEls[1].style.width = ((reloadT / RELOAD_TIME) * 100).toFixed(1) + '%';
      if (reloadT <= 0) { warheadM.visible = true; warheadFP.visible = true; cdEls[1].style.width = '0'; }
    }

    // salida rápida si no hay cohetes volando (0 CPU en reposo)
    if (activeCount === 0) return;

    const cars = api.cars();
    const heli = api.heli();
    const remotes = api.remoteMarkers();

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

      for (let k = 0; k < steps; k++) {
        r.x += r.vx * h;
        r.y += r.vy * h;
        r.z += r.vz * h;

        // 1) piso / techos caminables
        const gy = api.groundY(r.x, r.z, r.y);
        if (r.y <= gy + .12) { detonate(r, r.x, gy + .15, r.z); hit = true; break; }

        // 2) edificios y paredes (hash espacial O(1))
        if (hitBuilding(r.x, r.y, r.z)) { detonate(r, r.x, r.y, r.z); hit = true; break; }

        // 3) autos locales
        for (let ci = 0; ci < cars.length; ci++) {
          const s = cars[ci].state;
          if (Math.abs(r.x - s.x) < 2.2 && Math.abs(r.z - s.z) < 2.2 && Math.abs(r.y - (s.y + .75)) < 1.35) {
            detonate(r, r.x, r.y, r.z); hit = true; break;
          }
        }
        if (hit) break;

        // 4) helicóptero
        if (heli && heli.spawned && Math.abs(r.x - heli.x) < 3.2 && Math.abs(r.z - heli.z) < 3.2 && Math.abs(r.y - (heli.y + 1.2)) < 1.9) {
          detonate(r, r.x, r.y, r.z); hit = true; break;
        }

        // 5) jugadores / vehículos remotos en multijugador
        for (let ri = 0; ri < remotes.length; ri++) {
          const rm = remotes[ri];
          const rad = rm.mode === 'foot' ? .9 : 2.3;
          if (Math.abs(r.x - rm.x) < rad && Math.abs(r.z - rm.z) < rad && r.y < (rm.y || 0) + 2.2) {
            detonate(r, r.x, r.y, r.z); hit = true; break;
          }
        }
        if (hit) break;
      }

      if (hit) continue;
      r.grp.position.set(r.x, r.y, r.z);
      _look.set(r.x + r.vx, r.y + r.vy, r.z + r.vz);
      r.grp.lookAt(_look);
      // leve parpadeo en la llama del motor
      r.flame.scale.setScalar(.85 + Math.sin(r.t * 55) * .22);

      // estela de humo limitada (cada 45 ms -> muy liviana)
      r.smokeT += dt;
      if (r.smokeT >= .045) {
        r.smokeT = 0;
        api.emitSmoke(r.x, r.y, r.z, false);
      }
    }
  }

  renderUI();

  return {
    update,
    fire,
    select,
    quickToggle,
    openModal,
    closeModal,
    toggleModal,
    get modalOpen() { return modalOpen; },
    get hasRpg() { return canUseRpg(); },
    get equippedId() { return slots[sel]?.id || 'hands'; },
  };
}
