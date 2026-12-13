// How an Arena battle works: two pets move around a ring and fight with a weapon, a shield and their powers. No drawing here.
// The game uses this file for battles with the computer, and the server (worker/evopets-ring.js) uses the very same file for
// battles between two players, so there is only one copy of the rules. It must never import anything that draws.
import { WEAPONS, SHIELDS } from './battle.js';

export const RING = 5.4, HP = 100, LEN = 90, COUNT = 3, SLOTS = 4, TOUCH = 1.15; // ring radius, health, seconds, countdown, powers a pet can bring, how close two pets can get
const PI2 = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), num = (v, lo, hi) => (Number.isInteger(v) ? clamp(v, lo, hi) : lo);
const turn = (a, b, m) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + clamp(d, -m, m); };

// reach: how far a hit goes. cd: seconds between hits. wind: how long it takes to swing. k: how much of the damage
export const KIND = {
  paw:   { reach: 1.85, cd: 0.5, wind: 0.13, k: 0.74 },
  swing: { reach: 2.15, cd: 0.6, wind: 0.16, k: 1 },
  shoot: { cd: 0.85, wind: 0.15, speed: 10, r: 0.36, k: 0.78 },
  throw: { cd: 1.2, wind: 0.18, speed: 9, r: 0.5, k: 0.82 },
  cast:  { cd: 1.1, wind: 0.22, speed: 6.6, r: 0.55, k: 1, home: 0.6 },
};
export const kindOf = w => (WEAPONS[w] ? WEAPONS[w].kind : 'paw');

// what a pet brings into the ring, checked: this is all the server believes about a player's pet
export function fighterOf(o) {
  o = o && typeof o === 'object' ? o : {}; const w = typeof o.w === 'string' && Object.hasOwn(WEAPONS, o.w) ? o.w : '', s = typeof o.s === 'string' && Object.hasOwn(SHIELDS, o.s) ? o.s : '', pw = [];
  for (const n of Array.isArray(o.pw) ? o.pw.slice(0, SLOTS) : []) if (Number.isInteger(n) && POW[n] && !pw.includes(n)) pw.push(n);
  return { w, s, atk: w ? WEAPONS[w].pow : 0, def: s ? SHIELDS[s].pow : 0, lv: num(o.lv, 1, 7), tk: num(o.tk, 0, 8), pw };
}
const fresh = (d, x) => ({ d, x, z: 0, yaw: x < 0 ? Math.PI / 2 : -Math.PI / 2, kx: 0, kz: 0, sp: 0, hp: HP, gd: 100, gdT: 0, cd: 0, wind: 0, combo: 0, comboT: 0, stun: 0, sk: 0, calm: 0, root: 0, blk: 0, ice: 0, mirror: 0, shadow: 0, turbo: 0, giant: 0, weak: 0, burn: 0, burnT: 0, bub: 0, bubT: 0, cast: 0, castN: 0, out: 0, pc: d.pw.map(() => 0), was: 0 });
export function newBrawl(a, b, o = {}) { return { t: -(o.count ?? COUNT), len: o.len || LEN, win: 0, n: 0, f: [fresh(fighterOf(a), -3), fresh(fighterOf(b), 3)], shots: [], zones: [], ev: [], rnd: o.rnd || Math.random, quick: o.quick || 1, safe: o.safe || 0, home: o.home ?? 1 }; } // f.mul: an easy opponent hits softer
export const strength = d => 5 + d.atk * 0.3 + d.lv * 0.25;

