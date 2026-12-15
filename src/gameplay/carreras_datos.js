// Carreras creadas por los jugadores: qué se puede elegir y el CÓDIGO que las guarda enteras (no hay sistema de guardado).
// El código es texto corto para copiar y pegar: "PEY1-..." con el recorrido, los autos y las reglas, y un control para detectar
// si se pegó incompleto. El mismo código da siempre la misma carrera (y el mismo id, así los récords coinciden entre sesiones).

export const CARS = ['kangoo', 'r12', 'supra', 'ranger', 'wave', 'r6', 'tornado', 'f1'];   // autos, motos y los Fórmula 1 ('f1' = las tres escuderías)
const AUTOS = 4;   // los 4 autos van en el byte de las vueltas; las motos, arriba del byte de la velocidad (los códigos viejos siguen andando igual)
export const SIZES = [['Chico', 5], ['Mediano', 8], ['Grande', 12], ['Enorme', 20]];          // radio del aro (m)
export const HOURS = [['La de la sala', null], ['Amanecer', 6.6], ['Mediodía', 13], ['Atardecer', 18.6], ['Noche', 22]];
export const SPEEDS = [['75 %', .75], ['Normal', 1], ['115 %', 1.15], ['130 %', 1.3], ['150 %', 1.5]];
export const TURBOS = ['Normal', 'Sin turbo', 'Infinito para todos'];
export const COUNTS = [3, 5, 10];
export const MAX_PTS = 60, MAX_LAPS = 10, MAP_LIM = 3150, NAME_MAX = 32, DESC_MAX = 90;

// pts: el primero es la largada y el último la llegada (en un circuito cerrado se vuelve a la largada).
// s = 1: a ese punto se llega por las calles; s = 0: derecho, a campo traviesa. r = tamaño del aro
export const blank = () => ({
  name: '', desc: '', color: '#ff4fa3', cars: ['r12'], pick: 0, laps: 1, closed: 0, ang: -1, hour: 0, speed: 1, turbo: 0, count: 0,
  crash: 1, dmg: 1, heal: 1, draft: 1, last: 1, signs: 1, drs: 1, pts: [],
});

const int = (v, a, b, d) => { v = Math.round(+v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
const text = (s, n) => [...String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, n).join('');
// deja una carrera con valores válidos, venga de donde venga
export function clean(s) {
  const b = blank(), bit = k => (s[k] ? 1 : 0);
  const pts = (Array.isArray(s.pts) ? s.pts : []).filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.abs(p.x) <= MAP_LIM && Math.abs(p.z) <= MAP_LIM).slice(0, MAX_PTS)
    .map(p => ({ x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, r: int(p.r, 0, SIZES.length - 1, 1), s: p.s ? 1 : 0 }));
  const cars = CARS.filter(k => Array.isArray(s.cars) && s.cars.includes(k)), closed = bit('closed');
  return {
    name: text(s.name, NAME_MAX), desc: text(s.desc, DESC_MAX), color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color.toLowerCase() : b.color,
    cars: cars.length ? cars : b.cars, pick: bit('pick'), closed, laps: closed ? int(s.laps, 1, MAX_LAPS, 1) : 1, ang: int(s.ang, -1, 71, -1),
    hour: int(s.hour, 0, HOURS.length - 1, 0), speed: int(s.speed, 0, SPEEDS.length - 1, 1), turbo: int(s.turbo, 0, TURBOS.length - 1, 0), count: int(s.count, 0, COUNTS.length - 1, 0),
    crash: bit('crash'), dmg: bit('dmg'), heal: bit('heal'), draft: bit('draft'), last: bit('last'), signs: bit('signs'), drs: bit('drs'), pts,
  };
}
// '' si se puede correr; si no, qué le falta
export function problem(s) {
  if (!s.pts.length) return 'Marcá la largada en el mapa';
  if (s.pts.length < (s.closed ? 3 : 2)) return s.closed ? 'Un circuito necesita al menos 3 puntos' : 'Falta marcar la llegada';
  let len = 0;
  const P = s.closed ? [...s.pts, s.pts[0]] : s.pts;
  for (let i = 1; i < P.length; i++) {
    const d = Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); len += d;
    if (d < 12) return 'Hay dos puntos seguidos casi pegados: separalos';
  }
  return len < 150 ? 'El recorrido es muy corto (mínimo 150 m)' : '';
}

