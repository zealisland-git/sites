// Builds an animal body: bones, flesh volumes, one smooth skin, and where the face and fur go.
import T from './three.js';

const L = (a, b, k) => a + (b - a) * k, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// adult measurements, in metres-ish
const SP = {
  dog:    { leg: 0.56, len: 0.96, chest: 0.235, belly: 0.185, hip: 0.185, rump: 0.0,  neck: 0.25, neckA: 0.95, head: 0.2,  hw: 0.95, cheek: 1.0, sn: [0.235, 0.112, 0.078, 0.03], legR: 0.072, pawR: 0.075, eye: [0.4, 0.2, 0.9], eyeR: 0.039, ear: { t: 'fold', L: 0.2, W: 0.115, at: [0.6, 0.62, -0.12], tilt: 0.62 }, tail: { L: 0.62, r: 0.075, tip: 0.03, up: 1.15, curl: 0.55, fur: 1.9 }, fur: 0.052, iris: 'round' },
  cat:    { leg: 0.46, len: 0.84, chest: 0.165, belly: 0.165, hip: 0.165, rump: 0.02, neck: 0.15, neckA: 0.75, head: 0.175, hw: 1.06, cheek: 1.12, sn: [0.062, 0.085, 0.07, 0.01], legR: 0.055, pawR: 0.062, eye: [0.46, 0.1, 0.88], eyeR: 0.043, ear: { t: 'point', L: 0.17, W: 0.13, at: [0.56, 0.68, 0.0], tilt: 0.42 }, tail: { L: 0.8, r: 0.048, tip: 0.036, up: 0.9, curl: 0.75, fur: 0.9 }, fur: 0.034, iris: 'slit' },
  bunny:  { leg: 0.27, len: 0.6,  chest: 0.165, belly: 0.215, hip: 0.235, rump: 0.07, neck: 0.1,  neckA: 1.0, head: 0.165, hw: 0.9, cheek: 1.02, sn: [0.1, 0.098, 0.075, 0.03], legR: 0.052, pawR: 0.058, eye: [0.78, 0.16, 0.5], eyeR: 0.042, ear: { t: 'long', L: 0.46, W: 0.1, at: [0.34, 0.82, -0.2], tilt: 0.14 }, tail: { L: 0.1, r: 0.085, tip: 0.07, up: 0.7, curl: 0, fur: 1.6 }, fur: 0.04, iris: 'round' },
  fox:    { leg: 0.5,  len: 0.86, chest: 0.175, belly: 0.145, hip: 0.15, rump: 0.0,  neck: 0.19, neckA: 0.8, head: 0.168, hw: 1.0, cheek: 1.12, sn: [0.235, 0.085, 0.038, 0.025], legR: 0.052, pawR: 0.058, eye: [0.44, 0.17, 0.88], eyeR: 0.034, ear: { t: 'point', L: 0.25, W: 0.155, at: [0.54, 0.66, -0.08], tilt: 0.36 }, tail: { L: 0.74, r: 0.11, tip: 0.05, up: 0.1, curl: 0.12, fur: 2.0 }, fur: 0.05, iris: 'slit' },
  panda:  { leg: 0.4,  len: 0.78, chest: 0.285, belly: 0.3, hip: 0.28, rump: -0.02, neck: 0.17, neckA: 0.75, head: 0.265, hw: 1.06, cheek: 1.12, sn: [0.105, 0.15, 0.11, 0.02], legR: 0.118, pawR: 0.115, eye: [0.42, 0.16, 0.9], eyeR: 0.031, ear: { t: 'round', L: 0.13, W: 0.15, at: [0.72, 0.74, -0.14], tilt: 0.75 }, tail: { L: 0.08, r: 0.07, tip: 0.05, up: 0.2, curl: 0, fur: 0.8 }, fur: 0.055, iris: 'round' },
  dragon: { leg: 0.48, len: 0.92, chest: 0.19, belly: 0.17, hip: 0.165, rump: 0.0, neck: 0.36, neckA: 1.05, head: 0.15, hw: 0.95, cheek: 0.95, sn: [0.225, 0.1, 0.072, 0.035], legR: 0.068, pawR: 0.075, eye: [0.62, 0.3, 0.72], eyeR: 0.037, ear: null, tail: { L: 1.05, r: 0.11, tip: 0.016, up: 0.12, curl: 0.2, fur: 0 }, fur: 0, iris: 'slit' },
};

