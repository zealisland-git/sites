// All sounds are made on the spot with Web Audio: no sound files.

export class Sound {
  constructor(settings) { this.settings = settings; this.ctx = null; this.listener = null; }
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      this.out = this.ctx.createGain(); this.out.connect(this.ctx.destination);
      const n = this.ctx.sampleRate, b = this.ctx.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.noise = b;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.out.gain.value = this.settings.volume;
  }
  setVolume() { if (this.out) this.out.gain.value = this.settings.volume; }
  tone(freq, dur, o = {}) {
    if (!this.ctx || !this.settings.volume) return;
    const t = this.ctx.currentTime + (o.at || 0), osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    const v = (o.v ?? 0.2) * (o.gain ?? 1);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); this.route(g, o.pan); osc.start(t); osc.stop(t + dur + 0.02);
  }
  hiss(dur, o = {}) {
    if (!this.ctx || !this.settings.volume) return;
    const t = this.ctx.currentTime + (o.at || 0), s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.freq || 1000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur); f.Q.value = o.q ?? 1;
    const v = (o.v ?? 0.2) * (o.gain ?? 1);
    g.gain.setValueAtTime(Math.max(0.0002, v), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); this.route(g, o.pan); s.start(t, Math.random() * 0.6); s.stop(t + dur + 0.02);
  }
  route(node, pan) {
    if (pan && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node.connect(p); p.connect(this.out); } else node.connect(this.out);
  }
  // volume and left/right balance for something at a position, heard by the player
  place(pos, me) {
    if (!me || !pos) return { gain: 0.8, pan: 0 };
    const dx = pos.x - me.pos.x, dz = pos.z - me.pos.z, dy = pos.y - me.pos.y, d = Math.hypot(dx, dy, dz);
    if (d < 0.5) return { gain: 1, pan: 0 };
    const side = (Math.cos(me.yaw) * dx - Math.sin(me.yaw) * dz) / d;
    return { gain: 1 / (1 + Math.max(0, d - 3) * 0.13), pan: side * 0.6 };
  }
  ui(kind) {
    if (kind === 'click') this.tone(520, 0.07, { type: 'triangle', v: 0.12, to: 700 });
    if (kind === 'back') this.tone(420, 0.07, { type: 'triangle', v: 0.1, to: 300 });
    if (kind === 'deny') { this.tone(180, 0.12, { type: 'square', v: 0.06 }); this.tone(150, 0.16, { type: 'square', v: 0.06, at: 0.08 }); }
    if (kind === 'unlock') [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.28, { type: 'triangle', v: 0.16, at: i * 0.08 }));
    if (kind === 'rankup') [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.4, { type: 'triangle', v: 0.16, at: i * 0.09 }));
    if (kind === 'tick') this.tone(880, 0.035, { type: 'triangle', v: 0.05 });
  }
  crowd(v = 0.16, len = 1.1) { // a cheer from the stands
    this.hiss(len, { freq: 700, to: 1300, q: 0.5, v }); this.hiss(len * 0.8, { freq: 1900, to: 1200, q: 0.8, v: v * 0.6, at: 0.06 });
    for (let i = 0; i < 4; i++) this.tone(380 + Math.random() * 260, len * 0.5, { type: 'sawtooth', v: 0.012, to: 520 + Math.random() * 300, at: Math.random() * 0.25 });
  }
  shout(pts) { const n = Math.min(4, 1 + pts); for (let i = 0; i < n; i++) this.tone([523, 659, 784, 1047, 1319][i], 0.11, { type: 'square', v: 0.06, at: i * 0.055 }); }
  talk(f, me) { // little blips, pitched by who is speaking
    const base = f.boss ? 110 : 260 + (f.id * 53) % 260, o = this.place(f.pos, me);
    for (let i = 0; i < 4; i++) this.tone(base * (0.9 + Math.random() * 0.35), 0.055, { type: 'square', v: 0.05, at: i * 0.07, ...o });
  }
  event(e, m) {
    if (!this.ctx) return;
    const me = m.me, at = p => this.place(p, me);
    switch (e.t) {
      case 'swing': this.hiss(0.1, { freq: 900, to: 400, v: 0.1, ...at(e.f.pos) }); break;
      case 'hit': {
        const o = at(e.target.pos);
        if (e.kind === 'arrow') { this.tone(300, 0.09, { type: 'square', v: 0.1, to: 120, ...o }); if (e.src === me) this.tone(1250, 0.12, { v: 0.16, to: 1500 }); } else if (e.kind === 'pebble' || e.kind === 'gust') this.tone(240, 0.1, { type: 'triangle', v: 0.16, to: 120, ...o });
        else { const up = e.src === me ? Math.min(8, me.stats.combo) : 0; if (up > 1) this.tone(330 * Math.pow(1.122, up), 0.09, { type: 'square', v: 0.06 }); this.tone(190, 0.12, { type: 'triangle', v: 0.26, to: 70, ...o }); this.hiss(0.08, { freq: 1600, v: 0.14, ...o }); }
        if (e.crit && e.kind === 'melee') { this.tone(700, 0.14, { type: 'square', v: 0.07, to: 1200, ...o }); this.hiss(0.12, { freq: 3500, v: 0.12, ...o }); }
        if (e.target === me && e.dmg > 0) this.tone(130, 0.18, { type: 'sawtooth', v: 0.12, to: 60 });
        break;
      }
      case 'blocked': this.tone(420, 0.12, { type: 'square', v: 0.1, to: 260, ...at(e.f.pos) }); this.hiss(0.07, { freq: 2400, v: 0.12, ...at(e.f.pos) }); break;
      case 'shieldBreak': this.tone(260, 0.35, { type: 'sawtooth', v: 0.14, to: 80, ...at(e.f.pos) }); this.hiss(0.3, { freq: 1800, to: 300, v: 0.2, ...at(e.f.pos) }); break;
      case 'shieldReady': if (e.f === me) [520, 780].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', v: 0.14, at: i * 0.07 })); break;
      case 'lampOut': this.tone(700, 0.7, { type: 'sawtooth', v: 0.12, to: 60 }); this.hiss(0.6, { freq: 3000, to: 400, v: 0.22 }); break;
      case 'lampHit': if (e.f === me) [700, 560, 700, 560].forEach((f, i) => this.tone(f, 0.1, { type: 'square', v: 0.09, at: i * 0.11 })); break;
      case 'dark': this.tone(160, 1.4, { type: 'sawtooth', v: 0.16, to: 50 }); break;
      case 'gathered': if (e.f === me) this.tone(e.kind === 'spark' ? 1150 : 900, 0.05, { type: 'triangle', v: 0.05, to: e.kind === 'spark' ? 1400 : 1500 }); break;
      case 'bought': if (e.f === me) [660, 880, 1175].forEach((f, i) => this.tone(f, 0.09, { type: 'triangle', v: 0.12, at: i * 0.05 })); break;
      case 'out': this.tone(300, 0.5, { type: 'square', v: 0.08, to: 80 }); break;
      case 'draw': if (e.f === me) this.hiss(0.35, { freq: 300, to: 700, v: 0.05, q: 4 }); break;
      case 'shoot': e.kind === 'arrow' ? (this.hiss(0.16, { freq: 1500, to: 500, v: 0.18, ...at(e.f.pos) }), this.tone(220, 0.1, { type: 'triangle', v: 0.14, to: 110, ...at(e.f.pos) })) : this.hiss(0.14, { freq: 700, to: 1400, v: 0.11, ...at(e.f.pos) }); break;
      case 'thunk': this.tone(170, 0.08, { type: 'square', v: 0.07, to: 90, ...at(e.pos) }); break;
      case 'munch': this.hiss(0.06, { freq: 1100, v: 0.12, ...at(e.f.pos) }); break;
      case 'ate': if (e.f === me) [523, 784].forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', v: 0.14, at: i * 0.07 })); break;
      case 'splash': this.hiss(0.28, { freq: 2600, to: 900, v: 0.2, ...at(e.pos) }); this.tone(900, 0.2, { v: 0.08, to: 400, ...at(e.pos) }); break;
      case 'explode': this.hiss(0.7, { filter: 'lowpass', freq: 1400, to: 90, v: 0.7, ...at(e.pos) }); this.tone(110, 0.5, { type: 'triangle', v: 0.45, to: 32, ...at(e.pos) }); break;
      case 'gust': this.hiss(0.4, { freq: 500, to: 2200, v: 0.3, q: 0.7, ...at(e.pos) }); break;
      case 'step': this.hiss(0.045, { filter: 'lowpass', freq: 520, v: e.f === me ? 0.07 : 0.12, ...at(e.f.pos) }); break;
      case 'jump': if (e.f === me) this.hiss(0.05, { filter: 'lowpass', freq: 400, v: 0.05 }); break;
      case 'land': this.hiss(0.08, { filter: 'lowpass', freq: 300, v: Math.min(0.3, 0.08 + e.h * 0.03), ...at(e.f.pos) }); break;
      case 'place': this.tone(260, 0.06, { type: 'square', v: 0.07, to: 190, ...at({ x: e.x, y: e.y, z: e.z }) }); this.hiss(0.05, { freq: 900, v: 0.12, ...at({ x: e.x, y: e.y, z: e.z }) }); break;
      case 'dig': this.hiss(0.05, { freq: 700, v: 0.1 }); break;
      case 'break': this.hiss(0.14, { freq: 900, to: 300, v: 0.2, ...at({ x: e.x, y: e.y, z: e.z }) }); break;
      case 'crumble': this.hiss(0.2, { freq: 500, to: 160, v: 0.07, ...at({ x: e.x, y: e.y, z: e.z }) }); break;
      case 'death': this.tone(e.f === me ? 220 : 440, 0.45, { type: 'sawtooth', v: 0.13, to: e.f === me ? 55 : 110, ...at(e.f.pos) }); break;
      case 'bounce': this.tone(180, 0.22, { type: 'triangle', v: 0.2, to: 560, ...at(e.f.pos) }); break;
      case 'crateDrop': this.tone(880, 0.1, { type: 'square', v: 0.05, to: 1320, ...at(e.pos) }); this.tone(660, 0.1, { type: 'square', v: 0.05, at: 0.09, ...at(e.pos) }); break;
      case 'crate': [523, 659, 880].forEach((f, i) => this.tone(f, 0.1, { type: 'square', v: 0.08, at: i * 0.06, ...at(e.pos) })); break;
      case 'slam': this.tone(70, 0.4, { type: 'triangle', v: 0.5, to: 28, ...at(e.pos) }); this.hiss(0.35, { filter: 'lowpass', freq: 500, to: 80, v: 0.45, ...at(e.pos) }); break;
      case 'windup': this.tone(160, 0.3, { type: 'sawtooth', v: 0.12, to: 330 }); break;
      case 'enrage': this.tone(90, 0.8, { type: 'sawtooth', v: 0.22, to: 45 }); this.tone(340, 0.5, { type: 'square', v: 0.08, to: 120, at: 0.1 }); break;
      case 'bossStun': [600, 480, 600, 480].forEach((f, i) => this.tone(f, 0.1, { type: 'triangle', v: 0.12, at: i * 0.1 })); break;
      case 'guarded': this.tone(700, 0.08, { type: 'square', v: 0.05, to: 500, ...at(e.f.pos) }); break;
      case 'potato': this.tone(e.f === me ? 300 : 500, 0.2, { type: 'square', v: 0.1, to: e.f === me ? 200 : 900 }); break;
      case 'potatoTick': this.tone(e.f === me ? 900 : 600, 0.06, { type: 'square', v: 0.1 }); break;
      case 'count': this.tone(440, 0.14, { type: 'triangle', v: 0.16 }); break;
      case 'go': this.tone(880, 0.35, { type: 'triangle', v: 0.2 }); break;
      case 'goal': { const mine = e.f === me; (mine ? [523, 659, 784, 1047] : [392, 330, 262]).forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', v: 0.18, at: i * 0.09 })); break; }
      case 'wave': [523, 659, 784].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', v: 0.16, at: i * 0.08 })); break;
      case 'roundEnd': if (!e.over && me) (e.winner === me ? [523, 784] : [330, 247]).forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', v: 0.16, at: i * 0.12 })); break;
      case 'over': if (me && e.winner === me) this.crowd(0.22, 1.8);
        if (me) (e.winner === me ? [523, 659, 784, 1047, 784, 1047] : [392, 349, 294, 262]).forEach((f, i) => this.tone(f, 0.34, { type: 'triangle', v: 0.18, at: i * 0.12 })); break;
    }
  }
}
