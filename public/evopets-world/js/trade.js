// Trading: daily swaps with townsfolk (always there), and your own offers, which townsfolk see as well as other players (through /api/evopets/).
import { S, pet, save, earn, stat, packPet, takePet, unpackPet, checkGoals, cleanNpc } from './state.js';
import { SPECIES, WEAR, FOODS, FAVS, RARITY, TRADERS, TRADE_COINS, PET_NAMES, FOLK } from './data.js';
import { app } from './app.js';
import { call, net, nick } from './net.js';
import { rng } from './build.js';

const TIERS = Object.keys(RARITY), tier = sp => TIERS.indexOf(SPECIES[sp].rarity), today = () => Math.floor(Date.now() / 86400000);
const pickOf = (R, a) => a[Math.floor(R() * a.length)];
export const rname = () => { const free = PET_NAMES.filter(n => !S.pets.some(p => p.name === n)), l = free.length ? free : PET_NAMES; return l[Math.floor(Math.random() * l.length)]; };

// ---- townsfolk ------------------------------------------------------------------------
export function npcOffers() {
  if (S.npc.day !== today() || !S.npc.list) { S.npc = { day: today(), n: 0, done: [], list: make(0) }; save(); }
  return S.npc.list;
}
function make(n) {
  const R = rng(S.seed + today() * 31 + n * 977), who = [...TRADERS].sort(() => R() - 0.5), kinds = Object.keys(SPECIES), mine = [...new Set(S.pets.map(p => p.species))], out = [];
  const swap = (want, up) => { const t = Math.min(TIERS.length - 1, tier(want) + up), l = kinds.filter(k => k !== want && tier(k) === t); return pickOf(R, l); };
  // two pet swaps (one for an animal you have), one outfit swap, and one for food
  const a = mine.length > 1 ? pickOf(R, mine) : pickOf(R, kinds.filter(k => tier(k) < 2)), b = pickOf(R, kinds.filter(k => k !== a && tier(k) <= 3));
  out.push({ who: who[0][0], face: who[0][1], want: { k: 'pet', species: a }, give: { k: 'pet', species: swap(a, R() < 0.4 ? 1 : 0) } });
  out.push({ who: who[1][0], face: who[1][1], want: { k: 'pet', species: b }, give: R() < 0.5 ? { k: 'coins', n: [80, 160, 300, 600, 1200][tier(b)], per: 1 } : { k: 'pet', species: swap(b, 0) } });
  const ws = Object.keys(WEAR), have = S.wear, w1 = have.length ? pickOf(R, have) : pickOf(R, ws.filter(k => WEAR[k].price < 80)), better = ws.filter(k => k !== w1 && !have.includes(k) && WEAR[k].price >= WEAR[w1].price * 0.8 && WEAR[k].price <= WEAR[w1].price * 2.2);
  out.push({ who: who[2][0], face: who[2][1], want: { k: 'wear', id: w1 }, give: better.length ? { k: 'wear', id: pickOf(R, better) } : { k: 'coins', n: 100 } });
  const f = pickOf(R, Object.keys(FOODS).filter(k => k !== 'slice')), nn = 2 + Math.floor(R() * 3); out.push({ who: who[3][0], face: who[3][1], want: { k: 'food', id: f, n: nn }, give: { k: 'coins', n: FOODS[f].price * nn * 2 > 75 ? 100 : 50 } });
  return out;
}
export function rerollNpc() { S.npc.n++; S.npc.done = []; S.npc.list = make(S.npc.n); save(); }
// which of my things would fit a request
export function fits(want) {
  if (want.k === 'pet') return S.pets.length > 1 ? S.pets.filter(p => p.species === want.species) : [];
  if (want.k === 'wear') return S.wear.includes(want.id) ? [want.id] : [];
  if (want.k === 'food') return (S.pantry[want.id] || 0) >= want.n ? [want.id] : [];
  return S.coins >= want.n ? [want.n] : [];
}
// take something out of the save; hand() puts it back
function take(want, choice) {
  if (want.k === 'pet') { const p = takePet(choice); return p ? { k: 'pet', pet: p } : null; }
  if (want.k === 'wear') { if (!S.wear.includes(want.id)) return null; S.wear = S.wear.filter(x => x !== want.id); for (const p of S.pets) for (const s in p.wear) if (p.wear[s] === want.id) delete p.wear[s]; save(); return { k: 'wear', id: want.id }; }
  if (want.k === 'food') { if ((S.pantry[want.id] || 0) < want.n) return null; S.pantry[want.id] -= want.n; if (!S.pantry[want.id]) delete S.pantry[want.id]; save(); return { ...want }; }
  if (S.coins < want.n) return null; S.coins -= want.n; save(); return { k: 'coins', n: want.n };
}
function hand(it) { if (it.k === 'pet') S.pets.push(it.pet); else receive(it, true); save(); }
// put something new into the save; returns a short description and the pet, if it was one
export function receive(it, quiet) {
  if (it.k === 'pet') { const p = unpackPet(it, rname()); return { text: `${p.name} the ${SPECIES[p.species].name.toLowerCase()} joined your family!`, pet: p }; }
  if (it.k === 'wear' && WEAR[it.id]) { if (S.wear.includes(it.id)) { earn(Math.round(WEAR[it.id].price / 2), 'trade'); return { text: `You already have a ${WEAR[it.id].name.toLowerCase()}, so you got coins for it.` }; } S.wear.push(it.id); save(); return { text: `You got the ${WEAR[it.id].name.toLowerCase()}!` }; }
  if (it.k === 'food') { S.pantry[it.id] = (S.pantry[it.id] || 0) + it.n; return { text: '' }; }
  if (it.k === 'coins') { if (quiet) S.coins += it.n; else earn(it.n, 'trade'); return { text: `You got ${it.n} coins!` }; }
  return { text: '' };
}
export function doNpc(i, choice) {
  const o = npcOffers()[i]; if (!o || S.npc.done.includes(i)) return null; const st = o.want.k === 'pet' ? S.pets.find(p => p.id === choice) : null, gaveStage = st ? Math.min(6, st.stage) : 1, rad = st ? st.rad : false;
  if (!take(o.want, choice)) return null; S.npc.done.push(i); const r = receive(o.give.k === 'pet' ? { k: 'pet', species: o.give.species, stage: gaveStage, rad } : o.give.per ? { k: 'coins', n: o.give.n * (st ? st.stage : 1) } : o.give); stat('trades'); checkGoals(); save(); return r;
}

