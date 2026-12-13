// Other players: friendly visits, pats and coin gifts through /api/evopets/.
// Nothing personal is ever sent: only a nickname made from two lists, what the pet and the house look like, and where the pet is in the game.
import { S, save, earn, petDesc, stat } from './state.js';
import { NAME_A, NAME_B, STICKERS, GIFT_AMOUNTS, HOMES, FURN, DECO } from './data.js';
import { cleanPet } from './pet.js';

const API = new URL('../../api/evopets/', import.meta.url);
export const net = { ok: true, busy: false, me: null, players: [], friends: [], street: [], lot: 0, sent: 0, limit: 200, note: '' };
const subs = []; export const onNet = f => subs.push(f); const tell = e => subs.forEach(f => f(e));
export const nick = (a, b) => `${NAME_A[a] || NAME_A[0]} ${NAME_B[b] || NAME_B[0]}`;
const today = () => Math.floor(Date.now() / 86400000);

export async function call(path, body) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(new URL(path, API), { method: 'POST', headers: { authorization: 'Bearer ' + S.online.key, 'content-type': 'application/json' }, body: JSON.stringify(body || {}), signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'The Town Square did not answer.'), { status: r.status });
    net.ok = true; return j;
  } catch (e) { if (!e.status) { net.ok = false; e.message = 'Could not reach the Town Square. Check your connection.'; } throw e; } finally { clearTimeout(t); }
}
// the line to the ring in a battle with another player (worker/evopets-ring.js). d: the answer that said somebody was found
export function ringLink(d) {
  const url = new URL('ring', API); url.protocol = url.protocol.replace('http', 'ws'); url.searchParams.set('id', d.id); url.searchParams.set('p', d.pass); let ws = null, h = null, over = false, tries = 0;
  const dial = () => { ws = new WebSocket(url); ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } tries = 0; if (m.gone) { over = true; h.gone(m.gone, m.win); } else { if (m.w) over = true; h.state(m); } }; ws.onclose = () => { if (over) return; if (++tries > 6) { over = true; h.gone('lost'); return; } setTimeout(() => { if (!over) dial(); }, 700); }; ws.onerror = () => {}; };
  const send = t => { if (ws && ws.readyState === 1) ws.send(t); };
  return { side: d.side, open(on) { h = on; dial(); }, send: i => send(JSON.stringify([i.mx, i.mz, i.atk, i.blk, i.pow].map(v => Math.round(v * 100) / 100))), leave() { over = true; send('"leave"'); }, close() { over = true; try { ws && ws.close(); } catch { /* closed already */ } } };
}
const has = (o, k) => Object.hasOwn(o, k);
// what a house looks like, checked against the lists in this game
export function cleanHome(v) {
  const o = v && typeof v === 'object' ? v : {}, d = o.d && typeof o.d === 'object' ? o.d : {}, f = o.f && typeof o.f === 'object' ? o.f : {}, deco = {}, placed = {};
  for (const k in DECO) deco[k] = DECO[k][1].some(x => x.id === d[k]) ? d[k] : '';
  for (const [k, id] of Object.entries(f)) if (has(FURN, id) && FURN[id].slot === k) placed[k] = id;
  return { home: Math.max(0, Math.min(HOMES.length - 1, Math.floor(+o.h) || 0)), deco, placed: { bed: 'mat', tub: 'bucket', ...placed } };
}
const homeDesc = () => ({ h: S.home, d: { ...S.deco }, f: { ...S.placed } });
const card = p => ({ id: String(p.id), name: nick(p.a, p.b), look: cleanPet(p.look), ago: +p.ago || 0, ...(Number.isInteger(p.lot) ? { lot: p.lot, house: cleanHome(p.home) } : {}) });
export const person = id => [...net.friends, ...net.players, ...net.street].find(x => x.id === id);

export async function join() {
  const o = S.online;
  if (!o.key) { o.key = [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join(''); o.a = Math.floor(Math.random() * NAME_A.length); o.b = Math.floor(Math.random() * NAME_B.length); }
  await sync(true); o.joined = true; save(); tell('sync');
}
export async function leave() { await call('leave'); Object.assign(S.online, { joined: false, key: '', friends: [], claimed: [], patted: {}, me: '' }); net.me = null; net.players = []; net.friends = []; net.street = []; save(); tell('left'); }
export async function rename() { const o = S.online; o.a = Math.floor(Math.random() * NAME_A.length); o.b = Math.floor(Math.random() * NAME_B.length); save(); await sync(); }

let ack = [];
export async function sync(first) {
  if (!first && !S.online.joined) return; if (net.busy) return; net.busy = true;
  try {
    const o = S.online, sending = ack.slice(0, 30), look = petDesc();
    const r = await call('sync', { a: o.a, b: o.b, look, home: homeDesc(), ack: sending, friends: o.friends });
    ack = ack.filter(x => !sending.includes(x));
    net.me = r.me; o.me = r.me.id; net.look = JSON.stringify(look); net.sent = r.sent; net.limit = r.limit;
    net.players = r.players.map(card); net.friends = r.friends.map(card); net.street = (r.street || []).map(card); net.lot = Number.isInteger(r.me.lot) ? r.me.lot : 0;
    const got = [];
    for (const g of r.inbox) {
      if (!ack.includes(g.id)) ack.push(g.id);
      if (o.claimed.includes(g.id)) continue; // already paid out on an earlier sync
      o.claimed.push(g.id); o.claimed = o.claimed.slice(-120);
      const n = g.kind === 'pat' ? 5 : GIFT_AMOUNTS.includes(g.amount) ? g.amount : 0;
      earn(n, 'gift'); got.push({ name: nick(g.a, g.b), kind: g.kind, n, sticker: STICKERS[g.sticker] || STICKERS[0] });
    }
    if (got.length) { stat('gifts', got.length); save(); tell({ got }); }
    tell('sync');
  } finally { net.busy = false; }
  if (ack.length) setTimeout(() => sync().catch(() => {}), 1500);
}
export const canPat = id => S.online.patted[id] !== today();
export async function pat(id) {
  if (!canPat(id)) return 0; let fresh = true;
  try { await call('pat', { to: id }); } catch (e) { if (e.status !== 409) throw e; fresh = false; }
  for (const k of Object.keys(S.online.patted)) if (S.online.patted[k] !== today()) delete S.online.patted[k];
  S.online.patted[id] = today(); const n = fresh ? earn(3, 'pat') : 0; save(); return n;
}
export async function gift(id, amount, sticker) {
  if (S.coins < amount) throw new Error('You do not have that many coins.');
  S.coins -= amount; // set aside first, hand back if the server says no
  try { const r = await call('gift', { to: id, amount, sticker }); net.sent = r.sent; save(); } catch (e) { S.coins += amount; save(); throw e; }
}
export async function addFriend(code) {
  const id = String(code || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  if (id.length !== 8) throw new Error('A friend code has 8 letters and numbers.');
  if (id === S.online.me) throw new Error('That is your own code!');
  const r = await call('find', { id }); if (!S.online.friends.includes(id)) S.online.friends = [...S.online.friends, id].slice(-20); save(); await sync().catch(() => {}); return nick(r.player.a, r.player.b);
}
export function dropFriend(id) { S.online.friends = S.online.friends.filter(x => x !== id); net.friends = net.friends.filter(x => x.id !== id); save(); tell('sync'); }

setInterval(() => { if (!document.hidden && S.online.joined) sync().catch(() => {}); }, 45000);
