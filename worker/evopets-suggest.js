// /api/evopets/suggest/* : the suggestion box of EvoPets:World.
//   - A player can send a suggestion or a complaint. New ones are public by default: everyone can read them on the board,
//     say "me too" and report one. Older ones (sent while the box said only the developer reads them) stay private.
//   - Only the game's developer answers yes or no, writes a comment under one, hides or deletes it. The developer is one
//     account: the first one that matches DEV (a hash of its user name) is remembered by its number.
//   - Public text is checked for links, emails, phone numbers and rude words. Three reports hide one until the developer looks.
//   - A sender is a random key made by the game, stored only as a SHA-256 hash. No names, no contact details.
// Tables: tt_suggest, tt_svote, tt_dev (and tt_sessions, tt_accounts from evopets-accounts.js).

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
  // what = 1: "me too", 2: a report
  'CREATE TABLE IF NOT EXISTS tt_svote (id INTEGER NOT NULL, key_hash TEXT NOT NULL, what INTEGER NOT NULL, PRIMARY KEY (id, key_hash, what)) WITHOUT ROWID',
];
// columns added later; an existing table gets them one by one (the error for one that is there already is fine)
const MORE = ['pub INTEGER NOT NULL DEFAULT 0', "reply TEXT NOT NULL DEFAULT ''", 'replied INTEGER NOT NULL DEFAULT 0', 'likes INTEGER NOT NULL DEFAULT 0', 'reports INTEGER NOT NULL DEFAULT 0', 'hidden INTEGER NOT NULL DEFAULT 0', 'seen INTEGER NOT NULL DEFAULT 0'];
let ready = null;
const ensure = db => ready || (ready = (async () => { await db.batch(SCHEMA.map(s => db.prepare(s))); for (const c of MORE) await db.prepare('ALTER TABLE tt_suggest ADD COLUMN ' + c).run().catch(() => {}); await db.prepare('CREATE INDEX IF NOT EXISTS tt_suggest_pub ON tt_suggest (pub, hidden, created)').run(); })().catch(e => { ready = null; throw e; }));
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_HEADERS });
const fail = (status, error) => json({ error }, status);
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const KEY = /^[0-9a-f]{48}$/, int = v => (Number.isInteger(v) && v > 0 ? v : null);
// things that must not be on the public board
const RUDE = /f+[u*#]+c*k|\bfck\b|sh[i1!]+t|b[i1!]+tch|a+s+s+h+o+l+e|\bd[i1]ck|wh[o0]re|\bsl[u]+t|n[i1]+gg|f[a@4]+gg?[o0]?t|retard|c[u]+nt|bastard|\bkys\b|kill (your|ur) ?self|\bstfu\b|\bwtf\b|stupid|idiot|moron|\blosers?\b|shut ?up|\bhate (you|u)\b|dumb ?ass/i;
const PRIVATE = /https?:|www\.|\.(com|net|org|io|gg|co|me|ly|xyz|app)\b|discord|@\w|\b\d[\d\s().-]{6,}\d\b/i;
const joined = t => t.replace(/(?:\b\w\b[\s._*-]+){2,}\b\w\b/g, x => x.replace(/[\s._*-]+/g, '')); // "f u n" -> "fun"
const check = t => (RUDE.test(t) || RUDE.test(joined(t)) ? 'Please keep it kind. That one has a word the board does not allow.' : PRIVATE.test(t) ? 'Please leave out links, emails, user names and phone numbers.' : '');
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
  const COLS = 'id, kind, text, state, created, answered, pub, reply, replied, likes, reports, hidden';
  if (path === 'dev' || path === 'inbox' || path === 'answer' || path === 'hide') {
    if (!await isDev(db, m[1])) return path === 'dev' ? json({ dev: false }) : fail(403, 'Only the developer can do that.');
    const counts = async () => { const o = Object.fromEntries((await db.prepare('SELECT state, COUNT(*) AS n FROM tt_suggest GROUP BY state').all()).results.map(r => [r.state, r.n])); o.flag = (await db.prepare('SELECT COUNT(*) AS n FROM tt_suggest WHERE hidden = 1').first()).n; return o; };
    if (path === 'dev') return json({ dev: true, counts: await counts() });
    if (path === 'inbox') {
      const state = ['open', 'yes', 'no', 'flag'].includes(b.state) ? b.state : 'open';
      const r = state === 'flag' ? await db.prepare(`SELECT ${COLS} FROM tt_suggest WHERE hidden = 1 ORDER BY created DESC LIMIT 100`).all() : await db.prepare(`SELECT ${COLS} FROM tt_suggest WHERE state = ? ORDER BY ${state === 'open' ? 'created' : 'answered DESC'} LIMIT 100`).bind(state).all();
      return json({ dev: true, counts: await counts(), list: r.results });
    }
    const id = int(b.id); if (!id) return fail(400, 'Bad request.');
    if (path === 'hide') { await db.prepare('UPDATE tt_suggest SET hidden = ?, seen = 1 WHERE id = ?').bind(b.hidden ? 1 : 0, id).run(); return json({ ok: true, counts: await counts() }); }
    if (b.state === 'gone') { await db.batch([db.prepare('DELETE FROM tt_suggest WHERE id = ?').bind(id), db.prepare('DELETE FROM tt_svote WHERE id = ?').bind(id)]); }
    else if (['yes', 'no', 'open'].includes(b.state)) await db.prepare('UPDATE tt_suggest SET state = ?, answered = ?, seen = 1 WHERE id = ?').bind(b.state, b.state === 'open' ? 0 : now, id).run();
    else if (typeof b.reply === 'string') { const t = clean(b.reply); await db.prepare('UPDATE tt_suggest SET reply = ?, replied = ?, seen = 1 WHERE id = ?').bind(t, t ? now : 0, id).run(); }
    else return fail(400, 'Bad request.');
    return json({ ok: true, counts: await counts() });
  }

  const key = await sha('tt-suggest:' + m[1]);
  if (path === 'mine') {
    const r = await db.prepare(`SELECT ${COLS} FROM tt_suggest WHERE key_hash = ? ORDER BY created DESC LIMIT 20`).bind(key).all();
    return json({ list: r.results, left: Math.max(0, LIMITS.perDay - r.results.filter(x => x.created > now - DAY).length) });
  }
  // POST suggest/board { show: 'new' | 'top' | 'answered' } -> what everyone can read
  if (path === 'board') {
    const order = b.show === 'top' ? 'likes DESC, created DESC' : b.show === 'answered' ? 'max(answered, replied) DESC' : 'created DESC', where = b.show === 'answered' ? ' AND (answered > 0 OR replied > 0)' : '';
    const r = await db.prepare(`SELECT s.id, s.kind, s.text, s.state, s.created, s.answered, s.reply, s.replied, s.likes, s.key_hash = ?1 AS mine,
        EXISTS (SELECT 1 FROM tt_svote v WHERE v.id = s.id AND v.key_hash = ?1 AND v.what = 1) AS liked,
        EXISTS (SELECT 1 FROM tt_svote v WHERE v.id = s.id AND v.key_hash = ?1 AND v.what = 2) AS flagged
      FROM tt_suggest s WHERE s.pub = 1 AND s.hidden = 0${where} ORDER BY ${order} LIMIT 60`).bind(key).all();
    return json({ list: r.results.map(x => ({ ...x, mine: !!x.mine, liked: !!x.liked, flagged: !!x.flagged })) });
  }
  // POST suggest/vote { id, what: 'like' | 'report' } -> "me too" (again to take it back), or a report
  if (path === 'vote') {
    const id = int(b.id), what = b.what === 'report' ? 2 : b.what === 'like' ? 1 : 0; if (!id || !what) return fail(400, 'Bad request.');
    const row = await db.prepare('SELECT key_hash, pub, hidden, seen FROM tt_suggest WHERE id = ?').bind(id).first(); if (!row || !row.pub || row.hidden) return fail(404, 'That one is not on the board.');
    if (row.key_hash === key) return fail(409, what === 1 ? 'That one is yours.' : 'You can take your own back instead.');
    const had = await db.prepare('SELECT 1 AS x FROM tt_svote WHERE id = ? AND key_hash = ? AND what = ?').bind(id, key, what).first();
    if (what === 1) { await db.batch(had ? [db.prepare('DELETE FROM tt_svote WHERE id = ? AND key_hash = ? AND what = 1').bind(id, key), db.prepare('UPDATE tt_suggest SET likes = max(0, likes - 1) WHERE id = ?').bind(id)] : [db.prepare('INSERT OR IGNORE INTO tt_svote (id, key_hash, what) VALUES (?, ?, 1)').bind(id, key), db.prepare('UPDATE tt_suggest SET likes = likes + 1 WHERE id = ?').bind(id)]); return json({ ok: true, liked: !had }); }
    if (!had) await db.batch([db.prepare('INSERT OR IGNORE INTO tt_svote (id, key_hash, what) VALUES (?, ?, 2)').bind(id, key), db.prepare('UPDATE tt_suggest SET reports = reports + 1, hidden = CASE WHEN reports + 1 >= 3 AND seen = 0 THEN 1 ELSE hidden END WHERE id = ?').bind(id)]);
    return json({ ok: true });
  }
  if (path === 'send') {
    const text = clean(b.text), kind = b.kind === 'complaint' ? 'complaint' : 'idea', pub = b.pub === false ? 0 : 1;
    if (text.length < 5) return fail(400, 'Please write a little more.');
    const bad = pub ? check(text) : ''; if (bad) return fail(400, bad);
    const r = await db.prepare(`INSERT INTO tt_suggest (key_hash, kind, text, created, pub)
      SELECT ?1, ?2, ?3, ?4, ?6
      WHERE (SELECT COUNT(*) FROM tt_suggest WHERE key_hash = ?1 AND created > ?5) < ${LIMITS.perDay}
        AND NOT EXISTS (SELECT 1 FROM tt_suggest WHERE key_hash = ?1 AND text = ?3)
        AND (SELECT COUNT(*) FROM (SELECT 1 FROM tt_suggest WHERE created > ?5 LIMIT ${LIMITS.totalPerDay})) < ${LIMITS.totalPerDay}
        AND (SELECT COUNT(*) FROM tt_suggest) < ${LIMITS.total}`).bind(key, kind, text, now, now - DAY, pub).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, `That could not be sent. You can send ${LIMITS.perDay} a day, and not the same one twice.`);
  }
  // POST suggest/undo { id } -> take back one that has not been answered
  if (path === 'undo') {
    const id = int(b.id); if (!id) return fail(400, 'Bad request.');
    const r = await db.prepare(`DELETE FROM tt_suggest WHERE id = ? AND key_hash = ? AND state = 'open' AND replied = 0`).bind(id, key).run();
    if (r.meta.changes) await db.prepare('DELETE FROM tt_svote WHERE id = ?').bind(id).run();
    return r.meta.changes ? json({ ok: true }) : fail(409, 'That one has been answered already.');
  }
  return fail(404, 'Unknown request.');
}
