// 战斗引擎：纯逻辑，不碰画面，可在无浏览器环境中运行
import { TERRAIN } from './terrain.js';
import { SKILLS } from './skills.js';
import { UNITS } from './units.js';
import { ITEMS } from './items.js';

export const ROUND = 100 / 30;
export const GAUGE_MAX = 10;
const lvMul = L => 1 + 0.07 * (L - 1);
export const STATUS = {
  poison: { n: '中毒', bad: 1 }, burn: { n: '灼烧', bad: 1 }, bleed: { n: '流血', bad: 1 }, rune: { n: '生死符', bad: 1 },
  stun: { n: '点穴', bad: 1 }, root: { n: '定身', bad: 1 }, silence: { n: '封内', bad: 1 }, blind: { n: '致盲', bad: 1 },
  weak: { n: '虚弱', bad: 1 }, break: { n: '破防', bad: 1 }, slow: { n: '迟缓', bad: 1 }, taunt: { n: '激怒', bad: 1 }, taintd: { n: '迷心', bad: 1 },
  atkUp: { n: '刚猛' }, defUp: { n: '护体' }, agiUp: { n: '疾风' }, evade: { n: '飘忽' }, regen: { n: '回春' },
  stealth: { n: '易容' }, redirect: { n: '挪移' }, reflect: { n: '斗转' },
};
export const DIFF = {
  easy: { name: '听书', hp: 0.8, atk: 0.78, desc: '想看故事，打得轻松' },
  normal: { name: '闯荡', hp: 1.03, atk: 1.02, desc: '有来有回' },
  hard: { name: '论剑', hp: 1.2, atk: 1.16, desc: '步步为营' },
};

export function heroStats(id, level, train = {}, equip = null) {
  const b = UNITS[id], m = lvMul(level), n = train.n || 0, w = train.w || 0, q = train.q || 0;
  const e = equip ? ITEMS[equip] : {};
  return {
    mhp: Math.round(b.hp * m * (1 + 0.08 * n) + (e.hp || 0) * m),
    mmp: Math.round(b.mp * (1 + 0.03 * (level - 1)) + 6 * n + (e.mp || 0)),
    atk: Math.round((b.atk + (e.atk || 0)) * m * (1 + 0.06 * w)),
    def: Math.round((b.def + (e.def || 0)) * m * (1 + 0.05 * n)),
    agi: b.agi + 2 * q + (e.agi || 0),
    mov: b.mov + (q >= 3 ? 1 : 0) + (e.mov || 0),
    jump: b.jump + (e.jump || 0),
    crit: 2 * w + (e.crit || 0), eva: 2 * q + (e.eva || 0),
    regen: e.regen || 0, thorns: e.thorns || 0, startGauge: e.startGauge || 0,
    immune: [...(b.immune || []), ...(e.immune || [])],
  };
}
export function heroSkills(id, level) {
  const b = UNITS[id];
  return b.skills.filter(s => (SKILLS[s].lv || 1) <= level);
}

