// Ambiente visual del Monte de Eucaliptus:
// · Telón de bosque: una "pared" pintada con siluetas de troncos, yuyos y copas que rodea a la cámara y se estira, dirección por
//   dirección, hasta el borde real del Monte (o hasta donde llega la bruma). Tapa el campo de afuera, así parece que el bosque no termina.
//   Aparece de a poco recién cuando te metés más allá de los caminos que rodean el Monte (o del alambrado, donde no hay camino). Cuesta una sola textura y permite dibujar mucho menos bosque de verdad.
// · Bruma: verdosa de día, negra y cerrada de noche
// · Ráfagas de viento (mueven la maleza y suenan a la vez en monte_audio.js)
// · De noche: ojos que brillan entre los yuyos y, muy de vez en cuando, alguien parado a lo lejos
// · Los ruidos de noche (cuáles, dónde y cuándo); monte_audio.js los hace sonar. En una sala todo esto es igual para todos (monte_net.js)
import { RIVER } from '../world/arroyo.js';
import { BOSQUE } from '../world/sendero.js';
import { ruralReliefY } from '../world/terrain.js';
import { rng, semilla } from './monte_net.js';

export function createMonteFx({ THREE, scene, MONTE_POLY, inPoly, distToPolyline, maleza, net = null, onEvent = () => {} }){
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // el lado del campo es el borde del Monte; el lado del arroyo se corre hasta la barranca (telón) o hasta el medio del agua (bruma)
  const field = [...MONTE_POLY.slice(24), ...MONTE_POLY.slice(0, 9)], lip = [], mid = [];
  for (let i = 2530; i >= 2252; i -= 4){ const s = RIVER[i]; if (!s) continue; lip.push([s.x - s.nx * s.top[1], s.z - s.nz * s.top[1]]); mid.push([s.x, s.z]); }
  const RAY_POLY = [...field, ...lip], FOG_POLY = [...field, ...mid];

  // cuántos metros te metiste en el bosque, contando desde los caminos que lo rodean o el alambrado (0 = afuera)
  const RING = [...BOSQUE, BOSQUE[0]];
  const hondo = (x, z) => inPoly(x, z, BOSQUE) ? distToPolyline(x, z, RING) : 0;

  // ---------- textura del telón (2048 × 512, se repite sin costura) ----------
  const TW = 2048, TH = 512, HM = 38, Y0 = -6, pxm = TH / HM;   // 38 m de alto, desde 6 m bajo el piso (cubre lomas sin hueco)
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
  {
    const c = cv.getContext('2d'), R = (a, b) => a + Math.random() * (b - a), Y = m => TH - (m - Y0) * pxm;
    const wrap = (x, w, fn) => { for (const o of [-TW, 0, TW]) if (x + o + w > 0 && x + o - w < TW) fn(x + o); };
    const tone = v => { const k = Math.round(v * 255); c.fillStyle = `rgb(${k},${k},${k})`; };
    const hojas = (x, y, rr) => {
      const q = Array.from({ length: 9 }, () => rr * R(.7, 1.25));
      wrap(x, rr * 1.7, X => { c.beginPath(); q.forEach((d, k) => { const a = k / 9 * 6.283; c.lineTo(X + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * .8); }); c.fill(); });
    };
    const troncos = (n, v0, v1, w0, w1) => {
      for (let k = 0; k < n; k++){
        tone(R(v0, v1)); const x = R(0, TW), w = R(w0, w1), ln = R(-26, 26), top = Y(R(15, 23));
        wrap(x, 60, X => { c.beginPath(); c.moveTo(X - w, TH); c.lineTo(X + w, TH); c.lineTo(X + ln + w * .45, top); c.lineTo(X + ln - w * .45, top); c.fill(); });
      }
    };
    const yuyos = (n, v0, v1, h0, h1) => { for (let k = 0; k < n; k++){ tone(R(v0, v1)); const h = R(h0, h1); hojas(R(0, TW), Y(h * .5), h * pxm * .62); } };
    tone(.16); c.fillRect(0, Y(18), TW, TH);
    for (let k = 0; k < 330; k++){ tone(R(.14, .3)); hojas(R(0, TW), Y(R(14, 25)), R(18, 44)); }      // copas del fondo
    troncos(95, .24, .36, 1.5, 3.5); yuyos(230, .22, .36, 2.5, 6);
    for (let k = 0; k < 150; k++){ tone(R(.3, .46)); hojas(R(0, TW), Y(R(9, 22)), R(14, 34)); }
    troncos(48, .46, .62, 3, 5.5); yuyos(260, .4, .58, 1.8, 4.4);
    troncos(20, .7, .85, 4, 7.5); yuyos(300, .62, .95, 1, 3.1);
    tone(.8); c.fillRect(0, Y(.2), TW, TH);
  }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 2;

  // ---------- malla del telón: 72 gajos; el destino de cada uno se calcula 10 veces por segundo y se suaviza en cada cuadro ----------
  const SEG = 72, RMAX = 92, ix = [];
  const geo = new THREE.BufferGeometry(), pA = new Float32Array((SEG + 1) * 6), uA = new Float32Array((SEG + 1) * 4), aA = new Float32Array((SEG + 1) * 2);
  for (let i = 0; i <= SEG; i++){ uA.set([i / SEG * 2, 0, i / SEG * 2, 1], i * 4); if (i < SEG) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pA, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.BufferAttribute(uA, 2));
  geo.setAttribute('aA', new THREE.BufferAttribute(aA, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(ix);
  const uni = { map: { value: tex }, uFog: { value: new THREE.Color() }, uLeaf: { value: new THREE.Color() }, uK: { value: 0 }, uC: { value: .5 }, uS: { value: 0 } };   // uS: telón macizo abajo (Cacería)
  // (el juego usa profundidad logarítmica: sin los trozos logdepthbuf el telón quedaba "al fondo de todo" y los campos se dibujaban encima)
  const VS = `#include <common>
    #include <logdepthbuf_pars_vertex>
    attribute float aA; varying vec2 vUv; varying float vA; varying float vR;
    void main(){ vUv = uv; vA = aA; vR = length(position.xz) / ${RMAX.toFixed(1)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
    }`;
  const colMat = new THREE.ShaderMaterial({
    uniforms: uni, vertexShader: VS, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D map; uniform vec3 uFog; uniform vec3 uLeaf; uniform float uK; uniform float uC; uniform float uS;
      varying vec2 vUv; varying float vA; varying float vR;
      void main(){
        #include <logdepthbuf_fragment>
        vec4 t = texture2D(map, vUv); float a = max(t.a, uS * step(vUv.y, .55)) * vA * uK; if (a < .01) discard;
        gl_FragColor = vec4(mix(uFog, uLeaf, clamp(t.r * uC * mix(1.5, .75, vR), 0.0, 1.0)), a);
        #include <colorspace_fragment>
      }`,
  });
  // segunda pasada: solo profundidad, para que las estrellas, el sol y el agua de atrás no se dibujen encima del telón
  const depMat = new THREE.ShaderMaterial({
    uniforms: uni, vertexShader: VS, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: true, colorWrite: false,
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D map; uniform float uK; uniform float uS; varying vec2 vUv; varying float vA;
      void main(){
        #include <logdepthbuf_fragment>
        if (max(texture2D(map, vUv).a, uS * step(vUv.y, .55)) * vA * uK < .6) discard; gl_FragColor = vec4(0.0); }`,
  });
  const wall = new THREE.Mesh(geo, colMat), wallZ = new THREE.Mesh(geo, depMat);
  for (const [m, o] of [[wall, -2], [wallZ, -1]]){ m.frustumCulled = false; m.renderOrder = o; m.visible = false; scene.add(m); }
  const rad = new Float32Array(SEG).fill(RMAX), alp = new Float32Array(SEG), radT = new Float32Array(SEG).fill(RMAX), alpT = new Float32Array(SEG);
  const cs = Array.from({ length: SEG }, (_, i) => [Math.cos(i / SEG * 2 * Math.PI), Math.sin(i / SEG * 2 * Math.PI)]);
  const exitD = (x, z, dx, dz) => {   // distancia hasta salir del Monte en una dirección
    let b = 999;
    for (let i = 0, j = RAY_POLY.length - 1; i < RAY_POLY.length; j = i++){
      const ax = RAY_POLY[j][0] - x, az = RAY_POLY[j][1] - z, ex = RAY_POLY[i][0] - RAY_POLY[j][0], ez = RAY_POLY[i][1] - RAY_POLY[j][1], den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den;
      if (t > 0 && t < b && u >= 0 && u <= 1) b = t;
    }
    return b;
  };

  // ---------- apariciones nocturnas ----------
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe6cf6a, fog: false }), eyeGeo = new THREE.SphereGeometry(.035, 6, 5), eyes = [];
  for (let k = 0; k < 3; k++){
    const g = new THREE.Group();
    for (const x of [-.085, .085]){ const m = new THREE.Mesh(eyeGeo, eyeMat); m.position.x = x; g.add(m); }
    g.visible = false; scene.add(g); eyes.push({ g, t: 3 + k * 6, on: false, bl: 0, r: Math.random });
  }
  const fig = new THREE.Group();
  {
    const m = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
    const add = (g, x, y, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, 0); o.rotation.z = rz; fig.add(o); };
    add(new THREE.CylinderGeometry(.2, .3, 1.75, 7), 0, .88);
    add(new THREE.SphereGeometry(.15, 8, 7), .03, 1.98);
    add(new THREE.CylinderGeometry(.27, .27, .03, 9), .03, 2.07);
    add(new THREE.CylinderGeometry(.13, .15, .16, 8), .03, 2.15);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.045, .04, 1.15, 5), s * .28, 1.15, s * .09);
    fig.visible = false; scene.add(fig);
  }
  // Lo decide el director (monte_net.js) y lo ven todos igual: dónde salen los ojos, cuándo parpadean (con semilla) y la figura.
  let figT = 45 + Math.random() * 50, figSeen = 0, figLife = 0;
  const spotNear = (q, d0, d1, spread) => {   // un lugar adentro del Monte, más o menos adelante de alguien
    for (let k = 0; k < 14; k++){
      const a = q.fw + (Math.random() - .5) * spread, d = d0 + Math.random() * (d1 - d0), x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d;
      if (inPoly(x, z, RAY_POLY)) return [x, z];
    }
    return null;
  };
  const metidos = (P, d = 8) => P.filter(q => q.y - ruralReliefY(q.x, q.z) < 15 && inPoly(q.x, q.z, FOG_POLY) && hondo(q.x, q.z) > d);
  const pick = a => a[Math.floor(Math.random() * a.length)], r1 = v => Math.round(v * 10) / 10;
  const ojosOn = (e, o) => { e.on = true; e.t = +o.l || 6; e.r = rng(o.s | 0); e.bl = 1 + e.r() * 2; e.g.position.set(+o.x, +o.y, +o.z); };
  const figOn = o => { fig.position.set(+o.x, ruralReliefY(+o.x, +o.z), +o.z); fig.visible = true; figSeen = 0; figLife = +o.l || 14; };
  const figOff = sonar => { if (!fig.visible) return; fig.visible = false; if (sonar) onEvent('seFue', { x: fig.position.x, z: fig.position.z }); };
  if (net){
    net.on('oj', (o, id) => { const e = eyes[o.i | 0]; if (e && net.acepta(id)) ojosOn(e, o); });
    net.on('fg', (o, id) => { if (net.acepta(id)) figOn(o); });
    net.on('fgx', () => figOff(true));
  }
  function night(dt, cam, pl, yaw, active){
    const P = net ? net.players() : [{ x: pl.x, y: pl.y, z: pl.z, fw: yaw + Math.PI }], dir = !net || net.director(), E = dir && active ? metidos(P) : [];
    for (let i = 0; i < eyes.length; i++){
      const e = eyes[i];
      e.t -= dt;
      if (!e.on){
        if (e.t > 0) continue;
        e.t = 5 + Math.random() * 12;
        if (!E.length) continue;
        const p = spotNear(pick(E), 13, 27, 2.2);
        if (p){ const o = { i, x: r1(p[0]), y: r1(ruralReliefY(p[0], p[1]) + .5 + Math.random() * 1.3), z: r1(p[1]), l: r1(4 + Math.random() * 6), s: semilla() }; net?.send('oj', o); ojosOn(e, o); }
        continue;
      }
      e.bl -= dt; if (e.bl < -.14) e.bl = .8 + e.r() * 3;   // parpadeo (misma semilla, mismo parpadeo en todas las compus)
      e.g.visible = active && e.bl > 0; e.g.rotation.y = Math.atan2(cam.x - e.g.position.x, cam.z - e.g.position.z);
      if (e.t <= 0 || P.some(q => Math.hypot(q.x - e.g.position.x, q.z - e.g.position.z) < 9)){ e.on = false; e.g.visible = false; e.t = 4 + Math.random() * 11; }
    }
    if (!fig.visible){
      if (E.length && !st.llorona && (figT -= dt) <= 0){
        const p = spotNear(pick(E), 15, 21, 1.1); figT = 8;
        if (p){ const o = { x: r1(p[0]), z: r1(p[1]), l: 14 }; net?.send('fg', o); figOn(o); figT = 75 + Math.random() * 110; }
      }
      return;
    }
    const dx = fig.position.x - cam.x, dz = fig.position.z - cam.z, d = Math.hypot(dx, dz) || 1, look = -(dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d;
    fig.rotation.y = Math.atan2(-dx, -dz); figLife -= dt;
    if (active && look > .965){ if (figSeen === 0) onEvent('visto'); figSeen += dt; }
    if (figLife <= 0){ figOff(false); return; }
    // la miraste fijo o alguien se le acercó: se va corriendo, y todos escuchan las ramas y los pasos
    if (figSeen > 1.5 || P.some(q => Math.hypot(q.x - fig.position.x, q.z - fig.position.z) < 10)){ net?.send('fgx', {}); figOff(true); }
  }

  // ---------- ruidos de noche: los elige el director, con lugar y semilla, y suenan iguales para todos ----------
  const TERROR = ['quiebre', 'quiebre', 'quiebre', 'pasos', 'pasos', 'pasos', 'crujido', 'crujido', 'lechuza', 'lechuza', 'aullido', 'silbido', 'susurro', 'respira', 'golpes'], TERROR_AGUA = [...TERROR, 'llanto', 'llanto'];
  const CALLA = new Set(['pasos', 'silbido', 'susurro', 'respira', 'golpes', 'llanto']);   // antes de estos se callan los grillos
  let terT = 12, dentro = 0, lastE = '';
  function ruidos(dt, nf){
    if (net && !net.director()){ dentro = 0; terT = Math.max(terT, 8); return; }
    const E = nf < .7 ? [] : metidos(net ? net.players() : [], 0);
    if (!E.length){ dentro = 0; terT = Math.max(terT, 8); return; }
    dentro += dt;
    if (st.llorona){ terT = Math.max(terT, 9); return; }   // con ella cerca no suena nada más
    if ((terT -= dt) > 0) return;
    terT = 13 + Math.random() * 14 - Math.min(1, dentro / 240) * (5 + Math.random() * 6);
    const q = pick(E), agua = distToPolyline(q.x, q.z, mid) < 34;
    let e = pick(agua ? TERROR_AGUA : TERROR); if (e === lastE) e = pick(TERROR); lastE = e;
    const [d0, d1, sp] = e === 'susurro' || e === 'respira' ? [2.5, 4, 1.8] : e === 'pasos' ? [7, 11, 6.3] : [14, 40, 6.3];
    const a = q.fw + (Math.random() - .5) * sp, d = d0 + Math.random() * (d1 - d0);
    const o = { e, x: r1(q.x + Math.sin(a) * d), z: r1(q.z + Math.cos(a) * d), cx: r1(q.x), cz: r1(q.z), s: semilla(), dl: CALLA.has(e) ? r1(1.3 + Math.random() * 1.3) : 0 };
    net?.send('so', o); onEvent('so', o);
  }

  // ---------- por cuadro ----------
  const fogDark = new THREE.Color(0x06080a), fogDay = new THREE.Color(0x73826a), leafDay = new THREE.Color(0x1c2a14), leafNight = new THREE.Color(0x010202);
  const st = { k: 0, aud: 0, water: 0, gust: .3, time: 0, signal: 1, llorona: false, cz: null };   // cz: { near, far, col } durante la Cacería
  const czCol = new THREE.Color();   // llorona: está La Llorona, la figura del sombrero no sale
  let wallK = 0, tick = 9;
  function hide(){ wall.visible = wallZ.visible = fig.visible = false; for (const e of eyes){ e.on = false; e.g.visible = false; } st.k = wallK = 0; }
  function update(dt, cam, pl, yaw, nf, view){
    const x = cam.x, z = cam.z, box = x > 820 && x < 1590 && z > 545 && z < 1450;
    const camGy = ruralReliefY(x, z), plGy = ruralReliefY(pl.x, pl.z);
    const alt = st.cz ? 1 : 1 - sstep(15, 30, cam.y - camGy);   // volando por arriba del Monte no hay bruma ni telón (en la Cacería, siempre)
    const inside = box && inPoly(x, z, FOG_POLY), dF = box ? distToPolyline(x, z, field) : 999, dW = box ? distToPolyline(x, z, mid) : 999;
    const ease = 1 - Math.exp(-2.5 * dt), dep = box ? hondo(x, z) : 0;
    const cz = st.cz || null;   // Cacería: oscuro parejo en todo el monte, también contra los bordes y con la cámara afuera del cerco
    st.k += ((cz ? 1 : Math.max(0, Math.min(1, (dep - 8) / 37))) * alt - st.k) * (cz ? 1 - Math.exp(-6 * dt) : ease);
    // señal del minimapa: se va cortando al entrar al bosque y vuelve al salir a los caminos de alrededor (o volando por arriba)
    st.signal = 1 - sstep(3, 24, box ? hondo(pl.x, pl.z) : 0) * (1 - sstep(14, 28, pl.y - plGy));
    st.aud += ((inside ? 1 : Math.max(0, 1 - Math.min(dF, dW) / 45)) * alt - st.aud) * ease;
    st.water = Math.max(0, 1 - dW / 48) * alt;
    st.time += dt;
    const T = st.time;
    st.gust = Math.max(.08, Math.min(1, .34 + .3 * Math.sin(T * .23) + .24 * Math.sin(T * .091 + 2) + .12 * Math.sin(T * .71 + 1)));   // ráfagas
    if (maleza){ maleza.U.uT.value = T; maleza.U.uGust.value = st.gust; maleza.U.uPl.value.copy(pl); }

    const nearB = Math.min(250, view * .15), k = st.k * st.k * (3 - 2 * st.k), fog = scene.fog;
    fog.color.copy(scene.background);
    if (st.k < .002){ fog.near = nearB; fog.far = view; }
    else {
      const far = cz ? cz.far : Math.min(view, 108 + (38 - 108) * nf), near = cz ? cz.near : Math.min(nearB, 16 + (2 - 16) * nf);   // de día ~108 m, de noche ~38 m
      fog.far = view + (far - view) * k; fog.near = nearB + (near - nearB) * k;
      fog.color.lerp(fogDay, k * .8 * (1 - nf)).lerp(fogDark, k * Math.min(1, nf * 1.3));
      if (cz && cz.col != null) fog.color.lerp(czCol.setHex(cz.col), k);
    }

    const inRay = dep > 0 && inPoly(x, z, RAY_POLY);
    // Cacería: el telón va siempre (también contra los bordes y con la cámara afuera), macizo y pegado a la niebla: no se ve nada atrás
    wallK += ((cz ? 1 : inRay ? alt * sstep(10, 42, dep) : 0) - wallK) * (1 - Math.exp(-(cz ? 12 : 4) * dt));
    uni.uS.value = cz ? 1 : 0;
    const vis = wallK > .01; wall.visible = wallZ.visible = vis;
    if (vis){
      if (cz){ const r = Math.min(RMAX, cz.far + 2); for (let i = 0; i < SEG; i++){ radT[i] = r; alpT[i] = 1; } }
      else if (inRay && (tick += dt) > .1){
        tick = 0;
        for (let i = 0; i < SEG; i++){ const d = exitD(x, z, cs[i][0], cs[i][1]); radT[i] = Math.max(7, Math.min(RMAX, d - 1.5)); alpT[i] = sstep(9, 21, d); }
      }
      const q = 1 - Math.exp(-9 * dt);
      for (let i = 0; i < SEG; i++){ rad[i] += (radT[i] - rad[i]) * q; alp[i] += (alpT[i] - alp[i]) * q; }
      for (let i = 0; i <= SEG; i++){
        const j = i % SEG, o = i * 6;
        pA[o] = pA[o + 3] = cs[j][0] * rad[j]; pA[o + 1] = Y0; pA[o + 4] = Y0 + HM; pA[o + 2] = pA[o + 5] = cs[j][1] * rad[j];
        aA[i * 2] = aA[i * 2 + 1] = alp[j];
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.aA.needsUpdate = true;
      wall.position.set(x, camGy, z); wallZ.position.set(x, camGy, z);
      uni.uK.value = wallK; uni.uFog.value.copy(fog.color); uni.uLeaf.value.copy(leafDay).lerp(leafNight, nf); uni.uC.value = .62 - .2 * nf;
    }
    night(dt, cam, pl, yaw, nf > .75 && st.aud > .9);
    ruidos(dt, nf);
    return st;
  }
  return { update, hide, state: st, RAY_POLY, FOG_POLY, exitD, hondo, eyes, fig };
}
