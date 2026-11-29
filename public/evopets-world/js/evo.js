// Evolution: auras, glowing marks, horns, wings, halos and everything else that makes a pet look powerful.
import T from './three.js';
import { ball, cone, tor, cyl, star, crescent, grp, at, rot, sc, ring, glow, canvasTex, rng } from './build.js';
import { U, NOISE, surf, phone } from './gfx.js';
import { project, furGeo } from './anatomy.js';

export const MARK = { veins: 1, stars: 2, flame: 3, runes: 4, bolts: 5, swirls: 6, waves: 7, cracks: 8, moons: 9 };
export const AURA_K = [0, 0.4, 0.55, 0.7, 0.85, 1.0, 1.0], AURA_R = [0, 0.055, 0.075, 0.095, 0.12, 0.145, 0.19], LIGHT_K = [0, 0.9, 1.6, 2.4, 3.4, 4.6, 9], MARK_K = [0, 0, 0.75, 1, 1.2, 1.4, 0.55];
const C = c => new T.Color(c), sat = (c, k) => c.offsetHSL(0, k, -k * 0.4), WHITE = C('#ffffff');
export const auraColor = (evo, stage) => C(evo.aura).lerp(WHITE, stage >= 7 ? 0.62 : 0);
// The aura takes its colour from the fur the pet has right now, so a new colour at the salon means a new aura.
const HUES = [[14, 'Ruby'], [38, 'Amber'], [64, 'Golden'], [165, 'Emerald'], [200, 'Aqua'], [250, 'Sapphire'], [292, 'Violet'], [345, 'Rose'], [361, 'Ruby']];
export function furAura(fur) {
  const q = { h: 0, s: 0, l: 0 }; C(fur).getHSL(q, T.SRGBColorSpace); const deg = q.h * 360, chroma = q.s * (1 - Math.abs(2 * q.l - 1));
  if (chroma < 0.17) return q.l > 0.72 ? { color: '#f2f5ff', name: 'Pearl' } : q.l < 0.3 ? { color: '#8f7fe0', name: 'Midnight' } : { color: '#bfd2ea', name: 'Silver' };
  const c = new T.Color().setHSL(q.h, Math.max(0.78, Math.min(1, q.s + 0.3)), 0.6, T.SRGBColorSpace); return { color: '#' + c.getHexString(), name: HUES.find(x => deg <= x[0])[1] };
}
U.px = U.px || { value: 900 };

