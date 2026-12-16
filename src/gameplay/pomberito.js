// El Pomberito (Pombero, Karai Pyhare: "el señor de la noche"), el duende del monte de la leyenda guaraní del Litoral.
// Petiso y peludo, con los brazos tan largos que casi tocan el piso, manos enormes sin pulgar, piernas cortas con los pies al revés
// (sus huellas apuntan para el otro lado: parece que se fue para donde vino) y un sombrero de paja aludo. Pita un charuto.
// Anda de noche sin hacer ruido, imita a los pájaros y silba: si lo escuchás cerca es porque está lejos, y si lo escuchás lejos es porque está cerca.
// Cómo pasa (muy de vez en cuando, de noche, a pie y bien adentro del Monte; nunca en la hora de La Llorona):
//  1) Silba: se te va acercando por atrás. Los silbidos se oyen cada vez más bajitos, con eco y apagados... porque está cada vez más cerca.
//     A veces imita un pájaro que de noche no tendría que cantar. Va dejando huellas al revés. Dos veces lo ves pasar corriendo entre
//     los arbustos, adelante tuyo, y se vuelve a perder.
//  2) Aparece: agachado atrás tuyo, con los ojitos brillando bajo el sombrero y la brasa del charuto. Se ríe bajito.
//  3) Si lo mirás (o si tardás mucho en darte vuelta): screamer con su cara y un chiflido ensordecedor, y te hace perder: cuando se va la
//     cara estás en otro lado del Monte. Si te alejás corriendo cuando aparece, te deja tranquilo.
// En una sala es el mismo para todos (monte_net.js): todos lo ven, ven sus huellas y lo escuchan, cada uno desde donde está (y al revés).
import { semilla } from './monte_net.js';
import { horaLlorona } from './llorona.js';

