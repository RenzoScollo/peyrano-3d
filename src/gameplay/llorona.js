// Easter egg: La Llorona. Entre las 3:33 y las 5:00, si andás a pie por el Monte de Eucaliptus, aparece cerca tuyo, de espaldas y llorando
// con la cara entre las manos. El llanto viene de donde está ella (monte_audio.js). Si te acercás se calla, baja las manos y se da vuelta;
// si seguís, se queda mirándote unos segundos y recién ahí screamer y 50 de vida menos (te salvás solo si salís corriendo). Después desaparece y al rato vuelve a llorar en otro lado.
export const LLORONA_H0 = 3 + 33 / 60, LLORONA_H1 = 5;
export const horaLlorona = h => h >= LLORONA_H0 && h < LLORONA_H1;
const D_CALLA = 9, D_GRITO = 4.2, D_LEJOS = 48, D_ESCAPE = 26;
// suspenso (segundos): quieta de espaldas → se da vuelta despacio → te mira fijo → grito. Desde que entrás a D_GRITO pasan al menos T_MIN
const T_QUIETA = 1.3, T_GIRO = 3.9, T_GRITO = 5.2, T_MIN = 2.6;

export function createLlorona({ THREE, scene, enMonte, hondo, libre, groundY, onScream }){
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

  // ---------- por cuadro ----------
  const st = { on: false, d: 999, az: 0, cry: 0, sus: 0 };   // lo lee monte_audio.js
  let t = 0, espera = 5, vis = 0, gira = 0, yendose = false, sus = 0, marcado = 0;
  const lugar = pl => {   // cerca tuyo, adentro del Monte, sin pisar troncos ni el arroyo
    for (let k = 0; k < 60; k++){
      const a = R(0, Math.PI * 2), d = R(17, 26), x = pl.x + Math.sin(a) * d, z = pl.z + Math.cos(a) * d;
      if (enMonte(x, z) && (k > 40 || hondo(x, z) > 3) && libre(x, z)) return [x, z];
    }
    return null;
  };
  const quitar = e => { st.on = false; st.cry = st.sus = 0; st.d = 999; sus = marcado = 0; g.visible = false; vis = gira = 0; yendose = false; espera = e; };
  function hide(){ if (st.on) quitar(6); if (gritoT > 0){ gritoT = 0; pant.style.display = 'none'; } }
  // aPie: caminando (no en vehículo, volando ni desmayado)
  function update(dt, pl, hora, aPie){
    t += dt; animarGrito(dt);
    const activa = horaLlorona(hora) && aPie && enMonte(pl.x, pl.z) && (pl.y - groundY(pl.x, pl.z)) < 12;
    if (!st.on){
      if (!activa){ if (!horaLlorona(hora)) espera = Math.min(espera, 5); return; }
      preparar();
      if ((espera -= dt) > 0) return;
      const p = lugar(pl); if (!p){ espera = 1; return; }
      g.position.set(p[0], groundY(p[0], p[1]), p[1]); g.rotation.y = Math.atan2(p[0] - pl.x, p[1] - pl.z) + R(-.5, .5);
      st.on = true; vis = gira = 0; yendose = false;
    }
    const dx = pl.x - g.position.x, dz = pl.z - g.position.z, d = Math.hypot(dx, dz);
    st.d = d; st.az = Math.atan2(-dx, -dz);
    if (!activa || d > D_LEJOS) yendose = true;                     // amaneció, te fuiste del Monte o te alejaste mucho
    vis += ((yendose ? 0 : 1) - vis) * (1 - Math.exp(-(yendose ? 3 : 1.1) * dt));
    if (yendose){ st.cry = st.sus = 0; if (vis < .03){ quitar(6); return; } }
    else {
      if (marcado || d < D_GRITO) marcado += dt;                      // ya te vio: no hay vuelta atrás, salvo correr
      const cerca = marcado > 0 || d < D_CALLA;
      sus = cerca ? Math.min(T_GRITO, sus + dt) : Math.max(0, sus - dt * 1.5);
      st.cry = cerca || sus > T_QUIETA ? 0 : 1; st.sus = cerca ? sus / T_GRITO : 0; gira = sstep(T_QUIETA, T_GIRO, sus);
      if (marcado && d > D_ESCAPE) yendose = true;
      else if (marcado >= T_MIN && sus >= T_GRITO){
        const n = d || 1; quitar(R(35, 55));
        gritoT = DUR; pant.style.opacity = '1'; pant.style.display = 'block'; animarGrito(1e-3);
        onScream(dx / n, dz / n); return;
      }
    }
    if (gira > 0){ let a = Math.atan2(dx, dz) - g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); g.rotation.y += a * (1 - Math.exp(-3.2 * gira * dt)); }
    const k = gira * gira * (3 - 2 * gira), sollozo = (1 - k) * Math.max(0, Math.sin(t * 7.5)) * Math.max(0, Math.sin(t * 1.3));
    pose(k);
    cabeza.rotation.set(.5 * (1 - k) + .05 * sollozo, 0, .42 * k);   // gacha llorando → ladeada mirándote
    cuerpo.position.y = .05 + .035 * Math.sin(t * 1.1) + .015 * sollozo; cuerpo.rotation.set(.1 * (1 - k) + .03 * sollozo, 0, .03 * Math.sin(t * .8));
    for (const m of mats) m.opacity = m.userData.op * vis;
    g.visible = true;
  }
  pose(0);
  return { update, hide, state: st, g, brazos, cabeza, pose };
}
