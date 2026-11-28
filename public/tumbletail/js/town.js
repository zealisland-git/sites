// The island town you walk around in.
import T from './three.js';
import { app } from './app.js';
import { S } from './state.js';
import { PLACES, HOMES } from './data.js';
import { ball, cyl, cone, tor, cap, box, disc, tube, star, heart, ext, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, clamp, damp, dispose } from './build.js';
import { HOME_MODEL, FURN_MODEL, FOOD, pizzaSlice, pane, door, winMat } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { Rain } from './fx.js';

const RAD = Math.PI / 180, RING = 27, EDGE = 41;
const DWOOD = '#8a5a35', CREAM = '#fff6e4';

export function label(text, { bg = '#fff8ec', fg = '#3b2a3f', size = 44, pad = 26, weight = 800 } = {}) {
  const m = document.createElement('canvas').getContext('2d'), font = `${weight} ${size}px Grandstander, system-ui, sans-serif`; m.font = font;
  const w = Math.ceil(m.measureText(text).width) + pad * 2, h = size + pad * 1.3;
  const t = canvasTex(w, h, c => { c.fillStyle = bg; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, h / 2.4); c.fill(); c.font = font; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + size * 0.06); });
  return { t, ratio: w / h };
}
function sign(text, color, w = 4.6) {
  const t = canvasTex(1024, 220, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 8; c.strokeRect(18, 18, W - 36, H - 36);
    let s = 128; c.font = `800 ${s}px Grandstander, system-ui, sans-serif`; while (c.measureText(text).width > W - 110) c.font = `800 ${--s}px Grandstander, system-ui, sans-serif`;
    c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 8);
  });
  const face = new T.Mesh(new T.PlaneGeometry(w, w * 220 / 1024), new T.MeshStandardMaterial({ map: t, roughness: 0.7 })); face.position.z = 0.09;
  return grp(box(w + 0.18, w * 0.215 + 0.18, 0.14, DWOOD, 0, 0, 0), face);
}
const awning = (c, w, y, z) => { const n = Math.round(w / 0.5), g = new T.Group(); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.5; g.add(rot(box(0.5, 0.08, 1.3, i % 2 ? '#fffaf0' : c, x, 0, 0, 0.02), 0.45), ball(0.25, i % 2 ? '#fffaf0' : c, x, -0.3, 0.58, 1, 0.75, 0.22)); } return at(g, 0, y, z); };
const shell = (wall, w = 6.6, h = 3.8, d = 5.2) => grp(box(w, h, d, wall, 0, h / 2, 0, 0.18), box(w + 0.3, 0.5, d + 0.3, '#c9b496', 0, 0.25, 0, 0.1), box(w + 0.5, 0.32, d + 0.5, '#fffaf0', 0, h, 0, 0.12));
const front = (c, dc) => grp(door(dc, 0, 2.62), pane(1.25, 1.2, -2.05, 1.6, 2.6), pane(1.25, 1.2, 2.05, 1.6, 2.6));

