// Inside places: the shops, home, and the little stage where you pick your first pet.
import T from './three.js';
import { app } from './app.js';
import { S, pet } from './state.js';
import { PLACES, HOMES, WALLS, FURN, SPECIES } from './data.js';
import { ball, cyl, cone, tor, cap, box, disc, star, heart, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, dispose } from './build.js';
import { FURN_MODEL, FOOD, pizza, pane, HOME_MODEL } from './models.js';
import { Pet, cleanPet, freshLook, WEAR_MODEL } from './pet.js';

const WOOD = '#b27c4c', DWOOD = '#8a5a35';
const shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();

function floorTex(kind, a, b) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b;
    if (kind === 'check') for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 64, j * 64, 64, 64);
    if (kind === 'plank') { c.globalAlpha = 0.5; for (let i = 0; i < 8; i++) { c.fillRect(0, i * 64, w, 3); c.fillRect((i * 167) % 512, i * 64, 3, 64); c.fillRect((i * 167 + 290) % 512, i * 64, 3, 64); } }
    if (kind === 'stone') { c.globalAlpha = 0.55; for (let j = 0; j < 8; j++) { c.fillRect(0, j * 64, w, 4); for (let i = 0; i < 5; i++) c.fillRect((i * 110 + (j % 2) * 55) % 512, j * 64, 4, 64); } }
    if (kind === 'card') { c.globalAlpha = 0.35; for (let i = 0; i < 32; i++) c.fillRect(i * 16, 0, 4, h); }
  });
}
function room({ w = 11, d = 8.4, h = 4.6, floor = ['plank', '#d8a66b', '#b98550'], wall = '#fbe3c0', trim = '#fffaf0', sky = '#f6ead2' }) {
  const scene = new T.Scene(); scene.background = new T.Color(sky);
  const hemi = new T.HemisphereLight('#fffaf0', '#d8b98c', 1.5), sun = new T.DirectionalLight('#fff0d4', 2.1);
  sun.position.set(4.5, 8, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
  scene.add(hemi, sun);
  const fl = new T.Mesh(new T.BoxGeometry(w, 0.3, d), [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial(i === 2 ? { map: floorTex(...floor), roughness: 0.9 } : { color: shade(floor[1], 0.75) })));
  fl.position.y = -0.15; fl.receiveShadow = true;
  const wm = new T.MeshStandardMaterial({ color: wall, roughness: 0.95 });
  const back = new T.Mesh(new T.BoxGeometry(w + 0.4, h, 0.3), wm), l = new T.Mesh(new T.BoxGeometry(0.3, h, d), wm), r = l.clone();
  back.position.set(0, h / 2, -d / 2 - 0.15); l.position.set(-w / 2 - 0.15, h / 2, 0); r.position.set(w / 2 + 0.15, h / 2, 0);
  for (const m of [back, l, r]) m.receiveShadow = true;
  scene.add(fl, back, l, r, box(w, 0.3, 0.12, trim, 0, 0.15, -d / 2 + 0.05, 0.03), box(0.12, 0.3, d, trim, -w / 2 + 0.05, 0.15, 0, 0.03), box(0.12, 0.3, d, trim, w / 2 - 0.05, 0.15, 0, 0.03), box(w + 0.7, 0.26, 0.5, trim, 0, h, -d / 2 - 0.1, 0.06), box(0.5, 0.26, d + 0.2, trim, -w / 2 - 0.1, h, 0, 0.06), box(0.5, 0.26, d + 0.2, trim, w / 2 + 0.1, h, 0, 0.06));
  for (const m of scene.children) m.castShadow = m === sun; // the shell itself throws no shadows
  return { scene, hemi, sun, wm, w, d, h };
}
const shelf = (x, y, w, items) => grp(box(w, 0.12, 0.7, WOOD, x, y, -3.85, 0.03), ...items.map((m, i) => at(m, x - w / 2 + (i + 0.5) * w / items.length, y + 0.34, -3.8)));
const counter = (c, top, w = 5) => grp(box(w, 1.15, 1.1, c, 0, 0.58, -1.6, 0.1), box(w + 0.3, 0.16, 1.35, top, 0, 1.2, -1.6, 0.06));
const mini = (f, s = 1) => sc(f(), s);
const lampHang = (x, z, c, y = 3.6) => grp(cyl(0.02, 0.02, 1.2, '#555', x, y + 0.6, z, 6), cone(0.5, 0.4, c, x, y, z), ball(0.16, glow('#ffe3a0', 1), x, y - 0.18, z));

const SHOPS = {
  pizza: () => { const r = room({ floor: ['check', '#f3e3c8', '#d8785c'], wall: '#f7d3a8' }); r.scene.add(counter('#b8452b', '#f3e3c8'), box(2.8, 2.6, 1.2, '#b5624a', -3.6, 1.3, -3.5, 0.1), ball(1.0, '#3b2a2a', -3.6, 1.4, -2.95, 1, 0.8, 0.1), ball(0.6, glow('#ff8a3c', 1), -3.6, 1.15, -2.88, 1, 0.5, 0.1), box(1.1, 2.6, 0.9, '#b5624a', -3.6, 3.6, -3.6, 0.05), shelf(2.6, 1.9, 4, [mini(FOOD.tomato, 0.6), mini(FOOD.basil, 0.6), mini(FOOD.mushroom, 0.6), mini(FOOD.pepper, 0.6), mini(FOOD.corn, 0.6)]), shelf(2.6, 2.9, 4, [mini(FOOD.slice), mini(FOOD.slice), mini(FOOD.slice)]), lampHang(-1.4, -0.6, '#d8523a'), lampHang(1.4, -0.6, '#477d39')); r.pizza = at(rot(pizza(), 0.5), 0, 1.5, -1.35); r.scene.add(r.pizza); return r; },
  market: () => { const r = room({ floor: ['check', '#f4f0e2', '#cfe3c4'], wall: '#e6f1d5' }); r.scene.add(counter('#5c9c4c', '#f3e3c8', 4), ...[-3.7, 3.7].map(x => grp(box(2.6, 0.9, 1.5, WOOD, x, 0.45, -2.6), ...[-0.9, -0.3, 0.3, 0.9].flatMap((q, i) => [-0.35, 0.35].map(z => at(mini(x < 0 ? (i % 2 ? FOOD.apple : FOOD.carrot) : (i % 2 ? FOOD.melon : FOOD.fish), 0.75), x + q * 0.95, 1.1, -2.6 + z))))), shelf(-2.6, 2.3, 4.4, [mini(FOOD.stew), mini(FOOD.kibble), mini(FOOD.soap), mini(FOOD.bomb)]), shelf(2.6, 2.3, 4.4, [mini(FOOD.biscuit), mini(FOOD.kibble), mini(FOOD.stew), mini(FOOD.apple)]), shelf(0, 3.4, 9, Array.from({ length: 9 }, (_, i) => mini([FOOD.soap, FOOD.stew, FOOD.apple][i % 3], 0.8)))); return r; },
  acc: () => { const r = room({ floor: ['plank', '#c9a9dd', '#a384bd'], wall: '#e9dcf5' }); r.scene.add(counter('#6d4799', '#fff6e4', 4), ...[['party', -4], ['crown', -2.6], ['wizard', 2.6], ['tophat', 4]].map(([k, x]) => grp(cyl(0.06, 0.2, 1.6, DWOOD, x, 0.8, -3.2, 10), ball(0.34, '#f2dcc4', x, 1.8, -3.2), at(WEAR_MODEL[k](), x, 2.05, -3.2))), shelf(-2.9, 3.2, 3.6, ['bowtie', 'bell', 'pearls'].map(k => WEAR_MODEL[k]())), shelf(2.9, 3.2, 3.6, ['straw', 'beanie', 'flowers'].map(k => WEAR_MODEL[k]())), box(1.8, 2.8, 0.1, '#e0b04a', 0, 2.6, -4.1), box(1.5, 2.5, 0.14, mat('#dff0f6', { roughness: 0.05, metalness: 0.3 }), 0, 2.6, -4.1), lampHang(-2, 0, '#e2638c'), lampHang(2, 0, '#e2638c')); return r; },
  salon: () => { const r = room({ floor: ['check', '#fff4f4', '#f6c9d6'], wall: '#fbe0e8' }); r.scene.add(...[-3, 0, 3].map(x => grp(cyl(0.8, 0.8, 0.1, '#e0b04a', x, 2.5, -4.08).rotateX(Math.PI / 2), cyl(0.7, 0.7, 0.14, mat('#e2f3f8', { roughness: 0.05, metalness: 0.3 }), x, 2.5, -4.08).rotateX(Math.PI / 2))), box(9.4, 0.14, 0.9, '#fff', 0, 1.1, -3.6), ...[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x, i) => grp(cyl(0.14, 0.16, 0.4, ['#8f5fc0', '#3f9aa0', '#f2b632', '#e0643a', '#e0729a', '#5b9a45'][i], x, 1.38, -3.6), ball(0.1, '#fff', x, 1.64, -3.6))), cyl(0.9, 1.0, 0.18, '#c14b78', 0, 0.09, 1.0), rot(tor(0.9, 0.06, '#f7c548', 0, 0.18, 1.0), Math.PI / 2), ...[[-4.3, 3.4, -2, 0.3], [4.2, 3.6, -1.6, 0.4], [3.6, 2.9, -2.6, 0.22], [-3.5, 3.9, -2.8, 0.2]].map(([x, y, z, q]) => ball(q, mat('#ffffff', { transparent: true, opacity: 0.6, roughness: 0.1 }), x, y, z))); r.keeperAt = [-2.3, 0, -1.6]; r.petAt = [0, 0.17, 1.0]; return r; },
  cafe: () => { const r = room({ floor: ['plank', '#cda27a', '#a97f58'], wall: '#d9ece7' }); r.scene.add(counter('#1f7a75', '#fff6e4', 4.6), box(1.2, 1.0, 0.8, '#c9ccd4', -1.4, 1.75, -1.7, 0.1), cyl(0.1, 0.1, 0.3, '#333', -1.4, 1.5, -1.25), at(mini(FOOD.cupcake), 0.9, 1.5, -1.5), at(mini(FOOD.pie), 1.7, 1.38, -1.6), shelf(-2.8, 2.5, 3.8, [mini(FOOD.cocoa), mini(FOOD.smoothie), mini(FOOD.cocoa)]), shelf(2.8, 2.5, 3.8, [mini(FOOD.pie), mini(FOOD.cupcake), mini(FOOD.smoothie)]), ...[-4.2, 4.2].map(x => grp(mini(FURN_MODEL.tea), at(cyl(0.4, 0.35, 0.5, '#e0643a', 0, 0.25, 0), 0, 0, 1.1)).translateX(x).translateZ(0.4)), lampHang(-2.2, -0.4, '#f2b632'), lampHang(0, -0.4, '#e0643a'), lampHang(2.2, -0.4, '#f2b632')); return r; },
  furn: () => { const r = room({ floor: ['plank', '#d8a66b', '#b98550'], wall: '#fbe9c9' }); r.scene.add(at(sc(FURN_MODEL.books(), 1.1), -4.2, 0, -3.5), at(FURN_MODEL.shroom(), -2.4, 0, -3.4), at(FURN_MODEL.lemon(), 4.5, 0, -3.3), at(sc(FURN_MODEL.cushion(), 0.8), 3.0, 0, -3.2), at(FURN_MODEL.picture(), 0, 3.2, -4.1), at(FURN_MODEL.bunting(), -3.4, 3.8, -4.0), cyl(1.9, 2.0, 0.2, '#a9661a', 2.0, 0.1, -0.2, 44), cyl(1.75, 1.75, 0.24, '#f2b632', 2.0, 0.1, -0.2, 44)); r.keeperAt = [-2.6, 0, -1.4]; r.petAt = [-0.9, 0, 1.5]; r.camX = 0.55; return r; },
  school: () => { const r = room({ floor: ['plank', '#d9b27c', '#b68d58'], wall: '#cfe3e6' }); r.scene.add(box(5.6, 2.4, 0.16, '#33684f', 0, 2.5, -4.1), box(5.9, 2.7, 0.1, DWOOD, 0, 2.5, -4.14), ...['#fff'].map(() => grp(star(0.4, 0.02, '#f7e28a', -1.6, 2.9, -3.98), heart(0.35, 0.02, '#f6a8c0', 1.7, 2.9, -3.98), box(2, 0.05, 0.02, '#fff', 0, 2.2, -3.99, 0.01), box(1.5, 0.05, 0.02, '#fff', -0.2, 1.9, -3.99, 0.01))), ...[[-3.6, 0.6], [3.6, 0.6], [-3.6, -1.6], [3.6, -1.6]].map(([x, z], i) => grp(box(1.6, 0.12, 0.9, WOOD, x, 0.8, z), ...[-0.6, 0.6].map(q => box(0.1, 0.8, 0.7, '#4a5560', x + q, 0.4, z)), box(0.4, 0.1, 0.3, ['#d3596b', '#3f8fb0', '#e9b93c', '#6ba34f'][i], x - 0.2, 0.92, z, 0.02))), at(FURN_MODEL.teddy(), 4.6, 0, -3.3), at(sc(FURN_MODEL.toyball(), 0.8), 3.6, 0, -3.2), pane(1.3, 1.4, -4.4, 2.5, -4.1), pane(1.3, 1.4, 4.4, 2.5, -4.1), at(cyl(0.9, 0.9, 0.06, '#e9b93c', 0, 0.03, 1.2, 40), 0, 0.03, 1.2)); r.keeperAt = [-1.7, 0, -2.4]; return r; },
};

