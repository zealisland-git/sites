// What accessories do. Each one has a short description, and many of them really work: against rain, cold, hail or sun,
// for running, sleeping, school, tricks and jobs, or to slow down a need. The words for the effects are made from the numbers.
import { WEAR } from './data.js';

// wet, warm, hard, shade: how much of the needs' drop it stops in rain, in snow and cold, in hail and in sun (percent)
// hot: how hot it makes a pet in the sun (warm things are hot too). 50 or more is too hot, and needs drop faster
// run, rest, school, trick, job, coin: percent more. food, bath, sleep, love: that need drops this much slower, in percent
const G = {
  // head
  party: ['For birthdays and good news.', { love: 8 }], ballcap: ['The brim keeps the sun out of your eyes.', { shade: 25 }], straw: ['A wide brim for hot days.', { shade: 40 }], bucketh: ['Good against sun and a little rain.', { shade: 25, wet: 15 }],
  beret: ['Every artist needs one.', { job: 4 }], hairbow: ['A big bow that gets a lot of cuddles.', { love: 10 }], beanie: ['Knitted, with a soft pom-pom.', { warm: 30 }], bowler: ['Smart enough for the office.', { job: 4 }],
  sailor: ['Salt water runs right off it.', { wet: 20 }], snowcap: ['Pulled down over the ears.', { warm: 35 }], flowers: ['Fresh flowers from the meadow.', { love: 10 }], safari: ['Made for walking under a hot sun.', { shade: 40, run: 3 }],
  grad: ['For pets who do their homework.', { school: 10 }], chef: ['Nobody works hungry in this hat.', { job: 6 }], bunnyears: ['Makes you want to hop.', { trick: 8 }], catears: ['Light paws, quiet steps.', { run: 4 }], bearears: ['Bears sleep very well.', { rest: 10 }],
  cowboy: ['Wide brim, long shadow.', { shade: 35 }], starband: ['Picks up signals from the stars.', { school: 6 }], propeller: ['It spins when you run.', { run: 6 }], antlers: ['Ready for a winter gallop.', { run: 6 }], tophat: ['People pay a pet in a top hat well.', { coin: 2 }],
  shroomhat: ['Rain drips off the edge.', { wet: 35, shade: 25 }], pirate: ['Finds coins where others find sand.', { coin: 2 }], berryhat: ['Smells like dessert.', { food: 10 }], froghat: ['Frogs love the rain.', { wet: 40 }], phones: ['Music helps with every trick.', { trick: 10 }],
  laurel: ['For winners, and for those about to win.', { run: 6 }], witch: ['Knows a trick or two.', { trick: 10, shade: 20 }], viking: ['Hail? What hail?', { hard: 80 }], cakehat: ['You can look, but you can’t eat it.', { food: 12 }], wizard: ['Full of old wisdom.', { school: 12 }], moonpin: ['Brings sweet dreams.', { rest: 15 }],
  tiara: ['A little sparkle goes a long way.', { love: 15, coin: 2 }], imphorns: ['For cheeky tricks.', { trick: 14 }], unihorn: ['Runs on pure imagination.', { run: 8, love: 8 }], knight: ['Solid steel from top to chin.', { hard: 100, hot: 30 }], halohat: ['Keeps a pet calm and kind.', { love: 25 }], crown: ['Everyone pays a king or queen more.', { coin: 4 }],
  astro: ['No weather gets in at all.', { wet: 60, hard: 100, warm: 40 }], icecrown: ['Stays cold, even in summer.', { shade: 50 }], firecrown: ['A warm glow around your ears.', { warm: 80 }], dragonhood: ['Thick scales and a warm lining.', { hard: 80, warm: 60 }], starcrown: ['Wishes come true more often.', { coin: 6, trick: 10 }], galaxcrown: ['A whole galaxy to learn from.', { coin: 7, school: 15 }],
  earmuffs: ['Two warm, fluffy ear covers.', { warm: 35 }], trapper: ['Fur-lined flaps for the coldest days.', { warm: 55 }], elfhat: ['Elves are quick and busy workers.', { job: 8, warm: 20 }], treehat: ['The smallest Christmas tree in town.', { love: 20, warm: 20 }], northstar: ['Always shows the way home.', { coin: 7, run: 8, warm: 40 }],
  // face
  glasses: ['Every letter is sharp now.', { school: 6 }], tache: ['Looks very grown-up at work.', { job: 4 }], eyepatch: ['Arrr, treasure!', { coin: 1 }], threedee: ['Everything looks closer.', { trick: 4 }], shades: ['The sun can’t bother you.', { shade: 35 }], heartspecs: ['See the world with love.', { love: 12 }],
  goggles: ['Keeps rain and dust out.', { wet: 20, run: 3 }], heromask: ['Heroes are faster when nobody knows them.', { run: 5 }], starry: ['For future stars of the stage.', { trick: 8 }], monocle: ['Reads the small print.', { job: 6 }], snorkel: ['Breathe easy in the heaviest rain.', { wet: 35 }], ski: ['Clear view in snow and hail.', { warm: 20, hard: 30 }],
  mothmask: ['Moths never get lost at night.', { rest: 12, trick: 6 }], visor: ['Shows hints in the corner.', { school: 12, shade: 30 }], gemspecs: ['Spots every lost coin.', { coin: 4 }], rednose: ['Lights the way in any snowstorm.', { warm: 20, love: 15 }],
  // neck
  bandana: ['Wipe your face, carry on.', { bath: 8 }], bowtie: ['Dressed for the job.', { job: 4 }], ribbon: ['Soft, shiny and sweet.', { love: 8 }], bell: ['Everyone hears you coming for a cuddle.', { love: 8 }], tie: ['Means business.', { job: 5 }], cowbell: ['Dinner time is easy to remember.', { food: 8 }], scarf: ['Wool, wrapped round twice.', { warm: 35 }], lei: ['A holiday around your neck.', { shade: 15, love: 6 }],
  ivy: ['Fresh air, all day long.', { bath: 10 }], ruff: ['Head up, chest out, take a bow.', { trick: 8 }], spikes: ['Nobody pushes in front of you.', { run: 4 }], medal: ['Earned by running.', { run: 6 }], locket: ['A picture of you is inside.', { love: 15 }], pearls: ['Good customers notice pearls.', { job: 6 }], camera: ['Photos sell for a little extra.', { coin: 2 }], starpend: ['A tiny star for big plans.', { school: 8 }],
  rainscarf: ['Seven colors, all of them warm.', { warm: 45, love: 8 }], sapphire: ['Cool blue, like deep water.', { shade: 30, coin: 2 }], sunpend: ['Holds a little sunshine for cold days.', { warm: 70 }], moonpend: ['Moonlight for deep sleep.', { rest: 25, sleep: 10 }],
  candyscarf: ['Striped, woolly and a little bit minty.', { warm: 40 }], wreath: ['Smells of the winter forest.', { bath: 12 }], twinkle: ['Hard to feel sad near fairy lights.', { love: 22 }],
  // clothes
  tee: ['Light and easy.', { shade: 10 }], dotty: ['A happy little shirt.', { love: 6 }], camo: ['Dirt doesn’t show on it.', { bath: 12 }], marine: ['Made for wet decks.', { wet: 25 }], denim: ['Tough enough for any job.', { job: 6 }], flannel: ['Soft, thick and cosy.', { warm: 35 }], sweater: ['Knitted with love.', { warm: 45, love: 6 }], leafy: ['Cool and airy.', { shade: 25 }],
  raincoat: ['Not one drop gets through.', { wet: 100, hot: 70 }], hoodie: ['Pull up the hood and you’re fine.', { warm: 40, wet: 15 }], pajamas: ['The softest way to fall asleep.', { rest: 50 }], aloha: ['Made for the beach.', { shade: 30 }], tutu: ['Made for spinning.', { trick: 12 }], rainbow: ['Cheers up everyone, you too.', { love: 15 }],
  herosuit: ['Fast, smart and a bit tight.', { run: 10 }], tux: ['For well-paid evenings.', { job: 12 }], royal: ['Heavy velvet with a warm collar.', { coin: 4, warm: 50 }], galaxy: ['The same comfy temperature in all of space.', { wet: 50, warm: 50, shade: 50, hot: -50 }], jumper: ['Thick wool with a ring of snowflakes.', { warm: 55 }], parka: ['Puffy and warm from neck to tail.', { warm: 100, hot: 20 }],
  // back
  balloon: ['Makes every step lighter.', { run: 3 }], pack: ['Books, pencils and a snack.', { school: 10 }], umbrella: ['Keeps off the rain, and the hail too.', { wet: 100, hard: 60 }], kite: ['Catches the wind behind you.', { run: 5 }], teddypack: ['A friend to hug anywhere.', { love: 12 }], cape: ['Swoosh!', { run: 5 }], shellpack: ['Nothing that falls from the sky gets in.', { hard: 70, wet: 25 }],
  balloons: ['Up, up and a little bit faster.', { run: 5 }], guitar: ['Play for a few coins on the way.', { coin: 2 }], quiver: ['A steady eye for every target.', { trick: 10 }], surfboard: ['Water is your friend.', { wet: 40 }], broom: ['Quick, and it sweeps too.', { run: 6, bath: 6 }], beewings: ['Busy as a bee.', { job: 10 }], bwings: ['Light as a summer breeze.', { run: 8, shade: 15 }], royalcape: ['Long, red and warm.', { coin: 3, warm: 30 }],
  fairy: ['A pinch of magic in every trick.', { trick: 14 }], batwings: ['Wrap them round you and sleep.', { rest: 20 }], angel: ['Soft feathers, kind heart.', { love: 20, run: 6 }], jetpack: ['Handle with care.', { run: 14 }], rocketpack: ['3, 2, 1, gone!', { run: 18 }], drakewings: ['A dragon never feels the cold.', { warm: 60, run: 8 }], starcape: ['Woven from a quiet night.', { rest: 25, coin: 4 }], firewings: ['Burning bright, always warm.', { warm: 100, run: 12 }], icewings: ['A cool breeze wherever you go.', { shade: 50, run: 12 }],
  giftsack: ['Giving things away makes you happy.', { love: 14, coin: 1 }], snowcape: ['Made of fresh snow, and still warm.', { warm: 80, run: 6 }],
  // feet
  socks: ['Warm toes, happy pet.', { warm: 20 }], warmers: ['For cold legs and dance class.', { warm: 25, trick: 4 }], wellies: ['Jump in every puddle.', { wet: 45, bath: 6 }], kicks: ['Made for running.', { run: 6 }], bunnyslip: ['So soft you want a nap.', { rest: 12 }], anklets: ['Jingle on the beat.', { trick: 8 }], petalcuffs: ['Leaves a trail of good smells.', { bath: 12 }], skates: ['Glide instead of walk.', { run: 8 }],
  cloudshoes: ['Like walking on nothing.', { run: 8, sleep: 8 }], goldboots: ['Every step sounds like money.', { coin: 3 }], jetboots: ['Small jets in the heels.', { run: 14 }], starboots: ['Run like a shooting star.', { run: 18 }], snowboots: ['Thick soles and a fluffy edge.', { warm: 40, wet: 20 }],
  // tail
  tailbow: ['Wag and it waves.', { love: 6 }], tailflower: ['One flower, always fresh.', { bath: 8 }], tailribbon: ['Draws circles when you spin.', { trick: 5 }], tailbells: ['Rings when you are happy.', { love: 8 }], tailring: ['Pure gold, very lucky.', { coin: 1 }], tailplume: ['Balances every jump.', { trick: 8 }], tailstar: ['Points to the good jobs.', { job: 8 }], tailgem: ['Worth a lot, and it shows.', { coin: 3 }], taillamp: ['A small light for late study.', { school: 12 }], tailflame: ['A warm campfire that follows you.', { warm: 60 }],
  tailbaub: ['Shiny, round and full of cheer.', { love: 8 }], candytail: ['Sweet, but please don’t lick it.', { food: 15 }],
  // from VIP Island
  emperor: ['Only one animal in a thousand owns one.', { coin: 9, job: 10, love: 15 }], diadem: ['Thirteen diamonds, all real.', { coin: 7, love: 20 }], plume: ['Feathers that never burn out.', { warm: 70, run: 10 }], goldmask: ['Who could it be?', { trick: 18, coin: 3 }], diaspecs: ['See everything, in every color.', { school: 18, coin: 4 }],
  rubycollar: ['Glows when your pet is happy.', { love: 30, coin: 3 }], goldchain: ['Heavy, loud and proud.', { coin: 5, job: 8 }], goldsuit: ['Woven from real gold thread.', { coin: 6, hard: 60 }], velvetrobe: ['The softest cloth in the world.', { rest: 30, warm: 50 }], auroragown: ['The northern lights, sewn into a dress.', { trick: 20, warm: 60 }],
  empcape: ['Trimmed with snow-white wool.', { warm: 70, coin: 5 }], goldwings: ['They shine like the morning sun.', { run: 16, coin: 5 }], diawings: ['They ring like bells in the wind.', { run: 20, trick: 15, coin: 5 }], rubyshoes: ['Click your heels together!', { run: 12, trick: 10 }], diaboots: ['They leave sparkling footprints.', { run: 16, coin: 4, wet: 40 }],
  diaring: ['It catches every bit of light.', { coin: 4 }], comettail: ['A little comet that stayed.', { run: 12, coin: 4, school: 8 }],
};
const CAP = { run: 40, rest: 100, school: 40, trick: 40, job: 35, coin: 15, food: 50, bath: 50, sleep: 50, love: 50, wet: 100, warm: 100, hard: 100, shade: 60 };
const TEXT = {
  wet: n => (n >= 100 ? 'Rain: needs stop dropping' : `Rain: needs drop ${n}% slower`), warm: n => (n >= 100 ? 'Snow and cold: needs stop dropping' : `Snow and cold: needs drop ${n}% slower`), hard: n => (n >= 100 ? 'Hail: needs stop dropping' : `Hail: needs drop ${n}% slower`), shade: n => `Sun: needs drop ${n}% slower`,
  run: n => `Runs ${n}% faster`, rest: n => `Sleeps ${n}% faster`, school: n => `Classes pay ${n}% more`, trick: n => `Trick lessons pay ${n}% more`, job: n => `Jobs pay ${n}% more`, coin: n => `Earns ${n}% more from everything`,
  food: n => `Food drops ${n}% slower`, bath: n => `Bath drops ${n}% slower`, sleep: n => `Sleep drops ${n}% slower`, love: n => `Love drops ${n}% slower`,
};
export const about = id => (G[id] ? G[id][0] : '');
const heatOf = e => (e.warm || 0) * 0.6 + (e.hot || 0) - (e.shade || 0);
// what it does, in words
export const does = id => { const e = G[id] ? G[id][1] : {}; return [...Object.keys(TEXT).filter(k => e[k]).map(k => TEXT[k](e[k])), ...(heatOf(e) >= 50 ? ['Too hot in the sun: needs drop faster'] : [])]; };

