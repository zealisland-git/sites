// The Supermarket: checkouts by the door, fruit and veg on the left, the cold counter on the right,
// long aisles of dry food and sweets at the back, a corner for bath things, and the storeroom where deliveries are sorted.
// Most things here are placed in real (scaled-up) units, so they keep their shape: see `w` below.
import T from './three.js';
import { app } from './app.js';
import { PLACES } from './data.js';
import { box, cyl, ball, grp, at, rot, sc, mat, glow, merge, rng } from './build.js';
import { phone } from './gfx.js';
import { M, sign, pot, lampMat } from './arch.js';
import { makeBuilding } from './building.js';
import { FOOD, FURN_MODEL } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';

// the plan; the building makes it K times bigger. The outside in town is just as big (SIZE in town.js)
const X = 14, Z0 = -11.2, ZM = -1, Z1 = 7.5, XS = 5, XC = 3, ZS = -6, K = 1.5;
const ROOM = {
  hall:    { r: [-XS, ZM, XS, Z1], floor: ['tile', '#d6d0c2'], lamp: [0, 3.2, 3, '#fff1dc', 15] },
  produce: { r: [-X, ZM, -XS, Z1], floor: ['stone', '#a89a84'], lamp: [-9.5, 3.2, 3.2, '#ffe6c0', 15] },
  fresh:   { r: [XS, ZM, X, Z1], floor: ['tile', '#c9d6d6'], lamp: [9.5, 3.2, 3.2, '#eef6ff', 15] },
  pantry:  { r: [-X, Z0, XC, ZM], floor: ['plank', '#8a6746'], lamp: [-5.5, 3.4, -6, '#ffd9a8', 17], follow: 1 },
  care:    { r: [XC, ZS, X, ZM], floor: ['tile', '#e2d8ea'], lamp: [8.5, 3.2, -3.5, '#fff0f4', 13] },
  store:   { r: [XC, Z0, X, ZS], floor: ['stone', '#8f8678'], lamp: [8.5, 3.2, -8.6, '#ffe2b0', 13] },
};
const WS = [['x', Z0, -X, X, 4.0, '#94654a'], ['z', -X, Z0, Z1, 3.2, '#a0674c'], ['z', X, Z0, Z1, 3.2, '#a0674c'], ['x', ZM, -X, X, 2.8, '#d8ccb4', [[0, 'hall', 'pantry']]], ['z', -XS, ZM, Z1, 2.8, '#bfcf9c', [[3.0, 'hall', 'produce']]], ['z', XS, ZM, Z1, 2.8, '#b4cfd2', [[3.0, 'hall', 'fresh']]], ['z', XC, Z0, ZM, 2.8, '#dcc8de', [[-3.5, 'pantry', 'care']]], ['x', ZS, XC, X, 2.8, '#b8a890', [[8.5, 'care', 'store']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, '#7d4f3a'], ['x', Z1 + 0.15, 1.5, X, 0.55, '#7d4f3a']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));
const FRUIT = ['apple', 'melon', 'banana', 'pear', 'strawberry', 'grapes', 'blueberry', 'orange', 'pineapple', 'coconut', 'cactuspear'], VEG = ['carrot', 'lettuce', 'broccoli', 'corncob', 'pumpkin', 'peas', 'bamboo', 'eucalyptus', 'leaves', 'clover', 'lily', 'wildshroom', 'chili'];
const MEALS = ['kibble', 'stew', 'sandwich', 'noodles', 'taco', 'rice'], CRUNCHY = ['biscuit', 'seeds', 'acorn', 'peanut', 'popcorn', 'twigs', 'oats'], SWEETS = ['honey', 'pancake', 'lolly', 'sugarcube', 'stardrops'];

