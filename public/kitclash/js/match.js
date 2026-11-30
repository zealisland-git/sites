// Fighters, combat, projectiles and round flow. Pure logic: drawing and sound react to match.events.

import { B, buildMap, isPlaced, isTile, isLantern, TEAM_BLOCKS } from './world.js';
import { tickMovement, pushApart, lookDir, rayFighter, EYE, HEIGHT } from './physics.js';
import { ITEMS, KITS, MODES, BOT_TYPES, TWISTS, CRATE_KINDS, LANTERN, SHIELD_DOWN, pickBot, easeAt } from './data.js';
import { BotBrain } from './bots.js';
import { BossBrain } from './bosses.js';
import { setupLanterns, tickLanterns, gearUp, lampOut, lanternDeath, blastBlocks } from './lantern.js';

export const REACH = 3.1;
const INVULN = 10;

const PROJ = {
  arrow: { speed: 3, g: 0.05, drag: 0.99 },
  healflask: { speed: 0.8, g: 0.05, drag: 0.99 },
  swiftflask: { speed: 0.8, g: 0.05, drag: 0.99 },
  venomflask: { speed: 0.9, g: 0.05, drag: 0.99 },
  bomb: { speed: 1.0, g: 0.045, drag: 0.985 },
  pebble: { speed: 1.5, g: 0.03, drag: 0.99 },
  gust: { speed: 1.4, g: 0.012, drag: 0.99 },
};
export const projInfo = kind => PROJ[kind];

let nextId = 1;

export class Fighter {
  constructor(o) {
    this.id = nextId++;
    this.kind = o.kind;              // 'player' | 'bot' | 'remote'
    this.remote = o.kind === 'remote';
    this.name = o.name; this.type = o.type || null; this.skill = o.skill ?? 0;
    const t = o.type ? BOT_TYPES[o.type] : null;
    this.color = o.color || (t ? t.color : '#ff7a45');
    this.accent = o.accent || (t ? t.accent : '#fff1d6');
    this.crest = o.crest || (t ? t.crest : 'plume');
    this.team = o.team ?? 0;
    this.scale = this.baseScale = o.scale || 1; this.boss = o.boss || null; this.baseHp = o.baseHp || 20; this.minion = !!o.minion; this.dmgMul = o.dmgMul || 1; this.skin = o.skin || null; this.spark = o.spark || null;
    this.pos = { x: 0, y: 0, z: 0 }; this.prev = { x: 0, y: 0, z: 0 }; this.vel = { x: 0, y: 0, z: 0 };
    this.yaw = 0; this.pitch = 0; this.pyaw = 0; this.ppitch = 0;
    this.input = { f: 0, s: 0, jump: false, sprint: false, sneak: false, attack: 0, attackHeld: false, use: false, sel: -1 };
    this.inv = []; this.sel = 0; this.offhand = null;
    this.stats = { swings: 0, hits: 0, crits: 0, combo: 0, bestCombo: 0, dealt: 0, taken: 0, shots: 0, shotHits: 0, kos: 0 };
    this.walk = 0; this.walkAmt = 0;
    this.clear();
  }
  clear() {
    this.vel.x = this.vel.y = this.vel.z = 0;
    this.maxHp = this.hp = this.baseHp || 20; this.absorb = 0; this.dead = false; this.deadT = 0;
    this.onGround = false; this.sneaking = false; this.sprinting = false; this.sprintLock = 0; this.jumpCd = 0;
    this.fallDist = 0; this.landedFrom = 0; this.invuln = 0; this.hurtT = 0; this.lastDmg = 0;
    this.atkT = 100; this.swingT = 99; this.useKind = null; this.useT = 0; this.useCd = 0; this.shieldCd = 0;
    this.speedT = 0; this.speedMul = 1; this.regenT = 0; this.sinceHurt = 100; this.breakKey = null; this.breakT = 0;
    this.lastHitBy = null; this.lastHitT = 999; this.frozen = false; this.justHit = 0; this.equipT = 0;
    this.mightT = 0; this.springT = 0; this.stunT = 0; this.guarded = false; this.enraged = false; this.pose = 'idle'; this.speedBase = 1;
  }
  giveKit(kit) {
    this.inv = kit.items.map(([id, n]) => ({ id, n, regenT: 0 }));
    this.offhand = kit.offhand || null;
    this.armor = kit.armor || 0;
    this.sel = 0; this.useKind = null;
  }
  held() { return this.inv[this.sel] || null; }
  heldInfo() { const h = this.held(); return h ? ITEMS[h.id] : null; }
  has(id) { return this.inv.find(i => i.id === id && i.n > 0) || null; }
  slotOf(id) { return this.inv.findIndex(i => i.id === id && i.n > 0); }
  usingItem() { return this.useKind !== null; }
  get blocking() { return this.useKind === 'shield' && this.useT >= 3; }
  get eyeY() { return this.pos.y + (this.sneaking ? EYE - 0.3 : EYE) * this.scale; }
  get reach() { return REACH * (0.55 + 0.45 * this.scale); }
  eye() { return { x: this.pos.x, y: this.eyeY, z: this.pos.z }; }
  charge() { const i = this.heldInfo(); return i && i.cd ? Math.min(1, (this.atkT + 0.5) / i.cd) : 1; }
  place(s) {
    this.pos.x = this.prev.x = s.x; this.pos.y = this.prev.y = s.y; this.pos.z = this.prev.z = s.z;
    this.yaw = this.pyaw = s.yaw; this.pitch = this.ppitch = 0;
    this.vel.x = this.vel.y = this.vel.z = 0; this.fallDist = 0;
  }
}

export class Match {
  // opts: { mode, map, fighters: [spec], ranked, training: {behavior, skill}, ease (see easeAt), net, host, attract }
  constructor(opts) {
    this.opts = opts;
    this.modeKey = opts.mode;
    this.mode = opts.mode === 'training'
      ? { name: 'Training', kit: 'basic', maps: ['flat'], first: 999, secs: 0, training: true, color: '#8fc95a', icon: 'blade', tips: [] }
      : MODES[opts.mode];
    this.training = this.mode.training ? { behavior: 'fight', skill: 0.3, ...opts.training } : null;
    this.ease = this.training ? easeAt(this.training.behavior === 'insane' ? 1 : this.training.skill) : opts.net ? null : opts.ease || null;
    this.map = buildMap(opts.map);
    this.world = this.map.world;
    this.net = opts.net || null;
    this.host = opts.host !== false;
    this.events = [];
    this.projectiles = [];
    this.tick_ = 0;
    this.crumb = new Map();
    this.phys = {}; this.twist = null; this.twistBag = []; this.crates = []; this.crateT = 0; this.rings = []; this.potato = null;
    this.fighters = opts.fighters.map((s, i) => new Fighter({ ...s, team: i }));
    this.me = this.fighters.find(f => f.kind === 'player') || null;
    for (const f of this.fighters) if (f.kind === 'bot') f.brain = f.boss ? new BossBrain(f, this) : new BotBrain(f, this);
    this.boss = this.fighters.find(f => f.boss) || null;
    this.scores = this.fighters.map(() => 0);
    this.round = 0; this.wave = 0; this.waveWait = 0;
    this.state = 'countdown'; this.stateT = 0; this.timeLeft = 0;
    this.winner = undefined;
    if (!this.net || this.host) this.startRound(); else { this.state = 'wait'; this.resetFighters(); }
  }
  emit(t, d = {}) { this.events.push({ t, ...d }); }
  send(m) { if (this.net) this.net.send(m); }
  idx(f) { return this.fighters.indexOf(f); }
  baseOf(f) { return this.spawnIndex(this.idx(f)); }
  ownerOf(i) { return this.fighters.find(f => this.baseOf(f) === i) || null; }
  enemies(f) { return this.fighters.filter(o => o !== f && !o.dead && o.team !== f.team); }
  get kit() { return KITS[(this.twist && this.twist.kit) || this.mode.kit]; }

