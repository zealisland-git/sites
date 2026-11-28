// Movement at 20 ticks a second: block-game style acceleration, friction, jumping, sprinting and sneaking.

import { B, blockHeight } from './world.js';

export const TPS = 20;
export const HALF_W = 0.3;
export const HEIGHT = 1.8;
export const SNEAK_HEIGHT = 1.5;
export const EYE = 1.62;

function boxesNear(world, x0, y0, z0, x1, y1, z1, out) {
  out.length = 0;
  for (let y = Math.floor(y0) - 1; y <= Math.floor(y1); y++)
    for (let z = Math.floor(z0); z <= Math.floor(z1); z++)
      for (let x = Math.floor(x0); x <= Math.floor(x1); x++) {
        const id = world.get(x, y, z);
        if (id) out.push(x, y, z, y + blockHeight(id));
      }
  return out;
}
const EPS = 1e-7;
function clipY(b, e, x, y, z, dy, h) {
  for (let i = 0; i < b.length; i += 4) {
    if (x + HALF_W <= b[i] + EPS || x - HALF_W >= b[i] + 1 - EPS || z + HALF_W <= b[i + 2] + EPS || z - HALF_W >= b[i + 2] + 1 - EPS) continue;
    if (dy < 0 && y >= b[i + 3] - EPS) dy = Math.max(dy, b[i + 3] - y);
    else if (dy > 0 && y + h <= b[i + 1] + EPS) dy = Math.min(dy, b[i + 1] - y - h);
  }
  return dy;
}
function clipX(b, x, y, z, dx, h) {
  for (let i = 0; i < b.length; i += 4) {
    if (y + h <= b[i + 1] + EPS || y >= b[i + 3] - EPS || z + HALF_W <= b[i + 2] + EPS || z - HALF_W >= b[i + 2] + 1 - EPS) continue;
    if (dx > 0 && x + HALF_W <= b[i] + EPS) dx = Math.min(dx, b[i] - x - HALF_W);
    else if (dx < 0 && x - HALF_W >= b[i] + 1 - EPS) dx = Math.max(dx, b[i] + 1 - x + HALF_W);
  }
  return dx;
}
function clipZ(b, x, y, z, dz, h) {
  for (let i = 0; i < b.length; i += 4) {
    if (y + h <= b[i + 1] + EPS || y >= b[i + 3] - EPS || x + HALF_W <= b[i] + EPS || x - HALF_W >= b[i] + 1 - EPS) continue;
    if (dz > 0 && z + HALF_W <= b[i + 2] + EPS) dz = Math.min(dz, b[i + 2] - z - HALF_W);
    else if (dz < 0 && z - HALF_W >= b[i + 2] + 1 - EPS) dz = Math.max(dz, b[i + 2] + 1 - z + HALF_W);
  }
  return dz;
}
const tmp = [], tmp2 = [];

function overlapsAny(world, x, y, z, h) {
  boxesNear(world, x - HALF_W + 1e-4, y + 1e-4, z - HALF_W + 1e-4, x + HALF_W - 1e-4, y + h - 1e-4, z + HALF_W - 1e-4, tmp2);
  for (let i = 0; i < tmp2.length; i += 4) if (y < tmp2[i + 3] - 1e-4 && y + h > tmp2[i + 1] + 1e-4) return true;
  return false;
}