// ---- players -----------------------------------------------------------------------------
export const market = { open: [], mine: [], ok: true, loaded: false };
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
const pack = it => (it.k === 'pet' ? packPet(it.pet) : it);
export async function syncTrades() {
  if (!S.online.joined) return []; const news = [];
  const r = await call('trades', { held: S.held.filter(h => h.kind === 'take').map(h => h.id) }); market.ok = true; market.loaded = true;
  market.open = r.open.filter(t => cleanNpc(t) && TRADE_OK(t)).map(t => ({ ...t, name: nick(t.a, t.b) })); market.mine = r.mine;
  const done = [], paid = S.online.settled, pay = (id, f) => { if (paid.includes(id)) return; paid.push(id); S.online.settled = paid.slice(-80); f(); };
  for (const h of [...S.held]) {
    if (h.local) continue; const drop = () => { S.held = S.held.filter(x => x !== h); }, old = Date.now() - h.t;
    if (h.kind === 'offer') {
      const m = r.mine.find(x => x.id === h.id);
      if (m && m.state === 'taken') { pay(h.id, () => { const q = receive(m.got || {}); news.push(`Trade done! ${q.text}`); stat('trades'); }); drop(); done.push(h.id); }
      else if (m && m.state === 'void') { pay(h.id, () => { hand(h.item); news.push('Your offer ran out, so you have it back.'); }); drop(); done.push(h.id); }
      else if (!m && old > 60000) { pay(h.id, () => hand(h.item)); drop(); }
    } else { const t = r.took.find(x => x.id === h.id); if (t) { pay('t' + h.id, () => { const q = receive(t.give); news.push(`Trade done! ${q.text}`); stat('trades'); }); drop(); } else if (old > 30000) { hand(h.item); drop(); } }
  }
  // anything finished that this save no longer remembers is only tidied up
  for (const m of r.mine) if (m.state !== 'open' && !S.held.some(h => h.id === m.id) && !done.includes(m.id)) done.push(m.id);
  save(); if (done.length) call('settle', { ids: done }).catch(() => {}); return news;
}
const TRADE_OK = t => (t.want.k !== 'food' && t.give.k !== 'food');
// who: 'all' (players and townsfolk), 'players', 'folk', or one player's or townsperson's id
export async function postOffer(give, choice, want, who) {
  const it = take(give, choice); if (!it) throw new Error('You don’t have that any more.'); const folk = who === 'folk' || FOLK.some(f => f.id === who), to = folk || who === 'all' || who === 'players' || !who ? '' : who, local = folk || (!S.online.joined && who !== 'players' && !to);
  const h = { id: newId(), kind: 'offer', item: it, want, to, who: who || 'all', t: Date.now(), seen: {}, ...(local ? { local: true } : {}) }; S.held.push(h); save();
  if (!local) try { await call('offer', { id: h.id, give: pack(it), want, to: h.to }); } catch (e) { if (e.status) { S.held = S.held.filter(x => x !== h); hand(it); } throw e; }
  return folkSee(h) ? app.town.gather('trade', 2) : [];
}
export async function takeOffer(t, choice) {
  const it = take(t.want, choice); if (!it) throw new Error('You don’t have what they asked for.');
  const h = { id: t.id, kind: 'take', item: it, t: Date.now() }; S.held.push(h); save();
  try { const r = await call('accept', { id: t.id, give: pack(it) }); S.held = S.held.filter(x => x !== h); const q = receive(r.give); S.online.settled = [...S.online.settled, 't' + t.id].slice(-80); market.open = market.open.filter(x => x.id !== t.id); stat('trades'); save(); return q; } catch (e) { if (e.status) { S.held = S.held.filter(x => x !== h); hand(it); } throw e; }
}
export async function cancelOffer(id) { const h = S.held.find(x => x.id === id); if (!h || !h.local) await call('cancel', { id }); if (h) { S.held = S.held.filter(x => x !== h); hand(h.item); } market.mine = market.mine.filter(m => m.id !== id); save(); }
// before leaving the square, bring everything home
export async function cancelAll() { await syncTrades(); for (const h of S.held.filter(x => x.kind === 'offer' && !x.local)) await cancelOffer(h.id); }
setInterval(() => { if (!document.hidden && S.online.joined && S.held.some(h => !h.local)) syncTrades().then(n => n.length && market.tell && market.tell(n)).catch(() => {}); }, 45000);

