// Things to aim for: challenges, trophies and the locker.

import { MODES, MODE_KEYS, BOT_TYPES, BOSS_KEYS, BOSSES, PRO_RP } from './data.js';

// ---------------------------------------------------------------- locker
export const LOCKER = {
  crest: {
    title: 'Helmet top',
    items: { plume: ['Plume', 0], mohawk: ['Mohawk', 60], ears: ['Cat ears', 90], cone: ['Traffic cone', 90], flower: ['Flower pot', 90], leaf: ['Sprout', 60], fin: ['Fin', 80], antenna: ['Antenna', 120], horns: ['Horns', 140], horns2: ['Jester cap', 140], slab: ['Tower', 100], scope: ['Scope', 120], tophat: ['Top hat', 200], halo: ['Halo', 350], crown: ['Crown', 600] },
  },
  skin: {
    title: 'Blade',
    items: { steel: ['Steel', 0], ember: ['Ember', 120], frost: ['Frost', 120], moss: ['Moss', 120], candy: ['Candy cane', 180], gold: ['Golden', 260], shadow: ['Shadow', 260], rainbow: ['Rainbow', 500] },
  },
  spark: {
    title: 'Knockout effect',
    items: { plain: ['Plain', 0], confetti: ['Confetti', 120], coins: ['Coins', 160], goo: ['Green goo', 120], stars: ['Stars', 200], blocks: ['Big blocks', 200] },
  },
};
export const SKIN_COLORS = {
  steel: ['#cfd9e8', '#9aa9c0', '#ffffff'], ember: ['#ff7a45', '#c2381d', '#ffe08a'], frost: ['#8fd8ff', '#4a9fd6', '#f2fcff'], moss: ['#7fb65a', '#4d7f38', '#d8f2a8'],
  candy: ['#ffffff', '#e4484b', '#ffffff'], gold: ['#f2bd2e', '#c08a14', '#fff3c4'], shadow: ['#3b3558', '#231f3a', '#8f7be0'], rainbow: ['#ff5d5d', '#4fb3ff', '#ffe45c'],
};
export const SPARK_COLORS = {
  confetti: ['#ff5a5f', '#ffd86b', '#63d471', '#5aa4f5', '#ffffff'], coins: ['#f7c548', '#ffe391', '#bd8712'], goo: ['#9be03a', '#6aa81e'], stars: ['#fff6b0', '#ffe45c', '#ffffff'], blocks: null,
};

// ---------------------------------------------------------------- challenges
// add(sum) = how much a finished match adds. best = keep the highest instead of adding up.
const C = {
  wins: { goals: [2, 3, 4], reward: 30, text: g => `Win ${g} matches`, add: s => (s.won ? 1 : 0) },
  kos: { goals: [5, 8, 12], reward: 30, text: g => `Knock out ${g} rivals`, add: s => s.kos },
  crits: { goals: [4, 8, 12], reward: 30, text: g => `Land ${g} criticals`, add: s => s.crits },
  combo: { goals: [4, 5, 6], reward: 40, best: true, text: g => `Reach a ${g}-hit combo`, add: s => s.bestCombo },
  arrows: { goals: [5, 8, 12], reward: 30, text: g => `Hit ${g} arrows`, add: s => s.shotHits },
  flawless: { goals: [1, 2], reward: 40, text: g => `Win ${g === 1 ? 'a match' : g + ' matches'} without losing a round`, add: s => (s.flawless ? 1 : 0) },
  style: { goals: [10, 15, 20], reward: 35, text: g => `Earn ${g} style points`, add: s => s.style },
  mode: { goals: [1, 2], reward: 35, mode: true, text: (g, k) => `Win ${g === 1 ? '' : g + ' matches of '}${MODES[k].name}`.replace('  ', ' '), add: (s, k) => (s.won && s.mode === k ? 1 : 0) },
  type: { goals: [1], reward: 35, bot: true, text: (g, k) => `Beat a ${BOT_TYPES[k].name}`, add: (s, k) => (s.won && s.botType === k ? 1 : 0) },
  hard: { goals: [1, 2], reward: 45, text: g => `Win ${g} on Hard or Insane`.replace('Win 1 on', 'Win one on'), add: s => (s.won && (s.difficulty === 'hard' || s.difficulty === 'insane') ? 1 : 0) },
  crates: { goals: [4, 8], reward: 30, needs: ['mayhem', 'rumble'], text: g => `Open ${g} crates`, add: s => s.crates },
  boss: { goals: [1], reward: 60, needs: ['titan'], text: () => 'Beat a boss', add: s => (s.boss ? 1 : 0) },
  ranked: { goals: [1, 2], reward: 45, ranked: true, text: g => `Win ${g} ranked ${g === 1 ? 'match' : 'matches'}`, add: s => (s.won && s.ranked ? 1 : 0) },
};
const pickOf = a => a[Math.floor(Math.random() * a.length)];
export function newChallenge(save, taken) {
  const keys = Object.keys(C).filter(k => !taken.includes(k) && !(C[k].needs && !C[k].needs.some(m => save.owns(m))) && !(C[k].ranked && !save.d.ranked));
  const k = pickOf(keys), c = C[k], goal = pickOf(c.goals);
  let arg = null;
  if (c.mode) arg = pickOf(save.d.unlocked);
  if (c.bot) arg = pickOf(['rusher', 'strafer', 'turtle', 'sniper', 'trickster', 'berserk']);
  return { k, goal, arg, n: 0 };
}
export const challengeText = c => C[c.k].text(c.goal, c.arg);
export const challengeReward = c => C[c.k].reward + (C[c.k].goals.indexOf(c.goal) * 10);
export const validChallenge = c => c && C[c.k] && C[c.k].goals.includes(c.goal) && (!C[c.k].mode || MODES[c.arg]) && (!C[c.k].bot || BOT_TYPES[c.arg]);
export function advance(c, sum) { const v = C[c.k].add(sum, c.arg) || 0; c.n = Math.min(c.goal, C[c.k].best ? Math.max(c.n, v) : c.n + v); return c.n >= c.goal; }

