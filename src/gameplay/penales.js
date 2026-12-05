// Penales en las canchas del pueblo (Club Rivadavia y Polideportivo): 1 contra 1, 2 contra 2 (o 3, 4...) o vos solo contra la compu.
// Círculo verde en el área → E para empezar con todos los que estén parados adentro. Se patea alternado, 5 por equipo y después muerte súbita.
// Pateador: A / D y W / S apuntan, mantener Espacio carga la fuerza y al soltar patea (muy fuerte = se va por arriba).
// Arquero: A / D se mueve sobre la línea, Espacio + A / D se tira a ese lado (Espacio solo: salta al medio). Q abandona.
// Red: el que empieza (anfitrión) reparte los turnos; el arquero (o el anfitrión si ataja la compu) decide si fue gol.
// Todo se simula en coordenadas de la cancha: s = de costado (a la derecha del arquero), y = altura, d = metros hacia la cancha desde la línea del arco.

const ARCO_MEDIO = 3.66, ARCO_ALTO = 2.44, R_PELOTA = .11, PUNTO = 11, G = 9.8;
const RONDAS = 5, MAX_PATADAS = 30;
const T_PREP = 2.0, T_RES = 2.6, T_LIMITE = 12;

export function createPenales(env) {
  const { THREE, scene, lam, mp, api } = env;

  // ---------- canchas ----------
  const mkField = (name, gx, gz, fx, fz) => {
    const l = Math.hypot(fx, fz); fx /= l; fz /= l;
    return { name, gx, gz, fx, fz, rx: -fz, rz: fx, busy: '', y0: 0 };
  };
  const FIELDS = [
    mkField('Cancha del Club Rivadavia', 110.5, 108.5, 1, 0),
    mkField('Cancha del Polideportivo', -290 + 32 * Math.cos(.26), 455 - 32 * Math.sin(.26), -Math.cos(.26), Math.sin(.26)),
  ];
  const W = (f, s, y, d) => [f.gx + f.fx * d + f.rx * s, y + f.y0, f.gz + f.fz * d + f.rz * s];
  const CIRC_D = 17, CIRC_R = 3.2;
  for (const f of FIELDS){ f.y0 = 0; const p = W(f, 0, 0, PUNTO); f.y0 = api.groundY(p[0], p[2]) || .05; }

  // ---------- 3D: círculo de inscripción, pelota, mira y arquero de la compu ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
  function label(txt){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = 'rgba(12,18,26,.82)'; x.beginPath(); x.roundRect(8, 14, 496, 100, 30); x.fill();
    x.strokeStyle = '#3fd16a'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 42px system-ui, Segoe UI, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(4.6, 1.15, 1); return sp;
  }
  for (const f of FIELDS){
    const [cx, cy, cz] = W(f, 0, 0, CIRC_D), g = new THREE.Group(); g.position.set(cx, cy + .07, cz);
    const col = new THREE.Color('#3fd16a');
    g.add(new THREE.Mesh(new THREE.RingGeometry(CIRC_R - .3, CIRC_R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
    g.add(new THREE.Mesh(new THREE.CircleGeometry(CIRC_R - .3, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, depthWrite: false })));
    const colm = new THREE.Mesh(new THREE.CylinderGeometry(CIRC_R, CIRC_R, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, map: glowTex, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    colm.position.y = 1.2; g.add(colm);
    const lab = label('⚽ PENALES'); lab.position.y = 3.6; g.add(lab);
    scene.add(g); f.circleG = g; f.cx = cx; f.cz = cz;
  }
  // pelota con gajos blancos y negros
  const ballTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#1b1b1b';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++){ const px = i * 22 + (j % 2) * 11 + 4, py = j * 22 + 10; x.beginPath(); for (let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; x.lineTo(px + Math.cos(a) * 5, py + Math.sin(a) * 5); } x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ballM = new THREE.Mesh(new THREE.SphereGeometry(R_PELOTA, 16, 12), lam({ map: ballTex }));
  ballM.castShadow = true; ballM.visible = false; scene.add(ballM);
  // mira del pateador sobre el arco
  const aimM = new THREE.Mesh(new THREE.RingGeometry(.16, .24, 24), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: .9, depthTest: false, side: THREE.DoubleSide }));
  aimM.renderOrder = 12; aimM.visible = false; scene.add(aimM);
  // muñeco del arquero / pateador de la compu
  function makeBot(){
    const g = new THREE.Group(), M = c => lam({ color: c });
    const skin = M(0xc99a72), shirt = M(0xf08a1c), pants = M(0x1e1e1e), hair = M(0x161210);
    const part = (w, h, d, m, x, y, z, p = g) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; p.add(me); return me; };
    part(.5, .62, .28, shirt, 0, 1.12, 0); part(.48, .12, .27, pants, 0, .82, 0); part(.3, .32, .3, skin, 0, 1.63, 0); part(.324, .1, .33, hair, 0, 1.825, -.005);
    const limb = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); return p; };
    const legL = limb(-.13, .8), legR = limb(.13, .8);
    for (const L of [legL, legR]){ part(.21, .7, .23, pants, 0, -.35, 0, L); part(.22, .1, .32, M(0x1f1f1f), 0, -.75, .04, L); }
    const armL = limb(-.33, 1.4), armR = limb(.33, 1.4);
    for (const A of [armL, armR]){ part(.14, .55, .17, shirt, 0, -.27, 0, A); part(.13, .14, .14, M(0xeeeeee), 0, -.62, 0, A); }
    g.scale.setScalar(.96); g.visible = false; scene.add(g);
    return { g, legL, legR, armL, armR };
  }
  const BOT = makeBot();

  // ---------- DOM ----------
  const css = document.createElement('style');
  css.textContent = `
  #penHud{position:fixed;left:50%;top:14px;transform:translateX(-50%);display:none;z-index:25;pointer-events:none;background:rgba(12,18,26,.85);color:#fff;border-radius:12px;padding:8px 16px;text-align:center;border:1px solid rgba(255,255,255,.18);min-width:330px}
  #penHud .ph-t{font-size:11px;letter-spacing:.8px;opacity:.7}
  #penHud .ph-row{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:4px}
  #penHud .ph-team{font-weight:800;font-size:13px;min-width:110px}
  #penHud .ph-sc{font-size:30px;font-weight:900;font-variant-numeric:tabular-nums}
  #penHud .ph-dots{font-size:13px;letter-spacing:2px;margin-top:2px}
  #penHud .ph-role{margin-top:6px;font-size:13px;font-weight:700;color:#ffe14a}
  #penBig{position:fixed;left:50%;top:24%;transform:translate(-50%,-50%);font-size:58px;font-weight:900;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.7),0 0 3px #000;z-index:31;pointer-events:none;display:none;text-align:center}
  #penBig small{display:block;font-size:22px;font-weight:700}
  #penPow{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);width:260px;height:16px;background:rgba(12,18,26,.8);border-radius:8px;border:1px solid rgba(255,255,255,.3);display:none;z-index:25;pointer-events:none;overflow:hidden}
  #penPow u{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fd16a 0%,#f2c21b 70%,#e0453a 100%)}
  #penPow i{position:absolute;left:80%;top:0;bottom:0;width:2px;background:#fff}
  body.nohud #penHud,body.nohud #penPow{display:none !important}`;
  document.head.appendChild(css);
  const mk = id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const hudEl = mk('penHud'), bigEl = mk('penBig'), powEl = mk('penPow');
  powEl.innerHTML = '<u></u><i></i>'; const powBar = powEl.querySelector('u');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let bigT = 0;
  function big(txt, sub = '', t = 1.8){ bigEl.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : ''); bigEl.style.display = 'block'; bigT = t; }

  // ---------- estado ----------
  const selfId = () => (mp.connected && mp.selfId) || 'yo';
  const TEAM_NAMES = ['Rojo', 'Azul'], TEAM_COLS = ['#e0453a', '#3d8bfd'];
  let M = null;   // partido en el que estoy jugando (o mirando)
  let ball = null; // { f, s, y, d, vs, vy, vd, t, touched, post, done, crossedIn }
  let keeper = null; // { id, s, dive: { t, dir, s0 } | null }
  let shot = null;   // pateador local: { as, ay, charging, p, run }
  let botKick = null;
  const nameOf = id => id === 'bot' ? 'La compu' : (M?.pl.find(p => p[0] === id)?.[1] || 'Jugador');

  function inCircle(f){ const st = api.state(); return st.onFoot && Math.hypot(st.pos.x - f.cx, st.pos.z - f.cz) < CIRC_R; }
  function circleField(){ for (const f of FIELDS) if (!f.busy && !api.blocked?.(f) && inCircle(f)) return f; return null; }

  // jugadores (a pie) parados en el círculo de esa cancha
  function others(f){
    const out = [];
    for (const r of (mp.getRemoteMarkers?.() || [])){
      if (r.id && r.mode === 'foot' && Math.hypot(r.x - f.cx, r.z - f.cz) < CIRC_R + .6) out.push([r.id, r.name]);
    }
    return out;
  }

  function send(o){ o.t = 'pen'; mp.sendRace?.(o); }
  // manda a todos y lo procesa acá también (sirve igual sin conexión)
  function emit(o){ send(o); handle(o, selfId()); }

  // ---------- empezar ----------
  function tryStart(){
    if (M || !api.canAct()) return false;
    const f = circleField(); if (!f || api.blocked?.(f)) return false;
    const list = [[selfId(), mp.playerName || 'Vos'], ...others(f).sort((a, b) => a[0] < b[0] ? -1 : 1)].slice(0, 8);
    const pl = list.map((p, i) => [p[0], String(p[1]).slice(0, 18), i % 2]);
    const bots = pl.length === 1;
    emit({ k: 'start', m: Math.random().toString(36).slice(2, 9), f: FIELDS.indexOf(f), pl, b: bots ? 1 : 0, h: selfId() });
    return true;
  }

  function teamOf(id){ if (id === 'bot') return 1; const p = M.pl.find(q => q[0] === id); return p ? p[2] : -1; }
  function members(team){ const l = M.pl.filter(p => p[2] === team).map(p => p[0]); if (!l.length) l.push('bot'); return l; }
  function turnOf(n){
    const team = n % 2, round = Math.floor(n / 2), A = members(team), B = members(1 - team);
    return { team, sh: A[round % A.length], kp: B[round % B.length] };
  }
  // ¿ya está definido? (5 por equipo y, si empatan, muerte súbita de a pares)
  function decided(){
    const n = M.n + 1, [a, b] = M.goals;
    const kA = Math.ceil(n / 2), kB = Math.floor(n / 2);
    if (n <= RONDAS * 2){
      const remA = RONDAS - kA, remB = RONDAS - kB;
      return a > b + remB || b > a + remA;
    }
    return n % 2 === 0 && a !== b;
  }

  // ---------- red ----------
  function handle(e, from){
    for (const f of FIELDS) if (f.busy && f.busy === e.m) f.busyT = performance.now();
    if (e.k === 'start'){
      if (FIELDS[e.f]) FIELDS[e.f].busyT = performance.now();
      const f = FIELDS[e.f]; if (!f) return;
      f.busy = e.m;
      const me = selfId(), mine = e.pl.some(p => p[0] === me);
      if (M && M.mine && M.m !== e.m) return;   // ya estoy en otro
      if (!mine){ if (!M) M = { m: e.m, f, pl: e.pl, host: e.h, mine: false, goals: [0, 0], hist: [[], []], n: -1, phase: 'prep', t: 0, kickT: 0 }; return; }
      M = { m: e.m, f, pl: e.pl, host: e.h, mine: true, bots: !!e.b, goals: [0, 0], hist: [[], []], n: -1, phase: 'prep', t: 0 };
      api.toFoot();
      api.sfx('spawn');
      big('⚽ PENALES', e.pl.length === 1 ? 'Vos contra la compu' : `${e.pl.length} jugadores · ${f.name}`, 2.2);
      if (M.host === me) setTimeout(() => nextTurn(0), 1600);
      return;
    }
    if (!M || e.m !== M.m) return;
    if (e.k === 'turn'){
      M.n = e.n; M.sh = e.sh; M.kp = e.kp; M.phase = 'prep'; M.t = 0; M.resSent = false; M.kickT = 0; M.localW = '';
      ball = { f: M.f, s: 0, y: R_PELOTA, d: PUNTO, vs: 0, vy: 0, vd: 0, t: 0, live: false, touched: false, post: false, done: false };
      keeper = { id: e.kp, s: 0, dive: null };
      shot = null; botKick = null;
      for (const p of M.pl) mp.setPeerPose?.(p[0], 0, false);
      if (M.mine) big(e.sh === selfId() ? '¡PATEÁS VOS!' : e.kp === selfId() ? '¡ATAJÁS VOS!' : `Patea ${nameOf(e.sh)}`, `${nameOf(e.sh)} contra ${nameOf(e.kp)}`, 1.6);
      if (e.sh === 'bot' && M.host === selfId()) botKick = { t: 2.4 + Math.random() * 1.6 };
      return;
    }
    if (e.k === 'kick'){
      if (!ball || e.n !== M.n) return;
      Object.assign(ball, { s: e.p[0], y: e.p[1], d: e.p[2], vs: e.v[0], vy: e.v[1], vd: e.v[2], t: 0, live: true });
      M.phase = 'shot'; M.kickT = 0;
      api.sfx('kick');
      if (keeper.id === 'bot' && M.host === selfId()) planBotDive();
      return;
    }
    if (e.k === 'dive'){
      if (!keeper || e.n !== M.n || keeper.dive || from === selfId()) return;
      keeper.s = e.s; keeper.dive = { t: 0, dir: e.dir, s0: e.s };
      return;
    }
    if (e.k === 'kp'){   // posición del arquero (para la compu y para los que miran)
      if (keeper && e.n === M.n && from !== selfId() && !keeper.dive) keeper.s = e.s;
      return;
    }
    if (e.k === 'res'){
      if (e.n !== M.n || M.phase === 'res') return;
      M.phase = 'res'; M.t = 0;
      const team = e.n % 2;
      if (e.g) M.goals[team]++;
      M.hist[team].push(e.g ? 1 : 0);
      const txt = e.g ? '¡GOOOL!' : e.w === 'atajo' ? '¡ATAJÓ!' : e.w === 'palo' ? '¡PALO!' : '¡AFUERA!';
      if (M.mine || nearField(M.f)){ big(txt, `${TEAM_NAMES[0]} ${M.goals[0]} - ${M.goals[1]} ${TEAM_NAMES[1]}`, 2.2); api.sfx(e.g ? 'goal' : 'miss'); }
      if (M.host === selfId()){
        const fin = decided() || e.n + 1 >= MAX_PATADAS;
        setTimeout(() => { if (!M || M.m !== e.m) return; if (fin) emit({ k: 'end', m: M.m }); else nextTurn(e.n + 1); }, T_RES * 1000);
      }
      return;
    }
    if (e.k === 'end' || e.k === 'quit'){
      finish(e.k === 'quit' ? `${nameOf(e.id)} abandonó` : '');
    }
  }
  function onNet(e, from){ if (e && e.t === 'pen') handle(e, from); }

  function nextTurn(n){
    if (!M || M.host !== selfId()) return;
    const t = turnOf(n);
    emit({ k: 'turn', m: M.m, n, sh: t.sh, kp: t.kp });
  }

  function finish(why){
    if (!M) return;
    const f = M.f, mine = M.mine, [a, b] = M.goals;
    f.busy = '';
    if (mine){
      const myTeam = teamOf(selfId());
      if (why) big('Penales cancelados', why, 2.6);
      else if (a === b) big('EMPATE', `${a} - ${b}`, 3.2);
      else {
        const win = a > b ? 0 : 1;
        big(win === myTeam ? '🏆 ¡GANASTE!' : 'Perdiste', `${TEAM_NAMES[0]} ${a} - ${b} ${TEAM_NAMES[1]}`, 3.4);
        api.sfx(win === myTeam ? 'fin' : 'miss');
      }
      // queda parado afuera del círculo, mirando el arco
      const [x, , z] = W(f, 4, 0, CIRC_D + 5);
      api.place(x, z, Math.atan2(-f.fx, -f.fz));
      for (const p of M.pl) mp.setPeerPose?.(p[0], 0, false);
    }
    M = null; ball = null; keeper = null; shot = null; botKick = null;
    ballM.visible = false; aimM.visible = false; BOT.g.visible = false; hudEl.style.display = 'none'; powEl.style.display = 'none';
  }

  function quit(){
    if (!M || !M.mine) return false;
    emit({ k: 'quit', m: M.m, id: selfId() });
    return true;
  }

  const nearField = f => { const st = api.state(); return Math.hypot(st.pos.x - f.gx, st.pos.z - f.gz) < 160; };

  // ---------- pateada ----------
  function launch(as, ay, p){
    const speed = 12 + 16 * p;
    const err = .1 + Math.max(0, p - .8) * 3.2, gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * .8;
    const ts = as + gauss() * err, ty = Math.max(.05, ay + gauss() * err * .6 + Math.max(0, p - .8) * 4.5);
    const D = Math.hypot(ts, PUNTO), t = D / speed;
    return { p: [0, R_PELOTA, PUNTO], v: [ts / t, (ty - R_PELOTA) / t + .5 * G * t, -PUNTO / t] };
  }
  function kick(as, ay, p){
    const k = launch(as, ay, p);
    emit({ k: 'kick', m: M.m, n: M.n, p: k.p, v: k.v.map(v => +v.toFixed(3)) });
  }

  // la compu ataja: adivina el lado (a veces bien), con un poco de demora
  function planBotDive(){
    const tc = ball.d / Math.max(.1, -ball.vd), sc = ball.s + ball.vs * tc, yc = ball.y + ball.vy * tc - .5 * G * tc * tc;
    let dir = Math.abs(sc - keeper.s) < 1 ? 0 : Math.sign(sc - keeper.s);
    if (Math.random() < .42) dir = [-1, 0, 1][Math.floor(Math.random() * 3)];
    if (dir === 0 && yc < 1 && Math.random() < .5) dir = Math.random() < .5 ? -1 : 1;
    const delay = .14 + Math.random() * .16;
    setTimeout(() => { if (keeper && keeper.id === 'bot' && !keeper.dive && M){ keeper.dive = { t: 0, dir, s0: keeper.s }; send({ k: 'dive', m: M.m, n: M.n, s: +keeper.s.toFixed(2), dir }); } }, delay * 1000);
  }

  // ---------- cuerpo del arquero (cápsula) ----------
  function diveAt(dv){
    const t = dv.t, dir = dv.dir;
    const ds = dir * 2.1 * (1 - Math.exp(-t * 5));
    const v0 = dir ? 3.2 : 4.3, h = Math.max(0, v0 * t - .5 * G * t * t);
    const lean = dir * Math.min(1, t / .22) * 1.25;
    return { s: dv.s0 + ds, h, lean };
  }
  function keeperPose(){
    if (!keeper) return { s: 0, h: 0, lean: 0, arms: false };
    if (keeper.dive){ const q = diveAt(keeper.dive); return { ...q, arms: true }; }
    return { s: keeper.s, h: 0, lean: 0, arms: false };
  }
  function keeperCapsule(){
    const q = keeperPose(), L = q.arms ? 2.3 : 1.95;
    const a = [q.s, q.h + .1, .25], b = [q.s + Math.sin(q.lean) * L, q.h + Math.cos(q.lean) * L, .25];
    return { a, b, r: q.arms ? .3 : .36 };
  }

  // ---------- física de la pelota ----------
  function stepBall(dt){
    if (!ball || !ball.live) return;
    const n = 6, h = dt / n;
    for (let i = 0; i < n; i++){
      const d0 = ball.d;
      ball.vy -= G * h;
      ball.s += ball.vs * h; ball.y += ball.vy * h; ball.d += ball.vd * h;
      // piso
      if (ball.y < R_PELOTA){ ball.y = R_PELOTA; if (ball.vy < 0) ball.vy = -ball.vy * .5; ball.vs *= .97; ball.vd *= .97; if (Math.abs(ball.vy) < .4) ball.vy = 0; }
      // arquero
      if (!ball.inNet){
        const c = keeperCapsule(), ab = [c.b[0] - c.a[0], c.b[1] - c.a[1], c.b[2] - c.a[2]];
        const ap = [ball.s - c.a[0], ball.y - c.a[1], ball.d - c.a[2]];
        const tt = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
        const cp = [c.a[0] + ab[0] * tt, c.a[1] + ab[1] * tt, c.a[2] + ab[2] * tt];
        const dv = [ball.s - cp[0], ball.y - cp[1], ball.d - cp[2]], dl = Math.hypot(...dv), lim = c.r + R_PELOTA;
        if (dl < lim && dl > 1e-4){
          const nn = dv.map(v => v / dl);
          ball.s = cp[0] + nn[0] * lim; ball.y = cp[1] + nn[1] * lim; ball.d = cp[2] + nn[2] * lim;
          const vn = ball.vs * nn[0] + ball.vy * nn[1] + ball.vd * nn[2];
          if (vn < 0){ const k = 1.4 * vn; ball.vs -= k * nn[0]; ball.vy -= k * nn[1]; ball.vd -= k * nn[2]; ball.vs *= .6; ball.vy *= .6; ball.vd *= .6; if (ball.vd < 1.5) ball.vd = Math.max(ball.vd, 1.5 + Math.random()); }
          if (!ball.touched){ ball.touched = true; api.sfx('save'); }
        }
      }
      // palos y travesaño
      if (!ball.inNet && Math.abs(ball.d) < .4){
        for (const ps of [-ARCO_MEDIO, ARCO_MEDIO]){
          const ds = ball.s - ps, dd = ball.d, dl = Math.hypot(ds, dd), lim = .06 + R_PELOTA;
          if (ball.y < ARCO_ALTO && dl < lim && dl > 1e-4){ const nx = ds / dl, nz = dd / dl, vn = ball.vs * nx + ball.vd * nz; ball.s = ps + nx * lim; ball.d = nz * lim; if (vn < 0){ ball.vs -= 1.7 * vn * nx; ball.vd -= 1.7 * vn * nz; } if (!ball.post){ ball.post = true; api.sfx('post'); } }
        }
        if (Math.abs(ball.s) < ARCO_MEDIO){
          const dy = ball.y - ARCO_ALTO, dd = ball.d, dl = Math.hypot(dy, dd), lim = .06 + R_PELOTA;
          if (dl < lim && dl > 1e-4){ const ny = dy / dl, nz = dd / dl, vn = ball.vy * ny + ball.vd * nz; ball.y = ARCO_ALTO + ny * lim; ball.d = nz * lim; if (vn < 0){ ball.vy -= 1.7 * vn * ny; ball.vd -= 1.7 * vn * nz; } if (!ball.post){ ball.post = true; api.sfx('post'); } }
        }
      }
      // cruza la línea
      if (d0 > 0 && ball.d <= 0 && !ball.crossed){
        ball.crossed = true;
        ball.inNet = Math.abs(ball.s) < ARCO_MEDIO - R_PELOTA && ball.y < ARCO_ALTO - R_PELOTA;
        decide(ball.inNet ? 'gol' : ball.post ? 'palo' : ball.touched ? 'atajo' : 'afuera');
      }
      // red
      if (ball.inNet){
        if (ball.d < -1.7){ ball.d = -1.7; ball.vd = -ball.vd * .1; ball.vs *= .4; ball.vy *= .5; }
        if (Math.abs(ball.s) > ARCO_MEDIO - R_PELOTA){ ball.s = Math.sign(ball.s) * (ARCO_MEDIO - R_PELOTA); ball.vs *= -.2; }
        if (ball.y > ARCO_ALTO - R_PELOTA){ ball.y = ARCO_ALTO - R_PELOTA; ball.vy = -Math.abs(ball.vy) * .2; }
      }
    }
    ball.t += dt;
    const sp = Math.hypot(ball.vs, ball.vy, ball.vd);
    if (!ball.crossed && (ball.t > 3.2 || (ball.t > .6 && sp < .6))) decide(ball.post ? 'palo' : ball.touched ? 'atajo' : 'afuera');
    if (ball.d > 40 || Math.abs(ball.s) > 40){ ball.vs = ball.vd = 0; }
  }
  // el que decide: el arquero humano o, si ataja la compu, el anfitrión
  function decide(w){
    if (M && !M.localW) M.localW = w;   // lo que vio esta compu (sirve de respaldo si el arquero no contesta)
    if (!M || !M.mine || M.resSent || M.phase !== 'shot') return;
    const auth = keeper.id === 'bot' ? M.host === selfId() : keeper.id === selfId();
    if (!auth) return;
    M.resSent = true;
    emit({ k: 'res', m: M.m, n: M.n, g: w === 'gol' ? 1 : 0, w });
  }

  // ---------- control del jugador (reemplaza la caminata mientras juega) ----------
  function controls(){ return !!(M && M.mine); }
  function foot(dt, keys){
    const f = M.f, me = selfId(), P = api.player();
    const faceIn = Math.atan2(f.fx, f.fz), faceOut = Math.atan2(-f.fx, -f.fz);
    let s = 0, d = 0, face = faceOut, y = 0, lean = 0, arms = false, legKick = 0;
    if (M.sh === me){
      // pateador
      if (!shot) shot = { as: 0, ay: .9, charging: false, p: 0, run: -1 };
      const k = keys;
      if (M.phase === 'prep' && M.t > T_PREP * .5 && shot.run < 0 && api.canAct()){
        const mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), my = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
        shot.as = Math.max(-ARCO_MEDIO - .6, Math.min(ARCO_MEDIO + .6, shot.as - mx * 3.2 * dt));   // la derecha del pateador es la izquierda del arquero
        shot.ay = Math.max(.15, Math.min(ARCO_ALTO + .5, shot.ay + my * 2.2 * dt));
        if (k.Space){ shot.charging = true; shot.p = Math.min(1.1, shot.p + dt * .95); }
        else if (shot.charging){ shot.run = 0; }
        if (M.t > T_LIMITE && !shot.charging){ shot.p = .45; shot.run = 0; }
      }
      if (shot.run >= 0){
        shot.run += dt;
        if (shot.run >= .32 && !shot.sent){ shot.sent = true; kick(shot.as, shot.ay, Math.min(1.1, shot.p)); }
      }
      const back = shot.run >= 0 ? Math.max(.35, 2.2 - shot.run * 6) : 2.2;
      d = PUNTO + back; s = shot.run >= 0 ? -.3 : -.4;
      legKick = shot.run >= .2 ? Math.min(1, (shot.run - .2) * 7) : 0;
      aimM.visible = shot.run < 0 && M.phase === 'prep' && M.t > T_PREP * .5;
      const [ax, ay, az] = W(f, shot.as, shot.ay, .06); aimM.position.set(ax, ay, az); aimM.rotation.set(0, faceIn, 0);
      powEl.style.display = shot.charging && !shot.sent ? 'block' : 'none'; powBar.style.width = Math.min(100, shot.p / 1.1 * 100) + '%';
    } else if (M.kp === me){
      // arquero
      aimM.visible = false; powEl.style.display = 'none';
      const k = keys, mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      if (!keeper.dive){
        if (M.phase !== 'res'){
          keeper.s = Math.max(-ARCO_MEDIO + .4, Math.min(ARCO_MEDIO - .4, keeper.s + mx * 3.6 * dt));
          if (k.Space && (M.phase === 'shot' || M.t > T_PREP) && api.canAct()){ keeper.dive = { t: 0, dir: mx, s0: keeper.s }; emit({ k: 'dive', m: M.m, n: M.n, s: +keeper.s.toFixed(2), dir: mx }); api.sfx('dive'); }
          M.kpT = (M.kpT || 0) + dt; if (M.kpT > .1){ M.kpT = 0; send({ k: 'kp', m: M.m, n: M.n, s: +keeper.s.toFixed(2) }); }
        }
      }
      const q = keeperPose(); s = q.s; d = .25; y = q.h; lean = q.lean; arms = q.arms || M.phase === 'shot'; face = faceIn;
    } else {
      // esperando su turno: parado en la medialuna mirando el arco
      aimM.visible = false; powEl.style.display = 'none';
      const idx = M.pl.findIndex(p => p[0] === me);
      s = (idx % 2 ? 1 : -1) * (3 + Math.floor(idx / 2) * 1.6); d = PUNTO + 9;
    }
    const [x, gy, z] = W(f, s, y, d);
    api.place(x, z, face, gy);
    P.g.position.set(x, gy, z); P.g.rotation.set(0, face, lean);
    P.legL.rotation.x = 0; P.legR.rotation.x = -legKick * 1.3;
    P.armL.rotation.x = P.armR.rotation.x = arms ? -2.9 : 0;
    // cámara
    if (M.sh === me) api.view(.3, 5.8, faceOut + Math.PI);
    else if (M.kp === me) api.view(.2, 3.4, faceIn + Math.PI);
    else api.view(.3, 6, faceOut + Math.PI);
  }

  // ---------- loop ----------
  function update(dt){
    if (bigT > 0){ bigT -= dt; if (bigT <= 0) bigEl.style.display = 'none'; }
    const now = performance.now();
    for (const f of FIELDS){ if (f.busy && (!M || M.f !== f) && now - (f.busyT || 0) > 40000) f.busy = ''; f.circleG.visible = !f.busy && !api.blocked?.(f); }
    if (!M) return;
    M.t = (M.t || 0) + dt; M.kickT += dt;
    // si se fue alguien del partido (o el anfitrión), se cancela
    if (mp.connected || M.pl.length > 1){
      for (const p of M.pl){ if (p[0] !== selfId() && !mp.getPeer?.(p[0])){ const who = p[1]; if (M.mine && M.host === selfId()) emit({ k: 'quit', m: M.m, id: p[0] }); else if (p[0] === M.host || !mp.connected) finish(`${who} se fue`); return; } }
    }
    // el anfitrión destraba turnos colgados
    if (M.host === selfId() && M.phase === 'shot' && M.kickT > 4.5 && !M.resSent){ M.resSent = true; const w = M.localW || 'afuera'; emit({ k: 'res', m: M.m, n: M.n, g: w === 'gol' ? 1 : 0, w }); }
    if (M.host === selfId() && M.phase === 'prep' && M.t > T_LIMITE + 6 && M.sh !== selfId() && M.sh !== 'bot' && !M.resSent){ M.resSent = true; M.phase = 'shot'; emit({ k: 'res', m: M.m, n: M.n, g: 0, w: 'afuera' }); }
    if (botKick && M.phase === 'prep'){
      botKick.t -= dt;
      if (botKick.t <= 0){ botKick = null; const side = Math.random() < .5 ? -1 : 1; kick(side * (1.1 + Math.random() * 2.3), .3 + Math.random() * 1.7, .55 + Math.random() * .38); }
    }
    if (keeper && keeper.dive) keeper.dive.t += dt;
    stepBall(dt);
    // pelota
    if (ball){
      const [x, y, z] = W(ball.f, ball.s, ball.y, ball.d);
      ballM.visible = true; ballM.position.set(x, y, z);
      ballM.rotation.x -= ball.vd * dt * 6; ballM.rotation.z += ball.vs * dt * 6;
    }
    // arquero / pateador de la compu
    const f = M.f;
    if (M.kp === 'bot' || M.sh === 'bot'){
      BOT.g.visible = true;
      if (M.kp === 'bot'){
        if (!keeper.dive && M.phase !== 'res'){ keeper.s += (Math.sin(M.t * 1.7) * .6 - keeper.s) * Math.min(1, dt * 2); }
        const q = keeperPose(), [x, y, z] = W(f, q.s, q.h, .25);
        BOT.g.position.set(x, y, z); BOT.g.rotation.set(0, Math.atan2(f.fx, f.fz), q.lean);
        BOT.armL.rotation.x = BOT.armR.rotation.x = q.arms || M.phase === 'shot' ? -2.9 : 0; BOT.legR.rotation.x = 0;
      } else {
        const run = botKick ? 0 : ball && ball.live ? 1 : 0, [x, y, z] = W(f, -.4, 0, PUNTO + (run ? .4 : 2.2));
        BOT.g.position.set(x, y, z); BOT.g.rotation.set(0, Math.atan2(-f.fx, -f.fz), 0);
        BOT.armL.rotation.x = BOT.armR.rotation.x = 0; BOT.legR.rotation.x = run && ball.t < .4 ? -1.3 : 0;
      }
    } else BOT.g.visible = false;
    // arquero remoto: inclinado cuando se tira
    if (keeper && keeper.id !== 'bot' && keeper.id !== selfId()){ const q = keeperPose(); mp.setPeerPose?.(keeper.id, q.lean, q.arms); }
    // marcador
    if (M.mine){
      const dots = t => { const h = M.hist[t], out = []; for (let i = 0; i < Math.max(RONDAS, h.length); i++) out.push(i < h.length ? (h[i] ? '<b style="color:#3fd16a">●</b>' : '<b style="color:#e0453a">✕</b>') : '○'); return out.join(''); };
      const names = t => M.pl.filter(p => p[2] === t).map(p => esc(p[1])).join(', ') || 'La compu';
      const me = selfId();
      const role = M.phase === 'res' ? '' : M.sh === me ? (M.phase === 'prep' ? 'Apuntá con A/D y W/S · mantené Espacio y soltá para patear' : '') : M.kp === me ? 'A/D: moverte · Espacio + A/D: tirarte · Espacio solo: saltar' : `Patea ${esc(nameOf(M.sh))} · ataja ${esc(nameOf(M.kp))}`;
      hudEl.style.display = 'block';
      hudEl.innerHTML = `<div class="ph-t">⚽ PENALES · ${esc(M.f.name.toUpperCase())} · Q: abandonar</div>
        <div class="ph-row"><div class="ph-team" style="color:${TEAM_COLS[0]}">${names(0)}<div class="ph-dots">${dots(0)}</div></div>
        <div class="ph-sc">${M.goals[0]} - ${M.goals[1]}</div>
        <div class="ph-team" style="color:${TEAM_COLS[1]}">${names(1)}<div class="ph-dots">${dots(1)}</div></div></div>
        ${role ? `<div class="ph-role">${role}</div>` : ''}`;
    }
  }

  function prompt(){
    if (M) return '';
    const f = circleField(); if (!f) return '';
    const n = 1 + others(f).length;
    return n === 1 ? 'E: patear penales contra la compu (si se paran más en el círculo, juegan entre ustedes)' : `E: empezar los penales con los ${n} del círculo (${n === 2 ? '1 contra 1' : Math.ceil(n / 2) + ' contra ' + Math.floor(n / 2)})`;
  }

  return {
    FIELDS, update, onNet, tryStart, quit, controls, foot, prompt,
    get playing(){ return !!(M && M.mine); },
    drawMarkers(fn){ for (const f of FIELDS) if (!f.busy) fn(f.cx, f.cz, '#3fd16a'); },
  };
}
