// Battles between two EvoPets:World players in the Arena. evopets.js calls this for POST /duel, with the player already looked up.
//   - Only players who joined the Town Square. No typed text: a battle is four kinds of move and how well each was timed.
//   - { op: 'find', f, to? }    look for an opponent (or ask one player). -> a battle that is waiting or already started
//   - { op: 'look', id, st, r } wait a few seconds for something to happen in it
//   - { op: 'move', id, r, m, s, p } play a move (p: 1 or 2 plays an Arena power with it). Nobody can see it until both players have moved
//   - { op: 'leave', id }       stop waiting, or give up.   { op: 'no', id } turn down an invitation
//   - The winner's coins and trophies are kept in each browser's own save, like all coins.
// Table: tt_duels. A row is one battle: st 0 waiting, 1 playing, 2 over, 3 called off. win: 1 = a won, -1 = b won, 2 = a draw.
const DAY = 86_400_000, FRESH = 13_000, TURN = 17_000, FIRST = 26_000;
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

// ---- the rules: the same as in public/evopets-world/js/battle.js --------------------------------
const HP = 100, ROUNDS = 12, STARS = 3;
const hit = (x, y, s, trick) => (18 + x.atk * 0.9 + x.lv * 0.6) * (0.6 + 0.006 * s) * (1 - y.def * 0.02) * (trick ? 1 + 0.03 * x.tk : 1);
const GRID = [
  [[0.6, 0.6, 0], [0.15, 0.5, -1], [1, 0, 1], [0.5, 1.6, -1]],
  [[0.5, 0.15, 1], [0, 0, 0], [0, 0.9, -1], [0, 0.7, -1]],
  [[0, 1, -1], [0.9, 0, 1], [0.35, 0.35, 0], [0, 1.6, -1]],
  [[1.6, 0.5, 1], [0.7, 0, 1], [1.6, 0, 1], [1.1, 1.1, 0]],
];
// an Arena power is used up when it is played. f.pw: the numbers of the two powers this pet brought; k: 0 = none, 1 = the first, 2 = the second
const take = (f, k) => { const n = (k && f.pw && f.pw[k - 1]) || 0; if (n) { f.pw = [...f.pw]; f.pw[k - 1] = 0; } return n; };
function clash(a, b, ma, sa, mb, sb, ka = 0, kb = 0) {
  if (ma === 3 && a.en < STARS) ma = 0; if (mb === 3 && b.en < STARS) mb = 0; const na = take(a, ka), nb = take(b, kb);
  const [pa, pb, top] = GRID[ma][mb]; let toB = hit(a, b, sa, ma === 2) * pa, toA = hit(b, a, sb, mb === 2) * pb;
  // Arena powers
  if (na === 1) toB *= 1.8; if (nb === 1) toA *= 1.8; if (na === 4) toB += 14; if (nb === 4) toA += 14; if (na === 10) toB += 24; if (nb === 10) toA += 24;
  { const ba = na === 7 ? toA / 2 : 0, bb = nb === 7 ? toB / 2 : 0; toA += bb - ba; toB += ba - bb; } if (na === 2) toA *= 0.3; if (nb === 2) toB *= 0.3; if (na === 9) toA = 0; if (nb === 9) toB = 0;
  toA = Math.round(toA); toB = Math.round(toB); if (na === 3) a.hp = Math.min(HP, a.hp + 20); if (nb === 3) b.hp = Math.min(HP, b.hp + 20);
  a.hp = Math.max(0, a.hp - toA); b.hp = Math.max(0, b.hp - toB); if (na === 8 && a.hp > 0) a.hp = Math.min(HP, a.hp + Math.round(toB / 2)); if (nb === 8 && b.hp > 0) b.hp = Math.min(HP, b.hp + Math.round(toA / 2));
  const steal = (x, y, m, n, w) => { if (w > 0 && m === 2 && n === 1 && y.en > 0) { y.en--; x.en++; } }; steal(a, b, ma, mb, top); steal(b, a, mb, ma, -top);
  a.en = ma === 3 ? 0 : Math.min(STARS, a.en + 1 + (top > 0 ? 1 : 0)); b.en = mb === 3 ? 0 : Math.min(STARS, b.en + 1 + (top < 0 ? 1 : 0));
  if (na === 5) a.en = Math.min(STARS, a.en + 2); if (nb === 5) b.en = Math.min(STARS, b.en + 2); if (na === 6) b.en = 0; if (nb === 6) a.en = 0;
  return [toA, toB, top, ma, mb, na, nb];
}
const over = (a, b, r) => (a.hp <= 0 && b.hp <= 0 ? 2 : b.hp <= 0 ? 1 : a.hp <= 0 ? -1 : r < ROUNDS ? 0 : a.hp > b.hp ? 1 : a.hp < b.hp ? -1 : 2);

