// The save file and the money rules.
import { SPECIES, STAGES, NEEDS, FOODS, WEAR, FURN, HOMES, WALLS, GOALS, TOPPINGS, SKILLS, EGGS, RARITY, JOBS } from './data.js';
import { freshLook, evoLook, cleanPet } from './pet.js';
import { clamp } from './build.js';

const KEY = 'evopets.save.v2', OLD = 'tumbletail.save.v1';
const listeners = {};
export const on = (e, f) => (listeners[e] = listeners[e] || []).push(f);
export const emit = (e, ...a) => (listeners[e] || []).forEach(f => f(...a));

const blank = () => ({
  v: 2, coins: 60, pets: [], active: 0, pantry: { kibble: 1, carrot: 1 }, supplies: {}, wear: [],
  furn: ['mat', 'bucket'], placed: { bed: 'mat', tub: 'bucket' }, home: 0, walls: [''], wall: '',
  stats: {}, goal: 0, skills: { speed: { lv: 1, xp: 0 }, smarts: { lv: 1, xp: 0 }, focus: { lv: 1, xp: 0 } },
  jobs: {}, seen: {}, egg: null, calm: 0,
  boost: 0, sfx: true, music: true, seed: Math.floor(Math.random() * 1e6), waves: {},
  online: { joined: false, key: '', a: 0, b: 0, friends: [], claimed: [], patted: {}, me: '' }, t: Date.now(),
});
const num = (v, d, lo = -1e15, hi = 1e15) => (Number.isFinite(+v) && v !== null && v !== '' ? clamp(+v, lo, hi) : d);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = v => (Array.isArray(v) ? v : []);
const has = (o, k) => Object.hasOwn(o, k);

export function newPet(species, name, rad) {
  const tops = Object.keys(TOPPINGS), foods = Object.keys(FOODS);
  return { species, name, stage: 1, rad: !!rad, xp: 0, look: freshLook(species), wear: {}, needs: { food: 55, shelter: 62, bath: 58, sleep: 70, love: 50 },
    fav: foods[Math.floor(Math.random() * foods.length)], favTop: tops[Math.floor(Math.random() * tops.length)], knows: [] };
}

function load() {
  const s = blank();
  let r, old = false; try { r = JSON.parse(localStorage.getItem(KEY)); if (!r) { r = JSON.parse(localStorage.getItem(OLD)); old = !!r; } } catch { r = null; }
  if (!r || r.v !== (old ? 1 : 2)) return s;
  s.coins = Math.floor(num(r.coins, 60, 0, 1e7));
  s.pets = arr(r.pets).slice(0, 60).map(p0 => {
    const p = old ? { ...obj(p0), stage: [1, 1, 2, 4, 5, 6][clamp(Math.round(num(obj(p0).stage, 1)), 1, 5)] } : obj(p0), c = cleanPet(p), n = newPet(c.species, String(p.name || SPECIES[c.species].name).slice(0, 14));
    Object.assign(n, c, { xp: num(p.xp, 0, 0, 1e6) });
    for (const k in NEEDS) n.needs[k] = num(obj(p.needs)[k], 50, 0, 100);
    if (has(FOODS, p.fav)) n.fav = p.fav; if (has(TOPPINGS, p.favTop)) n.favTop = p.favTop;
    n.knows = arr(p.knows).filter(x => typeof x === 'string').slice(0, 20);
    return n;
  });
  s.active = clamp(Math.floor(num(r.active, 0)), 0, Math.max(0, s.pets.length - 1));
  for (const k in FOODS) if (num(obj(r.pantry)[k], 0) > 0) s.pantry[k] = Math.floor(num(r.pantry[k], 0, 0, 999)); else delete s.pantry[k];
  for (const k of ['soap', 'bomb']) s.supplies[k] = Math.floor(num(obj(r.supplies)[k], 0, 0, 999));
  s.wear = arr(r.wear).filter(x => has(WEAR, x));
  s.furn = [...new Set(['mat', 'bucket', ...arr(r.furn).filter(x => has(FURN, x))])];
  for (const k of Object.keys(obj(r.placed))) { const f = r.placed[k]; if (has(FURN, f) && FURN[f].slot === k && s.furn.includes(f)) s.placed[k] = f; }
  s.home = old ? [0, 2, 3, 5, 8][clamp(Math.floor(num(r.home, 0)), 0, 4)] : clamp(Math.floor(num(r.home, 0)), 0, HOMES.length - 1);
  s.walls = [...new Set(['', ...arr(r.walls).filter(w => WALLS.some(x => x.id === w))])]; s.wall = s.walls.includes(r.wall) ? r.wall : '';
  for (const [k, v] of Object.entries(obj(r.stats))) s.stats[k] = num(v, 0, 0, 1e7);
  s.goal = clamp(Math.floor(num(r.goal, 0)), 0, GOALS.length);
  for (const k in SKILLS) { const x = obj(obj(r.skills)[k]); s.skills[k] = { lv: clamp(Math.floor(num(x.lv, 1)), 1, 10), xp: num(x.xp, 0, 0, 1e6) }; }
  for (const k in JOBS) { const x = obj(obj(r.jobs)[k]); s.jobs[k] = { lv: clamp(Math.floor(num(x.lv, 1)), 1, 10), xp: num(x.xp, 0, 0, 1e6) }; }
  for (const [k, v] of Object.entries(obj(r.seen))) if (has(SPECIES, k)) s.seen[k] = clamp(Math.round(num(v, 1)), 1, 7);
  for (const p of s.pets) s.seen[p.species] = Math.max(s.seen[p.species] || 0, p.stage);
  const eg = obj(r.egg); if (has(EGGS, eg.type) && has(SPECIES, eg.sp)) s.egg = { type: eg.type, sp: eg.sp, rad: !!eg.rad, warm: num(eg.warm, 0, 0, 100) };
  s.calm = num(r.calm, 0, 0, Date.now() + 300000);
  s.boost = num(r.boost, 0); s.sfx = r.sfx !== false; s.music = r.music !== false; s.seed = num(r.seed, s.seed); s.waves = obj(r.waves);
  const o = obj(r.online);
  if (old) { const at = s.goal; s.goal = 0; s.fresh = true; s.oldGoal = at; }
  s.online = { joined: !!o.joined, key: typeof o.key === 'string' ? o.key : '', a: num(o.a, 0, 0, 19), b: num(o.b, 0, 0, 19), friends: arr(o.friends).filter(x => typeof x === 'string').slice(0, 20), claimed: arr(o.claimed).slice(-120), patted: obj(o.patted), me: typeof o.me === 'string' ? o.me : '' };
  // time away: needs drop slowly and never below a gentle floor
  const away = clamp((Date.now() - num(r.t, Date.now())) / 1000, 0, 3 * 86400), p = s.pets[s.active];
  if (p) for (const k in NEEDS) p.needs[k] = Math.max(Math.min(p.needs[k], 25), p.needs[k] - away * NEEDS[k].decay * 0.05);
  return s;
}
export const S = load();
for (const k in JOBS) S.jobs[k] = S.jobs[k] || { lv: 1, xp: 0 };
let wiped = false;
export function save() { if (wiped) return; S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private window: play on without saving */ } }
export function wipe() { wiped = true; try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch { /* nothing to remove */ } }
setInterval(() => { if (S.pets.length) save(); }, 5000);
addEventListener('pagehide', () => { if (S.pets.length) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S.pets.length) save(); });

