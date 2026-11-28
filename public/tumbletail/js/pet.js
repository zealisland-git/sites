// The pet: a skinned body with strand fur, real eyes, and natural movement.
import T from './three.js';
import { SPECIES, PATTERNS, STYLES, WEAR } from './data.js';
import { ball, cyl, cone, tor, cap, box, tube, star, heart, crescent, grp, at, rot, sc, ring, mat, glow, damp, dispose, canvasTex, rng } from './build.js';
import { U, NOISE, surf, mute, phone } from './gfx.js';
import { body, furGeo, surfacePoint, project, sdf } from './anatomy.js';

const SIZE = [0.78, 0.9, 1.0, 1.08, 1.16];
export const freshLook = species => { const s = SPECIES[species]; return { fur: s.fur, belly: s.belly, accent: s.accent, eyes: s.eyes, pattern: 'none', style: 'none' }; };
const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);

// Make any pet description safe to draw (also used for other players' pets).
export function cleanPet(d) {
  const species = Object.hasOwn(SPECIES, d && d.species) ? d.species : 'dog';
  const base = freshLook(species), l = (d && d.look) || {}, w = (d && d.wear) || {}, wear = {};
  for (const s of ['head', 'face', 'neck', 'body', 'back']) if (Object.hasOwn(WEAR, w[s]) && WEAR[w[s]].slot === s) wear[s] = w[s];
  return {
    species, wear,
    stage: Math.max(1, Math.min(5, Math.round(+d.stage || 1))),
    path: ['sun', 'moon', 'blossom'].includes(d.path) ? d.path : null,
    look: {
      fur: hex(l.fur, base.fur), belly: hex(l.belly, base.belly), accent: hex(l.accent, base.accent), eyes: hex(l.eyes, base.eyes),
      pattern: Object.hasOwn(PATTERNS, l.pattern) ? l.pattern : 'none', style: Object.hasOwn(STYLES, l.style) ? l.style : 'none',
    },
  };
}

// ---- things to wear --------------------------------------------------------------
const INK = '#26222a', GOLD = () => surf('grain', '#c9973f', { metalness: 0.9, roughness: 0.32, bump: 0.004 }), LEATHER = c => surf('grain', c, { roughness: 0.55, bump: 0.02, scale: 2 }), CLOTH = (c, k = 'fabric') => surf(k, c, { roughness: 0.95, scale: 3, bump: 0.01 });
export const WEAR_MODEL = {
  party: () => grp(cone(0.2, 0.46, surf('grain', '#2f7288', { roughness: 0.5 }), 0, 0.2, 0), ...[0.05, 0.16, 0.27].map(y => tor(0.2 - y * 0.42, 0.012, GOLD(), 0, y, 0).rotateX(Math.PI / 2)), ball(0.055, CLOTH('#d9b25a'), 0, 0.44, 0)),
  straw: () => grp(cyl(0.46, 0.48, 0.025, CLOTH('#c9a862'), 0, 0, 0), ball(0.27, CLOTH('#c4a05a'), 0, 0.0, 0, 1, 0.82, 1), tor(0.272, 0.03, CLOTH('#5a2f2a'), 0, 0.06, 0).rotateX(Math.PI / 2)),
  beanie: () => grp(ball(0.36, CLOTH('#3c5568', 'knit'), 0, -0.05, 0, 1, 0.88, 1), tor(0.345, 0.055, CLOTH('#4b6579', 'knit'), 0, -0.02, 0).rotateX(Math.PI / 2)),
  flowers: () => grp(tor(0.36, 0.022, surf('bark', '#5a6b3c'), 0, 0, 0).rotateX(Math.PI / 2), ...ring(11, (a, i) => at(flower(['#c98a94', '#e6d8b0', '#f1ece2', '#8d7aa6'][i % 4], 0.06 + (i % 3) * 0.01), Math.cos(a) * 0.36, 0.03, Math.sin(a) * 0.36)), ...ring(16, a => rot(ball(0.05, '#6b7d45', Math.cos(a + 0.2) * 0.38, 0, Math.sin(a + 0.2) * 0.38, 1.6, 0.2, 0.7), 0.3, -a, 0))),
  chef: () => grp(cyl(0.26, 0.24, 0.22, CLOTH('#f1ede4'), 0, 0.06, 0), ball(0.21, CLOTH('#f1ede4'), -0.12, 0.24, 0.04, 1, 0.8, 1), ball(0.21, CLOTH('#f1ede4'), 0.13, 0.25, 0.02, 1, 0.8, 1), ball(0.2, CLOTH('#f1ede4'), 0, 0.27, -0.1, 1, 0.8, 1), ball(0.18, CLOTH('#f1ede4'), 0, 0.26, 0.14, 1, 0.8, 1)),
  tophat: () => grp(cyl(0.42, 0.42, 0.025, CLOTH('#1d1b20'), 0, 0, 0), cyl(0.27, 0.24, 0.42, CLOTH('#1d1b20'), 0, 0.22, 0), cyl(0.257, 0.25, 0.09, CLOTH('#5b1f30'), 0, 0.07, 0)),
  phones: () => grp(tor(0.5, 0.025, surf('grain', '#2a2a2e', { roughness: 0.35, metalness: 0.6 }), 0, -0.42, 0, Math.PI), ...[-1, 1].map(s => grp(ball(0.15, LEATHER('#2b2a2c'), s * 0.5, -0.44, 0, 0.5, 1, 0.9), rot(cyl(0.12, 0.12, 0.03, surf('grain', '#8e9196', { metalness: 0.9, roughness: 0.3 }), s * 0.58, -0.44, 0), 0, 0, Math.PI / 2)))),
  wizard: () => grp(cyl(0.48, 0.5, 0.025, CLOTH('#272a4d'), 0, 0, 0), rot(cone(0.29, 0.62, CLOTH('#272a4d'), 0, 0.3, -0.03), -0.12), tor(0.272, 0.026, GOLD(), 0, 0.05, 0).rotateX(Math.PI / 2)),
  crown: () => grp(cyl(0.27, 0.25, 0.12, GOLD(), 0, 0.04, 0, 32, true), tor(0.26, 0.022, GOLD(), 0, -0.02, 0).rotateX(Math.PI / 2), ...ring(8, a => cone(0.055, 0.16, GOLD(), Math.cos(a) * 0.255, 0.16, Math.sin(a) * 0.255)), ...ring(8, (a, i) => ball(0.028, mat(['#8c1d35', '#1f4f8c', '#1f6b48'][i % 3], { roughness: 0.08 }), Math.cos(a) * 0.272, 0.04, Math.sin(a) * 0.272))),
  glasses: () => grp(...[-1, 1].map(s => grp(tor(0.14, 0.014, GOLD(), s * 0.2, 0, 0), rot(cyl(0.012, 0.012, 0.42, GOLD(), s * 0.36, 0.02, -0.2, 8), Math.PI / 2, 0, s * -0.15))), box(0.12, 0.014, 0.014, GOLD(), 0, 0.02, 0, 0.005)),
  shades: () => grp(...[-1, 1].map(s => grp(ball(0.16, mat('#120f14', { roughness: 0.06, metalness: 0.4 }), s * 0.2, -0.01, 0, 1.05, 0.8, 0.14), rot(cyl(0.014, 0.014, 0.44, '#16131a', s * 0.37, 0.05, -0.2, 8), Math.PI / 2, 0, s * -0.15))), box(0.18, 0.025, 0.03, '#16131a', 0, 0.07, 0, 0.01)),
  starry: () => grp(...[-1, 1].map(s => at(star(0.19, 0.02, GOLD()), s * 0.21, 0, 0)), ...[-1, 1].map(s => at(star(0.14, 0.03, mat('#3a1d2c', { roughness: 0.06 })), s * 0.21, 0, 0.01)), box(0.1, 0.02, 0.02, GOLD(), 0, 0, 0, 0.005)),
  bandana: () => grp(rot(tor(0.36, 0.05, CLOTH('#8e2b2b'), 0, 0, 0), Math.PI / 2 - 0.35), rot(sc(cone(0.24, 0.3, CLOTH('#8e2b2b'), 0, -0.17, 0.31, 3), 1, 1, 0.3), 0.3, 0, Math.PI)),
  bowtie: () => grp(rot(tor(0.36, 0.022, CLOTH('#1f2c44'), 0, 0, 0), Math.PI / 2 - 0.35), ...[-1, 1].map(s => rot(cone(0.1, 0.2, CLOTH('#27395a'), s * 0.12, -0.12, 0.38), 0, 0, s * Math.PI / 2)), box(0.06, 0.08, 0.06, CLOTH('#1f2c44'), 0, -0.12, 0.4, 0.02)),
  bell: () => grp(rot(tor(0.36, 0.036, LEATHER('#5a2a22'), 0, 0, 0), Math.PI / 2 - 0.35), ball(0.075, GOLD(), 0, -0.17, 0.39), box(0.1, 0.012, 0.04, INK, 0, -0.19, 0.44, 0.005)),
  scarf: () => grp(rot(tor(0.37, 0.085, CLOTH('#8a5a36', 'knit'), 0, 0, 0), Math.PI / 2 - 0.3), rot(box(0.16, 0.42, 0.05, CLOTH('#8a5a36', 'knit'), 0.17, -0.24, 0.38), -0.12, 0, 0.12)),
  pearls: () => grp(...ring(26, a => ball(0.036, mat('#efe6da', { roughness: 0.18 }), Math.cos(a) * 0.37, Math.sin(a) * -0.12, Math.sin(a) * 0.37 + 0.02))),
  balloon: () => grp(tube([[0, 0, 0], [0.05, 0.4, -0.1], [0, 0.95, -0.15]], 0.006, '#d8d2c6', 'bstr'), ball(0.27, mat('#8c2432', { roughness: 0.18 }), 0, 1.25, -0.15, 1, 1.18, 1), cone(0.035, 0.06, '#7a1f2b', 0, 0.94, -0.15)),
  pack: () => grp(box(0.46, 0.42, 0.24, LEATHER('#5c4630'), 0, 0.14, -0.06, 0.09), box(0.34, 0.2, 0.1, LEATHER('#6d5439'), 0, 0.08, -0.2, 0.04), box(0.48, 0.16, 0.27, LEATHER('#4b3826'), 0, 0.27, -0.06, 0.06), ...[-0.1, 0.1].map(x => box(0.04, 0.1, 0.02, GOLD(), x, 0.18, -0.21, 0.01))),
  cape: () => { const g = new T.PlaneGeometry(0.95, 1.05, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (0.52 - y); p.setXYZ(i, x * (0.62 + t * 0.5), -t * 0.3 - x * x * t * 0.5, -t * 0.82 + Math.sin(x * 16) * 0.035 * t); } g.computeVertexNormals(); const m = new T.Mesh(g, surf('fabric', '#6e1f28', { side: T.DoubleSide, scale: 3, bump: 0.01 })); m.castShadow = m.receiveShadow = true; m.position.set(0, 0.08, 0.26); return grp(m, ball(0.045, GOLD(), 0, 0.02, 0.3)); },
  bwings: () => { const g = grp(petalWing(-1, '#b8702e', '#2a1a14', 0.62), petalWing(1, '#b8702e', '#2a1a14', 0.62)); g.userData.flap = true; return g; },
};
const CLOTHES = { tee: ['#d9d3c6', '#2c4668', 1, 0.95], sweater: ['#6f2f38', '#d8c9b2', 2, 0.97], raincoat: ['#c99a24', '#8a6612', 3, 0.28], pajamas: ['#2b3150', '#d9c27a', 4, 0.9], tutu: ['#b98a96', '#d9b5bd', 5, 0.6] };
function flower(c, r) { return grp(...ring(6, (a, i) => rot(ball(r * 0.6, c, Math.cos(a) * r * 0.7, 0.01 + (i % 2) * 0.01, Math.sin(a) * r * 0.7, 1, 0.28, 0.75), 0, -a, 0.25)), ball(r * 0.3, '#b8862f', 0, 0.02, 0)); }

