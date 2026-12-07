// Starts the game: renderer, camera, walking, and moving between places.
import T from './three.js';
import { app } from './app.js';
import { S, pet, petDesc, tickNeeds, checkGoals, save, scentOn, scentColor } from './state.js';
import { PLACES, NEEDS, LEVELS, BUILDS, EGGS, HOMES, FOLK } from './data.js';
import { Pet, cleanPet, folkLook } from './pet.js';
import { Fx } from './fx.js';
import { makeTown } from './town.js';
import { makeHome, makeChooser } from './rooms.js';
import { clamp, damp, dispose } from './build.js';
import { ui, ICON, hud, frame as uiFrame, openTab, closePanel, insets, say, results, actBar, gameHud, choose, drawChoose, walkerMenu, render, bootHelp } from './ui.js';
import { sync, person } from './net.js';
import { sfx, startMusic } from './audio.js';
import { startJob } from './jobs.js';
import { playClass } from './play.js';
import { U, Sky, Post, roomEnv, phone, skyAt } from './gfx.js';
import { weatherNow } from './winter.js';
import { more, weatherText, tooHot } from './gear.js';
import { ready } from './advent.js';
import { makeSchool } from './school.js';
import { makeCafe } from './cafe.js';
import { makeStore } from './store.js';
import { makeMarket } from './market.js';
import { makePizzeria } from './pizzeria.js';
import { makeArmory } from './armory.js';
import { makeArena } from './arena.js';
import { makeBoutique } from './boutique.js';
import { makeSpa } from './spa.js';
import { updateOthers, otherHit, yardRoots, others, whereIs } from './others.js';
import { heightAt, keepOnLand } from './land.js';
import { startUpdates } from './updates.js';
import { updateTeam, teamHit } from './team.js';
import { syncTrades } from './trade.js';
import { breedName } from './breeds.js';
import { skinName } from './skins.js';
import { boot as bootAccount } from './account.js';
import { makeIsle } from './vip.js';
import { pw, usePower, powerTeam, updatePowers } from './powers.js';
import { esc } from './thumbs.js';
import './evo.js';

const $ = s => document.querySelector(s), body = document.body, canvas = $('#c');
try { await Promise.race([Promise.all([document.fonts.load('400 40px Marcellus'), document.fonts.load('600 16px Figtree')]), new Promise(r => setTimeout(r, 2500))]); } catch { /* system fonts will do */ }

const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
const post = new Post(renderer);
const camera = new T.PerspectiveCamera(40, 1, 0.08, 600);
const goalPos = new T.Vector3(0, 8, 12), goalLook = new T.Vector3(), curLook = new T.Vector3(); let snap = true;
let ratio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
function size() { const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); post.size(Math.floor(w * ratio), Math.floor(h * ratio)); camera.aspect = w / h; camera.updateProjectionMatrix(); U.px.value = h * ratio / (2 * Math.tan(20 * Math.PI / 180)); }
addEventListener('resize', size); size();

Object.assign(app, { renderer, sky: new Sky(renderer), roomEnv: roomEnv(renderer), post, camera, raycaster: new T.Raycaster(), fx: new Fx(), keys: {}, target: null, frozen: false, act: null, say, results, gameHud });
const ndc = new T.Vector2();
app.ray = e => { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); app.raycaster.setFromCamera(ndc, camera); };
const P3 = new T.Vector3();
app.toScreen = v => { P3.copy(v).project(camera); return { x: (P3.x + 1) / 2 * innerWidth, y: (1 - P3.y) / 2 * innerHeight, z: P3.z }; };
app.V3 = T.Vector3;
app.wait = s => new Promise(r => setTimeout(r, s * 1000));
app.later = (s, f) => { const a = app.act; setTimeout(() => { if (app.act === a) f(); }, s * 1000); };
app.flashWhite = () => { $('#white').classList.add('on'); setTimeout(() => $('#white').classList.remove('on'), 60); };
app.refreshPet = () => { app.pet.set(cleanPet(petDesc())); };
// big pets shrink a little indoors so they fit through the furniture
app.fitPet = now => { const p = app.pet; if (!p) return; const k = app.place.key, max = k === 'town' ? 9 : k === 'game' ? 1.3 : k === 'home' || k === 'visit' ? 1.5 : app.place.building ? 1.75 : 1.2; p.fitTo = Math.min(1, max / (p.size / p.fit)); if (now) p.fit = p.fitTo; };
app.bigTitle = (small, big, line, color, cls = 'on') => { const el = $('#evotitle'); el.innerHTML = `<small>${small}</small><b>${big}</b><i>${line}</i>`; el.style.setProperty('--pc', color); el.className = cls; };
app.evoTitle = (st, sp, pt) => { const el = $('#evotitle'); if (st == null) { el.className = ''; return; } el.innerHTML = `<small>${esc(pt.name)} evolved</small><b>${st >= 7 ? `Evo ${breedName(pt.species, pt.breed)}` : sp.names[st - 1]}</b><i>${st >= 7 ? `${pt.fresh ? 'New breed! ' : ''}${pt.skin && pt.skin !== 'classic' ? `Color: ${esc(skinName(pt.species, pt.breed, pt.skin))}` : 'A mystery revealed'}` : `Level ${st}: ${LEVELS[st - 1]}`}</i>`; el.style.setProperty('--pc', app.pet.evo.aura); el.className = st >= 7 ? 'on evo' : 'on'; };

