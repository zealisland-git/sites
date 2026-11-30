// Natural maps: hills, woods, canyons, beaches and floating islands, all made from fixed seeds
// so that both sides of a friend duel get exactly the same land. No drawing code in here.

import { B, World } from './world.js';

// ---------------------------------------------------------------- looks
const look = (sky, colors) => ({ ...sky, colors: { 2: '#f0dfba', 3: '#e4cd9e', 4: '#ef7b45', 5: '#7d6a5c', 6: '#f7f1e1', 7: '#8a5a3b', 8: '#e8564f', 9: '#8f8f93', 10: '#74757b', 11: '#fff4b8', 12: '#b9b3a5', 13: '#8a5a3b', ...colors } });
export const LAND = {
  meadow: look({ skyTop: '#2f8fd8', skyMid: '#a8e0f5', skyLow: '#f6f3d6', fog: '#cfeaf0', sun: '#fff1cf', sunPos: [0.5, 0.9, 0.35], ambient: '#e6f6ff', ground: '#8fae68' },
    { 33: '#6fbf4b', 34: '#8a6343', 35: '#92969c', 36: '#e8d7a0', 37: '#4aa8e0', 38: '#7c5536', 39: '#4c9a3c', 40: '#f4f8ff', 42: '#79b83c', 43: '#a79b8a', 44: '#7d9a6a', 46: '#d8d2c2' }),
  woods: look({ skyTop: '#3c7c8f', skyMid: '#b6d8bf', skyLow: '#f4edcf', fog: '#bfd6c0', sun: '#fff0c0', sunPos: [0.6, 0.75, -0.3], ambient: '#dcefe0', ground: '#6b7f4e' },
    { 33: '#5a9a44', 34: '#6f5138', 35: '#85898c', 36: '#cbb98a', 37: '#3d8fb0', 38: '#5f412b', 39: '#3f7f35', 40: '#f4f8ff', 42: '#d98a2e', 43: '#8d8272', 44: '#6b8a58', 46: '#cfc8b4' }),
  canyon: look({ skyTop: '#3f8fd0', skyMid: '#cfe3ea', skyLow: '#ffe2b8', fog: '#f0cfa6', sun: '#ffe6b8', sunPos: [0.55, 0.65, 0.5], ambient: '#ffeedd', ground: '#b06a45' },
    { 33: '#b3a34f', 34: '#a8623d', 35: '#a5705a', 36: '#e9b978', 37: '#58b5c9', 38: '#6b4a32', 39: '#7f9b3f', 40: '#fff2df', 41: '#c9683f', 42: '#b9a14a', 43: '#b58a66', 44: '#a2764f', 45: '#e0a060', 46: '#a98563' }),
  shore: look({ skyTop: '#2a9fe0', skyMid: '#aee9f2', skyLow: '#fff6d8', fog: '#cdeef2', sun: '#fff6d0', sunPos: [-0.45, 0.85, 0.4], ambient: '#e8faff', ground: '#e0cf9a' },
    { 33: '#83c957', 34: '#b08a5a', 35: '#a2a5a8', 36: '#f2e0a8', 37: '#39bfe0', 38: '#9a6f45', 39: '#4fae4a', 40: '#ffffff', 42: '#8ccf4a', 43: '#cdb98c', 44: '#8fb07a', 46: '#e6dcc8' }),
  snow: look({ skyTop: '#4567c9', skyMid: '#b8d8ff', skyLow: '#fff3fb', fog: '#d6e6ff', sun: '#ffffff', sunPos: [-0.3, 0.8, -0.5], ambient: '#e6f0ff', ground: '#b9c9e0' },
    { 33: '#8fb58a', 34: '#7a6652', 35: '#8b95a6', 36: '#d9dbe0', 37: '#5fa8dc', 38: '#5b4433', 39: '#2f6b52', 40: '#f3f8ff', 42: '#4b8a6b', 43: '#a3aab5', 44: '#8c9ba0', 46: '#cfcac0' }),
};