export function makeShop(id) {
  const r = SHOPS[id](), P = PLACES[id], [sp, wear] = P.keeper;
  const k = new Pet(cleanPet({ species: sp, stage: 4, look: { ...freshLook(sp), ...(id === 'cafe' ? { fur: '#bfa8e8' } : id === 'acc' ? { fur: '#55505e', eyes: '#8a4f14' } : id === 'pizza' ? { fur: '#f4e6d4', pattern: 'patch' } : {}) }, wear }));
  k.root.position.set(...(r.keeperAt || [0, 0.35, -3.0])); k.root.scale.multiplyScalar(1.1); r.scene.add(k.root);
  const stand = new T.Vector3(...(r.petAt || [0, 0, 1.2]));
  return {
    key: id, scene: r.scene, r, keeper: k, stand, walk: false,
    update(dt) { k.update(dt); if (Math.random() < dt * 0.08) { k.joy = 1; } if (r.spin) r.spin.rotation.y += dt * 0.6; },
    cam(pos, look, asp) { const n = asp < 0.8 ? 1.12 : 1; const x = innerWidth > 760 && r.camX ? r.camX : stand.x * 0.5; pos.set(x, 3.3, 8.1 * n); look.set(x, 0.62, -0.7); },
    showItem(obj) { if (r.spin) { r.scene.remove(r.spin); r.spin = null; } if (obj) { const b = new T.Box3().setFromObject(obj), s = b.getSize(new T.Vector3()), f = Math.min(1.15, 3.0 / Math.max(s.x, s.y, s.z)); obj.scale.multiplyScalar(f); const b2 = new T.Box3().setFromObject(obj); obj.position.y -= b2.min.y; r.spin = grp(obj); r.spin.position.set(2.0, 0.24, -0.2); r.scene.add(r.spin); } },
    setPizza(tops) { if (!r.pizza) return; r.scene.remove(r.pizza); r.pizza = at(rot(pizza(tops), 0.5), 0, 1.5, -1.35); r.scene.add(r.pizza); },
  };
}

