// Voxel world: block storage, ray casts, path finding and the arena maps.
// No drawing code in here, so it also runs outside a browser for tests.

import { NATURAL } from './terrain.js';

export const B = {
  AIR: 0, BARRIER: 1,
  FLOOR_A: 2, FLOOR_B: 3, TRIM: 4, WALL: 5, CAP: 6, PILLAR: 7, ACCENT: 8, ROCK: 9, ROCK_DARK: 10, LAMP: 11,
  SLAB: 12, SLAB_ACCENT: 13, ICE: 14, BOUNCE: 15,
  TEAM_A: 20, TEAM_B: 21, TEAM_C: 16, TEAM_D: 17, BRICK: 18, // blocks players place: the only ones that can be broken
  PAD_A: 22, PAD_B: 23, PAD_C: 47, PAD_D: 48,                // goals and team colours
  ISLE_A: 24, ISLE_B: 25,
  LANTERN: 26,                 // 26 to 29: one lantern for each side (solid, drawn as a model)
  TILE: 30, TILE_ALT: 31, TILE_WARN: 32,
  GRASS: 33, DIRT: 34, STONE: 35, SAND: 36, WATER: 37, LOG: 38, LEAF: 39, SNOW: 40, REDROCK: 41, LEAF2: 42, GRAVEL: 43, MOSS: 44, REDSAND: 45, LOG2: 46,
};
export const TEAM_BLOCKS = [20, 21, 16, 17];
const HALF = new Set([B.SLAB, B.SLAB_ACCENT, B.WATER]); // you wade half a block deep in water
export const blockHeight = id => (HALF.has(id) ? 0.5 : 1);
const drawHeight = id => (id === B.WATER ? 0.82 : HALF.has(id) ? 0.5 : 1);
export const isPlaced = id => id === B.TEAM_A || id === B.TEAM_B || id === B.TEAM_C || id === B.TEAM_D || id === B.BRICK;
export const isLantern = id => id >= 26 && id <= 29;
export const isTile = id => id === B.TILE || id === B.TILE_ALT || id === B.TILE_WARN;

export const CHUNK = 16;