// ---------------------------------------------------------------- noise and dice
const hash = (x, z, s) => { let n = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function noise(x, z, s) {
  const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(x0, z0, s), b = hash(x0 + 1, z0, s), c = hash(x0, z0 + 1, s), d = hash(x0 + 1, z0 + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const spawnAt = (x, y, z, tx, tz) => ({ x, y, z, yaw: Math.atan2(x - tx, z - tz) });
const put = (w, x, y, z, id) => { if (!w.get(x, y, z)) w.set(x, y, z, id); };
export function topOf(w, x, z) { for (let y = w.h - 1; y >= 0; y--) { const id = w.get(x, y, z); if (id && id !== B.BARRIER) return y; } return -1; }

// ---------------------------------------------------------------- plants and stones
// Leaves start four blocks up, so there is room to fight (and jump) below.
function tree(w, x, y, z, kind, r) {
  const log = kind === 'birch' ? B.LOG2 : B.LOG, leaf = kind === 'autumn' ? B.LEAF2 : B.LEAF, h = 5 + Math.floor(r() * 2);
  if (kind === 'dead') { w.fill(x, y, z, x, y + 3, z, log); put(w, x + 1, y + 3, z, log); put(w, x, y + 4, z, log); return; }
  if (kind === 'palm') {
    const dx = r() < 0.5 ? 1 : -1, t = h + 1;
    for (let k = 0; k < t; k++) w.set(x + (k > 3 ? dx : 0), y + k, z, log);
    const tx = x + dx, ty = y + t;
    put(w, tx, ty, z, leaf);
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { put(w, tx + ax, ty, z + az, leaf); put(w, tx + ax * 2, ty, z + az * 2, leaf); put(w, tx + ax * 3, ty - 1, z + az * 3, leaf); }
    for (const [ax, az] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(w, tx + ax, ty, z + az, leaf); put(w, tx + ax * 2, ty - 1, z + az * 2, leaf); }
    return;
  }
  if (kind === 'pine') {
    w.fill(x, y, z, x, y + h + 2, z, log);
    for (let k = 0; k <= h - 1; k++) { const R = k % 2 ? 1.2 : 2.4 - k * 0.22, ly = y + 4 + k; for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) if ((dx || dz) && Math.hypot(dx, dz) <= R) put(w, x + dx, ly, z + dz, leaf); }
    put(w, x, y + h + 3, z, leaf); put(w, x, y + h + 4, z, leaf);
    return;
  }
  w.fill(x, y, z, x, y + h - 1, z, log);
  const R = 2.1 + r() * 0.5, cy = y + h + 0.6;
  for (let dy = -2; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
    const d = Math.hypot(dx, (Math.floor(cy) + dy - cy) * 1.25, dz);
    if (Math.floor(cy) + dy >= y + 4 && d <= R + (hash(x + dx, z + dz, dy + 9) - 0.5) * 0.6) put(w, x + dx, Math.floor(cy) + dy, z + dz, leaf);
  }
}
function boulder(w, x, y, z, r, id = B.STONE, big = 1) {
  const n = 1 + Math.floor(r() * 2 * big);
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (Math.abs(dx) + Math.abs(dz) === 2 && r() < 0.75) continue; const t = dx || dz ? (r() < 0.65 ? 1 : 0) : n; for (let k = 0; k < t; k++) { const base = topOf(w, x + dx, z + dz); if (base >= y - 2 && base <= y + 1) w.set(x + dx, base + 1, z + dz, r() < 0.25 ? B.MOSS : id); } }
}
function fallenLog(w, x, y, z, r) { const along = r() < 0.5; for (let k = 0; k < 4; k++) { const ax = x + (along ? k : 0), az = z + (along ? 0 : k), t = topOf(w, ax, az); if (t === y - 1) w.set(ax, y, az, B.LOG); } }
// little plants: only drawn, nothing bumps into them
function scatter(w, decor, list, r, n, ok = null) {
  for (let i = 0; i < n; i++) {
    const x = 1 + Math.floor(r() * (w.w - 2)), z = 1 + Math.floor(r() * (w.d - 2)), y = topOf(w, x, z), id = w.get(x, y, z);
    const pool = list[id]; if (!pool || (ok && !ok(x, z, y))) continue;
    decor.push({ x: x + 0.5, y: y + 1, z: z + 0.5, k: pool[Math.floor(r() * pool.length)], r: Math.floor(r() * 4) });
  }
}

// ---------------------------------------------------------------- a rounded piece of land with a rocky rim
// o: seed, R, theme, amp (hill height), flat (radius of level ground in the middle), top(x, z, y, r), skirt(x, z): what lies below the top
function land(o) {
  const S = o.S, w = new World(S, 34, S), c = (S - 1) / 2, rnd = dice(o.seed), H = new Int16Array(S * S).fill(-1), decor = [];
  const rim = (x, z) => o.R * (0.95 + 0.07 * noise(Math.atan2(z - c, x - c) * 2.2 + 9, 3, o.seed + 5));
  const dist = (x, z) => Math.hypot(x - c, z - c);
  for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) {
    const r = dist(x, z); if (r > rim(x, z)) continue;
    const far = smooth(o.flat, o.flat + 9, r);
    let h = 7 + Math.floor(far * o.amp * noise(x / 8.5, z / 8.5, o.seed) + 0.25);
    if (o.shape) h = o.shape(x, z, h, r, far);
    H[x + z * S] = h;
  }
  for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) {
    const h = H[x + z * S]; if (h < 0) continue;
    const r = dist(x, z), edge = rim(x, z) - r, depth = Math.min(7, 2 + Math.floor(edge * 0.75 + noise(x / 3, z / 3, o.seed + 2) * 2));
    for (let k = 0; k <= depth + (h - 7); k++) { const y = h - k; if (y < 0) break; w.set(x, y, z, k === 0 ? o.top(x, z, h, r) : k < 3 ? (o.under || B.DIRT) : (hash(x, z, y) < 0.2 ? B.ROCK_DARK : o.deep || B.STONE)); }
    if (edge < 1.9) { // the rim: a low, uneven ridge nobody can climb, with an invisible wall above
      const t = 1 + Math.floor(noise(x / 2.3, z / 2.3, o.seed + 4) * 3.2);
      for (let k = 1; k <= t; k++) w.set(x, h + k, z, o.rim ? o.rim(x, z, k, t) : k === t && hash(x, z, 3) < 0.4 ? B.MOSS : B.STONE);
    }
  }
  return { w, c, S, R: o.R, rnd, decor, H, rim, dist, at: (x, z) => topOf(w, x, z) };
}
function fence(L) { // close the map off: everything from the rim outwards, up to the sky
  const { w, S } = L;
  for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) if (L.dist(x, z) > L.rim(x, z) - 1.6) for (let y = 5; y < w.h; y++) if (!w.get(x, y, z)) w.set(x, y, z, B.BARRIER);
}
// free spots for trees and stones, away from the middle and from each other
function spots(L, n, min, max, gap, used) {
  const out = [];
  for (let t = 0; t < n * 30 && out.length < n; t++) {
    const a = L.rnd() * 6.2832, r = min + Math.sqrt(L.rnd()) * (max - min), x = Math.round(L.c + Math.cos(a) * r), z = Math.round(L.c + Math.sin(a) * r);
    if (used.some(([ux, uz, ug]) => Math.hypot(ux - x, uz - z) < Math.max(gap, ug))) continue;
    out.push([x, z]); used.push([x, z, gap]);
  }
  return out;
}
function finish(L, theme, r) {
  fence(L);
  const c = L.c + 0.5, spawns = [];
  for (let i = 0; i < 8; i++) {
    const a = [0, 4, 2, 6, 1, 5, 3, 7][i] * Math.PI / 4, x = c + Math.sin(a) * r, z = c + Math.cos(a) * r, y = L.w.standY(Math.floor(x), Math.floor(z), 14, 2, 10) ?? L.at(Math.floor(x), Math.floor(z)) + 1;
    spawns.push(spawnAt(x, y, z, c, c));
  }
  return { world: L.w, spawns, center: [c, L.at(Math.floor(c), Math.floor(c)) + 1, c], radius: L.R - 4, theme, decor: L.decor, natural: true };
}
const keepSpawns = (r, n = 8) => c => Array.from({ length: n }, (_, i) => [Math.round(c + Math.sin(i * Math.PI / 4) * r), Math.round(c + Math.cos(i * Math.PI / 4) * r), 3]);

