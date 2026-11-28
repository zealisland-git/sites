// Things you do together: cuddle, bath, sleep, shelter, eating, evolving, and the three school games.
// An "act" takes over the camera and pointer until it ends.
import T from './three.js';
import { app } from './app.js';
import { S, pet, finishNeed, stat, save, evolve, classPay } from './state.js';
import { SKILLS, FURN, FOODS, CAFE, STAGES } from './data.js';
import { ball, cyl, box, cone, star, tor, cap, heart, grp, at, rot, sc, ring, mat, glow, rng, clamp, damp, canvasTex, dispose } from './build.js';
import { FOOD, pizza } from './models.js';
import { cozy } from './state.js';
import { sfx, voice, pad } from './audio.js';

const V = new T.Vector3(), V2 = new T.Vector3();
const front = (dist, up, lookUp) => ({ cam(pos, look) { const p = app.pet.root.position, a = innerWidth / innerHeight, k = a < 0.8 ? 1.2 : 1, s = app.pet.size; pos.set(p.x, p.y + up * s, p.z + dist * s * k); look.set(p.x, p.y + lookUp * s, p.z); } });
const rayPet = e => { app.ray(e); return app.raycaster.intersectObject(app.pet.root, true).length > 0; };
const done = (k, r, text) => { if (r.coins) app.say(`${text} +${r.coins} coins`, 'coin'); else app.say(text); };