const B3 = new T.Box3(), S3 = new T.Vector3(), C3 = new T.Vector3();
// a food model made to fit in a cube of side s, standing on the ground at its middle
export const fitFood = (id, s) => { const w = grp(FOOD[id]()); B3.setFromObject(w); B3.getSize(S3); B3.getCenter(C3); const k = s / Math.max(S3.x, S3.y, S3.z, 0.01); w.scale.setScalar(k); w.position.set(-C3.x * k, -B3.min.y * k, -C3.z * k); return grp(w); };
const metal = c => mat(c, { metalness: 0.8, roughness: 0.35 }), GLASS = () => mat('#d6eef4', { transparent: true, opacity: 0.2, roughness: 0.05 });
// a wooden crate full of one food
const crate = (id, w = 1.0, d = 0.72) => { const g = grp(box(w, 0.32, d, M.plank('#9a7448', 1), 0, 0.16, 0, 0), box(w - 0.12, 0.02, d - 0.12, '#4a3424', 0, 0.3, 0, 0)); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.add(rot(at(fitFood(id, 0.36), -w / 2 + (i + 0.5) * w / 2, 0.27 + ((i + j) % 2) * 0.05, -d / 2 + (j + 0.5) * d / 2), 0, (i * 3 + j) * 1.3, 0)); return g; };
const cart = () => { const m = metal('#a8adb2'); return grp(box(0.74, 0.5, 1.0, m, 0, 0.8, 0, 0), box(0.62, 0.02, 0.88, '#2c2f33', 0, 1.06, 0, 0), rot(cyl(0.03, 0.03, 0.76, '#c8402f', 0, 1.12, 0.56, 8), 0, 0, Math.PI / 2), ...[-1, 1].flatMap(sx => [-1, 1].map(sz => grp(box(0.03, 0.52, 0.03, m, sx * 0.3, 0.3, sz * 0.42, 0), rot(cyl(0.07, 0.07, 0.04, '#222', sx * 0.3, 0.07, sz * 0.42, 10), 0, 0, Math.PI / 2))))); };

