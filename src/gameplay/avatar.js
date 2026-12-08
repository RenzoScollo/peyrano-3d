// Personaje personalizable (cuerpo, cara, pelo, ropa, estampados, tatuajes y accesorios). Lo usan el jugador local, los
// avatares de los otros jugadores online y la vista previa del editor. El "look" es un objeto chico que se guarda en el
// navegador y viaja por la red. Las articulaciones (piernas en y .8, brazos en y 1.4) quedan siempre en el mismo lugar
// para que las animaciones sigan andando.

export const SKIN_TONES = ['#f6d7c3', '#efc4a4', '#e0b08a', '#c99068', '#a96f47', '#8a5534', '#5f3a22', '#3e2516'];
export const HAIR_COLORS = ['#111111', '#3a2616', '#6b4423', '#a0662e', '#d8b46a', '#ece6d6', '#8a8a8a', '#b83226', '#2f6fb5', '#e85fb0', '#3fa34d', '#8b5cf6'];
export const CLOTH_COLORS = ['#f5f5f2', '#1d1d1f', '#6b7280', '#2f6fb5', '#75aadb', '#1e3a8a', '#d9483b', '#8b1e1e', '#2e9a55', '#1f5f3a', '#e6a817', '#f2c21b',
  '#8b5cf6', '#ec4899', '#f97316', '#7a4b2a', '#c8b28a', '#2b2f3a', '#14b8a6', '#a3e635'];

// opciones de cada parte: [id, nombre para el editor]
export const LOOK_OPTS = {
  hair: [['corto', 'Corto'], ['rapado', 'Rapado'], ['flequillo', 'Flequillo'], ['costado', 'Raya al costado'], ['largo', 'Largo'], ['rulos', 'Rulos'], ['afro', 'Afro'],
    ['colita', 'Colita'], ['rodete', 'Rodete'], ['trenzas', 'Trenzas'], ['cresta', 'Cresta'], ['pelado', 'Pelado']],
  beard: [['ninguna', 'Sin barba'], ['barba', 'Barba'], ['barbalarga', 'Barba larga'], ['bigote', 'Bigote'], ['candado', 'Candado'], ['patillas', 'Patillas']],
  face: [['ninguno', 'Nada'], ['pecas', 'Pecas'], ['rubor', 'Cachetes colorados'], ['pintura', 'Cara pintada'], ['cicatriz', 'Cicatriz'], ['lunar', 'Lunar'], ['lagrima', 'Tatuaje lágrima']],
  glasses: [['ninguno', 'Sin anteojos'], ['sol', 'De sol'], ['lentes', 'Lentes'], ['aviador', 'Aviador'], ['antiparras', 'Antiparras'], ['parche', 'Parche de pirata'], ['monoculo', 'Monóculo']],
  top: [['remera', 'Remera'], ['musculosa', 'Musculosa'], ['chomba', 'Chomba'], ['camisa', 'Camisa'], ['hawaiana', 'Camisa hawaiana'], ['buzo', 'Buzo con capucha'],
    ['campera', 'Campera abierta'], ['inflable', 'Campera inflable'], ['chaleco', 'Chaleco'], ['camiseta', 'Camiseta de fútbol'], ['traje', 'Saco y corbata'],
    ['guardapolvo', 'Guardapolvo'], ['delantal', 'Delantal'], ['poncho', 'Poncho']],
  pattern: [['liso', 'Liso'], ['rayas', 'Rayas'], ['cuadros', 'Cuadros'], ['lunares', 'Lunares'], ['escudo', 'Escudo en el pecho'], ['rayo', 'Rayo'], ['numero', 'Número en la espalda']],
  pants: [['jean', 'Jean'], ['roto', 'Jean roto'], ['jogging', 'Jogging'], ['cargo', 'Cargo'], ['calza', 'Calza'], ['bombacha', 'Bombacha de campo'], ['short', 'Short'], ['bermuda', 'Bermuda'], ['pollera', 'Pollera']],
  shoes: [['zapatillas', 'Zapatillas'], ['botas', 'Botas'], ['botines', 'Botines'], ['alpargatas', 'Alpargatas'], ['zapatos', 'Zapatos'], ['pantuflas', 'Pantuflas'], ['ojotas', 'Ojotas']],
  hat: [['ninguno', 'Nada'], ['navidad', 'Gorro de Navidad'], ['gorra', 'Gorra'], ['gorra_atras', 'Gorra para atrás'], ['boina', 'Boina'], ['sombrero', 'Sombrero'],
    ['pescador', 'Gorro piluso'], ['lana', 'Gorro de lana'], ['galera', 'Galera'], ['chef', 'Gorro de chef'], ['pirata', 'Sombrero pirata'], ['vikingo', 'Casco vikingo'],
    ['corona', 'Corona'], ['casco', 'Casco de moto'], ['auriculares', 'Auriculares'], ['orejas', 'Orejas de gato'], ['vincha', 'Vincha']],
  mask: [['ninguna', 'Nada'], ['barbijo', 'Barbijo'], ['bandana', 'Bandana'], ['luchador', 'Máscara de luchador'], ['payaso', 'Nariz de payaso']],
  neck: [['ninguno', 'Nada'], ['bufanda', 'Bufanda'], ['cadena', 'Cadenita'], ['panuelo', 'Pañuelo gaucho'], ['pajarita', 'Moñito'], ['flores', 'Collar de flores'], ['medalla', 'Medalla']],
  acc: [['ninguno', 'Nada'], ['mochila', 'Mochila'], ['rinonera', 'Riñonera'], ['capa', 'Capa'], ['guitarra', 'Guitarra'], ['alas', 'Alas de ángel'], ['murcielago', 'Alas de murciélago'], ['tanque', 'Tanque de buceo']],
  hand: [['ninguno', 'Nada'], ['mate', 'Mate'], ['termo', 'Termo'], ['choripan', 'Choripán'], ['pelota', 'Pelota'], ['celular', 'Celular'], ['linterna', 'Linterna'], ['paraguas', 'Paraguas']],
  gloves: [['ninguno', 'Nada'], ['guantes', 'Guantes'], ['boxeo', 'Guantes de boxeo'], ['munequeras', 'Muñequeras']],
  tattoo: [['ninguno', 'Nada'], ['brazo', 'Brazo derecho'], ['tribal', 'Tribal en los dos brazos'], ['corazon', 'Corazón'], ['ancla', 'Ancla']],
};

