// Jobs that work in their own way: the moving belt, the painter's wall, the runway, and the pizza maker's hands.
import T from './three.js';
import { app } from './app.js';
import { S, pet, jobPay } from './state.js';
import { inShop, JOBS, FOODS, WEAR, WALLS, SPECIES } from './data.js';
import { clamp, damp, dispose } from './build.js';
import { mute } from './gfx.js';
import { board, text, disc, panel, rr, pic, drawPic } from './board.js';
import { thumb, toppingBit } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { petThumb, esc } from './thumbs.js';
import { sfx, pad, voice } from './audio.js';

const V = new T.Vector3(), TAU = Math.PI * 2, pickN = (a, n) => { const b = [...a], o = []; while (o.length < n && b.length) o.push(b.splice(Math.floor(Math.random() * b.length), 1)[0]); return o; };
const pays = (id, points, coins, line, again) => { const r = jobPay(id, Math.round(points), coins); sfx('goal'); app.results({ job: id, title: JOBS[id].name, line, ...r, again }); };

// ---- shelf sorter: send what is on the belt to the right crate; let spoiled food go by ----------------
const CRATES = [['Fruit', ['fruit'], 'apple', '#c9584c'], ['Veggies', ['veg'], 'broccoli', '#6f9a4a'], ['Meat & sea', ['meat', 'fish'], 'fish', '#5f8ac8'], ['Snacks & meals', ['sweet', 'crunchy', 'meal', 'dairy'], 'sandwich', '#c98a3a']];
export function sorter(again) {
  const B = board(), p = app.pet, lv = S.jobs.market.lv, T0 = 55, ids = Object.keys(FOODS).filter(k => FOODS[k].shop === 'market' && inShop(FOODS[k])), list = [], fly = []; let t = 0, spawn = 0, ok = 0, bad = 0, streak = 0, best = 0, over = false, word = null; CRATES.forEach(c => pic('food', c[2]));
  const bx = () => Math.min(B.w * 0.96, 820), belt = () => B.h * 0.46, crate = i => { const w = bx() / 4; return { x: B.w / 2 - bx() / 2 + (i + 0.5) * w, y: B.h * 0.74, w: w * 0.9, h: Math.min(130, B.h * 0.18) }; }, speed = () => (bx() / (6.2 - Math.min(2.9, t * 0.036 + lv * 0.12)));
  const tell = (s, g) => { word = { s, g, t: 0.7 }; };
  const send = i => { const q = list.find(z => !z.gone); if (!q || over) return; q.gone = 1; list.splice(list.indexOf(q), 1); const c = crate(i); fly.push({ ...q, tx: c.x, ty: c.y - 20, a: 0 }); const right = !q.rot && CRATES[i][1].includes(FOODS[q.id].kind); if (right) { ok++; streak++; best = Math.max(best, streak); sfx(streak % 5 ? 'ding' : 'star'); if (streak % 5 === 0) tell(`${streak} in a row!`, true); p.joy = 0.6; } else { bad++; streak = 0; sfx('no'); tell(q.rot ? 'That one was spoiled!' : `${FOODS[q.id].name} goes in ${CRATES.find(c2 => c2[1].includes(FOODS[q.id].kind))[0]}`, false); p.shake = 0.3; } };
  app.padKey = send; let drag = null;
  app.setAct({
    key: 'job', game: true, value: null, dbg: () => ({ list, ok, bad, t }), cam(pos, look) { pos.set(0, 2.2, 5.8); look.set(0, 1.0, -0.8); },
    start() { document.body.classList.add('boarding'); app.padKey = send; p.root.position.set(0, 0, 1.6); p.face(0); },
    down(e) { const x = e.clientX, y = e.clientY; if (x > B.w - 110 && y < 60) { app.endAct(); return; } for (let i = 0; i < 4; i++) { const c = crate(i); if (Math.abs(x - c.x) < c.w / 2 && Math.abs(y - c.y) < c.h * 0.7) { send(i); return; } } drag = list.find(q => Math.abs(q.x - x) < 46 && Math.abs(belt() - y) < 60) || null; },
    move(e) { if (drag) { drag.dx = e.clientX; drag.dy = e.clientY; } }, up(e) { if (!drag) return; const q = drag; drag = null; if (!e) return; for (let i = 0; i < 4; i++) { const c = crate(i); if (Math.abs(e.clientX - c.x) < c.w / 2 && Math.abs(e.clientY - c.y) < c.h) { list.splice(list.indexOf(q), 1); list.unshift(q); send(i); return; } } delete q.dx; },
    update(dt) {
      t += dt; spawn -= dt; if (spawn < 0 && t < T0 - 3) { spawn = Math.max(0.75, 1.9 - t * 0.016 - lv * 0.06); list.push({ id: ids[Math.floor(Math.random() * ids.length)], x: B.w / 2 - bx() / 2 - 40, rot: Math.random() < 0.1 + lv * 0.008 }); }
      for (const q of [...list]) { q.x += speed() * dt; if (q.x > B.w / 2 + bx() / 2 + 30 && q !== drag) { list.splice(list.indexOf(q), 1); if (q.rot) { ok++; sfx('ding'); tell('Good eye!', true); } else { bad++; streak = 0; tell('Missed one!', false); sfx('bump'); } } }
      for (const q of [...fly]) { q.a += dt * 4; if (q.a > 1) fly.splice(fly.indexOf(q), 1); } if (word) { word.t -= dt; if (word.t < 0) word = null; }
      if (t >= T0 && !list.length && !over) { over = true; app.later(0.6, () => app.endAct(true)); } draw();
    },
    end(n) { document.body.classList.remove('boarding'); app.padKey = null; B.close(); if (!n && t < 20) return; const q = clamp((ok - bad * 0.7) / Math.max(1, ok + bad), 0, 1); pays('market', 4 + ok * 0.75, ok * 2.6 * (0.5 + q * 0.5) + best, `${ok} sorted, ${bad} mixed up, best streak ${best}`, again); },
  });
  function draw() {
    const c = B.begin(), W = bx(), x0 = B.w / 2 - W / 2, y = belt(); c.fillStyle = 'rgba(14,10,8,.4)'; c.fillRect(0, 0, B.w, B.h); text(c, `${ok} sorted`, B.w / 2, 34, 22, '#ffe2a8', { head: 1, w: 400 }); rr(c, B.w / 2 - 150, 54, 300, 7, 4); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); rr(c, B.w / 2 - 150, 54, 300 * clamp(1 - t / T0, 0.001, 1), 7, 4); c.fillStyle = '#e6ae5f'; c.fill(); rr(c, B.w - 98, 16, 82, 38, 10); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); text(c, 'Stop', B.w - 57, 36, 15);
    panel(c, x0 - 6, y - 8, W + 12, 78, 16, '#2a2522'); c.save(); rr(c, x0, y + 8, W, 54, 10); c.clip(); c.fillStyle = '#4a433e'; c.fillRect(x0, y + 8, W, 54); c.strokeStyle = '#5c544e'; c.lineWidth = 4; const off = (t * speed()) % 34; for (let i = -1; i < W / 34 + 1; i++) { c.beginPath(); c.moveTo(x0 + i * 34 + off, y + 62); c.lineTo(x0 + i * 34 + off + 20, y + 8); c.stroke(); } c.restore();
    const first = list.find(z => !z.gone); for (const q of list) { const px = q.dx ?? q.x, py = q.dy ?? y + 4; if (q === first) disc(c, px, py, 44, null, 'rgba(255,226,168,.75)', 3); drawPic(c, pic('food', q.id), px, py, 80); if (q.rot) { c.globalAlpha = 0.5; disc(c, px, py, 30, '#6a7a2a'); c.globalAlpha = 1; for (let i = 0; i < 3; i++) text(c, '~', px - 16 + i * 16, py - 34 - Math.sin(t * 6 + i) * 5, 20, '#b4c45a', { shadow: false }); } }
    CRATES.forEach(([n, , ic, col], i) => { const k = crate(i); panel(c, k.x - k.w / 2, k.y - k.h / 2, k.w, k.h, 12, mute(col, 0.8, 0.6)); for (let j = 1; j < 3; j++) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(k.x - k.w / 2, k.y - k.h / 2 + k.h * j / 3, k.w, 3); } drawPic(c, pic('food', ic), k.x, k.y - 14, Math.min(60, k.w * 0.5)); text(c, n, k.x, k.y + k.h / 2 - 18, Math.min(16, k.w / 8.4)); text(c, i + 1, k.x - k.w / 2 + 14, k.y - k.h / 2 + 16, 13, 'rgba(255,255,255,.55)', { shadow: false }); });
    for (const q of fly) { const e = q.a, px = q.x + (q.tx - q.x) * e, py = (q.dy ?? y) + (q.ty - (q.dy ?? y)) * e - Math.sin(e * Math.PI) * 60; c.globalAlpha = 1 - e * 0.6; drawPic(c, pic('food', q.id), px, py, 80 * (1 - e * 0.4)); c.globalAlpha = 1; }
    if (word) text(c, word.s, B.w / 2, y - 50, 24, word.g ? '#ffe2a8' : '#ff9a8a', { head: 1, w: 400 }); else if (t < 6) text(c, 'Tap the right crate for the first item. Let smelly ones pass!', B.w / 2, y - 50, Math.min(17, B.w / 30));
  }
}

