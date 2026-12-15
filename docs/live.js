// Live show: lights track the mouse, the crowd reacts, energy builds to an encore
scene('live', 430, ({ p, button }) => {
  const unit = Math.max(1, Math.ceil(total / 600)), N = Math.ceil(total / unit), per = Math.max(1, Math.ceil(N / 6));
  const fans = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / per), n = r === 5 ? N - per * 5 : per; return { x: 16 + 814 * (i % per + .5 + (r % 2) * .25 - .12) / n, y: 302 + r * 18 + rnd(i) * 4, s: 4.4 + r * .65, f: rnd(i + 9) * TAU, h: 0, up: 0, c: shade('#a07a44', .62 + r * .13) }; });
  const L = months.map((m, k) => ({ m, k, x: MX(k), a: 0, q: Math.sqrt(m.n / maxM) })), band = [['Guitar', 290], ['Vocals', 400], ['Drums', 480], ['Bass', 560]].map(([n, x]) => ({ n, x, hit: 0 }));
  const conf = [], notes = []; let e = 0, waves = [], t = 0, enc = 0;
  const confetti = (x, y, n) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, v = 160 + Math.random() * 300; conf.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, w: (Math.random() - .5) * 14, l: 2.4, c: [C.amber, C.hot, '#fdf3dc', '#8fa3b5'][i % 4] }); } };
  const play = (b) => {
    b.hit = 1; notes.push({ x: b.x + 12, y: 200, l: 1, c: Math.random() < .5 ? C.amber : C.hot });
    const r = SCALE[Math.floor(Math.random() * 6)];
    if (b.n === 'Drums') { tone(150, .25, 'sine', .35, 45); hiss(.15, .12, 1800); } else if (b.n === 'Bass') tone(r / 4, .5, 'triangle', .28);
    else if (b.n === 'Guitar') [1, 1.5, 2].forEach((m) => tone(r * m / 2, .7, 'sawtooth', .035)); else [1, 1.25, 1.5].forEach((m) => tone(r * m, .8, 'sine', .06));
  };
  const who = () => (p.in && p.y > 185 && p.y < 268 ? band.find((b) => Math.abs(p.x - b.x) < 26) : null);
  const encore = () => { enc = 3.2; e = .25; confetti(130, 290, 90); confetti(716, 290, 90); waves.push({ x: 423, y: 330, t: 0 }); band.forEach((b, i) => setTimeout(() => play(b), i * 120)); hiss(1.6, .07, 900); };
  button('Crowd wave', () => waves.push({ x: 0, y: 340, t: 0 })); button('Band solo', () => [0, 2, 3, 1, 2, 0, 2, 3].forEach((b, i) => setTimeout(() => play(band[b]), i * 190))); button('Encore', encore);
  return {
    click() { const b = who(); if (b) play(b); else if (p.y > 285) { waves.push({ x: p.x, y: p.y, t: 0 }); confetti(p.x, p.y, 34); hiss(.5, .06, 1200); e = Math.min(1, e + .12); } },
    update(dt) {
      t += dt; enc = Math.max(0, enc - dt);
      if (p.in) e = Math.min(1, e + Math.min(1, Math.hypot(p.vx, p.vy) / 900) * dt * .24); // about 6 s of movement
      if (e >= 1) encore(); e = Math.max(0, e - dt * .06);
      for (const l of L) { const want = p.in ? clamp(Math.atan2(p.x - l.x, Math.max(50, p.y - 100)), -1.2, 1.2) : still ? 0 : Math.sin(t * (enc ? 3 : .8) + l.k * .9) * .24; l.a = lerp(l.a, want, ease(dt, 4 + l.k % 3)); }
      for (const w of waves) w.t += dt; waves = waves.filter((w) => w.t < 2.4);
      for (const f of fans) {
        const near = p.in ? clamp(1 - Math.hypot(p.x - f.x, (p.y - f.y) * 1.2) / 130, 0, 1) : 0; let w = 0;
        for (const q of waves) w = Math.max(w, 1 - Math.abs(Math.hypot(q.x - f.x, q.y - f.y) - q.t * 480) / 60);
        f.h = Math.abs(Math.sin(t * (5 + e * 2) + f.f)) * ((still ? 0 : 3) + near * 14 + e * 5 + (enc ? 9 : 0)) + w * 24; f.up = lerp(f.up, Math.max(near, w, enc ? 1 : 0), ease(dt, 9));
      }
      for (const b of band) b.hit = Math.max(0, b.hit - dt * 3);
      for (const q of conf) { q.vy += 330 * dt; q.vx *= Math.exp(-dt * 1.4); q.vy *= Math.exp(-dt * 1.2); q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.w * dt; q.l -= dt; }
      for (const n of notes) { n.y -= 46 * dt; n.l -= dt * .8; } prune(conf); prune(notes);
    },
    draw(c) {
      title(c, unit > 1 ? `one fan per ${unit} contributions` : 'one fan per contribution'); c.lineCap = 'round';
      for (const y of [94, 102]) line(c, [[14, y], [832, y]], C.line, 2.5);
      poly(c, [[110, 266], [170, 248], [676, 248], [736, 266]], '#4a3d2e'); c.fillStyle = '#2d251c'; c.fillRect(110, 266, 626, 14);
      c.globalCompositeOperation = 'lighter';
      for (const l of L) {
        if (!l.m.n) continue;
        const len = p.in ? clamp(Math.hypot(p.x - l.x, p.y - 100) + 50, 180, 620) : 250, a = (.1 + l.q * .26) * (p.in ? .75 : 1) * (enc ? 1 + .5 * Math.sin(t * 22 + l.k) : 1), col = (l.k + (enc ? Math.floor(t * 8) : 0)) % 3 === 1 ? C.hot : C.amber;
        c.save(); c.translate(l.x, 100); c.rotate(-l.a); const g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, rgba(col, clamp(a * 1.5, 0, 1))); g.addColorStop(.75, rgba(col, clamp(a * .5, 0, 1))); g.addColorStop(1, rgba(col, 0));
        poly(c, [[-4, 4], [4, 4], [len * .15, len], [-len * .15, len]], g); c.restore();
      }
      c.globalCompositeOperation = 'source-over';
      for (const b of band) { // silhouettes stand in front of the light
        const h = b.hit * 9; c.save(); c.translate(b.x, -h); if (b.hit) glow(c, 0, 230, 50, b.hit * .5); dot(c, 0, b.n === 'Drums' ? 212 : 208, 7, C.black);
        if (b.n === 'Drums') {
          rr(c, -7, 219, 14, 20, 4, C.black); dot(c, 0, 247 + h, 15, C.black); dot(c, -22, 238 + h, 9, C.black); dot(c, 22, 238 + h, 9, C.black);
          line(c, [[-36, 222 + h], [-16, 224 + h]], C.black, 3); line(c, [[16, 222 + h], [36, 220 + h]], C.black, 3); line(c, [[-5, 223], [-20, 216 + b.hit * 16]], C.black, 3); line(c, [[5, 223], [20, 228 - b.hit * 14]], C.black, 3);
        } else {
          rr(c, -8, 217, 16, 24, 4, C.black); line(c, [[-4, 240], [-6 - b.hit * 4, 262]], C.black, 5); line(c, [[4, 240], [6 + b.hit * 4, 262]], C.black, 5);
          if (b.n === 'Vocals') { line(c, [[12, 212], [12, 264 + h]], C.black, 2); dot(c, 12, 211, 3.4, C.black); }
          else { const s = b.n === 'Bass' ? -1 : 1; line(c, [[-10 * s, 237], [26 * s, 220 - b.hit * 8]], C.black, 4); c.beginPath(); c.ellipse(-9 * s, 237, 10, 7, 0, 0, TAU); c.fillStyle = C.black; c.fill(); }
        }
        c.restore();
      }
      for (const l of L) { c.save(); c.translate(l.x, 100); c.rotate(-l.a); rr(c, -8, -7, 16, 14, 3, l.m.n ? C.soft : C.line); c.restore(); text(c, l.m.s, l.x, 83); }
      for (const f of fans) {
        const y = f.y - f.h, s = f.s; c.beginPath(); c.moveTo(f.x - s * 1.4, y + s * 3.6); c.quadraticCurveTo(f.x - s * 1.4, y + s, f.x, y + s); c.quadraticCurveTo(f.x + s * 1.4, y + s, f.x + s * 1.4, y + s * 3.6); c.closePath(); c.fillStyle = f.c; c.fill(); c.strokeStyle = C.bg; c.lineWidth = 1.1; c.stroke();
        if (f.up > .15) { const k = s * (1 + f.up * 1.3); line(c, [[f.x - s, y + s * 1.6], [f.x - s * 1.5, y - k + s]], f.c, s * .5); line(c, [[f.x + s, y + s * 1.6], [f.x + s * 1.5, y - k + s]], f.c, s * .5); }
        dot(c, f.x, y, s, f.c); c.strokeStyle = C.bg; c.lineWidth = 1.1; c.stroke();
      }
      for (const n of notes) { c.globalAlpha = n.l; c.save(); c.translate(n.x, n.y); c.beginPath(); c.ellipse(0, 0, 6, 4.5, -.35, 0, TAU); c.fillStyle = n.c; c.fill(); c.beginPath(); c.moveTo(5, -1); c.lineTo(5, -22); c.quadraticCurveTo(14, -18, 12, -9); c.strokeStyle = n.c; c.lineWidth = 2.4; c.stroke(); c.restore(); }
      for (const q of conf) { c.globalAlpha = clamp(q.l, 0, 1); c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c; c.fillRect(-4, -2.5, 8, 5 * Math.abs(Math.cos(q.r * 2)) + 1); c.restore(); } c.globalAlpha = 1;
      text(c, enc ? 'ENCORE!' : 'crowd energy', 690, 40, 13, enc ? C.hot : C.soft, 'right', enc ? 800 : 400); rr(c, 700, 30, 120, 10, 5, C.off); if (e > .03) rr(c, 700, 30, 120 * e, 10, 5, e > .75 ? C.hot : C.amber);
    },
    tip() { const b = who(); if (b) return b.n; const l = p.y < 112 && p.y > 68 && L.find((q) => Math.abs(p.x - q.x) < PW / 2); return l && `${l.m.s} ${l.m.y}: ${say(l.m.n)}`; },
    cursor() { return who() || p.y > 285 ? 'pointer' : ''; },
  };
});