export function plan(sp, stage) {
  const S = SP[sp], g = [0, 0.32, 0.62, 0.86, 1][stage - 1];
  const leg = S.leg * L(0.74, 1, g), BL = S.len * L(0.8, 1, g), cr = S.chest * L(0.98, 1, g), hr = S.hip * L(1, 1, g), H = S.head * L(1.2, 1, g), nl = S.neck * L(0.72, 1, g), legR = S.legR * L(1.1, 1, g), pr = S.pawR * L(1.12, 1, g);
  const cz = BL * 0.33, hz = -BL * 0.36, cy = leg + cr * 0.32, hy = cy + S.rump, sx = cr * 0.72, hx = hr * 0.74;
  const [sl0, s1, s2, drop] = S.sn, sl = sl0 * L(0.62, 1, g);
  const nb = [0, cy + cr * 0.42, cz + cr * 0.46], hd = [0, nb[1] + nl * Math.sin(S.neckA), nb[2] + nl * Math.cos(S.neckA) + H * 0.1];
  const B = [], P = [], bone = (n, p, par) => B.push({ n, p, par }), cap = (a, b, ra, rb, bo, tag, k = 0.07) => P.push({ a, b, ra, rb, bo, tag, k }), ell = (c, r, bo, tag, k = 0.08) => P.push({ c, r, bo, tag, k });
  bone('body', [0, cy, cz]); bone('spine', [0, (cy + hy) / 2, (cz + hz) / 2], 'body'); bone('hips', [0, hy, hz], 'spine'); bone('neck', nb, 'body'); bone('head', hd, 'neck');
  // trunk
  ell([0, cy, cz], [cr * 0.9, cr * 1.1, cr * 1.16], 'body', 'torso', 0.01);
  ell([0, (cy + hy) / 2 - S.belly * 0.02, (cz + hz) / 2], [S.belly * 0.98, S.belly * 1.03, BL * 0.33], 'spine', 'torso', 0.12);
  ell([0, hy, hz], [hr * 0.92, hr * 1.02, hr * 1.14], 'hips', 'torso', 0.12);
  cap([0, cy + cr * 0.18, cz + cr * 0.15], [0, hd[1] - H * 0.22, hd[2] - H * 0.28], cr * 0.74, H * 0.66, 'neck', 'neck', 0.1);
  // head
  ell(hd, [H * S.hw, H * 0.9, H * 1.0], 'head', 'head', 0.07);
  for (const s of [-1, 1]) { ell([s * H * 0.48, hd[1] - H * 0.3, hd[2] + H * 0.28], [H * 0.46 * S.cheek, H * 0.44, H * 0.5], 'head', 'head', 0.06); ell([s * H * 0.36, hd[1] + H * 0.3, hd[2] + H * 0.5], [H * 0.3, H * 0.24, H * 0.3], 'head', 'head', 0.06); }
  const sy = hd[1] - H * 0.26, sz = hd[2] + H * 0.5, tip = [0, sy - drop, sz + H * 0.36 + sl];
  cap([0, sy + H * 0.04, sz], tip, s1 * L(1.08, 1, g), s2 * L(1.08, 1, g), 'head', 'snout', 0.05);
  if (sp === 'cat' || sp === 'bunny') for (const s of [-1, 1]) ell([s * s2 * 0.55, tip[1] - s2 * 0.28, tip[2] - s2 * 0.2], [s2 * 0.72, s2 * 0.6, s2 * 0.72], 'head', 'snout', 0.02);
  cap([0, sy - s1 * 0.5, sz], [0, tip[1] - s2 * 0.62, tip[2] - s2 * 0.75], s1 * 0.62, s2 * 0.6, 'head', 'snout', 0.04);
  // legs
  for (const [s, q] of [[-1, 'L'], [1, 'R']]) {
    const sh = [s * sx, cy - cr * 0.12, cz + 0.01], el = [s * sx * 1.02, leg * 0.56, cz - leg * 0.09], wr = [s * sx * 0.98, leg * 0.19, cz + leg * 0.0], to = [s * sx * 0.98, pr * 0.72, cz + pr * 0.95];
    bone('fu' + q, sh, 'body'); bone('fl' + q, el, 'fu' + q); bone('fp' + q, wr, 'fl' + q);
    cap(sh, el, legR * 1.75, legR * 1.12, 'fu' + q, 'legU', 0.08); cap(el, wr, legR * 1.1, legR * 0.86, 'fl' + q, 'leg', 0.05); cap(wr, [to[0], pr * 0.78, cz + pr * 0.2], legR * 0.86, pr * 0.82, 'fp' + q, 'paw', 0.04); ell([to[0], pr * 0.66, to[2] - pr * 0.1], [pr * 0.98, pr * 0.66, pr * 1.22], 'fp' + q, 'paw', 0.03);
    const b = sp === 'bunny', hi = [s * hx, hy - hr * 0.1, hz + 0.02], kn = b ? [s * hx * 1.16, leg * 0.66, hz + leg * 0.62] : [s * hx * 1.12, leg * 0.6, hz + leg * 0.24], ho = b ? [s * hx * 1.16, leg * 0.3, hz - leg * 0.28] : [s * hx * 1.05, leg * 0.3, hz - leg * 0.17], pb = b ? [s * hx * 1.1, pr * 0.75, hz + leg * 0.12] : [s * hx * 1.02, pr * 0.8, hz - leg * 0.06], fl = b ? 2.6 : 1.22;
    bone('hu' + q, hi, 'hips'); bone('hl' + q, kn, 'hu' + q); bone('hk' + q, ho, 'hl' + q);
    cap(hi, kn, hr * (b ? 0.86 : 0.82), legR * (b ? 1.9 : 1.42), 'hu' + q, 'legU', 0.08); cap(kn, ho, legR * 1.32, legR * 0.8, 'hl' + q, 'leg', 0.05); cap(ho, pb, legR * 0.8, pr * 0.72, 'hk' + q, 'paw', 0.04); ell([pb[0], pr * 0.64, pb[2] + pr * (b ? 1.1 : 0.75)], [pr * 0.94, pr * 0.64, pr * fl], 'hk' + q, 'paw', 0.03);
  }
  // tail
  const t = S.tail, n = t.L < 0.15 ? 1 : 4, tl = t.L * L(0.7, 1, g); let p = [0, hy + hr * 0.55, hz - hr * 0.86], a = t.up, par = 'hips';
  for (let i = 0; i < n; i++) { const q = [0, p[1] + Math.sin(a) * tl / n, p[2] - Math.cos(a) * tl / n], r = k => L(t.r, t.tip, k) * (i === 0 && k === 0 && n > 1 ? 0.8 : 1); bone('t' + (i + 1), p, par); cap(p, q, sp === 'fox' ? [0.05, 0.095, 0.12, 0.11][i] : r(i / n), sp === 'fox' ? [0.095, 0.12, 0.11, 0.035][i] : r((i + 1) / n), 't' + (i + 1), 'tail', 0.05); p = q; a += t.curl; par = 't' + (i + 1); }
  if (S.ear) for (const [s, q] of [[-1, 'L'], [1, 'R']]) bone('e' + q, [s * S.ear.at[0] * H * S.hw, hd[1] + S.ear.at[1] * H * 0.9, hd[2] + S.ear.at[2] * H], 'head');
  return { sp, stage, g, S, B, P, H, hd, leg, BL, cr, hr, cz, hz, cy, hy, nb, tip, s1, s2, sl, pr, legR, sx, hx, iris: S.iris, fur: S.fur * L(0.85, 1, g) };
}

