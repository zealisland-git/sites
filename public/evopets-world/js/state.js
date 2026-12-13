// The save file and the money rules.
import { okSkin, skinLook, rollShade, isMystery } from './skins.js';
import { inShop, SPECIES, STAGES, NEEDS, FOODS, FAVS, NOTES, SCENT_LIKES, SCENT, WEAR, FURN, HOMES, DECO, GOALS, TOPPINGS, SKILLS, EGGS, RARITY, JOBS, TRICKS, TRICK_MAX, TRICK_STEP, TEAM, AURA_WORDS } from './data.js';
import { BREEDS, rollBreed } from './breeds.js';
import { furAura } from './evo.js';
import { freshLook, evoLook, cleanPet } from './pet.js';
import { clamp } from './build.js';
import { gear, more, drop } from './gear.js';
import { WEAPONS, SHIELDS, LADDER, PAY, POWERS, TAKE, OLD_PRICE, powNo, lessonsOf, cantLearn } from './battle.js';

let live = null;
const KEY = 'evopets.save.v2', OLD = 'tumbletail.save.v1';
const listeners = {};
export const HOLD = 300; // seconds that a need stays full after a power has filled it
export const on = (e, f) => (listeners[e] = listeners[e] || []).push(f);
export const emit = (e, ...a) => (listeners[e] || []).forEach(f => f(...a));

const blank = () => ({
  v: 2, coins: 60, pets: [], active: 0, pantry: { kibble: 1, carrot: 1 }, supplies: {}, wear: [],
  furn: ['mat', 'bucket'], placed: { bed: 'mat', tub: 'bucket' }, home: 0, homes: ['box'], deco: { paint: '', paper: '', floor: '', trim: '', out: '' }, owned: { paint: [''], paper: [''], floor: [''], trim: [''], out: [''] }, dye: {}, outfits: [], scents: [], ver: 0, sg: '', sgAt: 0, tut: { done: {}, paid: {}, n: 0 }, tips: {}, gl: 3, lessons: {}, arms: [], arm: { w: '', s: '' }, vip: { until: 0, ban: 0, read: 0, free: 0 }, arena: { won: 0, lost: 0, tro: 0, rung: 0, day: 0, paid: 0 },
  stats: {}, goal: 0, skills: { speed: { lv: 1, xp: 0 }, smarts: { lv: 1, xp: 0 }, focus: { lv: 1, xp: 0 } },
  jobs: {}, seen: {}, breeds: {}, egg: null, calm: 0, hold: {}, team: [], slots: 2, npc: { day: 0, n: 0, done: [] }, held: [],
  boost: 0, sfx: true, music: true, seed: Math.floor(Math.random() * 1e6), waves: {}, adv: { y: 0, got: [], x: 0 },
  online: { joined: false, key: '', a: 0, b: 0, friends: [], claimed: [], patted: {}, me: '', settled: [] }, t: Date.now(),
});
const num = (v, d, lo = -1e15, hi = 1e15) => (Number.isFinite(+v) && v !== null && v !== '' ? clamp(+v, lo, hi) : d);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = v => (Array.isArray(v) ? v : []);
const has = (o, k) => Object.hasOwn(o, k);
const okNotes = n => Array.isArray(n) && n.length === 3 && n.every(k => has(NOTES, k));
const uid = () => Math.random().toString(36).slice(2, 10);

// a pet's favourite is always something its kind of animal really eats. Two pets rarely share one, and tastes can change.
export function rollFav(species, not = '') {
  const l = FAVS[species].filter(k => k !== not), taken = (live ? live.pets : []).map(p => p.fav), free = l.filter(k => !taken.includes(k)), from = free.length && Math.random() < 0.8 ? free : l; return from[Math.floor(Math.random() * from.length)] || FAVS[species][0];
}
export function shiftFav(p, chance, why) {
  if (Math.random() >= chance) return false; const was = p.fav; p.fav = rollFav(p.species, was); p.knows = p.knows.filter(k => k !== was && k !== p.fav); p.ate = 0; emit('fav', p, why); return true;
}
// every day each pet fancies something different
// (something its kind eats, or something of the same sort)
export function craving(p = pet()) { const own = FAVS[p.species], kinds = new Set(own.map(k => FOODS[k].kind)), all = Object.keys(FOODS).filter(k => FOODS[k].shop === 'market' && inShop(FOODS[k]) && k !== p.fav && (own.includes(k) || kinds.has(FOODS[k].kind))); let h = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) * 7919; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return all[h % all.length]; }
export function newPet(species, name, rad) {
  const tops = Object.keys(TOPPINGS);
  return { id: uid(), species, name, stage: 1, breed: '', rad: !!rad, xp: 0, look: freshLook(species), wear: {}, needs: { food: 55, bath: 58, sleep: 70, love: 50 }, tricks: {},
    fav: rollFav(species), fv: 3, ate: 0, favTop: tops[Math.floor(Math.random() * tops.length)], knows: [], pows: [], trn: {}, pow4: [] };
}

