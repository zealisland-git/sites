// Items, kits, minigames, bot types and ranks.

export const ITEMS = {
  blade: { name: 'Blade', kind: 'melee', dmg: 6, cd: 12, kb: 0.4, desc: 'Fast and reliable.' },
  axe: { name: 'Axe', kind: 'melee', dmg: 8.5, cd: 20, kb: 0.45, breaksShield: true, desc: 'Slow. A charged swing knocks a shield out of use.' },
  paddle: { name: 'Paddle', kind: 'melee', dmg: 0, cd: 9, kb: 0.62, desc: 'No damage, big shove.' },
  pick: { name: 'Pick', kind: 'melee', dmg: 2, cd: 10, kb: 0.4, breaksBlocks: true, desc: 'Hold attack to break placed blocks.' },
  bow: { name: 'Bow', kind: 'bow', desc: 'Hold Use to draw, let go to shoot.' },
  sunfruit: { name: 'Sunfruit', kind: 'food', use: 28, heal: 6, absorb: 4, desc: 'Hold Use to eat: heals 6 and adds a small shield.' },
  healflask: { name: 'Heal flask', kind: 'flask', color: '#ff5d8f', desc: 'Throw at your feet to heal.' },
  swiftflask: { name: 'Swift flask', kind: 'flask', color: '#48c7ff', desc: 'Faster running for 20 seconds.' },
  venomflask: { name: 'Venom flask', kind: 'flask', color: '#9be03a', desc: 'Hurts anyone caught in the splash.' },
  bomb: { name: 'Bomb', kind: 'throw', cd: 12, regen: 34, max: 3, desc: 'Blows up on contact or after two seconds.' },
  pebble: { name: 'Pebble', kind: 'throw', cd: 5, regen: 22, max: 8, desc: 'Small push from far away.' },
  gust: { name: 'Gust orb', kind: 'throw', cd: 12, regen: 150, max: 2, desc: 'A strong push where it lands.' },
  block: { name: 'Blocks', kind: 'block', desc: 'Hold Use to place.' },
  shield: { name: 'Shield', kind: 'shield', desc: 'Hold Use to block from the front.' },
};

const kit = (items, extra = {}) => ({ items, ...extra });
export const KITS = {
  basic: kit([['blade', 1], ['bow', 8], ['sunfruit', 2]], { armor: 0.4 }),
  ring: kit([['paddle', 1], ['gust', 2]], { armor: 0 }),
  longbow: kit([['bow', 64], ['sunfruit', 1]], { armor: 0.3 }),
  bulwark: kit([['axe', 1], ['blade', 1], ['sunfruit', 1]], { armor: 0.4, offhand: 'shield' }),
  bridge: kit([['blade', 1], ['block', 64], ['pick', 1], ['bow', 4], ['sunfruit', 1]], { armor: 0.35 }),
  alchemy: kit([['blade', 1], ['healflask', 6], ['venomflask', 2], ['swiftflask', 1]], { armor: 0.42 }),
  bombs: kit([['bomb', 3]], { armor: 0.15 }),
  crumble: kit([['pebble', 8], ['paddle', 1]], { armor: 0 }),
  rumble: kit([['blade', 1], ['bow', 10], ['sunfruit', 3]], { armor: 0.45 }),
  mayhem: kit([['blade', 1], ['bow', 6], ['sunfruit', 1]], { armor: 0.35 }),
  blast: kit([['bow', 64]], { armor: 0.3 }),
  titan: kit([['blade', 1], ['bow', 24], ['sunfruit', 4]], { armor: 0.45, offhand: 'shield' }),
  gauntlet: kit([['blade', 1], ['bow', 16], ['sunfruit', 3]], { armor: 0.5, offhand: 'shield' }),
};