// ---- townsfolk look at your offers ---------------------------------------------------------------
// What things are worth to them. They want a fair swap, and each one likes some things more than others.
const BASE = [120, 260, 650, 1500, 4200], MUL = [1, 1.3, 1.7, 2.3, 3.2, 4.4, 7];
export function worth(it, asking) {
  if (it.k === 'coins') return it.n; if (it.k === 'wear') return WEAR[it.id] ? WEAR[it.id].price * (asking ? 1.05 : 0.75) : 0; if (it.k === 'food') return FOODS[it.id].price * it.n;
  const p = it.pet || it; return BASE[tier(p.species)] * (asking ? 1.3 : MUL[(p.stage || 1) - 1] * (p.rad ? 1.6 : 1)) + (asking ? 0 : Object.values(p.tricks || {}).reduce((a, v) => a + v, 0) * 2);
}
const folkSee = h => h.kind === 'offer' && (h.who === 'all' || h.who === 'folk' || !h.who && !h.to || FOLK.some(f => f.id === h.who));
const roll = (a, b) => { let h = 2166136261; for (const c of a + b) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
const WATER = ['fish', 'shrimp', 'krill', 'salmon', 'lily', 'seaweed'];
function fancies(f, it) { const sp = it.k === 'pet' ? (it.pet || it).species : null; return f.likes.some(l => (l === 'wear' ? it.k === 'wear' : l === 'coins' ? it.k === 'coins' : l === 'rare' ? sp && tier(sp) >= 3 : l === 'common' ? sp && tier(sp) <= 1 : l === 'water' ? sp && FAVS[sp].some(k => WATER.includes(k)) : l === 'leaf' ? sp && FAVS[sp].every(k => ['veg', 'fruit', 'crunchy'].includes(FOODS[k].kind)) : false)); }
// when each one gets round to looking (the one you asked looks first)
const lookAt = (h, f) => h.t + (h.who === f.id ? 5000 + roll(h.id, f.id) * 7000 : 12000 + roll(h.id, f.id) * 200000);
function think(h, f) {
  const v = worth(h.item), w = worth(h.want, true), like = 0.86 + roll(f.id, h.id) * 0.24 + (fancies(f, h.item) ? 0.2 : 0) + (h.who === f.id ? 0.05 : 0), r = v * like / Math.max(1, w);
  if (r >= 1) return { r: 'yes' }; if (r < 0.3) return { r: 'no', why: roll(h.id + 'x', f.id) < 0.5 ? 'That asks for too much.' : 'Not for me, sorry.' };
  // something else they would give for it
  const n = Math.floor(v * 0.93 * Math.min(1, like) / 25) * 25; if (h.item.k !== 'coins' && n && roll(f.id + 'c', h.id) < 0.6) return { r: 'counter', give: { k: 'coins', n } };
  const l = Object.keys(SPECIES).filter(k => worth({ k: 'pet', species: k }, true) <= v * like && worth({ k: 'pet', species: k }, true) > v * 0.4 && !(h.item.k === 'pet' && h.item.pet.species === k)); if (l.length && roll(f.id + 'p', h.id) < 0.7) return { r: 'counter', give: { k: 'pet', species: l[Math.floor(roll(h.id + 'p', f.id) * l.length)] } };
  return { r: 'no', why: 'Close! I would want a bit more for that.' };
}
const deliver = (h, it) => { let g = it; if (it.k === 'pet') { const v = worth(h.item); let st = 1; while (st < 6 && BASE[tier(it.species)] * 1.15 * MUL[st] <= v) st++; g = { k: 'pet', species: it.species, stage: st }; } return receive(g); };
async function folkTake(h, f, it) {
  if (!h.local) { try { await call('cancel', { id: h.id }); } catch (e) { if (e.status === 409) { const n = await syncTrades().catch(() => []); if (n.length && market.tell) market.tell(n); return null; } throw e; } }
  if (!S.held.includes(h)) return null; S.held = S.held.filter(x => x !== h); market.mine = market.mine.filter(m => m.id !== h.id); const r = deliver(h, it); stat('trades'); checkGoals(); save(); return r;
}
export async function takeCounter(id) { const h = S.held.find(x => x.id === id), c = h && h.counter, f = c && FOLK.find(x => x.id === c.f); if (!f) return null; return folkTake(h, f, c.give); }
export function refuseCounter(id) { const h = S.held.find(x => x.id === id); if (h && h.counter) { h.seen[h.counter.f] = { r: 'no', why: 'Maybe another time.' }; delete h.counter; save(); } }
let looking = false;
export async function townLooks() {
  if (looking || !S.pets.length) return; looking = true; let changed = false;
  try {
    for (const h of [...S.held]) {
      if (h.local && Date.now() - h.t > 7 * 86400000) { S.held = S.held.filter(x => x !== h); hand(h.item); market.tell && market.tell(['Your offer ran out, so you have it back.']); continue; }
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
