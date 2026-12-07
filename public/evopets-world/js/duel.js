// A battle in the Arena ring: the pets face each other, both pick a move at the same time, and the moves meet in the middle.
// Nobody is ever hurt for real: the loser sees stars, sits down and is fine a moment later.
import T from './three.js';
import { app } from './app.js';
import { pet, fighter, battlePay } from './state.js';
import { WEAPONS, SHIELDS, MOVES, POWERS, HP, STARS, ROUNDS, clash, over, think } from './battle.js';
import { Pet, cleanPet, soften } from './pet.js';
import { armModel } from './weapons.js';
import { ball, glow, clamp, dispose } from './build.js';
import { shock } from './powers.js';
import { phone } from './gfx.js';
import { sfx, voice } from './audio.js';

const svg = p => `<svg viewBox="0 0 32 32" aria-hidden="true">${p}</svg>`;
export const MOVE_ICON = [
  svg('<path d="M27 4l-2 8-12 12-5-5L20 7z" fill="currentColor" fill-opacity=".3"/><path d="M6 17l9 9M9 23l-5 5"/>'),
  svg('<path d="M16 3c4 3 8 3 11 3 0 12-4 19-11 23C9 25 5 18 5 6c3 0 7 0 11-3z" fill="currentColor" fill-opacity=".3"/>'),
  svg('<path d="M16 16c0-3 5-3 5 1s-8 6-10 0 4-12 11-9 7 14-1 18S4 25 4 16"/>'),
  svg('<path d="M16 3l3.800 8.200 9 1.100-6.600 6.200 1.700 8.900L16 23l-7.900 4.400 1.700-8.900L3.200 12.300l9-1.100z" fill="currentColor" fill-opacity=".35"/>'),
];
const COL = ['#e8624a', '#5a9ae0', '#b07ae0', '#f0b83a'], V = new T.Vector3(), V2 = new T.Vector3();
const ease = k => k * k * (3 - 2 * k), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const duel = { on: false };
export const POW_ICON = [''].concat(['M16 3c1 5 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 4 3 5 1-5 0-8 1-13z', 'M16 3v26M5 9l22 14M27 9L5 23M16 8l-3-3M16 8l3-3', 'M16 27S4 20 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 9-12 16-12 16zM16 12v8M12 16h8', 'M18 3L7 18h8l-2 11 12-16h-8z', 'M11 4l2 5 5 1-4 4 1 5-4-3-5 3 2-5-4-4 5-1zM23 15l1.5 4 4 .5-3 3 1 4-3.5-2-3.5 2 1-4-3-3 4-.5z', 'M16 4v24M6 10l20 12M26 10L6 22M10 16h12', 'M9 4h14v24H9zM12 20l8-10M14 24l6-8', 'M16 29V12M16 18C8 18 6 12 6 8c7 0 10 4 10 10zM16 14c0-6 4-9 10-9 0 6-4 9-10 9z', 'M20 4a12 12 0 1 0 8 16A10 10 0 0 1 20 4z', 'M5 5l10 9M11 4l7 7M4 11l7 7M22 14a7 7 0 1 1 0 14 7 7 0 0 1 0-14z'].map(d => svg(`<path d="${d}" fill="currentColor" fill-opacity=".25"/>`)));

// o: { kind: 'ladder' | 'copy' | 'live', name, pet: a pet description, f: { atk, def, lv, tk, w, s }, bot, rung, live: { send(r, m, s), look(r), leave() }, again() }
export async function startDuel(o) {
  if (duel.on) return false; duel.on = true;
  try { app.kit.closeModal(); if (app.act) app.endAct(); if (app.place.key !== 'arena') await app.goTo('arena', 'ring'); } catch { /* handled just below */ }
  if (app.place.key !== 'arena') { duel.on = false; if (o.live) o.live.leave(); return false; }
  fight(o); return true;
}