export const okItem = v => !!v && typeof v === 'object' && (v.k === 'pet' ? has(SPECIES, v.species) : v.k === 'wear' ? has(WEAR, v.id) : v.k === 'furn' ? has(FURN, v.id) : v.k === 'food' ? has(FOODS, v.id) && v.n > 0 && v.n < 100 : v.k === 'coins' && Number.isInteger(v.n) && v.n > 0 && v.n <= 1e6);
// things that are waiting at the Trading Post (older saves held one thing per offer)
function fixHeld(x) {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string') return null; const items = (Array.isArray(x.items) ? x.items : x.item ? [x.item] : []).filter(i => i && typeof i === 'object' && (i.k !== 'pet' ? okItem(i) : i.pet && has(SPECIES, i.pet.species))), want = (Array.isArray(x.want) ? x.want : x.want ? [x.want] : []).filter(okItem);
  if (!items.length) return null; const h = { ...x, items, want, seen: obj(x.seen) }; delete h.item; if (h.counter && !okItem(obj(h.counter).give)) delete h.counter; return h;
}
export const cleanNpc = o => !!o && typeof o === 'object' && okItem(o.want) && okItem(o.give);

function load() {
  const s = blank();
  let r, old = false; try { r = JSON.parse(localStorage.getItem(KEY)); if (!r) { r = JSON.parse(localStorage.getItem(OLD)); old = !!r; } } catch { r = null; }
  if (!r || r.v !== (old ? 1 : 2)) return s;
  s.coins = Math.floor(num(r.coins, 60, 0, 1e7));
  for (const p0 of arr(r.pets).slice(0, 60)) {
    let reroll = false; const p = old ? { ...obj(p0), stage: [1, 1, 2, 4, 5, 6][clamp(Math.round(num(obj(p0).stage, 1)), 1, 5)] } : obj(p0), c = cleanPet(p), n = newPet(c.species, String(p.name || SPECIES[c.species].name).slice(0, 14));
    delete c.au; Object.assign(n, c, { xp: num(p.xp, 0, 0, 1e6) }); if (typeof p.id === 'string' && /^[a-z0-9]{4,12}$/.test(p.id)) n.id = p.id;
    for (const k in TRICKS) { const v = Math.floor(num(obj(p.tricks)[k], 0, 0, TRICK_MAX * TRICK_STEP)); if (v) n.tricks[k] = v; }
    // an Evo pet from before the mystery breeds finds out what it is now
    if (n.stage >= 7 && !has(BREEDS[n.species], p.breed)) { const was = SPECIES[n.species].evo.look; n.breed = rollBreed(n.species); if (String(n.look.fur).toLowerCase() === String(was.fur).toLowerCase()) n.look = { ...n.look, ...evoLook(n.species, n.breed) }; s.found = (s.found || 0) + 1; }
    // Evo skins: which ones this pet has, the one it wears ('' is a look from the salon), and mystery skins still to open. Evos from before skins get one
    if (n.stage >= 7) { n.skins = [...new Set(['classic', ...arr(p.skins)])].filter(k => okSkin(n.species, n.breed, k)); if (n.look.skin && !n.skins.includes(n.look.skin)) n.skins.push(n.look.skin); n.skin = n.skins.includes(p.skin) ? p.skin : p.skin === undefined && n.look.fur === skinLook(n.species, n.breed, 'classic').fur ? 'classic' : ''; n.box = Math.floor(num(p.box, 1, 0, 9)); if (p.own) n.own = cleanPet({ ...n, look: obj(p.own) }).look; }
    if (n.stage < 7 && p.was7) { const w = obj(p.was7), b = has(BREEDS[n.species], w.breed) && w.breed; if (b) { const skins = [...new Set(['classic', ...arr(w.skins)])].filter(k => okSkin(n.species, b, k)); n.was7 = { breed: b, skins, skin: skins.includes(w.skin) ? w.skin : '', box: Math.floor(num(w.box, 0, 0, 9)), look: cleanPet({ species: n.species, stage: 7, breed: b, look: obj(w.look) }).look, ...(w.own ? { own: cleanPet({ species: n.species, stage: 7, breed: b, look: obj(w.own) }).look } : {}) }; } }
    for (const k in NEEDS) n.needs[k] = num(obj(p.needs)[k], 50, 0, 100);
    // favourites from before they had to fit the animal are chosen again
    n.ate = Math.floor(num(p.ate, 0, 0, 99)); if (FAVS[n.species].includes(p.fav)) n.fav = p.fav; else { const used = s.pets.map(q => q && q.fav); for (let t = 0; t < 12; t++) { n.fav = rollFav(n.species); if (!used.includes(n.fav)) break; } reroll = true; } if (has(TOPPINGS, p.favTop)) n.favTop = p.favTop;
    { const c0 = obj(p.scent); if (okNotes(c0.n) && num(c0.until, 0) > Date.now()) n.scent = { n: [...c0.n], q: num(c0.q, 0.5, 0, 1), until: num(c0.until, 0, 0, Date.now() + SCENT.mins * 60000) }; }
    fixPows(n, p); n.knows = arr(p.knows).filter(x => typeof x === 'string' && (!reroll || x[0] === 't' && has(TOPPINGS, x.slice(1)))).slice(0, 20); s.pets.push(n);
  }
  s.active = clamp(Math.floor(num(r.active, 0)), 0, Math.max(0, s.pets.length - 1));
  for (const k in FOODS) if (num(obj(r.pantry)[k], 0) > 0) s.pantry[k] = Math.floor(num(r.pantry[k], 0, 0, 999)); else delete s.pantry[k];
  for (const k of ['soap', 'bomb']) s.supplies[k] = Math.floor(num(obj(r.supplies)[k], 0, 0, 999));
  s.wear = arr(r.wear).filter(x => has(WEAR, x));
  s.furn = [...new Set(['mat', 'bucket', ...arr(r.furn).filter(x => has(FURN, x))])];
  for (const k of Object.keys(obj(r.placed))) { const f = r.placed[k]; if (has(FURN, f) && FURN[f].slot === k && s.furn.includes(f)) s.placed[k] = f; }
  s.home = old ? [0, 2, 3, 5, 8][clamp(Math.floor(num(r.home, 0)), 0, 4)] : clamp(Math.floor(num(r.home, 0)), 0, HOMES.length - 1);
  // every home that was ever bought stays yours. Older saves only held the latest one, and came up the ladder one home at a time
  s.homes = Array.isArray(r.homes) ? r.homes.filter(x => HOMES.some(h => h.id === x)) : HOMES.slice(0, Math.min(9, s.home) + 1).map(h => h.id); s.homes = [...new Set(['box', ...s.homes, HOMES[s.home].id])];
  if (Array.isArray(r.walls)) { s.owned.paint.push(...r.walls); s.deco.paint = String(r.wall || ''); }
  for (const k in DECO) { const ids = DECO[k][1].map(x => x.id); s.owned[k] = [...new Set([...s.owned[k], ...arr(obj(r.owned)[k])])].filter(x => ids.includes(x)); const v = obj(r.deco)[k] ?? s.deco[k]; s.deco[k] = s.owned[k].includes(v) ? v : ''; }
  for (const [k, v] of Object.entries(obj(r.dye))) if (has(WEAR, k) && /^#[0-9a-f]{6}$/i.test(v)) s.dye[k] = v;
  s.outfits = arr(r.outfits).slice(0, 4).map(o => { const w = {}; for (const [k, v] of Object.entries(obj(o))) if (has(WEAR, v) && WEAR[v].slot === k) w[k] = v; return w; });
  s.scents = arr(r.scents).filter(x => okNotes(obj(x).n)).slice(0, SCENT.max).map(x => ({ n: [...x.n], q: num(x.q, 0.5, 0, 1), left: Math.round(num(x.left, 1, 1, SCENT.sprays)) })); s.ver = Math.floor(num(r.ver, 0, 0, 1e6));
  s.sg = /^[0-9a-f]{48}$/.test(r.sg) ? r.sg : ''; s.sgAt = num(r.sgAt, 0, 0, 1e14); { const t0 = obj(r.tut), keep = o => Object.fromEntries(Object.keys(obj(o)).filter(k => k.length < 200).slice(0, 400).map(k => [k, 1])); s.tut = { done: keep(t0.done), paid: keep(t0.paid), n: Math.floor(num(t0.n, 0, 0, 1e6)), all: t0.all ? 1 : 0 }; }
  s.tips = { ...obj(r.tips) }; for (const [k, v] of Object.entries(obj(r.lessons))) if (has(TRICKS, k)) s.lessons[k] = num(v, 0, 0, 100);
  for (const [k, v] of Object.entries(obj(r.stats))) s.stats[k] = num(v, 0, 0, 1e7);
  { let g = Math.floor(num(r.goal, 0)); if (!old && !(r.gl >= 2)) g += (g > 12) + (g > 16) + (g > 32); if (!old && !(r.gl >= 3)) g += (g > 27) + (g > 21) * 2; s.goal = clamp(g, 0, GOALS.length); }
  for (const k in SKILLS) { const x = obj(obj(r.skills)[k]); s.skills[k] = { lv: clamp(Math.floor(num(x.lv, 1)), 1, 10), xp: num(x.xp, 0, 0, 1e6) }; }
  for (const k in JOBS) { const x = obj(obj(r.jobs)[k]); s.jobs[k] = { lv: clamp(Math.floor(num(x.lv, 1)), 1, 10), xp: num(x.xp, 0, 0, 1e6) }; }
  for (const [k, v] of Object.entries(obj(r.seen))) if (has(SPECIES, k)) s.seen[k] = clamp(Math.round(num(v, 1)), 1, 7);
  for (const p of s.pets) s.seen[p.species] = Math.max(s.seen[p.species] || 0, p.stage);
  for (const [k, v] of Object.entries(obj(r.breeds))) if (has(BREEDS, k)) s.breeds[k] = [...new Set(arr(v).filter(b => has(BREEDS[k], b)))];
  for (const p of s.pets) if (p.breed) s.breeds[p.species] = [...new Set([...(s.breeds[p.species] || []), p.breed])];
  s.slots = clamp(Math.floor(num(r.slots, 2)), 2, TEAM.length); s.team = [...new Set(arr(r.team))].filter(id => s.pets.some((p, i) => p.id === id && i !== s.active)).slice(0, s.slots - 1);
  const np = obj(r.npc); s.npc = { day: num(np.day, 0), n: Math.floor(num(np.n, 0, 0, 99)), done: arr(np.done).filter(x => Number.isInteger(x)).slice(0, 12), list: arr(np.list).length === 4 && arr(np.list).every(cleanNpc) ? np.list : null };
  s.held = arr(r.held).map(fixHeld).filter(Boolean).slice(0, 14);
  const eg = obj(r.egg); if (has(EGGS, eg.type) && has(SPECIES, eg.sp)) s.egg = { type: eg.type, sp: eg.sp, rad: !!eg.rad, warm: num(eg.warm, 0, 0, 100) };
  s.calm = num(r.calm, 0, 0, Date.now() + HOLD * 1000); for (const k in NEEDS) { const t = num(obj(r.hold)[k], 0, 0, Date.now() + HOLD * 1000); if (t > Date.now()) s.hold[k] = t; }
  s.boost = num(r.boost, 0); s.sfx = r.sfx !== false; s.music = r.music !== false; s.seed = num(r.seed, s.seed); s.waves = obj(r.waves);
  { const a = obj(r.adv); s.adv = { y: Math.floor(num(a.y, 0, 0, 9999)), got: [...new Set(arr(a.got).filter(n => Number.isInteger(n) && n > 0 && n < 26))], x: Math.floor(num(a.x, 0, 0, 1e8)) }; }
  s.arms = [...new Set(arr(r.arms).filter(k => has(WEAPONS, k) || has(SHIELDS, k)))]; { const a = obj(r.arm), q = obj(r.arena), n = k => Math.floor(num(q[k], 0, 0, 1e6)); s.arm = { w: has(WEAPONS, a.w) && s.arms.includes(a.w) ? a.w : '', s: has(SHIELDS, a.s) && s.arms.includes(a.s) ? a.s : '' }; s.arena = { won: n('won'), lost: n('lost'), tro: n('tro'), rung: Math.min(LADDER.length, n('rung')), day: n('day'), paid: n('paid') }; }
  // powers were sold until December 13, 2026. Now pets learn them, so whoever bought some gets the coins back (the list goes away with the next save)
  s.back = [...new Set(arr(r.pows))].reduce((a, k) => a + (has(OLD_PRICE, k) ? OLD_PRICE[k] : 0), 0) + num(r.back, 0, 0, 1e5); if (arr(r.pows).length) s.coins += s.back;
  { const v = obj(r.vip); s.vip = { until: num(v.until, 0, 0, 1e14), ban: num(v.ban, 0, 0, 1e14), read: num(v.read, 0, 0, 1e6), free: Math.floor(num(v.free, 0, 0, 9)) }; }
  const o = obj(r.online);
  if (old) { const at = s.goal; s.goal = 0; s.fresh = true; s.oldGoal = at; }
  s.online = { hide: !!o.hide, joined: !!o.joined, key: typeof o.key === 'string' ? o.key : '', a: num(o.a, 0, 0, 19), b: num(o.b, 0, 0, 19), friends: arr(o.friends).filter(x => typeof x === 'string').slice(0, 20), claimed: arr(o.claimed).slice(-120), patted: obj(o.patted), me: typeof o.me === 'string' ? o.me : '', settled: arr(o.settled).filter(x => typeof x === 'string').slice(-80) };
  // time away: needs drop slowly and never below a gentle floor
  const away = clamp((Date.now() - num(r.t, Date.now())) / 1000, 0, 3 * 86400);
  s.pets.forEach((p, i) => { if (i === s.active || s.team.includes(p.id)) for (const k in NEEDS) p.needs[k] = Math.max(Math.min(p.needs[k], 25), p.needs[k] - away * NEEDS[k].decay * 0.05); });
  return s;
}
export const S = load(); live = S;
for (const k in JOBS) S.jobs[k] = S.jobs[k] || { lv: 1, xp: 0 };
let wiped = false;
export function save() { if (wiped) return; S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private window: play on without saving */ } }
// put another save in this browser's place (used by accounts); the page reloads straight after
export function replaceSave(text) { wiped = true; try { if (text == null) { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } else localStorage.setItem(KEY, text); return true; } catch { wiped = false; return false; } }
export const isWiped = () => wiped;
export function wipe() { wiped = true; try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch { /* nothing to remove */ } }
setInterval(() => { if (S.pets.length) save(); }, 5000);
addEventListener('pagehide', () => { if (S.pets.length) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S.pets.length) save(); });

