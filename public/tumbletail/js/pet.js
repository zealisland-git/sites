// The pet itself: built from soft shapes, so colour, pattern, clothes and growth all show.
import T from './three.js';
import { SPECIES, FURS, EYES, PATTERNS, STYLES, WEAR } from './data.js';
import { ball, cyl, cone, tor, cap, box, tube, star, heart, crescent, grp, at, rot, sc, ring, mat, glow, damp, dispose } from './build.js';

const SIZE = [0.74, 0.88, 1.0, 1.1, 1.18];
const HEAD = [1.2, 1.12, 1.06, 1.03, 1.02];
const soft = (color, o) => new T.MeshStandardMaterial({ color, roughness: 0.95, ...o });

export const freshLook = species => { const s = SPECIES[species]; return { fur: s.fur, belly: s.belly, accent: s.accent, eyes: s.eyes, pattern: 'none', style: 'none' }; };
const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);

// Make any pet description safe to draw (also used for other players' pets).
export function cleanPet(d) {
  const species = SPECIES[d && d.species] ? d.species : 'dog';
  const base = freshLook(species), l = (d && d.look) || {}, w = (d && d.wear) || {}, wear = {};
  for (const s of ['head', 'face', 'neck', 'body', 'back']) if (Object.hasOwn(WEAR, w[s]) && WEAR[w[s]].slot === s) wear[s] = w[s];
  return {
    species, wear,
    stage: Math.max(1, Math.min(5, Math.round(+d.stage || 1))),
    path: ['sun', 'moon', 'blossom'].includes(d.path) ? d.path : null,
    look: {
      fur: hex(l.fur, base.fur), belly: hex(l.belly, base.belly), accent: hex(l.accent, base.accent), eyes: hex(l.eyes, base.eyes),
      pattern: Object.hasOwn(PATTERNS, l.pattern) ? l.pattern : 'none', style: Object.hasOwn(STYLES, l.style) ? l.style : 'none',
    },
  };
}