const BUILD = {
  pizza: () => grp(shell('#fbe3c0'), front(0, '#b8452b'), awning('#d8523a', 6.4, 2.85, 3.0), at(sign('PIZZA', '#b8452b', 4.2), 0, 3.6, 2.85), rot(at(sc(pizzaSlice(1.9), 1.25), 0, 6.1, 0), 0, 0, Math.PI)),
  acc: () => grp(shell('#e2d2f2'), front(0, '#6d4799'), at(sign('ACCESSORIES', '#6d4799', 4.8), 0, 3.15, 2.85), cyl(4.4, 4.4, 0.35, '#4b3a73', 0, 4.1, 0, 44), cyl(2.6, 2.3, 3.3, '#4b3a73', 0, 5.9, 0, 40), cyl(2.42, 2.36, 0.7, '#e2638c', 0, 4.65, 0, 40), at(heart(0.6, 0.2, '#ffd2df', 0, 0, 0), 0, 4.75, 2.45)),
  salon: () => grp(shell('#f9d3de'), front(0, '#c14b78'), awning('#e0729a', 6.4, 2.85, 3.0), at(sign('SALON', '#c14b78', 4.0), 0, 3.6, 2.85), rot(at(grp(box(4.2, 0.9, 0.5, '#8f5fc0', 0, 0.8, 0, 0.2), ...[-1.8, -1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35, 1.8].map(x => box(0.22, 1.5, 0.36, '#8f5fc0', x, -0.2, 0, 0.08))), 0, 5.3, 0), 0, 0, 0.12), ...[[-2.2, 5.4, 0.8, 0.6], [2.4, 5.1, 0.6, 0.75], [1.6, 6.5, 0.2, 0.45], [-1.3, 6.6, 0, 0.35], [2.9, 6.1, 0, 0.3]].map(([x, y, z, r]) => ball(r, mat('#ffffff', { transparent: true, opacity: 0.72, roughness: 0.1 }), x, y, z))),
  market: () => grp(shell('#dceccb', 7.6), front(0, '#477d39'), awning('#5c9c4c', 7.4, 2.85, 3.0), at(sign('SUPERMARKET', '#477d39', 5.2), 0, 3.6, 2.85), ...ring(22, a => rot(box(0.5, 0.36, 0.14, '#c49152', Math.cos(a) * 2.5, 4.5, Math.sin(a) * 1.5, 0.04), 0, -a + Math.PI / 2)), ...ring(22, a => rot(box(0.5, 0.36, 0.14, '#d6a566', Math.cos(a + 0.14) * 2.6, 4.95, Math.sin(a + 0.14) * 1.55, 0.04), 0, -a + Math.PI / 2)), cyl(2.4, 2.4, 0.2, '#a97b42', 0, 4.4, 0), at(sc(FOOD.carrot(), 3.6), -1.2, 6.1, 0), at(sc(FOOD.apple(), 3.1), 0.8, 5.6, 0.4), at(sc(FOOD.melon(), 2.8), 1.9, 6.0, -0.4), ball(0.9, '#8a63b8', -0.4, 5.3, 0.7), ...[-3.2, 3.2].map(x => grp(box(1.3, 0.7, 0.9, '#b27c4c', x, 0.35, 3.3), ...[-0.35, 0, 0.35].map((q, i) => ball(0.24, ['#d9473f', '#f2b632', '#ee8434'][(i + (x > 0 ? 1 : 0)) % 3], x + q, 0.8, 3.3))))),
  cafe: () => grp(shell('#d3ece6'), front(0, '#1f7a75'), awning('#2f9690', 6.4, 2.85, 3.0), at(sign('CAFE', '#1f7a75', 3.6), 0, 3.6, 2.85), cyl(2.3, 1.7, 2.6, '#fffaf2', 0, 5.4, 0, 40), cyl(2.1, 2.1, 0.1, '#6b3f2a', 0, 6.62, 0, 40), rot(tor(0.85, 0.24, '#fffaf2', 2.4, 5.5, 0)), cyl(3.1, 2.9, 0.2, '#e8f4f1', 0, 4.15, 0, 40), at(heart(0.55, 0.15, '#e0643a', 0, 0, 0), 0, 5.4, 2.1), ...[-2.9, 2.9].map(x => grp(cyl(0.7, 0.7, 0.08, '#fff', x, 0.8, 4.2), cyl(0.07, 0.07, 0.8, DWOOD, x, 0.4, 4.2, 8), cyl(0.04, 0.04, 2.0, DWOOD, x, 1.6, 4.2, 8), cone(1.2, 0.6, x < 0 ? '#e0643a' : '#f2b632', x, 2.7, 4.2, 8)))),
  furn: () => grp(shell('#f8dfb3', 7.2), front(0, '#a9661a'), awning('#d98a2b', 7, 2.85, 3.0), at(sign('HOUSE & FURNITURE', '#a9661a', 5.6), 0, 3.6, 2.85), at(grp(box(3.4, 1.0, 2.2, '#3f8f8a', 0, 0.9, 0.2, 0.35), box(3.4, 2.4, 0.9, '#3f8f8a', 0, 1.9, -0.9, 0.4), box(0.9, 1.6, 2.4, '#4ba39d', -1.8, 1.1, 0.1, 0.4), box(0.9, 1.6, 2.4, '#4ba39d', 1.8, 1.1, 0.1, 0.4), box(2.3, 0.5, 1.8, '#66bdb6', 0, 1.5, 0.35, 0.22), ball(0.55, '#f7c548', 0.5, 2.2, -0.2, 1, 1, 0.5)), 0, 3.9, 0)),
  school: () => grp(shell('#d9775f', 8.2, 3.8, 5.2), front(0, '#33538a'), at(sign('SCHOOL & NURSERY', '#33538a', 5.4), 0, 3.35, 2.85), box(2.4, 3.2, 2.4, '#d9775f', 0, 5.4, 0.6, 0.12), cone(2.1, 1.9, '#33538a', 0, 7.9, 0.6, 4).rotateY(Math.PI / 4), rot(cyl(0.85, 0.85, 0.16, '#fffaf0', 0, 5.8, 1.85), Math.PI / 2), box(0.09, 0.55, 0.08, '#3b2a3f', 0, 6.05, 1.97, 0.02), box(0.4, 0.09, 0.08, '#3b2a3f', 0.18, 5.8, 1.97, 0.02), cyl(0.05, 0.05, 1.0, '#e0b04a', 0, 9.2, 0.6, 8), box(0.8, 0.45, 0.05, '#f2b632', 0.42, 9.4, 0.6, 0.01), ...[-3.2, 3.2].map(x => grp(roofBlock(x))), ...[-3.6, 3.6].map(x => grp(ball(0.5, '#5b9a45', x, 0.4, 3.2), ball(0.16, '#f7d154', x + 0.2, 0.75, 3.5), ball(0.16, '#f0729a', x - 0.2, 0.6, 3.6)))),
};
const roofBlock = x => [cone(2.1, 1.7, '#33538a', x * 0.82, 4.9, 0, 4).rotateY(Math.PI / 4)];