  // ------------------------------------------------------------ rounds
  spawnIndex(i) { return this.net && !this.host ? [1, 0][i] ?? i : i; } // both sides of a friend duel agree who stands where
  resetFighters() {
    this.fighters.forEach((f, i) => {
      f.scale = f.baseScale * ((this.twist && this.twist.scale) || 1);
      f.clear(); f.giveKit(this.kit);
      if (f.boss) { f.inv = []; f.offhand = null; f.armor = 0.15; }
      f.place(this.map.spawns[this.spawnIndex(i) % this.map.spawns.length]);
      if (this.opts.attract) { // behind the menus: face to face
        const c = this.map.center, x = c[0] + (i ? 1.5 : -1.5), z = c[2] + (i ? -0.4 : 0.4), y = this.world.standY(Math.floor(x), Math.floor(z), 16, 2, 12);
        if (y != null) f.place({ x, y, z, yaw: Math.atan2(x - c[0], z - c[2]) });
      }
      if (f.brain) f.brain.reset();
    });
  }
  startRound(fromNet = null) {
    this.round = fromNet ? fromNet.n : this.round + 1;
    if (!this.mode.training) this.world.restore(this.map.snap);
    this.projectiles.length = 0; this.crumb.clear(); this.crates.length = 0; this.rings.length = 0; this.potato = null;
    this.fighters = this.fighters.filter(f => !f.minion);
    if (this.modeKey === 'mayhem') this.newTwist();
    this.crateT = 60;
    this.resetFighters();
    if (this.mode.lanterns) setupLanterns(this);
    this.state = 'countdown'; this.stateT = this.opts.attract ? 30 : this.mode.training ? 30 : 60;
    this.timeLeft = (this.mode.secs || 0) * 20;
    this.overtime = false;
    this.emit('roundStart', { round: this.round, twist: this.twist });
    if (this.net && this.host) this.send({ t: 'round', n: this.round, scores: this.scores });
  }
  newTwist() {
    if (!this.twistBag.length) this.twistBag = Object.keys(TWISTS).filter(t => !(t === 'giant' && this.map.key === 'bounce')).sort(() => Math.random() - 0.5);
    const k = this.opts.twist || this.twistBag.pop();
    this.twist = { key: k, ...TWISTS[k] }; this.phys = this.twist.phys || {};
    if (this.twist.floor) { // swap the walking surface
      const w = this.world, to = this.twist.floor === 'ice' ? B.ICE : B.BOUNCE, floors = [B.FLOOR_A, B.FLOOR_B, B.TRIM, B.GRASS, B.SAND, B.SNOW, B.REDSAND];
      for (let z = 1; z < w.d - 1; z++) for (let x = 1; x < w.w - 1; x++) for (let y = 6; y < 13; y++) {
        if (!floors.includes(w.get(x, y, z)) || w.get(x, y + 1, z)) continue;
        if (to === B.ICE || ((x >> 1) + (z >> 1)) % 3 === 0) w.set(x, y, z, to);
      }
    }
  }
  // winner: fighter or null for a draw
  endRound(winner, reason) {
    if (this.state !== 'play') return;
    if (this.net && !this.host) return; // the host decides
    if (winner) this.scores[this.idx(winner)]++;
    this.finishRound(winner, reason);
    if (this.net) this.send({ t: 'roundEnd', win: winner ? (winner === this.me ? 'host' : 'guest') : null, reason, scores: this.scores, over: this.state === 'over' });
  }
  finishRound(winner, reason) {
    const over = this.mode.first === 1 || (winner && this.scores[this.idx(winner)] >= this.mode.first) || (this.modeKey === 'skybridge' && reason === 'time');
    this.roundWinner = winner;
    this.emit('roundEnd', { winner, reason, over });
    if (over) { this.state = 'over'; this.winner = winner; this.stateT = 50; this.emit('over', { winner, reason }); } else { this.state = 'roundEnd'; this.stateT = 55; }
  }
  respawn(f) {
    f.clear(); f.giveKit(this.kit); f.invuln = 25; f.lastDmg = 999;
    if (this.mode.lanterns) gearUp(f);
    f.scale = f.baseScale;
    const i = this.idx(f);
    let s = this.map.spawns[this.spawnIndex(i) % this.map.spawns.length];
    if (this.mode.training) { // spawn away from the other fighter
      const o = this.fighters[1 - i];
      s = this.map.spawns.slice().sort((a, b) => Math.hypot(b.x - o.pos.x, b.z - o.pos.z) - Math.hypot(a.x - o.pos.x, a.z - o.pos.z))[1];
      s = { ...s, yaw: Math.atan2(s.x - o.pos.x, s.z - o.pos.z) };
    }
    f.place(s);
    if (f.brain) f.brain.reset();
    this.emit('respawn', { f });
  }

