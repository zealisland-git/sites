// Tricks: each one is taught with its own game in the trick hall, and can be shown off anywhere.
import T from './three.js';
import { app } from './app.js';
import { S, pet, team, trickLevel, trickPay, earn, stat, save } from './state.js';
import { TRICKS, TRICK_MAX } from './data.js';
import { clamp, damp } from './build.js';
import { board, text, disc, star, paw, arrow, panel, rr } from './board.js';
import { sfx, pad, voice } from './audio.js';

const V = new T.Vector3(), TAU = Math.PI * 2, DIRS = ['left', 'up', 'down', 'right'], LC = { left: '#e0607a', up: '#e6ae5f', down: '#7fb3e0', right: '#8fc87a' };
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
  const p = app.pet, P = pet(), lv = trickLevel(P, k); if (!lv || app.act || app.frozen) return; if (app.place.key === 'isle') { app.vipTempt('trick'); return; } doTrick(p, k);
  for (const f of app.team || []) { const q = team().find(x => x.id === f.id); if (q && trickLevel(q, k)) setTimeout(() => doTrick(f.p, k), 140 + Math.random() * 160); }
  app.fx.burst('spark', p.headPos(V), 8 + lv * 3, { vy: 0.9 });
  if (trickWait(k) <= 0) { S.waves['t' + k] = Date.now() + 45000; const n = earn(2 + lv * 2, 'trick'); P.needs.love = Math.min(100, P.needs.love + 1 + lv); stat('shows'); app.say(`${TRICKS[k].name}! +${n}`, 'coin'); save(); } else app.say(`${TRICKS[k].name}!`);
}

