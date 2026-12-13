// Battles between two EvoPets:World players in the Arena. evopets.js calls this for POST /duel, with the player already looked up.
//   - Only players who joined the Town Square. No typed text.
//   - { op: 'find', v, f, to? }  look for an opponent (or ask one player). -> a battle that is waiting or has been found, and a pass for the ring
//   - { op: 'look', id, st }     wait a few seconds for somebody to turn up
//   - { op: 'leave', id }        stop waiting.   { op: 'no', id } turn down an invitation
//   - Then both open a WebSocket to /ring?id=...&p=<pass>, and the battle itself is played in evopets-ring.js. The pass is random, works
//     for one side of one battle, and only its hash is stored.
//   - The winner's coins and trophies are kept in each browser's own save, like all coins.
// Table: tt_duels. A row is one battle: st 0 waiting, 1 playing, 2 over, 3 called off. win: 1 = a won, -1 = b won, 2 = a draw.
// fa, fb: the two pets. last: the hashes of the two passes. (r, ma, sa, mb, sb, miss_a, miss_b and due are left over from the battles in turns.)
import { fighterOf } from '../public/evopets-world/js/brawl.js';

const DAY = 86_400_000, FRESH = 13_000, PLAY = 240_000, RULES = 7; // how long a pass works; the version of the game whose battles these are
const MAX_DAY = 500, MAX_MINE = 50; // battles a day, in the whole game and for one player

export const DUEL_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS tt_duels (
     id TEXT PRIMARY KEY,
     a TEXT NOT NULL,
     b TEXT NOT NULL DEFAULT '',
     to_id TEXT NOT NULL DEFAULT '',
     st INTEGER NOT NULL DEFAULT 0,
     fa TEXT NOT NULL,
     fb TEXT NOT NULL DEFAULT '',
     r INTEGER NOT NULL DEFAULT 0,
     ma INTEGER NOT NULL DEFAULT -1,
     sa INTEGER NOT NULL DEFAULT 0,
     mb INTEGER NOT NULL DEFAULT -1,
     sb INTEGER NOT NULL DEFAULT 0,
     miss_a INTEGER NOT NULL DEFAULT 0,
     miss_b INTEGER NOT NULL DEFAULT 0,
     last TEXT NOT NULL DEFAULT '',
     win INTEGER NOT NULL DEFAULT 0,
     due INTEGER NOT NULL DEFAULT 0,
     at INTEGER NOT NULL,
     day INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS tt_duels_st ON tt_duels (st, at)',
  'CREATE INDEX IF NOT EXISTS tt_duels_day ON tt_duels (day)',
];

const fighter = f => JSON.stringify(fighterOf(f)), hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ring:' + t)))].map(x => x.toString(16).padStart(2, '0')).join('');
const parse = t => { try { return JSON.parse(t); } catch { return null; } };
const nap = ms => new Promise(r => setTimeout(r, ms));
const DUEL_ID = /^[0-9a-f]{16}$/;
let count = { day: 0, n: 0, at: 0 };

// what is waiting for this player: an invitation, or somebody looking for anyone (sent along with the positions)
export const waitingFor = (db, id, now) => db.prepare(`SELECT d.id, d.a, d.to_id, p.name_a, p.name_b FROM tt_duels d JOIN tt_players p ON p.id = d.a
  WHERE d.st = 0 AND d.at > ?1 AND d.a <> ?2 AND (d.to_id = ?2 OR d.to_id = '') ORDER BY d.to_id DESC LIMIT 1`).bind(now - FRESH, id);
export const asInvite = r => (r ? { id: r.id, from: r.a, a: r.name_a, b: r.name_b, me: r.to_id !== '' } : undefined);

// who holds this pass? -> { side, f } for the ring, or null
export async function ringSide(db, id, pass) {
  if (!DUEL_ID.test(id || '') || !/^[0-9a-f]{32}$/.test(pass || '')) return null; const d = await db.prepare('SELECT * FROM tt_duels WHERE id = ? AND st = 1 AND at > ?').bind(id, Date.now() - PLAY).first(); if (!d) return null;
  const side = d.last.split(',').indexOf(await hash(pass)); return side < 0 ? null : { side, f: parse(side ? d.fb : d.fa) };
}
export const ringDone = (db, id, win) => db.prepare('UPDATE tt_duels SET st = 2, win = ? WHERE id = ? AND st = 1').bind(win, id).run();

