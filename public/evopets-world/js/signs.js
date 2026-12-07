// Signs in the town square: one at the start of every street, and a board that shows which way everything is.
import T from './three.js';
import { box, cyl, ball, grp, canvasTex, merge } from './build.js';
import { M, sign } from './arch.js';
import { PLACES } from './data.js';
import { BRIDGE } from './land.js';

// [degrees clockwise from north, half the width of the street, name, what is there, color]
const STREETS = [[0, 3.2, 'VIP Harbor', 'Tickets and the golden boat', '#c9973f'], [45, 1.9, 'Food Street', 'Supermarket · Pizza · Cafe', '#5c9c4c'], [90, 3.2, 'Neighborhood', 'Your home, over the bridge', '#4f86c6'], [135, 1.9, 'School Street', 'School & Nursery · Furniture', '#d98a2b'], [180, 3.2, 'South Beach', 'Playground and the beach', '#2f9690'], [225, 1.9, 'Style Street', 'Accessories · Salon & Spa', '#8a63b8'], [270, 3.2, 'West Lookout', 'Trading Post · Pond', '#c98a3a'], [315, 1.9, 'Battle Corner', 'Arena · Weapon Store', '#b8402f']];
const WHAT = { market: 'Supermarket', pizza: 'Pizza Shop', cafe: 'Cafe', furn: 'House & Furniture', school: 'School & Nursery', acc: 'Accessory Shop', salon: 'Salon & Spa', weapon: 'Weapon Store', arena: 'Arena', trade: 'Trading Post', vip: 'VIP Harbor', hood: 'Neighborhood' };

const plane = (w, h, t) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.75, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2 })); m.receiveShadow = true; return m; };
export function townSigns({ to, colliders, spots, polar, PLAZA }) {
  const all = new T.Group();
  for (const [a, hw, name, what, color] of STREETS) {
    const [x, z] = polar(a, PLAZA + 2.2, hw + 2.5), yaw = Math.atan2(-x, -z), W = 3.3, H = 1.3;
    const g = grp(...[-1, 1].map(s => grp(cyl(0.08, 0.1, 2.7, M.wood('#4a3424'), s * (W / 2 - 0.1), 1.35, -0.1, 12), ball(0.12, M.brass(), s * (W / 2 - 0.1), 2.76, -0.1), cyl(0.26, 0.32, 0.14, M.stone('#a89c88'), s * (W / 2 - 0.1), 0.07, -0.1, 18))), box(W + 0.14, H + 0.14, 0.1, color, 0, 1.85, 0, 0.03));
    const b = sign('TOWN SQUARE', 2.6, { h: 0.56, bg: '#2a1d14' }); b.position.set(0, 1.85, -0.16); b.rotation.y = Math.PI; g.add(b); g.position.set(x, 0, z); g.rotation.y = yaw; all.add(g);
    const f = plane(W, H, canvasTex(660, 260, (c, w, h) => { c.fillStyle = '#2a1d14'; c.fillRect(0, 0, w, h); c.strokeStyle = color; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f6dfae'; c.font = '86px Marcellus, Georgia, serif'; c.fillText(name, w / 2, 104); c.fillStyle = '#e9dcc4'; c.font = '600 40px Figtree, system-ui, sans-serif'; c.fillText(what, w / 2, 192); }));
    f.position.set(x + Math.sin(yaw) * 0.07, 1.85, z + Math.cos(yaw) * 0.07); f.rotation.y = yaw; to.add(f); for (const k of [-1.2, 0, 1.2]) colliders.push([x + Math.cos(yaw) * k, z - Math.sin(yaw) * k, 0.45]);
  }
  // the board in the square: every place, with an arrow that points the right way from here
  const list = Object.keys(WHAT).map(id => ({ id, to: id === 'hood' ? [BRIDGE.a, BRIDGE.z] : id === 'vip' ? [0, -108] : [spots[id].door.x, spots[id].door.z], color: id === 'hood' ? PLACES.home.color : PLACES[id].color }));
  const [bx, bz] = polar(298, 12.4), yaw = Math.atan2(1 - bx, 12 - bz), n = [Math.sin(yaw), Math.cos(yaw)], W = 2.7, H = 2.96;
  const face = s => canvasTex(540, 592, (c, w, h) => {
    const d = [-n[0] * s, -n[1] * s], r = [-d[1], d[0]]; c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5a38'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#3a2718'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '40px Marcellus, Georgia, serif'; c.fillText('Which way?', 34, 44);
    list.forEach((m, i) => {
      const y = 90 + i * 42, v = [m.to[0] - bx, m.to[1] - bz], a = Math.atan2(v[0] * r[0] + v[1] * r[1], v[0] * d[0] + v[1] * d[1]); c.save(); c.translate(54, y); c.fillStyle = m.color; c.beginPath(); c.arc(0, 0, 18.5, 0, 7); c.fill(); c.rotate(a); c.scale(0.86, 0.86); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 0); c.lineTo(4, 0); c.lineTo(4, 14); c.lineTo(-4, 14); c.lineTo(-4, 0); c.lineTo(-11, 0); c.fill(); c.restore();
      c.fillStyle = '#3a2718'; c.font = '31px Marcellus, Georgia, serif'; c.fillText(WHAT[m.id], 92, y + 1);
    });
  });
  const g = grp(...[-1, 1].map(s => grp(cyl(0.09, 0.11, 3.7, M.wood('#4a3424'), s * (W / 2 + 0.1), 1.85, 0, 12), ball(0.14, M.brass(), s * (W / 2 + 0.1), 3.76, 0), cyl(0.28, 0.34, 0.14, M.stone('#a89c88'), s * (W / 2 + 0.1), 0.07, 0, 18))), box(W + 0.1, H + 0.1, 0.1, M.plank('#6b4a30', 1), 0, 2.05, 0, 0.02), box(W + 0.7, 0.12, 0.5, M.wood('#5a3f2a'), 0, 3.62, 0, 0.02));
  g.position.set(bx, 0, bz); g.rotation.y = yaw; all.add(g); to.add(merge(all, { shadow: 1 }));
  for (const s of [1, -1]) { const m = plane(W, H, face(s)); m.position.set(bx + n[0] * 0.07 * s, 2.05, bz + n[1] * 0.07 * s); m.rotation.y = yaw + (s < 0 ? Math.PI : 0); to.add(m); }
  for (const k of [-1.2, 0, 1.2]) colliders.push([bx + n[1] * k, bz - n[0] * k, 0.5]);
}
