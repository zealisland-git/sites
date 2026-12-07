// Battles in the Arena: what the Weapon Store sells, the rules of one round, the ranks and the challengers. No drawing here.
// The rules (hit, GRID, take and clash) are copied in worker/evopets-duel.js for battles between players. Keep the two the same.

// kind: how it is used. swing = run up and hit, shoot = fire something, throw = it flies out and comes back, cast = magic
export const WEAPONS = {
  stick:     { name: 'Good Stick',     price: 40,   pow: 1,  kind: 'swing', color: '#b98a54', line: 'Found in the park. A really good one.' },
  woodsword: { name: 'Wooden Sword',   price: 120,  pow: 2,  kind: 'swing', color: '#d8a86a', line: 'Every hero starts with one.' },
  slingshot: { name: 'Slingshot',      price: 220,  pow: 3,  kind: 'shoot', color: '#e0643a', line: 'Shoots soft berries.' },
  bubbles:   { name: 'Bubble Wand',    price: 350,  pow: 3,  kind: 'cast',  color: '#8fd0f0', line: 'A hundred bubbles at once.' },
  pan:       { name: 'Frying Pan',     price: 480,  pow: 4,  kind: 'swing', color: '#8a8d94', line: 'Goes BONK.' },
  boomerang: { name: 'Boomerang',      price: 700,  pow: 5,  kind: 'throw', color: '#f0a040', line: 'Always comes back.' },
  ironsword: { name: 'Knight Sword',   price: 1000, pow: 6,  kind: 'swing', color: '#cfd8e4', line: 'Blunt, shiny and very proud.' },
  bow:       { name: 'Feather Bow',    price: 1400, pow: 7,  kind: 'shoot', color: '#9ad06a', line: 'The arrows have soft round tips.' },
  hammer:    { name: 'Squeaky Hammer', price: 1900, pow: 8,  kind: 'swing', color: '#ff5f6a', line: 'Huge, bouncy and loud.' },
  icestaff:  { name: 'Ice Staff',      price: 2600, pow: 9,  kind: 'cast',  color: '#9adcff', line: 'A blizzard on a stick.' },
  firestaff: { name: 'Fire Staff',     price: 3400, pow: 10, kind: 'cast',  color: '#ff7a3a', line: 'Warm hugs of flame.' },
  thunder:   { name: 'Thunder Spear',  price: 4500, pow: 11, kind: 'throw', color: '#ffe14a', line: 'Boom comes second.' },
  starblade: { name: 'Star Blade',     price: 7000, pow: 12, kind: 'swing', color: '#c79aff', line: 'Made from a fallen star.' },
};
export const SHIELDS = {
  potlid:   { name: 'Pot Lid',        price: 90,   pow: 1, color: '#b8bcc4', line: 'Borrowed from the kitchen.' },
  woodsh:   { name: 'Wooden Shield',  price: 300,  pow: 2, color: '#c08a52', line: 'Solid oak, with a paw on it.' },
  ironsh:   { name: 'Iron Shield',    price: 900,  pow: 4, color: '#9aa4b4', line: 'Heavy, but nothing gets past.' },
  crystal:  { name: 'Crystal Shield', price: 2200, pow: 6, color: '#8fe0f0', line: 'Clear as ice, hard as rock.' },
  sunsh:    { name: 'Sun Shield',     price: 4800, pow: 8, color: '#ffc84a', line: 'It glows like the morning.' },
};
// ---- Arena powers: found in the Power Room, and used only in the ring. A pet takes two into a battle, and each works once ------
// The place in this list is the power's number, which the server knows too (worker/evopets-duel.js). wins: how many battles you need to have won first
export const POWERS = [null,
  { id: 'fire',   name: 'Fire Burst',    price: 400,  wins: 0,  color: '#ff6a3a', line: 'Your hit does much more this round.' },
  { id: 'ice',    name: 'Ice Wall',      price: 400,  wins: 0,  color: '#8ad4ff', line: 'Their hit does much less this round.' },
  { id: 'heal',   name: 'Healing Light', price: 700,  wins: 1,  color: '#8aff9a', line: 'Gives you 20 health back.' },
  { id: 'zap',    name: 'Lightning Zap', price: 900,  wins: 2,  color: '#ffe14a', line: 'Takes 14 health, whatever they do.' },
  { id: 'star',   name: 'Star Rain',     price: 1100, wins: 3,  color: '#ffc8f0', line: 'Gives you two stars at once.' },
  { id: 'freeze', name: 'Deep Freeze',   price: 1400, wins: 5,  color: '#5aa8ff', line: 'Takes all their stars away.' },
  { id: 'mirror', name: 'Magic Mirror',  price: 1800, wins: 8,  color: '#d8e4f4', line: 'Half of their hit bounces back.' },
  { id: 'vine',   name: 'Life Vine',     price: 2200, wins: 10, color: '#5ad07a', line: 'Half of what you hit comes back as health.' },
  { id: 'shadow', name: 'Shadow Step',   price: 3000, wins: 15, color: '#b06aff', line: 'Nothing can hit you this round.' },
  { id: 'comet',  name: 'Comet Crash',   price: 4500, wins: 20, color: '#ff9a4a', line: 'Takes 24 health, whatever they do.' },
];
export const powNo = id => POWERS.findIndex(x => x && x.id === id);
export const MOVES = [
  { name: 'Attack', line: 'Beats Trick' }, { name: 'Block', line: 'Beats Attack' }, { name: 'Trick', line: 'Beats Block' }, { name: 'Power', line: 'Needs 3 stars' },
];
export const HP = 100, ROUNDS = 12, STARS = 3;