// ---- distance to the body ------------------------------------------------------------
function prim(p, x, y, z) {
  if (p.c) { const a = (x - p.c[0]) / p.r[0], b = (y - p.c[1]) / p.r[1], c = (z - p.c[2]) / p.r[2], k0 = Math.sqrt(a * a + b * b + c * c), u = a / p.r[0], v = b / p.r[1], w = c / p.r[2], k1 = Math.sqrt(u * u + v * v + w * w); return k1 < 1e-6 ? -Math.min(...p.r) : k0 * (k0 - 1) / k1; }
  const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az, px = x - ax, py = y - ay, pz = z - az; let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz); h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * h);
}
export function sdf(P, x, y, z) { let d = 1e3; for (let i = 0; i < P.length; i++) { const e = prim(P[i], x, y, z), k = P[i].k, h = Math.max(0, k - Math.abs(d - e)); d = Math.min(d, e) - h * h / (4 * k); } return d; }
const grad = (P, x, y, z, e = 0.004) => nrm([sdf(P, x + e, y, z) - sdf(P, x - e, y, z), sdf(P, x, y + e, z) - sdf(P, x, y - e, z), sdf(P, x, y, z + e) - sdf(P, x, y, z - e)]);
export function surfacePoint(P, from, dir) { const d = nrm(dir); let p = [...from]; for (let i = 0; i < 60; i++) { const v = sdf(P, ...p); if (v < 0.0008) break; p = [p[0] - d[0] * v * 0.8, p[1] - d[1] * v * 0.8, p[2] - d[2] * v * 0.8]; } return p; }
export function project(P, p, off = 0) { let q = [...p]; for (let i = 0; i < 5; i++) { const n = grad(P, ...q), d = sdf(P, ...q) - off; q = [q[0] - n[0] * d, q[1] - n[1] * d, q[2] - n[2] * d]; } return q; }

