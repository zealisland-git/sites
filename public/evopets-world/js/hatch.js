// The hatchery room in the school, and the moment an egg hatches.
import T from './three.js';
import { app } from './app.js';
import { S, save } from './state.js';
import { EGGS, SPECIES, RARITY } from './data.js';
import { ball, cyl, box, tor, cone, disc, grp, at, rot, sc, ring, glow, canvasTex, rng, damp, clamp, dispose } from './build.js';
import { U, surf, phone } from './gfx.js';
import { M, sign, lantern, arch } from './arch.js';
import { eggModel } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { crystal, softTex, runeTex, motes } from './evo.js';
import { sfx, voice } from './audio.js';

const C = c => new T.Color(c), V = new T.Vector3();
const halo = (c, s, o = 0.6) => { const k = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); k.scale.setScalar(s); k.raycast = () => {}; return k; };
function tag(text, dim) { const t = canvasTex(256, 72, c => { c.fillStyle = 'rgba(12,10,18,.78)'; c.beginPath(); c.roundRect(2, 2, 252, 68, 20); c.fill(); c.font = '600 38px Figtree, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f3c987'; c.fillText(text, 128, 38); }), k = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); k.scale.set(0.74, 0.208, 1); k.raycast = () => {}; return k; }

// Fills the hatchery room of the school: pedestals along three walls, and the nest in the middle (at cx, cz).
export function buildHatchery(scene, cx, cz, k = 1) {
  const st = M.stone('#57506a'), dk = M.stone('#3c3750'), R = rng(8), root = new T.Group(); root.position.set(cx, 0, cz); scene.add(root);
  const cr = [crystal('#8f6bff', 0.9), crystal('#4ab8ff', 0.8), crystal('#ff7ad0', 0.8)];
  for (let i = 0; i < 24; i++) { const side = i % 3, h = 0.4 + R() * 0.9, m = new T.Mesh(new T.CylinderGeometry(0, 0.1 + R() * 0.12, h, 5), cr[i % 3]), t = R() * 2 - 1; m.position.set((side === 0 ? -6.75 : side === 1 ? 6.75 : t * 6.4) * k, h * 0.4, (side === 2 ? -5.35 : t * 3.6 - 0.6) * k); m.rotation.set((R() - 0.5) * 0.7, R() * 3, (R() - 0.5) * 0.7); root.add(m); }
  const rose = new T.Mesh(new T.PlaneGeometry(2.7, 2.7), new T.MeshBasicMaterial({ map: runeTex(), color: C('#a98bff').multiplyScalar(1.4), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); rose.position.set(0, 2.95, -5.28 * k - (k - 1) * 0.1); root.add(rose, at(halo('#8f6bff', 5, 0.4), 0, 2.95, -5.2 * k), motes(phone ? 40 : 90, '#c8b8ff', '#ffffff', 5, 3.6, 0.05, 0.06));
  // sixteen eggs in a horseshoe, cheapest by the door on the left, rarest on the right
  const eggs = [], ids = Object.keys(EGGS).filter(k => !EGGS[k].vip), spot = i => (i < 4 ? [-5.9, 3.0 - i * 1.65, 1] : i < 12 ? [-4.75 + (i - 4) * 1.357, -4.45, 0] : [5.9, -1.95 + (i - 12) * 1.65, -1]).map((v, j) => (j < 2 ? v * k : v));
  ids.forEach((id, i) => {
    const [x, z, side] = spot(i), e = EGGS[id], c = e.look[1], s = (0.34 + i * 0.006) * (1 + (k - 1) * 0.35), y = 0.62, g = new T.Group(), m = eggModel(id); m.scale.setScalar(s); m.position.y = s + 0.16;
    g.add(grp(cyl(s * 0.95, s * 1.25, y, st, 0, -y / 2, 0, 24), cyl(s * 1.12, s * 1.0, 0.1, dk, 0, 0.03, 0, 24), tor(s * 0.82, 0.035, glow(c, 1.6), 0, 0.1, 0).rotateX(Math.PI / 2), cyl(s * 0.62, s * 0.5, 0.09, M.cloth('#5a3f2a'), 0, 0.1, 0, 20)), m, at(halo(c, s * 4.2, 0.34), 0, s, -0.1), at(tag(e.price.toLocaleString('en')), side * 0.32, -0.2, side ? 0.3 : s * 1.25 + 0.06));
    g.position.set(x, y, z); g.userData.pt = 'egg:' + id; root.add(g); eggs.push({ id, g, m, x: cx + x, z: cz + z, y0: s + 0.16, s, t: R() * 6, glow: g.children[2] });
  });
  // the nest
  const nest = new T.Group(); nest.userData.pt = 'nest'; for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = 0.55 + R() * 0.18, t = rot(cyl(0.016, 0.016, 0.7 + R() * 0.3, M.wood(i % 2 ? '#8a6a42' : '#6d5233'), Math.cos(a) * r, 0.12 + R() * 0.2, Math.sin(a) * r, 5), (R() - 0.5) * 0.8, 0, Math.PI / 2 - (R() - 0.5) * 0.6); t.rotation.y = a + Math.PI / 2; nest.add(t); } nest.add(cyl(0.7, 0.8, 0.14, dk, 0, 0.07, 0, 32), ball(0.6, M.cloth('#c9b48a'), 0, 0.14, 0, 1, 0.2, 1)); const rc = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ map: runeTex(), color: '#8f6bff', transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false })); rc.rotation.x = -Math.PI / 2; rc.position.y = 0.02; nest.add(rc); root.add(nest);
  const nestLight = new T.PointLight('#ffd9a0', 0, 5); nestLight.position.set(0, 1.2, 1.2); root.add(nestLight);
  let pick = null, waiting = null, t = 0;
  const h = {
    eggs, nest, nestLight, root, org: new T.Vector3(cx, 0, cz), waiting: null,
    select(id) { pick = id; },
    // the egg that has been bought and is waiting in the nest
    setEgg() { if (waiting) { nest.remove(waiting); waiting = null; } if (S.egg) { waiting = eggModel(S.egg.type).clone(); waiting.material = waiting.material.clone(); waiting.scale.setScalar(0.52); waiting.position.y = 0.62; nest.add(waiting); } h.waiting = waiting; },
    update(dt) {
      t += dt; rose.rotation.z = t * 0.06; rc.rotation.z = -t * 0.15;
      for (const e of eggs) { const on = e.id === pick; e.lift = damp(e.lift || 0, on ? 1 : 0, 5, dt); e.m.position.y = e.y0 + e.lift * 0.2 + Math.sin(t * 1.1 + e.t) * 0.012; e.m.rotation.y += dt * (0.12 + e.lift * 1.2); e.m.scale.setScalar(e.s * (1 + e.lift * 0.18)); e.glow.material.opacity = 0.28 + e.lift * 0.55 + Math.sin(t * 1.5 + e.t) * 0.05; }
      if (waiting && !app.act) { waiting.rotation.z = Math.sin(t * 2.2) * 0.04; nestLight.intensity = 3 + Math.sin(t * 3) * 0.5; } else if (!app.act) nestLight.intensity = 0;
    },
  };
  h.setEgg(); return h;
}

