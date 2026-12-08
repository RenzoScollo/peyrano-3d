// Personaje personalizable (cuerpo, cara, pelo, ropa y accesorios). Lo usan el jugador local, los avatares de los otros
// jugadores online y la vista previa del editor. El "look" es un objeto chico que se guarda en el navegador y viaja por la red.
// Las articulaciones (piernas en y .8, brazos en y 1.4) quedan siempre en el mismo lugar para que las animaciones sigan andando.

export const SKIN_TONES = ['#f6d7c3', '#efc4a4', '#e0b08a', '#c99068', '#a96f47', '#8a5534', '#5f3a22', '#3e2516'];
export const HAIR_COLORS = ['#111111', '#3a2616', '#6b4423', '#a0662e', '#d8b46a', '#ece6d6', '#8a8a8a', '#b83226', '#2f6fb5', '#e85fb0', '#3fa34d'];
export const CLOTH_COLORS = ['#f5f5f2', '#1d1d1f', '#6b7280', '#2f6fb5', '#75aadb', '#1e3a8a', '#d9483b', '#8b1e1e', '#2e9a55', '#1f5f3a', '#e6a817', '#f2c21b',
  '#8b5cf6', '#ec4899', '#f97316', '#7a4b2a', '#c8b28a', '#2b2f3a'];

// opciones de cada parte: [id, nombre para el editor]
export const LOOK_OPTS = {
  hair: [['corto', 'Corto'], ['rapado', 'Rapado'], ['largo', 'Largo'], ['rulos', 'Rulos'], ['colita', 'Colita'], ['cresta', 'Cresta'], ['pelado', 'Pelado']],
  beard: [['ninguna', 'Sin barba'], ['barba', 'Barba'], ['bigote', 'Bigote'], ['candado', 'Candado']],
  glasses: [['ninguno', 'Sin anteojos'], ['sol', 'De sol'], ['lentes', 'Lentes']],
  top: [['remera', 'Remera'], ['musculosa', 'Musculosa'], ['camisa', 'Camisa'], ['buzo', 'Buzo con capucha'], ['campera', 'Campera abierta'], ['camiseta', 'Camiseta de fútbol'], ['traje', 'Saco y corbata'], ['poncho', 'Poncho']],
  pants: [['jean', 'Jean'], ['jogging', 'Jogging'], ['cargo', 'Cargo'], ['short', 'Short'], ['bermuda', 'Bermuda'], ['pollera', 'Pollera']],
  shoes: [['zapatillas', 'Zapatillas'], ['botas', 'Botas'], ['botines', 'Botines'], ['ojotas', 'Ojotas'], ['zapatos', 'Zapatos']],
  hat: [['ninguno', 'Nada'], ['navidad', 'Gorro de Navidad'], ['gorra', 'Gorra'], ['gorra_atras', 'Gorra para atrás'], ['boina', 'Boina'], ['sombrero', 'Sombrero'], ['lana', 'Gorro de lana'], ['casco', 'Casco de moto'], ['vincha', 'Vincha']],
  acc: [['ninguno', 'Nada'], ['mochila', 'Mochila'], ['bufanda', 'Bufanda'], ['cadena', 'Cadenita'], ['rinonera', 'Riñonera'], ['capa', 'Capa'], ['guitarra', 'Guitarra']],
};

export const LOOK_DEFAULT = {
  h: .5, build: .35, belly: 0, muscle: .3, head: .45,
  skin: '#e0b08a', hair: 'corto', hairCol: '#3a2616', beard: 'ninguna', eyeCol: '#111111', glasses: 'ninguno',
  top: 'remera', topCol: '#2f6fb5', top2Col: '#f5f5f2',
  pants: 'jean', pantsCol: '#2b2f3a', pants2Col: '#f5f5f2',
  shoes: 'zapatillas', shoesCol: '#1f1f1f',
  hat: 'navidad', hatCol: '#d62424',
  acc: 'ninguno', accCol: '#7a4b2a',
};
const NUM_KEYS = ['h', 'build', 'belly', 'muscle', 'head'];
const COL_KEYS = ['skin', 'hairCol', 'eyeCol', 'topCol', 'top2Col', 'pantsCol', 'pants2Col', 'shoesCol', 'hatCol', 'accCol'];