// cost = points to unlock. first = round wins needed. secs = time limit of a round.
export const MODES = {
  classic: {
    name: 'Classic Duel', cost: 0, kit: 'basic', maps: ['flat', 'crossways', 'terraces', 'pond', 'bounce'], first: 2, secs: 150, friend: true, color: '#ef7b45', icon: 'blade',
    tag: 'Blade, bow, sunfruit', how: 'Win two rounds. Knock your rival down to zero health.',
    tips: ['Wait for the bar under your crosshair to fill before swinging.', 'Hit while falling for a critical.', 'Sprint into a hit for extra knockback.'],
  },
  ringout: {
    name: 'Ring Out', cost: 80, kit: 'ring', maps: ['ring', 'stepstone', 'icering'], first: 3, secs: 90, friend: true, noDamage: true, color: '#e2778b', icon: 'paddle',
    tag: 'Shove them off the edge', how: 'Nobody loses health here. Knock your rival off the platform. First to three.',
    tips: ['Stay nearer the middle than your rival.', 'A gust orb at your own feet can save a bad fall.'],
  },
  longbow: {
    name: 'Longbow', cost: 160, kit: 'longbow', maps: ['colonnade', 'crossways'], first: 2, secs: 150, friend: true, color: '#7d63b5', icon: 'bow',
    tag: 'Bows only', how: 'Only bows. Use the cover. Win two rounds.',
    tips: ['Draw fully: a full shot hits more than twice as hard.', 'Aim a little above far targets.'],
  },
  bulwark: {
    name: 'Bulwark', cost: 280, kit: 'bulwark', maps: ['flat', 'terraces'], first: 2, secs: 150, friend: true, color: '#2f8f8b', icon: 'shield',
    tag: 'Axe, blade and shield', how: 'Hold Use to raise your shield. A charged axe swing disables theirs. Win two rounds.',
    tips: ['Axe to open the shield, blade to finish.', 'You cannot swing while the shield is up.'],
  },
  skybridge: {
    name: 'Skybridge', cost: 400, kit: 'bridge', maps: ['skybridge'], first: 3, secs: 300, friend: true, color: '#3f8cff', icon: 'block',
    tag: 'Bridge the gap, jump in their goal', how: 'Build across to the other island and drop into the far goal. First to three. Falling only sends you home, and a knockout heals you fully.',
    tips: ['At an edge, look down and hold Use to build ahead. Hold C to sneak so you cannot fall.', 'The pick breaks placed blocks. The islands themselves cannot be broken.'],
  },
  alchemy: {
    name: 'Alchemy', cost: 550, kit: 'alchemy', maps: ['flat', 'basin', 'pond'], first: 2, secs: 180, friend: true, color: '#c84f9b', icon: 'healflask',
    tag: 'Six heal flasks, one blade', how: 'Throw heal flasks at your feet to stay alive. Win two rounds.',
    tips: ['Look down and throw while running forward.', 'Splashes hit your rival too, if they are close.'],
  },
  bombs: {
    name: 'Bomb Bowl', cost: 700, kit: 'bombs', maps: ['basin', 'crossways', 'bounce'], first: 2, secs: 120, friend: true, color: '#e8564f', icon: 'bomb',
    tag: 'Bombs that never run out', how: 'You get a new bomb every couple of seconds. Win two rounds.',
    tips: ['Aim at the ground near their feet.', 'Jump with your own blast to fly. It only hurts a little.'],
  },
  crumble: {
    name: 'Crumble', cost: 850, kit: 'crumble', maps: ['crumble'], first: 2, secs: 120, friend: true, noDamage: true, color: '#5fb9dc', icon: 'pebble',
    tag: 'The floor falls behind you', how: 'Tiles drop a moment after you touch them. Last one standing wins. First to two.',
    tips: ['Never stop moving.', 'Push rivals into gaps with pebbles.'],
  },
  mayhem: {
    name: 'Mayhem', cost: 950, kit: 'mayhem', maps: ['flat', 'crossways', 'bounce'], first: 3, secs: 75, crates: 160, color: '#ff6fae', icon: 'star',
    tag: 'A wild new rule every round', how: 'Each round has a surprise twist: moon gravity, bomb rain, giants, a hot bomb to pass on, and more. First to three.',
    tips: ['Read the twist before the countdown ends.', 'Crates drop in with power-ups. Just walk over them.'],
  },
  rumble: {
    name: 'Rumble', cost: 1100, kit: 'rumble', maps: ['terraces', 'crossways', 'bounce'], first: 1, secs: 240, bots: 4, crates: 140, color: '#d68b1f', icon: 'axe',
    tag: 'You and four bots, all against all', how: 'Five fighters, no teams. Be the last one standing.',
    tips: ['Let them fight each other first.', 'Each knockout gives you back some health.', 'Grab the crates that drop in.'],
  },
  gauntlet: {
    name: 'Gauntlet', cost: 1400, kit: 'gauntlet', maps: ['colonnade', 'flat', 'terraces'], first: 1, secs: 420, waves: 5, color: '#8c3b5a', icon: 'sunfruit',
    tag: 'Five bots in a row, one life', how: 'Beat five bots one after another without falling. You heal a little between fights.',
    tips: ['Save sunfruit for the last two.', 'You carry a shield: hold Use with the blade out.'],
  },
  titan: {
    name: 'Titan', cost: 1800, kit: 'titan', maps: ['pit'], first: 1, secs: 360, boss: true, color: '#b01f3a', icon: 'skull',
    tag: 'Beat a giant boss', how: 'One of three giant bosses at random. Watch for its warning pose, dodge the big attack, then strike.',
    tips: ['Jump over shockwaves.', 'Make the Stomper charge into a wall: it gets dizzy and takes extra damage.', 'The Hive is protected until its helpers are gone.'],
  },
};
export const MODE_KEYS = Object.keys(MODES);
export const RANKED_COST = 300;      // price of the ranked pass
export const RANKED_NEEDS = 4;       // minigames you must own first (Classic counts)

