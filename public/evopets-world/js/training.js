// Training in the Power Room: lessons with Master Hoot, in the ring. A pet learns a power by passing all of its lessons.
import { app } from './app.js';
import { S, pet, passLesson } from './state.js';
import { WEAPONS, SHIELDS, POWERS, LESSONS, TAKE, powNo, lessonsOf, cantLearn } from './battle.js';
import { POW } from './brawl.js';
import { POW_ICON, startDuel, duel } from './duel.js';
import { esc } from './thumbs.js';
import { sfx } from './audio.js';

const OWL = { species: 'owl', stage: 7, breed: '', wear: { head: 'wizard' } };
export const stepOf = (id, p = pet()) => p.trn[id] || 0; // lessons passed so far
// why a pet can't train a power right now ('' = it can)
export const whyNot = (w, p = pet()) => cantLearn(p.species, w.id) ? `${p.name} ${cantLearn(p.species, w.id)}.` : p.stage < w.lv ? `Grow to level ${w.lv} first.` : '';

// what each lesson is like. n: the power's number, w: the power
function lesson(kind, n, w) {
  const hard = w.lv; // a few more shots, and quicker ones, for the strong powers
  if (kind === 'dodge') { let t = 0.4, a = Math.random() * 6; return { step: kind, need: 7 + hard, miss: 4, home: 0, time: 45, safe: 1, keys: [], say: 'Keep out of the way of the shots!', foe: { w: 'icestaff', lv: 3 }, play(g, dt) { t -= dt; a += dt * 0.8; const f = g.f[1], o = { mx: Math.sin(a) * 0.4 - f.x * 0.35, mz: Math.cos(a * 1.3) * 0.4 - f.z * 0.35, atk: t < 0 ? 1 : 0 }; for (const s of g.shots) if (!s.slow) { s.slow = 1; s.r = 0.34; s.vx *= 0.82; s.vz *= 0.82; } if (t < 0 && f.wind > 0) t = 1.6 - hard * 0.1; return o; } }; }
  if (kind === 'block') return { step: kind, need: 5 + Math.floor(hard / 2), time: 45, safe: 1, keys: ['blk'], say: 'Hold your shield up when Master Hoot hits!', f: { s: S.arm.s || 'woodsh' }, foe: { w: 'woodsword', lv: 3 }, bot: { sk: 0.3, hit: 0.9, guard: 0, dm: 0.5 }, play: () => null };
  if (kind === 'use') return { step: kind, need: 3, time: 60, quick: 4, safe: 1, keys: ['pow', 'blk'], say: POW[n].self ? `Use ${w.name} 3 times!` : `Make ${w.name} work on Master Hoot 3 times!`, f: { pw: [n], s: S.arm.s || 'woodsh' }, foe: { w: 'stick', lv: 2 }, bot: { sk: 0.1, hit: 0.1, guard: 0, dm: 0.5 }, play: () => null };
  return { step: kind, time: 75, quick: 2, keys: ['atk', 'blk', 'pow'], say: 'Now a real battle. Use everything you know!', f: { pw: [n], w: S.arm.w || 'woodsword', s: S.arm.s || 'woodsh' }, foe: { w: 'ironsword', s: 'woodsh', lv: 5, tk: 4, pw: [n] }, bot: { sk: 0.35, hit: 0.6, guard: 0.3, dm: 0.6 }, play: () => null };
}
export function train(id) {
  const n = powNo(id), w = POWERS[n], p = pet(); if (!w || p.pows.includes(id) || duel.on) return; const no = whyNot(w, p); if (no) { app.say(no); sfx('no'); return; }
  if (p.needs.sleep < 10 || p.needs.food < 10) { app.say(`${p.name} is too ${p.needs.sleep < 10 ? 'sleepy' : 'hungry'} to train.`); sfx('no'); return; }
  const at = stepOf(id, p), list = lessonsOf(w), L = lesson(list[at], n, w);
  startDuel({ kind: 'train', name: 'Master Hoot', pet: OWL, f: L.foe, bot: L.bot, train: { ...L, n, w, done: (ok, quit) => over(id, ok, quit, at, list) } });
}
function over(id, ok, quit, at, list) {
  const K = app.kit, w = POWERS[powNo(id)], p = pet(), icon = `<i class="powi" style="--rc:${w.color}">${POW_ICON[powNo(id)]}</i>`, btns = (a, b) => `<div class="row"><button class="btn" data-do="${a}">${b}</button><button class="btn alt" data-do="closeModal">Done</button></div>`; if (quit) return;
  setTimeout(() => {
    if (!ok) { K.modal(`${icon}<h2>Not this time</h2><p>${{ dodge: 'Keep running around Master Hoot, and don’t come too close. Each shot flies straight to where you were.', block: 'Hold the shield button just before each hit. Let go now and then, so that the shield can rest.', use: 'The button lights up when the power is ready again.', spar: 'Keep your shield up when Master Hoot swings, then hit back.' }[list[at]]}</p>${btns('train:' + id, 'Try again')}`); return; }
    const all = passLesson(id, p); K.hud(); sfx(all ? 'evo' : 'goal');
    if (all) { K.modal(`${icon}<h2>${esc(p.name)} learned ${w.name}!</h2><p>${w.line}</p><p>${p.pow4.includes(id) ? 'It is ready for the next battle.' : `${esc(p.name)} already takes ${TAKE} powers into a battle. You can change them in the Power Room.`}</p>${btns('walk:powers', 'Back to the Power Room')}`); app.place.glowPower?.(id); }
    else K.modal(`${icon}<h2>Lesson ${at + 1} of ${list.length} passed!</h2><p>Next: <b>${LESSONS[list[at + 1]]}</b>.</p>${btns('train:' + id, 'Next lesson')}`);
  }, 300);
}
