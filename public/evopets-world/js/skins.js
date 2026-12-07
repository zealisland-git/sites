// Evo skins. Every Evo pet has natural colors (real shades for its kind of animal), and can draw real coats with a pattern and mystery skins,
// which glow or move. Those are different for every animal: see skinbook.js.
// Ids are lowercase letters only (2 to 12), because they travel with traded pets. Never reorder either list: the place in it is the id.
import { BREEDS } from './breeds.js';
import { REAL, MYST } from './skinbook.js';
import { REAL_ART, MYST_ART } from './furart.js';

// each shade: name, fur, belly, markings. The breed keeps its own pattern and eyes.
const SHADES = {
  dog: ['Black and tan #26211f #b5793f #141110', 'Chocolate #5a3420 #a8744a #33190d', 'Cream #f0dfc0 #fffaf0 #d0ac78', 'Fox red #b5562a #f3d2ac #7d3214', 'Blue gray #6f7a8a #dfe5ec #3c4552'],
  cat: ['Midnight #232326 #3a3a40 #121214', 'Ginger #d9822f #fff0dc #a8531a', 'Silver #b5bac2 #f4f6f8 #4a4f58', 'Chocolate #5f3c28 #a87c5a #33200f', 'Lilac #c4b4b8 #f3ecee #8f7d86'],
  bunny: ['Chocolate #5c3826 #a87f60 #341d11', 'Blue #6f7d94 #cfd8e4 #475469', 'Lilac #b8a9b4 #f0e8ec #86778a', 'Fawn #dcaa6c #fff2dc #b07a3a', 'Black otter #28252a #c9924f #151317'],
  hamster: ['Honey #e8b25c #fff8e6 #bd7f2f', 'Cinnamon #cf7a3c #fff0de #94491a', 'Mink #8f7468 #e8dbd2 #5f4a40', 'Dove gray #a8a6ad #f4f3f6 #77757d', 'Black bear #2c2728 #5a5052 #171415'],
  piglet: ['Rose pink #eab0a8 #fbdcd6 #c9817a', 'Ginger #c8753a #e8b088 #7d3f18', 'Slate #6a6c74 #a8aab0 #3c3e45', 'Cream #f2dfc2 #fff6e8 #c9a878', 'Black #2a2627 #4d4546 #161314'],
  lamb: ['Moorit brown #7a5236 #b58a66 #43291a', 'Charcoal #4a474a #86828a #232124', 'Honey #e0b878 #fff0d4 #a87c40', 'Silver #c2c2c6 #f4f4f6 #7c7c84', 'Rose #f2c9c4 #fff2f0 #c98a88'],
  ferret: ['Cinnamon #c98a58 #fff0dc #8a5028', 'Chocolate #5c3a28 #cfae8c #2f1b10', 'Silver #b0b2b8 #f6f6f8 #6e7078', 'Champagne #dcc4a0 #fff8ec #a88a62', 'Black sable #2e2827 #a89a88 #161212'],
  hedgehog: ['Chocolate #8a6248 #f0dcc8 #452a1a', 'Apricot #eec49a #fff6ea #c98a4c', 'Gray #9a9aa2 #f2f2f5 #4c4c55', 'Algerian #b09064 #fff2da #2e2218', 'Champagne #f0dcc4 #fffaf2 #c9ab8c'],
  squirrel: ['Cinnamon #c8763c #fff2de #8a4216', 'Silver #a9adb4 #ffffff #6d727a', 'Chocolate #5a3a28 #e0c4a4 #33200f', 'Snow #f2f0ec #ffffff #c9c2b8', 'Blue gray #6c7686 #e6ebf2 #444d5c'],
  skunk: ['Chocolate #5a3a2a #fff4e6 #33200f', 'Smoke #8a8c94 #ffffff #55575f', 'Champagne #dcc6a0 #fffaf0 #a98e62', 'Violet #7a6a90 #f6f0fb #4c405e', 'Ginger #b8652e #fff2e0 #743a14'],
  raccoon: ['Gray #8c8a88 #efece6 #262423', 'Cinnamon #b8733c #f3dcc0 #4a2612', 'Black #2f2c2d #8a8684 #131112', 'Cream #efe0c4 #ffffff #94754a', 'Blue gray #6c7888 #e2e9f0 #2c3440'],
  goat: ['Black #262324 #5c5654 #121011', 'Caramel #c98f56 #fff0da #7a4a20', 'Chocolate #573522 #c09a78 #2e1a0e', 'Cou blanc #e8dfd2 #ffffff #2b2523', 'Silver #a6a6aa #f2f2f4 #62626a'],
  calf: ['Red #9a4420 #f0d2b8 #5c230c', 'Black #242123 #8f8480 #111011', 'Cream #f0e2c8 #fffaf0 #bfa276', 'Dun #b09068 #efe0c8 #6a4f30', 'Silver #a9aaae #f4f4f5 #5d5e64'],
  turtle: ['Emerald #3f9a52 #f2ecb0 #1c5a2c', 'Golden #d8ab3c #fff2c0 #8a6414', 'Cherry #a83f34 #f6d0a8 #5c1812', 'Deep blue #3a6a9a #d4e8f2 #1c3c62', 'Ivory #efe6cc #fffaf0 #b8a67c'],
  fox: ['Red #c9551f #fff4e6 #241613', 'Platinum #d4d6da #ffffff #70747c', 'Cinnamon #b8733f #fff2e0 #6a3a16', 'Burgundy #7a2f1f #f0d4c0 #33100a', 'Pearl #a9b4c4 #f6f9fc #5a6676'],
  otter: ['Chestnut #7a4a2a #f0d8b4 #422412', 'Silver #94969c #f2f2f4 #55575e', 'Honey #c9974e #fff0d2 #83571f', 'Black #2a2625 #a89a8a #141110', 'Cream #efe2cc #ffffff #bfa680'],
  redpanda: ['Amber #d98a34 #33211a #fff4dc', 'Cherry #a03028 #24120f #f6dcc8', 'Cinnamon #a8683c #2e1d16 #f6e6cc', 'Smoke #7a7678 #221f21 #efecec', 'Cream #efdcbc #8f6644 #ffffff'],
  koala: ['Silver #b8bac0 #ffffff #868890', 'Cinnamon #a8784e #fff0de #744a28', 'Charcoal #56555a #d8d6d8 #343338', 'Blue gray #7f8ca0 #f0f4f9 #556278', 'Cream #efe4d0 #ffffff #c4b08e'],
  capybara: ['Ginger #b8682e #e8b684 #6f3812', 'Chocolate #573624 #a87f5e #2f1b10', 'Sand #d8b684 #fff0d4 #9c7844', 'Ash #8c8682 #cfc8c2 #55504c', 'Black #2f2a28 #6a605a #171413'],
  penguin: ['Slate #46505f #ffffff #ffc23a', 'Brown #5c4030 #fff8ec #ffb04a', 'Royal blue #24489a #ffffff #ffd24a', 'Silver #94a0b0 #ffffff #ff9a3a', 'Rose #b0607a #fff4f6 #ffc46a'],
  deer: ['Chestnut #9a4f24 #fff0da #55260c', 'Melanistic #2e2826 #7d706a #151110', 'Menil #d8ac72 #fffaf0 #96693a', 'Golden #d09a44 #fff2d0 #83581c', 'Silver #a3a4a8 #f6f6f7 #5c5d63'],
  llama: ['Black #252122 #5c5456 #121011', 'Silver #a9aaaf #f2f2f4 #66676e', 'Fawn #d8b07c #fff4e0 #9c7440', 'Rose gray #b09490 #f6e8e4 #745a58', 'Chocolate #573422 #a87c5c #2e1a0e'],
  pony: ['Bay #7a3f1e #b5784a #17100d', 'Palomino #dcae5c #fff0cc #fff6e4', 'Dapple gray #9aa0a8 #eef1f4 #555b64', 'Buckskin #cfa66a #f2dcb0 #1f1713', 'Roan #a87a74 #efdcd8 #5a2f2a'],
  panda: ['Chestnut #f6ecdc #ffffff #6a3a1e', 'Honey #fff4de #ffffff #c08a34', 'Navy #f2f5fa #ffffff #2a3d66', 'Plum #f6f0f8 #ffffff #5c3470', 'Moss #f4f6ea #ffffff #4c5f2c'],
  wolf: ['Silver #a9aeb6 #ffffff #4a4f58', 'Cream #efe2c8 #ffffff #b09468', 'Cinnamon #b06a38 #f6e0c6 #58280f', 'Blue gray #66748a #e4eaf2 #2c3646', 'Chocolate #523526 #b59478 #2a1810'],
  camel: ['Ginger #c0783a #f0cc9a #7a4212', 'Black #2c2625 #6a5e58 #151110', 'Silver #b0aca6 #f0ede8 #74706a', 'Honey #e0b05c #fff0cc #a3742a', 'Rose #c99484 #f6dcd2 #8a5648'],
  polarbear: ['Honey #efd49a #fff6e0 #c09a52', 'Silver #c4cad2 #ffffff #8a929c', 'Blush #f2d8d2 #fff8f6 #c99a92', 'Slate #74808e #d8e0e8 #465260', 'Cocoa #7a5a44 #d8c0a8 #46301f'],
  elephant: ['Charcoal #4c4c50 #8a888c #2c2c30', 'Red clay #a3684c #cfa08a #6a3a24', 'Blue gray #74849a #b8c6d6 #4a586c', 'Sand #cbb490 #efe2cc #8f7a56', 'Silver #b0b2b8 #dcdde2 #7a7c84'],
  lion: ['Golden #d8a44a #fff0cc #8a4f18', 'Chestnut #a0602e #f0d2a8 #3a1c0c', 'Black mane #c9995a #f6e2bc #171110', 'Silver #b5b2ac #f4f2ee #5c5954', 'Red #b8562c #f6d6b4 #5c1f0c'],
  tiger: ['Snow #fbfaf7 #ffffff #8f7a68', 'Strawberry #e6b494 #fff6ee #9a4a34', 'Black #2a2624 #5c524c #d08a3a', 'Cocoa #8a5430 #f0d8bc #2a140a', 'Silver #b0b4bc #f6f7f9 #2a2d34'],
  dragon: ['Crimson #a81c2c #ffd09a #4c0812', 'Sapphire #1f4aa8 #bcd8ff #0c1f58', 'Emerald #1f8a44 #dcffc8 #0c4420', 'Amethyst #6a2fa0 #ecccff #330f58', 'Obsidian #24222a #8a8494 #0f0e13'],
  mouse: ['Chocolate #5c3a28 #cfae90 #33200f', 'Champagne #e8cfa8 #fffaf0 #b8986a', 'Blue #7784a0 #e6ebf4 #4c5872', 'Black #28252a #625c64 #141216', 'Cinnamon #c07a44 #fff0de #85481e'],
  duck: ['Chocolate #5c3c28 #d8b890 #33200f', 'Blue Swedish #6f7f98 #ffffff #445268', 'Buff #e0b878 #fff4de #ac8040', 'Cayuga green #1f4a38 #4f8a6c #0f2c20', 'Silver #b4b8be #ffffff #2f6a5a'],
  donkey: ['Chocolate #54382a #e0ccb8 #2c1b12', 'Rose roan #b0908a #f6eae6 #6a4c48', 'Black #2a2728 #b5aeac #131112', 'Sorrel #b0683a #f6e2cc #6c3414', 'Ivory #f2e8d8 #ffffff #c0aa88'],
  beaver: ['Chestnut #8a4a22 #cf9a6a #4a220c', 'Black #2c2625 #6c605a #151110', 'Silver #94938f #d8d6d2 #55544f', 'Blonde #e0c48c #fff6de #a3834a', 'Ginger #b8652a #efb888 #6c3410'],
  badger: ['Ginger #b8733a #fff2e0 #5c2c0c', 'Silver #b5b8bc #ffffff #3a3d42', 'Chocolate #5c3c2a #f0dcc8 #2c180d', 'Cream #efe2cc #ffffff #8f7448', 'Slate #5a6474 #eef2f6 #242c38'],
  meerkat: ['Red sand #c9783c #fff0da #6a3212', 'Silver #a9a8a4 #f6f5f2 #55544f', 'Chocolate #68452e #d8bc9c #2f1c10', 'Golden #dfae4c #fff4d4 #8a6018', 'Dusk #7f7690 #efeaf6 #453c54'],
  chinchilla: ['Standard gray #7f8590 #ffffff #4c525c', 'Ebony #1f1f22 #33333a #0f0f11', 'White #f6f6f5 #ffffff #c4c6cc', 'Brown velvet #7a5a44 #fff4e6 #452e20', 'Blue diamond #6f86b0 #eaf0fa #43587e'],
  frog: ['Sky blue #4fb0e0 #eaf8ff #1f6a9a', 'Lemon #f0d838 #fffbd0 #b5921a', 'Strawberry #e0303a #3f6ad0 #8a0f1c', 'Mint #7fe0b0 #f2fff6 #37a074', 'Midnight #243048 #6a7c9c #10182a'],
  monkey: ['Golden #e0a23a #fff2cc #94601a', 'Red howler #a84420 #e6a070 #5c1c0a', 'Silver #a8a8a6 #f2f2f0 #5c5c5a', 'Chocolate #553624 #c9a27c #2c190e', 'Cream #efdfc0 #fffaf0 #b5945e'],
  zebra: ['Chestnut #f8f1e6 #ffffff #6f3618', 'Blue #f4f7fb #ffffff #2a4470', 'Cocoa #f2e6d4 #ffffff #4a2c1a', 'Silver #ffffff #ffffff #84868e', 'Plum #f8f2f8 #ffffff #4c2450'],
  kangaroo: ['Ginger #cf7a3a #fff2de #8a4214', 'Blue gray #76828f #eef2f6 #4a5460', 'Sand #dcb984 #fff6e4 #a27e48', 'Chocolate #5a3826 #d8b898 #301c10', 'Black #2c292a #948c88 #141213'],
  sloth: ['Honey #d8ae6a #fff2d6 #8f682c', 'Cocoa #5c402e #cdb294 #2c1c12', 'Silver #a3a39e #f0f0ec #55554f', 'Ginger #b86c3a #f6d6b4 #6a3412', 'Fern #5f7a40 #d4deb0 #33461f'],
  owl: ['Rufous #a8512a #f3d8bc #54200c', 'Silver #a6aab2 #f4f6f8 #484c56', 'Chocolate #553a28 #cfb28e #281810', 'Golden #dcae56 #fff6dc #8a6220', 'Dusk #5c5674 #d8d4e8 #2c2842'],
  flamingo: ['Scarlet #f03a34 #ff9a86 #241416', 'Blush #ffe4e4 #ffffff #f08aa0', 'Coral #ff8a70 #ffd4c4 #a83a3a', 'Lilac #d8b0e8 #f8ecff #6a3a7c', 'Snow #fbf7f5 #ffffff #f0a0a8'],
  bear: ['Cinnamon #a8622e #dca878 #5c2c10', 'Honey #d8a652 #fff0cc #8f641f', 'Glacier blue #6c7c90 #c8d6e4 #3c4a5c', 'Cream #efe0c0 #fffaf0 #bda070', 'Chocolate #4c2f20 #94704e #28160c'],
  crocodile: ['Emerald #2f7a44 #e4ecb0 #153f20', 'Golden #cfa53c #fff0b8 #84601a', 'Slate #566270 #cfd8e0 #2c3642', 'Rust #94502c #f0d0a4 #4a2210', 'Black #26282a #8a8c84 #121314'],
  cheetah: ['Red #d88a44 #fff0da #4a1c0a', 'Silver #c4c6ca #ffffff #33353c', 'Cream #f6e8cc #ffffff #a8855a', 'Black #2a2727 #5a5452 #0f0d0d', 'Strawberry #ecc0a0 #fff6ee #94503a'],
  giraffe: ['Golden #f6d88a #fffaea #b5741c', 'Black #f0e2c4 #fffaf0 #2a211c', 'Chestnut #f6e4c4 #fffaf0 #7a2f14', 'Honey #fff0cf #ffffff #cf9a48', 'Silver #f2f2f0 #ffffff #83858c'],
  axolotl: ['Copper #b5704a #f0d0b0 #8a3a34', 'Piebald #fbeeee #ffffff #2c2c34', 'Mint #b8ecd4 #f4fffa #3fae8a', 'Sky #a8d4f0 #f2faff #4a7ae0', 'Coral #ff9a86 #ffe0d6 #e0405a'],
  hippo: ['Mud brown #6a4c3c #b5927c #3f2a1e', 'Violet #7c6a94 #c9b8dc #4c3f64', 'Slate #5c6672 #a8b2be #363f4a', 'Coral #d8846e #f8cabc #9c4c3a', 'Sand #c2a882 #ecdcc2 #8a7250'],
  snowleopard: ['Golden #e0b464 #fff4d8 #3c2410', 'Blue #94a6bc #f2f7fb #2a3850', 'Cocoa #8a6448 #efdcc4 #33200f', 'Rose #e8c4bc #fff6f4 #6a3c3a', 'Ivory #fbf8f0 #ffffff #94846c'],
  rhino: ['Charcoal #454549 #77777c #27272a', 'Red clay #9c6044 #cf9c82 #62341f', 'Blue steel #6a7c94 #aebfd2 #42526a', 'Sand #c4ab80 #eadcbe #8a7348', 'Silver #b4b6bb #dfe0e4 #7c7e86'],
  unicorn: ['Midnight #262a56 #6a72b0 #a8b8ff', 'Mint #c4f2dc #f4fffa #4fc09a', 'Lavender #d8c8f6 #faf6ff #9a74e0', 'Honey #fbe0a0 #fffaea #e0a03a', 'Sky #c0e0fb #f6fbff #4f94e0'],
  phoenix: ['Ruby #b81c34 #ffb0a0 #ff5a5a', 'Emerald #1c9a64 #d0ffd8 #8affb0', 'Royal purple #5c2fa8 #e6ccff #c48aff', 'Ash #56545c #cfccd4 #ff8a4a', 'Rose gold #e09a86 #ffece0 #ff7a8a'],
};
// breeds that come in colors of their own
const OWN = {
  'bunny.harlequin': ['Blue and fawn #e2bb8c #f2dcba #66758c', 'Chocolate and orange #dd9450 #ecb87c #4a2a18', 'Lilac and cream #f0dcbc #fbf0de #a08fa4', 'Magpie black #f6f3ec #ffffff #222025', 'Magpie blue #f2f2ef #ffffff #64748e', 'Tri-color #f8efe0 #ffffff #a8521c'],
  'bunny.himalayan': ['Chocolate points #fbf7f0 #ffffff #5f3a24', 'Blue points #fbfaf8 #ffffff #66748c', 'Lilac points #fbf8f6 #ffffff #a592a4', 'Orange points #fffaf0 #ffffff #c9813a'],
  'dog.dalmatian': ['Liver spots #f8f4ee #ffffff #5c3020', 'Lemon spots #fffaf0 #ffffff #d8a850', 'Blue spots #f6f7f9 #ffffff #66748a', 'Orange spots #fbf5ee #ffffff #b8632a'],
  'dog.husky': ['Red #b06a42 #ffffff #6a3018', 'Black #2a2b30 #ffffff #131418', 'Snow #f6f4ef #ffffff #d8d2c6', 'Silver #a6acb8 #ffffff #565c68', 'Agouti #7a6c5c #f2e8d8 #2c241c'],
  'dog.poodle': ['Black #2a282b #454247 #161417', 'Apricot #e0ab74 #f8dcb8 #bf8448', 'Red #a8542c #d89468 #743012', 'Silver #b0b3b8 #e8eaed #82858c', 'Chocolate #54321f #8a6244 #2f190d'],
  'cat.siamese': ['Chocolate point #f2e6d0 #fbf5ea #6f4630', 'Blue point #e6e6e6 #f6f7f8 #5f6b7c', 'Lilac point #f3ece8 #fdfaf8 #a8959c', 'Flame point #fbf0de #fffaf2 #cf7a34'],
  'cat.bengal': ['Snow #efe6d6 #ffffff #6f5844', 'Silver #c2c5ca #ffffff #24262b', 'Charcoal #6c655e #d8d0c4 #171412', 'Blue #94a0ae #eef1f4 #465264'],
  'hamster.sapphire': ['Sapphire #6f86b4 #eaf0fa #3c5284', 'Pearl #f0f1f4 #ffffff #9aa2b4', 'Mandarin #e08a3c #fff2de #a04f14', 'Storm #4f5668 #c4cad8 #2a303f'],
  'calf.holstein': ['Red and white #fbf7f0 #f6d8ca #8f3a18', 'Blue and white #f8f9fb #f4dcd4 #56657c', 'Chocolate and white #fbf6ee #f4d8c8 #4c2c1c', 'Gold and white #fffaf0 #f8dccb #c08a3a'],
  'penguin.fairy': ['Sky #74b0e0 #ffffff #a8cdf0', 'Indigo #3a3f94 #ffffff #6a70c8', 'Teal #2f9494 #ffffff #6cc4c0', 'Lavender #948ac8 #ffffff #c0b8ec'],
  'axolotl.leucistic': ['Albino #fff4f0 #ffffff #ff9aa8', 'Peach #ffd0ac #fff2e4 #ff7a5a', 'Bubblegum #ff9ac4 #ffe4f0 #e0307a', 'Lilac #dcc8f4 #f8f2ff #9a5ae0'],
};
// the first mystery skins, the same for every animal. Nobody can find them any more, but pets that have one keep it. n: see SKIN_FX in pet.js
export const MYSTERY = {
  candy:   { n: 1,  name: 'Candy Swirl',   rar: 'rare', w: 15, look: ['#ffb0cf', '#fff4f8', '#8fe8cf', '#d83a7a'], line: 'Pink and mint, like a lollipop' },
  blossom: { n: 2,  name: 'Cherry Blossom', rar: 'rare', w: 15, look: ['#ffd8e2', '#fff6f8', '#e0688c', '#a8305a'], line: 'Pink, with petals all over' },
  ocean:   { n: 3,  name: 'Deep Ocean',    rar: 'rare', w: 15, look: ['#1c78b0', '#bff0f4', '#0c4474', '#2ad0e0'], line: 'Light ripples across it, like under water' },
  frost:   { n: 4,  name: 'Frostbite',     rar: 'rare', w: 15, look: ['#bfe4fa', '#ffffff', '#6fb4e8', '#3a8ae0'], line: 'Covered in sparkling ice' },
  ember:   { n: 5,  name: 'Ember',         rar: 'epic', w: 7,  look: ['#2c1c1a', '#4a2418', '#ff6a1a', '#ff8a2a'], line: 'Black coal with glowing cracks' },
  thunder: { n: 6,  name: 'Thunderstorm',  rar: 'epic', w: 7,  look: ['#2c3454', '#56608c', '#ffe45a', '#ffe45a'], line: 'Lightning flashes over it' },
  aurora:  { n: 7,  name: 'Northern Lights', rar: 'epic', w: 7, look: ['#1c4a5a', '#5fe0b4', '#8a5ae0', '#5affc0'], line: 'Waves of green and purple light' },
  moon:    { n: 8,  name: 'Moonlight',     rar: 'epic', w: 7,  look: ['#c4ccdc', '#ffffff', '#8a94b4', '#8ab0ff'], line: 'Silver, with a soft glow' },
  galaxy:  { n: 9,  name: 'Galaxy',        rar: 'legendary', w: 3, look: ['#2a1a5c', '#5a3aa0', '#c48aff', '#e0b0ff'], line: 'A sky full of stars' },
  golden:  { n: 10, name: 'Solid Gold',    rar: 'legendary', w: 3, look: ['#e0a52c', '#fff0b4', '#a86a10', '#8a5a10'], line: 'Shining gold from nose to tail' },
  shadow:  { n: 11, name: 'Shadow',        rar: 'legendary', w: 3, look: ['#1a161f', '#2e2638', '#8a4aff', '#b06aff'], line: 'Dark as night, with a purple glow' },
  opal:    { n: 12, name: 'Rainbow Opal',  rar: 'legendary', w: 3, look: ['#f2eefc', '#ffffff', '#ffb0e0', '#5ac8ff'], line: 'Every color at once' },
};
export const SKIN_PRICE = 300, DRAW_PRICE = 1200, VIP_DRAW = 4000; // one natural color, one draw, and one draw on VIP Island
const IDS = ['sa', 'sb', 'sc', 'sd', 'se', 'sf', 'sg', 'sh'], SHARED = {}, BOOK = {};
const lum = h => (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11) / 255;
// the natural colors of one breed. White animals with dark markings stay white: their markings change color instead.
function shades(sp, breed) {
  const key = sp + '.' + breed; if (SHARED[key]) return SHARED[key]; const b = BREEDS[sp]?.[breed]; if (!b) return []; const own = OWN[key], [f, l, a] = b[2], white = !own && lum(f) > 0.86 && lum(a) < 0.5;
  return (SHARED[key] = (own || SHADES[sp] || []).map((t, i) => { const m = t.match(/^(.*) (#\w{6}) (#\w{6}) (#\w{6})$/); let [, name, fur, belly, acc] = m; if (white) { const dark = lum(fur) < 0.62 ? fur : acc; acc = lum(dark) < 0.7 ? dark : fur; fur = f; belly = l; name += b[1].points ? ' points' : b[3] === 'spots' ? ' spots' : ' and white'; } return { id: IDS[i], name, look: [fur, belly, acc, b[2][3]] }; }).filter(s => Math.abs(lum(s.look[0]) - lum(f)) + Math.abs(lum(s.look[2]) - lum(a)) > 0.01));
}
// this animal's own skins from the skin book: { real: […], myst: […] }
const RAR = ['rare', 'rare', 'epic', 'epic', 'legendary', 'legendary'];
function book(sp) {
  if (BOOK[sp]) return BOOK[sp]; const read = (text, pre, arts, base, rar) => (text || '').split(';').filter(Boolean).map((t, i) => { const [name, art, a, b, c] = t.split(','); return { id: pre + 'abcdefghijkl'[i], name, n: base + arts.indexOf(art), rar: rar(i), look: ['#' + a, '#' + b, '#' + c, pre === 'm' ? '#' + c : ''] }; });
  return (BOOK[sp] = { real: read(REAL[sp], 'r', REAL_ART, 100, () => 'uncommon'), myst: read(MYST[sp], 'm', MYST_ART, 50, i => RAR[i] || 'rare') });
}
const old = id => Object.hasOwn(MYSTERY, id), drawn = (sp, id) => (typeof id !== 'string' ? null : old(id) ? MYSTERY[id] : /^[rm][a-l]$/.test(id) ? book(sp)[id[0] === 'r' ? 'real' : 'myst'].find(s => s.id === id) : null);
export const isMystery = id => old(id) || /^m[a-l]$/.test(id);
export const naturals = (sp, breed) => [{ id: 'classic', name: 'Classic', look: BREEDS[sp][breed][2] }, ...shades(sp, breed)];
export const coats = sp => book(sp).real;
export const mysteries = (sp, have = []) => [...book(sp).myst, ...Object.entries(MYSTERY).filter(([k]) => have.includes(k)).map(([id, m]) => ({ id, ...m }))];
// the number of a skin's drawing (0 = no drawing, only colors)
export const skinNo = (sp, id) => drawn(sp, id)?.n || 0;
export const rarOf = (sp, id) => drawn(sp, id)?.rar || 'common';
export const isLegend = p => !!p && p.stage >= 7 && [...(p.skins || []), p.look?.skin].some(k => k && rarOf(p.species, k) === 'legendary');
const find = (sp, breed, id) => drawn(sp, id) || naturals(sp, breed).find(s => s.id === id);
export const okSkin = (sp, breed, id) => !!BREEDS[sp]?.[breed] && typeof id === 'string' && !!find(sp, breed, id);
export const skinName = (sp, breed, id) => find(sp, breed, id)?.name || '';
// the part of a pet's look that a skin sets
export function skinLook(sp, breed, id) { const s = find(sp, breed, id) || naturals(sp, breed)[0], [fur, belly, accent, eyes] = s.look, art = !!drawn(sp, id); return { fur, belly, accent, eyes: eyes || BREEDS[sp][breed][2][3], pattern: art ? 'none' : BREEDS[sp][breed][3] || 'none', skin: art ? id : '' }; }
// which natural color a new Evo turns out to be
export const rollShade = (sp, breed, r = Math.random()) => { const l = naturals(sp, breed); return l[Math.floor(r * l.length)].id; };
// a skin this pet does not have yet: out of 100 draws about this many are a real skin, rare, epic or legendary. vip: the machine on VIP Island
export const ODDS = { home: { real: 50, rare: 28, epic: 15, legendary: 7 }, vip: { real: 0, rare: 45, epic: 35, legendary: 20 } };
export function drawPool(sp, breed, have, vip) {
  const left = l => l.map(s => s.id).filter(id => !have.includes(id)), by = r => left(book(sp).myst.filter(s => s.rar === r)), pool = { real: left([...coats(sp), ...naturals(sp, breed)]), rare: by('rare'), epic: by('epic'), legendary: by('legendary') };
  return Object.entries(pool).filter(([k, l]) => l.length && ODDS[vip ? 'vip' : 'home'][k]).map(([k, l]) => ({ k, l, w: ODDS[vip ? 'vip' : 'home'][k] }));
}
export function drawSkin(sp, breed, have, vip, rnd = Math.random) { const g = drawPool(sp, breed, have, vip); let x = rnd() * g.reduce((a, q) => a + q.w, 0); for (const q of g) { if (x < q.w) return q.l[Math.floor(rnd() * q.l.length)]; x -= q.w; } return g.length ? g[0].l[0] : ''; }
export const skinCount = (sp, breed) => naturals(sp, breed).length + coats(sp).length + book(sp).myst.length;
export const ALL_SKINS = [REAL, MYST].reduce((a, o) => a + Object.values(o).reduce((b, t) => b + t.split(';').length, 0), 0);
