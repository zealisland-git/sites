// /api/evopets/suggest/* : the suggestion box of EvoPets:World.
//   - A player can send a suggestion or a complaint, and see only their own and what was answered.
//   - Only the game's developer sees them all and can answer yes or no. The developer is one account: the first one that
//     matches DEV (a hash of its user name) is remembered by its number, so a later account with that name gets nothing.
//   - A sender is a random key made by the game, stored only as a SHA-256 hash. No names, no contact details.
// Tables: tt_suggest, tt_dev (and tt_sessions, tt_accounts from evopets-accounts.js).

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };
const DEV = '672493bb9fcdf45a9278974ce3a8bfa5e154d249a6c1d7bc19efbc8b772a0f66';
const LIMITS = { body: 2_000, text: 300, perDay: 3, totalPerDay: 150, total: 5_000, sessionDays: 400 }, DAY = 86_400_000;
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS tt_suggest (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     key_hash TEXT NOT NULL,
     kind TEXT NOT NULL,
     text TEXT NOT NULL,
     state TEXT NOT NULL DEFAULT 'open',
     created INTEGER NOT NULL,
     answered INTEGER NOT NULL DEFAULT 0)`,
  'CREATE INDEX IF NOT EXISTS tt_suggest_key ON tt_suggest (key_hash, created)',
  'CREATE INDEX IF NOT EXISTS tt_suggest_state ON tt_suggest (state, created)',
  'CREATE TABLE IF NOT EXISTS tt_dev (k TEXT PRIMARY KEY, acct INTEGER NOT NULL) WITHOUT ROWID',
];
let ready = null;
const ensure = db => ready || (ready = db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { ready = null; throw e; }));
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_HEADERS });
const fail = (status, error) => json({ error }, status);
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const KEY = /^[0-9a-f]{48}$/, int = v => (Number.isInteger(v) && v > 0 ? v : null);
const clean = v => (typeof v === 'string' ? v.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LIMITS.text) : '');

// is this account session the developer's?
async function isDev(db, token) {
  const a = await db.prepare('SELECT a.n, a.user FROM tt_sessions s JOIN tt_accounts a ON a.n = s.acct WHERE s.token_hash = ? AND s.created > ?').bind(await sha('tt-session:' + token), Date.now() - LIMITS.sessionDays * DAY).first().catch(() => null);
  if (!a || await sha('evopets-dev:' + a.user) !== DEV) return false;
  await db.prepare(`INSERT OR IGNORE INTO tt_dev (k, acct) VALUES ('dev', ?)`).bind(a.n).run();
  const d = await db.prepare(`SELECT acct FROM tt_dev WHERE k = 'dev'`).first();
  return !!d && d.acct === a.n;
}

export async function suggest(request, env, path) {
  const db = env.DB;
  if (!db) return fail(503, 'The suggestion box is not set up yet.');
  if (request.method !== 'POST') return fail(405, 'Unknown request.');
  const m = /^Bearer\s+(\S+)$/.exec(request.headers.get('authorization') || '');
  if (!m || !KEY.test(m[1])) return fail(401, 'Missing key.');
  if (Number(request.headers.get('content-length') || 0) > LIMITS.body) return fail(400, 'That is too long.');
  let b; try { const t = await request.text(); b = t.length <= LIMITS.body ? JSON.parse(t) : null; } catch { b = null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return fail(400, 'Bad request.');
  await ensure(db);
  const now = Date.now();

  // the developer's side (the key is an account session)
  if (path === 'dev' || path === 'inbox' || path === 'answer') {
    if (!await isDev(db, m[1])) return path === 'dev' ? json({ dev: false }) : fail(403, 'Only the developer can do that.');
    const counts = async () => Object.fromEntries((await db.prepare('SELECT state, COUNT(*) AS n FROM tt_suggest GROUP BY state').all()).results.map(r => [r.state, r.n]));
    if (path === 'dev') return json({ dev: true, counts: await counts() });
    if (path === 'inbox') {
      const state = ['open', 'yes', 'no'].includes(b.state) ? b.state : 'open';
      const r = await db.prepare(`SELECT id, kind, text, state, created, answered FROM tt_suggest WHERE state = ? ORDER BY ${state === 'open' ? 'created' : 'answered DESC'} LIMIT 100`).bind(state).all();
      return json({ dev: true, counts: await counts(), list: r.results });
    }
    const id = int(b.id); if (!id) return fail(400, 'Bad request.');
    if (b.state === 'gone') await db.prepare('DELETE FROM tt_suggest WHERE id = ?').bind(id).run();
    else if (['yes', 'no', 'open'].includes(b.state)) await db.prepare('UPDATE tt_suggest SET state = ?, answered = ? WHERE id = ?').bind(b.state, b.state === 'open' ? 0 : now, id).run();
    else return fail(400, 'Bad request.');
    return json({ ok: true, counts: await counts() });
  }

  const key = await sha('tt-suggest:' + m[1]);
  if (path === 'mine') {
    const r = await db.prepare('SELECT id, kind, text, state, created, answered FROM tt_suggest WHERE key_hash = ? ORDER BY created DESC LIMIT 20').bind(key).all();
    return json({ list: r.results, left: Math.max(0, LIMITS.perDay - r.results.filter(x => x.created > now - DAY).length) });
  }
  if (path === 'send') {
    const text = clean(b.text), kind = b.kind === 'complaint' ? 'complaint' : 'idea';
    if (text.length < 5) return fail(400, 'Please write a little more.');
    const r = await db.prepare(`INSERT INTO tt_suggest (key_hash, kind, text, created)
      SELECT ?1, ?2, ?3, ?4
      WHERE (SELECT COUNT(*) FROM tt_suggest WHERE key_hash = ?1 AND created > ?5) < ${LIMITS.perDay}
        AND NOT EXISTS (SELECT 1 FROM tt_suggest WHERE key_hash = ?1 AND text = ?3)
        AND (SELECT COUNT(*) FROM (SELECT 1 FROM tt_suggest WHERE created > ?5 LIMIT ${LIMITS.totalPerDay})) < ${LIMITS.totalPerDay}
        AND (SELECT COUNT(*) FROM tt_suggest) < ${LIMITS.total}`).bind(key, kind, text, now, now - DAY).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, `That could not be sent. You can send ${LIMITS.perDay} a day, and not the same one twice.`);
  }
  // POST suggest/undo { id } -> take back one that has not been answered
  if (path === 'undo') {
    const id = int(b.id); if (!id) return fail(400, 'Bad request.');
    const r = await db.prepare(`DELETE FROM tt_suggest WHERE id = ? AND key_hash = ? AND state = 'open'`).bind(id, key).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, 'That one has been answered already.');
  }
  return fail(404, 'Unknown request.');
}