// valida un look que vino de afuera (localStorage o la red): lo que no sirve vuelve al valor por defecto
export function cleanLook(o) {
  const L = { ...LOOK_DEFAULT };
  if (!o || typeof o !== 'object') return L;
  for (const k of NUM_KEYS) if (typeof o[k] === 'number' && isFinite(o[k])) L[k] = Math.max(0, Math.min(1, o[k]));
  for (const k of COL_KEYS) if (typeof o[k] === 'string' && /^#[0-9a-f]{6}$/i.test(o[k])) L[k] = o[k].toLowerCase();
  for (const k in LOOK_OPTS) if (LOOK_OPTS[k].some(([id]) => id === o[k])) L[k] = o[k];
  return L;
}
export const encodeLook = L => JSON.stringify(Object.fromEntries(Object.keys(LOOK_DEFAULT).map(k => [k, NUM_KEYS.includes(k) ? +(+L[k]).toFixed(2) : L[k]])));
export function decodeLook(s) { try { return cleanLook(JSON.parse(s)); } catch (e) { return { ...LOOK_DEFAULT }; } }

export function randomLook(shirt) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const opt = k => pick(LOOK_OPTS[k])[0];
  return cleanLook({
    h: Math.random(), build: Math.random(), belly: Math.random() < .3 ? Math.random() : 0, muscle: Math.random(), head: .25 + Math.random() * .4,
    skin: pick(SKIN_TONES), hair: opt('hair'), hairCol: pick(HAIR_COLORS), beard: Math.random() < .55 ? 'ninguna' : opt('beard'), eyeCol: pick(['#111111', '#3b2a1a', '#2f6fb5', '#2e9a55']),
    glasses: Math.random() < .7 ? 'ninguno' : opt('glasses'),
    top: opt('top'), topCol: shirt || pick(CLOTH_COLORS), top2Col: pick(CLOTH_COLORS),
    pants: opt('pants'), pantsCol: pick(CLOTH_COLORS), pants2Col: pick(CLOTH_COLORS),
    shoes: opt('shoes'), shoesCol: pick(CLOTH_COLORS),
    hat: Math.random() < .35 ? 'ninguno' : opt('hat'), hatCol: pick(CLOTH_COLORS),
    acc: Math.random() < .5 ? 'ninguno' : opt('acc'), accCol: pick(CLOTH_COLORS),
  });
}

// arma un personaje nuevo: { g, legL, legR, armL, armR, shirtMat, look }
export function buildAvatar(THREE, lam, look, shadows = true) {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';   // backflip: primero hacia dónde mira, después la vuelta
  const av = { g, body: null, legL: null, legR: null, armL: null, armR: null, shirtMat: null, look: null };
  applyLook(THREE, lam, av, look, shadows);
  return av;
}

