// Buildings you walk around in: rooms, wide doors, walls that sink when they are in the way, and finding a way round.
import T from './three.js';
import { app } from './app.js';
import { BUILDS } from './data.js';
import { box, cone, cyl, ball, grp, at, rot, glow, damp, clamp } from './build.js';
import { U, surf, dress, phone } from './gfx.js';
import { M, sign, lampMat } from './arch.js';

const C = c => new T.Color(c), V = new T.Vector3();
export const FL = { plank: c => surf('plank', c, { scale: 0.36, bump: 0.03, roughness: 0.6 }), tile: c => surf('marble', c, { scale: 0.3, bump: 0.002, roughness: 0.25 }), cobble: c => surf('cobble', c, { scale: 0.3, bump: 0.05, roughness: 0.6 }), rug: c => surf('fabric', c, { scale: 1.2, bump: 0.02, roughness: 0.95 }), stone: c => surf('stone', c, { scale: 0.3, bump: 0.05, roughness: 0.8 }) };
const LONG = 2.6; // anything longer than this stretches with its room

// o.rooms: { id: { r: [x1, z1, x2, z2], floor: [kind, colour], lamp: [x, y, z, colour, power] } }
// o.walls: [{ axis: 'x' or 'z', at, from, to, h, c, doors: [[position, roomA, roomB]] }]
// o.k: how much bigger the floor is than the plan below; o.f: how much bigger the furniture is. So rooms grow more than what is in them.
export function makeBuilding(o0) {
  const K = o0.k || 1, F = o0.f || 1, H = o0.h || F, DW = 1.95 * Math.sqrt(K), mul = r => r.map(v => v * K);
  const o = { ...o0, bounds: mul(o0.bounds), stand: o0.stand.clone().multiplyScalar(K), lamp: o0.lamp && [o0.lamp[0] * K, o0.lamp[1] * H, o0.lamp[2] * K], rooms: Object.fromEntries(Object.entries(o0.rooms).map(([k, r]) => [k, { ...r, r: mul(r.r), ...(r.areas ? { areas: r.areas.map(mul) } : {}), ...(r.lamp ? { lamp: [r.lamp[0] * K, r.lamp[1] * H, r.lamp[2] * K, r.lamp[3], r.lamp[4] * (1 + (K - 1) * 1.5)] } : {}) }])), walls: o0.walls.map(w => ({ ...w, at: w.at * K, from: w.from * K, to: w.to * K, h: (w.h || 2.7) > 1 ? (w.h || 2.7) * H : w.h, doors: (w.doors || []).map(([p, a, c]) => [p * K, a, c]) })) };
  const scene = new T.Scene(); scene.background = C('#1a1512'); scene.environment = app.roomEnv; scene.environmentIntensity = 0.58;
  const hemi = new T.HemisphereLight('#f4e8d8', '#4a4038', 0.62), sun = new T.DirectionalLight('#ffd6a4', 2.5); sun.castShadow = true; const ms = phone ? 1024 : 2048; sun.shadow.mapSize.set(ms, ms); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 44 }); scene.add(hemi, sun, sun.target);
  // one lamp stays put, one lights whichever room you are in (many lamps at once would be slow)
  const rl = new T.PointLight('#ffc78e', 12, 13 * K, 1.6), hl = new T.PointLight('#ffc78e', 14 * K, 14 * K, 1.6), lampCol = C('#ffc78e'); rl.position.set(0, 3.2, 0); hl.position.set(...(o.lamp || [0, 3.2, 0])); scene.add(hl, rl);
  const [BX1, BZ1, BX2, BZ2] = o.bounds, rooms = o.rooms, names = BUILDS[o.key], solid = [], walls = [], cuts = [], points = [], picks = [], doors = [], shows = {};
  // put something from the plan in its place in the bigger room
  const placed = new WeakSet(), B0 = new T.Box3(), C0 = new T.Vector3(), S0 = new T.Vector3();
  const fitIn = g => {
    if (K === 1 || !g || !g.isObject3D || placed.has(g)) return g; if (g.isLight) { placed.add(g); g.position.set(g.position.x * K, g.position.y * H, g.position.z * K); g.distance *= K; return g; }
    B0.setFromObject(g); if (B0.isEmpty()) return g; placed.add(g); B0.getCenter(C0); B0.getSize(S0); const tilted = Math.abs(g.rotation.x) + Math.abs(g.rotation.y) + Math.abs(g.rotation.z) > 0.001, flat = S0.y < 0.07, fx = !tilted && (flat || S0.x > LONG) ? K : F, fz = !tilted && (flat || S0.z > LONG) ? K : F;
    g.position.set(C0.x * (K - fx) + fx * g.position.x, F * g.position.y, C0.z * (K - fz) + fz * g.position.z); g.scale.set(g.scale.x * fx, g.scale.y * F, g.scale.z * fz); return g;
  };
  const add = (...l) => scene.add(...l.map(fitIn)), block = (x, z, r) => solid.push([x * K, z * K, r * F]), boxed = ([x1, z1, x2, z2]) => { const cx = (x1 + x2) / 2 * K, cz = (z1 + z2) / 2 * K, hx = (x2 - x1) / 2 * (x2 - x1 > LONG ? K : F), hz = (z2 - z1) / 2 * (z2 - z1 > LONG ? K : F); return [cx - hx, cz - hz, cx + hx, cz + hz]; }, blockBox = (x1, z1, x2, z2) => walls.push(boxed([x1, z1, x2, z2]));
  const wm = c => dress(new T.MeshStandardMaterial({ color: c, roughness: 0.94 }), 'plaster', 0.26, 0.035, 0), trim = o.trimMat || M.wood(o.trim || '#4a3424');
  const roomAt = (x, z) => { for (const k in rooms) { const r = rooms[k].r; if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) return k; } return o.hall; };

  for (const k in rooms) for (const r of rooms[k].areas || [rooms[k].r]) { const { floor } = rooms[k]; const b = new T.Mesh(new T.BoxGeometry(r[2] - r[0], 0.3, r[3] - r[1]), FL[floor[0]](floor[1])); b.position.set((r[0] + r[2]) / 2, -0.15, (r[1] + r[3]) / 2); b.receiveShadow = true; scene.add(b); }

  // a stretch of wall; long ones are cut up so only the part in the way sinks
  function stretch(w, a, b) {
    const n = Math.max(1, Math.round((b - a) / 5.5)), L = (b - a) / n, m = wm(w.c), h = w.h || 2.7, X = w.axis === 'x';
    for (let i = 0; i < n; i++) {
      const p = a + (i + 0.5) * L, g = new T.Group(), slab = new T.Mesh(X ? new T.BoxGeometry(L, h, 0.26) : new T.BoxGeometry(0.26, h, L), m); slab.position.y = h / 2; slab.receiveShadow = true;
      g.add(slab, X ? box(L, 0.12, 0.36, trim, 0, h + 0.02, 0, 0.02) : box(0.36, 0.12, L, trim, 0, h + 0.02, 0, 0.02)); g.position.set(X ? p : w.at, 0, X ? w.at : p); scene.add(g);
      const top = new T.Group(); scene.add(top); const rc = X ? [p - L / 2, w.at - 0.13, p + L / 2, w.at + 0.13] : [w.at - 0.13, p - L / 2, w.at + 0.13, p + L / 2]; cuts.push({ g, top, rc, h, k: 1 });
      if (h > 1) walls.push(rc);
    }
    if (h <= 1) walls.push(X ? [a, w.at - 0.13, b, w.at + 0.13] : [w.at - 0.13, a, w.at + 0.13, b]);
  }
  for (const w of o.walls) {
    const X = w.axis === 'x', hw = w.dw || DW; let a = w.from;
    for (const [p, ra, rb] of w.doors || []) {
      stretch(w, a, p - hw); a = p + hw;
      const g = new T.Group(), top = new T.Group(), post = (s, y) => (X ? box(0.26, 3.1 * H, 0.5, trim, p + s * (hw + 0.12), y * H, w.at, 0.03) : box(0.5, 3.1 * H, 0.26, trim, w.at, y * H, p + s * (hw + 0.12), 0.03));
      top.add(post(-1, 1.55), post(1, 1.55), X ? box(hw * 2 + 0.7, 0.32, 0.54, trim, p, 3.15 * H, w.at, 0.03) : box(0.54, 0.32, hw * 2 + 0.7, trim, w.at, 3.15 * H, p, 0.03));
      const col = names[rb].color, strip = X ? box(hw * 2, 0.02, 0.5, glow(col, 0.6), p, 0.012, w.at, 0) : box(0.5, 0.02, hw * 2, glow(col, 0.6), w.at, 0.012, p, 0); strip.castShadow = false; scene.add(strip);
      // a sign on each side, and arrows on the floor pointing in
      const sg = (id, s) => { const q = sign(names[id].name.toUpperCase(), 3.0, { h: 0.55, bg: '#1d1714' }); q.position.set(X ? p : w.at + s * 0.3, 3.15 * H + 0.47, X ? w.at + s * 0.3 : p); q.rotation.y = X ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2; q.userData.enter = id; picks.push(q); top.add(q); return q; };
      const va = V.set(X ? p : w.at + 1, 0, X ? w.at + 1 : p), sa = roomAt(va.x, va.z) === ra ? 1 : -1; sg(rb, sa); sg(ra, -sa);
      for (const s of [sa, -sa]) for (let i = 0; i < 2; i++) { const t = cone(0.2, 0.36, glow(s === sa ? col : names[ra].color, 0.7), 0, 0, 0, 3); t.castShadow = false; t.scale.set(1.3, 1, 0.06); const q = new T.Group(); q.add(t); t.rotation.x = -Math.PI / 2; q.rotation.y = X ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2; const d = s * (0.95 + i * 0.5); q.position.set(X ? p : w.at + d, 0.03, X ? w.at + d : p); scene.add(q); }
      scene.add(top); cuts.push({ g, top, door: 1, rc: X ? [p - hw, w.at - 0.3, p + hw, w.at + 0.3] : [w.at - 0.3, p - hw, w.at + 0.3, p + hw], h: 3.15 * H + 0.75, k: 1 });
      const side = (id, d) => new T.Vector3(X ? p : w.at + d, 0, X ? w.at + d : p), D = { x: X ? p : w.at, z: X ? w.at : p, X, hw, a: ra, b: rb, inA: side(ra, sa * 2.1), inB: side(rb, -sa * 2.1) }; doors.push(D);
      points.push({ id: 'door:' + (doors.length - 1), door: D, x: D.x, z: D.z, r: 3.1, label: () => `Go into the ${names[other(D)].name}`, go: () => { const t = other(D) === rb ? D.inB : D.inA; app.walkTo(t); } });
    }
    stretch(w, a, w.to);
  }
  const other = D => (roomAt(app.pet.root.position.x, app.pet.root.position.z) === D.b ? D.a : D.b);

  const point = (id, x, z, label, go, r = 1.7, more) => points.push({ id, x: x * K, z: z * K, r: r * (1 + (K - 1) * 0.5), label, go, ...more });
  const pick = (g, id) => { g.userData.pt = id; picks.push(g); add(g); return g; };
  // hang something on the wall nearest to it, so it goes away with the wall
  const hung = [], hang = g => { fitIn(g); const b = new T.Box3().setFromObject(g), over = cuts.filter(c => !c.door && b.min.x < c.rc[2] + 0.5 && b.max.x > c.rc[0] - 0.5 && b.min.z < c.rc[3] + 0.5 && b.max.z > c.rc[1] - 0.5 && c.h > 1 && (c.rc[2] - c.rc[0] > c.rc[3] - c.rc[1] ? b.max.x - b.min.x >= b.max.z - b.min.z - 0.3 : b.max.z - b.min.z >= b.max.x - b.min.x - 0.3)); scene.add(g); if (over.length) hung.push({ g, over }); return g; };
  // things on display are drawn only while you are in (or next to) their room
  const show = (room, ...g) => { if (!shows[room]) { shows[room] = new T.Group(); scene.add(shows[room]); } shows[room].add(...g.map(fitIn)); };

  // ---- finding a way round the furniture -------------------------------------------------
  const CS = 0.4, NX = Math.ceil((BX2 - BX1) / CS), NZ = Math.ceil((BZ2 - BZ1) / CS); let grid = null, sum = -1;
  function bake() { sum = solid.length * 1000 + walls.length; grid = new Uint8Array(NX * NZ); const R = 0.36; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = BX1 + (i + 0.5) * CS, z = BZ1 + (j + 0.5) * CS; let bad = x < BX1 + 0.4 || x > BX2 - 0.4 || z < BZ1 + 0.4 || z > BZ2 - 0.1; if (!bad) for (const [x1, z1, x2, z2] of walls) if (Math.hypot(x - clamp(x, x1, x2), z - clamp(z, z1, z2)) < R) { bad = true; break; } if (!bad) for (const [a, b, r] of solid) if (Math.hypot(x - a, z - b) < r + R * 0.8) { bad = true; break; } grid[j * NX + i] = bad ? 1 : 0; } }
  const cell = v => [clamp(Math.floor((v.x - BX1) / CS), 0, NX - 1), clamp(Math.floor((v.z - BZ1) / CS), 0, NZ - 1)];
  function nearFree([ci, cj]) { for (let r = 0; r < 14; r++) { let best = null, bd = 1e9; for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || i < 0 || j < 0 || i >= NX || j >= NZ || grid[j * NX + i]) continue; const d = (i - ci) ** 2 + (j - cj) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) return best; } return [ci, cj]; }
  const clear = (a, b) => { const n = Math.ceil(a.distanceTo(b) / 0.15); for (let i = 1; i < n; i++) { const t = i / n, c = cell({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }); if (grid[c[1] * NX + c[0]]) return false; } return true; };
  function route(from, to) {
    if (!grid || sum !== solid.length * 1000 + walls.length) bake();
    const c0 = cell(to), goalFree = !grid[c0[1] * NX + c0[0]], s = nearFree(cell(from)), g = nearFree(c0), G = new Float32Array(NX * NZ).fill(1e9), P = new Int32Array(NX * NZ).fill(-1), heap = [], start = s[1] * NX + s[0], goal = g[1] * NX + g[0];
    const H = k => Math.hypot(k % NX - g[0], Math.floor(k / NX) - g[1]), push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t[1]; };
    G[start] = 0; push(start, H(start)); let found = false, near = start, nd = H(start);
    while (heap.length) { const k = pop(); if (k === goal) { found = true; break; } const h = H(k); if (h < nd) { nd = h; near = k; } const i = k % NX, j = (k - i) / NX; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; const q = b * NX + a; if (grid[q] || (di && dj && (grid[j * NX + a] || grid[b * NX + i]))) continue; const c = G[k] + (di && dj ? 1.414 : 1); if (c < G[q]) { G[q] = c; P[q] = k; push(q, c + H(q)); } } }
    const pts = []; for (let k = found ? goal : near; k >= 0; k = P[k]) pts.unshift(new T.Vector3(BX1 + (k % NX + 0.5) * CS, 0, BZ1 + (Math.floor(k / NX) + 0.5) * CS)); if (found && goalFree) pts[pts.length - 1] = to.clone().setY(0);
    const out = []; let a = new T.Vector3(from.x, 0, from.z), i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(a, pts[j])) j--; out.push(pts[j]); a = pts[j]; i = j + 1; } return out;
  }

  // ---- walls between you and the camera sink -----------------------------------------------
  const crosses = (x1, z1, x2, z2, rc, pad) => { let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[x1, x2 - x1, rc[0] - pad, rc[2] + pad], [z1, z2 - z1, rc[1] - pad, rc[3] + pad]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return -1; } else { let a = (lo - p) / d, b = (hi - p) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return -1; } } return t0; };
  function sink(dt) {
    const p = (app.act && app.act.focus) || api.focus || app.pet.root.position, c = app.camera.position, dx = c.x - p.x, dz = c.z - p.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    for (const q of cuts) {
      let hide = false; for (const s of [0, -1.5, 1.5, -3, 3]) { const t = crosses(p.x + nx * s * 0.7, p.z + nz * s * 0.7, c.x + nx * s * 0.25, c.z + nz * s * 0.25, q.rc, 0.12); if (t >= 0 && t < 1 && c.y * t < q.h + 0.35 && (t > 0.015 || Math.abs(s) < 2)) { hide = true; break; } }
      // walls you are pressed up against from behind
      q.k = damp(q.k, hide ? 0.08 : 1, 8, dt); q.g.scale.y = q.k; q.top.visible = q.k > 0.6 && !(q.door && api.plain); // plain: no signs over the doors (during a battle)
    }
    for (const h of hung) h.g.visible = h.over.every(c => c.k > 0.6);
  }

  let t = 0, room = null; const bg = C('#1a1512'), night = C('#0b0a14'), cast = []; cast.push = (...l) => { for (const p of l) p.root.position.set(p.root.position.x * K, p.root.position.y * F, p.root.position.z * K); return Array.prototype.push.apply(cast, l); };
  const lampOf = k => rooms[k].lamp || [(rooms[k].r[0] + rooms[k].r[2]) / 2, 3.2, (rooms[k].r[1] + rooms[k].r[3]) / 2, '#ffc78e', 13];
  const api = {
    key: o.key, scene, walk: true, building: true, stand: o.stand, points, rooms, doors, cast, sun, hemi, r: { scene },
    get room() { return room || o.hall; },
    at(id) { const d = doors.find(q => q.b === id) || doors.find(q => q.a === id); if (!d || id === o.hall) return o.stand.clone(); return (d.b === id ? d.inB : d.inA).clone(); },
    update(dt) {
      t += dt; const p = app.pet.root.position, dk = app.dim || 0; sun.target.position.set(p.x, 0, p.z - 1); sun.position.set(p.x - 6, 9, p.z + 5.5); hemi.intensity = 0.62 * (1 - dk * 0.6); sun.intensity = 2.5 * (1 - dk * 0.85); scene.environmentIntensity = 0.58 * (1 - dk * 0.7); scene.background.copy(bg).lerp(night, dk); U.wet.value = 0; U.sun.value.set(-0.6, 0.75, 0.4).normalize(); U.sunCol.value.set('#ffc07a').multiplyScalar(0.7);
      const now = roomAt(p.x, p.z); if (now !== room) { const first = room === null; room = now; if (!first && app.roomChanged) app.roomChanged(now); for (const k in shows) { const a = rooms[k].r; shows[k].visible = k === now || (p.x > a[0] - 3.5 && p.x < a[2] + 3.5 && p.z > a[1] - 3.5 && p.z < a[3] + 3.5); } }
      for (const k in shows) if (k !== room) { const a = rooms[k].r; shows[k].visible = p.x > a[0] - 4 && p.x < a[2] + 4 && p.z > a[1] - 4 && p.z < a[3] + 4; } else shows[k].visible = true;
      sink(dt); const L = lampOf(room); V.set(L[4] ? L[0] : clamp(p.x, BX1 + 4, BX2 - 4), L[1], L[2]); if (rooms[room].follow) V.x = clamp(p.x, BX1 + 6, BX2 - 6);
      if (rl.position.distanceTo(V) > 6) { rl.intensity = damp(rl.intensity, 0, 12, dt); if (rl.intensity < 1) rl.position.copy(V); } else { rl.position.lerp(V, Math.min(1, dt * 4)); rl.intensity = damp(rl.intensity, L[4] * (1 - dk * 0.6), 5, dt); rl.color.lerp(lampCol.set(L[3]), Math.min(1, dt * 5)); }
      for (const q of cast) { const qx = q.root.position.x - p.x, qz = q.root.position.z - p.z, d = Math.hypot(qx, qz), on = d < 13 && !(app.act && !app.act.game && d < 2.2 && app.act.key !== 'trick') && !q.away; q.root.visible = on; if (on) { q.update(dt); if (Math.random() < dt * 0.05) q.joy = 1; } }
      api.tick && api.tick(dt, t);
    },
    collide(v, r = 0.34) {
      for (const [x1, z1, x2, z2] of walls) { const cx = clamp(v.x, x1, x2), cz = clamp(v.z, z1, z2), dx = v.x - cx, dz = v.z - cz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-4) { v.x = cx + dx / d * r; v.z = cz + dz / d * r; } else { const l = v.x - x1, rr = x2 - v.x, tt = v.z - z1, b = z2 - v.z, m = Math.min(l, rr, tt, b); if (m === l) v.x = x1 - r; else if (m === rr) v.x = x2 + r; else if (m === tt) v.z = z1 - r; else v.z = z2 + r; } } }
      for (const [x, z, cr] of solid) { const dx = v.x - x, dz = v.z - z, d = Math.hypot(dx, dz), m = cr + r * 0.8; if (d < m && d > 1e-4) { v.x = x + dx / d * m; v.z = z + dz / d * m; } }
      v.x = clamp(v.x, BX1 + 0.4, BX2 - 0.4); v.z = clamp(v.z, BZ1 + 0.45, BZ2 - 0.1);
    },
    // walking into the wall beside a door slides you through the door
    assist(v, dx, dz, dt) { for (const d of doors) { const ac = d.X ? v.z - d.z : v.x - d.x, al = d.X ? v.x - d.x : v.z - d.z, mv = d.X ? dz : dx; if (Math.abs(ac) < 1.0 && Math.abs(mv) > 0.35 && mv * ac < 0 && Math.abs(al) > d.hw - 0.45 && Math.abs(al) < d.hw + 1.5) { const s = -Math.sign(al) * 3.6 * dt; if (d.X) v.x += s; else v.z += s; } } },
    route,
    nearPoint(q) { let best = null, bd = 9; for (const p of points) { const d = Math.hypot(p.x - q.x, p.z - q.z) + (p.door ? 0.5 : 0); if (d < p.r + (p.door ? 0.5 : 0) && d < bd && !(p.off && p.off())) { bd = d; best = p; } } return best; },
    tapPoint() {
      for (const h of app.raycaster.intersectObjects(picks, true)) {
        let n = h.object, vis = true; for (let q = n; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue;
        while (n && !n.userData.pt && !n.userData.enter) n = n.parent; if (!n) continue;
        if (n.userData.enter) { const id = n.userData.enter, d = doors.find(q => (q.a === id || q.b === id)); return { door: d, ...xz(id === o.hall ? (d.a === id ? d.inA : d.inB) : api.at(id)) }; }
        return points.find(p => p.id === n.userData.pt) || null;
      }
      return null;
    },
    cam(pos, look, asp) { const q = app.pet.root.position, n = asp < 0.8 ? 1.42 : 1, s = 0.76 + app.pet.size * 0.26; pos.set(q.x, 3.9 * n * s, q.z + 6.7 * n * s); look.set(q.x, 0.75, q.z - 1.6); },
  };
  const xz = v => ({ x: v.x, z: v.z });
  return { api, scene, add, show, hang, block, blockBox, point, pick, points, picks, walls: { push: (...l) => walls.push(...l.map(boxed)) }, solid, wm, trim, roomAt, names, rooms, cast, sun, hemi, rl, rawWalls: walls, k: K, f: F, keep: g => { placed.add(g); return g; }, v: (x, y, z) => new T.Vector3(x * K, y * F, z * K) };
}
