// Planning for the minigames that need more than fighting: Crumble, Skybridge and Last Lantern.
// Each function runs once a tick for a bot brain (b) and fills in its input.

import { isTile, isPlaced, isLantern, B } from './world.js';
import { SHOP, LANTERN } from './data.js';
import { buy, priceOf, nearStall } from './lantern.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const SIDES4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SIDES8 = [...SIDES4, [1, 1], [1, -1], [-1, 1], [-1, -1]];

// ---------------------------------------------------------------- Crumble
const LEAPS = [];
for (let z = -3; z <= 3; z++) for (let x = -3; x <= 3; x++) { const d = Math.hypot(x, z); if (d >= 1.9 && d <= 3.2) LEAPS.push([x, z, d]); }
const mark = new Int32Array(64 * 64); let stamp = 0;

export function crumble(b, seen, tg) {
  const f = b.f, inp = f.input, m = b.m, w = m.world, s = b.s;
  if (b.throwCd > 0) b.throwCd--;
  const y = Math.floor(f.pos.y - 0.05), tx = Math.floor(f.pos.x), tz = Math.floor(f.pos.z);
  const fresh = (x, z) => { const id = w.get(x, y, z); return isTile(id) && id !== B.TILE_WARN; };
  const life = (x, z) => { const id = w.get(x, y, z); if (!isTile(id)) return 0; if (id !== B.TILE_WARN) return 99; const c = m.crumb.get(x + ',' + y + ',' + z); return c ? c.t : 1; };
  const dx = seen.x - f.pos.x, dz = seen.z - f.pos.z, dist = Math.hypot(dx, dz), level = Math.abs(seen.y - f.pos.y) < 1.4;
  const walk = (x, z, sprint) => b.go(x - f.pos.x, z - f.pos.z, sprint);
  let turn = null; // where it must look to make a jump

  if (!f.onGround) { // in the air: carry on to the tile it is aiming for, or look for floor below
    let t = b.step && Math.floor(f.pos.y) >= b.stepY ? { x: b.step.x + 0.5, z: b.step.z + 0.5 } : null;
    if (!t && f.vel.y < 0 && s > 0.15) { // find the fullest patch under it
      let best = -1;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, px = f.pos.x + Math.sin(a) * 1.6, pz = f.pos.z + Math.cos(a) * 1.6; let n = 0;
        for (const [ox, oz] of [[0, 0], ...SIDES8]) for (let yy = y; yy > y - 9 && yy > 0; yy--) if (isTile(w.get(Math.floor(px) + ox, yy, Math.floor(pz) + oz))) { n++; break; }
        if (n > best) { best = n; t = { x: px, z: pz }; }
      }
    }
    if (t && Math.hypot(t.x - f.pos.x, t.z - f.pos.z) > 0.15) walk(t.x, t.z, true);
  } else {
    const st = b.step, there = st && tx === st.x && tz === st.z, here = life(tx, tz);
    if (!st || there || life(st.x, st.z) === 0 || --b.stepT <= 0) { b.step = pickTile(b, tx, tz, y, fresh, life, seen, dist, level); b.stepT = 24; b.stepY = y + 1; b.centred = false; }
    const go = b.step;
    const offX = tx + 0.5 - f.pos.x, offZ = tz + 0.5 - f.pos.z, off = Math.hypot(offX, offZ);
    // Standing on a tile for as long as it lasts uses up far less floor than running does.
    const pushed = level && dist < 3.4 && tg.atkT > 6;
    const leave = (go.leap ? 4.5 : 6.5) + lerp(4, 0, clamp((s - 0.4) / 0.6, 0, 1)), patient = s > 0.4 && !b.hasty && !pushed && here > leave && here < 99;
    const gap = go.leap || life(go.x, go.z) === 0;
    if (gap) turn = { x: go.x + 0.5, z: go.z + 0.5 };
    if (patient || (here === 99 && s > 0.4 && off > 0.3)) {
      if (off > 0.12) b.go(offX * 4, offZ * 4, false);
    } else if (gap) {
      const a = Math.atan2(-(go.x + 0.5 - f.pos.x), -(go.z + 0.5 - f.pos.z));
      const facing = Math.abs(wrap(a - f.yaw)) < 0.5;
      if (facing || here < 3) { walk(go.x + 0.5, go.z + 0.5, true); if (facing || here < 2) inp.jump = true; }
    } else walk(go.x + 0.5, go.z + 0.5, s < 0.3 || here < 4 || pushed);
  }

  // --- looking, shoving and throwing
  const see = w.canSee(f.pos.x, f.eyeY, f.pos.z, tg.pos.x, tg.pos.y + 1, tg.pos.z);
  if (turn) { f.yaw += clamp(wrap(Math.atan2(-(turn.x - f.pos.x), -(turn.z - f.pos.z)) - f.yaw), -lerp(0.35, 0.9, s), lerp(0.35, 0.9, s)); f.pitch *= 0.7; return; }
  if (see && level && dist < 3.6 && f.has('paddle') && s > 0.12) { // close: shove
    b.select('paddle'); b.aim(seen.x, seen.y + 1.1, seen.z);
    if (f.held() && f.held().id === 'paddle' && f.atkT >= lerp(16, 8, s) + b.slow * 12 && b.onTarget(3.05, tg)) inp.attack = 1;
  } else if (see && dist < 15 && dist > 1.5 && f.has('pebble') && b.throwCd <= 0 && s > 0.1) {
    b.select('pebble');
    const fl = dist / 1.4, ax = seen.x + seen.vx * fl * s, az = seen.z + seen.vz * fl * s, pi = b.solve('pebble', Math.hypot(ax - f.pos.x, az - f.pos.z), seen.y + 0.9 - f.eyeY);
    const err = b.aim(ax, seen.y + 1, az, 1, pi ?? 0);
    if (err < lerp(0.3, 0.08, s) && pi != null && f.useCd === 0 && f.held() && f.held().id === 'pebble') { inp.use = true; b.throwCd = Math.round(lerp(50, 10, s) * (1 + b.slow)); }
  } else if (inp.f || inp.s) { const v = Math.atan2(-f.vel.x, -f.vel.z); if (Math.hypot(f.vel.x, f.vel.z) > 0.03) f.yaw += clamp(wrap(v - f.yaw), -0.4, 0.4); f.pitch *= 0.8; }
}
// Which tile to step to next. Good bots keep the biggest piece of floor for themselves and nibble along its edge.
function pickTile(b, tx, tz, y, fresh, life, seen, dist, level) {
  const s = b.s, f = b.f, fx = seen.x, fz = seen.z;
  const opts = [];
  for (const [ox, oz] of SIDES8) {
    const x = tx + ox, z = tz + oz;
    if (!fresh(x, z)) continue;
    if (ox && oz && !life(tx + ox, tz) && !life(tx, tz + oz)) continue;
    opts.push({ x, z, leap: false });
  }
  if (!opts.length || s > 0.35) for (const [ox, oz, d] of LEAPS) { const x = tx + ox, z = tz + oz; if (fresh(x, z) && (d > 2.4 ? s > 0.25 : true)) opts.push({ x, z, leap: true, d }); }
  if (!opts.length) { // nothing fresh: anything that still holds
    for (const [ox, oz] of SIDES8) if (life(tx + ox, tz + oz) > 3) return { x: tx + ox, z: tz + oz, leap: false };
    for (const [ox, oz] of LEAPS) if (life(tx + ox, tz + oz) > 12) return { x: tx + ox, z: tz + oz, leap: true };
    return { x: tx + Math.round(Math.sin(b.dir)), z: tz + Math.round(Math.cos(b.dir)), leap: false };
  }
  if (Math.random() > lerp(0.04, 1, Math.min(1, s * 1.15))) { // a thoughtless step: more or less straight on
    let o = null, v = -9; const px = f.vel.x, pz = f.vel.z, l = Math.hypot(px, pz) || 1;
    for (const c of opts) { const dx = c.x - tx, dz = c.z - tz, d = Math.hypot(dx, dz), k = (dx * px + dz * pz) / (d * l) + (Math.random() - 0.5) * 1.6 - (c.leap ? 1.2 : 0); if (k > v) { v = k; o = c; } }
    return o;
  }
  const cap = Math.round(lerp(14, 80, s));
  const flood = (x0, z0, bx, bz) => { // floor reachable from here, worth more where this bot would get there first
    const st = ++stamp, q = [x0 + z0 * 64]; mark[q[0]] = st; mark[tx + tz * 64] = st; if (bx !== undefined) mark[bx + bz * 64] = st;
    let v = 0;
    for (let i = 0; i < q.length && i < cap; i++) {
      const x = q[i] % 64, z = q[i] >> 6;
      v += s > 0.4 && level && Math.hypot(x + 0.5 - fx, z + 0.5 - fz) < Math.hypot(x - tx, z - tz) ? 0.45 : 1;
      for (const [ox, oz] of SIDES4) { const nx = x + ox, nz = z + oz, k = nx + nz * 64; if (mark[k] !== st && fresh(nx, nz)) { mark[k] = st; q.push(k); } }
    }
    return v;
  };
  let best = null, bs = -1e9;
  for (const o of opts) {
    let deg = 0, room = 0;
    for (const [ox, oz] of SIDES4) { const nx = o.x + ox, nz = o.z + oz; if ((nx !== tx || nz !== tz) && fresh(nx, nz)) { deg++; if (deg === 1 || s > 0.5) room = Math.max(room, flood(nx, nz, o.x, o.z)); } }
    let sc = room - deg * lerp(0, 1.5, s) - (o.leap ? lerp(16, 5, s) + o.d : 0) + (Math.random() - 0.5) * lerp(34, 0.6, Math.min(1, s * 1.2));
    if (level) { const d = Math.hypot(o.x + 0.5 - fx, o.z + 0.5 - fz); if (d < 2.6) sc -= (2.6 - d) * lerp(1, 6, s); }
    const e = Math.hypot(o.x + 0.5 - b.m.map.center[0], o.z + 0.5 - b.m.map.center[2]); sc -= e * 0.12;
    if (sc > bs) { bs = sc; best = o; }
  }
  return best;
}

