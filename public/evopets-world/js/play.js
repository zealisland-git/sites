// Things you do together: cuddle, bath, sleep, eating, evolving, and the three school games.
// An "act" takes over the camera and pointer until it ends.
import T from './three.js';
import { app } from './app.js';
import { S, pet, finishNeed, stat, save, evolve, classPay, gotSkin } from './state.js';
import { skinName, rarOf, isMystery } from './skins.js';
import { RARITY, SKILLS, FURN, FOODS, CAFE, STAGES, SPECIES, LEVELS } from './data.js';
import { cleanPet, evoLook } from './pet.js';
import { more } from './gear.js';
import { breedName } from './breeds.js';
import { runeTex, softTex, auraColor } from './evo.js';
import { shock } from './powers.js';
import { ball, cyl, box, cone, star, tor, cap, heart, grp, at, rot, sc, ring, mat, glow, rng, clamp, damp, canvasTex, dispose } from './build.js';
import { FOOD, pizza } from './models.js';
import { U, surf, skyAt, phone } from './gfx.js';
import { M, leafMat, leafDepth, canopy, bush, grass } from './arch.js';
import { sfx, voice, pad } from './audio.js';

const V = new T.Vector3(), V2 = new T.Vector3();
const front = (dist, up, lookUp) => ({ cam(pos, look) { const p = app.pet.root.position, a = innerWidth / innerHeight, k = a < 0.8 ? 1.2 : 1, s = app.pet.size; pos.set(p.x + 0.35 * s, p.y + up * s, p.z + dist * s * k); look.set(p.x, p.y + lookUp * s, p.z); } });
const rayPet = e => { app.ray(e); return app.raycaster.intersectObject(app.pet.root, true).length > 0; };
const done = (k, r, text) => { if (r.coins) app.say(`${text} +${r.coins} coins`, 'coin'); else app.say(text); };

// ---- cuddle ----------------------------------------------------------------------
export function cuddle() {
  const p = app.pet, N = pet().needs, from = N.love; let beat = 0, idle = 0, down = null, ended = false;
  app.setAct({
    key: 'love', title: 'Cuddle time', hint: 'Stroke your pet with your finger or mouse.', value: () => N.love,
    ...front(2.75, 0.95, 0.66),
    start() { p.face(0); p.pose = 'sit'; voice(pet().species); },
    down(e) { down = [e.clientX, e.clientY]; this.move(e); }, up() { down = null; },
    move(e) {
      if (!down) return; const d = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = [e.clientX, e.clientY];
      if (rayPet(e)) this.stroke(Math.min(40, d + 2), app.raycaster.ray.at(3, V));
    },
    key_() { this.stroke(30, p.headPos(V)); },
    stroke(d) { idle = 0; p.joy = 0.6; N.love = Math.min(100, N.love + d * 0.055); beat += d; if (beat > 90) { beat = 0; p.headPos(V); V.x += (Math.random() - 0.5) * 0.7; V.y += 0.1; V.z += 0.3; app.fx.add('heart', V, { vy: 0.35, size: 0.22, sway: 0.15, life: 2 }); sfx(Math.random() < 0.3 ? 'purr' : 'heart'); } if (N.love >= 100 && !ended) { ended = true; app.fx.burst('heart', p.headPos(V), 14, { vy: 0.6, life: 2 }); app.later(1.4, () => app.endAct()); } },
    update() { },
    end() { p.pose = 'stand'; const r = finishNeed('love', from, N.love); if (N.love - from > 3) { stat('cuddles'); done('love', r, N.love >= 99 ? `${pet().name} feels completely loved!` : `${pet().name} loved that.`); } save(); },
  });
}