export async function duels(db, me, body, { json, fail, ID, publicCard }) {
  const now = Date.now(), day = Math.floor(now / DAY), get = id => db.prepare('SELECT * FROM tt_duels WHERE id = ?').bind(id).first();
  const view = async (d, pass) => {
    if (!d) return json({ st: 3 }); const side = d.a === me.id ? 0 : 1, out = { id: d.id, st: d.st, side, f: [parse(d.fa), parse(d.fb)], ...(pass ? { pass } : {}) };
    if (d.st === 1) { const p = await db.prepare('SELECT id, name_a, name_b, look, seen FROM tt_players WHERE id = ?').bind(side ? d.a : d.b).first(); if (p) out.who = publicCard(p, now); }
    return json(out);
  };

  if (body.op === 'find') {
    if (!(body.v >= RULES)) return fail(409, 'Battles have changed. Reload the game to battle other players.');
    const to = typeof body.to === 'string' && ID.test(body.to) && body.to !== me.id ? body.to : '', f = fighter(body.f), pass = hex(16), seal = await hash(pass);
    if (count.day !== day || count.at < now - 60_000) { const c = await db.prepare('SELECT COUNT(*) AS n FROM tt_duels WHERE day = ?').bind(day).first(); count = { day, n: c.n, at: now }; if (now % 4 === 0) await db.prepare('DELETE FROM tt_duels WHERE day < ?').bind(day - 1).run(); }
    if (count.n >= MAX_DAY) return fail(429, 'The Arena is full for today. Battle the challengers, and come back tomorrow.');
    const [, mine] = await db.batch([db.prepare('DELETE FROM tt_duels WHERE a = ? AND st = 0').bind(me.id), db.prepare('SELECT COUNT(*) AS n FROM tt_duels WHERE day = ?1 AND (a = ?2 OR b = ?2)').bind(day, me.id)]);
    if (mine.results[0].n >= MAX_MINE) return fail(429, 'That is a lot of battles for one day. Battle the challengers, and come back tomorrow.');
    const w = await db.prepare(`SELECT id FROM tt_duels WHERE st = 0 AND at > ?1 AND a <> ?2 AND (to_id = ?2 OR to_id = '') AND (?3 = '' OR a = ?3) ORDER BY to_id DESC LIMIT 1`).bind(now - FRESH, me.id, to).first();
    if (w) {
      const got = await db.prepare(`UPDATE tt_duels SET b = ?, fb = ?, st = 1, last = last || ',' || ?, at = ? WHERE id = ? AND st = 0`).bind(me.id, f, seal, now, w.id).run();
      if (got.meta.changes) { count.n++; return view(await get(w.id), pass); }
    }
    const id = hex(8);
    await db.prepare('INSERT INTO tt_duels (id, a, to_id, fa, last, at, day) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, me.id, to, f, seal, now, day).run();
    return view(await get(id), pass);
  }

  if (typeof body.id !== 'string' || !DUEL_ID.test(body.id)) return fail(400, 'Bad request.');
  let d = await get(body.id); if (!d) return json({ st: 3 });
  if (body.op === 'no') { if (d.st === 0 && d.to_id === me.id) await db.prepare('UPDATE tt_duels SET st = 3 WHERE id = ? AND st = 0').bind(d.id).run(); return json({ ok: true }); }
  if (d.a !== me.id && d.b !== me.id) return fail(403, 'That is not your battle.');

  if (body.op === 'look') {
    if (d.st === 0) await db.prepare('UPDATE tt_duels SET at = ? WHERE id = ? AND st = 0').bind(now, d.id).run();
    for (let i = 0; i < 5 && d && d.st === 0; i++) { await nap(800); d = await get(body.id); }
    return view(d);
  }
  if (body.op === 'leave') { if (d.st === 0) await db.prepare('DELETE FROM tt_duels WHERE id = ? AND st = 0').bind(d.id).run(); return json({ ok: true }); }
  return fail(400, 'Bad request.');
}
