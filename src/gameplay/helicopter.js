// Helicóptero Comunal de Peyrano (modelo 3D Maverick/Bell 407 + física real cannon-es + controles estilo GTA)
export function createHelicopter(env) {
  const {
    THREE, CANNON, lam, scene, world, matGround, matRamp, matChassis, ROAD_Y,
    logoTex, emitSparks, emitSmoke, addCamShake, isAdminInf, onCrash, onBump,
  } = env;

  /* =========================================================
     Modelo 3D: Helicóptero de la Comuna de Peyrano
     +Z = frente, +Y = arriba, +X = izquierda, y = 0 = base de los patines
     ========================================================= */
  function makeHeli() {
    const g = new THREE.Group();
    const M = c => lam({ color: c });
    const WHITE = M(0xf2f4f7);
    const NAVY = M(0x1b467a);
    const YEL = M(0xf2c40f);
    const DARK = M(0x23272d);
    const METAL = M(0x7c848e);
    const GLASS = M(0x182633);
    const BLADE = M(0x1f2226);

    const addBox = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, parent = g) => {
      const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      me.position.set(x, y, z);
      me.rotation.set(rx, ry, rz);
      me.castShadow = true;
      me.receiveShadow = true;
      parent.add(me);
      return me;
    };
    const addCyl = (rt, rb, h, m, x, y, z, rx = 0, ry = 0, rz = 0, seg = 12, parent = g) => {
      const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
      me.position.set(x, y, z);
      me.rotation.set(rx, ry, rz);
      me.castShadow = true;
      parent.add(me);
      return me;
    };

    // ---- Patines de aterrizaje (skids) ----
    for (const s of [-1, 1]) {
      addCyl(.055, .055, 3.1, DARK, s * .98, .08, .45, Math.PI / 2);                    // patín principal
      addCyl(.05, .055, .55, DARK, s * .98, .2, 2.18, Math.PI / 2 - .48);               // punta delantera curva
      // 2 soportes inclinados por lado
      for (const z of [-.55, 1.35]) {
        addCyl(.04, .04, .76, DARK, s * .84, .42, z, 0, 0, s * .36);
      }
      // estribo lateral
      addBox(.14, .04, 1.35, METAL, s * .98, .36, .4);
    }

    // ---- Fuselaje principal (panza azul + franja amarilla + cabina blanca) ----
    addBox(1.56, .48, 3.15, NAVY, 0, .92, .3);                                          // panza inferior azul
    addBox(1.62, .12, 3.22, YEL, 0, 1.18, .3);                                          // franja amarilla Comuna
    addBox(1.58, .88, 2.75, WHITE, 0, 1.64, .05);                                       // cabina superior blanca
    addBox(1.42, .22, 2.35, WHITE, 0, 2.12, -.05);                                      // techo redondeado

    // Trompa aerodinámica (nariz inclinada hacia adelante)
    addBox(1.44, .42, .95, NAVY, 0, .96, 2.18, .22);
    addBox(1.48, .1, .92, YEL, 0, 1.17, 2.16, .16);
    addBox(1.32, .38, .65, NAVY, 0, .98, 2.74, .42);                                    // punta de trompa
    // Foco buscahuellas bajo la nariz
    addCyl(.11, .14, .22, DARK, 0, .72, 2.25, Math.PI / 2);
    const lampLens = new THREE.Mesh(new THREE.CircleGeometry(.11, 14), new THREE.MeshBasicMaterial({ color: 0xfff4cc }));
    lampLens.position.set(0, .72, 2.37);
    g.add(lampLens);

    // Parabrisas panorámico y ventanillas laterales
    addBox(1.44, .06, 1.28, GLASS, 0, 1.66, 1.85, .86);                                 // parabrisas principal
    addBox(1.32, .05, .48, GLASS, 0, 1.16, 2.38, 1.24);                                 // visor inferior de trompa
    for (const s of [-1, 1]) {
      addBox(.07, .98, .12, WHITE, s * .74, 1.62, 1.68, -.68);                          // parantes frontales
      addBox(.03, .62, 1.05, GLASS, s * .8, 1.68, .82);                                 // puerta delantera (vidrio)
      addBox(.03, .58, .92, GLASS, s * .8, 1.68, -.42);                                 // ventana pasajero
      addBox(.04, .92, .08, DARK, s * .8, 1.56, .2);                                    // división puertas
      addBox(.04, .18, .08, DARK, s * .81, 1.32, .45);                                  // manija
      // Escudo circular de la Comuna de Peyrano en ambos lados
      const lg = new THREE.Mesh(
        new THREE.CircleGeometry(.26, 28),
        new THREE.MeshLambertMaterial({ map: logoTex, polygonOffset: true, polygonOffsetFactor: -2 })
      );
      lg.position.set(s * .82, .94, .45);
      lg.rotation.y = s * Math.PI / 2;
      g.add(lg);
      // Luces de navegación (rojo babor +X, verde estribor -X)
      const navCol = s > 0 ? 0xff2a2a : 0x22e055;
      const nav = new THREE.Mesh(new THREE.SphereGeometry(.065, 8, 8), new THREE.MeshBasicMaterial({ color: navCol }));
      nav.position.set(s * .84, 1.18, 1.55);
      g.add(nav);
    }

    // ---- Carena de turbina superior y escapes ----
    addBox(.98, .44, 2.25, WHITE, 0, 2.34, -.35);
    addBox(.72, .22, .65, DARK, 0, 2.36, .82, .35);                                     // toma de aire frontal
    for (const s of [-1, 1]) {
      addCyl(.11, .13, .45, METAL, s * .28, 2.3, -1.55, Math.PI / 2);                   // escapes de turbina
    }

    // ---- Cono de cola (tail boom) y estabilizadores ----
    addBox(1.12, .72, 1.15, WHITE, 0, 1.52, -1.68, -.08);                               // transición trasera
    addBox(1.16, .12, 1.18, YEL, 0, 1.24, -1.68);
    addCyl(.22, .46, 4.15, WHITE, 0, 1.56, -4.05, Math.PI / 2, 0, 0, 10);               // tubo de cola cónico
    // Estabilizador horizontal + aletas
    addBox(1.85, .07, .46, NAVY, 0, 1.54, -4.35);
    for (const s of [-1, 1]) addBox(.06, .48, .5, YEL, s * .92, 1.56, -4.35);
    // Deriva vertical (aleta de cola)
    addBox(.14, 1.58, .72, NAVY, 0, 1.88, -6.0, -.26);
    addBox(.16, .35, .64, YEL, 0, 2.48, -6.12, -.26);
    addBox(.12, .65, .42, WHITE, 0, 1.12, -5.88, .28);                                  // aleta ventral
    addCyl(.03, .03, .55, DARK, 0, .78, -5.85, .4);                                     // patín protector de cola
    // Baliza anticolisión roja en la punta de la cola
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), beaconMat);
    beacon.position.set(0, 2.74, -6.18);
    g.add(beacon);

    // ---- Rotor principal (4 palas + disco difuso de alta velocidad) ----
    addCyl(.09, .12, .52, DARK, 0, 2.72, .05);                                          // mástil
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.95, .05);
    g.add(mainRotor);
    addCyl(.26, .28, .18, DARK, 0, 0, 0, 0, 0, 0, 12, mainRotor);                       // cabeza del rotor
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      const arm = new THREE.Group();
      arm.rotation.y = a;
      mainRotor.add(arm);
      addBox(.24, .03, 4.15, BLADE, 0, .02, 2.12, 0, 0, 0, arm);                        // pala larga
      addBox(.245, .034, .38, YEL, 0, .02, 4.02, 0, 0, 0, arm);                         // punta amarilla
    }
    const blurMat = new THREE.MeshBasicMaterial({
      color: 0x1a1e24, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false,
    });
    const blurDisc = new THREE.Mesh(new THREE.RingGeometry(.55, 4.28, 36), blurMat);
    blurDisc.rotation.x = -Math.PI / 2;
    blurDisc.position.y = .015;
    mainRotor.add(blurDisc);

    // ---- Rotor de cola (2 palas en el costado derecho -X) ----
    addCyl(.06, .07, .28, DARK, -.16, 1.92, -6.02, 0, 0, Math.PI / 2);
    const tailRotor = new THREE.Group();
    tailRotor.position.set(-.28, 1.92, -6.02);
    g.add(tailRotor);
    addCyl(.1, .1, .08, METAL, 0, 0, 0, 0, 0, Math.PI / 2, 10, tailRotor);
    addBox(.03, 1.38, .12, BLADE, 0, 0, 0, 0, 0, 0, tailRotor);
    addBox(.032, .2, .125, YEL, 0, .62, 0, 0, 0, 0, tailRotor);
    addBox(.032, .2, .125, YEL, 0, -.62, 0, 0, 0, 0, tailRotor);

    // ---- Foco delantero nocturno ----
    const light = new THREE.SpotLight(0xfff5d6, 0, 95, Math.PI / 4.5, 0.5, 1.25);
    light.position.set(0, .72, 2.35);
    light.target.position.set(0, -8, 28);
    g.add(light, light.target);

    scene.add(g);
    return { g, mainRotor, tailRotor, blurDisc, blurMat, beacon, beaconMat, bodyMat: WHITE, light };
  }

  const HELI = makeHeli();

  /* =========================================================
     Física real en cannon-es (cuerpo rígido de 1.450 kg)
     ========================================================= */
  const HELI_CY = 1.13;                                                                 // altura del centro de masa sobre la base de los patines
  const matHeli = new CANNON.Material('heli');
  world.addContactMaterial(new CANNON.ContactMaterial(matGround, matHeli, { friction: .55, restitution: .03 }));
  world.addContactMaterial(new CANNON.ContactMaterial(matRamp, matHeli, { friction: .35, restitution: .02 }));
  if (matChassis) world.addContactMaterial(new CANNON.ContactMaterial(matChassis, matHeli, { friction: .25, restitution: .08 }));

  const heliBody = new CANNON.Body({
    mass: 1450, material: matHeli, angularDamping: .32, linearDamping: .02,
  });
  heliBody.addShape(new CANNON.Box(new CANNON.Vec3(.98, .55, 1.55)), new CANNON.Vec3(0, -.58, .45));   // patines + panza (base en -1.13)
  heliBody.addShape(new CANNON.Box(new CANNON.Vec3(.86, .64, 1.80)), new CANNON.Vec3(0, .52, .15));    // cabina + turbina
  heliBody.addShape(new CANNON.Box(new CANNON.Vec3(.24, .34, 2.05)), new CANNON.Vec3(0, .32, -3.65));  // tubo de cola
  heliBody.kind = 'heli';
  world.addBody(heliBody);

  // Estado público del helicóptero (arranca estacionado junto al playón de las rampas, listo para usar o invocar desde Admin)
  const heli = {
    x: 92, y: ROAD_Y, z: -702, h: Math.PI,
    vx: 0, vy: 0, vz: 0, speed: 0, alt: 0,
    rpm: 0, hp: 100, broken: false, hitCd: 0,
    grounded: true, flip: 0, spawned: true,
    // Entradas actuales (actualizadas cada frame para el preStep de física a 60 Hz)
    inColl: 0, inYaw: 0, inPitch: 0, inRoll: 0, active: false,
  };

  let heliHits = [];
  heliBody.addEventListener('collide', e => {
    const imp = Math.abs(e.contact.getImpactVelocityAlongNormal()), o = e.body;
    const bi = e.contact.bi === heliBody, r = bi ? e.contact.ri : e.contact.rj, base = bi ? heliBody.position : o.position;
    const n = e.contact.ni, s = bi ? -1 : 1;
    heliHits.push({ imp, kind: o.kind, x: base.x + r.x, y: base.y + r.y, z: base.z + r.z, nx: n.x * s, nz: n.z * s });
  });

  const W_UP = new CANNON.Vec3(0, 1, 0);
  const _hFwd = new CANNON.Vec3(), _hUp = new CANNON.Vec3(), _hRight = new CANNON.Vec3();
  const _locUp = new CANNON.Vec3(), _locAv = new CANNON.Vec3(), _locTau = new CANNON.Vec3(), _wTau = new CANNON.Vec3();
  const _invQ = new CANNON.Quaternion(), _hq = new THREE.Quaternion(), _hoff = new THREE.Vector3();
  const BODY_OK = new THREE.Color(0xf2f4f7), BODY_DMG = new THREE.Color(0x5b5d60);

  function damageHeli(d) {
    if (d <= 0 || isAdminInf()) return;
    heli.hp = Math.max(0, heli.hp - d);
    HELI.bodyMat.color.copy(BODY_OK).lerp(BODY_DMG, (1 - heli.hp / 100) * .72);
    if (heli.hp <= 0) heli.broken = true;
  }

  function repairHeli() {
    heli.hp = 100;
    heli.broken = false;
    heli.flip = 0;
    HELI.bodyMat.color.copy(BODY_OK);
    if (_hUp.y < .7) placeHeli(heli.x, Math.max(heli.y, ROAD_Y) + .4, heli.z, heli.h);
  }

  function ensureHeli() {
    if (heli.spawned) return;
    heli.spawned = true;
    HELI.g.visible = true;
    if (!world.bodies.includes(heliBody)) world.addBody(heliBody);
  }

  function despawnHeli() {
    if (!heli.spawned) return;
    heli.spawned = false;
    heli.active = false;
    heli.rpm = 0;
    heli.inColl = heli.inYaw = heli.inPitch = heli.inRoll = 0;
    HELI.g.visible = false;
    HELI.light.intensity = 0;
    heliHits = [];
    if (world.bodies.includes(heliBody)) world.removeBody(heliBody);
  }

  function placeHeli(x, y, z, h, idleRpm = 0) {
    ensureHeli();
    heliBody.position.set(x, Math.max(y, ROAD_Y) + HELI_CY + .06, z);
    heliBody.quaternion.setFromAxisAngle(W_UP, h);
    heliBody.velocity.setZero();
    heliBody.angularVelocity.setZero();
    heliBody.wakeUp();
    heli.x = x; heli.y = Math.max(y, ROAD_Y); heli.z = z; heli.h = h;
    heli.vx = heli.vy = heli.vz = heli.speed = 0;
    heli.flip = 0;
    if (idleRpm > 0) heli.rpm = Math.max(heli.rpm, idleRpm);
  }

  // ---- Dinámica de vuelo estilo GTA V en cada paso de 60 Hz de cannon-es ----
  world.addEventListener('preStep', () => {
    if (!heli.spawned) return;
    const q = heliBody.quaternion;
    q.vmult(W_UP, _hUp);
    q.inverse(_invQ);
    _invQ.vmult(W_UP, _locUp);
    _invQ.vmult(heliBody.angularVelocity, _locAv);

    const mass = heliBody.mass;
    const mg = mass * 9.82;
    const alt = Math.max(0, heliBody.position.y - HELI_CY - ROAD_Y);
    const onGnd = alt < .38 && Math.abs(heliBody.velocity.y) < 1.2 && _hUp.y > .75;
    heli.grounded = onGnd;

    const liftK = heli.rpm * heli.rpm;
    const canFly = !heli.broken && heli.rpm > .22 && _locUp.y > .25;

    if (canFly) {
      // 1) Colectivo (empuje vertical a lo largo del eje +Y local del rotor)
      let thrust = 0;
      if (heli.active) {
        const c = heli.inColl;
        if (c > 0) {
          // Subir (W): potencia fuerte, compensa el ladeo y suaviza tope de trepada (~18 m/s) y techo (210-240 m)
          const climbCap = Math.max(0, 1 - Math.max(0, heliBody.velocity.y - 10) / 10);
          const ceilCap = Math.max(0, 1 - Math.max(0, alt - 205) / 35);
          const hover = mg / Math.max(.72, _hUp.y);
          thrust = hover + mg * .62 * c * climbCap * ceilCap;
        } else if (c < 0) {
          // Bajar (S): descenso controlado; si ya apoya en patines corta el empuje para quedar firme
          thrust = onGnd ? mg * .12 : mg * .48;
        } else {
          // Sin W ni S: en tierra queda apoyado; en el aire mantiene altura suave estilo GTA V
          if (onGnd) thrust = mg * .3;
          else thrust = mg / Math.max(.76, _hUp.y) - heliBody.velocity.y * mass * .95;
        }
      } else {
        // Piloto bajó: si todavía gira el rotor, empuje decreciente (cae suave si estaba en el aire)
        thrust = onGnd ? 0 : mg * .55;
      }

      thrust = Math.max(0, thrust) * liftK;
      heliBody.applyForce(new CANNON.Vec3(_hUp.x * thrust, _hUp.y * thrust, _hUp.z * thrust));

      // 2) Estabilización PD + controles de inclinación (Pitch/Roll) y guiñada (Yaw A/D) estilo GTA
      const curPitch = -Math.atan2(_locUp.z, _locUp.y);                                 // + = nariz abajo (acelerar adelante)
      const curRoll = Math.atan2(_locUp.x, _locUp.y);                                   // + = inclinado a la derecha (-X)
      const airCtl = heli.active && (!onGnd || heli.inColl > 0);
      const tgtPitch = airCtl ? heli.inPitch * .58 : 0;                                 // máx ~33°
      const tgtRoll = airCtl ? heli.inRoll * .62 : 0;                                   // máx ~35°
      const tgtYawRate = (heli.active && (!onGnd || heli.inColl > 0 || heli.rpm > .55)) ? heli.inYaw * 1.65 : 0;

      const Ix = heliBody.inertia.x, Iy = heliBody.inertia.y, Iz = heliBody.inertia.z;
      const eff = Math.min(1, liftK * 1.35);
      const wnP = 4.3, zP = .92;
      const wnR = 4.7, zR = .92;
      _locTau.set(
        Ix * (wnP * wnP * (tgtPitch - curPitch) - 2 * zP * wnP * _locAv.x) * eff,
        Iy * (5.8 * (tgtYawRate - _locAv.y)) * eff,
        Iz * (wnR * wnR * (tgtRoll - curRoll) - 2 * zR * wnR * _locAv.z) * eff
      );
      q.vmult(_locTau, _wTau);
      heliBody.applyTorque(_wTau);
    }

    // 3) Resistencia aerodinámica realista (velocidad crucero ~165-185 km/h, frenado suave al nivelar)
    const v = heliBody.velocity;
    const spd = v.length();
    if (spd > .05) {
      const dragK = mass * (.055 + .0021 * spd);
      heliBody.applyForce(new CANNON.Vec3(-v.x * dragK, -v.y * mass * .04, -v.z * dragK));
    }
    // Amortiguación lateral suave en vuelo para maniobras precisas
    if (!onGnd && canFly) {
      q.vmult(new CANNON.Vec3(1, 0, 0), _hRight);
      const vSide = v.dot(_hRight);
      heliBody.applyForce(new CANNON.Vec3(-_hRight.x * vSide * mass * .18, 0, -_hRight.z * vSide * mass * .18));
    }
  });

  let hSmkT = 0;

  function updateHeli(dt, flying, keys, t) {
    if (!heli.spawned) return;
    heli.active = flying;

    // ---- Leer controles GTA V (PC + soporte completo para teclado sin numpad) ----
    // W/S = subir/bajar potencia · A/D = girar sobre eje (yaw)
    // Flechas ↑/↓ o Num 8/5 = inclinar adelante/atrás · Flechas ←/→ o Num 4/6 = ladear izq/der
    const ctl = flying && !heli.broken;
    heli.inColl = ctl ? (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) : 0;
    heli.inYaw = ctl ? (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0) : 0;
    heli.inPitch = ctl ? ((keys.ArrowUp || keys.Numpad8) ? 1 : 0) - ((keys.ArrowDown || keys.Numpad5) ? 1 : 0) : 0;
    heli.inRoll = ctl ? ((keys.ArrowRight || keys.Numpad6) ? 1 : 0) - ((keys.ArrowLeft || keys.Numpad4) ? 1 : 0) : 0;

    // ---- Aceleración / desaceleración realista del rotor ----
    if (ctl) {
      const tgtRpm = heli.inColl > 0 ? 1 : !heli.grounded ? .92 : .7;
      const rate = tgtRpm > heli.rpm ? .55 : .28;
      heli.rpm += Math.sign(tgtRpm - heli.rpm) * Math.min(Math.abs(tgtRpm - heli.rpm), rate * dt);
      if (heli.inColl > 0 || !heli.grounded) heliBody.wakeUp();
    } else {
      heli.rpm = Math.max(0, heli.rpm - .22 * dt);
    }

    // ---- Procesar impactos, chispas y daño ----
    heli.hitCd = Math.max(0, heli.hitCd - dt);
    heliBody.quaternion.vmult(W_UP, _hUp);
    let worst = null;
    for (const h of heliHits) if (!worst || h.imp > worst.imp) worst = h;
    heliHits = [];
    if (worst) {
      const piso = worst.kind === 'piso' || worst.kind === 'vereda' || worst.kind === 'rampa';
      const hardLand = piso && (_hUp.y < .75 || worst.imp > 6.5);
      const wallHit = !piso && worst.imp > 3.2;
      if ((hardLand || wallHit) && heli.hitCd <= 0) {
        emitSparks(worst.x, worst.y, worst.z, worst.nx, worst.nz, worst.imp * 1.4);
        addCamShake(Math.min(1.2, worst.imp * .09));
        onCrash?.(Math.min(1.3, worst.imp / 10), wallHit || _hUp.y < .75);
        const dmg = wallHit ? (worst.imp - 2.5) * 4.5 : (worst.imp - 5.5) * 5.2;
        damageHeli(Math.max(0, dmg));
        heli.hitCd = .3;
      } else if (piso && worst.imp > 2.2) {
        addCamShake(Math.min(.35, worst.imp * .04));
        onBump?.(Math.min(1, worst.imp / 6));
      }
    }
    // Si vuelca de costado con las palas girando, las aspas rozan el suelo
    if (_hUp.y < .45 && heli.rpm > .35 && heli.alt < 2.2 && heli.hitCd <= 0) {
      emitSparks(heli.x, Math.max(.3, heli.y + 1.2), heli.z, Math.random() - .5, Math.random() - .5, 8);
      addCamShake(.6);
      onCrash?.(.85, true);
      damageHeli(18);
      heli.rpm = Math.max(0, heli.rpm - .4);
      heli.hitCd = .35;
    }

    // ---- Humo del motor si está dañado ----
    if (heli.hp < 45) {
      const rate = heli.hp <= 0 ? 15 : heli.hp < 20 ? 10 : 5;
      hSmkT += dt * rate;
      while (hSmkT > 1) {
        hSmkT -= 1;
        emitSmoke(
          heli.x + (Math.random() - .5) * .6,
          heli.y + 2.35,
          heli.z + (Math.random() - .5) * .6,
          heli.hp < 20
        );
      }
      if (heli.hp < 20 && Math.random() < dt * 2) {
        emitSparks(heli.x, heli.y + 2.2, heli.z, Math.random() - .5, Math.random() - .5, 1.5);
      }
    }

    // ---- Sincronizar estado y malla 3D con cannon-es ----
    const p = heliBody.position;
    heliBody.quaternion.vmult(new CANNON.Vec3(0, 0, 1), _hFwd);
    heli.x = p.x;
    heli.z = p.z;
    heli.y = p.y - HELI_CY;
    heli.alt = Math.max(0, heli.y - ROAD_Y);
    heli.vx = heliBody.velocity.x;
    heli.vy = heliBody.velocity.y;
    heli.vz = heliBody.velocity.z;
    heli.speed = Math.hypot(heli.vx, heli.vz);
    if (Math.hypot(_hFwd.x, _hFwd.z) > .2) heli.h = Math.atan2(_hFwd.x, _hFwd.z);
    heli.flip = (_hUp.y < .45 && heli.alt < 1.5) ? 1 : 0;

    _hq.set(heliBody.quaternion.x, heliBody.quaternion.y, heliBody.quaternion.z, heliBody.quaternion.w);
    HELI.g.quaternion.copy(_hq);
    _hoff.set(0, -HELI_CY, 0).applyQuaternion(_hq);
    HELI.g.position.set(p.x + _hoff.x, p.y + _hoff.y, p.z + _hoff.z);

    // Giro de rotores y disco difuso
    const spin = heli.rpm * 26 * dt;
    HELI.mainRotor.rotation.y += spin;
    HELI.tailRotor.rotation.x += spin * 3.8;
    HELI.blurMat.opacity = Math.max(0, Math.min(.28, (heli.rpm - .45) * .55));

    // Baliza roja parpadeante en la cola
    const blink = (heli.rpm > .15 || flying) && ((Math.floor(t * 2.4) % 2) === 0);
    HELI.beaconMat.color.setHex(blink ? 0xff2a2a : 0x5a1010);
  }

  const nearHeli = pos => heli.spawned && Math.hypot(pos.x - heli.x, pos.z - heli.z) < 7.5 && Math.abs(pos.y - heli.y) < 4.5;
  const heliCircles = () => heli.spawned ? [-2.4, -.5, 1.4].map(o => ({
    x: heli.x + Math.sin(heli.h) * o,
    z: heli.z + Math.cos(heli.h) * o,
    y: heli.y + .2,
  })) : [];

  placeHeli(heli.x, ROAD_Y, heli.z, heli.h, 0);

  return { HELI, heli, heliBody, placeHeli, despawnHeli, repairHeli, damageHeli, updateHeli, nearHeli, heliCircles };
}
