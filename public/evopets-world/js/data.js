// Everything you can buy, wear, eat, hatch or become in EvoPets:World.
import { XMAS } from './winter.js';
// win: sold only in the holidays (what you own keeps working), but winter clothes stay in the shops (only accessories have `rar`). prize: never sold
// vip: sold only on VIP Island
export const inShop = x => !x.prize && !x.vip && (!x.win || XMAS || !!x.rar);

// The seven levels every pet grows through. Each animal has its own name for the first six; the last is always Evo.
export const LEVELS = ['Baby', 'Child', 'Pre-teen', 'Teenager', 'Adult', 'Senior', 'Evo'];
// one color for each level, shown on name tags and next to names
export const LEVEL_COLORS = ['#b4aea6', '#7fcf6a', '#5fb4f2', '#c08af0', '#f5a04a', '#f0695c', '#ffd24a'];
export const STAGES = [
  { xp: 0, coins: 0 },
  // tricks: how many it must know · care: the lowest any of its needs may be, in percent
  { xp: 60,   coins: 80,   line: 'A soft glow wakes up around your pet' },
  { xp: 170,  coins: 240,  line: 'Glowing marks spread across the coat' },
  { xp: 360,  coins: 600,  tricks: 1, line: 'A first special feature appears' },
  { xp: 650,  coins: 1300, tricks: 2, line: 'Fully grown, with a strong aura' },
  { xp: 1100, coins: 2600, tricks: 3, care: 60, line: 'A grand elder with a blazing aura' },
  { xp: 1900, coins: 5500, tricks: 5, care: 75, line: 'Huge, wrapped in white light, with a power' },
];
export const RARITY = {
  common:    { name: 'Common',    color: '#c9c1b4', bonus: 0 },
  uncommon:  { name: 'Uncommon',  color: '#9fd08a', bonus: 0.05 },
  rare:      { name: 'Rare',      color: '#7fbdf0', bonus: 0.1 },
  epic:      { name: 'Epic',      color: '#c796ff', bonus: 0.18 },
  legendary: { name: 'Legendary', color: '#ffc35c', bonus: 0.3 },
};
// What one Evo power does (see powers.js). Every animal has exactly one, with its own name and look.
export const POWERS = {
  dash:     { cool: 14, verb: 'Run at blazing speed' },
  leap:     { cool: 8,  verb: 'Make a giant leap' },
  blink:    { cool: 5,  verb: 'Vanish and reappear ahead' },
  fly:      { cool: 24, verb: 'Fly over the town' },
  nova:     { cool: 75, verb: 'Release a blast that shakes coins loose' },
  treasure: { cool: 90, verb: 'Sense and dig up hidden treasure' },
  heal:     { cool: 240, verb: 'Fill needs and keep them full' },
  sky:      { cool: 120, verb: 'Change the sky and fill a need' },
  calm:     { cool: 240, verb: 'Stop all needs from dropping for a while' },
};
const sp = (name, rarity, colors, names, evo, blurb, o = {}) => ({ name, rarity, fur: colors[0], belly: colors[1], accent: colors[2], eyes: colors[3], names, evo: { name: evo[0], el: evo[1], aura: evo[2], mark: evo[3], power: { kind: evo[4], name: evo[5], line: evo[6] }, look: { fur: evo[7][0], belly: evo[7][1], accent: evo[7][2], eyes: evo[7][3] }, kit: evo[8] }, blurb, ...o });
const nw = (name, rarity, colors, names, el, mark, power, kit, blurb, o) => sp(name, rarity, colors, names, ['', el, colors[0], mark, ...power, colors, kit], blurb, o);
// kit: what is added at level 4, 5, 6 and 7 (see evo.js). Which breed a pet becomes at Evo is a mystery (see breeds.js).
export const SPECIES = {
  dog: sp('Dog', 'common', ['#d99f62', '#fff1dc', '#9a6238', '#2e2433'], ['Pup', 'Scamp', 'Rover', 'Chaser', 'Guardian', 'Elder Hound'],
    ['Solarhound', 'sun', '#ffae3d', 'flame', 'dash', 'Solar Dash', 'Blazes across town in a streak of sunlight', ['#e8a93a', '#fff4d8', '#8c2f0a', '#ffb02e'], [['mane:1.3', 'brow'], ['cuffs', 'orbit:flame'], ['halo:sun', 'mane:1.8'], ['mane:2.6', 'spine:flame', 'tail:flame']]], 'Loyal, brave, always up for a run.', { starter: true }),
  cat: sp('Cat', 'common', ['#a7a3b3', '#fbf6f0', '#716c82', '#2f6b4f'], ['Kitten', 'Pouncer', 'Prowler', 'Shadowpaw', 'Nightstalker', 'Elder Mouser'],
    ['Astralynx', 'star', '#a98bff', 'stars', 'blink', 'Star Blink', 'Steps through starlight and appears ahead', ['#2a2350', '#c9b8ff', '#151030', '#8a5cff'], [['brow'], ['orbit:star', 'cuffs'], ['halo:ring', 'galaxy'], ['galaxy', 'wings:energy', 'tail:star']]], 'Curious, cosy, secretly very cuddly.', { starter: true }),
  bunny: sp('Bunny', 'common', ['#f4e6d4', '#ffffff', '#cfa98a', '#4a2b3a'], ['Kit', 'Nibbler', 'Hopper', 'Leaper', 'Longear', 'Elder Hare'],
    ['Lunahare', 'moon', '#8fc4ff', 'moons', 'leap', 'Moon Leap', 'Springs sky high in a burst of moonlight', ['#5f78c8', '#eef4ff', '#2a3a8f', '#5f9aff'], [['brow:moon', 'orbit:orb'], ['horns:antler', 'cuffs'], ['halo:ring', 'ribbons:2'], ['horns:antlerBig', 'ribbons:4']]], 'Gentle, hoppy, loves a tidy burrow.', { starter: true }),
  hamster: sp('Hamster', 'common', ['#e0a35c', '#fff6e6', '#8a5a34', '#1f1714'], ['Peanut', 'Stuffcheek', 'Wheeler', 'Dasher', 'Burrow Boss', 'Elder Hamster'],
    ['Voltham', 'storm', '#ffe04a', 'bolts', 'dash', 'Thunder Roll', 'Rolls through town crackling with lightning', ['#f2c21a', '#fff8d8', '#3a2a4a', '#ffd21a'], [['brow'], ['orbit:shard', 'cuffs'], ['spine:crystal'], ['halo:rune', 'spine:crystal', 'horns:spike']]], 'Tiny paws, giant cheeks, endless energy.'),
  piglet: sp('Piglet', 'common', ['#eab3a6', '#f6d6cb', '#c98a80', '#3a2622'], ['Piglet', 'Snuffler', 'Trotter', 'Rooter', 'Boar', 'Elder Boar'],
    ['Aurumboar', 'gold', '#ffc94a', 'runes', 'nova', 'Gold Rush', 'Stamps until coins burst out of the ground', ['#d9a02e', '#fff0c8', '#6a3a08', '#ffb83a'], [['tusks'], ['mane:1.4', 'orbit:coin'], ['spine:plate', 'tusks'], ['horns:crest', 'spine:plate', 'mane:2.4', 'tusks']]], 'Clever, muddy and very fond of snacks.'),
  lamb: sp('Lamb', 'common', ['#f2eadb', '#ffffff', '#4a3d38', '#2f241c'], ['Lamb', 'Bouncer', 'Woolly', 'Shearling', 'Ram', 'Elder Ram'],
    ['Nimbaram', 'cloud', '#bfe0ff', 'swirls', 'fly', 'Cloud Ride', 'Floats over the town on a storm cloud', ['#e4ecff', '#ffffff', '#2a3a7a', '#4a8aff'], [['horns:ram'], ['horns:ram', 'orbit:orb'], ['horns:ram', 'halo:ring', 'cuffs'], ['horns:ramBig', 'halo:rune', 'tail:bolt']]], 'Soft as a cloud and just as bouncy.'),
  ferret: sp('Ferret', 'uncommon', ['#c9b08a', '#f6ecd8', '#4a352a', '#1a1210'], ['Kit', 'Wriggler', 'Slinker', 'Tumbler', 'Tunnel Runner', 'Elder Ferret'],
    ['Zephyrret', 'wind', '#7ff0dc', 'swirls', 'dash', 'Gale Slide', 'Rides the wind faster than any paw can run', ['#2fb8a0', '#eafff8', '#0a4a50', '#3affdc'], [['ribbons:2'], ['ribbons:2', 'cuffs'], ['ribbons:3', 'halo:ring', 'orbit:leaf'], ['ribbons:5', 'wings:energy', 'orbit:leaf']]], 'Long, wiggly and into everything.'),
  hedgehog: sp('Hedgehog', 'uncommon', ['#c4a382', '#efdfc6', '#5a4434', '#17100d'], ['Hoglet', 'Prickle', 'Roller', 'Bristler', 'Quillback', 'Elder Hedgehog'],
    ['Quillnova', 'crystal', '#ff7ad0', 'stars', 'nova', 'Quill Nova', 'Fires a ring of crystal quills that drop coins', ['#f2b0dc', '#fff0fa', '#7a1f6a', '#ff5ac0'], [['quills:0.5', 'brow'], ['quills:0.8', 'orbit:shard'], ['quills:1.2', 'halo:ring'], ['quills:2.2', 'spine:crystal', 'orbit:shard']]], 'Prickly outside, sweet inside.'),
  squirrel: sp('Squirrel', 'uncommon', ['#b5653a', '#f8e7d0', '#7a3f22', '#1f1512'], ['Acorn', 'Scurrier', 'Leaf Hopper', 'Branch Runner', 'Treetopper', 'Elder Squirrel'],
    ['Galewisp', 'leaf', '#ffb04a', 'swirls', 'fly', 'Leaf Glide', 'Glides over rooftops on a swirl of leaves', ['#e07a1a', '#fff0d0', '#7a2a08', '#ffa02e'], [['orbit:leaf'], ['orbit:leaf', 'ribbons:2'], ['cuffs', 'halo:ring', 'tail:leaf'], ['wings:leaf', 'ribbons:3', 'tail:flame']]], 'Quick, nutty and great at hiding things.'),
  skunk: sp('Skunk', 'uncommon', ['#2b282c', '#f4f0e8', '#1a181b', '#2a1a14'], ['Kit', 'Sniffer', 'Stomper', 'Striper', 'Plume Boss', 'Elder Skunk'],
    ['Nebuskunk', 'shadow', '#c46bff', 'stars', 'nova', 'Nebula Cloud', 'Puffs a sparkling cloud that rains coins', ['#241a3a', '#f0dcff', '#120c22', '#b44aff'], [['tail:star'], ['galaxy', 'orbit:star'], ['galaxy', 'cuffs', 'halo:ring'], ['galaxy', 'ribbons:3', 'tail:star', 'horns:spike']]], 'Bold stripes and a big fluffy plume.'),
  raccoon: sp('Raccoon', 'uncommon', ['#8f8a86', '#e8e2d8', '#2a2628', '#1c1412'], ['Cub', 'Rummager', 'Sneak', 'Masked Scout', 'Night Bandit', 'Elder Raccoon'],
    ['Umbracoon', 'shadow', '#9a5cff', 'runes', 'treasure', 'Shadow Stash', 'Sniffs out secret stashes of treasure', ['#3a3450', '#e0d4ff', '#15101f', '#c48aff'], [['brow'], ['orbit:orb', 'cuffs'], ['ribbons:2', 'halo:rune'], ['horns:spike', 'ribbons:4', 'spine:flame']]], 'Clever hands and a bandit mask.'),
  goat: sp('Goat', 'uncommon', ['#d8cbb6', '#f6f0e4', '#4a3a2e', '#a06a1a'], ['Kid', 'Bleater', 'Climber', 'Headbutter', 'Cragjumper', 'Elder Goat'],
    ['Titanhorn', 'earth', '#ff9a4a', 'cracks', 'nova', 'Quake Stomp', 'Stomps so hard that coins jump up', ['#5a4a44', '#c49a70', '#2a1c18', '#ff7a1a'], [['brow'], ['spine:rock'], ['spine:rock', 'orbit:rock'], ['horns:titan', 'spine:rock', 'orbit:rock', 'cuffs']]], 'Climbs anything. Eats most of it too.'),
  calf: sp('Calf', 'uncommon', ['#f3ece0', '#f6d3c6', '#3a2c28', '#2a1a14'], ['Calf', 'Moolet', 'Yearling', 'Charger', 'Longhorn', 'Elder Longhorn'],
    ['Taurion', 'star', '#7fa8ff', 'stars', 'dash', 'Star Charge', 'Charges like a comet', ['#2f3f8f', '#dfe8ff', '#141c4a', '#6f9aff'], [['brow'], ['cuffs', 'orbit:star'], ['halo:ring', 'galaxy'], ['horns:bull', 'galaxy', 'spine:crystal']]], 'Big eyes, wet nose, huge heart.'),
  turtle: sp('Turtle', 'uncommon', ['#7d9a55', '#d9d0a0', '#4c5f34', '#3a2a12'], ['Hatchling', 'Paddlet', 'Shellby', 'Snapper', 'Stoneshell', 'Elder Turtle'],
    ['Terrashell', 'crystal', '#5fe0b8', 'cracks', 'calm', 'Shell Shield', 'A shield: no need drops for 5 minutes', ['#3fae8f', '#eafff0', '#1a5a4a', '#3affb0'], [['shell:moss'], ['shell:gem', 'orbit:rock'], ['shell:gem', 'cuffs'], ['shell:crystal', 'horns:spike', 'orbit:shard']]], 'Slow, steady and never worried.'),
  fox: sp('Fox', 'rare', ['#e2793c', '#fff4e6', '#4a3138', '#2e2433'], ['Cub', 'Snoop', 'Trickster', 'Dusktail', 'Emberfox', 'Elder Fox'],
    ['Pyrevulp', 'fire', '#ff6a2a', 'flame', 'treasure', 'Foxfire Hunt', 'Foxfire lights lead straight to buried treasure', ['#d92a1a', '#fff4e6', '#2a0f1a', '#ff8a2a'], [['tail:flame'], ['tail:flame', 'cuffs', 'orbit:flame'], ['brow', 'halo:ring', 'orbit:flame'], ['tail:flame', 'spine:flame', 'orbit:flame']]], 'Clever and quick with a huge fluffy tail.'),
  otter: sp('Otter', 'rare', ['#6f4f38', '#d8bf9c', '#4a3426', '#1c120d'], ['Pup', 'Paddler', 'Slider', 'Diver', 'River Rider', 'Elder Otter'],
    ['Tidalord', 'water', '#3fb0ff', 'waves', 'dash', 'Wave Rider', 'Surfs a rushing wave through town', ['#1f7ac8', '#dff6ff', '#0f3a7a', '#3fc0ff'], [['orbit:drop'], ['brow', 'cuffs'], ['ribbons:3', 'orbit:drop', 'halo:ring'], ['fins', 'ribbons:4', 'orbit:drop']]], 'Holds paws while it naps.'),
  redpanda: sp('Red Panda', 'rare', ['#b5522a', '#2f2220', '#f6e6d2', '#1d1412'], ['Cub', 'Fluffball', 'Balancer', 'Ringtail', 'Firefluff', 'Elder Red Panda'],
    ['Cindertail', 'fire', '#ff8a3a', 'flame', 'dash', 'Cinder Spin', 'Spins down the street in a ring of fire', ['#ff7a1a', '#3a0f0a', '#fff0c0', '#ffa03a'], [['cuffs'], ['tail:flame', 'orbit:flame'], ['halo:ring', 'brow'], ['halo:sun', 'tail:flame', 'spine:flame', 'orbit:flame']]], 'Fiery fluff with a striped tail.'),
  koala: sp('Koala', 'rare', ['#9a9aa0', '#f2efe9', '#77777e', '#2a1c16'], ['Joey', 'Cuddler', 'Climber', 'Dozer', 'Gum Guardian', 'Elder Koala'],
    ['Dreamoala', 'dream', '#ff9fe0', 'moons', 'heal', 'Dream Mist', 'A sleepy mist fills Sleep and Love, and they stay full for 5 minutes', ['#b48ae0', '#fff0ff', '#6a3ab0', '#ff8ae0'], [['orbit:star'], ['brow:moon', 'orbit:star'], ['halo:ring', 'ribbons:2'], ['wings:feather', 'halo:ring', 'orbit:star']]], 'Sleeps all day, hugs all night.'),
  capybara: sp('Capybara', 'rare', ['#a87c4f', '#d4b48a', '#6d4c30', '#1d130d'], ['Pup', 'Splasher', 'Wader', 'Chiller', 'River Boss', 'Elder Capybara'],
    ['Zenbara', 'water', '#7fe0c8', 'waves', 'calm', 'Hot Spring', 'So peaceful that no need drops for 5 minutes', ['#c89a5f', '#fff4dc', '#2f7a6a', '#4affd0'], [['orbit:drop'], ['lotus', 'orbit:drop'], ['halo:ring', 'cuffs', 'lotus'], ['halo:rune', 'lotus', 'ribbons:3']]], 'The calmest friend in the whole world.'),
  penguin: sp('Penguin', 'rare', ['#2b313d', '#fbf7ee', '#f0a637', '#1a1410'], ['Chick', 'Waddler', 'Slider', 'Diver', 'Ice Guard', 'Elder Penguin'],
    ['Glacimperor', 'ice', '#8fe4ff', 'veins', 'dash', 'Ice Slide', 'Slides on a path of instant ice', ['#1f3f8f', '#f4fcff', '#6fe0ff', '#4ac0ff'], [['brow'], ['horns:crest', 'orbit:snow'], ['cuffs', 'horns:crest', 'halo:ring'], ['horns:crest', 'ribbons:2', 'spine:crystal', 'orbit:snow']]], 'Waddles on land, rockets on ice.'),
  deer: sp('Deer', 'rare', ['#b07a4a', '#f3e2c8', '#5a3c28', '#1d130f'], ['Fawn', 'Skipper', 'Spotling', 'Swiftfoot', 'Staghorn', 'Elder Deer'],
    ['Sylvanstag', 'leaf', '#8fe05f', 'veins', 'heal', 'Everbloom', 'Flowers fill Food and Love, and they stay full for 5 minutes', ['#5f8a3f', '#f4f8d8', '#2f4f1f', '#8fff5a'], [['orbit:leaf'], ['cuffs', 'orbit:petal'], ['halo:ring', 'orbit:petal', 'mane:1.5'], ['horns:antlerBig', 'ribbons:3', 'orbit:petal', 'mane:2.2']]], 'Light on its feet and shy at first.'),
  llama: sp('Llama', 'rare', ['#e8dcc8', '#ffffff', '#8a6a4a', '#1d130f'], ['Cria', 'Fluffneck', 'Trekker', 'Sass', 'Highlander', 'Elder Llama'],
    ['Prismallama', 'rainbow', '#ff8ad8', 'runes', 'leap', 'Prism Leap', 'Jumps a rainbow from place to place', ['#f4b8ec', '#ffffff', '#8a3ae0', '#d04aff'], [['brow'], ['horns:uni', 'orbit:orb'], ['cuffs', 'horns:uni', 'ribbons:3'], ['horns:uni', 'ribbons:5', 'halo:ring', 'orbit:orb']]], 'Fluffy, fancy and full of attitude.'),
  pony: sp('Pony', 'rare', ['#9a6a42', '#f6ecdc', '#3a2619', '#1c120c'], ['Foal', 'Trotter', 'Yearling', 'Galloper', 'Steed', 'Elder Steed'],
    ['Celestallion', 'star', '#7fa0ff', 'stars', 'fly', 'Star Gallop', 'Gallops up into the sky on wings of light', ['#2a2f6f', '#c8d4ff', '#9a7aff', '#8a9aff'], [['brow'], ['horns:uni', 'cuffs'], ['horns:uni', 'galaxy', 'orbit:star'], ['horns:uni', 'wings:feather', 'orbit:star', 'galaxy']]], 'Swift hooves and a flowing mane.'),
  panda: sp('Panda', 'epic', ['#fbf8f2', '#ffffff', '#3b3742', '#211d28'], ['Bean', 'Roller', 'Climber', 'Chomper', 'Bamboo Keeper', 'Elder Panda'],
    ['Bamboozar', 'leaf', '#5fe0a0', 'swirls', 'calm', 'Zen Garden', 'A peaceful garden: no need drops for 5 minutes', ['#f4fff6', '#ffffff', '#0f5a3a', '#2fe08a'], [['brow', 'orbit:leaf'], ['spine:crystal', 'orbit:leaf'], ['cuffs', 'halo:ring'], ['halo:rune', 'spine:crystal', 'ribbons:2', 'orbit:leaf']]], 'Sleepy, round and impossible not to hug.'),
  wolf: sp('Wolf', 'epic', ['#8a8c94', '#eeece6', '#3c3f48', '#b0781c'], ['Pup', 'Yapper', 'Tracker', 'Howler', 'Pack Leader', 'Elder Wolf'],
    ['Frostfang', 'ice', '#7fd6ff', 'veins', 'sky', 'Moon Howl', 'Night falls. Sleep is full, and stays full for 5 minutes', ['#6f9ad8', '#ffffff', '#1f3a7a', '#5fc8ff'], [['mane:1.3'], ['spine:crystal', 'mane:1.5'], ['orbit:snow', 'cuffs', 'brow', 'mane:1.7'], ['horns:spike', 'spine:crystal', 'orbit:snow', 'mane:2.4']]], 'Wild heart, loyal friend.', { sky: 'night' }),
  camel: sp('Camel', 'epic', ['#c99a62', '#e6c796', '#8a5f36', '#2a1a10'], ['Calf', 'Sandling', 'Dune Walker', 'Caravaner', 'Desert Runner', 'Elder Camel'],
    ['Mirajah', 'sand', '#ffd36a', 'runes', 'heal', 'Oasis', 'An oasis fills every need, and they stay full for 5 minutes', ['#e0a83a', '#fff2cc', '#1f5a8a', '#ffc83a'], [['brow'], ['orbit:shard', 'cuffs'], ['halo:sun', 'ribbons:2'], ['halo:sun', 'spine:crystal', 'ribbons:3', 'orbit:shard']]], 'Can walk for days and never complain (much).'),
  polarbear: sp('Polar Bear', 'epic', ['#f4efe4', '#ffffff', '#cfc6b4', '#17110d'], ['Cub', 'Snowpaw', 'Ice Plodder', 'Floe Rider', 'Frostback', 'Elder Bear'],
    ['Borealith', 'aurora', '#6affc0', 'stars', 'sky', 'Northern Lights', 'Dancing lights fill Love, and it stays full for 5 minutes', ['#bfeee0', '#ffffff', '#2f9a88', '#4affc0'], [['orbit:snow'], ['spine:crystal'], ['halo:ring', 'cuffs', 'orbit:snow'], ['horns:crest', 'spine:crystal', 'galaxy', 'orbit:snow']]], 'A giant snowball of a friend.', { sky: 'aurora' }),
  elephant: sp('Elephant', 'epic', ['#8c8a88', '#b8a8a0', '#5f5c5a', '#2a1c12'], ['Calf', 'Trumpeter', 'Sprinkler', 'Stomper', 'Tusker', 'Great Elder'],
    ['Monsoonara', 'water', '#5fb4ff', 'waves', 'sky', 'Monsoon', 'A rainstorm fills Bath, and it stays full for 5 minutes', ['#4a7ab0', '#cfe4f4', '#1f3f6f', '#5fb4ff'], [['tusks'], ['tusks', 'brow'], ['tusks', 'halo:ring', 'orbit:drop'], ['tusks', 'halo:rune', 'ribbons:3', 'horns:crest', 'orbit:drop']]], 'Never forgets a friend.', { sky: 'rain' }),
  lion: sp('Lion', 'legendary', ['#d8a25a', '#f6e6c8', '#7a4420', '#a8701a'], ['Cub', 'Pouncer', 'Rumbler', 'Prowler', 'Pride Keeper', 'Elder Lion'],
    ['Regalion', 'sun', '#ffb52e', 'flame', 'nova', 'Royal Roar', 'A roar that shakes coins out of the whole town', ['#f4e2c0', '#ffffff', '#ff7a1a', '#ffa01a'], [['brow'], ['cuffs'], ['horns:crest', 'orbit:flame', 'mane:1.4'], ['horns:crest', 'halo:sun', 'mane:2.0', 'tail:flame']]], 'Born to rule the town square.'),
  tiger: sp('Tiger', 'legendary', ['#d97f2e', '#fff6e8', '#1f1815', '#b0781c'], ['Cub', 'Stalker', 'Striper', 'Jungle Runner', 'Nightclaw', 'Elder Tiger'],
    ['Stormstripe', 'storm', '#6fc8ff', 'bolts', 'blink', 'Lightning Step', 'Strikes ahead like a bolt of lightning', ['#cfe0ff', '#ffffff', '#1f2f8f', '#4ac0ff'], [['brow'], ['cuffs', 'orbit:shard'], ['spine:crystal', 'halo:ring'], ['tusks', 'spine:crystal', 'wings:energy', 'orbit:shard']]], 'Silent paws, thunderous spirit.'),
  dragon: sp('Dragonling', 'legendary', ['#6fb98f', '#f7edc5', '#3f7f73', '#54307a'], ['Hatchling', 'Sparkling', 'Wyrmling', 'Drake', 'Dragon', 'Elder Wyrm'],
    ['Tempestrix', 'storm', '#7fb8ff', 'veins', 'fly', 'Sky Rider', 'Takes to the sky on thunder wings', ['#3a4a9a', '#c8d8ff', '#1a1f6a', '#8a9aff'], [['brow'], ['spine:crystal', 'cuffs'], ['horns:crest', 'orbit:shard'], ['horns:spike', 'spine:crystal', 'bigwings', 'tail:bolt']]], 'Small wings, small roar, enormous heart.'),
  mouse: nw('Mouse', 'common', ['#b5a08c', '#f6ece0', '#7d6a58', '#1a1210'], ['Pinkie', 'Squeaker', 'Nibblet', 'Scamper', 'Cheese Scout', 'Elder Mouse'], 'star', 'stars', ['blink', 'Mouse Hole', 'Pops through a hole in space and out again'], [['brow'], ['orbit:star', 'cuffs'], ['halo:ring', 'tail:star'], ['galaxy', 'orbit:star', 'tail:star']], 'Tiny, brave and always up to something.'),
  duck: nw('Duck', 'common', ['#f2d04a', '#fff6cc', '#f08a1a', '#1a1410'], ['Duckling', 'Puddler', 'Paddler', 'Dabbler', 'Pond Boss', 'Elder Duck'], 'water', 'waves', ['dash', 'Splash Dash', 'Skims along on a wave of its own'], [['orbit:drop'], ['cuffs', 'orbit:drop'], ['halo:ring', 'ribbons:2'], ['horns:crest', 'ribbons:3', 'orbit:drop']], 'Waddles in puddles and quacks at clouds.'),
  donkey: nw('Donkey', 'common', ['#9a8f86', '#f0e8de', '#4a413b', '#1d130f'], ['Foal', 'Brayer', 'Yearling', 'Plodder', 'Pack Leader', 'Elder Donkey'], 'earth', 'runes', ['nova', 'Thunder Kick', 'One big kick sends coins flying'], [['brow'], ['cuffs'], ['spine:rock', 'halo:ring'], ['horns:crest', 'spine:rock', 'orbit:rock', 'cuffs']], 'Stubborn, kind and very good at waiting.'),
  beaver: nw('Beaver', 'uncommon', ['#7a5030', '#b58a5c', '#3f2817', '#1a100a'], ['Kit', 'Gnawer', 'Stick Stacker', 'Dam Builder', 'Lodge Keeper', 'Elder Beaver'], 'water', 'waves', ['treasure', 'Log Hunt', 'Sniffs out treasure hidden under old logs'], [['orbit:leaf'], ['orbit:drop', 'cuffs'], ['halo:ring', 'spine:crystal'], ['spine:crystal', 'ribbons:3', 'orbit:drop', 'cuffs']], 'Builds first, asks questions later.'),
  badger: nw('Badger', 'uncommon', ['#8a8785', '#f4f0ea', '#252122', '#1a1210'], ['Cub', 'Digger', 'Snuffler', 'Tunneler', 'Sett Keeper', 'Elder Badger'], 'earth', 'cracks', ['treasure', 'Deep Dig', 'Digs straight to buried treasure'], [['brow'], ['cuffs', 'orbit:rock'], ['spine:rock'], ['horns:spike', 'spine:rock', 'orbit:rock', 'mane:1.8']], 'Grumpy face, golden heart.'),
  meerkat: nw('Meerkat', 'uncommon', ['#cfa878', '#f6e8cf', '#5a3f2a', '#1a1008'], ['Pup', 'Peeker', 'Lookout', 'Sentry', 'Mob Leader', 'Elder Meerkat'], 'sun', 'flame', ['dash', 'Sand Sprint', 'Streaks across town like a desert wind'], [['brow'], ['cuffs', 'orbit:flame'], ['halo:sun'], ['halo:sun', 'tail:flame', 'spine:flame']], 'Always on the lookout for fun.'),
  chinchilla: nw('Chinchilla', 'uncommon', ['#9aa0ab', '#f4f4f6', '#666b76', '#1a1418'], ['Kit', 'Puffball', 'Dust Bather', 'Bouncer', 'Cloudcoat', 'Elder Chinchilla'], 'cloud', 'swirls', ['leap', 'Cloud Hop', 'Bounces sky high off a puff of cloud'], [['orbit:orb'], ['brow:moon', 'cuffs'], ['halo:ring', 'orbit:orb'], ['halo:rune', 'ribbons:3', 'orbit:orb']], 'The softest fur in the whole world.'),
  frog: nw('Frog', 'uncommon', ['#6fb04a', '#e6f0b0', '#3f6f2a', '#c9901a'], ['Tadpole', 'Froglet', 'Hopper', 'Croaker', 'Lily Leaper', 'Elder Frog'], 'water', 'moons', ['leap', 'Lily Leap', 'Leaps right across the square'], [['orbit:drop'], ['lotus', 'orbit:drop'], ['halo:ring', 'lotus'], ['lotus', 'ribbons:3', 'orbit:drop', 'cuffs']], 'Sings all night and leaps all day.'),
  monkey: nw('Monkey', 'uncommon', ['#8a5f3c', '#e6c9a2', '#4a3020', '#1a100a'], ['Infant', 'Clinger', 'Swinger', 'Tumbler', 'Vine Rider', 'Elder Monkey'], 'leaf', 'swirls', ['blink', 'Vine Swing', 'Swings ahead in the blink of an eye'], [['brow'], ['cuffs', 'orbit:leaf'], ['halo:ring', 'orbit:leaf'], ['horns:crest', 'ribbons:3', 'tail:leaf', 'orbit:leaf']], 'If it can be climbed, it will be climbed.'),
  zebra: nw('Zebra', 'rare', ['#f3efe6', '#ffffff', '#1f1b1c', '#1a1210'], ['Foal', 'Stripling', 'Skitter', 'Galloper', 'Herd Runner', 'Elder Zebra'], 'storm', 'bolts', ['dash', 'Stripe Streak', 'Runs so fast the stripes blur'], [['brow'], ['cuffs', 'orbit:shard'], ['spine:crystal', 'halo:ring'], ['horns:uni', 'spine:crystal', 'wings:energy', 'orbit:shard']], 'No two have the same stripes.'),
  kangaroo: nw('Kangaroo', 'rare', ['#b07a4e', '#f3e0c4', '#6a4228', '#1d130f'], ['Joey', 'Pouch Peeker', 'Bouncer', 'Boxer', 'Big Red', 'Elder Roo'], 'earth', 'cracks', ['leap', 'Mega Bound', 'One bound carries it over the rooftops'], [['brow'], ['cuffs'], ['spine:rock', 'orbit:rock'], ['horns:crest', 'spine:rock', 'orbit:rock', 'cuffs']], 'Spring-loaded and full of heart.'),
  sloth: nw('Sloth', 'rare', ['#9c8a6c', '#ece0c6', '#3f3226', '#1a120c'], ['Baby Hanger', 'Dozer', 'Slow Mover', 'Branch Hugger', 'Moss Back', 'Elder Sloth'], 'dream', 'moons', ['calm', 'Slow Time', 'Everything slows down, and no need drops for 5 minutes'], [['orbit:leaf'], ['brow:moon', 'orbit:star'], ['halo:ring', 'ribbons:2'], ['halo:rune', 'wings:leaf', 'orbit:star']], 'There is no hurry. There never is.'),
  owl: nw('Owl', 'rare', ['#8f6f4c', '#f0dfc2', '#4a3420', '#e0a01a'], ['Owlet', 'Fluffwing', 'Blinker', 'Night Glider', 'Moon Watcher', 'Elder Owl'], 'moon', 'moons', ['sky', 'Nightfall', 'A sky full of stars fills Sleep, and it stays full for 5 minutes'], [['brow:moon'], ['orbit:star', 'horns:crest'], ['halo:ring', 'galaxy'], ['galaxy', 'halo:rune', 'orbit:star', 'horns:crest']], 'Wise, quiet and wide awake.', { sky: 'night' }),
  flamingo: nw('Flamingo', 'rare', ['#f4a0a8', '#ffe0e0', '#3a2a2e', '#c99a1a'], ['Chick', 'Greyling', 'Wader', 'Pink Dancer', 'Lagoon Star', 'Elder Flamingo'], 'water', 'veins', ['heal', 'Rosy Rain', 'A rosy shower fills every need, and they stay full for 5 minutes'], [['orbit:petal'], ['cuffs', 'orbit:petal'], ['halo:ring', 'ribbons:2'], ['horns:crest', 'ribbons:4', 'halo:ring', 'orbit:petal']], 'Balances on one leg, dances on two.'),
  bear: nw('Bear', 'rare', ['#7a5232', '#b88a5c', '#4a3018', '#1a100a'], ['Cub', 'Honey Paw', 'Fisher', 'Forager', 'Mountain Bear', 'Elder Bear'], 'earth', 'runes', ['nova', 'Bear Stomp', 'A stomp that shakes the coins right out'], [['brow'], ['cuffs', 'orbit:leaf'], ['spine:rock', 'halo:ring'], ['horns:titan', 'spine:rock', 'orbit:rock', 'cuffs']], 'Huge hugs and a sweet tooth.'),
  crocodile: nw('Crocodile', 'rare', ['#5f7a44', '#dcd8a4', '#3a4c28', '#c9a01a'], ['Hatchling', 'Snapling', 'Basker', 'River Lurker', 'Great Jaw', 'Elder Croc'], 'water', 'cracks', ['dash', 'River Rush', 'Rushes forward like a river in flood'], [['brow'], ['spine:crystal'], ['cuffs', 'orbit:drop'], ['horns:spike', 'spine:crystal', 'orbit:drop', 'cuffs']], 'Big smile. Very big smile.'),
  cheetah: nw('Cheetah', 'epic', ['#dfae5c', '#fff4da', '#241a14', '#b8811a'], ['Cub', 'Chaser', 'Stalker', 'Sprinter', 'Windrunner', 'Elder Cheetah'], 'wind', 'bolts', ['dash', 'Lightspeed', 'Faster than anything alive'], [['brow'], ['cuffs', 'ribbons:2'], ['halo:ring', 'ribbons:3'], ['spine:crystal', 'wings:energy', 'ribbons:5']], 'Blink and it is gone.'),
  giraffe: nw('Giraffe', 'epic', ['#f0d8a4', '#fff4dc', '#a8622c', '#1d130f'], ['Calf', 'Leaf Reacher', 'Long Neck', 'Strider', 'Treetop Tower', 'Elder Giraffe'], 'sun', 'runes', ['heal', 'Golden Hour', 'Warm light fills Food and Love, and they stay full for 5 minutes'], [['brow'], ['cuffs', 'orbit:leaf'], ['halo:sun', 'ribbons:2'], ['halo:sun', 'horns:crest', 'ribbons:3', 'orbit:leaf']], 'Sees everything first.'),
  axolotl: nw('Axolotl', 'epic', ['#f6b8c0', '#fff0f0', '#e0607a', '#1a1014'], ['Egglet', 'Wiggler', 'Gill Fluffer', 'Glider', 'Lake Dancer', 'Elder Axolotl'], 'water', 'stars', ['heal', 'Regrow', 'A soft glow fills every need, and they stay full for 5 minutes'], [['orbit:drop'], ['brow', 'orbit:drop'], ['halo:ring', 'galaxy'], ['galaxy', 'ribbons:4', 'halo:rune', 'orbit:star']], 'Smiles all day and never grows out of it.'),
  hippo: nw('Hippo', 'epic', ['#8a747c', '#d4aaa8', '#5c4a54', '#1d120f'], ['Calf', 'Bubbler', 'Wallower', 'Splasher', 'River Giant', 'Elder Hippo'], 'water', 'waves', ['nova', 'Cannonball', 'A giant splash that rains coins'], [['tusks'], ['tusks', 'orbit:drop'], ['tusks', 'halo:ring', 'cuffs'], ['tusks', 'horns:crest', 'ribbons:3', 'orbit:drop']], 'Mostly tummy. Entirely lovely.'),
  snowleopard: nw('Leopard', 'epic', ['#dcc9a0', '#fff8ea', '#33281f', '#8fb08a'], ['Cub', 'Pouncer', 'Cliff Hopper', 'Night Prowler', 'Ghost Cat', 'Elder Leopard'], 'ice', 'veins', ['blink', 'Ghost Step', 'Fades away and steps out of the mist ahead'], [['brow'], ['cuffs', 'orbit:snow'], ['spine:crystal', 'halo:ring'], ['horns:spike', 'spine:crystal', 'ribbons:2', 'orbit:snow']], 'Silent, spotted and hard to find.'),
  rhino: nw('Rhino', 'legendary', ['#8f8884', '#bdb2aa', '#5f5a57', '#1d120f'], ['Calf', 'Charger', 'Mud Roller', 'Trailblazer', 'Iron Horn', 'Elder Rhino'], 'gold', 'cracks', ['nova', 'Titan Charge', 'Charges so hard the ground pays up'], [['brow'], ['spine:plate', 'cuffs'], ['spine:plate', 'halo:ring'], ['spine:plate', 'horns:crest', 'orbit:coin', 'cuffs']], 'Armour outside, marshmallow inside.'),
  unicorn: nw('Unicorn', 'legendary', ['#f6f2ff', '#ffffff', '#d8a8ff', '#7a4ab0'], ['Foal', 'Sparkling', 'Glimmer', 'Dreamer', 'Moon Dancer', 'Elder Unicorn'], 'rainbow', 'stars', ['fly', 'Rainbow Ride', 'Gallops up into the sky on a rainbow'], [['orbit:star'], ['cuffs', 'ribbons:2'], ['halo:ring', 'galaxy'], ['wings:feather', 'ribbons:5', 'halo:ring', 'orbit:star']], 'Pure magic with hooves.'),
  phoenix: nw('Phoenix', 'legendary', ['#e8762a', '#ffe0a0', '#c0301a', '#ffb02a'], ['Emberling', 'Sparkwing', 'Cinder', 'Flamecrest', 'Sunwing', 'Elder Phoenix'], 'fire', 'flame', ['fly', 'Rise Again', 'Takes to the sky in a trail of fire'], [['horns:crest'], ['orbit:flame', 'cuffs'], ['halo:sun', 'horns:crest'], ['halo:sun', 'horns:crest', 'spine:flame', 'orbit:flame']], 'Every ending is a new beginning.'),
};
// Eggs in the hatchery: better eggs cost more, and hold rarer animals and more Radiant ones.
export const EGGS = {
  doorstep: { name: 'Doorstep Egg', price: 100,  radiant: 1,  look: ['#f2e6d2', '#c99a6a', 'speckle'], odds: { dog: 26, cat: 26, bunny: 24, mouse: 24 } },
  meadow:   { name: 'Meadow Egg',   price: 150,  radiant: 1,  look: ['#dfe8b8', '#7fa04a', 'speckle'], odds: { hamster: 22, lamb: 22, duck: 24, piglet: 20, bunny: 12 } },
  barn:     { name: 'Barnyard Egg', price: 240,  radiant: 1,  look: ['#e8c08a', '#8c3f2a', 'patch'], odds: { donkey: 26, goat: 24, calf: 24, piglet: 12, lamb: 8, pony: 6 } },
  burrow:   { name: 'Burrow Egg',   price: 340,  radiant: 2,  look: ['#b89468', '#5a3f2a', 'swirl'], odds: { ferret: 22, hedgehog: 18, badger: 18, chinchilla: 18, skunk: 14, hamster: 10 } },
  woodland: { name: 'Woodland Egg', price: 500,  radiant: 2,  look: ['#6f7d3f', '#3a2a1a', 'bark'], odds: { squirrel: 24, raccoon: 22, beaver: 16, fox: 14, hedgehog: 8, deer: 8, bear: 8 } },
  river:    { name: 'River Egg',    price: 700,  radiant: 2,  look: ['#7fb8c4', '#2a5f7a', 'wave'], odds: { turtle: 22, frog: 22, otter: 20, capybara: 18, beaver: 12, penguin: 6 } },
  highland: { name: 'Highland Egg', price: 950,  radiant: 3,  look: ['#c4b0d0', '#6a5a8a', 'crack'], odds: { llama: 30, pony: 26, kangaroo: 18, deer: 14, goat: 12 } },
  lagoon:   { name: 'Lagoon Egg',   price: 1150, radiant: 3,  look: ['#8fe0d8', '#ff7a9a', 'wave'], odds: { flamingo: 34, axolotl: 24, hippo: 16, frog: 14, otter: 12 } },
  canopy:   { name: 'Canopy Egg',   price: 1300, radiant: 3,  look: ['#9fd08a', '#2f6a3a', 'leaf'], odds: { koala: 22, redpanda: 22, sloth: 20, monkey: 14, owl: 14, panda: 8 } },
  frost:    { name: 'Frost Egg',    price: 1700, radiant: 3,  look: ['#dff4ff', '#6fb4e0', 'crystal'], odds: { penguin: 34, wolf: 24, polarbear: 22, snowleopard: 20 } },
  sand:     { name: 'Sandstone Egg', price: 2200, radiant: 4, look: ['#e8c47a', '#a86a2a', 'rune'], odds: { camel: 36, meerkat: 24, llama: 14, cheetah: 10, lion: 10, turtle: 6 } },
  savanna:  { name: 'Savanna Egg',  price: 3200, radiant: 5,  look: ['#e0a03a', '#7a3a12', 'stripe'], odds: { elephant: 26, giraffe: 24, zebra: 22, lion: 16, cheetah: 12 } },
  jungle:   { name: 'Jungle Egg',   price: 4200, radiant: 6,  look: ['#2f6a4a', '#d9872a', 'stripe'], odds: { tiger: 26, crocodile: 20, panda: 18, hippo: 16, elephant: 10, redpanda: 10 } },
  dragon:   { name: 'Dragon Egg',   price: 6500, radiant: 10, look: ['#5a1f2a', '#ff7a2a', 'scale'], odds: { dragon: 62, rhino: 16, tiger: 12, lion: 10 } },
  mythic:   { name: 'Mythic Egg',   price: 8000, radiant: 14, look: ['#4a1a5a', '#ffb0f0', 'rune'], odds: { unicorn: 40, phoenix: 34, dragon: 14, rhino: 12 } },
  cosmic:   { name: 'Cosmic Egg',   price: 10000, radiant: 35, look: ['#1a1440', '#a98bff', 'galaxy'], odds: { dragon: 16, unicorn: 16, phoenix: 14, tiger: 12, lion: 12, rhino: 10, axolotl: 8, wolf: 6, snowleopard: 6 } },
  royalegg: { name: 'Royal Egg',    price: 14000, radiant: 60, vip: 1, look: ['#f6e6b0', '#d8a02a', 'galaxy'], odds: { unicorn: 22, phoenix: 22, dragon: 20, snowleopard: 12, lion: 12, tiger: 12 } }, // only on VIP Island
};