// ---- places ---------------------------------------------------------------------
const shops = {}, WALKIN = { school: makeSchool, cafe: makeCafe, furn: makeStore, acc: makeBoutique, salon: makeSpa, market: makeMarket, pizza: makePizzeria, weapon: makeArmory, arena: makeArena, isle: makeIsle }; let homePlace = null, guestPlace = null;
function setPlace(pl) {
  app.place = pl; if (pl.scene !== app.sky.mesh.parent && ['town', 'game', 'choose', 'isle'].includes(pl.key)) pl.scene.add(app.sky.mesh); if (app.pet && pl.key !== 'choose') pl.scene.add(app.pet.root); app.fx.clear(); app.fx.moveTo(pl.scene); app.target = null; app.path = null; app.autoEnter = null; app.autoPoint = null; snap = true; pw.y = 0; app.fitPet(true); if (pl.key !== 'game') resetView(true);
}
// someone else's house: a townsperson's or another player's
app.visit = id => { const f = FOLK.find(x => x.id === id), p = f ? null : person(id); if (!f && !p) return Promise.resolve(); const live = others.get(id), own = f ? { id, name: f.name, folk: f, home: f.home, deco: { paint: '', paper: '', floor: '', trim: '', out: f.out, ...f.deco }, placed: { ...f.placed }, look: folkLook(f) } : { id, name: p.name, home: 0, deco: { paint: '', paper: '', floor: '', trim: '', out: '' }, placed: { bed: 'mat', tub: 'bucket' }, ...(p.house || {}), look: (live && live.look) || p.look }; return app.goTo('visit', own); };
const freshGuest = own => { if (guestPlace) { guestPlace.scene.traverse(o => o.isLight && o.dispose && o.dispose()); dispose(guestPlace.scene); } return (guestPlace = makeHome(own)); };
const freshHome = () => { if (!homePlace || homePlace.level !== S.home) { if (homePlace) { homePlace.scene.traverse(o => o.isLight && o.dispose && o.dispose()); dispose(homePlace.scene); } homePlace = makeHome(); } homePlace.refit(); return homePlace; };
let moving = null;
app.goTo = (id, room) => {
  if (id === 'hatchery') { id = 'school'; room = 'hatchery'; }
  if (id === 'isle' && !app.vipPass && app.place.key !== 'isle') { app.vipGate(); return Promise.resolve(); }
  const stall = id === 'trade' || id === 'advent' || id === 'vip' ? id : ''; if (stall) id = 'town'; if (stall && !app.town.spots[stall]) return Promise.resolve(); // these stand outside
  if (app.place.key === id && app.place.building) { if (room && app.place.room !== room) { app.pet.root.position.copy(app.place.at(room)); snap = true; app.target = null; app.path = null; resetView(true); } return Promise.resolve(); }
  if (app.place.key === id && id === 'visit' && app.place.own.id !== room.id) { /* on to another house */ } else if (app.place.key === id && (id !== 'town' || stall)) { if (stall) { const d = app.town.spots[stall]; app.pet.root.position.copy(d.door); app.pet.face(d.yaw + Math.PI); snap = true; app.target = null; } return Promise.resolve(); }
  if (moving) return moving;
  moving = (async () => {
    const from = app.place.key, fromLot = from === 'visit' ? app.place.own.id : null; app.frozen = true; $('#fade').classList.add('on'); await app.wait(0.26);
    const p = app.pet; p.pose = 'stand'; p.speed = 0;
    if (id === 'town') {
      setPlace(app.town); const d = stall ? app.town.spots[stall] : fromLot ? Object.values(app.town.spots).find(s => s.owner && s.owner.id === fromLot) : PLACES[from] && app.town.spots[PLACES[from].inside || from];
      if (d) { p.root.position.set(d.door.x + Math.sin(d.yaw) * 1.4, 0, d.door.z + Math.cos(d.yaw) * 1.4); p.face(d.yaw); if (d.owner) view.yaw = view.cy = d.yaw; } else { p.root.position.copy(app.town.spawn); p.face(0); }
    } else {
      const pl = id === 'home' ? freshHome() : id === 'visit' ? freshGuest(room) : (shops[id] = shops[id] || WALKIN[id]()); if (pl.setEgg) pl.setEgg(); setPlace(pl);
      p.root.position.copy(room && pl.at && typeof room === 'string' ? pl.at(room) : pl.stand); p.face(pl.building ? Math.PI : 0); app.target = null; app.path = null; app.pet.root.position.y = 0; if (pl.keeper) pl.keeper.joy = 1.6; sfx('door');
    }
    app.place.update(0.016); updateTeam(0.016); hud(); $('#fade').classList.remove('on'); app.frozen = false; moving = null;
  })();
  return moving;
};
app.moveHome = () => { app.goTo('town').then(() => app.goTo('home')); };
// a game brings its own scene; calling the returned function puts everything back
app.enterScene = (pl, setup) => {
  const prev = app.place, pos = app.pet.root.position.clone(), yaw = app.pet.root.rotation.y; setPlace(pl); setup();
  return () => { setPlace(prev); app.pet.root.position.copy(pos); app.pet.face(yaw); app.pet.speed = 0; app.pet.pose = 'stand'; pl.scene.traverse(o => o.isLight && o.dispose && o.dispose()); dispose(pl.scene); };
};
app.setAct = a => { if (app.act) app.endAct(); closePanel(true); app.act = a; app.busy = a.key; app.target = null; app.padKey = null; body.classList.add('acting'); document.activeElement?.blur?.(); insets(); actBar(a); a.start && a.start(); };
app.endAct = natural => { const a = app.act; if (!a) return; app.act = null; app.busy = null; app.padKey = null; body.classList.remove('acting'); actBar(null); a.end(natural); insets(); hud(); };
app.startTown = () => { app.pet = new Pet(cleanPet(petDesc()), 0, { light: true }); setPlace(app.town); app.pet.root.position.copy(app.town.spawn); app.pet.face(0); checkGoals(); hud(); };

