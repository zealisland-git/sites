// Little pictures of pets for menus, and safe text.
import { cleanPet, Pet } from './pet.js';
import { thumb, hasThumb } from './models.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = d => { const c = cleanPet(d); delete c.au; return c; }; // pictures do not change with every need
export const petThumb = d => {
  const c = plain(d), evo = c.stage >= 7;
  return thumb('pet', JSON.stringify(c), () => {
    const p = new Pet(c, 1, { thumb: true }); p.pose = p.S.hoof || p.A.bird || evo ? 'stand' : 'sit'; if (p.pose === 'sit') p.sit = 1; p.t = 0; for (let i = 0; i < 40; i++) { p.lookTo = 0; p.nodTo = 0; p.earT = 0; p.update(1 / 30); } p.blink = 1; p.rs = 1; p.update(0.001);
    const A = p.A, yaw = evo ? -0.62 : -0.5, top = A.hd[1] + A.H * (A.S.ear ? 1.25 : 1) + (A.S.ear && A.S.ear.t === 'long' ? A.S.ear.L * 0.55 : 0) + (c.wear.head ? A.H * 0.9 : 0), mid = A.bird ? 0 : (A.tip[2] + A.hz - A.hr * 0.5) / 2 * (p.pose === 'sit' ? 0.75 : 1), len = A.bird ? 0.5 : A.tip[2] - A.hz + A.hr, tl = p.pose === 'sit' ? 1 : 1;
    p.root.rotation.y = yaw; p.root.userData.frame = { c: [Math.sin(yaw) * mid, top * (evo ? 0.56 : 0.47), Math.cos(yaw) * mid], r: Math.max(top * 0.6, len * 0.5) * (evo ? 1.2 : c.stage >= 5 ? 1.04 : 0.98) }; return p.root;
  });
};
// Pictures that are drawn one by one after a menu opens, so long lists open at once.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=', wait = new Map(); let n = 0, busy = false;
export const lazyPet = d => { if (hasThumb('pet', JSON.stringify(plain(d)))) return `<img src="${petThumb(d)}" alt="">`; const id = ++n; wait.set(String(id), d); return `<img src="${BLANK}" data-lz="${id}" alt="">`; };
export function runLazy() { if (busy) return; busy = true; const go = () => { const el = document.querySelector('img[data-lz]'); if (!el) { busy = false; wait.clear(); return; } const d = wait.get(el.dataset.lz); el.removeAttribute('data-lz'); if (d) el.src = petThumb(d); setTimeout(go, 12); }; setTimeout(go, 30); }