export const NEEDS = {
  food:    { name: 'Food',    decay: 0.20, low: 'is hungry',       pay: 0.70 },
  bath:    { name: 'Bath',    decay: 0.13, low: 'feels mucky',     pay: 0.42 },
  sleep:   { name: 'Sleep',   decay: 0.15, low: 'is sleepy',       pay: 0.38 },
  love:    { name: 'Love',    decay: 0.18, low: 'wants a cuddle',  pay: 0.34 },
};

// ---- food -----------------------------------------------------------------
// kind: what sort of food it is (a clue to what a pet likes). Cookies are only baked in the cafe kitchen.
export const FOODS = {
  carrot: { name: 'Crunchy carrot', price: 5, fill: 14, kind: 'veg', shop: 'market' },
  apple: { name: 'Red apple', price: 6, fill: 16, kind: 'fruit', shop: 'market' },
  kibble: { name: 'Kibble bowl', price: 8, fill: 22, kind: 'meal', shop: 'market' },
  biscuit: { name: 'Bone biscuit', price: 9, fill: 24, kind: 'crunchy', shop: 'market' },
  fish: { name: 'Silver fish', price: 13, fill: 34, kind: 'fish', shop: 'market' },
  melon: { name: 'Melon slice', price: 15, fill: 38, kind: 'fruit', shop: 'market' },
  stew: { name: 'Veggie stew', price: 24, fill: 60, kind: 'meal', shop: 'market' },
  banana: { name: 'Banana', price: 6, fill: 16, kind: 'fruit', shop: 'market' },
  pear: { name: 'Juicy pear', price: 6, fill: 16, kind: 'fruit', shop: 'market' },
  strawberry: { name: 'Strawberry', price: 7, fill: 18, kind: 'fruit', shop: 'market' },
  grapes: { name: 'Grapes', price: 8, fill: 20, kind: 'fruit', shop: 'market' },
  blueberry: { name: 'Blueberries', price: 8, fill: 20, kind: 'fruit', shop: 'market' },
  orange: { name: 'Orange', price: 6, fill: 16, kind: 'fruit', shop: 'market' },
  pineapple: { name: 'Pineapple', price: 16, fill: 38, kind: 'fruit', shop: 'market' },
  coconut: { name: 'Coconut', price: 14, fill: 34, kind: 'fruit', shop: 'market' },
  lettuce: { name: 'Lettuce', price: 5, fill: 14, kind: 'veg', shop: 'market' },
  broccoli: { name: 'Broccoli', price: 6, fill: 16, kind: 'veg', shop: 'market' },
  corncob: { name: 'Corn on the cob', price: 8, fill: 22, kind: 'veg', shop: 'market' },
  pumpkin: { name: 'Pumpkin', price: 14, fill: 36, kind: 'veg', shop: 'market' },
  peas: { name: 'Pea pod', price: 6, fill: 15, kind: 'veg', shop: 'market' },
  bamboo: { name: 'Bamboo shoot', price: 10, fill: 26, kind: 'veg', shop: 'market' },
  hay: { name: 'Fresh hay', price: 6, fill: 18, kind: 'veg', shop: 'market' },
  seeds: { name: 'Sunflower seeds', price: 6, fill: 15, kind: 'crunchy', shop: 'market' },
  acorn: { name: 'Roasted acorns', price: 7, fill: 18, kind: 'crunchy', shop: 'market' },
  peanut: { name: 'Peanuts', price: 7, fill: 18, kind: 'crunchy', shop: 'market' },
  popcorn: { name: 'Popcorn', price: 9, fill: 20, kind: 'crunchy', shop: 'market' },
  cheese: { name: 'Cheese wedge', price: 10, fill: 26, kind: 'dairy', shop: 'market' },
  yogurt: { name: 'Berry yogurt', price: 12, fill: 28, kind: 'dairy', shop: 'market' },
  egg: { name: 'Boiled egg', price: 8, fill: 22, kind: 'meat', shop: 'market' },
  drumstick: { name: 'Roast drumstick', price: 16, fill: 40, kind: 'meat', shop: 'market' },
  steak: { name: 'Grilled steak', price: 26, fill: 60, kind: 'meat', shop: 'market' },
  shrimp: { name: 'Shrimp', price: 15, fill: 36, kind: 'fish', shop: 'market' },
  sushi: { name: 'Sushi roll', price: 20, fill: 46, kind: 'fish', shop: 'market' },
  seaweed: { name: 'Seaweed snack', price: 7, fill: 18, kind: 'fish', shop: 'market' },
  honey: { name: 'Honey pot', price: 14, fill: 32, kind: 'sweet', shop: 'market' },
  pancake: { name: 'Pancakes', price: 18, fill: 42, kind: 'sweet', shop: 'market' },
  lolly: { name: 'Ice lolly', price: 9, fill: 18, kind: 'sweet', shop: 'market' },
  sandwich: { name: 'Sandwich', price: 15, fill: 38, kind: 'meal', shop: 'market' },
  noodles: { name: 'Noodle bowl', price: 20, fill: 50, kind: 'meal', shop: 'market' },
  taco: { name: 'Taco', price: 17, fill: 42, kind: 'meal', shop: 'market' },
  rice: { name: 'Rice ball', price: 12, fill: 30, kind: 'meal', shop: 'market' },
  eucalyptus: { name: 'Eucalyptus leaves', price: 8, fill: 22, kind: 'veg', shop: 'market' },
  leaves: { name: 'Treetop leaves', price: 6, fill: 18, kind: 'veg', shop: 'market' },
  clover: { name: 'Sweet clover', price: 5, fill: 15, kind: 'veg', shop: 'market' },
  lily: { name: 'Water lilies', price: 8, fill: 20, kind: 'veg', shop: 'market' },
  wildshroom: { name: 'Wild mushrooms', price: 7, fill: 18, kind: 'veg', shop: 'market' },
  chili: { name: 'Fire chili', price: 11, fill: 26, kind: 'veg', shop: 'market' },
  cactuspear: { name: 'Prickly pear', price: 9, fill: 22, kind: 'fruit', shop: 'market' },
  twigs: { name: 'Willow twigs', price: 6, fill: 16, kind: 'crunchy', shop: 'market' },
  oats: { name: 'Bowl of oats', price: 9, fill: 24, kind: 'crunchy', shop: 'market' },
  worms: { name: 'Wiggly worms', price: 6, fill: 16, kind: 'bugs', shop: 'market' },
  crickets: { name: 'Crispy crickets', price: 7, fill: 18, kind: 'bugs', shop: 'market' },
  bone: { name: 'Meaty bone', price: 13, fill: 32, kind: 'meat', shop: 'market' },
  salmon: { name: 'Whole salmon', price: 19, fill: 46, kind: 'fish', shop: 'market' },
  krill: { name: 'Bucket of krill', price: 11, fill: 28, kind: 'fish', shop: 'market' },
  milk: { name: 'Warm milk', price: 7, fill: 18, kind: 'dairy', shop: 'market' },
  sugarcube: { name: 'Sugar cubes', price: 5, fill: 12, kind: 'sweet', shop: 'market' },
  stardrops: { name: 'Rainbow drops', price: 15, fill: 32, kind: 'sweet', shop: 'market' },
  candycane: { name: 'Candy cane', price: 8, fill: 18, kind: 'sweet', shop: 'market', win: 1 },
  chestnuts: { name: 'Roast chestnuts', price: 10, fill: 28, kind: 'crunchy', shop: 'market', win: 1 },
  mincepie: { name: 'Mince pie', price: 12, fill: 32, kind: 'sweet', shop: 'market', win: 1 },
  clementine: { name: 'Clementines', price: 6, fill: 18, kind: 'fruit', shop: 'market', win: 1 },
  wintersoup: { name: 'Winter soup', price: 18, fill: 52, kind: 'meal', shop: 'market', win: 1 },
  starbread: { name: 'Christmas star bread', price: 13, fill: 38, kind: 'crunchy', shop: 'pizza', win: 1 },
  slice: { name: 'Pizza slice to go', price: 14, fill: 36, kind: 'meal', shop: 'pizza' },
  garlic: { name: 'Garlic bread', price: 11, fill: 28, kind: 'crunchy', shop: 'pizza' },
  cookie: { name: 'Choc chip cookie', price: 0, fill: 24, kind: 'sweet', shop: 'oven' },
  sugarcookie: { name: 'Sugar cookie', price: 0, fill: 24, kind: 'sweet', shop: 'oven' },
  ginger: { name: 'Gingerbread cookie', price: 0, fill: 26, kind: 'sweet', shop: 'oven' },
  berrycookie: { name: 'Berry jam cookie', price: 0, fill: 26, kind: 'sweet', shop: 'oven' },
  // the Golden Table on VIP Island: very filling, and it makes pets feel loved too
  goldnuts: { name: 'Golden nuts', price: 60, fill: 55, kind: 'crunchy', shop: 'vip', vip: 1, love: 10 },
  royalsalad: { name: 'Royal salad', price: 70, fill: 60, kind: 'veg', shop: 'vip', vip: 1, love: 12 },
  honeybugs: { name: 'Honey beetles', price: 75, fill: 65, kind: 'bugs', shop: 'vip', vip: 1, love: 12 },
  jeweljelly: { name: 'Jewel jelly', price: 80, fill: 60, kind: 'sweet', shop: 'vip', vip: 1, love: 20 },
  cheesetower: { name: 'Cheese tower', price: 85, fill: 70, kind: 'dairy', shop: 'vip', vip: 1, love: 14 },
  caviar: { name: 'Pearl caviar', price: 95, fill: 70, kind: 'fish', shop: 'vip', vip: 1, love: 16 },
  rosecake: { name: 'Rose cake', price: 100, fill: 75, kind: 'sweet', shop: 'vip', vip: 1, love: 25 },
  truffle: { name: 'Truffle pasta', price: 110, fill: 85, kind: 'meal', shop: 'vip', vip: 1, love: 18 },
  lobster: { name: 'Royal lobster', price: 140, fill: 100, kind: 'fish', shop: 'vip', vip: 1, love: 20 },
  goldsteak: { name: 'Golden steak', price: 150, fill: 100, kind: 'meat', shop: 'vip', vip: 1, love: 22 },
};
export const KINDS = { fruit: 'Fruit', veg: 'Veggies', crunchy: 'Crunchy', meat: 'Meat', bugs: 'Bugs', fish: 'From the water', dairy: 'Dairy', sweet: 'Sweet', meal: 'Meals' };
// what each animal really eats: its favorite food is one of these
export const FAVS = Object.fromEntries(Object.entries({
  dog: 'bone biscuit steak drumstick kibble', cat: 'fish shrimp milk salmon cheese', bunny: 'carrot lettuce clover hay strawberry', hamster: 'seeds corncob peanut popcorn oats', piglet: 'corncob apple pumpkin wildshroom stew', lamb: 'clover hay oats milk', ferret: 'egg drumstick bone steak', hedgehog: 'worms crickets egg blueberry', squirrel: 'acorn peanut seeds wildshroom', skunk: 'crickets egg honey grapes', raccoon: 'sandwich popcorn shrimp corncob egg', goat: 'twigs hay clover oats', calf: 'milk hay clover oats', turtle: 'lettuce strawberry worms seaweed', fox: 'blueberry egg drumstick grapes', otter: 'fish shrimp krill salmon', redpanda: 'bamboo acorn blueberry egg', koala: 'eucalyptus leaves twigs', capybara: 'lily melon corncob hay', penguin: 'fish krill salmon shrimp', deer: 'acorn clover apple leaves wildshroom', llama: 'hay oats clover carrot', pony: 'apple oats sugarcube carrot hay', panda: 'bamboo leaves apple pumpkin', wolf: 'steak bone drumstick salmon', camel: 'cactuspear twigs hay oats', polarbear: 'salmon fish krill blueberry', elephant: 'banana peanut melon leaves', lion: 'steak drumstick bone egg', tiger: 'steak fish drumstick bone', dragon: 'chili steak drumstick honey',
  mouse: 'cheese seeds peanut oats', duck: 'peas worms corncob lily', donkey: 'hay carrot apple oats', beaver: 'twigs lily leaves apple', badger: 'worms honey acorn egg', meerkat: 'crickets worms egg melon', chinchilla: 'hay oats twigs clover', frog: 'crickets worms shrimp', monkey: 'banana coconut orange peanut', zebra: 'hay clover leaves corncob', kangaroo: 'clover leaves hay carrot', sloth: 'leaves melon banana broccoli', owl: 'drumstick crickets worms egg', flamingo: 'shrimp krill seaweed', bear: 'honey salmon blueberry acorn', crocodile: 'fish drumstick steak salmon', cheetah: 'steak drumstick bone', giraffe: 'leaves eucalyptus clover hay', axolotl: 'worms shrimp krill', hippo: 'lily melon lettuce hay', snowleopard: 'steak drumstick bone fish', rhino: 'hay leaves twigs clover', unicorn: 'stardrops sugarcube strawberry apple', phoenix: 'chili seeds pineapple peanut',
}).map(([k, v]) => [k, v.split(' ')]));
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
  pie:      { name: 'Hot berry pie',   price: 30, line: '+30 Food, +20 Sleep', fill: { food: 30, sleep: 20 } },
};

