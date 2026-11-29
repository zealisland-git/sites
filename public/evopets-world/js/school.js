// The School & Nursery: one big building you walk around in, with a room for everything.
import T from './three.js';
import { app } from './app.js';
import { S, pet, finishNeed, addXp, spend, stat, save } from './state.js';
import { ROOMS, PLACES, SKILLS, TRICKS } from './data.js';
import { ball, cyl, box, tor, cone, cap, star, heart, disc, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, damp, clamp } from './build.js';
import { U, surf, dress, phone } from './gfx.js';
import { M, pane, arch, sign, lantern, pot, lampMat } from './arch.js';
import { FURN_MODEL, FOOD } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { buildHatchery } from './hatch.js';
import { sfx, pad } from './audio.js';
import * as play from './play.js';

const C = c => new T.Color(c), V = new T.Vector3();
const FL = { plank: c => surf('plank', c, { scale: 0.36, bump: 0.03, roughness: 0.6 }), tile: c => surf('marble', c, { scale: 0.3, bump: 0.002, roughness: 0.25 }), cobble: c => surf('cobble', c, { scale: 0.3, bump: 0.05, roughness: 0.6 }), rug: c => surf('fabric', c, { scale: 1.2, bump: 0.02, roughness: 0.95 }) };
// x1, z1, x2, z2, floor, wall colour, door [x, z of the wall it is in]
const N = -13, HN = -3.5, HS = 1.5, F = 9, DW = 1.45;
const R = {
  hatchery: [-21, N, -7, HN, ['cobble', '#4a445c'], '#4b455e', [-14, HN]], learning: [-7, N, 5, HN, ['plank', '#94704c'], '#8fa08a', [-1, HN]], tricks: [5, N, 21, HN, ['plank', '#a8794c'], '#b0705a', [13, HN]],
  resting: [-21, HS, -11.5, F, ['rug', '#3f4a74'], '#5a6496', [-16.25, HS]], playroom: [-11.5, HS, -3.5, F, ['rug', '#9a5a72'], '#c48aa0', [-7.5, HS]], library: [3.5, HS, 12, F, ['plank', '#5f4028'], '#7a5a40', [7.75, HS]], lunch: [12, HS, 21, F, ['tile', '#d8cbb4'], '#c9a06a', [16.5, HS]],
};
const inside = (r, x, z) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
export const roomAt = (x, z) => { for (const k in R) if (inside(R[k], x, z)) return k; return 'hall'; };

const FACTS = ['Otters hold paws while they nap so they don’t drift apart.', 'Every zebra has its own pattern of stripes, like a fingerprint.', 'Axolotls can grow back a lost leg.', 'A happy bunny jumps and twists in the air. It is called a binky.', 'Sloths only climb down from their tree about once a week.', 'Koalas can sleep for up to 20 hours a day.', 'An owl can turn its head most of the way around.', 'Cheetahs can run about as fast as a car on a highway.', 'A giraffe’s tongue is about as long as your arm.', 'A group of flamingos is called a flamboyance.', 'Elephants can feel far-away rumbles through their feet.', 'Beavers have orange teeth because there is iron in them.', 'Capybaras are the biggest rodents in the world.', 'Meerkats take turns being the lookout.', 'Happy ferrets hop sideways in a silly dance.', 'Polar bears have black skin under their white fur.', 'A hedgehog has thousands of quills.', 'Red pandas use their tails as blankets.', 'Wolves howl to find each other across long distances.', 'Penguins can drink salty sea water.'];

