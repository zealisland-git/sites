// The Arena: what the Weapon Store sells, the powers and who can learn them, the ranks and the challengers. No drawing here.
// How a battle works is in brawl.js. The server uses both files too (worker/evopets-ring.js), so never import anything here.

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
// ---- Arena powers: every pet learns its own, by training in the Power Room. They are used only in the ring -----------------------
// The place in this list is the power's number, which saves, trades and the server know: add new ones at the end. lv: the lowest level that can train.
// What each one does, and how long it needs to rest, is in POW in brawl.js
export const POWERS = [null,
  { id: 'fire',   name: 'Fire Burst',    lv: 1, color: '#ff6a3a', line: 'Flames burst out all around you, and it keeps burning a little.' },
  { id: 'ice',    name: 'Ice Coat',      lv: 1, color: '#8ad4ff', line: 'For a few seconds, hits do very little to you.' },
  { id: 'heal',   name: 'Healing Light', lv: 1, color: '#8aff9a', line: 'Gives you 20 health back.' },
  { id: 'zap',    name: 'Lightning Zap', lv: 2, color: '#ffe14a', line: 'Lightning strikes where the other pet stands.' },
  { id: 'star',   name: 'Star Rain',     lv: 2, color: '#ffc8f0', line: 'Stars fall all around the other pet.' },
  { id: 'freeze', name: 'Deep Freeze',   lv: 3, color: '#5aa8ff', line: 'A ball of ice. Who it hits can’t move for a moment.' },
  { id: 'mirror', name: 'Magic Mirror',  lv: 3, color: '#d8e4f4', line: 'For a few seconds, shots fly back and half of every hit bounces off.' },
  { id: 'vine',   name: 'Life Vine',     lv: 3, color: '#5ad07a', line: 'Vines hold the other pet and give you some of its health. Stand near.' },
  { id: 'shadow', name: 'Shadow Step',   lv: 4, color: '#b06aff', line: 'You turn into a fast shadow that nothing can hit.' },
  { id: 'comet',  name: 'Comet Crash',   lv: 5, color: '#ff9a4a', line: 'A huge comet lands where the other pet stands. It is slow, but WOW.' },
  { id: 'gust',   name: 'Wind Gust',     lv: 1, color: '#a8f0e0', line: 'Blows the other pet away, and everything that is flying at you.' },
  { id: 'wave',   name: 'Water Wave',    lv: 2, color: '#4aa8ff', line: 'A wide wave rolls across the ring.' },
  { id: 'quake',  name: 'Earthquake',    lv: 4, color: '#c8945a', line: 'The ground shakes around you. Who is near gets dizzy, shield or not.' },
  { id: 'roar',   name: 'Mighty Roar',   lv: 2, color: '#ffb84a', line: 'The other pet gets scared: its hits are weak for 5 seconds.' },
  { id: 'turbo',  name: 'Turbo Paws',    lv: 2, color: '#ffe86a', line: 'You run and hit much faster for 4 seconds.' },
  { id: 'song',   name: 'Sleepy Song',   lv: 3, color: '#d0a0ff', line: 'A slow tune that follows the other pet and sends it to sleep.' },
  { id: 'bubble', name: 'Bubble Shield', lv: 1, color: '#9ae8ff', line: 'A bubble around you that takes the next hits.' },
  { id: 'leaf',   name: 'Leaf Storm',    lv: 1, color: '#9ad85a', line: 'Five sharp leaves fly out like a fan.' },
  { id: 'giant',  name: 'Giant Size',    lv: 4, color: '#ff8ac0', line: 'You grow huge for 5 seconds: harder hits, longer reach, and nothing stops you.' },
  { id: 'beam',   name: 'Sun Beam',      lv: 4, color: '#ffd24a', line: 'Wait for it… then a beam of light shoots right across the ring.' },
];
export const powNo = id => POWERS.findIndex(x => x && x.id === id), TAKE = 4; // how many powers a pet takes into a battle
// what a pet does to learn one: the harder the power, the more lessons
export const LESSONS = { dodge: 'Keep out of the way', block: 'Hold your shield', use: 'Try the power', spar: 'Practice battle' };
export const lessonsOf = w => (w.lv < 2 ? ['dodge', 'use'] : w.lv < 4 ? ['dodge', 'block', 'use'] : ['dodge', 'block', 'use', 'spar']);
// who can't learn what, and why. Everybody can learn Healing Light
const CANT = {
  fire: ['loves cold water too much to play with fire', 'otter capybara penguin duck beaver frog crocodile axolotl hippo polarbear snowleopard turtle'],
  ice: ['comes from a hot place, and ice makes it shiver', 'camel lion meerkat giraffe zebra kangaroo crocodile cheetah monkey hippo rhino elephant phoenix'],
  zap: ['is always wet, and lightning and water don’t mix', 'frog axolotl duck otter flamingo beaver'],
  star: ['digs under the ground and hardly ever sees the stars', 'badger meerkat hamster piglet bunny'],
  freeze: ['has too much fire inside to freeze anything', 'phoenix dragon camel lion redpanda fox'],
  mirror: ['barks at mirrors or hides from them', 'dog hedgehog deer turtle skunk badger sloth'],
  vine: ['is a hunter and has no patience for plants', 'crocodile penguin polarbear snowleopard lion tiger cheetah wolf owl'],
  shadow: ['is too big to hide in a shadow', 'elephant giraffe hippo rhino polarbear bear camel calf pony unicorn donkey zebra llama'],
  comet: ['is too small to pull a comet out of the sky', 'mouse hamster chinchilla hedgehog duck frog bunny squirrel axolotl ferret'],
  gust: ['is too heavy to dance with the wind', 'elephant hippo rhino turtle bear crocodile capybara panda'],
  wave: ['does not like to get wet', 'cat lamb chinchilla camel fox phoenix llama meerkat goat squirrel owl'],
  quake: ['is too light to shake the ground', 'mouse hamster chinchilla hedgehog duck frog bunny squirrel axolotl ferret owl flamingo cat meerkat koala penguin redpanda'],
  roar: ['has a voice that is much too soft', 'mouse hamster bunny lamb hedgehog squirrel chinchilla deer giraffe turtle axolotl duck'],
  turbo: ['is never in a hurry', 'sloth turtle koala capybara panda elephant hippo polarbear axolotl'],
  song: ['can’t sing in tune', 'crocodile rhino raccoon badger goat donkey tiger hippo skunk beaver polarbear'],
  bubble: ['pops every bubble with its horns, spikes or claws', 'hedgehog goat rhino cat owl snowleopard tiger calf lion bear'],
  leaf: ['eats the leaves before it can throw them', 'giraffe koala panda goat lamb camel hippo elephant llama'],
  giant: ['is huge already', 'elephant giraffe hippo rhino'],
  beam: ['is a night animal, asleep when the sun is out', 'owl raccoon koala hedgehog skunk badger chinchilla wolf snowleopard'],
};
export const cantLearn = (species, id) => { const c = CANT[id]; return c && c[1].split(' ').includes(species) ? c[0] : ''; };
// what the powers cost when they were still sold (until December 13, 2026). Every player gets these coins back once
export const OLD_PRICE = { fire: 400, ice: 400, heal: 700, zap: 900, star: 1100, freeze: 1400, mirror: 1800, vine: 2200, shadow: 3000, comet: 4500 };

