import { horaLlorona } from '../gameplay/llorona.js';
import { ruralReliefY } from './terrain.js';
// Ciclo Día / Tarde / Noche dinámico: cielo, niebla, sol/luna, estrellas, faroles callejeros y faros del auto
export function initDayNight(ctx) {
  const { THREE, scene, sun, hemi, setSunDir, balls, ledHeads, lampSpots } = ctx;

  // Estado del ciclo (arranca al mediodía; ciclo completo de ~20 minutos reales)
  const state = {
    hour: 13.0,
    paused: false,
    speed: 0.02,
    nightFactor: 0,
    lampFactor: 0,
  };

  // Bóveda celeste (sol, luna y estrellas que acompañan al jugador)
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(42, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false })
  );
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(28, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xdce8ff, fog: false })
  );
  skyGroup.add(sunDisc, moonDisc);

  // Estrellas en hemisferio superior
  const starCount = 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.12 + Math.random() * 0.88);
    const r = 1550;
    starPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xeaf2ff, size: 7, sizeAttenuation: true, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  skyGroup.add(stars);

  // Pool dinámico de PointLights (escala según la calidad gráfica: 8 en bajo hasta 40 en alto)
  const MAX_LAMP_N = 40;
  let lampCount = 14, lampMaxDist = 135;
  const lampLights = [];
  const makeLampLight = () => {
    const pl = new THREE.PointLight(0xeaf4ff, 0, 48, 1.45);
    pl.position.set(0, 6.4, 0);
    scene.add(pl);
    return pl;
  };
  for (let i = 0; i < lampCount; i++) lampLights.push(makeLampLight());
  function setMaxLights(n, maxDist) {
    const target = Math.max(4, Math.min(MAX_LAMP_N, n | 0));
    while (lampLights.length < target) lampLights.push(makeLampLight());
    while (lampLights.length > target) {
      const pl = lampLights.pop();
      pl.intensity = 0;
      scene.remove(pl);
    }
    lampCount = target;
    if (maxDist > 0) lampMaxDist = maxDist;
    lastLampUpdate = 999;
  }
  const extraSpots = [];
  function addLightSpot(x, y, z, col = 0xffffff, dist = 26, decay = 2, kind = 'fixed', baseInt = 1.0) {
    extraSpots.push({
      x, y, z,
      col: (col && col.isColor) ? col.getHex() : (col | 0),
      dist: dist || 26,
      decay: decay ?? 2,
      kind,
      baseInt,
    });
  }
  const _wp = new THREE.Vector3();
  function absorbLights(arr, kind) {
    if (!arr || !arr.length) return;
    scene.updateMatrixWorld(true);
    for (const pl of arr) {
      pl.getWorldPosition(_wp);
      addLightSpot(_wp.x, _wp.y, _wp.z, pl.color.getHex(), pl.distance || 26, pl.decay ?? 2, kind, pl.intensity);
      pl.parent?.remove(pl);
    }
    arr.length = 0;
  }
  absorbLights(ctx.warmLights, 'warm');
  absorbLights(ctx.stadiumFloodLights, 'flood');
  absorbLights(ctx.canopyLights, 'canopy');
  absorbLights(ctx.staticLights, 'fixed');
  const bestD2 = new Float64Array(MAX_LAMP_N), bestX = new Float64Array(MAX_LAMP_N), bestY = new Float64Array(MAX_LAMP_N), bestZ = new Float64Array(MAX_LAMP_N);
  const bestCol = new Int32Array(MAX_LAMP_N), bestDist = new Float32Array(MAX_LAMP_N), bestDecay = new Float32Array(MAX_LAMP_N), bestInt = new Float32Array(MAX_LAMP_N);
  let lampY = null;

  // Paleta clave por hora del día [hora, cielo, sol, hemiSky, hemiGround, sunInt, hemiInt]
  const KEYS = [
    [0.0,  0x0b1224, 0x6f8ec9, 0x1a2848, 0x101820, 0.42, 0.36], // medianoche
    [5.0,  0x121c36, 0x7c9ad4, 0x223254, 0x161f28, 0.40, 0.40], // madrugada
    [6.3,  0xe08d63, 0xff9a52, 0xffb88c, 0x4c4a38, 1.35, 0.78], // amanecer
    [8.0,  0x82bef0, 0xfff0d4, 0xd4ebff, 0x5d6b3a, 2.25, 1.22], // mañana
    [13.0, 0x7cc0f4, 0xfff4e0, 0xd4ecff, 0x5d6b3a, 2.45, 1.32], // mediodía / día
    [16.8, 0x86bce8, 0xffe2b5, 0xd4e2f2, 0x5c6438, 2.15, 1.15], // tarde
    [18.3, 0xe87a48, 0xff7b38, 0xf29c72, 0x483c34, 1.45, 0.78], // atardecer dorado
    [19.5, 0x352e52, 0xb86d8a, 0x463d68, 0x20222a, 0.55, 0.48], // crepúsculo
    [20.8, 0x0e172e, 0x6f8ec9, 0x1c2b4c, 0x111922, 0.42, 0.38], // noche
    [24.0, 0x0b1224, 0x6f8ec9, 0x1a2848, 0x101820, 0.42, 0.36], // medianoche
  ];

  const cSky = new THREE.Color(), cSky2 = new THREE.Color();
  const cSun = new THREE.Color(), cSun2 = new THREE.Color();
  const cH1 = new THREE.Color(), cH1b = new THREE.Color();
  const cH2 = new THREE.Color(), cH2b = new THREE.Color();
  const lampDayEmissive = new THREE.Color(0x28323c);
  const lampNightEmissive = new THREE.Color(0xdff3ff);
  const base = {
    sky: new THREE.Color(),
    sun: new THREE.Color(),
    h1: new THREE.Color(),
    h2: new THREE.Color(),
    sunInt: 2.45,
    hemiInt: 1.32,
    starOp: 0,
    sunVis: true,
    moonVis: false,
  };
  let lastLampUpdate = 0, lastSunHQ = NaN, lastLampFactor = NaN, prevAppliedLightFactor = NaN;

  function applyLampVisuals(lf) {
    // Encender las luminarias LED y bochas al anochecer o en tormenta oscura
    if (balls && balls.mat && balls.mat.emissive) {
      balls.mat.emissive.copy(lampDayEmissive).lerp(lampNightEmissive, lf);
      balls.mat.emissiveIntensity = 0.5 + lf * 2.4;
    }
    if (ledHeads && ledHeads.mat && ledHeads.mat.emissive) {
      ledHeads.mat.emissive.copy(lampDayEmissive).lerp(lampNightEmissive, lf);
      ledHeads.mat.emissiveIntensity = 0.4 + lf * 3.1;
    }
    // Luces cálidas de guirnaldas (Diablito Bar): siempre cálidas, más brillantes al atardecer/noche/tormenta
    if (ctx.warmBulbMats) {
      for (const m of ctx.warmBulbMats) m.emissiveIntensity = 0.55 + lf * 2.4;
    }
    if (ctx.warmLights) {
      for (const pl of ctx.warmLights) pl.intensity = 0.35 + lf * 3.6;
    }
    // Reflectores de la cancha (Club Rivadavia): se encienden al atardecer, noche o tormenta
    if (ctx.stadiumFloodMats) {
      for (const m of ctx.stadiumFloodMats) m.emissiveIntensity = 0.25 + lf * 4.5;
    }
    if (ctx.stadiumFloodLights) {
      for (const pl of ctx.stadiumFloodLights) pl.intensity = lf * 85;
    }
    // Luces bajo marquesinas (estación Shell): tubos LED emisivos
    if (ctx.canopyLightMats) {
      for (const m of ctx.canopyLightMats) m.emissiveIntensity = 0.45 + lf * 3.2;
    }
  }

  function syncLampFactor() {
    const storm = ctx.weather ? (ctx.weather.getAudioState().storm || 0) : 0;
    const stormLamp = Math.max(0, Math.min(1, (storm - 0.18) / 0.50));
    const lf = Math.max(state.nightFactor, stormLamp);
    if (isNaN(lastLampFactor) || Math.abs(lf - lastLampFactor) > 0.004) {
      state.lampFactor = lf;
      lastLampFactor = lf;
      applyLampVisuals(lf);
    }
  }

  function applyHour(h) {
    h = ((h % 24) + 24) % 24;
    state.hour = h;

    // Buscar intervalo en KEYS
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) {
      if (h >= KEYS[i][0] && h <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    }
    const span = Math.max(0.0001, b[0] - a[0]);
    const t = (h - a[0]) / span;
    const s = t * t * (3 - 2 * t); // smoothstep

    cSky.setHex(a[1]).lerp(cSky2.setHex(b[1]), s);
    cSun.setHex(a[2]).lerp(cSun2.setHex(b[2]), s);
    cH1.setHex(a[3]).lerp(cH1b.setHex(b[3]), s);
    cH2.setHex(a[4]).lerp(cH2b.setHex(b[4]), s);

    base.sky.copy(cSky);
    base.sun.copy(cSun);
    base.h1.copy(cH1);
    base.h2.copy(cH2);
    base.sunInt = a[5] + (b[5] - a[5]) * s;
    base.hemiInt = a[6] + (b[6] - a[6]) * s;

    scene.background.copy(cSky);
    if (scene.fog) scene.fog.color.copy(cSky);
    sun.color.copy(cSun);
    sun.intensity = base.sunInt;
    hemi.color.copy(cH1);
    hemi.groundColor.copy(cH2);
    hemi.intensity = base.hemiInt;

    // Arco del sol (sale ~6:00, cenit ~12:30, se pone ~19:00)
    const sunAngle = ((h - 6.0) / 13.0) * Math.PI; // 0..PI de día
    const sunElev = Math.sin(sunAngle);
    const sunHoriz = Math.cos(sunAngle);
    const dist = 155;

    // Posición visual del sol y la luna en la bóveda
    const sx = -sunHoriz * 1350, sy = sunElev * 1250, sz = 420;
    sunDisc.position.set(sx, sy, sz);
    base.sunVis = sy > -120;
    sunDisc.visible = base.sunVis;
    sunDisc.material.color.copy(cSun);

    const mx = sunHoriz * 1350, my = -sunElev * 1100, mz = -380;
    moonDisc.position.set(mx, my, mz);
    base.moonVis = my > -80;
    moonDisc.visible = base.moonVis;

    // Dirección de la luz principal (cuantizada cada 7,5 min de juego para que la grilla de sombras no titile al moverse el sol)
    const hQ = Math.round(h * 8) / 8;
    if (hQ !== lastSunHQ) {
      lastSunHQ = hQ;
      const qAng = ((hQ - 6.0) / 13.0) * Math.PI;
      const qElev = Math.sin(qAng), qHoriz = Math.cos(qAng);
      if (qElev > 0.08) {
        setSunDir(-qHoriz * dist, Math.max(24, qElev * dist), 48);
      } else {
        const mElev = Math.max(0.32, -qElev);
        setSunDir(qHoriz * dist * 0.7, mElev * dist, -42);
      }
    }

    // Factor de noche (0 = día pleno, 1 = noche cerrada)
    let night = 0;
    if (h >= 18.0 && h < 20.2) night = (h - 18.0) / 2.2;
    else if (h >= 20.2 || h < 5.2) night = 1;
    else if (h >= 5.2 && h < 7.2) night = 1 - (h - 5.2) / 2.0;
    state.nightFactor = night;

    base.starOp = Math.max(0, (night - 0.35) / 0.65) * 0.92;
    starMat.opacity = base.starOp;
    stars.visible = starMat.opacity > 0.02;

    syncLampFactor();
    if (ctx.weather) ctx.weather.applyAtmosphere();
  }

  function updateLamps(cx, cz) {
    syncLampFactor();
    const lf = state.lampFactor;
    prevAppliedLightFactor = lf;
    let n = 0;
    const lim = lampCount;
    const addCand = (d2, x, y, z, col, dist, decay, inten) => {
      if (n < lim) {
        let j = n++;
        while (j > 0 && bestD2[j - 1] > d2) {
          bestD2[j] = bestD2[j - 1]; bestX[j] = bestX[j - 1]; bestY[j] = bestY[j - 1]; bestZ[j] = bestZ[j - 1];
          bestCol[j] = bestCol[j - 1]; bestDist[j] = bestDist[j - 1]; bestDecay[j] = bestDecay[j - 1]; bestInt[j] = bestInt[j - 1];
          j--;
        }
        bestD2[j] = d2; bestX[j] = x; bestY[j] = y; bestZ[j] = z;
        bestCol[j] = col; bestDist[j] = dist; bestDecay[j] = decay; bestInt[j] = inten;
      } else if (d2 < bestD2[lim - 1]) {
        let j = lim - 1;
        while (j > 0 && bestD2[j - 1] > d2) {
          bestD2[j] = bestD2[j - 1]; bestX[j] = bestX[j - 1]; bestY[j] = bestY[j - 1]; bestZ[j] = bestZ[j - 1];
          bestCol[j] = bestCol[j - 1]; bestDist[j] = bestDist[j - 1]; bestDecay[j] = bestDecay[j - 1]; bestInt[j] = bestInt[j - 1];
          j--;
        }
        bestD2[j] = d2; bestX[j] = x; bestY[j] = y; bestZ[j] = z;
        bestCol[j] = col; bestDist[j] = dist; bestDecay[j] = decay; bestInt[j] = inten;
      }
    };
    for (let i = 0; i < extraSpots.length; i++) {
      const e = extraSpots[i];
      let inten = 0, maxR = 0;
      if (e.kind === 'fixed') { inten = e.baseInt; maxR = e.dist + 35; }
      else if (e.kind === 'warm') { inten = 0.35 + lf * 3.6; maxR = e.dist + 30; }
      else if (e.kind === 'canopy') { if (lf >= 0.05) { inten = lf * 36; maxR = e.dist + 55; } }
      else if (lf >= 0.05) { inten = lf * 85; maxR = 135; }
      if (inten <= 0) continue;
      const dx = e.x - cx, dz = e.z - cz, d2 = dx * dx + dz * dz;
      if (d2 <= maxR * maxR) addCand(d2, e.x, e.y, e.z, e.col, e.dist, e.decay, inten);
    }
    if (lf >= 0.05 && lampSpots && lampSpots.length) {
      if (!lampY || lampY.length !== lampSpots.length) {
        lampY = new Float32Array(lampSpots.length);
        for (let i = 0; i < lampSpots.length; i++) lampY[i] = ruralReliefY(lampSpots[i][0], lampSpots[i][1]);
      }
      const baseInt = lf * 24, maxD2 = lampMaxDist * lampMaxDist;
      for (let i = 0; i < lampSpots.length; i++) {
        const sp = lampSpots[i], dx = sp[0] - cx, dz = sp[1] - cz, d2 = dx * dx + dz * dz;
        if (d2 > maxD2) continue;
        const dbl = sp[2] || 0;
        addCand(d2, sp[0], (dbl ? 7.0 : 6.3) + lampY[i], sp[1], 0xeaf4ff, 48, 1.45, dbl ? baseInt * 1.25 : baseInt);
      }
    }
    for (let i = 0; i < lim; i++) {
      const pl = lampLights[i];
      if (i < n) {
        pl.position.set(bestX[i], bestY[i], bestZ[i]);
        if (pl.color.getHex() !== bestCol[i]) pl.color.setHex(bestCol[i]);
        pl.distance = bestDist[i];
        pl.decay = bestDecay[i];
        pl.intensity = bestInt[i];
      } else {
        pl.intensity = 0;
      }
    }
  }

  function formatHour(h = state.hour) {
    const hh = Math.floor(((h % 24) + 24) % 24);
    const mm = Math.floor(((((h % 24) + 24) % 24) - hh) * 60);
    const tag = (h >= 5.5 && h < 8) ? '🌄 Amanecer'
      : (h >= 8 && h < 17) ? '☀️ Día'
      : (h >= 17 && h < 20) ? '🌅 Tarde'
      : '🌙 Noche';
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${tag}`;
  }

  function update(dt, cx, cz) {
    if (!state.paused && dt > 0) {
      // de 3:33 a 5:00 el reloj va más lento (~3 min reales): es la hora de La Llorona
      applyHour(state.hour + dt * state.speed * (horaLlorona(state.hour) ? .4 : 1));
    }
    syncLampFactor();
    skyGroup.position.set(cx, 0, cz);
    lastLampUpdate += dt;
    if (lastLampUpdate > 0.25 || isNaN(prevAppliedLightFactor) || Math.abs(state.lampFactor - prevAppliedLightFactor) > 0.05) {
      lastLampUpdate = 0;
      updateLamps(cx, cz);
    }
  }

  applyHour(state.hour);
  ctx.dayNight = { state, base, skyGroup, sunDisc, moonDisc, stars, starMat, applyHour, update, updateLamps, syncLampFactor, addLightSpot, setMaxLights, formatHour };
}
