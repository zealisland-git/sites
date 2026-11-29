// /api/evopets/account/* : optional accounts that keep an EvoPets:World save, so it can be opened on another device.
//   - No email address or other contact details. An account is a user name, and nobody else ever sees that name.
//   - The password never reaches the server. The browser turns it into two keys: one proves who you are (only a salted
//     SHA-256 hash of it is kept here), the other locks the save. The save is encrypted in the browser, so this server
//     can't read it. A recovery code, made in the browser and shown once, can do the same two jobs.
//   - Session tokens are random and kept only as hashes. Ten wrong passwords lock an account for ten minutes.
// Tables: tt_accounts, tt_sessions.

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };
const LIMITS = { body: 190_000, blob: 160_000, accounts: 3_000, newPerDay: 100, sessions: 6, tries: 10, lockMs: 600_000, saveGapMs: 4_000, sessionDays: 400 };
const DAY = 86_400_000;
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS tt_accounts (
     n INTEGER PRIMARY KEY AUTOINCREMENT,
     user TEXT NOT NULL UNIQUE,
     salt TEXT NOT NULL,
     auth_hash TEXT NOT NULL,
     rec_hash TEXT NOT NULL,
     wrap_p TEXT NOT NULL,
     wrap_r TEXT NOT NULL,
     blob TEXT NOT NULL,
     rev INTEGER NOT NULL DEFAULT 1,
     created INTEGER NOT NULL,
     saved INTEGER NOT NULL,
     fails INTEGER NOT NULL DEFAULT 0,
     locked INTEGER NOT NULL DEFAULT 0)`,
  'CREATE INDEX IF NOT EXISTS tt_accounts_created ON tt_accounts (created)',
  `CREATE TABLE IF NOT EXISTS tt_sessions (
     token_hash TEXT PRIMARY KEY,
     acct INTEGER NOT NULL,
     created INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS tt_sessions_acct ON tt_sessions (acct, created)',
];
let ready = null;
const ensure = db => ready || (ready = db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { ready = null; throw e; }));
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_HEADERS });
const fail = (status, error, more) => json({ error, ...more }, status);
const hex = u8 => [...u8].map(b => b.toString(16).padStart(2, '0')).join('');
const sha = async t => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const USER = /^[a-z0-9_]{3,16}$/, KEY = /^[0-9a-f]{64}$/, B64 = /^[A-Za-z0-9+/]+={0,2}$/, TOKEN = /^[0-9a-f]{48}$/;
const b64 = (v, max) => (typeof v === 'string' && v.length >= 8 && v.length <= max && B64.test(v) ? v : null);

