// Armas: datos (daño, cadencia, cargador, dispersión, zoom…), modelos 3D y la armería del patio de la Comisaría.
// Los modelos miran a +Z y el origen es la empuñadura (donde va la mano). Están en unidades del personaje.

const IC = '#f2c21b';
export const WEAPONS = {
  pistola: { name: 'Pistola 9 mm', icon: '🔫', type: 'gun', hold: 'hand', dmg: 20, hs: 2, rate: .2, mag: 15, reserve: 120, reload: 1.2, spread: .018, ads: .004, range: 90, recoil: .018, zoom: .8, carDmg: 2, snd: 'pistol', sightY: .085,
    desc: 'Liviana y precisa. Buena para todo.' },
  revolver: { name: 'Revólver .357', icon: '🤠', type: 'gun', hold: 'hand', dmg: 46, hs: 2, rate: .55, mag: 6, reserve: 48, reload: 2.2, spread: .014, ads: .002, range: 110, recoil: .055, zoom: .75, carDmg: 5, snd: 'magnum', sightY: .09,
    desc: 'Pega fuerte pero tira lento y patea mucho.' },
  uzi: { name: 'Subfusil Uzi', icon: '💨', type: 'gun', hold: 'hand', auto: true, dmg: 11, hs: 1.8, rate: .066, mag: 32, reserve: 256, reload: 1.5, spread: .042, ads: .022, range: 60, recoil: .009, zoom: .85, carDmg: 1, snd: 'smg', sightY: .1,
    desc: 'Automática, rapidísima y desparramada. De cerca es un infierno.' },
  escopeta: { name: 'Escopeta', icon: '💥', type: 'gun', hold: 'hand', two: true, dmg: 10, pellets: 9, hs: 1.5, rate: .85, mag: 6, reserve: 48, reload: 2.4, spread: .075, ads: .06, range: 35, recoil: .075, zoom: .85, carDmg: 2, snd: 'shotgun', sightY: .07,
    desc: '9 perdigones por tiro. Devastadora de cerca, inútil de lejos.' },
  fusil: { name: 'Fusil de asalto', icon: '🪖', type: 'gun', hold: 'hand', two: true, auto: true, dmg: 24, hs: 2, rate: .1, mag: 30, reserve: 210, reload: 2.0, spread: .03, ads: .005, range: 180, recoil: .015, zoom: .62, carDmg: 3, snd: 'rifle', sightY: .1,
    desc: 'Automático y preciso si apuntás. El más completo.' },
  ametralladora: { name: 'Ametralladora', icon: '⚙️', type: 'gun', hold: 'hand', two: true, auto: true, dmg: 17, hs: 1.6, rate: .072, mag: 100, reserve: 300, reload: 4.2, spread: .05, ads: .03, range: 150, recoil: .011, zoom: .8, carDmg: 4, snd: 'lmg', slow: .72, sightY: .11,
    desc: 'Cinta de 100 balas. Pesada: caminás más lento.' },
  sniper: { name: 'Rifle de francotirador', icon: '🎯', type: 'gun', hold: 'hand', two: true, dmg: 95, hs: 2.5, rate: 1.3, mag: 5, reserve: 30, reload: 2.8, spread: .09, ads: 0, range: 450, recoil: .11, zoom: .18, scope: true, carDmg: 18, snd: 'sniper', sightY: .12,
    desc: 'Mira telescópica (clic derecho). Un tiro a la cabeza es muerte segura. Sin apuntar no le pegás a nada.' },
  taser: { name: 'Táser', icon: '⚡', type: 'gun', hold: 'hand', dmg: 6, stun: true, rate: 1.6, mag: 1, reserve: 20, reload: 1.8, spread: .012, ads: .004, range: 14, recoil: .01, zoom: .85, carDmg: 0, snd: 'taser', tracer: 0x7fd3ff, sightY: .08,
    desc: 'Alcance corto. Al que le das cae en ragdoll unos segundos.' },
  rpg: { name: 'Lanzacohetes', icon: '🚀', type: 'rocket', hold: 'shoulder', rate: 1.15, mag: 1, reserve: 20, reload: 1.15, spread: .004, ads: 0, recoil: .06, zoom: .72, snd: 'rocket',
    desc: 'RPG-7. Cohetes con onda expansiva: vuelan autos, helicópteros y jugadores.' },
  granada: { name: 'Granadas', icon: '💣', type: 'throw', hold: 'hand', rate: .9, mag: 1, reserve: 7, reload: .55, spread: 0, ads: 0, recoil: 0, zoom: 1, snd: '',
    desc: 'Se tiran en arco hacia la mira, rebotan y explotan a los 2,2 s.' },
  bate: { name: 'Bate de béisbol', icon: '🏏', type: 'melee', hold: 'melee', dmg: 30, reach: 2.3, rate: .6, knock: 1.7,
    desc: 'Golpe fuerte que revolea al otro.' },
  cuchillo: { name: 'Cuchillo', icon: '🔪', type: 'melee', hold: 'melee', dmg: 24, reach: 1.8, rate: .35, knock: .5,
    desc: 'Rápido y silencioso.' },
};
for (const id in WEAPONS) WEAPONS[id].id = id;