// ---- aura: thin shells of rising light around the whole body -----------------------------
function auraMaterial(u) {
  const m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.BackSide, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aS; uniform float uTime, uBase, uR, uUp; varying float vS; varying vec3 vP, vAn, vAv; ${NOISE}`)
      .replace('#include <begin_vertex>', 'float n1 = vn(vec3(position.x * 7., position.y * 5. - uTime * 2.2, position.z * 7.)); vec3 transformed = position + normal * (uBase + aS * uR * (.4 + n1 * 1.2)); transformed.y += aS * aS * uUp * (.2 + n1 * 1.6); vS = aS; vP = position;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvAn = transformedNormal; vAv = -mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uC1, uC2; uniform float uTime, uAK; varying float vS; varying vec3 vP, vAn, vAv; ${NOISE}`)
      .replace('#include <map_fragment>', `float f = vn(vP * vec3(9., 6., 9.) - vec3(0., uTime * 2.4, 0.)) * .62 + vn(vP * vec3(22., 14., 22.) - vec3(0., uTime * 4., 0.)) * .38;
      float nv = abs(dot(normalize(vAn), normalize(vAv))); float a = smoothstep(vS * .74 - .08, vS * .74 + .4, f) * (1. - vS * .85) * smoothstep(0., .45, nv) * smoothstep(.97, .6, nv) * uAK; a = min(a, 1.);
      vec3 ac = mix(uC2, uC1, smoothstep(0., .6, vS)); diffuseColor = vec4(ac * a, a * .5);`)
      .replace('#include <premultiplied_alpha_fragment>', '');
  };
  m.customProgramCacheKey = () => 'aura'; return m;
}
export const softTex = canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.5)'); g.addColorStop(0.5, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
let runeT; export const runeTex = () => runeT || (runeT = canvasTex(512, 512, c => {
  c.translate(256, 256); c.strokeStyle = c.fillStyle = '#fff'; const R = rng(41); c.shadowColor = '#fff'; c.shadowBlur = 8;
  for (const [r, w] of [[236, 5], [214, 2], [160, 3], [108, 2]]) { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  for (let i = 0; i < 24; i++) { c.save(); c.rotate(i / 24 * 6.283); c.translate(0, -187); c.lineWidth = 3.5; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo((R() - 0.5) * 20, (R() - 0.5) * 34); c.lineTo((R() - 0.5) * 20, (R() - 0.5) * 34); } c.stroke(); c.restore(); }
  c.lineWidth = 2.5; for (const k of [0, 1]) { c.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * 6.283 + k * Math.PI / 3 - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 160, Math.sin(a) * 160); } c.stroke(); }
  for (let i = 0; i < 48; i++) { c.save(); c.rotate(i / 48 * 6.283); c.fillRect(-1.5, -232, 3, i % 4 ? 8 : 16); c.restore(); }
}));
const softMat = (c, o, map = softTex) => new T.SpriteMaterial({ map, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false });
// tiny lights rising around the pet, moved entirely on the graphics card
export function motes(n, c1, c2, r, h, size = 0.05, speed = 0.28) {
  const g = new T.BufferGeometry(), a = new Float32Array(n * 4), R = rng(n * 7 + 3); for (let i = 0; i < n; i++) { a[i * 4] = R() * 6.283; a[i * 4 + 1] = 0.45 + R() * 0.75; a[i * 4 + 2] = R(); a[i * 4 + 3] = 0.5 + R(); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aO', new T.BufferAttribute(a, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: U.time, uPx: U.px, c1: { value: C(c1) }, c2: { value: C(c2) }, r: { value: r }, h: { value: h }, sz: { value: size }, sp: { value: speed }, k: { value: 1 } },
    vertexShader: 'attribute vec4 aO; uniform float uTime, uPx, r, h, sz, sp; varying float vT; void main(){ float t = fract(uTime * sp * aO.w + aO.z); float an = aO.x + uTime * .5 + t * 1.8; vec3 p = vec3(cos(an) * r * aO.y, t * h, sin(an) * r * aO.y); vec4 mv = modelViewMatrix * vec4(p, 1.); vT = t; float s = length(vec3(modelMatrix[1])); gl_PointSize = sz * s * aO.w * uPx / -mv.z * (1. - t * .6); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c1, c2; uniform float k; varying float vT; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) * sin(3.1416 * vT); gl_FragColor = vec4(mix(c1, c2, vT) * 1.7, a * k); }' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.raycast = () => {}; return p;
}
// flame: crossed sheets with a moving, tattered edge
const flames = new Map(), FG = new T.PlaneGeometry(1, 1, 1, 1); FG.translate(0, 0.5, 0); FG.userData.shared = true;
export function flameMat(c1, c2) {
  const k = c1 + c2; if (flames.has(k)) return flames.get(k);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: U.time, c1: { value: C(c1) }, c2: { value: C(c2) } },
    vertexShader: 'varying vec2 vUv; varying float vSeed; uniform float uTime; void main(){ vUv = uv; vec3 wp = (modelMatrix * vec4(0., 0., 0., 1.)).xyz; vSeed = fract(dot(modelMatrix[2].xyz, vec3(3.1, 7.7, 1.3))) * 9.; vec3 p = position; p.x += sin(uTime * 5. + vSeed + p.y * 3.) * .1 * p.y * p.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec2 vUv; varying float vSeed; uniform float uTime; uniform vec3 c1, c2; ${NOISE} void main(){ vec2 q = vec2((vUv.x - .5) * 2., vUv.y); float n = vn(vec3(q.x * 2.2, q.y * 2.6 - uTime * 2.1, vSeed)) * .65 + vn(vec3(q.x * 5., q.y * 5. - uTime * 3.4, vSeed + 4.)) * .35; float w = (1. - q.y) * (.45 + .6 * smoothstep(0., .25, q.y)) + .02; float e = abs(q.x) / w; float a = smoothstep(1., .25, e + (n - .5) * 1.5 * (.4 + q.y)) * smoothstep(1., .55, q.y + (n - .5) * .5) * smoothstep(0., .12, q.y); vec3 c = mix(c2, c1, smoothstep(.0, .75, q.y + e * .35)); gl_FragColor = vec4(c * 1.5, a * .85); }` });
  m.userData.shared = true; flames.set(k, m); return m;
}
export const flame = (c, w, h, x = 0, y = 0, z = 0, n = 2) => { const g = new T.Group(), m = flameMat(c, '#ffffff'); for (let i = 0; i < n; i++) { const p = new T.Mesh(FG, m); p.scale.set(w, h, 1); p.rotation.y = i / n * Math.PI + 0.4; p.raycast = () => {}; g.add(p); } return at(g, x, y, z); };
// shared glowing crystal and light-blade materials
const mats = new Map(), keep = (k, f) => { let m = mats.get(k); if (!m) { m = f(); m.userData.shared = true; mats.set(k, m); } return m; };
export const crystal = (c, i = 0.9) => keep('cr' + c + i, () => new T.MeshStandardMaterial({ color: C(c).lerp(WHITE, 0.35), emissive: C(c), emissiveIntensity: i, roughness: 0.1, metalness: 0.05, flatShading: true, envMapIntensity: 1.6 }));
export const light = (c, o = 0.8) => keep('li' + c + o, () => new T.MeshBasicMaterial({ color: C(c).multiplyScalar(1.5), transparent: true, opacity: o, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
const gold = () => surf('grain', '#d8a53f', { metalness: 0.95, roughness: 0.24, bump: 0.004, emissive: '#5a3400', emissiveIntensity: 0.35 }), ivory = () => surf('grain', '#e9dfc9', { roughness: 0.4, bump: 0.006, scale: 2 }), hornM = () => surf('bark', '#8a7358', { scale: 5, bump: 0.02, roughness: 0.6 });

// a tapering curved horn, with optional ridges
export function horn(pts, r0, r1, m, o = {}) {
  const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n = o.n || 18, s = o.sides || 9, f = cv.computeFrenetFrames(n), pos = [], idx = [], nor = [], v = new T.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPointAt(t), r = (r0 + (r1 - r0) * Math.pow(t, o.pow || 0.9)) * (o.ridge ? 1 + Math.sin(t * o.ridge) * 0.1 : 1); for (let j = 0; j <= s; j++) { const a = j / s * 6.283, tw = o.twist ? 1 + 0.2 * Math.cos(2 * (a + t * o.twist)) : 1; v.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)); pos.push(p.x + v.x * r * tw, p.y + v.y * r * tw, p.z + v.z * r * tw); nor.push(v.x, v.y, v.z); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) { const a = i * (s + 1) + j, b = a + s + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.computeVertexNormals(); const k = new T.Mesh(g, m); k.castShadow = true; return k;
}
const shard = (m, r, h, x = 0, y = 0, z = 0) => { const k = new T.Mesh(SHARD, m); k.scale.set(r, h, r); k.position.set(x, y, z); k.castShadow = true; return k; };
const SHARD = new T.CylinderGeometry(0, 1, 1, 5, 1); SHARD.translate(0, 0.5, 0); SHARD.userData.shared = true; const OCT = new T.OctahedronGeometry(1, 0), ROCK = new T.DodecahedronGeometry(1, 0); OCT.userData.shared = ROCK.userData.shared = true;
const gem = (m, a, b, c, x, y, z) => { const k = new T.Mesh(OCT, m); k.scale.set(a, b, c); k.position.set(x, y, z); return k; };

// horns that some animals simply have
export function naturalHorns(kind, H, stage, put, add, mt) {
  const k = [0, 0.3, 0.55, 0.85, 1, 1.12, 1.3][stage - 1]; if (k < 0.2) return; const m = mt || hornM();
  for (const s of [-1, 1]) {
    const p = put([s * H * 0.42, H * 0.86, -H * 0.1]), q = (...a) => a.map(([x, y, z]) => [p[0] + s * x * k, p[1] + y * k, p[2] + z * k]);
    if (kind === 'goat') add(horn(q([0, -0.02, 0], [0.02, 0.12, -0.03], [0.05, 0.24, -0.13], [0.07, 0.27, -0.28]), 0.034 * k, 0.006, m, { ridge: 70 }));
    if (kind === 'cow') add(horn(q([0.02, -0.03, 0], [0.12, 0.0, 0.02], [0.17, 0.09, 0.05], [0.15, 0.17, 0.07]), 0.034 * k, 0.005, m));
    if (kind === 'antler') antler(add, q, k, m, stage >= 5 ? 3 : 2);
    if (kind === 'ossicone') { add(horn(q([0, -0.02, 0], [0.01, 0.08, -0.02], [0.015, 0.15, -0.05]), 0.03 * k, 0.026 * k, m, { n: 8 })); add(at(ball(0.036 * k, '#2b201a', 0, 0, 0), p[0] + s * 0.015 * k, p[1] + 0.155 * k, p[2] - 0.05 * k)); }
  }
}
function antler(add, q, k, m, tines, r = 0.02) { add(horn(q([0, -0.02, 0], [0.06, 0.16, -0.06], [0.16, 0.34, -0.05], [0.15, 0.54, 0.06]), r * k, 0.006, m)); const T1 = [[[0.04, 0.12, -0.05], [0.06, 0.2, 0.06], [0.05, 0.27, 0.12]], [[0.12, 0.28, -0.06], [0.2, 0.36, 0.03], [0.22, 0.46, 0.08]], [[0.16, 0.36, -0.05], [0.2, 0.44, -0.12], [0.2, 0.54, -0.16]], [[0.16, 0.45, 0.0], [0.24, 0.52, 0.02], [0.3, 0.62, 0.04]], [[0.09, 0.22, -0.06], [0.14, 0.26, -0.14], [0.16, 0.34, -0.2]]]; for (const t of T1.slice(0, tines)) add(horn(q(...t), r * 0.75 * k, 0.005, m, { n: 8, sides: 6 })); }

// ---- evolution parts ---------------------------------------------------------------------
export const kitOf = (evo, stage) => { const k = {}; for (let s = 4; s <= stage; s++) for (const e of evo.kit[s - 4]) { const [a, b] = e.split(':'); k[a] = b ?? true; } return k; };
const ORB = {
  shard: (m, c) => gem(m, 0.035, 0.075, 0.035, 0, 0, 0), orb: (m, c) => grp(ball(0.036, glow(c, 0.75), 0, 0, 0), glowDot(c, 0.16)), star: (m, c) => grp(star(0.055, 0.014, glow(c, 2.2), 0, 0, 0), glowDot(c, 0.16)), petal: (m, c) => rot(ball(0.055, light(c, 0.9), 0, 0, 0, 1.2, 0.18, 0.65), 0.6, 0, 0.5), leaf: (m, c) => rot(ball(0.06, glow(c, 1.1), 0, 0, 0, 1.35, 0.12, 0.55), 0.5, 0.4, 0.5), drop: (m, c) => grp(ball(0.04, new T.MeshPhysicalMaterial({ color: c, roughness: 0.03, emissive: c, emissiveIntensity: 0.5, envMapIntensity: 1.8 }), 0, 0, 0, 1, 1.25, 1)), coin: () => rot(cyl(0.055, 0.055, 0.014, gold(), 0, 0, 0, 24), Math.PI / 2, 0, 0), snow: (m, c) => grp(...[0, 1, 2].map(i => rot(gem(m, 0.07, 0.009, 0.009, 0, 0, 0), 0, 0, i * Math.PI / 3)), glowDot(c, 0.16)), rock: () => { const k = new T.Mesh(ROCK, lavaRock()); k.scale.set(0.07, 0.055, 0.06); return k; }, flame: (m, c) => grp(flame(c, 0.13, 0.22, 0, -0.07, 0), glowDot(c, 0.22)),
};
let dim = 1; // Evo pets are big and bright already, so their small lights are softer
const glowDot = (c, s) => { const k = new T.Sprite(softMat(c, 0.7 * dim)); k.scale.setScalar(s * (0.35 + 0.65 * dim)); k.raycast = () => {}; return k; };
const lavaRock = () => keep('lava', () => { const m = new T.MeshStandardMaterial({ color: '#4a3c34', roughness: 0.9, flatShading: true, emissive: '#ff6a1a', emissiveIntensity: 0.12 }); return m; });
// an energy streamer that ripples behind the shoulders
function ribbon(c, len, w, a, seed) {
  const g = new T.PlaneGeometry(1, 1, 26, 1), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: U.time, c: { value: C(c) }, L: { value: len }, W: { value: w }, a: { value: a }, sd: { value: seed } },
    vertexShader: 'uniform float uTime, L, W, a, sd; varying vec2 vUv; void main(){ vUv = uv; float t = uv.x; float wv = uTime * 2.4 + sd - t * 5.; vec3 p = vec3(sin(a) * t * L * .55, t * L * (.62 - t * .3) * cos(a * .7) + sin(wv) * .11 * t, -t * L * .75); p += vec3(cos(wv * .8) * .1 * t, 0., 0.); float ww = W * (1. - t * .75) * (.75 + .25 * sin(wv * 1.3)); p += vec3(cos(a) * .7, .7, .2) * (uv.y - .5) * ww; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform vec3 c; uniform float uTime, sd; varying vec2 vUv; void main(){ float e = 1. - abs(vUv.y - .5) * 2.; float a = smoothstep(0., .6, e) * pow(1. - vUv.x, 1.2) * (.6 + .4 * sin(vUv.x * 14. - uTime * 5. + sd)); gl_FragColor = vec4(mix(c, vec3(1.), pow(e, 3.) * .6) * 1.5, a * .8); }' });
  const k = new T.Mesh(g, m); k.frustumCulled = false; k.raycast = () => {}; return k;
}
function energyWing(s, c, k) { // blades of light fanned like a wing
  const g = new T.Group(), sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.09, 0.32, 0, 1); sh.quadraticCurveTo(-0.07, 0.3, 0, 0); const geo = new T.ShapeGeometry(sh, 8);
  for (let i = 0; i < 6; i++) { const L = [0.62, 0.86, 1.0, 0.92, 0.72, 0.5][i], a = new T.Mesh(geo, light(c, 0.55)), b = new T.Mesh(geo, light('#ffffff', 0.5)); a.scale.set(L * 1.2, L, 1); b.scale.set(L * 0.5, L * 0.92, 1); b.position.z = 0.004; const f = grp(a, b); f.rotation.z = -s * (0.25 + i * 0.3); f.position.set(s * (0.03 + i * 0.022), 0.05 - i * 0.035, -i * 0.02); f.rotation.x = -0.2; g.add(f); }
  g.scale.setScalar(k); return g;
}
function sunHalo(c, r) { const g = grp(tor(r, r * 0.028, glow(c, 2.2)), tor(r * 0.8, r * 0.014, glow(c, 1.6))), m = crystal(c, 1.5); ring(16, (a, i) => { const k = shard(m, r * 0.05, r * (i % 2 ? 0.26 : 0.48), Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, 0); k.rotation.z = a - Math.PI / 2; g.add(k); }); g.traverse(o => { o.castShadow = false; }); return g; }