export const PIZZA = { price: 12 };
if (XMAS) Object.assign(CAFE, {
  pepcocoa: { name: 'Peppermint cocoa', price: 16, line: '+15 Food, +24 Sleep', fill: { food: 15, sleep: 24 }, win: 1 },
  yulelog:  { name: 'Chocolate log cake', price: 22, line: '+26 Food, +24 Love', fill: { food: 26, love: 24 }, win: 1 },
});

// ---- things to wear -------------------------------------------------------
// rarity sets how often something turns up on the rare stands; the rest are always on the shelves
export const SLOTS = { head: 'Head', face: 'Face', neck: 'Neck', body: 'Clothes', back: 'Back', feet: 'Feet', tail: 'Tail' };
const wr = (name, slot, price, rar, o) => ({ name, slot, price, rar, rot: !['common', 'uncommon'].includes(rar), ...o });
export const WEAR = {
  party: wr('Party hat', 'head', 40, 'common'),
  ballcap: wr('Ball cap', 'head', 55, 'common'),
  straw: wr('Straw hat', 'head', 60, 'common'),
  bucketh: wr('Bucket hat', 'head', 60, 'common'),
  beret: wr('Beret', 'head', 65, 'common'),
  hairbow: wr('Big bow', 'head', 70, 'common'),
  beanie: wr('Pom beanie', 'head', 75, 'common'),
  bowler: wr('Bowler hat', 'head', 85, 'common'),
  sailor: wr('Sailor hat', 'head', 90, 'common'),
  snowcap: wr('Snow cap', 'head', 90, 'common'),
  flowers: wr('Flower crown', 'head', 95, 'common'),
  safari: wr('Safari hat', 'head', 95, 'common'),
  grad: wr('Graduation cap', 'head', 100, 'uncommon'),
  chef: wr('Chef hat', 'head', 110, 'uncommon'),
  bunnyears: wr('Bunny ears', 'head', 110, 'uncommon'),
  catears: wr('Cat ears', 'head', 110, 'uncommon'),
  bearears: wr('Bear ears', 'head', 110, 'uncommon'),
  cowboy: wr('Cowboy hat', 'head', 120, 'uncommon'),
  starband: wr('Star antennae', 'head', 120, 'uncommon'),
  propeller: wr('Propeller cap', 'head', 130, 'uncommon'),
  antlers: wr('Antler band', 'head', 140, 'uncommon'),
  tophat: wr('Top hat', 'head', 150, 'uncommon'),
  shroomhat: wr('Mushroom hat', 'head', 150, 'uncommon'),
  pirate: wr('Pirate hat', 'head', 160, 'uncommon'),
  berryhat: wr('Strawberry hat', 'head', 160, 'uncommon'),
  froghat: wr('Frog hat', 'head', 170, 'uncommon'),
  phones: wr('Headphones', 'head', 180, 'uncommon'),
  laurel: wr('Laurel wreath', 'head', 180, 'uncommon'),
  witch: wr('Witch hat', 'head', 200, 'uncommon'),
  viking: wr('Viking helmet', 'head', 210, 'uncommon'),
  cakehat: wr('Cake hat', 'head', 220, 'uncommon'),
  wizard: wr('Wizard hat', 'head', 230, 'uncommon'),
  moonpin: wr('Moon band', 'head', 240, 'uncommon'),
  tiara: wr('Silver tiara', 'head', 280, 'rare'),
  imphorns: wr('Imp horns', 'head', 300, 'rare'),
  unihorn: wr('Unicorn horn', 'head', 340, 'rare'),
  knight: wr('Knight helmet', 'head', 380, 'rare'),
  halohat: wr('Halo', 'head', 420, 'rare'),
  crown: wr('Golden crown', 'head', 450, 'rare'),
  astro: wr('Space helmet', 'head', 540, 'epic'),
  icecrown: wr('Ice crown', 'head', 640, 'epic'),
  firecrown: wr('Fire crown', 'head', 690, 'epic'),
  dragonhood: wr('Dragon hood', 'head', 720, 'epic'),
  starcrown: wr('Crown of stars', 'head', 1300, 'legendary'),
  galaxcrown: wr('Galaxy crown', 'head', 1700, 'legendary'),
  earmuffs: wr('Earmuffs', 'head', 85, 'common', { win: 1 }),
  trapper: wr('Trapper hat', 'head', 140, 'uncommon', { win: 1 }),
  elfhat: wr('Elf hat', 'head', 120, 'uncommon', { prize: 1 }),
  treehat: wr('Christmas tree hat', 'head', 420, 'rare', { prize: 1 }),
  northstar: wr('North Star crown', 'head', 1500, 'legendary', { prize: 1 }),
  glasses: wr('Round glasses', 'face', 50, 'common'),
  tache: wr('Moustache', 'face', 50, 'common'),
  eyepatch: wr('Eyepatch', 'face', 60, 'common'),
  threedee: wr('3D glasses', 'face', 80, 'common'),
  shades: wr('Cool shades', 'face', 90, 'common'),
  heartspecs: wr('Heart glasses', 'face', 100, 'uncommon'),
  goggles: wr('Explorer goggles', 'face', 110, 'uncommon'),
  heromask: wr('Hero mask', 'face', 120, 'uncommon'),
  starry: wr('Star glasses', 'face', 130, 'uncommon'),
  monocle: wr('Monocle', 'face', 130, 'uncommon'),
  snorkel: wr('Snorkel', 'face', 140, 'uncommon'),
  ski: wr('Ski goggles', 'face', 150, 'uncommon'),
  mothmask: wr('Moth mask', 'face', 290, 'rare'),
  visor: wr('Cyber visor', 'face', 350, 'rare'),
  gemspecs: wr('Crystal glasses', 'face', 540, 'epic'),
  rednose: wr('Glowing red nose', 'face', 260, 'rare', { prize: 1 }),
  bandana: wr('Red bandana', 'neck', 35, 'common'),
  bowtie: wr('Bow tie', 'neck', 45, 'common'),
  ribbon: wr('Neck ribbon', 'neck', 50, 'common'),
  bell: wr('Bell collar', 'neck', 55, 'common'),
  tie: wr('Necktie', 'neck', 60, 'common'),
  cowbell: wr('Cowbell', 'neck', 70, 'common'),
  scarf: wr('Woolly scarf', 'neck', 85, 'common'),
  lei: wr('Flower lei', 'neck', 90, 'common'),
  ivy: wr('Ivy garland', 'neck', 100, 'uncommon'),
  ruff: wr('Fancy ruff', 'neck', 120, 'uncommon'),
  spikes: wr('Spiky collar', 'neck', 130, 'uncommon'),
  medal: wr('Gold medal', 'neck', 140, 'uncommon'),
  locket: wr('Heart locket', 'neck', 150, 'uncommon'),
  pearls: wr('Pearl string', 'neck', 160, 'uncommon'),
  camera: wr('Camera', 'neck', 160, 'uncommon'),
  starpend: wr('Star pendant', 'neck', 170, 'uncommon'),
  rainscarf: wr('Rainbow scarf', 'neck', 260, 'rare'),
  sapphire: wr('Sapphire necklace', 'neck', 360, 'rare'),
  sunpend: wr('Sun pendant', 'neck', 480, 'epic'),
  moonpend: wr('Moon pendant', 'neck', 480, 'epic'),
  candyscarf: wr('Candy cane scarf', 'neck', 95, 'common', { win: 1 }),
  wreath: wr('Holly wreath', 'neck', 110, 'uncommon', { win: 1 }),
  twinkle: wr('Twinkle lights', 'neck', 320, 'rare', { prize: 1 }),
  tee: wr('Stripy tee', 'body', 70, 'common'),
  dotty: wr('Dotty tee', 'body', 80, 'common'),
  camo: wr('Camo tee', 'body', 90, 'common'),
  marine: wr('Sailor top', 'body', 100, 'uncommon'),
  denim: wr('Denim shirt', 'body', 105, 'uncommon'),
  flannel: wr('Check shirt', 'body', 110, 'uncommon'),
  sweater: wr('Heart sweater', 'body', 115, 'uncommon'),
  leafy: wr('Leafy shirt', 'body', 125, 'uncommon'),
  raincoat: wr('Raincoat', 'body', 130, 'uncommon'),
  hoodie: wr('Hoodie', 'body', 130, 'uncommon'),
  pajamas: wr('Star pajamas', 'body', 140, 'uncommon'),
  aloha: wr('Island shirt', 'body', 140, 'uncommon'),
  jumper: wr('Snowflake jumper', 'body', 130, 'uncommon', { win: 1 }),
  parka: wr('Puffy parka', 'body', 190, 'uncommon', { win: 1 }),
  tutu: wr('Twirly tutu', 'body', 170, 'uncommon'),
  rainbow: wr('Rainbow top', 'body', 260, 'rare'),
  herosuit: wr('Hero suit', 'body', 300, 'rare'),
  tux: wr('Tuxedo', 'body', 320, 'rare'),
  royal: wr('Royal robe', 'body', 580, 'epic'),
  galaxy: wr('Galaxy suit', 'body', 760, 'epic'),
  balloon: wr('Balloon', 'back', 60, 'common'),
  pack: wr('School bag', 'back', 105, 'uncommon'),
  umbrella: wr('Umbrella', 'back', 130, 'uncommon'),
  kite: wr('Kite', 'back', 140, 'uncommon'),
  teddypack: wr('Teddy backpack', 'back', 150, 'uncommon'),
  cape: wr('Hero cape', 'back', 155, 'uncommon'),
  shellpack: wr('Shell backpack', 'back', 160, 'uncommon'),
  balloons: wr('Balloon bunch', 'back', 170, 'uncommon'),
  guitar: wr('Guitar', 'back', 190, 'uncommon'),
  quiver: wr('Arrow quiver', 'back', 190, 'uncommon'),
  surfboard: wr('Surfboard', 'back', 200, 'uncommon'),
  broom: wr('Magic broom', 'back', 210, 'uncommon'),
  beewings: wr('Bee wings', 'back', 240, 'uncommon'),
  bwings: wr('Butterfly wings', 'back', 320, 'rare'),
  royalcape: wr('Royal cape', 'back', 340, 'rare'),
  fairy: wr('Fairy wings', 'back', 360, 'rare'),
  batwings: wr('Bat wings', 'back', 380, 'rare'),
  angel: wr('Angel wings', 'back', 440, 'rare'),
  jetpack: wr('Jetpack', 'back', 520, 'epic'),
  rocketpack: wr('Rocket pack', 'back', 640, 'epic'),
  drakewings: wr('Dragon wings', 'back', 820, 'epic'),
  starcape: wr('Starlight cape', 'back', 900, 'epic'),
  firewings: wr('Phoenix wings', 'back', 1500, 'legendary'),
  icewings: wr('Frost wings', 'back', 1500, 'legendary'),
  giftsack: wr('Sack of gifts', 'back', 170, 'uncommon', { win: 1 }),
  snowcape: wr('Snow cape', 'back', 520, 'epic', { prize: 1 }),
  socks: wr('Knit socks', 'feet', 60, 'common'),
  warmers: wr('Leg warmers', 'feet', 70, 'common'),
  wellies: wr('Rain boots', 'feet', 75, 'common'),
  kicks: wr('Sneakers', 'feet', 90, 'common'),
  bunnyslip: wr('Bunny slippers', 'feet', 110, 'uncommon'),
  anklets: wr('Bell anklets', 'feet', 120, 'uncommon'),
  petalcuffs: wr('Flower anklets', 'feet', 130, 'uncommon'),
  skates: wr('Ice skates', 'feet', 160, 'uncommon'),
  cloudshoes: wr('Cloud shoes', 'feet', 310, 'rare'),
  goldboots: wr('Golden boots', 'feet', 390, 'rare'),
  jetboots: wr('Jet boots', 'feet', 640, 'epic'),
  starboots: wr('Star boots', 'feet', 1100, 'legendary'),
  snowboots: wr('Snow boots', 'feet', 110, 'uncommon', { win: 1 }),
  tailbow: wr('Tail bow', 'tail', 55, 'common'),
  tailflower: wr('Tail flower', 'tail', 70, 'common'),
  tailribbon: wr('Tail ribbon', 'tail', 80, 'common'),
  tailbells: wr('Tail bells', 'tail', 90, 'common'),
  tailbaub: wr('Tail bauble', 'tail', 90, 'common', { win: 1 }),
  candytail: wr('Candy cane tail', 'tail', 240, 'rare', { prize: 1 }),
  tailring: wr('Gold tail ring', 'tail', 110, 'uncommon'),
  tailplume: wr('Feather plume', 'tail', 130, 'uncommon'),
  tailstar: wr('Tail star', 'tail', 270, 'rare'),
  tailgem: wr('Tail gem', 'tail', 420, 'rare'),
  taillamp: wr('Tail lantern', 'tail', 490, 'epic'),
  tailflame: wr('Tail flame', 'tail', 950, 'epic'),
  // the Diamond Boutique on VIP Island
  emperor: wr('Emperor crown', 'head', 4200, 'legendary', { vip: 1 }),
  diadem: wr('Diamond tiara', 'head', 2800, 'legendary', { vip: 1 }),
  plume: wr('Phoenix plume', 'head', 2200, 'epic', { vip: 1 }),
  diaspecs: wr('Diamond glasses', 'face', 2100, 'epic', { vip: 1 }),
  goldmask: wr('Golden mask', 'face', 1900, 'epic', { vip: 1 }),
  rubycollar: wr('Ruby collar', 'neck', 1800, 'epic', { vip: 1 }),
  goldchain: wr('Grand gold chain', 'neck', 1500, 'epic', { vip: 1 }),
  auroragown: wr('Aurora gown', 'body', 2600, 'legendary', { vip: 1 }),
  goldsuit: wr('Golden suit', 'body', 2400, 'legendary', { vip: 1 }),
  velvetrobe: wr('Velvet robe', 'body', 2000, 'epic', { vip: 1 }),
  diawings: wr('Diamond wings', 'back', 4800, 'legendary', { vip: 1 }),
  goldwings: wr('Golden wings', 'back', 3600, 'legendary', { vip: 1 }),
  empcape: wr('Emperor cape', 'back', 2600, 'legendary', { vip: 1 }),
  diaboots: wr('Diamond boots', 'feet', 2200, 'legendary', { vip: 1 }),
  rubyshoes: wr('Ruby shoes', 'feet', 1600, 'epic', { vip: 1 }),
  comettail: wr('Comet tail', 'tail', 2600, 'legendary', { vip: 1 }),
  diaring: wr('Diamond tail ring', 'tail', 1500, 'epic', { vip: 1 }),
};
export const DYES = ['#c9404f', '#e6788a', '#e0853a', '#e0b84a', '#8fb04a', '#3f8a5a', '#3f9aa8', '#5f9ad8', '#3a4aa0', '#8a5ab0', '#c98ad0', '#f4f0e6', '#8a8580', '#2a262c', '#7a4a2a', '#d9c09a'];
export const DYE_PRICE = 25, STAND_MS = 600000, STAND_N = 6, OUTFITS = 4;

