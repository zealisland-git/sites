// Everything you can buy, wear, eat or become in Tumbletail.

export const SPECIES = {
  dog:    { name: 'Dog',       starter: true,  fur: '#d99f62', belly: '#fff1dc', accent: '#9a6238', eyes: '#2e2433', blurb: 'Loyal, bouncy, always up for a run.' },
  cat:    { name: 'Cat',       starter: true,  fur: '#a7a3b3', belly: '#fbf6f0', accent: '#716c82', eyes: '#2f6b4f', blurb: 'Curious, cosy, secretly very cuddly.' },
  bunny:  { name: 'Bunny',     starter: true,  fur: '#f4e6d4', belly: '#ffffff', accent: '#cfa98a', eyes: '#4a2b3a', blurb: 'Gentle, hoppy, loves a tidy burrow.' },
  fox:    { name: 'Fox',       price: 900,  fur: '#e2793c', belly: '#fff4e6', accent: '#4a3138', eyes: '#2e2433', blurb: 'Clever and quick with a huge fluffy tail.' },
  panda:  { name: 'Panda',     price: 1400, fur: '#fbf8f2', belly: '#ffffff', accent: '#3b3742', eyes: '#211d28', blurb: 'Sleepy, round and impossible not to hug.' },
  dragon: { name: 'Dragonling', price: 2600, fur: '#6fb98f', belly: '#f7edc5', accent: '#3f7f73', eyes: '#54307a', blurb: 'Small wings, small roar, enormous heart.' },
};

export const STAGES = [
  { name: 'Teeny' },
  { name: 'Bouncy',   xp: 60,  coins: 120 },
  { name: 'Brave',    xp: 180, coins: 350 },
  { name: 'Gleaming', xp: 420, coins: 900 },
  { name: 'Grand',    xp: 900, coins: 2200 },
];

export const PATHS = {
  sun:     { name: 'Sunny',   line: 'A thick golden mane and wings', color: '#f5b83d' },
  moon:    { name: 'Moonlit', line: 'Dark wings and a starry coat', color: '#7d7fe0' },
  blossom: { name: 'Blossom', line: 'Flower garland and petal wings', color: '#ef8fb0' },
};

export const NEEDS = {
  food:    { name: 'Food',    decay: 0.20, low: 'is hungry',       pay: 0.70 },
  shelter: { name: 'Shelter', decay: 0.13, low: 'wants to go home', pay: 0.38 },
  bath:    { name: 'Bath',    decay: 0.13, low: 'feels mucky',     pay: 0.42 },
  sleep:   { name: 'Sleep',   decay: 0.15, low: 'is sleepy',       pay: 0.38 },
  love:    { name: 'Love',    decay: 0.18, low: 'wants a cuddle',  pay: 0.34 },
};

// ---- food -----------------------------------------------------------------
export const FOODS = {
  carrot:  { name: 'Crunchy carrot',  price: 5,  fill: 14, shop: 'market' },
  apple:   { name: 'Red apple',       price: 6,  fill: 16, shop: 'market' },
  kibble:  { name: 'Kibble bowl',     price: 8,  fill: 22, shop: 'market' },
  biscuit: { name: 'Bone biscuit',    price: 9,  fill: 24, shop: 'market' },
  fish:    { name: 'Silver fish',     price: 13, fill: 34, shop: 'market' },
  melon:   { name: 'Melon slice',     price: 15, fill: 38, shop: 'market' },
  stew:    { name: 'Veggie stew',     price: 24, fill: 60, shop: 'market' },
  slice:   { name: 'Pizza slice to go', price: 14, fill: 36, shop: 'pizza' },
};
export const SUPPLIES = {
  soap:   { name: 'Lavender soap', price: 10, line: 'Next bath pays double' },
  bomb:   { name: 'Bubble bomb',   price: 16, line: 'Next bath is half done already' },
};
export const TOPPINGS = {
  tomato:   { name: 'Tomato',   price: 4 },
  mushroom: { name: 'Mushroom', price: 4 },
  basil:    { name: 'Basil',    price: 4 },
  pepper:   { name: 'Pepper',   price: 4 },
  corn:     { name: 'Sweetcorn', price: 4 },
  olive:    { name: 'Olive',    price: 4 },
};
export const CAFE = {
  cocoa:    { name: 'Warm cocoa',      price: 14, line: '+12 Food, +18 Sleep', fill: { food: 12, sleep: 18 } },
  cupcake:  { name: 'Frosted cupcake', price: 18, line: '+16 Food, +20 Love',  fill: { food: 16, love: 20 } },
  smoothie: { name: 'Zoom smoothie',   price: 26, line: '+10 Food, double school pay for 3 min', fill: { food: 10 }, boost: 180 },
  pie:      { name: 'Hot berry pie',   price: 30, line: '+30 Food, +20 Shelter', fill: { food: 30, shelter: 20 } },
};

