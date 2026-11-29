// The cafe kitchen: mix the dough, cut out cookies, bake two trays, then decorate them.
import T from './three.js';
import { app } from './app.js';
import { S, pet, jobPay, stat, save } from './state.js';
import { FOODS } from './data.js';
import { clamp } from './build.js';
import { board, text, disc, star, panel, rr, pic, drawPic } from './board.js';
import { sfx } from './audio.js';

const TAU = Math.PI * 2, SHAPES = { round: 'cookie', star: 'sugarcookie', heart: 'berrycookie', man: 'ginger' };
const NAME = { round: 'Choc chip', star: 'Sugar star', heart: 'Berry heart', man: 'Gingerbread' };
function shapePath(c, k, x, y, r) {
  c.beginPath();
  if (k === 'round') c.arc(x, y, r, 0, 7);
  else if (k === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? 0.55 : 1.08) * r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); } else if (k === 'heart') { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.7, y - r * 0.1, x, y + r); } else { c.arc(x, y - r * 0.6, r * 0.4, 0, 7); c.roundRect(x - r * 0.95, y - r * 0.28, r * 1.9, r * 0.42, r * 0.2); c.roundRect(x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.95, r * 0.2); c.roundRect(x - r * 0.52, y + r * 0.25, r * 0.42, r * 0.75, r * 0.2); c.roundRect(x + r * 0.1, y + r * 0.25, r * 0.42, r * 0.75, r * 0.2); }
}
// raw dough to golden to burnt
const brown = v => { const st = [[0, [244, 226, 182]], [0.45, [234, 194, 120]], [0.62, [204, 146, 74]], [0.8, [136, 82, 40]], [1, [44, 28, 22]]]; for (let i = 1; i < st.length; i++) if (v <= st[i][0]) { const [a, A] = st[i - 1], [b, B] = st[i], t = (v - a) / (b - a); return `rgb(${A.map((q, j) => Math.round(q + (B[j] - q) * t))})`; } return 'rgb(44,28,22)'; };
const ICE = ['#f4b8c8', '#fbf6ea', '#8fb8e8', '#8fc88a', '#f0d060'], SPR = ['#c9404f', '#6490b8', '#f0c860', '#8fb85a', '#3f2416'];

