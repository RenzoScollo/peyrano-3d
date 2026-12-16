// Transporte de sala híbrido sin servidor propio (compatible con GitHub Pages y localhost por igual):
// 1) Descubrimiento y señalización WebRTC por múltiples brokers MQTT over WSS (prioriza broker.hivemq.com: 0% pérdida a 20 Hz).
// 2) WebRTC P2P con Trickle ICE real (lotes cada 25 ms por todos los brokers compartidos, max-bundle y reintento bidireccional).
// 3) Doble DataChannel: 'st' sin orden/sin retransmisión (UDP-like para movimiento fluido, descarta congestión >32 KB) y 'd' ordenado.
// 4) Relay adaptativo MQTT con disparo leading-edge (hasta 20 Hz en HiveMQ) si el NAT/CGNAT bloquea WebRTC.

const BROKERS = [
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker-cn.emqx.io:8084/mqtt',
];
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

const CONNECT_TIMEOUT_MS = 8000;
const PRESENCE_MS = 3000;
const PEER_PRUNE_MS = 12000;
const RTC_TIMEOUT_MS = 12000;
const RTC_RETRY_MS = 3500;
const RTC_DISC_GRACE_MS = 3500;
const ICE_BATCH_MS = 25;
const PING_MS = 3000;

const enc = new TextEncoder();
const dec = new TextDecoder();

const randId = (len = 16) => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let s = '';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
};

