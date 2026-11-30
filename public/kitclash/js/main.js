// Ties everything together: input, the game loop, starting and finishing matches.

import { View } from './render.js';
import { Match } from './match.js';
import { Save, COLORS } from './save.js';
import { Sound } from './audio.js';
import { UI } from './ui.js';
import { Hud } from './hud.js';
import { FriendLink } from './net.js';
import { LOCKER } from './rewards.js';
import { Music } from './music.js';
import { Chatter, Hype } from './chatter.js';
import { Board } from './board.js';
import { buy } from './lantern.js';
import { MODES, DIFFICULTY, BOT_TYPES, TWISTS, pickBot, lineup, easeAt, rankedSkill, rankedEase } from './data.js';

const TICK = 1 / 20;
const pickOf = a => a[Math.floor(Math.random() * a.length)];

class App {
  constructor() {
    this.save = new Save();
    this.sound = new Sound(this.save.d.settings);
    this.music = new Music(this.sound, this.save.d.settings); this.music.play('menu');
    this.look = null;
    this.canvas = document.getElementById('view');
    this.view = new View(this.canvas, this.save.d.settings);
    this.hud = new Hud();
    this.board = new Board(this);
    this.ui = new UI(this);
    this.match = null; this.run = null; this.friend = null;
    this.playing = false; this.paused = false; this.locked = false; this.noLock = false; this.lockFails = 0;
    this.keys = new Set(); this.mouse = { l: false, r: false }; this.clicks = 0; this.wheel = 0; this.tapW = 0; this.dblSprint = false; this.selReq = -1;
    this.acc = 0; this.last = performance.now();
    this.bindInput();
    window.addEventListener('resize', () => { this.view.resize(); this.redraw(); });
    this.attract();
    this.ui.show(this.save.d.seenHelp ? 'home' : 'home');
    if (this.save.leftEarly) { const l = this.save.leftEarly; this.ui.toast(`You left a ranked ${MODES[l.mode].name} match, so it counted as a loss (${l.delta} points).`); }
    requestAnimationFrame(t => this.frame(t));
  }

