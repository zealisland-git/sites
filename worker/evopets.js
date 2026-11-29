// /api/evopets/* : lets EvoPets:World players visit, pat, gift coins to and trade with each other (D1 binding: DB).
//   - Optional: the game works fully without it. A player row is only made when someone joins the Town Square.
//   - Every browser sends a random device key ("Authorization: Bearer <key>"), stored only as a SHA-256 hash.
//   - No typed text is stored or shared. A nickname is two list positions, a gift message is a sticker number,
//     and a pet look is checked field by field. Other players can see only those.
//   - A player's public id doubles as their friend code. It gives no access to anything.
//   - Coins live in each browser's own save, so gift sizes and daily totals are capped here.
//   - Trades are offers left at the Trading Post. Each browser takes the item out of its own save first; the server only
//     makes sure that one offer is taken once. A traded pet travels without its name.
// Tables: tt_players, tt_gifts, tt_trades (named when the game was called Tumbletail).

import { accounts } from './evopets-accounts.js';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
};
const LIMITS = {
  bodyBytes: 4_000,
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
};
const AMOUNTS = [10, 25, 50, 100];
const TRADE_COINS = [50, 100, 250, 500, 1000, 2500, 5000];
const PAT_COINS = 5, NAMES = 20, STICKERS = 6;
const DAY = 86_400_000;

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
];
let schemaReady = null;
function ensureSchema(db) {
  if (!schemaReady) schemaReady = db.batch(SCHEMA.map(s => db.prepare(s))).catch(err => { schemaReady = null; throw err; });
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
  for (const k of ['pattern', 'style']) if (word(l[k])) out.look[k] = l[k];
  const dy = v.dye && typeof v.dye === 'object' ? v.dye : {};
  for (const k of ['head', 'face', 'neck', 'body', 'back', 'feet', 'tail']) if (word(w[k])) { out.wear[k] = w[k]; if (typeof dy[k] === 'string' && COLOR.test(dy[k])) out.dye[k] = dy[k]; }
  if (Array.isArray(v.au) && v.au.length === 3 && v.au.every(x => int(x, 0, 4) != null)) out.au = [...v.au];
  return JSON.stringify(out);
}
// What can change hands: a pet (never its name), an outfit, or a fixed number of coins.
function cleanItem(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  if (v.k === 'coins') return TRADE_COINS.includes(v.n) ? { k: 'coins', n: v.n } : null;
  if (v.k === 'wear') return word(v.id) ? { k: 'wear', id: v.id } : null;
  if (v.k !== 'pet' || !word(v.species)) return null;
  const l = JSON.parse(cleanLook(v)), t = v.tricks && typeof v.tricks === 'object' && !Array.isArray(v.tricks) ? v.tricks : {}, tricks = {};
  for (const k of Object.keys(t).slice(0, 12)) if (word(k) && int(t[k], 1, 60)) tricks[k] = t[k];
  return { k: 'pet', species: l.species, stage: l.stage, breed: l.breed, rad: l.rad, xp: int(v.xp, 0, 100_000) || 0, look: l.look, tricks };
}
function cleanWant(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  if (v.k === 'pet') return word(v.species) ? { k: 'pet', species: v.species } : null;
  return cleanItem(v);
}
const meets = (want, give) => want.k === give.k && (want.k === 'pet' ? want.species === give.species : want.k === 'wear' ? want.id === give.id : want.n === give.n);
const parse = t => { try { return JSON.parse(t); } catch { return null; } };
const publicCard = (r, now) => {
  let look = null; try { look = JSON.parse(r.look); } catch { look = null; }
  return { id: r.id, a: r.name_a, b: r.name_b, look, ago: Math.max(0, Math.round((now - r.seen) / 60_000)) };
};

