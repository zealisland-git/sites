// Progress is kept in this browser (localStorage). Only the leaderboard, if the player joins it, sends scores on (see board.js).

import { LOCKER, TROPHIES, newChallenge, validChallenge, advance, challengeReward, challengeText } from './rewards.js';
import { MODES, MODE_KEYS, RANKED_COST, RANKED_NEEDS, rankOf, rankedDelta, BASE_WIN, DIFFICULTY, BOT_TYPES, botName } from './data.js';

const KEY = 'kitclash.save.v1';
const num = (v, d = 0, max = 1e9) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(max, v)) : d);

function fresh() {
  return {
    points: 0, lifetime: 0, unlocked: ['classic'], ranked: false, streak: 0, bestStreak: 0,
    modes: {}, ranks: {}, pending: null, seenHelp: false, difficulty: 'easy', slump: 0, color: 0, look: 3,
    settings: { sens: 1, fov: 78, volume: 0.6, music: 0.5, quality: 'medium', px: 3, bob: false, autoSprint: false, invert: false },
    training: { behavior: 'fight', skill: 0.1 },
    owned: { crest: ['plume'], skin: ['steel'], spark: ['plain'] }, wear: { crest: 'plume', skin: 'steel', spark: 'plain' },
    trophies: [], challenges: [], rivals: [], totals: { kos: 0, crates: 0, bosses: [] },
    board: { on: false, key: '', a: Math.floor(Math.random() * 24), b: Math.floor(Math.random() * 24), bots: true },
  };
}
export const COLORS = [
  ['#ff7a45', '#fff1d6'], ['#3f8cff', '#e3efff'], ['#3fb56b', '#e4ffe9'], ['#b45cf0', '#f6e6ff'], ['#f2bd2e', '#fff8d6'], ['#ef4f7f', '#ffe3ec'], ['#2aa8b8', '#dcfbff'], ['#50567a', '#eef0ff'],
];

