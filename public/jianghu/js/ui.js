import { UNITS } from './units.js';
import { portrait, face, sprite } from './sprites.js';
import { paint } from './scenes.js';
import { sfx } from './audio.js';
export const $ui = document.getElementById('ui'), $over = document.getElementById('over');
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function el(html, parent) { const t = document.createElement('template'); t.innerHTML = html.trim(); const n = t.content.firstElementChild; if (parent) parent.append(n); return n; }
export function clone(cv) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; }
export const P = (id, size = 256) => clone(portrait(id, UNITS[id].look, size));
export const F = (id, size = 96) => clone(face(id, UNITS[id].look, size));
export const SP = (id, pose = 'idle') => clone(sprite(id, UNITS[id].look, pose, 3));
// 把 <i data-face="id" data-p="尺寸"> 换成画像
export function fill(root) { root.querySelectorAll('[data-face]').forEach(n => n.replaceWith(F(n.dataset.face, 144))); root.querySelectorAll('[data-por]').forEach(n => n.replaceWith(P(n.dataset.por, 400))); return root; }
const bgc = {};
export function bg(scene) { const c = document.createElement('canvas'); c.className = 'bg'; const w = Math.min(1600, Math.max(900, innerWidth)), h = Math.round(w * innerHeight / innerWidth); const k = scene + w + 'x' + h; if (!bgc[k]) { const o = document.createElement('canvas'); paint(o, scene, w, Math.max(500, Math.min(h, 2000))); bgc[k] = o; } c.width = bgc[k].width; c.height = bgc[k].height; c.getContext('2d').drawImage(bgc[k], 0, 0); return c; }
export function clear() { $ui.innerHTML = ''; }
export function toast(s) { const n = el(`<div class="toast">${esc(s)}</div>`, $over); setTimeout(() => n.remove(), 2000); }
export function on(root, sel, f, snd = 'ui') { root.querySelectorAll(sel).forEach(n => n.addEventListener('click', e => { if (n.disabled) return; if (snd) sfx(snd); f(n, e); })); }
export function confirmBox(title, text, yes = '好', no = '算了') {
  return new Promise(res => { const n = el(`<div class="scr panel" style="z-index:60"><div class="paper auto"><div class="hd"><h2 class="brush">${esc(title)}</h2></div><div class="bd">${text}</div><div class="hd" style="border:0;justify-content:flex-end"><button class="btn" data-k="0">${esc(no)}</button><button class="btn red" data-k="1">${esc(yes)}</button></div></div></div>`, $over); on(n, 'button', b => { n.remove(); res(b.dataset.k === '1'); }); n.querySelector('[data-k="1"]').focus(); });
}
export const ATTR = { gang: '刚', rou: '柔', qiao: '巧' };
export const tagA = a => a ? `<span class="tag ${a}">${ATTR[a]}</span>` : `<span class="tag none">无</span>`;
export const wait = ms => new Promise(r => setTimeout(r, ms));
