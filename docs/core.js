const W = 846, TAU = Math.PI * 2;
const C = { bg: '#16130f', line: '#3a3229', ink: '#f6f0e6', soft: '#b5aa9a', off: '#2b251e', amber: '#ffb224', hot: '#ff6b3d', wood: '#6b5138', black: '#0c0a08' };
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAY = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (dt, s) => 1 - Math.exp(-dt * s);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k)))})`; };
const shade = (h, k) => `rgb(${rgb(h).map((v) => Math.round(clamp(v * k, 0, 255)))})`, rgba = (h, a) => `rgba(${rgb(h)},${a})`;

// Contributions grouped by month.
const months = [];
for (const d of CAL.weeks.flatMap((w) => w.contributionDays)) {
  const k = d.date.slice(0, 7);
  let m = months.at(-1);
  if (!m || m.k !== k) months.push(m = { k, s: MON[k.slice(5) - 1], y: +k.slice(0, 4), mo: +k.slice(5), n: 0, days: new Map() });
  m.n += d.contributionCount;
  m.days.set(+d.date.slice(8), d.contributionCount);
}
const total = CAL.totalContributions, maxM = Math.max(1, ...months.map((m) => m.n)), maxD = Math.max(1, ...months.flatMap((m) => [...m.days.values()]));
const PW = 790 / months.length, MX = (k) => 28 + PW * (k + .5);
const say = (n) => (n ? `${n} contribution${n > 1 ? 's' : ''}` : 'no contributions');
const daysIn = (m) => new Date(Date.UTC(m.y, m.mo, 0)).getUTCDate();

// Sound stays off until the visitor asks for it.
let ac = null, sound = false;
const snd = document.getElementById('snd');
snd.onclick = () => {
  sound = !sound;
  if (sound) { ac ??= new AudioContext(); ac.resume(); }
  snd.setAttribute('aria-pressed', sound);
  snd.textContent = sound ? 'Sound is on' : 'Sound is off';
};
function tone(f, d = .5, type = 'sine', v = .12, to = f, wait = 0) {
  if (!sound) return;
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
function hiss(d = .2, v = .1, hp = 800) {
  if (!sound) return;
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
  s.connect(f).connect(g).connect(ac.destination); s.start();
}
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28].map((s) => 220 * 2 ** (s / 12));

// Drawing helpers.
function text(c, s, x, y, size = 13, col = C.soft, al = 'center', w = 400) {
  c.font = `${w} ${size}px -apple-system,'Segoe UI',Roboto,Arial,sans-serif`; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y);
}
const poly = (c, pts, f) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = f; c.fill(); };
const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = f; c.fill(); };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
const line = (c, pts, col, w) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const glow = (c, x, y, r, a, col = C.amber) => {
  if (r < 1 || a < .01) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, Math.min(1, a))); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
};
const title = (c, n) => { text(c, `${total} contributions in the last year`, 28, 38, 16, C.ink, 'left', 700); text(c, n, 28, 60, 13, C.soft, 'left'); };
const segDist = (x, y, a, b, d, e) => { const l = (d - a) ** 2 + (e - b) ** 2, t = l ? clamp(((x - a) * (d - a) + (y - b) * (e - b)) / l, 0, 1) : 0; return Math.hypot(x - a - t * (d - a), y - b - t * (e - b)); };
const prune = (list) => { for (let i = list.length; i--;) if (list[i].l <= 0) list.splice(i, 1); };

// Each scene gets a canvas, a tooltip, a row of buttons and a pointer in scene coordinates.
const scenes = [];
function scene(id, h, make) {
  const el = (n, cls = '') => Object.assign(document.createElement(n), { className: cls });
  const st = el('div', 'stage'), cv = el('canvas'), tip = el('div', 'tip'), row = el('div', 'row');
  st.append(cv, tip); document.getElementById(id).append(st, row);
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', `${total} GitHub contributions in the last year. ` + months.map((m) => `${m.s} ${m.y}: ${m.n}`).join(', '));
  const c = cv.getContext('2d'), p = { x: -999, y: -999, px: -999, py: -999, vx: 0, vy: 0, in: false, down: false, moved: 0 };
  const s = make({ p, button: (t, f) => { const b = el('button'); b.textContent = t; b.onclick = () => f(b); row.append(b); return b; } });
  const size = () => { const r = Math.min(2, devicePixelRatio || 1) * st.clientWidth / W; cv.width = W * r; cv.height = h * r; c.setTransform(r, 0, 0, r, 0, 0); };
  new ResizeObserver(size).observe(st); size();
  const at = (e) => {
    const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * W / b.width;
    if (p.in) p.moved += Math.hypot(x - p.x, y - p.y); else { p.px = x; p.py = y; }
    p.x = x; p.y = y; p.in = true;
  };
  const leave = () => { p.in = false; p.down = false; s.up?.(); };
  cv.addEventListener('pointerdown', (e) => { at(e); p.down = true; p.moved = 0; try { cv.setPointerCapture(e.pointerId); } catch {} s.down?.(); });
  cv.addEventListener('pointermove', at);
  cv.addEventListener('pointerup', (e) => { at(e); if (p.down && p.moved < 6) s.click?.(); p.down = false; s.up?.(); if (e.pointerType !== 'mouse') p.in = false; });
  cv.addEventListener('pointerleave', () => { if (!p.down) leave(); });
  cv.addEventListener('pointercancel', leave);
  const o = { s, c, h, p, tip, cv, st, on: true };
  new IntersectionObserver(([e]) => { if (!o.force) o.on = e.isIntersecting; }).observe(st);
  scenes.push(o);
}

let last = performance.now();
function loop(now) {
  const dt = clamp((now - last) / 1000, .001, .033); last = now;
  for (const { s, c, h, p, tip, cv, st, on } of scenes) {
    if (!on) continue; // scenes off screen cost nothing
    p.vx = p.in ? lerp(p.vx, (p.x - p.px) / dt, .5) : 0; p.vy = p.in ? lerp(p.vy, (p.y - p.py) / dt, .5) : 0;
    s.update(dt);
    c.globalAlpha = 1; c.fillStyle = C.bg; c.fillRect(0, 0, W, h); s.draw(c);
    p.px = p.x; p.py = p.y;
    const w = p.in && s.tip();
    if (w) {
      if (tip.textContent !== w) tip.textContent = w;
      const k = st.clientWidth / W, y = p.y * k - tip.offsetHeight - 18;
      tip.style.transform = `translate(${clamp(p.x * k - tip.offsetWidth / 2, 6, st.clientWidth - tip.offsetWidth - 6)}px,${y < 4 ? p.y * k + 22 : y}px)`;
    }
    tip.style.opacity = w ? 1 : 0;
    cv.style.cursor = (p.in && s.cursor()) || 'default';
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