// texto de atributos para el inventario y la armería
export function weaponStats(d) {
  if (d.type === 'melee') return `Daño ${d.dmg} · alcance ${String(d.reach).replace('.', ',')} m · ${(1 / d.rate).toFixed(1).replace('.', ',')} golpes/s`;
  if (d.type === 'rocket') return `Explosivo · radio 11 m · recarga ${String(d.reload).replace('.', ',')} s · ${d.reserve} cohetes`;
  if (d.type === 'throw') return `Explosivo · mecha 2,2 s · ${d.reserve + 1} granadas`;
  const dmg = d.pellets ? `${d.pellets} × ${d.dmg}` : d.dmg;
  return `Daño ${dmg} · ${d.auto ? 'automática · ' : ''}${Math.round(60 / d.rate)} tiros/min · cargador ${d.mag} · alcance ${d.range} m · precisión apuntando ${Math.round(100 - Math.min(99, d.ads * 1100))}%`;
}

// ---------- modelos ----------
export function buildWeaponMesh(THREE, lam, id) {
  const g = new THREE.Group();
  const muzzle = new THREE.Object3D(); g.add(muzzle);
  const mats = {};
  const M = c => mats[c] || (mats[c] = lam({ color: c }));
  const b = (w, h, d, c, x, y, z, rx = 0, p = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); if (rx) m.rotation.x = rx; m.castShadow = true; p.add(m); return m; };
  const cyl = (r1, r2, len, c, x, y, z, seg = 8, p = g) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, seg), M(c)); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const MET = 0x26282b, BLK = 0x17181a, WOOD = 0x7a4b2a, POLY = 0x34373c, STEEL = 0x9aa0a6;
  let hold = WEAPONS[id]?.hold || 'hand';
  if (id === 'pistola') {
    b(.06, .07, .3, MET, 0, .07, .1); b(.055, .14, .075, BLK, 0, -.02, 0, -.22); b(.05, .02, .12, BLK, 0, .025, .1);
    b(.012, .02, .012, STEEL, 0, .115, .23); muzzle.position.set(0, .07, .26);
  } else if (id === 'revolver') {
    cyl(.022, .022, .26, STEEL, 0, .08, .17); cyl(.045, .045, .08, STEEL, 0, .06, .03, 6); b(.05, .05, .1, STEEL, 0, .07, -.01);
    b(.055, .15, .07, WOOD, 0, -.03, -.04, -.35); b(.012, .025, .012, STEEL, 0, .11, .29); muzzle.position.set(0, .08, .31);
  } else if (id === 'uzi') {
    b(.07, .09, .3, BLK, 0, .08, .08); b(.05, .16, .06, BLK, 0, -.03, .02); b(.04, .2, .04, MET, 0, -.08, .02);
    cyl(.016, .016, .07, MET, 0, .08, .26); b(.02, .03, .02, MET, 0, .14, .0); muzzle.position.set(0, .08, .3);
  } else if (id === 'escopeta') {
    cyl(.024, .024, .7, MET, 0, .1, .38); cyl(.02, .02, .55, MET, 0, .06, .33); b(.07, .09, .2, BLK, 0, .08, .02);
    b(.075, .06, .2, WOOD, 0, .05, .34); b(.06, .14, .3, WOOD, 0, .0, -.2, .2); b(.05, .12, .06, BLK, 0, -.02, .0, -.2);
    muzzle.position.set(0, .1, .74);
  } else if (id === 'fusil') {
    b(.07, .1, .42, BLK, 0, .08, .12); cyl(.018, .018, .32, MET, 0, .09, .48); b(.055, .2, .08, BLK, 0, -.06, .16, .3);
    b(.05, .13, .07, BLK, 0, -.02, -.02, -.25); b(.06, .1, .28, POLY, 0, .06, -.22); b(.03, .05, .2, BLK, 0, .155, .1);
    b(.08, .07, .16, WOOD, 0, .07, .3); muzzle.position.set(0, .09, .65);
  } else if (id === 'ametralladora') {
    b(.1, .13, .5, BLK, 0, .09, .12); cyl(.03, .03, .5, MET, 0, .1, .6); b(.13, .1, .14, 0x3f4a2e, -.11, .07, .1);
    b(.05, .13, .07, BLK, 0, -.03, -.02, -.25); b(.07, .12, .3, POLY, 0, .06, -.25); b(.02, .22, .02, MET, -.05, -.05, .55, .5); b(.02, .22, .02, MET, .05, -.05, .55, .5);
    b(.035, .05, .16, BLK, 0, .175, .1); muzzle.position.set(0, .1, .86);
  } else if (id === 'sniper') {
    cyl(.017, .017, .6, MET, 0, .08, .55); b(.07, .1, .36, 0x3b4a32, 0, .06, .1); b(.06, .14, .3, 0x3b4a32, 0, .03, -.2, .12);
    b(.05, .12, .06, BLK, 0, -.03, .0, -.25); cyl(.035, .035, .3, BLK, 0, .17, .1); cyl(.045, .04, .05, BLK, 0, .17, .27); cyl(.045, .04, .05, BLK, 0, .17, -.06);
    b(.02, .05, .02, MET, 0, .12, .02); b(.015, .2, .015, MET, -.04, -.06, .62, .4); b(.015, .2, .015, MET, .04, -.06, .62, .4);
    muzzle.position.set(0, .08, .86);
  } else if (id === 'taser') {
    b(.07, .08, .22, IC, 0, .07, .06); b(.072, .03, .05, BLK, 0, .07, .18); b(.055, .14, .07, BLK, 0, -.02, 0, -.22);
    muzzle.position.set(0, .07, .2);
  } else if (id === 'granada') {
    b(.1, .12, .1, 0x3f4a2e, 0, .02, .04); b(.11, .02, .11, 0x2f3824, 0, .02, .04); b(.04, .04, .04, STEEL, 0, .1, .04); b(.012, .08, .03, STEEL, .03, .08, .04);
    muzzle.position.set(0, .02, .1);
  } else if (id === 'bate') {
    cyl(.022, .03, .3, 0x3a2616, 0, 0, .1, 8); cyl(.03, .05, .45, 0xc89a5c, 0, 0, .46, 8); cyl(.05, .05, .08, 0xc89a5c, 0, 0, .72, 8); muzzle.position.set(0, 0, .74);
  } else if (id === 'cuchillo') {
    b(.035, .035, .12, BLK, 0, 0, .02); b(.06, .05, .015, STEEL, 0, 0, .085); b(.012, .045, .2, 0xd8dde2, 0, .005, .19); muzzle.position.set(0, 0, .29);
  } else {   // lanzacohetes RPG-7 (al hombro)
    hold = 'shoulder';
    const W2 = WOOD, T = 0x3b4834, H = 0x2e4228;
    cyl(.048, .048, .92, T, 0, 0, .02); cyl(.076, .046, .18, MET, 0, 0, -.5); cyl(.062, .062, .32, W2, 0, 0, .06);
    b(.045, .15, .065, MET, 0, -.095, .13, .2); b(.022, .09, .028, MET, 0, .08, .4);
    const warhead = new THREE.Group(); g.add(warhead); g.userData.warhead = warhead;
    cyl(.022, .022, .2, MET, 0, 0, .52, 6, warhead);
    const cone = (r, len, c, z) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, len, 8), M(c)); m.rotation.x = Math.PI / 2; m.position.z = z; m.castShadow = true; warhead.add(m); };
    cone(.082, .26, H, .66); cone(.03, .08, MET, .81);
    muzzle.position.set(0, 0, .5);
  }
  g.userData.muzzle = muzzle; g.userData.hold = hold; g.userData.id = id; g.userData.two = !!WEAPONS[id]?.two;
  return g;
}

