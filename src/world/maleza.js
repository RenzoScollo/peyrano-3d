// Maleza del Monte: matorrales altos, renovales de eucalipto y helechos/yuyos que tapan la vista adentro del bosque.
// Barata a propósito: instancias low-poly sin sombras ni colisiones, en zonas de 50 m, que solo existen cerca de la cámara.
// El truco va en el shader: a lo lejos cada mata se achica hasta desaparecer (tapada por las de adelante: no se ve "aparecer" nada),
// el viento las mueve, y las que quedan entre la cámara y el jugador se aplastan (te abrís paso y nunca te tapan la cámara).
export function createMaleza(ctx){
  const { THREE, Inst } = ctx;
  const U = { uT: { value: 0 }, uGust: { value: .3 }, uPl: { value: new THREE.Vector3(0, -999, 0) } };
  const mat = (r0, r1, sway, dbl = false) => {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: dbl ? THREE.DoubleSide : THREE.FrontSide, flatShading: true });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'uniform float uT; uniform float uGust; uniform vec3 uPl;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        {
          vec3 ip = instanceMatrix[3].xyz;
          float lejos = 1.0 - smoothstep(${r0.toFixed(1)}, ${r1.toFixed(1)}, distance(ip, cameraPosition));
          vec2 ab = uPl.xz - cameraPosition.xz, ap = ip.xz - cameraPosition.xz;
          float tt = clamp(dot(ap, ab) / max(dot(ab, ab), .001), 0.0, 1.0);
          float paso = smoothstep(.7, 2.7, length(ap - ab * tt));
          float ph = uT * 1.5 + ip.x * .21 + ip.z * .17;
          float sw = (sin(ph) + .5 * sin(ph * 2.3 + position.x * 3.0)) * (.012 + uGust * ${sway.toFixed(3)}) * position.y * position.y;
          transformed.x += sw; transformed.z += sw * .6;
          transformed.y *= lejos * mix(.14, 1.0, paso);
          transformed.xz *= lejos * mix(.75, 1.0, paso);
        }
        #endif`);
    };
    m.customProgramCacheKey = () => `maleza-${r0}-${r1}-${sway}`;
    return m;
  };
  // junta triángulos con color por cara: oscuro abajo y claro arriba (sombra falsa, sin costo)
  const P = [], C = [];
  let sd = 7; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, r = (a, b) => a + rn() * (b - a);
  const tri = (a, b, c) => { const y = (a[1] + b[1] + c[1]) / 3, k = Math.min(1.12, .34 + .72 * Math.max(0, y)) * r(.86, 1.12); for (const v of [a, b, c]){ P.push(...v); C.push(k, k, k * .95); } };
  const blob = (geo, cx, cy, cz, sx, sy, sz, jit) => {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, k1 = r(0, 6), k2 = r(0, 6);
    const V = i => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + jit * Math.sin(x * 4.1 + k1) * Math.cos(z * 3.7 + y * 2.9 + k2); return [cx + x * sx * n, Math.max(-.02, cy + y * sy * n), cz + z * sz * n]; };
    for (let i = 0; i < p.count; i += 3) tri(V(i), V(i + 1), V(i + 2));
  };
  const done = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.splice(0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.splice(0), 3)); g.computeVertexNormals(); return g; };
  const ICO = new THREE.IcosahedronGeometry(1, 0), OCT = new THREE.OctahedronGeometry(1, 0);

  // matorral: masa de hojas irregular con puntas que salen para todos lados (alto 1, ancho ~1.2; ~32 tris, FrontSide)
  blob(OCT, 0, .30, 0, .60, .36, .56, .28); blob(OCT, .20, .62, .12, .38, .32, .40, .28); blob(OCT, -.24, .52, -.16, .36, .29, .34, .28);
  for (let k = 0; k < 8; k++){
    const a = k / 8 * 6.283 + r(-.2, .2), y = r(.25, .75), w = r(.09, .14), o = .3, l = r(.62, .84), c = Math.cos(a), s = Math.sin(a);
    tri([c * o - s * w, y, s * o + c * w], [c * o + s * w, y, s * o - c * w], [c * l, y + r(.12, .34), s * l]);
  }
  const matorral = new Inst(done(), mat(44, 58, .05, false));

  // renoval: eucalipto joven finito con ramitas de hojas desde abajo (~35 tris, FrontSide)
  { const w = .022; for (let k = 0; k < 3; k++){ const a = k * 2.094, b = a + 2.094, A = [Math.cos(a) * w, 0, Math.sin(a) * w], B = [Math.cos(b) * w, 0, Math.sin(b) * w]; tri(A, B, [.03, .95, 0]); } }
  for (const [a, y, o, s] of [[.4, .26, .17, .20], [2.5, .44, .17, .22], [4.6, .64, .14, .20], [1.4, .84, .06, .15]]) blob(OCT, Math.cos(a) * o, y, Math.sin(a) * o, s, s * .65, s, .25);
  const renoval = new Inst(done(), mat(46, 60, .03, false));

  // helecho / yuyo ancho: hojas arqueadas que salen del centro (12 tris, DoubleSide)
  for (let k = 0; k < 6; k++){
    const a = k / 6 * 6.283 + r(-.25, .25), c = Math.cos(a), s = Math.sin(a), w = r(.13, .19), h = r(.6, 1), l = r(.78, 1.08);
    const A = [-s * .03, 0, c * .03], B = [s * .03, 0, -c * .03], M1 = [c * l * .5 - s * w, h * .85, s * l * .5 + c * w], M2 = [c * l * .5 + s * w, h * .85, s * l * .5 - c * w];
    tri(A, B, M1); tri(M1, M2, [c * l, h * .5, s * l]);
  }
  const helecho = new Inst(done(), mat(26, 38, .06, true));

  const build = () => {
    const out = [];
    for (const [inst, maxD] of [[matorral, 58], [renoval, 60], [helecho, 38]]){
      inst.build(false, 50, 1, false);
      inst.list.length = 0;
      out.push({ list: inst.meshes, maxD, sh: false });
    }
    return out;
  };
  return { U, matorral, renoval, helecho, build };
}