// ---- skin: naive surface nets over the distance field -----------------------------------
function skin(P, h) {
  let lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const p of P) { const pts = p.c ? [[p.c, Math.max(...p.r)]] : [[p.a, p.ra], [p.b, p.rb]]; for (const [c, r] of pts) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k] - r); hi[k] = Math.max(hi[k], c[k] + r); } }
  lo = lo.map(v => v - h * 2.5); hi = hi.map(v => v + h * 2.5);
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, V = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx;) { const d = sdf(P, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h); let c = Math.max(1, Math.floor(Math.abs(d) * 0.75 / h) - 1); for (; c-- && x < nx; x++) V[id(x, y, z)] = d; }
  const at = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], C = []; for (let i = 0; i < 8; i++) C.push([i & 1, i >> 1 & 1, i >> 2 & 1]);
  const E = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) E.push([a, b]);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0; const v = []; for (let i = 0; i < 8; i++) { const q = V[id(x + C[i][0], y + C[i][1], z + C[i][2])]; v.push(q); if (q < 0) m |= 1 << i; } if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
    at[id(x, y, z)] = pos.length / 3; pos.push(lo[0] + (x + sx / n) * h, lo[1] + (y + sy / n) * h, lo[2] + (z + sz / n) * h);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const a = V[id(x, y, z)] < 0;
    if (a !== V[id(x + 1, y, z)] < 0) quad(at[id(x, y - 1, z - 1)], at[id(x, y, z - 1)], at[id(x, y, z)], at[id(x, y - 1, z)], a);
    if (a !== V[id(x, y + 1, z)] < 0) quad(at[id(x - 1, y, z - 1)], at[id(x - 1, y, z)], at[id(x, y, z)], at[id(x, y, z - 1)], a);
    if (a !== V[id(x, y, z + 1)] < 0) quad(at[id(x - 1, y - 1, z)], at[id(x, y - 1, z)], at[id(x, y, z)], at[id(x - 1, y, z)], a); }
  return { pos, idx };
}

