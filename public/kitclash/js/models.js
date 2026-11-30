// Original voxel models: the visor-helmet fighters and every item, built out of small cubes.

import * as THREE from 'three';
import { SKIN_COLORS } from './rewards.js';

const U = 0.05; // edge of one model cube, in blocks
const lin = v => Math.pow(v, 2.2);
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const tint = (hex, k) => '#' + rgb(hex).map(v => Math.round(Math.max(0, Math.min(1, v * k)) * 255).toString(16).padStart(2, '0')).join('');

// A set of coloured cubes on a whole-number grid.
class Vox {
  constructor() { this.m = new Map(); }
  set(x, y, z, c) { if (c) this.m.set(x + ',' + y + ',' + z, c); else this.m.delete(x + ',' + y + ',' + z); return this; }
  get(x, y, z) { return this.m.get(x + ',' + y + ',' + z); }
  box(x0, y0, z0, x1, y1, z1, c) { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, y, z, c); return this; }
  ball(cx, cy, cz, rx, ry, rz, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 1; y++) for (let z = Math.floor(cz - rz); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1) this.set(x, y, z, c);
    return this;
  }
  ring(cy, r, c) { for (let z = -Math.ceil(r); z <= Math.ceil(r); z++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) if (Math.abs(Math.hypot(x, z) - r) < 0.55) this.set(x, cy, z, c); return this; }
  geometry(unit = U, grain = 0.09) {
    const pos = [], nor = [], col = [], idx = [];
    for (const [k, hex] of this.m) {
      const [x, y, z] = k.split(',').map(Number), base = rgb(hex);
      const j = 1 + ((((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 5 / 4 - 0.5) * grain * 2; // a little speckle, like a drawn pixel texture
      for (const [nx, ny, nz, c] of SIDES) {
        if (this.get(x + nx, y + ny, z + nz)) continue;
        const s = pos.length / 3;
        for (const [a, b, d] of c) { pos.push((x + a) * unit, (y + b) * unit, (z + d) * unit); nor.push(nx, ny, nz); col.push(lin(base[0] * j), lin(base[1] * j), lin(base[2] * j)); }
        idx.push(s, s + 1, s + 2, s, s + 2, s + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    return g;
  }
}
const h = 0.5;
const SIDES = [
  [0, 1, 0, [[-h, h, h], [h, h, h], [h, h, -h], [-h, h, -h]]],
  [0, -1, 0, [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]]],
  [1, 0, 0, [[h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h]]],
  [-1, 0, 0, [[-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h]]],
  [0, 0, 1, [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]]],
  [0, 0, -1, [[h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h]]],
];

const cache = {};
const cached = (k, make) => cache[k] || (cache[k] = make());
let itemMat = null;
const mats = () => itemMat || (itemMat = new THREE.MeshLambertMaterial({ vertexColors: true }));
function solid(g, m = mats()) { const o = new THREE.Mesh(g, m); o.castShadow = true; return o; }

// ------------------------------------------------------------------ items
// Grip at the origin, pointing up (+Y).
export const TEAM_COLORS = ['#ff7a45', '#3f8cff', '#3fb56b', '#c95bd6'];
const WOOD = '#8a5a3b', WOOD_D = '#6b4229', STEEL = '#cfd9e8', STEEL_D = '#9aa9c0', EDGE = '#ffffff', GOLD = '#f2bd2e', GOLD_D = '#c08a14', INK = '#2f3048';

function itemVox(id, opt = 0) {
  const v = new Vox();
  switch (id) {
    case 'blade':
      v.box(0, -2, 0, 0, 1, 0, WOOD).set(0, -1, 0, WOOD_D).set(0, 1, 0, WOOD_D).box(-1, -3, 0, 1, -3, 0, GOLD).box(-3, 2, 0, 3, 2, 0, GOLD).box(-1, 2, -1, 1, 2, 1, GOLD_D).set(-3, 3, 0, GOLD_D).set(3, 3, 0, GOLD_D);
      {
        const [a, d, e] = SKIN_COLORS[opt] || SKIN_COLORS.steel;
        v.box(-1, 3, 0, 1, 13, 0, a).box(0, 3, 0, 0, 12, 0, d).box(1, 3, 0, 1, 13, 0, e).set(0, 14, 0, a).set(1, 14, 0, e).set(1, 15, 0, e);
        if (opt === 'candy') for (let y = 3; y <= 13; y++) for (let x = -1; x <= 1; x++) v.set(x, y, 0, (x + y) % 4 < 2 ? '#e4484b' : '#ffffff');
        if (opt === 'rainbow') for (let y = 3; y <= 13; y++) v.box(-1, y, 0, 0, y, 0, ['#ff5d5d', '#ff9d3d', '#ffe45c', '#63d471', '#4fb3ff', '#8f7be0'][Math.floor((y - 3) / 2) % 6]);
      }
      break;
    case 'axe':
      v.box(0, -4, 0, 0, 11, 0, WOOD); for (let y = -4; y < 6; y += 3) v.set(0, y, 0, WOOD_D);
      v.box(-2, 7, 0, 4, 10, 0, STEEL).box(3, 6, 0, 4, 11, 0, STEEL).box(5, 5, 0, 5, 12, 0, EDGE).set(6, 7, 0, EDGE).box(6, 7, 0, 6, 10, 0, EDGE).box(-1, 7, -1, 1, 10, 1, '#5b4a6b').box(-2, 8, 0, -2, 9, 0, STEEL_D);
      break;
    case 'pick':
      v.box(0, -4, 0, 0, 9, 0, WOOD); for (let y = -4; y < 6; y += 3) v.set(0, y, 0, WOOD_D);
      for (let x = -6; x <= 6; x++) { const y = 10 - Math.round(x * x / 9); v.set(x, y, 0, Math.abs(x) > 4 ? EDGE : STEEL); if (Math.abs(x) < 5) v.set(x, y - 1, 0, STEEL_D); }
      v.box(-1, 9, -1, 1, 10, 1, GOLD);
      break;
    case 'paddle':
      v.box(0, -3, 0, 0, 2, 0, WOOD).set(0, -1, 0, WOOD_D).set(0, 1, 0, WOOD_D);
      for (let y = 2; y <= 13; y++) for (let x = -5; x <= 5; x++) { const r = Math.hypot(x, (y - 7.5) * 0.92); if (r <= 5.2) v.set(x, y, 0, r > 4.1 ? '#fff1d6' : (x + y) % 4 ? '#ff6f61' : '#e2574b'); }
      break;
    case 'bow': { // opt = how far the string is pulled, 0 to 3
      for (let y = -8; y <= 8; y++) v.set(Math.round(y * y / 15), y, 0, Math.abs(y) < 2 ? '#3d3557' : Math.abs(y) > 6 ? WOOD_D : '#a5673f');
      for (let y = -7; y <= 7; y++) v.set(4 + Math.round(opt * (1 - Math.abs(y) / 8)), y, 0, v.get(4 + Math.round(opt * (1 - Math.abs(y) / 8)), y, 0) || '#f7f1e1');
      if (opt) { v.box(-4 + opt, 0, 0, 4 + opt, 0, 0, WOOD).set(-5 + opt, 0, 0, EDGE).set(-4 + opt, 1, 0, STEEL).set(-4 + opt, -1, 0, STEEL).box(0, 0, 0, 0, 0, 0, '#3d3557'); }
      break;
    }
    case 'sunfruit':
      v.ball(0, 2, 0, 3.2, 3.2, 3.2, '#ffb52e');
      for (const k of [...v.m.keys()]) { const [x, y, z] = k.split(',').map(Number); if ((x + z * 2 + y) % 5 === 0) v.set(x, y, z, '#ff9a2e'); if (y < 1) v.set(x, y, z, '#e88a22'); }
      v.set(0, 6, 0, WOOD_D).box(1, 6, 0, 2, 6, 0, '#5aa84c').set(2, 7, 0, '#77c65a').set(-1, 6, 0, '#5aa84c');
      break;
    case 'healflask': case 'swiftflask': case 'venomflask': {
      const c = { healflask: '#ff5d8f', swiftflask: '#48c7ff', venomflask: '#9be03a' }[id];
      v.ball(0, 1, 0, 2.7, 2.7, 2.7, c).box(-2, 3, -2, 2, 3, 2, null); v.ball(0, 1, 0, 2.2, 2.6, 2.2, c);
      for (const k of [...v.m.keys()]) { const [x, y, z] = k.split(',').map(Number); if (y < 0) v.set(x, y, z, tint(c, 0.78)); if (y >= 3) v.set(x, y, z, '#eaf6ff'); }
      v.box(-1, 3, -1, 1, 5, 1, '#d6ecfa').box(-1, 6, -1, 1, 6, 1, WOOD).set(-1, 2, -2, '#ffffff').set(-2, 2, -1, '#ffffff');
      break;
    }
    case 'bomb':
      v.ball(0, 2, 0, 3.3, 3.3, 3.3, INK);
      for (const k of [...v.m.keys()]) { const [x, y, z] = k.split(',').map(Number); if (y === 2) v.set(x, y, z, '#ff7a45'); }
      v.box(-1, 5, -1, 1, 6, 1, '#5b5c7d').set(0, 7, 0, WOOD).set(1, 8, 0, WOOD).set(1, 9, 0, '#ffd23d').set(2, 9, 0, '#fff2a8').set(1, 10, 0, '#fff2a8').set(-1, 4, -2, '#8d8fb5');
      break;
    case 'pebble': v.ball(0, 1, 0, 2.3, 1.8, 2.3, '#cfd8e3'); v.set(-1, 2, -1, '#ffffff').set(1, 0, 2, '#9fb0c4').set(2, 1, 0, '#aebccc'); break;
    case 'gust': v.ball(0, 2, 0, 2.2, 2.2, 2.2, '#e7fbff').ring(2, 4, '#9fe4ff'); v.set(0, 4, 0, '#ffffff').set(0, 6, 0, '#9fe4ff').set(0, -2, 0, '#9fe4ff'); break;
    case 'block': { const c = TEAM_COLORS[opt] || TEAM_COLORS[0]; v.box(-2, 0, -2, 2, 4, 2, c).box(-2, 4, -2, 2, 4, 2, tint(c, 1.2)).box(-1, 4, -1, 1, 4, 1, c); break; }
    case 'brick': for (let y = 0; y <= 4; y++) for (let z = -2; z <= 2; z++) for (let x = -2; x <= 2; x++) v.set(x, y, z, y % 2 === 0 && y < 4 ? ((x + z + y) % 3 ? '#8d8fa3' : '#7b7d92') : y === 4 ? '#a9abbd' : '#5f6176'); break;
    case 'spark': v.box(0, -2, 0, 0, 2, 0, '#ffe45c').box(-1, -1, 0, 1, 1, 0, '#ffd23d').box(0, -1, -1, 0, 1, 1, '#ffd23d').set(0, 0, 0, '#ffffff').set(0, 3, 0, '#fff6b0').set(0, -3, 0, '#f2b632'); break;
    case 'shard': v.box(-1, -2, -1, 1, 3, 1, '#6fe3ff').box(0, 4, 0, 0, 5, 0, '#c9f6ff').box(0, -4, 0, 0, -3, 0, '#2a9fd0').box(1, -1, 0, 1, 2, 0, '#2a9fd0').box(-1, 0, 0, -1, 3, 0, '#c9f6ff'); break;
    case 'shield':
      for (let y = -6; y <= 7; y++) {
        const w = y >= -1 ? 5 : Math.round(5 - (-1 - y) * 0.95);
        for (let x = -w; x <= w; x++) { const rim = Math.abs(x) === w || y === 7 || y === -6; v.set(x, y, 0, rim ? GOLD : x < 0 ? '#46b3ae' : '#2f8f8b'); }
      }
      v.box(-1, -1, -1, 1, 4, -1, GOLD).box(-3, 1, -1, 3, 2, -1, GOLD).set(0, 1, -2, GOLD_D).set(0, 2, -2, GOLD_D);
      break;
    case 'arrow':
      v.box(0, 0, -6, 0, 0, 7, WOOD).box(-1, 0, -7, 1, 0, -7, STEEL).box(0, -1, -7, 0, 1, -7, STEEL).set(0, 0, -8, EDGE).box(-1, 0, 5, 1, 0, 7, '#ff7a45').box(0, -1, 5, 0, 1, 7, '#ff7a45');
      break;
  }
  return v;
}
export function itemModel(id, opt = 0) {
  const g = new THREE.Group();
  g.add(solid(cached('i:' + id + opt, () => itemVox(id, opt).geometry())));
  return g;
}
export function cubeGeometry() { return cached('cube', () => new THREE.BoxGeometry(1, 1, 1)); }
export function flashModel(color) { // the blocky flash of an explosion
  return new THREE.Mesh(cached('flash', () => new Vox().ball(0, 0, 0, 4.3, 4.3, 4.3, '#ffffff').geometry(0.5, 0)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, depthWrite: false }));
}
export function crateModel() {
  const g = new THREE.Group();
  g.add(solid(cached('crate', () => {
    // purple planks, teal straps and a white bolt
    const v = new Vox().box(-7, 0, -6, 7, 10, 6, '#7d63b5');
    for (const y of [3, 7]) v.box(-7, y, -6, 7, y, -6, '#5a4a8c').box(-7, y, 6, 7, y, 6, '#5a4a8c').box(-7, y, -6, -7, y, 6, '#5a4a8c').box(7, y, -6, 7, y, 6, '#5a4a8c');
    v.box(-6, 11, -5, 6, 11, 5, '#9a80d4').box(-4, 12, -5, 4, 12, 5, '#9a80d4');
    for (const x of [-5, 5]) v.box(x, 0, -7, x, 11, -7, '#39b7a5').box(x, 0, 7, x, 11, 7, '#39b7a5').box(x, 11, -6, x, 12, 6, '#39b7a5');
    ['..##', '.##.', '####', '.##.', '##..', '#...'].forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') for (const z of [-7, 7]) v.set((x - 1.5) * (z < 0 ? -1 : 1) - 0.5, 8 - y, z, '#fff6d6'); }));
    return v.geometry(0.06);
  })));
  return g;
}
// A big standing lantern: a stone foot, four posts, glowing glass and a roof with a ring.
export function lanternModel(color, lit) {
  const g = new THREE.Group(), dark = '#3a3550', glass = lit ? '#ffe9a0' : '#55546a', core = lit ? '#ffffff' : '#3f3e52', glow = lit ? tint(color, 1.15) : '#4a4960';
  const body = new THREE.Mesh(cached('lan' + color + lit, () => {
    const v = new Vox().box(-5, 0, -5, 5, 1, 5, dark).box(-4, 2, -4, 4, 2, 4, '#57516f').box(-3, 3, -3, 3, 11, 3, glass).box(-1, 5, -1, 1, 9, 1, core);
    for (const x of [-4, 4]) for (const z of [-4, 4]) v.box(x, 3, z, x, 11, z, dark);
    for (let y = 4; y <= 10; y++) for (const k of [-2, 0, 2]) for (const s of [-3, 3]) { if ((y + k) % 3 === 0) { v.set(k, y, s, glow); v.set(s, y, k, glow); } }
    v.box(-5, 12, -5, 5, 12, 5, color).box(-4, 13, -4, 4, 13, 4, tint(color, 0.8)).box(-2, 14, -2, 2, 15, 2, dark).box(-1, 16, 0, 1, 16, 0, '#f2bd2e').box(-1, 18, 0, 1, 18, 0, '#f2bd2e').box(-2, 17, 0, -2, 17, 0, '#f2bd2e').box(2, 17, 0, 2, 17, 0, '#f2bd2e');
    return v.geometry(0.085);
  }), lit ? new THREE.MeshBasicMaterial({ vertexColors: true }) : mats());
  body.castShadow = true; g.add(body);
  return g;
}
// Small plants and stones on natural maps, tinted to match the land.
export function plantGeometry(kind, colors) {
  const green = colors[33], leaf = colors[39];
  return cached('plant' + kind + green + leaf, () => {
    const v = new Vox(), stem = tint(green, 0.82), lite = tint(green, 1.14);
    if (kind === 'tuft') { for (const [x, z, t, c] of [[0, 0, 5, lite], [2, 1, 3, stem], [-2, 1, 4, green], [1, -2, 3, green], [-1, -2, 4, lite], [3, -1, 2, stem]]) v.box(x, 0, z, x, t, z, c); }
    else if (kind === 'fern') { for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i < 5; i++) { v.set(dx * i, Math.min(4, 1 + i) - (i > 3 ? 1 : 0), dz * i, i % 2 ? leaf : lite); if (i > 1) { v.set(dx * i + dz, 2, dz * i + dx, leaf); v.set(dx * i - dz, 2, dz * i - dx, leaf); } } }
    else if (kind === 'daisy' || kind === 'poppy' || kind === 'bell') {
      const c = { daisy: '#ffffff', poppy: '#ff5a5f', bell: '#8f9bff' }[kind];
      v.box(0, 0, 0, 0, 5, 0, stem).set(1, 2, 0, green);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) v.set(x, 6, z, c);
      v.set(0, 6, 0, kind === 'daisy' ? '#ffd23d' : tint(c, 0.8)).set(0, 7, 0, kind === 'bell' ? c : kind === 'poppy' ? c : '#ffd23d');
    } else if (kind === 'twig') { v.box(0, 0, 0, 0, 5, 0, '#8a6a4a').set(1, 3, 0, '#8a6a4a').set(2, 4, 0, '#8a6a4a').set(-1, 4, 0, '#7a5a3c').set(-2, 5, 0, '#7a5a3c'); }
    else if (kind === 'shell') v.box(-1, 0, 0, 1, 0, 1, '#fff1e0').set(0, 1, 0, '#ffc9b0');
    else if (kind === 'reed') { for (const [x, z, t] of [[0, 0, 8], [2, 1, 6], [-2, -1, 7]]) { v.box(x, 0, z, x, t, z, '#8fb05a'); v.box(x, t - 2, z, x, t, z, '#9a6f45'); } }
    else if (kind === 'bush') { v.ball(0, 2, 0, 3, 2, 3, '#a9964a'); for (const k of [...v.m.keys()]) { const [x, y, z] = k.split(',').map(Number); if ((x * 3 + y * 5 + z * 7) % 4 === 0) v.set(x, y, z, '#8a7a3a'); } }
    else if (kind === 'shroom' || kind === 'shroom2') { const c = kind === 'shroom' ? '#e4484b' : '#b5793f'; v.box(0, 0, 0, 0, 2, 0, '#fff1dc').box(-2, 3, -1, 2, 3, 1, c).box(-1, 3, -2, 1, 3, 2, c).box(-1, 4, -1, 1, 4, 1, c); if (kind === 'shroom') v.set(-1, 4, 0, '#ffffff').set(1, 3, 2, '#ffffff').set(1, 4, 1, '#ffffff'); v.box(4, 0, 2, 4, 1, 2, '#fff1dc').box(3, 2, 1, 5, 2, 3, c); }
    else if (kind === 'drift') v.box(-3, 0, -2, 3, 0, 2, '#ffffff').box(-1, 1, -1, 1, 1, 1, '#ffffff').box(-4, 0, -1, 4, 0, 1, '#ffffff');
    return v.geometry(0.07);
  });
}
export const plantMaterial = () => mats();
export function handModel(main, accent) {
  const g = new THREE.Group();
  g.add(solid(cached('hand' + main + accent, () => {
    const v = new Vox().box(-2, -2, -2, 2, 2, 2, accent).box(-3, 0, -1, -3, 1, 1, accent).box(-2, -2, -2, 2, -2, 2, tint(accent, 0.88));
    for (let z = 3; z <= 14; z++) { const d = -Math.floor((z - 3) / 2); v.box(-2, -2 + d, z, 1, 1 + d, z, z < 5 ? tint(main, 0.7) : main); }
    return v.geometry();
  })));
  return g;
}

