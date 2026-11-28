// Everything you can buy, wear, eat, hatch or become in EvoPets:World.

// The seven levels every pet grows through. Each animal has its own name for the first six; the last is always Evo.
export const LEVELS = ['Baby', 'Child', 'Pre-teen', 'Teenager', 'Adult', 'Senior', 'Evo'];
export const STAGES = [
  { xp: 0, coins: 0 },
  { xp: 35,  coins: 50,   line: 'A soft glow wakes up around your pet' },
  { xp: 90,  coins: 130,  line: 'Glowing marks spread across the coat' },
  { xp: 180, coins: 320,  line: 'A first special feature appears' },
  { xp: 300, coins: 650,  line: 'Fully grown, with a strong aura' },
  { xp: 460, coins: 1200, line: 'A grand elder with a blazing aura' },
  { xp: 700, coins: 2400, line: 'Huge, wrapped in white light, with a power' },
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
  heal:     { cool: 110, verb: 'Refill needs' },
  sky:      { cool: 45, verb: 'Change the sky' },
  calm:     { cool: 120, verb: 'Stop needs from dropping for a while' },
};
const sp = (name, rarity, colors, names, evo, blurb, o = {}) => ({ name, rarity, fur: colors[0], belly: colors[1], accent: colors[2], eyes: colors[3], names, evo: { name: evo[0], el: evo[1], aura: evo[2], mark: evo[3], power: { kind: evo[4], name: evo[5], line: evo[6] }, look: { fur: evo[7][0], belly: evo[7][1], accent: evo[7][2], eyes: evo[7][3] }, kit: evo[8] }, blurb, ...o });
// kit: what is added at level 4, 5, 6 and 7 (see evo.js)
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
    ['Terrashell', 'crystal', '#5fe0b8', 'cracks', 'calm', 'Shell Shield', 'Puts up a shield so needs stop dropping', ['#3fae8f', '#eafff0', '#1a5a4a', '#3affb0'], [['shell:moss'], ['shell:gem', 'orbit:rock'], ['shell:gem', 'cuffs'], ['shell:crystal', 'horns:spike', 'orbit:shard']]], 'Slow, steady and never worried.'),
  fox: sp('Fox', 'rare', ['#e2793c', '#fff4e6', '#4a3138', '#2e2433'], ['Cub', 'Snoop', 'Trickster', 'Dusktail', 'Emberfox', 'Elder Fox'],
    ['Pyrevulp', 'fire', '#ff6a2a', 'flame', 'treasure', 'Foxfire Hunt', 'Foxfire lights lead straight to buried treasure', ['#d92a1a', '#fff4e6', '#2a0f1a', '#ff8a2a'], [['tail:flame'], ['tail:flame', 'cuffs', 'orbit:flame'], ['brow', 'halo:ring', 'orbit:flame'], ['tail:flame', 'spine:flame', 'orbit:flame']]], 'Clever and quick with a huge fluffy tail.'),
  otter: sp('Otter', 'rare', ['#6f4f38', '#d8bf9c', '#4a3426', '#1c120d'], ['Pup', 'Paddler', 'Slider', 'Diver', 'River Rider', 'Elder Otter'],
    ['Tidalord', 'water', '#3fb0ff', 'waves', 'dash', 'Wave Rider', 'Surfs a rushing wave through town', ['#1f7ac8', '#dff6ff', '#0f3a7a', '#3fc0ff'], [['orbit:drop'], ['brow', 'cuffs'], ['ribbons:3', 'orbit:drop', 'halo:ring'], ['fins', 'ribbons:4', 'orbit:drop']]], 'Holds paws while it naps.'),
  redpanda: sp('Red Panda', 'rare', ['#b5522a', '#2f2220', '#f6e6d2', '#1d1412'], ['Cub', 'Fluffball', 'Balancer', 'Ringtail', 'Firefluff', 'Elder Red Panda'],
    ['Cindertail', 'fire', '#ff8a3a', 'flame', 'dash', 'Cinder Spin', 'Spins down the street in a ring of fire', ['#ff7a1a', '#3a0f0a', '#fff0c0', '#ffa03a'], [['cuffs'], ['tail:flame', 'orbit:flame'], ['halo:ring', 'brow'], ['halo:sun', 'tail:flame', 'spine:flame', 'orbit:flame']]], 'Fiery fluff with a striped tail.'),
  koala: sp('Koala', 'rare', ['#9a9aa0', '#f2efe9', '#77777e', '#2a1c16'], ['Joey', 'Cuddler', 'Climber', 'Dozer', 'Gum Guardian', 'Elder Koala'],
    ['Dreamoala', 'dream', '#ff9fe0', 'moons', 'heal', 'Dream Mist', 'A sleepy mist that refills Sleep and Love', ['#b48ae0', '#fff0ff', '#6a3ab0', '#ff8ae0'], [['orbit:star'], ['brow:moon', 'orbit:star'], ['halo:ring', 'ribbons:2'], ['wings:feather', 'halo:ring', 'orbit:star']]], 'Sleeps all day, hugs all night.'),
  capybara: sp('Capybara', 'rare', ['#a87c4f', '#d4b48a', '#6d4c30', '#1d130d'], ['Pup', 'Splasher', 'Wader', 'Chiller', 'River Boss', 'Elder Capybara'],
    ['Zenbara', 'water', '#7fe0c8', 'waves', 'calm', 'Hot Spring', 'So peaceful that needs stop dropping', ['#c89a5f', '#fff4dc', '#2f7a6a', '#4affd0'], [['orbit:drop'], ['lotus', 'orbit:drop'], ['halo:ring', 'cuffs', 'lotus'], ['halo:rune', 'lotus', 'ribbons:3']]], 'The calmest friend in the whole world.'),
  penguin: sp('Penguin', 'rare', ['#2b313d', '#fbf7ee', '#f0a637', '#1a1410'], ['Chick', 'Waddler', 'Slider', 'Diver', 'Ice Guard', 'Elder Penguin'],
    ['Glacimperor', 'ice', '#8fe4ff', 'veins', 'dash', 'Ice Slide', 'Slides on a path of instant ice', ['#1f3f8f', '#f4fcff', '#6fe0ff', '#4ac0ff'], [['brow'], ['horns:crest', 'orbit:snow'], ['cuffs', 'horns:crest', 'halo:ring'], ['horns:crest', 'ribbons:2', 'spine:crystal', 'orbit:snow']]], 'Waddles on land, rockets on ice.'),
  deer: sp('Deer', 'rare', ['#b07a4a', '#f3e2c8', '#5a3c28', '#1d130f'], ['Fawn', 'Skipper', 'Spotling', 'Swiftfoot', 'Staghorn', 'Elder Deer'],
    ['Sylvanstag', 'leaf', '#8fe05f', 'veins', 'heal', 'Everbloom', 'Flowers bloom and refill Food and Love', ['#5f8a3f', '#f4f8d8', '#2f4f1f', '#8fff5a'], [['orbit:leaf'], ['cuffs', 'orbit:petal'], ['halo:ring', 'orbit:petal', 'mane:1.5'], ['horns:antlerBig', 'ribbons:3', 'orbit:petal', 'mane:2.2']]], 'Light on its feet and shy at first.'),
  llama: sp('Llama', 'rare', ['#e8dcc8', '#ffffff', '#8a6a4a', '#1d130f'], ['Cria', 'Fluffneck', 'Trekker', 'Sass', 'Highlander', 'Elder Llama'],
    ['Prismallama', 'rainbow', '#ff8ad8', 'runes', 'leap', 'Prism Leap', 'Jumps a rainbow from place to place', ['#f4b8ec', '#ffffff', '#8a3ae0', '#d04aff'], [['brow'], ['horns:uni', 'orbit:orb'], ['cuffs', 'horns:uni', 'ribbons:3'], ['horns:uni', 'ribbons:5', 'halo:ring', 'orbit:orb']]], 'Fluffy, fancy and full of attitude.'),
  pony: sp('Pony', 'rare', ['#9a6a42', '#f6ecdc', '#3a2619', '#1c120c'], ['Foal', 'Trotter', 'Yearling', 'Galloper', 'Steed', 'Elder Steed'],
    ['Celestallion', 'star', '#7fa0ff', 'stars', 'fly', 'Star Gallop', 'Gallops up into the sky on wings of light', ['#2a2f6f', '#c8d4ff', '#9a7aff', '#8a9aff'], [['brow'], ['horns:uni', 'cuffs'], ['horns:uni', 'galaxy', 'orbit:star'], ['horns:uni', 'wings:feather', 'orbit:star', 'galaxy']]], 'Swift hooves and a flowing mane.'),
  panda: sp('Panda', 'epic', ['#fbf8f2', '#ffffff', '#3b3742', '#211d28'], ['Bean', 'Roller', 'Climber', 'Chomper', 'Bamboo Keeper', 'Elder Panda'],
    ['Bamboozar', 'leaf', '#5fe0a0', 'swirls', 'calm', 'Zen Garden', 'Grows a peaceful garden where needs stop dropping', ['#f4fff6', '#ffffff', '#0f5a3a', '#2fe08a'], [['brow', 'orbit:leaf'], ['spine:crystal', 'orbit:leaf'], ['cuffs', 'halo:ring'], ['halo:rune', 'spine:crystal', 'ribbons:2', 'orbit:leaf']]], 'Sleepy, round and impossible not to hug.'),
  wolf: sp('Wolf', 'epic', ['#8a8c94', '#eeece6', '#3c3f48', '#b0781c'], ['Pup', 'Yapper', 'Tracker', 'Howler', 'Pack Leader', 'Elder Wolf'],
    ['Frostfang', 'ice', '#7fd6ff', 'veins', 'sky', 'Moon Howl', 'Howls until night falls and the moon answers', ['#6f9ad8', '#ffffff', '#1f3a7a', '#5fc8ff'], [['mane:1.3'], ['spine:crystal', 'mane:1.5'], ['orbit:snow', 'cuffs', 'brow', 'mane:1.7'], ['horns:spike', 'spine:crystal', 'orbit:snow', 'mane:2.4']]], 'Wild heart, loyal friend.', { sky: 'night' }),
  camel: sp('Camel', 'epic', ['#c99a62', '#e6c796', '#8a5f36', '#2a1a10'], ['Calf', 'Sandling', 'Dune Walker', 'Caravaner', 'Desert Runner', 'Elder Camel'],
    ['Mirajah', 'sand', '#ffd36a', 'runes', 'heal', 'Oasis', 'Calls up an oasis that refills every need a little', ['#e0a83a', '#fff2cc', '#1f5a8a', '#ffc83a'], [['brow'], ['orbit:shard', 'cuffs'], ['halo:sun', 'ribbons:2'], ['halo:sun', 'spine:crystal', 'ribbons:3', 'orbit:shard']]], 'Can walk for days and never complain (much).'),
  polarbear: sp('Polar Bear', 'epic', ['#f4efe4', '#ffffff', '#cfc6b4', '#17110d'], ['Cub', 'Snowpaw', 'Ice Plodder', 'Floe Rider', 'Frostback', 'Elder Bear'],
    ['Borealith', 'aurora', '#6affc0', 'stars', 'sky', 'Northern Lights', 'Paints the sky with dancing lights', ['#bfeee0', '#ffffff', '#2f9a88', '#4affc0'], [['orbit:snow'], ['spine:crystal'], ['halo:ring', 'cuffs', 'orbit:snow'], ['horns:crest', 'spine:crystal', 'galaxy', 'orbit:snow']]], 'A giant snowball of a friend.', { sky: 'aurora' }),
  elephant: sp('Elephant', 'epic', ['#8c8a88', '#b8a8a0', '#5f5c5a', '#2a1c12'], ['Calf', 'Trumpeter', 'Sprinkler', 'Stomper', 'Tusker', 'Great Elder'],
    ['Monsoonara', 'water', '#5fb4ff', 'waves', 'sky', 'Monsoon', 'Trumpets up a rainstorm and washes your pet clean', ['#4a7ab0', '#cfe4f4', '#1f3f6f', '#5fb4ff'], [['tusks'], ['tusks', 'brow'], ['tusks', 'halo:ring', 'orbit:drop'], ['tusks', 'halo:rune', 'ribbons:3', 'horns:crest', 'orbit:drop']]], 'Never forgets a friend.', { sky: 'rain' }),
  lion: sp('Lion', 'legendary', ['#d8a25a', '#f6e6c8', '#7a4420', '#a8701a'], ['Cub', 'Pouncer', 'Rumbler', 'Prowler', 'Pride Keeper', 'Elder Lion'],
    ['Regalion', 'sun', '#ffb52e', 'flame', 'nova', 'Royal Roar', 'A roar that shakes coins out of the whole town', ['#f4e2c0', '#ffffff', '#ff7a1a', '#ffa01a'], [['brow'], ['cuffs'], ['horns:crest', 'orbit:flame', 'mane:1.4'], ['horns:crest', 'halo:sun', 'mane:2.0', 'tail:flame']]], 'Born to rule the town square.'),
  tiger: sp('Tiger', 'legendary', ['#d97f2e', '#fff6e8', '#1f1815', '#b0781c'], ['Cub', 'Stalker', 'Striper', 'Jungle Runner', 'Nightclaw', 'Elder Tiger'],
    ['Stormstripe', 'storm', '#6fc8ff', 'bolts', 'blink', 'Lightning Step', 'Strikes ahead like a bolt of lightning', ['#cfe0ff', '#ffffff', '#1f2f8f', '#4ac0ff'], [['brow'], ['cuffs', 'orbit:shard'], ['spine:crystal', 'halo:ring'], ['tusks', 'spine:crystal', 'wings:energy', 'orbit:shard']]], 'Silent paws, thunderous spirit.'),
  dragon: sp('Dragonling', 'legendary', ['#6fb98f', '#f7edc5', '#3f7f73', '#54307a'], ['Hatchling', 'Sparkling', 'Wyrmling', 'Drake', 'Dragon', 'Elder Wyrm'],
    ['Tempestrix', 'storm', '#7fb8ff', 'veins', 'fly', 'Sky Rider', 'Takes to the sky on thunder wings', ['#3a4a9a', '#c8d8ff', '#1a1f6a', '#8a9aff'], [['brow'], ['spine:crystal', 'cuffs'], ['horns:crest', 'orbit:shard'], ['horns:spike', 'spine:crystal', 'bigwings', 'tail:bolt']]], 'Small wings, small roar, enormous heart.'),
};
// Eggs in the hatchery: better eggs cost more, and hold rarer animals and more Radiant ones.
export const EGGS = {
  doorstep: { name: 'Doorstep Egg', price: 100,  radiant: 1,  look: ['#f2e6d2', '#c99a6a', 'speckle'], odds: { dog: 34, cat: 34, bunny: 32 } },
  meadow:   { name: 'Meadow Egg',   price: 150,  radiant: 1,  look: ['#dfe8b8', '#7fa04a', 'speckle'], odds: { hamster: 28, lamb: 28, piglet: 26, bunny: 18 } },
  barn:     { name: 'Barnyard Egg', price: 240,  radiant: 1,  look: ['#e8c08a', '#8c3f2a', 'patch'], odds: { goat: 32, calf: 32, piglet: 18, lamb: 12, pony: 6 } },
  burrow:   { name: 'Burrow Egg',   price: 340,  radiant: 2,  look: ['#b89468', '#5a3f2a', 'swirl'], odds: { ferret: 32, hedgehog: 28, skunk: 24, hamster: 16 } },
  woodland: { name: 'Woodland Egg', price: 500,  radiant: 2,  look: ['#6f7d3f', '#3a2a1a', 'bark'], odds: { squirrel: 32, raccoon: 30, fox: 18, hedgehog: 12, deer: 8 } },
  river:    { name: 'River Egg',    price: 700,  radiant: 2,  look: ['#7fb8c4', '#2a5f7a', 'wave'], odds: { turtle: 34, otter: 30, capybara: 30, penguin: 6 } },
  highland: { name: 'Highland Egg', price: 950,  radiant: 3,  look: ['#c4b0d0', '#6a5a8a', 'crack'], odds: { llama: 38, pony: 34, goat: 14, deer: 14 } },
  canopy:   { name: 'Canopy Egg',   price: 1300, radiant: 3,  look: ['#9fd08a', '#2f6a3a', 'leaf'], odds: { koala: 36, redpanda: 36, squirrel: 8, panda: 20 } },
  frost:    { name: 'Frost Egg',    price: 1700, radiant: 3,  look: ['#dff4ff', '#6fb4e0', 'crystal'], odds: { penguin: 44, wolf: 32, polarbear: 24 } },
  sand:     { name: 'Sandstone Egg', price: 2200, radiant: 4, look: ['#e8c47a', '#a86a2a', 'rune'], odds: { camel: 54, turtle: 12, llama: 22, lion: 12 } },
  savanna:  { name: 'Savanna Egg',  price: 3200, radiant: 5,  look: ['#e0a03a', '#7a3a12', 'stripe'], odds: { elephant: 46, lion: 32, camel: 22 } },
  jungle:   { name: 'Jungle Egg',   price: 4200, radiant: 6,  look: ['#2f6a4a', '#d9872a', 'stripe'], odds: { tiger: 38, panda: 30, elephant: 20, redpanda: 12 } },
  dragon:   { name: 'Dragon Egg',   price: 6500, radiant: 10, look: ['#5a1f2a', '#ff7a2a', 'scale'], odds: { dragon: 62, tiger: 14, lion: 14, wolf: 10 } },
  cosmic:   { name: 'Cosmic Egg',   price: 10000, radiant: 35, look: ['#1a1440', '#a98bff', 'galaxy'], odds: { dragon: 20, tiger: 18, lion: 18, wolf: 11, camel: 11, polarbear: 11, elephant: 11 } },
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
// Better homes are sold in Needs > Shelter. room = how many pets can live there; warm = how fast Shelter fills.
export const HOMES = [
  { id: 'box',       name: 'Cardboard box',  price: 0,     cozy: 0,  room: 3,  warm: 1,   line: 'A humble start' },
  { id: 'tent',      name: 'Canvas tent',    price: 120,   cozy: 4,  room: 4,  warm: 1.2, line: 'Camping under the stars' },
  { id: 'hut',       name: 'Log cabin',      price: 320,   cozy: 9,  room: 6,  warm: 1.5, line: 'Dry and snug' },
  { id: 'cottage',   name: 'Cottage',        price: 800,   cozy: 18, room: 8,  warm: 1.8, line: 'Real walls, real warm' },
  { id: 'houseboat', name: 'Houseboat',      price: 1500,  cozy: 26, room: 10, warm: 2.1, line: 'Rocks you gently to sleep' },
  { id: 'treehouse', name: 'Treehouse',      price: 2400,  cozy: 36, room: 13, warm: 2.4, line: 'Up among the leaves' },
  { id: 'lighthouse', name: 'Lighthouse',    price: 3600,  cozy: 48, room: 16, warm: 2.8, line: 'The best view on the island' },
  { id: 'villa',     name: 'Glass villa',    price: 5500,  cozy: 64, room: 22, warm: 3.2, line: 'Sleek, sunny and very cool' },
  { id: 'castle',    name: 'Castle',         price: 8500,  cozy: 85, room: 32, warm: 3.8, line: 'Fit for a legend' },
  { id: 'sky',       name: 'Sky palace',     price: 14000, cozy: 120, room: 60, warm: 5,  line: 'A palace floating on crystal' },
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

// ---- jobs ------------------------------------------------------------------
export const JOBS = {
  pizza: { name: 'Pizza chef',   line: 'Top the pizza, then bake it just right.', base: 9, wear: { head: 'chef' }, stat: 'jobPizza' },
  cafe:  { name: 'Barista',      line: 'Pour the drink to the line and add the toppings.', base: 9, wear: { neck: 'bowtie' }, stat: 'jobCafe' },
  market: { name: 'Grocer',      line: 'Fill every shopping bag from the list.', base: 8, wear: { neck: 'bandana' }, stat: 'jobMarket' },
  salon: { name: 'Pet groomer',  line: 'Scrub muddy customers, then blow them dry.', base: 11, wear: { neck: 'pearls' }, stat: 'jobSalon' },
  acc:   { name: 'Stylist',      line: 'Match the outfit in the picture.', base: 8, wear: { face: 'glasses' }, stat: 'jobAcc' },
  school: { name: 'Egg keeper',  line: 'Keep every nest warm, but not too hot.', base: 0, wear: { face: 'glasses' }, stat: 'jobEggs' },
};
export const RANKS = ['Trainee', 'Helper', 'Regular', 'Skilled', 'Senior', 'Expert', 'Star', 'Captain', 'Manager', 'Legend'];
export const DRINKS = {
  cocoa: { name: 'Cocoa', color: '#5a3322', fill: 0.8 }, latte: { name: 'Latte', color: '#b98a5c', fill: 0.62 }, berry: { name: 'Berry fizz', color: '#8f2f5c', fill: 0.72 }, matcha: { name: 'Matcha', color: '#7d9a4a', fill: 0.5 },
};
export const EXTRAS = { cream: 'Cream', choc: 'Chocolate', cherry: 'Cherry', mint: 'Mint' };

// ---- places, west to east along the bay -----------------------------------
export const PLACES = {
  school:  { name: 'School & Nursery', short: 'School',    ang: -108, color: '#c8574a', keeper: ['panda', { face: 'glasses', neck: 'bowtie' }], hello: 'Class is in! And the hatchery is open.' },
  market:  { name: 'Supermarket',      short: 'Market',    ang: -76,  color: '#5c9c4c', keeper: ['bunny', { head: 'straw' }], hello: 'Fresh this morning, all of it.' },
  pizza:   { name: 'Pizza Shop',       short: 'Pizza',     ang: -45,  color: '#e0643a', keeper: ['raccoon', { head: 'chef', neck: 'bandana' }], hello: 'Pick your toppings, I do the rest!' },
  acc:     { name: 'Accessory Shop',   short: 'Accessories', ang: -15, color: '#8a63b8', keeper: ['cat', { head: 'tophat', neck: 'pearls' }], hello: 'Try anything on. Looking is free.' },
  salon:   { name: 'Salon',            short: 'Salon',     ang: 15,   color: '#e0729a', keeper: ['llama', { head: 'flowers' }], hello: 'New colour? New look? Sit, sit!' },
  cafe:    { name: 'Cafe',             short: 'Cafe',      ang: 45,   color: '#2f9690', keeper: ['redpanda', { neck: 'scarf' }], hello: 'Something warm or something zoomy?' },
  furn:    { name: 'House & Furniture', short: 'Furniture', ang: 76,  color: '#d98a2b', keeper: ['capybara', { neck: 'bandana' }], hello: 'Homes up front, comfy things behind.' },
  hatchery: { name: 'Hatchery',        short: 'Hatchery',  inside: 'school', color: '#a98bff', keeper: ['turtle', { face: 'glasses' }], hello: 'Every egg is warm and waiting. Choose one.' },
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
  { t: 'Evolve your pet to Child',           s: 'stage',   n: 2, r: 50 },
  { t: 'Work a shift at the Pizza Shop or Cafe', s: 'jobs', n: 1, r: 40 },
  { t: 'Bake a pizza with toppings',        s: 'pizzas',  n: 1, r: 20 },
  { t: 'Order something at the Cafe',       s: 'cafes',   n: 1, r: 20 },
  { t: 'Buy a better home in Needs, Shelter', s: 'home',  n: 1, r: 60 },
  { t: 'Evolve your pet to Pre-teen',       s: 'stage',   n: 3, r: 80 },
  { t: 'Hatch an egg in the School hatchery', s: 'hatches', n: 1, r: 80 },
  { t: 'Get a new look at the Salon',       s: 'salons',  n: 1, r: 30 },
  { t: 'Own 3 pieces of furniture',         s: 'furn',    n: 3, r: 40 },
  { t: 'Reach skill level 3 at School',     s: 'skill',   n: 3, r: 50 },
  { t: 'Work 5 shifts at any job',          s: 'jobs',    n: 5, r: 100 },
  { t: 'Evolve a pet to Teenager',          s: 'stage',   n: 4, r: 150 },
  { t: 'Collect 5 kinds of animal',         s: 'kinds',   n: 5, r: 200 },
  { t: 'Evolve a pet to Adult',             s: 'stage',   n: 5, r: 300 },
  { t: 'Own the Cottage or better',         s: 'home',    n: 3, r: 250 },
  { t: 'Evolve a pet to Senior',            s: 'stage',   n: 6, r: 500 },
  { t: 'Evolve a pet to Evo',               s: 'stage',   n: 7, r: 1000 },
  { t: 'Use an Evo power',                  s: 'powers',  n: 1, r: 200 },
  { t: 'Collect 12 kinds of animal',        s: 'kinds',   n: 12, r: 600 },
  { t: 'Own the Castle or better',          s: 'home',    n: 8, r: 1000 },
  { t: 'Raise 3 Evo pets',                  s: 'evos',    n: 3, r: 2000 },
  { t: 'Own the Sky palace',                s: 'home',    n: 9, r: 2500 },
  { t: 'Collect every animal',              s: 'kinds',   n: 31, r: 5000 },
];

// ---- safe nicknames and stickers (no typing, so nothing personal is shared) --
export const NAME_A = ['Sunny', 'Misty', 'Jolly', 'Velvet', 'Pebble', 'Cloudy', 'Minty', 'Rusty', 'Golden', 'Snowy', 'Breezy', 'Cosy', 'Dotty', 'Fuzzy', 'Lucky', 'Maple', 'Starry', 'Toasty', 'Wavy', 'Zippy'];
export const NAME_B = ['Otter', 'Robin', 'Badger', 'Finch', 'Hedgehog', 'Seal', 'Wren', 'Mole', 'Puffin', 'Squirrel', 'Heron', 'Beaver', 'Newt', 'Sparrow', 'Koala', 'Lemur', 'Magpie', 'Turtle', 'Walrus', 'Yak'];
export const STICKERS = ['Yay!', 'So cute!', 'Thank you!', 'Good luck!', 'Nice outfit!', 'High five!'];
export const GIFT_AMOUNTS = [10, 25, 50, 100];
export const PET_NAMES = ['Biscuit', 'Clover', 'Pip', 'Mochi', 'Waffles', 'Juniper', 'Button', 'Nimbus', 'Peaches', 'Tofu', 'Marble', 'Ziggy', 'Comet', 'Nova', 'Echo', 'Blaze', 'Pixel', 'Storm', 'Luna', 'Rocket', 'Shadow', 'Aspen', 'Cosmo', 'Ember', 'Frost', 'Jinx', 'Koda', 'Onyx', 'Quest', 'Rune', 'Sage', 'Titan', 'Vega', 'Zephyr'];