// ---- hits ---------------------------------------------------------------------------------------
// o: { from, kb: push, stun, sk: kind of stun (1 dizzy, 2 frozen, 3 asleep), x, z: where it came from, n: power number, free: a shield does not help }
function hurt(g, to, dmg, o) {
  const f = g.f[to], a = g.f[o.from], ev = g.ev; if (g.win || f.hp <= 0) return 0;
  if (f.shadow > 0) { ev.push(['dodge', to]); return 0; }
  dmg *= 0.74 * (a.mul || 1); if (a.weak > 0) dmg *= 0.55; if (a.giant > 0) dmg *= 1.4; if (f.ice > 0) dmg *= 0.3; dmg *= 1 - f.d.def * 0.02; let how = 0, stun = o.stun || 0, kb = o.kb || 0;
  if (f.blk && !o.free) { f.gd -= dmg * (f.d.s ? 2.7 - f.d.def * 0.17 : 3.4); f.gdT = 0.9; dmg *= f.d.s ? 0.12 : 0.5; kb *= 0.35; stun = 0; how = 1; if (f.gd <= 0) { f.gd = 0; f.blk = 0; daze(g, to, 1.1, 1, true); ev.push(['break', to]); how = 2; } }
  if (f.mirror > 0 && !o.back) { const b = dmg * 0.5; dmg *= 0.5; ev.push(['mirror', to]); hurt(g, o.from, b, { from: to, back: 1, kb: 1.5, x: f.x, z: f.z }); }
  if (f.bub > 0) { const b = Math.min(f.bub, dmg); f.bub -= b; dmg -= b; ev.push(['bub', to, f.bub > 0 ? 0 : 1]); if (f.bub <= 0) f.bubT = 0; if (dmg < 0.5) return 0; }
  dmg = Math.max(1, Math.round(dmg)); f.hp = Math.max(g.safe && to === 0 ? 1 : 0, f.hp - dmg); if (f.sk === 3 && f.stun > 0) { f.stun = Math.min(f.stun, 0.12); } else if (f.sk === 2 && f.stun > 0.5) f.stun = 0.5;
  if (kb && f.giant <= 0) { const dx = f.x - o.x, dz = f.z - o.z, l = Math.hypot(dx, dz) || 1; f.kx += dx / l * kb; f.kz += dz / l * kb; } if (stun) daze(g, to, stun, o.sk || 1);
  ev.push(['hit', to, dmg, how, o.n || 0]); if (f.hp <= 0) { const other = g.f[1 - to]; g.win = other.hp <= 0 ? 2 : to ? 1 : -1; ev.push(['over', g.win]); } return dmg;
}
// nobody can be dazed again right after it wears off
function daze(g, i, s, sk, sure) { const f = g.f[i]; if (f.giant > 0 || f.shadow > 0 || (f.calm > 0 && !sure)) return; f.stun = s; f.sk = sk; f.calm = s + 1.8; f.wind = 0; f.cast = 0; f.blk = 0; g.ev.push(['daze', i, sk, s]); }
const toFoe = (g, i) => { const a = g.f[i], b = g.f[1 - i]; return Math.atan2(b.x - a.x, b.z - a.z); };
const shot = (g, i, k, o) => { const a = g.f[i], y = o.yaw ?? toFoe(g, i); g.shots.push({ id: ++g.n, k, own: i, x: a.x + Math.sin(y) * 0.6, z: a.z + Math.cos(y) * 0.6, vx: Math.sin(y) * o.speed, vz: Math.cos(y) * o.speed, t: 0, r: 0.4, d: 5, hit: 0, ...o }); };
const zone = (g, i, k, x, z, r, at, d, o = {}) => { const l = Math.hypot(x, z); if (l > RING - 0.2) { x *= (RING - 0.2) / l; z *= (RING - 0.2) / l; } g.zones.push({ id: ++g.n, k, own: i, x, z, r, at, t: 0, d, ...o }); };
function blast(g, i, n, r, d, o = {}) { const a = g.f[i], b = g.f[1 - i]; g.ev.push(['boom', n, a.x, a.z, r]); if (far(a, b) < r + 0.4) return hurt(g, 1 - i, d, { from: i, x: a.x, z: a.z, n, ...o }); return 0; }