// ---- one round -------------------------------------------------------------------------------
// a fighter: { hp, en (stars), atk 0-12, def 0-8, lv 1-7, tk tricks 0-8 }. s: how well the bar was timed, 0 to 100
const hit = (x, y, s, trick) => (18 + x.atk * 0.9 + x.lv * 0.6) * (0.6 + 0.006 * s) * (1 - y.def * 0.02) * (trick ? 1 + 0.03 * x.tk : 1);
// GRID[your move][their move] = [how much of your hit lands, how much of theirs lands, who came out on top (1 you, -1 them, 0 nobody)]
const GRID = [
  [[0.6, 0.6, 0], [0.15, 0.5, -1], [1, 0, 1], [0.5, 1.6, -1]],
  [[0.5, 0.15, 1], [0, 0, 0], [0, 0.9, -1], [0, 0.7, -1]],
  [[0, 1, -1], [0.9, 0, 1], [0.35, 0.35, 0], [0, 1.6, -1]],
  [[1.6, 0.5, 1], [0.7, 0, 1], [1.6, 0, 1], [1.1, 1.1, 0]],
];
// an Arena power is used up when it is played. f.pw: the numbers of the two powers this pet brought; k: 0 = none, 1 = the first, 2 = the second
const take = (f, k) => { const n = (k && f.pw && f.pw[k - 1]) || 0; if (n) { f.pw = [...f.pw]; f.pw[k - 1] = 0; } return n; };
// plays one round and changes both fighters. Gives back [damage done to a, damage done to b, who came out on top, a's move, b's move, a's power, b's power]
export function clash(a, b, ma, sa, mb, sb, ka = 0, kb = 0) {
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
// 0 = still going, 1 = a won, -1 = b won, 2 = a draw. r = rounds played
export const over = (a, b, r) => (a.hp <= 0 && b.hp <= 0 ? 2 : b.hp <= 0 ? 1 : a.hp <= 0 ? -1 : r < ROUNDS ? 0 : a.hp > b.hp ? 1 : a.hp < b.hp ? -1 : 2);

// ---- how a computer opponent thinks ------------------------------------------------------------
// likes: how much it likes each move; wit: how often it guesses from what you did last; aim: how well it times the bar
export function think(me, you, bot, last, rnd = Math.random) {
  const w = [...bot.likes]; if (me.en < STARS) w[3] = 0; else w[3] = Math.max(w[3], 1);
  if (last != null && rnd() < bot.wit) { const guess = you.en >= STARS && rnd() < 0.5 ? 3 : last; const good = [1, 2, 0, 1][guess]; w[good] += 2.2; }
  let t = rnd() * w.reduce((x, y) => x + y, 0), m = 0; for (let i = 0; i < 4; i++) { t -= w[i]; if (t <= 0) { m = i; break; } }
  // an Arena power now and then: healing only when it helps
  let k = 0; (me.pw || []).forEach((n, i) => { if (!n || k) return; const good = n === 3 ? me.hp < 72 : n === 6 ? you.en >= 2 : n === 5 ? me.en < 2 : n === 9 || n === 2 || n === 7 ? you.en >= STARS || rnd() < 0.2 : true; if (good && rnd() < 0.4) k = i + 1; });
  return [m, Math.max(0, Math.min(100, Math.round(bot.aim + (rnd() - 0.5) * 50))), k];
}

// ---- the ladder: beat one to meet the next ------------------------------------------------------
export const LADDER = [
  { id: 'pip',    name: 'Pip',            species: 'mouse',    stage: 2, wear: { neck: 'bandana' },                 w: 'stick',     s: '',       tk: 0, likes: [5, 1, 1, 1],   wit: 0,    aim: 35, win: 60,  line: 'Attack, attack, attack! Pip never thinks of anything else.' },
  { id: 'bonk',   name: 'Bonkers',        species: 'hamster',  stage: 3, wear: { head: 'chef' },                    w: 'pan',       s: 'potlid', tk: 1, likes: [1, 5, 1, 1],   wit: 0.05, aim: 40, win: 90,  line: 'Hides behind a pot lid most of the time.' },
  { id: 'dizzy',  name: 'Dizzy Lizzy',    species: 'ferret',   stage: 4, wear: { neck: 'scarf' },                   w: 'slingshot', s: 'potlid', tk: 4, likes: [1, 1, 5, 1],   wit: 0.1,  aim: 48, win: 130, line: 'Trick after trick after trick.' },
  { id: 'fig',    name: 'Captain Fig',    species: 'otter',    stage: 5, wear: { neck: 'bandana', face: 'eyepatch' }, w: 'boomerang', s: 'woodsh', pw: [1, 0], tk: 3, likes: [3, 1, 2, 2],  wit: 0.2,  aim: 55, win: 180, line: 'Sails in fast. Watch for the boomerang.' },
  { id: 'nana',   name: 'Nana Thistle',   species: 'hedgehog', stage: 6, wear: { neck: 'pearls' },                  w: 'bow',       s: 'ironsh', pw: [3, 0], tk: 5, likes: [1, 3, 2, 2],   wit: 0.35, aim: 62, win: 260, line: 'Sweet as honey, until the bell rings.' },
  { id: 'prof',   name: 'Professor Wriggle', species: 'ferret', stage: 7, breed: 'stoat', wear: { face: 'glasses' }, w: 'icestaff', s: 'ironsh', pw: [6, 2], tk: 8, likes: [1, 1, 2, 2],   wit: 0.6,  aim: 68, win: 360, line: 'Remembers your last move. Surprise the Professor.' },
  { id: 'ember',  name: 'Sir Ember',      species: 'tiger',    stage: 7, breed: 'siberian', skin: 'ember', wear: {},                                  w: 'firestaff', s: 'crystal', pw: [1, 4], tk: 6, likes: [3, 1, 1, 3],  wit: 0.35, aim: 62, win: 500, line: 'Saves up stars, then BOOM. Block it!' },
  { id: 'nova',   name: 'Nova the Champion', species: 'wolf',  stage: 7, breed: 'arcticwolf', skin: 'galaxy', wear: { head: 'crown' },                   w: 'starblade', s: 'sunsh', pw: [9, 10], tk: 8, likes: [2, 2, 2, 3],   wit: 0.6,  aim: 84, win: 900, line: 'Nobody has ever beaten Nova twice.' },
];
export const RANKS = [['Bronze', 0, '#c98a5a'], ['Silver', 30, '#c4ccd6'], ['Gold', 80, '#f0c24a'], ['Platinum', 160, '#8fe0d8'], ['Champion', 300, '#c79aff']];
export const rankOf = n => RANKS.reduce((a, r) => (n >= r[1] ? r : a), RANKS[0]);
export const nextRank = n => RANKS.find(r => r[1] > n) || null;
// trophies won and lost, coins and how many wins a day pay coins
export const PAY = { live: [12, -6], copy: [5, -2], win: 45, lose: 10, wins: 12 };