// ---- things to wear, built around the pet's own measurements ----------------
const RED = '#d8423f', INK = '#33283a', GOLD = '#f2b632';
export const WEAR_MODEL = {
  party: () => grp(cone(0.2, 0.46, '#4aa7c9', 0, 0.2, 0), ...ring(6, (a, i) => ball(0.032, i % 2 ? '#f7d154' : '#f27b8d', Math.cos(a) * 0.13, 0.12 + (i % 3) * 0.06, Math.sin(a) * 0.13)), ball(0.07, '#f7d154', 0, 0.45, 0)),
  straw: () => grp(cyl(0.46, 0.48, 0.04, '#e9c877', 0, 0, 0), ball(0.27, '#e3bd66', 0, 0.02, 0, 1, 0.85, 1), tor(0.27, 0.035, RED, 0, 0.06, 0).rotateX(Math.PI / 2)),
  beanie: () => grp(ball(0.36, '#3f8fb0', 0, -0.05, 0, 1, 0.85, 1), tor(0.34, 0.06, '#f4ead6', 0, -0.02, 0).rotateX(Math.PI / 2), ball(0.11, '#f4ead6', 0, 0.3, 0)),
  flowers: () => grp(tor(0.36, 0.03, '#6f9c4f', 0, 0, 0).rotateX(Math.PI / 2), ...ring(9, (a, i) => at(flower(['#f3a3b8', '#fbe28a', '#ffffff', '#b79be6'][i % 4], 0.075), Math.cos(a) * 0.36, 0.03, Math.sin(a) * 0.36))),
  chef: () => grp(cyl(0.26, 0.24, 0.2, '#fffdf8', 0, 0.06, 0), ball(0.21, '#fffdf8', -0.12, 0.24, 0.04), ball(0.21, '#fffdf8', 0.13, 0.25, 0.02), ball(0.2, '#fffdf8', 0, 0.28, -0.1), ball(0.18, '#fffdf8', 0, 0.26, 0.14)),
  tophat: () => grp(cyl(0.42, 0.42, 0.04, INK, 0, 0, 0), cyl(0.27, 0.24, 0.42, INK, 0, 0.22, 0), cyl(0.255, 0.25, 0.09, '#b0345c', 0, 0.07, 0)),
  phones: () => grp(tor(0.55, 0.04, INK, 0, -0.42, 0, Math.PI), ball(0.17, '#e65a7a', -0.56, -0.42, 0, 0.5, 1, 1), ball(0.17, '#e65a7a', 0.56, -0.42, 0, 0.5, 1, 1)),
  wizard: () => grp(cyl(0.48, 0.5, 0.04, '#4b4196', 0, 0, 0), cone(0.29, 0.62, '#4b4196', 0, 0.3, -0.02), tor(0.27, 0.03, GOLD, 0, 0.05, 0).rotateX(Math.PI / 2), at(star(0.08, 0.02, glow('#ffd95e', 0.4)), 0, 0.2, 0.24), at(star(0.05, 0.02, glow('#ffd95e', 0.4)), 0.12, 0.35, 0.12)),
  crown: () => grp(cyl(0.27, 0.25, 0.14, mat(GOLD, { metalness: 0.5, roughness: 0.3 }), 0, 0.04, 0), ...ring(6, (a, i) => cone(0.07, 0.17, mat(GOLD, { metalness: 0.5, roughness: 0.3 }), Math.cos(a) * 0.23, 0.18, Math.sin(a) * 0.23)), ...ring(6, (a, i) => ball(0.04, ['#e2486a', '#4aa7e0', '#59b86e'][i % 3], Math.cos(a) * 0.26, 0.05, Math.sin(a) * 0.26))),
  glasses: () => grp(...[-1, 1].map(s => tor(0.15, 0.022, INK, s * 0.2, 0, 0)), box(0.1, 0.025, 0.03, INK, 0, 0.03, 0, 0.01)),
  shades: () => grp(...[-1, 1].map(s => ball(0.17, mat('#1d1a26', { roughness: 0.15 }), s * 0.2, -0.01, 0, 1, 0.8, 0.22)), box(0.2, 0.04, 0.04, '#1d1a26', 0, 0.06, 0, 0.01)),
  starry: () => grp(...[-1, 1].map(s => at(star(0.19, 0.03, '#f0669a'), s * 0.21, 0, 0)), ...[-1, 1].map(s => at(star(0.12, 0.04, '#ffe9a6'), s * 0.21, 0, 0.02))),
  bandana: () => grp(tor(0.36, 0.06, RED, 0, 0, 0).rotateX(Math.PI / 2 - 0.35), rot(cone(0.24, 0.3, RED, 0, -0.18, 0.32, 3), 0.35, Math.PI, Math.PI), ...[-0.08, 0.08].map(x => ball(0.028, '#fff', x, -0.13, 0.42))),
  bowtie: () => grp(tor(0.36, 0.03, '#2d5f9a', 0, 0, 0).rotateX(Math.PI / 2 - 0.35), ball(0.14, '#3f7fca', -0.14, -0.1, 0.42, 1, 0.8, 0.5), ball(0.14, '#3f7fca', 0.14, -0.1, 0.42, 1, 0.8, 0.5), ball(0.07, '#2d5f9a', 0, -0.1, 0.45)),
  bell: () => grp(tor(0.36, 0.045, '#c33f5e', 0, 0, 0).rotateX(Math.PI / 2 - 0.35), ball(0.11, mat(GOLD, { metalness: 0.5, roughness: 0.3 }), 0, -0.15, 0.4), box(0.16, 0.02, 0.06, INK, 0, -0.17, 0.47, 0.01)),
  scarf: () => grp(tor(0.37, 0.095, '#e28b3d', 0, 0, 0).rotateX(Math.PI / 2 - 0.3), rot(box(0.17, 0.4, 0.07, '#e28b3d', 0.2, -0.2, 0.4), -0.15, 0, 0.12), rot(box(0.17, 0.08, 0.075, '#fbe7c3', 0.17, -0.32, 0.42), -0.15, 0, 0.12)),
  pearls: () => grp(...ring(18, a => ball(0.05, mat('#fdf6ee', { roughness: 0.25 }), Math.cos(a) * 0.37, Math.sin(a) * -0.12, Math.sin(a) * 0.37 + 0.02))),
  tee: () => grp(shell('#f6f3ec', 1.07), ...[-0.2, 0, 0.2].map(z => band('#3f7fca', z, 1.1))),
  sweater: () => grp(shell('#c8566f', 1.12), band('#f6e3d2', -0.3, 1.14, 0.05), band('#f6e3d2', 0.3, 1.13, 0.05), rot(heart(0.13, 0.04, '#fbe7c3', 0.43, 0.06, 0), 0, Math.PI / 2, 0), rot(heart(0.13, 0.04, '#fbe7c3', -0.43, 0.06, 0), 0, -Math.PI / 2, 0)),
  raincoat: () => grp(shell(mat('#f5cb3c', { roughness: 0.35 }), 1.13), band('#e0ac20', -0.32, 1.16, 0.045), ...[-0.12, 0.08].map(z => ball(0.04, '#7a5a12', 0, 0.42, z))),
  pajamas: () => grp(shell('#54589e', 1.1), ...[[0.3, 0.26, 0.12], [-0.28, 0.28, -0.1], [0.4, 0.02, -0.18], [-0.41, 0.0, 0.16], [0.05, 0.4, -0.2], [0.12, 0.39, 0.16]].map(p => ball(0.04, glow('#ffe08a', 0.3), ...p))),
  tutu: () => grp(shell('#f29ab8', 1.06), ...ring(16, (a, i) => { const b = ball(0.16, i % 2 ? '#ffc5d8' : '#f8a9c6', Math.cos(a) * 0.46, Math.sin(a) * 0.43, -0.16); b.scale.z = 0.05; return b; })),
  balloon: () => grp(tube([[0, 0, 0], [0.05, 0.4, -0.1], [0, 0.95, -0.15]], 0.012, '#fff', 'bstr'), ball(0.27, mat('#e9505f', { roughness: 0.25 }), 0, 1.25, -0.15, 1, 1.15, 1), cone(0.06, 0.08, '#c23a48', 0, 0.93, -0.15)),
  pack: () => grp(box(0.5, 0.42, 0.26, '#4b8f6b', 0, 0.16, -0.08, 0.1), box(0.36, 0.2, 0.1, '#e8b44a', 0, 0.12, -0.23, 0.04), tor(0.09, 0.02, '#35694e', 0, 0.39, -0.08)),
  cape: () => { const g = new T.PlaneGeometry(0.95, 1.05, 8, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (0.52 - y); p.setXYZ(i, x * (0.6 + t * 0.5), -t * 0.34, -t * 0.78 - Math.abs(x) * 0.12 + Math.cos(x * 9) * 0.04 * t); } g.computeVertexNormals(); const m = new T.Mesh(g, mat('#c7343f', { side: T.DoubleSide })); m.castShadow = true; m.position.set(0, 0.16, 0.3); return grp(m, ball(0.07, GOLD, 0, -0.02, 0.6)); },
  bwings: () => { const w = s => grp(rot(ball(0.34, '#f29a3f', s * 0.36, 0.28, 0, 1, 1.15, 0.08), 0, 0, s * -0.5), rot(ball(0.24, '#e0638c', s * 0.32, -0.08, 0, 1, 1, 0.08), 0, 0, s * 0.4), ball(0.1, '#fff2c9', s * 0.42, 0.36, 0.02, 1, 1, 0.2), ball(0.07, '#fff2c9', s * 0.36, -0.08, 0.02, 1, 1, 0.2)); const g = grp(w(-1), w(1)); g.userData.flap = true; return g; },
};
function flower(c, r) { return grp(...ring(5, a => ball(r * 0.62, c, Math.cos(a) * r * 0.7, 0.02, Math.sin(a) * r * 0.7, 1, 0.6, 1)), ball(r * 0.5, '#f7c548', 0, 0.06, 0)); }
// a tube of cloth round the torso (torso radii .4 .37 .52, centred on 0,0,0)
let shellGeo;
function shell(c, k) {
  shellGeo = shellGeo || Object.assign(new T.SphereGeometry(1, 30, 18, 0, Math.PI * 2, Math.PI * 0.2, Math.PI * 0.6), { userData: { shared: true } });
  const m = new T.Mesh(shellGeo, mat(c && c.isMaterial ? c : mat(c, { side: T.DoubleSide })));
  m.rotation.x = Math.PI / 2; m.scale.set(0.4 * k, 0.52 * 1.02, 0.37 * k); m.castShadow = m.receiveShadow = true;
  return m;
}
function band(c, z, k, w = 0.035) { const q = Math.sqrt(1 - (z / 0.54) ** 2), m = tor(1, w / 0.4, c, 0, 0, z); m.scale.set(0.4 * q * k, 0.37 * q * k, 0.4); return m; }