export class World {
  constructor(w, h, d) {
    this.w = w; this.h = h; this.d = d;
    this.b = new Uint8Array(w * h * d);
    this.cw = Math.ceil(w / CHUNK); this.cd = Math.ceil(d / CHUNK);
    this.dirty = new Set();
    this.version = 0;
  }
  get(x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d) return 0;
    return this.b[x + this.w * (z + this.d * y)];
  }
  set(x, y, z, id) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d) return;
    this.b[x + this.w * (z + this.d * y)] = id;
    this.version++;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      const cx = Math.floor((x + dx) / CHUNK), cz = Math.floor((z + dz) / CHUNK);
      if (cx >= 0 && cz >= 0 && cx < this.cw && cz < this.cd) this.dirty.add(cx + cz * this.cw);
    }
  }
  fill(x0, y0, z0, x1, y1, z1, id) {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, y, z, id);
  }
  solid(x, y, z) { return this.get(x, y, z) !== 0; }
  snapshot() { return this.b.slice(); }
  restore(snap) {
    if (!snap) return;
    let changed = false;
    for (let i = 0; i < snap.length; i++) if (this.b[i] !== snap[i]) { changed = true; break; }
    if (!changed) return;
    for (let i = 0; i < snap.length; i++) {
      if (this.b[i] === snap[i]) continue;
      const x = i % this.w, z = Math.floor(i / this.w) % this.d, y = Math.floor(i / (this.w * this.d));
      this.set(x, y, z, snap[i]);
    }
  }

  // Is there a block (other than the invisible barrier) overlapping this box?
  boxHits(x0, y0, z0, x1, y1, z1) {
    for (let y = Math.floor(y0); y <= Math.floor(y1 - 1e-7); y++)
      for (let z = Math.floor(z0); z <= Math.floor(z1 - 1e-7); z++)
        for (let x = Math.floor(x0); x <= Math.floor(x1 - 1e-7); x++) {
          const id = this.get(x, y, z);
          if (id && y0 < y + blockHeight(id) && y1 > y) return true;
        }
    return false;
  }

  // Walk the grid along a ray. Returns { x, y, z, nx, ny, nz, dist, id } or null.
  raycast(ox, oy, oz, dx, dy, dz, max, skipBarrier = false) {
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
    const tdx = sx ? Math.abs(1 / dx) : Infinity, tdy = sy ? Math.abs(1 / dy) : Infinity, tdz = sz ? Math.abs(1 / dz) : Infinity;
    let tx = sx > 0 ? (x + 1 - ox) * tdx : sx < 0 ? (ox - x) * tdx : Infinity;
    let ty = sy > 0 ? (y + 1 - oy) * tdy : sy < 0 ? (oy - y) * tdy : Infinity;
    let tz = sz > 0 ? (z + 1 - oz) * tdz : sz < 0 ? (oz - z) * tdz : Infinity;
    let t = 0, nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < 400 && t <= max; i++) {
      const id = this.get(x, y, z);
      if (id && !(skipBarrier && id === B.BARRIER)) {
        if (!HALF.has(id)) return { x, y, z, nx, ny, nz, dist: t, id };
        // half block: check the ray against the lower half of the cell
        const ey = oy + dy * t;
        if (ey <= y + 0.5) return { x, y, z, nx, ny, nz, dist: t, id };
        if (dy < 0) {
          const t2 = (y + 0.5 - oy) / dy;
          if (t2 <= Math.min(tx, ty, tz) && t2 <= max) return { x, y, z, nx: 0, ny: 1, nz: 0, dist: t2, id };
        }
      }
      if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; nx = -sx; ny = 0; nz = 0; }
      else if (ty < tz) { y += sy; t = ty; ty += tdy; nx = 0; ny = -sy; nz = 0; }
      else { z += sz; t = tz; tz += tdz; nx = 0; ny = 0; nz = -sz; }
    }
    return null;
  }
  canSee(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1e-6;
    const hit = this.raycast(ax, ay, az, dx / d, dy / d, dz / d, d, true);
    return !hit || hit.dist >= d - 0.05;
  }

  // Height a fighter would stand at in column (x, z), searching from `up` blocks above yRef to `down` below. null = none.
  standY(x, z, yRef, up = 1.3, down = 4) {
    const top = Math.floor(yRef + up);
    for (let y = top; y >= yRef - down - 1 && y >= 0; y--) {
      const id = this.get(x, y, z);
      if (!id || id === B.BARRIER) continue;
      const sy = y + blockHeight(id);
      if (sy > yRef + up) continue;
      if (this.get(x, y + 1, z) || this.get(x, y + 2, z)) return null;
      return sy;
    }
    return null;
  }
  // Is there something to land on within `depth` below this point?
  groundBelow(x, y, z, depth = 3) {
    const bx = Math.floor(x), bz = Math.floor(z);
    for (let by = Math.floor(y - 0.01); by >= y - depth - 1; by--) {
      const id = this.get(bx, by, bz);
      if (id && id !== B.BARRIER) return true;
    }
    return false;
  }
  // Can you walk in a straight line between these two points?
  walkable(ax, ay, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.35);
    let y = ay;
    const px = -(bz - az) / (d || 1) * 0.28, pz = (bx - ax) / (d || 1) * 0.28;
    for (let i = 1; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
      const l = this.standY(Math.floor(x + px), Math.floor(z + pz), y), r = this.standY(Math.floor(x - px), Math.floor(z - pz), y);
      if (l == null || r == null) return false;
      y = Math.max(l, r);
    }
    return true;
  }
  // A* over standable columns. Returns a list of {x, y, z} points or null.
  path(ax, ay, az, bx, by, bz, limit = 1600, avoid = null) {
    const W = this.w, sx = Math.floor(ax), sz = Math.floor(az), gx = Math.floor(bx), gz = Math.floor(bz);
    if (sx < 0 || sz < 0 || sx >= W || sz >= this.d) return null;
    const key = (x, z) => x + z * W;
    const g = new Map(), from = new Map(), ys = new Map(), closed = new Set();
    const heap = [];
    const push = (f, k) => {
      heap.push([f, k]); let i = heap.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last; let i = 0;
        for (;;) {
          let c = 2 * i + 1; if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[i][0] <= heap[c][0]) break;
          [heap[i], heap[c]] = [heap[c], heap[i]]; i = c;
        }
      }
      return top[1];
    };
    const h = (x, z) => Math.hypot(x - gx, z - gz);
    const s = key(sx, sz);
    g.set(s, 0); ys.set(s, ay); push(h(sx, sz), s);
    let n = 0;
    while (heap.length && n++ < limit) {
      const k = pop();
      if (closed.has(k)) continue;
      closed.add(k);
      const x = k % W, z = Math.floor(k / W), y = ys.get(k);
      if (x === gx && z === gz) {
        const out = []; let c = k;
        while (c !== s) { out.push({ x: c % W + 0.5, y: ys.get(c), z: Math.floor(c / W) + 0.5 }); c = from.get(c); }
        return out.reverse();
      }
      for (let i = 0; i < 8; i++) {
        const dx = [1, -1, 0, 0, 1, 1, -1, -1][i], dz = [0, 0, 1, -1, 1, -1, 1, -1][i];
        const nx = x + dx, nz = z + dz;
        if (nx < 0 || nz < 0 || nx >= W || nz >= this.d) continue;
        const nk = key(nx, nz);
        if (closed.has(nk) || (avoid && avoid(nx, nz))) continue;
        const ny = this.standY(nx, nz, y);
        if (ny == null) continue;
        if (dx && dz && (this.standY(nx, z, y) == null || this.standY(x, nz, y) == null)) continue;
        const cost = g.get(k) + (dx && dz ? 1.414 : 1) + Math.max(0, ny - y) * 0.6;
        if (g.has(nk) && g.get(nk) <= cost) continue;
        g.set(nk, cost); from.set(nk, k); ys.set(nk, ny);
        push(cost + h(nx, nz), nk);
      }
    }
    return null;
  }
}

