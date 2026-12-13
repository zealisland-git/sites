// The Weapon Store: weapons on stands in the front hall, and the shield room with the forge behind it.
import T from './three.js';
import { app } from './app.js';
import { PLACES } from './data.js';
import { ball, cyl, box, tor, cone, grp, at, rot, sc, ring, glow } from './build.js';
import { surf, phone } from './gfx.js';
import { M, pane, lantern, lampMat } from './arch.js';
import { FL, makeBuilding } from './building.js';
import { worker } from './pet.js';
import { WEAPONS, SHIELDS } from './battle.js';
import { armModel } from './weapons.js';

const X = 7, Z0 = -8, ZM = -2.6, Z1 = 6;
const ROOM = { shield: { r: [-X, Z0, X, ZM], floor: ['stone', '#8a8074'], lamp: [0, 3.2, -5, '#ffb070', 15] }, hall: { r: [-X, ZM, X, Z1], floor: ['plank', '#5f4632'], lamp: [0, 3.2, 1.8, '#ffd09a', 15] } };
const WS = [['x', Z0, -X, X, 4, '#7d7264'], ['z', -X, Z0, Z1, 3.2, '#6f6254'], ['z', X, Z0, Z1, 3.2, '#6f6254'], ['x', ZM, -X, X, 3.2, '#7a4a3a', [[4.3, 'hall', 'shield']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, '#57493c'], ['x', Z1 + 0.15, 1.5, X, 0.55, '#57493c']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));

