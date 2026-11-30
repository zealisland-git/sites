// Jobs: short shifts behind the counter. Customers walk in, you do the work, and good work pays more.
import T from './three.js';
import { app } from './app.js';
import { S, pet, petDesc, jobPay, rankUp } from './state.js';
import { JOBS, TOPPINGS, DRINKS, EXTRAS, SPECIES, EGGS } from './data.js';
import { ball, cyl, box, tor, cone, grp, at, rot, sc, ring, mat, glow, rng, clamp, damp, dispose } from './build.js';
import { surf, phone } from './gfx.js';
import { M, winMat, pane, lantern, sign } from './arch.js';
import { FOOD, pizza, thumb, eggModel } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { body } from './anatomy.js';
import { petThumb, esc } from './thumbs.js';
import { sfx, voice } from './audio.js';
import { bakeCookies } from './bake.js';
import { sorter, painter, stylist, stretch, topIt } from './jobs2.js';

const V = new T.Vector3(), $ = s => document.querySelector(s), pickN = (a, n) => { const b = [...a]; const o = []; while (o.length < n && b.length) o.push(b.splice(Math.floor(Math.random() * b.length), 1)[0]); return o; };
const tired = () => { const n = pet().needs; return n.sleep < 10 ? 'is too sleepy to work. Try a nap first.' : n.food < 10 ? 'is too hungry to work. Try a snack first.' : null; };
export const canWork = id => !!JOBS[id];
export function startJob(id) {
  if (app.act || app.frozen) return; const t = tired(); if (t) { app.say(`${pet().name} ${t}`); sfx('no'); return; }
  if (id === 'school') { app.goTo('school', 'hatchery').then(() => eggKeeper()); return; }
  if (id === 'baker') { app.goTo('cafe', 'kitchen').then(() => bakeCookies()); return; }
  const again = () => startJob(id);
  if (id === 'market') sorter(again); else if (id === 'furn') painter(again); else if (id === 'acc') stylist(shift, finish, customer, pickN(SPECS, 6)); else if (id === 'salon') app.goTo('salon', 'style').then(groomer); else counterJob(id);
}