// ---------------------------------------------------------------- trophies
const anyRank = (d, rp) => Object.values(d.ranks).some(r => r.peak >= rp);
export const TROPHIES = {
  first: { name: 'First win', text: 'Win a match', icon: 'trophy', reward: 20, test: (d, s) => s.won },
  three: { name: 'On a roll', text: 'Win three matches in a row', icon: 'trophy', reward: 40, test: d => d.bestStreak >= 3 },
  seven: { name: 'Hot streak', text: 'Win seven in a row', icon: 'trophy', reward: 100, test: d => d.bestStreak >= 7 },
  clean: { name: 'Clean sweep', text: 'Win without losing a round', icon: 'shield', reward: 30, test: (d, s) => s.flawless },
  combo5: { name: 'Combo starter', text: 'A five-hit combo', icon: 'blade', reward: 30, test: (d, s) => s.bestCombo >= 5 },
  combo10: { name: 'Combo master', text: 'A ten-hit combo', icon: 'blade', reward: 100, test: (d, s) => s.bestCombo >= 10 },
  clutch: { name: 'Clutch', text: 'Knock somebody out with four health or less', icon: 'sunfruit', reward: 40, test: (d, s) => s.calls['Clutch!'] },
  comeback: { name: 'Never give up', text: 'Win after being one round from defeat', icon: 'sunfruit', reward: 60, test: (d, s) => s.calls['Comeback!'] },
  longshot: { name: 'Eagle eye', text: 'Hit an arrow from far away', icon: 'bow', reward: 30, test: (d, s) => s.calls['Long shot!'] },
  air: { name: 'Clay pigeon', text: 'Hit somebody in mid-air with an arrow', icon: 'bow', reward: 30, test: (d, s) => s.calls['Air shot!'] },
  revenge: { name: 'Revenge', text: 'Beat a rival who beat you', icon: 'axe', reward: 50, test: (d, s) => s.revenge },
  hat: { name: 'Goal machine', text: 'Win Skybridge three to nothing', icon: 'block', reward: 60, test: (d, s) => s.mode === 'skybridge' && s.flawless },
  lamps: { name: 'Lights out', text: 'Put out three lanterns in one match', icon: 'lantern', reward: 80, test: (d, s) => s.lamps >= 3 },
  insane: { name: 'Sanity optional', text: 'Win a match on Insane', icon: 'skull', reward: 250, test: (d, s) => s.won && s.difficulty === 'insane' },
  crates: { name: 'Treasure hunter', text: 'Open 25 crates', icon: 'star', reward: 50, test: d => d.totals.crates >= 25 },
  ...Object.fromEntries(BOSS_KEYS.map(k => ['boss_' + k, { name: BOSSES[k].name, text: `Beat ${BOSSES[k].name} in Titan`, icon: 'skull', reward: 80, test: d => d.totals.bosses.includes(k) }])),
  gauntlet: { name: 'Last one up', text: 'Clear the Gauntlet', icon: 'shield', reward: 60, test: (d, s) => s.won && s.mode === 'gauntlet' },
  hundred: { name: 'Hundred knockouts', text: 'Knock out 100 rivals in all', icon: 'bomb', reward: 100, test: d => d.totals.kos >= 100 },
  all: { name: 'Full set', text: 'Unlock every minigame', icon: 'star', reward: 100, test: d => d.unlocked.length >= MODE_KEYS.length },
  gold: { name: 'Going for gold', text: 'Reach Gold in any minigame', icon: 'trophy', reward: 80, test: d => anyRank(d, 600) },
  pro: { name: 'Pro', text: 'Reach Pro in any minigame', icon: 'star', reward: 300, test: d => anyRank(d, PRO_RP) },
};
