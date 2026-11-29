// Trading: daily swaps with townsfolk (always there), and offers between players through /api/evopets/.
import { S, pet, save, earn, stat, packPet, takePet, unpackPet, checkGoals, cleanNpc } from './state.js';
import { SPECIES, WEAR, FOODS, RARITY, TRADERS, TRADE_COINS, PET_NAMES } from './data.js';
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
    const drop = () => { S.held = S.held.filter(x => x !== h); }, old = Date.now() - h.t;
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
export async function postOffer(give, choice, want, to) {
  const it = take(give, choice); if (!it) throw new Error('You don’t have that any more.');
  const h = { id: newId(), kind: 'offer', item: it, want, to: to || '', t: Date.now() }; S.held.push(h); save();
  try { await call('offer', { id: h.id, give: pack(it), want, to: h.to }); } catch (e) { if (e.status) { S.held = S.held.filter(x => x !== h); hand(it); } throw e; }
}
export async function takeOffer(t, choice) {
  const it = take(t.want, choice); if (!it) throw new Error('You don’t have what they asked for.');
  const h = { id: t.id, kind: 'take', item: it, t: Date.now() }; S.held.push(h); save();
  try { const r = await call('accept', { id: t.id, give: pack(it) }); S.held = S.held.filter(x => x !== h); const q = receive(r.give); S.online.settled = [...S.online.settled, 't' + t.id].slice(-80); market.open = market.open.filter(x => x.id !== t.id); stat('trades'); save(); return q; } catch (e) { if (e.status) { S.held = S.held.filter(x => x !== h); hand(it); } throw e; }
}
export async function cancelOffer(id) { const h = S.held.find(x => x.id === id); await call('cancel', { id }); if (h) { S.held = S.held.filter(x => x !== h); hand(h.item); } market.mine = market.mine.filter(m => m.id !== id); save(); }
// before leaving the square, bring everything home
export async function cancelAll() { await syncTrades(); for (const h of S.held.filter(x => x.kind === 'offer')) await cancelOffer(h.id); }
setInterval(() => { if (!document.hidden && S.online.joined && S.held.length) syncTrades().then(n => n.length && market.tell && market.tell(n)).catch(() => {}); }, 45000);
