// The four contribution scenes. Each takes a theme and returns an SVG string.
import { svg } from './theme.mjs';

const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const WOOD = '#6b5138';
const f = (n) => +n.toFixed(1);
// Repeatable "random" number, so a scene looks the same on every run.
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const poly = (pts, fill) => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}"/>`;
const color = (t, ratio) => (ratio > .8 ? t.hot : t.amber);
const lab = (x, y, s, t) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" font-size="13" fill="${t.soft}">${s}</text>`;
const starry = (t, n, h) => Array.from({ length: n }, (_, s) => `<circle cx="${f(16 + rnd(s + 3) * 814)}" cy="${f(12 + rnd(s + 31) * h)}" r="${f(.5 + rnd(s) * .9)}" fill="${t.soft}" opacity="${f(.3 + rnd(s + 8) * .5)}"/>`).join('');
const curve = (pts) => pts.slice(1).reduce((d, [x, y], i) => { const [a, b] = pts[i], m = (a + x) / 2; return `${d}C${f(m)} ${f(b)} ${f(m)} ${f(y)} ${f(x)} ${f(y)}`; }, `M${f(pts[0][0])} ${f(pts[0][1])}`);

export function makeScenes(cal) {
  const byMonth = new Map();
  for (const d of cal.weeks.flatMap((w) => w.contributionDays)) {
    const k = d.date.slice(0, 7);
    if (!byMonth.has(k)) byMonth.set(k, { k, s: MON[k.slice(5) - 1], n: 0, days: [] });
    const m = byMonth.get(k);
    m.n += d.contributionCount;
    m.days.push({ date: d.date, n: d.contributionCount });
  }
  const monthly = [...byMonth.values()];
  const maxM = Math.max(1, ...monthly.map((m) => m.n));
  const maxD = Math.max(1, ...monthly.flatMap((m) => m.days.map((d) => d.n)));

  const frame = (t, h, css, body, note) => svg(846, h, `${cal.totalContributions} GitHub contributions in the last year, ${note}`, css,
`<rect x=".5" y=".5" width="845" height="${h - 1}" rx="12" fill="${t.bg}" stroke="${t.line}"/>
<text x="28" y="38" font-size="16" font-weight="700" fill="${t.ink}">${cal.totalContributions} contributions in the last year</text><text x="28" y="60" font-size="13" fill="${t.soft}">${note}</text>${body}`);

  // Each branch is a month, each quill a contribution.
  const tree = (t) => {
    let br = '', q = '', C = monthly.length - 1;
    monthly.map((m, k) => ({ m, k })).sort((a, b) => b.k % 2 - a.k % 2).forEach(({ m, k }) => {
      const x = 66 + k * 714 / C, y = 226 - 84 * Math.sin(Math.PI * k / C) - (k % 2) * 36, r = m.n ? 13 + Math.sqrt(m.n / maxM) * 27 : 0, sx = 423 + (k - C / 2) * 2.4, hot = m.n / maxM > .8;
      br += `<path d="M${f(sx)} 318C${f(sx + (x - sx) * .12)} ${f(236 + Math.abs(k - C / 2) * 5)} ${f(x - (x - sx) * .12)} ${f(y + 84)} ${f(x)} ${f(y)}" fill="none" stroke="${k % 2 ? shade(WOOD, .75) : WOOD}" stroke-width="${f(6 - Math.abs(k - C / 2) * .35)}" stroke-linecap="round"/>`;
      let g = ''; const L = [];
      for (let i = 0; i < m.n; i++) { const z = 1 - 2 * (i + .5) / m.n, a = i * 2.39996, s = Math.sqrt(1 - z * z); L.push([s * Math.cos(a), s * Math.sin(a), z]); }
      L.sort((a, b) => a[2] - b[2]).forEach(([a, b, z]) => { const l = r * (.92 + rnd(a * 50 + k) * .25), c = shade(hot ? t.hot : t.amber, .62 + (z + 1) * .27); g += `<path class="ql" d="M${f(x + a * r * .25)} ${f(y + b * r * .25)}L${f(x + a * l)} ${f(y + b * l)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`; });
      if (!m.n) g = `<path d="M${f(x)} ${f(y)}l-7 -11M${f(x)} ${f(y)}l6 -13" stroke="${WOOD}" stroke-width="2" stroke-linecap="round"/>`;
      q += `<g class="pu" style="transform-origin:${f(x)}px ${f(y)}px;animation-delay:-${f(k * .45)}s">${g}</g>${lab(x, y - Math.max(r * 1.17, 14) - 7, m.s, t)}`;
    });
    return frame(t, 400, '.pu{animation:pu 5s ease-in-out infinite}@keyframes pu{0%,55%,100%{transform:none}65%{transform:scale(1.16) rotate(5deg)}75%{transform:scale(.97) rotate(-2deg)}}',
      `<ellipse cx="423" cy="376" rx="250" ry="12" fill="${t.off}"/><path d="M400 377C412 362 408 330 404 300H442C438 330 436 362 448 377L470 382H376Z" fill="${WOOD}"/><path d="M424 300H442C438 330 436 362 448 377L470 382H424Z" fill="${shade(WOOD, .72)}"/>${br}${q}`, 'one quill per contribution');
  };

  // Each carriage is a month, with a window per day that is lit on active days.
  const train = (t) => {
    const y = 148, h = 70, wall = '#54463a', dark = '#241e18'; let b = '', x = 142;
    const box = (x, w, c) => poly([[x, y], [x + 9, y - 10], [x + w + 9, y - 10], [x + w, y]], shade(c, 1.4)) + poly([[x + w, y], [x + w + 9, y - 10], [x + w + 9, y + h - 10], [x + w, y + h]], shade(c, .5)) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
    const wheels = (x, w) => [16, 34, w - 34, w - 16].map((d) => `<circle cx="${x + d}" cy="${y + h + 5}" r="7.5" fill="${dark}" stroke="${t.soft}" stroke-width="2"/>`).join('');
    b += `<path d="M-160 ${y + 46}L2 ${y + 34}V${y + 60}L-160 ${y + 92}Z" fill="${t.amber}" opacity=".16"/>${box(34, 96, '#8a3a1e')}<path d="M34 ${y + 12}Q4 ${y + 18} 2 ${y + h}H34Z" fill="#8a3a1e"/><rect x="42" y="${y + 12}" width="30" height="18" rx="3" fill="${t.amber}"/><circle cx="9" cy="${y + 46}" r="5" fill="#fff3cf"/><path d="M2 ${y + 56}H130" stroke="${t.hot}" stroke-width="4"/>${wheels(34, 96)}`;
    monthly.forEach((m) => { b += `<path d="M${x - 14} ${y + h - 6}h16" stroke="${t.soft}" stroke-width="4"/>${box(x, 152, wall)}`; const D = new Map(m.days.map((d) => [+d.date.slice(8), d.n]));
      for (let d = 1; d <= new Date(Date.UTC(+m.k.slice(0, 4), +m.k.slice(5), 0)).getUTCDate(); d++) { const n = D.get(d) || 0, c = (d - 1) % 16, r = Math.floor((d - 1) / 16); b += `<rect x="${f(x + 8 + c * 8.6)}" y="${y + 9 + r * 18}" width="6.4" height="12" rx="1.5" fill="${n ? color(t, n / maxD) : dark}"/>`; }
      b += `<text x="${x + 9}" y="${y + 62}" font-size="13" font-weight="700" fill="${t.ink}">${m.s}</text><text x="${x + 143}" y="${y + 62}" text-anchor="end" font-size="12" fill="${t.soft}">${m.n}</text>${wheels(x, 152)}`; x += 164; });
    const hill = (s, yy, c) => `<path d="${curve(Array.from({ length: 12 }, (_, i) => [i * 77, yy - rnd(i + s) * 46]))}V224H0Z" fill="${c}"/>`, T = 60, go = 846, end = -(x + 20);
    return frame(t, 268, `.tr{transform:translateX(24px);animation:tr ${T}s linear -${f((go - 24) / (go - end) * T)}s infinite}@keyframes tr{from{transform:translateX(${go}px)}to{transform:translateX(${end}px)}}.jo{animation:jo .5s ease-in-out infinite alternate}@keyframes jo{to{transform:translateY(-1px)}}`,
      `<clipPath id="fm"><rect x="1" y="1" width="844" height="266" rx="12"/></clipPath><g clip-path="url(#fm)">${starry(t, 50, 90)}<circle cx="752" cy="58" r="22" fill="#e9dcc0"/>${hill(5, 168, '#1f1a14')}${hill(40, 196, '#28211a')}<path d="M0 224H846V268H0Z" fill="#1d1812"/><path d="M0 232H846M0 246H846" stroke="${t.soft}" stroke-width="2.5"/>${Array.from({ length: 36 }, (_, i) => `<path d="M${i * 24 + 8} 229l-7 22" stroke="${WOOD}" stroke-width="5"/>`).join('')}<g class="tr"><g class="jo">${b}</g></g></g>`, 'one lit window per active day');
  };

  // One bulb per month; busier months burn brighter.
  const bulbs = (t) => {
    let b = `<defs><radialGradient id="bl"><stop offset="0" stop-color="#ffd77a" stop-opacity=".95"/><stop offset=".3" stop-color="${t.amber}" stop-opacity=".4"/><stop offset="1" stop-color="${t.amber}" stop-opacity="0"/></radialGradient></defs><path d="M20 84H826" stroke="${t.soft}" stroke-width="4" stroke-linecap="round"/>`, fl = '';
    monthly.forEach((m, k) => { const x = 28 + 790 / monthly.length * (k + .5), q = m.n / maxM, y = 168 + (k % 2) * 40, p = Math.sqrt(q);
      fl += `<ellipse cx="${f(x)}" cy="298" rx="${f(20 + p * 34)}" ry="${f(5 + p * 7)}" fill="${t.amber}" opacity="${f(p * .4)}"/>`;
      b += `<g class="sw" style="transform-origin:${f(x)}px 84px;animation-delay:-${f(k * .7)}s"><path d="M${f(x)} 84V${y - 26}" stroke="${t.soft}" stroke-width="2"/>${m.n ? `<circle class="hum" style="animation-delay:-${f(rnd(k) * 3)}s" cx="${f(x)}" cy="${y}" r="${f(24 + p * 46)}" fill="url(#bl)"/>` : ''}
<path d="M${f(x - 6)} ${y - 14}C${f(x - 8)} ${y - 8} ${f(x - 17)} ${y - 6} ${f(x - 17)} ${y + 5}A17 17 0 0 0 ${f(x + 17)} ${y + 5}C${f(x + 17)} ${y - 6} ${f(x + 8)} ${y - 8} ${f(x + 6)} ${y - 14}Z" fill="${m.n ? t.amber : t.off}" fill-opacity="${m.n ? (.3 + p * .7).toFixed(2) : 1}" stroke="${m.n ? '#ffe2a0' : t.line}" stroke-width="1.5"/><path d="M${f(x - 5)} ${y - 8}L${f(x - 6)} ${y + 5}L${f(x - 2)} ${y}L${f(x + 2)} ${y + 5}L${f(x + 6)} ${y}L${f(x + 5)} ${y - 8}" fill="none" stroke="${m.n ? '#fff6dc' : t.line}" stroke-width="1.6"/><rect x="${f(x - 7)}" y="${y - 27}" width="14" height="13" rx="2" fill="#8c8274"/><path d="M${f(x - 7)} ${y - 22}h14M${f(x - 7)} ${y - 18}h14" stroke="#5d564c" stroke-width="1.5"/></g>${lab(x, 322, m.s, t)}`; });
    return frame(t, 342, '.sw{animation:sw 4.5s ease-in-out infinite alternate}@keyframes sw{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}.hum{animation:hum 3s ease-in-out infinite alternate}@keyframes hum{from{opacity:.75}to{opacity:1}}', fl + b, 'brighter means more contributions');
  };

  // Each fan is a contribution, each spotlight a month.
  const live = (t) => {
    const M = monthly.length, unit = Math.max(1, Math.ceil(cal.totalContributions / 600)), total = Math.ceil(cal.totalContributions / unit), per = Math.max(1, Math.ceil(total / 6)); let b = '', beams = '';
    monthly.forEach((m, k) => { const x = 28 + 790 / M * (k + .5), p = Math.sqrt(m.n / maxM); if (m.n) beams += `<path class="bm" style="transform-origin:${f(x)}px 100px;animation-delay:-${f(k * .9)}s" d="M${f(x - 4)} 104H${f(x + 4)}L${f(x + 34)} 264H${f(x - 34)}Z" fill="${k % 3 === 1 ? t.hot : t.amber}" opacity="${(.12 + p * .5).toFixed(2)}"/>`; b += `<rect x="${f(x - 8)}" y="94" width="16" height="12" rx="3" fill="${m.n ? t.soft : t.line}"/>${lab(x, 82, m.s, t)}`; });
    const man = (x, o) => `<g fill="#0c0a08"><circle cx="${x}" cy="206" r="7"/><path d="M${x - 8} 216h16l3 22h-5l2 22h-6l-2-18-2 18h-6l2-22h-5Z"/>${o}</g>`;
    const gt = (x, s) => `<path d="M${x - 10 * s} 236L${x + 24 * s} 220" stroke="#0c0a08" stroke-width="4"/><ellipse cx="${x - 8 * s}" cy="235" rx="9" ry="6"/>`;
    const stage = `<path d="M110 262L170 244H676L736 262Z" fill="#4a3d2e"/><path d="M110 262H736V276H110Z" fill="#2d251c"/>${man(300, gt(300, 1))}${man(420, '')}<path d="M420 200V262" stroke="#0c0a08" stroke-width="2"/>${man(540, gt(540, -1))}<g fill="#0c0a08"><circle cx="480" cy="212" r="7"/><circle cx="480" cy="244" r="15"/><circle cx="458" cy="236" r="9"/><circle cx="502" cy="236" r="9"/><path d="M446 222h20M494 220h20" stroke="#0c0a08" stroke-width="3"/></g>`;
    let crowd = ''; for (let i = 0; i < total; i++) { const r = Math.floor(i / per), n = r === 5 ? total - per * 5 : per, c = i % per, x = 16 + 814 * (c + .5 + (r % 2) * .25 - .12) / n, y = 288 + r * 15 + rnd(i) * 4, s = 4.2 + r * .55, col = shade('#a07a44', .62 + r * .13);
      crowd += `<g class="j${Math.floor(rnd(i + 9) * 5)}" fill="${col}" stroke="#16130f" stroke-width="1.1"><path d="M${f(x - s * 1.4)} ${f(y + s * 3.4)}q0 ${f(-s * 2.2)} ${f(s * 1.4)} ${f(-s * 2.2)}t${f(s * 1.4)} ${f(s * 2.2)}Z"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}"/></g>`; }
    return frame(t, 392, `.bm{animation:bm 5s ease-in-out infinite alternate}@keyframes bm{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}${[0, 1, 2, 3, 4].map((i) => `.j${i}{animation:ju .55s ease-in-out -${f(i * .13)}s infinite alternate}`).join('')}@keyframes ju{to{transform:translateY(-5px)}}`, `<clipPath id="fm"><rect x="1" y="1" width="844" height="390" rx="12"/></clipPath><g clip-path="url(#fm)"><path d="M14 94H832M14 102H832" stroke="${t.line}" stroke-width="2.5"/>${beams}${b}${stage}${crowd}</g>`, unit > 1 ? `one fan per ${unit} contributions` : 'one fan per contribution');
  };

  // Night scenes keep their dark look in GitHub's light mode.
  return { bulbs: { draw: bulbs, night: true }, train: { draw: train, night: true }, live: { draw: live, night: true }, tree: { draw: tree } };
}
