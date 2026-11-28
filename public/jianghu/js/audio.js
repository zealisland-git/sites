// 音效（WebAudio 合成）与音乐开关；曲子在 music.js
import { createMusic } from './music.js';
let ac = null, master, mus, fxg, player = null, muted = { sfx: false, bgm: false }, cur = null;
const buf = new Map();
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
  mus = ac.createGain(); mus.gain.value = muted.bgm ? 0 : 1; mus.connect(master);
  // 音效收掉一点高频，不扎耳
  fxg = ac.createGain(); fxg.gain.value = muted.sfx ? 0 : 0.55; const soft = ac.createBiquadFilter(); soft.type = 'highshelf'; soft.frequency.value = 2800; soft.gain.value = -9; fxg.connect(soft); soft.connect(master);
  player = createMusic(ac, mus); setInterval(() => { if (ac.state === 'running' && !muted.bgm) player.tick(); }, 150);
  if (cur) player.play(cur);
  document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
}
export function setMute(k, v) { muted[k] = v; if (!ac) return; (k === 'bgm' ? mus : fxg).gain.setTargetAtTime(v ? 0 : k === 'bgm' ? 1 : 0.55, ac.currentTime, v ? 0.05 : 0.4); if (k === 'bgm' && !v) player.skip(); }
function pluck(freq, bright = 0.5) {
  const k = freq.toFixed(1) + bright; let b = buf.get(k); if (b) return b;
  const sr = ac.sampleRate, N = Math.round(sr / freq), L = Math.round(sr * 1.9); b = ac.createBuffer(1, L, sr); const d = b.getChannelData(0), r = new Float32Array(N); let pv = 0;
  for (let i = 0; i < N; i++) { const x = Math.random() * 2 - 1; pv = pv + (x - pv) * bright; r[i] = pv; }
  let p = 0; for (let i = 0; i < L; i++) { const n = (p + 1) % N; const v = r[p]; d[i] = v * Math.min(1, i / 60) * (1 - i / L); r[p] = (r[p] + r[n]) * 0.4985; p = n; }
  buf.set(k, b); return b;
}
function playPluck(f, t, g, dst, bright) { const s = ac.createBufferSource(); s.buffer = pluck(f, bright); const a = ac.createGain(); a.gain.value = g; s.playbackRate.value = f * (Math.round(ac.sampleRate / f) + 0.5) / ac.sampleRate; s.connect(a); a.connect(dst); s.start(t); }
function noise(t, d, g, type, f0, f1, q = 1, dst = fxg) { const L = Math.max(1, Math.round(ac.sampleRate * d)), b = ac.createBuffer(1, L, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < L; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); const a = ac.createGain(); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f); f.connect(a); a.connect(dst); s.start(t); }
function tone(t, d, g, type, f0, f1, dst = fxg) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); const a = ac.createGain(); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.012); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(dst); o.start(t); o.stop(t + d + 0.02); }
function drum(t, g, f = 90, dst = fxg) { tone(t, 0.32, g, 'sine', f, 38, dst); noise(t, 0.06, g * 0.4, 'lowpass', 900, 200, 1, dst); }
let lastS = {};
export function sfx(k) {
  if (!ac || muted.sfx || ac.state !== 'running') return; const t = ac.currentTime; if (lastS[k] && t - lastS[k] < 0.045) return; lastS[k] = t;
  const sw = (n = 1) => { for (let i = 0; i < n; i++) { noise(t + i * 0.07, 0.18, 0.4, 'bandpass', 3800, 1200, 2); tone(t + 0.03 + i * 0.07, 0.3, 0.06, 'triangle', 2600, 2100); } };
  switch (k) {
    case 'ui': playPluck(660, t, 0.5, fxg, 0.7); break;
    case 'ok': playPluck(523, t, 0.5, fxg, 0.7); playPluck(784, t + 0.07, 0.5, fxg, 0.7); break;
    case 'back': playPluck(392, t, 0.45, fxg, 0.5); break;
    case 'step': noise(t, 0.05, 0.12, 'lowpass', 700, 200); break;
    case 'leap': noise(t, 0.3, 0.28, 'bandpass', 500, 2400, 1.5); break;
    case 'slash': sw(1); break; case 'sword': case 'blade': case 'blood': sw(2); break; case 'swordrain': sw(5); break;
    case 'heavy': case 'cavalry': drum(t, 0.9, 110, fxg); noise(t, 0.25, 0.4, 'lowpass', 1600, 200); break;
    case 'palm': noise(t, 0.28, 0.5, 'bandpass', 300, 1400, 1); drum(t + 0.16, 0.7, 120, fxg); break;
    case 'dragon': case 'dragonring': noise(t, 0.8, 0.5, 'bandpass', 160, 1500, 2.5); tone(t, 0.7, 0.2, 'sawtooth', 90, 240); drum(t + 0.34, 1, 100, fxg); break;
    case 'staff': case 'staffring': noise(t, 0.16, 0.35, 'bandpass', 900, 2200, 2); tone(t + 0.08, 0.1, 0.2, 'triangle', 420, 200); break;
    case 'thrust': case 'needle': case 'arrow': noise(t, 0.14, 0.35, 'highpass', 4000, 7000); tone(t, 0.14, 0.07, 'sine', 3000, 5200); break;
    case 'finger': tone(t, 0.3, 0.16, 'sawtooth', 1800, 300); noise(t, 0.2, 0.2, 'bandpass', 3000, 900, 3); break;
    case 'fire': noise(t, 0.8, 0.5, 'lowpass', 400, 1800, 1); break;
    case 'ice': case 'icering': for (let i = 0; i < 5; i++) tone(t + i * 0.05, 0.4, 0.07, 'sine', 1800 + Math.random() * 1600, 1400); noise(t, 0.4, 0.15, 'highpass', 5000, 8000); break;
    case 'poison': case 'dust': noise(t, 0.5, 0.25, 'bandpass', 900, 300, 1); break;
    case 'ink': case 'ribbon': noise(t, 0.32, 0.35, 'bandpass', 700, 2600, 2); break;
    case 'pull': case 'drain': tone(t, 0.5, 0.18, 'sine', 900, 160); noise(t, 0.5, 0.2, 'bandpass', 2000, 200, 3); break;
    case 'taichi': tone(t, 0.8, 0.2, 'sine', 180, 320); noise(t, 0.6, 0.2, 'bandpass', 400, 900, 2); break;
    case 'music': [392, 523, 587, 784].forEach((f, i) => playPluck(f, t + i * 0.07, 0.6, fxg, 0.6)); break;
    case 'heal': case 'flag': [523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.07, 0.5, 0.09, 'sine', f, f)); break;
    case 'petal': case 'flower': [1046, 1318, 1568].forEach((f, i) => tone(t + i * 0.05, 0.4, 0.05, 'sine', f, f)); break;
    case 'coin': case 'dice': [1400, 1900, 2300].forEach((f, i) => tone(t + i * 0.06, 0.18, 0.1, 'square', f, f * 1.02)); break;
    case 'wheel': tone(t, 0.4, 0.12, 'sawtooth', 700, 1200); noise(t, 0.4, 0.2, 'bandpass', 2400, 1200, 4); break;
    case 'sorrow': tone(t, 1, 0.3, 'sine', 300, 60); noise(t + 0.3, 0.7, 0.45, 'lowpass', 900, 100); break;
    case 'star': case 'taixuan': [880, 1175, 1318, 1760, 2093].forEach((f, i) => tone(t + i * 0.08, 0.7, 0.06, 'sine', f, f * 0.98)); break;
    case 'hit': drum(t, 0.6, 150, fxg); noise(t, 0.09, 0.35, 'bandpass', 1400, 500); break;
    case 'crit': drum(t, 1, 170, fxg); noise(t, 0.2, 0.6, 'bandpass', 2400, 400); tone(t, 0.35, 0.12, 'triangle', 1200, 500); break;
    case 'miss': noise(t, 0.16, 0.2, 'bandpass', 2600, 4200, 2); break;
    case 'dead': tone(t, 0.6, 0.2, 'triangle', 260, 70); noise(t, 0.3, 0.2, 'lowpass', 800, 100); break;
    case 'fall': tone(t, 0.9, 0.2, 'sine', 900, 120); break;
    case 'ult': drum(t, 1, 80, fxg); noise(t, 1, 0.35, 'bandpass', 200, 3200, 1.5); [196, 294, 392, 587].forEach((f, i) => playPluck(f, t + i * 0.05, 0.8, fxg, 0.8)); break;
    case 'win': [392, 440, 523, 587, 784, 1046].forEach((f, i) => playPluck(f, t + i * 0.13, 0.8, fxg, 0.7)); break;
    case 'lose': [392, 330, 294, 220].forEach((f, i) => playPluck(f, t + i * 0.24, 0.7, fxg, 0.4)); break;
  }
}
export function playMusic(name) { if (cur === name) return; cur = name; if (player) player.play(name); }