// ---------------------------------------------------------------- shared: bridges over nothing
const narrowAt = (w, p) => !w.groundBelow(p.x, p.y, p.z + 1.4, 2) || !w.groundBelow(p.x, p.y, p.z - 1.4, 2) ? (!w.groundBelow(p.x + 1.4, p.y, p.z, 2) || !w.groundBelow(p.x - 1.4, p.y, p.z, 2) ? 2 : 1) : (!w.groundBelow(p.x + 1.4, p.y, p.z, 2) || !w.groundBelow(p.x - 1.4, p.y, p.z, 2) ? 1 : 0);

// Falling with nothing underneath: put a block under its feet if one can stick there, and swim back to safety.
function saveItself(b) {
  const f = b.f, w = b.m.world, s = b.s;
  if (f.onGround) { b.safe = { x: f.pos.x, z: f.pos.z }; return false; }
  if (f.vel.y > -0.05 || w.groundBelow(f.pos.x, f.pos.y, f.pos.z, 5)) return false;
  if (b.safe) { const x = b.safe.x - f.pos.x, z = b.safe.z - f.pos.z; f.yaw += clamp(wrap(Math.atan2(-x, -z) - f.yaw), -0.6, 0.6); b.go(x, z, true); }
  if (s > 0.3 && Math.random() < lerp(0.02, 0.5, s)) {
    const bx = Math.floor(f.pos.x), bz = Math.floor(f.pos.z), by = Math.floor(f.pos.y - 0.6);
    for (const kind of ['block', 'brick']) if (f.has(kind) && (b.m.placeAt(f, bx, by, bz, kind) || b.m.placeAt(f, bx, by - 1, bz, kind))) break;
  }
  return true;
}
// Fighting with an edge on both sides: no sidestepping, short steps, and let them come.
function fightOnBridge(b, seen, tg, dist, dy, ux, uz, see) {
  const f = b.f, n = narrowAt(b.m.world, f.pos), keep = b.p;
  if (n) b.p = { ...keep, strafe: 0, jump: b.s > 0.6 ? keep.jump * 0.15 : keep.jump * 0.4, dist: 1.9, feint: false, kite: false };
  const back = b.back; if (n && !b.m.world.groundBelow(f.pos.x - ux * 1.2, f.pos.y, f.pos.z - uz * 1.2, 2)) b.back = 0;
  b.melee(seen, tg, dist, dy, ux, uz, see);
  if (n && b.back === 0 && back) b.back = 0;
  b.p = keep;
  if (n && b.s > 0.45 && f.onGround && dist > 2.4 && dist < 4.2 && f.charge() < 0.75) { f.input.f = Math.min(0, f.input.f); f.input.sprint = false; } // wait for the swing to recharge before closing in
}
// Lay blocks along one axis ('x' or 'z') in direction sgn, with the other coordinate fixed. start = last cell of solid land.
// Returns false when it has nothing left to lay.
function layPath(b, axis, sgn, lane, y, start) {
  const f = b.f, inp = f.input, m = b.m, w = m.world, s = b.s, o = axis === 'x' ? 'z' : 'x';
  const p = f.pos[axis], q = f.pos[o];
  const under = c => (axis === 'x' ? w.get(Math.floor(p), y, c) : w.get(c, y, Math.floor(p))), mineNow = Math.floor(q);
  if ((p - (start + 0.5)) * sgn > 0.5 && mineNow !== lane && under(mineNow) && (!under(lane) || Math.abs(mineNow - lane) > 1)) lane = mineNow; // out on another bridge: carry that one on
  const mid = lane + 0.5, cell = (a, c) => (axis === 'x' ? [a, y, c] : [c, y, a]);
  const onLane = Math.abs(q - mid) < 0.36, past = (p - (start + 0.5)) * sgn;
  if (past < -0.45 || (past < 0.5 && !onLane)) { const t = axis === 'x' ? [start + 0.5, mid] : [mid, start + 0.5]; b.walkTo(t[0], y + 1, t[1], null); return true; }
  const kind = f.has('block') ? 'block' : f.has('brick') ? 'brick' : null;
  const lead = Math.floor(p + sgn * 0.75), here = Math.floor(p), ahead = w.get(...cell(lead, lane));
  if (!ahead && lead !== here && !kind) return false;
  if (kind && !b.select(kind)) { inp.sneak = true; return true; }
  const face = axis === 'x' ? (sgn > 0 ? -Math.PI / 2 : Math.PI / 2) : sgn > 0 ? Math.PI : 0;
  f.yaw += clamp(wrap(face - f.yaw), -0.5, 0.5); f.pitch += clamp(-1.05 - f.pitch, -0.3, 0.3);
  const dir = v => (axis === 'x' ? b.go(v, clamp((mid - q) * 2, -1, 1), false) : b.go(clamp((mid - q) * 2, -1, 1), v, false));
  if (!ahead && lead !== here) {
    inp.sneak = true;
    if (b.bridgeCd <= 0 && w.get(...cell(lead - sgn, lane)) && m.placeAt(f, ...cell(lead, lane), kind)) b.bridgeCd = Math.round(lerp(15, 4, s) + Math.random() * 3 + 15 * b.slow);
    dir(sgn * 0.5);
    if (!w.get(...cell(lead, lane))) inp.f = inp.s = 0;
  } else { inp.sneak = !ahead; dir(sgn); }
  if (f.hitWall && f.onGround) inp.jump = true;
  return true;
}
// Dig at a block: look at it and hold attack. True while it is in reach.
function dig(b, x, y, z) {
  const f = b.f, d = Math.hypot(x + 0.5 - f.pos.x, y + 0.5 - f.eyeY, z + 0.5 - f.pos.z);
  if (d > 4.3) return false;
  b.select(f.has('pick') ? 'pick' : b.meleeId());
  b.aim(x + 0.5, y + 0.5, z + 0.5); f.input.attackHeld = true;
  return true;
}