// ---- bath ------------------------------------------------------------------------
export async function bath(extra) {
  await app.goTo('home');
  const p = app.pet, home = app.place, N = pet().needs, from = N.bath, t = home.spots.tub, rate = FURN[S.placed.tub].rate; let mult = 1, ended = false, foam = 0;
  if (extra === 'soap' && S.supplies.soap > 0) { S.supplies.soap--; mult = 2; }
  if (extra === 'bomb' && S.supplies.bomb > 0) { S.supplies.bomb--; N.bath = Math.max(N.bath, N.bath + (100 - N.bath) / 2); }
  app.setAct({
    key: 'bath', title: 'Bath time', hint: 'Scrub the mud off: rub all over your pet.', value: () => N.bath,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(t[0] - 0.5, 1.9, t[2] + 3.5 * k); look.set(t[0], 0.95, t[2]); },
    start() {
      p.fit = p.fitTo = Math.min(1, 1.15 / (p.size / p.fit));
      p.root.position.set(t[0], { bucket: 0.71, clawfoot: 0.86, spa: 0.77, marblepool: 0.77 }[S.placed.tub] - 0.36 * p.size, t[2] - 0.1); p.face(-0.15); p.pose = 'sit'; p.mud = clamp((100 - from) / 100, 0.15, 1); p.wetTo = 1; sfx('splash'); app.fx.burst('drop', V.set(t[0], 0.9, t[2]), 14, { vy: 2, g: 7, size: 0.12 });
    },
    down(e) { this.on = true; this.lx = e.clientX; this.ly = e.clientY; }, up() { this.on = false; },
    move(e) { if (!this.on) return; const d = Math.hypot(e.clientX - this.lx, e.clientY - this.ly); this.lx = e.clientX; this.ly = e.clientY; if (rayPet(e)) this.scrub(Math.min(50, d), app.raycaster.intersectObject(app.pet.root, true)[0].point); },
    key_() { this.scrub(45, p.headPos(V)); },
    scrub(d, pt) { N.bath = Math.min(100, N.bath + d * 0.045 * rate); foam += d; p.joy = 0.3; if (foam > 34) { foam = 0; V2.copy(pt); V2.z += 0.25; app.fx.add('bubble', V2, { vy: 0.7, size: 0.14 + Math.random() * 0.22, sway: 0.3, life: 1.8 }); if (Math.random() < 0.6) sfx('bubble'); } },
    update(dt) {
      N.bath = Math.min(100, N.bath + 1.6 * dt); const k = clamp((N.bath - from) / Math.max(1, 100 - from), 0, 1);
      p.mud = clamp((100 - from) / 100, 0.15, 1) * (1 - k);
      if (N.bath >= 100 && !ended) { ended = true; p.shake = 0.8; sfx('splash'); app.fx.burst('drop', p.headPos(V), 40, { vy: 2.4, g: 7, spread: 4, size: 0.09 }); app.later(0.8, () => { app.fx.burst('spark', p.headPos(V), 12, { vy: 1.4 }); sfx('star'); }); app.later(1.5, () => app.endAct()); }
    },
    end() { p.mud = 0; p.wetTo = 0; p.pose = 'stand'; app.fitPet(); p.root.position.copy(home.stand); const r = finishNeed('bath', from, N.bath, mult); if (N.bath - from > 3) { stat('baths'); done('bath', r, N.bath >= 99 ? 'Squeaky clean!' : 'A bit cleaner.'); } save(); },
  });
}

// ---- sleep -----------------------------------------------------------------------
export async function sleep() {
  await app.goTo('home');
  const p = app.pet, home = app.place, N = pet().needs, from = N.sleep, b = home.spots.bed, bed = FURN[S.placed.bed], rate = bed.rate * 0.55 * more(pet(), 'rest'); let spawn = 0.4, z = 0, ended = false; const dreams = [];
  app.setAct({
    key: 'sleep', title: 'Bedtime', hint: 'Shh. Tap the fireflies to help your pet drift off.', value: () => N.sleep,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(b[0] + 0.7, 1.7, b[2] + 3.6 * k); look.set(b[0], 0.7, b[2]); },
    start() { p.fit = p.fitTo = Math.min(1, 1.2 / (p.size / p.fit)); p.root.position.set(b[0] + 0.1, { mat: 0.13, cushion: 0.3, bunk: 0.5, canopy: 0.55, goldbed: 0.56 }[S.placed.bed], b[2]); p.face(0.35); p.pose = 'lie'; home.dimTo = 1; },
    down(e) {
      let best = null, bd = 52; for (const d of dreams) { const s = app.toScreen(d.m.position); const q = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (q < bd) { bd = q; best = d; } }
      if (best) this.pop(best);
    },
    key_() { if (dreams[0]) this.pop(dreams[0]); },
    pop(d) { home.scene.remove(d.m); dreams.splice(dreams.indexOf(d), 1); N.sleep = Math.min(100, N.sleep + 4); sfx('star'); app.fx.burst('spark', d.m.position, 7, { vy: 0.8, size: 0.2 }); },
    update(dt) {
      N.sleep = Math.min(100, N.sleep + rate * dt); spawn -= dt; z -= dt;
      if (z < 0) z = 9;
      if (spawn < 0 && dreams.length < 5) { spawn = 0.75; const m = ball(0.028, glow('#ffd27a', 4), b[0] + (Math.random() - 0.5) * 2.2, 0.7 + Math.random() * 0.4, b[2] + 0.4 + Math.random() * 0.7); m.castShadow = false; home.scene.add(m); dreams.push({ m, a: 0 }); }
      for (const d of [...dreams]) { d.a += dt; d.m.position.y += dt * (0.12 + Math.sin(d.a * 1.7) * 0.12); d.m.position.x += Math.sin(d.a * 1.3) * dt * 0.22; if (d.a > 6) { home.scene.remove(d.m); dreams.splice(dreams.indexOf(d), 1); } }
      if (N.sleep >= 100 && !ended) { ended = true; app.later(0.6, () => app.endAct()); }
    },
    end() { dreams.forEach(d => home.scene.remove(d.m)); home.dimTo = 0; p.pose = 'stand'; app.fitPet(); p.root.position.copy(home.stand); const r = finishNeed('sleep', from, N.sleep); if (N.sleep - from > 3) { stat('sleeps'); done('sleep', r, N.sleep >= 99 ? 'Good morning! Fully rested.' : 'A nice little nap.'); } save(); },
  });
}

