// Light, sky, weathered surfaces and the final picture (bloom, film tone, vignette).
import T from './three.js';

export const U = { time: { value: 0 }, sun: { value: new T.Vector3(-0.78, 0.36, 0.42).normalize() }, sunCol: { value: new T.Color('#ffc07a') }, wet: { value: 0 }, snow: { value: 0 } };
export const phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);

/* The h31 and h33 functions below come from "Hash without Sine" (https://www.shadertoy.com/view/4djSRW), MIT License:

Copyright (c) 2014 David Hoskins

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR
ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH
THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;

// ---- seamless surface textures: rgb = brightness/tint, alpha = height -----------------
const SZ = 256, texes = new Map();
// mulberry32, a small random number generator by Tommy Ettinger
function rnd(seed) { let t = seed; return () => { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
function noise(cx, cy, oct, seed) { // tileable fractal noise, 0..1
  const out = new Float32Array(SZ * SZ); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const X = cx << o, Y = cy << o, R = rnd(seed + o * 77), g = new Float32Array(X * Y); for (let i = 0; i < g.length; i++) g[i] = R();
    for (let y = 0; y < SZ; y++) { const fy = y / SZ * Y, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % Y) * X, b = ((y0 + 1) % Y) * X; for (let x = 0; x < SZ; x++) { const fx = x / SZ * X, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), c = x0 % X, d = (x0 + 1) % X; const p = g[a + c] + (g[a + d] - g[a + c]) * sx, q = g[b + c] + (g[b + d] - g[b + c]) * sx; out[y * SZ + x] += (p + (q - p) * sy) * amp; } }
    tot += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
const KIND = {
  grain(n) { const a = n(4, 4, 5, 1), b = n(32, 32, 2, 2); return (x, y, i) => { const v = 0.86 + a[i] * 0.22 + (b[i] - 0.5) * 0.06; return [v, v, v, 0.5 + (a[i] - 0.5) * 0.4 + (b[i] - 0.5) * 0.5]; }; },
  plaster(n) { const a = n(3, 3, 6, 3), b = n(24, 24, 3, 4), c = n(5, 2, 3, 5); return (x, y, i) => { const stain = Math.max(0, c[i] - 0.6) * 0.7, v = 0.84 + a[i] * 0.26 - stain; return [v, v * (1 - stain * 0.15), v * (1 - stain * 0.3), a[i] * 0.5 + b[i] * 0.5]; }; },
  brick(n) { const a = n(8, 8, 4, 6), R = rnd(9), tint = Array.from({ length: 64 }, R); return (x, y, i) => { const row = y / 32 | 0, off = row % 2 * 32, bx = ((x + off) % SZ) / 64 | 0, lx = (x + off) % 64, ly = y % 32, e = Math.min(lx, 63 - lx, ly, 31 - ly) + (a[i] - 0.5) * 3, m = e < 2.6; const t = tint[(row * 4 + bx) % 64], v = m ? 1.05 + a[i] * 0.2 : 0.62 + t * 0.36 + a[i] * 0.22; return m ? [v * 0.95, v * 0.95, v * 0.95, 0.15] : [v, v * (0.92 + t * 0.1), v * (0.88 + t * 0.12), Math.min(1, 0.4 + e * 0.07) * (0.8 + a[i] * 0.3)]; }; },
  stone(n) { const a = n(6, 6, 5, 11), R = rnd(12), rows = [0, 46, 88, 128, 176, 214, 256], cuts = rows.map(() => { const c = [0]; while (c[c.length - 1] < 190) c.push(c[c.length - 1] + 44 + R() * 36 | 0); c.push(256); return c; }), tint = Array.from({ length: 80 }, R); return (x, y, i) => { let r = 0; while (y >= rows[r + 1]) r++; const c = cuts[r]; let k = 0; while (x >= c[k + 1]) k++; const e = Math.min(x - c[k], c[k + 1] - 1 - x, y - rows[r], rows[r + 1] - 1 - y) + (a[i] - 0.5) * 5, t = tint[(r * 9 + k) % 80], v = e < 2 ? 0.45 : 0.7 + t * 0.26 + a[i] * 0.22; return [v, v * (0.97 + t * 0.04), v * (0.92 + t * 0.09), Math.min(1, Math.max(0, e) * 0.11) * (0.6 + a[i] * 0.5)]; }; },
  plank(n) { const a = n(3, 24, 4, 14), b = n(6, 64, 2, 15), R = rnd(16), t = Array.from({ length: 6 }, R), s = Array.from({ length: 6 }, () => R() * 256 | 0); return (x, y, i) => { const p = y / SZ * 6 | 0, ly = y % (SZ / 6), gap = Math.min(ly, SZ / 6 - 1 - ly) < 1.1 || Math.abs((x + s[p]) % 256 - 128) < 0.9; const g = a[(y * SZ + (x + s[p]) % SZ)], v = gap ? 0.32 : 0.72 + t[p] * 0.2 + g * 0.24 - (b[i] > 0.66 ? 0.1 : 0); return [v, v * 0.98, v * 0.95, gap ? 0 : 0.6 + g * 0.35]; }; },
  wood(n) { const a = n(2, 20, 5, 18), b = n(4, 60, 2, 19); return (x, y, i) => { const v = 0.74 + a[i] * 0.36 - (b[i] > 0.64 ? 0.1 : 0); return [v, v * 0.98, v * 0.94, 0.4 + a[i] * 0.5]; }; },
  tiles(n) { const a = n(8, 8, 4, 21), R = rnd(22), t = Array.from({ length: 64 }, R); return (x, y, i) => { const row = y / 32 | 0, col = ((x + row % 2 * 16) % SZ) / 32 | 0, lx = ((x + row % 2 * 16) % 32) / 32 - 0.5, ly = (y % 32) / 32, round = Math.sqrt(Math.max(0, 1 - lx * lx * 3.4)), k = t[(row * 8 + col) % 64], edge = ly < 0.1 || Math.abs(lx) > 0.46; const v = (edge ? 0.5 : 0.72 + k * 0.3) + a[i] * 0.2; return [v, v * (0.94 + k * 0.08), v * (0.9 + k * 0.1), edge ? 0.05 : round * (0.35 + ly * 0.6)]; }; },
  cobble(n) { const a = n(8, 8, 4, 24), R = rnd(25), G = 9, P = Array.from({ length: G * G }, () => [R(), R(), R()]); return (x, y, i) => { const fx = x / SZ * G, fy = y / SZ * G; let d1 = 9, d2 = 9, t = 0; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const cx = Math.floor(fx) + k, cy = Math.floor(fy) + j, p = P[((cy + G) % G) * G + (cx + G) % G], d = Math.hypot(cx + 0.15 + p[0] * 0.7 - fx, cy + 0.15 + p[1] * 0.7 - fy); if (d < d1) { d2 = d1; d1 = d; t = p[2]; } else if (d < d2) d2 = d; } const e = d2 - d1, m = e < 0.09, v = m ? 0.42 + a[i] * 0.2 : 0.66 + t * 0.3 + a[i] * 0.22; return [v, v * (0.97 + t * 0.03), v * (0.93 + t * 0.06), m ? 0 : Math.min(1, e * 1.7)]; }; },
  fabric(n) { const a = n(6, 6, 3, 27); return (x, y, i) => { const w = ((x >> 1) + (y >> 1)) % 2 ? 1 : 0.86, v = w * (0.88 + a[i] * 0.18); return [v, v, v, w * 0.6 + a[i] * 0.2]; }; },
  knit(n) { const a = n(6, 6, 3, 28); return (x, y, i) => { const lx = x % 16 / 16 - 0.5, ly = (y + Math.abs(lx) * 18) % 12 / 12, v = 0.62 + Math.sin(ly * Math.PI) * 0.38 + a[i] * 0.08; return [v, v, v, Math.sin(ly * Math.PI) * (1 - Math.abs(Math.abs(lx) - 0.25) * 2)]; }; },
  bark(n) { const a = n(20, 3, 5, 30), b = n(8, 4, 4, 31); return (x, y, i) => { const v = 0.5 + a[i] * 0.6 + (b[i] - 0.5) * 0.3; return [v, v * 0.97, v * 0.92, a[i]]; }; },
  earth(n) { const a = n(4, 4, 6, 33), b = n(40, 40, 2, 34); return (x, y, i) => { const v = 0.74 + a[i] * 0.4 + (b[i] - 0.5) * 0.22; return [v, v, v, a[i] * 0.5 + b[i] * 0.5]; }; },
  marble(n) { const a = n(3, 3, 6, 36), b = n(2, 2, 5, 37); return (x, y, i) => { const k = Math.abs(Math.sin((x / SZ * 2 + a[i] * 3.2) * Math.PI)), v = 1 - Math.pow(1 - k, 9) * 0.5 - b[i] * 0.07; return [v, v, v * 0.99, 0.5]; }; },
};
export function surfTex(kind) {
  let t = texes.get(kind); if (t) return t;
  const f = KIND[kind](noise), d = new Uint8Array(SZ * SZ * 4);
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) { const i = y * SZ + x, c = f(x, y, i); for (let k = 0; k < 4; k++) d[i * 4 + k] = Math.max(0, Math.min(255, c[k] * (k < 3 ? 215 : 255))); }
  t = new T.DataTexture(d, SZ, SZ, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = phone ? 2 : 6; t.needsUpdate = true;
  texes.set(kind, t); return t;
}

// ---- a weathered material that needs no texture coordinates ------------------------------
const surfs = new Map();
export function surf(kind, color, o = {}) {
  const key = kind + color + JSON.stringify(o); let m = surfs.get(key); if (m) return m;
  const { scale = 0.5, bump = 0.03, spin = 0, ...rest } = o;
  m = new T.MeshStandardMaterial({ color, roughness: 0.86, ...rest }); dress(m, kind, scale, bump, spin); m.userData.shared = true; surfs.set(key, m); return m;
}
export function dress(m, kind, scale = 0.5, bump = 0.03, spin = 0) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tSurf: { value: surfTex(kind) }, uScale: { value: scale }, uBump: { value: bump }, uSpin: { value: spin }, uWetS: U.wet, uSnow: U.snow });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vUp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ssc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #ifdef USE_INSTANCING
      ssc *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #endif
      vSP = position * ssc; vSN = normal / ssc; vUp = normalize(mat3(modelMatrix) * normal).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vUp; uniform sampler2D tSurf; uniform float uScale, uBump, uSpin, uWetS, uSnow;')
      .replace('#include <map_fragment>', `vec3 san = abs(vSN); vec2 suv = san.x > san.y && san.x > san.z ? vSP.zy : san.y > san.z ? vSP.xz : vSP.xy; if (uSpin > .5) suv = suv.yx;
      vec4 stx = texture2D(tSurf, suv * uScale); diffuseColor.rgb *= stx.rgb * 1.18; float sH = stx.a;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor * mix(.9, 1.1, 1. - sH), .04, 1.); float swet = uWetS * smoothstep(.3, .9, vUp); roughnessFactor = mix(roughnessFactor, .12, swet * .8); diffuseColor.rgb *= 1. - swet * .35;
      #ifdef SNOWY
      float snw = smoothstep(.8 - uSnow * .5, 1. - uSnow * .4, vUp + (sH - .5) * .25) * smoothstep(0., .25, uSnow); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .845, .92), snw * .96); roughnessFactor = mix(roughnessFactor, .85, snw);
      #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec2 dh = vec2(dFdx(sH), dFdy(sH)) * uBump; vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; vec3 gr = sign(det) * (dh.x * r1 + dh.y * r2); normal = normalize(abs(det) * normal - gr); }`);
  };
  m.customProgramCacheKey = () => 'surf';
  return m;
}
// the same surface, but snow can lie on top of it. Only for things that stand outside: never for pets or rooms
const snows = new WeakMap();
function snowy(m) { if (!m || !m.isMeshStandardMaterial || m.customProgramCacheKey() !== 'surf') return m; let c = snows.get(m); if (!c) { c = m.clone(); c.userData = m.userData.shared ? { shared: true } : {}; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.defines = { ...m.defines, SNOWY: 1 }; snows.set(m, c); } return c; }
export const snowOn = root => { root.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) o.material = snowy(o.material); }); return root; };
// take the toy-shop brightness out of a colour
const hsl = {}, tmp = new T.Color();
export function mute(c, sat = 0.74, light = 0.93) { tmp.set(c).getHSL(hsl); return '#' + tmp.setHSL(hsl.h, hsl.s * (hsl.l > 0.85 ? 0.55 : sat), hsl.l > 0.9 ? hsl.l * 0.93 : hsl.l * light).getHexString(); }

// ---- sky ----------------------------------------------------------------------------------
export const SKY = { // zenith, horizon, sun colour, sun power, ambient, haze, sun height
  golden: { z: '#2a67b8', h: '#ffcf96', s: '#ffbd7c', p: 5.5, a: 0.92, f: '#d8bfa4', e: 0.36, lamp: 0.2 },
  sunset: { z: '#3a4c8c', h: '#ff9c5c', s: '#ff8a4a', p: 4.6, a: 0.72, f: '#cf8d6b', e: 0.2, lamp: 1.4 },
  dusk: { z: '#0f1733', h: '#4a5688', s: '#9db2ff', p: 1.3, a: 0.75, f: '#2b3560', e: 0.5, lamp: 2.4 },
  morning: { z: '#4c86c2', h: '#f5dfc2', s: '#ffdcae', p: 4.9, a: 0.9, f: '#dccdb8', e: 0.42, lamp: 0.25 },
};
const CYCLE = ['golden', 'golden', 'sunset', 'dusk', 'morning'];
const cA = new T.Color(), cB = new T.Color();
export function skyAt(day, rain, frost = 0, fall = 0) {
  const n = CYCLE.length, f = ((day % 1 + 1) % 1) * n, i = Math.floor(f) % n, k = Math.min(1, Math.max(0, (f - Math.floor(f) - 0.4) / 0.6)), A = SKY[CYCLE[i]], B = SKY[CYCLE[(i + 1) % n]], o = {};
  for (const q of ['z', 'h', 's', 'f']) o[q] = cA.set(A[q]).lerp(cB.set(B[q]), k).clone();
  for (const q of ['p', 'a', 'e', 'lamp']) o[q] = A[q] + (B[q] - A[q]) * k;
  if (rain > 0) { const g = cB.set('#7d8894'); o.z.lerp(g, rain * 0.6); o.h.lerp(cB.set('#a9aba8'), rain * 0.7); o.f.lerp(cB.set('#9aa2a6'), rain * 0.65); o.p *= 1 - rain * 0.72; o.lamp += rain * 0.6; }
  // winter: a pale, cool sky when snow lies, and a soft white one while it is falling (darker at night)
  if (frost > 0 || fall > 0) { const lit = 0.16 + 0.84 * Math.min(1, Math.max(0, (o.p - 1.3) / 3)), w = (q, c, k) => o[q].lerp(cB.set(c).multiplyScalar(lit), k); w('z', '#7f9cbd', frost * 0.4); w('h', '#e6ebf2', frost * 0.45); w('f', '#d5dde8', frost * 0.5); o.s.lerp(cB.set('#fff2e4'), frost * 0.4); w('z', '#7d8ca0', fall * 0.7); w('h', '#b4c0cd', fall * 0.7); w('f', '#a9b7c6', fall * 0.75); o.p *= 1 - fall * 0.62 - frost * 0.12; o.lamp += fall * 0.5; }
  return o;
}
export class Sky {
  constructor(renderer) {
    this.pm = new T.PMREMGenerator(renderer); this.renderer = renderer; this.rt = null;
    this.u = { z: { value: new T.Color() }, h: { value: new T.Color() }, s: { value: new T.Color() }, g: { value: new T.Color('#5a5238') }, sun: U.sun, time: U.time, cover: { value: 0.42 }, env: { value: 0 } };
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.u, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vD; uniform vec3 z, h, s, g, sun; uniform float time, cover, env; ${NOISE}
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.); float sd = max(dot(d, sun), 0.);
        vec3 c = mix(h, z, pow(y, .4) * .94); c += s * (pow(sd, 5.) * .28 + pow(sd, 40.) * .5);
        if (d.y > .015) { vec2 p = d.xz / (d.y + .12) * 1.6 + time * .006; float n = 0., a = .5; vec3 q = vec3(p, 3.); for (int i = 0; i < 5; i++) { n += vn(q) * a; q = q * 2.1 + 7.; a *= .5; } float cl = smoothstep(1. - cover - .12, 1.18 - cover * .55, n + .2) * smoothstep(.015, .2, d.y); vec3 lit = mix(h * .95, vec3(1.) * (h + s) * .62, smoothstep(.45, .8, n)) + s * pow(sd, 3.) * .45; c = mix(c, lit, cl * .85); }
        if (env < .5) c += s * smoothstep(.9994, .9998, dot(d, sun)) * 9.; else c += s * pow(sd, 300.) * 14.;
        if (d.y < 0.) c = mix(c, g * (h.r + .3) * .9, smoothstep(0., -.12, d.y));
        gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
      }`.replace('#include <colorspace_fragment>', '\n#include <colorspace_fragment>\n') });
    this.mesh = new T.Mesh(new T.SphereGeometry(240, 40, 24), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; this.mesh.geometry.userData.shared = m.userData.shared = true; this.mesh.raycast = () => {};
    this.scene = new T.Scene(); this.own = new T.Mesh(new T.SphereGeometry(50, 32, 20), m); this.scene.add(this.own); this.key = '';
  }
  set(o) { this.u.z.value.copy(o.z); this.u.h.value.copy(o.h); this.u.s.value.copy(o.s).multiplyScalar(Math.min(1, o.p / 3.5)); }
  // reflections and soft light, refreshed only when the sky has really changed
  env(key) { if (this.key !== key || !this.rt) { this.key = key; const old = this.rt; this.u.env.value = 1; this.rt = this.pm.fromScene(this.scene, 0.015); this.u.env.value = 0; if (old) old.dispose(); } return this.rt.texture; }
}
// warm room light for indoors: a soft studio made of glowing panels
export function roomEnv(renderer) {
  const s = new T.Scene(), add = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: '#4c463f', side: T.BackSide })));
  add('#ffe6c8', 5, 7, 6, -9, 5, 6); add('#fff3e4', 2.4, 9, 5, 8, 6, 7); add('#ffb877', 2.4, 4, 4, 2, 9, -3); add('#8fb0d8', 0.9, 8, 6, 9, 3, -8);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}

// ---- final picture --------------------------------------------------------------------------
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Post {
  constructor(renderer) {
    this.r = renderer; this.on = true; this.focus = 0;
    const opt = { type: T.HalfFloatType, depthBuffer: true, samples: phone ? 2 : 4 };
    this.main = new T.WebGLRenderTarget(4, 4, opt); this.lv = [0, 1, 2].map(() => [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false })));
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene = new T.Scene(); this.scene.add(this.quad);
    const M = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 vUv;' + f, depthTest: false, depthWrite: false });
    this.bright = M({ t: { value: null }, k: { value: 1 } }, 'uniform sampler2D t; uniform float k; void main(){ vec3 c = min(texture2D(t, vUv).rgb, vec3(12.)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(k, k * 2.2, l), 1.); }'); this.bright.toneMapped = false;
    this.blur = M({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, vUv).rgb * .227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * .316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }'); this.blur.toneMapped = false;
    this.mix = M({ t: { value: null }, a: { value: null }, b: { value: null }, c: { value: null }, time: U.time, warm: { value: 1 } }, `uniform sampler2D t, a, b, c; uniform float time, warm;
      void main(){ vec3 x = texture2D(t, vUv).rgb; x += texture2D(a, vUv).rgb * .22 + texture2D(b, vUv).rgb * .22 + texture2D(c, vUv).rgb * .26;
        vec2 q = vUv - .5; float v = smoothstep(.95, .25, length(q * vec2(1.05, 1.))); x *= mix(.74, 1., v);
        float l = dot(x, vec3(.3, .59, .11)); x = mix(vec3(l), x, 1.12); x = mix(x, x * vec3(1.02, 1., .97), warm); x += (vec3(.012, .016, .03)) * (1. - smoothstep(0., .25, l));
        gl_FragColor = vec4(x, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + fract(time) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .014;
      }`);
  }
  size(w, h) { this.main.setSize(w, h); this.lv.forEach((p, i) => p.forEach(t => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))); }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  render(scene, camera) {
    const r = this.r; if (!this.on) { r.setRenderTarget(null); r.render(scene, camera); return; }
    r.setRenderTarget(this.main); r.clear(); r.render(scene, camera); const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.bright.uniforms.t.value = this.main.texture; this.pass(this.bright, this.lv[0][0]);
    this.lv.forEach((p, i) => { if (i) { this.blur.uniforms.t.value = this.lv[i - 1][0].texture; this.blur.uniforms.d.value.set(0, 0); this.pass(this.blur, p[0]); } const b = this.blur.uniforms; b.t.value = p[0].texture; b.d.value.set(1 / p[0].width, 0); this.pass(this.blur, p[1]); b.t.value = p[1].texture; b.d.value.set(0, 1 / p[0].height); this.pass(this.blur, p[0]); });
    const u = this.mix.uniforms; u.t.value = this.main.texture; u.a.value = this.lv[0][0].texture; u.b.value = this.lv[1][0].texture; u.c.value = this.lv[2][0].texture; this.pass(this.mix, null); r.shadowMap.autoUpdate = auto;
  }
}
