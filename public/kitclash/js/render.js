// Draws a Match with three.js at low resolution, so everything comes out in chunky pixels.

import * as THREE from 'three';
import { meshChunk, B, isPlaced, isLantern } from './world.js';
import { lookDir } from './physics.js';
import { BOT_TYPES, SHIELD_DOWN } from './data.js';
import { blockMaterials } from './textures.js';
import { SPARK_COLORS } from './rewards.js';
import { TEAM_COLORS, lanternModel, plantGeometry, plantMaterial, itemModel, crateModel, fighterModel, handModel, flashModel, cubeGeometry, setHeld, setOffhand, poseFighter, bowStage } from './models.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const MAX_P = 160;

export class View {
  constructor(canvas, settings) {
    this.settings = settings;
    this.canvas = canvas;
    this.tags = document.getElementById('tags');
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.shadowMap.type = THREE.BasicShadowMap; // hard-edged shadows
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(75, 1, 0.05, 400);
    this.cam.rotation.order = 'YXZ';
    this.blockMats = blockMaterials();
    this.hemi = new THREE.HemisphereLight('#ffffff', '#888888', 2.35);
    this.sun = new THREE.DirectionalLight('#ffffff', 1.75);
    this.scene.add(this.hemi, this.sun, this.sun.target);
    // sky: a few flat bands with dithered edges
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunDir: { value: V(0, 1, 0) }, sunCol: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top, mid, low, sunCol, sunDir; varying vec3 d;
        float bayer(vec2 p){ vec2 q = mod(floor(p), 4.0); float a = mod(q.x, 2.0) * 2.0 + mod(q.y, 2.0) * 3.0 - 4.0 * mod(q.x, 2.0) * mod(q.y, 2.0); vec2 h = floor(q * 0.5); float b = h.x * 2.0 + h.y * 3.0 - 4.0 * h.x * h.y; return (a * 4.0 + b + 0.5) / 16.0; }
        float steps(float v, float n){ float f = v * n; return (floor(f) + step(bayer(gl_FragCoord.xy), fract(f))) / n; }
        void main(){ vec3 n = normalize(d); float h = n.y;
          vec3 c = h > 0.0 ? mix(mid, top, steps(smoothstep(0.0, 0.65, h), 6.0)) : mix(mid, low, steps(smoothstep(0.0, 0.45, -h), 5.0));
          float s = dot(n, normalize(sunDir)); if (s > 0.9955) c = mix(c, sunCol * 1.15, 0.9); else if (s > 0.99) c = mix(c, sunCol, 0.35);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    this.sky.frustumCulled = false;
    this.scene.add(this.sky);
    this.makeClouds();
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.actors = new THREE.Group(); this.scene.add(this.actors);
    this.fx = new THREE.Group(); this.scene.add(this.fx);
    this.views = new Map(); this.projViews = new Map(); this.chunks = new Map();
    this.pMesh = new THREE.InstancedMesh(cubeGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MAX_P);
    this.pMesh.frustumCulled = false; this.pMesh.count = 0; this.pMesh.setColorAt(0, new THREE.Color('#fff'));
    this.scene.add(this.pMesh); this.parts = []; this.flashes = [];
    this.crateViews = new Map(); this.lampViews = []; this.pileViews = []; this.plants = new THREE.Group(); this.scene.add(this.plants);
    this.ringMesh = new THREE.InstancedMesh(cubeGeometry(), new THREE.MeshBasicMaterial({ color: '#ffe08a' }), 220); this.ringMesh.frustumCulled = false; this.ringMesh.count = 0; this.scene.add(this.ringMesh);
    this.potato = itemModel('bomb'); this.potato.visible = false; this.scene.add(this.potato);
    // outline for the block you are about to place
    this.ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)), new THREE.LineBasicMaterial({ color: '#1f2442' }));
    this.ghost.visible = false; this.scene.add(this.ghost);
    // first-person hands live in their own little scene
    this.vm = new THREE.Scene();
    this.vmCam = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
    this.vm.add(new THREE.HemisphereLight('#ffffff', '#9a8f88', 2.1));
    const dl = new THREE.DirectionalLight('#fff4dc', 1.7); dl.position.set(0.6, 1.4, 1); this.vm.add(dl);
    this.vmRight = new THREE.Group(); this.vmLeft = new THREE.Group(); this.vm.add(this.vmRight, this.vmLeft);
    this.stepOff = 0;
    this.applyQuality();
  }
  applyQuality() {
    const on = this.settings.quality !== 'low';
    this.r.shadowMap.enabled = on; this.sun.castShadow = on;
    this.sun.shadow.mapSize.set(1024, 1024);
    for (const m of this.blockMats) m.needsUpdate = true;
    this.resize();
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight, px = Math.max(1, this.settings.px || 3);
    this.r.setPixelRatio(1 / px);
    this.r.setSize(w, h, false);
    this.cam.aspect = this.vmCam.aspect = w / Math.max(1, h);
    this.cam.updateProjectionMatrix(); this.vmCam.updateProjectionMatrix();
  }
  makeClouds() { // still clumps of boxes
    const n = 96, m = new THREE.InstancedMesh(cubeGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), n), o = new THREE.Object3D();
    this._o = o;
    for (let i = 0; i < n; i++) {
      const c = Math.floor(i / 6), k = i % 6, a = hash(c) * Math.PI * 2, r = 80 + hash(c + 50) * 110, low = c % 2, u = 3;
      const x = Math.round(Math.cos(a) * r / u) * u, y = Math.round((low ? -34 - hash(c + 7) * 26 : 34 + hash(c + 3) * 40) / u) * u, z = Math.round(Math.sin(a) * r / u) * u;
      o.position.set(x + (k - 2.5) * 2 * u, y + (k === 2 || k === 3 ? u : 0), z + (k % 2) * u);
      o.scale.set((3 + Math.floor(hash(i + 5) * 3)) * u, (1 + (k === 2 || k === 3 ? 1 : 0)) * u, (2 + Math.floor(hash(i + 71) * 3)) * u); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    this.clouds = m; this.scene.add(m);
  }
  burst(x, y, z, n, color, o = {}) {
    const c = this.cam.position;
    if (Math.hypot(x - c.x, y - c.y, z - c.z) < 1.7) return; // would fill the screen
    for (let i = 0; i < n; i++) {
      if (this.parts.length >= MAX_P) this.parts.shift();
      const a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), sp = (o.speed ?? 3) * (0.4 + Math.random() * 0.8);
      const j = o.spread ?? 0.2;
      this.parts.push({ x: x + (Math.random() - 0.5) * j, y: y + (Math.random() - 0.5) * j, z: z + (Math.random() - 0.5) * j, vx: Math.cos(a) * r * sp, vy: u * sp + (o.up ?? 1.5), vz: Math.sin(a) * r * sp, life: (o.life ?? 0.35) * (0.7 + Math.random() * 0.5), size: o.size ?? 0.1, g: o.g ?? 9, c: new THREE.Color(Array.isArray(color) ? color[Math.floor(Math.random() * color.length)] : color) });
    }
  }
  flash(p, color, size) { const m = flashModel(color); m.position.set(p.x, p.y, p.z); m.scale.setScalar(size); this.fx.add(m); this.flashes.push({ m, t: 0.12 }); }

  // ---------------------------------------------------------------- match
  setMatch(match) {
    this.match = match;
    for (const c of this.chunks.values()) c.geometry.dispose();
    this.chunks.clear(); this.world.clear(); this.actors.clear(); this.projViews.clear(); this.fx.clear(); this.flashes.length = 0; this.parts.length = 0;
    for (const v of this.views.values()) v.tag.remove();
    this.views.clear(); this.crateViews.clear(); this.ringMesh.count = 0; this.potato.visible = false; this.dark = null; this.tags.innerHTML = '';
    this.vmItemId = this.vmOffId = undefined; this.stepOff = 0; this.eyeH = undefined; this.shown = 0;
    const th = match.map.theme, u = this.sky.material.uniforms;
    u.top.value.set(th.skyTop); u.mid.value.set(th.skyMid); u.low.value.set(th.skyLow); u.sunCol.value.set(th.sun); u.sunDir.value.set(...th.sunPos);
    this.scene.fog = new THREE.Fog(th.fog, 45, 190);
    this.hemi.color.set(th.ambient); this.hemi.groundColor.set(th.ground).lerp(new THREE.Color('#ffffff'), 0.35); this.sun.color.set(th.sun);
    this.clouds.material.color.set(th.sun).lerp(new THREE.Color(th.skyMid), 0.35);
    const c = match.map.center, sp = new THREE.Vector3(...th.sunPos).normalize().multiplyScalar(60);
    this.sun.position.set(c[0] + sp.x, c[1] + sp.y, c[2] + sp.z); this.sun.target.position.set(c[0], c[1], c[2]);
    const s = this.sun.shadow, R = Math.max(match.map.radius * 1.5, 16);
    s.camera.left = s.camera.bottom = -R; s.camera.right = s.camera.top = R; s.camera.near = 5; s.camera.far = 140; s.bias = -0.0012; s.normalBias = 0.05; s.camera.updateProjectionMatrix();
    this.sky.position.set(c[0], c[1], c[2]); this.clouds.position.set(c[0], c[1], c[2]);
    for (let i = 0; i < match.world.cw * match.world.cd; i++) this.buildChunk(i);
    match.world.dirty.clear();
    this.buildPlants(); this.lampViews.length = 0; this.pileViews.length = 0;
  }
  buildPlants() { // grass, flowers and so on: one batch per kind
    for (const c of this.plants.children) c.dispose();
    this.plants.clear();
    const kinds = {}, o = this._o, d = this.match.map.decor; this.plantKey = {};
    for (const p of d) (kinds[p.k] = kinds[p.k] || []).push(p);
    for (const [k, list] of Object.entries(kinds)) {
      const m = new THREE.InstancedMesh(plantGeometry(k, this.match.map.theme.colors), plantMaterial(), list.length);
      list.forEach((p, i) => { o.position.set(p.x + (p.r - 1.5) * 0.08, p.y, p.z + ((p.r * 2) % 3 - 1) * 0.1); o.rotation.set(0, p.r * Math.PI / 2, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.receiveShadow = true; m.frustumCulled = false; this.plants.add(m);
    }
    o.rotation.set(0, 0, 0);
  }
  drawLanterns() { // Last Lantern: the four lanterns and the piles to collect
    const m = this.match; if (!m.lamps) return;
    m.lamps.forEach((l, i) => {
      let v = this.lampViews[i];
      if (!v || v.lit !== l.lit) { if (v) this.actors.remove(v.g); const g = lanternModel(TEAM_COLORS[i], l.lit); g.position.set(l.x + 0.5, l.y, l.z + 0.5); this.actors.add(g); this.lampViews[i] = v = { g, lit: l.lit }; }
      v.g.visible = l.used;
    });
    m.piles.forEach((p, i) => {
      const n = Math.min(6, Math.ceil(p.n / (p.kind === 'spark' ? 4 : 1)));
      let v = this.pileViews[i]; if (!v) v = this.pileViews[i] = { g: new THREE.Group(), n: -1 }, this.actors.add(v.g), v.g.position.set(p.x, p.y, p.z);
      if (v.n !== n) { v.n = n; v.g.clear(); for (let k = 0; k < n; k++) { const it = itemModel(p.kind); it.scale.setScalar(p.kind === 'spark' ? 1.5 : 1.7); it.position.set(Math.cos(k * 2.4) * (k ? 0.35 : 0), 0.3 + (k % 2) * 0.12, Math.sin(k * 2.4) * (k ? 0.35 : 0)); it.rotation.y = k * 0.8; v.g.add(it); } }
    });
  }
  buildChunk(i) {
    const old = this.chunks.get(i);
    if (old) { this.world.remove(old); old.geometry.dispose(); this.chunks.delete(i); }
    const d = meshChunk(this.match.world, i, this.match.map.theme);
    if (!d.idx.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(d.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(d.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2));
    g.setIndex(d.idx);
    for (const [start, count, mat] of d.groups) g.addGroup(start, count, mat);
    const m = new THREE.Mesh(g, this.blockMats); m.castShadow = m.receiveShadow = true;
    this.world.add(m); this.chunks.set(i, m);
  }

  fighterView(f) {
    let v = this.views.get(f);
    if (v && v.look !== (f.look || 0)) { this.actors.remove(v.m.root); v.tag.remove(); this.views.delete(f); v = null; }
    if (!v) {
      const m = fighterModel(f.color, f.accent, f.crest), tag = document.createElement('div');
      tag.className = 'tag'; tag.hidden = true; tag.innerHTML = '<p hidden></p><b></b><small></small><div class="bar"><i></i></div><div class="sh" hidden><em></em><i></i></div>';
      tag.children[1].textContent = f.name; this.tags.append(tag);
      v = { m, look: f.look || 0, tag, key: '' };
      this.actors.add(m.root); this.views.set(f, v);
    }
    return v;
  }
  // Name and health above a fighter: page text, so it stays readable over the big pixels.
  drawTag(v, f, show) {
    if (show) {
      const p = v.m.root.position, c = this.cam.position, q = V(p.x, p.y + 2.3 * f.scale, p.z), d = q.distanceTo(c);
      show = this.match.world.canSee(c.x, c.y, c.z, p.x, p.y + 1.6 * f.scale, p.z);
      if (show) {
        q.project(this.cam); show = q.z < 1 && Math.abs(q.x) < 1.1 && q.y > -1 && (0.5 - q.y * 0.5) * window.innerHeight > 175; // clear of the score bar
        if (show) v.tag.style.transform = `translate(${Math.round((q.x * 0.5 + 0.5) * window.innerWidth)}px, ${Math.round((0.5 - q.y * 0.5) * window.innerHeight)}px) translate(-50%, -100%)`;
        v.tag.classList.toggle('far', d > 13);
      }
    }
    if (v.tag.hidden === show) v.tag.hidden = !show;
    if (!show) return;
    // shield: up, knocked away (with the time left), or just carried
    const sh = f.offhand === 'shield' ? (f.shieldCd > 0 ? 'down' + Math.ceil(f.shieldCd / 2) : f.blocking ? 'up' : '') : '';
    const key = f.name + Math.ceil(f.hp * 2) + this.match.mode.noDamage + sh + f.type;
    if (key === v.key) return;
    v.key = key; v.tag.children[1].textContent = f.name; v.tag.children[2].textContent = f.kind === 'bot' && f.type && !f.boss && !f.minion && BOT_TYPES[f.type] ? BOT_TYPES[f.type].name : '';
    const s = v.tag.children[4]; s.hidden = !sh;
    if (sh) { s.className = 'sh ' + (sh === 'up' ? 'up' : 'down'); s.firstChild.textContent = sh === 'up' ? 'Shield up' : `No shield ${(f.shieldCd / 20).toFixed(1)}`; s.lastChild.style.width = sh === 'up' ? '100%' : (1 - f.shieldCd / SHIELD_DOWN) * 100 + '%'; }
    const bar = v.tag.children[3]; bar.hidden = !!this.match.mode.noDamage || !!f.boss; bar.firstChild.style.width = clamp(Math.ceil(f.hp / f.maxHp * 20) * 5, 0, 100) + '%';
  }

  say(f, text) { // a line of speech above a bot
    if (!this.match.fighters.includes(f)) return;
    const v = this.fighterView(f), p = v.tag.firstChild; p.textContent = text; p.hidden = false;
    clearTimeout(v.sayT); v.sayT = setTimeout(() => { p.hidden = true; }, 3200);
  }
  setDark(on) { // Lights out
    if (this.dark === on || !this.match) return;
    this.dark = on;
    const th = this.match.map.theme;
    this.sky.visible = this.clouds.visible = !on;
    this.scene.background = on ? new THREE.Color('#0b0c18') : null;
    this.scene.fog = on ? new THREE.Fog('#0b0c18', 2, 10) : new THREE.Fog(th.fog, 45, 190);
    this.hemi.intensity = on ? 1.0 : 2.35; this.sun.intensity = on ? 0.35 : 1.75;
  }
  // ---------------------------------------------------------------- frame
  // a = blend between ticks, o.mode = 'first' in a match or 'still' behind the menus
  draw(a, dt, o) {
    const m = this.match; if (!m) return;
    const me = m.me;
    if (m.world.dirty.size) { for (const i of m.world.dirty) this.buildChunk(i); m.world.dirty.clear(); }
    this.setDark(!!(m.twist && m.twist.dark && !m.opts.attract));
    this.updateCamera(a, dt, o);
    this.cam.updateMatrixWorld();
    const first = o.mode === 'first' && me && !me.dead;
    for (const f of m.fighters) {
      const v = this.fighterView(f), r = v.m.root, p = f.pos, q = f.prev;
      r.visible = !f.dead && !(first && f === me);
      r.position.set(lerp(q.x, p.x, a), lerp(q.y, p.y, a), lerp(q.z, p.z, a));
      let dy = f.yaw - f.pyaw; while (dy > Math.PI) dy -= 6.28319; while (dy < -Math.PI) dy += 6.28319;
      r.rotation.y = f.pyaw + dy * a; r.scale.setScalar(f.scale);
      if (r.visible) {
        const h = f.held(), id = f.remote ? f.netHeld || null : h && h.n > 0 ? h.id : null;
        setHeld(v.m, id, id === 'bow' ? bowStage(f) : id === 'block' ? m.spawnIndex(m.idx(f)) : id === 'blade' ? f.skin || 'steel' : 0); setOffhand(v.m, f.offhand);
        poseFighter(v.m, f);
      }
      this.drawTag(v, f, r.visible && f !== me && o.mode === 'first');
    }
    for (const [f, v] of this.views) if (!m.fighters.includes(f)) { this.actors.remove(v.m.root); v.tag.remove(); this.views.delete(f); }
    this.drawProjectiles(a);
    this.drawExtras(a); this.drawLanterns();
    this.drawParticles(dt);
    this.drawGhost(me, first);
    this.r.autoClear = true;
    this.r.render(this.scene, this.cam);
    if (first) {
      this.drawHands(me);
      this.r.autoClear = false; this.r.clearDepth();
      this.r.render(this.vm, this.vmCam);
    }
  }
  updateCamera(a, dt, o) {
    const m = this.match, me = m.me, cam = this.cam;
    if (o.mode === 'still') {
      if (o.focus === 'locker') { // close-up of your own fighter
        const f = m.fighters[0], wide = window.innerWidth > 900, d = { x: -Math.sin(f.yaw), z: -Math.cos(f.yaw) }, side = { x: -d.z, z: d.x };
        cam.position.set(f.pos.x + d.x * 2.7 + side.x * 0.8, f.pos.y + 1.75, f.pos.z + d.z * 2.7 + side.z * 0.8);
        const k = wide ? -0.95 : 0;
        cam.lookAt(f.pos.x - side.x * k * 1.0, f.pos.y + 1.15, f.pos.z - side.z * k * 1.0);
        this.setFov(58); return;
      }
      const [f, g] = m.fighters, mx = (f.pos.x + g.pos.x) / 2, my = Math.max(f.pos.y, g.pos.y), mz = (f.pos.z + g.pos.z) / 2, wide = window.innerWidth > 900;
      cam.position.set(mx + 1.4, my + 2.1, mz + 5.6);
      cam.lookAt(mx - (wide ? 1.2 : 0), my + 1.95, mz);
      this.setFov(60); return;
    }
    if (!me) return;
    const x = lerp(me.prev.x, me.pos.x, a), y = lerp(me.prev.y, me.pos.y, a), z = lerp(me.prev.z, me.pos.z, a);
    this.setFov(this.settings.fov);
    if (me.dead) {
      const d = lookDir(me.yaw, 0);
      let back = 3.5; const hit = m.world.raycast(x, y + 1.6, z, -d.x, 0.35, -d.z, back + 0.4); if (hit) back = Math.max(0, hit.dist - 0.4);
      cam.position.set(x - d.x * back, Math.max(y, m.map.voidY - 2) + 1.6 + back * 0.4, z - d.z * back);
      cam.rotation.set(-0.35, me.yaw, 0);
      return;
    }
    if (me.stepUp) { this.stepOff += me.stepUp; me.stepUp = 0; } // stepping up half a block is eased so the view does not jump
    this.stepOff *= Math.pow(0.0001, dt * 1.6);
    const eye = me.eyeY - me.pos.y;
    this.eyeH = this.eyeH === undefined ? eye : lerp(this.eyeH, eye, Math.min(1, dt * 18));
    const bob = this.settings.bob && me.onGround ? me.walkAmt : 0, w = me.walk * 0.95;
    cam.position.set(x + Math.cos(me.yaw) * Math.sin(w) * 0.03 * bob, y + this.eyeH - this.stepOff + Math.abs(Math.cos(w)) * 0.04 * bob, z - Math.sin(me.yaw) * Math.sin(w) * 0.03 * bob);
    cam.rotation.set(me.pitch, me.yaw, 0);
  }
  setFov(f) { if (this.cam.fov !== f) { this.cam.fov = f; this.cam.updateProjectionMatrix(); } }
  drawProjectiles(a) {
    const seen = new Set();
    for (const p of this.match.projectiles) {
      seen.add(p.id);
      let g = this.projViews.get(p.id);
      if (!g) { g = itemModel(p.kind); this.actors.add(g); this.projViews.set(p.id, g); }
      g.position.set(lerp(p.prev.x, p.pos.x, a), lerp(p.prev.y, p.pos.y, a), lerp(p.prev.z, p.pos.z, a));
      if (p.kind === 'arrow') {
        const d = p.dirv || p.vel;
        if (d.x || d.y || d.z) g.lookAt(g.position.x - d.x, g.position.y - d.y, g.position.z - d.z);
      } else if (p.kind === 'bomb') g.scale.setScalar(p.age > 24 && Math.floor(p.age / 4) % 2 ? 1.25 : 1); // swells when about to blow
    }
    for (const [id, g] of this.projViews) if (!seen.has(id)) { this.actors.remove(g); this.projViews.delete(id); }
  }
  drawExtras(a) { // crates, shockwaves, the hot bomb
    const m = this.match, seen = new Set();
    for (const c of m.crates) {
      seen.add(c.id);
      let g = this.crateViews.get(c.id); if (!g) { g = crateModel(); this.actors.add(g); this.crateViews.set(c.id, g); }
      g.position.set(c.x, c.y + c.fall, c.z);
    }
    for (const [id, g] of this.crateViews) if (!seen.has(id)) { this.actors.remove(g); this.crateViews.delete(id); }
    let n = 0; const o = this._o;
    for (const g of m.rings) {
      const r = g.r + g.speed * a, k = Math.min(64, Math.max(16, Math.round(r * 5)));
      for (let i = 0; i < k && n < 220; i++) { const t = i / k * 6.2832; o.position.set(g.x + Math.cos(t) * r, g.y + 0.2, g.z + Math.sin(t) * r); o.rotation.set(0, 0, 0); o.scale.set(0.45, i % 2 ? 0.4 : 0.65, 0.45); o.updateMatrix(); this.ringMesh.setMatrixAt(n++, o.matrix); }
    }
    this.ringMesh.count = n; this.ringMesh.instanceMatrix.needsUpdate = true;
    const h = m.potato && m.potato.f; this.potato.visible = !!h && !h.dead && h !== m.me;
    if (this.potato.visible) { this.potato.position.set(h.pos.x, h.pos.y + 2.2 * h.scale, h.pos.z); this.potato.scale.setScalar(m.potato.t < 100 && m.potato.t % 8 < 4 ? 2.2 : 1.7); }
  }
  drawParticles(dt) {
    const o = this._o; let n = 0;
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt; if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    for (const p of this.parts) {
      o.position.set(p.x, p.y, p.z); o.rotation.set(0, 0, 0); o.scale.setScalar(p.size); o.updateMatrix();
      this.pMesh.setMatrixAt(n, o.matrix); this.pMesh.setColorAt(n, p.c); n++;
    }
    this.pMesh.count = n; this.pMesh.instanceMatrix.needsUpdate = true; if (this.pMesh.instanceColor) this.pMesh.instanceColor.needsUpdate = true;
    for (let i = this.flashes.length - 1; i >= 0; i--) { const f = this.flashes[i]; f.t -= dt; if (f.t <= 0) { this.fx.remove(f.m); f.m.material.dispose(); this.flashes.splice(i, 1); } }
  }
  drawGhost(me, first) {
    this.ghost.visible = false;
    if (!first || !this.match.mode.build) return;
    const h = me.held();
    if (h && h.n > 0 && (h.id === 'block' || h.id === 'brick')) {
      const t = this.match.placeTarget(me);
      if (t) { this.ghost.visible = true; this.ghost.scale.setScalar(1); this.ghost.position.set(t.x + 0.5, t.y + 0.5, t.z + 0.5); this.ghost.material.color.set('#ffffff'); }
      return;
    }
    const o = this.cam.position, d = lookDir(me.yaw, me.pitch), r = this.match.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 4.5, true);
    if (r && (isPlaced(r.id) || (isLantern(r.id) && this.match.canBreak(me, r.id)))) { this.ghost.visible = true; this.ghost.position.set(r.x + 0.5, r.y + 0.5, r.z + 0.5); this.ghost.material.color.set('#1f2442'); this.ghost.scale.setScalar(me.breakKey ? 1 - me.breakT * 0.01 : 1); }
  }

  // ---------------------------------------------------------------- hands
  drawHands(me) {
    const held = me.held(), id = held && held.n > 0 ? held.id : null;
    const opt = id === 'bow' ? bowStage(me) : id === 'block' ? this.match.spawnIndex(this.match.idx(me)) : id === 'blade' ? me.skin || 'steel' : 0;
    const R = this.vmRight, L = this.vmLeft;
    if (this.vmItemId !== id + '|' + opt) {
      this.vmItemId = id + '|' + opt; R.clear();
      R.add(handModel(me.color, me.accent));
      if (id) {
        const it = itemModel(id, opt);
        if (id === 'bow') { it.rotation.set(0, Math.PI / 2 + 0.45, 0.06); it.position.set(0, 0.06, -0.12); } else if (['blade', 'axe', 'pick', 'paddle'].includes(id)) { it.rotation.set(-0.5, 0.3, 0.2); it.position.set(0, 0.08, -0.06); } else it.position.set(0, 0.14, -0.06);
        R.add(it);
      }
    }
    if (this.vmOffId !== me.offhand) {
      this.vmOffId = me.offhand; L.clear();
      if (me.offhand) { L.add(handModel(me.color, me.accent)); const s = itemModel(me.offhand); s.position.set(0, 0, -0.2); s.scale.setScalar(0.85); L.add(s); }
    }
    const asp = Math.min(1, this.cam.aspect / 1.5), st = me.swingT;
    R.scale.setScalar(0.72); L.scale.setScalar(0.72);
    R.position.set(0.48 * asp, -0.38, -0.86); R.rotation.set(0.12, 0.18, 0);
    // a swing is three still poses, then back
    const k = st < 2 ? [0.22, 0.1, 0.12, 0.45, 0.35, 0.3] : st < 4 ? [0.34, 0.0, 0.2, 0.75, 0.5, 0.5] : st < 6 ? [0.18, -0.08, 0.1, 0.4, 0.2, 0.25] : null;
    if (k) { R.position.x -= k[0]; R.position.y += k[1]; R.position.z -= k[2]; R.rotation.x -= k[3]; R.rotation.y += k[4]; R.rotation.z += k[5]; }
    if (me.useKind === 'food') { R.position.x -= 0.34; R.position.y += 0.06 + (Math.floor(me.useT / 4) % 2) * 0.03; R.position.z += 0.16; R.rotation.x += 0.4; }
    if (me.useKind === 'bow') { R.position.x -= 0.2; R.position.y += 0.06; }
    L.visible = !!me.offhand;
    if (me.offhand) {
      const up = me.useKind === 'shield';
      L.position.set(up ? -0.2 : -0.64 * asp, (up ? -0.2 : -0.5) - (me.shieldCd > 0 ? 0.25 : 0), up ? -0.74 : -0.86);
      L.rotation.set(0, up ? 0.05 : 0.5, up ? 0 : 0.2);
    }
  }

  // ---------------------------------------------------------------- reacting to match events
  // Only short, small bursts: enough to see what happened.
  event(e) {
    const m = this.match;
    switch (e.t) {
      case 'hit': { const p = e.target.pos; this.burst(p.x, p.y + 1.1, p.z, e.crit ? 7 : 4, e.kind === 'venom' ? '#9be03a' : e.crit ? ['#ffe45c', '#ffffff'] : ['#ffffff', e.target.color], { size: e.crit ? 0.12 : 0.09, spread: 0.5 }); break; }
      case 'blocked': case 'shieldBreak': { const p = e.f.pos; this.burst(p.x - Math.sin(e.f.yaw) * 0.5, p.y + 1, p.z - Math.cos(e.f.yaw) * 0.5, e.t === 'blocked' ? 4 : 9, ['#ffe9a8', '#f2bd2e'], { size: 0.09 }); break; }
      case 'death': if (e.cause !== 'void') {
        const p = e.f.pos, k = e.by && e.by !== e.f ? e.by.spark : null, cols = SPARK_COLORS[k] || [e.f.color, e.f.accent], big = e.f.boss ? 3 : 1;
        this.burst(p.x, p.y + 1 * e.f.scale, p.z, (k && k !== 'plain' ? 26 : 16) * big, cols, { speed: 3.5 * Math.sqrt(big), size: (k === 'blocks' ? 0.36 : k === 'confetti' || k === 'stars' ? 0.12 : 0.2) * Math.sqrt(big), life: k === 'confetti' ? 1 : 0.55, g: k === 'confetti' ? 4 : 9, up: k && k !== 'plain' ? 3 : 1.5, spread: 0.8 * e.f.scale });
      } break;
      case 'explode': { const p = e.pos; this.flash(p, '#ffd27a', e.soft ? 0.5 : 0.9); this.burst(p.x, p.y, p.z, 16, ['#ffdf7a', '#ff8f3f', '#5b4a5f'], { speed: 6, size: 0.28, life: 0.45, up: 3 }); break; }
      case 'gust': { const p = e.pos; this.flash(p, '#dff8ff', 0.75); this.burst(p.x, p.y, p.z, 8, ['#ffffff', '#bdefff'], { speed: 5, size: 0.12, g: 1 }); break; }
      case 'splash': { const c = { healflask: '#ff7aa5', swiftflask: '#6fd6ff', venomflask: '#a6e84a' }[e.kind], p = e.pos; this.burst(p.x, p.y + 0.2, p.z, 14, c, { speed: 3.5, size: 0.14, up: 2 }); break; }
      case 'healed': case 'ate': { const p = e.f.pos; this.burst(p.x, p.y + 1, p.z, 4, e.t === 'ate' ? '#ffd86b' : '#ff9dbd', { speed: 0.8, up: 1.5, g: 0, spread: 0.7 }); break; }
      case 'dig': this.burst(e.pos.x + 0.5, e.pos.y + 0.5, e.pos.z + 0.5, 2, '#ffffff', { speed: 1.5, size: 0.09, spread: 0.9 }); break;
      case 'break': this.burst(e.x + 0.5, e.y + 0.5, e.z + 0.5, 7, ({ [B.TEAM_A]: '#ff7a45', [B.TEAM_B]: '#3f8cff', [B.TEAM_C]: '#3fb56b', [B.TEAM_D]: '#c95bd6' })[e.id] || '#8d8fa3', { speed: 2, size: 0.16, spread: 0.8 }); break;
      case 'crumble': this.burst(e.x + 0.5, e.y + 0.4, e.z + 0.5, 3, ['#ff6a3d', '#7fd0e8'], { speed: 0.8, up: -1, size: 0.2, spread: 0.8 }); break;
      case 'crate': this.burst(e.pos.x, e.pos.y + 0.5, e.pos.z, 10, ['#9a80d4', '#39b7a5', '#ffffff'], { speed: 3, size: 0.14, up: 2.5 }); break;
      case 'slam': this.burst(e.pos.x, e.pos.y + 0.2, e.pos.z, 10, '#c9957a', { speed: 4, size: 0.2, up: 2, spread: 2 }); break;
      case 'guarded': { const p = e.f.pos; this.burst(p.x, p.y + 1.6, p.z, 3, '#8fd8ff', { speed: 2, size: 0.14, spread: 2 }); break; }
      case 'lampOut': { const p = { x: e.x + 0.5, y: e.y + 0.7, z: e.z + 0.5 }; this.flash(p, '#ffe9a0', 0.9); this.burst(p.x, p.y, p.z, 26, ['#ffe9a0', '#ffffff', TEAM_COLORS[e.i]], { speed: 5, size: 0.2, life: 0.8, up: 3 }); break; }
      case 'gathered': this.burst(e.f.pos.x, e.f.pos.y + 1, e.f.pos.z, 4, e.kind === 'spark' ? '#ffe45c' : '#6fe3ff', { speed: 1.5, size: 0.08, up: 2, g: 2 }); break;
      case 'puff': this.burst(e.pos.x, e.pos.y, e.pos.z, 3, e.color, { speed: 1.2, size: 0.08 }); break;
    }
  }
}
