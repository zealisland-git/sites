// /api/evopets/* : lets EvoPets:World players visit, pat, gift coins to and trade with each other (D1 binding: DB).
//   - Optional: the game works fully without it. A player row is only made when someone joins the Town Square.
//   - Every browser sends a random device key ("Authorization: Bearer <key>"), stored only as a SHA-256 hash.
//   - No typed text is stored or shared. A nickname is two list positions, a gift message is a sticker number,
//     and a pet look is checked field by field. Other players can see only those.
//   - A player's public id doubles as their friend code. It gives no access to anything.
//   - Coins live in each browser's own save, so gift sizes and daily totals are capped here.
//   - Trades are offers left at the Trading Post. Each browser takes the item out of its own save first; the server only
//     makes sure that one offer is taken once. A traded pet travels without its name. One side can hold up to six things.
//     Other players can answer an offer with a ready-made comment or with another idea (what they would give instead).
//   - Houses: each player gets a numbered lot in the neighborhood, so everyone sees the same house in the same spot.
//   - Where a pet is right now is kept only as its last few steps, and is dropped when the player leaves. Players can turn it off.
// Tables: tt_players, tt_gifts, tt_trades, tt_ideas, tt_talk, tt_homes, tt_here, and tt_duels for battles in the Arena (named when the game was called Tumbletail).

import { accounts } from './evopets-accounts.js';
import { suggest } from './evopets-suggest.js';
import { duels, DUEL_SCHEMA, waitingFor, asInvite } from './evopets-duel.js';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
};
const LIMITS = {
  bodyBytes: 9_000,
  newPlayersPerDay: 400,
  players: 50_000,
  giftsPerDay: 200,    // coins one player can give per day
  receivePerDay: 600,  // coins one player can be given per day (gifts and pats)
  patsPerDay: 30,
  inbox: 60,           // unclaimed presents waiting for one player
  openOffers: 4,       // trades one player can have waiting
  offersPerDay: 20,    // trades one player can post per day
  takesPerDay: 40,     // trades one player can accept per day
  offersTotal: 3_000,  // trades waiting in the whole game
  offerDays: 7,        // then an offer runs out and its item goes back
  pingsPerDay: 45_000, // position updates in the whole game (the plan allows 100,000 requests a day for every site together)
};
const AMOUNTS = [10, 25, 50, 100];
const MAX_COINS = 1_000_000, MAX_ITEMS = 6, TALKS = 10, IDEAS_OPEN = 4, IDEAS_PER_DAY = 40;
const PAT_COINS = 5, NAMES = 20, STICKERS = 6;
const DAY = 86_400_000, STREET = 16;
const PLACES = new Set(['town', 'home', 'visit', 'school', 'furn', 'cafe', 'acc', 'salon', 'market', 'pizza', 'arena', 'weapon', 'isle']);
const DOING = new Set(['', 'job', 'class', 'trick', 'bath', 'sleep', 'love', 'trade', 'shop', 'runway', 'evolve', 'story', 'duel', 'busy']);

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS tt_players (
     n INTEGER PRIMARY KEY AUTOINCREMENT,
     id TEXT NOT NULL UNIQUE,
     key_hash TEXT NOT NULL UNIQUE,
     name_a INTEGER NOT NULL,
     name_b INTEGER NOT NULL,
     look TEXT NOT NULL,
     created INTEGER NOT NULL,
     seen INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS tt_players_seen ON tt_players (seen)',
  'CREATE INDEX IF NOT EXISTS tt_players_created ON tt_players (created)',
  `CREATE TABLE IF NOT EXISTS tt_gifts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     to_id TEXT NOT NULL,
     from_id TEXT NOT NULL,
     kind TEXT NOT NULL,
     amount INTEGER NOT NULL,
     sticker INTEGER NOT NULL DEFAULT 0,
     day INTEGER NOT NULL,
     created INTEGER NOT NULL,
     claimed INTEGER NOT NULL DEFAULT 0)`,
  'CREATE INDEX IF NOT EXISTS tt_gifts_to ON tt_gifts (to_id, claimed)',
  'CREATE INDEX IF NOT EXISTS tt_gifts_from ON tt_gifts (from_id, day)',
  'CREATE INDEX IF NOT EXISTS tt_gifts_created ON tt_gifts (created)',
  `CREATE UNIQUE INDEX IF NOT EXISTS tt_gifts_pat ON tt_gifts (from_id, to_id, day) WHERE kind = 'pat'`,
  `CREATE TABLE IF NOT EXISTS tt_trades (
     id TEXT PRIMARY KEY,
     from_id TEXT NOT NULL,
     to_id TEXT NOT NULL DEFAULT '',
     give TEXT NOT NULL,
     want TEXT NOT NULL,
     state TEXT NOT NULL DEFAULT 'open',
     by_id TEXT NOT NULL DEFAULT '',
     got TEXT NOT NULL DEFAULT '',
     created INTEGER NOT NULL,
     done INTEGER NOT NULL DEFAULT 0,
     settled INTEGER NOT NULL DEFAULT 0)`,
  'CREATE INDEX IF NOT EXISTS tt_trades_open ON tt_trades (state, created)',
  'CREATE INDEX IF NOT EXISTS tt_trades_from ON tt_trades (from_id, settled)',
  'CREATE INDEX IF NOT EXISTS tt_trades_by ON tt_trades (by_id, done)',
  `CREATE TABLE IF NOT EXISTS tt_ideas (
     id TEXT PRIMARY KEY,
     trade TEXT NOT NULL,
     from_id TEXT NOT NULL,
     give TEXT NOT NULL,
     got TEXT NOT NULL DEFAULT '',
     state TEXT NOT NULL DEFAULT 'open',
     created INTEGER NOT NULL,
     settled INTEGER NOT NULL DEFAULT 0)`,
  'CREATE INDEX IF NOT EXISTS tt_ideas_trade ON tt_ideas (trade)',
  'CREATE INDEX IF NOT EXISTS tt_ideas_from ON tt_ideas (from_id, settled)',
  `CREATE TABLE IF NOT EXISTS tt_talk (
     trade TEXT NOT NULL,
     from_id TEXT NOT NULL,
     say INTEGER NOT NULL,
     created INTEGER NOT NULL,
     PRIMARY KEY (trade, from_id)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS tt_homes (
     id TEXT PRIMARY KEY,
     lot INTEGER NOT NULL UNIQUE,
     home TEXT NOT NULL,
     seen INTEGER NOT NULL) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS tt_here (
     id TEXT PRIMARY KEY,
     place TEXT NOT NULL,
     room TEXT NOT NULL,
     doing TEXT NOT NULL,
     pos TEXT NOT NULL,
     lv INTEGER NOT NULL,
     n INTEGER NOT NULL,
     seen INTEGER NOT NULL,
     day INTEGER NOT NULL,
     pings INTEGER NOT NULL) WITHOUT ROWID`,
];
let schemaReady = null;
function ensureSchema(db) {
  if (!schemaReady) schemaReady = db.batch([...SCHEMA, ...DUEL_SCHEMA].map(s => db.prepare(s))).catch(err => { schemaReady = null; throw err; });
  return schemaReady;
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });
const fail = (status, error) => json({ error }, status);
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// Crockford base32: no I, L, O, U, so ids are easy to read aloud and type.
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const randomId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => B32[b & 31]).join('');

