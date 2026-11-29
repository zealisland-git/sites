// Boss brains. Each boss telegraphs its big attacks: it stops, strikes a pose, and only then acts.

import { solvePitch } from './physics.js';
import { BOSSES } from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class BossBrain {
  constructor(f, match) { this.f = f; this.m = match; this.kind = f.boss; this.info = BOSSES[f.boss]; this.reset(); }
  reset() { this.st = 'walk'; this.t = 0; this.cd = 40; this.swipeCd = 20; this.hops = 0; this.strafe = 1; this.enraged = false; this.summonCd = 60; this.last = null; }
  get d() { return this.f.skill; }
  get pace() { return (1.3 - this.d * 0.5 + (this.m.ease ? 0.35 * this.m.ease.slow : 0)) * (this.enraged ? 0.68 : 1); } // waiting times are multiplied by this
  dmg(v) { return v; }

  think() {
    const f = this.f, m = this.m, inp = f.input;
    inp.f = inp.s = 0; inp.jump = inp.sprint = inp.sneak = inp.use = inp.attackHeld = false; inp.attack = 0;
    this.t++;
    const tg = m.enemies(f).filter(e => !e.minion)[0];
    if (!tg) { f.pose = 'idle'; return; }
    const dx = tg.pos.x - f.pos.x, dz = tg.pos.z - f.pos.z, dist = Math.hypot(dx, dz) || 0.01;
    if (m.state !== 'play') { this.face(dx, dz, 0.1); f.pose = 'idle'; return; }
    if (!this.enraged && f.hp < f.maxHp * 0.45) { this.enraged = true; f.enraged = true; m.emit('enrage', { f }); }
    if (f.stunT > 0) { f.stunT--; f.pose = 'stun'; return; }
    if (this.cd > 0) this.cd--; if (this.swipeCd > 0) this.swipeCd--; if (this.summonCd > 0) this.summonCd--;
    f.speedBase = (this.info.speed || 0.8) * (this.enraged ? 1.2 : 1);
    this['b_' + this.kind](tg, dx, dz, dist);
  }
  face(dx, dz, max = 0.18) { const f = this.f; f.yaw += clamp(wrap(Math.atan2(-dx, -dz) - f.yaw), -max, max); f.pitch = 0; }
  go(wx, wz) {
    const f = this.f, l = Math.hypot(wx, wz); if (l < 0.05) return;
    const s = Math.sin(f.yaw), c = Math.cos(f.yaw);
    f.input.f = clamp((-s * wx - c * wz) / l, -1, 1); f.input.s = clamp((c * wx - s * wz) / l, -1, 1);
    if (f.hitWall && f.onGround) f.input.jump = true;
  }
  start(st, pose, hint) { this.st = st; this.t = 0; this.f.pose = pose; this.last = st; if (hint) this.m.emit('windup', { f: this.f, kind: st, hint }); }
  done(wait) { this.st = 'walk'; this.t = 0; this.f.pose = 'idle'; this.cd = Math.round(wait * this.pace); }
  swipe(tg, dx, dz, dist, dmg) { // close-range arm swing
    const f = this.f;
    if (this.swipeCd > 0 || dist > 1.5 + f.scale * 0.75 || Math.abs(tg.pos.y - f.pos.y) > 2.4) return;
    this.swipeCd = Math.round(26 * this.pace); f.swingT = 0; this.m.emit('swing', { f });
    this.m.hit(tg, this.dmg(dmg), { src: f, kind: 'boss', kx: dx / dist, kz: dz / dist, kb: 0.75, up: 0.38 });
  }

  // Stomper: slams, leaps and charges. Charges that hit a wall leave it dizzy.
  b_stomper(tg, dx, dz, dist) {
    const f = this.f, m = this.m;
    switch (this.st) {
      case 'walk':
        this.face(dx, dz); this.go(dx, dz); this.swipe(tg, dx, dz, dist, 6);
        if (this.cd <= 0 && f.onGround) {
          const r = Math.random();
          if (dist < 6 && (r < 0.6 || this.last !== 'slam')) this.start('slam', 'slam', 'Jump over the shockwave!');
          else if (dist > 5 && r < 0.55) this.start('charge', 'charge', 'Charge! Step aside!');
          else this.start('leap', 'charge', 'It is about to leap!');
        }
        break;
      case 'slam': this.face(dx, dz, 0.05); if (this.t >= 20 * this.pace) { m.shockwave(f, { max: 13, dmg: this.dmg(7), speed: 0.5 }); if (this.enraged) m.shockwave(f, { max: 13, dmg: this.dmg(6), speed: 0.34 }); this.done(52); } break;
      case 'leap':
        this.face(dx, dz, 0.12);
        if (this.t >= 14 * this.pace && f.onGround && !this.hops) { const k = clamp(dist, 3, 15) / 21; f.vel.x = dx / dist * k; f.vel.z = dz / dist * k; f.vel.y = 0.8; f.onGround = false; this.hops = 1; this.t = 0; f.pose = 'slam'; }
        else if (this.hops) { f.vel.x = clamp(f.vel.x, -0.9, 0.9); if (f.onGround && this.t > 4) { this.hops = 0; m.shockwave(f, { max: 9, dmg: this.dmg(7), speed: 0.45 }); this.done(56); } else { f.airKeep = true; } }
        break;
      case 'charge': {
        const wind = 18 * this.pace;
        if (this.t < wind) { this.face(dx, dz, 0.16); this.cx = -Math.sin(f.yaw); this.cz = -Math.cos(f.yaw); this.hitOnce = false; break; }
        f.yaw = Math.atan2(-this.cx, -this.cz); f.vel.x = this.cx * 0.62; f.vel.z = this.cz * 0.62;
        if (!this.hitOnce && dist < 1 + f.scale * 0.7 && Math.abs(tg.pos.y - f.pos.y) < 2) { this.hitOnce = true; m.hit(tg, this.dmg(9), { src: f, kind: 'boss', kx: this.cx, kz: this.cz, kb: 1.1, up: 0.42 }); }
        if (f.hitWall && this.t > wind + 3) { f.stunT = 55; m.emit('bossStun', { f }); m.emit('explode', { pos: { x: f.pos.x + this.cx * 1.2, y: f.pos.y + 1, z: f.pos.z + this.cz * 1.2 }, soft: true }); this.done(30); } else if (this.t > wind + 26) this.done(46);
        break;
      }
    }
  }
  // Bombardier: keeps away, throws volleys and calls down bombs. Get close to it.
  b_bombardier(tg, dx, dz, dist) {
    const f = this.f, m = this.m;
    if (this.st === 'walk') {
      this.face(dx, dz);
      if (this.t % 50 === 0) this.strafe = -this.strafe;
      const k = dist < 8 ? -1 : dist > 14 ? 1 : 0;
      this.go(dx / dist * k - dz / dist * this.strafe * 0.8, dz / dist * k + dx / dist * this.strafe * 0.8);
      if (f.hitWall) this.strafe = -this.strafe;
      if (dist < 4.2 && this.swipeCd <= 0) { this.swipeCd = Math.round(95 * this.pace); m.gust({ x: f.pos.x, y: f.pos.y + 0.6, z: f.pos.z }, f); f.vel.x = -dx / dist * 0.7; f.vel.z = -dz / dist * 0.7; f.vel.y = 0.55; return; }
      if (this.cd <= 0) { if (Math.random() < (this.last === 'rain' ? 0.75 : 0.45)) this.start('volley', 'throw', 'Bomb volley!'); else this.start('rain', 'slam', 'Bombs from above! Keep moving!'); }
    } else if (this.st === 'volley') {
      this.face(dx, dz, 0.3);
      const every = 9, n = this.enraged ? 5 : 3;
      if (this.t >= 12 * this.pace && this.t % every === 0) {
        const lead = dist / 0.9, ax = dx + (tg.pos.x - tg.prev.x) * lead * this.d, az = dz + (tg.pos.z - tg.prev.z) * lead * this.d, h = Math.hypot(ax, az);
        const pi = solvePitch(1.0, 0.045, 0.985, Math.max(1.5, h - 0.3), tg.pos.y + 0.3 - f.eyeY);
        f.yaw = Math.atan2(-ax, -az) + (Math.random() - 0.5) * 0.22; f.pitch = pi ?? 0.5;
        m.shoot(f, 'bomb', 1); f.pitch = 0;
        if (++this.hops >= n) { this.hops = 0; this.done(44); }
      }
    } else if (this.st === 'rain') {
      this.face(dx, dz, 0.1);
      const gap = this.enraged ? 4 : 6;
      if (this.t > 16 * this.pace && this.t % gap === 0) {
        const a = Math.random() * 6.28, r = Math.random() * 4.5;
        m.dropBomb(tg.pos.x + Math.cos(a) * r, tg.pos.z + Math.sin(a) * r, f);
        if (++this.hops >= 10) { this.hops = 0; this.done(60); }
      }
    }
  }
  // Hive: protected while its helpers are alive, so clear them first.
  b_hive(tg, dx, dz, dist) {
    const f = this.f, m = this.m, helpers = m.fighters.filter(o => o.minion && !o.dead).length;
    f.guarded = helpers > 0;
    if (this.st === 'walk') {
      this.face(dx, dz, 0.12);
      const k = dist < 5 ? -0.6 : dist > 9 ? 0.8 : 0;
      this.go(dx / dist * k - dz / dist * 0.35, dz / dist * k + dx / dist * 0.35);
      this.swipe(tg, dx, dz, dist, 4);
      if (this.summonCd <= 0 && helpers === 0) this.start('summon', 'slam', 'It is calling for helpers!');
      else if (this.cd <= 0) this.start('spit', 'throw', 'Goo incoming!');
    } else if (this.st === 'summon') {
      if (this.t >= 24 * this.pace) { const n = (this.enraged ? 3 : 2) + (this.d > 0.6 ? 1 : 0); for (let i = 0; i < n; i++) m.summon(f, i, n); this.summonCd = Math.round(190 * this.pace); this.done(40); }
    } else if (this.st === 'spit') {
      this.face(dx, dz, 0.3);
      if (this.t >= 14 * this.pace && this.t % 7 === 0) {
        const pi = solvePitch(0.9, 0.05, 0.99, Math.max(1.5, dist), tg.pos.y + 0.2 - f.eyeY);
        f.yaw = Math.atan2(-dx, -dz) + (Math.random() - 0.5) * 0.4; f.pitch = pi ?? 0.5; m.shoot(f, 'venomflask', 1); f.pitch = 0;
        if (++this.hops >= (this.enraged ? 4 : 2)) { this.hops = 0; this.done(70); }
      }
    }
  }
}