// ---- the powers: the number is the place in POWERS in battle.js. cd: seconds until it can be used again ----------------
export const POW = {
  1:  { cd: 9, near: 2.3, use(g, i) { if (blast(g, i, 1, 2.4, 13, { kb: 5 })) { const b = g.f[1 - i]; b.burn = 3; b.burnT = 0.9; } } },
  2:  { cd: 15, self: 1, use(g, i) { g.f[i].ice = 3.5; } },
  3:  { cd: 22, self: 1, use(g, i) { const f = g.f[i], d = Math.min(20, HP - f.hp); f.hp += d; f.burn = 0; g.ev.push(['heal', i, Math.round(d)]); } },
  4:  { cd: 9, use(g, i) { const b = g.f[1 - i]; zone(g, i, 4, b.x, b.z, 1.1, 0.5, 13, { stun: 0.45, kb: 1 }); } },
  5:  { cd: 12, use(g, i) { const b = g.f[1 - i]; for (let j = 0; j < 8; j++) { const a = g.rnd() * PI2, q = j ? 0.4 + g.rnd() * 1.9 : 0; zone(g, i, 5, b.x + Math.cos(a) * q, b.z + Math.sin(a) * q, 0.85, 0.55 + j * 0.2, 6, { kb: 1 }); } } },
  6:  { cd: 14, use(g, i) { shot(g, i, 6, { speed: 7.5, r: 0.55, d: 5, stun: 1.6, sk: 2, n: 6 }); } },
  7:  { cd: 14, self: 1, use(g, i) { g.f[i].mirror = 3.5; } },
  8:  { cd: 14, near: 4, use(g, i) { const a = g.f[i], b = g.f[1 - i]; if (far(a, b) < 4.2) { const d = hurt(g, 1 - i, 10, { from: i, x: a.x, z: a.z, n: 8 }); if (d) { b.root = 1.6; a.hp = Math.min(HP, a.hp + d); g.ev.push(['heal', i, d]); } } g.ev.push(['boom', 8, b.x, b.z, 0.9]); } },
  9:  { cd: 14, self: 1, use(g, i) { g.f[i].shadow = 1.8; } },
  10: { cd: 18, use(g, i) { const b = g.f[1 - i]; zone(g, i, 10, b.x, b.z, 1.9, 1.15, 23, { stun: 0.7, kb: 7 }); } },
  11: { cd: 8, near: 4, use(g, i) { for (const s of [...g.shots]) if (s.own !== i) { g.shots.splice(g.shots.indexOf(s), 1); if (s.k === -1) g.f[s.own].out = 0; } blast(g, i, 11, 4.4, 6, { kb: 11, free: 1 }); } },
  12: { cd: 10, use(g, i) { shot(g, i, 12, { speed: 6.2, r: 1.15, d: 12, kb: 7, n: 12 }); } },
  13: { cd: 13, near: 3, use(g, i) { blast(g, i, 13, 3.4, 11, { stun: 0.8, free: 1 }); } },
  14: { cd: 14, near: 4.5, use(g, i) { const a = g.f[i], b = g.f[1 - i]; g.ev.push(['boom', 14, a.x, a.z, 4.5]); if (far(a, b) < 4.9 && b.shadow <= 0) { b.weak = 5; b.gd = Math.max(0, b.gd - 45); b.gdT = 1.2; b.wind = b.cast = 0; g.ev.push(['weak', 1 - i]); } } },
  15: { cd: 13, self: 1, use(g, i) { g.f[i].turbo = 4; g.f[i].root = 0; } },
  16: { cd: 15, use(g, i) { shot(g, i, 16, { speed: 4.2, r: 0.6, d: 2, stun: 2, sk: 3, home: 2.6, n: 16, life: 3.2 }); } },
  17: { cd: 15, self: 1, use(g, i) { g.f[i].bub = 22; g.f[i].bubT = 9; } },
  18: { cd: 8, use(g, i) { const y = toFoe(g, i); for (let j = -2; j <= 2; j++) shot(g, i, 18, { yaw: y + j * 0.2, speed: 8.6, r: 0.32, d: 5, n: 18 }); } },
  19: { cd: 18, self: 1, use(g, i) { const f = g.f[i]; f.giant = 5; f.stun = f.root = 0; } },
  20: { cd: 12, use(g, i) { const f = g.f[i]; f.cast = 0.65; f.castN = 20; f.yaw = toFoe(g, i); } },
};

