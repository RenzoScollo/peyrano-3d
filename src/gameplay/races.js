// Carreras (SOLO en modo online): círculo brillante en el piso → HUD de la carrera (recorrido, tiempos, LISTO y color)
// → largada en grilla → aros de control por las calles con flecha al próximo, meta a cuadros, R 3 s para volver al último aro.
// Se sincroniza por los eventos del multijugador (mp.sendRace / onRace): cada uno corre su auto y avisa aros, llegada y abandono.
// Las carreras creadas por los jugadores (creador_carreras.js, en la Comuna) viajan por la sala como un código (carreras_datos.js).
import { ruralReliefY } from '../world/terrain.js';
import { createExtras, REP_DIF } from './carreras_extra.js';
import { SIZES, HOURS, SPEEDS, TURBOS, COUNTS, encode, decode, idOf, problem, hash } from './carreras_datos.js';
import { F1_KEYS } from './formula1.js';
import { createGranPrix, GPP_CODE } from './granprix.js';

// ---------- ajustes de las carreras (tocar acá para cambiar cómo se sienten) ----------
const CUENTA_S = 3;               // segundos de la cuenta regresiva de la largada
const LARGADA_MARGEN_MS = 450;    // margen para que el aviso de largada les llegue a todos antes de que arranque la cuenta
const FUERA_DEL_AUTO_S = 5;       // segundos para volver a subir al auto antes de quedar descalificado
// rebufo (como en las carreras del GTA Online): ir pegado atrás de otro auto, en su estela, carga un impulso
const REBUFO_DIST = 16;           // metros detrás del otro auto en los que hay estela
const REBUFO_ANCHO = 2.4;         // metros a cada lado del eje del otro auto
const REBUFO_VEL_MIN = 11;        // velocidad mínima para cargarlo (m/s; 11 ≈ 40 km/h)
const REBUFO_CARGA_S = 1.6;       // segundos en la estela para que se active
const REBUFO_DURACION_S = 3;      // cuánto dura el impulso una vez activo
const REBUFO_VMAX = 1.14;         // velocidad máxima ×1,14 mientras dura
const REBUFO_EMPUJE = 1.45;       // fuerza del motor ×1,45 mientras dura
// ayuda al último: el que va último (de los que siguen corriendo) va un poquito más rápido
const ULTIMO_VMAX = 1.05;         // velocidad máxima ×1,05
const ULTIMO_EMPUJE = 1.12;       // fuerza del motor ×1,12
// DRS (Fórmula 1): en las rectas largas hay zonas donde, si vas a menos de 1 s del de adelante, Shift abre la aleta del alerón
// trasero (menos resistencia: +8,5 % de velocidad tope). Se cierra al frenar o al terminar la zona. Corriendo solo, siempre se puede
const DRS_RECTA_MIN = 230;        // metros de recta para que haya zona
const DRS_ENTRA = 45;             // la zona empieza a estos metros de la salida de la curva
const DRS_SALE = 80;              // y termina a estos metros de la curva siguiente (para frenar con la aleta cerrada)
const DRS_MAX = 3;                // zonas por vuelta, como mucho (las rectas más largas)
const DRS_GAP_S = 1;              // segundos al de adelante para habilitarlo

const G = 39, S = 2.5;
const node = (i, j) => [(i * G - 195) * S, (j * G - 253) * S];
const ROAD_W = { dirt: 9, gravel: 9, paved: 9, dAve: 17, gAve: 17, pAve: 17, main: 18 };
const DIVIDED = new Set(['dAve', 'gAve', 'pAve', 'main']);
const RACE_COLORS = [
  ['Rojo', '#d62828'], ['Azul', '#1d63dc'], ['Amarillo', '#f2c40f'], ['Verde', '#2e9a55'],
  ['Naranja', '#f76b1c'], ['Violeta', '#7c3aed'], ['Blanco', '#f2f4f7'], ['Negro', '#181a1e'],
  ['Celeste', '#38bdf8'], ['Rosa', '#ec4899'], ['Marrón', '#7a4a24'], ['Gris', '#8a94a0'],
];
// Recorridos de punta a punta: lista de puntos por donde pasa la calle ([x, z] del mundo; n(i, j) = esquina de la grilla).
// El primero es la largada (la grilla se arma detrás) y el último la meta. Los tramos sobre la grilla toman el ancho real de la
// calle (en bulevares y en la avenida se corre por el carril derecho); los demás (Bv. Ferrocarril, cruces de vías, Acceso) van por el medio.
const n = (i, j) => node(i, j);
const RACE_DEFS = [
  { id: 'supra', car: 'supra', name: 'Del Poli al Acceso', laps: 1, color: '#e0302a',
    sub: 'Sale del Polideportivo, cruza las vías por el Bv. Ferrocarril, zigzaguea por el centro (Catamarca, Mendoza, Jujuy, Entre Ríos, Monguillot, Bolívar) y termina con la recta del Acceso hasta el portal',
    route: [[-292.5, 330], [-292.5, 162.3], [-285, 165], [-194, 196], [-109, 224], [-100, 224], [-97, 221], [-86, 192], [-81, 177], [-80, 173], [-78, 167], [-72, 147.5],
      n(7, 8), n(7, 5), n(6, 5), n(6, 2), n(7, 2), n(7, 1), n(5, 1), n(5, 0),
      [-0.31, -637], [-2.3, -1133], [-1.2, -1153.7], [0.8, -1162.6], [3.9, -1172.5], [36.3, -1243.1], [47.8, -1272.7], [51, -1290.6], [52.7, -1308.4], [53.2, -1327.2], [49.6, -2600]] },
  { id: 'r12', car: 'r12', name: 'De la Estación a la Shell', laps: 1, color: '#4db8e8',
    sub: 'Larga por el Bv. Ferrocarril frente a la Estación, sube por el Bv. Independencia, cruza por San Luis, pasa por la Plaza y la Iglesia por Córdoba, sigue por Bolívar y Buenos Aires y llega por Iriondo hasta la Shell',
    route: [[-230, 31], [-283, 13], [-292.5, 9.8], n(2, 4), n(4, 4), n(4, 1), n(1, 1), n(1, 0), [-25, -632.5]] },
  { id: 'ranger', car: 'ranger', name: 'Rally del Este', laps: 1, color: '#d9902b',
    sub: 'Tierra y ripio: baja por la Av. 9 de Julio, zigzaguea por Monguillot, San Juan, Bv. Lavalle, Bv. Constitución y Jujuy, vuelve a la 9 de Julio y termina en Catamarca frente al Club Rivadavia',
    route: [[487.5, -590], n(10, 2), n(9, 2), n(9, 3), n(8, 3), n(8, 5), n(10, 5), n(10, 7), n(9, 7), n(9, 8), [146, 147.5]] },
  { id: 'kangoo', car: 'kangoo', name: 'La Vuelta de la Kangoo', laps: 1, color: '#f2c40f',
    sub: 'Con la Kangoo de la Comuna por el centro: esquinas seguidas, cruza tres veces la avenida; frená bien antes de doblar',
    route: [n(3, 1), n(6, 1), n(6, 5), n(3, 5), n(3, 2), n(7, 2), n(7, 6)] },
  { id: 'norte', car: 'supra', name: 'Picada del Poli', laps: 1, color: '#9b5de5',
    sub: 'Con la Supra por el norte: asfalto al principio, el bulevar al lado del Polideportivo y después tierra y ripio por las afueras (ojo que la cola se va)',
    route: [n(1, 9), n(4, 9), n(4, 11), n(8, 11), n(8, 13), n(3, 13), n(3, 10)] },
  { id: 'gp', car: 'f1', name: 'Gran Premio de Peyrano', laps: 3, color: '#e10600', drs: 1,
    sub: 'Fórmula 1: larga en Jujuy y Mendoza y da 3 vueltas al cuadrado de Jujuy, Santa Fe, Bolívar y Mendoza, cruzando dos veces la Av. Centenario. Cuatro rectas de casi 400 m: frená fuerte en cada esquina y usá el DRS en las zonas marcadas (desde la 2.ª vuelta)',
    route: [n(7, 5), n(3, 5), n(3, 1), n(7, 1), n(7, 5)] },   // larga en otra esquina que La Vuelta de la Kangoo (antes se pisaban los círculos)
  { id: 'plaza', car: 'r12', name: 'Vueltas a la Plaza', laps: 3, color: '#2ec4b6',
    sub: 'Circuito cerrado de 3 vueltas alrededor de las cuatro plazas del centro con el Renault 12: cruza la Av. Centenario dos veces por vuelta',
    route: [n(4, 2), n(6, 2), n(6, 4), n(4, 4), n(4, 2)] },
];

