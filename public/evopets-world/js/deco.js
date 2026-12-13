// Paint, wallpaper, floors and trim for a home.
import T from './three.js';
import { DECO, WALLS } from './data.js';
import { canvasTex, rng } from './build.js';
import { mute, surf } from './gfx.js';
import { M } from './arch.js';

export const FLOOR = { plank: c => surf('plank', c, { scale: 0.36, bump: 0.03, roughness: 0.6 }), tile: c => surf('marble', c, { scale: 0.3, bump: 0.002, roughness: 0.22 }), stone: c => surf('stone', c, { scale: 0.3, bump: 0.05, roughness: 0.8 }), cobble: c => surf('cobble', c, { scale: 0.22, bump: 0.05, roughness: 0.7 }), card: c => surf('fabric', c, { scale: 0.9, bump: 0.02 }) };
export const decoItem = (kind, id) => DECO[kind][1].find(x => x.id === id) || DECO[kind][1][0];
const C = c => new T.Color(c), css = c => '#' + c.getHexString();

// one square of wallpaper, drawn on top of the paint colour
export function drawPaper(c, w, id, base) {
  const b = C(base), hsl = {}; b.getHSL(hsl); const dark = hsl.l < 0.42, lo = css(b.clone().lerp(C(dark ? '#ffffff' : '#2a1a10'), 0.16)), mid = css(b.clone().lerp(C(dark ? '#fff2d8' : '#3a2418'), 0.32)), hi = css(b.clone().lerp(C('#ffffff'), dark ? 0.5 : 0.65)), pop = css(C().setHSL((hsl.h + 0.45) % 1, Math.max(0.28, hsl.s * 0.7), dark ? 0.7 : 0.52)), R = rng(7);
  c.fillStyle = css(b); c.fillRect(0, 0, w, w); const at = (x, y, f) => { for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { c.save(); c.translate(x * w + ox, y * w + oy); f(); c.restore(); } }, disc = r => { c.beginPath(); c.arc(0, 0, r * w, 0, 7); c.fill(); }, ell = (x, y, a, d, r = 0) => { c.beginPath(); c.ellipse(x * w, y * w, a * w, d * w, r, 0, 7); c.fill(); }, spots = [[0.25, 0.25], [0.75, 0.75]], four = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], star5 = r => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? 0.45 : 1) * r * w; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.fill(); };
  ({
    stripe: () => { c.fillStyle = lo; for (const x of [0, 0.5]) c.fillRect(x * w, 0, w * 0.25, w); c.fillStyle = hi; for (const x of [0.24, 0.74]) c.fillRect(x * w, 0, w * 0.015, w); },
    pin: () => { c.fillStyle = mid; for (let i = 0; i < 8; i++) c.fillRect(i / 8 * w, 0, w * 0.014, w); },
    dots: () => { c.fillStyle = hi; for (const [x, y] of spots) at(x, y, () => disc(0.1)); c.fillStyle = mid; for (const [x, y] of [[0.75, 0.25], [0.25, 0.75]]) at(x, y, () => disc(0.05)); },
    checks: () => { c.globalAlpha = 0.55; c.fillStyle = lo; for (let i = 0; i < 4; i += 2) { c.fillRect(i / 4 * w, 0, w / 4, w); c.fillRect(0, i / 4 * w, w, w / 4); } c.globalAlpha = 1; },
    leaf: () => { c.strokeStyle = mid; c.lineWidth = w * 0.012; for (const x of [0.25, 0.75]) { c.beginPath(); for (let i = 0; i <= 20; i++) c[i ? 'lineTo' : 'moveTo']((x + Math.sin(i / 20 * 6.283) * 0.05) * w, i / 20 * w); c.stroke(); } c.fillStyle = css(b.clone().lerp(C('#4f7a3a'), 0.6)); for (const x of [0.25, 0.75]) for (let i = 0; i < 8; i++) at(x + Math.sin(i / 8 * 6.283) * 0.05, i / 8 + 0.03, () => { c.rotate(i % 2 ? 0.7 : -0.7 + Math.PI); ell(0.07, 0, 0.065, 0.028); }); },
    bloom: () => { for (const [i, [x, y]] of four.entries()) at(x + (i % 2) * 0.06, y, () => { c.fillStyle = css(b.clone().lerp(C('#5f8a4a'), 0.6)); ell(-0.09, 0.08, 0.06, 0.025, 0.6); ell(0.09, 0.08, 0.06, 0.025, -0.6); c.fillStyle = i % 2 ? pop : hi; for (let k = 0; k < 6; k++) { c.save(); c.rotate(k / 6 * 6.283); ell(0.055, 0, 0.05, 0.034); c.restore(); } c.fillStyle = '#d9a441'; disc(0.026); }); },
    star: () => { c.fillStyle = hi; for (const [x, y] of spots) at(x, y, () => star5(0.1)); c.fillStyle = mid; for (const [x, y] of [[0.78, 0.2], [0.2, 0.8], [0.5, 0.5], [0.02, 0.02]]) at(x, y, () => star5(0.045)); },
    cloud: () => { c.fillStyle = hi; for (const [x, y] of [[0.28, 0.25], [0.74, 0.7]]) at(x, y, () => { ell(0, 0, 0.15, 0.06); ell(-0.05, -0.05, 0.07, 0.06); ell(0.05, -0.04, 0.06, 0.05); }); },
    paw: () => { c.fillStyle = mid; for (const [i, [x, y]] of [...spots, [0.72, 0.22], [0.2, 0.74]].entries()) at(x, y, () => { c.rotate(i % 2 ? 0.3 : -0.3); c.globalAlpha = i > 1 ? 0.5 : 1; ell(0, 0.03, 0.06, 0.05); for (const [a, d] of [[-0.07, -0.02], [-0.026, -0.06], [0.026, -0.06], [0.07, -0.02]]) ell(a, d, 0.021, 0.028); c.globalAlpha = 1; }); },
    wave: () => { c.lineWidth = w * 0.03; for (let j = 0; j < 4; j++) { c.strokeStyle = j % 2 ? hi : mid; c.beginPath(); for (let i = 0; i <= 40; i++) c[i ? 'lineTo' : 'moveTo'](i / 40 * w, ((j + 0.5) / 4 + Math.sin(i / 40 * 12.566) * 0.035) * w); c.stroke(); } },
    diamond: () => { c.fillStyle = lo; for (const [x, y] of [[0.5, 0.5], [0, 0]]) at(x, y, () => { c.beginPath(); c.moveTo(0, -0.25 * w); c.lineTo(0.25 * w, 0); c.lineTo(0, 0.25 * w); c.lineTo(-0.25 * w, 0); c.fill(); }); c.fillStyle = hi; for (const [x, y] of [[0.5, 0.5], [0, 0]]) at(x, y, () => disc(0.035)); },
    brickp: () => { c.fillStyle = hi; for (let j = 0; j < 4; j++) { c.fillRect(0, j / 4 * w, w, w * 0.016); for (let i = 0; i < 2; i++) c.fillRect((i / 2 + (j % 2) * 0.25) * w, j / 4 * w, w * 0.016, w / 4); } c.globalAlpha = 0.18; c.fillStyle = mid; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) if (R() > 0.5) c.fillRect((i / 2 + (j % 2) * 0.25) * w, j / 4 * w, w / 2, w / 4); c.globalAlpha = 1; },
    heartp: () => { for (const [i, [x, y]] of four.entries()) at(x, y, () => { c.fillStyle = i % 3 ? mid : pop; const r = (i % 3 ? 0.05 : 0.075) * w; c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-r * 1.6, 0, -r * 0.9, -r * 1.2, 0, -r * 0.4); c.bezierCurveTo(r * 0.9, -r * 1.2, r * 1.6, 0, 0, r); c.fill(); }); },
    moonp: () => { for (const [x, y] of spots) at(x, y, () => { c.fillStyle = hi; disc(0.11); c.fillStyle = css(b); c.translate(0.045 * w, -0.02 * w); disc(0.095); }); c.fillStyle = hi; for (const [x, y] of [[0.7, 0.2], [0.85, 0.35], [0.2, 0.72], [0.1, 0.9], [0.55, 0.45]]) at(x, y, () => star5(0.03)); },
    cactusp: () => { for (const [i, [x, y]] of spots.entries()) at(x, y, () => { c.fillStyle = css(b.clone().lerp(C('#4f7a4a'), 0.7)); ell(0, 0, 0.045, 0.13); ell(-0.08, -0.01, 0.022, 0.06); ell(0.08, 0.02, 0.022, 0.06); c.fillStyle = i ? pop : hi; c.save(); c.translate(0, -0.13 * w); disc(0.025); c.restore(); }); c.fillStyle = mid; for (const [x, y] of [[0.7, 0.25], [0.3, 0.7], [0.5, 0.5]]) at(x, y, () => disc(0.014)); },
    fishp: () => { for (const [i, [x, y]] of four.entries()) at(x, y + (i % 2) * 0.08, () => { if (i % 2) c.scale(-1, 1); c.fillStyle = i % 3 ? hi : pop; ell(0, 0, 0.075, 0.04); c.beginPath(); c.moveTo(0.06 * w, 0); c.lineTo(0.12 * w, -0.04 * w); c.lineTo(0.12 * w, 0.04 * w); c.fill(); c.fillStyle = mid; c.translate(-0.035 * w, -0.01 * w); disc(0.009); }); },
    galaxyp: () => { for (let i = 0; i < 5; i++) { const x = R() * w, y = R() * w, g = c.createRadialGradient(x, y, 0, x, y, w * 0.4); g.addColorStop(0, i % 2 ? 'rgba(160,120,255,.4)' : 'rgba(90,180,255,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); } c.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) at(R(), R(), () => disc(R() * 0.007 + 0.002)); },
  }[id] || (() => {}))();
}
const texs = new Map();
export function paperTex(id, base) { const k = id + base; if (!texs.has(k)) { if (texs.size > 24) { const [o, t] = texs.entries().next().value; t.dispose(); texs.delete(o); } texs.set(k, canvasTex(256, 256, (c, w) => drawPaper(c, w, id, base), { repeat: [1, 1] })); } return texs.get(k); }
export function paperURL(id, base) { const cv = document.createElement('canvas'); cv.width = cv.height = 96; drawPaper(cv.getContext('2d'), 96, id, base); return cv.toDataURL(); }
export const paintHex = (id, fallback) => { const w = WALLS.find(x => x.id === id); return w && w.color ? mute(w.color, 0.78, 0.9) : fallback; };