// el arma montada para verse en la mano del personaje (propio o de otro jugador)
// · 'hand' y 'melee': colgada del brazo derecho (el brazo apunta y el arma sigue al brazo)
// · 'shoulder': el lanzacohetes, sobre el hombro, en el grupo del personaje
export function mountWeapon(THREE, lam, id) {
  const g = buildWeaponMesh(THREE, lam, id);
  const h = g.userData.hold;
  if (h === 'shoulder') g.position.set(-.43, 1.54, .14);
  else if (h === 'melee') { g.position.set(0, -.66, .02); g.rotation.x = Math.PI / 2 - .5; }
  else { g.position.set(0, -.64, .0); g.rotation.x = Math.PI / 2; }
  return g;
}
// pose de los brazos con el arma (a = ángulo de apuntado hacia arriba, en radianes; proneK = 0..1 cuerpo a tierra)
export function poseArms(av, hold, two, a, proneK = 0) {
  if (hold === 'hand') {
    const ax = -Math.PI / 2 - a - (Math.PI / 2) * proneK;
    av.armR.rotation.set(ax, 0, 0);
    if (av.elbowR) av.elbowR.rotation.x = 0;
    if (two) {
      av.armL.rotation.set(ax + .12, 0, -.55);   // la mano izquierda va hacia el centro, abajo del caño
      if (av.elbowL) av.elbowL.rotation.x = 0;
    }
  } else if (hold === 'shoulder') {
    av.armR.rotation.x = -1.42 - (Math.PI / 2) * proneK;
    if (av.elbowR) av.elbowR.rotation.x = 0;
  }
}