export const pet = () => S.pets[S.active];
export const petById = id => S.pets.find(p => p.id === id);
export const team = () => S.team.map(petById).filter(Boolean);
export const dyeOf = wear => Object.fromEntries(Object.entries(wear).filter(([, id]) => S.dye[id]).map(([k, id]) => [k, S.dye[id]]));
// ---- perfume ----------------------------------------------------------------------
export const scentOn = p => (p.scent && Date.now() < p.scent.until ? p.scent : null);
export const scentName = n => `${NOTES[n[0]].adj} ${NOTES[n[1]].name} ${NOTES[n[2]].noun}`;
export const scentColor = n => { const h = n.map(k => NOTES[k].color), v = [1, 3, 5].map(i => Math.round((parseInt(h[0].slice(i, i + 2), 16) + parseInt(h[1].slice(i, i + 2), 16) * 2 + parseInt(h[2].slice(i, i + 2), 16)) / 4)); return '#' + v.map(x => x.toString(16).padStart(2, '0')).join(''); };
export const lovedNote = p => { const l = SCENT_LIKES[FOODS[FAVS[p.species][0]].kind] || ['rose']; let h = 7; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return l[h % l.length]; };
export const petDesc = (p = pet()) => { const a = auraStats(p), sc = scentOn(p); return { ...(sc ? { sc: scentColor(sc.n) } : {}), species: p.species, stage: p.stage, breed: p.breed, rad: p.rad, look: { ...p.look }, wear: { ...p.wear }, dye: dyeOf(p.wear), au: [a.n, a.l, a.t].map(v => Math.round(v * 4)) }; };