// ---------------------------------------------------------------------------
// Maps. Every map returns { key, name, world, spawns, theme, center, voidY, ... }.

export const THEMES = {
  noon: {
    skyTop: '#2f8fd8', skyMid: '#9fdcf2', skyLow: '#fdf1d3', fog: '#cfeaf0', sun: '#fff1cf', sunPos: [0.5, 0.9, 0.35], ambient: '#dff2ff', ground: '#c9a57e',
    colors: { 2: '#f0dfba', 3: '#e4cd9e', 4: '#ef7b45', 5: '#2f8f8b', 6: '#f7f1e1', 7: '#f7c548', 8: '#e8564f', 9: '#b58a66', 10: '#8f6a50', 11: '#fff4b8', 12: '#f7f1e1', 13: '#ef7b45' },
  },
  dusk: {
    skyTop: '#3a3a86', skyMid: '#e2778b', skyLow: '#ffcf8f', fog: '#eaa28f', sun: '#ffd7a1', sunPos: [0.75, 0.5, -0.4], ambient: '#d9b8e8', ground: '#7d5570',
    colors: { 2: '#c9a7c7', 3: '#b892b8', 4: '#f6b04e', 5: '#5a4a8c', 6: '#f3d9c6', 7: '#7d63b5', 8: '#ff7b6b', 9: '#6d4f7c', 10: '#553c66', 11: '#ffe6a6', 12: '#f3d9c6', 13: '#f6b04e' },
  },
  mint: {
    skyTop: '#1d7f8c', skyMid: '#8ee0c4', skyLow: '#f4f7cf', fog: '#c4ecd6', sun: '#fffbe0', sunPos: [-0.5, 0.85, 0.5], ambient: '#d8fff0', ground: '#6f9b7c',
    colors: { 2: '#d7efd0', 3: '#bfe2bd', 4: '#2f7f6d', 5: '#f2a65a', 6: '#fff5dd', 7: '#5fb3a1', 8: '#f25c66', 9: '#6f9b7c', 10: '#527a60', 11: '#fffbd0', 12: '#fff5dd', 13: '#f2a65a' },
  },
  ember: {
    skyTop: '#5b2f4f', skyMid: '#e0705a', skyLow: '#ffd08a', fog: '#e0937a', sun: '#ffdcae', sunPos: [0.35, 0.7, 0.6], ambient: '#ffe3d6', ground: '#a5705f',
    colors: { 2: '#d9a88a', 3: '#c9957a', 4: '#f7c548', 5: '#8a4a55', 6: '#f6e2cb', 7: '#c2584c', 8: '#ff8f3f', 9: '#80504a', 10: '#653d3c', 11: '#fff0b8', 12: '#f6e2cb', 13: '#f7c548' },
  },
  frost: {
    skyTop: '#4567c9', skyMid: '#b8d8ff', skyLow: '#fff3fb', fog: '#d6e6ff', sun: '#ffffff', sunPos: [-0.3, 0.9, -0.5], ambient: '#e6f0ff', ground: '#93a9c9',
    colors: { 2: '#e9f1fb', 3: '#d3e1f4', 4: '#4f7fe0', 5: '#7b8fc4', 6: '#ffffff', 7: '#a7c6f2', 8: '#f76f9b', 9: '#93a9c9', 10: '#768bb0', 11: '#fffbe0', 12: '#ffffff', 13: '#4f7fe0' },
  },
};
const COMMON_COLORS = {
  14: '#bfe9ff', 15: '#ff6fae',
  16: '#3fb56b', 17: '#c95bd6', 18: '#8d8fa3', 47: '#2f9f58', 48: '#b23cc0',
  20: '#ff7a45', 21: '#3f8cff', 22: '#ff5436', 23: '#2d6dff', 24: '#f3c9a5', 25: '#a9c8f5', 30: '#7fd0e8', 31: '#5fb9dc', 32: '#ff6a3d',
};
for (const t of Object.values(THEMES)) t.colors = { ...COMMON_COLORS, ...t.colors };