// ---- eating ----------------------------------------------------------------------
let eating = false;
export async function eat(model, fills, opt = {}) {
  if (eating) return false; eating = true;
  const p = app.pet, P = pet(), m = model(), scene = app.place.scene; p.face(0); p.speed = 0; app.target = null; app.frozen = true;
  const f = p.root.position, s = p.size, size = new T.Box3().setFromObject(m).getSize(V), k = (opt.big ? 0.75 : 0.4) / Math.max(size.x, size.y, size.z); m.scale.multiplyScalar(k);
  at(m, f.x, f.y + 0.12, f.z + 0.82 * s); scene.add(m);
  for (let i = 0; i < 3; i++) { p.chew = 0.85; sfx('munch'); app.fx.burst('crumb', V.set(f.x, f.y + 0.18 * s, f.z + 0.82 * s), 5, { size: 0.06, vy: 0.9, g: 6, spread: 0.9 }); await app.wait(0.6); m.scale.multiplyScalar(0.66); }
  scene.remove(m); dispose(m); app.frozen = false; eating = false;
  let coins = 0, done_ = false;
  for (const [n, v] of Object.entries(fills)) { const a = P.needs[n]; P.needs[n] = Math.min(100, a + v); const r = finishNeed(n, a, P.needs[n], opt.free ? 0 : opt.crave ? 2 : 1); coins += r.coins; done_ = done_ || r.done; }
  p.joy = 1.6; if (opt.fav) { app.fx.burst('heart', p.headPos(V), 8, { vy: 0.5 }); voice(P.species); }
  app.say(`${opt.fav ? `${P.name}’s favorite! ` : opt.crave ? `Just what ${P.name} wanted! ` : 'Yum! '}${coins ? `+${coins} coins` : ''}`.trim(), coins ? 'coin' : ''); stat('feeds'); save();
  return true;
}

