// The Arena: a lobby with the challengers' board in front, the sand ring with its stands behind it, and the Power Room at the side.
import T from './three.js';
import { app } from './app.js';
import { PLACES } from './data.js';
import { ball, cyl, box, tor, cone, grp, at, rot, sc, star, glow, mat } from './build.js';
import { surf, phone } from './gfx.js';
import { M, sign, lampMat } from './arch.js';
import { FL, makeBuilding } from './building.js';
import { worker } from './pet.js';
import { armModel } from './weapons.js';
import { POWERS, cantLearn } from './battle.js';
import { pet } from './state.js';

const X = 9, X2 = 17.4, Z0 = -9, ZM = 2.4, Z1 = 8, ZP = -3.4, RZ = -3.4, RR = 4.1;
const ROOM = { powers: { r: [X, ZP, X2, Z1], floor: ['tile', '#4a3f66'], lamp: [13.2, 3.4, 2.4, '#c8a8ff', 13] }, ring: { r: [-X, Z0, X, ZM], floor: ['stone', '#8f7c66'], lamp: [0, 4.6, RZ + 0.6, '#ffdcae', 7] }, hall: { r: [-X, ZM, X, Z1], floor: ['cobble', '#7d7468'], lamp: [0, 3.2, 5.2, '#ffc78e', 14] } };
const WS = [['x', Z0, -X, X, 4.4, '#a8947a'], ['z', -X, Z0, Z1, 3.4, '#9a876e'], ['z', X, Z0, Z1, 3.4, '#9a876e', [[5.3, 'hall', 'powers']]], ['x', ZP, X, X2, 3.6, '#5a4c7a'], ['z', X2, ZP, Z1, 3.4, '#524570'], ['x', ZM, -X, X, 3.2, '#a08c72', [[0, 'hall', 'ring']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, '#7d6c56'], ['x', Z1 + 0.15, 1.5, X2, 0.55, '#7d6c56']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));
const BAN = ['#a8323c', '#2f5a8a', '#d09a2a', '#4a7a3f'];

