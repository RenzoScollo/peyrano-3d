// Rueda de gestos (G), estilo menú de bailes: aparece en el centro, se elige moviendo el mouse hacia un gajo
// (con el mouse capturado), tocando / clickeando el gajo, o con los números 1 a 6. Click, G otra vez o soltar elige; Esc cierra.
import { EMOTES } from './multiplayer.js';

export function createEmoteWheel({ onPick, onOpen, onClose }) {
  const keys = Object.keys(EMOTES).map(Number);
  const N = keys.length, R = 150, R0 = 58;
  const css = document.createElement('style');
  css.textContent = `
  #emoWheel{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;pointer-events:none;font-family:system-ui,Segoe UI,sans-serif}
  #emoWheel.on{display:flex}
  #emoWheel .ew-bg{position:absolute;inset:0;background:radial-gradient(circle at center,rgba(30,10,60,.45),rgba(0,0,0,.25) 60%,transparent 80%);pointer-events:auto}
  #emoWheel svg{position:relative;width:340px;height:340px;overflow:visible;filter:drop-shadow(0 10px 30px rgba(0,0,0,.55));animation:ewIn .16s ease-out}
  @keyframes ewIn{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
  #emoWheel path{fill:rgba(28,22,64,.82);stroke:rgba(150,200,255,.55);stroke-width:2;cursor:pointer;pointer-events:auto;transition:fill .08s}
  #emoWheel path.hi{fill:url(#ewGrad);stroke:#fff;stroke-width:3}
  #emoWheel text{pointer-events:none;fill:#fff;text-anchor:middle;dominant-baseline:middle}
  #emoWheel .em{font-size:38px}
  #emoWheel .lb{font-size:11px;font-weight:900;letter-spacing:1px;text-transform:uppercase;fill:#cfe3ff}
  #emoWheel .lb.sm{font-size:8.5px;letter-spacing:.3px}
  #emoWheel .nm{font-size:10px;font-weight:900;fill:#ffe066}
  #emoWheel .ct{fill:rgba(12,10,30,.92);stroke:rgba(150,200,255,.6);stroke-width:2}
  #emoWheel .cn{font-size:15px;font-weight:900;letter-spacing:1px;text-transform:uppercase}
  #emoWheel .cs{font-size:9px;fill:#9fb4d8;letter-spacing:.8px}`;
  document.head.appendChild(css);

  const el = document.createElement('div'); el.id = 'emoWheel';
  const C = 170, a0 = -Math.PI / 2 - Math.PI / N;   // el primer gajo queda arriba
  const pt = (r, a) => `${(C + Math.cos(a) * r).toFixed(1)},${(C + Math.sin(a) * r).toFixed(1)}`;
  let svg = `<svg viewBox="0 0 340 340"><defs><linearGradient id="ewGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fd1ff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>`;
  keys.forEach((k, i) => {
    const s = a0 + i * 2 * Math.PI / N + .03, e = a0 + (i + 1) * 2 * Math.PI / N - .03, m = (s + e) / 2;
    svg += `<path data-i="${i}" d="M${pt(R0, s)} L${pt(R, s)} A${R},${R} 0 0 1 ${pt(R, e)} L${pt(R0, e)} A${R0},${R0} 0 0 0 ${pt(R0, s)} Z"/>`;
    const [x, y] = pt((R + R0) / 2, m).split(',');
    const lbl = EMOTES[k][2] || EMOTES[k][1];
    svg += `<text class="em" x="${x}" y="${+y - 8}">${EMOTES[k][0]}</text><text class="lb${lbl.length > 9 ? ' sm' : ''}" x="${x}" y="${+y + 24}">${lbl}</text>`;
    const [nx, ny] = pt(R - 12, m).split(',');
    svg += `<text class="nm" x="${nx}" y="${ny}">${i + 1}</text>`;
  });
  svg += `<circle class="ct" cx="${C}" cy="${C}" r="${R0 - 6}"/><text class="cn" id="ewName" x="${C}" y="${C - 5}">GESTOS</text><text class="cs" x="${C}" y="${C + 14}">G / CLICK</text></svg>`;
  el.innerHTML = `<div class="ew-bg"></div>${svg}`;
  document.body.appendChild(el);
  const paths = [...el.querySelectorAll('path')], nameEl = el.querySelector('#ewName');

  let open = false, hi = -1, vx = 0, vy = 0;
  function setHi(i) {
    if (i === hi) return;
    hi = i;
    paths.forEach((p, j) => p.classList.toggle('hi', j === i));
    const cn = i >= 0 ? (EMOTES[keys[i]][2] || EMOTES[keys[i]][1]) : 'GESTOS';
    nameEl.textContent = cn;
    nameEl.style.fontSize = cn.length > 9 ? '12px' : '';
  }
  function show() { if (open) return; open = true; vx = vy = 0; setHi(-1); el.classList.add('on'); onOpen?.(); }
  function hide() { if (!open) return; open = false; el.classList.remove('on'); onClose?.(); }
  function pick(i) { const k = keys[i]; hide(); if (k) onPick(k); }
  paths.forEach((p, i) => {
    p.addEventListener('pointerenter', () => setHi(i));
    p.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pick(i); });
  });
  el.querySelector('.ew-bg').addEventListener('pointerdown', e => { e.preventDefault(); hide(); });

  return {
    get isOpen() { return open; },
    open: show, close: hide,
    toggle() { if (!open) show(); else if (hi >= 0) pick(hi); else hide(); },
    // mouse capturado: un cursor virtual elige el gajo según hacia dónde lo muevas
    move(dx, dy) {
      vx += dx; vy += dy; const l = Math.hypot(vx, vy);
      if (l > 90) { vx *= 90 / l; vy *= 90 / l; }
      if (l < 22) { setHi(-1); return; }
      let a = Math.atan2(vy, vx) - a0; a = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      setHi(Math.floor(a / (2 * Math.PI / N)));
    },
    confirm() { if (hi >= 0) pick(hi); else hide(); },
    pickNum(n) { if (n >= 1 && n <= N) pick(n - 1); },
  };
}