// ---- the job panel on screen -----------------------------------------------------------------
function hud(title) {
  const el = $('#jobhud'); el.hidden = false; el.innerHTML = `<div class="jtop"><div><b>${title}</b><span class="served"></span><span class="jc c">0</span><button class="btn alt sm" data-do="endAct">Stop</button></div><div class="bar" style="--nc:var(--amber)"><i style="width:100%"></i></div></div><div class="ticket" hidden></div><div class="work"></div><div class="cheer"></div>`;
  const q = s => el.querySelector(s); let cheerT = 0;
  return { el, work: q('.work'), ticket: q('.ticket'), set(served, coins, f) { q('.served').textContent = served; q('.jc').textContent = coins; q('.bar i').style.width = clamp(f, 0, 1) * 100 + '%'; }, cheer(text, good = true) { const c = q('.cheer'); c.textContent = text; c.className = 'cheer ' + (good ? 'on' : 'on bad'); clearTimeout(cheerT); cheerT = setTimeout(() => { c.className = 'cheer'; }, 1100); }, close() { el.hidden = true; el.innerHTML = ''; } };
}
const tile = (k, img, label, extra = '') => `<button class="jt" data-j="${k}" ${extra}><img src="${img}" alt=""><span>${label}</span></button>`;
function gauge(h, opt) { // a moving marker to stop inside the good zone; resolves 0..1
  return new Promise(res => { const z = opt.zone, w = opt.width || 18; h.work.innerHTML = `<div class="gauge"><p>${opt.text}</p><div class="gbar"><em style="left:${z - w / 2}%;width:${w}%"></em><i></i></div><button class="btn wide" data-g>${opt.button}</button></div>`; const i = h.work.querySelector('.gbar i'), b = h.work.querySelector('[data-g]'); let v = 0, dir = 1, over = false; const stop = () => { if (over) return; over = true; const d = Math.abs(v - z); res(d <= w * 0.28 ? 1 : d <= w / 2 ? 0.8 : d <= w ? 0.45 : 0.1); }; h.tick = dt => { if (over) return; v += dir * dt * opt.speed; if (opt.once) { if (v >= 100) { v = 100; stop(); } } else if (v > 100) { v = 100; dir = -1; } else if (v < 0) { v = 0; dir = 1; } i.style.left = v + '%'; opt.on && opt.on(v); }; b.addEventListener('pointerdown', e => { e.preventDefault(); stop(); }); h.key = stop; });
}
function holdPour(h, opt) { return new Promise(res => { const z = opt.line * 100; h.work.innerHTML = `<div class="gauge"><p>${opt.text}</p><div class="gbar"><em style="left:${z - 6}%;width:12%"></em><i class="fillbar" style="background:${opt.color}"></i></div><button class="btn wide" data-g>${opt.button}</button></div>`; const i = h.work.querySelector('.gbar i'), b = h.work.querySelector('[data-g]'); let v = 0, on = false, over = false, snd = 0; const stop = () => { if (!on || over) return; on = false; if (v < 4) return; over = true; const d = Math.abs(v - z); res(d <= 3.5 ? 1 : d <= 7 ? 0.8 : d <= 14 ? 0.45 : 0.1); }; h.tick = dt => { if (on && !over) { v += dt * 42; snd -= dt; if (snd < 0) { snd = 0.11; sfx('pour'); } if (v >= 100) { v = 100; stop(); } } i.style.width = v + '%'; opt.on && opt.on(v / 100); }; b.addEventListener('pointerdown', e => { e.preventDefault(); on = true; try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, stop); h.key = () => { on ? stop() : (on = true); }; }); }

// ---- shared shift rules --------------------------------------------------------------------------
const SPECS = Object.keys(SPECIES).filter(k => !['elephant', 'camel', 'pony', 'llama', 'turtle'].includes(k));
const COAT_MIX = ['#d9b48a', '#8a6a4a', '#e8dcc8', '#6f6a70', '#b5653a', '#f2e6d2'];
function customer(pool) { const sp = pool[Math.floor(Math.random() * pool.length)], look = freshLook(sp); if (Math.random() < 0.45 && ['dog', 'cat', 'bunny', 'hamster', 'ferret', 'goat', 'fox'].includes(sp)) { look.fur = COAT_MIX[Math.floor(Math.random() * 6)]; look.accent = COAT_MIX[Math.floor(Math.random() * 6)]; } return { species: sp, stage: 2 + Math.floor(Math.random() * 3), look, wear: {} }; }
function shift(id, opt) {
  const j = S.jobs[id], lv = j.lv, h = hud(JOBS[id].name), st = { lv, coins: 0, points: 0, served: 0, combo: 0, time: opt.time || 80, left: opt.time || 80, over: false };
  st.pay = (q, speed) => { const good = q > 0.6; st.combo = good ? st.combo + 1 : 0; const c = Math.round(JOBS[id].base * (0.35 + q * 0.75) + (good ? speed * 5 : 0) + Math.min(5, Math.max(0, st.combo - 1))); st.coins += c; st.points += 1 + q * 3; st.served++; h.cheer(q > 0.95 ? `Perfect! +${c}` : q > 0.75 ? `Great! +${c}` : q > 0.45 ? `Okay. +${c}` : `Oops. +${c}`, q > 0.45); sfx(q > 0.6 ? 'ding' : 'no'); return c; };
  st.h = h; return st;
}
function finish(id, st, natural) { st.h.close(); if (!st.served) { if (natural) app.say('No customers served this time.'); return; } const r = jobPay(id, Math.round(st.points), st.coins); sfx('goal'); app.results({ job: id, title: JOBS[id].name, line: `${st.served} ${st.served === 1 ? 'order' : 'orders'} done`, ...r, again: () => startJob(id) }); }

// ---- counter jobs: pizza, cafe, supermarket, accessories --------------------------------------------
function frontWall(id) { if (id === 'cafe') { const C = app.place.counter, zf = C.front - C.z + 0.1, g = grp(box(18.4 * C.k, 5.0, 0.3, M.brick('#8f6049'), 0, 2.5, zf, 0.02), ...[-9, -5, 5, 9].map(x => at(rot(pane(2.6, 2.2, 0, 0, 0, { nx: 3, ny: 3 }), 0, Math.PI, 0), x, 2.5, zf - 0.2)), rot(box(1.8, 3.2, 0.16, M.plank('#4a3424', 1), 0, 1.6, zf - 0.18, 0.02), 0), box(1.2, 1.2, 0.2, winMat, 0, 2.3, zf - 0.24, 0.02), box(3.4, 0.62, 1.9, M.plank('#5a4028'), 0.2, 0.31, 0.2, 0.02), box(3.5, 0.06, 2.0, M.wood('#7d5a3c'), 0.2, 0.64, 0.2, 0.02)); g.traverse(o => { if (o.isMesh) o.castShadow = false; }); const l = new T.PointLight('#ffe0b0', 7, 8, 1.5); l.position.set(0.6, 2.9, -1.2); const l2 = new T.PointLight('#ffd2a0', 8, 9, 1.5); l2.position.set(-2, 3, 3.4); g.add(l, l2); g.userData.lights = [l, l2]; return g; }
  const w = { pizza: '#c99a6b', market: '#a0674c', acc: '#4b5a50', cafe: '#8f6049' }[id], wm = id === 'market' || id === 'cafe' ? M.brick(w) : M.plaster(w), g = grp(box(11.6, 4.8, 0.3, wm, 0, 2.4, 4.6, 0.02), ...[-3.2, 0.4].map(x => rot(pane(2.2, 1.9, 0, 0, 0, { nx: 4, ny: 3 }), 0, Math.PI, 0)).map((p, i) => at(p, i ? 1.0 : -2.6, 2.5, 4.42)), rot(box(1.5, 2.9, 0.16, M.plank('#4a3424', 1), 3.9, 1.45, 4.4, 0.02), 0), box(1.1, 1.1, 0.2, winMat, 3.9, 2.1, 4.36, 0.02), box(3.4, 0.62, 2.2, M.plank('#5a4028'), 0.2, 0.31, 0.35, 0.02), box(3.5, 0.06, 2.3, M.wood('#7d5a3c'), 0.2, 0.64, 0.35, 0.02)); g.traverse(o => { if (o.isMesh) o.castShadow = false; }); const l = new T.PointLight('#ffe0b0', 7, 8, 1.5); l.position.set(0.6, 2.9, -1.2); const l2 = new T.PointLight('#ffd2a0', 8, 7, 1.5); l2.position.set(-2, 3, 2.8); g.add(l, l2); g.userData.lights = [l, l2]; return g; }
const CUP = () => { const glass = mat('#dfeef0', { transparent: true, opacity: 0.32, roughness: 0.03 }), g = grp(cyl(0.3, 0.22, 0.72, glass, 0, 0.36, 0, 32, true), cyl(0.22, 0.22, 0.04, glass, 0, 0.02, 0, 32)); const liq = new T.Mesh(new T.CylinderGeometry(0.275, 0.21, 0.66, 32), new T.MeshStandardMaterial({ color: '#5a3322', roughness: 0.25 })); liq.geometry.translate(0, 0.33, 0); liq.position.y = 0.04; liq.scale.y = 0.001; g.add(liq); g.userData.liq = liq; return g; };
const EXTRA3D = { cream: () => grp(ball(0.22, '#fbf4e6', 0, 0, 0, 1, 0.5, 1), ball(0.15, '#fffaf0', 0, 0.1, 0, 1, 0.6, 1), ball(0.07, '#fffaf0', 0, 0.2, 0)), choc: () => grp(...ring(7, (a, i) => rot(box(0.12, 0.03, 0.05, '#4a2a1a', Math.cos(a) * 0.12, 0.02 + (i % 2) * 0.02, Math.sin(a) * 0.12, 0.01), 0, a, 0.2))), cherry: () => grp(ball(0.1, '#b01f2f', 0, 0.06, 0), cyl(0.01, 0.01, 0.16, '#3f5a2a', 0.03, 0.18, 0, 6)), mint: () => grp(...[0, 2.1, 4.2].map(a => rot(ball(0.11, '#4f9a5a', Math.cos(a) * 0.08, 0.05, Math.sin(a) * 0.08, 1.3, 0.2, 0.7), 0.3, -a, 0))) };
const extraThumb = k => thumb('extra', k, EXTRA3D[k]), drinkThumb = k => thumb('drink', k, () => { const c = CUP(); c.userData.liq.material.color.set(DRINKS[k].color); c.userData.liq.scale.y = DRINKS[k].fill; return c; });

function counterJob(id) {
  const pl = app.place, r = pl.r, p = app.pet, lv = S.jobs[id].lv; if (pl.key !== id) return;
  const st = shift(id, id === 'pizza' ? { time: 110 } : {}), h = st.h, wall = frontWall(id), pool = pickN(SPECS, 6), stage = new T.Group(); let cur = null, gone = [], patience = 1, maxP = (id === 'pizza' ? 52 : 30) - lv * 0.9, WAY = id === 'cafe' ? { in: [1.0, 6.9], out: [-1.2, 7.4] } : { in: [3.9, 3.4], out: [-5.4, 3.2] }, wait = 0.6, busy = false, alive = true, t = 0; const hidden = [], DZ = pl.counter ? pl.counter.z : 0; WAY.in[1] += DZ; WAY.out[1] += DZ; if (DZ) { WAY.in[1] += 3; WAY.out[1] += 3; wall.position.z = DZ; stage.position.z = DZ; }
  for (const o of [r.pizza, r.spin]) if (o) { hidden.push([o, o.visible]); o.visible = false; } const hat = JOBS[id].wear, pos = p.root.position.clone();
  const small = innerWidth < innerHeight ? 0.6 : 1, put = V.set(0, 1.21, small < 1 ? -1.35 : -1.55).clone();
  async function serve(c) {
    busy = true; let q = 0; try { q = await WORK[id](c); } catch { q = 0; } if (!alive || c !== cur) return; h.work.innerHTML = ''; h.tick = h.key = null; h.ticket.hidden = true; st.pay(q, patience); c.p.joy = q > 0.6 ? 2 : 0; if (q > 0.6) { c.p.jump(0.7); voice(c.d.species); } else c.p.sad = 1; for (const o of [...stage.children]) { if (o.userData.item) { o.userData.fly = 1; } } c.leave = true; gone.push(c); cur = null; busy = false; wait = 0.7;
  }
  const item = (o, x = 0, y = 0, z = 0) => { o.userData.item = 1; o.position.set(put.x + x, put.y + y, put.z + z); stage.add(o); return o; }, ticket = html => { h.ticket.innerHTML = `${html}<div class="bar pat"><i></i></div>`; h.ticket.hidden = false; };
  const WORK = {
    async pizza() {
      const tops = Object.keys(TOPPINGS), kinds = pickN(tops, Math.min(4, 2 + (Math.random() < 0.3 + lv * 0.08 ? 1 : 0))), want = kinds.map(k => [k, 2 + Math.floor(Math.random() * 3)]); ticket(`<b>One pizza, please</b><div class="want">${want.map(([k, n]) => `<span><img src="${thumb('food', k)}" alt=""><small>${n} × ${TOPPINGS[k].name}</small></span>`).join('')}</div>`);
      let model = null; const draw = l => { if (model) stage.remove(model); model = item(sc(rot(pizza(l), -0.5), 0.5 * small), 0, 0.26 * small, 0.05); };
      const base = await stretch(h, lv); sfx('splash'); draw([]); const top = await topIt(h, want, tops, TOPPINGS); draw(top.have); h.work.innerHTML = '';
      const zone = 55 + Math.random() * 28, bake = await gauge(h, { text: 'Baking! Take it out when the marker is in the gold.', button: 'Take it out', zone, width: Math.max(10, 18 - lv * 0.7), speed: 30 + lv * 2.4, once: true, on: v => { if (model) { model.position.z = put.z + 0.0; model.traverse(o => { if (o.isMesh && o.material.color && !o.userData.c0) { o.userData.c0 = 1; o.material = o.material.clone(); o.userData.base = o.material.color.clone(); } if (o.userData.base) o.material.color.copy(o.userData.base).multiplyScalar(v > zone + 10 ? Math.max(0.12, 1 - (v - zone - 10) * 0.025) : 1); }); if (Math.random() < 0.2) app.fx.add('smoke', V.set(put.x, put.y + 0.3, put.z), { vy: 0.6, size: 0.5, life: 1.2 }); } } });
      return base * 0.25 + top.q * 0.45 + bake * 0.3;
    },
    async cafe() {
      const dk = Object.keys(DRINKS), d = dk[Math.floor(Math.random() * dk.length)], ex = pickN(Object.keys(EXTRAS), lv > 3 && Math.random() < 0.5 ? 2 : 1), D = DRINKS[d]; ticket(`<b>${D.name}</b><div class="want"><span><img src="${drinkThumb(d)}" alt=""><small>${Math.round(D.fill * 100)}% full</small></span>${ex.map(k => `<span><img src="${extraThumb(k)}" alt=""><small>${EXTRAS[k]}</small></span>`).join('')}</div>`);
      const cup = item(sc(CUP(), 0.82 * small), 0, 0, 0.05), liq = cup.userData.liq; liq.visible = false; const got = await new Promise(res => { h.work.innerHTML = `<p class="jp">Which drink?</p><div class="jrow">${dk.map(k => tile(k, drinkThumb(k), DRINKS[k].name)).join('')}</div>`; h.work.onclick = e => { const b = e.target.closest('[data-j]'); if (b) { h.work.onclick = null; sfx('tap'); res(b.dataset.j); } }; }); liq.visible = true; liq.material.color.set(DRINKS[got].color);
      const pour = await holdPour(h, { text: 'Hold to pour. Let go at the line.', button: 'Hold to pour', color: DRINKS[got].color, line: D.fill, on: v => { liq.scale.y = Math.max(0.001, v); } });
      const have = []; await new Promise(res => { const render = () => { h.work.innerHTML = `<p class="jp">Add the toppings</p><div class="jrow">${Object.keys(EXTRAS).map(k => tile(k, extraThumb(k), EXTRAS[k], `aria-pressed="${have.includes(k)}"`)).join('')}</div><button class="btn wide" data-go>Serve</button>`; }; render(); h.work.onclick = e => { const b = e.target.closest('[data-j]'); if (b) { const k = b.dataset.j, i = have.indexOf(k); if (i >= 0) { have.splice(i, 1); const o = stage.children.find(x => x.userData.ex === k); if (o) stage.remove(o); } else { have.push(k); const o = item(grp(EXTRA3D[k]()), 0, (0.06 + liq.scale.y * 0.66 + (have.length - 1) * 0.08) * 0.82 * small, 0.05); o.scale.setScalar(0.82 * small); o.userData.ex = k; } sfx('tap'); render(); } else if (e.target.closest('[data-go]')) { h.work.onclick = null; res(); } }; h.key = () => { h.work.onclick = null; res(); }; });
      const right = ex.filter(k => have.includes(k)).length / ex.length, extra = have.filter(k => !ex.includes(k)).length; return (got === d ? 0.35 : 0) + pour * 0.3 + clamp(right - extra * 0.4, 0, 1) * 0.35;
    },
  };
  app.setAct({
    key: 'job', game: true, value: null,
    cam(pos, look) { const a = innerWidth / innerHeight, k = clamp(1.25 / a, 1, 1.55); pos.set(0, 2.15 + (k - 1) * 0.6, DZ - 3.35 - (k - 1) * 0.5); look.set(0, 1.38 - (a < 0.8 ? 0.35 : 0.1), DZ + 0.4); },
    start() { pl.scene.add(wall, stage); if (pl.keeper) { pl.keeper.root.visible = false; pl.keeper.away = true; } pl.scene.traverse(o => { if (o.isMesh && o.userData.keeperBox) o.visible = false; }); p.set(cleanPet({ ...petDesc(), wear: { ...pet().wear, ...hat } })); p.fitTo = Math.min(1, 1.0 / (p.size / p.fit)); p.root.position.set(1.55, 0.66, DZ - 0.45); p.face(-2.3); p.pose = 'stand'; setTimeout(() => pool.forEach((s, i) => setTimeout(() => { for (const g of [2, 3, 4]) body(s, g, 1); }, i * 120)), 60); },
    key_() { h.key && h.key(); },
    update(dt) {
      t += dt; st.left -= dt; h.tick && h.tick(dt); h.set(`${st.served} served`, st.coins, st.left / st.time); p.speed = 0;
      for (const o of [...stage.children]) { if (o.userData.drop != null) { o.position.y -= dt * 4; const y = put.y + o.userData.drop; if (o.position.y <= y) { o.position.y = y; delete o.userData.drop; } } if (o.userData.fly) { o.userData.fly += dt; o.position.y += dt * 1.4; o.position.z += dt * 2.6; o.scale.multiplyScalar(1 - dt * 2.4); if (o.userData.fly > 1.6) { stage.remove(o); } } }
      if (!cur && st.left > 3) { wait -= dt; if (wait < 0) { const d = customer(pool), q = new Pet(cleanPet(d), 1, { plain: d.stage < 4 }); q.fit = q.fitTo = clamp(1.02 / q.size, 0.6, 1.5); q.root.position.set(WAY.in[0], 0, WAY.in[1]); pl.scene.add(q.root); cur = { p: q, d, arrived: false }; patience = 1; } }
      if (cur) { const q = cur.p, to = V.set(small < 1 ? 0.25 : 0.1, 0.66, DZ + (small < 1 ? 1.1 : 0.1)), dx = to.x - q.root.position.x, dz = to.z - q.root.position.z, dist = Math.hypot(dx, dz); if (dist > 0.15) { const s = Math.min(dist, dt * 3.4); q.root.position.x += dx / dist * s; q.root.position.z += dz / dist * s; q.speed = 3.2; const yaw = Math.atan2(dx, dz); q.root.rotation.y += Math.atan2(Math.sin(yaw - q.root.rotation.y), Math.cos(yaw - q.root.rotation.y)) * Math.min(1, dt * 8); q.root.position.y = damp(q.root.position.y, dist < 1.6 ? 0.66 : 0, 8, dt); } else { q.speed = damp(q.speed, 0, 8, dt); q.root.rotation.y += Math.atan2(Math.sin(Math.PI - q.root.rotation.y), Math.cos(Math.PI - q.root.rotation.y)) * Math.min(1, dt * 8); q.root.position.y = 0.66; if (!cur.arrived) { cur.arrived = true; serve(cur); } patience = Math.max(0, patience - dt / maxP); const b = h.ticket.querySelector('.pat i'); if (b) { b.style.width = patience * 100 + '%'; b.style.background = patience < 0.3 ? '#d8604f' : 'var(--leaf)'; } q.sad = patience < 0.3 ? 1 : 0; if (patience <= 0) { h.cheer('Too slow!', false); sfx('no'); st.combo = 0; h.work.innerHTML = ''; h.work.onclick = null; h.tick = h.key = null; h.ticket.hidden = true; for (const o of [...stage.children]) stage.remove(o); cur.leave = true; gone.push(cur); cur = null; busy = false; wait = 0.8; } } if (cur) cur.p.update(dt); }
      for (const g of [...gone]) { const q = g.p, dx = WAY.out[0] - q.root.position.x, dz = WAY.out[1] - q.root.position.z, d = Math.hypot(dx, dz), s = dt * 3.8; g.hold = (g.hold || 0) + dt; if (g.hold > 0.7) { q.root.position.x += dx / d * s; q.root.position.z += dz / d * s; q.root.position.y = damp(q.root.position.y, 0, 5, dt); q.speed = 3.6; const yaw = Math.atan2(dx, dz); q.root.rotation.y += Math.atan2(Math.sin(yaw - q.root.rotation.y), Math.cos(yaw - q.root.rotation.y)) * Math.min(1, dt * 8); } q.update(dt); if (d < 0.6) { pl.scene.remove(q.root); dispose(q.root); gone.splice(gone.indexOf(g), 1); } }
      if (st.left <= 0 && (!cur || !busy || st.left < -14) && !st.over) { st.over = true; app.later(0.8, () => app.endAct(true)); }
    },
    end(natural) { alive = false; for (const c of [cur, ...gone]) if (c) { pl.scene.remove(c.p.root); dispose(c.p.root); } pl.scene.remove(wall, stage); wall.userData.lights.forEach(l => l.dispose()); dispose(wall); hidden.forEach(([o, v]) => { o.visible = v; }); if (pl.keeper) { pl.keeper.root.visible = true; pl.keeper.away = false; } pl.scene.traverse(o => { if (o.userData.keeperBox) o.visible = true; }); h.work.onclick = null; p.root.position.copy(pos); p.face(0); app.refreshPet(); app.fitPet(); finish(id, st, natural || st.served > 0); },
  });
}

// ---- groomer --------------------------------------------------------------------------------------
function groomer() {
  const pl = app.place, p = app.pet, st = shift('salon', { time: 80 }), h = st.h, pool = pickN(SPECS, 6), spot = pl.groom, pos = p.root.position.clone(), lv = S.jobs.salon.lv; let cur = null, gone = [], wait = 0.4, alive = true, drying = false, last = null, foam = 0, patience = 1, t = 0; const maxP = 30 - lv * 0.8;
  async function dry(c) { drying = true; const q = await gauge(h, { text: 'Blow-dry! Stop in the gold.', button: 'Stop', zone: 30 + Math.random() * 45, width: Math.max(11, 20 - lv * 0.8), speed: 62 + lv * 5 }); if (!alive || c !== cur) return; c.p.wetTo = 0; c.p.shake = 0.5; c.p.joy = 2; app.fx.burst('spark', c.p.headPos(V).clone(), 14, { vy: 1.2 }); voice(c.d.species); st.pay(0.45 + q * 0.55, patience); h.work.innerHTML = ''; h.ticket.hidden = true; h.tick = h.key = null; c.leave = true; gone.push(c); cur = null; drying = false; wait = 0.8; }
  const scrub = d => { if (!cur || !cur.arrived || drying) return; const c = cur; c.p.mud = Math.max(0, c.p.mud - d * 0.0016); c.p.joy = 0.3; foam += d; if (foam > 34) { foam = 0; app.fx.add('bubble', V.set(c.p.root.position.x + (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.6, c.p.root.position.z + 0.4), { vy: 0.8, size: 0.16 + Math.random() * 0.2, sway: 0.3, life: 1.6 }); sfx('bubble'); } const b = h.work.querySelector('.bar i'); if (b) b.style.width = (1 - c.p.mud) * 100 + '%'; if (c.p.mud <= 0.02) { c.p.mud = 0; sfx('splash'); dry(c); } };
  app.setAct({
    key: 'job', game: true, value: null,
    cam(pos2, look) { const k = innerWidth < innerHeight * 0.8 ? 1.3 : 1; pos2.set(spot.x + 0.4, 1.6, spot.z + 3.5 * k); look.set(spot.x + 0.15, 0.7, spot.z); }, focus: spot,
    start() { if (pl.keeper) pl.keeper.root.visible = false; p.fitTo = Math.min(1, 1.0 / (p.size / p.fit)); p.root.position.set(spot.x + 1.9, 0, spot.z - 0.4); p.face(-0.9); },
    down(e) { last = [e.clientX, e.clientY]; }, up() { last = null; }, move(e) { if (!last || !cur) return; const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; app.ray(e); if (app.raycaster.intersectObject(cur.p.root, true).length) scrub(Math.min(60, d)); },
    key_() { h.key ? h.key() : scrub(70); },
    update(dt) {
      t += dt; st.left -= dt; h.tick && h.tick(dt); h.set(`${st.served} groomed`, st.coins, st.left / st.time);
      if (!cur && st.left > 3) { wait -= dt; if (wait < 0) { const d = customer(pool), q = new Pet(cleanPet(d), 1, { plain: true }); q.fit = q.fitTo = clamp(1.05 / q.size, 0.6, 1.5); q.mud = 1; q.wetTo = 0.7; q.root.position.set(spot.x - 5.2, 0, spot.z + 1.2); pl.scene.add(q.root); cur = { p: q, d }; patience = 1; } }
      if (cur) { const q = cur.p, dx = spot.x - q.root.position.x, dz = spot.z - q.root.position.z, dist = Math.hypot(dx, dz); if (dist > 0.12 && !cur.arrived) { const s = Math.min(dist, dt * 3.2); q.root.position.x += dx / dist * s; q.root.position.z += dz / dist * s; q.root.position.y = dist < 1 ? spot.y : 0; q.speed = 3; q.face(Math.atan2(dx, dz)); } else { if (!cur.arrived) { cur.arrived = true; q.pose = q.S.hoof ? 'stand' : 'sit'; h.ticket.innerHTML = '<b>So muddy!</b><p>Rub all over to scrub the mud off.</p><div class="bar pat"><i></i></div>'; h.ticket.hidden = false; h.work.innerHTML = '<div class="gauge"><p>Scrub</p><div class="bar"><i style="width:0"></i></div></div>'; } q.speed = 0; q.root.position.set(spot.x, spot.y, spot.z); q.face(damp(q.root.rotation.y, 0.1, 6, dt)); patience = Math.max(0, patience - dt / maxP); const b = h.ticket.querySelector('.pat i'); if (b) b.style.width = patience * 100 + '%'; } q.update(dt); }
      for (const g of [...gone]) { const q = g.p; g.hold = (g.hold || 0) + dt; q.pose = 'stand'; if (g.hold > 0.8) { q.root.position.x -= dt * 3.4; q.root.position.z += dt * 0.8; q.root.position.y = damp(q.root.position.y, 0, 6, dt); q.speed = 3.4; q.face(damp(q.root.rotation.y, -1.4, 8, dt)); } q.update(dt); if (q.root.position.x < spot.x - 5.8) { pl.scene.remove(q.root); dispose(q.root); gone.splice(gone.indexOf(g), 1); } }
      if (st.left <= 0 && (!cur || st.left < -14) && !st.over) { st.over = true; app.later(0.8, () => app.endAct(true)); }
    },
    end(natural) { alive = false; for (const c of [cur, ...gone]) if (c) { pl.scene.remove(c.p.root); dispose(c.p.root); } if (pl.keeper) pl.keeper.root.visible = true; p.root.position.copy(pos); p.face(0); app.fitPet(); finish('salon', st, natural); },
  });
}

// ---- egg keeper: four nests, keep each one warm ------------------------------------------------------
function eggKeeper() {
  const pl = app.place, H = pl.hatch, O = H.org, p = app.pet, pos = p.root.position.clone(), lv = S.jobs.school.lv, st = { left: 48, time: 48, good: 0, total: 0, served: 0, over: false, h: hud('Egg keeper') }, h = st.h, NN = lv < 6 ? 3 : 4, LO = 35, HI = 82, COOL = () => 2.5 + Math.random() * 1.5 + lv * 0.12, types = pickN(Object.keys(EGGS), NN), X = innerWidth < innerHeight ? 0.92 : 1.25, eggs = types.map((k, i) => { const m = eggModel(k).clone(); m.material = m.material.clone(); m.scale.setScalar(0.4); const g = grp(m, cyl(0.46, 0.5, 0.16, M.cloth('#c9b48a'), 0, 0.08, 0, 24)); m.position.y = 0.52; g.position.set(O.x + (i - (NN - 1) / 2) * X, 0, O.z + 1.4); const l = new T.PointLight('#ff9a4a', 0, 2.6); l.position.set(0, 1.0, 0.4); g.add(l); return { m, g, l, v: 52 + Math.random() * 14, d: COOL(), heat: 0 }; });
  h.ticket.hidden = false; h.ticket.innerHTML = '<b>Keep the eggs warm</b><p>Tap a nest when its marker gets low. A nest that needs you flashes.</p>';
  h.work.innerHTML = `<div class="nests">${eggs.map((_, i) => `<button data-n="${i}"><span class="temp"><em></em><i></i></span><span>Warm</span></button>`).join('')}</div>`; const btn = [...h.work.querySelectorAll('[data-n]')];
  const heat = i => { eggs[i].heat += 15; sfx('fire'); app.fx.burst('spark', V.copy(eggs[i].g.position).setY(0.8), 5, { vy: 0.9, size: 0.14 }); }; btn.forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); heat(i); }));
  app.padKey = heat;
  app.setAct({
    key: 'job', game: true, value: null,
    cam(pos2, look) { const k = innerWidth < innerHeight * 0.8 ? 1.2 : 1; pos2.set(O.x, 2.0, O.z - 0.5 + 6.2 * k); look.set(O.x, 0.5, O.z + 0.9); },
    start() { eggs.forEach(e => pl.scene.add(e.g)); app.padKey = heat; p.root.position.set(O.x, 0, O.z - 0.2); p.face(0); p.pose = 'sit'; H.nest.visible = false; },
    down(ev) { app.ray(ev); eggs.forEach((e, i) => { if (app.raycaster.intersectObject(e.g, true).length) heat(i); }); },
    update(dt) {
      st.left -= dt; let ok = 0; eggs.forEach((e, i) => { const add = Math.min(e.heat, dt * 34); e.heat -= add; e.v = clamp(e.v + add - e.d * (e.v > HI ? 1.8 : 1) * dt, 0, 100); if (Math.random() < dt * 0.12) e.d = COOL(); const good = e.v > LO && e.v < HI; if (good) ok++; e.l.intensity = e.v / 14; e.l.color.set(e.v > HI ? '#ff3a1a' : '#ff9a4a'); e.m.material.emissiveIntensity = 0.2 + e.v / 120; e.m.rotation.z = Math.sin(app.time * 16 + i) * (e.v < 25 ? 0.06 : e.v > 85 ? 0.09 : 0.01); const b = btn[i]; b.querySelector('i').style.bottom = e.v + '%'; b.dataset.s = good ? (e.v < LO + 12 ? 'soon' : 'ok') : e.v >= HI ? 'hot' : 'cold'; });
      st.good += ok * dt; st.total += NN * dt; const pc = Math.round(st.good / Math.max(0.1, st.total) * 100); p.joy = ok === NN ? 0.3 : 0; p.sad = ok < 2 ? 1 : 0; h.set(`${pc}% cosy`, Math.round(pc * 0.42), st.left / st.time); if (st.left <= 0 && !st.over) { st.over = true; app.later(0.5, () => app.endAct(true)); }
    },
    end(natural) { app.padKey = null; eggs.forEach(e => { pl.scene.remove(e.g); e.l.dispose(); }); H.nest.visible = true; p.pose = 'stand'; p.sad = 0; p.root.position.copy(pos); p.face(0); h.close(); const part = 1 - Math.max(0, st.left) / st.time, q = st.good / Math.max(1, st.total); if (part < 0.35) return; const coins = Math.round((10 + q * 62) * part), r = jobPay('school', Math.round(q * 22 * part), coins); sfx('goal'); app.results({ job: 'school', title: 'Egg keeper', line: `The eggs were cosy ${Math.round(q * 100)}% of the time`, ...r, again: () => startJob('school') }); },
  });
}