export function makeArena() {
  const B = makeBuilding({ key: 'arena', hall: 'hall', rooms: ROOM, walls: WS, bounds: [-X, Z0, X2, Z1], stand: new T.Vector3(0, 0, 6.6), trim: '#3f2f22', k: 1.45, f: 1.14, h: 1.25 }), { api, scene, add, hang, block, walls, point, pick, trim } = B, K = B.k;
  const open = () => app.openShop && app.openShop();
  add(box(2.6, 0.012, 5.0, FL.rug('#7a2430'), 0, 0.007, 5.4, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15)))); walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]); point('exit', 0, 7.3, 'Back to town', () => app.goTo('town'), 1.5);
  // --- lobby: the desk, the trophy shelf and the board of challengers
  pick(grp(box(2.5, 1.0, 0.8, M.plank('#5a4030', 1), -5.2, 0.5, 4.5, 0.02), box(2.7, 0.1, 1.0, M.wood('#9a6f48'), -5.2, 1.05, 4.5, 0.03), at(sign('CHALLENGE HERE', 2.2, { h: 0.4, bg: '#3a1f1c' }), -5.2, 0.62, 4.93)), 'desk'); walls.push([-6.6, 4.0, -3.8, 5.0]); point('desk', -5.2, 5.6, 'Pick a battle', open, 1.6);
  const cup = (c, k = 1) => sc(grp(cyl(0.2, 0.09, 0.3, mat(c, { metalness: 0.85, roughness: 0.2 }), 0, 0.42, 0, 24), cyl(0.04, 0.05, 0.16, mat(c, { metalness: 0.85, roughness: 0.2 }), 0, 0.22, 0, 12), cyl(0.16, 0.18, 0.12, M.wood('#3a2a1d'), 0, 0.08, 0, 20), ...[-1, 1].map(s => rot(tor(0.1, 0.022, mat(c, { metalness: 0.85, roughness: 0.2 }), s * 0.22, 0.44, 0), 0, 0, 0))), k);
  add(box(3.0, 1.5, 0.6, M.plank('#4a3426', 1), 5.4, 0.75, ZM + 0.55, 0.02), box(3.2, 0.08, 0.75, M.wood('#7d5a3c'), 5.4, 1.53, ZM + 0.55, 0.02)); ['#c98a5a', '#c4ccd6', '#f0c24a', '#8fe0d8', '#c79aff'].forEach((c, i) => add(at(cup(c, 0.85 + (i === 2 ? 0.3 : 0)), 4.2 + i * 0.6, 1.57, ZM + 0.55))); walls.push([3.8, ZM, 7.0, ZM + 0.95]);
  hang(at(sign('TROPHIES', 2.2, { h: 0.5, bg: '#2a1d14' }), 5.4, 2.85, ZM + 0.25)); for (const s of [-1, 1]) hang(at(sc(grp(rot(armModel('ironsword'), 0, 0, 0.75), rot(armModel('ironsword'), 0, 0, -0.75), at(sc(armModel('woodsh'), 0.52), 0, 0, 0.12)), 1.15), s * 2.9 - (s > 0 ? 0.2 : 0), 2.5, ZM + 0.34));
  hang(grp(box(2.4, 1.8, 0.06, M.wood('#3a2a1d'), -6.2, 2.1, ZM + 0.22, 0.02), box(2.2, 1.6, 0.05, '#e8dcc0', -6.2, 2.1, ZM + 0.26, 0.01), ...[0, 1, 2, 3, 4].map(i => box(1.5 - (i % 2) * 0.3, 0.07, 0.02, i === 4 ? '#a8323c' : '#6b5a44', -6.1, 2.65 - i * 0.26, ZM + 0.3, 0.005))));
  add(...[[-8, 7], [8, 7]].map(([x, z]) => grp(cyl(0.36, 0.32, 0.8, M.plank('#6b4c30', 1), x, 0.4, z, 20), ...[0, 1, 2].map(i => at(rot(sc(armModel(['woodsword', 'thunder', 'bow'][i]), 0.9), 0.15, i * 2, 0.16), x + (i - 1) * 0.12, 0.95, z)))), ...[4.8, 6.6].map(x => grp(box(1.5, 0.12, 0.5, M.wood('#7d5a3c'), x, 0.46, 6.2, 0.02), ...[-0.6, 0.6].map(d => box(0.12, 0.44, 0.44, M.wood('#5a4028'), x + d, 0.22, 6.2, 0.02))))); for (const [x, z] of [[-8, 7], [8, 7]]) block(x, z, 0.45); walls.push([4.0, 5.9, 7.4, 6.5]);
  // --- the ring: sand, a painted circle, four torches
  const sand = cyl(RR, RR, 0.02, surf('earth', '#b08f60', { scale: 0.5, bump: 0.02, roughness: 1 }), 0, 0.012, RZ, 64); sand.castShadow = false; const flat = (R, w, c) => { const m = new T.Mesh(new T.RingGeometry(R - w, R, 72), mat(c, { roughness: 0.9 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
  add(sand); const C = B.v(0, 0, RZ); for (const [R, w, c] of [[RR * K, 0.35, '#7a5a3c'], [RR * K * 0.82, 0.1, '#f4ead4'], [1.1, 0.09, '#f4ead4']]) { const m = B.keep(flat(R, w, c)); m.position.set(C.x, 0.03, C.z); scene.add(m); }
  const paw = B.keep(grp(cyl(0.34, 0.34, 0.012, '#f4ead4', 0, 0, 0.16, 28), ...[-0.42, -0.15, 0.15, 0.42].map((x, i) => cyl(0.13, 0.13, 0.012, '#f4ead4', x, 0, i === 0 || i === 3 ? -0.18 : -0.36, 20)))); paw.position.set(C.x, 0.03, C.z); scene.add(paw);
  const torches = []; for (const [x, z] of [[-5.6, 1.4], [5.6, 1.4], [-5.6, -7.0], [5.6, -7.0]]) { add(grp(cyl(0.16, 0.24, 1.5, M.stone('#8c8070'), x, 0.75, z, 16), cyl(0.28, 0.18, 0.24, M.iron(), x, 1.6, z, 16))); block(x, z, 0.34); const f = B.keep(grp(cone(0.17, 0.55, glow('#ff8a2a', 1.8), 0, 0.28, 0, 10), cone(0.09, 0.36, glow('#ffe08a', 2.2), 0, 0.2, 0.02, 10))); f.position.copy(B.v(x, 1.7, z)); scene.add(f); torches.push(f); }
  // the stands: three steps at the back, two at each side
  const step = (x1, z1, x2, z2, h) => { add(box(x2 - x1, h, z2 - z1, M.stone('#9c8d78'), (x1 + x2) / 2, h / 2, (z1 + z2) / 2, 0.02)); };
  step(-X + 0.2, -8.9, X - 0.2, -8.2, 1.0); step(-X + 0.2, -8.2, X - 0.2, -7.6, 0.55); B.rawWalls.push([-X * K, Z0 * K, X * K, -7.55 * K]); for (const s of [-1, 1]) { const a = s < 0 ? -X + 0.15 : X - 1.5, b = s < 0 ? -X + 1.5 : X - 0.15; step(a, -7.4, b, 1.6, 0.5); B.rawWalls.push([a * K, -7.5 * K, b * K, 1.7 * K]); }
  for (let i = 0; i < 7; i++) { const x = -7.5 + i * 2.5; hang(at(grp(box(1.0, 1.7, 0.04, M.cloth(BAN[i % 4]), 0, 0, 0, 0.01), rot(cone(0.5, 0.4, M.cloth(BAN[i % 4]), 0, -1.02, 0, 3), Math.PI), i % 2 ? star(0.24, 0.03, M.brass(), 0, 0.1, 0.05) : sc(armModel('woodsh'), 0.5).translateZ(0.08)), x, 3.0, Z0 + 0.22)); }
  hang(at(sign('THE ARENA', 4.4, { h: 0.9, bg: '#3a1f1c' }), 0, 4.6, Z0 + 0.3));
  point('ring', 0, RZ, 'Battle here', open, 2.4);
  point('job', -4.6, 1.2, 'Work as a snack thrower', () => app.startJob('arena'), 1.3);
  api.ringSpot = C; api.ringSize = RR * K;
  // --- the Power Room: a crystal on a stand for every Arena power, round a glowing circle
  const gems = []; { const at0 = [[10.1, -2.65], [11.35, -2.65], [12.6, -2.65], [13.85, -2.65], [15.1, -2.65], [16.4, -2.5], [16.6, -1.1], [16.6, 0.2], [16.6, 1.5], [16.6, 2.8], [16.6, 4.1], [16.6, 5.4], [16.4, 6.8], [15.0, 7.2], [13.7, 7.2], [9.8, -1.3], [9.8, 0], [9.8, 1.3], [9.8, 2.6], [12.4, 7.2]];
    POWERS.forEach((w, n) => { if (!w) return; const [x, z] = at0[n - 1], g = sc(grp(cyl(0.36, 0.46, 0.8, M.stone('#3f3654'), 0, 0.4, 0, 8), cyl(0.44, 0.44, 0.07, M.brass(), 0, 0.83, 0, 8), tor(0.36, 0.022, glow(w.color, 1.3), 0, 0.88, 0).rotateX(Math.PI / 2)), 0.78), gem = new T.Mesh(new T.OctahedronGeometry(0.3, 0), new T.MeshStandardMaterial({ color: w.color, emissive: w.color, emissiveIntensity: 0.9, roughness: 0.1, transparent: true, opacity: 0.92 })); gem.scale.set(0.8, 1.35, 0.8); gem.position.y = 1.42; g.add(gem); g.position.set(x, 0, z); pick(g, 'pow:' + w.id); block(x, z, 0.4); gems.push([gem, w, n]);
      const dx = x > 16 ? -0.75 : x < 10 ? 0.75 : 0, dz = z < -2 ? 0.75 : z > 6.5 ? -0.75 : 0; point('pow:' + w.id, x + dx, z + dz, () => `${pet().pows.includes(w.id) || cantLearn(pet().species, w.id) ? 'Look at' : 'Train'} ${w.name}`, () => app.openShop('pow', w.id), 0.85); });
    for (const [R, w, c] of [[2.6, 0.07, '#c8a8ff'], [2.2, 0.04, '#8ad4ff'], [0.7, 0.05, '#ffd88a']]) { const m = B.keep(flat(R, w, c)); m.material = glow(c, 1); m.position.copy(B.v(13.2, 0, 2.4)).setY(0.03); scene.add(m); }
    hang(at(sign('POWER ROOM', 3.4, { h: 0.7, bg: '#2a1f44' }), 13.2, 3.1, ZP + 0.25)); for (const x of [10.2, 16.2]) hang(at(grp(box(0.9, 1.9, 0.05, M.cloth('#4a2f7a'), 0, 0, 0, 0.01), rot(cone(0.45, 0.4, M.cloth('#4a2f7a'), 0, -1.12, 0, 3), Math.PI), star(0.26, 0.03, M.brass(), 0, 0.2, 0.05)), x, 2.5, ZP + 0.2)); point('circle', 13.2, 2.4, 'See the Arena powers', open, 1.4); }
  const orb = B.keep(new T.Mesh(new T.IcosahedronGeometry(0.42, 0), new T.MeshStandardMaterial({ color: '#e8dcff', emissive: '#a878ff', emissiveIntensity: 1, roughness: 0.05 }))); orb.position.copy(B.v(13.2, 0, 2.4)).setY(2.6); scene.add(orb);
  // --- people: the keeper, and the crowd on the steps
  const crowd = [['bunny', -3.2, -7.9, 0, 0.55, {}, 3], ['pony', -0.9, -8.5, 0, 1.0, { neck: 'ribbon' }, 3], ['koala', 1.4, -7.9, 0, 0.55, { head: 'beret' }, 3], ['penguin', 3.6, -8.5, 0, 1.0, { neck: 'scarf' }, 2], ['monkey', -8.2, -4.6, Math.PI / 2, 0.5, {}, 4], ['frog', 8.2, -3.4, -Math.PI / 2, 0.5, { neck: 'bowtie' }, 3], ['capybara', -8.2, -1.2, Math.PI / 2, 0.5, {}, 3], ['duck', 8.2, -5.8, -Math.PI / 2, 0.5, {}, 2]].slice(0, phone ? 4 : 8);
  const cast = [['rhino', -5.2, 3.6, 0, 0, PLACES.arena.keeper[1], 7], ...crowd], seats = [];
  cast.forEach(([sp, x, z, yaw, y, wear, st], i) => { const p = worker(sp, st, wear, sp === 'rhino' ? 'blackrhino' : ''); p.fit = p.fitTo = Math.min(1, (i ? 0.95 : 1.3) / p.size); p.root.position.set(x, y, z); p.face(yaw); p.pose = i ? 'sit' : 'stand'; scene.add(p.root); B.cast.push(p); if (i) { p.sit0 = yaw; seats.push(p); } else api.keeper = p; });
  { const p = worker('owl', 7, { head: 'wizard' }, ''); p.fit = p.fitTo = Math.min(1, 1.15 / p.size); p.root.position.copy(B.v(13.2, 0, 0.2)); p.face(0); p.pose = 'stand'; B.keep(p.root); scene.add(p.root); B.cast.push(p); block(13.2, 0.2, 0.5); }
  api.seats = seats;
  const spin = new T.Vector3(), lamp = new T.PointLight('#ff9a4a', 0, 14); lamp.position.set(0, 3.4, RZ + 2); add(lamp);
  return Object.assign(api, {
    // everybody on the steps jumps up and shouts
    cheer(big) { for (const p of seats) { p.joy = big ? 2.4 : 1.1; if (big || Math.random() < 0.5) p.jump(big ? 2.6 : 1.8); } },
    // a crystal flares up when its power is learned
    glowPower(id) { const g = gems.find(q => q[1].id === id); if (!g) return; g[0].getWorldPosition(spin); for (let i = 0; i < 40; i++) app.fx.add(i % 2 ? 'glow' : 'spark', spin, { vx: (Math.random() - 0.5) * 4, vz: (Math.random() - 0.5) * 4, vy: Math.random() * 3, size: 0.4, life: 1.2, color: g[1].color }); },
    tick(dt, t) { if (api.room === 'powers' || api.room === 'hall') { for (const [g, w, i] of gems) { const own = pet().pows.includes(w.id), use = pet().pow4.includes(w.id); g.rotation.y = t * (use ? 2 : 0.8) + i; g.position.y = 1.42 + Math.sin(t * 1.6 + i) * 0.06; g.material.emissiveIntensity = (own ? 0.9 : 0.35) + (use ? 0.6 + Math.sin(t * 4) * 0.3 : 0); } orb.rotation.set(t * 0.5, t * 0.8, 0); orb.position.y = 2.6 + Math.sin(t) * 0.12; if (Math.random() < dt * 4) app.fx.add('glow', spin.copy(orb.position), { vy: 0.2, size: 0.3, life: 1, color: '#c8a8ff' }); } for (let i = 0; i < torches.length; i++) { const f = torches[i]; f.scale.set(1, 0.9 + Math.sin(t * 9 + i * 2) * 0.16, 1); f.rotation.y = t * 2 + i; } lamp.intensity = api.room === 'ring' ? 7 + Math.sin(t * 7) * 0.5 : 2; },
  });
}