// ---- home ----------------------------------------------------------------------
const HOME_LOOK = [
  { floor: ['card', '#c9a26c', '#a67f4c'], wall: '#c99b63', trim: '#b88a52', sky: '#8fc96b' },
  { floor: ['plank', '#b98b58', '#8e6538'], wall: '#d0aa74', trim: '#8e6538', sky: '#bfe0b0' },
  { floor: ['plank', '#d8a66b', '#b98550'], wall: '#fbe9cf', trim: '#fffaf0', sky: '#cde9f2' },
  { floor: ['plank', '#c98f52', '#a3703a'], wall: '#e3b87c', trim: '#7fae62', sky: '#a9d89a' },
  { floor: ['stone', '#c9c3d3', '#a59eb3'], wall: '#d9d3e3', trim: '#e0b04a', sky: '#bcd7f2' },
];
const SPOT = { bed: [-3.5, 0, -2.4], tub: [3.6, 0, -2.0], rug: [0, 0, 0.9], lamp: [-1.75, 0, -3.5], plant: [4.8, 0, 1.0], toy: [-4.1, 0, 1.6], wall: [-3.4, 3.0, -4.05], table: [1.35, 0, -3.5] };
export function makeHome() {
  const k = HOMES[S.home].id, r = room(HOME_LOOK[S.home]), slots = {};
  if (k === 'box') r.scene.add(box(0.5, 4.6, 0.1, '#dfc294', 2.4, 2.3, -4.16, 0.01), heart(0.3, 0.04, '#d8423f', 4.2, 3.2, -4.14));
  if (k === 'hut') r.scene.add(...Array.from({ length: 9 }, (_, i) => cyl(0.12, 0.12, 4.6, '#a37341', -5 + i * 1.25, 2.3, -4.1, 8)), pane(1.2, 1.2, 3.6, 2.8, -4.02));
  if (k === 'cottage') r.scene.add(box(11, 1.2, 0.08, '#b5d3c4', 0, 0.75, -4.14, 0.02), pane(1.5, 1.5, 3.6, 2.8, -4.1));
  if (k === 'treehouse') r.scene.add(...[[-5.2, 4.4, -3.6], [-4.4, 4.6, -4], [5.2, 4.5, -3.6], [4.2, 4.7, -4], [0.2, 4.8, -4.2]].map(p => ball(0.9, '#5b9a45', ...p)), rot(tor(0.95, 0.14, DWOOD, 3.6, 2.8, -4.05)), rot(cyl(0.9, 0.9, 0.1, glow('#cfeef7', 0.3), 3.6, 2.8, -4.1), Math.PI / 2));
  if (k === 'castle') r.scene.add(...[-5, 5].map(x => cyl(0.5, 0.6, 4.6, '#eee9f4', x, 2.3, -3.8)), ...[2.6, 4.2].map((x, i) => grp(box(1.0, 1.8, 0.06, i ? '#5f6fc0' : '#d3596b', x, 3.1, -4.1, 0.02), star(0.25, 0.04, '#f7c548', x, 3.2, -4.04))));
  // little stove: the heart of Shelter
  const fire = grp(ball(0.22, glow('#ff7a26', 0.55), 0, 0, 0, 1, 1.5, 0.6), ball(0.13, glow('#ffc43d', 0.6), 0, -0.05, 0.08, 1, 1.4, 0.6));
  at(fire, 0, 0.62, -3.02); const light = new T.PointLight('#ff9a4a', 8, 6); light.position.set(0, 1, -2.4);
  r.scene.add(box(1.3, 1.5, 1.1, '#5b5566', 0, 0.8, -3.6, 0.14), box(0.9, 0.75, 0.1, '#2b2531', 0, 0.75, -3.05, 0.06), cyl(0.2, 0.2, 3.2, '#4a4556', 0, 3.0, -3.7, 14), box(1.5, 0.12, 1.3, '#746c80', 0, 1.55, -3.6), fire, light);
  function refit() {
    const w = WALLS.find(x => x.id === S.wall); r.wm.color.set(w && w.color ? w.color : HOME_LOOK[S.home].wall);
    for (const s of Object.keys(SPOT)) {
      const id = S.placed[s]; if (slots[s] && slots[s].userData.id === id) continue;
      if (slots[s]) { r.scene.remove(slots[s]); delete slots[s]; }
      if (id) { const g = FURN_MODEL[id](); g.userData.id = id; g.position.set(...SPOT[s]); if (s === 'toy') g.rotation.y = 0.6; if (id === 'slide') g.scale.setScalar(0.85); r.scene.add(g); slots[s] = g; }
    }
  }
  refit();
  let t = 0, dim = 0; const night = new T.Color('#2c3360'), base = r.scene.background.clone();
  return {
    key: 'home', scene: r.scene, r, walk: true, level: S.home, refit, spots: SPOT, stand: new T.Vector3(0, 0, 1.2), fireSize: 1, dimTo: 0,
    hit: [], update(dt) {
      t += dt; const f = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 13) * 0.06; fire.scale.setScalar(f * this.fireSize); light.intensity = 8 * f * this.fireSize;
      dim += (this.dimTo - dim) * Math.min(1, dt * 2.5); r.hemi.intensity = 1.5 - dim * 1.05; r.sun.intensity = 2.1 - dim * 1.85; r.scene.background.copy(base).lerp(night, dim);
    },
    collide(v) { v.x = Math.max(-4.9, Math.min(4.9, v.x)); v.z = Math.max(-1.2, Math.min(3.6, v.z)); if (v.x < -1.9 && v.z < -0.4) v.z = -0.4; if (v.x > 2 && v.z < -0.2) v.z = -0.2; },
    cam(pos, look, asp) { const n = asp < 0.8 ? 1.2 : 1, px = app.pet ? app.pet.root.position.x : 0; const pan = asp < 0.8 ? px * 0.8 : px * 0.2; pos.set(pan, 5.0, 9.4 * n); look.set(pan, 1.2, -0.8); },
  };
}

