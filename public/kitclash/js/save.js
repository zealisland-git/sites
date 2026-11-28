// Progress is kept in this browser (localStorage). Nothing here is sent anywhere.

import { MODES, MODE_KEYS, RANKED_COST, RANKED_NEEDS, rankOf, rankedDelta, BASE_WIN, DIFFICULTY } from './data.js';

const KEY = 'kitclash.save.v1';
const num = (v, d = 0, max = 1e9) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(max, v)) : d);

function fresh() {
  return {
    points: 0, lifetime: 0, unlocked: ['classic'], ranked: false, streak: 0, bestStreak: 0,
    modes: {}, ranks: {}, pending: null, seenHelp: false, difficulty: 'easy', color: 0, look: 2,
    settings: { sens: 1, fov: 78, volume: 0.6, quality: 'medium', px: 3, bob: false, autoSprint: false, invert: false },
    training: { behavior: 'fight', skill: 0.3 },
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
      if (Array.isArray(s.unlocked)) d.unlocked = MODE_KEYS.filter(k => k === 'classic' || s.unlocked.includes(k));
      d.ranked = !!s.ranked; d.seenHelp = !!s.seenHelp; d.color = Math.floor(num(s.color, 0, COLORS.length - 1));
      if (DIFFICULTY[s.difficulty]) d.difficulty = s.difficulty;
      for (const k of MODE_KEYS) {
        const a = s.modes && s.modes[k], b = s.ranks && s.ranks[k];
        if (a) d.modes[k] = { w: num(a.w), l: num(a.l) };
        if (b) d.ranks[k] = { rp: num(b.rp), peak: num(b.peak), w: num(b.w), l: num(b.l), streak: num(b.streak) };
      }
      if (s.settings) for (const k of Object.keys(d.settings)) if (typeof s.settings[k] === typeof d.settings[k]) d.settings[k] = s.settings[k];
      if (s.look !== 2) d.settings.bob = false; // the pixel version starts with camera bob off
      if (s.training) { if (['still', 'walk', 'fight'].includes(s.training.behavior)) d.training.behavior = s.training.behavior; d.training.skill = num(s.training.skill, 0.3, 1); }
      if (s.pending && MODES[s.pending.mode]) d.pending = { mode: s.pending.mode, skill: num(s.pending.skill, 0.2, 1) };
    }
    this.d = d;
    this.leftEarly = null;
    if (d.pending) { // a ranked match was left before it ended: that counts as a loss
      const p = d.pending; d.pending = null;
      this.leftEarly = { mode: p.mode, ...this.rankedResult(p.mode, false, p.skill) };
    }
    this.write();
  }
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch { /* private window: progress lasts until the tab closes */ } }
  reset() { const keep = this.d.settings; this.d = fresh(); this.d.settings = keep; this.write(); }

  owns(k) { return this.d.unlocked.includes(k); }
  rec(k) { return this.d.modes[k] || (this.d.modes[k] = { w: 0, l: 0 }); }
  rank(k) { return this.d.ranks[k] || (this.d.ranks[k] = { rp: 0, peak: 0, w: 0, l: 0, streak: 0 }); }
  unlock(k) {
    if (this.owns(k) || this.d.points < MODES[k].cost) return false;
    this.d.points -= MODES[k].cost; this.d.unlocked.push(k); this.write(); return true;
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
  award({ mode, won, draw, ranked, difficulty, flawless, friend, botSkill }) {
    const lines = [], rec = this.rec(mode);
    if (won) {
      rec.w++; this.d.streak++; this.d.bestStreak = Math.max(this.d.bestStreak, this.d.streak);
      if (friend) lines.push(['Friend duel win', 20]);
      else {
        const base = Math.round((BASE_WIN + MODES[mode].cost * 0.015) * (ranked ? 1 + botSkill * 0.8 : 1));
        lines.push([ranked ? 'Ranked win' : 'Win', base]);
        if (!ranked && difficulty !== 'normal') { const x = Math.round(base * (DIFFICULTY[difficulty].mult - 1)); lines.push([DIFFICULTY[difficulty].name + ' bots', x]); }
        if (flawless) lines.push(['No rounds lost', 8]);
        if (this.d.streak >= 2) lines.push([`Win streak ×${this.d.streak}`, Math.min(25, (this.d.streak - 1) * 4)]);
      }
    } else if (!draw) { rec.l++; this.d.streak = 0; }
    const total = lines.reduce((s, l) => s + l[1], 0);
    this.d.points += total; this.d.lifetime += total;
    this.write();
    return { lines, total };
  }
}