// ---- the ladder: beat one to meet the next ------------------------------------------------------
// sk: how well it plays (0 to 1), dm: how hard it hits (1 = as hard as a player), hit: how eager it is to attack, guard: how often it hides behind its shield, pw: the numbers of its powers
export const LADDER = [
  { id: 'pip',    name: 'Pip',            species: 'mouse',    stage: 2, wear: { neck: 'bandana' },                 w: 'stick',     s: '',       tk: 0, sk: 0.05, hit: 0.9, dm: 0.65, guard: 0,   win: 60,  line: 'Attack, attack, attack! Pip never thinks of anything else.' },
  { id: 'bonk',   name: 'Bonkers',        species: 'hamster',  stage: 3, wear: { head: 'chef' },                    w: 'pan',       s: 'potlid', tk: 1, sk: 0.2, hit: 0.3, dm: 1.2, guard: 1,   win: 90,  line: 'Hides behind a pot lid most of the time.' },
  { id: 'dizzy',  name: 'Dizzy Lizzy',    species: 'ferret',   stage: 4, wear: { neck: 'scarf' },                   w: 'slingshot', s: 'potlid', pw: [11], tk: 4, sk: 0.26, hit: 0.6, dm: 0.6, guard: 0.3, win: 130, line: 'Runs around and shoots berries from far away. Get close!' },
  { id: 'fig',    name: 'Captain Fig',    species: 'otter',    stage: 5, wear: { neck: 'bandana', face: 'eyepatch' }, w: 'boomerang', s: 'woodsh', pw: [12], tk: 3, sk: 0.4, hit: 0.7, dm: 0.98, guard: 0.4, win: 180, line: 'The boomerang comes back, so watch your tail. And mind the wave!' },
  { id: 'nana',   name: 'Nana Thistle',   species: 'hedgehog', stage: 6, wear: { neck: 'pearls' },                  w: 'bow',       s: 'ironsh', pw: [3, 18], tk: 5, sk: 0.46, hit: 0.5, dm: 0.48, guard: 0.5, win: 260, line: 'Sweet as honey, until the bell rings.' },
  { id: 'prof',   name: 'Professor Wriggle', species: 'ferret', stage: 7, breed: 'stoat', wear: { face: 'glasses' }, w: 'icestaff', s: 'ironsh', pw: [6, 2, 16], tk: 8, sk: 0.55, hit: 0.6, dm: 0.52, guard: 0.45, win: 360, line: 'Freezes you, or sings you to sleep. Step aside in time.' },
  { id: 'ember',  name: 'Sir Ember',      species: 'tiger',    stage: 7, breed: 'siberian', skin: 'ember', wear: {},                                  w: 'firestaff', s: 'crystal', pw: [1, 4, 14], tk: 6, sk: 0.72, hit: 0.9, dm: 0.9, guard: 0.4, win: 500, line: 'Roars, burns and never stands still.' },
  { id: 'nova',   name: 'Nova the Champion', species: 'wolf',  stage: 7, breed: 'arcticwolf', skin: 'galaxy', wear: { head: 'crown' },                   w: 'starblade', s: 'sunsh', pw: [9, 10, 15, 3], tk: 8, sk: 0.86, hit: 0.8, dm: 0.64, guard: 0.6, win: 900, line: 'Nobody has ever beaten Nova twice.' },
];
export const RANKS = [['Bronze', 0, '#c98a5a'], ['Silver', 30, '#c4ccd6'], ['Gold', 80, '#f0c24a'], ['Platinum', 160, '#8fe0d8'], ['Champion', 300, '#c79aff']];
export const rankOf = n => RANKS.reduce((a, r) => (n >= r[1] ? r : a), RANKS[0]);
export const nextRank = n => RANKS.find(r => r[1] > n) || null;
// trophies won and lost, coins and how many wins a day pay coins
export const PAY = { live: [12, -6], copy: [5, -2], win: 45, lose: 10, wins: 12 };
