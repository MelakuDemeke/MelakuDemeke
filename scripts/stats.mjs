// Draws the stats card from GitHub's own API. Needs GITHUB_TOKEN.
import { mkdirSync, writeFileSync } from 'node:fs';
import { AUTO, THEMES, text, diamond, svg } from './draw.mjs';

const LOGIN = 'MelakuDemeke';

async function query(body) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'profile-readme' },
    body: JSON.stringify({ query: `{ user(login: "${LOGIN}") { ${body} } }` }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  return json.data.user;
}

/* ---------- the numbers ---------- */

const user = await query(`
  createdAt
  contributionsCollection { contributionCalendar { totalContributions } }
  repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: STARGAZERS, direction: DESC }) {
    nodes { stargazerCount languages(first: 20, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
  }`);

const thisYear = new Date().getUTCFullYear();
const years = [];
for (let y = new Date(user.createdAt).getUTCFullYear(); y <= thisYear; y++) years.push(y);
const calendars = await query(
  years.map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
    contributionCalendar { weeks { contributionDays { date contributionCount } } } }`).join('\n'),
);

// Today doesn't break a streak until it's over.
const today = new Date().toISOString().slice(0, 10);
const days = years
  .flatMap((y) => calendars[`y${y}`].contributionCalendar.weeks.flatMap((w) => w.contributionDays))
  .filter((d) => d.date <= today)
  .sort((a, b) => a.date.localeCompare(b.date));
let run = 0;
let longest = 0;
for (const d of days) {
  if (d.contributionCount > 0) longest = Math.max(longest, ++run);
  else if (d.date !== today) run = 0;
}

const repos = user.repositories.nodes;
const stars = repos.reduce((n, r) => n + r.stargazerCount, 0);
const sizes = {};
for (const r of repos) for (const e of r.languages.edges) sizes[e.node.name] = (sizes[e.node.name] ?? 0) + e.size;
const total = Object.values(sizes).reduce((a, b) => a + b, 0);
const languages = Object.entries(sizes)
  .map(([name, size]) => ({ name, share: (size / total) * 100 }))
  .sort((a, b) => b.share - a.share)
  .slice(0, 5);

const count = (n) => n.toLocaleString('en-US');
const dayCount = (n) => `${count(n)} ${n === 1 ? 'day' : 'days'}`;
const tiles = [
  [count(user.contributionsCollection.contributionCalendar.totalContributions), 'contributions this past year'],
  [count(stars), 'stars on my repos'],
  [dayCount(run), 'current streak'],
  [dayCount(longest), 'longest streak'],
];

/* ---------- drawing ---------- */

const title = `${tiles.map(([n, label]) => `${label}: ${n}`).join(', ')}. Public code by language: ${languages
  .map((l) => `${l.name} ${l.share.toFixed(0)}%`).join(', ')}.`;

function tile([n, label], x, y, size, labelSize, t) {
  return text(n, { x, y, size, font: 'serif', fill: t.ink }) + text(label, { x, y: y + labelSize * 1.55, size: labelSize, font: 'sans', fill: t.muted });
}

// Each diamond is about 2% of public code.
function bars({ x, y, width, rowH, nameW, size, t }) {
  const step = (width - nameW - size * 2.8) / Math.max(10, Math.ceil(languages[0].share / 2));
  const cell = Math.min(step, size * 1.1) / 7;
  return languages.map((l, i) => {
    const cy = y + i * rowH;
    let d = '';
    for (let k = 0; k < Math.max(1, Math.round(l.share / 2)); k++) d += diamond(x + nameW + cell * 7 * (k + 0.5), cy - size * 0.33, +cell.toFixed(3), (m) => m === 3 || m <= 1);
    return text(l.name, { x, y: cy, size, font: 'sans', fill: t.ink })
      + `<path class="w" style="animation-delay:${i * 90}ms" fill="${t.past}" d="${d}"/>`
      + text(`${l.share.toFixed(0)}%`, { x: x + width, y: cy, size, font: 'sansBold', fill: t.ink, align: 'right' });
  }).join('\n');
}

function wide(t) {
  return svg(840, 210, title, [
    ...tiles.map((v, i) => tile(v, 2 + (i % 2) * 210, 50 + Math.floor(i / 2) * 100, 42, 15, t)),
    text('Public code by language', { x: 450, y: 22, size: 15, font: 'sans', fill: t.muted }),
    bars({ x: 450, y: 57, width: 388, rowH: 32, nameW: 96, size: 17, t }),
  ].join('\n'));
}

function narrow(t) {
  return svg(420, 420, title, [
    ...tiles.map((v, i) => tile(i === 0 ? [v[0], 'contributions, past year'] : v, 1 + (i % 2) * 220, 42 + Math.floor(i / 2) * 92, 40, 17, t)),
    text('Public code by language', { x: 1, y: 222, size: 17, font: 'sans', fill: t.muted }),
    bars({ x: 1, y: 262, width: 418, rowH: 36, nameW: 112, size: 20, t }),
  ].join('\n'), { card: true });
}

mkdirSync('dist', { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(`dist/stats-${name}.svg`, wide(t));
}
writeFileSync('dist/stats-phone.svg', narrow(AUTO));
console.log(title);