// ---------- piezas que también usa la Cacería (caceria.js) ----------
// buildPombero: el modelo (frente = +z, ~1,1 m con sombrero) y pose(t, dt, modo, vis): modo 'quieto' | 'corre' | 'camina'
export function buildPombero(THREE){
  const hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const mats = [], mat = (o, op = 1) => { const m = new THREE.MeshBasicMaterial({ transparent: true, ...o }); m.userData.op = op; mats.push(m); return m; };
  const peloM = mat({ vertexColors: true }), pielM = mat({ color: 0x3b2a1f }), pajaM = mat({ vertexColors: true, side: THREE.DoubleSide }), unaM = mat({ color: 0x1a120c });
  const ojoM = mat({ color: 0xffcf5a, fog: false }), brasaM = mat({ color: 0xff5a14, fog: false });
  // pelo: esfera con mechones (la punta depende del lugar, así no se abren rajas entre caras)
  const peludo = (rx, ry, rz, largo = .22) => {
    const geo = new THREE.IcosahedronGeometry(1, 3), p = geo.attributes.position, C = [];
    for (let i = 0; i < p.count; i++){
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + largo * Math.pow(hs(Math.round(x * 40), Math.round(y * 40), Math.round(z * 40)), 3), l = .1 + .08 * hs(x * 9, y * 9, z * 9);
      p.setXYZ(i, x * rx * k, y * ry * k, z * rz * k); C.push(l * 1.15, l * .9, l * .7);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return geo;
  };
  const add = (p, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; };
  const torso = add(cuerpo, peludo(.25, .3, .22), peloM, 0, .64, 0); torso.rotation.x = .35;   // jorobado
  add(cuerpo, peludo(.2, .14, .18, .3), peloM, 0, .42, -.02);                                  // panza / cadera
  const cabeza = new THREE.Group(); cabeza.position.set(0, .96, .12); cuerpo.add(cabeza);
  const bola = new THREE.SphereGeometry(1, 10, 8);
  add(cabeza, peludo(.16, .15, .15, .35), peloM, 0, 0, 0);
  add(cabeza, bola, pielM, 0, -.02, .12, .075, .07, .05);                                      // cara
  add(cabeza, bola, pielM, 0, -.01, .17, .03, .035, .04);                                      // narigón
  const ojos = [-1, 1].map(s => add(cabeza, bola, ojoM, s * .04, .025, .158, .014, .011, .01));
  const charuto = add(cabeza, new THREE.CylinderGeometry(.009, .011, .11, 6).rotateX(Math.PI / 2), mat({ color: 0x5a3b22 }), .03, -.06, .2);
  const brasa = add(cabeza, bola, brasaM, .03, -.06, .257, .012, .012, .012);
  // sombrero de paja aludo, con el ala deshilachada y medio vencida
  const sombrero = new THREE.Group(); sombrero.position.set(0, .1, -.01); sombrero.rotation.set(-.12, 0, .1); cabeza.add(sombrero);
  { const paja = (geo, k = 0) => { const p = geo.attributes.position, C = []; for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z);
      if (r > .3){ const f = 1 + .07 * hs(Math.round(a * 30), 1, k); p.setX(i, x * f); p.setZ(i, z * f); p.setY(i, p.getY(i) - (r - .3) * .35 * (1 + .6 * Math.sin(a * 2 + 1))); }
      const l = .36 + .12 * hs(Math.round(a * 60), Math.round(r * 20), k); C.push(l * 1.25, l * 1.05, l * .6); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return geo; };
    add(sombrero, paja(new THREE.CylinderGeometry(.46, .46, .02, 40, 1, false), 1), pajaM, 0, 0, 0);
    add(sombrero, paja(new THREE.CylinderGeometry(.12, .16, .15, 16, 1, false), 2), pajaM, 0, .08, 0);
    add(sombrero, new THREE.CylinderGeometry(.162, .162, .03, 16, 1, true), mat({ color: 0x2a1d14, side: THREE.DoubleSide }), 0, .02, 0); }
  // brazos largos y peludos, manos enormes de cuatro dedos (sin pulgar)
  const brazos = [-1, 1].map(s => {
    const h = new THREE.Group(), c = new THREE.Group(); h.position.set(s * .24, .8, .06); c.position.y = -.32; h.add(c); cuerpo.add(h);
    add(h, peludo(.06, .18, .06, .35), peloM, 0, -.16, 0); add(c, peludo(.05, .17, .05, .3), peloM, 0, -.15, 0);
    const mano = new THREE.Group(); mano.position.y = -.3; c.add(mano);
    add(mano, bola, pielM, 0, -.02, 0, .075, .085, .04);
    const dedos = []; for (let k = 0; k < 4; k++){ const d = new THREE.Group(); d.position.set((k - 1.5) * .034, -.08, 0); mano.add(d); add(d, new THREE.CylinderGeometry(.012, .008, .14, 5), pielM, 0, -.07, 0); add(d, bola, unaM, 0, -.145, .004, .009, .014, .008); dedos.push(d); }
    return { s, h, c, mano, dedos };
  });
  // piernas cortas y los pies al revés (los dedos para atrás)
  for (const s of [-1, 1]){
    add(cuerpo, peludo(.065, .15, .065, .3), peloM, s * .11, .22, 0);
    add(cuerpo, bola, pielM, s * .11, .035, -.07, .06, .035, .12);
    for (let k = 0; k < 4; k++) add(cuerpo, bola, pielM, s * .11 + (k - 1.5) * .022, .025, -.185, .012, .012, .02);
  }
  g.visible = false;

  let t = 0;
  function pose(dt, modo = 'quieto', vis = 1){
    t += dt;
    if (modo === 'corre'){   // corriendo agachado, a los saltitos, con los brazos largos para atrás
      cuerpo.rotation.set(.32, 0, .06 * Math.sin(t * 22)); cuerpo.position.y = .03 + .08 * Math.abs(Math.sin(t * 11));
      cabeza.rotation.set(-.25, 0, 0);
      for (const b of brazos){ b.h.rotation.set(.45 + .75 * Math.sin(t * 11 + (b.s > 0 ? Math.PI : 0)), 0, b.s * .2); b.c.rotation.set(-.3, 0, 0); }
    } else if (modo === 'camina'){   // agachado, a pasitos, hamacándose
      cuerpo.rotation.set(.26, 0, .08 * Math.sin(t * 9)); cuerpo.position.y = -.02 + .04 * Math.abs(Math.sin(t * 4.5));
      cabeza.rotation.set(.05, .2 * Math.sin(t * .6), .1);
      for (const b of brazos){ b.h.rotation.set(.1 + .35 * Math.sin(t * 4.5 + (b.s > 0 ? Math.PI : 0)), 0, b.s * .16); b.c.rotation.set(-.25, 0, 0); }
    } else {
      cuerpo.rotation.set(.18 + .04 * Math.sin(t * 1.3), 0, .05 * Math.sin(t * .9)); cuerpo.position.y = -.04 + .02 * Math.sin(t * 2.1);
      cabeza.rotation.set(.1 + .05 * Math.sin(t * .7), .25 * Math.sin(t * .37), .22 + .05 * Math.sin(t * 1.1));
      for (const b of brazos){ b.h.rotation.set(-.15 + .06 * Math.sin(t * 1.7 + b.s), 0, b.s * .14); b.c.rotation.set(-.25 + .08 * Math.sin(t * 1.3 + b.s * 2), 0, 0); }
    }
    for (const b of brazos){ b.dedos.forEach((d, k) => d.rotation.x = -.2 - .35 * Math.max(0, Math.sin(t * 6 + k * 1.3 + b.s))); }
    const pita = .5 + .5 * Math.max(0, Math.sin(t * .8)); brasa.scale.setScalar(.01 + .007 * pita); brasaM.color.setRGB(1, .25 + .25 * pita, .05);
    const parpa = (t % 3.7) < .12 ? .1 : 1; for (const o of ojos) o.scale.y = .011 * parpa;
    for (const m of mats) m.opacity = m.userData.op * vis;
  }
  return { g, cuerpo, cabeza, brazos, ojos, brasa, brasaM, mats, pose };
}