// ---- pick your first pet ---------------------------------------------------------
export function makeChooser() {
  const scene = new T.Scene(); scene.background = new T.Color('#bfe6ef'); scene.fog = new T.Fog('#bfe6ef', 24, 60);
  const hemi = new T.HemisphereLight('#ffffff', '#b8c98a', 1.5), sun = new T.DirectionalLight('#fff0d4', 2.6); sun.position.set(5, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.04; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  const R = rng(4);
  scene.add(hemi, sun, ball(1, '#9dd077', 0, -10.0, -4, 26, 10, 22), ball(1, '#86bf65', -16, -5, -24, 16, 10, 8), ball(1, '#92c96f', 15, -6, -26, 18, 11, 8));
  for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 22, z = (R() - 0.5) * 12 - 3; if (Math.abs(x) < 4.4 && z > -1.2 && z < 2.5) continue; const y = -10 + 10 * Math.sqrt(Math.max(0, 1 - (x / 26) ** 2 - ((z + 4) / 22) ** 2)); scene.add(at(grp(cone(0.05, 0.3, '#5b9a45', 0, 0.12, 0, 6), ball(0.12, ['#fff', '#f7d154', '#f58fb0', '#b79be6'][i % 4], 0, 0.32, 0, 1, 0.7, 1)), x, y, z)); }
  const pets = Object.keys(SPECIES).filter(k => SPECIES[k].starter).map((k, i) => {
    const x = (i - 1) * 2.5, p = new Pet(cleanPet({ species: k, stage: 2, look: freshLook(k) }));
    const st = grp(cyl(0.95, 1.05, 0.3, '#fff6e4', x, 0.1, 0.3, 40), cyl(0.82, 0.82, 0.34, ['#f2b632', '#e0729a', '#4f9fc8'][i], x, 0.1, 0.3, 40)); scene.add(st);
    p.root.position.set(x, 0.27, 0.3); p.root.rotation.y = -x * 0.09; p.root.userData.species = k; scene.add(p.root); return p;
  });
  return { key: 'choose', scene, pets, walk: false, update(dt) { pets.forEach(p => p.update(dt)); }, cam(pos, look, asp) { const n = Math.max(1, 1.5 / asp); pos.set(0, 1.9 + n * 0.5, 6.9 * n); look.set(0, 0.62, 0); } };
}