// ---- home -----------------------------------------------------------------
// Better homes are sold at House & Furniture. room = how many pets can live there.
export const HOMES = [
  { id: 'box',       name: 'Cardboard box',  price: 0,     cozy: 0,  room: 3,  warm: 1,   line: 'A humble start' },
  { id: 'tent',      name: 'Canvas tent',    price: 120,   cozy: 4,  room: 4,  warm: 1.2, line: 'Camping under the stars' },
  { id: 'hut',       name: 'Log cabin',      price: 320,   cozy: 9,  room: 6,  warm: 1.5, line: 'Dry and snug' },
  { id: 'cottage',   name: 'Cottage',        price: 800,   cozy: 18, room: 8,  warm: 1.8, line: 'Real walls, real warm' },
  { id: 'houseboat', name: 'Houseboat',      price: 1300,  cozy: 26, room: 10, line: 'Rocks you gently to sleep' },
  { id: 'treehouse', name: 'Treehouse',      price: 1800,  cozy: 36, room: 13, line: 'Up among the leaves' },
  { id: 'lighthouse', name: 'Lighthouse',    price: 2400,  cozy: 48, room: 16, line: 'The best view on the island' },
  { id: 'villa',     name: 'Glass villa',    price: 3100,  cozy: 64, room: 22, line: 'Sleek, sunny and very cool' },
  { id: 'castle',    name: 'Castle',         price: 3900,  cozy: 85, room: 32, line: 'Fit for a legend' },
  { id: 'sky',       name: 'Sky palace',     price: 9000,  cozy: 120, room: 60, line: 'A palace floating on crystal' },
  // added in December 2026 (js/homes.js). New ones always go at the end: saves hold an id, the server a position
  { id: 'igloo',     name: 'Igloo',          price: 360,   cozy: 11, room: 6,  line: 'Snow outside, cosy inside' },
  { id: 'shroom',    name: 'Mushroom house', price: 900,   cozy: 21, room: 8,  line: 'A round door in a fat red mushroom' },
  { id: 'wagon',     name: 'Painted wagon',  price: 1450,  cozy: 30, room: 10, line: 'A home on wheels' },
  { id: 'mill',      name: 'Windmill',       price: 1950,  cozy: 40, room: 13, line: 'Big sails and a smell of fresh bread' },
  { id: 'ginger',    name: 'Gingerbread house', price: 2500, cozy: 55, room: 16, win: 1, line: 'Icing on the roof. Please don’t lick the walls' },
  { id: 'pagoda',    name: 'Garden pagoda',  price: 3300,  cozy: 69, room: 22, line: 'Three roofs and a blossom tree' },
  { id: 'icecast',   name: 'Ice castle',     price: 4200,  cozy: 90, room: 32, line: 'Towers of ice that never melt' },
  { id: 'dome',      name: 'Star dome',      price: 9500,  cozy: 126, room: 60, line: 'A garden under glass, with the stars above' },
];
// smallest first, for the lists in the shop
export const HOME_ORDER = HOMES.map((h, i) => i).sort((a, b) => HOMES[a].room - HOMES[b].room || HOMES[a].price - HOMES[b].price);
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
  xmastree: { name: 'Christmas tree', slot: 'plant', price: 160, cozy: 7, win: 1 },
  snowrug:  { name: 'Snowflake rug', slot: 'rug',  price: 130, cozy: 5, win: 1 },
  wallwreath: { name: 'Holly wreath', slot: 'wall', price: 90, cozy: 4, win: 1 },
  gingerhut: { name: 'Gingerbread house', slot: 'table', price: 180, cozy: 6, win: 1 },
  sled:     { name: 'Wooden sled',   slot: 'toy',  price: 150, cozy: 5, win: 1 },
  starlight: { name: 'Star lamp',    slot: 'lamp', price: 140, cozy: 5, win: 1 },
  snowglobe: { name: 'Snow globe',   slot: 'table', price: 320, cozy: 9, prize: 1 },
  stockings: { name: 'Stockings',    slot: 'wall', price: 260, cozy: 7, prize: 1 },
  // Palace Furniture on VIP Island
  goldbed:  { name: 'Golden bed',    slot: 'bed',  price: 3200, cozy: 16, rate: 28, vip: 1 },
  marblepool: { name: 'Marble pool', slot: 'tub',  price: 2800, cozy: 14, rate: 2.8, vip: 1 },
  redcarpet: { name: 'Royal carpet', slot: 'rug',  price: 1400, cozy: 12, vip: 1 },
  chandelier: { name: 'Crystal lamp', slot: 'lamp', price: 1600, cozy: 12, vip: 1 },
  goldpalm: { name: 'Golden palm',   slot: 'plant', price: 1300, cozy: 11, vip: 1 },
  unirocker: { name: 'Rocking unicorn', slot: 'toy', price: 1800, cozy: 13, vip: 1 },
  portrait: { name: 'Royal portrait', slot: 'wall', price: 1500, cozy: 12, vip: 1 },
  piano:    { name: 'Grand piano',   slot: 'table', price: 3000, cozy: 15, vip: 1 },
};
export const WALLS = [
  { id: '', name: 'As built', price: 0, color: null },
  { id: 'w1', name: 'Butter', price: 40, color: '#f6dfa4' },
  { id: 'w2', name: 'Sage', price: 40, color: '#bcd6b2' },
  { id: 'w3', name: 'Sky', price: 40, color: '#b5d9e8' },
  { id: 'w4', name: 'Rose', price: 40, color: '#f3c2c6' },
  { id: 'w5', name: 'Lilac', price: 40, color: '#d3c5ec' },
  { id: 'w6', name: 'Night', price: 80, color: '#4e5688' },
  { id: 'w7', name: 'Cream', price: 40, color: '#f4ead6' },
  { id: 'w8', name: 'Snow', price: 40, color: '#f6f4ee' },
  { id: 'w9', name: 'Peach', price: 40, color: '#f6c7a0' },
  { id: 'w10', name: 'Coral', price: 40, color: '#ef8f7a' },
  { id: 'w11', name: 'Brick', price: 80, color: '#a8523c' },
  { id: 'w12', name: 'Cherry', price: 80, color: '#8f2f3a' },
  { id: 'w13', name: 'Sunset', price: 40, color: '#e89a4a' },
  { id: 'w14', name: 'Mustard', price: 40, color: '#c9992e' },
  { id: 'w15', name: 'Lemon', price: 40, color: '#f4e070' },
  { id: 'w16', name: 'Lime', price: 40, color: '#b4cc5a' },
  { id: 'w17', name: 'Meadow', price: 40, color: '#7fae5a' },
  { id: 'w18', name: 'Forest', price: 80, color: '#3f5f3f' },
  { id: 'w19', name: 'Mint', price: 40, color: '#a8e0c4' },
  { id: 'w20', name: 'Teal', price: 40, color: '#3f8a86' },
  { id: 'w21', name: 'Ocean', price: 40, color: '#2f6a9a' },
  { id: 'w22', name: 'Denim', price: 40, color: '#5a7aa8' },
  { id: 'w23', name: 'Grape', price: 80, color: '#6a4a8a' },
  { id: 'w24', name: 'Orchid', price: 40, color: '#c98ac8' },
  { id: 'w25', name: 'Berry', price: 80, color: '#a83a6a' },
  { id: 'w26', name: 'Cocoa', price: 40, color: '#6a4632' },
  { id: 'w27', name: 'Stone', price: 40, color: '#a39c90' },
  { id: 'w28', name: 'Coal', price: 80, color: '#3a3a40' },
];
// wallpapers are printed over whatever paint is on the wall, so every pattern comes in every colour
export const PAPERS = [['', 'No wallpaper', 0], ['stripe', 'Wide stripes', 70], ['pin', 'Pinstripes', 70], ['dots', 'Polka dots', 80], ['checks', 'Gingham', 90], ['leaf', 'Leafy vines', 120], ['bloom', 'Garden flowers', 130], ['star', 'Stars', 120], ['cloud', 'Clouds', 130], ['paw', 'Paw prints', 110], ['wave', 'Sea waves', 120], ['diamond', 'Diamonds', 100], ['brickp', 'Bricks', 90], ['heartp', 'Hearts', 110], ['moonp', 'Moons', 160], ['cactusp', 'Cactus garden', 150], ['fishp', 'Little fish', 140], ['galaxyp', 'Galaxy', 260]].map(([id, name, price]) => ({ id, name, price }));
export const FLOORS = [['', 'As built', 0], ['oak', 'Oak boards', 90, 'plank', '#a87c4c'], ['walnut', 'Walnut boards', 110, 'plank', '#5f4028'], ['white', 'White boards', 110, 'plank', '#d8ccb8'], ['stonef', 'Stone', 120, 'stone', '#a89c88'], ['marblef', 'Marble', 180, 'tile', '#e6e0d6'], ['slatef', 'Dark marble', 180, 'tile', '#4a4a52'], ['pinkf', 'Rose marble', 180, 'tile', '#d8a8a0'], ['mossf', 'Green carpet', 100, 'card', '#5f7a4c'], ['bluef', 'Blue carpet', 100, 'card', '#4a6484'], ['redf', 'Red carpet', 100, 'card', '#8c3f36'], ['cobblef', 'Cobbles', 130, 'cobble', '#8c8478']].map(([id, name, price, kind, color]) => ({ id, name, price, kind, color }));
export const TRIMS = [['', 'As built', 0], ['t1', 'White', 50, '#efe8dc'], ['t2', 'Honey', 50, '#b07a3c'], ['t3', 'Walnut', 50, '#4a3020'], ['t4', 'Black', 50, '#1f1d1f'], ['t5', 'Forest', 60, '#2f4a34'], ['t6', 'Navy', 60, '#26344f'], ['t7', 'Wine', 60, '#5a1f28'], ['t8', 'Gold', 120, '#b88a3c']].map(([id, name, price, color]) => ({ id, name, price, color }));
// the outside of the house, seen from town
export const OUTSIDE = [{ id: '', name: 'As built', price: 0, color: null }, ...WALLS.slice(1).map(w => ({ ...w, price: w.price * 2 }))];
export const DECO = { paint: ['Paint', WALLS], paper: ['Wallpaper', PAPERS], floor: ['Floor', FLOORS], trim: ['Trim', TRIMS], out: ['Outside', OUTSIDE] };