// ---- pointer and keys --------------------------------------------------------------
const ground = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3(); let hold = null;
const groundAt = e => { app.ray(e); return app.raycaster.ray.intersectPlane(ground, hitP) ? hitP : null; };
canvas.addEventListener('pointerdown', e => {
  startMusic(); canvas.focus?.(); try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ }
  if (app.act) { app.act.down && app.act.down(e); return; }
  if (app.place.key === 'choose') { app.ray(e); const h = app.raycaster.intersectObjects(app.place.pets.map(p => p.root), true)[0]; if (h) { let o = h.object; while (o && !o.userData.species) o = o.parent; if (o) { ui.pick = o.userData.species; sfx('tap'); drawChoose(); } } return; }
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (app.frozen) return;
  if (fingers.size === 2) { hold = null; pinch = null; return; }
  hold = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), far: 0, look: e.button === 2 };
});
canvas.addEventListener('pointermove', e => {
  if (app.act) { app.act.move && app.act.move(e); return; }
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (pinch) { turn(mx - pinch.mx, my - pinch.my); zoomBy(pinch.d / Math.max(20, d)); } pinch = { d, mx, my }; return; }
  if (!hold || hold.id !== e.pointerId) return; hold.far = Math.max(hold.far, Math.hypot(e.clientX - hold.x, e.clientY - hold.y));
  if (!hold.look && hold.far > (e.pointerType === 'touch' ? 12 : 7)) { hold.look = true; hold.lx = e.clientX; hold.ly = e.clientY; canvas.classList.add('looking'); }
  if (hold.look) { turn(e.clientX - hold.lx, e.clientY - hold.ly); hold.lx = e.clientX; hold.ly = e.clientY; }
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
// a trackpad swipe sideways turns the view; a wheel or a swipe up and down zooms
canvas.addEventListener('wheel', e => { e.preventDefault(); if (app.act || app.place.key === 'choose') return; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) turn(-e.deltaX * 0.7, 0); else zoomBy(Math.exp(clamp(e.deltaY, -60, 60) * 0.0035)); }, { passive: false });

