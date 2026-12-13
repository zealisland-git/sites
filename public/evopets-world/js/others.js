// Other players who are in the game right now, shown exactly where they are.
// Every few seconds each browser sends its last few steps; everyone else plays them back a moment later.
import T from './three.js';
import { app } from './app.js';
import { S, save, petDesc } from './state.js';
import { BUILDS, PLACES, FOLK } from './data.js';
import { call, net, nick, person, sync } from './net.js';
import { Pet, cleanPet } from './pet.js';
import { dispose, damp, clamp } from './build.js';
import { phone } from './gfx.js';
import { heightAt, islandOf, oldPos, GEO } from './land.js';
import { tagSprite, dropTag, fitTag } from './tags.js';

const map = new Map(), looks = new Map(), V = new T.Vector3(), GREEN = '#7fd06a', SHOWN = phone ? 5 : 12;
const subs = [], now = () => performance.now();
export const others = {
  map, wait: 14000, ok: false, on: f => subs.push(f),
  get list() { return [...map.values()]; },
  // is this player (or townsperson) out and about, not at home?
  isOut(id) { const o = map.get(id); return !!o && o.at !== 'home'; },
  get(id) { return map.get(id); },
};
const tell = () => subs.forEach(f => f());
const DOING = { job: 'working', class: 'in class', trick: 'learning a trick', bath: 'in the bath', sleep: 'asleep', love: 'cuddling', trade: 'trading', shop: 'shopping', runway: 'on the runway', evolve: 'evolving!', story: 'at story time', duel: 'battling', busy: 'busy' };
const WORDS = { class: 'class', chimes: 'class', job: 'job', trick: 'trick', bath: 'bath', sleep: 'sleep', love: 'love', runway: 'runway', evolve: 'evolve', story: 'story', duel: 'duel' };
// "in town", "at the Cafe (Kitchen)", "at home"
export function whereIs(o) {
  if (!o) return ''; const D = o.doing && DOING[o.doing] ? `, ${DOING[o.doing]}` : '';
  if (o.at === 'town') return (o.pos && islandOf(o.pos) === 'hood' ? 'In the neighborhood' : 'In town') + D;
  if (o.at === 'home') return 'At home' + D;
  if (o.at === 'visit') { const h = o.rm === S.online.me ? 'your house' : `${(FOLK.find(f => f.id === o.rm) || person(o.rm) || { name: 'someone' }).name}’s house`; return `Visiting ${h}`; }
  if (o.at === 'isle') return 'On VIP Island' + D; const P = PLACES[o.at], B = BUILDS[o.at] && BUILDS[o.at][o.rm]; return P ? `At the ${P.name}${B && o.rm !== 'hall' ? ` (${B.name.toLowerCase()})` : ''}${D}` : '';
}