// ---- salon ----------------------------------------------------------------
export const FURS = {
  honey: '#d99f62', cocoa: '#8a5a3c', cream: '#f4e6d4', snow: '#fdfcf8', smoke: '#a7a3b3', coal: '#55505e', ginger: '#e2793c',
  rose: '#f2a3b6', coral: '#f28a74', lemon: '#f6da74', mint: '#9fdcbd', sky: '#93c8ec', lilac: '#bfa8e8', night: '#48548c',
};
export const EYES = { plum: '#2e2433', leaf: '#2f6b4f', sea: '#1f5f8f', amber: '#8a4f14', violet: '#54307a', berry: '#8d2447' };
export const PATTERNS = { none: 'Plain', patch: 'Eye patch', spots: 'Spots', stripes: 'Stripes', socks: 'Socks', mask: 'Mask' };
export const STYLES = { none: 'Natural', poof: 'Poof', swoop: 'Swoop', mohawk: 'Mohawk', curls: 'Curls' };
export const SALON_PRICE = { fur: 60, accent: 40, eyes: 45, pattern: 70, style: 55, spa: 35 };

// ---- the spa --------------------------------------------------------------
export const BATHS = {
  bubble: { name: 'Bubble pool',    price: 20, color: '#8fc4f0', line: 'Pop the bubbles of the right color.', fill: { bath: 70, love: 25 }, says: '+Bath, +Love' },
  mud:    { name: 'Mud bath',       price: 25, color: '#8a5f3c', line: 'Cover your pet in warm mud, then rinse it all off.', fill: { bath: 100 }, says: '+++Bath' },
  petal:  { name: 'Milk and petals', price: 30, color: '#f4a8c0', line: 'Swirl the milk, not too fast and not too slow.', fill: { bath: 55, love: 45 }, says: '+Bath, ++Love' },
  spring: { name: 'Hot spring',     price: 35, color: '#7fe0c8', line: 'Keep the water just right and drift away.', fill: { bath: 50, sleep: 55 }, says: '+Bath, ++Sleep' },
};
// perfume notes: [name, how it starts a scent's name, how it ends one, color]
export const NOTES = Object.fromEntries(Object.entries({
  rose: ['Rose', 'Rosy', 'Garden', '#e0607a'], lavender: ['Lavender', 'Dreamy', 'Field', '#9a7ad0'], jasmine: ['Jasmine', 'Moonlit', 'Night', '#e8e0b0'], lemon: ['Lemon', 'Zesty', 'Sunshine', '#f4dc4a'], berry: ['Berry', 'Juicy', 'Hedge', '#b03a7a'], peach: ['Peach', 'Velvet', 'Orchard', '#f6b088'],
  mint: ['Mint', 'Frosty', 'Breeze', '#7fd8b0'], pine: ['Pine', 'Wild', 'Forest', '#4f8a5a'], ocean: ['Ocean', 'Salty', 'Wave', '#4a9ad8'], vanilla: ['Vanilla', 'Cozy', 'Cloud', '#f0dcb0'], honey: ['Honey', 'Golden', 'Hive', '#e0a02e'], spice: ['Spice', 'Fiery', 'Market', '#c9502a'],
}).map(([k, [name, adj, noun, color]]) => [k, { name, adj, noun, color }]));
// what animals like to smell of, by what they like to eat
export const SCENT_LIKES = { fruit: ['berry', 'peach', 'lemon'], veg: ['mint', 'lavender', 'jasmine'], crunchy: ['pine', 'honey', 'spice'], meat: ['spice', 'pine', 'vanilla'], bugs: ['mint', 'lemon', 'rose'], fish: ['ocean', 'mint', 'jasmine'], dairy: ['vanilla', 'honey', 'rose'], sweet: ['vanilla', 'honey', 'peach'], meal: ['spice', 'vanilla', 'berry'] };
export const SCENT = { price: 30, sprays: 4, mins: 10, max: 6 };