// where each slot sits when shown on its own (for shop pictures)
export function wearThumb(id) {
  const g = WEAR_MODEL[id]();
  if (WEAR[id].slot === 'body') g.add(ball(1, '#efe3d2', 0, 0, 0, 0.385, 0.355, 0.5));
  return rot(grp(g), WEAR[id].slot === 'neck' ? 0.3 : 0.12, WEAR[id].slot === 'back' ? Math.PI + 0.5 : -0.5, 0);
}

export class Pet {
  constructor(d) {
    this.root = new T.Group();
    this.t = Math.random() * 10; this.speed = 0; this.sit = 0; this.lie = 0; this.pose = 'stand';
    this.joy = 0; this.sad = 0; this.blink = 1 + Math.random() * 3; this.hop = 0; this.chew = 0; this.look = 0; this.lookTo = 0; this.spin = 0; this.shake = 0;
    this.set(d);
  }
  set(d) { this.d = d; this.build(); }
  get size() { return SIZE[this.d.stage - 1]; }

  build() {
    if (this.bob) { dispose(this.bob); this.root.remove(this.bob); }
    const d = this.d, sp = d.species, L = d.look, st = d.stage, W = d.wear || {};
    const fur = soft(L.fur), belly = soft(L.belly), acc = soft(L.accent), pink = soft('#f2a0a6');
    const dark = new T.MeshStandardMaterial({ color: '#2a2230', roughness: 0.25 });
    const eyeM = new T.MeshStandardMaterial({ color: L.eyes, roughness: 0.08 });
    const white = new T.MeshBasicMaterial({ color: '#ffffff' });
    const mk = L.pattern;
    const bob = this.bob = new T.Group(); this.root.add(bob);
    const B = this.body = new T.Group(); bob.add(B); B.position.set(0, 0.32, -0.26);
    const o = (x, y, z) => [x, y - 0.32, z + 0.26];
    // torso
    B.add(ball(1, fur, ...o(0, 0.54, 0), 0.4, 0.37, 0.52), ball(1, belly, ...o(0, 0.5, 0.18), 0.31, 0.31, 0.385));
    if (mk === 'spots') for (const [x, y, z, r] of [[0.3, 0.7, -0.1, 0.13], [-0.24, 0.8, 0.06, 0.12], [0.06, 0.86, -0.2, 0.11], [-0.34, 0.6, -0.2, 0.11], [0.2, 0.62, -0.42, 0.11], [-0.12, 0.74, -0.42, 0.1]]) B.add(ball(r, acc, ...o(x * 0.93, 0.54 + (y - 0.54) * 0.93, z * 0.93), 1, 1, 1));
    if (mk === 'stripes') for (const z of [-0.36, -0.2, -0.04]) { const q = Math.sqrt(1 - (z / 0.52) ** 2), s = tor(1, 0.1, acc, ...o(0, 0.54, z), Math.PI * 0.8); s.rotation.z = Math.PI * 0.1; s.scale.set(0.4 * q, 0.37 * q, 0.4); B.add(s); }
    if (st >= 2) B.add(...[-0.1, 0, 0.1].map(x => rot(cone(0.09, 0.2, belly, ...o(x, 0.5 - Math.abs(x) * 0.3, 0.5)), 2.7, 0, x * 2)));
    // legs
    this.legs = [];
    const sock = mk === 'socks' || sp === 'panda' ? acc : sp === 'fox' ? acc : null;
    for (const [x, z] of [[-0.21, 0.27], [0.21, 0.27], [-0.22, -0.24], [0.22, -0.24]]) {
      const big = sp === 'bunny' && z < 0 ? 1.25 : 1;
      const g = at(grp(cap(0.135, 0.12, sp === 'panda' ? acc : fur, 0, -0.1, 0), ball(0.15, sock || (sp === 'dragon' ? fur : belly), 0, -0.235, 0.045, 1, 0.62, 1.15 * big)), ...o(x, 0.33, z));
      B.add(g); this.legs.push(g);
    }
    // tail
    const tail = this.tail = at(new T.Group(), ...o(0, 0.62, -0.46)), tk = st >= 3 ? 1.2 : 1; B.add(tail); tail.scale.setScalar(tk);
    if (sp === 'dog') tail.add(rot(cap(0.085, 0.26, fur, 0, 0.18, -0.1), -0.5), ball(0.1, belly, 0, 0.35, -0.2));
    if (sp === 'cat') tail.add(tube([[0, 0, 0], [0, 0.06, -0.2], [0, 0.3, -0.34], [0, 0.62, -0.24], [0, 0.74, -0.1]], 0.075, fur, 'ctail'), ball(0.09, acc, 0, 0.74, -0.1));
    if (sp === 'bunny') tail.add(ball(0.17, belly, 0, 0.02, -0.06));
    if (sp === 'fox') tail.add(rot(ball(0.2, fur, 0, 0.2, -0.3, 1, 1, 2.1), 0.65), rot(ball(0.15, belly, 0, 0.42, -0.58, 1, 1, 1.3), 0.65));
    if (sp === 'panda') tail.add(ball(0.12, belly, 0, 0, -0.03));
    if (sp === 'dragon') { for (let i = 0; i < 7; i++) tail.add(ball(0.17 - i * 0.02, fur, 0, 0.02 + i * i * 0.011, -0.04 - i * 0.12)); tail.add(rot(cone(0.12, 0.22, acc, 0, 0.5, -0.86, 4), -1.0)); for (let i = 0; i < 4; i++) B.add(rot(cone(0.07, 0.16, acc, ...o(0, 0.93 - Math.abs(i - 1) * 0.02, 0.1 - i * 0.16)), -0.2)); for (const s of [-1, 1]) B.add(rot(ball(0.22, acc, ...o(s * 0.46, 0.84, -0.08), 1, 0.65, 0.12), 0, s * 0.5, s * 0.6)); }
    // head
    const N = this.neck = at(new T.Group(), ...o(0, 0.84, 0.28)); B.add(N);
    const H = this.head = at(new T.Group(), 0, 0.27, 0.1); N.add(H); H.scale.setScalar(HEAD[st - 1]);
    H.add(ball(0.52, fur, 0, 0, 0, 1.1, 0.96, 0.96));
    if (st >= 3 && sp !== 'dragon') for (const s of [-1, 1]) H.add(...[0, 1, 2].map(i => rot(cone(0.1, 0.22, fur, s * (0.52 - i * 0.05), -0.12 - i * 0.12, 0.06), 0, 0, s * (-1.75 - i * 0.22))));
    if (mk === 'spots') H.add(ball(0.15, acc, -0.33, 0.28, 0.22, 1, 1, 0.8), ball(0.12, acc, 0.12, 0.41, 0.16, 1, 0.8, 1), ball(0.12, acc, 0.44, 0.14, 0.2, 0.8, 1, 1));
    if (mk === 'stripes') H.add(...[-1, 0, 1].map(i => rot(cap(0.035, 0.16, acc, i * 0.13, 0.385 - Math.abs(i) * 0.02, 0.29), -0.75, 0, i * -0.25)));
    // eyes
    this.eyes = []; this.shut = [];
    for (const s of [-1, 1]) {
      if ((sp === 'panda') || (mk === 'mask') || (mk === 'patch' && s === 1)) H.add(rot(ball(0.18, acc, s * 0.21, 0.02, 0.385, 1.0, 1.2, 0.5), 0, s * 0.35, s * -0.35));
      const e = grp(ball(0.105, eyeM, 0, 0, 0, 0.92, 1.18, 0.55), ball(0.036, white, 0.032, 0.045, 0.052, 1, 1, 0.5), ball(0.018, white, -0.03, -0.045, 0.05, 1, 1, 0.5));
      at(e, s * 0.21, 0.03, 0.452); H.add(e); this.eyes.push(e);
      const c = at(tor(0.085, 0.022, dark, 0, 0, 0, Math.PI), s * 0.21, 0.01, 0.475); c.castShadow = false; H.add(c); this.shut.push(c);
      const bl = ball(0.1, soft('#f58f8f', { transparent: true, opacity: 0.5 }), s * 0.35, -0.11, 0.365, 1, 0.6, 0.4); bl.castShadow = false; H.add(bl);
    }
    if (mk === 'mask' && sp !== 'panda') H.add(ball(0.12, acc, 0, 0.08, 0.43, 1.2, 1, 0.5));
    // muzzle
    const mz = { dog: [0.2, -0.13, 0.46, 0.98, 0.78, 0.82], cat: [0.15, -0.12, 0.46, 1.15, 0.72, 0.5], bunny: [0.14, -0.12, 0.46, 1.1, 0.8, 0.5], fox: [0.17, -0.14, 0.47, 0.95, 0.75, 1.25], panda: [0.18, -0.13, 0.45, 1, 0.78, 0.65], dragon: [0.22, -0.12, 0.45, 1.05, 0.72, 0.8] }[sp];
    H.add(ball(mz[0], sp === 'dragon' ? fur : belly, mz[1] * 0, mz[1], mz[2], mz[3], mz[4], mz[5]));
    const nz = mz[2] + mz[0] * mz[5];
    if (sp === 'dragon') H.add(...[-1, 1].map(s => ball(0.025, dark, s * 0.07, -0.06, nz - 0.015)));
    else H.add(ball(sp === 'dog' || sp === 'fox' ? 0.066 : 0.048, sp === 'cat' || sp === 'bunny' ? pink : dark, 0, mz[1] + mz[0] * mz[4] * 0.45, nz - 0.02, 1.2, 0.85, 0.8));
    this.mouth = grp(...[-1, 1].map(s => rot(tor(0.04, 0.012, dark, s * 0.04, 0, 0, Math.PI), 0, 0, Math.PI)));
    at(this.mouth, 0, mz[1] - 0.025, nz + 0.0); if (sp === 'fox') this.mouth.position.z -= 0.03; H.add(this.mouth);
    this.open = at(ball(0.055, soft('#b8475a'), 0, 0, 0, 1.05, 1.1, 0.5), 0, mz[1] - 0.07, nz - 0.03); this.open.visible = false; H.add(this.open);
    if (sp === 'dog') { this.tongue = ball(0.055, pink, 0, mz[1] - 0.1, nz - 0.03, 0.9, 1.3, 0.4); H.add(this.tongue); }
    if (sp === 'bunny') H.add(box(0.07, 0.07, 0.02, '#fff', 0, mz[1] - 0.085, nz - 0.015, 0.01));
    if (sp === 'cat' || sp === 'bunny') for (const s of [-1, 1]) for (const y of [-0.02, 0.05]) { const w = cyl(0.006, 0.006, 0.26, '#fffaf0', s * 0.33, -0.13 + y, 0.44, 6); w.rotation.z = Math.PI / 2 + s * (y - 0.02) * 4; w.rotation.y = s * 0.5; w.castShadow = false; H.add(w); }
    // ears
    this.ears = [];
    const ear = (x, y, z, ...m) => { const g = at(grp(...m), x, y, z); g.userData.s = Math.sign(x); H.add(g); this.ears.push(g); return g; };
    const hat = W.head && W.head !== 'phones' && W.head !== 'flowers';
    for (const s of [-1, 1]) {
      if (sp === 'dog') ear(s * 0.44, 0.3, -0.02, rot(ball(0.16, acc, s * 0.1, -0.2, 0.02, 0.8, 1.75, 1.15), 0, 0, s * 0.22));
      if (sp === 'cat') ear(s * 0.33, 0.36, 0, rot(cone(0.2, 0.36, fur, 0, 0.1, 0), 0, 0, s * -0.32).rotateY(0), rot(cone(0.12, 0.24, pink, s * -0.0, 0.07, 0.085), 0, 0, s * -0.32));
      if (sp === 'fox') ear(s * 0.33, 0.36, 0, rot(cone(0.21, 0.5, fur, 0, 0.14, 0), 0, 0, s * -0.28), rot(cone(0.13, 0.32, belly, s * 0.0, 0.08, 0.09), 0, 0, s * -0.28), rot(cone(0.1, 0.24, acc, s * 0.075, 0.285, 0), 0, 0, s * -0.28));
      if (sp === 'bunny') { const e = ear(s * 0.19, 0.4, -0.04, sc(cap(0.125, 0.5, fur, 0, 0.36, 0), 1, 1, 0.6), sc(cap(0.07, 0.4, pink, 0, 0.36, 0.055), 1, 1, 0.5)); e.userData.base = s * (hat ? -0.75 : -0.16); if (hat) e.position.x = s * 0.32; }
      if (sp === 'panda') ear(s * 0.4, 0.38, -0.02, ball(0.18, acc, 0, 0.02, 0, 1, 1, 0.6));
      if (sp === 'dragon') { H.add(rot(cone(0.08, 0.28, '#fbeecb', s * 0.22, 0.52, -0.08), -0.3, 0, s * -0.25)); ear(s * 0.52, 0.12, -0.05, rot(ball(0.2, acc, s * 0.12, 0.05, 0, 1.2, 0.6, 0.2), 0, 0, s * 0.5)); }
    }
    // hair style
    if (L.style !== 'none' && !hat) {
      if (L.style === 'poof') H.add(ball(0.21, acc, 0, 0.5, 0.02), ball(0.15, acc, -0.15, 0.44, 0.06), ball(0.15, acc, 0.15, 0.44, 0.06), ball(0.14, acc, 0, 0.46, 0.17));
      if (L.style === 'swoop') H.add(...[0, 1, 2, 3].map(i => rot(ball(0.13, acc, -0.16 + i * 0.11, 0.46 - i * 0.015, 0.2 + i * 0.015, 1.5, 0.7, 0.9), 0, 0, -0.35)));
      if (L.style === 'mohawk') H.add(...[0, 1, 2, 3, 4].map(i => rot(cone(0.09, 0.26, acc, 0, 0.55 - Math.abs(i - 1.5) * 0.04, 0.24 - i * 0.14), 0.35 - i * 0.3)));
      if (L.style === 'curls') H.add(...ring(8, (a, i) => ball(0.11, acc, Math.cos(a) * 0.26, 0.43 + (i % 2) * 0.05, Math.sin(a) * 0.22 + 0.04)), ball(0.14, acc, 0, 0.5, 0.04));
    } else if (st >= 3 && !hat) H.add(...[-1, 0, 1].map(i => rot(cone(0.06, 0.2, fur, i * 0.07, 0.53, 0.06), 0.25, 0, i * -0.4)));
    // evolution path
    this.flaps = []; this.orbit = null;
    if (st >= 4 && d.path) this.buildPath(H, B, o, st);
    // clothes
    const put = (slot, parent, x, y, z) => { if (!W[slot] || !WEAR_MODEL[W[slot]]) return; const g = at(WEAR_MODEL[W[slot]](), x, y, z); parent.add(g); if (g.userData.flap) this.flaps.push(...g.children.map((c, i) => ({ g: c, s: i ? 1 : -1, a: 0.5 }))); return g; };
    const hg = put('head', H, 0, W.head === 'phones' ? 0.46 : W.head === 'beanie' ? 0.3 : W.head === 'flowers' ? 0.36 : 0.44, -0.02);
    if (hg && hat && W.head !== 'beanie') hg.rotation.z = -0.1;
    put('face', H, 0, 0.02, 0.535);
    put('neck', B, ...o(0, 0.76, 0.28));
    put('body', B, ...o(0, 0.54, 0));
    put('back', B, ...o(0, 0.86, -0.16));
    this.root.scale.setScalar(this.size);
  }

