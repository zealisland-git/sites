// House & Furniture: a walk-in store with a homes gallery, a furniture hall and a paint shop.
import T from './three.js';
import { app } from './app.js';
import { S } from './state.js';
import { inShop, PLACES, HOMES, HOME_ORDER, FURN, FSLOTS, WALLS, PAPERS, FLOORS, TRIMS } from './data.js';
import { ball, cyl, box, tor, star, disc, grp, at, rot, sc, ring, mat, glow, dispose, clamp, merge } from './build.js';
import { mute, phone } from './gfx.js';
import { M, pane, sign, lantern, pot, lampMat } from './arch.js';
import { FL, makeBuilding } from './building.js';
import { FLOOR, dressRoom, paperTex, paintOutside } from './deco.js';
import { FURN_MODEL, HOME_MODEL } from './models.js';
import { worker } from './pet.js';

const Z0 = -12, ZM = -2, Z1 = 8, X = 16, C1 = '#c9b394';
const ROOM = { homes: { r: [-X, ZM, -5, Z1], floor: ['stone', '#a39a8a'], lamp: [-10.5, 3.2, 3, '#ffd9a8', 14] }, paint: { r: [5, ZM, X, Z1], floor: ['tile', '#d8cfc4'], lamp: [10.5, 3.2, 3.4, '#fff0dc', 15] }, goods: { r: [-X, Z0, X, ZM], floor: ['plank', '#8a6746'], lamp: [0, 3.4, -6.5, '#ffd0a0', 17], follow: 1 }, hall: { r: [-5, ZM, 5, Z1], floor: ['plank', '#7a583a'], lamp: [0, 3.2, 3, '#ffc78e', 13] } };
const WALLSET = [['x', Z0, -X, X, 4.0, '#8c6b4b'], ['z', -X, Z0, Z1, 3.2, '#b09878'], ['z', X, Z0, Z1, 3.2, '#b8a0a0'], ['x', ZM, -X, X, 2.8, C1, [[0, 'hall', 'goods']]], ['z', -5, ZM, Z1, 2.8, C1, [[3.2, 'hall', 'homes']]], ['z', 5, ZM, Z1, 2.8, '#c9a0a4', [[3.2, 'hall', 'paint']]], ['x', Z1 + 0.15, -X, -1.5, 0.55, '#8c6b4b'], ['x', Z1 + 0.15, 1.5, X, 0.55, '#8c6b4b']].map(([axis, at0, from, to, h, c, doors]) => ({ axis, at: at0, from, to, h, c, doors }));
const fitTo = (o, w, h) => { const b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), f = Math.min(w / Math.max(s.x, s.z), h / s.y); o.scale.multiplyScalar(f); const c = new T.Box3().setFromObject(o), m = c.getCenter(new T.Vector3()); o.position.x -= m.x; o.position.z -= m.z; o.position.y -= c.min.y; return grp(o); };