// ---- tricks and the aura -----------------------------------------------------------
export const trickLevel = (p, k) => Math.min(TRICK_MAX, Math.floor((p.tricks[k] || 0) / TRICK_STEP));
export const knownTricks = p => Object.keys(TRICKS).filter(k => trickLevel(p, k) > 0);
export const trickStatus = p => Math.min(1, Object.keys(TRICKS).reduce((a, k) => a + trickLevel(p, k), 0) / 24);
// what the aura is made of: fur colour, needs, cuddles and tricks (each 0 to 1)
export function auraStats(p = pet()) {
  const n = (p.needs.food + p.needs.bath + p.needs.sleep) / 300, l = p.needs.love / 100, t = trickStatus(p), score = n * 0.4 + l * 0.3 + t * 0.3;
  return { ...furAura(p.look.fur), n, l, t, score, word: AURA_WORDS[Math.min(5, Math.floor(score * 6))], on: p.stage >= 2 };
}

// ---- battles ---------------------------------------------------------------------
// what this pet brings into the Arena, with the weapon and shield that are in use
export const fighter = (p = pet()) => ({ lv: p.stage, tk: Math.min(8, knownTricks(p).length), w: S.arm.w, s: S.arm.s, pw: p.pow4.map(powNo) });
// the powers a pet learned (pows), the lessons it passed for the others (trn), and the ones it takes into a battle (pow4)
export function fixPows(n, p) { n.pows = [...new Set(arr(p.pows))].filter(k => powNo(k) > 0 && !cantLearn(n.species, k)); n.trn = {}; for (const w of POWERS) if (w && !n.pows.includes(w.id)) { const v = Math.floor(num(obj(p.trn)[w.id], 0, 0, lessonsOf(w).length - 1)); if (v) n.trn[w.id] = v; } n.pow4 = (Array.isArray(p.pow4) ? [...new Set(p.pow4)] : n.pows).filter(k => n.pows.includes(k)).slice(0, TAKE); }
export function passLesson(id, p = pet()) { // gives back true when that was the last one
  const w = POWERS[powNo(id)]; if (!w || p.pows.includes(id)) return false; const v = (p.trn[id] || 0) + 1, all = v >= lessonsOf(w).length; if (all) { delete p.trn[id]; p.pows.push(id); if (p.pow4.length < TAKE) p.pow4.push(id); stat('apows'); } else p.trn[id] = v; addXp(all ? 14 : 6); tire(p, { sleep: 4, food: 4 }); save(); return all;
}
export const paidLeft = () => Math.max(0, PAY.wins - (S.arena.day === Math.floor(Date.now() / 86400000) ? S.arena.paid : 0));
// kind: 'ladder' (rung = which challenger), 'copy' (another player's pet, played by the computer) or 'live'. res: 1 won, -1 lost, 2 a draw
export function battlePay(kind, res, rung, quit) {
  const a = S.arena, day = Math.floor(Date.now() / 86400000), p = pet(), was = a.tro; if (a.day !== day) { a.day = day; a.paid = 0; }
  const paid = a.paid < PAY.wins, first = kind === 'ladder' && res === 1 && rung === a.rung; let coins = res === 1 ? (paid ? PAY.win : 0) : paid ? PAY.lose : 0;
  if (first) { a.rung++; coins += LADDER[rung].win; a.tro += 6; } else if (PAY[kind]) a.tro = Math.max(0, a.tro + (res === 1 ? PAY[kind][0] : res === -1 ? PAY[kind][1] : 1));
  if (res === 1) { a.won++; if (paid) a.paid++; } else if (res === -1) a.lost++; if (quit) { save(); return { coins: 0, xp: 0, first: false, tro: a.tro - was }; }
  const xp = paid || first ? (res === 1 ? 14 : 5) : 3; addXp(xp); tire(p, { sleep: 5, food: 4, bath: 3 });
  coins = earn(coins * (first ? 1 : earnBonus()), 'arena'); stat('battles'); if (res === 1) stat('wins'); save(); return { coins, xp, first, tro: a.tro - was };
}

