// Little floating bits: hearts, sparkles, bubbles, Zs, petals, crumbs, rain.
import T from './three.js';
import { rng } from './build.js';

const soft = (c, rgb, r = 30, k = 1) => { const g = c.createRadialGradient(32, 32, 1, 32, 32, r); g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(0.25, `rgba(${rgb},${k * 0.55})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); };
const draw = {
  heart(c) { soft(c, '255,150,140', 26, 0.9); }, // a warm mote of light
  spark(c) { soft(c, '255,205,130', 24, 1); },
  bubble(c) { const g = c.createRadialGradient(32, 32, 14, 32, 32, 27); g.addColorStop(0, 'rgba(255,255,255,.03)'); g.addColorStop(0.8, 'rgba(235,245,250,.18)'); g.addColorStop(0.95, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(23, 21, 5, 3, -0.7, 0, 7); c.fill(); c.fillStyle = 'rgba(255,220,180,.5)'; c.beginPath(); c.ellipse(41, 43, 6, 2.5, -0.7, 0, 7); c.fill(); },
  zzz(c) { soft(c, '170,190,255', 22, 0.6); },
  crumb(c) { c.fillStyle = '#7d5a38'; c.beginPath(); c.moveTo(22, 30); c.lineTo(34, 22); c.lineTo(43, 33); c.lineTo(33, 43); c.fill(); },
  coin(c) { soft(c, '255,200,110', 24, 1); },
  petal(c) { c.fillStyle = 'rgba(214,160,172,.95)'; c.beginPath(); c.ellipse(32, 32, 20, 10, 0.6, 0, 7); c.fill(); },
  drop(c) { const g = c.createRadialGradient(30, 28, 2, 32, 32, 18); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(190,215,225,.25)'); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 15, 0, 7); c.fill(); },
  smoke(c) { soft(c, '200,180,150', 30, 0.5); },
  glow(c) { soft(c, '255,255,255', 30, 1); },
  note(c) { soft(c, '255,220,160', 20, 0.8); },
};
const ADD = { heart: 1, spark: 1, coin: 1, zzz: 1, note: 1, glow: 1 };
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
    if (this.live.length > 260) return;
    const s = this.pool.pop() || new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }));
    if (!s.parent) this.group.add(s);
    s.material.map = material(kind); s.material.blending = ADD[kind] ? T.AdditiveBlending : T.NormalBlending; s.material.fog = false; s.material.needsUpdate = true; s.material.opacity = 1; s.visible = true; s.position.copy(pos); s.material.rotation = o.rot || 0; s.material.color.set(o.color || '#ffffff');
    this.live.push({ s, v: new T.Vector3(o.vx || 0, o.vy ?? 1, o.vz || 0), g: o.g || 0, life: o.life || 1.2, age: 0, size: (o.size || 0.3) * (ADD[kind] ? 0.5 : 0.6), sway: o.sway || 0, spin: o.spin || 0, ph: Math.random() * 6 });
  }
  burst(kind, pos, n = 8, o = {}) {
    n = Math.ceil(n * 0.6);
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
    this.mesh = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#b8c4cc', transparent: true, opacity: 0.35 })); this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  update(dt, at, amt) {
    this.mesh.visible = amt > 0.02; if (!this.mesh.visible) return;
    this.mesh.material.opacity = amt * 0.32;
    for (let i = 0; i < this.n; i++) { const s = this.seed[i]; s[1] -= s[3] * dt; if (s[1] < 0) s[1] += 18; const x = at.x + s[0], z = at.z + s[2], j = i * 6; this.p[j] = x; this.p[j + 1] = s[1]; this.p[j + 2] = z; this.p[j + 3] = x + 0.05; this.p[j + 4] = s[1] + 0.55; this.p[j + 5] = z; }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}
