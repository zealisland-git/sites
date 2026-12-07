// Trading: daily swaps with townsfolk (always there), and your own offers, which townsfolk see as well as other players (through /api/evopets/).
import { S, pet, save, earn, stat, packPet, takePet, unpackPet, checkGoals, okItem } from './state.js';
import { inShop, SPECIES, WEAR, FOODS, FURN, FAVS, RARITY, TRADERS, MAX_ITEMS, TALK, PET_NAMES, FOLK } from './data.js';
import { app } from './app.js';
import { call, net, nick } from './net.js';
import { rng } from './build.js';
import { XMAS } from './winter.js';

const TIERS = Object.keys(RARITY), tier = sp => TIERS.indexOf(SPECIES[sp].rarity), today = () => Math.floor(Date.now() / 86400000);
const pickOf = (R, a) => a[Math.floor(R() * a.length)];
export const rname = () => { const free = PET_NAMES.filter(n => !S.pets.some(p => p.name === n)), l = free.length ? free : PET_NAMES; return l[Math.floor(Math.random() * l.length)]; };

// ---- townsfolk ------------------------------------------------------------------------
export function npcOffers() {
  if (S.npc.day !== today() || !S.npc.list) { S.npc = { day: today(), n: 0, done: [], list: make(0) }; save(); }
  S.npc.list.forEach((o, i) => { if (!S.npc.done.includes(i) && setLevel(o)) save(); }); return S.npc.list;
}
// A townsperson's pet has a level of its own, never the same as the one you would give for it. (Offers from before levels get one here.)
function setLevel(o) {
  const g = o.give; if (g.k !== 'pet' || o.want.k !== 'pet') return false; const mine = new Set(fits(o.want).map(p => p.stage)), st = g.stage >= 1 && g.stage <= 6 ? g.stage : Math.min(6, 2 + SPECIES[g.species].name.length % 3); if (g.stage === st && !mine.has(st)) return false;
  g.stage = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map(d => st + d).find(n => n >= 1 && n <= 6 && !mine.has(n)) || st; return true;
}
function make(n) {
  const R = rng(S.seed + today() * 31 + n * 977), who = [...TRADERS].sort(() => R() - 0.5), kinds = Object.keys(SPECIES), mine = [...new Set(S.pets.map(p => p.species))], out = [];
  const swap = (want, up) => { const t = Math.min(TIERS.length - 1, tier(want) + up), l = kinds.filter(k => k !== want && tier(k) === t); return pickOf(R, l); };
  // two pet swaps (one for an animal you have), one outfit swap, and one for food
  const a = mine.length > 1 ? pickOf(R, mine) : pickOf(R, kinds.filter(k => tier(k) < 2)), b = pickOf(R, kinds.filter(k => k !== a && tier(k) <= 3));
  // a level above yours for an animal just as common, or a level below yours for a rarer one
  const top = Math.max(0, ...S.pets.filter(p => p.species === a).map(p => p.stage)), q = R(), st = top ? Math.max(1, Math.min(6, top + (q < 0.45 ? 1 : q < 0.6 ? 2 : q < 0.85 ? -1 : -2))) : 1 + Math.floor(q * 4), ask = (s, n) => ({ k: 'pet', species: s, ...(n > 1 ? { lv: n } : {}) }); const sa = st !== top ? st : top > 1 ? top - 1 : 2;
  out.push({ who: who[0][0], face: who[0][1], want: ask(a, top ? Math.min(top, 6) : Math.max(1, sa - 1)), give: { k: 'pet', species: swap(a, sa < top ? 1 : 0), stage: sa } });
  const sb = 1 + Math.floor(R() * 4);
  out.push(R() < 0.5 ? { who: who[1][0], face: who[1][1], want: { k: 'pet', species: b }, give: { k: 'coins', n: [80, 160, 300, 600, 1200][tier(b)], per: 1 } } : { who: who[1][0], face: who[1][1], want: ask(b, Math.max(1, sb - 1)), give: { k: 'pet', species: swap(b, 0), stage: sb } });
  const ws = Object.keys(WEAR).filter(k => inShop(WEAR[k])), have = S.wear.filter(k => !WEAR[k].prize && !WEAR[k].vip), w1 = have.length ? pickOf(R, have) : pickOf(R, ws.filter(k => WEAR[k].price < 80)), better = ws.filter(k => k !== w1 && !have.includes(k) && WEAR[k].price >= WEAR[w1].price * 0.8 && WEAR[k].price <= WEAR[w1].price * 2.2), wint = better.filter(k => XMAS && WEAR[k].win); // in the holidays they like to swap winter things
  out.push({ who: who[2][0], face: who[2][1], want: { k: 'wear', id: w1 }, give: better.length ? { k: 'wear', id: pickOf(R, wint.length && R() < 0.6 ? wint : better) } : { k: 'coins', n: 100 } });
  const f = pickOf(R, Object.keys(FOODS).filter(k => k !== 'slice' && inShop(FOODS[k]))), nn = 2 + Math.floor(R() * 3); out.push({ who: who[3][0], face: who[3][1], want: { k: 'food', id: f, n: nn }, give: { k: 'coins', n: FOODS[f].price * nn * 2 > 75 ? 100 : 50 } });
  return out;
}
export function rerollNpc() { S.npc.n++; S.npc.done = []; S.npc.list = make(S.npc.n); save(); }
// which of my things would fit a request
export function fits(want) {
  if (want.k === 'pet') return S.pets.length > 1 ? S.pets.filter(p => p.species === want.species && p.stage >= (want.lv || 1)) : [];
  if (want.k === 'wear') return S.wear.includes(want.id) ? [want.id] : [];
  if (want.k === 'furn') return S.furn.includes(want.id) && FURN[want.id].price ? [want.id] : [];
  if (want.k === 'food') return (S.pantry[want.id] || 0) >= want.n ? [want.id] : [];
  return S.coins >= want.n ? [want.n] : [];
}
// is there enough of everything for a whole list? (two lions need two lions, and one pet has to stay)
export function fitsAll(list) {
  const kinds = {}; let pets = 0; for (const w of list) { if (w.k === 'pet') { pets++; (kinds[w.species] = kinds[w.species] || []).push(w.lv || 1); } else if (!fits(w).length) return false; }
  return pets < S.pets.length && Object.entries(kinds).every(([k, n]) => { const have = S.pets.filter(p => p.species === k).map(p => p.stage).sort((a, b) => b - a); return n.sort((a, b) => b - a).every((lv, i) => have[i] >= lv); });
}
// take things out of the save, all or nothing; giveBack() puts them back. Each: { k, id, n } (id is the pet's id for pets)
function takeAll(list) {
  const pets = list.filter(x => x.k === 'pet').map(x => x.id), coins = list.filter(x => x.k === 'coins').reduce((a, x) => a + x.n, 0);
  if (new Set(pets).size !== pets.length || pets.some(id => !S.pets.some(p => p.id === id)) || pets.length >= S.pets.length || coins > S.coins) return null;
  for (const x of list) if (x.k !== 'pet' && x.k !== 'coins' && !fits(x).length) return null;
  const out = []; for (const x of list) {
    if (x.k === 'pet') out.push({ k: 'pet', pet: takePet(x.id) });
    else if (x.k === 'wear') { S.wear = S.wear.filter(y => y !== x.id); for (const p of S.pets) for (const s in p.wear) if (p.wear[s] === x.id) delete p.wear[s]; out.push({ k: 'wear', id: x.id }); }
    else if (x.k === 'furn') { S.furn = S.furn.filter(y => y !== x.id); for (const s in S.placed) if (S.placed[s] === x.id) { if (s === 'bed') S.placed[s] = 'mat'; else if (s === 'tub') S.placed[s] = 'bucket'; else delete S.placed[s]; } out.push({ k: 'furn', id: x.id }); }
    else if (x.k === 'food') { S.pantry[x.id] -= x.n; if (!S.pantry[x.id]) delete S.pantry[x.id]; out.push({ k: 'food', id: x.id, n: x.n }); }
    else { S.coins -= x.n; out.push({ k: 'coins', n: x.n }); }
  }
  save(); return out;
}
function giveBack(items) { for (const it of items) { if (it.k === 'pet') S.pets.push(it.pet); else receive(it, true); } save(); }
const dup = (n, price) => { earn(Math.round(price / 2), 'trade'); return { text: `You already have a ${n.toLowerCase()}, so you got coins for it.` }; };
// put something new into the save; returns a short description and the pet, if it was one
export function receive(it, quiet) {
  if (it.k === 'pet') { const p = unpackPet(it, rname()); return { text: `${p.name} the ${SPECIES[p.species].name.toLowerCase()} joined your family!`, pet: p }; }
  if (it.k === 'wear' && WEAR[it.id]) { if (S.wear.includes(it.id)) return dup(WEAR[it.id].name, WEAR[it.id].price); S.wear.push(it.id); save(); return { text: `You got the ${WEAR[it.id].name.toLowerCase()}!` }; }
  if (it.k === 'furn' && FURN[it.id]) { if (S.furn.includes(it.id)) return dup(FURN[it.id].name, FURN[it.id].price); S.furn.push(it.id); save(); return { text: `You got the ${FURN[it.id].name.toLowerCase()}!` }; }
  if (it.k === 'food' && FOODS[it.id]) { S.pantry[it.id] = Math.min(999, (S.pantry[it.id] || 0) + it.n); return { text: `You got ${it.n} × ${FOODS[it.id].name.toLowerCase()}.` }; }
  if (it.k === 'coins') { if (quiet) S.coins += it.n; else earn(it.n, 'trade'); return { text: `You got ${it.n.toLocaleString('en')} coins!` }; }
  return { text: '' };
}
function receiveAll(list) { const r = list.filter(okWire).map(x => receive(x)), pets = r.map(x => x.pet).filter(Boolean); save(); return { text: r.length > 2 ? `You got ${r.length} things!` : r.map(x => x.text).join(' '), pet: pets.length === 1 && r.length === 1 ? pets[0] : null, pets, n: r.length }; }
export function doNpc(i, choice) {
  const o = npcOffers()[i]; if (!o || S.npc.done.includes(i)) return null; const st = o.want.k === 'pet' ? S.pets.find(p => p.id === choice) : null, rad = st ? st.rad : false; if (o.want.k === 'pet' && (!st || st.species !== o.want.species || st.stage < (o.want.lv || 1))) return null;
  if (!takeAll([o.want.k === 'pet' ? { k: 'pet', id: choice } : o.want])) return null; S.npc.done.push(i); const r = receive(o.give.k === 'pet' ? { k: 'pet', species: o.give.species, stage: o.give.stage || 1, rad } : o.give.per ? { k: 'coins', n: o.give.n * (st ? st.stage : 1) } : o.give); stat('trades'); checkGoals(); save(); return r;
}

