// The Accessory Shop: a walk-in boutique. Rare stands up front, a room for each kind of accessory, a style studio and a runway.
import T from './three.js';
import { app } from './app.js';
import { S, pet, earn, stat, save } from './state.js';
import { PLACES, WEAR, RARITY, SLOTS, DYES, STAND_MS, STAND_N } from './data.js';
import { ball, cyl, box, tor, cone, star, disc, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, dispose, clamp } from './build.js';
import { surf, phone } from './gfx.js';
import { M, sign, pot, lampMat } from './arch.js';
import { FL, makeBuilding } from './building.js';
import { thumb } from './models.js';
import { Pet, cleanPet, freshLook, WEAR_MODEL } from './pet.js';
import { sfx } from './audio.js';

// what is on the rare stands right now (the same for every player, and new every ten minutes)
export function standStock(now = Date.now()) { const k = Math.floor(now / STAND_MS), R = rng(k * 7919 + 5), w = { rare: 10, epic: 5, legendary: 1.6 }, all = Object.keys(WEAR).filter(i => WEAR[i].rot), out = []; while (out.length < STAND_N) { const pool = all.filter(i => !out.includes(i)); let r = R() * pool.reduce((a, i) => a + w[WEAR[i].rar], 0); for (const i of pool) { r -= w[WEAR[i].rar]; if (r <= 0) { out.push(i); break; } } } return out; }
export const standLeft = () => STAND_MS - Date.now() % STAND_MS;
export const onSale = id => !WEAR[id].rot || standStock().includes(id);

const X = 15, Z0 = -14, ZM = -3, Z1 = 8, C1 = '#4b5a50';
const ROOM = { hats: { r: [-X, ZM, -5.5, Z1], floor: ['plank', '#6b4a34'], lamp: [-10.2, 3.2, 2.6, '#ffd0a0', 15] }, wardrobe: { r: [5.5, ZM, X, Z1], floor: ['rug', '#3f5a4c'], lamp: [10.2, 3.2, 2.6, '#ffe0b8', 15] }, charms: { r: [-X, Z0, -5, ZM], floor: ['plank', '#5a3f30'], lamp: [-10, 3.2, -8.5, '#ffc890', 15] }, studio: { r: [-5, Z0, 5, ZM], floor: ['tile', '#e0d8d4'], lamp: [0, 3.2, -8.5, '#fff0f4', 16] }, runway: { r: [5, Z0, X, ZM], floor: ['tile', '#3a3844'], lamp: [10, 3.4, -8.5, '#d8c8ff', 18] }, hall: { r: [-5.5, ZM, 5.5, Z1], floor: ['tile', '#d4c6b0'], lamp: [0, 3.2, 2.6, '#ffd9a8', 14] } };
const WS = [['x', Z0, -X, -5, 4, '#7a5a44'], ['x', Z0, -5, 5, 4, '#cfa8b4'], ['x', Z0, 5, X, 4, '#4a4560'], ['z', -X, Z0, Z1, 3.2, '#6a5a4c'], ['z', X, Z0, Z1, 3.2, '#5a5560'], ['x', ZM, -X, -5.3, 2.8, C1, [[-10.2, 'hats', 'charms']]], ['x', ZM, -5.3, 5.3, 2.8, C1, [[0, 'hall', 'studio']]], ['x', ZM, 5.3, X, 2.8, C1, [[10.2, 'wardrobe', 'runway']]], ['z', -5.5, ZM, Z1, 2.8, C1, [[3.2, 'hall', 'hats']]], ['z', 5.5, ZM, Z1, 2.8, C1, [[3.2, 'hall', 'wardrobe']]], ['z', -5, Z0, ZM, 2.8, '#8a6a64', [[-8.5, 'studio', 'charms']]], ['z', 5, Z0, ZM, 2.8, '#7a6478', [[-8.5, 'studio', 'runway']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, C1], ['x', Z1 + 0.15, 1.5, X, 0.55, C1]].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));