// floating stone underside so arenas look like islands in the sky
function underside(w, x0, z0, x1, z1, topY, depth, round = false) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
  for (let k = 0; k < depth; k++) {
    const s = 1 - (k / depth) ** 1.6 * 0.8;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const nx = Math.abs(x - cx) / (rx + 0.5), nz = Math.abs(z - cz) / (rz + 0.5);
      const inside = round ? Math.hypot(nx, nz) <= s : Math.max(nx, nz) + ((x * 7 + z * 13 + k * 5) % 5) * 0.012 <= s;
      if (inside) w.set(x, topY - k, z, (x * 3 + z * 5 + k * 7) % 4 ? B.ROCK : B.ROCK_DARK);
    }
  }
}
function barrierBox(w, x0, z0, x1, z1, y0, y1) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) { if (!w.get(x, y, z0)) w.set(x, y, z0, B.BARRIER); if (!w.get(x, y, z1)) w.set(x, y, z1, B.BARRIER); }
    for (let z = z0; z <= z1; z++) { if (!w.get(x0, y, z)) w.set(x0, y, z, B.BARRIER); if (!w.get(x1, y, z)) w.set(x1, y, z, B.BARRIER); }
  }
}
// Square walled arena with a patterned floor. Surface is at y = 8.
function walledBase(size, wallH = 3) {
  const w = new World(size, 26, size), m = size - 1, c = m / 2;
  underside(w, 0, 0, m, m, 6, 7);
  for (let z = 0; z <= m; z++) for (let x = 0; x <= m; x++) {
    const r = Math.max(Math.abs(x - c), Math.abs(z - c));
    let id = (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? B.FLOOR_A : B.FLOOR_B;
    if (r >= c - 2 || Math.abs(Math.hypot(x - c, z - c) - 6) < 0.5) id = B.TRIM;
    w.set(x, 7, z, id);
  }
  for (let y = 8; y < 8 + wallH; y++) for (let i = 0; i <= m; i++) {
    const id = y === 8 + wallH - 1 ? B.CAP : B.WALL;
    w.set(i, y, 0, id); w.set(i, y, m, id); w.set(0, y, i, id); w.set(m, y, i, id);
  }
  for (let i = 0; i <= m; i += 1) if (i % 6 === 0 || i === m) {
    for (const [x, z] of [[i, 0], [i, m], [0, i], [m, i]]) { w.set(x, 8 + wallH, z, B.PILLAR); }
  }
  for (const [x, z] of [[0, 0], [0, m], [m, 0], [m, m]]) { w.fill(x, 8, z, x, 12, z, B.PILLAR); w.set(x, 13, z, B.LAMP); }
  barrierBox(w, 0, 0, m, m, 8, 25);
  return w;
}
const spawn = (x, y, z, tx, tz) => ({ x, y, z, yaw: Math.atan2(x - tx, z - tz) });
function ringSpawns(c, r, y, n = 8) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = [0, 4, 2, 6, 1, 5, 3, 7][i] * Math.PI / 4;
    out.push(spawn(c + Math.sin(a) * r, y, c + Math.cos(a) * r, c, c));
  }
  return out;
}

