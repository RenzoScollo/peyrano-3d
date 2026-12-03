// Generador de casas por TIPO: cada casa de una cuadra se describe con UNA línea de datos y este módulo arma
// fachada, zócalo, puerta, ventanas (con marco, alféizar, rejas o postigos), techo, cochera, tapial/reja del frente,
// medianeras y colisión. Pensado para cuadras "de relleno": se corrige rápido con fotos cambiando solo los datos.
//
// Uso (desde un archivo de src/blocks/):
//   const C = createCasas(ctx);
//   const q = C.cuadra(9, 1);                       // manzana de la grilla (i, j): usa sus líneas municipales
//   q.lote({ lado: 'N', desde: 12, lote: 10, frente: 8, fondo: 11, retiro: 3, tipo: 'chalet', pared: '#efe3c8' });
//
// lado:   calle a la que da el frente: 'N' (z menor), 'S', 'O' (x menor), 'E'
// desde:  metros desde la esquina izquierda de ese lado mirando desde la manzana hacia... (N y S: desde el oeste;
//         O y E: desde el norte). lote: ancho del lote sobre la calle (por defecto = frente)
// frente / fondo / alto: medidas de la casa; retiro: metros desde la línea municipal hasta la fachada
// alinear: 'izq' | 'der' | 'centro' dentro del lote (izq/der vistos desde la calle); cochera: 'izq' | 'der'
// tipo: 'ladrillo' | 'chalet' | 'clasica' | 'moderna' | 'galpon' | 'local' | 'baldio'
// opcionales: pared, techo, zocalo, abert (color de aberturas), reja (true/false), tapial ('reja'|'muro'|'alambre'|null),
//             medianeras (true por defecto), cumbrera ('costado' | 'frente', solo techos a dos aguas), cartel (texto, locales)
//             cubierta ('chapa' | 'aguas' | 'plano' | 'parapeto': cambia el techo del tipo), carport (con cochera: cochera
//             abierta al costado, fuera de la casa), postigos (true/false), arbolesFrente (cantidad en el jardín de adelante)
//             monte (baldíos: 1 = enmalezado con árboles y matas; 0,5 = menos; 2 = muy cerrado)

const TIPOS = {
  ladrillo: { pared: '#b5654a', zocalo: '#7d4331', techo: 'plano', losa: '#bdb6a8', abert: '#3a2a1e', marco: '#efe9de', reja: true, alto: 3.3 },
  chalet:   { pared: '#efe6d2', zocalo: '#8d8478', techo: 'aguas', teja: '#9a4632', abert: '#6b4a2e', marco: '#f6f1e6', postigos: true, alto: 2.9 },
  clasica:  { pared: '#e8d9b5', zocalo: '#a08a68', techo: 'parapeto', losa: '#c4beb2', abert: '#3f5a3a', marco: '#f3ecda', persianas: true, alto: 4.4 },
  moderna:  { pared: '#ecebe7', zocalo: '#5d6166', techo: 'plano', losa: '#9a9da1', abert: '#24272b', marco: '#24272b', panel: '#6f7378', alto: 3.2 },
  galpon:   { pared: '#aab0b4', zocalo: '#7c8286', techo: 'chapa', teja: '#9aa1a6', abert: '#5d6670', marco: '#8a9095', alto: 4.2 },
  local:    { pared: '#e7e1d4', zocalo: '#6f6a62', techo: 'parapeto', losa: '#bdb6a8', abert: '#2e3236', marco: '#d8d4cc', persiana: true, alto: 3.6 },
};

