// Two more jobs: the weapon smith at the forge, and the snack thrower who feeds the Arena crowd.
import T from './three.js';
import { app } from './app.js';
import { S, pet, jobPay } from './state.js';
import { JOBS, FOODS } from './data.js';
import { WEAPONS, SHIELDS } from './battle.js';
import { clamp, damp } from './build.js';
import { board, text, disc, panel, rr, pic, drawPic } from './board.js';
import { armModel, armOf } from './weapons.js';
import { rot } from './build.js';
import { sfx, voice } from './audio.js';

const V = new T.Vector3(), TAU = Math.PI * 2, pickN = (a, n) => { const b = [...a], o = []; while (o.length < n && b.length) o.push(b.splice(Math.floor(Math.random() * b.length), 1)[0]); return o; };
const pays = (id, points, coins, line, again) => { const r = jobPay(id, Math.round(points), Math.round(coins)); sfx('goal'); app.results({ job: id, title: JOBS[id].name, line, ...r, again }); };
// the top line every one of these jobs has: what is done, the time left and a Stop button
const top = (c, B, words, left) => { text(c, words, B.w / 2, 34, 22, '#ffe2a8', { head: 1, w: 400 }); rr(c, B.w / 2 - 150, 54, 300, 7, 4); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); rr(c, B.w / 2 - 150, 54, 300 * clamp(left, 0.001, 1), 7, 4); c.fillStyle = '#e6ae5f'; c.fill(); rr(c, B.w - 98, 16, 82, 38, 10); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); text(c, 'Stop', B.w - 57, 36, 15); };
const onStop = (B, e) => e.clientX > B.w - 110 && e.clientY < 60;

