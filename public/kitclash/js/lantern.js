// Last Lantern: lanterns, sparks and shards, the stall, and who is out for good. No drawing code in here.

import { LANTERN, SHOP, ITEMS } from './data.js';
import { B, isPlaced } from './world.js';

const ORDER = ['blade', 'block', 'brick', 'pick', 'bow', 'sunfruit', 'bomb'];

export function setupLanterns(m) {
  const map = m.map; m.lanternT = 0;
  m.lamps = map.bases.map(b => { const f = m.ownerOf(b.i); return { i: b.i, x: b.lamp.x, y: b.lamp.y, z: b.lamp.z, used: !!f, lit: !!f }; });
  for (const l of m.lamps) if (l.used) m.world.set(l.x, l.y, l.z, B.LANTERN + l.i);
  m.piles = [...map.bases.map(b => ({ kind: 'spark', x: b.gen.x, y: b.gen.y, z: b.gen.z, n: 0, t: 0 })), { kind: 'shard', x: map.mid.x, y: map.mid.y, z: map.mid.z, n: 0, t: 0 }];
  for (const f of m.fighters) { f.out = false; f.sparks = f.shards = 0; f.lampsOut = 0; f.gear = { armor: 0, sharp: 0, pick: false }; gearUp(f); }
}
export function gearUp(f) { f.armor = LANTERN.armor[f.gear.armor]; if (f.gear.pick && !f.inv.some(i => i.id === 'pick')) addItem(f, 'pick', 1); }
export function addItem(f, id, n) {
  const held = f.held(), it = f.inv.find(i => i.id === id);
  if (it) it.n = Math.min(id === 'bow' ? 32 : id === 'bomb' ? 6 : id === 'sunfruit' ? 8 : 64, it.n + n);
  else { f.inv.push({ id, n, regenT: 0 }); f.inv.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); f.sel = Math.max(0, f.inv.indexOf(held)); }
}

export const nearStall = (m, f) => { const b = m.map.bases[m.baseOf(f)]; return !f.dead && Math.hypot(f.pos.x - b.stall.x, f.pos.z - b.stall.z) < 4 && Math.abs(f.pos.y - b.stall.y) < 3; };
export function priceOf(f, item) {
  const lv = item.gear ? f.gear[item.id] : 0;
  if (item.once && f.gear.pick) return null;
  return item.costs[item.gear ? lv : 0] || null; // null: nothing more to buy
}
// returns null when bought, or why not
export function buy(m, f, k) {
  const item = SHOP[k]; if (!item) return 'Nothing there.';
  if (m.state !== 'play' || !nearStall(m, f)) return 'Stand by your own stall to buy.';
  const p = priceOf(f, item); if (!p) return 'You already have the best one.';
  if (f.sparks < p[0] || f.shards < p[1]) return p[1] ? `You need ${p[1]} shards.` : `You need ${p[0]} sparks.`;
  f.sparks -= p[0]; f.shards -= p[1];
  if (item.gear) { f.gear[item.id]++; if (item.id === 'armor') f.armor = LANTERN.armor[f.gear.armor]; } else if (item.id === 'pick') { f.gear.pick = true; addItem(f, 'pick', 1); } else addItem(f, item.id, item.n);
  m.emit('bought', { f, id: item.id });
  return null;
}

export function tickLanterns(m) {
  m.lanternT++;
  for (const p of m.piles) {
    const max = p.kind === 'spark' ? LANTERN.sparkMax : LANTERN.shardMax, every = p.kind === 'spark' ? LANTERN.sparkEvery : LANTERN.shardEvery;
    if (p.n < max && ++p.t >= every) { p.t = 0; p.n++; }
    if (!p.n) continue;
    for (const f of m.fighters) {
      if (f.dead || f.remote || Math.abs(f.pos.x - p.x) > 1.5 || Math.abs(f.pos.z - p.z) > 1.5 || Math.abs(f.pos.y - p.y) > 2) continue;
      f[p.kind + 's'] = Math.min(199, f[p.kind + 's'] + p.n); p.n = 0;
      m.emit('gathered', { f, kind: p.kind });
      m.send({ t: 'take', i: m.piles.indexOf(p) });
      break;
    }
  }
  if (m.timeLeft === LANTERN.darkAt) { let any = false; for (const l of m.lamps) if (l.lit) { any = true; lampOut(m, l.i, null, true); } if (any) m.emit('dark'); }
}
export function lampOut(m, i, by, quiet = false) {
  const l = m.lamps[i]; if (!l || !l.lit) return;
  l.lit = false; m.world.set(l.x, l.y, l.z, 0);
  if (by) by.lampsOut = (by.lampsOut || 0) + 1;
  m.emit('lampOut', { i, x: l.x, y: l.y, z: l.z, by, f: m.ownerOf(i), quiet });
}
// bombs clear the blocks players have put down, but not bricks
export function blastBlocks(m, pos) {
  for (let y = Math.floor(pos.y - 2); y <= pos.y + 2; y++) for (let z = Math.floor(pos.z - 2); z <= pos.z + 2; z++) for (let x = Math.floor(pos.x - 2); x <= pos.x + 2; x++) {
    const id = m.world.get(x, y, z);
    if (!isPlaced(id) || id === B.BRICK || Math.hypot(x + 0.5 - pos.x, y + 0.5 - pos.y, z + 0.5 - pos.z) > 2.3) continue;
    m.emit('break', { x, y, z, id }); m.world.set(x, y, z, 0); m.send({ t: 'set', x, y, z, id: 0 });
  }
}
// somebody was knocked out: hand over what they carried, and see whether they are out for good
export function lanternDeath(m, f, by) {
  if (by && by !== f && !by.dead && !by.remote && !f.remote) { by.sparks = Math.min(199, by.sparks + f.sparks); by.shards = Math.min(99, by.shards + f.shards); }
  f.sparks = f.shards = 0;
  if (m.lamps[m.baseOf(f)].lit) return;
  f.out = true; m.emit('out', { f, by });
  const left = m.fighters.filter(o => !o.out);
  if (f === m.me && !m.net) m.endRound(null, 'out'); else if (left.length <= 1) m.endRound(left[0] || null, 'ko');
}
export const itemName = id => (ITEMS[id] ? ITEMS[id].name : id);
