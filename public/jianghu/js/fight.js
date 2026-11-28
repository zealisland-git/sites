// 战斗界面
import { Battle, STATUS, GAUGE_MAX } from './engine.js';
import { SKILLS } from './skills.js';
import { UNITS, PASSIVES } from './units.js';
import { ITEMS } from './items.js';
import { TERRAIN } from './terrain.js';
import { Board } from './board.js';
import { $ui, $over, el, esc, F, P, fill, on, toast, tagA, ATTR, confirmBox, wait } from './ui.js';
import { sfx, playMusic } from './audio.js';
import { playStory } from './story.js';
import { S, SET, save, level, trainOf } from './store.js';

const cv = document.getElementById('board');
let board = null;
export function getBoard() { return board; }

export class Fight {
  constructor(ch, opts) {
    this.ch = ch; this.auto = false;
    if (opts.resume) { this.b = Battle.load(ch, opts.resume); this.resumed = true; }
    else this.b = new Battle(ch, { diff: S.diff, level: level(), items: S.bag, party: opts.party.map(id => ({ id, train: trainOf(id), equip: S.equip[id] })), gear: id => ({ train: trainOf(id), equip: S.equip[id] }) });
  }
  async run() {
    const b = this.b; cv.hidden = false;
    const hooks = {
      sfx, round: n => this.setObj(), turn: u => { this.drawOrder(u); this.showMe(u); }, name: (u, n, sk) => this.skillName(u, n, sk), cutin: (u, sk, p) => this.cutin(u, sk, p),
      gauge: () => this.drawGauge(), say: async l => { this.lock(true); await playStory(l, { inBattle: true }); this.lock(false); }, obj: s => { this.setObj(); toast('目标更新：' + s); }, update: () => this.meU && this.showMe(this.meU), dead: () => this.drawOrder(), dice: n => this.dice(n),
    };
    board = this.board = new Board(cv, hooks); board.speed = SET.speed; board.attach(b, this.ch.scene || 'mountain'); board.start();
    this.hud(); this.bind(); playMusic(this.ch.music || 'war');
    if (!this.resumed) { await this.banner('开 战', b.objective); if (S.ch === 0 && !this.ch.spar) this.hint('点蓝格移动，再选下方招式出手。拖动可移视角，滚轮或双指可缩放。'); else if (this.ch.tips) this.hint(this.ch.tips[Math.floor(Math.random() * this.ch.tips.length)]); }
    if (this.resumed && b.cur) { const u = b.byUid(b.cur); if (u && u.alive && u.side === 'p') { board.curUid = u.uid; this.drawOrder(u); await this.playerTurn(u); } }
    for (let guard = 0; guard < 3000 && !b.over && !this.quit; guard++) {
      let ev = []; const u = b.nextTurn(ev); await board.play(ev); this.drawGauge();
      if (b.over || !u || this.quit) break;
      if (u.side === 'p' && !this.auto && !u.st.taintd) await this.playerTurn(u);
      else { ev = []; b.autoTurn(u, ev); await board.play(ev); this.drawGauge(); }
    }
    board.curUid = 0; board.hl = []; this.off = true; this.unbind();
    if (this.quit) { board.stop(); this.root.remove(); cv.hidden = true; return { result: 'quit', b }; }
    if (b.over === 'win') { sfx('win'); await this.banner('大 捷', ''); } else { sfx('lose'); await this.banner('败 北', b.loseWhy || '群侠力竭'); }
    board.stop(); this.root.remove(); cv.hidden = true; return { result: b.over || 'lose', b };
  }
  // —— HUD ——
  hud() {
    this.root = el(`<div class="hud"><div class="order"></div><div class="obj"></div><div class="sys"><button class="btn sm" data-k="auto">托管</button><button class="btn sm" data-k="spd">×${SET.speed}</button><button class="btn sm" data-k="thr">敌势</button><button class="btn sm" data-k="menu">☰</button></div><div class="btm"><div class="paper me"></div><div class="acts"><div class="hint"></div><div class="gauge"></div><div class="cards"></div></div></div></div>`, $ui);
    const q = s => this.root.querySelector(s); this.$o = q('.order'); this.$obj = q('.obj'); this.$me = q('.me'); this.$cards = q('.cards'); this.$g = q('.gauge'); this.$hint = q('.hint'); this.$btm = q('.btm');
    on(this.root, '.sys .btn', n => { const k = n.dataset.k; if (k === 'spd') { SET.speed = SET.speed === 1 ? 2 : SET.speed === 2 ? 3 : 1; this.board.speed = SET.speed; n.textContent = '×' + SET.speed; save(); } if (k === 'auto') { this.auto = !this.auto; n.classList.toggle('on', this.auto); if (this.auto && this.turnU) this.autoNow(); } if (k === 'thr') { this.threat = !this.threat; n.classList.toggle('on', this.threat); this.paintHl(); } if (k === 'menu') this.menu(); });
    this.$btm.style.visibility = 'hidden'; this.setObj(); this.drawGauge(); this.drawOrder();
  }
  setObj() { const b = this.b, w = b.win; this.$obj.innerHTML = `<b>${esc(b.objective)}</b><br><small>第 ${b.round} 回合${w.type === 'survive' ? ` / 守 ${w.rounds} 回合` : ''} · 敌 ${b.living('e').length} 人</small>`; }
  drawGauge() { const b = this.b; this.$g.innerHTML = '侠气 ' + Array.from({ length: GAUGE_MAX }, (_, i) => `<i class="${i < b.gauge ? 'f' : ''}"></i>`).join('') + ` <span>${b.gauge}</span>`; this.setObj(); }
  drawOrder(first) { let q = this.b.queue(9); if (first) { q = q.filter((u, i) => !(i === 0 && u === first)); q.unshift(first); } this.$o.innerHTML = ''; for (const u of q.slice(0, innerWidth < 600 ? 7 : 9)) { const d = el(`<div class="o ${u.side}" title="${esc(u.name)}"></div>`, this.$o); d.append(F(u.id, 96)); } }
  hint(s) { this.$btm.style.visibility = 'visible'; this.$hint.innerHTML = s ? `<span>${esc(s)}</span>` : ''; }
  lock(v) { this.locked = v; }
  showMe(u) {
    this.meU = u; this.$btm.style.visibility = 'visible';
    const sts = Object.keys(u.st).map(k => `<span class="tag ${STATUS[k].bad ? 'bad' : 'good'}">${STATUS[k].n}${u.st[k].turns}</span>`).join('');
    this.$me.innerHTML = `<i data-face="${u.id}"></i><div><div class="nm">${esc(u.name)} ${tagA(u.attr)}</div><div class="bars"><div><div class="bar ${u.side === 'e' ? 'e' : ''}"><i style="width:${Math.max(0, u.hp / u.mhp * 100)}%"></i></div>气血 ${Math.max(0, u.hp)}/${u.mhp}</div>${u.mmp < 900 ? `<div><div class="bar mp"><i style="width:${u.mp / u.mmp * 100}%"></i></div>内力 ${u.mp}/${u.mmp}</div>` : ''}</div><div class="sts">${sts}</div></div>`; fill(this.$me);
  }
  skillName(u, n, sk) { const old = this.root.querySelector('.sname'); if (old) old.remove(); if (ITEMS[n]) n = ITEMS[n].name; const d = el(`<div class="sname brush"><small>${esc(u.name)}</small>${esc(n)}</div>`, this.root); setTimeout(() => d.remove(), 1100); }
  async cutin(u, sk, p) { const d = el(`<div class="cut"><div class="n brush">${esc(sk.name)}</div></div>`, $over); d.prepend(P(u.id, 512)); if (p) { const c = P(p.id, 512); c.className = 'b'; d.prepend(c); } await wait(1250 / Math.min(1.6, SET.speed)); d.remove(); }
  async dice(n) { const d = el(`<div class="die">${'⚀⚁⚂⚃⚄⚅'[n - 1]}</div>`, $over); await wait(1150 / Math.min(1.6, SET.speed)); d.remove(); }
  async banner(t, s) { const d = el(`<div class="banner brush">${esc(t)}<small>${esc(s || '')}</small></div>`, $over); await wait(1900); d.remove(); }
  menu() {
    const n = el(`<div class="scr panel" style="z-index:40"><div class="paper auto"><div class="hd"><h2 class="brush">${esc(this.ch.title)}</h2><span class="sp"></span><button class="btn sm" data-k="x">回到战场</button></div><div class="bd"><p><b>目标：</b>${esc(this.b.objective)}</p>${(this.ch.tips || []).map(t => `<p class="muted">· ${esc(t)}</p>`).join('')}<h3 class="sec">口诀</h3><p>柔克刚，刚克巧，巧克柔（伤害 +22%）。<br>敌人被你和同伴一前一后夹住，受“夹击”伤害 +20%。<br>站得高打得疼。把人推下悬崖，喽啰当场出局；群侠坠崖则有奇遇。<br>侠气：打中、击倒、挨重击都会涨。五点放绝技，四点与搭档合击。<br>身法高的人行动更频繁；只动不打、只打不动，下一次行动会来得早些。</p></div><div class="hd" style="border:0"><button class="btn sm" data-k="bgm">音乐：${SET.bgm ? '开' : '关'}</button><button class="btn sm" data-k="sfx">音效：${SET.sfx ? '开' : '关'}</button><span class="sp"></span><button class="btn sm red" data-k="quit">撤出此战</button></div></div></div>`, $over);
    on(n, 'button', async t => { const k = t.dataset.k; if (k === 'x') n.remove(); if (k === 'bgm' || k === 'sfx') { SET[k] = !SET[k]; save(); const a = await import('./audio.js'); a.setMute(k, !SET[k]); t.textContent = (k === 'bgm' ? '音乐：' : '音效：') + (SET[k] ? '开' : '关'); } if (k === 'quit') { if (await confirmBox('撤出此战', '<p>这一战的进度会丢失，丹药不会消耗。</p>', '撤', '再战')) { n.remove(); this.quit = true; if (this.done) this.done(); } } });
  }
  // —— 玩家回合 ——
  playerTurn(u) {
    return new Promise(async res => {
      this.turnU = u; this.sel = null; this.aim = null; this.inspect = null; this.board.curUid = u.uid; this.showMe(u);
      this.done = () => { this.done = null; this.turnU = null; this.sel = null; this.aim = null; this.board.hl = []; this.board.path = null; this.fore(null); this.info(null); this.$cards.innerHTML = ''; res(); };
      S.bt = { id: this.ch.id, spar: this.ch.spar ? this.ch : null, d: Object.assign(this.b.dump(), { cur: u.uid }) }; save();
      this.refresh();
    });
  }
  async exec(f) { this.busy = true; this.board.hl = []; this.board.path = null; this.fore(null); this.info(null); this.$cards.querySelectorAll('button').forEach(b => { b.disabled = true; }); const ev = []; f(ev); await this.board.play(ev); this.drawGauge(); this.busy = false; }
  async autoNow() { if (this.busy || !this.turnU) return; const u = this.turnU; if (!u.acted) { await this.exec(ev => { if (u.moved) { const p = this.b.think(u); if (p.id && p.x === u.x && p.y === u.y) this.b.use(u, p.id, p.tx, p.ty, ev); if (!this.b.over && u.alive) this.b.endTurn(u, ev); } else this.b.autoTurn(u, ev); }); } else await this.exec(ev => this.b.endTurn(u, ev)); this.done && this.done(); }
  async endTurn() { const u = this.turnU; if (!u || this.busy) return; sfx('back'); await this.exec(ev => this.b.endTurn(u, ev)); this.done && this.done(); }
  async after() { const b = this.b, u = this.turnU; if (b.over) return this.done && this.done(); if (!u.alive || u.off || (u.moved && u.acted)) { if (u.alive) await this.exec(ev => b.endTurn(u, ev)); return this.done && this.done(); } this.sel = null; this.aim = null; this.showMe(u); this.refresh(); }
  skills() { const u = this.turnU, b = this.b; const l = [u.basic, ...u.skills]; if (u.ult) l.push(u.ult); l.push(...b.combosOf(u).map(s => s.id)); return l.map(i => SKILLS[i]); }
  refresh() {
    const u = this.turnU, b = this.b; if (!u) return; this.drawOrder(u);
    this.$cards.innerHTML = '';
    if (!u.acted) for (const sk of this.skills()) {
      const ok = b.canUse(u, sk); let sub = sk.basic ? (sk.range[1] > 1 ? `射程 ${sk.range[0]}–${sk.range[1]}` : '近身') : sk.gauge ? `侠气 ${sk.gauge}` : `内力 ${b.mpCost(u, sk)}`;
      if (sk.combo) { const p = UNITS[sk.combo.find(i => i !== u.id)].name; sub = `合击·${p}`; } else if ((u.cds[sk.id] || 0) > 0) sub = `${u.cds[sk.id]} 回合后`;
      const n = el(`<button class="ac ${sk.type || 'none'} ${sk.ult ? 'ult' : ''} ${sk.combo ? 'combo' : ''} ${this.sel === sk.id ? 'on' : ''}" ${ok ? '' : 'disabled'} title="${esc(sk.desc)}"><b>${esc(sk.name)}</b><small>${esc(sub)}</small></button>`, this.$cards);
      n.addEventListener('click', () => { if (this.busy) return; sfx('ui'); this.choose(sk.id); });
    }
    if (!u.acted && Object.keys(b.items).length) { const n = el(`<button class="ac none"><b>丹药</b><small>${Object.values(b.items).reduce((a, c) => a + c, 0)} 件</small></button>`, this.$cards); n.addEventListener('click', () => { if (!this.busy) { sfx('ui'); this.itemMenu(); } }); }
    if (u.moved && !u.acted && u.prev) { const n = el(`<button class="ac none"><b>退回</b><small>撤销移动</small></button>`, this.$cards); n.addEventListener('click', () => { if (this.busy) return; sfx('back'); if (b.undo(u)) { this.board.sync(); this.sel = null; this.aim = null; this.refresh(); } }); }
    const e = el(`<button class="ac end"><b>收招</b><small>${u.acted || u.moved ? '结束行动' : '原地待机'}</small></button>`, this.$cards); e.addEventListener('click', () => this.endTurn());
    if (!this.sel) this.$hint.innerHTML = u.acted ? '<span>还可以移动，或收招</span>' : u.moved ? '<span>选一招出手，或收招</span>' : S.ch === 0 && !this.ch.spar ? '<span>点蓝格移动，选招式再点目标。拖动看全场。</span>' : '';
    else { const sk = SKILLS[this.sel]; this.$hint.innerHTML = `<span>${this.sel.item ? esc(ITEMS[this.sel.item].desc) : esc(sk.desc)}</span>`; }
    this.paintHl();
  }
  skillOf() { if (!this.sel) return null; if (this.sel.item) return { item: this.sel.item, target: 'ally', shape: 'single', range: [0, 2], eff: {}, pow: 0 }; return SKILLS[this.sel]; }
  choose(id) {
    const u = this.turnU, b = this.b; if (this.sel === id) { this.sel = null; this.aim = null; this.fore(null); return this.refresh(); }
    this.sel = id; this.aim = null; this.info(null); const sk = this.skillOf();
    if (sk.shape.startsWith('self') || sk.shape === 'all') this.aim = { x: u.x, y: u.y };
    this.refresh(); this.forecast(true);
  }
  itemMenu() {
    const b = this.b, u = this.turnU; const n = el(`<div class="scr panel" style="z-index:40"><div class="paper auto"><div class="hd"><h2 class="brush">丹药</h2><span class="sp"></span><button class="btn sm" data-x="1">收起</button></div><div class="bd">${Object.entries(b.items).filter(([i]) => ITEMS[i].kind === 'use').map(([i, c]) => `<div class="row"><div class="g"><b>${ITEMS[i].name}</b> ×${c}<small>${esc(ITEMS[i].desc)}</small></div><button class="btn sm" data-i="${i}">使用</button></div>`).join('')}</div></div></div>`, $over);
    on(n, 'button', async t => { if (t.dataset.x) return n.remove(); const i = t.dataset.i; n.remove(); if (ITEMS[i].eff.revive) { const d = b.units.filter(o => o.side === 'p' && !o.alive); if (!d.length) return toast('没有倒下的同伴'); const m = el(`<div class="scr panel" style="z-index:40"><div class="paper auto"><div class="hd"><h2 class="brush">救谁？</h2></div><div class="bd grid">${d.map(o => `<div class="hero" tabindex="0" data-u="${o.uid}"><i data-face="${o.id}"></i><div class="n">${esc(o.name)}</div></div>`).join('')}</div></div></div>`, $over); fill(m); on(m, '.hero', async h => { m.remove(); await this.exec(ev => b.useItem(u, i, b.byUid(+h.dataset.u), ev)); this.after(); }); return; } this.sel = { item: i }; this.aim = null; this.refresh(); this.$hint.innerHTML = `<span>${esc(ITEMS[i].name)}：点两格内的友方使用</span>`; });
  }
  paintHl() {
    const b = this.b, u = this.turnU, B = this.board; B.hl = []; B.path = null; if (this.busy) return;
    if (this.threat) { const m = new Map(); for (const o of b.living('e')) { if (o.off) continue; const r = Math.max(...[o.basic, ...o.skills].map(i => SKILLS[i]).filter(s => s.target === 'enemy').map(s => s.shape === 'line' || s.shape === 'cone' ? s.n : s.shape.startsWith('self') ? +s.shape.slice(-1) : s.range[1])); for (const t of b.moveTiles(o)) for (let dy = -r; dy <= r; dy++) for (let dx = -r + Math.abs(dy); dx <= r - Math.abs(dy); dx++) if (b.inb(t.x + dx, t.y + dy)) m.set((t.x + dx) + ',' + (t.y + dy), { x: t.x + dx, y: t.y + dy }); } B.hl.push({ tiles: [...m.values()], c: '#c0392f', a: 0.2, in: 0.98, lw: 0.5 }); }
    if (this.inspect && this.inspect.alive && !this.inspect.off) { const o = this.inspect; B.hl.push({ tiles: b.moveTiles(o), c: o.side === 'e' ? '#d8785a' : '#7ab0c8', a: 0.34 }); }
    if (!u) return; const sk = this.skillOf();
    if (!sk) {
      if (!u.moved && !this.inspect) B.hl.push({ tiles: b.moveTiles(u), c: '#4a9ad8', s: '#d8f0ff', a: 0.42 });
      if (!u.acted) { const bs = SKILLS[u.basic]; B.hl.push({ tiles: b.castTiles(bs, u.x, u.y).filter(t => { const o = b.unitAt(t.x, t.y); return o && b.hostile(u, o); }), c: '#d8503c', s: '#ffd8c8', a: 0.5, in: 0.8 }); }
    } else {
      const ally = sk.target !== 'enemy', tiles = b.castTiles(sk, u.x, u.y);
      B.hl.push({ tiles, c: ally ? '#58b06a' : '#e07a4a', s: ally ? '#d8ffdc' : '#ffe0cc', a: 0.36 });
      if (this.aim) B.hl.push({ tiles: sk.item ? [this.aim] : b.area(sk, u.x, u.y, this.aim.x, this.aim.y), c: ally ? '#8af0a0' : '#ffd23c', s: '#fff8d8', a: 0.5, pulse: true, lw: 2.2 });
    }
  }
  forecast(buttons) {
    const b = this.b, u = this.turnU, sk = this.skillOf(); if (!u || !sk || !this.aim) return this.fore(null);
    if (sk.item) { const o = b.unitAt(this.aim.x, this.aim.y); return o && !b.hostile(u, o) ? this.fore(`<div class="t"><b>${esc(ITEMS[sk.item].name)}</b> → ${esc(o.name)}</div>`, true, buttons) : this.fore(null); }
    const tg = b.targets(u, sk, u.x, u.y, this.aim.x, this.aim.y);
    if (!tg.length) return this.fore(sk.shape.startsWith('self') || sk.shape === 'all' ? `<div class="muted">范围内没有目标</div>` : null);
    if (sk.target === 'enemy') {
      const rows = tg.slice(0, 5).map(o => { if (!sk.pow) return `<div class="t"><span>${esc(o.name)} ${tagA(o.attr)}</span><span>${(sk.eff.st || []).map(s => STATUS[s.k].n + (s.chance < 1 ? Math.round(s.chance * (o.boss >= 2 ? 60 : 100)) + '%' : '')).join(' ')}</span></div>`; const k = b.calc(u, o, sk), d = Math.round(k.dmg), tot = d * k.hits, lp = Math.max(0, o.hp - tot) / o.mhp * 100; return `<div class="t"><span>${esc(o.name)} ${tagA(o.attr)}</span><span><b class="num">${sk.eff.dice ? '?' : sk.eff.six ? d + '×?' : k.hits > 1 ? d + '×' + k.hits : d}</b> 命中 ${Math.round(k.hit)}% 会心 ${Math.round(k.crit)}%</span></div><div class="bar e"><i class="lost" style="width:${o.hp / o.mhp * 100}%"></i><i style="width:${lp}%"></i></div><div class="sts">${k.ad > 0 ? '<span class="tag good">克制</span>' : k.ad < 0 ? '<span class="tag bad">被克</span>' : ''}${k.flank ? '<span class="tag rou">夹击</span>' : ''}${k.dh > 0 ? '<span class="tag ink">居高</span>' : k.dh < 0 ? '<span class="tag none">仰攻</span>' : ''}${(sk.eff.st || []).map(s => `<span class="tag ink">${STATUS[s.k].n}${s.chance < 1 ? Math.round(s.chance * (o.boss >= 2 ? 60 : 100)) + '%' : ''}</span>`).join('')}${o.st.reflect ? '<span class="tag bad">会反弹</span>' : ''}${o.st.redirect ? '<span class="tag bad">会挪移</span>' : ''}${tot >= o.hp && !sk.eff.dice ? '<span class="tag bad">可击倒</span>' : ''}</div>`; }).join('');
      this.fore(rows, false, buttons);
    } else this.fore(`<div class="t"><b>${esc(sk.name)}</b><span>${tg.map(o => esc(o.name)).join('、')}</span></div><div class="muted">${esc(sk.desc)}</div>`, true, buttons);
  }
  fore(html, ok, buttons) {
    if (this.$f) { this.$f.remove(); this.$f = null; } if (!html) return;
    let up = ''; if (this.aim) { const t = this.b.tile(this.aim.x, this.aim.y); if (t && this.board.toScreen(this.board.iso(this.aim.x, this.aim.y, t.h)).y > this.board.H * 0.46) up = 'up'; }
    this.$f = el(`<div class="paper fore ${ok ? 'ok' : ''} ${up}">${html}${buttons ? '<div class="c"><button class="btn red sm" data-k="y">出招</button><button class="btn sm" data-k="n">换一招</button></div>' : ''}</div>`, this.root); if (buttons) on(this.$f, 'button', n => n.dataset.k === 'y' ? this.confirm() : (this.sel = null, this.aim = null, this.fore(null), this.refresh()));
  }
  async confirm() {
    const b = this.b, u = this.turnU, sk = this.skillOf(); if (!u || !sk || !this.aim || this.busy) return; const { x, y } = this.aim;
    if (sk.item) { const o = b.unitAt(x, y); if (!o || b.hostile(u, o)) return; await this.exec(ev => b.useItem(u, sk.item, o, ev)); return this.after(); }
    if (!b.canUse(u, sk) || !b.targets(u, sk, u.x, u.y, x, y).length) { if (sk.target === 'enemy') toast('打不到人'); return; }
    await this.exec(ev => b.use(u, sk.id, x, y, ev)); this.after();
  }
  info(o) {
    if (this.$i) { this.$i.remove(); this.$i = null; } this.inspect = null; if (!o) { if (this.turnU && !this.busy) this.paintHl(); return; } this.inspect = o;
    const b = this.b, ps = o.passive.map(p => `<div class="d"><b>${PASSIVES[p][0]}</b> ${esc(PASSIVES[p][1])}</div>`).join(''), t = b.ter(o.x, o.y);
    this.$i = el(`<div class="paper info"><button class="x" aria-label="关闭">×</button><div><b style="font-size:20px">${esc(o.name)}</b> ${tagA(o.attr)} <span class="tag ink">${o.side === 'p' ? '我方' : o.side === 'n' ? '助战' : o.boss >= 2 ? '强敌' : o.boss ? '头目' : '敌'}</span></div><div class="bar ${o.side === 'e' ? 'e' : ''}" style="margin:5px 0"><i style="width:${o.hp / o.mhp * 100}%"></i></div><div class="stat"><div>气血<b>${o.hp}/${o.mhp}</b></div><div>攻<b>${Math.round(b.stat(o, 'atk'))}</b></div><div>防<b>${Math.round(b.stat(o, 'def'))}</b></div><div>身法<b>${Math.round(b.stat(o, 'agi'))}</b></div><div>移动<b>${o.mov}</b></div><div>地形<b>${t.name}</b></div></div><div class="sts">${Object.keys(o.st).map(k => `<span class="tag ${STATUS[k].bad ? 'bad' : 'good'}">${STATUS[k].n} ${o.st[k].turns}</span>`).join('')}</div>${ps}<div class="d muted" style="margin-top:5px">${[...o.skills, o.side === 'p' ? o.ult : null].filter(Boolean).map(i => `${SKILLS[i].name}${SKILLS[i].type ? '(' + ATTR[SKILLS[i].type] + ')' : ''}`).join('、')}</div></div>`, this.root);
    on(this.$i, '.x', () => this.info(null)); this.paintHl();
  }
  // —— 输入 ——
  bind() {
    const pts = new Map(); let moved = 0, start = null, pinch = 0; const B = this.board;
    const down = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* 指针已失效 */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { start = { x: e.clientX, y: e.clientY, cx: B.cam.x, cy: B.cam.y }; moved = 0; } if (pts.size === 2) { const [a, c] = [...pts.values()]; pinch = Math.hypot(a.x - c.x, a.y - c.y); moved = 99; } };
    const move = e => {
      if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') this.hover(e.clientX, e.clientY); return; }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, c] = [...pts.values()], d = Math.hypot(a.x - c.x, a.y - c.y); B.zoomAt(d / (pinch || d), (a.x + c.x) / 2, (a.y + c.y) / 2); pinch = d; return; }
      if (start) { const dx = e.clientX - start.x, dy = e.clientY - start.y; moved = Math.max(moved, Math.hypot(dx, dy)); if (moved > 8) { B.camT = null; B.cam.x = start.cx - dx / B.cam.z; B.cam.y = start.cy - dy / B.cam.z; B.clampCam(); } }
    };
    const up = e => { const had = pts.delete(e.pointerId); if (had && pts.size === 0 && moved <= 8 && e.type === 'pointerup' && e.button !== 2) this.tap(e.clientX, e.clientY, e.pointerType); if (pts.size === 0) start = null; };
    const wheel = e => { e.preventDefault(); B.zoomAt(e.deltaY < 0 ? 1.1 : 0.91, e.clientX, e.clientY); };
    const ctx = e => { e.preventDefault(); this.cancel(); };
    const rs = () => { B.resize(); B.clampCam(); };
    const key = e => { if (this.locked || document.querySelector('#over .panel')) return; if (e.key === 'Escape') this.cancel(); if (!this.turnU || this.busy) return; if (e.key === ' ') { e.preventDefault(); this.endTurn(); } if (e.key === 'Enter') this.confirm(); const n = +e.key; if (n >= 1 && n <= 9) { const c = this.$cards.querySelectorAll('button')[n - 1]; if (c && !c.disabled) c.click(); } };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', wheel, { passive: false }); cv.addEventListener('contextmenu', ctx); addEventListener('resize', rs); addEventListener('keydown', key);
    this.unbind = () => { cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); cv.removeEventListener('wheel', wheel); cv.removeEventListener('contextmenu', ctx); removeEventListener('resize', rs); removeEventListener('keydown', key); };
  }
  cancel() { if (this.busy || !this.turnU) return; sfx('back'); if (this.$i) return this.info(null); if (this.sel) { this.sel = null; this.aim = null; this.fore(null); return this.refresh(); } const u = this.turnU; if (u.moved && !u.acted && this.b.undo(u)) { this.board.sync(); this.refresh(); } }
  aimTile(p, sk) { // 把点到的位置换算成可施放的格子
    const b = this.b, u = this.turnU, tiles = b.castTiles(sk, u.x, u.y); const hit = t => t && tiles.find(q => q.x === t.x && q.y === t.y);
    if (sk.shape.startsWith('self') || sk.shape === 'all') return { x: u.x, y: u.y };
    const un = p.unit && (sk.target === 'enemy' ? b.hostile(u, p.unit) : !b.hostile(u, p.unit)) ? p.unit : null;
    if (['line', 'cone', 'row', 'line3'].includes(sk.shape)) { const t = un || p.tile; if (!t || (t.x === u.x && t.y === u.y)) return null; const dx = t.x - u.x, dy = t.y - u.y; return Math.abs(dx) >= Math.abs(dy) ? { x: u.x + Math.sign(dx), y: u.y } : { x: u.x, y: u.y + Math.sign(dy) }; }
    if (un && hit(un)) return { x: un.x, y: un.y }; if (hit(p.tile)) return { x: p.tile.x, y: p.tile.y }; return null;
  }
  hover(sx, sy) {
    if (this.busy || !this.turnU || this.locked) return; const u = this.turnU, b = this.b, sk = this.skillOf(), p = this.board.pick(sx, sy);
    if (sk) { if (sk.shape.startsWith('self') || sk.shape === 'all') return; const a = this.aimTile(p, sk); const ch = (a ? a.x + ',' + a.y : '') !== (this.aim ? this.aim.x + ',' + this.aim.y : ''); if (ch) { this.aim = a; this.paintHl(); this.forecast(false); } return; }
    if (!u.moved && p.tile && !this.inspect) { const o = b.unitAt(p.tile.x, p.tile.y); const path = (!o || o === u) ? b.path(u, p.tile.x, p.tile.y) : null; this.board.path = path; }
  }
  async tap(sx, sy, type) {
    if (this.locked) return; const p = this.board.pick(sx, sy), b = this.b, u = this.turnU;
    if (!u || this.busy) { if (p.unit && !this.off) this.info(p.unit); return; }
    const sk = this.skillOf();
    if (sk) {
      const a = this.aimTile(p, sk); if (!a) { sfx('back'); this.sel = null; this.aim = null; this.fore(null); return this.refresh(); }
      const same = this.aim && this.aim.x === a.x && this.aim.y === a.y; const tg = sk.item ? (b.unitAt(a.x, a.y) ? [1] : []) : b.targets(u, sk, u.x, u.y, a.x, a.y);
      if (!tg.length) { this.aim = a; this.paintHl(); this.fore(null); return; }
      if (type === 'mouse' || same) { this.aim = a; return this.confirm(); }
      sfx('ui'); this.aim = a; this.paintHl(); this.forecast(true); return;
    }
    // 点敌人：若在普攻范围内则瞄准
    const un = p.unit; const mv = !u.moved ? b.moveTiles(u) : []; const canMove = p.tile && mv.some(t => t.x === p.tile.x && t.y === p.tile.y) && !(p.tile.x === u.x && p.tile.y === u.y);
    if (un && un !== u && !(canMove && !(un.x === p.tile.x && un.y === p.tile.y) && this.board.iso(un.x, un.y).y < this.board.iso(p.tile.x, p.tile.y).y - 1)) {
      const bs = SKILLS[u.basic]; if (!u.acted && b.hostile(u, un) && b.castTiles(bs, u.x, u.y).some(t => t.x === un.x && t.y === un.y)) { sfx('ui'); this.sel = bs.id; this.aim = { x: un.x, y: un.y }; this.refresh(); this.forecast(true); return; }
      sfx('ui'); return this.info(un);
    }
    if (this.$i) { this.info(null); if (!canMove) return; }
    if (canMove) { sfx('ok'); await this.exec(ev => b.move(u, p.tile.x, p.tile.y, ev)); if (u.acted) return this.after(); this.refresh(); }
  }
}