// ---- cuddle ----------------------------------------------------------------------
export function cuddle() {
  const p = app.pet, N = pet().needs, from = N.love; let beat = 0, idle = 0, down = null, ended = false;
  app.setAct({
    key: 'love', title: 'Cuddle time', hint: 'Stroke your pet with your finger or mouse.', value: () => N.love,
    ...front(4.0, 1.5, 0.82),
    start() { p.face(0); p.pose = 'sit'; voice(pet().species); },
    down(e) { down = [e.clientX, e.clientY]; this.move(e); }, up() { down = null; },
    move(e) {
      if (!down) return; const d = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = [e.clientX, e.clientY];
      if (rayPet(e)) this.stroke(Math.min(40, d + 2), app.raycaster.ray.at(3, V));
    },
    key_() { this.stroke(30, p.headPos(V)); },
    stroke(d) { idle = 0; p.joy = 0.6; N.love = Math.min(100, N.love + d * 0.055); beat += d; if (beat > 60) { beat = 0; p.headPos(V); V.x += (Math.random() - 0.5) * 0.9; V.y += 0.2; V.z += 0.5; app.fx.add('heart', V, { vy: 1.1, size: 0.32, sway: 0.6 }); sfx(Math.random() < 0.3 ? 'purr' : 'heart'); } if (N.love >= 100 && !ended) { ended = true; p.jump(); app.fx.burst('heart', p.headPos(V), 16, { vy: 2 }); app.later(0.9, () => app.endAct()); } },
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
  const mud = [], n = Math.round(clamp((100 - from) / 8, 2, 11)), MUD = mat('#7a5a3c', { roughness: 1 });
  app.setAct({
    key: 'bath', title: 'Bath time', hint: 'Scrub the mud off: rub all over your pet.', value: () => N.bath,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(t[0] - 0.2, 2.9, t[2] + 5.1 * k); look.set(t[0], 1.15, t[2]); },
    start() {
      p.root.position.set(t[0], 0.42, t[2]); p.face(0); p.pose = 'sit'; sfx('splash'); app.fx.burst('drop', V.set(t[0], 1, t[2]), 14, { vy: 3, g: 7 });
      const spots = [[0.3, 0.2, 0.4], [-0.42, 0.1, 0.25], [0.12, 0.42, 0.28], [-0.2, -0.22, 0.46], [0.45, -0.1, 0.2], [-0.3, 0.38, 0.2], [0, -0.3, 0.42]];
      for (let i = 0; i < n; i++) { const q = spots[i % 7], b = ball(0.1 + (i % 3) * 0.02, MUD, ...q, 1, 1, 0.6); const par = i < 7 ? p.head : p.body; if (i >= 7) b.position.set((i % 2 ? 0.28 : -0.28), 0.35, 0.3 + (i % 3) * 0.15); par.add(b); mud.push(b); }
    },
    down(e) { this.on = true; this.lx = e.clientX; this.ly = e.clientY; }, up() { this.on = false; },
    move(e) { if (!this.on) return; const d = Math.hypot(e.clientX - this.lx, e.clientY - this.ly); this.lx = e.clientX; this.ly = e.clientY; if (rayPet(e)) this.scrub(Math.min(50, d), app.raycaster.intersectObject(app.pet.root, true)[0].point); },
    key_() { this.scrub(45, p.headPos(V)); },
    scrub(d, pt) { N.bath = Math.min(100, N.bath + d * 0.045 * rate); foam += d; p.joy = 0.3; if (foam > 34) { foam = 0; V2.copy(pt); V2.z += 0.25; app.fx.add('bubble', V2, { vy: 0.7, size: 0.2 + Math.random() * 0.25, sway: 0.8, life: 1.5 }); if (Math.random() < 0.6) sfx('bubble'); } },
    update(dt) {
      N.bath = Math.min(100, N.bath + 1.6 * dt); const k = clamp((N.bath - from) / Math.max(1, 100 - from), 0, 1);
      mud.forEach((m, i) => { const s = clamp((i + 1) / mud.length * 1.05 - k, 0, 0.12) / 0.12; m.visible = s > 0.02; m.scale.setScalar(Math.max(0.01, (0.1 + (i % 3) * 0.02) * s)); });
      if (N.bath >= 100 && !ended) { ended = true; p.shake = 0.8; sfx('splash'); app.fx.burst('drop', p.headPos(V), 26, { vy: 3.4, g: 8, spread: 4 }); app.later(0.8, () => { app.fx.burst('spark', p.headPos(V), 12, { vy: 1.4 }); sfx('star'); }); app.later(1.5, () => app.endAct()); }
    },
    end() { mud.forEach(m => m.parent && m.parent.remove(m)); p.pose = 'stand'; p.root.position.copy(home.stand); const r = finishNeed('bath', from, N.bath, mult); if (N.bath - from > 3) { stat('baths'); done('bath', r, N.bath >= 99 ? 'Squeaky clean!' : 'A bit cleaner.'); } save(); },
  });
}

// ---- sleep -----------------------------------------------------------------------
export async function sleep() {
  await app.goTo('home');
  const p = app.pet, home = app.place, N = pet().needs, from = N.sleep, b = home.spots.bed, bed = FURN[S.placed.bed], rate = bed.rate * 0.55 * (pet().wear.body === 'pajamas' ? 1.5 : 1); let spawn = 0.4, z = 0, ended = false; const dreams = [];
  app.setAct({
    key: 'sleep', title: 'Bedtime', hint: 'Shh… pop the dream stars to help your pet drift off.', value: () => N.sleep,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(b[0] + 0.5, 3.3, b[2] + 5.0 * k); look.set(b[0], 1.2, b[2]); },
    start() { p.root.position.set(b[0] + 0.1, { mat: 0.14, cushion: 0.3, bunk: 0.5, canopy: 0.56 }[S.placed.bed], b[2]); p.face(0.35); p.pose = 'lie'; home.dimTo = 1; },
    down(e) {
      let best = null, bd = 52; for (const d of dreams) { const s = app.toScreen(d.m.position); const q = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (q < bd) { bd = q; best = d; } }
      if (best) this.pop(best);
    },
    key_() { if (dreams[0]) this.pop(dreams[0]); },
    pop(d) { home.scene.remove(d.m); dreams.splice(dreams.indexOf(d), 1); N.sleep = Math.min(100, N.sleep + 4); sfx('star'); app.fx.burst('spark', d.m.position, 7, { vy: 0.8, size: 0.2 }); },
    update(dt) {
      N.sleep = Math.min(100, N.sleep + rate * dt); spawn -= dt; z -= dt;
      if (z < 0) { z = 0.9; p.headPos(V); V.x += 0.4; V.y += 0.35; app.fx.add('zzz', V, { vy: 0.6, vx: 0.2, size: 0.3, life: 1.8 }); }
      if (spawn < 0 && dreams.length < 5) { spawn = 0.75; const m = star(0.19, 0.05, glow('#ffe17a', 0.9), b[0] + (Math.random() - 0.5) * 3.2, 1.0 + Math.random() * 0.5, b[2] + 0.5 + Math.random()); m.castShadow = false; home.scene.add(m); dreams.push({ m, a: 0 }); }
      for (const d of [...dreams]) { d.a += dt; d.m.position.y += dt * 0.35; d.m.rotation.y += dt * 2; d.m.position.x += Math.sin(d.a * 2) * dt * 0.2; if (d.a > 5) { home.scene.remove(d.m); dreams.splice(dreams.indexOf(d), 1); } }
      if (N.sleep >= 100 && !ended) { ended = true; app.later(0.6, () => app.endAct()); }
    },
    end() { dreams.forEach(d => home.scene.remove(d.m)); home.dimTo = 0; p.pose = 'stand'; p.root.position.copy(home.stand); const r = finishNeed('sleep', from, N.sleep); if (N.sleep - from > 3) { stat('sleeps'); p.jump(); done('sleep', r, N.sleep >= 99 ? 'Good morning! Fully rested.' : 'A nice little nap.'); } save(); },
  });
}