// ---- sending where we are -----------------------------------------------------------------------
let syncAt = -1e9, trail = [], last = null, next = 0, busy = false, sampleT = 0, fails = 0, idle = 0, spot = { at: 'town', rm: '', x: 0, z: 0, yaw: 0 };
const hash = t => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h >>> 1; };
function sample(dt) {
  const k = app.place.key, p = app.pet.root; if (k === 'game' || k === 'choose') return;
  const at = k, rm = k === 'visit' ? app.place.own.id : app.place.building ? app.place.room : k === 'town' ? GEO : ''; if (at !== spot.at) { trail = []; last = null; next = Math.min(next, now() + 700); }
  spot = { at, rm, x: p.position.x, z: p.position.z, yaw: p.rotation.y }; sampleT -= dt; if (sampleT > 0) return; sampleT = 0.3;
  if (!last || Math.hypot(last[0] - spot.x, last[1] - spot.z) > 0.12) { last = [spot.x, spot.z]; trail.push([now(), spot.x, spot.z]); if (trail.length > 40) trail.shift(); idle = 0; } else idle += 0.3;
}
async function send() {
  if (busy) return; busy = true;
  // a new look (after evolving, say) reaches the server first, so that nobody is sent the old one with the new number
  if (net.look !== JSON.stringify(petDesc()) && now() - syncAt > 2500) { syncAt = now(); try { await sync(); } catch { /* the next round tries again */ } }
  const t = now(), R = v => Math.round(v * 10), desc = JSON.stringify(petDesc()), step = Math.max(1, Math.ceil(trail.length / 14)), tr = trail.filter((_, i) => i % step === 0 || i === trail.length - 1).slice(-15).map(([a, x, z]) => [Math.round(t - a), R(x), R(z)]), was = trail; trail = [];
  try {
    const r = await call('here', { at: spot.at, rm: spot.rm, doing: app.act ? WORDS[app.act.key] || 'busy' : app.menu === 'trade' ? 'trade' : app.menu === 'shop' ? 'shop' : '', p: [R(spot.x), R(spot.z), Math.round(spot.yaw * 100)], tr, lv: hash(net.look || desc), know: [...looks].filter(([, l]) => now() - l.t < 60000).slice(-40).map(([id, l]) => `${id}.${l.lv}`), hide: !!S.online.hide });
    others.ok = true; fails = 0; others.wait = clamp(+r.wait || 8000, 1500, 120000); take(r.list || [], now()); if (r.duel && app.duelAsk) app.duelAsk(r.duel);
  } catch { trail = was.slice(-6); others.ok = false; fails++; others.wait = Math.min(60000, 6000 * fails); }
  busy = false; const alone = !map.size; next = now() + (alone || idle < 45 ? others.wait : Math.max(others.wait, 7000));
}
function take(list, t) {
  const seen = new Set();
  for (const r of list) {
    const id = String(r.id); seen.add(id); if (r.look) looks.set(id, { lv: r.lv, t: now(), look: cleanPet(r.look) });
    let o = map.get(id); if (!o) { o = { id, buf: [], n: -1, pos: new T.Vector3(), first: true }; map.set(id, o); tell(); }
    const moved = o.at !== r.at || (r.at === 'visit' && o.rm !== r.rm); Object.assign(o, { name: nick(r.a, r.b), at: r.at, rm: r.rm, doing: r.doing, age: r.age, look: looks.get(id)?.look || o.look });
    if (r.n !== o.n) {
      o.n = r.n; const base = t - r.age, old = r.at === 'town' && r.rm !== GEO, M = (x, z) => (old ? oldPos(x / 10, z / 10, r.rm) : [x / 10, z / 10]), P = r.p, lastT = o.buf.length ? o.buf[o.buf.length - 1].t : -1e9; if (moved) o.buf.length = 0;
      for (const [a, x, z] of r.tr || []) if (base - a > lastT || moved) { const [X, Z] = M(x, z); o.buf.push({ t: base - a, x: X, z: Z }); }
      const [PX, PZ] = M(P[0], P[1]); o.buf.push({ t: base, x: PX, z: PZ }); o.buf.sort((a, b) => a.t - b.t); if (o.buf.length > 60) o.buf.splice(0, o.buf.length - 60); o.yaw = P[2] / 100; if (moved || o.first) { o.pos.set(PX, 0, PZ); o.first = false; }
    }
  }
  for (const [id, o] of map) if (!seen.has(id)) { drop(o); map.delete(id); tell(); }
  for (const id of [...looks.keys()]) if (!map.has(id) && looks.size > 60) looks.delete(id);
}

