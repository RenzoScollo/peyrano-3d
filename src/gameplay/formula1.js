// Fórmula 1: tres escuderías inventadas, misma física y distinta pintura. Solo se consiguen en carreras o si los saca un admin.
// Modelo moderno: trompa baja, alerón delantero de varios planos, halo, pontones, aleta de tiburón, alerón trasero con DRS
// (la aleta de arriba se abre), difusor, suspensión de brazos y gomas con la franja del compuesto.
// Los alerones se pueden romper en un choque: salen volando, y sin ellos el auto pierde agarre (y sin el de atrás, el DRS).
export const F1_KEYS = ['f1_rojo', 'f1_azul', 'f1_negro'];
export const isF1 = k => typeof k === 'string' && k.startsWith('f1_');

const TEAMS = {
  f1_rojo:  { name: 'Fórmula 1 · Escudería Peyrano', short: 'Peyrano', num: 16, main: 0xc4101f, sec: 0xf3f3f1, acc: 0x141416, helm: 0xffd21a, cam: 0x141416, txt: 'PEYRANO', fg: '#ffffff', bg: '#c4101f', st: '#141416' },
  f1_azul:  { name: 'Fórmula 1 · Pampa Racing',      short: 'Pampa',   num: 7,  main: 0x0d2a6b, sec: 0x3fb1ff, acc: 0xffc61a, helm: 0xf4f4f4, cam: 0xffc61a, txt: 'PAMPA RACING', fg: '#ffc61a', bg: '#0d2a6b', st: '#3fb1ff' },
  f1_negro: { name: 'Fórmula 1 · Monte Racing',      short: 'Monte',   num: 22, main: 0x17181b, sec: 0x8fdc2e, acc: 0x8fdc2e, helm: 0x8fdc2e, cam: 0x8fdc2e, txt: 'MONTE RACING', fg: '#8fdc2e', bg: '#17181b', st: '#8fdc2e' },
};

// física (igual para las tres): los más rápidos del juego. 800 kg, tracción trasera, mucha carga aerodinámica (más agarre cuanto
// más rápido), frenos muy fuertes, poco rolido y frágil: los choques lo rompen más que a un auto de calle
const PHYS = {
  icon: '🏎️', mass: 800, chY: .34, conn: .129, wheelR: .355, wx: .8, wzf: 1.85, wzr: -1.75,
  stiff: 150, rest: .13, relax: 5.2, comp: 7.4, travel: .1,
  shapes: [[1.0, .16, 2.15, 0, .03, -.05], [.95, .07, .3, 0, -.13, 2.5], [.42, .25, 1.35, 0, .42, -1.15], [.5, .14, .3, 0, .55, -2.5]],
  engine: 9600, vmax: 88, turbo: null, drive: 'rwd', gripF: 2.95, gripR: 2.8, hand: 1.6, brakeK: 2.15,
  downforce: .0042, dfMax: 32, latK: 1.4, rollDamp: .45,
  roll: .02, rollFast: .012, rollFrom: 200, steer: .5, dmg: 1.45, len: 5.6, light: [.45, 2.7], flipK: 1.4, f1: true,
};

