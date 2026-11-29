// All sound is made on the spot with Web Audio: no files to load.
import { S } from './state.js';
let ac, master, musicGain, timer;
function ready() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ac = new A(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    musicGain = ac.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
function tone(f, t = 0, d = 0.15, type = 'sine', v = 0.3, to, out) {
  const a = ac, o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(g).connect(out || master); o.start(s); o.stop(s + d + 0.03);
}
function noise(t, d, v, freq) {
  const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = v; s.connect(f).connect(g).connect(master); s.start(ac.currentTime + t);
}
const VOICE = { mouse: [1500, 1800, 'sine'], duck: [420, 360, 'sawtooth'], donkey: [300, 520, 'sawtooth'], beaver: [380, 300, 'triangle'], badger: [300, 240, 'triangle'], meerkat: [1000, 1300, 'triangle'], chinchilla: [1100, 1250, 'sine'], frog: [180, 150, 'square'], monkey: [700, 1100, 'triangle'], zebra: [480, 620, 'triangle'], kangaroo: [320, 260, 'triangle'], sloth: [420, 380, 'sine'], owl: [330, 300, 'sine'], flamingo: [360, 320, 'sawtooth'], bear: [150, 110, 'sawtooth'], crocodile: [110, 80, 'sawtooth'], cheetah: [640, 520, 'triangle'], giraffe: [240, 200, 'sine'], axolotl: [900, 1100, 'sine'], hippo: [130, 100, 'sawtooth'], snowleopard: [420, 300, 'triangle'], rhino: [120, 90, 'sawtooth'], unicorn: [660, 990, 'triangle'], phoenix: [880, 1320, 'triangle'], hamster: [1200, 1500, 'sine'], piglet: [360, 240, 'sawtooth'], lamb: [520, 440, 'triangle'], ferret: [900, 700, 'triangle'], hedgehog: [1000, 800, 'sine'], squirrel: [1300, 1000, 'triangle'], skunk: [700, 520, 'sine'], raccoon: [620, 820, 'triangle'], goat: [480, 380, 'sawtooth'], calf: [210, 160, 'triangle'], turtle: [180, 150, 'sine'], otter: [980, 1300, 'sine'], redpanda: [760, 980, 'sine'], koala: [160, 120, 'sawtooth'], capybara: [520, 640, 'sine'], penguin: [430, 560, 'sawtooth'], deer: [560, 480, 'sine'], llama: [340, 420, 'triangle'], pony: [520, 300, 'sawtooth'], wolf: [360, 520, 'triangle'], camel: [170, 240, 'sawtooth'], polarbear: [130, 100, 'sawtooth'], elephant: [300, 620, 'sawtooth'], lion: [120, 80, 'sawtooth'], tiger: [140, 90, 'sawtooth'], dog: [420, 260, 'triangle'], cat: [620, 480, 'sine'], bunny: [900, 1200, 'sine'], fox: [560, 380, 'triangle'], panda: [300, 240, 'sine'], dragon: [240, 420, 'sawtooth'] };
const FX = {
  tap: () => tone(520, 0, 0.07, 'sine', 0.18, 700), open: () => tone(380, 0, 0.12, 'sine', 0.18, 620), close: () => tone(600, 0, 0.1, 'sine', 0.14, 360),
  coin: () => { tone(988, 0, 0.09, 'square', 0.07); tone(1319, 0.07, 0.22, 'square', 0.07); },
  buy: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.16, 'triangle', 0.2)),
  no: () => { tone(220, 0, 0.14, 'triangle', 0.2); tone(180, 0.1, 0.18, 'triangle', 0.2); },
  munch: () => [0, 0.16, 0.32, 0.48].forEach(t => noise(t, 0.08, 0.5, 1400)), purr: () => { for (let i = 0; i < 5; i++) tone(70 + i * 2, i * 0.06, 0.07, 'sawtooth', 0.07); },
  heart: () => tone(700 + Math.random() * 300, 0, 0.12, 'sine', 0.1, 1100), splash: () => noise(0, 0.22, 0.4, 900), bubble: () => tone(500 + Math.random() * 500, 0, 0.09, 'sine', 0.12, 1300),
  star: () => tone(1100 + Math.random() * 400, 0, 0.18, 'triangle', 0.13), jump: () => tone(300, 0, 0.16, 'sine', 0.2, 680), bump: () => { noise(0, 0.12, 0.4, 300); tone(150, 0, 0.14, 'triangle', 0.25, 90); },
  goal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, 'triangle', 0.18)), up: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.2)),
  crack: () => { noise(0, 0.05, 0.6, 2600 + Math.random() * 800); tone(900 + Math.random() * 300, 0, 0.06, 'triangle', 0.12); }, hatch: () => { noise(0, 0.25, 0.5, 1800); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.05 + i * 0.07, 0.5, 'triangle', 0.18)); tone(90, 0, 0.6, 'sine', 0.4, 50); },
  charge: () => { tone(110, 0, 1.8, 'sawtooth', 0.12, 880); tone(220, 0, 1.8, 'sine', 0.16, 1760); }, boom: () => { noise(0, 0.5, 0.6, 180); tone(160, 0, 0.9, 'sine', 0.5, 34); }, power: () => { tone(330, 0, 0.5, 'sawtooth', 0.1, 1320); tone(660, 0.05, 0.5, 'sine', 0.2, 2640); noise(0, 0.3, 0.2, 3000); }, zap: () => { tone(1800, 0, 0.16, 'sawtooth', 0.12, 220); noise(0, 0.12, 0.3, 4000); }, pour: () => noise(0, 0.12, 0.16, 1100 + Math.random() * 500), ding: () => { tone(1568, 0, 0.5, 'sine', 0.2); tone(2093, 0.02, 0.5, 'sine', 0.1); }, evo: () => { [196, 262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 1.6, i % 2 ? 'triangle' : 'sine', 0.18)); noise(0.1, 0.8, 0.3, 2200); },
  door: () => { tone(660, 0, 0.25, 'sine', 0.16); tone(880, 0.12, 0.35, 'sine', 0.14); }, fire: () => noise(0, 0.15, 0.25, 600),
};
export function sfx(k) { if (!S.sfx || !ready()) return; try { FX[k] && FX[k](); } catch { /* sound is optional */ } }
export function pad(i, d = 0.35) { if (!S.sfx || !ready()) return; tone([392, 494, 587, 784][i], 0, d, 'triangle', 0.25); }
export function voice(sp) { if (!S.sfx || !ready()) return; const [a, b, t] = VOICE[sp] || VOICE.dog; tone(a, 0, 0.13, t, 0.12, b); tone(a * 1.1, 0.16, 0.14, t, 0.1, b * 1.1); }

// a gentle wandering tune on a five-note scale
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659], CH = [[131, 196], [110, 165], [147, 220], [98, 147]];
let beat = 0, last = 4;
function step() {
  if (!S.music || document.hidden || !ac) return;
  if (beat % 8 === 0) CH[(beat / 8) % 4].forEach(f => tone(f, 0, 2.6, 'sine', 0.32, null, musicGain));
  if (Math.random() < (beat % 2 ? 0.38 : 0.72)) { last = Math.max(0, Math.min(7, last + Math.floor(Math.random() * 5) - 2)); tone(SCALE[last], 0, 0.7, 'triangle', 0.34, null, musicGain); }
  beat = (beat + 1) % 32;
}
export function startMusic() { if (!ready() || timer) return; timer = setInterval(step, 340); }