const greens = () => ({ [B.GRASS]: ['tuft', 'tuft', 'tuft', 'tuft', 'daisy', 'poppy', 'bell'], [B.SNOW]: ['twig'], [B.SAND]: ['shell', 'reed'], [B.REDSAND]: ['bush', 'bush', 'twig'] });

export const NATURAL = {
  meadow() { // rolling grass, a pond, oaks and birches round the outside
    const P = [33, 17, 5.4];
    const L = land({ S: 54, R: 26, seed: 11, amp: 3.6, flat: 8, theme: 0,
      shape: (x, z, h) => { const d = Math.hypot(x - P[0], z - P[1]) + (noise(x / 3, z / 3, 8) - 0.5) * 1.6; return d < P[2] ? 6 : d < P[2] + 2.4 ? 7 : h; },
      top: (x, z, h) => (h === 6 ? B.SAND : B.GRASS) });
    const { w, rnd } = L;
    for (let z = 0; z < L.S; z++) for (let x = 0; x < L.S; x++) { const h = L.H[x + z * L.S]; if (h === 6 && Math.hypot(x - P[0], z - P[1]) < 9) w.set(x, 7, z, B.WATER); else if (h === 7 && Math.hypot(x - P[0], z - P[1]) < P[2] + 1.3 && w.get(x, 8, z) === 0) w.set(x, 7, z, B.SAND); }
    const used = [...keepSpawns(12)(L.c), [P[0], P[1], 8]];
    for (const [x, z] of spots(L, 13, 13, 22.5, 5, used)) tree(w, x, L.at(x, z) + 1, z, rnd() < 0.35 ? 'birch' : 'oak', rnd);
    for (const [x, z] of spots(L, 5, 8, 20, 5, used)) boulder(w, x, L.at(x, z) + 1, z, rnd);
    scatter(w, L.decor, greens(), rnd, 520, (x, z) => L.dist(x, z) < 24);
    return finish(L, LAND.meadow, 11);
  },
  woods() { // a clearing in a thick wood
    const L = land({ S: 54, R: 26, seed: 29, amp: 3, flat: 7, top: (x, z, h, r) => (noise(x / 4, z / 4, 31) > 0.72 ? B.GRAVEL : B.GRASS) });
    const { w, rnd } = L, used = keepSpawns(11)(L.c);
    for (const [x, z] of spots(L, 26, 7.5, 22.8, 4, used)) tree(w, x, L.at(x, z) + 1, z, ['oak', 'oak', 'pine', 'autumn', 'autumn', 'birch'][Math.floor(rnd() * 6)], rnd);
    for (const [x, z] of spots(L, 5, 6, 19, 4, used)) fallenLog(w, x, L.at(x, z) + 1, z, rnd);
    for (const [x, z] of spots(L, 5, 6, 20, 4, used)) boulder(w, x, L.at(x, z) + 1, z, rnd, B.MOSS, 1.3);
    scatter(w, L.decor, { [B.GRASS]: ['tuft', 'tuft', 'fern', 'shroom', 'shroom2'], [B.GRAVEL]: ['twig'] }, rnd, 460, (x, z) => L.dist(x, z) < 24);
    return finish(L, LAND.woods, 10);
  },
  canyon() { // banded red rock: mesas, a natural arch and dry brush
    const strata = (x, z, y) => ((y + Math.floor(noise(x / 9, z / 9, 5) * 2)) % 3 === 0 ? B.STONE : B.REDROCK);
    const L = land({ S: 54, R: 26, seed: 47, amp: 1.6, flat: 9, under: B.REDROCK, deep: B.REDROCK, top: (x, z) => (noise(x / 5, z / 5, 3) > 0.62 ? B.REDROCK : B.REDSAND), rim: (x, z, k) => strata(x, z, 7 + k) });
    const { w, rnd } = L, used = keepSpawns(11)(L.c);
    for (const [x, z] of spots(L, 9, 10, 21.5, 6.5, used)) {
      const R = 1.5 + rnd() * 1.3, t = 2 + Math.floor(rnd() * 4), y0 = L.at(x, z);
      for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) for (let k = 1; k <= t; k++) if (Math.hypot(dx, dz) < R + (k === 1 ? 0.8 : 0) + (noise((x + dx) / 2, (z + dz) / 2, 7) - 0.5) * 1.2) { const y = y0 + k; if (!w.get(x + dx, y, z + dz)) w.set(x + dx, y, z + dz, k === t ? B.REDSAND : strata(x + dx, z + dz, y)); }
    }
    // the arch, off to one side of the middle
    const ax = Math.round(L.c) - 5, az = Math.round(L.c) + 6, g = L.at(ax, az);
    for (let k = 0; k <= 10; k++) { const t = k / 10 * Math.PI, yy = g + Math.round(Math.sin(t) * 5.4), xx = ax + Math.round(-Math.cos(t) * 4.2); for (let d = 0; d < 2; d++) { w.set(xx, yy, az + d, strata(xx, az, yy)); w.set(xx, yy + 1, az + d, strata(xx, az, yy + 1)); } }
    for (let y = g + 1; y <= g + 3; y++) for (const xx of [ax - 4, ax + 4]) { w.set(xx, y, az, strata(xx, az, y)); w.set(xx, y, az + 1, strata(xx, az, y)); }
    for (const [x, z] of spots(L, 3, 8, 20, 5, used)) tree(w, x, L.at(x, z) + 1, z, 'dead', rnd);
    for (const [x, z] of spots(L, 5, 8, 20, 4, used)) boulder(w, x, L.at(x, z) + 1, z, rnd, B.REDROCK);
    scatter(w, L.decor, greens(), rnd, 200, (x, z) => L.dist(x, z) < 24);
    return finish(L, LAND.canyon, 10);
  },
  shore() { // a beach: warm shallows on one side, grass and palms on the other
    const sea = (x, z) => z + (noise(x / 6, 2, 13) - 0.5) * 6 - 18;
    const L = land({ S: 54, R: 26, seed: 61, amp: 2.4, flat: 6,
      shape: (x, z, h) => { const s = sea(x, z); return s < 0 ? 6 : s < 9 ? 7 : Math.min(h, 8 + Math.floor((s - 9) / 6)); },
      top: (x, z, h) => (sea(x, z) < 12 ? B.SAND : B.GRASS), rim: (x, z, k, t) => (sea(x, z) < 3 ? B.STONE : k === t ? B.MOSS : B.STONE) });
    const { w, rnd } = L;
    for (let z = 0; z < L.S; z++) for (let x = 0; x < L.S; x++) if (L.H[x + z * L.S] === 6 && !w.get(x, 7, z)) w.set(x, 7, z, B.WATER);
    const used = keepSpawns(11)(L.c);
    for (const [x, z] of spots(L, 16, 9, 22.5, 4.5, used)) if (sea(x, z) > 2) tree(w, x, L.at(x, z) + 1, z, sea(x, z) > 15 && rnd() < 0.4 ? 'oak' : 'palm', rnd);
    for (const [x, z] of spots(L, 8, 8, 21, 4.5, used)) { if (sea(x, z) < -1) { w.fill(x, 7, z, x + 1, 8, z, B.STONE); w.set(x, 8, z, B.MOSS); } else boulder(w, x, L.at(x, z) + 1, z, rnd); }
    scatter(w, L.decor, greens(), rnd, 300, (x, z) => L.dist(x, z) < 24 && sea(x, z) > 1);
    return finish(L, LAND.shore, 11);
  },
  snowfield() { // snowy hills, pines and a frozen pond
    const P = [19, 32, 6];
    const L = land({ S: 54, R: 26, seed: 83, amp: 4, flat: 7,
      shape: (x, z, h) => (Math.hypot(x - P[0], z - P[1]) < P[2] + 2 ? 7 : h),
      top: (x, z) => (Math.hypot(x - P[0], z - P[1]) + (noise(x / 3, z / 3, 4) - 0.5) * 2 < P[2] ? B.ICE : B.SNOW), rim: (x, z, k, t) => (k === t ? B.SNOW : B.STONE) });
    const { w, rnd } = L, used = [...keepSpawns(11)(L.c), [P[0], P[1], 8]];
    for (const [x, z] of spots(L, 17, 9, 22.5, 4.5, used)) tree(w, x, L.at(x, z) + 1, z, rnd() < 0.85 ? 'pine' : 'dead', rnd);
    for (const [x, z] of spots(L, 6, 8, 20, 4.5, used)) boulder(w, x, L.at(x, z) + 1, z, rnd, B.STONE);
    scatter(w, L.decor, { [B.SNOW]: ['twig', 'drift', 'drift'] }, rnd, 130, (x, z) => L.dist(x, z) < 24);
    return finish(L, LAND.snow, 11);
  },
  islet() { // Ring Out on a floating tuft of grass
    const w = new World(40, 28, 40), c = 19.5, decor = [], r = dice(5);
    for (let z = 0; z < 40; z++) for (let x = 0; x < 40; x++) {
      const d = Math.hypot(x - c, z - c), R = 9.4 + (noise(Math.atan2(z - c, x - c) * 2 + 8, 1, 3) - 0.5) * 1.6;
      if (d > R) continue;
      w.set(x, 13, z, d > R - 1.1 ? B.MOSS : B.GRASS);
      for (let k = 1; k < 8; k++) if (d <= R * (1 - (k / 8) ** 1.4) + (noise(x / 2, z / 2, k) - 0.5) * 1.5) w.set(x, 13 - k, z, k < 3 ? B.DIRT : hash(x, z, k) < 0.25 ? B.ROCK_DARK : B.STONE);
    }
    scatter(w, decor, greens(), r, 150, (x, z) => Math.hypot(x - c, z - c) < 8);
    const spawns = Array.from({ length: 8 }, (_, i) => { const a = [0, 4, 2, 6, 1, 5, 3, 7][i] * Math.PI / 4; return spawnAt(20 + Math.sin(a) * 5, 14, 20 + Math.cos(a) * 5, 20, 20); });
    return { world: w, spawns, center: [20, 14, 20], radius: 8.6, voidY: 3, theme: LAND.meadow, decor, natural: true };
  },
  skyhills(base) { // Skybridge between two floating hills
    const m = base(), w = m.world, decor = [], r = dice(17);
    for (let z = 0; z < w.d; z++) for (let x = 0; x < w.w; x++) for (let y = 0; y < w.h; y++) {
      const id = w.get(x, y, z);
      if (id === B.ISLE_A || id === B.ISLE_B) w.set(x, y, z, noise(x / 4, z / 4, 2) > 0.74 ? B.MOSS : B.GRASS);
      else if (id === B.CAP) w.set(x, y, z, hash(x, z, 1) < 0.4 ? B.MOSS : B.GRASS);
      else if (id === B.ROCK || id === B.ROCK_DARK) w.set(x, y, z, y > 10 ? B.DIRT : hash(x, z, y) < 0.25 ? B.ROCK_DARK : B.STONE);
    }
    for (const x of [11, 50]) for (const z of [5, 19]) tree(w, x, 14, z, r() < 0.5 ? 'birch' : 'oak', r);
    for (const x of [3, 58]) for (const z of [6, 18]) w.set(x, 14, z, B.MOSS);
    scatter(w, decor, greens(), r, 260, (x, z, y) => y === 13);
    return { ...m, theme: LAND.meadow, decor, natural: true };
  },
  lanterns() { return isles({ seed: 7, theme: LAND.meadow, top: B.GRASS, under: B.DIRT, trees: ['oak', 'birch', 'oak', 'autumn'], mid: 'oak', plants: greens(), pool: false }); },
  lagoon() { return isles({ seed: 23, theme: LAND.shore, top: B.SAND, under: B.SAND, trees: ['palm', 'palm', 'palm', 'palm'], mid: 'palm', plants: greens(), pool: true }); },
};