// ---- players -----------------------------------------------------------------------------
export const market = { open: [], mine: [], ok: true, loaded: false };
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
// one thing travels as itself, several travel as a set
export const listOf = v => (v && v.k === 'set' ? v.l : [v]);
const okWire = v => !!v && okItem(v) && (v.k !== 'food' || Number.isInteger(v.n)), okList = v => { const l = listOf(v); return Array.isArray(l) && l.length > 0 && l.length <= MAX_ITEMS && l.every(okWire); };
const wrap = l => (l.length === 1 ? l[0] : { k: 'set', l }), pack = items => wrap(items.map(it => (it.k === 'pet' ? packPet(it.pet) : it)));
const onlyCoins = l => l.every(x => x.k === 'coins');
export async function syncTrades() {
  if (!S.online.joined) return []; const news = [];
  const r = await call('trades', { held: S.held.filter(h => h.kind === 'take').map(h => h.id) }); market.ok = true; market.loaded = true; const talk = l => (Array.isArray(l) ? l : []).filter(k => TALK[k.say]).map(k => ({ name: nick(k.a, k.b), say: TALK[k.say] }));
  market.open = r.open.filter(t => okList(t.give) && okList(t.want)).map(t => ({ ...t, give: listOf(t.give), want: listOf(t.want), name: nick(t.a, t.b), talk: talk(t.talk) })); market.mine = r.mine.map(m => ({ ...m, talk: talk(m.talk), ideas: (m.ideas || []).filter(i => okList(i.give)).map(i => ({ id: i.id, name: nick(i.a, i.b), give: listOf(i.give) })) }));
  const done = [], doneIdeas = [], paid = S.online.settled, pay = (id, f) => { if (paid.includes(id)) return; paid.push(id); S.online.settled = paid.slice(-80); f(); };
  for (const h of [...S.held]) {
    if (h.local) continue; const drop = () => { S.held = S.held.filter(x => x !== h); }, old = Date.now() - h.t;
    if (h.kind === 'offer') {
      const m = market.mine.find(x => x.id === h.id);
      if (m && m.state === 'taken') { pay(h.id, () => { const q = receiveAll(m.got ? listOf(m.got) : []); news.push(`Trade done! ${q.text}`); stat('trades'); }); drop(); done.push(h.id); }
      else if (m && m.state === 'void') { pay(h.id, () => { giveBack(h.items); news.push('Your offer ran out, so you have it back.'); }); drop(); done.push(h.id); }
      else if (!m && old > 60000) { pay(h.id, () => giveBack(h.items)); drop(); }
      else if (m) { const n = m.ideas.length + m.talk.length; if (n > (h.said || 0)) { const last = m.ideas[m.ideas.length - 1]; news.push(m.ideas.length > (h.nIdeas || 0) && last ? `${last.name} has another idea for your trade. Look in My offers.` : m.talk[0] ? `${m.talk[0].name} about your trade: “${m.talk[0].say}”` : ''); } h.said = n; h.nIdeas = m.ideas.length; }
    } else if (h.kind === 'idea') {
      const i = (r.ideas || []).find(x => x.id === h.id);
      if (i && i.state === 'yes') { pay('i' + h.id, () => { const q = receiveAll(i.got ? listOf(i.got) : []); news.push(`They said yes to your idea! ${q.text}`); stat('trades'); }); drop(); doneIdeas.push(h.id); }
      else if (i && i.state !== 'open') { pay('i' + h.id, () => { giveBack(h.items); news.push(i.state === 'no' ? 'They said no to your idea. You have your things back.' : 'That offer is gone. You have your things back.'); }); drop(); doneIdeas.push(h.id); }
      else if (!i && old > 60000) { pay('i' + h.id, () => giveBack(h.items)); drop(); }
    } else { const t = r.took.find(x => x.id === h.id); if (t) { pay('t' + h.id, () => { const q = receiveAll(listOf(t.give)); news.push(`Trade done! ${q.text}`); stat('trades'); }); drop(); } else if (old > 30000) { giveBack(h.items); drop(); } }
  }
  // anything finished that this save no longer remembers is only tidied up
  for (const m of r.mine) if (m.state !== 'open' && !S.held.some(h => h.id === m.id) && !done.includes(m.id)) done.push(m.id);
  for (const i of r.ideas || []) if (i.state !== 'open' && !S.held.some(h => h.id === i.id) && !doneIdeas.includes(i.id)) doneIdeas.push(i.id);
  save(); if (done.length || doneIdeas.length) call('settle', { ids: done, ideas: doneIdeas }).catch(() => {}); return news.filter(Boolean);
}
const GONE = 'You don’t have that any more.', undo = (h, e) => { if (e.status) { S.held = S.held.filter(x => x !== h); giveBack(h.items); } };
// give: a list of things (see takeAll), want: a list of requests
// who: 'all' (players and townsfolk), 'players', 'folk', or one player's or townsperson's id
export async function postOffer(give, want, who) {
  if (!give.length || !want.length || give.length > MAX_ITEMS || want.length > MAX_ITEMS || (onlyCoins(give) && onlyCoins(want))) throw new Error('That is not a trade yet.');
  const items = takeAll(give); if (!items) throw new Error(GONE); const folk = who === 'folk' || FOLK.some(f => f.id === who), to = folk || who === 'all' || who === 'players' || !who ? '' : who, local = folk || (!S.online.joined && who !== 'players' && !to);
  const h = { id: newId(), kind: 'offer', items, want, to, who: who || 'all', t: Date.now(), seen: {}, ...(local ? { local: true } : {}) }; S.held.push(h); save();
  if (!local) try { await call('offer', { id: h.id, give: pack(items), want: wrap(want), to: h.to }); } catch (e) { undo(h, e); throw e; }
  return folkSee(h) ? app.town.gather('trade', 2) : [];
}
export async function takeOffer(t, give) {
  const items = takeAll(give); if (!items) throw new Error('You don’t have what they asked for.');
  const h = { id: t.id, kind: 'take', items, want: [], t: Date.now() }; S.held.push(h); save();
  try { const r = await call('accept', { id: t.id, give: pack(items) }); S.held = S.held.filter(x => x !== h); const q = receiveAll(listOf(r.give)); S.online.settled = [...S.online.settled, 't' + t.id].slice(-80); market.open = market.open.filter(x => x.id !== t.id); stat('trades'); save(); return q; } catch (e) { undo(h, e); throw e; }
}
// offer something else for another player's offer; it waits until they answer
export async function postIdea(t, give) {
  if (!give.length || give.length > MAX_ITEMS || (onlyCoins(give) && onlyCoins(t.give))) throw new Error('That is not a trade yet.'); const items = takeAll(give); if (!items) throw new Error(GONE);
  const h = { id: newId(), kind: 'idea', trade: t.id, name: t.name, items, want: t.give.map(x => ({ ...x })), t: Date.now() }; S.held.push(h); save();
  try { await call('idea', { id: h.id, trade: t.id, give: pack(items) }); } catch (e) { undo(h, e); throw e; } call('talk', { trade: t.id, say: 9 }).catch(() => {});
}
export async function dropIdea(id) { const h = S.held.find(x => x.id === id); if (!h) return; await call('unidea', { id }); S.held = S.held.filter(x => x !== h); giveBack(h.items); }
export async function answerIdea(id, yes) { await call('answer', { id, yes }); for (const m of market.mine) m.ideas = m.ideas.filter(i => i.id !== id); return syncTrades(); }
export async function comment(t, say) { await call('talk', { trade: t.id, say }); t.talk = [{ name: nick(S.online.a, S.online.b), say: TALK[say] }, ...t.talk.filter(k => k.name !== nick(S.online.a, S.online.b))].slice(0, 5); }
export async function cancelOffer(id) { const h = S.held.find(x => x.id === id); if (!h || !h.local) await call('cancel', { id }); if (h) { S.held = S.held.filter(x => x !== h); giveBack(h.items); } market.mine = market.mine.filter(m => m.id !== id); save(); }
// before leaving the square, bring everything home
export async function cancelAll() { await syncTrades(); for (const h of S.held.filter(x => x.kind === 'offer' && !x.local)) await cancelOffer(h.id); for (const h of S.held.filter(x => x.kind === 'idea')) await dropIdea(h.id); }
setInterval(() => { if (!document.hidden && S.online.joined && S.held.some(h => !h.local)) syncTrades().then(n => { if (n.length && market.tell) market.tell(n); market.looked && market.looked(); }).catch(() => {}); }, 30000);

