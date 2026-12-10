// Autos de todos: cualquiera maneja cualquier auto de la sala y elige en qué asiento se sienta.
// · Cada vehículo tiene un identificador (uid) que no cambia nunca. En cada momento lo simula una sola compu: la del dueño.
// · Para manejar el auto estacionado de otro se le pide al dueño ('pide'): él lo saca de su lado y lo entrega con su nafta, vida y pintura
//   ('da'), o contesta que no ('no'). Como decide uno solo, dos personas no pueden agarrar el mismo auto.
// · Los acompañantes van sentados en el auto (uid + asiento), no "con el conductor": si el que maneja se baja, siguen arriba.
// · Si alguien se va de la sala, sus autos los adopta el jugador de menor id, así no desaparecen con gente adentro.
// Asientos: 0 volante (izquierda) · 1 adelante a la derecha · 2 atrás a la izquierda · 3 atrás a la derecha.
import { maxSeatsOf } from './multiplayer.js';

export const SEAT_NAMES = ['Volante', 'Adelante, derecha', 'Atrás, izquierda', 'Atrás, derecha'];
const MOTO_SEATS = ['Conductor', 'Atrás'];
export const OWN_MAX = 3;        // autos que puede tener afuera cada uno (contando los que agarró)
export const ROOM_CARS = 18;     // tope de autos en toda la sala
const NEAR = 6.2;