// ---------- armería en el patio trasero de la Comisaría (espacio amplio detrás del edificio, z = -171.2) ----------
export const ARMORY_RACK = ['pistola', 'revolver', 'uzi', 'escopeta', 'fusil', 'ametralladora', 'sniper', 'taser', 'rpg', 'granada', 'bate', 'cuchillo'];
export function buildArmory(THREE, lam, scene, addCol, groundY) {
  const Z = -171.15, X0 = -54.0, DX = .72, N = ARMORY_RACK.length, X1 = X0 + (N - 1) * DX;
  const xc = (X0 + X1) / 2, len = X1 - X0 + .9;
  const y0 = groundY(xc, Z, 1);
  const root = new THREE.Group(); root.position.set(0, y0, 0); scene.add(root);
  const bx = (w, h, d, c, x, y, z, emis) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(emis ? { color: c, emissive: emis } : { color: c })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  // tinglado policial abierto cubriendo la mesada y el puesto de armas
  bx(len + 1.8, .08, 3.0, 0x6f7780, xc, 3.12, Z + .85);
  for (const sx of [X0 - .85, X1 + .85]) for (const sz of [Z - .45, Z + 2.15]) bx(.1, 3.1, .1, 0x30363d, sx, 1.55, sz);
  // mesada larga de chapa orientada este-oeste contra la medianera norte, mirando hacia +Z (la Comisaría)
  bx(len, .06, .62, 0x3a3f45, xc, .92, Z); bx(len - .1, .7, .58, 0x2b2f34, xc, .55, Z);
  for (const x of [X0 - .35, xc, X1 + .35]) bx(.06, .9, .06, 0x1d2024, x, .45, Z + .27);
  bx(len, 1.5, .06, 0x4b5560, xc, 1.7, Z - .34);   // panel perforado trasero
  for (let i = 0; i < 18; i++) bx(len - .1, .02, .01, 0x3c444d, xc, 1.05 + i * .075, Z - .305);
  addCol(X0 - .45, Z - .4, X1 + .45, Z + .32);
  // cartel ARMERÍA mirando hacia la entrada del patio (+Z)
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#14181d'; c.fillRect(0, 0, 512, 128); c.strokeStyle = IC; c.lineWidth = 8; c.strokeRect(6, 6, 500, 116);
    c.fillStyle = IC; c.font = '900 64px Arial Black, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🔫 ARMERÍA', 256, 58);
    c.fillStyle = '#cfd6de'; c.font = '700 22px Arial, sans-serif'; c.fillText('E: AGARRAR · CAJA: MUNICIÓN', 256, 104);
    const tex = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(xc, 2.75, Z - .29); root.add(sign);
  }
  // cada arma flota y gira sobre un aro que brilla
  const stands = [];
  const ring = new THREE.TorusGeometry(.22, .025, 6, 20);
  ARMORY_RACK.forEach((id, i) => {
    const x = X0 + i * DX;
    const r = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: IC })); r.rotation.x = Math.PI / 2; r.position.set(x, .97, Z); root.add(r);
    const m = buildWeaponMesh(THREE, lam, id);
    const piv = new THREE.Group(); piv.position.set(x, 1.28, Z); root.add(piv);
    m.position.z -= (id === 'rpg' ? .1 : id === 'escopeta' || id === 'fusil' || id === 'ametralladora' || id === 'sniper' ? .35 : .12);
    m.scale.setScalar(1.25); piv.add(m);
    stands.push({ id, x, z: Z, y: y0, piv, ph: i * .7 });
  });
  // caja de munición al costado este de la mesada (recarga todo)
  const ammo = { x: -44.2, z: -170.5, y: y0 };
  bx(.8, .5, .5, 0x3f4a2e, ammo.x, .25, ammo.z); bx(.82, .06, .52, 0x2f3824, ammo.x, .5, ammo.z);
  bx(.3, .12, .02, IC, ammo.x, .3, ammo.z + .26); for (let k = 0; k < 5; k++) bx(.035, .1, .035, 0xc9a04a, ammo.x - .2 + k * .1, .58, ammo.z);
  addCol(ammo.x - .42, ammo.z - .27, ammo.x + .42, ammo.z + .27);
  // persiana metálica: baja cuando la armería está cerrada (solo la abre un admin)
  const shut = new THREE.Group(); root.add(shut);
  const sb = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam({ color: c })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; shut.add(m); return m; };
  const ZP = Z + .4;
  for (let i = 0; i < 15; i++) sb(len + .1, .13, .05, i % 2 ? 0x8b939b : 0x7d858d, xc, .96 + i * .135, ZP + (i % 2 ? .012 : 0));   // listones
  sb(len + .2, .9, .05, 0x6b737b, xc, .46, ZP); sb(len + .3, .22, .24, 0x4b5359, xc, 3.0, ZP);   // zócalo y rollo
  for (const x of [X0 - .5, X1 + .5]) sb(.1, 3, .12, 0x4b5359, x, 1.5, ZP);                       // guías
  for (const x of [xc - 2.4, xc + 2.4]) { sb(.16, .16, .07, 0xc9a04a, x, .98, ZP + .06); sb(.03, .12, .03, 0xd3d6d9, x - .05, 1.1, ZP + .06); sb(.03, .12, .03, 0xd3d6d9, x + .05, 1.1, ZP + .06); }   // candados
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160;
    const c = cv.getContext('2d');
    c.fillStyle = '#8f1d1a'; c.fillRect(0, 0, 512, 160); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(8, 8, 496, 144);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 70px Arial Black, Impact, sans-serif'; c.fillText('CERRADA', 256, 66);
    c.font = '700 25px Arial, sans-serif'; c.fillText('LA ABRE SOLO UN ADMIN', 256, 124);
    const tex = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .75), new THREE.MeshBasicMaterial({ map: tex })); sg.position.set(xc, 1.9, ZP + .06); shut.add(sg);
  }
  shut.traverse(o => { o.userData.dyn = true; });
  let t = 0;
  return {
    stands, ammo,
    front: { x0: X0 - 1, x1: ammo.x + 1, z: Z + 1.2 },
    setOpen(on) { shut.visible = !on; for (const s of stands) s.piv.visible = !!on; },
    update(dt) { t += dt; for (const s of stands) { s.piv.rotation.y = t * 1.1 + s.ph; s.piv.position.y = 1.28 + Math.sin(t * 2 + s.ph) * .04; } },
  };
}