// ---- evolve ----------------------------------------------------------------------
// a skin from the draw: the pet glows brighter and brighter, and comes out in its new coat (it already has the skin)
export function skinShow(id) {
  const p = app.pet, pt = pet(), m = { name: skinName(pt.species, pt.breed, id), rar: rarOf(pt.species, id), line: isMystery(id) ? `Only a ${SPECIES[pt.species].name.toLowerCase()} can find it` : 'A real coat' }, c = RARITY[m.rar].color, q = p.root.position.clone(), T0 = m.rar === 'legendary' ? 3 : 2.2; let t = 0, done = false;
  app.setAct({
    key: 'evolve', title: '', hint: '', value: null, locked: true, dark: true,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.5 : 1, a = -0.5 + t * 0.28, s = Math.max(0.6, p.size), d = done ? 4.6 : 4.2 - Math.min(1, t / T0) * 0.6; pos.set(q.x + Math.sin(a) * d * s * k * 0.82, q.y + 0.9 * s, q.z + Math.cos(a) * d * s * k * 0.82); look.set(q.x, q.y + 0.66 * s, q.z); },
    start() { p.face(0); p.pose = 'stand'; sfx('charge'); document.body.classList.add('cine'); },
    update(dt) {
      t += dt; const k = Math.min(1, t / T0);
      if (!done) { p.burn = Math.pow(k, 2); p.surge = 1 + k; p.root.rotation.y = k * k * 6.283; for (let i = 0; i < 2; i++) { const a = t * 5 + i * 3.14, r = (1.6 - k) * p.size; app.fx.add('glow', V.set(q.x + Math.cos(a) * r, q.y + (0.1 + (t * 0.8 + i * 0.5) % 1.3) * p.size, q.z + Math.sin(a) * r), { vy: 0.3, size: 0.3 * p.size, life: 0.6, color: i ? c : '#ffffff' }); } if (k > 0.85) app.shake = (k - 0.85); }
      if (t > T0 && !done) { done = true; app.refreshPet(); app.fitPet(true); p.burn = 1; p.joy = 4; p.root.rotation.y = 0.2; app.flashWhite(); sfx('evo'); voice(pt.species); shock(q, c, 6, 1.1); for (let i = 0; i < 46; i++) app.fx.add(i % 3 ? 'spark' : 'glow', V.set(q.x + Math.random() - 0.5, q.y + 0.4 + Math.random() * p.size, q.z + Math.random() - 0.5), { vx: (Math.random() - 0.5) * 6, vz: (Math.random() - 0.5) * 6, vy: Math.random() * 4, g: 2, size: 0.4, life: 1.5, color: i % 2 ? c : '#ffffff' }); app.bigTitle(isMystery(id) ? 'Mystery skin' : 'Real skin', m.name, isMystery(id) ? `${RARITY[m.rar].name} · ${m.line}` : m.line, c, 'on evo'); }
      if (done) p.burn = Math.max(0, p.burn - dt); if (t > T0 + 4.4) app.endAct();
    },
    end() { p.burn = 0; p.face(0); p.root.position.copy(q); document.body.classList.remove('cine'); app.evoTitle(null); if (!done) { app.refreshPet(); app.fitPet(); } app.say(`New skin: ${m.name}!`, 'goal'); },
  });
}
export function evolveShow() {
  const from = pet().stage; if (!evolve()) return false;
  const p = app.pet, ac = p.evo.aura, sp = SPECIES[pet().species], st = pet().stage, evo = st >= 7, c = evo ? '#ffffff' : ac, T0 = evo ? 4.2 : 2.6, scene = app.place.scene, q = p.root.position.clone(); let t = 0, swapped = false, sig = null;
  // a vertical cocoon of light, a spinning rune ring and streams of sparks
  const add = (o, k) => new T.MeshBasicMaterial({ color: new T.Color(c).lerp(new T.Color(ac), evo ? 0.35 : 0).multiplyScalar(1.6), map: o || null, transparent: true, opacity: k, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  const S0 = Math.max(0.6, p.size * 1.1), rune = new T.Mesh(new T.PlaneGeometry(1, 1), add(runeTex(), 0)); rune.rotation.x = -Math.PI / 2; rune.position.set(q.x, q.y + 0.04, q.z); const rune2 = new T.Mesh(new T.PlaneGeometry(1, 1), add(runeTex(), 0)); rune2.rotation.x = -Math.PI / 2; rune2.position.copy(rune.position);
  const cg = new T.CylinderGeometry(1, 1.15, 1, 48, 1, true); cg.translate(0, 0.5, 0); const col = new T.Mesh(cg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: U.time, c: { value: new T.Color(ac) }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float uTime, k; uniform vec3 c; void main(){ float s = sin(u.x * 60. + u.y * 9. - uTime * 7.) * .5 + .5; float s2 = sin(u.x * 24. - u.y * 5. - uTime * 4.) * .5 + .5; gl_FragColor = vec4(mix(c, vec3(1.), s2 * .4) * 1.6, pow(1. - u.y, 1.2) * (.16 + .5 * pow(s, 6.) + .3 * pow(s2, 8.)) * k); }' })); col.position.copy(q); const flare = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: ac, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })); flare.position.set(q.x, q.y + 0.6 * S0, q.z);
  scene.add(rune, rune2, col, flare);
  app.setAct({
    key: 'evolve', title: '', hint: '', value: null, locked: true, dark: true,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.4 : 1, a = -0.5 + t * (swapped ? 0.22 : 0.3), s = swapped ? Math.max(0.6, p.size * 1.02) : S0, d = swapped ? (evo ? 5.9 : 4.3) : 3.6 - Math.min(1, t / T0) * 0.6; pos.set(q.x + Math.sin(a) * d * s * k * 0.82, q.y + (swapped && evo ? 0.8 : 0.95) * s, q.z + Math.cos(a) * d * s * k * 0.82); look.set(q.x, q.y + (swapped ? 0.72 : 0.6) * s, q.z); },
    start() { p.face(0); p.pose = 'stand'; p.root.position.copy(q); sfx('charge'); document.body.classList.add('cine'); },
    update(dt) {
      t += dt; const k = Math.min(1, t / T0);
      if (!swapped) {
        p.burn = Math.pow(k, 2.2); p.surge = 1 + k; p.spin = 0; p.root.position.y = q.y + Math.sin(Math.min(1, k * 1.2) * Math.PI / 2) * 0.35 * S0; p.root.rotation.y = k * k * (evo ? 7 : 4);
        const n = evo ? 3 : 2; for (let i = 0; i < n; i++) { const a = t * 5 + i * 6.28 / n, r = (1.5 - k * 1.1) * S0; app.fx.add('glow', V.set(q.x + Math.cos(a) * r, q.y + 0.1 + ((t * 0.9 + i * 0.4) % 1.5) * S0, q.z + Math.sin(a) * r), { vy: 0.3, size: 0.34 * S0, life: 0.6, color: i ? ac : '#ffffff' }); }
        if (Math.random() < dt * 50) { const a = Math.random() * 6.28, r = 2.4 * S0; V.set(q.x + Math.cos(a) * r, q.y + Math.random() * 2, q.z + Math.sin(a) * r); app.fx.add('spark', V, { vx: (q.x - V.x) * 1.4, vz: (q.z - V.z) * 1.4, vy: 0.2, size: 0.3, life: 0.65, color: ac }); }
        if (k > 0.82) app.shake = (k - 0.82) * 1.2;
      }
      if (t > T0 && !swapped) {
        swapped = true; app.refreshPet(); app.fitPet(true); p.burn = 1; p.surge = evo ? 0.9 : 1.3; p.joy = 4; p.roar = evo ? 2.2 : 0; p.root.rotation.y = 0.2; p.root.position.y = q.y; app.flashWhite(); document.body.classList.add('burst'); setTimeout(() => document.body.classList.remove('burst'), 900); app.shake = evo ? 1 : 0.4; sfx(evo ? 'evo' : 'up'); sfx('boom'); voice(pet().species); if (evo) setTimeout(() => voice(pet().species), 700);
        for (let i = 0; i < (evo ? 3 : 2); i++) setTimeout(() => app.place.scene === scene && shock(q, i % 2 ? '#ffffff' : ac, (evo ? 9 : 5) + i * 2, 1.1), i * 170);
        for (let i = 0; i < 60; i++) app.fx.add('glow', V.set(q.x + (Math.random() - 0.5), q.y + 0.4 + Math.random() * S0, q.z + (Math.random() - 0.5)), { vx: (Math.random() - 0.5) * 7, vz: (Math.random() - 0.5) * 7, vy: Math.random() * 4, g: 2, size: 0.45, life: 1.6, color: i % 3 ? ac : '#ffffff' });
        app.evoTitle(st, sp, pet());
      }
      if (swapped) p.burn = Math.max(0, p.burn - dt * 0.9);
      const f = swapped ? Math.max(0, 1 - (t - T0) / 1.6) : k; rune.material.opacity = f * 0.9; rune2.material.opacity = f * 0.6; rune.scale.setScalar((swapped ? 3.2 + (t - T0) * 3 : 0.6 + k * 2.6) * S0); rune2.scale.setScalar((1 + k * 1.2) * S0); rune.rotation.z = t * 1.2; rune2.rotation.z = -t * 2.2; col.material.uniforms.k.value = f; col.scale.set((1.35 - k * 0.55) * S0, (1.2 + k * 2.4) * S0, (1.35 - k * 0.55) * S0); flare.material.opacity = f * 0.8; flare.scale.setScalar((1.5 + k * 5) * S0);
      if (t > T0 + (evo ? 5.4 : 3.4)) app.endAct();
    },
    end() { for (const o of [rune, rune2, col, flare]) { scene.remove(o); o.geometry?.dispose(); o.material.dispose(); } p.burn = 0; p.face(0); p.root.position.copy(q); document.body.classList.remove('cine', 'burst'); app.evoTitle(null); if (!swapped) { app.refreshPet(); app.fitPet(); } if (evo) { const bn = breedName(pet().species, pet().breed); app.say(`${pet().name} turned into ${/^[AEIOU]/.test(bn) ? 'an' : 'a'} ${bn}!`, 'goal'); app.say(`New power: ${sp.evo.power.name}! Tap Power, or press Q.`, 'goal'); setTimeout(() => app.say(`${pet().name} has a mystery skin to open! Look in Evolve.`, 'goal'), 2600); } },
  });
  return true;
}

// ---- school games ------------------------------------------------------------------
const tired = () => { const n = pet().needs; if (n.sleep < 10) return 'is too sleepy for class. Try a nap first.'; if (n.food < 10) return 'is too hungry for class. Try a snack first.'; return null; };
export function playClass(skill) {
  if (app.act) return;
  const t = tired(); if (t) { app.say(`${pet().name} ${t}`); sfx('no'); return; }
  ({ dash, catch: catchGame, chimes })[SKILLS[skill].game](skill);
}
function finish(skill, score, line) { const r = classPay(skill, Math.round(score)); sfx('goal'); app.results({ skill, title: SKILLS[skill].title, line, ...r, again: () => playClass(skill) }); }

function yard(day) {
  const scene = new T.Scene(), o = skyAt(day, 0); app.sky.set(o); U.sunCol.value.copy(o.s); U.wet.value = 0; U.sun.value.set(-0.7, 0.36, 0.62).normalize(); scene.environment = app.sky.env('game' + day); scene.environmentIntensity = o.a; scene.fog = new T.Fog(o.f, 40, 240); app.sky.mesh.position.set(0, 0, 0);
  const sun = new T.DirectionalLight(o.s, o.p); sun.position.copy(U.sun.value).multiplyScalar(30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.04; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12 });
  const gr = box(240, 1, 130, surf('earth', '#6b6f38', { scale: 0.25, bump: 0.08, roughness: 1 }), 0, -0.5, 6, 0); gr.castShadow = false; scene.add(sun, gr);
  for (const [x, z, r, h] of [[-80, -120, 60, 13], [40, -130, 80, 18], [130, -100, 50, 10]]) { const m = ball(1, surf('earth', '#6b6a4c', { scale: 0.05, bump: 0.5 }), x, -2, z); m.scale.set(r, h, r * 0.5); m.castShadow = false; scene.add(m); }
  const im = grass({ n: phone ? 12000 : 36000, w: 50, d: 22, h: 0.26, lane: 1.45 }); im.userData.follow(0, -2); scene.add(im);
  return { scene, grass: im };
}
const treeG = {};
function tree(c, s, seed) { const g = treeG[seed] || (treeG[seed] = canopy([[0, 3.2, 0, 1.25], [0.95, 2.9, 0.3, 0.9], [-0.9, 2.95, 0.2, 0.95], [0.1, 4.2, -0.2, 0.95]], 150, 0.42, seed)); g.userData.shared = true; const m = leafMat(0.05); m.userData.shared = false; m.color.set(c).multiplyScalar(1.6); const l = new T.Mesh(g, m); l.customDepthMaterial = leafDepth(); l.castShadow = l.receiveShadow = true; return sc(grp(cyl(0.16, 0.32, 3, surf('bark', '#5c4632', { scale: 0.9, bump: 0.06 }), 0, 1.5, 0, 9), l), s); }
const gameHud = (o) => app.gameHud(o);

function dash(skill) {
  const { scene, grass } = yard(0.05), R = rng(Date.now() & 0xffff), p = app.pet, track = box(240, 0.04, 2.8, M.cobble('#a08d72'), 0, 0.01, 0, 0); track.castShadow = false; scene.add(track);
  const deco = Array.from({ length: 22 }, (_, i) => { const g = i % 3 ? tree(['#6f7d3a', '#b0813a', '#5f7341'][i % 3], 0.8 + R() * 0.4, 61 + i % 3) : grp(...[-1, 0, 1].map(x => box(0.1, 0.8, 0.1, M.wood('#6b4c30'), x * 1.1, 0.4, 0, 0.01)), ...[0.62, 0.3].map(y => box(3.2, 0.08, 0.05, M.wood('#7d5a3c'), 0, y, 0, 0.01))); g.position.set(i * 3.4 - 30, 0, i % 3 ? -5 - R() * 7 : -2.4); scene.add(g); return g; });
  const hurdle = () => grp(cyl(0.05, 0.06, 0.78, M.wood('#4a3424'), 0, 0.39, -0.95, 10), cyl(0.05, 0.06, 0.78, M.wood('#4a3424'), 0, 0.39, 0.95, 10), ...[0.6, 0.34].map((y, i) => rot(cyl(0.045, 0.045, 2, i ? M.wood('#8a6a48', 1) : surf('wood', '#8c2f26', { scale: 0.7, bump: 0.01 }), 0, y, 0, 10), Math.PI / 2)));
  let t = 0, y = 0, vy = 0, air = false, next = 10, hearts = 3, safe = 0, stars = 0, cleared = 0, over = false, gx = 0; const things = [];
  const ui = gameHud({ title: 'Hurdle Dash', hint: 'Tap or press Space to jump!' });
  const back = app.enterScene({ key: 'game', scene, update() { }, cam() { } }, () => { p.root.position.set(0, 0, 0); p.face(Math.PI / 2); p.pose = 'stand'; });
  app.setAct({
    key: 'class', game: true, value: null,
    cam(pos, look) { const a = innerWidth / innerHeight, k = clamp(1.25 / a, 1, 3); pos.set(2.2, 1.9 * Math.sqrt(k), 7.6 * k); look.set(2.4, 1.15, 0); },
    down() { this.key_(); }, key_() { if (!air && !over) { vy = 8.6; air = true; sfx('jump'); p.jump(0.01); } },
    update(dt) {
      if (over) { p.speed = damp(p.speed, 0, 5, dt); return; }
      t += dt; const sp = 6.2 + t * 0.14; p.speed = air ? 2 : sp * 0.85; safe -= dt;
      vy -= 22 * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; air = false; } p.root.position.y = y;
      next -= sp * dt;
      if (next < 0) { next = 6.4 + R() * 5 + sp * 0.18; const two = t > 14 && R() < 0.25; for (let i = 0; i < (two ? 2 : 1); i++) { const h = hurdle(); h.position.x = 20 + i * 0.9; scene.add(h); things.push({ m: h, hurdle: true }); } const high = R() < 0.6; for (let i = -1; i <= 1; i++) { const s = star(0.2, 0.05, glow('#ffc45e', 1.3), 20 + i * 0.9 + (high ? 0.4 : 4), high ? 2.2 - Math.abs(i) * 0.3 : 0.8, 0); scene.add(s); things.push({ m: s }); } }
      for (const h of [...things]) {
        h.m.position.x -= sp * dt; if (!h.hurdle) h.m.rotation.y += dt * 3;
        const x = h.m.position.x;
        if (h.hurdle) { if (!h.done && Math.abs(x) < 0.5 && y < 0.5 && safe < 0) { h.done = true; h.bad = true; hearts--; safe = 1.1; p.shake = 0.4; sfx('bump'); app.fx.burst('smoke', V.set(0.4, 0.2, 0), 8, { size: 0.5, vy: 0.5 }); h.m.rotation.z = -1.2; if (hearts <= 0) this.stop(); } else if (!h.done && x < -0.6) { h.done = true; cleared++; } }
        else if (Math.abs(x) < 0.75 && Math.abs(y + 0.8 - h.m.position.y) < 0.85) { stars++; sfx('star'); app.fx.burst('spark', h.m.position, 5, { size: 0.2 }); scene.remove(h.m); things.splice(things.indexOf(h), 1); continue; }
        if (x < -14) { scene.remove(h.m); things.splice(things.indexOf(h), 1); }
      }
      gx += sp * dt; grass.userData.follow(gx, -2); grass.position.x = -gx; for (const d of deco) { d.position.x -= sp * dt; if (d.position.x < -30) d.position.x += 22 * 3.4; }
            ui.set(`${stars} stars · ${cleared} jumps`, 1 - t / 32, hearts); if (t >= 32) this.stop();
    },
    stop() { if (over) return; over = true; p.root.visible = true; p.root.position.y = 0; p.joy = 2; app.later(0.9, () => app.endAct(true)); },
    end(natural) { ui.close(); p.root.visible = true; back(); const score = cleared * 0.8 + stars * 0.55; if (score > 1) finish(skill, score, `${cleared} hurdles, ${stars} stars`); else if (natural) app.say('Good try! Have another go.'); },
  });
}