// ---- drawing them ---------------------------------------------------------------------------------
function drop(o) { if (o.p) { o.p.root.removeFromParent(); dispose(o.p.root); o.p = null; } if (o.tag) { dropTag(o.tag); o.tag = null; } }
const sameSpot = o => { const k = app.place.key; if (k === 'town' || app.place.building) return o.at === k; if (k === 'home') return o.at === 'visit' && o.rm === S.online.me; if (k === 'visit') return (o.at === 'home' && o.id === app.place.own.id) || (o.at === 'visit' && o.rm === app.place.own.id); return false; };
function show(o, dt) {
  const T0 = now() - Math.max(1300, others.wait + 500), b = o.buf; let i = b.length - 1; while (i > 0 && b[i].t > T0) i--; const a = b[i], c = b[i + 1]; let x = o.pos.x, z = o.pos.z, sp = 0;
  if (a) { if (c && T0 > a.t) { const d = Math.hypot(c.x - a.x, c.z - a.z), k = clamp((T0 - a.t) / Math.max(1, c.t - a.t), 0, 1); if (d > 18) { x = k > 0.5 ? c.x : a.x; z = k > 0.5 ? c.z : a.z; } else { x = a.x + (c.x - a.x) * k; z = a.z + (c.z - a.z) * k; sp = d / Math.max(0.05, (c.t - a.t) / 1000); } } else { x = a.x; z = a.z; } }
  const dx = x - o.pos.x, dz = z - o.pos.z, far = Math.hypot(dx, dz); if (far > 18) o.pos.set(x, 0, z); else { const k = Math.min(1, dt * 9); o.pos.x += dx * k; o.pos.z += dz * k; }
  const me = app.pet.root.position, away = Math.hypot(o.pos.x - me.x, o.pos.z - me.z), seen = sameSpot(o) && o.look && away < 62 && (o.slot ?? 0) < SHOWN; o.away = away; if (!seen) { if (o.p) { o.p.root.visible = false; o.tag.visible = false; } return; }
  const key = JSON.stringify(o.look); if (o.p && o.key !== key) { o.p.set(o.look); o.key = key; } if (!o.p) { o.p = new Pet(o.look, 1); o.key = key; o.p.root.userData.other = o; o.p.root.position.copy(o.pos); o.p.root.rotation.y = o.yaw || 0; app.fx.burst('spark', V.copy(o.pos).setY(0.8), 10, { vy: 1 }); }
  if (o.p.root.parent !== app.place.scene) app.place.scene.add(o.p.root);
  const text = o.name + (o.doing && DOING[o.doing] ? ` · ${DOING[o.doing]}` : ''); const tk = text + o.look.stage; if (o.tagText !== tk || !o.tag) { if (o.tag) dropTag(o.tag); o.tag = tagSprite(text, true, GREEN, 0.34, o.look.stage); o.tagText = tk; } if (o.tag.parent !== app.place.scene) app.place.scene.add(o.tag);
  const p = o.p, k = app.place.key, max = k === 'town' ? 9 : k === 'home' || k === 'visit' ? 1.5 : 1.75; p.fitTo = Math.min(1, max / (p.size / p.fit));
  const y = k === 'town' ? heightAt(o.pos.x, o.pos.z) : 0, inWay = app.act && (app.act.key === 'duel' ? away < 10 : !app.act.game && away < 3.5); p.root.visible = !inWay; o.tag.visible = !inWay; p.root.position.set(o.pos.x, y, o.pos.z);
  if (far > 0.03 && sp > 0.2) { let dy = Math.atan2(dx, dz) - p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.root.rotation.y += dy * Math.min(1, dt * 8); } else if (o.yaw != null && far < 0.05) { let dy = o.yaw - p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.root.rotation.y += dy * Math.min(1, dt * 3); }
  p.speed = damp(p.speed, Math.min(sp, 12), 8, dt); p.pose = p.hold > 0 ? p.pose : o.doing === 'sleep' ? 'lie' : o.doing === 'story' || o.doing === 'love' ? 'sit' : 'stand'; p.update(dt); o.tag.position.set(o.pos.x, y + 1.45 * p.size + 0.35, o.pos.z); fitTag(o.tag, app.camera, 4);
}
// pets of players who are not in the game rest in front of their own houses
const yard = new Map(); let yardT = 0;
function yards(dt) {
  if (app.place !== app.town) return; const me = app.pet.root.position; yardT -= dt;
  if (yardT < 0) {
    yardT = 0.7; const want = []; if (islandOf(me) === 'hood') for (const h of app.town.houses.values()) { const o = h.o; if (o.folk || o.mine || !o.look || map.has(o.id)) continue; const s = app.town.spots[h.spot]; if (!s) continue; const x = s.x + Math.sin(s.yaw) * 5.2 - Math.cos(s.yaw) * 2.6, z = s.z + Math.cos(s.yaw) * 5.2 + Math.sin(s.yaw) * 2.6, d = Math.hypot(x - me.x, z - me.z); if (d < 34) want.push({ o, x, z, d, yaw: s.yaw }); }
    want.sort((a, b) => a.d - b.d).splice(phone ? 2 : 5); for (const [id, y] of yard) if (!want.some(w => w.o.id === id)) { y.p.root.removeFromParent(); dispose(y.p.root); dropTag(y.tag); yard.delete(id); }
    const w = want.find(q => !yard.has(q.o.id)); if (w) { const p = new Pet(cleanPet(w.o.look), 1); p.fit = p.fitTo = 1; p.pose = w.o.id.charCodeAt(0) % 2 ? 'lie' : 'sit'; p.root.position.set(w.x, 0, w.z); p.root.rotation.y = w.yaw; const tag = tagSprite(`${w.o.name} (away)`, false, null, 0.28, p.d.stage); tag.position.set(w.x, 1.3 * p.size + 0.3, w.z); app.town.scene.add(p.root, tag); p.root.userData.walker = { p, info: { ...w.o, away: true }, hold: 0 }; yard.set(w.o.id, { p, tag }); }
  }
  for (const y of yard.values()) { y.p.update(dt); fitTag(y.tag, app.camera, 1.3); }
}
export const yardRoots = () => [...yard.values()].map(y => y.p.root);

