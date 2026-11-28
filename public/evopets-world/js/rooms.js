// Inside places: the shops, home, and the headland where you pick your first pet.
import T from './three.js';
import { app } from './app.js';
import { S, pet } from './state.js';
import { PLACES, HOMES, WALLS, FURN, SPECIES } from './data.js';
import { ball, cyl, cone, tor, cap, box, disc, star, heart, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, dispose, ext } from './build.js';
import { U, surf, dress, mute, phone, skyAt } from './gfx.js';
import { M, winMat, lampMat, pane, arch, sign, lantern, bush, pot, planter, leafMat, grass } from './arch.js';
import { FURN_MODEL, FOOD, pizza, eggModel } from './models.js';
import { Pet, cleanPet, freshLook, evoLook, WEAR_MODEL } from './pet.js';
import { crystal, softTex } from './evo.js';

const shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
const FLOOR = { plank: c => surf('plank', c, { scale: 0.36, bump: 0.03, roughness: 0.6 }), tile: c => surf('marble', c, { scale: 0.3, bump: 0.002, roughness: 0.22 }), stone: c => surf('stone', c, { scale: 0.3, bump: 0.05, roughness: 0.8 }), cobble: c => surf('cobble', c, { scale: 0.22, bump: 0.05, roughness: 0.7 }), card: c => surf('fabric', c, { scale: 0.9, bump: 0.02 }) };

export function room({ w = 11, d = 8.4, h = 4.6, floor = ['plank', '#8a6746'], wall = ['plaster', '#cdb898'], dado, trim = '#4a3424', sky = '#2a2019', beams = true, checks }) {
  const scene = new T.Scene(); scene.background = new T.Color(sky); scene.environment = app.roomEnv; scene.environmentIntensity = 0.62;
  const hemi = new T.HemisphereLight('#f4e8d8', '#4a4038', 0.5), sun = new T.DirectionalLight('#ffd6a4', 2.9); sun.position.set(-7, 6.2, 5.2); sun.target.position.set(0.8, 0, -0.8); sun.castShadow = true; const ms = phone ? 1024 : 2048; sun.shadow.mapSize.set(ms, ms); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
  const lamp = new T.PointLight('#ffc78e', 9, 9, 1.6); lamp.position.set(0, 3.0, -0.6); scene.add(hemi, sun, sun.target, lamp);
  const fl = new T.Mesh(new T.BoxGeometry(w, 0.3, d), FLOOR[floor[0]](floor[1])); fl.position.y = -0.15; fl.receiveShadow = true; scene.add(fl);
  if (checks) { const g = new T.PlaneGeometry(1.1, 1.1), m = FLOOR.tile(checks), n = Math.ceil(w * d / 2.42) + 8, im = new T.InstancedMesh(g, m, n), o = new T.Object3D(); let k = 0; for (let i = 0; i < w / 1.1; i++) for (let j = 0; j < d / 1.1 - 0.5; j++) if ((i + j) % 2 && k < n) { o.position.set(-w / 2 + 0.55 + i * 1.1, 0.004, -d / 2 + 0.55 + j * 1.1); o.rotation.x = -Math.PI / 2; o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } im.count = k; im.receiveShadow = true; scene.add(im); }
  const wm = dress(new T.MeshStandardMaterial({ color: wall[1], roughness: 0.94 }), wall[0], wall[0] === 'brick' ? 0.5 : wall[0] === 'stone' ? 0.34 : 0.26, 0.035, wall[0] === 'plank' ? 1 : 0), back = new T.Mesh(new T.BoxGeometry(w + 0.4, h, 0.3), wm), l = new T.Mesh(new T.BoxGeometry(0.3, h, d), wm), r = l.clone();
  back.position.set(0, h / 2, -d / 2 - 0.15); l.position.set(-w / 2 - 0.15, h / 2, 0); r.position.set(w / 2 + 0.15, h / 2, 0); for (const m of [back, l, r]) m.receiveShadow = true;
  const tm = M.wood(trim); scene.add(back, l, r, box(w, 0.22, 0.08, tm, 0, 0.11, -d / 2 + 0.04, 0.02), box(0.08, 0.22, d, tm, -w / 2 + 0.04, 0.11, 0, 0.02), box(0.08, 0.22, d, tm, w / 2 - 0.04, 0.11, 0, 0.02));
  if (dado) { const dm = M.plank(dado, 1); scene.add(box(w, 1.15, 0.06, dm, 0, 0.6, -d / 2 + 0.03, 0.005), box(w, 0.1, 0.12, tm, 0, 1.2, -d / 2 + 0.06, 0.02), box(0.06, 1.15, d, dm, -w / 2 + 0.03, 0.6, 0, 0.005), box(0.06, 1.15, d, dm, w / 2 - 0.03, 0.6, 0, 0.005)); }
  if (beams) for (const x of [-4, -1.35, 1.35, 4]) { const b = box(0.28, 0.32, d, tm, x, h - 0.1, 0, 0.03); scene.add(b); }
  scene.add(box(w + 0.6, 0.2, 0.4, tm, 0, h, -d / 2 - 0.05, 0.03));
  for (const m of scene.children) if (m.isMesh) m.castShadow = false;
  scene.add(at(rot(pane(1.6, 2.0, 0, 0, 0, { nx: 3, ny: 3 }), 0, Math.PI / 2, 0), -w / 2 + 0.02, 2.5, -0.8));
  return { scene, hemi, sun, lamp, wm, w, d, h };
}
const shelf = (x, y, w, items) => grp(box(w, 0.08, 0.6, M.wood('#6b4a30'), x, y, -3.88, 0.01), ...[-1, 1].map(s => box(0.06, 0.28, 0.46, M.iron(), x + s * (w / 2 - 0.25), y - 0.17, -3.95, 0.01)), ...items.map((m, i) => at(m, x - w / 2 + (i + 0.5) * w / items.length, y + 0.3, -3.82)));
const counter = (c, top, w = 5, kind = 'plank') => grp(box(w, 1.1, 1.0, kind === 'stone' ? M.stone(c) : M.plank(c, 1), 0, 0.55, -1.6, 0.02), box(w + 0.24, 0.1, 1.25, top, 0, 1.15, -1.6, 0.03), box(w + 0.06, 0.12, 1.06, M.wood('#2f241b'), 0, 0.06, -1.6, 0.01));
const mini = (f, s = 1) => sc(f(), s);
const MIRROR = new T.MeshStandardMaterial({ color: '#b9c0c0', metalness: 1, roughness: 0.08, envMapIntensity: 1.1 }); MIRROR.userData.shared = true;
export const pend = (x, z, c = '#26282b', y = 3.1) => grp(cyl(0.012, 0.012, 1.6, '#1b1917', x, y + 0.95, z, 6), sc(cone(0.36, 0.3, surf('grain', c, { metalness: 0.6, roughness: 0.4, side: T.DoubleSide }), x, y, z, 28), 1), ball(0.1, lampMat, x, y - 0.13, z));
const head = (k, x, y, z) => grp(cyl(0.03, 0.14, y - 0.2, M.brass(), x, (y - 0.2) / 2, z, 10), ball(0.26, surf('fabric', '#b8a58a', { scale: 3 }), x, y, z, 1, 1.1, 1), at(sc(WEAR_MODEL[k](), 0.82), x, y + 0.2, z));