// cambia la pinta de un personaje ya armado (rearma solo el cuerpo: lo que tenga colgado, como el lanzacohetes, queda)
export function applyLook(THREE, lam, av, look, shadows = true) {
  const L = cleanLook(look);
  if (av.body) {
    av.g.remove(av.body);
    av.body.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } });
    for (const m of av._mats || []) m.dispose();
  }
  const mats = new Map(), all = [];
  const M = c => { let m = mats.get(c); if (!m) { m = lam({ color: c }); mats.set(c, m); all.push(m); } return m; };
  const body = new THREE.Group();
  const box = (w, h, d, c, x, y, z, parent = body, rx = 0, ry = 0, rz = 0) => {
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? M(c) : c);
    me.position.set(x, y, z); if (rx || ry || rz) me.rotation.set(rx, ry, rz);
    me.castShadow = shadows; parent.add(me); return me;
  };
  const skin = L.skin, top = L.topCol, top2 = L.top2Col, pants = L.pantsCol, pants2 = L.pants2Col, shoe = L.shoesCol, hairC = L.hairCol;
  // camisa: material propio, así el color de la remera se puede tocar aparte (ragdoll, color del nombre)
  const shirtMat = lam({ color: top }); all.push(shirtMat);

  // ---------- proporciones ----------
  const tw = .44 + .18 * L.build, td = .25 + .06 * L.build + .09 * L.belly;
  const armT = .12 + .06 * L.muscle + .02 * L.build, legT = .19 + .05 * L.build;
  const ax = tw / 2 + armT / 2 + .015, lx = Math.min(tw * .27, tw / 2 - legT / 2 + .01);

  // ---------- torso ----------
  const T = L.top;
  if (T === 'musculosa') {
    box(tw, .5, td, shirtMat, 0, 1.06, 0);
    box(tw, .12, td - .01, skin, 0, 1.37, 0);
    box(tw * .22, .12, td + .005, shirtMat, -tw * .3, 1.37, 0); box(tw * .22, .12, td + .005, shirtMat, tw * .3, 1.37, 0);   // breteles
  } else box(tw, .62, td, shirtMat, 0, 1.12, 0);
  if (L.belly > .2) box(tw * .78, .26, .08 * L.belly, shirtMat, 0, 1.0, td / 2 + .03 * L.belly);   // pancita
  const fz = td / 2 + .004 + (L.belly > .2 ? .07 * L.belly : 0);   // frente de la ropa
  if (T === 'camisa') {
    box(.025, .56, .012, top2, 0, 1.1, td / 2 + .004);
    for (let i = 0; i < 4; i++) box(.03, .03, .014, '#e8e8e8', 0, 1.33 - i * .13, td / 2 + .008);
    box(.12, .06, .04, top2, -.07, 1.42, td / 2 - .01, body, 0, 0, .35); box(.12, .06, .04, top2, .07, 1.42, td / 2 - .01, body, 0, 0, -.35);
  } else if (T === 'buzo') {
    box(.36, .2, .1, shirtMat, 0, 1.4, -td / 2 - .04);                      // capucha
    box(tw * .62, .15, .015, top2, 0, .97, fz);                             // bolsillo canguro
    box(.012, .14, .012, top2, -.05, 1.34, td / 2 + .006); box(.012, .14, .012, top2, .05, 1.34, td / 2 + .006);   // cordones
  } else if (T === 'campera') {
    box(.13, .6, .012, top2, 0, 1.12, td / 2 + .003);                       // remera de abajo
    box(.015, .6, .016, '#c0c0c0', -.072, 1.12, td / 2 + .005); box(.015, .6, .016, '#c0c0c0', .072, 1.12, td / 2 + .005);   // cierres
    box(tw + .02, .07, td + .02, shirtMat, 0, .83, 0);                      // elástico de abajo
  } else if (T === 'camiseta') {
    for (const x of [-tw * .3, 0, tw * .3]) { box(.065, .62, .012, top2, x, 1.12, td / 2 + .003); box(.065, .62, .012, top2, x, 1.12, -td / 2 - .003); }
    box(.16, .05, .02, top2, 0, 1.42, td / 2 + .005);
  } else if (T === 'traje') {
    box(.16, .3, .012, '#f5f5f2', 0, 1.28, td / 2 + .003);                  // camisa blanca en V
    box(.05, .3, .016, top2, 0, 1.22, td / 2 + .007);                       // corbata
    box(.07, .05, .018, top2, 0, 1.39, td / 2 + .008);
    box(.03, .03, .016, '#d4af37', 0, 1.02, td / 2 + .006);
  } else if (T === 'poncho') {
    box(tw + .2, .42, td + .14, shirtMat, 0, 1.2, 0);
    for (const y of [1.06, 1.22]) box(tw + .21, .04, td + .15, top2, 0, y, 0);
  }

  // ---------- cadera / pantalón ----------
  if (L.pants === 'pollera') box(tw + .06, .34, td + .08, pants, 0, .72, 0);
  else box(tw - .02, .12, td - .01, pants, 0, .82, 0);

  // ---------- cabeza ----------
  const head = new THREE.Group(); head.position.set(0, 1.47, 0); head.scale.setScalar(.85 + .35 * L.head); body.add(head);
  const hb = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0) => box(w, h, d, c, x, y, z, head, rx, ry, rz);
  hb(.3, .32, .3, skin, 0, .16, 0);
  hb(.06, .05, .02, L.eyeCol, -.07, .19, .155); hb(.06, .05, .02, L.eyeCol, .07, .19, .155);
  hb(.04, .05, .03, skin, 0, .12, .16);   // nariz
  // pelo (el casco lo tapa)
  if (L.hat !== 'casco') {
    const H = L.hair;
    if (H === 'corto' || H === 'colita') { hb(.324, .1, .33, hairC, 0, .355, -.005); hb(.316, .2, .06, hairC, 0, .21, -.162); }
    if (H === 'colita') hb(.09, .26, .09, hairC, 0, .14, -.22);
    if (H === 'rapado') hb(.31, .03, .31, hairC, 0, .33, 0);
    if (H === 'largo') { hb(.324, .1, .33, hairC, 0, .355, -.005); hb(.33, .46, .07, hairC, 0, .12, -.165); hb(.04, .3, .26, hairC, -.165, .2, -.02); hb(.04, .3, .26, hairC, .165, .2, -.02); }
    if (H === 'rulos') { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) hb(.13, .12, .13, hairC, -.11 + i * .11, .36 + ((i + j) % 2) * .03, -.11 + j * .11); hb(.33, .18, .08, hairC, 0, .24, -.16); }
    if (H === 'cresta') { hb(.07, .15, .3, hairC, 0, .39, -.01); hb(.31, .02, .31, hairC, 0, .325, 0); }
  }
  if (L.beard === 'barba') { hb(.31, .12, .05, hairC, 0, .04, .14); hb(.04, .16, .2, hairC, -.15, .1, .05); hb(.04, .16, .2, hairC, .15, .1, .05); hb(.16, .03, .02, hairC, 0, .095, .162); }
  if (L.beard === 'bigote' || L.beard === 'candado') hb(.15, .035, .02, hairC, 0, .095, .162);
  if (L.beard === 'candado') hb(.1, .08, .03, hairC, 0, .02, .155);
  if (L.glasses === 'sol') { hb(.1, .065, .02, '#0b0b0b', -.07, .19, .168); hb(.1, .065, .02, '#0b0b0b', .07, .19, .168); hb(.32, .02, .02, '#0b0b0b', 0, .215, .168); }
  if (L.glasses === 'lentes') { for (const x of [-.07, .07]) { hb(.1, .015, .015, '#202020', x, .222, .168); hb(.1, .015, .015, '#202020', x, .158, .168); hb(.015, .07, .015, '#202020', x - .05, .19, .168); hb(.015, .07, .015, '#202020', x + .05, .19, .168); } }
  // gorros
  const hat = L.hatCol, Ht = L.hat;
  if (Ht === 'navidad') { hb(.36, .08, .37, '#f5f5f2', 0, .405, -.005); hb(.30, .12, .30, hat, 0, .495, -.02); hb(.22, .12, .22, hat, .02, .6, -.06); hb(.13, .11, .14, hat, .06, .68, -.12); hb(.09, .10, .09, hat, .10, .64, -.18); hb(.11, .11, .11, '#f5f5f2', .12, .57, -.21); }
  if (Ht === 'gorra' || Ht === 'gorra_atras') { hb(.34, .13, .34, hat, 0, .39, 0); hb(.3, .025, .17, hat, 0, .335, Ht === 'gorra' ? .23 : -.23); hb(.05, .03, .05, hat, 0, .47, 0); }
  if (Ht === 'boina') { hb(.38, .07, .37, hat, .02, .385, 0, 0, 0, -.12); hb(.04, .04, .04, hat, 0, .43, 0); }
  if (Ht === 'sombrero') { hb(.62, .03, .62, hat, 0, .35, 0); hb(.34, .17, .34, hat, 0, .45, 0); hb(.35, .04, .35, '#1d1d1f', 0, .385, 0); }
  if (Ht === 'lana') { hb(.34, .17, .34, hat, 0, .39, 0); hb(.35, .06, .35, L.top2Col, 0, .32, 0); hb(.11, .11, .11, '#f5f5f2', 0, .52, 0); }
  if (Ht === 'casco') { hb(.4, .4, .4, hat, 0, .19, -.01); hb(.33, .13, .02, '#121418', 0, .2, .2); hb(.41, .05, .41, '#1d1d1f', 0, .0, -.01); }
  if (Ht === 'vincha') hb(.33, .05, .33, hat, 0, .27, 0);

  // ---------- brazos ----------
  const sleeve = (T === 'musculosa') ? 0 : (T === 'remera' || T === 'camiseta') ? 1 : 2;   // 0 sin manga · 1 corta · 2 larga
  const limb = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); return p; };
  const armL = limb(-ax, 1.4), armR = limb(ax, 1.4);
  for (const A of [armL, armR]) {
    const up = sleeve === 0 ? skin : (T === 'poncho' ? shirtMat : shirtMat), low = sleeve === 2 ? (T === 'poncho' ? skin : shirtMat) : skin;
    box(armT, .28, armT + .03, up, 0, -.14, 0, A);
    box(armT - .01, .28, armT + .02, low, 0, -.41, 0, A);
    box(.13, .14, .14, skin, 0, -.62, 0, A);
    if (T === 'camiseta' || T === 'remera') box(armT + .01, .04, armT + .04, T === 'camiseta' ? top2 : shirtMat, 0, -.27, 0, A);   // ribete de la manga
  }
  // ---------- piernas ----------
  const legL = limb(-lx, .8), legR = limb(lx, .8);
  const P = L.pants;
  for (const [Lg, side] of [[legL, -1], [legR, 1]]) {
    const upC = P === 'pollera' ? skin : pants, lowC = (P === 'short' || P === 'pollera') ? skin : pants;
    box(legT, .36, legT + .02, upC, 0, -.18, 0, Lg);
    if (P === 'bermuda') { box(legT, .14, legT + .02, pants, 0, -.43, 0, Lg); box(legT - .01, .2, legT + .01, skin, 0, -.6, 0, Lg); }
    else box(legT - (lowC === skin ? .015 : 0), .34, legT + .02 - (lowC === skin ? .02 : 0), lowC, 0, -.53, 0, Lg);
    if (P === 'jogging') box(.02, .66, .05, pants2, side * (legT / 2 + .003), -.36, 0, Lg);
    if (P === 'cargo') box(.025, .14, .12, pants, side * (legT / 2 + .012), -.38, 0, Lg);
    if (P === 'jean') box(legT + .006, .03, legT + .026, pants2 === '#f5f5f2' ? '#8a6a3a' : pants2, 0, -.02, 0, Lg);   // cinto
    // calzado
    const S = L.shoes;
    if (S === 'botas') { box(.23, .26, .3, shoe, 0, -.67, .02, Lg); box(.235, .03, .32, '#1d1d1f', 0, -.785, .03, Lg); }
    else if (S === 'ojotas') { box(.19, .07, .28, skin, 0, -.765, .04, Lg); box(.22, .02, .31, shoe, 0, -.795, .04, Lg); box(.02, .03, .1, shoe, 0, -.74, .1, Lg); }
    else if (S === 'botines') { box(.22, .1, .32, shoe, 0, -.75, .04, Lg); for (const z of [-.08, .04, .14]) box(.05, .03, .04, '#e8e8e8', 0, -.805, z, Lg); }
    else if (S === 'zapatos') { box(.21, .09, .33, shoe, 0, -.755, .05, Lg); box(.215, .02, .34, '#120c08', 0, -.795, .05, Lg); }
    else { box(.22, .1, .32, shoe, 0, -.75, .04, Lg); box(.23, .03, .33, '#f2f2f2', 0, -.79, .04, Lg); }
  }

  // ---------- accesorios ----------
  const acc = L.accCol, A = L.acc;
  if (A === 'mochila') { box(.36, .44, .16, acc, 0, 1.12, -td / 2 - .08); box(.3, .14, .04, acc, 0, 1.0, -td / 2 - .175); for (const x of [-.13, .13]) box(.04, .5, .02, '#1d1d1f', x, 1.15, td / 2 + .006); }
  if (A === 'bufanda') { box(tw - .02, .1, td + .07, acc, 0, 1.44, 0); box(.1, .34, .04, acc, .1, 1.24, td / 2 + .035); box(.11, .04, .05, '#f5f5f2', .1, 1.09, td / 2 + .035); }
  if (A === 'cadena') { box(.2, .02, .012, '#d4af37', 0, 1.36, td / 2 + .006, body, 0, 0, 0); box(.05, .06, .015, '#d4af37', 0, 1.3, td / 2 + .008); }
  if (A === 'rinonera') { box(.32, .11, .08, acc, .02, .9, td / 2 + .04, body, 0, 0, -.12); box(tw + .02, .03, td + .02, '#1d1d1f', 0, .9, 0); }
  if (A === 'capa') { box(tw + .1, .98, .03, acc, 0, .96, -td / 2 - .03); box(tw + .04, .06, td + .03, acc, 0, 1.43, 0); }
  if (A === 'guitarra') { const gg = new THREE.Group(); gg.position.set(0, 1.05, -td / 2 - .09); gg.rotation.z = .55; body.add(gg); box(.34, .4, .1, acc, 0, -.18, 0, gg); box(.26, .2, .1, acc, 0, .1, 0, gg); box(.06, .52, .04, '#3a2616', 0, .44, 0, gg); box(.03, .52, .01, '#dcdcdc', 0, .2, -.055, gg); }

  av.g.add(body);
  av.g.scale.setScalar(1.8 / 1.875 * (.88 + .24 * L.h));   // 1,80 m con altura media (de 1,58 a 2 m)
  Object.assign(av, { body, legL, legR, armL, armR, shirtMat, look: L, _mats: all });
  return av;
}
