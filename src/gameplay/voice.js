// Spatial 3D proximity voice chat over WebRTC audio tracks + automatic G.711 µ-law relay fallback.
// Fixes Unified Plan answerer transceivers, CGNAT/symmetric NAT via room relay ('va'), and Chromium spatial gain.

const ICE_CFG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:stun.services.mozilla.com' },
  ],
  bundlePolicy: 'max-bundle',
};

const FULL_DIST = 5;
const MAX_DIST = 36;
const RELAY_RANGE = MAX_DIST + 8;
const RMS_THRESH = 0.022;
const SPEAK_HOLD_MS = 260;

const VOICE_SR = 8000;
const CHUNK_SAMPLES = 800; // 100 ms @ 8 kHz

// Precompute ITU-T G.711 µ-law decode LUT (256 entries)
const ULAW_DEC = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const mu = ~i & 0xff;
  const sign = mu & 0x80;
  const exp = (mu >> 4) & 0x07;
  const mant = mu & 0x0f;
  let sample = ((mant << 3) + 0x84) << exp;
  sample -= 0x84;
  ULAW_DEC[i] = (sign ? -sample : sample) / 32768;
}

const ULAW_BIAS = 0x84;
const ULAW_CLIP = 32635;
export function encodeUlawSample(x) {
  let pcm = Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
  let sign = 0;
  if (pcm < 0) { sign = 0x80; pcm = -pcm; }
  if (pcm > ULAW_CLIP) pcm = ULAW_CLIP;
  pcm += ULAW_BIAS;
  let exp = 7;
  for (let mask = 0x4000; (pcm & mask) === 0 && exp > 0; exp--, mask >>= 1) {}
  const mant = (pcm >> (exp + 3)) & 0x0f;
  return (~(sign | (exp << 4) | mant)) & 0xff;
}

export function u8ToB64(u8) {
  let bin = '';
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin);
}