// thin wings: a leaf outline with veins drawn on
const wingTex = new Map();
function petalWing(s, a, b, k) {
  const key = a + b; if (!wingTex.has(key)) wingTex.set(key, canvasTex(256, 256, c => { const path = () => { c.beginPath(); c.moveTo(10, 150); c.bezierCurveTo(30, 40, 150, -10, 240, 30); c.bezierCurveTo(250, 90, 200, 130, 150, 140); c.bezierCurveTo(210, 160, 200, 230, 130, 248); c.bezierCurveTo(80, 240, 30, 200, 10, 150); }; path(); const g = c.createRadialGradient(20, 150, 20, 60, 130, 220); g.addColorStop(0, b); g.addColorStop(0.35, a); g.addColorStop(0.8, a); g.addColorStop(1, b); c.fillStyle = g; c.fill(); c.save(); path(); c.clip(); c.strokeStyle = b; c.lineWidth = 2.5; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(10, 150); c.quadraticCurveTo(90, 120 + (i - 7) * 8, 250, -20 + i * 22); c.stroke(); } c.lineWidth = 12; path(); c.stroke(); c.fillStyle = 'rgba(255,245,220,.85)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(236 - i * 2, 36 + i * 17, 3.4, 0, 7); c.fill(); } c.restore(); }));
  const g = new T.PlaneGeometry(1, 1, 8, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.5, y = p.getY(i); p.setXYZ(i, s * x, y + 0.1, Math.sin(x * 2.2) * 0.1); } g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: wingTex.get(key), alphaTest: 0.4, side: T.DoubleSide, roughness: 0.6, emissive: a, emissiveIntensity: 0.06 })); m.scale.setScalar(k); m.castShadow = true; return grp(m);
}
// feathered wing: rows of overlapping quills
function featherWing(s, c1, c2, k, glowC) {
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.1, 0.18, 0.11, 0.62, 0, 1); sh.bezierCurveTo(-0.09, 0.62, -0.09, 0.18, 0, 0);
  const fg = new T.ShapeGeometry(sh, 5), p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(p.getX(i)) * 0.35 - p.getY(i) ** 2 * 0.06); fg.computeVertexNormals();
  const rows = [[13, 0.88, 0.0, c2], [13, 0.6, 0.02, c1], [12, 0.4, 0.04, c1], [11, 0.26, 0.06, c2]], n = rows.reduce((a, r) => a + r[0], 0), m = new T.InstancedMesh(fg, surf('fabric', '#ffffff', { side: T.DoubleSide, scale: 4, bump: 0.01, roughness: 0.7, ...(glowC ? { emissive: glowC, emissiveIntensity: 0.25 } : {}) }), n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), col = new T.Color(), R = rng(9); let j = 0;
  for (const [num, L, z, c] of rows) for (let i = 0; i < num; i++) { const t = i / (num - 1), x = 0.02 + t * 0.76, y = 0.14 + Math.sin(0.25 + t * 2.1) * 0.25; E.set(0.1, 0, -s * (2.75 - t * 1.15) + (R() - 0.5) * 0.06); Q.setFromEuler(E); M.compose(new T.Vector3(s * x, y, z), Q, new T.Vector3(L * 0.95, L * (0.72 + t * 0.5), L)); m.setMatrixAt(j, M); m.setColorAt(j++, col.set(c).multiplyScalar(0.85 + R() * 0.3)); }
  m.castShadow = m.receiveShadow = true; const arm = tube([[0, 0.1, 0.05], [s * 0.2, 0.3, 0.06], [s * 0.48, 0.4, 0.05], [s * 0.8, 0.28, 0.03]], 0.034, surf('fabric', c1, { scale: 4 }), 'arm' + s + c1); const g = grp(m, arm); g.scale.setScalar(k); return g;
}

