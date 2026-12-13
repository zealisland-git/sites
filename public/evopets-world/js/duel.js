// A battle in the Arena ring, as you see and play it: run around, hit, hold the shield up and use your powers. The rules are in brawl.js.
// Nobody is ever hurt for real: the loser sees stars, sits down and is fine a moment later.
// The same ring is used for training in the Power Room (o.kind 'train'), see training.js.
import T from './three.js';
import { app } from './app.js';
import { S, pet, fighter, battlePay } from './state.js';
import { WEAPONS, SHIELDS, POWERS } from './battle.js';
import { HP, POW, RING, newBrawl, step, think, move, pack, unpack, kindOf } from './brawl.js';
import { Pet, cleanPet, soften } from './pet.js';
import { armModel } from './weapons.js';
import { ball, cone, cyl, tor, box, grp, rot, glow, mat, clamp, damp, dispose } from './build.js';
import { shock } from './powers.js';
import { phone } from './gfx.js';
import { sfx, voice } from './audio.js';

const svg = p => `<svg viewBox="0 0 32 32" aria-hidden="true">${p}</svg>`;
export const MOVE_ICON = [
  svg('<path d="M27 4l-2 8-12 12-5-5L20 7z" fill="currentColor" fill-opacity=".3"/><path d="M6 17l9 9M9 23l-5 5"/>'),
  svg('<path d="M16 3c4 3 8 3 11 3 0 12-4 19-11 23C9 25 5 18 5 6c3 0 7 0 11-3z" fill="currentColor" fill-opacity=".3"/>'),
  svg('<path d="M16 4v24M4 16h24M16 4l-4 4M16 4l4 4M16 28l-4-4M16 28l4-4M4 16l4-4M4 16l4 4M28 16l-4-4M28 16l-4 4"/>'),
];
export const POW_ICON = [''].concat(['M16 3c1 5 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 4 3 5 1-5 0-8 1-13z', 'M16 3v26M5 9l22 14M27 9L5 23M16 8l-3-3M16 8l3-3', 'M16 27S4 20 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 9-12 16-12 16zM16 12v8M12 16h8', 'M18 3L7 18h8l-2 11 12-16h-8z', 'M11 4l2 5 5 1-4 4 1 5-4-3-5 3 2-5-4-4 5-1zM23 15l1.5 4 4 .5-3 3 1 4-3.5-2-3.5 2 1-4-3-3 4-.5z', 'M16 4v24M6 10l20 12M26 10L6 22M10 16h12', 'M9 4h14v24H9zM12 20l8-10M14 24l6-8', 'M16 29V12M16 18C8 18 6 12 6 8c7 0 10 4 10 10zM16 14c0-6 4-9 10-9 0 6-4 9-10 9z', 'M20 4a12 12 0 1 0 8 16A10 10 0 0 1 20 4z', 'M5 5l10 9M11 4l7 7M4 11l7 7M22 14a7 7 0 1 1 0 14 7 7 0 0 1 0-14z',
  'M3 12h16c6 0 6-8 1-8-3 0-4 2-4 4M3 17h22c5 0 5 8 0 8-3 0-4-2-4-4M3 22h10c4 0 4 6 0 6', 'M2 22c4 0 5-12 13-14 6-1 9 4 8 8-3-2-6 0-5 3 1 4 7 3 12 3v6H2z', 'M3 22h26M16 4v10M12 10l4 4 4-4M8 22l3 6 4-5 3 6 4-7M5 17l3 2M27 17l-3 2', 'M4 12v8h5l7 6V6l-7 6zM20 11c3 3 3 7 0 10M24 7c5 5 5 13 0 18', 'M4 8l8 8-8 8M12 8l8 8-8 8M20 8l8 8-8 8', 'M11 25V7l14-3v18M11 25a4 4 0 1 1-4-4c2 0 4 1 4 4zM25 22a4 4 0 1 1-4-4c2 0 4 1 4 4z', 'M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24zM9 14c1-3 3-4 5-5', 'M5 27C5 12 14 5 28 4c0 14-7 23-20 20M5 27L18 14', 'M16 3v26M16 3l-6 6M16 3l6 6M6 29h20M8 19h16', 'M3 16h26M3 11h14M3 21h14M22 8l7 8-7 8'].map(d => svg(`<path d="${d}" fill="currentColor" fill-opacity=".25"/>`)));

const V = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), Q = new T.Quaternion(), TAU = Math.PI * 2, WHITE = '#ffffff';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), near = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const STUN = ['', 'Dizzy!', 'Frozen!', 'Asleep…'], KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'atk', KeyJ: 'atk', ShiftLeft: 'blk', ShiftRight: 'blk', KeyK: 'blk' };
export const duel = { on: false };

// o: { kind: 'ladder' | 'copy' | 'live' | 'train', name, pet: a pet description, f: what it fights with, bot: { sk, hit, guard }, rung, again() }
//   live: { side, open({ state, gone }), send(input), leave() } for a battle with another player;   train: { n, step, w, say, done(passed) } for a lesson
export async function startDuel(o) {
  if (duel.on) return false; duel.on = true;
  try { app.kit.closeModal(); if (app.act) app.endAct(); if (app.place.key !== 'arena') await app.goTo('arena', 'ring'); } catch { /* handled just below */ }
  if (app.place.key !== 'arena') { duel.on = false; if (o.live) o.live.leave(); return false; }
  fight(o); return true;
}