// o: { wm, walls: [[w, h, x, y, z, ry]], fl, floor0, checks, trims, trim0 }
export function dressRoom(o, deco, wall0) {
  const base = paintHex(deco.paint, wall0); o.wm.color.set(base);
  if (!o.papers) o.papers = o.walls.map(([w, h, x, y, z, ry]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ roughness: 0.95 })), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 1.5, uv.getY(i) * h / 1.5); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; m.visible = false; (o.root || o.scene).add(m); return m; });
  for (const m of o.papers) { m.visible = !!deco.paper; if (deco.paper) { m.material.map = paperTex(deco.paper, base); m.material.needsUpdate = true; } }
  const f = decoItem('floor', deco.floor); o.fl.material = f.id ? FLOOR[f.kind](f.color) : o.floor0; if (o.checks) o.checks.visible = !f.id;
  const t = decoItem('trim', deco.trim); for (const m of o.trims) m.material = t.id ? M.wood(t.color) : o.trim0;
}
// the outside of a house: recolours the walls, which each home makes out of its own material
const WALLC = { box: ['a37c4f'], tent: ['b8a074'], hut: ['7a5a3d', '6d4f35', '735438'], cottage: ['ddd0b6'], houseboat: ['c9b890'], treehouse: ['8c6b48'], lighthouse: ['e8e0d2'], villa: ['f0ebe2'], castle: ['a89c88'], sky: ['f2eefa'], igloo: ['e9f0f6', 'dfe9f2'], shroom: ['b23a34'], wagon: ['3f6b5c'], mill: ['e6dcc8'], ginger: ['a8652f'], pagoda: ['9c3b2e'], icecast: ['cfeaf6'], dome: ['3c4668'] };
export function paintOutside(g, id, home) {
  const it = decoItem('out', id); if (!it.color) return g; const want = WALLC[home] || [], made = new Map();
  g.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || !want.includes(o.material.color.getHexString())) return; const old = o.material; if (!made.has(old)) { const m = old.clone(); m.userData = {}; m.onBeforeCompile = old.onBeforeCompile; m.customProgramCacheKey = old.customProgramCacheKey; m.color.set(mute(it.color, 0.75, 0.9)); if (made.size % 2) m.color.multiplyScalar(0.9); made.set(old, m); } o.material = made.get(old); });
  g.userData.painted = made.size; return g;
}