export function moveFighter(world, f, dx, dy, dz) {
  const h = f.sneaking ? SNEAK_HEIGHT : HEIGHT, p = f.pos;
  // sneaking keeps you from walking off an edge
  if (f.sneaking && f.onGround && dy <= 0) {
    const stepOk = (ox, oz) => {
      boxesNear(world, p.x + ox - HALF_W, p.y - 0.7, p.z + oz - HALF_W, p.x + ox + HALF_W, p.y - 0.01, p.z + oz + HALF_W, tmp2);
      return tmp2.length > 0;
    };
    const s = 0.05;
    while (dx && !stepOk(dx, 0)) dx = Math.abs(dx) < s ? 0 : dx - Math.sign(dx) * s;
    while (dz && !stepOk(0, dz)) dz = Math.abs(dz) < s ? 0 : dz - Math.sign(dz) * s;
    while (dx && dz && !stepOk(dx, dz)) {
      dx = Math.abs(dx) < s ? 0 : dx - Math.sign(dx) * s;
      dz = Math.abs(dz) < s ? 0 : dz - Math.sign(dz) * s;
    }
  }
  const b = boxesNear(world, p.x - HALF_W + Math.min(0, dx) - 0.01, p.y + Math.min(0, dy) - 0.7, p.z - HALF_W + Math.min(0, dz) - 0.01,
    p.x + HALF_W + Math.max(0, dx) + 0.01, p.y + h + Math.max(0, dy) + 0.7, p.z + HALF_W + Math.max(0, dz) + 0.01, tmp);
  const ox = dx, oy = dy, oz = dz, sx = p.x, sy = p.y, sz = p.z;
  let y = sy + (dy = clipY(b, f, sx, sy, sz, dy, h));
  let x = sx + (dx = clipX(b, sx, y, sz, dx, h));
  let z = sz + (dz = clipZ(b, x, y, sz, dz, h));
  const landed = oy < 0 && dy !== oy;
  // walk up half blocks without jumping
  if ((landed || f.onGround) && (dx !== ox || dz !== oz)) {
    const up = clipY(b, f, sx, sy, sz, 0.6, h);
    let y2 = sy + up;
    const dx2 = clipX(b, sx, y2, sz, ox, h), dz2 = clipZ(b, sx + dx2, y2, sz, oz, h);
    if (dx2 * dx2 + dz2 * dz2 > dx * dx + dz * dz + 1e-6) {
      const down = clipY(b, f, sx + dx2, y2, sz + dz2, -up, h);
      y2 += down;
      if (!overlapsAny(world, sx + dx2, y2, sz + dz2, h)) { x = sx + dx2; z = sz + dz2; y = y2; dx = dx2; dz = dz2; f.stepUp = (f.stepUp || 0) + (y2 - sy); }
    }
  }
  p.x = x; p.y = y; p.z = z;
  f.hitWall = dx !== ox || dz !== oz;
  if (dx !== ox) f.vel.x = 0;
  if (dz !== oz) f.vel.z = 0;
  f.wasOnGround = f.onGround;
  f.onGround = landed;
  if (oy !== dy) f.vel.y = 0;
  return oy;
}

// One tick of walking, sprinting, jumping and falling from f.input.
export function tickMovement(world, f, opts = {}) {
  const inp = f.input, v = f.vel;
  if (Math.abs(v.x) < 0.003) v.x = 0;
  if (Math.abs(v.y) < 0.003) v.y = 0;
  if (Math.abs(v.z) < 0.003) v.z = 0;

  let fwd = inp.f, side = inp.s;
  const wantSneak = !!inp.sneak;
  if (f.sneaking && !wantSneak) { if (!overlapsAny(world, f.pos.x, f.pos.y, f.pos.z, HEIGHT)) f.sneaking = false; }
  else f.sneaking = wantSneak;
  const slow = f.usingItem();
  if (f.sprintLock > 0) f.sprintLock--;
  const canSprint = fwd > 0.6 && !slow && !f.sneaking && f.sprintLock <= 0;
  f.sprinting = canSprint && (inp.sprint || (f.sprinting && !f.hitWall));
  if (f.sneaking) { fwd *= 0.3; side *= 0.3; }
  if (slow) { fwd *= 0.3; side *= 0.3; }
  fwd *= 0.98; side *= 0.98;

  if (f.jumpCd > 0) f.jumpCd--;
  if (inp.jump && f.onGround && f.jumpCd === 0) {
    v.y = 0.42;
    if (f.sprinting) { v.x -= Math.sin(f.yaw) * 0.2; v.z -= Math.cos(f.yaw) * 0.2; }
    f.jumpCd = 10;
    f.jumped = true;
  }
  if (!inp.jump) f.jumpCd = 0;

  const slip = f.onGround ? 0.6 : 1, drag = slip * 0.91;
  let speed = 0.1 * (f.speedMul || 1);
  if (f.sprinting) speed *= 1.3;
  const accel = f.onGround ? speed * (0.21600002 / (slip * slip * slip)) : (f.sprinting ? 0.026 : 0.02) * (f.speedMul > 1 ? 1.1 : 1);
  let m = fwd * fwd + side * side;
  if (m > 1e-5) {
    m = Math.sqrt(m); if (m < 1) m = 1;
    const a = accel / m, s = Math.sin(f.yaw), c = Math.cos(f.yaw);
    v.x += (-s * fwd + c * side) * a;
    v.z += (-c * fwd - s * side) * a;
  }
  const oy = moveFighter(world, f, v.x, v.y, v.z);
  if (f.onGround) {
    if (f.fallDist > 0) { f.landedFrom = f.fallDist; f.fallDist = 0; }
  } else if (oy < 0) f.fallDist += -oy;
  v.y = (v.y - 0.08) * 0.98;
  v.x *= drag; v.z *= drag;
}

