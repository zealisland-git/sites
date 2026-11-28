// Original models built from simple shapes: the visor-helmet fighters and every item.

import * as THREE from 'three';

const geo = {};
const G = (key, make) => geo[key] || (geo[key] = make());
const sphere = (r, w = 18, h = 14) => G(`s${r},${w},${h}`, () => new THREE.SphereGeometry(r, w, h));
const box = (x, y, z) => G(`b${x},${y},${z}`, () => new THREE.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 16) => G(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 12) => G(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
const torus = (r, t, arc = Math.PI * 2, n = 24) => G(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 8, n, arc));

const matCache = {};
export function mat(color, opts = {}) {
  const k = color + JSON.stringify(opts);
  return matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial({ color, ...opts }));
}
function mesh(g, m, x = 0, y = 0, z = 0, parent = null) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  if (parent) parent.add(o);
  return o;
}
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return c; };

// ------------------------------------------------------------------ items
// Every item is modelled with its grip at the origin and pointing up (+Y).
export function itemModel(id) {
  const g = new THREE.Group();
  const wood = mat('#8a5a3b'), steel = mat('#dfe7f2'), edge = mat('#ffffff'), gold = mat('#f2bd2e');
  switch (id) {
    case 'blade': {
      mesh(cyl(0.03, 0.03, 0.2, 8), wood, 0, 0, 0, g);
      mesh(sphere(0.045, 10, 8), gold, 0, -0.12, 0, g);
      const gd = mesh(box(0.26, 0.05, 0.08), gold, 0, 0.11, 0, g); gd.rotation.z = 0;
      mesh(box(0.1, 0.5, 0.03), steel, 0, 0.38, 0, g);
      mesh(box(0.03, 0.48, 0.045), edge, 0, 0.38, 0, g);
      const tip = mesh(cone(0.0708, 0.14, 4), steel, 0, 0.7, 0, g); tip.scale.set(1, 1, 0.3); tip.rotation.y = 0;
      break;
    }
    case 'axe': {
      mesh(cyl(0.032, 0.036, 0.75, 8), wood, 0, 0.22, 0, g);
      const h = mesh(cyl(0.2, 0.2, 0.06, 20), steel, 0.1, 0.5, 0, g); h.rotation.x = Math.PI / 2; h.scale.set(0.8, 1, 1);
      const r = mesh(torus(0.17, 0.02, Math.PI, 16), edge, 0.12, 0.5, 0, g); r.rotation.z = -Math.PI / 2;
      mesh(box(0.14, 0.12, 0.1), mat('#5b4a6b'), 0, 0.5, 0, g);
      break;
    }
    case 'pick': {
      mesh(cyl(0.03, 0.034, 0.7, 8), wood, 0, 0.2, 0, g);
      const a = mesh(torus(0.3, 0.035, Math.PI * 0.7, 14), steel, 0, 0.26, 0, g); a.rotation.z = Math.PI * 0.15;
      mesh(box(0.1, 0.1, 0.1), gold, 0, 0.55, 0, g);
      break;
    }
    case 'paddle': {
      mesh(cyl(0.035, 0.03, 0.26, 8), wood, 0, 0, 0, g);
      const d = mesh(cyl(0.24, 0.24, 0.06, 26), mat('#ff6f61'), 0, 0.36, 0, g); d.rotation.x = Math.PI / 2; d.scale.set(1, 1, 1.15);
      const r = mesh(torus(0.24, 0.03), mat('#fff1d6'), 0, 0.36, 0, g); r.scale.set(1, 1.15, 1);
      break;
    }
    case 'bow': {
      const b = mesh(torus(0.42, 0.028, Math.PI * 0.86, 24), mat('#a5673f'), 0.3, 0, 0, g); b.rotation.z = Math.PI * 0.57;
      mesh(cyl(0.042, 0.042, 0.16, 8), mat('#3d3557'), -0.12, 0, 0, g);
      const s = new THREE.Mesh(cyl(0.006, 0.006, 0.8, 4), mat('#f7f1e1')); s.position.set(0.2, 0, 0); g.add(s); g.userData.string = s;
      const ar = new THREE.Group(); ar.visible = false;
      const sh = mesh(cyl(0.012, 0.012, 0.7, 6), wood, 0, 0, 0, ar); sh.rotation.z = Math.PI / 2;
      const tp = mesh(cone(0.03, 0.08, 6), steel, -0.38, 0, 0, ar); tp.rotation.z = Math.PI / 2;
      g.add(ar); g.userData.arrow = ar;
      break;
    }
    case 'sunfruit': {
      mesh(sphere(0.14), mat('#ffb52e', { emissive: '#5c2a00' }), 0, 0.1, 0, g);
      for (let i = 0; i < 5; i++) { const a = i * 1.256; const p = mesh(sphere(0.05, 10, 8), mat('#ff8f2e'), Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12, g); p.scale.y = 1.6; }
      const l = mesh(sphere(0.07, 8, 6), mat('#5aa84c'), 0.05, 0.26, 0, g); l.scale.set(1.3, 0.3, 0.6); l.rotation.z = 0.5;
      break;
    }
    case 'healflask': case 'swiftflask': case 'venomflask': {
      const c = { healflask: '#ff5d8f', swiftflask: '#48c7ff', venomflask: '#9be03a' }[id];
      mesh(sphere(0.13), mat(c, { emissive: shade(c, 0.35) }), 0, 0.05, 0, g);
      mesh(cyl(0.05, 0.06, 0.12, 12), mat('#e9f6ff', { transparent: true, opacity: 0.8 }), 0, 0.2, 0, g);
      mesh(cyl(0.055, 0.045, 0.07, 10), wood, 0, 0.28, 0, g);
      break;
    }
    case 'bomb': {
      mesh(sphere(0.15), mat('#2f3048'), 0, 0.08, 0, g);
      const b = mesh(torus(0.15, 0.022), mat('#ff7a45'), 0, 0.08, 0, g); b.rotation.x = Math.PI / 2;
      mesh(cyl(0.04, 0.05, 0.06, 10), mat('#5b5c7d'), 0, 0.24, 0, g);
      const f = mesh(cyl(0.012, 0.012, 0.1, 6), wood, 0.02, 0.3, 0, g); f.rotation.z = -0.4;
      const sp = new THREE.Mesh(sphere(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2a8' })); sp.position.set(0.045, 0.36, 0); g.add(sp); g.userData.spark = sp;
      break;
    }
    case 'pebble': {
      const p = mesh(G('ico', () => new THREE.IcosahedronGeometry(0.1, 0)), mat('#cfd8e3', { flatShading: true }), 0, 0.06, 0, g); p.scale.y = 0.8;
      break;
    }
    case 'gust': {
      mesh(sphere(0.1), mat('#e7fbff', { emissive: '#2b7fa0' }), 0, 0.08, 0, g);
      const a = mesh(torus(0.15, 0.018), mat('#9fe4ff'), 0, 0.08, 0, g); a.rotation.x = 1.2;
      const b = mesh(torus(0.15, 0.018), mat('#ffffff'), 0, 0.08, 0, g); b.rotation.y = 1.1;
      break;
    }
    case 'block': { const b = mesh(box(0.22, 0.22, 0.22), mat('#ff7a45'), 0, 0.1, 0, g); g.userData.block = b; break; }
    case 'shield': {
      const d = mesh(cyl(0.34, 0.34, 0.06, 30), mat('#2f8f8b'), 0, 0.12, 0, g); d.rotation.x = Math.PI / 2; d.scale.set(1, 1, 1.12);
      const r = mesh(torus(0.34, 0.035, Math.PI * 2, 30), gold, 0, 0.12, 0, g); r.scale.y = 1.12;
      mesh(sphere(0.1), gold, 0, 0.12, -0.04, g);
      break;
    }
    case 'arrow': {
      const sh = mesh(cyl(0.018, 0.018, 0.75, 6), wood, 0, 0, 0, g); sh.rotation.x = Math.PI / 2;
      const t = mesh(cone(0.045, 0.12, 6), steel, 0, 0, -0.42, g); t.rotation.x = -Math.PI / 2;
      for (const a of [0, Math.PI / 2]) { const f = mesh(box(0.12, 0.012, 0.16), mat('#ff7a45'), 0, 0, 0.32, g); f.rotation.z = a; }
      break;
    }
  }
  return g;
}

// ------------------------------------------------------------------ fighters
function crestModel(kind, main, accent) {
  const g = new THREE.Group(), m = mat(accent), d = mat(main);
  if (kind === 'plume') { for (let i = 0; i < 4; i++) { const p = mesh(sphere(0.09, 10, 8), m, 0, 0.27 - Math.abs(i - 1) * 0.035, -0.06 + i * 0.11, g); p.scale.set(0.5, 1 - i * 0.08, 0.9); } }
  if (kind === 'leaf') { const s = mesh(cyl(0.015, 0.02, 0.14, 6), mat('#5aa84c'), 0, 0.33, 0, g); s.rotation.z = 0.15; for (const k of [-1, 1]) { const l = mesh(sphere(0.09, 10, 8), mat('#77c65a'), k * 0.08, 0.41, 0, g); l.scale.set(1.1, 0.35, 0.6); l.rotation.z = k * 0.5; } }
  if (kind === 'fin') { const f = mesh(cone(0.16, 0.5, 4), m, 0, 0.26, 0.1, g); f.scale.set(0.2, 1, 1); f.rotation.x = 0.75; }
  if (kind === 'ring') { const t = mesh(torus(0.22, 0.028), m, 0, 0.3, 0, g); t.rotation.x = 1.35; g.userData.spin = t; }
  if (kind === 'slab') { mesh(box(0.46, 0.09, 0.46), m, 0, 0.27, 0, g); mesh(box(0.28, 0.08, 0.28), d, 0, 0.35, 0, g); }
  if (kind === 'scope') { const c = mesh(cyl(0.085, 0.07, 0.24, 14), m, 0.2, 0.12, -0.2, g); c.rotation.x = Math.PI / 2; const e = new THREE.Mesh(sphere(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff5a5f' })); e.position.set(0.2, 0.12, -0.31); g.add(e); }
  if (kind === 'horns') for (const k of [-1, 1]) { const h = mesh(cone(0.075, 0.32, 10), m, k * 0.25, 0.25, 0, g); h.rotation.z = -k * 0.55; }
  if (kind === 'horns2') for (const k of [-1, 1]) { const h = mesh(cone(0.11, 0.34, 10), k < 0 ? m : d, k * 0.2, 0.28, 0, g); h.rotation.z = -k * 0.9; mesh(sphere(0.055, 10, 8), mat('#f7c548'), k * 0.35, 0.38, 0, g); }
  if (kind === 'halo') { const t = mesh(torus(0.2, 0.03), new THREE.MeshBasicMaterial({ color: accent }), 0, 0.43, 0, g); t.rotation.x = Math.PI / 2; g.userData.spin = null; }
  return g;
}

export function fighterModel(color, accent, crest) {
  const root = new THREE.Group();
  const main = new THREE.MeshLambertMaterial({ color }), dark = new THREE.MeshLambertMaterial({ color: shade(color, 0.45) }), acc = new THREE.MeshLambertMaterial({ color: accent });
  const visor = new THREE.MeshLambertMaterial({ color: '#191b2b' }), eyeM = new THREE.MeshBasicMaterial({ color: '#fff8d8' });
  const mats = [main, dark, acc, visor];
  const body = new THREE.Group(); root.add(body);
  // torso: a rounded pot with a belt
  const t = mesh(G('torso', () => new THREE.CapsuleGeometry(0.235, 0.24, 6, 18)), main, 0, 0.74, 0, body); t.scale.set(1.08, 1, 0.82);
  const belt = mesh(cyl(0.256, 0.25, 0.085, 20), dark, 0, 0.6, 0, body); belt.scale.z = 0.84;
  mesh(box(0.12, 0.1, 0.04), acc, 0, 0.6, -0.215, body);
  const chest = mesh(sphere(0.13), acc, 0, 0.82, -0.12, body); chest.scale.set(1, 1, 0.75);
  for (const k of [-1, 1]) { const s = mesh(sphere(0.13), dark, k * 0.285, 0.95, 0, body); s.scale.set(1, 0.75, 1); }
  // boots float below the body
  const boots = [-1, 1].map(k => { const b = new THREE.Group(); const m = mesh(sphere(0.14), dark, 0, 0, 0, b); m.scale.set(0.85, 0.8, 1.2); mesh(box(0.2, 0.05, 0.3), acc, 0, -0.1, -0.01, b); b.position.set(k * 0.15, 0.13, 0); root.add(b); return b; });
  // helmet
  const head = new THREE.Group(); head.position.y = 1.32; body.add(head);
  const dome = mesh(sphere(0.31, 24, 18), main, 0, 0.1, 0, head); dome.scale.set(1, 0.98, 1);
  const rim = mesh(cyl(0.3, 0.27, 0.1, 22), dark, 0, -0.14, 0, head); rim.rotation.y = 0;
  const vz = mesh(G('visor', () => new THREE.SphereGeometry(0.318, 22, 8, Math.PI * 1.08, Math.PI * 0.84, Math.PI * 0.4, Math.PI * 0.22)), visor, 0, 0.1, 0, head);
  vz.castShadow = false;
  const eyes = [-1, 1].map(k => { const e = new THREE.Mesh(sphere(0.045, 10, 8), eyeM); e.position.set(k * 0.1, 0.065, -0.305); e.scale.set(0.8, 1.25, 0.4); head.add(e); return e; });
  const cr = crestModel(crest, color, accent); cr.position.y = 0.1; head.add(cr);
  // floating hands
  const hands = [-1, 1].map(k => { const h = new THREE.Group(); mesh(sphere(0.115), acc, 0, 0, 0, h); const c = mesh(cyl(0.085, 0.1, 0.08, 14), dark, 0, 0.02, 0.08, h); c.rotation.x = Math.PI / 2; h.position.set(k * 0.4, 0.72, -0.12); body.add(h); return h; });
  const grip = new THREE.Group(); hands[1].add(grip); grip.position.set(0, 0.02, -0.06);
  const offGrip = new THREE.Group(); hands[0].add(offGrip); offGrip.position.set(0, 0, -0.1);
  return { root, body, head, hands, boots, grip, offGrip, eyes, mats, crest: cr, heldId: null, offId: null };
}

export function setHeld(view, id) {
  if (view.heldId === id) return;
  view.heldId = id;
  view.grip.clear();
  view.item = null;
  if (!id) return;
  const m = itemModel(id);
  if (id === 'bow') { m.rotation.set(0, Math.PI / 2, 0); m.position.set(0, 0, -0.05); } else if (id === 'shield') m.rotation.set(0, 0, 0);
  else m.rotation.set(-1.15, 0, 0);
  view.grip.add(m);
  view.item = m;
}
export function setOffhand(view, id) {
  if (view.offId === id) return;
  view.offId = id; view.offGrip.clear();
  if (id) { const m = itemModel(id); m.position.y = -0.12; view.offGrip.add(m); }
}

// Pose a fighter from its state. t = seconds, a = blend between ticks.
export function poseFighter(view, f, a, t) {
  const { body, head, hands, boots } = view;
  const amt = f.walkAmt, w = f.walk * 1.0, sneak = f.sneaking ? 1 : 0;
  const sw = Math.sin(w) * amt, breathe = Math.sin(t * 2.4 + f.id) * 0.012;
  body.position.y = breathe + Math.abs(Math.cos(w)) * 0.05 * amt - sneak * 0.16;
  body.rotation.x = (f.sprinting ? -0.16 : 0) * amt - sneak * 0.35;
  head.rotation.x = f.pitch * 0.85 + sneak * 0.35;
  boots.forEach((b, i) => {
    const s = i ? sw : -sw;
    b.position.z = s * 0.3; b.position.y = 0.13 + Math.max(0, (i ? Math.cos(w) : -Math.cos(w))) * 0.13 * amt + (f.onGround ? 0 : 0.05);
    b.rotation.x = s * 0.5;
  });
  const swing = f.swingT < 7 ? Math.sin(Math.min(1, (f.swingT + a) / 7) * Math.PI) : 0;
  const R = hands[1], L = hands[0];
  R.position.set(0.4, 0.76 + sw * 0.1, -0.16 - sw * 0.12); R.rotation.set(0, 0, 0);
  L.position.set(-0.4, 0.74 - sw * 0.1, -0.1 + sw * 0.12); L.rotation.set(0, 0, 0);
  if (swing) { R.position.x -= swing * 0.3; R.position.y += swing * 0.22; R.position.z -= swing * 0.42; R.rotation.x = -swing * 0.9; R.rotation.z = swing * 0.5; }
  if (f.useKind === 'bow') { R.position.set(0.1, 1.08, -0.5); L.position.set(0.12, 1.06, -0.2 + Math.min(1, f.useT / 20) * 0.06); R.rotation.x = f.pitch; } else if (f.useKind === 'food') { R.position.set(0.1, 1.12 + Math.sin(t * 24) * 0.03, -0.42); R.rotation.x = 0.6; } else if (f.useKind === 'shield') { L.position.set(-0.12, 0.86, -0.46); L.rotation.y = -0.15; }
  if (view.item && view.item.userData.arrow) view.item.userData.arrow.visible = f.useKind === 'bow';
  if (view.crest.userData.spin) view.crest.userData.spin.rotation.z = t * 3;
  const blink = Math.sin(t * 0.9 + f.id * 7) > 0.985 ? 0.1 : 1;
  for (const e of view.eyes) e.scale.y = 1.25 * blink;
  const hurt = f.hurtT > 0 ? 0.55 * f.hurtT / 10 : 0;
  for (const m of view.mats) m.emissive.setRGB(hurt, hurt * 0.12, hurt * 0.08);
}