// ---- Codificación y decodificación mínima de MQTT 3.1.1 sobre WebSocket ----
function concatU8(parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

function mqttStr(s) {
  const b = typeof s === 'string' ? enc.encode(s) : s;
  const out = new Uint8Array(2 + b.length);
  out[0] = (b.length >> 8) & 0xff;
  out[1] = b.length & 0xff;
  out.set(b, 2);
  return out;
}

function mqttPkt(hdr, body) {
  const rem = [];
  let x = body.length;
  do {
    let d = x & 0x7f;
    x >>>= 7;
    if (x > 0) d |= 0x80;
    rem.push(d);
  } while (x > 0);
  const out = new Uint8Array(1 + rem.length + body.length);
  out[0] = hdr;
  for (let i = 0; i < rem.length; i++) out[1 + i] = rem[i];
  out.set(body, 1 + rem.length);
  return out;
}

function encodeConnect(clientId, willTopic, willMsg) {
  const body = concatU8([
    mqttStr('MQTT'),
    new Uint8Array([4, 0x06, 0, 25]),   // MQTT 3.1.1, CleanSession + WillFlag, keepalive 25 s
    mqttStr(clientId),
    mqttStr(willTopic),
    mqttStr(willMsg),
  ]);
  return mqttPkt(0x10, body);
}

function encodeSubscribe(pktId, topics) {
  const parts = [new Uint8Array([(pktId >> 8) & 0xff, pktId & 0xff])];
  for (const t of topics) { parts.push(mqttStr(t)); parts.push(new Uint8Array([0])); }
  return mqttPkt(0x82, concatU8(parts));
}

function encodePublish(topic, payload) {
  return mqttPkt(0x30, concatU8([mqttStr(topic), enc.encode(payload)]));
}

const PKT_PINGREQ = new Uint8Array([0xc0, 0x00]);
const PKT_DISCONNECT = new Uint8Array([0xe0, 0x00]);

function parseMqttStream(buf, onPacket) {
  let off = 0;
  while (off + 2 <= buf.length) {
    const hdr = buf[off];
    let mult = 1, rem = 0, i = off + 1, ok = false;
    while (i < buf.length && i - (off + 1) < 4) {
      const b = buf[i++];
      rem += (b & 0x7f) * mult;
      if ((b & 0x80) === 0) { ok = true; break; }
      mult *= 128;
    }
    if (!ok || i + rem > buf.length) break;
    onPacket(hdr, buf.subarray(i, i + rem));
    off = i + rem;
  }
  return off === 0 ? buf : buf.subarray(off);
}

export async function joinRoom(roomCode) {
  const cleanRoom = String(roomCode || 'peyrano').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'peyrano';
  const selfId = randId(16);
  const hasRTC = typeof RTCPeerConnection === 'function';

  const T_PRES = `p3d/v3/${cleanRoom}/p`;
  const T_BCAST = `p3d/v3/${cleanRoom}/b`;
  const T_UNI = `p3d/v3/${cleanRoom}/u/`;
  const T_MY_UNI = T_UNI + selfId;
  const WILL_PAYLOAD = JSON.stringify({ t: 'l', id: selfId });

  let closed = false;
  let onJoinCb = null, onLeaveCb = null;
  const actions = new Map();       // name -> cb(data, fromId)
  const peers = new Map();         // peerId -> state
  const seenMsgs = new Map();      // key -> timestamp
  let msgSeq = 0;

  // Cola de estados pendientes para pares en relay MQTT (leading-edge adaptativo)
  const pendingSt = new Map();     // targetId -> { d, nf, lk, pk }
  let lastFlushAt = 0, flushTm = null;

  const markSeen = k => {
    if (!k) return true;
    if (seenMsgs.has(k)) return false;
    seenMsgs.set(k, Date.now());
    if (seenMsgs.size > 3000) seenMsgs.delete(seenMsgs.keys().next().value);
    return true;
  };

  // ---- Gestión de brokers MQTT over WebSocket ----
  const sockets = BROKERS.map((url, idx) => ({
    idx, url, ws: null, ready: false, rxBuf: new Uint8Array(0),
    backoff: 1500, reconnTm: null, pingIv: null,
  }));

  const readyIndices = () => sockets.filter(s => s.ready).map(s => s.idx);
  const isPeerP2P = p => !!(p && (p.dcOpen || p.dcStOpen));

  function pubOn(idx, topic, str) {
    const s = sockets[idx];
    if (!s || !s.ready || !s.ws || s.ws.readyState !== 1) return false;
    try { s.ws.send(encodePublish(topic, str)); return true; } catch { return false; }
  }

  function pubAllReady(topic, str) {
    let sent = false;
    for (const s of sockets) if (pubOn(s.idx, topic, str)) sent = true;
    return sent;
  }

  function sharedReadyBrokers(peer) {
    const r = readyIndices();
    if (!r.length) return [];
    if (peer?.brokers?.length) {
      const both = r.filter(i => peer.brokers.includes(i));
      if (both.length) return both;
    }
    return r;
  }

  function bestSharedBroker(peer) {
    const r = readyIndices();
    if (!r.length) return -1;
    if (peer?.brokers?.length) {
      for (const i of r) if (peer.brokers.includes(i)) return i;
    }
    return r[0];
  }

  function coverBrokersFor(peerList) {
    const r = readyIndices();
    if (!r.length) return [];
    const chosen = new Set();
    for (const p of peerList) {
      let pick = r[0];
      if (p?.brokers?.length) {
        const hit = r.find(i => p.brokers.includes(i));
        if (hit !== undefined) pick = hit;
      }
      chosen.add(pick);
    }
    return [...chosen];
  }

  function relayIntervalMs(bi, isVeh = false) {
    if (bi === 0) {
      if (isVeh) return peers.size <= 4 ? 33 : peers.size <= 8 ? 50 : 80;   // HiveMQ vehículos: 30/20/12.5 Hz
      return peers.size <= 4 ? 50 : peers.size <= 8 ? 66 : 100;             // HiveMQ a pie: 20/15/10 Hz
    }
    return isVeh ? 75 : 100;   // EMQX: 13/10 Hz para evitar pérdida por rate-limit
  }

  // Señalización redundante por todos los brokers compartidos (evita que un drop QoS-0 trabe WebRTC)
  function sendSigAll(peer, obj) {
    const str = JSON.stringify({ ...obj, q: ++msgSeq });
    for (const bi of sharedReadyBrokers(peer)) pubOn(bi, T_UNI + peer.id, str);
  }

  function sendPresence(toId = '') {
    const payload = JSON.stringify({ t: 'p', id: selfId, b: readyIndices() });
    if (toId) {
      const p = peers.get(toId);
      const bi = bestSharedBroker(p);
      if (bi >= 0) pubOn(bi, T_UNI + toId, payload);
    } else {
      pubAllReady(T_PRES, payload);
    }
  }

  // ---- Ping / RTT real (mantiene pinholes NAT UDP abiertos y mide latencia real) ----
  function recordRtt(peer, ts) {
    if (typeof ts !== 'number') return;
    const sample = Math.max(0, Math.min(9999, Date.now() - ts));
    peer.rtt = peer.rtt < 0 ? Math.round(sample) : Math.round(peer.rtt * 0.65 + sample * 0.35);
  }

  function pingPeer(peer) {
    if (closed || !peer) return;
    const ts = Date.now();
    if (peer.dcOpen && peer.dc?.readyState === 'open') {
      try { peer.dc.send(JSON.stringify({ t: 'png', ts })); return; } catch {}
    }
    const bi = bestSharedBroker(peer);
    if (bi >= 0) pubOn(bi, T_UNI + peer.id, JSON.stringify({ t: 'png', f: selfId, ts }));
  }

  // ---- WebRTC P2P con Trickle ICE por lotes y doble DataChannel ----
  function flushOutIce(peer) {
    if (peer.outIceTm) { clearTimeout(peer.outIceTm); peer.outIceTm = null; }
    if (!peer.outIce.length || closed || !peers.has(peer.id)) { peer.outIce.length = 0; return; }
    const cs = peer.outIce.splice(0, peer.outIce.length);
    sendSigAll(peer, { t: 'ice', f: selfId, cs });
  }

  function queueOutIce(peer, cand) {
    peer.outIce.push(cand);
    if (peer.outIce.length >= 8) { flushOutIce(peer); return; }
    if (!peer.outIceTm) {
      peer.outIceTm = setTimeout(() => flushOutIce(peer), ICE_BATCH_MS);
    }
  }

  function closeRtc(peer, keepIceQueue = false) {
    if (peer.rtcTm) { clearTimeout(peer.rtcTm); peer.rtcTm = null; }
    if (peer.discTm) { clearTimeout(peer.discTm); peer.discTm = null; }
    if (peer.outIceTm) { clearTimeout(peer.outIceTm); peer.outIceTm = null; }
    peer.outIce.length = 0;
    for (const key of ['dc', 'dcSt']) {
      const dc = peer[key];
      if (dc) { try { dc.onopen = dc.onclose = dc.onerror = dc.onmessage = null; dc.close(); } catch {} peer[key] = null; }
    }
    if (peer.pc) { try { peer.pc.onicecandidate = peer.pc.onconnectionstatechange = peer.pc.ondatachannel = null; peer.pc.close(); } catch {} peer.pc = null; }
    peer.dcOpen = false;
    peer.dcStOpen = false;
    peer.remoteSet = false;
    if (!keepIceQueue) peer.iceQueue.length = 0;
  }

  function handleRtcFail(peer) {
    if (closed || !peers.has(peer.id)) return;
    closeRtc(peer);
    const delay = peer.rtcRetried ? 12000 : RTC_RETRY_MS;
    peer.rtcRetried = true;
    if (peer.retryTm) clearTimeout(peer.retryTm);
    peer.retryTm = setTimeout(() => {
      peer.retryTm = null;
      if (!closed && peers.has(peer.id) && !isPeerP2P(peer)) {
        if (selfId < peer.id) maybeStartWebRTC(peer);
        else sendSigAll(peer, { t: 'rreq', f: selfId });
      }
    }, delay);
  }

  function attachDc(peer, dc, kind) {
    const isSt = kind === 'st';
    if (isSt) peer.dcSt = dc;
    else peer.dc = dc;
    dc.binaryType = 'arraybuffer';

    dc.onopen = () => {
      if (closed || !peers.has(peer.id)) return;
      if (isSt) peer.dcStOpen = true;
      else peer.dcOpen = true;
      peer.rtcRetried = false;
      peer.lastSeen = Date.now();
      if (peer.rtcTm) { clearTimeout(peer.rtcTm); peer.rtcTm = null; }
      if (peer.discTm) { clearTimeout(peer.discTm); peer.discTm = null; }
      if (peer.rreqTm) { clearTimeout(peer.rreqTm); peer.rreqTm = null; }
      if (!isSt) {
        peer.rtt = -1;
        pingPeer(peer);
      }
    };
    dc.onclose = () => {
      if (isSt) peer.dcStOpen = false;
      else peer.dcOpen = false;
      if (!closed && peers.has(peer.id) && !isPeerP2P(peer) && peer.pc?.connectionState !== 'connected') {
        handleRtcFail(peer);
      }
    };
    dc.onerror = () => {
      if (isSt) peer.dcStOpen = false;
      else peer.dcOpen = false;
    };
    dc.onmessage = ev => {
      if (closed) return;
      peer.lastSeen = Date.now();
      try {
        const text = typeof ev.data === 'string' ? ev.data : dec.decode(ev.data);
        const msg = JSON.parse(text);
        if (!msg) return;
        if (msg.t === 'png') {
          try { if (peer.dcOpen && peer.dc?.readyState === 'open') peer.dc.send(JSON.stringify({ t: 'pog', ts: msg.ts })); } catch {}
          return;
        }
        if (msg.t === 'pog') { recordRtt(peer, msg.ts); return; }
        if (typeof msg.a === 'string') actions.get(msg.a)?.(msg.d, peer.id);
      } catch {}
    };
  }

  function createPc(peer, keepIceQueue = false) {
    closeRtc(peer, keepIceQueue);
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS, bundlePolicy: 'max-bundle', iceCandidatePoolSize: 2 });
    peer.pc = pc;
    pc.onicecandidate = ev => {
      if (closed || peer.pc !== pc) return;
      if (ev.candidate) {
        const c = ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate;
        queueOutIce(peer, c);
      } else {
        flushOutIce(peer);
      }
    };
    pc.onconnectionstatechange = () => {
      if (peer.pc !== pc) return;
      const st = pc.connectionState;
      if (st === 'connected') {
        if (peer.discTm) { clearTimeout(peer.discTm); peer.discTm = null; }
        if (peer.rtcTm) { clearTimeout(peer.rtcTm); peer.rtcTm = null; }
      } else if (st === 'disconnected') {
        if (!peer.discTm) {
          peer.discTm = setTimeout(() => {
            peer.discTm = null;
            if (peer.pc === pc && pc.connectionState !== 'connected') handleRtcFail(peer);
          }, RTC_DISC_GRACE_MS);
        }
      } else if (st === 'failed' || st === 'closed') {
        handleRtcFail(peer);
      }
    };
    peer.rtcTm = setTimeout(() => {
      if (peer.pc === pc && !isPeerP2P(peer)) handleRtcFail(peer);
    }, RTC_TIMEOUT_MS);
    return pc;
  }

  async function maybeStartWebRTC(peer) {
    if (closed || !hasRTC || peer.pc || isPeerP2P(peer)) return;
    if (!(selfId < peer.id)) return;   // solo el de ID menor inicia oferta (evita glare)
    try {
      const pc = createPc(peer, true);
      attachDc(peer, pc.createDataChannel('d', { ordered: true }), 'd');
      attachDc(peer, pc.createDataChannel('st', { ordered: false, maxRetransmits: 0 }), 'st');
      const off = await pc.createOffer();
      if (peer.pc !== pc || closed) return;
      await pc.setLocalDescription(off);
      sendSigAll(peer, { t: 'off', f: selfId, sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
    } catch {
      handleRtcFail(peer);
    }
  }

  async function onSignal(msg) {
    const id = msg?.f;
    if (typeof id !== 'string' || !id || id === selfId || !hasRTC) return;
    const peer = ensurePeer(id);
    peer.lastSeen = Date.now();
    if (msg.t === 'rreq') {
      if (!isPeerP2P(peer) && !peer.pc && selfId < id) maybeStartWebRTC(peer);
      return;
    }
    if (msg.t === 'ice') {
      const list = Array.isArray(msg.cs) ? msg.cs : (msg.c ? [msg.c] : []);
      for (const c of list) {
        if (!c) continue;
        if (peer.pc && peer.remoteSet) peer.pc.addIceCandidate(c).catch(() => {});
        else if (peer.iceQueue.length < 64) peer.iceQueue.push(c);
      }
      return;
    }
    if (msg.t === 'off' && msg.sdp) {
      if (isPeerP2P(peer)) return;
      try {
        const pc = createPc(peer, true);
        pc.ondatachannel = ev => {
          if (peer.pc === pc) attachDc(peer, ev.channel, ev.channel.label === 'st' ? 'st' : 'd');
        };
        await pc.setRemoteDescription(msg.sdp);
        if (peer.pc !== pc || closed) return;
        peer.remoteSet = true;
        while (peer.iceQueue.length) {
          await pc.addIceCandidate(peer.iceQueue.shift()).catch(() => {});
        }
        const ans = await pc.createAnswer();
        if (peer.pc !== pc || closed) return;
        await pc.setLocalDescription(ans);
        sendSigAll(peer, { t: 'ans', f: selfId, sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
      } catch {
        handleRtcFail(peer);
      }
    } else if (msg.t === 'ans' && msg.sdp && peer.pc) {
      try {
        if (peer.pc.signalingState === 'have-local-offer') {
          await peer.pc.setRemoteDescription(msg.sdp);
          if (!peer.pc || closed) return;
          peer.remoteSet = true;
          while (peer.iceQueue.length) {
            await peer.pc.addIceCandidate(peer.iceQueue.shift()).catch(() => {});
          }
        }
      } catch {
        handleRtcFail(peer);
      }
    }
  }

  // ---- Gestión de pares en la sala ----
  function ensurePeer(id, brokers) {
    let p = peers.get(id);
    if (p) {
      p.lastSeen = Date.now();
      if (Array.isArray(brokers) && brokers.length) p.brokers = brokers;
      return p;
    }
    p = {
      id,
      brokers: Array.isArray(brokers) ? brokers : [],
      lastSeen: Date.now(),
      rtt: -1,
      pc: null, dc: null, dcSt: null, dcOpen: false, dcStOpen: false,
      remoteSet: false, iceQueue: [], outIce: [], outIceTm: null,
      rtcTm: null, discTm: null, retryTm: null, rreqTm: null, rtcRetried: false,
    };
    peers.set(id, p);
    try { onJoinCb?.(id); } catch (e) { console.warn('[NET]', e); }
    setTimeout(() => { if (!closed && peers.has(id)) pingPeer(p); }, 500);
    if (hasRTC && selfId > id) {
      p.rreqTm = setTimeout(() => {
        p.rreqTm = null;
        if (!closed && peers.has(id) && !isPeerP2P(p) && !p.pc) sendSigAll(p, { t: 'rreq', f: selfId });
      }, 6000);
    }
    return p;
  }

  function dropPeer(id) {
    const p = peers.get(id);
    if (!p) return;
    if (p.retryTm) { clearTimeout(p.retryTm); p.retryTm = null; }
    if (p.rreqTm) { clearTimeout(p.rreqTm); p.rreqTm = null; }
    closeRtc(p);
    peers.delete(id);
    pendingSt.delete(id);
    try { onLeaveCb?.(id); } catch (e) { console.warn('[NET]', e); }
  }

  function onMqttPublish(topic, payloadStr) {
    if (closed || !payloadStr) return;
    let m;
    try { m = JSON.parse(payloadStr); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (topic === T_PRES) {
      if (!m.id || m.id === selfId) return;
      if (m.t === 'p') {
        const isNew = !peers.has(m.id);
        const p = ensurePeer(m.id, m.b);
        if (isNew) sendPresence(m.id);
        maybeStartWebRTC(p);
      } else if (m.t === 'l') {
        dropPeer(m.id);
      }
      return;
    }

    if (topic === T_MY_UNI) {
      if (m.t === 'p' && m.id && m.id !== selfId) {
        const p = ensurePeer(m.id, m.b);
        maybeStartWebRTC(p);
        return;
      }
      if (m.t === 'png' && m.f && m.f !== selfId) {
        const p = ensurePeer(m.f);
        const bi = bestSharedBroker(p);
        if (bi >= 0) pubOn(bi, T_UNI + m.f, JSON.stringify({ t: 'pog', f: selfId, ts: m.ts }));
        return;
      }
      if (m.t === 'pog' && m.f && m.f !== selfId) {
        const p = peers.get(m.f);
        if (p) recordRtt(p, m.ts);
        return;
      }
      if (m.t === 'off' || m.t === 'ans' || m.t === 'ice' || m.t === 'rreq') {
        if (m.q != null && !markSeen(m.f + ':s:' + m.q)) return;
        onSignal(m);
        return;
      }
    }

    if ((topic === T_BCAST || topic === T_MY_UNI) && typeof m.a === 'string') {
      if (!m.f || m.f === selfId) return;
      if (Array.isArray(m.to) && !m.to.includes(selfId)) return;
      if (m.q != null && !markSeen(m.f + ':' + m.q)) return;
      const p = ensurePeer(m.f);
      p.lastSeen = Date.now();
      maybeStartWebRTC(p);
      actions.get(m.a)?.(m.d, m.f);
    }
  }

  // ---- Conexión y reconexión de brokers ----
  let firstReadyResolve = null;
  const firstReadyPromise = new Promise(res => { firstReadyResolve = res; });

  function connectBroker(s) {
    if (closed) return;
    s.ready = false;
    s.rxBuf = new Uint8Array(0);
    let ws;
    try {
      ws = new WebSocket(s.url, ['mqtt']);
    } catch {
      scheduleReconnect(s);
      return;
    }
    ws.binaryType = 'arraybuffer';
    s.ws = ws;

    ws.onopen = () => {
      if (closed || s.ws !== ws) { try { ws.close(); } catch {} return; }
      const cid = `p3d_${selfId.slice(0, 8)}_${s.idx}_${randId(4)}`;
      ws.send(encodeConnect(cid, T_PRES, WILL_PAYLOAD));
    };

    ws.onmessage = ev => {
      if (closed || s.ws !== ws) return;
      const chunk = ev.data instanceof ArrayBuffer ? new Uint8Array(ev.data) : new Uint8Array(0);
      if (!chunk.length) return;
      s.rxBuf = s.rxBuf.length ? concatU8([s.rxBuf, chunk]) : chunk;
      s.rxBuf = parseMqttStream(s.rxBuf, (hdr, body) => {
        const type = hdr >> 4;
        if (type === 2) {
          if (body[1] !== 0) { try { ws.close(); } catch {} return; }
          ws.send(encodeSubscribe(1, [T_PRES, T_BCAST, T_MY_UNI]));
        } else if (type === 9) {
          s.ready = true;
          s.backoff = 1500;
          if (!s.pingIv) {
            s.pingIv = setInterval(() => {
              if (!closed && s.ready && s.ws?.readyState === 1) {
                try { s.ws.send(PKT_PINGREQ); } catch {}
              }
            }, 20000);
          }
          sendPresence();
          if (firstReadyResolve) { const r = firstReadyResolve; firstReadyResolve = null; r(s.idx); }
        } else if (type === 3) {
          const tlen = (body[0] << 8) | body[1];
          const qos = (hdr >> 1) & 3;
          const pOff = 2 + tlen + (qos ? 2 : 0);
          if (pOff > body.length) return;
          const topic = dec.decode(body.subarray(2, 2 + tlen));
          const payload = dec.decode(body.subarray(pOff));
          onMqttPublish(topic, payload);
        }
      });
    };

    const onEnd = () => {
      if (s.ws !== ws) return;
      s.ready = false;
      s.ws = null;
      if (s.pingIv) { clearInterval(s.pingIv); s.pingIv = null; }
      if (!closed) scheduleReconnect(s);
    };
    ws.onclose = onEnd;
    ws.onerror = () => { try { ws.close(); } catch {} };
  }

  function scheduleReconnect(s) {
    if (closed || s.reconnTm) return;
    const wait = s.backoff;
    s.backoff = Math.min(10000, Math.round(s.backoff * 2));
    s.reconnTm = setTimeout(() => { s.reconnTm = null; connectBroker(s); }, wait);
  }

  for (const s of sockets) connectBroker(s);

  const timeoutTm = setTimeout(() => {
    if (firstReadyResolve) { const r = firstReadyResolve; firstReadyResolve = null; r(-1); }
  }, CONNECT_TIMEOUT_MS);

  const firstIdx = await firstReadyPromise;
  clearTimeout(timeoutTm);
  if (firstIdx < 0) {
    leave();
    throw new Error('No se pudo conectar a los servidores de sala (revisá tu conexión)');
  }

  // ---- Envío adaptativo leading-edge de estado ('st') por relay MQTT ----
  function flushStates() {
    if (closed || !pendingSt.size) return;
    lastFlushAt = Date.now();
    const relayPeers = [];
    for (const p of peers.values()) if (!isPeerP2P(p)) relayPeers.push(p);
    const groups = new Map();
    for (const [tid, d] of pendingSt) {
      const p = peers.get(tid);
      if (!p || isPeerP2P(p)) continue;
      const bi = bestSharedBroker(p);
      if (bi < 0) continue;
      const raw = JSON.stringify(d);
      const gk = bi + '|' + raw;
      let grp = groups.get(gk);
      if (!grp) { grp = { bi, d, ids: [] }; groups.set(gk, grp); }
      grp.ids.push(tid);
    }
    pendingSt.clear();

    for (const { bi, d, ids } of groups.values()) {
      const q = ++msgSeq;
      if (ids.length === 1) {
        pubOn(bi, T_UNI + ids[0], JSON.stringify({ a: 'st', f: selfId, q, d }));
      } else {
        const coversAll = relayPeers.length > 0 && ids.length >= relayPeers.length;
        const pktObj = coversAll ? { a: 'st', f: selfId, q, d } : { a: 'st', f: selfId, q, to: ids, d };
        pubOn(bi, T_BCAST, JSON.stringify(pktObj));
      }
    }
  }

  function queueStateRelay(targetId, d, minMs) {
    const prev = pendingSt.get(targetId);
    if (!prev) {
      pendingSt.set(targetId, { ...d });
    } else {
      const merged = { ...d };
      if (!merged.nf && prev.nf) merged.nf = prev.nf;
      if (!merged.lk && prev.lk) merged.lk = prev.lk;
      if (!merged.pk && prev.pk) merged.pk = prev.pk;
      pendingSt.set(targetId, merged);
    }
    const elapsed = Date.now() - lastFlushAt;
    if (elapsed >= minMs) {
      if (flushTm) { clearTimeout(flushTm); flushTm = null; }
      flushStates();
    } else if (!flushTm) {
      flushTm = setTimeout(() => { flushTm = null; flushStates(); }, minMs - elapsed);
    }
  }

  const presIv = setInterval(() => { if (!closed) sendPresence(); }, PRESENCE_MS);
  const pingIv = setInterval(() => { if (!closed) for (const p of peers.values()) pingPeer(p); }, PING_MS);
  const pruneIv = setInterval(() => {
    if (closed) return;
    const now = Date.now();
    for (const [id, p] of [...peers]) {
      if (!isPeerP2P(p) && now - p.lastSeen > PEER_PRUNE_MS) dropPeer(id);
    }
  }, 2000);

  // ---- API compatible + estado P2P y ping real ----
  function sendDc(p, name, payload) {
    if (name === 'st') {
      if (p.dcStOpen && p.dcSt?.readyState === 'open') {
        if (p.dcSt.bufferedAmount > 32768) return true;
        p.dcSt.send(payload);
        return true;
      }
      if (p.dcOpen && p.dc?.readyState === 'open') {
        if (p.dc.bufferedAmount > 32768) return true;
        p.dc.send(payload);
        return true;
      }
    } else {
      if (p.dcOpen && p.dc?.readyState === 'open') { p.dc.send(payload); return true; }
      if (p.dcStOpen && p.dcSt?.readyState === 'open') { p.dcSt.send(payload); return true; }
    }
    return false;
  }

  function makeAction(name) {
    const send = (data, to) => {
      if (closed) return;
      const targets = to == null ? [...peers.keys()] : (Array.isArray(to) ? to : [to]);
      if (!targets.length) return;
      const relayTargets = [];
      let dcPayload = null;
      for (const id of targets) {
        const p = peers.get(id);
        if (p && isPeerP2P(p)) {
          if (dcPayload === null) dcPayload = JSON.stringify({ a: name, d: data });
          try { if (!sendDc(p, name, dcPayload)) relayTargets.push(id); } catch { relayTargets.push(id); }
        } else if (p || to != null) {
          relayTargets.push(id);
        }
      }
      if (!relayTargets.length) return;

      if (name === 'st') {
        let minMs = 100;
        const isVeh = data?.m === 'car' || data?.m === 'heli';
        for (const id of relayTargets) {
          const bi = bestSharedBroker(peers.get(id));
          minMs = Math.min(minMs, relayIntervalMs(bi, isVeh));
        }
        for (const id of relayTargets) queueStateRelay(id, data, minMs);
        return;
      }

      const q = ++msgSeq;
      if (relayTargets.length === 1) {
        const id = relayTargets[0];
        const bi = bestSharedBroker(peers.get(id));
        if (bi >= 0) pubOn(bi, T_UNI + id, JSON.stringify({ a: name, f: selfId, q, d: data }));
      } else {
        const relayPeers = relayTargets.map(id => peers.get(id)).filter(Boolean);
        const coversAll = to == null && relayTargets.length >= [...peers.values()].filter(p => !isPeerP2P(p)).length;
        const pktStr = JSON.stringify(coversAll ? { a: name, f: selfId, q, d: data } : { a: name, f: selfId, q, to: relayTargets, d: data });
        const brokers = coverBrokersFor(relayPeers);
        for (const bi of brokers) pubOn(bi, T_BCAST, pktStr);
      }
    };
    const onComplete = cb => { actions.set(name, cb); };
    const onProgress = () => {};
    return [send, onComplete, onProgress];
  }

  function leave() {
    if (closed) return;
    closed = true;
    if (flushTm) { clearTimeout(flushTm); flushTm = null; }
    clearInterval(presIv);
    clearInterval(pingIv);
    clearInterval(pruneIv);
    pubAllReady(T_PRES, WILL_PAYLOAD);
    for (const id of [...peers.keys()]) {
      const p = peers.get(id);
      if (p?.retryTm) clearTimeout(p.retryTm);
      if (p?.rreqTm) clearTimeout(p.rreqTm);
      if (p) closeRtc(p);
    }
    peers.clear();
    pendingSt.clear();
    for (const s of sockets) {
      if (s.reconnTm) { clearTimeout(s.reconnTm); s.reconnTm = null; }
      if (s.pingIv) { clearInterval(s.pingIv); s.pingIv = null; }
      if (s.ws) {
        try { if (s.ws.readyState === 1) s.ws.send(PKT_DISCONNECT); } catch {}
        try { s.ws.close(); } catch {}
        s.ws = null;
      }
      s.ready = false;
    }
  }

  return {
    selfId,
    isServer: false,
    makeAction,
    onPeerJoin: cb => {
      onJoinCb = cb;
      for (const id of peers.keys()) { try { cb?.(id); } catch {} }
    },
    onPeerLeave: cb => { onLeaveCb = cb; },
    leave,
    isP2P: id => isPeerP2P(peers.get(id)),
    getPing: id => peers.get(id)?.rtt ?? -1,
    readyBrokers: () => readyIndices().length,
  };
}
