// Extras de las carreras: fantasma del récord (solo cuando corrés solo), semáforo de largada, podio con papelitos
// y repetición de la llegada cuando dos llegan casi juntos. races.js los usa; acá no hay red: cada compu arma lo suyo.
import { ruralReliefY } from '../world/terrain.js';

const GHOST_KEY = 'peyrano-ghosts', GHOST_ON_KEY = 'peyrano-ghost-on';
const GHOST_PASO = .1;          // una muestra cada 0,1 s
const GHOST_MAX = 14;           // carreras con fantasma guardado (las más viejas se borran)
const REP_PASO = 1 / 30;        // la repetición graba a 30 cuadros por segundo
const REP_GUARDA = 12;          // y guarda los últimos 12 s
export const REP_DIF = .6;      // llegadas a menos de 0,6 s: hay repetición
const REP_ANTES = 2.5, REP_DESPUES = 1, REP_VEL = .5;   // ventana de la repetición y cámara lenta
const PODIO_S = 35;             // cuánto queda el podio

export function createExtras({ THREE, scene, CAR_DEFS, api, calles, labelSprite }) {
  // ---------- copia de un vehículo (fantasma y repetición) ----------
  function copia(key, alfa){
    const def = CAR_DEFS[key] || CAR_DEFS.r12, m = def.make(), mats = [];
    m.g.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = false;
      const one = x => { const c = x.clone(); if (alfa < 1){ c.transparent = true; c.opacity = alfa; c.depthWrite = false; } mats.push(c); return c; };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    });
    for (const f of m.flames || []) f.visible = false;
    if (alfa < 1) m.g.renderOrder = 5;
    return { g: m.g, mats, def };
  }
  const soltar = h => { if (!h) return; scene.remove(h.g); for (const m of h.mats) m.dispose(); };
  const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
  // muestra interpolada de una lista plana [t, x, y, z, qx, qy, qz, qw, t, ...]
  function poner(g, S, t, i0 = 0){
    const n = S.length / 8; if (!n) return 0;
    let i = Math.max(0, Math.min(i0, n - 1));
    while (i < n - 1 && S[(i + 1) * 8] <= t) i++;
    while (i > 0 && S[i * 8] > t) i--;
    const a = i * 8, b = Math.min(n - 1, i + 1) * 8, ta = S[a], tb = S[b], u = tb > ta ? Math.max(0, Math.min(1, (t - ta) / (tb - ta))) : 0;
    g.position.set(S[a + 1] + (S[b + 1] - S[a + 1]) * u, S[a + 2] + (S[b + 2] - S[a + 2]) * u, S[a + 3] + (S[b + 3] - S[a + 3]) * u);
    _q1.set(S[a + 4], S[a + 5], S[a + 6], S[a + 7]); _q2.set(S[b + 4], S[b + 5], S[b + 6], S[b + 7]);
    g.quaternion.copy(_q1.slerp(_q2, u));
    return i;
  }
  const muestra = (arr, t, g) => arr.push(+t.toFixed(3), +g.position.x.toFixed(2), +g.position.y.toFixed(2), +g.position.z.toFixed(2),
    +g.quaternion.x.toFixed(3), +g.quaternion.y.toFixed(3), +g.quaternion.z.toFixed(3), +g.quaternion.w.toFixed(3));

  // ---------- fantasma del récord ----------
  const GH = (() => { try { return JSON.parse(localStorage.getItem(GHOST_KEY) || '{}'); } catch (e) { return {}; } })();
  let ghostOn = (() => { try { return localStorage.getItem(GHOST_ON_KEY) !== '0'; } catch (e) { return true; } })();
  const guardarGH = () => {
    const ids = Object.keys(GH).sort((a, b) => (GH[b].at || 0) - (GH[a].at || 0));
    for (const id of ids.slice(GHOST_MAX)) delete GH[id];
    for (let k = 0; k < 3; k++){ try { localStorage.setItem(GHOST_KEY, JSON.stringify(GH)); return; } catch (e) { const v = Object.keys(GH).sort((a, b) => (GH[a].at || 0) - (GH[b].at || 0))[0]; if (!v) return; delete GH[v]; } }
  };
  let grab = null, fant = null;   // grab: lo que estoy grabando de mi carrera; fant: el fantasma que se ve
  const ghost = {
    get on(){ return ghostOn; },
    set on(v){ ghostOn = !!v; try { localStorage.setItem(GHOST_ON_KEY, ghostOn ? '1' : '0'); } catch (e) {} },
    has: rid => !!GH[rid]?.s?.length,
    // largada: empieza a grabar y, si corrés solo y está activado, aparece el fantasma
    start(rid, car, solo){
      grab = { rid, key: car.key, s: [], t: 0, next: 0 };
      ghost.hide();
      const d = GH[rid];
      if (solo && ghostOn && d?.s?.length && CAR_DEFS[d.k]){ fant = { ...copia(d.k, .36), S: d.s, i: 0, ms: d.ms }; poner(fant.g, d.s, 0); }
    },
    // t = tiempo de carrera (s) desde el "¡YA!"
    step(t, car){
      if (grab && t >= grab.next){ grab.next = t + GHOST_PASO; muestra(grab.s, t, car.model.g); }
      if (fant){ fant.i = poner(fant.g, fant.S, t, fant.i); fant.g.visible = t * 1000 < fant.ms + 2500; }
    },
    // llegada: si es récord, este recorrido pasa a ser el fantasma
    finish(t, car, ms, record){
      if (grab && record && grab.s.length > 10){ muestra(grab.s, t, car.model.g); GH[grab.rid] = { ms: Math.round(ms), k: grab.key, s: grab.s, at: Date.now() }; guardarGH(); }
      grab = null;
    },
    stop(){ grab = null; ghost.hide(); },
    hide(){ soltar(fant); fant = null; },
    get visible(){ return !!fant; },
  };

  // ---------- semáforo de largada ----------
  const css = document.createElement('style');
  css.textContent = `
  #raceLights{position:fixed;left:50%;top:16%;transform:translateX(-50%);display:none;z-index:31;pointer-events:none;background:#15181c;border:3px solid #2a2f36;border-radius:16px;padding:10px 14px;gap:12px;box-shadow:0 8px 26px rgba(0,0,0,.5)}
  #raceLights i{display:block;width:46px;height:46px;border-radius:50%;background:#3a2626;box-shadow:inset 0 -4px 8px rgba(0,0,0,.5)}
  #raceLights i.r{background:radial-gradient(circle at 40% 35%,#ff8a80,#e01b1b 60%,#8a0c0c);box-shadow:0 0 22px #ff2a2a}
  #raceLights i.g{background:radial-gradient(circle at 40% 35%,#b9ffb0,#18c23a 60%,#0a6a1e);box-shadow:0 0 26px #2dff5a}
  #raceRep{position:fixed;inset:0;display:none;z-index:33;pointer-events:none;font-family:system-ui,Segoe UI,sans-serif;color:#fff}
  #raceRep:before,#raceRep:after{content:'';position:absolute;left:0;right:0;height:7vh;background:#000;animation:rpBar .5s ease-out}
  #raceRep:before{top:0}#raceRep:after{bottom:0}
  @keyframes rpBar{from{height:0}}
  #raceRep .rp-tag{position:absolute;left:22px;top:calc(7vh + 16px);display:flex;align-items:center;gap:9px;padding:7px 14px 7px 12px;border-radius:999px;background:rgba(10,14,20,.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.16);font-weight:800;font-size:13px;letter-spacing:2.4px}
  #raceRep .rp-tag:before{content:'';width:10px;height:10px;border-radius:50%;background:#ff3b30;box-shadow:0 0 10px #ff3b30;animation:rpBlink 1s infinite}
  #raceRep .rp-tag small{font-weight:600;letter-spacing:1px;opacity:.65;font-size:11px}
  @keyframes rpBlink{50%{opacity:.25}}
  #raceRep .rp-card{position:absolute;left:50%;bottom:calc(7vh + 18px);transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:10px 16px;border-radius:16px;background:rgba(10,14,20,.42);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.15);box-shadow:0 10px 30px rgba(0,0,0,.3)}
  #raceRep .rp-who{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;white-space:nowrap}
  #raceRep .rp-who i{width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.3)}
  #raceRep .rp-who small{display:block;font-weight:600;font-size:11px;opacity:.65;font-variant-numeric:tabular-nums}
  #raceRep .rp-dif{padding:5px 11px;border-radius:999px;background:linear-gradient(135deg,#ffb020,#ff6a1a);color:#1b1200;font-weight:900;font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
  #raceRep .rp-bar{position:absolute;left:0;right:0;bottom:7vh;height:3px;background:rgba(255,255,255,.12)}#raceRep .rp-bar u{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb020,#ff6a1a)}
  #raceRep .rp-skip{position:absolute;right:22px;bottom:calc(7vh + 18px);pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(10,14,20,.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font:700 14px system-ui,Segoe UI,sans-serif;transition:background .15s,transform .15s}
  #raceRep .rp-skip:hover{background:rgba(255,255,255,.22);transform:translateY(-1px)}
  body.replaying #hud,body.replaying #raceLobby,body.replaying #raceHud{display:none !important}
  body.nohud #raceLights{display:none !important}`;
  document.head.appendChild(css);
  const lightsEl = document.createElement('div'); lightsEl.id = 'raceLights'; lightsEl.innerHTML = '<i></i><i></i><i></i><i></i>'; document.body.appendChild(lightsEl);
  const lamps = [...lightsEl.children];
  // el semáforo de verdad, al costado de la línea de largada
  const lampOff = new THREE.MeshBasicMaterial({ color: 0x2a1c1c }), lampR = new THREE.MeshBasicMaterial({ color: 0xff2a1a }), lampG = new THREE.MeshBasicMaterial({ color: 0x2dff5a });
  const darkM = new THREE.MeshLambertMaterial({ color: 0x1b1e22 }), poleM = new THREE.MeshLambertMaterial({ color: 0x6b7178 });
  const lampGeo = new THREE.CircleGeometry(.24, 18);
  let pole = null;
  function semaforo(x, z, h){
    quitarSemaforo();
    const w = Math.max(7, Math.min(20, calles?.nearest(x, z, 14)?.w || 10)), rx = -Math.cos(h), rz = Math.sin(h);   // a la derecha de la largada
    let px = x + rx * (w / 2 + 1.3), pz = z + rz * (w / 2 + 1.3);
    if (api.solid?.(px, pz)){ px = x + rx * (w / 2 - .4); pz = z + rz * (w / 2 - .4); }
    const g = new THREE.Group(); g.position.set(px, ruralReliefY(px, pz), pz); g.rotation.y = h + Math.PI;   // mirando a la grilla
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 4.6, 8).translate(0, 2.3, 0), poleM);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, .12, .12).translate(-1.3, 4.5, 0), poleM);
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.35, .72, .32).translate(-1.55, 4.05, 0), darkM);
    g.add(p, arm, box);
    const ls = [];
    for (let k = 0; k < 4; k++){ const l = new THREE.Mesh(lampGeo, lampOff); l.position.set(-.6 - k * .58, 4.05, .17); g.add(l); ls.push(l); }
    g.rotation.y = h + Math.PI;
    scene.add(g); pole = { g, ls };
  }
  function quitarSemaforo(){ if (!pole) return; scene.remove(pole.g); pole.g.traverse(o => { if (o.geometry && o.geometry !== lampGeo) o.geometry.dispose(); }); pole = null; }
  let lastState = '';
  const lights = {
    place: semaforo, remove(){ quitarSemaforo(); lightsEl.style.display = 'none'; lastState = ''; },
    // left = segundos que faltan para el "¡YA!"; después de la largada se ve verde un ratito
    show(left){
      const on = left > 3 ? 0 : left > 2 ? 1 : left > 1 ? 2 : left > 0 ? 3 : -1;
      const st = String(on);
      if (st === lastState) return; lastState = st;
      lightsEl.style.display = left > 3.4 ? 'none' : 'flex';
      lamps.forEach((l, k) => { l.className = on < 0 ? 'g' : k < on ? 'r' : ''; });
      if (pole) pole.ls.forEach((l, k) => { l.material = on < 0 ? lampG : k < on ? lampR : lampOff; });
    },
    hideHud(){ lightsEl.style.display = 'none'; },
  };

  // ---------- podio ----------
  const stepM = [new THREE.MeshLambertMaterial({ color: 0xf2c94c }), new THREE.MeshLambertMaterial({ color: 0xc9d1d9 }), new THREE.MeshLambertMaterial({ color: 0xc8834a })];
  const numTex = n => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#1b1e22'; x.font = 'bold 96px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const numM = [1, 2, 3].map(n => new THREE.MeshBasicMaterial({ map: numTex(n) }));
  const ALTO = [1.25, .85, .55], LADO = [0, -1, 1];   // 1.º al medio, 2.º a la izquierda, 3.º a la derecha
  let podio = null;
  // dónde va: al lado del círculo, en un lugar libre
  function lugarPodio(cx, cz, h){
    const fx = Math.sin(h), fz = Math.cos(h), rx = -fz, rz = fx;
    for (const [a, b] of [[0, 8], [0, -8], [-8, 0], [8, 8], [8, -8], [0, 11], [0, -11], [-11, 0], [11, 0]]){
      const x = cx + fx * a + rx * b, z = cz + fz * a + rz * b;
      let ok = true; for (const u of [-3.3, 0, 3.3]) for (const v of [-1.3, 1.3]) if (!api.fits(x + rx * u + fx * v, z + rz * u + fz * v, .6)) ok = false;
      if (ok) return [x, z];
    }
    return [cx + rx * 8, cz + rz * 8];
  }
  const podium = {
    // arma el podio de esa carrera (si ya está, solo lo renueva). Devuelve dónde pararse en cada escalón
    build(rid, cx, cz, h){
      if (podio?.rid === rid){ podio.t = PODIO_S; return podio; }
      podium.remove();
      const [x, z] = lugarPodio(cx, cz, h), y0 = ruralReliefY(x, z);
      const face = Math.atan2(cx - x, cz - z);   // de frente al círculo
      const rx = -Math.cos(face), rz = Math.sin(face);   // eje de los escalones
      const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = face;
      const steps = [], floors = [];
      for (let k = 0; k < 3; k++){
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.9, ALTO[k], 1.9).translate(LADO[k] * 1.95, ALTO[k] / 2, 0), stepM[k]); g.add(m);
        const nm = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), numM[k]); nm.position.set(LADO[k] * 1.95, ALTO[k] / 2, .96); g.add(nm);
        const sx = x - rx * LADO[k] * 1.95, sz = z - rz * LADO[k] * 1.95;
        steps.push({ x: sx, z: sz, y: y0 + ALTO[k] });
        floors.push(api.addFloor?.(sx, sz, .95, .95, face, ALTO[k]));
      }
      // papelitos
      const N = 420, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = [];
      const C = [[1, .2, .3], [.2, .6, 1], [1, .85, .1], [.2, .9, .4], [1, .5, .1], [.9, .3, 1], [1, 1, 1]];
      for (let i = 0; i < N; i++){
        pos[i * 3] = (Math.random() - .5) * 9; pos[i * 3 + 1] = 2 + Math.random() * 9; pos[i * 3 + 2] = (Math.random() - .5) * 6;
        const c = C[i % C.length]; col.set(c, i * 3);
        vel.push([(Math.random() - .5) * .8, -(.7 + Math.random() * .9), (Math.random() - .5) * .8, Math.random() * 6]);
      }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: .16, vertexColors: true })); pts.frustumCulled = false; g.add(pts);
      const labels = [null, null, null];
      scene.add(g);
      podio = { rid, g, steps, floors, pts, vel, labels, names: ['', '', ''], t: PODIO_S, confT: 14 };
      return podio;
    },
    // nombres arriba de cada escalón
    names(list){
      if (!podio) return;
      for (let k = 0; k < 3; k++){
        const nm = list[k] || '';
        if (nm === podio.names[k]) continue;
        podio.names[k] = nm;
        if (podio.labels[k]){ podio.g.remove(podio.labels[k]); podio.labels[k].material.map.dispose(); podio.labels[k].material.dispose(); podio.labels[k] = null; }
        if (!nm) continue;
        const sp = labelSprite(`${k + 1}.º ${nm}`, ['#f2c94c', '#c9d1d9', '#c8834a'][k]); sp.scale.set(3.6, .9, 1);
        sp.position.set(LADO[k] * 1.95, ALTO[k] + 2.55, 0); podio.g.add(sp); podio.labels[k] = sp;
      }
    },
    get spots(){ return podio?.steps || null; },
    update(dt){
      if (!podio) return;
      if ((podio.t -= dt) <= 0){ podium.remove(); return; }
      podio.confT -= dt;
      const p = podio.pts.geometry.attributes.position, a = p.array;
      podio.pts.visible = podio.confT > -3;
      if (!podio.pts.visible) return;
      for (let i = 0; i < podio.vel.length; i++){
        const v = podio.vel[i]; v[3] += dt * 3;
        a[i * 3] += (v[0] + Math.sin(v[3]) * .5) * dt; a[i * 3 + 1] += v[1] * dt; a[i * 3 + 2] += (v[2] + Math.cos(v[3] * .8) * .5) * dt;
        if (a[i * 3 + 1] < 0){ if (podio.confT > 0){ a[i * 3] = (Math.random() - .5) * 9; a[i * 3 + 1] = 8 + Math.random() * 4; a[i * 3 + 2] = (Math.random() - .5) * 6; } else a[i * 3 + 1] = -50; }
      }
      p.needsUpdate = true;
    },
    remove(){
      if (!podio) return;
      for (const f of podio.floors) if (f) api.removeFloor?.(f);
      for (const l of podio.labels) if (l){ l.material.map.dispose(); l.material.dispose(); }
      podio.g.traverse(o => { if (o.isMesh || o.isPoints) o.geometry.dispose(); });
      podio.pts.material.dispose();
      scene.remove(podio.g); podio = null;
    },
  };

  // ---------- repetición ----------
  // graba a todos los de la carrera (mi auto y los de los demás) mientras se corre y un ratito después de llegar
  let rec = null, rep = null;
  const repEl = document.createElement('div'); repEl.id = 'raceRep';
  repEl.innerHTML = '<div class="rp-tag">REPETICIÓN <small>× 0,5</small></div><div class="rp-card"></div><div class="rp-bar"><u></u></div><button class="rp-skip" type="button">Saltear ⏭</button>';
  document.body.appendChild(repEl);
  const barEl = repEl.querySelector('.rp-bar u');
  repEl.querySelector('.rp-skip').addEventListener('click', e => { e.stopPropagation(); replay.end(); });   // solo con el botón: escribir en el chat no la corta
  const escH = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fmtS = ms => { const s = ms / 1000, m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(2).padStart(5, '0')}`; };
  const replay = {
    // who: () => [{ id, key, g }] de los que se ven ahora
    start(who){ rec = { who, t: 0, next: 0, until: Infinity, tr: new Map() }; },
    // t = tiempo de carrera (s); se llama todos los cuadros mientras haya grabación
    step(dt, t){
      if (!rec) return;
      rec.t = t ?? rec.t + dt;
      if (rec.t > rec.until){ rec.done = true; return; }
      if (rec.done || rec.t < rec.next) return;
      rec.next = rec.t + REP_PASO;
      for (const w of rec.who()){
        if (!w?.g || !w.key) continue;
        let tr = rec.tr.get(w.id); if (!tr || tr.key !== w.key){ tr = { key: w.key, s: [] }; rec.tr.set(w.id, tr); }
        muestra(tr.s, rec.t, w.g);
        const lim = rec.t - REP_GUARDA; let cut = 0; while (cut < tr.s.length && tr.s[cut] < lim) cut += 8;
        if (cut > 240) tr.s.splice(0, cut);
      }
    },
    // terminé: sigo grabando un poquito más (por si llega otro pegado atrás)
    tail(sec = 2.5){ if (rec) rec.until = rec.t + sec; },
    stop(){ rec = null; },
    // ids = los dos que llegaron casi juntos, t1/t2 = sus tiempos (s); fin = línea de llegada { p, d }; done() al terminar
    // info = [{ name, color, ms }] de los dos (en el orden de llegada)
    play(ids, t1, t2, fin, dif, done, info = []){
      if (!rec || rep) return false;
      const tracks = ids.map(id => rec.tr.get(id)).filter(t => t && t.s.length > 16);
      if (tracks.length < 2) return false;
      const t0 = Math.max(Math.min(t1, t2) - REP_ANTES, Math.max(...tracks.map(t => t.s[0]))), tEnd = Math.max(t1, t2) + REP_DESPUES;
      const cars = tracks.map(tr => ({ ...copia(tr.key, 1), S: tr.s, i: 0 }));
      // cámara sobre la calle, pasando la meta y mirando para atrás: los autos vienen de frente y pasan al costado
      const [fx, fz] = fin.p, [dx, dz] = fin.d, rx = -dz, rz = dx;
      let cx = fx + dx * 15 - rx * 3.5, cz = fz + dz * 15 - rz * 3.5;
      for (const k of [15, 10, 6]){ cx = fx + dx * k - rx * 3.5; cz = fz + dz * k - rz * 3.5; if (!api.solid?.(cx, cz)) break; }
      const cam = { p: new THREE.Vector3(cx, ruralReliefY(cx, cz) + 4.2, cz), l: new THREE.Vector3(fx, ruralReliefY(fx, fz) + .8, fz) };
      rep = { cars, t: t0, t0, tEnd, cam, done };
      const who = q => q ? `<div class="rp-who"><i style="background:${q.color || '#fff'}"></i><div>${escH(q.name)}<small>${q.ms != null ? fmtS(q.ms) : ''}</small></div></div>` : '';
      repEl.querySelector('.rp-card').innerHTML = `${who(info[0])}<div class="rp-dif">${dif.toFixed(2).replace('.', ',')} s</div>${who(info[1])}`;
      barEl.style.width = '0';
      repEl.style.display = 'block';
      document.body.classList.add('replaying');
      api.releaseMouse?.();   // para poder tocar "Saltear"
      api.hideActors?.(true);
      for (const c of cars) c.i = poner(c.g, c.S, t0);
      api.setCam?.(() => rep ? { p: rep.cam.p, l: rep.cam.l } : null);
      return true;
    },
    get playing(){ return !!rep; }, get dbg(){ return rep && { t: rep.t, tEnd: rep.tEnd, n: rep.cars.length, pos: rep.cars.map(c => [c.def.name, c.g.position.x.toFixed(1), c.g.position.z.toFixed(1), c.g.visible, c.S.length / 8]) }; },
    update(dt){
      if (!rep) return;
      rep.t += dt * REP_VEL;
      const mid = new THREE.Vector3();
      for (const c of rep.cars){ c.i = poner(c.g, c.S, rep.t, c.i); mid.add(c.g.position); }
      mid.multiplyScalar(1 / rep.cars.length); mid.y += .6;
      rep.cam.l.lerp(mid, Math.min(1, dt * 5));
      api.hideActors?.(true);   // los que se suben o aparecen mientras tanto también se esconden
      barEl.style.width = (Math.min(1, (rep.t - rep.t0) / (rep.tEnd - rep.t0)) * 100).toFixed(1) + '%';
      if (rep.t >= rep.tEnd) replay.end();
    },
    end(){
      if (!rep) return;
      const d = rep.done; for (const c of rep.cars) soltar(c); rep = null;
      repEl.style.display = 'none'; api.setCam?.(null);
      document.body.classList.remove('replaying');
      api.hideActors?.(false);
      d?.();
    },
  };

  return { ghost, lights, podium, replay };
}