export function createCasas(ctx) {
  const { THREE, group, bx, gableIn, colLocal, inner, flat, plazaRects, addTree, addBush, addGrassTuft } = ctx;

  // ---- piezas de fachada (coordenadas locales de la casa: frente en z = +D/2, x a lo ancho) ----
  function ventana(g, x, y, zf, w, h, t, reja, postigos, persianas){
    bx(g, x, y - .08, zf + .02, w + .32, h + .2, .04, t.marco);           // marco
    bx(g, x, y, zf + .045, w, h, .03, '#2b3440');                           // vidrio
    bx(g, x, y - .14, zf + .09, w + .42, .08, .14, t.marco);                // alféizar
    if (persianas) bx(g, x, y + .02, zf + .065, w * .98, h * .96, .02, t.abert);   // persiana de chapa / madera cerrada
    if (postigos) for (const s of [-1, 1]) bx(g, x + s * (w / 2 + .34), y, zf + .05, .52, h, .04, t.abert);
    if (reja){ for (let k = -2; k <= 2; k++) bx(g, x + k * w / 5, y - .05, zf + .14, .035, h + .1, .035, '#1c1d1f');
      bx(g, x, y - .05, zf + .14, w + .1, .04, .04, '#1c1d1f'); bx(g, x, y + h + .02, zf + .14, w + .1, .04, .04, '#1c1d1f'); }
  }
  function puerta(g, x, zf, t, ancho = 1){
    bx(g, x, 0, zf + .02, ancho + .26, 2.32, .04, t.marco);
    bx(g, x, 0, zf + .045, ancho, 2.18, .04, t.abert);
    bx(g, x + ancho * .32, 1.0, zf + .075, .05, .14, .03, '#c9b26a');      // picaporte
    bx(g, x, 0, zf + .3, ancho + .5, .12, .55, '#b3aca0');                  // escalón
  }
  function porton(g, x, zf, ancho, t){
    bx(g, x, 0, zf + .02, ancho + .3, 2.5, .04, t.marco);
    bx(g, x, 0, zf + .045, ancho, 2.35, .04, t.abert === '#24272b' ? '#2f3338' : '#7d7f82');
    for (let y = .3; y < 2.3; y += .3) bx(g, x, y, zf + .07, ancho - .1, .03, .02, '#5f6266');   // líneas del portón
  }

  // ---- techos ----
  function techo(g, t, F, D, H, cumbrera){
    if (t.techo === 'aguas' || t.techo === 'chapa'){
      const rh = Math.min(F, D) * (t.techo === 'chapa' ? .16 : .3), ov = t.techo === 'chapa' ? .25 : .45;
      bx(g, 0, H, 0, F, .06, D, t.zocalo);                                  // viga de borde (el techo arranca encima)
      if (cumbrera === 'frente') gableIn(g, 0, H + .07, 0, D + ov * 2, rh, F + ov * 2, t.teja, Math.PI / 2);
      else gableIn(g, 0, H + .07, 0, F + ov * 2, rh, D + ov * 2, t.teja);
      return H + rh;
    }
    bx(g, 0, H, 0, F, .12, D, t.losa);                                      // losa
    const ph = t.techo === 'parapeto' ? .75 : .35;
    bx(g, 0, H + .121, D / 2 - .1, F + .06, ph, .2, t.pared);              // parapeto del frente
    bx(g, 0, H + .121, -D / 2 + .1, F, ph * .6, .2, t.pared);
    for (const s of [-1, 1]) bx(g, s * (F / 2 - .1), H + .121, 0, .2, ph * .6, D - .4, t.pared);
    bx(g, 0, H + .121 + ph, D / 2 - .05, F + .2, .1, .34, t.marco);       // cornisa
    if (t.techo === 'parapeto') bx(g, 0, H - .45, D / 2 + .02, F + .1, .14, .08, t.marco);   // moldura bajo la cornisa
    return H + ph;
  }

  // ---- una casa (grupo ya ubicado con el frente mirando a +z local) ----
  function casa(g, s){
    const t = { ...TIPOS[s.tipo] || TIPOS.ladrillo };
    for (const k of ['pared', 'zocalo', 'abert', 'marco']) if (s[k]) t[k] = s[k];
    if (s.cubierta){ t.techo = s.cubierta; if ((s.cubierta === 'chapa' || s.cubierta === 'aguas') && !t.teja) t.teja = s.cubierta === 'chapa' ? '#9aa1a6' : '#9a4632'; }
    if (s.techo) { if (t.techo === 'chapa' || t.techo === 'aguas') t.teja = s.techo; else t.losa = s.techo; }
    if (s.reja != null) t.reja = s.reja;
    if (s.postigos != null) t.postigos = s.postigos;
    const F = s.frente, D = s.fondo, H = s.alto || t.alto, zf = D / 2;
    bx(g, 0, 0, 0, F, H, D, t.pared);                                       // cuerpo
    bx(g, 0, 0, zf + .01, F + .02, .55, .03, t.zocalo);                     // zócalo
    if (t.panel) bx(g, F * .28, .55, zf + .015, F * .38, H - .55, .03, t.panel);   // panel de color (moderna)
    const top = techo(g, t, F, D, H, s.cumbrera);
    // aberturas del frente: cochera a un costado, puerta y ventanas repartidas
    let x0 = -F / 2 + .6, x1 = F / 2 - .6;
    if (s.cochera && s.carport){
      // cochera abierta al costado de la casa: pared del fondo, dos postes adelante y techo de chapa (el auto entra)
      const sd = s.cochera === 'der' ? 1 : -1, cw = 3.3, cx = sd * (F / 2 + cw / 2), ch = H - .25;
      bx(g, cx, 0, -D / 2 + 1.5, cw, ch, .2, t.pared);
      for (const px of [cx - sd * (cw / 2 - .12), cx + sd * (cw / 2 - .12)]) bx(g, px, 0, zf - .2, .16, ch, .16, '#5a4a3a');
      bx(g, cx, ch, (zf - .2 + (-D / 2 + 1.5)) / 2, cw + .3, .08, zf - .2 + D / 2 - 1.5 + .5, s.techo || '#9aa1a6');
      bx(g, cx, 0, zf - 2, cw - .2, .02, 4, '#9e978a');   // piso de la cochera
    } else if (s.cochera && F >= 6.5){
      const cw = Math.min(3, F * .38), cx = (s.cochera === 'der' ? 1 : -1) * (F / 2 - cw / 2 - .35);
      porton(g, cx, zf, cw, t);
      if (s.cochera === 'der') x1 = cx - cw / 2 - .5; else x0 = cx + cw / 2 + .5;
    }
    if (s.tipo === 'galpon'){
      porton(g, (x0 + x1) / 2, zf, Math.min(4, (x1 - x0) * .7), t);
    } else if (s.tipo === 'local' && t.persiana){
      const w = Math.min(4.2, x1 - x0 - 1.4), cx = x0 + w / 2 + .1;
      bx(g, cx, 0, zf + .02, w + .2, 2.7, .04, t.marco);
      bx(g, cx, 0, zf + .045, w, 2.55, .04, '#8d9196');
      for (let y = .15; y < 2.5; y += .12) bx(g, cx, y, zf + .065, w - .05, .025, .02, '#6f7378');   // persiana metálica
      puerta(g, x1 - .55, zf, t, .9);
      if (s.cartel) { bx(g, 0, H - .9, zf + .06, Math.min(F - .4, 5), .7, .05, '#1d4f8c'); }
    } else {
      const doorX = x0 + Math.min(.7, (x1 - x0) / 2);
      puerta(g, doorX, zf, t);
      const sill = s.tipo === 'clasica' ? .9 : 1.0, wh = s.tipo === 'clasica' ? 2.0 : s.tipo === 'moderna' ? 1.3 : 1.25;
      const room = x1 - (doorX + 1);
      const n = Math.max(0, Math.floor(room / (s.tipo === 'moderna' ? 3.2 : 2.1)));
      for (let k = 0; k < n; k++){
        const wx = doorX + 1 + room * (k + .5) / n, ww = s.tipo === 'moderna' ? Math.min(2.6, room / n - .5) : 1.15;
        ventana(g, wx, sill, zf, ww, wh, t, t.reja, t.postigos, t.persianas);
      }
      // ventanas laterales (se ven desde la vereda en casas con retiro)
      if ((s.retiro || 0) > 1.5) for (const sx of [-1, 1]) { const vg = new THREE.Group(); vg.position.set(sx * F / 2, 0, zf - 1.8); vg.rotation.y = sx * Math.PI / 2; g.add(vg); ventana(vg, 0, 1.0, 0, 1.0, 1.15, t, t.reja, false, false); }
    }
    colLocal(g, -F / 2, -D / 2, F / 2, D / 2, s.tipo === 'galpon' ? '#9aa3a8' : '#c9b7a0');
    return top;
  }

  // ---- cerco del frente del lote (sobre la línea municipal, local z = frente del lote) ----
  function cerco(g, tipo, ancho, z, abertura){
    const seg = (a, b) => {
      if (b - a < .3) return;
      const w = b - a, cx = (a + b) / 2;
      if (tipo === 'alambre'){
        for (let x = a; x <= b + .01; x += 2.5) bx(g, x, 0, z, .1, 1.3, .1, '#6b5a43');
        for (const y of [.45, .8, 1.15]) bx(g, cx, y, z, w, .02, .02, '#9a9da0');
        return;
      }
      bx(g, cx, 0, z, w, tipo === 'muro' ? 1.6 : .55, .22, tipo === 'muro' ? '#d8d0bf' : '#cfc6b2');
      if (tipo === 'reja'){
        bx(g, cx, 1.42, z, w, .04, .05, '#1c1d1f');
        for (let x = a + .1; x < b; x += .14) bx(g, x, .55, z, .025, .9, .025, '#1c1d1f');
      }
    };
    if (!abertura) { seg(-ancho / 2, ancho / 2); return; }
    const [p0, p1] = abertura;
    seg(-ancho / 2, p0); seg(p1, ancho / 2);
    if (tipo !== 'alambre') for (const x of [p0, p1]) bx(g, x, 0, z, .3, 1.75, .3, '#bdb4a2');   // pilares del portón
  }

  // ---- una manzana de la grilla ----
  function cuadra(i, j){
    const [X0, Z0, X1, Z1] = inner(i, j);
    plazaRects.push([X0, Z0, X1, Z1]);   // sin casas ni árboles al azar encima
    const lots = [];
    function lote(s){
      const lado = s.lado, lw = s.lote || s.frente, desde = s.desde || 0, ret = s.retiro || 0;
      // origen y orientación del lote: frente del lote en local z = 0, el lote se extiende hacia -z (adentro de la manzana)
      let ox, oz, ry;
      if (lado === 'N'){ ox = X0 + desde + lw / 2; oz = Z0; ry = Math.PI; }
      else if (lado === 'S'){ ox = X0 + desde + lw / 2; oz = Z1; ry = 0; }
      else if (lado === 'O'){ ox = X0; oz = Z0 + desde + lw / 2; ry = -Math.PI / 2; }
      else { ox = X1; oz = Z0 + desde + lw / 2; ry = Math.PI / 2; }
      const g = group(ox, oz, ry);
      g.updateMatrixWorld(true);   // así las colisiones de la casa (grupo hijo) salen en el lugar correcto
      // en N y O el lote se "lee" al revés (izquierda vista desde la calle = +x local)
      const al = s.alinear || 'izq', F = s.frente || lw;
      const hx = al === 'centro' ? 0 : ((al === 'izq') ? -1 : 1) * (lw / 2 - F / 2);
      if (s.tipo !== 'baldio'){
        const hg = new THREE.Group(); hg.position.set(hx, 0, -ret - s.fondo / 2); g.add(hg);
        casa(hg, s);
      }
      // cerco del frente
      const tapial = s.tapial !== undefined ? s.tapial : s.tipo === 'baldio' ? 'alambre' : ret > 1.2 ? 'reja' : null;
      if (tapial){
        const gate = s.tipo === 'baldio' ? null : s.cochera ? (() => { const cw = 3.4, c = hx + (s.cochera === 'der' ? 1 : -1) * (F / 2 - cw / 2 - .2); return [c - cw / 2, c + cw / 2]; })() : [hx - F / 2 + .2, hx - F / 2 + 1.6];
        cerco(g, tapial, lw - .05, -.12, gate);
        colLocal(g, -lw / 2, -.25, lw / 2, .01, null);
      }
      // pasto del jardín de adelante (no toca la vereda: arranca 0,15 m adentro de la línea municipal)
      if (ret > 1.2 || s.tipo === 'baldio'){
        g.updateMatrixWorld(true);
        const dep = s.tipo === 'baldio' ? (s.fondo || 30) : ret - .1, v = new THREE.Vector3(), xs = [], zs = [];
        for (const [x, z] of [[-lw / 2 + .1, -.15], [lw / 2 - .1, -.15], [-lw / 2 + .1, -.15 - dep], [lw / 2 - .1, -.15 - dep]]){ v.set(x, 0, z).applyMatrix4(g.matrixWorld); xs.push(v.x); zs.push(v.z); }
        flat.rect(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), .055, s.tipo === 'baldio' ? '#7c9a4a' : '#6f9a4a');
      }
      // medianeras: paredes bajas entre lotes, del frente hacia el fondo
      if (s.medianeras !== false && s.tipo !== 'baldio'){
        const len = Math.min(30, (lado === 'N' || lado === 'S' ? Z1 - Z0 : X1 - X0) / 2 - 1);
        for (const sx of [-1, 1]) bx(g, sx * (lw / 2 + .02), 0, -len / 2 - .2, .16, sx > 0 ? 1.9 : 1.87, len - .4, '#d9d1c0');   // corrida del costado de la casa (sin z-fighting)
      }
      // baldío con "monte": pasto alto, matas y árboles (al azar pero fijo: igual para todos los jugadores)
      if (s.tipo === 'baldio' && s.monte){
        let seed = Math.abs(Math.round(ox * 73 + oz * 131)) % 2147483647 || 1;
        const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        g.updateMatrixWorld(true);
        const dep = s.fondo || 30, v = new THREE.Vector3();
        const at = (u, w) => v.set(-lw / 2 + 1 + u * (lw - 2), 0, -1.5 - w * (dep - 2)).applyMatrix4(g.matrixWorld);
        const nT = Math.round(lw * dep / 140 * s.monte), nB = Math.round(lw * dep / 25 * s.monte);
        for (let k = 0; k < nT; k++){ at(rnd(), rnd()); addTree(v.x, v.z, .8 + rnd() * .6); }
        for (let k = 0; k < nB; k++){ at(rnd(), rnd()); addBush(v.x, v.z, .7 + rnd() * .9); }
        for (let k = 0; k < nB * 2; k++){ at(rnd(), rnd()); addGrassTuft(v.x, v.z); }
      }
      // árboles en el jardín de adelante (n), repartidos sobre el frente
      if (s.arbolesFrente && ret > 2.5){
        g.updateMatrixWorld(true);
        const v = new THREE.Vector3();
        for (let k = 0; k < s.arbolesFrente; k++){ v.set(-lw / 2 + lw * (k + .5) / s.arbolesFrente, 0, -ret * .5).applyMatrix4(g.matrixWorld); addTree(v.x, v.z, .9 + (k % 2) * .2); }
      }
      // un árbol en el fondo, si se pide
      if (s.arbol){ g.updateMatrixWorld(true); const v = new THREE.Vector3(hx, 0, -ret - s.fondo - 4).applyMatrix4(g.matrixWorld); addTree(v.x, v.z, .95 + Math.random() * .3); }
      lots.push({ s, g });
      return g;
    }
    return { lote, bounds: [X0, Z0, X1, Z1] };
  }

  return { cuadra, casa, TIPOS };
}