// ---- townsfolk look at your offers ---------------------------------------------------------------
// What things are worth to them. They want a fair swap, and each one likes some things more than others.
const BASE = [120, 260, 650, 1500, 4200], MUL = [1, 1.3, 1.7, 2.3, 3.2, 4.4, 7];
export function worth(it, asking) {
  if (it.k === 'coins') return it.n; if (it.k === 'wear') return WEAR[it.id] ? WEAR[it.id].price * (asking ? 1.05 : 0.75) : 0; if (it.k === 'furn') return FURN[it.id] ? FURN[it.id].price * (asking ? 1.05 : 0.75) : 0; if (it.k === 'food') return FOODS[it.id].price * it.n;
  const p = it.pet || it; return BASE[tier(p.species)] * (asking ? 1.3 * MUL[(p.lv || 1) - 1] : MUL[(p.stage || 1) - 1] * (p.rad ? 1.6 : 1)) + (asking ? 0 : Object.values(p.tricks || {}).reduce((a, v) => a + v, 0) * 2);
}
const sum = (l, asking) => l.reduce((a, x) => a + worth(x, asking), 0);
const folkSee = h => h.kind === 'offer' && (h.who === 'all' || h.who === 'folk' || !h.who && !h.to || FOLK.some(f => f.id === h.who));
const roll = (a, b) => { let h = 2166136261; for (const c of a + b) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
const WATER = ['fish', 'shrimp', 'krill', 'salmon', 'lily', 'seaweed'];
function fancies(f, it) { const sp = it.k === 'pet' ? (it.pet || it).species : null; return f.likes.some(l => (l === 'wear' ? it.k === 'wear' : l === 'coins' ? it.k === 'coins' : l === 'rare' ? sp && tier(sp) >= 3 : l === 'common' ? sp && tier(sp) <= 1 : l === 'water' ? sp && FAVS[sp].some(k => WATER.includes(k)) : l === 'leaf' ? sp && FAVS[sp].every(k => ['veg', 'fruit', 'crunchy'].includes(FOODS[k].kind)) : false)); }
// when each one gets round to looking (the one you asked looks first)
const lookAt = (h, f) => h.t + (h.who === f.id ? 5000 + roll(h.id, f.id) * 7000 : 12000 + roll(h.id, f.id) * 200000);
function think(h, f) {
  const v = sum(h.items), w = sum(h.want, true), like = 0.86 + roll(f.id, h.id) * 0.24 + (h.items.some(x => fancies(f, x)) ? 0.2 : 0) + (h.who === f.id ? 0.05 : 0), r = v * like / Math.max(1, w);
  if (h.want.some(x => x.k === 'pet' && x.lv >= 7)) return { r: 'no', why: 'I don’t have an Evo to trade.' };
  if (r >= 1) return { r: 'yes' }; if (r < 0.3) return { r: 'no', why: roll(h.id + 'x', f.id) < 0.5 ? 'That asks for too much.' : 'Not for me, sorry.' };
  // something else they would give for it
  const n = Math.floor(v * 0.93 * Math.min(1, like) / 25) * 25; if (!onlyCoins(h.items) && n && roll(f.id + 'c', h.id) < 0.6) return { r: 'counter', give: { k: 'coins', n } };
  const l = Object.keys(SPECIES).filter(k => worth({ k: 'pet', species: k }, true) <= v * like && worth({ k: 'pet', species: k }, true) > v * 0.4 && !h.items.some(x => x.k === 'pet' && x.pet.species === k)); if (l.length && roll(f.id + 'p', h.id) < 0.7) { const sp = l[Math.floor(roll(h.id + 'p', f.id) * l.length)]; return { r: 'counter', give: { k: 'pet', species: sp, stage: levelFor(h, [{ k: 'pet', species: sp }], 1) } }; }
  return { r: 'no', why: 'Close! I would want a bit more for that.' };
}
// the level of a pet from the townsfolk: the more you gave the higher, at least what you asked for, and not the level of a pet you gave
function levelFor(h, list, low) {
  const spare = sum(h.items) / Math.max(1, sum(list, true) / 1.3), gave = new Set(h.items.filter(x => x.k === 'pet').map(x => x.pet.stage)); let st = low; while (st < 6 && 1.15 * MUL[st] / MUL[low - 1] <= spare) st++;
  if (gave.has(st)) st = [-1, 1, -2, 2, -3, 3, -4, 4].map(d => st + d).find(n => n >= low && n <= 6 && !gave.has(n)) || st; return st;
}
function deliver(h, list) { return receiveAll(list.map(it => (it.k === 'pet' ? { k: 'pet', species: it.species, stage: it.stage || levelFor(h, list, Math.min(6, it.lv || 1)) } : it))); }
async function folkTake(h, f, it) {
  if (!h.local) { try { await call('cancel', { id: h.id }); } catch (e) { if (e.status === 409) { const n = await syncTrades().catch(() => []); if (n.length && market.tell) market.tell(n); return null; } throw e; } }
  if (!S.held.includes(h)) return null; S.held = S.held.filter(x => x !== h); market.mine = market.mine.filter(m => m.id !== h.id); const r = deliver(h, it); stat('trades'); checkGoals(); save(); return r;
}
export async function takeCounter(id) { const h = S.held.find(x => x.id === id), c = h && h.counter, f = c && FOLK.find(x => x.id === c.f); if (!f) return null; return folkTake(h, f, [c.give]); }
export function refuseCounter(id) { const h = S.held.find(x => x.id === id); if (h && h.counter) { h.seen[h.counter.f] = { r: 'no', why: 'Maybe another time.' }; delete h.counter; save(); } }
let looking = false;
export async function townLooks() {
  if (looking || !S.pets.length) return; looking = true; let changed = false;
  try {
    for (const h of [...S.held]) {
      if (h.local && Date.now() - h.t > 7 * 86400000) { S.held = S.held.filter(x => x !== h); giveBack(h.items); market.tell && market.tell(['Your offer ran out, so you have it back.']); continue; }
      if (!folkSee(h)) continue; h.seen = h.seen || {};
      for (const f of FOLK) {
        if (h.seen[f.id] || Date.now() < lookAt(h, f) || (h.who !== 'all' && h.who !== 'folk' && h.who && h.who !== f.id)) continue; const a = think(h, f); changed = true;
        if (a.r === 'yes') { let r; try { r = await folkTake(h, f, h.want); } catch { break; } h.seen[f.id] = { r: 'yes' }; if (r && market.tell) market.tell([`${f.name} took your trade! ${r.text}`]); break; }
        h.seen[f.id] = { r: a.r, why: a.why || '' }; if (a.r === 'counter') { if (!h.counter) { h.counter = { f: f.id, give: a.give }; if (market.tell) market.tell([`${f.name} has another idea for your trade. Look in My offers.`]); } else h.seen[f.id] = { r: 'no', why: 'I would like that too!' }; }
      }
    }
    if (changed) { save(); market.looked && market.looked(); }
  } finally { looking = false; }
}
setInterval(() => { if (!document.hidden) townLooks().catch(() => {}); }, 3000);
