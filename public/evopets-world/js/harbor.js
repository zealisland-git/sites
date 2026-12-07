// The VIP Harbor at the north end of town: the ticket booth, the sign with what you need, the gate, the pier and the golden boat.
import T from './three.js';
import { app } from './app.js';
import { PLACES } from './data.js';
import { box, cyl, ball, cone, tor, star, ext, grp, at, rot, sc, ring, canvasTex, merge, glow } from './build.js';
import { M, sign, lantern, lampMat } from './arch.js';
import { surf } from './gfx.js';
import { worker } from './pet.js';
import { PIER } from './land.js';
import { VIP_PRICE } from './viprules.js';

const GOLD = () => surf('grain', '#e0b04a', { metalness: 0.9, roughness: 0.24, bump: 0.003 });
// words on a board, wrapped. Each line is [text, size, color, 'b' for bold or 't' for a title]
export function words(c, w, lines, x, y, gap = 1.32) {
  c.textAlign = 'left'; c.textBaseline = 'top';
  for (const [text, size, color, kind, indent = 0] of lines) {
    if (!text) { y += size; continue; } c.fillStyle = color; c.font = kind === 't' ? `${size}px Marcellus, Georgia, serif` : `${kind === 'b' ? 700 : 500} ${size}px Figtree, system-ui, sans-serif`;
    const put = t => { if (kind === 't') { c.textAlign = 'center'; c.fillText(t, w / 2, y); c.textAlign = 'left'; } else c.fillText(t, x + indent, y); y += size * gap; }; let row = '';
    for (const word of text.split(' ')) { const t = row ? row + ' ' + word : word; if (c.measureText(t).width > w - x * 2 - indent && row) { put(row); row = word; } else row = t; } if (row) put(row);
  }
  return y;
}
export const goldBoard = (w, h, W, H, lines) => {
  const t = canvasTex(w, h, (c, cw, ch) => { c.fillStyle = '#1d1526'; c.fillRect(0, 0, cw, ch); const g = c.createRadialGradient(cw / 2, ch * 0.3, 20, cw / 2, ch * 0.4, cw * 0.8); g.addColorStop(0, 'rgba(120,84,160,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#e0b04a'; c.lineWidth = 9; c.strokeRect(14, 14, cw - 28, ch - 28); c.lineWidth = 2; c.strokeRect(27, 27, cw - 54, ch - 54); words(c, cw, lines, 62, 54); });
  const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.32 })); m.position.z = 0.09; return m;
};
const price = n => n.toLocaleString('en-US');

export const goldLion = () => { const gold = GOLD(), mar = M.marble('#efe9df'); return grp(cyl(1.3, 1.5, 1.2, mar, 0, 0.6, 0, 8), cyl(1.4, 1.4, 0.14, gold, 0, 1.26, 0, 8), ball(0.8, gold, 0, 2.2, -0.2, 0.8, 0.9, 1.25), ball(0.72, gold, 0, 3.0, 0.65), tor(0.62, 0.26, M.brass(), 0, 3.0, 0.5), ball(0.3, gold, 0, 2.86, 1.25), ...[-1, 1].map(k => grp(ball(0.2, gold, k * 0.5, 3.6, 0.5), cyl(0.2, 0.24, 1.1, gold, k * 0.42, 1.8, 0.6, 12), ball(0.28, gold, k * 0.42, 1.4, 0.8)))); };
export const goldBoat = () => { const gold = GOLD(), dark = M.wood('#2b1f33'); return merge(grp(sc(ball(1, gold, 0, 0.1, 0), 3.3, 1.0, 1.4), box(5, 0.14, 2, M.plank('#8a6a48'), 0, 0.55, 0, 0.02), cyl(0.09, 0.12, 6.6, dark, 0.3, 3.6, 0, 10), ext('vsail', () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.7, 2.6, 0, 5.2); s.quadraticCurveTo(2.2, 2.6, 3.0, 0); s.closePath(); return s; }, 0.04, M.cloth('#f6eedc'), 1.85, 3.9, 0, 0), at(star(0.6, 0.06, gold), 1.2, 3.2, 0.1), box(0.9, 0.5, 0.02, M.cloth('#5a2f7a'), 0.75, 6.8, 0, 0), rot(cone(0.4, 1.6, gold, -3.5, 0.5, 0, 10), 0, 0, 0.9)), { shadow: 1 }); };