// huellas al revés: pisar(x, z, rumbo) deja una (los dedos apuntan para el otro lado del rumbo); update(dt) las va borrando
export function createHuellas(THREE, scene, groundY, n = 40){
  const huellaTex = (() => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#ffffff';
    c.beginPath(); c.ellipse(32, 98, 15, 22, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(33, 58, 17, 24, 0, 0, Math.PI * 2); c.fill();
    for (const [x, y, r] of [[14, 26, 7], [26, 18, 7], [39, 18, 7], [51, 26, 6]]){ c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    return new THREE.CanvasTexture(cv);
  })();
  const huellaGeo = new THREE.PlaneGeometry(.17, .34).rotateX(-Math.PI / 2), huellas = [];
  for (let i = 0; i < n; i++){
    const m = new THREE.Mesh(huellaGeo, new THREE.MeshBasicMaterial({ color: 0x140e09, alphaMap: huellaTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.visible = false; m.renderOrder = 1; scene.add(m); huellas.push({ m, t: 0 });
  }
  let hIdx = 0, hLado = 1;
  const pisar = (x, z, rumbo) => {   // rumbo: para dónde camina; los dedos apuntan para el otro lado
    const h = huellas[hIdx++ % huellas.length], px = Math.cos(rumbo) * .09 * hLado, pz = -Math.sin(rumbo) * .09 * hLado; hLado = -hLado;
    h.m.position.set(x + px, groundY(x + px, z + pz) + .03, z + pz); h.m.rotation.y = rumbo; h.t = 75; h.m.visible = true;
  };

  function update(dt){ for (const h of huellas) if (h.t > 0){ h.t -= dt; h.m.material.opacity = Math.min(1, h.t / 20) * .85; if (h.t <= 0) h.m.visible = false; } }
  function clear(){ for (const h of huellas){ h.t = 0; h.m.visible = false; } }
  return { huellas, pisar, update, clear };
}

// screamer con la cara del Pomberito: show() y anim(dt) en cada cuadro; prep() baja la foto antes de que haga falta
export function createScreamer(){
  const R = (a, b) => a + Math.random() * (b - a);
  const IMG = new URL('../../assets/pomberito.webp', import.meta.url).href;
  let pant = null, cara = null, gritoT = 0;
  const DUR = 1.9;
  const preparar = () => {   // la foto se baja recién cuando puede hacer falta
    if (pant) return;
    pant = document.createElement('div'); pant.style.cssText = 'position:fixed;inset:0;z-index:47;background:#000;overflow:hidden;display:none;pointer-events:none';
    cara = document.createElement('div'); cara.style.cssText = `position:absolute;inset:-4%;background:#000 url("${IMG}") 55% 42%/cover no-repeat;transform-origin:56% 46%`;
    pant.appendChild(cara); document.body.appendChild(pant);
    const im = new Image(); im.src = IMG; preparar.im = im;
  };
  const screamer = () => {
    if (window.__screamersOff){ gritoT = 0; if (pant) pant.style.display = 'none'; return; }
    preparar(); gritoT = DUR; pant.style.opacity = '1'; pant.style.display = 'block'; animarGrito(1e-3);
  };
  const animarGrito = dt => {   // se te viene encima temblando; al final se apaga y ya estás en otro lado
    if (gritoT <= 0) return;
    gritoT -= dt;
    if (gritoT <= 0){ pant.style.display = 'none'; return; }
    const q = 1 - gritoT / DUR, z = 1 + .6 * (1 - Math.pow(1 - Math.min(1, q * 3), 3)) + .2 * q, tb = 1.8 * (1 - q * .5);
    cara.style.transform = `translate(${R(-tb, tb).toFixed(2)}%,${R(-tb, tb).toFixed(2)}%) scale(${z.toFixed(3)}) rotate(${R(-1.5, 1.5).toFixed(2)}deg)`;
    pant.style.opacity = q > .72 ? ((1 - q) / .28).toFixed(2) : '1';
  };

  return { show: screamer, anim: animarGrito, prep: preparar, get on(){ return gritoT > 0; } };
}

export function createPomberito({ THREE, scene, net, enMonte, hondo, libre, groundY, onSonido = () => {}, onPerder = () => {}, bloqueado = () => false }){   // bloqueado: hay una Cacería (caceria.js)
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

  const P0 = buildPombero(THREE), { g, cuerpo, cabeza, brazos, ojos, brasa, brasaM, mats } = P0; scene.add(g);
  const H = createHuellas(THREE, scene, groundY), huellas = H.huellas, pisar = H.pisar;
  let hx = null, hz = 0;   // dónde dejó la última huella
  const SC = createScreamer(), screamer = SC.show, animarGrito = SC.anim, preparar = SC.prep;
  // ---------- estado compartido ----------
  // fase 0: no está · 1: silba y se acerca sin que lo veas · 2: aparece atrás de vic
  const S = { on: false, fase: 0, x: 0, z: 0, ry: 0, vic: '', corre: 0 };   // corre: lo ves pasar corriendo entre los arbustos
  let corT = 0, corDir = 0, vistN = 0, cool = R(150, 270), chkT = 20, fT = 0, silT = 0, aveT = 0, aveN = 0, risT = 0, sendT = 0, rxT = 0, visto = false, mirado = 0, avisado = false;
  let vx = 0, vz = 0, vry = 0, vis = 0, t = 0, nuevo = true;
  const f2 = v => Math.round(v * 100) / 100;
  const emitir = () => { sendT = .25; net.send('pbe', { o: S.on ? 1 : 0, f: S.fase, x: f2(S.x), z: f2(S.z), r: f2(S.ry), v: S.vic, c: S.corre }); };
  const sonar = (e, a) => { const o = { e, x: f2(S.x), z: f2(S.z), s: semilla(), ...(a ? { a } : {}) }; net.send('pb', o); onSonido('pb', o); };
  const fin = c => { S.on = false; S.fase = 0; S.vic = ''; S.corre = 0; cool = c; emitir(); };
  const apto = q => q.foot && enMonte(q.x, q.z) && hondo(q.x, q.z) > 14 && q.y - groundY(q.x, q.z) < 6;
  const lugar = (q, d0, d1, minH) => {
    for (let k = 0; k < 40; k++){ const a = R(0, Math.PI * 2), d = R(d0, d1), x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; if (enMonte(x, z) && hondo(x, z) > minH && libre(x, z)) return [x, z]; }
    return null;
  };
  function trampa(q){
    const p = lugar(q, 70, 140, 18), o = { v: q.id, px: f2(S.x), pz: f2(S.z), s: semilla(), ...(p ? { x: f2(p[0]), z: f2(p[1]) } : {}), r: f2(R(-Math.PI, Math.PI)) };
    fin(R(300, 540)); net.send('pbt', o); aplicarTrampa(o);
  }
  function aplicarTrampa(o){
    S.on = false; S.fase = 0; S.corre = 0;
    const yo = o.v === net.myId();
    if (!yo || !window.__screamersOff) onSonido('pb', { e: 'trampa', x: +o.px || 0, z: +o.pz || 0, s: o.s | 0, yo });
    if (!yo) return;
    if (!window.__screamersOff) screamer();
    setTimeout(() => onPerder(o.x != null ? +o.x : null, o.z != null ? +o.z : null, +o.r || 0), 900);   // te mueve mientras tenés la cara encima
  }
  // ---- cerebro: solo en la compu del director ----
  function cerebro(dt, P, nf, hora, lloOn){
    const noche = nf > .75 && !horaLlorona(hora) && !lloOn;
    if (!S.on){
      cool -= dt; if (!noche || cool > 0 || (chkT -= dt) > 0) return;
      chkT = 20;
      const E = P.filter(apto); if (!E.length || Math.random() > .3) return;
      const q = pick(E), p = lugar(q, 50, 65, 6); if (!p) return;
      Object.assign(S, { on: true, fase: 1, x: p[0], z: p[1], ry: Math.atan2(q.x - p[0], q.z - p[1]), vic: q.id });
      fT = 0; silT = 1.5; aveN = Math.random() < .7 ? 1 : 2; aveT = R(7, 14); visto = false; vistN = 0; S.corre = 0; emitir(); return;
    }
    const q = P.find(p => p.id === S.vic);
    if (!q || !noche || !q.foot || !enMonte(q.x, q.z)){ fin(R(200, 360)); return; }   // se subió a algo, salió del Monte o se hizo de día
    fT += dt;
    const dq = Math.hypot(q.x - S.x, q.z - S.z);
    if (S.fase === 1 && S.corre){   // pasa corriendo de costado, adelante de vos, y se vuelve a esconder
      const nx = S.x + Math.sin(corDir) * 7.5 * dt, nz = S.z + Math.cos(corDir) * 7.5 * dt;
      if (enMonte(nx, nz)){ S.x = nx; S.z = nz; } S.ry = corDir;
      if ((corT -= dt) <= 0){ S.corre = 0; emitir(); }
    } else if (S.fase === 1 && vistN < 2 && fT > (vistN ? 17 : 8)){
      vistN++;
      for (let k = 0; k < 30; k++){
        const a = q.fw + R(-.6, .6), d = R(13, 20), px = q.x + Math.sin(a) * d, pz = q.z + Math.cos(a) * d, dir = a + (Math.random() < .5 ? 1 : -1) * Math.PI / 2;
        const sx = px - Math.sin(dir) * 5.2, sz = pz - Math.cos(dir) * 5.2, ex = px + Math.sin(dir) * 5.2, ez = pz + Math.cos(dir) * 5.2;
        if (!enMonte(sx, sz) || !enMonte(ex, ez) || !libre(px, pz)) continue;
        S.x = sx; S.z = sz; S.ry = corDir = dir; S.corre = 1; corT = 1.4; emitir(); sonar('mata'); break;
      }
    } else if (S.fase === 1){
      const bx = q.x - Math.sin(q.fw) * 4.5, bz = q.z - Math.cos(q.fw) * 4.5, dx = bx - S.x, dz = bz - S.z, d = Math.hypot(dx, dz);
      const v = Math.max(1.4, Math.min(7, d / Math.max(3, 30 - fT))), a = Math.atan2(dx, dz) + (d > 8 ? .5 * Math.sin(fT * .7) : 0), paso = Math.min(d, v * dt);
      const nx = S.x + Math.sin(a) * paso, nz = S.z + Math.cos(a) * paso;
      if (enMonte(nx, nz)){ S.x = nx; S.z = nz; } S.ry = a;
      if ((silT -= dt) <= 0){ silT = R(3.5, 6.5); sonar('silbo'); }
      if (aveN > 0 && (aveT -= dt) <= 0){ aveN--; aveT = R(9, 15); sonar('ave', pick(['benteveo', 'zorzal', 'torcaza', 'hornero'])); }
      if (dq > 90) fin(R(120, 240));
      else if ((d < 1.5 && fT > 22) || fT > 48){ S.fase = 2; fT = 0; risT = .6; visto = false; S.ry = Math.atan2(q.x - S.x, q.z - S.z); emitir(); }
    } else {
      S.ry = Math.atan2(q.x - S.x, q.z - S.z);
      if ((risT -= dt) <= 0){ risT = R(2.4, 3.8); sonar('risa'); }
      if (dq > 18){ sonar('silbo'); fin(R(240, 420)); return; }   // saliste corriendo: te deja tranquilo
      if (visto || fT > 9){ trampa(q); return; }
    }
    if ((sendT -= dt) <= 0) emitir();
  }
  // ---- lo que llega de la red ----
  net.on('pbe', (e, id) => {
    if (!net.acepta(id)) return;
    rxT = 0;
    if (e.o && !S.on) nuevo = true;
    Object.assign(S, { on: !!e.o, fase: e.f | 0, x: +e.x || 0, z: +e.z || 0, ry: +e.r || 0, vic: String(e.v || ''), corre: e.c ? 1 : 0 });
    if (S.fase === 2 && fT === 0) fT = .01;
  });
  net.on('pb', (e, id) => { if (net.acepta(id)) onSonido('pb', e); });
  net.on('pbt', (e, id) => { if (net.acepta(id)){ cool = R(300, 540); aplicarTrampa(e); } });
  net.on('pbv', () => { visto = true; });
  function hide(){ g.visible = false; vis = 0; }

  // ---------- por cuadro (en todas las compus) ----------
  // me: { x, z } · cam: posición de la cámara · yaw: para dónde mira la cámara · nf: cuán de noche · hora · lloOn: está La Llorona
  function update(dt, me, cam, yaw, nf, hora, lloOn){
    t += dt; animarGrito(dt);
    if (S.on) preparar();
    H.update(dt);
    if (net.director() && !bloqueado()) cerebro(dt, net.players(), nf, hora, lloOn);
    else if (S.on && (rxT += dt) > 3){ S.on = false; S.fase = 0; }
    if (!S.on){ hx = null; mirado = 0; avisado = false; vis = Math.max(0, vis - dt * 6); if (vis <= 0){ g.visible = false; return; } }
    if (S.on && (nuevo || Math.hypot(S.x - vx, S.z - vz) > 6)){ nuevo = false; vx = S.x; vz = S.z; vry = S.ry; hx = null; }   // apareció o saltó a otro lado sin que lo vean
    if (S.on){
      if (S.corre && !net.director()){ const nx = S.x + Math.sin(S.ry) * 7.5 * dt, nz = S.z + Math.cos(S.ry) * 7.5 * dt; if (enMonte(nx, nz)){ S.x = nx; S.z = nz; } }   // la corrida es derecha y pareja: cada uno la sigue solo
      const q = S.corre ? 1 - Math.exp(-25 * dt) : 1 - Math.exp(-6 * dt); vx += (S.x - vx) * q; vz += (S.z - vz) * q;
      let a = S.ry - vry; a = Math.atan2(Math.sin(a), Math.cos(a)); vry += a * (1 - Math.exp(-7 * dt));
      // huellas: cada 0,65 m de camino, con los dedos para atrás
      if (hx === null){ hx = vx; hz = vz; }
      const dh = Math.hypot(vx - hx, vz - hz);
      if (dh > .65){ pisar(vx, vz, Math.atan2(vx - hx, vz - hz)); hx = vx; hz = vz; }
    }
    const quiere = S.on && (S.fase === 2 || S.corre) ? 1 : 0;
    vis += (quiere - vis) * (1 - Math.exp(-(quiere ? (S.corre ? 9 : 2.2) : 6) * dt));
    // si te marcó a vos y lo mirás, se da cuenta
    if (S.on && S.fase === 2 && S.vic === net.myId() && !avisado){
      const dx = vx - cam.x, dz = vz - cam.z, d = Math.hypot(dx, dz) || 1, look = -(dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d;
      if (look > .93 && d < 25 && vis > .4) mirado += dt; else mirado = Math.max(0, mirado - dt);
      if (mirado > .35){ avisado = true; if (net.director()) visto = true; else net.send('pbv', {}); }
    }
    g.visible = vis > .01;
    if (!g.visible) return;
    g.position.set(vx, groundY(vx, vz), vz); g.rotation.y = vry;
    P0.pose(dt, S.corre ? 'corre' : 'quieto', vis);
  }
  return { update, hide, state: S, g, huellas, forzar: () => { cool = chkT = 0; } };   // forzar: para probarlo sin esperar
}