function catchGame(skill) {
  const { scene } = yard(0.12), p = app.pet, foods = ['apple', 'biscuit', 'carrot', 'cupcake', 'fish', 'melon'];
  scene.add(...Array.from({ length: 9 }, (_, i) => at(tree(['#b98a8c', '#b0813a', '#6f7d3a'][i % 3], 1.0 + (i % 2) * 0.2, 71 + i % 3), -16 + i * 4, 0, -7 - (i % 2))));
  let t = 0, x = 0, want = 0, next = 0.5, got = 0, bad = 0, over = false, dir = 0; const things = [];
  const sock = () => grp(cap(0.12, 0.28, surf('knit', '#5f6b48', { scale: 2 }), 0, 0.1, 0), rot(cap(0.12, 0.18, surf('knit', '#5f6b48', { scale: 2 }), 0.12, -0.14, 0), 0, 0, Math.PI / 2), cyl(0.13, 0.13, 0.08, surf('knit', '#b8a88a', { scale: 2 }), 0, 0.32, 0));
  const ui = gameHud({ title: 'Treat Catch', hint: 'Drag or use arrow keys. Dodge the socks!' });
  const back = app.enterScene({ key: 'game', scene, update() { }, cam() { } }, () => { p.root.position.set(0, 0, 0); p.face(0); p.pose = 'stand'; });
  const plane = new T.Plane(new T.Vector3(0, 0, 1), 0); const aim = e => { app.ray(e); if (app.raycaster.ray.intersectPlane(plane, V)) want = V.x; };
  const range = () => { const a = innerWidth / innerHeight; return clamp(Math.tan(21 * Math.PI / 180) * app.camera.position.z * a - 0.8, 1.6, 5); };
  app.setAct({
    key: 'class', game: true, value: null,
    cam(pos, look) { const a = innerWidth / innerHeight, k = clamp(1.0 / a, 1, 2); pos.set(0, 2.3, 9.2 * k); look.set(0, 2.3, 0); },
    down(e) { aim(e); }, move(e) { aim(e); }, up() { },
    update(dt) {
      if (over) { p.speed = damp(p.speed, 0, 5, dt); return; }
      t += dt; const w = range(), k = app.keys; if (k.left || k.right) want = x + (k.right ? 1 : -1) * 2; want = clamp(want, -w, w);
      const d = clamp(want - x, -8 * dt, 8 * dt); x += d; p.root.position.x = x; p.speed = damp(p.speed, Math.abs(d / dt) * 0.8, 10, dt); dir = damp(dir, Math.abs(d) > 0.005 ? Math.sign(d) * 1.25 : 0, 8, dt); p.face(dir);
      next -= dt; if (next < 0) { next = Math.max(0.36, 0.8 - t * 0.014); const b = Math.random() < 0.24, m = b ? sock() : sc(FOOD[foods[Math.floor(Math.random() * 6)]](), 0.7); m.position.set((Math.random() * 2 - 1) * w, 7.4, 0); scene.add(m); things.push({ m, b, v: 2.6 + t * 0.07 + Math.random() }); }
      for (const o of [...things]) {
        o.m.position.y -= o.v * dt; o.m.rotation.y += dt * 2;
        const dx = Math.abs(o.m.position.x - x), yy = o.m.position.y;
        if (yy < 1.15 * p.size + 0.2 && yy > 0.25 && dx < 0.75) { scene.remove(o.m); things.splice(things.indexOf(o), 1); if (o.b) { bad++; p.shake = 0.5; sfx('bump'); app.fx.burst('smoke', o.m.position, 6, { size: 0.5 }); } else { got++; p.chew = 0.3; p.joy = 0.4; sfx('star'); app.fx.burst('spark', o.m.position, 5, { size: 0.2 }); } }
        else if (yy < 0) { scene.remove(o.m); things.splice(things.indexOf(o), 1); }
      }
      ui.set(`${got} treats${bad ? ` · ${bad} socks` : ''}`, 1 - t / 30); if (t >= 30) { over = true; p.joy = 2; p.jump(); app.later(0.9, () => app.endAct(true)); }
    },
    end(natural) { ui.close(); p.face(0); back(); const score = Math.max(0, got * 0.95 - bad * 1.5); if (score > 1) finish(skill, score, `${got} treats caught`); else if (natural) app.say('Good try! Have another go.'); },
  });
}