export const LOOK_DEFAULT = {
  h: .5, build: .35, belly: 0, muscle: .3, head: .45, num: .1,
  skin: '#e0b08a', hair: 'corto', hairCol: '#3a2616', beard: 'ninguna', eyeCol: '#111111', glasses: 'ninguno', face: 'ninguno',
  top: 'remera', pattern: 'liso', topCol: '#2f6fb5', top2Col: '#f5f5f2',
  pants: 'jean', pantsCol: '#2b2f3a', pants2Col: '#f5f5f2',
  shoes: 'zapatillas', shoesCol: '#1f1f1f',
  hat: 'navidad', hatCol: '#d62424', mask: 'ninguna', maskCol: '#f5f5f2',
  neck: 'ninguno', neckCol: '#d9483b', acc: 'ninguno', accCol: '#7a4b2a', hand: 'ninguno', gloves: 'ninguno', gloveCol: '#1d1d1f', tattoo: 'ninguno',
};
const NUM_KEYS = ['h', 'build', 'belly', 'muscle', 'head', 'num'];
const COL_KEYS = ['skin', 'hairCol', 'eyeCol', 'topCol', 'top2Col', 'pantsCol', 'pants2Col', 'shoesCol', 'hatCol', 'maskCol', 'neckCol', 'accCol', 'gloveCol'];
// lo que antes iba en "accesorio" y ahora va en el cuello (looks guardados con la versión anterior)
const OLD_NECK = { bufanda: 1, cadena: 1 };