const BUILD = {
  ...NATURAL,
  skyhills() { return NATURAL.skyhills(BUILD.skybridge); },
  flat() {
    const w = walledBase(40);
    return { world: w, spawns: ringSpawns(20, 9, 8), center: [20, 8, 20], radius: 18, theme: THEMES.noon };
  },
  crossways() {
    const w = walledBase(44), c = 21.5;
    for (let i = 6; i <= 15; i++) {
      for (const [x, z] of [[i, 14], [43 - i, 14], [i, 29], [43 - i, 29]]) if (i < 13) w.set(x, 8, z, i % 3 === 0 ? B.CAP : B.WALL);
      for (const [x, z] of [[14, i], [29, i], [14, 43 - i], [29, 43 - i]]) if (i < 13) w.set(x, 8, z, i % 3 === 0 ? B.CAP : B.WALL);
    }
    for (const [x, z] of [[14, 14], [29, 14], [14, 29], [29, 29]]) { w.fill(x, 8, z, x, 11, z, B.PILLAR); w.set(x, 12, z, B.LAMP); }
    for (const [x, z] of [[20, 20], [23, 20], [20, 23], [23, 23]]) w.set(x, 8, z, B.ACCENT);
    return { world: w, spawns: ringSpawns(22, 16, 8), center: [22, 8, 22], radius: 20, theme: THEMES.mint, c };
  },
  colonnade() {
    const w = walledBase(46, 4);
    for (let gx = 0; gx < 4; gx++) for (let gz = 0; gz < 4; gz++) {
      const x = 9 + gx * 9, z = 9 + gz * 9;
      if ((gx === 1 || gx === 2) && (gz === 1 || gz === 2)) { // middle: low cover
        w.fill(x, 8, z, x + 1, 8, z + 1, B.SLAB_ACCENT); w.set(x, 8, z, B.WALL); w.set(x + 1, 8, z + 1, B.WALL);
      } else { w.fill(x, 8, z, x + 1, 12, z + 1, B.PILLAR); w.fill(x, 13, z, x + 1, 13, z + 1, B.CAP); w.fill(x - 1, 8, z, x + 2, 8, z + 1, B.SLAB); w.fill(x, 8, z - 1, x + 1, 8, z + 2, B.SLAB); w.fill(x, 8, z, x + 1, 12, z + 1, B.PILLAR); }
    }
    const s = ringSpawns(23, 14, 8);
    return { world: w, spawns: s, center: [23, 8, 23], radius: 21, theme: THEMES.dusk };
  },
  terraces() {
    const w = walledBase(46), c = 22.5;
    for (let z = 0; z < 46; z++) for (let x = 0; x < 46; x++) {
      const r = Math.max(Math.abs(x - c), Math.abs(z - c));
      for (let t = 0; t < 3; t++) if (r < 12 - t * 3.5) w.set(x, 8 + t, z, r > 12 - t * 3.5 - 1 ? B.TRIM : ((x + z) & 1 ? B.FLOOR_A : B.FLOOR_B));
    }
    // half-block ramps on the four sides
    for (let t = 0; t < 3; t++) {
      const lo = Math.floor(22.5 - (12 - t * 3.5)), hi = 45 - lo;
      for (let k = -2; k <= 1; k++) {
        const a = 23 + k;
        for (const [x, z] of [[a, lo], [a, hi], [lo, a], [hi, a]]) if (!w.get(x, 8 + t, z)) w.set(x, 8 + t, z, B.SLAB_ACCENT);
      }
    }
    for (const [x, z] of [[7, 7], [38, 7], [7, 38], [38, 38]]) { w.fill(x - 1, 8, z - 1, x + 1, 8, z + 1, B.WALL); w.fill(x, 9, z, x, 11, z, B.PILLAR); w.set(x, 12, z, B.LAMP); }
    return { world: w, spawns: ringSpawns(23, 17, 8), center: [23, 11, 23], radius: 20, theme: THEMES.ember };
  },
  basin() {
    const w = new World(44, 26, 44), c = 21.5;
    underside(w, 0, 0, 43, 43, 5, 6, true);
    for (let z = 0; z < 44; z++) for (let x = 0; x < 44; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r > 21.6) continue;
      const top = 6 + Math.max(0, Math.floor((r - 7) / 3));
      for (let y = 5; y <= Math.min(top, 10); y++) w.set(x, y, z, B.ROCK);
      const t = Math.min(top, 10);
      w.set(x, t, z, t === 6 ? ((x + z) & 1 ? B.FLOOR_A : B.FLOOR_B) : t % 2 ? B.TRIM : B.CAP);
      if (r > 20.2) { w.fill(x, t + 1, z, x, t + 2, z, B.WALL); w.set(x, t + 3, z, B.CAP); for (let y = t + 4; y < 26; y++) w.set(x, y, z, B.BARRIER); }
    }
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, x = Math.round(c + Math.cos(a) * 4), z = Math.round(c + Math.sin(a) * 4);
      w.fill(x, 7, z, x, 8, z, B.ACCENT);
    }
    const s = ringSpawns(22, 12, 8);
    for (const p of s) { const y = w.standY(Math.floor(p.x), Math.floor(p.z), 10, 2, 8); if (y != null) p.y = y; }
    return { world: w, spawns: s, center: [22, 7, 22], radius: 19, theme: THEMES.frost };
  },
  ring() {
    const w = new World(40, 26, 40), c = 19.5;
    for (let z = 0; z < 40; z++) for (let x = 0; x < 40; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r <= 8.6) {
        w.set(x, 13, z, r > 7.6 ? B.TRIM : r < 1.6 ? B.ACCENT : ((x + z) & 1 ? B.FLOOR_A : B.FLOOR_B));
        for (let k = 1; k < 7; k++) if (r <= 8.6 * (1 - (k / 7) ** 1.3)) w.set(x, 13 - k, z, (x + z * 3 + k) % 4 ? B.ROCK : B.ROCK_DARK);
      }
    }
    return { world: w, spawns: ringSpawns(20, 5, 14), center: [20, 14, 20], radius: 8, voidY: 3, theme: THEMES.dusk };
  },
  stepstone() { // second Ring Out map: a round platform with raised edge posts and a hole in the middle
    const w = new World(40, 26, 40), c = 19.5;
    for (let z = 0; z < 40; z++) for (let x = 0; x < 40; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r <= 10.5 && r > 2.6) {
        w.set(x, 13, z, r > 9.5 || r < 3.6 ? B.TRIM : ((x >> 1) + (z >> 1)) & 1 ? B.FLOOR_A : B.FLOOR_B);
        for (let k = 1; k < 5; k++) if (r <= 10.5 - k * 1.7 && r > 2.6 + k * 1.2) w.set(x, 13 - k, z, B.ROCK);
      }
    }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; w.set(Math.round(c + Math.cos(a) * 7.2), 14, Math.round(c + Math.sin(a) * 7.2), B.SLAB_ACCENT); }
    return { world: w, spawns: ringSpawns(20, 7, 14), center: [20, 14, 20], radius: 10, hole: 3.2, voidY: 3, theme: THEMES.mint };
  },
  skybridge() {
    const W = 62, D = 25, w = new World(W, 28, D), y = 13;
    const island = (x0, x1, floor) => {
      underside(w, x0, 4, x1, 20, y - 1, 7);
      for (let z = 4; z <= 20; z++) for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || z === 4 || z === 20;
        w.set(x, y, z, edge ? B.CAP : floor);
      }
    };
    island(2, 18, B.ISLE_A); island(43, 59, B.ISLE_B);
    const goal = (cx, pad) => {
      for (let z = 10; z <= 14; z++) for (let x = cx - 2; x <= cx + 2; x++) {
        const rim = Math.abs(x - cx) === 2 || Math.abs(z - 12) === 2;
        if (rim) w.set(x, y, z, pad);
        else { w.set(x, y, z, 0); w.set(x, y - 1, z, 0); w.set(x, y - 2, z, pad); for (let k = 3; k < 5; k++) w.set(x, y - k, z, B.ROCK); }
      }
      for (const [x, z] of [[cx - 2, 10], [cx + 2, 10], [cx - 2, 14], [cx + 2, 14]]) { w.fill(x, y + 1, z, x, y + 2, z, pad); w.set(x, y + 3, z, B.LAMP); }
    };
    goal(6, B.PAD_A); goal(55, B.PAD_B);
    const sA = spawn(13.5, y + 1, 12.5, 40, 12.5), sB = spawn(48.5, y + 1, 12.5, 20, 12.5);
    return {
      world: w, spawns: [sA, sB], center: [31, y + 1, 12.5], radius: 30, voidY: 2, theme: THEMES.noon,
      lane: { y, z: 12, edgeA: 18, edgeB: 43 },
      goals: [{ x0: 5, x1: 8, z0: 11, z1: 14, y: y - 0.2, cx: 6.5, cz: 12.5 }, { x0: 54, x1: 57, z0: 11, z1: 14, y: y - 0.2, cx: 55.5, cz: 12.5 }],
      buildMinX: 2, buildMaxX: 59,
    };
  },
  pond() { // a frozen lake: no grip in the middle
    const w = walledBase(42), c = 20.5;
    for (let z = 1; z < 41; z++) for (let x = 1; x < 41; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r < 14 + Math.sin(x * 0.7) * 1.2 + Math.cos(z * 0.6) * 1.2) w.set(x, 7, z, B.ICE);
    }
    for (const [x, z] of [[20, 20], [21, 20], [20, 21], [21, 21]]) w.set(x, 7, z, B.TRIM);
    for (const [x, z] of [[10, 10], [31, 10], [10, 31], [31, 31]]) { w.fill(x, 8, z, x, 10, z, B.PILLAR); w.set(x, 11, z, B.LAMP); }
    return { world: w, spawns: ringSpawns(21, 12, 8), center: [21, 8, 21], radius: 18, theme: THEMES.frost };
  },
  bounce() { // trampolines, and platforms only they can reach
    const w = walledBase(42, 6), c = 20.5;
    for (const [x, z] of [[8, 8], [32, 8], [8, 32], [32, 32], [20, 12], [20, 28], [12, 20], [28, 20]]) w.fill(x, 7, z, x + 1, 7, z + 1, B.BOUNCE);
    for (const [x, z] of [[14, 14], [26, 14], [14, 26], [26, 26]]) { w.fill(x - 1, 10, z - 1, x + 2, 10, z + 2, B.CAP); w.fill(x, 10, z, x + 1, 10, z + 1, B.ACCENT); w.fill(x, 8, z, x + 1, 9, z + 1, B.PILLAR); }
    w.fill(18, 11, 18, 23, 11, 23, B.TRIM); w.fill(20, 11, 20, 21, 11, 21, B.BOUNCE);
    return { world: w, spawns: ringSpawns(21, 16, 8), center: [21, 8, 21], radius: 18, theme: THEMES.mint, c };
  },
  icering() { // Ring Out on ice
    const w = new World(40, 26, 40), c = 19.5;
    for (let z = 0; z < 40; z++) for (let x = 0; x < 40; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r <= 10.2) { w.set(x, 13, z, r > 9.2 ? B.TRIM : r < 2.2 ? B.FLOOR_A : B.ICE); for (let k = 1; k < 6; k++) if (r <= 10.2 * (1 - (k / 6) ** 1.3)) w.set(x, 13 - k, z, (x + z * 3 + k) % 4 ? B.ROCK : B.ROCK_DARK); }
    }
    return { world: w, spawns: ringSpawns(20, 6, 14), center: [20, 14, 20], radius: 10, voidY: 3, theme: THEMES.frost };
  },
  pit() { // the boss arena: a big round floor ringed by a high wall, with stones to hide behind
    const w = new World(48, 28, 48), c = 23.5;
    underside(w, 0, 0, 47, 47, 6, 6, true);
    for (let z = 0; z < 48; z++) for (let x = 0; x < 48; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r > 23.6) continue;
      w.set(x, 7, z, r > 20 ? B.TRIM : Math.abs(r - 8) < 0.6 || Math.abs(r - 15) < 0.6 ? B.ACCENT : ((Math.floor(x / 2) + Math.floor(z / 2)) & 1 ? B.FLOOR_A : B.FLOOR_B));
      if (r > 21.6) { w.fill(x, 8, z, x, 12, z, B.WALL); w.set(x, 13, z, B.CAP); for (let y = 14; y < 28; y++) w.set(x, y, z, B.BARRIER); }
    }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3, x = Math.round(c + Math.cos(a) * 13), z = Math.round(c + Math.sin(a) * 13); w.fill(x, 8, z, x + 1, 10, z + 1, B.PILLAR); w.fill(x, 11, z, x + 1, 11, z + 1, B.CAP); }
    return { world: w, spawns: ringSpawns(24, 11, 8), center: [24, 8, 24], radius: 21, theme: THEMES.ember };
  },
  crumble() {
    const w = new World(34, 30, 34), c = 16.5;
    for (const [y, r0] of [[21, 11.5], [14, 11.5], [7, 10]]) for (let z = 0; z < 34; z++) for (let x = 0; x < 34; x++) {
      const r = Math.hypot(x - c, z - c);
      if (r <= r0) w.set(x, y, z, (x + z) & 1 ? B.TILE : B.TILE_ALT);
    }
    return { world: w, spawns: ringSpawns(17, 8, 22), center: [17, 22, 17], radius: 11, voidY: 1, theme: THEMES.frost };
  },
};

