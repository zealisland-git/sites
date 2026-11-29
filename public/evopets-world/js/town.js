// The island town you walk around in, late in the day.
import { paintOutside } from './deco.js';
import T from './three.js';
import { app } from './app.js';
import { S } from './state.js';
import { PLACES, HOMES } from './data.js';
import { ball, cyl, cone, tor, cap, box, disc, tube, star, ext, grp, at, rot, sc, ring, mat, glow, canvasTex, rng, clamp, damp, dispose } from './build.js';
import { U, surf, surfTex, skyAt, phone, NOISE, mute } from './gfx.js';
import { M, winMat, lampMat, pane, arch, door, sign, lantern, gable, chimney, awning, canopy, leafMat, leafDepth, bush, planter, pot, grass } from './arch.js';
import { HOME_MODEL, FURN_MODEL, FOOD } from './models.js';
import { Pet, cleanPet, freshLook } from './pet.js';
import { Rain } from './fx.js';

const RAD = Math.PI / 180, RING = 27, EDGE = 41;

export function label(text, warm) {
  const size = 40, pad = 26, font = `600 ${size}px Figtree, system-ui, sans-serif`, m = document.createElement('canvas').getContext('2d'); m.font = font;
  const w = Math.ceil(m.measureText(text).width) + pad * 2, h = size + 30;
  const t = canvasTex(w, h, c => { c.fillStyle = 'rgba(20,16,15,.72)'; c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, 16); c.fill(); c.font = font; c.fillStyle = warm ? '#ffd9a0' : '#e9e2d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2); });
  return { t, ratio: w / h };
}
const crate = (x, z, f, n = 5, y = 0.7) => grp(rot(box(1.0, 0.36, 0.7, M.plank('#8c6a45'), x, y, z, 0.01), 0.32), ...Array.from({ length: n }, (_, i) => at(sc(f(), 0.5), x - 0.36 + (i % 3) * 0.36, y + 0.26 - (i > 2 ? 0.08 : 0), z - 0.12 + (i > 2 ? 0.26 : 0))), box(0.9, y - 0.1, 0.5, M.wood('#5a4330'), x, (y - 0.1) / 2, z, 0.01));
const table = (x, z, c) => grp(cyl(0.5, 0.5, 0.05, M.wood('#6b4a30'), x, 0.74, z), cyl(0.04, 0.04, 0.74, M.iron(), x, 0.37, z, 8), cyl(0.28, 0.3, 0.04, M.iron(), x, 0.02, z), ...[-1, 1].map(s => grp(box(0.4, 0.05, 0.4, M.wood('#7d5a3c'), x + s * 0.85, 0.46, z, 0.02), box(0.05, 0.5, 0.4, M.wood('#7d5a3c'), x + s * 1.04, 0.72, z, 0.02), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(0.02, 0.02, 0.46, M.iron(), x + s * 0.85 + a * 0.16, 0.23, z + b * 0.16, 6)))), c && grp(cyl(0.03, 0.03, 2.4, M.wood('#4a3424'), x, 1.2, z, 8), cone(1.5, 0.5, M.cloth(c), x, 2.5, z, 8)));
const stringLights = (a, b, sag = 0.5, n = 11) => { const P = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k], g = grp(tube([0, 0.25, 0.5, 0.75, 1].map(P), 0.012, M.iron())); for (let i = 1; i < n; i++) { const p = P(i / n), m = ball(0.045, lampMat, p[0], p[1] - 0.06, p[2]); m.castShadow = false; g.add(m); } return g; };

