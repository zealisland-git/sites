// Food, furniture and house models, plus the little shop pictures made from them.
import T from './three.js';
import { ball, cyl, cone, tor, cap, box, disc, tube, star, heart, crescent, ext, starShape, grp, at, rot, sc, ring, mat, glow, canvasTex, rng } from './build.js';
import { WEAR } from './data.js';
import { wearThumb } from './pet.js';

const WOOD = '#b27c4c', DWOOD = '#8a5a35', CREAM = '#fbf0dc', INK = '#3b2a3f', GREEN = '#6ba34f';

// ---- food --------------------------------------------------------------------
const slab = (c, key, r) => ext(key, () => { const s = new T.Shape(); s.moveTo(0, -r); s.lineTo(r * 0.62, r * 0.6); s.quadraticCurveTo(0, r * 0.95, -r * 0.62, r * 0.6); s.closePath(); return s; }, 0.07, c, 0, 0, 0, 0.03);
export const pizzaSlice = (r = 0.5) => grp(slab('#e9b45c', 'ps' + r, r), at(sc(slab('#f7d273', 'ps' + r, r), 0.84, 0.84, 1), 0, -0.03, 0.04), rot(cap(r * 0.11, r * 0.95, '#c98a3d', 0, r * 0.72, 0), 0, 0, Math.PI / 2), ...[[0, -0.25], [-0.17, 0.2], [0.19, 0.26]].map(([x, y]) => rot(cyl(r * 0.15, r * 0.15, 0.04, '#cf4a38', x * r * 1.6, y * r * 1.6, 0.11), Math.PI / 2)));
export const toppingBit = {
  tomato: () => grp(cyl(0.09, 0.09, 0.035, '#dd4a3b', 0, 0, 0), cyl(0.06, 0.06, 0.04, '#ef7a5d', 0, 0, 0)),
  mushroom: () => grp(ball(0.08, '#e8d8c0', 0, 0.01, 0, 1.1, 0.5, 0.8), box(0.05, 0.03, 0.1, '#f7ecd9', 0, 0, 0.08, 0.01)),
  basil: () => grp(ball(0.1, '#5b9a45', 0, 0.01, 0, 1.2, 0.2, 0.7), box(0.16, 0.01, 0.012, '#8cc470', 0, 0.03, 0, 0.004)),
  pepper: () => rot(tor(0.075, 0.025, '#6fb83f', 0, 0, 0), Math.PI / 2),
  corn: () => grp(...[[-0.05, 0], [0.04, 0.04], [0.02, -0.05]].map(([x, z]) => ball(0.04, '#f8d24a', x, 0, z))),
  olive: () => rot(tor(0.05, 0.028, '#3f3a52', 0, 0, 0), Math.PI / 2),
};
export function pizza(tops = []) {
  const g = grp(cyl(0.95, 0.95, 0.06, DWOOD, 0, -0.06, 0), cyl(0.8, 0.8, 0.09, '#e4a953', 0, 0.02, 0), rot(tor(0.76, 0.08, '#cf8f42', 0, 0.06, 0), Math.PI / 2), cyl(0.7, 0.7, 0.1, '#d9573f', 0, 0.02, 0), cyl(0.65, 0.65, 0.11, '#fbdc86', 0, 0.03, 0));
  const R = rng(7);
  tops.forEach((id, k) => { for (let i = 0; i < 6; i++) { const a = (i + k / 3) / 6 * Math.PI * 2 + R() * 0.3, r = 0.2 + ((i + k) % 3) * 0.17; g.add(at(rot(toppingBit[id](), 0, R() * 6, 0), Math.cos(a) * r, 0.11 + k * 0.012, Math.sin(a) * r)); } });
  return g;
}
export const FOOD = {
  carrot: () => rot(grp(rot(cone(0.16, 0.7, '#ee8434', 0, -0.1, 0), Math.PI), ...ring(4, a => rot(ball(0.07, GREEN, Math.cos(a) * 0.06, 0.36, Math.sin(a) * 0.06, 0.6, 2, 0.6), Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4))), 0, 0, -0.5),
  apple: () => grp(ball(0.3, '#d9473f', 0, 0, 0, 1.05, 0.95, 1.05), cyl(0.02, 0.025, 0.16, DWOOD, 0, 0.33, 0, 8), rot(ball(0.1, GREEN, 0.1, 0.36, 0, 1.2, 0.35, 0.6), 0, 0, 0.4)),
  kibble: () => grp(cyl(0.38, 0.3, 0.2, '#3f8fb0', 0, 0, 0), ...ring(9, (a, i) => ball(0.085, i % 2 ? '#9a6238' : '#b57a48', Math.cos(a) * 0.22 * (i % 3 ? 1 : 0.3), 0.12 + (i % 3) * 0.02, Math.sin(a) * 0.22 * (i % 3 ? 1 : 0.3)))),
  biscuit: () => rot(grp(rot(cap(0.1, 0.36, '#d6a262', 0, 0, 0), 0, 0, Math.PI / 2), ...[[-0.25, 0.09], [-0.25, -0.09], [0.25, 0.09], [0.25, -0.09]].map(([x, y]) => ball(0.13, '#d6a262', x, y, 0, 1, 1, 0.8))), 0.2, 0, 0.5),
  fish: () => rot(grp(ball(0.3, '#8fb6cf', 0, 0, 0, 1.35, 0.75, 0.5), rot(cone(0.2, 0.3, '#6f98b5', 0.46, 0, 0, 4), 0, 0, Math.PI / 2), ball(0.05, '#fff', -0.24, 0.06, 0.12), ball(0.03, INK, -0.25, 0.06, 0.16), ball(0.1, '#6f98b5', 0, 0.2, 0, 1.4, 0.6, 0.3)), 0, 0, 0.15),
  melon: () => rot(ext('melon', () => { const s = new T.Shape(); s.absarc(0, 0, 0.42, Math.PI, 0, false); s.closePath(); return s; }, 0.12, '#e6525e', 0, 0, 0, 0.02).add(...[-0.18, 0, 0.18].map(x => ball(0.026, INK, x, 0.0, 0.1)), rot(tor(0.43, 0.05, '#5a9b46', 0, 0.21, 0, Math.PI), 0, 0, Math.PI)), 0, 0, 0.2),
  stew: () => grp(cyl(0.4, 0.26, 0.28, '#8c5a7a', 0, 0, 0), cyl(0.36, 0.36, 0.04, '#d88a3e', 0, 0.13, 0), ball(0.08, '#ee8434', -0.12, 0.16, 0.1), ball(0.07, GREEN, 0.14, 0.16, 0.06), ball(0.08, '#f2dfae', 0, 0.16, -0.14), ...[-0.1, 0.1].map(x => ball(0.06, mat('#fff', { transparent: true, opacity: 0.55 }), x, 0.42 + x, 0))),
  slice: () => pizzaSlice(0.45),
  soap: () => grp(box(0.5, 0.2, 0.34, '#b79be0', 0, 0, 0, 0.09), ball(0.09, mat('#fff', { transparent: true, opacity: 0.7 }), 0.18, 0.15, 0.1), ball(0.06, mat('#fff', { transparent: true, opacity: 0.7 }), 0.05, 0.16, 0.14)),
  bomb: () => grp(ball(0.3, '#66b9d6', 0, 0, 0), rot(tor(0.3, 0.04, '#f4a9c4', 0, 0, 0), 1.2, 0.3, 0), rot(tor(0.3, 0.04, '#fdf1b8', 0, 0, 0), 1.7, 0.2, 0)),
  cocoa: () => grp(cyl(0.26, 0.22, 0.42, '#d3596b', 0, 0, 0), rot(tor(0.13, 0.04, '#d3596b', 0.3, 0, 0), 0, 0, 0), cyl(0.23, 0.23, 0.04, '#6b3f2a', 0, 0.2, 0), ball(0.1, '#fffaf2', -0.06, 0.25, 0.04), ball(0.08, '#fffaf2', 0.09, 0.25, -0.02)),
  cupcake: () => grp(cyl(0.28, 0.2, 0.26, '#6aa8c9', 0, -0.1, 0), ball(0.3, '#f6a8c0', 0, 0.1, 0, 1, 0.55, 1), ball(0.22, '#fbc4d4', 0, 0.24, 0, 1, 0.6, 1), ball(0.14, '#f6a8c0', 0, 0.36, 0, 1, 0.8, 1), ball(0.07, '#d8394a', 0, 0.48, 0)),
  smoothie: () => grp(cyl(0.24, 0.17, 0.55, mat('#8f5fc0', { roughness: 0.25 }), 0, 0, 0), ball(0.24, '#f6e9ff', 0, 0.28, 0, 1, 0.6, 1), rot(cyl(0.03, 0.03, 0.5, '#f7c548', 0.08, 0.45, 0, 10), 0, 0, -0.2), star(0.09, 0.02, '#f7c548', 0, 0, 0.24)),
  pie: () => grp(cyl(0.42, 0.34, 0.16, '#c7c2cc', 0, -0.06, 0), cyl(0.4, 0.4, 0.1, '#e0a95a', 0, 0.04, 0), ...[-0.2, 0, 0.2].map(x => box(0.06, 0.04, 0.66 - Math.abs(x), '#cf8f42', x, 0.11, 0, 0.02)), ...[-0.2, 0, 0.2].map(z => box(0.66 - Math.abs(z), 0.04, 0.06, '#cf8f42', 0, 0.12, z, 0.02)), ball(0.05, '#8d2447', 0.1, 0.1, 0.1), ball(0.05, '#8d2447', -0.1, 0.1, -0.1)),
};
for (const k of Object.keys(toppingBit)) FOOD[k] = () => sc(toppingBit[k](), 3);