// ---- weapon smith: heat the metal, hammer it into shape, cool it in the water --------------------------
const wpic = id => pic('arm', id, () => rot(armModel(id), 0, SHIELDS[id] ? -0.45 : -0.3, SHIELDS[id] ? 0 : -0.5));
export function smith(again) {
  const B = board(), p = app.pet, pl = app.place, lv = S.jobs.weapon.lv, pos = p.root.position.clone(), T0 = 80, F = pl.forge, names = [...Object.keys(WEAPONS), ...Object.keys(SHIELDS)].slice(1);
  let t = 0, step = 'heat', id = '', heat = 0, hold = false, good = 0, burnt = 0, spots = [], n = 0, hits = [], gauge = 0, zone = 50, made = 0, coins = 0, points = 0, best = 0, word = null, pause = 0, over = false, wet = 0, glowT = 0; const order = pickN(names, 18), BEATS = 4 + Math.min(4, Math.floor(lv / 2)), LO = 60, HI = 84;
  const fresh = () => { id = order[made % order.length]; wpic(id); step = 'heat'; heat = 8; good = 0; burnt = 0; hits = []; n = 0; spots = Array.from({ length: BEATS }, (_, i) => ({ u: (i + 0.5) / BEATS - 0.5 + (Math.random() - 0.5) * 0.1, v: (Math.random() - 0.5) * 0.26, k: 0 })).sort(() => Math.random() - 0.5); wet = 0; };
  const tell = (s, g) => { word = { s, g, t: 0.9 }; }, size = () => Math.min(B.w * 0.72, B.h * 0.4, 360), mid = () => ({ x: B.w / 2, y: B.h * 0.54 }), spot = q => { const s = size(), a = -0.5; return { x: mid().x + (q.u * Math.cos(a) - q.v * Math.sin(a)) * s, y: mid().y + (q.u * Math.sin(a) + q.v * Math.cos(a)) * s }; }, R0 = () => Math.max(22, size() * 0.1), pace = () => 1.15 - Math.min(0.4, lv * 0.04);
  function strike() { const q = spots[n]; if (!q) return; const off = Math.abs(q.k - 1), s = off < 0.1 ? 1 : off < 0.2 ? 0.8 : off < 0.36 ? 0.45 : 0.1; hits.push(s); tell(s === 1 ? 'Perfect!' : s > 0.7 ? 'Clang!' : s > 0.3 ? (q.k < 1 ? 'A bit early' : 'A bit late') : 'Missed!', s > 0.4); sfx(s > 0.4 ? 'crack' : 'bump'); p.roar = 0.3; p.jump(0.5); app.shake = Math.max(app.shake || 0, s * 0.22); if (F) app.fx.burst('spark', V.copy(F.anvil), 6 + s * 12, { vy: 1.6, color: '#ffb04a', size: 0.18 }); glowT = 1; next(); }
  function next() { n++; if (n >= spots.length) { step = 'cool'; gauge = 0; zone = 35 + Math.random() * 45; } }
  function dip() { const d = Math.abs(gauge % 200 > 100 ? 200 - gauge % 200 : gauge % 200) - zone, w = Math.max(6, 11 - lv * 0.5), c = Math.abs(d) < w * 0.5 ? 1 : Math.abs(d) < w ? 0.8 : Math.abs(d) < w * 2 ? 0.45 : 0.1; sfx('splash'); wet = 1; const h = clamp(1 - burnt * 0.4, 0, 1), m = hits.reduce((a, b) => a + b, 0) / Math.max(1, hits.length), q = h * 0.2 + m * 0.55 + c * 0.25, pay = Math.round(JOBS.weapon.base * (0.3 + q * 0.9)); made++; coins += pay; points += 1.5 + q * 4; best = Math.max(best, q); step = 'done'; pause = 1.5; tell(`${q > 0.93 ? 'A masterpiece!' : q > 0.75 ? 'Very fine work!' : q > 0.5 ? 'It will do.' : 'A bit crooked…'} +${pay}`, q > 0.5); if (q > 0.75) { p.joy = 2; sfx('star'); } else sfx(q > 0.5 ? 'ding' : 'no'); if (F) for (let i = 0; i < 14; i++) app.fx.add('smoke', V.set(F.tub.x + (Math.random() - 0.5) * 0.5, F.tub.y, F.tub.z), { vy: 0.9, size: 0.5, life: 1.2 }); }
  const press = () => { if (over) return; if (step === 'heat') hold = true; else if (step === 'hammer') strike(); else if (step === 'cool') dip(); };
  fresh();
  app.setAct({
    key: 'job', game: true, value: null, dbg: () => ({ step, heat, n, spots, gauge, zone, made, coins, t }), focus: F ? F.stand : pos,
    cam(a, l) { if (innerWidth < innerHeight * 0.85) { a.set(F.anvil.x + 0.9, 4.6, F.anvil.z + 6.4); l.set(F.anvil.x + 0.1, 0.35, F.anvil.z - 0.4); } else { a.set(F.anvil.x + 1.5, 2.2, F.anvil.z + 3.9); l.set(F.anvil.x + 0.55, 0.45, F.anvil.z - 0.6); } },
    start() { document.body.classList.add('boarding'); app.padKey = press; p.fitTo = Math.min(1, 1.0 / (p.size / p.fit)); p.root.position.copy(F.stand); p.face(-1.25); pl.keeper.root.visible = false; pl.keeper.away = true; p.pose = 'stand'; },
    down(e) { if (onStop(B, e)) { app.endAct(); return; } if (step === 'hammer') { const q = spots[n], s = spot(q); if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > R0() * 2.4) { tell('Hit the glowing spot', false); return; } } press(); }, up() { hold = false; },
    key_() { press(); if (step === 'heat') { clearTimeout(p.hk); p.hk = setTimeout(() => { hold = false; }, 260); } },
    update(dt) {
      t += dt; glowT = Math.max(0, glowT - dt * 4); if (word) { word.t -= dt; if (word.t < 0) word = null; }
      if (step === 'heat') {
        heat = clamp(heat + (hold ? 46 : -24) * dt, 0, 100); if (hold && Math.random() < dt * 8) { sfx('fire'); } if (heat > LO && heat < HI) good += dt; if (heat > 93) { burnt = Math.min(1, burnt + dt * 0.8); if (!word) tell('Too hot!', false); }
        if (good > 1.5) { step = 'hammer'; hold = false; n = 0; sfx('ding'); tell('Hammer it!', true); }
      } else if (step === 'hammer') { const q = spots[n]; q.k += dt / pace(); if (q.k > 1.5) { hits.push(0); tell('Too slow!', false); sfx('no'); next(); } } else if (step === 'cool') gauge += dt * (85 + lv * 6);
      else if (step === 'done') { pause -= dt; wet = Math.max(0, wet - dt * 0.5); if (pause < 0) { if (t >= T0) { if (!over) { over = true; app.later(0.2, () => app.endAct(true)); } } else fresh(); } }
      p.speed = 0; if (F && step === 'heat' && hold && Math.random() < dt * 20) app.fx.add('spark', V.set(F.fire.x + (Math.random() - 0.5) * 0.8, F.fire.y, F.fire.z), { vy: 1.8, size: 0.2, life: 0.9, color: '#ff9a4a' }); draw();
    },
    end(natural) { document.body.classList.remove('boarding'); app.padKey = null; B.close(); pl.keeper.root.visible = true; pl.keeper.away = false; p.root.position.copy(pos); p.face(0); app.fitPet(); if (!made) { if (natural) app.say('Nothing was finished this time.'); return; } pays('weapon', points, coins, `${made} ${made === 1 ? 'piece' : 'pieces'} made, the best one ${Math.round(best * 100)}% perfect`, again); },
  });
  let tint = null;
  function piece(c, x, y, s) { // the metal: a glowing bar that turns into the weapon, blow by blow
    const im = wpic(id), k = step === 'heat' ? 0 : step === 'hammer' ? n / spots.length : 1, hot = step === 'heat' ? heat / 100 : step === 'hammer' ? 0.85 - k * 0.2 : step === 'cool' ? 0.6 : wet * 0.4;
    if (k < 1) { c.save(); c.globalAlpha = 1 - k * 0.9; c.translate(x, y); c.rotate(-0.5); const g = c.createLinearGradient(-s / 2, 0, s / 2, 0), col = `rgb(${Math.round(70 + hot * 185)},${Math.round(64 + hot * 110)},${Math.round(66 + hot * 10)})`; g.addColorStop(0, '#5a5450'); g.addColorStop(0.25, col); g.addColorStop(1, col); rr(c, -s * 0.46, -s * 0.11, s * 0.92, s * 0.22, 10); c.shadowColor = `rgba(255,140,40,${hot})`; c.shadowBlur = 50 * hot; c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.14)'; rr(c, -s * 0.44, -s * 0.09, s * 0.88, s * 0.05, 5); c.fill(); c.restore(); }
    if (k > 0 && im.complete && im.naturalWidth) { tint = tint || document.createElement('canvas'); const z = 320; if (tint.width !== z) tint.width = tint.height = z; const q = tint.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, z, z); q.globalAlpha = 1; q.drawImage(im, 0, 0, z, z); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = clamp(hot * 0.9, 0, 1); q.fillStyle = '#ff8a2e'; q.fillRect(0, 0, z, z); c.save(); c.globalAlpha = clamp(k * 1.15, 0, 1); c.shadowColor = `rgba(255,140,40,${hot})`; c.shadowBlur = 40 * hot; const w = s * 1.25; c.drawImage(tint, x - w / 2, y - w / 2, w, w); c.restore(); }
  }
  function bar(c, x, y, w, v, lo, hi, gold, words) { panel(c, x - w / 2 - 16, y - 34, w + 32, 70, 16); text(c, words, x, y - 15, Math.min(16, B.w / 26)); rr(c, x - w / 2, y + 4, w, 16, 8); c.fillStyle = 'rgba(255,236,205,.14)'; c.fill(); rr(c, x - w / 2 + w * lo / 100, y + 4, w * (hi - lo) / 100, 16, 6); c.fillStyle = gold; c.fill(); rr(c, x - w / 2 + w * v / 100 - 3, y - 1, 6, 26, 3); c.fillStyle = '#fff'; c.fill(); }
  function draw() {
    const c = B.begin(), s = size(), m = mid(), w = Math.min(B.w * 0.8, 420); c.fillStyle = 'rgba(14,9,6,.34)'; c.fillRect(0, 0, B.w, B.h); top(c, B, `${made} made · ${coins} coins`, 1 - t / T0);
    text(c, `Order: ${armOf(id).name}`, m.x, 84, 18, '#f3ebde', { head: 1, w: 400 }); const sh = glowT * 6; piece(c, m.x + (Math.random() - 0.5) * sh, m.y + (Math.random() - 0.5) * sh, s);
    const by = Math.min(B.h - 60, m.y + s * 0.62 + 34);
    if (step === 'heat') { bar(c, m.x, by, w, heat, LO, HI, '#e6ae5f', 'Hold to blow on the fire. Keep it in the gold.'); if (good > 0) { c.beginPath(); c.arc(m.x, m.y, s * 0.5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(good / 1.5, 0, 1)); c.strokeStyle = 'rgba(255,214,140,.8)'; c.lineWidth = 6; c.stroke(); } }
    else if (step === 'hammer') { const q = spots[n]; if (q) { const a = spot(q), r = R0(); disc(c, a.x, a.y, r, 'rgba(255,240,190,.55)', '#fff3c8', 3); disc(c, a.x, a.y, r * (1 + Math.max(0, 1 - q.k) * 2.2), null, q.k > 1.2 ? '#ff9a8a' : '#ffe2a8', 4); } text(c, 'Tap the glowing spot when the ring closes on it', m.x, by, Math.min(17, B.w / 26)); text(c, `${n} of ${spots.length}`, m.x, by + 24, 14, 'rgba(255,255,255,.7)'); }
    else if (step === 'cool') { const g = gauge % 200, v = g > 100 ? 200 - g : g, h = Math.max(6, 11 - lv * 0.5); bar(c, m.x, by, w, v, zone - h, zone + h, '#6fb4e0', 'Into the water! Tap when the marker is in the blue.'); }
    if (word) text(c, word.s, m.x, m.y - s * 0.62 - 6, Math.min(30, B.w / 14), word.g ? '#ffe2a8' : '#ff9a8a', { head: 1, w: 400 });
  }
}