// ---- money ---------------------------------------------------------------------
export function earn(n, why) { n = Math.max(0, Math.round(n)); if (!n) return 0; S.coins += n; emit('coins', n, why); return n; }
export function spend(n) { if (S.coins < n) { emit('poor', n); return false; } S.coins -= n; emit('coins', -n); save(); return true; }
export const cozy = () => HOMES[S.home].cozy + Object.values(S.placed).reduce((a, f) => a + FURN[f].cozy, 0);
export const cozyBonus = () => 1 + cozy() / 300; // a lovely home makes every need pay more
export const evoCount = () => S.pets.filter(p => p.stage >= 7).length;
// rarer, Radiant and Evo pets earn more from everything
export const petBonus = (p = pet()) => 1 + (scentOn(p) ? 0.03 + scentOn(p).q * 0.05 : 0) + gear(p).coin / 100 + RARITY[SPECIES[p.species].rarity].bonus + (p.rad ? 0.1 : 0) + evoCount() * 0.05 + (p.stage >= 2 ? Math.round(auraStats(p).score * 10) / 100 : 0);
// pets out with you add a little to everything you earn
export const teamBonus = () => team().reduce((a, p) => a + 0.02 + RARITY[SPECIES[p.species].rarity].bonus * 0.4 + (p.rad ? 0.04 : 0), 0);
export const earnBonus = () => petBonus() + teamBonus();
export const fitsHome = h => S.pets.length <= h.room;
export const roomLeft = () => HOMES[S.home].room - S.pets.length;