// ---- school ---------------------------------------------------------------
export const SKILLS = {
  speed:  { name: 'Speed',  game: 'dash',   title: 'Hurdle Dash',   line: 'Jump the hurdles, grab the stars.' },
  smarts: { name: 'Smarts', game: 'chimes', title: 'Copy the Chimes', line: 'Watch the paw pads, then repeat.' },
  focus:  { name: 'Focus',  game: 'catch',  title: 'Treat Catch',   line: 'Catch treats, dodge smelly socks.' },
};

// ---- tricks (taught in the school's trick hall, kept by each pet) -----------------
export const TRICKS = {
  sit:   { name: 'Sit',       line: 'Sit tall and stay still', game: 'balance', how: 'Keep the wobbling marker in the middle' },
  paw:   { name: 'High five', line: 'Lift a paw to say hello', game: 'paws', how: 'Hit the paws, never the thorns' },
  spin:  { name: 'Spin',      line: 'A full turn on the spot', game: 'spin', how: 'Draw circles, following the star' },
  down:  { name: 'Lie down',  line: 'Flat on the floor', game: 'lights', how: 'Creep while the owl sleeps, freeze when it looks' },
  hop:   { name: 'Big hop',   line: 'Straight up in the air', game: 'hoops', how: 'Charge a jump through moving hoops' },
  bow:   { name: 'Take a bow', line: 'Thank you, thank you', game: 'echo', how: 'Remember the moves and repeat them' },
  speak: { name: 'Speak',     line: 'Use your biggest voice', game: 'sing', how: 'Steer your voice through the notes' },
  dance: { name: 'Dance',     line: 'Spin, hop and wiggle', game: 'dance', how: 'Hit the arrows on the beat' },
};
export const TRICK_MAX = 5, TRICK_STEP = 6; // levels per trick, and practice points per level