// ---- house painter: cover the wall, keep off the windows -----------------------------------------------
export function painter(again) {
  const B = board(), p = app.pet, lv = S.jobs.furn.lv, pos = p.root.position.clone(), pl = app.place, WALLN = 3; let n = 0, t = 0, left = 0, over = false, pickC = null, want = null, cans = [], grid = null, cells = 0, full = 0, spill = 0, last = null, tot = 0, done = 0, msg = null, pause = 0; const GX = 64, GY = 36;
  const area = () => { const w = Math.min(B.w * 0.86, 760, B.h * 0.5 * 16 / 9), h = w * 9 / 16; return { x: B.w / 2 - w / 2, y: B.h * 0.42 - h / 2 + 10, w, h }; }, canAt = i => ({ x: B.w / 2 + (i - 1.5) * Math.min(96, B.w * 0.2), y: Math.min(B.h - 70, area().y + area().h + 74) });
  let holes = [], layer = null;
  function fresh() { const l = pickN(WALLS.slice(1), 4); cans = l; want = l[Math.floor(Math.random() * 4)]; pickC = null; grid = new Uint8Array(GX * GY); cells = 0; spill = 0; left = 24 - Math.min(8, lv * 0.7); holes = []; const k = 1 + Math.min(3, n + Math.floor(lv / 3)); for (let i = 0, tr = 0; i < k && tr < 60; tr++) { const w = 8 + Math.floor(Math.random() * 7), h = 9 + Math.floor(Math.random() * 8), x = 4 + Math.floor(Math.random() * (GX - w - 8)), y = 4 + Math.floor(Math.random() * (GY - h - 8)); if (holes.some(q => x < q.x + q.w + 4 && q.x < x + w + 4 && y < q.y + q.h + 4 && q.y < y + h + 4)) continue; holes.push({ x, y, w, h, kind: i % 3 }); i++; } full = GX * GY - holes.reduce((a, q) => a + q.w * q.h, 0); const a = document.createElement('canvas'); a.width = 640; a.height = 360; layer = a; }
  const inHole = (x, y) => holes.some(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  function roll(x, y) { const A = area(), gx = (x - A.x) / A.w * GX, gy = (y - A.y) / A.h * GY, R = 4.6, c = layer.getContext('2d'); if (gx < -2 || gy < -2 || gx > GX + 2 || gy > GY + 2) return; const k = 640 / GX; c.fillStyle = mute(pickC.color, 0.85, 0.95); c.globalAlpha = 0.92; const seg = last ? Math.ceil(Math.hypot(gx - last[0], gy - last[1]) / 1.2) : 1, from = last || [gx, gy]; for (let s = 1; s <= seg; s++) { const px = from[0] + (gx - from[0]) * s / seg, py = from[1] + (gy - from[1]) * s / seg; c.beginPath(); c.roundRect((px - R) * k, (py - R * 0.6) * k, R * 2 * k, R * 1.2 * k, 5); c.fill(); for (let j = Math.max(0, Math.floor(py - R * 0.6)); j < Math.min(GY, py + R * 0.6); j++) for (let i = Math.max(0, Math.floor(px - R)); i < Math.min(GX, px + R); i++) { const q = j * GX + i; if (grid[q]) continue; if (inHole(i, j)) { grid[q] = 2; spill++; } else { grid[q] = 1; cells++; } } } c.globalAlpha = 1; last = [gx, gy]; if (Math.random() < 0.1) sfx('bubble'); }
  function end1() { const cov = cells / full, sp = spill / Math.max(1, holes.reduce((a, q) => a + q.w * q.h, 0)), q = clamp(cov * 1.04 - sp * 0.9, 0, 1) * (pickC === want ? 1 : 0.4); tot += q; done++; msg = pickC !== want ? 'Wrong color!' : q > 0.92 ? 'A perfect wall!' : q > 0.75 ? 'Very neat!' : q > 0.5 ? 'Not bad' : 'A bit patchy'; sfx(q > 0.6 ? 'ding' : 'no'); if (q > 0.75) p.joy = 2; pause = 1.4; }
  fresh();
  app.setAct({
    key: 'job', game: true, value: null, dbg: () => ({ n, cans, want, holes, cells, full, spill, area: area(), canAt, left }), cam(a, l) { a.set(13.0 * 1.4, 2.1, 8.0 * 1.4); l.set(14.6 * 1.4, 1.2, 4.4 * 1.4); }, focus: new T.Vector3(14 * 1.4, 0, 5.6 * 1.4),
    start() { document.body.classList.add('boarding'); p.root.position.set(13.6 * 1.4, 0, 5.8 * 1.4); p.face(0.8); },
    down(e) { const x = e.clientX, y = e.clientY; if (x > B.w - 110 && y < 60) { app.endAct(); return; } if (pause > 0) return; for (let i = 0; i < 4; i++) { const q = canAt(i); if (Math.hypot(x - q.x, y - q.y) < 42) { if (!cells) { pickC = cans[i]; sfx('tap'); } return; } } if (!pickC) { msg = 'Choose a color first'; pause = 0; return; } this.on = true; last = null; roll(x, y); },
    move(e) { if (this.on && pause <= 0) roll(e.clientX, e.clientY); }, up() { this.on = false; last = null; },
    update(dt) { t += dt; if (pause > 0) { pause -= dt; if (pause <= 0) { msg = null; n++; if (n >= WALLN) { if (!over) { over = true; app.endAct(true); return; } } else fresh(); } } else { left -= dt; if (cells / full > 0.985 || left <= 0) end1(); } if (!over) draw(); },
    end(nat) { document.body.classList.remove('boarding'); B.close(); p.root.position.copy(pos); p.face(0); if (!done) return; const q = tot / WALLN; pays('furn', 3 + q * 22, 10 + q * 78, `${done} ${done === 1 ? 'wall' : 'walls'} painted, ${Math.round(tot / done * 100)}% neat`, again); },
  });
  function draw() {
    const c = B.begin(), A = area(), k = A.w / GX; c.fillStyle = 'rgba(14,10,8,.45)'; c.fillRect(0, 0, B.w, B.h); text(c, `Wall ${Math.min(n + 1, WALLN)} of ${WALLN}`, B.w / 2, 34, 22, '#ffe2a8', { head: 1, w: 400 }); rr(c, B.w / 2 - 150, 54, 300, 7, 4); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); rr(c, B.w / 2 - 150, 54, Math.max(1, 300 * clamp(left / 24, 0, 1)), 7, 4); c.fillStyle = left < 6 ? '#e0604f' : '#7fb3a6'; c.fill(); rr(c, B.w - 98, 16, 82, 38, 10); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); text(c, 'Stop', B.w - 57, 36, 15);
    panel(c, A.x - 10, A.y - 10, A.w + 20, A.h + 20, 10, '#5a4028'); c.fillStyle = '#d8ccb8'; c.fillRect(A.x, A.y, A.w, A.h); c.strokeStyle = 'rgba(120,100,80,.25)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(A.x, A.y + A.h * i / 8); c.lineTo(A.x + A.w, A.y + A.h * i / 8); c.stroke(); } c.drawImage(layer, A.x, A.y, A.w, A.h);
    for (const q of holes) { const x = A.x + q.x * k, y = A.y + q.y * k, w = q.w * k, h = q.h * k; c.save(); c.globalAlpha = 0.9; c.fillStyle = q.kind === 1 ? '#6b4a30' : q.kind === 2 ? '#c9a24a' : '#efe8dc'; c.fillRect(x, y, w, h); c.globalAlpha = 1; c.fillStyle = q.kind === 1 ? '#7d5a3c' : q.kind === 2 ? '#8fb0a0' : '#8fc4e0'; if (q.kind === 1) { c.fillRect(x + w * 0.12, y + h * 0.08, w * 0.76, h * 0.38); c.fillRect(x + w * 0.12, y + h * 0.54, w * 0.76, h * 0.38); disc(c, x + w * 0.8, y + h * 0.5, 4, '#e0b84a'); } else if (q.kind === 2) { c.fillRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8); disc(c, x + w * 0.65, y + h * 0.35, w * 0.1, '#f4d08a'); c.fillStyle = '#5f8a5a'; c.beginPath(); c.moveTo(x + w * 0.1, y + h * 0.9); c.lineTo(x + w * 0.4, y + h * 0.45); c.lineTo(x + w * 0.9, y + h * 0.9); c.fill(); } else { c.fillRect(x + w * 0.08, y + h * 0.08, w * 0.4, h * 0.84); c.fillRect(x + w * 0.52, y + h * 0.08, w * 0.4, h * 0.84); } c.restore(); c.strokeStyle = 'rgba(120,180,255,.75)'; c.setLineDash([7, 5]); c.lineWidth = 3; c.strokeRect(x - 2, y - 2, w + 4, h + 4); c.setLineDash([]); }
    // paint that got on things it should not have
    if (pickC) { c.fillStyle = mute(pickC.color, 0.85, 0.95); for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) if (grid[j * GX + i] === 2) c.fillRect(A.x + i * k, A.y + j * k, k + 0.5, k + 0.5); }
    cans.forEach((w, i) => { const q = canAt(i), on = pickC === w; rr(c, q.x - 30, q.y - 24, 60, 54, 8); c.fillStyle = '#8a8d92'; c.fill(); c.beginPath(); c.ellipse(q.x, q.y - 24, 30, 10, 0, 0, 7); c.fillStyle = mute(w.color, 0.85, 0.95); c.fill(); c.strokeStyle = on ? '#ffe2a8' : 'rgba(0,0,0,.4)'; c.lineWidth = on ? 5 : 2; c.stroke(); rr(c, q.x - 24, q.y - 4, 48, 22, 3); c.fillStyle = mute(w.color, 0.85, 0.95); c.fill(); text(c, w.name, q.x, q.y + 44, 13); });
    text(c, pause > 0 || (msg && !pickC) ? msg : !pickC ? `They want ${want.name}. Choose the can` : `Roll it on! ${Math.round(cells / full * 100)}%${spill > 8 ? ' · mind the edges!' : ''}`, B.w / 2, A.y - 30, 21, spill > 8 && pause <= 0 ? '#ffb0a0' : '#f3ebde', { head: 1, w: 400 });
  }
}

