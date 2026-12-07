// The drawings on Evo skins, for the fur shader in pet.js. A skin's number (uSkin) is 1 to 12 for the first mystery skins,
// 50 + its place in MYST_ART, or 100 + its place in REAL_ART. Each drawing uses the pet's three colors: fur, belly and markings.
export const REAL_ART = ['merle', 'brindle', 'saddle', 'pied', 'roan', 'shade', 'tabby', 'calico', 'tortie', 'dutch', 'rosette', 'points', 'belt', 'dalm', 'hood', 'dorsal', 'mask', 'blaze', 'dapple', 'net', 'splash', 'blanket', 'split'];
export const MYST_ART = ['swirl', 'petals', 'water', 'ice', 'lava', 'bolt', 'aurora', 'glow', 'stars', 'metal', 'ghost', 'opal', 'scales', 'circuit', 'flames', 'dots', 'honey', 'cloud', 'rainbow', 'vines', 'glass', 'sunset', 'blaze', 'bubbles', 'peacock', 'snow', 'tiles'];

// uSh is the middle of the chest (z, y) and of the hips (z, y). hq is the place on the head, be how much this is belly
export const ART_GLSL = `
  // 0 at the hips, 1 at the chest. Penguins and owls stand upright, so theirs goes up instead of along
  float spineT(vec3 p) { return uSh.x - uSh.z < .1 ? (p.y - uSh.w) / max(.05, uSh.y - uSh.w) : (p.z - uSh.z) / (uSh.x - uSh.z); }
  float overSpine(vec3 p) { return uSh.x - uSh.z < .1 ? uSh.z - p.z : p.y - mix(uSh.w, uSh.y, clamp(spineT(p), 0., 1.)); }
  vec3 cells(vec3 q) { vec3 fq = floor(q), id = fq; float d1 = 9., d2 = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { vec3 g = vec3(float(i), float(j), float(k)); float dd = length(g + .5 + (h33(fq + g) - .5) * .7 - fract(q)); if (dd < d1) { d2 = d1; d1 = dd; id = fq + g; } else if (dd < d2) d2 = dd; } return vec3(d2 - d1, h31(id + 2.), d1); }
  vec4 spot(vec3 q, float jit) { vec3 i = floor(q), f = fract(q) - .5 - (h33(i) - .5) * jit; return vec4(f, h31(i + 5.)); }
  float tigers(vec3 p, vec3 hq) { float n = vn(p * 6.), bd = sin(p.z * 24. + (vn(p * vec3(5., 7., 5.)) - .5) * 7.), hd = sin(hq.y * 16. + abs(hq.x) * 5. + n * 2.); return length(hq) < 1.3 ? hd * step(.2, abs(hq.y) + abs(hq.x) * .5) * step(hq.z, .95) : p.y < uLeg * .7 ? sin(p.y * 46. + n * 4.) : bd; }
  vec3 coatArt(vec3 p, vec3 hq, float be) {
    vec3 f = mix(uFur, uBelly, be); float a = vn(p * 3.1 + 2.), b = vn(p * 8. + 5.), c = vn(p * 19. + 1.), hd = length(hq), t = spineT(p), up = overSpine(p), hm = step(hd, 1.35), nb = 1. - be; int n = uSkin - 99;
    if (n == 1) { float s = vn(p * 5.) * .6 + vn(p * 12. + 3.) * .4; f = mix(f, uBelly, smoothstep(.58, .75, vn(p * 4. + 9.)) * .4); return mix(f, uAcc, smoothstep(.53, .58, s) * nb); }
    if (n == 2) { float s = hd < 1.3 ? sin(hq.y * 20. + abs(hq.x) * 6. + b * 6.) : sin(p.z * 48. + (vn(p * vec3(6., 9., 6.)) - .5) * 10. + p.y * 7.); return mix(f, uAcc, smoothstep(.2, .75, s) * smoothstep(.3, .5, vn(p * 7. + 3.)) * (1. - be * .75)); }
    if (n == 3) { float k = smoothstep(-.02, .06, up + (b - .5) * .12) * smoothstep(-.7, -.4, t); k = hd < 1.35 ? smoothstep(.2, .45, hq.y + (c - .5) * .2) * step(hq.z, .75) : k; return mix(f, uAcc, k * nb); }
    if (n == 4) { float k = smoothstep(.49, .52, vn(p * 2.6 + vec3(3., 1., 7.)) + (b - .5) * .1); k = max(k, smoothstep(uLeg * .4, uLeg * .32, p.y + (b - .5) * .06)); k = max(k, smoothstep(.2, .14, abs(hq.x)) * step(.3, hq.z) * hm); return mix(mix(f, uAcc, smoothstep(.6, .8, a) * .5), uBelly, k); }
    if (n == 5) { float h = h31(floor(p * 92.)); f = mix(f, uBelly, step(.5, h) * .72 * (1. - hm * .45) * smoothstep(uLeg * .3, uLeg * .6, p.y)); return mix(f, uAcc, step(.88, h31(floor(p * 74.) + 3.)) * .8 * nb); }
    if (n == 6) { float k = smoothstep(-.16, .24, up + (a - .5) * .14); k = hd < 1.35 ? smoothstep(-.1, .9, hq.y + (b - .5) * .2) : k; k = max(k, smoothstep(-.5, -1.1, t) * .8); return mix(f, uAcc, k * .86 * nb); }
    if (n == 7) { float s = hd < 1.35 ? sin(hq.x * 15.) * step(.3, hq.y) + sin(hq.y * 16. + abs(hq.x) * 9.) * step(.5, abs(hq.x)) : p.y < uLeg * .75 ? sin(p.y * 52. + b * 3.) : sin(p.z * 30. + sin(p.y * 17. + a * 6.) * 1.7 + b * 2.5); return mix(mix(f, f * .86, b), uAcc, smoothstep(.3, .7, s) * (1. - be * .8)); }
    if (n == 8) { float k1 = smoothstep(.5, .53, vn(p * 2.8 + 1.) + (c - .5) * .06), k2 = smoothstep(.55, .58, vn(p * 2.8 + 20.) + (c - .5) * .06); return mix(mix(uBelly, uFur, k1), uAcc, k2); }
    if (n == 9) { float s = vn(p * 6.) * .55 + vn(p * 15.) * .45; f = mix(uFur, uAcc, smoothstep(.45, .54, s)); return mix(f, uBelly, smoothstep(.64, .7, vn(p * 4. + 30.)) * .85); }
    if (n == 10) { float k = smoothstep(.62, .68, t + (b - .5) * .08) * step(1.2, hd); k = max(k, smoothstep(.26, .18, abs(hq.x) - max(0., hq.z - .7) * .3) * step(.1, hq.z) * step(hd, 2.)); k = max(k, smoothstep(uLeg * .28, uLeg * .22, p.y)); return mix(mix(f, uFur, .6), uBelly, k); }
    if (n == 11) { vec4 s = spot(p * vec3(11., 12., 12.), .3); float r = length(s.xyz), an = atan(s.y, s.z), k = smoothstep(.09, .04, abs(r - .28)) * step(.18, fract(an * .7 + s.w)); k = max(k, step(.8, s.w) * smoothstep(.2, .13, r)); f = mix(f, f * .8, smoothstep(.26, .2, r) * nb); if (hd < 1.25) { vec4 q = spot(p * 26., .3); k = step(.5, q.w) * smoothstep(.3, .2, length(q.xyz)); } return mix(f, uAcc, k * (1. - be * .8)); }
    if (n == 12) { float k = max(smoothstep(uLeg * .75, uLeg * .3, p.y + (b - .5) * .06), smoothstep(-.35, -.8, t)); k = max(k, hm * smoothstep(.3, .85, hq.z + (b - .5) * .25)); k = max(k, smoothstep(.75, 1.15, hq.y) * step(hd, 2.6) * step(.9, t)); return mix(f, uAcc, k); }
    if (n == 13) { float q = t + (b - .5) * .09; f = mix(f, uAcc, .25 * a * nb); return mix(f, uBelly, smoothstep(.06, .1, q) * smoothstep(.78, .74, q)); }
    if (n == 14) { vec4 s = spot(p * 10.5, .5), s2 = spot(p * 19., .5); float k = step(.4, s.w) * smoothstep(.36, .3, length(s.xyz) * (.85 + .3 * c)); k = max(k, step(.72, s2.w) * smoothstep(.34, .26, length(s2.xyz))); return mix(f, uAcc, k); }
    if (n == 15) { float k = max(smoothstep(.9, 1.06, t + (b - .5) * .14) * step(uLeg * .7, p.y), step(hd, 1.5)); return mix(f, uAcc, k * (1. - be * .55)); }
    if (n == 16) { float x = abs(p.x), o = smoothstep(.0, .08, up + (hm > .5 ? .2 : 0.)), k = smoothstep(.04, .026, x); k = max(k, smoothstep(.022, .012, abs(x - .085))); k = max(k, smoothstep(.022, .012, abs(x - .135)) * .85); return mix(mix(f, uBelly, smoothstep(.016, .008, abs(x - .11)) * o * .6), uAcc, k * o * step(-1.4, t)); }
    if (n == 17) { float k = smoothstep(.3, .2, abs(hq.y - .12 + (c - .5) * .08)) * smoothstep(-.05, .2, hq.z) * step(hd, 1.55); f = mix(f, uBelly, smoothstep(.55, .85, hq.z) * step(hq.y, -.02) * hm * .8); return mix(f, uAcc, k); }
    if (n == 18) { float k = smoothstep(.22, .15, abs(hq.x) + (c - .5) * .05) * step(.1, hq.z) * step(hd, 2.); k = max(k, smoothstep(uLeg * .5, uLeg * .42, p.y + (b - .5) * .07)); return mix(mix(f, uAcc, smoothstep(.6, .8, a) * .4 * nb), uBelly, k); }
    if (n == 19) { vec4 s = spot(p * 11., .4); float k = step(.3, s.w) * smoothstep(.4, .22, length(s.xyz)) * step(1.15, hd) * smoothstep(uLeg * .5, uLeg * .8, p.y); return mix(mix(f, uAcc, smoothstep(uLeg * .6, uLeg * .2, p.y) * .7), uBelly, k * .85); }
    if (n == 20) { vec3 v = cells(p * 6.4); return mix(f, uAcc * (.85 + .3 * v.y), smoothstep(.07, .13, v.x + (c - .5) * .04) * (1. - be * .8) * (hd < 1.2 ? .6 : 1.) * smoothstep(uLeg * .15, uLeg * .35, p.y)); }
    if (n == 21) { float k = smoothstep(.06, -.04, p.y - uLeg * .85 + (b - .5) * .5); k = max(k, smoothstep(.64, .68, vn(p * 6.) * .7 + vn(p * 14.) * .3)); return mix(f, uAcc, k * .92); }
    if (n == 22) { float k = smoothstep(.5, .3, t + (b - .5) * .2) * step(uLeg * .8, p.y); vec4 s = spot(p * 13., .4); f = mix(f, uBelly, k); return mix(f, uAcc, k * step(.45, s.w) * smoothstep(.32, .26, length(s.xyz))); }
    return mix(f, uAcc, smoothstep(-.012, .012, p.x + (b - .5) * .07));
  }
  vec3 mystColor(vec3 p, vec3 hq, float be) {
    vec3 A = uFur, B = uBelly, G = uAcc; float a = vn(p * 3.4), b = vn(p * 8. + 3.), c = vn(p * 19.); int n = uSkin - 49;
    if (n == 1) { float s = sin((p.y * 1.3 + p.z) * 15. + a * 7.); return mix(mix(A, B, smoothstep(-.25, .25, s)), G, smoothstep(.16, .02, abs(abs(s) - .3)) * .85); }
    if (n == 2) { vec4 s = spot(p * 8.5, .35); float an = atan(s.y, s.z), r = length(s.xyz), k = smoothstep(.03, -.03, r - .36 * (.5 + .5 * abs(cos(an * 2.5)))) * step(.42, s.w); return mix(mix(mix(A, A * .7, a), B, k * .95), G, max(step(.42, s.w) * smoothstep(.1, .06, r), step(.9, s.w) * k)); }
    if (n == 3) return mix(A, B, smoothstep(.22, .8, vn(p * vec3(5., 7., 5.) + vec3(0., uTime * .25, uTime * .15)) + be * .3 - .08));
    if (n == 4) return mix(A, B, clamp(smoothstep(0., .34, abs(vn(p * 6.) - vn(p * 6. + 13.))) * .8 + be * .25, 0., 1.));
    if (n == 5) return mix(A * .55, B, b * b * .8);
    if (n == 6) return mix(A, B, clamp(smoothstep(.3, .75, a * .6 + b * .4) + be * .2, 0., 1.));
    if (n == 7) { float k = smoothstep(.2, .8, vn(p * vec3(3., 1.2, 3.) + vec3(uTime * .1, 0., 0.))); return mix(A, mix(B, G, .5 + .5 * sin(p.y * 6. + p.z * 5. + a * 4. + uTime * .3)), k * .85); }
    if (n == 8) return mix(A, B, smoothstep(.2, .85, a * .7 + be * .3));
    if (n == 9) return mix(A * .45, B, smoothstep(.36, .9, a * .75 + b * .35));
    if (n == 10) return mix(A, B, clamp(.05 + a * .75 + c * .25, 0., 1.));
    if (n == 11) return mix(A, B, smoothstep(.3, .9, vn(p * 4. + vec3(0., -uTime * .2, 0.))) * .7);
    if (n == 12) return mix(mix(A, B, a), .55 + .45 * cos(6.283 * (vn(p * 2.2) * 1.6 + p.y * .5 + vec3(0., .33, .67))), .42);
    if (n == 13) { vec2 q = vec2(p.z * 15., p.y * 17.); q.x += floor(q.y) * .5; vec2 f = vec2(fract(q.x) - .5, fract(q.y)); float d = length(f); return mix(mix(B, A, smoothstep(.25, .75, d)), A * .4, smoothstep(.72, .8, d)); }
    if (n == 14) return mix(A, B, step(.62, h31(floor(vec3(p.zy * 7., 2.)))) * .6);
    if (n == 15) { float h = p.y / (uLeg * 2.4) + (vn(vec3(p.x * 6., p.y * 4. - uTime * .9, p.z * 6.)) - .5) * .7; return mix(mix(G, B, smoothstep(.0, .32, h)), A, smoothstep(.3, .62, h)); }
    if (n == 16) { vec4 s = spot(p * 8., .15); return mix(A, s.w > .5 ? B : G, smoothstep(.31, .27, length(s.xyz))); }
    if (n == 17) { vec2 q = p.zy * 9., r = vec2(1., 1.732), g1 = mod(q, r) - r * .5, g2 = mod(q - r * .5, r) - r * .5, g = dot(g1, g1) < dot(g2, g2) ? g1 : g2; vec2 e = abs(g); float d = .5 - max(dot(e, vec2(.5, .866)), e.x); vec2 id = q - g; return mix(G, mix(A, B, h31(vec3(floor(id * 2.), 4.)) * .8), smoothstep(.04, .1, d)); }
    if (n == 18) return mix(A, B, smoothstep(.42, .66, vn(p * 3.5 + vec3(uTime * .08, 0., uTime * .05)) * .68 + b * .32));
    if (n == 19) return (.5 + .5 * cos(6.283 * (p.z * .8 + p.y * .7 + a * .25 - uTime * .08 + vec3(0., .33, .67)))) * .85;
    if (n == 20) { float v = smoothstep(.05, .025, abs(vn(p * 4.2) - .5)); vec4 s = spot(p * 9., .3); float lf = step(.55, s.w) * smoothstep(.03, -.03, length(s.yz * vec2(1., 1.9)) - .26); return mix(mix(A, B, a * .7), G * (s.w > .9 ? 1. : .62), max(v, lf)); }
    if (n == 21) { vec3 v = cells(p * 5.6); vec3 q = v.y < .4 ? A : v.y < .72 ? B : G; return mix(vec3(.012), q, smoothstep(.04, .1, v.x)); }
    if (n == 22) { float y = p.y / (uLeg * 2.3) + (a - .5) * .3; return mix(mix(A, B, smoothstep(.1, .55, y)), G, smoothstep(.6, 1.05, y)); }
    if (n == 23) return mix(mix(A, B, be * .8 + a * .2), G, smoothstep(.4, .7, tigers(p, hq)));
    if (n == 24) { vec4 s = spot(p * 7. - vec3(0., uTime * .25, 0.), .3); float r = length(s.xyz); return mix(mix(A, B, smoothstep(.1, .9, p.y / (uLeg * 2.2) + (a - .5) * .4)), G, step(.35, s.w) * (smoothstep(.06, .02, abs(r - .2 - s.w * .12)) * .9 + smoothstep(.3, .1, r) * .18)); }
    if (n == 25) { vec4 s = spot(p * 6.6, .2); float r = length(s.xyz); vec3 q = mix(A, A * .7, a); q = mix(q, B, smoothstep(.4, .36, r)); q = mix(q, A * .35, smoothstep(.27, .23, r)); return mix(q, G, smoothstep(.15, .11, r)); }
    if (n == 26) { vec4 s = spot(p * 7.5, .3); float an = atan(s.y, s.z), r = length(s.yz), k = step(.45, s.w) * step(r, .38) * max(smoothstep(.05, .02, abs(sin(an * 3.)) * r), smoothstep(.04, .015, abs(r - .2)) * step(abs(sin(an * 3.)), .6)); return mix(mix(A, B, clamp(a * .6 + be * .4, 0., 1.)), G, k); }
    { float x = fract(p.z * 6.), y = fract(p.y * 6.); vec3 q = mix(A, B, (step(.5, x) + step(.5, y)) * .5); return mix(q, G, max(smoothstep(.05, .02, abs(x - .25)), smoothstep(.05, .02, abs(y - .25)))); }
  }
  vec3 mystGlow(vec3 p, vec3 hq, float be, float fr, vec3 nm) {
    vec3 A = uFur, B = uBelly, G = uAcc; int n = uSkin - 49;
    if (n == 3) { float c = abs(vn(p * 7. + vec3(uTime * .5, 0., uTime * .3)) - vn(p * 7. + vec3(9., uTime * .4, 3.))); return G * smoothstep(.08, .0, c) * .5 + B * fr * .4; }
    if (n == 4) return mix(B, G, .6) * (twinkle(p, 34., .93) * .9 + fr * .4);
    if (n == 5) { float k = smoothstep(.1, .0, abs(vn(p * 6.5) - vn(p * 6.5 + 17.))); return G * k * k * (1.5 + .8 * sin(uTime * 1.7 + p.y * 6. + p.z * 3.)) + G * fr * .2; }
    if (n == 6) { float t = floor(uTime * 5.), fl = step(.6, h31(vec3(t, 3., 7.))); return G * smoothstep(.04, .0, abs(vn(p * 5. + vec3(t * 1.7, 0., t)) - .5)) * (.25 + 2. * fl) + B * fr * .6; }
    if (n == 7) return mix(B, G, .5 + .5 * sin(p.y * 6. + p.z * 5. + uTime * .3)) * smoothstep(.4, .85, vn(p * vec3(3., 1.2, 3.) + vec3(uTime * .1, 0., 0.))) * .6 + G * fr * .4;
    if (n == 8) return G * (fr * 1.1 + .07 * (1. + sin(uTime * 1.2)));
    if (n == 9) return G * (twinkle(p, 30., .9) * 1.4 + twinkle(p + 5., 62., .93) * .7) + B * fr * .6;
    if (n == 10) return B * (pow(max(0., sin(dot(nm, vec3(4., 7., 3.)) + p.y * 3. + uTime * .6)), 8.) * .32 + fr * .22) + G * twinkle(p, 36., .965) * 1.1;
    if (n == 11) return G * (fr * 1. + smoothstep(.05, .0, abs(vn(p * 4. + vec3(0., -uTime * .3, 0.)) - .5)) * .22);
    if (n == 12) return (.5 + .5 * cos(6.283 * (fr * 1.2 + p.y * .6 + uTime * .06 + vec3(0., .33, .67)))) * (fr * .75 + .04) + G * twinkle(p, 34., .955) * .8;
    if (n == 13) return G * (fr * .5 + pow(max(0., sin(p.z * 5. + p.y * 8. - uTime * 1.4)), 10.) * .25);
    if (n == 14) { vec2 q = p.zy * 14., i = floor(q), f = fract(q) - .5; float h = h31(vec3(i, 6.)), l = h < .5 ? abs(f.x) : abs(f.y), k = smoothstep(.11, .05, l) * step(.25, fract(h * 7.)) + step(.86, h) * smoothstep(.24, .16, length(f)); return G * k * (.35 + 1.1 * pow(.5 + .5 * sin(uTime * 2. - (i.x + i.y) * .7), 4.)); }
    if (n == 15) { float h = p.y / (uLeg * 2.4) + (vn(vec3(p.x * 6., p.y * 4. - uTime * .9, p.z * 6.)) - .5) * .7; return mix(G, B, smoothstep(0., .4, h)) * smoothstep(.5, .05, h) * .9; }
    if (n == 17) return G * fr * .35;
    if (n == 19) return (.5 + .5 * cos(6.283 * (p.z * .8 + p.y * .7 - uTime * .08 + vec3(0., .33, .67)))) * fr * .5;
    if (n == 20) { vec4 s = spot(p * 9., .3); return G * step(.9, s.w) * smoothstep(.2, .05, length(s.xyz)) * (.5 + .5 * sin(uTime * 2. + s.w * 40.)) * 1.4; }
    if (n == 21) { vec3 v = cells(p * 5.6); return (v.y < .4 ? A : v.y < .72 ? B : G) * smoothstep(.05, .3, v.x) * (.14 + .12 * sin(uTime * 1.5 + v.y * 40.)) + vec3(1.) * twinkle(p, 34., .97) * .6; }
    if (n == 22) return G * fr * .5 + G * twinkle(p, 32., .965) * .6;
    if (n == 23) return G * smoothstep(.4, .75, tigers(p, hq)) * (.4 + .3 * sin(uTime * 2. + p.z * 8.));
    if (n == 25) { vec4 s = spot(p * 6.6, .2); return G * smoothstep(.17, .1, length(s.xyz)) * (.4 + .3 * sin(uTime * 2. + s.w * 30.)); }
    if (n == 26) return mix(B, vec3(1.), .5) * twinkle(p, 32., .95) * .8 + B * fr * .25;
    return G * fr * .22;
  }`;