// ---------- código ----------
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-+';   // sin * _ ~, que WhatsApp usa para dar formato
const PRE = 'PEY1-';
const fnv = (list, h = 0x811c9dc5) => { for (const c of list) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h; };
function pack(bytes) {
  let o = '', acc = 0, n = 0;
  for (const b of bytes) { acc = (acc << 8) | b; n += 8; while (n >= 6) { n -= 6; o += ABC[(acc >> n) & 63]; } acc &= (1 << n) - 1; }
  return n ? o + ABC[(acc << (6 - n)) & 63] : o;
}
function unpack(str) {
  const out = []; let acc = 0, n = 0;
  for (const ch of str) { acc = (acc << 6) | ABC.indexOf(ch); n += 6; if (n >= 8) { n -= 8; out.push((acc >> n) & 255); acc &= (1 << n) - 1; } }
  return out;
}
const utf = s => [...new TextEncoder().encode(s)];

export function encode(spec) {
  const s = clean(spec), i16 = v => { const q = Math.round(v * 10) & 0xffff; return [q >> 8, q & 255]; };
  const name = utf(s.name), desc = utf(s.desc), col = parseInt(s.color.slice(1), 16);
  const body = [
    s.closed | s.crash << 1 | s.dmg << 2 | s.heal << 3 | s.draft << 4 | s.last << 5 | s.signs << 6 | s.pick << 7,
    s.laps << 4 | CARS.reduce((m, k, i) => m | (i < AUTOS && s.cars.includes(k) ? 1 << i : 0), 0),
    s.drs << 7 | s.hour << 4 | s.turbo << 2 | s.count, s.speed | CARS.reduce((m, k, i) => m | (i >= AUTOS && s.cars.includes(k) ? 1 << (i - AUTOS + 4) : 0), 0), s.ang < 0 ? 255 : s.ang, col >> 16, col >> 8 & 255, col & 255,
    name.length, ...name, desc.length >> 8, desc.length & 255, ...desc, s.pts.length,
    ...s.pts.flatMap(p => [...i16(p.x), ...i16(p.z), p.r | p.s << 2]),
  ];
  const h = fnv(body);
  return PRE + pack([body.length >> 8, body.length & 255, ...body, (h >>> 8) & 255, h & 255]);
}
function parse(str) {
  const b = unpack(str), n = b[0] << 8 | b[1];
  if (!(n >= 12) || b.length < n + 4) return null;
  const q = b.slice(2, 2 + n), h = fnv(q);
  if (b[2 + n] !== ((h >>> 8) & 255) || b[3 + n] !== (h & 255)) return null;
  let i = 0; const u8 = () => q[i++], i16 = () => { const v = u8() << 8 | u8(); return (v > 32767 ? v - 65536 : v) / 10; };
  const str8 = l => { const t = new TextDecoder().decode(new Uint8Array(q.slice(i, i + l))); i += l; return t; };
  const f = u8(), lc = u8(), m = u8(), sp = u8(), speed = sp & 15, ang = u8(), col = u8() << 16 | u8() << 8 | u8();
  const name = str8(u8()), desc = str8(u8() << 8 | u8()), np = u8(), pts = [];
  for (let k = 0; k < np; k++) { const x = i16(), z = i16(), g = u8(); pts.push({ x, z, r: g & 3, s: g >> 2 & 1 }); }
  if (i !== n) return null;
  return clean({ closed: f & 1, crash: f & 2, dmg: f & 4, heal: f & 8, draft: f & 16, last: f & 32, signs: f & 64, pick: f & 128, laps: lc >> 4, cars: CARS.filter((k, j) => j < AUTOS ? lc >> j & 1 : sp >> (j - AUTOS + 4) & 1),
    drs: m >> 7 & 1, hour: m >> 4 & 7, turbo: m >> 2 & 3, count: m & 3, speed, ang: ang === 255 ? -1 : ang, color: '#' + col.toString(16).padStart(6, '0'), name, desc, pts });
}
// acepta el código solo o en medio de un mensaje, y aunque el chat lo haya cortado en varios renglones. null = no sirve
export function decode(txt) {
  const t = String(txt ?? '').slice(0, 6000);
  for (const v of [t, t.replace(/\s+/g, '')]) {
    const m = /PEY1-([A-Za-z0-9+-]+)/.exec(v); if (!m) continue;
    try { const s = parse(m[1]); if (s) return s; } catch (e) { /* código roto */ }
  }
  return null;
}
export const hash = s => fnv(utf(String(s)));
export const idOf = code => 'c' + hash(code).toString(36) + fnv(utf(code), 0x1234567).toString(36);