// Mayhem: one of these each round.
export const TWISTS = {
  moon: { name: 'Moon gravity', hint: 'Jump high, float down', phys: { gravity: 0.32 }, noFall: true },
  sugar: { name: 'Sugar rush', hint: 'Everybody runs very fast', phys: { speed: 1.6 } },
  sling: { name: 'Slingshot', hint: 'Hits send you flying', kb: 2.2, noFall: true },
  glass: { name: 'Made of glass', hint: 'One good hit ends it', dmg: 8 },
  tiny: { name: 'Tiny fighters', hint: 'Small and hard to hit', scale: 0.5 },
  giant: { name: 'Giants', hint: 'Long reach, big targets', scale: 1.7 },
  rain: { name: 'Bomb rain', hint: 'Watch the sky', rain: true, noFall: true },
  blast: { name: 'Blast bows', hint: 'Every arrow explodes', kit: 'blast', blast: true, noFall: true },
  leech: { name: 'Leeches', hint: 'Hits heal you', leech: 0.7 },
  ice: { name: 'Ice rink', hint: 'No grip anywhere', floor: 'ice' },
  tramp: { name: 'Trampoline floor', hint: 'Pink tiles bounce you', floor: 'bounce', noFall: true },
  dark: { name: 'Lights out', hint: 'You can only see a few steps', dark: true },
  potato: { name: 'Hot bomb', hint: 'Hit your rival to pass it on', potato: true, dmg: 0.25 },
  spring: { name: 'Super springs', hint: 'Jump very high', phys: { jump: 1.75 }, noFall: true },
  party: { name: 'Crate party', hint: 'Power-ups everywhere', crates: 45 },
};
export const CRATE_KINDS = {
  heal: { name: 'Big heal' }, guard: { name: 'Golden shield' }, swift: { name: 'Swift feet' },
  might: { name: 'Double damage' }, spring: { name: 'Spring boots' }, shock: { name: 'Shockwave' },
};
export const BOSSES = {
  stomper: { name: 'Grand Stomper', color: '#8a5a3b', accent: '#ffd08a', crest: 'horns', scale: 2.4, speed: 0.95, hp: 1.6, dmg: 0.62 },
  bombardier: { name: 'Madam Boom', color: '#4a4f8f', accent: '#ff9d5c', crest: 'tophat', scale: 2.0, speed: 1.0, hp: 0.75, dmg: 0.34 },
  hive: { name: 'The Hive', color: '#b5871e', accent: '#ffe95c', crest: 'antenna', scale: 2.1, speed: 0.75, hp: 0.75, dmg: 0.22 },
};
export const BOSS_KEYS = Object.keys(BOSSES);
export function pickBoss(skill, only = null, rng = Math.random, ease = null) {
  const k = only || BOSS_KEYS[Math.floor(rng() * BOSS_KEYS.length)], b = BOSSES[k];
  return { kind: 'bot', boss: k, type: 'ace', name: b.name, color: b.color, accent: b.accent, crest: b.crest, scale: b.scale, skill, baseHp: Math.round((62 + 78 * skill) * b.hp * (ease ? ease.boss : 1)), dmgMul: b.dmg ? b.dmg + 0.3 * skill : 1 };
}