// ---- looking around ------------------------------------------------------------------
const fingers = new Map(); let pinch = null;
const view = app.view = { yaw: 0, pitch: 0, zoom: 1, cy: 0, cp: 0, cz: 1 };
function resetView(now) { view.yaw = view.pitch = 0; view.zoom = 1; view.cy = Math.atan2(Math.sin(view.cy), Math.cos(view.cy)); if (now) { view.cy = view.cp = 0; view.cz = 1; } }
app.resetView = resetView; app.snapView = () => { snap = true; };
const viewLimit = () => (app.place.key === 'home' || app.place.key === 'visit' ? 1.2 : app.place.walk ? 0 : 0.75);
function turn(dx, dy) { const k = 5.4 / Math.max(700, innerWidth); view.yaw -= dx * Math.max(0.0042, k); view.pitch = clamp(view.pitch + dy * 0.0036, -0.5, 0.85); const l = viewLimit(); if (l) view.yaw = clamp(view.yaw, -l, l); if (!S.tips.look) { S.tips.look = 1; $('#looktip').hidden = true; save(); } }
function zoomBy(k) { view.zoom = clamp(view.zoom * k, 0.5, app.place === app.town ? 2 : 1.45); }
const O3 = new T.Vector3(), L3 = new T.Vector3();
// turns the usual camera spot around the pet (or around the middle of a small room)
function orbit(dt) {
  view.cy = damp(view.cy, view.yaw, 14, dt); view.cp = damp(view.cp, view.pitch, 14, dt); view.cz = damp(view.cz, view.zoom, 10, dt);
  if (Math.abs(view.cy) < 1e-4 && Math.abs(view.cp) < 1e-4 && Math.abs(view.cz - 1) < 1e-3) return; const c = Math.cos(view.cy), s = Math.sin(view.cy), q = app.place.walk && app.pet ? P3.copy(app.pet.root.position) : P3.copy(goalLook); if (app.place.key === 'home' || app.place.key === 'visit') q.set(goalLook.x, 0, 0.6); if (!app.place.walk) q.y = 0;
  O3.copy(goalPos).sub(q); L3.copy(goalLook).sub(q); const rx = O3.x * c + O3.z * s, rz = -O3.x * s + O3.z * c, lx = L3.x * c + L3.z * s, lz = -L3.x * s + L3.z * c; L3.set(lx, L3.y, lz);
  // keep the look point near the pet when looking from above or close up
  const hy = Math.hypot(rx, rz), r = Math.hypot(hy, O3.y) * view.cz, el = clamp(Math.atan2(O3.y, hy) + view.cp, 0.07, 1.32), h2 = Math.cos(el) * r / hy, near = clamp(1.15 - Math.max(0, view.cp) * 0.9 - Math.max(0, 1 - view.cz) * 0.9, 0.15, 1); L3.x *= near; L3.z *= near; L3.y *= clamp(0.4 + 0.6 * view.cz, 0.55, 1);
  goalPos.set(q.x + rx * h2, q.y + Math.sin(el) * r, q.z + rz * h2); goalLook.set(q.x + L3.x, q.y + L3.y + Math.max(0, -view.cp) * 1.2, q.z + L3.z);
  if (app.place === app.town) { const t = app.town.sight(q, goalPos); if (t < 1) { goalPos.sub(q).multiplyScalar(t).add(q); goalPos.y = Math.max(goalPos.y, 1.2); } }
}
// walk to a spot; indoors the way there goes through the doors
app.walkTo = v => { app.autoPoint = null; aim(v); };
app.usePoint = id => { const pt = app.place.points && app.place.points.find(p => p.id === id); if (!pt) return; closePanel(true); app.autoPoint = pt; aim(new T.Vector3(pt.x, 0, pt.z)); };
function aim(v) { app.retry = 0; if (app.place.route) { app.path = app.place.route(app.pet.root.position, v); app.target = app.path.shift(); } else app.target = v.clone(); }
const release = e => {
  fingers.delete(e.pointerId); pinch = null; canvas.classList.remove('looking');
  if (app.act) { app.act.up && app.act.up(e); hold = null; return; }
  const h = hold; hold = null; if (!h || app.frozen) return;
  if (h.look) return; app.autoEnter = null; app.autoPoint = null;
  if (app.place.walk) { const g = groundAt(e); if (g) aim(g); }
  tap(e);
};
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', e => { hold = null; fingers.delete(e.pointerId); pinch = null; canvas.classList.remove('looking'); if (app.act) app.act.up && app.act.up(); });
function tap(e) {
  app.ray(e);
  if (app.pet && app.raycaster.intersectObject(app.pet.root, true).length) { app.target = null; app.pet.joy = 1.6; sfx('heart'); app.fx.burst('heart', app.pet.headPos(), 3, { vy: 0.5 }); return; }
  if (app.act) return; const oh = otherHit(); if (oh) { app.target = null; app.path = null; walkerMenu({ p: oh.p, info: { ...(person(oh.id) || {}), id: oh.id, name: oh.name, look: oh.look, live: oh } }); return; } const tm = teamHit(); if (tm) { app.target = null; tm.p.joy = 1.6; sfx('heart'); app.fx.burst('heart', tm.p.headPos(), 3, { vy: 0.5 }); return; }
  if (app.place.tapPoint) { const pt = app.place.tapPoint(); if (pt) { app.autoPoint = pt.door ? null : pt; aim(new T.Vector3(pt.x, 0, pt.z)); } return; }
  if (app.place.doors) { const d = app.raycaster.intersectObjects(app.place.doors, true)[0]; if (d) { let o = d.object; while (o && !o.userData.goto) o = o.parent; if (o) { enter(o.userData.goto); return; } } }
  if (app.place === app.town) {
    const w = app.raycaster.intersectObjects([...app.town.walkers.filter(x => x.p.root.visible).map(x => x.p.root), ...yardRoots()], true)[0];
    if (w) { let o = w.object; while (o && !o.userData.walker) o = o.parent; if (o) { app.target = null; walkerMenu(o.userData.walker); return; } }
    const b = app.raycaster.intersectObjects(app.town.hit, true)[0];
    if (b) { let o = b.object; while (o && !o.userData.place) o = o.parent; if (o && app.town.spots[o.userData.place]) { aim(app.town.spots[o.userData.place].door); app.autoEnter = o.userData.place; } }
  }
}
const TURN = { KeyZ: 'tl', KeyC: 'tr' };
const KEY = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => {
  app.keys.run = e.shiftKey; if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (KEY[e.code]) { app.keys[KEY[e.code]] = true; if (!$('#panel').contains(e.target)) e.preventDefault(); if (app.act && app.act.dir) { if (!e.repeat) app.act.dir(KEY[e.code]); } else if (app.act && app.act.key_ && KEY[e.code] === 'up') app.act.key_(); }
  if (e.code === 'KeyQ' && !app.act) { usePower(); hud(); return; } if (!app.act && /^Digit[1-5]$/.test(e.code)) { const q = powerTeam()[+e.code.slice(5) - 1]; if (q) { usePower(q.id); hud(); } return; }
  if (!app.act && TURN[e.code]) app.keys[TURN[e.code]] = true; if (!app.act && e.code === 'KeyR') resetView();
  if (app.act) { if (app.padKey && /^Digit[1-6]$/.test(e.code)) app.padKey(+e.code.slice(5) - 1); if ((e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); app.act.key_ && app.act.key_(); } return; }
  if ((e.code === 'KeyE' || ((e.code === 'Enter' || e.code === 'Space') && e.target.tagName !== 'BUTTON')) && !$('#prompt').hidden && !app.frozen) { e.preventDefault(); $('#prompt').click(); }
});
addEventListener('keyup', e => { app.keys.run = e.shiftKey; if (TURN[e.code]) app.keys[TURN[e.code]] = false; if (KEY[e.code]) app.keys[KEY[e.code]] = false; });
addEventListener('blur', () => { app.keys = {}; });

