// "El Pombero sos vos": la Cacería del Monte de Eucaliptus, para jugar online con amigos (3 a 12).
// · Sala de espera en el cartel de la entrada del Monte: entrás y salís con E, L = listo, P = quiero ser el Pombero, Q = salir.
//   Cuando están todos listos arranca la cuenta. El Pombero sale de los voluntarios (o de todos); el que lo fue recién no repite.
// · Uno es el Pombero (dos si son 7 o más) y el resto humanos. Noche de 6 minutos con el monte cerrado por un cercado especial
//   y lugares que cambian en cada partida (caceria_mapa.js). Al terminar la noche suena la campana y se abre la tranquera,
//   el puente de fierro o las dos (1/3 cada una): hay 2 minutos para escapar. El que no sale queda encerrado.
// · Humanos: arrancan sin nada. Ofrendas (tabaco, miel, caña y, con 6 o más, un charuto) para llevar al altar: cada una adelanta
//   30 s la apertura; con todas, se abren las dos salidas y el Pombero no se enfurece. Rosarios (25 % en cada escondite, salen
//   después del minuto 1): aturden al Pombero 3 s a menos de 6 m. Escondites (ropero, auto, sábanas, cajón): hasta 12 s.
//   Atrapado → atado a un árbol: grita "¡ayuda!" cada 15 s y otro lo desata (E 4 s); si nadie lo rescata en 90 s, o si lo
//   atrapan dos veces, queda de fantasma.
// · Pombero: ve en la oscuridad, ve ondas donde corren los humanos, paso silencioso y acecho (a los humanos cerca les suenan
//   latidos). Q Silbido (los ve en rojo 4 s) · E Esconderse (tocón; si estuvo 4 s sale con un empujón) · R Remolino (aparece en
//   otro lado del monte) · F Disfraz (la ropa y el nombre de un humano) · C/V Imitar ("¡ayuda!" / una ofrenda) · clic: atrapar
//   (también saca a la fuerza al que está en un escondite). El altar es tierra santa: si se queda ahí 5 s, lo echa.
// · v30: el Pombero tiene mapa (M) y el Remolino se elige en el mapa. Trampas en el monte (caceria_mapa.js): cepos, hilos con
//   cascabeles y ramas secas; si un humano cae en una, el Pombero lo escucha y lo ve marcado. Pombero más fuerte (recargas más cortas).
// Red: manda el de id más bajo de la partida (si se va, el siguiente). Los demás le piden las cosas y él avisa a todos.
import { buildCaceriaMapa } from './caceria_mapa.js';
import { buildPombero, createHuellas, createScreamer } from './pomberito.js';
import { applyLook, decodeLook } from './avatar.js';
import { rng } from './monte_net.js';