// ---- needs ---------------------------------------------------------------------
// a power can keep a need full for a while (hold: until when, for each need. calm: for all of them)
export const heldFor = k => Math.max(0, Math.max(S.calm, S.hold[k] || 0) - Date.now()) / 1000;
export const tire = (p, o) => { for (const k in o) if (!heldFor(k)) p.needs[k] = Math.max(0, p.needs[k] - o[k]); };
export function fillNeeds(list) { // fills these needs of every pet that is out, and keeps them full
  let coins = 0; for (const k of list) { const a = pet().needs[k]; coins += finishNeed(k, a, 100, 0.4).coins; for (const p of [pet(), ...team()]) p.needs[k] = 100; S.hold[k] = Date.now() + HOLD * 1000; } save(); return coins;
}
export function tickNeeds(dt, ctx) {
  if (!pet() || Date.now() < S.calm) return;
  for (const p of [pet(), ...team()]) for (const k in NEEDS) {
    let d = NEEDS[k].decay * (p === pet() ? 1 : 0.5); if (k === 'love' && scentOn(p)) d *= 0.6;
    d *= drop(p, k, ctx.wx); // the weather, and what the pet is wearing
    if (ctx.busy === k || heldFor(k)) d = 0;
    p.needs[k] = Math.max(0, p.needs[k] - d * dt);
  }
}
// Pays for raising a need from one level to another. Because needs only drop with time, this can't be farmed.
export function finishNeed(k, from, to, mult = 1) {
  const gain = Math.max(0, to - from); if (gain < 0.5) return { coins: 0, xp: 0 };
  const done = from < 60 && to >= 94;
  const coins = earn((gain * NEEDS[k].pay + (done ? 10 : 0)) * cozyBonus() * earnBonus() * mult, k);
  for (const q of team()) q.needs[k] = Math.min(100, q.needs[k] + gain * 0.6); // the rest of the team joins in
  const xp = Math.round(gain * 0.25 + (done ? 4 : 0));
  addXp(xp);
  return { coins, xp, done };
}
export function addXp(n) { const p = pet(); p.xp += n; for (const q of team()) q.xp += n * 0.15; emit('xp', n); }
export const nextStage = () => STAGES[pet().stage] || null;
// what the next level takes: growth and coins, and higher up also tricks and good care
export function evolveList(p = pet()) {
  const n = STAGES[p.stage]; if (!n) return []; const low = Object.keys(NEEDS).reduce((a, k) => (p.needs[k] < p.needs[a] ? k : a), 'food');
  return [{ k: 'xp', name: 'Growth', have: Math.floor(p.xp), need: n.xp }, { k: 'coins', name: 'Coins', have: S.coins, need: n.coins }, ...(n.tricks ? [{ k: 'tricks', name: 'Tricks learned', have: knownTricks(p).length, need: n.tricks }] : []), ...(n.care ? [{ k: 'care', name: 'Every need filled', have: Math.floor(p.needs[low]), need: n.care, low }] : [])];
}
export const canEvolve = () => { const l = evolveList(); return l.length > 0 && l.every(x => x.have >= x.need); };
export function evolve() {
  const n = nextStage(); if (!n || !canEvolve() || !spend(n.coins)) return false;
  const p = pet(); p.xp -= n.xp; p.stage++; S.seen[p.species] = Math.max(S.seen[p.species] || 0, p.stage); shiftFav(p, p.stage >= 7 ? 0.65 : 0.4, p.stage >= 7 ? 'breed' : 'grow');
  if (p.stage >= 7 && p.was7) { const w = p.was7; delete p.was7; Object.assign(p, w, { fresh: false }); if (!w.own) delete p.own; } // it has been Evo before
  else if (p.stage >= 7) { p.breed = rollBreed(p.species); p.skin = rollShade(p.species, p.breed); p.skins = [...new Set(['classic', p.skin])]; p.box = 1; p.look = { ...p.look, ...evoLook(p.species, p.breed), ...skinLook(p.species, p.breed, p.skin) }; const l = S.breeds[p.species] || []; p.fresh = !l.includes(p.breed); S.breeds[p.species] = [...new Set([...l, p.breed])]; }
  stat('evolves'); checkGoals(); save(); return true;
}