export function createF1({ THREE, lam, scene }) {
  const TEX = new Map();
  function tex(key, w, h, draw){
    if (TEX.has(key)) return TEX.get(key);
    let t = null;
    try {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      if (x){ draw(x, w, h); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
    } catch (e) { t = null; }
    TEX.set(key, t); return t;
  }
  const numTex = T => tex('n' + T.num + T.bg, 128, 128, (x, w, h) => {
    x.fillStyle = T.bg; x.fillRect(0, 0, w, h);
    x.fillStyle = T.fg; x.font = 'bold 92px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(T.num), w / 2, h / 2 + 4);
  });
  const nameTex = T => tex('t' + T.txt + T.bg, 512, 96, (x, w, h) => {
    x.fillStyle = T.bg; x.fillRect(0, 0, w, h);
    x.fillStyle = T.st; x.fillRect(0, h - 14, w, 8);
    x.fillStyle = T.fg; x.font = 'italic bold 58px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T.txt, w / 2, h / 2 - 4);
  });

  // caja que se angosta: w0/h0 en la punta de atrás (z-), w1/h1 en la de adelante (z+); dy1 sube o baja la punta de adelante
  function taper(w0, h0, w1, h1, len, dy1 = 0){
    const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++){
      const f = p.getZ(i) > 0;
      p.setXYZ(i, p.getX(i) * (f ? w1 : w0), p.getY(i) * (f ? h1 : h0) + (f ? dy1 : 0), p.getZ(i) * len);
    }
    g.computeVertexNormals(); return g;
  }

  function make(key){
    const T = TEAMS[key] || TEAMS.f1_rojo, M = c => lam({ color: c });
    const g = new THREE.Group();
    const MAIN = M(T.main), SEC = M(T.sec), ACC = M(T.acc), CARB = M(0x1a1b1e), CARB2 = M(0x2b2c30), BLK = M(0x0b0b0c);
    const TYRE = M(0x151515), RIM = M(0x24252a), BODY = M(T.cam), HELM = M(T.helm);
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; par.add(m); return m; };
    const box = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz, par);
    const _a = new THREE.Vector3(), _b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    const rod = (a, b, r, mat, par = g) => {
      _a.set(...a); _b.set(...b); const L = _a.distanceTo(_b);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), mat);
      m.position.copy(_a).add(_b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, _b.sub(_a).normalize()); par.add(m); return m;
    };
    const decal = (t, w, h, x, y, z, rx, ry, par = g) => {
      if (!t) return null;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); par.add(m); return m;
    };

    // ---- piso, tabla y deflectores ----
    box(1.42, .035, 3.5, CARB, 0, .075, -.35);
    box(.3, .02, 3.0, M(0x8b6b3d), 0, .05, -.3);
    for (const s of [-1, 1]){
      box(.03, .2, .55, CARB, s * .72, .18, .98);                      // deflector (bargeboard)
      box(.05, .05, 2.9, CARB2, s * .71, .1, -.45);                    // borde del piso
    }
    // ---- monocasco, trompa y cockpit ----
    add(taper(.62, .46, .52, .36, 1.5, -.05), MAIN, 0, .5, .35);
    add(taper(.5, .34, .2, .12, 1.45, -.2), MAIN, 0, .45, 1.825);
    box(.21, .11, .06, BODY, 0, .25, 2.56);                            // puntita de la trompa
    for (const s of [-1, 1]) box(.03, .03, 1.3, SEC, s * .19, .58, 1.6, .2);   // filetes de la trompa
    box(.44, .04, .95, BLK, 0, .735, .2);                              // hueco del cockpit
    box(.5, .14, .3, MAIN, 0, .77, -.35);                              // apoyacabezas
    box(.22, .09, .03, CARB, 0, .78, .47);                             // volante
    add(new THREE.SphereGeometry(.145, 16, 12), HELM, 0, .83, -.02);   // casco del piloto
    box(.22, .06, .09, M(0x0e1820), 0, .845, .095);                    // visera
    box(.3, .035, .2, ACC, 0, .9, -.02);                               // franja del casco
    // halo: arco adelante, brazos hacia atrás y columna central
    add(new THREE.TorusGeometry(.3, .03, 6, 20, Math.PI).rotateX(Math.PI / 2), CARB2, 0, .93, -.05);
    for (const s of [-1, 1]) rod([s * .3, .93, -.05], [s * .29, .78, -.45], .03, CARB2);
    rod([0, .93, .25], [0, .7, .58], .032, CARB2);
    // espejos
    for (const s of [-1, 1]){
      rod([s * .26, .68, .62], [s * .46, .78, .6], .012, CARB);
      box(.17, .075, .06, BODY, s * .48, .79, .6);
      box(.14, .055, .01, M(0x9fb4c4), s * .48, .79, .568);
    }
    // ---- pontones con la toma de aire ----
    for (const s of [-1, 1]){
      add(taper(.24, .2, .46, .42, 1.9, .02), MAIN, s * .53, .38, -.25);
      box(.4, .34, .04, BLK, s * .55, .41, .71);
      box(.3, .02, 1.25, SEC, s * .55, .553, -.2, -.068);
      decal(nameTex(T), .92, .17, s * .748, .43, -.05, 0, s * (Math.PI / 2) + s * .06);
    }
    // ---- tapa del motor, toma de aire sobre el piloto, aleta de tiburón ----
    add(taper(.2, .22, .56, .6, 1.75, .1), MAIN, 0, .6, -1.225);
    add(taper(.3, .28, .32, .3, .5), MAIN, 0, .98, -.45);
    box(.2, .16, .03, BLK, 0, 1.0, -.195);                             // boca de la toma de aire
    box(.12, .06, .2, BODY, 0, 1.15, -.45);                            // cámara de TV (T-cam)
    add(taper(.018, .12, .018, .2, 1.3, .26), MAIN, 0, .78, -1.3);     // aleta de tiburón
    for (const s of [-1, 1]) decal(numTex(T), .3, .3, s * .225, .7, -1.0, 0, s * Math.PI / 2 + s * .2);
    decal(numTex(T), .22, .22, 0, .525, 1.6, -Math.PI / 2 + .21, 0);  // número arriba de la trompa
    box(.16, .14, .3, CARB, 0, .48, -2.15);                            // estructura de choque trasera
    const rain = new THREE.Mesh(new THREE.BoxGeometry(.12, .07, .03), new THREE.MeshBasicMaterial({ color: 0xff2318 }));
    rain.position.set(0, .48, -2.31); g.add(rain);                     // luz de lluvia (titila al levantar el pie)
    add(new THREE.CylinderGeometry(.05, .055, .14, 10).rotateX(Math.PI / 2), BLK, 0, .6, -2.2);   // escape
    // difusor con aletas
    box(1.0, .03, .5, CARB, 0, .15, -2.3, .35);
    for (const x of [-.3, -.1, .1, .3]) box(.02, .14, .45, CARB2, x, .2, -2.3, .35);

    // ---- alerón delantero (se puede romper) ----
    const fw = new THREE.Group(); g.add(fw);
    box(1.86, .03, .42, CARB, 0, .1, 2.62, 0, 0, 0, fw);
    box(1.78, .025, .22, SEC, 0, .16, 2.46, -.32, 0, 0, fw);
    box(1.7, .022, .18, MAIN, 0, .225, 2.36, -.62, 0, 0, fw);
    for (const s of [-1, 1]){
      box(.03, .26, .62, MAIN, s * .95, .18, 2.55, 0, 0, 0, fw);
      box(.12, .02, .3, CARB, s * .9, .07, 2.6, 0, 0, 0, fw);
      box(.025, .2, .12, CARB, s * .1, .2, 2.48, 0, 0, 0, fw);
    }
    // ---- alerón trasero con la aleta del DRS (se puede romper) ----
    const rw = new THREE.Group(); g.add(rw);
    for (const s of [-1, 1]){
      box(.03, .52, .66, MAIN, s * .5, .78, -2.5, 0, 0, 0, rw);
      decal(nameTex(T), .6, .11, s * .517, .9, -2.5, 0, s * Math.PI / 2, rw);
    }
    box(.98, .035, .34, CARB, 0, .84, -2.55, .18, 0, 0, rw);
    box(.04, .3, .12, CARB, 0, .68, -2.42, 0, 0, 0, rw);                // cuello de cisne
    box(.9, .025, .16, CARB, 0, .5, -2.48, .3, 0, 0, rw);               // ala de la viga
    const flap = new THREE.Group(); flap.position.set(0, .9, -2.4); rw.add(flap);
    box(.98, .03, .24, SEC, 0, 0, -.12, 0, 0, 0, flap);
    const CLOSED = .6, OPEN = .05; flap.rotation.x = CLOSED;

    // ---- suspensión (brazos, empujador y palieres) ----
    for (const s of [-1, 1]){
      rod([s * .2, .48, 2.15], [s * .66, .45, 1.86], .018, CARB); rod([s * .22, .46, 1.6], [s * .66, .45, 1.86], .018, CARB);
      rod([s * .18, .28, 2.2], [s * .66, .28, 1.86], .018, CARB); rod([s * .22, .27, 1.55], [s * .66, .28, 1.86], .018, CARB);
      rod([s * .6, .3, 1.86], [s * .22, .6, 1.75], .015, CARB2); rod([s * .2, .36, 2.05], [s * .66, .36, 2.0], .014, CARB);
      rod([s * .12, .55, -1.5], [s * .6, .5, -1.75], .018, CARB); rod([s * .12, .55, -2.0], [s * .6, .5, -1.75], .018, CARB);
      rod([s * .15, .25, -1.45], [s * .6, .27, -1.75], .018, CARB); rod([s * .15, .25, -2.0], [s * .6, .27, -1.75], .018, CARB);
      rod([s * .1, .36, -1.75], [s * .6, .36, -1.75], .03, CARB2);
    }
    // ---- ruedas: adelante más angostas, atrás más anchas; franja roja del compuesto blando ----
    const wheels = [], fronts = [], STRIPE = M(0xe2262c);
    for (const [x, z, front, r, w] of [[.8, 1.85, 1, .35, .3], [-.8, 1.85, 1, .35, .3], [.79, -1.75, 0, .365, .4], [-.79, -1.75, 0, .365, .4]]){
      const steer = new THREE.Group(); steer.position.set(x, PHYS.wheelR, z); g.add(steer);
      const spin = new THREE.Group(); steer.add(spin);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), TYRE); t.castShadow = true; spin.add(t);
      for (const e of [-1, 1]){
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .8, .013, 4, 28).rotateY(Math.PI / 2), STRIPE); ring.position.x = e * (w / 2 + .002); spin.add(ring);
        const cov = new THREE.Mesh(new THREE.CylinderGeometry(r * .62, r * .62, .02, 18).rotateZ(Math.PI / 2), RIM); cov.position.x = e * (w / 2 - .005); spin.add(cov);
      }
      for (let k = 0; k < 5; k++){ const sp = new THREE.Mesh(new THREE.BoxGeometry(.022, r * 1.1, .05), CARB2); sp.position.x = Math.sign(x) * (w / 2 + .008); sp.rotation.x = k * Math.PI / 5; spin.add(sp); }
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .03, 8).rotateZ(Math.PI / 2), ACC); nut.position.x = Math.sign(x) * (w / 2 + .02); spin.add(nut);
      wheels.push(spin); if (front) fronts.push(steer);
    }
    g.rotation.order = 'YXZ'; scene.add(g);
    let wing = 0;
    return {
      g, wheels, fronts, flames: [], bodyMat: BODY, moving: [fw, rw], groups: [fw, rw, flap], fw, rw, flap, rain,
      setDrs(o){ const t = o ? OPEN : CLOSED; flap.rotation.x += (t - flap.rotation.x) * .35; },
      setWings(b){ b |= 0; if (b === wing) return; wing = b; fw.visible = !(b & 1); rw.visible = !(b & 2); },
    };
  }

  // piezas rotas que salen volando (copias del alerón), caen, rebotan y desaparecen
  const flying = [];
  const _p = new THREE.Vector3(), _q = new THREE.Quaternion();
  function fling(grp, vx, vy, vz){
    grp.updateWorldMatrix(true, true);
    const o = grp.clone(true); o.visible = true;
    grp.getWorldPosition(_p); grp.getWorldQuaternion(_q);
    o.position.copy(_p); o.quaternion.copy(_q); scene.add(o);
    flying.push({ o, vx, vy, vz, rx: (Math.random() - .5) * 9, ry: (Math.random() - .5) * 7, t: 0, y0: _p.y });
    while (flying.length > 8){ const f = flying.shift(); scene.remove(f.o); }
  }
  function update(dt, groundAt){
    for (let i = flying.length - 1; i >= 0; i--){
      const f = flying[i], o = f.o; f.t += dt;
      f.vy -= 12 * dt; o.position.x += f.vx * dt; o.position.y += f.vy * dt; o.position.z += f.vz * dt;
      o.rotation.x += f.rx * dt; o.rotation.y += f.ry * dt;
      const gy = groundAt(o.position.x, o.position.z) + .05;
      if (o.position.y < gy){ o.position.y = gy; f.vy *= -.3; f.vx *= .55; f.vz *= .55; f.rx *= .5; f.ry *= .5; }
      if (f.t > 9){ scene.remove(o); flying.splice(i, 1); }
    }
  }

  const DEFS = {};
  for (const k of F1_KEYS){
    const T = TEAMS[k];
    DEFS[k] = { ...PHYS, name: T.name, short: T.short, color: T.cam, make: () => make(k),
      desc: `Fórmula 1 (${T.short}): el más rápido del juego, 317 km/h y 340 con el DRS. Mucha carga aerodinámica: cuanto más rápido, más agarra; frena muchísimo y se rompe fácil (si perdés un alerón, perdés agarre).` };
  }
  return { DEFS, fling, update };
}