// ---- walking -----------------------------------------------------------------------
const before = new T.Vector3(); let stuck = 0, held = 0, pace = 0;
function walk(dt) {
  const p = app.pet, pos = p.root.position, k = app.keys; let dx = 0, dz = 0; const isle = app.place.key === 'isle'; let sp = (app.place.key === 'home' || app.place.key === 'visit' ? 2.6 : app.place.building ? 5.8 : 7.2) * (app.place === app.town ? pw.speed : 1) * more(pet(), 'run');
  if (pw.on && (pw.on.kind === 'leap' || pw.on.kind === 'blink')) return;
  if (app.frozen || app.act) { if (!app.act || !app.act.game) p.speed = damp(p.speed, 0, 10, dt); return; }
  const keyed = k.up || k.down || k.left || k.right, run = keyed && k.run; p.stroll = keyed && !run && !(pw.speed > 1);
  if (keyed) { app.path = null; app.autoPoint = null; dx = (k.right ? 1 : 0) - (k.left ? 1 : 0); dz = (k.down ? 1 : 0) - (k.up ? 1 : 0); { const c = Math.cos(view.cy), n = Math.sin(view.cy), x0 = dx; dx = x0 * c + dz * n; dz = -x0 * n + dz * c; } app.target = null; app.autoEnter = null; }
  else if (app.target) { dx = app.target.x - pos.x; dz = app.target.z - pos.z; const d = Math.hypot(dx, dz); const via = app.path && app.path.length; if (d < (via ? (app.place === app.town ? 1.0 : 0.4) : 0.18)) { app.target = via ? app.path.shift() : null; dx = dz = 0; } else if (!via || app.place !== app.town) sp = Math.min(sp, Math.max(1.5, d * 4)); }
  const l = Math.hypot(dx, dz);
  if (l > 0.01) {
    if (p.hold > 0) { p.hold = 0; p.pose = 'stand'; }
    held += dt; if (keyed) { sp = run ? sp * 1.15 : sp * (app.place === app.town ? 0.36 : isle ? 0.6 : app.place.building ? 0.42 : 0.62); sp = pace = damp(Math.max(pace, 1), sp, run ? 5 : 8, dt); } // keys: a walk, or a run while Shift is down
    else { pace = sp = Math.min(isle ? sp * 0.6 : sp, 1.9 + held * held * 5 + held * 2.5); } // tapped the ground: set off at a walk, then trot and run
    before.copy(pos); pos.x += dx / l * sp * dt; pos.z += dz / l * sp * dt; if (pw.fly && app.place === app.town) keepOnLand(pos, 6); else { app.place.assist && app.place.assist(pos, dx / l, dz / l, dt); app.place.collide(pos); }
    const went = before.distanceTo(pos); if (app.target && went < sp * dt * 0.3) { stuck += dt; if (stuck > 0.6) { const end = app.path && app.path.length ? app.path[app.path.length - 1] : app.target; stuck = 0; if (app.place.route && !app.retry) { aim(end); app.retry = 1; } else { app.target = null; app.path = null; } } } else stuck = 0;
    let dy = Math.atan2(dx, dz) - p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.root.rotation.y += dy * Math.min(1, dt * 7);
    p.speed = damp(p.speed, sp, 6, dt);
  } else { p.speed = damp(p.speed, 0, 7, dt); held = 0; pace = 0; }
}
function prompts() {
  const el = $('#prompt'); let text = '', fn = null;
  if (!app.act && !app.frozen && app.pet) {
    if (app.place === app.town) {
      const q = app.pet.root.position; let best = null, bd = 3.0;
      for (const [id, s] of Object.entries(app.town.spots)) { const d = s.door.distanceTo(q); if (d < bd) { bd = d; best = id; } }
      if (best && pw.y < 1) { if (app.autoEnter === best && bd < 1.0) { app.autoEnter = null; enter(best); return; } text = best === 'home' ? 'Go home' : best === 'trade' ? 'Trade at the Trading Post' : best === 'suggest' ? 'Open the suggestion box' : best === 'vip' ? 'VIP ticket booth' : best === 'vipboat' ? 'Sail to VIP Island' : best === 'advent' ? (ready() ? `Open door ${ready()} of the advent calendar` : 'Look at the advent calendar') : best.startsWith('lot:') ? `Visit ${app.town.spots[best].owner.name}` : `Go into the ${PLACES[best].name}`; fn = () => enter(best); }
    } else if (app.place.points) { const pt = app.place.nearPoint(app.pet.root.position), ap = app.autoPoint; if (ap && !app.target) { app.autoPoint = null; if (Math.hypot(ap.x - app.pet.root.position.x, ap.z - app.pet.root.position.z) < ap.r + 1.0) { ap.go(); return; } } if (pt) { text = typeof pt.label === 'function' ? pt.label() : pt.label || (pt.id.startsWith('egg:') ? `Look at the ${EGGS[pt.id.slice(4)].name}` : ''); fn = () => pt.go(); } }
    else if (app.place.key !== 'choose' && app.place.key !== 'game') { text = app.place.key === 'visit' ? `Leave ${app.place.own.name}’s house` : app.place.key === 'home' ? 'Go outside' : 'Back to town'; fn = () => { closePanel(true); app.goTo('town'); }; }
  }
  if (el.textContent !== text) el.textContent = text; el.hidden = !fn; el.onclick = fn;
}
function enter(id) { closePanel(true); if (id.startsWith('lot:')) { app.target = null; app.visit(app.town.spots[id].owner.id); return; } if (id === 'vip' || id === 'vipboat') { app.vipGate(); return; } if (id === 'trade' || id === 'suggest' || id === 'advent') { app.target = null; app.path = null; openTab(id === 'suggest' ? 'help' : id); return; } app.goTo(id).then(() => { if (id !== 'home' && !app.place.building) openTab('shop'); }); }
// the walk-in buildings call these when you use something in a room
app.openShop = (sub, id) => { app.target = null; app.path = null; if (sub != null) ui.at = [sub, id]; openTab('shop'); render(true); };
app.openTab = t => openTab(t);
app.pickEgg = id => { ui.egg = id; app.place.select(id); sfx('tap'); openTab('shop', true); render(true); };
app.startJob = id => startJob(id); app.startClass = k => { closePanel(true); playClass(k); };
app.roomChanged = k => { if (ui.tab === 'shop') closePanel(true); hud(); const R = BUILDS[app.place.key]; if (!app.act && R && R[k] && k !== 'hall') say(R[k].name); };