// Types of bot. skill is mixed in separately, so any type can be weak or strong.
export const BOT_TYPES = {
  sprout: { name: 'Sprout', style: 'New to this. Slow to react.', color: '#8fc95a', accent: '#e8f7c8', max: 0.32, crest: 'leaf', dist: 2.4, strafe: 0.2, jump: 0.08, caution: 0.2 },
  rusher: { name: 'Bolt', style: 'Runs straight at you and never lets up.', color: '#f2b632', accent: '#fff3c4', crest: 'fin', dist: 2.0, strafe: 0.6, jump: 0.35, rush: true, caution: 0.1 },
  strafer: { name: 'Swivel', style: 'Circles around you while swinging.', color: '#39b7a5', accent: '#d7fff6', crest: 'ring', dist: 2.7, strafe: 1, jump: 0.12, caution: 0.35 },
  turtle: { name: 'Bastion', style: 'Keeps back, blocks, and punishes misses.', color: '#6b8f4e', accent: '#e4efcf', crest: 'slab', dist: 3.0, strafe: 0.65, jump: 0.08, counter: true, caution: 0.8 },
  sniper: { name: 'Longshot', style: 'Wants distance. Hits, then backs away.', color: '#7a6fd0', accent: '#e6e1ff', crest: 'scope', dist: 3.0, strafe: 0.6, jump: 0.15, kite: true, caution: 0.6 },
  trickster: { name: 'Jester', style: 'Jumps, feints and goes for criticals.', color: '#d8549b', accent: '#ffd9ee', crest: 'horns2', dist: 2.6, strafe: 0.8, jump: 0.6, feint: true, caution: 0.3 },
  berserk: { name: 'Fury', style: 'Gets sharper the more you hurt it.', color: '#d6402f', accent: '#ffd3c4', crest: 'horns', dist: 2.2, strafe: 0.5, jump: 0.3, rage: true, caution: 0 },
  ace: { name: 'Ace', style: 'Good at everything.', color: '#2b3a67', accent: '#ffd86b', crest: 'halo', dist: 2.8, strafe: 0.9, jump: 0.3, min: 0.72, caution: 0.5 },
};
export const BOT_KEYS = Object.keys(BOT_TYPES);
const CALLSIGNS = ['Pip', 'Moss', 'Tango', 'Nova', 'Rook', 'Juno', 'Flint', 'Echo', 'Biscuit', 'Comet', 'Waffle', 'Onyx', 'Maple', 'Zigzag', 'Dash', 'Pepper', 'Quill', 'Socks', 'Ember', 'Turbo', 'Pixel', 'Noodle', 'Vector', 'Clover'];

export function pickBot(skill, rng = Math.random, only = null) {
  const pool = only ? [only] : BOT_KEYS.filter(k => (BOT_TYPES[k].max ?? 1) >= skill - 0.04 && (BOT_TYPES[k].min ?? 0) <= skill + 0.06);
  const type = pool[Math.floor(rng() * pool.length)] || 'strafer';
  const name = CALLSIGNS[Math.floor(rng() * CALLSIGNS.length)] + ' the ' + BOT_TYPES[type].name;
  return { kind: 'bot', type, name, skill: Math.max(BOT_TYPES[type].min ?? 0, Math.min(BOT_TYPES[type].max ?? 1, skill)) };
}