// ---- how many pets can be out together -----------------------------------------------
export const TEAM = [0, 0, 250, 900, 2500, 6000]; // what each space costs; the first two are free

// ---- the aura: fur colour picks the hue, care and tricks shape the rest -----------------
export const AURA_WORDS = ['Dim', 'Soft', 'Steady', 'Bright', 'Brilliant', 'Dazzling'];

// ---- trading -------------------------------------------------------------------------
export const MAX_COINS = 1000000, MAX_ITEMS = 6, COIN_STEPS = [10, 100, 1000];
// what a player can say about someone else's offer
export const TALK = ['I love this!', 'I want it, but I don’t have what you asked for.', 'Could you ask for a little less?', 'Could you add something to it?', 'Would you take coins instead?', 'Would you take a pet instead?', 'Great deal!', 'Too expensive for me.', 'Wow, so rare!', 'I sent you another idea.'];
// The townsfolk: who they are, where they live (a home, its outside color, and what is inside) and where they like to walk.
// taste: what each one likes to trade for, besides a fair deal
export const FOLK = [
  { id: 'fa', name: 'Marigold', species: 'fox', stage: 4, wear: { neck: 'scarf', head: 'straw' }, zone: 'main', home: 3, out: 'w9', deco: { paint: 'w2', paper: 'bloom' }, placed: { bed: 'cushion', tub: 'clawfoot', rug: 'round', plant: 'lemon', wall: 'picture', table: 'tea' }, likes: ['plant eaters', 'leaf'], line: 'grows every flower on the island' },
  { id: 'fb', name: 'Dumpling', species: 'camel', stage: 3, wear: { neck: 'bandana' }, zone: 'main', home: 1, out: '', deco: { floor: 'redf' }, placed: { bed: 'mat', tub: 'bucket', lamp: 'lantern', plant: 'cactus' }, likes: ['wear'], line: 'naps anywhere sunny' },
  { id: 'fc', name: 'Professor Wriggle', species: 'ferret', stage: 7, breed: 'stoat', wear: { face: 'glasses' }, zone: 'main', home: 6, out: 'w22', deco: { paint: 'w18', paper: 'star' }, placed: { bed: 'bunk', tub: 'clawfoot', lamp: 'moonlamp', table: 'books', wall: 'starwin' }, likes: ['rare'], line: 'writes books about breeds' },
  { id: 'fd', name: 'Pebbles', species: 'penguin', stage: 2, wear: {}, zone: 'hood', home: 4, out: 'w3', deco: { paint: 'w3', paper: 'fishp' }, placed: { bed: 'cushion', tub: 'spa', rug: 'cloudrug', toy: 'toyball', table: 'tank' }, likes: ['water'], line: 'collects shiny stones' },
  { id: 'fe', name: 'Biscuit the Baker', species: 'raccoon', stage: 4, wear: { head: 'chef' }, zone: 'main', home: 2, out: '', deco: { paint: 'w14', paper: 'checks' }, placed: { bed: 'bunk', tub: 'bucket', rug: 'round', table: 'tea', lamp: 'lantern' }, likes: ['coins'], line: 'smells of warm cookies' },
  { id: 'ff', name: 'Old Barnacle', species: 'turtle', stage: 7, breed: 'seaturtle', wear: { face: 'glasses', neck: 'scarf' }, zone: 'hood', home: 4, out: 'w11', deco: { paint: 'w21', paper: 'wave' }, placed: { bed: 'canopy', tub: 'clawfoot', lamp: 'lantern', wall: 'picture', table: 'tank' }, likes: ['water', 'rare'], line: 'has sailed every sea' },
  { id: 'fg', name: 'Nana Thistle', species: 'hedgehog', stage: 6, wear: { neck: 'pearls' }, zone: 'hood', home: 3, out: 'w4', deco: { paint: 'w4', paper: 'dots' }, placed: { bed: 'canopy', tub: 'clawfoot', rug: 'starrug', plant: 'daisy', wall: 'bunting', table: 'tea' }, likes: ['common'], line: 'knits for the whole street' },
  { id: 'fh', name: 'Captain Fig', species: 'otter', stage: 7, breed: 'giantotter', wear: { neck: 'bandana', face: 'eyepatch' }, zone: 'hood', home: 5, out: 'w17', deco: { floor: 'oak', paper: 'leaf' }, placed: { bed: 'bunk', tub: 'bucket', lamp: 'shroom', toy: 'slide' }, likes: ['water', 'wear'], line: 'never misses a treasure' },
  { id: 'fi', name: 'Miss Clementine', species: 'llama', stage: 7, breed: 'suri', wear: { head: 'flowers' }, zone: 'hood', home: 8, out: 'w13', deco: { paint: 'w13', paper: 'stripe', floor: 'marblef' }, placed: { bed: 'canopy', tub: 'spa', rug: 'cloudrug', lamp: 'moonlamp', plant: 'lemon', wall: 'starwin', table: 'books' }, likes: ['wear', 'rare'], line: 'runs the fashion club' },
];
export const TRADERS = FOLK.map(f => [f.name, f.species]);

// ---- jobs ------------------------------------------------------------------
export const JOBS = {
  pizza: { name: 'Pizza chef',   line: 'Spin the dough, top it by hand, then bake it.', base: 12, wear: { head: 'chef' }, stat: 'jobPizza' },
  cafe:  { name: 'Barista',      line: 'Pour the drink to the line and add the toppings.', base: 9, wear: { neck: 'bowtie' }, stat: 'jobCafe' },
  baker: { name: 'Cookie baker', line: 'Mix, cut, bake and decorate cookies. You keep some!', base: 0, wear: { head: 'chef' }, stat: 'jobBaker' },
  market: { name: 'Shelf sorter', line: 'Send everything on the moving belt to the right crate.', base: 0, wear: { neck: 'bandana' }, stat: 'jobMarket' },
  salon: { name: 'Pet groomer',  line: 'Scrub muddy customers in the styling studio, then blow them dry.', base: 11, wear: { neck: 'pearls' }, stat: 'jobSalon' },
  acc:   { name: 'Runway stylist', line: 'Memorize a look, then dress the model from memory.', base: 13, wear: { face: 'glasses' }, stat: 'jobAcc' },
  furn:  { name: 'House painter', line: 'Roll paint over the whole wall, but not over the edges.', base: 0, wear: { head: 'beret' }, stat: 'jobPaint' },
  school: { name: 'Egg keeper',  line: 'Keep every nest warm, but not too hot.', base: 0, wear: { face: 'glasses' }, stat: 'jobEggs' },
  weapon: { name: 'Weapon smith', line: 'Heat the metal, hammer it into shape and cool it in the water.', base: 12, wear: { neck: 'bandana' }, stat: 'jobSmith' },
  arena: { name: 'Snack thrower', line: 'The crowd is hungry! Throw everyone the snack they want.', base: 2, wear: { neck: 'bowtie' }, stat: 'jobSnack' },
};
export const RANKS = ['Trainee', 'Helper', 'Regular', 'Skilled', 'Senior', 'Expert', 'Star', 'Captain', 'Manager', 'Legend'];
export const DRINKS = {
  cocoa: { name: 'Cocoa', color: '#5a3322', fill: 0.8 }, latte: { name: 'Latte', color: '#b98a5c', fill: 0.62 }, berry: { name: 'Berry fizz', color: '#8f2f5c', fill: 0.72 }, matcha: { name: 'Matcha', color: '#7d9a4a', fill: 0.5 },
};
export const EXTRAS = { cream: 'Cream', choc: 'Chocolate', cherry: 'Cherry', mint: 'Mint' };

