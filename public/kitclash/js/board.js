// The leaderboard. Joining is up to the player; names are picked from two lists, never typed.

import { BOT_TYPES, MODE_KEYS } from './data.js';

export const NAME_A = ['Brave', 'Swift', 'Clever', 'Lucky', 'Mighty', 'Sunny', 'Frosty', 'Golden', 'Silver', 'Crimson', 'Cosmic', 'Electric', 'Shadow', 'Royal', 'Turbo', 'Pixel', 'Stormy', 'Hidden', 'Jolly', 'Iron', 'Neon', 'Velvet', 'Wild', 'Quiet'];
export const NAME_B = ['Otter', 'Falcon', 'Badger', 'Fox', 'Dragon', 'Panda', 'Tiger', 'Wolf', 'Raven', 'Yeti', 'Comet', 'Knight', 'Ninja', 'Wizard', 'Pirate', 'Robot', 'Phoenix', 'Gecko', 'Moose', 'Koala', 'Lynx', 'Owl', 'Shark', 'Bison'];
export const nameOf = (a, b) => `${NAME_A[a] || NAME_A[0]} ${NAME_B[b] || NAME_B[0]}`;
export const randomName = () => ({ a: Math.floor(Math.random() * NAME_A.length), b: Math.floor(Math.random() * NAME_B.length) });

const API = new URL('../api/kitclash/', location.href).href;
export const BOARDS = { points: 'Points earned', streak: 'Best win streak', ranked: 'Ranked points', mode: 'One minigame' };

// Bots to chase. Their scores never change.
const POINTS = [150, 320, 560, 900, 1350, 1900, 2600, 3500, 4600, 6000, 7800, 10000, 13000, 17000, 22000, 30000];
const STREAK = [2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 17, 21, 30];
const RP = [40, 95, 150, 220, 310, 400, 510, 620, 740, 880, 1020, 1180, 1340, 1520, 1720, 1960];
const CAST = [['sprout', 0], ['sprout', 4], ['rusher', 0], ['strafer', 0], ['turtle', 0], ['sniper', 1], ['trickster', 2], ['berserk', 0], ['rusher', 7], ['strafer', 10], ['turtle', 9], ['sniper', 0], ['trickster', 0], ['ace', 0], ['ace', 3], ['insane', 0]];
export function botRows(by, mode) {
  const shift = by === 'mode' ? MODE_KEYS.indexOf(mode) : 0;
  return CAST.map((_, i) => {
    const j = by === 'mode' ? (i < 14 ? (i * 5 + shift * 3) % 14 : i) : i, [type, k] = CAST[j], v = by === 'points' ? POINTS[i] : by === 'streak' ? STREAK[i] : by === 'ranked' ? RP[i] * 5 : RP[i] + (shift * 7) % 23;
    return { bot: true, name: BOT_TYPES[type].names[k], color: BOT_TYPES[type].color, accent: BOT_TYPES[type].accent, v };
  });
}

export class Board {
  constructor(app) { this.app = app; this.cache = new Map(); this.busy = false; }
  get b() { return this.app.save.d.board; }
  get joined() { return this.b.on; }
  scores() {
    const d = this.app.save.d, ranks = {};
    for (const k of MODE_KEYS) if (d.ranks[k] && d.ranks[k].rp > 0) ranks[k] = Math.round(d.ranks[k].rp);
    return { a: this.b.a, b: this.b.b, c: d.color, k: d.wear.crest, points: Math.round(d.lifetime), streak: Math.round(d.bestStreak), wins: Object.values(d.modes).reduce((s, m) => s + m.w, 0), ranks };
  }
  local(by, mode) { const s = this.scores(); return by === 'mode' ? s.ranks[mode] || 0 : by === 'ranked' ? Object.values(s.ranks).reduce((x, y) => x + y, 0) : s[by]; }
  async call(method, path, body) {
    const h = { 'content-type': 'application/json' }; if (this.b.key) h.authorization = 'Bearer ' + this.b.key;
    const r = await fetch(API + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'The leaderboard did not answer. Try again in a moment.'); e.status = r.status; throw e; }
    return j;
  }
  async join(a, b) {
    const s = this.b;
    if (!s.key) s.key = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join('');
    const was = [s.a, s.b]; s.a = a; s.b = b; this.app.save.write();
    try { await this.call('POST', 'board/join', this.scores()); s.on = true; } catch (e) { [s.a, s.b] = was; throw e; } finally { this.app.save.write(); this.cache.clear(); }
  }
  async leave() { await this.call('POST', 'board/leave', {}); this.b.on = false; this.b.key = ''; this.app.save.write(); this.cache.clear(); }
  // after a match: quietly send the new totals
  async post() {
    if (!this.joined) return;
    try { await this.call('POST', 'board/score', this.scores()); this.cache.clear(); } catch (e) { if (e.status === 404) { this.b.on = false; this.b.key = ''; this.app.save.write(); } }
  }
  async load(by, mode) {
    const k = by + ':' + (mode || ''), c = this.cache.get(k);
    if (c && Date.now() - c.at < 30000) return c.d;
    const d = await this.call('GET', `board?by=${by}${by === 'mode' ? '&mode=' + mode : ''}`);
    this.cache.set(k, { at: Date.now(), d });
    return d;
  }
}