  // ---------------------------------------------------------------- matches
  attract() { // a still scene behind the menus
    const map = pickOf(['meadow', 'shore', 'canyon', 'snowfield']), a = { ...this.me(), kind: 'bot', type: 'ace', skill: 0.5 }, r = this.save.d.rivals[0];
    const b = r && BOT_TYPES[r.type] ? { kind: 'bot', type: r.type, name: r.name, skill: r.skill } : pickBot(0.6); // a rival waits for you, if you have one
    this.music.play('menu');
    this.match = new Match({ mode: 'classic', map, attract: true, fighters: [a, b] });
    for (const f of this.match.fighters) f.onGround = true;
    this.run = null; this.playing = false; this.paused = false;
    this.view.setMatch(this.match); this.hud.stop();
  }
  me() { const d = this.save.d, c = COLORS[d.color], w = this.look || d.wear; return { kind: 'player', name: 'You', color: c[0], accent: c[1], crest: w.crest, skin: w.skin, spark: w.spark }; }
  dress() { // show locker changes on the fighter behind the menus
    if (this.playing || !this.match || !this.match.opts.attract) return;
    Object.assign(this.match.fighters[0], (({ color, accent, crest, skin, spark }) => ({ color, accent, crest, skin, spark }))(this.me()));
    this.match.fighters[0].look = (this.match.fighters[0].look || 0) + 1; this.redraw();
  }
  showSpark() { // a sample of the knockout effect, next to your fighter
    const f = this.match.fighters[0], d = { x: -Math.sin(f.yaw), z: -Math.cos(f.yaw) };
    this.view.event({ t: 'death', cause: 'melee', by: f, f: { pos: { x: f.pos.x + d.z * 1.1, y: f.pos.y, z: f.pos.z - d.x * 1.1 }, color: '#8fc95a', accent: '#f1ffd9', scale: 1 } });
    this.sparkUntil = performance.now() + 1200;
  }
  begin(run, opts) {
    this.run = run;
    this.match = new Match(opts);
    this.view.setMatch(this.match);
    this.hud.start(this.match, run);
    this.hype = new Hype(this.match, (t, p) => { this.hud.shout(t, p); this.sound.shout(p); if (p >= 4) this.sound.crowd(0.12, 0.9); });
    this.chat = new Chatter(this.match, (f, t) => { this.view.say(f, t); this.sound.talk(f, this.match.me); }, run.rival);
    this.music.play(opts.mode === 'titan' ? 'boss' : opts.mode === 'mayhem' || opts.mode === 'rumble' ? 'mayhem' : opts.mode === 'training' ? 'menu' : 'battle');
    this.playing = true; this.paused = false; this.acc = 0; this.clicks = 0; this.selReq = -1; this.mouse.l = this.mouse.r = false;
    this.ui.show('none');
    this.lock();
  }
  rollMap(k, want) { const m = MODES[k].maps; return want && want !== 'any' && m.includes(want) ? want : pickOf(m); }
  playCasual(k, want) {
    if (!this.save.owns(k)) return;
    if (!want) want = k === 'classic' ? 'flat' : 'any';
    const diff = this.save.d.difficulty, [a, b] = DIFFICULTY[diff].skill, top = DIFFICULTY[diff].type || null, off = top ? 0 : 0.1 * this.save.d.slump; // a losing run makes the bots ease off
    const sk = () => (a + Math.random() * (b - a)) * (1 - off), ease = easeAt(DIFFICULTY[diff].ease - off);
    const { fighters, waveSpecs, skill } = lineup(k, sk, this.me(), ease, top);
    let rival = null;
    if (!top && !MODES[k].waves && !MODES[k].bots && !MODES[k].boss && this.save.d.rivals.length && Math.random() < 0.4) { // an old rival shows up
      rival = pickOf(this.save.d.rivals); fighters[1] = { kind: 'bot', type: BOT_TYPES[rival.type] ? rival.type : 'strafer', name: rival.name, skill: Math.max(a, Math.min(b, rival.skill)) * (1 - off) };
      this.ui.toast(`Your rival is back: ${rival.name}`);
    }
    this.begin({ kind: 'casual', mode: k, want, diff, skill: fighters[1].skill, rival: rival && rival.name }, { mode: k, map: this.rollMap(k, want), fighters, waveSpecs, ease });
  }
  playRanked(k) {
    if (!this.save.d.ranked || !this.save.owns(k)) return;
    const rp = this.save.rank(k).rp;
    const ease = rankedEase(rp), { fighters, waveSpecs, skill } = lineup(k, () => rankedSkill(rp), this.me(), ease);
    this.save.startRanked(k, skill);
    this.begin({ kind: 'ranked', mode: k, skill }, { mode: k, map: this.rollMap(k), fighters, waveSpecs, ease, ranked: true });
  }
  playTraining() {
    const bot = pickBot(0.3, Math.random, 'strafer'); bot.name = 'Training bot'; bot.color = '#8fc95a'; bot.accent = '#f1ffd9'; bot.crest = 'leaf';
    this.begin({ kind: 'training' }, { mode: 'training', map: 'flat', fighters: [this.me(), bot], training: { ...this.save.d.training } });
  }
  trainingChanged() { if (this.match && this.match.training) Object.assign(this.match.training, this.save.d.training); }
  again() {
    const r = this.last_;
    if (!r) return this.ui.show('home');
    if (r.kind === 'ranked') this.playRanked(r.mode); else if (r.kind === 'friend') this.ui.show('friend'); else this.playCasual(r.mode, r.want);
  }

