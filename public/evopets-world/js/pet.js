// The pet: a skinned body with strand fur, real eyes, and natural movement.
import T from './three.js';
import { SPECIES, PATTERNS, STYLES, WEAR, SLOTS } from './data.js';
import { BREEDS, breedsOf } from './breeds.js';
import { skinNo } from './skins.js';
import { ART_GLSL } from './furart.js';
import { ball, cyl, cone, tor, cap, box, tube, star, heart, crescent, grp, at, rot, sc, ring, mat, glow, damp, dispose, canvasTex, rng } from './build.js';
import { U, NOISE, surf, mute, phone } from './gfx.js';
import { body, furGeo, surfacePoint, project, sdf, tall, SP } from './anatomy.js';
import { moreWear, dyeModel } from './wearables.js';
import { XWEAR, XCLOTHES } from './holiday.js';
import { vipWear, VCLOTHES } from './vipitems.js';
import { rig, step as gaitStep, style as gaitStyle } from './gait.js';
import { buildEvo, buildAura, naturalHorns, crystal, horn, motes, softTex, MARK, MARK_K, LIGHT_K, auraColor, furAura } from './evo.js';

const SIZE = [0.72, 0.84, 0.95, 1.04, 1.13, 1.18];
export const bulk = (sp, stage, breed) => (stage >= 7 ? Math.max(1.3, Math.min(2.3, 1.92 / tall(sp, breed))) : SIZE[stage - 1]);
export const freshLook = species => { const s = SPECIES[species]; return { fur: s.fur, belly: s.belly, accent: s.accent, eyes: s.eyes, pattern: 'none', style: 'none' }; };
// the new coat a pet gets when it becomes Evo, from the breed it turned into
export const evoLook = (species, breed) => { const b = BREEDS[species][breed] || Object.values(BREEDS[species])[0], [fur, belly, accent, eyes] = b[2]; return { fur, belly, accent, eyes, pattern: b[3] || 'none', style: 'none' }; };
// townsfolk: the important ones are Evos, with a breed and its own coat
export const folkLook = f => ({ species: f.species, stage: f.stage, breed: f.breed || '', wear: f.wear, look: f.stage >= 7 ? evoLook(f.species, f.breed) : freshLook(f.species) });
const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);

// Make any pet description safe to draw (also used for other players' pets).
export function cleanPet(d) {
  const species = Object.hasOwn(SPECIES, d && d.species) ? d.species : 'dog';
  const base = freshLook(species), l = (d && d.look) || {}, w = (d && d.wear) || {}, wear = {}, dy = (d && d.dye) || {}, dye = {};
  for (const s of Object.keys(SLOTS)) if (Object.hasOwn(WEAR, w[s]) && WEAR[w[s]].slot === s) { wear[s] = w[s]; if (hex(dy[s], '')) dye[s] = dy[s]; }
  return {
    species, wear, ...(Object.keys(dye).length ? { dye } : {}),
    stage: Math.max(1, Math.min(7, Math.round(+d.stage || 1))), rad: !!d.rad,
    breed: +d.stage >= 7 ? (Object.hasOwn(BREEDS[species], d.breed) ? d.breed : breedsOf(species)[0]) : '',
    ...(hex(d && d.sc, '') ? { sc: d.sc } : {}),
    ...(Array.isArray(d.au) ? { au: [0, 1, 2].map(i => Math.max(0, Math.min(4, Math.round(+d.au[i] || 0)))) } : {}),
    look: {
      fur: hex(l.fur, base.fur), belly: hex(l.belly, base.belly), accent: hex(l.accent, base.accent), eyes: hex(l.eyes, base.eyes),
      pattern: Object.hasOwn(PATTERNS, l.pattern) ? l.pattern : 'none', style: Object.hasOwn(STYLES, l.style) ? l.style : 'none', ...(+d.stage >= 7 && skinNo(species, l.skin) ? { skin: l.skin } : {}),
    },
  };
}

const OPEN_HAT = new Set(['phones', 'flowers', 'crown', 'bunnyears', 'catears', 'bearears', 'antlers', 'hairbow', 'tiara', 'laurel', 'starband', 'unihorn', 'halohat', 'imphorns', 'moonpin', 'icecrown', 'starcrown', 'galaxcrown', 'firecrown', 'astro']);
// how far a hat is pulled down over the head
const DROP = { trapper: 0.2, elfhat: 0.14, treehat: 0.12, northstar: 0.1, beanie: 0.22, flowers: 0.14, crown: 0.14, ballcap: 0.2, propeller: 0.2, froghat: 0.18, knight: 0.26, snowcap: 0.18, viking: 0.2, pirate: 0.18, bowler: 0.1, dragonhood: 0.24, safari: 0.12, beret: 0.1, sailor: 0.1, berryhat: 0.12, cakehat: 0.06, laurel: 0.14, tiara: 0.12, icecrown: 0.1, starcrown: 0.1, galaxcrown: 0.1, firecrown: 0.1, bunnyears: 0.12, catears: 0.12, bearears: 0.14, antlers: 0.12, starband: 0.12, unihorn: 0.12, imphorns: 0.12, moonpin: 0.12, hairbow: 0.06, shroomhat: 0.08, bucketh: 0.08, astro: 0.04 };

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
const CLOTHES = { tee: ['#d9d3c6', '#2c4668', 1, 0.95], sweater: ['#6f2f38', '#d8c9b2', 2, 0.97], raincoat: ['#c99a24', '#8a6612', 3, 0.28], pajamas: ['#2b3150', '#d9c27a', 4, 0.9], tutu: ['#b98a96', '#d9b5bd', 5, 0.6], dotty: ['#e6c9a2', '#c9546a', 6, 0.95], flannel: ['#8c2f3a', '#2a2028', 7, 0.95], hoodie: ['#5f7a8a', '#3f5566', 0, 0.96], marine: ['#f2ede2', '#1f3a66', 1, 0.95], camo: ['#7a7a4a', '#3f4a2c', 8, 0.95], herosuit: ['#2a4ab0', '#e0a03a', 0, 0.35], tux: ['#1d1c22', '#f4f0e6', 12, 0.6], rainbow: ['#f4f0e6', '#ffffff', 9, 0.9], galaxy: ['#1a1440', '#c9a8ff', 10, 0.5], royal: ['#5a1f4a', '#d9a441', 6, 0.5], aloha: ['#2f8a8a', '#f4c84a', 11, 0.9], denim: ['#3f5a80', '#c9a05a', 0, 0.95], leafy: ['#4f6f3a', '#a8c070', 11, 0.95] };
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
  m.castShadow = m.receiveShadow = true; const arm = tube([[0, 0.1, 0.05], [s * 0.2, 0.3, 0.06], [s * 0.48, 0.4, 0.05], [s * 0.8, 0.28, 0.03]], 0.022, surf('fabric', c1, { scale: 4 }), 'arm' + s + c1); const g = grp(m, arm); g.scale.setScalar(k); return g;
}
Object.assign(WEAR_MODEL, moreWear({ petalWing, featherWing }), XWEAR, vipWear({ featherWing })); Object.assign(CLOTHES, XCLOTHES, VCLOTHES);

// ---- fur shader ----------------------------------------------------------------------
const PAT = { none: 0, patch: 1, spots: 2, stripes: 3, socks: 4, mask: 5 }, STY = { none: 0, poof: 1, swoop: 2, mohawk: 3, curls: 4 }, COATS = { tiger: 1, calf: 2, deer: 3, zebra: 7, cheetah: 4, giraffe: 5, snowleopard: 6 };
// the first mystery skins: what color the fur is, and the light it gives off (the numbers are MYSTERY[…].n in skins.js). Newer drawings are in furart.js
const SKIN_FX = `
  float twinkle(vec3 p, float k, float rare) { vec3 q = p * k; float h = h31(floor(q)); return step(rare, h) * smoothstep(.36, .05, length(fract(q) - .5)) * (1. + sin(uTime * 2.6 + h * 300.)); }
  vec3 flow(vec3 p) { return .5 + .5 * cos(6.283 * (p.y * 1.1 + p.z * .5 + vn(p * 3.4) * .8 - uTime * .05 + vec3(.5, .12, .72))); }
  vec3 skinColor(vec3 fc, vec3 p, vec3 hq, float be) {
    float a = vn(p * 3.4), b = vn(p * 8. + 3.), l = clamp(dot(fc, vec3(.3, .6, .1)) * 1.4, 0., 1.);
    if (uSkin == 1) { float s = sin((p.y * 1.3 + p.z) * 15. + a * 7.); vec3 c = mix(vec3(.95, .34, .56), vec3(.32, .84, .66), smoothstep(-.25, .25, s)); return mix(c, vec3(1., .93, .95), max(be * .8, smoothstep(.16, .02, abs(abs(s) - .3)) * .9)); }
    if (uSkin == 2) { vec3 q = p * 9., i = floor(q), f = fract(q) - .5 - (h33(i) - .5) * .4; float an = atan(f.y, f.z), pt = smoothstep(.03, -.03, length(f) - .34 * (.5 + .5 * abs(cos(an * 2.5)))) * step(.5, h31(i)); return mix(mix(vec3(.86, .32, .48), vec3(.98, .7, .78), max(be, a)), vec3(1., .93, .95), pt * (1. - be * .7)); }
    if (uSkin == 3) { float w = vn(p * vec3(5., 7., 5.) + vec3(0., uTime * .25, uTime * .15)); return mix(vec3(.004, .06, .19), vec3(.03, .42, .62), smoothstep(.2, .85, w + be * .4 - .12)); }
    if (uSkin == 4) { float w = abs(vn(p * 6.) - vn(p * 6. + 13.)); return mix(vec3(.1, .36, .78), vec3(.7, .88, 1.), clamp(smoothstep(.0, .35, w) * .75 + be * .3, 0., 1.)); }
    if (uSkin == 5) return mix(vec3(.016, .011, .011), vec3(.07, .035, .028), b);
    if (uSkin == 6) return mix(vec3(.018, .024, .065), vec3(.1, .13, .26), smoothstep(.3, .75, a * .6 + b * .4) + be * .2);
    if (uSkin == 7) return mix(vec3(.008, .035, .075), mix(flow(p), vec3(.03, .8, .45), .35) * .6, smoothstep(.2, .8, vn(p * vec3(3., 1.2, 3.) + vec3(uTime * .1, 0., 0.))));
    if (uSkin == 8) return mix(vec3(.12, .15, .28), vec3(.56, .62, .82), smoothstep(.2, .8, a * .6 + l * .5 + be * .2));
    if (uSkin == 9) return mix(vec3(.012, .009, .05), mix(vec3(.3, .03, .4), vec3(.02, .16, .5), vn(p * 2.4 + 7.)), smoothstep(.35, .85, a * .75 + b * .35));
    if (uSkin == 10) return mix(vec3(.2, .065, .001), vec3(.8, .36, .02), clamp(.2 + a * .6 + l * .4, 0., 1.));
    if (uSkin == 11) return mix(vec3(.004, .003, .007), vec3(.035, .016, .06), a);
    return mix(.62 + .38 * cos(6.283 * (vn(p * 2.2) * 1.6 + p.y * .5 + vec3(0., .33, .67))), vec3(.95), .35);
  }
  vec3 skinGlow(vec3 p, float be, float fr, vec3 n) {
    if (uSkin == 3) { float c = abs(vn(p * 7. + vec3(uTime * .5, 0., uTime * .3)) - vn(p * 7. + vec3(9., uTime * .4, 3.))); return vec3(.1, .7, .9) * smoothstep(.09, .0, c) * .7 + vec3(0., .25, .4) * fr * .6; }
    if (uSkin == 4) return vec3(.7, .9, 1.) * (twinkle(p, 34., .93) * 1.1 + fr * .35);
    if (uSkin == 5) { float k = smoothstep(.1, .0, abs(vn(p * 6.5) - vn(p * 6.5 + 17.))); return mix(vec3(1., .12, .01), vec3(1., .6, .1), k) * k * k * (1.6 + .9 * sin(uTime * 1.7 + p.y * 6. + p.z * 3.)) + vec3(.5, .06, 0.) * fr * .4; }
    if (uSkin == 6) { float t = floor(uTime * 5.), fl = step(.6, h31(vec3(t, 3., 7.))); return vec3(1., .86, .25) * smoothstep(.04, .0, abs(vn(p * 5. + vec3(t * 1.7, 0., t)) - .5)) * (.25 + 2.2 * fl) + vec3(.1, .15, .45) * fr; }
    if (uSkin == 7) return flow(p) * vec3(.5, 1., .9) * smoothstep(.35, .85, vn(p * vec3(3., 1.2, 3.) + vec3(uTime * .1, 0., 0.))) * .55 + vec3(.1, .7, .5) * fr * .5;
    if (uSkin == 8) return vec3(.45, .55, .95) * fr + vec3(.07, .09, .16) * (.6 + .4 * sin(uTime * .9));
    if (uSkin == 9) return vec3(.85, .8, 1.) * (twinkle(p, 30., .9) * 1.5 + twinkle(p + 5., 62., .93) * .8) + vec3(.35, .1, .7) * fr * .7;
    if (uSkin == 10) return vec3(1., .68, .18) * (pow(max(0., sin(dot(n, vec3(4., 7., 3.)) + p.y * 3. + uTime * .6)), 8.) * .3 + fr * .2) + vec3(1., .9, .6) * twinkle(p, 36., .965) * 1.2;
    if (uSkin == 11) return vec3(.4, .1, 1.) * (fr * 1.1 + smoothstep(.04, .0, abs(vn(p * 4. + vec3(0., -uTime * .3, 0.)) - .5)) * .16);
    if (uSkin == 12) return (.5 + .5 * cos(6.283 * (fr * 1.2 + p.y * .6 + uTime * .06 + vec3(0., .33, .67)))) * (fr * .75 + .05) + vec3(1.) * twinkle(p, 34., .96) * .7;
    return vec3(1., .5, .7) * fr * .25;
  }`;