// ---- snack thrower: the crowd is hungry. Pick the snack a pet wants, then throw it up to its seat --------
export function snacks(again) {
  const B = board(), p = app.pet, pl = app.place, lv = S.jobs.arena.lv, pos = p.root.position.clone(), T0 = 70, C = pl.ringSpot, all = ['apple', 'banana', 'sandwich', 'cookie', 'cheese', 'grapes', 'slice', 'carrot', 'popcorn', 'strawberry', 'lolly', 'peanut', 'taco', 'pancake'].filter(k => FOODS[k]), tray = pickN(all.length >= 5 ? all : Object.keys(FOODS), lv > 5 ? 5 : 4), seats = pl.seats.map(q => ({ p: q, want: '', left: 0, full: 0, wait: Math.random() * 3 + 0.4 }));
  // everybody moves to the steps at the back, where they can all be seen
  const was = seats.map(q => [q.p.root.position.clone(), q.p.root.rotation.y]), rowA = was[0][0].clone(), rowB = was[1][0].clone(), wide = innerWidth < innerHeight * 0.85 ? 3 + innerWidth / innerHeight * 5.2 : Math.min(13.2, 5.4 + innerWidth / innerHeight * 5); seats.forEach((q, i) => { const r = i % 2 ? rowB : rowA; q.p.root.position.set(C.x + ((i + 0.5) / seats.length - 0.5) * wide, r.y, r.z); q.p.face(0); });
  let t = 0, pick = 0, soon = 0.4, fly = [], ok = 0, bad = 0, streak = 0, best = 0, coins = 0, word = null, over = false; tray.forEach(k => pic('food', k));
  const tell = (s, g) => { word = { s, g, t: 0.9 }; }, slot = i => { const w = Math.min(104, (B.w - 24) / tray.length); return { x: B.w / 2 + (i - (tray.length - 1) / 2) * w, y: B.h - 64, r: Math.min(44, w * 0.45) }; }, bub = q => { q.p.root.updateMatrixWorld(); V.setFromMatrixPosition(q.p.root.matrixWorld); V.y += q.p.size * 1.02 + 0.5; const s = app.toScreen(V); return { x: clamp(s.x, 40, B.w - 40), y: clamp(s.y, 100, B.h - 160) }; }, long = () => Math.max(4.2, 8.4 - lv * 0.3 - t * 0.022);
  function toss(q) {
    if (over) return; const b = bub(q), a = slot(pick); fly.push({ id: tray[pick], q, x: a.x, y: a.y - 20, tx: b.x, ty: b.y + 30, a: 0, r: Math.random() * 6 }); sfx('jump'); p.roar = 0.3; V.setFromMatrixPosition(q.p.root.matrixWorld); p.face(Math.atan2(V.x - p.root.position.x, V.z - p.root.position.z));
  }
  function land(f) { const q = f.q; if (!q.want) { tell('Nobody wanted that.', false); sfx('bump'); bad++; streak = 0; return; } if (q.want === f.id) { const sp = q.left / q.full; ok++; streak++; best = Math.max(best, streak); const pay = JOBS.arena.base * (0.5 + sp * 0.5) + Math.min(1.5, streak * 0.15); coins += pay; q.p.joy = 1.6; q.p.jump(1.6); if (q.p.d) voice(q.p.d.species); sfx(streak % 5 ? 'ding' : 'star'); tell(streak % 5 ? (sp > 0.6 ? 'So fast!' : 'Yum!') : `${streak} in a row!`, true); } else { bad++; streak = 0; q.p.sad = 1; setTimeout(() => { q.p.sad = 0; }, 900); tell('That is not what they asked for', false); sfx('no'); } q.want = ''; q.wait = 1.2 + Math.random() * 2; }
  const choose = i => { if (i < tray.length) { pick = i; sfx('tap'); } };
  app.setAct({
    key: 'job', game: true, value: null, dbg: () => ({ t, seats, tray, ok, bad, toss, choose }), focus: C,
    cam(a, l) { const k = innerWidth / innerHeight; a.set(C.x, k < 0.85 ? 4.4 : 3.3, C.z + (k < 0.85 ? 8.6 : 5.6)); l.set(C.x, k < 0.85 ? 0.7 : 0.8, C.z - 5); },
    start() { document.body.classList.add('boarding'); app.padKey = choose; p.fitTo = Math.min(1, 1.1 / (p.size / p.fit)); p.root.position.set(C.x, 0, C.z + 0.6); p.face(Math.PI); p.pose = 'stand'; },
    down(e) { const x = e.clientX, y = e.clientY; if (onStop(B, e)) { app.endAct(); return; } for (let i = 0; i < tray.length; i++) { const s = slot(i); if (Math.abs(x - s.x) < s.r + 6 && Math.abs(y - s.y) < s.r + 16) { choose(i); return; } } let q = null, d0 = 92; for (const z of seats) { const b = bub(z), d = Math.min(Math.hypot(x - b.x, y - b.y), Math.hypot(x - b.x, y - b.y - 70)); if (d < d0) { d0 = d; q = z; } } if (q) toss(q); },
    key_() { const q = seats.filter(z => z.want === tray[pick] && !fly.some(f => f.q === z)).sort((a, b) => a.left - b.left)[0] || seats.find(z => z.want); if (q) toss(q); },
    update(dt) {
      t += dt; soon -= dt; if (word) { word.t -= dt; if (word.t < 0) word = null; } p.speed = 0; const open = seats.filter(q => q.want).length, most = Math.min(seats.length, 2 + Math.floor(t / 18) + Math.floor(lv / 4));
      for (const q of seats) { if (q.want) { q.left -= dt; if (q.left < 0) { q.want = ''; q.wait = 1.5 + Math.random() * 2; bad++; streak = 0; q.p.sad = 1; setTimeout(() => { q.p.sad = 0; }, 900); tell('Too slow!', false); sfx('bump'); } } else { q.wait -= dt; if (q.wait < 0 && t < T0 - 2) { if (open < most && soon <= 0) { soon = Math.max(0.6, 1.5 - t * 0.011 - lv * 0.04); q.want = tray[Math.floor(Math.random() * tray.length)]; q.left = q.full = long(); sfx('tap'); } else q.wait = 0.2 + Math.random() * 0.4; } } }
      for (const f of [...fly]) { f.a += dt * 2.3; if (f.a >= 1) { fly.splice(fly.indexOf(f), 1); land(f); } }
      if (t >= T0 && !fly.length && !seats.some(q => q.want) && !over) { over = true; app.later(0.6, () => app.endAct(true)); } draw();
    },
    end(natural) { document.body.classList.remove('boarding'); app.padKey = null; B.close(); seats.forEach((q, i) => { q.p.sad = 0; q.p.root.position.copy(was[i][0]); q.p.face(was[i][1]); }); p.root.position.copy(pos); p.face(0); app.fitPet(); if (!ok) { if (natural) app.say('Nobody got a snack this time.'); return; } pays('arena', 3 + ok * 0.9, coins, `${ok} snacks caught, ${bad} missed, best streak ${best}`, again); },
  });
  function draw() {
    const c = B.begin(); top(c, B, `${ok} happy fans · ${Math.round(coins)} coins`, 1 - t / T0);
    for (const q of seats) if (q.want) { const b = bub(q), f = q.left / q.full, hot = q.want === tray[pick]; c.beginPath(); c.moveTo(b.x - 9, b.y + 26); c.lineTo(b.x + 9, b.y + 26); c.lineTo(b.x, b.y + 44); c.fillStyle = 'rgba(255,250,240,.94)'; c.fill(); disc(c, b.x, b.y, 32, 'rgba(255,250,240,.94)', hot ? '#e6ae5f' : null, 4); drawPic(c, pic('food', q.want), b.x, b.y, 50); c.beginPath(); c.arc(b.x, b.y, 36, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f, 0, 1)); c.strokeStyle = f < 0.3 ? '#e8624a' : '#6fb46a'; c.lineWidth = 5; c.stroke(); }
    for (const f of fly) { const e = f.a, x = f.x + (f.tx - f.x) * e, y = f.y + (f.ty - f.y) * e - Math.sin(e * Math.PI) * B.h * 0.16, s = 76 - e * 30; c.save(); c.translate(x, y); c.rotate(f.r + e * 7); drawPic(c, pic('food', f.id), 0, 0, s); c.restore(); }
    const a = slot(0), z = slot(tray.length - 1); panel(c, a.x - a.r - 14, a.y - a.r - 12, z.x - a.x + a.r * 2 + 28, a.r * 2 + 30, 20); tray.forEach((k, i) => { const s = slot(i); if (i === pick) disc(c, s.x, s.y, s.r, 'rgba(230,174,95,.35)', '#e6ae5f', 3); drawPic(c, pic('food', k), s.x, s.y - 2, s.r * 1.6); text(c, i + 1, s.x - s.r + 6, s.y - s.r + 6, 12, 'rgba(255,255,255,.6)', { shadow: false }); });
    if (word) text(c, word.s, B.w / 2, a.y - a.r - 40, Math.min(26, B.w / 16), word.g ? '#ffe2a8' : '#ff9a8a', { head: 1, w: 400 }); else if (t < 7) text(c, 'Pick a snack below, then tap a pet that wants it', B.w / 2, a.y - a.r - 40, Math.min(17, B.w / 26));
  }
}