  // the match is over: hand out points and show the result
  finish() {
    const m = this.match, run = this.run, won = m.winner === m.me, loseAnyway = ['gauntlet', 'rumble', 'titan'].includes(m.modeKey) || (m.mode.lanterns && !m.net), draw = !m.winner && !loseAnyway;
    this.playing = false; this.last_ = run;
    this.unlock(); this.hud.stop();
    const other = m.fighters[1];
    let award = null, rank = null;
    const flawless = won && m.mode.first > 1 && m.scores[1 - m.idx(m.me)] === 0;
    if (run.kind === 'ranked') rank = this.save.rankedResult(run.mode, won, run.skill, draw);
    award = this.save.award({ mode: run.mode, won, draw, ranked: run.kind === 'ranked', friend: run.kind === 'friend', difficulty: run.diff || 'normal', flawless, botSkill: run.skill || 0, style: won ? this.hype.style : 0, revenge: won && !!run.rival });
    const softer = run.kind === 'casual' && run.diff !== 'insane' && !won && !draw && this.save.d.slump < 4;
    if (run.kind === 'casual' && run.diff !== 'insane' && !draw) this.save.ran(won);
    const duel = run.kind !== 'friend' && m.fighters.filter(f => !f.minion).length === 2 && !m.boss && m.modeKey !== 'gauntlet', st = m.me.stats;
    if (duel && won && run.rival) this.save.dropRival(run.rival);
    if (duel && !won && !draw) this.save.addRival(other);
    const got = this.save.progress({ mode: run.mode, won, draw, flawless, ranked: run.kind === 'ranked', difficulty: run.diff, kos: st.kos, crits: st.crits, bestCombo: st.bestCombo, shotHits: st.shotHits, crates: st.crates || 0, style: this.hype.style, calls: this.hype.count, revenge: won && !!run.rival, botType: duel ? other.type : null, lamps: m.me.lampsOut || 0, boss: won && m.boss ? m.boss.boss : null });
    for (const g of got) { award.lines.push(g); award.total += g[1]; }
    if (got.length) this.sound.ui('unlock');
    if (rank && rank.to.index > rank.from.index) this.sound.ui('rankup');
    const who = m.boss ? `Against ${m.boss.name}` : m.modeKey === 'rumble' ? 'Against four bots' : m.mode.lanterns ? `${m.me.lampsOut || 0} ${m.me.lampsOut === 1 ? 'lantern' : 'lanterns'} put out${m.net ? ' against ' + other.name : ''}` : m.modeKey === 'gauntlet' ? `${m.wave} of ${m.mode.waves} bots beaten` : `${m.scores[m.idx(m.me)]} to ${m.scores[1 - m.idx(m.me)]} against ${other.name}`;
    this.ui.show('result', { won, draw, award, rank, stats: m.me.stats, style: this.hype.summary(), softer, title: `${m.mode.name}: ${who}`, friend: run.kind === 'friend' });
    if (run.kind !== 'training') this.board.post();
    const keep = this.match; setTimeout(() => { if (this.match === keep && !this.playing) this.attract(); }, 250);
  }
  leave() {
    const run = this.run;
    this.playing = false; this.paused = false; this.unlock();
    if (run && run.kind === 'ranked') { const r = this.save.rankedResult(run.mode, false, run.skill); this.save.award({ mode: run.mode, won: false }); this.ui.toast(`You left, so it counted as a loss (${r.delta} ranked points).`); }
    if (run && run.kind === 'friend') this.stopFriend();
    this.attract();
    this.ui.show(run && run.kind === 'training' ? 'training' : run && run.kind === 'ranked' ? 'ranked' : 'home');
  }