// ---------------------------------------------------------------- Skybridge
export function bridge(b, seen, tg) {
  const f = b.f, inp = f.input, m = b.m, w = m.world, s = b.s, lane = m.map.lane;
  const side = m.spawnIndex(m.idx(f)), sign = side === 0 ? 1 : -1, goal = m.map.goals[1 - side], mine = m.map.goals[side];
  const myEdge = side === 0 ? lane.edgeA : lane.edgeB, theirEdge = side === 0 ? lane.edgeB : lane.edgeA; // last solid column on each side
  const dx = seen.x - f.pos.x, dy = seen.y - f.pos.y, dz = seen.z - f.pos.z, dist = Math.hypot(dx, dz) || 0.01, ux = dx / dist, uz = dz / dist;
  if (--b.strafeT <= 0) { b.strafeT = 25 + Math.random() * 20; b.strafe = -b.strafe; }
  if (b.bridgeCd > 0) b.bridgeCd--; if (b.bowCd > 0) b.bowCd--;
  b.avoid = (x, z) => x >= mine.x0 && x < mine.x1 && z >= mine.z0 && z < mine.z1; // never through its own goal
  if (saveItself(b)) return;

  const toGoal = Math.hypot(goal.cx - f.pos.x, goal.cz - f.pos.z), theirDist = Math.hypot(mine.cx - tg.pos.x, mine.cz - tg.pos.z);
  if (b.t % 8 === 0 || b.route === undefined) {
    b.route = w.path(f.pos.x, f.pos.y, f.pos.z, goal.cx, goal.y, goal.cz, 2600, b.avoid);
    b.theirs = !tg.dead && s > 0.12 ? w.path(tg.pos.x, tg.pos.y, tg.pos.z, mine.cx, mine.y, mine.cz, 2600) : null;
  }
  // seconds each side needs, counting the blocks still to be laid on the way
  const holes = (p, to, dir) => { let n = 0; const z = Math.floor(p.z); for (let x = Math.floor(p.x) + dir; (x - to) * dir <= 0; x += dir) if (!w.get(x, lane.y, z) && !w.get(x, lane.y, z - 1) && !w.get(x, lane.y, z + 1)) n++; return n; };
  if (b.t % 8 === 0 || b.myTime === undefined) {
    b.myTime = b.route ? b.route.length * 0.22 : toGoal * 0.23 + holes(f.pos, theirEdge, sign) * 0.4;
    b.theirTime = tg.dead ? 99 : b.theirs ? b.theirs.length * 0.22 : theirDist * 0.23 + holes(tg.pos, myEdge, -sign) * 0.4;
  }
  const myTime = b.myTime, theirTime = b.theirTime;
  const see = !tg.dead && w.canSee(f.pos.x, f.eyeY, f.pos.z, tg.pos.x, tg.pos.y + 1.2, tg.pos.z);
  const onMine = (tg.pos.x - myEdge) * sign < 0.5, foeNarrow = !tg.dead && tg.onGround && narrowAt(w, tg.pos) > 0;

  // a clear run at the goal beats a fight, unless they would get to the other goal first
  const free = b.route && !tg.dead && (tg.pos.x - f.pos.x) * sign < -0.6 && myTime < theirTime + lerp(-1, 1, s);
  const close = !tg.dead && dist < (b.p.rush ? 3.4 : 5) && Math.abs(dy) < 2.2 && see;
  const dash = b.route && s > 0.2 && toGoal < 14 && toGoal < theirDist * 0.75 && b.t % 70 < 46; // nearly there: run past them
  if (close && dash && toGoal >= 4) { // round the side they are not on, hitting on the way past if it can
    const gl = toGoal || 1, gx = (goal.cx - f.pos.x) / gl, gz = (goal.cz - f.pos.z) / gl, sideOf = Math.sign(ux * gz - uz * gx) || 1, ahead = ux * gx + uz * gz > 0.3 ? 0.75 : 0;
    const [ax, az] = b.steer(gx - gz * sideOf * -ahead, gz + gx * sideOf * -ahead);
    f.yaw += clamp(wrap(Math.atan2(-ax, -az) - f.yaw), -0.5, 0.5); f.pitch *= 0.8;
    b.go(ax, az, true); if (f.onGround && f.hitWall) inp.jump = true;
    if (b.onTarget(3, tg) && f.charge() > 0.9) inp.attack = 1;
    return;
  }
  if (close && !(toGoal < 4 && dist > 1.2) && !(free && s > 0.2 && dist > 1.4)) {
    fightOnBridge(b, seen, tg, dist, dy, ux, uz, see);
    if (onMine && s > 0.2 && theirDist < 14) guardLine(b, tg, mine, dist);
    return;
  }

  // eat while it is quiet
  if (f.hp < lerp(6, 12, s) && f.has('sunfruit') && (tg.dead || dist > 7) && theirTime > 2) { if (b.select('sunfruit')) inp.use = true; b.aim(seen.x, seen.y + 1, seen.z); inp.sneak = true; return; }

  // --- defending
  const shoot = see && dist > 5 && dist < 26 && f.has('bow') && s > 0.25;
  const inside = (tg.pos.x - myEdge) * sign < lerp(4, 9, s) && (tg.pos.x - f.pos.x) * sign < 14; // past the middle, on their way in
  if (!tg.dead && s > 0.15 && ((inside && theirTime < myTime - lerp(2, 0.4, s)) || (onMine && theirTime < myTime + 0.5))) {
    if (onMine || dist < 6) { // get in front of them, not just near them
      const k = clamp(2.2 / (theirDist || 1), 0, 0.9), px = seen.x + (mine.cx - seen.x) * k, pz = seen.z + (mine.cz - seen.z) * k;
      b.walkTo(s > 0.2 ? px : seen.x, f.pos.y, s > 0.2 ? pz : seen.z, dist < 5 ? seen : null); return;
    }
    const cross = (b.theirs && b.theirs.find(c => (c.x - myEdge) * sign < 0.6)) || { x: myEdge + 0.5, z: clamp(tg.pos.z, 5, 20) }; // where they will step ashore
    const hx = myEdge + 0.5 - sign * 1.3, hz = cross.z, at = Math.hypot(hx - f.pos.x, hz - f.pos.z);
    if (at > 1.1) { b.walkTo(hx, lane.y + 1, hz, at < 6 ? seen : null); return; }
    const gx = Math.floor(myEdge + 0.5 + sign * 1.01), gz = Math.floor(cross.z); // the first block of their bridge
    if (s > 0.4 && f.has('pick') && dist > 5.5 && isPlaced(w.get(gx, lane.y, gz)) && dig(b, gx, lane.y, gz)) return;
    if (shoot && foeNarrow && (b.bowT > 0 || b.bowCd <= 0)) { aimBow(b, seen, tg, dist, see); return; }
    b.aim(seen.x, seen.y + 1.2, seen.z);
    const id = b.meleeId(); if (id) b.select(id);
    return;
  }
  // --- an arrow at somebody on a thin bridge is worth a stop
  if (shoot && foeNarrow && s > 0.35 && !(b.route && myTime < 5) && (b.bowT > 0 || (b.bowCd <= 0 && dist > 7 && (tg.pos.x - f.pos.x) * sign > 0))) { aimBow(b, seen, tg, dist, see); return; }
  b.bowT = 0;

  // --- attacking
  if (b.route) { b.walkTo(goal.cx, goal.y, goal.cz, null); return; }
  if (b.myLane === undefined) { // a lane away from where they are coming from
    const want = [...Array(7).keys()].map(i => lane.z - 3 + i), tz = Math.floor(tg.pos.z);
    const ok = s > 0.4 && !tg.dead ? want.filter(z => Math.abs(z - tz) >= 2) : want;
    b.myLane = ok[Math.floor(Math.random() * ok.length)];
    // carry on with a bridge that is already part of the way there
    if (s > 0.2) { let best = 2; for (const z of want) { let n = 0; for (let x = myEdge + sign; (x - theirEdge) * sign < 0 && w.get(x, lane.y, z); x += sign) n++; if (n > best) { best = n; b.myLane = z; } } }
  }
  if (!layPath(b, 'x', sign, b.myLane, lane.y, myEdge)) { // out of blocks
    if (see && dist < 22 && f.has('bow')) { aimBow(b, seen, tg, dist, see); return; }
    b.walkTo(myEdge + 0.5 - sign * 1.5, lane.y + 1, lane.z + 0.5, null);
  }
  if (f.pos.y < lane.y + 0.5 && f.onGround) b.myLane = undefined;
}
// Goalkeeping: keep to the line between them and the goal while fighting.
function guardLine(b, tg, mine, dist) {
  const f = b.f, l = Math.hypot(mine.cx - tg.pos.x, mine.cz - tg.pos.z) || 1, vx = (mine.cx - tg.pos.x) / l, vz = (mine.cz - tg.pos.z) / l;
  const px = tg.pos.x + vx * Math.min(2.3, l * 0.8) - f.pos.x, pz = tg.pos.z + vz * Math.min(2.3, l * 0.8) - f.pos.z, d = Math.hypot(px, pz);
  if (d > 0.7) { b.back = 0; b.wtap = 0; b.go(px / d, pz / d, d > 1.5); if (f.onGround && f.hitWall) f.input.jump = true; }
}
function aimBow(b, seen, tg, dist, see) { // stand still (and hold on) while shooting near an edge
  const f = b.f, dx = seen.x - f.pos.x, dz = seen.z - f.pos.z;
  b.bow(seen, tg, dist, seen.y - f.pos.y, dx / dist, dz / dist, see, false);
  if (narrowAt(b.m.world, f.pos)) { f.input.f = f.input.s = 0; f.input.jump = false; f.input.sneak = true; }
  if (b.bowT === 0) b.bowCd = lerp(70, 24, b.s) * (1 + b.slow) + Math.random() * 30;
}