// ------------------------------------------------------------------ fighters
function crest(v, kind, main, accent, dark) {
  if (kind === 'plume') v.box(0, 8, -3, 0, 9, 5, accent).box(0, 10, -1, 0, 10, 4, accent).box(0, 4, 6, 0, 8, 7, accent);
  if (kind === 'leaf') v.box(0, 8, 0, 0, 11, 0, '#5aa84c').box(1, 11, 0, 3, 12, 0, '#77c65a').box(-3, 11, 0, -1, 12, 0, '#77c65a').set(4, 13, 0, '#77c65a').set(-4, 13, 0, '#77c65a');
  if (kind === 'fin') for (let i = 0; i < 6; i++) v.box(0, 7, i - 2, 0, 8 + i, i - 2, accent);
  if (kind === 'ring') v.ring(10, 4.6, accent);
  if (kind === 'slab') v.box(-5, 8, -5, 5, 9, 5, accent).box(-3, 10, -3, 3, 11, 3, dark);
  if (kind === 'scope') v.box(5, 1, -8, 7, 3, -3, accent).box(6, 2, -9, 6, 2, -9, '#ff5a5f');
  if (kind === 'horns') for (const k of [-1, 1]) for (let i = 0; i < 5; i++) v.box(k * (5 + (i >> 1)), 5 + i, -1, k * (5 + (i >> 1)), 6 + i, i < 2 ? 1 : 0, accent);
  if (kind === 'horns2') for (const k of [-1, 1]) { for (let i = 0; i < 5; i++) v.box(k * (3 + i), 7 + (i >> 1), 0, k * (3 + i), 8 + (i >> 1), 1, k < 0 ? accent : dark); v.box(k * 8 - (k > 0 ? 0 : 1), 10, 0, k * 8 + (k > 0 ? 1 : 0), 11, 1, '#f7c548'); }
  if (kind === 'mohawk') for (let z = -4; z <= 6; z++) v.box(0, 7, z, 0, 10 - (Math.abs(z - 1) > 3 ? 1 : 0), z, z % 2 ? accent : '#ff5d8f');
  if (kind === 'ears') for (const k of [-1, 1]) { v.box(k * 4, 7, -1, k * 4, 10, 0, accent).box(k * 3, 7, -1, k * 3, 9, 0, accent).box(k * 5, 6, -1, k * 5, 8, 0, accent).set(k * 4, 8, -2, '#ff9dbd'); }
  if (kind === 'cone') { for (let i = 0; i < 7; i++) { const w = 3 - (i >> 1); v.box(-w, 9 + i, -w, w, 9 + i, w, i === 2 || i === 3 ? '#ffffff' : '#ff7a2e'); } v.box(-4, 8, -4, 4, 8, 4, '#ff7a2e'); }
  if (kind === 'flower') { v.box(-2, 8, -2, 2, 10, 2, '#b5633a').box(0, 11, 0, 0, 14, 0, '#5aa84c').set(1, 12, 0, '#77c65a').box(-1, 15, 0, 1, 15, 0, '#ff5d8f').box(0, 14, 0, 0, 16, 0, '#ff5d8f').set(0, 15, -1, '#ffe45c').set(0, 15, 0, '#ffe45c'); }
  if (kind === 'antenna') { v.box(0, 8, 0, 0, 13, 0, dark).box(-1, 14, -1, 1, 16, 1, '#ff5a5f').box(-2, 8, -2, 2, 8, 2, dark); }
  if (kind === 'tophat') { v.box(-5, 8, -5, 5, 8, 5, '#2f3048').box(-3, 9, -3, 3, 15, 3, '#2f3048').box(-3, 10, -3, 3, 11, 3, accent); }
  if (kind === 'crown') { v.box(-4, 8, -4, 4, 9, 4, '#f2bd2e'); v.box(-3, 9, -3, 3, 11, 3, null); for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [0, -4], [0, 4], [-4, 0], [4, 0]]) v.box(x, 10, z, x, 12, z, '#f7d35a'); v.set(0, 9, -5, '#ff5a5f').set(-3, 9, -5, '#5aa4f5').set(3, 9, -5, '#63d471'); }
  if (kind === 'halo') v.ring(11, 4.6, accent);
}
export function fighterModel(color, accent, kind) {
  const key = color + accent + kind, dark = tint(color, 0.55), mid = tint(color, 0.82), visor = '#191b2b';
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body);
  body.add(solid(cached('torso' + key, () => {
    const v = new Vox().box(-5, 9, -3, 5, 19, 3, color);
    for (const x of [-5, 5]) for (const z of [-3, 3]) v.box(x, 9, z, x, 19, z, null);
    v.box(-4, 8, -2, 4, 8, 2, dark).box(-5, 11, -3, 5, 12, 3, null).box(-5, 11, -2, 5, 12, 2, dark).box(-4, 11, -3, 4, 12, 3, dark).box(-1, 11, -4, 1, 12, -4, accent);
    v.box(-2, 14, -4, 2, 17, -4, accent).set(-2, 14, -4, null).set(2, 14, -4, null).box(0, 15, -4, 0, 16, -4, mid);
    for (const k of [-1, 1]) v.box(k * 6, 16, -2, k * 6, 19, 2, dark).box(k * 7, 17, -2, k * 7, 18, 2, dark);
    return v.geometry();
  }), m));
  const boots = [-1, 1].map(k => {
    const b = new THREE.Group();
    b.add(solid(cached('boot' + key, () => new Vox().box(-2, -1, -3, 2, 1, 2, dark).box(-2, -2, -4, 2, -2, 2, accent).box(-2, -1, -4, 2, -1, -4, dark).geometry()), m));
    b.position.set(k * 0.15, 0.13, 0); root.add(b); return b;
  });
  head.position.y = 1.32; body.add(head);
  head.add(solid(cached('head' + key, () => {
    const v = new Vox().ball(0, 2, 0, 6.3, 6.3, 6.3, color);
    v.box(-7, -5, -7, 7, -4, 7, null).ball(0, 2, 0, 5.6, 6, 5.6, color);
    v.box(-7, -6, -7, 7, -4, 7, null);
    for (const k of [...v.m.keys()]) {
      const [x, y, z] = k.split(',').map(Number);
      if (y <= -3) v.set(x, y, z, dark);
      else if (y >= 0 && y <= 3 && z < 2 && Math.hypot(x, z) > 4.4) v.set(x, y, z, visor);
      else if (y === 4 && z < 2 && Math.hypot(x, z) > 4.4) v.set(x, y, z, mid);
    }
    for (const k of [-1, 1]) for (let y = 1; y <= 2; y++) { v.set(k * 2, y, -6, '#fff8d8'); }
    for (const k of [-1, 1]) { v.set(k * 2, 1, -7, '#fff8d8').set(k * 2, 2, -7, '#fff8d8'); }
    crest(v, kind, color, accent, dark);
    return v.geometry();
  }), m));
  const hands = [-1, 1].map(k => {
    const g = new THREE.Group();
    g.add(solid(cached('fist' + key, () => { const v = new Vox().box(-2, -2, -2, 2, 2, 1, accent).box(-1, -1, 2, 1, 1, 3, dark); for (const x of [-2, 2]) for (const y of [-2, 2]) v.box(x, y, -2, x, y, 1, null); return v.geometry(); }), m));
    g.position.set(k * 0.4, 0.72, -0.12); body.add(g); return g;
  });
  const grip = new THREE.Group(); hands[1].add(grip); grip.position.set(0, 0.02, -0.06);
  const offGrip = new THREE.Group(); hands[0].add(offGrip); offGrip.position.set(0, 0, -0.16);
  // the glowing pane in front of a raised shield
  const guard = new THREE.Group();
  guard.add(new THREE.Mesh(cached('pane', () => new Vox().box(-5, -6, 0, 5, 6, 0, '#ffffff').geometry(0.1, 0)), new THREE.MeshBasicMaterial({ color: '#6ff0ff', transparent: true, opacity: 0.3, depthWrite: false })));
  guard.add(new THREE.Mesh(cached('paneRim', () => { const v = new Vox(); for (let y = -7; y <= 7; y++) for (let x = -6; x <= 6; x++) if (Math.abs(x) === 6 || Math.abs(y) === 7) { if (!(Math.abs(x) === 6 && Math.abs(y) === 7)) v.set(x, y, 0, '#ffffff'); } return v.geometry(0.1, 0); }), new THREE.MeshBasicMaterial({ color: '#d8fdff' })));
  guard.position.set(0, 1.02, -0.72); guard.visible = false; root.add(guard);
  return { root, body, head, hands, boots, grip, offGrip, guard, mat: m, heldId: null, offId: null };
}

