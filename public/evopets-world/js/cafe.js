// The Cafe: tables and a counter in front, and a kitchen through the back door.
import T from './three.js';
import { app } from './app.js';
import { PLACES } from './data.js';
import { ball, cyl, box, tor, cone, grp, at, rot, sc, ring, mat, glow } from './build.js';
import { surf, phone } from './gfx.js';
import { M, pane, sign, lantern, pot, lampMat, winMat } from './arch.js';
import { FL, makeBuilding } from './building.js';
import { FOOD, FURN_MODEL } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { bakeCookies } from './bake.js';

const X = 9, Z0 = -13, ZM = -4.2, Z1 = 8;
const ROOM = { kitchen: { r: [-X, Z0, X, ZM], floor: ['tile', '#d8cbb4'], lamp: [0, 3.2, -8.4, '#ffe2b8', 17] }, hall: { r: [-X, ZM, X, Z1], floor: ['plank', '#7d5a3c'], lamp: [0, 3.2, 2, '#ffc78e', 14] } };
const WS = [['x', Z0, -X, X, 4, '#b0987c'], ['z', -X, Z0, Z1, 3.2, '#8f6049'], ['z', X, Z0, Z1, 3.2, '#8f6049'], ['x', ZM, -X, X, 3.2, '#8f6049', [[6.0, 'hall', 'kitchen']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, '#6f4a38'], ['x', Z1 + 0.15, 1.5, X, 0.55, '#6f4a38']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));
const mini = (f, s = 1) => sc(f(), s);
export function makeCafe() {
  const B = makeBuilding({ key: 'cafe', hall: 'hall', rooms: ROOM, walls: WS, bounds: [-X, Z0, X, Z1], stand: new T.Vector3(0, 0, 6.4), trim: '#2f241b', k: 1.5, f: 1.14, h: 1.2 }), { api, scene, add, hang, block, walls, point, pick, trim } = B, K = B.k, CZ = -1.6 * (K - 1), cz = z => (z + CZ) / K, open = () => app.openShop && app.openShop();
  add(box(2.6, 0.012, 6.4, FL.rug('#4a5a4c'), 0, 0.007, 4.4, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15)))); walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]); point('exit', 0, 7.2, 'Back to town', () => app.goTo('town'), 1.6);
  // --- the counter
  api.counter = { z: CZ, k: K, front: (Z1 + 0.15) * K }; const top = M.wood('#8a6242'); const cg = pick(B.keep(grp(box(4.6, 1.1, 1.0, M.plank('#3f4f48', 1), 0, 0.55, -1.6, 0.02), box(4.84, 0.1, 1.25, top, 0, 1.15, -1.6, 0.03), box(4.66, 0.12, 1.06, M.wood('#2f241b'), 0, 0.06, -1.6, 0.01), box(1.1, 0.75, 0.7, surf('grain', '#9a9ea2', { metalness: 0.9, roughness: 0.28 }), -1.4, 1.58, -1.75, 0.04), ...[-0.25, 0.25].map(x => cyl(0.05, 0.06, 0.2, '#1b1917', -1.4 + x, 1.3, -1.3, 10)), at(mini(FOOD.cupcake, 0.75), 0.7, 1.42, -1.5), at(mini(FOOD.pie, 0.8), 1.5, 1.3, -1.6), at(mini(FOOD.cookie, 0.6), 2.05, 1.3, -1.5))), 'counter'); cg.position.z = CZ; B.rawWalls.push([-2.5, CZ - 3.5, 2.5, CZ - 1.0]);
  point('counter', 0, cz(0.2), 'Order at the counter', open, 1.7); point('work', 3.3 / K, cz(-1.6), 'Work as a barista', () => app.startJob('cafe'), 1.2);
  hang(grp(box(2.4, 1.2, 0.06, '#1f1d1a', 0, 2.35, ZM + 0.24, 0.01), box(2.6, 1.4, 0.04, M.wood('#4a3424'), 0, 2.35, ZM + 0.2, 0.01), ...[0, 1, 2, 3].map(i => box(1.3 - i * 0.15, 0.03, 0.02, '#cfc6b2', -0.2, 2.7 - i * 0.2, ZM + 0.28, 0.005))));
  for (const [x, l] of [[-4.4, [FOOD.cocoa, FOOD.smoothie, FOOD.cocoa, FOOD.cupcake]], [2.6, [FOOD.pie, FOOD.cookie, FOOD.sugarcookie]]]) hang(grp(box(l.length, 0.08, 0.5, M.wood('#6b4a30'), x, 1.7, ZM + 0.4, 0.01), ...l.map((f, i) => at(mini(f, 0.62), x - l.length / 2 + i + 0.5, 1.98, ZM + 0.42))));
  // --- tables
  const tables = [[-6.4, 1.2], [-6.4, 4.8], [6.4, 1.0], [6.4, 4.8], [-3.4, 3.4], [3.6, 3.4]]; tables.forEach(([x, z], i) => { add(cyl(0.75, 0.75, 0.07, M.wood('#a87c4c'), x, 0.66, z, 36), cyl(0.08, 0.22, 0.66, M.iron(), x, 0.33, z, 12), at(mini([FOOD.cocoa, FOOD.pie, FOOD.cupcake, FOOD.smoothie, FOOD.cookie, FOOD.berrycookie][i], 0.5), x + 0.15, 0.86, z - 0.1), ...[-1, 1].map(s => grp(cyl(0.34, 0.3, 0.12, M.cloth(i % 2 ? '#8c3f36' : '#3f5f5a'), x + s * 1.15, 0.36, z, 24), cyl(0.05, 0.16, 0.36, M.iron(), x + s * 1.15, 0.18, z, 10)))); block(x, z, 0.8); for (const s of [-1, 1]) block(x + s * 1.15, z, 0.34); });
  add(pot(-8.2, 7.2, 1.4), pot(8.2, 7.2, 1.4), pot(-8.2, -3.5, 1.3)); for (const [x, z] of [[-8.2, 7.2], [8.2, 7.2], [-8.2, -3.5]]) block(x, z, 0.5);
  for (const x of [-5, 0, 5]) add(grp(cyl(0.012, 0.012, 1.2, '#1b1917', x, 3.6, 2.6, 6), sc(cone(0.36, 0.3, surf('grain', '#3f2d20', { metalness: 0.6, roughness: 0.4, side: T.DoubleSide }), x, 2.95, 2.6, 28), 1), ball(0.1, lampMat, x, 2.82, 2.6)));
  for (const [z, s] of [[2.2, -1], [5.2, -1], [2.2, 1], [5.2, 1]]) hang(at(rot(pane(1.6, 1.6, 0, 0, 0, { nx: 2, ny: 2 }), 0, -s * Math.PI / 2, 0), s * (X - 0.18), 1.8, z));
  // --- the kitchen
  add(box(3.6, 0.9, 1.4, M.plank('#6f5a42', 1), 0, 0.45, -8.6, 0.02), box(3.8, 0.1, 1.6, M.marble('#e6ded0'), 0, 0.95, -8.6, 0.03), cyl(0.34, 0.24, 0.3, surf('grain', '#c9c2b6', { roughness: 0.3 }), -1.1, 1.15, -8.6, 30), cyl(0.3, 0.3, 0.05, '#ecd6a2', -1.1, 1.28, -8.6, 30), rot(cyl(0.07, 0.07, 1.0, M.wood('#a8753c'), 0.5, 1.08, -8.3, 16), 0, 0, Math.PI / 2), box(1.1, 0.05, 0.7, '#ecd6a2', 0.6, 1.02, -8.75, 0.02), ...[FOOD.cookie, FOOD.ginger, FOOD.sugarcookie].map((f, i) => at(sc(f(), 0.36), 1.5, 1.08, -8.95 + i * 0.35))); walls.push([-1.95, -9.45, 1.95, -7.75]);
  // ovens
  for (const x of [-3.4, -1.1]) { const o = grp(box(1.9, 1.9, 0.9, surf('grain', '#4a4c50', { metalness: 0.7, roughness: 0.4 }), x, 0.95, Z0 + 0.75, 0.04), box(1.4, 0.8, 0.06, '#17110d', x, 0.85, Z0 + 1.22, 0.03), box(1.2, 0.6, 0.05, glow('#ff7a2a', 0.9), x, 0.85, Z0 + 1.23, 0.03), rot(cyl(0.03, 0.03, 1.3, M.iron(), x, 1.38, Z0 + 1.3, 10), 0, 0, Math.PI / 2), ...[-0.5, 0, 0.5].map(k => rot(cyl(0.07, 0.07, 0.06, M.brass(), x + k, 1.62, Z0 + 1.22, 14), Math.PI / 2))); add(o); walls.push([x - 1, Z0, x + 1, Z0 + 1.35]); }
  add(box(5.2, 0.9, 0.9, M.plank('#6f5a42', 1), 3.6, 0.45, Z0 + 0.7, 0.02), box(5.3, 0.1, 1.0, M.marble('#e6ded0'), 3.6, 0.95, Z0 + 0.7, 0.02), ...['#c9584c', '#e0a03a', '#7fa05a', '#6490b8', '#8a5ab0'].map((c, i) => grp(cyl(0.2, 0.2, 0.42, mat('#dfeef0', { transparent: true, opacity: 0.4, roughness: 0.05 }), 1.6 + i * 0.6, 1.22, Z0 + 0.6, 20), cyl(0.17, 0.17, 0.3, c, 1.6 + i * 0.6, 1.17, Z0 + 0.6, 18), cyl(0.21, 0.21, 0.06, M.wood('#6b4a30'), 1.6 + i * 0.6, 1.46, Z0 + 0.6, 18))), at(mini(FOOD.cookie, 0.5), 5.2, 1.08, Z0 + 0.7)); walls.push([0.9, Z0, 6.3, Z0 + 1.25]);
  hang(grp(box(5.2, 0.08, 0.5, M.wood('#6b4a30'), 3.6, 2.3, Z0 + 0.4, 0.01), ...[0, 1, 2, 3, 4].map(i => at(sc(FOOD[['egg', 'honey', 'peanut', 'strawberry', 'cheese'][i]](), 0.6), 1.7 + i * 0.95, 2.58, Z0 + 0.45)))); hang(at(pane(1.8, 1.4, 0, 0, 0, { nx: 3, ny: 2 }), -2.2, 2.9, Z0 + 0.2));
  add(box(1.6, 2.1, 1.0, surf('grain', '#dfe4e6', { roughness: 0.3 }), -7.8, 1.05, Z0 + 0.8, 0.06), box(0.05, 0.7, 0.06, M.iron(), -7.2, 1.2, Z0 + 1.34, 0.01), cyl(0.5, 0.46, 0.8, M.plank('#8a6a48'), -7.9, 0.4, -6.2, 24), cyl(0.5, 0.46, 0.8, M.plank('#8a6a48'), -7.8, 0.4, -7.5, 24), ball(0.4, '#f4ecd8', -7.9, 0.82, -6.2, 1, 0.3, 1)); walls.push([-8.7, Z0, -6.9, Z0 + 1.4]); block(-7.9, -6.2, 0.55); block(-7.8, -7.5, 0.55);
  add(box(3.4, 0.012, 2.2, FL.rug('#8c3f36'), 0, 0.007, -6.6, 0)); pick(grp(box(0.01, 0.01, 0.01, '#000', 0, 1, -8.6, 0)), 'bake'); api.kitchenSpot = B.v(0, 0, -7.1); point('bake', 0, -6.9, 'Bake cookies', () => bakeCookies(), 2.3);
  // --- people
  const cast = [['redpanda', 0.2, -2.75, 0, 'sit', PLACES.cafe.keeper[1], 4, 0.92], ['bear', -7.4, 1.2, 1.5, 'sit', { head: 'beret' }, 4, 0.42], ['mouse', -5.3, 4.8, -1.5, 'sit', { neck: 'ribbon' }, 3, 0.42], ['koala', 7.5, 4.8, -1.5, 'sit', { neck: 'scarf' }, 3, 0.42], ['fox', -4.5, 3.4, 1.5, 'sit', { face: 'glasses' }, 3, 0.42], ['raccoon', 3.2, -10.6, 2.7, 'stand', { head: 'chef' }, 4, 0]].slice(0, phone ? 4 : 6);
  cast.forEach(([sp, x, z, yaw, pose, wear, st, y], i) => { const p = new Pet(cleanPet({ species: sp, stage: st, wear, look: freshLook(sp) }), 1, { plain: true }); p.fit = p.fitTo = Math.min(1, (y > 0.2 && y < 0.6 ? 0.85 : 1.0) / p.size); p.root.position.set(x, y, z); p.face(yaw); p.pose = pose; scene.add(p.root); B.cast.push(p); if (!y) block(x, z, 0.5); if (!i) api.keeper = p; });
  const kb = B.keep(box(1.6, 0.92, 1.1, M.wood('#4a3424'), 0.2, 0.46, -2.85 + CZ, 0.02)); kb.userData.keeperBox = 1; add(kb); api.keeper.root.position.set(0.2, 0.92, -2.75 + CZ);
  // steam from the machine, a glow from the ovens
  const fire = new T.PointLight('#ff8a3a', 0, 6); fire.position.set(-2.2, 1, Z0 + 2.0); add(fire);
  return Object.assign(api, { tick(dt, t) { fire.intensity = api.room === 'kitchen' ? 8 + Math.sin(t * 8) : 0; if (api.room === 'hall' && Math.random() < dt * 2) app.fx.add('smoke', new T.Vector3(-1.4, 1.9, -1.7 + CZ), { vy: 0.4, size: 0.25, life: 1.2 }); } });
}
