// Bot brains. A brain only fills in fighter.input, yaw and pitch, so bots obey the same physics and rules as players.

import { lookDir, rayFighter, solvePitch } from './physics.js';
import { ITEMS, BOT_TYPES } from './data.js';
import { isTile, isPlaced } from './world.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const PROJ_SPEED = { bow: [3, 0.05, 0.99], bomb: [1.0, 0.045, 0.985], pebble: [1.5, 0.03, 0.99], gust: [1.4, 0.012, 0.99], venomflask: [0.9, 0.05, 0.99] };

export class BotBrain {
  constructor(f, match) {
    this.f = f; this.m = match; this.p = BOT_TYPES[f.type] || BOT_TYPES.strafer;
    this.t = Math.floor(Math.random() * 100);
    this.reset();
  }
  reset() {
    this.hist = []; this.path = null; this.pathT = 0; this.strafe = Math.random() < 0.5 ? 1 : -1; this.strafeT = 20;
    this.noise = { x: 0, y: 0, tx: 0, ty: 0, t: 0 }; this.hold = 0; this.wtap = 0; this.back = 0; this.bowT = 0; this.eatT = 0;
    this.blockT = 0; this.feintT = 0; this.throwCd = 20; this.dir = Math.random() * 6.28; this.dirT = 0; this.target = null; this.stuckT = 0; this.flaskT = 0; this.bridgeCd = 0;
    this.rest = 0; this.swapCd = 0; this.bowCd = 10 + Math.random() * 40; this.lastPos = null;
  }
  get s() { // current skill, 0..1
    let s = this.f.skill;
    if (this.p.rage) s = clamp(s - 0.12 + (1 - this.f.hp / 20) * (0.14 + 0.18 * s), 0, 1);
    return s;
  }
  get slow() { return this.f.kind === 'bot' && this.m.ease ? this.m.ease.slow : 0; } // how much this bot holds back, for the player's sake

  // ---------------------------------------------------------- entry point
  think() {
    const f = this.f, inp = f.input, m = this.m;
    inp.f = inp.s = 0; inp.jump = inp.sprint = inp.sneak = inp.use = inp.attackHeld = false; inp.attack = 0;
    this.t++;
    this.pickTarget();
    const tg = this.target;
    if (!tg) { f.yaw += 0.02; f.pitch *= 0.9; return; }
    // what the bot "sees": where the target was a few ticks ago, carried forward
    const s = this.s, delay = Math.round(lerp(9, 2, s) + 2 * Math.min(1, this.slow));
    this.hist.push({ x: tg.pos.x, y: tg.pos.y, z: tg.pos.z, vx: tg.pos.x - tg.prev.x, vy: tg.pos.y - tg.prev.y, vz: tg.pos.z - tg.prev.z, id: tg.id });
    if (this.hist.length > 12) this.hist.shift();
    const h = this.hist[Math.max(0, this.hist.length - 1 - delay)], k = delay * lerp(0.35, 0.95, s);
    const seen = h.id === tg.id ? { x: h.x + h.vx * k, y: h.y, z: h.z + h.vz * k, vx: h.vx, vy: h.vy, vz: h.vz } : { ...tg.pos, vx: 0, vy: 0, vz: 0 };
    this.tickNoise(s);

    if (m.state !== 'play') { this.aim(seen.x, seen.y + 1.3 * tg.scale, seen.z, 0.15); return; }
    if (m.potato && m.potato.f !== f) { this.flee(seen); return; }
    // now and then it stops to think, which is the moment to strike
    if (this.rest > 0) { this.rest--; this.aim(seen.x, seen.y + 1.2 * tg.scale, seen.z, 0.4); return; }
    if (this.slow && f.onGround && m.modeKey !== 'crumble' && Math.random() < 0.014 * this.slow) this.rest = 8 + Math.random() * 12;
    if (m.training) { this.training(seen, tg); return; }
    if (m.modeKey === 'crumble') { this.crumble(seen, tg); return; }
    if (m.modeKey === 'skybridge') { this.bridge(seen, tg); return; }
    this.fight(seen, tg);
  }
  pickTarget() {
    const f = this.f, en = this.m.enemies(f);
    if (!en.length) { this.target = null; return; }
    if (this.target && (this.target.dead || this.t % 25 === 0)) this.target = null;
    if (!this.target) {
      let best = null, bs = 1e9;
      for (const e of en) {
        let d = Math.hypot(e.pos.x - f.pos.x, e.pos.z - f.pos.z) + Math.random() * 3;
        if (f.lastHitBy === e && f.lastHitT < 60) d -= 5;
        if (e === this.m.me && this.m.ease && en.length > 1) d += this.m.ease.shy;
        if (d < bs) { bs = d; best = e; }
      }
      this.target = best;
    }
  }
  tickNoise(s) {
    const n = this.noise;
    if (--n.t <= 0) { n.t = 4 + Math.random() * 10; const e = (lerp(0.3, 0.02, s) + 0.06 * this.slow) * (this.target && this.target.sprinting ? 1.2 : 1); n.tx = (Math.random() - 0.5) * 2 * e; n.ty = (Math.random() - 0.5) * 1.4 * e; }
    n.x += (n.tx - n.x) * 0.3; n.y += (n.ty - n.y) * 0.3;
  }