// ---------------------------------------------------------------- Last Lantern: four islands round a fifth
export const pads = () => [B.PAD_A, B.PAD_B, B.PAD_C, B.PAD_D];
function isles(o) {
  const S = 75, c = 37, Y = 12, w = new World(S, 32, S), decor = [], r = dice(o.seed), OUT = 28;
  const disc = (cx, cz, R, deep) => {
    for (let z = Math.floor(cz - R - 1); z <= cz + R + 1; z++) for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) {
      const d = Math.hypot(x - cx, z - cz), RR = R + (noise(x / 3, z / 3, o.seed + 1) - 0.5) * 1.2;
      if (d > RR && !(x === cx && Math.abs(z - cz) <= R) && !(z === cz && Math.abs(x - cx) <= R)) continue;
      w.set(x, Y, z, o.top === B.GRASS && d > RR - 1 && hash(x, z, 2) < 0.5 ? B.MOSS : o.top);
      for (let k = 1; k < deep; k++) if (d <= R * (1 - (k / deep) ** 1.5) + (noise(x / 2, z / 2, k + o.seed) - 0.5) * 1.6) w.set(x, Y - k, z, k < 3 ? o.under : hash(x, z, k) < 0.22 ? B.ROCK_DARK : B.STONE);
    }
  };
  disc(c, c, 8, 8);
  const bases = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dz], i) => {
    const at = (u, v) => ({ x: c + dx * (OUT + u) - dz * v, z: c + dz * (OUT + u) + dx * v });
    const mid = at(0, 0); disc(mid.x, mid.z, 7, 7);
    const pad = pads()[i], lamp = at(4, 0), gen = at(-1, -4), stall = at(-1, 5), sp = at(1, 0), inner = at(-7, 0);
    for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) w.set(lamp.x + x, Y, lamp.z + z, pad);
    for (let k = -6; k <= 0; k += 2) { const p = at(k, 0); w.set(p.x, Y, p.z, pad); } // stepping stones in the team colour lead to the edge
    for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) w.set(gen.x + x, Y, gen.z + z, x || z ? B.GRAVEL : B.LAMP);
    // the stall: a counter with a coloured awning
    const s0 = at(-2, 5), s1 = at(0, 5);
    w.set(stall.x, Y, stall.z, B.STONE); w.set(s0.x, Y, s0.z, B.STONE); w.set(s1.x, Y, s1.z, B.STONE);
    w.set(stall.x, Y + 1, stall.z, B.CAP); w.fill(s0.x, Y + 1, s0.z, s0.x, Y + 3, s0.z, B.LOG); w.fill(s1.x, Y + 1, s1.z, s1.x, Y + 3, s1.z, B.LOG);
    for (let u = -2; u <= 0; u++) for (const v of [4, 5]) { const p = at(u, v); w.set(p.x, Y + 4, p.z, pad); }
    const t = at(4, -4); tree(w, t.x, Y + 1, t.z, o.trees[i], r);
    const b = at(5, 4); w.set(b.x, Y + 1, b.z, B.MOSS);
    if (o.pool) { for (const [u, v] of [[-4, -2], [-4, -3], [-5, -2]]) { const p = at(u, v); w.set(p.x, Y, p.z, B.WATER); w.set(p.x, Y - 1, p.z, B.SAND); } }
    return { i, c: mid, lamp: { x: lamp.x, y: Y + 1, z: lamp.z }, gen: { x: gen.x + 0.5, y: Y + 1, z: gen.z + 0.5 }, stall: { x: stall.x + 0.5, y: Y + 1, z: stall.z + 0.5, f: at(-1, 3.4) }, inner: { x: inner.x, z: inner.z }, dir: [dx, dz], spawn: spawnAt(sp.x + 0.5, Y + 1, sp.z + 0.5, c, c), at };
  });
  // the middle: a shard spring, some rocks for cover and two trees
  w.set(c, Y, c, B.LAMP);
  for (const [x, z] of [[-4, -4], [4, 4]]) boulder(w, c + x, Y + 1, c + z, r, B.STONE, 1.2);
  for (const [x, z] of [[4, -4], [-4, 4]]) tree(w, c + x, Y + 1, c + z, o.mid, r);
  scatter(w, decor, o.plants, r, 900, (x, z, y) => y === Y && !bases.some(b => Math.hypot(x - b.stall.x, z - b.stall.z) < 2.5));
  return { world: w, spawns: bases.map(b => b.spawn), center: [c + 0.5, Y + 1, c + 0.5], radius: 34, voidY: 2, theme: o.theme, decor, natural: true, bases, mid: { x: c + 0.5, y: Y + 1, z: c + 0.5, c }, floorY: Y };
}
