// The School & Nursery: one big building you walk around in, with a room for everything.
import T from './three.js';
import { app } from './app.js';
import { S, pet, finishNeed, addXp, spend, stat, save } from './state.js';
import { ROOMS, PLACES, SKILLS, TRICKS } from './data.js';
import { ball, cyl, box, tor, cone, cap, star, heart, disc, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, damp, clamp } from './build.js';
import { surf, phone } from './gfx.js';
import { FL, makeBuilding } from './building.js';
import { M, pane, arch, sign, lantern, pot, lampMat } from './arch.js';
import { FURN_MODEL, FOOD } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { buildHatchery } from './hatch.js';
import { sfx, pad } from './audio.js';
import * as play from './play.js';

const C = c => new T.Color(c), V = new T.Vector3();
const N = -13, HN = -3.5, HS = 1.5, F = 9, PL = '#b8a488';
const ROOM = {
  hatchery: { r: [-21, N, -7, HN], floor: ['cobble', '#4a445c'], lamp: [-14, 3.2, -8.8, '#9a78ff', 26] }, learning: { r: [-7, N, 5, HN], floor: ['plank', '#94704c'], lamp: [-1, 3.4, -8, '#ffd9a8', 15] }, tricks: { r: [5, N, 21, HN], floor: ['plank', '#a8794c'], lamp: [13, 3.4, -8.4, '#ffb070', 22] },
  resting: { r: [-21, HS, -11.5, F], floor: ['rug', '#3f4a74'], lamp: [-16, 2.8, 5, '#7f90ff', 11] }, playroom: { r: [-11.5, HS, -3.5, F], floor: ['rug', '#9a5a72'], lamp: [-7.5, 3, 5, '#ffc0d8', 12] }, library: { r: [3.5, HS, 12, F], floor: ['plank', '#5f4028'], lamp: [8, 3, 5, '#ffc078', 14] }, lunch: { r: [12, HS, 21, F], floor: ['tile', '#d8cbb4'], lamp: [16.5, 3, 5, '#ffd9a8', 13] },
  hall: { r: [-21, HN, 21, F], areas: [[-21, HN, 21, HS], [-3.5, HS, 3.5, F]], floor: ['tile', '#cfc2ac'], lamp: [0, 3.2, -1, '#ffc78e', 12], follow: 1 },
};
// [axis, position, from, to, height, colour, doors]
const WALLS = [['x', N, -21, -7, 4.2, '#4b455e'], ['x', N, -7, 5, 4.2, '#8fa08a'], ['x', N, 5, 21, 4.2, '#b0705a'], ['z', -21, N, F, 3.2, PL], ['z', 21, N, F, 3.2, PL],
  ['x', HN, -21, 21, 2.7, PL, [[-14, 'hall', 'hatchery'], [-1, 'hall', 'learning'], [13, 'hall', 'tricks']]], ['x', HS, -21, -3.5, 2.7, PL, [[-16.25, 'hall', 'resting'], [-7.5, 'hall', 'playroom']]], ['x', HS, 3.5, 21, 2.7, PL, [[7.75, 'hall', 'library'], [16.5, 'hall', 'lunch']]],
  ['z', -7, N, HN, 2.5, '#7a7590'], ['z', 5, N, HN, 2.5, '#a08a6a'], ['z', -11.5, HS, F, 2.5, '#8a7a98'], ['z', -3.5, HS, F, 1.5, '#c49aa8'], ['z', 3.5, HS, F, 1.5, '#8a6a4c'], ['z', 12, HS, F, 2.5, '#a88a60'], ['x', F + 0.15, -21, -1.5, 0.55, '#a89070'], ['x', F + 0.15, 1.5, 21, 0.55, '#a89070']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));

