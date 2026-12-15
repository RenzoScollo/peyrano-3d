// Sonidos del Monte de Eucaliptus, todos sintetizados (sin archivos).
// · De día: viento en las hojas (con las mismas ráfagas que mueven la maleza), chicharras, horneros, benteveos, zorzales, torcazas,
//   cotorras, pájaro carpintero, aleteos y ramitas que caen.
// · De noche: grillos, ranas, viento que silba y un fondo grave; pasos que te siguen y frenan cuando frenás, ramas que se quiebran,
//   troncos que crujen, lechuza, aullidos lejanos, un silbido, susurros, respiración, golpes y, cerca del agua, un llanto.
//   Antes de algo feo, los grillos se callan. Cuanto más tiempo pasás adentro, más seguido pasa.
// Cada sonido puntual viene de un rumbo del mapa: según para dónde mirás, suena en un oído, en el otro o atrás.
import { rng } from './monte_net.js';
// Los ruidos de noche, el grito de La Llorona y el Pomberito vienen de un lugar del mapa (los decide el director, ver monte_net.js):
// cada uno los escucha desde donde está, más fuerte cuanto más cerca, y con la misma semilla suenan igual para todos.
export function createMonteAudio(ac, out, noiseBuf, brownBuf, fuerte = out){   // fuerte: salida del grito (no depende del volumen de ambiente)
  // C: con qué azar, desde qué rumbo (null = cualquiera) y con cuánto volumen suena lo que se está armando ahora
  let C = { rnd: Math.random, vk: 1, az: null };
  const con = (c, fn) => { const o = C; C = c; try { fn(); } finally { C = o; } };
  const R = (a, b) => a + C.rnd() * (b - a), pick = a => a[Math.floor(C.rnd() * a.length)], SR = ac.sampleRate, PI2 = Math.PI * 2;
  const bus = ac.createGain(); bus.gain.value = 0; bus.connect(out);
  // eco de bosque (impulso generado: cola de ruido que se apaga)
  const rev = ac.createConvolver();
  {
    const n = Math.floor(SR * 1.9), b = ac.createBuffer(2, n, SR);
    for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++){ const t = i / n; lp += ((Math.random() * 2 - 1) - lp) * (.55 - .4 * t); d[i] = lp * Math.pow(1 - t, 3.2); } }
    rev.buffer = b; rev.connect(bus);
  }
  const filt = (type, f, q = 1) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const loop = (buf, off = 0, rate = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(0, off); return s; };
  const panner = p => { if (!ac.createStereoPanner) return ac.createGain(); const n = ac.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); return n; };
  const bed = (...chain) => { const g = ac.createGain(); g.gain.value = 0; for (let i = 0; i < chain.length - 1; i++) chain[i].connect(chain[i + 1]); chain[chain.length - 1].connect(g); g.connect(bus); return g; };
  const render = (sec, fn) => { const b = ac.createBuffer(1, Math.floor(SR * sec), SR); fn(b.getChannelData(0)); return b; };

  // ---------- fondos continuos ----------
  const hojaF = [filt('bandpass', 3200, .5), filt('bandpass', 4300, .5)];
  const hojas = [bed(loop(noiseBuf, .1, .9), hojaF[0], panner(-.75)), bed(loop(noiseBuf, 1.1, .77), hojaF[1], panner(.75))];
  const copas = bed(loop(brownBuf, .4, 1.1), filt('lowpass', 520));
  const aulF = filt('bandpass', 360, 9), viento = bed(loop(brownBuf, .9, .8), aulF);      // viento que silba entre los troncos
  const agua = bed(loop(noiseBuf, .5, .42), filt('bandpass', 640, .8)), agua2 = bed(loop(noiseBuf, 1.4, .9), filt('bandpass', 1900, 1.6));
  const oscA = ac.createOscillator(), oscB = ac.createOscillator(), gravF = filt('lowpass', 120); oscA.frequency.value = 41; oscB.frequency.value = 43.3; oscB.connect(gravF); oscB.start(); oscA.start();
  const grave = bed(oscA, gravF);
  const grillosBuf = render(5, d => {   // tres grillos a distinto ritmo (todos entran justo en 5 s: no se nota el corte)
    for (const [f, per, ph, v] of [[4350, .5, 0, .34], [4720, .625, .2, .2], [3980, 1, .55, .26]])
      for (let j = 0; j < Math.round(5 / per); j++) for (let k = 0; k < 4; k++){
        const s0 = Math.floor((ph + j * per + k * .034) * SR), L = Math.floor(.024 * SR);
        for (let i = 0; i < L; i++) d[(s0 + i) % d.length] += Math.sin(PI2 * f * i / SR) * Math.sin(Math.PI * i / L) * v;
      }
  });
  const chichBuf = render(6, d => {
    for (let i = 0; i < d.length; i++){
      const t = i / SR, am = Math.pow(.5 + .5 * Math.sin(PI2 * 92 * t), 3), sw = .55 + .45 * Math.sin(PI2 * t / 3);
      d[i] = (Math.sin(PI2 * 5200 * t) * .5 + Math.sin(PI2 * 6150 * t) * .3 + (Math.random() - .5) * .5) * am * sw * .4;
    }
  });
  const grillos = [bed(loop(grillosBuf, 0), panner(-.5)), bed(loop(grillosBuf, 2.3, .94), panner(.6))], chich = bed(loop(chichBuf), filt('bandpass', 5400, 1.2), panner(.25));

  // ---------- piezas para los sonidos puntuales ----------
  let yaw = 0, now = 0;
  const queue = [], later = (d, fn) => { const c = C; queue.push([now + d, () => con(c, fn)]); };
  const panOf = az => Math.sin(az) * Math.cos(yaw) - Math.cos(az) * Math.sin(yaw);
  const behind = az => Math.max(0, Math.sin(az) * Math.sin(yaw) + Math.cos(az) * Math.cos(yaw));   // 1 = justo atrás de la cámara
  const voice = (az, vol, wet, life) => {   // salida con lugar: paneo, más apagada si está atrás, y eco
    const g = ac.createGain(), p = panner(panOf(az) * .9), f = filt('lowpass', 15000 - 9500 * behind(az), .7), w = ac.createGain();
    g.gain.value = vol * C.vk; w.gain.value = wet * .35;
    g.connect(f); f.connect(p); p.connect(bus); f.connect(w); w.connect(rev);
    later(life + 1, () => { g.disconnect(); f.disconnect(); p.disconnect(); w.disconnect(); });
    return g;
  };
  const env = (g, t, pts) => { g.gain.setValueAtTime(.0001, t); for (const [dt, v] of pts) g.gain.linearRampToValueAtTime(Math.max(.0001, v), t + dt); };
  const tone = (dst, t, type, fs, amps, vib = 0, vibF = 6) => {   // fs y amps: [[tiempo, valor], ...]
    const o = ac.createOscillator(), g = ac.createGain(), end = t + amps[amps.length - 1][0] + .05;
    o.type = type; o.frequency.setValueAtTime(fs[0][1], t);
    for (let i = 1; i < fs.length; i++) o.frequency.linearRampToValueAtTime(fs[i][1], t + fs[i][0]);
    if (vib){ const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vibF; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end); }
    env(g, t, amps); o.connect(g); g.connect(dst); o.start(t); o.stop(end);
  };
  const hiss = (dst, t, type, f, q, amps, buf = noiseBuf, f2 = 0) => {
    const s = ac.createBufferSource(), fl = filt(type, f, q), g = ac.createGain(), len = amps[amps.length - 1][0];
    s.buffer = buf; s.loop = true;
    if (f2){ fl.frequency.setValueAtTime(f, t); fl.frequency.linearRampToValueAtTime(f2, t + len); }
    env(g, t, amps); s.connect(fl); fl.connect(g); g.connect(dst); s.start(t, Math.random() * 1.8); s.stop(t + len + .05);
  };
  const T = () => ac.currentTime + .03, AZ = () => C.az ?? R(0, PI2);

  // ---------- pájaros ----------
  const aves = {
    benteveo(){
      const v = voice(AZ(), R(.05, .11), .9, 2), t = T(), b = R(.94, 1.06);
      for (const [o, f0, f1, f2, l] of [[0, 2100, 2700, 2300, .16], [.24, 2300, 2900, 2500, .13], [.44, 3000, 2500, 1900, .34]]) tone(v, t + o, 'triangle', [[0, f0 * b], [l * .4, f1 * b], [l, f2 * b]], [[.02, .8], [l * .7, .7], [l, 0]]);
    },
    hornero(){
      const v = voice(AZ(), R(.035, .07), .8, 4), t = T(), n = 26; let o = 0;
      for (let k = 0; k < n; k++){ const q = k / n, f = 3500 - 900 * q + R(-60, 60), l = .045 + .03 * q; tone(v, t + o, 'triangle', [[0, f], [l, f * .86]], [[.008, .5 + .5 * Math.sin(q * 3.1)], [l, 0]]); o += .062 + .07 * q * q; }
    },
    zorzal(){
      const v = voice(AZ(), R(.05, .1), 1.2, 6), t = T(), esc = [1760, 1976, 2217, 2349, 2637, 2960]; let o = 0;
      for (let k = 0, n = 5 + Math.floor(R(0, 5)); k < n; k++){ const f = pick(esc), l = R(.12, .3); tone(v, t + o, 'sine', [[0, f * R(.9, 1.08)], [l * .5, f], [l, f * R(.9, 1.1)]], [[.02, .7], [l * .7, .55], [l, 0]], 18, 22); o += l + R(.03, .16); }
    },
    torcaza(){
      const v = voice(AZ(), R(.1, .18), 1, 5), t = T();
      for (let r = 0; r < 2; r++) for (const [o, f, l] of [[0, 430, .25], [.36, 520, .5], [.98, 440, .26], [1.36, 430, .3]]) tone(v, t + r * 1.95 + o, 'sine', [[0, f * .93], [l * .3, f], [l, f * .94]], [[.05, .7], [l * .7, .6], [l, 0]]);
    },
    cotorras(){
      const v = voice(AZ(), R(.03, .06), .8, 4), t = T();
      for (let k = 0; k < 12; k++){ const o = R(0, 2.4), f = R(1500, 2300), l = R(.07, .16); tone(v, t + o, 'sawtooth', [[0, f], [l * .5, f * 1.25], [l, f * .9]], [[.01, .55], [l, 0]], 260, 70); hiss(v, t + o, 'bandpass', 3600, 2, [[.01, .5], [l, 0]]); }
    },
    carpintero(){ const v = voice(AZ(), R(.16, .3), 1.6, 2), t = T(), n = 14 + Math.floor(R(0, 8)); for (let k = 0; k < n; k++) hiss(v, t + k * .055, 'bandpass', 1050, 5, [[.002, 1 - k / n * .6], [.035, 0]]); },
    trinos(){ const v = voice(AZ(), R(.025, .05), .8, 2), t = T(), b = R(3200, 5200); for (let k = 0, n = 2 + Math.floor(R(0, 5)); k < n; k++) tone(v, t + k * .13, 'sine', [[0, b], [.07, b * R(.8, 1.3)]], [[.015, .9], [.09, 0]]); },
    aleteo(){ const v = voice(AZ(), .12, .4, 2), t = T(); for (let k = 0; k < 11; k++) hiss(v, t + k * .075, 'bandpass', 750, 1, [[.018, .8 - k * .06], [.06, 0]]); },
  };
  const AVES = ['benteveo', 'benteveo', 'hornero', 'hornero', 'zorzal', 'zorzal', 'torcaza', 'torcaza', 'cotorras', 'carpintero', 'trinos', 'trinos', 'trinos', 'aleteo'];

  // ---------- noche ----------
  const pisada = (az, vol) => {
    const v = voice(az, vol, .5, .6), t = T();
    hiss(v, t, 'lowpass', 190, 1, [[.012, 1.6], [.11, 0]], brownBuf);
    for (let k = 0; k < 5; k++) hiss(v, t + R(0, .13), 'bandpass', R(1500, 4200), 1.5, [[.003, R(.15, .5)], [R(.015, .05), 0]]);
  };
  const quiebre = (az, vol, n = 1) => {   // rama que se parte: chasquido seco, golpe y astillas
    const v = voice(az, vol, 1.6, 2), t = T(); let o = 0;
    for (let j = 0; j < n; j++){
      hiss(v, t + o, 'bandpass', R(1100, 1900), .8, [[.002, 1], [.02, .35], [.09, 0]]);
      hiss(v, t + o, 'lowpass', 420, 1, [[.003, .9], [.1, 0]]);
      for (let k = 0; k < 6; k++) hiss(v, t + o + R(.01, .22), 'bandpass', R(1800, 5200), 3, [[.001, R(.15, .55)], [.018, 0]]);
      o += R(.13, .3);
    }
  };
  const crujido = (az, vol) => {   // madera que se tuerce: muchos golpecitos que aceleran y frenan
    const v = voice(az, vol, 1.4, 3.5), f1 = filt('bandpass', R(380, 560), 7), f2 = filt('bandpass', R(900, 1250), 8), t = T(); let o = 0;
    f1.connect(v); f2.connect(v);
    while (o < 1.9){ const a = 2.4 * Math.sin(Math.PI * o / 1.9) + .1; hiss(f1, t + o, 'lowpass', 3000, 1, [[.001, a], [.009, 0]]); hiss(f2, t + o, 'lowpass', 3000, 1, [[.001, a], [.009, 0]]); o += (.022 + .045 * Math.abs(Math.sin(o * 2.1 + 1))) * R(.8, 1.2); }
  };
  const terror = {
    quiebre(){ quiebre(AZ(), R(.35, .6), Math.random() < .4 ? 2 : 1); },
    crujido(){ crujido(AZ(), R(.25, .4)); },
    pasos(o){   // alguien camina alrededor de uno, apura y frena en seco
      const cx = o ? o.cx : 0, cz = o ? o.cz : 0, r = o ? Math.max(3, Math.hypot(o.x - cx, o.z - cz)) : 9; let a = o ? Math.atan2(o.x - cx, o.z - cz) : R(0, PI2), t = 0;
      const dir = pick([-1, 1]), n = 7 + Math.floor(R(0, 7)), corre = C.rnd() < .35, paso = vol => { const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; desde(x, z, r, () => pisada(AZ(), vol)); };
      for (let k = 0; k < n; k++){ const q = k / n; later(t, () => { a += dir * .07 / Math.max(.4, r / 9); o ? paso(.12 + .3 * q) : pisada(AZ(), .12 + .3 * q); }); t += corre ? .3 - .08 * q : .62 - .12 * q; }
      if (C.rnd() < .55) later(t + .5, () => o ? (() => { const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; desde(x, z, r, () => quiebre(AZ(), .5)); })() : quiebre(AZ(), .5));
    },
    susurro(){
      const v = voice(AZ(), .16, .5, 4), t = T(); let o = 0;
      for (let k = 0, n = 6 + Math.floor(R(0, 5)); k < n; k++){
        const l = R(.09, .24), f = pick([[700, 1150], [420, 2000], [320, 2350], [500, 900]]);
        hiss(v, t + o, 'bandpass', f[0], 6, [[l * .3, .9], [l, 0]], noiseBuf, f[0] * R(.85, 1.2)); hiss(v, t + o, 'bandpass', f[1], 9, [[l * .3, .9], [l, 0]], noiseBuf, f[1] * R(.85, 1.2));
        hiss(v, t + o, 'highpass', 5200, 1, [[.02, .14], [.07, 0]]);
        o += l + (Math.random() < .25 ? .22 : .03);
      }
    },
    respira(){ const v = voice(AZ(), .22, .2, 7), t = T(); for (let k = 0; k < 3; k++){ hiss(v, t + k * 2, 'bandpass', 900, 1.4, [[.55, .35], [.8, 0]], noiseBuf, 1500); hiss(v, t + k * 2 + .95, 'bandpass', 800, 1.2, [[.2, .6], [.95, 0]], noiseBuf, 380); } },
    lechuza(){
      const v = voice(AZ(), R(.14, .24), 1.5, 4), t = T();
      if (Math.random() < .55) for (const [o, l] of [[0, .28], [.55, .16], [.8, .7]]) tone(v, t + o, 'sine', [[0, 375], [l * .3, 410], [l, 360]], [[l * .2, .8], [l * .7, .6], [l, 0]], 5, 7);
      else { hiss(v, t, 'bandpass', 2300, 5, [[.1, 1.4], [.8, 1.1], [1.15, 0]], noiseBuf, 3100); tone(v, t, 'sawtooth', [[0, 1700], [.5, 2300], [1.1, 1500]], [[.1, .13], [.8, .1], [1.1, 0]], 160, 47); }
    },
    aullido(){
      const v = voice(AZ(), .05, 3, 9), t = T(), f = filt('lowpass', 1150, 2); f.connect(v);
      for (let k = 0, n = 1 + Math.floor(R(0, 3)); k < n; k++){ const b = R(290, 400); tone(f, t + k * R(1.1, 1.7), 'sawtooth', [[0, b], [.7, b * 1.75], [1.9, b * 1.68], [2.9, b * 1.05]], [[.35, .8], [1.9, .7], [2.9, 0]], 7, 5); }
    },
    silbido(){   // seis notas que suben y la última que se cae
      const v = voice(AZ(), R(.05, .09), 2.4, 6), t = T(); let o = 0;
      for (const [f, l, fin] of [[1046, .36, .99], [1174, .36, .99], [1318, .36, .99], [1397, .36, .99], [1568, .36, .99], [1480, 1.5, .91]]){ tone(v, t + o, 'sine', [[0, f * .97], [.07, f], [l, f * fin]], [[.05, .7], [l * .75, .6], [l, 0]], 9, 5.5); hiss(v, t + o, 'bandpass', f, 14, [[.05, .35], [l, 0]]); o += l + .07; }
    },
    llanto(){
      const v = voice(AZ(), .07, 3, 9), t = T(), f1 = filt('bandpass', 820, 4), f2 = filt('bandpass', 1400, 6); let o = 0; f1.connect(v); f2.connect(v);
      for (const [a, b, l] of [[620, 440, 1.3], [560, 410, .5], [590, 400, .5], [690, 390, 2]]){ for (const f of [f1, f2]) tone(f, t + o, 'sawtooth', [[0, a * .9], [.15, a], [l, b]], [[.12, .9], [l * .6, .6], [l, 0]], 13, 6.3); o += l + R(.12, .45); }
    },
    golpes(){ const v = voice(AZ(), .5, 2, 4), t = T(); for (let k = 0; k < 3; k++){ hiss(v, t + k * .62, 'bandpass', 330, 4, [[.003, 1.6], [.09, 0]]); tone(v, t + k * .62, 'sine', [[0, 150], [.12, 80]], [[.004, .6], [.16, 0]]); } },   // tres golpes en un tronco
  };
  const CALLA = new Set(['pasos', 'silbido', 'susurro', 'respira', 'golpes', 'llanto']);   // antes de estos se callan los grillos
  const rana = () => { const v = voice(AZ(), R(.03, .07), .6, 1.5), t = T(), f = pick([210, 260, 1150, 1400]); for (let k = 0, n = 2 + Math.floor(R(0, 4)); k < n; k++) tone(v, t + k * .19, 'sawtooth', [[0, f], [.09, f * 1.25]], [[.015, .7], [.11, 0]], f * .3, 55); };
  const latido = vol => { const v = voice(yaw + Math.PI, vol, 0, 1), t = T(); for (const [o, a] of [[0, 1], [.23, .7]]) tone(v, t + o, 'sine', [[0, 68], [.13, 40]], [[.012, a], [.17, 0]]); };

  // ---------- La Llorona (llorona.js) ----------
  // su llanto sale siempre por esta misma cadena, que se acomoda en cada cuadro: si girás la cabeza, el llanto gira con vos
  const lloG = ac.createGain(), lloF = filt('lowpass', 9000, .6), lloP = panner(0), lloW = ac.createGain();
  lloG.gain.value = 0; lloW.gain.value = .3; lloG.connect(lloF); lloF.connect(lloP); lloP.connect(bus); lloF.connect(lloW); lloW.connect(rev);
  const VOC = { a: [850, 1350, 2900], e: [480, 2100, 2800], i: [330, 2500, 3200], o: [500, 900, 2700], u: [350, 750, 2600], m: [260, 1000, 2200] };
  const voz = (t, fs, amps, vocales, vib = 11) => {   // voz de mujer: cuerda vocal + aire por tres resonancias que van cambiando de vocal
    const end = t + amps[amps.length - 1][0] + .06, src = ac.createGain();
    const fl = [0, 1, 2].map(k => { const f = filt('bandpass', VOC[vocales[0][1]][k], [5, 8, 9][k]), g = ac.createGain(); g.gain.value = [1.5, .95, .4][k]; f.frequency.setValueAtTime(VOC[vocales[0][1]][k], t); for (const [o, v] of vocales.slice(1)) f.frequency.linearRampToValueAtTime(VOC[v][k], t + o); src.connect(f); f.connect(g); g.connect(lloG); return [f, g]; });
    tone(src, t, 'sawtooth', fs, amps, vib, R(5.4, 6.4)); tone(src, t, 'sawtooth', fs.map(([o, f]) => [o, f * 1.006]), amps.map(([o, v]) => [o, v * .5]), vib, 5.1);
    hiss(src, t, 'highpass', 600, .5, amps.map(([o, v]) => [o, v * .22]));
    later(end - ac.currentTime + 1, () => { src.disconnect(); for (const [f, g] of fl){ f.disconnect(); g.disconnect(); } });
  };
  const aspira = t => hiss(lloG, t, 'bandpass', 1300, 2, [[.2, .3], [.3, 0]], noiseBuf, 2600);
  const LLANTOS = {   // cada uno devuelve cuánto dura
    sollozos(){ const t = T(), b = R(430, 500); let o = 0; for (let k = 0, n = 5 + Math.floor(R(0, 4)); k < n; k++){ const l = R(.15, .27); voz(t + o, [[0, b * 1.12], [l, b * .84]], [[.03, .8 - k * .05], [l, 0]], [[0, 'u'], [l, 'o']], 5); o += l + R(.05, .12); } aspira(t + o + .1); return o + .6; },
    lamento(){ const t = T(), b = R(390, 440), l = R(2.6, 3.6); voz(t, [[0, b], [.6, b * 1.62], [l * .55, b * 1.45], [l, b * .8]], [[.3, .8], [l * .6, .75], [l, 0]], [[0, 'u'], [.5, 'a'], [l * .6, 'a'], [l, 'u']], 15); aspira(t + l + .15); return l + .7; },
    misHijos(){   // "ay... mis hijos..."
      const t = T(), b = R(400, 440);
      voz(t, [[0, b * 1.15], [.35, b * 1.6], [1.5, b * 1.2]], [[.12, .9], [1, .8], [1.5, 0]], [[0, 'a'], [.75, 'a'], [1.3, 'i']], 14);
      voz(t + 1.75, [[0, b * 1.1], [.5, b * 1.2]], [[.08, .5], [.2, .8], [.5, 0]], [[0, 'm'], [.14, 'm'], [.22, 'i']]); hiss(lloG, t + 2.17, 'highpass', 4800, 1, [[.05, .2], [.16, 0]]);
      voz(t + 2.38, [[0, b * 1.3], [.36, b * 1.5]], [[.05, .85], [.36, 0]], [[0, 'i'], [.3, 'i']]); hiss(lloG, t + 2.7, 'bandpass', 1500, 2, [[.04, .35], [.13, 0]]);
      voz(t + 2.82, [[0, b * 1.5], [.5, b * 1.35], [2.1, b * .78]], [[.08, .9], [1.2, .7], [2.1, 0]], [[0, 'o'], [1.2, 'o'], [2.1, 'u']], 17); hiss(lloG, t + 4.8, 'highpass', 4800, 1, [[.08, .12], [.3, 0]]);
      return 5.3;
    },
  };
  const ORDEN = ['misHijos', 'sollozos', 'lamento', 'sollozos', 'sollozos', 'lamento'];
  let lloT = 0, lloN = 0, latT = 0;
  const llorona = (dt, L) => {
    const t = ac.currentTime, hay = L && L.on;
    lloG.gain.setTargetAtTime(hay && L.cry ? .1 + .75 / (1 + (L.d / 10) * (L.d / 10)) : 0, t, hay && !L.cry ? .07 : .25);
    if (!hay){ lloT = .8; lloN = 0; return false; }
    if (lloP.pan) lloP.pan.setTargetAtTime(panOf(L.az) * .95, t, .05);
    lloF.frequency.setTargetAtTime((9500 - 5200 * behind(L.az)) * (1 - Math.min(.45, L.d / 90)), t, .08); lloW.gain.setTargetAtTime(.15 + Math.min(.6, L.d / 45), t, .2);
    calla = Math.max(calla, 1.5);                                  // no canta ni un grillo
    if (L.cry && (lloT -= dt) <= 0) lloT = LLANTOS[ORDEN[lloN++ % ORDEN.length]]() + R(.25, .9);
    // suspenso: tu corazón, cada vez más rápido y más fuerte hasta el grito
    if (!(L.sus > 0)) latT = .5; else if ((latT -= dt) <= 0){ latT = 1.05 - .6 * L.sus; latido(.3 + .5 * L.sus); }
    return true;
  };
  const grito = () => {   // screamer: directo, sin paneo
    const t = T(), g = ac.createGain(), sh = ac.createWaveShaper(), c = new Float32Array(513); for (let i = 0; i < 513; i++) c[i] = Math.tanh((i / 256 - 1) * 3.5);
    sh.curve = c; g.gain.value = .62; sh.connect(g); g.connect(fuerte);
    const pre = [[1250, 1.6], [2700, 2], [3900, 2.5]].map(([f, q]) => { const n = filt('bandpass', f, q); n.connect(sh); return n; }), am = [[.015, .9], [1, .8], [1.55, 0]];
    for (const n of pre){ for (const [m, v] of [[1, .9], [1.03, .7], [1.49, .5]]) tone(n, t, 'sawtooth', [[0, 620 * m], [.09, 1180 * m], [.8, 1060 * m], [1.55, 560 * m]], am.map(([o, a]) => [o, a * v]), 95, 43); hiss(n, t, 'highpass', 900, .5, am.map(([o, a]) => [o, a * .8])); }
    tone(g, t, 'sine', [[0, 120], [.5, 34]], [[.008, 1], [.7, 0]]); hiss(g, t, 'lowpass', 300, 1, [[.005, 1.2], [.35, 0]], brownBuf);
    later(3, () => { g.disconnect(); sh.disconnect(); for (const n of pre) n.disconnect(); });
    calla = 12; for (let i = 0; i < 9; i++) later(1.5 + i * .72, () => latido(.55 - i * .05));
  };

  let aveT = 1, ramaT = 4, ranaT = 3, calla = 0, plDist = 0, seguir = 0, segT = 25, moving = false, quieto = 0, hamT = 1, lx = 0, lz = 0;
  const compartir = [];   // lo que sonó solo acá pero tienen que escuchar los demás (los pasos que te siguen): game.js lo manda a la sala
  const set = (g, v, tc = .4) => g.gain.setTargetAtTime(v, ac.currentTime, tc);
  // hace sonar fn como si viniera del punto (x, z); r0: a qué distancia lo pensó el director (a esa distancia suena "normal")
  const desde = (x, z, r0, fn, rnd = C.rnd) => {
    const d = Math.hypot(x - lx, z - lz); if (d > 110) return false;
    con({ rnd, vk: Math.min(1.4, (r0 + 4) / (d + 4)) * (1 - Math.max(0, d - 70) / 40), az: Math.atan2(x - lx, z - lz) }, fn); return true;
  };
  // st: { k (presencia 0-1), water, gust, nf, yaw, x, z (dónde estás), speed (a pie), onFoot, flying, driving, hamaca: { d, az } }
  function update(dt, st){
    now += dt; yaw = st.yaw || 0; lx = st.x || 0; lz = st.z || 0;
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i][0] <= now) queue.splice(i, 1)[0][1]();
    czTick(dt);
    const k = st.flying ? 0 : st.k, nf = st.nf, day = 1 - nf, G = st.gust;
    set(bus, k * (st.driving ? .5 : 1), .3);
    const hayLlorona = llorona(dt, k < .01 ? null : st.llorona);
    if (k < .01) return;
    calla = Math.max(0, calla - dt);
    const t = ac.currentTime, gr = calla > 0 ? .02 : 1, hj = (.012 + .085 * G * G) * (1 - .45 * nf);
    hojaF[0].frequency.setTargetAtTime(2500 + G * 1900, t, .5); hojaF[1].frequency.setTargetAtTime(3300 + G * 2000, t, .5);
    set(hojas[0], hj); set(hojas[1], hj); set(copas, .06 + .16 * G);
    aulF.frequency.setTargetAtTime(270 + 260 * G, t, .8); set(viento, nf * (.1 + .5 * G * G), .8);
    set(agua, .075 * st.water * st.water); set(agua2, .02 * st.water * st.water * (1 + .5 * Math.sin(now * 2.7)));
    set(chich, .035 * day * day * Math.max(0, Math.sin(now * .05 + 1)), 1.5);
    set(grillos[0], .06 * nf * gr, calla > 0 ? .08 : 1.2); set(grillos[1], .045 * nf * gr, calla > 0 ? .08 : 1.6);
    set(grave, nf * (hayLlorona ? (st.llorona.cry ? .03 : .2) : calla > 0 ? .17 : .07), hayLlorona ? .4 : 1);   // con La Llorona el grave sube recién cuando se calla

    if ((ramaT -= dt) <= 0){ ramaT = R(5, 14); quiebre(AZ(), R(.03, .08)); }             // ramitas y cortezas que caen
    if (day > .35 && (aveT -= dt) <= 0){ aveT = R(.9, 3.8); if (Math.random() < day) aves[pick(AVES)](); }
    if (st.water > .15 && nf > .4 && calla <= 0 && (ranaT -= dt) <= 0){ ranaT = R(.6, 3.5); rana(); }
    if (st.hamaca && st.hamaca.d < 26 && (hamT -= dt) <= 0){ hamT = 3.88; crujido(st.hamaca.az, .05 * (1 - st.hamaca.d / 26) * (1 + nf)); }   // soga de la hamaca

    // (los ruidos de noche los elige monte_fx.js y llegan por event('so'))
    if (nf < .7 || k < .6 || hayLlorona){ seguir = 0; return; }
    // los pasos que te siguen: pisan justo después que vos y, cuando frenás, dan uno o dos de más (y los demás también los oyen)
    if (!st.onFoot){ seguir = 0; moving = false; return; }
    const tuya = (az, vol, d = 1.6) => { pisada(az, vol); compartir.push({ e: 'pisada', x: +(lx + Math.sin(az) * d).toFixed(1), z: +(lz + Math.cos(az) * d).toFixed(1) }); };
    if (seguir > 0) seguir -= dt; else if ((segT -= dt) <= 0){ segT = R(35, 80); seguir = R(14, 26); }
    if (st.speed > .8){
      quieto = 0; moving = true; plDist += st.speed * dt;
      if (plDist > (st.speed > 6 ? 2.8 : 1.9)){ plDist = 0; if (seguir > 0) later(.21, () => tuya(yaw + R(-.35, .35), .2)); }
    } else if (moving && (quieto += dt) > .12){
      moving = false; plDist = 0;
      if (seguir > 0){
        seguir = 0; calla = Math.max(calla, 4);
        later(.3, () => tuya(yaw + .2, .26)); if (Math.random() < .7) later(.85, () => tuya(yaw - .1, .32));
        if (Math.random() < .3) later(2.2, () => { const s = 1 + Math.floor(Math.random() * 1e9), x = +(lx + Math.sin(yaw) * 2).toFixed(1), z = +(lz + Math.cos(yaw) * 2).toFixed(1); con({ rnd: rng(s), vk: 1, az: yaw }, terror.respira); compartir.push({ e: 'respira', x, z, cx: lx, cz: lz, s }); });
      }
    }
  }

  // ---------- El Pomberito (pomberito.js) ----------
  // Su silbido va al revés: si lo escuchás cerca es porque está lejos, y si lo escuchás lejos (bajito, con eco, apagado) es porque está cerca.
  const sstep = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  const silbo = (vol, wet) => {   // "fiú... fiuuuú": uno corto que sube y uno largo que sube y se cae; silbido de persona (con aire)
    const b = R(.94, 1.07), v = voice(AZ(), vol, wet, 3), t = T();
    for (const [o, fs, l] of [[0, [[0, 1500], [.2, 2250]], .24], [.42, [[0, 1750], [.25, 2500], [.8, 2380], [1.25, 1350]], 1.25]]){
      tone(v, t + o, 'sine', fs.map(([q, f]) => [q, f * b]), [[.04, .8], [l * .8, .65], [l, 0]], 14, 6.5);
      hiss(v, t + o, 'bandpass', 2000 * b, 3, [[.04, .16], [l, 0]]);
    }
  };
  const risita = (vol, wet) => {   // "ji ji ji ji", bajito y ronco
    const v = voice(AZ(), vol, wet, 3), t = T(), f1 = filt('bandpass', 2600, 6), f2 = filt('bandpass', 340, 5); f1.connect(v); f2.connect(v);
    for (let k = 0, n = 4 + Math.floor(R(0, 3)); k < n; k++){ const f = R(300, 360) * (1 - k * .03), o = k * R(.12, .16); for (const fl of [f1, f2]) tone(fl, t + o, 'sawtooth', [[0, f * 1.1], [.08, f]], [[.01, .9], [.09, 0]], 20, 30); hiss(v, t + o, 'highpass', 3500, 1, [[.01, .25], [.06, 0]]); }
  };
  const chiflido = () => {   // screamer: chiflido con los dedos en la boca, pegado a la oreja, saturado (sale por la salida del grito, no por la de ambiente)
    const t = T(), g = ac.createGain(), sh = ac.createWaveShaper(), c = new Float32Array(513); for (let i = 0; i < 513; i++) c[i] = Math.tanh((i / 256 - 1) * 4);
    sh.curve = c; g.gain.value = .75; sh.connect(g); g.connect(fuerte);
    const am = [[.012, 1], [.25, .95], [1.25, .9], [1.7, 0]], fs = [[0, 2300], [.14, 3500], [.32, 3300], [1.1, 3450], [1.7, 2600]];
    for (const [m, v] of [[1, 1], [1.006, .7], [2, .25]]) tone(sh, t, 'sine', fs.map(([o, f]) => [o, f * m]), am.map(([o, a]) => [o, a * v]), 55, 9);
    hiss(sh, t, 'bandpass', 3400, 2, am.map(([o, a]) => [o, a * .9]));                     // el aire del chiflido
    tone(g, t, 'sine', [[0, 110], [.45, 32]], [[.006, 1], [.6, 0]]); hiss(g, t, 'lowpass', 300, 1, [[.004, 1.1], [.3, 0]], brownBuf);   // golpe
    later(3, () => { g.disconnect(); sh.disconnect(); });
    for (let i = 0; i < 8; i++) later(1.6 + i * .7, () => latido(.5 - i * .05));
  };
  const mata = vol => {   // algo que pasa rápido entre los arbustos: hojas y ramitas
    const v = voice(AZ(), vol, .7, 2.5), t = T();
    hiss(v, t, 'bandpass', 1800, .7, [[.08, .8], [.9, .7], [1.4, 0]], noiseBuf, 2600);
    for (let k = 0; k < 9; k++) hiss(v, t + R(0, 1.3), 'bandpass', R(1500, 4500), 2, [[.002, R(.3, .8)], [.03, 0]]);
    for (let k = 0; k < 5; k++) pisada(AZ(), vol * .8);
  };
  const alReves = d => { const q = sstep(6, 55, d); return { vk: .1 + .9 * q, wet: 3.4 - 3 * q, az: d < 14 ? R(0, PI2) : null }; };   // cerca → bajito y con eco · lejos → fuerte y seco

  // ---------- la Cacería (caceria.js) ----------
  const campana = (f, vol, n = 1, sep = 1.6) => { for (let k = 0; k < n; k++) later(k * sep, () => { const v = voice(yaw + Math.PI * .7, vol, 2.2, 7), t = T(); for (const [m, a, l] of [[1, 1, 4.5], [2, .5, 3], [2.4, .35, 2.6], [3, .3, 2], [4.2, .18, 1.4], [.5, .4, 5]]) tone(v, t, 'sine', [[0, f * m], [l, f * m * .998]], [[.004, a], [l, 0]]); hiss(v, t, 'bandpass', f * 6, 3, [[.002, .3], [.05, 0]]); }); };
  // ---------- terror de la Cacería: música que reacciona al Pombero ----------
  // caceria.js manda cada cuadro { m: qué tan cerca está el Pombero (0-1), ch: persecución (0-1), pb: si sos el Pombero }
  // · zumbido grave que se abre y se ensucia · cuerdas desafinadas con trémolo · un pitido agudo de oído (muy cerca)
  // · persecución: tambor que late y chirridos · el Pombero: un pulso grave de cazador cuando tiene a alguien cerca
  let czA = null, czL = null, czPulT = 0, czPulN = 0;
  function czCapas(){
    const g = ac.createGain(); g.gain.value = 1; g.connect(bus);
    const dF = filt('lowpass', 110, 4), dG = ac.createGain(); dG.gain.value = 0; dF.connect(dG); dG.connect(g);
    const osc = (type, f, dst) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dst); o.start(); return o; };
    osc('sawtooth', 36.7, dF); osc('sawtooth', 38.9, dF); osc('sine', 27.5, dG);
    const rG = bed(loop(brownBuf, .7, .6), filt('lowpass', 75));
    const sF = filt('bandpass', 1500, .6), sG = ac.createGain(), sW = ac.createGain(); sG.gain.value = 0; sW.gain.value = .5; sF.connect(sG); sG.connect(g); sG.connect(sW); sW.connect(rev);
    [554, 587, 622, 659, 740].forEach((f, i) => { const a = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); a.gain.value = .45; l.frequency.value = 5.5 + i * 1.1; lg.gain.value = .4; l.connect(lg); lg.connect(a.gain); l.start(); osc('sawtooth', f * (i % 2 ? 1.004 : .997), a); a.connect(sF); });
    const wG = ac.createGain(); wG.gain.value = 0; wG.connect(g); osc('sine', 3520, wG); osc('sine', 3533, wG);
    return { g, dG, dF, rG, sG, sF, wG };
  }
  function czTick(dt){
    if (!czA) return;
    if (now - czA.t > 1.2){ if (czL) for (const n of [czL.dG, czL.sG, czL.wG, czL.rG]) set(n, 0, .5); if (now - czA.t > 5) czA = null; return; }
    if (!czL) czL = czCapas();
    const m = czA.m, ch = czA.ch, t = ac.currentTime;
    if (czA.pb){
      set(czL.dG, .05 + .1 * m, .8); czL.dF.frequency.setTargetAtTime(90 + 220 * m, t, .8); set(czL.rG, .06 + .06 * m, 1); set(czL.sG, 0, .5); set(czL.wG, 0, .5);
      if (m > .3 && (czPulT -= dt) <= 0){ czPulT = 1.8 - m; const v = voice(yaw + Math.PI, .22 * m, .3, 1.5), tt = T(); tone(v, tt, 'sine', [[0, 58], [.3, 34]], [[.02, 1], [.42, 0]]); hiss(v, tt, 'lowpass', 140, 1, [[.01, .5], [.25, 0]], brownBuf); }
      return;
    }
    set(czL.dG, .045 + .13 * m + .05 * ch, .7); czL.dF.frequency.setTargetAtTime(80 + 420 * m * m + 300 * ch, t, .6);
    set(czL.rG, .05 + .12 * m, .8); set(czL.sG, .055 * Math.max(0, m - .3) / .7 + .05 * ch, .5); czL.sF.frequency.setTargetAtTime(1100 + 1600 * m, t, .5);
    set(czL.wG, .006 * Math.max(0, m - .65) / .35, .8);
    if (ch > .05 && (czPulT -= dt) <= 0){   // persecución
      czPulT = .38 - .1 * ch; czPulN++;
      const v = voice(yaw + Math.PI, .34 * ch, .5, 2), tt = T(); tone(v, tt, 'sine', [[0, 115], [.16, 42]], [[.008, 1], [.22, 0]]); hiss(v, tt, 'bandpass', 180, 2, [[.005, .7], [.1, 0]], brownBuf);
      if (czPulN % 4 === 0){ const s2 = voice(yaw + Math.PI, .06 * ch, 1.2, 2); for (const f of [1320, 1397]) tone(s2, tt, 'sawtooth', [[0, f], [.6, f * 1.12]], [[.05, .6], [.55, .4], [.7, 0]], 30, 11); }
    }
  }
  const fuerteG = (vol, life) => { const g = ac.createGain(); g.gain.value = vol; g.connect(fuerte); later(life, () => g.disconnect()); return g; };
  const czSon = {
    amb: o => { czA = { m: Math.max(0, Math.min(1, +o.m || 0)), ch: Math.max(0, Math.min(1, +o.ch || 0)), pb: !!o.pb, t: now }; },
    // lo viste: golpe de orquesta desafinado, de golpe (por la salida del grito)
    stinger: () => { const g = fuerteG(.2, 4), t = T();
      for (const f of [98, 103.8, 146.8, 207.7, 220, 311, 466, 493.9, 698]) tone(g, t, 'sawtooth', [[0, f * 1.02], [1.8, f * .96]], [[.008, .15], [.3, .065], [2.2, 0]], 6, 7);
      hiss(g, t, 'bandpass', 2400, .7, [[.004, 1.1], [.5, .2], [1.4, 0]]); hiss(g, t, 'lowpass', 120, 1, [[.01, 2.4], [1.5, 0]], brownBuf); tone(g, t, 'sine', [[0, 80], [1.2, 28]], [[.01, 1.1], [1.4, 0]]);
      calla = Math.max(calla, 6); },
    // risita de nene a lo lejos
    nene: o => desde(o.x, o.z, o.r0 || 14, () => { const v = voice(AZ(), .13, 2.6, 4), t = T(), f1 = filt('bandpass', 3100, 5), f2 = filt('bandpass', 1100, 4); f1.connect(v); f2.connect(v);
      for (let k = 0, n = 5 + Math.floor(R(0, 3)); k < n; k++){ const f = R(480, 560) * (1 - k * .02), o0 = k * R(.13, .17); for (const fl of [f1, f2]) tone(fl, t + o0, 'sawtooth', [[0, f * 1.15], [.09, f]], [[.01, .8], [.1, 0]], 25, 24); hiss(v, t + o0, 'highpass', 4000, 1, [[.01, .15], [.05, 0]]); } }),
    // cadenas que se arrastran
    cadenas: o => desde(o.x, o.z, o.r0 || 14, () => { const v = voice(AZ(), .17, 2, 4), t = T();
      for (let k = 0; k < 18; k++){ const t0 = t + k * R(.05, .12) + (k > 8 ? .4 : 0), f = R(1800, 3900); tone(v, t0, 'square', [[0, f], [.06, f * .98]], [[.002, .16], [.07, 0]]); tone(v, t0, 'triangle', [[0, f * 1.48], [.2, f * 1.47]], [[.002, .1], [.22, 0]]); }
      hiss(v, t, 'bandpass', 900, 1.5, [[.3, .12], [1.8, .1], [2.2, 0]]); }),
    // "veení..." susurrado, cerca
    veni: o => desde(o.x, o.z, o.r0 || 6, () => { const v = voice(AZ(), .2, .9, 4), t = T();
      for (const [o0, L, p] of [[0, .9, 1], [1.5, .7, 1.08]]){ hiss(v, t + o0, 'highpass', 4500, 1, [[.03, .35], [.09, 0]]); hiss(v, t + o0 + .06, 'bandpass', 520 * p, 8, [[.15, .9], [L * .7, .7], [L, 0]], noiseBuf, 300 * p); hiss(v, t + o0 + .06, 'bandpass', 1900 * p, 10, [[.15, .7], [L * .7, .6], [L, 0]], noiseBuf, 2500 * p); } }),
    mujer: o => event('gritoLejos', o),
    terr: o => { const f = terror[o.t]; if (f) desde(o.x, o.z, o.r0 || 12, () => f(null), rng(o.s | 0)); },
    // el Pombero: pasitos rápidos cuando corre cerca, y un gruñido ronco muy cerca
    pasoPb: o => desde(o.x, o.z, 3, () => pisada(AZ(), .32)),
    grunido: o => desde(o.x, o.z, 4, () => { const v = voice(AZ(), .3, .4, 3), t = T(), f = filt('bandpass', 260, 3); f.connect(v); tone(f, t, 'sawtooth', [[0, 70], [.5, 62], [1.1, 55]], [[.15, .9], [.9, .7], [1.2, 0]], 18, 31); hiss(v, t, 'bandpass', 700, 2, [[.2, .25], [1.1, 0]], brownBuf); }),
    // lo que oye el Pombero: el corazón del humano que tiene cerca
    corazon: o => desde(o.x, o.z, 4, () => { const v = voice(AZ(), +o.v || .3, 0, 1), t = T(); for (const [q, a] of [[0, 1], [.23, .7]]) tone(v, t + q, 'sine', [[0, 72], [.13, 44]], [[.012, a], [.17, 0]]); }),
    // fósforo: raspón, llamarada y chisporroteo
    fosforo: o => desde(o.x, o.z, 3, () => { const v = voice(AZ(), .3, .5, 3), t = T(); hiss(v, t, 'highpass', 2500, 1, [[.01, .9], [.12, .3], [.18, 0]]); hiss(v, t + .14, 'bandpass', 600, 1.2, [[.08, .7], [.5, .2], [.9, 0]], noiseBuf, 1600); for (let k = 0; k < 8; k++) hiss(v, t + .3 + R(0, 1.2), 'highpass', 3000, 1, [[.003, .25], [.02, 0]]); }),
    latido: o => latido(+o.v || .4),
    tintin: o => desde(o.x, o.z, o.fuerte ? 9 : o.bajito ? 2.5 : 5, () => { const v = voice(AZ(), o.bajito ? .05 : .12, .6, 2), t = T(); for (let k = 0; k < 3; k++){ const f = R(2500, 3600); tone(v, t + k * R(.08, .16), 'sine', [[0, f], [.25, f * .996]], [[.002, .8], [.3, 0]]); tone(v, t + k * .12, 'sine', [[0, f * 2.76], [.12, f * 2.75]], [[.002, .25], [.14, 0]]); } }),
    ayuda: o => desde(o.x, o.z, 12, () => {   // "¡a-yu-da!" gritado de lejos
      const v = voice(AZ(), .3, 2.4, 3), t = T(), b = R(165, 205), F = [[850, 1300, 2600], [300, 900, 2300], [800, 1250, 2500]];
      [[0, .22, 1.25, 0], [.25, .24, 1.45, 1], [.52, .5, 1.2, 2]].forEach(([o0, l, pm, vi]) => { for (let j = 0; j < 3; j++){ const f = filt('bandpass', F[vi][j], [6, 9, 10][j]); f.connect(v); tone(f, t + o0, 'sawtooth', [[0, b * pm], [l * .4, b * pm * 1.06], [l, b * pm * (vi === 2 ? .7 : .95)]], [[.03, [1.6, .9, .4][j]], [l * .8, [1.3, .7, .3][j]], [l, 0]], 6, 5.5); later(2, () => f.disconnect()); } });
      hiss(v, t + .23, 'highpass', 3000, 1, [[.01, .1], [.04, 0]]);
    }),
    campana: () => { campana(196, .45, 3, 1.7); calla = Math.max(calla, 8); },
    campanita: () => campana(880, .12, 1),
    // trampas de la Cacería: cepo que se cierra, hilo con cascabeles y ramas secas pisadas corriendo
    cepo: o => desde(o.x, o.z, 14, () => { const v = voice(AZ(), .55, 1.6, 3), t = T();
      hiss(v, t, 'highpass', 2200, 1, [[.002, 1], [.05, .2], [.14, 0]]); hiss(v, t, 'bandpass', 900, 3, [[.002, .9], [.2, 0]], brownBuf);
      for (const f of [1870, 2630, 3410]) tone(v, t, 'triangle', [[0, f], [.9, f * .985]], [[.003, .35], [.9, 0]]);
      for (let k = 0; k < 7; k++){ const f = R(2500, 5200); tone(v, t + .08 + k * R(.04, .09), 'square', [[0, f], [.04, f]], [[.002, .07], [.05, 0]]); } }),
    cascabel: o => desde(o.x, o.z, 10, () => { const v = voice(AZ(), .2, 1.4, 3), t = T();
      for (let k = 0; k < 16; k++){ const f = R(3100, 5400), t0 = t + k * .07 + R(0, .05) + (k > 9 ? .25 : 0); tone(v, t0, 'sine', [[0, f], [.3, f * 1.003]], [[.002, .5 - k * .02], [.3, 0]]); tone(v, t0, 'sine', [[0, f * 2.7], [.15, f * 2.7]], [[.002, .12], [.15, 0]]); } }),
    ramas: o => desde(o.x, o.z, 6, () => { const az = AZ(); quiebre(az, .45); later(.18 + R(0, .1), () => quiebre(az, .3)); }),
    chillido: o => desde(o.x, o.z, 6, () => { const v = voice(AZ(), .45, 1.2, 2), t = T(), f = filt('bandpass', 1500, 2); f.connect(v); for (const m of [1, 1.5]) tone(f, t, 'sawtooth', [[0, 900 * m], [.12, 1700 * m], [.5, 1300 * m], [.8, 650 * m]], [[.02, .9], [.6, .7], [.8, 0]], 140, 38); later(2, () => f.disconnect()); }),
    soga: o => desde(o.x, o.z, 4, () => crujido(AZ(), .14)),
    puerta: o => desde(o.x, o.z, 5, () => { const v = voice(AZ(), .2, 1, 2), t = T(), f = filt('bandpass', 700, 5); f.connect(v); tone(f, t, 'sawtooth', [[0, 210], [.35, 330], [.7, 260]], [[.05, .8], [.6, .6], [.75, 0]], 24, 19); hiss(v, t + .72, 'lowpass', 300, 1, [[.003, .8], [.09, 0]], brownBuf); later(2, () => f.disconnect()); }),
    remolino: o => desde(o.x, o.z, 10, () => { const v = voice(AZ(), .3, 1.5, 4), t = T(), L = o.llega ? 1.4 : 2.2; hiss(v, t, 'bandpass', 380, 1.2, [[L * .4, .9], [L, 0]], noiseBuf, 1900); hiss(v, t, 'highpass', 3800, 1, [[L * .5, .35], [L, 0]]); for (let k = 0; k < 10; k++) hiss(v, t + R(0, L), 'bandpass', R(1500, 4200), 2, [[.002, R(.2, .5)], [.03, 0]]); if (!o.llega) later(.6, () => risita(.22, .8)); }),
    rosario: o => desde(o.x, o.z, 6, () => { const v = voice(AZ(), .2, 2, 4), t = T(); for (let k = 0; k < 9; k++){ const f = R(1800, 4200); tone(v, t + R(0, .9), 'sine', [[0, f], [.6, f]], [[.003, .5], [.7, 0]]); } for (const f of [262, 330, 392]) tone(v, t, 'sine', [[0, f], [1.8, f]], [[.4, .25], [1.8, 0]], 3, 5); }),
    grito: o => desde(o.x, o.z, 12, () => { const v = voice(AZ(), .4, 2.6, 3), t = T(), f = filt('bandpass', 1100, 2); f.connect(v); for (const m of [1, 1.26]) tone(f, t, 'sawtooth', [[0, 380 * m], [.1, 760 * m], [.7, 620 * m], [1.1, 300 * m]], [[.02, .8], [.8, .6], [1.1, 0]], 40, 9); later(3, () => f.disconnect()); }),
    mata: o => desde(o.x, o.z, 10, () => mata(.4)),
    risa: o => desde(o.x, o.z, 8, () => risita(.25, .6)),
    sala: () => { const v = voice(yaw + Math.PI, .12, 1.5, 4), t = T(); for (const f of [73, 110, 116.5]) tone(v, t, 'sawtooth', [[0, f], [2.5, f]], [[.8, .3], [2.5, 0]], 2, 4); },
    inicio: () => { const v = voice(yaw + Math.PI, .3, 2, 7), t = T(); for (const f of [55, 82.4, 87.3, 130.8, 138.6]) tone(v, t, 'sawtooth', [[0, f], [4, f * .97]], [[2.2, .3], [3.2, .26], [4.2, 0]], 2, 3); hiss(v, t + 3.2, 'lowpass', 160, 1, [[.01, 2], [1.2, 0]], brownBuf); tone(v, t + 3.2, 'sine', [[0, 70], [1, 30]], [[.01, 1], [1.2, 0]]); calla = Math.max(calla, 10); },
  };
  // avisos de afuera: monte_fx.js (figura, ruidos), llorona.js (grito) y pomberito.js
  function event(k, o){
    if (k === 'cz' && o){ const f = czSon[o.e]; if (f) f(o); return; }
    if (k === 'visto'){
      calla = 9; const v = voice(yaw + Math.PI, .16, 1.6, 4), t = T();
      for (const f of [185, 196, 277, 294]) tone(v, t, 'sawtooth', [[0, f], [2.2, f * 1.03]], [[1.3, .22], [1.5, .05], [2.4, 0]], 3, 9);
      for (let i = 0; i < 6; i++) later(i * .82, () => latido(.5 - i * .05));
    } else if (k === 'grito') grito();
    else if (k === 'gritoLejos' && o){   // a otro lo agarró La Llorona: se escucha desde donde está ella
      desde(o.x, o.z, 12, () => { const v = voice(AZ(), .5, 3, 4), t = T(), f = filt('bandpass', 1300, 2); f.connect(v); for (const m of [1, 1.49]) tone(f, t, 'sawtooth', [[0, 620 * m], [.12, 1180 * m], [.9, 1050 * m], [1.6, 560 * m]], [[.02, .8], [1.1, .6], [1.6, 0]], 80, 40); });
      if (Math.hypot(o.x - lx, o.z - lz) < 90) calla = Math.max(calla, 10);
    } else if (k === 'seFue'){
      const sale = () => { const az = AZ(); quiebre(az, .6, 2); for (let i = 0; i < 6; i++) later(.15 + i * .2, () => pisada(az, .34 - i * .05)); };
      if (o) desde(o.x, o.z, 15, sale); else con({ ...C, az: yaw + Math.PI + R(-.5, .5) }, sale);
    } else if (k === 'so' && o && (terror[o.e] || o.e === 'pisada')){   // un ruido de noche que eligió el director
      const r0 = o.cx != null ? Math.hypot(o.x - o.cx, o.z - o.cz) : 10, d = Math.hypot(o.x - lx, o.z - lz), seed = rng(o.s | 0);
      if (o.e === 'pisada'){ desde(o.x, o.z, 1.6, () => pisada(AZ(), .2)); return; }
      const play = () => desde(o.x, o.z, r0, () => terror[o.e](o), seed);
      if (CALLA.has(o.e) && d < 70){ calla = Math.max(calla, 4 + (+o.dl || 0) + R(1, 3)); later(+o.dl || 0, play); } else if (o.dl) later(+o.dl, play); else play();
    } else if (k === 'pb' && o){   // el Pomberito
      const d = Math.hypot(o.x - lx, o.z - lz), seed = rng(o.s | 0);
      if (o.e === 'trampa' && o.yo){ con({ rnd: seed, vk: 1, az: yaw + Math.PI / 2 }, () => { chiflido(); later(2.6, () => risita(.3, .2)); }); calla = 16; return; }   // en la oreja: se fue lejos
      if (d > 120) return;
      const r = alReves(d);
      if (o.e === 'silbo' || o.e === 'trampa') con({ rnd: seed, vk: r.vk, az: r.az ?? Math.atan2(o.x - lx, o.z - lz) }, () => silbo(.32, r.wet));
      else if (o.e === 'risa') con({ rnd: seed, vk: r.vk, az: r.az ?? Math.atan2(o.x - lx, o.z - lz) }, () => risita(.22, r.wet));
      else if (o.e === 'mata') desde(o.x, o.z, 15, () => mata(.35), seed);   // lo ves pasar corriendo (este ruido no va al revés)
      else if (o.e === 'ave' && aves[o.a]) desde(o.x, o.z, 18, () => aves[o.a](), seed);   // imita pájaros... de noche
      if (d < 70) calla = Math.max(calla, 6);
    }
  }
  return { update, event, tomar: () => compartir.splice(0) };

}