// ---- ears -------------------------------------------------------------------------------
const WIDE = { point: v => Math.pow(1 - v, 0.72) * (1 - 0.15 * Math.pow(1 - v, 6)), fold: v => Math.pow(Math.max(0, 1 - v * v), 0.55), long: v => Math.pow(Math.max(0, Math.sin(Math.PI * (0.2 + 0.8 * v))), 0.6) * (v > 0.985 ? 0.3 : 1), round: v => Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2))) };
function ear(A, s) {
  const e = A.S.ear, k = A.H / A.S.head, EL = e.L * (e.t === 'long' ? 0.62 + 0.38 * A.g : 0.9 * k), EW = e.W * k * 0.95, nu = 10, nv = 14, pos = [], nor = [], inner = [], idx = [], base = A.B.find(b => b.n === (s < 0 ? 'eL' : 'eR')).p;
  const up = nrm([s * Math.sin(e.tilt), Math.cos(e.tilt), e.t === 'long' ? -0.12 : -0.06]), fw = nrm(e.t === 'long' ? [s * 0.55, 0.1, 0.85] : e.t === 'round' ? [s * 0.25, 0, 1] : [s * 0.42, 0.05, 0.9]), side = nrm([up[1] * fw[2] - up[2] * fw[1], up[2] * fw[0] - up[0] * fw[2], up[0] * fw[1] - up[1] * fw[0]]), f2 = nrm([side[1] * up[2] - side[2] * up[1], side[2] * up[0] - side[0] * up[2], side[0] * up[1] - side[1] * up[0]]);
  const at = (u, v, back) => {
    const w = WIDE[e.t](v) * EW, cup = (e.t === 'long' ? 0.75 : e.t === 'round' ? 0.35 : 0.62) * w; let y = v * EL - EL * 0.1, x = u * w, z = -(1 - u * u) * cup - (back ? 0.016 * (1 - v * 0.6) : 0) * (1 - u * u * 0.4);
    if (e.t === 'fold' && v > 0.36) { const t = v - 0.36, an = Math.min(2.35, t * 7), r = EL / 7, y0 = 0.36 * EL - EL * 0.1, past = Math.max(0, t - 2.35 / 7) * EL; y = y0 + Math.sin(an) * r + Math.cos(2.35) * past; z += (1 - Math.cos(an)) * r + Math.sin(2.35) * past; }
    return [0, 1, 2].map(i => base[i] + side[i] * x + up[i] * y + f2[i] * z);
  };
  for (const back of [0, 1]) { const o = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv * 0.999, p = at(u, v, back), q = at(Math.min(1, u + 0.02), v, back), r = at(u, Math.min(0.999, v + 0.02), back), a = sub(q, at(Math.max(-1, u - 0.02), v, back)), b = sub(r, at(u, Math.max(0, v - 0.02), back)); let n = nrm([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]); if (back) n = n.map(c => -c); pos.push(...p); nor.push(...n); inner.push(back ? 0 : step(1.0, 0.55, Math.abs(u)) * step(0.97, 0.7, v)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; back ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); } }
  return { pos, nor, inner, idx, tipY: EL };
}