// ---- things that fly through the ring -------------------------------------------------------------------
const flat = (r0, r1, c, o = 0.5) => { const m = new T.Mesh(new T.RingGeometry(r0, r1, 56), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; return m; };
const ICE = () => mat('#bfe8ff', { transparent: true, opacity: 0.5, roughness: 0.05, emissive: '#5aa8ff', emissiveIntensity: 0.35 });
function shotModel(s, q) {
  const c = s.k > 0 ? POWERS[s.k].color : q.col; let m;
  if (s.k === -1) { m = grp(armModel(q.w)); m.scale.setScalar(1.1); m.userData.spin = 16; m.children[0].rotation.x = Math.PI / 2; }
  else if (s.k === 0 && q.w === 'bow') { m = grp(rot(cyl(0.025, 0.025, 0.7, '#c9a06a', 0, 0, 0, 8), Math.PI / 2), rot(cone(0.07, 0.16, c, 0, 0, 0.4, 10), Math.PI / 2)); m.userData.aim = 1; }
  else if (s.k === 0) m = grp(ball(0.13, glow(c, 0.9), 0, 0, 0));
  else if (s.k === 6) { m = new T.Mesh(new T.IcosahedronGeometry(0.3, 0), ICE()); m = grp(m); m.userData.spin = 5; m.userData.trail = '#bfe8ff'; }
  else if (s.k === 12) { m = grp(...[0, 1, 2].map(i => { const w = new T.Mesh(new T.TorusGeometry(1.15 - i * 0.16, 0.2 - i * 0.03, 10, 24, Math.PI), mat(i ? '#9fd8ff' : '#3f9af0', { transparent: true, opacity: 0.75, roughness: 0.1, emissive: '#2f7ad0', emissiveIntensity: 0.4 })); w.position.z = -i * 0.16; w.scale.y = 0.75; return w; })); m.userData.aim = 1; m.userData.low = 1; m.userData.trail = '#bfe4ff'; }
  else if (s.k === 18) { m = grp(ball(0.16, glow(c, 0.7), 0, 0, 0, 0.55, 0.18, 1.3)); m.userData.aim = 1; m.userData.trail = c; }
  else if (s.k === 16) { m = grp(ball(0.14, glow(c, 1.1), 0, 0, 0), cyl(0.025, 0.025, 0.5, glow(c, 1.1), 0.12, 0.25, 0, 8), box(0.2, 0.07, 0.04, glow(c, 1.1), 0.2, 0.48, 0, 0.01)); m.userData.bob = 1; m.userData.trail = c; }
  else { m = grp(ball(q.w === 'bubbles' ? 0.24 : 0.19, q.w === 'bubbles' ? mat('#cfefff', { transparent: true, opacity: 0.45, roughness: 0.02 }) : glow(c, 1.5), 0, 0, 0)); m.userData.trail = q.w === 'bubbles' ? '' : c; }
  m.traverse(x => { if (x.isMesh) x.castShadow = false; }); return m;
}

function fight(o) {
  const pl = app.place, C = pl.ringSpot, p0 = app.pet, back = p0.root.position.clone(), lv = o.live, tr = o.train, mi = lv ? lv.side : 0;
  const foe = soften(new Pet(cleanPet(o.pet), phone ? 1 : 0)), mine = tr && tr.f ? { ...fighter(), ...tr.f } : o.me || fighter();
  const g = newBrawl(mi ? o.f : mine, mi ? mine : o.f, tr ? { len: tr.time || 60, quick: tr.quick || 1, safe: tr.safe ? 1 : 0, home: tr.home ?? 1, count: 2 } : {});
  const things = new T.Group(); pl.scene.add(foe.root, things);
  // side[0] is you, side[1] the other pet. f: its place in the battle
  const side = [{ p: p0, f: g.f[mi], i: mi, name: pet().name, sp: pet().species, me: 1 }, { p: foe, f: g.f[1 - mi], i: 1 - mi, name: o.name, sp: foe.d.species }], of = i => side[i === mi ? 0 : 1], [me, you] = side;
  const bub = c => { const b = ball(1, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.5, transparent: true, opacity: 0.26, roughness: 0.1, depthWrite: false }), 0, 0, 0); b.castShadow = b.receiveShadow = false; b.visible = false; things.add(b); return b; };
  for (const q of side) {
    const s0 = q.p.size / q.p.fit; q.k0 = clamp(s0, 0.92, 1.25) / s0; q.p.fit = q.p.fitTo = q.k0; q.p.pose = 'stand'; q.p.speed = 0; q.yaw = q.f.yaw; q.hp = HP; q.x = q.f.x; q.z = q.f.z; q.sw = 9; q.side = 1;
    q.w = q.f.d.w; q.kind = kindOf(q.w); q.col = q.w ? WEAPONS[q.w].color : q.kind === 'paw' ? '#ffe0b0' : WHITE; if (tr && !q.me) q.col = tr.w.color;
    if (q.w) { q.wm = new T.Group(); q.wm.add(armModel(q.w)); things.add(q.wm); } if (q.f.d.s) { q.sm = new T.Group(); q.sm.add(armModel(q.f.d.s)); things.add(q.sm); }
    q.dome = bub(q.f.d.s ? SHIELDS[q.f.d.s].color : '#9ac8ff'); q.aura = bub(WHITE); q.mark = flat(0.62, 0.74, q.me ? '#ffd24a' : '#ff6a5a', 0.75); q.mark.position.y = 0.045; things.add(q.mark);
    q.ice = new T.Mesh(new T.BoxGeometry(1, 1, 1), ICE()); q.ice.visible = false; things.add(q.ice); q.vine = grp(tor(0.55, 0.06, '#4f9a4a', 0, 0.12, 0).rotateX(Math.PI / 2), tor(0.45, 0.05, '#6fb85a', 0, 0.34, 0).rotateX(Math.PI / 2 + 0.2)); q.vine.visible = false; things.add(q.vine);
  }
  foe.root.updateMatrixWorld(true);
  const soft = p0.aura && { a: p0.aura, k: p0.aura.k, so: p0.aura.so, l: p0.lightK }; if (soft) { p0.aura.k *= 0.3; p0.aura.so *= 0.35; p0.lightK *= 0.4; } if (foe.aura) { foe.aura.k *= 0.7; foe.aura.so *= 0.6; foe.lightK *= 0.5; } // less glow, so that you can see what is going on

  // ---- what is on the screen
  const el = document.createElement('div'); el.id = 'duel'; el.className = 'live'; const A = tr ? tr.keys : ['atk', 'blk', 'pow'], bars = q => `<div class="df ${q.me ? 'me' : 'foe'}"><b>${esc(q.name)}</b><div class="hp"><i></i><em>${HP}</em></div><div class="gd"><i></i></div></div>`;
  const pbtn = (n, j) => `<button class="db dp" data-p="${j + 1}" style="--k:${POWERS[n].color}" aria-label="${POWERS[n].name}"><kbd>${j + 1}</kbd>${POW_ICON[n]}<b>${POWERS[n].name}</b><u></u></button>`;
  el.innerHTML = `<div class="dtop">${bars(me)}<div class="dr"><small>Time</small><b>${Math.ceil(g.len)}</b></div>${bars(you)}</div><div class="dgoal"${tr ? '' : ' hidden'}></div><div class="dsay" role="status"></div>
    <div class="djoy"><i></i><u></u></div><div class="dpad">${A.includes('pow') ? `<div class="dpows">${me.f.d.pw.map(pbtn).join('')}</div>` : ''}<div class="dmain">${A.includes('blk') ? `<button class="db ds" data-k="blk" aria-label="Shield"><kbd>Shift</kbd>${MOVE_ICON[1]}<b>Shield</b></button>` : ''}${A.includes('atk') ? `<button class="db da" data-k="atk" aria-label="Attack"><kbd>Space</kbd>${MOVE_ICON[0]}<b>Attack</b></button>` : ''}</div></div>
    <p class="dkeys">${tr && !A.length ? 'Run with the arrow keys or W A S D' : `Run: arrow keys or W A S D${A.includes('atk') ? ' · Attack: Space or click' : ''}${A.includes('blk') ? ' · Shield: hold Shift' : ''}${A.includes('pow') && me.f.d.pw.length ? ` · Powers: 1${me.f.d.pw.length > 1 ? ` to ${me.f.d.pw.length}` : ''}` : ''}`}</p><button class="dquit" type="button">${tr ? 'Stop' : 'Give up'}</button>`;
  document.body.append(el); const $ = s => el.querySelector(s), tops = [...el.querySelectorAll('.df')], pows = [...el.querySelectorAll('[data-p]')], goal = $('.dgoal');
  const say = (t, c = '') => { const d = $('.dsay'); d.textContent = t; d.className = 'dsay on ' + c; d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; clearTimeout(say.t); if (t && !/huge/.test(c)) say.t = setTimeout(() => { d.className = 'dsay'; }, 1500); };
  const float = (q, text, cls = '') => { V.copy(q.p.root.position); V.y += q.p.size * 0.95 + 0.3; const s = app.toScreen(V), d = document.createElement('div'); d.className = 'dnum ' + cls; d.textContent = text; d.style.left = s.x + (Math.random() - 0.5) * 30 + 'px'; d.style.top = s.y + 'px'; el.append(d); setTimeout(() => d.remove(), 1200); };

  // ---- your keys, mouse and fingers
  const held = { atk: new Set(), blk: new Set() }, dirs = new Set(); let joy = null, want = 0, wantT = 0, lastIn = '';
  const hold = (k, who, on) => { if (!held[k]) return; on ? held[k].add(who) : held[k].delete(who); const b = $(`[data-k=${k}]`); if (b) b.classList.toggle('on', held[k].size > 0); };
  const usePow = j => { const n = me.f.d.pw[j - 1]; if (!n || ended || g.t < 0) return; if (me.f.pc[j - 1] > 0.35) { sfx('no'); return; } want = j; wantT = 0.5; };
  const key = e => { const k = KEYS[e.code], on = e.type === 'keydown'; if (e.code === 'Tab' || e.metaKey || e.ctrlKey) return; if (k === 'atk' || k === 'blk') { hold(k, 'key', on); e.preventDefault(); } else if (k) { on ? dirs.add(k) : dirs.delete(k); e.preventDefault(); } else if (on && !e.repeat && /^Digit[1-4]$/.test(e.code)) usePow(+e.code.slice(5)); };
  const quiet = () => { held.atk.clear(); held.blk.clear(); dirs.clear(); joy = null; stick(); };
  function stick() { const J = $('.djoy'); if (!J) return; const i = J.querySelector('i'), u = J.querySelector('u'); J.classList.toggle('on', !!joy); if (joy) { const r = J.getBoundingClientRect(); i.style.left = u.style.left = joy.x - r.left + 'px'; i.style.top = u.style.top = joy.y - r.top + 'px'; u.style.transform = `translate(calc(-50% + ${joy.dx * 46}px), calc(-50% + ${joy.dy * 46}px))`; } else for (const x of [i, u]) x.removeAttribute('style'); }
  { const J = $('.djoy'), at = e => { const x = e.clientX - joy.x, y = e.clientY - joy.y, l = Math.hypot(x, y), m = Math.min(1, l / 46); joy.dx = l ? x / l * m : 0; joy.dy = l ? y / l * m : 0; stick(); };
    J.addEventListener('pointerdown', e => { e.preventDefault(); if (joy) return; joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { J.setPointerCapture(e.pointerId); } catch { /* fine */ } stick(); }); J.addEventListener('pointermove', e => { if (joy && joy.id === e.pointerId) at(e); }); for (const n of ['pointerup', 'pointercancel']) J.addEventListener(n, e => { if (joy && joy.id === e.pointerId) { joy = null; stick(); } }); }
  for (const b of el.querySelectorAll('[data-k]')) { b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } hold(b.dataset.k, e.pointerId, true); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, e => hold(b.dataset.k, e.pointerId, false)); }
  for (const b of pows) b.addEventListener('pointerdown', e => { e.preventDefault(); usePow(+b.dataset.p); });
  el.addEventListener('contextmenu', e => e.preventDefault()); const noMenu = e => e.preventDefault(), blurred = () => quiet();
  const input = () => { const mx = (joy ? joy.dx : 0) + (dirs.has('r') ? 1 : 0) - (dirs.has('l') ? 1 : 0), mz = (joy ? joy.dy : 0) + (dirs.has('d') ? 1 : 0) - (dirs.has('u') ? 1 : 0), l = Math.max(1, Math.hypot(mx, mz)); return { mx: mx / l, mz: mz / l, atk: A.includes('atk') && (held.atk.size || tapA > 0) ? 1 : 0, blk: A.includes('blk') && held.blk.size ? 1 : 0, pow: A.includes('pow') ? want : 0 }; };

  // ---- the battle
  let t = 0, acc = 0, ended = 0, res = 0, quit = false, gone = '', said = 9, snap = null, seen = 0, snapAt = 0, sendT = 0, tapA = 0, lost = 0, tally = { out: 0, hit: 0, block: 0, use: 0 }, passed = null; const shots = new Map(), zones = new Map(), botIn = { m: null }, sparks = [];
  if (o.bot) { Object.assign(botIn, { sk: o.bot.sk, hit: o.bot.hit, guard: o.bot.guard }); g.f[1].mul = o.bot.dm || 1; }
  const at = (x, z, y = 0) => V.set(C.x + x, y, C.z + z).clone(), fx = (kind, pos, n, f) => { for (let j = 0; j < n; j++) app.fx.add(kind, pos, f(j)); };
  const puff = (x, z, c, n, v = 3, y = 0.4, kind = 'glow') => fx(kind, at(x, z, y), phone ? Math.ceil(n / 2) : n, () => { const a = Math.random() * TAU, s = v * (0.4 + Math.random() * 0.6); return { vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: Math.random() * 1.6, size: 0.3 + Math.random() * 0.25, life: 0.7, color: Math.random() < 0.75 ? c : WHITE }; });
  // what happened in the battle, shown
  function show([e, a, b, c, d]) {
    if (e === 'over') { finish(b === undefined && a === 2 ? 2 : mi ? (a === 2 ? 2 : -a) : a); return; }
    if (e === 'boom') return boom(a, b, c, d);
    const q = of(a), f = q.f;
    if (e === 'swing') { q.sw = 0; q.side = -q.side; q.combo = b; q.p.roar = 0.25; if (q.me || Math.random() < 0.5) sfx('jump'); }
    else if (e === 'shoot') { if (q.kind === 'cast') sfx('fire'); tally.shots = (tally.shots || 0) + 1; }
    else if (e === 'hit') {
      const big = b >= 14; float(q, '-' + b, c ? 'ok' : big ? 'big' : q.me ? 'mine' : ''); if (c) { sfx('crack'); fx('spark', at(f.x + Math.sin(f.yaw) * 0.6, f.z + Math.cos(f.yaw) * 0.6, q.p.size * 0.5), 7, () => ({ vx: (Math.random() - 0.5) * 3, vz: (Math.random() - 0.5) * 3, vy: 1.4, size: 0.26, life: 0.4, color: '#cfe6ff' })); } else { sfx('bump'); q.p.shake = 0.45; q.p.sad = 1; puff(f.x, f.z, d ? POWERS[d].color : of(1 - a).col, big ? 14 : 8, 2.4, q.p.size * 0.55); app.shake = Math.max(app.shake || 0, big ? 0.7 : 0.35); }
      if (tr) { if (q.me) { if (c) tally.block++; else tally.hit++; } else if (d === tr.n) tally.use++; } if (big && !c) pl.cheer(false);
    }
    else if (e === 'break') { float(q, 'Shield down!', 'dim'); sfx('crack'); }
    else if (e === 'dodge') float(q, 'Missed!', 'ok'); else if (e === 'mirror') { float(q, 'Bounce!', 'ok'); sfx('ding'); } else if (e === 'bub') { sfx('bubble'); if (b) puff(f.x, f.z, '#9ae8ff', 12, 2, 0.7, 'bubble'); }
    else if (e === 'daze') { if (b > 1 || c > 0.6) float(q, STUN[b], 'dim'); } else if (e === 'weak') { float(q, 'Scared!', 'dim'); q.p.sad = 1; if (tr && !q.me) tally.use++; }
    else if (e === 'heal') { if (b) float(q, '+' + b, 'heal'); puff(f.x, f.z, '#8aff9a', 12, 0.8, 0.3); sfx('star'); }
    else if (e === 'pow') { const w = POWERS[b]; q.p.surge = 0.5; sfx(b === 14 ? 'boom' : 'charge'); if (b === 14) q.p.roar = 1.2; shock(at(f.x, f.z), w.color, 1.7, 0.7); el.querySelector('.dpname.' + (q.me ? 'me' : 'foe'))?.remove(); const n = document.createElement('div'); n.className = 'dpname ' + (q.me ? 'me' : 'foe'); n.style.setProperty('--k', w.color); n.innerHTML = `${POW_ICON[b]}<b>${w.name}</b>`; el.append(n); setTimeout(() => n.remove(), 1500); if (tr && q.me && POW[b].self && b === tr.n) tally.use++; if (b === 9) puff(f.x, f.z, '#8a5ad0', 22, 2, 0.6, 'smoke'); }
    else if (e === 'beam') { const len = RING * 2.2, m = cyl(0.34, 0.34, len, glow('#ffe08a', 2.2), 0, 0, 0, 18, true); m.castShadow = false; m.position.copy(at(b + Math.sin(d) * (len / 2 + 0.4), c + Math.cos(d) * (len / 2 + 0.4), 0.75)); m.rotation.set(Math.PI / 2, 0, -d, 'XYZ'); m.quaternion.setFromUnitVectors(UP, V.set(Math.sin(d), 0, Math.cos(d))); things.add(m); sparks.push({ m, t: 0.32, t0: 0.32, w: 1 }); app.flashWhite(); sfx('boom'); app.shake = Math.max(app.shake || 0, 0.8); }
  }
  function boom(n, x, z, r) {
    const w = POWERS[n], p = at(x, z); shock(p, w.color, r * (n === 11 || n === 13 || n === 14 ? 1.1 : 1.3), 0.6);
    if (n === 1) { sfx('fire'); puff(x, z, '#ff8a3a', 34, r * 2.4, 0.3); } else if (n === 4) { sfx('zap'); app.flashWhite(); let px = x, pz = z; for (let j = 0; j < 7; j++) { const nx = x + (Math.random() - 0.5) * 0.6, nz = z + (Math.random() - 0.5) * 0.6, m = cyl(0.05, 0.05, 1, glow('#fff3a0', 2.6), 0, 0, 0, 6); V.set(C.x + px, j * 0.8, C.z + pz); V2.set(C.x + nx, (j + 1) * 0.8, C.z + nz); m.position.copy(V).add(V2).multiplyScalar(0.5); m.scale.y = V.distanceTo(V2); m.quaternion.setFromUnitVectors(UP, V2.sub(V).normalize()); m.castShadow = false; things.add(m); sparks.push({ m, t: 0.22, t0: 0.22 }); px = nx; pz = nz; } }
    else if (n === 5) { sfx('ding'); puff(x, z, w.color, 9, 2, 0.2, 'spark'); } else if (n === 10) { sfx('boom'); app.flashWhite(); app.shake = Math.max(app.shake || 0, 1.2); puff(x, z, '#ff9a4a', 46, 5.5, 0.4); pl.cheer(true); } else if (n === 11) { sfx('jump'); for (let j = 0; j < 30; j++) { const a = j / 30 * TAU; app.fx.add('glow', at(x, z, 0.4 + Math.random() * 0.8), { vx: Math.cos(a) * 7, vz: Math.sin(a) * 7, vy: 0.3, size: 0.45, life: 0.6, color: '#d8fff4' }); } }
    else if (n === 13) { sfx('boom'); app.shake = Math.max(app.shake || 0, 1.1); for (let j = 0; j < 12; j++) { const a = Math.random() * TAU, q = Math.random() * r, m = new T.Mesh(new T.DodecahedronGeometry(0.1 + Math.random() * 0.16, 0), mat('#8a7050')); m.position.copy(at(x + Math.cos(a) * q, z + Math.sin(a) * q, 0.1)); things.add(m); sparks.push({ m, t: 0.8, t0: 0.8, vy: 3 + Math.random() * 2 }); } puff(x, z, '#c8a878', 18, r * 1.6, 0.2, 'smoke'); }
    else if (n === 8) { puff(x, z, w.color, 16, 1, 0.3); sfx('star'); } else if (n === 14) { app.shake = Math.max(app.shake || 0, 0.7); for (let j = 1; j < 3; j++) setTimeout(() => { if (duel.on) shock(p, w.color, r * 1.1, 0.6); }, j * 130); }
  }
  // the goal of a lesson: how far along it is
  function lesson() {
    if (!tr || ended) return; const k = tally, s = tr.step, out = k.shots || 0; let words = '', ok = false, bad = false;
    if (s === 'dodge') { words = `Shots: ${Math.min(out, tr.need)} of ${tr.need} · ${k.hit < tr.miss ? `You can still be hit ${tr.miss - k.hit === 1 ? 'once' : `${tr.miss - k.hit} times`}` : 'Don’t get hit again!'}`; bad = k.hit > tr.miss; ok = out >= tr.need && !g.shots.length; } else if (s === 'block') { words = `Blocked: ${Math.min(k.block, tr.need)} of ${tr.need}`; ok = k.block >= tr.need; } else if (s === 'use') { words = POW[tr.n].self ? `Used: ${Math.min(k.use, tr.need)} of ${tr.need}` : `It worked: ${Math.min(k.use, tr.need)} of ${tr.need} times`; ok = k.use >= tr.need; } else { words = `Get Master Hoot down to half: ${Math.max(0, Math.round(you.f.hp))} health left`; ok = you.f.hp <= HP / 2; }
    if (goal.textContent !== words) goal.textContent = words; if (ok) finish(1); else if (bad) finish(-1);
  }
  function finish(w) {
    if (ended) return; ended = 0.001; res = w; passed = w === 1; quiet(); el.classList.add('over'); $('.dquit').hidden = true; g.shots = []; g.zones = [];
    if (tr) { say(quit ? '' : passed ? 'Well done!' : g.t >= g.len ? 'Time is up!' : 'Not this time.', passed ? 'good huge' : 'huge'); sfx(passed ? 'up' : 'no'); me.p.joy = passed ? 3 : 0; if (passed) { me.p.jump(2.5); voice(me.sp); you.p.joy = 2; } return; }
    const win = w === 1 ? me : w === -1 ? you : null; if (win) { const lose = win === me ? you : me; win.p.joy = 4; win.p.jump(3); win.p.roar = 1.4; voice(win.sp); if (gone !== 'left' || lose !== you) { lose.p.pose = 'lie'; lose.p.sad = 1; } else lose.p.root.visible = false; lose.dizzy = true; pl.cheer(true); app.shake = 0.9; }
    say(w === 1 ? (gone === 'left' ? `${o.name} ran away. You win!` : 'You win!') : w === -1 ? 'You lost this one.' : gone === 'lost' ? 'The connection was lost.' : 'It is a draw!', w === 1 ? 'good huge' : 'huge'); sfx(w === 1 ? 'up' : w === -1 ? 'no' : 'ding');
  }
  // where everything is, and what it looks like
  function pose(q, dt) {
    const f = q.f, ks = 1 - Math.exp(-(lv && !q.me ? 16 : 26) * dt), ox = q.x, oz = q.z; if (Math.hypot(f.x - q.x, f.z - q.z) > 2.2) { q.x = f.x; q.z = f.z; } q.x += (f.x - q.x) * ks; q.z += (f.z - q.z) * ks; q.yaw = near(q.yaw, f.yaw, 1 - Math.exp(-14 * dt));
    const sp = dt > 0 ? Math.hypot(q.x - ox, q.z - oz) / dt : 0, out = ended && q.dizzy, r = q.p.root.position, big = f.giant > 0 ? 1.45 : 1, fr = q.k0 * big; q.p.fit = q.p.fitTo = damp(q.p.fit, fr, 9, dt); const z = q.p.size; r.set(C.x + q.x, 0, C.z + q.z); if (!out) q.p.face(q.yaw); q.p.speed = ended || f.stun > 0 ? 0 : damp(q.p.speed, Math.min(9, sp * 1.15), 14, dt); if (q.p.sad > 0 && !out) q.p.sad = Math.max(0, q.p.sad - dt * 2.2); q.p.drowsy = f.sk === 3 && f.stun > 0 ? 1 : 0;
    const time = app.time || 0, fx0 = Math.sin(q.yaw), fz0 = Math.cos(q.yaw), rx = -fz0, rz = fx0, hid = f.shadow > 0; q.p.root.visible = !(ended && gone === 'left' && !q.me) && !(hid && (!q.me || Math.sin(time * 26) > 0)); q.sw += dt; q.mark.position.set(r.x, 0.045, r.z); q.mark.scale.setScalar(0.75 + z * 0.35); q.mark.visible = !ended;
    const seen = !ended && !hid, k = clamp(0.5 + z * 0.42, 0.65, 1.2);
    if (q.wm) {
      q.wm.visible = seen && !f.out; const w = q.sw / 0.34, sw = w < 1; let a = -1.15, rr = 0.42 + z * 0.36, y = 0.2 + z * 0.62 + Math.sin(time * 2.6 + q.i) * 0.03, tilt = 1.5, s = k;
      if (sw && q.kind === 'swing') { const e = w < 0.35 ? -w * 0.6 : (w - 0.35) / 0.65, u = w < 0.35 ? w / 0.35 * 0.25 : 0; a = q.combo === 3 ? 0 : q.side * (-1.7 - u + Math.max(0, e) * 3.4); rr += 0.24; tilt = q.combo === 3 ? 2.6 - Math.max(0, e) * 3 : 0.25; s = k * (q.combo === 3 ? 1.5 : 1.25); } else if (sw) { const e = Math.sin(w * Math.PI); a = -1.15 + e * 1.1; rr += e * 0.35; tilt = 1.5 - e * 1.1; s = k * 1.12; }
      V.set(Math.sin(q.yaw + a) * rr, 0, Math.cos(q.yaw + a) * rr); q.wm.position.set(r.x + V.x, y, r.z + V.z); V2.copy(V).normalize().multiplyScalar(1).setY(tilt).normalize(); q.wm.quaternion.slerp(Q.setFromUnitVectors(UP, V2).multiply(new T.Quaternion().setFromAxisAngle(UP, q.yaw + a)), 1 - Math.exp(-(sw ? 40 : 14) * dt)); q.wm.scale.setScalar(s);
      if (sw && q.kind === 'swing' && w > 0.3 && w < 0.95 && seen) app.fx.add('glow', V.copy(V2).multiplyScalar(0.55 * s).add(q.wm.position), { size: 0.34, life: 0.22, color: q.col });
    } else if (q.sw < 0.22 && seen) app.fx.add('glow', V.set(r.x + fx0 * (0.5 + z * 0.5) + rx * q.side * 0.25, z * 0.45, r.z + fz0 * (0.5 + z * 0.5) + rz * q.side * 0.25), { size: 0.36, life: 0.2, color: q.col });
    const b = f.blk && !ended; if (q.sm) { q.sm.visible = seen; const d = b ? 0.5 + z * 0.48 : 0.3 + z * 0.2, s = b ? 0 : 0.34 + z * 0.22; V.set(r.x + fx0 * d - rx * -s, b ? z * 0.5 : 0.24 + z * 0.3, r.z + fz0 * d - rz * -s); q.sm.position.lerp(V, 1 - Math.exp(-24 * dt)); q.sm.rotation.set(0, q.yaw + (b ? 0 : 0.7), 0); q.sm.scale.setScalar(damp(q.sm.scale.x, clamp(0.3 + z * 0.28, 0.42, 0.75) * (b ? 1.75 : 1), 18, dt)); }
    q.dome.visible = !!b; if (b) { q.dome.position.set(r.x, z * 0.5, r.z); q.dome.scale.setScalar(0.45 + z * 0.62); q.dome.material.opacity = 0.08 + f.gd / 100 * 0.18; }
    const au = f.bub > 0 ? '#9ae8ff' : f.mirror > 0 ? '#eef4ff' : f.ice > 0 ? '#6ac4ff' : f.giant > 0 ? '#ff8ac0' : ''; q.aura.visible = !!au && !ended; if (au) { q.aura.material.color.set(au); q.aura.material.emissive.set(au); q.aura.position.set(r.x, z * 0.5, r.z); q.aura.scale.setScalar((0.55 + z * 0.66) * (1 + Math.sin(time * 5) * 0.02)); q.aura.material.opacity = f.mirror > 0 ? 0.3 + Math.sin(time * 11) * 0.1 : 0.2; }
    q.ice.visible = f.sk === 2 && f.stun > 0 && !ended; if (q.ice.visible) { q.ice.position.set(r.x, z * 0.55, r.z); q.ice.rotation.y = q.yaw; q.ice.scale.set(0.7 + z * 0.5, z * 1.25, 1 + z * 0.8); } q.vine.visible = f.root > 0 && !ended; q.vine.position.set(r.x, 0, r.z); q.vine.rotation.y = time;
    if (ended) return; const n = dt * 60, dot = (c, o2 = {}) => app.fx.add(o2.kind || 'glow', V.set(r.x + (Math.random() - 0.5) * z, Math.random() * z, r.z + (Math.random() - 0.5) * z), { vy: 1, size: 0.3, life: 0.5, color: c, ...o2 });
    if (f.burn > 0 && Math.random() < 0.4 * n) dot('#ff7a2a'); if (f.turbo > 0 && Math.random() < 0.6 * n) dot('#ffe86a', { vy: 0.1, size: 0.4, life: 0.35 }); if (hid && Math.random() < 0.7 * n) dot('#8a5ad0', { kind: 'smoke', size: 0.5, vy: 0.3 }); if (f.weak > 0 && Math.random() < 0.12 * n) dot('#9ab0d0', { vy: -0.6 }); if (f.giant > 0 && Math.random() < 0.25 * n) dot('#ff9ad0');
    if (f.stun > 0 && f.sk !== 2 && Math.random() < 0.35 * n) { const a = time * 6 + Math.random() * 6; app.fx.add('spark', V.set(r.x + Math.cos(a) * 0.4, z + 0.25, r.z + Math.sin(a) * 0.4), { vy: 0.1, size: 0.24, life: 0.5, color: f.sk === 3 ? '#d0a0ff' : '#ffe07a' }); }
    if (f.cast > 0) { const a = Math.random() * TAU, d = 1.2; app.fx.add('glow', V.set(r.x + fx0 * 0.6 + Math.cos(a) * d, 0.7 + Math.sin(a) * d, r.z + fz0 * 0.6), { vx: -Math.cos(a) * 3, vy: -Math.sin(a) * 3, size: 0.3, life: 0.35, color: '#ffd24a' }); if (!q.line) { q.line = flat(0, 1, '#ffd24a', 0.35); q.line.geometry.dispose(); q.line.geometry = new T.PlaneGeometry(0.9, RING * 2).translate(0, RING, 0); things.add(q.line); } q.line.visible = true; q.line.position.set(r.x, 0.05, r.z); q.line.rotation.set(-Math.PI / 2, 0, f.yaw + Math.PI, 'YXZ'); q.line.rotation.set(-Math.PI / 2, f.yaw + Math.PI, 0, 'YXZ'); } else if (q.line) q.line.visible = false;
  }
  function flying(dt) {
    const s1 = new Set(), z1 = new Set();
    for (const s of g.shots) { s1.add(s.id); let m = shots.get(s.id); if (!m) { m = shotModel(s, of(s.own)); things.add(m); shots.set(s.id, m); m.position.copy(at(s.x, s.z)); } const u = m.userData, y = u.low ? 0.02 : 0.62; V.set(C.x + s.x, y + (u.bob ? Math.sin((app.time || 0) * 6) * 0.14 : 0), C.z + s.z); m.position.lerp(V, lv ? 1 - Math.exp(-30 * dt) : 1); if (u.aim) m.rotation.y = Math.atan2(s.vx, s.vz); if (u.spin) m.rotation.y += dt * u.spin; if (u.trail && Math.random() < dt * 34) app.fx.add('glow', m.position, { vy: 0.1, size: 0.34, life: 0.4, color: u.trail }); }
    for (const [id, m] of shots) if (!s1.has(id)) { things.remove(m); dispose(m); shots.delete(id); }
    for (const z of g.zones) { z1.add(z.id); let m = zones.get(z.id); const c = POWERS[z.k].color, k = clamp(z.t / z.at, 0, 1); if (!m) { m = new T.Group(); m.add(flat(z.r - 0.07, z.r, z.own === mi ? c : '#ff5a4a', 0.95), flat(0, 1, z.own === mi ? c : '#ff5a4a', 0.32)); m.position.copy(at(z.x, z.z, 0.055)); if (z.k === 10) { const b = grp(ball(0.62, glow('#ff9a4a', 1.6), 0, 0, 0), ball(0.45, mat('#5a3a2a'), 0, -0.2, 0)); b.userData.fall = 11; m.add(b); } else if (z.k === 5) { const b = grp(new T.Mesh(new T.OctahedronGeometry(0.2, 0), glow('#fff0b0', 1.8))); b.userData.fall = 6; m.add(b); } things.add(m); zones.set(z.id, m); } m.children[1].scale.setScalar(Math.max(0.01, z.r * k)); const b = m.children[2]; if (b) { b.position.y = (1 - k) * b.userData.fall; b.visible = k > 0.15; b.rotation.y += dt * 5; if (z.k === 10 && b.visible) app.fx.add('glow', V.copy(m.position).setY(b.position.y + 0.5), { vy: 1.5, size: 0.9, life: 0.5, color: Math.random() < 0.5 ? '#ff7a2a' : '#ffd24a' }); } }
    for (const [id, m] of zones) if (!z1.has(id)) { things.remove(m); dispose(m); zones.delete(id); }
    for (const s of [...sparks]) { s.t -= dt; if (s.vy != null) { s.vy -= dt * 11; s.m.position.y += s.vy * dt; s.m.rotation.x += dt * 5; } else { const k = Math.max(0.01, s.t / s.t0); if (s.w) { s.m.scale.x = s.m.scale.z = k; } else s.m.visible = Math.random() > 0.25; } if (s.t <= 0) { things.remove(s.m); dispose(s.m); sparks.splice(sparks.indexOf(s), 1); } }
  }
  const hpEls = tops.map(x => [x.querySelector('.hp'), x.querySelector('.hp i'), x.querySelector('em'), x.querySelector('.gd i'), x.querySelector('.gd')]);
  function paint() {
    side.forEach((q, i) => { const [h, b, n, d, dw] = hpEls[i], v = Math.max(0, Math.round(q.f.hp)); if (q.shown !== v) { q.shown = v; b.style.width = v / HP * 100 + '%'; n.textContent = v; h.classList.toggle('low', v <= 30); } d.style.width = q.f.gd + '%'; dw.classList.toggle('low', q.f.gd < 25); });
    const s = String(Math.max(0, Math.ceil(Math.min(g.len, g.len - g.t)))), d = $('.dr b'); if (d.textContent !== s) { d.textContent = s; $('.dr').classList.toggle('low', +s <= 10); if (+s <= 5 && +s > 0 && !ended) sfx('tap'); }
    pows.forEach((b, j) => { const n = me.f.d.pw[j], c = me.f.pc[j] || 0, u = b.querySelector('u'), full = POW[n].cd * (1 - me.f.d.tk * 0.025); b.style.setProperty('--c', clamp(c / full, 0, 1)); const w = c > 0.05 ? String(Math.ceil(c / g.quick)) : ''; if (u.textContent !== w) { u.textContent = w; b.classList.toggle('wait', !!w); if (!w && g.t > 0) sfx('ding'); } });
  }
  // a battle with another player: the server plays it, and this shows it. Your own steps are shown at once and then corrected
  function net(dt) {
    if (!seen && !snap) { if (t > 24) { gone = 'lost'; finish(2); } return; } seen = 1; // the other player is still on the way
    const i = input(), f = me.f; move(f, i, dt, g.t < 0 || !!g.win); g.t += dt; for (const q of side) { for (const k of ['ice', 'mirror', 'shadow', 'turbo', 'giant', 'weak', 'root', 'stun']) if (q.f[k] > 0) q.f[k] = Math.max(0, q.f[k] - dt); for (let j = 0; j < q.f.pc.length; j++) q.f.pc[j] = Math.max(0, q.f.pc[j] - dt); }
    for (const s of g.shots) { s.x += s.vx * dt; s.z += s.vz * dt; } for (const z of g.zones) z.t += dt; if (Math.hypot(i.mx, i.mz) > 0.1 && f.stun <= 0 && f.wind <= 0 && !f.blk) f.yaw = near(f.yaw, Math.atan2(i.mx, i.mz), 1 - Math.exp(-12 * dt)); { const q = you.f; q.x += Math.sin(q.was) * q.sp * dt; q.z += Math.cos(q.was) * q.sp * dt; }
    if (snap) { const p = snap, x = f.x, z = f.z, sp = f.sp, was = f.was, yaw = f.yaw, at0 = you.f, ox = at0.x, oz = at0.z; snap = null; snapAt = t; unpack(g, p); const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz), k = d > 1.6 ? 1 : 0.2; f.x = x + dx * k; f.z = z + dz * k; f.yaw = yaw; if (d < 1.6) { f.sp = sp; f.was = was; } if (Math.hypot(at0.x - ox, at0.z - oz) < 1.6) { at0.x = ox + (at0.x - ox) * 0.6; at0.z = oz + (at0.z - oz) * 0.6; } for (const e of p.e) show(e); g.ev = []; }
    const r = v => Math.round(v * 20) / 20, m = [r(i.mx), r(i.mz), i.atk, i.blk, i.pow].join(); sendT -= dt; if ((m !== lastIn && sendT <= 0) || sendT < -0.9) { lastIn = m; sendT = 0.06; lv.send(i); if (i.pow) want = 0; if (tapA > 0 && i.atk) tapA = Math.min(tapA, 0.06); }
    if (!ended && t - snapAt > 8) { gone = 'lost'; finish(2); }
  }
  const act = {
    key: 'duel', game: true, locked: true, title: '', hint: '', focus: C,
    cam(pos, look) {
      const asp = innerWidth / innerHeight, tall = asp < 0.85, hf = camFov() / 2, sep = Math.hypot(me.x - you.x, me.z - you.z), mx = C.x + me.x * 0.55 + you.x * 0.45, mz = C.z + me.z * 0.55 + you.z * 0.45, need = Math.max(Math.abs(me.x - you.x) / 2 + 1.5, 2.6) / Math.tan(hf) / asp, D = clamp(Math.max(need, 7.6 + Math.abs(me.z - you.z) * 0.8), 7.6, tall ? 16 : 13), k = g.t < 0 && !tr ? clamp((g.t + 3) / 2.2, 0, 1) : 1, a = (1 - k * k * (3 - 2 * k)) * 1.2;
      pos.set(mx + Math.sin(a) * D * 0.8, 0.6 + D * (tall ? 0.66 : 0.56), mz + Math.cos(a) * D * 0.82); look.set(mx, 0.45, mz + (tall ? D * 0.13 : 0.35)); if (sep > 30) look.copy(C);
      if (ended && !tr && res !== 2) { const q = res === 1 ? me : you; pos.set(C.x + q.x + 1.2, 1.7, C.z + q.z + (tall ? 6 : 4.4)); look.set(C.x + q.x, 0.6 * q.p.size, C.z + q.z); }
    },
    start() {
      pl.plain = true; sfx('door'); pl.cheer(true); voice(you.sp); addEventListener('keydown', key); addEventListener('keyup', key); addEventListener('blur', blurred); document.querySelector('#c').addEventListener('contextmenu', noMenu); if (tr) { say(tr.say, 'lesson'); clearTimeout(say.t); }
      let sure = 0; $('.dquit').addEventListener('click', e => { if (tr || Date.now() - sure < 4000) { quit = true; if (lv) lv.leave(); gone = 'quit'; finish(-1); } else { sure = Date.now(); e.currentTarget.textContent = 'Tap again to give up'; setTimeout(() => { const b = $('.dquit'); if (b) b.textContent = 'Give up'; }, 4000); } });
      if (lv) lv.open({ state(p) { if (ended) return; if (snap) p.e = [...snap.e, ...p.e]; snap = p; }, gone(why, win) { if (ended) return; gone = why; finish(win ?? 2); } });
    },
    // with a mouse: the left button hits, the right button holds the shield up. A tap on the ring hits too
    down(e) { if (e.button === 2) hold('blk', 'mouse', true); else { hold('atk', 'mouse', true); tapA = 0.2; } }, up() { hold('atk', 'mouse', false); hold('blk', 'mouse', false); }, move() {},
    update(dt) {
      t += dt; foe.update(dt); wantT -= dt; if (wantT <= 0) want = 0; tapA -= dt; dt = Math.min(dt, 0.1);
      if (!ended) {
        const c = g.t < 0 ? Math.ceil(-g.t) : 0; if (lv && !seen && !snap) { if (said !== -1) { said = -1; say(`Waiting for ${o.name}…`); clearTimeout(say.t); } } else if (c !== said) { said = c; if (!tr || !c) say(c ? String(c) : tr ? 'Go!' : 'Fight!', c ? 'huge' : 'huge good'); if (!c) { sfx('goal'); setTimeout(() => { if (!ended) { const d = $('.dsay'); if (d) d.className = 'dsay'; } }, 900); } else sfx('tap'); }
        if (lv) net(dt); else { acc += dt; while (acc >= 1 / 60 && !ended) { acc -= 1 / 60; const i = input(), b = tr ? tr.play(g, 1 / 60) || think(g, 1, botIn, 1 / 60) : think(g, 1, botIn, 1 / 60); step(g, 1 / 60, [i, b]); if (i.pow && g.ev.some(e => e[0] === 'pow' && e[1] === 0)) want = 0; const l = g.ev; g.ev = []; for (const e of l) { if (tr && e[0] === 'over') { finish(tr.step === 'spar' && g.win === 1 ? 1 : -1); break; } show(e); } } lesson(); }
        if (!ended || t) paint();
      }
      for (const q of side) pose(q, dt); flying(dt);
      if (ended) { ended += dt; for (const q of side) if (q.dizzy && q.p.root.visible && Math.random() < dt * 12) { const a = ended * 5 + Math.random() * 6.28; app.fx.add('spark', V.set(q.p.root.position.x + Math.cos(a) * 0.4, q.p.size * 0.75 + 0.2, q.p.root.position.z + Math.sin(a) * 0.4), { vy: 0.1, size: 0.22, life: 0.6, color: '#ffe07a' }); } if (res === 1 && Math.random() < dt * 14) app.fx.add('spark', V.set(me.p.root.position.x + (Math.random() - 0.5) * 1.4, 2 + Math.random(), me.p.root.position.z + (Math.random() - 0.5)), { vy: -0.6, size: 0.25, life: 1.4, color: ['#e8624a', '#5a9ae0', '#b07ae0', '#f0b83a'][Math.floor(Math.random() * 4)] }); if (ended > (quit ? 0.5 : tr ? 1.8 : 2.9)) app.endAct(true); }
    },
    end() {
      pl.plain = false; const done = !!ended; removeEventListener('keydown', key); removeEventListener('keyup', key); removeEventListener('blur', blurred); document.querySelector('#c').removeEventListener('contextmenu', noMenu); clearTimeout(say.t); el.remove(); if (lv) { if (!done) lv.leave(); lv.close?.(); } pl.scene.remove(foe.root, things); dispose(foe.root); for (const q of side) for (const m of [q.dome, q.aura, q.ice]) m.material.dispose();
      if (soft && p0.aura === soft.a) { p0.aura.k = soft.k; p0.aura.so = soft.so; p0.lightK = soft.l; } p0.pose = 'stand'; p0.sad = p0.roar = p0.drowsy = 0; p0.root.visible = true; p0.root.position.copy(back.distanceTo(C) < 26 ? back : C).setY(0); p0.face(0); app.fitPet(true); duel.on = false; if (app.snapView) app.snapView();
      if (tr) { tr.done(done && passed, quit || !done); return; } if (!done || gone === 'lost') { if (gone === 'lost') app.say('The connection was lost, so nobody won.'); return; }
      const r = battlePay(o.kind, res, o.rung, quit); setTimeout(() => app.duelOver && app.duelOver({ ...r, res, quit, gone, o }), 350);
    },
  };
  const camFov = () => app.camera.fov * Math.PI / 180;
  app.setAct(act); if (app.snapView) app.snapView(); duel.test = { act, g, side, hold, usePow, dirs, finish, tally, get ended() { return ended; }, get res() { return res; } };
}
