// Menus and result screens. Each screen is a function that returns HTML; clicks go through data-do attributes.

import { MODES, MODE_KEYS, ITEMS, KITS, SHOP, DIFFICULTY, BOT_TYPES, BOT_KEYS, RANKED_COST, RANKED_NEEDS, TIERS, DIV_RP, PRO_RP, rankOf } from './data.js';
import { MAPS as MAP_INFO } from './world.js';
import { COLORS } from './save.js';
import { LOCKER, TROPHIES, challengeText, challengeReward } from './rewards.js';
import { BOARDS, NAME_A, NAME_B, nameOf, randomName, botRows } from './board.js';
import { icon, badge } from './icons.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = v => Math.round(v).toLocaleString('en-US');
const pts = v => `<span class="pts">${icon('coin')}<b>${n(v)}</b></span>`;

export class UI {
  constructor(app) {
    this.app = app; this.save = app.save;
    this.el = document.getElementById('ui');
    this.screen = 'home'; this.pick = null; this.arg = null;
    this.mapPick = {}; this.bd = { by: 'points', mode: 'classic', data: null, err: null, name: null, edit: false };
    this.el.addEventListener('click', e => {
      const b = e.target.closest('[data-do]');
      if (!b || b.disabled) return;
      this.app.sound.unlock();
      const [act, arg] = b.dataset.do.split(':');
      this.act(act, arg, b);
    });
    this.el.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.set; if (k) this.setting(k, e.target); });
    this.el.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.name; if (k) { this.bd.name[k] = +e.target.value; } });
    this.el.addEventListener('submit', e => { e.preventDefault(); const c = e.target.querySelector('input'); if (c) this.app.joinFriend(c.value); });
  }
  show(screen, arg = null) {
    if (this.screen === 'locker' && screen !== 'locker') { this.app.look = null; setTimeout(() => this.app.dress(), 0); }
    this.screen = screen; this.arg = arg;
    const f = this['s_' + screen];
    this.el.className = 'screen-' + screen;
    this.el.innerHTML = f ? f.call(this, arg) : '';
    this.el.hidden = !f;
    const h = this.el.querySelector('.scroll'); if (h) h.scrollTop = 0;
    const foc = this.el.querySelector('[data-focus]'); if (foc) foc.focus({ preventScroll: true });
  }
  refresh() { const s = this.el.querySelector('.scroll'), y = s ? s.scrollTop : 0; this.show(this.screen, this.arg); const t = this.el.querySelector('.scroll'); if (t) t.scrollTop = y; }
  toast(text) {
    const t = document.getElementById('toast'); t.textContent = text; t.classList.add('on');
    clearTimeout(this.toastT); this.toastT = setTimeout(() => t.classList.remove('on'), 3200);
  }

  act(a, arg) {
    const s = this.save, snd = this.app.sound;
    switch (a) {
      case 'go': snd.ui(arg === 'home' ? 'back' : 'click'); this.pick = null; this.show(arg); if (arg === 'board') this.loadBoard(); break;
      case 'mode': snd.ui('click'); this.show('mode', arg); break;
      case 'unlock':
        if (s.unlock(arg)) { snd.ui('unlock'); this.toast(MODES[arg].name + ' unlocked'); this.refresh(); } else { snd.ui('deny'); this.toast(`You need ${n(MODES[arg].cost - s.d.points)} more points for ${MODES[arg].name}.`); }
        break;
      case 'buyranked':
        if (s.buyRanked()) { snd.ui('rankup'); this.toast('Ranked unlocked. Every minigame starts at Bronze I.'); this.refresh(); } else snd.ui('deny');
        break;
      case 'diff': s.d.difficulty = arg; s.write(); snd.ui('click'); this.refresh(); break;
      case 'map': this.mapPick[this.arg] = arg; snd.ui('click'); this.refresh(); break;
      case 'play': snd.ui('click'); this.app.playCasual(arg, this.mapPick[arg]); break;
      case 'ranked': snd.ui('click'); this.app.playRanked(arg); break;
      case 'again': snd.ui('click'); this.app.again(); break;
      case 'train': snd.ui('click'); this.app.playTraining(); break;
      case 'behavior': s.d.training.behavior = arg; s.write(); snd.ui('click'); this.app.trainingChanged(); this.refresh(); break;
      case 'resume': snd.ui('click'); this.app.resume(); break;
      case 'nolock': this.app.noLock = true; snd.ui('click'); this.app.resume(); break;
      case 'leave': snd.ui('back'); this.app.leave(); break;
      case 'color': s.d.color = +arg; s.write(); snd.ui('click'); this.app.dress(); this.refresh(); break;
      case 'try': { const [g, k] = arg.split('.'); for (const x of Object.keys(LOCKER)) if (!s.d.owned[x].includes(this.app.look[x])) this.app.look[x] = s.d.wear[x]; this.app.look[g] = k; if (s.d.owned[g].includes(k)) s.wear(g, k); snd.ui('click'); this.app.dress(); if (g === 'spark') this.app.showSpark(); this.refresh(); break; }
      case 'buy': if (s.buy(arg, this.app.look[arg])) { snd.ui('unlock'); this.toast(LOCKER[arg].items[s.d.wear[arg]][0] + ' is yours'); } else snd.ui('deny'); this.app.dress(); this.refresh(); break;
      case 'px': s.d.settings.px = +arg; s.write(); this.app.view.resize(); this.app.redraw(); snd.ui('click'); this.refresh(); break;
      case 'shadows': s.d.settings.quality = s.d.settings.quality === 'low' ? 'medium' : 'low'; s.write(); this.app.view.applyQuality(); this.app.redraw(); this.refresh(); break;
      case 'toggle': s.d.settings[arg] = !s.d.settings[arg]; s.write(); this.refresh(); break;
      case 'board': this.bd.by = arg; snd.ui('click'); this.loadBoard(); break;
      case 'bmode': this.bd.mode = arg; snd.ui('click'); this.loadBoard(); break;
      case 'bbots': s.d.board.bots = !s.d.board.bots; s.write(); snd.ui('click'); this.refresh(); break;
      case 'bedit': this.bd.edit = !this.bd.edit; this.bd.name = null; snd.ui('click'); this.refresh(); break;
      case 'bdice': this.bd.name = randomName(); snd.ui('click'); this.refresh(); break;
      case 'bjoin': this.joinBoard(); break;
      case 'bleave': snd.ui('back'); this.app.board.leave().then(() => { this.toast('You left the leaderboard.'); this.bd.edit = false; this.loadBoard(); }, e => this.toast(e.message)); break;
      case 'reset': this.show('reset'); break;
      case 'resetyes': s.reset(); snd.ui('back'); this.show('home'); this.toast('Progress erased.'); break;
      case 'host': snd.ui('click'); this.app.hostFriend(); break;
      case 'fstart': snd.ui('click'); this.app.startFriend(arg); break;
      case 'fstop': snd.ui('back'); this.app.stopFriend(); this.show('friend'); break;
      case 'copy': navigator.clipboard && navigator.clipboard.writeText(arg).then(() => this.toast('Code copied'), () => {}); break;
    }
  }
  setting(k, el) {
    const s = this.save.d;
    if (k === 'tskill') { s.training.skill = +el.value; this.app.trainingChanged(); } else s.settings[k] = +el.value;
    const out = el.parentElement.querySelector('output'); if (out) out.textContent = this.fmt(k, +el.value);
    if (k === 'volume') this.app.sound.setVolume();
    if (k === 'music') this.app.music.setVolume();
    this.save.write();
  }
  fmt(k, v) { return k === 'fov' ? v + '°' : k === 'sens' ? v.toFixed(2) + '×' : Math.round(v * 100) + '%'; }

  // ---------------------------------------------------------------- pieces
  head(title, back = 'home') {
    return `<header class="head"><button class="btn small" data-do="go:${back}">Back</button><h1>${title}</h1><div class="wallet">${pts(this.save.d.points)}</div></header>`;
  }
  kitRow(kit) {
    const k = KITS[kit];
    return `<ul class="kit">${k.items.map(([id, c]) => `<li title="${esc(ITEMS[id].desc)}">${icon(id)}<span>${ITEMS[id].name}${id === 'bow' ? `, ${c} arrows` : c > 1 && !ITEMS[id].regen ? ' ×' + c : ''}</span></li>`).join('')}${k.offhand ? `<li title="${esc(ITEMS.shield.desc)}">${icon('shield')}<span>Shield</span></li>` : ''}</ul>`;
  }
  rankLine(k) {
    const r = this.save.rank(k), q = rankOf(r.rp);
    return { r, q, bar: q.tier === 6 ? 100 : q.into / DIV_RP * 100 };
  }

  // ---------------------------------------------------------------- screens
  s_home() {
    const d = this.save.d, nx = this.save.nextUnlock(), owned = d.unlocked.length;
    const best = MODE_KEYS.filter(k => d.ranks[k] && (d.ranks[k].w + d.ranks[k].l)).sort((a, b) => d.ranks[b].rp - d.ranks[a].rp)[0];
    const goal = nx
      ? `<div class="goal"><span>Next minigame: <b>${MODES[nx].name}</b></span><span class="gnum">${n(Math.min(d.points, MODES[nx].cost))} / ${n(MODES[nx].cost)}</span><div class="bar"><i style="width:${Math.min(100, d.points / MODES[nx].cost * 100)}%"></i></div></div>`
      : `<div class="goal"><span>All ${MODE_KEYS.length} minigames unlocked</span></div>`;
    return `<div class="home">
      <div class="brand"><div class="logo" aria-hidden="true"></div><h1>Kitclash</h1><p>Win duels, earn points, unlock minigames, climb to Pro.</p></div>
      <nav class="menu">
        <button class="btn big primary" data-do="go:modes" data-focus>${icon('trophy')}<span>Play<small>${owned} of ${MODE_KEYS.length} minigames</small></span></button>
        <button class="btn big" data-do="go:ranked">${best ? badge(rankOf(d.ranks[best].rp)) : icon(d.ranked ? 'trophy' : 'lock')}<span>Ranked<small>${d.ranked ? (best ? 'Best: ' + rankOf(d.ranks[best].rp).label : 'No matches yet') : 'Locked'}</small></span></button>
        <button class="btn big" data-do="go:training">${icon('target')}<span>Training<small>Basic kit, practice bot</small></span></button>
        <button class="btn big" data-do="go:friend">${icon('friend')}<span>Friend duel<small>Play another person</small></span></button>
        <div class="row"><button class="btn" data-do="go:board">${icon('board')}Leaderboard</button><button class="btn" data-do="go:trophies">${icon('star')}Trophies</button></div>
        <div class="row three"><button class="btn" data-do="go:locker">${icon('hat')}Locker</button><button class="btn" data-do="go:settings">${icon('gear')}Settings</button><button class="btn" data-do="go:help">${icon('help')}Help</button></div>
      </nav>
      <aside class="chal"><h3>Challenges</h3><ul>${this.chals()}</ul></aside>
      <div class="tally">${pts(d.points)}<span>${n(d.lifetime)} earned in total</span>${d.streak > 1 ? `<span>Win streak ${d.streak}</span>` : ''}${goal}</div>
    </div>`;
  }
  chals() {
    return this.save.d.challenges.map(c => `<li><span>${challengeText(c)}</span><span class="gain">+${challengeReward(c)}</span><div class="bar"><i style="width:${c.n / c.goal * 100}%"></i></div></li>`).join('');
  }
  s_trophies() {
    const d = this.save.d, got = d.trophies.length, all = Object.keys(TROPHIES).length;
    return `<div class="panel wide">${this.head('Trophies')}<div class="scroll"><h3>Challenges</h3><ul class="chals">${this.chals()}</ul>
      ${d.rivals.length ? `<h3>Rivals</h3><p>These bots beat you. They may turn up again: beat them for revenge points. ${d.rivals.map(r => `<b>${esc(r.name)}</b>${r.n > 1 ? ` (${r.n} times)` : ''}`).join(', ')}.</p>` : ''}
      <h3>Trophies, ${got} of ${all}</h3><div class="trophies">${Object.entries(TROPHIES).map(([k, t]) => `<div class="${d.trophies.includes(k) ? '' : 'no'}">${icon(t.icon)}<b>${t.name}</b><span>+${t.reward}</span><p>${t.text}</p></div>`).join('')}</div></div></div>`;
  }
  // ---------------------------------------------------------------- leaderboard
  async loadBoard() {
    const b = this.bd, want = b.by + b.mode; b.err = null; b.data = null;
    if (this.screen === 'board') this.refresh();
    try { const d = await this.app.board.load(b.by, b.mode); if (b.by + b.mode === want) b.data = d; } catch { if (b.by + b.mode === want) b.err = 'The online board cannot be reached right now, so this shows only you and the bots.'; }
    if (this.screen === 'board') this.refresh();
  }
  async joinBoard() {
    const b = this.bd, nm = b.name || this.save.d.board, first = !this.save.d.board.on;
    try { await this.app.board.join(nm.a, nm.b); this.app.sound.ui('unlock'); b.edit = false; b.name = null; this.toast(first ? `You are on the leaderboard as ${nameOf(nm.a, nm.b)}.` : `You are now ${nameOf(nm.a, nm.b)}.`); this.loadBoard(); } catch (e) { this.app.sound.ui('deny'); this.toast(e.status ? e.message : 'The leaderboard cannot be reached. Try again in a moment.'); }
  }
  s_board() {
    const b = this.bd, d = this.save.d, on = d.board.on, mine = this.app.board.local(b.by, b.mode), rk = b.by === 'mode';
    const rows = [];
    if (b.data) for (const r of b.data.top) rows.push({ name: nameOf(r.a, r.b), tag: r.id, color: (COLORS[r.c] || COLORS[0])[0], accent: (COLORS[r.c] || COLORS[0])[1], v: r.v, me: r.me });
    if (!rows.some(r => r.me) && mine > 0 && !(on && b.data && b.data.you)) rows.push({ name: on ? nameOf(d.board.a, d.board.b) : 'You', color: COLORS[d.color][0], accent: COLORS[d.color][1], v: mine, me: true, here: !on });
    if (d.board.bots) rows.push(...botRows(b.by, b.mode));
    rows.sort((x, y) => y.v - x.v || (x.me ? -1 : y.me ? 1 : 0));
    const val = v => (rk ? `${badge(rankOf(v))}<span>${rankOf(v).label}<small>${n(v)} points</small></span>` : n(v));
    const line = (r, i) => `<li class="${r.me ? 'me' : ''} ${r.bot ? 'npc' : ''}"><span class="place">${i}</span><i class="face" style="--c:${r.color};--b:${r.accent}"></i><span class="who">${esc(r.name)}${r.tag ? `<small>#${r.tag}</small>` : ''}${r.bot ? '<small class="tagged">Bot</small>' : ''}${r.me ? `<small class="tagged you">You${r.here ? ', this computer only' : ''}</small>` : ''}</span><span class="val">${val(r.v)}</span></li>`;
    const shown = rows.slice(0, 40), far = on && b.data && b.data.you && !rows.some(r => r.me);
    const nm = b.name || (b.name = { a: d.board.a, b: d.board.b }), sel = (k, list) => `<select data-name="${k}" aria-label="Part ${k === 'a' ? 'one' : 'two'} of your name">${list.map((x, i) => `<option value="${i}" ${i === nm[k] ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
    const form = `<div class="joinrow">${sel('a', NAME_A)}${sel('b', NAME_B)}<button class="btn small" data-do="bdice">Surprise me</button><button class="btn primary" data-do="bjoin">${on ? 'Save name' : 'Join'}</button>${on ? '<button class="btn small" data-do="bedit">Cancel</button>' : ''}</div>`;
    return `<div class="panel wide">${this.head('Leaderboard')}<div class="scroll">
      <div class="seg">${Object.entries(BOARDS).map(([k, l]) => `<button class="${k === b.by ? 'on' : ''}" data-do="board:${k}">${l}</button>`).join('')}</div>
      ${rk ? `<div class="seg modes">${MODE_KEYS.map(k => `<button class="${k === b.mode ? 'on' : ''}" data-do="bmode:${k}" title="${MODES[k].name}" aria-label="${MODES[k].name}">${icon(MODES[k].icon)}</button>`).join('')}</div><p><b>${MODES[b.mode].name}</b></p>` : ''}
      <div class="joinbox">${on && !b.edit ? `<p>You are <b>${nameOf(d.board.a, d.board.b)}</b>.${b.data && b.data.you ? ` Place ${n(b.data.you.place)} of ${n(b.data.total)} players here.` : ''}</p><div class="joinrow"><button class="btn small" data-do="bedit">Change name</button><button class="btn small" data-do="bleave">Leave the leaderboard</button></div>` : on ? form : `<p><b>Join the online leaderboard.</b> Pick a name. Everybody who plays can see that name, your fighter's look and your scores, and nothing else.</p>${form}`}</div>
      ${b.err ? `<p class="error">${b.err}</p>` : !b.data ? '<p class="note">Loading…</p>' : ''}
      <ol class="board">${shown.map((r, i) => line(r, i + 1)).join('')}${far ? `<li class="me gap"><span class="place">${n(b.data.you.place)}</span><i class="face" style="--c:${COLORS[d.color][0]};--b:${COLORS[d.color][1]}"></i><span class="who">${nameOf(d.board.a, d.board.b)}<small class="tagged you">You</small></span><span class="val">${val(b.data.you.v)}</span></li>` : ''}</ol>
      <button class="toggle ${d.board.bots ? 'on' : ''}" data-do="bbots" role="switch" aria-checked="${d.board.bots}"><span>Show bots to chase</span><i></i></button>
      <p class="note">Scores come from each player's own browser.</p></div></div>`;
  }
  s_locker() {
    const d = this.save.d, look = this.app.look || (this.app.look = { ...d.wear }), want = Object.keys(LOCKER).find(g => !d.owned[g].includes(look[g]));
    const price = want ? LOCKER[want].items[look[want]][1] : 0;
    return `<div class="panel lockers">${this.head('Locker')}<div class="scroll">
      <div class="buyline">${want ? `<button class="btn gold" data-do="buy:${want}" ${d.points >= price ? '' : 'disabled'}>Buy ${LOCKER[want].items[look[want]][0]} for ${price}</button>${d.points < price ? `<span>${n(price - d.points)} more points needed</span>` : ''}` : '<span>Pick something to see it on your fighter.</span>'}</div>
      ${Object.entries(LOCKER).map(([g, o]) => `<h3>${o.title}</h3><div class="wear">${Object.entries(o.items).map(([k, [name, cost]]) => { const own = d.owned[g].includes(k), on = d.wear[g] === k; return `<button class="${on && look[g] === k ? 'on' : look[g] === k ? 'see' : own ? '' : 'not'}" data-do="try:${g}.${k}">${name}<small>${on ? 'Wearing' : own ? 'Owned' : cost}</small></button>`; }).join('')}</div>`).join('')}
      <h3>Color</h3><div class="swatches">${COLORS.map((c, i) => `<button class="${i === d.color ? 'on' : ''}" style="--a:${c[0]};--b:${c[1]}" data-do="color:${i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
    </div></div>`;
  }
  s_modes() {
    const s = this.save;
    return `<div class="panel wide">${this.head('Minigames')}<div class="scroll"><div class="grid">${MODE_KEYS.map(k => {
      const m = MODES[k], own = s.owns(k), r = s.rec(k), can = s.d.points >= m.cost;
      return `<article class="card ${own ? '' : 'locked'}" style="--c:${m.color}">
        <div class="art">${icon(m.icon)}</div>
        <h2>${m.name}</h2><p>${m.tag}</p>
        ${own ? `<div class="foot"><span class="rec">${r.w} won, ${r.l} lost</span><button class="btn primary" data-do="mode:${k}">Choose</button></div>`
        : `<div class="foot"><span class="need">${icon('lock')}${can ? '' : n(m.cost - s.d.points) + ' more'}</span><button class="btn ${can ? 'gold' : ''}" data-do="unlock:${k}" ${can ? '' : 'aria-disabled="true"'}>Unlock ${n(m.cost)}</button></div>`}
      </article>`;
    }).join('')}</div></div></div>`;
  }
  s_mode(k) {
    const m = MODES[k], s = this.save, map = this.mapPick[k] || (k === 'classic' ? 'flat' : 'any'), d = s.d.difficulty;
    return `<div class="panel">${this.head(m.name, 'modes')}<div class="scroll modepage" style="--c:${m.color}">
      <p class="lead">${m.how}</p>
      <h3>Your kit</h3>${this.kitRow(m.kit)}
      ${m.lanterns ? `<h3>The stall sells</h3><ul class="kit">${SHOP.map(i => `<li title="${esc(ITEMS[i.id] ? ITEMS[i.id].desc : '')}">${icon(i.icon || i.id)}<span>${i.name}</span></li>`).join('')}</ul>` : ''}
      ${m.maps.length > 1 ? `<h3>Map</h3><div class="seg">${['any', ...m.maps].map(x => `<button class="${x === map ? 'on' : ''}" data-do="map:${x}">${x === 'any' ? 'Random' : MAP_INFO[x].name}</button>`).join('')}</div>` : `<h3>Map</h3><p>${MAP_INFO[m.maps[0]].name}: ${MAP_INFO[m.maps[0]].blurb.toLowerCase()}.</p>`}
      <h3>Bots</h3><div class="seg">${Object.entries(DIFFICULTY).map(([x, o]) => `<button class="${x === d ? 'on' : ''}" data-do="diff:${x}">${o.name}<small>${o.mult === 1 ? 'normal points' : '×' + o.mult + ' points'}</small></button>`).join('')}</div>
      <p class="note">${DIFFICULTY[d].note}</p>
      <ul class="tips">${m.tips.map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="actions"><button class="btn big primary" data-do="play:${k}" data-focus>Play</button>${s.d.ranked ? `<button class="btn big" data-do="ranked:${k}">${badge(rankOf(s.rank(k).rp))}<span>Ranked<small>${rankOf(s.rank(k).rp).label}</small></span></button>` : ''}</div>
    </div></div>`;
  }
  s_ranked() {
    const s = this.save, d = s.d;
    if (!d.ranked) {
      const a = d.unlocked.length, ok1 = a >= RANKED_NEEDS, ok2 = d.points >= RANKED_COST;
      return `<div class="panel">${this.head('Ranked')}<div class="scroll center">
        <div class="ladder">${TIERS.map((t, i) => badge({ tier: i, div: 0, color: t.color, dark: t.dark, label: t.name })).join('')}</div>
        <p class="lead">Every minigame has its own rank, from Bronze I up to Pro. Wins raise your ranked points, losses lower them, and the bots get tougher as you climb.</p>
        <ul class="reqs"><li class="${ok1 ? 'ok' : ''}"><b>${Math.min(a, RANKED_NEEDS)} / ${RANKED_NEEDS}</b> minigames owned</li><li class="${ok2 ? 'ok' : ''}"><b>${n(Math.min(d.points, RANKED_COST))} / ${RANKED_COST}</b> points</li></ul>
        <button class="btn big gold" data-do="buyranked" ${s.canBuyRanked() ? '' : 'disabled'}>Unlock ranked for ${RANKED_COST}</button>
      </div></div>`;
    }
    return `<div class="panel wide">${this.head('Ranked')}<div class="scroll"><div class="ranks">${MODE_KEYS.map(k => {
      const m = MODES[k], own = s.owns(k), { r, q, bar } = this.rankLine(k);
      return `<article class="rank ${own ? '' : 'locked'}" style="--c:${q.color}">
        ${own ? badge(q) : `<div class="art">${icon('lock')}</div>`}
        <div class="info"><h2>${m.name}</h2>${own ? `<p><b>${q.label}</b> ${q.tier === 6 ? n(r.rp) + ' points' : q.into + ' / ' + DIV_RP}</p><div class="bar"><i style="width:${bar}%"></i></div><p class="rec">${r.w} won, ${r.l} lost${r.peak > r.rp ? ', best ' + rankOf(r.peak).label : ''}</p>` : `<p>Unlock this minigame first</p>`}</div>
        ${own ? `<button class="btn primary" data-do="ranked:${k}">Play</button>` : `<button class="btn" data-do="go:modes">Minigames</button>`}
      </article>`;
    }).join('')}</div><p class="note">Maps and bots are picked at random. Leaving a ranked match counts as a loss.</p></div></div>`;
  }
  trainControls() {
    const t = this.save.d.training;
    return `<h3>The bot</h3><div class="seg">${[['still', 'Stands still'], ['walk', 'Moves only'], ['fight', 'Fights back'], ['insane', 'Insane']].map(([k, l]) => `<button class="${t.behavior === k ? 'on' : ''}" data-do="behavior:${k}">${l}</button>`).join('')}</div>
      ${t.behavior === 'insane' ? '<p class="note">The Insane bot always plays at full strength.</p>' : ''}<label class="slider" ${t.behavior === 'insane' ? 'hidden' : ''}><span>Bot skill</span><input type="range" min="0" max="1" step="0.05" value="${t.skill}" data-set="tskill"><output>${this.fmt('tskill', t.skill)}</output></label>`;
  }
  s_training() {
    return `<div class="panel">${this.head('Training arena')}<div class="scroll">
      <p class="lead">A flat arena, the basic kit and one bot that keeps coming back. No points here, just practice.</p>
      <h3>Your kit</h3>${this.kitRow('basic')}
      ${this.trainControls()}
      <div class="actions"><button class="btn big primary" data-do="train" data-focus>Start training</button></div>
    </div></div>`;
  }
  s_friend(st) {
    const a = this.app.friend;
    let body;
    if (a && a.phase === 'hosting') body = `<p class="lead">Tell your friend this code. It works for five minutes.</p><div class="code">${a.code ? a.code.slice(0, 4) + '-' + a.code.slice(4) : '<span class="dots">. . .</span>'}</div><div class="actions">${a.code ? `<button class="btn" data-do="copy:${a.code}">Copy code</button>` : ''}<button class="btn" data-do="fstop">Cancel</button></div><p class="note">Waiting for your friend to join…</p>`;
    else if (a && a.phase === 'joining') body = `<p class="lead">Connecting…</p><div class="code"><span class="dots">. . .</span></div><div class="actions"><button class="btn" data-do="fstop">Cancel</button></div>`;
    else if (a && a.phase === 'ready') {
      body = a.isHost
        ? `<p class="lead">Connected. Choose a minigame.</p><div class="grid small">${MODE_KEYS.filter(k => MODES[k].friend).map(k => { const own = this.save.owns(k), m = MODES[k]; return `<button class="pickmode ${own ? '' : 'locked'}" style="--c:${m.color}" ${own ? `data-do="fstart:${k}"` : 'disabled'}>${icon(own ? m.icon : 'lock')}<span>${m.name}</span></button>`; }).join('')}</div><div class="actions"><button class="btn" data-do="fstop">Disconnect</button></div>`
        : `<p class="lead">Connected. Your friend is choosing a minigame.</p><div class="code"><span class="dots">. . .</span></div><div class="actions"><button class="btn" data-do="fstop">Disconnect</button></div>`;
    } else body = `<p class="lead">Play a one-on-one duel with somebody on another computer.</p>
      ${st && st.error ? `<p class="error">${esc(st.error)}</p>` : ''}
      <div class="two"><section><h3>Start a duel</h3><p>You get a code to tell your friend.</p><button class="btn big primary" data-do="host">Get a code</button></section>
      <section><h3>Join a duel</h3><p>Type the code your friend gave you.</p><form><input name="code" maxlength="9" autocomplete="off" spellcheck="false" placeholder="ABCD-2345" aria-label="Duel code"><button class="btn big" type="submit">Join</button></form></section></div>
      <p class="note">The two computers connect straight to each other, so each can see the other's internet address. Only share a code with somebody you know. Wins here earn 20 points and do not change ranks.</p>`;
    return `<div class="panel">${this.head('Friend duel')}<div class="scroll center">${body}</div></div>`;
  }
  settingsBody() {
    const s = this.save.d.settings, sl = (k, l, a, b, st) => `<label class="slider"><span>${l}</span><input type="range" min="${a}" max="${b}" step="${st}" value="${s[k]}" data-set="${k}"><output>${this.fmt(k, s[k])}</output></label>`;
    const tg = (k, l) => `<button class="toggle ${s[k] ? 'on' : ''}" data-do="toggle:${k}" role="switch" aria-checked="${s[k]}"><span>${l}</span><i></i></button>`;
    return `${sl('sens', 'Mouse speed', 0.2, 3, 0.05)}${sl('fov', 'Field of view', 60, 105, 1)}${sl('volume', 'Sound', 0, 1, 0.05)}${sl('music', 'Music', 0, 1, 0.05)}
      <h3>Pixel size</h3><div class="seg">${[[2, 'Small'], [3, 'Medium'], [5, 'Large']].map(([v, l]) => `<button class="${s.px === v ? 'on' : ''}" data-do="px:${v}">${l}</button>`).join('')}</div>
      <button class="toggle ${s.quality !== 'low' ? 'on' : ''}" data-do="shadows" role="switch" aria-checked="${s.quality !== 'low'}"><span>Shadows</span><i></i></button>
      ${tg('autoSprint', 'Always sprint when moving forward')}${tg('bob', 'Camera bob while walking')}${tg('invert', 'Flip up and down on the mouse')}`;
  }
  s_settings() {
    return `<div class="panel">${this.head('Settings')}<div class="scroll">${this.settingsBody()}
      <h3>Progress</h3><p>Points, unlocks and ranks are saved in this browser only.${this.save.d.board.on ? ' Your leaderboard scores are also kept online.' : ''}</p><button class="btn" data-do="reset">Erase all progress</button></div></div>`;
  }
  s_reset() { return `<div class="panel narrow">${this.head('Erase progress', 'settings')}<div class="scroll center"><p class="lead">This erases your points, unlocked minigames and every rank. It cannot be undone.</p><div class="actions"><button class="btn big" data-do="go:settings" data-focus>Keep my progress</button><button class="btn big danger" data-do="resetyes">Erase everything</button></div></div></div>`; }
  controlsTable() {
    const rows = [['W A S D', 'Walk'], ['Mouse or arrow keys', 'Look around'], ['Left click', 'Attack. Hold to break placed blocks'], ['Right click or E', 'Use: shoot, eat, throw, block, place'], ['Space', 'Jump'], ['Shift, or W twice', 'Sprint'], ['C', 'Sneak (stops you falling off edges)'], ['1 to 9, or scroll', 'Switch item'], ['F', 'Open your stall in Last Lantern'], ['Esc', 'Pause']];
    return `<table class="keys">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>`;
  }
  s_help() {
    return `<div class="panel wide">${this.head('How to play')}<div class="scroll"><div class="two"><section><h3>Controls</h3>${this.controlsTable()}</section>
      <section><h3>Fighting well</h3><ul class="tips"><li>Good plays earn style points, which count if you win.</li><li>Each weapon needs a moment to recharge. The bar under the crosshair fills as it does, and a full bar hits hardest.</li><li>Swing while falling from a jump for a critical: half again as much damage.</li><li>A sprinting hit knocks your rival further. Let go of W for a moment, then sprint again, to repeat it.</li><li>Sidestep while you swing. Standing still makes you easy to hit.</li><li>The maps cannot be broken. Only blocks that players place can.</li></ul>
      <h3>Moving up</h3><ul class="tips"><li>Wins earn points. Points unlock minigames, then ranked.</li><li>Finding it hard? Pick Easy before a match. The bots also ease off after each loss.</li><li>Ranked costs ${RANKED_COST} points and opens once you own ${RANKED_NEEDS} minigames.</li><li>${DIV_RP} ranked points move you up one step. Pro starts at ${n(PRO_RP)}.</li></ul></section></div>
      <h3>The bots</h3><div class="bots">${BOT_KEYS.map(k => `<div class="bot" style="--c:${BOT_TYPES[k].color};--b:${BOT_TYPES[k].accent}"><span class="face"></span><div><b>${BOT_TYPES[k].name}</b><p>${BOT_TYPES[k].style}</p></div></div>`).join('')}</div></div></div>`;
  }
  s_pause() {
    const m = this.app.match, ranked = this.app.run && this.app.run.kind === 'ranked', fr = this.app.run && this.app.run.kind === 'friend';
    return `<div class="panel pause"><header class="head"><h1>${fr ? 'Menu' : 'Paused'}</h1></header><div class="scroll">
      <div class="actions"><button class="btn big primary" data-do="resume" data-focus>Keep playing</button><button class="btn big" data-do="leave">${ranked ? 'Leave (counts as a loss)' : 'Leave'}</button></div>
      ${fr ? '<p class="note">The duel keeps going while this menu is open.</p>' : ''}
      ${m && m.training ? this.trainControls() : ''}
      <h3>Settings</h3>${this.settingsBody()}<h3>Controls</h3>${this.controlsTable()}</div></div>`;
  }
  s_click() { return `<div class="clickwrap"><button class="clickin" data-do="resume" data-focus><b>Click to play</b><span>Your mouse will look around. Press Esc to stop.</span></button>${this.app.lockFails > 1 ? '<button class="btn" data-do="nolock">Mouse not working? Look around with the arrow keys</button>' : ''}</div>`; }
  s_result(r) {
    const won = r.won, nx = this.save.nextUnlock(), can = nx && this.save.d.points >= MODES[nx].cost;
    let rank = '';
    if (r.rank) {
      const q = r.rank.to, up = q.index > r.rank.from.index, down = q.index < r.rank.from.index;
      rank = `<div class="rankres ${up ? 'up' : ''}" style="--c:${q.color}">${badge(q)}<div><b>${up ? 'Promoted to ' : down ? 'Dropped to ' : ''}${q.label}</b><p>${r.rank.delta >= 0 ? '+' : '−'}${Math.abs(r.rank.delta)} ranked points</p><div class="bar"><i style="width:${q.tier === 6 ? 100 : q.into}%"></i></div></div></div>`;
    }
    const st = r.stats, acc = st.swings ? Math.round(st.hits / st.swings * 100) : 0;
    const buyR = this.save.canBuyRanked();
    return `<div class="panel narrow result ${won ? 'won' : r.draw ? 'draw' : 'lost'}"><h1>${won ? 'Victory' : r.draw ? 'Draw' : 'Defeat'}</h1>
      <p class="vs">${esc(r.title)}</p>
      ${rank}
      ${r.style ? `<p class="note">Style: ${r.style}</p>` : ''}
      ${r.award ? `<ul class="earn">${r.award.lines.map(([l, v]) => `<li><span>${l}</span><b>${v >= 0 ? '+' : '−'}${Math.abs(v)}</b></li>`).join('')}<li class="sum"><span>${won || r.award.total ? 'Points earned' : 'No points this time'}</span><b>${r.award.total ? '+' + r.award.total : ''}</b></li></ul>` : ''}
      ${r.softer ? '<p class="note">The bots will go easier on you next time.</p>' : ''}
      <dl class="stats">${st.swings ? `<div><dt>Hits landed</dt><dd>${st.hits} of ${st.swings} (${acc}%)</dd></div><div><dt>Best combo</dt><dd>${st.bestCombo}</dd></div>` : ''}${st.shots ? `<div><dt>Shots</dt><dd>${st.shots}</dd></div>` : ''}${st.crits ? `<div><dt>Criticals</dt><dd>${st.crits}</dd></div>` : ''}<div><dt>Knockouts</dt><dd>${st.kos}</dd></div></dl>
      ${can ? `<p class="callout">You can unlock <b>${MODES[nx].name}</b>. <button class="btn small gold" data-do="go:modes">Unlock it</button></p>` : buyR ? `<p class="callout">You can unlock <b>ranked</b>. <button class="btn small gold" data-do="go:ranked">Unlock it</button></p>` : ''}
      <div class="actions"><button class="btn big primary" data-do="again" data-focus>${r.friend ? 'Back to lobby' : 'Play again'}</button><button class="btn big" data-do="go:${r.rank ? 'ranked' : 'modes'}">${r.rank ? 'Ranked' : 'Minigames'}</button><button class="btn big" data-do="go:home">Home</button></div></div>`;
  }
}