  buildPath(H, B, o, st) {
    const big = st === 5 ? 1.3 : 1, p = this.d.path;
    const wing = (fn) => { for (const s of [-1, 1]) { const g = at(fn(s), ...o(s * 0.2, 0.84, -0.12)); g.scale.setScalar(big); B.add(g); this.flaps.push({ g, s, a: 0.35 }); } };
    const orb = new T.Group(), n = st === 5 ? 9 : 4; this.orbit = orb; this.bob.add(orb); orb.position.y = 0.9;
    if (p === 'sun') {
      H.add(...ring(14, (a, i) => { const c = cone(0.09, (i % 2 ? 0.34 : 0.26) * big, glow('#f7b731', 0.35), Math.cos(a) * 0.6, Math.sin(a) * 0.54, -0.12); c.rotation.z = a - Math.PI / 2; return c; }));
      ring(n, a => orb.add(ball(0.04, glow('#ffd75e', 1), Math.cos(a) * 1.05, Math.sin(a * 2) * 0.2, Math.sin(a) * 1.05)));
      if (st === 5) wing(s => grp(...[0, 1, 2, 3].map(i => rot(ball(0.3 - i * 0.04, glow(i % 2 ? '#ffe08a' : '#f7b731', 0.25), s * (0.32 + i * 0.1), 0.3 - i * 0.16, -0.04 * i, 1.1, 0.34, 0.1), 0, 0, s * (0.9 - i * 0.35)))));
    }
    if (p === 'moon') {
      H.add(rot(crescent(0.11, 0.03, glow('#e8e6ff', 0.8), 0, 0.3, 0.44), -0.5, 0, 0));
      wing(s => grp(...[0, 1, 2].map(i => rot(ball(0.34 - i * 0.05, i % 2 ? '#5358b8' : '#3f4396', s * (0.36 + i * 0.06), 0.3 - i * 0.2, -0.03 * i, 1.15, 0.5, 0.1), 0, 0, s * (0.75 - i * 0.45))), ...[[0.4, 0.36], [0.55, 0.2], [0.35, 0.06]].map(([x, y]) => ball(0.03, glow('#fff3b8', 1), s * x, y, 0.04))));
      ring(n, a => { const m = star(0.07, 0.02, glow('#cfd0ff', 0.9)); orb.add(at(m, Math.cos(a) * 1.05, Math.sin(a * 2) * 0.25, Math.sin(a) * 1.05)); });
    }
    if (p === 'blossom') {
      B.add(...ring(12, (a, i) => { const q = ball(0.16, i % 2 ? '#f7a9c4' : '#ffd0de', Math.cos(a) * 0.4, o(0, 0.74, 0)[1] - Math.sin(a) * 0.12, o(0, 0, 0.29)[2] + Math.sin(a) * 0.38, 1, 0.35, 1); return q; }));
      H.add(at(flower('#ff9dbd', 0.14), -0.36, 0.38, 0.2));
      wing(s => grp(rot(ball(0.34, '#7fbf6a', s * 0.38, 0.26, 0, 1.2, 0.45, 0.08), 0, 0, s * 0.7), rot(ball(0.27, '#a2d67f', s * 0.36, 0.02, -0.02, 1.2, 0.42, 0.08), 0, 0, s * 0.1)));
      ring(n, (a, i) => orb.add(rot(ball(0.06, i % 2 ? '#ffc3d6' : '#ff8fb3', Math.cos(a) * 1.05, Math.sin(a * 3) * 0.25, Math.sin(a) * 1.05, 1, 0.4, 1.4), a, a, 0)));
    }
  }