const DEVICE_KEY = /^[A-Za-z0-9_-]{32,128}$/, ID = /^[0-9A-HJKMNP-TV-Z]{8}$/, WORD = /^[a-z]{2,12}$/, COLOR = /^#[0-9a-f]{6}$/i, TRADE = /^[0-9a-z]{16}$/;
const word = v => (typeof v === 'string' && WORD.test(v) ? v : null);
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);

// Rebuild the look from known fields only, so nothing else can be stored.
function cleanLook(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const out = { species: word(v.species) || 'dog', stage: int(v.stage, 1, 7) || 1, breed: word(v.breed) || '', rad: v.rad === true, look: {}, wear: {}, dye: {} };
  const l = v.look && typeof v.look === 'object' ? v.look : {}, w = v.wear && typeof v.wear === 'object' ? v.wear : {};
  for (const k of ['fur', 'belly', 'accent', 'eyes']) if (typeof l[k] === 'string' && COLOR.test(l[k])) out.look[k] = l[k];
  for (const k of ['pattern', 'style', 'skin']) if (word(l[k])) out.look[k] = l[k];
  const dy = v.dye && typeof v.dye === 'object' ? v.dye : {};
  for (const k of ['head', 'face', 'neck', 'body', 'back', 'feet', 'tail']) if (word(w[k])) { out.wear[k] = w[k]; if (typeof dy[k] === 'string' && COLOR.test(dy[k])) out.dye[k] = dy[k]; }
  if (typeof v.sc === 'string' && COLOR.test(v.sc)) out.sc = v.sc;
  if (Array.isArray(v.au) && v.au.length === 3 && v.au.every(x => int(x, 0, 4) != null)) out.au = [...v.au];
  return JSON.stringify(out);
}
// What can change hands: a pet (never its name), an outfit, food, furniture or coins; or a set of two to six of those.
function cleanOne(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  if (v.k === 'coins') return int(v.n, 1, MAX_COINS) ? { k: 'coins', n: v.n } : null;
  if (v.k === 'wear' || v.k === 'furn') return word(v.id) ? { k: v.k, id: v.id } : null;
  if (v.k === 'food') return word(v.id) && int(v.n, 1, 99) ? { k: 'food', id: v.id, n: v.n } : null;
  if (v.k !== 'pet' || !word(v.species)) return null;
  const l = JSON.parse(cleanLook(v)), t = v.tricks && typeof v.tricks === 'object' && !Array.isArray(v.tricks) ? v.tricks : {}, tricks = {};
  for (const k of Object.keys(t).slice(0, 12)) if (word(k) && int(t[k], 1, 60)) tricks[k] = t[k];
  return { k: 'pet', species: l.species, stage: l.stage, breed: l.breed, rad: l.rad, xp: int(v.xp, 0, 100_000) || 0, look: l.look, tricks, ...(l.stage >= 7 && Array.isArray(v.skins) ? { skins: [...new Set(v.skins.filter(word))].slice(0, 40) } : {}), ...(Array.isArray(v.pows) && v.pows.length ? { pows: [...new Set(v.pows.filter(word))].slice(0, 30) } : {}) };
}
// a request for a pet: its kind, and (if they mind) the lowest level it may have
const wantOne = v => (v && v.k === 'pet' ? (word(v.species) ? { k: 'pet', species: v.species, ...(int(v.lv, 2, 7) ? { lv: v.lv } : {}) } : null) : cleanOne(v));
function cleanSet(v, one) {
  if (!v || v.k !== 'set') return one(v);
  if (!Array.isArray(v.l) || v.l.length < 2 || v.l.length > MAX_ITEMS) return null;
  const l = v.l.map(one);
  return l.every(Boolean) && l.filter(x => x.k === 'coins').length < 2 ? { k: 'set', l } : null;
}
const cleanItem = v => cleanSet(v, cleanOne), cleanWant = v => cleanSet(v, wantOne);
const listOf = v => (v.k === 'set' ? v.l : [v]);
const meetsOne = (want, give) => want.k === give.k && (want.k === 'pet' ? want.species === give.species && give.stage >= (want.lv || 1) : want.k === 'coins' ? want.n === give.n : want.k === 'food' ? want.id === give.id && want.n === give.n : want.id === give.id);
function meets(want, give) {
  const w = [...listOf(want)].sort((x, y) => (y.lv || 0) - (x.lv || 0)), g = [...listOf(give)].sort((x, y) => (x.stage || 0) - (y.stage || 0)); if (w.length !== g.length) return false;
  return w.every(x => { const i = g.findIndex(y => meetsOne(x, y)); if (i < 0) return false; g.splice(i, 1); return true; });
}
const onlyCoins = v => listOf(v).every(x => x.k === 'coins');
const parse = t => { try { return JSON.parse(t); } catch { return null; } };
// A house: which one, its colors, and what stands in it. Ids only.
const DECO = /^[a-z0-9]{0,12}$/;
function cleanHome(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const id = x => (typeof x === 'string' && DECO.test(x) ? x : ''), d = v.d && typeof v.d === 'object' ? v.d : {}, f = v.f && typeof v.f === 'object' ? v.f : {}, out = { h: int(v.h, 0, 30) || 0, d: {}, f: {} };
  for (const k of ['paint', 'paper', 'floor', 'trim', 'out']) if (id(d[k])) out.d[k] = d[k];
  for (const k of ['bed', 'tub', 'rug', 'lamp', 'plant', 'toy', 'wall', 'table']) if (id(f[k])) out.f[k] = f[k];
  return JSON.stringify(out);
}
// how busy the position service is today, looked up at most once a minute
let used = { day: 0, n: 0, at: 0 };
function waitFor(others) {
  const w = others === 0 ? 14_000 : others <= 4 ? 2_500 : others <= 9 ? 3_500 : others <= 18 ? 6_000 : 9_000, k = used.n / LIMITS.pingsPerDay;
  return Math.max(w, k > 1 ? 60_000 : k > 0.85 ? 20_000 : k > 0.65 ? 9_000 : k > 0.45 ? 5_000 : 0);
}
const publicCard = (r, now) => {
  let look = null; try { look = JSON.parse(r.look); } catch { look = null; }
  return { id: r.id, a: r.name_a, b: r.name_b, look, ago: Math.max(0, Math.round((now - r.seen) / 60_000)), ...(r.lot != null ? { lot: r.lot, home: parse(r.home) } : {}) };
};