// every building faces +z
const BUILD = {
  pizza: () => { const w = M.plaster('#cf9f72'); return grp(box(7, 3.6, 5.2, w, 0, 1.8, 0, 0.03), box(7.2, 0.6, 5.4, M.stone('#9c8d78'), 0, 0.3, 0, 0.04), at(gable(7, 5.2, 1.7, { wall: w }), 0, 3.6, 0), box(1.5, 5.6, 1.3, M.brick('#8c4a34'), -3.3, 2.8, 1.4, 0.03), box(1.7, 0.2, 1.5, M.stone('#8c8374'), -3.3, 5.6, 1.4), arch(1.5, 2.1, 1.0, 0.65, 2.6), arch(1.0, 1.8, 2.75, 0.75, 2.6), door('#5f7341', -1.15, 2.62, 2.25, 1.25), at(sign('PIZZA', 3.2), 0.55, 3.15, 2.72), lantern(-2.1, 2.0, 2.75), lantern(-0.2, 2.0, 2.75), box(1.1, 0.75, 0.1, '#140c09', -3.3, 1.5, 2.06), ball(0.36, glow('#ff7a2a', 1.8), -3.3, 1.3, 1.95, 1, 0.5, 0.3), table(2.6, 4.6, '#8c3b2c'), table(5.0, 3.6), pot(-2.2, 3.1), pot(3.6, 2.95, 0.9), ...[0, 1, 2, 3].map(i => cyl(0.06, 0.06, 2.9, M.wood('#5a4028'), 1 + i * 1.5, 1.45, 5.6, 8)), box(5.2, 0.12, 0.14, M.wood('#5a4028'), 3.2, 2.9, 5.6), ...[0, 1, 2, 3, 4].map(i => box(0.1, 0.1, 3.0, M.wood('#6b4c30'), 1 + i * 1.12, 3.0, 4.2)), ...[0, 1, 2, 3, 4, 5].map(i => bush(1 + i * 0.9, 2.85, 5.4 - (i % 3) * 0.8, 0.9, '#6f7d3c')), stringLights([0.6, 2.8, 2.8], [5.8, 2.7, 5.6])); },
  acc: () => { const g = M.wood('#23382f'); return grp(box(5.6, 5.6, 5, M.brick('#9a6a52'), 0, 2.8, 0, 0.03), box(5.9, 3.0, 0.5, g, 0, 1.5, 2.45, 0.03), at(gable(5.6, 5, 2.0, { mat: M.slate('#4c5058'), wall: M.brick('#9a6a52') }), 0, 5.6, 0).rotateY(0), pane(1.7, 1.75, -1.7, 1.55, 2.72, { frame: '#1b2b24', nx: 3 }), pane(1.7, 1.75, 1.7, 1.55, 2.72, { frame: '#1b2b24', nx: 3 }), door('#23382f', 0, 2.72, 2.3, 1.15), at(sign('ACCESSORIES', 4.6, { bg: '#1a2a23' }), 0, 3.25, 2.72), ...[-1.6, 0, 1.6].map(x => pane(0.95, 1.4, x, 4.6, 2.5, { shutter: '#2c4438', box: '#8d7aa6' })), lantern(-0.95, 2.5, 2.8), lantern(0.95, 2.5, 2.8), at(sc(cyl(0.26, 0.23, 0.36, M.cloth('#1d1b20'), 0, 0.2, 0).add(cyl(0.42, 0.42, 0.03, M.cloth('#1d1b20'), 0, -0.18, 0)), 1), -1.7, 1.25, 2.6), pot(-2.6, 3.2, 1.1), pot(2.6, 3.2, 1.1), chimney(1.7, 6.2, -0.8)); },
  salon: () => { const w = M.plaster('#e2d8ca'); return grp(box(7, 4.0, 5, w, 0, 2, 0, 0.03), box(7.2, 0.5, 5.2, M.marble('#cfc6b8'), 0, 0.25, 0), box(7.3, 0.4, 5.3, w, 0, 4.15, 0, 0.04), box(6.8, 0.6, 4.8, M.stone('#b8ab98'), 0, 4.2, 0), arch(1.5, 2.6, -2.0, 0.55, 2.5), arch(1.5, 2.6, 2.0, 0.55, 2.5), door('#7a4450', 0, 2.52, 2.4, 1.3), at(sign('SALON', 3.0, { bg: '#3a1f28' }), 0, 3.5, 2.6), awning('#8c5560', 2.4, 2.95, 3.0), ...[-3.1, 3.1].map(x => grp(cyl(0.16, 0.16, 1.1, M.marble(), x, 1.7, 2.75), ...[0, 1, 2, 3, 4].map(i => rot(tor(0.165, 0.03, i % 2 ? '#7a2430' : '#2b3f66', x, 1.28 + i * 0.21, 2.75), Math.PI / 2 - 0.4)), ball(0.2, M.brass(), x, 2.35, 2.75), ball(0.16, M.brass(), x, 1.08, 2.75))), ...[-2.6, -1.3, 0, 1.3, 2.6].map(x => cyl(0.1, 0.14, 0.6, w, x, 4.65, 2.45, 10)), box(6.6, 0.14, 0.34, w, 0, 4.98, 2.45), pot(-1.05, 3.3, 1, '#7d8a52'), pot(1.05, 3.3, 1, '#7d8a52'), bush(-3, 4.3, 1.6, 1.4), bush(2.4, 4.3, 1.8, 1.6)); },
  market: () => { const b = M.brick('#a3664a'); return grp(box(8.6, 3.8, 5.4, b, 0, 1.9, 0, 0.03), at(gable(8.6, 5.4, 2.2, { mat: M.slate('#5c5f63'), wall: b }), 0, 3.8, 0), at(gable(3.2, 3.2, 1.5, { mat: M.slate('#5c5f63'), wall: b, over: 0.25 }).rotateY(Math.PI / 2), 0, 3.8, 1.5), rot(cyl(0.55, 0.55, 0.1, winMat, 0, 4.4, 3.12), Math.PI / 2), rot(tor(0.55, 0.07, M.stone('#c4b8a2'), 0, 4.4, 3.16)), pane(2.0, 1.7, -2.6, 1.6, 2.7, { nx: 4 }), pane(2.0, 1.7, 2.6, 1.6, 2.7, { nx: 4 }), door('#4a5f3c', 0, 2.72, 2.4, 1.5), at(sign('SUPERMARKET', 5.0, { bg: '#22301f' }), 0, 3.2, 2.8), awning('#55683f', 3.0, 2.8, 3.2).translateX(-2.6), awning('#55683f', 3.0, 2.8, 3.2).translateX(2.6), crate(-3.2, 3.7, FOOD.apple), crate(-2.0, 3.7, FOOD.carrot), crate(2.0, 3.7, FOOD.melon), crate(3.2, 3.7, FOOD.apple), lantern(-0.95, 2.3, 2.85), lantern(0.95, 2.3, 2.85), ...[[-4.4, 3.4], [4.5, 3.5]].map(([x, z]) => cyl(0.36, 0.32, 0.9, M.plank('#6b4c30', 1), x, 0.45, z)), pot(4.6, 2.6)); },
  cafe: () => { const t = M.plank('#4c5a52', 1); return grp(box(7, 3.4, 5, t, 0, 1.7, 0, 0.03), box(7.2, 0.5, 5.2, M.stone('#8f8574'), 0, 0.25, 0), at(gable(7, 5, 1.8, { mat: M.slate('#494d50'), wall: t }), 0, 3.4, 0), pane(2.3, 2.1, -2.05, 1.55, 2.52, { nx: 4, ny: 3 }), pane(1.5, 2.1, 2.45, 1.55, 2.52, { nx: 3, ny: 3 }), door('#8a5a34', 0.55, 2.54, 2.3, 1.25), at(sign('CAFE', 2.4), -2.0, 3.05, 2.62), lantern(-0.25, 2.1, 2.65), lantern(1.4, 2.1, 2.65), chimney(2.2, 4.0, -0.6), box(8.4, 0.16, 3.4, M.plank('#8a6a48'), 0, 0.06, 4.2), table(-3.0, 4.4, '#8a5a34'), table(3.2, 4.4, '#4c6a62'), table(-3.2, 3.2), pot(1.7, 3.1), ...[-4, 4].map(x => cyl(0.06, 0.06, 2.9, M.wood('#3f2d20'), x, 1.45, 5.7, 8)), stringLights([-4, 2.8, 5.7], [4, 2.8, 5.7], 0.4, 15), stringLights([-4, 2.8, 5.7], [-3.4, 3.1, 2.6], 0.3, 7), stringLights([4, 2.8, 5.7], [3.4, 3.1, 2.6], 0.3, 7), at(grp(box(0.7, 1.0, 0.06, '#26241f', 0, 0.5, 0), box(0.8, 1.1, 0.04, M.wood('#5a4028'), 0, 0.5, -0.03)), 1.9, 0.1, 5.2)); },
  furn: () => { const t = M.plank('#7d5638', 1); return grp(box(8.2, 3.6, 5.6, t, 0, 1.8, 0, 0.03), box(8.4, 0.7, 5.8, M.stone('#8f8574'), 0, 0.35, 0), at(gable(5.6, 8.2, 3.0, { mat: M.tiles('#6b4433'), wall: t }).rotateY(Math.PI / 2), 0, 3.6, 0), ...[-1, 1].map(s => grp(box(1.45, 2.8, 0.14, M.plank('#8a3f2c', 1), s * 0.76, 1.45, 2.86, 0.02), rot(box(0.12, 2.9, 0.06, M.wood('#d2c4a6'), s * 0.76, 1.45, 2.96, 0.01), 0, 0, s * 0.45))), box(3.4, 0.18, 0.2, M.wood('#3f2d20'), 0, 2.95, 2.9), at(sign('HOUSE & FURNITURE', 5.2), 0, 3.45, 2.95), rot(cyl(0.6, 0.6, 0.1, winMat, 0, 5.1, 2.86), Math.PI / 2), tor(0.6, 0.07, M.wood('#3f2d20'), 0, 5.1, 2.9), pane(1.2, 1.4, -2.9, 1.7, 2.8), pane(1.2, 1.4, 2.9, 1.7, 2.8), at(sc(grp(box(1.5, 0.42, 0.9, M.cloth('#41564f'), 0, 0.42, 0, 0.1), box(1.5, 0.8, 0.26, M.cloth('#41564f'), 0, 0.8, -0.4, 0.1), ...[-1, 1].map(s => box(0.24, 0.56, 0.95, M.cloth('#37493f'), s * 0.8, 0.56, 0, 0.1))), 1), -3.0, 0.02, 4.0), at(sc(FURN_MODEL.books(), 0.75), 3.1, 0, 3.6), at(FURN_MODEL.lantern(), 4.3, 0, 3.7), lantern(-1.9, 2.4, 2.95), lantern(1.9, 2.4, 2.95), pot(-4.4, 3.4)); },
  school: () => { const s = M.stone('#b3a48c'); return grp(box(9, 3.8, 5.2, s, 0, 1.9, 0, 0.03), at(gable(9, 5.2, 2.1, { mat: M.slate('#4a5058'), wall: s }), 0, 3.8, 0), box(2.5, 7.0, 2.5, s, 0, 3.5, 1.8, 0.03), box(2.8, 0.24, 2.8, M.stone('#8f8470'), 0, 7.0, 1.8), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(0.3, 1.4, 0.3, s, a * 1.0, 7.8, 1.8 + b * 1.0)), cone(2.0, 2.0, M.slate('#4a5058'), 0, 9.5, 1.8, 4).rotateY(Math.PI / 4), sc(ball(0.5, M.brass(), 0, 7.9, 1.8), 0.5, 0.55, 0.5), rot(cyl(0.6, 0.6, 0.1, M.marble(), 0, 5.6, 3.06), Math.PI / 2), tor(0.62, 0.07, M.iron(), 0, 5.6, 3.1), box(0.05, 0.4, 0.04, M.iron(), 0, 5.76, 3.14), box(0.3, 0.05, 0.04, M.iron(), 0.12, 5.6, 3.14), door('#2f4258', 0, 3.08, 2.5, 1.4), at(sign('SCHOOL & NURSERY', 2.4, { h: 0.46, bg: '#1c2836' }), 0, 3.35, 3.1), ...[-3.4, -2.2, 2.2, 3.4].map(x => arch(0.85, 2.0, x, 0.9, 2.6)), lantern(-0.98, 2.1, 3.12), lantern(0.98, 2.1, 3.12), ...[-4.2, -3.2, -2.2, 2.2, 3.2, 4.2].map(x => bush(x, 0, 3.1, 1.1)), cyl(0.04, 0.05, 5, M.iron(), 4.6, 2.5, 3.6, 8), box(1.0, 0.6, 0.02, M.cloth('#2f4a6b'), 5.1, 4.6, 3.6)); },
};