const FACTS = ['Otters hold paws while they nap so they don’t drift apart.', 'Every zebra has its own pattern of stripes, like a fingerprint.', 'Axolotls can grow back a lost leg.', 'A happy bunny jumps and twists in the air. It is called a binky.', 'Sloths only climb down from their tree about once a week.', 'Koalas can sleep for up to 20 hours a day.', 'An owl can turn its head most of the way around.', 'Cheetahs can run about as fast as a car on a highway.', 'A giraffe’s tongue is about as long as your arm.', 'A group of flamingos is called a flamboyance.', 'Elephants can feel far-away rumbles through their feet.', 'Beavers have orange teeth because there is iron in them.', 'Capybaras are the biggest rodents in the world.', 'Meerkats take turns being the lookout.', 'Happy ferrets hop sideways in a silly dance.', 'Polar bears have black skin under their white fur.', 'A hedgehog has thousands of quills.', 'Red pandas use their tails as blankets.', 'Wolves howl to find each other across long distances.', 'Penguins can drink salty sea water.'];

export function makeSchool() {
  const B = makeBuilding({ key: 'school', hall: 'hall', rooms: ROOM, walls: WALLS, bounds: [-21, N, 21, F], stand: new T.Vector3(0, 0, 7.0), k: 1.4, f: 1.14, h: 1.2 }), { api, scene, add, block, walls, point, pick, points, picks, trim, hang } = B, K = B.k, FF = B.f;
  add(box(40.5, 0.012, 1.9, FL.rug('#8c3f36'), 0, 0.006, -1, 0), box(2.6, 0.012, 7.4, FL.rug('#8c3f36'), 0, 0.007, 4.9, 0));
  add(box(3, 0.02, 0.9, FL.rug('#4a5a3c'), 0, 0.012, F - 0.1, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, F + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, F + 0.15)))); walls.push([-1.5, F + 0.35, 1.5, F + 0.8]);

  // what you can do: a place to stand, a label, and what happens
  const open = () => app.openShop && app.openShop();

  // --- entrance hall
  add(...[-18, -9, 5.5, 18.5].map(x => pot(x, HN + 0.55, 1.2)), ...[-19.5, 19.5].map(x => pot(x, HS - 0.6, 1.4)), ...[-11.9, 12.1].map(x => grp(box(2.0, 0.1, 0.6, M.wood('#7d5a3c'), x, 0.46, HS - 0.55, 0.02), ...[-0.8, 0.8].map(s => box(0.1, 0.46, 0.5, M.iron(), x + s, 0.23, HS - 0.55, 0.01))))); for (const x of [-11.9, 12.1]) block(x, HS - 0.55, 0.9); for (const [x, z] of [[-18, HN + 0.55], [-9, HN + 0.55], [5.5, HN + 0.55], [18.5, HN + 0.55], [-19.5, HS - 0.6], [19.5, HS - 0.6]]) block(x, z, 0.45);
  pick(grp(box(2.4, 1.0, 0.9, M.plank('#6b4a30', 1), -2.0, 0.5, 4.2, 0.03), box(2.6, 0.08, 1.1, M.marble('#d8cfc0'), -2.0, 1.04, 4.2, 0.03), ball(0.12, M.brass(), -1.4, 1.16, 4.3, 1, 0.7, 1), box(0.5, 0.06, 0.36, '#f0e6d0', -2.4, 1.11, 4.3, 0.01)), 'desk'); block(-2.0, 4.2, 1.15); point('desk', -0.5, 4.9, 'Ask at the front desk', open);
  const mapT = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#efe4cc'; c.fillRect(0, 0, w, h); const X = x => 18 + (x + 21) / 42 * (w - 36), Z = z => 18 + (z - N) / (F - N) * (h - 36); c.font = '600 22px Figtree, system-ui, sans-serif'; c.textAlign = 'center'; for (const k in ROOM) { if (k === 'hall') continue; const r = ROOM[k].r; c.fillStyle = ROOMS[k].color; c.globalAlpha = 0.75; c.fillRect(X(r[0]) + 2, Z(r[1]) + 2, X(r[2]) - X(r[0]) - 4, Z(r[3]) - Z(r[1]) - 4); c.globalAlpha = 1; c.fillStyle = '#1d1411'; const w2 = ROOMS[k].name.split(' '); w2.forEach((t, i) => c.fillText(t, X((r[0] + r[2]) / 2), Z((r[1] + r[3]) / 2) + 8 + (i - (w2.length - 1) / 2) * 24)); } c.fillStyle = '#1d1411'; c.fillText('You are', X(0), Z(4.5)); c.fillText('here', X(0), Z(7)); });
  const board = new T.Mesh(new T.PlaneGeometry(2.5, 1.46), new T.MeshStandardMaterial({ map: mapT, roughness: 0.9 })); board.position.set(2.35, 1.35, 3.4); board.rotation.x = -0.14; pick(grp(board, at(rot(box(2.7, 1.64, 0.08, M.wood('#4a3424'), 0, 0, 0, 0.02), -0.14), 2.35, 1.34, 3.35), ...[-1, 1].map(s => cyl(0.06, 0.06, 1.0, M.wood('#4a3424'), 2.35 + s * 1.1, 0.5, 3.3, 8))), 'map'); block(2.35, 3.4, 1.1);
  point('map', 1.6, 4.6, 'Look at the floor map', open); point('exit', 0, 8.1, 'Back to town', () => app.goTo('town'), 1.9);

  // --- hatchery
  const hatch = buildHatchery(scene, -14 * K, -7.6 * K, K); for (const e of hatch.eggs) { const ex = e.x / K, ez = e.z / K; block(ex, ez, 0.52); picks.push(e.g); const dx = -14 - ex, dz = -7.6 - ez, l = Math.hypot(dx, dz); point('egg:' + e.id, ex + dx / l * 0.95, ez + dz / l * 0.95, null, () => { app.pickEgg && app.pickEgg(e.id); }, 1.0); }
  picks.push(hatch.nest); block(-14, -7.6, 0.95); point('nest', -14, -6.0, () => (S.egg ? 'Hatch your egg' : 'Choose an egg'), open, 1.35); point('eggjob', -17.6, -4.9, 'Work as egg keeper', () => app.startJob && app.startJob('school'), 1.4);

  // --- learning room
  const bt = canvasTex(1024, 440, (c, w, h) => { c.fillStyle = '#24372e'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(235,232,220,.86)'; c.font = '64px Marcellus, Georgia, serif'; c.fillText('Today', 70, 110); c.font = '40px Marcellus, Georgia, serif'; c.strokeStyle = c.fillStyle; c.lineWidth = 4; Object.values(SKILLS).forEach((k, i) => { c.fillText(k.title, 110, 190 + i * 74); c.beginPath(); c.arc(80, 178 + i * 74, 9, 0, 7); c.stroke(); }); c.font = '150px Marcellus, Georgia, serif'; c.fillText('A+', 700, 270); });
  const bd = new T.Mesh(new T.PlaneGeometry(5.2, 2.2), new T.MeshStandardMaterial({ map: bt, roughness: 0.95 })); bd.position.set(-1, 2.5, N + 0.2); hang(grp(bd, box(5.5, 2.5, 0.08, M.wood('#4a3424'), -1, 2.5, N + 0.13, 0.02), box(5, 0.08, 0.2, M.wood('#5a4028'), -1, 1.28, N + 0.22, 0.01))); hang(at(pane(1.3, 1.7, 0, 0, 0, { nx: 2, ny: 3 }), -5.4, 2.4, N + 0.18)); hang(at(pane(1.3, 1.7, 0, 0, 0, { nx: 2, ny: 3 }), 3.4, 2.4, N + 0.18));
  [[-5.6, -6.6], [-4.0, -6.6], [2.0, -6.6], [3.6, -6.6]].forEach(([x, z], i) => { add(grp(box(1.3, 0.06, 0.75, M.wood('#85603f'), x, 0.7, z, 0.01), ...[[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]].map(([a, b]) => cyl(0.03, 0.03, 0.7, M.iron(), x + a, 0.35, z + b, 8)), box(0.36, 0.07, 0.26, ['#6e2f30', '#2f4a5c', '#8c6a2c', '#3f5233'][i], x - 0.2, 0.77, z, 0.01))); block(x, z, 0.75); });
  const stations = [['speed', -5.0, -10.3, grp(...[-0.7, 0.7].map(s => cyl(0.05, 0.06, 0.8, M.wood('#4a3424'), s, 0.4, 0, 10)), ...[0.62, 0.36].map((y, i) => rot(cyl(0.045, 0.045, 1.5, i ? M.wood('#8a6a48', 1) : surf('wood', '#8c2f26', { scale: 0.7, bump: 0.01 }), 0, y, 0, 10), 0, 0, Math.PI / 2)))], ['smarts', -1, -10.3, grp(...['#c9584c', '#d9a441', '#7fa05a', '#6490b8'].map((c, i) => cyl(0.3, 0.34, 0.14, glow(c, 0.5), (i - 1.5) * 0.75, 0.07, 0, 24)))], ['focus', 3.0, -10.3, grp(cyl(0.42, 0.32, 0.5, M.plank('#8a6a48'), 0, 0.25, 0, 20), ...[0, 1, 2, 3].map(i => at(sc(FOOD[['apple', 'biscuit', 'carrot', 'melon'][i]](), 0.5), Math.cos(i * 1.6) * 0.2, 0.58, Math.sin(i * 1.6) * 0.2)))]];
  for (const [k, x, z, g] of stations) { pick(at(g, x, 0, z), 'class:' + k); add(at(rot(cyl(1.1, 1.1, 0.02, FL.rug('#5c7a4c'), 0, 0, 0, 40), 0), x, 0.012, z)); block(x, z, 0.55); point('class:' + k, x, z + 1.2, `Start ${SKILLS[k].title}`, () => app.startClass && app.startClass(k), 1.4); }

  // --- trick hall
  const sx = 13, sz = -9.2; add(cyl(2.7, 2.85, 0.2, M.plank('#9a6a3c', 1), sx, 0.1, sz, 56), tor(2.72, 0.05, glow('#ffc070', 1.6), sx, 0.2, sz).rotateX(Math.PI / 2), disc(2.5, FL.rug('#7a2f2a'), sx, 0.206, sz, 56));
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) hang(rot(cyl(0.28, 0.34, 3.7, surf('fabric', i % 2 ? '#7a1f28' : '#8c2a30', { scale: 2, bump: 0.03 }), sx + s * (3.4 + i * 0.46), 1.85, N + 0.5 - (i % 2) * 0.12, 12), 0, 0, 0)); add(tor(0.62, 0.06, mat(s < 0 ? '#2f7a9a' : '#b5842a', { roughness: 0.4 }), sx + s * 5.4, 1.0, -8.4), cyl(0.05, 0.12, 0.4, M.iron(), sx + s * 5.4, 0.2, -8.4, 10), at(sc(FURN_MODEL.toyball(), 0.9), sx + s * 6.5, 0, -5.4)); block(sx + s * 5.4, -8.4, 0.6); block(sx + s * 6.5, -5.4, 0.5); }
  hang(box(8, 0.5, 0.3, surf('fabric', '#7a1f28', { scale: 2, bump: 0.03 }), sx, 3.75, N + 0.4, 0.06)); add(...[-2.4, 0, 2.4].map((x, i) => grp(box(0.9, 0.7, 0.5, M.marble('#d0c6b4'), 18 + (i - 1) * 1.1, 0.35, N + 0.55, 0.02), star(0.2 + (i === 1) * 0.06, 0.05, M.brass(), 18 + (i - 1) * 1.1, 1.0, N + 0.55)))); block(16.9, N + 0.55, 0.7); block(18, N + 0.55, 0.7); block(19.1, N + 0.55, 0.7);
  point('tricks', sx, sz + 0.4, 'Teach a trick', open, 2.9); const stage3 = B.v(sx, 0.21, sz);

  // --- resting room
  const beds = [[-19.4, 3.5], [-13.2, 3.5], [-19.3, 7.0], [-13.3, 7.0]]; beds.forEach(([x, z], i) => { pick(grp(at(sc(FURN_MODEL[i % 2 ? 'bunk' : 'cushion'](), 0.95), x, 0, z)), 'nap:' + i); block(x, z, 0.85); if (i !== 1) point('nap:' + i, x + (x < -16 ? 1.25 : -1.25), z + 0.5, 'Take a nap', () => nap(i), 1.35); });
  add(at(FURN_MODEL.moonlamp(), -20.3, 0, 2.2), at(FURN_MODEL.moonlamp(), -12.1, 0, 2.2), at(sc(FURN_MODEL.starrug(), 1.2), -16.3, 0, 6.2), ...ring(9, (a, i) => { const s = star(0.1, 0.03, glow('#ffe6a0', 1.2), -20.9, 1.6 + (i % 3) * 0.4, 2.4 + i * 0.7); s.rotation.y = Math.PI / 2; return s; })); block(-20.3, 2.2, 0.4); block(-12.1, 2.2, 0.4);

  // --- playroom
  add(at(rot(sc(FURN_MODEL.slide(), 1.05), 0, 0.9, 0), -10.2, 0, 5.0), at(sc(FURN_MODEL.teddy(), 1.1), -4.4, 0, 2.4), at(sc(FURN_MODEL.toyball(), 0.8), -10.6, 0, 7.9)); block(-10.2, 5.0, 1.1); block(-4.4, 2.4, 0.6); block(-10.6, 7.9, 0.45);
  const pr = rng(12), pit = new T.InstancedMesh(new T.SphereGeometry(0.13, 12, 9), surf('grain', '#ffffff', { roughness: 0.35 }), 130), m4 = new T.Matrix4(), col = C('#fff'); for (let i = 0; i < 130; i++) { const a = pr() * 6.28, r = Math.sqrt(pr()) * 1.15; m4.setPosition(-5.3 + Math.cos(a) * r, 0.12 + pr() * 0.22, 5.2 + Math.sin(a) * r); pit.setMatrixAt(i, m4); pit.setColorAt(i, col.set(['#c9584c', '#d9a441', '#6f9a5a', '#6490b8', '#a06ab0'][i % 5])); } pit.castShadow = true; add(tor(1.3, 0.16, surf('fabric', '#e0b04a', { scale: 2, bump: 0.02 }), -5.3, 0.16, 5.2).rotateX(Math.PI / 2), pit); block(-5.3, 5.2, 1.35);
  pick(grp(cyl(0.34, 0.42, 0.7, mat('#5a9aa8', { roughness: 0.4 }), -8.2, 0.35, 6.2, 24), cyl(0.12, 0.2, 0.3, M.brass(), -8.2, 0.85, 6.2, 16), tor(0.2, 0.03, M.brass(), -8.2, 1.2, 6.2)), 'bubbles'); block(-8.2, 6.2, 0.5); point('bubbles', -8.2, 7.3, 'Play bubble pop', bubbles, 1.6);

  // --- library
  add(...[[3.95, 3.6], [3.95, 5.2], [11.55, 3.2], [11.55, 6.6]].map(([x, z]) => at(rot(sc(FURN_MODEL.books(), 1.0), 0, x < 7 ? Math.PI / 2 : -Math.PI / 2, 0), x, 0, z)), at(sc(FURN_MODEL.cloudrug(), 1.15), 7.6, 0, 6.0), at(sc(FURN_MODEL.cushion(), 0.75), 6.3, 0, 7.4), at(FURN_MODEL.shroom(), 11.2, 0, 7.8)); for (const [x, z] of [[3.95, 3.6], [3.95, 5.2], [11.55, 3.2], [11.55, 6.6]]) block(x, z, 0.75); block(11.2, 7.8, 0.45); block(6.3, 7.4, 0.6);
  pick(grp(cyl(0.1, 0.24, 0.9, M.wood('#4a3424'), 10.4, 0.45, 5.0, 12), at(rot(grp(box(0.9, 0.06, 0.62, M.wood('#6b4a30'), 0, 0, 0, 0.02), box(0.4, 0.07, 0.52, '#f3e8d2', -0.2, 0.05, 0, 0.02), box(0.4, 0.07, 0.52, '#efe2c8', 0.2, 0.05, 0, 0.02)), 0.4), 10.4, 1.0, 5.0)), 'book'); block(10.4, 5.0, 0.5); point('book', 10.4, 6.1, 'Read the book of animals', open, 1.4); point('story', 7.6, 6.2, 'Story time', story, 1.6);

  // --- lunch room
  [[13.9, 4.6], [13.9, 7.6], [16.7, 6.2]].forEach(([x, z], i) => { add(grp(cyl(0.72, 0.72, 0.07, M.wood('#a87c4c'), x, 0.62, z, 32), cyl(0.08, 0.2, 0.62, M.iron(), x, 0.31, z, 12), at(sc(FOOD[['stew', 'apple', 'cupcake', 'melon'][i]](), 0.55), x, 0.7, z))); block(x, z, 0.85); });
  pick(grp(box(0.8, 1.0, 5.2, M.plank('#7a5a34', 1), 19.2, 0.5, 5.2, 0.02), box(1.0, 0.08, 5.4, M.marble(), 19.2, 1.04, 5.2, 0.02), ...['stew', 'pie', 'apple', 'fish', 'cupcake', 'carrot'].map((k, i) => at(sc(FOOD[k](), 0.6), 19.2, 1.2, 3.1 + i * 0.84))), 'lunch'); walls.push([18.8, 2.6, 21, 7.8]); point('lunch', 18.2, 5.2, 'Get school lunch', lunch, 1.6);

  // --- teachers and pupils
  const cast = [['panda', -2.0, 3.35, 0, 'stand', { face: 'glasses', neck: 'bowtie' }, 4], ['turtle', -18.6, -5.7, 0.9, 'sit', { face: 'glasses' }, 6], ['owl', -1, -11.6, 0, 'stand', { face: 'glasses' }, 5], ['monkey', 9.4, -6.6, 0.8, 'stand', { neck: 'bandana' }, 5], ['koala', -13.2, 3.4, 0.3, 'lie', { body: 'pajamas' }, 3], ['otter', -5.2, 7.6, -0.6, 'sit', {}, 2], ['sloth', 4.7, 5.2, 1.1, 'sit', { neck: 'scarf' }, 4], ['bear', 20.3, 5.0, -1.5, 'stand', { head: 'chef' }, 4], ['mouse', -4.8, -5.6, 2.9, 'sit', {}, 1], ['zebra', 2.8, -5.6, 3.2, 'sit', { neck: 'bowtie' }, 1]].slice(0, phone ? 7 : 10).map(([sp, x, z, yaw, pose, wear, st]) => { const p = new Pet(cleanPet({ species: sp, stage: st, wear, look: freshLook(sp) }), 1); p.fit = p.fitTo = Math.min(1, 1.15 / p.size); p.root.position.set(x, sp === 'koala' ? 0.42 : sp === 'bear' ? 0.3 : sp === 'panda' ? 0.5 : 0, z); p.face(yaw); p.pose = pose; scene.add(p.root); if (!['koala', 'bear', 'panda'].includes(sp)) block(x, z, 0.5); return p; });

  // ---- acts in the rooms -------------------------------------------------------------
  const say = (r, text) => app.say(r.coins ? `${text} +${r.coins} coins` : text, r.coins ? 'coin' : '');
  function nap(i) {
    const p = app.pet, Nd = pet().needs, from = Nd.sleep, bx = beds[i][0] * K, bz = beds[i][1] * K, at0 = p.root.position.clone(); if (app.act) return; if (from > 96) { app.say('Not sleepy at all.'); sfx('no'); return; } let spawn = 0.4, ended = false; const flies = [];
    app.setAct({
      key: 'sleep', title: 'Nap time', hint: 'Shh. Tap the fireflies to help your pet drift off.', value: () => Nd.sleep, dark: true,
      cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(bx + 0.5, 1.9, bz + 3.6 * k); look.set(bx, 0.6, bz); },
      start() { p.fit = p.fitTo = Math.min(1, 1.15 / (p.size / p.fit)); p.root.position.set(bx, (i % 2 ? 0.47 : 0.28) * FF, bz); p.face(0.35); p.pose = 'lie'; },
      down(e) { let best = null, bd = 52; for (const d of flies) { const s = app.toScreen(d.position), q = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (q < bd) { bd = q; best = d; } } if (best) this.pop(best); }, key_() { if (flies[0]) this.pop(flies[0]); },
      pop(d) { scene.remove(d); flies.splice(flies.indexOf(d), 1); Nd.sleep = Math.min(100, Nd.sleep + 4); sfx('star'); app.fx.burst('spark', d.position, 7, { vy: 0.8, size: 0.2 }); },
      update(dt) { Nd.sleep = Math.min(100, Nd.sleep + 6 * dt); spawn -= dt; if (spawn < 0 && flies.length < 5) { spawn = 0.7; const m = ball(0.03, glow('#ffd27a', 4), bx + (Math.random() - 0.5) * 2.2, 0.7 + Math.random() * 0.4, bz + 0.4 + Math.random() * 0.7); m.castShadow = false; scene.add(m); flies.push(m); } for (const d of [...flies]) { d.position.y += dt * 0.2; d.position.x += Math.sin(d.position.y * 5) * dt * 0.3; if (d.position.y > 2.6) { scene.remove(d); flies.splice(flies.indexOf(d), 1); } } if (Nd.sleep >= 100 && !ended) { ended = true; app.later(0.6, () => app.endAct()); } },
      end() { flies.forEach(d => scene.remove(d)); p.pose = 'stand'; app.fitPet(); p.root.position.copy(at0); p.face(0); const r = finishNeed('sleep', from, Nd.sleep); if (Nd.sleep - from > 3) { stat('sleeps'); say(r, Nd.sleep >= 99 ? 'Fully rested!' : 'A nice little nap.'); } save(); },
    });
  }
  const bubM = new T.MeshPhysicalMaterial({ color: '#dff0ff', transparent: true, opacity: 0.34, roughness: 0.03, clearcoat: 1, envMapIntensity: 2, emissive: '#8fc0ff', emissiveIntensity: 0.12 }), bubG = new T.SphereGeometry(1, 20, 14);
  function bubbles() {
    const p = app.pet, Nd = pet().needs, from = Nd.love, at0 = p.root.position.clone(); if (app.act) return; if (from > 96) { app.say('Already so loved! Try again in a bit.'); sfx('no'); return; } let t = 20, spawn = 0, got = 0, over = false; const list = [], X = -8.0 * K, Z = 7.6 * K;
    app.setAct({
      key: 'love', title: 'Bubble pop', hint: 'Pop as many bubbles as you can!', value: () => Nd.love,
      cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.3 : 1; pos.set(X + 0.2, 1.7, Z + 4.4 * k); look.set(X, 1.0, Z); },
      start() { p.root.position.set(X, 0, Z); p.face(0); },
      down(e) { let best = null, bd = 58; for (const b of list) { const s = app.toScreen(b.m.position), q = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (q < bd) { bd = q; best = b; } } if (best) this.pop(best); }, key_() { if (list[0]) this.pop(list[0]); },
      pop(b) { scene.remove(b.m); list.splice(list.indexOf(b), 1); got++; Nd.love = Math.min(100, Nd.love + 3.4); sfx('bubble'); app.fx.burst('drop', b.m.position, 6, { vy: 0.8, size: 0.1 }); p.joy = 0.7; if (got % 5 === 0) p.jump(0.9); p.lookTo = p.look = clamp((b.m.position.x - X) * 0.5, -0.7, 0.7); },
      update(dt) { t -= dt; spawn -= dt; if (spawn < 0 && list.length < 8) { spawn = 0.38; const m = new T.Mesh(bubG, bubM); m.scale.setScalar(0.1 + Math.random() * 0.13); m.position.set(X + (Math.random() - 0.5) * 3, 0.2, Z + 0.2 + Math.random() * 0.8); scene.add(m); list.push({ m, s: 0.5 + Math.random() * 0.5, a: Math.random() * 6 }); } for (const b of [...list]) { b.m.position.y += b.s * dt; b.m.position.x += Math.sin(t * 2 + b.a) * dt * 0.3; if (b.m.position.y > 2.8) { scene.remove(b.m); list.splice(list.indexOf(b), 1); } } if ((t <= 0 || Nd.love >= 100) && !over) { over = true; app.later(0.5, () => app.endAct()); } },
      end() { list.forEach(b => scene.remove(b.m)); p.root.position.copy(at0); const r = finishNeed('love', from, Nd.love); if (got) { stat('bubbles'); say(r, `${got} bubbles popped!`); } save(); },
    });
  }
  function story() {
    if (app.act) return; const w = (S.waves.story || 0) - Date.now(); if (w > 0) { app.say(`The next story is in ${Math.ceil(w / 1000)} s.`); return; }
    const p = app.pet, at0 = p.root.position.clone(), pages = [...FACTS].sort(() => Math.random() - 0.5).slice(0, 4); let i = 0, over = false;
    const show = () => { const h = document.querySelector('#actbar p'); if (h) h.textContent = pages[i]; };
    app.setAct({
      key: 'story', title: 'Story time', hint: pages[0], value: () => (i + 1) / pages.length * 100,
      cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.3 : 1; pos.set(8.2 * K, 1.6, 6.2 * K + 3.6 * k); look.set(7.6 * K - 0.2, 0.6, 6.2 * K); },
      start() { p.root.position.set(7.6 * K, 0.14, 6.2 * K); p.face(0.2); p.pose = 'sit'; }, down() { this.key_(); },
      key_() { if (over) return; sfx('tap'); p.nodTo = 0.15; if (++i >= pages.length) { i = pages.length - 1; over = true; p.joy = 1.5; app.later(0.3, () => app.endAct(true)); } else show(); }, update() {},
      end(natural) { p.pose = 'stand'; p.root.position.copy(at0); if (natural) { S.waves.story = Date.now() + 90000; addXp(12); pet().needs.love = Math.min(100, pet().needs.love + 5); stat('stories'); app.say('The end! +12 growth', 'goal'); save(); } },
    });
  }
  async function lunch() { const Nd = pet().needs; if (app.act || app.frozen) return; if (Nd.food >= 97) { app.say(`${pet().name} is full right now.`); sfx('no'); return; } if (!spend(10)) return; const k = ['stew', 'pie', 'fish', 'melon'][Math.floor(Math.random() * 4)]; await play.eat(() => FOOD[k](), { food: 46, love: 4 }, {}); }

  B.cast.push(...cast);
  return Object.assign(api, { hatch, stage3, select(id) { hatch.select(id); }, setEgg() { hatch.setEgg(); }, tick(dt) { hatch.update(dt); } });
}
