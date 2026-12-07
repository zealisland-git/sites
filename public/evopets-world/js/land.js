// The shape of the world: the town island, the neighborhood island, and the bridge between them.
import { clamp } from './build.js';

export const MAIN = { x: 0, z: 0, edge: 120, r: 128 }, HOOD = { x: 230, z: 0, edge: 57, r: 64 }, ROAD = 36;
export const BRIDGE = { x1: 116, x2: 176, a: 118.5, b: 174, z: 0, w: 2.7 };
// the pier at the VIP Harbor, at the north end of town
export const PIER = { x: 0, w: 2.9, z1: -146, z2: -114 };
// which shape of the world a position belongs to (the town grew on 2026-12-02, and again on 2026-12-06; older games send another word, or none)
export const GEO = 'g3';
// the part of the world the ground mask covers: middle x and z, width and depth
export const MASK = { x: 82, z: 0, w: 432, d: 262 };
const inside = (v, o, e) => Math.hypot(v.x - o.x, v.z - o.z) <= e;
export const onBridge = v => v.x > BRIDGE.x1 && v.x < BRIDGE.x2 && Math.abs(v.z - BRIDGE.z) <= BRIDGE.w;
export const onPier = v => v.z > PIER.z1 && v.z < PIER.z2 && Math.abs(v.x - PIER.x) <= PIER.w;
export const isLand = v => inside(v, MAIN, MAIN.edge) || inside(v, HOOD, HOOD.edge) || onBridge(v) || onPier(v);
export const islandOf = v => (v.x > (BRIDGE.a + BRIDGE.b) / 2 ? 'hood' : 'main');
// the bridge is gently arched
export const heightAt = (x, z) => (x > BRIDGE.a && x < BRIDGE.b && Math.abs(z - BRIDGE.z) < BRIDGE.w + 0.8 ? Math.sin((x - BRIDGE.a) / (BRIDGE.b - BRIDGE.a) * Math.PI) * 1.9 : 0);
// bring a point back to the nearest bit of land (extra lets a flying pet go a little further out)
export function keepOnLand(v, extra = 0) {
  if (inside(v, MAIN, MAIN.edge + extra) || inside(v, HOOD, HOOD.edge + extra) || (extra ? v.x > BRIDGE.x1 - 22 && v.x < BRIDGE.x2 + 22 && Math.abs(v.z - BRIDGE.z) < 34 : onBridge(v)) || onPier(v)) return v;
  let best = null, bd = 1e9; const put = (x, z) => { const d = Math.hypot(v.x - x, v.z - z); if (d < bd) { bd = d; best = [x, z]; } };
  for (const o of [MAIN, HOOD]) { const dx = v.x - o.x, dz = v.z - o.z, d = Math.hypot(dx, dz) || 1; put(o.x + dx / d * (o.edge + extra), o.z + dz / d * (o.edge + extra)); }
  if (extra) put(clamp(v.x, BRIDGE.x1 - 22, BRIDGE.x2 + 22), clamp(v.z, BRIDGE.z - 34, BRIDGE.z + 34)); else put(clamp(v.x, BRIDGE.x1, BRIDGE.x2), clamp(v.z, BRIDGE.z - BRIDGE.w, BRIDGE.z + BRIDGE.w)); put(clamp(v.x, PIER.x - PIER.w, PIER.x + PIER.w), clamp(v.z, PIER.z1, PIER.z2));
  v.x = best[0]; v.z = best[1]; return v;
}
// where the 25 houses stand: an outer ring facing in (with a gap for the road from the bridge) and an inner ring facing out
export const LOTS = [];
for (let i = 1; i < 18; i++) { const a = Math.PI + i * Math.PI / 9, c = Math.cos(a), s = Math.sin(a); LOTS.push({ x: HOOD.x + c * 47, z: HOOD.z + s * 47, yaw: Math.atan2(-c, -s) }); }
for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); LOTS.push({ x: HOOD.x + c * 22.5, z: HOOD.z + s * 22.5, yaw: Math.atan2(c, s) }); }
for (const l of LOTS) { l.door = { x: l.x + Math.sin(l.yaw) * 6.3, z: l.z + Math.cos(l.yaw) * 6.3 }; }
export const FOLK_LOTS = [2, 5, 8, 11, 14, 18, 20, 22, 24], PLAYER_LOTS = LOTS.map((_, i) => i).filter(i => !FOLK_LOTS.includes(i)), STREET = PLAYER_LOTS.length;
// a position from a game that still has a smaller town (g = the word it sent): the neighborhood and the bridge moved
export const oldPos = (x, z, g) => { if (g !== 'g2') x = x > 116 ? x + 44 : x > 62 ? 106.5 + (x - 64.5) / 51.5 * 53.5 : x; return x >= 160 ? [x + 14, z - 12] : x > 106.5 ? [BRIDGE.a + (x - 106.5) / 53.5 * (BRIDGE.b - BRIDGE.a), z - 12] : [x, z]; };