// ---- furniture ------------------------------------------------------------------
const water = () => mat('#9edcf0', { transparent: true, opacity: 0.8, roughness: 0.1 });
export const FURN_MODEL = {
  mat: () => grp(box(2.1, 0.14, 1.5, '#d9bb6c', 0, 0.07, 0, 0.06), ...[-0.7, -0.35, 0, 0.35, 0.7].map(x => box(0.05, 0.03, 1.5, '#b99648', x, 0.15, 0, 0.01)), rot(cap(0.16, 0.8, '#efe0b4', -0.75, 0.28, 0), Math.PI / 2)),
  cushion: () => grp(ball(1.1, '#5f8fc4', 0, 0.18, 0, 1.05, 0.24, 0.9), tor(0.86, 0.2, '#79a9db', 0, 0.28, 0).rotateX(Math.PI / 2), ball(0.3, '#fbe7c3', -0.5, 0.42, -0.35, 1.2, 0.6, 0.8)),
  bunk: () => grp(cyl(1.15, 1.0, 0.5, '#c39255', 0, 0.25, 0), ...[0.12, 0.28, 0.44].map(y => tor(1.12, 0.06, '#a9763c', 0, y, 0).rotateX(Math.PI / 2)), ball(1.0, '#f3c2c6', 0, 0.42, 0, 1, 0.22, 1), rot(tor(1.1, 0.07, '#a9763c', 0, 0.45, -0.1, Math.PI), -0.2)),
  canopy: () => grp(box(2.4, 0.3, 1.9, DWOOD, 0, 0.18, 0), box(2.25, 0.26, 1.75, '#fffaf2', 0, 0.42, 0, 0.12), box(1.5, 0.1, 1.78, '#8a63b8', 0.36, 0.55, 0, 0.05), box(0.5, 0.2, 1.2, '#fff', -0.8, 0.62, 0, 0.1), ...[[-1.15, -0.9], [1.15, -0.9], [-1.15, 0.9], [1.15, 0.9]].map(([x, z]) => grp(cyl(0.06, 0.06, 2.4, '#e0b04a', x, 1.2, z, 12), ball(0.11, '#e0b04a', x, 2.42, z))), box(2.5, 0.08, 2.0, '#b79be0', 0, 2.3, 0, 0.03), ...[-0.9, -0.45, 0, 0.45, 0.9].map(x => ball(0.24, '#b79be0', x, 2.26, 0.98, 1, 0.7, 0.2))),
  bucket: () => grp(cyl(0.95, 0.8, 0.7, WOOD, 0, 0.35, 0), tor(0.92, 0.05, '#77808c', 0, 0.55, 0).rotateX(Math.PI / 2), tor(0.84, 0.05, '#77808c', 0, 0.16, 0).rotateX(Math.PI / 2), cyl(0.86, 0.86, 0.04, water(), 0, 0.71, 0)),
  clawfoot: () => grp(sc(grp(cyl(1.0, 0.75, 0.7, '#fffdf8', 0, 0.5, 0), tor(1.0, 0.09, '#fff', 0, 0.85, 0).rotateX(Math.PI / 2), cyl(0.94, 0.94, 0.04, water(), 0, 0.86, 0)), 1.25, 1, 0.9), ...[[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].map(([x, z]) => ball(0.14, '#e0b04a', x, 0.12, z)), cyl(0.05, 0.05, 0.6, '#e0b04a', 1.05, 1.1, 0, 10), rot(cap(0.05, 0.25, '#e0b04a', 0.92, 1.38, 0), 0, 0, Math.PI / 2)),
  spa: () => grp(cyl(1.35, 1.35, 0.75, '#3f9aa0', 0, 0.38, 0), tor(1.28, 0.14, '#fbf0dc', 0, 0.75, 0).rotateX(Math.PI / 2), cyl(1.22, 1.22, 0.04, water(), 0, 0.77, 0), ...ring(9, (a, i) => ball(0.12 + (i % 3) * 0.05, mat('#ffffff', { transparent: true, opacity: 0.75 }), Math.cos(a) * (0.9 + (i % 2) * 0.15), 0.8, Math.sin(a) * (0.9 + (i % 2) * 0.15))), box(0.7, 0.3, 0.4, CREAM, 0, 0.15, 1.5)),
  round: () => grp(cyl(1.6, 1.6, 0.05, '#d3596b', 0, 0.03, 0, 40), cyl(1.25, 1.25, 0.06, '#fbe7c3', 0, 0.035, 0, 40), cyl(0.85, 0.85, 0.07, '#e28b3d', 0, 0.04, 0, 40)),
  starrug: () => grp(rot(ext('srug', starShape(5, 1.9, 1.05), 0.04, '#e9b93c', 0, 0.04, 0, 0.03), -Math.PI / 2), rot(ext('srug2', starShape(5, 1.2, 0.66), 0.06, '#fbe7a6', 0, 0.05, 0, 0.03), -Math.PI / 2)),
  cloudrug: () => grp(...[[0, 0, 1.1], [-0.95, 0.1, 0.8], [0.95, 0.15, 0.85], [-0.4, -0.6, 0.8], [0.5, -0.55, 0.75], [0.1, 0.6, 0.8]].map(([x, z, r]) => ball(r, '#f4f7fd', x, 0.04, z, 1, 0.09, 1))),
  lantern: () => grp(box(0.5, 0.1, 0.5, DWOOD, 0, 0.05, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => box(0.06, 0.8, 0.06, DWOOD, x * 0.19, 0.48, z * 0.19, 0.02)), ball(0.17, glow('#ffc65c', 1.2), 0, 0.42, 0, 1, 1.3, 1), cone(0.42, 0.3, DWOOD, 0, 1.0, 0, 4).rotateY(Math.PI / 4)),
  shroom: () => grp(cyl(0.16, 0.24, 1.1, '#fbf0dc', 0, 0.55, 0), ball(0.62, glow('#e65a5a', 0.45), 0, 1.15, 0, 1, 0.6, 1), ...ring(6, a => ball(0.11, glow('#fff3dc', 0.8), Math.cos(a) * 0.42, 1.32, Math.sin(a) * 0.42, 1, 0.6, 1)), ball(0.12, glow('#fff3dc', 0.8), 0, 1.5, 0, 1, 0.5, 1)),
  moonlamp: () => grp(cyl(0.35, 0.4, 0.1, '#54589e', 0, 0.05, 0), cyl(0.05, 0.05, 1.2, '#54589e', 0, 0.65, 0, 10), rot(crescent(0.55, 0.14, glow('#fff0b8', 0.9), 0.05, 1.75, 0), 0, 0, -0.3), star(0.13, 0.04, glow('#fff0b8', 1), 0.42, 1.85, 0)),
  daisy: () => grp(cyl(0.34, 0.25, 0.45, '#c8673f', 0, 0.22, 0), ...[[-0.14, 0.95, 0.05], [0.14, 1.15, 0], [0.02, 0.85, 0.16]].map(([x, y, z]) => grp(cyl(0.025, 0.025, y, GREEN, x * 0.7, y / 2, z * 0.7, 8), ...ring(7, a => ball(0.09, '#fff', x + Math.cos(a) * 0.13, y + Math.sin(a) * 0.13, z + 0.02, 1, 1, 0.4)), ball(0.09, '#f7c548', x, y, z + 0.05)))),
  cactus: () => grp(cyl(0.38, 0.28, 0.42, '#e0b04a', 0, 0.21, 0), cap(0.26, 0.8, '#5c9c6a', 0, 0.9, 0), rot(cap(0.12, 0.26, '#5c9c6a', 0.36, 0.9, 0), 0, 0, -0.9), cap(0.12, 0.2, '#5c9c6a', 0.5, 1.16, 0), rot(cap(0.11, 0.2, '#5c9c6a', -0.34, 1.1, 0), 0, 0, 0.9), ball(0.12, '#f0729a', 0.05, 1.6, 0.02)),
  lemon: () => grp(box(0.8, 0.6, 0.8, '#4f86c6', 0, 0.3, 0, 0.08), cyl(0.09, 0.12, 1.1, DWOOD, 0, 1.1, 0), ball(0.72, '#5b9a45', 0, 2.0, 0), ball(0.45, '#6bac52', 0.4, 1.75, 0.2), ball(0.4, '#6bac52', -0.42, 1.8, 0.15), ...[[0.45, 2.2, 0.5], [-0.3, 2.3, 0.6], [0.1, 1.8, 0.72], [-0.62, 1.7, 0.4], [0.65, 1.7, 0.45]].map(p => ball(0.12, '#f8d53f', ...p, 1, 1.25, 1))),
  toyball: () => grp(ball(0.48, '#fff7ea', 0, 0.48, 0), ...[0, 1, 2].map(i => { const m = tor(0.47, 0.05, ['#e2486a', '#f2b632', '#3f8fd0'][i], 0, 0.48, 0); m.rotation.y = i * Math.PI / 3; return m; })),
  teddy: () => grp(ball(0.42, '#b9804c', 0, 0.42, 0), ball(0.28, '#e0b887', 0, 0.4, 0.2), ball(0.36, '#b9804c', 0, 1.02, 0), ball(0.14, '#b9804c', -0.27, 1.3, 0), ball(0.14, '#b9804c', 0.27, 1.3, 0), ball(0.15, '#e0b887', 0, 0.94, 0.28), ball(0.05, INK, 0, 0.99, 0.42), ball(0.045, INK, -0.13, 1.1, 0.31), ball(0.045, INK, 0.13, 1.1, 0.31), ball(0.17, '#b9804c', -0.44, 0.56, 0.12), ball(0.17, '#b9804c', 0.44, 0.56, 0.12), ball(0.19, '#b9804c', -0.25, 0.14, 0.3), ball(0.19, '#b9804c', 0.25, 0.14, 0.3), ball(0.11, '#d8423f', 0, 0.74, 0.33, 1.6, 0.8, 0.6)),
  slide: () => grp(...[[-0.5, -0.35], [-0.5, 0.35], [0, -0.35], [0, 0.35]].map(([x, z]) => cyl(0.06, 0.06, 1.5, '#e2486a', x, 0.75, z, 10)), box(0.7, 0.1, 0.9, '#f2b632', -0.25, 1.2, 0), rot(box(1.7, 0.08, 0.72, '#3f8fd0', 0.72, 0.66, 0), 0, 0, -0.68), rot(box(1.7, 0.2, 0.06, '#2f76b5', 0.75, 0.74, 0.36), 0, 0, -0.68), rot(box(1.7, 0.2, 0.06, '#2f76b5', 0.75, 0.74, -0.36), 0, 0, -0.68), ...[0.3, 0.6, 0.9].map(y => box(0.06, 0.06, 0.7, '#f2b632', -0.55, y, 0, 0.02))),
  picture: () => grp(box(1.7, 1.2, 0.1, '#e0b04a', 0, 0, 0), box(1.5, 1.0, 0.12, '#a6d8ee', 0, 0, 0, 0.01), ball(0.5, '#7cb860', -0.35, -0.42, 0.06, 1.1, 0.7, 0.05), ball(0.5, '#5b9a45', 0.4, -0.45, 0.07, 1, 0.6, 0.05), ball(0.14, '#f7d154', 0.4, 0.25, 0.07, 1, 1, 0.2)),
  bunting: () => grp(tube([[-2.2, 0.35, 0], [-1, 0.02, 0], [0, -0.1, 0], [1, 0.02, 0], [2.2, 0.35, 0]], 0.025, INK, 'bunt'), ...Array.from({ length: 9 }, (_, i) => { const x = -1.9 + i * 0.475, y = 0.08 * x * x * 0.85 - 0.3; return rot(sc(cone(0.2, 0.42, ['#e2486a', '#f2b632', '#3f8fd0', '#5b9a45', '#b79be0'][i % 5], x, y, 0, 3), 1, 1, 0.15), Math.PI, 0, 0); })),
  starwin: () => grp(cyl(0.95, 0.95, 0.12, DWOOD, 0, 0, 0).rotateX(Math.PI / 2), cyl(0.82, 0.82, 0.14, glow('#3d4a96', 0.35), 0, 0, 0).rotateX(Math.PI / 2), ...[[0.1, 0.2, 0.2], [-0.35, 0.25, 0.1], [0.4, -0.2, 0.12], [-0.2, -0.3, 0.14], [0.45, 0.35, 0.07]].map(([x, y, r]) => star(r, 0.03, glow('#ffe89a', 1), x, y, 0.09)), box(1.8, 0.06, 0.16, DWOOD, 0, 0, 0, 0.02), box(0.06, 1.8, 0.16, DWOOD, 0, 0, 0, 0.02)),
  tea: () => grp(cyl(0.75, 0.75, 0.08, WOOD, 0, 0.72, 0), cyl(0.09, 0.2, 0.7, DWOOD, 0, 0.35, 0), ball(0.2, '#e0729a', 0, 0.92, 0, 1, 0.85, 1), rot(cap(0.035, 0.14, '#e0729a', 0.24, 0.96, 0), 0, 0, -0.8), ball(0.05, '#fff', 0, 1.1, 0), cyl(0.1, 0.07, 0.12, '#fff', -0.4, 0.82, 0.25), cyl(0.1, 0.07, 0.12, '#fff', 0.35, 0.82, 0.32)),
  books: () => { const R = rng(3), g = grp(box(1.6, 2.2, 0.5, DWOOD, 0, 1.1, -0.06), box(1.42, 2.0, 0.42, '#6e4527', 0, 1.1, 0.02, 0.01)); for (let s = 0; s < 3; s++) { g.add(box(1.46, 0.07, 0.5, WOOD, 0, 0.2 + s * 0.66, 0.02, 0.01)); let x = -0.64; while (x < 0.6) { const w = 0.09 + R() * 0.08, h = 0.34 + R() * 0.18; g.add(box(w, h, 0.34, ['#d3596b', '#3f8fb0', '#e9b93c', '#6ba34f', '#8a63b8', '#e28b3d'][Math.floor(R() * 6)], x + w / 2, 0.24 + s * 0.66 + h / 2, 0.06, 0.015)); x += w + 0.015; } } return g; },
  tank: () => grp(box(1.8, 0.7, 0.8, DWOOD, 0, 0.35, 0), box(1.7, 1.0, 0.72, mat('#8fd3ea', { transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 1.2, 0, 0.05), box(1.6, 0.12, 0.64, '#e9d6a0', 0, 0.78, 0, 0.04), ball(0.13, '#f2853f', -0.3, 1.25, 0.1, 1.4, 1, 0.6), ball(0.1, '#f7d154', 0.35, 1.45, -0.05, 1.4, 1, 0.6), ball(0.1, '#e0638c', 0.1, 1.05, 0.15, 1.4, 1, 0.6), ...[-0.55, 0.6].map(x => cap(0.05, 0.4, GREEN, x, 1.05, -0.1)), box(1.76, 0.08, 0.78, INK, 0, 1.72, 0, 0.03)),
};

// ---- homes seen from outside (front faces +z) -------------------------------------
const roofGeo = (w, h, d, c, y) => { const m = ext(`roof${w},${h}`, () => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return s; }, d, c, 0, y + h / 2, 0, 0.1); return m; };
export const winMat = new T.MeshStandardMaterial({ color: '#ffe9b0', emissive: '#ffb84d', emissiveIntensity: 0.15, roughness: 0.3 }); winMat.userData.shared = true;
export const pane = (w, h, x, y, z) => grp(box(w + 0.22, h + 0.22, 0.12, '#fffaf0', x, y, z, 0.05), box(w, h, 0.16, winMat, x, y, z, 0.04), box(0.06, h, 0.2, '#fffaf0', x, y, z, 0.01), box(w, 0.06, 0.2, '#fffaf0', x, y, z, 0.01));
const porthole = (x, y, z, r) => grp(rot(cyl(r + 0.12, r + 0.12, 0.12, '#fffaf0', x, y, z), Math.PI / 2), rot(cyl(r, r, 0.16, winMat, x, y, z), Math.PI / 2));
export const door = (c, x, z, h = 2.1, w = 1.3) => grp(box(w + 0.26, h + 0.2, 0.16, '#fffaf0', x, h / 2 + 0.1, z, 0.06), box(w, h, 0.22, c, x, h / 2, z, 0.06), ball(0.08, '#f2c24a', x + w * 0.32, h * 0.48, z + 0.13));
export const HOME_MODEL = {
  box: () => grp(box(3.2, 2.0, 2.8, '#c99b63', 0, 1.0, 0, 0.04), box(1.3, 1.35, 0.1, '#6e4a2b', 0, 0.68, 1.41, 0.04), rot(box(3.2, 0.06, 1.1, '#d8ad75', 0, 2.2, 1.75), -0.6), rot(box(3.2, 0.06, 1.1, '#d8ad75', 0, 2.2, -1.75), 0.6), rot(box(1.1, 0.06, 2.8, '#d0a36a', 2.0, 2.15, 0), 0, 0, 0.5), rot(box(1.1, 0.06, 2.8, '#d0a36a', -2.0, 2.15, 0), 0, 0, -0.5), box(0.3, 2.02, 2.82, '#dfc294', 1.1, 1.0, 0, 0.01), heart(0.28, 0.05, '#d8423f', -1.1, 1.35, 1.44)),
  hut: () => grp(cyl(2.2, 2.4, 2.4, '#b98955', 0, 1.2, 0), ...ring(16, a => cyl(0.14, 0.16, 2.5, '#a37341', Math.cos(a) * 2.3, 1.2, Math.sin(a) * 2.3, 8)), cone(3.2, 2.4, '#9bb45c', 0, 3.4, 0, 18), cone(2.2, 1.6, '#86a34b', 0, 4.1, 0, 18), door('#7b4e2c', 0, 2.42, 1.9, 1.2), porthole(1.45, 1.5, 1.92, 0.36), cyl(0.16, 0.2, 0.8, '#8a8f96', 1.2, 4.2, -0.4, 10)),
  cottage: () => grp(box(5.4, 3.0, 4.4, '#fbecd0', 0, 1.5, 0, 0.12), roofGeo(6.6, 2.6, 5, '#c9563f', 2.95), box(0.8, 1.8, 0.8, '#a9705a', 1.7, 5.0, -0.6), door('#4f86c6', 0, 2.22), pane(1.0, 1.0, -1.7, 1.6, 2.2), pane(1.0, 1.0, 1.7, 1.6, 2.2), ...[-1.7, 1.7].map(x => grp(box(1.4, 0.3, 0.4, DWOOD, x, 0.9, 2.4), ...[-0.4, 0, 0.4].map((q, i) => ball(0.18, ['#f0729a', '#f7d154', '#fff'][i], x + q, 1.15, 2.45)))), porthole(0, 4.1, 2.55, 0.38), box(5.5, 0.4, 4.5, '#b9a58a', 0, 0.2, 0, 0.08)),
  treehouse: () => grp(cyl(1.0, 1.5, 3.4, '#8a5a35', 0, 1.7, 0), ...ring(5, a => rot(cap(0.35, 1.2, '#8a5a35', Math.cos(a) * 1.5, 0.3, Math.sin(a) * 1.5), Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9)), cyl(3.0, 3.0, 0.3, WOOD, 0, 3.3, 0), box(3.8, 2.5, 3.2, '#d9a668', 0, 4.6, 0, 0.1), roofGeo(4.8, 1.9, 3.9, '#4f9a86', 5.8), porthole(-1.1, 4.8, 1.62, 0.42), porthole(1.1, 4.8, 1.62, 0.42), box(1.0, 1.6, 0.2, '#7b4e2c', 0, 4.3, 1.6), ball(2.1, '#5b9a45', -2.6, 6.2, -1.6), ball(1.8, '#6bac52', 2.7, 6.0, -1.5), ball(2.0, '#4f8c3c', 0, 7.6, -2.2), door('#e0b04a', 0, 1.42, 1.9, 1.1), ...ring(18, a => cyl(0.06, 0.06, 0.8, DWOOD, Math.cos(a) * 2.85, 3.8, Math.sin(a) * 2.85, 8)), tor(2.85, 0.07, DWOOD, 0, 4.15, 0).rotateX(Math.PI / 2)),
  castle: () => grp(box(5.6, 3.8, 4.4, '#cdc6d6', 0, 1.9, 0, 0.1), ...[-2.2, -1.1, 0, 1.1, 2.2].map(x => box(0.7, 0.6, 0.6, '#bdb5c8', x, 4.1, 1.9)), ...[[-3, 1.9], [3, 1.9], [-3, -1.9], [3, -1.9]].map(([x, z], i) => grp(cyl(1.1, 1.2, 5.2, '#d8d2e0', x, 2.6, z), cone(1.5, 2.0, i % 2 ? '#8a63b8' : '#5f6fc0', x, 6.2, z), cyl(0.04, 0.04, 0.9, '#e0b04a', x, 7.5, z, 8), box(0.6, 0.35, 0.04, '#f2b632', x + 0.32, 7.75, z, 0.01), porthole(x, 3.6, z + 1.12, 0.3))), cyl(1.4, 1.5, 3, '#d8d2e0', 0, 5.2, -0.8), cone(1.9, 2.4, '#d3596b', 0, 7.9, -0.8), door('#8a5a35', 0, 2.22, 2.4, 1.7), porthole(0, 5.6, 0.68, 0.4), star(0.3, 0.08, '#f2b632', 0, 3.2, 2.28)),
};

// ---- shop pictures -------------------------------------------------------------------
let R, S, C;
const cache = new Map();
export function thumb(kind, id, make) {
  const key = kind + id; if (cache.has(key)) return cache.get(key);
  try {
    if (!R) {
      R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(168, 168, false); R.toneMapping = T.NeutralToneMapping;
      S = new T.Scene(); C = new T.PerspectiveCamera(26, 1, 0.1, 60);
      S.add(new T.HemisphereLight('#ffffff', '#e8cfae', 2.2)); const k = new T.DirectionalLight('#fff2dc', 2.2); k.position.set(3, 5, 6); S.add(k);
    }
    const m = kind === 'food' ? FOOD[id]() : kind === 'furn' ? FURN_MODEL[id]() : kind === 'home' ? HOME_MODEL[id]() : kind === 'wear' ? wearThumb(id) : make();
    const g = new T.Group(); g.add(m);
    if (kind === 'furn' || kind === 'home') g.rotation.y = -0.5; else if (kind === 'food') g.rotation.y = -0.25;
    S.add(g); g.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), r = b.getBoundingSphere(new T.Sphere()).radius;
    const dist = r / Math.sin(13 * Math.PI / 180) * (kind === 'pet' ? 0.8 : 0.94);
    C.position.set(c.x, c.y + dist * 0.28, c.z + dist * 0.96); C.lookAt(c); R.render(S, C);
    const url = R.domElement.toDataURL(); S.remove(g); cache.set(key, url); return url;
  } catch (e) { console.warn('thumb', key, e); return 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA='; }
}
