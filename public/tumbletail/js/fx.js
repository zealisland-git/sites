// Little floating bits: hearts, sparkles, bubbles, Zs, petals, crumbs, rain.
import T from './three.js';
import { rng } from './build.js';

const draw = {
  heart(c) { c.fillStyle = '#f0567f'; c.beginPath(); c.moveTo(32, 54); c.bezierCurveTo(0, 32, 8, 8, 24, 10); c.bezierCurveTo(30, 11, 32, 18, 32, 20); c.bezierCurveTo(32, 18, 34, 11, 40, 10); c.bezierCurveTo(56, 8, 64, 32, 32, 54); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(21, 21, 5, 4, -0.6, 0, 7); c.fill(); },
  spark(c) { c.fillStyle = '#ffd95e'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 8 : 28, a = i * Math.PI / 4; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); },
  bubble(c) { c.strokeStyle = 'rgba(120,190,225,.95)'; c.lineWidth = 3; c.fillStyle = 'rgba(225,245,255,.55)'; c.beginPath(); c.arc(32, 32, 25, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(23, 22, 7, 5, -0.7, 0, 7); c.fill(); },
  zzz(c) { c.fillStyle = '#6a6fc4'; c.font = '800 46px sans-serif'; c.textAlign = 'center'; c.fillText('z', 32, 46); },
  crumb(c) { c.fillStyle = '#b97b45'; c.beginPath(); c.arc(32, 32, 14, 0, 7); c.fill(); },
  coin(c) { c.fillStyle = '#d7921b'; c.beginPath(); c.arc(32, 34, 25, 0, 7); c.fill(); c.fillStyle = '#f7c548'; c.beginPath(); c.arc(32, 30, 25, 0, 7); c.fill(); c.fillStyle = '#d7921b'; c.beginPath(); c.arc(32, 35, 8, 0, 7); c.fill(); for (const x of [-11, 0, 11]) { c.beginPath(); c.arc(32 + x, x ? 23 : 19, 4.2, 0, 7); c.fill(); } },
  petal(c) { c.fillStyle = '#ff9dbd'; c.beginPath(); c.ellipse(32, 32, 24, 13, 0.6, 0, 7); c.fill(); },
  drop(c) { c.fillStyle = '#6db6dd'; c.beginPath(); c.moveTo(32, 6); c.bezierCurveTo(36, 24, 48, 30, 48, 42); c.arc(32, 42, 16, 0, Math.PI); c.bezierCurveTo(16, 30, 28, 24, 32, 6); c.fill(); },
  smoke(c) { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); },
  note(c) { c.fillStyle = '#8a63b8'; c.beginPath(); c.ellipse(24, 46, 11, 8, -0.4, 0, 7); c.fill(); c.fillRect(32, 12, 4, 34); c.beginPath(); c.moveTo(36, 12); c.quadraticCurveTo(50, 18, 46, 32); c.quadraticCurveTo(45, 22, 36, 22); c.fill(); },
};
const mats = {};
function material(k) {
  if (mats[k]) return mats[k];
  const c = document.createElement('canvas'); c.width = c.height = 64; draw[k](c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  return (mats[k] = t);
}
export class Fx {
  constructor() { this.group = new T.Group(); this.live = []; this.pool = []; }
  moveTo(scene) { scene.add(this.group); }
  clear() { for (const p of this.live) this.free(p); this.live.length = 0; }
  free(p) { p.s.visible = false; this.pool.push(p.s); }
  add(kind, pos, o = {}) {
    if (this.live.length > 220) return;
    const s = this.pool.pop() || new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }));
    if (!s.parent) this.group.add(s);
    s.material.map = material(kind); s.material.needsUpdate = true; s.material.opacity = 1; s.visible = true; s.position.copy(pos); s.material.rotation = o.rot || 0;
    this.live.push({ s, v: new T.Vector3(o.vx || 0, o.vy ?? 1, o.vz || 0), g: o.g || 0, life: o.life || 1.2, age: 0, size: o.size || 0.3, sway: o.sway || 0, spin: o.spin || 0, ph: Math.random() * 6 });
  }
  burst(kind, pos, n = 8, o = {}) {
    const sp = o.spread ?? 1.2;
    for (let i = 0; i < n; i++) this.add(kind, new T.Vector3(pos.x + (Math.random() - 0.5) * 0.5, pos.y + (Math.random() - 0.5) * 0.3, pos.z + (Math.random() - 0.5) * 0.5), { ...o, vx: (Math.random() - 0.5) * sp, vz: (Math.random() - 0.5) * sp, vy: (o.vy ?? 1.2) * (0.6 + Math.random() * 0.8), life: (o.life || 1.1) * (0.7 + Math.random() * 0.6), size: (o.size || 0.28) * (0.7 + Math.random() * 0.6) });
  }
  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i]; p.age += dt;
      if (p.age >= p.life) { this.free(p); this.live.splice(i, 1); continue; }
      p.v.y -= p.g * dt; p.s.position.addScaledVector(p.v, dt); if (p.sway) p.s.position.x += Math.sin(p.age * 4 + p.ph) * p.sway * dt;
      if (p.spin) p.s.material.rotation += p.spin * dt;
      const k = p.age / p.life, z = p.size * Math.min(1, k * 8 + 0.3); p.s.scale.set(z, z, 1); p.s.material.opacity = k > 0.65 ? (1 - k) / 0.35 : 1;
    }
  }
}
// falling rain around a point
export class Rain {
  constructor(n = 420) {
    const R = rng(5), g = new T.BufferGeometry(); this.p = new Float32Array(n * 6); this.n = n; this.seed = Array.from({ length: n }, () => [R() * 40 - 20, R() * 18, R() * 40 - 20, 14 + R() * 8]);
    g.setAttribute('position', new T.BufferAttribute(this.p, 3));
    this.mesh = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#cfe6f5', transparent: true, opacity: 0.6 })); this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  update(dt, at, amt) {
    this.mesh.visible = amt > 0.02; if (!this.mesh.visible) return;
    this.mesh.material.opacity = amt * 0.6;
    for (let i = 0; i < this.n; i++) { const s = this.seed[i]; s[1] -= s[3] * dt; if (s[1] < 0) s[1] += 18; const x = at.x + s[0], z = at.z + s[2], j = i * 6; this.p[j] = x; this.p[j + 1] = s[1]; this.p[j + 2] = z; this.p[j + 3] = x + 0.05; this.p[j + 4] = s[1] + 0.55; this.p[j + 5] = z; }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}