export function makeMarket() {
  const B = makeBuilding({ key: 'market', hall: 'hall', rooms: ROOM, walls: WS, bounds: [-X, Z0, X, Z1], stand: new T.Vector3(0, 0, 6.2), trim: '#3f2d20', k: K, f: 1.15, h: 1.2 }), { api, scene, add, show, hang, block, walls, point, pick, trim } = B, F = B.f;
  const open = () => app.openShop && app.openShop(), keep = g => B.keep(g), solid = (x1, z1, x2, z2) => B.rawWalls.push([x1, z1, x2, z2]);
  // w: put something in real units; goods: one merged lump per room, drawn only near that room
  const w = (...l) => { for (const g of l) scene.add(keep(g)); }, goods = (room, g, shadow = false) => show(room, keep(merge(g, { shadow })));
  const pt = (id, x, z, label, go, r) => point(id, x / K, z / K, label, go, r), R = rng(17);

  // --- the way in, and the checkouts
  add(...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15))), pot(-4.5, 7.0, 1.3), pot(4.5, 7.0, 1.3)); block(-4.5, 7.0, 0.45); block(4.5, 7.0, 0.45);
  walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]); point('exit', 0, 7.2, 'Back to town', () => app.goTo('town'), 1.6);
  w(box(4.4, 0.012, 3.6, mat('#3f5a3a'), 0, 0.007, 9.3, 0));
  const lane = (x, s) => { const g = grp(box(1.0, 0.92, 4.0, M.plank('#4b5a3c', 1), x, 0.46, 2.6, 0), box(1.12, 0.06, 4.1, M.marble('#d8d2c6'), x, 0.95, 2.6, 0), box(0.74, 0.03, 2.4, '#1c1c1f', x, 0.995, 3.3, 0), box(0.46, 0.3, 0.38, '#d9d6cf', x + s * 0.2, 1.13, 1.3, 0), box(0.4, 0.28, 0.04, glow('#7fd0b0', 0.45), x + s * 0.2, 1.46, 1.12, 0), cyl(0.03, 0.03, 0.2, '#2a2a2a', x + s * 0.2, 1.3, 1.18, 8), cyl(0.035, 0.035, 1.9, M.iron(), x - s * 0.42, 0.95, 0.75, 8), box(0.42, 0.42, 0.1, glow('#5c9c4c', 0.9), x - s * 0.42, 2.0, 0.75, 0), box(0.5, 0.46, 0.32, '#c9a46c', x - s * 0.1, 1.21, 0.9, 0), cyl(0.3, 0.3, 0.06, M.cloth('#2f3f2f'), x + s * 1.05, 0.62, 1.7, 20), cyl(0.05, 0.08, 0.6, M.iron(), x + s * 1.05, 0.3, 1.7, 8)); [['apple', 3.0], ['milk', 3.55], ['biscuit', 4.0]].forEach(([id, z]) => g.add(at(fitFood(id, 0.3), x, 1.01, z))); return g; };
  for (const [x, s] of [[-3.3, 1], [3.3, -1]]) { pick(keep(merge(lane(x, s), { shadow: true })), 'counter'); solid(x - 0.56, 0.55, x + 0.56, 4.65); }
  pt('counter', -4.4, 2.6, 'Pay at the checkout', open, 1.5); pt('counter2', 4.4, 2.6, 'Pay at the checkout', open, 1.5);
  // a free taste by the door, and trolleys
  w(merge(grp(cyl(0.62, 0.62, 0.06, M.wood('#a87c4c'), -5.0, 0.92, 8.3, 30), cyl(0.06, 0.25, 0.9, M.iron(), -5.0, 0.45, 8.3, 10), cyl(0.42, 0.42, 0.03, '#e8e2d6', -5.0, 0.96, 8.3, 24), ...[0, 1, 2, 3, 4].map(i => at(fitFood('biscuit', 0.2), -5.0 + Math.cos(i * 1.26) * 0.24, 0.97, 8.3 + Math.sin(i * 1.26) * 0.24))), { shadow: true }));
  w(at(rot(sign('FREE TASTE', 1.3, { h: 0.34, bg: '#2a3a24' }), -0.3, 0, 0), -5.0, 1.45, 7.75)); solid(-5.7, 7.6, -4.3, 9.0); pt('taste', -5.0, 9.4, 'Try a free cracker', open, 1.2);
  w(merge(grp(...[0, 1, 2].map(i => at(cart(), 4.6, 0, 8.0 + i * 0.5))), { shadow: true })); solid(4.15, 7.4, 5.05, 9.6);
  hang(keep(at(sign('FRESH TODAY', 2.6, { h: 0.5, bg: '#2a3a24' }), -4.9, 2.4, -1.32))); hang(keep(at(sign('FROM LOCAL FARMS', 2.6, { h: 0.5, bg: '#2a3a24' }), 4.9, 2.4, -1.32)));

  // --- fruit and veg: four stalls of tilted crates
  const fv = [...FRUIT, ...VEG], stalls = new T.Group(), stallTop = new T.Group(); let n = 0;
  for (const [cx, cz] of [[-17.4, 2.0], [-17.4, 7.4], [-11.6, 2.0], [-11.6, 7.4]]) {
    stalls.add(box(3.4, 0.72, 1.8, M.plank('#6b4c30', 1), cx, 0.36, cz, 0), box(3.5, 0.06, 1.9, M.wood('#5a4028'), cx, 0.75, cz, 0), ...[-1, 1].map(s => box(0.06, 1.3, 0.06, M.wood('#5a4028'), cx + s * 1.68, 1.4, cz, 0)), box(3.5, 0.34, 0.06, '#2a3a24', cx, 2.05, cz, 0));
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const c = crate(fv[n++ % fv.length]); c.position.set(cx + (i - 1) * 1.1, 0.86, cz + s * 0.45); c.rotation.x = s * 0.2; stallTop.add(c); }
    solid(cx - 1.78, cz - 0.98, cx + 1.78, cz + 0.98);
  }
  w(merge(stalls, { shadow: true })); goods('produce', stallTop);
  w(merge(grp(box(1.5, 0.85, 1.0, '#d8b860', -19.9, 0.43, 0.4, 0), ...[-0.4, 0.4].map(x => box(0.05, 0.87, 1.02, '#8a6a3a', -19.9 + x, 0.43, 0.4, 0)), box(1.5, 0.85, 1.0, '#d2b25a', -19.9, 1.28, 0.4, 0)), { shadow: true })); solid(-20.8, -0.2, -19.0, 1.0);
  pt('produce', -14.5, 4.7, 'Look at the fruit and veggies', open, 2.2);

  // --- the cold counter: fridges, fish on ice, a freezer of meat and eggs, and a jar of bugs
  const white = metal('#e6eaec'), cold = new T.Group(), inFridge = new T.Group(), glass = GLASS();
  for (const [zc, l] of [[1.4, ['milk', 'yogurt', 'cheese']], [4.8, ['cheese', 'milk', 'yogurt']], [8.2, ['egg', 'milk', 'cheese']]]) {
    cold.add(box(0.1, 2.6, 3.2, white, 20.85, 1.3, zc, 0), box(1.1, 0.14, 3.2, white, 20.35, 2.53, zc, 0), box(1.1, 0.3, 3.2, white, 20.35, 0.15, zc, 0), ...[-1, 1].map(s => box(1.1, 2.6, 0.08, white, 20.35, 1.3, zc + s * 1.56, 0)), box(0.06, 0.06, 3.0, glow('#e8f6ff', 1.2), 19.86, 2.42, zc, 0), box(0.04, 0.2, 3.1, '#3f8fb0', 19.8, 2.62, zc, 0));
    for (let r = 0; r < 4; r++) { const y = 0.42 + r * 0.55; cold.add(box(0.9, 0.04, 3.0, '#cfd6da', 20.35, y, zc, 0)); for (let i = 0; i < 6; i++) inFridge.add(at(fitFood(l[(i + r) % 3], 0.3), 20.3, y + 0.02, zc - 1.25 + i * 0.5)); }
  }
  w(merge(cold, { shadow: true }), ...[1.4, 4.8, 8.2].map(zc => box(0.03, 2.2, 3.0, glass, 19.8, 1.4, zc, 0))); goods('fresh', inFridge); solid(19.7, -0.3, 21, 9.9);
  const fish = new T.Group(), ice = M.marble('#f2f7f8');
  w(merge(grp(box(4.4, 0.85, 1.5, '#dfe8ea', 12.6, 0.43, 3.4, 0), box(4.42, 0.12, 1.52, '#2f6f8f', 12.6, 0.8, 3.4, 0), box(4.2, 0.1, 1.3, ice, 12.6, 0.9, 3.4, 0), box(4.0, 0.36, 0.06, '#2f6f8f', 12.6, 0.43, 4.16, 0), box(4.4, 0.85, 1.5, '#dfe8ea', 12.6, 0.43, 8.3, 0), box(4.42, 0.06, 1.52, '#2f6f8f', 12.6, 0.83, 8.3, 0), box(4.2, 0.02, 1.3, '#20262a', 12.6, 0.62, 8.3, 0)), { shadow: true }));
  w(box(4.2, 0.03, 1.3, glass, 12.6, 0.84, 8.3, 0), box(4.2, 0.42, 0.03, glass, 12.6, 1.17, 4.08, 0));
  ['fish', 'salmon', 'shrimp', 'sushi', 'seaweed', 'krill'].forEach((id, i) => { for (let j = 0; j < 3; j++) fish.add(rot(at(fitFood(id, 0.42), 10.9 + i * 0.68, 0.95, 2.95 + j * 0.42), 0, R() * 6, 0)); });
  ['egg', 'drumstick', 'steak', 'bone'].forEach((id, i) => { for (let j = 0; j < 3; j++) fish.add(rot(at(fitFood(id, 0.34), 10.95 + i * 1.1 + (j % 2) * 0.4, 0.64, 7.85 + j * 0.42), 0, R() * 6, 0)); });
  ['worms', 'crickets'].forEach((id, i) => { const x = 8.8 + i * 0.7; fish.add(at(fitFood(id, 0.3), x, 0.96, 10.3)); });
  goods('fresh', fish); w(merge(grp(box(1.8, 0.9, 0.9, M.wood('#8a6a48'), 9.15, 0.45, 10.3, 0), ...[0, 1].map(i => cyl(0.26, 0.26, 0.04, M.brass(), 8.8 + i * 0.7, 1.4, 10.3, 20))), { shadow: true }), ...[0, 1].map(i => cyl(0.25, 0.25, 0.46, glass, 8.8 + i * 0.7, 1.15, 10.3, 20, true)));
  w(at(sign('FISH', 1.4, { h: 0.4, bg: '#1d3440' }), 12.6, 1.75, 4.12)); solid(10.3, 2.55, 14.9, 4.25); solid(10.3, 7.45, 14.9, 9.15); solid(8.15, 9.75, 10.15, 10.85);
  pt('fresh', 12.6, 6.0, 'Look at the cold counter', open, 2.4);

  // --- the aisles: two long double shelves and one along the back wall, each side for one kind of food
  const shelves = new T.Group(), packs = new T.Group(), PAL = ['#c9584c', '#e0a03a', '#7fa05a', '#6490b8', '#8a5ab0', '#d8c9a8', '#4f8a8a', '#d87a9a'];
  const side = (x1, x2, cz, s, foods) => { // one side of a shelf, facing +z (s = 1) or -z (s = -1)
    for (const [r, y] of [0.35, 0.95, 1.55, 2.1].entries()) { shelves.add(box(x2 - x1, 0.04, 0.68, '#d8d4cc', (x1 + x2) / 2, y, cz + s * 0.37, 0)); let i = 0; for (let x = x1 + 0.3; x < x2 - 0.2; x += 0.47, i++) { if ((r === 1 || r === 2) && i % 6 === 2) { packs.add(at(fitFood(foods[(i + r * 3) % foods.length], 0.4), x, y + 0.02, cz + s * 0.42)); continue; } const h = [0.3, 0.4, 0.5][Math.floor(R() * 3)]; packs.add(box(0.36, r === 3 ? 0.3 : h, 0.26, PAL[Math.floor(R() * PAL.length)], x, y + (r === 3 ? 0.3 : h) / 2 + 0.02, cz + s * 0.42, 0)); } }
  };
  for (const [cz, a, b] of [[-6.3, MEALS, CRUNCHY], [-11.4, CRUNCHY, SWEETS]]) { shelves.add(box(19, 0.18, 1.5, '#3a3d42', -9.1, 0.09, cz, 0), box(19, 2.3, 0.06, '#c9c4ba', -9.1, 1.25, cz, 0), ...[-1, 1].map(s => box(0.08, 2.4, 1.5, '#5c9c4c', -9.1 + s * 9.5, 1.2, cz, 0))); side(-18.6, 0.4, cz, 1, a); side(-18.6, 0.4, cz, -1, b); solid(-18.7, cz - 0.8, 0.5, cz + 0.8); }
  shelves.add(box(21.4, 2.4, 0.08, '#c9c4ba', -9.8, 1.2, -16.6, 0)); side(-20.5, 0.9, -16.95, 1, SWEETS); solid(-21, -16.8, 1.0, -15.75);
  w(merge(shelves, { shadow: true })); goods('pantry', packs);
  for (const [cz, a, b] of [[-6.3, 'MEALS', 'CRUNCHY'], [-11.4, 'CRUNCHY', 'SWEETS']]) w(at(sign(a, 2.2, { h: 0.46, bg: '#2a3a24' }), -9.1, 2.7, cz + 0.05), at(rot(sign(b, 2.2, { h: 0.46, bg: '#2a3a24' }), 0, Math.PI, 0), -9.1, 2.7, cz - 0.05));
  w(at(sign('SWEETS', 2.2, { h: 0.46, bg: '#2a3a24' }), -9.8, 2.75, -16.5));
  const sweet = grp(cyl(0.7, 0.7, 0.06, M.wood('#d8a8b8'), 2.4, 0.95, -9.6, 30), cyl(0.08, 0.3, 0.95, M.wood('#8a5a6a'), 2.4, 0.47, -9.6, 12)); ['lolly', 'stardrops', 'sugarcube', 'lolly', 'honey'].forEach((id, i) => sweet.add(at(fitFood(id, 0.36), 2.4 + Math.cos(i * 1.26) * 0.36, 0.98, -9.6 + Math.sin(i * 1.26) * 0.36))); w(merge(sweet, { shadow: true })); solid(1.65, -10.35, 3.15, -8.85);
  pt('pantry', -2.0, -3.6, 'Look along the shelves', open, 2.0);

  // --- bath and care
  const care = new T.Group(), bits = new T.Group();
  care.add(box(0.08, 2.3, 6.6, '#efe6f2', 20.85, 1.15, -5.2, 0)); for (const [r, y] of [0.4, 0.95, 1.5, 2.05].entries()) { care.add(box(0.62, 0.04, 6.6, '#ffffff', 20.5, y, -5.2, 0)); for (let i = 0; i < 11; i++) { const z = -8.2 + i * 0.6; if ((i + r) % 3 === 0) bits.add(at(fitFood((i + r) % 2 ? 'soap' : 'bomb', 0.34), 20.45, y + 0.02, z)); else if ((i + r) % 3 === 1) bits.add(cyl(0.1, 0.1, 0.36, ['#b79be0', '#8fd0c8', '#f4a9c4', '#fdf1b8'][(i + r) % 4], 20.45, y + 0.2, z, 12)); else bits.add(box(0.4, 0.22, 0.42, M.cloth(['#f4c9d6', '#c9e2f4', '#fff4d8', '#d6f0d0'][(i * 3 + r) % 4]), 20.45, y + 0.13, z, 0)); } }
  care.add(box(2.2, 0.8, 1.0, M.wood('#a88a6a'), 8.0, 0.4, -7.6, 0)); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) care.add(box(0.42, 0.12, 0.5, M.cloth(['#f4c9d6', '#c9e2f4', '#fff4d8', '#d6f0d0'][i]), 7.25 + i * 0.5, 0.86 + j * 0.13, -7.6, 0));
  const tub = at(sc(FURN_MODEL.clawfoot(), 1.15), 13.0, 0, -5.2); care.add(tub, ...[0, 1, 2, 3, 4, 5].map(i => ball(0.16 + (i % 3) * 0.05, mat('#ffffff', { roughness: 0.2 }), 12.4 + i * 0.25, 0.95 + (i % 2) * 0.08, -5.2 + Math.sin(i * 2) * 0.2)));
  w(merge(care, { shadow: true })); goods('care', bits); w(at(rot(sign('BATH TIME', 2.0, { h: 0.42, bg: '#3a2a3e' }), 0, -Math.PI / 2, 0), 20.75, 2.65, -5.2));
  solid(19.9, -8.6, 21, -1.8); solid(6.85, -8.15, 9.15, -7.05); block(13.0 / K, -5.2 / K, 1.0);
  pt('care', 10.0, -3.4, 'Look at the bath things', open, 1.8);

  // --- the storeroom: a belt, four crates and boxes on pallets
  const store = new T.Group(), load = new T.Group();
  store.add(box(13, 0.68, 1.1, M.iron(), 12.5, 0.34, -15.9, 0), box(12.8, 0.04, 0.92, '#2a2a2d', 12.5, 0.7, -15.9, 0)); ['apple', 'milk', 'seeds', 'fish', 'honey', 'carrot'].forEach((id, i) => load.add(at(fitFood(id, 0.34), 7.5 + i * 2.0, 0.72, -15.9)));
  [['#7fae3c', FRUIT], ['#3f8fb0', ['fish', 'egg', 'cheese']], ['#c98a3a', CRUNCHY], ['#d87a9a', SWEETS]].forEach(([c, l], i) => { const x = 8 + i * 3; store.add(box(1.6, 0.8, 1.1, M.plank('#8a6a48', 1), x, 0.4, -13.6, 0), box(1.62, 0.16, 1.12, c, x, 0.72, -13.6, 0)); for (let j = 0; j < 4; j++) load.add(at(fitFood(l[j % l.length], 0.32), x - 0.5 + (j % 2) * 0.7, 0.8, -13.85 + Math.floor(j / 2) * 0.45)); solid(x - 0.85, -14.2, x + 0.85, -13.0); });
  for (const px of [6.2, 19.2]) { store.add(box(1.7, 0.14, 1.3, M.plank('#a88a5a', 1), px, 0.07, -10.6, 0)); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2 - (i + j) % 2; k++) store.add(box(0.76, 0.5, 0.6, '#b08a5a', px - 0.4 + i * 0.8, 0.39 + k * 0.51, -10.9 + j * 0.62, 0)); solid(px - 0.9, -11.3, px + 0.9, -9.9); }
  w(merge(store, { shadow: true })); goods('store', load); solid(5.9, -16.8, 19.1, -15.3);
  pt('work', 12.5, -11.7, 'Sort the deliveries', () => app.startJob('market'), 1.8);

  // --- people
  const who = (sp, x, y, z, yaw, pose, wear, st, look) => { const p = new Pet(cleanPet({ species: sp, stage: st, wear, look: { ...freshLook(sp), ...look } }), 1, { plain: true }); p.fit = p.fitTo = Math.min(1, (y ? 0.85 : 1.0) / p.size); p.root.position.set(x / K, y / F, z / K); p.face(yaw); p.pose = pose; scene.add(p.root); B.cast.push(p); return p; };
  const [ks, kw] = PLACES.market.keeper; api.keeper = who(ks, -2.25, 0.65, 1.7, -Math.PI / 2, 'sit', kw, 4, { fur: '#b89a78', accent: '#7d5f44' });
  const more = [['otter', 12.6, 0, 1.6, 0, 'stand', { head: 'sailor' }, 4], ['hamster', 2.25, 0.65, 1.7, Math.PI / 2, 'sit', { neck: 'bandana' }, 3], ['beaver', 12.5, 0, -12.6, Math.PI, 'stand', { head: 'ballcap' }, 4], ['piglet', -14.5, 0, 9.6, Math.PI, 'stand', { head: 'straw' }, 3], ['goat', -12.0, 0, -8.85, Math.PI / 2, 'stand', { head: 'beanie' }, 4]].slice(0, phone ? 2 : 5);
  for (const m of more) who(...m); for (const [x, z] of [[12.6, 1.6], [12.5, -12.6], [-14.5, 9.6], [-12.0, -8.85]]) block(x / K, z / K, 0.5);
  const hum = new T.PointLight('#dff2ff', 0, 7, 1.6); hum.position.set(19.2, 1.6, 4.8); scene.add(hum);
  return Object.assign(api, { showItem() {}, tick() { hum.intensity = api.room === 'fresh' ? 5 : 0; } });
}