// a pet goes down one level (for trouble on VIP Island). An Evo pet keeps its breed and skins for when it is Evo again
export function demote(p = pet()) {
  if (p.stage <= 1) { p.xp = 0; save(); return false; }
  if (p.stage >= 7) { fixSkins(p); p.was7 = { breed: p.breed, skins: [...p.skins], skin: p.skin || '', box: p.box || 0, look: { ...p.look }, ...(p.own ? { own: { ...p.own } } : {}) }; p.breed = ''; p.look = freshLook(p.species); for (const k of ['skins', 'skin', 'box', 'own', 'fresh']) delete p[k]; }
  p.stage--; p.xp = Math.round(STAGES[p.stage].xp * 0.5); save(); return true;
}

// ---- Evo skins -----------------------------------------------------------------
export const fixSkins = p => { if (p.stage >= 7 && !Array.isArray(p.skins)) Object.assign(p, { skins: ['classic'], skin: '', box: 1 }); return p; };
export function wearSkin(p, id) {
  fixSkins(p);
  if (id === 'own' ? !p.own : !p.skins.includes(id)) return false; if (p.skin === '' && id !== 'own') p.own = { ...p.look }; // keep the salon look, to go back to it
  p.look = id === 'own' ? { ...p.own } : { ...p.look, ...skinLook(p.species, p.breed, id) }; if (!p.look.skin) delete p.look.skin; p.skin = id === 'own' ? '' : id; save(); return true;
}
export function gotSkin(p, id) { fixSkins(p); if (!p.skins.includes(id)) p.skins.push(id); stat('skins'); if (isMystery(id)) stat('mystery'); return wearSkin(p, id); }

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

// ---- the team ------------------------------------------------------------------
export const nextSlot = () => (S.slots < TEAM.length ? TEAM[S.slots] : null);
export function buySlot() { const c = nextSlot(); if (c == null || !spend(c)) return false; S.slots++; save(); return true; }
export function setActive(i) {
  const was = pet(), now = S.pets[i]; if (!now || now === was) return; S.active = i;
  if (S.team.includes(now.id)) S.team = S.team.map(id => (id === now.id ? was.id : id)); // swap places
  save();
}
export function joinTeam(id) { if (S.team.includes(id)) S.team = S.team.filter(x => x !== id); else { if (id === pet().id || S.team.length >= S.slots - 1) return false; S.team.push(id); } checkGoals(); save(); return true; }