// ---- fur shader ----------------------------------------------------------------------
const PAT = { none: 0, patch: 1, spots: 2, stripes: 3, socks: 4, mask: 5 }, STY = { none: 0, poof: 1, swoop: 2, mohawk: 3, curls: 4 }, PTH = { sun: 1, moon: 2, blossom: 3 };
function furMaterial(u, scales) {
  const m = new T.MeshStandardMaterial({ roughness: scales ? 0.5 : 0.82, envMapIntensity: 0.9 }); m.alphaToCoverage = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aM; attribute vec3 aN; attribute float aS; uniform float uLen, uTime, uMove, uWetFur; uniform vec4 uCloth; uniform int uStyle, uPath; uniform vec3 uHead; uniform float uH, uGlowK; varying vec3 vR; varying vec4 vM; varying vec3 vQ; varying float vS; ${NOISE}`)
      .replace('#include <begin_vertex>', `
      float ln = uLen * aM.w; vec3 hq = (position - uHead) / uH;
      if (uCloth.w > .5 && aN.z > .4 && position.z > uCloth.x - .02 && position.z < uCloth.y + .02) ln *= .12;
      if (uStyle == 1) ln *= 1. + aM.z * 3.4; if (uStyle == 2) ln *= 1. + aM.z * 2.6; if (uStyle == 3) ln *= 1. + aM.z * smoothstep(.22, .05, abs(hq.x)) * 5.; if (uStyle == 4) ln *= 1. + aM.z * 2.2;
      if (uPath == 1) ln *= 1. + aN.y * 1.35 * uGlowK;
      ln *= 1. - uWetFur * .55;
      vec3 comb = vec3(0., -.5, -.95); if (uStyle == 2) comb = mix(comb, vec3(1.3, .3, .5), aM.z); if (uStyle == 1 || uStyle == 3) comb = mix(comb, vec3(0., .9, 0.), aM.z); if (uPath == 1) comb = mix(comb, vec3(hq.x * .5, -.2, -.5), aN.y * .5);
      comb.y -= uWetFur * .8; comb -= normal * dot(comb, normal);
      vec3 sway = vec3(sin(uTime * 1.7 + position.z * 5. + position.y * 3.), 0., cos(uTime * 1.3 + position.x * 6.)) * .1 * (1. + uMove);
      vec3 clump = (vec3(vn(position * 21.), vn(position * 21. + 4.), vn(position * 21. + 8.)) - .5) * .9; if (uStyle == 4) clump += vec3(sin(position.x * 90.), cos(position.y * 80.), sin(position.z * 90.)) * aM.z * .6;
      vec3 transformed = position + (normal * aS * (1. - .18 * aS) + (comb * 1.15 + sway + clump - normal * dot(clump, normal)) * aS * aS) * ln;
      vR = position; vM = aM; vQ = aN; vS = aS;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uFur, uBelly, uAcc, uPink, uEyeR, uHead, uSunCol; uniform float uDens, uLen, uMud, uWetFur, uTime, uH, uLeg, uGlowK; uniform int uPat, uPath, uStyle; varying vec3 vR; varying vec4 vM; varying vec3 vQ; varying float vS; ${NOISE}`)
      .replace('#include <map_fragment>', `
      float hs = 0.; ${scales ? `
      vec3 sp = vR * 24.; sp.y += floor(sp.z) * .5; vec3 si = floor(sp), sf = fract(sp) - .5; float sedge = length(sf.yz); hs = h31(si);` : `
      vec3 cp = vR * uDens + (vec3(vn(vR * 30.), vn(vR * 30. + 5.), vn(vR * 30. + 9.)) - .5) * 2.2; vec3 ci = floor(cp), cf = fract(cp) - .5; hs = h31(ci + 3.); float rr = length(cf - (h33(ci) - .5) * .6);
      if (vS > 0.) { if (vM.w < .02) discard; float tp = .42 + .58 * hs; if (vS > tp || rr > .6 * (1. - .7 * vS / tp) + .06) discard; }`}
      vec3 fc = mix(uFur, uBelly, vM.x); float ac = vM.y; vec3 hq = (vR - uHead) / uH; float pn = vn(vR * 9.) + .5 * vn(vR * 19.);
      if (uPat == 1) ac = max(ac, smoothstep(.62, .5, length((hq - uEyeR) * vec3(1., .9, .7)) + (pn - .75) * .12));
      if (uPat == 2) { float sn = vn(vR * 6.2 + 4.); ac = max(ac, smoothstep(.62, .68, sn)); }
      if (uPat == 3) { float st = sin(vR.z * 30. + (vn(vR * 6.) - .5) * 5. + abs(vR.x) * 6.); float hd = sin(hq.x * 13. + (pn - .7) * 2.); ac = max(ac, smoothstep(.25, .6, length(hq) < 1.25 ? hd * step(.25, hq.y) : st) * (1. - vM.x) * .9); }
      if (uPat == 4) ac = max(ac, smoothstep(uLeg * .5, uLeg * .4, vR.y + (pn - .7) * .05));
      if (uPat == 5) ac = max(ac, smoothstep(.12, .04, abs(hq.y - .12 + (pn - .7) * .1)) * step(.1, hq.z) * step(length(hq), 1.6));
      if (uStyle > 0) ac = max(ac, vM.z * .8);
      fc = mix(fc, uAcc, clamp(ac, 0., 1.)); fc = mix(fc, uPink, vQ.x * .85);
      fc *= .84 + .32 * vn(vR * 5.) * (1. - vQ.x); fc = mix(fc, fc * fc * 1.15, .25 * vn(vR * 13.));
      float md = smoothstep(.62 - uMud * .34, .7 - uMud * .3, vn(vR * 7. + 9.) * .6 + vn(vR * 17.) * .4) * step(.02, uMud); fc = mix(fc, vec3(.11, .075, .045), md * .88);
      fc *= 1. - uWetFur * .42;
      ${scales ? 'fc *= mix(1.12, .55, smoothstep(.3, .62, sedge)) * (.8 + .4 * hs);' : 'fc *= mix(mix(.92, .46, smoothstep(.06, .6, vM.w)), 1.08, pow(vS, .65)) * (.8 + .4 * hs) * (.9 + .2 * vn(vR * 260.));'}
      diffuseColor.rgb = fc;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .3, uWetFur * .8); ${scales ? 'roughnessFactor = mix(.32, .7, smoothstep(.3, .6, sedge));' : ''}`)
      .replace('#include <opaque_fragment>', `
      { float fr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6); outgoingLight += fc * uSunCol * fr * ${scales ? '.25' : '(.25 + .75 * vS)'} * .9; }
      if (uPath == 1) outgoingLight += vec3(1., .55, .16) * vQ.y * pow(max(vS, ${scales ? '.6' : '0.'}), 3.) * .5 * uGlowK;
      if (uPath == 2) { vec3 sp2 = vR * 30.; float tw = step(.965, h31(floor(sp2))) * smoothstep(.3, .05, length(fract(sp2) - .5)); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.34, .42, .95), .75 * smoothstep(.0, .8, vR.y * .8 - vM.x)); outgoingLight += vec3(.75, .82, 1.) * tw * (1.4 + sin(uTime * 2. + hs * 40.)) * uGlowK * 1.3; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fur' + !!scales; return m;
}
// fitted clothes: the body's own skin, pushed out and cut to a hem
function clothGeo(b) {
  if (b.cloth) return b.cloth;
  const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'aN', 'skinIndex', 'skinWeight']) g.setAttribute(k, b.g.attributes[k]);
  const N = b.g.attributes.aN.array, P = b.g.attributes.position.array, I = b.g.index.array, o = [], A = b.A; for (let i = 0; i < I.length; i += 3) if ([0, 1, 2].every(k => N[I[i + k] * 3 + 2] > 0.3 && P[I[i + k] * 3 + 2] > A.hz - 0.1)) o.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(o); g.userData.shared = true; return (b.cloth = g);
}
function clothMaterial(u, rough) {
  const m = new T.MeshStandardMaterial({ roughness: rough, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aN; uniform float uOff; varying vec3 vR; varying vec3 vRn; varying float vLegp;').replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOff; vR = position; vRn = normal; vLegp = aN.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec4 uCloth; uniform vec3 uC1, uC2; uniform int uKind; uniform float uLeg; varying vec3 vR; varying vec3 vRn; varying float vLegp; ${NOISE}`)
      .replace('#include <map_fragment>', `if (vR.z < uCloth.x || vR.z > uCloth.y || vR.y < uCloth.z) discard; float e1 = min(min(vR.z - uCloth.x, uCloth.y - vR.z), vR.y - uCloth.z);
      vec3 cc = uC1; float ang = atan(vRn.x, vRn.y); float wv = 1.;
      if (uKind == 1) cc = mix(uC1, uC2, step(.5, fract(vR.z * 9.))); if (uKind == 2) { vec2 kq = vec2(ang * 11., vR.z * 26. + abs(fract(ang * 11.) - .5) * .9); wv = .7 + .3 * sin(kq.y * 6.283); cc = mix(uC1, uC2, step(abs(fract(vR.z * 3.2) - .5), .06)); }
      if (uKind == 4) { vec3 dp = vR * 11.; cc = mix(uC1, uC2, step(.8, h31(floor(dp))) * smoothstep(.2, .14, length(fract(dp) - .5))); }
      float fine = uKind == 3 ? 1. : .86 + .14 * sin(vR.z * 520.) * sin(ang * 130.); cc *= wv * fine * (.88 + .24 * vn(vR * 9.)); if (e1 < .022) cc = mix(uC2, uC1, .35) * .8; float sH = vn(vR * vec3(7., 11., 9.)) + wv * .12; diffuseColor.rgb = cc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec2 dh = vec2(dFdx(sH), dFdy(sH)) * .03; vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`);
  };
  m.customProgramCacheKey = () => 'cloth'; return m;
}
const irisTex = new Map();
function iris(color, kind) {
  const k = color + kind; if (irisTex.has(k)) return irisTex.get(k);
  const t = canvasTex(256, 128, (c, w, h) => { // the front of the eye is the middle of the texture
    c.fillStyle = '#e9e0d6'; c.fillRect(0, 0, w, h); const base = new T.Color(color), css = (m, l) => '#' + base.clone().lerp(new T.Color(l), m).getHexString(); c.save(); c.translate(w / 2, h / 2); const R = 43;
    c.fillStyle = '#14100e'; c.beginPath(); c.arc(0, 0, R + 4, 0, 7); c.fill(); const g = c.createRadialGradient(0, 0, 6, 0, 0, R); g.addColorStop(0, css(0.5, '#e8c98a')); g.addColorStop(0.55, css(0.18, '#d9a860')); g.addColorStop(0.85, css(0.25, '#000000')); g.addColorStop(1, '#17110d'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    const Rn = rng(5); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + Rn() * 0.05; c.strokeStyle = Rn() > 0.5 ? 'rgba(255,225,170,.22)' : 'rgba(20,10,5,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a) * (R - 3 - Rn() * 8), Math.sin(a) * (R - 3 - Rn() * 8)); c.stroke(); }
    c.fillStyle = '#060405'; c.beginPath(); if (kind === 'slit') c.ellipse(0, 0, 11, 27, 0, 0, 7); else c.arc(0, 0, 20, 0, 7); c.fill(); c.restore();
  });
  irisTex.set(k, t); return t;
}
const C = c => new T.Color(c), PROXY = new T.SphereGeometry(1, 10, 8), PROXYM = new T.MeshBasicMaterial(); PROXY.userData.shared = PROXYM.userData.shared = true;

// where each slot sits when shown on its own (for shop pictures)
export function wearThumb(id) {
  if (CLOTHES[id]) { const p = new Pet(cleanPet({ species: 'dog', stage: 5, wear: { body: id }, look: { ...freshLook('dog'), fur: '#b9a68c', belly: '#c9bba4', accent: '#a8967c' } }), 1); p.bare(); p.update(0.001); return rot(p.root, 0, -0.75, 0); }
  return rot(grp(WEAR_MODEL[id]()), WEAR[id].slot === 'neck' ? 0.35 : 0.12, WEAR[id].slot === 'back' ? Math.PI + 0.5 : -0.5, 0);
}

export class Pet {
  constructor(d, lod = 0) {
    this.root = new T.Group(); this.lod = lod;
    this.t = Math.random() * 10; this.speed = 0; this.sit = 0; this.lie = 0; this.pose = 'stand'; this.ph = Math.random() * 6;
    this.joy = 0; this.sad = 0; this.blink = 1 + Math.random() * 3; this.hop = 0; this.chew = 0; this.look = 0; this.lookTo = 0; this.nod = 0; this.nodTo = 0; this.spin = 0; this.shake = 0; this.lean = 0; this.mud = 0; this.wet = 0; this.drowsy = 0; this.earT = 0;
    this.set(d);
  }
  set(d) { this.d = d; this.build(); }
  get size() { return SIZE[this.d.stage - 1]; }

  build() {
    if (this.bob) { dispose(this.bob); this.skel.dispose(); this.root.remove(this.bob); }
    const d = this.d, sp = d.species, Lk = d.look, W = d.wear || {}, b = this.b = body(sp, d.stage, this.lod), A = b.A, bob = this.bob = new T.Group(); this.root.add(bob);
    this.A = A; this.bones = {}; const list = A.B.map(q => { const n = new T.Bone(); this.bones[q.n] = n; return n; });
    A.B.forEach((q, i) => { const par = q.par && A.B.find(x => x.n === q.par); list[i].position.set(q.p[0] - (par ? par.p[0] : 0), q.p[1] - (par ? par.p[1] : 0), q.p[2] - (par ? par.p[2] : 0)); list[i].userData.rest = list[i].position.clone(); (par ? this.bones[q.par] : bob).add(list[i]); });
    bob.updateMatrixWorld(true); this.skel = new T.Skeleton(list, A.B.map(q => new T.Matrix4().makeTranslation(-q.p[0], -q.p[1], -q.p[2])));
    const scales = sp === 'dragon', clothOn = !!CLOTHES[W.body], cl = new T.Vector4(A.hz + (W.body === 'tutu' ? A.BL * 0.3 : A.BL * 0.12), A.cz + A.cr * 0.62, A.leg * 0.72, clothOn ? 1 : 0), pathK = d.stage === 5 ? 1 : 0.65;
    const eR = b.eyes[1].p; this.u = { uFur: { value: C(Lk.fur) }, uBelly: { value: C(Lk.belly) }, uAcc: { value: C(Lk.accent) }, uPink: { value: C(sp === 'dragon' ? Lk.belly : '#d8b0a4') }, uLen: { value: A.fur }, uTime: U.time, uMove: { value: 0 }, uCloth: { value: cl }, uStyle: { value: W.head && !['phones', 'flowers', 'crown'].includes(W.head) ? 0 : STY[Lk.style] || 0 }, uPath: { value: d.stage >= 4 && d.path ? PTH[d.path] : 0 }, uHead: { value: new T.Vector3(...A.hd) }, uH: { value: A.H }, uDens: { value: this.lod ? 120 : 185 }, uMud: { value: 0 }, uWetFur: { value: 0 }, uLeg: { value: A.leg }, uPat: { value: PAT[Lk.pattern] || 0 }, uEyeR: { value: new T.Vector3((eR[0] - A.hd[0]) / A.H, (eR[1] - A.hd[1]) / A.H, (eR[2] - A.hd[2]) / A.H) }, uSunCol: U.sunCol, uGlowK: { value: pathK } };
    const layers = scales ? 1 : this.lod ? 10 : phone ? 14 : 26, fm = furMaterial(this.u, scales), fur = new T.SkinnedMesh(furGeo(b, layers), fm), bind = m => { m.bind(this.skel, new T.Matrix4()); m.frustumCulled = false; m.raycast = () => {}; bob.add(m); return m; };
    fur.receiveShadow = true; bind(fur); this.fur = fur;
    const sh = new T.SkinnedMesh(b.g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; bind(sh);
    if (clothOn) { const [c1, c2, kind, rough] = CLOTHES[W.body], cm = new T.SkinnedMesh(clothGeo(b), clothMaterial({ uCloth: { value: cl }, uC1: { value: C(c1) }, uC2: { value: C(c2) }, uKind: { value: kind }, uOff: { value: 0.018 + A.fur * 0.16 }, uLeg: { value: A.leg } }, rough)); cm.castShadow = cm.receiveShadow = true; bind(cm); }
    // simple unseen shapes stand in for the body when it is touched or tapped
    for (const [bo, r, k] of [['body', A.cr * 1.25, 1], ['hips', A.hr * 1.3, 1], ['spine', A.cr * 1.1, 1], ['head', A.H * 1.3, 1]]) { const m = new T.Mesh(PROXY, PROXYM); m.scale.setScalar(r * k); m.visible = false; this.bones[bo].add(m); }
    this.buildFace(b, A, Lk, sp); this.buildWear(b, A, W, d, pathK);
    this.root.scale.setScalar(this.size * 0.98);
  }
  bare() { this.body.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.visible = false; }); }

  buildFace(b, A, Lk, sp) {
    const H = this.head = this.bones.head, hd = A.hd, loc = p => [p[0] - hd[0], p[1] - hd[1], p[2] - hd[2]], er = b.er; this.body = this.bones.body; this.neck = this.bones.neck;
    const eyeM = new T.MeshPhysicalMaterial({ map: iris(Lk.eyes, A.iris), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 }), furC = C(sp === 'panda' ? Lk.accent : Lk.fur), lidM = new T.MeshStandardMaterial({ color: furC.clone().lerp(C('#2a1f1a'), 0.3), roughness: 0.9 }), rim = new T.MeshStandardMaterial({ color: '#17110f', roughness: 0.5 }), lip = new T.MeshStandardMaterial({ color: '#3a2420', roughness: 0.7 });
    const ball0 = new T.SphereGeometry(1, 28, 20); ball0.rotateY(-Math.PI / 2); const half = new T.SphereGeometry(1.045, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); this.lids = []; this.eyeG = []; this.rims = [];
    b.eyes.forEach(({ p, d }, i) => {
      const g = new T.Group(), q = loc(p), o = [d[0] * 0.62, d[1] * 0.35, d[2] + 0.45]; g.position.set(q[0] - d[0] * er * 0.76, q[1] - d[1] * er * 0.76, q[2] - d[2] * er * 0.76); H.add(g); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...o).normalize()); g.scale.setScalar(er);
      const eb = new T.Mesh(ball0, eyeM); g.add(eb); this.eyeG.push(eb);
      const up = new T.Mesh(half, lidM), lo = new T.Mesh(half, lidM); lo.rotation.x = Math.PI; const U1 = new T.Group(), L1 = new T.Group(); U1.add(up); L1.add(lo); g.add(U1, L1); this.lids.push([U1, L1]); const tilt = (i ? -1 : 1) * (sp === 'fox' || sp === 'cat' ? 0.22 : 0.08); U1.rotation.z = L1.rotation.z = tilt; U1.rotation.order = L1.rotation.order = 'ZXY';
      const rg = new T.Mesh(new T.TorusGeometry(0.8, 0.13, 8, 30), rim); rg.scale.set(1.08, 0.84, 1); rg.position.z = 0.6; rg.rotation.z = tilt; g.add(rg); this.rims.push(rg);
    });
    // nose, nostrils, mouth
    const nc = loc(b.nose), k = A.s2, small = sp === 'cat' || sp === 'bunny', noseM = new T.MeshPhysicalMaterial({ color: small ? '#a86a66' : sp === 'dragon' ? C(Lk.fur).multiplyScalar(0.5) : '#1c1716', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35 });
    const ns = new T.Mesh(new T.SphereGeometry(1, 22, 16), noseM), nw = k * (small ? 0.36 : sp === 'fox' ? 0.52 : 0.5); if (sp !== 'dragon') { ns.scale.set(nw, nw * 0.72, nw * 0.62); ns.position.set(nc[0], nc[1] - nw * 0.12, nc[2] - nw * 0.1); ns.rotation.x = -0.25; H.add(ns); const pt = new T.Mesh(new T.SphereGeometry(1, 12, 10), noseM); pt.scale.set(nw * 0.4, nw * 0.55, nw * 0.4); pt.position.set(nc[0], nc[1] - nw * 0.6, nc[2] - nw * 0.16); H.add(pt); }
    const hole = new T.MeshBasicMaterial({ color: '#070505' }); for (const s of [-1, 1]) { const n = new T.Mesh(new T.SphereGeometry(1, 10, 8), hole); n.scale.set(nw * 0.2, nw * 0.16, nw * 0.2); n.position.set(nc[0] + s * nw * (sp === 'dragon' ? 0.75 : 0.42), nc[1] - nw * 0.08, nc[2] + nw * (sp === 'dragon' ? -0.1 : 0.34)); H.add(n); }
    const mp = [], yy = A.tip[1] - k * 0.5, fz = A.tip[2]; for (const s of [-1, 1]) { const raw = [[0, yy + k * 0.12, fz + k], [s * k * 0.35, yy - k * 0.08, fz + k * 0.8], [s * k * 0.75, yy - k * 0.02, fz + k * 0.2], [s * k * 1.0, yy + k * 0.04, fz - A.sl * 0.35], [s * A.s1 * 0.92, yy + k * 0.2, fz - A.sl * 0.75]]; mp.push(raw.map(p => new T.Vector3(...loc(project(A.P, p, 0.002))))); }
    for (const pts of mp) { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, k * 0.026, 6), lip); H.add(m); }
    { const a = project(A.P, [0, b.nose[1] - nw, b.nose[2] + 0.02], 0.002), m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(...loc(a)), mp[0][0]]), 4, k * 0.024, 6), lip); if (sp !== 'dragon') H.add(m); }
    if (sp !== 'dragon' && sp !== 'panda') { const wm = new T.MeshStandardMaterial({ color: sp === 'fox' || sp === 'dog' ? '#2b2422' : '#efe9e0', roughness: 0.6 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const o = [s * k * 0.95, A.tip[1] - k * (0.25 - i * 0.12), A.tip[2] - k * (0.3 + i % 2 * 0.35)], p0 = loc(project(A.P, o, 0)), Lw = (sp === 'dog' ? 0.07 : 0.16) * (0.8 + A.g * 0.3), pts = [0, 0.5, 1].map(t => new T.Vector3(p0[0] + s * Lw * t, p0[1] + (i - 2) * 0.018 * t - t * t * 0.035, p0[2] - 0.05 * t * t + 0.02 * t)); H.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 6, 0.0018, 4), wm)); } }
    if (sp === 'dragon') this.buildDragon(H, A, b, Lk, loc);
  }
  buildDragon(H, A, b, Lk, loc) {
    const horn = surf('bark', '#cbb894', { scale: 5, bump: 0.02, roughness: 0.6 }); for (const s of [-1, 1]) { const p = loc(project(A.P, [s * A.H * 0.5, A.hd[1] + A.H * 0.75, A.hd[2] - A.H * 0.35])); for (let i = 0; i < 5; i++) H.add(rot(cone(0.034 - i * 0.005, 0.1, horn, p[0] + s * i * 0.016, p[1] + i * 0.05, p[2] - i * 0.045, 10), -0.75 - i * 0.08, 0, s * -0.3)); }
    const acc = surf('grain', mute(Lk.accent, 0.9, 0.9), { scale: 4, bump: 0.02 }), B = this.bones, put = (bo, y, z, k) => { const r = A.B.find(q => q.n === bo).p, p = project(A.P, [0, y, z]); B[bo].add(rot(sc(cone(0.05 * k, 0.13 * k, acc, p[0] - r[0], p[1] - r[1] + 0.03 * k, p[2] - r[2], 8), 0.35, 1, 1), -0.35)); };
    for (let i = 0; i < 9; i++) { const t = i / 8, z = A.cz + A.cr * 0.6 - t * (A.cz - A.hz + A.cr + A.hr); put(t < 0.4 ? 'body' : t < 0.7 ? 'spine' : 'hips', A.cy + 0.5, z, 1.1 - Math.abs(t - 0.4) * 0.6); }
    const mem = new T.MeshStandardMaterial({ color: C(Lk.accent).lerp(C('#e0a070'), 0.25), side: T.DoubleSide, roughness: 0.55, emissive: C(Lk.accent), emissiveIntensity: 0.08 }); this.dw = [];
    for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.2, 0.4, 0.4, 0.5, 0.62, 0.62); sh.quadraticCurveTo(0.6, 0.35, 0.72, 0.2); sh.quadraticCurveTo(0.5, 0.2, 0.46, 0.0); sh.quadraticCurveTo(0.3, 0.06, 0.2, -0.12); sh.quadraticCurveTo(0.1, -0.06, 0, 0); const gm = new T.ShapeGeometry(sh, 10), p = gm.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * s, p.getY(i), -p.getX(i) * 0.35 + Math.sin(p.getX(i) * 9) * 0.02); gm.computeVertexNormals(); const g = grp(new T.Mesh(gm, mem), tube([[0, 0, 0], [s * 0.2, 0.36, -0.07], [s * 0.62, 0.62, -0.22]], 0.02, acc, 'dwa' + s), tube([[s * 0.2, 0.36, -0.07], [s * 0.5, 0.3, -0.17], [s * 0.72, 0.2, -0.25]], 0.012, acc, 'dwb' + s), tube([[s * 0.2, 0.36, -0.07], [s * 0.36, 0.15, -0.13], [s * 0.46, 0, -0.16]], 0.011, acc, 'dwc' + s)); g.children[0].castShadow = true; g.position.set(s * A.cr * 0.5, A.cr * 0.75, -A.cr * 0.4); g.scale.setScalar(0.62 + A.g * 0.35); this.bones.body.add(g); this.dw.push({ g, s, a: 0.3 }); }
  }
  buildWear(b, A, W, d, K) {
    const H = this.head, B = this.bones.body, hd = A.hd, bp = A.B[0].p; this.flaps = this.dw ? [...this.dw] : []; this.dw = null; this.orbit = null;
    const add = (slot, par, pos, k, rx = 0) => { if (!W[slot] || !WEAR_MODEL[W[slot]]) return null; const g = WEAR_MODEL[W[slot]](); g.position.set(...pos); g.scale.setScalar(k); g.rotation.x = rx; par.add(g); if (g.userData.flap) g.children.forEach((c, i) => this.flaps.push({ g: c, s: i ? 1 : -1, a: 0.45 })); return g; };
    const hk = A.H / 0.37, top = b.top[1] - hd[1], phones = W.head === 'phones'; const hg = add('head', H, [0, phones ? A.H * 0.92 : top + (W.head === 'beanie' ? -A.H * 0.22 : W.head === 'flowers' || W.head === 'crown' ? -A.H * 0.14 : -A.H * 0.02), -A.H * 0.12], phones ? A.H * A.S.hw / 0.47 : hk * 0.92, phones ? 0 : -0.14); if (hg && phones) hg.position.y = A.H * 0.98;
    const eyeMid = [0, (b.eyes[0].p[1] + b.eyes[1].p[1]) / 2 - hd[1], Math.max(b.eyes[0].p[2], b.eyes[1].p[2]) - hd[2]], sp = Math.abs(b.eyes[1].p[0]), fz = project(A.P, [0, b.eyes[0].p[1], hd[2] + A.H * 3])[2] - hd[2]; add('face', H, [0, eyeMid[1], Math.max(eyeMid[2] + b.er * 0.9, fz * 0.92)], Math.min(Math.max(sp, A.H * 0.36), A.H * 0.5) / 0.2);
    // neck ring sits where the neck is narrowest
    const nx = [0, (A.nb[1] * 0.62 + hd[1] * 0.38), (A.nb[2] * 0.62 + hd[2] * 0.38)], dir = [0, hd[1] - A.nb[1], hd[2] - A.nb[2]], dl = Math.hypot(...dir) || 1; let r = 0; for (let a = 0; a < 12; a++) { const q = a / 12 * 6.283, v = [Math.cos(q), Math.sin(q) * dir[2] / dl, -Math.sin(q) * dir[1] / dl]; let t = 0.02; while (t < 0.5 && sdf(A.P, nx[0] + v[0] * t, nx[1] + v[1] * t, nx[2] + v[2] * t) < 0) t += 0.01; r += t / 12; }
    const ng = new T.Group(), nb = A.B.find(q => q.n === 'neck').p; ng.position.set(0, nx[1] - nb[1], nx[2] - nb[2]); ng.rotation.x = Math.atan2(dir[2], dir[1]) * 0.8; this.bones.neck.add(ng); const nk = (r + A.fur * 0.42) / 0.35; add('neck', ng, [0, 0, 0], nk, 0.1); this.nr = r;
    add('back', B, [0, b.back[1] - bp[1] + A.fur * 0.3, b.back[2] - bp[2]], A.cr / 0.3 * ({ bwings: 1.9, balloon: 1.25, cape: 1.15, pack: 1.1 }[W.back] || 0.9));
    if (W.body === 'tutu') { const g = new T.PlaneGeometry(1, 1, 90, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = (p.getX(i) + 0.5) * 6.2832, v = 0.5 - p.getY(i), R = A.hr * 1.05 + v * 0.2, rr = R + Math.sin(a * 22) * 0.02 * v; p.setXYZ(i, Math.cos(a) * rr, Math.sin(a) * rr, -v * 0.1 + Math.sin(a * 22) * 0.03 * v); } g.computeVertexNormals(); for (const k of [1, 0.85]) { const m = new T.Mesh(g, surf('fabric', '#c79aa5', { side: T.DoubleSide, transparent: true, opacity: 0.8, scale: 4 })); m.castShadow = true; m.scale.setScalar(k); m.position.z = A.BL * 0.16 + (1 - k) * 0.1; this.bones.hips.add(m); } }
    const st = d.stage; if (st < 4 || !d.path) return;
    const bs = b.back, wingAt = fn => { for (const s of [-1, 1]) { const g = fn(s); g.position.set(s * A.cr * 0.45, bs[1] - bp[1] - A.cr * 0.18, bs[2] - bp[2]); B.add(g); this.flaps.push({ g, s, a: 0.2 }); } }, orb = new T.Group(); this.orbit = orb; orb.position.y = A.cy; this.bob.add(orb);
    const mote = (c, n, r) => ring(n, (a, i) => { const m = ball(r, glow(c, 3.2), Math.cos(a) * 0.95, Math.sin(a * 3) * 0.35, Math.sin(a) * 0.95); m.castShadow = false; orb.add(m); });
    if (d.path === 'sun') { mote('#ffb347', st === 5 ? 10 : 4, 0.011); if (st === 5) wingAt(s => featherWing(s, '#b98a4a', '#e3c07e', 0.95 * K, '#7a4a10')); }
    if (d.path === 'moon') { mote('#b9c6ff', st === 5 ? 10 : 4, 0.01); H.add(rot(at(crescent(0.05, 0.01, glow('#dfe4ff', 1.8)), 0, A.H * 0.62, A.H * 0.86), -0.55, 0, 0)); wingAt(s => featherWing(s, '#1f2440', '#33406e', (st === 5 ? 1.0 : 0.72) * K + 0.1, '#10183c')); }
    if (d.path === 'blossom') { const c = ['#d9a0ab', '#efe0d6', '#c97f92']; ng.add(...ring(18, (a, i) => { const f = flower(c[i % 3], 0.05 + (i % 2) * 0.015); f.position.set(Math.cos(a) * (r + 0.05), 0, Math.sin(a) * (r + 0.05)); f.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); return f; }), ...ring(22, a => rot(ball(0.045, '#5f7340', Math.cos(a) * (r + 0.04), -0.01, Math.sin(a) * (r + 0.04), 1.8, 0.2, 0.7), 0, -a, 0.3))); if (st === 5) wingAt(s => { const w = petalWing(s, '#d58fa2', '#6b2f45', 0.8); return w; }); mote('#ffd0dc', st === 5 ? 8 : 4, 0.01); }
  }

  face(y) { this.root.rotation.y = y; }
  jump(v = 1) { this.hop = Math.max(this.hop, v * 0.8); }
  headPos(v = new T.Vector3()) { return this.head.getWorldPosition(v); }

  update(dt) {
    const t = this.t += dt, sp = this.d.species, A = this.A, B = this.bones, mv = Math.min(1, this.speed / 5), run = Math.min(1, Math.max(0, (this.speed - 2.5) / 4)), bun = sp === 'bunny';
    this.sit = damp(this.sit, this.pose === 'sit' ? 1 : 0, 4.5, dt); this.lie = damp(this.lie, this.pose === 'lie' ? 1 : 0, 2.6, dt);
    for (const k of ['joy', 'chew', 'shake']) this[k] = Math.max(0, this[k] - dt); this.hop = Math.max(0, this.hop - dt * 2.2);
    const sit = this.sit * (1 - this.lie), lie = this.lie, legL = A.leg * this.size, freq = bun ? 8.2 : (5.2 + this.speed * 1.25) / Math.sqrt(Math.max(0.45, legL * 1.7)); this.ph += dt * freq * (mv > 0.02 ? 1 : 0);
    const ph = this.ph, st = mv * (1 - lie) * (1 - sit), amp = (0.3 + run * 0.42) * st, jumpY = Math.sin(Math.min(1, this.hop) * Math.PI) * 0.22, hopY = bun ? Math.max(0, Math.sin(ph)) * 0.16 * st : Math.abs(Math.sin(ph)) * 0.018 * st;
    const breathe = Math.sin(t * (1.5 + lie * -0.4)), bl = breathe * (0.008 + lie * 0.008);
    // gentle wandering attention
    if (Math.random() < dt * 0.32) { this.lookTo = (Math.random() - 0.5) * 1.1; this.nodTo = (Math.random() - 0.5) * 0.25; } if (Math.random() < dt * 0.25) this.earT = 0.35; this.earT = Math.max(0, this.earT - dt);
    const calm = this.speed > 0.4 || this.joy > 0 || lie > 0.3; this.look = damp(this.look, calm ? 0 : this.lookTo, 2.2, dt); this.nod = damp(this.nod, calm ? 0 : this.nodTo, 2.2, dt); this.lean = damp(this.lean, this.joy > 0 ? 1 : 0, 3, dt);
    const R = (n, x, y = 0, z = 0) => B[n].rotation.set(x, y, z), rest = n => B[n].userData.rest, sitA = 0.62, shk = this.shake > 0 ? Math.sin(t * 34) * Math.min(1, this.shake * 2) : 0;
    this.bob.position.y = hopY + jumpY; if (this.spin > 0) { this.spin = Math.max(0, this.spin - dt * 0.9); const k = 1 - this.spin; this.bob.rotation.y = k * k * (3 - 2 * k) * Math.PI * 2; } else this.bob.rotation.y = 0;
    // trunk
    const drop = lie * (A.leg * 0.66) + sit * A.leg * 0.02; R('body', -sitA * sit + (bun ? -Math.sin(ph + 0.6) * 0.2 * st : Math.sin(ph * 2) * 0.02 * st) - jumpY * 0.5, 0, shk * 0.1); B.body.position.set(0, rest('body').y - drop + bl * 0.6, rest('body').z); B.body.scale.set(1 + bl, 1 + bl * 0.6, 1);
    R('spine', -0.1 * sit + (bun ? 0.1 * lie : 0) + (bun ? Math.sin(ph + 0.6) * 0.12 * st : 0), Math.sin(ph) * 0.05 * st, shk * 0.16); R('hips', 0.06 * lie - 0.1 * sit, Math.sin(ph) * 0.04 * st, shk * 0.2);
    // head
    const chew = this.chew > 0 ? 0.75 + Math.sin(t * 9) * 0.06 : 0, cow = this.sad * 0.3; R('neck', sitA * sit * 0.62 + lie * 0.52 + chew * 0.8 + cow + run * 0.12 + (bun ? 0 : Math.sin(ph * 2 + 1) * 0.025 * st), this.look * 0.5, shk * 0.3 + this.lean * 0.1); R('head', sitA * sit * 0.4 + lie * 0.05 + chew * 0.2 + this.nod - run * 0.06 - this.lean * 0.1 + Math.sin(t * 1.5) * 0.012, this.look * 0.5, this.look * 0.1 + this.lean * 0.16 * Math.sin(t * 0.9));
    // legs: front pair then hind pair, diagonal trot (or a rabbit's bound)
    for (const [s, q] of [[-1, 'L'], [1, 'R']]) {
      const pf = bun ? ph + Math.PI * 0.75 + s * 0.12 : ph + (s < 0 ? 0 : Math.PI), pb = bun ? ph : ph + (s < 0 ? Math.PI : 0), sf = Math.sin(pf), lf = Math.max(0, Math.cos(pf)), sb = Math.sin(pb), lb = Math.max(0, Math.cos(pb)), air = jumpY * 2.2;
      R('fu' + q, -sf * amp + sitA * sit * 1.0 + lie * 0.75 - air * 0.5, 0, s * 0.03 * lie); R('fl' + q, -lf * amp * 1.5 - lie * 2.1 + 0.05 * sit - air * 0.9, 0, 0); R('fp' + q, lf * amp * 1.7 + lie * 1.3 - 0.05 * sit + air, 0, 0);
      const k = bun ? 0.8 : 1; R('hu' + q, -sb * amp * 1.1 * (bun ? 1.2 : 1) - sit * 0.72 * k - lie * 1.0 * k + air * 0.6, s * -0.12 * (sit + lie), s * 0.2 * (sit + lie)); R('hl' + q, lb * amp * 1.3 + sit * 1.12 * k + lie * 1.38 * k + air * 0.3, 0, 0); R('hk' + q, -lb * amp * 1.5 + sb * amp * 0.35 + sit * 0.24 * k - lie * 0.42 * k, 0, 0);
    }
    // tail and ears
    const wag = this.joy > 0 ? 9 : 2.2, wa = (this.joy > 0 ? 0.34 : 0.1) * (1 - lie * 0.8) * (1 - this.sad * 0.7) * (sp === 'cat' ? 0.7 : 1); for (let i = 1; i <= 4; i++) if (B['t' + i]) R('t' + i, (i === 1 ? lie * 0.5 + sit * (sp === 'cat' || sp === 'fox' || sp === 'dragon' ? -0.35 : 0.1) + this.sad * -0.5 : 0) + Math.sin(t * 1.1 + i) * 0.04 + lie * 0.06 + (sp === 'fox' ? run * 0.06 : 0), Math.sin(t * wag - i * 0.7) * wa + lie * 0.3, 0);
    for (const [s, q] of [[-1, 'L'], [1, 'R']]) if (B['e' + q]) R('e' + q, (bun ? -0.15 - run * 0.5 - lie * 0.7 : -run * 0.12 - lie * 0.12) - this.sad * 0.35 + Math.sin(t * 1.3 + s) * 0.02 - jumpY, (this.earT > 0 && s > 0 ? Math.sin(this.earT * 20) * 0.22 : 0), s * -(this.sad * 0.22 + lie * 0.12) + s * (bun ? Math.sin(t * 0.7) * 0.04 : 0));
    // eyelids
    this.blink -= dt; if (this.blink < -0.16) this.blink = 2 + Math.random() * 4.5; const asleep = lie > 0.75 ? 1 : 0; this.drowsy = damp(this.drowsy, asleep ? 1 : lie > 0.2 ? 0.6 : this.joy > 0.2 ? 0.42 : this.sad * 0.25, 3.2, dt); const bk = this.blink < 0 ? Math.sin(-this.blink / 0.16 * Math.PI) : 0, shut = Math.max(bk, this.drowsy);
    for (const [u, l] of this.lids) { u.rotation.x = -0.72 + shut * 0.86; l.rotation.x = 0.86 - shut * 0.82; }
    for (const r of this.rims) r.scale.y = 0.84 * (1 - shut * 0.82);
    for (const e of this.eyeG) { e.rotation.y = this.look * 0.25; }
    for (const f of this.flaps) { f.g.rotation.y = f.s * (Math.sin(t * (run > 0.3 || jumpY > 0.05 ? 8 : 1.6)) * f.a + 0.35); f.g.rotation.z = f.s * Math.sin(t * 1.6 + 1) * 0.05; }
    if (this.orbit) { this.orbit.rotation.y = t * 0.25; this.orbit.children.forEach((c, i) => { c.position.y = Math.sin(t * 0.8 + i * 1.7) * 0.4; }); }
    this.wet = damp(this.wet, this.wetTo || 0, 2, dt); this.u.uWetFur.value = this.wet; this.u.uMud.value = this.mud; this.u.uMove.value = run;
  }
}
