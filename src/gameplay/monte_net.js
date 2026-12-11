// El Monte compartido: en una sala, todos ven y escuchan lo mismo adentro del Monte de Eucaliptus.
// Manda uno solo, el "director": el de id más bajo entre los que están adentro del Monte. Él decide cuándo y dónde aparece
// La Llorona, el Pomberito, los ojos, la figura del sombrero y cada ruido, y se lo avisa a todos. Cada compu lo dibuja y lo hace
// sonar desde su propio lugar (más fuerte el que está cerca). Si el director se va del Monte o de la sala, toma la posta el siguiente.
// Sin sala, el director sos vos y todo funciona igual que antes.
export const rng = seed => {   // azar con semilla (mulberry32): con la misma semilla, la misma secuencia en todas las compus
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
export const semilla = () => Math.floor(Math.random() * 2147483647) + 1;

export function createMonteNet({ getMp, getMe, enMonte }){
  const handlers = {};
  const mp = () => { try { return getMp(); } catch (e) { return null; } };   // el multijugador se arma después que el Monte
  const online = () => { const m = mp(); return !!(m && m.connected); };
  const myId = () => online() ? mp().selfId : 'yo';
  let cache = null, cacheT = -1, frame = 0;
  // todos los jugadores: { id, x, y, z, foot (a pie), fw (para dónde mira: adelante = (sin fw, cos fw)), me }
  function players(){
    if (cacheT === frame && cache) return cache;
    const me = getMe(), out = [{ ...me, id: myId(), me: true }], m = mp();
    if (m && m.connected) for (const id of m.peerIds){
      const p = m.getPeer(id);
      if (!p || !p.hasState || p.hidden) continue;
      out.push({ id, x: p.pos.x, y: p.pos.y, z: p.pos.z, foot: p.mode === 'foot', fw: p.facing || 0, me: false });
    }
    cache = out; cacheT = frame; return out;
  }
  function director(){
    let best = null;
    for (const q of players()) if (enMonte(q.x, q.z) && (best === null || q.id < best)) best = q.id;
    return best !== null && best === myId();
  }
  return {
    tick(){ frame++; },
    players, director, myId, online,
    // de quién aceptar órdenes: si yo también soy director (pasa un instante al cambiar), gana el de id más bajo
    acepta: id => !director() || id < myId(),
    send(k, o){ const m = mp(); if (m && m.connected) m.sendRace({ t: 'mt', k, ...o }); },
    on(k, fn){ handlers[k] = fn; },
    recv(e, id){ if (e && typeof e.k === 'string' && handlers[e.k]) handlers[e.k](e, id); },
  };
}