async function readBody(request) {
  if (Number(request.headers.get('content-length') || 0) > LIMITS.bodyBytes) return null;
  const text = await request.text();
  if (text.length > LIMITS.bodyBytes) return null;
  try { const b = JSON.parse(text); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
}

export async function evopets(request, env, path) {
  if (path.startsWith('account/')) return accounts(request, env, path.slice(8));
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
    const ack = (Array.isArray(body.ack) ? body.ack : []).filter(x => int(x, 1, Number.MAX_SAFE_INTEGER)).slice(0, 30);
    if (ack.length) await db.prepare(`UPDATE tt_gifts SET claimed = 1 WHERE to_id = ? AND claimed = 0 AND id IN (${ack.map(() => '?').join(',')})`).bind(me.id, ...ack).run();
    // now and then, clear out old presents
    if (now % 40 === 0) await db.prepare('DELETE FROM tt_gifts WHERE created < ?').bind(now - 30 * DAY).run();

    const friends = [...new Set((Array.isArray(body.friends) ? body.friends : []).filter(x => typeof x === 'string' && ID.test(x)))].slice(0, 20);
    const q = [
      db.prepare('SELECT g.id, g.kind, g.amount, g.sticker, p.name_a, p.name_b FROM tt_gifts g LEFT JOIN tt_players p ON p.id = g.from_id WHERE g.to_id = ? AND g.claimed = 0 ORDER BY g.id LIMIT 30').bind(me.id),
      db.prepare('SELECT id, name_a, name_b, look, seen FROM tt_players WHERE seen > ? AND id <> ? ORDER BY seen DESC LIMIT 12').bind(now - 14 * DAY, me.id),
      db.prepare(`SELECT COALESCE(SUM(amount), 0) AS sent FROM tt_gifts WHERE from_id = ? AND day = ? AND kind = 'gift'`).bind(me.id, day),
    ];
    if (friends.length) q.push(db.prepare(`SELECT id, name_a, name_b, look, seen FROM tt_players WHERE id IN (${friends.map(() => '?').join(',')})`).bind(...friends));
    const [inbox, players, sent, fr] = await db.batch(q);
    return json({
      me: { id: me.id }, sent: sent.results[0].sent, limit: LIMITS.giftsPerDay,
      inbox: inbox.results.map(g => ({ id: g.id, kind: g.kind, amount: g.amount, sticker: g.sticker, a: g.name_a || 0, b: g.name_b || 0 })),
      players: players.results.map(r => publicCard(r, now)),
      friends: fr ? fr.results.map(r => publicCard(r, now)) : [],
    });
  }

  if (!me) return fail(403, 'Join the Town Square first.');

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
    if (held.length) q.push(db.prepare(`SELECT id, give FROM tt_trades WHERE by_id = ? AND id IN (${held.map(() => '?').join(',')})`).bind(me.id, ...held));
    const [open, mine, took] = await db.batch(q);
    if (now % 40 === 0) await db.prepare('DELETE FROM tt_trades WHERE created < ? AND (settled = 1 OR created < ?)').bind(now - 30 * DAY, now - 120 * DAY).run();
    return json({
      open: open.results.map(t => ({ id: t.id, from: t.from_id, a: t.name_a, b: t.name_b, forMe: t.to_id === me.id, give: parse(t.give), want: parse(t.want) })).filter(t => t.give && t.want),
      mine: mine.results.map(t => ({ id: t.id, state: t.state, to: t.to_id, give: parse(t.give), want: parse(t.want), got: t.got ? parse(t.got) : null })),
      took: took ? took.results.map(t => ({ id: t.id, give: parse(t.give) })) : [],
    });
  }

  // POST /offer { id, give, want, to } -> leave an offer (the browser makes the id, so a lost reply can be checked later)
  if (path === 'offer') {
    const give = cleanItem(body.give), want = cleanWant(body.want), to = body.to || '';
    if (typeof body.id !== 'string' || !TRADE.test(body.id) || !give || !want || (give.k === 'coins' && want.k === 'coins') || (to !== '' && (typeof to !== 'string' || !ID.test(to) || to === me.id))) return fail(400, 'Bad request.');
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
    return json({ ok: true });
  }

  // POST /leave -> forget this player
  if (path === 'leave') {
    await db.batch([
      db.prepare('DELETE FROM tt_gifts WHERE to_id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_trades WHERE from_id = ?').bind(me.id),
      db.prepare('DELETE FROM tt_players WHERE id = ?').bind(me.id),
    ]);
    return json({ ok: true });
  }
  return fail(404, 'Unknown request.');
}