function furMaterial(u, kind) {
  const scales = kind === 'scales', hide = kind === 'hide', bare = scales || hide, m = new T.MeshStandardMaterial({ roughness: bare ? 0.5 : 0.82, envMapIntensity: 0.9 }); m.alphaToCoverage = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aM; attribute vec3 aN; attribute float aS; uniform float uLen, uTime, uMove, uWetFur; uniform vec4 uCloth; uniform int uStyle; uniform vec3 uHead; uniform float uH, uRuff, uWool; varying vec3 vR; varying vec4 vM; varying vec3 vQ; varying float vS; ${NOISE}`)
      .replace('#include <begin_vertex>', `
      float ln = uLen * aM.w; vec3 hq = (position - uHead) / uH;
      if (uCloth.w > .5 && aN.z > .4 && position.z > uCloth.x - .02 && position.z < uCloth.y + .02) ln *= .12;
      if (uStyle == 1) ln *= 1. + aM.z * 3.4; if (uStyle == 2) ln *= 1. + aM.z * 2.6; if (uStyle == 3) ln *= 1. + aM.z * smoothstep(.22, .05, abs(hq.x)) * 5.; if (uStyle == 4) ln *= 1. + aM.z * 2.2;
      ln *= 1. + aN.y * uRuff;
      ln *= 1. - uWetFur * .55;
      vec3 comb = vec3(0., -.5, -.95); if (uStyle == 2) comb = mix(comb, vec3(1.3, .3, .5), aM.z); if (uStyle == 1 || uStyle == 3) comb = mix(comb, vec3(0., .9, 0.), aM.z); comb = mix(comb, vec3(hq.x * .5, -.2, -.5), aN.y * min(.5, uRuff * .4)); comb *= 1. - uWool * .9;
      comb.y -= uWetFur * .8; comb -= normal * dot(comb, normal);
      vec3 sway = vec3(sin(uTime * 1.7 + position.z * 5. + position.y * 3.), 0., cos(uTime * 1.3 + position.x * 6.)) * .1 * (1. + uMove);
      vec3 clump = (vec3(vn(position * 21.), vn(position * 21. + 4.), vn(position * 21. + 8.)) - .5) * .9; if (uStyle == 4) clump += vec3(sin(position.x * 90.), cos(position.y * 80.), sin(position.z * 90.)) * aM.z * .6;
      if (uWool > 0.) clump += (vec3(vn(position * 34.), vn(position * 34. + 5.), vn(position * 34. + 11.)) - .5) * 1.6 * uWool;
      vec3 transformed = position + (normal * aS * (1. - .18 * aS) + (comb * 1.15 + sway + clump - normal * dot(clump, normal)) * aS * aS) * ln;
      vR = position; vM = aM; vQ = aN; vS = aS;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uFur, uBelly, uAcc, uPink, uEyeR, uHead, uSunCol; uniform float uDens, uLen, uMud, uWetFur, uTime, uH, uLeg, uTip, uGal, uMarkK, uRad, uWool, uBurn; uniform vec3 uMarkC, uGalC; uniform vec4 uSh; uniform int uPat, uStyle, uMark, uCoat, uSkin; varying vec3 vR; varying vec4 vM; varying vec3 vQ; varying float vS; ${NOISE}
      ${SKIN_FX}${ART_GLSL}
      float markF(vec3 p, vec3 hq, float be) {
        float m = 0.;
        if (uMark == 1) m = smoothstep(.055, .0, abs(vn(p * 4.4) + .5 * vn(p * 9.5) - .74));
        if (uMark == 2) { vec3 q = p * 13.; float h = h31(floor(q)); m = step(.7, h) * smoothstep(.26, .06, length(fract(q) - .5)); m += .35 * smoothstep(.03, .0, abs(vn(p * 3.2) - .5)); }
        if (uMark == 3) { float st = sin(p.z * 19. - p.y * 9. + vn(p * 5.5) * 5.5); m = smoothstep(.7, .95, st) * smoothstep(.15, .5, vn(p * 3.) + .2); }
        if (uMark == 4) { vec2 c = p.zy - (p.z > (uSh.x + uSh.z) * .5 ? uSh.xy : uSh.zw); float r = length(c), an = atan(c.y, c.x); m = smoothstep(.012, .004, abs(r - .13)) + smoothstep(.008, .002, abs(r - .085)) + step(.55, fract(an * 2.865)) * step(.095, r) * step(r, .12) * .8 + smoothstep(.016, .006, abs(p.y - uLeg * .42)) + smoothstep(.012, .004, abs(p.y - uLeg * .3)); }
        if (uMark == 5) { float tri = abs(fract(p.y * 6.5) - .5) * 2.; m = smoothstep(.1, .03, abs(fract(p.z * 3.1 + tri * .26) - .5)); }
        if (uMark == 6) { vec2 c = p.zy - (p.z > (uSh.x + uSh.z) * .5 ? uSh.xy : uSh.zw); float r = length(c), an = atan(c.y, c.x); m = smoothstep(.6, .95, sin(an * 2. + r * 46.)) * smoothstep(.24, .12, r) + smoothstep(.75, .97, sin(p.y * 40. + p.z * 8.)) * step(p.y, uLeg * .4); }
        if (uMark == 7) m = smoothstep(.72, .96, sin(p.y * 30. + sin(p.z * 15. + p.x * 6.) * 1.5));
        if (uMark == 8) m = smoothstep(.045, .0, abs(vn(p * 5.6) - vn(p * 5.6 + 17.)));
        if (uMark == 9) { vec2 q = p.zy * 7.5; vec2 c = fract(q) - .5; float h = h31(vec3(floor(q), 3.)); m = step(.45, h) * smoothstep(.27, .23, length(c)) * smoothstep(.2, .25, length(c - vec2(.11, .06))); }
        return min(m, 1.) * smoothstep(.95, 1.45, length(hq)) * (1. - be * .88);
      }`)
      .replace('#include <map_fragment>', `
      float hs = 0.; ${hide ? `
      float wr = vn(vR * vec3(16., 46., 16.)) * .6 + vn(vR * vec3(70., 70., 70.)) * .4; float crk = smoothstep(.08, .0, abs(vn(vR * vec3(22., 34., 22.)) - .5)); hs = wr; float sedge = 0.;` : scales ? `
      vec3 sp = vR * 24.; sp.y += floor(sp.z) * .5; vec3 si = floor(sp), sf = fract(sp) - .5; float sedge = length(sf.yz); hs = h31(si);` : `
      vec3 cp = vR * uDens + (vec3(vn(vR * 30.), vn(vR * 30. + 5.), vn(vR * 30. + 9.)) - .5) * 2.2; vec3 ci = floor(cp), cf = fract(cp) - .5; hs = h31(ci + 3.); float rr = length(cf - (h33(ci) - .5) * .6);
      if (vS > 0.) { if (vM.w < .02) discard; float tp = .42 + .58 * hs; if (vS > tp || rr > .6 * (1. - .7 * vS / tp) + .06) discard; }`}
      vec3 fc = mix(uFur, uBelly, vM.x); float ac = vM.y; vec3 hq = (vR - uHead) / uH; float pn = vn(vR * 9.) + .5 * vn(vR * 19.);
      if (uCoat == 1) { float bd = sin(vR.z * 21. + (vn(vR * vec3(5., 7., 5.)) - .5) * 7.); float hd = sin(hq.y * 17. + abs(hq.x) * 5. + (pn - .7) * 2.5); float st = length(hq) < 1.3 ? hd * step(.2, abs(hq.y) + abs(hq.x) * .55) * step(hq.z, .95) : vR.y < uLeg * .7 ? sin(vR.y * 46. + (pn - .7) * 4.) : bd; ac = max(ac, smoothstep(.45, .75, st) * (1. - vM.x * .55)); }
      if (uCoat == 2) ac = max(ac, smoothstep(.62, .66, vn(vR * 2.9 + 11.) + vn(vR * 9.) * .1) * (1. - vM.x) * step(1., length(hq) + .2));
      if (uCoat == 3) { vec3 q = vR * 13.; fc = mix(fc, uBelly, step(.55, h31(floor(q))) * smoothstep(.3, .16, length(fract(q) - .5)) * step(uLeg * .95, vR.y) * step(1.3, length(hq)) * (1. - vM.x)); }
      if (uCoat == 4) { vec3 q = vR * vec3(17., 19., 19.); ac = max(ac, step(.42, h31(floor(q))) * smoothstep(.34, .24, length(fract(q) - .5 + (h33(floor(q)) - .5) * .25)) * (1. - vM.x * .9)); }
      if (uCoat == 5) { vec3 q = vR * 6.2, fq = floor(q); float d1 = 9., d2 = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { vec3 g = vec3(float(i), float(j), float(k)); float dd = length(g + .5 + (h33(fq + g) - .5) * .7 - fract(q)); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; } ac = max(ac, smoothstep(.07, .13, d2 - d1 + (pn - .75) * .03) * (1. - vM.x) * (length(hq) < 1.2 ? .55 : 1.) * smoothstep(uLeg * .22, uLeg * .4, vR.y)); }
      if (uCoat == 6) { vec3 q = vR * vec3(11., 12., 12.); vec3 jc = fract(q) - .5 + (h33(floor(q)) - .5) * .3; float rl = length(jc), an = atan(jc.y, jc.z); float ringd = smoothstep(.07, .03, abs(rl - .27)) * step(.15, fract(an * .7 + h31(floor(q)))); float dot0 = step(.75, h31(floor(q) + 7.)) * smoothstep(.2, .13, rl); ac = max(ac, (length(hq) < 1.25 ? smoothstep(.3, .22, length(fract(vR * 24.) - .5)) * step(.5, h31(floor(vR * 24.))) : max(ringd, dot0)) * (1. - vM.x * .85)); fc = mix(fc, fc * .82, smoothstep(.24, .2, rl) * (1. - vM.x) * step(1.25, length(hq))); }
      if (uCoat == 7) { float w = (vn(vR * vec3(4., 6., 4.)) - .5) * 2.6; float bd = sin(vR.z * 40. + vR.y * 5. * sign(vR.z) + w * 1.6), hd = sin(hq.y * 15. - hq.z * 5. + abs(hq.x) * 4. + w), lg = sin(vR.y * 58. + w); float st = length(hq) < 1.45 ? hd * step(hq.z, 1.5) : vR.y < uLeg * .82 ? lg : bd; ac = max(ac, smoothstep(-.05, .22, st) * (1. - vM.x * .9)); }
      if (uPat == 1) ac = max(ac, smoothstep(.62, .5, length((hq - uEyeR) * vec3(1., .9, .7)) + (pn - .75) * .12));
      if (uPat == 2) { float sn = vn(vR * 6.2 + 4.); ac = max(ac, smoothstep(.62, .68, sn)); }
      if (uPat == 3) { float st = sin(vR.z * 30. + (vn(vR * 6.) - .5) * 5. + abs(vR.x) * 6.); float hd = sin(hq.x * 13. + (pn - .7) * 2.); ac = max(ac, smoothstep(.25, .6, length(hq) < 1.25 ? hd * step(.25, hq.y) : st) * (1. - vM.x) * .9); }
      if (uPat == 4) ac = max(ac, smoothstep(uLeg * .5, uLeg * .4, vR.y + (pn - .7) * .05));
      if (uPat == 5) ac = max(ac, smoothstep(.12, .04, abs(hq.y - .12 + (pn - .7) * .1)) * step(.1, hq.z) * step(length(hq), 1.6));
      if (uStyle > 0) ac = max(ac, vM.z * .8);
      fc = mix(fc, uAcc, clamp(ac, 0., 1.)); if (uSkin >= 100) fc = mix(coatArt(vR, hq, vM.x), uAcc, vM.y * .9); fc = mix(fc, uPink, vQ.x * .85);
      fc *= .84 + .32 * vn(vR * 5.) * (1. - vQ.x); fc = mix(fc, fc * fc * 1.15, .25 * vn(vR * 13.));
      float md = smoothstep(.62 - uMud * .34, .7 - uMud * .3, vn(vR * 7. + 9.) * .6 + vn(vR * 17.) * .4) * step(.02, uMud); fc = mix(fc, vec3(.11, .075, .045), md * .88);
      fc *= 1. - uWetFur * .42;
      if (uRad > 0.) { vec3 ir = .72 + .42 * cos(6.283 * (vn(vR * 2.1 + hq * .1) + vec3(0., .33, .67))); fc = mix(fc, fc * ir * 1.35 + ir * .06, .62); }
      if (uGal > 0.) { float gk = uGal * smoothstep(.15, .75, vR.y / (uLeg * 1.7) + vn(vR * 4.) * .3 - vM.x * .5); fc = mix(fc, uGalC * (.18 + .5 * vn(vR * 3.2)) + vec3(.02, .02, .06), gk * .85); }
      if (uSkin > 0 && uSkin < 100) fc = mix(fc, uSkin >= 50 ? mystColor(vR, hq, vM.x) : skinColor(fc, vR, hq, vM.x), .94 - vQ.x * .6);
      ${hide ? 'fc *= (.72 + .46 * wr) * (1. - crk * .32);' : scales ? 'fc *= mix(1.12, .55, smoothstep(.3, .62, sedge)) * (.8 + .4 * hs);' : 'fc *= mix(mix(.92, .46, smoothstep(.06, .6, vM.w)), 1.08, pow(vS, .65)) * (.8 + .4 * hs) * (.9 + .2 * vn(vR * 260.));'}
      diffuseColor.rgb = fc;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .3, uWetFur * .8); ${hide ? 'roughnessFactor = .72 + crk * .2;' : scales ? 'roughnessFactor = mix(.32, .7, smoothstep(.3, .6, sedge));' : ''}`)
      .replace('#include <opaque_fragment>', `
      { float fr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6); outgoingLight += fc * uSunCol * fr * ${bare ? '.25' : '(.25 + .75 * vS)'} * .9; }
      if (uTip > 0.) outgoingLight += uMarkC * vQ.y * pow(max(vS, ${bare ? '.6' : '0.'}), 3.) * uTip;
      if (uGal > 0. || uRad > 0.) { vec3 sp2 = vR * 30.; float sh2 = h31(floor(sp2)); float tw = step(.95, sh2) * smoothstep(.32, .05, length(fract(sp2) - .5)); outgoingLight += mix(uMarkC, vec3(1.), .55) * tw * (1.2 + sin(uTime * 2.4 + sh2 * 300.)) * max(uGal, uRad * .8) * 1.5; }
      if (uSkin >= 50 && uSkin < 100) outgoingLight += mystGlow(vR, hq, vM.x, pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.2), normal) * ${bare ? '.9' : '(.3 + .8 * vS)'}; else if (uSkin > 0 && uSkin < 50) outgoingLight += skinGlow(vR, vM.x, pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.2), normal) * ${bare ? '.9' : '(.3 + .8 * vS)'};
      if (uMark > 0) { float mk = markF(vR, hq, vM.x); outgoingLight += uMarkC * mk * uMarkK * (.72 + .28 * sin(uTime * 2.3 + vR.z * 6. + vR.y * 4.)) * ${bare ? '1.' : '(.45 + .7 * vS)'}; }
      outgoingLight = mix(outgoingLight, uMarkC * 2.2 + 1.2, uBurn);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fur' + kind; return m;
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
      if (uKind == 6) { vec2 dq = fract(vec2(ang * 2.6, vR.z * 13.)) - .5; cc = mix(uC1, uC2, smoothstep(.33, .27, length(dq))); } if (uKind == 7) cc = mix(uC1, uC2, (step(.5, fract(ang * 2.4)) + step(.5, fract(vR.z * 8.))) * .5); if (uKind == 8) { float n8 = vn(vR * 13.); cc = n8 > .62 ? uC2 : n8 > .45 ? mix(uC1, uC2, .5) : n8 < .25 ? uC1 * 1.35 : uC1; }
      if (uKind == 9) cc = .5 + .42 * cos(6.283 * (vR.z * 2.1 + vec3(0., .33, .67))); if (uKind == 10) { float n9 = vn(vR * 5.); cc = mix(uC1, vec3(.35, .12, .5), n9 * n9); vec3 sp9 = vR * 16.; cc += uC2 * step(.86, h31(floor(sp9))) * smoothstep(.3, .05, length(fract(sp9) - .5)) * 1.6; }
      if (uKind == 11) { vec2 fq = fract(vec2(ang * 2.2, vR.z * 9.)) - .5; float fa = atan(fq.y, fq.x); cc = mix(uC1, uC2, smoothstep(.36, .3, length(fq) / (.72 + .28 * cos(fa * 5.)))); cc = mix(cc, vec3(.95, .9, .8), smoothstep(.1, .06, length(fq))); } if (uKind == 12) cc = mix(uC1, uC2, step(vRn.y, -.1) * smoothstep(.62, .5, abs(vRn.x)));
      if (uKind == 13) { float row = fract(vR.z * 4.2); vec2 sq = vec2((fract(ang * 1.9) - .5) / 1.9, (row - .5) / 4.2) * 9.; float sa = atan(sq.y, sq.x), sl = length(sq); float fl = smoothstep(.16, .05, abs(sin(sa * 3.)) * sl) * step(sl, .78) + smoothstep(.09, .03, abs(sl - .46)) * step(abs(sin(sa * 3.)), .55); cc = mix(uC1, uC2, clamp(fl + step(.93, row) * step(.5, fract(ang * 7.)), 0., 1.)); wv = .8 + .2 * sin(vR.z * 170.); }
      if (uKind == 14) { float q14 = abs(fract(vR.z * 5.) - .5) * 2.; wv = .62 + .5 * sqrt(max(0., 1. - pow(q14, 5.))); cc = mix(uC1, uC2, step(vR.y, uCloth.z + .0)); }
      float fine = uKind == 3 || uKind == 14 ? 1. : .86 + .14 * sin(vR.z * 520.) * sin(ang * 130.); cc *= wv * fine * (.88 + .24 * vn(vR * 9.)); if (e1 < .022) cc = mix(uC2, uC1, .35) * .8; float sH = vn(vR * vec3(7., 11., 9.)) + wv * .12; diffuseColor.rgb = cc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec2 dh = vec2(dFdx(sH), dFdy(sH)) * .03; vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`);
  };
  m.customProgramCacheKey = () => 'cloth'; return m;
}
const irisTex = new Map();
function iris(color, kind) {
  const k = color + kind; if (irisTex.has(k)) return irisTex.get(k);
  const t = canvasTex(256, 128, (c, w, h) => { // the front of the eye is the middle of the texture
    c.fillStyle = '#b5a696'; c.fillRect(0, 0, w, h); const base = new T.Color(color), css = (m, l) => '#' + base.clone().lerp(new T.Color(l), m).getHexString(); c.save(); c.translate(w / 2, h / 2); const R = 49;
    c.fillStyle = '#14100e'; c.beginPath(); c.arc(0, 0, R + 4, 0, 7); c.fill(); const g = c.createRadialGradient(0, 0, 6, 0, 0, R); g.addColorStop(0, css(0.5, '#e8c98a')); g.addColorStop(0.55, css(0.18, '#d9a860')); g.addColorStop(0.85, css(0.25, '#000000')); g.addColorStop(1, '#17110d'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    const Rn = rng(5); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + Rn() * 0.05; c.strokeStyle = Rn() > 0.5 ? 'rgba(255,225,170,.22)' : 'rgba(20,10,5,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a) * (R - 3 - Rn() * 8), Math.sin(a) * (R - 3 - Rn() * 8)); c.stroke(); }
    c.fillStyle = '#060405'; c.beginPath(); if (kind === 'slit') c.ellipse(0, 0, 11, 27, 0, 0, 7); else c.arc(0, 0, 20, 0, 7); c.fill(); c.restore();
  });
  irisTex.set(k, t); return t;
}
const C = c => new T.Color(c), PROXY = new T.SphereGeometry(1, 10, 8), PROXYM = new T.MeshBasicMaterial(); PROXY.userData.shared = PROXYM.userData.shared = true;

// where each slot sits when shown on its own (for shop pictures)
export function wearThumb(id, dye) {
  const slot = WEAR[id].slot;
  if (slot === 'body') { const p = new Pet(cleanPet({ species: 'dog', stage: 5, wear: { body: id }, dye: dye ? { body: dye } : {}, look: { ...freshLook('dog'), fur: '#b9a68c', belly: '#c9bba4', accent: '#a8967c' } }), 1, { thumb: true, plain: true }); p.bare(); p.update(0.001); return rot(p.root, 0, -0.75, 0); }
  const g = WEAR_MODEL[id](); if (dye) dyeModel(g, dye); if (slot === 'feet') return rot(grp(at(g, 0, 0, 0)), 0.25, -0.7, 0);
  return rot(grp(g), slot === 'neck' ? 0.35 : 0.12, slot === 'back' ? Math.PI + 0.5 : slot === 'tail' ? Math.PI + 0.35 : -0.5, 0);
}

const fr2 = x => x - Math.floor(x);
export class Pet {
  constructor(d, lod = 0, o = {}) {
    this.root = new T.Group(); this.lod = lod; this.thumb = !!o.thumb; this.plain = !!o.plain; this.fit = this.fitTo = 1; this.surge = 0; this.burn = 0;
    if (o.light) { this.light = new T.PointLight('#ffffff', 0, 7, 1.7); this.root.add(this.light); }
    this.t = Math.random() * 10; this.speed = 0; this.sit = 0; this.lie = 0; this.pose = 'stand'; this.ph = Math.random() * 6;
    this.joy = 0; this.sad = 0; this.blink = 1 + Math.random() * 3; this.hop = 0; this.chew = 0; this.look = 0; this.lookTo = 0; this.nod = 0; this.nodTo = 0; this.spin = 0; this.shake = 0; this.lean = 0; this.mud = 0; this.wet = 0; this.drowsy = 0; this.earT = 0; this.roar = 0; this.paw = 0; this.bow = 0; this.pawK = 0; this.bowK = 0;
    this.set(d);
  }
  set(d) { this.d = d; this.build(); }
  get bulk() { return bulk(this.d.species, this.d.stage, this.d.breed); }
  get size() { return this.bulk * tall(this.d.species, this.d.stage >= 7 ? this.d.breed : '') * this.fit; } // how tall it looks, for cameras and furniture

  build() {
    if (this.bob) { dispose(this.bob); this.skel.dispose(); this.root.remove(this.bob); if (this.aura?.ring) { this.root.remove(this.aura.ring); this.aura.ring.geometry.dispose(); this.aura.ring.material.dispose(); } }
    const d = this.d, sp = d.species; if (d.au) this.mood(d.au[0] / 4, d.au[1] / 4, d.au[2] / 4);
    const Lk = d.look, W = d.wear || {}, b = this.b = body(sp, d.stage, this.lod, d.breed), A = b.A, S = this.S = A.S, st = d.stage, evo = this.evo = { ...SPECIES[sp].evo, aura: furAura(Lk.fur).color }, bob = this.bob = new T.Group(); this.root.add(bob);
    this.A = A; this.bones = {}; this.flaps = []; const list = A.B.map(q => { const n = new T.Bone(); this.bones[q.n] = n; return n; });
    A.B.forEach((q, i) => { const par = q.par && A.B.find(x => x.n === q.par); list[i].position.set(q.p[0] - (par ? par.p[0] : 0), q.p[1] - (par ? par.p[1] : 0), q.p[2] - (par ? par.p[2] : 0)); list[i].userData.rest = list[i].position.clone(); (par ? this.bones[q.par] : bob).add(list[i]); });
    bob.updateMatrixWorld(true); this.skel = new T.Skeleton(list, A.B.map(q => new T.Matrix4().makeTranslation(-q.p[0], -q.p[1], -q.p[2])));
    const bare = S.skin !== 'fur', scales = S.skin === 'scales', clothOn = !!CLOTHES[W.body] && !A.bird, cl = new T.Vector4(A.hz + (W.body === 'tutu' ? A.BL * 0.3 : A.BL * 0.12), A.cz + A.cr * 0.62, A.leg * 0.72, clothOn ? 1 : 0), auC = auraColor(evo, st), furL = A.fur * (st === 6 ? 1.15 : 1);
    const eR = b.eyes[1].p; this.u = { uFur: { value: C(Lk.fur) }, uBelly: { value: C(Lk.belly) }, uAcc: { value: C(Lk.accent) }, uPink: { value: C(scales ? Lk.belly : S.skin === 'hide' ? '#b08a84' : '#d8b0a4') }, uLen: { value: furL }, uTime: U.time, uMove: { value: 0 }, uCloth: { value: cl }, uStyle: { value: W.head && !OPEN_HAT.has(W.head) ? 0 : STY[Lk.style] || 0 }, uHead: { value: new T.Vector3(...A.hd) }, uH: { value: A.H }, uDens: { value: (this.lod ? 120 : 185) * (A.hd[1] > 1.3 ? 0.85 : 1) }, uMud: { value: 0 }, uWetFur: { value: 0 }, uLeg: { value: A.leg }, uPat: { value: PAT[Lk.pattern] || 0 }, uEyeR: { value: new T.Vector3((eR[0] - A.hd[0]) / A.H, (eR[1] - A.hd[1]) / A.H, (eR[2] - A.hd[2]) / A.H) }, uSunCol: U.sunCol,
      uRuff: { value: 0 }, uWool: { value: S.wool || 0 }, uTip: { value: 0 }, uGal: { value: 0 }, uGalC: { value: C(evo.aura) }, uMark: { value: st >= 3 && !this.plain ? MARK[evo.mark] || 0 : 0 }, uMarkC: { value: C(evo.aura).lerp(C('#ffffff'), st >= 7 ? 0.3 : 0) }, uMarkK: { value: MARK_K[st - 1] }, uRad: { value: d.rad ? 1 : 0 }, uBurn: { value: 0 }, uSkin: { value: st >= 7 ? skinNo(sp, Lk.skin) : 0 }, uSh: { value: new T.Vector4(A.cz, A.cy, A.hz, A.hy) }, uCoat: { value: S.coat ?? (COATS[sp] && !(sp === 'deer' && st > 4) ? COATS[sp] : 0) } };
    const layers = bare ? 1 : this.lod ? 10 : phone ? 14 : 26, fm = furMaterial(this.u, S.skin), fur = new T.SkinnedMesh(furGeo(b, layers), fm), bind = m => { m.bind(this.skel, new T.Matrix4()); m.frustumCulled = false; m.raycast = () => {}; bob.add(m); return m; };
    fur.receiveShadow = true; bind(fur); this.fur = fur;
    const sh = new T.SkinnedMesh(b.g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; bind(sh);
    if (clothOn) { const [c0, c2, kind, rough] = CLOTHES[W.body], c1 = (d.dye && d.dye.body) || c0, cm = new T.SkinnedMesh(clothGeo(b), clothMaterial({ uCloth: { value: cl }, uC1: { value: C(c1) }, uC2: { value: C(c2) }, uKind: { value: kind }, uOff: { value: 0.018 + A.fur * 0.16 }, uLeg: { value: A.leg } }, rough)); cm.castShadow = cm.receiveShadow = true; bind(cm); }
    // simple unseen shapes stand in for the body when it is touched or tapped
    for (const [bo, r] of [['body', A.cr * 1.25], ['hips', A.hr * 1.3], ['spine', A.cr * 1.1], ['head', A.H * 1.3]]) { const m = new T.Mesh(PROXY, PROXYM); m.scale.setScalar(r); m.visible = false; this.bones[bo].add(m); }
    this.buildFace(b, A, Lk, sp, st, auC); this.buildNature(b, A, Lk, sp, st, evo); this.buildWear(b, A, W, d);
    const ev = this.plain ? { moving: [], orbit: null, ruff: 0, gal: 0, tip: 0 } : buildEvo(this, b, A, d, evo, { feather: featherWing, petal: petalWing }); this.orbit = ev.orbit; this.moving = ev.moving;
    this.u.uRuff.value = ev.ruff + (S.mane ? [0, 0.1, 0.5, 1.1, 1.8, 2.1, 2.2][st - 1] : 0); this.u.uTip.value = ev.tip; this.u.uGal.value = ev.gal;
    this.aura = this.plain ? null : buildAura(this, b, A, d, evo, bind);
    if (this.light) { this.light.color.copy(auC); this.light.intensity = this.lightK = LIGHT_K[st - 1]; this.light.position.set(0, A.hd[1] * 0.8, A.cz + 0.3); this.light.distance = st >= 7 ? 13 : 7; }
    this.g = rig(this); this.rs = this.bulk * S.k * 0.98; this.root.scale.setScalar(this.rs * this.fit);
  }
  bare() { this.body.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.visible = false; }); }

  buildFace(b, A, Lk, sp, st, auC) {
    const S = A.S, H = this.head = this.bones.head, hd = A.hd, loc = p => [p[0] - hd[0], p[1] - hd[1], p[2] - hd[2]], er = b.er, kind = S.nose; this.body = this.bones.body; this.neck = this.bones.neck;
    const gl = st >= 7 ? 0.95 : st >= 4 ? 0.16 + (st - 4) * 0.12 : 0, eyeM = new T.MeshPhysicalMaterial({ map: iris(st >= 4 ? '#' + C(Lk.eyes).lerp(auC, st >= 7 ? 0.55 : 0.3).getHexString() : Lk.eyes, A.iris), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, emissive: auC, emissiveIntensity: gl }); if (gl) eyeM.emissiveMap = eyeM.map;
    const furC = C(sp === 'panda' || sp === 'raccoon' ? Lk.accent : Lk.fur), lidM = new T.MeshStandardMaterial({ color: furC.clone().lerp(C('#2a1f1a'), 0.3), roughness: 0.9 }), rim = new T.MeshStandardMaterial({ color: '#17110f', roughness: 0.5 }), lip = new T.MeshStandardMaterial({ color: '#3a2420', roughness: 0.7 });
    const ball0 = new T.SphereGeometry(1, 28, 20); ball0.rotateY(-Math.PI / 2); const half = new T.SphereGeometry(1.045, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); this.lids = []; this.eyeG = []; this.rims = [];
    b.eyes.forEach(({ p, d }, i) => {
      const g = new T.Group(), q = loc(p), o = [d[0] * 0.62, d[1] * 0.35, d[2] + 0.45]; g.position.set(q[0] - d[0] * er * 0.76, q[1] - d[1] * er * 0.76, q[2] - d[2] * er * 0.76); H.add(g); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...o).normalize()); g.scale.setScalar(er);
      const eb = new T.Mesh(ball0, eyeM); g.add(eb); this.eyeG.push(eb);
      const up = new T.Mesh(half, lidM), lo = new T.Mesh(half, lidM); lo.rotation.x = Math.PI; const U1 = new T.Group(), L1 = new T.Group(); U1.add(up); L1.add(lo); g.add(U1, L1); this.lids.push([U1, L1]); const tilt = (i ? -1 : 1) * (['fox', 'cat', 'wolf', 'tiger', 'lion', 'cheetah', 'snowleopard'].includes(sp) ? 0.22 : 0.08) * (st >= 7 ? 1.6 : 1); U1.rotation.z = L1.rotation.z = tilt; U1.rotation.order = L1.rotation.order = 'ZXY';
      const rg = new T.Mesh(new T.TorusGeometry(0.8, 0.13, 8, 30), rim); rg.scale.set(1.08, 0.84, 1); rg.position.z = 0.6; rg.rotation.z = tilt; g.add(rg); this.rims.push(rg);
      if (st >= 7 && !this.thumb) { const s = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: auC, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.position.z = 1.2; s.scale.setScalar(4.2); s.raycast = () => {}; g.add(s); }
    });
    if (A.bird) { // beak
      const [r0, t1] = A.beak.map(loc), bm = surf('grain', mute(Lk.accent, 1, 0.85), { roughness: 0.35, bump: 0.004, scale: 3 }), dk = surf('grain', '#2a2420', { roughness: 0.4, bump: 0.004 }); if (S.crestUp) { const q = loc(project(A.P, [0, hd[1] + A.H * 0.9, hd[2]], -0.01)), cm = surf('fabric', mute(Lk.accent, 1, 1), { scale: 5, roughness: 0.8 }); for (let i = -2; i <= 2; i++) H.add(horn([[q[0] + i * 0.014, q[1] - 0.01, q[2]], [q[0] + i * 0.035, q[1] + A.H * 0.5, q[2] - A.H * 0.35], [q[0] + i * 0.06, q[1] + A.H * (0.75 - Math.abs(i) * 0.12), q[2] - A.H * 0.95]], 0.014, 0.004, cm, { n: 8, sides: 6 })); }
      if (S.bill) { for (const [y, k] of [[0.012, 1], [-0.012, 0.9]]) { const m = new T.Mesh(new T.SphereGeometry(1, 20, 14), y > 0 ? bm : surf('grain', '#' + new T.Color(Lk.accent).multiplyScalar(0.8).getHexString(), { roughness: 0.4, bump: 0.004 })); m.scale.set(A.s1 * 1.15 * k, 0.017, (t1[2] - r0[2]) * 0.62 * k); m.position.set(0, (r0[1] + t1[1]) / 2 + y, (r0[2] + t1[2]) / 2 + 0.02); m.rotation.x = -0.06 - y * 6; m.castShadow = true; H.add(m); } return; }
      for (const [y, m, k] of [[0.018, dk, 1], [-0.016, bm, 0.85]]) H.add(horn([[r0[0], r0[1] + y, r0[2]], [0, (r0[1] + t1[1]) / 2 + y * 0.8 + 0.008, (r0[2] + t1[2]) / 2], [t1[0], t1[1] + y * 0.2, t1[2]]], A.s1 * 0.8 * k, 0.006, sp === 'penguin' || sp === 'owl' ? m : bm, { n: 12, sides: 12 })); return;
    }
    // nose, nostrils, mouth
    const nc = loc(b.nose), k = A.s2, small = kind === 'small', none = kind === 'none' || kind === 'snout' || kind === 'hoof' || kind === 'wide', noseM = new T.MeshPhysicalMaterial({ color: small ? (S.hoof ? '#4a3a36' : '#a86a66') : kind === 'pig' ? C(Lk.accent).lerp(C('#d88a80'), 0.4) : kind === 'cow' ? '#c98f86' : kind === 'snout' || kind === 'none' ? C(Lk.fur).multiplyScalar(0.5) : '#1c1716', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35 });
    const ns = new T.Mesh(new T.SphereGeometry(1, 22, 16), noseM), nw = k * ({ small: 0.36, pig: 0.8, cow: 0.72, koala: 0.5, snub: 0.62, hoof: 0.5 }[kind] || (sp === 'fox' ? 0.52 : 0.5));
    if (!none) { ns.scale.set(nw, nw * ({ koala: 1.25, pig: 0.8, cow: 0.6, snub: 0.55 }[kind] || 0.72), nw * ({ pig: 0.3, cow: 0.5 }[kind] || 0.62)); ns.position.set(nc[0], nc[1] - nw * (kind === 'koala' ? -0.15 : 0.12), nc[2] - nw * (kind === 'pig' ? 0.02 : kind === 'cow' ? 0.22 : 0.1)); ns.rotation.x = kind === 'pig' ? 0 : -0.25; H.add(ns); if (kind === 'big' || small) { const pt = new T.Mesh(new T.SphereGeometry(1, 12, 10), noseM); pt.scale.set(nw * 0.4, nw * 0.55, nw * 0.4); pt.position.set(nc[0], nc[1] - nw * 0.6, nc[2] - nw * 0.16); H.add(pt); } }
    if (kind === 'pig') ns.position.set(0, A.tip[1] - hd[1], A.tip[2] - hd[2] + k * 1.16);
    const hole = new T.MeshBasicMaterial({ color: '#070505' }); if (!S.trunk) for (const s of [-1, 1]) { const n = new T.Mesh(new T.SphereGeometry(1, 10, 8), hole); if (kind === 'pig') { n.scale.set(k * 0.13, k * 0.2, k * 0.1); n.position.set(s * k * 0.32, A.tip[1] - hd[1] + k * 0.04, A.tip[2] - hd[2] + k * 1.36); } else if (kind === 'hoof') { const q = loc(project(A.P, [s * k * 0.55, A.tip[1] + k * 0.15, A.tip[2] + k * 0.75], -0.002)); n.scale.set(k * 0.16, k * 0.22, k * 0.13); n.rotation.z = s * -0.5; n.position.set(...q); } else { n.scale.set(nw * 0.2, nw * 0.16, nw * 0.2); n.position.set(nc[0] + s * nw * (none ? 0.75 : 0.42), nc[1] - nw * 0.08, nc[2] + nw * (none ? -0.1 : 0.34)); } H.add(n); }
    if (!S.trunk) {
      const mp = [], yy = A.tip[1] - k * 0.5, fz = A.tip[2]; for (const s of [-1, 1]) { const raw = [[0, yy + k * 0.12, fz + k], [s * k * 0.35, yy - k * 0.08, fz + k * 0.8], [s * k * 0.75, yy - k * 0.02, fz + k * 0.2], [s * k * 1.0, yy + k * 0.04, fz - A.sl * 0.35], [s * A.s1 * 0.92, yy + k * 0.2, fz - A.sl * 0.75]]; mp.push(raw.map(p => new T.Vector3(...loc(project(A.P, p, 0.002))))); }
      for (const pts of mp) H.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, k * 0.026, 6), lip));
      if (!none && kind !== 'pig') { const a = project(A.P, [0, b.nose[1] - nw, b.nose[2] + 0.02], 0.002); H.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(...loc(a)), mp[0][0]]), 4, k * 0.024, 6), lip)); }
    }
    if (S.skin === 'fur' && !S.hoof && !A.bird && !['panda', 'koala', 'polarbear', 'bear', 'monkey', 'sloth'].includes(sp)) { const dark = ['fox', 'dog', 'wolf', 'badger'].includes(sp), wm = new T.MeshStandardMaterial({ color: dark ? '#2b2422' : '#efe9e0', roughness: 0.6 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const o = [s * k * 0.95, A.tip[1] - k * (0.25 - i * 0.12), A.tip[2] - k * (0.3 + i % 2 * 0.35)], p0 = loc(project(A.P, o, 0)), Lw = (dark || sp === 'capybara' ? 0.07 : 0.16) * (0.8 + A.g * 0.3), pts = [0, 0.5, 1].map(t => new T.Vector3(p0[0] + s * Lw * t, p0[1] + (i - 2) * 0.018 * t - t * t * 0.035, p0[2] - 0.05 * t * t + 0.02 * t)); H.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 6, 0.0018, 4), wm)); } }
  }
  // things an animal is born with: horns, quills, shell, beard, curly tail, dragon wings
  buildNature(b, A, Lk, sp, st, evo) {
    const S = A.S, H = this.head, hd = A.hd, loc = p => [p[0] - hd[0], p[1] - hd[1], p[2] - hd[2]];
    const kit = {}; for (let s = 4; s <= (this.plain ? 0 : st); s++) for (const e of evo.kit[s - 4]) { const [k, v] = e.split(':'); kit[k] = v ?? true; }
    if (sp === 'dragon') this.buildDragon(H, A, b, Lk, loc);
    if (S.horns === 'uni') { const q = loc(project(A.P, [0, hd[1] + A.H * 0.62, hd[2] + A.H * 0.7], -0.01)), L0 = A.H * [0.9, 1.15, 1.4, 1.65, 1.9, 2.1, 2.6][st - 1]; if (!kit.horns) H.add(horn([[q[0], q[1], q[2]], [q[0], q[1] + L0 * 0.4, q[2] + L0 * 0.2], [q[0], q[1] + L0 * 0.86, q[2] + L0 * 0.46]], 0.03, 0.003, crystal(evo.aura, st >= 7 ? 1.1 : 0.55), { twist: 20, sides: 14, n: 40 })); }
    else if (S.horns === 'rhino') { const m = surf('bark', '#c4b8a4', { scale: 5, bump: 0.015, roughness: 0.5 }), k = [0.35, 0.5, 0.7, 0.9, 1.05, 1.15, 1.45][st - 1]; [[A.tip[2] - 0.02, 0.3, 0.055], [A.tip[2] - A.sl * 0.62, 0.15, 0.045]].forEach(([z, L0, r0]) => { const q = loc(project(A.P, [0, A.tip[1] + 0.5, z], -0.012)); H.add(horn([[0, q[1], q[2]], [0, q[1] + L0 * 0.5 * k, q[2] + 0.07 * k], [0, q[1] + L0 * k, q[2] + 0.04 * k]], r0 * Math.sqrt(k), 0.005, m, { n: 16, sides: 12 })); }); }
    else if (S.horns && !kit.horns) naturalHorns(S.horns, A.H, st, v => loc(project(A.P, [v[0], hd[1] + v[1], hd[2] + v[2]], -0.01)), m => H.add(m));
    if (S.beard && st > 1) { const q = loc(project(A.P, [0, A.tip[1] - 0.2, A.tip[2] - 0.02], -0.006)), m = surf('bark', mute(Lk.belly, 0.9, 0.92), { scale: 8, bump: 0.02 }); for (let i = -2; i <= 2; i++) H.add(horn([[q[0] + i * 0.012, q[1] + 0.01, q[2]], [q[0] + i * 0.014, q[1] - 0.06, q[2] - 0.01], [q[0] + i * 0.006, q[1] - 0.13 - (2 - Math.abs(i)) * 0.012, q[2] - 0.03]], 0.014, 0.002, m, { n: 8, sides: 6 })); }
    if (S.curly) { const p0 = project(A.P, [0, A.hy + A.hr * 0.35, A.hz - 1], 0), r = A.B.find(q => q.n === 'hips').p, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = t * 8.4; pts.push([p0[0] - r[0] + Math.sin(a) * 0.045 * (0.4 + t), p0[1] - r[1] + (1 - Math.cos(a)) * 0.04 * (0.5 + t * 0.6), p0[2] - r[2] - t * 0.1]); } this.bones.hips.add(horn(pts, 0.02, 0.009, surf('grain', mute(Lk.fur, 0.95, 0.95), { roughness: 0.7, bump: 0.01 }), { n: 40, sides: 8 })); }
    if (S.teeth) { const q = loc([0, A.tip[1] - A.s2 * 0.85, A.tip[2] + A.s2 * 0.5]); for (const s of [-1, 1]) H.add(ball(A.s2 * 0.2, '#f0c070', q[0] + s * A.s2 * 0.2, q[1], q[2], 0.85, 1.7, 0.4)); }
    if (S.gills) { const m = surf('grain', mute(Lk.accent, 1, 1), { roughness: 0.5, bump: 0.01, scale: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p0 = loc(project(A.P, [s * A.H * 1.2, hd[1] + A.H * (0.45 - i * 0.3), hd[2] - A.H * 0.55], -0.01)), L0 = A.H * (1.15 - i * 0.12), up = 0.75 - i * 0.5, e = t => [p0[0] + s * L0 * t * 0.8, p0[1] + L0 * t * up, p0[2] - L0 * t * 0.35]; H.add(horn([e(0), e(0.5), e(1)], A.H * 0.1, A.H * 0.03, m, { n: 10, sides: 8 })); for (let j = 1; j <= 5; j++) { const a = e(j / 5.5); for (const k of [-1, 1]) H.add(horn([a, [a[0] + s * 0.015, a[1] + k * A.H * 0.12, a[2] - A.H * 0.1], [a[0] + s * 0.02, a[1] + k * A.H * 0.16, a[2] - A.H * 0.26]], A.H * 0.035, 0.003, m, { n: 5, sides: 5 })); } } }
    if (S.ridge) { const m = surf('grain', '#' + new T.Color(Lk.fur).multiplyScalar(0.62).getHexString(), { scale: 4, bump: 0.02 }); for (let i = 0; i < 12; i++) { const t = i / 11, z = A.cz + A.cr * 0.5 - t * (A.cz - A.hz + A.cr + A.hr), bo = t < 0.4 ? 'body' : t < 0.7 ? 'spine' : 'hips', r = A.B.find(q => q.n === bo).p; for (const s of [-1, 1]) { const p = project(A.P, [s * A.cr * 0.28, A.cy + 0.5, z]), c = cone(0.028, 0.06, m, p[0] - r[0], p[1] - r[1] + 0.014, p[2] - r[2], 5); this.bones[bo].add(c); } } for (const e of A.B.filter(q => /^t\d$/.test(q.n))) for (let j = 0; j < 2; j++) this.bones[e.n].add(cone(0.022, 0.06, m, 0, 0.1 - (+e.n[1]) * 0.016, -0.1 - j * 0.13, 5)); }
    if (S.claws) for (const n of ['fpL', 'fpR', 'hkL', 'hkR']) { const r = A.B.find(q => q.n === n).p; for (let i = -1; i <= 1; i++) this.bones[n].add(horn([[i * A.pr * 0.5, A.pr * 0.6 - r[1], (n[0] === 'f' ? A.cz : A.hz) + A.pr * 1.6 - r[2]], [i * A.pr * 0.55, A.pr * 0.45 - r[1], (n[0] === 'f' ? A.cz : A.hz) + A.pr * 2.3 - r[2]], [i * A.pr * 0.55, 0.01 - r[1], (n[0] === 'f' ? A.cz : A.hz) + A.pr * 2.6 - r[2]]], 0.014, 0.004, surf('grain', '#4a4038', { roughness: 0.4, bump: 0.004 }), { n: 6, sides: 6 })); }
    if (S.wingsN && !kit.wings) for (const s of [-1, 1]) { const g = featherWing(s, '#f2f4ff', '#ffffff', 0.9 * A.cr / 0.2, null); g.position.set(s * A.cr * 0.45, b.back[1] - A.B[0].p[1] - A.cr * 0.15, b.back[2] - A.B[0].p[2]); this.bones.body.add(g); this.flaps.push({ g, s, a: 0.2 }); }
    if (S.spines) this.buildQuills(b, A, Lk, kit, evo, st);
    if (S.shell) this.buildShell(b, A, Lk, kit, evo, st);
  }
  buildQuills(b, A, Lk, kit, evo, st) {
    const P = b.g.attributes.position.array, N = b.g.attributes.normal.array, M = b.g.attributes.aM.array, Q = b.g.attributes.aN.array, ok = []; for (let i = 0; i < P.length / 3; i++) if (M[i * 4 + 1] > 0.6 && N[i * 3 + 1] > -0.2) ok.push(i);
    const R = rng(19), k = +kit.quills || 0, n = Math.min(ok.length, this.lod ? 220 : 460), geo = new T.ConeGeometry(0.0075 + k * 0.003, 1, k ? 5 : 6); geo.translate(0, 0.5, 0); const col = new Float32Array(geo.attributes.position.count * 3), c0 = C(Lk.accent), c1 = C(k ? evo.aura : '#f0e2c8'); for (let i = 0; i < geo.attributes.position.count; i++) { const t = geo.attributes.position.getY(i), c = c0.clone().lerp(c1, t > 0.5 ? 1 : 0.15); col.set([c.r, c.g, c.b], i * 3); } geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: k ? 0.15 : 0.6, emissive: C(evo.aura), emissiveIntensity: k * 0.35, flatShading: k > 0 }), by = { body: [], spine: [], hips: [] }; for (let j = 0; j < n; j++) { const i = ok[Math.floor(R() * ok.length)], z = P[i * 3 + 2]; by[z > A.cz - A.BL * 0.12 ? 'body' : z > A.hz + A.BL * 0.14 ? 'spine' : 'hips'].push(i); }
    const mx = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), L0 = (0.085 + k * 0.055) * (0.7 + A.g * 0.4);
    for (const [bo, l] of Object.entries(by)) { if (!l.length) continue; const r = A.B.find(x => x.n === bo).p, im = new T.InstancedMesh(geo, mt, l.length); l.forEach((i, j) => { v.set(N[i * 3] + (R() - 0.5) * 0.5, N[i * 3 + 1] + (R() - 0.5) * 0.4 + 0.1, N[i * 3 + 2] - 0.75 + (R() - 0.5) * 0.5).normalize(); q.setFromUnitVectors(up, v); mx.compose(new T.Vector3(P[i * 3] - r[0] - v.x * 0.01, P[i * 3 + 1] - r[1] - v.y * 0.01, P[i * 3 + 2] - r[2] - v.z * 0.01), q, new T.Vector3(1, L0 * (0.75 + R() * 0.5), 1)); im.setMatrixAt(j, mx); }); im.castShadow = true; im.frustumCulled = false; im.raycast = () => {}; this.bones[bo].add(im); }
  }
  buildShell(b, A, Lk, kit, evo, st) {
    const bl = A.S.belly, rx = bl * 1.5, ry = bl * 1.28, rz = A.BL * 0.72, g = new T.SphereGeometry(1, 64, 26, 0, Math.PI * 2, 0, Math.PI * 0.54), p = g.attributes.position, col = new Float32Array(p.count * 3), cells = [[0, 1, 0], [0, 0.75, 0.66], [0, 0.75, -0.66]]; for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * 6.283; cells.push([Math.cos(a) * 0.72, 0.62, Math.sin(a) * 0.72]); } for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; cells.push([Math.cos(a), 0.1, Math.sin(a)]); }
    const c1 = C(Lk.accent).lerp(C('#6a5030'), 0.45), c2 = c1.clone().multiplyScalar(0.35), tone = cells.map((_, i) => 0.8 + ((i * 37) % 10) / 22);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let d1 = 9, d2 = 9, id = 0; cells.forEach((q, j) => { const l = Math.hypot(...q), d = Math.hypot(x - q[0] / l, y - q[1] / l, z - q[2] / l); if (d < d1) { d2 = d1; d1 = d; id = j; } else if (d < d2) d2 = d; }); const e = Math.min(1, (d2 - d1) * 5), h = 1 + e * 0.07 - (1 - e) * 0.02 + (d1 < 0.12 ? 0.02 : 0); p.setXYZ(i, x * h, y * h, z * h); const c = c2.clone().lerp(c1, Math.min(1, e * 1.6)).multiplyScalar(tone[id]); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const type = kit.shell, m = new T.Mesh(g, dressColor(new T.MeshStandardMaterial({ vertexColors: true, roughness: type ? 0.35 : 0.6, emissive: C(evo.aura), emissiveIntensity: type === 'crystal' ? 0.2 : 0 }))); m.castShadow = m.receiveShadow = true; m.scale.set(rx, ry, rz);
    const r = A.B.find(q => q.n === 'spine').p, o = grp(m, sc(tor(1, 0.06, surf('grain', '#' + c1.clone().multiplyScalar(0.8).getHexString(), { scale: 3 }), 0, 0, 0).rotateX(Math.PI / 2), rx * 1.03, 1, rz * 1.03)); o.children[1].scale.set(rx * 1.02, rz * 1.02, ry * 0.6); o.position.set(0, A.cy - r[1] - A.cr * 0.06, (A.cz + A.hz) / 2 - r[2]); this.bones.spine.add(o);
    if (type === 'moss') for (let i = 0; i < 26; i++) { const R = i * 2.4, e = 0.25 + (i % 5) * 0.12; o.add(ball(0.035, i % 3 ? '#6b8a3f' : '#8fae4f', Math.cos(R) * rx * e, ry * Math.sqrt(Math.max(0, 1 - e * e)) * 1.02, Math.sin(R) * rz * e, 1.2, 0.6, 1.2)); }
    if (type === 'gem' || type === 'crystal') { const cm = crystal('#' + auraColor(evo, st).getHexString(), st >= 7 ? 1.3 : 0.9); cells.slice(0, type === 'crystal' ? 9 : 5).forEach(([x, y, z], i) => { const l = Math.hypot(x, y, z), m2 = new T.Mesh(new T.CylinderGeometry(0, 1, 1, 5), cm), h = (type === 'crystal' ? 0.3 : 0.1) * (i ? 0.75 : 1.15) * A.cr / 0.16; m2.scale.set(0.05, h, 0.05); m2.position.set(x / l * rx * 1.04, y / l * ry * 1.06 + h * 0.3, z / l * rz * 1.04); m2.rotation.set(z / l * 0.8, i, -x / l * 0.8); m2.castShadow = true; o.add(m2); }); }
  }
  buildDragon(H, A, b, Lk, loc) {
    const big = this.d.stage >= 7 ? 1.4 : 1, horn0 = surf('bark', '#cbb894', { scale: 5, bump: 0.02, roughness: 0.6 }); for (const s of [-1, 1]) { const p = loc(project(A.P, [s * A.H * 0.5, A.hd[1] + A.H * 0.75, A.hd[2] - A.H * 0.35])); H.add(horn([[p[0], p[1] - 0.01, p[2]], [p[0] + s * 0.03, p[1] + 0.08 * big, p[2] - 0.08], [p[0] + s * 0.07, p[1] + 0.13 * big, p[2] - 0.24 * big]], 0.036, 0.005, horn0, { ridge: 60 })); }
    const acc = surf('grain', mute(Lk.accent, 0.9, 0.9), { scale: 4, bump: 0.02 }), B = this.bones, put = (bo, y, z, k) => { const r = A.B.find(q => q.n === bo).p, p = project(A.P, [0, y, z]); B[bo].add(rot(sc(cone(0.05 * k, 0.13 * k, acc, p[0] - r[0], p[1] - r[1] + 0.03 * k, p[2] - r[2], 8), 0.35, 1, 1), -0.35)); };
    for (let i = 0; i < 9; i++) { const t = i / 8, z = A.cz + A.cr * 0.6 - t * (A.cz - A.hz + A.cr + A.hr); put(t < 0.4 ? 'body' : t < 0.7 ? 'spine' : 'hips', A.cy + 0.5, z, 1.1 - Math.abs(t - 0.4) * 0.6); }
    const ev = this.d.stage >= 7, mem = new T.MeshStandardMaterial({ color: C(Lk.accent).lerp(C(ev ? '#7fb8ff' : '#e0a070'), ev ? 0.45 : 0.25), side: T.DoubleSide, roughness: 0.45, emissive: ev ? C('#4a6aff') : C(Lk.accent), emissiveIntensity: ev ? 0.45 : 0.08 });
    for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.2, 0.4, 0.4, 0.5, 0.62, 0.62); sh.quadraticCurveTo(0.6, 0.35, 0.72, 0.2); sh.quadraticCurveTo(0.5, 0.2, 0.46, 0.0); sh.quadraticCurveTo(0.3, 0.06, 0.2, -0.12); sh.quadraticCurveTo(0.1, -0.06, 0, 0); const gm = new T.ShapeGeometry(sh, 10), p = gm.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * s, p.getY(i), -p.getX(i) * 0.35 + Math.sin(p.getX(i) * 9) * 0.02); gm.computeVertexNormals(); const g = grp(new T.Mesh(gm, mem), tube([[0, 0, 0], [s * 0.2, 0.36, -0.07], [s * 0.62, 0.62, -0.22]], 0.02, acc, 'dwa' + s), tube([[s * 0.2, 0.36, -0.07], [s * 0.5, 0.3, -0.17], [s * 0.72, 0.2, -0.25]], 0.012, acc, 'dwb' + s), tube([[s * 0.2, 0.36, -0.07], [s * 0.36, 0.15, -0.13], [s * 0.46, 0, -0.16]], 0.011, acc, 'dwc' + s)); g.children[0].castShadow = true; g.position.set(s * A.cr * 0.5, A.cr * 0.75, -A.cr * 0.4); g.scale.setScalar(0.62 + A.g * 0.35); this.bones.body.add(g); this.flaps.push({ g, s, a: 0.3, dragon: 1 }); }
  }
  buildWear(b, A, W, d) {
    const H = this.head, B = this.bones.body, hd = A.hd, bp = A.B[0].p, S = A.S;
    const add = (slot, par, pos, k, rx = 0) => { if (!W[slot] || !WEAR_MODEL[W[slot]]) return null; const g = WEAR_MODEL[W[slot]](); if (d.dye && d.dye[slot]) dyeModel(g, d.dye[slot]); g.position.set(...pos); g.scale.setScalar(k); g.rotation.x = rx; par.add(g); if (g.userData.flap) g.children.forEach((c, i) => this.flaps.push({ g: c, s: i ? 1 : -1, a: 0.45 })); return g; };
    const hk = A.H / 0.37, top = b.top[1] - hd[1], phones = W.head === 'phones' || W.head === 'earmuffs'; const hg = add('head', H, [0, phones ? A.H * 0.92 : top - A.H * (DROP[W.head] ?? 0.02), -A.H * 0.12], phones ? A.H * S.hw / 0.47 : hk * 0.92, phones ? 0 : -0.14); if (hg && phones) hg.position.y = A.H * 0.98;
    const eyeMid = [0, (b.eyes[0].p[1] + b.eyes[1].p[1]) / 2 - hd[1], Math.max(b.eyes[0].p[2], b.eyes[1].p[2]) - hd[2]], sp = Math.abs(b.eyes[1].p[0]), fz = project(A.P, [0, b.eyes[0].p[1], hd[2] + A.H * 3])[2] - hd[2]; const fg = add('face', H, [0, eyeMid[1], Math.max(eyeMid[2] + b.er * 0.9, fz * 0.92)], Math.min(Math.max(sp, A.H * 0.36), A.H * 0.5) / 0.2); if (fg && W.face === 'rednose') { fg.position.set(b.nose[0] - hd[0], b.nose[1] - hd[1], b.nose[2] - hd[2] + A.H * 0.035); fg.scale.setScalar(A.H * 0.16); }
    // neck ring sits where the neck is narrowest
    const nx = [0, (A.nb[1] * 0.62 + hd[1] * 0.38), (A.nb[2] * 0.62 + hd[2] * 0.38)], dir = [0, hd[1] - A.nb[1], hd[2] - A.nb[2]], dl = Math.hypot(...dir) || 1; let r = 0; for (let a = 0; a < 12; a++) { const q = a / 12 * 6.283, v = [Math.cos(q), Math.sin(q) * dir[2] / dl, -Math.sin(q) * dir[1] / dl]; let t = 0.02; while (t < 0.5 && sdf(A.P, nx[0] + v[0] * t, nx[1] + v[1] * t, nx[2] + v[2] * t) < 0) t += 0.01; r += t / 12; }
    const ng = new T.Group(), nb = A.B.find(q => q.n === 'neck').p; ng.position.set(0, nx[1] - nb[1], nx[2] - nb[2]); ng.rotation.x = Math.atan2(dir[2], dir[1]) * 0.8; this.bones.neck.add(ng); const nk = (r + A.fur * 0.42) / 0.35; add('neck', ng, [0, 0, 0], nk, 0.1); this.nr = r;
    add('back', B, [0, b.back[1] - bp[1] + A.fur * 0.3 + (S.shell ? A.cr * 0.7 : 0), b.back[2] - bp[2]], A.cr / 0.3 * ({ bwings: 1.9, fairy: 1.8, batwings: 1.9, beewings: 1.7, drakewings: 2.0, angel: 1.5, firewings: 1.7, icewings: 1.7, balloon: 1.25, balloons: 1.2, kite: 1.2, cape: 1.15, snowcape: 1.15, royalcape: 1.15, starcape: 1.15, pack: 1.1 }[W.back] || 0.9));
    // shoes on every paw, and something for the tail
    if (W.feet && WEAR_MODEL[W.feet]) for (const [n, f] of [['fpL', 1], ['fpR', 1], ['hkL', 0], ['hkR', 0]]) { if (f && A.bird) continue; const bn = A.B.find(q => q.n === n); if (!bn) continue; const g = WEAR_MODEL[W.feet](); if (d.dye && d.dye.feet) dyeModel(g, d.dye.feet); const r = bn.p, k = A.pr * 1.2, zc = A.bird ? r[2] + A.pr * 0.75 : f ? r[2] + A.pr * 0.45 : S.haunch || A.S.gait === 'bound' ? A.hz + A.leg * 0.12 + A.pr * 0.7 : A.hz - A.leg * 0.06 + A.pr * 0.45, xc = A.bird ? r[0] * 1.06 : r[0]; g.scale.setScalar(k); g.position.set(xc - r[0], 0.004 - r[1], zc - r[2]); this.bones[n].add(g); }
    if (W.tail && WEAR_MODEL[W.tail]) { const t2 = A.B.find(q => q.n === 't2') || A.B.find(q => q.n === 't1'), par = t2 ? this.bones[t2.n] : this.bones.hips, h0 = A.B.find(q => q.n === 'hips').p, g = WEAR_MODEL[W.tail](), tr = S.tail ? S.tail.r || 0.05 : 0.05; if (d.dye && d.dye.tail) dyeModel(g, d.dye.tail); const fat = S.tail && S.tail.prof ? S.tail.prof[1] : tr, hoop = /ring|bells|ribbon|gem/.test(W.tail) && t2, k = hoop ? Math.max(0.5, (fat + A.fur * 0.5) / 0.095) : Math.max(0.7, A.cr / 0.21); g.scale.setScalar(k); if (t2) g.position.set(0, hoop ? 0 : fat * 0.8 + A.fur * 0.4, t2.n === 't1' ? -0.03 : 0); else g.position.set(0, A.hr * 0.75, -A.hr * 0.8); par.add(g); }
    if (W.body === 'tutu') { const g = new T.PlaneGeometry(1, 1, 90, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = (p.getX(i) + 0.5) * 6.2832, v = 0.5 - p.getY(i), R = A.hr * 1.05 + v * 0.2, rr = R + Math.sin(a * 22) * 0.02 * v; if (A.bird) p.setXYZ(i, Math.cos(a) * rr, -v * 0.1, Math.sin(a) * rr); else p.setXYZ(i, Math.cos(a) * rr, Math.sin(a) * rr, -v * 0.1 + Math.sin(a * 22) * 0.03 * v); } g.computeVertexNormals(); for (const k of [1, 0.85]) { const m = new T.Mesh(g, surf('fabric', '#c79aa5', { side: T.DoubleSide, transparent: true, opacity: 0.8, scale: 4 })); m.castShadow = true; m.scale.setScalar(k); m.position.z = A.bird ? 0 : A.BL * 0.16 + (1 - k) * 0.1; this.bones.hips.add(m); } }
  }

  // how well the pet is cared for (0 to 1 each): needs, cuddles, tricks. It shapes the aura.
  mood(n, l, t) { const m = this.m || (this.m = { n, l, t }); m.n = n; m.l = l; m.t = t; }
  face(y) { this.root.rotation.y = y; }
  jump(v = 1) { this.hop = Math.max(this.hop, v * 0.8); }
  headPos(v = new T.Vector3()) { return this.head.getWorldPosition(v); }

  update(dt) {
    const t = this.t += dt, S = this.S, A = this.A, B = this.bones, run = Math.min(1, Math.max(0, (this.speed - 2.5) / 4)), hoof = !!S.hoof;
    this.sit = damp(this.sit, this.pose === 'sit' && !hoof ? 1 : 0, 4.5, dt); this.lie = damp(this.lie, this.pose === 'lie' || (this.pose === 'sit' && hoof) ? 1 : 0, 2.6, dt);
    for (const k of ['joy', 'chew', 'shake', 'roar', 'paw', 'bow']) this[k] = Math.max(0, this[k] - dt); this.pawK = damp(this.pawK, this.paw > 0 ? 1 : 0, 9, dt); this.bowK = damp(this.bowK, this.bow > 0 ? 1 : 0, 6, dt); this.hop = Math.max(0, this.hop - dt * 2.2); if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) this.pose = 'stand'; } this.fit = damp(this.fit, this.fitTo, 3, dt);
    const sit = this.sit * (1 - this.lie), lie = this.lie, g = gaitStep(this, dt), w = (1 - lie) * (1 - sit), gw = g.w, st = gw * w, P = g.ph, jumpY = Math.sin(Math.min(1, this.hop) * Math.PI) * 0.22;
    const breathe = Math.sin(t * (1.5 + lie * -0.4)), bl = breathe * (0.008 + lie * 0.008), tailK = S.tail && S.tail.L > 0.15;
    // gentle wandering attention
    if (Math.random() < dt * 0.32) { this.lookTo = (Math.random() - 0.5) * 1.1; this.nodTo = (Math.random() - 0.5) * 0.25; } if (Math.random() < dt * 0.25) this.earT = 0.35; this.earT = Math.max(0, this.earT - dt);
    const calm = this.speed > 0.4 || this.joy > 0 || this.pose === 'lie' && lie > 0.3; this.look = damp(this.look, calm ? 0 : this.lookTo, 2.2, dt); this.nod = damp(this.nod, calm ? 0 : this.nodTo, 2.2, dt); this.lean = damp(this.lean, this.joy > 0 ? 1 : 0, 3, dt);
    const R = (n, x, y = 0, z = 0) => B[n].rotation.set(x, y, z), rest = n => B[n].userData.rest, sitA = S.shell ? 0.25 : S.trunk ? 0.4 : 0.62, shk = this.shake > 0 ? Math.sin(t * 34) * Math.min(1, this.shake * 2) : 0, roar = Math.min(1, this.roar * 2);
    this.bob.position.set(0, jumpY, g.z * w); if (this.spin > 0) { this.spin = Math.max(0, this.spin - dt * 0.9); const k = 1 - this.spin; this.bob.rotation.y = k * k * (3 - 2 * k) * Math.PI * 2; } else this.bob.rotation.y = 0;
    const chew = this.chew > 0 ? 0.75 + Math.sin(t * 9) * 0.06 : 0, cow = this.sad * 0.3, legs = this.g.legs, ik = (l, x0, x1, x2, k = 1) => { const [a, b, c] = l.n; R(a, x0 + l.r[0] * w * k, 0, l.s * l.out * w); R(b, x1 + l.r[1] * w * k); R(c, x2 + l.r[2] * w * k); };
    if (A.bird) { // upright: step, waddle or hop; belly-down to rest
      const flat = lie, sy = gaitStyle(this.d.species), q = fr2(P * 2), thrust = sy.bobHead ? sy.bobHead * (q < 0.78 ? -q / 0.78 : -1 + (q - 0.78) / 0.22) * 2 + sy.bobHead : 0;
      this.bob.rotation.z = g.bz * w + shk * 0.08; this.bob.rotation.x = flat * 1.35 + g.lean * w; this.bob.position.y += flat * A.cr * 0.75 - sit * A.leg * 0.35; this.bob.position.z += -flat * A.cy * 0.7; B.body.position.set(0, rest('body').y + g.y * w, rest('body').z); B.body.scale.set(1 + bl, 1 + bl * 0.6, 1 + bl); R('body', 0.04 * sit + chew * 0.35 + g.bx * w, g.by * w); R('spine', -0.03, g.sy * w, 0); R('hips', 0, g.hy * w); R('neck', chew * 0.6 + cow - flat * 0.5 - roar * 0.2 + (g.nk + thrust * gw) * w, this.look * 0.5 + g.ny * w, this.lean * 0.08); R('head', chew * 0.2 + this.nod - flat * 0.5 - roar * 0.2 - (thrust * 0.7 + g.nk * 0.6) * gw * w, this.look * 0.5, this.lean * 0.12 * Math.sin(t));
      for (const [s, q2] of [[-1, 'L'], [1, 'R']]) { const fl = (this.joy > 0 ? 0.55 + Math.sin(t * 11) * 0.35 : 0.06 + Math.sin(t * 1.4) * 0.03) + g.wing * w + g.flap * (0.5 + 0.5 * Math.sin(t * 15)) * w + jumpY * 2 + flat * 0.5; R('fu' + q2, g.wing * 0.6 * w, 0, s * fl); R('fl' + q2, 0, 0, s * fl * 0.25); R('fp' + q2, 0); }
      for (const l of legs) ik(l, -sit * 0.3 + flat * 0.4, 0, sit * 0.2 + flat * 0.5); R('t1', -0.1, Math.sin(t * 3) * 0.1 * (this.joy > 0 ? 3 : 1) + (sy.tailWag || 0) * Math.sin(P * Math.PI * 4) * st);
    } else {
    // trunk
    const drop = lie * (A.leg * 0.66) + sit * A.leg * 0.02; R('body', this.bowK * 0.42 - this.pawK * 0.12 - sitA * sit - jumpY * 0.5 - roar * 0.12 + g.bx * w, g.by * w, shk * 0.1 + g.bz * w); B.body.position.set(0, rest('body').y - drop + bl * 0.6 - this.bowK * A.leg * 0.4 + g.y * w, rest('body').z); B.body.scale.set(1 + bl, 1 + bl * 0.6, 1);
    R('spine', -0.1 * sit + (S.gait === 'bound' ? 0.1 * lie : 0) + g.sx * w, g.sy * w, shk * 0.16); R('hips', 0.06 * lie - 0.1 * sit + roar * 0.06 + g.hx * w, g.hy * w, shk * 0.2);
    // head
    const gz = hoof && S.neck > 0.3 ? 1.5 : 1; R('neck', sitA * sit * 0.62 + (this.pose === 'lie' ? lie * 0.52 : lie * 0.05) + chew * 0.8 * gz + cow + g.nk * w - roar * 0.25, this.look * 0.5 + g.ny * w, shk * 0.3 + this.lean * 0.1); R('head', sitA * sit * 0.4 + lie * 0.05 + chew * 0.2 + this.nod - g.nk * 0.55 * w - this.lean * 0.1 - roar * 0.35 + Math.sin(t * 1.5) * 0.012, this.look * 0.5, this.look * 0.1 + this.lean * 0.16 * Math.sin(t * 0.9));
    // legs: every foot is placed by the gait; sitting, lying, begging and bowing are added on top
    const air = jumpY * 2.2, pw = this.pawK, bo = this.bowK, kk = S.haunch ? 0.8 : S.shell || S.trunk ? 0.5 : 1, tk = g.tuck * w;
    for (const l of legs) {
      if (l.f) { const p2 = l.s > 0 ? pw : 0, k = 1 - tk; ik(l, sitA * sit * 1.0 + lie * 0.75 - air * 0.5 - p2 * 1.35 - bo * 0.95 + tk * 0.5, -lie * 2.1 + 0.05 * sit - air * 0.9 - p2 * 0.5 + bo * 0.35 - tk * 1.9, lie * 1.3 - 0.05 * sit + air + tk * 1.2, k); B[l.n[0]].rotation.z += l.s * 0.03 * lie; B[l.n[0]].position.set(rest(l.n[0]).x, rest(l.n[0]).y + l.sy * w * k, rest(l.n[0]).z + l.sz * w * k); }
      else { ik(l, -sit * 0.72 * kk - lie * 1.0 * kk + air * 0.6, sit * 1.12 * kk + lie * 1.38 * kk + air * 0.3, sit * 0.24 * kk - lie * 0.42 * kk); B[l.n[0]].rotation.y = l.s * -0.12 * (sit + lie); B[l.n[0]].rotation.z += l.s * 0.2 * (sit + lie); }
    }
    // tail, trunk and ears
    const wag = this.joy > 0 ? 9 : 2.2, long = ['slit', 'bar'].includes(A.iris) || S.tail && S.tail.L > 0.7, wa = (this.joy > 0 ? 0.34 : 0.1) * (1 - lie * 0.8) * (1 - this.sad * 0.7) * (S.iris === 'slit' ? 0.7 : 1) * (S.tails > 1 ? 0.5 : 1); for (let x = 0; x < (tailK ? S.tails : S.tail ? 1 : 0); x++) for (let i = 1; i <= 4; i++) { const n = (x ? `x${x}_` : 't') + i; if (B[n]) R(n, (i === 1 ? lie * 0.5 + sit * (long ? -0.35 : 0.1) + this.sad * -0.5 + g.tx * w : g.tx * w * 0.25) + Math.sin(t * 1.1 + i + x * 1.3) * (S.tails > 1 ? 0.07 : 0.04) + lie * 0.06, Math.sin(t * wag - i * 0.7 + x * 0.9) * wa * (1 - st * 0.6) + lie * 0.3 * (S.tails > 1 ? 0 : 1) + Math.sin(P * Math.PI * 2 - i * 0.8 - 1.2) * g.ty * w, 0); }
    if (S.trunk) for (let i = 1; i <= 5; i++) R('r' + i, Math.sin(t * 0.9 - i * 0.6) * 0.07 + chew * 0.2 - roar * (i < 3 ? 0.5 : 0.35) - this.lean * 0.14, 0, Math.sin(t * 0.7 - i * 0.5) * 0.06);
    const flap = S.ear && S.ear.t === 'flap'; for (const [s, q] of [[-1, 'L'], [1, 'R']]) if (B['e' + q]) R('e' + q, (S.ear.t === 'long' ? -0.15 - run * 0.5 - lie * 0.7 : -run * 0.12 - lie * 0.12) - g.ear * w - this.sad * 0.35 + Math.sin(t * 1.3 + s) * 0.02 - jumpY, flap ? s * (Math.sin(t * 1.1) * 0.16 - 0.1) : (this.earT > 0 && s > 0 ? Math.sin(this.earT * 20) * 0.22 : 0), s * -(this.sad * 0.22 + lie * 0.12) + s * (S.ear.t === 'long' ? Math.sin(t * 0.7) * 0.04 : 0));
    }
    // eyelids
    this.blink -= dt; if (this.blink < -0.16) this.blink = 2 + Math.random() * 4.5; const asleep = this.pose === 'lie' && lie > 0.75 ? 1 : 0; this.drowsy = damp(this.drowsy, asleep ? 1 : this.pose === 'lie' && lie > 0.2 ? 0.6 : this.joy > 0.2 ? 0.42 : this.sad * 0.25, 3.2, dt); const bk = this.blink < 0 ? Math.sin(-this.blink / 0.16 * Math.PI) : 0, shut = Math.max(bk, this.drowsy);
    for (const [u, l] of this.lids) { u.rotation.x = -0.72 + shut * 0.86; l.rotation.x = 0.86 - shut * 0.82; }
    for (const r of this.rims) r.scale.y = 0.84 * (1 - shut * 0.82);
    for (const e of this.eyeG) e.rotation.y = this.look * 0.25;
    for (const f of this.flaps) { f.g.rotation.y = f.s * (Math.sin(t * (this.flying ? 6 : run > 0.3 || jumpY > 0.05 ? 8 : 1.6)) * f.a * (this.flying ? 2.2 : 1) + 0.35); f.g.rotation.z = f.s * Math.sin(t * 1.6 + 1) * 0.05; }
    if (this.orbit) { this.orbit.rotation.y = t * 0.35; this.orbit.children.forEach((c, i) => { c.position.y = Math.sin(t * 0.8 + i * 1.7) * 0.3; c.rotation.y = t * c.userData.spin - this.orbit.rotation.y; }); }
    for (const m of this.moving) m.o.rotation[m.ax] = t * m.s;
    this.surge = Math.max(0, this.surge - dt * 0.9); const sg = this.surge + (this.joy > 0 ? 0.12 : 0);
    if (this.aura) {
      // needs make it strong and steady, cuddles make it wide and rosy with a heartbeat, tricks fill it with sparks and stars
      const a = this.aura, m = this.m || (this.m = { n: 0.7, l: 0.6, t: 0.2 }), v = this.mv || (this.mv = { ...m }); for (const k of ['n', 'l', 't']) v[k] = damp(v[k], m[k], 1.5, dt);
      const weak = Math.max(0, 0.35 - v.n) * 2, beat = Math.pow(Math.max(0, Math.sin(t * 3.4)), 6) * v.l * 0.22, pl = (1 + Math.sin(t * 2.1) * 0.08 + Math.sin(t * 5.3) * 0.04 + beat - weak * (0.35 + 0.35 * Math.sin(t * 13))) * (1 - 0.5 * asleep * lie) * (0.5 + 0.68 * v.n);
      a.u.uAK.value = a.k * pl * (1 + sg * 1.1); a.u.uUp.value = (0.1 + a.stage * 0.032) * (1 + sg) * (0.75 + v.n * 0.4); a.u.uR.value = a.r * (0.8 + v.l * 0.5); a.u.uC1.value.copy(a.c1).lerp(a.rose, v.l * v.l * 0.22);
      a.sprite.material.opacity = a.so * pl * (1 + sg * 0.7); if (a.ring) { a.ring.rotation.z = t * 0.22; a.ring.material.opacity = (a.stage >= 7 ? 0.75 : 0.45) * (0.45 + v.n * 0.6); }
      if (a.motes) { a.motes.geometry.setDrawRange(0, Math.round(a.motes.geometry.attributes.aO.count * (0.12 + 0.88 * v.t) * (a.stage < 3 ? 0.5 : 1))); a.motes.material.uniforms.k.value = 0.5 + 0.5 * v.t; }
      if (a.stars) { a.stars.rotation.y = t * 0.9; a.stars.children.forEach((c, i) => { c.visible = v.t * 5 > i + 0.4; c.position.y = Math.sin(t * 1.4 + i * 1.3) * 0.12; c.rotation.y = -t * 0.9 + t * 2; }); }
    }
    if (this.light) this.light.intensity = this.lightK * (this.mv ? 0.5 + 0.6 * this.mv.n : 1) * (1 + sg * 1.3) * (1 + Math.sin(t * 3.1) * 0.06);
    this.u.uBurn.value = this.burn; this.root.scale.setScalar(this.rs * this.fit);
    this.wet = damp(this.wet, this.wetTo || 0, 2, dt); this.u.uWetFur.value = this.wet; this.u.uMud.value = this.mud; this.u.uMove.value = run;
  }
}
// a painted surface that keeps its own vertex colours
function dressColor(m) { return m; }
// someone who works in a shop
// (their glow is softer than your own pet's, so you can see who they are)
export const soften = p => { if (p.aura) { p.aura.k *= 0.42; p.aura.so *= 0.6; } return p; };
export const worker = (species, stage, wear, breed) => soften(new Pet(cleanPet(folkLook({ species, stage, wear, breed })), 1, { plain: stage < 7 }));