// Adds everything a pet of this level wears from its own evolution. Returns moving pieces for Pet.update().
export function buildEvo(p, b, A, d, evo, wings) {
  dim = d.stage >= 7 ? 0.5 : d.stage === 6 ? 0.75 : 1;
  const st = d.stage, K = kitOf(evo, st), k = [0, 0, 0, 0.72, 0.86, 1, 1.15][st - 1] || 0, col = auraColor(evo, st), c = '#' + col.getHexString(), c0 = evo.aura, B = p.bones, hd = A.hd, H = A.H, head = B.head, rest = n => A.B.find(q => q.n === n).p, loc = (n, q) => { const r = rest(n); return [q[0] - r[0], q[1] - r[1], q[2] - r[2]]; }, put = (n, q, o) => { o.position.set(...loc(n, q)); B[n].add(o); return o; };
  const moving = [], out = { moving, orbit: null, ruff: 0, gal: 0, tip: 0 }, cm = crystal(c0, st >= 7 ? 1.05 : 0.85), full = !p.thumb;
  if (K.mane) { out.ruff = st >= 7 ? +K.mane * 0.16 : +K.mane; out.tip = st >= 7 ? 0.6 : 0.45; } // at Evo the breed's own coat should show
  if (K.galaxy) out.gal = st >= 7 ? 0.3 : st === 6 ? 0.75 : 0.5;
  if (K.brow) { const q = project(A.P, [0, hd[1] + H * 0.46, hd[2] + H * 0.95], 0.006); if (K.brow === 'moon') put('head', q, rot(crescent(0.04 * H / 0.17, 0.012, glow(c0, 1.5), 0, 0, 0), -0.55, 0, -Math.PI / 2 + 0.3)); else { put('head', q, rot(gem(cm, H * 0.13, H * 0.22, H * 0.1, 0, 0, 0), -0.5, 0, 0)); } if (full) put('head', [q[0], q[1], q[2] + 0.03], glowDot(c0, H * 0.75)); }
  if (K.horns) {
    const at2 = v => { const q = project(A.P, [v[0], hd[1] + v[1], hd[2] + v[2]], -0.01); return loc('head', q); }, add = m => head.add(m), e = k * H / 0.16, kind = K.horns;
    const mt = /Big|titan|bull/.test(kind) ? (evo.el === 'earth' ? hornM() : crystal(c, 0.7)) : kind === 'ram' ? hornM() : cm;
    if (kind === 'crest') for (let i = -2; i <= 2; i++) { const q = at2([i * H * 0.24, H * 0.85, -H * (0.15 + Math.abs(i) * 0.12)]), m = shard(cm, 0.026 * e, (0.26 - Math.abs(i) * 0.055) * e, ...q); m.rotation.set(-0.45, 0, -i * 0.24); head.add(m); }
    else if (kind === 'uni') { const q = project(A.P, [0, hd[1] + H * 0.62, hd[2] + H * 0.7], -0.01), l = loc('head', q), L = 0.36 * e; head.add(horn([[l[0], l[1], l[2]], [l[0], l[1] + L * 0.4, l[2] + L * 0.22], [l[0], l[1] + L * 0.85, l[2] + L * 0.5]], 0.034 * e, 0.003, st >= 7 ? crystal(c, 1.1) : cm, { twist: 20, sides: 14, n: 40 })); if (full) head.add(at(glowDot(c, 0.22 * e), l[0], l[1] + L * 0.85, l[2] + L * 0.5)); }
    else for (const s of [-1, 1]) {
      const p0 = at2([s * H * 0.46, H * 0.82, -H * 0.12]), q = (...a) => a.map(([x, y, z]) => [p0[0] + s * x * e, p0[1] + y * e, p0[2] + z * e]);
      if (kind === 'spike') add(horn(q([0, -0.02, 0], [0.05, 0.12, -0.02], [0.08, 0.24, -0.08], [0.06, 0.36, -0.1]), 0.036 * e, 0.004, cm, { sides: 5, n: 8 }));
      if (kind === 'antler') antler(add, q, e * 0.8, cm, 3);
      if (kind === 'antlerBig') { antler(add, q, e * 1.35, mt, 5, 0.021); if (full) for (const v of [[0.15, 0.54, 0.06], [0.22, 0.46, 0.08], [0.2, 0.54, -0.16], [0.3, 0.62, 0.04], [0.05, 0.27, 0.12]]) head.add(at(glowDot(c, 0.2 * e), p0[0] + s * v[0] * e * 1.35, p0[1] + v[1] * e * 1.35, p0[2] + v[2] * e * 1.35)); }
      if (kind === 'ram' || kind === 'ramBig') { const w = kind === 'ramBig' ? 1.5 : 1, pts = []; for (let i = 0; i <= 12; i++) { const a = -0.5 + i * 0.42, r = (0.13 - i * 0.0065) * w; pts.push([p0[0] + s * (0.02 + i * 0.011 * w) * e, p0[1] - 0.06 * w * e + Math.cos(a) * r * e, p0[2] - 0.02 - Math.sin(a) * r * e]); } add(horn(pts, 0.042 * w * e, 0.008, kind === 'ramBig' ? gold() : mt, { n: 48, sides: 12, ridge: 110, pow: 1.2 })); }
      if (kind === 'titan') { add(horn(q([0, -0.02, 0], [0.06, 0.16, -0.04], [0.16, 0.34, -0.18], [0.24, 0.34, -0.42], [0.26, 0.2, -0.56]), 0.062 * e, 0.01, hornM(), { ridge: 90, n: 30, sides: 12 })); add(horn(q([0.005, 0.0, 0.012], [0.065, 0.17, -0.025], [0.17, 0.355, -0.18], [0.25, 0.35, -0.42]), 0.05 * e, 0.006, light(c0, 0.28), { n: 24 })); }
      if (kind === 'bull') add(horn(q([0.02, -0.04, 0], [0.2, 0.0, 0.02], [0.36, 0.16, 0.08], [0.33, 0.36, 0.12]), 0.05 * e, 0.006, mt, { n: 24 }));
    }
  }
  if (K.tusks) { const e = k * (A.S.tusks ? 1.15 : 0.8), big = st >= 7 ? 1.6 : 1, m = st >= 7 ? crystal(c, 0.55) : ivory(); for (const s of [-1, 1]) { const down = p.d.species === 'tiger', x = A.s2 * 0.62, p0 = loc('head', [s * x, A.tip[1] - A.s2 * 0.45, A.tip[2] - A.s2 * 0.25]), q = (...a) => a.map(([u, v, w]) => [p0[0] + s * u * e * big, p0[1] + v * e * big, p0[2] + w * e * big]); head.add(horn(down ? q([0, 0.02, 0], [0.005, -0.08, 0.02], [0.0, -0.16, 0.0]) : A.S.tusks ? q([0.02, 0.03, -0.04], [0.08, -0.1, 0.12], [0.11, -0.1, 0.3], [0.09, 0.02, 0.42]) : q([0, 0, 0], [0.03, 0.02, 0.05], [0.04, 0.09, 0.08], [0.03, 0.16, 0.07]), (A.S.tusks ? 0.032 : 0.019) * e * big, 0.004, m, { n: 14 })); } }
  // along the back
  if (K.spine) {
    const kind = K.spine, n = kind === 'flame' ? 6 : kind === 'rock' ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, bell = Math.sin(Math.PI * (0.18 + t * 0.72)), bone = A.bird ? (t < 0.5 ? 'body' : 'hips') : t < 0.36 ? 'body' : t < 0.68 ? 'spine' : 'hips', q = A.bird ? project(A.P, [0, A.cy + A.cr * 0.7 - t * (A.cy - A.hy + A.cr), -0.6], 0) : project(A.P, [0, A.cy + 0.7, A.cz + A.cr * 0.7 - t * (A.cz - A.hz + A.cr + A.hr * 0.8)], 0), tilt = A.bird ? -1.7 - t * 0.2 : -0.55 + (0.5 - t) * 0.5, e = k * A.cr / 0.2;
      if (kind === 'crystal') { const m = shard(cm, 0.032 * e * (0.7 + bell * 0.6), 0.24 * e * bell, ...loc(bone, q)); m.rotation.set(tilt, i, (i % 2 ? 1 : -1) * 0.14); B[bone].add(m); if (st >= 6) for (const s of [-1, 1]) { const m2 = shard(cm, 0.02 * e, 0.13 * e * bell, ...loc(bone, [s * 0.06 * e, q[1] - 0.012, q[2]])); m2.rotation.set(tilt, i, -s * 0.6); B[bone].add(m2); } }
      if (kind === 'plate') for (const s of [-1, 0, 1]) { const m = cone(0.08, 0.2, gold(), 0, 0, 0, 4); m.scale.set(0.42 * e, (s ? 0.55 : 0.95) * e * (0.6 + bell * 0.5), e); m.position.set(...loc(bone, [s * A.cr * 0.42, q[1] + (s ? -A.cr * 0.1 : 0.03), q[2]])); m.rotation.set(tilt, 0, -s * 0.6); B[bone].add(m); }
      if (kind === 'rock') { const m = new T.Mesh(ROCK, lavaRock()); m.scale.set(0.07 * e, 0.12 * e * bell, 0.075 * e); m.position.set(...loc(bone, [((i % 2) - 0.5) * 0.06, q[1] + 0.03 * e, q[2]])); m.rotation.set(i, i * 2, 0.2); m.castShadow = true; B[bone].add(m); if (full) put(bone, [0, q[1] + 0.02, q[2]], glowDot(c0, 0.22 * e)); }
      if (kind === 'flame' && full) { const f = flame(c0, 0.26 * e, 0.46 * e * (0.6 + bell * 0.6), ...loc(bone, [0, q[1] - 0.05, q[2]]), 2); f.rotation.x = A.bird ? -0.9 : -0.35; B[bone].add(f); }
    }
  }
  // tail tips
  if (K.tail && A.ends) A.ends.forEach(({ n, p: q }, i) => {
    const e = k * (i ? 0.8 : 1), kind = K.tail; let o;
    if (kind === 'flame') o = full ? grp(flame(c0, 0.34 * e, 0.6 * e, 0, -0.16 * e, 0, 3), glowDot(c0, 0.75 * e)) : flame(c0, 0.34 * e, 0.6 * e, 0, -0.16 * e, 0, 2);
    if (kind === 'star') o = grp(star(0.1 * e, 0.025, glow(c, 2), 0, 0.02, 0), glowDot(c, 0.5 * e));
    if (kind === 'bolt') { const s = new T.Shape(); [[0, 0.22], [0.09, 0.02], [0.03, 0.02], [0.08, -0.2], [-0.06, 0.04], [0, 0.04], [-0.05, 0.22]].forEach(([x, y], j) => s[j ? 'lineTo' : 'moveTo'](x * e, y * e)); o = grp(rot(new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), glow(c, 1.8)), 0, Math.PI / 2, 0), glowDot(c, 0.5 * e)); }
    if (kind === 'leaf') o = grp(...ring(6, a => rot(ball(0.09 * e, glow(c0, 0.8), Math.cos(a) * 0.08 * e, 0.02, Math.sin(a) * 0.08 * e, 1.3, 0.15, 0.6), 0, -a, 0.5)));
    if (o) put(n, q, o);
  });
  if (K.cuffs) for (const [n, y] of [['fpL', 0.9], ['fpR', 0.9], ['hkL', 0.9], ['hkR', 0.9]]) { const r = rest(n), x = A.legR * 1.02, yy = A.bird ? A.leg * 0.3 : Math.max(A.pr * 1.25, r[1] * 0.75); if (A.bird && n[0] === 'f') continue; const t = tor(x + A.fur * 0.2, A.legR * 0.13, glow(c, 2), ...loc(n, [r[0], yy, r[2] + (n[0] === 'h' ? 0.015 : 0.0)])); t.rotation.x = Math.PI / 2; t.castShadow = false; B[n].add(t); if (full && /fire|sun|earth/.test(evo.el)) B[n].add(flame(c0, A.legR * 4.2, A.legR * 5, ...loc(n, [r[0], yy - A.legR * 0.8, r[2]]), 3)); }
  if (K.halo) {
    const kind = K.halo;
    if (kind === 'ring') { const r = H * 0.85, o = grp(tor(r, r * 0.035, glow(c, 2.4)), tor(r * 0.86, r * 0.012, glow(c, 1.6))); o.traverse(m => { m.castShadow = false; }); o.rotation.x = Math.PI / 2 - 0.16; const g = grp(o); put('head', [0, b.top[1] + H * (K.horns ? 1.05 : 0.62), hd[2] - H * 0.25], g); moving.push({ o: o, s: 0.5, ax: 'z' }); }
    if (kind === 'sun') { const o = sunHalo(c, H * 1.7); put('neck', [0, hd[1] + H * 0.25, hd[2] - H * 1.25], grp(o)); moving.push({ o, s: 0.18, ax: 'z' }); if (full) put('neck', [0, hd[1] + H * 0.25, hd[2] - H * 1.3], glowDot(c0, H * 6)); }
    if (kind === 'rune') { const r = (A.bird ? 0.55 : 0.62) * (A.hd[1] / 1.0), o = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: runeTex(), color: col.clone().multiplyScalar(1.5), transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); o.raycast = () => {}; const g = grp(o); g.position.set(0, A.hd[1] * 0.92, A.cz - A.cr * 1.1); p.bob.add(g); moving.push({ o, s: -0.25, ax: 'z' }); }
  }
  if (K.orbit) { const o = new T.Group(), n = [0, 0, 0, 3, 4, 6, 9][st - 1] || 3; o.position.y = A.bird ? A.cy : A.cy + 0.04; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = Math.max(0.62, A.BL * 0.82) * (1 + (i % 3) * 0.08), m = (ORB[K.orbit] || ORB.orb)(cm, c0); m.scale.multiplyScalar((0.75 + (i % 3) * 0.22) * (st >= 7 ? 0.8 : k)); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.userData.spin = 0.6 + (i % 4) * 0.4; o.add(m); } p.bob.add(o); out.orbit = o; }
  if (K.ribbons && full) { const n = +K.ribbons, hue = evo.el === 'rainbow'; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (n > 3 ? 0.5 : 0.75), cc = hue ? '#' + C('#ff4a6a').offsetHSL(i / n, 0, 0.08).getHexString() : i % 2 ? '#' + col.clone().lerp(WHITE, 0.5).getHexString() : c; const rb = ribbon(cc, (0.95 + (i % 2) * 0.25) * k * (0.6 + A.hd[1] * 0.5), 0.16 * k, a, i * 1.9); B.body.add(at(rb, Math.sin(a) * A.cr * 0.5, b.back[1] - rest('body')[1] - 0.02, b.back[2] - rest('body')[2])); } }
  const wingAt = f => { for (const s of [-1, 1]) { const g = f(s); g.position.set(s * A.cr * 0.45, b.back[1] - rest('body')[1] - A.cr * 0.15, b.back[2] - rest('body')[2]); B.body.add(g); p.flaps.push({ g, s, a: 0.2 }); } }, we = k * A.cr / 0.19;
  if (K.wings === 'energy') wingAt(s => energyWing(s, c0, 0.95 * we)); if (K.wings === 'feather') wingAt(s => wings.feather(s, '#e8ecff', '#ffffff', 0.92 * we, c0)); if (K.wings === 'leaf') wingAt(s => wings.petal(s, c0, '#8a3a0a', 0.8 * we));
  if (K.fins) { for (const s of [-1, 1]) { const f = wings.petal(s, c0, '#0f3a6a', 0.34 * we); f.position.set(...loc('head', [s * H * 0.9, hd[1], hd[2] - H * 0.2])); head.add(f); p.flaps.push({ g: f, s, a: 0.12 }); } const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.1, 0.24, -0.16, 0.34); sh.quadraticCurveTo(-0.14, 0.12, -0.34, 0); const m = new T.Mesh(new T.ShapeGeometry(sh, 10), light(c0, 0.75)); m.rotation.y = -Math.PI / 2; m.scale.setScalar(we); put('spine', project(A.P, [0, A.cy + 0.6, (A.cz + A.hz) / 2 + 0.12], -0.03), m); }
  if (K.lotus) { const o = new T.Group(); for (const [n, r, t] of [[8, 0.12, 0.35], [6, 0.08, 0.8], [4, 0.045, 1.15]]) ring(n, a => { const f = ball(r, light(c, 0.8), 0, 0, 0, 0.45, 0.14, 1); f.geometry.userData.shared = true; const g = grp(at(f, 0, 0, r * 0.8)); g.rotation.set(-t, a, 0, 'YXZ'); o.add(g); }); o.add(glowDot(c, 0.4)); o.scale.setScalar(k * H / 0.16); put('head', [0, b.top[1] + 0.01, hd[2] - H * 0.15], o); }
  if (K.bigwings) for (const f of p.flaps) if (f.dragon) f.g.scale.multiplyScalar(1.55);
  return out;
}

