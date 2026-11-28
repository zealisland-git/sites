// Chiptune music, written for this game and played note by note with Web Audio.
// Each bar is eight notes. "-" holds the last note, "." is a rest.

const TRACKS = {
  menu: {
    bpm: 100, drums: 'soft', wave: 'square',
    chords: ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G'],
    lead: ['E4 G4 C5 - G4 - E4 .', 'E4 A4 C5 - B4 - A4 .', 'F4 A4 C5 - D5 - C5 .', 'B4 - D5 - G4 - . .', 'G4 E4 G4 C5 E5 - D5 C5', 'B4 - G4 - E4 - . .', 'A4 C5 F5 - E5 - C5 .', 'D5 - B4 - G4 - . .'],
  },
  battle: {
    bpm: 144, drums: 'rock', wave: 'square',
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E'],
    lead: ['A4 C5 E5 C5 A4 . G4 A4', 'F4 A4 C5 A4 F4 . E4 F4', 'G4 C5 E5 G5 E5 - C5 .', 'D5 - B4 G4 B4 . D5 B4', 'A4 . A4 C5 E5 - D5 C5', 'C5 - A4 F4 A4 . C5 D5', 'D5 F5 D5 A4 D5 . E5 F5', 'E5 - B4 G#4 B4 - E5 -'],
  },
  boss: {
    bpm: 156, drums: 'heavy', wave: 'sawtooth',
    chords: ['Em', 'F', 'Em', 'B', 'Em', 'C', 'F', 'B'],
    lead: ['E4 . E4 F4 E4 . D4 E4', 'F4 . F4 G4 F4 . E4 F4', 'G4 - E4 B4 - A4 G4 E4', 'F#4 - B4 - A4 - F#4 -', 'E5 . D5 B4 G4 . E4 G4', 'C5 - B4 G4 E4 - G4 -', 'F4 A4 C5 F5 E5 - C5 A4', 'B4 - F#4 - D#4 - B4 -'],
  },
  mayhem: {
    bpm: 168, drums: 'rock', wave: 'square',
    chords: ['D', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'],
    lead: ['D4 F#4 A4 C5 B4 A4 F#4 D4', 'G4 B4 D5 F5 E5 D5 B4 G4', 'A4 . A4 . D5 C#5 C5 B4', 'A4 - E4 A4 C#5 - E5 -', 'B4 D5 F#5 D5 B4 . B4 C#5', 'D5 - B4 G4 D4 . G4 B4', 'C#5 A4 C#5 E5 G5 - E5 C#5', 'D5 - . D5 . D5 D4 .'],
  },
};
const CH = { C: [36, 0, 4, 7], D: [38, 0, 4, 7], Dm: [38, 0, 3, 7], E: [40, 0, 4, 7], Em: [40, 0, 3, 7], F: [41, 0, 4, 7], G: [43, 0, 4, 7], A: [45, 0, 4, 7], Am: [45, 0, 3, 7], B: [47, 0, 4, 7], Bm: [47, 0, 3, 7] };
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => { const m = /^([A-G])(#?)(\d)$/.exec(s); return NOTE[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12; };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

export class Music {
  constructor(sound, settings) { this.sound = sound; this.settings = settings; this.want = null; this.rate = 1; this.timer = null; }
  play(name) { if (this.want === name) return; this.want = name; this.rate = 1; this.step = 0; this.next = 0; this.run(); }
  stop() { this.want = null; }
  run() {
    if (!this.timer) this.timer = setInterval(() => this.pump(), 60);
    this.pump();
  }
  setVolume() { if (this.gain) this.gain.gain.value = this.settings.music * 0.22; }
  pump() {
    const ctx = this.sound.ctx;
    if (!ctx || ctx.state !== 'running' || !this.want || !this.settings.music || document.hidden) { this.next = 0; return; }
    if (!this.gain) { this.gain = ctx.createGain(); this.gain.connect(this.sound.out); }
    this.setVolume();
    const t = TRACKS[this.want], dt = 60 / t.bpm / 4 / this.rate; // sixteenth notes
    if (!this.next || this.next < ctx.currentTime - 0.2) this.next = ctx.currentTime + 0.05;
    while (this.next < ctx.currentTime + 0.18) { this.tick(t, this.step, this.next, dt); this.next += dt; this.step = (this.step + 1) % (t.lead.length * 16); }
  }
  note(type, f, at, len, v) {
    const ctx = this.sound.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, at); g.gain.setValueAtTime(v, at + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(this.gain); o.start(at); o.stop(at + len + 0.01);
  }
  hit(freq, len, v, at, type = 'highpass') {
    const ctx = this.sound.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.sound.noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    s.connect(f); f.connect(g); g.connect(this.gain); s.start(at, Math.random() * 0.5); s.stop(at + len + 0.01);
  }
  kick(at, v) { const ctx = this.sound.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(40, at + 0.12); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.14); o.connect(g); g.connect(this.gain); o.start(at); o.stop(at + 0.16); }
  tick(t, step, at, dt) {
    const bar = Math.floor(step / 16), s = step % 16, ch = CH[t.chords[bar]], root = ch[0];
    // bass on the eighths, arpeggio on the sixteenths
    if (s % 2 === 0) this.note('triangle', hz(root + (s % 8 === 6 ? 12 : 0)), at, dt * 1.8, 0.55);
    this.note('square', hz(root + 24 + ch[1 + [0, 1, 2, 1][s % 4]]), at, dt * 0.8, t.drums === 'soft' ? 0.06 : 0.07);
    if (s % 2 === 0) {
      if (!t.cells) t.cells = t.lead.map(l => l.split(' '));
      const cells = t.cells[bar], i = s / 2, c = cells[i];
      if (c !== '-' && c !== '.') { let len = 1; while (cells[i + len] === '-') len++; this.note(t.wave, hz(midi(c)), at, dt * 2 * len * 0.92, t.wave === 'sawtooth' ? 0.16 : 0.18); }
    }
    const soft = t.drums === 'soft', heavy = t.drums === 'heavy';
    if (s === 0 || s === 8 || (!soft && s === 10) || (heavy && s === 3)) this.kick(at, soft ? 0.5 : 0.8);
    if (s === 4 || s === 12) this.hit(1800, 0.11, soft ? 0.12 : 0.3, at, 'bandpass');
    if (s % (heavy ? 2 : 4) === (heavy ? 0 : 2)) this.hit(7000, 0.04, soft ? 0.06 : 0.13, at);
  }
}
