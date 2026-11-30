// /api/kitclash/board* : the Kitclash leaderboard (D1 binding: DB).
//   - Optional: a row is only made when a player joins, and leaving deletes it.
//   - Every browser sends a random device key ("Authorization: Bearer <key>"), stored only as a SHA-256 hash.
//   - No typed text: a name is two list positions; a look is a color number and a helmet word.
//   - Scores come from each player's browser, so they cannot be proved. They may only grow as fast as real play allows.
//   - GET  /board?by=points|streak|ranked  or  /board?by=mode&mode=<minigame>  -> { top, you, total }
//   - POST /board/join, /board/score {a, b, c, k, points, streak, wins, ranks}  -> { id }
//   - POST /board/leave
// Tables: kc_players, kc_ranks.

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: HEADERS });
const fail = (status, error) => json({ error }, status);

const LIMITS = { body: 2_000, newPerDay: 300, players: 20_000, top: 30, gapMs: 5_000, keepMs: 400 * 86_400_000 };
const NAMES = 24; // length of both name lists in public/kitclash/js/board.js
const MODES = new Set(['classic', 'ringout', 'longbow', 'bulwark', 'skybridge', 'alchemy', 'lantern', 'crumble', 'mayhem', 'rumble', 'gauntlet', 'titan']);
const MAX = { points: 5_000_000, streak: 9_999, wins: 1_000_000, rp: 20_000 };
const FIRST = { points: 60_000, streak: 200, rp: 2_400 }; // the most a newcomer may bring along

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS kc_players (
     id TEXT PRIMARY KEY,
     key_hash TEXT NOT NULL UNIQUE,
     a INTEGER NOT NULL, b INTEGER NOT NULL, c INTEGER NOT NULL, k TEXT NOT NULL,
     points INTEGER NOT NULL, streak INTEGER NOT NULL, wins INTEGER NOT NULL, ranked INTEGER NOT NULL,
     created INTEGER NOT NULL, seen INTEGER NOT NULL) WITHOUT ROWID`,
  'CREATE INDEX IF NOT EXISTS kc_players_points ON kc_players (points)',
  'CREATE INDEX IF NOT EXISTS kc_players_streak ON kc_players (streak)',
  'CREATE INDEX IF NOT EXISTS kc_players_ranked ON kc_players (ranked)',
  'CREATE INDEX IF NOT EXISTS kc_players_created ON kc_players (created)',
  `CREATE TABLE IF NOT EXISTS kc_ranks (
     mode TEXT NOT NULL, pid TEXT NOT NULL, rp INTEGER NOT NULL,
     PRIMARY KEY (mode, pid)) WITHOUT ROWID`,
  'CREATE INDEX IF NOT EXISTS kc_ranks_rp ON kc_ranks (mode, rp)',
  'CREATE INDEX IF NOT EXISTS kc_ranks_pid ON kc_ranks (pid)',
  // one time only: the entry left behind by the test after publishing
  `DELETE FROM kc_ranks WHERE pid = 'VEC6C6XZDC'`,
  `DELETE FROM kc_players WHERE id = 'VEC6C6XZDC'`,
];
let schemaReady = null;
function ensureSchema(db) {
  if (!schemaReady) schemaReady = db.batch(SCHEMA.map(s => db.prepare(s))).catch(err => { schemaReady = null; throw err; });
  return schemaReady;
}
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const CHARS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
function randomId() { let out = ''; while (out.length < 10) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 240 && out.length < 10) out += CHARS[b % 30]; return out; }
async function keyOf(request) {
  const m = /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get('authorization') || '');
  return m ? sha256('kitclash-player:' + m[1]) : null;
}
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);

async function readBody(request) {
  if (Number(request.headers.get('content-length') || 0) > LIMITS.body * 2) return null;
  const text = await request.text();
  if (text.length > LIMITS.body) return null;
  try { const j = JSON.parse(text); return j && typeof j === 'object' && !Array.isArray(j) ? j : null; } catch { return null; }
}
function clean(j) {
  const out = { a: int(j.a, 0, NAMES - 1), b: int(j.b, 0, NAMES - 1), c: int(j.c, 0, 15), k: typeof j.k === 'string' && /^[a-z0-9]{2,12}$/.test(j.k) ? j.k : null,
    points: int(j.points, 0, MAX.points), streak: int(j.streak, 0, MAX.streak), wins: int(j.wins, 0, MAX.wins), ranks: {} };
  if (Object.values(out).some(v => v === null)) return null;
  if (j.ranks && typeof j.ranks === 'object') for (const [m, v] of Object.entries(j.ranks).slice(0, 20)) { if (!MODES.has(m)) continue; const n = int(v, 0, MAX.rp); if (n === null) return null; out.ranks[m] = n; }
  return out;
}

async function save(db, key, s, joining) {
  const now = Date.now(), old = await db.prepare('SELECT id, points, streak, wins, seen FROM kc_players WHERE key_hash = ?').bind(key).first();
  if (!old && !joining) return fail(404, 'You are not on the leaderboard.');
  if (!old) {
    const day = await db.prepare('SELECT COUNT(*) AS n FROM kc_players WHERE created > ?').bind(now - 86_400_000).first();
    const all = await db.prepare('SELECT COUNT(*) AS n FROM kc_players').first();
    if (day.n >= LIMITS.newPerDay || all.n >= LIMITS.players) return fail(503, 'The leaderboard is full for today. Try again tomorrow.');
    const id = randomId();
    for (const m of Object.keys(s.ranks)) s.ranks[m] = Math.min(s.ranks[m], FIRST.rp);
    const total = Object.values(s.ranks).reduce((x, y) => x + y, 0);
    await db.batch([
      db.prepare('INSERT INTO kc_players (id, key_hash, a, b, c, k, points, streak, wins, ranked, created, seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, key, s.a, s.b, s.c, s.k, Math.min(s.points, FIRST.points), Math.min(s.streak, FIRST.streak), s.wins, total, now, now),
      ...Object.entries(s.ranks).filter(([, v]) => v > 0).map(([m, v]) => db.prepare('INSERT OR REPLACE INTO kc_ranks (mode, pid, rp) VALUES (?, ?, ?)').bind(m, id, v)),
    ]);
    return json({ id });
  }
  if (!joining && now - old.seen < LIMITS.gapMs) return fail(429, 'Too soon.');
  const secs = (now - old.seen) / 1000, have = {};
  const rows = await db.prepare('SELECT mode, rp FROM kc_ranks WHERE pid = ?').bind(old.id).all();
  for (const r of rows.results || []) have[r.mode] = r.rp;
  const stmts = [];
  let total = 0;
  for (const m of MODES) {
    const was = have[m] || 0, v = s.ranks[m] === undefined ? was : Math.min(s.ranks[m], Math.round(was + 60 + secs * 2)); // about one win every 20 seconds at most
    total += v;
    if (v !== was) stmts.push(db.prepare('INSERT OR REPLACE INTO kc_ranks (mode, pid, rp) VALUES (?, ?, ?)').bind(m, old.id, v));
  }
  const points = Math.min(s.points, Math.round(old.points + 900 + secs * 25)), streak = Math.min(s.streak, Math.round(old.streak + 2 + secs / 15)), wins = Math.min(s.wins, Math.round(old.wins + 2 + secs / 15));
  stmts.push(db.prepare('UPDATE kc_players SET a = ?, b = ?, c = ?, k = ?, points = ?, streak = ?, wins = ?, ranked = ?, seen = ? WHERE id = ?').bind(s.a, s.b, s.c, s.k, points, streak, wins, total, now, old.id));
  await db.batch(stmts);
  return json({ id: old.id });
}

async function list(db, by, mode, key) {
  const cols = 'p.id, p.a, p.b, p.c, p.k', me = key ? await db.prepare('SELECT * FROM kc_players WHERE key_hash = ?').bind(key).first() : null;
  let top, you = null, total;
  if (by === 'mode') {
    top = await db.prepare(`SELECT ${cols}, r.rp AS v FROM kc_ranks r JOIN kc_players p ON p.id = r.pid WHERE r.mode = ? AND r.rp > 0 ORDER BY r.rp DESC LIMIT ?`).bind(mode, LIMITS.top).all();
    total = (await db.prepare('SELECT COUNT(*) AS n FROM kc_ranks WHERE mode = ? AND rp > 0').bind(mode).first()).n;
    if (me) { const r = await db.prepare('SELECT rp FROM kc_ranks WHERE mode = ? AND pid = ?').bind(mode, me.id).first(); if (r && r.rp > 0) you = { v: r.rp, place: 1 + (await db.prepare('SELECT COUNT(*) AS n FROM kc_ranks WHERE mode = ? AND rp > ?').bind(mode, r.rp).first()).n }; }
  } else { // by is one of three fixed column names
    top = await db.prepare(`SELECT ${cols}, p.${by} AS v FROM kc_players p WHERE p.${by} > 0 ORDER BY p.${by} DESC LIMIT ?`).bind(LIMITS.top).all();
    total = (await db.prepare(`SELECT COUNT(*) AS n FROM kc_players WHERE ${by} > 0`).first()).n;
    if (me && me[by] > 0) you = { v: me[by], place: 1 + (await db.prepare(`SELECT COUNT(*) AS n FROM kc_players WHERE ${by} > ?`).bind(me[by]).first()).n };
  }
  return json({ top: (top.results || []).map(r => ({ id: r.id.slice(0, 4), a: r.a, b: r.b, c: r.c, k: r.k, v: r.v, me: !!me && r.id === me.id })), you, total, joined: !!me });
}

export async function board(request, env, path) {
  const db = env.DB;
  if (!db) return fail(503, 'The leaderboard is not set up yet.');
  await ensureSchema(db);
  const key = await keyOf(request);
  if (path === 'board' && request.method === 'GET') {
    const q = new URL(request.url).searchParams, by = q.get('by') || 'points', mode = q.get('mode') || '';
    if (!['points', 'streak', 'ranked', 'mode'].includes(by) || (by === 'mode' && !MODES.has(mode))) return fail(400, 'Bad request.');
    return list(db, by, mode, key);
  }
  if (request.method !== 'POST') return fail(405, 'Unknown request.');
  if (!key) return fail(401, 'Bad request.');
  if (path === 'board/leave') {
    const me = await db.prepare('SELECT id FROM kc_players WHERE key_hash = ?').bind(key).first();
    if (me) await db.batch([db.prepare('DELETE FROM kc_ranks WHERE pid = ?').bind(me.id), db.prepare('DELETE FROM kc_players WHERE id = ?').bind(me.id)]);
    return json({ ok: true });
  }
  if (path !== 'board/join' && path !== 'board/score') return fail(404, 'Unknown request.');
  const body = await readBody(request), s = body && clean(body);
  if (!s) return fail(400, 'Bad request.');
  if (path === 'board/join') { // tidy up rows nobody has touched for over a year
    const gone = Date.now() - LIMITS.keepMs;
    await db.batch([db.prepare('DELETE FROM kc_ranks WHERE pid IN (SELECT id FROM kc_players WHERE seen < ?)').bind(gone), db.prepare('DELETE FROM kc_players WHERE seen < ?').bind(gone)]);
  }
  return save(db, key, s, path === 'board/join');
}