export const pet = () => S.pets[S.active];
export const petDesc = (p = pet()) => ({ species: p.species, stage: p.stage, rad: p.rad, look: { ...p.look }, wear: { ...p.wear } });

// ---- money ---------------------------------------------------------------------
export function earn(n, why) { n = Math.max(0, Math.round(n)); if (!n) return 0; S.coins += n; emit('coins', n, why); return n; }
export function spend(n) { if (S.coins < n) { emit('poor', n); return false; } S.coins -= n; emit('coins', -n); save(); return true; }
export const cozy = () => HOMES[S.home].cozy + Object.values(S.placed).reduce((a, f) => a + FURN[f].cozy, 0);
export const cozyBonus = () => 1 + cozy() / 300; // a lovely home makes every need pay more
export const evoCount = () => S.pets.filter(p => p.stage >= 7).length;
// rarer, Radiant and Evo pets earn more from everything
export const petBonus = (p = pet()) => 1 + RARITY[SPECIES[p.species].rarity].bonus + (p.rad ? 0.1 : 0) + evoCount() * 0.05;
export const roomLeft = () => HOMES[S.home].room - S.pets.length;

// ---- needs ---------------------------------------------------------------------
export function tickNeeds(dt, ctx) {
  const p = pet(); if (!p) return;
  if (Date.now() < S.calm) return;
  for (const k in NEEDS) {
    let d = NEEDS[k].decay;
    if (k === 'shelter') d = ctx.place === 'home' ? 0 : ctx.rain && ctx.place === 'town' && p.wear.body !== 'raincoat' ? d * 2.4 : ctx.place === 'town' ? d : d * 0.5;
    if (k === 'bath' && ctx.rain && ctx.place === 'town') d *= 1.6;
    if (ctx.busy === k) d = 0;
    p.needs[k] = Math.max(0, p.needs[k] - d * dt);
  }
}
// Pays for raising a need from one level to another. Because needs only drop with time, this can't be farmed.
export function finishNeed(k, from, to, mult = 1) {
  const gain = Math.max(0, to - from); if (gain < 0.5) return { coins: 0, xp: 0 };
  const done = from < 60 && to >= 94;
  const coins = earn((gain * NEEDS[k].pay + (done ? 10 : 0)) * cozyBonus() * petBonus() * mult, k);
  const xp = Math.round(gain * 0.25 + (done ? 4 : 0));
  addXp(xp);
  return { coins, xp, done };
}
export function addXp(n) { const p = pet(); p.xp += n; emit('xp', n); }
export const nextStage = () => STAGES[pet().stage] || null;
export const canEvolve = () => { const n = nextStage(); return !!n && pet().xp >= n.xp && S.coins >= n.coins; };
export function evolve() {
  const n = nextStage(); if (!n || pet().xp < n.xp || !spend(n.coins)) return false;
  const p = pet(); p.xp -= n.xp; p.stage++; S.seen[p.species] = Math.max(S.seen[p.species] || 0, p.stage);
  if (p.stage >= 7) p.look = { ...p.look, ...evoLook(p.species), pattern: 'none' };
  stat('evolves'); checkGoals(); save(); return true;
}