const num = (v, lo, hi) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v)) : lo), word = v => (typeof v === 'string' && /^[a-z]{2,12}$/.test(v) ? v : '');
const fighter = f => { const o = f && typeof f === 'object' ? f : {}; return JSON.stringify({ hp: HP, en: 0, atk: num(o.atk, 0, 12), def: num(o.def, 0, 8), lv: num(o.lv, 1, 7), tk: num(o.tk, 0, 8), w: word(o.w), s: word(o.s), pw: [0, 1].map(i => (Array.isArray(o.pw) ? num(o.pw[i], 0, 10) : 0)).map((n, i, l) => (i && n === l[0] ? 0 : n)) }); };
const parse = t => { try { return JSON.parse(t); } catch { return null; } };
const nap = ms => new Promise(r => setTimeout(r, ms));
const DUEL_ID = /^[0-9a-f]{16}$/;
let count = { day: 0, n: 0, at: 0 };

// what is waiting for this player: an invitation, or somebody looking for anyone (sent along with the positions)
export const waitingFor = (db, id, now) => db.prepare(`SELECT d.id, d.a, d.to_id, p.name_a, p.name_b FROM tt_duels d JOIN tt_players p ON p.id = d.a
  WHERE d.st = 0 AND d.at > ?1 AND d.a <> ?2 AND (d.to_id = ?2 OR d.to_id = '') ORDER BY d.to_id DESC LIMIT 1`).bind(now - FRESH, id);
export const asInvite = r => (r ? { id: r.id, from: r.a, a: r.name_a, b: r.name_b, me: r.to_id !== '' } : undefined);

