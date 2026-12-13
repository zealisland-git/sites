// Evo powers: one per animal, used with the Power button (or Q) once a pet is Evo.
import T from './three.js';
import { app } from './app.js';
import { S, pet, team, petById, stat, save, earn, fillNeeds, HOLD } from './state.js';
import { SPECIES, POWERS, NEEDS, LEVELS } from './data.js';
import { cyl, tor, ball, box, grp, at, rot, sc, ring, glow, star, clamp, damp, dispose } from './build.js';
import { U, NOISE, surf } from './gfx.js';
import { M, bush } from './arch.js';
import { heightAt } from './land.js';
import { softTex, runeTex, auraColor, flame, crystal } from './evo.js';
import { sfx, voice } from './audio.js';

const V = new T.Vector3(), W = new T.Vector3(), C = c => new T.Color(c);
const ready = new Map(); // when each pet's power is ready again
export const pw = { on: null, t: 0, y: 0, speed: 1, fly: false, pickups: [], sky: null };
export const powerOf = (p = pet()) => p && p.stage >= 7 ? { ...SPECIES[p.species].evo.power, ...POWERS[SPECIES[p.species].evo.power.kind] } : null;
export const coolLeft = (id = pet().id) => Math.max(0, ((ready.get(id) || 0) - performance.now()) / 1000);
// pets out with you that have a power of their own, besides the one in front
export const powerTeam = () => team().filter(p => p.stage >= 7);
let who = null; // the pet whose power is running
const caster = () => who || pet();
const OUT = { dash: 1, leap: 1, blink: 1, fly: 1, nova: 1, treasure: 1 };

