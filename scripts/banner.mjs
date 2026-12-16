// Draws the profile banner: today's Ethiopian date, woven as a tibeb border.
// One diamond per day of the month.
process.env.TZ = 'Africa/Addis_Ababa';

import { mkdirSync, writeFileSync } from 'node:fs';
import Kenat, { getHolidaysForYear, HolidayTags, monthNames, toGeez } from 'kenat';
import { AUTO, THEMES, text, diamond, svg } from './draw.mjs';

/* ---------- the date ---------- */

const now = process.argv[2] ? new Kenat(process.argv[2]) : new Kenat();
const { year, month, day } = now.getEthiopian();
const daysInMonth = now.endOfMonth().getEthiopian().day;
const publicHolidays = (y) =>
  getHolidaysForYear(y, { lang: 'english', filter: HolidayTags.PUBLIC }).map((h) => ({
    name: /\(([^)]+)\)/.exec(h.name)?.[1] ?? h.name,
    ...h.ethiopian,
  }));
const thisYear = publicHolidays(year);
const feastDays = new Set(thisYear.filter((h) => h.month === month).map((h) => h.day));

const next = [...thisYear, ...publicHolidays(year + 1)]
  .map((h) => ({ ...h, away: new Kenat(`${h.year}/${h.month}/${h.day}`).diffInDays(new Kenat(`${year}/${month}/${day}`)) }))
  .filter((h) => h.away >= 0)
  .sort((a, b) => a.away - b.away)[0];
const nextText =
  next.away === 0 ? `Today is ${next.name}` : `${next.name} ${next.away === 1 ? 'is tomorrow' : `in ${next.away} days`}`;

const longDate = `${now.format({ lang: 'english', showWeekday: true })} E.C.`;
const g = now.getGregorian();
const gregorian = new Date(Date.UTC(g.year, g.month - 1, g.day)).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

/* ---------- drawing ---------- */

function tibeb({ x, y, width, perRow, t }) {
  const cell = +(width / perRow / 7).toFixed(3);
  const step = cell * 7;
  const rowH = step + cell * 2;
  let out = '';
  for (let i = 1; i <= daysInMonth; i++) {
    const cx = x + ((i - 1) % perRow) * step + step / 2;
    const cy = y + Math.floor((i - 1) / perRow) * rowH + step / 2;
    const feast = feastDays.has(i);
    const keep = i === day ? (n) => n <= 3 : (n) => n === 3 || (n <= 1 && (i < day || feast));
    const fill = i === day ? t.today : feast ? t.feast : i < day ? t.past : t.faint;
    const cls = i <= day ? ` class="w" style="animation-delay:${i * 45}ms"` : '';
    out += `<path${cls} fill="${fill}" d="${diamond(cx, cy, cell, keep)}"/>`;
  }
  return out;
}

const title = `Melaku Demeke. ${longDate}, ${gregorian}. ${nextText}.`;

function wide(t) {
  const W = 840;
  return svg(W, 330, title, [
    text('Melaku', { x: 0, y: 78, size: 76, font: 'serif', fill: t.ink }),
    text('Demeke', { x: 0, y: 156, size: 76, font: 'serif', fill: t.ink }),
    text('Open-source tools for the Ethiopian', { x: 2, y: 200, size: 20, font: 'sans', fill: t.muted }),
    text('calendar and Ethiopian payments.', { x: 2, y: 226, size: 20, font: 'sans', fill: t.muted }),
    text(toGeez(day), { x: W, y: 158, size: 190, font: 'geez', fill: t.today, align: 'right' }),
    text(`${monthNames.amharic[month - 1]}`, { x: W, y: 222, size: 36, font: 'geez', fill: t.ink, align: 'right' }),
    tibeb({ x: 0, y: 252, width: W, perRow: 30, t }),
    text(longDate, { x: 2, y: 312, size: 17, font: 'sansBold', fill: t.ink }),
    text(nextText, { x: W - 2, y: 312, size: 17, font: 'sansBold', fill: t.feast, align: 'right' }),
  ].join('\n'));
}

function narrow(t) {
  const W = 420;
  return svg(W, 440, title, [
    text('Melaku', { x: 0, y: 52, size: 52, font: 'serif', fill: t.ink }),
    text('Demeke', { x: 0, y: 106, size: 52, font: 'serif', fill: t.ink }),
    text(toGeez(day), { x: W, y: 106, size: 130, font: 'geez', fill: t.today, align: 'right' }),
    text('Open-source tools for the Ethiopian', { x: 1, y: 152, size: 21, font: 'sans', fill: t.muted }),
    text('calendar and Ethiopian payments.', { x: 1, y: 179, size: 21, font: 'sans', fill: t.muted }),
    tibeb({ x: 0, y: 208, width: W, perRow: 10, t }),
    text(longDate, { x: 1, y: 388, size: 20, font: 'sansBold', fill: t.ink }),
    text(nextText, { x: 1, y: 418, size: 20, font: 'sansBold', fill: t.feast }),
  ].join('\n'), { card: true });
}

mkdirSync('dist', { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(`dist/today-${name}.svg`, wide(t));
}
writeFileSync('dist/today-phone.svg', narrow(AUTO));
console.log(`${longDate} | ${gregorian} | ${nextText}`);