// ---- runway stylist: memorise the look, then dress the model without seeing it ----------------------------
export function stylist(shift, finish, customer, pool) {
  const pl = app.place, p = app.pet, st = shift('acc', { time: 85 }), h = st.h, R = pl.runway, pos = p.root.position.clone(), lv = S.jobs.acc.lv; let cur = null, gone = [], wait = 0.5, alive = true, patience = 1, look = 0; const maxP = 34 - lv * 0.8, all = Object.keys(WEAR).filter(k => WEAR[k].slot !== 'tail' && inShop(WEAR[k]));
  function begin(c) {
    const slots = pickN(['head', 'face', 'neck', 'back', 'body', 'feet'], Math.min(4, 2 + Math.floor((lv + st.served) / 4))), want = {}; for (const s of slots) { const l = all.filter(k => WEAR[k].slot === s); want[s] = l[Math.floor(Math.random() * l.length)]; } c.want = want; c.slots = slots; look = Math.max(1.8, 3.6 - lv * 0.16); c.seen = false;
    const tray = new Set(Object.values(want)); for (const s of slots) for (const k of pickN(all.filter(q => WEAR[q].slot === s && q !== want[s]), slots.length > 3 ? 1 : 2)) tray.add(k); c.tray = pickN([...tray], 12); c.have = {}; c.img = petThumb({ ...c.d, wear: want }); h.ticket.innerHTML = `<b>Remember this look!</b><img class="big" src="${c.img}" alt="The outfit to remember"><div class="bar pat"><i></i></div>`; h.ticket.hidden = false; h.work.innerHTML = '';
  }
  function dressUp(c) {
    c.seen = true; h.ticket.innerHTML = `<b>From memory…</b><p>${c.slots.length} things to find.</p><button class="btn alt sm" data-peek>Peek (−pay)</button><div class="bar pat"><i></i></div>`;
    h.ticket.onclick = e => { if (!e.target.closest('[data-peek]') || c.peek) return; c.peek = 1; h.ticket.innerHTML = `<b>A quick peek</b><img class="big" src="${c.img}" alt="The outfit"><div class="bar pat"><i></i></div>`; setTimeout(() => { if (alive && cur === c) { h.ticket.innerHTML = '<b>From memory…</b><p>No more peeking!</p><div class="bar pat"><i></i></div>'; } }, 1500); };
    const render = () => { h.work.innerHTML = `<div class="jrow">${c.tray.map(k => `<button class="jt" data-j="${k}" aria-pressed="${c.have[WEAR[k].slot] === k}"><img src="${thumb('wear', k)}" alt=""><span>${WEAR[k].name}</span></button>`).join('')}</div><button class="btn wide" data-go>Send down the runway</button>`; }; render();
    h.work.onclick = e => { const b = e.target.closest('[data-j]'); if (b) { const k = b.dataset.j, s = WEAR[k].slot; if (c.have[s] === k) delete c.have[s]; else c.have[s] = k; c.p.set(cleanPet({ ...c.d, wear: c.have })); sfx('tap'); render(); } else if (e.target.closest('[data-go]')) judge(c); };
  }
  function judge(c) { if (c !== cur) return; h.work.onclick = null; h.ticket.onclick = null; h.work.innerHTML = ''; h.ticket.hidden = true; let ok = 0; const keys = new Set([...c.slots, ...Object.keys(c.have)]); for (const s of keys) if (c.want[s] === c.have[s]) ok++; const q = clamp(ok / keys.size - (c.peek ? 0.25 : 0), 0, 1); st.pay(q, patience); c.p.joy = q > 0.6 ? 2 : 0; if (q > 0.6) voice(c.d.species); else c.p.sad = 1; c.leave = 0.9; gone.push(c); cur = null; wait = 1.0; }
  app.setAct({
    key: 'job', game: true, value: null, focus: new T.Vector3(R.x, 0, R.z1 - 1),
    cam(a, l) { const k = innerWidth < innerHeight * 0.8 ? 1.3 : 1; a.set(R.x + 0.1, 1.7, R.z1 + 2.9 * k); l.set(R.x, 0.95 - (innerWidth < innerHeight ? 0.3 : 0), R.z1 - 1.2); },
    start() { p.fitTo = Math.min(1, 1.0 / (p.size / p.fit)); p.root.position.set(R.x + 2.0, 0, R.z1 - 0.6); p.face(-1.2); }, key_() { if (cur && cur.seen) judge(cur); },
    update(dt) {
      st.left -= dt; h.set(`${st.served} styled`, st.coins, st.left / st.time); p.speed = 0;
      if (!cur && st.left > 4) { wait -= dt; if (wait < 0) { const d = customer(pool), q = new Pet(cleanPet(d), 1, { plain: true }); q.fit = q.fitTo = clamp(1.05 / q.size, 0.6, 1.5); q.root.position.set(R.x, R.y, R.z0); q.face(0); pl.scene.add(q.root); cur = { p: q, d }; patience = 1; } }
      if (cur) { const q = cur.p, go = R.z1 - 1.4; if (q.root.position.z < go) { q.root.position.z += dt * 3.4; q.speed = 3; } else { q.speed = damp(q.speed, 0, 8, dt); if (!cur.arrived) { cur.arrived = 1; begin(cur); } if (!cur.seen) { look -= dt; const b = h.ticket.querySelector('.pat i'); if (b) b.style.width = clamp(look / 3.6, 0, 1) * 100 + '%'; if (look <= 0) dressUp(cur); } else { patience = Math.max(0, patience - dt / maxP); const b = h.ticket.querySelector('.pat i'); if (b) b.style.width = patience * 100 + '%'; if (patience <= 0) judge(cur); } } if (cur) cur.p.update(dt); }
      for (const g of [...gone]) { g.leave -= dt; const q = g.p; if (g.leave < 0) { q.root.position.z += dt * 3.2; q.speed = 3; q.root.position.y = damp(q.root.position.y, 0, 5, dt); } q.update(dt); if (q.root.position.z > R.z1 + 5) { pl.scene.remove(q.root); dispose(q.root); gone.splice(gone.indexOf(g), 1); } }
      if (st.left <= 0 && (!cur || st.left < -14) && !st.over) { st.over = true; app.later(0.8, () => app.endAct(true)); }
    },
    end(nat) { alive = false; h.work.onclick = null; h.ticket.onclick = null; for (const c of [cur, ...gone]) if (c) { pl.scene.remove(c.p.root); dispose(c.p.root); } p.root.position.copy(pos); p.face(0); app.fitPet(); finish('acc', st, nat || st.served > 0); },
  });
}