export function bakeCookies() {
  if (app.act || app.frozen) return; const n = pet().needs; if (n.sleep < 10 || n.food < 10) { app.say(`${pet().name} is too ${n.sleep < 10 ? 'sleepy' : 'hungry'} to bake.`); sfx('no'); return; }
  const pl = app.place, p = app.pet, pos0 = p.root.position.clone(), lv = S.jobs.baker.lv, B = board(), shape = Object.keys(SHAPES)[Math.floor(Math.random() * 4)], spot = pl.kitchenSpot || p.root.position;
  let step = 0, t = 0, over = false, msg = '', msgT = 0; const score = [0, 0, 0, 0], stepName = ['Mix', 'Cut', 'Bake', 'Decorate'];
  const tell = (m, good = true) => { msg = m; msgT = 1.3; sfx(good ? 'ding' : 'no'); };
  const W = () => B.w, H = () => B.h, cx = () => W() / 2, cy = () => H() * 0.56, R = () => Math.min(W() * 0.4, H() * 0.27, 190);
  // 1. mix: stir in circles; lumps vanish; do not go too fast or it splashes
  const mix = { a: null, done: 0, speed: 0, splash: 0, lumps: Array.from({ length: 7 }, () => [Math.random() * TAU, 0.2 + Math.random() * 0.6]), turn: 0 };
  // 2. cut: fit as many cookies as possible out of the rolled dough without overlapping
  const cut = { list: [], left: 16, miss: 0, mx: 0, my: 0, need: 7 + Math.min(3, Math.floor(lv / 3)) };
  // 3. bake: two trays at different speeds; take each out when golden
  const trays = [0, 1].map(i => ({ v: 0, s: 0.1 + lv * 0.006 + Math.random() * 0.06 + i * 0.03, out: null }));
  // 4. decorate: copy the picture
  const deco = { want: { ice: Math.floor(Math.random() * 5), spr: Math.floor(Math.random() * 5), n: 3 + Math.min(3, Math.floor(lv / 2)) }, ice: -1, spr: -1, dots: [], look: 3.2, pts: [] };
  for (let i = 0; i < deco.want.n; i++) { const a = i / deco.want.n * TAU + 0.5; deco.pts.push([Math.cos(a) * 0.48, Math.sin(a) * 0.42]); }
  const next = () => { step++; t = 0; if (step > 3) finish(); else tell(['', 'Now cut out the cookies', 'Into the oven!', 'Time to decorate'][step]); };
  function finish() { if (over) return; over = true; app.later(1.0, () => app.endAct(true)); }
  const shelfRow = () => { const y = H() - 84, s = Math.min(54, W() / 13); return { y, s, ice: i => [cx() - 6.2 * s + i * s * 1.12, y], spr: i => [cx() + 0.9 * s + i * s * 1.12, y] }; };
  const DONE = () => ({ x: cx() + R() * 1.02, y: cy() - R() * 1.12, w: 116, h: 46 });
  const act = {
    key: 'job', game: true, value: null, dbg: () => ({ step, mix, cut, trays, deco, score }), focus: new T.Vector3(spot.x, 0, spot.z),
    cam(pos, look) { const k = innerWidth < innerHeight * 0.8 ? 1.3 : 1; pos.set(spot.x + 0.4, 2.0, spot.z + 3.6 * k); look.set(spot.x, 0.95, spot.z - 1.0); },
    start() { document.body.classList.add('boarding'); p.root.position.set(spot.x - 1.5, 0, spot.z); p.face(0.6); p.pose = 'stand'; tell('Stir the dough in circles'); },
    down(e) {
      const x = e.clientX, y = e.clientY; this.on = true; mix.a = null; cut.mx = x; cut.my = y;
      if (step === 2) trays.forEach((q, i) => { const [bx, by, bw, bh] = trayBox(i); if (x > bx && x < bx + bw && y > by && y < by + bh) take(i); });
      if (step === 3 && deco.look <= 0) { const s = shelfRow(); for (let i = 0; i < 5; i++) { if (Math.hypot(...sub(s.ice(i), x, y)) < s.s * 0.56) { deco.ice = i; sfx('tap'); return; } if (Math.hypot(...sub(s.spr(i), x, y)) < s.s * 0.56) { deco.spr = i; sfx('tap'); return; } } const r = R(); if (deco.ice >= 0 && deco.spr >= 0 && Math.hypot(x - cx(), y - cy()) < r && deco.dots.length < deco.want.n + 3) { deco.dots.push([(x - cx()) / r, (y - cy()) / r]); sfx('star'); } }
      if (step === 3 || step === 1) { const d = DONE(); if (x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h) { if (step === 3 && (deco.dots.length || deco.look > 0)) { if (deco.look > 0) { deco.look = 0; return; } judge(); } else if (step === 1 && cut.list.length >= 3) endCut(); this.on = false; return; } }
    },
    move(e) { cut.mx = e.clientX; cut.my = e.clientY; if (step === 0 && this.on) { const a = Math.atan2(e.clientY - cy(), e.clientX - cx()), d = Math.hypot(e.clientX - cx(), e.clientY - cy()); if (d > 14 && mix.a != null) { let da = a - mix.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1) { mix.speed += Math.abs(da); mix.turn += da; mix.done = clamp(mix.done + Math.abs(da) * 0.0125, 0, 1); } } mix.a = a; } },
    up(e) { this.on = false; mix.a = null; if (step === 1 && e) { const r = R(), x = (cut.mx - cx()) / (r * 1.5), y = (cut.my - cy()) / r; place(x, y); } },
    key_() { if (step === 0) { mix.done = clamp(mix.done + 0.04, 0, 1); mix.turn += 0.5; } else if (step === 2) { const i = trays.findIndex(q => q.out == null); if (i >= 0) take(i); } else if (step === 3 && deco.look <= 0 && deco.dots.length) judge(); },
    update(dt) {
      t += dt; msgT -= dt; p.joy = Math.max(p.joy, 0.1);
      if (step === 0) { const sp = mix.speed / Math.max(dt, 0.001); mix.speed = 0; mix.avg = (mix.avg || 0) * 0.9 + sp * 0.1; if (mix.avg > 13) { mix.splash += dt; if (Math.random() < dt * 8) sfx('splash'); } if (this.on && mix.avg > 1 && Math.random() < dt * 5) sfx('tap'); if (mix.done >= 1) { score[0] = clamp(1.12 - mix.splash * 0.22 - Math.max(0, t - 12) * 0.03, 0.25, 1); next(); } else if (t > 24) { score[0] = mix.done * 0.5; next(); } }
      if (step === 1) { cut.left -= dt; if (cut.left <= 0) endCut(); }
      if (step === 2) { for (const q of trays) if (q.out == null) { q.v = Math.min(1, q.v + q.s * dt * (0.8 + 0.4 * Math.sin(t * 1.3 + q.s * 50))); if (q.v >= 1) { q.out = 1; tell('Burnt!', false); } } if (trays.every(q => q.out != null) && !this.w8) { this.w8 = 1; score[2] = trays.reduce((a, q) => a + clamp(1 - Math.abs(q.out - 0.56) * 4.2, 0, 1), 0) / 2; app.later(0.9, next); } }
      if (step === 3 && deco.look > 0) deco.look -= dt;
      draw();
    },
    end(natural) {
      document.body.classList.remove('boarding'); B.close(); p.root.position.copy(pos0); p.face(0); if (!natural || !over) return;
      const q = score.reduce((a, b) => a + b, 0) / 4, kept = q > 0.85 ? 4 : q > 0.65 ? 3 : q > 0.4 ? 2 : 1, food = SHAPES[shape]; S.pantry[food] = (S.pantry[food] || 0) + kept; stat('bakes');
      const r = jobPay('baker', Math.round(4 + q * 18), 14 + q * 62); sfx('goal'); app.results({ job: 'baker', title: `${NAME[shape]} cookies`, line: `${'★'.repeat(Math.max(1, Math.round(q * 5)))}${'☆'.repeat(5 - Math.max(1, Math.round(q * 5)))}  ${kept} ${FOODS[food].name.toLowerCase()}${kept > 1 ? 's' : ''} for your bag`, ...r, again: bakeCookies }); save();
    },
  };
  const sub = ([a, b], x, y) => [a - x, b - y];
  function place(x, y) { if (Math.abs(x) > 0.92 || Math.abs(y) > 0.86) return; const r = 0.26, bad = cut.list.some(([a, b]) => Math.hypot((a - x) * 1.5, b - y) < r * 2 - 0.04) || Math.hypot(Math.max(0, Math.abs(x) - 0.72) * 1.5, Math.max(0, Math.abs(y) - 0.64)) > 0.12; if (bad) { cut.miss++; tell('Too close!', false); return; } cut.list.push([x, y]); sfx('bump'); if (cut.list.length >= cut.need + 2) endCut(); }
  function endCut() { if (step !== 1) return; score[1] = clamp(cut.list.length / cut.need - cut.miss * 0.06, 0, 1); next(); }
  function take(i) { const q = trays[i]; if (q.out != null) return; q.out = q.v; const d = Math.abs(q.v - 0.56); tell(d < 0.06 ? 'Perfectly golden!' : d < 0.13 ? 'Nice and golden' : q.v < 0.56 ? 'A bit pale' : 'A bit dark', d < 0.13); }
  function judge() { const w = deco.want; let near = 0; for (const [x, y] of deco.pts) { const b = Math.min(...deco.dots.map(d => Math.hypot(d[0] - x, d[1] - y)), 2); near += clamp(1.25 - b * 2.6, 0, 1); } score[3] = (deco.ice === w.ice ? 0.3 : 0) + (deco.spr === w.spr ? 0.25 : 0) + 0.45 * clamp(near / w.n - Math.abs(deco.dots.length - w.n) * 0.12, 0, 1); tell(score[3] > 0.85 ? 'Beautiful!' : score[3] > 0.5 ? 'Lovely!' : 'Very original!'); finish(); }
  const trayBox = i => { const w = Math.min(W() * 0.42, 300), h = w * 0.62; return [cx() - w - 10 + i * (w + 20), cy() - h / 2, w, h]; };
  function cookieAt(c, x, y, r, col, ice, spr, dots) { shapePath(c, shape, x, y, r); c.fillStyle = col; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = r * 0.12; c.shadowOffsetY = r * 0.05; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; if (ice >= 0) { shapePath(c, shape, x, y, r * 0.86); c.fillStyle = ICE[ice]; c.fill(); } for (const [a, b] of dots || []) { disc(c, x + a * r, y + b * r, r * 0.075, SPR[Math.max(0, spr)]); disc(c, x + a * r - r * 0.02, y + b * r - r * 0.025, r * 0.02, 'rgba(255,255,255,.6)'); } }
  function draw() {
    const c = B.begin(), w = W(), x = cx(), y = cy(), r = R(); c.fillStyle = 'rgba(14,10,8,.42)'; c.fillRect(0, 0, w, H());
    panel(c, x - Math.min(w * 0.47, 330), 14, Math.min(w * 0.94, 660), 62); stepName.forEach((s, i) => { const px = x + (i - 1.5) * Math.min(w * 0.22, 130); disc(c, px, 34, 9, i < step ? '#a3b56b' : i === step ? '#e6ae5f' : 'rgba(255,236,205,.18)'); text(c, s, px, 59, 13, i === step ? '#f3ebde' : '#bfb2a0', { shadow: false }); });
    if (step === 0) {
      disc(c, x, y, r * 1.12, '#c9c2b6'); disc(c, x, y, r * 1.02, '#a89f92'); c.save(); c.translate(x, y); c.rotate(mix.turn * 0.5); const g = c.createRadialGradient(0, 0, 4, 0, 0, r * 0.95); g.addColorStop(0, '#f6e6c0'); g.addColorStop(1, '#e2c488'); disc(c, 0, 0, r * 0.95, g); c.strokeStyle = 'rgba(160,120,60,.4)'; c.lineWidth = r * 0.05; for (let i = 0; i < 4; i++) { c.beginPath(); for (let k = 0; k < 30; k++) { const a = i * TAU / 4 + k * 0.14, q = r * (0.08 + k * 0.027); c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); } for (const [i, [a, d]] of mix.lumps.entries()) { const s = clamp(1 - mix.done * 1.15 - i * 0.02, 0, 1); if (s > 0) disc(c, Math.cos(a) * d * r, Math.sin(a) * d * r, r * 0.12 * s, i % 2 ? '#8a5a30' : '#fffaf0'); } c.restore();
      const a = mix.a ?? t * 1.5; c.save(); c.translate(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); c.rotate(-0.6); c.fillStyle = '#8a5a30'; rr(c, -8, -r * 0.9, 16, r, 8); c.fill(); c.beginPath(); c.ellipse(0, r * 0.12, r * 0.12, r * 0.2, 0, 0, 7); c.fill(); c.restore();
      bar(c, mix.done, mix.avg > 13 ? '#d8604f' : '#e6ae5f'); text(c, mix.avg > 13 ? 'Too fast! It is splashing' : this_on() ? 'Keep stirring' : 'Press and draw circles to stir', x, y - r * 1.3, 18);
    } else if (step === 1) {
      panel(c, x - r * 1.5, y - r, r * 3, r * 2, r * 0.3, '#ecd6a2'); cut.list.forEach(([a, b]) => { shapePath(c, shape, x + a * r * 1.5, y + b * r, r * 0.25); c.fillStyle = '#f8ead0'; c.fill(); c.strokeStyle = '#c9a868'; c.lineWidth = 3; c.stroke(); });
      if (Math.abs(cut.mx - x) < r * 1.5 && Math.abs(cut.my - y) < r) { shapePath(c, shape, cut.mx, cut.my, r * 0.25); c.strokeStyle = '#8a8f98'; c.lineWidth = 6; c.stroke(); }
      text(c, `${cut.list.length} of ${cut.need}`, x, y - r * 1.12, 22, '#f3ebde', { head: 1, w: 400 }); text(c, 'Tap to cut cookies. Do not let them touch', x, y + r * 1.16, 17); bar(c, cut.left / 16, '#7fb3a6'); if (cut.list.length >= 3) btn(c, 'Done');
    } else if (step === 2) {
      trays.forEach((q, i) => { const [bx, by, bw, bh] = trayBox(i), v = q.out ?? q.v; panel(c, bx - 6, by - 6, bw + 12, bh + 12, 16, '#2a2522'); panel(c, bx, by, bw, bh, 10, q.out != null ? '#6a6660' : '#4a3028'); for (let k = 0; k < 6; k++) cookieAt(c, bx + bw * (0.2 + (k % 3) * 0.3), by + bh * (0.3 + Math.floor(k / 3) * 0.42), bh * 0.16, brown(v)); if (q.out == null) { c.fillStyle = `rgba(255,120,40,${0.12 + 0.05 * Math.sin(t * 8 + i)})`; rr(c, bx, by, bw, bh, 10); c.fill(); text(c, 'Tap to take out', bx + bw / 2, by + bh + 28, 15); } else text(c, 'Out', bx + bw / 2, by + bh + 28, 15, '#a3b56b'); });
      const [bx, by] = trayBox(0); text(c, 'Golden, not pale, not dark', x, by - 60, 18); cookieAt(c, x - 70, by - 30, 13, brown(0.2)); cookieAt(c, x, by - 30, 15, brown(0.56)); cookieAt(c, x + 70, by - 30, 13, brown(0.86)); disc(c, x, by - 30, 22, null, '#e6ae5f', 2);
    } else {
      const s = shelfRow(); if (deco.look > 0) { text(c, 'Remember this cookie!', x, y - r * 1.18, 24, '#f3ebde', { head: 1, w: 400 }); cookieAt(c, x, y, r * 0.95, brown(0.55), deco.want.ice, deco.want.spr, deco.pts); text(c, `${Math.ceil(deco.look)}`, x, y + r * 1.2, 26, '#e6ae5f'); btn(c, 'Ready'); } else {
        cookieAt(c, x, y, r * 0.95, brown(0.55), deco.ice, deco.spr, deco.dots.map(d => [d[0] / 0.95, d[1] / 0.95])); text(c, deco.ice < 0 ? 'Choose the icing' : deco.spr < 0 ? 'Choose the sprinkles' : `Tap the cookie to add ${deco.want.n} sprinkles`, x, y - r * 1.18, 18);
        panel(c, x - s.s * 7, s.y - s.s * 0.9, s.s * 14, s.s * 1.8, 16); for (let i = 0; i < 5; i++) { const [a, b] = s.ice(i), [d, e] = s.spr(i); disc(c, a, b, s.s * 0.46, ICE[i], deco.ice === i ? '#e6ae5f' : 'rgba(255,255,255,.2)', deco.ice === i ? 5 : 2); for (let k = 0; k < 5; k++) disc(c, d + Math.cos(k * 1.26) * s.s * 0.2, e + Math.sin(k * 1.26) * s.s * 0.2, s.s * 0.1, SPR[i]); disc(c, d, e, s.s * 0.46, null, deco.spr === i ? '#e6ae5f' : 'rgba(255,255,255,.2)', deco.spr === i ? 5 : 2); } if (deco.dots.length) btn(c, 'Finish');
      }
    }
    if (msgT > 0) text(c, msg, x, H() * 0.2, 30, '#ffe2a8', { head: 1, w: 400 });
  }
  const this_on = () => act.on;
  const bar = (c, v, col) => { const w = Math.min(W() * 0.7, 420), x = cx() - w / 2, y = 88; rr(c, x, y, w, 8, 4); c.fillStyle = 'rgba(255,236,205,.16)'; c.fill(); rr(c, x, y, Math.max(1, w * clamp(v, 0, 1)), 8, 4); c.fillStyle = col; c.fill(); };
  const btn = (c, s) => { const d = DONE(); if (d.x + d.w > W() - 8) d.x = W() - 8 - d.w; rr(c, d.x, d.y, d.w, d.h, 12); c.fillStyle = '#e6ae5f'; c.fill(); text(c, s, d.x + d.w / 2, d.y + d.h / 2, 17, '#1b130d', { shadow: false }); };
  app.setAct(act);
}