const R0 = new T.Vector3(), one = new T.Vector3(1, 1, 1);
export function makeTown() {
  const scene = new T.Scene(), R = rng(11);
  scene.fog = new T.Fog('#e3bf96', 46, 190);
  const sun = new T.DirectionalLight('#ffc890', 4.2); sun.castShadow = true; const sms = phone ? 1536 : 3072; sun.shadow.mapSize.set(sms, sms); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -20, near: 1, far: 110 }); scene.add(sun, sun.target, app.sky.mesh);
  const night = [0, 1, 2].map(i => { const l = new T.PointLight('#ffb060', 0, 16, 1.6); const a = i * 2.1 + 0.4; l.position.set(Math.cos(a) * 9.6, 2.8, Math.sin(a) * 9.6); scene.add(l); return l; });

  // where everything stands
  const spots = {}, colliders = [];
  for (const [id, p] of Object.entries(PLACES)) {
    if (p.inside || p.at) continue; const a = p.ang * RAD, x = Math.sin(a) * RING, z = -Math.cos(a) * RING, yaw = -a * 0.62, dd = id === 'home' ? 4.9 : id === 'pizza' || id === 'cafe' ? 6.4 : 5.2, off = id === 'pizza' ? -1.2 : id === 'cafe' ? 0.5 : 0;
    spots[id] = { x, z, yaw, door: new T.Vector3(x + Math.sin(yaw) * dd + Math.cos(yaw) * off, 0, z + Math.cos(yaw) * dd - Math.sin(yaw) * off) }; colliders.push([x, z, 4.3]);
  }
  const curves = [...Object.values(spots).map(s => [[0, 0], [s.door.x * 0.55, s.door.z * 0.45], [s.door.x, s.door.z]]), [[0, 0], [3, 18], [0, 40]]], samples = curves.flatMap(([a, b, c]) => Array.from({ length: 26 }, (_, i) => { const t = i / 25, u = 1 - t; return [a[0] * u * u + b[0] * 2 * u * t + c[0] * t * t, a[1] * u * u + b[1] * 2 * u * t + c[1] * t * t]; }));
  const pathD = (x, z) => { let d = 99; for (const p of samples) { const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) d = q; } return Math.min(Math.sqrt(d) - 1.65, Math.hypot(x, z) - 8.1); };

  // ground: turf, cobbles and sand mixed by a painted mask
  const W = 104, N = 512, mask = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i / N - 0.5) * W, z = (j / N - 0.5) * W, r = Math.hypot(x, z), a = Math.atan2(z, x), d = pathD(x, z), k = (j * N + i) * 4; mask[k] = clamp((0.35 - d) * 255 / 0.9, 0, 255); mask[k + 1] = clamp((r - 40.6 - Math.sin(a * 5) * 0.9 - Math.sin(a * 11) * 0.5) * 200, 0, 255); mask[k + 2] = clamp((1.8 - d) * 120, 0, 255); mask[k + 3] = d < 0.12 || r > 40.4 || Object.values(spots).some(q => Math.hypot(x - q.x, z - q.z) < 4.1) || Math.hypot((x + 15) / 1.25, (z - 19) / 0.8) < 5.7 ? 0 : clamp(d * 190, 60, 255); }
  const mt = new T.DataTexture(mask, N, N, T.RGBAFormat); mt.magFilter = T.LinearFilter; mt.minFilter = T.LinearMipmapLinearFilter; mt.generateMipmaps = true; mt.needsUpdate = true;
  const gm = new T.MeshStandardMaterial({ roughness: 0.95, color: '#ffffff' });
  gm.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tM: { value: mt }, tC: { value: surfTex('cobble') }, tE: { value: surfTex('earth') }, uWetS: U.wet });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', 'vec3 transformed = position; vW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tM, tC, tE; uniform float uWetS; varying vec3 vW; ${NOISE}`)
      .replace('#include <map_fragment>', `vec4 mk = texture2D(tM, vW.xz / ${W.toFixed(1)} + .5); float nz = vn(vec3(vW.xz * 1.7, 1.)) * .6 + vn(vec3(vW.xz * 5., 2.)) * .4;
        vec4 tc = texture2D(tC, vW.xz * .52), te = texture2D(tE, vW.xz * .33), te2 = texture2D(tE, vW.xz * .045);
        vec3 turf = mix(vec3(.075, .105, .03), vec3(.185, .19, .06), te2.r * .9 + (nz - .5) * .5) * (.55 + te.r * .7); turf = mix(turf, vec3(.2, .145, .085) * te.r, smoothstep(.2, 1., mk.b + (nz - .5) * .9) * .8);
        vec3 stone = vec3(.4, .345, .28) * mix(vec3(.72), tc.rgb, .62) * (.75 + nz * .5); vec3 sand = vec3(.56, .42, .27) * (.7 + te.r * .42);
        float pk = smoothstep(.35, .65, mk.r + (nz - .5) * .45), sk = smoothstep(.3, .7, mk.g + (nz - .5) * .5); vec3 gc = mix(mix(turf, stone, pk), sand, sk); float sH = mix(mix(te.a * .6, tc.a, pk), te.a * .4, sk); float gl = pk * (1. - sk);
        diffuseColor.rgb = gc * (1. - uWetS * .4);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.96, .72, gl * tc.a); roughnessFactor = mix(roughnessFactor, mix(.5, .08, gl), uWetS);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec2 dh = vec2(dFdx(sH), dFdy(sH)) * mix(.05, .05, gl) * (1. - uWetS * .5); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`);
  };
  const ground = new T.Mesh(new T.CircleGeometry(47, 90), gm); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground, cyl(47, 43, 4, M.stone('#a68f6b'), 0, -2.02, 0, 90));
  // sea
  const seaM = new T.MeshStandardMaterial({ color: '#143a42', roughness: 0.07, metalness: 0.02, envMapIntensity: 0.85 });
  seaM.onBeforeCompile = s => { Object.assign(s.uniforms, { uTime: U.time }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', 'vec3 transformed = position; vW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uTime; varying vec3 vW; ${NOISE} float wv(vec2 p){ return vn(vec3(p * .35, uTime * .35)) * .9 + vn(vec3(p.yx * .9 + 3., uTime * .7)) * .34 + vn(vec3(p * 2.4, uTime * 1.2)) * .12; }`).replace('#include <map_fragment>', 'float rr = length(vW.xz); float sh = smoothstep(54., 47., rr); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .3, .29), sh * .8); float fo = smoothstep(.62, .9, sin((rr - 47.) * 1.7 - uTime * .55 + vn(vec3(vW.xz * .5, 1.)) * 5.) * .5 + .5) * smoothstep(50., 47.4, rr); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .58, .54), fo * .55);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .7, fo);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float e = .12, k = .55 / (1. + length(vViewPosition) * .022); float a = wv(vW.xz), b = wv(vW.xz + vec2(e, 0.)), c = wv(vW.xz + vec2(0., e)); vec3 wn = normalize(vec3((a - b) / e * k, 1., (a - c) / e * k)); normal = normalize((viewMatrix * vec4(wn, 0.)).xyz); }'); };
  const sea = new T.Mesh(new T.CircleGeometry(230, 64), seaM); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.1; scene.add(sea);

  // buildings
  const hit = []; let trader = null;
  const place = (id, g) => { const s = spots[id]; g.position.set(s.x, 0, s.z); g.rotation.y = s.yaw; g.userData.place = id; scene.add(g); hit.push(g); return g; };
  for (const id of Object.keys(BUILD)) place(id, BUILD[id]());
  let homeG = null, homeLv = -1;
  const setHome = () => { const key = S.home + S.deco.out; if (homeLv === key) return; homeLv = key; if (homeG) { scene.remove(homeG); hit.splice(hit.indexOf(homeG), 1); dispose(homeG); } homeG = grp(paintOutside(HOME_MODEL[HOMES[S.home].id](), S.deco.out, HOMES[S.home].id), at(rot(sign('HOME', 1.3, { h: 0.4 }), 0, 0.2, 0), 3.4, 1.3, 3.3), cyl(0.06, 0.06, 1.2, M.wood('#4a3424'), 3.4, 0.6, 3.25, 8)); place('home', homeG); };
  setHome();

  // fountain
  const st = M.stone('#b3a894'), wm = new T.MeshStandardMaterial({ color: '#2a5a60', roughness: 0.05, transparent: true, opacity: 0.88 }), drops = [];
  scene.add(grp(cyl(3.0, 3.15, 0.62, st, 0, 0.31, 0, 48), cyl(2.72, 2.72, 0.04, wm, 0, 0.63, 0, 48), tor(2.86, 0.17, M.stone('#c4baa8'), 0, 0.68, 0).rotateX(Math.PI / 2), cyl(0.3, 0.55, 1.5, st, 0, 1.0, 0), cyl(1.15, 0.45, 0.4, st, 0, 1.75, 0, 36), cyl(1.02, 1.02, 0.03, wm, 0, 1.955, 0, 36), cyl(0.14, 0.2, 0.8, st, 0, 2.2, 0), ball(0.24, st, 0, 2.7, 0)));
  const dropM = new T.MeshStandardMaterial({ color: '#dfeef0', roughness: 0.05, transparent: true, opacity: 0.65 }), dropI = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), dropM, 150); dropI.frustumCulled = false; scene.add(dropI); for (let i = 0; i < 150; i++) drops.push([R() * 6.283, R(), 0.75 + R() * 0.5]); colliders.push([0, 0, 3.4]);

  // pond
  scene.add(sc(cyl(5.2, 5.2, 0.06, wm, -15, 0.03, 19, 48), 1.25, 1, 0.8), ...[[-17, 18], [-13, 20], [-15.5, 21], [-16.2, 17.4]].map(([x, z], i) => grp(cyl(0.45, 0.45, 0.03, '#4f6338', x, 0.08, z), i % 2 === 0 && sc(ball(0.16, '#d8b4bc', x, 0.16, z), 1, 0.7, 1))), ...ring(34, (a, i) => { const b = ball(0.28 + (i % 4) * 0.13, M.stone(['#8f8676', '#a39a88', '#7d7566'][i % 3]), -15 + Math.cos(a) * (6.7 + (i % 3) * 0.3), 0.06, 19 + Math.sin(a) * (4.4 + (i % 3) * 0.2), 1, 0.62, 1); b.rotation.y = i; return b; }));
  colliders.push([-15, 19, 5.2], [-18.5, 19, 3.2], [-11.5, 19, 3.2]);

  // the Trading Post: an open stall under a striped awning
  { const [tx, tz] = PLACES.trade.at, g = new T.Group(); g.add(box(3.2, 0.95, 0.8, M.plank('#7a5230', 1), 0, 0.48, 0.5, 0.02), box(3.4, 0.08, 1.0, M.wood('#8a6038'), 0, 0.98, 0.5, 0.02), ...[[-1.5, 0.8], [1.5, 0.8], [-1.5, -1.1], [1.5, -1.1]].map(([x, z]) => cyl(0.08, 0.1, 2.7, M.wood('#4a3424'), x, 1.35, z, 10)));
    const n = 9; for (let k = 0; k < n; k++) g.add(rot(box(3.8 / n, 0.04, 2.6, M.cloth(k % 2 ? '#e6dcc4' : '#b5702a'), (k - (n - 1) / 2) * 3.8 / n, 2.78, -0.1, 0.005), 0.16)); g.add(at(sign('TRADING POST', 2.6, { h: 0.5 }), 0, 2.72, 1.2), lantern(-1.5, 2.1, 1.0, 1), lantern(1.5, 2.1, 1.0, 1));
    g.add(at(sc(FURN_MODEL.teddy(), 0.5), -1.1, 1.02, 0.5), cyl(0.2, 0.2, 0.03, M.brass(), -0.35, 1.04, 0.6, 24), cyl(0.2, 0.2, 0.03, M.brass(), -0.3, 1.07, 0.58, 24), box(0.5, 0.36, 0.36, M.plank('#8a6a48', 1), 1.0, 1.2, 0.45, 0.02), box(0.7, 0.5, 0.6, M.plank('#6b4a30', 1), 2.1, 0.25, 0.2, 0.02), at(sc(FURN_MODEL.toyball(), 0.5), 2.1, 0.5, 0.2));
    const k2 = new Pet(cleanPet({ species: 'meerkat', stage: 5, wear: { head: 'straw', neck: 'bandana' }, look: freshLook('meerkat') }), 1, { plain: true }); k2.root.position.set(0.25, 0.78, -0.2); k2.pose = 'sit'; k2.fit = k2.fitTo = 1.25; g.add(box(0.9, 0.78, 0.9, M.wood('#4a3424'), 0.25, 0.39, -0.2, 0.02), k2.root); trader = k2;
    g.position.set(tx, 0, tz); g.rotation.y = 0.42; g.userData.place = 'trade'; scene.add(g); hit.push(g); spots.trade = { x: tx, z: tz, yaw: 0.42, door: new T.Vector3(tx + Math.sin(0.42) * 2.3, 0, tz + Math.cos(0.42) * 2.3) }; colliders.push([tx, tz, 1.75]); }

  // trees
  const free = (x, z, m) => colliders.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m) && pathD(x, z) > m * 0.5, trees = [];
  for (let i = 0; i < 1400 && trees.length < 64; i++) { const a = R() * 6.283, r = 10 + R() * 30, x = Math.cos(a) * r, z = Math.sin(a) * r; if (r < (z < -10 ? 31.5 : 34) || (z > 6 && r < 37.5) || (Math.abs(x) < 4 && z > 0)) continue; if (!free(x, z, 1.4) || trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.3)) continue; trees.push([x, z, 0.85 + R() * 0.55, R()]); }
  for (const [x, z] of trees) colliders.push([x, z, 0.75]);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color(), KIN = [['#6f7d3a', [[0, 3.2, 0, 1.25], [0.95, 2.9, 0.3, 0.9], [-0.9, 2.95, 0.2, 0.95], [0.1, 4.2, -0.2, 0.95], [0, 3.0, -0.9, 0.85]], 190, 0.42], ['#b0813a', [[0, 3.0, 0, 1.2], [0.8, 3.3, 0.4, 0.8], [-0.8, 3.5, -0.2, 0.85], [0, 4.1, 0.1, 0.8]], 160, 0.4], ['#54683f', [[0, 1.6, 0, 0.62], [0, 2.5, 0, 0.66], [0, 3.5, 0, 0.6], [0, 4.5, 0, 0.48], [0, 5.4, 0, 0.3]], 190, 0.32], ['#b98a8c', [[0, 2.9, 0, 1.15], [0.9, 2.8, 0.2, 0.8], [-0.85, 3.0, 0.1, 0.8], [0.1, 3.7, -0.2, 0.75]], 160, 0.38]], kind = k => (k > 0.9 ? 3 : k > 0.72 ? 1 : k > 0.5 ? 2 : 0), inst = (g, mt2, n) => { const m = new T.InstancedMesh(g, mt2, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const trunk = inst(new T.CylinderGeometry(0.11, 0.23, 3.0, 9, 4), surf('bark', '#5c4632', { scale: 0.9, bump: 0.06 }), trees.length); { const p = trunk.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 1.4) * 0.09); if (y < -1.4) { p.setX(i, p.getX(i) * 1.25); p.setZ(i, p.getZ(i) * 1.25); } } trunk.geometry.computeVertexNormals(); }
  KIN.forEach(([c, blobs, n, sz], k) => { const list = trees.filter(t => kind(t[3]) === k); if (!list.length) return; const mt3 = leafMat(0.05); mt3.color.set('#ffffff'); const leaves = inst(canopy(blobs, n, sz, 31 + k), mt3, list.length); leaves.customDepthMaterial = leafDepth(); list.forEach(([x, z, s, r], i) => { e.set(0, r * 40, 0); q.setFromEuler(e); leaves.setMatrixAt(i, m4.compose(new T.Vector3(x, 0, z), q, new T.Vector3(s, s, s))); leaves.setColorAt(i, col.set(c).multiplyScalar(1.5 + ((r * 97) % 1) * 0.5)); }); });
  trees.forEach(([x, z, s, r], i) => { e.set(0, r * 40, 0); q.setFromEuler(e); trunk.setMatrixAt(i, m4.compose(R0.set(x, 1.5 * s, z), q, new T.Vector3(s, s, s))); });

  // grass and wildflowers
  const turf = grass({ n: phone ? 16000 : 52000, w: 44, d: 36, mask: mt, maskW: W, h: 0.26 }); scene.add(turf);
  const fl = new T.InstancedMesh(new T.IcosahedronGeometry(0.055, 1), surf('grain', '#ffffff', { roughness: 0.8 }), 320); let fi = 0; for (let i = 0; i < 4000 && fi < 320; i++) { const a = R() * 6.283, r = 9 + R() * 30, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!free(x, z, 0.5) || Math.sin(x * 0.4) + Math.cos(z * 0.5) < 0.3) continue; fl.setMatrixAt(fi, m4.compose(R0.set(x, 0.2 + R() * 0.12, z), q, new T.Vector3(1, 0.7, 1))); fl.setColorAt(fi++, col.set(['#e8ddc8', '#c9a24a', '#a8626a', '#8a7aa0', '#d8cfc0'][Math.floor(R() * 5)])); } fl.count = fi; scene.add(fl);

  // lamps, benches, park, boat, distance
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.283, x = Math.cos(a) * 9.6, z = Math.sin(a) * 9.6; scene.add(grp(cyl(0.05, 0.09, 2.7, M.iron(), x, 1.35, z, 10), cyl(0.16, 0.2, 0.2, M.iron(), x, 0.1, z, 10), cyl(0.13, 0.1, 0.36, lampMat, x, 2.88, z, 6), cone(0.22, 0.2, M.iron(), x, 3.15, z, 6), cyl(0.14, 0.1, 0.06, M.iron(), x, 2.68, z, 6))); colliders.push([x, z, 0.35]); }
  for (const [x, z, y] of [[-6.6, 6.2, 2.4], [6.6, 6.2, -2.4], [10, 22, -2.8], [16, 26, -2.5]]) { scene.add(at(rot(grp(...[0, 1, 2].map(i => box(1.9, 0.05, 0.16, M.wood('#7d5a3c'), 0, 0.46, -0.18 + i * 0.2, 0.01)), ...[0, 1].map(i => rot(box(1.9, 0.16, 0.05, M.wood('#7d5a3c'), 0, 0.66 + i * 0.2, -0.3 - i * 0.04, 0.01), -0.2)), ...[-0.8, 0.8].map(k => grp(box(0.06, 0.46, 0.5, M.iron(), k, 0.23, 0, 0.01), box(0.06, 0.5, 0.06, M.iron(), k, 0.7, -0.33, 0.01)))), 0, y, 0), x, 0, z)); colliders.push([x, z, 1.0]); }
  const post = (x, z) => cyl(0.06, 0.06, 2.4, M.wood('#6b4c30'), x, 1.2, z, 8);
  scene.add(at(rot(grp(post(-1.8, 0.6), post(-1.8, -0.6), post(1.8, 0.6), post(1.8, -0.6), rot(cyl(0.06, 0.06, 4, M.wood('#6b4c30'), 0, 2.4, 0, 10), 0, 0, Math.PI / 2), ...[-0.8, 0.8].map(x => grp(box(0.6, 0.05, 0.28, M.wood('#7d5a3c'), x, 0.6, 0), ...[-0.26, 0.26].map(k => cyl(0.012, 0.012, 1.8, '#8c7a5c', x + k, 1.5, 0, 5)))))), 22, 0, 23), at(rot(sc(FURN_MODEL.slide(), 1.3), 0, -0.7, 0), 17, 0, 17), at(sc(FURN_MODEL.toyball(), 0.6), 13, 0, 13));
  colliders.push([17, 17, 1.4], [22, 23, 2.1], [13, 13, 0.4]);
  const boat = grp(sc(ball(1, M.plank('#7d3f30'), 0, 0.1, 0), 2.3, 0.75, 0.85), box(3.6, 0.1, 1.2, M.plank('#8a6a48'), 0, 0.42, 0), cyl(0.06, 0.08, 4.6, M.wood('#5a4028'), 0.2, 2.6, 0, 8), ext('sail2', () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.5, 2, 0, 4); s.quadraticCurveTo(1.6, 2, 2.4, 0); s.closePath(); return s; }, 0.03, M.cloth('#d8ccb4'), 1.4, 2.7, 0, 0)); scene.add(boat);
  const hill = (x, z, r, h, c) => { const g = new T.SphereGeometry(1, 40, 18, 0, 6.283, 0, 1.57), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 3 + x) * 0.16 + Math.sin(a * 7 + z) * 0.08; p.setXYZ(i, p.getX(i) * k, p.getY(i) * (1 + Math.sin(p.getX(i) * 5 + x) * 0.12), p.getZ(i) * k); } g.computeVertexNormals(); const m = new T.Mesh(g, surf('earth', c, { scale: 0.05, bump: 0.6 })); m.scale.set(r, h, r * 0.7); m.position.set(x, -1.4, z); return m; };
  scene.add(hill(-150, -170, 80, 15, '#6f6a4a'), hill(-60, -205, 110, 22, '#666549'), hill(60, -200, 90, 17, '#6f6b4a'), hill(160, -150, 70, 12, '#756d4d'), hill(-205, -60, 60, 10, '#756d4d'), at(sc(grp(cyl(1.0, 1.5, 9, M.plaster('#e0d8c8'), 0, 4.5, 0), cyl(1.2, 1.2, 1.6, lampMat, 0, 9.8, 0), cone(1.6, 1.4, M.tiles('#8c3f30'), 0, 11.2, 0)), 0.8), 60, 3.4, -104), hill(60, -104, 18, 5.5, '#6b6446'));
  const birds = Array.from({ length: 7 }, (_, i) => { const g = grp(...[-1, 1].map(s => { const m = new T.Mesh(new T.PlaneGeometry(0.7, 0.16), new T.MeshBasicMaterial({ color: '#2b2422', side: T.DoubleSide })); m.position.x = s * 0.34; const k = grp(m); return k; })); g.userData = { a: i * 0.7, r: 30 + i * 4, h: 15 + (i % 3) * 2.5 }; scene.add(g); return g; });
  // dust in the light
  const dustN = phone ? 60 : 160, dp = new Float32Array(dustN * 3), ds = Array.from({ length: dustN }, () => [R() * 26 - 13, R() * 5, R() * 20 - 12, R() * 6]), dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); const dust = new T.Points(dg, new T.PointsMaterial({ color: '#ffd9a0', size: 0.045, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
  const rain = new Rain(); scene.add(rain.mesh);

  // townsfolk and visiting players' pets
  const walkers = [];
  function addWalker(d, info) {
    const p = new Pet(cleanPet(d), 1); if (p.size > 1.7) p.fit = p.fitTo = 1.7 / p.size; scene.add(p.root);
    const a = R() * 6.283; p.root.position.set(Math.cos(a) * 7, 0, Math.sin(a) * 7);
    const l = label(info.name, !info.folk), s = new T.Sprite(new T.SpriteMaterial({ map: l.t, depthTest: false, transparent: true, fog: false })); s.scale.set(0.3 * l.ratio, 0.3, 1); s.renderOrder = 5; scene.add(s);
    const w = { p, info, tag: s, goal: p.root.position.clone(), wait: R() * 3, sp: 0.9 + R() * 0.5, desc: JSON.stringify(d) }; p.root.userData.walker = w; walkers.push(w); return w;
  }
  const dropWalker = w => { scene.remove(w.p.root, w.tag); dispose(w.p.root); w.tag.material.map.dispose(); w.tag.material.dispose(); walkers.splice(walkers.indexOf(w), 1); };
  addWalker({ species: 'fox', stage: 4, wear: { neck: 'scarf', head: 'straw' }, look: freshLook('fox') }, { folk: true, id: 'f1', name: 'Marigold' });
  addWalker({ species: 'camel', stage: 3, wear: { neck: 'bandana' }, look: freshLook('camel') }, { folk: true, id: 'f2', name: 'Dumpling' });
  addWalker({ species: 'ferret', stage: 5, wear: { face: 'glasses' }, look: freshLook('ferret') }, { folk: true, id: 'f3', name: 'Professor Wriggle' });
  if (!phone) addWalker({ species: 'penguin', stage: 2, wear: {}, look: freshLook('penguin') }, { folk: true, id: 'f4', name: 'Pebbles' });
  function setVisitors(list) {
    for (const w of [...walkers]) if (!w.info.folk && !list.some(v => v.id === w.info.id)) dropWalker(w);
    for (const v of list.slice(0, phone ? 4 : 8)) { const w = walkers.find(x => x.info.id === v.id); if (w && (w.desc !== JSON.stringify(v.look) || w.info.name !== v.name)) { const at0 = w.p.root.position.clone(); dropWalker(w); addWalker(v.look, v).p.root.position.copy(at0); } else if (!w) addWalker(v.look, v); else w.info = v; }
  }
  function collide(v, r = 0.45) {
    for (const [x, z, cr] of colliders) { const dx = v.x - x, dz = v.z - z, d = Math.hypot(dx, dz), m = cr + r; if (d < m && d > 1e-4) { v.x = x + dx / d * m; v.z = z + dz / d * m; } }
    const d = Math.hypot(v.x, v.z); if (d > EDGE) { v.x *= EDGE / d; v.z *= EDGE / d; }
  }
  let time = 0, envK = '';
  function update(dt) {
    time += dt; setHome();
    const wet = app.rain, dayN = app.dayShown ?? app.day, o = skyAt(dayN, wet), k = `${Math.round(dayN * 60)}/${Math.round(wet * 4)}`; const dim = app.dim || 0; if (dim > 0.005) { for (const c of ['z', 'h', 'f']) o[c].multiplyScalar(1 - dim * 0.86); o.p *= 1 - dim * 0.9; o.a *= 1 - dim * 0.72; o.lamp += dim * 0.8; } app.sky.set(o); U.wet.value = wet; U.sunCol.value.copy(o.s).multiplyScalar(Math.min(1, o.p / 4));
    U.sun.value.set(-0.78, o.e, 0.5).normalize(); scene.fog.color.copy(o.f); scene.fog.near = 50 - wet * 26; scene.fog.far = 330 - wet * 190;
    if (k !== envK) { envK = k; scene.environment = app.sky.env(k); } scene.environmentIntensity = o.a;
    sun.intensity = o.p; sun.color.copy(o.s); winMat.emissiveIntensity = 0.5 + o.lamp * 0.75; lampMat.emissiveIntensity = 0.35 + o.lamp * 1.6; for (const l of night) l.intensity = Math.max(0, o.lamp - 0.7) * 16;
    const p = app.pet ? app.pet.root.position : R0.set(0, 0, 0); sun.target.position.set(p.x, 0, p.z - 5); sun.position.copy(sun.target.position).addScaledVector(U.sun.value, 46); app.sky.mesh.position.set(p.x, 0, p.z); turf.userData.follow(p.x, p.z - 8);
    drops.forEach(([a, ph, v], n) => { const t = (time * 0.75 + ph) % 1, up = n < 90, rr = up ? 0.95 + t * 0.75 * v : t * 0.7 * v, y = up ? 1.9 + t * 0.15 - t * t * 1.7 : 2.75 + t * 1.3 * v - t * t * 2.4; m4.makeScale(0.022, up ? 0.06 : 0.035, 0.022); m4.setPosition(Math.cos(a) * rr, Math.max(0.64, y), Math.sin(a) * rr); dropI.setMatrixAt(n, m4); }); dropI.instanceMatrix.needsUpdate = true;
    boat.position.set(Math.cos(time * 0.02 + 4) * 72, -0.9 + Math.sin(time * 0.8) * 0.1, Math.sin(time * 0.02 + 4) * 72); boat.rotation.set(Math.sin(time * 0.7) * 0.04, -time * 0.02 - 4 - Math.PI / 2, Math.sin(time * 0.9) * 0.03);
    for (const b of birds) { const u = b.userData, a = u.a + time * 0.09; b.position.set(Math.cos(a) * u.r, u.h + Math.sin(time * 0.5 + u.a) * 1.2, Math.sin(a) * u.r - 12); b.rotation.y = -a; const f = Math.sin(time * 5 + u.a * 9) * 0.45; b.children[0].rotation.z = -f; b.children[1].rotation.z = f; }
    ds.forEach((s, i) => { dp[i * 3] = p.x + ((s[0] + time * 0.16 + 13) % 26) - 13 + Math.sin(time * 0.4 + s[3]) * 0.3; dp[i * 3 + 1] = s[1] + Math.sin(time * 0.5 + s[3]) * 0.4 + 0.3; dp[i * 3 + 2] = p.z + s[2] + Math.cos(time * 0.3 + s[3]) * 0.3; }); dg.attributes.position.needsUpdate = true; dust.material.opacity = 0.5 * (1 - wet) * Math.min(1, o.p / 3);
    rain.update(dt, p, wet); if (trader) trader.update(dt);
    for (const w of walkers) {
      const pos = w.p.root.position, dx = w.goal.x - pos.x, dz = w.goal.z - pos.z, d = Math.hypot(dx, dz);
      if (w.hold > 0) { w.hold -= dt; w.p.speed = 0; } else if (d < 0.3) { w.wait -= dt; w.p.speed = damp(w.p.speed, 0, 6, dt); w.p.pose = w.sits && w.wait > 1 ? 'sit' : 'stand'; if (w.wait < 0) { const an = Math.random() * 6.283, r = 5 + Math.random() * 13; w.goal.set(Math.cos(an) * r, 0, Math.sin(an) * r); collide(w.goal, 1); w.wait = 3 + Math.random() * 7; w.sits = Math.random() < 0.5; } }
      else { w.p.pose = 'stand'; const st2 = Math.min(d, w.sp * dt * (1 - w.p.sit)); pos.x += dx / d * st2; pos.z += dz / d * st2; const bx = pos.x, bz = pos.z; collide(pos); if (Math.hypot(pos.x - bx, pos.z - bz) > st2 * 0.7) w.goal.copy(pos); w.p.speed = damp(w.p.speed, w.sp * 1.5, 4, dt); const yaw = Math.atan2(dx, dz); let dy = yaw - w.p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); w.p.root.rotation.y += dy * Math.min(1, dt * 4); }
      w.p.root.visible = w.tag.visible = !(app.act && !app.act.game && pos.distanceTo(p) < 6.5); w.p.update(dt); w.tag.position.set(pos.x, 1.45 * w.p.size + 0.22, pos.z);
    }
  }
  // how far the camera can see from the pet before a building is in the way (1 = all the way)
  function sight(a, b) { let t = 1; for (const [x, z, r] of colliders) { if (r !== 4.3 && r !== 1.75) continue; const R = r + 0.5, dx = b.x - a.x, dz = b.z - a.z, fx = a.x - x, fz = a.z - z, A = dx * dx + dz * dz, B2 = 2 * (fx * dx + fz * dz), C2 = fx * fx + fz * fz - R * R; if (C2 < 0) continue; const D = B2 * B2 - 4 * A * C2; if (D <= 0) continue; const h = (-B2 - Math.sqrt(D)) / (2 * A); if (h > 0 && h < t) t = Math.max(0.3, h); } return t; }
  return { key: 'town', scene, walk: true, sight, spots, hit, walkers, setVisitors, collide, update, sun, spawn: new T.Vector3(0, 0, 6.6) };
}