export const MAPS = {
  flat: { name: 'Sunfloor', blurb: 'Wide open and flat' },
  crossways: { name: 'Crossways', blurb: 'Knee-high walls in every corner' },
  colonnade: { name: 'Colonnade', blurb: 'Tall pillars to hide behind' },
  terraces: { name: 'Terraces', blurb: 'Climb for the high ground' },
  basin: { name: 'Basin', blurb: 'A stepped bowl' },
  ring: { name: 'Dusk Ring', blurb: 'A small disc over open sky' },
  stepstone: { name: 'Halo', blurb: 'A disc with a hole in the middle' },
  skybridge: { name: 'Twin Isles', blurb: 'Two islands, one gap' },
  crumble: { name: 'Three Floors', blurb: 'Nothing stays solid' },
  pond: { name: 'Frozen Pond', blurb: 'Slippery in the middle' },
  bounce: { name: 'Bounce House', blurb: 'Trampolines and high platforms' },
  icering: { name: 'Ice Ring', blurb: 'An icy disc over open sky' },
  pit: { name: 'Titan Pit', blurb: 'Where bosses wait' },
  meadow: { name: 'Meadow', blurb: 'Rolling grass, a pond and a few oaks', natural: true },
  woods: { name: 'Old Woods', blurb: 'A clearing among thick trees', natural: true },
  canyon: { name: 'Red Canyon', blurb: 'Banded mesas and a stone arch', natural: true },
  shore: { name: 'Palm Shore', blurb: 'Shallow sea on one side, palms on the other', natural: true },
  snowfield: { name: 'Snowfield', blurb: 'Snowy hills and a frozen pond', natural: true },
  islet: { name: 'Green Islet', blurb: 'A tuft of grass in the sky', natural: true },
  skyhills: { name: 'Sky Hills', blurb: 'Two floating hills, one gap', natural: true },
  lanterns: { name: 'Lantern Isles', blurb: 'Four green islands round a fifth', natural: true },
  lagoon: { name: 'Lagoon Isles', blurb: 'Four sandy islands round a fifth', natural: true },
};

