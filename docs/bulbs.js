// Lightbulb suns: pendulums that swing, collide and switch off
scene('bulbs', 360, ({ p, button }) => {
  const TOP = 84, B = months.map((m, k) => ({ m, k, x: MX(k), L: 84 + (k % 2) * 40, a: 0, v: 0, on: m.n > 0, g: 0, fl: 0, cd: 0, q: Math.sqrt(m.n / maxM) }));
  let held = null, dark = false, dk = 0, t = 0;
  const pos = (b) => [b.x + Math.sin(b.a) * b.L, TOP + Math.cos(b.a) * b.L];
  const hit = () => B.find((b) => { const [x, y] = pos(b); return Math.hypot(p.x - x, p.y - y) < 26; });
  const onSwitch = () => p.x > 786 && p.y < 66;
  const room = () => { dark = !dark; sw.textContent = dark ? 'Lights on' : 'Lights out'; tone(dark ? 180 : 320, .08, 'square', .06); };
  const sw = button('Lights out', room);
  button('Give them a push', () => B.forEach((b, i) => setTimeout(() => { b.v += 2.6; tone(SCALE[b.k % 13], .8, 'sine', .07); }, i * 70)));
  return {
    down() { held = hit() || null; }, up() { held = null; },
    click() {
      const b = hit();
      if (b && b.m.n) { b.on = !b.on; tone(b.on ? SCALE[b.k % 13] : 110, .4, 'triangle', .12); }
      else if (b) { b.fl = 1; hiss(.25, .06, 3000); } // an empty month only manages a flicker
      else if (onSwitch()) room();
    },
    update(dt) {
      t += dt; dk = lerp(dk, dark ? 1 : 0, ease(dt, 6));
      for (const b of B) {
        const [x, y] = pos(b); b.cd -= dt;
        if (held === b && p.moved > 3) {
          const a = clamp(Math.atan2(p.x - b.x, Math.max(10, p.y - TOP)), -1.25, 1.25); b.v = clamp((a - b.a) / Math.max(dt, .008), -9, 9); b.a = a;
        } else {
          if (p.in && !p.down && segDist(x, y, p.px, p.py, p.x, p.y) < 24 && Math.abs(p.vx) > 25) {
            b.v = clamp(b.v + p.vx / b.L * .22, -6, 6);
            if (b.cd < 0) { tone(SCALE[b.k % 13], 1.1, 'sine', .1); b.cd = .35; }
          }
          b.v += (-1150 / b.L * Math.sin(b.a) + (still ? 0 : Math.sin(t * .9 + b.k * .8) * .35)) * dt; b.v *= Math.exp(-dt * .75); b.a = clamp(b.a + b.v * dt, -1.35, 1.35);
        }
        b.fl = Math.max(0, b.fl - dt * 1.3); b.g = lerp(b.g, b.on && !dark ? 1 : 0, ease(dt, 9));
      }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < Math.min(B.length, i + 4); j++) {
        const a = B[i], b = B[j], [ax, ay] = pos(a), [bx, by] = pos(b), va = a.v * a.L, vb = b.v * b.L;
        if (Math.hypot(ax - bx, ay - by) < 33 && va > vb) { a.v = vb / a.L * .92; b.v = va / b.L * .92; if (a.cd < 0 && va - vb > 60) { tone(1500 + a.k * 60, .12, 'triangle', .06); a.cd = .15; } }
      }
    },
    draw(c) {
      title(c, 'brighter means more contributions');
      for (const b of B) { c.save(); c.translate(pos(b)[0], 312); c.scale(1, .2); glow(c, 0, 0, 30 + b.q * 52, b.g * b.q * .75); c.restore(); text(c, b.m.s, b.x, 346); }
      c.lineCap = 'round'; line(c, [[20, TOP], [826, TOP]], C.soft, 4);
      for (const b of B) {
        const flick = b.fl > 0 && Math.sin(b.fl * 70) > 0 ? b.fl * .8 : 0, l = Math.max(b.g * (.35 + b.q * .65), flick);
        c.save(); c.translate(b.x, TOP); c.rotate(-b.a); line(c, [[0, 0], [0, b.L - 26]], C.soft, 2); c.translate(0, b.L);
        glow(c, 0, 0, (24 + b.q * 56) * 1.15, l * .75); glow(c, 0, 0, 30, l * .6, '#ffe2a0');
        c.beginPath(); c.moveTo(-6, -14); c.bezierCurveTo(-8, -8, -17, -6, -17, 5); c.arc(0, 5, 17, Math.PI, 0, true); c.bezierCurveTo(17, -6, 8, -8, 6, -14); c.closePath();
        c.fillStyle = mix(C.off, C.amber, l); c.fill(); c.strokeStyle = mix('#5d5242', '#ffe2a0', l); c.lineWidth = 1.5; c.stroke();
        line(c, [[-5, -8], [-6, 5], [-2, 0], [2, 5], [6, 0], [5, -8]], mix('#5d5242', '#fff6dc', l), 1.5);
        rr(c, -7, -27, 14, 13, 2, '#8c8274'); line(c, [[-7, -22], [7, -22]], '#5d564c', 1.5); line(c, [[-7, -18], [7, -18]], '#5d564c', 1.5); c.restore();
      }
      if (dk > .01) {
        const x = p.in ? p.x : 423, y = p.in ? p.y : 190, g = c.createRadialGradient(x, y, 10, x, y, 150);
        g.addColorStop(0, `rgba(8,6,4,${dk * .05})`); g.addColorStop(.55, `rgba(8,6,4,${dk * .35})`); g.addColorStop(1, `rgba(8,6,4,${dk * .96})`);
        c.fillStyle = g; c.fillRect(0, 0, W, 360); glow(c, x, y, 140, dk * .16, '#ffe2a0');
      }
      rr(c, 796, 26, 24, 36, 4, '#d9cfbd'); rr(c, 803, dark ? 45 : 33, 10, 11, 2, '#6b6152');
    },
    tip() { if (onSwitch()) return dark ? 'Lights on' : 'Lights out'; const b = held || hit(); return b && `${b.m.s} ${b.m.y}: ${say(b.m.n)}`; },
    cursor() { return held ? 'grabbing' : hit() ? 'grab' : onSwitch() ? 'pointer' : ''; },
  };
});