let RNG = Math.random;
export function setRng(f) { RNG = f; }
const rnd = () => RNG();
const key = (x, y) => x + ',' + y;
const man = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export class Battle {
  constructor(ch, opts = {}) {
    this.ch = ch;
    this.diff = opts.diff || 'normal';
    const rows = ch.map.rows, hs = ch.map.h;
    this.h = rows.length; this.w = rows[0].length;
    this.tiles = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const t = rows[y][x];
      this.tiles.push({ t, h: hs ? (parseInt(hs[y][x], 36) || 0) : 0 });
    }
    this.units = []; this.uid = 1; this.time = 0; this.round = 1; this.gauge = 0; this.fired = {}; this.flags = {};
    this.over = null; this.silver = 0; this.cur = null; this.stats = { kills: 0, falls: 0 };
    this.objective = ch.objective; this.win = ch.win; this.protect = ch.protect || [];
    if (opts.party) this.setup(opts);
  }
  setup({ party, level, items, gear }) {
    this.items = Object.assign({}, items || {});
    party.forEach((p, i) => {
      const pos = p.pos || this.ch.deploy[i];
      this.addHero(p.id, pos[0], pos[1], level, p.train, p.equip);
    });
    for (const g of (this.ch.guests || [])) { const p = ((gear && gear(g.id)) || {}); this.addHero(g.id, g.x, g.y, level, p.train, p.equip); }
    for (const e of this.ch.enemies) this.addUnit(e);
    for (const a of (this.ch.allies || [])) this.addUnit(Object.assign({ side: 'n' }, a));
    let g = 2;
    for (const u of this.units) if (u.side === 'p') { g += u.startGauge || 0; if (u.passive.includes('wise')) g += 2; }
    this.gauge = Math.min(GAUGE_MAX, g);
  }
  addHero(id, x, y, level, train, equip) {
    const b = UNITS[id], s = heroStats(id, level, train, equip);
    const u = this._mk(id, 'p', x, y, s);
    u.skills = [...heroSkills(id, level)]; u.ult = b.ult; u.hero = true; u.lv = level;
    u.equip = equip || null;
    return u;
  }
  addUnit(e) {
    const b = UNITS[e.id], L = e.lv || this.ch.lv || 1, m = lvMul(L), d = DIFF[this.diff];
    const foe = (e.side || 'e') === 'e';
    const hm = (foe ? d.hp : 1) * (e.hpx || 1), am = foe ? d.atk : 1;
    const s = {
      mhp: Math.round(b.hp * m * hm * (foe ? [1.08, 1.3, 1.55, 1.85][b.boss || 0] : 1)), mmp: 999, atk: Math.round(b.atk * m * am), def: Math.round(b.def * m), agi: b.agi,
      mov: b.mov, jump: b.jump, crit: b.boss ? 4 : 0, eva: 0, regen: 0, thorns: 0, startGauge: 0, immune: [...(b.immune || [])],
    };
    if (b.hero && !foe) Object.assign(s, heroStats(e.id, L));
    const u = this._mk(e.id, e.side || 'e', e.x, e.y, s);
    u.skills = b.hero ? heroSkills(e.id, Math.max(3, L)) : [...b.skills]; u.boss = b.boss || 0; u.lv = L; u.ai = e.ai || 'hold'; u.aggro = e.aggro || 0;
    if (e.name) u.name = e.name; if (e.tag) u.tag = e.tag; if (e.ct) u.ct = e.ct;
    return u;
  }
  _mk(id, side, x, y, s) {
    const b = UNITS[id];
    const p = this.freeNear(x, y);
    const u = {
      uid: this.uid++, id, name: b.name, side, x: p.x, y: p.y, hp: s.mhp, mp: s.mmp, attr: b.attr, basic: b.basic, passive: [...(b.passive || [])],
      ct: 20 + rnd() * 25, st: {}, cds: {}, alive: true, off: false, boss: 0, face: side === 'p' ? 1 : -1, moved: false, acted: false, ...s,
    };
    this.units.push(u);
    return u;
  }
  // —— 查询 ——
  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  tile(x, y) { return this.inb(x, y) ? this.tiles[y * this.w + x] : null; }
  ter(x, y) { const t = this.tile(x, y); return t ? TERRAIN[t.t] : null; }
  unitAt(x, y) { return this.units.find(u => u.alive && !u.off && u.x === x && u.y === y) || null; }
  byUid(i) { return this.units.find(u => u.uid === i); }
  find(id) { return this.units.find(u => u.id === id && u.alive) || null; }
  living(side) { return this.units.filter(u => u.alive && (!side || u.side === side)); }
  sideOf(u) { const s = u.side === 'n' ? 'p' : u.side; return u.st.taintd ? (s === 'e' ? 'p' : 'e') : s; }
  hostile(a, b) { return this.sideOf(a) !== (b.side === 'n' ? 'p' : b.side) && a !== b; }
  stat(u, k) {
    let v = u[k];
    if (k === 'atk') { if (u.st.atkUp) v *= 1.25; if (u.st.weak || u.st.rune) v *= 0.78; }
    if (k === 'def') { if (u.st.defUp) v *= 1.35; if (u.st.break) v *= 0.68; if (u.flags_mad) v *= 0.55; }
    if (k === 'agi') { if (u.st.agiUp) v *= 1.28; if (u.st.slow) v *= 0.72; }
    return v;
  }
  bad(u) { return Object.keys(u.st).some(k => STATUS[k].bad); }
  walkable(u, x, y) {
    const t = this.ter(x, y); if (!t) return 0;
    if (t.water) return u.passive.includes('lingbo') ? 1 : 0;
    if (!t.cost) return 0;
    if (t.snow && u.passive.includes('fox')) return 1;
    return t.cost;
  }
  freeNear(x, y) {
    for (let r = 0; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) + Math.abs(dy) !== r) continue;
      const t = this.ter(x + dx, y + dy);
      if (t && t.cost && !this.unitAt(x + dx, y + dy)) return { x: x + dx, y: y + dy };
    }
    return { x, y };
  }
  reach(u, mov = null, ghost = false) {
    const M = mov == null ? (u.st.root ? 0 : u.mov) : mov;
    const out = new Map(); const open = [{ x: u.x, y: u.y, c: 0, p: null }];
    out.set(key(u.x, u.y), open[0]);
    const pass = u.passive.includes('lingbo');
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].c < open[bi].c) bi = i;
      const n = open.splice(bi, 1)[0];
      if (out.get(key(n.x, n.y)) !== n) continue;
      const h0 = this.tile(n.x, n.y).h;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = n.x + dx, y = n.y + dy, w = this.walkable(u, x, y);
        if (!w) continue;
        const dh = this.tile(x, y).h - h0;
        if (dh > u.jump || dh < -u.jump - 1) continue;
        const o = this.unitAt(x, y);
        if (!ghost && o && o !== u && this.hostile(u, o) && !pass) continue;
        const c = n.c + w;
        if (c > M) continue;
        const k = key(x, y), old = out.get(k);
        if (old && old.c <= c) continue;
        const nn = { x, y, c, p: n }; out.set(k, nn); open.push(nn);
      }
    }
    return out;
  }
  moveTiles(u) {
    const r = this.reach(u); const list = [];
    for (const n of r.values()) { const o = this.unitAt(n.x, n.y); if (!o || o === u) list.push(n); }
    return list;
  }
  path(u, x, y) {
    const r = this.reach(u); let n = r.get(key(x, y)); if (!n) return null;
    const p = []; while (n) { p.unshift({ x: n.x, y: n.y }); n = n.p; } return p;
  }
  // —— 武功范围 ——
  castTiles(sk, ox, oy) {
    const s = sk.shape;
    if (s.startsWith('self') || s === 'all') return [{ x: ox, y: oy }];
    const out = [];
    if (s === 'line' || s === 'cone' || s === 'row' || s === 'line3') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.inb(ox + dx, oy + dy)) out.push({ x: ox + dx, y: oy + dy });
      return out;
    }
    const [a, b] = sk.range;
    for (let dy = -b; dy <= b; dy++) for (let dx = -b; dx <= b; dx++) {
      const d = Math.abs(dx) + Math.abs(dy); if (d < a || d > b) continue;
      const t = this.ter(ox + dx, oy + dy); if (!t || t.void && sk.target !== 'enemy') continue;
      if (b === 1 && d === 1 && Math.abs(this.tile(ox + dx, oy + dy).h - this.tile(ox, oy).h) > 3) continue;
      out.push({ x: ox + dx, y: oy + dy });
    }
    return out;
  }
  area(sk, ox, oy, tx, ty) {
    const s = sk.shape, out = [];
    const push = (x, y) => { if (this.inb(x, y)) out.push({ x, y }); };
    if (s === 'single' || s === 'leap') push(tx, ty);
    else if (s.startsWith('dia') || s.startsWith('self')) {
      const r = +s.slice(-1), cx = s[0] === 's' ? ox : tx, cy = s[0] === 's' ? oy : ty;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) <= r) push(cx + dx, cy + dy);
    } else if (s === 'all') { for (const u of this.units) if (u.alive && !u.off) out.push({ x: u.x, y: u.y }); }
    else {
      const dx = Math.sign(tx - ox), dy = Math.sign(ty - oy), px = dy ? 1 : 0, py = dx ? 1 : 0;
      if (s === 'line') for (let i = 1; i <= sk.n; i++) push(ox + dx * i, oy + dy * i);
      if (s === 'line3') for (let i = 1; i <= sk.n; i++) for (let j = -1; j <= 1; j++) push(ox + dx * i + px * j, oy + dy * i + py * j);
      if (s === 'row') for (let j = -1; j <= 1; j++) push(ox + dx + px * j, oy + dy + py * j);
      if (s === 'cone') for (let i = 1; i <= sk.n; i++) for (let j = -(i - 1); j <= i - 1; j++) push(ox + dx * i + px * j, oy + dy * i + py * j);
    }
    return out;
  }
  targets(u, sk, ox, oy, tx, ty) {
    const res = [];
    for (const p of this.area(sk, ox, oy, tx, ty)) {
      let o = this.unitAt(p.x, p.y);
      if (u.x === p.x && u.y === p.y && (ox !== u.x || oy !== u.y)) o = null; // 假想站位时自己已离开
      if (p.x === ox && p.y === oy) o = u;
      if (!o || res.includes(o)) continue;
      if (sk.target === 'enemy') { if (this.hostile(u, o) && !(o.st.stealth && this.sideOf(u) === 'e' && sk.shape === 'single')) res.push(o); }
      else if (sk.target === 'ally') { if (!this.hostile(u, o)) { if (sk.eff.swap && o === u) continue; res.push(o); } }
      else if (sk.target === 'self') { if (o === u) res.push(o); }
    }
    return res;
  }
  mpCost(u, sk) { return Math.round((sk.mp || 0) * (u.passive.includes('seventy') ? 0.7 : 1)); }
  canUse(u, sk) {
    if (sk.basic) return true;
    if (u.st.silence) return false;
    if ((u.cds[sk.id] || 0) > 0) return false;
    if (u.mp < this.mpCost(u, sk)) return false;
    if (sk.gauge && (u.side !== 'p' || this.gauge < sk.gauge)) return false;
    if (sk.combo && !this.partner(u, sk)) return false;
    return true;
  }
  partner(u, sk) {
    const o = sk.combo.find(i => i !== u.id);
    const p = this.units.find(v => v.alive && !v.off && v.id === o && v.side === u.side);
    return p && man(p, u) <= 3 && !p.st.stun ? p : null;
  }
  combosOf(u) { return Object.values(SKILLS).filter(s => s.combo && s.combo.includes(u.id) && this.units.some(v => v.alive && v.side === 'p' && v !== u && s.combo.includes(v.id))); }
  // —— 伤害 ——
  adv(a, b) {
    if (!a || !b || a === b) return 0;
    return (a === 'rou' && b === 'gang') || (a === 'gang' && b === 'qiao') || (a === 'qiao' && b === 'rou') ? 1 : -1;
  }
  calc(a, d, sk, ox = a.x, oy = a.y, tiles = null) {
    const type = sk.type === null || sk.type === undefined ? a.attr : sk.type;
    const ad = this.adv(type, d.attr);
    const atk = this.stat(a, 'atk'), df = this.stat(d, 'def') * (1 - (sk.eff.ignore || 0));
    let dmg = atk * atk / (atk + df * 1.05) * sk.pow;
    dmg *= ad > 0 ? 1.22 : ad < 0 ? 0.82 : 1;
    const ho = this.tile(ox, oy).h, hd = this.tile(d.x, d.y).h, dh = Math.max(-3, Math.min(3, ho - hd));
    dmg *= 1 + dh * 0.07;
    let flank = false;
    if (Math.abs(ox - d.x) + Math.abs(oy - d.y) === 1) {
      const o = this.unitAt(d.x * 2 - ox, d.y * 2 - oy);
      if (o && o !== a && this.hostile(o, d) && !o.st.stun) { flank = true; dmg *= 1.2; }
    }
    const P = a.passive, f = 1 - a.hp / a.mhp;
    if (P.includes('berserk')) dmg *= 1 + Math.min(0.4, f * 0.5);
    if (P.includes('sorrow') && a.hp < a.mhp / 2) dmg *= 1.25;
    if (P.includes('warden') && dh > 0) dmg *= 1.1;
    if (sk.eff.sorrow) { const lover = this.units.find(v => v.id === 'xiaolongnv' && v.alive && v.side === a.side && man(v, a) <= 3); dmg *= 1 + f * 0.6 + (lover ? 0 : 0.2); }
    if (d.st.poison && this.hasTeam(a, 'venom')) dmg *= 1.12;
    if (this.bad(d) && this.hasTeam(a, 'scheme')) dmg *= 1.1;
    if (d.passive.includes('warden') && !d.movedLast) dmg *= 0.85;
    if (this.units.some(v => v.alive && !v.off && v !== d && v.side === d.side && v.passive.includes('guard') && man(v, d) === 1)) dmg *= 0.8;
    if (this.units.some(v => v.alive && !v.off && v.passive.includes('holy') && this.hostile(v, a) && Math.abs(v.x - ox) + Math.abs(v.y - oy) === 1)) dmg *= 0.85;
    let hit = 94 + (this.stat(a, 'agi') - this.stat(d, 'agi')) * 0.7 - (this.ter(d.x, d.y).cover || 0) - d.eva;
    if (d.st.evade) hit -= 28; if (a.st.blind) hit -= 35;
    if (d.passive.includes('lingbo')) hit -= 20; if (d.passive.includes('sunflower') && !d.flags_mad) hit -= 18;
    let crit = 6 + Math.max(0, this.stat(a, 'agi') - this.stat(d, 'agi')) * 0.5 + a.crit + (sk.eff.crit || 0);
    if (this.units.some(v => v.alive && !v.off && v.passive.includes('plume') && v.side === a.side && man(v, a) <= 2)) { hit += 10; crit += 10; }
    if (sk.ult || sk.combo) hit += 18;
    if (sk.eff.sure || d.st.stun) hit = 100;
    hit = Math.max(35, Math.min(100, hit)); crit = Math.max(0, Math.min(80, crit));
    return { dmg: Math.max(1, dmg), hit, crit, ad, flank, dh, hits: sk.eff.hits || 1 };
  }
  hasTeam(a, p) { return this.units.some(v => v.alive && v.side === a.side && v.passive.includes(p)); }
  // —— 时序 ——
  nextTurn(ev) {
    for (let guard = 0; guard < 400; guard++) {
      if (this.over) return null;
      const act = this.units.filter(u => u.alive && !u.off);
      let best = null, bt = 1e9;
      for (const u of act) { const t = Math.max(0, (100 - u.ct)) / Math.max(5, this.stat(u, 'agi')); if (t < bt - 1e-9) { bt = t; best = u; } }
      const back = this.units.filter(u => u.alive && u.off).sort((a, b) => a.backAt - b.backAt)[0];
      if (back && (!best || back.backAt <= this.time + bt)) { this.comeBack(back, ev); continue; }
      if (!best) return null;
      for (const u of act) u.ct += this.stat(u, 'agi') * bt;
      this.time += bt;
      const r = Math.floor(this.time / ROUND) + 1;
      if (r > this.round) { this.round = r; ev.push({ t: 'round', n: r }); this.triggers(ev); this.check(); if (this.over) return null; if (!best.alive) continue; }
      best.ct = Math.max(best.ct, 100);
      const ok = this.beginTurn(best, ev);
      this.triggers(ev); this.check(); if (this.over) return null;
      if (ok && !best.alive) continue;
      if (ok) { this.cur = best.uid; return best; }
    }
    return null;
  }
  queue(n = 10) {
    const s = this.units.filter(u => u.alive && !u.off).map(u => ({ u, ct: u.ct, a: Math.max(5, this.stat(u, 'agi')) })), out = [];
    while (out.length < n && s.length) {
      let b = null, bt = 1e9;
      for (const o of s) { const t = Math.max(0, 100 - o.ct) / o.a; if (t < bt - 1e-9) { bt = t; b = o; } }
      for (const o of s) o.ct += o.a * bt;
      b.ct -= 100; out.push(b.u);
    }
    return out;
  }
  comeBack(u, ev) {
    const p = this.freeNear(u.x, u.y); u.off = false; u.x = p.x; u.y = p.y; u.ct = Math.max(u.ct, 60);
    ev.push({ t: 'ret', u: u.uid, x: u.x, y: u.y });
    if (!u.fellOnce) {
      u.fellOnce = true; const h = Math.round(u.mhp * 0.35); u.hp = Math.min(u.mhp, u.hp + h);
      ev.push({ t: 'text', u: u.uid, s: '坠崖奇遇！', c: 'gold' }); ev.push({ t: 'heal', u: u.uid, v: h });
      this.addSt(u, { k: 'atkUp', turns: 3 }, ev); this.addGauge(2, ev);
    }
  }
  beginTurn(u, ev) {
    u.moved = false; u.acted = false;
    for (const k in u.cds) if (u.cds[k] > 0) u.cds[k]--;
    const P = u.passive;
    if (P.includes('jiuyang')) { this.heal(u, u.mhp * 0.06, ev, true); u.mp = Math.min(u.mmp, u.mp + 8); }
    if (P.includes('seventy')) this.heal(u, u.mhp * 0.04, ev, true);
    if (u.regen) this.heal(u, u.mhp * u.regen, ev, true);
    if (u.st.regen) this.heal(u, u.mhp * 0.08, ev, true);
    if (u.side === 'p') u.mp = Math.min(u.mmp, u.mp + 3);
    if (P.includes('wise') && u.side === 'p' && rnd() < 0.35) { this.addGauge(1, ev); ev.push({ t: 'text', u: u.uid, s: '妙计', c: 'gold' }); }
    const bf = u.boss >= 2 ? 0.4 : u.boss ? 0.6 : 1;
    for (const [k, p] of [['poison', 0.08], ['burn', 0.07], ['bleed', 0.06], ['rune', 0.08]]) {
      if (u.st[k] && u.alive) { const v = u.st[k].v || p; this.damage(u, Math.max(1, u.mhp * v * bf), null, ev, { dot: STATUS[k].n }); }
    }
    if (!u.alive) return false;
    if (u.st.stun) { ev.push({ t: 'text', u: u.uid, s: '动弹不得', c: 'gray' }); this.endTurn(u, ev, true); return false; }
    ev.push({ t: 'turn', u: u.uid });
    return true;
  }
  endTurn(u, ev, skipped = false) {
    if (u.alive && !u.off) {
      const t = this.ter(u.x, u.y);
      if (!skipped) {
        if (t.poison) this.addSt(u, { k: 'poison', turns: 2 }, ev);
        if (t.burn) this.addSt(u, { k: 'burn', turns: 2 }, ev);
        if (t.heal) this.heal(u, u.mhp * 0.1, ev);
      }
      for (const k in u.st) { u.st[k].turns--; if (u.st[k].turns <= 0) { delete u.st[k]; ev.push({ t: 'stoff', u: u.uid, k }); } }
      if (t.rift && !skipped) {
        const free = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const q = this.ter(x, y); if (q.cost && !q.rift && !this.unitAt(x, y)) free.push({ x, y }); }
        if (free.length) { const p = free[Math.floor(rnd() * free.length)]; ev.push({ t: 'warp', u: u.uid, from: { x: u.x, y: u.y }, to: p }); u.x = p.x; u.y = p.y; u.ct += 25; }
      }
    }
    u.movedLast = u.moved;
    u.ct -= u.moved && u.acted ? 100 : u.moved || u.acted ? 88 : 72;
    if (skipped) u.ct = Math.max(0, u.ct);
    this.cur = null;
    this.triggers(ev); this.check();
  }
  // —— 行动 ——
  move(u, x, y, ev) {
    const p = this.path(u, x, y); if (!p) return false;
    u.prev = { x: u.x, y: u.y, face: u.face };
    if (p.length > 1) { const a = p[p.length - 2], b = p[p.length - 1]; this.face(u, b.x - a.x, b.y - a.y); }
    u.x = x; u.y = y; u.moved = true; ev.push({ t: 'move', u: u.uid, path: p });
    return true;
  }
  undo(u) { if (!u.prev || !u.moved || u.acted) return false; u.x = u.prev.x; u.y = u.prev.y; u.face = u.prev.face; u.moved = false; u.prev = null; return true; }
  face(u, dx, dy) { const v = dx - dy; if (v) u.face = v > 0 ? 1 : -1; }
  addGauge(n, ev) { const o = this.gauge; this.gauge = Math.max(0, Math.min(GAUGE_MAX, this.gauge + n)); if (o !== this.gauge) ev.push({ t: 'gauge', v: this.gauge }); }
  use(u, id, tx, ty, ev) {
    const sk = SKILLS[id], e = sk.eff;
    u.mp -= u.mmp >= 900 ? 0 : this.mpCost(u, sk);
    if (sk.cd) u.cds[id] = sk.cd + 1;
    if (sk.gauge) this.addGauge(-sk.gauge, ev);
    u.acted = true; u.prev = null;
    const partner = sk.combo ? this.partner(u, sk) : null;
    if (tx !== u.x || ty !== u.y) this.face(u, tx - u.x, ty - u.y);
    const tg = this.targets(u, sk, u.x, u.y, tx, ty);
    ev.push({ t: 'act', u: u.uid, id, tx, ty, area: this.area(sk, u.x, u.y, tx, ty), tg: tg.map(o => o.uid), partner: partner ? partner.uid : 0 });
    if (u.st.stealth && sk.target === 'enemy') delete u.st.stealth;
    if (e.flaky && rnd() > e.flaky) { ev.push({ t: 'text', u: u.uid, s: '不灵了……', c: 'gray' }); u.mp += Math.round(sk.mp / 2); ev.push({ t: 'actEnd', u: u.uid }); this.after(ev); return; }
    if (sk.shape === 'leap') {
      const d = tg[0] || { x: tx, y: ty }; let best = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = d.x + dx, y = d.y + dy, t = this.ter(x, y), o = this.unitAt(x, y);
        if (!t || !t.cost || (o && o !== u) || Math.abs(this.tile(x, y).h - this.tile(d.x, d.y).h) > 3) continue;
        const c = Math.abs(x - u.x) + Math.abs(y - u.y); if (!best || c < best.c) best = { x, y, c };
      }
      if (best && (best.x !== u.x || best.y !== u.y)) { ev.push({ t: 'leap', u: u.uid, from: { x: u.x, y: u.y }, to: { x: best.x, y: best.y } }); u.x = best.x; u.y = best.y; this.face(u, d.x - u.x, d.y - u.y); }
    }
    let landed = 0;
    if (sk.target === 'enemy') {
      let pow = sk.pow;
      if (e.dice) { const n = 1 + Math.floor(rnd() * 6); ev.push({ t: 'dice', u: u.uid, n }); pow = 0.55 + n * 0.22; if (n === 1) this.damage(u, u.mhp * 0.1, null, ev, {}); sk._n = n; }
      const S = pow === sk.pow ? sk : Object.assign({}, sk, { pow });
      if (e.six) { for (let i = 0; i < e.six; i++) { const al = tg.filter(o => o.alive); if (!al.length) break; const o = al[Math.floor(rnd() * al.length)]; landed += this.strike(u, o, S, ev) ? 1 : 0; } }
      else for (const o of tg) {
        for (let i = 0; i < (e.hits || 1); i++) { if (!o.alive || o.off || !u.alive) break; if (this.strike(u, o, S, ev, i)) landed++; }
        if (e.dice && sk._n === 6 && o.alive) this.addSt(o, { k: 'stun', turns: 1 }, ev);
      }
      const dual = u.passive.includes('dual40') ? 0.4 : u.passive.includes('dual30') ? 0.3 : 0;
      if (dual && !sk.ult && !sk.combo && sk.pow > 0 && u.alive && rnd() < dual) {
        const al = tg.filter(o => o.alive && !o.off);
        if (al.length) { ev.push({ t: 'text', u: u.uid, s: '左右互搏', c: 'gold' }); for (const o of al) this.strike(u, o, Object.assign({}, sk, { pow: sk.pow * 0.6, eff: {} }), ev); }
      }
      if (landed && u.side === 'p') this.addGauge(1, ev);
      if (e.silver && u.side === 'p' && tg.length) { this.silver += e.silver; ev.push({ t: 'text', u: u.uid, s: '骗到银两 ' + e.silver, c: 'gold' }); }
    } else {
      for (const o of tg) {
        if (e.heal) this.heal(o, o.mhp * e.heal * (sk.target === 'self' ? 1 : 0.75 + this.stat(u, 'atk') / (this.stat(u, 'atk') + 110) * 0.6), ev);
        if (e.healMp) { o.mp = Math.min(o.mmp, o.mp + e.healMp); ev.push({ t: 'mp', u: o.uid, v: e.healMp }); }
        if (e.cleanse) this.cleanse(o, ev);
        if (e.haste) { o.ct += e.haste; ev.push({ t: 'text', u: o.uid, s: '提前行动', c: 'gold' }); }
        if (e.st) for (const s of e.st) this.addSt(o, s, ev, u);
        if (e.swap && o !== u) { const a = { x: u.x, y: u.y }, b = { x: o.x, y: o.y }; u.x = b.x; u.y = b.y; o.x = a.x; o.y = a.y; ev.push({ t: 'swap', a: u.uid, b: o.uid, pa: b, pb: a }); }
      }
    }
    if (u.alive) {
      if (e.selfSt) for (const s of e.selfSt) this.addSt(u, s, ev, u);
      if (e.selfHeal) this.heal(u, u.mhp * e.selfHeal, ev);
      if (e.selfDmg) this.damage(u, Math.min(u.hp - 1, u.mhp * e.selfDmg), null, ev, { quiet: true });
      if (e.heal2) { this.heal(u, u.mhp * e.heal2, ev); if (partner) this.heal(partner, partner.mhp * e.heal2, ev); }
    }
    if (partner) { partner.ct = Math.max(0, partner.ct - 15); }
    ev.push({ t: 'actEnd', u: u.uid });
    this.after(ev);
  }
  after(ev) { this.triggers(ev); this.check(); }
  strike(a, d, sk, ev, idx = 0) {
    const e = sk.eff, c = this.calc(a, d, sk);
    const dist = man(a, d);
    if (d.passive.includes('foresee') && dist === 1 && !d.st.stun && !e.sure && !sk.ult && !sk.combo && sk.pow > 0 && rnd() < 0.35) {
      ev.push({ t: 'text', u: d.uid, s: '破招！', c: 'gold' }); ev.push({ t: 'miss', u: d.uid, src: a.uid });
      const cc = this.calc(d, a, SKILLS[d.basic]); ev.push({ t: 'counter', u: d.uid, tgt: a.uid });
      this.damage(a, cc.dmg * 0.8, d, ev, { fx: 'sword', nored: true }); return false;
    }
    if (sk.pow > 0) {
      if (rnd() * 100 >= c.hit) { ev.push({ t: 'miss', u: d.uid, src: a.uid }); return false; }
      const crit = rnd() * 100 < c.crit;
      let dmg = c.dmg * (crit ? 1.5 : 1) * (0.94 + rnd() * 0.12);
      if (d.st.redirect && dmg > 0) {
        delete d.st.redirect; ev.push({ t: 'text', u: d.uid, s: '乾坤大挪移', c: 'gold' }); ev.push({ t: 'miss', u: d.uid, src: a.uid, q: 1 });
        this.damage(a, dmg * 0.9, d, ev, { fx: 'taichi', nored: true }); return false;
      }
      let refl = 0; if (d.st.reflect) { refl = dmg * 0.45; dmg *= 0.65; }
      const thorn = d.thorns && dist === 1 ? dmg * d.thorns : 0;
      const real = this.damage(d, dmg, a, ev, { crit, ad: c.ad, flank: c.flank, fx: sk.fx, idx });
      if (refl) { ev.push({ t: 'text', u: d.uid, s: '斗转星移', c: 'gold' }); this.damage(a, refl, d, ev, { fx: 'star', nored: true }); }
      if (thorn) this.damage(a, thorn, d, ev, { nored: true, quiet: true });
      if (e.lifesteal && a.alive) this.heal(a, real * e.lifesteal, ev);
    } else ev.push({ t: 'touch', u: d.uid, fx: sk.fx });
    if (!d.alive) return true;
    if (e.drainMp) { const v = Math.min(d.mp, e.drainMp); if (d.mmp < 900) d.mp -= v; if (e.gainMp) { a.mp = Math.min(a.mmp, a.mp + e.drainMp); ev.push({ t: 'mp', u: a.uid, v: e.drainMp }); } }
    if (e.st) for (const s of e.st) this.addSt(d, s, ev, a);
    if (e.push) this.push(a, d, e.push, ev);
    if (e.pull && d.alive) this.pull(a, d, e.pull, ev);
    return true;
  }
  push(a, d, n, ev) {
    let dx = d.x - a.x, dy = d.y - a.y;
    if (Math.abs(dx) >= Math.abs(dy)) { dx = Math.sign(dx); dy = 0; } else { dx = 0; dy = Math.sign(dy); }
    if (!dx && !dy) return;
    if (d.boss >= 3) n = Math.min(n, 1);
    const from = { x: d.x, y: d.y }; let x = d.x, y = d.y, col = false, steps = n, iced = false;
    for (let i = 0; i < steps; i++) {
      const nx = x + dx, ny = y + dy, t = this.ter(nx, ny);
      if (t && t.void) { ev.push({ t: 'push', u: d.uid, from, to: { x, y } }); d.x = x; d.y = y; this.fall(d, nx, ny, a, ev); return; }
      if (!t || !t.cost && !(t.water && d.passive.includes('lingbo')) || this.unitAt(nx, ny) || this.tile(nx, ny).h - this.tile(x, y).h > 1) { col = true; break; }
      x = nx; y = ny;
      if (t.tile === 'ice' && !iced) { iced = true; steps += 2; }
    }
    if (x !== from.x || y !== from.y) { d.x = x; d.y = y; ev.push({ t: 'push', u: d.uid, from, to: { x, y }, col }); }
    if (col) {
      const o = this.unitAt(x + dx, y + dy);
      ev.push({ t: 'bump', u: d.uid, dx, dy });
      this.damage(d, d.mhp * (d.boss ? 0.04 : 0.08) + this.stat(a, 'atk') * 0.12, null, ev, { label: '撞击' });
      if (o && this.hostile(a, o)) this.damage(o, o.mhp * (o.boss ? 0.03 : 0.06) + this.stat(a, 'atk') * 0.08, null, ev, { label: '撞击' });
    }
    const dh = this.tile(from.x, from.y).h - this.tile(d.x, d.y).h;
    if (d.alive && dh >= 2) this.damage(d, d.mhp * 0.05 * dh * (d.boss ? 0.5 : 1), null, ev, { label: '摔落' });
  }
  fall(d, nx, ny, a, ev) {
    ev.push({ t: 'fall', u: d.uid, to: { x: nx, y: ny } });
    if (d.side === 'p' || d.side === 'n') { d.off = true; d.backAt = this.time + ROUND * 0.9; d.st = {}; }
    else if (d.boss || d.id === 'yanglianting') { ev.push({ t: 'ret', u: d.uid, x: d.x, y: d.y }); ev.push({ t: 'text', u: d.uid, s: '攀住崖边', c: 'gray' }); this.damage(d, d.mhp * (d.boss >= 3 ? 0.07 : 0.14), null, ev, {}); d.ct = Math.min(d.ct, 10); }
    else { this.stats.falls++; d.hp = 0; this.die(d, a, ev, true); }
  }
  pull(a, d, n, ev) {
    const from = { x: d.x, y: d.y };
    for (let i = 0; i < n; i++) {
      if (man(a, d) <= 1) break;
      const opts = [[Math.sign(a.x - d.x), 0], [0, Math.sign(a.y - d.y)]].filter(v => v[0] || v[1]);
      if (Math.abs(a.y - d.y) > Math.abs(a.x - d.x)) opts.reverse();
      let ok = false;
      for (const [dx, dy] of opts) { const x = d.x + dx, y = d.y + dy, t = this.ter(x, y); if (t && t.cost && !this.unitAt(x, y)) { d.x = x; d.y = y; ok = true; break; } }
      if (!ok) break;
    }
    if (d.x !== from.x || d.y !== from.y) ev.push({ t: 'push', u: d.uid, from, to: { x: d.x, y: d.y }, pull: 1 });
  }
  heal(u, v, ev, quiet) {
    if (!u.alive) return; v = Math.round(v); const o = u.hp; u.hp = Math.min(u.mhp, u.hp + v);
    if (u.hp > o || !quiet) ev.push({ t: 'heal', u: u.uid, v: u.hp - o });
  }
  cleanse(u, ev) { for (const k of Object.keys(u.st)) if (STATUS[k].bad) { delete u.st[k]; ev.push({ t: 'stoff', u: u.uid, k }); } }
  addSt(u, s, ev, src) {
    if (!u.alive) return;
    if (s.chance !== undefined && s.chance < 1 && rnd() >= s.chance * (u.boss >= 2 ? 0.6 : 1)) return;
    let k = s.k, turns = s.turns;
    const bad = STATUS[k].bad;
    if (bad && u.immune.includes(k)) { ev.push({ t: 'text', u: u.uid, s: '无效', c: 'gray' }); return; }
    if (k === 'taintd' && u.boss) k = 'weak';
    if (k === 'stun' && u.boss >= 2) { k = 'slow'; turns = 2; if (u.immune.includes(k)) return; }
    if (k === 'stun' && u.lastStun && this.time - u.lastStun < ROUND * 1.6) { ev.push({ t: 'text', u: u.uid, s: '冲开穴道', c: 'gray' }); return; }
    if (k === 'stun') u.lastStun = this.time;
    const o = u.st[k];
    u.st[k] = { turns: Math.max(o ? o.turns : 0, turns), v: s.v || (o && o.v) || 0, src: src ? src.uid : 0 };
    ev.push({ t: 'st', u: u.uid, k, bad: bad ? 1 : 0 });
  }
  damage(u, v, src, ev, o = {}) {
    if (!u.alive) return 0;
    v = Math.max(1, Math.round(v)); const before = u.hp; u.hp -= v; u.hurt = true;
    let saved = null;
    if (u.hp <= 0) {
      if (u.passive.includes('decoy') && !u.usedDecoy) { u.usedDecoy = true; u.hp = 1; saved = '李代桃僵'; }
      else if (u.passive.includes('lucky') && (u.luckyN || 0) < 2 && rnd() < 0.5) { u.luckyN = (u.luckyN || 0) + 1; u.hp = 1; saved = '福大命大'; }
      else if (u.passive.includes('revive') && !u.usedRevive) { u.usedRevive = true; u.hp = Math.round(u.mhp * 0.4); saved = '神照重生'; }
      else u.hp = 0;
    }
    ev.push({ t: 'hit', u: u.uid, src: src ? src.uid : 0, v, crit: !!o.crit, ad: o.ad || 0, flank: !!o.flank, fx: o.fx, dot: o.dot, label: o.label, idx: o.idx || 0, hp: u.hp, quiet: o.quiet });
    if (saved) ev.push({ t: 'text', u: u.uid, s: saved, c: 'gold' });
    if (u.side === 'p' && src && v > u.mhp * 0.2) this.addGauge(1, ev);
    if (u.hp <= 0) this.die(u, src, ev);
    return Math.min(before, v);
  }
  die(u, src, ev, fell) {
    u.alive = false; u.st = {};
    ev.push({ t: 'dead', u: u.uid, fell: !!fell });
    if (u.side === 'e') {
      this.stats.kills++; this.silver += 6 + (u.boss ? 14 * u.boss : 0); this.addGauge(1, ev);
      if (src && src.side === 'p' && src.passive.includes('fox')) { src.ct += 45; ev.push({ t: 'text', u: src.uid, s: '飞狐', c: 'gold' }); }
      if (u.id === 'yanglianting') { const d = this.find('dongfang'); if (d) { d.flags_mad = true; ev.push({ t: 'text', u: d.uid, s: '莲弟！！', c: 'red' }); } }
    }
    for (const v of this.units) if (v.st.taunt && v.st.taunt.src === u.uid) delete v.st.taunt;
  }
  useItem(u, id, o, ev) {
    const e = ITEMS[id].eff; this.items[id]--; if (!this.items[id]) delete this.items[id];
    u.acted = true; u.prev = null;
    ev.push({ t: 'act', u: u.uid, item: id, tx: o.x, ty: o.y, area: [{ x: o.x, y: o.y }], tg: [o.uid] });
    if (e.revive) { o.alive = true; o.hp = Math.round(o.mhp * e.revive); o.ct = 30; const p = this.freeNear(u.x, u.y); o.x = p.x; o.y = p.y; o.st = {}; ev.push({ t: 'ret', u: o.uid, x: o.x, y: o.y, revive: 1 }); }
    if (e.heal) this.heal(o, o.mhp * e.heal, ev);
    if (e.healMp) { o.mp = Math.min(o.mmp, o.mp + e.healMp); ev.push({ t: 'mp', u: o.uid, v: e.healMp }); }
    if (e.cleanse) this.cleanse(o, ev);
    if (e.gauge) this.addGauge(e.gauge, ev);
    ev.push({ t: 'actEnd', u: u.uid });
    this.after(ev);
  }
  // —— 剧情触发 ——
  triggers(ev) {
    for (const [i, e] of (this.ch.events || []).entries()) {
      if (this.fired[i]) continue;
      const w = e.when; let ok = false;
      if (w.round) ok = this.round >= w.round;
      else if (w.hp) { const u = this.units.find(v => v.id === w.hp[0] && (!w.hp[2] || v.tag === w.hp[2])); ok = u && u.hp <= u.mhp * w.hp[1]; }
      else if (w.dead) ok = [].concat(w.dead).every(id => { const l = this.units.filter(v => v.id === id); return l.length && l.every(v => !v.alive); });
      else if (w.left) ok = this.living('e').length <= w.left;
      if (ok && (w.need || e.need)) ok = [].concat(w.need || e.need).every(id => this.find(id));
      if (ok && w.after !== undefined) ok = this.fired[w.after];
      if (!ok) continue;
      this.fired[i] = 1;
      for (const d of e.do) this.runDo(d, ev);
    }
  }
  runDo(d, ev) {
    if (d.say) ev.push({ t: 'say', lines: d.say });
    if (d.spawn) for (const s of d.spawn) { const u = s.side === 'p' ? this.addHero(s.id, s.x, s.y, this.units.find(v => v.side === 'p').lv, s.train, s.equip) : this.addUnit(s); if (s.ct) u.ct = s.ct; ev.push({ t: 'spawn', u: u.uid }); }
    if (d.join) { const u = this.units.find(v => v.id === d.join && v.alive && v.side !== 'p'); if (u) { const L = this.units.find(v => v.side === 'p').lv, s = heroStats(d.join, L); Object.assign(u, s); u.hp = s.mhp; u.mp = s.mmp; u.side = 'p'; u.hero = true; u.boss = 0; u.lv = L; u.skills = heroSkills(d.join, L); u.ult = UNITS[d.join].ult; u.st = {}; ev.push({ t: 'join', u: u.uid }); } }
    if (d.leave) for (const id of [].concat(d.leave)) for (const u of this.units) if (u.id === id && u.alive && u.side === 'e') { u.alive = false; u.left = true; ev.push({ t: 'leave', u: u.uid }); }
    if (d.ally) for (const id of d.ally) for (const u of this.units) if (u.id === id && u.side === 'e') { if (u.alive) { u.side = 'n'; u.ai = 'rush'; u.st = {}; u.hp = Math.max(u.hp, Math.round(u.mhp * 0.6)); ev.push({ t: 'join', u: u.uid, n: 1 }); } }
    if (d.gauge) this.addGauge(d.gauge, ev);
    if (d.heal) for (const u of this.units) if (u.alive && u.side === 'p') this.heal(u, u.mhp * d.heal, ev);
    if (d.buff) for (const u of this.units) if (u.alive && u.side === 'p') this.addSt(u, { k: d.buff, turns: d.turns || 3 }, ev);
    if (d.st) { const u = this.find(d.st[0]); if (u) this.addSt(u, { k: d.st[1], turns: d.st[2] || 2 }, ev); }
    if (d.obj) { this.objective = d.obj; ev.push({ t: 'obj', s: d.obj }); }
    if (d.win) this.win = d.win;
    if (d.mad) { const u = this.find(d.mad); if (u) u.flags_mad = true; }
    if (d.rage) for (const u of this.units) if (u.alive && u.side === 'e') u.ai = 'rush';
    if (d.rift) { const free = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const q = this.tile(x, y); if (TERRAIN[q.t].cost && q.t !== 'X' && !this.unitAt(x, y)) free.push(q); } for (let i = 0; i < d.rift && free.length; i++) free.splice(Math.floor(rnd() * free.length), 1)[0].t = 'X'; ev.push({ t: 'tiles' }); }
    if (d.strikeAll) for (const u of this.units) if (u.alive && u.side === 'e' && !u.off) this.damage(u, u.mhp * d.strikeAll, null, ev, { fx: 'sword' });
    if (d.end) this.over = d.end;
  }
  check() {
    if (this.over) return this.over;
    const P = this.units.filter(u => u.side === 'p' && u.alive);
    if (!P.length) return this.over = 'lose';
    for (const id of this.protect) { const u = this.units.find(v => v.id === id); if (u && !u.alive && !u.left) { this.loseWhy = UNITS[id].name + '倒下了'; return this.over = 'lose'; } }
    const w = this.win;
    if (w.type === 'rout') { if (!this.units.some(u => u.side === 'e' && u.alive)) this.over = 'win'; }
    else if (w.type === 'kill') { if (w.ids.every(id => { const l = this.units.filter(u => u.id === id && u.side === 'e'); return l.length && l.every(u => !u.alive); })) this.over = 'win'; }
    else if (w.type === 'survive') { if (this.round > w.rounds) this.over = 'win'; else if (w.orKill && this.units.filter(u => w.orKill.includes(u.id)).every(u => !u.alive) && this.units.some(u => w.orKill.includes(u.id))) this.over = 'win'; }
    if (!this.over && w.type !== 'rout' && !this.units.some(u => u.side === 'e' && u.alive)) { if (!(this.ch.events || []).some((e, i) => !this.fired[i] && e.do.some(d => d.spawn) && e.when.round)) this.over = 'win'; }
    return this.over;
  }
  // —— 存取 ——
  dump() { const { units, uid, time, round, gauge, fired, flags, silver, stats, objective, win, items, diff } = this; return JSON.parse(JSON.stringify({ units, uid, time, round, gauge, fired, flags, silver, stats, objective, win, items, diff, tiles: this.tiles.map(t => t.t).join('') })); }
  static load(ch, d) { const b = new Battle(ch, { diff: d.diff }); const { tiles, ...o } = d; b.cur = null; Object.assign(b, JSON.parse(JSON.stringify(o))); [...tiles].forEach((t, i) => b.tiles[i].t = t); return b; }

  // —— 电脑行动 ——
  think(u, level = 1) {
    const foes = this.units.filter(o => o.alive && !o.off && this.hostile(u, o) && !(o.st.stealth && this.sideOf(u) === 'e'));
    const pos = u.st.root ? [{ x: u.x, y: u.y, c: 0 }] : this.moveTiles(u);
    let sks = [u.basic, ...u.skills]; if (u.side === 'p' && u.hero) { if (u.ult) sks.push(u.ult); sks.push(...this.combosOf(u).map(s => s.id)); }
    sks = sks.map(i => SKILLS[i]).filter(s => this.canUse(u, s));
    const taunt = u.st.taunt ? this.byUid(u.st.taunt.src) : null;
    const friends = this.units.filter(o => o.alive && !o.off && !this.hostile(u, o));
    let best = null;
    const nearest = (x, y) => foes.reduce((m, o) => Math.min(m, Math.abs(o.x - x) + Math.abs(o.y - y)), 99);
    for (const p of pos) {
      const t = this.ter(p.x, p.y), hh = this.tile(p.x, p.y).h;
      let ps = hh * 0.8 + (t.cover || 0) * 0.12 - (t.poison && !u.immune.includes('poison') ? 8 : 0) - (t.burn ? 8 : 0) + (t.heal && u.hp < u.mhp ? 5 : 0) - (t.rift ? 3 : 0) - p.c * 0.05;
      for (const sk of sks) {
        if (sk.target === 'enemy' && !foes.length) continue;
        const casts = this.castTiles(sk, p.x, p.y);
        for (const c of casts) {
          if (sk.shape === 'single' || sk.shape === 'leap') { const o = (c.x === p.x && c.y === p.y) ? u : this.unitAt(c.x, c.y); if (!o || o === u && sk.target === 'enemy') continue; }
          const tg = this.targets(u, sk, p.x, p.y, c.x, c.y);
          if (!tg.length) continue;
          let s = 0;
          if (sk.target === 'enemy') {
            for (const o of tg) {
              if (taunt && taunt.alive && o !== taunt) s -= 60;
              if (sk.pow > 0) {
                const k = this.calc(u, o, sk, p.x, p.y); const hits = sk.eff.six ? 3 / tg.length : k.hits; const ex = k.dmg * hits * k.hit / 100 * (1 + k.crit / 200) * (sk.eff.flaky || 1) * (sk.eff.dice ? 2 : 1);
                s += Math.min(ex, o.hp) / o.mhp * 70 + Math.min(ex, o.hp) * 0.12; if (ex >= o.hp * 0.96) s += 34 + (o.boss || 0) * 12;
                if (o.st.reflect) s -= 14; if (o.st.redirect) s -= 22;
                if (o.hp / o.mhp < 0.35) s += 5;
              }
              if (sk.eff.st) for (const q of sk.eff.st) if (!o.st[q.k] && !o.immune.includes(q.k)) s += ({ stun: 22, root: 5, silence: 8, poison: 8, rune: 11, burn: 6, bleed: 6, blind: 8, weak: 7, break: 6, slow: 8, taunt: 4, taintd: 20 }[q.k] || 0) * (q.chance || 1) * (o.boss >= 2 ? 0.7 : 1);
              if (sk.eff.push) { const dx = Math.sign(o.x - p.x), dy = Math.sign(o.y - p.y); for (let i = 1; i <= sk.eff.push; i++) { const q = this.ter(o.x + dx * i, o.y + dy * i); if (q && q.void && !(dx && dy)) { s += o.side === 'e' && !o.boss ? 60 : 4; break; } } }
            }
            s -= (sk.mp || 0) * (u.mmp >= 900 ? 0 : 0.12) + (sk.gauge ? (sk.gauge) * 3.2 : 0) + (sk.eff.selfDmg ? 4 : 0);
          } else {
            for (const o of tg) {
              const miss = 1 - o.hp / o.mhp;
              if (sk.eff.heal) s += miss > 0.25 ? Math.min(miss, sk.eff.heal) * 95 + (miss > 0.6 ? 14 : 0) : miss * 8;
              if (sk.eff.cleanse && this.bad(o)) s += 8;
              if (sk.eff.st) for (const q of sk.eff.st) if (!o.st[q.k]) s += { atkUp: 7, defUp: 6, agiUp: 8, evade: 5, regen: 5, stealth: o.hp < o.mhp * 0.4 ? 9 : 1, redirect: 14, reflect: 18 }[q.k] || 0;
              if (sk.eff.haste && o !== u) s += 12;
              if (sk.eff.swap) s -= 6;
            }
            if (nearest(p.x, p.y) > 7) s *= 0.35;
            s -= (sk.mp || 0) * (u.mmp >= 900 ? 0 : 0.15) + (sk.gauge || 0) * 3.4;
          }
          const far = sk.target === 'enemy' && sk.range[1] > 1 ? Math.min(4, nearest(p.x, p.y)) * 1.2 : 0;
          s += ps + far + rnd() * (level ? 3 : 8);
          if (s > 4 && (!best || s > best.s)) best = { s, x: p.x, y: p.y, id: sk.id, tx: c.x, ty: c.y };
        }
      }
    }
    if (best) { u.woke = true; return best; }
    // 未能出手：按性情走位
    if (u.side !== 'p') {
      if (u.ai === 'guard') { return { x: u.x, y: u.y }; }
      if (u.ai === 'hold' && !u.woke && !u.hurt) {
        const a = u.aggro || u.mov + 4;
        if (nearest(u.x, u.y) > a) return { x: u.x, y: u.y };
        u.woke = true;
      }
    }
    if (!foes.length) return { x: u.x, y: u.y };
    // 朝最近的敌人走
    const all = this.reach(u, 60, true); let goal = null;
    for (const o of foes) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = all.get(key(o.x + dx, o.y + dy)); if (n && (!goal || n.c < goal.c)) goal = n; }
    if (goal) {
      const rs = new Map(pos.map(p => [key(p.x, p.y), p])); let n = goal; while (n && !rs.has(key(n.x, n.y))) n = n.p;
      if (n) return { x: n.x, y: n.y };
    }
    let bp = null; for (const p of pos) { const d = nearest(p.x, p.y); if (!bp || d < bp.d) bp = { x: p.x, y: p.y, d }; }
    return bp || { x: u.x, y: u.y };
  }
  autoTurn(u, ev) {
    const p = this.think(u);
    if (p.x !== u.x || p.y !== u.y) this.move(u, p.x, p.y, ev);
    if (p.id) this.use(u, p.id, p.tx, p.ty, ev);
    if (!this.over && u.alive) this.endTurn(u, ev); else if (u.alive) this.cur = null;
    return p;
  }
}