// ---- one moment of the battle. ins: for each pet { mx, mz: where to go (-1 to 1), atk, blk: held down, pow: 1 to 4, or 0 } ----------------
export function move(f, o, dt, hold) { // moves one pet. The game also uses it to show your own pet's steps at once in a battle with another player
  const free = f.stun <= 0 && f.hp > 0 && !hold, l = Math.hypot(o.mx || 0, o.mz || 0), m = free && f.root <= 0 && f.cast <= 0 ? Math.min(1, l) : 0;
  const top = (4.1 + f.d.lv * 0.06) * (f.blk ? 0.45 : 1) * (f.wind > 0 ? 0.5 : 1) * (f.turbo > 0 ? 1.6 : 1) * (f.shadow > 0 ? 1.45 : 1) * (f.giant > 0 ? 0.85 : 1);
  f.sp += (m * top - f.sp) * Math.min(1, dt * 14); if (m > 0.05) f.was = Math.atan2(o.mx, o.mz); const vx = Math.sin(f.was) * f.sp, vz = Math.cos(f.was) * f.sp; f.x += (vx + f.kx) * dt; f.z += (vz + f.kz) * dt; const k = Math.exp(-5.5 * dt); f.kx *= k; f.kz *= k;
  const r = Math.hypot(f.x, f.z), R = RING - 0.35; if (r > R) { f.x *= R / r; f.z *= R / r; } return m;
}
export function step(g, dt, ins) {
  if (g.win) return; g.t += dt; const hold = g.t < 0; if (hold) { for (const f of g.f) f.yaw = f.x < 0 ? Math.PI / 2 : -Math.PI / 2; return; }
  g.f.forEach((f, i) => {
    const o = ins[i] || {}, K = KIND[kindOf(f.d.w)], foe = g.f[1 - i];
    for (const k of ['ice', 'mirror', 'shadow', 'turbo', 'giant', 'weak', 'calm', 'root', 'cd', 'comboT', 'gdT']) if (f[k] > 0) f[k] = Math.max(0, f[k] - dt); for (let j = 0; j < f.pc.length; j++) f.pc[j] = Math.max(0, f.pc[j] - dt * g.quick);
    if (f.bubT > 0 && (f.bubT -= dt) <= 0) f.bub = 0; if (f.stun > 0 && (f.stun -= dt) <= 0) { f.stun = 0; f.sk = 0; }
    if (f.burn > 0 && (f.burnT -= dt) <= 0) { f.burn--; f.burnT = 0.9; const was = f.blk; f.blk = 0; hurt(g, i, 2, { from: 1 - i, x: f.x, z: f.z, n: 1, back: 1 }); f.blk = was; } if (g.win) return;
    const can = f.stun <= 0 && f.cast <= 0; f.blk = can && o.blk && f.wind <= 0 && f.gd > 4 ? 1 : 0; if (f.gdT <= 0) f.gd = Math.min(100, f.gd + dt * (f.blk ? 5 : 22));
    const m = move(f, o, dt, false), aim = toFoe(g, i);
    f.yaw = turn(f.yaw, f.wind > 0 || f.blk || f.cd > K.cd * 0.5 || m < 0.1 ? aim : f.was, dt * (f.cast > 0 ? 0.9 : 12));
    // a power
    if (can && o.pow && f.d.pw[o.pow - 1] && f.pc[o.pow - 1] <= 0 && f.wind <= 0) { const n = f.d.pw[o.pow - 1]; f.pc[o.pow - 1] = POW[n].cd * (1 - f.d.tk * 0.025); f.blk = 0; g.ev.push(['pow', i, n]); POW[n].use(g, i); if (g.win) return; }
    if (f.cast > 0 && (f.cast -= dt) <= 0) { f.cast = 0; const sx = Math.sin(f.yaw), sz = Math.cos(f.yaw), dx = foe.x - f.x, dz = foe.z - f.z, al = dx * sx + dz * sz, off = Math.abs(dx * sz - dz * sx); g.ev.push(['beam', i, f.x, f.z, f.yaw]); if (al > 0 && off < 0.85) hurt(g, 1 - i, 18, { from: i, kb: 5, x: f.x, z: f.z, n: 20 }); if (g.win) return; }
    // the weapon
    if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0 && f.stun <= 0) { f.wind = 0; strike(g, i, K); if (g.win) return; } }
    else if (can && !f.blk && o.atk && f.cd <= 0 && !f.out) { f.wind = K.wind; f.cd = K.cd * (f.turbo > 0 ? 0.62 : 1); f.combo = f.comboT > 0 ? f.combo % 3 + 1 : 1; f.comboT = f.cd + 0.55; g.ev.push(['swing', i, f.combo]); }
  });
  if (g.win) return; const [a, b] = g.f, d = far(a, b), min = TOUCH + (a.giant > 0 || b.giant > 0 ? 0.35 : 0); if (d < min && a.shadow <= 0 && b.shadow <= 0) { const dx = (b.x - a.x) / (d || 1) || (d ? 0 : 1), dz = (b.z - a.z) / (d || 1), p = (min - d) / 2; a.x -= dx * p; a.z -= dz * p; b.x += dx * p; b.z += dz * p; for (const f of g.f) { const r = Math.hypot(f.x, f.z); if (r > RING - 0.35) { f.x *= (RING - 0.35) / r; f.z *= (RING - 0.35) / r; } } }
  for (const s of [...g.shots]) fly(g, s, dt);
  for (const z of [...g.zones]) { z.t += dt; if (z.t < z.at) continue; g.zones.splice(g.zones.indexOf(z), 1); g.ev.push(['boom', z.k, z.x, z.z, z.r]); if (far(z, g.f[1 - z.own]) < z.r + 0.3) hurt(g, 1 - z.own, z.d, { from: z.own, stun: z.stun, kb: z.kb, x: z.x + 0.01, z: z.z, n: z.k }); }
  if (!g.win && g.t >= g.len) { g.win = a.hp > b.hp ? 1 : a.hp < b.hp ? -1 : 2; g.ev.push(['over', g.win]); }
}
function strike(g, i, K) {
  const f = g.f[i], foe = g.f[1 - i], kind = kindOf(f.d.w), d = strength(f.d) * K.k * (f.combo === 3 ? 1.3 : 1), kb = f.combo === 3 ? 6.5 : 2.4;
  if (K.reach) { if (far(f, foe) < K.reach * (f.giant > 0 ? 1.35 : 1)) hurt(g, 1 - i, d, { from: i, kb, x: f.x, z: f.z }); else g.ev.push(['miss', i]); return; }
  if (kind === 'throw') f.out = 1; g.ev.push(['shoot', i]); shot(g, i, kind === 'shoot' ? 0 : kind === 'throw' ? -1 : -2, { speed: K.speed, r: K.r, d, kb: kb * 0.7, home: (K.home || 0) * g.home, w: 1 });
}
function fly(g, s, dt) {
  const a = g.f[s.own], b = g.f[1 - s.own]; s.t += dt; const sp = Math.hypot(s.vx, s.vz) || 1, gone = () => { const i = g.shots.indexOf(s); if (i >= 0) g.shots.splice(i, 1); if (s.k === -1) g.f[s.by ?? s.own].out = 0; };
  if (s.k === -1 && (s.t > 0.62 || s.back)) { if (!s.back) { s.back = 1; s.hit = 0; s.d *= 0.6; } const dx = a.x - s.x, dz = a.z - s.z, l = Math.hypot(dx, dz); if (l < 0.6 || s.t > 2.4) { gone(); return; } s.vx = dx / l * 10; s.vz = dz / l * 10; }
  else if (s.home) { const y = turn(Math.atan2(s.vx, s.vz), Math.atan2(b.x - s.x, b.z - s.z), s.home * dt); s.vx = Math.sin(y) * sp; s.vz = Math.cos(y) * sp; }
  s.x += s.vx * dt; s.z += s.vz * dt; if (s.k !== -1 && (Math.hypot(s.x, s.z) > RING + 0.9 || s.t > (s.life || 2.4))) { gone(); return; }
  if (s.hit || far(s, b) > s.r + 0.5 + (b.giant > 0 ? 0.25 : 0)) return; s.hit = 1; if (b.shadow > 0) { g.ev.push(['dodge', 1 - s.own]); return; }
  if (b.mirror > 0 && s.k !== -1 && !s.sent) { s.sent = 1; s.own = 1 - s.own; s.vx = -s.vx; s.vz = -s.vz; s.hit = 0; s.t = 0; g.ev.push(['mirror', s.own]); return; }
  hurt(g, 1 - s.own, s.d, { from: s.own, kb: s.kb, stun: s.stun, sk: s.sk, x: s.x - s.vx * 0.1, z: s.z - s.vz * 0.1, n: s.n }); if (s.k !== -1 && s.k !== 12) gone();
}