function thought() {
  const el = $('#thought'); if (app.act && app.pet) app.pet.sad = damp(app.pet.sad, 0, 3, 0.05); if (app.act || app.frozen || !app.pet || !app.place || app.place.key === 'game') { el.hidden = true; return; }
  const n = pet().needs; let k = null, v = 36; for (const x in NEEDS) if (n[x] < v) { v = n[x]; k = x; }
  app.pet.sad = damp(app.pet.sad, k && v < 22 ? 1 : 0, 2, 0.05);
  if (!k) { el.hidden = true; return; }
  if (el.dataset.k !== k) { el.dataset.k = k; el.innerHTML = ICON[k]; el.style.setProperty('--nc', `var(--${k})`); el.setAttribute('aria-label', `${pet().name} ${NEEDS[k].low}`); el.title = `${pet().name} ${NEEDS[k].low}`; el.dataset.do = k === 'love' ? 'cuddle' : `thought:${k}`; }
  const s = app.toScreen(app.pet.headPos().add(new T.Vector3(0.22, 0.42 * app.pet.size, 0))); el.hidden = s.z > 1; el.style.transform = `translate(${Math.round(clamp(s.x - 10, 4, innerWidth - 62))}px, ${Math.round(Math.max(86, s.y - 40))}px)`;
}
$('#thought').addEventListener('click', e => { const k = e.currentTarget.dataset.k; if (k === 'love') return; openTab('needs'); if (k === 'food' || k === 'bath') { ui.sub = k; openTab('needs', true); } });