async function readBody(request) {
  if (Number(request.headers.get('content-length') || 0) > LIMITS.bodyBytes) return null;
  const text = await request.text();
  if (text.length > LIMITS.bodyBytes) return null;
  try { const b = JSON.parse(text); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
}

export async function evopets(request, env, path) {
  if (path.startsWith('account/')) return accounts(request, env, path.slice(8));
  if (path.startsWith('suggest/')) return suggest(request, env, path.slice(8));
  const db = env.DB;
  if (!db) return fail(503, 'The Town Square is not set up yet.');
  if (request.method !== 'POST') return fail(405, 'Unknown request.');
  const m = /^Bearer\s+(\S+)$/.exec(request.headers.get('authorization') || '');
  if (!m || !DEVICE_KEY.test(m[1])) return fail(401, 'Missing or malformed device key.');
  const body = await readBody(request);
  if (!body) return fail(400, 'Bad request.');
  await ensureSchema(db);

  const keyHash = await sha256('tt-device:' + m[1]), now = Date.now(), day = Math.floor(now / DAY);
  let me = await db.prepare('SELECT id, name_a, name_b, look, seen FROM tt_players WHERE key_hash = ?').bind(keyHash).first();

  // POST /sync { a, b, look, ack: [gift ids], friends: [player ids] } -> everything the game shows
  if (path === 'sync') {
    const a = int(body.a, 0, NAMES - 1), b = int(body.b, 0, NAMES - 1), look = cleanLook(body.look);
    if (a == null || b == null || !look) return fail(400, 'Bad request.');
    if (!me) {
      const room = await db.prepare('SELECT (SELECT COUNT(*) FROM (SELECT 1 FROM tt_players WHERE created > ?1 LIMIT ?2)) AS fresh, (SELECT COALESCE(MAX(n), 0) FROM tt_players) AS total')
        .bind(now - DAY, LIMITS.newPlayersPerDay).first();
      if (room.fresh >= LIMITS.newPlayersPerDay || room.total >= LIMITS.players) return fail(503, 'The Town Square is full right now. Try again tomorrow.');
      await db.prepare('INSERT OR IGNORE INTO tt_players (id, key_hash, name_a, name_b, look, created, seen) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(randomId(), keyHash, a, b, look, now, now).run();
      me = await db.prepare('SELECT id, name_a, name_b, look, seen FROM tt_players WHERE key_hash = ?').bind(keyHash).first();
      if (!me) return fail(503, 'Please try again.');
    } else if (me.seen < now - 30_000 || me.look !== look || me.name_a !== a || me.name_b !== b) {
      await db.prepare('UPDATE tt_players SET name_a = ?, name_b = ?, look = ?, seen = ? WHERE id = ?').bind(a, b, look, now, me.id).run();
    }
    // a lot in the neighborhood: the lowest free number, kept for a month after the last visit
    const home = cleanHome(body.home);
    let lot = await db.prepare('SELECT lot, home, seen FROM tt_homes WHERE id = ?').bind(me.id).first();
    if (!lot) {
      await db.prepare('DELETE FROM tt_homes WHERE seen < ?').bind(now - 30 * DAY).run();
      await db.prepare(`INSERT OR IGNORE INTO tt_homes (id, lot, home, seen)
        SELECT ?1, (SELECT MIN(c.n) FROM (SELECT 0 AS n UNION ALL SELECT lot + 1 FROM tt_homes) c WHERE c.n NOT IN (SELECT lot FROM tt_homes)), ?2, ?3`).bind(me.id, home || '{}', now).run();
      lot = await db.prepare('SELECT lot FROM tt_homes WHERE id = ?').bind(me.id).first();
    } else if ((home && home !== lot.home) || lot.seen < now - DAY / 4) await db.prepare('UPDATE tt_homes SET home = ?, seen = ? WHERE id = ?').bind(home || lot.home, now, me.id).run();
    const ack = (Array.isArray(body.ack) ? body.ack : []).filter(x => int(x, 1, Number.MAX_SAFE_INTEGER)).slice(0, 30);
    if (ack.length) await db.prepare(`UPDATE tt_gifts SET claimed = 1 WHERE to_id = ? AND claimed = 0 AND id IN (${ack.map(() => '?').join(',')})`).bind(me.id, ...ack).run();
    // now and then, clear out old presents
    if (now % 40 === 0) await db.prepare('DELETE FROM tt_gifts WHERE created < ?').bind(now - 30 * DAY).run();

    const friends = [...new Set((Array.isArray(body.friends) ? body.friends : []).filter(x => typeof x === 'string' && ID.test(x)))].slice(0, 20);
    const q = [
      db.prepare('SELECT g.id, g.kind, g.amount, g.sticker, p.name_a, p.name_b FROM tt_gifts g LEFT JOIN tt_players p ON p.id = g.from_id WHERE g.to_id = ? AND g.claimed = 0 ORDER BY g.id LIMIT 30').bind(me.id),
      db.prepare('SELECT p.id, p.name_a, p.name_b, p.look, p.seen, h.lot, h.home FROM tt_players p LEFT JOIN tt_homes h ON h.id = p.id WHERE p.seen > ? AND p.id <> ? ORDER BY p.seen DESC LIMIT 12').bind(now - 14 * DAY, me.id),
      db.prepare(`SELECT COALESCE(SUM(amount), 0) AS sent FROM tt_gifts WHERE from_id = ? AND day = ? AND kind = 'gift'`).bind(me.id, day),
      db.prepare('SELECT p.id, p.name_a, p.name_b, p.look, p.seen, h.lot, h.home FROM tt_homes h JOIN tt_players p ON p.id = h.id WHERE h.lot >= ?1 AND h.lot < ?2 AND h.id <> ?3').bind(lot ? lot.lot - lot.lot % STREET : 0, lot ? lot.lot - lot.lot % STREET + STREET : 0, me.id),
    ];
    if (friends.length) q.push(db.prepare(`SELECT p.id, p.name_a, p.name_b, p.look, p.seen, h.lot, h.home FROM tt_players p LEFT JOIN tt_homes h ON h.id = p.id WHERE p.id IN (${friends.map(() => '?').join(',')})`).bind(...friends));
    const [inbox, players, sent, street, fr] = await db.batch(q);
    return json({
      me: { id: me.id, lot: lot ? lot.lot : 0 }, sent: sent.results[0].sent, limit: LIMITS.giftsPerDay,
      inbox: inbox.results.map(g => ({ id: g.id, kind: g.kind, amount: g.amount, sticker: g.sticker, a: g.name_a || 0, b: g.name_b || 0 })),
      players: players.results.map(r => publicCard(r, now)),
      street: street.results.map(r => publicCard(r, now)),
      friends: fr ? fr.results.map(r => publicCard(r, now)) : [],
    });
  }

  if (!me) return fail(403, 'Join the Town Square first.');

  // POST /here { at, rm, doing, p: [x, z, turn], tr: [[age, x, z]], lv, know: ['id.lv'], hide, bye } -> who else is in the game, and where
  if (path === 'here') {
    if (body.bye === true) { await db.prepare('DELETE FROM tt_here WHERE id = ?').bind(me.id).run(); return json({ ok: true }); }
    const at = PLACES.has(body.at) ? body.at : null, num = v => (Number.isFinite(v) && Math.abs(v) < 100_000 ? Math.round(v) : 0);
    if (!at || !Array.isArray(body.p)) return fail(400, 'Bad request.');
    const room = typeof body.rm === 'string' && /^[A-Za-z0-9]{0,12}$/.test(body.rm) ? body.rm : '', doing = DOING.has(body.doing) ? body.doing : '', lv = int(body.lv, 0, 2_147_483_647) || 0;
    const pos = JSON.stringify([body.p.slice(0, 3).map(num), (Array.isArray(body.tr) ? body.tr : []).slice(-16).filter(Array.isArray).map(t => t.slice(0, 3).map(num))]);
    const gone = now - Math.max(45_000, waitFor(0) * 2.2), stale = used.day !== day || used.at < now - 60_000;
    const q = [
      body.hide === true ? db.prepare('DELETE FROM tt_here WHERE id = ?').bind(me.id)
        : db.prepare(`INSERT INTO tt_here (id, place, room, doing, pos, lv, n, seen, day, pings) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1, ?7, ?8, 1)
            ON CONFLICT(id) DO UPDATE SET place = excluded.place, room = excluded.room, doing = excluded.doing, pos = excluded.pos, lv = excluded.lv, n = tt_here.n + 1, seen = excluded.seen,
              pings = CASE WHEN tt_here.day = excluded.day THEN tt_here.pings + 1 ELSE 1 END, day = excluded.day
            WHERE tt_here.seen < excluded.seen - 900`).bind(me.id, at, room, doing, pos, lv, now, day),
      db.prepare('SELECT h.id, h.place, h.room, h.doing, h.pos, h.lv, h.n, h.seen, p.name_a, p.name_b, p.look FROM tt_here h JOIN tt_players p ON p.id = h.id WHERE h.seen > ? AND h.id <> ? ORDER BY h.seen DESC LIMIT 24').bind(gone, me.id),
      waitingFor(db, me.id, now),
    ];
    if (stale) q.push(db.prepare('SELECT COALESCE(SUM(pings), 0) AS n FROM tt_here WHERE day = ?').bind(day));
    const [, list, duel, sum] = await db.batch(q);
    if (sum) used = { day, n: sum.results[0].n, at: now };
    if (now % 60 === 0) await db.prepare('DELETE FROM tt_here WHERE day < ?').bind(day - 1).run();
    const know = new Set(Array.isArray(body.know) ? body.know.slice(0, 40) : []);
    return json({
      wait: waitFor(list.results.length), duel: asInvite(duel.results[0]),
      list: list.results.map(r => { const [p, tr] = parse(r.pos) || [[0, 0, 0], []]; return { id: r.id, a: r.name_a, b: r.name_b, at: r.place, rm: r.room, doing: r.doing, p, tr, lv: r.lv, n: r.n, age: Math.max(0, now - r.seen), ...(know.has(`${r.id}.${r.lv}`) ? {} : { look: parse(r.look) }) }; }),
    });
  }

  // POST /duel -> battles in the Arena
  if (path === 'duel') return duels(db, me, body, { json, fail, ID, publicCard });

  // POST /find { id } -> one player's public card, by friend code
  if (path === 'find') {
    if (typeof body.id !== 'string' || !ID.test(body.id)) return fail(400, 'A friend code has 8 letters and numbers.');
    const r = await db.prepare('SELECT id, name_a, name_b, look, seen FROM tt_players WHERE id = ?').bind(body.id).first();
    return r ? json({ player: publicCard(r, now) }) : fail(404, 'No player has that code. Check it and try again.');
  }

  // POST /pat { to } -> once per pet per day
  if (path === 'pat') {
    if (typeof body.to !== 'string' || !ID.test(body.to) || body.to === me.id) return fail(400, 'Bad request.');
    const r = await db.prepare(`INSERT OR IGNORE INTO tt_gifts (to_id, from_id, kind, amount, day, created)
      SELECT ?1, ?2, 'pat', ${PAT_COINS}, ?3, ?4
      WHERE EXISTS (SELECT 1 FROM tt_players WHERE id = ?1)
        AND (SELECT COUNT(*) FROM tt_gifts WHERE from_id = ?2 AND day = ?3 AND kind = 'pat') < ${LIMITS.patsPerDay}
        AND (SELECT COALESCE(SUM(amount), 0) FROM tt_gifts WHERE to_id = ?1 AND day = ?3) + ${PAT_COINS} <= ${LIMITS.receivePerDay}
        AND (SELECT COUNT(*) FROM tt_gifts WHERE to_id = ?1 AND claimed = 0) < ${LIMITS.inbox}`)
      .bind(body.to, me.id, day, now).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, 'That pet has had enough pats for today.');
  }

  // POST /gift { to, amount, sticker }
  if (path === 'gift') {
    const sticker = int(body.sticker, 0, STICKERS - 1);
    if (typeof body.to !== 'string' || !ID.test(body.to) || body.to === me.id || !AMOUNTS.includes(body.amount) || sticker == null) return fail(400, 'Bad request.');
    const r = await db.prepare(`INSERT INTO tt_gifts (to_id, from_id, kind, amount, sticker, day, created)
      SELECT ?1, ?2, 'gift', ?3, ?4, ?5, ?6
      WHERE EXISTS (SELECT 1 FROM tt_players WHERE id = ?1)
        AND (SELECT COALESCE(SUM(amount), 0) FROM tt_gifts WHERE from_id = ?2 AND day = ?5 AND kind = 'gift') + ?3 <= ${LIMITS.giftsPerDay}
        AND (SELECT COALESCE(SUM(amount), 0) FROM tt_gifts WHERE to_id = ?1 AND day = ?5) + ?3 <= ${LIMITS.receivePerDay}
        AND (SELECT COUNT(*) FROM tt_gifts WHERE to_id = ?1 AND claimed = 0) < ${LIMITS.inbox}`)
      .bind(body.to, me.id, body.amount, sticker, day, now).run();
    if (!r.meta.changes) return fail(409, `That gift could not be sent. You can give ${LIMITS.giftsPerDay} coins a day, and each player can be given ${LIMITS.receivePerDay}.`);
    const s = await db.prepare(`SELECT COALESCE(SUM(amount), 0) AS sent FROM tt_gifts WHERE from_id = ? AND day = ? AND kind = 'gift'`).bind(me.id, day).first();
    return json({ ok: true, sent: s.sent });
  }

  // POST /trades { held: [offer ids this player tried to take] } -> offers to look at, and how this player's own are doing
  if (path === 'trades') {
    const old = now - LIMITS.offerDays * DAY;
    await db.prepare(`UPDATE tt_trades SET state = 'void', done = ? WHERE from_id = ? AND settled = 0 AND state = 'open' AND created <= ?`).bind(now, me.id, old).run();
    const held = [...new Set((Array.isArray(body.held) ? body.held : []).filter(x => typeof x === 'string' && TRADE.test(x)))].slice(0, 8);
    const q = [
      db.prepare(`SELECT t.id, t.give, t.want, t.to_id, t.created, t.from_id, p.name_a, p.name_b FROM tt_trades t JOIN tt_players p ON p.id = t.from_id
        WHERE t.state = 'open' AND t.created > ?1 AND t.from_id <> ?2 AND (t.to_id = '' OR t.to_id = ?2) ORDER BY t.created DESC LIMIT 30`).bind(old, me.id),
      db.prepare('SELECT id, give, want, to_id, state, got, created FROM tt_trades WHERE from_id = ? AND settled = 0 ORDER BY created LIMIT 12').bind(me.id),
    ];
    q.push(
      db.prepare(`SELECT k.trade, k.say, p.name_a, p.name_b FROM tt_talk k JOIN tt_trades t ON t.id = k.trade JOIN tt_players p ON p.id = k.from_id
        WHERE t.state = 'open' AND t.created > ?1 AND (t.to_id = '' OR t.to_id = ?2 OR t.from_id = ?2) ORDER BY k.created DESC LIMIT 120`).bind(old, me.id),
      db.prepare(`SELECT i.id, i.trade, i.give, p.name_a, p.name_b FROM tt_ideas i JOIN tt_trades t ON t.id = i.trade JOIN tt_players p ON p.id = i.from_id
        WHERE t.from_id = ? AND t.state = 'open' AND i.state = 'open' ORDER BY i.created LIMIT 40`).bind(me.id),
      db.prepare('SELECT i.id, i.trade, i.state, i.got, t.state AS ts, t.created AS tc FROM tt_ideas i LEFT JOIN tt_trades t ON t.id = i.trade WHERE i.from_id = ? AND i.settled = 0 ORDER BY i.created LIMIT 20').bind(me.id),
    );
    if (held.length) q.push(db.prepare(`SELECT id, give FROM tt_trades WHERE by_id = ? AND id IN (${held.map(() => '?').join(',')})`).bind(me.id, ...held));
    const [open, mine, talk, ideasIn, ideasMine, took] = await db.batch(q), said = id => talk.results.filter(k => k.trade === id).slice(0, 5).map(k => ({ a: k.name_a, b: k.name_b, say: k.say }));
    if (now % 60 === 0) await db.batch([db.prepare('DELETE FROM tt_ideas WHERE created < ?').bind(now - 40 * DAY), db.prepare('DELETE FROM tt_talk WHERE created < ?').bind(now - 40 * DAY)]);
    if (now % 40 === 0) await db.prepare('DELETE FROM tt_trades WHERE created < ? AND (settled = 1 OR created < ?)').bind(now - 30 * DAY, now - 120 * DAY).run();
    return json({
      open: open.results.map(t => ({ id: t.id, from: t.from_id, a: t.name_a, b: t.name_b, forMe: t.to_id === me.id, give: parse(t.give), want: parse(t.want), talk: said(t.id) })).filter(t => t.give && t.want),
      mine: mine.results.map(t => ({ id: t.id, state: t.state, to: t.to_id, give: parse(t.give), want: parse(t.want), got: t.got ? parse(t.got) : null, talk: said(t.id), ideas: ideasIn.results.filter(i => i.trade === t.id).map(i => ({ id: i.id, a: i.name_a, b: i.name_b, give: parse(i.give) })).filter(i => i.give) })),
      ideas: ideasMine.results.map(i => ({ id: i.id, trade: i.trade, state: i.state === 'yes' ? 'yes' : i.state === 'open' && i.ts === 'open' && i.tc > old ? 'open' : i.state === 'no' ? 'no' : 'gone', got: i.got ? parse(i.got) : null })),
      took: took ? took.results.map(t => ({ id: t.id, give: parse(t.give) })) : [],
    });
  }

  // POST /offer { id, give, want, to } -> leave an offer (the browser makes the id, so a lost reply can be checked later)
  if (path === 'offer') {
    const give = cleanItem(body.give), want = cleanWant(body.want), to = body.to || '';
    if (typeof body.id !== 'string' || !TRADE.test(body.id) || !give || !want || (onlyCoins(give) && onlyCoins(want)) || (to !== '' && (typeof to !== 'string' || !ID.test(to) || to === me.id))) return fail(400, 'Bad request.');
    const r = await db.prepare(`INSERT OR IGNORE INTO tt_trades (id, from_id, to_id, give, want, created)
      SELECT ?1, ?2, ?3, ?4, ?5, ?6
      WHERE (?3 = '' OR EXISTS (SELECT 1 FROM tt_players WHERE id = ?3))
        AND (SELECT COUNT(*) FROM tt_trades WHERE from_id = ?2 AND settled = 0) < ${LIMITS.openOffers}
        AND (SELECT COUNT(*) FROM tt_trades WHERE from_id = ?2 AND created > ?7) < ${LIMITS.offersPerDay}
        AND (SELECT COUNT(*) FROM (SELECT 1 FROM tt_trades WHERE state = 'open' LIMIT ${LIMITS.offersTotal})) < ${LIMITS.offersTotal}`)
      .bind(body.id, me.id, to, JSON.stringify(give), JSON.stringify(want), now, now - DAY).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, `You can have ${LIMITS.openOffers} trades waiting at once.`);
  }

  // POST /accept { id, give } -> take an offer; only the first player gets it
  if (path === 'accept') {
    const give = cleanItem(body.give);
    if (typeof body.id !== 'string' || !TRADE.test(body.id) || !give) return fail(400, 'Bad request.');
    const t = await db.prepare('SELECT give, want FROM tt_trades WHERE id = ?').bind(body.id).first(), want = t && parse(t.want);
    if (!want || !meets(want, give)) return fail(409, 'That trade is not there any more.');
    const r = await db.prepare(`UPDATE tt_trades SET state = 'taken', by_id = ?1, got = ?2, done = ?3
      WHERE id = ?4 AND state = 'open' AND from_id <> ?1 AND (to_id = '' OR to_id = ?1) AND created > ?5
        AND (SELECT COUNT(*) FROM tt_trades WHERE by_id = ?1 AND done > ?6) < ${LIMITS.takesPerDay}`)
      .bind(me.id, JSON.stringify(give), now, body.id, now - LIMITS.offerDays * DAY, now - DAY).run();
    return r.meta.changes ? json({ ok: true, give: parse(t.give) }) : fail(409, 'That trade is not there any more.');
  }

  // POST /talk { trade, say } -> a ready-made comment on someone's offer (one per player)
  if (path === 'talk') {
    const say = int(body.say, 0, TALKS - 1);
    if (typeof body.trade !== 'string' || !TRADE.test(body.trade) || say == null) return fail(400, 'Bad request.');
    const r = await db.prepare(`INSERT INTO tt_talk (trade, from_id, say, created)
      SELECT ?1, ?2, ?3, ?4
      WHERE EXISTS (SELECT 1 FROM tt_trades WHERE id = ?1 AND state = 'open' AND from_id <> ?2 AND (to_id = '' OR to_id = ?2) AND created > ?5)
        AND (SELECT COUNT(*) FROM (SELECT 1 FROM tt_talk WHERE trade = ?1 LIMIT 40)) < 40
      ON CONFLICT (trade, from_id) DO UPDATE SET say = excluded.say, created = excluded.created`)
      .bind(body.trade, me.id, say, now, now - LIMITS.offerDays * DAY).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, 'That offer is not there any more.');
  }

  // POST /idea { id, trade, give } -> what this player would give for someone's offer instead
  if (path === 'idea') {
    const give = cleanItem(body.give);
    if (typeof body.id !== 'string' || !TRADE.test(body.id) || typeof body.trade !== 'string' || !TRADE.test(body.trade) || !give) return fail(400, 'Bad request.');
    const r = await db.prepare(`INSERT OR IGNORE INTO tt_ideas (id, trade, from_id, give, created)
      SELECT ?1, ?2, ?3, ?4, ?5
      WHERE EXISTS (SELECT 1 FROM tt_trades WHERE id = ?2 AND state = 'open' AND from_id <> ?3 AND (to_id = '' OR to_id = ?3) AND created > ?6)
        AND (SELECT COUNT(*) FROM tt_ideas WHERE trade = ?2 AND state = 'open') < 12
        AND (SELECT COUNT(*) FROM tt_ideas WHERE from_id = ?3 AND settled = 0 AND state = 'open') < ${IDEAS_OPEN}
        AND (SELECT COUNT(*) FROM tt_ideas WHERE from_id = ?3 AND created > ?7) < ${IDEAS_PER_DAY}`)
      .bind(body.id, body.trade, me.id, JSON.stringify(give), now, now - LIMITS.offerDays * DAY, now - DAY).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, `That did not work. The offer may be gone, or you already have ${IDEAS_OPEN} ideas waiting.`);
  }

  // POST /answer { id, yes } -> the owner of an offer takes an idea, or turns it down
  if (path === 'answer') {
    if (typeof body.id !== 'string' || !TRADE.test(body.id)) return fail(400, 'Bad request.');
    const i = await db.prepare('SELECT i.trade, i.from_id, i.give, t.give AS offer FROM tt_ideas i JOIN tt_trades t ON t.id = i.trade WHERE i.id = ? AND t.from_id = ?').bind(body.id, me.id).first();
    if (!i) return fail(409, 'That idea is not there any more.');
    if (body.yes !== true) { await db.prepare(`UPDATE tt_ideas SET state = 'no' WHERE id = ? AND state = 'open'`).bind(body.id).run(); return json({ ok: true }); }
    const [a] = await db.batch([
      db.prepare(`UPDATE tt_trades SET state = 'taken', by_id = ?1, got = ?2, done = ?3 WHERE id = ?4 AND from_id = ?5 AND state = 'open' AND created > ?6
        AND EXISTS (SELECT 1 FROM tt_ideas WHERE id = ?7 AND trade = ?4 AND state = 'open')`).bind(i.from_id, i.give, now, i.trade, me.id, now - LIMITS.offerDays * DAY, body.id),
      db.prepare(`UPDATE tt_ideas SET state = 'yes', got = ?1 WHERE id = ?2 AND state = 'open'
        AND EXISTS (SELECT 1 FROM tt_trades WHERE id = ?3 AND state = 'taken' AND by_id = ?4 AND done = ?5)`).bind(i.offer, body.id, i.trade, i.from_id, now),
    ]);
    return a.meta.changes ? json({ ok: true }) : fail(409, 'That idea is not there any more.');
  }

  // POST /unidea { id } -> take back an idea nobody has answered
  if (path === 'unidea') {
    if (typeof body.id !== 'string' || !TRADE.test(body.id)) return fail(400, 'Bad request.');
    const r = await db.prepare(`UPDATE tt_ideas SET state = 'back', settled = 1 WHERE id = ? AND from_id = ? AND state = 'open'`).bind(body.id, me.id).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, 'That idea has been answered already.');
  }

  // POST /cancel { id } -> take back an offer nobody has taken
  if (path === 'cancel') {
    if (typeof body.id !== 'string' || !TRADE.test(body.id)) return fail(400, 'Bad request.');
    const r = await db.prepare(`UPDATE tt_trades SET state = 'void', settled = 1, done = ? WHERE id = ? AND from_id = ? AND state = 'open'`).bind(now, body.id, me.id).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, 'Someone has already taken that trade.');
  }

  // POST /settle { ids } -> this browser has put the results into its save
  if (path === 'settle') {
    const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).filter(x => typeof x === 'string' && TRADE.test(x)))].slice(0, 12);
    if (ids.length) await db.prepare(`UPDATE tt_trades SET settled = 1 WHERE from_id = ? AND state <> 'open' AND id IN (${ids.map(() => '?').join(',')})`).bind(me.id, ...ids).run();
    const ideas = [...new Set((Array.isArray(body.ideas) ? body.ideas : []).filter(x => typeof x === 'string' && TRADE.test(x)))].slice(0, 12);
    if (ideas.length) await db.prepare(`UPDATE tt_ideas SET settled = 1 WHERE from_id = ? AND id IN (${ideas.map(() => '?').join(',')}) AND (state <> 'open' OR NOT EXISTS (SELECT 1 FROM tt_trades t WHERE t.id = tt_ideas.trade AND t.state = 'open'))`).bind(me.id, ...ideas).run();
    return json({ ok: true });
  }

  // POST /leave -> forget this player
  if (path === 'leave') {
    await db.batch([
      db.prepare('DELETE FROM tt_gifts WHERE to_id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_trades WHERE from_id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_ideas WHERE from_id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_talk WHERE from_id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_homes WHERE id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_here WHERE id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_duels WHERE a = ?1 OR b = ?1').bind(me.id),
      db.prepare('DELETE FROM tt_players WHERE id = ?').bind(me.id),
    ]);
    return json({ ok: true });
  }
  return fail(404, 'Unknown request.');
}
