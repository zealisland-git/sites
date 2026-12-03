// The Pizza Shop: a dining room with the counter and a takeaway corner, the kitchen with the big oven
// (build your own pizza there), and a pantry full of toppings.
import T from './three.js';
import { app } from './app.js';
import { PLACES, TOPPINGS } from './data.js';
import { box, cyl, cone, ball, grp, at, rot, sc, mat, glow, merge, canvasTex, dispose } from './build.js';
import { phone } from './gfx.js';
import { M, pane, sign, pot, lampMat } from './arch.js';
import { FL, makeBuilding } from './building.js';
import { FOOD, pizza } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { fitFood } from './market.js';

// the plan; the building makes it K times bigger, and the outside in town is just as big (SIZE in town.js)
const X = 31 / 3, Z0 = -9.5, ZM = -4.2, Z1 = 6.5, XP = 2, K = 1.5;
const ROOM = { kitchen: { r: [-X, Z0, XP, ZM], floor: ['tile', '#cfc6b6'], lamp: [-4, 3.2, -7, '#ffd2a0', 15] }, pantry: { r: [XP, Z0, X, ZM], floor: ['stone', '#a39a8a'], lamp: [6.2, 3.2, -7, '#ffe8c8', 12] }, hall: { r: [-X, ZM, X, Z1], floor: ['tile', '#e2d6c0'], lamp: [0, 3.2, 1.6, '#ffc78e', 15] } };
const WS = [['x', Z0, -X, X, 4.0, '#b07a55'], ['z', -X, Z0, Z1, 3.2, '#c99a6b'], ['z', X, Z0, Z1, 3.2, '#c99a6b'], ['x', ZM, -X, X, 3.2, '#c99a6b', [[-6.0, 'hall', 'kitchen'], [6.2, 'hall', 'pantry']]], ['z', XP, Z0, ZM, 3.2, '#d8c8a8', [[-6.85, 'kitchen', 'pantry']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, '#7d4433'], ['x', Z1 + 0.15, 1.5, X, 0.55, '#7d4433']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));
let CHECK = null; // red and white table cloth
const check = () => CHECK || (CHECK = new T.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(64, 64, (c, W, H) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#f4ece0' : '#b8382c'; c.fillRect(i * W / 8, j * H / 8, W / 8, H / 8); } }) }));

export function makePizzeria() {
  const B = makeBuilding({ key: 'pizza', hall: 'hall', rooms: ROOM, walls: WS, bounds: [-X, Z0, X, Z1], stand: new T.Vector3(0, 0, 5.2), trim: '#3a2418', k: K, f: 1.14, h: 1.2 }), { api, scene, add, show, hang, block, walls, point, pick, trim } = B, F = B.f, CZ = -1.6 * (K - 1), cz = z => (z + CZ) / K;
  const B3 = new T.Box3(), C3 = new T.Vector3(), S3 = new T.Vector3(), fitK = c => { B3.setFromObject(c); B3.getCenter(C3); B3.getSize(S3); const fx = S3.x > 2.6 ? K : F, fz = S3.z > 2.6 ? K : F; c.position.set(C3.x * (K - fx) + fx * c.position.x, F * c.position.y, C3.z * (K - fz) + fz * c.position.z); c.scale.set(c.scale.x * fx, c.scale.y * F, c.scale.z * fz); return c; }, plan = (...l) => grp(...l.map(fitK));
  const open = () => app.openShop && app.openShop(), keep = g => B.keep(g), solid = (x1, z1, x2, z2) => B.rawWalls.push([x1, z1, x2, z2]), w = (...l) => { for (const g of l) scene.add(keep(g)); }, pt = (id, x, z, label, go, r) => point(id, x / K, z / K, label, go, r);
  add(box(2.6, 0.012, 5.4, FL.rug('#6b2a22'), 0, 0.007, 4.0, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15))), pot(-9.4, 5.8, 1.3), pot(9.4, 5.8, 1.3)); block(-9.4, 5.8, 0.5); block(9.4, 5.8, 0.5);
  walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]); point('exit', 0, 6.2, 'Back to town', () => app.goTo('town'), 1.6);

  // --- the counter (in real units, like the Cafe's, so the pizza job can use it)
  api.counter = { z: CZ, k: K, front: (Z1 + 0.15) * K, w: 2 * X + 0.4, wall: ['plaster', '#c99a6b'] };
  const cg = pick(keep(grp(box(4.6, 1.1, 1.0, M.plank('#6b3a2a', 1), 0, 0.55, -1.6, 0.02), box(4.84, 0.1, 1.25, M.marble('#d8cfc0'), 0, 1.15, -1.6, 0.03), box(4.66, 0.12, 1.06, M.wood('#2f241b'), 0, 0.06, -1.6, 0.01), box(0.6, 0.42, 0.5, '#2f2a26', -1.6, 1.41, -1.7, 0.03), box(0.5, 0.06, 0.3, '#c8b88a', -1.6, 1.64, -1.82, 0.01))), 'counter'); cg.position.z = CZ;
  // a pizza and boxes on the counter, put away during a shift so they don't block the view
  const props = keep(grp(at(sc(merge(pizza(['tomato', 'basil', 'olive'])), 0.42), 0.9, 1.26, -1.5), ...[0, 1, 2, 3].map(i => box(0.9, 0.1, 0.9, '#d8c09a', 1.95, 1.25 + i * 0.11, -1.75, 0.01)))); props.position.z = CZ; props.traverse(o => { if (o.isMesh) o.userData.keeperBox = 1; }); scene.add(props); B.rawWalls.push([-2.5, CZ - 3.5, 2.5, CZ - 1.0]);
  point('counter', 0, cz(0.2), 'Order at the counter', open, 1.7); point('work', 3.3 / K, cz(-1.6), 'Work as a pizza chef', () => app.startJob('pizza'), 1.2);
  hang(grp(box(2.3, 1.3, 0.06, '#1f1d1a', 0, 2.5, ZM + 0.24, 0.01), box(2.5, 1.5, 0.04, M.wood('#4a3424'), 0, 2.5, ZM + 0.2, 0.01), ...[0, 1, 2, 3].map(i => box(1.3 - i * 0.16, 0.03, 0.02, '#cfc6b2', -0.5, 2.9 - i * 0.22, ZM + 0.28, 0.005)), ...[0, 1].map(i => at(sc(merge(pizza(i ? ['pepper', 'corn'] : ['mushroom'])), 0.22), 0.75, 2.85 - i * 0.62, ZM + 0.3).rotateX(Math.PI / 2))));

  // --- tables with checked cloths, lamps over them, windows
  const cloth = check(), tables = new T.Group();
  [[-7.4, 0.8, ['tomato', 'olive']], [-7.4, 4.3, ['mushroom', 'basil']], [-3.8, 3.4, ['pepper', 'corn', 'tomato']], [3.8, 3.2, ['olive', 'basil']]].forEach(([x, z, t], i) => {
    tables.add(plan(box(1.5, 0.06, 1.5, cloth, x, 0.72, z, 0), box(1.56, 0.22, 1.56, cloth, x, 0.6, z, 0), cyl(0.08, 0.2, 0.6, M.iron(), x, 0.3, z, 10), at(sc(pizza(t), 0.42), x, 0.79, z), ...[-1, 1].map(s => grp(box(0.48, 0.06, 0.48, M.wood('#7d4a2c'), x + s * 1.15, 0.46, z, 0), box(0.06, 0.55, 0.48, M.wood('#7d4a2c'), x + s * 1.37, 0.74, z, 0), ...[-1, 1].flatMap(a => [-1, 1].map(b => cyl(0.025, 0.025, 0.46, M.iron(), x + s * 1.15 + a * 0.19, 0.23, z + b * 0.19, 6)))))));
    block(x, z, 0.85); for (const s of [-1, 1]) block(x + s * 1.15, z, 0.32);
    add(grp(cyl(0.012, 0.012, 1.2, '#1b1917', x, 3.6, z, 6), cone(0.36, 0.3, mat('#8a2a22', { side: T.DoubleSide }), x, 2.95, z, 24), ball(0.1, lampMat, x, 2.82, z)));
    if (i === 3) tables.add(plan(at(fitFood('garlic', 0.4), x + 0.45, 0.76, z - 0.35)));
  });
  w(merge(tables, { shadow: true }));
  for (const [z, s] of [[1.6, -1], [4.8, -1], [-1.2, -1]]) hang(at(rot(pane(1.6, 1.6, 0, 0, 0, { nx: 2, ny: 2 }), 0, -s * Math.PI / 2, 0), s * (X - 0.18), 1.8, z));

  // --- the takeaway corner: a warm cabinet of slices, boxes ready to go, a bench to wait on
  const tk = plan(box(1.2, 0.9, 2.4, M.plank('#6b3a2a', 1), 9.4, 0.45, 1.3, 0), box(1.3, 0.06, 2.5, M.marble('#d8cfc0'), 9.4, 0.93, 1.3, 0), box(0.9, 0.04, 2.2, glow('#ffb060', 0.35), 9.4, 0.97, 1.3, 0), ...[0, 1, 2].map(i => at(fitFood('slice', 0.42), 9.4, 0.99, 0.6 + i * 0.65)), at(fitFood('garlic', 0.38), 9.45, 1.3, 1.6), ...[0, 1, 2, 3, 4, 5].map(i => box(0.9, 0.12, 0.9, '#d8c09a', 9.6, 0.06 + i * 0.125, 3.6, 0.01)), box(0.5, 0.45, 2.0, M.wood('#5a3424'), 9.8, 0.22, 5.0, 0.02));
  w(merge(tk, { shadow: true })); hang(at(rot(sign('TAKEAWAY', 2.4, { h: 0.5, bg: '#3a1f18' }), 0, -Math.PI / 2, 0), X - 0.2, 2.6, 2.2)); walls.push([8.7, 0.0, 10.1, 2.6]); block(9.6, 3.6, 0.65); walls.push([9.5, 4.0, 10.1, 6.0]);
  point('takeaway', 7.9, 2.0, 'Take a box home', open, 1.4);

  // --- the kitchen: a big wood-fired oven, the table where you build your own pizza, sacks and wood
  const oven = grp(box(3.8, 1.0, 2.8, M.brick('#9a573e'), -8, 0.5, -12.6, 0.03), ball(1.6, M.brick('#a4674a'), -8, 1.0, -12.7, 1, 0.78, 0.92), box(1.3, 0.75, 0.3, M.brick('#7d4433'), -8, 1.38, -11.32, 0.02), box(0.95, 0.55, 0.1, '#15100d', -8, 1.33, -11.15, 0.02), cyl(0.32, 0.36, 2.4, M.brick('#8f5038'), -8, 3.0, -13.5, 16), ...[0, 1, 2, 3, 4, 5, 6].map(i => rot(cyl(0.12, 0.12, 1.1, M.wood(['#6b4a30', '#7d5a3c', '#5a4028'][i % 3]), -11.4 + (i % 4) * 0.27 - (i > 3 ? -0.13 : 0), 0.13 + (i > 3 ? 0.23 : 0), -13.4, 8), Math.PI / 2, 0, 0)));
  w(merge(oven, { shadow: true }), ball(0.4, glow('#ff6a1f', 2), -8, 1.2, -11.25, 1.4, 0.5, 0.3)); solid(-10, -14.25, -6, -11.0); solid(-12, -14.25, -10.5, -12.6);
  const fire = new T.PointLight('#ff8a3a', 0, 8, 1.6); fire.position.set(-8, 1.4, -10.4); scene.add(fire);
  const prep = grp(box(3.4, 0.9, 1.4, M.plank('#6f5a42', 1), -3.0, 0.45, -9.4, 0), box(3.6, 0.1, 1.6, M.marble('#e6ded0'), -3.0, 0.95, -9.4, 0), ball(0.24, '#f0e0c0', -4.2, 1.1, -9.3, 1, 0.6, 1), rot(cyl(0.06, 0.06, 0.9, M.wood('#a8753c'), -4.2, 1.06, -9.8, 12), 0, 0, Math.PI / 2), box(0.9, 0.012, 0.6, '#f4efe6', -1.8, 1.005, -9.5, 0), ...['tomato', 'basil', 'mushroom'].map((id, i) => grp(cyl(0.17, 0.12, 0.12, '#e8e2d6', -1.5 + i * 0.42 - 0.4, 1.06, -8.9, 14), at(fitFood(id, 0.16), -1.5 + i * 0.42 - 0.4, 1.1, -8.9))));
  w(merge(prep, { shadow: true })); solid(-4.8, -10.2, -1.2, -8.6);
  const sacks = grp(...[0, 1, 2].map(i => grp(box(0.8, 0.9, 0.55, M.cloth('#efe6d4'), -14.6, 0.45, -7.4 - i * 0.7, 0.12), box(0.5, 0.2, 0.02, '#8a5a35', -14.6, 0.55, -7.12 - i * 0.7, 0))), box(0.7, 2.3, 3.2, M.wood('#6b4a30'), -15.0, 1.15, -12.2, 0), ...[0.6, 1.2, 1.8].map(y => box(0.66, 0.05, 3.1, M.wood('#8a6242'), -14.8, y, -12.2, 0)), ...[0, 1, 2, 3].map(i => cyl(0.28, 0.24, 0.3, M.iron(), -14.75, 0.8 + Math.floor(i / 2) * 0.6, -13.2 + (i % 2) * 1.6, 18)));
  w(merge(sacks, { shadow: true })); solid(-15.5, -9.2, -14.1, -6.9); solid(-15.5, -13.9, -14.5, -10.5);
  let shown = null; const showPizza = tops => { if (shown) { scene.remove(shown); dispose(shown); shown = null; } shown = at(sc(merge(pizza(tops)), 0.62), -2.6, 1.02, -9.45); scene.add(shown); };
  api.setPizza = tops => showPizza(tops); showPizza([]);
  pt('build', -3.0, -7.7, 'Build a pizza', open, 1.7); pt('oven', -8, -10.2, 'Look at the oven', open, 1.4);

  // --- the topping pantry: shelves of jars, a crate of tomatoes and a tasting table
  const pan = new T.Group(), jars = new T.Group(), glass = mat('#d6eef4', { transparent: true, opacity: 0.25, roughness: 0.05 }), tops = Object.keys(TOPPINGS);
  pan.add(box(0.7, 2.4, 6.6, M.wood('#6b4a30'), 15.1, 1.2, -10.2, 0)); for (const y of [0.5, 1.15, 1.8]) pan.add(box(0.66, 0.05, 6.5, M.wood('#8a6242'), 14.85, y, -10.2, 0));
  tops.forEach((id, i) => { for (const [r, y] of [0.5, 1.15, 1.8].entries()) { const z = -12.8 + i * 1.02, x = 14.85; pan.add(cyl(0.2, 0.2, 0.05, M.brass(), x, y + 0.5, z, 16)); for (let k = 0; k < 3; k++) jars.add(at(fitFood(id, 0.14), x + (k - 1) * 0.08, y + 0.04 + k * 0.1, z + ((k + r) % 2) * 0.05)); } });
  pan.add(box(3.0, 0.85, 1.2, M.wood('#a88a6a'), 9.2, 0.43, -10.6, 0), box(3.1, 0.06, 1.3, M.marble('#e8e0d2'), 9.2, 0.88, -10.6, 0)); tops.forEach((id, i) => { const x = 8.0 + (i % 3) * 1.2, z = -10.95 + Math.floor(i / 3) * 0.7; pan.add(cyl(0.24, 0.17, 0.14, '#e8e2d6', x, 0.98, z, 18)); for (let k = 0; k < 3; k++) jars.add(at(fitFood(id, 0.13), x - 0.08 + k * 0.08, 1.02, z + (k % 2) * 0.06)); });
  pan.add(...[0, 1].map(i => grp(box(1.0, 0.36, 0.7, M.plank('#9a7448', 1), 5.0 + i * 1.2, 0.18, -13.4, 0))), box(1.3, 2.4, 0.12, metal(), 9.6, 1.2, -14.1, 0), box(0.08, 0.5, 0.06, M.iron(), 10.0, 1.2, -14.0, 0)); [0, 1].forEach(i => { for (let k = 0; k < 6; k++) jars.add(at(fitFood(i ? 'cheese' : 'tomato', 0.26), 4.7 + i * 1.2 + (k % 3) * 0.3, 0.33, -13.55 + Math.floor(k / 3) * 0.3)); });
  w(merge(pan, { shadow: true }), merge(grp(...tops.flatMap((id, i) => [0.5, 1.15, 1.8].map(y => cyl(0.2, 0.2, 0.46, glass, 14.85, y + 0.26, -12.8 + i * 1.02, 16, true)))))); show('pantry', keep(merge(jars)));
  hang(keep(at(rot(sign('TOPPINGS', 2.2, { h: 0.46, bg: '#2a3a24' }), 0, -Math.PI / 2, 0), 15.3, 2.7, -10.2)));
  solid(14.4, -13.6, 15.5, -6.8); solid(7.6, -11.3, 10.8, -9.9); solid(4.4, -14.25, 6.8, -13.0);
  pt('tops', 9.2, -8.9, 'Look at the toppings', open, 1.7);

  // --- people
  const cast = [[PLACES.pizza.keeper[0], 0.2, -2.75, 0, 'sit', PLACES.pizza.keeper[1], 4, 0.92], ['bear', -6.0, -6.9, Math.PI, 'stand', { head: 'chef' }, 4, 0], ['fox', -8.55, 0.8, 1.5, 'sit', { neck: 'scarf' }, 3, 0.42], ['mouse', -6.25, 4.3, -1.5, 'sit', { head: 'beret' }, 3, 0.42], ['lamb', 2.65, 3.2, 1.5, 'sit', { neck: 'ribbon' }, 3, 0.42], ['dog', 6.6, 2.0, 1.4, 'stand', { head: 'ballcap' }, 3, 0]].slice(0, phone ? 3 : 6);
  cast.forEach(([sp, x, z, yaw, pose, wear, st, y], i) => { const p = new Pet(cleanPet({ species: sp, stage: st, wear, look: freshLook(sp) }), 1, { plain: true }); p.fit = p.fitTo = Math.min(1, (y > 0.2 && y < 0.6 ? 0.85 : 1.0) / p.size); p.root.position.set(x, y, z); p.face(yaw); p.pose = pose; scene.add(p.root); B.cast.push(p); if (!y) block(x, z, 0.5); if (!i) api.keeper = p; });
  const kb = keep(box(1.6, 0.92, 1.1, M.wood('#4a3424'), 0.2, 0.46, -2.85 + CZ, 0.02)); kb.userData.keeperBox = 1; scene.add(kb); api.keeper.root.position.set(0.2, 0.92, -2.75 + CZ);
  return Object.assign(api, { showItem() {}, tick(dt, t) { fire.intensity = api.room === 'kitchen' ? 9 + Math.sin(t * 9) * 1.2 + Math.sin(t * 14) * 0.8 : 0; if (api.room === 'kitchen' && Math.random() < dt * 1.5) app.fx.add('smoke', new T.Vector3(-8, 4.3, -13.5), { vy: 0.5, size: 0.4, life: 1.6 }); } });
}
const metal = () => mat('#b8bcc0', { metalness: 0.8, roughness: 0.3 });