// a perfume leaves a little trail of color
let scT = 0; function scentTrail(dt) { scT -= dt; if (scT > 0) return; scT = 0.28; const puff = (p, c) => { const q = p.root.position, r = 0.3 + p.size * 0.25, a = Math.random() * 6.28; app.fx.add('glow', new T.Vector3(q.x + Math.cos(a) * r, q.y + 0.2 + Math.random() * p.size * 0.9, q.z + Math.sin(a) * r), { vy: 0.22, size: 0.26, life: 1.7, color: c, sway: 0.25 }); }; const sc = scentOn(pet()); if (sc && !app.act) puff(app.pet, scentColor(sc.n)); for (const o of others.list) if (o.p && o.p.root.visible && o.look && o.look.sc) puff(o.p, o.look.sc); }

// ---- weather -----------------------------------------------------------------------
let rainTo = 0, weather = 70, nightK = 0;
// snow days come from the calendar (winter.js). frost is how much snow lies on the ground: it builds up in a shower and melts slowly
const rest = k => (k === 'snow' ? 0.72 : k === 'hail' ? 0.4 : 0); let wx = weatherNow(), wxT = 0; app.fall = wx.fall ? 1 : 0; app.hail = wx.kind === 'hail'; app.frost = wx.fall && !app.hail ? 1 : rest(wx.kind);
function winter(dt, sk) {
  wxT -= dt; if (wxT < 0) { wxT = 2; wx = weatherNow(); }
  const on = wx.fall && sk !== 'rain' && sk !== 'aurora'; app.fall = damp(app.fall, on ? 1 : 0, on ? 0.35 : 0.5, dt); if (app.fall < 0.01 || on) app.hail = wx.kind === 'hail';
  const to = Math.max(rest(wx.kind), on ? (app.hail ? 0.7 : 1) : 0); app.frost = to > app.frost ? Math.min(to, app.frost + dt * 0.02) : Math.max(to, app.frost - dt * 0.004);
}
// the weather as a pet feels it: only outdoors, and clothes make a difference
let feelT = 5, sunny = false, felt = ''; app.wx = '';
function feel(dt) {
  app.wx = app.place !== app.town ? '' : app.rain > 0.4 ? 'rain' : app.fall > 0.4 ? (app.hail ? 'hail' : 'snow') : app.frost > 0.35 ? 'cold' : sunny ? 'sun' : '';
  feelT -= dt; if (feelT > 0) return; feelT = 1.6; sunny = skyAt(app.dayShown, app.rain).p > 3; if (!app.wx || app.act) return;
  const w = weatherText(pet(), app.wx), k = app.wx + w.tone; if (k !== felt) { felt = k; if (w.tone === 'bad' || (w.tone && app.wx !== 'sun')) say(w.text); }
  if (tooHot(pet(), app.wx)) app.fx.burst('drop', app.pet.headPos(), 3, { vy: 0.9, g: 5, spread: 0.8, size: 0.07 });
}
function sky(dt) { app.day = (app.day + dt / 900) % 1; weather -= dt; const sk = pw.sky && pw.sky.mode; winter(dt, sk); nightK = damp(nightK, sk === 'night' || sk === 'aurora' ? 1 : 0, 0.9, dt); app.dayShown = ((app.day + ((0.64 - app.day + 1.5) % 1 - 0.5) * nightK) % 1 + 1) % 1; if (weather < 0) { rainTo = rainTo || wx.kind ? 0 : Math.random() < 0.55 ? 1 : 0; weather = rainTo ? 45 : 80 + Math.random() * 60; if (rainTo && app.place === app.town) say('It’s starting to rain. Pets get muddy faster outside!'); } app.rain = damp(app.rain, sk === 'rain' ? 1 : sk ? 0 : rainTo, sk ? 1.2 : 0.6, dt); }

