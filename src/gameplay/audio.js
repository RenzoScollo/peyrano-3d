// Motor de sonido procedural en tiempo real (Web Audio API) para Peyrano 3D
// Soporta motores distintos por auto, helicóptero (turbina + palas), derrape, choques, bocina, pasos y ambiente con canales de volumen independientes.
import { createMonteAudio } from './monte_audio.js';
export function createAudioEngine() {
  let ctx = null, master = null, vehBus = null, ambBus = null, comp = null;
  let noiseBuf = null, brownBuf = null, pinkBuf = null;
  let ready = false, vol = .7, volVeh = .8, volAmb = .7, volRain = 1, volThunder = 1, muted = false, paused = false;

  // Nodos continuos (se arman al primer gesto del usuario)
  let carOsc1, carOsc2, carOsc3, carFilt, carGain, carSubGain;
  let turboOsc, turboGain, nitroFilt, nitroGain;
  let skidFilt1, skidFilt2, skidGain;
  let heliTurbOsc, heliTurbGain, heliChopFilt, heliChopGain, heliLfo, heliLfoGain;
  let windFilt, windGain, rainFilt, rainGain, monte = null;
  let fuelFilt, fuelGain;
  let hornOsc1 = null, hornOsc2 = null, hornGain = null, hornActive = false;

  // Estado suavizado para evitar saltos bruscos
  let curRpm = 0, prevBoost = 0, lastCarKey = '', birdTimer = 2.5, hailDropTimer = 0, stepDist = 0, stepAlt = 0;

  const CAR_PROFILES = {
    kangoo: { f0: 50, f1: 175, wave1: 'sawtooth', wave2: 'triangle', h2: .5, h3: 2.0, g3: .14, lp0: 360, lp1: 1150, gears: 5, turbo: 0, horn: [415, 520] },
    r12:    { f0: 44, f1: 165, wave1: 'sawtooth', wave2: 'square',   h2: .5, h3: 1.5, g3: .18, lp0: 320, lp1: 1050, gears: 4, turbo: 0, horn: [365, 440] },
    supra:  { f0: 66, f1: 295, wave1: 'sawtooth', wave2: 'sawtooth', h2: 1.5, h3: 2.0, g3: .24, lp0: 520, lp1: 2450, gears: 6, turbo: 1, horn: [440, 554] },
    ranger: { f0: 36, f1: 122, wave1: 'sawtooth', wave2: 'triangle', h2: .5, h3: 1.0, g3: .22, lp0: 260, lp1: 880,  gears: 5, turbo: .55, horn: [262, 330] },
    // Fórmula 1: V6 turbo híbrido, 8 marchas, tono deportivo sin frecuencias estridentes
    f1:     { f0: 76, f1: 350, wave1: 'sawtooth', wave2: 'triangle', h2: 1.5, h3: 2.0, g3: .12, lp0: 600, lp1: 2050, gears: 8, turbo: .25, noNitro: 1, horn: [520, 660] },
    wave:    { f0: 62, f1: 230, wave1: 'square',   wave2: 'triangle', h2: .5, h3: 2.0, g3: .12, lp0: 420, lp1: 1350, gears: 4, turbo: 0, horn: [590, 640] },
    r6:      { f0: 105, f1: 520, wave1: 'sawtooth', wave2: 'sawtooth', h2: 1.5, h3: 2.0, g3: .2, lp0: 700, lp1: 3300, gears: 6, turbo: 0, horn: [500, 610] },
    tornado: { f0: 52, f1: 215, wave1: 'square',   wave2: 'sawtooth', h2: .5, h3: 1.5, g3: .2, lp0: 480, lp1: 1650, gears: 5, turbo: 0, horn: [540, 600] },
  };

  function makeNoiseBuffer(ac, mode = 'white') {
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (mode === true || mode === 'brown') {
        last = (last + .06 * w) / 1.06; d[i] = last * 3.2;
      } else if (mode === 'pink') {
        b0 = .99886 * b0 + w * .0555179;
        b1 = .99332 * b1 + w * .0750759;
        b2 = .96900 * b2 + w * .1538520;
        b3 = .86650 * b3 + w * .3104856;
        b4 = .55000 * b4 + w * .5329522;
        b5 = -.7616 * b5 - w * .0168980;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11;
        b6 = w * .115926;
      } else {
        d[i] = w;
      }
    }
    return buf;
  }

  function loopNoise(ac, buf) {
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.start();
    return src;
  }

  function applyMaster() {
    if (!master || !ctx) return;
    const t = ctx.currentTime;
    const target = (muted || paused) ? 0 : Math.max(0, Math.min(1, vol)) * .85;
    master.gain.setTargetAtTime(target, t, .05);
    if (vehBus) vehBus.gain.setTargetAtTime(Math.max(0, Math.min(1, volVeh)), t, .05);
    if (ambBus) ambBus.gain.setTargetAtTime(Math.max(0, Math.min(1, volAmb)), t, .05);
  }

  function init() {
    if (ready) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { return; }

    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 6;
    comp.attack.value = .005; comp.release.value = .15;
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(comp);
    comp.connect(ctx.destination);

    vehBus = ctx.createGain(); vehBus.gain.value = volVeh; vehBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = volAmb; ambBus.connect(master);

    noiseBuf = makeNoiseBuffer(ctx, 'white');
    brownBuf = makeNoiseBuffer(ctx, 'brown');
    pinkBuf = makeNoiseBuffer(ctx, 'pink');

    // ---- 1) Motor de auto (3 osciladores + filtro paso-bajo dinámico) ----
    carGain = ctx.createGain(); carGain.gain.value = 0;
    carFilt = ctx.createBiquadFilter(); carFilt.type = 'lowpass'; carFilt.frequency.value = 400; carFilt.Q.value = 2.2;
    carOsc1 = ctx.createOscillator(); carOsc1.type = 'sawtooth'; carOsc1.frequency.value = 55;
    carOsc2 = ctx.createOscillator(); carOsc2.type = 'triangle'; carOsc2.frequency.value = 27.5;
    carOsc3 = ctx.createOscillator(); carOsc3.type = 'triangle'; carOsc3.frequency.value = 110;
    carSubGain = ctx.createGain(); carSubGain.gain.value = .48;
    const g3 = ctx.createGain(); g3.gain.value = .18;
    carOsc1.connect(carFilt);
    carOsc2.connect(carSubGain); carSubGain.connect(carFilt);
    carOsc3.connect(g3); g3.connect(carFilt);
    carFilt.connect(carGain); carGain.connect(vehBus);
    carOsc1.start(); carOsc2.start(); carOsc3.start();

    // Silbido del turbo + bramido del nitro
    turboOsc = ctx.createOscillator(); turboOsc.type = 'sine'; turboOsc.frequency.value = 1100;
    turboGain = ctx.createGain(); turboGain.gain.value = 0;
    turboOsc.connect(turboGain); turboGain.connect(vehBus);
    turboOsc.start();

    const nitroSrc = loopNoise(ctx, brownBuf);
    nitroFilt = ctx.createBiquadFilter(); nitroFilt.type = 'bandpass'; nitroFilt.frequency.value = 260; nitroFilt.Q.value = 1.2;
    nitroGain = ctx.createGain(); nitroGain.gain.value = 0;
    nitroSrc.connect(nitroFilt); nitroFilt.connect(nitroGain); nitroGain.connect(vehBus);

    // ---- 2) Chirrido de cubiertas (derrape / freno de mano) ----
    const skidSrc = loopNoise(ctx, noiseBuf);
    skidFilt1 = ctx.createBiquadFilter(); skidFilt1.type = 'bandpass'; skidFilt1.frequency.value = 980; skidFilt1.Q.value = 7.5;
    skidFilt2 = ctx.createBiquadFilter(); skidFilt2.type = 'bandpass'; skidFilt2.frequency.value = 1850; skidFilt2.Q.value = 8.5;
    skidGain = ctx.createGain(); skidGain.gain.value = 0;
    skidSrc.connect(skidFilt1); skidSrc.connect(skidFilt2);
    skidFilt1.connect(skidGain); skidFilt2.connect(skidGain);
    skidGain.connect(vehBus);

    // ---- 3) Helicóptero: silbido de turbina + chop-chop de palas ----
    heliTurbOsc = ctx.createOscillator(); heliTurbOsc.type = 'triangle'; heliTurbOsc.frequency.value = 420;
    const heliTurbFilt = ctx.createBiquadFilter(); heliTurbFilt.type = 'bandpass'; heliTurbFilt.frequency.value = 720; heliTurbFilt.Q.value = 1.8;
    heliTurbGain = ctx.createGain(); heliTurbGain.gain.value = 0;
    heliTurbOsc.connect(heliTurbFilt); heliTurbFilt.connect(heliTurbGain); heliTurbGain.connect(vehBus);
    heliTurbOsc.start();

    const chopSrc = loopNoise(ctx, brownBuf);
    heliChopFilt = ctx.createBiquadFilter(); heliChopFilt.type = 'lowpass'; heliChopFilt.frequency.value = 210; heliChopFilt.Q.value = 2.6;
    const chopMod = ctx.createGain(); chopMod.gain.value = .55;
    heliChopGain = ctx.createGain(); heliChopGain.gain.value = 0;
    heliLfo = ctx.createOscillator(); heliLfo.type = 'sine'; heliLfo.frequency.value = 12;
    heliLfoGain = ctx.createGain(); heliLfoGain.gain.value = .45;
    heliLfo.connect(heliLfoGain); heliLfoGain.connect(chopMod.gain);
    chopSrc.connect(heliChopFilt); heliChopFilt.connect(chopMod); chopMod.connect(heliChopGain); heliChopGain.connect(vehBus);
    heliLfo.start();

    // ---- 4) Carga de nafta en la Shell ----
    const fuelSrc = loopNoise(ctx, noiseBuf);
    fuelFilt = ctx.createBiquadFilter(); fuelFilt.type = 'bandpass'; fuelFilt.frequency.value = 650; fuelFilt.Q.value = 3;
    fuelGain = ctx.createGain(); fuelGain.gain.value = 0;
    fuelSrc.connect(fuelFilt); fuelFilt.connect(fuelGain); fuelGain.connect(vehBus);

    // ---- 5) Ambiente del pueblo (viento suave + lluvia + pájaros de día) ----
    const windSrc = loopNoise(ctx, brownBuf);
    windFilt = ctx.createBiquadFilter(); windFilt.type = 'lowpass'; windFilt.frequency.value = 260;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    windSrc.connect(windFilt); windFilt.connect(windGain); windGain.connect(ambBus);

    const rainSrc = loopNoise(ctx, noiseBuf);
    rainFilt = ctx.createBiquadFilter(); rainFilt.type = 'bandpass'; rainFilt.frequency.value = 1050; rainFilt.Q.value = .55;
    rainGain = ctx.createGain(); rainGain.gain.value = 0;
    rainSrc.connect(rainFilt); rainFilt.connect(rainGain); rainGain.connect(ambBus);

    ready = true;
    applyMaster();
  }

  function unlock() {
    init();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  // ---- Efectos puntuales (one-shots) ----
  function playThunder(close = false) {
    if (!ready || muted || paused || volThunder <= .001) return;
    const t = ctx.currentTime;
    const dur = close ? 3.0 : 3.8;
    const peak = (close ? .62 : .44) * volThunder;
    const src = ctx.createBufferSource(); src.buffer = brownBuf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.6;
    lp.frequency.setValueAtTime(close ? 520 : 340, t);
    lp.frequency.exponentialRampToValueAtTime(close ? 65 : 78, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.001, t);
    g.gain.linearRampToValueAtTime(peak, t + (close ? .06 : .28));
    g.gain.linearRampToValueAtTime(peak * .52, t + (close ? .45 : .75));
    g.gain.linearRampToValueAtTime(peak * .82, t + (close ? .78 : 1.15));
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    src.connect(lp); lp.connect(g); g.connect(ambBus);
    src.start(t); src.stop(t + dur + .05);

    // Textura media-grave para que el trueno lejano se distinga bien en parlantes chicos
    const mid = ctx.createBufferSource(); mid.buffer = noiseBuf; mid.loop = true;
    const mbp = ctx.createBiquadFilter(); mbp.type = 'bandpass'; mbp.frequency.value = close ? 380 : 260; mbp.Q.value = 1.4;
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(.001, t);
    mg.gain.linearRampToValueAtTime((close ? .18 : .11) * volThunder, t + (close ? .05 : .22));
    mg.gain.exponentialRampToValueAtTime(.001, t + (close ? 1.4 : 1.6));
    mid.connect(mbp); mbp.connect(mg); mg.connect(ambBus);
    mid.start(t); mid.stop(t + 1.65);

    if (close) {
      const cr = ctx.createBufferSource(); cr.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 1.2;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(.28 * volThunder, t);
      cg.gain.exponentialRampToValueAtTime(.001, t + .24);
      cr.connect(bp); bp.connect(cg); cg.connect(ambBus);
      cr.start(t); cr.stop(t + .26);
    }
  }

  function playHailHit() {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(780, t); osc.frequency.exponentialRampToValueAtTime(260, t + .06);
    const og = ctx.createGain();
    og.gain.setValueAtTime(.16, t); og.gain.exponentialRampToValueAtTime(.001, t + .07);
    osc.connect(og); og.connect(ambBus);
    osc.start(t); osc.stop(t + .08);

    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(.18, t); ng.gain.exponentialRampToValueAtTime(.001, t + .07);
    src.connect(hp); hp.connect(ng); ng.connect(ambBus);
    src.start(t); src.stop(t + .08);
  }

  function playHailDrop(intensity = 1, inside = false) {
    if (!ready || muted || paused || volRain <= .001) return;
    const t = ctx.currentTime;
    const lv = (0.045 + Math.random() * 0.055) * Math.min(1, intensity) * (inside ? .45 : 1) * volRain;
    const f0 = 1350 + Math.random() * 1200;
    const osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(420 + Math.random() * 300, t + .032);
    const og = ctx.createGain();
    og.gain.setValueAtTime(lv, t); og.gain.exponentialRampToValueAtTime(.0008, t + .036);
    osc.connect(og); og.connect(ambBus);
    osc.start(t); osc.stop(t + .04);

    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2800 + Math.random() * 1400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(lv * .8, t); ng.gain.exponentialRampToValueAtTime(.0008, t + .032);
    src.connect(hp); hp.connect(ng); ng.connect(ambBus);
    src.start(t); src.stop(t + .036);
  }

  function playBlowOff(strength = .8) {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(3400, t); bp.frequency.exponentialRampToValueAtTime(950, t + .28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.001, t);
    g.gain.linearRampToValueAtTime(.14 * Math.min(1, strength), t + .02);
    g.gain.exponentialRampToValueAtTime(.0008, t + .3);
    src.connect(bp); bp.connect(g); g.connect(vehBus);
    src.start(t); src.stop(t + .32);
  }

  function playCrash(power = 1, metallic = true) {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime, p = Math.max(.15, Math.min(1.4, power));
    // Golpe grave de carrocería
    const osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(115 + p * 35, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + .24);
    const og = ctx.createGain();
    og.gain.setValueAtTime(.32 * p, t);
    og.gain.exponentialRampToValueAtTime(.001, t + .28);
    osc.connect(og); og.connect(vehBus);
    osc.start(t); osc.stop(t + .3);

    // Crujido de choque / chispas
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = metallic ? 'bandpass' : 'lowpass';
    f.frequency.setValueAtTime(metallic ? 1300 : 480, t);
    f.frequency.exponentialRampToValueAtTime(260, t + .32);
    f.Q.value = metallic ? 1.4 : 1.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(.28 * p, t);
    ng.gain.exponentialRampToValueAtTime(.001, t + .35);
    src.connect(f); f.connect(ng); ng.connect(vehBus);
    src.start(t); src.stop(t + .37);
  }

  function playBump(intensity = .5, isVehicle = true) {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime, k = Math.max(.1, Math.min(1, intensity));
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(36, t + .11);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.22 * k, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .13);
    osc.connect(g); g.connect(isVehicle ? vehBus : ambBus);
    osc.start(t); osc.stop(t + .14);
  }

  function noiseBurst(buf, t0, dur, type, f0, f1, q, amp, atk = .004) {
    const src = ctx.createBufferSource();
    src.buffer = buf || noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(Math.max(30, f0), t0);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    const peak = Math.max(.001, amp);
    g.gain.setValueAtTime(.0004, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + Math.min(atk, dur * .4));
    g.gain.exponentialRampToValueAtTime(.0004, t0 + dur);
    src.connect(f); f.connect(g); g.connect(ambBus);
    const off = Math.random() * Math.max(.1, src.buffer.duration - dur - .08);
    src.start(t0, off);
    src.stop(t0 + dur + .018);
  }

  function toneThud(t0, f0, f1, dur, amp, wave = 'sine', atk = .003) {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(25, f0), t0);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(22, f1), t0 + dur);
    const g = ctx.createGain();
    const peak = Math.max(.001, amp);
    g.gain.setValueAtTime(.0004, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + Math.min(atk, dur * .35));
    g.gain.exponentialRampToValueAtTime(.0004, t0 + dur);
    osc.connect(g); g.connect(ambBus);
    osc.start(t0);
    osc.stop(t0 + dur + .015);
  }

  function playFootstep(surface = 'asphalt', running = false, opts = null) {
    stepAlt ^= 1;
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const lr = stepAlt ? 1.045 : .955;
    const rnd = .93 + Math.random() * .14;
    const pitch = lr * rnd;
    const isLand = !!(opts && opts.land);
    const inside = !!(opts && opts.inside);
    const mult = (opts && typeof opts.intensity === 'number' ? opts.intensity : 1) * (isLand ? 1.42 : running ? 1.0 : .62);

    if (surface === 'leaves') {
      toneThud(t, 82 * pitch, 36 * pitch, .05, .072 * mult, 'sine', .006);
      const nCr = isLand ? 8 : running ? 6 : 4;
      for (let k = 0; k < nCr; k++) {
        const dt0 = Math.random() * (isLand ? .085 : .095);
        noiseBurst(noiseBuf, t + dt0, .025 + Math.random() * .034, 'bandpass', 1450 + Math.random() * 3400, 1100 + Math.random() * 1600, 1.7 + Math.random() * 1.5, (.048 + Math.random() * .038) * mult, .0025);
      }
      return;
    }

    if (surface === 'tile') {
      // Mosaicos / baldosas / veredas: golpe seco y brillante de taco/suela con resonancia cerámica
      toneThud(t, 225 * pitch, 96 * pitch, isLand ? .042 : .028, .12 * mult, 'triangle', .0015);
      noiseBurst(noiseBuf, t, .026, 'bandpass', 1750 * pitch, 1450 * pitch, 4.2, .088 * mult, .0015);
      noiseBurst(noiseBuf, t + .003, .022, 'bandpass', 3250 * pitch, 2600 * pitch, 4.6, .065 * mult, .0015);
      noiseBurst(noiseBuf, t + (running ? .02 : .03), .022, 'bandpass', 3700 * pitch, 2800 * pitch, 2.2, (running ? .035 : .018) * mult, .003);
      if (inside) {
        noiseBurst(noiseBuf, t + .048, .042, 'lowpass', 1750 * pitch, 1100 * pitch, .8, .028 * mult, .004);
        noiseBurst(noiseBuf, t + .096, .048, 'lowpass', 1350 * pitch, 850 * pitch, .7, .013 * mult, .005);
      }
      return;
    }

    if (surface === 'concrete') {
      // Hormigón / cemento: impacto firme y seco más agudo que el asfalto
      toneThud(t, 158 * pitch, 64 * pitch, isLand ? .05 : .036, .13 * mult, 'triangle', .002);
      toneThud(t, 340 * pitch, 165 * pitch, .018, .046 * mult, 'sine', .0015);
      noiseBurst(pinkBuf, t, .036, 'bandpass', 1950 * pitch, 1300 * pitch, 1.8, .092 * mult, .0025);
      noiseBurst(noiseBuf, t + (running ? .02 : .032), .026, 'bandpass', 2950 * pitch, 2100 * pitch, 1.8, (running ? .04 : .02) * mult, .003);
      return;
    }

    if (surface === 'dirt') {
      // Tierra: golpe apagado + arrastre arenoso y polvo fino
      toneThud(t, 92 * pitch, 38 * pitch, isLand ? .075 : .055, .112 * mult, 'sine', .005);
      noiseBurst(brownBuf, t, .082, 'bandpass', 580 * pitch, 330 * pitch, .9, .108 * mult, .008);
      noiseBurst(pinkBuf, t + .01, .072, 'bandpass', 1550 * pitch, 1050 * pitch, 1.15, .068 * mult, .008);
      if (running || isLand) {
        for (let k = 0; k < (isLand ? 3 : 2); k++) {
          noiseBurst(noiseBuf, t + .022 + Math.random() * .042, .018 + Math.random() * .014, 'bandpass', 2100 + Math.random() * 1000, 1600, 2.2, .028 * mult, .002);
        }
      }
      return;
    }

    if (surface === 'gravel') {
      // Ripio: base terrosa + múltiples piedritas chocando y desplazándose
      toneThud(t, 105 * pitch, 45 * pitch, .045, .092 * mult, 'sine', .004);
      noiseBurst(pinkBuf, t, .075, 'bandpass', 1100 * pitch, 780 * pitch, 1.0, .082 * mult, .006);
      const nGrains = isLand ? 8 : running ? 6 : 4;
      for (let k = 0; k < nGrains; k++) {
        const dt0 = Math.random() * (isLand ? .07 : .075);
        noiseBurst(noiseBuf, t + dt0, .016 + Math.random() * .018, 'bandpass', 2300 + Math.random() * 3100, 1700 + Math.random() * 1400, 2.4 + Math.random() * 1.4, (.045 + Math.random() * .03) * mult, .002);
      }
      return;
    }

    if (surface === 'grass') {
      // Pasto: pisada mullida con roce vegetal suave
      toneThud(t, 78 * pitch, 34 * pitch, isLand ? .068 : .058, .08 * mult, 'sine', .007);
      noiseBurst(pinkBuf, t, .092, 'bandpass', 520 * pitch, 860 * pitch, .85, .07 * mult, .012);
      noiseBurst(noiseBuf, t + .014, .078, 'bandpass', 2450 * pitch, 1800 * pitch, 1.15, .04 * mult, .012);
      return;
    }

    if (surface === 'water') {
      // Agua poco profunda: chapoteo + gotitas
      noiseBurst(pinkBuf, t, .12, 'bandpass', 650 * pitch, 2300 * pitch, 1.1, .108 * mult, .008);
      noiseBurst(noiseBuf, t + .018, .10, 'bandpass', 3200 * pitch, 1900 * pitch, 1.0, .055 * mult, .01);
      const nDrop = isLand ? 4 : running ? 3 : 2;
      for (let k = 0; k < nDrop; k++) {
        toneThud(t + .02 + k * .022, (420 + k * 190) * rnd, (780 + k * 240) * rnd, .026, .03 * mult, 'sine', .002);
      }
      return;
    }

    if (surface === 'snow') {
      // Nieve: compresión apagada + crujido resonante clásico de nieve pisada
      toneThud(t, 98 * pitch, 44 * pitch, .05, .078 * mult, 'sine', .006);
      noiseBurst(pinkBuf, t + .005, .072, 'bandpass', 1550 * pitch, 2400 * pitch, 5.2, .082 * mult, .014);
      noiseBurst(noiseBuf, t + .014, .064, 'bandpass', 3300 * pitch, 2200 * pitch, 1.9, .05 * mult, .008);
      return;
    }

    // Asfalto / pavimento por defecto: suela de goma seca sobre grano fino
    toneThud(t, 125 * pitch, 48 * pitch, isLand ? .062 : .042, .125 * mult, 'triangle', .0025);
    noiseBurst(pinkBuf, t, .048, 'bandpass', 1450 * pitch, 920 * pitch, 1.35, .092 * mult, .003);
    noiseBurst(noiseBuf, t + (running ? .022 : .036), .032, 'bandpass', 2500 * pitch, 1850 * pitch, 1.6, (running ? .044 : .021) * mult, .004);
  }

  function playJump() {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t); osc.frequency.exponentialRampToValueAtTime(260, t + .09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.055, t); g.gain.exponentialRampToValueAtTime(.001, t + .1);
    osc.connect(g); g.connect(ambBus);
    osc.start(t); osc.stop(t + .11);
  }

  function playDoor(enter = true) {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(enter ? 160 : 120, t);
    osc.frequency.exponentialRampToValueAtTime(enter ? 65 : 50, t + .09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .11);
    osc.connect(g); g.connect(vehBus);
    osc.start(t); osc.stop(t + .12);
  }

  function playSpawn() {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    // Sonido limpio de traba + encendido corto al sacar un auto de la Shell
    for (const [dt0, freq] of [[0, 392], [.07, 523.25]]) {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(.001, t + dt0);
      g.gain.linearRampToValueAtTime(.12, t + dt0 + .015);
      g.gain.exponentialRampToValueAtTime(.001, t + dt0 + .16);
      o.connect(g); g.connect(vehBus);
      o.start(t + dt0); o.stop(t + dt0 + .18);
    }
  }

  // Pitidos de las carreras: cuenta regresiva, aros de control y llegada
  function playBeep(notes = [[0, 660]], dur = .14, vol = .13) {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    for (const [dt0, f] of notes) {
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(.001, t + dt0);
      g.gain.linearRampToValueAtTime(vol, t + dt0 + .01);
      g.gain.exponentialRampToValueAtTime(.001, t + dt0 + dur);
      o.connect(g); g.connect(vehBus);
      o.start(t + dt0); o.stop(t + dt0 + dur + .02);
    }
  }

  function playRocket() {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    // Golpe seco de ignición
    const osc = ctx.createOscillator(); osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, t); osc.frequency.exponentialRampToValueAtTime(48, t + .18);
    const og = ctx.createGain();
    og.gain.setValueAtTime(.28, t); og.gain.exponentialRampToValueAtTime(.001, t + .2);
    osc.connect(og); og.connect(vehBus); osc.start(t); osc.stop(t + .22);
    // Soplido (whoosh) del cohete con ruido filtrado
    if (noiseBuf) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const flt = ctx.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(900, t); flt.frequency.exponentialRampToValueAtTime(320, t + .48);
      flt.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(.001, t); ng.gain.linearRampToValueAtTime(.26, t + .04);
      ng.gain.exponentialRampToValueAtTime(.001, t + .50);
      src.connect(flt); flt.connect(ng); ng.connect(vehBus);
      src.start(t); src.stop(t + .52);
    }
  }

  // disparos: chasquido de ruido filtrado + golpe grave, distinto para cada arma (vol baja con la distancia)
  const SHOT = {
    pistol: [2600, .12, .32, 120], magnum: [1700, .26, .46, 85], smg: [3300, .07, .22, 150], shotgun: [1300, .36, .56, 68],
    rifle: [2400, .14, .34, 108], lmg: [2000, .12, .32, 95], sniper: [1500, .55, .62, 58], taser: [5200, .22, .14, 0],
  };
  function playShot(kind = 'pistol', vol = 1) {
    if (!ready || muted || paused || !noiseBuf || vol < .02) return;
    const [fq, dur, amp, thump] = SHOT[kind] || SHOT.pistol, t = ctx.currentTime, v = Math.min(1, vol);
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = kind === 'taser' ? 'bandpass' : 'lowpass';
    f.frequency.setValueAtTime(fq, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, fq * .18), t + dur);
    if (kind === 'taser') f.Q.value = 6;
    const g = ctx.createGain(); g.gain.setValueAtTime(amp * v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    src.connect(f); f.connect(g); g.connect(vehBus); src.start(t); src.stop(t + dur + .02);
    if (thump) {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(thump, t); o.frequency.exponentialRampToValueAtTime(thump * .35, t + dur * .8);
      const og = ctx.createGain(); og.gain.setValueAtTime(amp * .9 * v, t); og.gain.exponentialRampToValueAtTime(.001, t + dur * .9);
      o.connect(og); og.connect(vehBus); o.start(t); o.stop(t + dur);
    } else {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 95;
      const og = ctx.createGain(); og.gain.setValueAtTime(.08 * v, t); og.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(og); og.connect(vehBus); o.start(t); o.stop(t + dur);
    }
  }
  // gatillo sin balas y recarga (clics metálicos)
  function playClick(n = 1, gap = .09, freq = 1900) {
    if (!ready || muted || paused || !noiseBuf) return;
    const t0 = ctx.currentTime;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * gap;
      const src = ctx.createBufferSource(); src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq * (1 + i * .15); f.Q.value = 4;
      const g = ctx.createGain(); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .04);
      src.connect(f); f.connect(g); g.connect(vehBus); src.start(t); src.stop(t + .05);
    }
  }

  function playChatPop() {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(820, t + .045);
    osc.frequency.exponentialRampToValueAtTime(640, t + .085);
    const g = ctx.createGain();
    g.gain.setValueAtTime(.001, t);
    g.gain.linearRampToValueAtTime(.26, t + .008);
    g.gain.exponentialRampToValueAtTime(.001, t + .088);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + .095);

    const hi = ctx.createOscillator(); hi.type = 'triangle';
    hi.frequency.setValueAtTime(1250, t);
    hi.frequency.exponentialRampToValueAtTime(1750, t + .024);
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(.065, t);
    hg.gain.exponentialRampToValueAtTime(.001, t + .028);
    hi.connect(hg); hg.connect(master);
    hi.start(t); hi.stop(t + .035);
  }

  function playExplosion(power = 1) {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime, p = Math.min(1.4, Math.max(.2, power));
    // Golpe sub-grave profundo
    const sub = ctx.createOscillator(); sub.type = 'sine';
    sub.frequency.setValueAtTime(115, t);
    sub.frequency.exponentialRampToValueAtTime(24, t + 1.15);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(.55 * p, t);
    sg.gain.exponentialRampToValueAtTime(.001, t + 1.25);
    sub.connect(sg); sg.connect(vehBus);
    sub.start(t); sub.stop(t + 1.3);
    // Impacto medio-grave
    const mid = ctx.createOscillator(); mid.type = 'triangle';
    mid.frequency.setValueAtTime(185, t);
    mid.frequency.exponentialRampToValueAtTime(34, t + .45);
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(.32 * p, t);
    mg.gain.exponentialRampToValueAtTime(.001, t + .5);
    mid.connect(mg); mg.connect(vehBus);
    mid.start(t); mid.stop(t + .52);
    // Estruendo de fuego/escombros con ruido filtrado
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass';
    filt.frequency.setValueAtTime(900, t);
    filt.frequency.exponentialRampToValueAtTime(130, t + 1.75);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(.001, t);
    ng.gain.linearRampToValueAtTime(.48 * p, t + .03);
    ng.gain.exponentialRampToValueAtTime(.001, t + 1.85);
    src.connect(filt); filt.connect(ng); ng.connect(vehBus);
    src.start(t); src.stop(t + 1.9);
  }

  function playBird() {
    if (!ready || muted || paused) return;
    const t = ctx.currentTime;
    const base = 2400 + Math.random() * 1400;
    for (let k = 0; k < 2; k++) {
      const t0 = t + k * .14;
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(base, t0);
      o.frequency.exponentialRampToValueAtTime(base * (k === 0 ? 1.24 : .86), t0 + .09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(.0005, t0);
      g.gain.linearRampToValueAtTime(.018, t0 + .02);
      g.gain.exponentialRampToValueAtTime(.0005, t0 + .11);
      o.connect(g); g.connect(ambBus);
      o.start(t0); o.stop(t0 + .12);
    }
  }

  function setHorn(on, carKey = 'kangoo') {
    if (!ready) return;
    if (on && !hornActive && !muted && !paused) {
      const prof = CAR_PROFILES[carKey] || (String(carKey).startsWith('f1_') && CAR_PROFILES.f1) || CAR_PROFILES.kangoo;
      hornOsc1 = ctx.createOscillator(); hornOsc2 = ctx.createOscillator();
      hornOsc1.type = 'sawtooth'; hornOsc2.type = 'sawtooth';
      hornOsc1.frequency.value = prof.horn[0]; hornOsc2.frequency.value = prof.horn[1];
      const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 1650;
      hornGain = ctx.createGain(); hornGain.gain.setValueAtTime(.001, ctx.currentTime);
      hornGain.gain.linearRampToValueAtTime(.14, ctx.currentTime + .025);
      hornOsc1.connect(filt); hornOsc2.connect(filt); filt.connect(hornGain); hornGain.connect(vehBus);
      hornOsc1.start(); hornOsc2.start();
      hornActive = true;
    } else if (!on && hornActive) {
      const t = ctx.currentTime;
      if (hornGain) hornGain.gain.setTargetAtTime(.0001, t, .02);
      const o1 = hornOsc1, o2 = hornOsc2;
      setTimeout(() => { try { o1?.stop(); o2?.stop(); } catch (e) {} }, 120);
      hornOsc1 = hornOsc2 = hornGain = null;
      hornActive = false;
    }
  }

  // ---- Actualización continua por cuadro ----
  function update(dt, st) {
    // Pasos a pie: acumulamos distancia incluso antes de desbloquear audio para sincronizar partículas de corrida
    if (!st.driving && !st.flying && st.onGround && !st.adminFly && st.footSpeed > .6) {
      const stride = st.running ? 1.85 : 1.75;
      stepDist += st.footSpeed * dt;
      if (stepDist >= stride) {
        stepDist -= stride;
        if (stepDist > stride) stepDist = 0;
        const surf = st.surface || 'asphalt';
        playFootstep(surf, !!st.running, { inside: !!st.insideComuna });
        st.onStep?.(surf, !!st.running, stepAlt ? 1 : -1);
      }
    } else {
      stepDist = 0;
    }
    if (!ready || !ctx) return;
    const t = ctx.currentTime;

    // 1) Motor del auto actual
    if (st.driving && st.car && !st.car.broken) {
      const prof = CAR_PROFILES[st.carKey] || (String(st.carKey).startsWith('f1_') && CAR_PROFILES.f1) || CAR_PROFILES.kangoo;
      if (lastCarKey !== st.carKey) {
        carOsc1.type = prof.wave1;
        carOsc2.type = prof.wave2;
        lastCarKey = st.carKey;
      }
      const sp = Math.abs(st.car.speed || 0);
      const vmax = Math.max(15, st.carVmax || 36);
      const norm = Math.min(1.15, sp / vmax);
      // Simulación de marchas para que el motor suba y baje de vueltas al pasar cambios
      const gPos = norm * prof.gears;
      const gearFrac = norm < .04 ? 0 : (gPos - Math.floor(gPos));
      const baseRpm = norm < .04 ? .08 : (.24 + gearFrac * .62 + norm * .22);
      const tgtRpm = Math.min(1.18, baseRpm + (st.throttle > 0 ? .16 : 0) + (st.car.turbo ? .16 : 0));
      curRpm += (tgtRpm - curRpm) * (1 - Math.exp(-9 * dt));

      const f = prof.f0 + (prof.f1 - prof.f0) * curRpm;
      carOsc1.frequency.setTargetAtTime(f, t, .03);
      carOsc2.frequency.setTargetAtTime(f * prof.h2, t, .03);
      carOsc3.frequency.setTargetAtTime(f * prof.h3, t, .03);
      carFilt.frequency.setTargetAtTime(prof.lp0 + (prof.lp1 - prof.lp0) * curRpm + (st.throttle > 0 ? 220 : 0), t, .04);
      carGain.gain.setTargetAtTime(.085 + curRpm * .11 + (st.throttle > 0 ? .035 : 0), t, .05);

      // Silbido de turbo + descarga blow-off (Supra / Ranger)
      const boost = prof.turbo > 0 ? Math.max(0, (curRpm - .35) * (st.throttle > 0 ? 1 : .25) * (st.car.turbo ? 1.5 : 1)) * prof.turbo : 0;
      if (prevBoost > .55 && boost < .22 && prof.turbo >= .8) playBlowOff(prevBoost);
      prevBoost = boost;
      turboOsc.frequency.setTargetAtTime(950 + boost * 1900, t, .06);
      turboGain.gain.setTargetAtTime(boost * .045, t, .05);

      // Nitro
      nitroGain.gain.setTargetAtTime(st.car.turbo && !prof.noNitro ? .18 : 0, t, .04);
      nitroFilt.frequency.setTargetAtTime(240 + curRpm * 320, t, .05);
    } else {
      carGain.gain.setTargetAtTime(0, t, .08);
      turboGain.gain.setTargetAtTime(0, t, .06);
      nitroGain.gain.setTargetAtTime(0, t, .06);
      prevBoost = 0;
      if (hornActive) setHorn(false);
    }

    // 2) Chirrido de cubiertas
    const skidLvl = (st.driving && st.skid > 0) ? Math.min(1, st.skid) : 0;
    skidGain.gain.setTargetAtTime(skidLvl * .14, t, .03);
    if (skidLvl > .05) {
      skidFilt1.frequency.setTargetAtTime(880 + skidLvl * 260, t, .05);
      skidFilt2.frequency.setTargetAtTime(1650 + skidLvl * 420, t, .05);
    }

    // 3) Carga de nafta
    fuelGain.gain.setTargetAtTime(st.refueling ? .09 : 0, t, .05);

    // 4) Helicóptero (audible adentro o cerca mientras gira el rotor)
    const hRpm = st.heli ? st.heli.rpm : 0;
    const hDist = st.flying ? 0 : (st.heliDist ?? 999);
    const hAtten = st.flying ? 1 : Math.max(0, 1 - hDist / 65);
    if (hRpm > .03 && hAtten > .01) {
      const climbBoost = st.flying && st.heliColl > 0 ? .28 : 0;
      heliTurbOsc.frequency.setTargetAtTime(260 + hRpm * 620 + climbBoost * 90, t, .05);
      heliTurbGain.gain.setTargetAtTime(hRpm * .065 * hAtten, t, .06);
      heliLfo.frequency.setTargetAtTime(2.5 + hRpm * 13.5 + climbBoost * 1.5, t, .05);
      heliChopFilt.frequency.setTargetAtTime(140 + hRpm * 150 + climbBoost * 80, t, .06);
      heliChopGain.gain.setTargetAtTime(Math.pow(hRpm, 1.3) * (.22 + climbBoost * .12) * hAtten, t, .06);
    } else {
      heliTurbGain.gain.setTargetAtTime(0, t, .08);
      heliChopGain.gain.setTargetAtTime(0, t, .08);
    }

    // (Pasos a pie ya actualizados al inicio de update para sincronizar efectos visuales)

    // 6) Ambiente del pueblo (viento suave + clima + pájaros de día)
    const inside = !!st.insideComuna;
    const w = st.weather;
    const altWind = st.flying ? Math.min(.11, (st.heli?.alt || 0) * .0012 + (st.heli?.speed || 0) * .0015) : 0;
    const carWind = st.driving ? Math.min(.07, Math.abs(st.car?.speed || 0) * .0012) : 0;
    const wWind = w ? (w.storm * .028 + w.snow * .018) * (inside ? .25 : 1) : 0;
    windGain.gain.setTargetAtTime((inside ? .005 : (.022 + altWind + carWind)) + wWind, t, .15);
    windFilt.frequency.setTargetAtTime(220 + (altWind + carWind + wWind * 3) * 2800, t, .15);

    const rTgt = w ? (w.rain * (w.storm > .3 ? .048 : .032) * (inside ? .32 : 1) * volRain) : 0;
    rainGain.gain.setTargetAtTime(rTgt, t, .2);
    if (w && w.rain > .02) {
      rainFilt.frequency.setTargetAtTime(w.storm > .3 ? 1020 : 820, t, .25);
    }

    if (w && w.hail > .15) {
      hailDropTimer -= dt;
      if (hailDropTimer <= 0) {
        playHailDrop(w.hail, inside);
        if (Math.random() < .25) playHailDrop(w.hail * .65, inside);
        hailDropTimer = (.045 + Math.random() * .105) / Math.max(.35, w.hail);
      }
    } else {
      hailDropTimer = 0;
    }

    const nf = st.nightFactor || 0;
    // 7) Monte de Eucaliptus (se arma recién la primera vez que te acercás)
    if (st.monte && (monte || st.monte.k > .01)) {
      if (!monte) monte = createMonteAudio(ctx, ambBus, noiseBuf, brownBuf, master);
      monte.update(dt, st.monte);
    }
    if (!inside && !st.flying && nf < .35 && !(st.monte && st.monte.k > .3) && !(w && (w.rain > .25 || w.snow > .25))) {
      birdTimer -= dt;
      if (birdTimer <= 0) {
        birdTimer = 4.5 + Math.random() * 7.5;
        if (Math.random() < .75) playBird();
      }
    }
  }

  return {
    unlock,
    update,
    setVolume(v, m = muted) { vol = v; muted = !!m; applyMaster(); },
    setVolumes(o = {}) {
      if (o.master !== undefined) vol = o.master;
      if (o.vehicles !== undefined) volVeh = o.vehicles;
      if (o.ambient !== undefined) volAmb = o.ambient;
      if (o.rain !== undefined) volRain = Math.max(0, Math.min(1, o.rain));
      if (o.thunder !== undefined) volThunder = Math.max(0, Math.min(1, o.thunder));
      if (o.muted !== undefined) muted = !!o.muted;
      applyMaster();
    },
    setPaused(p) { paused = !!p; if (paused && hornActive) setHorn(false); applyMaster(); },
    monteEvent(k, o) { if (ready && monte) monte.event(k, o); },
    monteTomar() { return ready && monte ? monte.tomar() : []; },   // pasos que te siguen: los demás también los escuchan
    setHorn,
    playCrash,
    playBump,
    playFootstep,
    playJump,
    playDoor,
    playSpawn,
    playBeep,
    playRocket,
    playShot,
    playClick,
    playChatPop,
    playExplosion,
    playThunder,
    playHailHit,
  };
}
