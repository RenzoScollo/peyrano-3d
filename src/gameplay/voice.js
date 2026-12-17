// Spatial 3D proximity voice chat over WebRTC audio tracks + Web Audio HRTF PannerNode.
// Signals via room.makeAction('vc') without altering transport modules.

const ICE_CFG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
  ],
};

const REF_DIST = 4;
const FULL_DIST = 5;
const MAX_DIST = 36;
const RMS_THRESH = 0.022;
const SPEAK_HOLD_MS = 250;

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

function setAudioParam(param, value, fallbackFn, x, y, z) {
  if (param && typeof param.value === 'number') param.value = value;
  else if (typeof fallbackFn === 'function') fallbackFn(x, y, z);
}

export function createVoiceChat({ toast } = {}) {
  let room = null;
  let selfId = null;
  let sendVc = null;

  let ctx = null;
  let micStream = null;
  let micTrack = null;
  let micSenderList = new Set();
  let micSource = null;
  let micAnalyser = null;
  let micBuf = null;
  let micPromise = null;
  let micDenied = false;

  const peers = new Map(); // id -> { pc, pendingIce, remoteStream, audioEl, src, panner, gain, analyser, buf, lastSpeak, speaking, inRange, makingOffer }
  const mutedPeers = new Set();

  let prefs = {
    enabled: true,
    mode: 'ptt', // 'ptt' | 'open'
    vol: 1,
    masterVol: 0.7,
    muted: false, // global mute / sound mute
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

  function ensureHud() {
    if (hud || typeof document === 'undefined') return;
    hud = document.createElement('div');
    hud.id = 'vcHud';
    hud.style.cssText = [
      'position:fixed',
      'left:14px',
      'bottom:14px',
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
    } else if (micDenied && (pttDown || prefs.mode === 'open')) {
      icon = '⚠️';
      text = 'Sin micrófono';
      state = 'err';
    } else if (transmitting) {
      if (selfSpeaking) {
        icon = '🟢';
        text = 'Hablando';
        state = 'speaking';
      } else if (prefs.mode === 'open') {
        icon = '🎙️';
        text = 'Mic abierto';
        state = 'open';
      } else {
        icon = '🟢';
        text = 'Hablando';
        state = 'speaking';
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

  function isTransmitting() {
    if (!room || !prefs.enabled || prefs.muted || !micTrack) return false;
    return prefs.mode === 'open' ? true : pttDown;
  }

  function syncMicTrackState() {
    const active = isTransmitting();
    if (micTrack) micTrack.enabled = active;
    if (!active) {
      selfSpeaking = false;
      selfLevel = 0;
    }
    refreshHud();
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
    micPromise = navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    }).then(stream => {
      micPromise = null;
      micStream = stream;
      micTrack = stream.getAudioTracks()[0] || null;
      if (!micTrack) return null;
      micTrack.enabled = isTransmitting();
      const c = ensureAudioCtx();
      if (c && !micSource) {
        try {
          micSource = c.createMediaStreamSource(stream);
          micAnalyser = c.createAnalyser();
          micAnalyser.fftSize = 128;
          micBuf = new Uint8Array(micAnalyser.fftSize);
          micSource.connect(micAnalyser); // Never connect to ctx.destination (no self-echo)
        } catch {}
      }
      for (const sender of micSenderList) {
        sender.replaceTrack(micTrack).catch(() => {});
      }
      syncMicTrackState();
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

  function setupRemoteAudio(entry, stream) {
    entry.remoteStream = stream;
    if (!entry.audioEl && typeof document !== 'undefined') {
      const el = document.createElement('audio');
      el.autoplay = true;
      el.playsInline = true;
      el.muted = true; // Chromium needs active <audio> playback to pump WebAudio stream frames; keep muted so only PannerNode plays
      el.srcObject = stream;
      el.play().catch(() => {});
      entry.audioEl = el;
    } else if (entry.audioEl) {
      entry.audioEl.srcObject = stream;
      entry.audioEl.play().catch(() => {});
    }

    const c = ensureAudioCtx();
    if (!c) return;
    if (entry.src) {
      try { entry.src.disconnect(); } catch {}
    }
    try {
      const src = c.createMediaStreamSource(stream);
      const panner = c.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'linear';
      panner.refDistance = REF_DIST;
      panner.maxDistance = MAX_DIST;
      panner.rolloffFactor = 1;

      const gain = c.createGain();
      gain.gain.value = 0;

      const analyser = c.createAnalyser();
      analyser.fftSize = 128;

      src.connect(panner);
      panner.connect(gain);
      gain.connect(c.destination);
      src.connect(analyser);

      entry.src = src;
      entry.panner = panner;
      entry.gain = gain;
      entry.analyser = analyser;
      entry.buf = new Uint8Array(analyser.fftSize);
    } catch {}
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
      } catch {}
    }
    try { entry.pc?.close(); } catch {}
  }

  function createPeerEntry(id) {
    if (peers.has(id)) return peers.get(id);
    if (typeof RTCPeerConnection === 'undefined') return null;

    const pc = new RTCPeerConnection(ICE_CFG);
    const entry = {
      id,
      pc,
      sender: null,
      pendingIce: [],
      remoteStream: null,
      audioEl: null,
      src: null,
      panner: null,
      gain: null,
      analyser: null,
      buf: null,
      lastSpeak: 0,
      speaking: false,
      inRange: false,
      makingOffer: false,
    };
    peers.set(id, entry);

    // Pre-allocate sendrecv audio transceiver so attaching micTrack later requires no SDP renegotiation
    try {
      const tr = pc.addTransceiver('audio', { direction: 'sendrecv' });
      entry.sender = tr.sender;
      micSenderList.add(tr.sender);
      if (micTrack) {
        tr.sender.replaceTrack(micTrack).catch(() => {});
      }
    } catch {}

    pc.onicecandidate = ev => {
      if (ev.candidate && sendVc) {
        sendVc({ t: 'ice', c: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate }, id);
      }
    };

    pc.ontrack = ev => {
      const stream = ev.streams?.[0] || new MediaStream([ev.track]);
      setupRemoteAudio(entry, stream);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') {
        disposePeer(id);
        if (room && sendVc && selfId && selfId < id) {
          startOffer(id);
        } else if (room && sendVc) {
          sendVc({ t: 'vreq' }, id);
        }
      }
    };

    return entry;
  }

  async function startOffer(id) {
    if (!room || !sendVc || !prefs.enabled) return;
    const entry = createPeerEntry(id);
    if (!entry || entry.makingOffer) return;
    entry.makingOffer = true;
    try {
      const offer = await entry.pc.createOffer();
      if (entry.pc.signalingState !== 'stable') return;
      await entry.pc.setLocalDescription(offer);
      sendVc({ t: 'off', sdp: entry.pc.localDescription.sdp }, id);
    } catch {}
    finally {
      entry.makingOffer = false;
    }
  }

  async function handleSignal(data, fromId) {
    if (!room || !data || !fromId || fromId === selfId || !prefs.enabled) return;
    const t = data.t;
    if (t === 'vreq') {
      if (selfId < fromId) {
        const existing = peers.get(fromId);
        if (!existing || existing.pc.connectionState === 'failed' || existing.pc.connectionState === 'closed') {
          if (existing) disposePeer(fromId);
          startOffer(fromId);
        }
      }
      return;
    }

    const entry = createPeerEntry(fromId);
    if (!entry) return;
    const pc = entry.pc;

    if (t === 'off' && data.sdp) {
      try {
        const collision = entry.makingOffer || pc.signalingState !== 'stable';
        const polite = !(selfId && selfId < fromId);
        if (collision && !polite) return;
        await pc.setRemoteDescription({ type: 'offer', sdp: data.sdp });
        if (micTrack && entry.sender) {
          entry.sender.replaceTrack(micTrack).catch(() => {});
        }
        for (const c of entry.pendingIce) {
          await pc.addIceCandidate(c).catch(() => {});
        }
        entry.pendingIce.length = 0;
        const ans = await pc.createAnswer();
        await pc.setLocalDescription(ans);
        sendVc?.({ t: 'ans', sdp: pc.localDescription.sdp }, fromId);
      } catch {}
    } else if (t === 'ans' && data.sdp) {
      try {
        if (pc.signalingState !== 'have-local-offer') return;
        await pc.setRemoteDescription({ type: 'answer', sdp: data.sdp });
        for (const c of entry.pendingIce) {
          await pc.addIceCandidate(c).catch(() => {});
        }
        entry.pendingIce.length = 0;
      } catch {}
    } else if (t === 'ice' && data.c) {
      if (pc.remoteDescription) {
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
    pttDown = false;
    syncMicTrackState();
    refreshHud();
  }

  function onPeerJoin(id) {
    if (!room || !id || id === selfId || !prefs.enabled) return;
    if (peers.has(id)) return;
    if (selfId < id) {
      startOffer(id);
    } else {
      sendVc?.({ t: 'vreq' }, id);
    }
  }

  function onPeerLeave(id) {
    disposePeer(id);
  }

  function setPrefs(next = {}) {
    if (next.enabled !== undefined) prefs.enabled = !!next.enabled;
    if (next.mode === 'open' || next.mode === 'ptt') prefs.mode = next.mode;
    if (typeof next.vol === 'number' && !Number.isNaN(next.vol)) prefs.vol = Math.max(0, Math.min(2, next.vol));
    if (typeof next.masterVol === 'number' && !Number.isNaN(next.masterVol)) prefs.masterVol = Math.max(0, Math.min(1, next.masterVol));
    if (next.muted !== undefined) prefs.muted = !!next.muted;
    if (typeof next.keyLabel === 'string' && next.keyLabel) hudKeyLabel = next.keyLabel;

    if (!prefs.enabled) {
      pttDown = false;
      for (const id of [...peers.keys()]) disposePeer(id);
    } else if (room && prefs.mode === 'open') {
      ensureMic();
    }
    syncMicTrackState();
  }

  function setPtt(down) {
    const next = !!down;
    if (pttDown === next) return;
    pttDown = next;
    unlock();
    if (next && room && prefs.enabled && !prefs.muted) {
      if (micDenied) {
        micDenied = false; // Allow retry when user explicitly presses PTT
      }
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

    // Update listener orientation & position
    if (ctx && state.pos) {
      const l = ctx.listener;
      const lx = state.pos.x;
      const ly = (state.pos.y || 0) + 1.6;
      const lz = state.pos.z;
      const yaw = state.yaw || 0;
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      try {
        if (l.positionX) {
          l.positionX.value = lx;
          l.positionY.value = ly;
          l.positionZ.value = lz;
          l.forwardX.value = fx;
          l.forwardY.value = 0;
          l.forwardZ.value = fz;
          l.upX.value = 0;
          l.upY.value = 1;
          l.upZ.value = 0;
        } else if (l.setPosition) {
          l.setPosition(lx, ly, lz);
          l.setOrientation?.(fx, 0, fz, 0, 1, 0);
        }
      } catch {}
    }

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

    // Remote peers spatial update + attenuation + RMS speaking check
    const peerList = state.peers || [];
    const byId = new Map();
    for (const rp of peerList) {
      if (rp && rp.id) byId.set(rp.id, rp);
    }

    for (const [id, entry] of peers) {
      const rp = byId.get(id);
      let d = 999;
      if (rp && state.pos) {
        const px = rp.x;
        const py = (rp.y || 0) + 1.5;
        const pz = rp.z;
        if (entry.panner) {
          try {
            if (entry.panner.positionX) {
              entry.panner.positionX.value = px;
              entry.panner.positionY.value = py;
              entry.panner.positionZ.value = pz;
            } else {
              entry.panner.setPosition?.(px, py, pz);
            }
          } catch {}
        }
        if (state.myVeh && rp.veh && rp.veh === state.myVeh) {
          d = 1.5;
        } else {
          d = Math.hypot(px - state.pos.x, (rp.y || 0) - (state.pos.y || 0), pz - state.pos.z);
        }
      }

      entry.inRange = d < MAX_DIST;

      let targetGain = 0;
      if (prefs.enabled && !prefs.muted && !mutedPeers.has(id) && rp) {
        if (d <= FULL_DIST) targetGain = 1;
        else if (d >= MAX_DIST) targetGain = 0;
        else targetGain = Math.pow(1 - (d - FULL_DIST) / (MAX_DIST - FULL_DIST), 1.35);
        targetGain *= prefs.vol * prefs.masterVol;
      }

      if (entry.gain && ctx) {
        try {
          entry.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.05);
        } catch {
          entry.gain.gain.value = targetGain;
        }
      }

      if (entry.analyser && prefs.enabled && !prefs.muted && !mutedPeers.has(id) && entry.inRange) {
        const rms = calcRms(entry.analyser, entry.buf);
        if (rms > RMS_THRESH) {
          entry.lastSpeak = now;
          entry.speaking = true;
        } else if (now - entry.lastSpeak > SPEAK_HOLD_MS) {
          entry.speaking = false;
        }
      } else {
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
