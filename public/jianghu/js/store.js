import { CHAPTERS } from './chapters.js';
const KEY = 'jianghu-cuoshi-v1';
const fresh = () => ({ v: 1, ch: 0, roster: [], train: {}, equip: {}, bag: { jinchuang: 2 }, silver: 120, xp: 0, diff: 'normal', seen: [], met: [], ends: [], party: [], bt: null, spar: 0, started: false, intro: -1 });
const freshSet = () => ({ bgm: true, sfx: true, speed: 1, text: 1 });
export let S = fresh();
export let SET = freshSet();
export function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.s && d.s.v === 1) S = Object.assign(fresh(), d.s); if (d && d.set) SET = Object.assign(freshSet(), d.set); } catch (e) { /* 存档读不出就当新档 */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify({ s: S, set: SET })); } catch (e) { /* 隐私模式下无法保存 */ } }
export function reset(diff) { const ends = S.ends, met = S.met; S = fresh(); S.diff = diff; S.ends = ends; S.met = met; S.started = true; save(); }
export const level = () => Math.min(12, S.ch + 1);
export const trainOf = id => S.train[id] || { n: 0, w: 0, q: 0 };
export const trainCost = k => 10 * (k + 1);
export function meet(ids) { for (const i of ids) if (!S.met.includes(i)) S.met.push(i); }
export function chapter() { return CHAPTERS[S.ch] || null; }