// ---- shelter ---------------------------------------------------------------------
export async function shelter() {
  await app.goTo('home');
  const p = app.pet, home = app.place, N = pet().needs, from = N.shelter, rate = 4.5 + cozy() / 9; let ended = false;
  app.setAct({
    key: 'shelter', title: 'Safe and snug', hint: 'Tap to feed the stove and warm up faster.', value: () => N.shelter,
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.25 : 1; pos.set(0.9, 2.7, 3.2 * k); look.set(0, 0.95, -2.2); },
    start() { p.root.position.set(0.1, 0.02, -1.35); p.face(0.5); p.pose = 'lie'; },
    down() { this.key_(); },
    key_() { N.shelter = Math.min(100, N.shelter + 3.5); home.fireSize = 1.9; sfx('fire'); app.fx.burst('spark', V.set(0, 1, -2.8), 4, { vy: 1.5, size: 0.16 }); },
    update(dt) { home.fireSize = damp(home.fireSize, 1 + N.shelter / 160, 3, dt); N.shelter = Math.min(100, N.shelter + rate * dt); if (Math.random() < dt * 1.2) { p.headPos(V); V.y += 0.4; app.fx.add('heart', V, { size: 0.2, vy: 0.7 }); } if (N.shelter >= 100 && !ended) { ended = true; app.later(0.5, () => app.endAct()); } },
    end() { home.fireSize = 1; p.pose = 'stand'; p.root.position.copy(home.stand); const r = finishNeed('shelter', from, N.shelter); if (N.shelter - from > 3) { stat('shelters'); done('shelter', r, N.shelter >= 99 ? 'Warm, dry and safe!' : 'A bit cosier.'); } save(); },
  });
}