export function createRaces(env) {
  const { THREE, scene, mp, segs, CAR_DEFS, off, OFF, OSC, MAPROT, api, calles } = env;
  const expandCars = cars => [...new Set(cars.flatMap(k => k === 'f1' ? F1_KEYS : [k]))].filter(k => CAR_DEFS[k]);   // 'f1' = las tres escuderías
  // zonas de DRS: tramos rectos de la línea del recorrido (una vuelta) de al menos DRS_RECTA_MIN metros
  function drsZones(line){
    const pts = []; for (const q of line) if (!pts.length || Math.hypot(q[0] - pts[pts.length - 1][0], q[1] - pts[pts.length - 1][1]) > .5) pts.push(q);
    const runs = []; let run = null;
    for (let i = 1; i < pts.length; i++){
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
      if (run && dx * run.d[0] + dz * run.d[1] > .99){ run.b = b; run.len += l; continue; }
      run = { a, b, d: [dx, dz], len: l }; runs.push(run);
    }
    return runs.filter(q => q.len >= DRS_RECTA_MIN).sort((p, q) => q.len - p.len).slice(0, DRS_MAX)
      .sort((p, q) => runs.indexOf(p) - runs.indexOf(q))
      .map(q => { const L = q.len - DRS_ENTRA - DRS_SALE, a = [q.a[0] + q.d[0] * DRS_ENTRA, q.a[1] + q.d[1] * DRS_ENTRA];
        return { a, d: q.d, len: L, b: [a[0] + q.d[0] * L, a[1] + q.d[1] * L] }; })
      .filter(z => z.len > 90);
  }
  const hasF1 = cars => cars.some(k => CAR_DEFS[k]?.f1);

  // ---------- geometría de cada carrera ----------
  const segType = (axis, v, t) => { const s = segs.find(s => s.axis === axis && Math.abs(s.v - v) < .1 && t >= s.s0 - 1 && t <= s.s1 + 1); return s ? s.type : 'paved'; };
  const right = (dx, dz) => [-dz, dx];   // a la derecha de la dirección de marcha (se maneja por la derecha)
  const onLine = v => Math.abs(v / G - Math.round(v / G)) < .02;
  function legInfo(p0, p1){
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), dx = (p1[0] - p0[0]) / L, dz = (p1[1] - p0[1]) / L;
    const a0 = p0[0] / S + 195, b0 = p0[1] / S + 253, a1 = p1[0] / S + 195, b1 = p1[1] / S + 253;
    let type = null;
    if (Math.abs(dx) < 1e-3 && onLine(a0)) type = segType('A', Math.round(a0 / G) * G, (b0 + b1) / 2);
    else if (Math.abs(dz) < 1e-3 && onLine(b0)) type = segType('B', Math.round(b0 / G) * G, (a0 + a1) / 2);
    const div = DIVIDED.has(type);
    const hw = (ROAD_W[type] || 9) / 2;
    // los aros van al medio de la calle y la cruzan entera (en avenidas y bulevares toman los dos carriles)
    return { dx, dz, L, type, div, hw, off: 0, laneOff: div ? 5 : 0, lane: div ? 6.6 : hw * 2 - 1.6, R: div ? hw - .3 : 4.4 };
  }
  function build(def){
    const W = def.route, E = [];
    for (let k = 0; k < W.length - 1; k++) E.push(legInfo(W[k], W[k + 1]));
    // polilínea corrida al carril y esquinas (giros de más de ~20°)
    const P = W.map((w, k) => {
      const ei = E[k - 1], eo = E[k];
      if (!ei){ const [rx, rz] = right(eo.dx, eo.dz); return { p: [w[0] + rx * eo.off, w[1] + rz * eo.off], d: [eo.dx, eo.dz], R: eo.R }; }
      if (!eo){ const [rx, rz] = right(ei.dx, ei.dz); return { p: [w[0] + rx * ei.off, w[1] + rz * ei.off], d: [ei.dx, ei.dz], R: ei.R }; }
      const turn = Math.acos(Math.max(-1, Math.min(1, ei.dx * eo.dx + ei.dz * eo.dz)));
      const [r1x, r1z] = right(ei.dx, ei.dz), [r2x, r2z] = right(eo.dx, eo.dz);
      const sx = ei.dx + eo.dx, sz = ei.dz + eo.dz, sl = Math.hypot(sx, sz) || 1;
      if (turn < .35) return { p: [w[0] + r1x * ei.off, w[1] + r1z * ei.off], d: [sx / sl, sz / sl], R: Math.min(ei.R, eo.R) };
      return { p: [w[0] + r1x * ei.off + r2x * eo.off, w[1] + r1z * ei.off + r2z * eo.off], d: [sx / sl, sz / sl], R: Math.max(ei.R, eo.R) + .4, corner: true };
    });
    // aros: en cada esquina y, entre esquinas, repartidos parejo cada 100 m como mucho (en la grilla caen en las bocacalles)
    let cps = [];
    let k0 = 0;
    for (let k = 1; k < P.length; k++){
      if (!P[k].corner && k < P.length - 1) continue;
      const pts = P.slice(k0, k + 1).map(q => q.p), cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const len = cum[cum.length - 1], nn = Math.max(1, Math.ceil(len / 100 - .03));
      for (let q = 1; q < nn; q++){
        const s = len * q / nn; let i = 1; while (cum[i] < s) i++;
        const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), a = pts[i - 1], b = pts[i], dl = cum[i] - cum[i - 1];
        cps.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d: [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl], R: Math.min(P[k0].R, P[k].R), lo: E[k - 1].laneOff, lap: 0 });
      }
      const prev = cps[cps.length - 1];
      if (prev && k < P.length - 1 && Math.hypot(prev.p[0] - P[k].p[0], prev.p[1] - P[k].p[1]) < 25) continue;   // curvas seguidas: un solo aro
      cps.push({ ...P[k], lap: 0 });
      k0 = k;
    }
    // vueltas: el recorrido es cerrado (termina donde larga) y los aros se repiten una vez por vuelta
    if (def.laps > 1){ const one = cps; cps = []; for (let l = 0; l < def.laps; l++) for (const q of one) cps.push({ ...q, lap: l, finish: false }); }
    const last = cps[cps.length - 1]; last.finish = true; last.R = Math.max(last.R, 4.4);
    // flechas: en cada esquina donde se dobla, una fila de carteles del otro lado del cruce (en la calle que sigue derecho)
    // apuntando hacia donde hay que doblar
    const { chev: chevrons, pre: preSigns } = turnSigns(W, def.laps > 1);
    // grilla de largada detrás de la línea: dos por fila (en calles angostas lado a lado; en bulevares uno por carril), filas amplias para evitar choques al spawnear
    const e0 = E[0], start = P[0].p;
    const perRow = 2, gap = Math.min(3.8, e0.lane / 2), [rx, rz] = right(e0.dx, e0.dz);
    const slot = q => { const row = Math.floor(q / perRow), col = q % perRow, lat = e0.div ? (col ? -e0.laneOff : e0.laneOff) : (col - (perRow - 1) / 2) * gap, back = 7 + row * 7.4;   // 12 autos en 6 filas: entran antes del círculo
      return { x: start[0] - e0.dx * back + rx * lat, z: start[1] - e0.dz * back + rz * lat, h: Math.atan2(e0.dx, e0.dz), row }; };
    const circle = [start[0] - e0.dx * 52 + rx * e0.laneOff, start[1] - e0.dz * 52 + rz * e0.laneOff];   // atrás de la grilla (en el carril derecho si hay cantero)
    let len = 0; for (const e of E) len += e.L;
    const cars = expandCars([def.car]), path = P.map(q => q.p), opt = def.drs ? { ...BASE_OPT, drs: 1 } : BASE_OPT;
    return { ...def, car: cars[0], cars, count: CUENTA_S, opt, E, start, cps, slot, circle, chevrons, preSigns, len, path, h0: Math.atan2(e0.dx, e0.dz),
      drsZones: opt.drs && hasF1(cars) ? drsZones(path) : [] };
  }
  // ---------- carreras creadas por los jugadores: cualquier punto del mapa, por las calles o a campo traviesa ----------
  const BASE_OPT = { speed: 1, turbo: 0, hour: null, crash: 1, dmg: 1, heal: 1, draft: 1, last: 1, drs: 0 };
  const MAX_SALA = 16, MAX_MIAS = 4;   // carreras creadas que puede haber a la vez en la sala y por jugador
  const along = (L, d) => {   // punto y dirección a d metros del principio de una línea
    for (let i = 1; i < L.length; i++){
      const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= l || i === L.length - 1){ const t = l ? Math.min(1, d / l) : 0; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d: l ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [0, 1] }; }
      d -= l;
    }
  };
  // ---------- carteles de giro ----------
  // Recorre la línea que se maneja (con las vueltas, si es circuito) y en cada curva de más de ~30° pone:
  //  · una fila de chevrones del otro lado de la esquina, de frente al que llega, apuntando para donde se dobla
  //    (ninguno adentro de una casa o un tapial: si no entra, se arrima a la esquina o se saltea)
  //  · un cartel de aviso con la flecha doblada ~35 m antes, a la derecha de la calle
  // Las curvas con varios quiebres seguidos cuentan como una sola. Devuelve { chev, pre }
  function turnSigns(line, wrap){
    const pts = []; for (const q of line) if (!pts.length || Math.hypot(q[0] - pts[pts.length - 1][0], q[1] - pts[pts.length - 1][1]) > .5) pts.push(q);
    if (pts.length < 3) return { chev: [], pre: [] };
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    const at = d => { d = wrap ? ((d % total) + total) % total : Math.max(0, Math.min(total, d)); let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
      const a = pts[i - 1], b = pts[i], l = cum[i] - cum[i - 1] || 1, t = (d - cum[i - 1]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const dirOf = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const wAt = (x, z) => Math.max(7, Math.min(22, calles.nearest(x, z, 14)?.w || 10));
    const cands = [];
    for (let i = wrap ? 0 : 1; i < pts.length - (wrap ? 1 : 1); i++){
      const d = cum[i], K = pts[i], a = dirOf(at(d - 12), K), b = dirOf(K, at(d + 12));
      const cr = a[0] * b[1] - a[1] * b[0], ang = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1])));
      if (ang < .52) continue;
      if (!wrap && (d < 15 || d > total - 8)) continue;   // ni en la largada ni pegado a la llegada
      cands.push({ d, K, ang, cr });
    }
    // quiebres a menos de 18 m: una sola curva (la del giro más fuerte)
    const turns = [];
    for (const c of cands){ const t = turns[turns.length - 1]; if (t && c.d - t.d < 18){ if (c.ang > t.ang) turns[turns.length - 1] = c; } else turns.push(c); }
    const chev = [], pre = [];
    for (const t of turns){
      const d = t.d, K = t.K, a = dirOf(at(d - 14), K), b = dirOf(K, at(d + 14));
      const rx = -a[1], rz = a[0], side = Math.sign(b[0] * rx + b[1] * rz) || 1;   // +1: dobla a la derecha
      const wi = wAt(...at(d - 10)), wo = wAt(...at(d + 10));
      // fila de chevrones del otro lado del cruce; en curvas suaves solo del lado de afuera
      const sharp = t.ang > 1.05;
      let lats = []; for (let l = -wi / 2 + 1.2; l <= wi / 2 - 1.2 + 1e-6; l += 2.4) lats.push(l);
      if (!sharp) lats = lats.filter(l => l * side <= .1);   // del lado de afuera de la curva (al revés de para donde dobla)
      if (!lats.length) lats = [-side * wi / 4];
      for (const ahead of [wo / 2 + 2.2, wo / 2 + 1, wo / 2 - .2, 2.5]){
        const cx = K[0] + a[0] * ahead, cz = K[1] + a[1] * ahead;
        const ok = lats.filter(l => { const x = cx + rx * l, z = cz + rz * l; return !api.solid(x, z) && !api.solid(x + a[0] * .6, z + a[1] * .6); });
        if (ok.length >= Math.min(2, lats.length)){ chev.push({ x: cx, z: cz, rx, rz, lats: ok, face: Math.atan2(-a[0], -a[1]), side }); break; }
      }
      // aviso antes de la esquina: a la derecha del que llega, sobre la vereda (o el borde de la calle si hay pared)
      const back = Math.min(35, Math.max(12, (d - (turns[turns.indexOf(t) - 1]?.d ?? -1e9)) * .55));
      if (!wrap && d - back < 6) continue;
      const P = at(d - back), A = dirOf(at(d - back - 6), at(d - back + 6)), w2 = wAt(P[0], P[1]) / 2;
      const R = right(A[0], A[1]);
      for (const off of [w2 + 1.1, w2 + .3, w2 - .6]){
        const px = P[0] + R[0] * off, pz = P[1] + R[1] * off;
        if (!api.solid(px, pz)){ pre.push({ x: px, z: pz, face: Math.atan2(-A[0], -A[1]), side }); break; }
      }
    }
    return { chev, pre };
  }
  const lineLen = L => { let s = 0; for (let i = 1; i < L.length; i++) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return s; };
  // tramos entre puntos de control: [{ line, street, len }] (también los usa el creador para dibujar el mapa)
  function legsOf(spec){
    const P = spec.closed ? [...spec.pts, spec.pts[0]] : spec.pts, out = [];
    for (let i = 1; i < P.length; i++){
      const st = P[i].s ? calles.route(P[i - 1], P[i]) : null, line = st || [[P[i - 1].x, P[i - 1].z], [P[i].x, P[i].z]];
      out.push({ line, street: !!st, len: lineLen(line) });
    }
    return out;
  }
  const startDir = (spec, legs) => { if (spec.ang >= 0) return spec.ang * Math.PI / 36; const q = along(legs[0].line, 9); return Math.atan2(q.p[0] - legs[0].line[0][0], q.p[1] - legs[0].line[0][1]); };
  // lugares de la grilla atrás de la línea: libres y con el camino despejado hasta ella. Si no entran los 12, se aprietan: en la largada no se choca
  const clear = (x, z, fx, fz, d) => { for (let t = 0; t <= d; t += .4) if (!api.fits(x + fx * t, z + fz * t, .25)) return false; return true; };
  function gridOf(x, z, h){
    const fx = Math.sin(h), fz = Math.cos(h), out = [];
    for (let row = 0; row < 18 && out.length < 12; row++) for (const l of [-1.9, 1.9]){
      const b = 7 + row * 7.4, px = x - fx * b - fz * l, pz = z - fz * b + fx * l;
      if (out.length < 12 && api.fits(px, pz, 1.5) && clear(px, pz, fx, fz, b)) out.push({ x: px, z: pz, h, row: Math.floor(out.length / 2) });
    }
    return out.length ? out : [{ x, z, h, row: 0 }];
  }
  function circleOf(x, z, h, skip){
    for (const d of [52, 62, 40, 75, 30, 95, 22]) for (const a of [0, .35, -.35, .8, -.8, 1.4, -1.4, 2, -2, Math.PI]){
      const px = x - Math.sin(h + a) * d, pz = z - Math.cos(h + a) * d;
      if (api.fits(px, pz, 3.4) && !RACES.some(q => q !== skip && !q.hidden && Math.hypot(q.circle[0] - px, q.circle[1] - pz) < 14)) return [px, pz];
    }
    return [x - Math.sin(h) * 14, z - Math.cos(h) * 14];
  }
  function buildCustom(id, code, spec, o){
    const legs = legsOf(spec), h0 = startDir(spec, legs), p0 = spec.pts[0], P = spec.closed ? [...spec.pts.slice(1), p0] : spec.pts.slice(1), one = [], chevrons = [], flags = [];
    P.forEach((q, i) => {
      const inn = along(legs[i].line, Math.max(0, legs[i].len - 4)).d, nx = legs[i + 1] || (spec.closed && spec.laps > 1 ? legs[0] : null), ou = nx ? along(nx.line, 4).d : inn;
      let dx = inn[0] + ou[0], dz = inn[1] + ou[1]; const l = Math.hypot(dx, dz); if (l < .3){ dx = inn[0]; dz = inn[1]; } else { dx /= l; dz /= l; }
      one.push({ p: [q.x, q.z], d: [dx, dz], R: SIZES[q.r][1], lap: 0, leg: legs[i] });
    });
    let cps = []; for (let k = 0; k < spec.laps; k++) for (const q of one) cps.push({ ...q, lap: k });
    cps[cps.length - 1].finish = true;
    if (spec.signs) for (const g of legs) if (!g.street) for (let d = 45; d < g.len - 25 && flags.length < 160; d += 45) flags.push(along(g.line, d));   // a campo: banderines que marcan el rumbo
    const len1 = legs.reduce((s, g) => s + g.len, 0), grid = gridOf(p0.x, p0.z, h0), path = legs.flatMap((g, i) => i ? g.line.slice(1) : g.line);
    let preSigns = [];
    if (spec.signs){ const t = turnSigns(path, spec.closed && spec.laps > 1); chevrons.push(...t.chev.slice(0, 80)); preSigns = t.pre.slice(0, 80); }   // carteles en todas las curvas
    const r = { id, code, spec, custom: true, owner: o.owner || '', by: o.by || '', hidden: !!o.hidden, name: spec.name || `Carrera de ${o.by || 'un vecino'}`, color: spec.color, laps: spec.laps,
      car: expandCars(spec.cars)[0], cars: expandCars(spec.cars), pick: spec.pick, count: COUNTS[spec.count], sub: spec.desc || `Creada por ${o.by || 'un vecino'}`,
      opt: { speed: SPEEDS[spec.speed][1], turbo: spec.turbo, hour: HOURS[spec.hour][1], crash: spec.crash, dmg: spec.dmg, heal: spec.heal, draft: spec.draft, last: spec.last, drs: spec.drs },
      field: legs.some(g => !g.street), start: [p0.x, p0.z], cps, chevrons, preSigns, flags, len: len1 * spec.laps, path, h0, slot: q => grid[q % grid.length] };
    r.drsZones = spec.drs && hasF1(r.cars) ? drsZones(spec.closed ? [...path, path[0]] : path) : [];
    r.circle = circleOf(p0.x, p0.z, h0, r);
    return r;
  }
  const RACES = RACE_DEFS.map(build);
  // Gran Prix Peyranense: carrera fija del juego armada con un código del creador; la pista (paredes, asfalto, tribunas) solo existe en carrera
  const GP = createGranPrix({ THREE, calles, solid: (x, z) => api.solid(x, z), reliefY: ruralReliefY });
  { const sp = decode(GPP_CODE);
    if (sp){ const r = buildCustom('gpp', GPP_CODE, { ...sp, name: 'Gran Prix Peyranense', desc: '', color: '#38bdf8' }, { by: 'Peyrano' });
      r.fixed = true; r.gp = true; r.by = '';
      r.chevrons = []; r.preSigns = [];   // sin flechas de giro: tiene carteles de frenado como un circuito de verdad
      r.sub = 'Fórmula 1 callejera: 2 vueltas de unos 7 km. Larga en la Av. Centenario (se usan las dos manos, con el cantero de isla), sale por el Acceso hasta el portal, vuelve por el campo con guardarraíl y trampas de arena en las curvas, y cierra por las calles del pueblo entre paredes, con escapatorias en las esquinas y la gente mirando desde la vereda. Frená con los carteles de 150, 100 y 50 m y usá el DRS en las rectas';
      try { GP.track(r); RACES.push(r); } catch (e) { console.warn('Gran Prix:', e); } } }

  // ---------- estilos y DOM ----------
  const css = document.createElement('style');
  css.textContent = `
  #raceLobby{position:fixed;right:14px;top:228px;display:none;gap:12px;background:rgba(12,18,26,.86);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px;color:#fff;z-index:30;font-size:13px;box-shadow:0 8px 30px rgba(0,0,0,.45);backdrop-filter:blur(4px)}
  #raceLobby canvas{width:250px;height:250px;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:#2c3a22;flex:none}
  #raceLobby .rl-col{width:290px;display:flex;flex-direction:column;gap:8px}
  #raceLobby h3{margin:0;font-size:17px;letter-spacing:.3px}
  #raceLobby .rl-sub{opacity:.75;font-size:11.5px;line-height:1.35}
  #raceLobby .rl-tag{display:inline-block;background:#f2c21b;color:#141b24;border-radius:5px;padding:1px 7px;font-weight:700;font-size:11px;margin-right:5px}
  #raceLobby .rl-box{background:rgba(255,255,255,.07);border-radius:8px;padding:7px 9px}
  #raceLobby .rl-box b.t{display:block;font-size:11px;opacity:.7;letter-spacing:.6px;margin-bottom:3px}
  #raceLobby table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
  #raceLobby td{padding:1.5px 2px}#raceLobby td:last-child{text-align:right}
  #raceLobby .rl-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:-1px;border:1px solid rgba(255,255,255,.6)}
  #raceLobby .rl-btn{border:0;border-radius:8px;padding:10px;font-weight:800;font-size:15px;cursor:pointer;background:#3fd16a;color:#0d2414;letter-spacing:.5px}
  #raceLobby .rl-btn:hover{filter:brightness(1.1)}#raceLobby .rl-btn.gray{background:#5b6570;color:#fff}
  #raceLobby .rl-sws{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
  #raceLobby .rl-sw{height:26px;border-radius:6px;border:2px solid rgba(255,255,255,.35);cursor:pointer;position:relative}
  #raceLobby .rl-sw.sel{border-color:#fff;box-shadow:0 0 0 2px #f2c21b}
  #raceLobby .rl-sw.taken{opacity:.25;cursor:not-allowed}
  #raceLobby .rl-cars{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}#raceLobby .rl-car{flex:1;min-width:84px;border:2px solid rgba(255,255,255,.3);border-radius:7px;background:rgba(255,255,255,.08);color:#fff;font-weight:700;font-size:12px;padding:6px 4px;cursor:pointer}#raceLobby .rl-car.sel{border-color:#f2c21b;background:rgba(242,194,27,.25)}
  #raceLobby .rl-hint{font-size:10.5px;opacity:.6}
  #raceHud{position:fixed;left:50%;top:52px;transform:translateX(-50%);display:none;gap:10px;z-index:20;pointer-events:none}
  #raceHud > div{background:rgba(12,18,26,.78);color:#fff;border-radius:9px;padding:6px 13px;text-align:center;min-width:78px}
  #raceHud small{display:block;font-size:10px;opacity:.7;letter-spacing:.7px}
  #raceHud b{font-size:20px;font-variant-numeric:tabular-nums}
  #raceBig{position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);font-size:96px;font-weight:900;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.7),0 0 3px #000;z-index:31;pointer-events:none;display:none}
  #raceWarn{position:fixed;left:50%;top:150px;transform:translateX(-50%);background:rgba(190,30,30,.9);color:#fff;font-weight:700;padding:8px 18px;border-radius:9px;z-index:31;pointer-events:none;display:none;font-size:15px;text-align:center}
  #raceWarn i{display:block;height:6px;margin-top:6px;background:rgba(255,255,255,.25);border-radius:3px;overflow:hidden}#raceWarn i u{display:block;height:100%;width:0;background:#fff}
  #raceRes{position:fixed;left:22px;top:50%;transform:translateY(-50%);display:none;z-index:32;pointer-events:none;width:290px;color:#fff;font-family:system-ui,Segoe UI,sans-serif;
    background:linear-gradient(135deg,rgba(16,22,32,.62),rgba(16,22,32,.38));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.14);border-left:4px solid var(--rc,#5ec8ff);
    border-radius:14px;padding:14px 16px 12px;box-shadow:0 10px 34px rgba(0,0,0,.35);animation:rrIn .45s cubic-bezier(.2,.9,.3,1.2)}
  @keyframes rrIn{from{opacity:0;transform:translate(-30px,-50%)}to{opacity:1;transform:translateY(-50%)}}
  .rr-h{display:flex;align-items:center;gap:10px;margin-bottom:10px}.rr-h em{font-style:normal;font-size:26px}.rr-h b{display:block;font-size:16px;line-height:1.15}.rr-h small{display:block;font-size:10.5px;letter-spacing:1.8px;opacity:.6;font-weight:700}
  .rr-list{list-style:none;margin:0;padding:0;font-variant-numeric:tabular-nums}
  .rr-list li{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;font-size:14px;margin-bottom:3px;background:rgba(255,255,255,.05)}
  .rr-list li.me{background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}.rr-list li.run{opacity:.6}
  .rr-list li em{font-style:normal;width:22px;text-align:center;font-weight:800;font-size:14px}.rr-list li i{width:9px;height:9px;border-radius:50%;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
  .rr-list li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rr-list li b{font-weight:700}.rr-list li small{font-size:11px;opacity:.6;margin-left:5px}
  .rr-f{margin-top:8px;font-size:12px;opacity:.8}
  #raceDraft{position:fixed;left:50%;top:112px;transform:translateX(-50%);display:none;z-index:20;pointer-events:none;background:rgba(12,18,26,.78);color:#fff;border-radius:9px;padding:5px 14px;text-align:center;font-weight:800;letter-spacing:.6px;min-width:160px;font-size:13px}
  #raceDraft i{display:block;height:5px;margin-top:4px;background:rgba(255,255,255,.2);border-radius:3px;overflow:hidden}#raceDraft i u{display:block;height:100%;background:#5ec8ff}
  #raceDraft.on{background:rgba(255,128,20,.93);font-size:21px;animation:rdPulse .3s infinite alternate}#raceDraft.on i u{background:#fff}
  #raceDraft small{display:block;font-size:11px;font-weight:700;opacity:.85;margin-top:2px}
  @keyframes rdPulse{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.07)}}
  #raceOut{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);display:none;z-index:31;pointer-events:none;text-align:center;color:#fff;background:rgba(150,20,20,.88);border-radius:14px;padding:12px 26px;box-shadow:0 8px 30px rgba(0,0,0,.45)}
  #raceOut b{display:block;font-size:64px;line-height:1.05;font-variant-numeric:tabular-nums}#raceOut span{font-size:15px;font-weight:700}
  #raceConfirm{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);display:none;z-index:36;pointer-events:none;background:rgba(16,20,28,.90);color:#fff;border:1px solid rgba(255,190,60,.55);border-radius:12px;padding:9px 16px;box-shadow:0 8px 24px rgba(0,0,0,.48);font:700 13px/1.3 system-ui,Segoe UI,sans-serif;text-align:center;white-space:nowrap;backdrop-filter:blur(6px)}
  #raceConfirm kbd{display:inline-block;padding:1px 6px;margin:0 2px;border-radius:5px;background:#e0483a;color:#fff;font:900 12px/1.25 system-ui,Segoe UI,sans-serif;vertical-align:baseline}
  #raceConfirm small{margin-left:6px;color:#ffd066;font-variant-numeric:tabular-nums;font-weight:800}
  #raceDrs{position:fixed;left:50%;top:150px;transform:translateX(-50%);display:none;z-index:20;pointer-events:none;background:rgba(12,18,26,.8);color:#9aa4ad;border:2px solid #5b636b;border-radius:8px;padding:3px 14px;text-align:center;font-weight:900;letter-spacing:1.5px;font-size:15px}
  #raceDrs small{display:block;font-size:10.5px;letter-spacing:.4px;font-weight:700;opacity:.85}
  #raceDrs.ok{color:#39e26a;border-color:#39e26a}#raceDrs.open{color:#0c1a10;background:#39e26a;border-color:#b6ffca;font-size:20px}
  #raceSpec{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);display:none;z-index:35;background:rgba(12,18,26,.9);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:10px 14px;box-shadow:0 10px 30px rgba(0,0,0,.5);align-items:center;gap:10px;font-family:system-ui,Segoe UI,sans-serif;pointer-events:auto;backdrop-filter:blur(6px)}
  #raceSpec .rs-info{display:flex;align-items:center;gap:8px;min-width:160px}
  #raceSpec .rs-dot{width:10px;height:10px;border-radius:50%;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.3)}
  #raceSpec .rs-txt{display:flex;flex-direction:column;line-height:1.2}
  #raceSpec .rs-txt small{font-size:10px;letter-spacing:.9px;color:#7ec8ff;font-weight:800;text-transform:uppercase}
  #raceSpec .rs-txt b{font-size:14px;white-space:nowrap;max-width:190px;overflow:hidden;text-overflow:ellipsis}
  #raceSpec .rs-txt span{font-size:11px;opacity:.75}
  #raceSpec button{border:0;border-radius:8px;padding:7px 11px;font-weight:800;font-size:12px;cursor:pointer;color:#fff;background:rgba(255,255,255,.14);transition:background .15s}
  #raceSpec button:hover{background:rgba(255,255,255,.25)}
  #raceSpec button.rs-exit{background:#d9483b;padding:7px 14px}
  #raceSpec button.rs-exit:hover{background:#ef584a}
  body.nohud #raceHud,body.nohud #raceLobby,body.nohud #raceDraft,body.nohud #raceDrs{display:none !important}
  body.racing #hud{display:none !important}`;
  document.head.appendChild(css);
  const el = (id, html = '') => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.appendChild(d); return d; };
  const lobbyEl = el('raceLobby', `<canvas width="500" height="500"></canvas><div class="rl-col"></div>`);
  const lobCv = lobbyEl.querySelector('canvas'), lobCol = lobbyEl.querySelector('.rl-col');
  const hudEl = el('raceHud', `<div><small>TIEMPO</small><b id="rhT">0:00.00</b></div><div><small>VUELTA</small><b id="rhL">1/2</b></div><div><small>CONTROL</small><b id="rhC">0/0</b></div><div><small>POSICIÓN</small><b id="rhP">1/1</b></div>`);
  const bigEl = el('raceBig'), warnEl = el('raceWarn'), resEl = el('raceRes'), draftEl = el('raceDraft'), outEl = el('raceOut'), confirmEl = el('raceConfirm'), drsEl = el('raceDrs'), specEl = el('raceSpec');
  let draftKey = '', drsKey = '', confirmSec = -1;
  const $ = id => document.getElementById(id);

  // ---------- 3D: círculos de inscripción ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
  function labelSprite(txt, col){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill();
    x.strokeStyle = col; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 40px system-ui, Segoe UI, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(5.2, 1.3, 1); return sp;
  }
  const X = createExtras({ THREE, scene, CAR_DEFS, api, calles, labelSprite });   // fantasma, semáforo, podio y repetición
  const CIRCLE_R = 5.4;
  function setupCircle(r){
    const g = new THREE.Group(); g.position.set(r.circle[0], .11 + ruralReliefY(r.circle[0], r.circle[1]), r.circle[1]);
    const col = new THREE.Color(r.color);
    const ringM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const ring = new THREE.Mesh(new THREE.RingGeometry(CIRCLE_R - .35, CIRCLE_R, 48).rotateX(-Math.PI / 2), ringM);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(CIRCLE_R - .35, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false }));
    const colM = new THREE.MeshBasicMaterial({ color: col, map: glowTex, transparent: true, opacity: .45, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(CIRCLE_R, CIRCLE_R, 3.2, 40, 1, true), colM); column.position.y = 1.6;
    const lab = labelSprite(`🏁 ${r.custom ? [...r.name].slice(0, 19).join('') : CAR_DEFS[r.car].name.replace('Toyota ', '').replace('Ford ', '')}`, r.color); lab.position.y = 4.6;
    g.add(ring, disc, column, lab); g.visible = false; scene.add(g);
    r.circleG = g; r.ringM = ringM; r.colM = colM;
  }
  for (const r of RACES) setupCircle(r);

  // ---------- 3D: aros, meta a cuadros y flecha ----------
  const checker = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d');
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++){ x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ringPool = [];
  // aros en medio círculo que salen del piso (arco de radio R, centro a nivel de la calle); geometrías por radio, cacheadas
  const geoCache = new Map();
  const ringGeos = R => { const k = R.toFixed(2); let g = geoCache.get(k);
    if (!g){ g = { arc: new THREE.TorusGeometry(R, .17, 10, 64, Math.PI), fin: new THREE.TorusGeometry(R, .42, 12, 64, Math.PI), fill: new THREE.CircleGeometry(R, 48, 0, Math.PI) }; geoCache.set(k, g); }
    return g; };
  function makeRing(){
    const m = new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: .55, depthWrite: false });
    const mesh = new THREE.Mesh(ringGeos(4.4).arc, m);
    const fill = new THREE.Mesh(ringGeos(4.4).fill, new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide }));
    const g = new THREE.Group(); g.add(mesh, fill); g.visible = false; scene.add(g);
    return { g, mesh, fill, m };
  }
  for (let i = 0; i < 3; i++) ringPool.push(makeRing());
  const finM = new THREE.MeshBasicMaterial({ map: checker, transparent: true, opacity: .95, depthWrite: false });
  const arrow = new THREE.Group();
  { const m = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .94 });
    const head = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.85, 4).rotateX(Math.PI / 2), m); head.position.z = 1.25; head.scale.y = .35;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.65, .26, 1.85), m); tail.position.z = -.25;
    arrow.add(head, tail); arrow.renderOrder = 20; head.renderOrder = tail.renderOrder = 20; arrow.visible = false; scene.add(arrow); }
  // carteles de flecha (amarillo con chevrones negros) en la calle que sigue derecho, apuntando hacia donde hay que doblar
  const chevTex = dir => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#f2c21b'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#111'; x.lineWidth = 7; x.strokeRect(4, 4, 120, 120);
    x.fillStyle = '#111';
    for (const o of [-26, 14]){ x.beginPath(); const a = 64 + o * dir;
      x.moveTo(a - 16 * dir, 22); x.lineTo(a + 18 * dir, 64); x.lineTo(a - 16 * dir, 106); x.lineTo(a - 34 * dir, 106); x.lineTo(a, 64); x.lineTo(a - 34 * dir, 22); x.closePath(); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const chevMat = { 1: new THREE.MeshBasicMaterial({ map: chevTex(1), side: THREE.DoubleSide }), [-1]: new THREE.MeshBasicMaterial({ map: chevTex(-1), side: THREE.DoubleSide }) };
  const flagGeo = new THREE.PlaneGeometry(.9, .55).translate(.45, 2.1, 0), flagPost = new THREE.BoxGeometry(.06, 2.4, .06).translate(0, 1.2, 0);
  const chevGeo = new THREE.PlaneGeometry(2.1, 1.5), postGeo = new THREE.BoxGeometry(.1, 1, .1), postMat = new THREE.MeshBasicMaterial({ color: 0x3b4046 });
  // aviso antes de la esquina: rombo amarillo con la flecha doblada para el lado del giro
  const preTex = dir => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
    x.translate(64, 64); x.rotate(Math.PI / 4); x.fillStyle = '#f2c21b'; x.fillRect(-42, -42, 84, 84); x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(-39, -39, 78, 78); x.setTransform(1, 0, 0, 1, 0, 0);
    const X = v => dir > 0 ? v : 128 - v;   // dibujada para la derecha; para la izquierda, espejada
    x.strokeStyle = '#111'; x.lineWidth = 11; x.lineJoin = 'round'; x.lineCap = 'butt';
    x.beginPath(); x.moveTo(X(50), 100); x.lineTo(X(50), 62); x.quadraticCurveTo(X(50), 46, X(66), 46); x.lineTo(X(78), 46); x.stroke();
    x.fillStyle = '#111'; x.beginPath(); x.moveTo(X(98), 46); x.lineTo(X(76), 27); x.lineTo(X(76), 65); x.closePath(); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const preMat = { 1: new THREE.MeshBasicMaterial({ map: preTex(1), transparent: true, alphaTest: .5, side: THREE.DoubleSide }), [-1]: new THREE.MeshBasicMaterial({ map: preTex(-1), transparent: true, alphaTest: .5, side: THREE.DoubleSide }) };
  const preGeo = new THREE.PlaneGeometry(1.9, 1.9);
  const drsTex = (top, bot, col) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#101215'; x.fillRect(0, 0, 256, 128); x.strokeStyle = col; x.lineWidth = 8; x.strokeRect(6, 6, 244, 116);
    x.fillStyle = col; x.font = 'bold 64px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(top, 128, 52);
    x.fillStyle = '#fff'; x.font = 'bold 22px Arial, sans-serif'; x.fillText(bot, 128, 102);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const drsMat = { on: new THREE.MeshBasicMaterial({ map: drsTex('DRS', 'ZONA DE DRS', '#39e26a'), side: THREE.DoubleSide }), off: new THREE.MeshBasicMaterial({ map: drsTex('DRS', 'FIN DE LA ZONA', '#ff4b3e'), side: THREE.DoubleSide }) };
  const drsGeo = new THREE.PlaneGeometry(2.4, 1.2), drsLine = new THREE.PlaneGeometry(1, .45).rotateX(-Math.PI / 2), drsLineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  function setupChev(r){
    const g = new THREE.Group(); g.visible = false; scene.add(g); r.chevG = g;
    for (const c of r.chevrons) for (const l of c.lats){
      const bx = c.x + c.rx * l, bz = c.z + c.rz * l;
      const b = new THREE.Group(); b.position.set(bx, ruralReliefY(bx, bz), bz); b.rotation.y = c.face;
      const pl = new THREE.Mesh(chevGeo, chevMat[c.side]); pl.position.y = 1.75;
      const po = new THREE.Mesh(postGeo, postMat); po.scale.y = 1.05; po.position.y = .52;
      b.add(pl, po); g.add(b);
    }
    for (const c of r.preSigns || []){
      const b = new THREE.Group(); b.position.set(c.x, ruralReliefY(c.x, c.z), c.z); b.rotation.y = c.face;
      const pl = new THREE.Mesh(preGeo, preMat[c.side]); pl.position.y = 2.35;
      const po = new THREE.Mesh(postGeo, postMat); po.scale.y = 1.6; po.position.y = .8;
      b.add(pl, po); g.add(b);
    }
    for (const z of r.drsZones || []){   // DRS: línea blanca y carteles al principio y al final de cada zona
      const w = Math.max(9, Math.min(22, calles.nearest(z.a[0], z.a[1], 14)?.w || 10));
      for (const [p, mat] of [[z.a, drsMat.on], [z.b, drsMat.off]]){
        const ln = new THREE.Mesh(drsLine, drsLineMat); ln.scale.x = w; ln.position.set(p[0], ruralReliefY(p[0], p[1]) + .06, p[1]); ln.rotation.y = Math.atan2(z.d[0], z.d[1]); g.add(ln);
        for (const sd of [-1, 1]){
          const x = p[0] - z.d[1] * sd * (w / 2 + 1.3), zz = p[1] + z.d[0] * sd * (w / 2 + 1.3);
          if (api.solid?.(x, zz)) continue;
          const b = new THREE.Group(); b.position.set(x, ruralReliefY(x, zz), zz); b.rotation.y = Math.atan2(-z.d[0], -z.d[1]);
          const pl = new THREE.Mesh(drsGeo, mat); pl.position.y = 2.3;
          const po = new THREE.Mesh(postGeo, postMat); po.scale.y = 1.8; po.position.y = .9;
          b.add(pl, po); g.add(b);
        }
      }
    }
    if (r.flags?.length){   // banderines de los tramos a campo, del color de la carrera
      const fl = new THREE.InstancedMesh(flagGeo, new THREE.MeshBasicMaterial({ color: r.color, side: THREE.DoubleSide }), r.flags.length * 2), po = new THREE.InstancedMesh(flagPost, postMat, r.flags.length * 2), m = new THREE.Object3D();
      r.flags.forEach((f, i) => [-6, 6].forEach((l, j) => {
        const x = f.p[0] - f.d[1] * l, z = f.p[1] + f.d[0] * l; m.position.set(x, ruralReliefY(x, z), z); m.rotation.y = Math.atan2(f.d[0], f.d[1]); m.scale.setScalar(api.solid(x, z) ? 0 : 1); m.updateMatrix();
        fl.setMatrixAt(i * 2 + j, m.matrix); po.setMatrixAt(i * 2 + j, m.matrix);
      }));
      fl.frustumCulled = po.frustumCulled = false; g.add(fl, po);
    }
  }
  function freeRace(r){   // saca de la escena y de la memoria de video lo propio de la carrera
    for (const g of [r.circleG, r.chevG]){
      scene.remove(g);
      g.traverse(o => { if (o.isInstancedMesh){ o.dispose(); if (o.material !== postMat) o.material.dispose(); } });
    }
    r.circleG.traverse(o => { if (!o.isSprite) o.geometry?.dispose(); if (o.material){ if (o.isSprite) o.material.map?.dispose(); o.material.dispose(); } });
  }
  for (const r of RACES) setupChev(r);
  // columna de luz sobre el próximo aro de las carreras creadas: en el campo el aro solo no se ve de lejos
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 70, 16, 1, true).translate(0, 35, 0), new THREE.MeshBasicMaterial({ color: 0x5ec8ff, map: glowTex, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  beam.visible = false; scene.add(beam);
  function showRing(slot, cp, kind){
    const r = ringPool[slot]; if (!cp){ r.g.visible = false; return; }
    const G2 = ringGeos(cp.R);
    r.g.visible = true; r.g.position.set(cp.p[0], .02 + ruralReliefY(cp.p[0], cp.p[1]), cp.p[1]); r.g.rotation.y = Math.atan2(cp.d[0], cp.d[1]);
    r.fill.geometry = G2.fill;
    if (cp.finish){ r.mesh.geometry = G2.fin; r.mesh.material = finM; r.fill.material.color.set(0xffffff); }
    else { r.mesh.geometry = G2.arc; r.mesh.material = r.m; r.m.color.set(kind === 'next' ? 0x5ec8ff : 0xbfe8ff); r.fill.material.color.set(0x5ec8ff); }
    r.m.opacity = kind === 'next' ? .7 : .3; r.fill.material.opacity = kind === 'next' ? .1 : .03;
    r.kind = kind;
  }

  // ---------- estado ----------
  const fmt = ms => { if (ms == null || !isFinite(ms)) return '--:--.--'; const t = Math.max(0, ms) / 1000, m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };
  const BEST = (() => { try { return JSON.parse(localStorage.getItem('peyrano-race-best-v2') || '{}'); } catch (e) { return {}; } })();
  const saveBest = () => { try { localStorage.setItem('peyrano-race-best-v2', JSON.stringify(BEST)); } catch (e) {} };
  const roomTimes = {};   // raceId -> Map(nombre -> mejor tiempo) de los que están o estuvieron en la sala
  const lobbies = {};     // raceId -> Map(peerId -> { ready, color, name, best, t })
  for (const r of RACES){ roomTimes[r.id] = new Map(); lobbies[r.id] = new Map(); }

  // ---------- carreras creadas en la Comuna: se publican para toda la sala y aparecen con su círculo como las demás ----------
  function removeRace(id){
    const i = RACES.findIndex(q => q.id === id); if (i < 0) return;
    const r = RACES[i]; if (r.fixed) return false; if (race && race.r === r){ r.dead = true; return false; }   // la estoy corriendo: se borra al terminar
    freeRace(r); RACES.splice(i, 1);
    if (inCircle === r){ inCircle = null; lobbyStage = 'idle'; refreshLobby(); }
    return true;
  }
  function addCustom(code, spec, o){
    const r = buildCustom(o.id || idOf(code), code, spec, o);
    RACES.push(r); setupCircle(r); setupChev(r);
    if (!roomTimes[r.id]) roomTimes[r.id] = new Map();
    if (!lobbies[r.id]) lobbies[r.id] = new Map();
    return r;
  }
  const customs = () => RACES.filter(r => r.custom && !r.hidden && !r.fixed);
  // '' si se publicó; si no, por qué no
  function publish(spec){
    if (!online()) return 'Para publicar una carrera tenés que estar en una sala online (podés probarla igual)';
    const bad = problem(spec); if (bad) return bad;
    const code = encode(spec), id = idOf(code), old = RACES.find(q => q.id === id);
    if (old) return 'Esa carrera ya está en la sala';
    if (customs().length >= MAX_SALA) return `Ya hay ${MAX_SALA} carreras creadas en la sala: quitá alguna`;
    if (customs().filter(r => r.owner === selfId()).length >= MAX_MIAS) return `Podés tener hasta ${MAX_MIAS} carreras publicadas a la vez: quitá alguna`;
    addCustom(code, decode(code), { owner: selfId(), by: mp.playerName || 'Vecino' });
    send({ k: 'def', r: id, code, ow: selfId(), by: mp.playerName || 'Vecino', nw: 1 });
    return '';
  }
  const canRemove = r => r.owner === selfId() || api.isAdmin() || !mp.getPeer(r.owner);
  function unpublish(id){ const r = RACES.find(q => q.id === id); if (!r?.custom || r.fixed || !canRemove(r)) return false; send({ k: 'undef', r: id, adm: api.isAdmin() ? 1 : 0 }); removeRace(id); return true; }
  function gotDef(e, from){
    if (typeof e.code !== 'string' || e.code.length > 1200) return;
    const spec = decode(e.code); if (!spec || problem(spec)) return;
    const code = encode(spec), id = idOf(code), old = RACES.find(q => q.id === id), owner = typeof e.ow === 'string' ? e.ow.slice(0, 64) : from, by = String(e.by || nameOf(from)).slice(0, 18);
    if (old){ if (owner < old.owner){ old.owner = owner; old.by = by; } return; }   // dos publicaron el mismo código a la vez: queda el de menor id para todos
    if (customs().length >= MAX_SALA) return;
    const r = addCustom(code, spec, { owner, by });
    if (e.nw) api.toast(`🏁 ${by} publicó la carrera "${r.name}": larga en ${calles.label(r.start[0], r.start[1])}`);
  }
  // al que entra a la sala le manda cada carrera su dueño (o, si el dueño se fue, el de menor id). Al salir de la sala se borran todas
  const told = new Map(); let syncT = 0, wasOn = false;
  function syncCustoms(dt){
    if (!mp.connected){ if (wasOn){ wasOn = false; told.clear(); for (const r of customs()) removeRace(r.id); } return; }
    wasOn = true; if ((syncT += dt) < 1) return; syncT = 0;
    const ids = mp.peerIds, now = performance.now();
    for (const id of told.keys()) if (!ids.includes(id)) told.delete(id);
    for (const id of ids){
      const t = told.get(id) || { n: 0, at: now + 1500 }; told.set(id, t);
      if (t.n >= 2 || now < t.at) continue;
      t.n++; t.at = now + 8000;   // se manda dos veces por si el primer paquete se pierde mientras se conecta
      for (const r of customs()){ const boss = r.owner !== id && (r.owner === selfId() || mp.getPeer(r.owner)) ? r.owner : [selfId(), ...ids.filter(q => q !== id)].sort()[0]; if (boss === selfId()) send({ k: 'def', r: r.id, code: r.code, ow: r.owner, by: r.by }, id); }
    }
  }
  // prueba: la corrés solo, con o sin conexión, sin publicarla. done(ms | null) al terminar o abandonar
  function test(spec, done){
    const bad = problem(spec); if (bad) return bad;
    if (race) return 'Ya estás corriendo una carrera';
    removeRace('prueba');
    const code = encode(spec), r = addCustom(code, decode(code), { id: 'prueba', owner: selfId(), by: mp.playerName || 'vos', hidden: true }), sid = selfId() + ':p' + Date.now().toString(36);
    const had = new Set(api.cars());
    startRace(r, sid, [selfId()], { [selfId()]: r.color }, Date.now() + r.count * 1000);
    if (!race){ removeRace('prueba'); return 'No se pudo sacar el auto para la prueba'; }
    race.test = { done, keep: had.has(race.car) };
    send({ k: 'go', r: r.id, sid, ids: [selfId()] });   // para los demás soy alguien que está corriendo: nos atravesamos
    return '';
  }
  const noteTime = (rid, name, ms) => { if (!name || !(ms > 0)) return; const m = roomTimes[rid], o = m.get(name); if (o == null || ms < o) m.set(name, ms); };
  let forceOnline = false;
  const online = () => forceOnline || mp.connected;
  let inCircle = null, lobbyStage = 'idle', myColor = null, myCar = '', lobT = 0, goT = 0, leaveT = 0, lobbyDirty = true, lobbyKey = '';
  let race = null;   // carrera en curso: { r, sid, ids, names, colors, t0, cp, phase, ... }
  let resT = 0, warnTxt = '', holdR = 0, released = false;

  const selfId = () => mp.selfId || 'yo';
  const nameOf = id => id === selfId() ? (mp.playerName || 'Vos') : (mp.getPeer(id)?.name || 'Jugador');
  function lobbyMembers(r){
    const now = performance.now(), out = [];
    if (inCircle === r) out.push({ id: selfId(), ready: lobbyStage === 'ready', color: myColor, car: myCar, name: nameOf(selfId()), me: true });
    for (const [id, v] of lobbies[r.id]){ if (now - v.t < 4500 && mp.getPeer(id)) out.push({ id, ...v }); }
    return out.sort((a, b) => a.id < b.id ? -1 : 1);
  }

  // ---------- red ----------
  const okColor = c => RACE_COLORS.some(q => q[1] === c) ? c : null;
  function send(o, to){ if (mp.connected) mp.sendRace({ t: 'race', ...o }, to); }
  // reloj compartido para largar todos juntos: mientras están en el círculo, cada aviso 'lob' lleva la hora del que lo manda
  // y los demás le contestan 'png' con la suya; con la ida y vuelta se estima la diferencia de relojes (su reloj − el mío, en ms)
  const clockOff = new Map();   // peerId -> { off, rtt } (se queda con la medición de menor ida y vuelta, la más precisa)
  function goAtFromPacket(e, id, count){
    const o = clockOff.get(id), now = Date.now();
    let at = o ? e.at - o.off : NaN;
    // sin medición (o con una que da cualquier cosa): lo que faltaba cuando lo mandó, menos una latencia estimada
    if (!isFinite(at) || at - now > count * 1000 + LARGADA_MARGEN_MS + 1500 || at - now < -2000) at = now + (e.at - e.sent) - 60;
    return at;
  }
  function onNet(e, id){
    const r = RACES.find(q => q.id === e.r); if (!r) return;
    if (e.k === 'png'){
      const rtt = Date.now() - e.ts0;
      if (rtt >= 0 && rtt < 3000 && isFinite(e.ts1)){ const o = clockOff.get(id); if (!o || rtt <= o.rtt) clockOff.set(id, { off: e.ts1 - (e.ts0 + rtt / 2), rtt }); }
      return;
    }
    if (e.k === 'lob'){
      if (e.in) lobbies[r.id].set(id, { ready: !!e.rd, color: okColor(e.c), car: r.cars.includes(e.a) ? e.a : '', name: String(e.n || nameOf(id)).slice(0, 18), best: e.b || null, t: performance.now() });
      else lobbies[r.id].delete(id);
      if (e.b) noteTime(r.id, e.n || nameOf(id), e.b);
      if (e.in && e.ts && inCircle === r) send({ k: 'png', r: r.id, ts0: e.ts, ts1: Date.now() }, id);
      lobbyDirty = true;
    } else if (e.k === 'go'){
      lobbies[r.id].clear();
      if (Array.isArray(e.ids) && e.ids.includes(selfId()) && (!race || race.sid !== e.sid)){
        if (!race) startRace(r, e.sid, e.ids, e.cols || {}, isFinite(e.at) && isFinite(e.sent) ? goAtFromPacket(e, id, r.count) : Date.now() + r.count * 1000, !!e.wl);
      }
    } else if (race && e.sid === race.sid){
      if (e.k === 'ld'){ race.loaded?.add(id); return; }
      if (e.k === 'cd'){
        if (race.phase === 'load'){
          race.goAt = isFinite(e.at) && isFinite(e.sent) ? goAtFromPacket(e, id, r.count) : Date.now() + r.count * 1000;
          race.phase = 'count'; bigEl.style.fontSize = ''; bigEl.textContent = '';
        }
        return;
      }
      const rc = race.racers.get(id); if (!rc) return;
      if (e.k === 'cp') rc.cp = e.n | 0;
      else if (e.k === 'fin'){ rc.ms = e.ms; rc.done = true; noteTime(r.id, rc.name, e.ms); }
      else if (e.k === 'ab') rc.out = true;
    } else if (e.k === 'fin'){ noteTime(r.id, e.nm || nameOf(id), e.ms); lobbyDirty = true; }
  }

  // ---------- HUD del círculo ----------
  function drawLobbyMap(r){
    const c = lobCv.getContext('2d'), W = lobCv.width, H = lobCv.height;
    let cx = 0, cz = 0; for (const p of r.path){ cx += p[0]; cz += p[1]; } cx /= r.path.length; cz /= r.path.length;
    let rad = 0; for (const p of r.path) rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cz));
    const sc = (W / 2 - 22) / (rad + 25);   // px por metro
    c.save(); c.fillStyle = '#2c3a22'; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H / 2); c.rotate(MAPROT); c.scale(sc, sc);
    c.drawImage(off, -(cx + OFF / 2), -(cz + OFF / 2), off.width * OSC, off.height * OSC);
    drawRoute(c, (x, z) => [x - cx, z - cz], 2 / sc, r, -1);
    c.restore();
  }
  // dibuja el recorrido (línea, aros y largada) en cualquier mapa; px = tamaño de un pixel de pantalla en las unidades del contexto
  function drawRoute(c, T, px, r, nextIdx){
    c.lineJoin = c.lineCap = 'round';
    c.beginPath(); r.path.forEach((p, i) => { const [a, b] = T(p[0], p[1]); i ? c.lineTo(a, b) : c.moveTo(a, b); });
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 7 * px; c.stroke();
    c.strokeStyle = r.color; c.lineWidth = 4 * px; c.stroke();
    const lap0 = r.cps.filter(q => q.lap === 0);
    lap0.forEach((q, i) => {
      const [a, b] = T(q.p[0], q.p[1]), gi = race && race.r === r ? race.cp : -1;
      const isNext = nextIdx >= 0 && r.cps[nextIdx] && r.cps[nextIdx].p === q.p;
      c.fillStyle = isNext ? '#5ec8ff' : '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1.5 * px;
      c.beginPath(); c.arc(a, b, (isNext ? 6 : 3.4) * px, 0, Math.PI * 2); c.fill(); c.stroke();
    });
    // largada / meta a cuadros
    const [sa, sb] = T(r.start[0], r.start[1]), s = 5 * px;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(sa - 2 * s + i * s, sb - 2 * s + j * s, s, s); }
    c.strokeStyle = '#000'; c.lineWidth = px; c.strokeRect(sa - 2 * s, sb - 2 * s, 4 * s, 4 * s);
  }
  // tabla de la última carrera que corriste (en la sala, al volver a la largada)
  function lastResHtml(r){
    if (!lastRes || lastRes.rid !== r.id) return '';
    const t = document.createElement('div'); lastRes.draw(t);
    return `<div class="rl-box"><b class="t">TU ÚLTIMA CARRERA</b>${t.querySelector('.rr-list')?.outerHTML || ''}<div class="rl-hint">${t.querySelector('.rr-f')?.textContent || ''}</div></div>`;
  }
  function lobbyHtml(r){
    if (BEST[r.id]) noteTime(r.id, mp.playerName, BEST[r.id]);
    const mem = lobbyMembers(r), taken =new Set(mem.filter(m => !m.me && m.color).map(m => m.color));
    const times = [...roomTimes[r.id]].sort((a, b) => a[1] - b[1]).slice(0, 8);
    const def = CAR_DEFS[r.car], multi = r.cars.length > 1, o = r.opt;
    const rules = r.custom ? [o.speed !== 1 && `velocidad ${Math.round(o.speed * 100)} %`, o.turbo && TURBOS[o.turbo].toLowerCase().replace('infinito', 'turbo infinito'), !o.crash && 'sin choques entre autos', !o.dmg && 'sin daño', !o.heal && 'los aros no reparan', !o.draft && 'sin rebufo', !o.last && 'sin ayuda al último', o.hour != null && HOURS[r.spec.hour][0].toLowerCase()].filter(Boolean).join(' · ') : '';
    const pickCar = multi && !r.pick ? `<b class="t">ELEGÍ TU VEHÍCULO</b><div class="rl-cars">${r.cars.map(k => `<button class="rl-car${k === myCar ? ' sel' : ''}" data-car="${k}">${CAR_DEFS[k].icon} ${esc(CAR_DEFS[k].short || CAR_DEFS[k].name.split(' ').slice(1, 2).join(' '))}</button>`).join('')}</div>` : '';
    let act = '';
    if (race && race.r === r) act = `<div class="rl-box">Carrera en curso…</div>`;
    else if (lobbyStage === 'idle') act = lastRes?.rid === r.id
      ? `<button class="rl-btn" data-a="again">🔁 VOLVER A CORRER</button><div class="rl-hint">Tecla L · Para irte, salí del círculo</div>`
      : `<button class="rl-btn" data-a="ready">LISTO</button><div class="rl-hint">Tecla L · Salí del círculo para cancelar</div>`;
    else if (lobbyStage === 'color') act = `<div class="rl-box">${pickCar}<b class="t">ELEGÍ TU COLOR</b><div class="rl-sws">${RACE_COLORS.map(([n, c], i) => `<button class="rl-sw${c === myColor ? ' sel' : ''}${taken.has(c) ? ' taken' : ''}" title="${n} (${i + 1})" data-c="${c}" style="background:${c}"></button>`).join('')}</div></div>
      <button class="rl-btn" data-a="confirm"${myColor ? '' : ' disabled style="opacity:.5"'}>CONFIRMAR</button><div class="rl-hint">Teclas 1–9 para el color · L para confirmar</div>`;
    else act = `<div class="rl-box">✅ Listo. ${mem.length > 1 ? 'Esperando que estén todos listos…' : 'Largando…'}</div><button class="rl-btn gray" data-a="cancel">CANCELAR</button>`;
    return `<h3>🏁 ${esc(r.name)}</h3>
      <div><span class="rl-tag">${r.cars.every(k => CAR_DEFS[k].f1) ? '🏎️ Fórmula 1' + (r.pick ? ' · escudería al azar' : ' · elegí escudería') : multi ? r.cars.map(k => CAR_DEFS[k].icon).join(' ') + (r.pick ? ' al azar' : ' a elección') : def.icon + ' ' + def.name}</span>${r.drsZones?.length ? `<span class="rl-tag" style="background:#39e26a">DRS × ${r.drsZones.length}</span>` : ''}<span class="rl-tag">${r.laps > 1 ? r.laps + " vueltas" : "De punta a punta"}</span><span class="rl-tag">${(r.len / 1000).toFixed(1).replace('.', ',')} km</span></div>
      <div class="rl-sub">${esc(r.sub)}.${r.custom && r.spec.desc ? ` Creada por ${esc(r.by)}.` : ''}${rules ? ` <b>Reglas:</b> ${rules}.` : ''}${r.drsZones?.length ? ` <b>DRS:</b> en las zonas marcadas, si vas a menos de 1 s del de adelante, <b>Shift</b> abre el alerón (se cierra al frenar).` : ''} Pasá por todos los aros; si te desviás o salteás uno, mantené <b>R</b> 3 s para volver al último.</div>
      <div class="rl-box"><b class="t">EN EL CÍRCULO (${mem.length})</b>${mem.map(m => `<div><span class="rl-dot" style="background:${m.color || 'transparent'}"></span>${esc(m.name)}${m.me ? ' (vos)' : ''}${multi && !r.pick && m.car ? ' ' + CAR_DEFS[m.car].icon : ''} ${m.ready ? '✅' : '⏳'}</div>`).join('')}</div>
      <div class="rl-box"><b class="t">TIEMPOS EN LA SALA</b>${times.length ? `<table>${times.map(([n, t], i) => `<tr><td>${i + 1}. ${esc(n)}</td><td>${fmt(t)}</td></tr>`).join('')}</table>` : '<div class="rl-hint">Todavía nadie corrió esta carrera.</div>'}
      ${BEST[r.id] ? `<div class="rl-hint" style="margin-top:4px">Tu mejor tiempo: <b>${fmt(BEST[r.id])}</b></div>` : ''}</div>
      ${lastResHtml(r)}${act}${mem.length === 1 && X.ghost.has(r.id) && !(race && race.r === r) ? `<button class="rl-btn gray" data-a="ghost" style="margin-top:6px">👻 Fantasma de tu récord: ${X.ghost.on ? 'SÍ' : 'NO'}</button><div class="rl-hint">Solo aparece si corrés solo</div>` : ''}`;
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function refreshLobby(){
    if (!inCircle || spec){ lobbyEl.style.display = 'none'; return; }
    const html = lobbyHtml(inCircle);
    if (html !== lobbyKey){ lobCol.innerHTML = html; lobbyKey = html; }
    lobbyEl.style.display = 'flex';
  }
  lobbyEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !inCircle) return;
    if (b.dataset.a === 'ready') pressReady();
    else if (b.dataset.a === 'ghost') X.ghost.on = !X.ghost.on;
    else if (b.dataset.a === 'again'){ pressReady(); confirmColor(); }   // mismo color que la vez anterior, derecho a LISTO
    else if (b.dataset.a === 'confirm') confirmColor();
    else if (b.dataset.a === 'cancel'){ lobbyStage = 'color'; }
    else if (b.dataset.car){ myCar = b.dataset.car; lobT = 0; }
    else if (b.dataset.c && !b.classList.contains('taken')) myColor = b.dataset.c;
    lobbyDirty = true; refreshLobby();
  });
  function pressReady(){ if (lobbyStage === 'idle'){ lobT = 0; lobbyStage = 'color'; if (!myColor){ const taken = new Set(lobbyMembers(inCircle).filter(m => !m.me && m.color).map(m => m.color)); myColor = (RACE_COLORS.find(([, c]) => !taken.has(c)) || RACE_COLORS[0])[1]; } } }
  function confirmColor(){ if (lobbyStage === 'color' && myColor){ lobT = 0; const taken = lobbyMembers(inCircle).some(m => !m.me && m.color === myColor && m.id < selfId()); if (!taken) lobbyStage = 'ready'; } }
  addEventListener('keydown', e => {
    if (!inCircle || race || !api.canAct()) return;
    if (e.code === 'KeyL' && !e.repeat){ if (lobbyStage === 'idle'){ pressReady(); if (lastRes?.rid === inCircle.id) confirmColor(); } else if (lobbyStage === 'color') confirmColor(); lobbyDirty = true; refreshLobby(); }
    const n = /^Digit([1-9])$/.exec(e.code);
    if (n && lobbyStage === 'color'){ const c = RACE_COLORS[+n[1] - 1][1]; if (!lobbyMembers(inCircle).some(m => !m.me && m.color === c)) myColor = c; lobbyDirty = true; refreshLobby(); }
  });

  // ---------- largada ----------
  // goAt = hora (Date.now() de esta compu) del "¡YA!"; es la misma para todos los competidores
  function startRace(r, sid, ids, cols, goAt, waitLoad = false){
    const uIds = [...new Set(ids)];
    const idx = uIds.indexOf(selfId());
    if (idx < 0) return;
    const sl = r.slot(idx), key = r.cars.length < 2 ? r.car : r.pick ? r.cars[hash(sid + selfId()) % r.cars.length] : r.cars.includes(myCar) ? myCar : r.car;
    const had = new Set(api.cars());
    const c = api.takeCar(key, sl.x, sl.z, sl.h);
    if (!c) return;
    const keep = had.has(c);   // llegaste con ese mismo vehículo: es tuyo y al terminar vuelve con vos
    api.setTempPaint(c, cols[selfId()] || myColor || r.color);
    c.state.nitro = sl.row === 0 ? .35 : sl.row === 1 ? .65 : 1;   // los de adelante largan con menos turbo
    c.state.nitroLock = false;
    const racers = new Map(uIds.map(id => [id, { id, name: nameOf(id), color: okColor(cols[id]) || '#fff', cp: 0, ms: null, done: false, out: false }]));
    for (const q of uIds) activeRacers.set(q, sid);
    const useLoad = !!(waitLoad && uIds.length > 1);
    race = { r, sid, ids: uIds, racers, car: c, phase: useLoad ? 'load' : 'count', goAt: isFinite(goAt) ? goAt : Date.now() + r.count * 1000, run: 0, t0: 0, cp: 0, last: -1, ms: null, respawnGhostT: 0, ghostSet: new Set(uIds),
      loaded: new Set(), loadDone: false, loadFrames: 0, loadT0: performance.now(), loadPingT: 0, cdSent: false,
      outT: 0, draft: 0, draftT: 0, catchUp: false, keep };
    stopSpectate();
    homeGo = null; lastRes = null; repDone = false; pendRep = null; podName = null; X.podium.remove();
    X.ghost.start(r.id, c, uIds.length === 1);
    X.lights.place(r.start[0], r.start[1], r.h0);
    X.replay.stop();
    if (uIds.length > 1) X.replay.start(() => uIds.map(id => {
      if (id === selfId()) return { id, key: c.key, g: c.model.g };
      const p = mp.getPeer(id); return p?.mode === 'car' && p.veh?.g ? { id, key: p.carKey, g: p.veh.g } : null;
    }));
    if (r.custom){
      api.setDmg(r.opt.dmg ? 1 : 0); api.setHour(r.opt.hour); if (r.field) api.setFences(false);
      if (r.opt.turbo === 2 && !c.def.f1) api.setTurbo(c, c.def.turbo || { vmax: c.def.vmax * 1.2, k: 1.5 });   // el F1 no tiene turbo: tiene DRS
    }
    api.setLock(true);
    api.setBumps?.(false);   // sin lomas de burro durante la carrera
    api.setRaceGhosts?.(c);
    outEl.style.display = 'none'; confirmEl.style.display = 'none'; confirmSec = -1; warnEl.style.display = 'none'; warnT = 0;
    r.chevG.visible = true;
    if (r.gp){ try { GP.decorate(r, r.chevG); } catch (e) { console.warn('Gran Prix:', e); } api.setRaceWalls?.(r.gpT.walls); }
    inCircle = null; lobbyStage = 'idle'; leaveT = 0; refreshLobby();
    document.body.classList.add('racing');
    hudEl.style.display = 'flex'; resEl.style.display = 'none'; bigEl.textContent = ''; warnTxt = ''; holdR = 0;
    api.sfx?.('spawn');
  }
  function maybeStart(r, dt){
    const mem = lobbyMembers(r);
    if (!mem.length || !mem.every(m => m.ready && m.color)) { goT = 0; return; }
    if (mem[0].id !== selfId()) return;   // larga el de id más bajo (así no se pisan dos "go")
    goT += dt;
    if (goT < .65) return;
    goT = 0;
    const sid = selfId() + ':' + Date.now().toString(36), ids = mem.map(m => m.id), cols = Object.fromEntries(mem.map(m => [m.id, m.color]));
    const multiP = ids.length > 1;
    // Con 2+ jugadores se chequea primero que a todos les haya cargado la pista/auto antes de arrancar la cuenta regresiva
    const at = Date.now() + r.count * 1000 + LARGADA_MARGEN_MS;
    const pkt = () => multiP ? ({ k: 'go', r: r.id, sid, ids, cols, wl: 1 }) : ({ k: 'go', r: r.id, sid, ids, cols, at, sent: Date.now() });
    send(pkt());
    setTimeout(() => { if (race && race.sid === sid) send(pkt()); }, 250);
    setTimeout(() => { if (race && race.sid === sid) send(pkt()); }, 600);
    startRace(r, sid, ids, cols, at, multiP);
  }

  function endRace(reason){
    if (!race) return;
    if (reason === 'abandon') send({ k: 'ab', r: race.r.id, sid: race.sid });
    activeRacers.delete(selfId());
    api.setLock(false); api.setBumps?.(true);
    const c = race.car, r = race.r, test = race.test, race_keep = race.keep; r.lastCar = c; r.chevG.visible = false; if (r.gp) api.setRaceWalls?.(null);
    race = null; beam.visible = false;
    X.ghost.stop(); X.lights.remove(); bigEl.style.visibility = ''; bigEl.style.fontSize = '';
    if (reason !== 'fin') X.replay.stop();
    if (r.custom){ api.setDmg(1); api.setHour(null); if (r.field) api.setFences(true); if (r.opt.turbo === 2) api.setTurbo(c, null); }
    c.drsAllow = null; c.drsOpen = false; drsEl.style.display = 'none'; drsKey = '';
    api.setBoost?.(c, 1, 1, false);
    api.setRaceGhosts?.(null);
    document.body.classList.remove('racing');
    hudEl.style.display = 'none'; bigEl.style.display = 'none'; warnEl.style.display = 'none'; arrow.visible = false;
    draftEl.style.display = 'none'; outEl.style.display = 'none'; confirmEl.style.display = 'none'; confirmSec = -1; draftKey = ''; warnT = 0;
    for (let i = 0; i < ringPool.length; i++) showRing(i, null);
    api.setTempPaint(c, null);
    if (test || r.dead) removeRace(r.id);
    if (test){ if (reason === 'fin') send({ k: 'fin', r: r.id, sid: testSid, ms: 0 }); if (!test.keep) api.dropCar(c); test.done(reason === 'fin' ? testMs : null); }
    // de vuelta al círculo de largada, sin el vehículo de la carrera (si no era tuyo). Al llegar: 2,4 s para ver la llegada
    else if (!r.dead && api.backToStart) homeGo = { t: reason === 'fin' ? 2.4 : .9, r, c, keep: race_keep };
  }
  let homeGo = null, lastRes = null, podName = null, repDone = false, pendRep = null;
  // llegada muy pareja (menos de REP_DIF s entre dos): repetición en cámara lenta antes de volver a la largada
  function checkRep(dt){
    if (repDone || !lateRace || !homeGo || X.replay.playing) return;
    if (!pendRep){
      const done = [...lateRace.racers.values()].filter(q => q.done).sort((a, b) => a.ms - b.ms);
      for (let i = 1; i < done.length; i++){
        const a = done[i - 1], b = done[i], dif = (b.ms - a.ms) / 1000;
        if (dif <= REP_DIF){ pendRep = { ids: [a.id, b.id], t1: a.ms / 1000, t2: b.ms / 1000, dif, wait: 2.2, info: [a, b].map(q => ({ name: q.name, color: q.color, ms: q.ms })) }; homeGo.hold = true; break; }
      }
      return;
    }
    if ((pendRep.wait -= dt) > 0) return;
    const p = pendRep; pendRep = null; repDone = true;
    const r = homeGo.r, fin = r.cps[r.cps.length - 1];
    const ok = X.replay.play(p.ids, p.t1, p.t2, { p: fin.p, d: fin.d || [0, 1], R: fin.R }, p.dif, () => { if (homeGo){ homeGo.hold = false; homeGo.t = 0; } }, p.info);
    if (!ok && homeGo) homeGo.hold = false;
  }
  function goHome(){
    const { r, c, keep } = homeGo; homeGo = null;
    if (race) return;
    const [cx, cz] = r.circle, n = (selfId().split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) % 7) - 3;   // cada uno un poquito corrido
    const h = Math.atan2(r.start[0] - cx, r.start[1] - cz), x = cx + Math.cos(h) * n * 1.3, z = cz - Math.sin(h) * n * 1.3;
    // podio: si corrieron dos o más, los tres primeros se suben a su escalón
    let foot = null;
    const lr = lateRace, rows = lr ? [...lr.racers.values()] : [];
    if (rows.length > 1){
      X.podium.build(r.id, cx, cz, h);
      const list = () => [...lr.racers.values()].filter(q => q.done).sort((a, b) => a.ms - b.ms).map(q => q.name);
      podName = { t: 0, list };
      const me = lr.racers.get(selfId()), rank = me?.done ? list().indexOf(me.name) : -1;
      if (rank >= 0 && rank < 3 && X.podium.spots) foot = X.podium.spots[rank];
    }
    api.backToStart(c, keep, x, z, h, foot);
    resEl.style.display = 'none'; resT = 0;
    lobbyDirty = true;
    // si todavía quedan jugadores corriendo la misma carrera, pasar automáticamente a modo espectador
    if (lr && activeSpecTargets(lr).length) startSpectate(lr, r);
  }
  let testSid = '', testMs = null;

  // ---------- modo espectador (cuando terminás la carrera y otros siguen corriendo) ----------
  let spec = null;   // { lr, r, id, camP, camL, endT, lastHtml }
  const specCamP = new THREE.Vector3(), specCamL = new THREE.Vector3(), specTmpP = new THREE.Vector3(), specTmpL = new THREE.Vector3();
  const activeSpecTargets = lr => {
    if (!lr) return [];
    return [...lr.racers.values()]
      .filter(q => q.id !== selfId() && !q.done && !q.out && mp.getPeer(q.id))
      .sort((a, b) => (b.cp || 0) - (a.cp || 0));
  };
  function renderSpecHud(){
    if (!spec){ specEl.style.display = 'none'; return; }
    const list = activeSpecTargets(spec.lr);
    const cur = list.find(q => q.id === spec.id) || list[0];
    if (!cur){ specEl.style.display = 'none'; return; }
    spec.id = cur.id;
    const tot = spec.r?.cps?.length || 0;
    const sub = tot ? `Control ${Math.min(tot, (cur.cp || 0))}/${tot}` : 'Corriendo…';
    const nav = list.length > 1 ? `<button data-s="prev" title="Jugador anterior (←)">◀</button><button data-s="next" title="Siguiente jugador (→)">▶</button>` : '';
    const html = `<div class="rs-info"><i class="rs-dot" style="background:${cur.color || '#5ec8ff'}"></i><div class="rs-txt"><small>👁 Espectando${list.length > 1 ? ` (${list.indexOf(cur) + 1}/${list.length})` : ''}</small><b>${esc(cur.name)}</b><span>${sub}</span></div></div>${nav}<button class="rs-exit" data-s="exit">Dejar de espectear</button>`;
    if (html !== spec.lastHtml){ specEl.innerHTML = html; spec.lastHtml = html; }
    specEl.style.display = 'flex';
  }
  function cycleSpectate(dir){
    if (!spec) return;
    const list = activeSpecTargets(spec.lr);
    if (list.length < 2) return;
    const i = Math.max(0, list.findIndex(q => q.id === spec.id));
    spec.id = list[(i + dir + list.length) % list.length].id;
    spec.camInit = false;
    renderSpecHud();
  }
  function startSpectate(lr, r){
    const list = activeSpecTargets(lr);
    if (!list.length) return;
    spec = { lr, r, id: list[0].id, camInit: false, endT: 0, lastHtml: '' };
    api.setLock(true);
    api.releaseMouse();
    lobbyEl.style.display = 'none';
    renderSpecHud();
    api.setCam(() => {
      if (!spec) return null;
      const p = mp.getPeer(spec.id);
      if (!p) return { p: specCamP, l: specCamL };
      const fx = Math.sin(p.facing || 0), fz = Math.cos(p.facing || 0);
      const tx = p.pos.x - fx * 9.5, ty = p.pos.y + 4.0, tz = p.pos.z - fz * 9.5;
      const lx = p.pos.x + fx * 3.5, ly = p.pos.y + 1.35, lz = p.pos.z + fz * 3.5;
      if (!spec.camInit){ specCamP.set(tx, ty, tz); specCamL.set(lx, ly, lz); spec.camInit = true; }
      else { specCamP.lerp(specTmpP.set(tx, ty, tz), .16); specCamL.lerp(specTmpL.set(lx, ly, lz), .22); }
      return { p: specCamP, l: specCamL };
    });
  }
  function stopSpectate(){
    if (!spec) return;
    spec = null;
    specEl.style.display = 'none';
    api.setCam(null);
    api.setLock(false);
    lobbyDirty = true;
    refreshLobby();
  }
  specEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !spec) return;
    if (b.dataset.s === 'exit') stopSpectate();
    else if (b.dataset.s === 'prev') cycleSpectate(-1);
    else if (b.dataset.s === 'next') cycleSpectate(1);
  });
  addEventListener('keydown', e => {
    if (!spec || race || !api.canAct()) return;
    if (e.code === 'ArrowLeft' && !e.repeat){ e.preventDefault(); cycleSpectate(-1); }
    else if (e.code === 'ArrowRight' && !e.repeat){ e.preventDefault(); cycleSpectate(1); }
    else if (e.code === 'KeyQ' && !e.repeat){ e.preventDefault(); stopSpectate(); }
  });
  function updateSpectate(dt){
    if (!spec) return;
    if (race || !online() || X.replay.playing){ if (!X.replay.playing) stopSpectate(); return; }
    const list = activeSpecTargets(spec.lr);
    if (!list.length){
      if (!spec.endT){ spec.endT = 1.6; spec.lr.draw(); resEl.style.display = 'block'; resT = Math.max(resT, 6); }
      if ((spec.endT -= dt) <= 0) stopSpectate();
      return;
    }
    spec.endT = 0;
    if (!list.some(q => q.id === spec.id)){ spec.id = list[0].id; spec.camInit = false; }
    renderSpecHud();
  }

  function respawn(){
    const r = race.r, k = race.last, c = race.car;
    const from = k >= 0 ? r.cps[k] : { p: r.slot(Math.max(0, race.ids.indexOf(selfId()))), d: null };
    const nx = r.cps[race.cp].p;
    let x = k >= 0 ? from.p[0] : from.p.x, z = k >= 0 ? from.p[1] : from.p.z;
    if (k >= 0 && from.lo){ x += -from.d[1] * from.lo; z += from.d[0] * from.lo; }   // en bulevares: al carril derecho, no arriba del cantero
    let h = Math.atan2(nx[0] - x, nx[1] - z);
    if (r.custom){ const L = r.cps[race.cp].leg.line, q = along(L, 8); h = k >= 0 ? Math.atan2(q.p[0] - L[0][0], q.p[1] - L[0][1]) : r.h0; }   // mirando para donde sigue el recorrido
    const st = api.state();
    if (c.def.bike && api.remount && !(st.driving && st.cur === c)) api.remount(c, x, z, h); else api.respawnCar(c, x, z, h);
    if (race){ race.respawnGhostT = 2.5; for (const q of race.ids) race.ghostSet.add(q); }
    warnTxt = ''; holdR = 0;
  }

  // ---------- loop ----------
  let anim = 0;
  function update(dt){
    anim += dt;
    syncCustoms(dt);
    const on = online() || !!race?.test, st = api.state();
    // círculos visibles solo online y cuando no estás corriendo
    for (const r of RACES){
      r.circleG.visible = on && !race && !r.hidden;
      if (r.circleG.visible){ const p = .5 + .5 * Math.sin(anim * 3); r.ringM.opacity = .55 + p * .4; r.colM.opacity = .25 + p * .25; }
    }
    if (!on){ stopSpectate(); if (race) endRace('abandon'); if (inCircle){ inCircle = null; lobbyStage = 'idle'; leaveT = 0; refreshLobby(); } return; }

    // ---- círculo ----
    if (!race){
      const p = st.pos;
      const rad = CIRCLE_R + (st.driving ? 2.2 : 0);
      const r = RACES.find(q => !q.hidden && Math.hypot(p.x - q.circle[0], p.z - q.circle[1]) < rad && p.y < (q.custom ? ruralReliefY(q.circle[0], q.circle[1]) : 0) + 3);
      if (r !== inCircle){
        // si ya estabas LISTO y te corrieron apenitas del borde, dar 1.2 s de margen antes de sacarte
        if (!r && inCircle && lobbyStage === 'ready' && Math.hypot(p.x - inCircle.circle[0], p.z - inCircle.circle[1]) < rad + 2.5 && (leaveT += dt) < 1.2){
          // sigue adentro
        } else {
          if (inCircle) send({ k: 'lob', r: inCircle.id, in: 0 });
          inCircle = r || null; lobbyStage = 'idle'; goT = 0; lobT = 0; leaveT = 0; lobbyDirty = true;
          if (r){ drawLobbyMap(r); if (!r.cars.includes(myCar)) myCar = r.car; }
          released = false;
          refreshLobby();
        }
      } else {
        leaveT = 0;
      }
      if (inCircle){
        // se suelta el mouse para poder tocar los botones, pero recién cuando estás quieto (si pasás de largo con el auto, no)
        if (!released && (!st.driving || Math.abs(st.cur?.state.speed || 0) < 1.5)){ released = true; api.releaseMouse(); }
        // con mucha gente en el círculo se avisa menos seguido (cada aviso tiene una respuesta de todos para medir el reloj)
        if ((lobT -= dt) <= 0){ lobT = .35 + .06 * lobbyMembers(inCircle).length; send({ k: 'lob', r: inCircle.id, in: 1, rd: lobbyStage === 'ready' ? 1 : 0, c: myColor, a: myCar, n: mp.playerName, b: BEST[inCircle.id] || 0, ts: Date.now() }); lobbyDirty = true; }
        // dos con el mismo color: se lo queda el de menor id y al otro le toca uno libre
        if (myColor && lobbyStage !== 'idle'){
          const mem = lobbyMembers(inCircle);
          if (mem.some(m => !m.me && m.color === myColor && m.id < selfId())){ const t = new Set(mem.filter(m => !m.me).map(m => m.color)); myColor = (RACE_COLORS.find(([, c]) => !t.has(c)) || RACE_COLORS[0])[1]; lobT = 0; lobbyDirty = true; }
        }
        maybeStart(inCircle, dt);
        if (lobbyDirty){ lobbyDirty = false; refreshLobby(); }
      }
    }
    if (resT > 0 && (resT -= dt) <= 0) resEl.style.display = 'none';
    if (homeGo && !race && !homeGo.hold && (homeGo.t -= dt) <= 0) goHome();
    X.podium.update(dt);
    if (!race){ X.replay.step(dt); X.replay.update(dt); checkRep(dt); updateSpectate(dt); }
    if (podName && (podName.t -= dt) <= 0){ podName.t = .5; X.podium.names(podName.list()); }
    if (!race) return;

    // ---- carrera ----
    const r = race.r, c = race.car, s = c.state, st2 = api.state();
    api.setRaceGhosts?.(c);   // todo lo local que no es de la carrera (incluido el auto con el que llegaste): fantasma
    // confirmación para abandonar la carrera con doble E (sin bajar del auto ni timer de volver a subir)
    if (race.exitConfirmT > 0){
      race.exitConfirmT -= dt;
      if (race.exitConfirmT <= 0){
        race.exitConfirmT = 0; confirmSec = -1;
        confirmEl.style.display = 'none';
      } else {
        const sec = Math.ceil(race.exitConfirmT);
        if (sec !== confirmSec){
          confirmSec = sec;
          confirmEl.innerHTML = `¿Seguro que querés abandonar la carrera? Apretá <kbd>E</kbd> de nuevo <small>(${sec}s)</small>`;
        }
      }
    }
    const inCar = st2.driving && st2.cur === c;
    if (inCar){
      if (race.fallT > 0){ race.fallT = 0; outEl.style.display = 'none'; }
    } else if (c.def.bike && s.fell && race.phase === 'run' && api.remount){
      // en moto, si te caés no te descalifica: a los 1,6 s volvés a la moto en el último aro
      race.fallT = (race.fallT || 0) + dt;
      outEl.style.display = 'block';
      outEl.innerHTML = `<b>¡Te caíste!</b><span>Volviendo al último punto de control…</span>`;
      if (race.fallT >= 1.6){ race.fallT = 0; outEl.style.display = 'none'; respawn(); }
    }
    if (race.respawnGhostT > 0) race.respawnGhostT = Math.max(0, race.respawnGhostT - dt);
    if (race.phase === 'run' && race.run >= 3.5 && race.respawnGhostT <= 0 && race.ghostSet.size){
      for (const pid of [...race.ghostSet]){
        if (pid === selfId()){ race.ghostSet.delete(pid); continue; }
        const pr = mp.getPeer(pid);
        if (!pr || Math.hypot(s.x - pr.pos.x, s.z - pr.pos.z) >= 5.2) race.ghostSet.delete(pid);
      }
    }
    if (race.phase === 'load'){
      // chequeo de carga: esperar 4 cuadros renderizados locales (pista, auto y shaders) y avisar a los demás;
      // recién cuando cargaron todos (o tras 10 s de tope) el anfitrión dispara la cuenta regresiva sincronizada
      race.loadFrames++;
      if (!race.loadDone && race.loadFrames >= 4){
        race.loadDone = true;
        race.loaded.add(selfId());
        send({ k: 'ld', r: r.id, sid: race.sid });
        race.loadPingT = 0;
      } else if (race.loadDone){
        race.loadPingT += dt;
        if (race.loadPingT >= .45){ race.loadPingT = 0; send({ k: 'ld', r: r.id, sid: race.sid }); }
      }
      const total = race.ids.length;
      const doneN = race.ids.filter(id => race.loaded.has(id)).length;
      bigEl.style.display = 'block';
      bigEl.style.visibility = '';
      bigEl.style.fontSize = '34px';
      bigEl.textContent = race.loadDone ? `Esperando que carguen todos… (${doneN}/${total})` : 'Cargando pista…';
      if (race.ids[0] === selfId() && race.loadDone && !race.cdSent){
        const allReady = race.ids.every(id => race.loaded.has(id) || (id !== selfId() && !mp.getPeer(id)));
        const timedOut = performance.now() - race.loadT0 > 10000;
        if (allReady || timedOut){
          race.cdSent = true;
          const sid = race.sid, at = Date.now() + r.count * 1000 + LARGADA_MARGEN_MS;
          const pkt = () => ({ k: 'cd', r: r.id, sid, at, sent: Date.now() });
          send(pkt());
          setTimeout(() => { if (race && race.sid === sid && race.phase === 'count') send(pkt()); }, 250);
          setTimeout(() => { if (race && race.sid === sid && race.phase === 'count') send(pkt()); }, 600);
          race.goAt = at; race.phase = 'count'; bigEl.style.fontSize = ''; bigEl.textContent = '';
        }
      }
    }
    if (race.phase === 'count'){
      // cuenta regresiva compartida: todos miran la misma hora de largada (race.goAt), no cuándo les llegó el aviso
      const left = (race.goAt - Date.now()) / 1000;
      bigEl.style.display = 'block';
      const txt = left > 0 ? String(Math.min(r.count, Math.ceil(left))) : '¡YA!';
      X.lights.show(left);
      bigEl.style.visibility = left > 0 && left <= 3 ? 'hidden' : '';   // los últimos 3 s los cuenta el semáforo
      if (bigEl.textContent !== txt){ bigEl.textContent = txt; api.sfx?.(left > 0 ? 'count' : 'go'); }
      if (left <= 0){ race.phase = 'run'; race.run = 0; api.setLock(false); setTimeout(() => { if (!race || race.phase === 'run') bigEl.style.display = 'none'; }, 800); }
    }
    if (race.phase === 'run'){
      race.run += dt;   // tiempo del juego (no del reloj): si la compu va lenta no te perjudica
      if (race.run > 1.4) X.lights.hideHud();
      X.ghost.step(race.run, c);
      X.replay.step(dt, race.run);
    }
    const now = race.phase === 'run' ? race.run * 1000 : 0;
    const nextCp = r.cps[race.cp];
    const afterCp = r.cps[race.cp + 1];
    // aros: el próximo bien visible y el siguiente más tenue
    showRing(0, nextCp, 'next'); showRing(1, afterCp, 'after');
    const aim = r.custom ? guide(nextCp, s.x, s.z) : { p: nextCp.p };
    // flecha estilo GTA V adentro del checkpoint actual apuntando hacia el siguiente checkpoint
    if (afterCp && !nextCp.finish){
      arrow.visible = true;
      arrow.position.set(nextCp.p[0], ruralReliefY(nextCp.p[0], nextCp.p[1]) + 2.45 + Math.sin(anim * 4) * .18, nextCp.p[1]);
      arrow.rotation.y = Math.atan2(afterCp.p[0] - nextCp.p[0], afterCp.p[1] - nextCp.p[1]);
    } else {
      arrow.visible = false;
    }
    if (r.custom){
      beam.visible = true; beam.position.set(nextCp.p[0], ruralReliefY(nextCp.p[0], nextCp.p[1]), nextCp.p[1]); beam.scale.set(1.1 + nextCp.R * .06, 1, 1.1 + nextCp.R * .06); beam.material.color.set(nextCp.finish ? 0xffffff : 0x5ec8ff); beam.material.opacity = .38 + .14 * Math.sin(anim * 4);
      if (r.opt.turbo === 1){ s.nitro = 0; s.nitroLock = true; } else if (r.opt.turbo === 2) s.nitro = 1;
    }
    if (race.phase === 'run'){
      const dNext = Math.hypot(s.x - nextCp.p[0], s.z - nextCp.p[1]);
      if (dNext < nextCp.R + 1.6){
        race.last = race.cp; race.cp++;
        api.sfx?.('cp');
        if (r.opt.heal) api.heal?.(c, 25);   // cada aro le devuelve 25 % de vida al auto
        s.fuel = 1;   // y llena el tanque: las carreras largas no se cortan por falta de nafta
        send({ k: 'cp', r: r.id, sid: race.sid, n: race.cp });
        race.racers.get(selfId()) && (race.racers.get(selfId()).cp = race.cp);
        warnTxt = '';
        if (race.cp >= r.cps.length){ finish(now); return; }
      } else {
        // ¿se salteó alguno? ¿se fue del recorrido?
        let skipped = false;
        for (let k = race.cp + 1; k < Math.min(r.cps.length, race.cp + 6); k++){ const q = r.cps[k]; if (Math.hypot(s.x - q.p[0], s.z - q.p[1]) < q.R + 1.6 && q.p !== nextCp.p){ skipped = true; break; } }
        const prev = race.last >= 0 ? r.cps[race.last].p : r.start;
        const off = r.custom ? aim.off - (nextCp.leg.street ? 6 : 45) : segDist(s.x, s.z, prev[0], prev[1], nextCp.p[0], nextCp.p[1]);   // a campo hay lugar para abrirse
        if (skipped) warnTxt = '¡Te salteaste un punto de control! Volvé al aro celeste o mantené R';
        else if (off > 24) warnTxt = 'Te desviaste del recorrido: volvé o mantené R';
        else if (s.flip) warnTxt = 'Volcaste: A / D para darlo vuelta o mantené R';
        else if (s.broken) warnTxt = 'Auto roto: mantené R para volver al último aro';
        else if (warnTxt && off < 18) warnTxt = '';
      }
      // R sostenida 3 s: volver al último aro tomado (solo arriba del auto)
      if (inCar && api.keys().KeyR) holdR += dt; else holdR = 0;
      if (holdR >= 3) respawn();
    }
    updateBoost(inCar, dt);
    updateDrs(inCar);
    if (r.gp && inCar && race.phase === 'run') GP.surface(r, c, dt);
    if (warnTxt || holdR > 0){
      warnEl.style.display = 'block';
      warnEl.innerHTML = `${warnTxt || 'Volviendo al último punto de control…'}<i><u style="width:${Math.min(100, holdR / 3 * 100)}%"></u></i>`;
    } else if (warnT <= 0) warnEl.style.display = 'none';
    if (warnT > 0) warnT -= dt;
    // HUD
    const lap = Math.min(r.laps, (r.cps[Math.min(race.cp, r.cps.length - 1)].lap) + 1);
    const perLap = r.cps.length / r.laps;
    $('rhT').textContent = fmt(now);
    $('rhL').textContent = `${lap}/${r.laps}`; $('rhL').parentElement.style.display = r.laps > 1 ? '' : 'none';
    $('rhC').textContent = `${race.cp - (lap - 1) * perLap}/${perLap}`;
    $('rhP').textContent = `${position()}/${race.racers.size}`;
  }
  let warnT = 0, warnTok = 0;
  // cartel temporal (abandono, descalificación): se va solo a los secs segundos aunque ya no estés corriendo
  // (antes el contador solo bajaba durante la carrera y el cartel quedaba para siempre)
  function showWarn(t, secs){
    warnEl.style.display = 'block'; warnEl.textContent = t; warnT = secs;
    const tok = ++warnTok;
    setTimeout(() => { if (tok !== warnTok) return; warnT = 0; if (!race) warnEl.style.display = 'none'; }, secs * 1000);
  }
  // ---- rebufo y ayuda al último: calcula el impulso de mi auto y lo muestra en pantalla ----
  function updateBoost(inCar, dt){
    const c = race.car, s = c.state;
    const o = race.r.opt;
    let v = o.speed, f = o.speed, fx = false;
    race.catchUp = false;
    if (race.phase === 'run' && inCar && !s.broken){
      // ¿voy en la estela de algún rival? (atrás suyo, alineado y mirando para el mismo lado)
      const sp = Math.hypot(s.vx, s.vz), mfx = Math.sin(s.h), mfz = Math.cos(s.h);
      let inWake = false;
      if (sp > REBUFO_VEL_MIN) for (const rc of race.racers.values()){
        if (rc.id === selfId() || rc.done || rc.out) continue;
        const p = mp.getPeer(rc.id); if (!p || p.mode !== 'car') continue;
        const ofx = Math.sin(p.facing), ofz = Math.cos(p.facing);
        if (ofx * mfx + ofz * mfz < .85) continue;
        const dx = s.x - p.pos.x, dz = s.z - p.pos.z;
        const along = dx * ofx + dz * ofz, lat = Math.abs(dx * ofz - dz * ofx);
        if (along > -3 || along < -REBUFO_DIST || lat > REBUFO_ANCHO) continue;
        inWake = true; break;
      }
      if (race.draftT > 0) race.draftT = Math.max(0, race.draftT - dt);
      else if (inWake && o.draft){
        race.draft += dt / REBUFO_CARGA_S;
        if (race.draft >= 1){ race.draft = 0; race.draftT = REBUFO_DURACION_S; api.sfx?.('draft'); }
      } else race.draft = Math.max(0, race.draft - dt / (REBUFO_CARGA_S * 1.5));   // fuera de la estela se descarga despacio
      if (race.draftT > 0){ v *= REBUFO_VMAX; f *= REBUFO_EMPUJE; fx = true; }
      // ayuda al último: si de los que siguen corriendo soy el que va más atrás
      const me = race.racers.get(selfId()), active = [...race.racers.values()].filter(q => !q.done && !q.out);
      if (me && o.last && active.length > 1){
        const mine = progressOf(me);
        if (active.every(q => q === me || progressOf(q) > mine)){ race.catchUp = true; v *= ULTIMO_VMAX; f *= ULTIMO_EMPUJE; }
      }
    } else { race.draft = 0; race.draftT = 0; }
    api.setBoost?.(c, v, f, fx);
    // cartel: barra de carga del rebufo, "¡REBUFO!" cuando está activo y aviso de la ayuda al último
    let html = '', on = false;
    if (race.draftT > 0){ on = true; html = `🔥 ¡REBUFO!<i><u style="width:${Math.round(race.draftT / REBUFO_DURACION_S * 100)}%"></u></i>`; }
    else if (race.draft > .02) html = `REBUFO<i><u style="width:${Math.round(race.draft * 100)}%"></u></i>`;
    if (race.catchUp) html += `<small>⬆ Ayuda al último</small>`;
    const key = (on ? '1' : '0') + html;
    if (key !== draftKey){
      draftKey = key;
      draftEl.innerHTML = html; draftEl.classList.toggle('on', on);
      draftEl.style.display = html ? 'block' : 'none';
    }
  }
  // ---- DRS: ¿estoy en una zona? ¿se habilitó al entrar (a menos de 1 s del de adelante)? ----
  function drsZoneAt(zs, x, z, h){
    const fx = Math.sin(h), fz = Math.cos(h);
    for (let i = 0; i < zs.length; i++){
      const q = zs[i], ax = x - q.a[0], az = z - q.a[1], t = ax * q.d[0] + az * q.d[1];
      if (t >= 0 && t <= q.len && Math.abs(ax * q.d[1] - az * q.d[0]) < 14 && fx * q.d[0] + fz * q.d[1] > .6) return i;
    }
    return -1;
  }
  function drsGap(){   // ¿hay un rival adelante a menos de DRS_GAP_S segundos?
    const s = race.car.state, sp = Math.max(8, Math.hypot(s.vx, s.vz)), fx = Math.sin(s.h), fz = Math.cos(s.h);
    for (const rc of race.racers.values()){
      if (rc.id === selfId() || rc.done || rc.out) continue;
      const p = mp.getPeer(rc.id); if (!p || p.mode !== 'car') continue;
      const dx = p.pos.x - s.x, dz = p.pos.z - s.z, along = dx * fx + dz * fz;
      if (along > 2 && along / sp < DRS_GAP_S && Math.abs(dx * fz - dz * fx) < 12) return true;
    }
    return false;
  }
  function updateDrs(inCar){
    const c = race.car, s = c.state, zs = race.r.drsZones;
    if (!c.def.f1 || !zs?.length){ c.drsAllow = null; return; }
    const solo = race.racers.size === 1, r = race.r;
    const lap = r.cps[Math.min(race.cp, r.cps.length - 1)].lap + 1;
    const z = race.phase === 'run' && inCar ? drsZoneAt(zs, s.x, s.z, s.h) : -1;
    if (z !== race.drsZ){ race.drsZ = z; race.drsOk = z >= 0 && !(c.wing & 2) && (solo || ((r.laps === 1 || lap >= 2) && drsGap())); }
    c.drsAllow = z >= 0 && race.drsOk;
    let html = '', cls = '';
    if (z >= 0){
      if (c.drsOpen){ html = 'DRS ABIERTO'; cls = 'open'; }
      else if (race.drsOk){ html = 'DRS<small>Shift: abrir el alerón</small>'; cls = 'ok'; }
      else html = `DRS<small>${c.wing & 2 ? 'sin alerón trasero' : r.laps > 1 && lap < 2 && !solo ? 'se habilita en la 2.ª vuelta' : 'a más de 1 s del de adelante'}</small>`;
    }
    const key = cls + html;
    if (key !== drsKey){ drsKey = key; drsEl.innerHTML = html; drsEl.className = cls; drsEl.style.display = html ? 'block' : 'none'; }
  }
  // a dónde apunta la flecha: 24 m más adelante sobre el recorrido (así por las calles no señala a través de las casas)
  function guide(cp, x, z){
    const L = cp.leg.line; let bd = 1e9, at = 0, acc = 0;
    for (let i = 1; i < L.length; i++){
      const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = l ? Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l))) : 0;
      const d = Math.hypot(x - a[0] - (b[0] - a[0]) * t, z - a[1] - (b[1] - a[1]) * t); if (d < bd - .01){ bd = d; at = acc + t * l; } acc += l;
    }
    return { p: along(L, at + 24).p, off: bd };
  }
  const segDist = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, d2 = dx * dx + dz * dz, t = d2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / d2)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  function progressOf(rc){
    const r = race.r;
    if (rc.done) return 1e6 - rc.ms;
    if (rc.out) return -1e6;
    let px, pz;
    if (rc.id === selfId()){ px = race.car.state.x; pz = race.car.state.z; }
    else { const p = mp.getPeer(rc.id); if (!p) return -1e6; px = p.pos.x; pz = p.pos.z; }
    const q = r.cps[Math.min(rc.cp, r.cps.length - 1)];
    return rc.cp * 1000 - Math.hypot(px - q.p[0], pz - q.p[1]);
  }
  function position(){
    const me = race.racers.get(selfId()); if (!me) return 1;
    const mine = progressOf(me);
    let p = 1; for (const rc of race.racers.values()) if (rc !== me && progressOf(rc) > mine) p++;
    return p;
  }
  function finish(ms){
    const r = race.r, me = race.racers.get(selfId());
    if (me){ me.ms = ms; me.done = true; }
    const pos = position(), test = !!race.test;
    testSid = race.sid; testMs = ms;
    const rec = !test && (!BEST[r.id] || ms < BEST[r.id]);
    if (rec){ BEST[r.id] = Math.round(ms); saveBest(); }
    X.ghost.finish(race.run, race.car, ms, rec && !test);
    X.replay.tail(2.5);
    if (!test) noteTime(r.id, mp.playerName, ms);
    if (!test) send({ k: 'fin', r: r.id, sid: race.sid, ms: Math.round(ms), nm: mp.playerName });
    const racers = race.racers, sid = race.sid;
    bigEl.style.display = 'block'; bigEl.textContent = pos === 1 && racers.size > 1 ? '¡GANASTE!' : '¡LLEGADA!';
    setTimeout(() => { if (!race) bigEl.style.display = 'none'; }, 2200);
    endRace('fin');
    api.sfx?.('fin');
    // tabla final (se va actualizando con los que llegan después)
    const draw = (into = resEl) => {
      if (into === resEl) lobbyDirty = true;
      const rows = [...racers.values()].sort((a, b) => (a.done ? a.ms : 1e12) - (b.done ? b.ms : 1e12));
      const best = rows[0]?.done ? rows[0].ms : null;
      into.style.setProperty('--rc', r.color || '#5ec8ff');
      into.innerHTML = `<div class="rr-h"><em>🏁</em><div><small>RESULTADOS</small><b>${esc(r.name)}</b></div></div><ol class="rr-list">${rows.map((q, i) => `<li class="${q.id === selfId() ? 'me' : ''}${q.done ? '' : ' run'}"><em>${q.done && i < 3 && rows.length > 1 ? ['🥇', '🥈', '🥉'][i] : i + 1}</em><i style="background:${q.color}"></i><span>${esc(q.name)}</span><b>${q.done ? fmt(q.ms) : q.out ? 'abandonó' : 'corriendo…'}</b>${q.done && i && best != null ? `<small>+${((q.ms - best) / 1000).toFixed(2).replace('.', ',')}</small>` : ''}</li>`).join('')}</ol>
        <div class="rr-f">${test ? 'Prueba: no cuenta para los récords' : rec ? '⭐ ¡Nuevo récord personal!' : 'Tu récord: ' + fmt(BEST[r.id])}</div>`;
    };
    // seguimos escuchando llegadas de los demás un rato
    lastRes = { rid: r.id, draw };
    lateRace = { sid, racers, until: performance.now() + 180000, draw };
    draw(); resEl.style.display = 'block'; resT = 9;
  }
  let lateRace = null;
  const _onNet = onNet;
  // quién está corriendo ahora (de cualquier carrera): peerId -> sid. Sirve para que los que no corren sean traspasables
  const activeRacers = new Map();
  function isNonRacerGhost(id){
    const theirs = activeRacers.get(id);
    if (theirs && !mp.getPeer(id)){ activeRacers.delete(id); return false; }
    if (race){   // estoy corriendo: todo el que no esté en MI carrera (o ya haya llegado / abandonado) se atraviesa
      const rc = race.racers.get(id);
      return !(rc && !rc.done && !rc.out);
    }
    return !!theirs;   // no corro yo pero el otro sí: tampoco chocamos
  }
  function isGhost(id){
    if (isNonRacerGhost(id)) return true;
    // en el círculo de inscripción: los autos se atraviesan para que entren 3, 4 o más jugadores sin trabarse ni chocar
    if (!race && inCircle) return true;
    // durante la cuenta regresiva, los primeros 3.5 s de largada, tras respawn (R) o mientras se sigan solapando: sin choques!
    if (race){
      if (!race.r.opt.crash) return true;   // carrera sin choques entre autos
      if (race.phase === 'count' || race.run < 3.5 || race.respawnGhostT > 0) return true;
      if (race.ghostSet?.has(id)) return true;
    }
    return false;
  }
  function onNetAll(e, id){
    if (e.k === 'def'){ gotDef(e, id); return; }
    if (e.k === 'undef'){ const q = RACES.find(q => q.id === e.r); if (q?.custom && !q.fixed && !q.hidden && (q.owner === id || e.adm || !(q.owner === selfId() || mp.getPeer(q.owner)))) removeRace(q.id); return; }
    if (e.k === 'go' && Array.isArray(e.ids)) for (const q of e.ids) activeRacers.set(q, e.sid);
    else if ((e.k === 'fin' || e.k === 'ab') && activeRacers.get(id) === e.sid) activeRacers.delete(id);
    if (lateRace && e.sid === lateRace.sid && performance.now() < lateRace.until){
      const rc = lateRace.racers.get(id);
      if (rc){ if (e.k === 'fin'){ rc.ms = e.ms; rc.done = true; } else if (e.k === 'ab') rc.out = true; else if (e.k === 'cp') rc.cp = e.n | 0; lateRace.draw(); if (e.k === 'fin'){ resEl.style.display = 'block'; resT = Math.max(resT, 5); } }
    }
    if (e.k === 'fin'){ const r = RACES.find(q => q.id === e.r); if (r) noteTime(r.id, e.nm || nameOf(id), e.ms); }
    _onNet(e, id);
  }

  // ---------- mapas ----------
  function drawMini(c, T, px){
    if (race) drawRoute(c, T, px, race.r, race.cp);
    else if (inCircle) drawRoute(c, T, px, inCircle, -1);
  }
  function drawMarkers(c, T, px){   // banderitas de las carreras en el mapa (solo online)
    if (!online()) return;
    for (const r of RACES){
      if (r.hidden) continue;
      const [a, b] = T(r.circle[0], r.circle[1]);
      c.fillStyle = r.color; c.strokeStyle = '#fff'; c.lineWidth = 2 * px;
      c.beginPath(); c.arc(a, b, 6.5 * px, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.font = `bold ${9 * px}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🏁', a, b + .5 * px);
    }
  }

  function keyE(){
    if (!race) return false;
    if (race.exitConfirmT > 0){
      race.exitConfirmT = 0; confirmSec = -1;
      confirmEl.style.display = 'none';
      endRace('abandon');
      return true;
    }
    race.exitConfirmT = 5.0;
    confirmSec = 5;
    confirmEl.innerHTML = `¿Seguro que querés abandonar la carrera? Apretá <kbd>E</kbd> de nuevo <small>(5s)</small>`;
    confirmEl.style.display = 'block';
    return true;
  }

  return {
    RACES, update, onNet: onNetAll, drawMini, drawMarkers, isGhost, keyE,
    publish, unpublish, test, legsOf, startDir, canRemove, customs, fmt, get testing(){ return !!race?.test; },
    // mejores tiempos de cada carrera (para el cartel de la plaza)
    board: () => RACES.filter(r => !r.hidden).map(r => { const m = new Map(roomTimes[r.id] || []); if (BEST[r.id]) { const o = m.get(mp.playerName); if (o == null || BEST[r.id] < o) m.set(mp.playerName || 'Vos', BEST[r.id]); } return { name: r.name, color: r.color, top: [...m].sort((a, b) => a[1] - b[1]).slice(0, 3).map(([n, t]) => [n, fmt(t)]) }; }),
    ghostLook: id => !!race && isNonRacerGhost(id),   // medio transparentes solo quienes NO corren esta carrera (los rivales siempre se ven nítidos)
    get racing(){ return !!race; }, get race(){ return race; }, get inCircle(){ return inCircle; }, get spectating(){ return !!spec; },
    stopSpectate,
    abandon: () => endRace('abandon'),
    set forceOnline(v){ forceOnline = !!v; }, get forceOnline(){ return forceOnline; },
    _dbg: { RACES, lobbies, roomTimes, BEST, startRace, respawn, get lobbyStage(){ return lobbyStage; }, get race(){ return race; }, get inCircle(){ return inCircle; }, X, onNetAll: (e, id) => onNetAll(e, id) },
  };
}