// ---- how a computer pet plays. b: { sk: 0 (a beginner) to 1 (a champion), hit: how eager, guard: how often it hides behind its shield, m: {} } ----------------
export function think(g, i, b, dt) {
  const me = g.f[i], foe = g.f[1 - i], K = KIND[kindOf(me.d.w)], m = b.m || (b.m = { t: 0, side: 1, want: 2, rest: 0.6, blk: 0, seen: 0 }), R = g.rnd, sk = b.sk, d = far(me, foe), aim = toFoe(g, i), out = { mx: 0, mz: 0, atk: 0, blk: 0, pow: 0 }; if (g.t < 0 || g.win) return out;
  const near = K.reach ? K.reach - 0.45 : 3.1 + (1 - sk) * 0.6; m.t -= dt; m.rest -= dt; m.blk -= dt;
  if (m.t <= 0) { m.t = 0.35 + R() * (0.9 - sk * 0.4); m.side = R() < 0.5 ? -1 : 1; const shy = R() < 0.16 + b.guard * 0.16 + (me.hp < 30 ? 0.15 * sk : 0); m.want = shy ? near + 1.6 + R() : near + (R() - 0.5) * 0.4; m.round = R() < 0.35 + sk * 0.4;
    // a power, when it makes sense
    const l = me.d.pw.map((n, j) => [n, j]).filter(([, j]) => me.pc[j] <= 0); if (l.length && R() < 0.22 + sk * 0.5) { const [n, j] = l[Math.floor(R() * l.length)], p = POW[n], ok = n === 3 ? me.hp < 72 : n === 19 || n === 15 ? d < 3.4 : n === 2 || n === 7 || n === 9 || n === 17 ? d < 3 || R() < 0.2 : p.near ? d < p.near : true; if (ok) out.pow = j + 1; } }
  // step out of a circle that is about to go off, if it notices
  let run = null; for (const z of g.zones) if (z.own !== i && far(z, me) < z.r + 0.55) { if (z.see == null) z.see = R() < 0.1 + sk * 0.8; if (z.see && z.t > 0.28 - sk * 0.18) run = z; }
  // something is coming: hold the shield up, or not
  if (foe.wind > 0 && !m.seen && d < (KIND[kindOf(foe.d.w)].reach || 0) + 0.7) { m.seen = 1; if (R() < (0.12 + sk * 0.5) * (0.5 + b.guard) && me.gd > 20) m.blk = 0.25 + R() * 0.4; } if (foe.wind <= 0) m.seen = 0;
  for (const s of g.shots) if (s.own !== i && s.see == null && far(s, me) < 2.6) { s.see = R() < 0.1 + sk * 0.55; if (s.see) { if (R() < 0.5 && me.gd > 20) m.blk = 0.5; else { m.side = R() < 0.5 ? -1 : 1; m.slip = 0.4; } } } if (m.slip > 0) m.slip -= dt;
  if (foe.stun > 0 || foe.sk) { m.want = near; m.blk = 0; }
  let y = 0, p = 0; if (run) { y = Math.atan2(me.x - run.x || 0.1, me.z - run.z || 0.1); p = 1; } else if (m.slip > 0) { y = aim + m.side * 1.4; p = 1; } else { const gap = d - m.want; if (Math.abs(gap) > 0.25) { y = gap > 0 ? aim + m.side * 0.35 * (m.round ? 1 : 0) : aim + Math.PI + m.side * 0.6; p = 0.55 + sk * 0.45; } else if (m.round) { y = aim + m.side * 1.5; p = 0.45 + sk * 0.35; } }
  if (p && Math.hypot(me.x, me.z) > RING - 1) { const c = Math.atan2(-me.x, -me.z), q = Math.atan2(Math.sin(c - y), Math.cos(c - y)); if (Math.abs(q) > 1.7) { y += q * 0.6; } } out.mx = Math.sin(y) * p; out.mz = Math.cos(y) * p;
  if (m.blk > 0 && !run) { out.blk = 1; return out; }
  if (m.rest <= 0 && me.cd <= 0 && (K.reach ? d < K.reach - 0.1 : d < 6.5) && (me.weak <= 0 || R() < 0.5)) { out.atk = 1; m.hits = (m.hits || 0) + 1; const chain = 1 + Math.floor(R() * (1 + sk * 2.4)); if (m.hits >= chain) { m.hits = 0; m.rest = (1.55 - sk * 1.15) * (0.5 + R()) * (1.3 - b.hit * 0.5); } }
  return out;
}