// valida un look que vino de afuera (localStorage o la red): lo que no sirve vuelve al valor por defecto
export function cleanLook(o) {
  const L = { ...LOOK_DEFAULT };
  if (!o || typeof o !== 'object') return L;
  for (const k of NUM_KEYS) if (typeof o[k] === 'number' && isFinite(o[k])) L[k] = Math.max(0, Math.min(1, o[k]));
  for (const k of COL_KEYS) if (typeof o[k] === 'string' && /^#[0-9a-f]{6}$/i.test(o[k])) L[k] = o[k].toLowerCase();
  for (const k in LOOK_OPTS) if (LOOK_OPTS[k].some(([id]) => id === o[k])) L[k] = o[k];
  if (OLD_NECK[o.acc] && o.neck === undefined) { L.neck = o.acc; L.neckCol = L.accCol; }
  return L;
}
export const encodeLook = L => JSON.stringify(Object.fromEntries(Object.keys(LOOK_DEFAULT).map(k => [k, NUM_KEYS.includes(k) ? +(+L[k]).toFixed(2) : L[k]])));
export function decodeLook(s) { try { return cleanLook(JSON.parse(s)); } catch (e) { return { ...LOOK_DEFAULT }; } }
export const shirtNumber = L => Math.round(L.num * 99);

export function randomLook(shirt) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const opt = k => pick(LOOK_OPTS[k])[0];
  const some = (k, p, none) => Math.random() < p ? opt(k) : none;
  return cleanLook({
    h: Math.random(), build: Math.random(), belly: Math.random() < .3 ? Math.random() : 0, muscle: Math.random(), head: .25 + Math.random() * .4, num: Math.random(),
    skin: pick(SKIN_TONES), hair: opt('hair'), hairCol: pick(HAIR_COLORS), beard: some('beard', .45, 'ninguna'), eyeCol: pick(['#111111', '#3b2a1a', '#2f6fb5', '#2e9a55']),
    glasses: some('glasses', .3, 'ninguno'), face: some('face', .3, 'ninguno'),
    top: opt('top'), pattern: some('pattern', .45, 'liso'), topCol: shirt || pick(CLOTH_COLORS), top2Col: pick(CLOTH_COLORS),
    pants: opt('pants'), pantsCol: pick(CLOTH_COLORS), pants2Col: pick(CLOTH_COLORS),
    shoes: opt('shoes'), shoesCol: pick(CLOTH_COLORS),
    hat: some('hat', .6, 'ninguno'), hatCol: pick(CLOTH_COLORS), mask: some('mask', .12, 'ninguna'), maskCol: pick(CLOTH_COLORS),
    neck: some('neck', .3, 'ninguno'), neckCol: pick(CLOTH_COLORS), acc: some('acc', .35, 'ninguno'), accCol: pick(CLOTH_COLORS),
    hand: some('hand', .3, 'ninguno'), gloves: some('gloves', .15, 'ninguno'), gloveCol: pick(CLOTH_COLORS), tattoo: some('tattoo', .2, 'ninguno'),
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

// número de la camiseta dibujado en una textura (solo en el navegador)
function numberMat(THREE, n, col, bg) {
  if (typeof document === 'undefined' || !THREE.CanvasTexture) return null;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, 128, 128);
  c.fillStyle = col; c.font = '900 96px Arial Black, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(n), 64, 70);
  const tex = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

// cambia la pinta de un personaje ya armado (rearma solo el cuerpo: lo que tenga colgado, como el lanzacohetes, queda)
export function applyLook(THREE, lam, av, look, shadows = true) {
  const L = cleanLook(look);
  if (av.body) {
    av.g.remove(av.body);
    av.body.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
    for (const m of av._mats || []) { m.map?.dispose?.(); m.dispose(); }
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
  const WHITE = '#f5f5f2', BLACK = '#1d1d1f', GOLD = '#d4af37', INK = '#24324f';
  // remera: material propio, así el color de la remera se puede tocar aparte (ragdoll, color del nombre)
  const shirtMat = lam({ color: top }); all.push(shirtMat);

  // ---------- proporciones ----------
  const tw = .44 + .18 * L.build, td = .25 + .06 * L.build + .09 * L.belly;
  const armT = .12 + .06 * L.muscle + .02 * L.build, legT = .19 + .05 * L.build;
  const ax = tw / 2 + armT / 2 + .015, lx = Math.min(tw * .27, tw / 2 - legT / 2 + .01);
  const T = L.top;

  // ---------- torso ----------
  let TW = tw, TD = td;   // medida de la tela de afuera (para los estampados)
  if (T === 'musculosa') {
    box(tw, .5, td, shirtMat, 0, 1.06, 0);
    box(tw, .12, td - .01, skin, 0, 1.37, 0);
    box(tw * .22, .12, td + .005, shirtMat, -tw * .3, 1.37, 0); box(tw * .22, .12, td + .005, shirtMat, tw * .3, 1.37, 0);   // breteles
  } else if (T === 'inflable') {
    TW = tw + .08; TD = td + .08;
    box(TW, .64, TD, shirtMat, 0, 1.12, 0);
    for (const y of [.92, 1.08, 1.24]) box(TW + .02, .035, TD + .02, top2, 0, y, 0);   // costuras de los gajos
    box(.015, .62, .02, '#c0c0c0', 0, 1.12, TD / 2 + .005);
    box(TW - .06, .1, TD - .02, shirtMat, 0, 1.47, 0);   // cuello alto
  } else if (T === 'chaleco') {
    box(tw, .62, td, top2, 0, 1.12, 0);                                     // camisa de abajo
    TW = tw + .012; TD = td + .012;
    box(TW, .6, TD, shirtMat, 0, 1.1, -.0);
    box(.11, .58, .014, top2, 0, 1.12, TD / 2 + .001);                     // abierto adelante
    for (let i = 0; i < 3; i++) box(.025, .025, .016, '#c0c0c0', .07, 1.22 - i * .12, TD / 2 + .004);
  } else box(tw, .62, td, shirtMat, 0, 1.12, 0);
  if (L.belly > .2) box(tw * .78, .26, .08 * L.belly, shirtMat, 0, 1.0, td / 2 + .03 * L.belly);   // pancita
  const fz = TD / 2 + .004 + (L.belly > .2 && T !== 'inflable' ? .07 * L.belly : 0);   // frente de la ropa

  // ---------- estampados (en la tela de arriba, con el color de detalles) ----------
  const PT = (T === 'traje' || T === 'poncho' || T === 'delantal') ? 'liso' : (T === 'hawaiana' ? 'flores' : L.pattern);
  const yTop = T === 'musculosa' ? 1.27 : 1.36;
  if (PT === 'rayas') for (let y = .9; y <= yTop; y += .12) box(TW + .006, .05, TD + .006, top2, 0, y, 0);
  if (PT === 'cuadros') {
    for (let y = .9; y <= yTop; y += .14) box(TW + .006, .035, TD + .006, top2, 0, y, 0);
    for (const x of [-TW * .33, 0, TW * .33]) { box(.035, yTop - .82, .012, top2, x, (yTop + .82) / 2, fz); box(.035, yTop - .82, .012, top2, x, (yTop + .82) / 2, -TD / 2 - .004); }
  }
  if (PT === 'lunares' || PT === 'flores') {
    const c2 = PT === 'flores' ? [top2, WHITE, '#f97316'] : [top2];
    let i = 0;
    for (let y = .9; y <= yTop; y += .11) for (let x = -TW / 2 + .07; x <= TW / 2 - .05; x += .11) {
      const ox = ((Math.round(y * 100) / 11) % 2) * .05, c = c2[i++ % c2.length], s = PT === 'flores' ? .06 : .045;
      box(s, s, .012, c, x + ox, y, fz); box(s, s, .012, c, x + ox, y, -TD / 2 - .004);
    }
  }
  if (PT === 'escudo') { box(.11, .13, .012, top2, -TW * .22, 1.27, fz); box(.07, .08, .014, top, -TW * .22, 1.275, fz + .002); box(.03, .03, .016, top2, -TW * .22, 1.275, fz + .004); }
  if (PT === 'rayo') { box(.05, .2, .012, top2, .03, 1.24, fz, body, 0, 0, -.45); box(.16, .04, .012, top2, 0, 1.14, fz); box(.05, .2, .012, top2, -.03, 1.04, fz, body, 0, 0, -.45); }
  if (PT === 'numero' || T === 'camiseta') {
    const nm = numberMat(THREE, shirtNumber(L), top2, top);
    if (nm) { all.push(nm); box(TW * .62, .3, .012, nm, 0, 1.18, -TD / 2 - .005, body, 0, Math.PI, 0); }
  }

  // ---------- detalles de cada prenda ----------
  if (T === 'camisa' || T === 'hawaiana') {
    box(.025, .56, .012, T === 'camisa' ? top2 : top, 0, 1.1, fz);
    for (let i = 0; i < 4; i++) box(.03, .03, .014, '#e8e8e8', 0, 1.33 - i * .13, fz + .004);
    const cc = T === 'camisa' ? top2 : top;
    box(.12, .06, .04, cc, -.07, 1.42, td / 2 - .01, body, 0, 0, .35); box(.12, .06, .04, cc, .07, 1.42, td / 2 - .01, body, 0, 0, -.35);
  } else if (T === 'chomba') {
    box(.05, .16, .012, top2, 0, 1.34, fz);
    for (let i = 0; i < 2; i++) box(.025, .025, .015, WHITE, 0, 1.38 - i * .07, fz + .004);
    box(.13, .05, .05, top2, -.07, 1.43, td / 2 - .015, body, 0, 0, .3); box(.13, .05, .05, top2, .07, 1.43, td / 2 - .015, body, 0, 0, -.3);
    box(tw + .006, .04, td + .006, top2, 0, .84, 0);
  } else if (T === 'buzo') {
    box(.36, .2, .1, shirtMat, 0, 1.4, -td / 2 - .04);                      // capucha
    box(tw * .62, .15, .015, top2, 0, .97, fz);                             // bolsillo canguro
    box(.012, .14, .012, top2, -.05, 1.34, fz + .002); box(.012, .14, .012, top2, .05, 1.34, fz + .002);   // cordones
  } else if (T === 'campera') {
    box(.13, .6, .012, top2, 0, 1.12, fz - .001);                           // remera de abajo
    box(.015, .6, .016, '#c0c0c0', -.072, 1.12, fz + .001); box(.015, .6, .016, '#c0c0c0', .072, 1.12, fz + .001);   // cierres
    box(tw + .02, .07, td + .02, shirtMat, 0, .83, 0);                      // elástico de abajo
  } else if (T === 'camiseta') {
    for (const x of [-tw * .3, 0, tw * .3]) box(.065, .62, .012, top2, x, 1.12, fz - .001);
    box(.16, .05, .02, top2, 0, 1.42, td / 2 + .005);
  } else if (T === 'traje') {
    box(.16, .3, .012, WHITE, 0, 1.28, fz - .001);                          // camisa blanca en V
    box(.05, .3, .016, top2, 0, 1.22, fz + .003);                           // corbata
    box(.07, .05, .018, top2, 0, 1.39, fz + .004);
    box(.03, .03, .016, GOLD, 0, 1.02, fz + .002);
  } else if (T === 'guardapolvo') {
    box(tw + .04, .36, td + .04, shirtMat, 0, .66, 0);                      // largo hasta las rodillas
    box(.018, .9, .014, '#e2e2e2', 0, .9, fz + .02);
    for (let i = 0; i < 5; i++) box(.03, .03, .016, '#e2e2e2', .045, 1.3 - i * .14, fz + .02);
    box(.14, .06, .045, shirtMat, -.075, 1.42, td / 2 - .01, body, 0, 0, .35); box(.14, .06, .045, shirtMat, .075, 1.42, td / 2 - .01, body, 0, 0, -.35);
    box(.1, .1, .012, top2, -tw * .24, 1.0, fz + .02);                     // bolsillo
  } else if (T === 'delantal') {
    box(tw * .8, .74, .014, top2, 0, 1.0, fz);
    box(tw * .5, .12, .016, top, 0, .86, fz + .003);                        // bolsillo
    box(.03, .2, .012, top2, -tw * .25, 1.42, td / 2 + .002); box(.03, .2, .012, top2, tw * .25, 1.42, td / 2 + .002);
    box(tw + .006, .035, td + .006, top2, 0, 1.0, 0);                      // tira atada atrás
  } else if (T === 'poncho') {
    box(tw + .2, .42, td + .14, shirtMat, 0, 1.2, 0);
    for (const y of [1.06, 1.22]) box(tw + .21, .04, td + .15, top2, 0, y, 0);
  }

  // ---------- cadera / pantalón ----------
  if (L.pants === 'pollera') box(tw + .06, .34, td + .08, pants, 0, .72, 0);
  else if (T !== 'guardapolvo') box(tw - .02, .12, td - .01, pants, 0, .82, 0);

  // ---------- cabeza ----------
  const head = new THREE.Group(); head.position.set(0, 1.47, 0); head.scale.setScalar(.85 + .35 * L.head); body.add(head);
  const hb = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0) => box(w, h, d, c, x, y, z, head, rx, ry, rz);
  hb(.3, .32, .3, skin, 0, .16, 0);
  hb(.06, .05, .02, L.eyeCol, -.07, .19, .155); hb(.06, .05, .02, L.eyeCol, .07, .19, .155);
  hb(.04, .05, .03, skin, 0, .12, .16);   // nariz
  // marcas en la cara
  const F = L.face;
  if (F === 'pecas') for (const [x, y] of [[-.1, .13], [-.075, .115], [-.115, .105], [.1, .13], [.075, .115], [.115, .105], [-.03, .14], [.03, .14]]) hb(.015, .015, .01, '#a0623a', x, y, .152);
  if (F === 'rubor') { hb(.06, .035, .01, '#e57373', -.095, .12, .152); hb(.06, .035, .01, '#e57373', .095, .12, .152); }
  if (F === 'pintura') { for (const x of [-.095, .095]) { hb(.06, .022, .01, top, x, .14, .152); hb(.06, .022, .01, top2, x, .115, .152); } }
  if (F === 'cicatriz') { hb(.015, .12, .01, '#9b4a3c', .085, .18, .153, 0, 0, .35); for (const y of [.15, .19, .23]) hb(.04, .01, .011, '#9b4a3c', .08 + (y - .19) * .35, y, .154); }
  if (F === 'lunar') hb(.02, .02, .01, '#3b2416', .07, .08, .152);
  if (F === 'lagrima') hb(.018, .03, .01, INK, -.085, .14, .152);
  // pelo (el casco y la máscara de luchador lo tapan)
  if (L.hat !== 'casco' && L.mask !== 'luchador') {
    const H = L.hair;
    if (['corto', 'colita', 'flequillo', 'costado', 'rodete', 'trenzas'].includes(H)) { hb(.324, .1, .33, hairC, 0, .355, -.005); hb(.316, .2, .06, hairC, 0, .21, -.162); }
    if (H === 'colita') hb(.09, .26, .09, hairC, 0, .14, -.22);
    if (H === 'rodete') { hb(.14, .14, .14, hairC, 0, .42, -.12); hb(.15, .03, .15, '#d9483b', 0, .36, -.11); }
    if (H === 'trenzas') for (const x of [-.12, .12]) for (let i = 0; i < 4; i++) hb(.06, .07, .06, hairC, x, .22 - i * .075, -.14 + i * .006);
    if (H === 'flequillo') hb(.3, .07, .04, hairC, 0, .3, .155);
    if (H === 'costado') { hb(.2, .06, .05, hairC, .05, .31, .15, 0, 0, -.25); hb(.04, .14, .26, hairC, .165, .25, -.01); }
    if (H === 'rapado') hb(.31, .03, .31, hairC, 0, .33, 0);
    if (H === 'largo') { hb(.324, .1, .33, hairC, 0, .355, -.005); hb(.33, .46, .07, hairC, 0, .12, -.165); hb(.04, .3, .26, hairC, -.165, .2, -.02); hb(.04, .3, .26, hairC, .165, .2, -.02); }
    if (H === 'rulos') { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) hb(.13, .12, .13, hairC, -.11 + i * .11, .36 + ((i + j) % 2) * .03, -.11 + j * .11); hb(.33, .18, .08, hairC, 0, .24, -.16); }
    if (H === 'afro') { hb(.46, .3, .44, hairC, 0, .38, -.03); hb(.06, .2, .3, hairC, -.18, .22, -.03); hb(.06, .2, .3, hairC, .18, .22, -.03); }
    if (H === 'cresta') { hb(.07, .15, .3, hairC, 0, .39, -.01); hb(.31, .02, .31, hairC, 0, .325, 0); }
  }
  const B = L.beard;
  if (B === 'barba' || B === 'barbalarga') { hb(.31, .12, .05, hairC, 0, .04, .14); hb(.04, .16, .2, hairC, -.15, .1, .05); hb(.04, .16, .2, hairC, .15, .1, .05); hb(.16, .03, .02, hairC, 0, .095, .162); }
  if (B === 'barbalarga') hb(.22, .2, .06, hairC, 0, -.1, .13);
  if (B === 'bigote' || B === 'candado') hb(.15, .035, .02, hairC, 0, .095, .162);
  if (B === 'candado') hb(.1, .08, .03, hairC, 0, .02, .155);
  if (B === 'patillas') { hb(.035, .14, .1, hairC, -.155, .17, .04); hb(.035, .14, .1, hairC, .155, .17, .04); }
  // anteojos
  const G = L.glasses;
  if (G === 'sol') { hb(.1, .065, .02, '#0b0b0b', -.07, .19, .168); hb(.1, .065, .02, '#0b0b0b', .07, .19, .168); hb(.32, .02, .02, '#0b0b0b', 0, .215, .168); }
  if (G === 'lentes') { for (const x of [-.07, .07]) { hb(.1, .015, .015, '#202020', x, .222, .168); hb(.1, .015, .015, '#202020', x, .158, .168); hb(.015, .07, .015, '#202020', x - .05, .19, .168); hb(.015, .07, .015, '#202020', x + .05, .19, .168); } }
  if (G === 'aviador') { for (const x of [-.072, .072]) { hb(.11, .08, .015, '#6b4f2a', x, .185, .168); hb(.115, .012, .018, GOLD, x, .228, .168); } hb(.05, .012, .018, GOLD, 0, .215, .168); hb(.33, .012, .012, GOLD, 0, .225, .1); }
  if (G === 'antiparras') { hb(.3, .1, .04, '#ff9f1c', 0, .2, .17); hb(.32, .12, .02, BLACK, 0, .2, .15); hb(.32, .04, .3, BLACK, 0, .2, 0); }
  if (G === 'parche') { hb(.08, .07, .02, BLACK, -.07, .19, .165); hb(.33, .015, .33, BLACK, 0, .24, 0, 0, 0, .35); }
  if (G === 'monoculo') { hb(.08, .012, .015, GOLD, .07, .225, .168); hb(.08, .012, .015, GOLD, .07, .155, .168); hb(.012, .07, .015, GOLD, .03, .19, .168); hb(.012, .07, .015, GOLD, .11, .19, .168); hb(.01, .2, .01, GOLD, .11, .06, .165); }
  // máscaras
  const MK = L.mask, mc = L.maskCol;
  if (MK === 'barbijo') { hb(.24, .12, .03, mc, 0, .09, .16); hb(.32, .015, .3, mc, 0, .13, -.005); }
  if (MK === 'bandana') { hb(.31, .14, .05, mc, 0, .08, .145); hb(.16, .1, .03, mc, 0, .0, .155, 0, 0, Math.PI / 4); }
  if (MK === 'luchador') { hb(.315, .335, .315, mc, 0, .165, 0); for (const x of [-.07, .07]) hb(.09, .07, .01, WHITE, x, .19, .16); hb(.1, .04, .01, WHITE, 0, .07, .16); hb(.03, .18, .01, top2, 0, .26, .16); hb(.06, .06, .04, mc, 0, .33, -.15); }
  if (MK === 'payaso') hb(.07, .07, .07, '#e0221b', 0, .12, .18);
  // gorros
  const hat = L.hatCol, Ht = L.hat;
  if (Ht === 'navidad') { hb(.36, .08, .37, WHITE, 0, .405, -.005); hb(.30, .12, .30, hat, 0, .495, -.02); hb(.22, .12, .22, hat, .02, .6, -.06); hb(.13, .11, .14, hat, .06, .68, -.12); hb(.09, .10, .09, hat, .10, .64, -.18); hb(.11, .11, .11, WHITE, .12, .57, -.21); }
  if (Ht === 'gorra' || Ht === 'gorra_atras') { hb(.34, .13, .34, hat, 0, .39, 0); hb(.3, .025, .17, hat, 0, .335, Ht === 'gorra' ? .23 : -.23); hb(.05, .03, .05, hat, 0, .47, 0); }
  if (Ht === 'boina') { hb(.38, .07, .37, hat, .02, .385, 0, 0, 0, -.12); hb(.04, .04, .04, hat, 0, .43, 0); }
  if (Ht === 'sombrero') { hb(.62, .03, .62, hat, 0, .35, 0); hb(.34, .17, .34, hat, 0, .45, 0); hb(.35, .04, .35, BLACK, 0, .385, 0); }
  if (Ht === 'pescador') { hb(.34, .13, .34, hat, 0, .4, 0); hb(.48, .03, .48, hat, 0, .345, 0); }
  if (Ht === 'lana') { hb(.34, .17, .34, hat, 0, .39, 0); hb(.35, .06, .35, top2, 0, .32, 0); hb(.11, .11, .11, WHITE, 0, .52, 0); }
  if (Ht === 'galera') { hb(.46, .025, .46, hat, 0, .345, 0); hb(.3, .3, .3, hat, 0, .5, 0); hb(.305, .05, .305, top2, 0, .39, 0); }
  if (Ht === 'chef') { hb(.33, .07, .33, WHITE, 0, .36, 0); hb(.3, .22, .3, WHITE, 0, .5, 0); hb(.38, .1, .38, WHITE, 0, .64, 0); }
  if (Ht === 'pirata') { hb(.52, .04, .34, hat, 0, .36, 0); hb(.3, .13, .28, hat, 0, .43, 0); hb(.05, .05, .01, WHITE, 0, .43, .145); hb(.53, .02, .35, GOLD, 0, .385, 0); }
  if (Ht === 'vikingo') { hb(.36, .15, .36, hat, 0, .37, 0); hb(.37, .04, .37, '#7a4b2a', 0, .31, 0); hb(.04, .2, .04, '#7a4b2a', 0, .3, .17); for (const s of [-1, 1]) { hb(.06, .06, .06, '#f2ead8', s * .2, .42, 0); hb(.05, .1, .05, '#f2ead8', s * .23, .5, 0, 0, 0, -s * .35); hb(.035, .08, .035, '#f2ead8', s * .23, .59, 0); } }
  if (Ht === 'corona') { hb(.34, .08, .34, GOLD, 0, .37, 0); for (const [x, z] of [[-.13, -.13], [.13, -.13], [-.13, .13], [.13, .13], [0, .14], [0, -.14]]) hb(.05, .09, .05, GOLD, x, .45, z); hb(.04, .04, .012, '#d9483b', 0, .37, .172); }
  if (Ht === 'casco') { hb(.4, .4, .4, hat, 0, .19, -.01); hb(.33, .13, .02, '#121418', 0, .2, .2); hb(.41, .05, .41, BLACK, 0, .0, -.01); }
  if (Ht === 'auriculares') { hb(.36, .04, .07, hat, 0, .36, 0); for (const s of [-1, 1]) { hb(.03, .18, .04, hat, s * .175, .27, 0); hb(.06, .12, .12, BLACK, s * .18, .18, 0); } }
  if (Ht === 'orejas') { hb(.33, .03, .05, hat, 0, .33, 0); for (const s of [-1, 1]) { hb(.09, .1, .04, hat, s * .1, .39, 0, 0, 0, s * .3); hb(.05, .06, .045, '#f4a7b9', s * .1, .39, .002, 0, 0, s * .3); } }
  if (Ht === 'vincha') hb(.33, .05, .33, hat, 0, .27, 0);

  // ---------- brazos ----------
  const sleeve = T === 'musculosa' ? 0 : ['remera', 'camiseta', 'chomba', 'hawaiana', 'delantal'].includes(T) ? 1 : 2;   // 0 sin manga · 1 corta · 2 larga
  const sleeveMat = T === 'chaleco' ? top2 : shirtMat, fat = T === 'inflable' ? .04 : 0;
  const limb = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); return p; };
  const armL = limb(-ax - fat / 2, 1.4), armR = limb(ax + fat / 2, 1.4);
  const TT = L.tattoo, GL = L.gloves, gc = L.gloveCol;
  for (const [A, side] of [[armL, -1], [armR, 1]]) {
    const up = sleeve === 0 ? skin : sleeveMat, low = sleeve === 2 ? sleeveMat : skin;
    box(armT + fat, .28, armT + .03 + fat, up, 0, -.14, 0, A);
    box(armT - .01 + fat, .28, armT + .02 + fat, low, 0, -.41, 0, A);
    if (GL === 'boxeo') box(.19, .19, .21, gc, 0, -.64, .01, A);
    else box(.13, .14, .14, GL === 'guantes' ? gc : skin, 0, -.62, 0, A);
    if (GL === 'munequeras') box(armT + .015, .06, armT + .035, gc, 0, -.52, 0, A);
    if (sleeve === 1) box(armT + .01, .04, armT + .04, T === 'camiseta' || T === 'chomba' ? top2 : shirtMat, 0, -.27, 0, A);   // ribete de la manga
    if (T === 'inflable') box(armT + fat + .012, .03, armT + .042 + fat, top2, 0, -.3, 0, A);
    // tatuajes: solo donde se ve la piel
    const lowSkin = low === skin, upSkin = up === skin, oz = (armT + .02) / 2 + .002;
    if (lowSkin && ((TT === 'brazo' && side === 1) || TT === 'tribal')) { box(armT - .002, .03, armT + .024, INK, 0, -.33, 0, A); box(armT - .002, .03, armT + .024, INK, 0, -.47, 0, A); box(.03, .12, .012, INK, 0, -.4, oz, A, 0, 0, .5); }
    if (upSkin && TT === 'tribal') { box(armT + .002, .03, armT + .034, INK, 0, -.09, 0, A); box(.03, .1, .012, INK, 0, -.17, oz + .005, A, 0, 0, -.5); }
    if (lowSkin && TT === 'corazon' && side === 1) { box(.05, .045, .012, '#d9483b', 0, -.4, oz, A, 0, 0, Math.PI / 4); box(.028, .028, .014, '#d9483b', -.016, -.385, oz, A); box(.028, .028, .014, '#d9483b', .016, -.385, oz, A); }
    if (lowSkin && TT === 'ancla' && side === 1) { box(.015, .1, .012, INK, 0, -.4, oz, A); box(.06, .015, .012, INK, 0, -.37, oz, A); box(.07, .015, .012, INK, 0, -.45, oz, A); }
  }
  // en la mano izquierda (la derecha queda libre para el lanzacohetes y las piñas)
  const HD = L.hand;
  if (HD === 'mate') { box(.11, .12, .11, '#5a3a1e', 0, -.71, .08, armL); box(.09, .02, .09, '#6b8e23', 0, -.645, .08, armL); box(.014, .12, .014, '#c0c0c0', .02, -.6, .09, armL); box(.115, .025, .115, GOLD, 0, -.66, .08, armL); }
  if (HD === 'termo') { box(.09, .3, .09, '#2f5f3a', 0, -.68, .07, armL); box(.07, .05, .07, BLACK, 0, -.51, .07, armL); }
  if (HD === 'choripan') { box(.08, .07, .24, '#d9a45b', 0, -.7, .1, armL); box(.05, .05, .27, '#7a2e1e', 0, -.66, .1, armL); box(.06, .012, .2, '#3fa34d', 0, -.633, .1, armL); }
  if (HD === 'pelota') { box(.2, .2, .2, WHITE, 0, -.78, .13, armL); for (const [x, y, z] of [[0, -.78, .235], [.105, -.74, .13], [-.105, -.82, .13], [0, -.675, .13]]) box(.06, .06, .012, BLACK, x, y, z, armL, 0, x ? Math.PI / 2 : 0, 0); }
  if (HD === 'celular') { box(.075, .14, .016, BLACK, 0, -.7, .085, armL, -.5, 0, 0); box(.065, .12, .004, '#3b82f6', 0, -.697, .094, armL, -.5, 0, 0); }
  if (HD === 'linterna') { box(.05, .2, .05, BLACK, 0, -.66, .08, armL, Math.PI / 2, 0, 0); box(.07, .04, .07, '#ffe066', 0, -.66, .19, armL, Math.PI / 2, 0, 0); }
  if (HD === 'paraguas') { box(.02, 1.1, .02, BLACK, 0, -.12, .08, armL); box(.9, .05, .9, L.accCol, 0, .45, .08, armL); box(.6, .06, .6, L.accCol, 0, .49, .08, armL); }

  // ---------- piernas ----------
  const legL = limb(-lx, .8), legR = limb(lx, .8);
  const P = L.pants;
  for (const [Lg, side] of [[legL, -1], [legR, 1]]) {
    const wide = P === 'bombacha' ? .06 : P === 'calza' ? -.02 : 0;
    const upC = P === 'pollera' ? skin : pants, lowC = (P === 'short' || P === 'pollera') ? skin : pants;
    if (T === 'guardapolvo') box(legT, .36, legT + .02, upC, 0, -.18, 0, Lg);   // el guardapolvo tapa la cadera
    else box(legT + wide, .36, legT + .02 + wide, upC, 0, -.18, 0, Lg);
    if (P === 'bermuda') { box(legT, .14, legT + .02, pants, 0, -.43, 0, Lg); box(legT - .01, .2, legT + .01, skin, 0, -.6, 0, Lg); }
    else if (lowC === skin) box(legT - .015, .34, legT, skin, 0, -.53, 0, Lg);
    else box(legT + wide, .34, legT + .02 + wide, lowC, 0, -.53, 0, Lg);
    if (P === 'bombacha') box(legT + .02, .05, legT + .04, pants2, 0, -.68, 0, Lg);   // atada en el tobillo
    if (P === 'jogging' || P === 'calza') box(.02, .66, .05, pants2, side * ((legT + wide) / 2 + .003), -.36, 0, Lg);
    if (P === 'cargo') box(.025, .14, .12, pants, side * (legT / 2 + .012), -.38, 0, Lg);
    if (P === 'roto') { box(legT * .6, .07, .012, skin, 0, -.4, (legT + .02) / 2 + .002, Lg); box(legT * .4, .04, .012, skin, .02 * side, -.2, (legT + .02) / 2 + .002, Lg); }
    if (P === 'jean' || P === 'roto') box(legT + .006, .03, legT + .026, pants2 === WHITE ? '#8a6a3a' : pants2, 0, -.02, 0, Lg);   // cinto
    // calzado
    const S = L.shoes;
    if (S === 'botas') { box(.23, .26, .3, shoe, 0, -.67, .02, Lg); box(.235, .03, .32, BLACK, 0, -.785, .03, Lg); }
    else if (S === 'ojotas') { box(.19, .07, .28, skin, 0, -.765, .04, Lg); box(.22, .02, .31, shoe, 0, -.795, .04, Lg); box(.02, .03, .1, shoe, 0, -.74, .1, Lg); }
    else if (S === 'botines') { box(.22, .1, .32, shoe, 0, -.75, .04, Lg); for (const z of [-.08, .04, .14]) box(.05, .03, .04, '#e8e8e8', 0, -.805, z, Lg); }
    else if (S === 'zapatos') { box(.21, .09, .33, shoe, 0, -.755, .05, Lg); box(.215, .02, .34, '#120c08', 0, -.795, .05, Lg); }
    else if (S === 'alpargatas') { box(.2, .08, .31, shoe, 0, -.755, .04, Lg); box(.215, .035, .32, '#c8a76a', 0, -.79, .04, Lg); }
    else if (S === 'pantuflas') { box(.25, .12, .35, shoe, 0, -.745, .05, Lg); box(.08, .08, .08, WHITE, 0, -.69, .2, Lg); }
    else { box(.22, .1, .32, shoe, 0, -.75, .04, Lg); box(.23, .03, .33, '#f2f2f2', 0, -.79, .04, Lg); }
  }

  // ---------- cuello ----------
  const nk = L.neckCol, NK = L.neck;
  if (NK === 'bufanda') { box(tw - .02, .1, td + .07, nk, 0, 1.44, 0); box(.1, .34, .04, nk, .1, 1.24, fz + .03); box(.11, .04, .05, WHITE, .1, 1.09, fz + .03); }
  if (NK === 'cadena') { box(.2, .02, .012, GOLD, 0, 1.36, fz + .002); box(.05, .06, .015, GOLD, 0, 1.3, fz + .004); }
  if (NK === 'panuelo') { box(tw - .08, .06, td + .04, nk, 0, 1.43, 0); box(.14, .14, .02, nk, 0, 1.33, fz + .006, body, 0, 0, Math.PI / 4); }
  if (NK === 'pajarita') { box(.08, .06, .03, nk, -.045, 1.41, fz + .008, body, 0, 0, .25); box(.08, .06, .03, nk, .045, 1.41, fz + .008, body, 0, 0, -.25); box(.03, .035, .035, nk, 0, 1.41, fz + .012); }
  if (NK === 'flores') { const fc = [nk, WHITE, '#f97316', '#ec4899']; let i = 0; for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) box(.06, .06, .06, fc[i++ % 4], Math.cos(a) * (tw / 2 - .02), 1.41 - Math.max(0, Math.sin(a)) * .05, Math.sin(a) * (td / 2 + .01)); }
  if (NK === 'medalla') { box(.03, .16, .012, nk, -.05, 1.34, fz + .003, body, 0, 0, -.3); box(.03, .16, .012, nk, .05, 1.34, fz + .003, body, 0, 0, .3); box(.07, .07, .014, GOLD, 0, 1.24, fz + .006); }

  // ---------- espalda / cintura ----------
  const acc = L.accCol, AC = L.acc;
  if (AC === 'mochila') { box(.36, .44, .16, acc, 0, 1.12, -TD / 2 - .08); box(.3, .14, .04, acc, 0, 1.0, -TD / 2 - .175); for (const x of [-.13, .13]) box(.04, .5, .02, BLACK, x, 1.15, fz + .002); }
  if (AC === 'rinonera') { box(.32, .11, .08, acc, .02, .9, fz + .04, body, 0, 0, -.12); box(tw + .02, .03, td + .02, BLACK, 0, .9, 0); }
  if (AC === 'capa') { box(tw + .1, .98, .03, acc, 0, .96, -TD / 2 - .03); box(tw + .04, .06, td + .03, acc, 0, 1.43, 0); }
  if (AC === 'guitarra') { const gg = new THREE.Group(); gg.position.set(0, 1.05, -TD / 2 - .09); gg.rotation.z = .55; body.add(gg); box(.34, .4, .1, acc, 0, -.18, 0, gg); box(.26, .2, .1, acc, 0, .1, 0, gg); box(.06, .52, .04, '#3a2616', 0, .44, 0, gg); box(.03, .52, .01, '#dcdcdc', 0, .2, -.055, gg); }
  if (AC === 'alas' || AC === 'murcielago') {
    const wc = AC === 'alas' ? (acc === '#7a4b2a' ? WHITE : acc) : (acc === '#7a4b2a' ? BLACK : acc);
    for (const s of [-1, 1]) {
      const wg = new THREE.Group(); wg.position.set(s * .08, 1.22, -TD / 2 - .04); wg.rotation.set(0, s * .5, s * -.25); body.add(wg);
      if (AC === 'alas') { box(.34, .18, .03, wc, s * .2, .05, 0, wg); box(.3, .14, .03, wc, s * .26, -.1, 0, wg); box(.22, .1, .03, wc, s * .28, -.22, 0, wg); }
      else { box(.42, .05, .03, wc, s * .22, .1, 0, wg); for (let i = 0; i < 3; i++) box(.12, .26 - i * .04, .025, wc, s * (.08 + i * .13), -.04, 0, wg); }
    }
  }
  if (AC === 'tanque') { box(.16, .5, .16, acc, -.06, 1.1, -TD / 2 - .09); box(.06, .08, .06, '#c0c0c0', -.06, 1.39, -TD / 2 - .09); box(.02, .3, .02, BLACK, -.12, 1.3, -TD / 2 - .02, body, .3, 0, 0); }

  av.g.add(body);
  av.g.scale.setScalar(1.8 / 1.875 * (.88 + .24 * L.h));   // 1,80 m con altura media (de 1,58 a 2 m)
  Object.assign(av, { body, legL, legR, armL, armR, shirtMat, look: L, _mats: all });
  return av;
}
