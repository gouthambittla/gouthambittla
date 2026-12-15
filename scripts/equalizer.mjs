// Draws the last year of GitHub contributions as an equalizer, one bar per week.
// GITHUB_TOKEN=... node scripts/equalizer.mjs
import { writeFileSync } from 'node:fs';
import { THEMES, svg } from './theme.mjs';

const login = process.env.PROFILE_LOGIN || 'gouthambittla';
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN is not set');

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-equalizer' },
  body: JSON.stringify({
    query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
      totalContributions weeks{firstDay contributionDays{contributionCount}}}}}}`,
    variables: { login },
  }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection.contributionCalendar;
// Fail before writing, so a bad response never replaces the last good image.
if (!res.ok || json.errors || !cal?.weeks?.length) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);

const weeks = cal.weeks.map((w) => ({ day: w.firstDay, n: w.contributionDays.reduce((a, d) => a + d.contributionCount, 0) }));
const max = Math.max(1, ...weeks.map((w) => w.n));
const SEG = 10, W = 846, H = 210, left = 28, base = 158, gap = 11;
const pitch = (W - left * 2) / weeks.length, bw = pitch - 4;
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

for (const [mode, t] of Object.entries(THEMES)) {
  let body = `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.bg}" stroke="${t.line}"/>
<text x="${left}" y="36" font-size="16" font-weight="700" fill="${t.ink}">${cal.totalContributions} contributions in the last year</text>
<text x="${W - left}" y="36" text-anchor="end" font-size="13" fill="${t.soft}">one bar per week</text>`;
  let lastMonth = weeks[0].day.slice(5, 7), lastX = -99;
  weeks.forEach((w, i) => {
    const x = left + i * pitch + 2;
    const lit = Math.ceil((w.n / max) * SEG);
    const seg = (s, fill) => `<rect x="${x.toFixed(1)}" y="${base - s * gap}" width="${bw.toFixed(1)}" height="8" rx="1.5" fill="${fill}"/>`;
    for (let s = 0; s < SEG; s++) body += seg(s, t.off);
    if (lit) {
      body += `<g class="w" style="animation-delay:${(i * 0.018).toFixed(2)}s">`;
      for (let s = 0; s < lit; s++) body += seg(s, s > 7 ? t.hot : t.amber);
      body += '</g>';
    }
    const m = w.day.slice(5, 7);
    if (m !== lastMonth && x - lastX > 34 && x < W - left - 24) {
      body += `<text x="${x.toFixed(1)}" y="188" font-size="12.5" fill="${t.soft}">${MONTHS[m - 1]}</text>`;
      lastX = x;
    }
    lastMonth = m;
  });
  const css = `.w{transform-box:fill-box;transform-origin:bottom;animation:w .6s cubic-bezier(.2,.8,.2,1) both}@keyframes w{from{transform:scaleY(0)}}`;
  writeFileSync(new URL(`../assets/equalizer-${mode}.svg`, import.meta.url),
    svg(W, H, `${cal.totalContributions} GitHub contributions in the last year, one bar per week`, css, body));
}
console.log(`${cal.totalContributions} contributions, ${weeks.length} weeks, busiest week ${max}`);