// the aura itself plus its glow, motes, ground ring and light
export function buildAura(p, b, A, d, evo, bind) {
  const st = d.stage, rad = d.rad ? 0.35 : 0, k = Math.max(AURA_K[st - 1], rad); if (!k) return null;
  const c1 = auraColor(evo, st), c2 = c1.clone().lerp(WHITE, st >= 7 ? 0.8 : 0.25), u = { uTime: U.time, uBase: { value: A.fur * 0.55 + 0.004 }, uR: { value: AURA_R[st - 1] || 0.05 }, uUp: { value: (AURA_R[st - 1] || 0.05) * 1.7 }, uC1: { value: sat(c1.clone(), st >= 7 ? 0 : 0.15).multiplyScalar(st >= 7 ? 1.5 : 1.35) }, uC2: { value: c2.multiplyScalar(st >= 7 ? 2 : 1.5) }, uAK: { value: 0 } }, n = p.lod ? (st >= 7 ? 4 : 3) : phone ? 4 : Math.min(8, 3 + st);
  const g = new T.Group(); p.bob.add(g); const m = new T.SkinnedMesh(furGeo(b, n), auraMaterial(u)); bind(m); m.castShadow = m.receiveShadow = false; m.renderOrder = 3;
  const hgt = A.hd[1] + A.H, sp = new T.Sprite(softMat(c1, st >= 7 ? 0.34 : 0.08 + k * 0.14)); sp.position.y = hgt * 0.48; sp.scale.setScalar(hgt * (st >= 7 ? 2.7 : 2.0)); sp.raycast = () => {}; g.add(sp);
  let ring_ = null;
  let mt = null, stars = null; if (!p.thumb && st >= 2) { mt = motes((p.lod ? 0.6 : 1) * [0, 24, 34, 44, 56, 70, 100][st - 1] | 0, c1, '#ffffff', Math.max(0.42, A.BL * 0.6), hgt * 1.15, st >= 7 ? 0.05 : 0.036); g.add(mt); stars = new T.Group(); stars.position.y = hgt * 0.62; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, r = Math.max(0.5, A.BL * 0.72), o = grp(star(0.05, 0.014, glow('#ffe9a8', 2), 0, 0, 0), glowDot('#ffe9a8', 0.2)); o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); o.visible = false; stars.add(o); } g.add(stars); }
  if (!p.thumb && st >= 5) { ring_ = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: st >= 6 ? runeTex() : softTex, color: c1.clone().multiplyScalar(st >= 7 ? 1.4 : 1), transparent: true, opacity: st >= 7 ? 0.75 : 0.45, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 })); ring_.rotation.x = -Math.PI / 2; ring_.position.y = 0.025; ring_.scale.setScalar(Math.max(1.2, A.BL * 1.9) * (st >= 7 ? 1.15 : 1)); ring_.renderOrder = 1; ring_.raycast = () => {}; p.root.add(ring_); }
  return { u, k: k * 2.6 / n, sprite: sp, so: sp.material.opacity, ring: ring_, color: c1, stage: st, motes: mt, stars, c1: u.uC1.value.clone(), rose: C('#ff7ab0').multiplyScalar(1.5), up: u.uUp.value, r: u.uR.value };
}