// glue a model's parts together by material, so a full shelf stays quick to draw
function merged(g) {
  g.updateMatrixWorld(true); const by = new Map(), out = grp(); g.traverse(o => { if (!o.isMesh) return; if (o.isInstancedMesh || !o.geometry.attributes.uv) { const c = o.clone(); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); out.add(c); return; } if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); });
  for (const [m, l] of by) { const P = [], Nn = [], Uv = []; for (const o of l) { const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); P.push(q.attributes.position.array); Nn.push(q.attributes.normal.array); Uv.push(q.attributes.uv.array); q.dispose(); } const cat = a => { const r = new Float32Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; }, bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(cat(P), 3)); bg.setAttribute('normal', new T.BufferAttribute(cat(Nn), 3)); bg.setAttribute('uv', new T.BufferAttribute(cat(Uv), 2)); const me = new T.Mesh(bg, m); me.castShadow = false; me.receiveShadow = true; out.add(me); }
  return out;
}
// a model sized to sit on a shelf
function shelfModel(id, size = 0.62) {
  const w = WEAR[id]; let g; if (w.slot === 'body') return null; g = merged(WEAR_MODEL[id]()); if (w.slot === 'back') g.rotation.y = Math.PI; const h = grp(g), b = new T.Box3().setFromObject(h), s = b.getSize(new T.Vector3()), k = size / Math.max(s.x, s.y, s.z * 0.8); h.scale.setScalar(k); const b2 = new T.Box3().setFromObject(h), c = b2.getCenter(new T.Vector3()); g.position.set(-c.x / k, -b2.min.y / k, -c.z / k); return grp(h);
}