function fight(o) {
  const pl = app.place, C = pl.ringSpot, p0 = app.pet, back = p0.root.position.clone(), tall = innerWidth < innerHeight * 0.85, gap = tall ? 1.75 : 2.45, lv = o.live;
  const foe = soften(new Pet(cleanPet(o.pet), phone ? 1 : 0)), side = [{ p: p0, f: fighter(), name: pet().name, dir: 1, sp: pet().species }, { p: foe, f: { hp: HP, en: 0, ...o.f }, name: o.name, dir: -1, sp: foe.d.species }];
  const things = new T.Group(); pl.scene.add(foe.root, things);
  for (const q of side) {
    { const s0 = q.p.size / q.p.fit; q.p.fit = q.p.fitTo = clamp(s0, tall ? 0.75 : 0.92, tall ? 1 : 1.3) / s0; } q.x0 = C.x - q.dir * gap; q.p.root.position.set(q.x0, 0, C.z); q.p.face(q.dir * Math.PI / 2); q.p.pose = 'stand'; q.p.speed = 0;
    q.kind = q.f.w && WEAPONS[q.f.w] ? WEAPONS[q.f.w].kind : 'paw'; q.col = q.f.w && WEAPONS[q.f.w] ? WEAPONS[q.f.w].color : '#ffffff';
    if (q.kind !== 'paw') { q.wm = new T.Group(); q.wm.add(armModel(q.f.w)); things.add(q.wm); } if (q.f.s && SHIELDS[q.f.s]) { q.sm = new T.Group(); q.sm.add(armModel(q.f.s)); things.add(q.sm); }
    q.dome = ball(1, new T.MeshStandardMaterial({ color: q.f.s && SHIELDS[q.f.s] ? SHIELDS[q.f.s].color : '#9ac8ff', emissive: q.f.s && SHIELDS[q.f.s] ? SHIELDS[q.f.s].color : '#5a9ae0', emissiveIntensity: 0.5, transparent: true, opacity: 0.26, roughness: 0.1, depthWrite: false }), 0, 0, 0); q.dome.castShadow = q.dome.receiveShadow = false; q.dome.visible = false; things.add(q.dome);
    q.ball = ball(1, glow(q.col, 1.6), 0, 0, 0); q.ball.castShadow = false; q.ball.visible = false; things.add(q.ball); q.hp = HP; q.en = q.f.en;
  }
  foe.root.updateMatrixWorld(true);

  // ---- what is on the screen
  const el = document.createElement('div'); el.id = 'duel'; const bars = q => `<div class="df ${q.dir > 0 ? 'me' : 'foe'}"><b>${esc(q.name)}</b><div class="hp"><i></i><em>${HP}</em></div><span class="pips">${'<i></i>'.repeat(STARS)}</span></div>`;
  el.innerHTML = `<div class="dtop">${bars(side[0])}<div class="dr"><small>Round</small><b>1</b></div>${bars(side[1])}</div><div class="dsay" role="status"></div><div class="dbot"><p class="dhint"></p><div class="dpow">${side[0].f.pw.map((n, i) => (n ? `<button data-p="${i + 1}" style="--k:${POWERS[n].color}" aria-pressed="false"><kbd>${i + 5}</kbd>${POW_ICON[n]}<span><b>${POWERS[n].name}</b><small>${POWERS[n].line}</small></span></button>` : '')).join('')}</div><div class="tbar"><i></i><u></u><b></b></div><div class="dmoves">${MOVES.map((m, i) => `<button data-m="${i}" style="--k:${COL[i]}"><kbd>${i + 1}</kbd>${MOVE_ICON[i]}<b>${m.name}</b><small>${m.line}</small></button>`).join('')}</div><button class="dquit" type="button">Give up</button></div>`;
  document.body.append(el); const $ = s => el.querySelector(s), tops = [...el.querySelectorAll('.df')], btns = [...el.querySelectorAll('[data-m]')], mark = $('.tbar b'), bot = $('.dbot'), hint = $('.dhint'), pows = [...el.querySelectorAll('[data-p]')]; let armed = 0;
  // an Arena power is made ready first, and goes off with the next move
  const arm = k => { if (ph !== 'pick' || !side[0].f.pw[k - 1]) return; armed = armed === k ? 0 : k; sfx(armed ? 'charge' : 'tap'); pows.forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === armed)); hint.textContent = armed ? `${POWERS[side[0].f.pw[k - 1]].name} goes with your next move.` : 'Tap a move when the marker is in the gold.'; };
  const say = (t, c = '') => { const d = $('.dsay'); d.textContent = t; d.className = 'dsay on ' + c; d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; };
  const paint = () => { side.forEach((q, i) => { const t = tops[i]; t.querySelector('.hp i').style.width = q.hp / HP * 100 + '%'; t.querySelector('.hp').classList.toggle('low', q.hp <= 30); t.querySelector('em').textContent = q.hp; [...t.querySelectorAll('.pips i')].forEach((x, j) => x.classList.toggle('on', j < q.en)); t.classList.toggle('full', q.en >= STARS); }); btns[3].disabled = side[0].en < STARS; btns[3].classList.toggle('hot', side[0].en >= STARS); pows.forEach(b => { b.hidden = !side[0].f.pw[b.dataset.p - 1]; }); };
  const float = (q, text, cls = '') => { V.copy(q.p.root.position); V.y += q.p.size * 0.95 + 0.25; const s = app.toScreen(V), d = document.createElement('div'); d.className = 'dnum ' + cls; d.textContent = text; d.style.left = s.x + 'px'; d.style.top = s.y + 'px'; el.append(d); setTimeout(() => d.remove(), 1300); };
  const icon = (q, m) => { V.copy(q.p.root.position); V.y += q.p.size + 0.45; const s = app.toScreen(V), d = document.createElement('div'); d.className = 'dpick'; d.style.cssText = `left:${s.x}px;top:${s.y}px;--k:${COL[m]}`; d.innerHTML = MOVE_ICON[m] + `<b>${MOVES[m].name}</b>`; el.append(d); setTimeout(() => d.remove(), 1500); };

  // ---- the battle
  let ph = 'in', t = 0, round = 0, barT = Math.random() * 6, left = 0, show = null, lastMe = null, ended = 0, res = 0, quit = false, gone = '', asking = false; const LIMIT = 11;
  const strength = () => { const x = (Math.sin(barT) + 1) / 2; return Math.round(clamp(100 - Math.abs(x - 0.5) * 200, 0, 100)); };
  function choose() { ph = 'pick'; t = 0; left = LIMIT; bot.classList.add('on'); $('.dr b').textContent = Math.min(ROUNDS, round + 1); hint.textContent = round ? (side[0].en >= STARS ? 'Three stars! You can use Power.' : side[1].en >= STARS ? `${side[1].name} has three stars. Watch out for Power!` : 'Tap a move when the marker is in the gold.') : 'Tap a move when the marker is in the gold.'; paint(); }
  function pickMove(m, s = strength()) {
    if (ph !== 'pick') return; if (m > 3) { arm(m - 3); return; } if (m === 3 && side[0].en < STARS) { sfx('no'); hint.textContent = 'Power needs three stars. You get one every round, and one more when you win a round.'; return; }
    bot.classList.remove('on'); sfx('tap'); float(side[0], s >= 88 ? 'Perfect!' : s >= 65 ? 'Great!' : s >= 35 ? 'Good' : 'Weak…', s >= 88 ? 'gold' : s < 35 ? 'dim' : 'ok');
    const k = armed; armed = 0; pows.forEach(b => b.setAttribute('aria-pressed', false)); if (lv) { ph = 'wait'; t = 0; side[0].pick = [m, s]; online(m, s, k); return; }
    const [bm, bs, bk] = think(side[1].f, side[0].f, o.bot, lastMe), r = clash(side[0].f, side[1].f, m, s, bm, bs, k, bk); lastMe = r[3]; play({ m: [r[3], r[4]], d: [r[0], r[1]], top: r[2], x: [r[5], r[6]] }); round++;
  }
  function play(ev) { ph = 'show'; show = { ...ev, t: 0, hit: false }; say('', ''); side.forEach((q, i) => { icon(q, ev.m[i]); q.threw = false; if (ev.m[i] === 2) q.p.spin = 1; if (ev.m[i] === 3) { q.p.surge = 1.2; q.p.roar = 1.2; sfx('charge'); } if (ev.m[i] === 1) sfx('open'); const n = (ev.x || [])[i]; if (n) { q.p.surge = 1.4; q.p.joy = 1; const d = document.createElement('div'); d.className = 'dpname ' + (q.dir > 0 ? 'me' : 'foe'); d.style.setProperty('--k', POWERS[n].color); d.innerHTML = `${POW_ICON[n]}<b>${POWERS[n].name}</b>`; el.append(d); setTimeout(() => d.remove(), 2100); sfx('charge'); shock(q.p.root.position, POWERS[n].color, 1.8, 0.8); for (let j = 0; j < 22; j++) app.fx.add(j % 3 ? 'glow' : 'spark', V.set(q.p.root.position.x + (Math.random() - 0.5) * 1.2, Math.random() * q.p.size * 1.1, C.z + (Math.random() - 0.5)), { vy: 1.5, size: 0.4, life: 0.9, color: POWERS[n].color }); } }); }
  // what a power looks like when the moves meet
  function powerFx(q, foeQ, n) {
    const c = POWERS[n].color, at = n === 3 || n === 2 || n === 5 || n === 9 || n === 8 ? q : foeQ, r = at.p.root.position; shock(r, c, n === 10 ? 3.4 : 2.2, 0.8); if (n === 4 || n === 10 || n === 1) { app.shake = Math.max(app.shake || 0, n === 10 ? 1.1 : 0.6); sfx(n === 10 ? 'boom' : 'fire'); } else sfx('star'); if (n === 10 || n === 4) app.flashWhite();
    for (let j = 0; j < 30; j++) { const a = j / 30 * 6.283, up = n === 4 || n === 10 || n === 5; app.fx.add(j % 2 ? 'glow' : 'spark', V.set(r.x + Math.cos(a) * (up ? 0.25 : 0.7), up ? 0.3 + j * 0.13 : at.p.size * (0.2 + Math.random() * 0.8), r.z + Math.sin(a) * (up ? 0.2 : 0.7)), { vx: up ? 0 : Math.cos(a) * 1.4, vz: up ? 0 : Math.sin(a) * 1.4, vy: n === 3 || n === 8 ? 1.4 : up ? -0.8 : 0.4, size: 0.45, life: 0.9, color: j % 4 ? c : '#ffffff' }); }
    if (n === 3) float(q, '+20', 'heal'); if (n === 5) float(q, 'Two stars!', 'gold'); if (n === 6) float(foeQ, 'No stars!', 'dim'); if (n === 8) float(q, 'Health back!', 'heal'); if (n === 9) float(q, 'Vanished!', 'ok');
  }
  // a battle with another player: the server keeps both moves secret until it has them both
  async function online(m, s, k) {
    if (asking) return; asking = true; let d = null, bad = 0; const mine = round;
    try { d = await lv.send(mine, m, s, k); } catch { bad++; }
    while (ph === 'wait' && !(d && (d.st !== 1 || d.r > mine)) && bad < 4) { try { d = await lv.look(mine); bad = 0; } catch (e) { bad++; await new Promise(r => setTimeout(r, 900)); if (e.status === 403 || e.status === 404) break; } }
    asking = false; if (ph !== 'wait') return; if (!d || (d.st === 1 && d.r <= mine)) { gone = 'lost'; finish(2); return; } got(d);
  }
  function got(d) {
    const A = d.side ? 1 : 0, L = d.last; if (d.st === 3) { gone = 'lost'; finish(2); return; } round = d.r; const pair = l => (A ? [l[1], l[0]] : l);
    if (d.f && d.f[0] && d.f[1]) { const [x, y] = pair(d.f); Object.assign(side[0].f, x); Object.assign(side[1].f, y); }
    const w = d.st === 2 ? (d.win === 2 ? 2 : A ? -d.win : d.win) : 0; if (L && L.left) { gone = w === 1 ? 'left' : 'late'; finish(w || 2); return; }
    if (w) res = w; if (L && L.m) play({ m: pair(L.m), d: pair(L.d), top: A ? -L.top : L.top, x: L.x ? pair(L.x) : [0, 0] }); else choose();
  }
  function words() {
    const [a, b] = show.m, T = show.top; if (a === b) return [a === 1 ? 'Both blocked! Nothing happened.' : a === 3 ? 'Power against Power!' : a === 2 ? 'Both tried a trick!' : 'Both attacked!', ''];
    return T > 0 ? [b === 1 && a === 2 ? 'Your trick gets round the block and takes a star!' : a === 1 ? 'Blocked! You hit back.' : `Your ${MOVES[a].name.toLowerCase()} beats ${MOVES[b].name.toLowerCase()}!`, 'good'] : [a === 1 && b === 2 ? 'A trick got round your block.' : a === 1 && b === 3 ? 'Your block held back most of it!' : b === 1 ? 'They blocked it and hit back.' : `${MOVES[b].name} beats ${MOVES[a].name.toLowerCase()}.`, 'bad'];
  }
  function impact() {
    show.hit = true; (show.x || []).forEach((n, i) => { if (n) powerFx(side[i], side[1 - i], n); }); const big = show.m.includes(3); app.shake = Math.max(app.shake || 0, big ? 0.9 : 0.35); if (big) { app.flashWhite(); sfx('boom'); }
    side.forEach((q, i) => {
      const d = show.d[i], o2 = side[1 - i], blocked = show.m[i] === 1; q.hp = q.f.hp; q.en = q.f.en; V.copy(q.p.root.position); V.y = q.p.size * 0.55;
      if (d) { q.p.shake = 0.6; q.p.sad = 1; float(q, '-' + d, d >= 25 ? 'big' : ''); app.fx.burst(blocked ? 'spark' : 'glow', V, d >= 25 ? 16 : 9, { color: blocked ? '#bfe0ff' : o2.col, size: 0.4, life: 0.6 }); if (d >= 25) shock(q.p.root.position, o2.col, 1.9, 0.7); sfx(blocked ? 'crack' : 'bump'); } else if (show.m[1 - i] !== 1) float(q, blocked ? 'Blocked!' : show.m[i] === 1 ? '' : 'Dodged!', 'ok');
    });
    if (show.m[0] === 3 || show.m[1] === 3) pl.cheer(true); else pl.cheer(false); say(...words()); paint();
  }
  // where a pet is this moment of the round
  function pose(q, i, dt) {
    const s = show, k = s ? s.t : 9, m = s ? s.m[i] : -1, om = s ? s.m[1 - i] : -1, far = q.kind === 'shoot' || q.kind === 'cast' || q.kind === 'throw', run = s && (m === 2 || ((m === 0 || m === 3) && !far)); let off = 0, y = 0, spd = 0;
    if (run) { const w = k < 0.45 ? 0 : k < 0.9 ? ease((k - 0.45) / 0.45) : k < 1.1 ? 1 : k < 1.75 ? 1 - ease((k - 1.1) / 0.65) : 0, half = om === 2 || ((om === 0 || om === 3) && (side[1 - i].kind === 'swing' || side[1 - i].kind === 'paw')); off = w * (half ? gap - 0.62 : gap * 2 - 1.25); y = k > 0.45 && k < 0.95 ? Math.sin((k - 0.45) / 0.5 * Math.PI) * (m === 2 ? 1.25 : 0.45) : 0; spd = k > 0.45 && k < 1.75 && (k < 0.9 || k > 1.1) ? 6 : 0; }
    else if (s && far && (m === 0 || m === 3)) off = k > 0.6 && k < 1.1 ? -0.22 * Math.sin((k - 0.6) / 0.5 * Math.PI) : 0;
    if (s && s.d[i] && k > 0.92) off -= 0.6 * Math.max(0, 1 - (k - 0.92) / 0.6) * (1 - Math.max(0, 1 - (k - 0.92) / 0.08)); if (s && m === 0 && k < 0.45) off -= 0.16 * Math.sin(k / 0.45 * Math.PI);
    const r = q.p.root.position; r.set(q.x0 + q.dir * off, y, C.z); q.p.speed = spd; if (k > 1.5) q.p.sad = Math.max(0, q.p.sad - dt * 2.5); if (!ended) q.p.face(q.dir * Math.PI / 2);
    // the weapon floats beside the pet; the shield in front
    const z = q.p.size, sw = s && (m === 0 || m === 3) && k > 0.7 && k < 1.2 ? Math.sin((k - 0.7) / 0.5 * Math.PI) : 0, time = app.time || 0, hold = V.set(r.x + q.dir * (0.02 + 0.1 * z + sw * 0.5), y + 0.78 * z + 0.1 + Math.sin(time * 2.4 + i) * 0.04, r.z + 0.3 + 0.16 * z), other = side[1 - i];
    if (q.wm) {
      q.wm.visible = !ended; q.wm.scale.setScalar(clamp(0.45 + z * 0.4, 0.6, 1.15) * (m === 3 && k < 1.2 ? 1.35 : 1)); q.wm.rotation.set(0, q.dir > 0 ? 0 : Math.PI, -0.4 - sw * 1.7); q.wm.position.copy(hold);
      if (q.kind === 'throw' && s && (m === 0 || m === 3) && k > 0.5 && k < 1.5) { const w = k < 0.92 ? ease((k - 0.5) / 0.42) : 1 - ease((k - 0.92) / 0.58); q.wm.position.lerp(V2.set(other.p.root.position.x, other.p.size * 0.55, C.z + 0.1), w); q.wm.rotation.z = k * 26; }
    }
    if (q.sm) { const b = m === 1 && k > 0.25 && k < 1.6; q.sm.visible = !ended; q.sm.position.set(r.x + q.dir * (b ? 0.3 + 0.62 * z : 0.16 + 0.34 * z), y + 0.32 * z + 0.06, r.z + (b ? 0.1 : 0.3 + 0.18 * z)); q.sm.rotation.set(0, q.dir * (b ? 0.95 : 0.35), 0); q.sm.scale.setScalar(clamp(0.22 + z * 0.24, 0.35, 0.6) * (b ? 1.9 : 1)); }
    const dm = m === 1 && k > 0.2 && k < 1.7; q.dome.visible = !!dm; if (dm) { const w = Math.min(1, (k - 0.2) / 0.2) * Math.min(1, (1.7 - k) / 0.25); q.dome.position.set(r.x, z * 0.5, r.z); q.dome.scale.setScalar((0.45 + z * 0.62) * w); q.dome.material.opacity = 0.16 + (k > 0.9 && k < 1.2 ? 0.25 : 0); }
    // things that fly across
    const fly = !!s && (q.kind === 'shoot' || q.kind === 'cast') && (m === 0 || m === 3) && k > 0.55 && k < 0.95; q.ball.visible = !!fly;
    if (fly) { const w = (k - 0.55) / 0.4; q.ball.position.set(r.x + q.dir * 0.6, hold.y + 0.2, C.z + 0.1).lerp(V2.set(other.p.root.position.x - q.dir * (om === 1 ? 0.9 : 0.1), other.p.size * 0.55, C.z + 0.1), w); q.ball.position.y += Math.sin(w * Math.PI) * 0.4; q.ball.scale.setScalar((q.kind === 'cast' ? 0.17 : 0.1) * (m === 3 ? 2.2 : 1)); app.fx.add(q.f.w === 'bubbles' ? 'bubble' : 'glow', q.ball.position, { vy: 0.2, size: q.kind === 'cast' ? 0.5 : 0.25, life: 0.5, color: q.f.w === 'bubbles' ? '#ffffff' : q.col }); if (!q.threw) { q.threw = true; sfx(q.kind === 'cast' ? 'fire' : 'jump'); } }
    if (m === 3 && k < 0.9 && Math.random() < dt * 40) app.fx.add('glow', V2.set(r.x + (Math.random() - 0.5) * z, Math.random() * z, r.z + 0.2), { vy: 1.6, size: 0.35, life: 0.5, color: q.col });
  }
  function finish(w) {
    if (ended) return; ended = 0.001; res = w; ph = 'end'; show = null; bot.classList.remove('on'); $('.dquit').hidden = true; for (const q of side) { q.dome.visible = q.ball.visible = false; }
    const win = w === 1 ? side[0] : w === -1 ? side[1] : null; if (win) { const lose = side[win === side[0] ? 1 : 0]; win.p.joy = 4; win.p.jump(3); win.p.roar = 1.4; voice(win.sp); if (gone !== 'left' || lose !== side[1]) { lose.p.pose = 'lie'; lose.p.sad = 1; } else lose.p.root.visible = false; lose.dizzy = true; pl.cheer(true); }
    say(w === 1 ? (gone === 'left' ? `${o.name} ran away. You win!` : 'You win!') : w === -1 ? 'You lost this one.' : gone === 'lost' ? 'The connection was lost.' : 'It is a draw!', w === 1 ? 'good huge' : 'huge'); sfx(w === 1 ? 'up' : w === -1 ? 'no' : 'ding'); app.act && (app.act.focus = C);
  }
  const act = {
    key: 'duel', locked: true, title: '', hint: '', focus: C,
    cam(pos, look) {
      const asp = innerWidth / innerHeight, need = gap + 1.35, D = clamp(need / Math.tan(camFov() / 2) / asp, 5.2, 16.2), k = ph === 'in' ? clamp(t / 1.6, 0, 1) : 1, a = (1 - ease(k)) * 1.1 + Math.sin((app.time || 0) * 0.3) * 0.04, up = 1.15 + D * 0.16; pos.set(C.x + Math.sin(a) * D, up, C.z + Math.cos(a) * D); look.set(C.x, tall ? 0.2 : 0.72, C.z);
      if (ended && res !== 2) { const q = side[res === 1 ? 0 : 1]; pos.set(q.p.root.position.x + q.dir * 1.6, 1.3, C.z + (tall ? 6 : 4.4)); look.set(q.p.root.position.x + q.dir * 0.5, 0.6 * q.p.size, C.z); }
    },
    start() { paint(); say('Get ready!', 'huge'); sfx('door'); app.padKey = i => pickMove(i); pl.cheer(true); voice(side[1].sp); btns.forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); pickMove(+b.dataset.m); })); btns.forEach(b => b.addEventListener('click', e => { if (!e.detail) pickMove(+b.dataset.m); })); pows.forEach(b => b.addEventListener('click', () => arm(+b.dataset.p))); let sure = 0; $('.dquit').addEventListener('click', e => { if (Date.now() - sure < 4000) { quit = true; if (lv) lv.leave(); gone = 'quit'; finish(-1); } else { sure = Date.now(); e.currentTarget.textContent = 'Tap again to give up'; setTimeout(() => { const b = $('.dquit'); if (b) b.textContent = 'Give up'; }, 4000); } }); },
    update(dt) {
      t += dt; foe.update(dt); barT += dt * (2.3 + Math.min(1.6, round * 0.14));
      if (ph === 'in') { if (t > 1.7 && !act.bell) { act.bell = 1; say('Fight!', 'huge good'); sfx('goal'); } if (t > 2.5) { say(''); choose(); } }
      else if (ph === 'pick') { left -= dt; mark.style.left = (Math.sin(barT) + 1) * 50 + '%'; $('.tbar u').style.width = clamp(left / LIMIT, 0, 1) * 100 + '%'; if (left <= 0) pickMove(0, 0); if (left < 3 && Math.floor(left) !== Math.floor(left + dt)) sfx('tap'); }
      else if (ph === 'wait') { if (t > 1 && !act.told) { act.told = 1; say(`Waiting for ${o.name}…`, 'dim'); } }
      else if (ph === 'show') { show.t += dt; act.told = 0; if (show.t > 0.92 && !show.hit) impact(); if (show.t > 2.3) { show = null; const w = lv ? res : over(side[0].f, side[1].f, round); if (w) finish(w); else choose(); } }
      side.forEach((q, i) => pose(q, i, dt));
      if (ended) { ended += dt; for (const q of side) if (q.dizzy && q.p.root.visible && Math.random() < dt * 12) { const a = ended * 5 + Math.random() * 6.28; app.fx.add('spark', V.set(q.p.root.position.x + Math.cos(a) * 0.4, q.p.size * 0.75 + 0.2, q.p.root.position.z + Math.sin(a) * 0.4), { vy: 0.1, size: 0.22, life: 0.6, color: '#ffe07a' }); } if (res === 1 && Math.random() < dt * 14) app.fx.add('spark', V.set(side[0].p.root.position.x + (Math.random() - 0.5) * 1.4, 2 + Math.random(), C.z + (Math.random() - 0.5)), { vy: -0.6, size: 0.25, life: 1.4, color: COL[Math.floor(Math.random() * 4)] }); if (ended > (quit ? 1.2 : 2.9)) app.endAct(true); }
    },
    end() {
      const done = !!ended; el.remove(); if (lv && !done) lv.leave(); pl.scene.remove(foe.root, things); dispose(foe.root); for (const q of side) q.dome.material.dispose(); p0.pose = 'stand'; p0.sad = 0; p0.roar = 0; p0.root.position.copy(back.distanceTo(C) < 26 ? back : C).setY(0); p0.face(0); app.fitPet(true); duel.on = false; if (app.snapView) app.snapView();
      if (!done || gone === 'lost') { if (gone === 'lost') app.say('The connection was lost, so nobody won.'); return; }
      const r = battlePay(o.kind, res, o.rung, quit); setTimeout(() => app.duelOver && app.duelOver({ ...r, res, quit, gone, o }), 350);
    },
  };
  const camFov = () => app.camera.fov * Math.PI / 180;
  app.setAct(act); if (app.snapView) app.snapView(); duel.test = { act, pickMove, side, get ph() { return ph; }, get round() { return round; }, finish };
}