export class Save {
  constructor() {
    const d = fresh();
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { s = null; }
    if (s && typeof s === 'object') {
      d.points = num(s.points); d.lifetime = num(s.lifetime); d.streak = num(s.streak); d.bestStreak = num(s.bestStreak);
      if (Array.isArray(s.unlocked)) d.unlocked = MODE_KEYS.filter(k => k === 'classic' || s.unlocked.includes(k) || (k === 'lantern' && s.unlocked.includes('bombs'))); // Last Lantern took the place of Bomb Bowl
      d.ranked = !!s.ranked; d.seenHelp = !!s.seenHelp; d.color = Math.floor(num(s.color, 0, COLORS.length - 1));
      if (DIFFICULTY[s.difficulty]) d.difficulty = s.difficulty;
      for (const k of MODE_KEYS) {
        const a = s.modes && s.modes[k], b = s.ranks && s.ranks[k];
        if (a) d.modes[k] = { w: num(a.w), l: num(a.l) };
        if (b) d.ranks[k] = { rp: num(b.rp), peak: num(b.peak), w: num(b.w), l: num(b.l), streak: num(b.streak) };
      }
      if (s.settings) for (const k of Object.keys(d.settings)) if (typeof s.settings[k] === typeof d.settings[k]) d.settings[k] = s.settings[k];
      d.slump = num(s.slump, 0, 4);
      if (!(s.look >= 2)) d.settings.bob = false; // the pixel version starts with camera bob off
      if (s.training) { if (['still', 'walk', 'fight', 'insane'].includes(s.training.behavior)) d.training.behavior = s.training.behavior; d.training.skill = s.look === 3 || s.training.skill !== 0.3 ? num(s.training.skill, 0.1, 1) : 0.1; } // 0.3 was the old starting value
      for (const g of Object.keys(LOCKER)) {
        const own = s.owned && Array.isArray(s.owned[g]) ? s.owned[g].filter(k => LOCKER[g].items[k]) : [];
        d.owned[g] = [...new Set([...d.owned[g], ...own])];
        if (s.wear && d.owned[g].includes(s.wear[g])) d.wear[g] = s.wear[g];
      }
      if (Array.isArray(s.trophies)) d.trophies = s.trophies.filter(k => TROPHIES[k]);
      if (Array.isArray(s.challenges)) d.challenges = s.challenges.filter(validChallenge).slice(0, 3).map(c => ({ k: c.k, goal: c.goal, arg: c.arg || null, n: num(c.n, 0, c.goal) }));
      if (Array.isArray(s.rivals)) d.rivals = s.rivals.filter(r => r && typeof r.name === 'string' && typeof r.type === 'string').slice(0, 4).map(r => ({ name: r.name.slice(0, 40), type: r.type, skill: num(r.skill, 0.3, 1), n: num(r.n, 1, 99) })).map(r => (/ the [A-Z]/.test(r.name) && BOT_TYPES[r.type] ? { ...r, name: botName(r.type) } : r)); // bots used to be called things like "Pip the Sprout"
      if (s.totals) d.totals = { kos: num(s.totals.kos), crates: num(s.totals.crates), bosses: Array.isArray(s.totals.bosses) ? s.totals.bosses.filter(b => typeof b === 'string').slice(0, 10) : [] };
      if (s.board && typeof s.board === 'object') { const b = d.board; b.a = Math.floor(num(s.board.a, b.a, 23)); b.b = Math.floor(num(s.board.b, b.b, 23)); b.bots = s.board.bots !== false; if (typeof s.board.key === 'string' && /^[0-9a-f]{64}$/.test(s.board.key)) { b.key = s.board.key; b.on = !!s.board.on; } }
      if (s.pending && MODES[s.pending.mode]) d.pending = { mode: s.pending.mode, skill: num(s.pending.skill, 0.2, 1) };
    }
    this.d = d;
    this.fillChallenges();
    this.leftEarly = null;
    if (d.pending) { // a ranked match was left before it ended: that counts as a loss
      const p = d.pending; d.pending = null;
      this.leftEarly = { mode: p.mode, ...this.rankedResult(p.mode, false, p.skill) };
    }
    this.write();
  }
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch { /* private window: progress lasts until the tab closes */ } }
  reset() { const keep = this.d.settings, board = this.d.board; this.d = fresh(); this.d.settings = keep; this.d.board = board; this.fillChallenges(); this.write(); }

  owns(k) { return this.d.unlocked.includes(k); }
  rec(k) { return this.d.modes[k] || (this.d.modes[k] = { w: 0, l: 0 }); }
  rank(k) { return this.d.ranks[k] || (this.d.ranks[k] = { rp: 0, peak: 0, w: 0, l: 0, streak: 0 }); }
  unlock(k) {
    if (this.owns(k) || this.d.points < MODES[k].cost) return false;
    this.d.points -= MODES[k].cost; this.d.unlocked.push(k); this.write(); return true;
  }
  fillChallenges() { while (this.d.challenges.length < 3) this.d.challenges.push(newChallenge(this, this.d.challenges.map(c => c.k))); }
  buy(group, key) {
    const it = LOCKER[group] && LOCKER[group].items[key]; if (!it || this.d.owned[group].includes(key) || this.d.points < it[1]) return false;
    this.d.points -= it[1]; this.d.owned[group].push(key); this.d.wear[group] = key; this.write(); return true;
  }
  wear(group, key) { if (!this.d.owned[group].includes(key)) return false; this.d.wear[group] = key; this.write(); return true; }
  addRival(b) {
    if (BOT_TYPES[b.type] && BOT_TYPES[b.type].insane) return; // that one only turns up on its own level
    const r = this.d.rivals.find(x => x.name === b.name);
    if (r) r.n++; else this.d.rivals.unshift({ name: b.name, type: b.type, skill: b.skill, n: 1 });
    this.d.rivals.length = Math.min(4, this.d.rivals.length); this.write();
  }
  ran(won) { this.d.slump = won ? Math.max(0, this.d.slump - 2) : Math.min(4, this.d.slump + 1); this.write(); } // how long a losing run has gone on
  dropRival(name) { this.d.rivals = this.d.rivals.filter(r => r.name !== name); this.write(); }
  // After a match: challenges, trophies and running totals. Returns what was finished, for the result screen.
  progress(sum) {
    const t = this.d.totals, got = [];
    t.kos += sum.kos; t.crates += sum.crates;
    if (sum.boss && !t.bosses.includes(sum.boss)) t.bosses.push(sum.boss);
    for (const c of [...this.d.challenges]) if (advance(c, sum)) { const v = challengeReward(c); got.push(['Challenge: ' + challengeText(c), v]); this.d.challenges = this.d.challenges.filter(x => x !== c); }
    this.fillChallenges();
    for (const [k, tr] of Object.entries(TROPHIES)) if (!this.d.trophies.includes(k) && tr.test(this.d, sum)) { this.d.trophies.push(k); got.push(['Trophy: ' + tr.name, tr.reward]); }
    const total = got.reduce((a, g) => a + g[1], 0);
    this.d.points += total; this.d.lifetime += total; this.write();
    return got;
  }
  canBuyRanked() { return !this.d.ranked && this.d.unlocked.length >= RANKED_NEEDS && this.d.points >= RANKED_COST; }
  buyRanked() { if (!this.canBuyRanked()) return false; this.d.points -= RANKED_COST; this.d.ranked = true; this.write(); return true; }
  nextUnlock() { return MODE_KEYS.find(k => !this.owns(k)) || null; }

  startRanked(mode, skill) { this.d.pending = { mode, skill }; this.write(); }
  rankedResult(mode, won, skill, draw = false) {
    const r = this.rank(mode), before = r.rp;
    let delta = 0;
    if (!draw) {
      r.streak = won ? r.streak + 1 : 0;
      delta = rankedDelta(r.rp, won, skill, r.streak);
      r.rp = Math.max(0, r.rp + delta);
      if (won) r.w++; else r.l++;
      r.peak = Math.max(r.peak, r.rp);
    }
    this.d.pending = null;
    this.write();
    return { before, after: r.rp, delta: r.rp - before, from: rankOf(before), to: rankOf(r.rp) };
  }
  // Points for a finished match. Returns the lines shown on the result screen.
  award({ mode, won, draw, ranked, difficulty, flawless, friend, botSkill, style = 0, revenge = false }) {
    const lines = [], rec = this.rec(mode);
    if (won) {
      rec.w++; this.d.streak++; this.d.bestStreak = Math.max(this.d.bestStreak, this.d.streak);
      if (friend) lines.push(['Friend duel win', 20]);
      else {
        const base = Math.round((BASE_WIN + MODES[mode].cost * 0.015) * (ranked ? 1 + botSkill * 0.8 : 1));
        lines.push([ranked ? 'Ranked win' : 'Win', base]);
        if (!ranked && difficulty !== 'normal') { const x = Math.round(base * (DIFFICULTY[difficulty].mult - 1)); lines.push([DIFFICULTY[difficulty].name + ' bots', x]); }
        if (flawless) lines.push(['No rounds lost', 8]);
        if (style > 0) lines.push(['Style', Math.min(25, style)]);
        if (revenge) lines.push(['Revenge on a rival', 15]);
        if (this.d.streak >= 2) lines.push([`Win streak ×${this.d.streak}`, Math.min(25, (this.d.streak - 1) * 4)]);
      }
    } else if (!draw) { rec.l++; this.d.streak = 0; }
    const total = lines.reduce((s, l) => s + l[1], 0);
    this.d.points += total; this.d.lifetime += total;
    this.write();
    return { lines, total };
  }
}
