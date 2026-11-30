// /api/kitclash/* : lets two players of Kitclash find each other for a friend duel (D1 binding: DB).
//   - The game itself runs directly between the two browsers (WebRTC). The server only passes each
//     side's connection details across once, under a room code the host tells the friend.
//   - POST /rooms {offer}            -> { code, key }   (key is the host's secret for reading the answer)
//   - GET  /rooms/<code>             -> { offer }       (only while nobody has answered)
//   - POST /rooms/<code>/answer {answer}                (first answer wins)
//   - GET  /rooms/<code>/answer?key= -> { answer|null } (host only; the room is deleted once it is read)
// Rooms expire after six minutes. Codes and host keys are only stored as SHA-256 hashes.
// No names or accounts. Table: kc_rooms.
// /api/kitclash/board* is the leaderboard: see kitclash-board.js.

import { board } from './kitclash-board.js';

const HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: HEADERS });
const fail = (status, error) => json({ error }, status);

const LIMITS = {
  sdp: 12_000,        // characters of connection details
  body: 14_000,
  rooms: 300,         // rooms open at the same time, everyone together
  lifeMs: 6 * 60_000,
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS kc_rooms (
     code_hash TEXT PRIMARY KEY,
     key_hash TEXT NOT NULL,
     offer TEXT NOT NULL,
     answer TEXT,
     created INTEGER NOT NULL)`,
];
let schemaReady = null;
function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = db.batch(SCHEMA.map(s => db.prepare(s))).catch(err => { schemaReady = null; throw err; });
  }
  return schemaReady;
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// no I, L, O, U, 0 or 1, so codes are easy to read aloud; 8 characters from 30 = about 39 bits, for six minutes
const CHARS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
function randomCode() {
  let out = '';
  while (out.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 240 && out.length < 8) out += CHARS[b % 30];
  return out;
}
const randomKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
const codeHash = code => sha256('kitclash-code:' + code);
const keyHash = key => sha256('kitclash-key:' + key);

const validSdp = s => typeof s === 'string' && s.length > 20 && s.length <= LIMITS.sdp && s.startsWith('v=0');

async function readBody(request) {
  if (Number(request.headers.get('content-length') || 0) > LIMITS.body * 2) return null;
  const text = await request.text();
  if (text.length > LIMITS.body) return null;
  try { const j = JSON.parse(text); return j && typeof j === 'object' ? j : null; } catch { return null; }
}

async function route(request, env, path) {
  const db = env.DB;
  if (!db) return fail(503, 'Friend duels are not set up yet.');
  await ensureSchema(db);
  const method = request.method, oldest = Date.now() - LIMITS.lifeMs;

  if (path === 'rooms' && method === 'POST') {
    const body = await readBody(request);
    if (!body || !validSdp(body.offer)) return fail(400, 'Bad request.');
    await db.prepare('DELETE FROM kc_rooms WHERE created < ?').bind(oldest).run();
    const n = await db.prepare('SELECT COUNT(*) AS n FROM kc_rooms').first();
    if (n.n >= LIMITS.rooms) return fail(503, 'Too many duels are being set up right now. Try again in a minute.');
    const code = randomCode(), key = randomKey();
    await db.prepare('INSERT INTO kc_rooms (code_hash, key_hash, offer, answer, created) VALUES (?, ?, ?, NULL, ?)')
      .bind(await codeHash(code), await keyHash(key), body.offer, Date.now()).run();
    return json({ code, key });
  }

  const m = /^rooms\/([0-9A-Z]{8})(\/answer)?$/.exec(path);
  if (!m) return fail(404, 'Unknown request.');
  const hash = await codeHash(m[1]);

  if (!m[2] && method === 'GET') {
    const row = await db.prepare('SELECT offer FROM kc_rooms WHERE code_hash = ? AND answer IS NULL AND created >= ?').bind(hash, oldest).first();
    return row ? json({ offer: row.offer }) : fail(404, 'No open duel has that code. Check it, or ask for a new one.');
  }
  if (m[2] && method === 'POST') {
    const body = await readBody(request);
    if (!body || !validSdp(body.answer)) return fail(400, 'Bad request.');
    const r = await db.prepare('UPDATE kc_rooms SET answer = ? WHERE code_hash = ? AND answer IS NULL AND created >= ?').bind(body.answer, hash, oldest).run();
    return r.meta && r.meta.changes ? json({ ok: true }) : fail(404, 'Somebody already joined, or the code ran out.');
  }
  if (m[2] && method === 'GET') {
    const key = new URL(request.url).searchParams.get('key') || '';
    if (!/^[0-9a-f]{32}$/.test(key)) return fail(403, 'Not your room.');
    const row = await db.prepare('SELECT answer FROM kc_rooms WHERE code_hash = ? AND key_hash = ? AND created >= ?').bind(hash, await keyHash(key), oldest).first();
    if (!row) return fail(404, 'That room has closed.');
    if (row.answer) await db.prepare('DELETE FROM kc_rooms WHERE code_hash = ?').bind(hash).run();
    return json({ answer: row.answer || null });
  }
  return fail(404, 'Unknown request.');
}

export async function kitclash(request, env, path) {
  try {
    if (path === 'board' || path.startsWith('board/')) return await board(request, env, path);
    return await route(request, env, path);
  } catch (err) {
    console.error('kitclash api error', err && err.stack || err);
    return fail(500, 'Something went wrong on the server. You can still play against bots.');
  }
}