  face(y) { this.root.rotation.y = y; }
  jump(v = 1) { this.hop = Math.max(this.hop, v); }
  headPos(v = new T.Vector3()) { return this.head.getWorldPosition(v); }

  update(dt) {
    const t = this.t += dt, sp = this.d.species, mv = Math.min(1, this.speed / 4);
    this.sit = damp(this.sit, this.pose === 'sit' ? 1 : 0, 7, dt);
    this.lie = damp(this.lie, this.pose === 'lie' ? 1 : 0, 5, dt);
    this.joy = Math.max(0, this.joy - dt); this.chew = Math.max(0, this.chew - dt); this.shake = Math.max(0, this.shake - dt);
    this.hop = Math.max(0, this.hop - dt * 2.4);
    const step = t * (sp === 'bunny' ? 9 : 12), gait = Math.sin(step);
    const hopY = sp === 'bunny' ? Math.max(0, Math.sin(step)) * 0.3 * mv : Math.abs(gait) * 0.07 * mv;
    const jumpY = Math.sin(this.hop * Math.PI) * 0.55;
    const breathe = Math.sin(t * 2.2) * 0.012;
    this.bob.position.y = hopY + jumpY - this.lie * 0.15;
    this.bob.rotation.z = (sp === 'bunny' ? 0 : gait * 0.05 * mv) + (this.shake > 0 ? Math.sin(t * 40) * 0.22 : 0);
    if (this.spin > 0) { this.spin = Math.max(0, this.spin - dt * 1.6); this.bob.rotation.y = (1 - this.spin) * Math.PI * 2 * (this.spin > 0 ? 1 : 0); } else this.bob.rotation.y = 0;
    const B = this.body, sit = this.sit, lie = this.lie;
    B.rotation.x = -0.45 * sit; B.position.y = 0.32 - sit * 0.14; B.scale.set(1 + breathe, 1 - breathe, 1 + breathe);
    for (let i = 0; i < 4; i++) {
      const front = i < 2, ph = sp === 'bunny' ? (front ? 0 : 0.8) : (i === 0 || i === 3 ? 0 : Math.PI);
      const sw = Math.sin(step + ph) * 0.75 * mv;
      this.legs[i].rotation.x = sw * (1 - lie) + sit * (front ? 0.45 : -1.05) + lie * -1.35 - (jumpY > 0.05 ? (front ? 0.5 : -0.5) : 0);
    }
    // head
    if (Math.random() < dt * 0.35) this.lookTo = (Math.random() - 0.5) * 0.9;
    this.look = damp(this.look, this.speed > 0.3 || this.joy > 0 || lie > 0.3 ? 0 : this.lookTo, 3, dt);
    const N = this.neck;
    N.rotation.set(0.45 * sit + lie * 0.12 + (this.chew > 0 ? 0.28 + Math.sin(t * 16) * 0.06 : 0) + this.sad * 0.22 + Math.sin(t * 1.7) * 0.02, this.look, this.joy > 0 ? Math.sin(t * 6) * 0.14 : this.look * 0.12);
    N.position.y = 0.52 - lie * 0.2; N.position.z = 0.54 + lie * 0.04;
    this.head.position.y = 0.27 - hopY * 0.08 + Math.sin(t * 2.2) * 0.008;
    // ears and tail
    for (const e of this.ears) {
      const s = e.userData.s, b = e.userData.base || 0;
      if (sp === 'dog') e.rotation.z = s * (0.06 + Math.abs(gait) * 0.35 * mv + jumpY * 1.2 + (this.joy > 0 ? 0.15 : 0) - this.sad * 0.1);
      else if (sp === 'bunny') { e.rotation.z = b + s * -this.sad * 0.5 - s * lie * 0.8; e.rotation.x = -hopY * 1.6 - 0.05 + Math.sin(t * 1.3 + s) * 0.04 - jumpY; }
      else e.rotation.z = s * (Math.sin(t * 0.9 + s) > 0.97 ? -0.2 : 0) - s * this.sad * 0.4;
    }
    const wag = (this.joy > 0 ? 15 : 6) * (sp === 'cat' ? 0.4 : 1), amp = (this.joy > 0 ? 0.7 : 0.28) * (1 - this.sad * 0.8) * (1 - lie * 0.8);
    this.tail.rotation.y = Math.sin(t * wag) * amp; this.tail.rotation.x = this.sad * -0.6 + lie * -0.5;
    // face
    this.blink -= dt; if (this.blink < -0.13) this.blink = 1.5 + Math.random() * 3.5;
    const asleep = lie > 0.6, glad = this.joy > 0.2 && !asleep, bl = this.blink < 0;
    for (const e of this.eyes) { e.visible = !asleep && !glad; e.scale.y = bl ? 0.12 : 1 - this.sad * 0.18; }
    for (const c of this.shut) { c.visible = asleep || glad; c.rotation.z = asleep ? Math.PI : 0; c.position.y = asleep ? 0.05 : -0.01; }
    const op = this.chew > 0 ? Math.sin(t * 16) > 0 : glad;
    this.open.visible = op; this.mouth.rotation.z = this.sad > 0.5 ? Math.PI : 0; if (this.tongue) this.tongue.visible = !asleep && this.sad < 0.5 && this.chew <= 0;
    for (const f of this.flaps) f.g.rotation.y = f.s * (Math.sin(t * (mv > 0.2 || jumpY ? 11 : 3.2)) * f.a + 0.25);
    if (this.orbit) { this.orbit.rotation.y = t * 0.7; this.orbit.children.forEach((c, i) => { c.rotation.y = t + i; }); }
  }
}