// ---- arrows at the edge of the screen that point to players you can't see -----------------------------
const box = document.createElement('div'); box.id = 'finders'; document.querySelector('#hud')?.append(box); let findT = 0;
function finders(dt) {
  findT -= dt; if (findT > 0) return; findT = 0.12; const l = app.act || app.frozen || app.place !== app.town || document.body.classList.contains('open') ? [] : others.list.filter(o => o.at === 'town' && o.away > 9).sort((a, b) => a.away - b.away).slice(0, 4);
  while (box.children.length < l.length) { const b = document.createElement('button'); b.className = 'finder'; b.innerHTML = '<i></i><span></span>'; box.append(b); } while (box.children.length > l.length) box.lastChild.remove();
  l.forEach((o, i) => { const b = box.children[i], s = app.toScreen(V.set(o.pos.x, 1.2, o.pos.z)), W = innerWidth, H = innerHeight, behind = s.z > 1; let x = s.x, y = s.y; if (behind) { x = W - x; y = H + 200; } const on = !behind && x > 40 && x < W - 40 && y > 80 && y < H - 130; b.hidden = on; if (on) return; const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, kx = (W / 2 - (dx < 0 ? 86 : 14) - b.offsetWidth / 2) / Math.max(1, Math.abs(dx)), ky = (dy < 0 ? H / 2 - 110 : H / 2 - 150) / Math.max(1, Math.abs(dy)), k = Math.min(1, kx, ky), a = Math.atan2(dy, dx); b.style.transform = `translate(${Math.round(cx + dx * k)}px, ${Math.round(cy + dy * k)}px) translate(-50%, -50%)`; b.firstChild.style.transform = `rotate(${a}rad)`; const t = `${o.name} · ${Math.round(o.away)} m`; if (b.lastChild.textContent !== t) b.lastChild.textContent = t; b.onclick = () => app.walkTo(new T.Vector3(o.pos.x, 0, o.pos.z)); });
}
export function updateOthers(dt) {
  if (!app.pet || !app.place || app.place.key === 'choose') return; sample(dt);
  if (S.online.joined && !document.hidden && now() > next && !busy) send();
  if (!S.online.joined && map.size) { for (const o of map.values()) drop(o); map.clear(); tell(); }
  const same = others.list.filter(sameSpot).sort((a, b) => (a.away || 0) - (b.away || 0)); same.forEach((o, i) => { o.slot = i; }); for (const o of map.values()) show(o, dt); yards(dt); finders(dt);
}
export const otherHit = () => { const l = others.list.filter(o => o.p && o.p.root.visible && o.p.root.parent === app.place.scene); for (const o of l) if (app.raycaster.intersectObject(o.p.root, true).length) return o; return null; };
// when the page is left, other players stop seeing this pet straight away
const bye = () => { if (S.online.joined) call('here', { bye: true }).catch(() => {}); };
document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); else next = 0; });
export function setHidden(on) { S.online.hide = on; save(); next = 0; }
// go to where another player is
export async function goToPlayer(id) {
  const o = map.get(id); if (!o) { app.say('They have just left.'); return; } const beside = () => { const p = app.pet.root.position; p.set(o.pos.x + 1.3, 0, o.pos.z + 1.1); app.place.collide && app.place.collide(p); app.pet.face(Math.PI); app.target = null; app.path = null; app.snapView && app.snapView(); };
  if (o.at === 'town') { if (app.place !== app.town) await app.goTo('town'); beside(); } else if (o.at === 'home') await app.visit(id); else if (o.at === 'visit') await (o.rm === S.online.me ? app.goTo('home') : app.visit(o.rm)); else { await app.goTo(o.at, o.rm); if (app.place.building && app.place.key === o.at) beside(); }
}