// ---- trading -------------------------------------------------------------------
// what travels with a traded pet: never its name
export const packPet = p => ({ k: 'pet', species: p.species, stage: p.stage, breed: p.breed || '', rad: p.rad, xp: Math.floor(p.xp), look: { ...p.look }, tricks: { ...p.tricks }, ...(p.stage >= 7 && p.skins ? { skins: p.skins.slice(0, 40) } : {}), ...(p.pows.length ? { pows: [...p.pows] } : {}) });
export function takePet(id) {
  const i = S.pets.findIndex(p => p.id === id); if (i < 0 || S.pets.length < 2) return null; const [p] = S.pets.splice(i, 1); S.team = S.team.filter(x => x !== id);
  if (i < S.active) S.active--; else if (i === S.active) S.active = 0; const a = pet(); S.team = S.team.filter(x => x !== a.id); save(); return p;
}
export function unpackPet(g, name) {
  const c = cleanPet({ ...g, wear: {} }), p = newPet(c.species, name, c.rad); Object.assign(p, { stage: c.stage, breed: c.breed, look: c.look, xp: num(g.xp, 0, 0, 1e5) }); if (p.stage >= 7) { p.skins = [...new Set(['classic', ...arr(g.skins), ...(c.look.skin ? [c.look.skin] : [])])].filter(k => okSkin(p.species, p.breed, k)); const at = p.skins.find(k => { const l = skinLook(p.species, p.breed, k); return l.fur === c.look.fur && l.accent === c.look.accent && (l.skin || '') === (c.look.skin || ''); }); p.skin = at || ''; p.box = 0; } for (const k in TRICKS) { const v = Math.floor(num(obj(g.tricks)[k], 0, 0, TRICK_MAX * TRICK_STEP)); if (v) p.tricks[k] = v; }
  fixPows(p, { pows: g.pows }); S.pets.push(p); S.seen[p.species] = Math.max(S.seen[p.species] || 0, p.stage); if (p.breed) S.breeds[p.species] = [...new Set([...(S.breeds[p.species] || []), p.breed])]; checkGoals(); save(); return p;
}

// ---- jobs ----------------------------------------------------------------------
export const rankUp = lv => lv * 34;
export function jobPay(job, points, coins) {
  const j = S.jobs[job], k = (1 + (j.lv - 1) * 0.12) * earnBonus() * more(pet(), 'job') * (Date.now() < S.boost ? 1.25 : 1), pay = earn(coins * k, 'job'), xp = Math.round(Math.min(34, 3 + points * 0.9)); addXp(xp); const before = j.lv;
  j.xp += points; while (j.lv < 10 && j.xp >= rankUp(j.lv)) { j.xp -= rankUp(j.lv); j.lv++; }
  tire(pet(), { sleep: 8, food: 6, bath: 4 });
  stat('jobs'); stat(JOBS[job].stat); save(); return { coins: pay, xp, up: j.lv > before ? j.lv : 0 };
}

// ---- goals ---------------------------------------------------------------------
export function stat(k, n = 1) { S.stats[k] = (S.stats[k] || 0) + n; checkGoals(); }
export function goalValue(s) {
  if (s === 'stage') return Math.max(0, ...S.pets.map(p => p.stage));
  if (s === 'home') { const best = Math.max(...HOMES.filter(h => S.homes.includes(h.id)).map(h => h.room)); return HOMES.slice(0, 10).reduce((a, h, i) => (h.room <= best ? i : a), 0); } // a home as big as one of the first ten counts as that one
  if (s === 'furn') return S.furn.length - 2;
  if (s === 'wears') return S.wear.length;
  if (s === 'pets') return S.pets.length;
  if (s === 'kinds') return Object.keys(S.seen).length;
  if (s === 'evos') return evoCount();
  if (s === 'team') return 1 + S.team.length;
  if (s === 'breeds') return Object.values(S.breeds).reduce((a, l) => a + l.length, 0);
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

// ---- tricks ----------------------------------------------------------------------
export function trickPay(k, points, hits) {
  const p = pet(), was = trickLevel(p, k); p.tricks[k] = Math.min(TRICK_MAX * TRICK_STEP, (p.tricks[k] || 0) + points); const up = trickLevel(p, k);
  const coins = earn((4 + hits * 2.5) * earnBonus() * more(p, 'trick'), 'trick'), xp = 4 + Math.round(points * 1.2); addXp(xp); tire(p, { sleep: 5, food: 4 }); stat('lessons'); save(); return { coins, xp, lv: up, first: was === 0 && up > 0, up: up > was };
}

// ---- school --------------------------------------------------------------------
export function classPay(skill, score) {
  const sk = S.skills[skill];
  let m = 1 + (sk.lv - 1) * 0.1; m *= more(pet(), 'school'); if (Date.now() < S.boost) m *= 2;
  const coins = earn(Math.min(120, score) * m * earnBonus(), 'class'), xp = Math.round(Math.min(30, 4 + score * 0.3));
  addXp(xp); const before = sk.lv;
  sk.xp += score; while (sk.lv < 10 && sk.xp >= sk.lv * 45) { sk.xp -= sk.lv * 45; sk.lv++; }
  tire(pet(), { sleep: 7, food: 5, bath: 4 });
  stat('classes'); save();
  return { coins, xp, up: sk.lv > before ? sk.lv : 0 };
}