// ---- short-lived effect meshes ------------------------------------------------------------
const live = [];
function fxMesh(o, life, f, scene = app.place.scene) { scene.add(o); live.push({ o, life, t: 0, f, scene }); return o; }
const add = (c, o = 1, map) => new T.MeshBasicMaterial({ color: C(c).multiplyScalar(1.7), map: map || null, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
export function shock(pos, c, size = 7, life = 0.9) {
  const g = new T.RingGeometry(0.94, 1, 96), m = new T.Mesh(g, add(c)); m.rotation.x = -Math.PI / 2; m.position.copy(pos).y += 0.08; fxMesh(m, life, k => { m.scale.setScalar(0.3 + (1 - (1 - k) ** 3) * size); m.material.opacity = (1 - k) ** 1.5; });
  const r = new T.Mesh(new T.PlaneGeometry(1, 1), add(c, 0.8, runeTex())); r.rotation.x = -Math.PI / 2; r.position.copy(pos).y += 0.05; fxMesh(r, life * 1.3, k => { r.scale.setScalar(1 + (1 - (1 - k) ** 2) * size * 0.9); r.rotation.z = k * 1.4; r.material.opacity = 0.7 * (1 - k); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.position.copy(pos).y += 0.8; fxMesh(s, 0.5, k => { s.scale.setScalar(2 + k * 6); s.material.opacity = 1 - k; });
}
function beam(pos, c, h = 14, life = 1.2, w = 0.8) { const g = new T.CylinderGeometry(w * 0.5, w, h, 24, 1, true); g.translate(0, h / 2, 0); const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: C(c) }, k: { value: 1 }, uTime: U.time }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vUv; uniform vec3 c; uniform float k, uTime; ${NOISE} void main(){ float n = vn(vec3(vUv.x * 14., vUv.y * 5. - uTime * 3., 1.)); gl_FragColor = vec4(c * 1.6, pow(1. - vUv.y, 1.3) * (.35 + .65 * n) * k); }` })); m.position.copy(pos); fxMesh(m, life, k => { m.material.uniforms.k.value = Math.sin(Math.min(1, k * 1.15) * Math.PI); }); return m; }
function spray(pos, c, n = 24, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = (o.r || 0.5) * Math.sqrt(Math.random()), v = o.v || 2.4; app.fx.add(o.kind || 'glow', V.set(pos.x + Math.cos(a) * r, pos.y + 0.2 + Math.random() * (o.h || 1.2), pos.z + Math.sin(a) * r), { vx: Math.cos(a) * v * Math.random(), vz: Math.sin(a) * v * Math.random(), vy: (o.vy ?? 1.2) * Math.random(), g: o.g || 0, size: (o.size || 0.28) * (0.6 + Math.random() * 0.8), life: (o.life || 1.2) * (0.6 + Math.random() * 0.6), color: i % 3 ? c : '#ffffff', sway: o.sway || 0.2 }); } }
// after-images of light behind a fast pet
let trailT = 0;
function trail(c, el) { const q = app.pet.root.position, h = 0.9 * app.pet.size; app.fx.add('glow', V.set(q.x + (Math.random() - 0.5) * 0.4, q.y + 0.15 + Math.random() * h, q.z + (Math.random() - 0.5) * 0.4), { vy: /fire|sun/.test(el) ? 1.2 : 0.2, size: 0.5 + Math.random() * 0.5, life: 0.7, color: Math.random() < 0.3 ? '#ffffff' : c }); if (/water|wave/.test(el)) app.fx.add('drop', V.set(q.x, q.y + 0.2, q.z), { vx: (Math.random() - 0.5) * 4, vz: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 2, g: 8, size: 0.16, life: 0.7 }); if (/ice/.test(el)) { const m = new T.Mesh(new T.CircleGeometry(0.5 + Math.random() * 0.4, 7), ICE); m.rotation.set(-Math.PI / 2, 0, Math.random() * 6); m.position.set(q.x, 0.03 + Math.random() * 0.01, q.z); fxMesh(m, 2.4, k => { m.scale.setScalar(Math.min(1, k * 6) * (1 - Math.max(0, k - 0.6) * 2.4)); }); } if (/storm|star/.test(el) && Math.random() < 0.5) app.fx.add('spark', V.set(q.x, q.y + Math.random() * h, q.z), { vx: (Math.random() - 0.5) * 5, vz: (Math.random() - 0.5) * 5, vy: Math.random() * 2, size: 0.25, life: 0.4, color: c }); }
const ICE = new T.MeshStandardMaterial({ color: '#bfeaff', roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#4ab8ff', emissiveIntensity: 0.2 }); ICE.userData.shared = true;

// ---- coins to pick up ----------------------------------------------------------------------
const coinG = new T.CylinderGeometry(0.2, 0.2, 0.06, 24); coinG.rotateX(Math.PI / 2); coinG.userData.shared = true;
const coinM = () => surf('grain', '#e0aa3f', { metalness: 0.9, roughness: 0.25, bump: 0.004, emissive: '#7a4a00', emissiveIntensity: 0.6 });
function dropCoins(pos, n, r, worth) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * 0.4, d = r * (0.45 + Math.random() * 0.55), to = new T.Vector3(pos.x + Math.cos(a) * d, 0, pos.z + Math.sin(a) * d); app.town.collide(to, 0.2); const m = new T.Mesh(coinG, coinM()); m.castShadow = true; m.position.copy(pos); app.town.scene.add(m); pw.pickups.push({ m, from: pos.clone(), to, t: -i * 0.03, worth, life: 40 }); } }
function treasure(pos, worth) { const c = auraColor(app.pet.evo, 7).getStyle(), g = grp(box(0.9, 0.5, 0.6, M.plank('#7a5230'), 0, 0.25, 0, 0.02), rot(cyl(0.3, 0.3, 0.9, M.plank('#8a6038'), 0, 0.5, 0, 20), 0, 0, Math.PI / 2), ...[-0.32, 0, 0.32].map(x => box(0.08, 0.54, 0.64, M.brass(), x, 0.26, 0, 0.01)), box(0.16, 0.2, 0.1, M.brass(), 0, 0.46, 0.32, 0.02)); g.position.copy(pos).y = -0.9; app.town.scene.add(g); const b = beam(pos, app.pet.evo.aura, 22, 75, 0.7); pw.pickups.push({ m: g, chest: true, to: pos.clone(), t: 0, worth, life: 75, beam: b }); }
export function updatePickups(dt) {
  const q = app.pet && app.place === app.town ? app.pet.root.position : null;
  for (const c of [...pw.pickups]) {
    c.t += dt; c.life -= dt; let gone = c.life <= 0;
    if (c.chest) { c.m.position.y = -0.62 + Math.sin(c.t * 2) * 0.03; if (q && c.m.position.distanceTo(W.set(q.x, c.m.position.y, q.z)) < 1.7 && app.pet.root.position.y < 1) { gone = true; app.pet.joy = 2; sfx('goal'); shock(c.to, '#ffd27a', 4); dropCoins(V.set(c.to.x, 0.6, c.to.z).clone(), 9, 1.8, Math.round(c.worth / 9)); app.say('You found buried treasure!', 'goal'); } }
    else { const k = clamp(c.t / 0.7, 0, 1); if (c.t > 0) { c.m.position.lerpVectors(c.from, c.to, k); c.m.position.y = 0.35 + Math.sin(k * Math.PI) * 1.8 + (k >= 1 ? Math.sin(c.t * 2.4) * 0.07 : 0); } c.m.rotation.y += dt * 3; if (q && k >= 1) { const d = Math.hypot(q.x - c.m.position.x, q.z - c.m.position.z); if (d < 2.4) { c.to.lerp(V.set(q.x, 0, q.z), Math.min(1, dt * 7)); c.m.position.x = c.to.x; c.m.position.z = c.to.z; } if (d < 0.7) { gone = true; earn(c.worth, 'power'); sfx('star'); } } }
    if (gone) { app.town.scene.remove(c.m); if (c.beam) { const l = live.find(x => x.o === c.beam); if (l) l.t = l.life; } pw.pickups.splice(pw.pickups.indexOf(c), 1); }
  }
}

// ---- using it ------------------------------------------------------------------------------
// what the needs powers fill: some animals are good at two needs, the others do all four
const GIVES = { koala: ['sleep', 'love'], deer: ['food', 'love'], giraffe: ['food', 'love'] }, SKYGIVES = { night: 'sleep', rain: 'bath' };
export const powerFills = sp => { const k = SPECIES[sp].evo.power.kind; return k === 'heal' ? GIVES[sp] || Object.keys(NEEDS) : k === 'sky' ? [SKYGIVES[SPECIES[sp].sky] || 'love'] : k === 'calm' ? Object.keys(NEEDS) : null; };
const mins = `${HOLD / 60} minutes`, named = l => (l.length > 3 ? 'Every need' : l.map(k => NEEDS[k].name).join(' and '));
export function usePower(id) {
  const Q = id ? petById(id) : pet(), P = powerOf(Q); if (app.act || app.frozen) return; if (!P) { app.noPower && app.noPower(); return; } if (app.place.key === 'isle') { app.vipTempt('power'); return; } if (pw.on) { app.say('One power at a time!'); return; }
  if (coolLeft(Q.id) > 0) { app.say(`${P.name} will be ready in ${Math.ceil(coolLeft(Q.id))} s.`); sfx('no'); return; }
  if (OUT[P.kind] && app.place !== app.town) { app.say(`Go outside to use ${P.name}.`); sfx('no'); return; }
  // the leader moves; the look and the sound come from the pet whose power it is
  const p = app.pet, f = Q === pet() ? null : (app.team || []).find(x => x.id === Q.id), m = f ? f.p : p, sp = SPECIES[Q.species], evo = m.evo, c = evo.aura, el = evo.el, q = m.root.position; who = Q; ready.set(Q.id, performance.now() + P.cool * 1000);
  m.surge = 1.6; m.roar = 1; if (f) { p.surge = 1; beam(q.clone(), c, 7, 0.8, 0.7); } voice(Q.species); sfx('power'); app.say(f ? `${Q.name}: ${P.name}!` : `${P.name}!`, 'power'); stat('powers'); app.target = null; app.autoEnter = null; shock(q.clone(), c, 4, 0.7);
  ({ dash, leap, blink, fly, nova, treasure: hunt, heal, sky, calm })[P.kind](p, c, el, sp); save();
}
const start = (kind, life, f, end) => { pw.on = { kind, life, t: 0, f, end }; };
function dash(p, c, el) { start('dash', 5, () => { pw.speed = 2.7; p.surge = Math.max(p.surge, 0.9); trail(c, el); trail(c, el); if (caster() === pet() && (el === 'fire' || el === 'storm' && pet().species === 'hamster')) p.bob.rotation.y += 0.5; }, () => { pw.speed = 1; shock(p.root.position, c, 3, 0.6); }); if (caster() === pet() && ['hamster', 'redpanda'].includes(pet().species)) pw.on.spin = true; }
function leap(p, c, el) { const from = p.root.position.clone(), d = new T.Vector3(Math.sin(p.root.rotation.y), 0, Math.cos(p.root.rotation.y)), to = from.clone().addScaledVector(d, 13); app.town.collide(to); spray(from, c, 26, { vy: 2 }); start('leap', 1.5, k => { p.root.position.lerpVectors(from, to, k); pw.y = Math.sin(k * Math.PI) * 6.2; p.hop = 0.5; trail(c, el); }, () => { pw.y = 0; p.hop = 0; app.town.collide(p.root.position); shock(p.root.position, c, 8, 1); spray(p.root.position, c, 30, { v: 4, vy: 1.5 }); sfx('boom'); app.shake = 0.5; }); }
function blink(p, c, el) { const from = p.root.position.clone(), d = new T.Vector3(Math.sin(p.root.rotation.y), 0, Math.cos(p.root.rotation.y)), to = from.clone().addScaledVector(d, 9); app.town.collide(to); sfx('zap'); spray(from, c, 30, { v: 3 }); beam(from, c, 9, 0.6, 1); if (el === 'storm') bolt(from, to, c); p.burn = 1; start('blink', 0.42, k => { p.burn = k < 0.5 ? k * 2 : 2 - k * 2; p.fit = k < 0.5 ? 1 - k * 1.8 : (k - 0.5) * 1.8 + 0.1; if (k > 0.5 && !pw.on.moved) { pw.on.moved = true; p.root.position.copy(to); } }, () => { p.burn = 0; p.fit = 1; p.root.position.copy(to); shock(to, c, 5, 0.7); spray(to, c, 30, { v: 3 }); beam(to, c, 11, 0.7, 1); }); }
function bolt(a, b, c) { for (let j = 0; j < 3; j++) { const pts = [], n = 9; for (let i = 0; i <= n; i++) pts.push(new T.Vector3().lerpVectors(a, b, i / n).add(new T.Vector3((Math.random() - 0.5) * (i % n ? 1.4 : 0), 0.8 + (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * (i % n ? 1.4 : 0)))); const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 40, 0.05, 5), add(j ? c : '#ffffff')); fxMesh(m, 0.5 + j * 0.1, k => { m.material.opacity = (1 - k) * (Math.random() > 0.3 ? 1 : 0.3); }); } }
function fly(p, c, el) { p.flying = true; pw.fly = true; start('fly', 13, (k, dt) => { pw.y = damp(pw.y, k > 0.93 ? 0.6 : 3.6 + Math.sin(app.time * 1.6) * 0.25, 1.7, dt); pw.speed = 1.75; trailT -= dt; if (trailT < 0) { trailT = 0.05; trail(c, el); } if (el === 'cloud') app.fx.add('smoke', V.set(p.root.position.x + (Math.random() - 0.5), p.root.position.y - 0.1, p.root.position.z + (Math.random() - 0.5)), { vy: -0.2, size: 1.4, life: 0.9 }); }, () => { p.flying = false; pw.fly = false; pw.speed = 1; pw.y = 0; app.town.collide(p.root.position); shock(p.root.position, c, 4); }); app.say('Walk to steer. You can fly over anything!'); }
function nova(p, c, el) { p.roar = 1.6; sfx('boom'); app.shake = 0.7; const q = p.root.position.clone(); for (let i = 0; i < 3; i++) setTimeout(() => app.place === app.town && shock(q, i % 2 ? '#ffffff' : c, 8 + i * 2, 1.1), i * 160); spray(q, c, 40, { v: 5, vy: 2.4, r: 1 }); if (el === 'earth') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, m = new T.Mesh(new T.DodecahedronGeometry(0.35 + Math.random() * 0.35), M.stone('#6d6052')); m.position.set(q.x + Math.cos(a) * 2.4, -0.6, q.z + Math.sin(a) * 2.4); m.castShadow = true; fxMesh(m, 2.4, k => { m.position.y = -0.6 + Math.sin(Math.min(1, k * 2.4) * Math.PI / 2) * 0.8 - Math.max(0, k - 0.7) * 3; }); } if (el === 'crystal') for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28, m = new T.Mesh(new T.OctahedronGeometry(0.14), crystal(c, 1.2)); m.scale.y = 3; m.rotation.z = Math.PI / 2; m.rotation.y = -a; fxMesh(m, 1, k => { m.position.set(q.x + Math.cos(a) * (1 + k * 8), 0.8, q.z + Math.sin(a) * (1 + k * 8)); m.material = m.material; m.scale.setScalar(1 - k); }); } dropCoins(V.set(q.x, 1, q.z).clone(), 14, 5.5, 4); app.say('Coins! Run and grab them.', 'coin'); start('nova', 0.8, () => {}, () => {}); }
function hunt(p, c, el) { const q = p.root.position, to = new T.Vector3(); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, r = 10 + Math.random() * 24; to.set(q.x + Math.cos(a) * r, 0, q.z + Math.sin(a) * r); const b = to.clone(); app.town.collide(to, 0.8); if (to.distanceTo(b) < 0.3 && to.distanceTo(q) > 9) break; } treasure(to, 72); spray(q, c, 20, { vy: 2 }); start('treasure', 1.6, k => { V.lerpVectors(q, to, k); for (let i = 0; i < 2; i++) app.fx.add('glow', W.set(V.x + (Math.random() - 0.5), 0.6 + Math.sin(k * 9) * 0.3 + Math.random() * 0.5, V.z + (Math.random() - 0.5)), { vy: 0.3, size: 0.5, life: 1.8, color: c }); }, () => {}); app.say('Follow the beam of light to the treasure!'); }
function heal(p, c, el, sp) {
  const give = powerFills(caster().species); fillNeeds(give); p.mud = 0;
  const q = p.root.position.clone(); beam(q, c, 10, 2.2, 1.6); spray(q, c, 40, { vy: 1.4, r: 1.6, life: 2.2 }); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = 0.8 + Math.random() * 2.2, s = 0.5 + Math.random() * 0.6, f = el === 'sand' ? (i % 3 ? bush(0, 0, 0, 1) : sc(cyl(0.4, 0.4, 0.03, new T.MeshStandardMaterial({ color: '#2f8a9a', roughness: 0.05 }), 0, 0.02, 0), 1)) : el === 'dream' ? star(0.1, 0.03, glow(c, 1.6), 0, 0.4, 0) : grp(cyl(0.012, 0.014, 0.4, '#5f8a3a', 0, 0.2, 0, 6), ...ring(6, b => ball(0.06, glow(i % 2 ? c : '#ffd0e0', 0.7), Math.cos(b) * 0.07, 0.4, Math.sin(b) * 0.07, 1, 0.4, 1))); f.position.set(q.x + Math.cos(a) * r, 0, q.z + Math.sin(a) * r); fxMesh(f, 4, k => f.scale.setScalar(s * Math.min(1, k * 4) * (1 - Math.max(0, k - 0.75) * 4))); }
  app.say(`${named(give)} ${give.length > 1 && give.length < 4 ? 'are' : 'is'} full, and ${give.length > 1 && give.length < 4 ? 'stay' : 'stays'} full for ${mins}!`, 'goal'); start('heal', 1.2, () => {}, () => {});
}
function sky(p, c, el, sp) { const mode = sp.sky, k = SKYGIVES[mode] || 'love'; fillNeeds([k]); p.roar = 2; pw.sky = { mode, t: 60 }; beam(p.root.position.clone(), c, 26, 2, 1.4); app.say(`${mode === 'night' ? 'Night falls.' : mode === 'rain' ? 'Here comes the rain!' : 'The sky is dancing.'} ${NEEDS[k].name} is full, and stays full for ${mins}!`, 'goal'); start('sky', 1.2, () => {}, () => {}); }
let bubble = null;
function calm(p, c) { S.calm = Date.now() + HOLD * 1000; shock(p.root.position.clone(), c, 6); spray(p.root.position, c, 30, { life: 2 }); app.say(`No need drops for ${mins}!`, 'goal'); start('calm', 1, () => {}, () => {}); }

const auroraM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uTime: U.time, k: { value: 0 } }, vertexShader: 'varying vec2 vUv; uniform float uTime; void main(){ vUv = uv; vec3 p = position; p.z += sin(p.x * .05 + uTime * .25) * 9. + sin(p.x * .12 - uTime * .4) * 3.; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: `varying vec2 vUv; uniform float uTime, k; ${NOISE} void main(){ float n = vn(vec3(vUv.x * 26. + uTime * .3, vUv.y * .8, uTime * .25)) * .7 + vn(vec3(vUv.x * 70., vUv.y * 2., uTime * .5)) * .3; float a = pow(1. - vUv.y, 1.6) * smoothstep(0., .12, vUv.y) * smoothstep(.25, .8, n) * smoothstep(0., .12, vUv.x) * smoothstep(1., .88, vUv.x); vec3 c = mix(vec3(.15, 1., .55), vec3(.55, .25, 1.), smoothstep(.15, .8, vUv.y + vn(vec3(vUv.x * 5., 1., uTime * .1)) * .3)); gl_FragColor = vec4(c * 1.5, a * k * .85); }` }); auroraM.userData.shared = true;
let aurora = null;
export function updatePowers(dt) {
  const p = app.pet;
  for (const l of [...live]) { l.t += dt; const k = l.t / l.life; if (k >= 1) { l.scene.remove(l.o); dispose(l.o); live.splice(live.indexOf(l), 1); } else l.f(k); }
  if (pw.on) { const o = pw.on; o.t += dt; const leave = app.place !== app.town && OUT[o.kind]; if (o.t >= o.life || leave) { pw.on = null; o.end(); pw.speed = 1; if (leave) { pw.y = 0; pw.fly = false; p.flying = false; } } else { o.f(o.t / o.life, dt); if (o.spin) p.bob.rotation.y = o.t * 22; } }
  if (p && !app.act && (app.place === app.town || pw.y)) p.root.position.y = pw.y + (app.place === app.town ? heightAt(p.root.position.x, p.root.position.z) : 0);
  updatePickups(dt);
  // calm bubble
  const on = Date.now() < S.calm && p; if (on && !bubble) { bubble = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: U.time, c: { value: C('#7fe0c8') } }, vertexShader: 'varying vec3 n, v, q; void main(){ n = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.); v = normalize(-m.xyz); q = position; gl_Position = projectionMatrix * m; }', fragmentShader: `varying vec3 n, v, q; uniform vec3 c; uniform float uTime; ${NOISE} void main(){ float f = pow(1. - abs(dot(n, v)), 2.6); float w = smoothstep(.06, 0., abs(fract(q.y * 3. - uTime * .3 + vn(q * 3.) * .4) - .5)); gl_FragColor = vec4(c * 1.4, f * .7 + w * .08); }` })); bubble.raycast = () => {}; bubble.geometry.userData.shared = bubble.material.userData.shared = true; }
  if (bubble) { if (on) { if (bubble.parent !== p.root) p.root.add(bubble); bubble.material.uniforms.c.value.set(p.evo.aura); const s = p.A.hd[1] * 0.78; bubble.position.set(0, p.A.hd[1] * 0.55, 0); bubble.scale.setScalar(s); } else if (bubble.parent) bubble.parent.remove(bubble); }
  // sky powers
  if (pw.sky) { pw.sky.t -= dt; if (pw.sky.t <= 0) pw.sky = null; } const au = pw.sky && pw.sky.mode === 'aurora'; auroraM.uniforms.k.value = damp(auroraM.uniforms.k.value, au ? 1 : 0, 0.8, dt);
  if (au && !aurora) { aurora = grp(...[[0, 24, -120, 1], [-30, 30, -140, 0.9], [40, 20, -105, 0.8]].map(([x, y, z, s]) => { const m = new T.Mesh(new T.PlaneGeometry(240, 46, 90, 1), auroraM); m.position.set(x, y + 10, z); m.scale.setScalar(s); m.raycast = () => {}; return m; })); app.town.scene.add(aurora); } if (aurora) aurora.visible = auroraM.uniforms.k.value > 0.01;
}