  // ---------------------------------------------------------- aiming
  aim(x, y, z, speedMul = 1, pitchOverride = null) {
    const f = this.f, e = f.eye();
    const dx = x - e.x, dy = y - e.y, dz = z - e.z, h = Math.hypot(dx, dz);
    const ty = Math.atan2(-dx, -dz) + this.noise.x, tp = (pitchOverride ?? Math.atan2(dy, h)) + this.noise.y * (pitchOverride != null ? 0.35 : 1);
    const max = lerp(0.16, 0.75, this.s) * speedMul;
    f.yaw += clamp(wrap(ty - f.yaw) * 0.65, -max, max);
    f.pitch = clamp(f.pitch + clamp((tp - f.pitch) * 0.65, -max, max), -1.55, 1.55);
    return Math.abs(wrap(ty - f.yaw)) + Math.abs(tp - f.pitch);
  }
  onTarget(reach, tg) {
    const f = this.f, o = f.eye(), d = lookDir(f.yaw, f.pitch);
    const t = rayFighter(o, d, tg, reach);
    if (t == null) return false;
    const wall = this.m.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, t, true);
    return !wall;
  }
  // turn a world direction into forward / sideways keys
  go(wx, wz, sprint = true) {
    const f = this.f, inp = f.input, l = Math.hypot(wx, wz);
    if (l < 0.05) return;
    const s = Math.sin(f.yaw), c = Math.cos(f.yaw);
    let fw = (-s * wx - c * wz) / l, sd = (c * wx - s * wz) / l;
    const m = Math.min(1, l); // eight-way keys like a keyboard
    inp.f = Math.abs(fw) > 0.38 ? Math.sign(fw) * m : 0;
    inp.s = Math.abs(sd) > 0.38 ? Math.sign(sd) * m : 0;
    inp.sprint = sprint && inp.f > 0.6;
  }

  // ---------------------------------------------------------- safe walking
  // Adjusts a wanted direction so the bot does not run off an edge or into a wall.
  steer(wx, wz, care = null) {
    const f = this.f, w = this.m.world, l = Math.hypot(wx, wz);
    if (l < 0.05) return [0, 0];
    let x = wx / l, z = wz / l;
    const careful = care ?? lerp(0.55, 1, this.s);
    if (this.m.map.voidY > 0 && f.onGround) {
      const safe = (dx, dz) => {
        for (const r of [0.55, 1.0 + Math.hypot(f.vel.x, f.vel.z) * 3]) if (!w.groundBelow(f.pos.x + dx * r, f.pos.y, f.pos.z + dz * r, 3)) return false;
        return true;
      };
      if (!safe(x, z) && Math.random() < careful) {
        let best = null, bs = -9;
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6, dx = Math.sin(a), dz = Math.cos(a);
          if (!safe(dx, dz)) continue;
          const sc = dx * x + dz * z;
          if (sc > bs) { bs = sc; best = [dx, dz]; }
        }
        if (!best) { // nowhere is clearly safe: head for the middle
          const c = this.m.map.center; best = [c[0] - f.pos.x, c[2] - f.pos.z];
          const bl = Math.hypot(best[0], best[1]) || 1; best[0] /= bl; best[1] /= bl;
        }
        x = best[0]; z = best[1];
        if (bs < -0.2) f.input.sneak = this.s > 0.5 && !w.groundBelow(f.pos.x + f.vel.x * 6, f.pos.y, f.pos.z + f.vel.z * 6, 3);
      }
    }
    // jump up one-block steps
    if (f.onGround && (f.hitWall || this.needsJump(x, z))) f.input.jump = true;
    return [x * l, z * l];
  }
  needsJump(x, z) {
    const f = this.f, w = this.m.world, bx = Math.floor(f.pos.x + x * 0.8), bz = Math.floor(f.pos.z + z * 0.8);
    const y = w.standY(bx, bz, f.pos.y, 1.3, 1);
    return y != null && y - f.pos.y > 0.6;
  }
  // Direction to walk to reach a point, using path finding when something is in the way.
  toward(x, y, z) {
    const f = this.f, w = this.m.world;
    if (this.pathT > 0) this.pathT--;
    if (Math.hypot(x - f.pos.x, z - f.pos.z) < 1.2 || w.walkable(f.pos.x, f.pos.y, f.pos.z, x, z)) { this.path = null; return [x - f.pos.x, z - f.pos.z]; }
    const goal = Math.floor(x) + ',' + Math.floor(z);
    if (!this.path || this.pathT <= 0 || (this.pathGoal !== goal && this.pathT < 8)) {
      this.path = w.path(f.pos.x, f.pos.y, f.pos.z, x, y, z); this.pathT = 14; this.pathGoal = goal;
    }
    const p = this.path;
    if (!p || !p.length) return [x - f.pos.x, z - f.pos.z];
    if (this.t % 10 === 0) { const q = this.lastPos, moved = q ? Math.hypot(q.x - f.pos.x, q.z - f.pos.z) : 9; this.lastPos = { x: f.pos.x, z: f.pos.z }; this.stuckT = moved < 0.25 ? 14 : Math.max(0, this.stuckT - 10); }
    if (this.stuckT > 0) { const a = this.t * 0.35; return [x - f.pos.x + Math.sin(a) * 6, z - f.pos.z + Math.cos(a) * 6]; } // wedged: wriggle free
    while (p.length > 1 && Math.hypot(p[0].x - f.pos.x, p[0].z - f.pos.z) < 0.55) p.shift();
    if (p.length > 2 && w.walkable(f.pos.x, f.pos.y, f.pos.z, p[1].x, p[1].z)) p.shift();
    return [p[0].x - f.pos.x, p[0].z - f.pos.z];
  }

  // ---------------------------------------------------------- items
  select(id) {
    const i = this.f.slotOf(id);
    if (i < 0) return false;
    if (this.f.sel !== i) { this.f.input.sel = i; return false; }
    return true;
  }
  meleeId() {
    const f = this.f;
    if (f.has('axe') && f.has('blade')) {
      const tg = this.target;
      if (this.swapCd > 0) { this.swapCd--; return this.want || 'blade'; }
      this.want = tg && tg.blocking && this.s > 0.25 ? 'axe' : this.s < 0.25 && Math.random() < 0.3 ? 'axe' : 'blade';
      this.swapCd = 12 + Math.round(lerp(14, 0, this.s));
      return this.want;
    }
    return f.has('blade') ? 'blade' : f.has('paddle') ? 'paddle' : f.has('axe') ? 'axe' : null;
  }
  wantsFood(dist) {
    const f = this.f;
    if (!f.has('sunfruit')) return false;
    const lim = this.p.rush ? 6 : this.p.rage ? 5 : 8 + this.p.caution * 3;
    return f.hp < lim && (dist > lerp(3, 4.5, this.s) || f.hp < 5);
  }

  // ---------------------------------------------------------- training arena
  training(seen, tg) {
    const f = this.f, b = this.m.training.behavior;
    f.skill = this.m.training.skill;
    if (b === 'still') { this.aim(seen.x, seen.y + 1.4, seen.z, 0.4); return; }
    if (b === 'walk') {
      this.aim(seen.x, seen.y + 1.4, seen.z, 0.5);
      if (--this.strafeT <= 0) { this.strafe = -this.strafe; this.strafeT = 15 + Math.random() * 25; }
      const dx = seen.x - f.pos.x, dz = seen.z - f.pos.z, d = Math.hypot(dx, dz) || 1, k = d > 6 ? 0.8 : d < 3 ? -0.6 : 0;
      this.go(dx / d * k - dz / d * this.strafe, dz / d * k + dx / d * this.strafe, false);
      return;
    }
    this.fight(seen, tg);
  }

  // ---------------------------------------------------------- general fighting
  fight(seen, tg) {
    const f = this.f, inp = f.input, m = this.m, s = this.s, p = this.p, w = m.world;
    const dx = seen.x - f.pos.x, dy = seen.y - f.pos.y, dz = seen.z - f.pos.z, dist = Math.hypot(dx, dz) || 0.01;
    const ux = dx / dist, uz = dz / dist;
    const see = w.canSee(f.pos.x, f.eyeY, f.pos.z, tg.pos.x, tg.pos.y + 1.2 * tg.scale, tg.pos.z);
    if (--this.strafeT <= 0) { this.strafeT = lerp(45, 14, s) + Math.random() * 20; this.strafe = Math.random() < 0.65 ? -this.strafe : this.strafe; }
    if (this.throwCd > 0) this.throwCd--;
    if (this.bowCd > 0) this.bowCd--;

    // --- keep clear of live bombs
    for (const b of m.projectiles) if (b.kind === 'bomb' && b.age > lerp(30, 8, s) && Math.hypot(b.pos.x - f.pos.x, b.pos.z - f.pos.z) < 3.4) {
      this.aim(seen.x, seen.y + 1, seen.z);
      const [ax, az] = this.steer(f.pos.x - b.pos.x, f.pos.z - b.pos.z);
      this.go(ax, az); this.throwBomb(seen, dist, dy, see);
      return;
    }
    // --- shockwaves: hop over them
    for (const g of m.rings) if (g.owner.team !== f.team && f.onGround) { const d = Math.hypot(f.pos.x - g.x, f.pos.z - g.z) - g.r; if (d > 0 && d < g.speed * 5.5 && Math.random() < lerp(0.05, 0.75, s)) inp.jump = true; }
    // --- crates
    if (m.crates.length && dist > 3.2) {
      let best = null, bd = 13;
      for (const c of m.crates) { const d = Math.hypot(c.x - f.pos.x, c.z - f.pos.z); if (d < bd && d < Math.hypot(c.x - tg.pos.x, c.z - tg.pos.z) + 3) { bd = d; best = c; } }
      if (best && (s > 0.15 || this.t % 120 < 60)) {
        const [ax, az] = this.toward(best.x, best.y, best.z); this.aim(best.x, best.y + 1, best.z);
        const [gx, gz] = this.steer(ax, az); this.go(gx, gz); return;
      }
    }
    // --- healing
    const canEat = f.has('sunfruit') && (this.eatT > 0 || this.wantsFood(dist));
    if (canEat && this.fleeing(dist)) {
      this.eatT = this.eatT > 0 ? this.eatT - 1 : 45;
      if (this.select('sunfruit')) inp.use = true;
      this.aim(seen.x, seen.y + 1.2, seen.z);
      const [ax, az] = this.steer(-ux + -uz * this.strafe * 0.7, -uz + ux * this.strafe * 0.7);
      this.go(ax, az); if (f.hitWall) this.strafe = -this.strafe;
      return;
    }
    this.eatT = 0;
    if (f.has('healflask') && (this.flaskT > 0 || f.hp < lerp(6, 11, s))) { if (this.heal(seen, ux, uz, dist)) return; }
    if (f.has('swiftflask') && f.speedT === 0 && dist > 5 && Math.random() < 0.02 + s * 0.05) this.wantSwift = true;
    if (this.wantSwift) {
      if (!f.has('swiftflask')) this.wantSwift = false;
      else { if (this.select('swiftflask') && f.pitch < -1) { inp.use = true; this.wantSwift = false; } this.aim(f.pos.x + ux * 0.2, f.pos.y, f.pos.z + uz * 0.2); this.go(ux, uz); return; }
    }
    // --- ranged
    if (f.has('bomb')) { this.bombFight(seen, tg, dist, dy, ux, uz, see); return; }
    const onlyBow = f.has('bow') && !this.meleeId();
    if (onlyBow || (f.has('bow') && see && (this.bowT > 0 || (this.bowCd <= 0 && dist > (p.kite ? 6 : 10) && dist < 34 && !p.rush)))) {
      if (onlyBow || dist > 4.5) { this.bow(seen, tg, dist, dy, ux, uz, see, onlyBow); return; }
    }
    this.bowT = 0;
    if (f.has('venomflask') && see && dist > 3.5 && dist < 9 && this.throwCd <= 0 && Math.random() < 0.03 + s * 0.05) this.venom = true;
    if (this.venom) {
      if (!f.has('venomflask') || dist > 11) this.venom = false;
      else if (this.select('venomflask')) {
        const pi = solvePitch(...PROJ_SPEED.venomflask, dist, dy - 1.2);
        const e = this.aim(seen.x, seen.y, seen.z, 1, pi ?? 0.4);
        if (e < 0.2 && pi != null && f.useCd === 0) { inp.use = true; this.venom = false; this.throwCd = 60; }
        this.go(ux, uz); return;
      } else return;
    }
    // --- gust orbs (Ring Out)
    if (f.has('gust') && m.modeKey === 'ringout' && this.ringGust(seen, tg, dist, dy, see)) return;

    this.melee(seen, tg, dist, dy, ux, uz, see);
  }
  flee(seen) { // somebody else has the hot bomb
    const f = this.f, dx = f.pos.x - seen.x, dz = f.pos.z - seen.z, d = Math.hypot(dx, dz) || 1, c = this.m.map.center;
    if (--this.strafeT <= 0) { this.strafeT = 20 + Math.random() * 20; this.strafe = -this.strafe; }
    const far = Math.hypot(f.pos.x - c[0], f.pos.z - c[2]) / this.m.map.radius;
    let wx = dx / d - dz / d * this.strafe * 0.8, wz = dz / d + dx / d * this.strafe * 0.8;
    if (far > 0.7) { wx += (c[0] - f.pos.x) / this.m.map.radius * 2; wz += (c[2] - f.pos.z) / this.m.map.radius * 2; }
    const [gx, gz] = this.steer(wx, wz);
    this.aim(f.pos.x + wx * 5, f.pos.y + 1.4, f.pos.z + wz * 5); this.go(gx, gz);
    if (f.onGround && Math.random() < 0.06) f.input.jump = true;
  }
  fleeing(dist) { return dist > 1.5 || this.f.hp < 4; }

  heal(seen, ux, uz, dist) {
    const f = this.f, inp = f.input;
    if (this.flaskT <= 0) this.flaskT = 26 + Math.round(lerp(14, 0, this.s));
    this.flaskT--;
    const [ax, az] = this.steer(-ux + uz * this.strafe * 0.5, -uz - ux * this.strafe * 0.5);
    if (this.select('healflask')) {
      // look at a spot just ahead of where it is running
      f.yaw += clamp(wrap(Math.atan2(-ax, -az) - f.yaw), -0.6, 0.6);
      f.pitch += clamp(-1.35 - f.pitch, -0.5, 0.5);
      if (f.pitch < -1.15 && f.useCd === 0 && this.flaskT < 22) { inp.use = true; if (f.hp > 13) this.flaskT = 0; }
    }
    this.go(ax, az);
    if (f.hp > 14.5) this.flaskT = 0;
    return true;
  }

  melee(seen, tg, dist, dy, ux, uz, see) {
    const f = this.f, inp = f.input, m = this.m, s = this.s, p = this.p;
    const id = this.meleeId();
    if (id) this.select(id);
    const info = f.heldInfo(), cd = info && info.cd ? info.cd : 12;
    const aimY = seen.y + lerp(1.1, 1.35, s) * tg.scale + (dy > 0.6 ? -0.3 : 0);
    this.aim(seen.x, aimY, seen.z);

    // walking
    let wx = 0, wz = 0;
    const want = p.dist * (0.55 + 0.45 * f.scale) + (tg.blocking ? 0.4 : 0) + (tg.scale > 1.2 ? (tg.scale - 1) * 0.3 : 0);
    if (this.back > 0) { this.back--; wx -= ux; wz -= uz; } else if (dist > want + 0.35 || !see) {
      const [ax, az] = dist > 3.5 || !see || Math.abs(dy) > 1 ? this.toward(seen.x, seen.y, seen.z) : [ux, uz];
      const l = Math.hypot(ax, az) || 1; wx += ax / l; wz += az / l;
    } else if (dist < want - 0.9) { wx -= ux * 0.8; wz -= uz * 0.8; } else if (!p.counter) { wx += ux * 0.6; wz += uz * 0.6; }
    if (this.wtap > 0) { this.wtap--; wx -= ux * 1.2; wz -= uz * 1.2; }
    if (dist < 6 && see) {
      const st = p.strafe * lerp(0.35, 1.1, s) * this.strafe;
      wx += -uz * st; wz += ux * st;
      if (f.hitWall) this.strafe = -this.strafe;
    } else if (f.hitWall && this.t % 7 === 0) { wx += -uz * this.strafe; wz += ux * this.strafe; }
    if (p.feint && --this.feintT <= 0 && dist < 5) { this.feintT = 25 + Math.random() * 40; if (Math.random() < 0.5) this.back = 6; this.strafe = -this.strafe; }
    if (p.counter && tg.atkT > cd * 0.8 && dist < 3.6 && tg.sprinting) this.back = Math.max(this.back, 2);

    // Ring Out: stay on the inside
    if (m.modeKey === 'ringout') {
      const c = m.map.center, r = Math.hypot(f.pos.x - c[0], f.pos.z - c[2]), hole = m.map.hole || 0;
      const k = clamp((r - (hole ? 6 : 2.5)) / 5, -0.3, 1) * lerp(0.4, 1.6, s);
      if (r > 0.5) { wx += (c[0] - f.pos.x) / r * k; wz += (c[2] - f.pos.z) / r * k; }
    }
    const [gx, gz] = this.steer(wx, wz);
    this.go(gx, gz);
    if (this.wtap > 0 || this.back > 0) inp.sprint = false;

    // jumping for criticals
    const charge = Math.min(1, (f.atkT + 0.5) / cd);
    const edgy = m.map.voidY > 0 && !m.world.groundBelow(f.pos.x + f.vel.x * 12, f.pos.y, f.pos.z + f.vel.z * 12, 3);
    if (f.onGround && dist < 4 && charge > 0.55 && !edgy && Math.random() < p.jump * lerp(0.05, 0.28, s)) { inp.jump = true; }
    else if (f.onGround && dist > 7 && s > 0.35 && !edgy && Math.random() < 0.12) inp.jump = true; // sprint jumping to close in
    if (f.fallDist > 0 && !f.onGround && s > 0.5 && p.jump > 0.1 && charge > 0.8) inp.sprint = false;

    // shield
    if (f.offhand === 'shield' && f.shieldCd === 0) {
      const threat = dist < 3.8 && tg.atkT > 8 && !tg.usingItem();
      const arrow = m.projectiles.some(q => q.owner !== f && q.kind === 'arrow' && !q.stuck && Math.hypot(q.pos.x - f.pos.x, q.pos.z - f.pos.z) < 8);
      const ready = charge > 0.92 && dist < 3.2 && !p.counter;
      if (this.blockT > 0) this.blockT--;
      else if ((threat && !ready && Math.random() < lerp(0.03, 0.22, s) * (p.counter ? 2 : 1)) || (arrow && Math.random() < s * 0.5)) this.blockT = 8 + Math.random() * 14;
      if (this.blockT > 0) { inp.use = true; if (charge >= 1 && dist < 3 && Math.random() < lerp(0.04, 0.16, s)) this.blockT = 0; return; }
    }

    // swinging
    const reach = lerp(2.5, 3.08, s) * (0.55 + 0.45 * f.scale);
    if (this.hold > 0) this.hold--;
    if (this.hold <= 0 && see && this.onTarget(reach, tg)) {
      const falling = f.fallDist > 0 && !f.onGround;
      let need = lerp(0.55, 0.98, s);
      if (p.counter && tg.atkT > 10 && Math.random() < 0.6 && f.atkT < cd * 2) need = 1.2; // waits for a miss
      const goingUp = !f.onGround && f.vel.y > 0 && p.jump > 0.2 && s > 0.45;
      if (charge >= need && !(goingUp && !falling && Math.random() < 0.7)) {
        inp.attack = 1;
        this.hold = Math.floor(Math.random() * lerp(12, 2, s) + this.slow * (5 + Math.random() * 11));
        if (s > 0.4 && Math.random() < s) this.wtap = 2 + Math.floor(Math.random() * 2);
        if (p.kite && Math.random() < 0.7) this.back = 12 + Math.random() * 8;
        if (Math.random() < 0.25) this.strafe = -this.strafe;
      }
    } else if (dist < 4.2 && s < 0.35 && charge > 0.9 && Math.random() < 0.06) inp.attack = 1; // beginners swing at air
  }

  bow(seen, tg, dist, dy, ux, uz, see, only) {
    const f = this.f, inp = f.input, s = this.s, p = this.p;
    if (!this.select('bow')) { this.bowT = 1; return; }
    const spd = PROJ_SPEED.bow, flight = dist / 2.75;
    const lead = lerp(0.1, 1, s);
    const ax = seen.x + seen.vx * flight * lead, az = seen.z + seen.vz * flight * lead, d2 = Math.hypot(ax - f.pos.x, az - f.pos.z);
    const ty = seen.y + 1.1 * tg.scale, pi = solvePitch(...spd, d2, ty - (f.eyeY - 0.12));
    const err = this.aim(ax, ty, az, 0.8, pi ?? 0.3);
    if (see && pi != null) { inp.use = true; this.bowT++; } else if (f.useKind === 'bow') { inp.use = this.bowT++ < 80; }
    const ready = f.useT >= lerp(24, 20, s) + 14 * this.slow;
    if (f.useKind === 'bow' && ready && see && (err < lerp(0.2, 0.05, s) || f.useT > 45 + 14 * this.slow)) {
      inp.use = false; this.bowT = 0;
      if (!only) this.bowCd = (p.kite ? 20 + Math.random() * 30 : 80 + Math.random() * 100) * (1 + this.slow);
    }
    // movement: keep distance, sidestep, take cover
    let wx = 0, wz = 0;
    const want = only ? (p.rush ? 9 : p.kite ? 18 : 13) : 12;
    if (!see) { const [a, b] = this.toward(seen.x, seen.y, seen.z); const l = Math.hypot(a, b) || 1; wx = a / l; wz = b / l; } else {
      if (dist > want + 4) { const [a, b] = this.toward(seen.x, seen.y, seen.z); const l = Math.hypot(a, b) || 1; wx += a / l * 0.8; wz += b / l * 0.8; } else if (dist < want - 4) { wx -= ux * 0.8; wz -= uz * 0.8; }
      wx += -uz * this.strafe * lerp(0.4, 1.1, s); wz += ux * this.strafe * lerp(0.4, 1.1, s);
      if (f.hitWall && this.t % 5 === 0) this.strafe = -this.strafe;
    }
    const [gx, gz] = this.steer(wx, wz);
    this.go(gx, gz);
    if (f.onGround && s > 0.4 && Math.random() < 0.02 + 0.03 * s && see) inp.jump = true;
  }

  throwBomb(seen, dist, dy, see) {
    const f = this.f;
    if (!f.has('bomb') || !see || this.throwCd > 0) return;
    const lead = lerp(0, 0.9, this.s) * dist / 0.85;
    const ax = seen.x + seen.vx * lead, az = seen.z + seen.vz * lead, d2 = Math.hypot(ax - f.pos.x, az - f.pos.z);
    const pi = solvePitch(...PROJ_SPEED.bomb, Math.max(1, d2 - 0.4), seen.y + 0.3 - f.eyeY);
    if (pi == null) return;
    const err = this.aim(ax, seen.y, az, 1, pi);
    if (err < lerp(0.3, 0.1, this.s) && f.useCd === 0 && d2 > 2.5) { f.input.use = true; this.throwCd = Math.round((lerp(44, 12, this.s) + Math.random() * 16) * (1 + this.slow)); }
  }
  bombFight(seen, tg, dist, dy, ux, uz, see) {
    const f = this.f, s = this.s, inp = f.input;
    this.select('bomb');
    let wx = 0, wz = 0;
    const want = this.p.rush ? 6 : this.p.kite ? 13 : 9;
    if (!see || dist > want + 2) { const [a, b] = this.toward(seen.x, seen.y, seen.z); const l = Math.hypot(a, b) || 1; wx += a / l; wz += b / l; } else if (dist < want - 2) { wx -= ux; wz -= uz; }
    wx += -uz * this.strafe * lerp(0.5, 1.2, s); wz += ux * this.strafe * lerp(0.5, 1.2, s);
    if (f.hitWall && this.t % 5 === 0) this.strafe = -this.strafe;
    if (see && this.throwCd <= 4) this.throwBomb(seen, dist, dy, see); else this.aim(seen.x, seen.y + 1, seen.z);
    const [gx, gz] = this.steer(wx, wz);
    this.go(gx, gz);
    if (f.onGround && Math.random() < 0.03) inp.jump = true;
  }
  ringGust(seen, tg, dist, dy, see) {
    const f = this.f, c = this.m.map.center, r = Math.hypot(f.pos.x - c[0], f.pos.z - c[2]), tr = Math.hypot(tg.pos.x - c[0], tg.pos.z - c[2]);
    // save itself: falling over the edge, blast back toward the platform
    if (this.throwCd <= 0 && see && dist > 2.5 && dist < 9 && tr > this.m.map.radius * 0.5 && Math.random() < 0.02 + this.s * 0.07) this.gustT = 14;
    if (!(this.gustT > 0)) return false;
    this.gustT--;
    if (!this.select('gust')) return true;
    // land it on the inner side of the target so the push is outward
    const ix = tg.pos.x + (c[0] - tg.pos.x) / (tr || 1) * 0.9, iz = tg.pos.z + (c[2] - tg.pos.z) / (tr || 1) * 0.9, d2 = Math.hypot(ix - f.pos.x, iz - f.pos.z);
    const pi = solvePitch(...PROJ_SPEED.gust, d2, seen.y + 0.1 - f.eyeY);
    const err = this.aim(ix, seen.y, iz, 1, pi ?? -0.2);
    if (err < lerp(0.25, 0.1, this.s) && f.useCd === 0) { f.input.use = true; this.gustT = 0; this.throwCd = 50 + lerp(60, 0, this.s) + 60 * this.slow; }
    const [gx, gz] = this.steer(c[0] - f.pos.x, c[2] - f.pos.z);
    if (r > 2) this.go(gx * 0.8, gz * 0.8);
    return true;
  }

  // ---------------------------------------------------------- Crumble
  crumble(seen, tg) {
    const f = this.f, inp = f.input, w = this.m.world, s = this.s;
    if (this.throwCd > 0) this.throwCd--;
    // pick the neighbouring tile that leaves the most floor to run on
    if (--this.dirT <= 0 || !this.safeAhead(this.dir, 1.0)) {
      this.dirT = 3 + Math.random() * lerp(16, 3, s);
      const y = Math.floor(f.pos.y - 0.05), open = (x, z) => { const id = w.get(x, y, z); return isTile(id) && id !== 32; };
      const area = (x0, z0) => { // size of the connected floor from here, up to 50 tiles
        const seenSet = new Set([x0 + z0 * 100]), q = [[x0, z0]];
        for (let i = 0; i < q.length && q.length < 50; i++) for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const x = q[i][0] + ox, z = q[i][1] + oz, k = x + z * 100;
          if (!seenSet.has(k) && open(x, z)) { seenSet.add(k); q.push([x, z]); }
        }
        return q.length;
      };
      let best = -1e9, ba = this.dir;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, at = r => [Math.floor(f.pos.x + Math.sin(a) * r), Math.floor(f.pos.z + Math.cos(a) * r)];
        let sc = (Math.random() - 0.5) * lerp(26, 0.5, s);
        const c1 = at(1.05), c2 = at(2.1), c3 = at(3.1);
        if (open(...c1)) sc += area(...c1) * lerp(0, 0.3, s) + (open(...c2) ? 3 : 0) + (open(...c3) ? 1.2 : 0);
        else if (open(...c2)) sc += area(...c2) * lerp(0, 0.3, s) - 4;
        else if (open(...c3)) sc += area(...c3) * lerp(0, 0.3, s) - 8;
        else sc -= 30;
        for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(c1[0] + ox, c1[1] + oz)) sc += 0.4;
        sc += Math.cos(a - this.dir) * 0.8;
        if (sc > best) { best = sc; ba = a; }
      }
      this.dir = ba;
    }
    const dx = seen.x - f.pos.x, dz = seen.z - f.pos.z, dist = Math.hypot(dx, dz);
    const see = w.canSee(f.pos.x, f.eyeY, f.pos.z, tg.pos.x, tg.pos.y + 1, tg.pos.z);
    const shoot = see && dist < 14 && dist > 1.5 && f.has('pebble') && this.throwCd <= 0 && s > 0.1;
    if (shoot) {
      this.select('pebble');
      const fl = dist / 1.4, ax = seen.x + seen.vx * fl * s, az = seen.z + seen.vz * fl * s;
      const pi = solvePitch(...PROJ_SPEED.pebble, Math.hypot(ax - f.pos.x, az - f.pos.z), seen.y + 0.9 - f.eyeY);
      const err = this.aim(ax, seen.y + 1, az, 1, pi ?? 0);
      if (err < lerp(0.3, 0.08, s) && pi != null && f.useCd === 0) { inp.use = true; this.throwCd = Math.round(lerp(50, 10, s) * (1 + this.slow)); }
    } else {
      f.yaw += clamp(wrap(this.dir + Math.PI - f.yaw), -0.5, 0.5); f.pitch *= 0.8;
    }
    const gap = !this.safeAhead(this.dir, 0.8);
    this.go(Math.sin(this.dir), Math.cos(this.dir), gap || s < 0.3); // skilled bots walk, which uses up less floor
    if (f.onGround && gap) inp.jump = true;
  }
  safeAhead(a, r) {
    const f = this.f, x = Math.floor(f.pos.x + Math.sin(a) * r), z = Math.floor(f.pos.z + Math.cos(a) * r), y = Math.floor(f.pos.y - 0.05), id = this.m.world.get(x, y, z);
    return isTile(id) && id !== 32;
  }

  // ---------------------------------------------------------- Skybridge
  bridge(seen, tg) {
    const f = this.f, inp = f.input, m = this.m, w = m.world, s = this.s, lane = m.map.lane;
    const side = m.spawnIndex(m.idx(f)), sign = side === 0 ? 1 : -1;
    const goal = m.map.goals[1 - side], mine = m.map.goals[side];
    const dx = seen.x - f.pos.x, dy = seen.y - f.pos.y, dz = seen.z - f.pos.z, dist = Math.hypot(dx, dz) || 0.01, ux = dx / dist, uz = dz / dist;
    if (--this.strafeT <= 0) { this.strafeT = 25 + Math.random() * 20; this.strafe = -this.strafe; }
    if (this.bridgeCd > 0) this.bridgeCd--;
    const toGoal = Math.hypot(goal.cx - f.pos.x, goal.cz - f.pos.z);
    const theyNear = Math.hypot(mine.cx - tg.pos.x, mine.cz - tg.pos.z), iNear = toGoal;
    const see = !tg.dead && w.canSee(f.pos.x, f.eyeY, f.pos.z, tg.pos.x, tg.pos.y + 1.2, tg.pos.z);
    const overlap = f.onGround ? f.pos.y : f.pos.y + 1;

    // fight when somebody is close, unless it is nearly at the goal
    const close = !tg.dead && dist < (this.p.rush ? 3.4 : 5) && Math.abs(dy) < 2.2 && see;
    const dash = toGoal < 13 && toGoal < theyNear * 0.7; // nearly there: run for it
    if (close && !(toGoal < 4 && dist > 1.2) && !(dash && this.s > 0.25 && this.t % 60 < 40)) {
      const narrow = !w.groundBelow(f.pos.x, f.pos.y, f.pos.z + 1.6, 2) || !w.groundBelow(f.pos.x, f.pos.y, f.pos.z - 1.6, 2);
      const keep = this.p;
      if (narrow) this.p = { ...keep, strafe: 0, jump: keep.jump * 0.4, dist: 1.8 };
      this.melee(seen, tg, dist, dy, ux, uz, see);
      this.p = keep;
      return;
    }
    // go home to defend when they are much closer to scoring
    if (!tg.dead && theyNear < 16 && iNear > 18 && s > 0.3 && !close) {
      const pth = w.walkable(f.pos.x, f.pos.y, f.pos.z, seen.x, seen.z) || w.path(f.pos.x, f.pos.y, f.pos.z, seen.x, seen.y, seen.z);
      if (pth) { this.walkTo(seen.x, seen.y, seen.z, seen); return; }
    }
    if (f.hp < 8 && f.has('sunfruit') && dist > 7) { if (this.select('sunfruit')) inp.use = true; this.aim(seen.x, seen.y + 1, seen.z); return; }

    // already a way across?
    if (this.t % 10 === 0 || this.routeOk === undefined) this.routeOk = !!w.path(f.pos.x, f.pos.y, f.pos.z, goal.cx, goal.y, goal.cz, 2600);
    if (this.routeOk) { this.walkTo(goal.cx, goal.y, goal.cz, null); return; }

    // otherwise build along the lane
    if (this.myLane === undefined) this.myLane = lane.z + Math.floor(Math.random() * 5) - 2;
    const z = this.myLane + 0.5, edge = side === 0 ? lane.edgeA + 1 : lane.edgeB;
    const past = (f.pos.x - edge) * sign; // how far beyond the island edge
    if (past < -0.95) { this.walkTo(edge - sign * 0.6, lane.y + 1, z, null); return; }
    if (!f.has('block')) { if (see && dist < 20 && f.has('bow')) this.bow(seen, tg, dist, dy, ux, uz, see, false); return; }
    this.select('block');
    const fx = Math.floor(f.pos.x), lead = f.pos.x + sign * 0.75, bx = Math.floor(lead);
    f.yaw += clamp(wrap((sign > 0 ? -Math.PI / 2 : Math.PI / 2) - f.yaw), -0.5, 0.5);
    f.pitch += clamp(-1.05 - f.pitch, -0.3, 0.3);
    const ahead = w.get(bx, lane.y, this.myLane), y = lane.y;
    const onLane = Math.abs(f.pos.z - z) < 0.35;
    if (!ahead && bx !== fx) {
      inp.sneak = true;
      if (this.bridgeCd <= 0 && w.get(bx - sign, y, this.myLane)) { if (m.placeAt(f, bx, y, this.myLane)) this.bridgeCd = Math.round(lerp(16, 5, s) + Math.random() * 3 + 8 * this.slow); }
      this.go(sign * 0.5, clamp(z - f.pos.z, -0.5, 0.5), false);
      if (!w.get(bx, y, this.myLane)) { inp.f = 0; inp.s = 0; }
    } else {
      inp.sneak = !ahead;
      this.go(sign, onLane ? 0 : (z - f.pos.z) * 2, false);
    }
    if (f.hitWall && f.onGround) inp.jump = true;
    if (f.pos.y < lane.y + 0.5) { this.myLane = undefined; }
  }
  walkTo(x, y, z, look) {
    const f = this.f;
    const [ax, az] = this.toward(x, y, z);
    const l = Math.hypot(ax, az) || 1;
    if (look) this.aim(look.x, look.y + 1.2, look.z);
    else { f.yaw += clamp(wrap(Math.atan2(-ax, -az) - f.yaw), -0.45, 0.45); f.pitch *= 0.8; }
    const goingDown = Math.hypot(x - f.pos.x, z - f.pos.z) < 3; // dropping into the goal on purpose
    const narrow = !this.m.world.groundBelow(f.pos.x, f.pos.y, f.pos.z + 1.2, 2) || !this.m.world.groundBelow(f.pos.x, f.pos.y, f.pos.z - 1.2, 2);
    if (goingDown) this.go(ax / l, az / l);
    else if (narrow) { if (f.onGround && this.needsJump(ax / l, az / l)) f.input.jump = true; this.go(ax / l, az / l, this.s > 0.5); if (f.onGround && !this.m.world.groundBelow(f.pos.x + ax / l * 0.5, f.pos.y, f.pos.z + az / l * 0.5, 3)) f.input.sneak = true; } else { const [gx, gz] = this.steer(ax / l, az / l); this.go(gx, gz); }
  }
}