// cracks drawn over the shell as it warms
let crackT; const cracks = () => crackT || (crackT = canvasTex(512, 512, c => { c.strokeStyle = '#fff'; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 10; const R = rng(23); const line = (x, y, a, n, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < n; i++) { a += (R() - 0.5) * 1.5; x += Math.cos(a) * 22; y += Math.sin(a) * 22; c.lineTo(x, y); if (R() < 0.3 && w > 1.5) line(x, y, a + (R() - 0.5) * 2, n >> 1, w * 0.6); c.lineWidth = w; } c.stroke(); }; for (let i = 0; i < 26; i++) line((i % 13) / 13 * 512 + R() * 30, 110 + R() * 290, R() * 6.3, 8, 4.5); }));
const SHARDS = new T.IcosahedronGeometry(0.09, 0);

// warm the egg until it bursts open; done(species) is called when the baby is out
export function hatchAct(done) {
  const pl = app.place, e = S.egg, h = pl.hatch; if (!h || !e || !h.waiting) return; const egg = h.waiting, N = h.org, at0 = app.pet.root.position.clone(), c = EGGS[e.type].look[1], s = SPECIES[e.sp], rare = RARITY[s.rarity], p = app.pet;
  const shell = new T.Mesh(egg.geometry, new T.MeshBasicMaterial({ map: cracks(), color: C(c).lerp(C('#ffffff'), 0.6).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); shell.scale.setScalar(1.012); shell.raycast = () => {}; egg.add(shell);
  const glowS = at(halo(c, 3, 0), 0, 0.7, 0); h.nest.add(glowS); let wob = 0, t = 0, burst = 0, baby = null, shards = [], told = false, ring_ = null;
  app.setAct({
    key: 'hatch', title: `Hatching the ${EGGS[e.type].name}`, hint: 'Tap the egg, or stroke it, to warm it up.', value: () => e.warm,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.35 : 1, z = burst ? 0.35 : 0; pos.set(N.x + 0.4 + Math.sin(t * 0.3) * 0.2, 1.25 + z * 0.5, N.z + (3.1 + z) * k); look.set(N.x, 0.62, N.z); },
    start() { p.root.position.set(N.x - 1.5, 0, N.z + 0.2); p.face(0.95); p.pose = 'sit'; h.select(null); },
    warm(k) { if (burst) return; e.warm = Math.min(100, e.warm + k); wob = Math.min(1.4, wob + 0.22); sfx(e.warm > 60 ? 'crack' : 'tap'); app.fx.add('spark', V.set(N.x + (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.6, N.z + 0.4), { vy: 0.8, size: 0.16, life: 1.1, color: c }); if (e.warm >= 100) this.burst(); },
    down(ev) { this.l = [ev.clientX, ev.clientY]; app.ray(ev); if (app.raycaster.intersectObject(h.nest, true).length) this.warm(10); }, up() { this.l = null; },
    move(ev) { if (!this.l) return; const d = Math.hypot(ev.clientX - this.l[0], ev.clientY - this.l[1]); this.l = [ev.clientX, ev.clientY]; if (d > 2) this.warm(Math.min(3, d * 0.05)); },
    key_() { this.warm(10); },
    burst() {
      burst = 0.001; save(); sfx('hatch'); app.flashWhite(); egg.visible = false; baby = new Pet(cleanPet({ species: e.sp, stage: 1, rad: e.rad, look: freshLook(e.sp) }), 0); baby.fit = 0.25; baby.fitTo = 1.1; baby.root.position.set(N.x, 0.22, N.z); baby.face(0.15); baby.joy = 5; pl.scene.add(baby.root);
      for (let i = 0; i < 26; i++) { const m = new T.Mesh(SHARDS, egg.material), a = Math.random() * 6.28; m.position.set(N.x + Math.cos(a) * 0.3, 0.5 + Math.random() * 0.6, N.z + Math.sin(a) * 0.3); m.scale.set(0.6 + Math.random(), 0.25, 0.6 + Math.random() * 0.8); pl.scene.add(m); shards.push({ m, v: new T.Vector3(Math.cos(a) * 2.4, 2 + Math.random() * 2.6, Math.sin(a) * 2.4), r: Math.random() * 9 }); }
      ring_ = new T.Mesh(new T.RingGeometry(0.8, 1, 64), new T.MeshBasicMaterial({ color: C(rare.color).multiplyScalar(2), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ring_.rotation.x = -Math.PI / 2; ring_.position.set(N.x, 0.2, N.z); pl.scene.add(ring_);
      for (let i = 0; i < 34; i++) app.fx.add('spark', V.set(N.x + (Math.random() - 0.5) * 0.5, 0.5 + Math.random() * 0.5, N.z), { vx: (Math.random() - 0.5) * 3.4, vz: (Math.random() - 0.5) * 3.4, vy: 0.5 + Math.random() * 2.4, g: 1.4, size: 0.24, life: 1.8, color: rare.color });
    },
    update(dt) {
      t += dt; if (!burst) e.warm = Math.min(100, e.warm + dt * 2); if (!burst && e.warm >= 100) this.burst(); wob = Math.max(0, wob - dt * 1.5); const k = e.warm / 100;
      egg.rotation.z = Math.sin(t * (14 + k * 10)) * (0.03 + 0.09 * wob) * (0.3 + k); egg.rotation.x = Math.cos(t * 11) * 0.04 * wob; egg.position.y = 0.62 + Math.abs(Math.sin(t * 9)) * 0.05 * wob * k;
      shell.material.opacity = Math.max(0, k - 0.15) * 0.95 * (0.75 + Math.sin(t * 7) * 0.25); egg.material.emissiveIntensity = 0.2 + k * 1.2; glowS.material.opacity = burst ? Math.max(0, 0.9 - burst * 0.4) : k * 0.65; glowS.material.color.set(burst ? rare.color : c); h.nestLight.color.set(burst ? rare.color : c); h.nestLight.intensity = burst ? 4 + Math.max(0, 20 - burst * 16) : 3 + k * 12; p.lookTo = 0.4;
      if (burst) { burst += dt; baby.update(dt); for (const q of shards) { q.v.y -= 9 * dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < 0.05) { q.m.position.y = 0.05; q.v.multiplyScalar(0.4); q.v.y = Math.abs(q.v.y); } q.m.rotation.x += q.r * dt * Math.min(1, q.v.length()); } ring_.scale.setScalar(1 + burst * 5); ring_.material.opacity = Math.max(0, 1 - burst * 0.9); if (burst > 0.9 && !told) { told = true; voice(e.sp); sfx('goal'); } if (burst > 2.1 && !this.over) { this.over = true; app.later(0, () => app.endAct(true)); } }
    },
    end(natural) {
      const out = !!burst; for (const q of shards) pl.scene.remove(q.m); if (ring_) { pl.scene.remove(ring_); ring_.geometry.dispose(); ring_.material.dispose(); } h.nest.remove(glowS); egg.remove(shell); egg.material.emissiveIntensity = EGGS[e.type].look[2].match(/rune|scale|galaxy|crystal|crack/) ? 1.4 : 0; egg.rotation.set(0, 0, 0);
      p.pose = 'stand'; p.root.position.copy(at0); p.face(0); save();
      if (out) { h.setEgg(); if (!told) told = true; done(() => { if (baby) { pl.scene.remove(baby.root); dispose(baby.root); baby = null; } }); }
    },
  });
}
