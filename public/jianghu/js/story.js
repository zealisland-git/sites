import { UNITS } from './units.js';
import { $ui, $over, el, esc, P, bg, wait } from './ui.js';
import { sfx } from './audio.js';
import { SET } from './store.js';
// 播放剧情。inBattle: 不换背景
export function playStory(lines, { scene = null, inBattle = false } = {}) {
  return new Promise(resolve => {
    const root = el(`<div class="scr story" style="z-index:20"><div class="cast"></div><div class="skip"><button class="btn ghost sm" data-k="skip">跳过 ▸▸</button></div><div class="paper box" role="log" aria-live="polite"><div class="nm" hidden></div><div class="tx"></div><div class="more">▼</div></div></div>`, inBattle ? $over : $ui);
    if (inBattle) root.style.background = 'rgba(20,12,10,.28)';
    const cast = root.querySelector('.cast'), box = root.querySelector('.box'), nm = root.querySelector('.nm'), tx = root.querySelector('.tx');
    let i = -1, typing = null, full = '', done = false; const slots = { L: null, R: null }, sideOf = {}; let lastSide = 'R';
    const setBg = s => { if (inBattle) return; const n = bg(s), o = root.querySelector('.bg'); n.style.animation = 'fade .6s'; root.prepend(n); if (o) { root.insertBefore(n, o.nextSibling); setTimeout(() => o.remove(), 650); } slots.L = slots.R = null; cast.innerHTML = ''; };
    if (scene) setBg(scene);
    const finish = () => { if (done) return; done = true; clearInterval(typing); removeEventListener('keydown', key); root.remove(); resolve(); };
    const show = id => {
      const ids = [slots.L, slots.R]; let s = ids[0] === id ? 'L' : ids[1] === id ? 'R' : null;
      if (!s) { s = sideOf[id] || (lastSide === 'L' ? 'R' : 'L'); if (slots[s] && slots[s] !== id && !slots[s === 'L' ? 'R' : 'L']) s = s === 'L' ? 'R' : 'L'; sideOf[id] = s; const old = cast.querySelector('.' + s); if (old) old.remove(); const c = P(id, 512); c.className = s + (s === 'R' ? ' flip' : ''); c.style.animation = 'fade .25s'; cast.append(c); slots[s] = id; }
      lastSide = s; cast.querySelectorAll('canvas').forEach(c => c.classList.toggle('dim', !c.classList.contains(s)));
    };
    const next = () => {
      if (done) return;
      if (typing) { clearInterval(typing); typing = null; tx.textContent = full; return; }
      i++;
      while (i < lines.length && lines[i][0] === '@') { setBg(lines[i][1]); i++; }
      if (i >= lines.length) return finish();
      const [who, t] = lines[i]; full = t;
      if (who === '#') { nm.hidden = true; box.classList.add('narr'); cast.querySelectorAll('canvas').forEach(c => c.classList.add('dim')); }
      else { const u = UNITS[who]; box.classList.remove('narr'); nm.hidden = false; nm.innerHTML = esc(u.name) + (u.title ? `<small>${esc(u.title)}</small>` : ''); show(who); }
      sfx('step'); let k = 0; tx.textContent = ''; const sp = [0, 34, 16, 0][SET.text] || 0;
      if (!sp) { tx.textContent = full; return; }
      typing = setInterval(() => { k++; tx.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(typing); typing = null; } }, sp);
    };
    const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); } if (e.key === 'Escape') finish(); };
    addEventListener('keydown', key);
    root.addEventListener('click', e => { if (e.target.dataset.k === 'skip') { e.stopPropagation(); return finish(); } next(); });
    next();
  });
}
export function titleCard(ch) {
  return new Promise(res => { const n = el(`<div class="scr card" style="z-index:21"><div class="no">${esc(ch.no || '演武')}</div><div class="tt brush">${esc(ch.title)}</div><div class="sb">${esc(ch.sub || '')}</div><div class="bk">${(ch.books || []).map(b => `<span>《${esc(b)}》</span>`).join('')}</div></div>`, $over); if (ch.scene) { const b = bg(ch.scene); b.style.cssText = 'filter:brightness(.55);z-index:-1'; n.prepend(b); } const t = setTimeout(go, 2900); function go() { clearTimeout(t); n.remove(); res(); } n.addEventListener('click', go); });
}