async function body(request) {
  if (Number(request.headers.get('content-length') || 0) > LIMITS.body) return null;
  const t = await request.text(); if (t.length > LIMITS.body) return null;
  try { const b = JSON.parse(t); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
}
async function newSession(db, acct, now) {
  const token = random(24);
  await db.batch([
    db.prepare('INSERT INTO tt_sessions (token_hash, acct, created) VALUES (?, ?, ?)').bind(await sha('tt-session:' + token), acct, now),
    db.prepare('DELETE FROM tt_sessions WHERE acct = ?1 AND (created < ?3 OR token_hash NOT IN (SELECT token_hash FROM tt_sessions WHERE acct = ?1 ORDER BY created DESC LIMIT ?2))').bind(acct, LIMITS.sessions, now - LIMITS.sessionDays * DAY),
  ]);
  return token;
}
// checks a password key or recovery key, counting wrong tries
async function check(db, user, key, column, now) {
  const a = await db.prepare('SELECT n, salt, auth_hash, rec_hash, fails, locked FROM tt_accounts WHERE user = ?').bind(user).first();
  if (!a) return { error: fail(401, 'That user name and password do not match.') };
  if (a.locked > now) return { error: fail(429, `Too many tries. Please wait ${Math.ceil((a.locked - now) / 60_000)} minutes.`) };
  if (await sha(a.salt + ':' + column + ':' + key) !== a[column]) {
    const f = a.fails + 1; await db.prepare('UPDATE tt_accounts SET fails = ?, locked = ? WHERE n = ?').bind(f >= LIMITS.tries ? 0 : f, f >= LIMITS.tries ? now + LIMITS.lockMs : 0, a.n).run();
    return { error: fail(401, column === 'rec_hash' ? 'That user name and recovery code do not match.' : 'That user name and password do not match.') };
  }
  if (a.fails) await db.prepare('UPDATE tt_accounts SET fails = 0, locked = 0 WHERE n = ?').bind(a.n).run();
  return { a };
}

export async function accounts(request, env, path) {
  const db = env.DB;
  if (!db) return fail(503, 'Accounts are not set up yet.');
  if (request.method !== 'POST') return fail(405, 'Unknown request.');
  const b = await body(request);
  if (!b) return fail(400, 'Bad request.');
  await ensure(db);
  const now = Date.now(), user = typeof b.user === 'string' ? b.user.toLowerCase() : '';

  // POST account/signup { user, auth, rec, wrapP, wrapR, blob }
  if (path === 'signup') {
    const wrapP = b64(b.wrapP, 400), wrapR = b64(b.wrapR, 400), blob = b64(b.blob, LIMITS.blob);
    if (!USER.test(user)) return fail(400, 'A user name has 3 to 16 letters, numbers or underscores.');
    if (!KEY.test(b.auth || '') || !KEY.test(b.rec || '') || !wrapP || !wrapR || !blob) return fail(400, 'Bad request.');
    const room = await db.prepare('SELECT (SELECT COUNT(*) FROM (SELECT 1 FROM tt_accounts WHERE created > ?1 LIMIT ?2)) AS fresh, (SELECT COUNT(*) FROM tt_accounts) AS total').bind(now - DAY, LIMITS.newPerDay).first();
    if (room.fresh >= LIMITS.newPerDay || room.total >= LIMITS.accounts) return fail(503, 'No more accounts can be made today. Try again tomorrow.');
    const salt = random(16);
    const r = await db.prepare('INSERT OR IGNORE INTO tt_accounts (user, salt, auth_hash, rec_hash, wrap_p, wrap_r, blob, rev, created, saved) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)')
      .bind(user, salt, await sha(salt + ':auth_hash:' + b.auth), await sha(salt + ':rec_hash:' + b.rec), wrapP, wrapR, blob, now, now).run();
    if (!r.meta.changes) return fail(409, 'That user name is taken. Try another one.');
    const a = await db.prepare('SELECT n FROM tt_accounts WHERE user = ?').bind(user).first();
    return json({ token: await newSession(db, a.n, now), rev: 1 });
  }

  // POST account/signin { user, auth } -> a session, and the locked save
  if (path === 'signin') {
    if (!USER.test(user) || !KEY.test(b.auth || '')) return fail(400, 'Bad request.');
    const c = await check(db, user, b.auth, 'auth_hash', now); if (c.error) return c.error;
    const s = await db.prepare('SELECT wrap_p, blob, rev, saved FROM tt_accounts WHERE n = ?').bind(c.a.n).first();
    return json({ token: await newSession(db, c.a.n, now), wrapP: s.wrap_p, blob: s.blob, rev: s.rev, saved: s.saved });
  }

  // POST account/recover { user, rec } -> the save key, locked with the recovery code
  if (path === 'recover') {
    if (!USER.test(user) || !KEY.test(b.rec || '')) return fail(400, 'Bad request.');
    const c = await check(db, user, b.rec, 'rec_hash', now); if (c.error) return c.error;
    const s = await db.prepare('SELECT wrap_r FROM tt_accounts WHERE n = ?').bind(c.a.n).first();
    return json({ wrapR: s.wrap_r });
  }
  // POST account/reset { user, rec, auth, wrapP } -> a new password; every other device is signed out
  if (path === 'reset') {
    const wrapP = b64(b.wrapP, 400);
    if (!USER.test(user) || !KEY.test(b.rec || '') || !KEY.test(b.auth || '') || !wrapP) return fail(400, 'Bad request.');
    const c = await check(db, user, b.rec, 'rec_hash', now); if (c.error) return c.error;
    await db.batch([
      db.prepare('UPDATE tt_accounts SET auth_hash = ?, wrap_p = ? WHERE n = ?').bind(await sha(c.a.salt + ':auth_hash:' + b.auth), wrapP, c.a.n),
      db.prepare('DELETE FROM tt_sessions WHERE acct = ?').bind(c.a.n),
    ]);
    const s = await db.prepare('SELECT blob, rev, saved FROM tt_accounts WHERE n = ?').bind(c.a.n).first();
    return json({ token: await newSession(db, c.a.n, now), blob: s.blob, rev: s.rev, saved: s.saved });
  }

  // everything else needs a session
  const m = /^Bearer\s+(\S+)$/.exec(request.headers.get('authorization') || '');
  if (!m || !TOKEN.test(m[1])) return fail(401, 'Please sign in again.');
  const th = await sha('tt-session:' + m[1]);
  const me = await db.prepare('SELECT a.n, a.user, a.salt, a.rev, a.saved FROM tt_sessions s JOIN tt_accounts a ON a.n = s.acct WHERE s.token_hash = ? AND s.created > ?').bind(th, now - LIMITS.sessionDays * DAY).first();
  if (!me) return fail(401, 'Please sign in again.');

  if (path === 'info') return json({ user: me.user, rev: me.rev, saved: me.saved });
  if (path === 'load') { const s = await db.prepare('SELECT blob, rev, saved FROM tt_accounts WHERE n = ?').bind(me.n).first(); return json(s); }

  // POST account/save { rev, blob } -> kept only if this device has the newest save, unless force is the newest rev
  if (path === 'save') {
    const blob = b64(b.blob, LIMITS.blob);
    if (!blob || !Number.isInteger(b.rev)) return fail(400, 'That save is too big.');
    if (b.rev !== me.rev) return fail(409, 'This account was played on another device.', { rev: me.rev, saved: me.saved });
    if (now - me.saved < LIMITS.saveGapMs) return json({ rev: me.rev, saved: me.saved, skipped: true });
    const r = await db.prepare('UPDATE tt_accounts SET blob = ?, rev = rev + 1, saved = ? WHERE n = ? AND rev = ?').bind(blob, now, me.n, b.rev).run();
    if (!r.meta.changes) return fail(409, 'This account was played on another device.', { rev: me.rev + 1, saved: now });
    return json({ rev: b.rev + 1, saved: now });
  }

  if (path === 'signout') { await db.prepare('DELETE FROM tt_sessions WHERE token_hash = ?').bind(th).run(); return json({ ok: true }); }

  // POST account/password { auth, next, wrapP } -> other devices are signed out
  if (path === 'password') {
    const wrapP = b64(b.wrapP, 400);
    if (!KEY.test(b.auth || '') || !KEY.test(b.next || '') || !wrapP) return fail(400, 'Bad request.');
    const c = await check(db, me.user, b.auth, 'auth_hash', now); if (c.error) return c.error;
    await db.batch([
      db.prepare('UPDATE tt_accounts SET auth_hash = ?, wrap_p = ? WHERE n = ?').bind(await sha(me.salt + ':auth_hash:' + b.next), wrapP, me.n),
      db.prepare('DELETE FROM tt_sessions WHERE acct = ? AND token_hash <> ?').bind(me.n, th),
    ]);
    return json({ ok: true });
  }

  // POST account/delete { auth } -> the account and its save are gone
  if (path === 'delete') {
    if (!KEY.test(b.auth || '')) return fail(400, 'Bad request.');
    const c = await check(db, me.user, b.auth, 'auth_hash', now); if (c.error) return c.error;
    await db.batch([db.prepare('DELETE FROM tt_sessions WHERE acct = ?').bind(me.n), db.prepare('DELETE FROM tt_accounts WHERE n = ?').bind(me.n)]);
    return json({ ok: true });
  }
  return fail(404, 'Unknown request.');
}