// ---- sending a battle over the network: short lists of numbers --------------------------------------------------
const FK = ['x', 'z', 'yaw', 'hp', 'gd', 'cd', 'wind', 'combo', 'stun', 'sk', 'root', 'blk', 'ice', 'mirror', 'shadow', 'turbo', 'giant', 'weak', 'burn', 'bub', 'cast', 'out', 'sp', 'was', 'kx', 'kz'], r2 = v => Math.round(v * 100) / 100;
export const pack = g => ({ t: r2(g.t), w: g.win, f: g.f.map(f => [...FK.map(k => r2(f[k])), ...f.pc.map(r2)]), s: g.shots.map(s => [s.id, s.k, s.own, r2(s.x), r2(s.z), r2(s.vx), r2(s.vz)]), z: g.zones.map(z => [z.id, z.k, z.own, r2(z.x), r2(z.z), z.r, r2(z.at), r2(z.t)]), e: g.ev });
export const unpack = (g, p) => { g.t = p.t; g.win = p.w; g.f.forEach((f, i) => { FK.forEach((k, j) => { f[k] = p.f[i][j]; }); f.pc = p.f[i].slice(FK.length); }); g.shots = p.s.map(([id, k, own, x, z, vx, vz]) => ({ id, k, own, x, z, vx, vz })); g.zones = p.z.map(([id, k, own, x, z, r, at, t]) => ({ id, k, own, x, z, r, at, t })); return g; };
export const cleanInput = o => ({ mx: clamp(Number(o && o.mx) || 0, -1, 1), mz: clamp(Number(o && o.mz) || 0, -1, 1), atk: o && o.atk ? 1 : 0, blk: o && o.blk ? 1 : 0, pow: num(o && o.pow, 0, SLOTS) });