export function makeArmory() {
  const B = makeBuilding({ key: 'weapon', hall: 'hall', rooms: ROOM, walls: WS, bounds: [-X, Z0, X, Z1], stand: new T.Vector3(0, 0, 4.5), trim: '#2b2320', k: 1.4, f: 1.12, h: 1.2 }), { api, scene, add, hang, block, walls, point, pick, trim } = B, K = B.k;
  add(box(2.4, 0.012, 5.4, FL.rug('#6b2430'), 0, 0.007, 3.1, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15)))); walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]); point('exit', 0, 5.3, 'Back to town', () => app.goTo('town'), 1.4);
  // --- a stand with something to buy on it. The thing floats and turns
  const spin = []; const dark = M.wood('#4a3222'), top = M.marble('#d8cfc0');
  const stand = (id, x, z, o = {}) => {
    const a = WEAPONS[id] || SHIELDS[id], h = o.h || 0.62, g = grp(cyl(0.42, 0.48, h, o.big ? M.stone('#5a5264') : dark, 0, h / 2, 0, 28), cyl(0.47, 0.47, 0.07, o.big ? M.brass() : top, 0, h + 0.03, 0, 28), tor(0.4, 0.022, glow(a.color, 1.0), 0, h + 0.075, 0).rotateX(Math.PI / 2)), m = armModel(id), t = new T.Group(); m.rotation.z = WEAPONS[id] ? -0.35 : 0; sc(m, o.k || 0.92); t.add(m); t.position.y = h + 0.8; g.add(t); g.position.set(x, 0, z); pick(g, 'arm:' + id); block(x, z, 0.5); spin.push([t, h + 0.8, spin.length, WEAPONS[id] ? 1 : 0.5]);
    point('arm:' + id, x + (o.dx || 0), z + (o.dz || 0), () => `Look at the ${a.name}`, () => app.openShop('arm', id), 1.15);
  };
  const W = Object.keys(WEAPONS); [4.4, 2.75, 1.1, -0.55].forEach((z, i) => { stand(W[i], -6.2, z, { dx: 0.8 }); stand(W[i + 4], 6.2, z + 0.3, { dx: -0.8 }); });
  [[-3.3, 3.6], [-3.3, 1.7], [3.3, 3.6], [3.3, 1.7]].forEach(([x, z], i) => stand(W[i + 8], x, z, { dx: x < 0 ? 0.6 : -0.6 })); stand(W[12], 0.2, 1.0, { h: 0.8, k: 1.15, big: 1, dz: 0.7 });
  // --- the counter
  pick(grp(box(3.4, 1.0, 0.8, M.plank('#4a3426', 1), -2.7, 0.5, -1.0, 0.02), box(3.6, 0.1, 1.0, M.wood('#8a6242'), -2.7, 1.05, -1.0, 0.03), ...[-3.9, -1.5].map(x => box(0.14, 1.0, 0.84, M.iron(), x, 0.5, -1.0, 0.02))), 'counter'); walls.push([-4.5, -1.5, -0.9, -0.5]); point('counter', -2.7, -0.1, 'Talk to the weapon maker', () => app.openShop(), 1.3);
  // --- things on the walls
  hang(at(sc(grp(rot(armModel('ironsword'), 0, 0, 0.75), rot(armModel('ironsword'), 0, 0, -0.75), at(sc(armModel('ironsh'), 0.6), 0, -0.05, 0.12)), 1.4), -2.7, 2.4, ZM + 0.34));
  for (const [z, s] of [[3.6, -1], [0.4, -1], [3.9, 1], [0.7, 1]]) hang(at(rot(grp(box(0.9, 1.7, 0.05, M.cloth(s < 0 ? '#7a2a34' : '#2f4a6b'), 0, 0, 0, 0.01), rot(cone(0.45, 0.4, M.cloth(s < 0 ? '#7a2a34' : '#2f4a6b'), 0, -1.0, 0, 3), Math.PI), sc(armModel(s < 0 ? 'woodsh' : 'potlid'), 0.5).translateZ(0.1)), 0, -s * Math.PI / 2, 0), s * (X - 0.2), 2.3, z));
  for (const x of [-5.4, 0.6]) hang(lantern(x, 2.4, ZM + 0.35, 1.6));
  add(...[[6.2, 5.3], [-6.2, 5.6]].map(([x, z]) => grp(cyl(0.36, 0.32, 0.8, M.plank('#6b4c30', 1), x, 0.4, z, 20), ...[0, 1, 2].map(i => at(rot(sc(armModel(['woodsword', 'stick', 'woodsword'][i]), 0.9), 0.2, i * 2, 0.16), x + (i - 1) * 0.12, 0.95, z))))); for (const [x, z] of [[6.2, 5.3], [-6.2, 5.6]]) block(x, z, 0.45);
  // --- the shield room: five shields and the forge
  Object.keys(SHIELDS).forEach((id, i) => stand(id, -2.6 + i * 1.95, -6.9, { dz: 0.8, h: 0.5 }));
  add(box(2.2, 1.0, 1.5, M.brick('#5a3a30'), -5.7, 0.5, -6.9, 0.03), box(1.6, 0.14, 1.0, glow('#ff6a1f', 1.6), -5.7, 1.02, -6.9, 0.03), box(2.0, 1.6, 1.2, M.brick('#4a3028'), -5.7, 2.7, -7.1, 0.03), ...Array.from({ length: 7 }, (_, i) => ball(0.13, glow(i % 2 ? '#ff8a2a' : '#c9401f', 1.4), -6.2 + i * 0.17, 1.1, -6.9 + (i % 3 - 1) * 0.2, 1, 0.7, 1))); walls.push([-6.9, -7.8, -4.5, -6.0]);
  add(grp(cyl(0.34, 0.4, 0.55, M.plank('#6b4c30', 1), -4.2, 0.28, -4.7, 20), box(0.4, 0.14, 0.3, M.iron(), -4.2, 0.5, -4.7, 0.03), box(0.95, 0.2, 0.4, M.iron(), -4.2, 0.66, -4.7, 0.04), rot(cone(0.18, 0.5, M.iron(), -3.5, 0.68, -4.7, 12), 0, 0, -Math.PI / 2), at(rot(sc(armModel('hammer'), 0.5), 0, 0.4, 1.4), -4.25, 0.86, -4.6))); block(-4.2, -4.7, 0.6); point('job', -2.9, -4.2, 'Work as a weapon smith', () => app.startJob('weapon'), 1.25);
  api.forge = { anvil: B.v(-4.2, 0.95, -4.7), fire: B.v(-5.7, 1.2, -6.6), tub: B.v(6.1, 0.9, -7.1), stand: B.v(-2.75, 0, -5.0) };
  add(grp(cyl(0.45, 0.42, 0.7, M.plank('#5a4028', 1), 6.1, 0.35, -7.1, 22), cyl(0.4, 0.4, 0.04, surf('grain', '#3f6f86', { roughness: 0.1 }), 6.1, 0.68, -7.1, 22))); block(6.1, -7.1, 0.5);
  hang(at(pane(1.6, 1.2, 0, 0, 0, { nx: 3, ny: 2 }), 2, 3.0, Z0 + 0.2)); add(box(6.4, 0.012, 1.6, FL.rug('#4a3a5a'), 1.3, 0.007, -5.4, 0));
  // --- people
  const cast = [['badger', -2.7, -1.75, 0, 'stand', PLACES.weapon.keeper[1], 7, 0.8, 'honey'], ['bear', -5.2, -4.6, 1.4, 'stand', { neck: 'bandana' }, 5, 0], ['meerkat', 4.6, 4.9, 3.0, 'stand', { head: 'beret' }, 4, 0]].slice(0, phone ? 2 : 3);
  cast.forEach(([sp, x, z, yaw, pose, wear, st, y, br], i) => { const p = worker(sp, st, wear, br); p.fit = p.fitTo = Math.min(1, (i ? 1.0 : 1.15) / p.size); p.root.position.set(x, y, z); p.face(yaw); p.pose = pose; scene.add(p.root); B.cast.push(p); if (i) block(x, z, 0.5); else api.keeper = p; });
  add(box(1.5, 0.7, 0.8, M.wood('#3f2d20'), -2.7, 0.35, -1.85, 0.02));
  const fire = new T.PointLight('#ff7a2a', 0, 7); fire.position.set(-5.4, 1.7, -6.0); add(fire);
  const tmp = new T.Vector3();
  return Object.assign(api, { tick(dt, t) {
    for (const [g, y, i, s] of spin) { g.rotation.y = t * 0.9 * s + i; g.position.y = y + Math.sin(t * 1.7 + i) * 0.05; }
    fire.intensity = api.room === 'shield' ? 13 + Math.sin(t * 9) * 2 : 4; if (api.room === 'shield' && Math.random() < dt * 5) app.fx.add('spark', tmp.set(-5.7 * K + (Math.random() - 0.5), 1.3, -6.9 * K + (Math.random() - 0.5)), { vy: 1.2, size: 0.14, life: 1.1, color: '#ff9a4a' });
  } });
}
