// The mystery breeds. When a pet becomes Evo it turns into one of these, picked by luck, so it differs from player to player.
// id: [name, body changes (see anatomy.js), [fur, belly, accent, eyes], coat pattern]
// Ids are lowercase letters only (2 to 12), because they travel with a pet's look to other players.
export const E = (t, Le, W, x, y, z, tilt, o) => ({ t, L: Le, W, at: [x, y, z], tilt, ...o });
export const TL = (Le, r, tip, up, curl, fur, o) => ({ L: Le, r, tip, up, curl, fur, ...o });
const prick = (L = 0.22, W = 0.13, tilt = 0.32) => E('point', L, W, 0.53, 0.68, -0.08, tilt), hang = (L = 0.24, W = 0.12) => E('leaf', L, W, 0.8, 0.5, -0.12, 2.45), lop = (L = 0.4, W = 0.1) => E('long', L, W, 0.62, 0.72, -0.08, 2.5), rnd = (L = 0.11, W = 0.12, x = 0.72, y = 0.64) => E('round', L, W, x, y, -0.16, 0.75);
const B = '#2e2018', DK = '#1c1512';

export const BREEDS = {
  dog: {
    poodle: ['Poodle', { wool: 0.85, fur: 0.095, leg: 0.64, chest: 0.2, belly: 0.16, neck: 0.3, sn: [0.25, 0.08, 0.05, 0.03], ear: hang(0.25, 0.14), tail: TL(0.26, 0.035, 0.06, 1.3, 0.1, 2.8) }, ['#f3ede2', '#ffffff', '#e4dacb', B]],
    corgi: ['Corgi', { leg: 0.25, len: 1.0, chest: 0.225, belly: 0.2, neck: 0.2, ear: prick(0.27, 0.15), tail: TL(0.1, 0.08, 0.06, 0.6, 0, 1.4), fur: 0.055 }, ['#dc9148', '#fff7ec', '#b9702c', B]],
    shepherd: ['German Shepherd', { leg: 0.6, chest: 0.24, hip: 0.18, ear: prick(0.28, 0.14, 0.24), tail: TL(0.7, 0.085, 0.04, -0.35, 0.16, 1.9), fur: 0.062, saddle: 1 }, ['#b57c42', '#d9ab6c', '#261d18', B]],
    dalmatian: ['Dalmatian', { leg: 0.6, chest: 0.22, belly: 0.16, ear: hang(0.2, 0.12), fur: 0.022, tail: TL(0.6, 0.045, 0.02, 0.9, 0.35, 0.5), saddle: 0.1 }, ['#f6f3ee', '#ffffff', '#1c191a', B], 'spots'],
    husky: ['Siberian Husky', { leg: 0.58, ear: prick(0.2, 0.12), tail: TL(0.6, 0.1, 0.06, 1.5, 0.7, 2.2), fur: 0.074, saddle: 1 }, ['#6d7482', '#ffffff', '#2a2e38', '#3f9fe0']],
    golden: ['Golden Retriever', { chest: 0.25, ear: hang(0.22, 0.14), tail: TL(0.66, 0.08, 0.05, 0.5, 0.12, 3.0), fur: 0.08, saddle: 0.3 }, ['#dda752', '#f2d39a', '#c88a38', B]],
    dachshund: ['Dachshund', { leg: 0.2, len: 1.16, chest: 0.175, belly: 0.16, hip: 0.155, neck: 0.22, head: 0.17, sn: [0.25, 0.078, 0.046, 0.03], ear: hang(0.24, 0.13), fur: 0.022, tail: TL(0.5, 0.045, 0.015, 0.5, 0.1, 0.5) }, ['#7b3f20', '#b06a32', '#3c1d10', B]],
    samoyed: ['Samoyed', { chest: 0.26, ear: prick(0.16, 0.12), tail: TL(0.62, 0.11, 0.07, 1.5, 0.75, 2.6), fur: 0.115, saddle: 0 }, ['#fbf8f1', '#ffffff', '#efe6d6', B]],
    pug: ['Pug', { leg: 0.36, len: 0.72, chest: 0.23, belly: 0.215, neck: 0.16, head: 0.215, hw: 1.08, sn: [0.06, 0.125, 0.1, 0.02], ear: E('fold', 0.15, 0.11, 0.62, 0.66, -0.04, 0.6), tail: null, curly: 1, fur: 0.024, points: 'face' }, ['#dfc096', '#f3dfbf', '#2a211d', B]],
  },
  cat: {
    siamese: ['Siamese', { leg: 0.54, chest: 0.165, sn: [0.09, 0.08, 0.06, 0.02], ear: E('point', 0.22, 0.16, 0.58, 0.64, 0, 0.5), fur: 0.022, points: 'all', tails: 1 }, ['#ecdfc8', '#f7efe0', '#3d2a22', '#3f8fe0']],
    persian: ['Persian', { leg: 0.36, chest: 0.205, belly: 0.2, head: 0.195, sn: [0.03, 0.095, 0.08, 0.0], ear: E('round', 0.1, 0.11, 0.7, 0.62, -0.1, 0.7), fur: 0.1, tail: TL(0.6, 0.075, 0.06, 0.7, 0.5, 2.2), tails: 1 }, ['#f2ece2', '#ffffff', '#ddd0bf', '#c9781a']],
    mainecoon: ['Maine Coon', { leg: 0.54, chest: 0.215, ear: E('point', 0.23, 0.14, 0.55, 0.7, 0, 0.34), fur: 0.085, tail: TL(0.95, 0.085, 0.05, 0.7, 0.4, 2.4), tails: 1 }, ['#7a5a3c', '#cfae84', '#2f2118', '#5f8f2f'], 'stripes'],
    bengal: ['Bengal', { leg: 0.5, chest: 0.18, fur: 0.024, coat: 6, tails: 1 }, ['#d09a4c', '#f6e4c0', '#2a1a10', '#6fae2f']],
    sphynx: ['Sphynx', { leg: 0.5, chest: 0.165, skin: 'hide', fur: 0, ear: E('point', 0.27, 0.19, 0.6, 0.62, 0, 0.5), tail: TL(0.8, 0.03, 0.012, 0.9, 0.7, 0), tails: 1 }, ['#d8aa96', '#ecc9b8', '#b5836f', '#3fa0c0']],
    ragdoll: ['Ragdoll', { chest: 0.2, fur: 0.075, points: 'all', tail: TL(0.8, 0.075, 0.05, 0.8, 0.5, 2.0), tails: 1 }, ['#f4ece0', '#ffffff', '#6f5f5c', '#2f7fe0']],
    foldcat: ['Scottish Fold', { leg: 0.42, chest: 0.19, head: 0.19, cheek: 1.25, ear: E('fold', 0.09, 0.11, 0.62, 0.66, 0.02, 0.5), fur: 0.05, tails: 1 }, ['#8f949e', '#d9dce2', '#6a6f7a', '#e0952a']],
    russian: ['Russian Blue', { leg: 0.5, fur: 0.04, tails: 1 }, ['#7a8798', '#93a0b0', '#667384', '#3fae5f']],
  },
  bunny: {
    minilop: ['Mini Plush Lop', { leg: 0.28, len: 0.54, chest: 0.2, belly: 0.235, hip: 0.245, neck: 0.1, head: 0.185, cheek: 1.18, ear: lop(0.42, 0.12), fur: 0.075, wool: 0.35 }, ['#d9b48c', '#fbf1e2', '#b98a60', '#3a2418']],
    hollandlop: ['Holland Lop', { leg: 0.3, len: 0.56, chest: 0.2, head: 0.195, hw: 1.0, cheek: 1.2, ear: lop(0.34, 0.11), fur: 0.05 }, ['#b5764a', '#fff6ea', '#8a5230', '#3a2418'], 'patch'],
    dwarf: ['Netherland Dwarf', { leg: 0.24, len: 0.46, chest: 0.175, belly: 0.2, hip: 0.21, neck: 0.06, head: 0.2, hw: 1.0, cheek: 1.18, ear: E('long', 0.24, 0.085, 0.34, 0.84, -0.18, 0.2), fur: 0.045 }, ['#8f8478', '#e9dfd0', '#5f554c', '#2a1c14']],
    lionhead: ['Lionhead', { leg: 0.3, mane: 1, fur: 0.06, ear: E('long', 0.34, 0.095, 0.36, 0.82, -0.2, 0.24) }, ['#d99a5a', '#fff1dc', '#9c5f2c', '#3a2418']],
    angora: ['Angora', { leg: 0.3, chest: 0.23, belly: 0.25, wool: 0.6, fur: 0.16, ear: E('long', 0.42, 0.1, 0.36, 0.82, -0.2, 0.3) }, ['#f6f1ea', '#ffffff', '#e2d8cc', '#b03a4a']],
    flemish: ['Flemish Giant', { leg: 0.44, len: 0.78, chest: 0.23, belly: 0.26, hip: 0.28, neck: 0.18, head: 0.185, ear: E('long', 0.62, 0.13, 0.34, 0.84, -0.2, 0.14) }, ['#8a7a68', '#d9cdbb', '#5c4f42', '#2a1c14']],
    himalayan: ['Himalayan', { leg: 0.34, points: 'all', fur: 0.04 }, ['#fbf7f0', '#ffffff', '#2b2523', '#c0303f']],
    harlequin: ['Harlequin', { leg: 0.36, fur: 0.036 }, ['#d98a3f', '#e8a862', '#2a2422', '#3a2418'], 'stripes'],
    rex: ['Velvet Rex', { leg: 0.32, fur: 0.028, cheek: 1.12 }, ['#4a5468', '#5f6a80', '#333b4c', '#1c1512']],
  },
  hamster: {
    syrian: ['Golden Syrian', { chest: 0.23 }, ['#e09a45', '#fff6e4', '#a8632a', DK]],
    robo: ['Roborovski', { leg: 0.16, len: 0.34, chest: 0.18, belly: 0.2, hip: 0.19, head: 0.2 }, ['#d9b98a', '#ffffff', '#b8946a', DK]],
    teddy: ['Teddy Bear', { fur: 0.12, wool: 0.2 }, ['#c98a52', '#f6e4cc', '#8f5a30', DK]],
    winter: ['Winter White', { fur: 0.06 }, ['#f1eff0', '#ffffff', '#8f949c', DK]],
    pandaham: ['Panda Hamster', { fur: 0.05, points: 'all' }, ['#fbf8f2', '#ffffff', '#1f1b1c', DK], 'patch'],
    sapphire: ['Sapphire Dwarf', { len: 0.38 }, ['#7f8fa8', '#e4eaf2', '#4c5a72', DK]],
  },
  piglet: {
    kunekune: ['Kunekune', { fur: 0.07, leg: 0.28, ear: E('fold', 0.19, 0.14, 0.62, 0.66, -0.02, 0.4) }, ['#c98a4a', '#e8c08a', '#3a261c', B], 'spots'],
    potbelly: ['Pot-bellied Pig', { leg: 0.2, belly: 0.3, chest: 0.24, len: 0.74, sn: [0.08, 0.12, 0.1, 0.0] }, ['#3a3436', '#5c5254', '#231f20', B]],
    mangalitsa: ['Mangalitsa', { wool: 0.9, fur: 0.085 }, ['#e6cf9c', '#f3e4c0', '#b8935a', B]],
    saddleback: ['Saddleback', { leg: 0.36, ear: E('fold', 0.24, 0.16, 0.62, 0.64, 0, 0.4), belt: 1 }, ['#2b2829', '#f2d9cf', '#1c191a', B]],
    oxford: ['Oxford Sandy', { leg: 0.36, fur: 0.03 }, ['#c9743a', '#e0a070', '#2a1c16', B], 'spots'],
  },
  lamb: {
    merino: ['Merino', { fur: 0.14, wool: 1 }, ['#f6efe0', '#ffffff', '#d8c8ae', B]],
    valais: ['Valais Blacknose', { fur: 0.15 }, ['#fbf7ee', '#ffffff', '#17140f', B]],
    suffolk: ['Suffolk', { leg: 0.6, chest: 0.28 }, ['#ece2d0', '#ffffff', '#1a1715', B]],
    jacob: ['Jacob', { horns: 'goat' }, ['#f2ebdf', '#ffffff', '#4a2f20', B], 'spots'],
    babydoll: ['Babydoll', { leg: 0.3, len: 0.5, head: 0.17, fur: 0.12 }, ['#e8d3b4', '#fff6e6', '#a07a56', B]],
  },
  ferret: {
    sable: ['Sable Ferret', {}, ['#6a5040', '#e6d6ba', '#22180f', DK]], albino: ['Albino Ferret', { fur: 0.045 }, ['#fbf6ea', '#ffffff', '#f0e2c8', '#c03044']],
    blackfoot: ['Black-footed Ferret', { leg: 0.28 }, ['#d9bf94', '#fff6e0', '#191412', DK], 'mask'], angora: ['Angora Ferret', { fur: 0.09 }, ['#a8845c', '#f3e6cc', '#4a3524', DK]],
    stoat: ['Stoat', { len: 1.15, chest: 0.105, belly: 0.1 }, ['#a0602e', '#fff8ea', '#2a1a12', DK]], ermine: ['Ermine', { len: 1.1 }, ['#ffffff', '#ffffff', '#1c1a1c', DK]],
  },
  hedgehog: {
    pygmy: ['African Pygmy', { len: 0.44 }, ['#e6d3b4', '#fff8ea', '#7a6450', DK]], longear: ['Long-eared', { ear: E('round', 0.16, 0.1, 0.7, 0.62, -0.2, 0.5), leg: 0.3 }, ['#c9a678', '#f6ead2', '#4a3626', DK]],
    snowhog: ['Snowflake', {}, ['#f4f1ee', '#ffffff', '#cfccd4', '#b03048']], desert: ['Desert', { leg: 0.28 }, ['#2f2a2a', '#d8cbb8', '#171414', DK]], cinnamon: ['Cinnamon', {}, ['#e0a878', '#fff0dc', '#a8653a', DK]],
  },
  squirrel: {
    redsq: ['Red Squirrel', { ear: E('point', 0.22, 0.085, 0.5, 0.78, -0.15, 0.2) }, ['#c2551f', '#fff3e0', '#7d2f10', DK]], greysq: ['Grey Squirrel', {}, ['#8f9094', '#f2f1ee', '#5c5d62', DK]],
    blacksq: ['Black Squirrel', {}, ['#2a2628', '#4a4446', '#171516', DK]], chipmunk: ['Chipmunk', { len: 0.42, cheek: 1.35, tail: TL(0.6, 0.06, 0.05, 1.1, 0.3, 1.4) }, ['#c08a50', '#fff2dc', '#3a261a', DK], 'stripes'],
    flyer: ['Flying Squirrel', { eyeR: 0.05, fur: 0.045 }, ['#a09082', '#f6eee2', '#6f6054', DK]], prevost: ['Prevost’s Squirrel', {}, ['#1f1c1e', '#b5471f', '#e8e4dc', DK]],
  },
  skunk: {
    striped: ['Striped Skunk', {}, ['#1f1c1f', '#fbf8f2', '#141214', B]], spotted: ['Spotted Skunk', { len: 0.6 }, ['#222022', '#f6f3ec', '#f6f3ec', B], 'spots'],
    apricot: ['Apricot', {}, ['#d99a5a', '#fff4e2', '#a8672c', B]], lavender: ['Lavender', {}, ['#8f7f96', '#f4eef8', '#665a70', B]], hooded: ['Hooded Skunk', { fur: 0.075, tail: TL(1.3, 0.1, 0.1, 1.3, 0.2, 3.6) }, ['#2a282c', '#ffffff', '#18161a', B]],
  },
  raccoon: {
    ringtail: ['Ringtail', { len: 0.84, chest: 0.15, belly: 0.15, ear: prick(0.15, 0.12), tail: TL(1.1, 0.085, 0.06, 0.4, 0.2, 1.8) }, ['#c9a678', '#f6ead4', '#2a2220', B]], tanuki: ['Tanuki', { fur: 0.08, leg: 0.4 }, ['#a07a50', '#d8b488', '#2a201a', B]],
    blonde: ['Blonde Raccoon', {}, ['#dcbf8a', '#fff6e2', '#a8834e', B]], coati: ['Coati', { sn: [0.26, 0.08, 0.035, 0.0], tail: TL(1.0, 0.06, 0.035, 1.1, 0.1, 1.0) }, ['#8f4f2a', '#e6b98a', '#2f1c12', B]],
    arctic: ['Snow Raccoon', { fur: 0.075 }, ['#eef0f2', '#ffffff', '#8a929c', '#4a8fc0']],
  },
  goat: {
    pygmy: ['Pygmy Goat', { leg: 0.36, len: 0.62, chest: 0.23, belly: 0.27 }, ['#8a8784', '#d6d2cc', '#2a2625', '#b5811a']], angora: ['Angora Goat', { wool: 0.9, fur: 0.11 }, ['#f3eadb', '#ffffff', '#cbb999', '#a06a1a']],
    nubian: ['Nubian', { ear: hang(0.3, 0.12), leg: 0.64 }, ['#6f3a20', '#f0dcc0', '#2a1810', '#b5811a']], ibex: ['Ibex', { leg: 0.58, chest: 0.26 }, ['#9a7450', '#e0c8a4', '#3f2c1c', '#c08a1a']],
    boer: ['Boer', { ear: hang(0.22, 0.11), chest: 0.28 }, ['#f6f1e8', '#ffffff', '#7a2f16', '#a06a1a']],
  },
  calf: {
    highland: ['Highland', { fur: 0.12, leg: 0.5 }, ['#c2703a', '#e0a068', '#8f4a20', B]], holstein: ['Holstein', {}, ['#f8f5ee', '#f6d3c6', '#1b191a', B]],
    jersey: ['Jersey', { leg: 0.58, chest: 0.26 }, ['#b5834e', '#f0dcbc', '#5c3a20', B]], galloway: ['Belted Galloway', { fur: 0.05, belt: 1 }, ['#211e1f', '#fbf8f0', '#141213', B]], angus: ['Black Angus', { chest: 0.33 }, ['#262224', '#3a3436', '#141213', B]],
  },
  turtle: {
    seaturtle: ['Sea Turtle', { leg: 0.24, pawR: 0.1 }, ['#4f9a8a', '#e6f0d8', '#2a5f5a', B]], tortoise: ['Sulcata Tortoise', { leg: 0.32, legR: 0.1 }, ['#b5935a', '#e6d0a0', '#8a6a34', B]],
    slider: ['Red-eared Slider', {}, ['#4f7d3a', '#e6d86a', '#b03a2a', B]], leopardtort: ['Leopard Tortoise', { leg: 0.3 }, ['#d0b478', '#f0e2b8', '#3a2c1c', B]], snapper: ['Snapping Turtle', { leg: 0.28, head: 0.17 }, ['#5c5a44', '#a8a27c', '#3a3826', B]],
  },
  fox: {
    arcticfox: ['Arctic Fox', { leg: 0.42, fur: 0.095, tails: 1, sn: [0.16, 0.085, 0.045, 0.02], ear: prick(0.15, 0.13) }, ['#fbfaf6', '#ffffff', '#dfe4ea', '#c08a2a']], fennec: ['Fennec Fox', { leg: 0.4, head: 0.16, ear: E('point', 0.42, 0.24, 0.62, 0.62, -0.06, 0.5), tails: 1, sn: [0.15, 0.07, 0.032, 0.02] }, ['#e8c894', '#fff8ea', '#c49a60', B]],
    silverfox: ['Silver Fox', { fur: 0.075, tails: 1 }, ['#33353c', '#a8adb8', '#191a1e', '#c99a2a']], crossfox: ['Cross Fox', { tails: 1 }, ['#b5622c', '#f2dcc0', '#1f1715', '#c99a2a']],
    ninetail: ['Nine-tailed Fox', { tails: 9 }, ['#f2efe9', '#ffffff', '#d9402a', '#e0902a']], marblefox: ['Marble Fox', { fur: 0.08, tails: 1 }, ['#f2f0ec', '#ffffff', '#5c5f68', '#4a8fd0'], 'stripes'],
  },
  otter: {
    seaotter: ['Sea Otter', { fur: 0.055, chest: 0.19, belly: 0.2 }, ['#5a4030', '#e8d4b4', '#33231a', DK]], giantotter: ['Giant Otter', { len: 1.15, chest: 0.18 }, ['#4f3222', '#f2e0bc', '#2c1b12', DK]],
    smallclaw: ['Small-clawed Otter', { len: 0.78, head: 0.165 }, ['#8a6a4e', '#f3e6cf', '#5c4430', DK]], whiteotter: ['Snow Otter', { fur: 0.035 }, ['#f1ece2', '#ffffff', '#cfc3b0', DK]], spotneck: ['Spotted-neck Otter', {}, ['#6b3f22', '#f6e0b8', '#3d2212', DK], 'spots'],
  },
  redpanda: {
    himalaya: ['Himalayan Red Panda', {}, ['#c2602c', '#2a1c1a', '#fbf0dc', DK]], chinese: ['Chinese Red Panda', { fur: 0.07 }, ['#8f2f16', '#1f1514', '#e8d0b4', DK]],
    snowpanda: ['Snow Red Panda', { fur: 0.065 }, ['#f3e6d6', '#b5795a', '#ffffff', '#4a8fb0']], shadow: ['Shadow Red Panda', {}, ['#4a3a4c', '#1a141c', '#b09ac0', '#c08aff']],
  },
  koala: {
    queensland: ['Queensland Koala', { fur: 0.045 }, ['#a3a2a6', '#fbf9f4', '#7f7e84', DK]], victorian: ['Victorian Koala', { fur: 0.09, chest: 0.23 }, ['#7f7672', '#e8e0d6', '#5c5450', DK]],
    albinokoala: ['Moonlight Koala', { fur: 0.075 }, ['#f6f3f0', '#ffffff', '#e2d8dc', '#c05a7a']], goldkoala: ['Golden Koala', {}, ['#c9a06a', '#fff2d8', '#a07a48', DK]],
  },
  capybara: {
    greater: ['Greater Capybara', { chest: 0.29 }, ['#9a6a3c', '#d0a674', '#5f3d22', DK]], mara: ['Patagonian Mara', { leg: 0.62, chest: 0.2, belly: 0.2, ear: E('leaf', 0.2, 0.09, 0.5, 0.86, -0.2, 0.3) }, ['#a8876a', '#f3e6d2', '#5c4632', DK]],
    snowcapy: ['Snow Capybara', { fur: 0.06 }, ['#efe6d8', '#ffffff', '#c4b298', DK]], rosy: ['Rosy Capybara', {}, ['#c98a76', '#f2cdbc', '#8f5646', DK]], paca: ['Paca', { leg: 0.4, len: 0.72 }, ['#6f4428', '#f0dcc0', '#f6ecd8', DK], 'spots'],
  },
  penguin: {
    emperor: ['Emperor Penguin', { chest: 0.23, neck: 0.2 }, ['#262c38', '#fffaf0', '#ffb52e', DK]], king: ['King Penguin', { chest: 0.2, neck: 0.24 }, ['#5f6f86', '#ffffff', '#ff8a1a', DK]],
    rockhopper: ['Rockhopper', { chest: 0.18, belly: 0.21, crestUp: 1 }, ['#1f242e', '#ffffff', '#ffd83a', '#c0282a']], fairy: ['Fairy Penguin', { chest: 0.17, belly: 0.2, head: 0.17 }, ['#4a7ab8', '#ffffff', '#7f9ac0', DK]],
    gentoo: ['Gentoo', {}, ['#22262e', '#ffffff', '#ff5a1a', DK]], macaroni: ['Macaroni Penguin', { crestUp: 1 }, ['#1c2028', '#ffffff', '#ffb01a', '#a82a2a']],
  },
  deer: {
    reindeer: ['Reindeer', { chest: 0.25, fur: 0.07, leg: 0.72 }, ['#7d6452', '#efe4d4', '#4a382c', DK]], sika: ['Sika Deer', { coat: 3 }, ['#b5703a', '#fff4de', '#5f3a20', DK]], whitetail: ['White-tailed Deer', {}, ['#a06a42', '#ffffff', '#4f3422', DK]],
    moose: ['Moose', { chest: 0.28, belly: 0.25, sn: [0.26, 0.11, 0.1, 0.06], leg: 0.86, neck: 0.3 }, ['#4a3426', '#7d604a', '#2b1d14', DK]], whitestag: ['White Stag', { fur: 0.05 }, ['#fbf7f0', '#ffffff', '#e2d6c4', '#5f9ad0']], muntjac: ['Muntjac', { leg: 0.5, len: 0.66, neck: 0.26 }, ['#a0521f', '#f6e4c8', '#4a2410', DK]],
  },
  llama: {
    suri: ['Suri Alpaca', { fur: 0.16, wool: 0.2, leg: 0.5 }, ['#f3e2c4', '#ffffff', '#c9ac80', DK]], huacaya: ['Huacaya Alpaca', { fur: 0.13, wool: 1, neck: 0.5, leg: 0.5 }, ['#a86a3c', '#d09a68', '#6f4222', DK]],
    vicuna: ['Vicuña', { chest: 0.19, belly: 0.19, leg: 0.72, fur: 0.05 }, ['#d08f4c', '#fff6e4', '#a0652c', DK]], guanaco: ['Guanaco', { fur: 0.06 }, ['#a86a34', '#ffffff', '#4f3a30', DK]], appaloosa: ['Appaloosa Llama', { points: 'face' }, ['#fbf6ec', '#ffffff', '#3a2a22', DK], 'spots'],
  },
  pony: {
    shetland: ['Shetland', { leg: 0.44, chest: 0.25, belly: 0.27, neck: 0.3, fur: 0.04, crest: 12 }, ['#5c3a24', '#c09a70', '#2a1a12', DK]], friesian: ['Friesian', { crest: 11, leg: 0.8 }, ['#211d20', '#2f2a2e', '#120f12', DK]],
    clydesdale: ['Clydesdale', { chest: 0.29, legR: 0.09, pawR: 0.1, leg: 0.82 }, ['#7a4526', '#ffffff', '#2c1a12', DK]], appy: ['Appaloosa', {}, ['#f3ede4', '#ffffff', '#4f2f20', DK], 'spots'], haflinger: ['Haflinger', { crest: 10 }, ['#c98a44', '#f6e0b8', '#fff4da', DK]],
    arabian: ['Arabian', { chest: 0.21, belly: 0.19, neck: 0.5, legR: 0.056 }, ['#c9c4c0', '#ffffff', '#7f7a7a', DK]], paint: ['Paint', {}, ['#fbf8f2', '#ffffff', '#8f4a22', DK], 'patch'],
  },
  panda: {
    giant: ['Giant Panda', { chest: 0.34 }, ['#fbf8f2', '#ffffff', '#26222a', DK]], qinling: ['Qinling Panda', { fur: 0.065 }, ['#f3e2c8', '#fff6e6', '#7a4a2c', DK]], snowpan: ['Moon Panda', { fur: 0.075 }, ['#ffffff', '#ffffff', '#c9ced8', '#b03a5a']],
    ink: ['Ink Panda', {}, ['#3a3e4c', '#4f5464', '#14161c', '#6fb0ff']], rosepan: ['Cherry Panda', {}, ['#fff0ee', '#ffffff', '#b5486a', DK]],
  },
  wolf: {
    arcticwolf: ['Arctic Wolf', { fur: 0.11 }, ['#fbfaf7', '#ffffff', '#dfe3e8', '#d09a2a']], timber: ['Timber Wolf', { chest: 0.28 }, ['#7d756c', '#f0ebe2', '#2f2b2a', '#d0902a']], redwolf: ['Red Wolf', { chest: 0.22, fur: 0.055 }, ['#a0603a', '#f3dfc6', '#3f251a', '#d0a02a']],
    maned: ['Maned Wolf', { leg: 0.86, chest: 0.19, belly: 0.15, ear: prick(0.28, 0.16), points: 'legs' }, ['#c9642a', '#fff0dc', '#191414', B]], blackwolf: ['Black Wolf', {}, ['#24252a', '#3c3e46', '#121316', '#e0b02a']], himwolf: ['Himalayan Wolf', { fur: 0.12 }, ['#b5a488', '#fff8ea', '#6a5c48', '#c08a2a']],
  },
  camel: {
    bactrian: ['Bactrian', { fur: 0.085 }, ['#9a6a3c', '#d0a674', '#5c3a1f', B]], dromedary: ['Racing Dromedary', { hump: [[0, 0.32, 0.2, 0.2]], leg: 0.96, chest: 0.2, belly: 0.2 }, ['#d8ac70', '#f3dcb0', '#a87c48', B]],
    whitecamel: ['White Camel', { hump: [[0, 0.32, 0.2, 0.2]] }, ['#f6eddc', '#ffffff', '#d8c8a8', B]], chocolate: ['Chocolate Camel', {}, ['#4f3222', '#8a6244', '#2b1a12', B]],
  },
  polarbear: {
    spirit: ['Spirit Bear', {}, ['#f6e4c0', '#fff6e2', '#dcbf8a', DK]], grolar: ['Grolar', { fur: 0.07 }, ['#c9b290', '#f0e4cc', '#7a5c3c', DK]], glacier: ['Glacier Bear', {}, ['#9ab0c4', '#e4eef6', '#5f7890', '#3f8fc0']], svalbard: ['Svalbard Bear', { chest: 0.36, fur: 0.1 }, ['#ffffff', '#ffffff', '#e6ecf2', DK]],
  },
  elephant: {
    african: ['African Elephant', { ear: E('flap', 0.54, 0.36, 0.84, 0.5, -0.25, 1.7) }, ['#8a8784', '#b3a8a0', '#5f5c5a', B]], asian: ['Asian Elephant', { ear: E('flap', 0.34, 0.22, 0.84, 0.5, -0.25, 1.7) }, ['#75706e', '#c9a49a', '#544f4e', B]],
    mammoth: ['Woolly Mammoth', { skin: 'fur', fur: 0.14, ear: E('flap', 0.22, 0.17, 0.84, 0.5, -0.25, 1.6), mane: 0.5 }, ['#6b3d1f', '#8a5730', '#3d2110', B]], pinkeleph: ['Blossom Elephant', {}, ['#c99a9a', '#f0d0cc', '#9a6a6c', B]], ivoryeleph: ['White Elephant', {}, ['#e6dfd6', '#fbf6ee', '#bfb4a8', B]],
  },
  lion: {
    whitelion: ['White Lion', {}, ['#fbf4e6', '#ffffff', '#efdcb8', '#3f8fd0']], barbary: ['Barbary Lion', { fur: 0.045 }, ['#c08a4a', '#f3dfb8', '#1f1410', '#b5811a']], asiatic: ['Asiatic Lion', {}, ['#b08052', '#f0dcb8', '#5c3018', '#b5811a']], cavelion: ['Cave Lion', { fur: 0.07, chest: 0.3 }, ['#a88a64', '#e8d8b8', '#7a5a38', '#c08a1a']],
  },
  tiger: {
    siberian: ['Siberian Tiger', { fur: 0.075, chest: 0.3 }, ['#e0913f', '#fffaf0', '#241a16', '#c99a1a']], whitetiger: ['White Tiger', {}, ['#f6f3ee', '#ffffff', '#1f1b1c', '#3f9fe0']], goldtiger: ['Golden Tabby', {}, ['#e8b878', '#fff8ea', '#a05a28', '#c08a1a']],
    sumatran: ['Sumatran Tiger', { chest: 0.24 }, ['#c9601f', '#fff0d8', '#140f0d', '#b5811a']], maltese: ['Blue Tiger', {}, ['#6a7a90', '#e4eaf0', '#1a212c', '#4aa0ff']],
  },
  dragon: {
    wyvern: ['Wyvern', { neck: 0.56 }, ['#5a6f3a', '#e0d8a0', '#2f3f1c', '#e0a02a']], seadragon: ['Sea Dragon', { tail: TL(1.5, 0.12, 0.02, 0.05, 0.16, 0) }, ['#1f7a9a', '#c4f0f0', '#0f4a6f', '#3ae0ff']], icedrake: ['Ice Drake', {}, ['#bfe0f4', '#ffffff', '#5f9ac8', '#4ac0ff']],
    ember: ['Ember Drake', {}, ['#a82a1a', '#ffc47a', '#4a0f0a', '#ffb02a']], jade: ['Jade Dragon', { leg: 0.4, len: 1.2 }, ['#2f9a6a', '#e4ffe0', '#b5842a', '#ffd03a']], storm: ['Storm Dragon', {}, ['#4a4f8a', '#c8ccff', '#1f2250', '#8a9aff']],
  },
  mouse: {
    dormouse: ['Dormouse', { tail: TL(0.6, 0.05, 0.035, 0.6, 0.2, 1.5) }, ['#d9954a', '#fff4e0', '#a8652a', DK]], harvest: ['Harvest Mouse', { len: 0.36 }, ['#d07a34', '#fffaf0', '#a0521f', DK]], jerboa: ['Jerboa', { leg: 0.36, ear: E('round', 0.26, 0.16, 0.5, 0.8, -0.1, 0.4), tail: TL(1.0, 0.016, 0.02, 0.4, 0.14, 0.4, { tuft: 1 }) }, ['#e0c49a', '#ffffff', '#b08f62', DK]],
    fancy: ['Fancy Mouse', {}, ['#fbfaf8', '#ffffff', '#8a8f98', '#c03048'], 'patch'], spiny: ['Spiny Mouse', { fur: 0.06 }, ['#a08058', '#f6ecd8', '#5c4630', DK]],
  },
  duck: {
    mallard: ['Mallard', {}, ['#8f8478', '#d9d0c4', '#1f7a4a', DK]], mandarin: ['Mandarin Duck', { fur: 0.04 }, ['#d9772a', '#fff4e4', '#3a4a9a', DK]], pekin: ['Pekin', { chest: 0.22, belly: 0.25 }, ['#ffffff', '#ffffff', '#ff9a1a', DK]], runner: ['Runner Duck', { neck: 0.36, lean: 0.02, chest: 0.16, belly: 0.18 }, ['#c9a678', '#f6ecd8', '#8a6a42', DK]], tufted: ['Tufted Duck', { crestUp: 1 }, ['#24262c', '#ffffff', '#16181c', '#ffd02a']],
  },
  donkey: {
    mini: ['Miniature Donkey', { leg: 0.4, len: 0.72, head: 0.17 }, ['#9a948e', '#f3efe8', '#4a4542', DK]], poitou: ['Poitou', { fur: 0.12, wool: 0.4 }, ['#4a3224', '#a08468', '#2a1b12', DK]], wildass: ['Somali Wild Ass', { points: 'stripelegs' }, ['#b8aca4', '#ffffff', '#1f1a1a', DK]], spotdonk: ['Spotted Donkey', {}, ['#fbf6ee', '#ffffff', '#6a5446', DK], 'spots'],
  },
  beaver: {
    american: ['American Beaver', {}, ['#6a4326', '#a8794e', '#33200f', DK]], eurasian: ['Eurasian Beaver', {}, ['#a07848', '#d9b888', '#5c4024', DK]], goldbeaver: ['Golden Beaver', { fur: 0.06 }, ['#d8a04a', '#fff0cc', '#8f6220', DK]], nutria: ['Nutria', { tail: TL(0.6, 0.04, 0.015, -0.1, 0.05, 0) }, ['#7a5a3c', '#e8d8bc', '#4a3422', DK]],
  },
  badger: {
    european: ['European Badger', {}, ['#8f8c8a', '#ffffff', '#1c191a', DK]], honey: ['Honey Badger', { leg: 0.32 }, ['#1f1b1b', '#e8e6e0', '#141111', DK]], american: ['American Badger', { fur: 0.075 }, ['#a0917c', '#f6ecd8', '#33261c', DK]], whitebadger: ['Ghost Badger', {}, ['#f6f2ea', '#ffffff', '#c9bfb0', '#c0506a']],
  },
  meerkat: {
    desert: ['Desert Meerkat', {}, ['#d9b078', '#fff4e0', '#4a3020', DK]], banded: ['Banded Mongoose', {}, ['#8f7a64', '#d0bfa8', '#3a2c22', DK], 'stripes'], yellowm: ['Yellow Mongoose', { tail: TL(0.8, 0.06, 0.03, 0.2, 0.12, 1.6) }, ['#e0a848', '#fff2d4', '#a0702a', DK]], snowkat: ['Snow Meerkat', { fur: 0.055 }, ['#f3ede2', '#ffffff', '#b8a48a', '#4a8fb0']],
  },
  chinchilla: {
    velvet: ['Black Velvet', {}, ['#2f3036', '#f0f0f2', '#191a1e', DK]], violet: ['Violet', {}, ['#8f86a8', '#f4f0fa', '#6a6284', DK]], beige: ['Beige', {}, ['#d8bf9c', '#fffaf0', '#b0946c', '#8a2f3a']], mosaic: ['White Mosaic', {}, ['#f8f7f5', '#ffffff', '#8f939c', DK], 'patch'], sapphirec: ['Sapphire', {}, ['#7f96b5', '#eef4fb', '#566e90', DK]],
  },
  frog: {
    redeye: ['Red-eyed Tree Frog', { legR: 0.04 }, ['#4fb83a', '#fff6c8', '#ff7a1a', '#e01f1f']], dart: ['Blue Poison Dart Frog', { len: 0.34 }, ['#2a6ae0', '#4a8aff', '#101c3a', DK], 'spots'], pacman: ['Pacman Frog', { head: 0.25, len: 0.36, chest: 0.2, hw: 1.35 }, ['#8fb04a', '#fff4cc', '#8a3a1f', '#c9a02a'], 'spots'], glass: ['Glass Frog', {}, ['#a8e08a', '#f4ffe4', '#7fc06a', '#e0b02a']], tomato: ['Tomato Frog', {}, ['#d9381f', '#ffb48a', '#a0210f', '#c9901a']], mantella: ['Golden Mantella', { len: 0.34 }, ['#ffa51a', '#ffd06a', '#e0770a', DK]],
  },
  monkey: {
    capuchin: ['Capuchin', { points: 'all' }, ['#e6cfa8', '#fff6e4', '#3a2418', DK]], tamarin: ['Golden Lion Tamarin', { mane: 1, fur: 0.07 }, ['#e0781f', '#ffa850', '#c05c0f', DK]], snowmonk: ['Snow Monkey', { fur: 0.1, tail: TL(0.1, 0.05, 0.04, 0.5, 0, 1) }, ['#b8ab9a', '#f0e6d8', '#8f8272', '#a06a1a']], emperort: ['Emperor Tamarin', { beard: 1 }, ['#6f6a66', '#ffffff', '#a8552a', DK]], spider: ['Spider Monkey', { leg: 0.62, tail: TL(1.3, 0.04, 0.025, 0.9, 0.5, 0.5) }, ['#24201f', '#8a7a6a', '#141110', DK]], marmoset: ['Marmoset', { len: 0.46, fur: 0.06 }, ['#c9b48f', '#ffffff', '#6a5a46', DK], 'stripes'],
  },
  zebra: {
    plains: ['Plains Zebra', {}, ['#f6f2ea', '#ffffff', '#1c191a', DK]], grevy: ['Grévy’s Zebra', { ear: E('leaf', 0.24, 0.1, 0.5, 0.88, -0.3, 0.3), leg: 0.8 }, ['#ffffff', '#ffffff', '#0f0e0f', DK]], quagga: ['Quagga', {}, ['#b08a64', '#f3e6d2', '#4a2f1f', DK]], goldzebra: ['Golden Zebra', {}, ['#f3e0b8', '#fff8e6', '#b5823a', '#4a8fb0']],
  },
  kangaroo: {
    redroo: ['Red Kangaroo', { leg: 0.54 }, ['#b5602f', '#fff0dc', '#6f3418', DK]], greyroo: ['Grey Kangaroo', {}, ['#8f8884', '#f0ebe4', '#4f4946', DK]], wallaby: ['Wallaby', { leg: 0.36, head: 0.16 }, ['#8a5f42', '#f6e2c4', '#3a241a', DK]], quokka: ['Quokka', { leg: 0.28, len: 0.6, head: 0.19, cheek: 1.2, ear: rnd(0.11, 0.1) }, ['#a8794a', '#ecd0a4', '#6f4c2c', DK]], treeroo: ['Tree Kangaroo', { fur: 0.07 }, ['#8f3f1f', '#f0c070', '#3f1c0f', DK]], whiteroo: ['White Kangaroo', {}, ['#fbf8f2', '#ffffff', '#e2d6c8', '#c05070']],
  },
  sloth: {
    threetoe: ['Three-toed Sloth', {}, ['#8f8068', '#e8dcc4', '#33291f', DK]], twotoe: ['Two-toed Sloth', { fur: 0.09 }, ['#c9a878', '#f3e2c4', '#8a6a44', DK]], maned: ['Maned Sloth', { mane: 0.6 }, ['#6f5a44', '#d8c4a4', '#1f1812', DK]], mossy: ['Mossy Sloth', { fur: 0.1 }, ['#7a8f54', '#dfe4b8', '#4a5a30', DK]],
  },
  owl: {
    snowy: ['Snowy Owl', { fur: 0.06, ear: null }, ['#fbfaf8', '#ffffff', '#8a8f98', '#f0b01a']], barn: ['Barn Owl', { ear: null, head: 0.24 }, ['#d8a458', '#fffaf2', '#a87434', DK]], horned: ['Great Horned Owl', {}, ['#7a5a3c', '#d9bf98', '#33241a', '#f0a81a']], eagleowl: ['Eagle Owl', { chest: 0.27 }, ['#a87c48', '#ecd6b0', '#2f2118', '#ff7a1a']], greatgrey: ['Great Grey Owl', { ear: null, head: 0.26, fur: 0.07 }, ['#8f9098', '#e0e2e8', '#4a4c54', '#f0d01a']], burrowing: ['Burrowing Owl', { ear: null, leg: 0.3 }, ['#9a7450', '#fff0dc', '#f6ead6', '#f0c81a'], 'spots'],
  },
  flamingo: {
    americanf: ['American Flamingo', {}, ['#ff6a5a', '#ffa08a', '#1f1a1c', '#e0a01a']], greater: ['Greater Flamingo', { neck: 0.62 }, ['#ffd4d0', '#fff0ee', '#e0405a', '#e0a01a']], chilean: ['Chilean Flamingo', {}, ['#ffa48a', '#ffd0c0', '#b02a3a', '#e0a01a']], andean: ['Andean Flamingo', {}, ['#f0b0c8', '#fff0f6', '#5a2a4a', '#c08a1a']], sunset: ['Sunset Flamingo', {}, ['#ff8a3a', '#ffd08a', '#d02a4a', '#ffd02a']],
  },
  bear: {
    grizzly: ['Grizzly', { chest: 0.34, fur: 0.085 }, ['#6f4a2c', '#a8794e', '#3a2414', DK]], kodiak: ['Kodiak', { chest: 0.36 }, ['#8a5f36', '#c99a66', '#4a3018', DK]], blackbear: ['Black Bear', {}, ['#26211f', '#8a6a4a', '#14100f', DK]], sunbear: ['Sun Bear', { fur: 0.03, len: 0.78, leg: 0.5 }, ['#1f1a18', '#ffb04a', '#100d0c', DK]], moonbear: ['Moon Bear', { ear: rnd(0.13, 0.14) }, ['#201e22', '#fbf6e8', '#121014', DK]], spectacled: ['Spectacled Bear', {}, ['#332822', '#f3dfb8', '#f3dfb8', DK], 'mask'],
  },
  crocodile: {
    saltwater: ['Saltwater Crocodile', { chest: 0.22 }, ['#5a6240', '#e0d8a8', '#33381f', '#c9a01a']], gharial: ['Gharial', { sn: [0.6, 0.06, 0.03, 0.01] }, ['#7a7a54', '#ece4bc', '#4a4a30', '#a8a01a']], alligator: ['Alligator', { sn: [0.36, 0.11, 0.085, 0.02] }, ['#3a4230', '#d8d4a0', '#1f2418', '#c0981a']], caiman: ['Caiman', { len: 0.96 }, ['#6f6a3a', '#f0e8b8', '#3f3c1c', '#b8a01a']], albinocroc: ['White Alligator', {}, ['#f6f3e8', '#ffffff', '#ddd6c0', '#e06080']],
  },
  cheetah: {
    kingch: ['King Cheetah', { coat: 1 }, ['#e0b468', '#fff6e0', '#1f1611', '#c98a1a']], saharan: ['Saharan Cheetah', { fur: 0.024 }, ['#ecd9b0', '#fffaf0', '#a8844e', '#c98a1a']], snowch: ['Snow Cheetah', { fur: 0.06 }, ['#f3f1ee', '#ffffff', '#6a6e78', '#4a9fd0']], goldch: ['Golden Cheetah', {}, ['#f0a848', '#fff0d0', '#5c2f10', '#d09a1a']],
  },
  giraffe: {
    masai: ['Masai Giraffe', {}, ['#e8c88a', '#fff6e0', '#6a3818', DK]], reticulated: ['Reticulated Giraffe', {}, ['#fff0d0', '#fffaf0', '#a04f1f', DK]], rothschild: ['Rothschild’s Giraffe', { leg: 0.98 }, ['#f3dfb4', '#ffffff', '#8a5a30', DK]], okapi: ['Okapi', { neck: 0.5, leg: 0.74, coat: 0, points: 'stripelegs' }, ['#4a2a1f', '#e8d8c4', '#f6f0e6', DK]], whitegir: ['White Giraffe', {}, ['#ffffff', '#ffffff', '#e6dccb', DK]],
  },
  axolotl: {
    leucistic: ['Leucistic Axolotl', {}, ['#ffd4d0', '#fff2f0', '#ff6a8a', DK]], wild: ['Wild Axolotl', {}, ['#4a4c3a', '#8a8c6a', '#6a4a6a', '#c9a01a'], 'spots'], goldaxo: ['Golden Albino', {}, ['#ffd86a', '#fff4c0', '#ff8a5a', '#e04a6a']], melanoid: ['Melanoid', {}, ['#22222a', '#3a3a46', '#4a2a5a', DK]], lavaxo: ['Silver Dalmatian', {}, ['#c4b0d8', '#efe6f8', '#6a5488', DK], 'spots'], firefly: ['Firefly Axolotl', {}, ['#2f3a4a', '#4a5868', '#4aff9a', '#4aff9a']],
  },
  hippo: {
    nile: ['Nile Hippo', {}, ['#7d6a74', '#c99a9a', '#544650', DK]], pygmyh: ['Pygmy Hippo', { leg: 0.36, len: 0.76, head: 0.24 }, ['#4f4c50', '#a8949a', '#2f2d30', DK]], rosyh: ['Rosy Hippo', {}, ['#d99a9a', '#f6d0cc', '#a86a6c', DK]], bluehippo: ['Lapis Hippo', {}, ['#4a7aa8', '#b0d0e8', '#1f4a7a', '#ffd02a'], 'spots'],
  },
  snowleopard: {
    snow: ['Snow Leopard', {}, ['#e4e2de', '#ffffff', '#33343a', '#8fc0b0']], clouded: ['Clouded Leopard', {}, ['#d0ac74', '#f6ead0', '#2c221a', '#c9b02a']], amur: ['Amur Leopard', { fur: 0.07 }, ['#f0d09a', '#fffaf0', '#241a14', '#7fc0c0']], panther: ['Black Panther', { coat: 0, fur: 0.03 }, ['#1f1d22', '#2c2a30', '#100f12', '#e0c81a']], ocelot: ['Ocelot', { len: 0.86, leg: 0.48 }, ['#e0a860', '#fff6e4', '#2a1a12', '#b8811a']],
  },
  rhino: {
    whiterhino: ['White Rhino', { chest: 0.35 }, ['#a09a94', '#c4bcb2', '#6f6a66', DK]], blackrhino: ['Black Rhino', {}, ['#5a5654', '#7d7672', '#3a3735', DK]], indian: ['Indian Rhino', { wide: 1.08 }, ['#8a7f7c', '#c9a49a', '#5c5350', DK]], woolly: ['Woolly Rhino', { skin: 'fur', fur: 0.13 }, ['#7a4e2c', '#a8764a', '#4a2c16', DK]], goldrhino: ['Golden Rhino', {}, ['#d8a53a', '#f6d88a', '#8f6214', DK]],
  },
  unicorn: {
    pegasus: ['Pegasus', { wingsN: 1 }, ['#fbfaff', '#ffffff', '#d8e0ff', '#5f8fe0']], kirin: ['Kirin', { fur: 0.03, crest: 12 }, ['#f0b04a', '#fff4d8', '#c0301f', '#e07a1a']], moonmane: ['Moonmane', { crest: 12 }, ['#3a3f7a', '#8a94d8', '#c4d0ff', '#9ab0ff']], rosequartz: ['Rose Quartz', {}, ['#ffd0e0', '#fff4f8', '#ff6aa0', '#d04a8a']], emberhorn: ['Emberhorn', {}, ['#3a1c1c', '#6a2f24', '#ff7a2a', '#ffb02a']],
  },
  phoenix: {
    firebird: ['Firebird', {}, ['#e03a1a', '#ffb04a', '#ff8a1a', '#ffd02a']], frostphx: ['Frost Phoenix', {}, ['#6ab8f0', '#eaf8ff', '#2f6ac0', '#8ae0ff']], thunderbird: ['Thunderbird', { chest: 0.23 }, ['#4a4a9a', '#ffe06a', '#22225a', '#ffe02a']], simurgh: ['Simurgh', {}, ['#8a3aa8', '#ffd0f0', '#2aa88a', '#ffd06a']], sunphx: ['Sun Phoenix', {}, ['#ffc02a', '#fff4c0', '#ff6a1a', '#ff8a1a']],
  },
};
export const breedsOf = sp => Object.keys(BREEDS[sp] || {});
export const breedName = (sp, b) => (BREEDS[sp] && BREEDS[sp][b] ? BREEDS[sp][b][0] : '');
export const rollBreed = sp => { const l = breedsOf(sp); return l[Math.floor(Math.random() * l.length)] || ''; };
export const BREED_COUNT = Object.values(BREEDS).reduce((a, o) => a + Object.keys(o).length, 0);