// The help a player gets against bots. x = 0 is the most help, 1 is none, and a little below 0 is for a losing run.
export function easeAt(x) {
  x = Math.max(-0.5, Math.min(1, x));
  const h = 1 - x;
  return {
    dmg: 1 - 0.58 * h,    // bots do this share of their damage to you
    kb: 1 - 0.35 * h,     // and shove you this much
    push: 1 + 0.2 * h,    // your shoves
    aim: 0.28 * h,        // extra width of a bot for your swings and shots
    slow: h,              // how much longer bots wait between attacks
    heal: Math.min(1, h), // faster healing, and Crumble tiles that hold longer
    shy: 6 * h,           // Rumble bots would rather fight each other
    boss: 1 - 0.2 * h,   // boss health
  };
}
export const DIFFICULTY = {
  easy: { name: 'Easy', skill: [0, 0.12], ease: 0.06, mult: 0.7, note: 'Slow bots that hit softly. Your swings are easy to land.' },
  normal: { name: 'Normal', skill: [0.08, 0.28], ease: 0.35, mult: 1, note: 'Bots put up a fight, with a little help for you.' },
  hard: { name: 'Hard', skill: [0.35, 0.65], ease: 0.75, mult: 1.6, note: 'Quick bots that hit nearly as hard as you do.' },
};
// Who you meet in a match. sk() gives the skill of each bot.
export function lineup(k, sk, me, ease = null) {
  const m = MODES[k];
  if (m.waves) {
    const base = sk(), waveSpecs = Array.from({ length: m.waves }, (_, i) => pickBot(Math.max(0, Math.min(1, base * (0.5 + i * 0.11) - 0.06 + i * 0.015))));
    return { fighters: [me, waveSpecs[0]], waveSpecs, skill: base };
  }
  if (m.boss) { const b = pickBoss(sk(), null, Math.random, ease); return { fighters: [me, b], waveSpecs: null, skill: b.skill }; }
  const n = m.bots || 1, bots = Array.from({ length: n }, () => pickBot(n > 1 ? sk() * 0.8 : sk()));
  return { fighters: [me, ...bots], waveSpecs: null, skill: bots.reduce((s, b) => s + b.skill, 0) / n };
}
export const BASE_WIN = 30;

// ---------------------------------------------------------------- ranks
export const TIERS = [
  { name: 'Bronze', color: '#b9733b', dark: '#7d4820', divs: 3 },
  { name: 'Silver', color: '#a9b6c4', dark: '#6d7c8d', divs: 3 },
  { name: 'Gold', color: '#f2bd2e', dark: '#a87808', divs: 3 },
  { name: 'Platinum', color: '#4fc1b4', dark: '#1f7f76', divs: 3 },
  { name: 'Diamond', color: '#5aa4f5', dark: '#2560b8', divs: 3 },
  { name: 'Master', color: '#a66bf0', dark: '#6330ad', divs: 3 },
  { name: 'Pro', color: '#ff5a5f', dark: '#b01f3a', divs: 1 },
];
export const DIV_RP = 100;
export const PRO_RP = 1800;

export function rankOf(rp) {
  if (rp >= PRO_RP) return { tier: 6, div: 0, label: 'Pro', color: TIERS[6].color, dark: TIERS[6].dark, into: rp - PRO_RP, need: 0, index: 18 };
  const index = Math.max(0, Math.floor(rp / DIV_RP)), tier = Math.floor(index / 3), div = index % 3;
  return { tier, div, label: `${TIERS[tier].name} ${['III', 'II', 'I'][div]}`, color: TIERS[tier].color, dark: TIERS[tier].dark, into: rp - index * DIV_RP, need: DIV_RP, index };
}
// Skill of the bots you meet at this rank.
const rankedMid = t => 0.04 + 0.9 * Math.pow(t, 1.35);
export function rankedSkill(rp, rng = Math.random) {
  return Math.max(0, Math.min(1, rankedMid(Math.min(1, rp / PRO_RP)) + (rng() - 0.5) * 0.14));
}
export const rankedEase = rp => easeAt(0.1 + 1.05 * rp / PRO_RP); // next to none left from Master up
export function rankedDelta(rp, won, botSkill, streak) {
  const t = Math.min(1, rp / PRO_RP), diff = botSkill - rankedMid(t);
  if (won) return Math.round(32 - t * 10 + diff * 60 + (streak >= 3 ? 5 : 0));
  return -Math.round(Math.max(4, 6 + t * 17 - diff * 50));
}
