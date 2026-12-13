// One battle between two EvoPets:World players, played here so that both see the same fight and nobody can cheat.
// EvoRing is a Durable Object: Cloudflare keeps one of them in memory for each battle, and both players' browsers stay
// connected to it with a WebSocket. Ring (below) is the battle itself, and knows nothing about Cloudflare, so it can be tested alone.
// The rules come from public/evopets-world/js/brawl.js, the same file the game uses. Who may join is checked in evopets-duel.js.
//   in:  "[mx, mz, attack, shield, power]" whenever a player's keys change, or "\"leave\""
//   out: the state of the battle (pack() in brawl.js) about 15 times a second, or { gone: 'left' | 'lost', win } when a player is not there
import { newBrawl, step, pack, cleanInput } from '../public/evopets-world/js/brawl.js';
import { ringDone } from './evopets-duel.js';

const STEP = 1 / 60, TICK = 33, GRACE = 6000, WAIT = 22000, MAX_IN = 30; // ms between ticks, to come back after a lost connection, to turn up at all; messages a second from one player

export class Ring {
  constructor(onWin, timers = { set: (f, ms) => setInterval(f, ms), clear: t => clearInterval(t) }) { Object.assign(this, { onWin, timers, p: [null, null], g: null, over: false, timer: 0, acc: 0, n: 0 }); this.last = this.born = Date.now(); }
  // a player turns up, or comes back. f: the pet, as checked when the battle was found
  join(side, f, sock) {
    if (this.over) { sock.close(1000); return; } const old = this.p[side]; if (old && old.sock && old.sock !== sock) old.sock.close(1000);
    this.p[side] = { f, sock, in: cleanInput(null), pow: 0, off: 0, count: 0, sec: 0 }; if (old && this.g) this.say(side, pack(this.g));
    if (this.p[0] && this.p[1] && !this.g) this.g = newBrawl(this.p[0].f, this.p[1].f);
    if (!this.timer) { this.last = Date.now(); this.timer = this.timers.set(() => this.tick(), TICK); }
  }
  left(side, sock) { const q = this.p[side]; if (q && q.sock === sock) { q.sock = null; q.off = Date.now(); q.in = cleanInput(null); } }
  message(side, text) {
    const q = this.p[side]; if (!q || this.over || typeof text !== 'string' || text.length > 80) return;
    const s = Math.floor(Date.now() / 1000); if (q.sec !== s) { q.sec = s; q.count = 0; } if (++q.count > MAX_IN) return;
    let m; try { m = JSON.parse(text); } catch { return; } if (m === 'leave') { this.stop(side); return; } if (!Array.isArray(m)) return;
    q.in = cleanInput({ mx: m[0], mz: m[1], atk: m[2], blk: m[3], pow: 0 }); const pow = cleanInput({ pow: Math.round(m[4]) }).pow; if (pow) q.pow = pow;
  }
  say(side, o) { const q = this.p[side]; if (q && q.sock) { try { q.sock.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { this.left(side, q.sock); } } }
  // somebody gave up or is gone: the other one wins (nobody does when the battle had not begun)
  stop(side) {
    if (this.over) return; const win = this.g ? (side ? 1 : -1) : 2, why = this.g ? 'left' : 'lost'; this.say(1 - side, { gone: why, win: this.g ? 1 : 2 }); this.end(win);
  }
  end(win) { this.over = true; this.timers.clear(this.timer); this.timer = 0; if (this.g) this.g.win = this.g.win || win; this.onWin(win); for (const q of this.p) if (q && q.sock) { const s = q.sock; q.sock = null; setTimeout(() => { try { s.close(1000); } catch { /* closed already */ } }, 400); } }
  tick() {
    const now = Date.now(); let dt = (now - this.last) / 1000; if (!(dt > 0)) dt = TICK / 1000; this.last = now; if (this.over) return; // the clock may stand still on Cloudflare while code runs
    for (const s of [0, 1]) { const q = this.p[s]; if (q ? !q.sock && now - q.off > GRACE : !this.g && now - this.born > WAIT) { this.stop(s); return; } }
    const g = this.g; if (!g) return; this.acc = Math.min(0.25, this.acc + dt);
    while (this.acc >= STEP && !g.win) { this.acc -= STEP; const ins = this.p.map(q => ({ ...q.in, pow: q.pow })); step(g, STEP, ins); for (const e of g.ev) if (e[0] === 'pow') this.p[e[1]].pow = 0; }
    if (this.n % 8 === 0) for (const q of this.p) q.pow = 0; // a button pressed a moment too early still counts, but not for long
    if (++this.n % 2 === 0 || g.win) { const t = JSON.stringify(pack(g)); g.ev = []; this.say(0, t); this.say(1, t); }
    if (g.win) this.end(g.win);
  }
}

export class EvoRing {
  constructor(state, env) { this.env = env; this.ring = null; }
  // the Worker has checked the player's pass, and says who it is
  async fetch(request) {
    const id = request.headers.get('x-ring-id'), side = request.headers.get('x-ring-side') === '1' ? 1 : 0; let f; try { f = JSON.parse(request.headers.get('x-ring-pet')); } catch { return new Response(null, { status: 400 }); }
    if (!this.ring) this.ring = new Ring(win => ringDone(this.env.DB, id, win).catch(err => console.error('ring', err)));
    const { 0: client, 1: sock } = new WebSocketPair(); sock.accept(); const bye = () => this.ring.left(side, sock);
    sock.addEventListener('message', e => this.ring.message(side, e.data)); sock.addEventListener('close', bye); sock.addEventListener('error', bye); this.ring.join(side, f, sock);
    return new Response(null, { status: 101, webSocket: client });
  }
}