// ---- things to wear -------------------------------------------------------
export const SLOTS = { head: 'Head', face: 'Face', neck: 'Neck', body: 'Clothes', back: 'Back' };
export const WEAR = {
  party:    { name: 'Party hat',     slot: 'head', price: 40 },
  straw:    { name: 'Straw hat',     slot: 'head', price: 60 },
  beanie:   { name: 'Pom beanie',    slot: 'head', price: 75 },
  flowers:  { name: 'Flower crown',  slot: 'head', price: 95 },
  chef:     { name: 'Chef hat',      slot: 'head', price: 110 },
  tophat:   { name: 'Top hat',       slot: 'head', price: 150 },
  phones:   { name: 'Headphones',    slot: 'head', price: 180 },
  wizard:   { name: 'Wizard hat',    slot: 'head', price: 230 },
  crown:    { name: 'Golden crown',  slot: 'head', price: 450 },
  glasses:  { name: 'Round glasses', slot: 'face', price: 50 },
  shades:   { name: 'Cool shades',   slot: 'face', price: 90 },
  starry:   { name: 'Star glasses',  slot: 'face', price: 130 },
  bandana:  { name: 'Red bandana',   slot: 'neck', price: 35 },
  bowtie:   { name: 'Bow tie',       slot: 'neck', price: 45 },
  bell:     { name: 'Bell collar',   slot: 'neck', price: 55 },
  scarf:    { name: 'Woolly scarf',  slot: 'neck', price: 85 },
  pearls:   { name: 'Pearl string',  slot: 'neck', price: 160 },
  tee:      { name: 'Stripy tee',    slot: 'body', price: 70 },
  sweater:  { name: 'Heart sweater', slot: 'body', price: 115 },
  raincoat: { name: 'Raincoat',      slot: 'body', price: 130, line: 'Stays cosy in the rain' },
  pajamas:  { name: 'Star pajamas',  slot: 'body', price: 140, line: 'Sleeps faster' },
  tutu:     { name: 'Twirly tutu',   slot: 'body', price: 170 },
  balloon:  { name: 'Balloon',       slot: 'back', price: 60 },
  pack:     { name: 'School bag',    slot: 'back', price: 105, line: 'School pays 10% more' },
  cape:     { name: 'Hero cape',     slot: 'back', price: 155 },
  bwings:   { name: 'Butterfly wings', slot: 'back', price: 320 },
};

