// 背景音乐：手写的慢曲，低音箫 + 软弦 + 长音铺底，全程滤掉高频。
// 只依赖传入的 AudioContext，所以也能用 OfflineAudioContext 离线渲染检查。
const DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };
// 简谱音高：5, 低八度；1' 高八度
function pitch(tok, key) { const m = /^([1-7])([,']*)$/.exec(tok); let o = 0; for (const c of m[2]) o += c === "'" ? 1 : -1; return key * 2 ** (o + DEG[m[1]] / 12); }
// 一小节旋律："3:1.5 5:.5 -:2"
function line(s) { let b = 0; const out = []; for (const w of s.trim().split(/\s+/)) { const [p, d] = w.split(':'), n = d ? +d : 1; if (p !== '-') out.push({ b, p, d: n }); b += n; } return out; }
// 和弦：从低到高
const CH = { // 多用空五度，避开半音相撞
  I: "1, 5, 1 3 5", IV: "4,, 1, 6, 1 6", V: "5,, 2, 5, 2 5", vi: "6,, 3, 6, 1 3", ii: "2, 6, 2 6 2'", sus: "6,, 3, 6, 2 6",
};
// 软弦的走法：[拍, 和弦内第几音, 力度]
const PAT = {
  sparse: [[0, 0, 1], [1.5, 2, .6], [3, 3, .5]],
  slow: [[0, 0, 1], [1, 1, .6], [2, 2, .7], [3, 3, .5]],
  flow: [[0, 0, 1], [.5, 1, .5], [1, 2, .6], [2, 3, .7], [2.5, 2, .45], [3, 4, .5]],
  pulse: [[0, 0, 1], [1, 1, .55], [1.5, 2, .5], [2, 0, .8], [3, 1, .55], [3.5, 2, .45]],
  march: [[0, 0, 1], [.5, 1, .45], [1.5, 1, .45], [2, 0, .85], [3, 2, .55], [3.5, 1, .45]],
};
const S = s => s.trim().split('\n').map(l => { const [c, m] = l.split('|'); return { c: c.trim(), m: m && m.trim() ? line(m) : [] }; });
// form 每项：[段落, 主奏（x 箫 / q 弦 / - 无）, 八度]
export const SONGS = {
  title: {
    key: 293.66, bpm: 54, pat: 'slow', qin: .8, pad: 1, drum: 0, form: ['R-', 'Ax', 'Bx', 'R-', 'Aq', 'Bx'],
    sec: {
      R: S(`I |
vi |
IV |
V |`),
      A: S(`I | 3:1.5 5:.5 2:2
vi | 3:1 2:1 6,:2
IV | 1:1.5 2:.5 3:1 5:1
V | 2:3 -:1
I | 3:1.5 5:.5 6:2
vi | 5:1 3:1 2:1 1:1
IV | 2:1.5 1:.5 6,:2
I | 1:3 -:1`),
      B: S(`vi | 6:2 5:1 6:1
I | 3:3 -:1
IV | 5:1.5 3:.5 2:1 3:1
V | 5,:3 -:1
vi | 6,:1 1:1 2:2
IV | 3:1.5 2:.5 1:2
V | 2:1 3:.5 2:.5 6,:1 5,:1
I | 1:3.5 -:.5`),
    },
  },
  inn: {
    key: 261.63, bpm: 66, pat: 'flow', qin: .5, pad: .8, drum: 0, form: ['R-', 'Aq', 'Bx', 'R-', 'Ax', 'Bq'],
    sec: {
      R: S(`I |
IV |
I |
V |`),
      A: S(`I | 5,:1 1:1 2:1 3:1
IV | 2:1 1:1 6,:2
V | 5,:1 6,:1 1:1 2:1
I | 3:3 -:1
I | 5:1 3:1 2:1 3:1
vi | 1:1 2:1 6,:2
IV | 1:1 6,:1 5,:1 6,:1
I | 1:3 -:1`),
      B: S(`vi | 6:2 5:1 3:1
I | 5:3 -:1
IV | 6:1 5:1 3:1 2:1
V | 2:3 -:1
vi | 3:2 2:1 1:1
IV | 6,:2 1:2
V | 2:1 3:1 2:1 6,:1
I | 1:3.5 -:.5`),
    },
  },
  story: {
    key: 261.63, bpm: 50, pat: 'sparse', qin: .7, pad: 1.1, drum: 0, form: ['R-', 'Ax', 'R-', 'Bx', 'R-', 'Aq'],
    sec: {
      R: S(`vi |
IV |
ii |
sus |`),
      A: S(`vi | 3:2 2:1 1:1
sus | 2:1 3:1 6,:2
IV | 1:2 2:1 3:1
V | 2:3 -:1
vi | 3:1.5 5:.5 3:2
ii | 2:1.5 1:.5 6,:2
V | 5,:1 6,:1 2:2
vi | 6,:3 -:1`),
      B: S(`IV | 6:2 5:1 3:1
I | 5:3 -:1
ii | 3:1.5 2:.5 6,:2
sus | 3:3 -:1
vi | 1:2 6,:1 1:1
IV | 2:1 3:1 1:2
V | 5,:2 6,:1 2:1
vi | 6,:3 -:1`),
    },
  },
  war: {
    key: 349.23, bpm: 76, pat: 'pulse', qin: .7, pad: .9, drum: .5, oct: -1, form: ['R-', 'Ax', 'R-', 'Bx', 'R-', 'Aq', 'Bx'],
    sec: {
      R: S(`vi |
vi |
IV |
V |`),
      A: S(`vi | 6:2 3':2
vi | 2':1 1':1 6:2
I | 1':2 3':2
V | 2':3 -:1
vi | 3':2 5':1 3':1
IV | 2':1 1':1 6:2
ii | 2':1.5 1':.5 6:1 5:1
vi | 6:3 -:1`),
      B: S(`I | 5':3 3':1
V | 2':3 -:1
IV | 3':1 2':1 1':2
vi | 6:3 -:1
vi | 1':2 2':1 3':1
IV | 1':2 6:2
V | 5:1 6:1 2':2
vi | 6:3 -:1`),
    },
  },
  boss: {
    key: 311.13, bpm: 82, pat: 'march', qin: .7, pad: 1, drum: .65, oct: -1, form: ['R-', 'Ax', 'R-', 'Bx', 'Aq', 'Bx'],
    sec: {
      R: S(`vi |
sus |
ii |
vi |`),
      A: S(`vi | 6:3 1':1
sus | 2':2 3':2
ii | 2':1 1':1 6:2
vi | 6:3 -:1
IV | 1':2 2':1 3':1
V | 5':2 2':2
ii | 3':1 2':1 1':1 2':1
vi | 6:3 -:1`),
      B: S(`I | 3':3 2':1
vi | 1':1 2':1 6:2
V | 5:2 2':2
sus | 3':3 -:1
IV | 1':2 6:2
ii | 2':2 1':1 6:1
V | 5:1 6:1 1':1 2':1
vi | 6:3 -:1`),
    },
  },
  final: {
    key: 293.66, bpm: 80, pat: 'march', qin: .7, pad: 1.15, drum: .6, oct: -1, form: ['R-', 'Ax', 'Bx', 'R-', 'Aq', 'Bx'],
    sec: {
      R: S(`vi |
IV |
I |
V |`),
      A: S(`vi | 6:2 1':1 2':1
I | 3':3 -:1
I | 5':2 3':1 2':1
V | 2':3 -:1
vi | 3':1.5 2':.5 1':2
IV | 6:2 1':1 2':1
ii | 2':1 3':1 2':1 1':1
vi | 6:3 -:1`),
      B: S(`IV | 6':2 5':1 3':1
I | 5':3 -:1
ii | 3':1 2':1 6:2
V | 2':3 -:1
vi | 3':2 5':1 3':1
IV | 2':1 1':1 6:2
V | 5:1 6:1 2':2
vi | 6:3 -:1`),
    },
  },
};
export const LEVEL = 0.46, HIGH_CUT = 2600;

export function createMusic(ac, out) {
  // 总线：柔化高频 → 混响
  const bus = ac.createGain(), lp = ac.createBiquadFilter(), dry = ac.createGain(), wet = ac.createGain(), cv = ac.createConvolver();
  lp.type = 'lowpass'; lp.frequency.value = HIGH_CUT; lp.Q.value = 0.4; dry.gain.value = 0.85; wet.gain.value = 0.55; bus.gain.value = LEVEL;
  const sr = ac.sampleRate, L = Math.round(sr * 3), ir = ac.createBuffer(2, L, sr);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < L; i++) { const u = i / L; y += (Math.random() * 2 - 1 - y) * (0.32 - 0.26 * u); d[i] = y * (1 - u) ** 2.4 * Math.min(1, i / (sr * 0.012)); } }
  cv.buffer = ir; bus.connect(lp); lp.connect(dry); lp.connect(cv); cv.connect(wet); dry.connect(out); wet.connect(out);
  const fluteWave = ac.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0]), new Float32Array([0, 1, 0.16, 0.07, 0.015]));
  const padWave = ac.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0]), new Float32Array([0, 1, 0.22, 0.1, 0.03]));
  const air = (() => { const n = sr * 2, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; })();
  // 软弦：加法合成，音准精确，起音圆，泛音先消
  const strings = new Map(), SR = 24000;
  function string(f) {
    const k = Math.round(f * 10); let b = strings.get(k); if (b) return b;
    const n = Math.round(SR * 3.2), d = (b = ac.createBuffer(1, n, SR)).getChannelData(0), tau = 1.15 * Math.min(1.5, Math.max(0.6, 220 / f));
    for (let h = 1; h <= 6 && f * h < 2400; h++) {
      const w = 2 * Math.PI * f * h / SR, c = 2 * Math.cos(w), a = 1 / h ** 1.7, dk = Math.exp(-1 / (SR * tau / (1 + 0.9 * (h - 1)))); let s1 = 0, s2 = -Math.sin(w), e = a;
      for (let i = 0; i < n; i++) { const s = c * s1 - s2; s2 = s1; s1 = s; d[i] += s * e; e *= dk; }
    }
    const at = SR * 0.014; for (let i = 0; i < n; i++) d[i] *= 0.6 * (i < at ? (1 - Math.cos(Math.PI * i / at)) / 2 : 1) * Math.min(1, (n - i) / (SR * 0.4));
    strings.set(k, b); return b;
  }
  function pluck(f, t, g, dst) { const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = string(f); a.gain.value = g; s.connect(a); a.connect(dst); s.start(t); }
  function flute(f, t, d, g, dst) {
    const o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), a = ac.createGain(), at = Math.min(0.2, d * 0.35), end = t + d;
    o.setPeriodicWave(fluteWave); o.frequency.setValueAtTime(f * 0.988, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.11);
    v.frequency.value = 4.3; vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + Math.min(0.45, d * 0.5)); vg.gain.linearRampToValueAtTime(f * 0.005, t + Math.max(0.6, d * 0.8)); v.connect(vg); vg.connect(o.frequency);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + at); a.gain.linearRampToValueAtTime(g * 0.78, Math.max(t + at + 0.02, end - 0.1)); a.gain.setTargetAtTime(0, end - 0.08, 0.16);
    o.connect(a); a.connect(dst); o.start(t); v.start(t); o.stop(end + 1); v.stop(end + 1);
    const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), na = ac.createGain(); n.buffer = air; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 2; na.gain.setValueAtTime(0, t); na.gain.linearRampToValueAtTime(g * 0.07, t + at); na.gain.setTargetAtTime(0, end - 0.1, 0.12); n.connect(bp); bp.connect(na); na.connect(dst); n.start(t, Math.random()); n.stop(end + 0.8);
  }
  function pad(f, t, d, g, dst) {
    const a = ac.createGain(), p = ac.createBiquadFilter(); p.type = 'lowpass'; p.frequency.value = 800; p.Q.value = 0.3;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + Math.min(1.6, d * 0.45)); a.gain.setValueAtTime(g, t + d * 0.8); a.gain.linearRampToValueAtTime(0, t + d * 1.35);
    for (const c of [-4, 4]) { const o = ac.createOscillator(); o.setPeriodicWave(padWave); o.frequency.value = f; o.detune.value = c; o.connect(p); o.start(t); o.stop(t + d * 1.35 + 0.05); }
    p.connect(a); a.connect(dst);
  }
  function drum(t, g, dst) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(98, t); o.frequency.exponentialRampToValueAtTime(58, t + 0.16); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.018); a.gain.setTargetAtTime(0, t + 0.03, 0.13); o.connect(a); a.connect(dst); o.start(t); o.stop(t + 1); }

  const barsOf = song => song.bars || (song.bars = song.form.flatMap(f => song.sec[f[0]].map((b, i) => ({ ...b, lead: f[1], first: i === 0 }))));
  const barLen = song => 240 / song.bpm;
  // 排好一小节
  function bar(song, idx, t, dst) {
    const bars = barsOf(song), B = bars[idx % bars.length], beat = 60 / song.bpm, ch = CH[B.c].split(' ').map(p => pitch(p, song.key)), len = barLen(song), hum = () => (Math.random() - 0.5) * 0.022;
    const up = f => { while (f > 700) f /= 2; return f; }, low = f => { while (f < 82) f *= 2; return f; };
    [ch[0], ch[1], ch[3]].forEach((f, i) => pad(low(f / (song.oct ? 2 : 1)), t, len, [0.034, 0.036, 0.03][i] * song.pad, dst));
    for (const [b, i, v] of PAT[song.pat]) pluck(low(ch[i] / (song.oct ? 2 : 1)), t + b * beat + Math.abs(hum()), 0.3 * v * song.qin * (B.lead === '-' ? 1.15 : 0.85), dst);
    if (B.lead !== '-') for (const n of B.m) { const f = up(pitch(n.p, song.key) / (song.oct ? 2 : 1)), at = t + n.b * beat + Math.abs(hum()); if (B.lead === 'x') flute(f, at, n.d * beat * 0.97, 0.17, dst); else pluck(f, at, 0.38, dst); }
    if (song.drum) { drum(t, 0.42 * song.drum, dst); drum(t + 2 * beat, 0.3 * song.drum, dst); drum(t + 2.5 * beat, 0.18 * song.drum, dst); if (B.first) drum(t + 3.5 * beat, 0.16 * song.drum, dst); }
  }
  let cur = null;
  return {
    bus, bar, barLen, barsOf,
    play(name) { // 换曲：旧的淡出，新的淡入
      const now = ac.currentTime;
      if (cur) { const g = cur.g; g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, 0.5); setTimeout(() => g.disconnect(), 4000); }
      cur = null; const song = SONGS[name]; if (!song) return;
      const g = ac.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 1.8); g.connect(bus); cur = { song, g, i: 0, next: now + 0.25 };
    },
    tick() { // 每次提前排好下一小节
      if (!cur) return; const now = ac.currentTime; if (cur.next < now - 0.3) cur.next = now + 0.15;
      while (cur.next < now + 0.8) { bar(cur.song, cur.i++, cur.next, cur.g); cur.next += barLen(cur.song); }
    },
    skip() { if (cur) cur.next = Math.max(cur.next, ac.currentTime + 0.15); },
  };
}