// ---- eating ----------------------------------------------------------------------
let eating = false;
export async function eat(model, fills, opt = {}) {
  if (eating) return false; eating = true;
  const p = app.pet, P = pet(), m = model(), scene = app.place.scene; p.face(0); p.speed = 0; app.target = null; app.frozen = true;
  const f = p.root.position, s = p.size, size = new T.Box3().setFromObject(m).getSize(V), k = (opt.big ? 1.0 : 0.62) / Math.max(size.x, size.y, size.z); m.scale.multiplyScalar(k);
  at(m, f.x, f.y + 0.2, f.z + 1.0 * s); scene.add(m);
  for (let i = 0; i < 3; i++) { p.chew = 0.6; sfx('munch'); app.fx.burst('crumb', V.set(f.x, f.y + 0.5 * s, f.z + 0.9 * s), 6, { size: 0.1, vy: 1.6, g: 6, spread: 1.6 }); await app.wait(0.5); m.scale.multiplyScalar(0.66); }
  scene.remove(m); dispose(m); app.frozen = false; eating = false;
  let coins = 0, done_ = false;
  for (const [n, v] of Object.entries(fills)) { const a = P.needs[n]; P.needs[n] = Math.min(100, a + v); const r = finishNeed(n, a, P.needs[n], opt.free ? 0 : 1); coins += r.coins; done_ = done_ || r.done; }
  p.joy = 1.2; p.jump(0.8); if (opt.fav) { app.fx.burst('heart', p.headPos(V), 12, { vy: 1.8 }); voice(P.species); }
  app.say(`${opt.fav ? `${P.name}'s favourite! ` : 'Yum! '}${coins ? `+${coins} coins` : ''}`.trim(), coins ? 'coin' : ''); stat('feeds'); save();
  return true;
}

// ---- evolve ----------------------------------------------------------------------
export function evolveShow(path) {
  if (!evolve(path)) return false;
  const p = app.pet; let t = 0, swapped = false;
  app.setAct({
    key: 'evolve', title: '', hint: '', value: null, locked: true,
    cam(pos, look) { const q = p.root.position, k = innerWidth < innerHeight * 0.8 ? 1.35 : 1, a = t * 0.25; pos.set(q.x + Math.sin(a) * 4.6 * k, q.y + 1.7, q.z + Math.cos(a) * 4.9 * k); look.set(q.x, q.y + 0.95, q.z); },
    start() { p.face(0); p.pose = 'stand'; sfx('up'); },
    update(dt) {
      t += dt; const q = p.root.position;
      p.root.rotation.y += dt * (t < 1.8 ? t * t * 5 : Math.max(0, 16 - (t - 1.8) * 22));
      if (Math.random() < dt * 40) { const a = Math.random() * 6.28, r = 0.9; app.fx.add('spark', V.set(q.x + Math.cos(a) * r, q.y + 0.1, q.z + Math.sin(a) * r), { vy: 2.4, size: 0.25, life: 1 }); }
      if (t > 1.8 && !swapped) { swapped = true; app.refreshPet(); app.flashWhite(); p.joy = 4; p.jump(1); for (const k of ['spark', 'heart', 'petal', 'coin']) app.fx.burst(k, V.set(q.x, q.y + 1.2, q.z), 12, { vy: 2.6, g: 2, spread: 5, life: 1.8 }); sfx('goal'); app.say(`${pet().name} is now ${STAGES[pet().stage - 1].name}!`, 'big'); }
      if (t > 2.6) p.face(damp(p.root.rotation.y % (Math.PI * 2), 0, 6, dt));
      if (t > 5) app.endAct();
    },
    end() { p.face(0); },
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

function yard(sky, ground) {
  const scene = new T.Scene(); scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 45, 95);
  const sun = new T.DirectionalLight('#fff0d4', 2.5); sun.position.set(6, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.04; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -10 });
  const gr = box(200, 1, 110, ground, 0, -0.5, 14, 0); gr.castShadow = false; scene.add(new T.HemisphereLight('#ffffff', '#b8c98a', 1.5), sun, gr);
  return scene;
}
const gameHud = (o) => app.gameHud(o);

function dash(skill) {
  const scene = yard('#bfe6ef', '#8fc96b'), R = rng(Date.now() & 0xffff), p = app.pet;
  scene.add(at(box(120, 0.06, 3.2, '#efd9a9', 0, 0, 0, 0), 0, 0.02, 0));
  const deco = Array.from({ length: 22 }, (_, i) => { const g = i % 3 ? grp(cyl(0.2, 0.28, 1.6, '#8a5a35', 0, 0.8, 0, 9), ball(1.2, i % 2 ? '#5b9f4c' : '#6db25a', 0, 2.2, 0), ball(0.8, '#6db25a', 0.6, 1.8, 0.4)) : grp(...[-1, 0, 1].map(x => box(0.14, 0.9, 0.1, '#fffaf0', x * 0.8, 0.45, 0)), box(2.4, 0.12, 0.08, '#fffaf0', 0, 0.65, 0), box(2.4, 0.12, 0.08, '#fffaf0', 0, 0.35, 0)); g.position.set(i * 3.4 - 30, 0, i % 3 ? -5 - R() * 7 : -2.4); scene.add(g); return g; });
  const hurdle = () => grp(box(0.14, 0.75, 0.14, '#fffaf0', 0, 0.38, -1), box(0.14, 0.75, 0.14, '#fffaf0', 0, 0.38, 1), box(0.12, 0.16, 2, '#e2486a', 0, 0.62, 0), box(0.12, 0.12, 2, '#f2b632', 0, 0.32, 0));
  let t = 0, y = 0, vy = 0, air = false, next = 10, hearts = 3, safe = 0, stars = 0, cleared = 0, over = false; const things = [];
  const ui = gameHud({ title: 'Hurdle Dash', hint: 'Tap or press Space to jump!' });
  const back = app.enterScene({ key: 'game', scene, update() { }, cam() { } }, () => { p.root.position.set(0, 0, 0); p.face(Math.PI / 2); p.pose = 'stand'; });
  app.setAct({
    key: 'class', game: true, value: null,
    cam(pos, look) { const a = innerWidth / innerHeight, k = clamp(1.25 / a, 1, 3); pos.set(2.6, 3.0 * Math.sqrt(k), 9.2 * k); look.set(2.6, 1.5, 0); },
    down() { this.key_(); }, key_() { if (!air && !over) { vy = 8.6; air = true; sfx('jump'); p.jump(0); } },
    update(dt) {
      if (over) { p.speed = damp(p.speed, 0, 5, dt); return; }
      t += dt; const sp = 6.6 + t * 0.14; p.speed = sp * 0.7; safe -= dt;
      vy -= 22 * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; air = false; } p.root.position.y = y;
      next -= sp * dt;
      if (next < 0) { next = 6.4 + R() * 5 + sp * 0.18; const two = t > 14 && R() < 0.25; for (let i = 0; i < (two ? 2 : 1); i++) { const h = hurdle(); h.position.x = 20 + i * 0.9; scene.add(h); things.push({ m: h, hurdle: true }); } const high = R() < 0.6; for (let i = -1; i <= 1; i++) { const s = star(0.24, 0.07, glow('#ffd04a', 0.5), 20 + i * 0.9 + (high ? 0.4 : 4), high ? 2.2 - Math.abs(i) * 0.3 : 0.8, 0); scene.add(s); things.push({ m: s }); } }
      for (const h of [...things]) {
        h.m.position.x -= sp * dt; if (!h.hurdle) h.m.rotation.y += dt * 3;
        const x = h.m.position.x;
        if (h.hurdle) { if (!h.done && Math.abs(x) < 0.5 && y < 0.5 && safe < 0) { h.done = true; h.bad = true; hearts--; safe = 1.1; p.shake = 0.4; sfx('bump'); app.fx.burst('smoke', V.set(0.4, 0.5, 0), 6, { size: 0.5 }); h.m.rotation.z = -1.1; if (hearts <= 0) this.stop(); } else if (!h.done && x < -0.6) { h.done = true; cleared++; } }
        else if (Math.abs(x) < 0.75 && Math.abs(y + 0.8 - h.m.position.y) < 0.85) { stars++; sfx('star'); app.fx.burst('spark', h.m.position, 5, { size: 0.2 }); scene.remove(h.m); things.splice(things.indexOf(h), 1); continue; }
        if (x < -14) { scene.remove(h.m); things.splice(things.indexOf(h), 1); }
      }
      for (const d of deco) { d.position.x -= sp * dt; if (d.position.x < -30) d.position.x += 22 * 3.4; }
      p.root.visible = safe < 0 || Math.floor(safe * 12) % 2 === 0;
      ui.set(`${stars} stars · ${cleared} jumps`, 1 - t / 32, hearts); if (t >= 32) this.stop();
    },
    stop() { if (over) return; over = true; p.root.visible = true; p.root.position.y = 0; p.joy = 2; app.later(0.9, () => app.endAct(true)); },
    end(natural) { ui.close(); p.root.visible = true; back(); const score = cleared * 0.8 + stars * 0.55; if (score > 1) finish(skill, score, `${cleared} hurdles, ${stars} stars`); else if (natural) app.say('Good try! Have another go.'); },
  });
}

function catchGame(skill) {
  const scene = yard('#f7dcc0', '#93c973'), p = app.pet, foods = ['apple', 'biscuit', 'carrot', 'cupcake', 'fish', 'melon'];
  scene.add(...Array.from({ length: 9 }, (_, i) => grp(cyl(0.2, 0.3, 1.8, '#8a5a35', -16 + i * 4, 0.9, -7, 9), ball(1.5, ['#f3a9c0', '#efb04a', '#6db25a'][i % 3], -16 + i * 4, 2.8, -7), ball(1, ['#f7bfd0', '#f4c469', '#5b9f4c'][i % 3], -15.2 + i * 4, 2.2, -6.6))));
  let t = 0, x = 0, want = 0, next = 0.5, got = 0, bad = 0, over = false, dir = 0; const things = [];
  const sock = () => grp(cap(0.14, 0.3, '#7d8f5a', 0, 0.1, 0), rot(cap(0.14, 0.2, '#7d8f5a', 0.14, -0.14, 0), 0, 0, Math.PI / 2), cyl(0.15, 0.15, 0.08, '#f3e3c8', 0, 0.34, 0), ball(0.04, '#5b3a2a', 0.1, 0, 0.12));
  const ui = gameHud({ title: 'Treat Catch', hint: 'Drag or use arrow keys. Dodge the socks!' });
  const back = app.enterScene({ key: 'game', scene, update() { }, cam() { } }, () => { p.root.position.set(0, 0, 0); p.face(0); p.pose = 'stand'; });
  const plane = new T.Plane(new T.Vector3(0, 0, 1), 0); const aim = e => { app.ray(e); if (app.raycaster.ray.intersectPlane(plane, V)) want = V.x; };
  const range = () => { const a = innerWidth / innerHeight; return clamp(Math.tan(21 * Math.PI / 180) * app.camera.position.z * a - 0.8, 1.6, 5); };
  app.setAct({
    key: 'class', game: true, value: null,
    cam(pos, look) { const a = innerWidth / innerHeight, k = clamp(1.0 / a, 1, 2); pos.set(0, 3.3, 9.8 * k); look.set(0, 2.6, 0); },
    down(e) { aim(e); }, move(e) { aim(e); }, up() { },
    update(dt) {
      if (over) { p.speed = damp(p.speed, 0, 5, dt); return; }
      t += dt; const w = range(), k = app.keys; if (k.left || k.right) want = x + (k.right ? 1 : -1) * 2; want = clamp(want, -w, w);
      const d = clamp(want - x, -8 * dt, 8 * dt); x += d; p.root.position.x = x; p.speed = damp(p.speed, Math.abs(d / dt) * 0.8, 10, dt); dir = damp(dir, Math.abs(d) > 0.005 ? Math.sign(d) * 1.1 : 0, 10, dt); p.face(dir);
      next -= dt; if (next < 0) { next = Math.max(0.36, 0.8 - t * 0.014); const b = Math.random() < 0.24, m = b ? sock() : sc(FOOD[foods[Math.floor(Math.random() * 6)]](), 0.9); m.position.set((Math.random() * 2 - 1) * w, 7.4, 0); scene.add(m); things.push({ m, b, v: 2.6 + t * 0.07 + Math.random() }); }
      for (const o of [...things]) {
        o.m.position.y -= o.v * dt; o.m.rotation.y += dt * 2;
        const dx = Math.abs(o.m.position.x - x), yy = o.m.position.y;
        if (yy < 1.6 * p.size + 0.3 && yy > 0.3 && dx < 0.8) { scene.remove(o.m); things.splice(things.indexOf(o), 1); if (o.b) { bad++; p.shake = 0.5; sfx('bump'); app.fx.burst('smoke', o.m.position, 6, { size: 0.5 }); } else { got++; p.chew = 0.3; p.joy = 0.4; sfx('star'); app.fx.burst('spark', o.m.position, 5, { size: 0.2 }); } }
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
    key: 'class', game: true, value: null, ...front(5.2, 1.9, 0.9), start() { p.face(0); p.pose = 'sit'; }, update() { },
    end(natural) { alive = false; p.pose = 'stand'; ui.close(); const score = round * 4 + (round >= 8 ? 6 : 0); if (score) finish(skill, score, `${round} pattern${round === 1 ? '' : 's'} copied`); else if (natural) app.say('Good try! Have another go.'); },
  };
  ui.onPad(i => {
    if (!listen || !alive) return; ui.light(i); pad(i); p.jump(0.4);
    if (seq[pos] !== i) { listen = false; sfx('no'); p.shake = 0.5; ui.say('Oops!'); app.later(0.9, () => alive && app.endAct(true)); return; }
    if (++pos === seq.length) { listen = false; round++; p.joy = 1; sfx('star'); if (round >= 8) { ui.say('Perfect!'); app.later(0.9, () => alive && app.endAct(true)); } else app.later(0.7, play); }
  });
  app.setAct(act);
  async function play() {
    if (!alive) return; ui.set(`Round ${round + 1}`, null); ui.say('Watch…'); seq.push(Math.floor(Math.random() * 4)); pos = 0; await app.wait(0.6);
    for (const i of seq) { if (!alive) return; ui.light(i); pad(i); p.jump(0.3); await app.wait(Math.max(0.3, 0.55 - round * 0.03)); }
    if (!alive) return; listen = true; ui.say('Your turn!');
  }
  play();
}
