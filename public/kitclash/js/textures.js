// 16×16 grey pixel patterns, drawn by code. Each block's own colour is multiplied in.

import * as THREE from 'three';
import { PATTERNS } from './world.js';

const rnd = (x, y, s) => { const n = Math.sin(x * 12.9898 + y * 78.233 + s * 37.719) * 43758.5453; return n - Math.floor(n); };
const speck = (x, y, s, amt) => 1 - Math.floor(rnd(x, y, s) * 4) / 3 * amt;

const DRAW = {
  // paving: four slabs with a light top-left edge and a dark bottom-right edge
  floor(x, y) { const u = x % 8, v = y % 8; if (u === 7 || v === 7) return 0.8; if (u === 0 || v === 0) return 1; return 0.95 * speck(x, y, 1, 0.07); },
  // diagonal weave
  trim(x, y) { const d = (x + y) % 8; if (x === 0 || y === 0) return 1; if (x === 15 || y === 15) return 0.78; return d < 1 ? 0.82 : d < 2 ? 1 : 0.93 * speck(x, y, 2, 0.05); },
  // long bricks with staggered joints
  wall(x, y) { const row = Math.floor(y / 4), v = y % 4, u = (x + (row % 2) * 4) % 8; if (v === 3 || u === 7) return 0.72; if (v === 0) return 1; return 0.92 * speck(x, y, 3, 0.1); },
  // smooth stone with a chiselled frame
  cap(x, y) { const e = Math.min(x, y, 15 - x, 15 - y); if (e === 0) return x === 0 || y === 0 ? 1 : 0.8; if (e === 2) return 0.86; return 0.97 * speck(x, y, 4, 0.05); },
  // upright grooves
  pillar(x, y) { if (y === 0 || y === 15) return 0.78; const u = x % 5; return u === 0 ? 0.76 : u === 1 ? 1 : 0.93 * speck(x, y, 5, 0.06); },
  // studded plate
  accent(x, y) { const e = Math.min(x, y, 15 - x, 15 - y); if (e === 0) return 0.76; const s = (x === 3 || x === 4 || x === 11 || x === 12) && (y === 3 || y === 4 || y === 11 || y === 12); if (s) return x % 8 === 3 && y % 8 === 3 ? 1 : 0.84; return 0.94 * speck(x, y, 6, 0.06); },
  // rough clumps
  rock(x, y) { const a = rnd(Math.floor(x / 3), Math.floor(y / 2), 7), b = rnd(x, y, 8); return 0.76 + Math.floor(a * 4) / 3 * 0.2 + (b > 0.86 ? 0.06 : b < 0.1 ? -0.1 : 0); },
  lamp(x, y) { const e = Math.min(x, y, 15 - x, 15 - y); return e < 1 ? 0.7 : e < 2 ? 0.88 : (x + y) % 5 === 0 ? 0.94 : 1; },
  // player block: bevel with a cross-hatch
  team(x, y) { if (x < 2 || y < 2) return 1; if (x > 13 || y > 13) return 0.74; return (x - y + 32) % 6 === 0 || (x + y) % 6 === 0 ? 0.84 : 0.93; },
  pad(x, y) { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return Math.floor(d) % 3 === 0 ? 0.78 : 0.98; },
  tile(x, y) { if (x === 0 || y === 0) return 1; if (x === 15 || y === 15) return 0.74; const c = Math.abs(x - y) < 1 || Math.abs(x + y - 15) < 1; return c ? 0.86 : 0.95 * speck(x, y, 9, 0.05); },
  // streaky ice
  ice(x, y) { const k = (x * 2 + y * 3) % 17; if (k === 0) return 1; if (k === 1) return 0.84; if (x === 0 || y === 0) return 0.98; return 0.92 * speck(x, y, 10, 0.04); },
  // trampoline: rings with a light middle
  bounce(x, y) { const d = Math.floor(Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5))); return d === 7 ? 0.6 : d === 6 ? 0.8 : d % 2 ? 1 : 0.84; },
  // land
  grass(x, y) { const a = rnd(x, Math.floor(y / 2), 21), b = rnd(x, y, 22); return a > 0.82 ? 1 : a < 0.16 ? 0.78 : 0.87 + Math.floor(b * 3) / 2 * 0.07; },
  dirt(x, y) { const a = rnd(Math.floor(x / 2), Math.floor(y / 2), 23), b = rnd(x, y, 24); return 0.8 + Math.floor(a * 4) / 3 * 0.14 + (b > 0.93 ? 0.06 : b < 0.07 ? -0.16 : 0); },
  stone(x, y) { const a = rnd(Math.floor((x + Math.floor(y / 3) * 2) / 5), Math.floor(y / 3), 25), crack = (x * 3 + y * 5 + Math.floor(rnd(0, Math.floor(y / 3), 26) * 9)) % 23 === 0; return crack ? 0.66 : 0.82 + Math.floor(a * 4) / 3 * 0.15; },
  sand(x, y) { const wave = Math.sin(x * 0.4 + Math.sin(y * 0.5) * 1.5 + y * 0.9); return wave > 0.82 ? 0.88 : 0.95 * speck(x, y, 27, 0.07); },
  water(x, y) { const k = (x + Math.floor(Math.sin(y * 0.8) * 2) + 32) % 9; return k === 0 && y % 3 ? 1 : y % 5 === 0 && x % 7 < 4 ? 0.97 : 0.86; },
  bark(x, y) { const u = (x + Math.floor(rnd(0, Math.floor(y / 5), 28) * 3)) % 4; return u === 0 ? 0.7 : u === 2 ? 1 : 0.88 * speck(x, y, 29, 0.1); },
  leaf(x, y) { const a = rnd(Math.floor(x / 2), Math.floor(y / 2), 30), b = rnd(x, y, 31); return a < 0.22 ? 0.66 : b > 0.85 ? 1 : 0.82 + Math.floor(a * 3) / 2 * 0.1; },
  snow(x, y) { return rnd(x, y, 32) > 0.94 ? 0.9 : 0.98; },
  strata(x, y) { const row = Math.floor(y / 2), a = rnd(0, row, 33); return (y % 5 === 0 ? 0.76 : 0.84 + a * 0.14) * speck(x, y, 34, 0.06); },
  gravel(x, y) { const a = rnd(Math.floor((x + Math.floor(y / 2)) / 2), Math.floor(y / 2), 35), b = rnd(x, y, 39); return a > 0.8 ? 1 : a < 0.2 ? 0.74 : 0.84 + Math.floor(b * 3) / 2 * 0.1; },
  moss(x, y) { const a = rnd(Math.floor(x / 4), Math.floor(y / 3), 36), b = rnd(x, y, 37); return a > 0.55 ? (b > 0.5 ? 1 : 0.9) : 0.74 + Math.floor(b * 3) / 2 * 0.1; },
  // player bricks
  brick(x, y) { const row = Math.floor(y / 4), v = y % 4, u = (x + (row % 2) * 4) % 8; if (v === 3 || u === 7) return 0.6; return (v === 0 ? 1 : 0.9) * speck(x, y, 38, 0.06); },
  warn(x, y) { const c = Math.abs(((x * 3 + y * 2) % 11) - 5) < 1 || Math.abs(((x - y * 2 + 40) % 9) - 4) < 1; if (x === 0 || y === 0 || x === 15 || y === 15) return 0.62; return c ? 0.5 : 0.98; },
};

export function blockMaterials() {
  return PATTERNS.map(name => {
    const d = new Uint8Array(16 * 16 * 4);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = Math.round(Math.max(0, Math.min(1, DRAW[name](x, 15 - y))) * 255), i = (y * 16 + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    const t = new THREE.DataTexture(d, 16, 16, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return new THREE.MeshLambertMaterial({ vertexColors: true, map: t });
  });
}
