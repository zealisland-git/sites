// Signs in the town square: a name at the start of every path, and a board that shows which way everything is.
import T from './three.js';
import { box, cyl, ball, grp, canvasTex, merge } from './build.js';
import { M, sign } from './arch.js';
import { PLACES } from './data.js';
import { BRIDGE } from './land.js';

const NAME = { school: 'SCHOOL', market: 'SUPERMARKET', pizza: 'PIZZA SHOP', acc: 'ACCESSORIES', salon: 'SALON & SPA', cafe: 'CAFE', furn: 'FURNITURE', arena: 'ARENA', weapon: 'WEAPON STORE', trade: 'TRADING POST', hood: 'NEIGHBORHOOD' };
const WHAT = { school: 'School & Nursery', market: 'Supermarket', pizza: 'Pizza Shop', acc: 'Accessory Shop', salon: 'Salon & Spa', cafe: 'Cafe', furn: 'House & Furniture', arena: 'Arena', weapon: 'Weapon Store', trade: 'Trading Post', hood: 'Neighborhood' };
const DARK = '#2a1d14';

// where each path leaves the square, and which way it goes there
function mouths(spots, R) {
  return Object.keys(NAME).map(id => {
    const d = id === 'hood' ? { x: BRIDGE.a - 1, z: BRIDGE.z } : spots[id].door, b = id === 'hood' ? [BRIDGE.a * 0.5, 17] : id === 'trade' ? [d.x / 2, d.z / 2] : [d.x * 0.55, d.z * 0.45]; let p = [0, 0], q = p;
    for (let i = 1; i <= 80; i++) { const t = i / 80, u = 1 - t; q = p; p = [b[0] * 2 * u * t + d.x * t * t, b[1] * 2 * u * t + d.z * t * t]; if (Math.hypot(...p) > R) break; }
    const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return { id, x: p[0], z: p[1], dx: (p[0] - q[0]) / l, dz: (p[1] - q[1]) / l, to: [d.x, d.z], color: id === 'hood' ? PLACES.home.color : PLACES[id].color };
  });
}
// avoid: [x, z, radius] of things that will stand here later
export function townSigns({ to, colliders, spots, avoid = [] }) {
  const all = new T.Group(), list = mouths(spots, 13.2), put = [], free = (x, z) => [...colliders, ...avoid].every(([a, b, r]) => Math.hypot(x - a, z - b) > r + 0.75) && list.every(m => Math.abs((x - m.x) * m.dz - (z - m.z) * m.dx) > 1.5 || (x - m.x) * m.dx + (z - m.z) * m.dz < -3) && put.every(([a, b]) => Math.hypot(a - x, b - z) > 2.3);
  for (const m of list) {
    let at = null; for (const f of [0, 1, -1, 2, 3, 4]) { for (const s of [2.3, -2.3, 2.9, -2.9, 3.5, -3.5]) { const x = m.x - m.dz * s + m.dx * f, z = m.z + m.dx * s + m.dz * f; if (free(x, z)) { at = [x, z]; break; } } if (at) break; }
    if (!at) continue; const [x, z] = at, text = NAME[m.id], w = 0.75 + text.length * 0.185, g = grp(cyl(0.075, 0.09, 2.3, M.wood('#4a3424'), 0, 1.15, 0, 12), ball(0.12, M.brass(), 0, 2.36, 0), cyl(0.3, 0.36, 0.14, M.stone('#a89c88'), 0, 0.07, 0, 18), box(w + 0.34, 0.86, 0.12, m.color, 0, 1.86, 0, 0.03));
    const f = sign(text, w, { h: 0.5, bg: DARK }), b = sign('TOWN SQUARE', 2.4, { h: 0.5, bg: DARK }); f.position.set(0, 1.86, 0.08); b.position.set(0, 1.86, -0.08); b.rotation.y = Math.PI; b.scale.setScalar(Math.min(1, w / 2.4)); g.add(f, b);
    g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); all.add(g); put.push(at); colliders.push([x, z, 0.4]);
  }
  // the board in the square: every place, with an arrow that points the right way from here
  const [bx, bz] = [-7.6, -3.6], yaw = Math.atan2(1 - bx, 12 - bz), n = [Math.sin(yaw), Math.cos(yaw)], W = 2.7, H = 2.75;
  const face = s => canvasTex(540, 550, (c, w, h) => {
    const d = [-n[0] * s, -n[1] * s], r = [-d[1], d[0]]; c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5a38'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#3a2718'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '40px Marcellus, Georgia, serif'; c.fillText('Which way?', 34, 44);
    list.forEach((m, i) => {
      const y = 90 + i * 42, v = [m.to[0] - bx, m.to[1] - bz], a = Math.atan2(v[0] * r[0] + v[1] * r[1], v[0] * d[0] + v[1] * d[1]); c.save(); c.translate(54, y); c.fillStyle = m.color; c.beginPath(); c.arc(0, 0, 18.5, 0, 7); c.fill(); c.rotate(a); c.scale(0.86, 0.86); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 0); c.lineTo(4, 0); c.lineTo(4, 14); c.lineTo(-4, 14); c.lineTo(-4, 0); c.lineTo(-11, 0); c.fill(); c.restore();
      c.fillStyle = '#3a2718'; c.font = '31px Marcellus, Georgia, serif'; c.fillText(WHAT[m.id], 92, y + 1);
    });
  });
  const g = grp(...[-1, 1].map(s => grp(cyl(0.09, 0.11, 3.5, M.wood('#4a3424'), s * (W / 2 + 0.1), 1.75, 0, 12), ball(0.14, M.brass(), s * (W / 2 + 0.1), 3.56, 0), cyl(0.28, 0.34, 0.14, M.stone('#a89c88'), s * (W / 2 + 0.1), 0.07, 0, 18))), box(W + 0.1, H + 0.1, 0.1, M.plank('#6b4a30', 1), 0, 1.95, 0, 0.02), box(W + 0.7, 0.12, 0.5, M.wood('#5a3f2a'), 0, 3.42, 0, 0.02));
  g.position.set(bx, 0, bz); g.rotation.y = yaw; all.add(g); to.add(merge(all, { shadow: 1 }));
  for (const s of [1, -1]) { const t = face(s), m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.16 })); m.position.set(bx + n[0] * 0.07 * s, 1.95, bz + n[1] * 0.07 * s); m.rotation.y = yaw + (s < 0 ? Math.PI : 0); m.receiveShadow = true; to.add(m); }
  for (const k of [-1.2, 0, 1.2]) colliders.push([bx + n[1] * k, bz - n[0] * k, 0.5]);
}
