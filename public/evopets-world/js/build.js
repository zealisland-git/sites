// Small helpers for making soft, toy-like models out of simple shapes.
import T from './three.js';
import { surf, mute } from './gfx.js';

const geos = new Map(), mats = new Map();
const geo = (k, f) => { let v = geos.get(k); if (!v) { v = f(); v.userData.shared = true; geos.set(k, v); } return v; };

// every plain colour becomes a softly worn, slightly muted painted surface
export function mat(c, o) {
  if (c && c.isMaterial) return c;
  const clear = o && (o.transparent || o.emissive);
  if (!clear) return surf('grain', mute(c), { scale: 1.1, bump: 0.012, roughness: 0.78, ...o });
  const k = c + JSON.stringify(o);
  let m = mats.get(k);
  if (!m) { m = new T.MeshStandardMaterial({ color: c, roughness: 0.82, ...o }); m.userData.shared = true; mats.set(k, m); }
  return m;
}
export const glow = (c, i = 0.9) => mat(c, { emissive: c, emissiveIntensity: i });

export function mesh(g, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(g, mat(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const m = mesh(geo('ball', () => new T.SphereGeometry(1, 26, 18)), c, x, y, z);
  m.scale.set(r * sx, r * sy, r * sz); return m;
};
export const cyl = (rt, rb, h, c, x, y, z, seg = 26, open = false) =>
  mesh(geo(`cy${rt},${rb},${h},${seg},${open}`, () => new T.CylinderGeometry(rt, rb, h, seg, 1, open)), c, x, y, z);
export const cone = (r, h, c, x, y, z, seg = 24) => mesh(geo(`co${r},${h},${seg}`, () => new T.ConeGeometry(r, h, seg)), c, x, y, z);
export const tor = (R, r, c, x, y, z, arc = Math.PI * 2) => mesh(geo(`to${R},${r},${arc}`, () => new T.TorusGeometry(R, r, 10, 36, arc)), c, x, y, z);
export const cap = (r, l, c, x, y, z) => mesh(geo(`ca${r},${l}`, () => new T.CapsuleGeometry(r, l, 8, 18)), c, x, y, z);
export const disc = (r, c, x, y, z, seg = 40) => { const m = mesh(geo(`di${r},${seg}`, () => new T.CircleGeometry(r, seg)), c, x, y, z); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };

export const box = (w, h, d, c, x, y, z, r = 0.06) => mesh(geo(`bx${w},${h},${d},${r}`, () => {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  if (r <= 0.001) return new T.BoxGeometry(w, h, d);
  const a = w / 2 - r, b = h / 2 - r, k = r * 0.7, s = new T.Shape();
  s.moveTo(-a + k, -b); s.lineTo(a - k, -b); s.quadraticCurveTo(a, -b, a, -b + k); s.lineTo(a, b - k); s.quadraticCurveTo(a, b, a - k, b);
  s.lineTo(-a + k, b); s.quadraticCurveTo(-a, b, -a, b - k); s.lineTo(-a, -b + k); s.quadraticCurveTo(-a, -b, -a + k, -b);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 4 });
  g.center(); return g;
}), c, x, y, z);

export const ext = (key, shape, depth, c, x, y, z, bevel = 0.04) => mesh(geo(`ex${key},${depth},${bevel}`, () => {
  const g = new T.ExtrudeGeometry(shape(), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 });
  g.center(); return g;
}), c, x, y, z);

export const starShape = (n, R, r) => () => {
  const s = new T.Shape();
  for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath(); return s;
};
export const star = (R, d, c, x, y, z) => ext(`star${R}`, starShape(5, R, R * 0.5), d, c, x, y, z, R * 0.12);
export const heart = (R, d, c, x, y, z) => ext(`heart${R}`, () => {
  const s = new T.Shape();
  s.moveTo(0, -R); s.bezierCurveTo(-R * 1.5, 0, -R * 0.9, R * 1.1, 0, R * 0.45); s.bezierCurveTo(R * 0.9, R * 1.1, R * 1.5, 0, 0, -R);
  return s;
}, d, c, x, y, z, R * 0.12);
export const crescent = (R, d, c, x, y, z) => ext(`cres${R}`, () => {
  const s = new T.Shape();
  s.absarc(0, 0, R, Math.PI * 0.28, Math.PI * 1.72, false);
  s.absarc(R * 0.42, 0, R * 0.79, Math.PI * 1.62, Math.PI * 0.38, true);
  return s;
}, d, c, x, y, z, R * 0.08);

export const tube = (pts, r, c, key) => mesh(geo(`tu${key || JSON.stringify(pts)},${r}`, () =>
  new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 24, r, 10)), c);

export const grp = (...kids) => { const g = new T.Group(); for (const k of kids.flat()) if (k) g.add(k); return g; };
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
export const sc = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };
export const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2, i));

export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.repeat); }
  return t;
}

// deterministic random numbers so the town always looks the same
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// glue a model's parts together by material, so it is quick to draw. straight: leave tilted parts alone (their texture follows them)
export function merge(g, o = {}) {
  g.updateMatrixWorld(true); const by = new Map(), out = new T.Group(), M0 = new T.Matrix4(), flat = e => Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[8]) + Math.abs(e[9]) < 0.02;
  g.traverse(m => { if (!m.isMesh || !m.visible) return; if (m.isInstancedMesh || !m.geometry.attributes.uv || !m.geometry.attributes.normal || (o.straight && !flat(m.matrixWorld.elements))) { const c = m.clone(); M0.copy(m.matrixWorld).decompose(c.position, c.quaternion, c.scale); if (o.shadow === undefined) c.castShadow = m.castShadow; out.add(c); return; } const k = m.material; if (!by.has(k)) by.set(k, []); by.get(k).push(m); });
  for (const [m, l] of by) { const P = [], Nn = [], Uv = []; for (const q0 of l) { const q = (q0.geometry.index ? q0.geometry.toNonIndexed() : q0.geometry.clone()).applyMatrix4(q0.matrixWorld); P.push(q.attributes.position.array); Nn.push(q.attributes.normal.array); Uv.push(q.attributes.uv.array); q.dispose(); } const cat = a => { const r = new Float32Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; }, bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(cat(P), 3)); bg.setAttribute('normal', new T.BufferAttribute(cat(Nn), 3)); bg.setAttribute('uv', new T.BufferAttribute(cat(Uv), 2)); const me = new T.Mesh(bg, m); me.castShadow = !!o.shadow; me.receiveShadow = true; out.add(me); }
  return out;
}

// free everything a model owns, but keep shared shapes and colours
export function dispose(o) {
  o.traverse(n => {
    if (n.geometry && !n.geometry.userData.shared) n.geometry.dispose();
    const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : [];
    for (const m of ms) if (!m.userData.shared) m.dispose();
  });
}
