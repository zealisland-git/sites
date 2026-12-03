// The Pet Marathon: three weeks to run a set distance, counted in pawmiles, then a week's rest, again and again.
// Every step the pet really walks or runs counts: in town, in the shops and at home (not in jobs or games, and not
// jumping across the map). A pet may only get so far ahead each day, so a marathon takes at least two weeks;
// days you miss can be caught up later.
import { S, save, earn, emit } from './state.js';

export const UNIT = 'pawmiles', GOAL = 500, PACE = 35, STEP = 100; // STEP: world steps in one pawmile
export const MILES = [[0.1, 25], [0.25, 50], [0.5, 90], [0.75, 140], [1, 250]]; // part of the way, coins
export const MEDAL = 'runmedal';
const DAY = 86400000, RUN_DAYS = 21, CYCLE = 28, D0 = new Date(2026, 11, 1); // the first one starts on 1 December 2026
const NAMES = ['Island Loop', 'Bridge Dash', 'Lantern Run', 'Pond Circuit', 'Hilltop Trot', 'Seaside Sprint'];

// days are the player's own days, from midnight to midnight
const dayNo = t => { const d = new Date(t); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - D0) / DAY); };
export const dayAt = n => new Date(D0.getFullYear(), D0.getMonth(), D0.getDate() + n).getTime();
// which marathon it is now, and how far into it
export function race(t = Date.now()) {
  const d = dayNo(t);
  if (d < 0) return { on: false, n: 1, next: dayAt(0), wait: -d };
  const k = Math.floor(d / CYCLE), into = d - k * CYCLE;
  if (into >= RUN_DAYS) return { on: false, n: k + 2, next: dayAt((k + 1) * CYCLE), wait: (k + 1) * CYCLE - d };
  return { on: true, n: k + 1, day: into + 1, left: RUN_DAYS - into, last: dayAt(k * CYCLE + RUN_DAYS - 1), name: NAMES[k % NAMES.length] };
}

let R = race(), checkT = 0, capDay = -1;
function sync() { R = race(); if (R.on && S.run.n !== R.n) { S.run = { ...S.run, n: R.n, d: 0, got: 0 }; save(); } }
sync();
export const now = () => R;
export const done = () => S.run.n === R.n ? S.run.d / STEP : 0; // pawmiles run in this marathon
export const allowed = () => (R.on ? Math.min(GOAL, PACE * R.day) : 0); // how far a pet may have got by the end of today
export const finished = () => R.on && S.run.n === R.n && S.run.got >= MILES.length;

// each frame, with how far the pet really moved
export function ran(dist) {
  if (!R.on || !(dist > 0) || S.run.n !== R.n) return;
  const cap = allowed() * STEP; if (S.run.d >= cap) return;
  S.run.d = Math.min(cap, S.run.d + Math.min(dist, 2));
  while (S.run.got < MILES.length && S.run.d >= MILES[S.run.got][0] * GOAL * STEP - 1e-6) {
    const [part, coins] = MILES[S.run.got++], got = earn(coins, 'run'); let medal = false;
    if (part >= 1) { S.run.fin = (S.run.fin || 0) + 1; if (!S.wear.includes(MEDAL)) { S.wear.push(MEDAL); medal = true; } }
    emit('run', { part, coins: got, medal }); save();
  }
  if (S.run.d >= cap && S.run.got < MILES.length && capDay !== R.day) { capDay = R.day; emit('runcap'); }
}
export function tickRace(dt) { checkT -= dt; if (checkT > 0) return; checkT = 15; const was = R.n + String(R.on); sync(); if (was !== R.n + String(R.on)) emit('goalview'); }