// ---- main loop ---------------------------------------------------------------------
const inset = { x: 0, y: 0 }; let last = performance.now(), slow = 0, seen = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const real = (now - last) / 1000; last = now; tick(real, Math.min(0.05, Math.max(0.001, real)));
}
function tick(real, dt) {
  app.time += dt; U.time.value = app.time;
  if (S.pets.length && app.pet) {
    sky(dt); feel(dt); tickNeeds(Math.min(1, real), { wx: app.wx, busy: app.busy }); walk(dt);
    if (app.act) app.act.update(dt);
    app.pet.update(dt); updatePowers(dt); updateTeam(dt); updateOthers(dt); scentTrail(dt); prompts(); thought(); uiFrame(dt);
  }
  if ($('#looktip') && !S.tips.look && S.pets.length && app.time > 4) { const h = !!app.act || app.frozen || app.place.key === 'choose'; if ($('#looktip').hidden !== h) $('#looktip').hidden = h; }
  app.dim = damp(app.dim || 0, app.act && app.act.dark ? 1 : 0, app.act && app.act.dark ? 2.2 : 1.4, dt);
  U.snow.value = app.place === app.town ? app.frost : 0; app.place.update(dt); app.fx.update(dt);
  // camera
  const asp = innerWidth / innerHeight;
  if (app.act) app.act.cam(goalPos, goalLook);
  else if (app.place === app.town) { const q = app.pet.root.position, z = asp < 0.8 ? 1.3 : 1; const sz = 0.72 + Math.max(app.pet.size, ...(app.team || []).map(f => f.p.size * 0.8)) * 0.28 + (app.team ? app.team.length * 0.035 : 0), up = pw.y * 0.9 + heightAt(q.x, q.z), fast = pw.on && pw.on.kind === 'dash' ? 1.18 : 1; goalPos.set(q.x, 2.75 * z * sz + up, q.z + 6.7 * z * sz * fast); goalLook.set(q.x, 1.25 + (app.pet.size - 1) * 0.25 + up * 0.8, q.z - 2.6); }
  let fixed = false; if (!app.act && app.place !== app.town && app.place.cam) fixed = app.place.cam(goalPos, goalLook, asp) === true;
  if (!app.act && !fixed && app.place.key !== 'choose') { if (app.keys.tl) { view.yaw += dt * 2; const l = viewLimit(); if (l) view.yaw = Math.min(l, view.yaw); } if (app.keys.tr) { view.yaw -= dt * 2; const l = viewLimit(); if (l) view.yaw = Math.max(-l, view.yaw); } orbit(dt); }
  if (!app.act && app.inset.zoom > 1) goalPos.sub(goalLook).multiplyScalar(app.inset.zoom).add(goalLook);
  if (snap) { camera.position.copy(goalPos); curLook.copy(goalLook); snap = false; } else { const k = app.act && !app.act.game ? 2.4 : hold && hold.look || pinch ? 16 : 6; for (const a of ['x', 'y', 'z']) { camera.position[a] = damp(camera.position[a], goalPos[a], k, dt); curLook[a] = damp(curLook[a], goalLook[a], k, dt); } }
  if (app.shake > 0) { app.shake = Math.max(0, app.shake - dt * 1.2); const a = app.shake * app.shake * 0.12; camera.position.x += (Math.random() - 0.5) * a; camera.position.y += (Math.random() - 0.5) * a; }
  camera.lookAt(curLook); { const rc = $('#recenter'), off = app.act || app.frozen || Math.abs(Math.atan2(Math.sin(view.yaw), Math.cos(view.yaw))) < 0.35 && Math.abs(view.pitch) < 0.3 && Math.abs(view.zoom - 1) < 0.2; if (rc.hidden !== !!off) rc.hidden = !!off; }
  const ix = (app.inset.r - app.inset.l) / 2, iy = (app.inset.b - app.inset.t) / 2; inset.x = damp(inset.x, ix, 9, dt); inset.y = damp(inset.y, iy, 9, dt);
  camera.setViewOffset(innerWidth, innerHeight, inset.x, inset.y, innerWidth, innerHeight);
  post.render(app.place.scene, camera);
  // on slow machines, draw fewer pixels
  if (real < 0.25) { seen++; slow = slow * 0.97 + real * 0.03; if (seen > 200 && slow > 0.0225 && slow <= 0.036 && ratio > 1.25) { seen = 0; ratio = Math.max(1.25, ratio - 0.25); size(); } else if (seen > 150 && slow > 0.036) { seen = 0; if (ratio > 1) { ratio = Math.max(1, ratio - 0.35); size(); } else if (slow > 0.05 && ratio > 0.75) { ratio = 0.75; size(); } } }
}

app.town = makeTown(); bootAccount();
if (S.pets.length) { app.startTown(); startUpdates(); bootHelp(); if (S.online.joined) { sync().catch(() => {}); if (S.held.length) syncTrades().then(n => n.forEach(x => say(x, 'goal'))).catch(() => {}); } if (S.found) { const n = S.found; delete S.found; save(); setTimeout(() => say(`${n === 1 ? 'Your Evo pet' : 'Your Evo pets'} turned into a mystery breed!`, 'goal'), 2500); } } else { setPlace(makeChooser()); choose(); startUpdates(true); }
if (new URLSearchParams(location.search).has('debug')) window.tt = { app, S, ui, pet, T, others, step: s => { for (let i = 0; i < s * 30; i++) tick(1 / 30, 1 / 30); } };
requestAnimationFrame(t => { last = t; loop(t); body.classList.remove('booting'); });
