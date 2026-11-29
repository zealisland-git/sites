// Tricks: teaching them in the trick hall, and showing them off anywhere.
import T from './three.js';
import { app } from './app.js';
import { S, pet, team, trickLevel, trickPay, earn, stat, save } from './state.js';
import { TRICKS, TRICK_MAX } from './data.js';
import { sfx, voice } from './audio.js';

const V = new T.Vector3();
// play the movement on any pet model
export function doTrick(p, k) {
  if (k === 'sit') { p.pose = 'sit'; p.hold = 1.7; }
  if (k === 'down') { p.pose = 'lie'; p.hold = 1.9; }
  if (k === 'paw') p.paw = 1.3;
  if (k === 'spin') p.spin = 1;
  if (k === 'hop') { p.jump(1.25); p.joy = Math.max(p.joy, 0.8); }
  if (k === 'bow') p.bow = 1.3;
  if (k === 'speak') { p.roar = 1; voice(p.d.species); }
  if (k === 'dance') { p.spin = 1; p.joy = 2; setTimeout(() => p.jump(1.1), 500); setTimeout(() => { p.shake = 0.5; }, 1000); }
  p.surge = Math.max(p.surge, 0.5);
}
export const trickWait = k => Math.max(0, ((S.waves['t' + k] || 0) - Date.now()) / 1000);
// show a trick: the whole team joins in if they know it
export function showTrick(k) {
  const p = app.pet, P = pet(), lv = trickLevel(P, k); if (!lv || app.act || app.frozen) return; doTrick(p, k);
  for (const f of app.team || []) { const q = team().find(x => x.id === f.id); if (q && trickLevel(q, k)) setTimeout(() => doTrick(f.p, k), 140 + Math.random() * 160); }
  app.fx.burst('spark', p.headPos(V), 8 + lv * 3, { vy: 0.9 });
  if (trickWait(k) <= 0) { S.waves['t' + k] = Date.now() + 45000; const n = earn(2 + lv * 2, 'trick'); P.needs.love = Math.min(100, P.needs.love + 1 + lv); stat('shows'); app.say(`${TRICKS[k].name}! +${n}`, 'coin'); save(); } else app.say(`${TRICKS[k].name}!`);
}

// a lesson: tap when the shrinking ring meets the still one
export function lesson(k) {
  if (app.act) return; const P = pet(), pl = app.place; if (!pl.stage3) return;
  if (P.needs.sleep < 10 || P.needs.food < 10) { app.say(`${P.name} is too ${P.needs.sleep < 10 ? 'sleepy' : 'hungry'} to learn right now.`); sfx('no'); return; }
  const p = app.pet, at0 = p.root.position.clone(), yaw0 = p.root.rotation.y, c = p.evo.aura, B = 8, lv = trickLevel(P, k), R = 0.62 + 0.3 * p.size; let i = 0, t = 0, pts = 0, hits = 0, waiting = 0.7, over = false, done = false;
  const m = (col, o) => new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(1.6), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  const still = new T.Mesh(new T.TorusGeometry(1, 0.03, 10, 72), m('#ffe0a0', 0.9)), ring = new T.Mesh(new T.TorusGeometry(1, 0.02, 10, 72), m(c, 1)); still.scale.setScalar(R);
  const span = () => Math.max(0.85, 1.6 - lv * 0.12 - i * 0.04);
  app.setAct({
    key: 'trick', title: `Learning: ${TRICKS[k].name}`, hint: 'Tap when the moving ring meets the gold ring.', value: () => i / B * 100,
    cam(pos, look) { const q = pl.stage3, s = Math.max(1, p.size), z = innerWidth < innerHeight * 0.8 ? 1.4 : 1; pos.set(q.x + 0.3, q.y + 1.15 * s, q.z + 4.6 * s * z); look.set(q.x, q.y + 0.75 * s, q.z); },
    start() { p.root.position.copy(pl.stage3); p.face(0); p.pose = 'stand'; for (const o of [still, ring]) { o.position.set(pl.stage3.x, pl.stage3.y + R + 0.05, pl.stage3.z + 0.2); pl.scene.add(o); } ring.visible = false; },
    down() { this.key_(); },
    key_() {
      if (waiting > 0 || over || done) return; done = true; const err = Math.abs(this.r - 1);
      if (err < 0.14) { pts += 2; hits++; doTrick(p, k); sfx('star'); app.fx.burst('spark', p.headPos(V), 14, { vy: 1 }); still.scale.setScalar(R * 1.12); }
      else if (err < 0.34) { pts += 1; hits++; doTrick(p, k); sfx('heart'); app.fx.burst('spark', p.headPos(V), 6, { vy: 0.8 }); }
      else { p.shake = 0.35; sfx('bump'); }
      this.next(0.75);
    },
    next(w) { i++; waiting = w; ring.visible = false; if (i >= B && !over) { over = true; app.later(0.9, () => app.endAct(true)); } },
    r: 3,
    update(dt) {
      still.scale.setScalar(still.scale.x + (R - still.scale.x) * Math.min(1, dt * 6)); if (over) return;
      if (waiting > 0) { waiting -= dt; if (waiting <= 0 && i < B) { t = 0; done = false; ring.visible = true; } return; }
      t += dt; this.r = 2.7 - 2.35 * (t / span()); ring.scale.setScalar(R * Math.max(0.05, this.r)); ring.material.opacity = 0.5 + 0.5 * Math.max(0, 1 - Math.abs(this.r - 1));
      if (this.r < 0.5 && !done) { done = true; p.look = 0.5; this.next(0.5); }
    },
    end(natural) {
      for (const o of [still, ring]) { pl.scene.remove(o); o.geometry.dispose(); o.material.dispose(); } p.pose = 'stand'; p.hold = 0; p.root.position.copy(at0); p.face(yaw0);
      if (i < 3) return; const r = trickPay(k, pts, hits); sfx(r.up ? 'goal' : 'coin');
      app.results({ trick: k, title: r.first ? `${P.name} learned ${TRICKS[k].name}!` : TRICKS[k].name, line: `${hits} of ${B} on the beat`, coins: r.coins, xp: r.xp, note: r.up ? `Now level ${r.lv} of ${TRICK_MAX}` : '', again: () => lesson(k) });
    },
  });
}