async function chimes(skill) {
  const p = app.pet; let alive = true, seq = [], round = 0, pos = 0, listen = false;
  const ui = gameHud({ title: 'Copy the Chimes', hint: 'Watch, then repeat the pattern.', pads: true });
  ui.set('Round 1', null);
  const act = {
    key: 'class', game: true, value: null, ...front(3.6, 1.15, 0.62), start() { p.face(0); p.pose = 'sit'; }, update() { },
    end(natural) { alive = false; p.pose = 'stand'; ui.close(); const score = round * 4 + (round >= 8 ? 6 : 0); if (score) finish(skill, score, `${round} pattern${round === 1 ? '' : 's'} copied`); else if (natural) app.say('Good try! Have another go.'); },
  };
  ui.onPad(i => {
    if (!listen || !alive) return; ui.light(i); pad(i); p.nod = -0.12;
    if (seq[pos] !== i) { listen = false; sfx('no'); p.shake = 0.5; ui.say('Oops!'); app.later(0.9, () => alive && app.endAct(true)); return; }
    if (++pos === seq.length) { listen = false; round++; p.joy = 1; sfx('star'); if (round >= 8) { ui.say('Perfect!'); app.later(0.9, () => alive && app.endAct(true)); } else app.later(0.7, play); }
  });
  app.setAct(act);
  async function play() {
    if (!alive) return; ui.set(`Round ${round + 1}`, null); ui.say('Watch…'); seq.push(Math.floor(Math.random() * 4)); pos = 0; await app.wait(0.6);
    for (const i of seq) { if (!alive) return; ui.light(i); pad(i); p.lookTo = p.look = (i - 1.5) * 0.35; await app.wait(Math.max(0.3, 0.55 - round * 0.03)); }
    if (!alive) return; listen = true; ui.say('Your turn!');
  }
  play();
}