export function buildMap(key) {
  const m = BUILD[key]();
  m.key = key; m.name = MAPS[key].name;
  m.voidY = m.voidY ?? -8; m.decor = m.decor || [];
  m.theme = { ...m.theme, colors: { ...COMMON_COLORS, ...m.theme.colors } };
  m.snap = m.world.snapshot();
  return m;
}

// ---------------------------------------------------------------------------
// Meshing: turns one chunk into triangle arrays with soft corner shading.

const FACES = [
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
];
const AO = [0.62, 0.78, 0.9, 1];
// Which 16×16 pixel pattern each block type is drawn with (see textures.js).
export const PATTERNS = ['floor', 'trim', 'wall', 'cap', 'pillar', 'accent', 'rock', 'lamp', 'team', 'pad', 'tile', 'warn', 'ice', 'bounce', 'grass', 'dirt', 'stone', 'sand', 'water', 'bark', 'leaf', 'snow', 'strata', 'gravel', 'moss', 'brick'];
const PATTERN_OF = {
  2: 'floor', 3: 'floor', 4: 'trim', 5: 'wall', 6: 'cap', 7: 'pillar', 8: 'accent', 9: 'rock', 10: 'rock', 11: 'lamp', 12: 'cap', 13: 'trim', 14: 'ice', 15: 'bounce',
  16: 'team', 17: 'team', 18: 'brick', 47: 'pad', 48: 'pad',
  33: 'grass', 34: 'dirt', 35: 'stone', 36: 'sand', 37: 'water', 38: 'bark', 39: 'leaf', 40: 'snow', 41: 'strata', 42: 'leaf', 43: 'gravel', 44: 'moss', 45: 'sand', 46: 'bark',
  20: 'team', 21: 'team', 22: 'pad', 23: 'pad', 24: 'floor', 25: 'floor', 30: 'tile', 31: 'tile', 32: 'warn',
};
const lin = v => Math.pow(v, 2.2);
export function hexLinear(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [lin((n >> 16 & 255) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)];
}

