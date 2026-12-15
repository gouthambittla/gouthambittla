// The porcupine tree: quills aim at the mouse, fire on click, then regrow
scene('tree', 440, ({ p, button }) => {
  const M = (months.length - 1) / 2, shots = []; let t = 0;
  const T = months.map((m, k) => {
    const x = 66 + k * 714 / (M * 2), y = 248 - 84 * Math.sin(Math.PI * k / (M * 2)) - (k % 2) * 36;
    return { m, k, x0: x, y0: y, x, y, vx: 0, vy: 0, b: 0, g: 1, r: m.n ? 13 + Math.sqrt(m.n / maxM) * 27 : 0, hot: m.n / maxM > .8, d: Array.from({ length: m.n }, (_, i) => { const z = 1 - 2 * (i + .5) / m.n, a = i * 2.39996, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), s * Math.sin(a), z, .92 + rnd(i * 7 + k) * .25]; }) };
  });
  const spin = (d, b) => { const a = (still ? 0 : t * .35) + b.k, ca = Math.cos(a), sa = Math.sin(a); return [d[0] * ca + d[2] * sa, d[1], d[2] * ca - d[0] * sa, d[3]]; };
  const hit = () => (p.in ? T.find((b) => Math.hypot(p.x - b.x, p.y - b.y) < Math.max(22, b.r + 6)) : null);
  const fire = (b) => {
    if (!b.m.n || b.g < .6) return;
    for (const d of b.d) { const [x, y] = spin(d, b), v = 170 + Math.random() * 240; shots.push({ x: b.x + x * b.r, y: b.y + y * b.r, vx: x * v + (Math.random() - .5) * 50, vy: y * v - 90, a: 0, l: 5, st: false, gy: 388 + Math.random() * 26, len: b.r * .75, c: b.hot ? C.hot : C.amber }); }
    b.g = 0; hiss(.3, .14, 2200); tone(700, .25, 'triangle', .08, 180);
  };
  button('Fire every branch', () => T.forEach((b, i) => setTimeout(() => fire(b), i * 90)));
  button('Gust of wind', () => { T.forEach((b, i) => setTimeout(() => { b.vx += 260 + Math.random() * 120; b.vy -= 40; }, i * 35)); hiss(1.2, .06, 500); });
  return {
    click() { const b = hit(); if (b) fire(b); },
    update(dt) {
      t += dt;
      for (const b of T) {
        const d = Math.hypot(b.x - p.x, b.y - p.y), near = p.in ? clamp(1 - (d - b.r) / 95, 0, 1) : 0; b.b = lerp(b.b, near, ease(dt, 10));
        if (p.in && d < 170) { b.vx += clamp(p.vx, -1500, 1500) * dt * 1.1 * (1 - d / 170); b.vy += clamp(p.vy, -1500, 1500) * dt * .5 * (1 - d / 170); }
        b.vx += ((b.x0 - b.x) * 62 + (still ? 0 : Math.sin(t * 1.1 + b.k * .7) * 26)) * dt; b.vy += (b.y0 - b.y) * 62 * dt; const f = Math.exp(-dt * 2.6); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.g = Math.min(1, b.g + dt * .55);
      }
      for (const s of shots) {
        s.l -= dt; if (s.st) continue;
        s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a = Math.atan2(s.vy, s.vx);
        if (s.y > s.gy) { s.st = true; s.y = s.gy; if (Math.sin(s.a) < .5) s.a = Math.PI / 2 + (Math.random() - .5); }
      }
      prune(shots);
    },
    draw(c) {
      c.beginPath(); c.ellipse(423, 402, 300, 20, 0, 0, TAU); c.fillStyle = C.off; c.fill(); c.lineCap = 'round';
      const order = [...T].sort((a, b) => b.k % 2 - a.k % 2);
      for (const b of order) {
        const i = b.k - M, sx = 423 + i * 2.4, o = (b.x0 - sx) * .12; c.beginPath(); c.moveTo(sx, 342); c.bezierCurveTo(sx + o, 258 + Math.abs(i) * 5, b.x - o, b.y + 84, b.x, b.y);
        c.strokeStyle = b.k % 2 ? shade(C.wood, .75) : C.wood; c.lineWidth = 6.5 - Math.abs(i) * .35; c.stroke();
      }
      poly(c, [[400, 399], [409, 380], [407, 350], [404, 322], [442, 322], [438, 350], [437, 380], [448, 399], [470, 404], [376, 404]], C.wood); poly(c, [[424, 322], [442, 322], [438, 350], [437, 380], [448, 399], [470, 404], [424, 404]], shade(C.wood, .72));
      for (const b of order) {
        if (!b.m.n) { line(c, [[b.x - 7, b.y - 11], [b.x, b.y], [b.x + 6, b.y - 13]], C.wood, 2); }
        else {
          const ul = Math.hypot(p.x - b.x, p.y - b.y) || 1, ux = (p.x - b.x) / ul, uy = (p.y - b.y) / ul, grow = 1 - (1 - b.g) ** 3, base = b.hot ? C.hot : C.amber; if (b.b > .02) glow(c, b.x, b.y, b.r * 2.2, b.b * .3, base);
          for (const [x, y, z, l] of b.d.map((d) => spin(d, b)).sort((a, q) => a[2] - q[2])) {
            const f = Math.max(0, x * ux + y * uy), R = b.r * l * grow * (1 + b.b * (.18 + f * .75)) + (b.b > .3 && !still ? Math.random() * b.b * 1.6 : 0), i = b.r * .22 * grow;
            line(c, [[b.x + x * i, b.y + y * i], [b.x + (x + ux * f * b.b * .35) * R, b.y + (y + uy * f * b.b * .35) * R]], shade(base, .6 + (z + 1) * .27), 1.5 + b.b * .4);
          }
        }
        text(c, b.m.s, b.x, b.y - Math.max(b.r * 1.17, 14) - 8 - b.b * 9);
      }
      for (const s of shots) { c.globalAlpha = clamp(s.l, 0, 1); line(c, [[s.x, s.y], [s.x - Math.cos(s.a) * s.len, s.y - Math.sin(s.a) * s.len]], s.c, 1.6); } c.globalAlpha = 1;
      title(c, 'one quill per contribution');
    },
    tip() { const b = hit(); return b && `${b.m.s} ${b.m.y}: ${say(b.m.n)}`; },
    cursor() { return hit()?.m.n ? 'pointer' : ''; },
  };
});