  // ------------------------------------------------------------ main tick
  tick() {
    this.tick_++;
    const playing = this.state === 'play';
    if (this.state === 'countdown') {
      if (--this.stateT % 20 === 0 && this.stateT > 0) this.emit('count', { n: this.stateT / 20 });
      if (this.stateT <= 0) { this.state = 'play'; this.emit('go'); }
    } else if (this.state === 'roundEnd') {
      if (--this.stateT <= 0 && (!this.net || this.host)) this.startRound();
    } else if (this.state === 'over') {
      if (this.stateT > 0 && --this.stateT === 0) this.emit('finished', { winner: this.winner });
    }
    // bots look before anybody's "previous position" is updated, so all of them can see how fast the others move
    for (const f of this.fighters) if (f.brain && !f.dead && (playing || this.state === 'countdown')) {
      f.pyaw = f.yaw; f.ppitch = f.pitch;
      f.brain.think();
    }
    for (const f of this.fighters) {
      f.prev.x = f.pos.x; f.prev.y = f.pos.y; f.prev.z = f.pos.z;
      f.frozen = this.state === 'countdown' || this.state === 'wait';
    }
    // random order each tick, so neither side always swings first
    const order = this.fighters.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const f of order) this.tickFighter(f, playing);
    for (let i = 0; i < this.fighters.length; i++) for (let j = i + 1; j < this.fighters.length; j++) {
      const a = this.fighters[i], b = this.fighters[j];
      if (!a.dead && !b.dead) pushApart(a, b);
    }
    this.tickProjectiles();
    if (playing && this.state === 'play') this.tickMode();
    if (this.net && this.me) this.net.sendState(this.me);
  }

  tickFighter(f, playing) {
    if (f.dead) {
      f.deadT++;
      if (!f.remote && this.state === 'play' && (this.mode.training ? f.deadT > 24 : this.mode.lanterns ? !f.out && f.deadT > LANTERN.respawn : this.modeKey === 'skybridge' && f.deadT > 80)) this.respawn(f);
      f.input.attack = 0;
      return;
    }
    if (f.invuln > 0) f.invuln--; if (f.hurtT > 0) f.hurtT--; if (f.justHit > 0) f.justHit--;
    f.swingT++; f.atkT++; f.sinceHurt++; f.lastHitT++; f.equipT++;
    if (f.lastHitT > 60 && f.stats.combo) f.stats.combo = 0;
    if (f.shieldCd > 0 && --f.shieldCd === 0 && f.offhand === 'shield') this.emit('shieldReady', { f });
    if (f.useCd > 0) f.useCd--;
    if (f.speedT > 0) f.speedT--; if (f.mightT > 0) f.mightT--; if (f.springT > 0) f.springT--;
    f.speedMul = (f.speedT > 0 ? 1.25 : 1) * f.speedBase * (f.scale > 1 ? 1 + (f.scale - 1) * 0.12 : 1);
    if (f.remote) { f.pyaw = f.yaw; f.ppitch = f.pitch; this.net.tickRemote(f); this.animate(f); return; }

    for (const it of f.inv) {
      const info = ITEMS[it.id];
      if (info.regen && it.n < info.max && playing && !this.mode.lanterns) { if (++it.regenT >= info.regen) { it.regenT = 0; it.n++; } }
    }
    const mend = this.helps(f) ? this.ease.heal : 0;
    if (f.hp < f.maxHp && f.sinceHurt > 100 - 45 * mend && playing && !this.mode.noRegen && !f.boss) { if (++f.regenT >= 50 - 28 * mend) { f.regenT = 0; f.hp = Math.min(f.maxHp, f.hp + 1); } }

    const inp = f.input;
    if (inp.sel >= 0 && inp.sel !== f.sel && inp.sel < f.inv.length) {
      if (f.useKind === 'bow' || f.useKind === 'food') f.useKind = null;
      f.sel = inp.sel; f.atkT = Math.min(f.atkT, 2); f.equipT = 0; f.breakKey = null;
    }
    inp.sel = -1;
    if (f.frozen) {
      const keep = { f: inp.f, s: inp.s, jump: inp.jump };
      inp.f = inp.s = 0; inp.jump = false; inp.attack = 0;
      tickMovement(this.world, f, this.phys);
      Object.assign(inp, keep);
    } else {
      if (playing) this.tickActions(f); else { f.useKind = null; inp.attack = 0; }
      tickMovement(this.world, f, this.phys);
      if (f.bounced) { f.bounced = false; this.emit('bounce', { f }); }
      if (f.landedFrom > 3 && !this.mode.noDamage && !this.noFall(f) && playing) {
        const d = Math.floor(f.landedFrom - 3);
        if (d > 0) this.damage(f, d, { kind: 'fall', src: null });
      }
      if (f.landedFrom > 0.8) this.emit('land', { f, h: f.landedFrom });
      if (f.jumped) { f.jumped = false; this.emit('jump', { f }); }
      f.landedFrom = 0;
    }
    this.animate(f);
    if (f.pos.y < this.map.voidY && !f.dead) {
      if (playing) this.kill(f, f.lastHitT < 200 ? f.lastHitBy : null, 'void');
      else if (f.kind !== 'remote') { const s = this.map.spawns[this.spawnIndex(this.idx(f)) % this.map.spawns.length]; f.place(s); }
    }
  }
  helps(f) { return !!f && this.ease !== null && f === this.me; } // is this the player, with some help switched on?
  noFall(f) { return this.map.key === 'bounce' || f.boss || f.springT > 0 || (this.twist && this.twist.noFall); }
  animate(f) {
    const d = Math.hypot(f.pos.x - f.prev.x, f.pos.z - f.prev.z);
    const target = f.onGround ? Math.min(1, d / 0.22) : 0;
    f.walkAmt += (target - f.walkAmt) * 0.35;
    const before = Math.floor(f.walk / Math.PI);
    f.walk += d * 2.6;
    if (f.onGround && d > 0.05 && Math.floor(f.walk / Math.PI) !== before && !f.sneaking) this.emit('step', { f });
  }

  // ------------------------------------------------------------ actions
  tickActions(f) {
    const inp = f.input, it = f.held(), info = it ? ITEMS[it.id] : null;
    // --- use
    f.useHold = inp.use ? (f.useHold || 0) + 1 : 0;
    if (inp.use) {
      if (info && info.kind === 'bow' && it.n > 0) this.startUse(f, 'bow');
      else if (info && info.kind === 'food' && it.n > 0) this.startUse(f, 'food');
      else if (info && (info.kind === 'flask' || info.kind === 'throw')) { if (f.useCd === 0 && it.n > 0) this.throwItem(f, it); }
      else if (info && info.kind === 'block') { if (f.useCd === 0 && it.n > 0) this.placeLook(f, it); }
      else if (f.offhand === 'shield' && f.shieldCd === 0) this.startUse(f, 'shield');
      else f.useKind = null;
      if (f.useKind) f.useT++;
      if (f.useKind === 'food' && f.useT >= info.use) {
        it.n--; f.useKind = null; f.useCd = 4;
        f.hp = Math.min(f.maxHp, f.hp + info.heal); f.absorb = Math.max(f.absorb, info.absorb);
        this.emit('ate', { f });
        if (it.n <= 0) f.sel = 0;
      } else if (f.useKind === 'food' && f.useT % 5 === 0) this.emit('munch', { f });
    } else {
      if (f.useKind === 'bow') {
        const t = f.useT / 20, p = Math.min(1, (t * t + t * 2) / 3);
        if (p > 0.12 && it && it.n > 0) { it.n--; f.stats.shots++; this.shoot(f, 'arrow', p); }
      }
      f.useKind = null; f.useT = 0;
    }
    // --- attack
    if (inp.attack > 0) {
      inp.attack = 0;
      if (!f.useKind) this.swing(f);
    }
    // --- break placed blocks
    if (inp.attackHeld && !f.useKind && this.mode.build) this.tickBreak(f, info); else f.breakKey = null;
  }
  startUse(f, kind) { if (f.useKind !== kind) { f.useKind = kind; f.useT = 0; if (kind === 'bow') this.emit('draw', { f }); } }

  swing(f) {
    const info = f.heldInfo(), melee = info && info.kind === 'melee' ? info : { dmg: 1, cd: 5, kb: 0.4 };
    const charge = Math.min(1, (f.atkT + 0.5) / melee.cd);
    f.atkT = 0; f.swingT = 0; f.stats.swings++;
    this.emit('swing', { f });
    const o = f.eye(), d = lookDir(f.yaw, f.pitch);
    const reach = f.reach, wall = this.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, reach, true);
    let best = null, bt = wall ? wall.dist : reach;
    for (const e of this.enemies(f)) {
      const t = rayFighter(o, d, e, bt, this.helps(f) ? 0.1 + this.ease.aim : 0.1);
      if (t != null && t <= bt) { bt = t; best = e; }
    }
    if (!best) { if (!wall || wall.dist > 2.8) f.stats.combo = 0; this.emit('whiff', { f }); return; }
    const full = charge > 0.85;
    const crit = full && f.fallDist > 0 && !f.onGround && !f.sprinting;
    const sprint = full && f.sprinting;
    let dmg = melee.dmg * (f.gear && info && info.kind === 'melee' ? LANTERN.sharp[f.gear.sharp] : 1) * (0.2 + 0.8 * charge * charge);
    if (crit) dmg *= 1.5;
    if (this.potato && this.potato.f === f && this.potato.t < 235) this.passPotato(best);
    const dx = -Math.sin(f.yaw), dz = -Math.cos(f.yaw);
    const base = melee.kb * (0.45 + 0.55 * charge);
    const ok = this.hit(best, dmg, { src: f, kind: 'melee', kx: dx, kz: dz, kb: base + (sprint ? 0.42 : 0), up: 0.36 + (sprint ? 0.04 : 0), crit, sprint, full, axe: !!melee.breaksShield && charge > 0.8 });
    if (ok) {
      if (sprint) { f.vel.x *= 0.6; f.vel.z *= 0.6; f.sprinting = false; f.sprintLock = 9; }
    }
  }

  // Attack that can be blocked by a shield. Works for local and remote targets.
  hit(target, dmg, o) {
    if (target.remote) {
      if (this.state !== 'play') return false;
      this.net.send({ t: 'hit', dmg, o: { kind: o.kind, kx: o.kx, kz: o.kz, kb: o.kb, up: o.up, crit: !!o.crit, sprint: !!o.sprint, axe: !!o.axe } });
      this.countHit(o.src, target, dmg, o);
      this.emit('hit', { target, src: o.src, dmg, crit: o.crit, sprint: o.sprint, kind: o.kind });
      return true;
    }
    if (target.blocking && o.kx !== undefined) {
      const facing = -Math.sin(target.yaw) * -o.kx + -Math.cos(target.yaw) * -o.kz;
      if (facing > 0.1) {
        if (o.axe) { target.shieldCd = SHIELD_DOWN; target.useKind = null; this.emit('shieldBreak', { f: target, src: o.src }); } else this.emit('blocked', { f: target, src: o.src });
        target.vel.x += o.kx * 0.12; target.vel.z += o.kz * 0.12;
        if (o.src && o.kind === 'melee') { o.src.vel.x -= o.kx * 0.25; o.src.vel.z -= o.kz * 0.25; }
        return false;
      }
    }
    return this.damage(target, dmg, o);
  }
  countHit(src, target, dmg, o) {
    if (!src) return;
    const s = src.stats;
    if (o.kind === 'melee') { s.hits++; s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo); src.justHit = 10; }
    if (o.kind === 'arrow') s.shotHits++;
    if (o.crit) s.crits++;
    s.dealt += dmg;
  }

  damage(target, dmg, o) {
    if (target.dead || this.state !== 'play') return false;
    if (this.mode.noDamage) dmg = 0;
    if (o.src && o.src !== target) { dmg *= o.src.dmgMul; if (o.src.mightT > 0) dmg *= 2; }
    if (this.twist && this.twist.dmg && o.kind !== 'potato') dmg *= this.twist.dmg;
    const soft = this.helps(target) && o.src !== target && o.kind !== 'fall';
    if (soft) dmg *= this.ease.dmg;
    if (target.boss && target.guarded) { dmg *= 0.2; this.emit('guarded', { f: target }); }
    if (target.boss && target.stunT > 0) dmg *= 1.7;
    if (o.kind !== 'fall' && o.kind !== 'venom') dmg *= 1 - (target.armor || 0);
    let kb = true;
    if (target.invuln > 0 && o.kind !== 'fall') {
      if (dmg <= target.lastDmg + 0.01) return false;
      const extra = dmg - target.lastDmg; target.lastDmg = dmg; dmg = extra; kb = false;
    } else if (o.kind !== 'fall') { target.lastDmg = dmg; target.invuln = INVULN; }
    target.hurtT = 10; target.sinceHurt = 0; target.regenT = 0;
    if (target.stats) { target.stats.combo = 0; target.stats.taken += dmg; }
    if (o.src && o.src !== target) { target.lastHitBy = o.src; target.lastHitT = 0; this.countHit(o.src, target, dmg, o); }
    const soak = Math.min(target.absorb, dmg); target.absorb -= soak; target.hp -= dmg - soak;
    if (this.twist && this.twist.leech && o.src && o.src !== target && !o.src.dead && dmg > 0) o.src.hp = Math.min(o.src.maxHp, o.src.hp + dmg * this.twist.leech);
    if (kb && o.kb) this.knock(target, o.kx, o.kz, o.kb * ((this.twist && this.twist.kb) || 1) * (soft ? this.ease.kb : o.src && this.helps(o.src) ? this.ease.push : 1), o.up ?? 0.36);
    this.emit('hit', { target, src: o.src, dmg, crit: o.crit, sprint: o.sprint, kind: o.kind, kx: o.kx, kz: o.kz });
    if (target.hp <= 0.001) this.kill(target, o.src || (target.lastHitT < 200 ? target.lastHitBy : null), o.kind);
    return true;
  }
  knock(f, kx, kz, str, up) {
    if (f.boss) { f.vel.x += kx * str * 0.12; f.vel.z += kz * str * 0.12; return; } // too heavy to push around
    if (f.scale < 0.8) str *= 1.25;
    f.vel.x = f.vel.x / 2 + kx * str; f.vel.z = f.vel.z / 2 + kz * str;
    f.vel.y = Math.min(0.4, f.vel.y / 2 + up);
    if (f.vel.y < 0.1) f.vel.y = 0.1;
    f.onGround = false;
  }
  kill(f, by, cause) {
    if (f.dead) return;
    f.dead = true; f.deadT = 0; f.hp = Math.max(0, Math.min(f.hp, 0)); f.useKind = null; f.input.attack = 0;
    if (by && by !== f) by.stats.kos++;
    this.emit('death', { f, by, cause });
    if (this.net && f === this.me) this.send({ t: 'died', cause, k: f.lastHitT < 200 && f.lastHitBy ? 1 : 0, sparks: f.sparks || 0, shards: f.shards || 0 });
    this.afterDeath(f, by, cause);
  }
  afterDeath(f, by) {
    if (this.modeKey === 'skybridge' && by && by !== f && !by.dead && !by.remote) { by.hp = by.maxHp; this.emit('healed', { f: by }); }
    if (this.mode.training || this.modeKey === 'skybridge') return;
    if (this.mode.lanterns) { lanternDeath(this, f, by); return; }
    if (this.modeKey === 'gauntlet') {
      if (f === this.me) { this.endRound(null, 'fell'); return; }
      this.wave++;
      if (this.wave >= this.mode.waves) { this.endRound(this.me, 'cleared'); return; }
      if (this.me) {
        this.me.hp = Math.min(20, this.me.hp + 9 + (this.ease ? Math.round(6 * this.ease.heal) : 0));
        const bow = this.me.inv.find(i => i.id === 'bow'); if (bow) bow.n = Math.min(24, bow.n + 5);
        const s = this.me.inv.find(i => i.id === 'sunfruit'); if (s && (this.wave % 2 === 0 || (this.ease && this.ease.heal > 0.35))) s.n++;
      }
      this.waveWait = 50; this.emit('wave', { n: this.wave, of: this.mode.waves });
      return;
    }
    if (this.modeKey === 'rumble' && by && !by.dead) { by.hp = Math.min(20, by.hp + 6); }
    if (this.modeKey === 'titan') { if (f === this.me || (!this.me && f === this.fighters[0])) this.endRound(null, 'fell'); else if (f === this.boss) { for (const o of this.fighters) if (o.minion && !o.dead) { o.dead = true; o.deadT = 0; } this.endRound(this.me || this.fighters[0], 'cleared'); } return; }
    const alive = this.fighters.filter(o => !o.dead);
    if (this.modeKey === 'rumble' && f === this.me) { this.endRound(null, 'out'); return; }
    if (alive.length <= 1) this.endRound(alive[0] || by || null, 'ko');
  }

  // ------------------------------------------------------------ throwing and shooting
  shoot(f, kind, power = 1) {
    const d = lookDir(f.yaw, f.pitch), sp = PROJ[kind].speed * power, e = f.eye();
    const p = {
      id: nextId++, kind, owner: f, power, age: 0, dead: false, stuck: 0,
      pos: { x: e.x + d.x * 0.2, y: e.y - 0.12 + d.y * 0.2, z: e.z + d.z * 0.2 }, prev: null,
      vel: { x: d.x * sp, y: d.y * sp, z: d.z * sp },
    };
    if (kind !== 'arrow') { p.vel.x += f.vel.x * 0.6; p.vel.z += f.vel.z * 0.6; }
    p.prev = { ...p.pos };
    this.projectiles.push(p);
    if (kind !== 'arrow') f.swingT = 0;
    this.emit('shoot', { f, kind, power });
    if (this.net && f === this.me) this.send({ t: 'proj', id: p.id, kind, pos: p.pos, vel: p.vel, power });
    return p;
  }
  throwItem(f, it) {
    it.n--; f.useCd = ITEMS[it.id].cd || 10;
    f.stats.shots++;
    this.shoot(f, it.id);
    if (it.n <= 0 && ITEMS[it.id].kind === 'flask') { const n = f.inv.findIndex(i => i.id === it.id && i.n > 0); if (n < 0 && f.kind === 'bot') f.sel = 0; }
  }
  tickProjectiles() {
    for (const p of this.projectiles) {
      p.age++;
      p.prev.x = p.pos.x; p.prev.y = p.pos.y; p.prev.z = p.pos.z;
      if (p.stuck) { if (--p.stuck <= 0) p.dead = true; continue; }
      const info = PROJ[p.kind], v = p.vel;
      const sp = Math.hypot(v.x, v.y, v.z);
      if (sp > 1e-4) {
        const d = { x: v.x / sp, y: v.y / sp, z: v.z / sp };
        const wall = this.world.raycast(p.pos.x, p.pos.y, p.pos.z, d.x, d.y, d.z, sp, false);
        let lim = wall ? wall.dist : sp, target = null;
        for (const f of this.fighters) {
          if (f.dead || (f === p.owner && p.age < 6)) continue;
          if (f === p.owner && p.kind === 'arrow') continue;
          const t = rayFighter(p.pos, d, f, lim, this.helps(p.owner) ? 0.18 + this.ease.aim * 0.8 : 0.18);
          if (t != null && t <= lim) { lim = t; target = f; }
        }
        if (target) {
          p.pos.x += d.x * lim; p.pos.y += d.y * lim; p.pos.z += d.z * lim;
          if (p.ghost) { if (p.kind !== 'arrow' && p.kind !== 'pebble') p.dead = p.kind !== 'bomb'; else p.dead = true; } else this.projHit(p, target, d, sp);
        } else if (wall) {
          p.pos.x += d.x * Math.max(0, lim - 0.02); p.pos.y += d.y * Math.max(0, lim - 0.02); p.pos.z += d.z * Math.max(0, lim - 0.02);
          this.projWall(p, wall, d);
        } else { p.pos.x += v.x; p.pos.y += v.y; p.pos.z += v.z; }
      }
      v.x *= info.drag; v.z *= info.drag; v.y = v.y * info.drag - info.g;
      if (p.falling && p.age > 60) p.falling = false;
      if (p.kind === 'bomb' && p.age >= (p.falling ? 999 : 40) && !p.dead && !p.ghost) { p.dead = true; this.explode(p.pos, p.owner); }
      if (p.pos.y < -20 || p.age > 400 || (p.ghost && p.kind === 'bomb' && p.age > 60)) p.dead = true;
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) if (this.projectiles[i].dead) this.projectiles.splice(i, 1);
  }
  projHit(p, target, d, sp) {
    const h = Math.hypot(d.x, d.z) || 1, kx = d.x / h, kz = d.z / h;
    if (p.kind === 'arrow') {
      p.dead = true;
      if (this.twist && this.twist.blast) { this.explode(p.pos, p.owner); return; }
      const crit = p.power >= 0.98, dmg = Math.ceil(Math.min(3, sp) * 2.6) + (crit ? 1.5 : 0);
      this.hit(target, dmg, { src: p.owner, kind: 'arrow', kx, kz, kb: 0.32 + p.power * 0.1, up: 0.28, crit });
    } else if (p.kind === 'pebble') {
      p.dead = true;
      this.hit(target, 0, { src: p.owner, kind: 'pebble', kx, kz, kb: 0.42, up: 0.3 });
    } else this.projBurst(p);
  }
  projWall(p, wall, d) {
    if (p.kind === 'arrow' && this.twist && this.twist.blast) { p.dead = true; this.explode(p.pos, p.owner); return; }
    if (p.kind === 'arrow') { p.stuck = 50; p.dir = { ...d }; p.vel.x = p.vel.y = p.vel.z = 0; p.dirv = d; this.emit('thunk', { pos: { ...p.pos } }); return; }
    if (p.kind === 'bomb' && p.falling) { this.projBurst(p); return; }
    if (p.kind === 'bomb') {
      const v = p.vel;
      if (wall.nx) v.x *= -0.35; if (wall.ny) { v.y *= -0.35; if (Math.abs(v.y) < 0.06) v.y = 0; } if (wall.nz) v.z *= -0.35;
      v.x *= 0.72; v.z *= 0.72;
      p.pos.x += wall.nx * 0.03; p.pos.y += wall.ny * 0.03; p.pos.z += wall.nz * 0.03;
      return;
    }
    if (p.kind === 'pebble') { p.dead = true; this.emit('puff', { pos: { ...p.pos }, color: '#cfd8e3' }); return; }
    if (p.ghost) { p.dead = true; return; }
    this.projBurst(p);
  }
  projBurst(p) {
    p.dead = true;
    if (p.kind === 'bomb') this.explode(p.pos, p.owner);
    else if (p.kind === 'gust') this.gust(p.pos, p.owner);
    else this.splash(p.kind, p.pos, p.owner);
  }
  // Area effects run on every fighter this computer controls; the other player's computer does the same for theirs.
  explode(pos, owner, fromNet = false) {
    if (!fromNet && this.net) this.send({ t: 'boom', kind: 'bomb', pos });
    this.emit('explode', { pos: { ...pos } });
    if (this.mode.lanterns && !fromNet) blastBlocks(this, pos);
    for (const f of this.fighters) {
      if (f.dead || f.remote) continue;
      const cx = f.pos.x - pos.x, cy = f.pos.y + 0.9 - pos.y, cz = f.pos.z - pos.z, d = Math.hypot(cx, cy, cz), R = 4.2;
      if (d > R) continue;
      const seen = this.world.canSee(pos.x, pos.y + 0.1, pos.z, f.pos.x, f.pos.y + 0.9, f.pos.z) || this.world.canSee(pos.x, pos.y + 0.1, pos.z, f.pos.x, f.pos.y + 0.2, f.pos.z);
      const imp = (1 - d / R) * (seen ? 1 : 0.25);
      const self = f === owner || (owner && owner.boss && f.team === owner.team);
      if (self && owner.boss) continue; // bosses and their helpers do not hurt each other
      let h = Math.hypot(cx, cz); if (h < 0.15) h = 1;
      f.invuln = self ? f.invuln : 0;
      this.damage(f, Math.min(10, 12.5 * imp) * (self ? 0.35 : 1), { src: owner, kind: 'bomb', kx: cx / h, kz: cz / h });
      if (f.boss) continue;
      f.vel.x += cx / h * imp * 0.95; f.vel.z += cz / h * imp * 0.95; f.vel.y = Math.min(0.85, Math.max(f.vel.y, 0) + 0.25 + imp * 0.55); f.onGround = false; f.fallDist = 0;
    }
  }
  gust(pos, owner, fromNet = false) {
    if (!fromNet && this.net) this.send({ t: 'boom', kind: 'gust', pos });
    this.emit('gust', { pos: { ...pos } });
    for (const f of this.fighters) {
      if (f.dead || f.remote || (owner && owner.boss && f.team === owner.team)) continue;
      const cx = f.pos.x - pos.x, cy = f.pos.y + 0.9 - pos.y, cz = f.pos.z - pos.z, d = Math.hypot(cx, cy, cz), R = 3.4;
      if (d > R) continue;
      const imp = (1 - d / R) * (f !== owner && this.helps(f) ? this.ease.kb : 1); let h = Math.hypot(cx, cz); if (h < 0.15) h = 1;
      if (f !== owner) { f.lastHitBy = owner; f.lastHitT = 0; this.emit('hit', { target: f, src: owner, dmg: 0, kind: 'gust' }); }
      f.vel.x += cx / h * (0.25 + imp * 0.6); f.vel.z += cz / h * (0.25 + imp * 0.6); f.vel.y = Math.max(f.vel.y, 0.28 + imp * 0.4); f.onGround = false; f.fallDist = 0;
    }
  }
  splash(kind, pos, owner, fromNet = false) {
    if (!fromNet && this.net) this.send({ t: 'boom', kind, pos });
    this.emit('splash', { pos: { ...pos }, kind });
    for (const f of this.fighters) {
      if (f.dead || f.remote) continue;
      const d = Math.hypot(f.pos.x - pos.x, f.pos.y + 0.6 - pos.y, f.pos.z - pos.z), R = 3.6;
      if (d > R) continue;
      const k = Math.min(1, 1.15 * (1 - d / R) + 0.1);
      if (kind === 'healflask') { f.hp = Math.min(f.maxHp, f.hp + 7.5 * k); this.emit('healed', { f }); }
      else if (kind === 'swiftflask') { f.speedT = Math.max(f.speedT, Math.round(400 * k)); this.emit('healed', { f }); }
      else if (f !== owner && !(owner && owner.boss && f.team === owner.team)) { f.invuln = 0; this.damage(f, 6.5 * k, { src: owner, kind: 'venom' }); }
    }
  }

  // ------------------------------------------------------------ building (Skybridge and Last Lantern)
  canPlace(x, y, z) {
    const m = this.map, w = this.world;
    if (w.get(x, y, z)) return false;
    if (this.mode.lanterns) {
      if (y < 8 || y > 20 || x < 1 || z < 1 || x > w.w - 2 || z > w.d - 2) return false;
      const near = (p, r) => Math.abs(x + 0.5 - p.x) < r && Math.abs(z + 0.5 - p.z) < r;
      for (const b of m.bases) if (y <= 16 && (near(b.spawn, 1.4) || near(b.gen, 1.8) || near(b.stall, 2.2))) return false; // keep these clear
      if (y <= 16 && near(m.mid, 1.2)) return false;
    } else {
      if (y < 8 || y > 18 || z < 2 || z > 22 || x < m.buildMinX || x > m.buildMaxX) return false;
      for (const g of m.goals) if (x >= g.x0 - 1 && x <= g.x1 && z >= g.z0 - 1 && z <= g.z1 && y <= 17) return false; // keep goals open
    }
    if (!(w.get(x + 1, y, z) || w.get(x - 1, y, z) || w.get(x, y + 1, z) || w.get(x, y - 1, z) || w.get(x, y, z + 1) || w.get(x, y, z - 1))) return false;
    for (const f of this.fighters) {
      if (f.dead) continue;
      if (f.pos.x + 0.3 > x && f.pos.x - 0.3 < x + 1 && f.pos.z + 0.3 > z && f.pos.z - 0.3 < z + 1 && f.pos.y < y + 1 - 1e-4 && f.pos.y + HEIGHT > y + 1e-4) return false;
    }
    return true;
  }
  placeAt(f, x, y, z, kind = 'block') {
    const it = f.inv.find(i => i.id === kind);
    if (!it || it.n <= 0 || !this.canPlace(x, y, z)) return false;
    const id = kind === 'brick' ? B.BRICK : TEAM_BLOCKS[this.baseOf(f)] || B.TEAM_A;
    this.world.set(x, y, z, id); it.n--; f.swingT = 0;
    this.emit('place', { f, x, y, z });
    if (this.net) this.send({ t: 'set', x, y, z, id });
    return true;
  }
  // Where a block would go. Looking down near an edge extends the floor one step ahead; otherwise it goes against the block being looked at.
  placeTarget(f) {
    const o = f.eye(), d = lookDir(f.yaw, f.pitch), w = this.world;
    const r = w.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 4.5, true);
    const y = Math.floor(f.pos.y - 0.05), px = Math.floor(f.pos.x), pz = Math.floor(f.pos.z);
    if (f.pitch < -0.35 && (!r || r.y < y || (r.y === y && r.ny === 1) || (r.x === px && r.z === pz))) {
      const alongX = Math.abs(Math.sin(f.yaw)) > Math.abs(Math.cos(f.yaw));
      const sx = alongX ? -Math.sign(Math.sin(f.yaw)) : 0, sz = alongX ? 0 : -Math.sign(Math.cos(f.yaw));
      for (let k = 0; k < 4; k++) { // the first gap ahead: fill it once it is close enough, and do not stack blocks in the way
        const x = px + sx * k, z = pz + sz * k;
        if (!w.get(x, y, z)) return k < 2 && this.canPlace(x, y, z) ? { x, y, z } : null;
      }
    }
    return r && this.canPlace(r.x + r.nx, r.y + r.ny, r.z + r.nz) ? { x: r.x + r.nx, y: r.y + r.ny, z: r.z + r.nz } : null;
  }
  placeLook(f, it) {
    const t = this.placeTarget(f);
    if (!t || (f.useHold > 10 && t.y > Math.floor(f.pos.y - 0.05))) return; // holding Use only extends the floor; press again to build upwards
    f.useCd = 4;
    this.placeAt(f, t.x, t.y, t.z, it.id);
    if (it.n <= 0) f.sel = 0;
  }
  canBreak(f, id) { return isPlaced(id) || (isLantern(id) && !!this.lamps && this.lamps[id - B.LANTERN].lit && id - B.LANTERN !== this.baseOf(f)); }
  tickBreak(f, info) {
    const o = f.eye(), d = lookDir(f.yaw, f.pitch);
    const r = this.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 4.5, true);
    if (!r || !this.canBreak(f, r.id)) { f.breakKey = null; return; }
    const k = r.x + ',' + r.y + ',' + r.z;
    if (f.breakKey !== k) { f.breakKey = k; f.breakT = 0; if (isLantern(r.id)) this.emit('lampHit', { f: this.ownerOf(r.id - B.LANTERN), by: f }); }
    f.breakT++;
    const pick = info && info.breaksBlocks, need = f.breakNeed = isLantern(r.id) ? (pick ? 16 : 40) : r.id === B.BRICK ? (pick ? 14 : 46) : pick ? 4 : 13;
    if (isLantern(r.id) && this.helps(this.ownerOf(r.id - B.LANTERN))) f.breakNeed = Math.round(need * (1 + 0.9 * Math.max(0, this.ease.slow)));
    if (f.breakT % 4 === 0) { f.swingT = 0; this.emit('dig', { f, pos: r }); }
    if (f.breakT < f.breakNeed) return;
    f.breakKey = null;
    if (isLantern(r.id)) { lampOut(this, r.id - B.LANTERN, f); this.send({ t: 'lamp', i: r.id - B.LANTERN }); } else this.breakAt(r.x, r.y, r.z, f);
  }
  breakAt(x, y, z, f) {
    const id = this.world.get(x, y, z); if (!isPlaced(id)) return;
    this.emit('break', { x, y, z, id });
    this.world.set(x, y, z, 0);
    const it = f && f.inv.find(i => i.id === (id === B.BRICK ? 'brick' : 'block')); if (it) it.n = Math.min(64, it.n + 1);
    if (this.net) this.send({ t: 'set', x, y, z, id: 0 });
  }

  // ------------------------------------------------------------ per-mode rules
  tickMode() {
    if (this.mode.secs && this.timeLeft > 0 && --this.timeLeft === 0) this.timeUp();
    if (this.state !== 'play') return;
    if (this.modeKey === 'crumble') this.tickCrumble();
    if (this.modeKey === 'skybridge') this.tickBridge();
    if (this.mode.lanterns) tickLanterns(this);
    if (this.modeKey === 'gauntlet' && this.waveWait > 0 && --this.waveWait === 0) this.nextWave();
    if (this.training) this.tickTraining();
    if (this.rings.length) this.tickRings();
    if (this.mode.crates || (this.twist && this.twist.crates)) this.tickCrates();
    if (this.twist) this.tickTwist();
    if (this.boss) for (let i = this.fighters.length - 1; i > 0; i--) if (this.fighters[i].minion && this.fighters[i].deadT > 12) this.fighters.splice(i, 1);
  }

  // ------------------------------------------------------------ shockwaves, falling bombs, helpers
  shockwave(f, o) {
    this.rings.push({ x: f.pos.x, y: f.pos.y, z: f.pos.z, r: 0.6, owner: f, hit: new Set(), ...o });
    this.emit('slam', { pos: { ...f.pos }, f });
  }
  tickRings() {
    for (const g of this.rings) {
      g.r += g.speed;
      for (const f of this.fighters) {
        if (f.dead || f.remote || f === g.owner || f.team === g.owner.team || g.hit.has(f)) continue;
        const d = Math.hypot(f.pos.x - g.x, f.pos.z - g.z);
        if (Math.abs(d - g.r) < 0.55 + g.speed * 0.5 && f.pos.y - g.y < 0.55 && f.pos.y - g.y > -1.5) {
          g.hit.add(f); const h = d || 1;
          this.hit(f, g.dmg, { src: g.owner, kind: 'boss', kx: (f.pos.x - g.x) / h, kz: (f.pos.z - g.z) / h, kb: 0.5, up: 0.4 });
        }
      }
    }
    this.rings = this.rings.filter(g => g.r < g.max);
  }
  dropBomb(x, z, owner) {
    const y = this.world.standY(Math.floor(x), Math.floor(z), 12, 2, 10);
    if (y == null) return;
    this.projectiles.push({ id: nextId++, kind: 'bomb', owner, power: 1, age: 6, dead: false, stuck: 0, pos: { x, y: y + 11, z }, prev: { x, y: y + 11, z }, vel: { x: 0, y: -0.12, z: 0 }, falling: true });
  }
  summon(boss, i, n) {
    const a = i / n * 6.283 + Math.random(), x = boss.pos.x + Math.cos(a) * 3, z = boss.pos.z + Math.sin(a) * 3;
    const y = this.world.standY(Math.floor(x), Math.floor(z), boss.pos.y, 2, 4); if (y == null) return;
    const f = new Fighter({ kind: 'bot', type: 'rusher', name: 'Helper', skill: 0.15 + boss.skill * 0.35, team: boss.team, scale: 0.55, baseHp: 5, minion: true, dmgMul: 0.12 + boss.skill * 0.14, color: boss.color, accent: boss.accent, crest: 'antenna' });
    f.giveKit(KITS.rumble); f.inv = [{ id: 'blade', n: 1, regenT: 0 }]; f.armor = 0;
    f.place({ x, y, z, yaw: a }); f.brain = new BotBrain(f, this); this.fighters.push(f);
    this.emit('respawn', { f });
  }

  // ------------------------------------------------------------ crates
  tickCrates() {
    const every = (this.twist && this.twist.crates) || this.mode.crates;
    if (--this.crateT <= 0 && this.crates.length < (every < 60 ? 6 : 3)) { this.crateT = Math.round(every * (0.8 + Math.random() * 0.4)); this.addCrate(); }
    for (const c of this.crates) {
      if (c.fall > 0) { c.fall = Math.max(0, c.fall - 0.5); continue; }
      const f = this.fighters.find(o => !o.dead && !o.boss && Math.abs(o.pos.x - c.x) < 0.95 && Math.abs(o.pos.z - c.z) < 0.95 && Math.abs(o.pos.y - c.y) < 1.6);
      if (f) { c.gone = true; this.openCrate(f, c); }
    }
    this.crates = this.crates.filter(c => !c.gone);
  }
  addCrate() {
    const c = this.map.center, R = this.map.radius * 0.8;
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R, x = Math.floor(c[0] + Math.cos(a) * r), z = Math.floor(c[2] + Math.sin(a) * r);
      const y = this.world.standY(x, z, 12, 2, 8);
      if (y == null || this.world.get(x, Math.floor(y - 0.1), z) === B.BOUNCE) continue;
      const kinds = Object.keys(CRATE_KINDS);
      this.crates.push({ id: nextId++, x: x + 0.5, y, z: z + 0.5, kind: kinds[Math.floor(Math.random() * kinds.length)], fall: 9 });
      this.emit('crateDrop', { pos: { x: x + 0.5, y, z: z + 0.5 } });
      return;
    }
  }
  openCrate(f, c) {
    f.stats.crates = (f.stats.crates || 0) + 1;
    if (c.kind === 'heal') f.hp = Math.min(f.maxHp, f.hp + 10);
    if (c.kind === 'guard') f.absorb = Math.max(f.absorb, 10);
    if (c.kind === 'swift') f.speedT = Math.max(f.speedT, 220);
    if (c.kind === 'might') f.mightT = 180;
    if (c.kind === 'spring') f.springT = 260;
    if (c.kind === 'shock') this.shockwave(f, { max: 8, dmg: 5, speed: 0.5 });
    this.emit('crate', { f, kind: c.kind, name: CRATE_KINDS[c.kind].name, pos: { x: c.x, y: c.y, z: c.z } });
  }

  // ------------------------------------------------------------ Mayhem
  passPotato(to) { this.potato.f = to; this.potato.hold = 12; this.emit('potato', { f: to }); }
  tickTwist() {
    const t = this.twist;
    if (t.rain && this.timeLeft % 9 === 0) { const c = this.map.center, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * this.map.radius * 0.85; this.dropBomb(c[0] + Math.cos(a) * r, c[2] + Math.sin(a) * r, null); }
    if (t.potato) {
      if (!this.potato) { const al = this.fighters.filter(f => !f.dead); this.potato = { f: al[Math.floor(Math.random() * al.length)], t: 260 }; this.emit('potato', { f: this.potato.f }); }
      const p = this.potato;
      if (--p.t % 20 === 0 && p.t <= 100 && p.t > 0) this.emit('potatoTick', { f: p.f, n: p.t / 20 });
      if (p.t <= 0 && !p.f.dead) { this.emit('explode', { pos: { x: p.f.pos.x, y: p.f.pos.y + 1, z: p.f.pos.z } }); this.kill(p.f, null, 'bomb'); this.potato = null; }
    }
  }
  timeUp() {
    if (this.net && !this.host) return;
    if (this.modeKey === 'gauntlet' || this.modeKey === 'rumble' || this.modeKey === 'titan') {
      const alive = this.fighters.filter(f => !f.dead).sort((a, b) => b.hp - a.hp);
      this.endRound(this.modeKey === 'rumble' ? alive[0] : null, 'time'); return;
    }
    if (this.mode.lanterns) { // most lanterns put out, then the most health, then the most damage done
      const key = f => [f.lampsOut || 0, f.dead ? 0 : Math.round((f.hp + f.absorb) * 10), Math.round(f.stats.dealt)];
      const left = this.fighters.filter(f => !f.out).sort((x, y) => { const p = key(x), q = key(y); return q[0] - p[0] || q[1] - p[1] || q[2] - p[2]; });
      this.endRound(left.length > 1 && this.net && key(left[0]).join() === key(left[1]).join() ? null : left[0] || null, 'time'); return;
    }
    const [a, b] = this.fighters;
    if (this.modeKey === 'skybridge') {
      const i = this.scores[0] === this.scores[1] ? -1 : this.scores[0] > this.scores[1] ? 0 : 1;
      if (i < 0 && !this.overtime) { this.overtime = true; this.timeLeft = 90 * 20; this.emit('msg', { text: 'Overtime: next goal wins' }); return; }
      this.state = 'play'; this.finishRound(i < 0 ? null : this.fighters[i], 'time');
      if (this.net) this.send({ t: 'roundEnd', win: i < 0 ? null : i === 0 ? 'host' : 'guest', reason: 'time', scores: this.scores, over: true });
      return;
    }
    const c = this.map.center;
    const mid = f => -Math.hypot(f.pos.x - c[0], f.pos.z - c[2]);
    const score = f => this.mode.noDamage ? (this.modeKey === 'crumble' ? f.pos.y : -Math.hypot(f.pos.x - c[0], f.pos.z - c[2])) : f.hp + f.absorb;
    let d = score(a) - score(b);
    if (Math.abs(d) < 0.01 && this.modeKey === 'mayhem') d = mid(a) - mid(b); // level on health: whoever holds the middle
    this.endRound(Math.abs(d) < 0.01 ? null : d > 0 ? a : b, 'time');
  }
  nextWave() {
    const bot = this.fighters[1];
    const spec = this.opts.waveSpecs ? this.opts.waveSpecs[this.wave] : pickBot(0.2 + this.wave * 0.15);
    const t = BOT_TYPES[spec.type];
    bot.name = spec.name; bot.type = spec.type; bot.skill = spec.skill; bot.color = t.color; bot.accent = t.accent; bot.crest = t.crest; bot.look = (bot.look || 0) + 1;
    bot.clear(); bot.giveKit(this.kit); bot.offhand = null; bot.armor = 0.3;
    const me = this.me || this.fighters[0];
    const s = this.map.spawns.slice().sort((a, b) => Math.hypot(b.x - me.pos.x, b.z - me.pos.z) - Math.hypot(a.x - me.pos.x, a.z - me.pos.z))[0];
    bot.place(s); bot.brain = new BotBrain(bot, this);
    this.emit('waveStart', { n: this.wave + 1, of: this.mode.waves, f: bot });
  }
  tickCrumble() {
    for (const f of this.fighters) {
      if (f.dead || f.remote || !f.onGround) continue;
      const y = Math.floor(f.pos.y - 0.05);
      for (const [ox, oz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
        const x = Math.floor(f.pos.x + ox), z = Math.floor(f.pos.z + oz);
        if (this.touchTile(x, y, z, this.helps(f) ? Math.round(10 + 8 * this.ease.heal) : 10) && this.net) this.send({ t: 'crumb', x, y, z });
      }
    }
    for (const [k, v] of this.crumb) {
      if (--v.t <= 0) {
        this.crumb.delete(k);
        if (isTile(this.world.get(v.x, v.y, v.z))) { this.world.set(v.x, v.y, v.z, 0); this.emit('crumble', { x: v.x, y: v.y, z: v.z }); }
      }
    }
  }
  touchTile(x, y, z, t = 10) {
    const id = this.world.get(x, y, z);
    if (id !== B.TILE && id !== B.TILE_ALT) return false;
    this.world.set(x, y, z, B.TILE_WARN);
    this.crumb.set(x + ',' + y + ',' + z, { x, y, z, t });
    return true;
  }
  tickBridge() {
    this.fighters.forEach((f, i) => {
      if (f.dead || f.remote) return;
      const gi = 1 - this.spawnIndex(i), g = this.map.goals[gi];
      const inGoal = (g2) => f.pos.x > g2.x0 - 0.1 && f.pos.x < g2.x1 + 0.1 && f.pos.z > g2.z0 - 0.1 && f.pos.z < g2.z1 + 0.1 && f.pos.y < g2.y + 0.4;
      if (inGoal(g)) { if (this.net && !this.host) { if (!this.goalSent) { this.goalSent = true; this.send({ t: 'goal' }); } } else this.goal(f); }
      else if (inGoal(this.map.goals[1 - gi])) this.respawn(f); // own goal: just go home
    });
  }
  goal(f) {
    if (this.state !== 'play') return;
    this.scores[this.idx(f)]++;
    this.emit('goal', { f });
    const over = this.scores[this.idx(f)] >= this.mode.first || this.overtime;
    if (over) { this.finishRound(f, 'goal'); if (this.state !== 'over') { this.state = 'over'; this.winner = f; this.stateT = 50; this.emit('over', { winner: f }); } } else this.kickoff();
    if (this.net) this.send({ t: 'goalDone', by: f === this.me ? 'host' : 'guest', scores: this.scores, over });
  }
  kickoff() { // back to the islands after a goal
    this.resetFighters(); this.projectiles.length = 0; this.goalSent = false;
    this.state = 'countdown'; this.stateT = 50;
  }
  tickTraining() {
    this.ease = easeAt(this.training.behavior === 'insane' ? 1 : this.training.skill);
    for (const f of this.fighters) {
      const bow = f.inv.find(i => i.id === 'bow'), fruit = f.inv.find(i => i.id === 'sunfruit');
      if (bow && bow.n === 0) { f.refill = (f.refill || 0) + 1; if (f.refill > 60) { bow.n = 8; f.refill = 0; } }
      if (fruit && fruit.n === 0) { f.refill2 = (f.refill2 || 0) + 1; if (f.refill2 > 160) { fruit.n = 2; f.refill2 = 0; } }
    }
  }

  // ------------------------------------------------------------ messages from the other player
  onNet(m) {
    const other = this.fighters.find(f => f.remote);
    switch (m.t) {
      case 'hit': if (this.me && !this.me.dead) this.hit(this.me, Math.min(20, +m.dmg || 0), { ...m.o, src: other }); break;
      case 'died': if (other && !other.dead) { other.dead = true; other.deadT = 0; this.emit('death', { f: other, by: m.k ? this.me : null, cause: m.cause });
        if (this.mode.lanterns && m.k && this.me && !this.me.dead) { this.me.sparks = Math.min(199, this.me.sparks + Math.max(0, Math.min(199, +m.sparks || 0))); this.me.shards = Math.min(99, this.me.shards + Math.max(0, Math.min(99, +m.shards || 0))); }
        this.afterDeath(other, this.me);
      } break;
      case 'take': if (this.piles && this.piles[m.i]) this.piles[m.i].n = 0; break;
      case 'lamp': if (this.lamps && this.lamps[m.i] && other) lampOut(this, m.i, other); break;
      case 'alive': if (other && other.dead) { other.clear(); other.giveKit(this.kit); this.emit('respawn', { f: other }); } break;
      case 'proj': {
        if (!PROJ[m.kind] || this.projectiles.length > 80) break;
        this.projectiles.push({ id: 'r' + m.id, kind: m.kind, owner: other, power: m.power, age: 0, dead: false, stuck: 0, ghost: true, pos: { ...m.pos }, prev: { ...m.pos }, vel: { ...m.vel } });
        this.emit('shoot', { f: other, kind: m.kind, power: m.power });
        break;
      }
      case 'boom': {
        for (const p of this.projectiles) if (p.ghost && p.kind === m.kind) { p.dead = true; break; }
        if (m.kind === 'bomb') this.explode(m.pos, other, true); else if (m.kind === 'gust') this.gust(m.pos, other, true); else if (PROJ[m.kind]) this.splash(m.kind, m.pos, other, true);
        break;
      }
      case 'set': {
        const { x, y, z } = m, cur = this.world.get(x, y, z);
        if (m.id === 0 ? isPlaced(cur) : isPlaced(m.id) && cur === 0) {
          this.world.set(x, y, z, m.id);
          this.emit(m.id ? 'place' : 'break', { f: other, x, y, z, id: cur });
        }
        break;
      }
      case 'crumb': this.touchTile(m.x, m.y, m.z); break;
      case 'goal': if (this.host && other) this.goal(other); break;
      case 'goalDone': if (!this.host) {
        this.scores = [m.scores[1], m.scores[0]];
        const f = m.by === 'guest' ? this.me : other;
        this.emit('goal', { f });
        if (m.over) { this.state = 'play'; this.state = 'over'; this.winner = f; this.stateT = 50; this.emit('roundEnd', { winner: f, over: true }); this.emit('over', { winner: f }); } else this.kickoff();
      } break;
      case 'round': if (!this.host) { this.scores = [m.scores[1], m.scores[0]]; this.startRound({ n: m.n }); } break;
      case 'roundEnd': if (!this.host) {
        this.scores = [m.scores[1], m.scores[0]];
        this.state = 'play'; this.finishRound(m.win === null ? null : m.win === 'guest' ? this.me : other, m.reason);
        if (m.over && this.state !== 'over') { this.state = 'over'; this.winner = this.roundWinner; this.stateT = 50; this.emit('over', { winner: this.winner }); }
      } break;
    }
  }
}