export function makeStore() {
  const B = makeBuilding({ key: 'furn', hall: 'hall', rooms: ROOM, walls: WALLSET, bounds: [-X, Z0, X, Z1], stand: new T.Vector3(0, 0, 6.2), trim: '#3f2d20', k: 1.4, f: 1.16, h: 1.2 }), { api, scene, add, show, hang, block, walls, point, pick, trim } = B, K = B.k, FF = B.f;
  const open = (tab, sub) => app.openShop && app.openShop(tab, sub);
  add(box(2.8, 0.012, 9, FL.rug('#8c5a2f'), 0, 0.007, 3.2, 0), ...[-1, 1].map(s => grp(cyl(0.12, 0.15, 0.8, trim, s * 1.6, 0.4, Z1 + 0.15, 12), ball(0.13, lampMat, s * 1.6, 0.92, Z1 + 0.15)))); walls.push([-1.5, Z1 + 0.35, 1.5, Z1 + 0.8]);
  point('exit', 0, 7.2, 'Back to town', () => app.goTo('town'), 1.6);
  // --- front hall
  pick(grp(box(2.4, 1.0, 0.9, M.plank('#6b4a30', 1), -2.9, 0.5, 0.4, 0.03), box(2.6, 0.08, 1.1, M.marble('#d8cfc0'), -2.9, 1.04, 0.4, 0.03), ball(0.12, M.brass(), -2.2, 1.16, 0.5, 1, 0.7, 1), box(0.5, 0.06, 0.36, '#f0e6d0', -3.3, 1.11, 0.5, 0.01)), 'desk'); block(-2.9, 0.4, 1.15); point('desk', -1.9, 1.7, 'Ask at the front desk', () => open(), 1.4);
  add(at(sc(FURN_MODEL.lemon(), 0.85), 4.1, 0, -1.1), at(FURN_MODEL.daisy(), 4.2, 0, 7.2), pot(-4.4, 7.2, 1.3)); block(4.1, -1.1, 0.5); block(4.2, 7.2, 0.4); block(-4.4, 7.2, 0.45); hang(at(rot(FURN_MODEL.picture(), 0, 0, 0), 3.2, 2.0, ZM + 0.2)); hang(at(FURN_MODEL.starwin(), -3.2, 1.9, ZM + 0.2));

  // --- homes gallery: a model of every home on its own plinth
  // walked in a circle they go from the smallest to the biggest: the left wall, the back, the middle, the front
  const spots = [], plan = [[-15.0, 7.0, 1], [-15.0, 5.0, 1], [-15.0, 3.0, 1], [-15.0, 1.0, 1], [-15.0, -1.0, 1], [-12.8, -1.0, 0], [-10.8, -1.0, 0], [-8.8, -1.0, 0], [-6.7, -1.0, 0], [-12.1, 2.1, 0], [-10.1, 2.1, 0], [-8.1, 3.1, 0], [-10.1, 4.1, 2], [-12.1, 4.1, 2], [-12.8, 7.0, 2], [-10.8, 7.0, 2], [-8.8, 7.0, 2], [-6.7, 7.0, 2]]; HOME_ORDER.forEach((i, n) => { spots[i] = plan[n]; }); const here = star(0.2, 0.06, glow('#ffd27a', 1.6), 0, 0, 0);
  const homeSpot = HOMES.map((h, i) => { const [x, z, side] = spots[i], g = at(fitTo(merge(HOME_MODEL[h.id](), { shadow: 1 }), 1.5, 1.4), x, 0.56, z); g.rotation.y = side === 1 ? Math.PI / 2 - 0.3 : side === 2 ? 0.35 : 0.25; const p = grp(cyl(0.8, 0.88, 0.5, M.wood('#4a3424'), x, 0.25, z, 40), cyl(0.83, 0.83, 0.07, M.marble('#d8cfc0'), x, 0.53, z, 40)), b = pick(grp(), 'home:' + i); b.parent.remove(b); b.add(p, g); show('homes', b); block(x, z, 0.82); const [ux, uz] = side === 1 ? [1, 0] : side === 2 ? (z < 5 ? [0, 1] : [0, -1]) : z > 0 ? [0, -1] : [0, 1]; point('home:' + i, x + ux * 1.35, z + uz * 1.35, () => `Look at the ${h.name.toLowerCase()}`, () => open('home', i), 0.8); return [x, z]; });
  B.keep(here); show('homes', here);

  // --- furniture hall: a bay for each kind of thing
  const slots = Object.keys(FSLOTS);
  slots.forEach((k, n) => {
    const cx = -14 + n * 4, items = Object.keys(FURN).filter(f => FURN[f].slot === k && inShop(FURN[f])), wall = k === 'wall';
    hang(at(sign(FSLOTS[k].toUpperCase(), 2.2, { h: 0.5, bg: '#2a1d14' }), cx, 3.2, Z0 + 0.22));
    if (n) add(box(0.14, 1.1, 2.6, M.plank('#6b4a30', 1), cx - 2, 0.55, -10.6, 0.02)); if (n) walls.push([cx - 2.07, -11.9, cx - 1.93, -9.3]);
    items.forEach((id, i) => {
      const last = i === items.length - 1, back = !wall && last; let g, x, z;
      if (wall) { const wk = items.length > 3 ? 0.92 : 1.15; x = cx + (i - (items.length - 1) / 2) * wk; z = Z0 + 0.2; g = at(fitTo(FURN_MODEL[id](), wk * 0.92, 1.0), x, 1.5, Z0 + 0.3); } else { x = back ? cx : cx + (items.length > 3 ? (i - 1) * 1.28 : (i - 0.5) * 1.7); z = back ? -10.6 : -8.1; const big = back ? 2.0 : items.length > 3 ? 1.05 : 1.35; g = at(fitTo(FURN_MODEL[id](), big, back ? 2.3 : 1.35), x, k === 'rug' ? 0.12 : 0.1, z); show('goods', cyl(big * 0.56, big * 0.6, 0.1, M.plank('#9a7852'), x, 0.05, z, 36)); block(x, z, big * 0.5); if (k === 'bed' || k === 'tub') g.rotation.y = 0.15; }
      const b = pick(grp(g), 'item:' + id); b.parent.remove(b); show('goods', b); point('item:' + id, x, wall ? -10.4 : -6.6, () => `Look at the ${FURN[id].name.toLowerCase()}`, () => open(k, id), wall ? 0.7 : 0.6);
    });
    point('bay:' + k, cx, -5.4, `Look at ${FSLOTS[k].toLowerCase()}`, () => open(k), 1.3);
  });
  add(...[-12, -4, 4, 12].map(x => grp(cyl(0.012, 0.012, 1.2, '#1b1917', x, 3.9, -5, 6), ball(0.13, lampMat, x, 3.25, -5))), box(31, 0.012, 1.7, FL.rug('#6a4a34'), 0, 0.006, -4.2, 0));

  // --- paint shop
  const cans = WALLS.slice(1), can = new T.InstancedMesh(new T.CylinderGeometry(0.2, 0.2, 0.36, 22), M.iron(), cans.length), lid = new T.InstancedMesh(new T.CylinderGeometry(0.185, 0.185, 0.05, 22), new T.MeshStandardMaterial({ roughness: 0.3 }), cans.length), m4 = new T.Matrix4(), col = new T.Color();
  cans.forEach((w, i) => { const r = Math.floor(i / 7), c = i % 7, x = 15.35 - (r % 2) * 0.02, y = 0.62 + r * 0.72, z = -0.6 + c * 0.82; m4.setPosition(x, y, z); can.setMatrixAt(i, m4); m4.setPosition(x - 0.0, y + 0.19, z); lid.setMatrixAt(i, m4); lid.setColorAt(i, col.set(mute(w.color, 0.85, 0.95))); });
  const label = new T.InstancedMesh(new T.BoxGeometry(0.02, 0.2, 0.3), new T.MeshStandardMaterial({ roughness: 0.7 }), cans.length); cans.forEach((w, i) => { const r = Math.floor(i / 7), c = i % 7; m4.setPosition(15.14, 0.62 + r * 0.72, -0.6 + c * 0.82); label.setMatrixAt(i, m4); label.setColorAt(i, col.set(mute(w.color, 0.85, 0.95))); });
  const shelf = pick(grp(...[0, 1, 2, 3].map(r => box(0.6, 0.06, 6.2, M.wood('#6b4a30'), 15.4, 0.4 + r * 0.72, 1.86, 0.01)), ...[-1.2, 4.95].map(z => box(0.6, 3.1, 0.08, M.wood('#4a3424'), 15.4, 1.55, z, 0.01)), can, lid, label), 'paint'); hang(shelf); walls.push([15.0, -1.4, 16, 5.1]); point('paint', 14.0, 1.9, 'Choose a paint color', () => open('paint', 'paint'), 1.7);
  const rolls = PAPERS.slice(1), rg = grp(...rolls.map((p, i) => { const x = 5.75 + (i % 6) * 0.36, r = Math.floor(i / 6), g = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.78, 18), new T.MeshStandardMaterial({ map: paperTex(p.id, ['#f0dcb8', '#bcd6b2', '#b5d9e8', '#f3c2c6', '#d3c5ec', '#f4ead6'][i % 6]), roughness: 0.9 })); g.position.set(x, 0.62 + r * 0.95, ZM + 0.5); g.castShadow = true; return g; }), ...[0, 1, 2].map(r => box(2.3, 0.05, 0.42, M.wood('#6b4a30'), 6.65, 0.2 + r * 0.95, ZM + 0.5, 0.01)), ...[5.5, 7.8].map(x => box(0.07, 3.0, 0.42, M.wood('#4a3424'), x, 1.5, ZM + 0.5, 0.01))); hang(pick(rg, 'paper')); walls.push([5.4, ZM, 7.9, ZM + 0.8]); point('paper', 6.8, 0.1, 'Choose a wallpaper', () => open('paint', 'paper'), 1.25);
  // a sample room that shows what you picked
  const SX = 10.6, SZ = ZM + 0.3, root = at(grp(), SX, 0, SZ), wm = B.wm('#d3c3a6'), fl = box(4.0, 0.1, 2.6, FLOOR.plank('#8a6746'), 0, 0.05, 1.3, 0), bk = box(4.0, 2.6, 0.12, wm, 0, 1.3, 0, 0), lf = box(0.12, 2.6, 2.6, wm, -2, 1.3, 1.3, 0), t1 = M.wood('#4a3424'), trims = [box(4.0, 0.18, 0.08, t1, 0, 0.19, 0.1, 0.01), box(0.08, 0.18, 2.6, t1, -1.9, 0.19, 1.3, 0.01), box(4.1, 0.14, 0.2, t1, 0, 2.62, 0, 0.02), box(0.2, 0.14, 2.6, t1, -2, 2.62, 1.3, 0.02), box(0.14, 2.7, 0.2, t1, 2.0, 1.35, 0.02, 0.02)]; for (const o of [fl, bk, lf]) o.castShadow = false;
  root.add(fl, bk, lf, ...trims, at(sc(FURN_MODEL.cushion(), 0.55), -0.9, 0.1, 1.5), at(sc(FURN_MODEL.lantern(), 0.8), 1.4, 0.1, 0.6)); add(root); walls.push([SX - 2.1, ZM, SX + 2.1, SZ + 0.25], [SX - 2.1, ZM, SX - 1.85, SZ + 2.6]); block(SX - 0.9, SZ + 1.5, 0.55); block(SX + 1.4, SZ + 0.6, 0.35);
  const dr = { root, wm, fl, floor0: fl.material, trims, trim0: t1, walls: [[4.0, 2.6, 0, 1.3, 0.075, 0], [2.6, 2.6, -1.93, 1.3, 1.3, Math.PI / 2]] };
  add(at(sign('YOUR ROOM', 2.0, { h: 0.42, bg: '#1d1714' }), SX, 2.98, SZ + 0.1)); point('sample', SX + 0.5, SZ + 2.2, 'Design your room', () => open('paint', 'paint'), 1.2);
  // floor samples, trim samples, and a model of the home for outside colours
  pick(grp(...FLOORS.slice(1).map((f, i) => at(rot(box(0.62, 0.06, 0.62, FLOOR[f.kind](f.color), 0, 0, 0, 0.01), 0.5), 5.75 + (i % 4) * 0.68, 0.52 + Math.floor(i / 4) * 0.42, 6.9 - Math.floor(i / 4) * 0.3)), box(3.0, 0.5, 1.2, M.plank('#6b4a30', 1), 6.8, 0.2, 6.9, 0.02)), 'floor'); walls.push([5.2, 6.1, 8.4, 7.6]); point('floor', 6.8, 5.3, 'Choose a floor', () => open('paint', 'floor'), 1.2);
  hang(pick(grp(...TRIMS.slice(1).map((t, i) => box(0.1, 2.2, 0.12, M.wood(t.color), 13.4 + i * 0.26, 1.3, ZM + 0.25, 0.01)), box(2.5, 0.1, 0.2, M.wood('#4a3424'), 14.3, 2.45, ZM + 0.25, 0.01)), 'trim')); point('trim', 13.6, -0.4, 'Choose the trim', () => open('paint', 'trim'), 1.1);
  const HX = 12.6, HZ = 6.1, turn = at(grp(), HX * K, 0.5 * FF, HZ * K); turn.scale.setScalar(FF); add(cyl(1.25, 1.35, 0.4, M.wood('#4a3424'), HX, 0.2, HZ, 44), cyl(1.28, 1.28, 0.08, M.marble('#d8cfc0'), HX, 0.44, HZ, 44)); scene.add(turn); block(HX, HZ, 1.3); const tp = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 1.8, 12), new T.MeshBasicMaterial({ visible: false })); tp.position.set(HX, 1.2, HZ); pick(tp, 'out'); point('out', HX - 0.4, 4.2, 'Paint the outside', () => open('paint', 'out'), 1.3);
  // the practice wall for the painter job
  add(box(0.14, 2.2, 3.0, M.plaster('#d8ccb8'), 15.6, 1.1, 6.4, 0.01), ...[-1, 1].map(s => rot(box(0.08, 2.0, 0.08, M.wood('#7d5a3c'), 14.9 + s * 0.3, 0.95, 7.1, 0.01), 0, 0, s * 0.26)), ...[0.4, 0.8, 1.2, 1.6].map(y => box(0.5 - y * 0.1, 0.05, 0.1, M.wood('#7d5a3c'), 14.9, y, 7.1, 0.01))); block(14.9, 7.1, 0.45); point('job', 14.3, 5.9, 'Work as a house painter', () => app.startJob && app.startJob('furn'), 1.15);

  const cast = [[PLACES.furn.keeper[0], -2.9, -0.6, 0.2, 'stand', PLACES.furn.keeper[1], 7, 0.35, 'greater'], ['llama', 13.2, -0.9 + 1.4, -1.9, 'stand', { head: 'beret' }, 7, 0, 'vicuna'], ['beaver', -6.1, 1.3, 0.6, 'stand', { neck: 'tie' }, 7, 0, 'goldbeaver'], ['mouse', 3.4, -7.0, 2.6, 'sit', {}, 3, 0], ['hedgehog', -9.0, -6.9, 0.4, 'sit', { neck: 'ribbon' }, 3, 0]].slice(0, phone ? 3 : 5);
  for (const [sp, x, z, yaw, pose, wear, st, y, br] of cast) { const p = worker(sp, st, wear, br); p.fit = p.fitTo = Math.min(1, 1.1 / p.size); p.root.position.set(x, y, z); p.face(yaw); p.pose = pose; scene.add(p.root); B.cast.push(p); if (!y) block(x, z, 0.5); }

  let model = null, mk = '', dk = '';
  function preview(deco, home = S.home) {
    const k = JSON.stringify([deco.paint, deco.paper, deco.floor, deco.trim]); if (k !== dk) { dk = k; dressRoom(dr, deco, '#d3c3a6'); for (const m of dr.papers) m.position.z = Math.max(m.position.z, 0.075); }
    const k2 = home + '|' + deco.out; if (k2 !== mk) { mk = k2; if (model) { turn.remove(model); dispose(model); } model = fitTo(paintOutside(HOME_MODEL[HOMES[home].id](), deco.out, HOMES[home].id), 2.1, 1.9); turn.add(model); }
  }
  // while you choose colours, the view goes to the sample room (or to the little house)
  const cam0 = api.cam, F1 = B.v(SX, 0, SZ + 1.4), F2 = B.v(HX, 0, HZ);
  api.cam = (pos, look, asp) => { const on = app.menu === 'shop' && api.room === 'paint' && !app.act; api.focus = on ? (app.paintKind === 'out' ? F2 : F1) : null; if (!on) return cam0(pos, look, asp); const k = asp < 0.8 ? 1.35 : 1; if (app.paintKind === 'out') { pos.set(HX * K - 0.6, 2.5, HZ * K + 5.0 * k); look.set(HX * K, 1.25, HZ * K); } else { pos.set(SX * K + 1.2, 2.9, SZ * K + 9.4 * k); look.set(SX * K, 1.3, SZ * K + 0.8); } return true; };
  return Object.assign(api, {
    preview, showItem() {},
    tick(dt, t) { if (api.room === 'paint' || api.room === 'hall') { if (!model) preview(S.deco); turn.rotation.y += dt * 0.35; } const [x, z] = homeSpot[S.home]; here.position.set(x * K, 2.35 * FF + Math.sin(t * 2) * 0.06, z * K); here.rotation.y = t; },
  });
}