// ---- places, west to east along the bay -----------------------------------
export const PLACES = {
  school:  { name: 'School & Nursery', short: 'School',    ang: 153.6, color: '#c8574a', keeper: ['panda', { face: 'glasses', neck: 'bowtie' }], hello: '' },
  market:  { name: 'Supermarket',      short: 'Market',    ang: 23,  color: '#5c9c4c', keeper: ['bunny', { head: 'straw' }], hello: 'Fresh this morning, all of it.' },
  pizza:   { name: 'Pizza Shop',       short: 'Pizza',     ang: 51,  color: '#e0643a', keeper: ['raccoon', { head: 'chef', neck: 'bandana' }], hello: 'Pick your toppings, I do the rest!' },
  acc:     { name: 'Accessory Shop',   short: 'Accessories', ang: 206.4, color: '#8a63b8', keeper: ['cat', { head: 'tophat', neck: 'pearls' }], hello: '' },
  salon:   { name: 'Salon & Spa',      short: 'Spa', ang: 245.5, color: '#e0729a', keeper: ['llama', { head: 'flowers' }], hello: '' },
  cafe:    { name: 'Cafe',             short: 'Cafe',      ang: 75,   color: '#2f9690', keeper: ['redpanda', { neck: 'scarf' }], hello: '' },
  furn:    { name: 'House & Furniture', short: 'Furniture', ang: 111.7,  color: '#d98a2b', keeper: ['capybara', { neck: 'bandana' }], hello: '' },
  arena:   { name: 'Arena',            short: 'Arena',     ang: 330, color: '#b8402f', keeper: ['rhino', { neck: 'bandana' }], hello: 'Two pets, one ring. Who dares?' },
  weapon:  { name: 'Weapon Store',     short: 'Weapons',   ang: 295, color: '#5f7086', keeper: ['badger', { neck: 'bandana' }], hello: 'Everything here is soft at the ends. Mostly.' },
  hatchery: { name: 'Hatchery',        short: 'Hatchery',  inside: 'school', color: '#a98bff', keeper: ['turtle', { face: 'glasses' }], hello: 'Every egg is warm and waiting. Choose one.' },
  trade:   { name: 'Trading Post',     short: 'Trading',   at: [-40.6, -16.8], color: '#c98a3a', hello: 'Swap pets, outfits and coins. Fair trades only!' },
  vip:     { name: 'VIP Harbor',       short: 'VIP Harbor', at: [7.4, -110.5], color: '#d8a63a' },
  isle:    { name: 'VIP Island',       short: 'VIP Island', inside: 'vip', color: '#d8a63a' },
  home:    { name: 'Home',             short: 'Home',      hood: 1, color: '#4f86c6' },
};

// ---- the rooms you can walk into at the School & Nursery --------------------------
export const ROOMS = {
  hall:     { name: 'Entrance hall', color: '#c8574a', line: 'The front door, and doors to every room.' },
  hatchery: { name: 'Hatchery',      color: '#a98bff', line: 'Eggs of every kind, and the egg keeper job.' },
  learning: { name: 'Learning room', color: '#5c9c4c', line: 'Three classes that pay coins.' },
  tricks:   { name: 'Trick hall',    color: '#e0643a', line: 'Teach your pet tricks for a better aura.' },
  resting:  { name: 'Resting room',  color: '#7a86d8', line: 'Nap nests to refill Sleep.' },
  playroom: { name: 'Playroom',      color: '#e0729a', line: 'Pop bubbles together to fill Love.' },
  library:  { name: 'Library',       color: '#8a5a35', line: 'Story time, and the book of animals.' },
  lunch:    { name: 'Lunch room',    color: '#d98a2b', line: 'A hot school lunch.' },
};

// ---- the other walk-in buildings ------------------------------------------------------
export const BUILDS = {
  school: ROOMS,
  furn: {
    hall:  { name: 'Front hall',     color: '#d98a2b', line: 'The way in, and doors to every department.' },
    homes: { name: 'Homes gallery',  color: '#4f86c6', line: 'Models of every home you can move into.' },
    goods: { name: 'Furniture hall', color: '#8a5a35', line: 'Beds, baths, lamps, toys and more.' },
    paint: { name: 'Paint shop',     color: '#cf5f7a', line: 'Wall paint, wallpaper, floors, trim and outside colors.' },
  },
  cafe: {
    hall:    { name: 'Cafe',    color: '#2f9690', line: 'Order something nice, or work at the counter.' },
    kitchen: { name: 'Kitchen', color: '#d98a2b', line: 'Through the back door: bake your own cookies.' },
  },
  salon: {
    hall:    { name: 'Reception',     color: '#e0729a', line: 'The way in, and doors to every treatment.' },
    style:   { name: 'Styling studio', color: '#8a63b8', line: 'Fur, markings, hair and eyes. Work here as a groomer.' },
    bath:    { name: 'Bath house',    color: '#3f9ab8', line: 'Four different baths, and each one is its own game.' },
    perfume: { name: 'Perfume bar',   color: '#d98a2b', line: 'Mix a scent of your own. It floats around your pet.' },
  },
  acc: {
    hall:   { name: 'Boutique',     color: '#8a63b8', line: 'The rare stands. They change every 10 minutes.' },
    hats:   { name: 'Hat room',     color: '#c9584c', line: 'Everything for the head.' },
    charms: { name: 'Charm room',   color: '#d98a2b', line: 'Glasses, necklaces, shoes and tail pieces.' },
    wardrobe: { name: 'Wardrobe',   color: '#5c9c4c', line: 'Clothes, capes, packs and wings.' },
    studio: { name: 'Style studio', color: '#cf5f9a', line: 'Dye your accessories and save whole outfits.' },
    runway: { name: 'Runway',       color: '#4f86c6', line: 'Show off a look, or work as a stylist.' },
  },
  market: {
    hall:    { name: 'Checkouts',    color: '#5c9c4c', line: 'Pay here, try a free cracker, and see what your pet is craving.' },
    produce: { name: 'Fruit & veg',  color: '#7fae3c', line: 'Crates of fruit and veggies, fresh this morning.' },
    fresh:   { name: 'Cold counter', color: '#3f8fb0', line: 'Fish, meat, eggs, milk and cheese, and a jar of bugs.' },
    pantry:  { name: 'Aisles',       color: '#c98a3a', line: 'Long shelves of crunchy things, sweets and ready meals.' },
    care:    { name: 'Bath & care',  color: '#b77ac4', line: 'Soap and bubble bombs for bath time.' },
    store:   { name: 'Storeroom',    color: '#8a6a48', line: 'Where the deliveries come in. Work here sorting them.' },
  },
  pizza: {
    hall:    { name: 'Dining room',    color: '#e0643a', line: 'Order at the counter, take a box home, or work a shift.' },
    kitchen: { name: 'Kitchen',        color: '#d98a2b', line: 'The big oven. Build your own pizza here.' },
    pantry:  { name: 'Topping pantry', color: '#6f9a4a', line: 'Every topping, and a clue to your pet’s favorite.' },
  },
  arena: {
    hall: { name: 'Lobby',       color: '#b8402f', line: 'Pick who you want to battle.' },
    ring: { name: 'Battle ring', color: '#d09a2a', line: 'The sand, the crowd and the bell.' },
    powers: { name: 'Power Room', color: '#9a6ae8', line: 'Train with Master Hoot, and learn powers for the ring.' },
  },
  isle: {
    hall:    { name: 'Royal Gardens',    color: '#d8a63a', line: 'The fountain, the lawns and the Diamond Pool.' },
    dine:    { name: 'Golden Table',     color: '#e0864a', line: 'Ten dishes you can eat nowhere else.' },
    style:   { name: 'Diamond Boutique', color: '#8fc4f0', line: 'Crowns, wings and robes made of gold and gems.' },
    gallery: { name: 'Skin Gallery',     color: '#c07ae8', line: 'The VIP skin draw, and the royal treatment.' },
    home:    { name: 'Palace Furniture', color: '#b8c26a', line: 'A golden bed, a marble pool and more for your home.' },
    palace:  { name: 'Throne Hall',      color: '#d0485c', line: 'The throne, the royal feast and the Royal Egg.' },
  },
  weapon: {
    hall:   { name: 'Weapon hall', color: '#5f7086', line: 'Swords, bows, staffs and one really good stick.' },
    shield: { name: 'Shield room', color: '#4f86c6', line: 'Shields, fresh from the forge.' },
  },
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
  { t: 'Teach a trick in the School trick hall', s: 'lessons', n: 1, r: 25 },
  { t: 'Evolve your pet to Child',           s: 'stage',   n: 2, r: 50 },
  { t: 'Work a shift at any job', s: 'jobs', n: 1, r: 40 },
  { t: 'Bake a pizza with toppings',        s: 'pizzas',  n: 1, r: 20 },
  { t: 'Order something at the Cafe',       s: 'cafes',   n: 1, r: 20 },
  { t: 'Bake cookies in the Cafe kitchen',  s: 'bakes',   n: 1, r: 40 },
  { t: 'Buy a better home at House & Furniture', s: 'home', n: 1, r: 60 },
  { t: 'Evolve your pet to Pre-teen',       s: 'stage',   n: 3, r: 80 },
  { t: 'Hatch an egg in the School hatchery', s: 'hatches', n: 1, r: 80 },
  { t: 'Get a new look at the Salon & Spa', s: 'salons',  n: 1, r: 30 },
  { t: 'Paint or paper a wall at the Paint shop', s: 'decos', n: 1, r: 40 },
  { t: 'Own 3 pieces of furniture',         s: 'furn',    n: 3, r: 40 },
  { t: 'Reach skill level 3 at School',     s: 'skill',   n: 3, r: 50 },
  { t: 'Work 5 shifts at any job',          s: 'jobs',    n: 5, r: 100 },
  { t: 'Buy something at the Weapon Store', s: 'arms',    n: 1, r: 60 },
  { t: 'Win a battle in the Arena',         s: 'wins',    n: 1, r: 100 },
  { t: 'Evolve a pet to Teenager',          s: 'stage',   n: 4, r: 150 },
  { t: 'Collect 5 kinds of animal',         s: 'kinds',   n: 5, r: 200 },
  { t: 'Evolve a pet to Adult',             s: 'stage',   n: 5, r: 300 },
  { t: 'Own the Cottage or better',         s: 'home',    n: 3, r: 250 },
  { t: 'Evolve a pet to Senior',            s: 'stage',   n: 6, r: 500 },
  { t: 'Evolve a pet to Evo',               s: 'stage',   n: 7, r: 1000 },
  { t: 'Open a mystery skin on an Evo',     s: 'mystery', n: 1, r: 200 },
  { t: 'Use an Evo power',                  s: 'powers',  n: 1, r: 200 },
  { t: 'Collect 12 kinds of animal',        s: 'kinds',   n: 12, r: 600 },
  { t: 'Own the Castle or better',          s: 'home',    n: 8, r: 1000 },
  { t: 'Raise 3 Evo pets',                  s: 'evos',    n: 3, r: 2000 },
  { t: 'Own the Sky palace',                s: 'home',    n: 9, r: 2500 },
  { t: 'Take 3 pets out together',          s: 'team',    n: 3, r: 300 },
  { t: 'Make a trade at the Trading Post',  s: 'trades',  n: 1, r: 200 },
  { t: 'Collect 25 accessories',             s: 'wears',   n: 25, r: 800 },
  { t: 'Find 5 mystery Evo breeds',         s: 'breeds',  n: 5, r: 3000 },
  { t: 'Collect 25 kinds of animal',        s: 'kinds',   n: 25, r: 2000 },
  { t: 'Collect every animal',              s: 'kinds',   n: Object.keys(SPECIES).length, r: 8000 },
];

// ---- safe nicknames and stickers (no typing, so nothing personal is shared) --
export const NAME_A = ['Sunny', 'Misty', 'Jolly', 'Velvet', 'Pebble', 'Cloudy', 'Minty', 'Rusty', 'Golden', 'Snowy', 'Breezy', 'Cosy', 'Dotty', 'Fuzzy', 'Lucky', 'Maple', 'Starry', 'Toasty', 'Wavy', 'Zippy'];
export const NAME_B = ['Otter', 'Robin', 'Badger', 'Finch', 'Hedgehog', 'Seal', 'Wren', 'Mole', 'Puffin', 'Squirrel', 'Heron', 'Beaver', 'Newt', 'Sparrow', 'Koala', 'Lemur', 'Magpie', 'Turtle', 'Walrus', 'Yak'];
export const STICKERS = ['Yay!', 'So cute!', 'Thank you!', 'Good luck!', 'Nice outfit!', 'High five!'];
export const GIFT_AMOUNTS = [10, 25, 50, 100];
export const PET_NAMES = ['Biscuit', 'Clover', 'Pip', 'Mochi', 'Waffles', 'Juniper', 'Button', 'Nimbus', 'Peaches', 'Tofu', 'Marble', 'Ziggy', 'Comet', 'Nova', 'Echo', 'Blaze', 'Pixel', 'Storm', 'Luna', 'Rocket', 'Shadow', 'Aspen', 'Cosmo', 'Ember', 'Frost', 'Jinx', 'Koda', 'Onyx', 'Quest', 'Rune', 'Sage', 'Titan', 'Vega', 'Zephyr'];

// ---- Christmas deals ------------------------------------------------------------------------
// what each shop has for the holidays, and the rooms that say so. The old price is kept in `was` to show it crossed out
export const DEALS = XMAS ? {
  school: ['Every egg costs 20% less until January 6.', 'hall', 'hatchery'],
  market: ['Winter foods: candy canes, roast chestnuts, mince pies, clementines and hot soup.', 'hall', 'produce', 'pantry'],
  pizza: ['Pizzas start at half price. New to take home: Christmas star bread.', 'hall', 'kitchen', 'pantry'],
  acc: ['New for winter: parkas, snow boots, trapper hats, earmuffs and more. Look for the snowflake.', 'hall', 'hats', 'charms', 'wardrobe'],
  salon: ['Baths, styling and perfume cost 25% less until January 6.', 'hall', 'style', 'bath', 'perfume'],
  cafe: ['On the winter menu: peppermint cocoa and chocolate log cake.', 'hall'],
  furn: ['Christmas trees, wreaths, sleds and more. Look for the snowflake.', 'hall', 'goods'],
} : {};
if (XMAS) {
  const off = (o, k) => { o.was = o.price; o.price = Math.round(o.price * k); };
  Object.values(EGGS).forEach(e => off(e, 0.8)); Object.values(BATHS).forEach(b => off(b, 0.75)); off(SCENT, 0.75); PIZZA.was = PIZZA.price; PIZZA.price = 6;
  for (const k in SALON_PRICE) SALON_PRICE[k] = Math.round(SALON_PRICE[k] * 0.75);
}