const R0 = new T.Vector3();
export function makeTown() {
  const scene = new T.Scene(), R = rng(11);
  scene.background = new T.Color('#a5dcf4'); scene.fog = new T.Fog('#a5dcf4', 55, 150);
  const hemi = new T.HemisphereLight('#ffffff', '#b8c98a', 1.4), sun = new T.DirectionalLight('#fff3d8', 2.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
  scene.add(hemi, sun, sun.target);

  // where everything stands
  const spots = {}, colliders = [];
  for (const [id, p] of Object.entries(PLACES)) {
    const a = p.ang * RAD, x = Math.sin(a) * RING, z = -Math.cos(a) * RING, yaw = -a * 0.62;
    const dd = id === 'home' ? 4.9 : 5.0, dx = x + Math.sin(yaw) * dd, dz = z + Math.cos(yaw) * dd;
    spots[id] = { x, z, yaw, door: new T.Vector3(dx, 0, dz) };
    colliders.push([x, z, 4.1]);
  }

  // painted ground
  const W = 104, px = v => (v + W / 2) / W * 2048;
  const tex = canvasTex(2048, 2048, c => {
    c.fillStyle = '#f0dba6'; c.fillRect(0, 0, 2048, 2048);
    c.fillStyle = '#8fc96b'; c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = 41.8 + Math.sin(a * 5) * 0.9 + Math.sin(a * 11) * 0.5; c.lineTo(px(Math.cos(a) * r), px(Math.sin(a) * r)); } c.fill();
    for (let i = 0; i < 900; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 40; c.fillStyle = R() > 0.5 ? 'rgba(120,185,86,.35)' : 'rgba(165,216,124,.4)'; c.beginPath(); c.ellipse(px(Math.cos(a) * r), px(Math.sin(a) * r), 10 + R() * 34, 8 + R() * 20, R() * 3, 0, 7); c.fill(); }
    const path = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; for (const s of Object.values(spots)) { c.beginPath(); c.moveTo(px(0), px(0)); c.quadraticCurveTo(px(s.door.x * 0.55), px(s.door.z * 0.45), px(s.door.x), px(s.door.z)); c.stroke(); } c.beginPath(); c.moveTo(px(0), px(0)); c.quadraticCurveTo(px(3), px(18), px(0), px(40)); c.stroke(); };
    path(82, '#d9bd86'); path(70, '#efd9a9');
    c.fillStyle = '#d9bd86'; c.beginPath(); c.arc(px(0), px(0), 168, 0, 7); c.fill(); c.fillStyle = '#f3e2bb'; c.beginPath(); c.arc(px(0), px(0), 158, 0, 7); c.fill();
    c.strokeStyle = 'rgba(190,155,95,.5)'; c.lineWidth = 4; for (const r of [70, 110, 146]) { c.beginPath(); c.arc(px(0), px(0), r, 0, 7); c.stroke(); for (let i = 0; i < r / 5; i++) { const a = i / (r / 5) * 6.283; c.beginPath(); c.moveTo(px(0) + Math.cos(a) * r, px(0) + Math.sin(a) * r); c.lineTo(px(0) + Math.cos(a) * (r + 36), px(0) + Math.sin(a) * (r + 36)); c.stroke(); } }
    for (const s of Object.values(spots)) { c.fillStyle = '#efd9a9'; c.beginPath(); c.arc(px(s.door.x), px(s.door.z), 52, 0, 7); c.fill(); }
    for (let i = 0; i < 240; i++) { const a = R() * 6.28, r = 43 + R() * 3; c.fillStyle = 'rgba(205,175,115,.5)'; c.beginPath(); c.arc(px(Math.cos(a) * r), px(Math.sin(a) * r), 2 + R() * 4, 0, 7); c.fill(); }
  });
  const ground = new T.Mesh(new T.CircleGeometry(47, 90), new T.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  { const uv = ground.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * 94 / W, 0.5 + (uv.getY(i) - 0.5) * 94 / W); }
  scene.add(ground, cyl(47, 42, 4, '#e3c88e', 0, -2.02, 0, 90));
  const sea = disc(260, mat('#4fb3cf', { roughness: 0.35 }), 0, -1.3, 0, 80); sea.receiveShadow = false; scene.add(sea);
  const foam = [0, 1].map(i => { const m = new T.Mesh(new T.RingGeometry(47.5, 48.4, 90), new T.MeshBasicMaterial({ color: '#eafaff', transparent: true, opacity: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.y = -1.22 + i * 0.01; scene.add(m); return m; });

  // buildings
  const hit = [];
  const place = (id, g) => { const s = spots[id]; g.position.set(s.x, 0, s.z); g.rotation.y = s.yaw; g.userData.place = id; scene.add(g); hit.push(g); return g; };
  for (const id of Object.keys(BUILD)) place(id, BUILD[id]());
  let homeG = null, homeLv = -1;
  const setHome = () => { if (homeLv === S.home) return; homeLv = S.home; if (homeG) { scene.remove(homeG); hit.splice(hit.indexOf(homeG), 1); dispose(homeG); } homeG = grp(HOME_MODEL[HOMES[S.home].id](), at(rot(sign('HOME', '#3d6ea8', 1.9), 0, 0.2, 0), 3.5, 1.5, 3.2), cyl(0.08, 0.08, 1.4, DWOOD, 3.5, 0.7, 3.15, 8)); place('home', homeG); };
  setHome();

  // fountain
  const jets = [], wm = mat('#bfeaf7', { transparent: true, opacity: 0.8, roughness: 0.1 });
  scene.add(grp(cyl(3.0, 3.1, 0.7, '#d9d2c4', 0, 0.35, 0, 40), cyl(2.7, 2.7, 0.06, mat('#7ccbe2', { roughness: 0.1 }), 0, 0.7, 0, 40), tor(2.85, 0.2, '#ece6da', 0, 0.7, 0).rotateX(Math.PI / 2), cyl(0.35, 0.5, 1.6, '#d9d2c4', 0, 1.1, 0), cyl(1.2, 0.6, 0.4, '#ece6da', 0, 1.9, 0), cyl(1.05, 1.05, 0.06, mat('#7ccbe2', { roughness: 0.1 }), 0, 2.1, 0), ball(0.34, '#f2b632', 0, 2.55, 0), ball(0.17, '#f2b632', -0.3, 2.9, 0), ball(0.17, '#f2b632', 0.3, 2.9, 0), ball(0.17, '#f2b632', -0.11, 3.05, 0), ball(0.17, '#f2b632', 0.11, 3.05, 0)));
  for (let i = 0; i < 24; i++) { const b = ball(0.09, wm, 0, 0, 0); b.castShadow = false; scene.add(b); jets.push(b); }
  colliders.push([0, 0, 3.4]);

  // pond with lily pads, south west
  scene.add(sc(cyl(5.2, 5.2, 0.08, mat('#7ccbe2', { roughness: 0.12 }), -15, 0.03, 19, 48), 1.25, 1, 0.8), ...[[-17, 18], [-13, 20], [-15.5, 21]].map(([x, z], i) => grp(cyl(0.7, 0.7, 0.06, '#5b9a45', x, 0.1, z), i === 0 && ball(0.25, '#ffb3cb', x, 0.25, z))), ...ring(20, (a, i) => ball(0.4 + (i % 3) * 0.14, ['#b9b2a6', '#cbc5ba', '#a8a195'][i % 3], -15 + Math.cos(a) * 6.8, 0.12, 19 + Math.sin(a) * 4.5, 1, 0.65, 1)));
  colliders.push([-15, 19, 5.2], [-18.5, 19, 3.2], [-11.5, 19, 3.2]);

  // trees, bushes, flowers (instanced)
  const trees = [], free = (x, z, m) => colliders.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m) && Object.values(spots).every(s => { const t = clamp((x * s.door.x + z * s.door.z) / (s.door.x ** 2 + s.door.z ** 2), 0, 1); return Math.hypot(x - s.door.x * t, z - s.door.z * t) > 3.2; });
  for (let i = 0; i < 900 && trees.length < 58; i++) { const a = R() * 6.283, r = 10 + R() * 30, x = Math.cos(a) * r, z = Math.sin(a) * r; if (r < (z < -10 ? 31.5 : 34)) continue; if (z > 6 && r < 37.5) continue; if (Math.abs(x) < 4 && z > 0) continue; if (!free(x, z, 1.6) || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.6)) continue; trees.push([x, z, 0.8 + R() * 0.5, R()]); }
  for (const [x, z] of trees) colliders.push([x, z, 0.75]);
  const ico = new T.IcosahedronGeometry(1, 3), m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color();
  const inst = (g, n, rough = 1) => { const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: rough }), n); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const trunk = inst(new T.CylinderGeometry(0.22, 0.32, 1.8, 9), trees.length), leaf = inst(ico, trees.length * 4);
  trees.forEach(([x, z, s, k], i) => {
    trunk.setMatrixAt(i, m4.compose(R0.set(x, 0.9 * s, z), q, new T.Vector3(s, s, s))); trunk.setColorAt(i, col.set('#8a5a35'));
    const c = k > 0.86 ? ['#f3a9c0', '#f7bfd0', '#ee97b3'] : k > 0.7 ? ['#efb04a', '#f4c469', '#e69f36'] : ['#5b9f4c', '#6db25a', '#4e8f42'];
    [[0, 2.5, 0, 1.35], [0.75, 2.1, 0.35, 0.95], [-0.75, 2.15, 0.1, 0.9], [0.05, 3.4, -0.1, 0.95]].forEach(([a, b, d, r], j) => { leaf.setMatrixAt(i * 4 + j, m4.compose(new T.Vector3(x + a * s, b * s, z + d * s), q, new T.Vector3(r * s, r * s * 0.92, r * s))); leaf.setColorAt(i * 4 + j, col.set(c[j % 3])); });
  });
  const bits = []; for (let i = 0; i < 2600 && bits.length < 420; i++) { const a = R() * 6.283, r = 7 + R() * 33, x = Math.cos(a) * r, z = Math.sin(a) * r; if (free(x, z, 0.4) && !(Math.abs(x) < 3 && z > 0)) bits.push([x, z, R()]); }
  const stem = inst(new T.ConeGeometry(0.09, 0.4, 5), bits.length), bloom = inst(new T.IcosahedronGeometry(0.15, 1), bits.length); stem.castShadow = bloom.castShadow = false;
  bits.forEach(([x, z, k], i) => { const f = k > 0.5; stem.setMatrixAt(i, m4.compose(R0.set(x, 0.17, z), q, new T.Vector3(1, 1, 1))); stem.setColorAt(i, col.set('#6cae50')); bloom.setMatrixAt(i, m4.compose(new T.Vector3(x, 0.42, z), q, f ? new T.Vector3(1, 0.7, 1) : new T.Vector3(0, 0, 0))); bloom.setColorAt(i, col.set(['#ffffff', '#f7d154', '#f58fb0', '#b79be6', '#ff9b6b'][Math.floor(k * 997) % 5])); });

  // lamps, benches, fences, boat, clouds
  const lampG = glow('#ffdf9a', 0.9).clone(); lampG.userData.shared = true;
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.283, x = Math.cos(a) * 9.6, z = Math.sin(a) * 9.6; scene.add(grp(cyl(0.09, 0.14, 2.6, '#4a5560', x, 1.3, z, 10), ball(0.3, lampG, x, 2.8, z), cone(0.36, 0.25, '#4a5560', x, 3.1, z, 10))); colliders.push([x, z, 0.4]); }
  for (const [x, z, y] of [[-6.6, 6.2, 2.4], [6.6, 6.2, -2.4], [10, 22, -2.8], [16, 26, -2.5]]) { scene.add(at(rot(grp(box(2.2, 0.12, 0.7, '#b27c4c', 0, 0.55, 0), rot(box(2.2, 0.6, 0.1, '#b27c4c', 0, 0.95, -0.32), -0.15), ...[-0.85, 0.85].map(q => box(0.12, 0.55, 0.6, '#4a5560', q, 0.28, 0))), 0, y, 0), x, 0, z)); colliders.push([x, z, 1.0]); }
  // play park, south east
  scene.add(at(rot(sc(FURN_MODEL.slide(), 1.7), 0, -0.7, 0), 17, 0, 17), at(grp(...[-1.8, 1.8].map(x => grp(rot(cyl(0.1, 0.1, 3, '#e2486a', x, 1.4, 0.5, 10), 0.3), rot(cyl(0.1, 0.1, 3, '#e2486a', x, 1.4, -0.5, 10), -0.3))), rot(cyl(0.1, 0.1, 4, '#f2b632', 0, 2.75, 0, 10), 0, 0, Math.PI / 2), ...[-0.8, 0.8].map(x => grp(box(0.7, 0.08, 0.4, '#3f8fd0', x, 0.7, 0), ...[-0.3, 0.3].map(q => cyl(0.02, 0.02, 2.05, '#777', x + q, 1.72, 0, 6))))), 22, 0, 23), at(sc(FURN_MODEL.toyball(), 1.1), 13, 0, 13));
  colliders.push([17, 17, 1.6], [22, 23, 2.1], [13, 13, 0.5]);
  const boat = grp(box(3.2, 0.8, 1.4, '#d8523a', 0, 0, 0, 0.3), cyl(0.07, 0.07, 3.4, DWOOD, 0.1, 2, 0, 8), rot(ext('sail', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0, 2.6); s.lineTo(1.7, 0); s.closePath(); return s; }, 0.04, '#fffaf0', 1.0, 2.1, 0, 0.02), 0, 0, 0)); scene.add(boat);
  const isles = [[-95, -70, 14], [80, -95, 18], [120, -20, 11], [-120, 5, 12]].map(([x, z, r]) => grp(ball(r, '#7fbd68', x, -2, z, 1, 0.5, 1), ball(r * 0.6, '#8fca76', x + r * 0.5, -1.5, z + 3, 1, 0.7, 1))); scene.add(...isles);
  const clouds = Array.from({ length: 9 }, (_, i) => { const g = grp(...[[0, 0, 2.4], [2.2, -0.3, 1.7], [-2.2, -0.4, 1.8], [0.8, 0.9, 1.6]].map(([x, y, r]) => { const b = ball(r, mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 }), x, y, 0, 1.2, 0.7, 0.8); b.castShadow = false; return b; })); g.position.set(-80 + i * 20, 24 + R() * 9, -45 - R() * 40); g.userData.v = 0.5 + R() * 0.6; scene.add(g); return g; });
  const rain = new Rain(); scene.add(rain.mesh);

  // townsfolk and visiting players' pets
  const walkers = [];
  function addWalker(d, info) {
    const p = new Pet(cleanPet(d)); scene.add(p.root);
    const a = R() * 6.283; p.root.position.set(Math.cos(a) * 7, 0, Math.sin(a) * 7);
    const l = label(info.name, info.folk ? { bg: '#e9f2dc' } : { bg: '#ffe9c9' }), s = new T.Sprite(new T.SpriteMaterial({ map: l.t, depthTest: false, transparent: true })); s.scale.set(0.5 * l.ratio, 0.5, 1); s.renderOrder = 5; scene.add(s);
    const w = { p, info, tag: s, goal: p.root.position.clone(), wait: R() * 3, sp: 1.3 + R() * 0.7, desc: JSON.stringify(d) }; p.root.userData.walker = w; walkers.push(w); return w;
  }
  const dropWalker = w => { scene.remove(w.p.root, w.tag); dispose(w.p.root); w.tag.material.map.dispose(); w.tag.material.dispose(); walkers.splice(walkers.indexOf(w), 1); };
  addWalker({ species: 'fox', stage: 3, wear: { neck: 'scarf', head: 'straw' }, look: { ...freshLook('fox'), fur: '#f28a74' } }, { folk: true, id: 'f1', name: 'Marigold' });
  addWalker({ species: 'panda', stage: 2, wear: { body: 'raincoat' }, look: freshLook('panda') }, { folk: true, id: 'f2', name: 'Dumpling' });
  addWalker({ species: 'bunny', stage: 3, wear: { face: 'glasses', back: 'pack' }, look: { ...freshLook('bunny'), fur: '#93c8ec', pattern: 'spots', accent: '#48548c' } }, { folk: true, id: 'f3', name: 'Professor Hop' });
  function setVisitors(list) {
    for (const w of [...walkers]) if (!w.info.folk && !list.some(v => v.id === w.info.id)) dropWalker(w);
    for (const v of list.slice(0, 8)) { const w = walkers.find(x => x.info.id === v.id); if (w && (w.desc !== JSON.stringify(v.look) || w.info.name !== v.name)) { const at0 = w.p.root.position.clone(); dropWalker(w); addWalker(v.look, v).p.root.position.copy(at0); } else if (!w) addWalker(v.look, v); else w.info = v; }
  }
  function collide(v, r = 0.45) {
    for (const [x, z, cr] of colliders) { const dx = v.x - x, dz = v.z - z, d = Math.hypot(dx, dz), m = cr + r; if (d < m && d > 1e-4) { v.x = x + dx / d * m; v.z = z + dz / d * m; } }
    const d = Math.hypot(v.x, v.z); if (d > EDGE) { v.x *= EDGE / d; v.z *= EDGE / d; }
  }
  const KEYS = [['#c4e8f2', 2.1, '#ffe9c4', 1.15, 0.1], ['#a5dcf4', 2.7, '#fff6e2', 1.35, 0.05], ['#f7c99c', 2.0, '#ffb273', 1.1, 0.8], ['#46548f', 0.75, '#aab8ff', 1.0, 1.5]];
  const cA = new T.Color(), cB = new T.Color();
  let time = 0;
  function update(dt) {
    time += dt; setHome();
    const f = (app.day % 1) * 4, i = Math.floor(f), k = Math.min(1, Math.max(0, (f - i - 0.45) / 0.55)), a = KEYS[i % 4], b = KEYS[(i + 1) % 4], mix = (p, n) => p + (n - p) * k, wet = app.rain;
    cA.set(a[0]).lerp(cB.set(b[0]), k).lerp(cB.set('#8fa3b5'), wet * 0.55); scene.background.copy(cA); scene.fog.color.copy(cA);
    sun.intensity = mix(a[1], b[1]) * (1 - wet * 0.55); sun.color.set(a[2]).lerp(cB.set(b[2]), k); hemi.intensity = mix(a[3], b[3]) * (1 - wet * 0.15);
    winMat.emissiveIntensity = mix(a[4], b[4]); lampG.emissiveIntensity = 0.2 + mix(a[4], b[4]);
    const p = app.pet ? app.pet.root.position : R0.set(0, 0, 0);
    sun.target.position.set(p.x, 0, p.z - 5); sun.position.set(p.x + 16, 30, p.z + 12);
    jets.forEach((j, n) => { const t = (time * 0.9 + n / 24) % 1, an = n * 2.4; j.position.set(Math.cos(an) * t * 1.7, 2.2 + t * 2.2 - t * t * 3.8, Math.sin(an) * t * 1.7); j.visible = j.position.y > 0.7; });
    foam.forEach((m, n) => { const t = (time * 0.16 + n * 0.5) % 1; m.scale.setScalar(1.03 - t * 0.035); m.material.opacity = Math.sin(t * Math.PI) * 0.65; });
    boat.position.set(Math.cos(time * 0.03 + 4) * 66, -0.9 + Math.sin(time) * 0.12, Math.sin(time * 0.03 + 4) * 66); boat.rotation.set(Math.sin(time * 0.9) * 0.05, -time * 0.03 - 4 - Math.PI / 2, Math.sin(time * 1.1) * 0.04);
    for (const c of clouds) { c.position.x += c.userData.v * dt; if (c.position.x > 100) c.position.x = -100; }
    rain.update(dt, p, wet);
    for (const w of walkers) {
      const pos = w.p.root.position, dx = w.goal.x - pos.x, dz = w.goal.z - pos.z, d = Math.hypot(dx, dz);
      if (w.hold > 0) { w.hold -= dt; w.p.speed = 0; } else if (d < 0.3) { w.wait -= dt; w.p.speed = damp(w.p.speed, 0, 8, dt); if (w.wait < 0) { const an = Math.random() * 6.283, r = 5 + Math.random() * 13; w.goal.set(Math.cos(an) * r, 0, Math.sin(an) * r); collide(w.goal, 1); w.wait = 1.5 + Math.random() * 5; } }
      else { const st = Math.min(d, w.sp * dt); pos.x += dx / d * st; pos.z += dz / d * st; const bx = pos.x, bz = pos.z; collide(pos); if (Math.hypot(pos.x - bx, pos.z - bz) > st * 0.7) { w.goal.copy(pos); } w.p.speed = damp(w.p.speed, w.sp * 1.6, 6, dt); const yaw = Math.atan2(dx, dz); let dy = yaw - w.p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); w.p.root.rotation.y += dy * Math.min(1, dt * 6); }
      w.p.root.visible = w.tag.visible = !(app.act && !app.act.game && pos.distanceTo(p) < 6.5); w.p.update(dt); w.tag.position.set(pos.x, 2.0 * w.p.size + 0.35, pos.z);
    }
  }
  return { key: 'town', scene, walk: true, spots, hit, walkers, setVisitors, collide, update, sun, spawn: new T.Vector3(0, 0, 7.5) };
}
