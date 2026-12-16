// Cliente WebSocket dedicado para el multijugador de Peyrano 3D.
// Conecta al servidor de salas (Fly.io Sudamérica `gru` o localhost:8766) con reconexión automática y medición de ping.

// URL pública del servidor desplegado (ej. 'wss://peyrano-3d-ws.fly.dev'). Si está vacía, en producción usa el respaldo P2P.
export const DEFAULT_WS_URL = '';

function normalizeWsUrl(raw) {
  const s = String(raw || '').trim().replace(/\/+$/, '');
  if (!s || s === 'off' || s === 'none') return '';
  if (/^https?:\/\//i.test(s)) return s.replace(/^http/i, 'ws');
  return /^wss?:\/\//i.test(s) ? s : '';
}

export function resolveWsUrl() {
  try {
    if (typeof location !== 'undefined') {
      const q = new URLSearchParams(location.search).get('ws');
      if (q != null) return normalizeWsUrl(q);
    }
  } catch {}
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('peyrano-ws-url');
      if (saved) return normalizeWsUrl(saved);
    }
  } catch {}
  if (DEFAULT_WS_URL) return normalizeWsUrl(DEFAULT_WS_URL);
  try {
    if (typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      return 'ws://localhost:8766';
    }
  } catch {}
  return '';
}

export async function joinWsRoom(baseUrl, roomCode, opts = {}) {
  const cleanBase = normalizeWsUrl(baseUrl);
  if (!cleanBase) throw new Error('URL de servidor WebSocket inválida');
  const cleanRoom = String(roomCode || 'peyrano').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'peyrano';
  const isLocal = /^ws:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(cleanBase);
  const timeoutMs = opts.timeoutMs ?? (isLocal ? 2500 : 6000);
  const wsEndpoint = `${cleanBase}/ws?room=${encodeURIComponent(cleanRoom)}`;

  let closed = false;
  let ws = null;
  let curSelfId = '';
  let peers = new Set();
  let onJoinCb = null, onLeaveCb = null;
  const actions = new Map();
  let rttMs = -1;
  let backoff = 1000;
  let reconnTm = null;

  const sendPing = () => {
    if (!closed && ws && ws.readyState === 1) {
      try { ws.send(JSON.stringify({ t: 'png', ts: Date.now() })); } catch {}
    }
  };
  const pingIv = setInterval(sendPing, 4000);

  let initResolve = null, initReject = null, settled = false;
  const initPromise = new Promise((res, rej) => { initResolve = res; initReject = rej; });
  const initTm = setTimeout(() => {
    if (settled) return;
    settled = true;
    leave();
    initReject(new Error('Tiempo de espera agotado conectando al servidor WebSocket'));
  }, timeoutMs);

  function finishInitOk() {
    if (settled) return;
    settled = true;
    clearTimeout(initTm);
    initResolve();
  }

  function finishInitErr(err) {
    if (settled) return;
    settled = true;
    clearTimeout(initTm);
    leave();
    initReject(err);
  }

  function connect(isReconnect) {
    if (closed) return;
    let sock;
    try {
      sock = new WebSocket(wsEndpoint);
    } catch (e) {
      if (!settled) finishInitErr(e);
      else scheduleReconnect();
      return;
    }
    ws = sock;

    sock.onmessage = ev => {
      if (closed || ws !== sock || typeof ev.data !== 'string') return;
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (!m || typeof m !== 'object') return;

      if (m.t === 'full') {
        const err = new Error(`La sala "${cleanRoom}" está llena (${m.max || 12} jugadores).`);
        err.code = 'ROOM_FULL';
        err.max = m.max || 12;
        finishInitErr(err);
        return;
      }

      if (m.t === 'welcome') {
        backoff = 1000;
        curSelfId = m.id || '';
        const list = Array.isArray(m.peers) ? m.peers : [];
        if (isReconnect) {
          for (const oldId of [...peers]) {
            peers.delete(oldId);
            try { onLeaveCb?.(oldId); } catch {}
          }
          for (const id of list) {
            if (!id || id === curSelfId) continue;
            peers.add(id);
            try { onJoinCb?.(id); } catch {}
          }
        } else {
          peers = new Set(list.filter(id => id && id !== curSelfId));
          finishInitOk();
        }
        sendPing();
        return;
      }

      if (m.t === 'join' && m.id && m.id !== curSelfId) {
        if (!peers.has(m.id)) {
          peers.add(m.id);
          try { onJoinCb?.(m.id); } catch {}
        }
        return;
      }

      if (m.t === 'leave' && m.id) {
        if (peers.delete(m.id)) {
          try { onLeaveCb?.(m.id); } catch {}
        }
        return;
      }

      if (m.t === 'pog' && typeof m.ts === 'number') {
        const sample = Math.max(0, Math.min(9999, Date.now() - m.ts));
        rttMs = rttMs < 0 ? Math.round(sample) : Math.round(rttMs * 0.6 + sample * 0.4);
        return;
      }

      if (typeof m.a === 'string' && m.f && m.f !== curSelfId) {
        if (!peers.has(m.f)) {
          peers.add(m.f);
          try { onJoinCb?.(m.f); } catch {}
        }
        actions.get(m.a)?.(m.d, m.f);
      }
    };

    sock.onclose = ev => {
      if (ws !== sock) return;
      ws = null;
      if (!settled) {
        finishInitErr(new Error(`No se pudo conectar al servidor WebSocket (${ev.code || 'red'})`));
        return;
      }
      if (!closed && ev.code !== 4001) scheduleReconnect();
    };

    sock.onerror = () => {
      try { sock.close(); } catch {}
    };
  }

  function scheduleReconnect() {
    if (closed || reconnTm) return;
    const wait = backoff;
    backoff = Math.min(8000, Math.round(backoff * 2));
    reconnTm = setTimeout(() => { reconnTm = null; connect(true); }, wait);
  }

  connect(false);
  await initPromise;

  function makeAction(name) {
    const send = (data, to) => {
      if (closed || !ws || ws.readyState !== 1) return;
      const msg = { a: name, d: data };
      if (typeof to === 'string') {
        msg.to = to;
      } else if (Array.isArray(to)) {
        if (!to.length) return;
        const coversAll = peers.size > 0 && to.length >= peers.size && [...peers].every(id => to.includes(id));
        if (!coversAll) msg.to = to;
      }
      try { ws.send(JSON.stringify(msg)); } catch {}
    };
    const onComplete = cb => { actions.set(name, cb); };
    const onProgress = () => {};
    return [send, onComplete, onProgress];
  }

  function leave() {
    if (closed) return;
    closed = true;
    clearTimeout(initTm);
    clearInterval(pingIv);
    if (reconnTm) { clearTimeout(reconnTm); reconnTm = null; }
    peers.clear();
    if (ws) {
      try { ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null; ws.close(1000, 'leave'); } catch {}
      ws = null;
    }
  }

  return {
    get selfId() { return curSelfId; },
    isServer: true,
    makeAction,
    onPeerJoin: cb => {
      onJoinCb = cb;
      for (const id of peers) { try { cb?.(id); } catch {} }
    },
    onPeerLeave: cb => { onLeaveCb = cb; },
    leave,
    getPing: () => rttMs,
  };
}