const memo = new WeakMap();
// everything one pet's outfit adds up to
export function gear(p) {
  const key = Object.values(p.wear).join(), m = memo.get(p); if (m && m.key === key) return m.g; const g = { hot: 0 }; for (const k in CAP) g[k] = 0;
  for (const id of Object.values(p.wear)) { const e = G[id] && WEAR[id] ? G[id][1] : {}; for (const k in e) g[k] += e[k]; } g.heat = heatOf(g); for (const k in CAP) g[k] = Math.min(CAP[k], g[k]); memo.set(p, { key, g }); return g;
}
export const more = (p, k) => 1 + gear(p)[k] / 100; // 1.1 = 10% more

// ---- weather ------------------------------------------------------------------------------------
// wx: '' (indoors, at night or cloudy), 'sun', 'rain', 'snow', 'cold' (snow on the ground) or 'hail'
const STOPS = { rain: 'wet', snow: 'warm', cold: 'warm', hail: 'hard' }, HARM = { rain: ['bath', 1.8], snow: ['food', 1.5], cold: ['food', 1.3], hail: ['love', 1.8] };
const cool = g => Math.min(CAP.shade, Math.max(0, -g.heat)); // shade, minus what the warm clothes undo
export const tooHot = (p, wx) => wx === 'sun' && gear(p).heat >= 50;
// how fast one need drops (1 = as usual)
export function drop(p, need, wx) {
  const g = gear(p); let m = 1 - g[need] / 100; if (!wx) return m;
  if (wx === 'sun') return m * (g.heat >= 50 ? 1.7 : 1 - cool(g) / 100);
  const s = g[STOPS[wx]] / 100, [k, x] = HARM[wx]; if (k === need) m *= 1 + (x - 1) * (1 - s); return m * (1 - s);
}
const NOW = { rain: 'It is raining', snow: 'It is snowing', cold: 'It is cold', hail: 'It is hailing', sun: 'It is sunny' }, BAD = { rain: 'Bath drops faster', snow: 'Food drops faster', cold: 'Food drops a bit faster', hail: 'Love drops faster' }, TRY = { rain: 'A raincoat or an umbrella would help.', snow: 'Warm clothes would help.', cold: 'Warm clothes would help.', hail: 'A helmet or an umbrella would help.' };
// what the weather does to this pet: { tone: 'good' | 'bad' | '', text }
export function weatherText(p, wx) {
  if (!wx) return null; const g = gear(p), hit = Object.values(p.wear).filter(id => { const e = G[id][1]; return wx === 'sun' ? heatOf(e) > 0 : e[STOPS[wx]]; }).sort((a, b) => (wx === 'sun' ? heatOf(G[b][1]) - heatOf(G[a][1]) : G[b][1][STOPS[wx]] - G[a][1][STOPS[wx]]))[0], w = hit ? WEAR[hit].name.toLowerCase() : '';
  if (wx === 'sun') return g.heat >= 50 ? { tone: 'bad', text: `${NOW.sun}, and ${p.name} is too hot in the ${w}. Needs drop faster.` } : cool(g) >= 10 ? { tone: 'good', text: `${NOW.sun}, and ${p.name} has good shade. Needs drop ${Math.round(cool(g))}% slower.` } : { tone: '', text: `${NOW.sun}. Nothing to worry about.` };
  const s = g[STOPS[wx]]; return s >= 100 ? { tone: 'good', text: `${NOW[wx]}, but thanks to the ${w}, ${p.name}’s needs don’t drop at all.` } : s >= 25 ? { tone: 'good', text: `${NOW[wx]}. Thanks to the ${w}, needs drop ${s}% slower.` } : { tone: 'bad', text: `${NOW[wx]}. ${BAD[wx]}. ${TRY[wx]}` };
}
export const ALL = Object.keys(G);