// ---- home -----------------------------------------------------------------
export const HOMES = [
  { id: 'box',      name: 'Cardboard box', price: 0,    cozy: 0,  line: 'A humble start' },
  { id: 'hut',      name: 'Twig hut',      price: 250,  cozy: 8,  line: 'Dry and snug' },
  { id: 'cottage',  name: 'Cottage',       price: 800,  cozy: 18, line: 'Real walls, real warm' },
  { id: 'treehouse', name: 'Treehouse',    price: 2000, cozy: 32, line: 'Up among the leaves' },
  { id: 'castle',   name: 'Tiny castle',   price: 4500, cozy: 55, line: 'Fit for a legend' },
];
export const FSLOTS = { bed: 'Beds', tub: 'Bathtubs', rug: 'Rugs', lamp: 'Lamps', plant: 'Plants', toy: 'Toys', wall: 'Wall', table: 'Tables' };
export const FURN = {
  mat:      { name: 'Straw mat',     slot: 'bed',  price: 0,   cozy: 0, rate: 9 },
  cushion:  { name: 'Cushion bed',   slot: 'bed',  price: 80,  cozy: 3, rate: 12 },
  bunk:     { name: 'Basket bed',    slot: 'bed',  price: 190, cozy: 5, rate: 15 },
  canopy:   { name: 'Canopy bed',    slot: 'bed',  price: 430, cozy: 9, rate: 20 },
  bucket:   { name: 'Wash bucket',   slot: 'tub',  price: 0,   cozy: 0, rate: 1 },
  clawfoot: { name: 'Clawfoot tub',  slot: 'tub',  price: 120, cozy: 3, rate: 1.4 },
  spa:      { name: 'Bubble spa',    slot: 'tub',  price: 390, cozy: 8, rate: 2 },
  round:    { name: 'Round rug',     slot: 'rug',  price: 50,  cozy: 2 },
  starrug:  { name: 'Star rug',      slot: 'rug',  price: 110, cozy: 4 },
  cloudrug: { name: 'Cloud rug',     slot: 'rug',  price: 240, cozy: 7 },
  lantern:  { name: 'Lantern',       slot: 'lamp', price: 40,  cozy: 2 },
  shroom:   { name: 'Mushroom lamp', slot: 'lamp', price: 120, cozy: 4 },
  moonlamp: { name: 'Moon lamp',     slot: 'lamp', price: 260, cozy: 7 },
  daisy:    { name: 'Daisy pot',     slot: 'plant', price: 35, cozy: 2 },
  cactus:   { name: 'Cactus',        slot: 'plant', price: 60, cozy: 3 },
  lemon:    { name: 'Lemon tree',    slot: 'plant', price: 165, cozy: 5 },
  toyball:  { name: 'Beach ball',    slot: 'toy',  price: 30,  cozy: 2 },
  teddy:    { name: 'Teddy',         slot: 'toy',  price: 140, cozy: 4 },
  slide:    { name: 'Play slide',    slot: 'toy',  price: 320, cozy: 7 },
  picture:  { name: 'Landscape',     slot: 'wall', price: 45,  cozy: 2 },
  bunting:  { name: 'Bunting',       slot: 'wall', price: 80,  cozy: 3 },
  starwin:  { name: 'Star window',   slot: 'wall', price: 220, cozy: 6 },
  tea:      { name: 'Tea table',     slot: 'table', price: 70, cozy: 3 },
  books:    { name: 'Bookcase',      slot: 'table', price: 150, cozy: 4 },
  tank:     { name: 'Fish tank',     slot: 'table', price: 300, cozy: 7 },
};
export const WALLS = [
  { id: '', name: 'As built', price: 0, color: null },
  { id: 'w1', name: 'Butter',  price: 40, color: '#f6dfa4' },
  { id: 'w2', name: 'Sage',    price: 40, color: '#bcd6b2' },
  { id: 'w3', name: 'Sky',     price: 40, color: '#b5d9e8' },
  { id: 'w4', name: 'Rose',    price: 40, color: '#f3c2c6' },
  { id: 'w5', name: 'Lilac',   price: 40, color: '#d3c5ec' },
  { id: 'w6', name: 'Night',   price: 80, color: '#4e5688' },
];

// ---- salon ----------------------------------------------------------------
export const FURS = {
  honey: '#d99f62', cocoa: '#8a5a3c', cream: '#f4e6d4', snow: '#fdfcf8', smoke: '#a7a3b3', coal: '#55505e', ginger: '#e2793c',
  rose: '#f2a3b6', coral: '#f28a74', lemon: '#f6da74', mint: '#9fdcbd', sky: '#93c8ec', lilac: '#bfa8e8', night: '#48548c',
};
export const EYES = { plum: '#2e2433', leaf: '#2f6b4f', sea: '#1f5f8f', amber: '#8a4f14', violet: '#54307a', berry: '#8d2447' };
export const PATTERNS = { none: 'Plain', patch: 'Eye patch', spots: 'Spots', stripes: 'Stripes', socks: 'Socks', mask: 'Mask' };
export const STYLES = { none: 'Natural', poof: 'Poof', swoop: 'Swoop', mohawk: 'Mohawk', curls: 'Curls' };
export const SALON_PRICE = { fur: 60, accent: 40, eyes: 45, pattern: 70, style: 55, spa: 35 };

// ---- school ---------------------------------------------------------------
export const SKILLS = {
  speed:  { name: 'Speed',  game: 'dash',   title: 'Hurdle Dash',   line: 'Jump the hurdles, grab the stars.' },
  smarts: { name: 'Smarts', game: 'chimes', title: 'Copy the Chimes', line: 'Watch the paw pads, then repeat.' },
  focus:  { name: 'Focus',  game: 'catch',  title: 'Treat Catch',   line: 'Catch treats, dodge smelly socks.' },
};

