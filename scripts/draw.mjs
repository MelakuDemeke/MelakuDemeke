// Shared by the banner and the stats card: fonts, colours and the stepped diamond.
// Text is converted to outlines so Ge'ez renders the same on every device.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';

const require = createRequire(import.meta.url);
export const load = (spec) => {
  const b = readFileSync(require.resolve(spec));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const FONTS = {
  serif: load('@fontsource/noto-serif-ethiopic/files/noto-serif-ethiopic-latin-700-normal.woff'),
  geez: load('@fontsource/noto-serif-ethiopic/files/noto-serif-ethiopic-ethiopic-700-normal.woff'),
  sans: load('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff'),
  sansBold: load('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff'),
};

export const THEMES = {
  light: { ink: '#1c1a17', muted: '#59636e', faint: '#cfd5db', past: '#1f6b45', today: '#b8291c', feast: '#b97a08' },
  dark: { ink: '#f2eee6', muted: '#9aa4af', faint: '#3a424c', past: '#43a674', today: '#f2654f', feast: '#e8b43c' },
};

export function text(str, { x, y, size, font, fill, align = 'left' }) {
  const f = FONTS[font];
  const width = f.getAdvanceWidth(str, size);
  const left = align === 'right' ? x - width : align === 'center' ? x - width / 2 : x;
  return `<path fill="${fill}" d="${f.getPath(str, left, y, size).toPathData(1)}"/>`;
}

// A stepped diamond on a 7x7 grid, the way it comes off a loom.
export function diamond(cx, cy, cell, keep) {
  let d = '';
  for (let r = -3; r <= 3; r++)
    for (let c = -3; c <= 3; c++)
      if (keep(Math.abs(r) + Math.abs(c)))
        d += `M${+(cx + (c - 0.5) * cell).toFixed(2)} ${+(cy + (r - 0.5) * cell).toFixed(2)}h${cell}v${cell}h-${cell}z`;
  return d;
}

// The phone images carry both themes and their own background. GitHub rewrites any
// <source> that mentions prefers-color-scheme when a reader has picked a fixed
// theme, dropping its max-width, so the phone <source> must not mention it.
export const AUTO = Object.fromEntries(Object.keys(THEMES.light).map((k) => [k, `var(--${k})`]));
const vars = (t) => Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(';');
const CARD = `svg{${vars(THEMES.light)};--bg:#fff}@media(prefers-color-scheme:dark){svg{${vars(THEMES.dark)};--bg:#0d1117}}`;

export function svg(w, h, title, body, { card = false } = {}) {
  const pad = card ? 16 : 0;
  const [vw, vh] = [w + pad * 2, h + pad * 2];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${vw} ${vh}" width="${vw}" height="${vh}" role="img" shape-rendering="geometricPrecision">
<title>${title}</title>
<style>${card ? CARD : ''}.w{animation:w .5s ease-out backwards}@keyframes w{from{opacity:0}}@media(prefers-reduced-motion:reduce){.w{animation:none}}</style>
${card ? `<rect x="${-pad}" y="${-pad}" width="${vw}" height="${vh}" rx="12" fill="var(--bg)"/>` : ''}
${body}
</svg>
`;
}