export function setHeld(view, id, opt = 0) {
  const key = id ? id + opt : null;
  if (view.heldId === key) return;
  view.heldId = key;
  view.grip.clear();
  if (!id) return;
  const m = itemModel(id, opt);
  if (id === 'bow') { m.rotation.set(0, Math.PI / 2, 0); m.position.set(0, 0, -0.05); } else if (id !== 'shield') m.rotation.set(-1.15, 0, 0);
  view.grip.add(m);
}
export function setOffhand(view, id) {
  if (view.offId === id) return;
  view.offId = id; view.offGrip.clear();
  if (id) { const m = itemModel(id); m.position.y = -0.05; view.offGrip.add(m); }
}

// Few, snappy poses: four for walking, three for a swing. No idle motion.
export function poseFighter(view, f) {
  const { body, head, hands, boots } = view;
  const moving = f.walkAmt > 0.15, w = moving ? Math.round(f.walk / (Math.PI / 2)) * (Math.PI / 2) : 0, sneak = f.sneaking ? 1 : 0;
  const sw = moving ? Math.round(Math.sin(w)) : 0;
  body.position.y = -sneak * 0.16;
  body.rotation.x = -sneak * 0.35;
  head.rotation.x = f.pitch * 0.85 + sneak * 0.35;
  boots.forEach((b, i) => { const s = i ? sw : -sw; b.position.z = s * 0.2; b.position.y = 0.13 + (f.onGround ? (moving && s < 0 ? 0.05 : 0) : 0.05); });
  const swing = f.swingT < 2 ? 0.7 : f.swingT < 4 ? 1 : f.swingT < 6 ? 0.5 : 0;
  const R = hands[1], L = hands[0];
  R.position.set(0.4, 0.76, -0.16 - sw * 0.08); R.rotation.set(0, 0, 0);
  L.position.set(-0.4, 0.74, -0.1 + sw * 0.08); L.rotation.set(0, 0, 0);
  if (swing) { R.position.x -= swing * 0.3; R.position.y += swing * 0.22; R.position.z -= swing * 0.42; R.rotation.x = -swing * 0.9; R.rotation.z = swing * 0.5; }
  if (f.boss) {
    if (f.pose === 'slam') { R.position.set(0.5, 1.75, -0.1); L.position.set(-0.5, 1.75, -0.1); } else if (f.pose === 'charge') { R.position.set(0.34, 0.8, -0.6); L.position.set(-0.34, 0.8, -0.6); body.rotation.x = -0.35; } else if (f.pose === 'throw') { R.position.set(0.5, 1.4, 0.25); L.position.set(-0.4, 1.0, -0.45); } else if (f.pose === 'stun') { body.rotation.x = 0.3; R.position.set(0.5, 0.45, 0); L.position.set(-0.5, 0.45, 0); head.rotation.z = 0.35; }
    if (f.pose !== 'stun') head.rotation.z = 0;
  }
  if (f.useKind === 'bow') { R.position.set(0.1, 1.08, -0.5); L.position.set(0.12, 1.06, -0.2); R.rotation.x = f.pitch; } else if (f.useKind === 'food') { R.position.set(0.1, 1.12, -0.42); R.rotation.x = 0.6; } else if (f.useKind === 'shield') { L.position.set(-0.02, 0.92, -0.5); }
  // a raised shield is held big and square in front; one that was knocked away is gone until it is back
  view.guard.visible = f.blocking; view.offGrip.scale.setScalar(f.useKind === 'shield' ? 1.5 : 1); view.offGrip.visible = !(f.offhand === 'shield' && f.shieldCd > 0);
  if (f.offhand === 'shield' && f.shieldCd > 0) { L.position.set(-0.46, 0.5, 0.05); }
  const hurt = f.hurtT > 6 ? 0.5 : 0;
  if (hurt) view.mat.emissive.setRGB(hurt, hurt * 0.1, hurt * 0.08);
  else if (f.boss && f.guarded) view.mat.emissive.setRGB(0.05, 0.16, 0.3);
  else if (f.enraged) view.mat.emissive.setRGB(0.22, 0.02, 0);
  else if (f.mightT > 0) view.mat.emissive.setRGB(0.25, 0.16, 0);
  else view.mat.emissive.setRGB(0, 0, 0);
}
export const bowStage = f => (f.useKind === 'bow' ? 1 + Math.min(2, Math.floor(f.useT / 10)) : 0);