// ---- eggs ----------------------------------------------------------------------
export function rollEgg(type) {
  const e = EGGS[type]; let r = Math.random() * Object.values(e.odds).reduce((a, b) => a + b, 0), sp = Object.keys(e.odds)[0];
  for (const [k, w] of Object.entries(e.odds)) { if (r < w) { sp = k; break; } r -= w; }
  return { type, sp, rad: Math.random() * 100 < e.radiant, warm: 0 };
}
export function hatchPet(name) {
  const e = S.egg; if (!e) return null; const p = newPet(e.sp, name, e.rad); S.pets.push(p); S.egg = null;
  const first = !S.seen[e.sp]; S.seen[e.sp] = Math.max(S.seen[e.sp] || 0, 1); stat('hatches'); checkGoals(); save(); return { p, first, i: S.pets.length - 1 };
}

// ---- jobs ----------------------------------------------------------------------
export const rankUp = lv => lv * 34;
export function jobPay(job, points, coins) {
  const j = S.jobs[job], k = (1 + (j.lv - 1) * 0.12) * petBonus() * (Date.now() < S.boost ? 1.25 : 1), pay = earn(coins * k, 'job'), xp = Math.round(Math.min(34, 3 + points * 0.9)); addXp(xp); const before = j.lv;
  j.xp += points; while (j.lv < 10 && j.xp >= rankUp(j.lv)) { j.xp -= rankUp(j.lv); j.lv++; }
  const p = pet(); for (const [n, v] of [['sleep', 8], ['food', 6], ['bath', 4]]) p.needs[n] = Math.max(0, p.needs[n] - v);
  stat('jobs'); stat(JOBS[job].stat); save(); return { coins: pay, xp, up: j.lv > before ? j.lv : 0 };
}

// ---- goals ---------------------------------------------------------------------
export function stat(k, n = 1) { S.stats[k] = (S.stats[k] || 0) + n; checkGoals(); }
export function goalValue(s) {
  if (s === 'stage') return Math.max(0, ...S.pets.map(p => p.stage));
  if (s === 'home') return S.home;
  if (s === 'furn') return S.furn.length - 2;
  if (s === 'pets') return S.pets.length;
  if (s === 'kinds') return Object.keys(S.seen).length;
  if (s === 'evos') return evoCount();
  if (s === 'skill') return Math.max(...Object.values(S.skills).map(x => x.lv));
  return S.stats[s] || 0;
}
// a save from the old game skips goals it has already met, without paying them again
if (S.fresh) { while (S.goal < GOALS.length && (goalValue(GOALS[S.goal].s) >= GOALS[S.goal].n || (S.goal < 8 && S.oldGoal > S.goal))) S.goal++; delete S.fresh; delete S.oldGoal; }
let checking = false;
export function checkGoals() {
  if (checking || !S.pets.length) return; checking = true;
  while (S.goal < GOALS.length && goalValue(GOALS[S.goal].s) >= GOALS[S.goal].n) { const g = GOALS[S.goal++]; earn(g.r, 'goal'); emit('goal', g); }
  checking = false; emit('goalview');
}

// ---- school --------------------------------------------------------------------
export function classPay(skill, score) {
  const sk = S.skills[skill];
  let m = 1 + (sk.lv - 1) * 0.1; if (pet().wear.back === 'pack') m *= 1.1; if (Date.now() < S.boost) m *= 2;
  const coins = earn(Math.min(120, score) * m * petBonus(), 'class'), xp = Math.round(Math.min(30, 4 + score * 0.3));
  addXp(xp); const before = sk.lv;
  sk.xp += score; while (sk.lv < 10 && sk.xp >= sk.lv * 45) { sk.xp -= sk.lv * 45; sk.lv++; }
  const p = pet(); p.needs.sleep = Math.max(0, p.needs.sleep - 7); p.needs.food = Math.max(0, p.needs.food - 5); p.needs.bath = Math.max(0, p.needs.bath - 4);
  stat('classes'); save();
  return { coins, xp, up: sk.lv > before ? sk.lv : 0 };
}