export function makeSchool() {
  const scene = new T.Scene(); scene.background = C('#1a1512'); scene.environment = app.roomEnv; scene.environmentIntensity = 0.58;
  const hemi = new T.HemisphereLight('#f4e8d8', '#4a4038', 0.62), sun = new T.DirectionalLight('#ffd6a4', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 }); scene.add(hemi, sun, sun.target);
  // one lamp for the hall, and one that lights whichever room you are in (many lamps at once would be slow)
  const LAMP = { hatchery: [-14, 3.2, -8.8, '#9a78ff', 26], learning: [-1, 3.4, -8, '#ffd9a8', 15], tricks: [13, 3.4, -8.4, '#ffb070', 22], resting: [-16, 2.8, 5, '#7f90ff', 11], playroom: [-7.5, 3, 5, '#ffc0d8', 12], library: [8, 3, 5, '#ffc078', 14], lunch: [16.5, 3, 5, '#ffd9a8', 13], hall: [0, 3.2, -1, '#ffc78e', 12] }, lampCol = C('#ffc78e');
  const hl = new T.PointLight('#ffc78e', 14, 14, 1.6), rl = new T.PointLight('#ffc78e', 12, 13, 1.6); hl.position.set(0, 3.2, 0); rl.position.set(0, 3.2, -1); scene.add(hl, rl);
  const add = (...o) => scene.add(...o), solid = [], walls = [], cuts = [], points = [], picks = [];
  const block = (x, z, r) => solid.push([x, z, r]);

  // floors
  const floor = (x1, z1, x2, z2, m) => { const b = new T.Mesh(new T.BoxGeometry(x2 - x1, 0.3, z2 - z1), m); b.position.set((x1 + x2) / 2, -0.15, (z1 + z2) / 2); b.receiveShadow = true; scene.add(b); };
  for (const k in R) { const r = R[k]; floor(r[0], r[1], r[2], r[3], FL[r[4][0]](r[4][1])); }
  floor(-21, HN, 21, HS, FL.tile('#cfc2ac')); floor(-3.5, HS, 3.5, F, FL.tile('#cfc2ac'));
  add(box(40.5, 0.012, 1.9, FL.rug('#8c3f36'), 0, 0.006, -1, 0), box(2.6, 0.012, 7.4, FL.rug('#8c3f36'), 0, 0.007, 4.9, 0));
  // walls
  const wm = c => dress(new T.MeshStandardMaterial({ color: c, roughness: 0.94 }), 'plaster', 0.26, 0.035, 0), trim = M.wood('#4a3424');
  const slab = (w, h, d, m, x, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.receiveShadow = true; return b; };
  for (const k of ['hatchery', 'learning', 'tricks']) { const r = R[k], w = r[2] - r[0]; add(slab(w, 4.2, 0.3, wm(r[5]), (r[0] + r[2]) / 2, N - 0.15), box(w, 0.24, 0.08, trim, (r[0] + r[2]) / 2, 0.12, N + 0.04, 0.02), box(w, 0.2, 0.4, trim, (r[0] + r[2]) / 2, 4.2, N - 0.1, 0.02)); }
  add(slab(0.3, 3.2, F - N, wm('#b8a488'), -21.15, (F + N) / 2), slab(0.3, 3.2, F - N, wm('#b8a488'), 21.15, (F + N) / 2)); walls.push([-21.4, N - 1, -21, F + 1], [21, N - 1, 21.4, F + 1], [-22, N - 0.4, 22, N]);
  // walls along the hall: they sink when you are behind them, so you can always see your pet
  function row(z, parts, cols, doors, face) {
    const g = new T.Group(), top = new T.Group(); parts.forEach(([x1, x2], i) => { g.add(slab(x2 - x1, 2.7, 0.26, wm(cols[i]), (x1 + x2) / 2, 0)); g.add(box(x2 - x1, 0.12, 0.36, trim, (x1 + x2) / 2, 2.72, 0, 0.02)); walls.push([x1, z - 0.13, x2, z + 0.13]); });
    for (const [x, k] of doors) { const rm = ROOMS[k]; for (const s of [-1, 1]) top.add(box(0.26, 3.1, 0.5, trim, x + s * (DW + 0.12), 1.55, 0, 0.03)); top.add(box(DW * 2 + 0.7, 0.32, 0.54, trim, x, 3.15, 0, 0.03), at(sign(rm.name.toUpperCase(), 2.7, { h: 0.52, bg: '#1d1714' }), x, 3.62, 0.18 * face + 0.02)); const strip = box(DW * 2, 0.02, 0.5, glow(rm.color, 0.6), x, 0.012, 0, 0); strip.castShadow = false; scene.add(at(grp(strip), 0, 0, z)); }
    g.position.z = top.position.z = z; add(g, top); cuts.push({ g, top, z, k: 1 });
  }
  const gaps = (a, b, ds) => { const o = []; let x = a; for (const d of ds) { o.push([x, d - DW]); x = d + DW; } o.push([x, b]); return o; };
  row(HN, gaps(-21, 21, [-14, -1, 13]), ['#b8a488', '#b8a488', '#b8a488', '#b8a488'], [[-14, 'hatchery'], [-1, 'learning'], [13, 'tricks']], 1);
  row(HS, [...gaps(-21, -3.5, [-16.25, -7.5]), ...gaps(3.5, 21, [7.75, 16.5])], Array(6).fill('#b8a488'), [[-16.25, 'resting'], [-7.5, 'playroom'], [7.75, 'library'], [16.5, 'lunch']], -1);
  const side = (x, z1, z2, c, h = 2.5) => { add(slab(0.26, h, z2 - z1, wm(c), x, (z1 + z2) / 2), at(box(0.36, 0.12, z2 - z1, trim, 0, 0, 0, 0.02), x, h, (z1 + z2) / 2)); walls.push([x - 0.13, z1, x + 0.13, z2]); };
  side(-7, N, HN, '#7a7590'); side(5, N, HN, '#a08a6a'); side(-11.5, HS, F, '#8a7a98'); side(-3.5, HS, F, '#c49aa8', 1.5); side(3.5, HS, F, '#8a6a4c', 1.5); side(12, HS, F, '#a88a60');
  // low front wall and the door to town
  for (const [x1, x2] of [[-21, -1.5], [1.5, 21]]) { add(slab(x2 - x1, 0.55, 0.3, wm('#a89070'), (x1 + x2) / 2, F + 0.15), box(x2 - x1, 0.1, 0.4, trim, (x1 + x2) / 2, 0.58, F + 0.15, 0.02)); walls.push([x1, F, x2, F + 0.4]); }
  add(box(3, 0.02, 0.9, FL.rug('#4a5a3c'), 0, 0.012, F - 0.1, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, F + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, F + 0.15)))); walls.push([-1.5, F + 0.35, 1.5, F + 0.8]);

  // what you can do: a place to stand, a label, and what happens
  const point = (id, x, z, label, go, r = 1.7) => points.push({ id, x, z, r, label, go });
  const pick = (g, id) => { g.userData.pt = id; picks.push(g); add(g); return g; };
  const open = () => app.openShop && app.openShop();

  // --- entrance hall
  add(...[-18, -9, 5.5, 18.5].map(x => pot(x, HN + 0.55, 1.2)), ...[-19.5, 19.5].map(x => pot(x, HS - 0.6, 1.4)), ...[-10.5, 10.5].map(x => grp(box(2.0, 0.1, 0.6, M.wood('#7d5a3c'), x, 0.46, HS - 0.55, 0.02), ...[-0.8, 0.8].map(s => box(0.1, 0.46, 0.5, M.iron(), x + s, 0.23, HS - 0.55, 0.01))))); for (const x of [-10.5, 10.5]) block(x, HS - 0.55, 0.9); for (const [x, z] of [[-18, HN + 0.55], [-9, HN + 0.55], [5.5, HN + 0.55], [18.5, HN + 0.55], [-19.5, HS - 0.6], [19.5, HS - 0.6]]) block(x, z, 0.45);
  pick(grp(box(2.4, 1.0, 0.9, M.plank('#6b4a30', 1), -2.0, 0.5, 4.2, 0.03), box(2.6, 0.08, 1.1, M.marble('#d8cfc0'), -2.0, 1.04, 4.2, 0.03), ball(0.12, M.brass(), -1.4, 1.16, 4.3, 1, 0.7, 1), box(0.5, 0.06, 0.36, '#f0e6d0', -2.4, 1.11, 4.3, 0.01)), 'desk'); block(-2.0, 4.2, 1.15); point('desk', -0.5, 4.9, 'Ask at the front desk', open);
  const mapT = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#efe4cc'; c.fillRect(0, 0, w, h); const X = x => 18 + (x + 21) / 42 * (w - 36), Z = z => 18 + (z - N) / (F - N) * (h - 36); c.font = '600 22px Figtree, system-ui, sans-serif'; c.textAlign = 'center'; for (const k in R) { const r = R[k]; c.fillStyle = ROOMS[k].color; c.globalAlpha = 0.75; c.fillRect(X(r[0]) + 2, Z(r[1]) + 2, X(r[2]) - X(r[0]) - 4, Z(r[3]) - Z(r[1]) - 4); c.globalAlpha = 1; c.fillStyle = '#1d1411'; const w2 = ROOMS[k].name.split(' '); w2.forEach((t, i) => c.fillText(t, X((r[0] + r[2]) / 2), Z((r[1] + r[3]) / 2) + 8 + (i - (w2.length - 1) / 2) * 24)); } c.fillStyle = '#1d1411'; c.fillText('You are', X(0), Z(4.5)); c.fillText('here', X(0), Z(7)); });
  const board = new T.Mesh(new T.PlaneGeometry(2.5, 1.46), new T.MeshStandardMaterial({ map: mapT, roughness: 0.9 })); board.position.set(2.35, 1.35, 3.4); board.rotation.x = -0.14; pick(grp(board, at(rot(box(2.7, 1.64, 0.08, M.wood('#4a3424'), 0, 0, 0, 0.02), -0.14), 2.35, 1.34, 3.35), ...[-1, 1].map(s => cyl(0.06, 0.06, 1.0, M.wood('#4a3424'), 2.35 + s * 1.1, 0.5, 3.3, 8))), 'map'); block(2.35, 3.4, 1.1);
  point('map', 1.6, 4.6, 'Look at the floor map', open); point('exit', 0, 8.1, 'Back to town', () => app.goTo('town'), 1.9);

  // --- hatchery
  const hatch = buildHatchery(scene, -14, -7.6); for (const e of hatch.eggs) { block(e.x, e.z, 0.52); picks.push(e.g); const dx = -14 - e.x, dz = -7.6 - e.z, l = Math.hypot(dx, dz); point('egg:' + e.id, e.x + dx / l * 1.15, e.z + dz / l * 1.15, null, () => { app.pickEgg && app.pickEgg(e.id); }, 1.0); }
  picks.push(hatch.nest); block(-14, -7.6, 0.95); point('nest', -14, -6.0, () => (S.egg ? 'Hatch your egg' : 'Choose an egg'), open, 1.35); point('eggjob', -17.6, -4.9, 'Work as egg keeper', () => app.startJob && app.startJob('school'), 1.4);

  // --- learning room
  const bt = canvasTex(1024, 440, (c, w, h) => { c.fillStyle = '#24372e'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(235,232,220,.86)'; c.font = '64px Marcellus, Georgia, serif'; c.fillText('Today', 70, 110); c.font = '40px Marcellus, Georgia, serif'; c.strokeStyle = c.fillStyle; c.lineWidth = 4; Object.values(SKILLS).forEach((k, i) => { c.fillText(k.title, 110, 190 + i * 74); c.beginPath(); c.arc(80, 178 + i * 74, 9, 0, 7); c.stroke(); }); c.font = '150px Marcellus, Georgia, serif'; c.fillText('A+', 700, 270); });
  const bd = new T.Mesh(new T.PlaneGeometry(5.2, 2.2), new T.MeshStandardMaterial({ map: bt, roughness: 0.95 })); bd.position.set(-1, 2.5, N + 0.08); add(bd, box(5.5, 2.5, 0.08, M.wood('#4a3424'), -1, 2.5, N + 0.03, 0.02), box(5, 0.08, 0.2, M.wood('#5a4028'), -1, 1.28, N + 0.12, 0.01), at(pane(1.3, 1.7, 0, 0, 0, { nx: 2, ny: 3 }), -5.4, 2.4, N + 0.05), at(pane(1.3, 1.7, 0, 0, 0, { nx: 2, ny: 3 }), 3.4, 2.4, N + 0.05));
  [[-5, -6.4], [-2.4, -6.4], [0.6, -6.4], [3.2, -6.4]].forEach(([x, z], i) => { add(grp(box(1.3, 0.06, 0.75, M.wood('#85603f'), x, 0.7, z, 0.01), ...[[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]].map(([a, b]) => cyl(0.03, 0.03, 0.7, M.iron(), x + a, 0.35, z + b, 8)), box(0.36, 0.07, 0.26, ['#6e2f30', '#2f4a5c', '#8c6a2c', '#3f5233'][i], x - 0.2, 0.77, z, 0.01))); block(x, z, 0.75); });
  const stations = [['speed', -5.0, -10.3, grp(...[-0.7, 0.7].map(s => cyl(0.05, 0.06, 0.8, M.wood('#4a3424'), s, 0.4, 0, 10)), ...[0.62, 0.36].map((y, i) => rot(cyl(0.045, 0.045, 1.5, i ? M.wood('#8a6a48', 1) : surf('wood', '#8c2f26', { scale: 0.7, bump: 0.01 }), 0, y, 0, 10), 0, 0, Math.PI / 2)))], ['smarts', -1, -10.3, grp(...['#c9584c', '#d9a441', '#7fa05a', '#6490b8'].map((c, i) => cyl(0.3, 0.34, 0.14, glow(c, 0.5), (i - 1.5) * 0.75, 0.07, 0, 24)))], ['focus', 3.0, -10.3, grp(cyl(0.42, 0.32, 0.5, M.plank('#8a6a48'), 0, 0.25, 0, 20), ...[0, 1, 2, 3].map(i => at(sc(FOOD[['apple', 'biscuit', 'carrot', 'melon'][i]](), 0.5), Math.cos(i * 1.6) * 0.2, 0.58, Math.sin(i * 1.6) * 0.2)))]];
  for (const [k, x, z, g] of stations) { pick(at(g, x, 0, z), 'class:' + k); add(at(rot(cyl(1.1, 1.1, 0.02, FL.rug('#5c7a4c'), 0, 0, 0, 40), 0), x, 0.012, z)); block(x, z, 0.55); point('class:' + k, x, z + 1.2, `Start ${SKILLS[k].title}`, () => app.startClass && app.startClass(k), 1.4); }

  // --- trick hall
  const sx = 13, sz = -9.2; add(cyl(2.7, 2.85, 0.2, M.plank('#9a6a3c', 1), sx, 0.1, sz, 56), tor(2.72, 0.05, glow('#ffc070', 1.6), sx, 0.2, sz).rotateX(Math.PI / 2), disc(2.5, FL.rug('#7a2f2a'), sx, 0.206, sz, 56));
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) add(rot(cyl(0.28, 0.34, 3.7, surf('fabric', i % 2 ? '#7a1f28' : '#8c2a30', { scale: 2, bump: 0.03 }), sx + s * (3.4 + i * 0.46), 1.85, N + 0.5 - (i % 2) * 0.12, 12), 0, 0, 0)); add(tor(0.62, 0.06, mat(s < 0 ? '#2f7a9a' : '#b5842a', { roughness: 0.4 }), sx + s * 5.4, 1.0, -8.4), cyl(0.05, 0.12, 0.4, M.iron(), sx + s * 5.4, 0.2, -8.4, 10), at(sc(FURN_MODEL.toyball(), 0.9), sx + s * 6.5, 0, -5.4)); block(sx + s * 5.4, -8.4, 0.6); block(sx + s * 6.5, -5.4, 0.5); }
  add(box(8, 0.5, 0.3, surf('fabric', '#7a1f28', { scale: 2, bump: 0.03 }), sx, 3.75, N + 0.4, 0.06), ...[-2.4, 0, 2.4].map((x, i) => grp(box(0.9, 0.7, 0.5, M.marble('#d0c6b4'), 18 + (i - 1) * 1.1, 0.35, N + 0.55, 0.02), star(0.2 + (i === 1) * 0.06, 0.05, M.brass(), 18 + (i - 1) * 1.1, 1.0, N + 0.55)))); block(16.9, N + 0.55, 0.7); block(18, N + 0.55, 0.7); block(19.1, N + 0.55, 0.7);
  point('tricks', sx, sz + 0.4, 'Teach a trick', open, 2.9); const stage3 = new T.Vector3(sx, 0.21, sz);

  // --- resting room
  const beds = [[-19.4, 3.5], [-13.2, 3.5], [-19.3, 7.0], [-13.3, 7.0]]; beds.forEach(([x, z], i) => { pick(grp(at(sc(FURN_MODEL[i % 2 ? 'bunk' : 'cushion'](), 0.95), x, 0, z)), 'nap:' + i); block(x, z, 0.85); if (i !== 1) point('nap:' + i, x + (x < -16 ? 1.25 : -1.25), z + 0.5, 'Take a nap', () => nap(i), 1.35); });
  add(at(FURN_MODEL.moonlamp(), -20.3, 0, 2.2), at(FURN_MODEL.moonlamp(), -12.3, 0, 2.2), at(sc(FURN_MODEL.starrug(), 1.2), -16.3, 0, 6.2), ...ring(9, (a, i) => { const s = star(0.1, 0.03, glow('#ffe6a0', 1.2), -20.9, 1.6 + (i % 3) * 0.4, 2.4 + i * 0.7); s.rotation.y = Math.PI / 2; return s; })); block(-20.3, 2.2, 0.4); block(-12.3, 2.2, 0.4);

  // --- playroom
  add(at(rot(sc(FURN_MODEL.slide(), 1.05), 0, 0.5, 0), -10.1, 0, 3.2), at(sc(FURN_MODEL.teddy(), 1.1), -4.4, 0, 2.4), at(sc(FURN_MODEL.toyball(), 0.8), -10.2, 0, 7.4)); block(-10.1, 3.2, 1.1); block(-4.4, 2.4, 0.6); block(-10.2, 7.4, 0.45);
  const pr = rng(12), pit = new T.InstancedMesh(new T.SphereGeometry(0.13, 12, 9), surf('grain', '#ffffff', { roughness: 0.35 }), 130), m4 = new T.Matrix4(), col = C('#fff'); for (let i = 0; i < 130; i++) { const a = pr() * 6.28, r = Math.sqrt(pr()) * 1.15; m4.setPosition(-5.3 + Math.cos(a) * r, 0.12 + pr() * 0.22, 5.2 + Math.sin(a) * r); pit.setMatrixAt(i, m4); pit.setColorAt(i, col.set(['#c9584c', '#d9a441', '#6f9a5a', '#6490b8', '#a06ab0'][i % 5])); } pit.castShadow = true; add(tor(1.3, 0.16, surf('fabric', '#e0b04a', { scale: 2, bump: 0.02 }), -5.3, 0.16, 5.2).rotateX(Math.PI / 2), pit); block(-5.3, 5.2, 1.35);
  pick(grp(cyl(0.34, 0.42, 0.7, mat('#5a9aa8', { roughness: 0.4 }), -8.2, 0.35, 6.2, 24), cyl(0.12, 0.2, 0.3, M.brass(), -8.2, 0.85, 6.2, 16), tor(0.2, 0.03, M.brass(), -8.2, 1.2, 6.2)), 'bubbles'); block(-8.2, 6.2, 0.5); point('bubbles', -8.2, 7.3, 'Play bubble pop', bubbles, 1.6);

  // --- library
  add(...[4.6, 6.1, 9.4, 10.9].map(x => at(sc(FURN_MODEL.books(), 1.0), x, 0, 2.1)), at(sc(FURN_MODEL.cloudrug(), 1.15), 7.6, 0, 6.0), at(sc(FURN_MODEL.cushion(), 0.75), 6.3, 0, 7.4), at(FURN_MODEL.shroom(), 11.2, 0, 7.8)); for (const x of [4.6, 6.1, 9.4, 10.9]) block(x, 2.1, 0.8); block(11.2, 7.8, 0.45); block(6.3, 7.4, 0.6);
  pick(grp(cyl(0.1, 0.24, 0.9, M.wood('#4a3424'), 10.4, 0.45, 5.0, 12), at(rot(grp(box(0.9, 0.06, 0.62, M.wood('#6b4a30'), 0, 0, 0, 0.02), box(0.4, 0.07, 0.52, '#f3e8d2', -0.2, 0.05, 0, 0.02), box(0.4, 0.07, 0.52, '#efe2c8', 0.2, 0.05, 0, 0.02)), 0.4), 10.4, 1.0, 5.0)), 'book'); block(10.4, 5.0, 0.5); point('book', 10.4, 6.1, 'Read the book of animals', open, 1.4); point('story', 7.6, 6.2, 'Story time', story, 1.6);

  // --- lunch room
  [[13.9, 4.6], [13.9, 7.6], [16.7, 6.2]].forEach(([x, z], i) => { add(grp(cyl(0.72, 0.72, 0.07, M.wood('#a87c4c'), x, 0.62, z, 32), cyl(0.08, 0.2, 0.62, M.iron(), x, 0.31, z, 12), at(sc(FOOD[['stew', 'apple', 'cupcake', 'melon'][i]](), 0.55), x, 0.7, z))); block(x, z, 0.85); });
  pick(grp(box(0.8, 1.0, 5.2, M.plank('#7a5a34', 1), 19.2, 0.5, 5.2, 0.02), box(1.0, 0.08, 5.4, M.marble(), 19.2, 1.04, 5.2, 0.02), ...['stew', 'pie', 'apple', 'fish', 'cupcake', 'carrot'].map((k, i) => at(sc(FOOD[k](), 0.6), 19.2, 1.2, 3.1 + i * 0.84))), 'lunch'); walls.push([18.8, 2.6, 21, 7.8]); point('lunch', 18.2, 5.2, 'Get school lunch', lunch, 1.6);

  // --- teachers and pupils
  const cast = [['panda', -2.0, 3.35, 0, 'stand', { face: 'glasses', neck: 'bowtie' }, 4], ['turtle', -18.6, -5.7, 0.9, 'sit', { face: 'glasses' }, 6], ['owl', -1, -11.6, 0, 'stand', { face: 'glasses' }, 5], ['monkey', 9.4, -6.6, 0.8, 'stand', { neck: 'bandana' }, 5], ['koala', -13.2, 3.4, 0.3, 'lie', { body: 'pajamas' }, 3], ['otter', -5.2, 7.6, -0.6, 'sit', {}, 2], ['sloth', 4.7, 5.2, 1.1, 'sit', { neck: 'scarf' }, 4], ['bear', 20.3, 5.0, -1.5, 'stand', { head: 'chef' }, 4], ['mouse', -2.4, -5.5, 2.9, 'sit', {}, 1], ['zebra', 3.2, -5.5, 3.2, 'sit', { neck: 'bowtie' }, 1]].slice(0, phone ? 7 : 10).map(([sp, x, z, yaw, pose, wear, st]) => { const p = new Pet(cleanPet({ species: sp, stage: st, wear, look: freshLook(sp) }), 1); p.fit = p.fitTo = Math.min(1, 1.15 / p.size); p.root.position.set(x, sp === 'koala' ? 0.42 : sp === 'bear' ? 0.3 : sp === 'panda' ? 0.5 : 0, z); p.face(yaw); p.pose = pose; scene.add(p.root); if (!['koala', 'bear', 'panda'].includes(sp)) block(x, z, 0.5); return p; });

  // ---- acts in the rooms -------------------------------------------------------------
  const say = (r, text) => app.say(r.coins ? `${text} +${r.coins} coins` : text, r.coins ? 'coin' : '');
  function nap(i) {
    const p = app.pet, Nd = pet().needs, from = Nd.sleep, [bx, bz] = beds[i], at0 = p.root.position.clone(); if (app.act) return; if (from > 96) { app.say('Not sleepy at all.'); sfx('no'); return; } let spawn = 0.4, ended = false; const flies = [];
    app.setAct({
      key: 'sleep', title: 'Nap time', hint: 'Shh. Tap the fireflies to help your pet drift off.', value: () => Nd.sleep, dark: true,
      cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(bx + 0.5, 1.9, bz + 3.6 * k); look.set(bx, 0.6, bz); },
      start() { p.fit = p.fitTo = Math.min(1, 1.15 / (p.size / p.fit)); p.root.position.set(bx, i % 2 ? 0.47 : 0.28, bz); p.face(0.35); p.pose = 'lie'; },
      down(e) { let best = null, bd = 52; for (const d of flies) { const s = app.toScreen(d.position), q = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (q < bd) { bd = q; best = d; } } if (best) this.pop(best); }, key_() { if (flies[0]) this.pop(flies[0]); },
      pop(d) { scene.remove(d); flies.splice(flies.indexOf(d), 1); Nd.sleep = Math.min(100, Nd.sleep + 4); sfx('star'); app.fx.burst('spark', d.position, 7, { vy: 0.8, size: 0.2 }); },
      update(dt) { Nd.sleep = Math.min(100, Nd.sleep + 6 * dt); spawn -= dt; if (spawn < 0 && flies.length < 5) { spawn = 0.7; const m = ball(0.03, glow('#ffd27a', 4), bx + (Math.random() - 0.5) * 2.2, 0.7 + Math.random() * 0.4, bz + 0.4 + Math.random() * 0.7); m.castShadow = false; scene.add(m); flies.push(m); } for (const d of [...flies]) { d.position.y += dt * 0.2; d.position.x += Math.sin(d.position.y * 5) * dt * 0.3; if (d.position.y > 2.6) { scene.remove(d); flies.splice(flies.indexOf(d), 1); } } if (Nd.sleep >= 100 && !ended) { ended = true; app.later(0.6, () => app.endAct()); } },
      end() { flies.forEach(d => scene.remove(d)); p.pose = 'stand'; app.fitPet(); p.root.position.copy(at0); p.face(0); const r = finishNeed('sleep', from, Nd.sleep); if (Nd.sleep - from > 3) { stat('sleeps'); say(r, Nd.sleep >= 99 ? 'Fully rested!' : 'A nice little nap.'); } save(); },
    });
  }
  const bubM = new T.MeshPhysicalMaterial({ color: '#dff0ff', transparent: true, opacity: 0.34, roughness: 0.03, clearcoat: 1, envMapIntensity: 2, emissive: '#8fc0ff', emissiveIntensity: 0.12 }), bubG = new T.SphereGeometry(1, 20, 14);
  function bubbles() {
    const p = app.pet, Nd = pet().needs, from = Nd.love, at0 = p.root.position.clone(); if (app.act) return; if (from > 96) { app.say('Already so loved! Try again in a bit.'); sfx('no'); return; } let t = 20, spawn = 0, got = 0, over = false; const list = [], X = -8.0, Z = 7.6;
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
      cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.3 : 1; pos.set(8.2, 1.6, 6.2 + 3.6 * k); look.set(7.4, 0.6, 6.2); },
      start() { p.root.position.set(7.6, 0, 6.2); p.face(0.2); p.pose = 'sit'; }, down() { this.key_(); },
      key_() { if (over) return; sfx('tap'); p.nodTo = 0.15; if (++i >= pages.length) { i = pages.length - 1; over = true; p.joy = 1.5; app.later(0.3, () => app.endAct(true)); } else show(); }, update() {},
      end(natural) { p.pose = 'stand'; p.root.position.copy(at0); if (natural) { S.waves.story = Date.now() + 90000; addXp(12); pet().needs.love = Math.min(100, pet().needs.love + 5); stat('stories'); app.say('The end! +12 growth', 'goal'); save(); } },
    });
  }
  async function lunch() { const Nd = pet().needs; if (app.act || app.frozen) return; if (Nd.food >= 97) { app.say(`${pet().name} is full right now.`); sfx('no'); return; } if (!spend(10)) return; const k = ['stew', 'pie', 'fish', 'melon'][Math.floor(Math.random() * 4)]; await play.eat(() => FOOD[k](), { food: 46, love: 4 }, {}); }

  let t = 0, room = 'hall'; const bg = C('#1a1512'), night = C('#0b0a14');
  const api = {
    key: 'school', scene, walk: true, stand: new T.Vector3(0, 0, 7.0), hatch, points, stage3, rooms: R,
    get room() { return room; },
    at(id) { const r = R[id]; if (!r) return api.stand; const d = r[6]; return new T.Vector3(d[0], 0, d[1] + (d[1] === HN ? -1.6 : 1.6)); },
    select(id) { hatch.select(id); }, setEgg() { hatch.setEgg(); },
    update(dt) {
      t += dt; const p = app.pet.root.position, dk = app.dim || 0; hatch.update(dt); sun.target.position.set(p.x, 0, p.z - 2); sun.position.set(p.x - 6, 9, p.z + 5.5); hemi.intensity = 0.62 * (1 - dk * 0.6); sun.intensity = 2.5 * (1 - dk * 0.85); scene.environmentIntensity = 0.58 * (1 - dk * 0.7); scene.background.copy(bg).lerp(night, dk); U.wet.value = 0; U.sun.value.set(-0.6, 0.75, 0.4).normalize(); U.sunCol.value.set('#ffc07a').multiplyScalar(0.7);
      for (const c of cuts) { const want = p.z < c.z + 0.4 || (app.act && !app.act.game && p.z < c.z + 2) ? 0.1 : 1; c.k = damp(c.k, want, 6, dt); c.g.scale.y = c.k; c.top.visible = c.k > 0.55; }
      const L = LAMP[room]; V.set(room === 'hall' ? clamp(p.x, -14, 14) : L[0], L[1], L[2]); if (rl.position.distanceTo(V) > 6) { rl.intensity = damp(rl.intensity, 0, 12, dt); if (rl.intensity < 1) rl.position.copy(V); } else { rl.position.lerp(V, Math.min(1, dt * 4)); rl.intensity = damp(rl.intensity, L[4] * (1 - dk * 0.6), 5, dt); rl.color.lerp(lampCol.set(L[3]), Math.min(1, dt * 5)); }
      for (const q of cast) { const qx = q.root.position.x - p.x, qz = q.root.position.z - p.z, d = Math.hypot(qx, qz), on = Math.abs(qx) < 9.5 && qz > -12 && qz < 5.5 && !(app.act && !app.act.game && d < 2.2 && app.act.key !== 'trick'); q.root.visible = on; if (on) { q.update(dt); if (Math.random() < dt * 0.05) q.joy = 1; } }
      const now = roomAt(p.x, p.z); if (now !== room) { room = now; if (app.roomChanged) app.roomChanged(now); }
    },
    collide(v, r = 0.42) {
      for (const [x1, z1, x2, z2] of walls) { const cx = clamp(v.x, x1, x2), cz = clamp(v.z, z1, z2), dx = v.x - cx, dz = v.z - cz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-4) { v.x = cx + dx / d * r; v.z = cz + dz / d * r; } else { const l = v.x - x1, rr = x2 - v.x, tt = v.z - z1, b = z2 - v.z, m = Math.min(l, rr, tt, b); if (m === l) v.x = x1 - r; else if (m === rr) v.x = x2 + r; else if (m === tt) v.z = z1 - r; else v.z = z2 + r; } } }
      for (const [x, z, cr] of solid) { const dx = v.x - x, dz = v.z - z, d = Math.hypot(dx, dz), m = cr + r * 0.8; if (d < m && d > 1e-4) { v.x = x + dx / d * m; v.z = z + dz / d * m; } }
      v.x = clamp(v.x, -20.6, 20.6); v.z = clamp(v.z, N + 0.45, F - 0.1);
    },
    // a path from one room to another goes through the doors
    route(from, to) {
      const a = roomAt(from.x, from.z), b = roomAt(to.x, to.z), foyer = v => Math.abs(v.x) < 3.5 && v.z > HS, out = [];
      if (a === b && foyer(from) === foyer(to)) return [to.clone()];
      if (a !== 'hall') { const d = R[a][6], s = d[1] === HN ? 1 : -1; out.push(new T.Vector3(d[0], 0, d[1] - s * 0.7), new T.Vector3(d[0], 0, d[1] + s * 0.9)); } else if (foyer(from) && !foyer(to)) out.push(new T.Vector3(clamp(to.x, -2.4, 2.4), 0, 0.6));
      if (b !== 'hall') { const d = R[b][6], s = d[1] === HN ? 1 : -1; out.push(new T.Vector3(d[0], 0, d[1] + s * 0.9), new T.Vector3(d[0], 0, d[1] - s * 0.7)); } else if (foyer(to)) out.push(new T.Vector3(clamp(to.x, -2.4, 2.4), 0, 0.6));
      out.push(to.clone()); return out;
    },
    nearPoint(q) { let best = null, bd = 9; for (const p of points) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < p.r && d < bd) { bd = d; best = p; } } return best; },
    tapPoint() { const h = app.raycaster.intersectObjects(picks, true)[0]; if (!h) return null; let o = h.object; while (o && !o.userData.pt) o = o.parent; return o ? points.find(p => p.id === o.userData.pt) : null; },
    cam(pos, look, asp) { const q = app.pet.root.position, n = asp < 0.8 ? 1.42 : 1, s = 0.76 + app.pet.size * 0.26; pos.set(clamp(q.x, -17.5, 17.5), 3.5 * n * s, q.z + 6.1 * n * s); look.set(clamp(q.x, -17.5, 17.5), 0.75, q.z - 1.5); },
  };
  return api;
}