// ---- pizza by hand: stretch the dough with circles, then put each topping where you like --------------------
function sheet(h, html, w = 300, hh = 190) { h.work.innerHTML = `<canvas class="hands" style="width:${w}px;height:${hh}px"></canvas>${html}`; const cv = h.work.querySelector('canvas'); cv.width = w * 2; cv.height = hh * 2; const c = cv.getContext('2d'); c.scale(2, 2); return { cv, c, w, hh, at: e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * hh / b.height]; } }; }
export function stretch(h, lv) {
  return new Promise(res => {
    const s = sheet(h, '<p class="jp">Draw circles to stretch the dough to the dashed ring</p><button class="btn wide" data-go disabled>That’s big enough</button>'), goal = 62 + Math.random() * 16, btn = h.work.querySelector('[data-go]'); let r = 26, a = null, on = false, over = false, spin = 0, wob = 0; const cx = s.w / 2, cy = s.hh / 2;
    const end = () => { if (over) return; over = true; h.tick = h.key = null; const d = Math.abs(r - goal); res(d < 2.5 ? 1 : d < 6 ? 0.85 : d < 12 ? 0.5 : 0.15); };
    s.cv.addEventListener('pointerdown', e => { on = true; a = null; try { s.cv.setPointerCapture(e.pointerId); } catch { /* fine */ } }); for (const n of ['pointerup', 'pointercancel']) s.cv.addEventListener(n, () => { on = false; }); s.cv.addEventListener('pointermove', e => { if (!on || over) return; const [x, y] = s.at(e), q = Math.atan2(y - cy, x - cx); if (a != null) { let d = q - a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.2) { r = Math.min(90, r + Math.abs(d) * (0.95 + lv * 0.07)); spin += d; wob = 1; if (r >= 36) btn.disabled = false; } } a = q; });
    btn.addEventListener('click', end); h.key = () => { if (r < goal - 1) { r += 3; spin += 0.5; btn.disabled = false; } else end(); };
    h.tick = dt => { wob = damp(wob, 0, 4, dt); if (!on && r > (btn.disabled ? 30 : 44)) r -= dt * 0.8; const c = s.c; c.clearRect(0, 0, s.w, s.hh); c.save(); c.translate(cx, cy); c.rotate(spin * 0.6); c.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40 * TAU, k = r * (1 + Math.sin(q * 5) * 0.03 * wob + Math.sin(q * 3 + 1) * 0.02); c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * k, Math.sin(q) * k); } c.fillStyle = r > goal + 10 ? '#e0c08a' : '#f0d8a4'; c.fill(); c.strokeStyle = '#d9b878'; c.lineWidth = 7; c.stroke(); c.restore(); c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = Math.abs(r - goal) < 3 ? '#a3d06b' : '#fff6e0'; c.beginPath(); c.arc(cx, cy, goal, 0, 7); c.stroke(); c.setLineDash([]); };
  });
}
export function topIt(h, want, tops, names) {
  return new Promise(res => {
    let pick = want[0][0], tip = 'Pick a topping, then tap the pizza to put it on'; const put = [], count = k => put.filter(q => q.k === k).length;
    const tiles = () => `<p class="jp">${tip}</p><div class="jrow">${tops.map(k => `<button class="jt" data-j="${k}" aria-pressed="${pick === k}"><img src="${thumb('food', k)}" alt=""><span>${names[k].name}${count(k) ? ` ×${count(k)}` : ''}</span></button>`).join('')}</div><div class="row jbtns"><button class="btn alt" data-clear>Start again</button><button class="btn" data-go>Into the oven</button></div>`;
    const s = sheet(h, `<div class="ptops">${tiles()}</div>`, 300, 176), box = h.work.querySelector('.ptops'), imgs = Object.fromEntries(tops.map(k => [k, pic('food', k)])), cx = s.w / 2, cy = s.hh / 2, R = 80;
    const draw = () => { const c = s.c; c.clearRect(0, 0, s.w, s.hh); disc(c, cx, cy, R + 6, '#d9a45a'); disc(c, cx, cy, R - 2, '#b8402f'); c.globalAlpha = 0.75; disc(c, cx, cy, R - 9, '#f0cf7a'); c.globalAlpha = 1; for (const q of put) drawPic(c, imgs[q.k], q.x, q.y, 46); }, again = () => { box.innerHTML = tiles(); draw(); }; draw(); const tm = setTimeout(draw, 200);
    const add = (x, y) => { if (put.length > 16) { tip = 'That is plenty! Put it in the oven.'; again(); return; } const d = Math.hypot(x - cx, y - cy), m = R - 16, f = d > m ? m / d : 1; put.push({ k: pick, x: cx + (x - cx) * f, y: cy + (y - cy) * f }); sfx('tap'); again(); };
    // a tap near the pizza counts too; tapping a topping that is already picked drops one on a free spot
    s.cv.addEventListener('pointerdown', e => { const [x, y] = s.at(e); e.preventDefault(); if (Math.hypot(x - cx, y - cy) < R + 24) add(x, y); });
    const drop = () => { let best = null, bd = -1; for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (R - 20), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, m = Math.min(99, ...put.map(q => Math.hypot(q.x - x, q.y - y))); if (m > bd) { bd = m; best = [x, y]; } } add(...best); };
    const end = () => { if (!put.length) { tip = 'Put a topping on it first'; sfx('no'); again(); return; } clearTimeout(tm); h.work.onclick = null; h.key = null; let q = 0, n = 0; for (const [k, m] of want) { n++; q += clamp(1 - Math.abs(count(k) - m) / m, 0, 1); } const extra = put.filter(z => !want.some(([k]) => k === z.k)).length; let near = 0; put.forEach((a, i) => put.forEach((b, j) => { if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 16) near++; })); res({ q: clamp(q / n - extra * 0.15 - near * 0.06, 0, 1), have: [...new Set(put.map(z => z.k))] }); };
    h.work.onclick = e => { const b = e.target.closest('[data-j]'); if (b) { if (pick === b.dataset.j) drop(); else { pick = b.dataset.j; sfx('tap'); again(); } } else if (e.target.closest('[data-clear]')) { put.length = 0; again(); } else if (e.target.closest('[data-go]')) end(); };
    h.key = () => { const need = want.find(([k, m]) => count(k) < m); if (need) { pick = need[0]; drop(); } else end(); };
  });
}
