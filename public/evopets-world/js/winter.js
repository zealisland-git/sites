// Winter: which days it snows or hails, and when the holidays are. Nothing here draws anything or needs a server:
// every player's calendar gives the same answer, so everyone gets snow on the same days.
const MIN = 60000, SLOT = 8 * MIN;
const hash = n => { let t = Math.imul(n ^ 0x2545f491, 0x27d4eb2d); t ^= t >>> 15; t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 12; t = Math.imul(t, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
const ymd = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

// the holidays: 1 December to 6 January. y is the year of that December, day the date in December (over 31 in January)
export function holiday(t = Date.now()) {
  const d = new Date(t), m = d.getMonth(), n = d.getDate();
  if (m === 11) return { on: true, y: d.getFullYear(), day: n };
  if (m === 0 && n <= 6) return { on: true, y: d.getFullYear() - 1, day: 31 + n };
  return { on: false, y: d.getFullYear(), day: 0 };
}
export const XMAS = holiday().on; // fixed while the page is open, so prices never change in the middle of a game
// '' (no snow), 'snow' or 'hail' for a whole day. Only in December, January and February, and never every day.
export function dayWeather(t = Date.now()) {
  const d = new Date(t), m = d.getMonth(); if (m > 1 && m < 11) return ''; if (m === 11 && (d.getDate() === 24 || d.getDate() === 25)) return 'snow';
  const r = hash(ymd(d) * 31 + 5); return r < 0.4 ? 'snow' : r < 0.54 ? 'hail' : '';
}
// right now: what kind of day it is, and whether it is falling. Showers come and go through the day.
export function weatherNow(t = Date.now()) {
  const kind = dayWeather(t); if (!kind) return { kind, fall: false };
  const n = Math.floor(t / SLOT), into = t - n * SLOT; return { kind, fall: kind === 'snow' ? into < 5.5 * MIN : into < 2.5 * MIN };
}
const WORD = { '': 'No snow', snow: 'Snow showers', hail: 'Hail showers' };
export const forecast = () => [['Today', 0], ['Tomorrow', 1]].map(([w, n]) => { const d = new Date(Date.now()); d.setDate(d.getDate() + n); return `${w}: ${WORD[dayWeather(d.getTime())].toLowerCase()}`; }).join('. ') + '.';
