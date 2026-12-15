// Night train: drag it, look in the windows, blow the whistle
scene('train', 300, ({ p, button }) => {
  const Y = 176, H = 70, CW = 152, GAP = 164, LEN = 142 + GAP * months.length, RED = '#8a3a1e', smoke = [];
  let x = 30, v = -48, dist = 0, held = false, sun = false, sn = 0, t = 0, puff = 0, hov = null;
  const car = (k) => x + 142 + k * GAP, moonY = () => 58 + sn * 30;
  const whistle = () => {
    for (let i = 0; i < 26; i++) smoke.push({ x: x + 60, y: Y - 28, vx: (Math.random() - .3) * 50, vy: -30 - Math.random() * 70, r: 4 + Math.random() * 7, l: 1 });
    [523, 659, 784].forEach((f) => { tone(f, .35, 'triangle', .07); tone(f, .9, 'triangle', .07, f * .97, .45); });
  };
  const onEngine = () => p.x > x - 4 && p.x < x + 130 && p.y > Y - 30 && p.y < Y + H, onMoon = () => Math.hypot(p.x - 752, p.y - moonY()) < 28;
  const win = () => {
    if (!p.in || p.y < Y + 6 || p.y > Y + 42) return null;
    const k = Math.floor((p.x - x - 142) / GAP), m = months[k]; if (!m) return null;
    const c = Math.floor((p.x - car(k) - 7) / 8.6), r = p.y < Y + 25 ? 0 : 1, d = r * 16 + c + 1;
    return c >= 0 && c < 16 && d <= daysIn(m) ? { k, d, c, r, m, n: m.days.get(d) } : null;
  };
  const day = button('Sunrise', () => { sun = !sun; day.textContent = sun ? 'Back to night' : 'Sunrise'; tone(sun ? 330 : 220, 1.2, 'sine', .08, sun ? 660 : 110); });
  button('Blow the whistle', whistle); button('Roll it back', () => { v = 620; });
  return {
    down() { held = true; }, up() { held = false; }, click() { if (onEngine()) whistle(); else if (onMoon()) day.click(); },
    update(dt) {
      t += dt; sn = lerp(sn, sun ? 1 : 0, ease(dt, 1.6)); hov = held && p.moved > 3 ? null : win();
      if (held && p.moved > 3) v = clamp(p.vx, -1800, 1800);
      else v = lerp(v, hov || (p.in && onEngine()) ? -6 : still ? 0 : -48, ease(dt, 1.5)); // slows down so you can look inside
      x += v * dt; dist += v * dt;
      if (x < -LEN - 60) x = W + 40; else if (x > W + 60) x = -LEN - 40;
      puff -= dt * (.6 + Math.abs(v) / 60);
      if (puff < 0 && !still) { puff = .35; smoke.push({ x: x + 60, y: Y - 28, vx: -v * .15 + 8, vy: -22, r: 4, l: 1 }); }
      for (const s of smoke) { s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 9; s.l -= dt * .55; }
      prune(smoke); if (smoke.length > 160) smoke.splice(0, smoke.length - 160);
    },
    draw(c) {
      const g = c.createLinearGradient(0, 0, 0, 252); g.addColorStop(0, mix(C.bg, '#3b4a66', sn)); g.addColorStop(.6, mix(C.bg, '#c9744a', sn)); g.addColorStop(1, mix('#1f1a14', '#ffc46b', sn)); c.fillStyle = g; c.fillRect(0, 0, W, 300);
      for (let i = 0; i < 70; i++) { c.globalAlpha = (1 - sn) * (.35 + .5 * Math.abs(Math.sin(t * .7 + i))); dot(c, 16 + rnd(i + 3) * 814, 12 + rnd(i + 31) * 120, .5 + rnd(i) * .9, C.soft); }
      c.globalAlpha = 1; glow(c, 752, moonY(), 60 + sn * 110, .18 + sn * .5, '#ffd77a'); dot(c, 752, moonY(), 22 + sn * 4, mix('#e9dcc0', '#ffe08a', sn));
      for (const [s, y, a, b, f] of [[5, 196, '#1f1a14', '#7a5560', .02], [40, 222, '#28211a', '#4d3a3d', .05]]) { // hills drift slower than the train
        const n0 = Math.floor(dist * f / 77), o = dist * f - n0 * 77; c.beginPath(); c.moveTo(-80, 262);
        for (let i = -1; i < 13; i++) c.lineTo(i * 77 + o, y - rnd(i - n0 + s) * 46);
        c.lineTo(W + 80, 262); c.closePath(); c.fillStyle = mix(a, b, sn); c.fill();
      }
      c.fillStyle = mix('#1d1812', '#3d2f2a', sn); c.fillRect(0, 252, W, 48); c.lineCap = 'butt';
      for (let i = 0; i < 37; i++) line(c, [[i * 24 + 8, 257], [i * 24 + 1, 279]], C.wood, 5);
      for (const y of [260, 274]) line(c, [[0, y], [W, y]], C.soft, 2.5);
      for (const s of smoke) { c.globalAlpha = Math.max(0, s.l) * .35; dot(c, s.x, s.y, s.r, mix(C.soft, '#fff1dc', sn)); } c.globalAlpha = 1;
      c.save(); c.translate(0, still ? 0 : Math.sin(dist * .12) * .7);
      const box = (X, w, col) => { poly(c, [[X, Y], [X + 9, Y - 10], [X + w + 9, Y - 10], [X + w, Y]], shade(col, 1.4)); poly(c, [[X + w, Y], [X + w + 9, Y - 10], [X + w + 9, Y + H - 10], [X + w, Y + H]], shade(col, .5)); rr(c, X, Y, w, H, 3, col); };
      const wheels = (X, w) => { const a = dist / 7.5, y = Y + H + 5; for (const d of [16, 34, w - 34, w - 16]) { dot(c, X + d, y, 7.5, '#241e18'); c.strokeStyle = C.soft; c.lineWidth = 2; c.beginPath(); c.arc(X + d, y, 7.5, 0, TAU); c.stroke(); line(c, [[X + d - Math.cos(a) * 7, y - Math.sin(a) * 7], [X + d + Math.cos(a) * 7, y + Math.sin(a) * 7]], C.soft, 2); } };
      if (x > -150 && x < W + 200) {
        const b = c.createLinearGradient(x, 0, x - 170, 0); b.addColorStop(0, rgba(C.amber, .35 * (1 - sn * .8))); b.addColorStop(1, rgba(C.amber, 0)); poly(c, [[x + 2, Y + 34], [x - 170, Y + 6], [x - 170, Y + 92], [x + 2, Y + 58]], b);
        rr(c, x + 52, Y - 26, 16, 22, 2, shade(RED, .7)); rr(c, x + 49, Y - 30, 22, 6, 2, shade(RED, 1.3)); box(x + 34, 96, RED);
        c.beginPath(); c.moveTo(x + 35, Y + 12); c.quadraticCurveTo(x + 4, Y + 18, x + 2, Y + H); c.lineTo(x + 35, Y + H); c.closePath(); c.fillStyle = RED; c.fill();
        rr(c, x + 78, Y + 12, 34, 22, 3, C.amber); dot(c, x + 95, Y + 24, 6, '#2b2115'); rr(c, x + 87, Y + 16, 16, 4, 1, '#2b2115'); rr(c, x + 87, Y + 29, 16, 5, 2, '#2b2115');
        dot(c, x + 9, Y + 46, 5, '#fff3cf'); c.fillStyle = C.hot; c.fillRect(x + 4, Y + 54, 126, 4); wheels(x + 34, 96);
      }
      months.forEach((m, k) => {
        const X = car(k); if (X > W + 20 || X < -180) return;
        line(c, [[X - 14, Y + H - 6], [X + 2, Y + H - 6]], C.soft, 4); box(X, CW, '#54463a');
        for (let d = 1; d <= daysIn(m); d++) { const n = m.days.get(d) || 0; rr(c, X + 8 + (d - 1) % 16 * 8.6, Y + 9 + Math.floor((d - 1) / 16) * 18, 6.4, 12, 1.5, n ? (n / maxD > .8 ? C.hot : C.amber) : '#241e18'); }
        text(c, m.s, X + 9, Y + 62, 13, C.ink, 'left', 700); text(c, m.n, X + 143, Y + 62, 12, C.soft, 'right'); wheels(X, CW);
      });
      if (hov) { // a passenger waves from lit windows
        const X = car(hov.k) + 11.2 + hov.c * 8.6, y = Y + 15 + hov.r * 18, on = hov.n > 0;
        glow(c, X, y, 46, on ? .6 : .12); rr(c, X - 12, y - 16, 24, 32, 4, on ? (hov.n / maxD > .8 ? C.hot : C.amber) : '#241e18'); c.strokeStyle = '#fdf3dc'; c.lineWidth = 2; c.stroke();
        if (on) { c.save(); c.beginPath(); c.roundRect(X - 11, y - 15, 22, 30, 3); c.clip(); dot(c, X - 2, y - 1, 5, '#2b2115'); rr(c, X - 9, y + 5, 14, 16, 5, '#2b2115'); c.lineCap = 'round'; line(c, [[X + 3, y + 9], [X + 8 + Math.sin(t * 9) * 2, y - 5]], '#2b2115', 3); c.restore(); }
      }
      c.restore(); title(c, 'one lit window per active day');
    },
    tip() {
      if (hov) return `${DAY[new Date(Date.UTC(hov.m.y, hov.m.mo - 1, hov.d)).getUTCDay()]} ${hov.d} ${hov.m.s}: ${hov.n === undefined ? 'outside this year' : say(hov.n)}`;
      if (held) return ''; if (onEngine()) return 'Blow the whistle'; if (onMoon()) return sun ? 'Back to night' : 'Bring the sunrise'; return '';
    },
    cursor() { return held && p.moved > 3 ? 'grabbing' : onEngine() || onMoon() ? 'pointer' : p.y > Y - 10 && p.y < Y + H + 12 ? 'grab' : ''; },
  };
});