// ---- the games. Each gets a context and returns { update(dt), draw(c), down, move, up, dir, press, done, score, progress } ------
const mid = X => ({ x: X.B.w / 2, y: X.B.h * 0.4 });
const GAMES = {
  // keep a wobbling marker in the middle while things fly past
  balance(X) {
    let x = 0, v = 0, t = 0, good = 0, px = 0, falls = 0, gust = 0, gx = 0, bug = null; const T0 = 18, zone = 0.42 - X.lv * 0.03;
    return { get done() { return t >= T0; }, get dbg() { return [x, v, falls]; }, get score() { return clamp(good / T0 * 1.14 - falls * 0.03, 0, 1); }, get progress() { return t / T0; }, move(a) { px = clamp((a - X.B.w / 2) / Math.min(260, X.B.w * 0.38), -1, 1); }, down(a) { this.move(a); },
      update(dt) { t += dt; gust -= dt; if (gust < 0) { gust = 2.7 - X.lv * 0.14 + Math.random() * 1.7; const s = Math.random() < 0.5 ? -1 : 1; gx = s * (1.15 + X.lv * 0.24 + t * 0.02); bug = { x: -s * 1.5, s }; } gx = damp(gx, 0, 2.6, dt); if (bug) { bug.x += bug.s * dt * 2.4; if (Math.abs(bug.x) > 1.8) bug = null; } const key = (app.keys.right ? 1 : 0) - (app.keys.left ? 1 : 0); v += (x * (1.25 + X.lv * 0.22) + gx + (key ? key * 2.8 : px * 3.5) + Math.sin(t * 1.7) * 0.25) * dt; v *= 1 - dt * 2.2; x += v * dt; if (Math.abs(x) > 1.15) { falls++; x = Math.sign(x) * 0.35; v = 0; gx = 0; X.miss(); } if (Math.abs(x) < zone) good += dt; X.p.root.rotation.z = damp(X.p.root.rotation.z, -x * 0.32, 8, dt); X.p.pose = 'sit'; },
      draw(c) { const { x: cx, y: cy } = mid(X), w = Math.min(X.B.w * 0.42, 280); c.lineWidth = 16; c.lineCap = 'round'; const A = (f, t2, col) => { c.beginPath(); c.arc(cx, cy + w * 1.25, w * 1.6, -Math.PI / 2 + f * 0.62, -Math.PI / 2 + t2 * 0.62); c.strokeStyle = col; c.stroke(); }; A(-1, 1, 'rgba(24,19,17,.7)'); A(-zone, zone, '#c9a04a'); const a = -Math.PI / 2 + clamp(x, -1.1, 1.1) * 0.62, mx = cx + Math.cos(a) * w * 1.6, my = cy + w * 1.25 + Math.sin(a) * w * 1.6; disc(c, mx, my, 17, Math.abs(x) < zone ? '#a3d06b' : '#e0604f', '#fff', 3); paw(c, mx, my, 9, '#fff'); if (bug) { const bx = cx + bug.x * w, by = cy - 30 + Math.sin(t * 9) * 12; c.save(); c.translate(bx, by); c.fillStyle = '#b48ad0'; const f = Math.abs(Math.sin(t * 18)); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 11 * f, 0, 12 * f + 2, 15, s * 0.4, 0, 7); c.fill(); } c.fillStyle = '#2a1f2a'; c.fillRect(-2, -12, 4, 24); c.restore(); } text(c, 'Move left and right to balance', cx, cy - w * 0.62, 17); } };
  },
  // hit the paws as they pop up, leave the thorns alone
  paws(X) {
    const N = 19 + X.lv * 2, list = []; let t = 0, n = 0, spawn = 0.6, hits = 0, bad = 0, gone = 0, good = 0;
    const at = i => { const { x, y } = mid(X), a = i / 8 * TAU - Math.PI / 2, rx = Math.min(X.B.w * 0.38, 330), ry = Math.min(X.B.h * 0.25, 190); return [x + Math.cos(a) * rx, y + 40 + Math.sin(a) * ry]; };
    return { get done() { return n >= N && !list.length; }, get score() { return clamp((hits - bad * 0.9) / Math.max(1, good * 0.96), 0, 1); }, get progress() { return n / N; },
      down(a, b) { let best = null, bd = 72; for (const q of list) { const [x, y] = at(q.i), d = Math.hypot(a - x, b - y); if (d < bd && !q.hit) { bd = d; best = q; } } if (!best) return; best.hit = 1; best.t = Math.min(best.t, 0.18); if (best.bad) { bad++; X.miss(); } else { hits++; X.hit(); X.p.paw = 0.6; } },
      press() { const q = list.find(z => !z.hit); if (!q) return; const [x, y] = at(q.i); this.down(x, y); },
      update(dt) { t += dt; spawn -= dt; if (spawn < 0 && n < N) { n++; spawn = Math.max(0.46, 1.0 - X.lv * 0.07 - n * 0.006); const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => !list.some(q => q.i === i)), b = Math.random() < 0.17 + X.lv * 0.03; if (!b) good++; list.push({ i: free[Math.floor(Math.random() * free.length)], t: Math.max(0.85, 1.75 - X.lv * 0.12 - n * 0.008), a: 0, bad: b }); } for (const q of [...list]) { q.t -= dt; q.a = damp(q.a, 1, 14, dt); if (q.t <= 0) { if (!q.hit && !q.bad) gone++; list.splice(list.indexOf(q), 1); } } },
      draw(c) { for (let i = 0; i < 8; i++) { const [x, y] = at(i); c.beginPath(); c.ellipse(x, y + 8, 46, 17, 0, 0, 7); c.fillStyle = 'rgba(20,14,12,.55)'; c.fill(); } for (const q of list) { const [x, y] = at(q.i), s = q.a * Math.min(1, q.t * 7) * 38, yy = y - s * 0.5; if (q.bad) { c.save(); c.translate(x, yy); c.rotate(t * 2); for (let k = 0; k < 10; k++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(-6, -s * 0.5); c.lineTo(0, -s * 1.15); c.lineTo(6, -s * 0.5); c.fillStyle = '#7a2f5a'; c.fill(); } c.restore(); disc(c, x, yy, s * 0.66, '#a83a6a', '#4a1a3a'); text(c, '!', x, yy + 1, s * 0.8, '#fff', { shadow: false }); } else { disc(c, x, yy, s, q.hit ? '#a3d06b' : '#f0c060', '#fff6e0', 3); paw(c, x, yy, s * 0.55, '#7a4a1c'); } } const { x, y } = mid(X); text(c, `${hits}`, x, y - Math.min(X.B.h * 0.25, 190) - 10, 30, '#ffe2a8', { head: 1, w: 400 }); } };
  },
  // follow the star round and round; it changes direction
  spin(X) {
    const T0 = 18; let t = 0, good = 0, a = -1, dir = 1, turn = 4.2, me = -1, warn = 0, ka = false; const tol = 0.78 - X.lv * 0.05, sp = () => 1.3 + X.lv * 0.15 + t * 0.018;
    return { get done() { return t >= T0; }, get score() { return clamp(good / T0 * 1.16, 0, 1); }, get progress() { return t / T0; }, move(x, y) { const m = mid(X); ka = false; me = Math.atan2(y - m.y, x - m.x); }, down(x, y) { this.move(x, y); },
      update(dt) { t += dt; turn -= dt; warn = turn < 0.9 ? 1 : 0; if (turn < 0) { dir = -dir; turn = 3.4 + Math.random() * 2.4 - X.lv * 0.2; sfx('tap'); } a += dir * sp() * dt; if (app.keys.left || app.keys.right) { ka = true; me += (app.keys.right ? 1 : -1) * dt * (sp() + 1.2); } const d = Math.abs(Math.atan2(Math.sin(a - me), Math.cos(a - me))); this.on = d < tol; if (this.on) { good += dt; if (Math.random() < dt * 5) X.spark(); } X.p.root.rotation.y = -me + Math.PI / 2; },
      draw(c) { const { x, y } = mid(X), r = Math.min(X.B.w * 0.36, X.B.h * 0.27, 210); disc(c, x, y, r, null, 'rgba(24,19,17,.55)', 46); disc(c, x, y, r, null, this.on ? 'rgba(163,208,107,.45)' : 'rgba(255,236,205,.18)', 40); for (let i = 1; i < 14; i++) disc(c, x + Math.cos(a - dir * i * 0.07) * r, y + Math.sin(a - dir * i * 0.07) * r, 12 - i * 0.8, `rgba(255,226,168,${0.4 - i * 0.027})`); star(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 25, warn && Math.sin(t * 30) > 0 ? '#ff8a6a' : '#ffd27a', t * 2); disc(c, x + Math.cos(me) * r, y + Math.sin(me) * r, 17, this.on ? 'rgba(163,208,107,.85)' : 'rgba(224,96,79,.8)', '#fff'); text(c, this.on ? 'Great, keep circling!' : 'Catch up with the star!', x, y - r - 46, 17); } };
  },
  // creep down while the owl sleeps, freeze when it looks
  lights(X) {
    let t = 0, prog = 0, state = 'sleep', st = 2, caught = 0, held = 0, safe = 0; const T0 = 26;
    return { get done() { return t >= T0 || prog >= 1; }, get score() { return clamp(prog * (1 - caught * 0.13) + (prog >= 1 ? Math.max(0, (T0 - t) / T0) * 0.15 : 0), 0, 1); }, get progress() { return prog; }, down() { this.h = 1; }, up() { this.h = 0; }, press() { held = 0.16; }, dir(d) { if (d === 'down') held = 0.2; },
      update(dt) { t += dt; st -= dt; held -= dt; safe -= dt; const hold = this.h || held > 0 || app.keys.down; if (st < 0) { if (state === 'sleep') { state = Math.random() < 0.25 + X.lv * 0.05 ? 'fake' : 'wake'; st = Math.max(0.3, 0.6 - X.lv * 0.05); } else if (state === 'wake') { state = 'look'; st = 0.9 + Math.random() * 1.1; sfx('no'); } else { state = 'sleep'; st = 0.9 + Math.random() * 1.8 - X.lv * 0.08; } } if (hold) { if (state === 'look') { if (safe < 0) { caught++; prog = Math.max(0, prog - 0.2); safe = 1.1; X.miss(); X.p.jump(0.5); this.h = 0; } } else { prog = Math.min(1, prog + dt * (0.15 - X.lv * 0.008)); if (Math.random() < dt * 3) X.spark(); } } X.p.pose = prog > 0.66 ? 'lie' : prog > 0.2 ? 'sit' : 'stand'; },
      draw(c) { const { x, y } = mid(X), oy = y - Math.min(X.B.h * 0.2, 130), look = state === 'look', half = state === 'wake' || state === 'fake'; c.save(); c.translate(x, oy); c.fillStyle = '#6a4a30'; c.beginPath(); c.ellipse(0, 6, 56, 62, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 20, -46); c.lineTo(s * 44, -72); c.lineTo(s * 46, -34); c.fill(); } c.fillStyle = '#d9b98a'; c.beginPath(); c.ellipse(0, 24, 34, 38, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { disc(c, s * 23, -14, 22, '#f4e6c8'); if (look) { disc(c, s * 23, -14, 16, '#ff9a2e'); disc(c, s * 23, -14, 8, '#120c08'); } else if (half) { c.save(); c.beginPath(); c.rect(s * 23 - 22, -14, 44, 22); c.clip(); disc(c, s * 23, -14, 15, '#ffb84a'); disc(c, s * 23, -14, 7, '#120c08'); c.restore(); } else { c.strokeStyle = '#4a3020'; c.lineWidth = 4; c.beginPath(); c.arc(s * 23, -18, 12, 0.3, Math.PI - 0.3); c.stroke(); } } c.fillStyle = '#e0a03a'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(0, 16); c.fill(); c.restore(); if (!look && !half) for (let i = 0; i < 3; i++) text(c, 'z', x + 62 + i * 14, oy - 50 - i * 18 - Math.sin(t * 2 + i) * 4, 16 + i * 5, '#bfd0e8', { head: 1, w: 400 }); rr(c, x - 130, oy + 82, 260, 12, 6); c.fillStyle = 'rgba(24,19,17,.7)'; c.fill(); rr(c, x - 130, oy + 82, 260 * prog + 1, 12, 6); c.fillStyle = look ? '#e0604f' : '#a3d06b'; c.fill(); text(c, look ? 'Freeze!' : half ? 'Careful…' : 'Hold to lie down slowly', x, oy + 116, 19, look ? '#ff9a8a' : '#f3ebde'); } };
  },
  // charge up and jump through moving hoops
  hoops(X) {
    const N = 8; let n = 0, t = 0, pw = 0, ch = false, wait = 0.5, tot = 0, y = 0.5, show = null; const ring = new T.Mesh(new T.TorusGeometry(0.62, 0.05, 12, 48), new T.MeshBasicMaterial({ color: '#ffc860' })); ring.rotation.x = Math.PI / 2; ring.position.set(X.q.x, 1, X.q.z); X.pl.scene.add(ring);
    const go = () => { if (!ch) return; ch = false; const e = Math.abs(pw - y), s = clamp(1.2 - e * (4.6 + X.lv * 0.7), 0, 1); tot += s; n++; X.p.jump(0.5 + pw * 1.1); show = { t: 0.9, s }; if (s > 0.45) X.hit(s > 0.9); else X.miss(); wait = 0.85; };
    return { get done() { return n >= N && wait <= 0; }, get score() { return clamp(tot / N, 0, 1); }, get progress() { return n / N; }, down() { if (wait <= 0 && n < N) { ch = true; pw = 0; } }, up() { go(); }, press() { if (wait > 0 || n >= N) return; if (ch) go(); else { ch = true; pw = 0; } },
      update(dt) { t += dt; wait -= dt; if (show) { show.t -= dt; if (show.t < 0) show = null; } const sp = 0.75 + X.lv * 0.12 + n * 0.07; y = 0.5 + 0.4 * Math.sin(t * sp * 1.7 + Math.sin(t * 0.7) * (n > 3 ? 1.4 : 0.5)); if (ch) { pw += dt * (0.62 + X.lv * 0.05); if (pw > 1.05) { pw = 1.05; go(); } } ring.position.y = X.q.y + 0.45 + y * 1.5; ring.material.color.set(show && show.s > 0.45 ? '#a3ff6b' : '#ffc860'); },
      draw(c) { const { x, y: cy } = mid(X), gx = x + Math.min(X.B.w * 0.36, 280), h = Math.min(X.B.h * 0.44, 320), top = cy - h / 2; panel(c, gx - 24, top - 10, 48, h + 20, 24); const Y = v => top + h * (1 - clamp(v, 0, 1.05)); rr(c, gx - 12, Y(pw), 24, top + h - Y(pw), 10); c.fillStyle = ch ? '#e6ae5f' : 'rgba(230,174,95,.35)'; c.fill(); c.strokeStyle = '#fff6e0'; c.lineWidth = 5; c.beginPath(); c.ellipse(gx, Y(y), 30, 11, 0, 0, 7); c.stroke(); if (show) text(c, show.s > 0.9 ? 'Right through!' : show.s > 0.45 ? 'Made it' : 'Missed', x, top - 10, 28, show.s > 0.45 ? '#ffe2a8' : '#ff9a8a', { head: 1, w: 400 }); else text(c, 'Hold to charge, let go level with the hoop', x, top - 10, 16); }, end() { X.pl.scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); } };
  },
  // watch the moves, then repeat them (later rounds run backwards)
  echo(X) {
    const rounds = 4; let r = 0, seq = [], phase = 'show', i = 0, t = 0.8, got = 0, lit = null, litT = 0, tot = 0, back = false, over = 0; const len = () => 3 + r + Math.floor(X.lv / 2), act = d => { if (d === 'up') X.p.jump(0.7); else if (d === 'down') X.p.bow = 0.7; else X.p.lookTo = d === 'left' ? -0.8 : 0.8; };
    const start = () => { seq = Array.from({ length: len() }, () => DIRS[Math.floor(Math.random() * 4)]); back = X.lv >= 2 ? r % 2 === 1 : r === 3; phase = 'show'; i = 0; t = 0.9; got = 0; }; start();
    const b = d => { const { x, y } = mid(X), s = Math.min(X.B.w * 0.2, 104); return { left: [x - s * 1.15, y + 30], right: [x + s * 1.15, y + 30], up: [x, y + 30 - s * 1.0], down: [x, y + 30 + s * 1.0] }[d]; };
    const guess = d => { if (phase !== 'go') return; lit = d; litT = 0.25; act(d); const want = back ? seq[seq.length - 1 - got] : seq[got]; pad(DIRS.indexOf(d)); if (d === want) { got++; if (got === seq.length) { tot += 1; X.hit(true); phase = 'rest'; t = 0.9; } } else { tot += got / seq.length * 0.4; X.miss(); phase = 'rest'; t = 1.0; } };
    return { get done() { return over; }, get score() { return clamp(tot / rounds, 0, 1); }, get progress() { return r / rounds; }, dir: guess, down(x, y) { let bd = 70, best = null; for (const d of DIRS) { const [a, c] = b(d), q = Math.hypot(x - a, y - c); if (q < bd) { bd = q; best = d; } } if (best) guess(best); this.s = [x, y]; },
      update(dt) { t -= dt; litT -= dt; if (phase === 'show' && t < 0) { if (i < seq.length) { lit = seq[i]; litT = 0.36; act(lit); pad(DIRS.indexOf(lit)); i++; t = Math.max(0.36, 0.66 - X.lv * 0.05); } else { phase = 'go'; t = 99; } } if (phase === 'rest' && t < 0) { r++; if (r >= rounds) over = 1; else start(); } },
      draw(c) { for (const d of DIRS) { const [x, y] = b(d), on = lit === d && litT > 0, s = on ? 46 : 40; disc(c, x, y, s, on ? LC[d] : 'rgba(24,19,17,.72)', LC[d], 3); arrow(c, x, y, s * 0.5, d, on ? '#1b130d' : LC[d]); } const { x, y } = mid(X); text(c, phase === 'show' ? (back ? 'Watch… you will repeat it BACKWARDS' : 'Watch the moves') : phase === 'go' ? `${back ? 'Backwards! ' : 'Your turn! '}${got} / ${seq.length}` : got === seq.length ? 'Perfect memory!' : 'Not quite', x, y - Math.min(X.B.w * 0.2, 104) * 1.0 - 46, 19, back ? '#ffb0a0' : '#f3ebde'); } };
  },
  // steer your voice through the notes
  sing(X) {
    const T0 = 22, notes = []; let t = 0, vy = 0.5, ty = 0.5, got = 0, all = 0, sp = 0, bad = 0; const f = q => 0.5 + 0.34 * Math.sin(q * (1.1 + X.lv * 0.1)) + 0.12 * Math.sin(q * 2.7 + 1);
    return { get done() { return t >= T0 && !notes.length; }, get score() { return clamp((got - bad * 1.5) / Math.max(1, all), 0, 1); }, get progress() { return t / T0; }, get dbg() { return [got, all, bad, vy, ty, notes.slice(0, 3)]; }, move(x, y) { const m = mid(X), h = Math.min(X.B.h * 0.4, 300); ty = clamp((y - (m.y - h / 2)) / h, 0, 1); }, down(x, y) { this.move(x, y); },
      update(dt) { t += dt; if (app.keys.up) ty = clamp(ty - dt * 1.1, 0, 1); if (app.keys.down) ty = clamp(ty + dt * 1.1, 0, 1); vy = damp(vy, ty, 9, dt); sp -= dt; if (sp < 0 && t < T0 - 1.6) { sp = Math.max(0.24, 0.42 - X.lv * 0.03); const y = clamp(f(t) + (Math.random() - 0.5) * 0.06, 0.06, 0.94); if (Math.random() < 0.13 + X.lv * 0.02) notes.push({ x: 1, y: clamp(y + (Math.random() < 0.5 ? -0.28 : 0.28), 0.05, 0.95), bad: 1 }); notes.push({ x: 1, y }); all++; } for (const n of [...notes]) { n.x -= dt * (0.46 + X.lv * 0.035); if (n.x < 0.12 && !n.hit && n.x > 0.02 && Math.abs(n.y - vy) < 0.1) { n.hit = 1; notes.splice(notes.indexOf(n), 1); if (n.bad) { bad++; X.miss(); } else { got++; pad(Math.min(3, Math.floor((1 - n.y) * 4)), 0.18); X.p.chew = 0.3; if (got % 6 === 0) X.hit(); } } else if (n.x < -0.05) notes.splice(notes.indexOf(n), 1); } },
      draw(c) { const m = mid(X), w = Math.min(X.B.w * 0.9, 720), h = Math.min(X.B.h * 0.4, 300), x0 = m.x - w / 2, y0 = m.y - h / 2; panel(c, x0, y0 - 14, w, h + 28, 18, 'rgba(24,19,17,.6)'); c.strokeStyle = 'rgba(255,236,205,.14)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x0 + 10, y0 + h * (0.1 + i * 0.2)); c.lineTo(x0 + w - 10, y0 + h * (0.1 + i * 0.2)); c.stroke(); } for (const n of notes) { const a = x0 + n.x * w, b = y0 + n.y * h; if (n.bad) { disc(c, a, b, 13, '#a83a6a', '#4a1a3a'); text(c, '✕', a, b + 1, 15, '#fff', { shadow: false }); } else { c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(a, b, 11, 8, -0.4, 0, 7); c.fill(); c.fillRect(a + 8, b - 30, 3, 30); } } const a = x0 + 0.07 * w, b = y0 + vy * h; for (let i = 3; i > 0; i--) disc(c, a, b, 14 + i * 5 + Math.sin(t * 9) * 2, null, `rgba(163,208,107,${0.35 - i * 0.08})`, 3); disc(c, a, b, 14, '#a3d06b', '#fff'); text(c, 'Move up and down to sing the notes', m.x, y0 - 34, 16); } };
  },
  // arrows on the beat
  dance(X) {
    const bpm = 96 + X.lv * 8, beat = 60 / bpm, N = 30 + X.lv * 3, notes = []; let t = -1.2, tot = 0, nx = 0, made = 0, fb = { left: 0, up: 0, down: 0, right: 0 }, word = null, streak = 0, tick = 0, resolved = 0;
    for (let i = 0, b = 2; i < N; i++) { notes.push({ b: b * beat, d: DIRS[Math.floor(Math.random() * 4)] }); b += i % 8 > 4 && Math.random() < 0.35 + X.lv * 0.07 ? 0.5 : 1; if (X.lv >= 3 && Math.random() < 0.1 && i < N - 1) { notes.push({ b: (b - 1) * beat, d: DIRS[(DIRS.indexOf(notes[notes.length - 1].d) + 2) % 4] }); i++; } } const M = notes.length; void nx; void made;
    const lane = d => { const { x } = mid(X), s = Math.min(X.B.w * 0.21, 92); return x + (DIRS.indexOf(d) - 1.5) * s; }, ty = () => mid(X).y + Math.min(X.B.h * 0.2, 150), say = (s, g) => { word = { s, t: 0.55, g }; };
    const hit = d => { fb[d] = 0.16; let best = null, bd = 0.24; for (const n of notes) if (!n.off && n.d === d && Math.abs(n.b - t) < bd) { bd = Math.abs(n.b - t); best = n; } if (!best) { streak = 0; tot = Math.max(0, tot - 0.35); return; } best.off = 1; resolved++; const s = bd < 0.07 ? 1 : bd < 0.14 ? 0.75 : 0.4; tot += s; streak++; say(s === 1 ? (streak > 9 ? `Perfect! ×${streak}` : 'Perfect!') : s > 0.5 ? 'Good' : 'Okay', true); pad(DIRS.indexOf(d), 0.2); if (d === 'up') X.p.jump(0.5); else if (d === 'down') X.p.bow = 0.35; else X.p.spin = Math.max(X.p.spin, streak % 8 === 0 ? 1 : 0); X.p.joy = 0.5; if (streak % 8 === 0) X.hit(true); };
    return { get done() { return resolved >= M; }, get score() { return clamp(tot / M, 0, 1); }, get progress() { return resolved / M; }, dir: hit, down(x, y) { let best = null, bd = 60; for (const d of DIRS) { const q = Math.abs(x - lane(d)); if (q < bd) { bd = q; best = d; } } if (best && y > mid(X).y - 60) hit(best); },
      update(dt) { t += dt; for (const k of DIRS) fb[k] -= dt; if (word) { word.t -= dt; if (word.t < 0) word = null; } tick -= dt; if (tick < 0) { tick += beat; sfx('tap'); } for (const n of notes) if (!n.off && t - n.b > 0.24) { n.off = 1; resolved++; streak = 0; say('Miss', false); } },
      draw(c) { const y = ty(), top = mid(X).y - Math.min(X.B.h * 0.32, 240), s = Math.min(X.B.w * 0.21, 92); panel(c, lane('left') - s * 0.55, top, s * 4.1, y - top + s * 0.6, 18, 'rgba(24,19,17,.55)'); for (const d of DIRS) { disc(c, lane(d), y, s * 0.4, fb[d] > 0 ? LC[d] : 'rgba(255,236,205,.08)', LC[d], 3); arrow(c, lane(d), y, s * 0.22, d, 'rgba(255,255,255,.35)'); } for (const n of notes) { if (n.off) continue; const q = n.b - t; if (q > 1.7) continue; const yy = y - q / 1.7 * (y - top); if (yy < top) continue; disc(c, lane(n.d), yy, s * 0.34, LC[n.d], '#fff', 2); arrow(c, lane(n.d), yy, s * 0.2, n.d, '#1b130d'); } if (word) text(c, word.s, mid(X).x, top - 22, 28, word.g ? '#ffe2a8' : '#ff9a8a', { head: 1, w: 400 }); else if (t < 0) text(c, 'Tap the lanes, or use the arrow keys', mid(X).x, top - 22, 17); } };
  },
};

export function lesson(k) {
  if (app.act) return; const P = pet(), pl = app.place; if (!pl.stage3) return;
  if (P.needs.sleep < 10 || P.needs.food < 10) { app.say(`${P.name} is too ${P.needs.sleep < 10 ? 'sleepy' : 'hungry'} to learn right now.`); sfx('no'); return; }
  const p = app.pet, at0 = p.root.position.clone(), yaw0 = p.root.rotation.y, lv = trickLevel(P, k), B = board(), tr = TRICKS[k]; let over = false, count = 2.2, hits = 0;
  const X = { lv, p, B, pl, q: pl.stage3, k, hit(big) { hits++; sfx(big ? 'star' : 'heart'); app.fx.burst('spark', p.headPos(V), big ? 14 : 6, { vy: 0.9 }); }, miss() { p.shake = 0.35; sfx('bump'); }, spark() { app.fx.burst('spark', p.headPos(V), 2, { vy: 0.7 }); } };
  const G = GAMES[tr.game](X), play = f => e => { if (count > 0 || over) return; G[f] && G[f](e ? e.clientX : 0, e ? e.clientY : 0); };
  app.setAct({
    key: 'trick', G, title: `Learning: ${tr.name}`, hint: tr.how, value: () => G.progress * 100,
    cam(pos, look) { const q = pl.stage3, s = Math.max(1, p.size), z = innerWidth < innerHeight * 0.8 ? 1.4 : 1; pos.set(q.x, q.y + 1.25 * s, q.z + 4.9 * s * z); look.set(q.x, q.y + 0.85 * s, q.z); },
    start() { p.root.position.copy(pl.stage3); p.face(0); p.pose = 'stand'; document.body.classList.add('boarding'); sfx('tap'); },
    down: play('down'), move: play('move'), up: e => G.up && G.up(e ? e.clientX : 0, e ? e.clientY : 0), key_() { if (count <= 0 && !over && G.press) G.press(); }, dir(d) { if (count > 0 || over) return; if (G.dir) G.dir(d); else if (d === 'up' && G.press) G.press(); },
    update(dt) {
      if (count > 0) { const was = Math.ceil(count); count -= dt; if (Math.ceil(count) !== was && count > 0) sfx('tap'); } else if (!over) { G.update(dt); if (G.done) { over = true; const s = G.score; if (s > 0.5) { doTrick(p, k); app.fx.burst('heart', p.headPos(V), 16, { vy: 1 }); } app.later(1.1, () => app.endAct(true)); } }
      const c = B.begin(); G.draw(c); if (count > 0) { c.fillStyle = 'rgba(10,8,7,.35)'; c.fillRect(0, 0, B.w, B.h); text(c, tr.how, B.w / 2, B.h * 0.34, Math.min(26, B.w / 20), '#f3ebde', { head: 1, w: 400 }); text(c, count < 0.4 ? 'Go!' : Math.ceil(count), B.w / 2, B.h * 0.45, 60, '#ffe2a8', { head: 1, w: 400 }); }
    },
    end(natural) {
      document.body.classList.remove('boarding'); B.close(); G.end && G.end(); p.pose = 'stand'; p.hold = 0; p.root.rotation.z = 0; p.root.position.copy(at0); p.face(yaw0); p.lookTo = 0;
      if (!natural) return; const s = G.score, pts = s < 0.3 ? 1 : s < 0.5 ? 2 : s < 0.7 ? 4 : s < 0.87 ? 6 : 8, st = s < 0.3 ? 1 : s < 0.5 ? 2 : s < 0.7 ? 3 : s < 0.87 ? 4 : 5, best = !S.lessons[k] || s * 100 > S.lessons[k] + 0.5; S.lessons[k] = Math.max(S.lessons[k] || 0, s * 100); const r = trickPay(k, pts, Math.round(s * 8)); sfx(r.up ? 'goal' : 'coin');
      app.results({ trick: k, title: r.first ? `${P.name} learned ${tr.name}!` : tr.name, line: `${'★'.repeat(st)}${'☆'.repeat(5 - st)}  ${Math.round(s * 100)}%${best && s > 0.2 ? ' · your best' : ''}`, coins: r.coins, xp: r.xp, note: r.up ? `Now level ${r.lv} of ${TRICK_MAX}` : '', again: () => lesson(k) });
    },
  });
}
