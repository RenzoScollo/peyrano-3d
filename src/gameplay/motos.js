// Motos: modelos, datos de manejo, física propia (equilibrio, inclinación, willy) y cómo se sientan el conductor y el acompañante.
// Para el motor de física una moto es un chasis angosto con dos ruedas adelante y dos atrás casi juntas: el cuerpo físico va siempre
// derecho y lo que se inclina es el dibujo. Esa inclinación viaja en la rotación del vehículo, así los demás la ven igual.
// Honda Wave 110 (la tranquila) · Yamaha R6 (la más rápida, de asfalto) · Honda Tornado 250 (off-road).
export const MOTO_KEYS = ['wave', 'r6', 'tornado'];
export const SUELOS = ['asfalto', 'ripio', 'tierra', 'campo'];

export function createMotos({ THREE, CANNON, lam, scene, mapRoads = [], inTownBox = () => false, senderoY = () => -1 }) {
  // ---------- piso debajo de la moto: 0 asfalto, 1 ripio, 2 tierra, 3 campo (índice de SUELOS) ----------
  const GC = 64, RIPIO = ['#8c8f93', '#95989c', '#b8b4ab'], TIERRA = ['#a98a5f', '#b5966a', '#a68762'], NO = ['#6b5546', '#4f7f99'];   // colores de las calles en el mapa
  let grid = null;
  function suelo(x, z) {
    if (!grid) {
      grid = new Map();
      for (const r of mapRoads) {
        if (NO.includes(r.col)) continue;
        const t = RIPIO.includes(r.col) ? 1 : TIERRA.includes(r.col) ? 2 : 0, m = r.w / 2 + .6;
        for (let i = 1; i < r.pts.length; i++) {
          const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 32)), seen = new Set(), s = { ax, az, dx: bx - ax, dz: bz - az, m, t };
          for (let j = 0; j <= n; j++) for (const ox of [-m, m]) for (const oz of [-m, m]) { const k = Math.floor((ax + s.dx * j / n + ox) / GC) * 65536 + Math.floor((az + s.dz * j / n + oz) / GC); if (seen.has(k)) continue; seen.add(k); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
        }
      }
    }
    let best = 3;
    for (const s of grid.get(Math.floor(x / GC) * 65536 + Math.floor(z / GC)) || []) {
      if (s.t >= best) continue;
      const k = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (z - s.az) * s.dz) / (s.dx * s.dx + s.dz * s.dz || 1)));
      if (Math.hypot(x - s.ax - s.dx * k, z - s.az - s.dz * k) < s.m) best = s.t;
    }
    if (best === 3 && senderoY(x, z) > -.03) best = 2;
    if (best === 3 && inTownBox(x, z, 4)) best = 1;   // veredas, patios y plazas del pueblo
    return best;
  }
  // ---------- piezas ----------
  function kit() {
    const g = new THREE.Group(), mats = new Map();
    const M = c => { if (c.isMaterial) return c; let m = mats.get(c); if (!m) mats.set(c, m = lam({ color: c })); return m; };
    const put = (geo, m, x, y, z, p = g, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, M(m)); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = true; p.add(me); return me; };
    const box = (w, h, d, m, x, y, z, p, rx, ry, rz) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z, p, rx, ry, rz);
    const A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    // caño entre dos puntos
    const tube = (a, b, r, m, p = g, r2 = r, n = 8) => { A.set(...a); B.set(...b).sub(A); const me = put(new THREE.CylinderGeometry(r2, r, B.length(), n), m, 0, 0, 0, p); me.position.copy(A).addScaledVector(B, .5); me.quaternion.setFromUnitVectors(UP, B.normalize()); return me; };
    const disc = (r, w, m, x, y, z, p, n = 16) => put(new THREE.CylinderGeometry(r, r, w, n), m, x, y, z, p, 0, 0, Math.PI / 2);   // eje de lado a lado
    const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1, p = g) => { const me = put(new THREE.SphereGeometry(r, 14, 10), m, x, y, z, p); me.scale.set(sx, sy, sz); return me; };
    // silueta de costado [[z, y], ...] con ancho w y bordes redondeados
    const side = (pts, w, m, x = 0, p = g, bev = .02) => {
      const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); s.closePath();
      let ar = 0, per = 0; pts.forEach(([z, y], i) => { const [z2, y2] = pts[(i + 1) % pts.length]; ar += z * y2 - z2 * y; per += Math.hypot(z2 - z, y2 - y); });
      bev = Math.min(bev, Math.abs(ar) / per * .5, w * .35);   // en las piezas finitas el borde redondeado no puede ser más grande que la pieza
      const d = w - bev * 2, geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: 4 });
      geo.translate(0, 0, -d / 2); geo.rotateY(-Math.PI / 2); return put(geo, m, x, 0, 0, p);
    };
    const wheel = (R, t, { rim = '#c9ccd0', spokes = 'rayos', disco = 0, knob = false }) => {
      const spin = new THREE.Group();
      put(new THREE.TorusGeometry(R - t, t, 10, 26), '#17181a', 0, 0, 0, spin, 0, Math.PI / 2);
      put(new THREE.TorusGeometry(R - t * 1.95, t * .34, 6, 24), rim, 0, 0, 0, spin, 0, Math.PI / 2);
      disc(.05, t * 2.1, '#8b8f94', 0, 0, 0, spin, 12);
      const L = R - t * 1.9;
      if (spokes === 'rayos') for (let k = 0; k < 9; k++) box(.007, L * 2, .007, '#b9bdc2', (k % 2 ? 1 : -1) * .012, 0, 0, spin, k * Math.PI / 9);
      else for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; box(t * .55, L, .035, rim, 0, Math.cos(a) * L / 2, Math.sin(a) * L / 2, spin, a); }
      if (knob) for (let k = 0; k < 26; k++) { const a = k * Math.PI * 2 / 26; box(t * (k % 2 ? 1.9 : 1.1), .022, .034, '#17181a', 0, Math.cos(a) * (R - .004), Math.sin(a) * (R - .004), spin, a); }   // tacos
      if (disco) for (const x of disco === 2 ? [-1, 1] : [1]) disc(R * .48, .006, '#a8acb0', x * (t + .012), 0, 0, spin, 20);
      return spin;
    };
    return { g, M, put, box, tube, disc, ball, side, wheel };
  }
  // tren delantero (gira con el manubrio) y rueda trasera. head: [y, z] de la dirección; el eje de adelante va en zf
  function chasis(K, d, o) {
    const [hy, hz] = o.head, dy = hy - d.wheelR, dz = d.wzf - hz, rake = Math.atan2(dz, dy), D = Math.hypot(dy, dz);
    const outer = new THREE.Group(); outer.position.set(0, hy, hz); outer.rotation.x = -rake; K.g.add(outer);
    const S = new THREE.Group(); outer.add(S);
    const hubF = new THREE.Group(); hubF.position.y = -D; S.add(hubF);
    const hubR = new THREE.Group(); hubR.position.set(0, d.wheelR, d.wzr); K.g.add(hubR);
    const f = K.wheel(d.wheelR, o.tf, o.front), r = K.wheel(d.wheelR, o.tr, o.rear); hubF.add(f); hubR.add(r);
    for (const s of [-1, 1]) {   // barrales: la parte de arriba fija y la de abajo sube y baja con la rueda
      K.tube([s * o.fx, -D * .62, 0], [s * o.fx, .05, 0], .021, o.forkUp, S); K.tube([s * o.fx, 0, 0], [s * o.fx, D * .5, 0], .028, o.forkLow, hubF);
    }
    for (const y of [-.02, -.16]) K.box(o.fx * 2 + .07, .03, .075, '#2a2c2f', 0, y, 0, S);   // cristos
    const up = (x, y, z) => [x, (y - hy) * Math.cos(rake) - (z - hz) * Math.sin(rake), (y - hy) * Math.sin(rake) + (z - hz) * Math.cos(rake)];   // punto de la moto visto desde el tren delantero
    const pose = (yf, yr) => { hubF.position.y = -D + (yf - d.wheelR) / Math.cos(rake); hubR.position.y = yr; };
    return { S, hubF, hubR, rake, up, pose, wheels: [f, r], fronts: [S] };
  }
  const done = (K, C, bodyMat) => { K.g.rotation.order = 'YXZ'; scene.add(K.g); return { g: K.g, wheels: C.wheels, fronts: C.fronts, flames: [], bodyMat, setSus: C.pose, groups: [C.S, C.hubF, C.hubR, ...C.wheels] }; };
  const GLASS = '#fff6d0', BLK = '#1b1c1f', DRK = '#2b2d31', MET = '#8f9398', CHR = '#cfd3d7', RED = '#c0201a', AMB = '#f0a020';
  function manubrio(K, C, pts, grip, mirrors) {   // pts: mitad izquierda del manubrio (coordenadas de la moto)
    for (const s of [-1, 1]) {
      const q = pts.map(([x, y, z]) => C.up(x * s, y, z));
      for (let i = 1; i < q.length; i++) K.tube(q[i - 1], q[i], .012, BLK, C.S);
      const [gx, gy, gz] = grip, a = C.up(s * (gx - .06), gy, gz + .01), b = C.up(s * (gx + .07), gy, gz - .01);
      K.tube(a, b, .019, '#101113', C.S, .019, 10); K.tube(C.up(s * (gx - .05), gy, gz + .045), C.up(s * (gx + .07), gy - .01, gz + .06), .006, CHR, C.S);   // puño y maneta
      if (mirrors) { const m0 = C.up(s * (gx - .09), gy, gz + .01), m1 = C.up(s * (gx - .04), gy + mirrors, gz - .01); K.tube(m0, m1, .006, BLK, C.S); K.box(.11, .065, .02, BLK, m1[0] + s * .02, m1[1] + .02, m1[2], C.S, C.rake); K.box(.095, .05, .004, '#9fb6c6', m1[0] + s * .02, m1[1] + .02, m1[2] - .012, C.S, C.rake); }
    }
  }
  function estribos(K, y, z, x, y2, z2, x2) { for (const s of [-1, 1]) { K.box(.1, .02, .035, BLK, s * x, y, z); K.box(.09, .02, .03, BLK, s * x2, y2, z2); K.tube([s * (x2 - .06), y2, z2], [s * .09, y2 + .16, z2 + .12], .01, MET); } }
  function motor(K, y, z, k = 1, col = '#74787d') {   // cárter, cilindro con aletas y tapa redonda
    K.side([[z - .2 * k, y - .11], [z + .15 * k, y - .13], [z + .2 * k, y + .02], [z + .05 * k, y + .12], [z - .18 * k, y + .1]], .25 * k, col);
    for (const s of [-1, 1]) { K.disc(.085 * k, .02, '#5c6065', s * .135 * k, y - .01, z - .06, K.g); K.disc(.055 * k, .03, MET, s * .14 * k, y - .03, z + .08, K.g); }
  }

  // Honda Wave 110: la del reparto. Cuadro bajo con pechera, carenado fino, asiento largo, parrilla atrás y guardabarros grandes
  function makeWave() {
    const K = kit(), d = DEFS.wave, { g, M, box, tube, disc, ball, side } = K, BODY = M(d.color), WH = '#eceded';
    const C = chasis(K, d, { head: [.86, .39], tf: .038, tr: .042, fx: .075, forkUp: CHR, forkLow: '#9da1a6', front: { disco: 1 }, rear: {} });
    // pechera y cuerpo central (el paso bajo entre las piernas)
    for (const s of [-1, 1]) {
      side([[.45, .9], [.5, .72], [.44, .42], [.34, .3], [.24, .36], [.3, .6], [.35, .86]], .035, BODY, s * .17);
      side([[.4, .78], [.42, .5], [.34, .4], [.31, .58]], .02, WH, s * .19);
      side([[.3, .62], [.1, .58], [-.2, .66], [-.62, .84], [-.72, .8], [-.58, .62], [-.28, .48], [.08, .44], [.28, .46]], .03, BODY, s * .1);   // costado que sube hasta la cola
      side([[-.16, .62], [-.56, .78], [-.5, .66], [-.24, .54]], .014, WH, s * .122);
      box(.015, .05, .14, AMB, s * .18, .78, .49, g, 0, s * .4);
    }
    side([[.34, .7], [.3, .5], [.05, .47], [-.25, .52], [-.6, .74], [-.3, .68], [.02, .6], [.24, .64]], .17, DRK);
    side([[.42, .93], [.49, .8], [.46, .62], [.36, .66], [.34, .9]], .3, BODY);
    side([[.03, .71], [-.3, .74], [-.62, .82], [-.34, .6], [.02, .55]], .19, BODY);
    // asiento largo para dos
    side([[.04, .68], [.06, .74], [-.14, .77], [-.3, .78], [-.66, .84], [-.7, .8], [-.4, .7]], .25, '#17181b', 0, g, .03);
    side([[-.6, .74], [-.8, .86], [-.83, .82], [-.7, .68]], .18, BODY); box(.15, .07, .03, RED, 0, .79, -.82, g, .35);   // cola y luz
    for (const s of [-1, 1]) { ball(.028, AMB, s * .15, .75, -.78); tube([s * .13, .84, -.5], [s * .12, .92, -.88], .011, CHR); }
    for (const z of [-.66, -.77, -.88]) tube([-.12, .875 - (z + .66) * .12, z], [.12, .875 - (z + .66) * .12, z], .009, CHR);   // parrilla
    side([[-.5, .62], [-.78, .68], [-.96, .5], [-1.0, .34], [-.97, .33], [-.92, .48], [-.76, .62], [-.5, .57]], .13, DRK); box(.17, .12, .01, '#f4f4f2', 0, .47, -1.0, g, -.15);   // guardabarros y patente
    motor(K, .34, .07, .85); tube([0, .36, .2], [0, .4, .38], .06, '#6d7176', g, .055, 12); for (let i = 0; i < 4; i++) tube([0, .365 + i * .009, .22 + i * .035], [0, .368 + i * .009, .232 + i * .035], .078, '#5a5e63', g, .078, 12);   // cilindro acostado
    tube([-.07, .3, .2], [-.12, .2, -.05], .018, CHR); tube([-.12, .2, -.05], [-.15, .24, -.32], .02, CHR); tube([-.15, .24, -.3], [-.17, .33, -.78], .045, CHR, g, .05, 12); box(.012, .08, .3, DRK, -.21, .3, -.5, g, -.18);   // escape
    for (const s of [-1, 1]) { tube([s * .09, .34, -.12], [s * .09, d.wheelR, d.wzr], .02, DRK); tube([s * .12, .34, d.wzr + .02], [s * .12, .68, d.wzr + .14], .018, CHR); for (let i = 0; i < 6; i++) tube([s * .12, .42 + i * .035, d.wzr + .05 + i * .0125], [s * .12, .43 + i * .035, d.wzr + .053 + i * .0125], .032, '#303338'); }
    box(.02, .08, d.wzr * -1 - .05, DRK, .105, d.wheelR + .02, d.wzr / 2 - .02); tube([.1, .3, .0], [.2, .05, .08], .011, BLK);   // cubrecadena y pie de apoyo
    estribos(K, .25, .07, .19, .31, -.36, .2); tube([-.2, .245, .07], [.2, .245, .07], .012, BLK);
    // tren delantero: guardabarros, carenado del manubrio con la óptica y velocímetro
    for (let i = 0; i < 6; i++) { const a = -.5 + i * .33; box(.1, .012, .115, BODY, 0, Math.cos(a) * .315, -Math.sin(a) * .315, C.hubF, -a); }
    { const p = C.up(0, 1.0, .42); ball(.1, BODY, p[0], p[1], p[2], 1.35, .85, 1, C.S); const l = C.up(0, 1.0, .5); ball(.066, GLASS, l[0], l[1], l[2], 1.3, .9, .6, C.S);
      const v = C.up(0, 1.07, .37); box(.15, .02, .09, '#101418', v[0], v[1], v[2], C.S, C.rake + .5); for (const s of [-1, 1]) { const t = C.up(s * .15, 1.0, .46); ball(.026, AMB, t[0], t[1], t[2], 1, 1, 1, C.S); } }
    manubrio(K, C, [[0, .98, .39], [.14, 1.03, .39], [.27, 1.04, .33]], d.grip, .17);
    return done(K, C, BODY);
  }

  // Yamaha R6: carenado entero en punta, dos ópticas finas, tanque alto, semimanillares, colín afilado y goma gorda atrás
  function makeR6() {
    const K = kit(), d = DEFS.r6, { g, M, box, tube, disc, ball, side } = K, BODY = M(d.color), WH = '#e9eaec';
    const C = chasis(K, d, { head: [.86, .46], tf: .058, tr: .088, fx: .105, forkUp: '#c9a24a', forkLow: '#303338', front: { spokes: 'aleacion', rim: '#24262a', disco: 2 }, rear: { spokes: 'aleacion', rim: '#24262a', disco: 1 } });
    // carenado: trompa, laterales y quilla
    side([[.5, 1.02], [.72, .93], [.9, .8], [.84, .7], [.62, .66], [.46, .8]], .25, BODY, 0, g, .05);
    for (const s of [-1, 1]) {
      side([[.78, .84], [.62, .96], [.42, .92], [.2, .78], [.1, .56], [.14, .3], [.36, .2], [.5, .34], [.46, .52], [.6, .64], [.76, .72]], .045, BODY, s * .19);
      side([[.44, .72], [.26, .66], [.2, .5], [.34, .46]], .02, DRK, s * .212);   // salida de aire
      side([[.6, .88], [.36, .84], [.18, .68], [.24, .7], [.4, .78], [.62, .8]], .012, WH, s * .216);
      side([[.4, .22], [.1, .24], [-.3, .28], [-.34, .2], [.1, .13], [.36, .15]], .05, BODY, s * .11);
      side([[.2, .26], [-.28, .27], [-.26, .24], [.2, .21]], .01, WH, s * .139);
      box(.1, .014, .085, GLASS, s * .068, .863, .822, g, .62, 0, s * -.12); box(.115, .01, .1, '#0c0d0f', s * .068, .862, .82, g, .62, 0, s * -.12);   // ópticas
      side([[.3, .72], [.02, .62], [-.3, .46], [-.32, .4], [.05, .48], [.3, .6]], .05, '#b4b8bd', s * .13);   // viga del chasis
    }
    box(.14, .05, .03, '#0c0d0f', 0, .7, .84); box(.1, .02, .25, DRK, 0, .18, 0);
    { const w = side([[.46, 1.0], [.5, 1.12], [.58, 1.11], [.76, .94], [.6, .98]], .2, '#22303a', 0, g, .03); w.name = 'parabrisas'; }
    side([[.34, .78], [.32, .92], [.2, .99], [.02, .97], [-.12, .84], [-.14, .76]], .25, BODY, 0, g, .055); disc(.035, .012, MET, 0, .985, .13, g).rotation.set(.12, 0, 0);   // tanque
    side([[-.08, .74], [-.06, .82], [-.28, .81], [-.42, .86], [-.42, .78]], .23, '#141518', 0, g, .03);    // asiento
    side([[-.4, .84], [-.44, .91], [-.7, .97], [-.72, .93], [-.46, .83]], .17, '#141518', 0, g, .025);     // asiento de atrás, más alto
    side([[-.2, .74], [-.42, .84], [-.72, .94], [-.9, .96], [-.84, .88], [-.6, .78], [-.3, .66]], .2, BODY, 0, g, .03); side([[-.3, .72], [-.62, .84], [-.78, .91], [-.6, .81]], .212, WH, 0, g, .004);
    box(.12, .03, .02, RED, 0, .925, -.885); side([[-.1, .78], [-.4, .82], [-.66, .9], [-.56, .76], [-.3, .58], [-.15, .48]], .13, BLK); side([[.3, .82], [-.1, .8], [-.17, .5], [.2, .42]], .17, '#26282c');   // subchasis y airbox
    side([[-.56, .87], [-.66, .78], [-.88, .74], [-.98, .56], [-.95, .55], [-.84, .7], [-.62, .73], [-.5, .84]], .05, BLK); box(.17, .1, .01, '#f4f4f2', 0, .62, -.965, g, -.4);
    for (const s of [-1, 1]) { ball(.022, AMB, s * .1, .73, -.88, 1.6); }
    motor(K, .38, .08, 1.1, '#4d5156'); side([[.34, .7], [.4, .36], [.36, .34], [.28, .68]], .28, '#191a1c');   // motor y radiador
    for (const x of [-.09, -.03, .03, .09]) tube([x, .46, .32], [x * .6, .2, .28], .018, '#a08a6a');
    tube([0, .2, .28], [-.06, .19, -.15], .035, '#a08a6a'); side([[-.1, .16], [-.12, .3], [-.42, .36], [-.44, .26]], .09, '#3a3d42', -.15); tube([-.16, .3, -.38], [-.17, .36, -.5], .035, '#17181a', g, .04, 12);   // escape corto
    for (const s of [-1, 1]) side([[-.16, .42], [-.5, .4], [-.74, .33], [-.74, .27], [-.48, .31], [-.16, .34]], .035, '#b4b8bd', s * .125);   // basculante
    tube([0, .5, -.22], [0, .74, -.3], .04, '#c9a24a', g, .04, 10); disc(.1, .01, '#c9a24a', .115, d.wheelR, d.wzr, C.hubR); C.hubR.children.at(-1).position.set(.115, 0, 0);
    tube([.12, .3, -.08], [.24, .04, -.02], .012, BLK); estribos(K, .38, -.27, .2, .52, -.5, .19);
    for (let i = 0; i < 5; i++) { const a = -.45 + i * .32; box(.135, .012, .125, BODY, 0, Math.cos(a) * .325, -Math.sin(a) * .325, C.hubF, -a); }
    for (const s of [-1, 1]) { tube([s * .13, .97, .6], [s * .27, 1.05, .56], .008, BLK); box(.13, .06, .03, BODY, s * .31, 1.07, .55, g, 0, s * -.2); box(.11, .045, .004, '#9fb6c6', s * .31, 1.07, .533, g, 0, s * -.2); }   // espejos
    { const t = C.up(0, .98, .5); box(.16, .07, .02, '#0d1216', t[0], t[1], t[2], C.S, C.rake + .9); }
    manubrio(K, C, [[.1, .86, .46], [.2, .89, .45]], d.grip, 0);
    return done(K, C, BODY);
  }

  // Honda Tornado 250: enduro alta, guardabarros en pico, gomas con tacos, horquilla con fuelles, asiento plano y escape levantado
  function makeTornado() {
    const K = kit(), d = DEFS.tornado, { g, M, box, tube, disc, ball, side } = K, BODY = M(d.color), R2 = '#c8201c';
    const C = chasis(K, d, { head: [1.0, .42], tf: .045, tr: .056, fx: .095, forkUp: '#20222a', forkLow: '#b9bdc2', front: { disco: 1, knob: true, rim: '#d6d9dc' }, rear: { disco: 1, knob: true, rim: '#d6d9dc' } });
    // chasis de caños
    for (const s of [-1, 1]) {
      tube([s * .035, .95, .4], [s * .11, .4, .27], .019, R2); tube([s * .11, .4, .27], [s * .11, .3, -.12], .019, R2); tube([s * .11, .3, -.12], [s * .09, .78, -.24], .02, R2);
      tube([s * .09, .76, -.2], [s * .09, .93, -.8], .016, R2); tube([s * .1, .48, -.18], [s * .09, .84, -.5], .014, R2); tube([s * .04, .94, .36], [s * .09, .78, -.24], .02, R2);
      side([[.46, 1.0], [.42, .72], [.3, .58], [.16, .72], [.08, .9], [.2, .98]], .03, BODY, s * .155);   // aletas del tanque
      side([[.42, .92], [.37, .72], [.29, .64], [.24, .74], [.3, .88]], .014, R2, s * .177);
      side([[-.2, .84], [-.78, .95], [-.74, .86], [-.5, .72], [-.24, .64]], .024, BODY, s * .12); side([[-.24, .74], [-.56, .84], [-.48, .74], [-.28, .67]], .012, R2, s * .139);   // cachas
      side([[-.1, .45], [-.45, .42], [d.wzr - .04, d.wheelR + .03], [d.wzr - .04, d.wheelR - .03], [-.45, .36], [-.1, .37]], .03, '#b4b8bd', s * .105);   // basculante
      ball(.026, AMB, s * .17, .86, -.82, 1.5);
    }
    side([[.36, .84], [.36, .99], [.22, 1.04], [.04, .98], [-.06, .86], [0, .78]], .24, BODY, 0, g, .05); disc(.035, .02, BLK, 0, 1.035, .2, g).rotation.set(.15, 0, 0);
    side([[.12, .97], [.08, 1.0], [-.12, .94], [-.4, .95], [-.82, 1.0], [-.82, .94], [-.4, .87], [-.1, .86]], .2, '#16171a', 0, g, .03);   // asiento plano y largo
    side([[-.6, .9], [-.86, .96], [-1.08, .93], [-1.09, .905], [-.86, .92], [-.6, .86]], .15, BODY); box(.13, .05, .03, RED, 0, .9, -1.03); box(.17, .12, .01, '#f4f4f2', 0, .78, -1.0, g, -.35); box(.04, .12, .02, BLK, 0, .86, -.99);
    for (const s of [-1, 1]) tube([s * .1, .99, -.62], [s * .09, 1.03, -.92], .009, BLK); tube([-.09, 1.03, -.92], [.09, 1.03, -.92], .009, BLK);
    motor(K, .42, .05, 1, '#3f4247'); tube([0, .5, .08], [0, .76, .16], .075, '#5a5e63', g, .07, 12); for (let i = 0; i < 6; i++) tube([0, .55 + i * .034, .1 + i * .01], [0, .562 + i * .034, .103 + i * .01], .1, '#4a4e53', g, .1, 12);
    side([[.3, .34], [.32, .42], [.24, .28], [-.12, .25], [-.12, .22], [.24, .23]], .2, '#9a9ea3', 0, g, .008);   // cubrecárter
    tube([-.05, .7, .22], [-.13, .52, .28], .021, '#85796a'); tube([-.13, .52, .28], [-.16, .5, -.05], .022, '#85796a'); tube([-.16, .5, -.05], [-.15, .74, -.36], .024, '#85796a'); tube([-.15, .73, -.34], [-.155, .9, -.84], .047, '#2a2c30', g, .052, 12); box(.012, .08, .26, MET, -.21, .81, -.56, g, -.33);   // escape alto
    tube([0, .44, -.24], [0, .78, -.34], .036, '#e8c22a', g, .036, 10);
    tube([.12, .34, -.06], [.26, .05, .02], .012, BLK); estribos(K, .37, -.07, .2, .5, -.44, .2);
    // tren delantero: guardabarros alto en pico, fuelles, portaóptica y manubrio ancho con barra
    { const f = side([[.31, -.04], [.16, .025], [-.1, .035], [-.34, -.06], [-.34, -.08], [-.1, .005], [.16, -.005]], .13, BODY, 0, C.S, .01), q = C.up(0, .84, d.wzf); f.position.set(0, q[1], q[2]); f.rotation.x = C.rake; }
    for (const s of [-1, 1]) { tube([s * .095, -.48, 0], [s * .095, -.2, 0], .036, '#202226', C.S, .03, 10); }
    { const a = C.up(0, 1.0, .5), l = C.up(0, 1.0, .555); side([[0, -.14], [.05, -.1], [.04, .12], [-.02, .16]], .22, BODY, 0, C.S, .02).position.set(0, a[1], a[2]); C.S.children.at(-1).rotation.x = C.rake; const o = ball(.07, GLASS, l[0], l[1], l[2], 1.2, 1, .5, C.S); o.rotation.x = C.rake;
      const t = C.up(0, 1.15, .43); box(.12, .07, .03, '#101418', t[0], t[1], t[2], C.S, C.rake + .7); for (const s of [-1, 1]) { const i = C.up(s * .17, .98, .48); ball(.025, AMB, i[0], i[1], i[2], 1.4, 1, 1, C.S); } }
    manubrio(K, C, [[0, 1.08, .4], [.1, 1.09, .4], [.2, 1.17, .38], [.33, 1.18, .34]], d.grip, .16); tube(C.up(-.19, 1.16, .38), C.up(.19, 1.16, .38), .009, MET, C.S); tube(C.up(-.06, 1.16, .38), C.up(.06, 1.16, .38), .024, R2, C.S, .024, 8);
    for (const s of [-1, 1]) { const h = C.up(s * .34, 1.18, .43); box(.15, .075, .02, BODY, h[0], h[1], h[2], C.S, C.rake, s * -.25); }   // cubremanos
    return done(K, C, BODY);
  }

  // ---------- datos ----------
  // sv / sg: cuánto queda de la velocidad máxima y del agarre en asfalto, ripio, tierra y campo. lat: aceleración lateral máxima (m/s²).
  // riders: dónde va cada uno: asiento [y, z], inclinación del cuerpo, pie y mano (x, y, z)
  const DEFS = {
    wave: { name: 'Honda Wave 110', icon: '🛵', desc: 'La tranquila: liviana y fácil de llevar, 105 km/h. Ideal para el pueblo.', make: makeWave, color: 0xc4201d, mass: 175, chY: .5, wheelR: .29, wzf: .64, wzr: -.6,
      stiff: 46, rest: .2, relax: 4.2, comp: 5, travel: .18, engine: 900, vmax: 29.2, steer: .62, lat: 12, wheelie: .26, dmg: .9, grip: [.3, 1.04, .33], eye: [1.5, .02], light: [1, .52],
      sv: [1, .95, .85, .62], sg: [1, .9, .8, .68], riders: [{ seat: [.77, -.1], tilt: .16, foot: [.19, .26, .07], hand: [.3, 1.05, .33] }, { seat: [.82, -.49], tilt: .1, foot: [.2, .32, -.36], hand: [.2, 1.05, -.12] }] },
    r6: { name: 'Yamaha R6', icon: '🏍️', desc: 'La más rápida de las tres: 250 km/h y un pique tremendo. Es de asfalto: en la tierra y el campo patina y no camina.', make: makeR6, color: 0x1a46c4, mass: 250, chY: .5, wheelR: .3, wzf: .7, wzr: -.68,
      stiff: 62, rest: .19, relax: 5, comp: 6.2, travel: .14, engine: 2900, vmax: 70, steer: .55, lat: 17.5, wheelie: .72, dmg: 1, downforce: .0012, grip: [.27, .89, .44], eye: [1.4, .22], light: [.78, .92],
      sv: [1, .72, .52, .3], sg: [1, .78, .6, .42], riders: [{ seat: [.82, -.22], tilt: .72, foot: [.2, .39, -.28], hand: [.27, .9, .44] }, { seat: [.95, -.57], tilt: .5, foot: [.19, .53, -.5], hand: [.19, 1.12, -.14] }] },
    tornado: { name: 'Honda Tornado 250', icon: '🏍️', desc: 'La de off-road: suspensión larga y gomas con tacos. En la tierra y el campo anda igual que en la calle; 140 km/h.', make: makeTornado, color: 0xeceeee, mass: 205, chY: .62, wheelR: .33, wzf: .74, wzr: -.7,
      stiff: 27, rest: .3, relax: 2.8, comp: 3.4, travel: .3, engine: 1650, vmax: 39, steer: .62, lat: 14, wheelie: .68, dmg: .6, grip: [.34, 1.18, .34], eye: [1.64, .05], light: [1, .58],
      sv: [1, 1, 1, .96], sg: [1, 1, 1, .96], riders: [{ seat: [.93, -.14], tilt: .2, foot: [.2, .38, -.07], hand: [.34, 1.19, .34] }, { seat: [.97, -.55], tilt: .14, foot: [.2, .51, -.44], hand: [.2, 1.22, -.17] }] },
  };
  for (const d of Object.values(DEFS)) {
    const L = d.wzf - d.wzr;
    Object.assign(d, { bike: true, wx: .2, conn: -d.chY + d.wheelR + d.rest - 9.82 / (4 * d.stiff), L, len: L + d.wheelR * 2, turbo: null, drive: 'awd', gripF: 2.2, gripR: 2.2, hand: .8, brakeK: .62, roll: .02, rollFast: 0, rollFrom: 100, flipK: 1,
      shapes: [[.17, .17, L / 2 + .06, 0, -.02, 0], [.14, .12, .42, 0, .25, -.05]] });
  }

  // ---------- física (antes de cada paso) ----------
  const X = new CANNON.Vec3(1, 0, 0), Y = new CANNON.Vec3(0, 1, 0), Z = new CANNON.Vec3(0, 0, 1), r = new CANNON.Vec3(), u = new CANNON.Vec3(), f = new CANNON.Vec3(), F = new CANNON.Vec3();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function step(c, me) {
    const ch = c.chassis, q = ch.quaternion, d = c.def, s = c.state, W = c.vehicle.wheelInfos;
    q.vmult(X, r); q.vmult(Y, u); q.vmult(Z, f);
    if (u.y < .25) { q.setFromAxisAngle(Y, Math.hypot(f.x, f.z) > .05 ? Math.atan2(f.x, f.z) : s.h); ch.angularVelocity.setZero(); return; }   // un golpe la dio vuelta: se endereza
    const inv = q.inverse(), w = inv.vmult(ch.angularVelocity), v = inv.vmult(ch.velocity), spd = Math.hypot(v.x, v.z);
    const fr = W[0].isInContact || W[1].isInContact, re = W[2].isInContact || W[3].isInContact;
    w.z += (-r.y * 10 - w.z) * .6;   // equilibrio: el cuerpo físico va siempre derecho
    if (fr && re) {   // cabeceo: sigue la pendiente del piso entre las dos ruedas (ni se clava de trompa ni se da vuelta)
      const y = (a, b) => { const p = [W[a], W[b]].filter(i => i.isInContact); return p.reduce((t, i) => t + i.raycastResult.hitPointWorld.y, 0) / p.length; };
      w.x += (-clamp((y(0, 1) - y(2, 3)) / d.L - f.y, -.3, .3) * 9 - w.x) * .35;
    } else if (fr || re) w.x *= .86;
    else {   // en el aire: W y S inclinan la trompa; sin tocar nada acompaña la caída
      ch.applyForce(F.set(0, ch.mass * 9.82 * .28, 0));
      const thr = me ? c.thr || 0 : 0, way = clamp(ch.velocity.y / Math.max(8, spd) * .8, -.5, .5);
      w.x += ((thr ? thr * 1.5 : -(way - f.y) * 2.5) - w.x) * .07;
    }
    if (f.y > .8 && w.x < 0 || f.y < -.8 && w.x > 0) w.x *= .5;
    if (fr || re) {
      const k = c.sg ?? 1;
      ch.applyForce(F.set(0, -ch.mass * Math.min(8, spd * spd * (d.downforce || .0004)), 0));
      if (spd > 1) {
        q.vmult(F.set(-v.x * ch.mass * (c.hand ? .8 : 7 * k), 0, 0), F); ch.applyForce(F);   // no se va de costado (menos con el freno de mano o en piso flojo)
        const want = v.z * Math.tan(s.steer) / d.L; w.y += (clamp(want * (c.hand ? 1.7 : 1.15), -4.0, 4.0) - w.y) * (c.hand ? .10 : .22 + .14 * k);
      }
      const top = d.vmax * (c.sv ?? 1); if (c.sv < .99 && spd > top) { const a = Math.max(0, 1 - 5 / 60 / spd); ch.velocity.x *= a; ch.velocity.z *= a; }   // moto de calle en el campo: se frena sola
    }
    q.vmult(w, ch.angularVelocity);
  }

  // ---------- dibujo: inclinación en las curvas, willy, pie de apoyo y caída ----------
  const qx = new THREE.Quaternion(), qz = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0), AZ = new THREE.Vector3(0, 0, 1), o1 = new THREE.Vector3(), o2 = new THREE.Vector3();
  function draw(c, dt, ridden, piso) {   // piso: altura dibujada del suelo (las veredas son un poco más altas que el piso de la física)
    const s = c.state, d = c.def, g = c.model.g, W = c.vehicle.wheelInfos, on = W.some(w => w.isInContact);
    const turn = Math.atan(s.speed * c.chassis.angularVelocity.y / 9.82);
    const lean = s.down ? -1.32 : !ridden ? (Math.abs(s.speed) < 2 ? -.15 : 0) : on ? -clamp(turn, -.9, .9) : (s.lean || 0) * .98;
    s.lean = (s.lean || 0) + (lean - (s.lean || 0)) * (1 - Math.exp(-(s.down ? 7 : 8) * dt));
    const hit = W[2].isInContact ? W[2].raycastResult.hitPointWorld.y : null, up = hit === null ? 0 : piso - hit;
    s.lift = (s.lift || 0) + ((up > 0 && up < .16 ? up : 0) - (s.lift || 0)) * (1 - Math.exp(-14 * dt)); g.position.y += s.lift;
    const w = ridden ? s.wheelie || 0 : 0;
    qx.setFromAxisAngle(AX, -w); qz.setFromAxisAngle(AZ, s.lean);
    o1.set(0, 0, d.wzr); o2.copy(o1).applyQuaternion(qx); o1.sub(o2); o1.y += Math.max(0, Math.abs(s.lean) - .95) * .42;   // el willy gira sobre la rueda de atrás; tirada apoya el costado
    g.position.add(o1.applyQuaternion(g.quaternion)); g.quaternion.multiply(qx).multiply(qz);
    const y = i => d.chY + d.conn - (W[i].suspensionLength + W[i + 1].suspensionLength) / 2;
    c.model.setSus(y(0), y(2));
  }

  // ---------- personajes arriba de la moto ----------
  const S = new THREE.Vector3(), T = new THREE.Vector3();
  // dos tramos (muslo y pierna, o brazo y antebrazo) de (y, z) a (ty, tz): giro de cada articulación. dir -1: rodilla adelante; 1: codo abajo
  function reach(y, z, ty, tz, a, b, dir) {
    const dy = ty - y, dz = tz - z, D = clamp(Math.hypot(dy, dz), Math.abs(a - b) + .01, a + b - .004);
    const p = Math.atan2(-dz, -dy), A = p + dir * Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1));
    const B = p - dir * Math.acos(clamp((b * b + D * D - a * a) / (2 * b * D), -1, 1));
    return [A, B - A];
  }
  function pose(av, d, seat, pos, quat) {
    const R = d.riders[Math.min(1, seat)], k = av.g.scale.x, t = R.tilt, hy = R.seat[0] + .1, hz = R.seat[1], D = av.dims;
    qx.setFromAxisAngle(AX, t);
    S.set(0, .8 * k, 0).applyQuaternion(qx); T.set(0, hy, hz).sub(S).applyQuaternion(quat);
    av.g.position.copy(pos).add(T); av.g.quaternion.copy(quat).multiply(qx);
    const [l1, l2] = reach(hy, hz, R.foot[1], R.foot[2], .36 * k, .44 * k, -1), sy = hy + .6 * k * Math.cos(t), sz = hz + .6 * k * Math.sin(t), [a1, a2] = reach(sy, sz, R.hand[1], R.hand[2], .28 * k, .34 * k, 1);
    const splay = Math.asin(clamp((R.foot[0] + .02 - D.lx * k) / .7, -.1, .3)), arm = Math.asin(clamp((R.hand[0] - D.ax * k) / .6, -.5, .4));
    for (const [leg, knee, arm_, el, s] of [[av.legL, av.kneeL, av.armL, av.elbowL, 1], [av.legR, av.kneeR, av.armR, av.elbowR, -1]]) {
      leg.rotation.set(l1 - t, 0, s * splay); knee.rotation.x = l2;
      arm_.rotation.set(a1 - t, 0, s * arm); el.rotation.x = a2;
    }
    av.head.rotation.x = -t * .7; av.onBike = true;
  }
  function unpose(av) {
    if (!av.onBike) return;
    av.onBike = false; av.head.rotation.x = 0;
    for (const p of [av.legL, av.legR, av.armL, av.armR, av.kneeL, av.kneeR, av.elbowL, av.elbowR]) p.rotation.set(0, 0, 0);
  }
  return { DEFS, step, draw, pose, unpose, suelo };
}