export function createAutosCompartidos({ mp, api }){
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const newUid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const selfId = () => mp.selfId || 'yo';
  const send = (o, to) => mp.sendRace({ t: 'veh', ...o }, to);
  const seatsOf = key => maxSeatsOf(key === 'heli' ? 'heli' : 'car', key);

  // ---------- qué vehículos hay ----------
  function localVehicles(){
    const me = api.me(), out = [];
    for (const c of api.cars()){
      const s = c.state, drv = me.driving && me.cur === c;
      out.push({ uid: c.uid, key: c.key, pos: c.model.g.position, q: c.model.g.quaternion, h: s.h, vx: s.vx, vy: c.chassis.velocity.y, vz: s.vz, speed: s.speed, turbo: s.turbo, rpm: 0, fuel: s.fuel, hp: s.hp, ownerId: selfId(), driver: drv ? 'yo' : null, car: c, ghost: !!c.raceGhost });
    }
    const h = api.heli();
    if (h.spawned) out.push({ uid: h.uid, key: 'heli', pos: h.pos, h: h.h, vx: h.vx, vy: h.vy, vz: h.vz, speed: h.speed, turbo: false, rpm: h.rpm, fuel: 1, hp: h.hp, ownerId: selfId(), driver: me.flying ? 'yo' : null, heli: true });
    return out;
  }
  const all = () => [...localVehicles(), ...mp.remoteVehicles()];
  function find(uid){
    if (!uid) return null;
    let parked = null;
    for (const v of all()) if (v.uid === uid){ if (v.driver || v.car || v.heli === true) return v; parked = parked || v; }
    return parked;
  }
  // asiento -> { id, name }
  function occupants(v){
    const out = [], me = api.me();
    if (v.driver === 'yo') out[0] = { id: selfId(), name: 'Vos', me: true };
    else if (v.driver) out[0] = { id: v.driver.id, name: v.driver.name };
    if (me.riding && me.riding.uid === v.uid) out[me.riding.seat] = { id: selfId(), name: 'Vos', me: true };
    for (const id of mp.peerIds){ const p = mp.getPeer(id); if (p.hasState && p.mode === 'pass' && p.vu === v.uid && !out[p.seat]) out[p.seat] = { id, name: p.name }; }
    return out;
  }
  const count = v => occupants(v).filter(Boolean).length;
  const hasRiders = uid => { const r = api.me().riding; if (r && r.uid === uid) return true; return mp.peerIds.some(id => { const p = mp.getPeer(id); return p.mode === 'pass' && p.vu === uid; }); };
  const someoneNear = (x, z, r) => mp.getRemoteMarkers().some(m => Math.hypot(m.x - x, m.z - z) < r);
  const label = key => key === 'heli' ? 'Helicóptero' : (api.def(key)?.name || 'Auto');
  const blocked = v => v.ghost || (v.driver && v.driver !== 'yo' && (v.driver.oc || api.isGhost(v.driver.id))) || (!v.car && !v.heli && !v.driver && api.parkedGhost());

  function near(pos){
    let best = null, bd = Infinity;
    for (const v of all()){
      if (blocked(v) || Math.abs(pos.y - v.pos.y) > 4.8) continue;
      const d = Math.hypot(pos.x - v.pos.x, pos.z - v.pos.z);
      const lim = v.key === 'heli' ? 7.8 : api.def(v.key)?.bike ? 3.2 : NEAR + (api.def(v.key)?.len || 4) * .25 - .9;
      if (d < lim && d < bd){ bd = d; best = v; }
    }
    return best && Object.assign(best, { dist: bd });
  }
  // punto del piso al lado de la puerta de cada asiento (para bajarse y para saber cuál queda más cerca)
  function door(v, seat, gap = 1.4){
    const d = api.def(v.key), side = seat % 2 ? -1 : 1, w = v.key === 'heli' ? 1.2 : (d?.wx || .8), k = seat > 1 ? -.75 : .25;
    const r = w + gap, s = Math.sin(v.h), c = Math.cos(v.h);
    return [v.pos.x + c * r * side + s * k, v.pos.z - s * r * side + c * k];
  }
  // el que se elige solo con E: el volante si está libre; si no, la puerta libre más cercana
  function suggested(v, pos){
    const occ = occupants(v), max = seatsOf(v.key);
    if (!occ[0]) return 0;
    let best = -1, bd = 1e9;
    for (let i = 1; i < max; i++){ if (occ[i]) continue; const [x, z] = door(v, i), d = Math.hypot(pos.x - x, pos.z - z); if (d < bd){ bd = d; best = i; } }
    return best;
  }

  // ---------- subirse ----------
  let pending = null;   // { uid, t, owner }: le pedí el auto a su dueño
  function take(v, seat){
    const occ = occupants(v), me = api.me();
    if (seat < 0 || seat >= seatsOf(v.key)) return false;
    if (occ[seat]){ if (!occ[seat].me) api.toast(`Ese asiento está ocupado por ${occ[seat].name}`); return false; }
    if (seat > 0){ api.sit(v, seat); return true; }
    if (v.car){ api.leaveSeat(); api.enterCar(v.car); return true; }
    if (v.heli){ api.leaveSeat(); api.enterHeli(); return true; }
    if (pending) return true;
    if (v.key === 'heli' && api.heli().spawned){ api.toast('Ya tenés otro helicóptero afuera'); return false; }
    pending = { uid: v.uid, t: performance.now(), owner: v.ownerId, riding: !!me.riding };
    send({ k: 'pide', u: v.uid }, v.ownerId);
    return true;
  }
  function onNet(e, from){
    if (typeof e.u !== 'string' && e.k !== 'limpia') return;
    if (e.k === 'pide'){
      const v = localVehicles().find(q => q.uid === e.u);
      const why = !v ? 'Ese auto ya se lo llevaron' : v.driver ? 'Ya lo está manejando otro' : v.ghost ? 'Ese auto está en una carrera' : '';
      if (why){ send({ k: 'no', u: e.u, w: why }, from); return; }
      const s = api.pack(v);
      api.remove(v);
      send({ k: 'da', u: e.u, s }, from);
      mp.sendStateNow();
    } else if (e.k === 'da' && e.s){
      const ok = pending && pending.uid === e.u;
      mp.dropParked(from, e.u);
      if (localVehicles().some(q => q.uid === e.u)) { pending = null; return; }
      const v = api.receive(e.u, e.s);   // aunque me haya arrepentido, ahora el auto es mío: queda estacionado
      if (ok){ pending = null; if (v && api.canEnter()){ api.leaveSeat(); if (v.car) api.enterCar(v.car); else api.enterHeli(); } }
      mp.sendStateNow();
    } else if (e.k === 'no'){
      if (pending && pending.uid === e.u){ pending = null; api.toast(String(e.w || 'No se puede').slice(0, 60)); }
    } else if (e.k === 'limpia') clearEmpty();
  }
  // se fue alguien: el de menor id que quedó se hace cargo de sus autos
  function onPeerGone(p){
    if ([selfId(), ...mp.peerIds].sort()[0] !== selfId()) return;
    const got = [];
    if ((p.mode === 'car' || p.mode === 'heli') && p.vu) got.push({ uid: p.vu, key: p.mode === 'heli' ? 'heli' : p.carKey, pos: p.pos, q: p.q, h: p.facing, fuel: p.ex[0], hp: p.ex[1], fl: p.ex[2], nitro: p.ex[3], col: p.vehColor });
    for (const o of p.parked?.values() || []) got.push({ uid: o.uid, key: o.key, pos: o.pos, q: o.q, fuel: o.fuel, hp: o.hp, fl: o.fl, nitro: o.nitro, col: o.col });
    for (const o of got){
      if (all().some(v => v.uid === o.uid) || (o.key === 'heli' && api.heli().spawned)) continue;
      if (!hasRiders(o.uid) && all().length >= ROOM_CARS) continue;
      api.receive(o.uid, { k: o.key, p: [o.pos.x, o.pos.y, o.pos.z], q: [o.q.x, o.q.y, o.q.z, o.q.w], f: o.fuel, n: o.nitro, hp: o.hp, fl: o.fl, c: o.col });
    }
  }
  // autos míos sin nadie (ni cerca): los que se pueden reusar o borrar
  const isFree = (c, r = 0) => { const me = api.me(); return !(me.driving && me.cur === c) && !hasRiders(c.uid) && !(r && someoneNear(c.state.x, c.state.z, r)); };
  function clearEmpty(){
    for (const c of [...api.cars()]) if (isFree(c)) api.remove({ car: c });
    const h = api.heli(); if (h.spawned && !api.me().flying && !hasRiders(h.uid)) api.remove({ heli: true });
    mp.sendStateNow();
  }
  // ¿puedo sacar un auto más? Si llegué al tope se recicla el mío que hace más que nadie usa
  function roomFor(){
    const mine = api.cars(), full = mine.length >= OWN_MAX || (mp.connected && all().filter(v => v.key !== 'heli').length >= ROOM_CARS);
    if (!full) return true;
    const old = mine.filter(c => isFree(c, 12)).sort((a, b) => a.lastUse - b.lastUse)[0];
    if (old){ api.remove({ car: old }); return true; }
    return false;
  }

  // ---------- menú de asientos ----------
  const css = document.createElement('style');
  css.textContent = `
  #seatMenu{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);display:none;z-index:34;background:rgba(12,18,26,.92);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:10px 14px 9px;text-align:center;font:13px system-ui,Segoe UI,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45)}
  #seatMenu h4{margin:0 0 8px;font-size:14px} #seatMenu .sm-car{display:grid;grid-template-columns:158px 158px;gap:7px;padding:22px 12px 14px;border:2px solid rgba(255,255,255,.28);border-radius:34px 34px 18px 18px;position:relative}
  #seatMenu .sm-car:before{content:'ADELANTE';position:absolute;left:0;right:0;top:5px;font-size:9px;letter-spacing:2px;opacity:.5}
  #seatMenu button{display:flex;align-items:center;gap:8px;min-height:46px;border:1px solid rgba(255,255,255,.22);border-radius:10px;background:rgba(255,255,255,.08);color:#fff;font:inherit;text-align:left;padding:5px 9px;cursor:pointer}
  #seatMenu button:hover{background:rgba(255,255,255,.18)} #seatMenu button.sug{border-color:#f2c21b;box-shadow:0 0 0 1px #f2c21b inset}
  #seatMenu button.occ{opacity:.5;cursor:default} #seatMenu button b{font-size:17px;color:#f2c21b;min-width:12px} #seatMenu button small{display:block;opacity:.72;font-size:11px}
  #seatMenu .sm-car.moto,body.touch #seatMenu .sm-car.moto{grid-template-columns:170px;border-radius:60px 60px 34px 34px;width:max-content;margin:0 auto;padding-left:20px;padding-right:20px}
  #seatMenu .sm-foot{margin-top:7px;font-size:11.5px;opacity:.75}
  body.touch #seatMenu{bottom:auto;top:54px} body.touch #seatMenu .sm-car{grid-template-columns:132px 132px;padding:18px 8px 8px}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'seatMenu'; document.body.appendChild(el);
  let openUid = '', sig = '';
  function draw(v){
    const occ = occupants(v), max = seatsOf(v.key), sug = suggested(v, api.me().pos);
    const bike = !!api.def(v.key)?.bike, names = bike ? MOTO_SEATS : SEAT_NAMES;
    const html = `<h4>${esc(label(v.key))}: ¿dónde te sentás?</h4><div class="sm-car${bike ? ' moto' : ''}">${Array.from({ length: max }, (_, i) => `<button type="button" data-s="${i}" class="${occ[i] ? 'occ' : i === sug ? 'sug' : ''}"><b>${i + 1}</b><span>${i === 0 ? (v.key === 'heli' ? '🚁 Piloto' : bike ? '🏍️ Conductor' : '🛞 Volante') : names[i]}<small>${occ[i] ? esc(occ[i].name) : 'Libre'}</small></span></button>`).join('')}</div>
      <div class="sm-foot">${sug < 0 ? 'Está lleno' : `<b>E</b>: ${names[sug].toLowerCase()}`} · <b>1-${max}</b>: elegir · <b>Q</b>: cancelar</div>`;
    if (html !== sig){ sig = html; el.innerHTML = html; }
  }
  function open(v){ openUid = v.uid; sig = ''; draw(v); el.style.display = 'block'; }
  function close(){ openUid = ''; el.style.display = 'none'; }
  function choose(seat){ const v = find(openUid); close(); if (v) take(v, seat); }
  el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (!b.classList.contains('occ')) choose(+b.dataset.s); });
  // teclas con el menú abierto; devuelve true si la usó
  function key(code){
    if (!openUid) return false;
    const n = /^(?:Digit|Numpad)([1-4])$/.exec(code);
    if (n){ const v = find(openUid); if (v && +n[1] <= seatsOf(v.key)) choose(+n[1] - 1); return true; }
    if (code === 'KeyE'){ const v = find(openUid), s = v ? suggested(v, api.me().pos) : -1; if (s < 0){ close(); if (v) api.toast('No queda ningún asiento libre'); } else choose(s); return true; }
    if (code === 'KeyQ'){ close(); return true; }
    return false;
  }
  // ya arriba: 1 a 4 cambia de asiento (para dejar el volante hay que frenar)
  function switchSeat(i){
    const me = api.me();
    const uid = me.riding ? me.riding.uid : me.driving ? me.cur.uid : me.flying ? api.heli().uid : '';
    const v = find(uid); if (!v || !mp.connected || i >= seatsOf(v.key)) return false;
    if ((me.driving || me.flying) && i > 0 && (Math.abs(v.speed) > 3 || (me.flying && !api.heli().grounded))){ api.toast('Frená para cambiarte de asiento'); return true; }
    if ((me.driving || me.flying) && i === 0) return false;
    take(v, i); return true;
  }

  // ---------- por cuadro ----------
  let acc = 0, slow = 0, flew = false, hAcc = 0;
  function update(dt){
    const me = api.me(), now = performance.now();
    if (openUid){
      const v = find(openUid);
      if (!v || blocked(v) || !api.canEnter() || me.riding || me.driving || me.flying || Math.hypot(me.pos.x - v.pos.x, me.pos.z - v.pos.z) > 8.8) close();
      else draw(v);
    }
    if (pending && now - pending.t > 3000){ pending = null; api.toast('El dueño del auto no responde, probá de nuevo'); }
    if (!mp.connected){ pending = null; return; }
    // dos en el mismo asiento: se queda el de menor id, el otro pasa al primero libre (o se baja)
    if (me.riding){
      const r = me.riding;
      const clash = mp.peerIds.some(id => { const p = mp.getPeer(id); return p.hasState && p.mode === 'pass' && p.vu === r.uid && p.seat === r.seat && id < selfId(); });
      if (clash){ const v = find(r.uid), occ = v ? occupants(v) : []; let s = -1; if (v) for (let i = 1; i < seatsOf(v.key); i++) if (!occ[i]){ s = i; break; } if (s > 0) r.seat = s; else api.getOff(); }
    }
    // todos arrancan con un helicóptero en el mismo helipuerto: en la sala queda uno solo ahí (el de menor id) y a lo sumo 3 en total
    if (me.flying) flew = true;
    if ((hAcc += dt) > .2){
      hAcc = 0;
      const h = api.heli();
      if (h.spawned && !me.flying && !hasRiders(h.uid)){
        const oth = mp.remoteVehicles().filter(v => v.key === 'heli');
        if (oth.some(v => v.ownerId < selfId() && Math.hypot(v.pos.x - h.pos.x, v.pos.z - h.pos.z) < 9) || (!flew && oth.length >= 3)) api.remove({ heli: true });
      }
    }
    if ((acc += dt) > 1){
      acc = 0;
      // el mismo auto en dos compus (una conexión que se cortó y volvió): gana el que lo maneja; si no, el de menor id
      const rem = mp.remoteVehicles();
      for (const v of localVehicles()){
        const o = rem.find(q => q.uid === v.uid); if (!o) continue;
        if (v.driver){ if (o.driver && o.ownerId < selfId()) api.reid(v, newUid()); }
        else if (o.driver || o.ownerId < selfId()) api.remove(v);
      }
    }
    // limpieza: chatarra abandonada y autos que hace rato nadie usa cuando la sala está cargada
    if ((slow += dt) > 10){
      slow = 0;
      const total = all().length;
      for (const c of [...api.cars()]){
        if (!isFree(c, 45) || Math.hypot(me.pos.x - c.state.x, me.pos.z - c.state.z) < 45){ c.lastUse = Math.max(c.lastUse, isFree(c) ? c.lastUse : now); continue; }
        const idle = now - c.lastUse;
        if ((c.state.broken && idle > 90000) || (total > 12 && idle > 240000)) { api.remove({ car: c }); break; }
      }
    }
  }
  const prompt = v => {
    const occ = occupants(v), n = occ.filter(Boolean).length, max = seatsOf(v.key), de = occ[0] && !occ[0].me ? ` de ${occ[0].name}` : '';
    if (n >= max) return `${label(v.key)}${de} lleno (${n}/${max})`;
    if (!mp.connected) return v.key === 'heli' ? 'E: subir al helicóptero' : 'E: manejar ' + label(v.key);
    return `E: subir a ${label(v.key)}${de}${n ? ` (${n}/${max})` : ''}`;
  };
  function pressE(v){
    if (pending) return;
    if (!mp.connected){ take(v, 0); return; }
    open(v);
  }
  return {
    newUid, find, near, all, occupants, count, seatsOf, label, door, prompt, pressE, key, switchSeat, close, take, update, onNet, onPeerGone, isFree, hasRiders, roomFor, clearEmpty,
    clearRoom(){ clearEmpty(); send({ k: 'limpia' }); },
    get menuOpen(){ return !!openUid; }, get pending(){ return pending; },
  };
}
