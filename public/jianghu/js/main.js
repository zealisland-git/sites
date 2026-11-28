import { PROLOGUE, CHAPTERS, ENDINGS } from './chapters.js';
import { UNITS } from './units.js';
import { S, SET, load, save, reset, level, meet, chapter } from './store.js';
import { clear, $ui, toast } from './ui.js';
import { playStory, titleCard } from './story.js';
import { Fight } from './fight.js';
import * as C from './camp.js';
import { initAudio, playMusic, setMute } from './audio.js';
import * as store from './store.js';

load(); setMute('bgm', !SET.bgm); setMute('sfx', !SET.sfx);
addEventListener('pointerdown', () => initAudio(), { passive: true }); addEventListener('keydown', () => initAudio());

const H = {
  camp() { C.camp(H); },
  async newGame(diff) { reset(diff); clear(); playMusic('story'); meet(['zhanggui', 'saodi', 'murongfu', 'shuosi']); await playStory(PROLOGUE); save(); H.go(); },
  async go() {
    const ch = chapter(); if (!ch) return H.camp(); clear();
    if (S.intro !== S.ch) { playMusic('story'); await titleCard(ch); await playStory(ch.intro, { scene: ch.scene }); S.intro = S.ch; save(); }
    H.fight(ch);
  },
  async spar(ch) { clear(); H.fight(ch); },
  async fight(ch) {
    let party;
    if (!S.roster.length) party = ch.force; else { party = await C.deploy(ch, H); if (!party) return H.camp(); }
    clear(); const f = H.f = new Fight(ch, { party }); H.after(ch, await f.run());
  },
  async resume() { const t = S.bt; if (!t) return H.camp(); const ch = t.spar || CHAPTERS.find(c => c.id === t.id); if (!ch) { S.bt = null; save(); return H.camp(); } clear(); let f; try { f = new Fight(ch, { resume: t.d }); } catch (e) { S.bt = null; save(); toast('战局无法读取，已回客栈'); return H.camp(); } H.f = f; H.after(ch, await f.run()); },
  async after(ch, { result, b }) {
    S.bt = null; meet(b.units.map(u => u.id)); save();
    if (result === 'quit') return S.roster.length ? H.camp() : C.title(H);
    if (result !== 'win') { playMusic('story'); const k = await C.lost(b.loseWhy); if (k === 'again') return H.fight(ch); return S.roster.length ? H.camp() : C.title(H); }
    const r = ch.reward, rw = { silver: r.silver + b.silver, xp: r.xp, items: r.items, join: r.join.filter(i => !S.roster.includes(i)) };
    S.silver += rw.silver; S.xp += rw.xp; S.bag = Object.assign({}, b.items); for (const [i, c] of Object.entries(r.items)) S.bag[i] = (S.bag[i] || 0) + c; S.roster.push(...rw.join); meet(rw.join);
    if (!ch.spar) { const o = level(); S.ch++; if (level() > o) rw.lvup = level(); } else S.spar++;
    save(); await C.result(ch, b, rw);
    if (ch.spar) return H.camp();
    playMusic('story'); await playStory(ch.outro, { scene: ch.scene }); meet([...ch.intro, ...ch.outro, ...(ch.events || []).flatMap(e => e.do.flatMap(d => d.say || []))].map(l => l[0]).filter(i => UNITS[i])); save();
    if (ch.final) return H.ending(); H.camp();
  },
  async ending() { clear(); playMusic('story'); const k = await C.chooseEnding(); if (!k) return H.camp(); await playStory(ENDINGS[k].lines); if (!S.ends.includes(k)) S.ends.push(k); save(); playMusic('title'); await C.credits(k); C.title(H); },
};
C.title(H);
if (location.hostname === '127.0.0.1') window.__jh = { H, C, store };
