// Draws a Match with three.js: sky, arena, fighters, projectiles, particles and the first-person hands.

import * as THREE from 'three';
import { meshChunk, B, isPlaced } from './world.js';
import { lookDir } from './physics.js';
import { itemModel, fighterModel, setHeld, setOffhand, poseFighter, mat } from './models.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

function tileTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 128, 128);
  const grad = g.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, '#f1f1f1');
  g.fillStyle = grad; g.beginPath(); g.roundRect(5, 5, 118, 118, 14); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.roundRect(9, 9, 110, 110, 11); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 120); g.lineTo(112, 120); g.arcTo(120, 120, 120, 112, 8); g.lineTo(120, 16); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

const MAX_P = 420;

export class View {
  constructor(canvas, settings) {
    this.settings = settings;
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(75, 1, 0.05, 400);
    this.cam.rotation.order = 'YXZ';
    this.tile = tileTexture();
    this.blockMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.tile });
    this.hemi = new THREE.HemisphereLight('#ffffff', '#888888', 2.35);
    this.sun = new THREE.DirectionalLight('#ffffff', 1.75);
    this.sun.castShadow = true;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunDir: { value: V(0, 1, 0) }, sunCol: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top, mid, low, sunCol, sunDir; varying vec3 d;
        void main(){ vec3 n = normalize(d); float h = n.y; vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.65, h)) : mix(mid, low, smoothstep(0.0, 0.45, -h));
        float s = max(0.0, dot(n, normalize(sunDir))); c += sunCol * (smoothstep(0.994, 0.9965, s) * 0.8 + pow(s, 24.0) * 0.28); gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment>
        }`.replace('; #include', ';\n #include'),
    }));
    this.sky.frustumCulled = false;
    this.scene.add(this.sky);
    this.makeClouds();
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.actors = new THREE.Group(); this.scene.add(this.actors);
    this.fx = new THREE.Group(); this.scene.add(this.fx);
    this.views = new Map(); this.projViews = new Map(); this.chunks = new Map();
    this.makeParticles();
    this.rings = [];
    // ghost outline for the block you are about to place
    this.ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)), new THREE.LineBasicMaterial({ color: '#1f2442', transparent: true, opacity: 0.6 }));
    this.ghost.visible = false; this.scene.add(this.ghost);
    // first-person hands live in their own little scene
    this.vm = new THREE.Scene();
    this.vmCam = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
    this.vm.add(new THREE.HemisphereLight('#ffffff', '#9a8f88', 2.1));
    const dl = new THREE.DirectionalLight('#fff4dc', 1.7); dl.position.set(0.6, 1.4, 1); this.vm.add(dl);
    this.vmRight = new THREE.Group(); this.vmLeft = new THREE.Group(); this.vm.add(this.vmRight, this.vmLeft);
    this.vmItemId = null; this.vmOffId = null;
    this.shake = 0; this.hurtTilt = 0; this.fov = 75; this.bob = 0; this.stepOff = 0; this.time = 0;
    this.applyQuality();
    this.resize();
  }
  applyQuality() {
    const q = this.settings.quality;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'low' ? 1 : q === 'high' ? 2 : 1.5));
    this.r.shadowMap.enabled = q !== 'low';
    this.sun.castShadow = q !== 'low';
    const s = q === 'high' ? 2048 : 1024;
    if (this.sun.shadow.mapSize.x !== s) { this.sun.shadow.mapSize.set(s, s); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
    this.blockMat.needsUpdate = true;
    this.clouds.visible = true;
    this.resize();
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.r.setSize(w, h, false);
    this.cam.aspect = this.vmCam.aspect = w / Math.max(1, h);
    this.cam.updateProjectionMatrix(); this.vmCam.updateProjectionMatrix();
  }
  makeClouds() {
    const n = 90, m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), n);
    this.cloudData = [];
    for (let i = 0; i < n; i++) {
      const c = Math.floor(i / 6), a = hash(c) * Math.PI * 2, r = 70 + hash(c + 50) * 120, low = c % 2;
      this.cloudData.push({ x: Math.cos(a) * r + (hash(i + 9) - 0.5) * 18, y: (low ? -34 - hash(c + 7) * 26 : 34 + hash(c + 3) * 40) + (hash(i) - 0.5) * 3, z: Math.sin(a) * r + (hash(i + 33) - 0.5) * 12, s: 4 + hash(i + 71) * 6 });
    }
    m.frustumCulled = false;
    this.clouds = m; this.scene.add(m);
    this.cloudT = 0; this.placeClouds(0);
  }
  placeClouds(t) {
    const o = this._o || (this._o = new THREE.Object3D());
    this.cloudData.forEach((c, i) => {
      const x = ((c.x + t * 0.8 + 220) % 440) - 220;
      o.position.set(x, c.y, c.z); o.scale.set(c.s * 1.6, c.s * 0.5, c.s); o.rotation.set(0, 0, 0); o.updateMatrix();
      this.clouds.setMatrixAt(i, o.matrix);
    });
    this.clouds.instanceMatrix.needsUpdate = true;
  }
  makeParticles() {
    this.pMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MAX_P);
    this.pMesh.frustumCulled = false; this.pMesh.count = 0;
    this.pMesh.setColorAt(0, new THREE.Color('#fff'));
    this.scene.add(this.pMesh);
    this.parts = [];
  }
  burst(x, y, z, n, color, o = {}) {
    for (let i = 0; i < n; i++) {
      if (this.parts.length >= MAX_P) this.parts.shift();
      const a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), sp = (o.speed ?? 3) * (0.4 + Math.random() * 0.8);
      this.parts.push({ x: x + (Math.random() - 0.5) * (o.spread ?? 0.2), y: y + (Math.random() - 0.5) * (o.spread ?? 0.2), z: z + (Math.random() - 0.5) * (o.spread ?? 0.2), vx: Math.cos(a) * r * sp + (o.vx || 0), vy: u * sp + (o.up ?? 1.5), vz: Math.sin(a) * r * sp + (o.vz || 0), life: (o.life ?? 0.5) * (0.6 + Math.random() * 0.6), max: o.life ?? 0.5, size: (o.size ?? 0.1) * (0.6 + Math.random() * 0.8), g: o.g ?? 9, c: new THREE.Color(Array.isArray(color) ? color[Math.floor(Math.random() * color.length)] : color), rot: Math.random() * 6 });
    }
  }
  ring(x, y, z, color, size, life = 0.4, flat = true) {
    const m = new THREE.Mesh(flat ? new THREE.RingGeometry(0.75, 1, 36) : new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    if (flat) m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z); this.fx.add(m);
    this.rings.push({ m, t: 0, life, size });
  }

  // ---------------------------------------------------------------- match
  setMatch(match) {
    this.match = match;
    for (const c of this.chunks.values()) { c.geometry.dispose(); }
    this.chunks.clear(); this.world.clear(); this.actors.clear(); this.views.clear(); this.projViews.clear(); this.fx.clear(); this.rings.length = 0; this.parts.length = 0;
    this.vmItemId = this.vmOffId = undefined;
    const th = match.map.theme, u = this.sky.material.uniforms;
    u.top.value.set(th.skyTop); u.mid.value.set(th.skyMid); u.low.value.set(th.skyLow); u.sunCol.value.set(th.sun); u.sunDir.value.set(...th.sunPos);
    this.scene.fog = new THREE.Fog(th.fog, 45, 190);
    this.hemi.color.set(th.ambient); this.hemi.groundColor.set(th.ground).lerp(new THREE.Color('#ffffff'), 0.35); this.sun.color.set(th.sun);
    this.clouds.material.color.set(th.sun).lerp(new THREE.Color(th.skyMid), 0.35);
    const c = match.map.center, sp = new THREE.Vector3(...th.sunPos).normalize().multiplyScalar(60);
    this.sun.position.set(c[0] + sp.x, c[1] + sp.y, c[2] + sp.z); this.sun.target.position.set(c[0], c[1], c[2]);
    const s = this.sun.shadow, R = Math.max(match.map.radius * 1.5, 16);
    s.camera.left = s.camera.bottom = -R; s.camera.right = s.camera.top = R; s.camera.near = 5; s.camera.far = 140; s.bias = -0.0006; s.normalBias = 0.04; s.camera.updateProjectionMatrix();
    this.sky.position.set(c[0], c[1], c[2]); this.clouds.position.set(c[0], c[1], c[2]);
    for (let i = 0; i < match.world.cw * match.world.cd; i++) this.buildChunk(i);
    match.world.dirty.clear();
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
    const m = new THREE.Mesh(g, this.blockMat); m.castShadow = m.receiveShadow = true;
    this.world.add(m); this.chunks.set(i, m);
  }

  fighterView(f) {
    let v = this.views.get(f);
    if (v && v.look !== (f.look || 0)) { this.actors.remove(v.m.root); this.views.delete(f); v = null; }
    if (!v) {
      const m = fighterModel(f.color, f.accent, f.crest);
      v = { m, look: f.look || 0, tag: null, tagKey: '' };
      const c = document.createElement('canvas'); c.width = 320; c.height = 80;
      v.tagCanvas = c; v.tagTex = new THREE.CanvasTexture(c); v.tagTex.colorSpace = THREE.SRGBColorSpace;
      v.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: v.tagTex, transparent: true, depthWrite: false, fog: false }));
      v.tag.scale.set(1.5, 0.375, 1); v.tag.position.y = 2.2;
      m.root.add(v.tag);
      this.actors.add(m.root); this.views.set(f, v);
    }
    return v;
  }
  drawTag(v, f) {
    const key = f.name + '|' + Math.ceil(f.hp * 2) + '|' + Math.ceil(f.absorb);
    if (key === v.tagKey) return;
    v.tagKey = key;
    const g = v.tagCanvas.getContext('2d');
    g.clearRect(0, 0, 320, 80);
    g.font = '700 30px Rubik, system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = 'rgba(24,22,44,.75)'; g.lineJoin = 'round';
    g.strokeText(f.name, 160, 36, 300); g.fillStyle = '#fff'; g.fillText(f.name, 160, 36, 300);
    if (!this.match.mode.noDamage) {
      g.fillStyle = 'rgba(24,22,44,.8)'; g.beginPath(); g.roundRect(60, 50, 200, 18, 9); g.fill();
      const k = clamp(f.hp / f.maxHp, 0, 1);
      g.fillStyle = k > 0.5 ? '#63d471' : k > 0.25 ? '#ffc23d' : '#ff5a5f'; g.beginPath(); g.roundRect(63, 53, Math.max(1, 194 * k), 12, 6); g.fill();
      if (f.absorb > 0) { g.fillStyle = '#ffd86b'; g.beginPath(); g.roundRect(63, 53, 194 * Math.min(1, f.absorb / 20), 5, 2); g.fill(); }
    }
    v.tagTex.needsUpdate = true;
  }

  // ---------------------------------------------------------------- frame
  // a = blend between ticks, cam = { mode: 'first' | 'orbit' | 'dead', bob }
  draw(a, dt, camOpts) {
    const m = this.match; if (!m) return;
    this.time += dt;
    const t = this.time, me = m.me;
    if (m.world.dirty.size) { for (const i of m.world.dirty) this.buildChunk(i); m.world.dirty.clear(); }
    this.cloudT += dt; this.placeClouds(this.cloudT);
    this.updateCamera(a, dt, camOpts);
    const first = camOpts.mode === 'first' && me && !me.dead;

    for (const f of m.fighters) {
      const v = this.fighterView(f), r = v.m.root;
      r.visible = !(first && f === me);
      const p = f.pos, q = f.prev;
      r.position.set(lerp(q.x, p.x, a), lerp(q.y, p.y, a), lerp(q.z, p.z, a));
      let dy = f.yaw - f.pyaw; while (dy > Math.PI) dy -= 6.28319; while (dy < -Math.PI) dy += 6.28319;
      r.rotation.y = f.pyaw + dy * a;
      if (f.dead) {
        const k = Math.min(1, (f.deadT + a) / 14);
        r.rotation.x = -k * 1.4; r.scale.setScalar(Math.max(0.001, 1 - Math.max(0, k - 0.5) * 2)); r.visible = r.visible && k < 1;
      } else { r.rotation.x = 0; r.scale.setScalar(1); }
      if (!r.visible) continue;
      const h = f.held();
      setHeld(v.m, f.remote ? f.netHeld || null : h && h.n > 0 ? h.id : null); setOffhand(v.m, f.offhand);
      poseFighter(v.m, f, a, t);
      v.tag.visible = !f.dead && f !== me && !m.opts.attract && camOpts.mode !== 'orbit';
      if (v.tag.visible) {
        this.drawTag(v, f);
        const d = this.cam.position.distanceTo(r.position), s = clamp(d / 9, 0.8, 2.2); v.tag.scale.set(1.5 * s, 0.375 * s, 1);
      }
      if (f.speedT > 0 && Math.random() < 0.2) this.burst(p.x, p.y + 0.2, p.z, 1, '#8fe3ff', { speed: 0.4, up: 0.3, g: 0, size: 0.07, life: 0.4 });
    }
    this.drawProjectiles(a, dt);
    this.drawParticles(dt);
    this.drawGhost(me, first);

    this.r.autoClear = true;
    this.r.render(this.scene, this.cam);
    if (first) {
      this.drawHands(me, a, dt);
      this.r.autoClear = false; this.r.clearDepth();
      this.r.render(this.vm, this.vmCam);
    }
  }
  updateCamera(a, dt, o) {
    const m = this.match, me = m.me, cam = this.cam;
    this.shake = Math.max(0, this.shake - dt * 2.2); this.hurtTilt = Math.max(0, this.hurtTilt - dt * 3);
    if (o.mode === 'orbit') {
      const c = m.map.center, al = m.fighters.filter(f => !f.dead), R = Math.min(m.map.radius * 0.5, 8);
      const tx = al.reduce((s, f) => s + f.pos.x, 0) / (al.length || 1) || c[0], tz = al.reduce((s, f) => s + f.pos.z, 0) / (al.length || 1) || c[2], ty = al.reduce((s, f) => s + f.pos.y, 0) / (al.length || 1) || c[1];
      this.orb = this.orb || V(c[0], c[1], c[2]);
      if (this.orb.distanceTo(V(tx, ty, tz)) > 30) this.orb.set(tx, ty, tz);
      this.orb.lerp(V(tx, ty, tz), Math.min(1, dt * 1.2));
      const an = this.time * 0.13 + 0.6;
      cam.position.set(this.orb.x + (c[0] - this.orb.x) * 0.35 + Math.sin(an) * R, this.orb.y + 3.4 + Math.sin(this.time * 0.2) * 0.4, this.orb.z + (c[2] - this.orb.z) * 0.35 + Math.cos(an) * R);
      const look = window.innerWidth > 900 ? R * 0.28 : 0; // keep the fighters clear of the menu
      cam.lookAt(this.orb.x - Math.cos(an) * look, this.orb.y + 0.6, this.orb.z + Math.sin(an) * look);
      this.setFov(62, dt); return;
    }
    if (!me) return;
    const x = lerp(me.prev.x, me.pos.x, a), y = lerp(me.prev.y, me.pos.y, a), z = lerp(me.prev.z, me.pos.z, a);
    if (me.dead) {
      const k = Math.min(1, (me.deadT + a) / 20), d = lookDir(me.yaw, 0);
      let back = 3.5 * k; const hit = m.world.raycast(x, y + 1.6, z, -d.x, 0.35, -d.z, back + 0.4); if (hit) back = Math.max(0, hit.dist - 0.4);
      cam.position.set(x - d.x * back, Math.max(y, m.map.voidY - 2) + 1.6 + back * 0.4, z - d.z * back);
      cam.rotation.set(-0.35 * k + me.pitch * (1 - k), me.yaw, 0);
      this.setFov(this.settings.fov, dt); return;
    }
    if (me.stepUp) { this.stepOff += me.stepUp; me.stepUp = 0; }
    this.stepOff *= Math.pow(0.0001, dt * 1.6);
    const eye = me.eyeY - me.pos.y;
    this.eyeH = this.eyeH === undefined ? eye : lerp(this.eyeH, eye, Math.min(1, dt * 14));
    const bobA = this.settings.bob ? me.walkAmt * (me.onGround ? 1 : 0.2) : 0;
    this.bobAmt = lerp(this.bobAmt || 0, bobA, Math.min(1, dt * 8));
    const w = me.walk * 0.95;
    const sh = this.shake * this.shake * 0.12;
    cam.position.set(x + Math.cos(me.yaw) * Math.sin(w) * 0.035 * this.bobAmt, y + this.eyeH - this.stepOff + Math.abs(Math.cos(w)) * 0.045 * this.bobAmt, z - Math.sin(me.yaw) * Math.sin(w) * 0.035 * this.bobAmt);
    cam.rotation.set(me.pitch + (Math.random() - 0.5) * sh, me.yaw + (Math.random() - 0.5) * sh, this.hurtTilt * 0.1 * (this.tiltDir || 1) + Math.sin(w) * 0.004 * this.bobAmt);
    let fov = this.settings.fov * (me.sprinting ? 1.1 : 1) * (me.speedT > 0 ? 1.05 : 1);
    if (me.useKind === 'bow') fov *= 1 - 0.14 * Math.min(1, me.useT / 20);
    this.setFov(fov, dt);
  }
  setFov(f, dt) {
    this.fov = lerp(this.fov, f, Math.min(1, dt * 9));
    if (Math.abs(this.cam.fov - this.fov) > 0.05) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
  drawProjectiles(a, dt) {
    const seen = new Set();
    for (const p of this.match.projectiles) {
      seen.add(p.id);
      let g = this.projViews.get(p.id);
      if (!g) { g = itemModel(p.kind); this.actors.add(g); this.projViews.set(p.id, g); }
      g.position.set(lerp(p.prev.x, p.pos.x, a), lerp(p.prev.y, p.pos.y, a), lerp(p.prev.z, p.pos.z, a));
      if (p.kind === 'arrow') {
        const d = p.dirv || p.vel;
        if (d.x || d.y || d.z) g.lookAt(g.position.x - d.x, g.position.y - d.y, g.position.z - d.z);
        if (!p.stuck && Math.random() < 0.5 && p.power > 0.9) this.burst(g.position.x, g.position.y, g.position.z, 1, '#ffffff', { speed: 0.1, up: 0, g: 0, size: 0.05, life: 0.25 });
      } else { g.rotation.x += dt * 7; g.rotation.z += dt * 5; }
      if (p.kind === 'bomb') { const k = p.age > 22 ? 1 + Math.sin(this.time * 30) * 0.12 : 1; g.scale.setScalar(k); if (Math.random() < 0.6) this.burst(g.position.x, g.position.y + 0.25, g.position.z, 1, ['#fff2a8', '#ff9d3d'], { speed: 0.8, up: 0.6, size: 0.05, life: 0.25, g: 2 }); }
    }
    for (const [id, g] of this.projViews) if (!seen.has(id)) { this.actors.remove(g); this.projViews.delete(id); }
  }
  drawParticles(dt) {
    const o = this._o; let n = 0;
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt; if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    for (const p of this.parts) {
      o.position.set(p.x, p.y, p.z); o.rotation.set(p.rot + p.life * 6, p.rot, 0); o.scale.setScalar(p.size * Math.min(1, p.life / p.max * 1.6)); o.updateMatrix();
      this.pMesh.setMatrixAt(n, o.matrix); this.pMesh.setColorAt(n, p.c); n++;
    }
    this.pMesh.count = n; this.pMesh.instanceMatrix.needsUpdate = true; if (this.pMesh.instanceColor) this.pMesh.instanceColor.needsUpdate = true;
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i]; r.t += dt; const k = r.t / r.life;
      if (k >= 1) { this.fx.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.rings.splice(i, 1); continue; }
      r.m.scale.setScalar(r.size * (0.2 + 0.8 * Math.sqrt(k))); r.m.material.opacity = 0.8 * (1 - k);
    }
  }
  drawGhost(me, first) {
    this.ghost.visible = false;
    if (!first || this.match.modeKey !== 'skybridge') return;
    const h = me.held();
    if (h && h.id === 'block') {
      const t = this.match.placeTarget(me);
      if (t) { this.ghost.visible = true; this.ghost.scale.setScalar(1); this.ghost.position.set(t.x + 0.5, t.y + 0.5, t.z + 0.5); this.ghost.material.color.set('#ffffff'); }
      return;
    }
    const o = this.cam.position, d = lookDir(me.yaw, me.pitch), r = this.match.world.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 4.5, true);
    if (r && isPlaced(r.id)) { this.ghost.visible = true; this.ghost.position.set(r.x + 0.5, r.y + 0.5, r.z + 0.5); this.ghost.material.color.set('#1f2442'); this.ghost.scale.setScalar(me.breakKey ? 1 - me.breakT * 0.01 : 1); }
  }

  // ---------------------------------------------------------------- hands
  hand(color, dark) {
    const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), mat(color)); s.scale.set(1, 0.95, 1.1); g.add(s);
    const th = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat(color)); th.position.set(-0.11, 0.04, -0.04); g.add(th);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 0.8, 28), mat(dark)); c.rotation.x = Math.PI / 2 + 0.5; c.position.set(0.02, -0.2, 0.43); g.add(c);
    return g;
  }
  drawHands(me, a, dt) {
    const held = me.held(), id = held && held.n > 0 ? held.id : null;
    if (this.vmItemId !== id) {
      this.vmItemId = id; this.vmRight.clear(); this.vmEquip = 0;
      this.vmRight.add(this.hand(me.accent, me.color));
      if (id) {
        const it = itemModel(id); it.scale.setScalar(id === 'bow' ? 1.0 : 0.95);
        if (id === 'bow') { it.rotation.set(0, Math.PI / 2 - 0.12, 0.1); it.position.set(0, 0.05, -0.1); } else if (['blade', 'axe', 'pick', 'paddle'].includes(id)) { it.rotation.set(-0.55, 0.15, 0.22); it.position.set(0, 0.08, -0.06); } else { it.position.set(0, 0.1, -0.06); }
        if (id === 'block' && it.userData.block) it.userData.block.material = mat(this.match.spawnIndex(this.match.idx(me)) === 0 ? '#ff7a45' : '#3f8cff');
        this.vmItem = it; this.vmRight.add(it);
      } else this.vmItem = null;
    }
    if (this.vmOffId !== me.offhand) {
      this.vmOffId = me.offhand; this.vmLeft.clear();
      if (me.offhand) { const h = this.hand(me.accent, me.color); this.vmLeft.add(h); const s = itemModel(me.offhand); s.position.set(0, 0, -0.14); s.scale.setScalar(0.78); this.vmLeft.add(s); }
    }
    this.vmEquip = Math.min(1, (this.vmEquip ?? 1) + dt * 5);
    const w = me.walk * 0.95, b = this.bobAmt || 0, R = this.vmRight, L = this.vmLeft;
    const asp = Math.min(1, this.cam.aspect / 1.5);
    R.scale.setScalar(0.8); L.scale.setScalar(0.85);
    R.position.set(0.5 * asp + Math.sin(w) * 0.02 * b, -0.36 + Math.abs(Math.cos(w)) * 0.022 * b - (1 - this.vmEquip) * 0.35 - clamp(-me.vel.y, -0.3, 0.3) * 0.05, -0.86);
    R.rotation.set(0.05, 0.18, 0);
    const st = me.swingT + a;
    if (st < 7) {
      const k = st / 7, s = Math.sin(Math.sqrt(k) * Math.PI), e = Math.sin(k * Math.PI);
      R.position.x -= s * 0.36; R.position.y += e * 0.16; R.position.z -= e * 0.24;
      R.rotation.x -= e * 1.0; R.rotation.y += s * 0.5; R.rotation.z += s * 0.55;
    }
    if (me.useKind === 'food') { const u = Math.min(1, me.useT / 5); R.position.x -= 0.36 * u; R.position.y += (0.06 + Math.sin(this.time * 26) * 0.03) * u; R.position.z += 0.16 * u; R.rotation.x += 0.4 * u; }
    if (me.useKind === 'bow') {
      const u = Math.min(1, (me.useT + a) / 5), dr = Math.min(1, (me.useT + a) / 20);
      R.position.x -= 0.2 * u; R.position.y += 0.06 * u; R.position.z += 0.02;
      R.rotation.z -= 0.12 * u;
      if (dr >= 1) { R.position.x += (Math.random() - 0.5) * 0.004; R.position.y += (Math.random() - 0.5) * 0.004; }
    }
    if (this.vmItem && this.vmItem.userData.arrow) {
      const ar = this.vmItem.userData.arrow, dr = me.useKind === 'bow' ? Math.min(1, (me.useT + a) / 20) : 0;
      ar.visible = me.useKind === 'bow'; ar.position.x = 0.02 + dr * 0.22;
      this.vmItem.userData.string.position.x = 0.2 + dr * 0.1;
    }
    // recharge dip
    const c = me.charge(); if (c < 1 && st >= 7) R.position.y -= (1 - c) * 0.09;
    L.visible = !!me.offhand;
    if (me.offhand) {
      const up = me.useKind === 'shield' ? 1 : 0; this.vmShield = lerp(this.vmShield || 0, up, Math.min(1, dt * 14));
      const k = this.vmShield, dis = me.shieldCd > 0 ? 0.25 : 0;
      L.position.set(lerp(-0.66 * asp, -0.16, k) + Math.sin(w) * 0.018 * b, lerp(-0.5, -0.22, k) + Math.abs(Math.cos(w)) * 0.02 * b - dis, lerp(-0.86, -0.72, k));
      L.rotation.set(0, lerp(0.5, 0.05, k), lerp(0.25, 0.06, k));
    }
  }

  // ---------------------------------------------------------------- reacting to match events
  event(e) {
    const m = this.match;
    switch (e.t) {
      case 'hit': {
        const p = e.target.pos, y = p.y + 1.1;
        const col = e.kind === 'venom' ? '#9be03a' : e.crit ? ['#ffe45c', '#ffffff'] : ['#ffffff', e.target.accent, e.target.color];
        this.burst(p.x, y, p.z, e.crit ? 16 : 8, col, { speed: e.crit ? 4 : 3, size: e.crit ? 0.12 : 0.09, spread: 0.5 });
        if (e.target === m.me) { this.hurtTilt = 1; this.tiltDir = Math.random() < 0.5 ? 1 : -1; this.shake = Math.max(this.shake, 0.5); }
        break;
      }
      case 'blocked': case 'shieldBreak': { const p = e.f.pos; this.burst(p.x - Math.sin(e.f.yaw) * 0.5, p.y + 1, p.z - Math.cos(e.f.yaw) * 0.5, 10, ['#ffe9a8', '#f2bd2e'], { speed: 3.5, size: 0.08 }); break; }
      case 'death': { const p = e.f.pos; if (e.cause !== 'void') { this.burst(p.x, p.y + 1, p.z, 34, [e.f.color, e.f.accent, '#ffffff'], { speed: 5, size: 0.17, life: 0.9, spread: 0.6 }); this.ring(p.x, p.y + 0.1, p.z, e.f.accent, 2.4, 0.5); } break; }
      case 'respawn': { const p = e.f.pos; this.ring(p.x, p.y + 0.08, p.z, e.f.accent, 1.8, 0.5); this.burst(p.x, p.y + 0.6, p.z, 10, e.f.accent, { speed: 1, up: 2, g: 0, size: 0.08 }); break; }
      case 'waveStart': { const p = e.f.pos; this.ring(p.x, p.y + 0.08, p.z, '#ffd86b', 2.6, 0.7); break; }
      case 'explode': { const p = e.pos; this.ring(p.x, p.y, p.z, '#ffd27a', 2.6, 0.3, false); this.ring(p.x, p.y + 0.06, p.z, '#fff3c4', 4, 0.4); this.burst(p.x, p.y, p.z, 40, ['#ffdf7a', '#ff8f3f', '#ff5436', '#5b4a5f'], { speed: 8, size: 0.24, life: 0.7, up: 3 }); if (m.me) this.shake = Math.max(this.shake, clamp(1.5 - Math.hypot(p.x - m.me.pos.x, p.z - m.me.pos.z) / 8, 0, 1.3)); break; }
      case 'gust': { const p = e.pos; this.ring(p.x, p.y, p.z, '#dff8ff', 2.4, 0.35, false); this.ring(p.x, p.y + 0.06, p.z, '#ffffff', 3.4, 0.4); this.burst(p.x, p.y, p.z, 20, ['#ffffff', '#bdefff'], { speed: 6, size: 0.1, g: 1, life: 0.4 }); break; }
      case 'splash': { const c = { healflask: '#ff7aa5', swiftflask: '#6fd6ff', venomflask: '#a6e84a' }[e.kind], p = e.pos; this.burst(p.x, p.y + 0.2, p.z, 30, [c, c, '#ffffff'], { speed: 4, size: 0.12, up: 2 }); this.ring(p.x, p.y + 0.08, p.z, c, 3, 0.45); break; }
      case 'healed': { const p = e.f.pos; this.burst(p.x, p.y + 1, p.z, 8, '#ff9dbd', { speed: 1, up: 1.5, g: -1, size: 0.09, spread: 0.7, life: 0.7 }); break; }
      case 'ate': { const p = e.f.pos; this.burst(p.x, p.y + 1.2, p.z, 14, ['#ffd86b', '#ffb52e'], { speed: 2, up: 1, g: 0, size: 0.08, spread: 0.5 }); break; }
      case 'land': { if (e.h > 1.6) { const p = e.f.pos; this.burst(p.x, p.y + 0.1, p.z, 7, '#fff6df', { speed: 1.4, up: 0.7, size: 0.08, spread: 0.5, life: 0.35 }); } break; }
      case 'step': { if (e.f.sprinting && e.f !== m.me) { const p = e.f.pos; this.burst(p.x, p.y + 0.08, p.z, 2, '#fff6df', { speed: 0.5, up: 0.7, size: 0.07, life: 0.3 }); } break; }
      case 'place': break;
      case 'dig': this.burst(e.pos.x + 0.5, e.pos.y + 0.5, e.pos.z + 0.5, 3, '#ffffff', { speed: 1.5, size: 0.08, spread: 0.9 }); break;
      case 'break': this.burst(e.x + 0.5, e.y + 0.5, e.z + 0.5, 14, e.id === B.TEAM_A ? ['#ff7a45', '#ffb08a'] : ['#3f8cff', '#9cc2ff'], { speed: 2.5, size: 0.15, spread: 0.8 }); break;
      case 'crumble': this.burst(e.x + 0.5, e.y + 0.4, e.z + 0.5, 6, ['#ff6a3d', '#7fd0e8'], { speed: 1, up: -1, size: 0.18, spread: 0.8, life: 0.7 }); break;
      case 'goal': { const d = e.f === m.me ? lookDir(e.f.yaw, 0) : { x: 0, z: 0 }, p = { x: e.f.pos.x + d.x * 7, y: e.f.pos.y, z: e.f.pos.z + d.z * 7 }; this.burst(p.x, p.y + 2, p.z, 70, ['#ffd86b', '#ff5a5f', '#63d471', '#5aa4f5', '#fff'], { speed: 7, up: 5, size: 0.16, life: 1.4 }); break; }
      case 'thunk': this.burst(e.pos.x, e.pos.y, e.pos.z, 4, '#fff1d6', { speed: 1.2, size: 0.06, life: 0.3 }); break;
      case 'puff': this.burst(e.pos.x, e.pos.y, e.pos.z, 5, e.color, { speed: 1.4, size: 0.07, life: 0.3 }); break;
    }
  }
}