// ---- full body geometry, cached per species, growth and detail -----------------------------
const cache = new Map();
export function body(sp, stage, lod) {
  const key = sp + stage + lod; if (cache.has(key)) return cache.get(key);
  const A = plan(sp, stage), { P } = A, h = lod ? 0.05 : 0.034, m = skin(P, h), bi = {}; A.B.forEach((b, i) => { bi[b.n] = i; });
  const N0 = m.pos.length / 3, pos = m.pos, nor = [], M = [], Q = [], SI = [], SW = [], idx = m.idx;
  // face landmarks
  const eyes = [-1, 1].map(s => { const d = nrm([A.S.eye[0] * s, A.S.eye[1], A.S.eye[2]]), from = [A.hd[0] + d[0] * A.H * 2.6, A.hd[1] + d[1] * A.H * 2.6, A.hd[2] + d[2] * A.H * 2.6], p = surfacePoint(P, from, d); return { p, d }; });
  const nd = nrm([0, sp === 'bunny' || sp === 'cat' ? 0.42 : 0.5, 0.9]), nose = surfacePoint(P, [0, A.tip[1] + nd[1] * 0.4, A.tip[2] + nd[2] * 0.4], nd), er = A.S.eyeR * L(1.14, 1, A.g);
  for (let i = 0; i < N0; i++) {
    let p = project(P, [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]); pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2];
    const n = grad(P, ...p); nor.push(...n);
    // bones
    const w = {}; let dm = 9, tag = ''; for (const q of P) { const d = prim(q, ...p); if (d < dm) { dm = d; tag = q.tag; } } for (const q of P) { const d = prim(q, ...p); w[q.bo] = Math.max(w[q.bo] || 0, Math.exp(-(d - dm) * 30)); }
    const top = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, b) => a + b[1], 0); for (let k = 0; k < 4; k++) { SI.push(top[k] ? bi[top[k][0]] : 0); SW.push(top[k] ? top[k][1] / sum : 0); }
    paint(A, p, n, tag, eyes, nose, er, M, Q);
  }
  if (A.S.ear) for (const s of [-1, 1]) { const e = ear(A, s), o = pos.length / 3; pos.push(...e.pos); nor.push(...e.nor); for (const i of e.idx) idx.push(i + o); for (let i = 0; i < e.inner.length; i++) { const v = (e.pos[i * 3 + 1] - A.hd[1]) / (A.H * 2); SI.push(bi[s < 0 ? 'eL' : 'eR'], bi.head, 0, 0); SW.push(1, 0, 0, 0); const tipA = { fox: step(0.45, 0.8, v), cat: 0.35 * step(0.4, 0.75, v), dog: 0.75, bunny: 0.5 * step(0.9, 1.5, v), panda: 1 }[sp] || 0; M.push(sp === 'fox' ? e.inner[i] * 0.7 : 0, tipA * (1 - e.inner[i]), 0, e.inner[i] > 0.3 ? 0.18 : sp === 'dog' ? 0.5 : 0.3); Q.push(e.inner[i] * (sp === 'panda' ? 0 : sp === 'fox' ? 0.35 : 1), 0, 0); } }
  const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n);
  g.setAttribute('position', f(pos, 3)); g.setAttribute('normal', f(nor, 3)); g.setAttribute('aM', f(M, 4)); g.setAttribute('aN', f(Q, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', f(SW, 4)); g.setIndex(idx); g.userData.shared = true;
  const top = surfacePoint(P, [0, A.hd[1] + 1, A.hd[2] - A.H * 0.08], [0, 1, 0]), back = surfacePoint(P, [0, A.cy + 1, A.cz - A.cr * 0.5], [0, 1, 0]);
  const out = { A, g, eyes, nose, nd, er, top, back, lod, shells: null }; cache.set(key, out); return out;
}
// coat areas: pale belly, darker accents, crown, fur length; inner ear, ruff, trunk
function paint(A, p, n, tag, eyes, nose, er, M, Q) {
  const { sp, H, hd, cy, cz, hz, leg } = A, q = [(p[0] - hd[0]) / H, (p[1] - hd[1]) / H, (p[2] - hd[2]) / H], torso = tag === 'torso' || tag === 'neck', face = tag === 'head' || tag === 'snout', under = step(0.15, -0.55, n[1]), chest = step(cz + A.cr * 0.35, cz + A.cr * 1.0, p[2]) * step(cy + A.cr * 1.2, cy + A.cr * 0.2, p[1]);
  const wob = Math.sin(p[0] * 31 + p[2] * 17) * Math.sin(p[1] * 27 + p[2] * 23) * 0.09;
  let be = 0, ac = 0, fl = 1, ruff = 0;
  const de = Math.min(...eyes.map(e => len(sub(p, e.p)))) / er, dn = len(sub(p, nose)) / A.s2;
  if (torso) { be = Math.max(under * 0.95, chest); fl = 1 + chest * 0.35; if (tag === 'neck') { ruff = 1; fl = 1.15; be = Math.max(chest, step(0.2, -0.4, n[1])); } }
  if (tag === 'torso') ruff = step(cz, cz + A.cr * 0.8, p[2]) * 0.6;
  if (tag === 'legU') { fl = 0.85; be = under * 0.4 + step(0.1, 0.6, -n[0] * Math.sign(p[0])) * 0.6; }
  if (tag === 'leg') { fl = 0.42; be = step(0.1, 0.7, -n[0] * Math.sign(p[0])) * 0.5; }
  if (tag === 'paw') fl = 0.22;
  if (tag === 'tail') { fl = A.S.tail.fur; be = under * 0.4; }
  if (face) { const ck = step(0.35, 0.8, Math.abs(q[0])) * step(0.35, -0.2, q[1]); fl = 0.34 + ck * 0.55 + step(0.1, -0.7, q[2]) * 0.4; ruff = step(0.3, -0.5, q[2]) * 0.8 + ck * 0.5; if (tag === 'snout') fl = 0.2; be = Math.max(tag === 'snout' ? step(0.12, -0.3, q[1] + 0.22) * 0.95 + 0.25 : 0, step(-0.15, -0.55, q[1])); }
  fl *= step(0.85, 2.2, de) * 0.8 + 0.2; fl *= step(0.4, 1.2, dn) * 0.75 + 0.25; if (de < 0.95) fl = 0.02;
  const cw = face ? step(0.3, 0.75, q[1]) * step(0.75, 0.2, q[2]) : 0;
  if (sp === 'dog') { ac = torso ? step(0.45, 0.95, n[1]) * 0.5 : tag === 'tail' ? step(0.3, 0.9, n[1]) * 0.4 : face ? step(0.5, 1.0, q[1]) * 0.25 : 0; if (tag === 'tail') be = Math.max(be, step(0.1, -0.4, n[1])); if (tag === 'paw') be = Math.max(be, 0.6); }
  if (sp === 'cat') { if (tag === 'paw') be = 1; if (tag === 'leg') be = Math.max(be, step(leg * 0.22, leg * 0.12, p[1])); ac = torso ? step(0.5, 1, n[1]) * 0.35 : tag === 'tail' ? 0.25 : 0; if (face) be = Math.max(be, tag === 'snout' ? 1 : 0, step(0.34, 0.1, Math.abs(q[0])) * step(0.35, 0.8, q[2]) * step(0.1, -0.2, q[1])); }
  if (sp === 'bunny') { ac = torso ? step(0.2, 0.9, n[1]) * 0.35 : 0; if (tag === 'tail') be = step(0.35, -0.2, n[1]) + 0.2; be = Math.max(be, step(2.6, 1.3, de) * 0.8); if (tag === 'paw') be = Math.max(be, 0.5); }
  if (sp === 'fox') { be = torso ? Math.max(chest * 1.2, step(-0.25, -0.75, n[1])) : be; if (face) be = Math.max(step(0.02, -0.18, q[1] + wob - Math.abs(q[0]) * 0.1) * step(-0.35, 0.15, q[2]), 0); if (tag === 'leg' || tag === 'paw') { ac = step(leg * 0.62, leg * 0.42, p[1] + wob * 0.4); be *= 1 - ac; } if (tag === 'tail') be = step(hz - 0.66, hz - 0.78, p[2] + wob); }
  if (sp === 'panda') { be = 0; ac = tag === 'leg' || tag === 'paw' || tag === 'legU' ? 1 : 0; if (tag === 'torso' || tag === 'neck') { const band = step(0.24, 0.17, Math.abs(p[2] - (cz + 0.03) + wob * 0.5)); ac = Math.max(band * (tag === 'torso' ? 1 : step(cy + 0.2, cy, p[1])), tag === 'torso' ? step(leg * 1.0, leg * 0.86, p[1]) * 0.0 : 0); } if (face) ac = Math.max(ac, ...eyes.map(e => { const d = sub(p, [e.p[0] * 1.12, e.p[1] - H * 0.07, e.p[2]]); return step(1, 0.75, Math.hypot(d[0] / (H * 0.27), d[1] / (H * 0.34), d[2] / (H * 0.5))); })); }
  if (sp === 'dragon') { be = torso || tag === 'neck' ? step(-0.1, -0.5, n[1]) + chest : face ? step(-0.25, -0.5, q[1]) : tag === 'tail' ? step(-0.2, -0.6, n[1]) : 0; ac = torso || tag === 'tail' ? step(0.55, 0.95, n[1]) : face ? step(0.55, 0.85, q[1]) : 0; }
  M.push(Math.min(1, Math.max(0, be + wob * (be > 0.02 && be < 0.98 ? 1 : 0))), Math.min(1, Math.max(0, ac)), cw, Math.max(0, fl)); Q.push(0, Math.min(1, ruff), tag === 'torso' ? 1 : tag === 'legU' ? 0.75 : tag === 'neck' ? 0.5 : 0);
}
// stack copies of the skin outward: each copy is one slice through the fur
export function furGeo(b, n) {
  const key = 'f' + n; if (b[key]) return b[key];
  const g = b.g, N = g.attributes.position.count, out = new T.BufferGeometry();
  for (const [k, at] of Object.entries(g.attributes)) { const A = at.array, B = new A.constructor(A.length * n); for (let i = 0; i < n; i++) B.set(A, i * A.length); out.setAttribute(k, new T.BufferAttribute(B, at.itemSize)); }
  const s = new Float32Array(N * n), I = g.index.array, J = new Uint32Array(I.length * n); for (let i = 0; i < n; i++) { s.fill(n > 1 ? i / (n - 1) : 0, i * N, (i + 1) * N); for (let j = 0; j < I.length; j++) J[i * I.length + j] = I[j] + i * N; }
  out.setAttribute('aS', new T.BufferAttribute(s, 1)); out.setIndex(new T.BufferAttribute(J, 1)); out.userData.shared = true; return (b[key] = out);
}