// ---- places, west to east along the bay -----------------------------------
export const PLACES = {
  school:  { name: 'School & Nursery', short: 'School',    ang: -108, color: '#c8574a', keeper: ['panda', { face: 'glasses', neck: 'bowtie' }], hello: 'Class is in! Which lesson today?' },
  market:  { name: 'Supermarket',      short: 'Market',    ang: -76,  color: '#5c9c4c', keeper: ['bunny', { head: 'straw' }], hello: 'Fresh this morning, all of it.' },
  pizza:   { name: 'Pizza Shop',       short: 'Pizza',     ang: -45,  color: '#e0643a', keeper: ['dog', { head: 'chef', neck: 'bandana' }], hello: 'Pick your toppings, I do the rest!' },
  acc:     { name: 'Accessory Shop',   short: 'Accessories', ang: -15, color: '#8a63b8', keeper: ['cat', { head: 'tophat', neck: 'pearls' }], hello: 'Try anything on. Looking is free.' },
  salon:   { name: 'Salon',            short: 'Salon',     ang: 15,   color: '#e0729a', keeper: ['fox', { head: 'flowers' }], hello: 'New colour? New look? Sit, sit!' },
  cafe:    { name: 'Cafe',             short: 'Cafe',      ang: 45,   color: '#2f9690', keeper: ['bunny', { head: 'beanie', neck: 'scarf' }], hello: 'Something warm or something zoomy?' },
  furn:    { name: 'House & Furniture', short: 'Furniture', ang: 76,  color: '#d98a2b', keeper: ['panda', { neck: 'bandana', head: 'beanie' }], hello: 'Homes up front, comfy things behind.' },
  home:    { name: 'Home',             short: 'Home',      ang: 108,  color: '#4f86c6' },
};

// ---- goals that lead a new player through the town --------------------------
export const GOALS = [
  { t: 'Give your pet a cuddle',            s: 'cuddles', n: 1, r: 15 },
  { t: 'Open Needs and feed your pet',      s: 'feeds',   n: 1, r: 15 },
  { t: 'Take a class at the School',        s: 'classes', n: 1, r: 25 },
  { t: 'Buy something at the Accessory Shop', s: 'accBuys', n: 1, r: 20 },
  { t: 'Change outfits in Dress up',        s: 'dresses', n: 1, r: 15 },
  { t: 'Give your pet a bath',              s: 'baths',   n: 1, r: 15 },
  { t: 'Put your pet to sleep',             s: 'sleeps',  n: 1, r: 15 },
  { t: 'Warm up at home with Shelter',      s: 'shelters', n: 1, r: 15 },
  { t: 'Evolve your pet to Bouncy',         s: 'stage',   n: 2, r: 60 },
  { t: 'Bake a pizza with toppings',        s: 'pizzas',  n: 1, r: 20 },
  { t: 'Order something at the Cafe',       s: 'cafes',   n: 1, r: 20 },
  { t: 'Move out of the cardboard box',     s: 'home',    n: 1, r: 60 },
  { t: 'Get a new look at the Salon',       s: 'salons',  n: 1, r: 30 },
  { t: 'Own 3 pieces of furniture',         s: 'furn',    n: 3, r: 40 },
  { t: 'Reach skill level 3 at School',     s: 'skill',   n: 3, r: 50 },
  { t: 'Evolve your pet to Brave',          s: 'stage',   n: 3, r: 100 },
  { t: 'Adopt a second pet at the Nursery', s: 'pets',    n: 2, r: 150 },
  { t: 'Evolve a pet to Gleaming',          s: 'stage',   n: 4, r: 250 },
  { t: 'Own the Tiny castle',               s: 'home',    n: 4, r: 500 },
  { t: 'Evolve a pet to Grand',             s: 'stage',   n: 5, r: 800 },
];

// ---- safe nicknames and stickers (no typing, so nothing personal is shared) --
export const NAME_A = ['Sunny', 'Misty', 'Jolly', 'Velvet', 'Pebble', 'Cloudy', 'Minty', 'Rusty', 'Golden', 'Snowy', 'Breezy', 'Cosy', 'Dotty', 'Fuzzy', 'Lucky', 'Maple', 'Starry', 'Toasty', 'Wavy', 'Zippy'];
export const NAME_B = ['Otter', 'Robin', 'Badger', 'Finch', 'Hedgehog', 'Seal', 'Wren', 'Mole', 'Puffin', 'Squirrel', 'Heron', 'Beaver', 'Newt', 'Sparrow', 'Koala', 'Lemur', 'Magpie', 'Turtle', 'Walrus', 'Yak'];
export const STICKERS = ['Yay!', 'So cute!', 'Thank you!', 'Good luck!', 'Nice outfit!', 'High five!'];
export const GIFT_AMOUNTS = [10, 25, 50, 100];
export const PET_NAMES = ['Biscuit', 'Clover', 'Pip', 'Mochi', 'Waffles', 'Juniper', 'Button', 'Nimbus', 'Peaches', 'Tofu', 'Marble', 'Ziggy'];
