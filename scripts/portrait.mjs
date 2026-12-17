// Draws an ASCII portrait from the GitHub profile photo, after
// github.com/developerpreetiverma/ascii-portrait: the person is cut out of
// the backdrop, brightness picks a character, and a soft wave of light
// drifts across. It is always light on black, like the original: dark ink on
// white loses the face at this size. Usage: node scripts/portrait.mjs [photo file]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Jimp } from 'jimp';
import { THEMES, load } from './draw.mjs';

const INK = THEMES.dark.ink;

const LOGIN = 'MelakuDemeke';
const RAMP = ' .:-=+*#%@'; // ink coverage rises steadily left to right
const COLS = 84;
const CELL_W = 4.5;
const CELL_H = 6;
const BANDS = 16; // diagonal bands for the light wave
const OPACITY = [0.42, 0.62, 0.82, 1];
const PAGE = '#0d1117'; // GitHub's dark background, so the panel vanishes there
const PAD = 14;
const mono = load('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff');

/* ---------- photo to brightness map ---------- */

const photo = process.argv[2]
  ? readFileSync(process.argv[2])
  : Buffer.from(await (await fetch(`https://github.com/${LOGIN}.png?size=460`)).arrayBuffer());
const { width: W, height: H, data } = (await Jimp.read(photo)).bitmap;

const lum = new Float32Array(W * H);
const backdrop = new Uint8Array(W * H);
const isBackdrop = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) > 236;
for (let i = 0; i < W * H; i++)
  lum[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;

// The backdrop is the near-white area that touches the top or upper sides.
// Seeding only up there keeps light stripes in a shirt at the bottom edge.
const queue = [];
const seed = (x, y) => {
  const i = y * W + x;
  if (!backdrop[i] && isBackdrop(i)) (backdrop[i] = 1), queue.push(i);
};
for (let x = 0; x < W; x++) seed(x, 0);
for (let y = 0; y < H * 0.6; y++) seed(0, y), seed(W - 1, y);
while (queue.length) {
  const i = queue.pop();
  const x = i % W;
  const y = (i / W) | 0;
  if (x > 0) seed(x - 1, y);
  if (x < W - 1) seed(x + 1, y);
  if (y > 0) seed(x, y - 1);
  if (y < H - 1) seed(x, y + 1);
}
if (backdrop.reduce((n, v) => n + v, 0) < W * H * 0.05) throw new Error('No plain backdrop found to cut out');

// Head and shoulders: from the top of the hair, trimming the sides and bottom.
let top = 0;
while (top < H && backdrop.subarray(top * W, top * W + W).every(Boolean)) top++;
top = Math.max(0, top - 6);
const left = Math.round(W * 0.08);
const bottom = Math.round(H * 0.94);

const scale = (W - 2 * left) / COLS; // photo pixels per column
const ROWS = Math.floor(((bottom - top) / scale) * (CELL_W / CELL_H));
const rowScale = (bottom - top) / ROWS;

// Average each cell over the person only, so the backdrop doesn't grey the edges.
const cells = [];
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++) {
    let sum = 0, n = 0, all = 0;
    for (let y = Math.floor(top + r * rowScale); y < Math.floor(top + (r + 1) * rowScale); y++)
      for (let x = Math.floor(left + c * scale); x < Math.floor(left + (c + 1) * scale); x++) {
        all++;
        if (!backdrop[y * W + x]) (sum += lum[y * W + x]), n++;
      }
    cells.push({ r, c, cover: n / all, v: n ? sum / n : 0 });
  }
const subject = cells.filter((k) => k.cover >= 0.45);

// Exposure from the head alone, so a dark shirt or light stripes don't flatten
// the face: equalise over the top of the picture, blended with a straight stretch.
const head = subject.filter((k) => k.r < ROWS * 0.68).map((k) => k.v).sort((a, b) => a - b);
const lo = head[Math.floor(head.length * 0.02)];
const hi = head[Math.floor(head.length * 0.98)];
const rank = (v) => {
  let a = 0, b = head.length;
  while (a < b) { const m = (a + b) >> 1; if (head[m] < v) a = m + 1; else b = m; }
  return a / head.length;
};
for (const k of subject) k.v = Math.min(1, Math.max(0, 0.7 * rank(k.v) + 0.3 * ((k.v - lo) / (hi - lo))));
const at = (r, c) => cells[r * COLS + c];
function sharpen(from, to) {
  for (const k of subject) {
    let s = 0, n = 0;
    for (let dr = -2; dr <= 2; dr++)
      for (let dc = -2; dc <= 2; dc++) {
        const o = at(k.r + dr, k.c + dc);
        if (o && o.cover >= 0.45 && k.c + dc >= 0 && k.c + dc < COLS) (s += o[from]), n++;
      }
    k[to] = Math.min(1, Math.max(0, k[from] + 0.9 * (k[from] - s / n)));
  }
}
sharpen('v', 'bright');

/* ---------- drawing ---------- */

const glyphs = [...RAMP.slice(1)]
  .map((ch, i) => `<path id="${'abcdefghi'[i]}" d="${mono.getPath(ch, 0, 4.9, 7.5).toPathData(2)}"/>`)
  .join('');

function portrait() {
  const groups = {};
  for (const k of subject) {
    const b = k.bright;
    const glyph = 1 + Math.round(b * 8);
    const edge = Math.min(1, (k.cover - 0.45) / 0.35 + 0.3);
    const level = Math.max(0, Math.min(3, Math.round((0.35 + 0.65 * b) * edge * 3)));
    const band = Math.min(BANDS - 1, Math.floor(((k.c / COLS + k.r / ROWS) / 2) * BANDS));
    ((groups[band] ??= {})[level] ??= []).push(`<use href="#${'abcdefghi'[glyph - 1]}" x="${k.c * CELL_W}" y="${k.r * CELL_H}"/>`);
  }
  const w = COLS * CELL_W;
  const h = ROWS * CELL_H;
  const body = Object.entries(groups)
    .map(([band, levels]) =>
      `<g class="s" style="animation-delay:${(-(BANDS - band) * 6) / BANDS}s">` +
      Object.entries(levels).map(([l, uses]) => `<g fill-opacity="${OPACITY[l]}">${uses.join('')}</g>`).join('') +
      '</g>')
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${w + 2 * PAD} ${h + 2 * PAD}" width="${w + 2 * PAD}" height="${h + 2 * PAD}" role="img">
<title>ASCII portrait of Melaku Demeke</title>
<style>.s{animation:s 6s ease-in-out infinite}@keyframes s{0%,100%{opacity:.7}50%{opacity:1}}@media(prefers-reduced-motion:reduce){.s{animation:none}}</style>
<defs>${glyphs}</defs>
<rect x="${-PAD}" y="${-PAD}" width="${w + 2 * PAD}" height="${h + 2 * PAD}" rx="12" fill="${PAGE}"/>
<g fill="${INK}">
${body}
</g>
</svg>
`;
}

mkdirSync('dist', { recursive: true });
writeFileSync('dist/portrait.svg', portrait());
console.log(`Portrait: ${COLS}x${ROWS} cells, ${subject.length} characters`);