export async function duels(db, me, body, { json, fail, ID, publicCard }) {
  const now = Date.now(), day = Math.floor(now / DAY), get = id => db.prepare('SELECT * FROM tt_duels WHERE id = ?').bind(id).first();
  // works out the round when both have moved, or when time is up
  async function settle(d) {
    const t = Date.now(); if (!d || d.st !== 1 || ((d.ma < 0 || d.mb < 0) && t < d.due)) return d;
    const a = parse(d.fa), b = parse(d.fb), xa = d.ma < 0 ? d.miss_a + 1 : 0, xb = d.mb < 0 ? d.miss_b + 1 : 0; let st = 1, win = 0, last;
    if (xa > 1 || xb > 1) { st = 2; win = xa > 1 && xb > 1 ? 2 : xa > 1 ? -1 : 1; last = { r: d.r, left: win }; }
    else { // a stored move is the move (0 to 3), plus 4 or 8 when the first or second Arena power goes with it
      const A0 = Math.max(0, d.ma), B0 = Math.max(0, d.mb), [toA, toB, top, ma, mb, na, nb] = clash(a, b, A0 % 4, d.sa, B0 % 4, d.sb, A0 >> 2, B0 >> 2); last = { r: d.r, m: [ma, mb], s: [d.sa, d.sb], d: [toA, toB], top, x: [na, nb] }; win = over(a, b, d.r + 1); st = win ? 2 : 1; }
    await db.prepare('UPDATE tt_duels SET st = ?, win = ?, fa = ?, fb = ?, r = r + 1, ma = -1, sa = 0, mb = -1, sb = 0, miss_a = ?, miss_b = ?, last = ?, due = ?, at = ? WHERE id = ? AND r = ? AND st = 1').bind(st, win, JSON.stringify(a), JSON.stringify(b), xa, xb, JSON.stringify(last), t + TURN, t, d.id, d.r).run();
    return get(d.id);
  }
  const view = async (d, who) => {
    if (!d) return json({ st: 3 }); const side = d.a === me.id ? 0 : 1, out = { id: d.id, st: d.st, side, r: d.r, win: d.win, f: [parse(d.fa), parse(d.fb)], last: parse(d.last) };
    if (who && d.st === 1) { const p = await db.prepare('SELECT id, name_a, name_b, look, seen FROM tt_players WHERE id = ?').bind(side ? d.a : d.b).first(); if (p) out.who = publicCard(p, now); }
    return json(out);
  };

  if (body.op === 'find') {
    const to = typeof body.to === 'string' && ID.test(body.to) && body.to !== me.id ? body.to : '', f = fighter(body.f);
    if (count.day !== day || count.at < now - 60_000) { const c = await db.prepare('SELECT COUNT(*) AS n FROM tt_duels WHERE day = ?').bind(day).first(); count = { day, n: c.n, at: now }; if (now % 4 === 0) await db.prepare('DELETE FROM tt_duels WHERE day < ?').bind(day - 1).run(); }
    if (count.n >= MAX_DAY) return fail(429, 'The Arena is full for today. Battle the challengers, and come back tomorrow.');
    const [, mine] = await db.batch([db.prepare('DELETE FROM tt_duels WHERE a = ? AND st = 0').bind(me.id), db.prepare('SELECT COUNT(*) AS n FROM tt_duels WHERE day = ?1 AND (a = ?2 OR b = ?2)').bind(day, me.id)]);
    if (mine.results[0].n >= MAX_MINE) return fail(429, 'That is a lot of battles for one day. Battle the challengers, and come back tomorrow.');
    const w = await db.prepare(`SELECT id FROM tt_duels WHERE st = 0 AND at > ?1 AND a <> ?2 AND (to_id = ?2 OR to_id = '') AND (?3 = '' OR a = ?3) ORDER BY to_id DESC LIMIT 1`).bind(now - FRESH, me.id, to).first();
    if (w) {
      const got = await db.prepare(`UPDATE tt_duels SET b = ?, fb = ?, st = 1, due = ?, at = ? WHERE id = ? AND st = 0`).bind(me.id, f, now + FIRST, now, w.id).run();
      if (got.meta.changes) { count.n++; return view(await get(w.id), true); }
    }
    const id = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join('');
    await db.prepare('INSERT INTO tt_duels (id, a, to_id, fa, at, day) VALUES (?, ?, ?, ?, ?, ?)').bind(id, me.id, to, f, now, day).run();
    return view(await get(id));
  }

  if (typeof body.id !== 'string' || !DUEL_ID.test(body.id)) return fail(400, 'Bad request.');
  let d = await get(body.id); if (!d) return json({ st: 3 });
  if (body.op === 'no') { if (d.st === 0 && d.to_id === me.id) await db.prepare('UPDATE tt_duels SET st = 3 WHERE id = ? AND st = 0').bind(d.id).run(); return json({ ok: true }); }
  if (d.a !== me.id && d.b !== me.id) return fail(403, 'That is not your battle.');
  const A = d.a === me.id;

  if (body.op === 'look') {
    if (d.st === 0) await db.prepare('UPDATE tt_duels SET at = ? WHERE id = ? AND st = 0').bind(now, d.id).run();
    for (let i = 0; ; i++) { d = await settle(d); if (!d || d.st !== body.st || d.r !== body.r || i >= 5) break; await nap(800); d = await get(body.id); }
    return view(d, body.st === 0);
  }
  if (body.op === 'move') {
    if (d.st === 1 && d.r === body.r && Number.isInteger(body.m) && body.m >= 0 && body.m < 4) {
      await db.prepare(A ? 'UPDATE tt_duels SET ma = ?, sa = ?, at = ? WHERE id = ? AND r = ? AND st = 1 AND ma < 0' : 'UPDATE tt_duels SET mb = ?, sb = ?, at = ? WHERE id = ? AND r = ? AND st = 1 AND mb < 0').bind(body.m + 4 * num(body.p, 0, 2), num(body.s, 0, 100), now, d.id, d.r).run();
      d = await settle(await get(d.id));
    }
    return view(d);
  }
  if (body.op === 'leave') {
    if (d.st === 0) await db.prepare('DELETE FROM tt_duels WHERE id = ? AND st = 0').bind(d.id).run();
    else if (d.st === 1) await db.prepare('UPDATE tt_duels SET st = 2, win = ?, r = r + 1, last = ?, at = ? WHERE id = ? AND st = 1').bind(A ? -1 : 1, JSON.stringify({ r: d.r, left: A ? -1 : 1 }), now, d.id).run();
    return json({ ok: true });
  }
  return fail(400, 'Bad request.');
}