  // ---------------------------------------------------------------- friend duels
  newLink(isHost) {
    this.stopFriend();
    const link = new FriendLink(isHost);
    this.friend = { link, isHost, phase: isHost ? 'hosting' : 'joining', code: null };
    link.on(m => { if (this.friend && this.friend.link === link) this.onFriend(m); });
    return link;
  }
  async hostFriend() {
    if (!window.RTCPeerConnection) { this.ui.show('friend', { error: 'This browser cannot connect to another player.' }); return; }
    const link = this.newLink(true); this.ui.show('friend');
    try { await link.host(code => { if (this.friend && this.friend.link === link) { this.friend.code = code; if (this.ui.screen === 'friend') this.ui.refresh(); } }); } catch (e) { this.friendError(link, e); }
  }
  async joinFriend(raw) {
    const code = String(raw || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (code.length !== 8) { this.ui.show('friend', { error: 'A code has eight letters and numbers.' }); return; }
    if (!window.RTCPeerConnection) { this.ui.show('friend', { error: 'This browser cannot connect to another player.' }); return; }
    const link = this.newLink(false); this.ui.show('friend');
    try {
      await link.join(code);
      setTimeout(() => { if (!link.open && !link.closed) this.friendError(link, new Error('Could not connect the two computers. Some networks block this; try another network.')); }, 20000);
    } catch (e) { this.friendError(link, e); }
  }
  friendError(link, e) {
    if (!this.friend || this.friend.link !== link) return;
    this.stopFriend();
    if (this.ui.screen === 'friend') this.ui.show('friend', { error: e.message || 'Could not connect.' });
  }
  stopFriend() { if (this.friend) { const l = this.friend.link; this.friend = null; l.close(); } }
  startFriend(k) {
    const f = this.friend; if (!f || !f.link.open || !this.save.owns(k)) return;
    const map = this.rollMap(k, k === 'classic' ? pickOf(MODES.classic.maps) : 'any');
    f.link.send({ t: 'start', mode: k, map, color: this.save.d.color, wear: this.save.d.wear });
    this.beginFriend(k, map, f.theirColor);
  }
  beginFriend(k, map, theirColor) {
    const f = this.friend, c = COLORS[theirColor] || COLORS[1];
    const w = f.theirWear || {}, them = { kind: 'remote', name: 'Friend', color: c[0], accent: c[1], crest: w.crest || 'plume', skin: w.skin, spark: w.spark };
    f.link.latest = null; f.phase = 'ready';
    this.begin({ kind: 'friend', mode: k }, { mode: k, map, fighters: [this.me(), them], net: f.link, host: f.isHost });
  }
  cleanWear(w) { const out = {}; if (w && typeof w === 'object') for (const g of Object.keys(LOCKER)) if (LOCKER[g].items[w[g]]) out[g] = w[g]; return out; }
  onFriend(m) {
    const f = this.friend;
    if (m.t === '_open') { f.phase = 'ready'; f.link.send({ t: 'hello', color: this.save.d.color, wear: this.save.d.wear }); if (this.ui.screen === 'friend') this.ui.refresh(); this.sound.ui('unlock'); return; }
    if (m.t === '_lost') {
      this.friend = null;
      if (this.playing && this.run && this.run.kind === 'friend') { this.playing = false; this.unlock(); this.attract(); this.ui.show('friend', { error: 'Your friend disconnected.' }); } else if (this.ui.screen === 'friend') this.ui.show('friend', { error: 'The connection was lost.' });
      return;
    }
    if (m.t === 'hello' || m.t === 'start') f.theirWear = this.cleanWear(m.wear);
    if (m.t === 'hello') { f.theirColor = Math.floor(+m.color) || 0; return; }
    if (m.t === 'start' && !f.isHost) {
      if (!MODES[m.mode] || !MODES[m.mode].friend || !MODES[m.mode].maps.includes(m.map)) return;
      f.theirColor = Math.floor(+m.color) || 0;
      if (this.playing && this.run.kind !== 'friend') this.leave();
      if (this.friend) this.beginFriend(m.mode, m.map, f.theirColor);
      return;
    }
    if (this.playing && this.run && this.run.kind === 'friend') this.match.onNet(m);
  }

  // ---------------------------------------------------------------- input
  lock() {
    if (this.noLock) return;
    const c = this.canvas;
    const ask = o => { try { return c.requestPointerLock(o); } catch (err) { return Promise.reject(err); } };
    const p = ask({ unadjustedMovement: true }); // raw mouse movement where the system offers it
    this.lockPromise = !!(p && p.catch);
    if (this.lockPromise) p.catch(err => {
      if (err && err.name === 'NotSupportedError') { const q = ask(); if (q && q.catch) q.catch(() => this.askClick()); } else this.askClick();
    });
  }
  askClick() { if (this.playing && !this.locked) { this.lockFails++; this.paused = this.run.kind !== 'friend'; this.ui.show('click'); } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  resume() {
    if (!this.playing) return;
    this.paused = false; this.ui.show('none'); this.keys.clear(); this.mouse.l = this.mouse.r = false; this.clicks = 0;
    this.lock();
  }
  pause() {
    if (!this.playing || this.ui.screen === 'pause') return;
    this.paused = this.run.kind !== 'friend';
    this.keys.clear(); this.mouse.l = this.mouse.r = false; this.clicks = 0;
    this.ui.show('pause');
  }
  get active() { return this.playing && !this.paused && (this.locked || this.noLock) && this.ui.el.hidden; }

  bindInput() {
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.canvas;
      if (this.locked && this.playing && this.ui.screen === 'click') { this.paused = false; this.ui.show('none'); }
      if (this.locked && !this.playing) this.unlock();
      if (!this.locked && this.playing && this.match.state !== 'over' && this.ui.el.hidden) this.pause();
    });
    document.addEventListener('pointerlockerror', () => { if (!this.lockPromise) this.askClick(); });
    document.addEventListener('mousemove', e => {
      if (!this.active || !this.match.me || this.match.me.dead) return;
      let dx = e.movementX, dy = e.movementY;
      if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; // ignore the odd browser glitch
      const s = 0.0022 * this.save.d.settings.sens * (this.match.me.useKind === 'bow' ? 0.8 : 1), f = this.match.me;
      f.yaw -= dx * s; f.pitch -= dy * s * (this.save.d.settings.invert ? -1 : 1);
      f.pitch = Math.max(-1.56, Math.min(1.56, f.pitch));
    });
    document.addEventListener('mousedown', e => {
      if (!this.active) return;
      e.preventDefault();
      if (e.button === 0) { this.mouse.l = true; this.clicks++; }
      if (e.button === 2) this.mouse.r = true;
    });
    document.addEventListener('mouseup', e => { if (e.button === 0) this.mouse.l = false; if (e.button === 2) this.mouse.r = false; });
    document.addEventListener('contextmenu', e => { if (this.playing) e.preventDefault(); });
    document.addEventListener('wheel', e => { if (this.active) { this.wheel += Math.sign(e.deltaY); e.preventDefault(); } }, { passive: false });
    window.addEventListener('keydown', e => {
      if (e.code === 'Escape' && this.playing) {
        if (this.ui.screen === 'pause') { if (this.noLock) this.resume(); } else if (this.noLock || !this.locked) this.pause();
        return;
      }
      if (!this.active) return;
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Slash', 'Quote', 'Backspace'].includes(e.code) || (!e.metaKey && !e.ctrlKey && e.key.length === 1)) e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'KeyW') { const now = performance.now(); if (now - this.tapW < 260) this.dblSprint = true; this.tapW = now; }
      this.keys.add(e.code);
      const d = /^Digit([1-9])$/.exec(e.code);
      if (d && this.hud.shopOpen) { const no = buy(this.match, this.match.me, +d[1] - 1); if (no) { this.sound.ui('deny'); this.hud.sub(no, 1.6); } } else if (d) this.selReq = +d[1] - 1;
      if (e.code === 'KeyF') this.hud.toggleShop();
    });
    window.addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'KeyW') this.dblSprint = false; });
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.l = this.mouse.r = false; if (this.playing && this.match.state !== 'over' && this.ui.el.hidden) this.pause(); });
    window.addEventListener('beforeunload', e => { if (this.playing && this.run && this.run.kind === 'ranked' && this.match.state !== 'over') { e.preventDefault(); e.returnValue = ''; } });
  }
  readInput() {
    const f = this.match.me; if (!f) return;
    const k = this.keys, i = f.input, on = this.active;
    i.f = on ? (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0) : 0;
    i.s = on ? (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) : 0;
    i.jump = on && k.has('Space');
    i.sneak = on && k.has('KeyC');
    i.sprint = on && (k.has('ShiftLeft') || k.has('ShiftRight') || this.dblSprint || this.save.d.settings.autoSprint);
    i.use = on && (this.mouse.r || k.has('KeyE'));
    i.attackHeld = on && this.mouse.l;
    i.attack = on ? Math.min(1, this.clicks) : 0; this.clicks = 0;
    if (this.wheel && f.inv.length) { i.sel = ((f.sel + Math.sign(this.wheel)) % f.inv.length + f.inv.length) % f.inv.length; this.wheel = 0; }
    if (this.selReq >= 0) { i.sel = this.selReq; this.selReq = -1; }
  }

  // ---------------------------------------------------------------- loop
  redraw() { if (this.match) this.view.draw(1, 0, { mode: this.playing ? 'first' : 'still', focus: this.ui && this.ui.screen === 'locker' ? 'locker' : null }); } // a resized canvas is empty until drawn again
  step() { // one game tick
    const m = this.match;
    if (this.playing) this.readInput();
    if (m.me) { m.me.pyaw = m.me.yaw; m.me.ppitch = m.me.pitch; }
    m.tick();
    const ev = m.events; m.events = [];
    for (const e of ev) {
      this.view.event(e);
      this.sound.event(e, m); this.hud.event(e); this.hype.event(e); this.chat.event(e);
      if (e.t === 'death' && e.by === m.me && e.f !== m.me && !e.f.minion) this.sound.crowd(0.1, 0.8);
      if (e.t === 'goal' && e.f === m.me) this.sound.crowd(0.18, 1.4);
      if (e.t === 'roundStart' && m.mode.first > 1 && Math.max(...m.scores) >= m.mode.first - 1) this.music.rate = 1.08; // match point
      if (e.t === 'finished') { this.finish(); return; }
    }
  }
  frame(now) {
    requestAnimationFrame(t => this.frame(t));
    const dt = Math.min(0.25, (now - this.last) / 1000); this.last = now;
    if (this.active && this.match.me && !this.match.me.dead) { // the arrow keys also turn the view
      const k = this.keys, f = this.match.me, s = 2.6 * this.save.d.settings.sens * dt;
      f.yaw += ((k.has('ArrowLeft') ? 1 : 0) - (k.has('ArrowRight') ? 1 : 0)) * s;
      f.pitch = Math.max(-1.56, Math.min(1.56, f.pitch + ((k.has('ArrowUp') ? 1 : 0) - (k.has('ArrowDown') ? 1 : 0)) * s * 0.7));
    }
    if (!this.playing) { // menus: nothing moves, so a few frames a second are enough
      const lively = now < (this.sparkUntil || 0), wait = lively ? 30 : 250;
      if (now - (this.stillAt || 0) > wait) { this.stillAt = now; this.view.draw(1, lively ? dt : 0, { mode: 'still', focus: this.ui.screen === 'locker' ? 'locker' : null }); }
      return;
    }
    if (!this.paused) {
      this.acc += dt;
      let n = 0;
      while (this.acc >= TICK && n++ < 6) { this.acc -= TICK; this.step(); if (this.paused || !this.playing) break; }
      if (n >= 6) this.acc = 0;
    }
    const a = Math.min(1, this.acc / TICK);
    if (!this.playing) { this.stillAt = 0; return; }
    this.view.draw(a, this.paused ? 0 : dt, { mode: 'first' });
    this.hud.draw(dt);
  }
}

function start() {
  let ok = false;
  try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch { ok = false; }
  if (!ok) { document.getElementById('ui').innerHTML = '<div class="panel narrow"><h1>Kitclash</h1><p class="lead">This browser cannot show 3D graphics (WebGL 2), which the game needs. Try a current version of Chrome, Edge, Firefox or Safari.</p></div>'; return; }
  const app = new App();
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.kc = app; // for local testing only
  if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) app.ui.toast('Kitclash needs a keyboard and a mouse or trackpad.');
}
start();