// ---------------------------------------------------------------- Last Lantern
export function lantern(b, seen, tg) {
  const f = b.f, inp = f.input, m = b.m, w = m.world, s = b.s, map = m.map, home = map.bases[m.baseOf(f)], lamp = m.lamps && m.lamps[home.i];
  if (!lamp) return;
  if (b.bridgeCd > 0) b.bridgeCd--; if (b.bowCd > 0) b.bowCd--; if (b.throwCd > 0) b.throwCd--; if (b.buyCd > 0) b.buyCd--;
  if (--b.strafeT <= 0) { b.strafeT = 20 + Math.random() * 20; b.strafe = -b.strafe; }
  b.avoid = null;
  if (b.job === undefined) { // after a start or a respawn: how long it will save up
    b.job = 'gather'; b.until = b.t + (b.lives ? lerp(300, 90, s) : lerp(620, 230, s)) * (1 + Math.max(0, b.slow) * 0.7) + Math.random() * 160; b.lives = (b.lives || 0) + 1; b.foe = null;
  }
  if (saveItself(b)) return;
  const dx = seen.x - f.pos.x, dy = seen.y - f.pos.y, dz = seen.z - f.pos.z, dist = Math.hypot(dx, dz) || 0.01, ux = dx / dist, uz = dz / dist;
  const see = !tg.dead && w.canSee(f.pos.x, f.eyeY, f.pos.z, tg.pos.x, tg.pos.y + 1.2, tg.pos.z);
  const goalLamp = b.foe && !b.foe.out ? m.lamps[m.baseOf(b.foe)] : null;
  const digging = goalLamp && goalLamp.lit && f.breakKey && Math.hypot(goalLamp.x + 0.5 - f.pos.x, goalLamp.z + 0.5 - f.pos.z) < 4.2;
  const homeDist = Math.hypot(home.c.x - f.pos.x, home.c.z - f.pos.z), isHome = homeDist < 9;

  // --- somebody close
  if (see && dist < 4.6 && Math.abs(dy) < 2.4 && !(digging && (dist > 3.2 || f.hp > 8) && s > 0.2)) { fightOnBridge(b, seen, tg, dist, dy, ux, uz, see); return; }
  // --- a chance to knock somebody off a bridge, or to lob a bomb
  if (see && f.has('bow') && dist > 5 && dist < 24 && s > 0.25 && tg.onGround && narrowAt(w, tg.pos) && (b.bowT > 0 || b.bowCd <= 0)) { aimBow(b, seen, tg, dist, see); return; }
  b.bowT = 0;
  if (see && f.has('bomb') && dist > 4 && dist < 12 && b.throwCd <= 0 && s > 0.3) { if (b.select('bomb')) b.throwBomb(seen, dist, dy, see); else return; if (inp.use) return; }
  if (f.hp < lerp(6, 11, s) && f.has('sunfruit') && (!see || dist > 7)) { if (b.select('sunfruit')) inp.use = true; inp.sneak = narrowAt(w, f.pos) > 0; return; }

  // --- what to do now
  const blocks = (f.has('block') || { n: 0 }).n + (f.has('brick') || { n: 0 }).n;
  if (b.t % 10 === 0) {
    const raid = lamp.lit ? m.enemies(f).find(e => Math.hypot(e.pos.x - lamp.x, e.pos.z - lamp.z) < 8) : null;
    if (raid && s > 0.08 && (isHome || (b.job !== 'guard' && Math.random() < lerp(0.04, 0.35, s)))) { b.job = 'guard'; b.raid = raid; }
    if (b.job === 'guard' && !raid) { b.job = isHome ? 'gather' : 'attack'; }
    if (b.job === 'attack') {
      if (!b.foe || b.foe.out) b.foe = pickFoe(b);
      if (f.hp < 7 && s > 0.45 && !f.has('sunfruit') && homeDist > 12 && lamp.lit && !digging) b.job = 'gather', b.until = b.t + 120;
      if (b.t > (b.giveUp || 1e9)) { b.job = 'gather'; b.until = b.t + 120; b.giveUp = null; b.foe = null; }
    }
    if (b.job === 'gather' && b.t > b.until && (blocks >= 20 || f.sparks < 4)) {
      if (blocks >= 20) { b.job = 'attack'; b.foe = pickFoe(b); b.giveUp = b.t + 1500; } else b.until = b.t + 60;
    }
  }
  if (b.job === 'guard' && b.raid && !b.raid.dead) { b.walkTo(b.raid.pos.x, b.raid.pos.y, b.raid.pos.z, b.raid.pos); return; }
  if (b.job === 'attack') { if (attack(b, seen, tg, dist, home, goalLamp)) return; b.job = 'gather'; b.until = b.t + 80; }

  // --- at home: collect, shop, cover the lantern
  if (homeDist > 8.2 && !isHome) { goHome(b, home); return; }
  if (lamp.lit && s > 0.1 && blocks > 0 && coverLantern(b, lamp)) return;
  const want = wish(b);
  if (want != null) {
    const p = priceOf(f, SHOP[want]);
    if (p && f.sparks >= p[0] && f.shards >= p[1]) {
      if (!nearStall(m, f)) { b.walkTo(home.stall.f.x + 0.5, home.stall.y, home.stall.f.z + 0.5, null); return; }
      if (b.buyCd <= 0 || b.buyCd === undefined) { buy(m, f, want); b.buyCd = Math.round(lerp(20, 6, s)); }
      f.pitch *= 0.8; return;
    }
  }
  const pile = m.piles[home.i];
  if (Math.hypot(pile.x - f.pos.x, pile.z - f.pos.z) > 1.1) b.walkTo(pile.x, pile.y, pile.z, null); else { f.yaw += 0.02; f.pitch *= 0.8; }
}
const has = (f, id) => (f.has(id) || { n: 0 }).n;
function wish(b) { // what to buy next, as a place in the shop list
  const f = b.f, s = b.s, g = f.gear, k = id => SHOP.findIndex(i => i.id === id);
  if (f.shards >= 4 && g.armor === 1 && s > 0.3) return k('armor');
  if (f.shards >= (g.sharp ? 6 : 3) && g.sharp < 2) return k('sharp');
  if (has(f, 'block') + has(f, 'brick') < (s > 0.5 ? 30 : 24)) return k('block');
  if (s > 0.28 && g.armor === 0) return k('armor');
  if (s > 0.18 && !g.pick) return k('pick');
  if (s > 0.22 && !has(f, 'sunfruit')) return k('sunfruit');
  if (s > 0.62 && has(f, 'brick') < 6 && b.m.lamps[b.m.baseOf(f)].lit && !b.bricked) { b.bricked = true; return k('brick'); }
  if ((b.p.kite || s > 0.45) && has(f, 'bow') < 3) return k('bow');
  if (s > 0.5 && has(f, 'bomb') < 2) return k('bomb');
  return null;
}
function pickFoe(b) {
  const m = b.m, f = b.f; let best = null, bs = 1e9;
  for (const e of m.fighters) {
    if (e === f || e.out) continue;
    const base = m.map.bases[m.baseOf(e)], lit = m.lamps[base.i].lit;
    let d = Math.hypot(base.c.x - f.pos.x, base.c.z - f.pos.z) * 0.4 + Math.random() * 14 - (f.lastHitBy === e ? 6 : 0) - (lit ? 4 : 0);
    if (e === m.me && m.ease) { const h = Math.max(0, m.ease.slow); d += m.ease.shy * 3 + (m.lanternT < 2600 * h ? 18 * h : 0); if (m.fighters.some(o => o !== f && o.brain && o.brain.job === 'attack' && o.brain.foe === e)) d += 14 * h; }
    if (d < bs) { bs = d; best = e; }
  }
  return best;
}
function goHome(b, home) {
  const f = b.f, w = b.m.world, g = b.m.piles[home.i];
  if (b.t % 10 === 0 || b.homeOk === undefined) b.homeOk = !!w.path(f.pos.x, f.pos.y, f.pos.z, g.x, g.y, g.z, 4000);
  if (b.homeOk) { b.walkTo(g.x, g.y, g.z, null); return; }
  if (!cross(b, home, true)) { f.input.sneak = true; } // stuck out there: wait for a fight
}
function coverLantern(b, lamp) {
  const f = b.f, m = b.m, w = m.world, s = b.s;
  if (b.coverDone && b.t - b.coverDone < 300) return false;
  const spots = [...SIDES4.map(([x, z]) => [lamp.x + x, lamp.y, lamp.z + z]), [lamp.x, lamp.y + 1, lamp.z]].filter(p => !w.get(...p));
  if (!spots.length || s < 0.1) { b.coverDone = b.t; return false; }
  const d = Math.hypot(lamp.x + 0.5 - f.pos.x, lamp.z + 0.5 - f.pos.z);
  if (d > 3.6) { const c = m.map.bases[lamp.i].at(1.6, 0); b.walkTo(c.x + 0.5, lamp.y, c.z + 0.5, null); return true; }
  const kind = f.has('brick') ? 'brick' : 'block'; if (!f.has(kind)) return false;
  b.select(kind); b.aim(lamp.x + 0.5, lamp.y + 0.5, lamp.z + 0.5);
  if (b.bridgeCd <= 0) {
    let ok = false; for (const p of spots) if (m.placeAt(f, ...p, kind)) { ok = true; break; }
    b.bridgeCd = Math.round(lerp(18, 6, s)); if (!ok) b.coverDone = b.t;
  }
  return true;
}
// Which way the land lies: on an island (its base number, or 4 for the middle), or out on one of the four arms.
function whereAt(b, p) {
  const map = b.m.map, c = map.mid.c + 0.5;
  if (Math.hypot(p.x - c, p.z - c) < 9) return { isle: 4 };
  for (const k of map.bases) if (Math.hypot(p.x - k.c.x - 0.5, p.z - k.c.z - 0.5) < 8.2) return { isle: k.i };
  let best = null, bd = 1e9;
  for (const k of map.bases) { const along = (p.x - c) * k.dir[0] + (p.z - c) * k.dir[1], off = Math.abs((p.x - c) * k.dir[1]) + Math.abs((p.z - c) * k.dir[0]); if (along > 0 && off < bd) { bd = off; best = k.i; } }
  return { arm: best };
}
// Get one step closer to a base by laying blocks. False when out of blocks.
function cross(b, to, home = false) {
  const map = b.m.map, c = map.mid.c, at = whereAt(b, b.f.pos);
  let k, out; // which arm, and whether to go outwards along it
  if (at.isle === to.i) return true;
  if (at.isle === 4) { k = to; out = true; } else if (at.isle !== undefined) { k = map.bases[at.isle]; out = false; } else { k = map.bases[at.arm]; out = at.arm === to.i; }
  const axis = k.dir[0] ? 'x' : 'z', d = k.dir[0] || k.dir[1], sgn = out ? d : -d, start = c + d * (out ? 7 : 21);
  return layPath(b, axis, sgn, c, map.floorY, start);
}
function attack(b, seen, tg, dist, home, goalLamp) {
  const f = b.f, m = b.m, w = m.world, s = b.s, foe = b.foe;
  if (!foe || foe.out) return false;
  const base = m.map.bases[m.baseOf(foe)];
  // shards on the way
  const mid = m.piles[4], md = Math.hypot(mid.x - f.pos.x, mid.z - f.pos.z);
  if (mid.n > 0 && md < 9 && s > 0.2 && f.onGround) { b.walkTo(mid.x, mid.y, mid.z, null); return true; }
  if (goalLamp && goalLamp.lit) {
    const d = Math.hypot(goalLamp.x + 0.5 - f.pos.x, goalLamp.z + 0.5 - f.pos.z);
    if (d < 3.4 && Math.abs(f.pos.y - goalLamp.y) < 2.5) { // in reach: whatever covers it comes off first
      const e = f.eye(), tx = goalLamp.x + 0.5 - e.x, ty = goalLamp.y + 0.5 - e.y, tz = goalLamp.z + 0.5 - e.z, l = Math.hypot(tx, ty, tz), r = w.raycast(e.x, e.y, e.z, tx / l, ty / l, tz / l, l, true);
      if (r && m.canBreak(f, r.id)) { dig(b, r.x, r.y, r.z); return true; }
    }
    const cell = base.at(2, 0);
    return travel(b, cell.x + 0.5, goalLamp.y, cell.z + 0.5, base);
  }
  if (foe.dead) { const cell = base.at(-1, 0); return travel(b, cell.x + 0.5, base.spawn.y, cell.z + 0.5, base); }
  return travel(b, foe.pos.x, foe.pos.y, foe.pos.z, base);
}
function travel(b, x, y, z, base) {
  const f = b.f, w = b.m.world;
  if (b.t % 10 === 0 || b.routeKey !== base.i) { b.routeKey = base.i; b.routeOk = !!w.path(f.pos.x, f.pos.y, f.pos.z, x, y, z, 4500); }
  if (b.routeOk) { b.walkTo(x, y, z, null); return true; }
  return cross(b, base);
}