export function makeHarbor({ to, scene, colliders, hit, spots }) {
  const gold = GOLD(), mar = M.marble('#efe9df'), dark = M.wood('#2b1f33'), all = new T.Group(), Z = -115.6;
  // the gate
  for (const s of [-1, 1]) { all.add(box(1.5, 0.7, 1.5, mar, s * 4.5, 0.35, Z, 0.06), cyl(0.42, 0.5, 5.2, mar, s * 4.5, 3.2, Z, 20), tor(0.5, 0.09, gold, s * 4.5, 0.8, Z).rotateX(Math.PI / 2), tor(0.46, 0.09, gold, s * 4.5, 5.7, Z).rotateX(Math.PI / 2), box(1.3, 0.34, 1.3, gold, s * 4.5, 5.95, Z, 0.05), ball(0.42, lampMat, s * 4.5, 6.5, Z)); colliders.push([s * 4.5, Z, 0.95]); }
  all.add(box(10.4, 0.55, 0.8, mar, 0, 6.3, Z, 0.05), box(10.6, 0.16, 0.95, gold, 0, 6.66, Z, 0.03), box(10.6, 0.16, 0.95, gold, 0, 5.98, Z, 0.03), at(sign('VIP ISLAND', 6.2, { h: 1.15, bg: '#2a1838' }), 0, 7.5, Z + 0.1), at(rot(sign('TOWN', 4, { h: 0.9, bg: '#2a1838' }), 0, Math.PI, 0), 0, 7.4, Z - 0.1), at(star(0.75, 0.18, glow('#ffd86a', 1.6)), 0, 8.75, Z), ...[-1, 1].map(s => at(star(0.4, 0.14, glow('#ffd86a', 1.4)), s * 3.6, 7.35, Z)));
  // a red carpet, and the pier
  const L = PIER.z2 - PIER.z1, carpet = box(2.5, 0.03, L + 20, M.cloth('#8c1f35'), 0, 0.035, (PIER.z1 + PIER.z2) / 2 + 9.4, 0); carpet.castShadow = false; all.add(carpet, ...[-1.28, 1.28].map(x => { const b = box(0.1, 0.035, L + 20, gold, x, 0.036, (PIER.z1 + PIER.z2) / 2 + 9.4, 0); b.castShadow = false; return b; }));
  const n = 30; for (let i = 0; i < n; i++) all.add(box(PIER.w * 2 + 0.8, 0.14, L / n - 0.05, i % 2 ? M.plank('#8a6a48', 1) : M.plank('#7a5c3e', 1), 0, -0.06, PIER.z1 + (i + 0.5) / n * L, 0));
  for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) { const z = PIER.z1 + 0.5 + i / 8 * (L - 4); all.add(cyl(0.12, 0.14, 3, dark, s * (PIER.w + 0.2), -0.5, z, 10), ball(0.17, gold, s * (PIER.w + 0.2), 1.08, z)); if (i < 8) { const q = (L - 4) / 8; all.add(rot(cyl(0.035, 0.035, q, M.cloth('#8c1f35'), s * (PIER.w + 0.2), 0.8, z + q / 2, 6), Math.PI / 2)); } if (i % 3 === 0) { const l = ball(0.16, lampMat, s * (PIER.w + 0.2), 1.36, z); l.castShadow = false; all.add(l); } }

  // the ticket booth
  const [bx, bz] = PLACES.vip.at, yaw = Math.atan2(-bx, -90 - bz), booth = new T.Group(), V = M.cloth('#5a2f7a'), W2 = M.cloth('#f3ead6');
  booth.add(box(3.6, 1.1, 2.6, mar, 0, 0.55, 0, 0.05), box(3.8, 0.12, 2.8, gold, 0, 1.14, 0, 0.03), ...[[-1.65, 1.15], [1.65, 1.15], [-1.65, -1.15], [1.65, -1.15]].map(([x, z]) => cyl(0.1, 0.12, 2.9, gold, x, 2.0, z, 12)), box(3.4, 2.3, 0.14, M.wood('#4a2a5e'), 0, 2.2, -1.2, 0.02), box(0.14, 2.3, 2.2, M.wood('#4a2a5e'), -1.65, 2.2, -0.1, 0.02), box(0.14, 2.3, 2.2, M.wood('#4a2a5e'), 1.65, 2.2, -0.1, 0.02));
  for (let k = 0; k < 10; k++) booth.add(rot(box(0.46, 0.05, 1.5, k % 2 ? V : W2, (k - 4.5) * 0.46, 3.35, 1.0, 0.005), 0.5)); booth.add(cone(2.9, 1.5, V, 0, 4.1, -0.1, 4).rotateY(Math.PI / 4), ball(0.2, gold, 0, 4.95, -0.1), at(star(0.36, 0.12, glow('#ffd86a', 1.6)), 0, 5.4, -0.1), at(sign('VIP TICKETS', 3.1, { h: 0.6, bg: '#2a1838' }), 0, 3.0, 1.75), lantern(-1.65, 2.5, 1.35, 1.1), lantern(1.65, 2.5, 1.35, 1.1), box(0.9, 0.5, 0.06, '#f3e3b4', -0.9, 1.46, 1.1, 0.01), box(0.5, 0.3, 0.3, gold, 1.1, 1.36, 0.9, 0.03));
  const g = merge(booth, { straight: 1, shadow: 1 }); const seller = worker('flamingo', 7, { head: 'tophat', neck: 'bowtie' }); seller.root.position.set(0, 0.5, 0.35); seller.fit = seller.fitTo = 1.9 / seller.size; seller.pose = 'stand'; g.position.set(bx, 0, bz); g.rotation.y = yaw; g.userData.place = 'vip'; to.add(g); hit.push(g); for (const k of [-1, 0, 1]) colliders.push([bx + Math.cos(yaw) * k, bz - Math.sin(yaw) * k, 1.5, k ? 0 : 1]);
  spots.vip = { x: bx, z: bz, yaw, door: new T.Vector3(bx + Math.sin(yaw) * 3.4, 0, bz + Math.cos(yaw) * 3.4) };

  // the sign beside it: what you need to come in
  { const [x, z] = [bx + 5.8, bz + 3.6], y = Math.atan2(2 - x, -88 - z), S = grp(box(4.5, 3.95, 0.14, gold, 0, 2.75, 0, 0.05), ...[-1.9, 1.9].map(k => grp(cyl(0.12, 0.14, 4.6, dark, k, 2.3, -0.12, 12), ball(0.2, gold, k, 4.75, -0.12), cyl(0.36, 0.42, 0.16, mar, k, 0.08, -0.12, 18))));
    const m = goldBoard(1024, 892, 4.3, 3.75, [['What you need', 70, '#f6d88a', 't'], ['', 16], ['To come to VIP Island you need one of these two things:', 38, '#f3ead6'], ['', 14], [`1.  A ticket for one day: ${price(VIP_PRICE)} coins. All your pets can come.`, 42, '#ffffff', 'b'], ['', 10], ['2.  An Evo pet with a legendary skin. Only those pets can come. The others stay in your house.', 42, '#ffffff', 'b'], ['', 18], ['Come in without one, and your leading pet goes down one level!', 40, '#ff9f8a', 'b'], ['', 10], ['Break a rule on the island: banned for one week, and down one level.', 40, '#ff9f8a', 'b']]), s = merge(S, { shadow: 1 }); m.position.y = 2.75; s.add(m); s.position.set(x, 0, z); s.rotation.y = y; s.userData.place = 'vip'; to.add(s); hit.push(s); for (const k of [-1.7, -0.6, 0.6, 1.7]) colliders.push([x + Math.cos(y) * k, z - Math.sin(y) * k, 0.45]); }
  // a golden lion on the other side, to match
  { const [x, z] = [-8.4, -110.5], s = goldLion(); s.position.set(x, 0, z); s.rotation.y = 0.5; s.scale.setScalar(1.1); all.add(s); colliders.push([x, z, 1.8]); }

  // the golden boat at the end of the pier
  const boat = goldBoat(); boat.position.set(0, -0.9, PIER.z1 - 2.6); boat.userData.place = 'vipboat'; to.add(boat); hit.push(boat); spots.vipboat = { x: 0, z: PIER.z1 - 2, yaw: 0, door: new T.Vector3(0, 0, PIER.z1 + 1.2) };

  // VIP Island itself, far out at sea
  { const X = 0, Y = -1, ZZ = -232, w = M.plaster('#f2e9d8'), far = grp(cyl(34, 38, 3, surf('grain', '#d9bf8c'), 0, 0.6, 0, 48), cyl(30, 31, 1.2, surf('grain', '#5f7a3c'), 0, 2.4, 0, 48), box(22, 9, 14, w, 0, 7, 0, 0.2), box(12, 15, 12, w, 0, 10, 0, 0.2), sc(ball(6.4, gold, 0, 18, 0), 1, 0.95, 1), cyl(0.3, 0.4, 4, gold, 0, 26, 0, 8), ball(0.9, glow('#ffe08a', 1.5), 0, 28.4, 0), ...[-1, 1].map(s => grp(cyl(2.6, 2.8, 13, w, s * 12, 9, 2, 20), sc(ball(3.1, gold, s * 12, 16, 2), 1, 1.1, 1), cyl(0.2, 0.2, 2, gold, s * 12, 20, 2, 8))), ...ring(16, a => grp(cyl(0.3, 0.5, 7, '#7a5a3c', Math.cos(a) * 25, 6, Math.sin(a) * 25, 6), ...ring(5, b => rot(cone(0.8, 5, '#4f7a3c', Math.cos(a) * 25 + Math.cos(b) * 1.7, 9.4, Math.sin(a) * 25 + Math.sin(b) * 1.7, 4), Math.sin(b) * 1.9, 0, -Math.cos(b) * 1.9)))), ...ring(14, a => ball(0.5, glow('#ffd890', 1.8), Math.cos(a) * 15, 4, Math.sin(a) * 15))); const m = merge(far, { shadow: 1 }); m.traverse(o => { o.castShadow = false; }); m.position.set(X, Y, ZZ); scene.add(m); }
  to.add(merge(all, { straight: 1, shadow: 1 })); let t = 0, held = false;
  return { update(dt, p) { t += dt; boat.position.y = -0.9 + Math.sin(t * 0.9) * 0.1; boat.rotation.x = Math.sin(t * 0.7) * 0.03; if (!held) { held = true; g.add(seller.root); } if (Math.hypot(p.x - bx, p.z - bz) < 40) seller.update(dt); } };
}
