// The team: other pets that are out with you. They follow along, and their auras show how they are doing.
import T from './three.js';
import { app } from './app.js';
import { S, pet, team, petDesc, auraStats } from './state.js';
import { Pet, cleanPet } from './pet.js';
import { damp, dispose } from './build.js';
import { phone } from './gfx.js';
import { heightAt } from './land.js';
import { pw } from './powers.js';
import { mayCome } from './vipui.js';

const SPOT = [[-1.25, 0.15], [1.25, 0.15], [-2.35, 0.75], [2.35, 0.75], [0, -1.7]], list = app.team = [];
const key = p => { const d = petDesc(p); delete d.au; return JSON.stringify(d); };
let soon = 0;
// build or drop models so they match the saved team
function sync() {
  const want = team().filter(p => app.place.key !== 'isle' || mayCome(p)); // on VIP Island without a ticket, only legends
  for (const f of [...list]) if (!want.some(p => p.id === f.id)) { f.p.root.removeFromParent(); dispose(f.p.root); list.splice(list.indexOf(f), 1); }
  want.forEach(p => { const k = key(p); let f = list.find(x => x.id === p.id); if (!f) { f = { id: p.id, key: k, p: new Pet(cleanPet(petDesc(p)), 1) }; f.p.root.position.copy(app.pet.root.position); f.p.fit = f.p.fitTo = 1; list.push(f); } else if (f.key !== k) { f.key = k; f.p.set(cleanPet(petDesc(p))); } });
  list.sort((a, b) => S.team.indexOf(a.id) - S.team.indexOf(b.id));
}
export function updateTeam(dt) {
  soon -= dt; if (soon < 0) { soon = 0.4; sync(); }
  const a = auraStats(); app.pet.mood(a.n, a.l, a.t);
  const pl = app.place, on = pl.walk && !(app.act && app.act.key !== 'trick'), q = app.pet.root.position, w = 0.65 + app.pet.size * 0.4;
  list.forEach((f, i) => {
    const p = f.p, P = team().find(x => x.id === f.id); if (!P) return;
    if (p.root.parent !== pl.scene) { pl.scene.add(p.root); p.root.position.set(q.x + SPOT[i][0] * 0.6, 0, q.z + 0.2); p.root.rotation.y = app.pet.root.rotation.y; }
    p.root.visible = !!on; if (!on) return;
    const s = auraStats(P); p.mood(s.n, s.l, s.t); p.sad = damp(p.sad, s.n < 0.22 ? 1 : 0, 2, dt); p.mud = P.needs.bath < 20 ? 0.35 : 0;
    p.fitTo = Math.min(1, (pl.key === 'home' || pl.key === 'visit' ? 1.1 : pl.building ? 1.4 : 9) / (p.size / p.fit));
    const wi = Math.max(w, 0.5 + p.size * 0.5), tx = q.x + SPOT[i][0] * wi, tz = q.z + SPOT[i][1] * wi, pos = p.root.position, dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
    if (d > 15) { pos.set(tx, 0, tz); pl.collide(pos); } else if (d > (p.going ? 0.15 : 0.55)) {
      p.going = true; if (p.hold > 0) { p.hold = 0; p.pose = 'stand'; } const sp = Math.min(Math.max(1.2, d * 3.2), 5.4 + Math.max(0, d - 2.5) * 3), st = Math.min(d, sp * dt); pos.x += dx / d * st; pos.z += dz / d * st; pl.collide(pos);
      // keep out of each other's way
      for (const o of list) if (o !== f) { const ox = pos.x - o.p.root.position.x, oz = pos.z - o.p.root.position.z, od = Math.hypot(ox, oz); if (od < 0.7 && od > 1e-3) { pos.x += ox / od * (0.7 - od) * 0.5; pos.z += oz / od * (0.7 - od) * 0.5; } }
      p.speed = damp(p.speed, sp, 6, dt); let dy = Math.atan2(dx, dz) - p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.root.rotation.y += dy * Math.min(1, dt * 7);
    } else { p.going = false; p.speed = damp(p.speed, 0, 7, dt); if (app.pet.joy > 1.2 && Math.random() < dt * 2) p.joy = 1; let dy = app.pet.root.rotation.y - p.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.root.rotation.y += dy * Math.min(1, dt * 1.5); }
    pos.y = pl === app.town ? heightAt(pos.x, pos.z) : 0; if (pw.fly || pw.y > 0.2) pos.y += pw.y * 0.85 + Math.sin(app.time * 2 + i) * 0.12; p.flying = pw.fly; p.update(dt);
  });
}
export const teamHit = () => { for (const f of list) if (f.p.root.visible && app.raycaster.intersectObject(f.p.root, true).length) return f; return null; };
