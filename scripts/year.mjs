// Draws the last year of GitHub contributions as a scene that changes every Monday.
// GITHUB_TOKEN=... [SCENE=bulbs|train|live|tree] node scripts/year.mjs
import { writeFileSync } from 'node:fs';
import { THEMES } from './theme.mjs';
import { makeScenes } from './scenes.mjs';

// One entry per week, then it repeats. Reorder, add or remove names to change the rotation.
const ROTATION = ['bulbs', 'train', 'bulbs', 'live', 'bulbs', 'tree'];
const FIRST_MONDAY = Date.UTC(2026, 11, 14);

const login = process.env.PROFILE_LOGIN || 'gouthambittla';
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN is not set');

const now = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
const week = Math.floor((now - FIRST_MONDAY) / (7 * 24 * 60 * 60 * 1000));
const name = process.env.SCENE || ROTATION[((week % ROTATION.length) + ROTATION.length) % ROTATION.length];

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-year' },
  body: JSON.stringify({
    query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
      totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
    variables: { login },
  }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection.contributionCalendar;
// Fail before writing, so a bad response never replaces the last good image.
if (!res.ok || json.errors || !cal?.weeks?.length) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);

const scene = makeScenes(cal)[name];
if (!scene) throw new Error(`Unknown scene: ${name}`);
const images = Object.entries(THEMES).map(([mode, t]) => [mode, scene.draw(scene.night ? THEMES.dark : t)]);
for (const [mode, image] of images) writeFileSync(new URL(`../assets/year-${mode}.svg`, import.meta.url), image);
// The playable page (docs/) uses the same numbers and opens on the same scene.
writeFileSync(new URL('../docs/data.js', import.meta.url), `const FEATURED = ${JSON.stringify(name)};\nconst CAL = ${JSON.stringify(cal)};\n`);
console.log(`${name}: ${cal.totalContributions} contributions`);