const CAPPED = { [B.GRASS]: B.DIRT, [B.SNOW]: B.DIRT }; // the top is one thing, the sides mostly another
export function meshChunk(world, ci, theme) {
  const cx = ci % world.cw, cz = Math.floor(ci / world.cw);
  const pos = [], nor = [], col = [], uv = [], byPattern = PATTERNS.map(() => []);
  const cache = {}, color = id => cache[id] || (cache[id] = hexLinear(theme.colors[id] || '#ff00ff'));
  const occ = (x, y, z) => { const id = world.get(x, y, z); return id && id !== B.BARRIER && !isLantern(id) && blockHeight(id) === 1 ? 1 : 0; };
  const x1 = Math.min(world.w, (cx + 1) * CHUNK), z1 = Math.min(world.d, (cz + 1) * CHUNK);
  for (let y = 0; y < world.h; y++) for (let z = cz * CHUNK; z < z1; z++) for (let x = cx * CHUNK; x < x1; x++) {
    const id = world.get(x, y, z);
    if (!id || id === B.BARRIER || isLantern(id)) continue;
    const h = drawHeight(id), jitter = 0.96 + (((x * 374761393 + y * 668265263 + z * 2147483647) >>> 0) % 5) / 4 * 0.08;
    const glow = id === B.LAMP || id === B.PAD_A || id === B.PAD_B || id === B.PAD_C || id === B.PAD_D ? 1.5 : 1;
    for (const f of FACES) {
      const [nx, ny, nz] = f.n;
      const nb = world.get(x + nx, y + ny, z + nz);
      if (nb && nb !== B.BARRIER && !isLantern(nb) && blockHeight(nb) === 1 && !(ny === 1 && h < 1)) continue;
      if (nb && h < 1 && blockHeight(nb) < 1 && ny === 0) continue;
      const shade = (a, b, c) => {
        const ox = x + nx, oy = y + ny, oz = z + nz, da = a * 2 - 1, db = b * 2 - 1, dc = c * 2 - 1;
        let s1, s2, s3;
        if (nx) { s1 = occ(ox, oy + db, oz); s2 = occ(ox, oy, oz + dc); s3 = occ(ox, oy + db, oz + dc); }
        else if (ny) { s1 = occ(ox + da, oy, oz); s2 = occ(ox, oy, oz + dc); s3 = occ(ox + da, oy, oz + dc); }
        else { s1 = occ(ox + da, oy, oz); s2 = occ(ox, oy + db, oz); s3 = occ(ox + da, oy + db, oz); }
        return s1 && s2 ? 0 : 3 - s1 - s2 - s3;
      };
      const split = ny === 0 && CAPPED[id] && !(nb && nb !== B.BARRIER && blockHeight(nb) < 1);
      for (const [lo, hi, as] of split ? [[0, 0.75, CAPPED[id]], [0.75, 1, id]] : [[0, 1, ny === -1 && CAPPED[id] ? CAPPED[id] : id]]) {
        const start = pos.length / 3, ao = [], base = color(as), idx = byPattern[PATTERNS.indexOf(PATTERN_OF[as] || 'floor')];
        for (let k = 0; k < 4; k++) {
          const [a, b, c] = f.c[k], t = b ? hi : lo;
          pos.push(x + a, y + t * h, z + c); nor.push(nx, ny, nz);
          const v0 = shade(a, 0, c), v1 = shade(a, 1, c), v = ny ? shade(a, b, c) : v0 + (v1 - v0) * t;
          ao.push(v);
          const l = (AO[Math.floor(v)] + ((AO[Math.ceil(v)] - AO[Math.floor(v)]) * (v % 1))) * jitter * glow;
          col.push(base[0] * l, base[1] * l, base[2] * l);
          uv.push(k === 1 || k === 2 ? 1 : 0, k >= 2 ? (ny ? 1 : hi * h) : ny ? 0 : lo * h);
        }
        if (ao[0] + ao[2] > ao[1] + ao[3]) idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
        else idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
      }
    }
  }
  const idx = [], groups = [];
  byPattern.forEach((list, i) => { if (list.length) { groups.push([idx.length, list.length, i]); for (const v of list) idx.push(v); } });
  return { pos, nor, col, uv, idx, groups };
}