export const CZ = { NOCHE: 360, HUIDA: 120, INTRO: 4.5, ESPERA: 25, PERDIDO: 120, DESATAR: 3, AYUDA: 10, ESC_MAX: 12, OFR_SEG: 30, MIN: 3 };
const OFR = [{ k: 'tabaco', n: 'el tabaco', c: '#6b4a2a', ic: '🍂' }, { k: 'miel', n: 'la miel', c: '#e0a12a', ic: '🍯' }, { k: 'cana', n: 'la caña', c: '#c9d6d2', ic: '🍶' }, { k: 'charuto', n: 'el charuto', c: '#4a2e1a', ic: '🚬' }];
const CD = { silbo: 45, remo: 55, disf: 75, imit: 20, burst: 25, atrapar: 7 };   // v30: buff (casi no se cruzaba con nadie en el monte)
const fmt = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const sstep = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function createCaceria(env){
  const { THREE, scene, mp, audio, camera, canvas, mapEnv, api, monteFx } = env;
  const selfId = () => (mp.connected && mp.selfId) || 'yo';
  const myName = () => mp.playerName || 'Vos';
  const R = (a, b) => a + Math.random() * (b - a);
  const snd = (k, o = {}) => audio.monteEvent('cz', { e: k, ...o });
  const send = o => { o.t = 'cz'; mp.sendRace?.(o); };
  let reloj = 0; const cola = [];
  const later = (seg, fn) => cola.push([reloj + seg, fn]);   // como setTimeout, pero con el reloj del juego

  // ---------- DOM ----------
  const css = document.createElement('style');
  css.textContent = `
  #czLobby{position:fixed;right:16px;top:90px;width:330px;max-height:calc(100vh - 140px);overflow:auto;z-index:28;background:rgba(14,10,8,.92);color:#efe6d6;border:1px solid #6b1d14;border-radius:12px;padding:12px 14px;font:13px system-ui,Segoe UI,sans-serif;display:none;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  #czLobby h3{margin:0 0 2px;font:900 20px Georgia,serif;letter-spacing:1px;color:#e8c46a}
  #czLobby .sub{opacity:.7;font-size:12px;margin-bottom:8px}
  #czLobby .pl{display:flex;justify-content:space-between;padding:4px 6px;border-radius:6px;background:rgba(255,255,255,.05);margin:3px 0}
  #czLobby .bt{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
  #czLobby button{flex:1;min-width:90px;padding:8px 6px;border-radius:8px;border:1px solid #8a2a1c;background:#2a1410;color:#fff;font-weight:800;cursor:pointer}
  #czLobby button.on{background:#7a1d12}
  #czLobby .cd{font:900 26px Georgia,serif;text-align:center;color:#ffcf5a;margin:6px 0}
  #czLobby .k{opacity:.6;font-size:11px;margin-top:8px}
  #czLobby table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}#czLobby td{padding:3px 4px;border-bottom:1px solid rgba(255,255,255,.08);vertical-align:top}
  #czLobby .tt{display:inline-block;background:#3a1a12;border:1px solid #a33a26;border-radius:10px;padding:1px 7px;margin:2px 2px 0 0;font-size:11px;color:#ffd8a8}
  #czLobby .win{font:900 18px Georgia,serif;text-align:center;margin:4px 0 8px;color:#ffcf5a}
  #czHud{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:26;pointer-events:none;display:none;align-items:center;gap:12px;padding:8px 18px 8px 10px;border-radius:18px;background:linear-gradient(180deg,rgba(20,11,8,.86),rgba(8,5,4,.74));border:1px solid rgba(160,50,30,.5);box-shadow:0 6px 24px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,220,180,.07);color:#efe6d6;font:13px system-ui,sans-serif}
  #czHud .luna{width:46px;height:46px;border-radius:50%;position:relative;flex:none;overflow:hidden;background:radial-gradient(circle at 38% 36%,#fffaf0,#e8dcb0 52%,#a8946a);box-shadow:0 0 20px rgba(255,236,180,.35)}
  #czHud .luna i{position:absolute;inset:-1px;border-radius:50%;background:radial-gradient(circle at 60% 50%,#0d0806,#070403);transform:translateX(var(--s,-110%))}
  #czHud .luna.roja{background:radial-gradient(circle at 38% 36%,#ffd0b0,#d0452a 55%,#6a120a);box-shadow:0 0 26px rgba(255,60,30,.55)}
  #czHud .c{display:flex;flex-direction:column;align-items:center;min-width:170px}
  #czHud .ph{font:800 10px system-ui;letter-spacing:2.5px;text-transform:uppercase;color:#d9a87a}
  #czHud .t{font:900 28px Georgia,serif;font-variant-numeric:tabular-nums;line-height:1.05;text-shadow:0 2px 10px #000}
  #czHud .t.rojo{color:#ff5a3a;animation:czLat .8s infinite}
  #czHud .ofs{display:flex;gap:5px;margin-top:4px}
  #czHud .of{width:25px;height:25px;border-radius:8px;display:grid;place-items:center;font-size:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);filter:grayscale(1);opacity:.4}
  #czHud .of.llevo{filter:none;opacity:1;border-color:#e8c46a;box-shadow:0 0 9px rgba(232,196,106,.6);animation:czLat 1.2s infinite}
  #czHud .of.ok{filter:none;opacity:1;background:rgba(232,196,106,.2);border-color:#e8c46a}
  #czHud .st{font-size:12px;opacity:.92;margin-top:4px;max-width:440px;text-align:center}
  #czHud .ch{display:inline-block;padding:1px 8px;border-radius:9px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);margin:1px 2px;font-size:11px}
  #czHud .ab{font-size:10px;opacity:.38;margin-top:2px}
  #czPl{position:fixed;left:14px;top:50%;transform:translateY(-50%);z-index:26;pointer-events:none;display:none;flex-direction:column;gap:6px}
  #czPl .p{display:flex;align-items:center;gap:8px;padding:3px 10px 3px 3px;border-radius:20px;background:rgba(10,6,5,.68);border:1px solid rgba(255,255,255,.1);color:#efe6d6;font:700 12px system-ui;min-width:130px;transition:opacity .4s}
  #czPl .p b{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#3a2a20;font-size:12px;flex:none}
  #czPl .p small{margin-left:auto;font-weight:600;opacity:.8;padding-left:8px}
  #czPl .libre b{background:#e8dcc8;color:#2a1a10} #czPl .escondido b{background:#55607a;color:#fff} #czPl .perdido{border-color:#e8c46a;animation:czPulso 1s infinite} #czPl .perdido b{background:#e8c46a;color:#2a1a10}
  #czPl .fantasma{opacity:.42} #czPl .escapo b{background:#4caf50;color:#fff} #czPl .pb b{background:#7a1d12;color:#fff} #czPl .pb{border-color:rgba(160,40,25,.6)} #czPl .yo{border-color:rgba(255,255,255,.5)}
  #czPl h4{margin:0 0 2px 4px;font:800 10px system-ui;letter-spacing:2px;color:#d9a87a;opacity:.85}
  #czFeed{position:fixed;right:14px;top:96px;z-index:27;pointer-events:none;display:flex;flex-direction:column;gap:5px;align-items:flex-end;max-width:360px}
  #czFeed div{background:linear-gradient(90deg,rgba(0,0,0,0),rgba(14,8,6,.86) 16%);color:#efe6d6;font:600 13px system-ui;padding:5px 12px 5px 30px;border-radius:8px;border-right:3px solid var(--c,#a33a26);animation:czIn .35s ease-out;transition:opacity .8s,transform .8s;text-shadow:0 1px 3px #000}
  #czFeed div.out{opacity:0;transform:translateX(30px)}
  #czGrain{position:fixed;inset:-60px;z-index:23;pointer-events:none;opacity:0;display:none;mix-blend-mode:overlay}
  #czFlash{position:fixed;inset:0;z-index:25;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(255,230,220,.25),rgba(110,0,0,.9))}
  #czSk{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:26;pointer-events:none;display:none;gap:8px}
  #czSk .s{width:70px;height:72px;border-radius:14px;background:linear-gradient(180deg,rgba(28,12,9,.9),rgba(12,6,5,.88));border:1px solid #6a2418;color:#efe6d6;text-align:center;font:700 10px system-ui,sans-serif;position:relative;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.5)}
  #czSk .s .ic{display:block;font-size:25px;margin-top:10px;line-height:1}
  #czSk .s .k{position:absolute;left:6px;top:4px;font:900 11px system-ui;color:#e8c46a}
  #czSk .s .n{position:absolute;left:2px;right:2px;bottom:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #czSk .s .cd{position:absolute;inset:0;background:conic-gradient(rgba(0,0,0,.74) calc(var(--p) * 1turn),rgba(0,0,0,.12) 0);display:grid;place-items:center;font:900 21px Georgia,serif;color:#fff;text-shadow:0 1px 4px #000}
  #czSk .s.ready{border-color:#d8a84a;box-shadow:0 0 12px rgba(232,170,70,.3),0 4px 14px rgba(0,0,0,.5)}
  #czSk .s.off .ic{opacity:.35}
  @keyframes czIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
  @keyframes czPulso{50%{box-shadow:0 0 12px #e8c46a}}
  @keyframes czLat{50%{opacity:.55}}
  @keyframes czSube{from{opacity:0;transform:translateY(18px);letter-spacing:22px}to{opacity:1;transform:none}}
  #czBlack{position:fixed;inset:0;z-index:44;background:#050302;color:#efe6d6;display:none;align-items:center;justify-content:center;flex-direction:column;text-align:center;font:900 46px Georgia,serif;pointer-events:none}
  #czBlack small{font:600 18px system-ui,sans-serif;opacity:.85;margin-top:12px;max-width:80vw}
  #czBlack .img{position:absolute;inset:0;background:center 40%/auto 92% no-repeat;opacity:.14;filter:grayscale(1) contrast(1.5) brightness(.8);pointer-events:none}
  #czBlack .big{position:relative;font:900 66px Georgia,serif;letter-spacing:7px;animation:czSube 1.4s ease-out both;text-shadow:0 0 34px rgba(170,20,10,.75)}
  #czBlack.pb .big{color:#ff3a26}
  #czBlack .lin{position:relative;font:600 17px system-ui;opacity:.9;margin-top:8px;animation:czSube 1.4s .5s ease-out both}
  #czBlack .obj{position:relative;display:flex;gap:16px;margin-top:22px;animation:czSube 1.4s 1s ease-out both;flex-wrap:wrap;justify-content:center;max-width:90vw}
  #czBlack .obj div{font:600 13px system-ui;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);max-width:190px}
  #czBlack .obj b{display:block;font-size:24px;margin-bottom:3px}
  #czVig{position:fixed;inset:0;z-index:24;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(30,0,0,.92) 100%)}
  #czBar{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);width:220px;height:10px;border-radius:5px;background:rgba(0,0,0,.6);z-index:27;display:none;overflow:hidden;border:1px solid #fff4}
  #czBar i{display:block;height:100%;background:#e8c46a;width:0}
  .czAt{position:fixed;left:0;top:0;z-index:28;pointer-events:none;transform:translate(-50%,-50%);color:#ffe27a;font:800 13px Arial,sans-serif;text-shadow:0 1px 3px #000,0 0 2px #000;white-space:nowrap;text-align:center}
  .czAt b{display:block;font-size:22px;line-height:1}
  #czMsg{position:fixed;left:50%;top:30%;transform:translate(-50%,-50%);z-index:30;pointer-events:none;color:#fff;font:900 42px Georgia,serif;text-shadow:0 3px 14px #000,0 0 3px #000;text-align:center;display:none}
  #czMsg small{display:block;font:700 18px system-ui,sans-serif}
  #czMapa{position:fixed;inset:0;z-index:43;display:none;align-items:center;justify-content:center;pointer-events:none;background:rgba(0,0,0,.3)}
  #czMapa.pick{pointer-events:auto;cursor:crosshair;background:rgba(0,0,0,.55)}
  #czMapa .wrap{position:relative}
  #czMapa canvas{display:block;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.75);border:2px solid #6b1d14}
  #czMapa .tt{position:absolute;left:0;right:0;top:-40px;text-align:center;color:#efe6d6;font:900 22px Georgia,serif;text-shadow:0 2px 8px #000;white-space:nowrap}
  #czMapa .ft{position:absolute;left:0;right:0;bottom:-30px;text-align:center;color:#d9cbb0;font:600 13px system-ui,sans-serif;text-shadow:0 1px 4px #000;white-space:nowrap}
  body.nohud #czHud,body.nohud #czSk,body.nohud #czPl,body.nohud #czFeed{display:none !important}`;
  document.head.appendChild(css);
  const mk = (id, tag = 'div') => { const d = document.createElement(tag); d.id = id; document.body.appendChild(d); return d; };
  const lobbyEl = mk('czLobby'), hudEl = mk('czHud'), skEl = mk('czSk'), blackEl = mk('czBlack'), vigEl = mk('czVig'), barEl = mk('czBar'), msgEl = mk('czMsg'), mapEl = mk('czMapa');
  const plEl = mk('czPl'), feedEl = mk('czFeed'), grainEl = mk('czGrain'), flashEl = mk('czFlash');
  // granito de película: más fuerte cuanto más cerca está el Pombero
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData?.(128, 128); if (im && im.data){ for (let i = 0; i < im.data.length; i += 4){ const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData?.(im, 0, 0); } try { const u = c.toDataURL?.(); if (u) grainEl.style.backgroundImage = `url(${u})`; } catch (err) {} }
  // avisos de la partida (arriba a la derecha): se van solos
  const feed = (ic, txt, col = '#a33a26') => { if (!M || !M.mine) return; const d = document.createElement('div'); d.textContent = ic + '  ' + txt; d.style.setProperty?.('--c', col); feedEl.appendChild(d); const ch = feedEl.children; if (ch && ch.length > 5) feedEl.removeChild?.(ch[0]); setTimeout(() => d.classList?.add('out'), 6000); setTimeout(() => d.remove?.(), 6900); };
  // susto: destello rojo y la pantalla tiembla
  let shakeT = 0, flashV = 0;
  const susto = (f = 1) => { shakeT = Math.max(shakeT, .45 * f); flashV = Math.max(flashV, .75 * f); };
  barEl.innerHTML = '<i></i>';
  let msgT = 0;
  const msg = (t, sub = '', d = 2.5) => { msgEl.innerHTML = esc(t) + (sub ? `<small>${esc(sub)}</small>` : ''); msgEl.style.display = 'block'; msgT = d; };
  const POMB_IMG = new URL('../../assets/pomberito.webp', import.meta.url).href;
  let introK = '';
  const intro = rol => {
    if (introK === rol && blackEl.style.display === 'flex') return; introK = rol;
    const pb = rol === 'pb', O = pb
      ? [['🗺', 'M: mapa del monte'], ['🌀', 'R: elegí dónde aparecer'], ['😗', 'Q: silbá y velos en rojo'], ['🔔', 'Las trampas te avisan dónde están']]
      : [['🍯', 'Llevá las ofrendas al altar'], ['🪢', 'Desatá a los atrapados'], ['📿', 'Un rosario lo aturde'], ['🔥', 'G: prendé un fósforo (te delata)'], ['🚪', 'Escapá cuando suene la campana']];
    blackEl.className = pb ? 'pb' : '';
    blackEl.innerHTML = `<div class="img" style="background-image:url('${POMB_IMG}')"></div><div class="big">${pb ? 'SOS EL POMBERO' : 'SOBREVIVÍ LA NOCHE'}</div><div class="lin">${pb ? 'Cazalos a todos antes de que escapen. Ellos saben que estás.' : 'Él ya está en el monte. Si lo escuchás lejos... está cerca.'}</div><div class="obj">${O.map(([i, t]) => `<div><b>${i}</b>${esc(t)}</div>`).join('')}</div>`;
    blackEl.style.display = 'flex';
  };
  const black = (t, sub) => { introK = ''; blackEl.className = ''; if (t == null){ blackEl.style.display = 'none'; return; } blackEl.innerHTML = esc(t) + (sub ? `<small>${esc(sub)}</small>` : ''); blackEl.style.display = 'flex'; };

  // ---------- el cartel de la entrada ----------
  const { BOSQUE, inPoly } = mapEnv;
  const entrada = (() => {   // el punto del borde del bosque donde entra el camino del medio, y para dónde es "adentro"
    let best = null, bd = 1e9; const N = BOSQUE.length;
    for (let i = 0; i < N; i++){ const a = BOSQUE[i], b = BOSQUE[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((1008 - a[0]) * dx + (601 - a[1]) * dz) / l2)), x = a[0] + dx * t, z = a[1] + dz * t, d = Math.hypot(x - 1008, z - 601); if (d < bd){ bd = d; best = { x, z, tx: dx, tz: dz }; } }
    const l = Math.hypot(best.tx, best.tz) || 1; best.tx /= l; best.tz /= l; let nx = -best.tz, nz = best.tx; if (!inPoly(best.x + nx * 3, best.z + nz * 3, BOSQUE)){ nx = -nx; nz = -nz; }
    return { ...best, nx, nz };
  })();
  const CARTEL = [entrada.x - entrada.nx * 8 + entrada.tx * 6, entrada.z - entrada.nz * 8 + entrada.tz * 6];
  {
    const g = new THREE.Group(), y = api.groundY(CARTEL[0], CARTEL[1]); g.position.set(CARTEL[0], y, CARTEL[1]); g.rotation.y = Math.atan2(-entrada.nx, -entrada.nz); scene.add(g);
    const wood = new THREE.MeshLambertMaterial({ color: 0x4a3626 });
    for (const sx of [-1.1, 1.1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.16, 2.6, .16), wood); p.position.set(sx, 1.3, 0); g.add(p); }
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const c = cv.getContext('2d');
    c.fillStyle = '#3b2a1c'; c.fillRect(0, 0, 512, 300); for (let i = 0; i < 9; i++){ c.fillStyle = `rgba(0,0,0,${.1 + Math.random() * .15})`; c.fillRect(0, i * 34, 512, 2); }
    c.fillStyle = '#e8c46a'; c.textAlign = 'center'; c.font = '900 76px Georgia,serif'; c.fillText('CACERÍA', 256, 100);
    c.fillStyle = '#d9cbb0'; c.font = 'italic 700 38px Georgia,serif'; c.fillText('El Pombero sos vos', 256, 158);
    c.fillStyle = '#a33a26'; c.font = '700 26px system-ui,sans-serif'; c.fillText('3 a 12 jugadores · de noche', 256, 210);
    c.fillStyle = '#d9cbb0'; c.font = '700 24px system-ui,sans-serif'; c.fillText('Apretá E para entrar', 256, 260);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.52, .1), [wood, wood, wood, wood, new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx })]); b.position.y = 1.9; g.add(b);
    // sombrero de paja colgado de una punta
    const h = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .03, 18), new THREE.MeshLambertMaterial({ color: 0xb69a5a })); h.position.set(1.15, 2.72, .1); h.rotation.set(1.2, 0, .3); g.add(h);
    const h2 = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, .14, 12), h.material); h2.position.set(1.15, 2.78, .17); h2.rotation.set(1.2, 0, .3); g.add(h2);
  }
  const cercaDelCartel = () => Math.hypot(api.pos.x - CARTEL[0], api.pos.z - CARTEL[1]) < 3.6;

  // ---------- sala de espera ----------
  const LB = { on: false, r: 0, v: 0, mem: new Map(), cd: 0, cdOn: false, hbT: 0, lastPb: [], res: null };
  let busy = null;    // { m, pl, t } una partida en curso (aunque no juegue yo)
  const lbMine = () => ({ n: myName(), r: LB.r, v: LB.v });
  const lbSend = () => { if (LB.on) send({ k: 'lb', ...lbMine() }); };
  const lbMembers = () => {
    const now = performance.now(), out = [];
    if (LB.on) out.push([selfId(), { ...lbMine(), t: now }]);
    for (const [id, o] of LB.mem){ if (now - o.t > 5500 || (mp.connected && !mp.getPeer(id))){ LB.mem.delete(id); continue; } out.push([id, o]); }
    return out.sort((a, b) => a[0] < b[0] ? -1 : 1);
  };
  const lbHost = () => { const m = lbMembers(); return m.length ? m[0][0] : ''; };
  const minJug = () => api.isAdmin() ? 1 : CZ.MIN;
  function lbEnter(){
    if (busy){ msg('Hay una cacería en curso', 'Esperá a que termine', 2.5); return; }
    LB.on = true; LB.r = 0; LB.v = 0; lbSend(); audio.monteEvent('cz', { e: 'sala' }); drawLobby();
  }
  function lbLeave(){ if (!LB.on) return; LB.on = false; LB.res = null; send({ k: 'lbx' }); lobbyEl.style.display = 'none'; }
  function lbToggle(k){ if (!LB.on) return; LB[k] = LB[k] ? 0 : 1; lbSend(); drawLobby(); }
  function drawLobby(){
    if (!LB.on){ lobbyEl.style.display = 'none'; return; }
    const mem = lbMembers(), n = mem.length, listos = mem.filter(m => m[1].r).length;
    let h = '';
    if (LB.res) h += resultadosHtml(LB.res);
    h += `<h3>CACERÍA</h3><div class="sub">El Pombero sos vos · ${n} en la sala${n < minJug() ? ` · faltan ${minJug() - n}` : ''}</div>`;
    for (const [id, o] of mem) h += `<div class="pl"><span>${esc(o.n)}${id === selfId() ? ' (vos)' : ''}</span><span>${o.v ? '👹 ' : ''}${o.r ? '✅' : '⏳'}</span></div>`;
    if (LB.cdOn) h += `<div class="cd">Arranca en ${Math.ceil(LB.cd)}</div>`;
    else h += `<div class="sub" style="margin-top:6px">${listos}/${n} listos${n >= minJug() ? '' : ' · se necesitan ' + minJug()}</div>`;
    h += `<div class="bt"><button data-a="r" class="${LB.r ? 'on' : ''}">${LB.res ? 'Volver a jugar' : 'Listo'} (L)</button><button data-a="v" class="${LB.v ? 'on' : ''}">👹 Quiero ser el Pombero (P)</button><button data-a="x">Salir (Q)</button></div>`;
    h += `<div class="k">Podés seguir moviéndote mientras esperás. Para usar el mouse en este cartel apretá Esc.</div>`;
    lobbyEl.innerHTML = h; lobbyEl.style.display = 'block';
  }
  lobbyEl.addEventListener('click', e => { const a = e.target?.dataset?.a; if (a === 'r') lbToggle('r'); else if (a === 'v') lbToggle('v'); else if (a === 'x') lbLeave(); });
  let cdT = 0;
  function lbTick(dt){
    if (!LB.on) return;
    if ((LB.hbT -= dt) <= 0){ LB.hbT = 1.5; lbSend(); }
    const mem = lbMembers(), host = lbHost() === selfId();
    if (LB.cdOn){ LB.cd -= dt; }
    if (host && !busy){
      const ok = mem.length >= minJug() && mem.every(m => m[1].r);
      if (ok && !LB.cdOn){ LB.cdOn = true; LB.cd = 5; send({ k: 'cd', s: 5 }); }
      else if (!ok && LB.cdOn){ LB.cdOn = false; send({ k: 'cdx' }); }
      else if (ok && LB.cdOn && LB.cd <= 0){ LB.cdOn = false; arrancar(mem); }
    } else if (LB.cdOn && LB.cd < -3) LB.cdOn = false;
    if ((cdT -= dt) <= 0){ cdT = .25; drawLobby(); }
  }
  function arrancar(mem){
    const pl = mem.map(([id, o]) => [id, String(o.n).slice(0, 18)]).slice(0, 12), ids = pl.map(p => p[0]);
    const cuantos = pl.length >= 7 ? 2 : 1, vol = mem.filter(m => m[1].v).map(m => m[0]);
    let cand = vol.length ? vol : ids.slice();
    const sinUltimo = cand.filter(id => !LB.lastPb.includes(id));
    if (sinUltimo.length >= cuantos) cand = sinUltimo;
    else if (!vol.length && ids.filter(id => !LB.lastPb.includes(id)).length >= cuantos) cand = ids.filter(id => !LB.lastPb.includes(id));
    cand = cand.slice().sort(() => Math.random() - .5);
    let pb = cand.slice(0, cuantos);
    if (pl.length === 1) pb = vol.length ? [ids[0]] : [];   // prueba de un admin solo: humano, o Pombero si se ofreció
    while (pl.length > 1 && pb.length < cuantos){ const r = ids.find(id => !pb.includes(id)); if (!r) break; pb.push(r); }
    emit({ k: 'go', m: Math.random().toString(36).slice(2, 9), seed: Math.floor(Math.random() * 2 ** 31) + 1, pl, pb, solo: pl.length < CZ.MIN ? 1 : 0 });
  }

  // ---------- estado de la partida ----------
  let M = null;      // la partida en la que juego (o miro de afuera): { m, seed, pl, pb, map, ... }
  let S = null;      // estado compartido (lo decide el que manda)
  const isPb = id => !!M && M.pb.includes(id);
  const yo = () => selfId();
  const nombre = id => (M?.pl.find(p => p[0] === id) || [])[1] || mp.getPeer?.(id)?.name || 'Alguien';
  const presente = id => id === selfId() || !!(mp.connected && mp.getPeer?.(id));
  const activo = id => presente(id) && S?.P?.[id]?.s !== 'fuera';   // sigue en la partida (no se fue ni abandonó)
  const hostId = () => { if (!M) return ''; const v = M.pl.map(p => p[0]).filter(activo).sort(); return v[0] || ''; };
  const soyHost = () => hostId() === selfId();
  const humanos = () => M.pl.map(p => p[0]).filter(id => !isPb(id));
  const posDe = id => { if (id === selfId()) return { x: api.pos.x, y: api.pos.y, z: api.pos.z, f: api.facing(), sp: api.vitals().speed }; const p = mp.getPeer?.(id); return p && p.hasState ? { x: p.pos.x, y: p.pos.y, z: p.pos.z, f: p.facing || 0, sp: Math.abs(p.speed || 0) } : null; };
  const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ---------- red ----------
  function emit(o){ send(o); handle(o, selfId()); }
  function onNet(e, from){ if (e && e.t === 'cz') handle(e, from); }
  function handle(e, from){
    switch (e.k){
      case 'lb': if (from !== selfId()) LB.mem.set(from, { n: String(e.n || 'Jugador').slice(0, 18), r: e.r ? 1 : 0, v: e.v ? 1 : 0, t: performance.now() }); return;
      case 'lbx': LB.mem.delete(from); return;
      case 'cd': if (LB.on){ LB.cdOn = true; LB.cd = +e.s || 5; } return;
      case 'cdx': LB.cdOn = false; return;
      case 'go': empezar(e); return;
    }
    if (!M || e.m !== M.m) { if (e.k === 'st' && busy && e.m === busy.m) busy.t = performance.now(); if (e.k === 'fin' && busy && e.m === busy.m) terminarAfuera(); return; }
    switch (e.k){
      case 'st': if (from !== selfId() && from === hostId()) aplicarSnap(e); busy && (busy.t = performance.now()); return;
      case 'rq': if (soyHost()) pedido(e, from); return;
      case 'ev': evento(e); return;
      case 'fx': efecto(e, from); return;
      case 'ps': if (from !== selfId()) M.ps.set(from, { h: e.h ? 1 : 0, d: String(e.d || ''), st: e.st ? 1 : 0, rm: e.rm ? 1 : 0, t: performance.now() }); return;
      case 'sx': if (soyHost() && e.s) { M.HS[from] = e.s; } return;
      case 'fin': mostrarFin(e); return;
    }
  }
  const pedir = o => { const e = { k: 'rq', m: M.m, ...o }; if (soyHost()) pedido(e, selfId()); else send(e); };
  const avisar = o => emit({ k: 'ev', m: M.m, ...o });
  const fx = o => emit({ k: 'fx', m: M.m, ...o });

  // ---------- empezar ----------
  function empezar(e){
    LB.cdOn = false;
    const mine = e.pl.some(p => p[0] === selfId());
    busy = { m: e.m, pl: e.pl, t: performance.now() };
    if (M) limpiar();
    const map = buildCaceriaMapa(mapEnv, e.seed >>> 0);
    M = { m: e.m, seed: e.seed >>> 0, pl: e.pl, pb: e.pb, solo: !!e.solo, map, mine, ps: new Map(), HS: {}, t: 0, pbM: new Map(), tags: new Map(), sil: [], rip: [], marks: [], atM: new Map(), fin: false };
    const R0 = rng(M.seed ^ 0x5bd1e995);
    // ofrendas: en lugares distintos (casi siempre en los lugares nuevos); rosarios: 25 % en cada escondite posible
    const nOf = e.pl.length >= 6 ? 4 : 3, sp = map.spots.filter(s => !s.ros).slice();
    const tomarSpot = pref => { const L = sp.filter(s => pref ? s.lugar : !s.lugar); const arr = L.length ? L : sp; const s = arr[Math.floor(R0() * arr.length)]; sp.splice(sp.indexOf(s), 1); return s; };
    const of = []; for (let i = 0; i < nOf; i++){ const s = tomarSpot(R0() < .35); of.push({ s: 0, by: '', x: s.x, y: s.y, z: s.z }); }
    const rosC = [...map.spots.filter(s => s.ros)]; while (rosC.length < 24 && sp.length) rosC.push(tomarSpot(R0() < .3));
    M.ros = rosC.filter(s => of.every(o => Math.hypot(o.x - s.x, o.z - s.z) > 3)).slice(0, 24).filter(() => R0() < .3).slice(0, 7).map(s => ({ x: s.x, y: s.y, z: s.z }));
    // fósforos: cajitas sueltas (cada una trae 2); desde el principio
    M.fos = sp.slice().filter(s => of.every(o => Math.hypot(o.x - s.x, o.z - s.z) > 3) && M.ros.every(r => Math.hypot(r.x - s.x, r.z - s.z) > 3)).filter(() => R0() < .22).slice(0, 10).map(s => ({ x: s.x + .5, y: s.y, z: s.z + .3 }));
    M.luz = new Map();
    M.altOrden = [0, 1, 2];
    S = { ph: 'intro', tl: CZ.INTRO, el: 0, of, alt: Math.floor(R0() * 3), ros: 0, ex: 0, fur: 0, P: {}, ord: [], allOf: 0, cep: [], fos: 0 };
    for (const [id] of e.pl) S.P[id] = { s: 'libre', c: 0, pt: 0, tr: -1, ro: 0, es: -1, fo: 0 };
    construirObjetos();
    // los que no juegan y quedaron adentro del cercado: afuera, al lado de la tranquera
    if (!mine){
      if (map.dentro(api.pos.x, api.pos.z) && api.state().onFoot){ const [x, z] = map.afuera(0); api.place(x, z, 0); }
      return;
    }
    lbLeave(); LB.res = null;
    entrarComoJugador();
  }
  function terminarAfuera(){ busy = null; if (M && !M.mine) limpiar(); }

  // ---------- objetos de la partida (ofrendas, rosarios, altar, cuerdas, marcas) ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const glow = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); sp.scale.set(s, s, 1); return sp; };
  const objs = new THREE.Group(); scene.add(objs);
  function construirObjetos(){
    objs.clear();
    M.ofM = S.of.map((o, i) => {
      const g = new THREE.Group(), d = OFR[i];
      if (d.k === 'tabaco'){ g.add(new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .18, 8), new THREE.MeshLambertMaterial({ color: 0x5d4027 }))); const t = new THREE.Mesh(new THREE.BoxGeometry(.24, .05, .2), new THREE.MeshLambertMaterial({ color: 0x3e2a18 })); t.position.y = -.08; g.add(t); }
      else if (d.k === 'miel'){ const f = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .17, 10), new THREE.MeshLambertMaterial({ color: 0xd9901c, transparent: true, opacity: .9 })); g.add(f); const tp = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, .04, 10), new THREE.MeshLambertMaterial({ color: 0x8a6a3a })); tp.position.y = .1; g.add(tp); }
      else if (d.k === 'cana'){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .28, 8), new THREE.MeshLambertMaterial({ color: 0xbfd2c8, transparent: true, opacity: .75 })); g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .1, 6), b.material); c.position.y = .18; g.add(c); }
      else { const c = new THREE.Mesh(new THREE.CylinderGeometry(.02, .025, .22, 6), new THREE.MeshLambertMaterial({ color: 0x4a2e1a })); c.rotation.z = Math.PI / 2; g.add(c); const t = new THREE.Mesh(new THREE.BoxGeometry(.3, .04, .16), new THREE.MeshLambertMaterial({ color: 0x5a4a3a })); t.position.y = -.04; g.add(t); }
      const gl = glow(new THREE.Color(d.c).lerp(new THREE.Color(0xffd27a), .6), 1.1); gl.position.y = .1; g.add(gl); g.userData.gl = gl;
      g.position.set(o.x, o.y + .12, o.z); objs.add(g); return g;
    });
    M.rosM = M.ros.map(r => { const g = new THREE.Group(); const cuentas = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 5, 18), new THREE.MeshLambertMaterial({ color: 0xd9d4c9 })); cuentas.rotation.x = Math.PI / 2; g.add(cuentas);
      const cr = new THREE.Mesh(new THREE.BoxGeometry(.03, .1, .01), cuentas.material); cr.position.set(0, .0, .16); cr.rotation.x = Math.PI / 2; g.add(cr); const gl = glow(0xcfe6ff, .5); g.add(gl); g.userData.gl = gl; g.position.set(r.x, r.y + .05, r.z); g.visible = false; objs.add(g); return g; });
    M.fosM = M.fos.map(f => { const g = new THREE.Group(); const cj = new THREE.Mesh(new THREE.BoxGeometry(.11, .025, .065), new THREE.MeshLambertMaterial({ color: 0xc8302a })); g.add(cj);
      const tp = new THREE.Mesh(new THREE.BoxGeometry(.09, .026, .05), new THREE.MeshLambertMaterial({ color: 0xe8d04a })); tp.position.y = .002; g.add(tp); const gl = glow(0xffc070, .45); gl.position.y = .05; g.add(gl); g.userData.gl = gl;
      g.position.set(f.x, f.y + .02, f.z); g.rotation.y = R(0, 6); objs.add(g); return g; });
    // llamitas de fósforo: se ven de lejos (la luz te delata) y alumbran alrededor
    M.llamas = [0, 1].map(() => { const g = new THREE.Group(), l = new THREE.PointLight(0xffa040, 0, 12, 1.6); g.add(l); const sp = glow(0xffb050, 1.4); g.add(sp); const nu = glow(0xff7a20, 3.2); nu.material.opacity = .35; g.add(nu); g.userData = { l, sp, nu }; sp.visible = nu.visible = false; objs.add(g); return g; });
    // altar: una cruz de palo con cintas rojas, velas y un platito para las ofrendas
    M.altM = M.map.altares.map(a => {
      const g = new THREE.Group(), w = new THREE.MeshLambertMaterial({ color: 0x3a2a1c }), red = new THREE.MeshLambertMaterial({ color: 0xa01212, side: THREE.DoubleSide });
      const p = new THREE.Mesh(new THREE.BoxGeometry(.18, 2.6, .18), w); p.position.y = 1.3; g.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, .16, .16), w); b.position.y = 2; g.add(b);
      for (let k = 0; k < 7; k++){ const c = new THREE.Mesh(new THREE.PlaneGeometry(.1, R(.6, 1.1)), red); c.position.set(R(-.6, .6), 1.6 + R(0, .4), R(-.05, .05)); c.rotation.set(0, R(0, 3), R(-.3, .3)); g.add(c); }
      const mesa = new THREE.Mesh(new THREE.BoxGeometry(1.2, .5, .7), new THREE.MeshLambertMaterial({ color: 0x5a4a3a })); mesa.position.set(0, .25, .55); g.add(mesa);
      const velas = []; for (let k = 0; k < 5; k++){ const v = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .16, 6), new THREE.MeshLambertMaterial({ color: 0xe8dcc0 })); v.position.set(-.45 + k * .22, .58, .4 + (k % 2) * .25); g.add(v); const f = glow(0xffa53a, .45); f.position.set(v.position.x, .72, v.position.z); g.add(f); velas.push(f); }
      const halo = glow(0xff8a2a, 5); halo.position.set(0, 1.2, .5); g.add(halo);
      const dejadas = new THREE.Group(); dejadas.position.set(0, .52, .55); g.add(dejadas);
      g.position.set(a.x, a.y, a.z); g.visible = false; objs.add(g); return { g, velas, halo, dejadas };
    });
    M.sogas = new Map();
  }

  // ---------- el Pombero (modelo para cada uno) ----------
  const huellas = createHuellas(THREE, scene, (x, z) => api.groundY(x, z), 90);
  const screamer = createScreamer();
  const tocGeo = new THREE.CylinderGeometry(.42, .55, .9, 9), tocMat = new THREE.MeshLambertMaterial({ color: 0x4d3e30 });
  function pbModel(id){
    let o = M.pbM.get(id); if (o) return o;
    const P = buildPombero(THREE); P.g.scale.setScalar(1.35); scene.add(P.g);
    const toc = new THREE.Group(); const tm = new THREE.Mesh(tocGeo, tocMat); tm.position.y = .45; toc.add(tm);
    const corte = new THREE.Mesh(new THREE.CircleGeometry(.42, 9), new THREE.MeshLambertMaterial({ color: 0x8a7458 })); corte.rotation.x = -Math.PI / 2; corte.position.y = .905; toc.add(corte);
    const ojos = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffcf5a, fog: false })); e.position.set(s * .08, .62, .5); toc.add(e); return e; });
    toc.visible = false; scene.add(toc);
    const remo = remolino();
    o = { P, toc, ojos, remo, lx: null, lz: 0, last: null, vis: 1, d: '', look: null, tag: null, stunT: 0 };
    M.pbM.set(id, o); return o;
  }
  // remolino de hojas secas
  function remolino(){
    const n = 70, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({ length: n }, () => [Math.random() * 6.28, R(.3, 2), R(0, 3.2), R(2, 6)]);
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x8a6a3a, size: .14, transparent: true, opacity: .95 })); pts.visible = false; pts.frustumCulled = false; scene.add(pts);
    let T = 0, on = 0;
    return { pts, start(x, y, z, dur = 2.2){ pts.position.set(x, y, z); T = 0; on = dur; pts.visible = true; },
      update(dt){ if (on <= 0){ pts.visible = false; return; } T += dt; on -= dt;
        for (let i = 0; i < n; i++){ const [a, r, h, w] = seed[i], ang = a + T * w, rr = r * (1 - Math.min(1, T / 3) * .3); p[i * 3] = Math.cos(ang) * rr; p[i * 3 + 1] = (h + T * 1.4) % 3.4; p[i * 3 + 2] = Math.sin(ang) * rr; }
        geo.attributes.position.needsUpdate = true; pts.material.opacity = Math.min(1, on * 2); } };
  }
  const tagSprite = (txt) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = 'rgba(10,14,20,.7)'; x.beginPath(); x.roundRect(4, 8, 248, 48, 18); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 28px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 33);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(1.6, .4, 1); scene.add(sp); return sp;
  };

  // ---------- marcas que solo ve el Pombero: siluetas rojas, ondas, desatando ----------
  const rojoMat = new THREE.MeshBasicMaterial({ color: 0xff1a1a, transparent: true, opacity: .6, depthTest: false, depthWrite: false, fog: false });
  const silGeo = (() => { const a = new THREE.CapsuleGeometry(.28, 1.05, 3, 8).translate(0, .82, 0), b = new THREE.SphereGeometry(.2, 8, 6).translate(0, 1.72, 0); return [a, b]; })();
  function silueta(x, y, z){ const g = new THREE.Group(); for (const geo of silGeo){ const m = new THREE.Mesh(geo, rojoMat.clone()); m.renderOrder = 999; g.add(m); } g.position.set(x, y, z); scene.add(g); M.sil.push({ g, t: 4 }); }
  const ondaGeo = new THREE.RingGeometry(.8, 1, 28).rotateX(-Math.PI / 2);
  function onda(x, y, z){ const m = new THREE.Mesh(ondaGeo, rojoMat.clone()); m.renderOrder = 999; m.position.set(x, y + .1, z); scene.add(m); M.rip.push({ m, t: 0 }); }
  function marca(x, z, t = 1.6){ const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 30, 10, 1, true), rojoMat.clone()); m.renderOrder = 999; m.position.set(x, api.groundY(x, z) + 15, z); scene.add(m); M.marks.push({ m, t }); }

  // ---------- yo jugando ----------
  const ME = { rol: '', cd: { silbo: 0, remo: 0, disf: 0, imit: 0, burst: 0, atrapar: 0 }, hid: 0, hidT: 0, rehide: 0, burstT: 0, disf: '', disfT: 0, remoT: 0, noHab: 0, stun: 0, esperaT: 0, holdT: 0, holdId: '', desT: 0, ayudaT: 0, salioHideT: 99, escCd: 0, stAcc: 0, ondaT: 0, tinT: 0, ramT: 0, latT: 0, escapePed: false, arriba: false, st: null, enganos: [], psT: 0, lastPos: null, visit: new Set(), cepoT: 0, trq: {}, tp: null, cepos: {}, remoDest: null };
  function entrarComoJugador(){
    ME.rol = isPb(yo()) ? 'pb' : 'hu';
    Object.assign(ME, { spec: "", hid: 0, hidT: 0, rehide: 0, burstT: 0, disf: '', disfT: 0, remoT: 0, noHab: 0, stun: 0, holdT: 0, holdId: '', ayudaT: 15, salioHideT: 99, escCd: 0, escapePed: false, arriba: false, enganos: [], lastPos: null, visit: new Set(), cepoT: 0, trq: {}, tp: null, cepos: {}, remoDest: null });
    MP.pings = []; MP.base = null;
    for (const k in ME.cd) ME.cd[k] = 0;
    ME.st = { dist: 0, idle: 0, chased: 0, near: 0, stalk: 0, eng: 0, abr: 0, hideT: 0, treeT: 0, vis: 0, rosHeld: 0, ayudas: 0, silbos: 0, remos: 0 };
    api.prepare();
    api.setHour(23.2); api.setCamMax?.(5.5);   // la cámara no se puede alejar tanto (desde afuera del cerco se veía todo)
    monteFx.state.cz = ME.rol === 'pb' ? { near: 5, far: 52, col: 0x1c241a } : { near: 2, far: 24, col: null };
    if (ME.rol === 'pb'){ api.setFootCfg(pbCfg()); canvas.style.filter = 'sepia(.8) hue-rotate(38deg) saturate(1.25) brightness(1.65) contrast(1.08)'; }
    else api.setFootCfg(null);
    for (const [id] of M.pl) if (id !== yo()) mp.setPeerHidden?.(id, true);   // sin los nombres de siempre: se ven de cerca (más abajo)
    const sp = ME.rol === 'pb' ? M.map.pombero : M.map.salida, k = M.pl.findIndex(p => p[0] === yo());
    const a = k * 2.399, rr = ME.rol === 'pb' ? 0 : 1.5 + (k % 3);
    api.place(sp[0] + Math.sin(a) * rr, sp[1] + Math.cos(a) * rr, Math.atan2(M.map.SAL[0].nx, M.map.SAL[0].nz));
    hudEl.style.display = 'flex'; plEl.style.display = 'flex'; grainEl.style.display = ME.rol === 'pb' ? 'none' : 'block'; feedEl.innerHTML = '';
    skEl.style.display = ME.rol === 'pb' ? 'flex' : 'none';
    snd('inicio');
    screamer.prep();
  }
  function salirComoJugador(){
    api.setFootCfg(null); api.setFoot(1, false); api.setHideMe(false); api.setHour(null);
    canvas.style.filter = ''; monteFx.state.cz = null; api.setCamMax?.(null); api.setSpec?.(null); ME.spec = '';
    mp.unhideAll?.();
    hudEl.style.display = 'none'; skEl.style.display = 'none'; vigEl.style.opacity = 0; barEl.style.display = 'none'; black(null);
    plEl.style.display = 'none'; grainEl.style.display = 'none'; grainEl.style.opacity = 0; flashEl.style.opacity = 0; canvas.style.transform = ''; shakeT = flashV = 0; ME.filt = '';
    mapaCerrar();
    ME.rol = '';
  }
  // mantener X 2 s: abandonar la partida (los demás siguen)
  let abT = 0;
  function abandonar(){
    if (!M || !M.mine) return;
    pedir({ a: 'aband' });
    const [x, z] = CARTEL; limpiar(); busy = null; LB.on = false; drawLobby?.();
    api.place(x + R(-2, 2), z + R(-2, 2), 0);
    msg('Abandonaste la Cacería', 'Los demás siguen jugando', 3);
  }
  function limpiar(){
    if (!M) return;
    if (M.mine && ME.rol) salirComoJugador();
    for (const [id, o] of M.pbM){ scene.remove(o.P.g); scene.remove(o.toc); scene.remove(o.remo.pts); if (o.tag) scene.remove(o.tag); const p = mp.getPeer?.(id); if (p && p.lookSig && o.look) applyLook(THREE, env.lam, p.avatar, decodeLook(p.lookSig)); }
    for (const [, t] of M.tags) scene.remove(t);
    for (const s of M.sil) scene.remove(s.g); for (const r of M.rip) scene.remove(r.m); for (const m of M.marks) scene.remove(m.m);
    for (const [, s] of M.sogas) scene.remove(s);
    for (const [, a] of M.atM){ scene.remove(a.haz); a.el.remove?.(); }
    huellas.clear();
    objs.clear();
    try { M.map.dispose(); } catch (err) { console.warn('[caceria]', err); }
    M = null; S = null;
  }

  // ---------- lo que decide el que manda ----------
  let snapT = 0;
  function snap(){ return { k: 'st', m: M.m, ph: S.ph, tl: +S.tl.toFixed(1), el: +S.el.toFixed(1), of: S.of.map(o => [o.s, o.by, +o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2)]), alt: S.alt, ros: S.ros, ex: S.ex, fur: S.fur, allOf: S.allOf, P: S.P, ord: S.ord, cep: S.cep, fos: S.fos }; }
  function aplicarSnap(e){
    const prevEx = S.ex;
    S.ph = e.ph; S.tl = +e.tl; S.el = +e.el; S.alt = e.alt | 0; S.ros = e.ros | 0; S.ex = e.ex | 0; S.fur = e.fur | 0; S.allOf = e.allOf | 0; S.ord = e.ord || [];
    if (Array.isArray(e.of)) e.of.forEach((o, i) => { if (S.of[i]) Object.assign(S.of[i], { s: o[0], by: o[1], x: o[2], y: o[3], z: o[4] }); });
    if (e.P) for (const id in e.P) S.P[id] = { ...S.P[id], ...e.P[id] };
    S.fos = e.fos | 0;
    if (Array.isArray(e.cep)) for (const i of e.cep) if (!S.cep.includes(i)){ S.cep.push(i); M.map.cerrarCepo(i); }
    for (let k = 0; k < 2; k++) if ((S.ex & (1 << k)) && !(prevEx & (1 << k))) M.map.abrir(k);
  }
  const H = () => (M.H ||= {});   // datos que junta el que manda para las estadísticas
  const hst = id => (H()[id] ||= { rescates: 0, rescatado: 0, entregas: 0, caidas: 0, rosU: 0, heroe: 0, casi: 0, escT: -1, salida: -1, atrapadas: 0, emb: 0, disfC: 0, expul: 0, aturd: 0, engano: 0, primero: 0, cepos: 0, campanas: 0, ramas: 0, trampaC: 0 });
  function pedido(e, from){
    if (!S || M.fin) return;
    const P = S.P[from], pf = posDe(from);
    switch (e.a){
      case 'fos': { const f = M.fos[e.i]; if (!P || P.s !== 'libre' || !f || (S.fos & (1 << e.i)) || (P.fo || 0) >= 4 || !pf || Math.hypot(pf.x - f.x, pf.z - f.z) > 3.5) return; avisar({ e: 'fos', i: e.i, id: from }); return; }
      case 'luz': { if (!P || P.s !== 'libre' || !(P.fo > 0) || !pf) return; H().fos ||= {}; H().fos[from] = (H().fos[from] || 0) + 1; avisar({ e: 'luz', id: from, x: +pf.x.toFixed(1), z: +pf.z.toFixed(1) }); return; }
      case 'aband': { if (P && P.s !== 'fuera') avisar({ e: 'fuera', id: from }); return; }
      case 'catch': {
        if (!isPb(from) || S.ph !== 'noche' && S.ph !== 'huida') return;
        const v = S.P[e.id], pv = posDe(e.id); if (!v || v.s !== 'libre' || !pv || !pf || dist2(pf, pv) > 4.5) return;
        M.lastCatch ||= {}; if (M.t - (M.lastCatch[from] ?? -99) < CD.atrapar - .5) return;
        M.lastCatch[from] = M.t;
        atrapar(e.id, from, pv, e);
        return;
      }
      case 'pull': {
        if (!isPb(from)) return; const ec = M.map.escondites[e.i]; if (!ec || !pf || Math.hypot(pf.x - ec.x, pf.z - ec.z) > 4) return;
        const quien = Object.keys(S.P).find(id => S.P[id].s === 'escondido' && S.P[id].es === e.i);
        if (quien){ M.lastCatch ||= {}; M.lastCatch[from] = M.t; atrapar(quien, from, { x: ec.x, z: ec.z }, { saco: 1 }); }
        else avisar({ e: 'vacio', i: e.i });
        return;
      }
      case 'take': { const o = S.of[e.i]; if (!P || P.s !== 'libre' || !o || (o.s !== 0 && o.s !== 2) || S.of.some(q => q.s === 1 && q.by === from)) return; avisar({ e: 'tomo', i: e.i, id: from }); return; }
      case 'deliver': {
        const i = S.of.findIndex(q => q.s === 1 && q.by === from), a = M.map.altares[S.alt]; if (i < 0 || !a || !pf || Math.hypot(pf.x - a.x, pf.z - a.z) > 5) return;
        const otros = [0, 1, 2].filter(k => k !== S.alt), alt = otros[Math.floor(Math.random() * otros.length)];
        hst(from).entregas++;
        const todas = S.of.every((q, k) => k === i || q.s === 3);
        avisar({ e: 'entrego', i, id: from, alt, tl: S.ph === 'noche' ? Math.max(0, S.tl - CZ.OFR_SEG) : S.tl, todas: todas ? 1 : 0 });
        if (todas && S.ph === 'noche') abrirSalidas(true);
        return;
      }
      case 'ros': { const r = M.ros[e.i]; if (!P || P.s !== 'libre' || !r || (S.ros & (1 << e.i)) || P.ro || S.el < 60) return; avisar({ e: 'ros', i: e.i, id: from }); return; }
      case 'usoRos': {
        if (!P || !P.ro || P.s !== 'libre' || !pf) return;
        const pb = M.pb.find(id => { const q = posDe(id); return q && dist2(q, pf) < 7.5; }); if (!pb) return;
        hst(from).rosU++; hst(pb).aturd++;
        const q = posDe(pb); avisar({ e: 'usoRos', id: from, pb, x: pf.x, z: pf.z, dx: q.x - pf.x, dz: q.z - pf.z });
        return;
      }
      case 'hide': { const ec = M.map.escondites[e.i]; if (!P || P.s !== 'libre' || !ec || Object.values(S.P).some(q => q.s === 'escondido' && q.es === e.i)) return; avisar({ e: 'esc', id: from, i: e.i }); M.escT ||= {}; M.escT[from] = 0; return; }
      case 'unhide': if (P && P.s === 'escondido') avisar({ e: 'sale', id: from, i: P.es }); return;
      case 'desata': { M.desat ||= {}; M.desat[from] = M.t; return; }
      case 'free': {
        const v = S.P[e.id], pv = posDe(e.id); if (!P || P.s !== 'libre' || !v || v.s !== 'perdido' || !pv || !pf || dist2(pv, pf) > 4) return;
        hst(from).rescates++; hst(e.id).rescatado++; avisar({ e: 'liberado', id: e.id, by: from }); return;
      }
      case 'escape': {
        if (!P || P.s !== 'libre' || !(S.ex & (1 << e.s)) || !pf) return; const s = M.map.SAL[e.s]; if (Math.hypot(pf.x - s.x, pf.z - s.z) > 8) return;
        hst(from).escT = S.tl; hst(from).salida = e.s; avisar({ e: 'escapo', id: from, s: e.s }); return;
      }
      case 'trampa': {
        if (!P || P.s !== 'libre' || !pf || (S.ph !== 'noche' && S.ph !== 'huida')) return;
        const T = M.map.trampas; M.trT ||= {};
        const key = e.tk + e.i, ult = M.trT[key] ?? -99, i = e.i | 0;
        if (e.tk === 'c'){ const c = T.cepos[i]; if (!c || S.cep.includes(i) || Math.hypot(pf.x - c.x, pf.z - c.z) > 3) return; hst(from).cepos++; avisar({ e: 'trampa', tk: 'c', i, id: from, x: +c.x.toFixed(1), z: +c.z.toFixed(1) }); }
        else if (e.tk === 'h'){ const h = T.hilos[i]; if (!h || M.t - ult < 2.5 || Math.hypot(pf.x - (h.ax + h.bx) / 2, pf.z - (h.az + h.bz) / 2) > h.L / 2 + 4) return; M.trT[key] = M.t; hst(from).campanas++; avisar({ e: 'trampa', tk: 'h', i, id: from, x: +pf.x.toFixed(1), z: +pf.z.toFixed(1) }); }
        else if (e.tk === 'r'){ const r = T.ramas[i]; if (!r || M.t - ult < 3 || Math.hypot(pf.x - r.x, pf.z - r.z) > r.r + 4) return; M.trT[key] = M.t; hst(from).ramas++; avisar({ e: 'trampa', tk: 'r', i, id: from, x: +pf.x.toFixed(1), z: +pf.z.toFixed(1) }); }
        return;
      }
      case 'expul': { if (!isPb(from)) return; hst(from).expul++; avisar({ e: 'expulsa', pb: from, s: Math.floor(Math.random() * 1e9) }); return; }
      case 'eng': { if (e.pb && isPb(e.pb)) hst(e.pb).engano++; return; }
    }
  }
  function atrapar(id, by, pv, e = {}){
    const v = S.P[id], n = v.c + 1;
    const hs = hst(by), hv = hst(id); hs.atrapadas++; if (e.emb) hs.emb++; if (e.dz) hs.disfC++; if (e.cep) hs.trampaC++;
    if (S.of.some(o => o.s === 1 && o.by === id)) hv.caidas++;
    if (!S.ord.length) hv.primero = 1;
    if (M.desat && M.t - (M.desat[id] ?? -99) < 1.5) hv.heroe = 1;
    if (S.ph === 'huida' && M.map.SAL.some((s, k) => (S.ex & (1 << k)) && Math.hypot(pv.x - s.x, pv.z - s.z) < 20)) hv.casi = 1;
    // el árbol donde lo atan: uno de los del monte de esta partida, lejos del Pombero
    let tr = -1, x = pv.x, z = pv.z;
    const A = M.map.arboles, pbs = M.pb.map(posDe).filter(Boolean);
    for (let k = 0; k < 60 && A.length; k++){ const i = Math.floor(Math.random() * A.length), a = A[i]; if (pbs.every(q => Math.hypot(q.x - a.x, q.z - a.z) > 60)){ tr = i; break; } }
    if (tr < 0 && A.length) tr = Math.floor(Math.random() * A.length);
    if (tr >= 0){ const a = A[tr]; x = a.x + a.r + .45; z = a.z; }
    avisar({ e: 'atrapado', id, by, n, px: +pv.x.toFixed(2), pz: +pv.z.toFixed(2), x: +x.toFixed(2), z: +z.toFixed(2), tr, saco: e.saco ? 1 : 0 });
  }
  function abrirSalidas(todas){
    const ex = todas ? 3 : [1, 2, 3][Math.floor(Math.random() * 3)];
    avisar({ e: 'fase', ph: 'huida', tl: CZ.HUIDA, ex, fur: todas ? 0 : 1, allOf: todas ? 1 : 0 });
  }
  function hostTick(dt){
    if (M.fin) return;
    if (S.ph === 'intro' && S.tl <= 0) avisar({ e: 'fase', ph: 'noche', tl: CZ.NOCHE, ex: 0, fur: 0 });
    else if (S.ph === 'noche' && S.tl <= 0) abrirSalidas(false);
    else if (S.ph === 'huida' && S.tl <= 0) return terminar('tiempo');
    for (const id in S.P){
      const P = S.P[id];
      if (P.s === 'perdido' && P.pt <= 0) avisar({ e: 'fantasma', id });
      if (P.s === 'escondido'){ M.escT ||= {}; M.escT[id] = (M.escT[id] || 0) + dt; if (M.escT[id] > CZ.ESC_MAX + .3) avisar({ e: 'sale', id, i: P.es, forz: 1 }); }
      if (!presente(id) && P.s !== 'fuera' && P.s !== 'escapo' && P.s !== 'fantasma') avisar({ e: 'fuera', id });
    }
    if (S.ph === 'noche' || S.ph === 'huida'){
      const hum = humanos(), vivos = hum.filter(id => S.P[id].s === 'libre' || S.P[id].s === 'escondido');
      const pbs = M.pb.filter(activo);
      if (!M.solo){
        if (!pbs.length) return terminar('sinPombero');
        if (!vivos.length && hum.length) return terminar('todos');
      } else if (!pbs.length && !hum.filter(presente).length) return terminar('todos');
    }
    if ((snapT -= dt) <= 0){ snapT = .5; send(snap()); }
  }
  function terminar(por){
    if (M.fin) return; M.fin = true;
    send({ k: 'ev', m: M.m, e: 'fin0' }); evento({ e: 'fin0' });
    later(1.4, () => { if (!M) return; const r = resultados(por); emit({ k: 'fin', m: M.m, ...r }); });
  }

  // ---------- eventos (los aplican todos igual) ----------
  function evento(e){
    if (!S) return;
    const mio = e.id === yo();
    switch (e.e){
      case 'fase': {
        S.ph = e.ph; S.tl = +e.tl; S.ex = e.ex | 0; S.fur = e.fur | 0; if (e.allOf) S.allOf = 1;
        if (e.ph === 'noche'){ S.el = 0; if (M.mine){ ME.esperaT = ME.rol === 'pb' ? CZ.ESPERA : 0; black(null); msg(ME.rol === 'pb' ? 'Esperá...' : '¡Escondete!', ME.rol === 'pb' ? 'Los humanos se están dispersando' : `El Pombero sale en ${CZ.ESPERA} segundos`, 3); } }
        if (e.ph === 'huida'){
          for (let k = 0; k < 2; k++) if (S.ex & (1 << k)) M.map.abrir(k);
          M.salT = M.t;
          snd('campana');
          if (M.mine){ const q = S.ex === 3 ? 'la tranquera y el puente de fierro' : S.ex === 1 ? 'la tranquera' : 'el puente de fierro';
            msg(S.ex === 3 && S.allOf ? '¡Las ofrendas lo calmaron!' : '¡Sonó la campana!', ME.rol === 'pb' ? (S.fur ? `Se abrió ${q}. Estás furioso: más rápido y silbás más seguido` : `Se abrió ${q}`) : `Se abrió ${q}: tenés 2 minutos para escapar`, 4); }
        }
        return;
      }
      case 'atrapado': {
        const P = S.P[e.id]; if (!P) return;
        P.c = e.n; P.s = e.n >= 2 ? 'fantasma' : 'perdido'; P.pt = CZ.PERDIDO; P.tr = e.tr; if (P.s === 'fantasma') P.ro = 0;
        S.ord.push(e.id);
        S.of.forEach(o => { if (o.s === 1 && o.by === e.id){ o.s = 2; o.by = ''; o.x = +e.px; o.z = +e.pz; o.y = api.groundY(o.x, o.z); } });
        if (e.saco) snd('puerta', { x: +e.px, z: +e.pz });
        if (mio){
          screamer.show(); audio.monteEvent('pb', { e: 'trampa', x: api.pos.x, z: api.pos.z, s: 7, yo: true }); navigator.vibrate?.([300, 60, 500]);
          later(.9, () => {
            if (!M || !S) return;
            api.setHideMe(false);
            if (P.s === 'perdido'){ api.place(+e.x, +e.z, R(0, 6)); api.setFoot(0, true); ME.ayudaT = 3; msg('Te atrapó el Pombero', 'Quedaste atado a un árbol: gritá "¡ayuda!" y esperá que te desaten', 4); }
            else { api.setFoot(1.4, false); msg('Te llevó el Pombero', 'Sos un fantasma: mirá cómo termina', 4); }
          });
        } else if (M.mine) { snd('grito', { x: +e.px, z: +e.pz }); feed(e.n >= 2 ? '💀' : '🪢', `${nombre(e.id)} ${e.n >= 2 ? 'se lo llevó el Pombero' : 'quedó atado a un árbol'}`, e.n >= 2 ? '#8a1010' : '#e8c46a'); if (e.by === yo()) msg('¡Lo atrapaste!', `${nombre(e.id)} ${e.n >= 2 ? 'ya no vuelve' : 'quedó atado a un árbol'}`, 2.2); }
        return;
      }
      case 'liberado': { const P = S.P[e.id]; if (!P) return; P.s = 'libre'; P.pt = 0; snd('soga', posDe(e.id) || {});
        if (mio){ api.setFoot(1, false); msg('¡Te desataron!', `${nombre(e.by)} te rescató`, 2.5); } else if (e.by === yo()) msg('¡Lo desataste!', '', 1.8);
        if (!mio) feed('✂️', `${nombre(e.by)} desató a ${nombre(e.id)}`, '#7ad07a'); return; }
      case 'fantasma': { const P = S.P[e.id]; if (!P) return; P.s = 'fantasma'; P.ro = 0; if (!mio) feed('👻', `Nadie desató a ${nombre(e.id)}: se lo llevó`, '#8a1010'); if (mio){ api.setFoot(1.4, false); msg('Se te pasó el tiempo', 'Te llevó el Pombero: sos un fantasma', 3.5); } return; }
      case 'fuera': { const P = S.P[e.id]; if (P) P.s = 'fuera'; if (e.id !== yo()) feed('🚪', `${nombre(e.id)} abandonó`, '#777'); return; }
      case 'tomo': { const o = S.of[e.i]; if (!o) return; o.s = 1; o.by = e.id; if (mio) msg(`Agarraste ${OFR[e.i].n}`, 'Llevala al altar (las velas)', 2.4); snd('tintin', { x: o.x, z: o.z }); return; }
      case 'entrego': { const o = S.of[e.i]; if (!o) return; o.s = 3; o.by = e.id; S.alt = e.alt | 0; S.tl = +e.tl;
        const n = S.of.filter(q => q.s === 3).length;
        if (M.mine) msg(e.todas ? '¡Todas las ofrendas!' : 'Ofrenda entregada', e.todas ? 'El Pombero se calma: se abren las salidas' : `${n}/${S.of.length} · las salidas se abren 30 s antes · el altar se mudó`, 3);
        snd('campanita'); feed('🕯', `${e.id === yo() ? 'Dejaste' : nombre(e.id) + ' dejó'} ${OFR[e.i].n} en el altar (${n}/${S.of.length})`, '#e8c46a'); return; }
      case 'fos': { S.fos |= 1 << e.i; const P = S.P[e.id]; if (P) P.fo = (P.fo || 0) + 2; if (mio) msg('Encontraste fósforos', 'G: prendés uno. Ves más lejos... y el Pombero te ve a vos', 3.2); return; }
      case 'luz': { const P = S.P[e.id]; if (P) P.fo = Math.max(0, (P.fo || 0) - 1); M.luz.set(e.id, 9); snd('fosforo', { x: +e.x, z: +e.z });
        if (mio){ ME.luzT = 9; ME.st.fos = (ME.st.fos || 0) + 1; msg('Prendiste un fósforo', 'Ves más lejos... y la llamita se ve desde todo el monte', 2.2); }
        else if (ME.rol === 'pb') feed('🔥', `Alguien prendió un fósforo, ${rumbo(+e.x, +e.z)}`, '#ff9a3a');
        return; }
      case 'ros': { S.ros |= 1 << e.i; if (S.P[e.id]) S.P[e.id].ro = 1; if (mio) msg('Encontraste un rosario', 'Con F lo usás si el Pombero está a menos de 6 m', 3); return; }
      case 'usoRos': {
        if (S.P[e.id]) S.P[e.id].ro = 0; snd('rosario', { x: +e.x, z: +e.z }); snd('chillido', { x: +e.x + +e.dx, z: +e.z + +e.dz });
        const o = M.pbM.get(e.pb); if (o) o.stunT = 3;
        if (e.pb === yo()){ ME.stun = 3; ME.disf = ''; ME.hid = 0; const l = Math.hypot(+e.dx, +e.dz) || 1; api.place(api.pos.x + e.dx / l * 4, api.pos.z + e.dz / l * 4, api.facing()); msg('¡Un rosario!', 'Quedaste aturdido', 2); }
        if (mio) msg('¡Lo aturdiste!', 'Corré', 1.6); else feed('📿', `${nombre(e.id)} aturdió al Pombero con un rosario`, '#cfe6ff');
        return;
      }
      case 'esc': { const P = S.P[e.id]; if (!P) return; P.s = 'escondido'; P.es = e.i; const ec = M.map.escondites[e.i]; snd('puerta', ec);
        if (mio){ api.setFoot(0, true); api.setHideMe(true); ME.escT = 0; msg(`Te escondiste en ${ec.txt}`, `Hasta ${CZ.ESC_MAX} segundos · E para salir`, 2); } return; }
      case 'sale': { const P = S.P[e.id]; if (!P || P.s !== 'escondido') return; P.s = 'libre'; P.es = -1;
        if (mio){ api.setFoot(1, false); api.setHideMe(false); ME.escCd = 8; if (e.forz){ msg('¡No aguantaste más!', 'No te podés quedar tanto en un escondite', 2); } } return; }
      case 'vacio': { const ec = M.map.escondites[e.i]; if (ec) snd('puerta', ec); if (ME.rol === 'pb') msg('Vacío', '', 1); return; }
      case 'escapo': { const P = S.P[e.id]; if (!P) return; P.s = 'escapo'; P.sal = e.s;
        if (mio){ const [x, z] = M.map.afuera(e.s); api.place(x, z, 0); msg('¡ESCAPASTE!', `Saliste por ${M.map.SAL[e.s].nombre}`, 4); api.setHour(null); monteFx.state.cz = null; }
        else if (M.mine){ msg(`${nombre(e.id)} escapó`, '', 1.6); feed('🏃', `${nombre(e.id)} escapó por ${M.map.SAL[e.s].nombre}`, '#4caf50'); } return; }
      case 'expulsa': {
        if (e.pb === yo()){
          const r = rng(e.s | 0), hum = humanos().map(posDe).filter(Boolean), [x, z] = M.map.lugarAzar(r, hum, 30);
          const o = pbModel(yo()); o.remo.start(api.pos.x, api.pos.y, api.pos.z); fx({ e: 'remo', x: +api.pos.x.toFixed(1), z: +api.pos.z.toFixed(1) });
          api.place(x, z, api.facing()); ME.noHab = 10; ME.hid = 0; ME.disf = ''; msg('¡El altar te echó!', 'Tierra santa: 10 segundos sin habilidades', 2.6);
          later(.05, () => M && fx({ e: 'remo', x: +x.toFixed(1), z: +z.toFixed(1), llega: 1 }));
        }
        return;
      }
      case 'trampa': {
        const x = +e.x, z = +e.z, k = e.tk;
        if (k === 'c'){ if (!S.cep.includes(e.i)) S.cep.push(e.i); M.map.cerrarCepo(e.i); snd('cepo', { x, z }); later(.12, () => snd('grito', { x, z })); }
        else if (k === 'h'){ M.map.sonarHilo(e.i); snd('cascabel', { x, z }); }
        else snd('ramas', { x, z });
        if (mio){
          if (k === 'c'){ ME.cepoT = 3.5; navigator.vibrate?.([120, 40, 220]); msg('¡Pisaste un cepo!', 'Quedaste agarrado unos segundos... y el Pombero ya sabe dónde estás', 3); }
          else if (k === 'h') msg('¡Tocaste un hilo con cascabeles!', 'El Pombero los escuchó · los hilos se saltan (espacio)', 2.6);
          else msg('¡Crack!', 'Pisaste ramas secas corriendo: el Pombero lo escuchó', 2);
        }
        if (M.mine && ME.rol === 'pb'){
          const d = Math.hypot(x - api.pos.x, z - api.pos.z);
          marca(x, z, k === 'c' ? 8 : k === 'h' ? 6 : 4);
          ping(x, z, k === 'c' ? '#ff3b2a' : k === 'h' ? '#ffd24a' : '#d99a5a', k === 'c' ? 12 : k === 'h' ? 9 : 6);
          if (k === 'c') ME.cepos[e.id] = M.t;
          msg(k === 'c' ? '🪤 ¡Alguien cayó en un cepo!' : k === 'h' ? '🔔 Sonaron los cascabeles' : '🌿 Crujieron unas ramas', `a ${Math.round(d)} m, ${rumbo(x, z)} · M: mapa`, 2.6);
        }
        return;
      }
      case 'fin0': if (M.mine) { mapaCerrar(); mandarStats(); } return;
    }
  }

  // ---------- efectos (sonidos y dibujos que ven todos) ----------
  function efecto(e, from){
    if (!M) return;
    switch (e.e){
      case 'silbo': audio.monteEvent('pb', { e: 'silbo', x: +e.x, z: +e.z, s: e.s | 0 }); if (from !== yo() && ME.rol === 'hu') ME.st.silbosOido = (ME.st.silbosOido || 0) + 1; return;
      case 'remo': { const o = pbModel(from); o.remo.start(+e.x, api.groundY(+e.x, +e.z), +e.z, e.llega ? 1.6 : 2.2); snd('remolino', { x: +e.x, z: +e.z, llega: e.llega ? 1 : 0 }); return; }
      case 'imita': {
        if (e.kind === 'ayuda') snd('ayuda', { x: +e.x, z: +e.z }); else snd('tintin', { x: +e.x, z: +e.z, fuerte: 1 });
        if (ME.rol === 'hu'){ const d = Math.hypot(api.pos.x - e.x, api.pos.z - e.z); if (d < 50) ME.enganos.push({ x: +e.x, z: +e.z, d0: d, t: 10, pb: from }); }
        return;
      }
      case 'desata': if (ME.rol === 'pb'){ marca(+e.x, +e.z, 1.4); ping(+e.x, +e.z, '#ff8a3a', 3); } snd('soga', { x: +e.x, z: +e.z }); return;
      case 'ayuda': snd('ayuda', { x: +e.x, z: +e.z, real: 1 }); if (ME.rol === 'pb') ping(+e.x, +e.z, '#e8e0d0', 6); return;
      case 'chillido': snd('chillido', { x: +e.x, z: +e.z }); return;
    }
  }

  // ---------- teclas y clic ----------
  function key(e){
    if (e.repeat) return !!(M?.mine && ME.rol);
    const c = e.code;
    if (LB.on && !(M && M.mine)){
      if (c === 'KeyL'){ lbToggle('r'); return true; }
      if (c === 'KeyP'){ lbToggle('v'); return true; }
      if (c === 'KeyQ'){ lbLeave(); return true; }
    }
    if (!M || !M.mine || !ME.rol) return false;
    if (ME.rol === 'pb' && !M.fin){
      if (c === 'KeyM'){ if (MP.pick) remoCancelar(); else if (MP.on) mapaCerrar(); else mapaAbrir(false); return true; }
      if (c === 'Escape' && (MP.on || MP.pick)){ if (MP.pick) remoCancelar(); else mapaCerrar(); return true; }
      if (c === 'KeyR' && MP.pick){ remoCancelar(); return true; }
    }
    const block = ['KeyE', 'KeyF', 'KeyR', 'KeyQ', 'KeyC', 'KeyV', 'KeyX', 'KeyZ', 'KeyB', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit0', 'KeyI'];
    if (M.fin) return block.includes(c);
    if (ME.rol === 'pb') pbKey(c); else huKey(c);
    return block.includes(c);
  }
  function click(){
    if (!M || !M.mine || !ME.rol) return false;
    if (ME.rol === 'pb' && !M.fin) pbAtrapar();
    else if (puedeMirar()) mirar(ME.spec ? 1 : 0);
    return true;
  }

  // ---------- Pombero: habilidades ----------
  const puede = () => S && (S.ph === 'noche' || S.ph === 'huida') && ME.esperaT <= 0 && ME.stun <= 0 && ME.noHab <= 0 && ME.remoT <= 0;
  const furia = () => S && S.ph === 'huida' && S.fur;
  function pbKey(c){
    if (MP.pick) return;   // eligiendo en el mapa del Remolino
    if (c === 'KeyE') return pbEsconder();
    if (!puede() || ME.hid) return;
    if (c === 'KeyQ' && ME.cd.silbo <= 0){
      ME.cd.silbo = furia() ? CD.silbo * .7 : CD.silbo; ME.st.silbos++;
      fx({ e: 'silbo', x: +api.pos.x.toFixed(1), z: +api.pos.z.toFixed(1), s: Math.floor(Math.random() * 1e9) });
      for (const id of humanos()){ const P = S.P[id], q = posDe(id); if (q && (P.s === 'libre' || P.s === 'escondido')){ silueta(q.x, api.groundY(q.x, q.z), q.z); ping(q.x, q.z, '#ff2a2a', 4, true); } }
    } else if (c === 'KeyR' && ME.cd.remo <= 0){
      mapaAbrir(true);   // elegís en el mapa dónde aparecer
    } else if (c === 'KeyF' && ME.cd.disf <= 0){
      const lib = humanos().filter(id => S.P[id].s === 'libre');
      if (!lib.length){ msg('No hay a quién copiar', '', 1.2); return; }
      ME.disf = lib[Math.floor(Math.random() * lib.length)]; ME.disfT = 25; ME.cd.disf = CD.disf;
      api.setFootCfg({ walk: 4.5, run: 4.5, drain: 0, regen: 30 }); pbPs(true);
      msg(`Disfrazado de ${nombre(ME.disf)}`, 'Solo podés caminar · acercate a menos de 2 m', 2.4);
    } else if ((c === 'KeyC' || c === 'KeyV') && ME.cd.imit <= 0){
      const f = api.camYaw() + Math.PI, d = 32; let x = api.pos.x + Math.sin(f) * d, z = api.pos.z + Math.cos(f) * d;
      for (let k = 0; k < 12 && !M.map.dentro(x, z); k++){ x = api.pos.x + (x - api.pos.x) * .8; z = api.pos.z + (z - api.pos.z) * .8; }
      ME.cd.imit = CD.imit; fx({ e: 'imita', kind: c === 'KeyC' ? 'ayuda' : 'ofrenda', x: +x.toFixed(1), z: +z.toFixed(1) });
    }
  }
  function pbEsconder(){
    if (!S || ME.stun > 0 || ME.remoT > 0 || (S.ph !== 'noche' && S.ph !== 'huida')) return;
    if (ME.hid){
      ME.hid = 0; api.setFoot(1, false); ME.rehide = 6; ME.salioHideT = 0;
      if (ME.hidT >= 4 && ME.cd.burst <= 0){ ME.burstT = 1.5; ME.cd.burst = CD.burst; snd('mata', { x: api.pos.x, z: api.pos.z }); }
      pbPs(true); return;
    }
    if (ME.rehide > 0 || ME.noHab > 0 || ME.esperaT > 0) return;
    ME.hid = 1; ME.hidT = 0; ME.disf = ''; api.setFoot(0, true); pbPs(true);
  }
  function pbAtrapar(){
    if (!puede() || ME.hid || ME.cd.atrapar > 0) return;
    // ¿alguien escondido acá? (el ropero, el auto, las sábanas, el cajón)
    const ei = M.map.escondites.findIndex(ec => Math.hypot(api.pos.x - ec.x, api.pos.z - ec.z) < 2.3);
    let best = null, bd = 2.2;
    for (const id of humanos()){ if (S.P[id].s !== 'libre') continue; const q = posDe(id); if (!q) continue; const d = Math.hypot(q.x - api.pos.x, q.z - api.pos.z); if (d < bd){ bd = d; best = id; } }
    if (best){ ME.cd.atrapar = CD.atrapar; pedir({ a: 'catch', id: best, emb: ME.salioHideT < 2.5 ? 1 : 0, dz: ME.disf ? 1 : 0, cep: M.t - (ME.cepos[best] ?? -99) < 5 ? 1 : 0 }); if (ME.disf) { ME.disf = ''; api.setFootCfg(pbCfg()); } return; }
    if (ei >= 0){ ME.cd.atrapar = 2; pedir({ a: 'pull', i: ei }); }
  }
  // corre un poco más que un humano (11) y aguanta más; furioso, un 5 % más
  function pbCfg(){ return furia() ? { walk: 6.3, run: 13.4, drain: 26, regen: 26 } : { walk: 6, run: 12.8, drain: 26, regen: 26 }; }
  function pbPs(ya){ if (!ya && (ME.psT -= 1 / 60) > 0) return; ME.psT = .2; send({ k: 'ps', m: M.m, h: ME.hid, d: ME.disf, st: ME.stun > 0 ? 1 : 0, rm: ME.remoT > 0 ? 1 : 0 }); }

  function pbTick(dt){
    for (const k in ME.cd) ME.cd[k] = Math.max(0, ME.cd[k] - dt);
    ME.rehide = Math.max(0, ME.rehide - dt); ME.noHab = Math.max(0, ME.noHab - dt); ME.salioHideT += dt;
    if (ME.esperaT > 0){ ME.esperaT -= dt; api.setFoot(0, true); black(Math.ceil(ME.esperaT) + '', 'Sos el Pombero. Los humanos se están dispersando por el monte...'); if (ME.esperaT <= 0){ black(null); api.setFoot(1, false); msg('¡A cazar!', 'Q silbido · E esconderse · R remolino · F disfraz · C/V imitar · M mapa · clic atrapar', 4); snd('risa', { x: api.pos.x, z: api.pos.z }); } }
    if (ME.stun > 0){ ME.stun -= dt; api.setFoot(0, true); if (ME.stun <= 0) api.setFoot(1, false); }
    if (MP.pick){ MP.pickT -= dt; api.setFoot(0, true); if (MP.pickT <= 0 || !puede() || ME.hid){ remoCancelar(); msg('Remolino cancelado', '', 1.2); } }
    if (MP.on) mapaDraw();
    if (ME.hid){ ME.hidT += dt; }
    if (ME.remoT > 0){ ME.remoT -= dt; if (ME.remoT <= 0){
      const hum = humanos().filter(id => S.P[id].s !== 'escapo' && S.P[id].s !== 'fuera').map(posDe).filter(Boolean);
      const [x, z] = ME.remoDest || M.map.lugarAzar(Math.random, hum, 30); ME.remoDest = null;
      api.place(x, z, api.facing()); api.setFoot(1, false); const o = pbModel(yo()); o.remo.start(x, api.groundY(x, z), z, 1.6); fx({ e: 'remo', x: +x.toFixed(1), z: +z.toFixed(1), llega: 1 });
    } }
    if (ME.disf){ ME.disfT -= dt;
      const lib = humanos().filter(id => S.P[id].s === 'libre').map(posDe).filter(Boolean);
      if (lib.some(q => Math.hypot(q.x - api.pos.x, q.z - api.pos.z) < 2)){ ME.disf = ''; ME.cd.atrapar = 0; fx({ e: 'chillido', x: +api.pos.x.toFixed(1), z: +api.pos.z.toFixed(1) }); msg('¡AHORA!', 'Clic para atraparlo', .8); }
      else if (ME.disfT <= 0 || S.P[ME.disf]?.s !== 'libre') ME.disf = '';
      if (!ME.disf) api.setFootCfg(pbCfg());
    } else if (ME.burstT > 0){ ME.burstT -= dt; api.setFootCfg({ walk: 11.5, run: 16, drain: 10, regen: 26 }); if (ME.burstT <= 0) api.setFootCfg(pbCfg()); }
    else api.setFootCfg(pbCfg());
    // oído: ondas donde corre un humano
    if ((ME.ondaT -= dt) <= 0){ ME.ondaT = .45; ME.ondaN = (ME.ondaN || 0) + 1; for (const id of humanos()){ if (S.P[id].s !== 'libre') continue; const q = posDe(id); if (!q) continue; const d = Math.hypot(q.x - api.pos.x, q.z - api.pos.z); if (q.sp > 6.5 && d < 110 || q.sp > 2.5 && d < 30 && ME.ondaN % 3 === 0) onda(q.x, api.groundY(q.x, q.z), q.z); } }
    // tintineo del que lleva una ofrenda (a menos de 15 m)
    if ((ME.tinT -= dt) <= 0){ ME.tinT = 1.6; for (const o of S.of) if (o.s === 1){ const q = posDe(o.by); if (q && Math.hypot(q.x - api.pos.x, q.z - api.pos.z) < 15) snd('tintin', { x: q.x, z: q.z }); } }
    // tierra santa
    const a = M.map.altares[S.alt];
    if (a && Math.hypot(api.pos.x - a.x, api.pos.z - a.z) < 12 && (S.ph === 'noche' || S.ph === 'huida')){ ME.santo = (ME.santo || 0) + dt; if (ME.santo > 5){ ME.santo = -3; pedir({ a: 'expul' }); } else if (ME.santo > 2.5 && !ME.santoAv){ ME.santoAv = 1; msg('Tierra santa', 'Si te quedás acá, el altar te echa', 1.6); } }
    else { ME.santo = Math.max(0, (ME.santo || 0) - dt); ME.santoAv = 0; }
    pbPs(false);
    // lo que oye el Pombero: el corazón del humano más cercano (escondido, solo muy cerca) y una música de cazador
    { let dq = 1e9, qq = null; for (const id of humanos()){ const Ph = S.P[id]; if (!Ph || (Ph.s !== 'libre' && Ph.s !== 'escondido')) continue; const q = posDe(id); if (!q) continue; const d = Math.hypot(q.x - api.pos.x, q.z - api.pos.z) * (Ph.s === 'escondido' ? 2 : 1); if (d < dq){ dq = d; qq = q; } }
      const cer = S.ph === 'noche' || S.ph === 'huida' ? sstep(40, 5, dq) : 0; snd('amb', { m: +cer.toFixed(3), pb: 1 });
      if (qq && dq < 16){ if ((ME.corT = (ME.corT ?? 0) - dt) <= 0){ const k = 1 - dq / 16; ME.corT = 1.15 - .6 * k; snd('corazon', { x: qq.x, z: qq.z, v: .1 + .3 * k }); } } }
    // barra de habilidades
    const IC = { q: '😗', e: '🪵', r: '🌀', f: '🎭', c: '🗣️', k: '✋', m: '🗺️' };
    const sk = (k, l, n, cd, max, on = true) => `<div class="s ${cd > 0 || !on ? 'off' : 'ready'}"><span class="k">${l}</span><span class="ic">${IC[k]}</span><span class="n">${esc(n)}</span>${cd > 0 ? `<div class="cd" style="--p:${Math.min(1, cd / (max || 1)).toFixed(3)}">${Math.ceil(cd)}</div>` : ''}</div>`;
    const ok = puede();
    skEl.innerHTML = sk('q', 'Q', 'Silbido', ME.cd.silbo, CD.silbo, ok) + sk('e', 'E', ME.hid ? 'Salir' : 'Esconderse', ME.rehide, 6, ok || ME.hid) + sk('r', 'R', 'Remolino', ME.cd.remo, CD.remo, ok) + sk('f', 'F', ME.disf ? nombre(ME.disf).slice(0, 9) : 'Disfraz', ME.disf ? ME.disfT : ME.cd.disf, CD.disf, ok) + sk('c', 'C/V', 'Imitar', ME.cd.imit, CD.imit, ok) + sk('k', '🖱', 'Atrapar', ME.cd.atrapar, CD.atrapar, ok) + sk('m', 'M', 'Mapa', 0, 1, true);
  }

  // ---------- humanos ----------
  const cerca = (o, r) => o && Math.hypot(api.pos.x - o.x, api.pos.z - o.z) < r && Math.abs((o.y ?? api.pos.y) - api.pos.y) < 2.4;
  function huAccion(){   // lo que haría la E ahora: [texto, función]
    const P = S.P[yo()]; if (!P) return null;
    if (P.s === 'escondido') return ['E: salir del escondite', () => pedir({ a: 'unhide' })];
    if (P.s !== 'libre' || (S.ph !== 'noche' && S.ph !== 'huida' && S.ph !== 'intro')) return null;
    for (const l of M.map.ladders){
      if (!ME.arriba && Math.hypot(api.pos.x - l.bx, api.pos.z - l.bz) < 1.7) return ['E: subir a la casa del árbol', () => { api.place(l.tx, l.tz, l.ry + Math.PI, api.groundY(l.tx, l.tz) + l.top); ME.arriba = l; }];
      if (Math.hypot(api.pos.x - l.tx, api.pos.z - l.tz) < 1.5 && api.pos.y - api.groundY(l.bx, l.bz) > l.top - .8) return ['E: bajar', () => { api.place(l.bx, l.bz, l.ry); ME.arriba = false; }];
    }
    const lleva = S.of.findIndex(o => o.s === 1 && o.by === yo());
    const a = M.map.altares[S.alt];
    if (lleva >= 0 && a && Math.hypot(api.pos.x - a.x, api.pos.z - a.z) < 4) return [`E: dejar ${OFR[lleva].n} en el altar`, () => pedir({ a: 'deliver' })];
    if (lleva < 0) for (let i = 0; i < S.of.length; i++){ const o = S.of[i]; if ((o.s === 0 || o.s === 2) && cerca(o, 2.1)) return [`E: agarrar ${OFR[i].n}`, () => pedir({ a: 'take', i })]; }
    if ((P.fo || 0) < 4) for (let i = 0; i < M.fos.length; i++){ if (!(S.fos & (1 << i)) && cerca(M.fos[i], 2)) return ['E: agarrar los fósforos', () => pedir({ a: 'fos', i })]; }
    if (!P.ro && S.el >= 60) for (let i = 0; i < M.ros.length; i++){ if (!(S.ros & (1 << i)) && cerca(M.ros[i], 2)) return ['E: agarrar el rosario', () => pedir({ a: 'ros', i })]; }
    for (const id of humanos()){ if (id === yo() || S.P[id].s !== 'perdido') continue; const q = posDe(id); if (q && Math.hypot(q.x - api.pos.x, q.z - api.pos.z) < 2.6) return [`Mantené E: desatar a ${nombre(id)}`, null, id]; }
    if (ME.escCd <= 0) for (let i = 0; i < M.map.escondites.length; i++){ const ec = M.map.escondites[i]; if (Math.hypot(api.pos.x - ec.x, api.pos.z - ec.z) < 2 && !Object.values(S.P).some(q => q.s === 'escondido' && q.es === i)) return [`E: esconderte en ${ec.txt}`, () => pedir({ a: 'hide', i })]; }
    return null;
  }
  // trampas que pisa uno (lo decide el que manda): cepo (pisarlo), hilo (cruzarlo sin saltar), ramas (pasar corriendo)
  const cruza = (ax, az, bx, bz, cx, cz, dx, dz) => { const d = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(d) < 1e-9) return false; const u = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / d, v = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; };
  function huTrampas(dt){
    const T = M.map.trampas, x = api.pos.x, z = api.pos.z, alto = api.pos.y - api.groundY(x, z), lp = ME.tp;
    ME.tp = { x, z };
    for (const k in ME.trq) if ((ME.trq[k] -= dt) <= 0) delete ME.trq[k];
    if (!lp || alto > .4 || Math.hypot(x - lp.x, z - lp.z) > 3) return;   // saltando por arriba no pasa nada
    T.cepos.forEach((c, i) => { if (!c.cerrado && !ME.trq['c' + i] && Math.hypot(x - c.x, z - c.z) < .55){ ME.trq['c' + i] = 2; pedir({ a: 'trampa', tk: 'c', i }); } });
    T.hilos.forEach((h, i) => { if (!ME.trq['h' + i] && cruza(lp.x, lp.z, x, z, h.ax, h.az, h.bx, h.bz)){ ME.trq['h' + i] = 3; pedir({ a: 'trampa', tk: 'h', i }); } });
    if (api.vitals().speed > 6.5) T.ramas.forEach((r, i) => { if (!ME.trq['r' + i] && Math.hypot(x - r.x, z - r.z) < r.r){ ME.trq['r' + i] = 4; pedir({ a: 'trampa', tk: 'r', i }); } });
  }
  // para dónde queda algo, mirando con la cámara
  function rumbo(x, z){
    const f = api.camYaw() + Math.PI, dx = x - api.pos.x, dz = z - api.pos.z, l = Math.hypot(dx, dz) || 1, fw = (dx * Math.sin(f) + dz * Math.cos(f)) / l, rt = (-dx * Math.cos(f) + dz * Math.sin(f)) / l;
    return fw > .7 ? 'adelante' : fw < -.7 ? 'atrás tuyo' : rt > 0 ? 'a tu derecha' : 'a tu izquierda';
  }

  // ---------- mapa del Pombero (M) y Remolino con destino elegido ----------
  const MAPROT = Math.atan2(.667, .745);   // el mismo giro que el mapa del pueblo
  const MP = { on: false, pick: false, pickT: 0, base: null, key: '', k: 1, u0: 0, v0: 0, hover: null, pings: [] };
  { const wrap = document.createElement('div'); wrap.className = 'wrap'; MP.tt = document.createElement('div'); MP.tt.className = 'tt'; MP.cv = document.createElement('canvas'); MP.ft = document.createElement('div'); MP.ft.className = 'ft';
    wrap.appendChild(MP.tt); wrap.appendChild(MP.cv); wrap.appendChild(MP.ft); mapEl.appendChild(wrap); MP.ctx = MP.cv.getContext('2d'); }
  const rotM = (x, z) => [x * Math.cos(MAPROT) - z * Math.sin(MAPROT), x * Math.sin(MAPROT) + z * Math.cos(MAPROT)];
  const toPx = (x, z) => { const [u, v] = rotM(x, z); return [(u - MP.u0) * MP.k, (v - MP.v0) * MP.k]; };
  const fromPx = (px, py) => { const u = px / MP.k + MP.u0, v = py / MP.k + MP.v0; return [u * Math.cos(MAPROT) + v * Math.sin(MAPROT), -u * Math.sin(MAPROT) + v * Math.cos(MAPROT)]; };
  function ping(x, z, col, dur, pers = false){ MP.pings.push({ x, z, col, dur, pers, t0: M ? M.t : 0 }); if (MP.pings.length > 60) MP.pings.shift(); }
  function mapaPrep(){
    const S0 = Math.floor(Math.min(innerWidth, innerHeight - 120) * .86), PP = M.map.POLY.map(([x, z]) => rotM(x, z));
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of PP){ u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const pad = 30, k = Math.min((S0 - pad * 2) / (u1 - u0), (S0 - pad * 2) / (v1 - v0)), W = Math.ceil((u1 - u0) * k + pad * 2), H = Math.ceil((v1 - v0) * k + pad * 2);
    MP.cv.width = W; MP.cv.height = H; MP.k = k; MP.u0 = u0 - pad / k; MP.v0 = v0 - pad / k;
    const b = document.createElement('canvas'); b.width = W; b.height = H; const c = b.getContext('2d'), rr = rng(M.seed ^ 0x2c1b), RR = (a, z) => a + rr() * (z - a);
    c.fillStyle = '#1b150f'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++){ c.fillStyle = `rgba(${RR(70, 110) | 0},${RR(50, 80) | 0},30,${RR(0, .07).toFixed(3)})`; c.beginPath(); c.arc(RR(0, W), RR(0, H), RR(10, 70), 0, 6.283); c.fill(); }
    c.beginPath(); PP.forEach(([u, v], i) => { const px = (u - MP.u0) * k, py = (v - MP.v0) * k; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath();
    c.save(); c.clip(); c.fillStyle = '#1e2b18'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++){ c.fillStyle = rr() < .5 ? 'rgba(8,16,6,.55)' : 'rgba(48,70,34,.42)'; c.beginPath(); c.arc(RR(0, W), RR(0, H), RR(1.5, 4.5), 0, 6.283); c.fill(); }
    c.restore();
    c.strokeStyle = '#9a2e1e'; c.lineWidth = 2.4; c.setLineDash([7, 4]); c.stroke(); c.setLineDash([]);
    c.textAlign = 'center';
    for (const l of M.map.lugares){ const [px, py] = toPx(l.x, l.z); c.fillStyle = '#d9c08a'; c.beginPath(); c.arc(px, py, 3.2, 0, 6.283); c.fill(); c.font = '600 10.5px system-ui,sans-serif'; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillText(l.nombre, px + 1, py - 5); c.fillStyle = 'rgba(236,224,198,.9)'; c.fillText(l.nombre, px, py - 6); }
    MP.base = b; MP.key = M.m + ':' + S0;
  }
  function mapaDraw(){
    if (!M) return;
    const S0 = Math.floor(Math.min(innerWidth, innerHeight - 120) * .86);
    if (!MP.base || MP.key !== M.m + ':' + S0) mapaPrep();
    const c = MP.ctx; c.drawImage(MP.base, 0, 0);
    c.textAlign = 'center';
    M.map.SAL.forEach((sl, k) => { const [px, py] = toPx(sl.x, sl.z), ab = !!(S.ex & (1 << k)); c.fillStyle = ab ? '#5dff7a' : '#ff5040'; c.beginPath(); c.arc(px, py, 6, 0, 6.283); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.stroke(); c.font = '800 11px system-ui,sans-serif'; c.fillStyle = ab ? '#aaffb8' : '#ffb0a0'; c.fillText((k ? 'Puente' : 'Tranquera') + (ab ? ' (abierta)' : ''), px, py + 19); });
    const now = M.t;
    MP.pings = MP.pings.filter(p => now - p.t0 < p.dur);
    for (const p of MP.pings){ const [px, py] = toPx(p.x, p.z), a = Math.max(0, 1 - (now - p.t0) / p.dur); c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 5 + ((now * 1.4) % 1) * 16, 0, 6.283); c.stroke(); c.fillStyle = p.col; c.beginPath(); c.arc(px, py, p.pers ? 5 : 3.5, 0, 6.283); c.fill(); c.globalAlpha = 1; }
    const [mx, my] = toPx(api.pos.x, api.pos.z);
    c.save(); c.translate(mx, my); c.rotate(MAPROT - api.facing() + Math.PI); c.fillStyle = '#ffcf5a'; c.strokeStyle = '#000'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -10); c.lineTo(7, 7); c.lineTo(0, 3); c.lineTo(-7, 7); c.closePath(); c.fill(); c.stroke(); c.restore();
    if (MP.pick && MP.hover){ const [hx, hy] = MP.hover, [wx, wz] = fromPx(hx, hy), ok = M.map.puedeCaer(wx, wz); c.strokeStyle = ok ? '#a8f0a0' : '#ff5a4a'; c.lineWidth = 2.2; c.beginPath(); c.arc(hx, hy, 12, 0, 6.283); c.stroke(); c.beginPath(); c.moveTo(hx - 18, hy); c.lineTo(hx - 6, hy); c.moveTo(hx + 6, hy); c.lineTo(hx + 18, hy); c.moveTo(hx, hy - 18); c.lineTo(hx, hy - 6); c.moveTo(hx, hy + 6); c.lineTo(hx, hy + 18); c.stroke(); }
    if (MP.pick) MP.ft.textContent = `Clic en el mapa para aparecer ahí · R o Esc: cancelar · ${Math.ceil(MP.pickT)} s`;
  }
  function mapaAbrir(pick){
    if (!M || ME.rol !== 'pb') return;
    MP.on = true; MP.pick = !!pick; MP.hover = null;
    mapEl.className = pick ? 'pick' : ''; mapEl.style.display = 'flex';
    MP.tt.textContent = pick ? '🌀 Remolino: elegí dónde aparecer' : '🗺 El Monte';
    MP.ft.textContent = pick ? '' : 'M: cerrar · los puntos de colores son ruidos de los humanos (trampas, gritos, silbido)';
    if (pick){ MP.pickT = 15; api.setFoot(0, true); api.releaseMouse?.(); }
    mapaDraw();
  }
  function mapaCerrar(){ if (!MP.on) return; MP.on = false; MP.pick = false; mapEl.style.display = 'none'; }
  function remoCancelar(){ if (!MP.pick) return; mapaCerrar(); if (!ME.hid && ME.stun <= 0 && ME.remoT <= 0) api.setFoot(1, false); api.lockMouse?.(); }
  function remoDestino(x0, z0){
    const hum = humanos().filter(id => ['libre', 'escondido', 'perdido'].includes(S.P[id]?.s)).map(posDe).filter(Boolean);
    const ok = (x, z) => M.map.puedeCaer(x, z) && hum.every(q => Math.hypot(q.x - x, q.z - z) > 25);
    if (ok(x0, z0)) return [x0, z0];
    for (let r = 3; r <= 90; r += 3) for (let k = 0; k < 16; k++){ const a = k / 16 * Math.PI * 2, x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; if (ok(x, z)) return [x, z]; }
    return null;
  }
  function remoElegir(x, z){
    if (!MP.pick || !puede() || ME.cd.remo > 0) return;
    const d = remoDestino(x, z); if (!d){ msg('Ahí no se puede', 'Elegí otro lugar adentro del monte', 1.4); return; }
    mapaCerrar(); api.lockMouse?.();
    ME.remoDest = d; ME.cd.remo = CD.remo; ME.remoT = 2; ME.st.remos++; ME.disf = '';
    const o = pbModel(yo()); o.remo.start(api.pos.x, api.pos.y, api.pos.z); fx({ e: 'remo', x: +api.pos.x.toFixed(1), z: +api.pos.z.toFixed(1) });
    api.setFoot(0, true); pbPs(true);
  }
  const hoverPx = e => { const r = MP.cv.getBoundingClientRect(); return [(e.clientX - r.left) * MP.cv.width / r.width, (e.clientY - r.top) * MP.cv.height / r.height]; };
  MP.cv.addEventListener('mousemove', e => { if (MP.pick) MP.hover = hoverPx(e); });
  MP.cv.addEventListener('click', e => { if (!MP.pick || !M) return; e.stopPropagation(); const [px, py] = hoverPx(e), [x, z] = fromPx(px, py); remoElegir(x, z); });
  mapEl.addEventListener('mousedown', e => { if (MP.pick && e.target === mapEl){ e.stopPropagation(); } });

  // ---------- espectador (fantasmas y los que escaparon) ----------
  const puedeMirar = () => { const P = S?.P[yo()]; return !!(M?.mine && ME.rol === 'hu' && P && (P.s === 'fantasma' || P.s === 'escapo') && !M.fin); };
  const mirables = () => M.pl.map(p => p[0]).filter(id => id !== yo() && activo(id) && (isPb(id) || ['libre', 'escondido', 'perdido'].includes(S.P[id]?.s)));
  function mirar(paso){
    const L = mirables(); if (!L.length){ dejarMirar(); msg('No queda nadie para mirar', '', 1.5); return; }
    let i = L.indexOf(ME.spec); i = i < 0 ? 0 : (i + paso + L.length) % L.length;
    ME.spec = L[i];
    api.setSpec?.(() => { const q = ME.spec && posDe(ME.spec); return q ? { x: q.x, y: q.y, z: q.z } : null; });
    api.setFoot(0, true); api.setHideMe(true); api.setHour(23.2);
    monteFx.state.cz = { near: 4, far: 40, col: null };
  }
  function dejarMirar(){
    if (!ME.spec) return;
    ME.spec = ''; api.setSpec?.(null); api.setHideMe(false);
    const P = S?.P[yo()];
    if (P?.s === 'escapo'){ api.setHour(null); monteFx.state.cz = null; api.setFoot(1, false); }
    else { monteFx.state.cz = { near: 2, far: 24, col: null }; api.setFoot(1.4, false); }
  }
  function huKey(c){
    if (puedeMirar()){
      if (c === 'KeyE') return mirar(ME.spec ? 1 : 0);
      if (c === 'KeyQ' && ME.spec) return mirar(-1);
      if (c === 'KeyR') return dejarMirar();
      return;
    }
    if (c === 'KeyE'){ const a = huAccion(); if (a && a[1]) a[1](); }
    if (c === 'KeyG'){ const P = S.P[yo()]; if (P && P.s === 'libre' && (S.ph === 'noche' || S.ph === 'huida')){ if (!(P.fo > 0)) msg('No tenés fósforos', 'Buscá cajitas rojas tiradas por el monte', 1.6); else if (ME.luzT > 0) msg('Todavía tenés uno prendido', '', 1); else pedir({ a: 'luz' }); } }
    if (c === 'KeyF'){ const P = S.P[yo()]; if (P && P.ro && P.s === 'libre'){ const pb = M.pb.map(posDe).filter(Boolean).some(q => Math.hypot(q.x - api.pos.x, q.z - api.pos.z) < 6.5); if (pb) pedir({ a: 'usoRos' }); else msg('Todavía no', 'El rosario sirve con el Pombero a menos de 6 m', 1.6); } }
  }
  function huTick(dt){
    const P = S.P[yo()]; if (!P) return;
    ME.escCd = Math.max(0, ME.escCd - dt);
    // desatar (mantener E)
    const a = P.s === 'libre' ? huAccion() : null;
    if (a && a[2] && api.key('KeyE')){
      if (ME.holdId !== a[2]){ ME.holdId = a[2]; ME.holdT = 0; }
      ME.holdT += dt; barEl.style.display = 'block'; barEl.firstChild.style.width = Math.min(100, ME.holdT / CZ.DESATAR * 100) + '%';
      if ((ME.desT -= dt) <= 0){ ME.desT = .9; pedir({ a: 'desata' }); const q = posDe(a[2]); if (q) fx({ e: 'desata', x: +q.x.toFixed(1), z: +q.z.toFixed(1) }); }
      if (ME.holdT >= CZ.DESATAR){ pedir({ a: 'free', id: a[2] }); ME.holdT = 0; ME.holdId = ''; }
    } else { ME.holdT = 0; ME.holdId = ''; barEl.style.display = 'none'; }
    // perdido: grita "¡ayuda!" cada 15 s
    if (P.s === 'perdido'){ api.setFoot(0, true); if ((ME.ayudaT -= dt) <= 0){ ME.ayudaT = CZ.AYUDA; ME.st.ayudas++; fx({ e: 'ayuda', x: +api.pos.x.toFixed(1), z: +api.pos.z.toFixed(1) }); } }
    if (P.s === 'escondido'){ ME.escT = (ME.escT || 0) + dt; ME.st.hideT += dt; }
    // escapar
    if (P.s === 'libre' && S.ph === 'huida' && !ME.escapePed) M.map.SAL.forEach((s, k) => { if ((S.ex & (1 << k)) && Math.hypot(api.pos.x - s.x, api.pos.z - s.z) < 5){ ME.escapePed = true; pedir({ a: 'escape', s: k }); later(1.5, () => { ME.escapePed = false; }); } });
    // el que lleva ofrenda va un poco más lento
    const lleva = S.of.some(o => o.s === 1 && o.by === yo());
    if (P.s === 'libre') api.setFoot(lleva ? .85 : 1, false);
    // trampas: el cepo te deja agarrado unos segundos
    if (ME.cepoT > 0){ ME.cepoT -= dt; api.setFoot(0, true); if (ME.cepoT <= 0){ api.setFoot(1, false); msg('Te soltaste del cepo', '¡Corré!', 1.2); } }
    if (P.s === 'libre' && (S.ph === 'noche' || S.ph === 'huida')) huTrampas(dt); else ME.tp = null;
    // el Pombero cerca: ramitas (a menos de 8 m) y latidos si te acecha sin que lo veas (a menos de 15 m)
    let dmin = 1e9, pbq = null; for (const id of M.pb){ const q = posDe(id); if (!q) continue; const d = Math.hypot(q.x - api.pos.x, q.z - api.pos.z); if (d < dmin){ dmin = d; pbq = q; pbq.id = id; } }
    const vivo = P.s === 'libre' || P.s === 'escondido';
    let acecho = 0;
    if (pbq && vivo && S.ph !== 'intro'){
      const f = api.camYaw() + Math.PI, dx = pbq.x - api.pos.x, dz = pbq.z - api.pos.z, dot = (dx * Math.sin(f) + dz * Math.cos(f)) / (dmin || 1), ps = M.ps.get(pbq.id);
      if (dmin < 15 && (dot < .55 || ps?.h)) acecho = 1 - dmin / 15;
      if (dmin < 8 && !(ps?.h) && (ME.ramT -= dt) <= 0){ ME.ramT = R(2.5, 5); audio.monteEvent('so', { e: 'quiebre', x: pbq.x, z: pbq.z, cx: api.pos.x, cz: api.pos.z, s: Math.floor(Math.random() * 1e9), dl: 0 }); }
      if (dmin < 20) ME.st.near += dt;
      if (dmin < 15 && pbq.sp > 5){ const vx = Math.sin(pbq.f), vz = Math.cos(pbq.f); if (-(dx * vx + dz * vz) / (dmin || 1) > .5) ME.st.chased += dt; }
      if (ps?.d && dmin < 2.5) ME.st.abr = 1;
    }
    if (acecho > 0) ME.st.stalk += dt;
    { const ps = pbq && M.ps.get(pbq.id), cerca = pbq && vivo && S.ph !== 'intro' && !ps?.d && dmin < 24 ? 1 - dmin / 24 : 0;   // latido: más fuerte y rápido cuanto más cerca (sin pasarse)
      if (cerca > 0){ if ((ME.latT -= dt) <= 0){ ME.latT = 1.25 - .7 * cerca; ME.latPulso = 1; snd('latido', { v: .18 + .5 * cerca + .12 * acecho }); } } else ME.latT = .3; }
    // miedo: qué tan cerca está (la música y la pantalla lo cuentan; disfrazado casi no)
    const psN = pbq && M.ps.get(pbq.id);
    const miedo = pbq && vivo && S.ph !== 'intro' ? sstep(42, 6, dmin) * (psN?.d ? .3 : psN?.h ? .7 : 1) : 0;
    ME.miedo = (ME.miedo || 0) + (miedo - (ME.miedo || 0)) * Math.min(1, dt * 2);
    let persigue = 0; if (pbq && vivo && dmin < 15 && pbq.sp > 4.5 && !psN?.h){ const dx = api.pos.x - pbq.x, dz = api.pos.z - pbq.z; if ((dx * Math.sin(pbq.f) + dz * Math.cos(pbq.f)) / (dmin || 1) > .5) persigue = 1; }
    ME.chase = Math.max(persigue, (ME.chase || 0) - dt * .35);
    if (vivo || P.s === 'perdido') snd('amb', { m: +ME.miedo.toFixed(3), ch: +ME.chase.toFixed(3) });
    ME.stingCd = Math.max(0, (ME.stingCd || 0) - dt);
    if (pbq && vivo && S.ph !== 'intro' && dmin < 16 && !psN?.h && !psN?.d && ME.stingCd <= 0){   // lo viste: golpe de música y la pantalla salta
      vProj.set(pbq.x, (pbq.y ?? api.groundY(pbq.x, pbq.z)) + .9, pbq.z).project(camera);
      if (vProj.z < 1 && Math.abs(vProj.x) < .85 && Math.abs(vProj.y) < .9){ ME.stingCd = 28; snd('stinger'); susto(dmin < 8 ? 1 : .7); }
    }
    if (pbq && vivo && dmin < 20 && pbq.sp > 4 && !psN?.h){ ME.pbPaso = (ME.pbPaso || 0) + pbq.sp * dt; if (ME.pbPaso > 2.3){ ME.pbPaso = 0; snd('pasoPb', { x: pbq.x, z: pbq.z }); } }
    if (pbq && vivo && dmin < 7 && !psN?.h && !psN?.d && (ME.gruT = (ME.gruT ?? 2) - dt) <= 0){ ME.gruT = R(3, 6); snd('grunido', { x: pbq.x, z: pbq.z }); }
    if (ME.latPulso > 0) ME.latPulso = Math.max(0, ME.latPulso - dt * 2.4);
    vigEl.style.opacity = Math.max(acecho * .85, ME.miedo * .35, (ME.latPulso || 0) * .45 * ME.miedo + ME.chase * .25).toFixed(2);
    grainEl.style.opacity = (.05 + .16 * ME.miedo + .1 * ME.chase).toFixed(3);
    { const f = ME.miedo > .03 ? `saturate(${(1 - .62 * ME.miedo).toFixed(2)}) contrast(${(1 + .14 * ME.miedo).toFixed(2)})` : ''; if (f !== ME.filt){ ME.filt = f; canvas.style.filter = f; } }
    // engañado por Imitar: si fuiste para donde sonó
    for (const g of ME.enganos){ g.t -= dt; const d = Math.hypot(api.pos.x - g.x, api.pos.z - g.z); if (!g.ok && g.d0 - d > 8){ g.ok = 1; ME.st.eng++; pedir({ a: 'eng', pb: g.pb }); } }
    ME.enganos = ME.enganos.filter(g => g.t > 0 && !g.ok);
    // estadísticas
    const sp = api.vitals().speed;
    if (P.s === 'libre'){ ME.st.dist += sp * dt; if (sp < .3) ME.st.idle += dt; }
    if (ME.arriba && api.pos.y - api.groundY(ME.arriba.bx, ME.arriba.bz) > 2.5) ME.st.treeT += dt; else if (ME.arriba && api.pos.y - api.groundY(ME.arriba.bx, ME.arriba.bz) < 1) ME.arriba = false;
    for (const l of M.map.lugares) if (Math.hypot(api.pos.x - l.x, api.pos.z - l.z) < 16) ME.visit.add(l.nombre);
    ME.st.vis = ME.visit.size; ME.st.rosHeld = P.ro ? 1 : 0;
    // desde arriba de la casa del árbol se ve más lejos
    ME.luzT = Math.max(0, (ME.luzT || 0) - dt);
    if (monteFx.state.cz && P.s !== 'escapo'){ const lz = ME.luzT > 0 ? Math.min(1, ME.luzT / 1.2, (9 - ME.luzT) / .4) : 0; monteFx.state.cz.far = (ME.arriba ? 34 : 24) + 16 * lz; monteFx.state.cz.near = 2 + 5 * lz; }
  }

  // ---------- estadísticas y títulos ----------
  function mandarStats(){ if (!M || !ME.st) return; const s = { ...ME.st, rol: ME.rol }; if (soyHost()) M.HS[yo()] = s; else send({ k: 'sx', m: M.m, s }); }
  const TITULOS = [
    // [título, para quién, valor(id) → número, mínimo, el que más tiene gana (o el que menos si 'min')]
    ['Pombero Implacable', 'pb', d => d.todos ? 1 : 0, 1],
    ['Actor de Telenovela', 'pb', d => d.h.disfC, 1],
    ['Paciencia de Santo', 'pb', d => d.h.emb, 1],
    ['Ventrílocuo', 'pb', d => d.h.engano, 1],
    ['Excomulgado', 'pb', d => d.h.expul, 1],
    ['Alérgico al Rosario', 'pb', d => d.h.aturd, 2],
    ['Pomberito de Juguete', 'pb', d => d.h.atrapadas === 0 ? 1 : 0, 1],
    ['Mucho Ruido, Pocas Nueces', 'pb', d => (d.s.silbos || 0) >= 4 && d.h.atrapadas <= 1 ? d.s.silbos : 0, 1],
    ['Mareado', 'pb', d => d.s.remos || 0, 3],
    ['Cazador Furtivo', 'pb', d => d.h.trampaC, 1],
    ['Héroe Trágico', 'hu', d => d.h.heroe, 1],
    ['Pata de Lana... No', 'hu', d => d.h.cepos, 1],
    ['El Campanero', 'hu', d => d.h.campanas, 2],
    ['Elefante en un Bazar', 'hu', d => d.h.ramas, 3],
    ['Por un Pelo', 'hu', d => d.h.escT >= 0 && d.h.escT < 5 ? 1 : 0, 1],
    ['Casi, Casi', 'hu', d => d.h.casi, 1],
    ['El Exorcista', 'hu', d => d.h.rosU, 1],
    ['Abrazó al Pombero', 'hu', d => d.s.abr || 0, 1],
    ['Manos de Manteca', 'hu', d => d.h.caidas, 1],
    ['Lo Tenía de Adorno', 'hu', d => d.s.rosHeld || 0, 1],
    ['Cayó Como un Chorlito', 'hu', d => d.s.eng || 0, 1],
    ['El Hornero', 'hu', d => d.s.treeT || 0, 15],
    ['La Llorona', 'hu', d => d.s.ayudas || 0, 3],
    ['Damisela en Apuros', 'hu', d => d.h.rescatado, 2],
    ['El Rescatista', 'hu', d => d.h.rescates, 1],
    ['El Delivery', 'hu', d => d.h.entregas, 1],
    ['Carne de Pombero', 'hu', d => d.h.primero, 1],
    ['Ni Lo Vio', 'hu', d => d.res === 'escapo' && d.c === 0 ? 1 : 0, 1],
    ['Jabón', 'hu', d => d.s.chased || 0, 6],
    ['Ni Se Enteró', 'hu', d => d.s.stalk || 0, 20],
    ['Le Gusta el Peligro', 'hu', d => d.s.near || 0, 40],
    ['El Arbusto', 'hu', d => d.s.hideT || 0, 15],
    ['Turista', 'hu', d => d.s.vis || 0, 6],
    ['Pirómano', 'hu', d => d.s.fos || 0, 3],
    ['El Maratonista', 'hu', d => d.s.dist || 0, 300],
    ['Se Durmió la Siesta', 'hu', d => d.s.idle || 0, 60],
    ['Planta de Maceta', 'hu', d => d.s.dist > 0 ? 1e5 / (d.s.dist + 1) : 0, 300],
  ];
  function resultados(por){
    const hum = humanos(), escaparon = hum.filter(id => S.P[id].s === 'escapo').length;
    const ganaPb = escaparon < hum.length / 2 && por !== 'sinPombero';
    const datos = M.pl.map(([id, n]) => {
      const P = S.P[id] || {}, h = hst(id), s = M.HS[id] || {}, pb = isPb(id);
      const res = pb ? 'pb' : P.s === 'escapo' ? 'escapo' : P.s === 'fantasma' ? 'fantasma' : P.s === 'fuera' ? 'fuera' : 'encerrado';
      return { id, n, pb, res, sal: P.sal, c: P.c || 0, h, s, todos: pb && escaparon === 0 && hum.length > 0 && hum.every(q => S.P[q].s !== 'escapo') && h.atrapadas >= hum.length };
    });
    const tt = new Map(datos.map(d => [d.id, []])), usados = new Set();
    for (const [t, rol, val, min] of TITULOS){
      if (usados.has(t)) continue;
      let best = null, bv = -1;
      for (const d of datos){ if ((rol === 'pb') !== d.pb || tt.get(d.id).length >= 2) continue; const v = +val(d) || 0; if (v >= min && v > bv){ bv = v; best = d; } }
      if (best){ tt.get(best.id).push(t); usados.add(t); }
    }
    const rows = datos.map(d => ({ id: d.id, n: d.n, pb: d.pb ? 1 : 0, res: d.res, sal: d.sal ?? -1, c: d.c, at: d.h.atrapadas, r: d.h.rescates, o: d.h.entregas, tt: tt.get(d.id) }));
    return { win: ganaPb ? 'pb' : 'hu', esc: escaparon, nh: hum.length, rows, pb: M.pb, por };
  }
  function resultadosHtml(r){
    const resTxt = row => row.pb ? `Pombero · atrapó ${row.at}` : row.res === 'escapo' ? `Escapó por ${row.sal === 1 ? 'el puente' : 'la tranquera'}` : row.res === 'fantasma' ? 'Fantasma' : row.res === 'fuera' ? 'Se fue' : 'Encerrado';
    let h = `<div class="win">${r.win === 'pb' ? '👹 ¡Ganó el Pombero!' : '🏃 ¡Ganaron los humanos!'}</div><div class="sub" style="text-align:center">Escaparon ${r.esc} de ${r.nh}</div><table>`;
    for (const row of r.rows) h += `<tr><td><b>${esc(row.n)}</b><br>${row.tt.map(t => `<span class="tt">${esc(t)}</span>`).join('')}</td><td>${resTxt(row)}${row.pb ? '' : `<br><span style="opacity:.7">rescates ${row.r} · ofrendas ${row.o}${row.c ? ` · atrapado ${row.c}` : ''}</span>`}</td></tr>`;
    return h + '</table><hr style="border-color:#5b1a12">';
  }
  function mostrarFin(e){
    if (!M) return;
    LB.lastPb = Array.isArray(e.pb) ? e.pb : [];
    const mine = M.mine;
    if (mine){
      const r = { win: e.win, esc: e.esc, nh: e.nh, rows: e.rows || [] };
      const yoRow = r.rows.find(x => x.id === yo());
      black(e.win === 'pb' ? 'GANÓ EL POMBERO' : 'GANARON LOS HUMANOS', yoRow && !yoRow.pb && yoRow.res !== 'escapo' ? 'Te quedaste encerrado en el monte...' : '');
      later(3.5, () => {
        black(null);
        const [x, z] = CARTEL; limpiar(); busy = null;
        api.place(x + R(-2, 2), z + R(-2, 2), 0);
        LB.on = true; LB.r = 0; LB.v = 0; LB.res = r; lbSend(); drawLobby();
      });
    } else { busy = null; limpiar(); }
  }

  // ---------- por cuadro ----------
  let t = 0;
  function update(dt){
    t += dt; reloj += dt;
    if (M?.mine && ME.rol && !M.fin && api.key('KeyX')){ abT += dt; if (abT > .25) msg('Abandonando la Cacería…', 'Soltá X para quedarte', .3); if (abT >= 2){ abT = 0; abandonar(); return; } }
    else if (abT){ abT = 0; }
    for (let i = cola.length - 1; i >= 0; i--) if (cola[i][0] <= reloj){ const f = cola.splice(i, 1)[0][1]; try { f(); } catch (err) { console.warn('[caceria]', err); } }
    lbTick(dt);
    if (msgT > 0 && (msgT -= dt) <= 0) msgEl.style.display = 'none';
    screamer.anim(dt);
    if (busy && !M?.mine && performance.now() - busy.t > 15000) { busy = null; if (M && !M.mine) limpiar(); }
    if (!M) return;
    M.t += dt;
    M.map.update(dt, t, camera.position);
    if (S.ph !== 'fin'){ S.tl -= dt; if (S.ph === 'noche' || S.ph === 'huida') S.el += dt; }
    for (const id in S.P){ const P = S.P[id]; if (P.s === 'perdido') P.pt -= dt; }
    if (soyHost()) hostTick(dt);
    dibujar(dt);
    if (!M || !M.mine || !ME.rol) return;
    if (S.ph === 'intro') intro(ME.rol); else if (false) black(ME.rol === 'pb' ? 'SOS EL POMBERO' : 'SOS HUMANO', ME.rol === 'pb' ? 'Cazalos a todos antes de que escapen. Saben que estás.' : 'Juntá las ofrendas, escondete, rescatá a los tuyos y escapá cuando suene la campana. Ojo con las trampas: cepos, hilos con cascabeles (se saltan) y ramas secas (no corras encima).');
    else if (ME.rol !== 'pb' || ME.esperaT <= 0) { if (blackEl.style.display !== 'none' && !M.fin) black(null); }
    if (ME.rol === 'pb') pbTick(dt); else huTick(dt);
    if (shakeT > 0){ shakeT = Math.max(0, shakeT - dt); const a = shakeT * 22; canvas.style.transform = shakeT > 0 ? `translate(${R(-a, a).toFixed(1)}px,${R(-a, a).toFixed(1)}px)` : ''; }
    if (flashV > 0){ flashV = Math.max(0, flashV - dt * 1.6); flashEl.style.opacity = flashV.toFixed(2); }
    if (ME.rol !== 'pb' && grainEl.style.display !== 'none') grainEl.style.backgroundPosition = `${Math.floor(R(0, 128))}px ${Math.floor(R(0, 128))}px`;
    ambienteMonte();
    if ((ME.stAcc -= dt) <= 0){ ME.stAcc = 3; mandarStats(); }
    hud();
  }
  // ruidos del monte durante la Cacería: cada 13 s puede pasar algo (todos lo oyen igual: misma semilla y mismo lugar)
  // nenes que se ríen, cadenas, una mujer que grita lejos, "vení..." al oído, llanto, golpes, aullidos, pasos alrededor
  const AMB = [['nene', 2], ['cadenas', 2], ['mujer', 2], ['veni', 2], ['t:llanto', 1], ['t:golpes', 2], ['t:aullido', 1], ['t:lechuza', 1], ['t:susurro', 2], ['t:pasos', 2], ['t:crujido', 1], ['t:quiebre', 2]];
  function ambienteMonte(){
    if (S.ph !== 'noche' && S.ph !== 'huida') return;
    const w = Math.floor(S.el / 13); if (w === ME.ambW) return; ME.ambW = w; if (w < 1) return;
    const r = rng(((M.seed * 977) ^ (w * 7919 + 13)) >>> 0); if (r() > .7) return;
    const vivos = humanos().filter(id => S.P[id] && (S.P[id].s === 'libre' || S.P[id].s === 'escondido')).sort(); if (!vivos.length) return;
    const q = posDe(vivos[Math.floor(r() * vivos.length)]); if (!q) return;
    const tot = AMB.reduce((a, x) => a + x[1], 0); let x0 = r() * tot, tipo = 'nene'; for (const [k, p] of AMB){ if ((x0 -= p) <= 0){ tipo = k; break; } }
    const cerca = tipo === 'veni' || tipo === 't:susurro', d = cerca ? 4 + r() * 5 : 16 + r() * 30, a = r() * Math.PI * 2, x = +(q.x + Math.sin(a) * d).toFixed(1), z = +(q.z + Math.cos(a) * d).toFixed(1), sd = Math.floor(r() * 1e9);
    if (tipo.startsWith('t:')) snd('terr', { t: tipo.slice(2), x, z, r0: d, s: sd }); else snd(tipo, { x, z, r0: d });
  }
  let plT = 0;
  function hud(){
    const P = S.P[yo()] || {};
    const ph = S.ph === 'intro' ? 'Empieza la noche' : S.ph === 'noche' ? 'Noche' : S.ph === 'huida' ? (S.ex === 3 ? '¡Escapá! Tranquera y puente' : S.ex === 1 ? '¡Escapá por la tranquera!' : '¡Escapá por el puente de fierro!') : 'Fin';
    // la luna se va tapando con la noche; en la huida se pone roja
    if (S.ph !== ME.phK){ ME.phK = S.ph; ME.tlMax = S.tl; } ME.tlMax = Math.max(ME.tlMax || 1, S.tl);
    const prog = S.ph === 'noche' ? 1 - S.tl / (ME.tlMax || 1) : S.ph === 'intro' ? 0 : 1;
    const lleva = S.of.findIndex(o => o.s === 1 && o.by === yo());
    const ofs = S.of.map((o, i) => `<div class="of ${o.s === 3 ? 'ok' : i === lleva ? 'llevo' : ''}" title="${esc(OFR[i].n)}">${OFR[i].ic}</div>`).join('');
    const ch = []; let st = '';
    if (ME.rol === 'hu'){
      if (P.s === 'perdido') st = `🪢 Atado a un árbol · te lleva en ${Math.ceil(P.pt)} s · gritá y esperá`;
      else if (P.s === 'fantasma' || P.s === 'escapo'){
        st = P.s === 'fantasma' ? '👻 Sos un fantasma' : '🏃 ¡Escapaste!';
        if (ME.spec && !mirables().includes(ME.spec)) mirar(1);
        st += ME.spec ? ` · mirando a ${nombre(ME.spec)}${isPb(ME.spec) ? ' (Pombero)' : ''} · E/clic: otro · Q: anterior · R: dejar` : ' · E: mirar a los demás';
      }
      else if (P.s === 'escondido') st = `🫥 Escondido · ${Math.max(0, CZ.ESC_MAX - (ME.escT || 0)).toFixed(0)} s`;
      else {
        if (lleva >= 0) ch.push(`${OFR[lleva].ic} llevás ${OFR[lleva].n}`);
        if (P.ro) ch.push('📿 rosario (F)');
        if (P.fo > 0) ch.push(`🔥 ${P.fo} fósforo${P.fo > 1 ? 's' : ''} (G)`);
        if (ME.luzT > 0) ch.push(`🔥 prendido ${Math.ceil(ME.luzT)} s`);
      }
      const atados = humanos().filter(id => S.P[id].s === 'perdido').length; if (atados) ch.push(`🪢 ${atados} atado${atados > 1 ? 's' : ''}`);
    } else {
      const libres = humanos().filter(id => ['libre', 'escondido'].includes(S.P[id].s)).length;
      ch.push(`👤 ${libres} libre${libres !== 1 ? 's' : ''}`); if (furia()) ch.push('🔥 furioso'); if (ME.disf) ch.push(`🎭 ${nombre(ME.disf)} (${Math.ceil(ME.disfT)} s)`); if (ME.noHab > 0) ch.push(`⛔ sin habilidades ${Math.ceil(ME.noHab)} s`);
    }
    const rojo = S.ph === 'huida' && S.tl < 30;
    hudEl.innerHTML = `<div class="luna ${S.ph === 'huida' ? 'roja' : ''}"><i style="--s:${(-110 + 110 * prog).toFixed(0)}%"></i></div><div class="c"><div class="ph">${esc(ph)}</div><div class="t ${rojo ? 'rojo' : ''}">${fmt(S.tl)}</div><div class="ofs">${ofs}</div>${st || ch.length ? `<div class="st">${esc(st)}${ch.map(c => `<span class="ch">${esc(c)}</span>`).join('')}</div>` : ''}<div class="ab">mantené X: abandonar</div></div>`;
    // los jugadores (a la izquierda): el Pombero no sabe quién está escondido
    if ((plT -= 1 / 30) > 0) return; plT = .25;
    const fila = (id, cls, ic, small = '') => `<div class="p ${cls} ${id === yo() ? 'yo' : ''}"><b>${ic}</b>${esc(nombre(id)).slice(0, 14)}${small ? `<small>${esc(small)}</small>` : ''}</div>`;
    let h = '<h4>EN EL MONTE</h4>';
    for (const id of M.pb) h += fila(id, 'pb', '👹', 'Pombero');
    for (const id of humanos()){
      const Q = S.P[id]; if (!Q || Q.s === 'fuera') continue; let s2 = Q.s; if (s2 === 'escondido' && ME.rol === 'pb') s2 = 'libre';
      h += fila(id, s2, s2 === 'perdido' ? '🪢' : s2 === 'fantasma' ? '👻' : s2 === 'escapo' ? '✔' : s2 === 'escondido' ? '🫥' : (nombre(id)[0] || '?').toUpperCase(), s2 === 'perdido' ? `${Math.ceil(Q.pt)} s` : s2 === 'escapo' ? 'escapó' : s2 === 'fantasma' ? '' : '');
    }
    plEl.innerHTML = h;
  }
  // dibujar lo de la partida para todos (también para los que miran de afuera)
  // marcas para los humanos: un haz de luz que atraviesa la niebla y una flecha en pantalla (pegada al borde si queda fuera de vista)
  //  · atados (amarillo): nombre, distancia y tiempo que les queda
  //  · altar (celeste): solo mientras llevás una ofrenda
  //  · salidas (verde): los primeros 10 s después de abrirse, y se van apagando
  const hazGeo = new THREE.CylinderGeometry(.18, .5, 40, 8, 1, true).translate(0, 20, 0), vProj = new THREE.Vector3();
  function marca1(key, x, z, col, alfa, txt){
    let a = M.atM.get(key);
    if (!a){
      const haz = new THREE.Mesh(hazGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .3, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      haz.renderOrder = 998; scene.add(haz);
      const el = document.createElement('div'); el.className = 'czAt'; el.style.color = '#' + col.toString(16).padStart(6, '0'); document.body.appendChild(el);
      a = { haz, el }; M.atM.set(key, a);
    }
    a.usado = true;
    const y = api.groundY(x, z);
    a.haz.visible = alfa > .01; a.haz.position.set(x, y, z); a.haz.material.opacity = alfa * (.22 + .1 * Math.sin(t * 4));
    if (!txt || alfa < .05){ a.el.style.display = 'none'; return; }
    const d = Math.hypot(x - api.pos.x, z - api.pos.z);
    vProj.set(x, y + 1.8, z).project(camera);
    const W = innerWidth, H = innerHeight, atras = vProj.z > 1;
    let sx = (vProj.x * .5 + .5) * W, sy = (-vProj.y * .5 + .5) * H;
    if (atras){ sx = W - sx; sy = H - sy; }
    const m = 46, fuera = atras || sx < m || sx > W - m || sy < m || sy > H - m;
    if (fuera){
      const cx = W / 2, cy = H / 2, dx = sx - cx; let dy = sy - cy; if (atras && Math.abs(dy) < 1) dy = 1;
      const k = Math.min((W / 2 - m) / Math.max(1e-3, Math.abs(dx)), (H / 2 - m) / Math.max(1e-3, Math.abs(dy)));
      sx = cx + dx * k; sy = cy + dy * k;
    }
    const ang = fuera ? Math.atan2(sy - H / 2, sx - W / 2) * 180 / Math.PI + 90 : 180;
    a.el.style.display = 'block'; a.el.style.opacity = Math.min(1, alfa).toFixed(2); a.el.style.left = sx + 'px'; a.el.style.top = sy + 'px';
    a.el.innerHTML = `<b style="transform:rotate(${ang.toFixed(0)}deg)">▲</b>${txt.replace('{d}', Math.round(d))}`;
  }
  function marcarAtados(){
    for (const [, a] of M.atM) a.usado = false;
    const P0 = S.P[yo()];
    const veo = M.mine && ME.rol === 'hu' || !M.mine && !!busy;   // los humanos (y los de afuera); el Pombero ya sabe dónde los dejó
    if (veo){
      for (const id of humanos()){
        const P = S.P[id], q = posDe(id);
        if (id !== yo() && P.s === 'perdido' && q) marca1('at' + id, q.x, q.z, 0xffd34a, 1, `🪢 ${esc(nombre(id))} · {d} m<br><span style="color:#ff9a7a">${Math.ceil(P.pt)} s</span>`);
      }
      const vivo = !M.mine || P0 && (P0.s === 'libre' || P0.s === 'escondido');
      const al = M.map.altares[S.alt];
      const lleva = S.of.findIndex(o => o.s === 1 && o.by === yo());
      if (al && vivo && lleva >= 0 && (S.ph === 'noche' || S.ph === 'huida')) marca1('alt', al.x, al.z, 0x8fd3ff, .9, `⛪ Altar · {d} m`);   // solo con una ofrenda en la mano
      if (S.ph === 'huida' && M.salT != null){
        const e = M.t - M.salT, alfa = e < 7 ? 1 : Math.max(0, 1 - (e - 7) / 3);
        if (alfa > 0) for (let k = 0; k < 2; k++) if (S.ex & (1 << k)){ const sl = M.map.SAL[k]; marca1('sal' + k, sl.x, sl.z, 0x7dff8a, alfa, `🚪 ${sl.nombre[0].toUpperCase() + sl.nombre.slice(1)} · {d} m`); }
      }
    }
    for (const [, a] of M.atM) if (!a.usado){ a.haz.visible = false; a.el.style.display = 'none'; }
  }
  function dibujar(dt){
    const cam = camera.position, now = performance.now();
    marcarAtados();
    // ofrendas: brillan de cerca y tintinean bajito (a menos de 12 m)
    S.of.forEach((o, i) => {
      const g = M.ofM[i]; if (!g) return;
      const visible = o.s === 0 || o.s === 2; g.visible = visible;
      if (visible){ g.position.set(o.x, o.y + .12 + .04 * Math.sin(t * 2 + i), o.z); g.rotation.y = t * .6; const d = Math.hypot(cam.x - o.x, cam.z - o.z); g.userData.gl.material.opacity = Math.max(0, 1 - d / 18) * (.6 + .3 * Math.sin(t * 3 + i)); }
    });
    if (ME.rol === 'hu' && (ME.tinT -= dt) <= 0){ ME.tinT = 3; for (const o of S.of) if ((o.s === 0 || o.s === 2) && Math.hypot(api.pos.x - o.x, api.pos.z - o.z) < 12) snd('tintin', { x: o.x, z: o.z, bajito: 1 }); }
    // fósforos: cajitas con un destellito; llamitas de los que tienen uno prendido (se ven de lejos)
    M.fos.forEach((f, i) => { const g = M.fosM[i]; if (!g) return; const on = !(S.fos & (1 << i)); g.visible = on; if (on){ const d = Math.hypot(cam.x - f.x, cam.z - f.z); g.userData.gl.material.opacity = Math.max(0, 1 - d / 12) * (.35 + .5 * Math.max(0, Math.sin(t * 3 + i * 2))); } });
    { let k = 0; for (const [id, tl] of M.luz){ const nt = tl - dt; if (nt <= 0 || S.P[id]?.s !== 'libre'){ M.luz.delete(id); continue; } M.luz.set(id, nt); const L = M.llamas[k]; if (!L) continue; const q = posDe(id); if (!q || (id === yo() && false)) continue; k++;
        const fl = .85 + .15 * Math.sin(t * 23 + k) * Math.sin(t * 9.7), a = Math.min(1, nt / 1, (9 - nt) / .3); L.position.set(q.x + Math.sin(q.f || 0) * .35, (q.y ?? api.groundY(q.x, q.z)) + 1.25, q.z + Math.cos(q.f || 0) * .35);
        L.userData.l.intensity = 2.6 * a * fl; L.userData.sp.visible = L.userData.nu.visible = true; L.userData.sp.material.opacity = a * fl; L.userData.sp.scale.setScalar(.5 + .2 * fl); L.userData.nu.material.opacity = .3 * a * fl; }
      for (; k < M.llamas.length; k++){ const L = M.llamas[k]; L.userData.l.intensity = 0; L.userData.sp.visible = L.userData.nu.visible = false; } }
    // rosarios: después del minuto 1, con un destellito de cerca
    M.ros.forEach((r, i) => { const g = M.rosM[i]; const on = S.el >= 60 && !(S.ros & (1 << i)); g.visible = on; if (on){ const d = Math.hypot(cam.x - r.x, cam.z - r.z); g.userData.gl.material.opacity = Math.max(0, 1 - d / 10) * (.4 + .6 * Math.max(0, Math.sin(t * 4 + i))); } });
    // altar: el de ahora, con las velas que se ven de lejos
    M.altM.forEach((a, i) => {
      a.g.visible = i === S.alt && S.ph !== 'intro';
      if (!a.g.visible) return;
      const d = Math.hypot(cam.x - a.g.position.x, cam.z - a.g.position.z);
      a.halo.material.opacity = Math.min(.55, Math.max(0, 1 - d / 70)) * (.8 + .2 * Math.sin(t * 5));
      for (const v of a.velas){ v.material.opacity = Math.max(.15, 1 - d / 60); v.scale.setScalar(.4 + .08 * Math.sin(t * 13 + v.position.x * 9)); }
      const n = S.of.filter(o => o.s === 3).length; if (a.dejadas.children.length !== n){ a.dejadas.clear(); for (let k = 0; k < n; k++){ const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .14, .12), new THREE.MeshLambertMaterial({ color: OFR[k].c })); m.position.set(-.35 + k * .23, .07, 0); a.dejadas.add(m); } }
    });
    // los Pomberos
    for (const id of M.pb){
      if (!presente(id)) { const o = M.pbM.get(id); if (o){ o.P.g.visible = false; o.toc.visible = false; } continue; }
      const o = pbModel(id), q = posDe(id); if (!q) continue;
      const mineP = id === yo(), ps = mineP ? { h: ME.hid, d: ME.disf, st: ME.stun > 0, rm: ME.remoT > 0 } : (M.ps.get(id) || { h: 0, d: '', st: 0, rm: 0 });
      const peer = mineP ? null : mp.getPeer?.(id);
      o.remo.update(dt);
      if (o.stunT > 0) o.stunT -= dt;
      // disfrazado: los demás ven a la persona copiada (con su nombre arriba, de cerca); él se ve medio transparente
      const disf = ps.d && S.P[ps.d] ? ps.d : '';
      if (peer){
        if (disf){
          if (o.d !== disf){ o.d = disf; const vp = disf === yo() ? null : mp.getPeer?.(disf); const lk = disf === yo() ? api.myLook() : vp?.lookSig; if (lk){ applyLook(THREE, env.lam, peer.avatar, decodeLook(lk)); o.look = 1; } if (o.tag) scene.remove(o.tag); o.tag = tagSprite(nombre(disf)); }
          peer.avatar.g.visible = !ps.h;
          if (o.tag){ o.tag.position.set(q.x, q.y + 2.3, q.z); o.tag.visible = Math.hypot(cam.x - q.x, cam.z - q.z) < 10; }
        } else {
          if (o.d){ o.d = ''; if (peer.lookSig) applyLook(THREE, env.lam, peer.avatar, decodeLook(peer.lookSig)); o.look = null; if (o.tag){ scene.remove(o.tag); o.tag = null; } }
          peer.avatar.g.visible = false;
        }
        if (peer.rpg) peer.rpg.visible = false;
      }
      const showModel = !ps.h && !(disf && peer) && !ps.rm;
      o.P.g.visible = showModel; o.toc.visible = !!ps.h;
      if (mineP){ api.setHideMe(true); for (const m of o.P.mats) m.userData.op = disf ? .45 : 1; }
      if (showModel){
        o.P.g.position.set(q.x, mineP ? api.pos.y : q.y, q.z); o.P.g.rotation.y = q.f;
        if (o.stunT > 0 || ps.st){ o.P.g.position.x += R(-.05, .05); o.P.g.position.z += R(-.05, .05); }
        o.P.pose(dt, q.sp > 8 ? 'corre' : q.sp > .5 ? 'camina' : 'quieto', 1);
      }
      if (ps.h){ o.toc.position.set(q.x, api.groundY(q.x, q.z), q.z); o.toc.rotation.y = q.f; const on = (t + id.length) % 5 < .25; for (const e of o.ojos) e.visible = on; }
      // huellas al revés, siempre
      if (o.lx === null){ o.lx = q.x; o.lz = q.z; }
      const dh = Math.hypot(q.x - o.lx, q.z - o.lz);
      if (dh > 4){ o.lx = q.x; o.lz = q.z; } else if (dh > .75 && !disf){ huellas.pisar(q.x, q.z, Math.atan2(q.x - o.lx, q.z - o.lz)); o.lx = q.x; o.lz = q.z; }
    }
    huellas.update(dt);
    // humanos: escondidos y fantasmas no se ven; los nombres, solo de cerca; los atados con la soga
    for (const id of humanos()){
      const P = S.P[id], q = posDe(id); if (!P || !q) continue;
      if (id !== yo()){ const peer = mp.getPeer?.(id); if (peer && (P.s === 'escondido' || P.s === 'fantasma')) peer.avatar.g.visible = false; }
      else if (M.mine && ME.rol === 'hu') api.setHideMe(P.s === 'escondido');
      let tg = M.tags.get(id);
      const ver = id !== yo() && P.s === 'libre' || P.s === 'perdido';
      if (ver && id !== yo()){ if (!tg){ tg = tagSprite(nombre(id)); M.tags.set(id, tg); } tg.position.set(q.x, q.y + 2.3, q.z); tg.visible = Math.hypot(cam.x - q.x, cam.z - q.z) < (P.s === 'perdido' ? 25 : 10); }
      else if (tg) tg.visible = false;
      let so = M.sogas.get(id);
      if (P.s === 'perdido'){ if (!so){ so = new THREE.Mesh(new THREE.TorusGeometry(.42, .04, 5, 16), new THREE.MeshLambertMaterial({ color: 0xa08a5a })); so.rotation.x = Math.PI / 2; scene.add(so); M.sogas.set(id, so); } so.visible = true; so.position.set(q.x - .2, q.y + 1.05, q.z); }
      else if (so) so.visible = false;
    }
    // marcas del Pombero
    for (const s of M.sil){ s.t -= dt; for (const m of s.g.children) m.material.opacity = Math.max(0, Math.min(.65, s.t / 1.5)); if (s.t <= 0) scene.remove(s.g); }
    M.sil = M.sil.filter(s => s.t > 0);
    for (const r of M.rip){ r.t += dt; r.m.scale.setScalar(1 + r.t * 5); r.m.material.opacity = Math.max(0, .6 - r.t * .6); if (r.t > 1) scene.remove(r.m); }
    M.rip = M.rip.filter(r => r.t <= 1);
    for (const k of M.marks){ k.t -= dt; k.m.material.opacity = Math.max(0, Math.min(.5, k.t)); if (k.t <= 0) scene.remove(k.m); }
    M.marks = M.marks.filter(k => k.t > 0);
  }

  function prompt(){
    if (M && M.mine && ME.rol){
      if (M.fin) return '';
      if (ME.rol === 'pb'){
        if (ME.hid) return 'E: salir de golpe' + (ME.hidT >= 4 && ME.cd.burst <= 0 ? ' (con empujón)' : '');
        const ei = M.map.escondites.findIndex(ec => Math.hypot(api.pos.x - ec.x, api.pos.z - ec.z) < 2.3);
        return ei >= 0 && puede() ? `Clic: revisar ${M.map.escondites[ei].txt}` : '';
      }
      const a = huAccion(); return a ? a[0] : '';
    }
    if (cercaDelCartel() && api.state().onFoot){
      if (busy) return `Cacería en curso (${busy.pl.length} jugando)`;
      if (!mp.connected && !api.isAdmin()) return 'Cacería: entrá a una sala online con amigos para jugar';
      return LB.on ? 'L: listo · P: quiero ser el Pombero · Q: salir de la sala' : 'E: Cacería — El Pombero sos vos';
    }
    return '';
  }
  function keyE(){
    if (M && M.mine) return true;
    if (!cercaDelCartel() || !api.state().onFoot) return false;
    if (!mp.connected && !api.isAdmin()){ msg('Cacería', 'Necesitás estar en una sala online con amigos (3 o más)', 2.5); return true; }
    if (!LB.on) lbEnter();
    return true;
  }

  return {
    update, onNet, key, click, prompt, keyE, CARTEL,
    get playing(){ return !!(M && M.mine && ME.rol); },
    get active(){ return !!M; },            // hay una cacería en el monte (el cercado está puesto)
    get busy(){ return !!busy; },
    get inLobby(){ return LB.on; },
    get role(){ return ME.rol; },
    isPomberoId: id => !!M && M.pb.includes(id),
    hidesPeer: id => { if (!M || !S) return false; if (M.pb.includes(id)) return true; const P = S.P[id]; return !!P && (P.s === 'escondido' || P.s === 'fantasma'); },
    _debug: () => ({ M, S, ME, LB, MP }),
    _remo: (x, z) => remoElegir(x, z),   // para las pruebas: como hacer clic en el mapa
  };
}
