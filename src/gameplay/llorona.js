// Easter egg: La Llorona. Entre las 3:33 y las 5:00, si andás a pie por el Monte de Eucaliptus, aparece cerca tuyo, de espaldas y llorando
// con la cara entre las manos. El llanto viene de donde está ella (monte_audio.js). Si te acercás se calla, baja las manos y se da vuelta;
// si seguís, se queda mirándote unos segundos y recién ahí screamer y 50 de vida menos (te salvás solo si salís corriendo). Después desaparece y al rato vuelve a llorar en otro lado.
// En una sala es la misma para todos (monte_net.js): la ven todos en el mismo lugar y el grito se escucha de lejos.
export const LLORONA_H0 = 3 + 33 / 60, LLORONA_H1 = 5;
export const horaLlorona = h => h >= LLORONA_H0 && h < LLORONA_H1;
const D_CALLA = 9, D_GRITO = 4.2, D_LEJOS = 48, D_ESCAPE = 26;
// suspenso (segundos): quieta de espaldas → se da vuelta despacio → te mira fijo → grito. Desde que entrás a D_GRITO pasan al menos T_MIN
const T_QUIETA = 1.3, T_GIRO = 3.9, T_GRITO = 5.2, T_MIN = 2.6;

export function createLlorona({ THREE, scene, net, enMonte, hondo, libre, groundY, onScream, onFar = () => {}, bloqueado = () => false }){   // bloqueado: hay una Cacería (caceria.js)
  const R = (a, b) => a + Math.random() * (b - a), sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---------- modelo (frente = +z) ----------
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const mats = [], mat = (o, op = 1) => { const m = new THREE.MeshBasicMaterial({ transparent: true, ...o }); m.userData.op = op; mats.push(m); return m; };
  const telaM = mat({ vertexColors: true }), pielM = mat({ color: 0xa9b3b4 }), negroM = mat({ color: 0x020203 }), peloM = mat({ color: 0x07080a, side: THREE.DoubleSide, forceSinglePass: true });
  const veloM = mat({ color: 0xb9c8d2, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }, .2);
  // tela con pliegues: más oscura en el fondo de cada pliegue, sucia abajo y con el ruedo deshilachado que se desvanece
  const tela = (perfil, seg, pliegue, fade) => {
    const P = [], C = [], I = [], n = perfil.length;
    for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++){
      const a = j / seg * Math.PI * 2, [r, y] = perfil[i], q = i / (n - 1), w = Math.sin(a * 9) * .6 + Math.sin(a * 14 + 1.7) * .4, rr = r * (1 + pliegue * w * q);
      const ruedo = i === n - 1 ? .07 * Math.sin(a * 23) + .05 * Math.sin(a * 11 + 2) : 0, l = (.62 + .16 * w * (.3 + q)) * (1 - .38 * q * q);
      P.push(Math.sin(a) * rr, y + ruedo, Math.cos(a) * rr * .86); C.push(l * .93, l * .99, l * 1.04, fade ? 1 - sstep(.72, 1, q) : 1);
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++){ const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); geo.setIndex(I); return geo;
  };
  const add = (p, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  add(cuerpo, tela([[.07, 1.43], [.19, 1.37], [.185, 1.2], [.14, 1.04], [.19, .9], [.25, .68], [.32, .42], [.4, .18], [.46, .02]], 44, .13, true), telaM);
  add(cuerpo, new THREE.CylinderGeometry(.045, .055, .14, 8), pielM, 0, 1.46, 0);
  const cabeza = new THREE.Group(); cabeza.position.set(0, 1.5, 0); cuerpo.add(cabeza);
  const bola = new THREE.SphereGeometry(1, 14, 11);
  add(cabeza, bola, pielM, 0, .11, .012, .088, .125, .1);
  for (const s of [-1, 1]){
    add(cabeza, bola, negroM, s * .036, .125, .094, .023, .028, .02);                    // cuencas vacías
    add(cabeza, bola, negroM, s * .038, .07, .097, .0055, .05, .012);                    // lágrimas negras
  }
  add(cabeza, bola, negroM, 0, .035, .09, .02, .04, .018);                                // boca desencajada
  // pelo largo mojado: casco abierto adelante + mechones que caen hasta la cintura
  add(cabeza, new THREE.SphereGeometry(1, 16, 10, Math.PI * .5 + .62, Math.PI * 2 - 1.24, 0, Math.PI * .62), peloM, 0, .125, -.008, .108, .13, .122);
  for (let k = 0; k < 17; k++){
    const a = .62 + (Math.PI * 2 - 1.24) * k / 16, l = .5 + .14 * Math.sin(k * 5.1), x = Math.sin(a) * .098, z = Math.cos(a) * .1 - .01;
    const m = add(cabeza, new THREE.CylinderGeometry(.027, .006, l, 5), peloM, x * 1.22, .13 - l / 2, z * 1.25); m.rotation.set(-z * 1.1, 0, x * 1.1);
  }
  for (const [x, l, rz] of [[-.062, .3, .1], [-.04, .36, -.04], [.014, .27, .05], [.05, .38, .02], [.07, .3, -.08]]){ const m = add(cabeza, new THREE.CylinderGeometry(.013, .003, l, 4), peloM, x, .225 - l / 2, .118); m.rotation.set(-.06, 0, rz); }   // mechones sobre la cara
  add(cabeza, tela([[.02, .268], [.1, .24], [.135, .13], [.2, -.1], [.27, -.5], [.33, -.85]], 30, .1, false), veloM, 0, 0, -.045);   // velo
  // brazos con hombro y codo: tapándose la cara ↔ caídos
  const brazos = [-1, 1].map(s => {
    const h = new THREE.Group(), c = new THREE.Group(); h.position.set(s * .17, 1.34, .02); c.position.y = -.25; h.add(c); cuerpo.add(h);
    add(h, new THREE.CylinderGeometry(.052, .06, .27, 8), mangaM(), 0, -.125, 0); add(c, new THREE.CylinderGeometry(.05, .085, .24, 9, 1, true), mangaM(), 0, -.11, 0);
    add(c, new THREE.CylinderGeometry(.022, .018, .14, 6), pielM, 0, -.26, 0); const mano = add(c, bola, pielM, 0, -.35, 0, .03, .045, .014);
    for (let k = 0; k < 4; k++) add(c, new THREE.CylinderGeometry(.0065, .004, .1, 4), pielM, (k - 1.5) * .014, -.425, 0);
    return { s, h, c, mano };
  });
  function mangaM(){ return mangaM.m || (mangaM.m = mat({ color: 0x8d979c, side: THREE.DoubleSide, forceSinglePass: true })); }
  // resplandor frío: se adivina entre la maleza y la neblina (no se usa una luz real para no encarecer los materiales)
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  { const c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(190,215,235,1)'); gr.addColorStop(.35, 'rgba(130,165,195,.4)'); gr.addColorStop(1, 'rgba(90,120,150,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
  const auraM = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); auraM.userData.op = .3; mats.push(auraM);
  const aura = new THREE.Sprite(auraM); aura.scale.set(2.3, 3.3, 1); aura.position.y = 1; g.add(aura);
  g.visible = false; scene.add(g);

  const pose = k => {   // 0 = cara entre las manos · 1 = brazos caídos, te mira
    for (const b of brazos){ b.h.rotation.set(-.85 + .8 * k, 0, b.s * .1 * k); b.c.rotation.set((-2.3) * (1 - k) - .12 * k, 0, -b.s * .4 * (1 - k)); }
  };

  // ---------- pantalla del screamer ----------
  const IMG = new URL('../../assets/llorona.jpg', import.meta.url).href;
  let pant = null, cara = null;
  const preparar = () => {   // se baja recién cuando puede hacer falta
    if (pant) return;
    pant = document.createElement('div'); pant.style.cssText = 'position:fixed;inset:0;z-index:47;background:#000;overflow:hidden;display:none;pointer-events:none';
    cara = document.createElement('div'); cara.style.cssText = `position:absolute;inset:-4%;background:#000 url("${IMG}") 72% 55%/cover no-repeat;transform-origin:66% 56%`;
    pant.appendChild(cara); document.body.appendChild(pant);
    const im = new Image(); im.src = IMG; preparar.im = im;
  };
  let gritoT = 0;
  const DUR = 1.5;
  const animarGrito = dt => {   // se te viene encima temblando (sin parpadeos de luz)
    if (gritoT <= 0) return;
    gritoT -= dt;
    if (gritoT <= 0){ pant.style.display = 'none'; return; }
    const q = 1 - gritoT / DUR, z = 1 + .55 * (1 - Math.pow(1 - Math.min(1, q * 2.6), 3)) + .25 * q, tb = 1.5 * (1 - q * .6);
    cara.style.transform = `translate(${R(-tb, tb).toFixed(2)}%,${R(-tb, tb).toFixed(2)}%) scale(${z.toFixed(3)}) rotate(${R(-1.2, 1.2).toFixed(2)}deg)`;
    pant.style.opacity = q > .8 ? ((1 - q) / .2).toFixed(2) : '1';
  };

  // ---------- estado compartido: lo decide el director (monte_net.js) y lo copian todos ----------
  // on · x, z: dónde está · ry: para dónde mira · gira: 0 de espaldas → 1 mirándote · cry: llora · sus: suspenso · vic: a quién marcó · yendo: se desvanece
  const S = { on: false, x: 0, z: 0, ry: 0, gira: 0, cry: 1, sus: 0, vic: '', yendo: false };
  const st = { on: false, d: 999, az: 0, cry: 0, sus: 0 };   // lo lee monte_audio.js (desde donde estás vos)
  let t = 0, espera = 5, vis = 0, sus = 0, marcado = 0, yendoT = 0, sendT = 0, rxT = 0, ryV = 0, giraV = 0, nueva = true;
  const lugar = pl => {   // cerca de alguien, adentro del Monte, sin pisar troncos ni el arroyo
    for (let k = 0; k < 60; k++){
      const a = R(0, Math.PI * 2), d = R(17, 26), x = pl.x + Math.sin(a) * d, z = pl.z + Math.cos(a) * d;
      if (enMonte(x, z) && (k > 40 || hondo(x, z) > 3) && libre(x, z)) return [x, z];
    }
    return null;
  };
  const f2 = v => Math.round(v * 100) / 100;
  const emitir = () => { sendT = .2; net.send('ll', { o: S.on ? 1 : 0, x: f2(S.x), z: f2(S.z), r: f2(S.ry), g: f2(S.gira), c: S.cry ? 1 : 0, s: f2(S.sus), v: S.vic, y: S.yendo ? 1 : 0 }); };
  const fin = e => { S.on = false; S.vic = ''; S.yendo = false; S.cry = 1; S.sus = S.gira = 0; sus = marcado = yendoT = 0; espera = e; emitir(); };
  // ---- cerebro: solo en la compu del director ----
  const apto = q => q.foot && enMonte(q.x, q.z) && (q.y - groundY(q.x, q.z)) < 12;
  function cerebro(dt, P, hora){
    const hay = horaLlorona(hora), E = hay ? P.filter(apto) : [];
    if (!S.on){
      if (!E.length){ if (!hay) espera = Math.min(espera, 5); return; }
      if ((espera -= dt) > 0) return;
      const q = E[Math.floor(Math.random() * E.length)], p = lugar(q); if (!p){ espera = 1; return; }
      Object.assign(S, { on: true, x: p[0], z: p[1], ry: Math.atan2(p[0] - q.x, p[1] - q.z) + R(-.5, .5), gira: 0, cry: 1, sus: 0, vic: '', yendo: false });
      sus = marcado = yendoT = 0; nueva = true; emitir(); return;
    }
    let pl = null, d = 1e9;   // le presta atención al más cercano (o al que ya marcó)
    for (const q of E){ const dd = Math.hypot(q.x - S.x, q.z - S.z); if (S.vic ? q.id === S.vic : dd < d){ pl = q; d = dd; } }
    if (!pl || d > D_LEJOS) S.yendo = true;                                       // amaneció, se fueron todos o se alejaron mucho
    if (S.yendo){ S.cry = 0; S.sus = 0; if ((yendoT += dt) > 1.6){ fin(6); return; } }
    else {
      if (marcado || d < D_GRITO){ if (!S.vic) S.vic = pl.id; marcado += dt; }   // ya te vio: no hay vuelta atrás, salvo correr
      const cerca = marcado > 0 || d < D_CALLA;
      sus = cerca ? Math.min(T_GRITO, sus + dt) : Math.max(0, sus - dt * 1.5);
      S.cry = cerca || sus > T_QUIETA ? 0 : 1; S.sus = cerca ? sus / T_GRITO : 0; S.gira = sstep(T_QUIETA, T_GIRO, sus);
      if (marcado && d > D_ESCAPE) S.yendo = true;
      else if (marcado >= T_MIN && sus >= T_GRITO){
        const n = d || 1, o = { v: S.vic, kx: f2((pl.x - S.x) / n), kz: f2((pl.z - S.z) / n), x: f2(S.x), z: f2(S.z) };
        fin(R(35, 55)); net.send('llg', o); grito(o); return;
      }
      if (S.gira > 0){ let a = Math.atan2(pl.x - S.x, pl.z - S.z) - S.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); S.ry += a * (1 - Math.exp(-3.2 * S.gira * dt)); }
    }
    if ((sendT -= dt) <= 0) emitir();
  }
  // ---- lo que llega de la red ----
  net.on('ll', (e, id) => {
    if (!net.acepta(id)) return;
    rxT = 0;
    if (e.o && (!S.on || Math.hypot(e.x - S.x, e.z - S.z) > 3)) nueva = true;
    Object.assign(S, { on: !!e.o, x: +e.x || 0, z: +e.z || 0, ry: +e.r || 0, gira: +e.g || 0, cry: e.c ? 1 : 0, sus: +e.s || 0, vic: String(e.v || ''), yendo: !!e.y });
    if (!S.on){ sus = marcado = yendoT = 0; espera = Math.max(espera, 30); } else { marcado = S.vic ? Math.max(marcado, T_MIN) : 0; sus = S.sus * T_GRITO; }   // por si me toca ser director
  });
  net.on('llg', (e, id) => { if (net.acepta(id)) grito(e); });
  // el grito: al marcado le sale el screamer y le saca vida; los demás lo escuchan desde donde están
  function grito(o){
    if (o.v === net.myId()){
      preparar(); gritoT = DUR; pant.style.opacity = '1'; pant.style.display = 'block'; animarGrito(1e-3);
      onScream(+o.kx || 0, +o.kz || 0);
    } else onFar(+o.x || 0, +o.z || 0);
  }
  function hide(){ g.visible = false; vis = 0; st.on = false; st.cry = st.sus = 0; if (gritoT > 0){ gritoT = 0; pant.style.display = 'none'; } }

  // ---------- por cuadro (en todas las compus) ----------
  // me: { x, y, z } donde estás vos · hora del día
  function update(dt, me, hora){
    t += dt; animarGrito(dt);
    if (net.director() && !bloqueado()) cerebro(dt, net.players(), hora);
    else if (S.on && (rxT += dt) > 3){ S.on = false; S.vic = ''; S.yendo = false; espera = 6; }   // el director se fue sin avisar
    if (S.on && horaLlorona(hora)) preparar();
    const quiere = S.on && !S.yendo ? 1 : 0;
    if (S.on && nueva){ nueva = false; vis = 0; ryV = S.ry; giraV = S.gira; g.position.set(S.x, groundY(S.x, S.z), S.z); }
    vis += (quiere - vis) * (1 - Math.exp(-(quiere ? 1.1 : 3) * dt));
    if (!S.on && vis < .03){ vis = 0; g.visible = false; st.on = false; st.cry = st.sus = 0; st.d = 999; return; }
    const dx = me.x - S.x, dz = me.z - S.z, d = Math.hypot(dx, dz);
    st.on = true; st.d = d; st.az = Math.atan2(-dx, -dz); st.cry = quiere ? S.cry : 0;
    st.sus = quiere && (S.vic === net.myId() || (!S.vic && d < D_CALLA + 2)) ? S.sus : 0;   // el corazón te late a vos si te está por agarrar
    let a = S.ry - ryV; a = Math.atan2(Math.sin(a), Math.cos(a)); ryV += a * (1 - Math.exp(-8 * dt)); giraV += (S.gira - giraV) * (1 - Math.exp(-6 * dt));
    g.rotation.y = ryV;
    const k = giraV * giraV * (3 - 2 * giraV), sollozo = (1 - k) * Math.max(0, Math.sin(t * 7.5)) * Math.max(0, Math.sin(t * 1.3));
    pose(k);
    cabeza.rotation.set(.5 * (1 - k) + .05 * sollozo, 0, .42 * k);   // gacha llorando → ladeada mirándote
    cuerpo.position.y = .05 + .035 * Math.sin(t * 1.1) + .015 * sollozo; cuerpo.rotation.set(.1 * (1 - k) + .03 * sollozo, 0, .03 * Math.sin(t * .8));
    for (const m of mats) m.opacity = m.userData.op * vis;
    g.visible = true;
  }
  pose(0);
  return { update, hide, state: st, shared: S, g, brazos, cabeza, pose };
}