// fighters gently push each other apart
export function pushApart(a, b) {
  if (Math.abs(a.pos.y - b.pos.y) > 1.7) return;
  let dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
  if (Math.abs(dx) >= 0.6 || Math.abs(dz) >= 0.6) return;
  let m = Math.max(Math.abs(dx), Math.abs(dz));
  if (m < 0.01) { dx = 0.01; m = 0.01; }
  const s = Math.sqrt(m), k = Math.min(1, 1 / s) * 0.05 / s;
  if (!a.frozen && !a.remote) { a.vel.x -= dx * k; a.vel.z -= dz * k; }
  if (!b.frozen && !b.remote) { b.vel.x += dx * k; b.vel.z += dz * k; }
}

export function lookDir(yaw, pitch) {
  const c = Math.cos(pitch);
  return { x: -Math.sin(yaw) * c, y: Math.sin(pitch), z: -Math.cos(yaw) * c };
}

// Distance along a ray to a box, or null.
export function rayBox(o, d, x0, y0, z0, x1, y1, z1, max) {
  let t0 = 0, t1 = max;
  for (const [oo, dd, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
    if (Math.abs(dd) < 1e-9) { if (oo < a || oo > b) return null; continue; }
    let n = (a - oo) / dd, f = (b - oo) / dd;
    if (n > f) [n, f] = [f, n];
    t0 = Math.max(t0, n); t1 = Math.min(t1, f);
    if (t0 > t1) return null;
  }
  return t0;
}
export function rayFighter(o, d, f, max, grow = 0.1) {
  const h = f.sneaking ? SNEAK_HEIGHT : HEIGHT, p = f.pos, w = HALF_W + grow;
  return rayBox(o, d, p.x - w, p.y - grow * 0.5, p.z - w, p.x + w, p.y + h + grow, p.z + w, max);
}

// Pitch needed to land a projectile at (horizontal distance, height difference). null if out of reach.
export function solvePitch(speed, gravity, drag, dist, dy) {
  const miss = pitch => {
    let x = 0, y = 0, vx = Math.cos(pitch) * speed, vy = Math.sin(pitch) * speed;
    for (let i = 0; i < 120; i++) {
      const nx = x + vx, ny = y + vy;
      if (nx >= dist) { const k = (dist - x) / (vx || 1e-6); return y + vy * k - dy; }
      x = nx; y = ny; vx *= drag; vy = vy * drag - gravity;
      if (vx < 1e-4) break;
    }
    return -1e3;
  };
  let lo = -1.4, hi = 0.75;
  if (miss(hi) < 0) return null;
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (miss(m) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