export function makeBoutique() {
  const B = makeBuilding({ key: 'acc', hall: 'hall', rooms: ROOM, walls: WS, bounds: [-X, Z0, X, Z1], stand: new T.Vector3(0, 0, 6.4), trim: '#2b2018' }), { api, scene, add, show, hang, block, walls, point, pick, trim } = B, open = (sub, id) => app.openShop && app.openShop(sub, id);
  add(box(2.6, 0.012, 9, FL.rug('#5a3a6a'), 0, 0.007, 3.2, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15)))); walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]); point('exit', 0, 7.2, 'Back to town', () => app.goTo('town'), 1.6);

  // --- rare stands
  const spot = [[-4.0, 5.6], [-4.2, 0.3], [-2.6, -1.4], [2.6, -1.4], [4.2, 0.3], [4.0, 5.6]], stands = spot.map(([x, z], i) => { const rg = tor(0.66, 0.035, new T.MeshBasicMaterial({ color: '#ffffff' }), x, 0.1, z).rotateX(Math.PI / 2), top = at(grp(), x, 1.02, z), g = pick(grp(cyl(0.5, 0.62, 0.95, M.marble('#d8cfc0'), x, 0.48, z, 36), cyl(0.58, 0.58, 0.08, M.brass(), x, 0.98, z, 36), rg), 'stand:' + i); add(top); const dome = new T.Mesh(new T.SphereGeometry(0.62, 28, 14, 0, 6.283, 0, 1.9), mat('#eaf4ff', { transparent: true, opacity: 0.12, roughness: 0.02 })); dome.position.set(x, 1.4, z); add(dome); block(x, z, 0.66); const l = Math.hypot(x, z - 2.6) || 1; point('stand:' + i, x - x / l * 1.4, z - (z - 2.6) / l * 1.4, () => { const w = WEAR[stock[i]]; return w ? `${w.name} (${S.wear.includes(stock[i]) ? 'yours' : w.price.toLocaleString('en') + ' coins'})` : ''; }, () => open('rare', stock[i]), 1.15); return { x, z, rg, top, id: null }; });
  let stock = standStock();
  const tt = document.createElement('canvas'); tt.width = 512; tt.height = 112; const tx = new T.CanvasTexture(tt); tx.colorSpace = T.SRGBColorSpace; const board = new T.Mesh(new T.PlaneGeometry(3.2, 0.7), new T.MeshBasicMaterial({ map: tx, transparent: true })); board.position.set(0, 3.2, ZM + 0.4); board.position.y = 4.2; hang(board); let shown = -1;
  const drawTimer = () => { const s = Math.ceil(standLeft() / 1000); if (s === shown) return; shown = s; const c = tt.getContext('2d'); c.clearRect(0, 0, 512, 112); c.fillStyle = '#1d1714'; c.beginPath(); c.roundRect(0, 0, 512, 112, 18); c.fill(); c.fillStyle = '#e6ae5f'; c.font = '44px Marcellus, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`New in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 256, 58); tx.needsUpdate = true; };
  function restock() { stock = standStock(); stands.forEach((s, i) => { if (s.id === stock[i]) return; s.id = stock[i]; for (const k of [...s.top.children]) { s.top.remove(k); dispose(k); } const w = WEAR[s.id], m = w.slot === 'body' ? poster(s.id, 0.8) : shelfModel(s.id, 0.82); s.top.add(m); s.rg.material.color.set(RARITY[w.rar].color).multiplyScalar(1.6); }); }

  // --- shelves: each thing you can tap, plus one spot per room to browse from
  function poster(id, s) { const t = new T.Texture(); t.colorSpace = T.SRGBColorSpace; const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = thumb('wear', id); const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.1, side: T.DoubleSide })); m.position.y = s / 2; return grp(m); }
  const todo = [];
  function lay(room, id, x, y, z, yaw, size, fx, fz) { todo.push([room, () => { const g = WEAR[id].slot === 'body' ? poster(id, 1.2) : shelfModel(id, size); g.position.set(x, y, z); g.rotation.y = yaw; const b = pick(grp(g), 'wear:' + id); b.parent.remove(b); show(room, b); }]); B.points.push({ id: 'wear:' + id, x: fx, z: fz, r: 1.6, off: () => true, label: '', go: () => open('look', id) }); }
  // a stepped table against a wall: two rows of things
  function steps(room, ids, x, z, along, face, n, gap, size = 0.62) { const a = along === 'z', L = n * gap, d = face; const bx = (w, h, y, o) => (a ? box(w, h, L, M.plank('#5a3f2a', 1), x + o * d, y, z + L / 2 - gap / 2, 0.02) : box(L, h, w, M.plank('#5a3f2a', 1), x + L / 2 - gap / 2, y, z + o * d, 0.02)); show(room, bx(0.8, 1.0, 0.5, 0.4), bx(0.8, 0.55, 0.28, 1.15)); walls.push(a ? [Math.min(x, x + d * 1.5), z - gap / 2, Math.max(x, x + d * 1.5), z + L - gap / 2] : [x - gap / 2, Math.min(z, z + d * 1.5), x + L - gap / 2, Math.max(z, z + d * 1.5)]); ids.forEach((id, i) => { const c = i % n, r = Math.floor(i / n), o = r ? 1.15 : 0.4, y = r ? 0.56 : 1.01, px = a ? x + o * d : x + c * gap, pz = a ? z + c * gap : z + o * d; lay(room, id, px, y, pz, a ? (d > 0 ? Math.PI / 2 : -Math.PI / 2) : (d > 0 ? 0 : Math.PI), size, a ? x + d * 2.2 : px, a ? pz : z + d * 2.2); }); }
  function round(room, ids, x, z, r = 1.15, size = 0.6) { show(room, cyl(r, r * 0.9, 0.7, M.plank('#5a3f2a', 1), x, 0.35, z, 44), cyl(r * 1.06, r * 1.06, 0.06, M.marble('#cfc6b6'), x, 0.73, z, 44)); block(x, z, r + 0.1); ids.forEach((id, i) => { const a = i / ids.length * 6.283 + 0.4; lay(room, id, x + Math.sin(a) * r * 0.74, 0.76, z + Math.cos(a) * r * 0.74, a, size, x + Math.sin(a) * (r + 0.9), z + Math.cos(a) * (r + 0.9)); }); }
  const of = s => Object.keys(WEAR).filter(k => WEAR[k].slot === s && !WEAR[k].rot);
  const hats = of('head'); steps('hats', hats.slice(0, 16), -X + 0.15, -1.6, 'z', 1, 8, 1.12); round('hats', hats.slice(16, 24), -9.4, 5.8); steps('hats', hats.slice(24), -13.2, ZM + 0.15, 'x', 1, 1, 1.0);
  point('zone:hats', -11.4, 2.4, 'Browse the hats', () => open('slot', 'head'), 2.1);
  steps('charms', of('face'), -X + 0.15, -12.6, 'z', 1, 6, 1.1); steps('charms', of('neck'), -13.6, Z0 + 0.15, 'x', 1, 7, 1.15); round('charms', of('feet'), -8.2, -5.6, 1.1, 0.55); round('charms', of('tail'), -11.8, -6.4, 0.9, 0.46);
  point('zone:face', -12.2, -9.8, 'Browse glasses and masks', () => open('slot', 'face'), 1.3); point('zone:neck', -9.6, -11.2, 'Browse necklaces', () => open('slot', 'neck'), 1.5); point('zone:feet', -7.6, -7.6, 'Browse shoes', () => open('slot', 'feet'), 1.0); point('zone:tail', -10.2, -6.6, 'Browse tail pieces', () => open('slot', 'tail'), 0.95);
  const cl = of('body'), bk = of('back'); steps('wardrobe', cl.slice(0, 14), X - 0.15, -1.2, 'z', -1, 7, 1.2, 0.8); round('wardrobe', bk.slice(0, 8), 9.6, 5.6, 1.35, 0.75); steps('wardrobe', bk.slice(8), 12.9, ZM + 0.15, 'x', 1, 2, 1.0, 0.8);
  point('zone:body', 12.2, 1.6, 'Browse clothes', () => open('slot', 'body'), 1.7); point('zone:back', 9.4, 3.2, 'Browse packs and wings', () => open('slot', 'back'), 1.3);
  hang(at(sign('HATS', 1.8, { h: 0.45, bg: '#2a1d14' }), -13.0, 2.3, ZM + 0.2)); hang(at(sign('CLOTHES', 2.2, { h: 0.45, bg: '#2a1d14' }), 7.4, 2.3, ZM + 0.2));

  // --- style studio: a big mirror, dye pots, and rails of saved outfits
  const MIR = new T.MeshStandardMaterial({ color: '#b9c0c0', metalness: 1, roughness: 0.08, envMapIntensity: 1.1 }); hang(grp(box(3.4, 2.8, 0.1, M.brass(), 0, 1.9, Z0 + 0.22, 0.03), box(3.1, 2.5, 0.12, MIR, 0, 1.9, Z0 + 0.23, 0.01), ...ring(14, a => { const b = ball(0.06, lampMat, Math.cos(a) * 1.75, 1.9 + Math.sin(a) * 1.42, Z0 + 0.3); b.castShadow = false; return b; })));
  add(cyl(1.2, 1.3, 0.14, M.marble('#c8b4bc'), 0, 0.07, -11.2, 44), tor(1.22, 0.04, M.brass(), 0, 0.14, -11.2).rotateX(Math.PI / 2));
  pick(grp(...DYES.map((c, i) => { const x = -4.3 + (i % 2) * 0.62, z = -13.0 + Math.floor(i / 2) * 0.46; return grp(cyl(0.22, 0.18, 0.34, M.iron(), x, 0.98, z, 18), cyl(0.195, 0.195, 0.03, mat(c, { roughness: 0.15 }), x, 1.14, z, 18)); }), box(1.4, 0.8, 3.9, M.plank('#6b4a3a', 1), -4.0, 0.4, -11.4, 0.02)), 'dye'); walls.push([-5, -13.4, -3.2, -9.4]); point('dye', -2.4, -11.2, 'Dye an accessory', () => open('dye'), 1.3);
  pick(grp(...[0, 1, 2, 3].map(i => grp(cyl(0.02, 0.02, 0.3, M.iron(), 4.2, 1.75, -13 + i * 0.9, 6), rot(cone(0.42, 0.9, surf('fabric', ['#8c3f5a', '#3f5f8a', '#5f7a4a', '#b5842a'][i], { scale: 3, bump: 0.02 }), 4.2, 1.1, -13 + i * 0.9, 4), 0, 0.6, 0))), rot(cyl(0.03, 0.03, 4, M.brass(), 4.2, 1.9, -11.6, 10), Math.PI / 2), ...[-13.5, -9.7].map(z => cyl(0.04, 0.2, 1.9, M.brass(), 4.2, 0.95, z, 10))), 'fits'); walls.push([3.7, -13.7, 5, -9.5]); point('fits', 2.6, -11.2, 'Your saved outfits', () => open('fits'), 1.3);
  point('mirror', 0, -10.4, 'Dress up at the mirror', () => app.openTab && app.openTab('dress'), 1.2); add(pot(-4.4, -3.8, 1.3), pot(4.4, -3.8, 1.3)); block(-4.4, -3.8, 0.45); block(4.4, -3.8, 0.45);

  // --- the runway
  add(box(2.6, 0.2, 7.4, M.marble('#e8e0ec'), 10, 0.1, -9.0, 0.02), box(2.8, 0.05, 7.6, glow('#c9a8ff', 0.6), 10, 0.03, -9.0, 0), ...[-12.2, -10.2, -8.2, -6.2].flatMap(z => [-1, 1].map(s => { const b = ball(0.09, lampMat, 10 + s * 1.42, 0.2, z); b.castShadow = false; return b; })));
  for (let i = 0; i < 9; i++) hang(cyl(0.26, 0.32, 3.4, surf('fabric', i % 2 ? '#4a2f6a' : '#5a3a7a', { scale: 2, bump: 0.03 }), 7.2 + i * 0.7, 1.7, Z0 + 0.45, 12)); hang(at(sign('RUNWAY', 2.4, { h: 0.5, bg: '#1d1726' }), 10, 3.0, Z0 + 0.85));
  for (const s of [-1, 1]) for (const z of [-11, -8.6, -6.2]) { add(cyl(0.36, 0.32, 0.4, M.cloth('#6a4a8a'), 10 + s * 3.0, 0.2, z, 24)); if (!(s > 0 && z === -6.2)) block(10 + s * 3.0, z, 0.42); }
  api.runway = { x: 10, z0: -12.2, z1: -6.2, y: 0.2 }; point('show', 10, -4.9, 'Walk the runway', () => show_(), 1.3); point('job', 7.0, -4.4, 'Work as a runway stylist', () => app.startJob('acc'), 1.25);
  const cast = [['cat', 0, -1.9, 0, 'stand', PLACES.acc.keeper[1], 4, 0], ['llama', -2.0, -12.7, 0.6, 'stand', { neck: 'pearls' }, 4, 0], ['flamingo', 13.0, -11, -1.5, 'sit', { face: 'shades' }, 4, 0.4], ['monkey', 13.0, -8.6, -1.5, 'sit', { head: 'beret' }, 3, 0.4], ['mouse', 7.0, -11, 1.5, 'sit', { face: 'glasses' }, 3, 0.4], ['duck', 7.0, -8.6, 1.5, 'sit', { neck: 'bowtie' }, 3, 0.4], ['bunny', -7.4, 0.6, 2.2, 'stand', { head: 'flowers' }, 4, 0]].slice(0, phone ? 4 : 7);
  cast.forEach(([sp, x, z, yaw, pose, wear, st, y], i) => { const look = { ...freshLook(sp), ...(sp === 'cat' ? { fur: '#34313a', belly: '#4a464e', accent: '#242128', eyes: '#8a4f14' } : {}) }, p = new Pet(cleanPet({ species: sp, stage: st, wear, look }), 1, { plain: true }); p.fit = p.fitTo = Math.min(1, (y ? 0.85 : 1.0) / p.size); p.root.position.set(x, y, z); p.face(yaw); p.pose = pose; scene.add(p.root); B.cast.push(p); if (!y) block(x, z, 0.5); if (!i) api.keeper = p; });

  // --- show off on the runway: the crowd likes a full outfit, rare pieces and colours that go together
  function show_() {
    if (app.act || app.frozen) return; const left = (S.waves.runway || 0) - Date.now(); if (left > 0) { app.say(`The next show starts in ${Math.ceil(left / 1000)} s.`); return; }
    const W = pet().wear, ids = Object.values(W); if (!ids.length) { app.say('Put on something to wear first!'); sfx('no'); return; }
    const pts = ids.reduce((a, id) => a + { common: 5, uncommon: 9, rare: 15, epic: 22, legendary: 32 }[WEAR[id].rar], 0) + ids.length * 3, dy = ids.map(i => S.dye[i]).filter(Boolean), match = dy.length >= 2 && new Set(dy).size === 1 ? 15 : 0, coins = Math.min(140, Math.round(pts * 0.75 + match)), p = app.pet, pos = p.root.position.clone(), R = api.runway; let t = 0, flash = 0.4, over = false;
    app.setAct({
      key: 'runway', title: '', hint: '', value: null, game: true, focus: p.root.position,
      cam(c, l) { const k = innerWidth < innerHeight * 0.8 ? 1.35 : 1, q = p.root.position; c.set(R.x + Math.sin(t * 0.5) * 1.2, 1.3 + p.size * 0.35, q.z + (3.4 + p.size * 0.8) * k); l.set(R.x, 0.35 + p.size * 0.5, q.z); },
      start() { p.root.position.set(R.x, R.y, R.z0); p.face(0); document.body.classList.add('cine'); sfx('goal'); },
      update(dt) { t += dt; flash -= dt; if (flash < 0) { flash = 0.25 + Math.random() * 0.5; app.fx.burst('spark', new T.Vector3(R.x + (Math.random() < 0.5 ? -1 : 1) * 2.8, 1 + Math.random() * 0.6, p.root.position.z + (Math.random() - 0.5) * 3), 6, { vy: 0.3, size: 0.3 }); } if (p.root.position.z < R.z1) { p.speed = 2.2; p.root.position.z += dt * 1.6; } else { p.speed = 0; if (!over) { over = true; p.spin = 1; p.joy = 3; app.fx.burst('heart', p.headPos(), 16, { vy: 1 }); app.later(1.9, () => app.endAct(true)); } } },
      end(n) { document.body.classList.remove('cine'); p.root.position.copy(pos); p.face(0); p.speed = 0; if (!n) return; S.waves.runway = Date.now() + 120000; earn(coins, 'runway'); stat('runways'); app.say(`The crowd loves it! +${coins}${match ? ' (matching colors!)' : ''}`, 'coin'); save(); },
    });
  }
  let next = 0; restock();
  return Object.assign(api, {
    stock: () => stock, showItem() {},
    tick(dt, t) { drawTimer(); if (stock.join() !== standStock().join()) restock(); stands.forEach((s, i) => { s.top.rotation.y = t * 0.6 + i; s.top.position.y = 1.08 + Math.sin(t * 1.4 + i) * 0.04; }); next -= dt; if (todo.length && next < 0) { next = 0.02; const i = Math.max(0, todo.findIndex(q => q[0] === api.room)); for (let k = 0; k < 2 && todo.length; k++) todo.splice(Math.min(i, todo.length - 1), 1)[0][1](); } },
  });
}