export function b64ToU8(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function calcRms(analyser, buf) {
  if (!analyser || !buf) return 0;
  analyser.getByteTimeDomainData(buf);
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    const v = (buf[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / buf.length);
}

export function createVoiceChat({ toast } = {}) {
  let room = null;
  let selfId = null;
  let sendVc = null;
  let sendVa = null;

  let ctx = null;
  let audioBin = null;
  let micStream = null;
  let micTrack = null;
  const micSenderList = new Set();
  let micSource = null;
  let micAnalyser = null;
  let micBuf = null;
  let micProc = null;
  let micSilent = null;
  let micPromise = null;
  let micDenied = false;
  let micToastDone = false;

  // Resampling state for 8 kHz µ-law relay frames
  const relayChunk = new Uint8Array(CHUNK_SAMPLES);
  let relayPos = 0;
  let relayResampPhase = 0;
  let relaySqSum = 0;
  let relayOpenHoldUntil = 0;
  let vaSeq = 0;

  const peers = new Map();
  const mutedPeers = new Set();

  const prefs = {
    enabled: true,
    mode: 'ptt', // 'ptt' | 'open'
    vol: 1,
    masterVol: 0.7,
    muted: false,
  };

  let pttDown = false;
  let selfLastSpeak = 0;
  let selfSpeaking = false;
  let selfLevel = 0;
  let hudKeyLabel = 'K';

  // Compact bottom-left HUD status pill
  let hud = null;
  let hudIcon = null;
  let hudText = null;
  let hudBar = null;
  let lastHudText = '';
  let lastHudState = '';

  function ensureAudioBin() {
    if (audioBin || typeof document === 'undefined') return audioBin;
    audioBin = document.createElement('div');
    audioBin.id = 'vcAudioBin';
    audioBin.style.display = 'none';
    document.body?.appendChild(audioBin);
    return audioBin;
  }

  function ensureHud() {
    if (hud || typeof document === 'undefined') return;
    hud = document.createElement('div');
    hud.id = 'vcHud';
    hud.style.cssText = [
      'position:fixed',
      'left:50%',
      'top:50px',
      'transform:translateX(-50%)',
      'z-index:26',
      'display:none',
      'align-items:center',
      'gap:8px',
      'padding:6px 11px',
      'border-radius:10px',
      'background:rgba(14,18,28,0.72)',
      'backdrop-filter:blur(6px)',
      'border:1px solid rgba(255,255,255,0.14)',
      'color:#eef2ff',
      'font:600 12px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
      'pointer-events:none',
      'user-select:none',
      'box-shadow:0 4px 14px rgba(0,0,0,0.32)',
    ].join(';');

    hudIcon = document.createElement('span');
    hudText = document.createElement('span');
    const barWrap = document.createElement('span');
    barWrap.style.cssText = 'width:34px;height:5px;border-radius:99px;background:rgba(255,255,255,0.15);overflow:hidden;display:inline-block;';
    hudBar = document.createElement('span');
    hudBar.style.cssText = 'display:block;height:100%;width:0%;background:#4ade80;border-radius:99px;transition:width .06s linear;';
    barWrap.appendChild(hudBar);

    hud.append(hudIcon, hudText, barWrap);
    document.body?.appendChild(hud);
  }

  function isTransmitting() {
    if (!room || !prefs.enabled || prefs.muted || !micTrack) return false;
    return prefs.mode === 'open' ? true : pttDown;
  }

  function refreshHud() {
    ensureHud();
    if (!hud) return;
    if (!room) {
      hud.style.display = 'none';
      return;
    }
    hud.style.display = 'flex';
    const transmitting = isTransmitting();
    let icon = '🎙️';
    let text = `${hudKeyLabel}: hablar`;
    let state = 'idle';
    if (!prefs.enabled) {
      icon = '🔇';
      text = 'Voz apagada';
      state = 'off';
    } else if (prefs.muted) {
      icon = '🔇';
      text = 'Voz silenciada';
      state = 'muted';
    } else if (micPromise && (pttDown || prefs.mode === 'open')) {
      icon = '⏳';
      text = 'Permiso de mic...';
      state = 'wait';
    } else if (micDenied && (pttDown || prefs.mode === 'open')) {
      icon = '⚠️';
      text = 'Sin micrófono';
      state = 'err';
    } else if (transmitting) {
      if (selfSpeaking || prefs.mode === 'ptt') {
        icon = '🟢';
        text = 'Hablando';
        state = 'speaking';
      } else {
        icon = '🎙️';
        text = 'Mic abierto';
        state = 'open';
      }
    }
    if (text !== lastHudText || state !== lastHudState) {
      lastHudText = text;
      lastHudState = state;
      hudIcon.textContent = icon;
      hudText.textContent = text;
      hud.style.borderColor = state === 'speaking' ? 'rgba(74,222,128,0.6)' : 'rgba(255,255,255,0.14)';
    }
    const pct = transmitting ? Math.min(100, Math.round(selfLevel * 450)) : 0;
    hudBar.style.width = `${pct}%`;
  }

  function ensureAudioCtx() {
    if (ctx) return ctx;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function unlock() {
    const c = ensureAudioCtx();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    for (const p of peers.values()) {
      if (p.audioEl && p.audioEl.paused && p.remoteStream) {
        p.audioEl.play().catch(() => {});
      }
    }
  }

  function syncMicTrackState() {
    const active = isTransmitting();
    if (micTrack) micTrack.enabled = active;
    if (!active) {
      selfSpeaking = false;
      selfLevel = 0;
      relayPos = 0;
      relaySqSum = 0;
    }
    refreshHud();
  }

  function isRtcSendLive(entry) {
    return !!(entry?.pc && entry.pc.connectionState === 'connected' && entry.remoteReady);
  }

  function isRtcRecvLive(entry) {
    if (!entry?.pc || entry.pc.connectionState !== 'connected' || !entry.gotRemoteTrack) return false;
    const tracks = entry.remoteStream?.getAudioTracks?.();
    if (!tracks || !tracks.length) return false;
    return tracks.some(t => t.readyState === 'live' && !t.muted);
  }

  function ensurePeerAudioNodes(entry) {
    const c = ensureAudioCtx();
    if (!c) return null;
    if (entry.gain) return c;
    try {
      const panner = typeof c.createStereoPanner === 'function' ? c.createStereoPanner() : null;
      const gain = c.createGain();
      gain.gain.value = 0;
      const analyser = c.createAnalyser();
      analyser.fftSize = 128;

      if (panner) panner.connect(gain);
      gain.connect(c.destination);

      entry.panner = panner;
      entry.gain = gain;
      entry.analyser = analyser;
      entry.buf = new Uint8Array(analyser.fftSize);
      return c;
    } catch {
      return null;
    }
  }

  function setupRemoteAudio(entry, stream) {
    entry.remoteStream = stream;
    entry.gotRemoteTrack = !!(stream && stream.getAudioTracks().length);

    if (typeof document !== 'undefined') {
      if (!entry.audioEl) {
        const el = document.createElement('audio');
        el.autoplay = true;
        el.playsInline = true;
        el.muted = true; // Keep DOM <audio> muted so only WebAudio gain/panning outputs audio
        el.srcObject = stream;
        ensureAudioBin()?.appendChild(el);
        el.play().catch(() => {});
        entry.audioEl = el;
      } else {
        entry.audioEl.srcObject = stream;
        entry.audioEl.play().catch(() => {});
      }
    }

    const c = ensurePeerAudioNodes(entry);
    if (!c) return;
    if (entry.src) {
      try { entry.src.disconnect(); } catch {}
      entry.src = null;
    }
    try {
      const src = c.createMediaStreamSource(stream);
      src.connect(entry.panner || entry.gain);
      if (entry.analyser) src.connect(entry.analyser);
      entry.src = src;
    } catch {}
    if (entry.audioEl) entry.audioEl.muted = !!entry.src;
    if (entry.gotRemoteTrack && entry.pc?.connectionState === 'connected') {
      sendVc?.({ t: 'vok' }, entry.id);
    }
  }

  function disposePeer(id) {
    const entry = peers.get(id);
    if (!entry) return;
    peers.delete(id);
    if (entry.sender) micSenderList.delete(entry.sender);
    try { entry.src?.disconnect(); } catch {}
    try { entry.panner?.disconnect(); } catch {}
    try { entry.gain?.disconnect(); } catch {}
    if (entry.audioEl) {
      try {
        entry.audioEl.pause();
        entry.audioEl.srcObject = null;
        entry.audioEl.remove();
      } catch {}
    }
    try { entry.pc?.close(); } catch {}
  }

  function ensurePeerSlot(id) {
    let entry = peers.get(id);
    if (entry) return entry;
    entry = {
      id,
      pc: null,
      sender: null,
      createdAt: 0,
      lastRetryAt: 0,
      pendingIce: [],
      remoteStream: null,
      audioEl: null,
      src: null,
      panner: null,
      gain: null,
      analyser: null,
      buf: null,
      gotRemoteTrack: false,
      remoteReady: false,
      lastSpeak: 0,
      speaking: false,
      inRange: false,
      nearRelay: true,
      makingOffer: false,
      nextPlayAt: 0,
      lastRelayRx: 0,
    };
    peers.set(id, entry);
    return entry;
  }

  function closePeerPc(entry) {
    if (entry.sender) {
      micSenderList.delete(entry.sender);
      entry.sender = null;
    }
    if (entry.src) {
      try { entry.src.disconnect(); } catch {}
      entry.src = null;
    }
    if (entry.pc) {
      try {
        entry.pc.onicecandidate = null;
        entry.pc.ontrack = null;
        entry.pc.onconnectionstatechange = null;
        entry.pc.close();
      } catch {}
      entry.pc = null;
    }
    entry.pendingIce.length = 0;
    entry.gotRemoteTrack = false;
    entry.remoteReady = false;
    entry.makingOffer = false;
  }

  function initPc(entry, addLocalTransceiver) {
    if (typeof RTCPeerConnection === 'undefined') return null;
    closePeerPc(entry);
    const pc = new RTCPeerConnection(ICE_CFG);
    entry.pc = pc;
    entry.createdAt = Date.now();

    if (addLocalTransceiver) {
      try {
        const tr = pc.addTransceiver('audio', { direction: 'sendrecv' });
        entry.sender = tr.sender;
        micSenderList.add(tr.sender);
        if (micTrack) {
          tr.sender.replaceTrack(micTrack).catch(() => {});
        }
      } catch {}
    }

    pc.onicecandidate = ev => {
      if (entry.pc !== pc) return;
      if (ev.candidate && sendVc) {
        sendVc({ t: 'ice', c: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate }, entry.id);
      }
    };

    pc.ontrack = ev => {
      if (entry.pc !== pc) return;
      const stream = ev.streams?.[0] || new MediaStream([ev.track]);
      setupRemoteAudio(entry, stream);
    };

    pc.onconnectionstatechange = () => {
      if (entry.pc !== pc) return;
      const st = pc.connectionState;
      if (st === 'connected') {
        if (entry.gotRemoteTrack) sendVc?.({ t: 'vok' }, entry.id);
      } else if (st === 'failed') {
        closePeerPc(entry);
        entry.lastRetryAt = Date.now();
        if (room && sendVc && prefs.enabled) {
          if (selfId && selfId < entry.id) startOffer(entry.id);
          else sendVc({ t: 'vreq' }, entry.id);
        }
      }
    };

    return pc;
  }

  async function startOffer(id) {
    if (!room || !sendVc || !prefs.enabled) return;
    const entry = ensurePeerSlot(id);
    if (entry.makingOffer) return;
    const pc = initPc(entry, true);
    if (!pc) return;
    entry.makingOffer = true;
    try {
      const offer = await pc.createOffer();
      if (entry.pc !== pc || pc.signalingState !== 'stable') return;
      await pc.setLocalDescription(offer);
      sendVc({ t: 'off', sdp: pc.localDescription.sdp }, id);
    } catch {}
    finally {
      entry.makingOffer = false;
    }
  }

  async function renegotiate(entry) {
    const pc = entry?.pc;
    if (!room || !sendVc || !prefs.enabled || !pc || entry.makingOffer || pc.signalingState !== 'stable') return;
    entry.makingOffer = true;
    try {
      const offer = await pc.createOffer();
      if (entry.pc !== pc || pc.signalingState !== 'stable') return;
      await pc.setLocalDescription(offer);
      sendVc({ t: 'off', sdp: pc.localDescription.sdp }, entry.id);
    } catch {}
    finally {
      entry.makingOffer = false;
    }
  }

  function processMicAudio(ev) {
    if (!room || !isTransmitting() || !sendVa) {
      relayPos = 0;
      relaySqSum = 0;
      return;
    }
    const relayTargets = [];
    for (const [id, entry] of peers) {
      if (mutedPeers.has(id)) continue;
      if (!(entry.inRange || entry.nearRelay)) continue;
      if (isRtcSendLive(entry)) continue;
      relayTargets.push(id);
    }
    if (!relayTargets.length) {
      relayPos = 0;
      relaySqSum = 0;
      return;
    }

    const input = ev.inputBuffer.getChannelData(0);
    const inSr = ctx?.sampleRate || 48000;
    const step = inSr / VOICE_SR;
    const now = performance.now();

    while (relayResampPhase < input.length) {
      const s = input[relayResampPhase | 0];
      relayChunk[relayPos++] = encodeUlawSample(s);
      relaySqSum += s * s;
      relayResampPhase += step;
      if (relayPos >= CHUNK_SAMPLES) {
        const rms = Math.sqrt(relaySqSum / CHUNK_SAMPLES);
        let allow = prefs.mode === 'ptt';
        if (!allow) {
          if (rms > RMS_THRESH * 0.55) relayOpenHoldUntil = now + 420;
          allow = now <= relayOpenHoldUntil;
        }
        if (allow) {
          sendVa({ q: ++vaSeq, sr: VOICE_SR, d: u8ToB64(relayChunk) }, relayTargets);
        }
        relayPos = 0;
        relaySqSum = 0;
      }
    }
    relayResampPhase -= input.length;
  }

  async function ensureMic() {
    if (micTrack) return micTrack;
    if (micDenied) return null;
    if (micPromise) return micPromise;
    if (!navigator?.mediaDevices?.getUserMedia) {
      micDenied = true;
      toast?.('El micrófono requiere HTTPS o localhost');
      refreshHud();
      return null;
    }
    refreshHud();
    micPromise = navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    }).then(async stream => {
      micPromise = null;
      micStream = stream;
      micTrack = stream.getAudioTracks()[0] || null;
      if (!micTrack) return null;
      micTrack.enabled = isTransmitting();
      const c = ensureAudioCtx();
      if (c) {
        if (c.state === 'suspended') c.resume().catch(() => {});
        if (!micSource) {
          try {
            micSource = c.createMediaStreamSource(stream);
            micAnalyser = c.createAnalyser();
            micAnalyser.fftSize = 128;
            micBuf = new Uint8Array(micAnalyser.fftSize);
            micSource.connect(micAnalyser);

            if (typeof c.createScriptProcessor === 'function') {
              micProc = c.createScriptProcessor(2048, 1, 1);
              micSilent = c.createGain();
              micSilent.gain.value = 0;
              micProc.onaudioprocess = processMicAudio;
              micSource.connect(micProc);
              micProc.connect(micSilent);
              micSilent.connect(c.destination);
            }
          } catch {}
        }
      }
      for (const sender of micSenderList) {
        sender.replaceTrack(micTrack).catch(() => {});
      }
      for (const entry of peers.values()) {
        const pc = entry.pc;
        if (!pc) continue;
        const tr = pc.getTransceivers?.().find(t => t.sender === entry.sender);
        if (tr && pc.connectionState === 'connected' && tr.currentDirection !== 'sendrecv' && tr.currentDirection !== 'sendonly') {
          try { tr.direction = 'sendrecv'; } catch {}
          renegotiate(entry);
        }
      }
      syncMicTrackState();
      if (!micToastDone) {
        micToastDone = true;
        toast?.(prefs.mode === 'open'
          ? '🎙️ Micrófono activado (mic abierto)'
          : `🎙️ Micrófono activado — mantené ${hudKeyLabel} para hablar`);
      }
      return micTrack;
    }).catch(err => {
      micPromise = null;
      micDenied = true;
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        toast?.('Permiso de micrófono denegado');
      } else if (name === 'NotFoundError') {
        toast?.('No se encontró micrófono');
      } else {
        toast?.('No se pudo activar el micrófono');
      }
      refreshHud();
      return null;
    });
    return micPromise;
  }

  function handleRelayAudio(data, fromId) {
    if (!room || !prefs.enabled || prefs.muted || !fromId || fromId === selfId) return;
    if (mutedPeers.has(fromId) || !data || typeof data.d !== 'string') return;
    const entry = ensurePeerSlot(fromId);
    if (isRtcRecvLive(entry)) return;

    let bytes;
    try {
      bytes = b64ToU8(data.d);
    } catch {
      return;
    }
    const len = bytes.length;
    if (!len || len > 4096) return;

    const c = ensurePeerAudioNodes(entry);
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});

    const sr = (typeof data.sr === 'number' && data.sr >= 4000 && data.sr <= 48000) ? data.sr : VOICE_SR;
    const buf = c.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    let sq = 0;
    for (let i = 0; i < len; i++) {
      const s = ULAW_DEC[bytes[i]];
      ch[i] = s;
      sq += s * s;
    }
    const rms = Math.sqrt(sq / len);
    const nowMs = performance.now();
    entry.lastRelayRx = nowMs;
    if (entry.inRange) {
      if (rms > RMS_THRESH * 0.75) {
        entry.lastSpeak = nowMs;
        entry.speaking = true;
      } else if (nowMs - entry.lastSpeak > SPEAK_HOLD_MS) {
        entry.speaking = false;
      }
    }

    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(entry.panner || entry.gain);

    const tNow = c.currentTime;
    if (!entry.nextPlayAt || entry.nextPlayAt < tNow || entry.nextPlayAt - tNow > 0.30) {
      entry.nextPlayAt = tNow + 0.045;
    }
    src.start(entry.nextPlayAt);
    entry.nextPlayAt += len / sr;
  }

  async function handleSignal(data, fromId) {
    if (!room || !data || !fromId || fromId === selfId || !prefs.enabled) return;
    const t = data.t;
    const entry = ensurePeerSlot(fromId);

    if (t === 'vok') {
      entry.remoteReady = true;
      return;
    }

    if (t === 'vreq') {
      if (selfId < fromId) {
        const pc = entry.pc;
        const stale = pc && pc.connectionState === 'new' && Date.now() - entry.createdAt > 4000;
        if (!pc || pc.connectionState === 'failed' || pc.connectionState === 'closed' || stale) {
          startOffer(fromId);
        }
      }
      return;
    }

    if (t === 'off' && data.sdp) {
      try {
        const pc = (!entry.pc || entry.pc.connectionState === 'failed' || entry.pc.connectionState === 'closed') ? initPc(entry, false) : entry.pc;
        if (!pc) return;
        const collision = entry.makingOffer || pc.signalingState !== 'stable';
        const polite = !(selfId && selfId < fromId);
        if (collision && !polite) return;

        await pc.setRemoteDescription({ type: 'offer', sdp: data.sdp });
        if (entry.pc !== pc) return;

        // Bind to the transceiver created by remote offer so Answerer's track is properly negotiated
        let tr = pc.getTransceivers?.().find(x => x.receiver?.track?.kind === 'audio' || x.sender?.track?.kind === 'audio');
        if (!tr) tr = pc.addTransceiver('audio', { direction: 'sendrecv' });
        try { tr.direction = 'sendrecv'; } catch {}
        if (entry.sender && entry.sender !== tr.sender) micSenderList.delete(entry.sender);
        entry.sender = tr.sender;
        micSenderList.add(tr.sender);
        if (micTrack) {
          try { await tr.sender.replaceTrack(micTrack); } catch {}
        }

        for (const c of entry.pendingIce) {
          await pc.addIceCandidate(c).catch(() => {});
        }
        entry.pendingIce.length = 0;

        const ans = await pc.createAnswer();
        if (entry.pc !== pc) return;
        await pc.setLocalDescription(ans);
        sendVc?.({ t: 'ans', sdp: pc.localDescription.sdp }, fromId);
      } catch {}
    } else if (t === 'ans' && data.sdp) {
      const pc = entry.pc;
      if (!pc) return;
      try {
        if (pc.signalingState !== 'have-local-offer') return;
        await pc.setRemoteDescription({ type: 'answer', sdp: data.sdp });
        for (const c of entry.pendingIce) {
          await pc.addIceCandidate(c).catch(() => {});
        }
        entry.pendingIce.length = 0;
      } catch {}
    } else if (t === 'ice' && data.c) {
      const pc = entry.pc;
      if (pc && pc.remoteDescription) {
        pc.addIceCandidate(data.c).catch(() => {});
      } else {
        entry.pendingIce.push(data.c);
      }
    }
  }

  function attachRoom(r, id) {
    detachRoom();
    room = r;
    selfId = id;
    if (!room) return;
    const [vcSend, onVc] = room.makeAction('vc');
    sendVc = vcSend;
    onVc((data, peerId) => handleSignal(data, peerId));

    const [vaSend, onVa] = room.makeAction('va');
    sendVa = vaSend;
    onVa((data, peerId) => handleRelayAudio(data, peerId));

    if (prefs.enabled && prefs.mode === 'open') {
      ensureMic();
    }
    refreshHud();
  }

  function detachRoom() {
    for (const id of [...peers.keys()]) disposePeer(id);
    micSenderList.clear();
    room = null;
    selfId = null;
    sendVc = null;
    sendVa = null;
    pttDown = false;
    syncMicTrackState();
    refreshHud();
  }

  function connectPeer(id) {
    if (!room || !id || id === selfId || !prefs.enabled) return;
    const entry = ensurePeerSlot(id);
    if (entry.pc && entry.pc.connectionState !== 'failed' && entry.pc.connectionState !== 'closed') return;
    if (selfId < id) {
      startOffer(id);
    } else {
      sendVc?.({ t: 'vreq' }, id);
    }
  }

  function onPeerJoin(id) {
    connectPeer(id);
  }

  function onPeerLeave(id) {
    disposePeer(id);
  }

  function setPrefs(next = {}) {
    const prevEnabled = prefs.enabled;
    if (next.enabled !== undefined) prefs.enabled = !!next.enabled;
    if (next.mode === 'open' || next.mode === 'ptt') prefs.mode = next.mode;
    if (typeof next.vol === 'number' && !Number.isNaN(next.vol)) prefs.vol = Math.max(0, Math.min(2, next.vol));
    if (typeof next.masterVol === 'number' && !Number.isNaN(next.masterVol)) prefs.masterVol = Math.max(0, Math.min(1, next.masterVol));
    if (next.muted !== undefined) prefs.muted = !!next.muted;
    if (typeof next.keyLabel === 'string' && next.keyLabel) hudKeyLabel = next.keyLabel;

    if (!prefs.enabled) {
      pttDown = false;
      for (const id of [...peers.keys()]) disposePeer(id);
    } else {
      if (room && !prevEnabled) {
        for (const id of peers.keys()) connectPeer(id);
      }
      if (room && prefs.mode === 'open') {
        ensureMic();
      }
    }
    syncMicTrackState();
  }

  function setPtt(down) {
    const next = !!down;
    if (pttDown === next) return;
    pttDown = next;
    unlock();
    if (next && room && prefs.enabled && !prefs.muted) {
      if (micDenied) micDenied = false;
      ensureMic();
    }
    syncMicTrackState();
  }

  function togglePeerMute(id) {
    if (mutedPeers.has(id)) mutedPeers.delete(id);
    else mutedPeers.add(id);
    return mutedPeers.has(id);
  }

  function isPeerMuted(id) {
    return mutedPeers.has(id);
  }

  function isSpeaking(id) {
    if (!id || id === selfId) return selfSpeaking;
    return !!peers.get(id)?.speaking;
  }

  function update(dt, state = {}) {
    if (!room) return;
    const now = performance.now();
    const nowWall = Date.now();

    // Local mic RMS level
    if (micAnalyser && isTransmitting()) {
      const rms = calcRms(micAnalyser, micBuf);
      selfLevel = rms;
      if (rms > RMS_THRESH) {
        selfLastSpeak = now;
        selfSpeaking = true;
      } else if (now - selfLastSpeak > SPEAK_HOLD_MS) {
        selfSpeaking = false;
      }
    } else {
      selfLevel = 0;
      selfSpeaking = false;
    }

    const peerList = state.peers || [];
    const byId = new Map();
    for (const rp of peerList) {
      if (!rp || !rp.id || rp.id === selfId) continue;
      byId.set(rp.id, rp);
      if (prefs.enabled) connectPeer(rp.id);
    }

    const yaw = state.yaw || 0;
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    for (const [id, entry] of peers) {
      // Retry stalled WebRTC handshakes silently every 20 s (relay stays active meanwhile)
      if (prefs.enabled && (!entry.pc || (entry.pc.connectionState !== 'connected' && nowWall - entry.createdAt > 7000)) && nowWall - entry.lastRetryAt > 20000) {
        entry.lastRetryAt = nowWall;
        if (!entry.pc || entry.pc.connectionState === 'failed' || entry.pc.connectionState === 'closed' || entry.pc.connectionState === 'new') {
          if (selfId < id) startOffer(id);
          else sendVc?.({ t: 'vreq' }, id);
        }
      }

      const rp = byId.get(id);
      let d = 999;
      let pan = 0;
      if (rp && state.pos) {
        const dx = rp.x - state.pos.x;
        const dy = (rp.y || 0) - (state.pos.y || 0);
        const dz = rp.z - state.pos.z;
        const sameVeh = !!(state.myVeh && rp.veh && rp.veh === state.myVeh);
        if (sameVeh) {
          d = 1.5;
          pan = 0;
        } else {
          const horiz = Math.hypot(dx, dz);
          d = Math.hypot(dx, dy, dz);
          pan = Math.max(-0.88, Math.min(0.88, (dx * rightX + dz * rightZ) / Math.max(1.5, horiz)));
        }
      }

      entry.inRange = d < MAX_DIST;
      entry.nearRelay = d < RELAY_RANGE;

      if (entry.panner && ctx) {
        try {
          if (typeof entry.panner.pan?.setTargetAtTime === 'function') {
            entry.panner.pan.setTargetAtTime(pan, ctx.currentTime, 0.04);
          } else if (entry.panner.pan) {
            entry.panner.pan.value = pan;
          }
        } catch {}
      }

      let targetGain = 0;
      if (prefs.enabled && !prefs.muted && !mutedPeers.has(id) && rp) {
        if (d <= FULL_DIST) targetGain = 1;
        else if (d >= MAX_DIST) targetGain = 0;
        else targetGain = Math.pow(1 - (d - FULL_DIST) / (MAX_DIST - FULL_DIST), 1.25);
        targetGain *= Math.min(2.2, prefs.vol * prefs.masterVol * 1.15);
      }

      if (entry.gain && ctx) {
        try {
          entry.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.04);
        } catch {
          entry.gain.gain.value = targetGain;
        }
      }

      const rtcRecv = isRtcRecvLive(entry);
      if (rtcRecv && entry.analyser && prefs.enabled && !prefs.muted && !mutedPeers.has(id) && entry.inRange) {
        const rms = calcRms(entry.analyser, entry.buf);
        if (rms > RMS_THRESH) {
          entry.lastSpeak = now;
          entry.speaking = true;
        } else if (now - entry.lastSpeak > SPEAK_HOLD_MS) {
          entry.speaking = false;
        }
      } else if (now - (entry.lastRelayRx || 0) > SPEAK_HOLD_MS || !entry.inRange || !prefs.enabled || prefs.muted || mutedPeers.has(id)) {
        entry.speaking = false;
      }
    }

    refreshHud();
  }

  return {
    attachRoom,
    detachRoom,
    onPeerJoin,
    onPeerLeave,
    setPrefs,
    setPtt,
    togglePeerMute,
    isPeerMuted,
    isSpeaking,
    isSelfSpeaking: () => selfSpeaking,
    isEnabled: () => prefs.enabled,
    isTalking: () => isTransmitting(),
    getMode: () => prefs.mode,
    unlock,
    update,
  };
}