const SHOPS = {
  pizza: () => { const r = room({ floor: ['tile', '#d8cbb4'], checks: '#7d3a2c', wall: ['plaster', '#c99a6b'], dado: '#5a3f2a' }); r.scene.add(counter('#6b3a2a', M.marble('#d8cfc0')), box(2.8, 2.7, 1.3, M.brick('#9a573e'), -3.6, 1.35, -3.4, 0.03), rot(cyl(0.9, 0.9, 0.2, '#15100d', -3.6, 1.5, -2.82, 30), Math.PI / 2), rot(tor(0.92, 0.11, M.brick('#7d4433'), -3.6, 1.5, -2.72), 0), ball(0.5, glow('#ff6a1f', 2), -3.6, 1.15, -2.72, 1, 0.45, 0.2), box(1.0, 2.4, 0.9, M.brick('#9a573e'), -3.6, 3.8, -3.6, 0.02), shelf(2.6, 2.0, 4, [mini(FOOD.tomato, 0.45), mini(FOOD.basil, 0.45), mini(FOOD.mushroom, 0.45), mini(FOOD.pepper, 0.45), mini(FOOD.corn, 0.45)]), shelf(2.6, 2.9, 4, [pot(0, 0, 0.6), pot(0, 0, 0.5, '#6f7d48'), pot(0, 0, 0.65)].map(m => grp(at(m, 0, -0.26, 0)))), pend(-1.6, -0.9, '#5a1f18'), pend(1.6, -0.9, '#5a1f18')); const f = new T.PointLight('#ff7a2a', 9, 5); f.position.set(-3.6, 1.4, -2.2); r.scene.add(f); r.fire = f; r.keeperX = 1.1; r.pizza = at(sc(rot(pizza(), 0.5), 0.85), -0.75, 1.3, -1.45); r.scene.add(r.pizza); return r; },
  market: () => { const r = room({ floor: ['stone', '#a89a84'], wall: ['brick', '#a0674c'] }); r.scene.add(counter('#4b5a3c', M.wood('#7d5a3c'), 4), ...[-3.7, 3.7].map(x => grp(box(2.6, 0.8, 1.5, M.plank('#6b4c30', 1), x, 0.4, -2.6, 0.01), box(2.7, 0.12, 1.6, M.wood('#5a4028'), x, 0.82, -2.6, 0.01), ...[-0.9, -0.3, 0.3, 0.9].flatMap((q, i) => [-0.45, 0, 0.42].map(z => at(mini(x < 0 ? (i % 2 ? FOOD.apple : FOOD.carrot) : (i % 2 ? FOOD.melon : FOOD.fish), 0.5), x + q * 0.95, 1.02, -2.6 + z))))), shelf(-2.6, 2.3, 4.4, [FOOD.stew, FOOD.kibble, FOOD.soap, FOOD.bomb, FOOD.biscuit].map(f => mini(f, 0.75))), shelf(2.6, 2.3, 4.4, [FOOD.biscuit, FOOD.kibble, FOOD.stew, FOOD.apple, FOOD.soap].map(f => mini(f, 0.75))), shelf(0, 3.3, 9, Array.from({ length: 11 }, (_, i) => mini([FOOD.soap, FOOD.stew, FOOD.apple, FOOD.kibble][i % 4], 0.6))), pend(-2, -0.6), pend(2, -0.6), cyl(0.4, 0.36, 0.9, M.plank('#6b4c30', 1), 4.6, 0.45, 0.4)); return r; },
  acc: () => { const r = room({ floor: ['plank', '#6b4a34'], wall: ['plaster', '#4b5a50'], dado: '#26382f', trim: '#2b2018' }); r.scene.add(counter('#26382f', M.marble('#cfc6b6'), 4), head('party', -4.2, 1.75, -3.1), head('crown', -2.8, 1.85, -3.1), head('wizard', 2.8, 1.8, -3.1), head('tophat', 4.2, 1.75, -3.1), shelf(-3.1, 3.1, 3.4, ['bowtie', 'bell', 'pearls'].map(k => sc(WEAR_MODEL[k](), 0.8))), shelf(3.1, 3.1, 3.4, ['straw', 'beanie', 'flowers'].map(k => sc(WEAR_MODEL[k](), 0.8))), box(1.7, 2.6, 0.08, M.brass(), 0, 2.7, -4.12, 0.02), box(1.5, 2.4, 0.1, MIRROR, 0, 2.7, -4.1, 0.01), pend(-2.2, -0.6, '#8a6a30'), pend(2.2, -0.6, '#8a6a30'), at(FURN_MODEL.round(), 0, 0, 1.2)); return r; },
  salon: () => { const r = room({ floor: ['tile', '#e0d8cc'], checks: '#8c8278', wall: ['plaster', '#d0b8ae'], dado: '#e0d8ce', trim: '#c9bfb2', sky: '#3a2d2a' }); r.scene.add(...[-3, 0, 3].map(x => grp(rot(cyl(0.82, 0.82, 0.08, M.brass(), x, 2.5, -4.1, 44), Math.PI / 2), rot(cyl(0.74, 0.74, 0.1, MIRROR, x, 2.5, -4.08, 44), Math.PI / 2), ...ring(8, a => { const b = ball(0.055, lampMat, x + Math.cos(a) * 0.95, 2.5 + Math.sin(a) * 0.95, -4.0); b.castShadow = false; return b; }))), box(9.4, 0.1, 0.8, M.marble(), 0, 1.1, -3.65), box(9.2, 1.0, 0.6, M.wood('#4a3428', 1), 0, 0.55, -3.75, 0.01), ...[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x, i) => grp(cyl(0.09, 0.1, 0.36, mat(['#4b3f5c', '#2f5a5a', '#8c6a2c', '#7a3a24', '#7a4450', '#3f5233'][i], { roughness: 0.15 }), x, 1.34, -3.6), cyl(0.04, 0.04, 0.12, M.brass(), x, 1.58, -3.6))), cyl(0.95, 1.0, 0.14, M.marble('#b8aca0'), 0, 0.07, 1.0, 44), rot(tor(0.95, 0.035, M.brass(), 0, 0.14, 1.0), Math.PI / 2), pot(-4.6, -1.0, 1.4), pot(4.6, -1.4, 1.5)); r.keeperAt = [-2.3, 0, -1.6]; r.petAt = [0, 0.14, 1.0]; return r; },
  cafe: () => { const r = room({ floor: ['plank', '#7d5a3c'], wall: ['brick', '#8f6049'], trim: '#2f241b' }); r.scene.add(counter('#3f4f48', M.wood('#8a6242'), 4.6), box(1.1, 0.75, 0.7, surf('grain', '#9a9ea2', { metalness: 0.9, roughness: 0.28 }), -1.4, 1.58, -1.75, 0.04), ...[-0.25, 0.25].map(x => cyl(0.05, 0.06, 0.2, '#1b1917', -1.4 + x, 1.3, -1.3, 10)), at(mini(FOOD.cupcake, 0.75), 0.7, 1.42, -1.5), at(mini(FOOD.pie, 0.8), 1.5, 1.3, -1.6), ball(0.36, mat('#dfe8e8', { transparent: true, opacity: 0.22, roughness: 0.03 }), 0.7, 1.45, -1.5, 1, 1.1, 1), shelf(-2.8, 2.5, 3.8, [FOOD.cocoa, FOOD.smoothie, FOOD.cocoa, FOOD.cocoa].map(f => mini(f, 0.7))), shelf(2.8, 2.5, 3.8, [FOOD.pie, FOOD.cupcake, FOOD.smoothie, FOOD.cocoa].map(f => mini(f, 0.7))), box(2.4, 1.2, 0.06, '#1f1d1a', 0, 3.1, -4.12, 0.01), box(2.6, 1.4, 0.04, M.wood('#4a3424'), 0, 3.1, -4.16, 0.01), ...[0, 1, 2, 3].map(i => box(1.3 - i * 0.15, 0.03, 0.02, '#cfc6b2', -0.2, 3.45 - i * 0.2, -4.08, 0.005)), ...[-4.2, 4.2].map(x => at(grp(mini(FURN_MODEL.tea)), x, 0, 0.4)), pend(-2.2, -0.6, '#3f2d20'), pend(0, -0.6, '#3f2d20'), pend(2.2, -0.6, '#3f2d20'), pot(-4.8, -2.8, 1.4)); return r; },
  furn: () => { const r = room({ floor: ['plank', '#8a6746'], wall: ['plank', '#8c6b4b'], trim: '#3f2d20' }); r.scene.add(at(sc(FURN_MODEL.books(), 1.05), -4.3, 0, -3.5), at(FURN_MODEL.shroom(), -2.5, 0, -3.4), at(sc(FURN_MODEL.lemon(), 0.95), 4.6, 0, -3.3), at(sc(FURN_MODEL.cushion(), 0.7), 2.9, 0, -3.2), at(FURN_MODEL.picture(), 0, 3.0, -4.1), cyl(1.85, 1.95, 0.16, M.wood('#4a3424'), 2.0, 0.08, -0.2, 52), cyl(1.75, 1.75, 0.2, M.plank('#9a7852'), 2.0, 0.09, -0.2, 52), pend(2.0, -0.2, '#26282b', 3.5), pend(-2, 0, '#26282b', 3.5)); r.keeperAt = [-2.4, 0, -1.4]; r.petAt = [-0.9, 0, 1.5]; r.camX = 0.55; return r; },
  school: () => { const r = room({ floor: ['plank', '#94704c'], wall: ['plaster', '#b8b29c'], dado: '#5a6b5c', trim: '#4a3424' }); const bt = canvasTex(1024, 440, (c, w, h) => { c.fillStyle = '#24372e'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.03})`; c.beginPath(); c.ellipse(R() * w, R() * h, 60 + R() * 120, 12 + R() * 30, R(), 0, 7); c.fill(); } c.strokeStyle = 'rgba(235,232,220,.8)'; c.fillStyle = 'rgba(235,232,220,.82)'; c.lineWidth = 4; c.font = '64px Marcellus, Georgia, serif'; c.fillText('Today', 70, 110); c.font = '40px Marcellus, Georgia, serif'; ['Hurdle Dash', 'Copy the Chimes', 'Treat Catch'].forEach((t, i) => { c.fillText(t, 110, 190 + i * 74); c.beginPath(); c.arc(80, 178 + i * 74, 9, 0, 7); c.stroke(); }); for (const [x, y, r2] of [[760, 180, 60], [860, 260, 34]]) { c.beginPath(); c.ellipse(x, y + r2 * 0.4, r2 * 0.55, r2 * 0.48, 0, 0, 7); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + (i - 1.5) * r2 * 0.5, y - r2 * (i % 3 ? 0.55 : 0.3), r2 * 0.17, r2 * 0.23, 0, 0, 7); c.stroke(); } } }); const bd = new T.Mesh(new T.PlaneGeometry(5.6, 2.4), new T.MeshStandardMaterial({ map: bt, roughness: 0.95 })); bd.position.set(1.75, 2.6, -4.06); bd.scale.setScalar(0.82); r.scene.add(bd, box(4.85, 2.22, 0.1, M.wood('#4a3424'), 1.75, 2.6, -4.14, 0.02), box(4.6, 0.07, 0.16, M.wood('#5a4028'), 1.75, 1.56, -4.0, 0.01), ...[[-3.8, 0.4], [3.8, 0.4], [-3.8, -1.8], [3.8, -1.8]].map(([x, z], i) => grp(box(1.5, 0.06, 0.8, M.wood('#85603f'), x, 0.8, z, 0.01), ...[[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]].map(([a, b]) => cyl(0.03, 0.03, 0.8, M.iron(), x + a, 0.4, z + b, 8)), box(0.36, 0.07, 0.26, ['#6e2f30', '#2f4a5c', '#8c6a2c', '#3f5233'][i], x - 0.2, 0.87, z, 0.01))), at(sc(FURN_MODEL.teddy(), 0.8), 4.7, 0, -3.3), at(rot(pane(1.6, 2.0, 0, 0, 0, { nx: 3, ny: 3 }), 0, -Math.PI / 2, 0), 5.48, 2.5, -0.8), at(sc(FURN_MODEL.round(), 0.65), 0, 0, 1.2), pend(-2, -0.4, '#26382f'), pend(2, -0.4, '#26382f')); r.keeperAt = [1.6, 0, -2.5]; const dg = grp(arch(1.7, 2.75, 0, 0, 0.02), box(1.6, 1.85, 0.06, glow('#7a5ae8', 0.45), 0, 0.93, 0.14, 0), rot(cyl(0.8, 0.8, 0.055, glow('#7a5ae8', 0.45), 0, 1.86, 0.14, 40), Math.PI / 2), ...[-0.46, 0, 0.46].map((x, i) => at(sc(eggModel(['cosmic', 'frost', 'dragon'][i]), 0.24), x, 0.75 + (i === 1 ? 0.75 : 0), 0.42)), box(1.5, 0.08, 0.4, M.stone('#57506a'), 0, 0.46, 0.35, 0.01), box(0.6, 0.08, 0.4, M.stone('#57506a'), 0, 1.2, 0.35, 0.01), at(sign('HATCHERY', 2.1, { h: 0.5, bg: '#1a1430' }), 0, 3.2, 0.1)); dg.children[1].castShadow = dg.children[2].castShadow = false; dg.position.set(-2.45, 0, -4.1); dg.userData.goto = 'hatchery'; r.scene.add(dg); const pl = new T.PointLight('#8f6bff', 12, 5); pl.position.set(-2.45, 1.6, -3.0); r.scene.add(pl); r.doors = [dg]; return r; },
};

export function makeShop(id) {
  const r = SHOPS[id](), P = PLACES[id], [sp, wear] = P.keeper;
  const k = new Pet(cleanPet({ species: sp, stage: 4, look: { ...freshLook(sp), ...(id === 'acc' ? { fur: '#34313a', belly: '#4a464e', accent: '#242128', eyes: '#8a4f14' } : id === 'market' ? { fur: '#b89a78', accent: '#7d5f44' } : {}) }, wear }), phone ? 1 : 0, { plain: true });
  const behind = !r.keeperAt; const ky = { bunny: 1.12, cat: 0.92, dog: 0.78, fox: 0.85, raccoon: 0.95, redpanda: 0.92 }[sp] || 0.7; k.root.position.set(...(r.keeperAt || [r.keeperX || 0, ky, -2.75])); k.pose = behind ? 'sit' : 'stand'; if (!behind) k.face(0.35); r.scene.add(k.root); if (behind) { const kb = box(1.6, ky, 1.1, M.wood('#4a3424'), r.keeperX || 0, ky / 2, -2.85, 0.02); kb.userData.keeperBox = 1; r.scene.add(kb); }
  const stand = new T.Vector3(...(r.petAt || [0, 0, 1.2])); let t = 0;
  return {
    key: id, scene: r.scene, r, keeper: k, stand, walk: false, doors: r.doors,
    update(dt) { t += dt; k.update(dt); const dk = app.dim || 0; r.sun.intensity = 2.9 * (1 - dk * 0.9); r.lamp.intensity = 9 * (1 - dk * 0.75); r.hemi.intensity = 0.5 * (1 - dk * 0.6); r.scene.environmentIntensity = 0.62 * (1 - dk * 0.75); if (Math.random() < dt * 0.05) k.joy = 1; if (r.spin) r.spin.rotation.y += dt * 0.4; if (r.fire) r.fire.intensity = 9 + Math.sin(t * 9) * 1.2 + Math.sin(t * 14) * 0.8; U.wet.value = 0; U.sun.value.set(-0.72, 0.55, 0.45).normalize(); U.sunCol.value.set('#ffc07a').multiplyScalar(0.8); },
    cam(pos, look, asp) { const n = asp < 0.8 ? 1.12 : 1, x = innerWidth > 760 && r.camX ? r.camX : stand.x * 0.5; pos.set(x, 2.1, 6.2 * n); look.set(x, 0.62, -0.8); },
    showItem(obj) { if (r.spin) { r.scene.remove(r.spin); r.spin = null; } if (obj) { const b = new T.Box3().setFromObject(obj), s = b.getSize(new T.Vector3()), f = Math.min(1.05, 2.5 / Math.max(s.x, s.y, s.z)); obj.scale.multiplyScalar(f); const b2 = new T.Box3().setFromObject(obj); obj.position.y -= b2.min.y; r.spin = grp(obj); r.spin.position.set(2.0, 0.2, -0.2); r.scene.add(r.spin); } },
    setPizza(tops) { if (!r.pizza) return; r.scene.remove(r.pizza); r.pizza = at(sc(rot(pizza(tops), 0.5), 0.85), -0.75, 1.3, -1.45); r.scene.add(r.pizza); },
  };
}

// ---- home ----------------------------------------------------------------------
const HOME_LOOK = [
  { floor: ['card', '#8f6d45'], wall: ['fabric', '#a37c4f'], trim: '#7d5d3a', sky: '#1c1511', beams: false },
  { floor: ['card', '#6d5a42'], wall: ['fabric', '#b8a074'], trim: '#5a4028', sky: '#1a140f' },
  { floor: ['plank', '#6b4c30'], wall: ['plank', '#80603f'], trim: '#4a3424' },
  { floor: ['plank', '#8a6746'], wall: ['plaster', '#d3c3a6'], dado: '#7d8a78', trim: '#4a3424' },
  { floor: ['plank', '#9a7a54'], wall: ['plank', '#c9b890'], dado: '#3f5a6b', trim: '#2f3f4a' },
  { floor: ['plank', '#85603f'], wall: ['plank', '#94714c'], trim: '#4f5c3a' },
  { floor: ['stone', '#b8ab98'], wall: ['plaster', '#e8e0d2'], dado: '#a83a2c', trim: '#3a2a24', beams: false },
  { floor: ['tile', '#d8d2c8'], wall: ['plaster', '#efe9df'], trim: '#1f1f22', beams: false },
  { floor: ['stone', '#8f8678'], wall: ['stone', '#a39a8a'], trim: '#4a3424' },
  { floor: ['tile', '#d9d2ee'], checks: '#8a86c8', wall: ['plaster', '#d6d2ea'], trim: '#b88a3c', beams: false, sky: '#1a1838' },
];
const SPOT = { bed: [-3.5, 0, -2.4], tub: [3.6, 0, -2.0], rug: [0, 0, 0.9], lamp: [-1.75, 0, -3.5], plant: [4.8, 0, 1.0], toy: [-4.1, 0, 1.6], wall: [-3.4, 3.0, -4.05], table: [1.45, 0, -3.5] };
export function makeHome() {
  const k = HOMES[S.home].id, r = room(HOME_LOOK[S.home]), slots = {};
  if (k === 'box') r.scene.add(box(0.5, 4.6, 0.06, '#b8996c', 2.4, 2.3, -4.16, 0.005));
  if (k === 'hut' || k === 'cottage') r.scene.add(pane(1.4, 1.5, 3.6, 2.8, -4.05, { nx: 2, ny: 2 }));
  if (k === 'tent') r.scene.add(...[-1, 1].map(s => rot(box(0.06, 6.2, 8.4, M.cloth('#a8905f'), s * 2.9, 4.2, 0, 0.005), 0, 0, s * 1.0)), cyl(0.09, 0.11, 4.6, M.wood('#5a4028'), 2.1, 2.3, -3.6, 10), lantern(2.1, 2.7, -3.4, 1.4));
  if (k === 'houseboat') r.scene.add(...[2.4, 3.9].map(x => grp(rot(tor(0.55, 0.09, M.brass(), x, 2.9, -4.03), 0), rot(cyl(0.52, 0.52, 0.05, winMat, x, 2.9, -4.06, 36), Math.PI / 2))), tor(0.5, 0.15, '#b8402f', -1.7, 3.3, -4.0), box(0.16, 0.5, 0.16, '#efe8dc', -1.7, 3.8, -4.0, 0.02));
  if (k === 'lighthouse') r.scene.add(...[2.6, 4.2].map(x => arch(0.9, 2.0, x, 2.0, -4.1)), ...Array.from({ length: 9 }, (_, i) => rot(box(1.5, 0.1, 0.5, M.iron(), -4.6 + Math.cos(i * 0.5) * 0.6, 0.4 + i * 0.48, -3.4 + Math.sin(i * 0.5) * 0.6, 0.01), 0, -i * 0.5, 0)), cyl(0.12, 0.12, 4.6, M.iron(), -4.6, 2.3, -3.4, 12));
  if (k === 'villa') r.scene.add(...[2.2, 3.4, 4.6].map(x => box(1.1, 3.0, 0.06, winMat, x, 2.2, -4.08, 0.01)), ...[-0.2, 0.2].map(y => box(11, 0.04, 0.06, glow('#ffd9a0', 1.6), 0, 4.2 + y, -4.1, 0.01)), box(0.4, 3.6, 0.5, M.plank('#9a6a42', 1), -5.1, 1.8, -3.7, 0.02), pot(5.0, -3.2, 1.6));
  if (k === 'sky') { const cr = crystal('#8fb8ff', 0.8); r.scene.add(...[-5, -2, 2, 5].map(x => grp(cyl(0.26, 0.32, 4.6, M.marble('#f2eefa'), x, 2.3, -3.85, 24), cyl(0.4, 0.3, 0.3, M.brass(), x, 4.4, -3.85, 24))), ...[2.9, 4.2].map(x => arch(0.9, 2.4, x, 1.5, -4.08)), ...[-4.6, 4.8].map((x, i) => { const m = new T.Mesh(new T.CylinderGeometry(0, 0.28, 1.6, 6), cr); m.position.set(x, 0.8, 2.6 - i); return m; })); const pl = new T.PointLight('#9fb8ff', 9, 9); pl.position.set(0, 3.6, 1); r.scene.add(pl); }
  if (k === 'treehouse') r.scene.add(...[[-5.2, 4.2, -3.6], [-4.4, 4.5, -4], [5.2, 4.3, -3.6], [4.2, 4.6, -4], [0.2, 4.6, -4.1]].map(p => bush(...p, 2.6)), rot(tor(0.9, 0.1, M.wood('#4a3424'), 3.6, 2.8, -4.05)), rot(cyl(0.86, 0.86, 0.06, winMat, 3.6, 2.8, -4.1, 40), Math.PI / 2));
  if (k === 'castle') r.scene.add(...[-5, 5].map(x => cyl(0.42, 0.5, 4.6, M.stone('#b8ad9c'), x, 2.3, -3.8, 26)), ...[2.7, 4.2].map((x, i) => box(0.95, 1.8, 0.03, M.cloth(i ? '#2b3f5c' : '#6e1f28'), x, 3.0, -4.1, 0)));
  // little stove: the heart of Shelter
  const fire = grp(ball(0.15, glow('#ff5a14', 1.5), 0, -0.04, 0, 1, 1.35, 0.4), ball(0.08, glow('#ffb347', 2.2), 0.03, -0.08, 0.05, 1, 1.5, 0.5), ball(0.08, glow('#ff7a2a', 1.8), -0.11, -0.1, 0.02, 1, 1.5, 0.4), ball(0.07, glow('#ff7a2a', 1.7), 0.13, -0.11, 0.02, 1, 1.4, 0.4), ...[-0.1, 0.1].map(x => rot(cyl(0.05, 0.05, 0.4, '#1d120c', x, -0.24, 0, 8), 0, 0, Math.PI / 2 - x)));
  at(fire, 0, 0.58, -3.06); const light = new T.PointLight('#ff8a3c', 14, 7, 1.7); light.position.set(0, 0.95, -2.5);
  r.scene.add(box(1.25, 1.3, 1.0, M.iron(), 0, 0.8, -3.6, 0.05), box(0.82, 0.6, 0.06, '#0e0b0a', 0, 0.7, -3.1, 0.02), ...[-0.5, 0.5].map(x => cyl(0.05, 0.06, 0.2, M.iron(), x, 0.1, -3.3, 8)), cyl(0.15, 0.15, 3.2, M.iron(), 0, 3.0, -3.75, 16), box(1.4, 0.07, 1.15, M.iron(), 0, 1.48, -3.6, 0.02), box(1.9, 0.06, 1.6, M.stone('#7d7568'), 0, 0.03, -3.2, 0.01), ...[0, 1, 2].map(i => rot(cyl(0.06, 0.06, 0.7, surf('bark', '#5c4632', { scale: 2 }), 0.95, 0.12 + i * 0.1, -3.2 + (i % 2) * 0.08, 8), 0, 0.3 * i, Math.PI / 2)), fire, light);
  function refit() {
    const w = WALLS.find(x => x.id === S.wall); r.wm.color.set(w && w.color ? mute(w.color, 0.62, 0.8) : HOME_LOOK[S.home].wall[1]);
    for (const s of Object.keys(SPOT)) {
      const id = S.placed[s]; if (slots[s] && slots[s].userData.id === id) continue;
      if (slots[s]) { r.scene.remove(slots[s]); delete slots[s]; }
      if (id) { const g = FURN_MODEL[id](); g.userData.id = id; g.position.set(...SPOT[s]); if (s === 'toy') g.rotation.y = 0.6; if (id === 'slide') g.scale.setScalar(0.8); r.scene.add(g); slots[s] = g; }
    }
  }
  refit();
  // the rest of the family lounges around at home
  const family = [], NOOK = [[-1.9, 2.9, 0.5, 'lie'], [2.2, 3.0, -0.5, 'sit'], [4.6, 2.3, -0.9, 'lie'], [-4.7, 3.2, 0.9, 'sit'], [0.4, 3.9, 0.1, 'lie']];
  function fillHome() {
    const want = S.pets.map((p, i) => [p, i]).filter(([, i]) => i !== S.active).slice(-(phone ? 2 : NOOK.length)).map(([p]) => JSON.stringify(cleanPet(p)));
    if (want.join() === family.map(f => f.key).join()) return; for (const f of family) { r.scene.remove(f.p.root); dispose(f.p.root); } family.length = 0;
    want.forEach((k2, i) => { const p = new Pet(JSON.parse(k2), 1), [x, z, a, pose] = NOOK[i]; p.fit = p.fitTo = Math.min(0.92, 1.05 / p.size); p.root.position.set(x, 0, z); p.face(a); p.pose = pose; r.scene.add(p.root); family.push({ key: k2, p }); });
  }
  fillHome();
  let t = 0, dim = 0; const night = new T.Color('#0f1322'), base = r.scene.background.clone();
  return {
    key: 'home', scene: r.scene, r, walk: true, level: S.home, refit() { refit(); fillHome(); }, family, spots: SPOT, stand: new T.Vector3(0, 0, 1.2), fireSize: 1, dimTo: 0,
    hit: [], update(dt) {
      t += dt; for (const q of family) { q.p.update(dt); if (Math.random() < dt * 0.04) q.p.joy = 1.2; q.p.root.visible = !(app.act && !app.act.game && q.p.root.position.distanceTo(app.pet.root.position) < 3.2); } const f = 1 + Math.sin(t * 9) * 0.07 + Math.sin(t * 13.7) * 0.06; fire.scale.set(this.fireSize * (1 + Math.sin(t * 7) * 0.04), f * this.fireSize, this.fireSize); light.intensity = 14 * f * this.fireSize;
      dim += (Math.max(this.dimTo, (app.dim || 0) * 0.8) - dim) * Math.min(1, dt * (app.dim ? 8 : 1.6)); r.hemi.intensity = 0.5 - dim * 0.36; r.sun.intensity = 2.9 * (1 - dim * 0.97); r.lamp.intensity = 9 * (1 - dim * 0.85); r.scene.environmentIntensity = 0.62 - dim * 0.46; r.scene.background.copy(base).lerp(night, dim); U.wet.value = 0; U.sun.value.set(-0.72, 0.55, 0.45).normalize(); U.sunCol.value.set('#ffc07a').multiplyScalar(0.8 * (1 - dim * 0.8));
    },
    collide(v) { v.x = Math.max(-4.9, Math.min(4.9, v.x)); v.z = Math.max(-1.2, Math.min(3.6, v.z)); if (v.x < -1.9 && v.z < -0.4) v.z = -0.4; if (v.x > 2 && v.z < -0.2) v.z = -0.2; },
    cam(pos, look, asp) { const n = asp < 0.8 ? 1.2 : 1, px = app.pet ? app.pet.root.position.x : 0; const pan = asp < 0.8 ? px * 0.8 : px * 0.2; pos.set(pan, 3.3, 8.6 * n); look.set(pan, 1.05, -0.8); },
  };
}

// ---- pick your first pet: a headland at golden hour -------------------------------
export function makeChooser() {
  const scene = new T.Scene(), o = skyAt(0.35, 0), R = rng(4); app.sky.set(o); U.sun.value.set(-0.62, 0.3, 0.6).normalize(); U.sunCol.value.copy(o.s); scene.environment = app.sky.env('choose'); scene.environmentIntensity = o.a * 0.85; scene.fog = new T.Fog(o.f, 40, 330); app.sky.mesh.position.set(0, 0, 0); scene.add(app.sky.mesh);
  const sun = new T.DirectionalLight(o.s, o.p * 0.72); sun.position.copy(U.sun.value).multiplyScalar(24); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(sun);
  const gy = (x, z) => -0.0016 * (x * x + (z + 2) * (z + 2)), g = new T.PlaneGeometry(60, 50, 90, 80); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i)) - Math.max(0, -p.getZ(i) - 9) * 0.35); g.computeVertexNormals();
  const land = new T.Mesh(g, surf('earth', '#6d6a3a', { scale: 0.22, bump: 0.12, roughness: 1 })); land.receiveShadow = true; scene.add(land);
  const sea = new T.Mesh(new T.CircleGeometry(220, 48), new T.MeshStandardMaterial({ color: '#2b5560', roughness: 0.16 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -5; scene.add(sea);
  for (const [x, z, r, h, c] of [[-90, -150, 70, 13, '#6b6a50'], [30, -175, 100, 19, '#6d6b54'], [130, -130, 60, 11, '#70694f']]) { const m = ball(1, surf('earth', c, { scale: 0.05, bump: 0.5 }), x, -5, z); m.scale.set(r, h, r * 0.5); m.castShadow = false; scene.add(m); }
  const turf = grass({ n: phone ? 14000 : 44000, w: 26, d: 17, h: 0.24 }); turf.userData.follow(0, -3.2); turf.position.y = -0.04; scene.add(turf);
  const pets = Object.keys(SPECIES).filter(k => SPECIES[k].starter).map((k, i) => {
    const x = (i - 1) * 1.75, q = new Pet(cleanPet({ species: k, stage: 1, look: freshLook(k) }), 0, { light: true }), y = gy(x, 0.3), rk = ball(0.62, surf('earth', ['#8c8272', '#978c7a', '#857b6b'][i], { scale: 0.9, bump: 0.08 }), x, y - 0.04, 0.3, 1.1, 0.34, 1); scene.add(rk);
    q.root.position.set(x, y + 0.13, 0.3); q.root.rotation.y = -x * 0.12 + 0.12; q.root.userData.species = k; q.pose = 'sit'; scene.add(q.root); return q;
  });
  return { key: 'choose', scene, pets, walk: false, show(k, stage) { const q = pets.find(p => p.d.species === k); if (!q || q.d.stage === stage) return; q.set(cleanPet({ species: k, stage, look: stage >= 7 ? evoLook(k) : freshLook(k) })); q.fit = q.fitTo = stage >= 7 ? 0.5 : stage > 1 ? 0.88 : 1; q.surge = 1; }, update(dt) { pets.forEach(p => p.update(dt)); }, cam(pos, look, asp) { const n2 = Math.max(1, 1.5 / asp); pos.set(0, 0.95 + n2 * 0.25, 4.5 * n2); look.set(0, 0.36, 0); } };
}
