// In-game overlay: health, hotbar, scores, crosshair and messages.

import { ITEMS } from './data.js';
import { icon } from './icons.js';

const $ = id => document.getElementById(id);
const CAUSE = { void: 'fell', fall: 'landed badly', arrow: 'was shot', bomb: 'was blown up', venom: 'was poisoned', melee: 'was knocked out', pebble: 'was knocked out', boss: 'was flattened' };

export class Hud {
  constructor() {
    this.root = $('hud'); this.cache = {}; this.bigT = 0; this.markT = 0; this.nameT = 0;
    this.cross = $('cross'); this.chargeEl = $('charge');
  }
  start(match, run) {
    this.m = match; this.run = run; this.cache = {};
    this.root.hidden = false; $('feed').innerHTML = ''; $('pops').innerHTML = ''; $('big').textContent = ''; $('sub').textContent = ''; $('heldname').textContent = '';
    $('trainer').hidden = !match.training; this.bigT = this.subT = 0;
    const multi = match.fighters.length > 2 && !match.boss; this.callT = 0; $('call').classList.remove('on'); $('twist').hidden = true;
    $('top').classList.toggle('solo', multi || !!match.training || match.modeKey === 'gauntlet');
    this.names();
  }
  names() {
    const m = this.m, foe = m.fighters[1];
    $('nameA').textContent = 'You'; $('nameB').textContent = m.fighters.length > 2 ? '' : foe ? foe.name : '';
    $('nameA').style.setProperty('--c', m.me.color); $('nameB').style.setProperty('--c', foe ? foe.color : '#fff');
  }
  stop() { this.root.hidden = true; }
  set(key, val, fn) { if (this.cache[key] !== val) { this.cache[key] = val; fn(val); } }

  big(text, cls = '', secs = 1.2) { const b = $('big'); b.textContent = text; b.className = 'on ' + cls; this.bigT = secs; }
  sub(text, secs = 2.6) { $('sub').textContent = text; $('sub').classList.add('on'); this.subT = secs; }
  shout(text, pts) { const c = $('call'); c.innerHTML = ''; c.append(text); if (pts) { const s = document.createElement('small'); s.textContent = '+' + pts + ' style'; c.append(s); } c.classList.add('on'); this.callT = 1.15; }
  feed(text) {
    const d = document.createElement('div'); d.textContent = text; $('feed').prepend(d);
    while ($('feed').children.length > 4) $('feed').lastChild.remove();
    setTimeout(() => d.remove(), 4500);
  }
  pop(text, cls) {
    const d = document.createElement('span'); d.textContent = text; d.className = cls; d.style.top = -34 + $('pops').children.length * 26 + 'px';
    while ($('pops').children.length > 2) $('pops').firstChild.remove();
    $('pops').append(d); setTimeout(() => d.remove(), 550);
  }

  event(e) {
    const m = this.m, me = m.me, nm = f => (f === me ? 'You' : f.name);
    switch (e.t) {
      case 'count': this.big(String(e.n), 'count', 0.95); break;
      case 'roundStart':
        if (!m.training) {
          const foe = m.fighters[1];
          if (e.twist) { $('twist').hidden = false; $('twist').innerHTML = `<b>${e.twist.name}</b>${e.twist.hint}`; this.big(e.twist.name, 'twist', 2.4); this.sub(e.twist.hint, 4); }
          else if (m.boss) this.sub('Boss: ' + m.boss.name, 3.5);
          else if (m.modeKey === 'gauntlet') this.sub(`Bot 1 of ${m.mode.waves}: ${foe.name}`, 3);
          else if (m.fighters.length > 2) this.sub('Last one standing wins', 3);
          else if (m.mode.first > 1 && m.modeKey !== 'skybridge') this.sub(`Round ${e.round}: ${foe.name}`, 3);
          else this.sub(m.modeKey === 'skybridge' ? 'Jump into the far goal' : foe.name, 3);
          this.names();
        } else this.sub('Press Esc to change the bot or leave', 4);
        break;
      case 'windup': if (e.hint) this.sub(e.hint, 1.6); break;
      case 'enrage': this.big('Enraged!', 'bad', 1.4); break;
      case 'bossStun': this.sub('It is dizzy! Extra damage!', 2); break;
      case 'crate': if (e.f === me) this.sub(e.name + '!', 2); break;
      case 'potato': this.sub(e.f === me ? 'You have the hot bomb! Hit your rival!' : 'They have the hot bomb! Run!', 2.4); break;
      case 'go': this.big(m.modeKey === 'skybridge' ? 'Go!' : m.boss ? 'Boss fight!' : 'Fight!', 'go', 0.8); break;
      case 'hit':
        if (e.src === me && e.target !== me) {
          this.markT = 0.18; this.cross.classList.toggle('crit', !!e.crit);
          if (e.dmg > 0.05 && !e.target.remote) this.pop(e.dmg.toFixed(1).replace('.0', ''), e.crit ? 'crit' : ''); else if (e.crit) this.pop('critical', 'crit');
          if (me.stats.combo >= 3) this.pop('×' + me.stats.combo, 'combo');
        }
        if (e.target === me) { $('hurt').classList.add('on'); clearTimeout(this.hurtTimer); this.hurtTimer = setTimeout(() => $('hurt').classList.remove('on'), 140); }
        break;
      case 'shieldBreak': if (e.f === me) this.sub('Your shield is down for four seconds', 2); else if (e.src === me) this.sub('Shield broken', 1.5); break;
      case 'death': {
        const by = e.by && e.by !== e.f ? `, ${e.by === me ? 'by you' : 'by ' + e.by.name}` : '';
        const c = e.f === me ? (CAUSE[e.cause] || 'went down').replace('was', 'were') : CAUSE[e.cause] || 'went down';
        if (!e.f.minion) this.feed(`${nm(e.f)} ${c}${by}`);
        break;
      }
      case 'goal': this.big(e.f === me ? 'Goal!' : 'They scored', e.f === me ? 'go' : 'bad', 1.6); break;
      case 'wave': this.sub(`${e.n} down, ${e.of - e.n} to go`, 2.4); break;
      case 'waveStart': this.sub(`Bot ${e.n} of ${e.of}: ${e.f.name}`, 3); this.names(); break;
      case 'msg': this.sub(e.text, 3); break;
      case 'roundEnd':
        if (!e.over) { const w = e.winner; this.big(!w ? 'Draw' : w === me ? 'Round won' : 'Round lost', w === me ? 'go' : 'bad', 2); if (e.reason === 'time') this.sub('Time ran out', 2); }
        break;
      case 'over': this.big(!e.winner ? (['gauntlet', 'rumble', 'titan'].includes(m.modeKey) ? 'Defeat' : 'Draw') : e.winner === me ? 'Victory' : 'Defeat', e.winner === me ? 'go' : 'bad', 3); break;
    }
  }

  draw(dt) {
    const m = this.m, me = m.me; if (!me) return;
    if (this.bigT > 0 && (this.bigT -= dt) <= 0) $('big').className = '';
    if (this.callT > 0 && (this.callT -= dt) <= 0) $('call').classList.remove('on');
    if (this.subT > 0 && (this.subT -= dt) <= 0) $('sub').classList.remove('on');
    this.markT = Math.max(0, this.markT - dt); this.cross.classList.toggle('hit', this.markT > 0);
    const info = me.heldInfo();
    let k = 1, show = false;
    if (me.useKind === 'bow') { const t = me.useT / 20; k = Math.min(1, (t * t + t * 2) / 3); show = true; } else if (me.useKind === 'food') { k = me.useT / ITEMS.sunfruit.use; show = true; } else if (info && info.kind === 'melee') { k = me.charge(); show = k < 1; } else if (info && info.regen) { k = me.held().n > 0 ? 1 : me.held().regenT / info.regen; show = k < 1; }
    this.set('charge', show ? Math.max(0, Math.min(8, Math.floor(k * 8 + 0.01))) : -1, v => { this.chargeEl.hidden = v < 0; this.chargeEl.firstChild.style.width = v * 12.5 + '%'; this.chargeEl.classList.toggle('full', v >= 8); });
    this.set('dead', me.dead, v => { this.cross.hidden = v; });

    const nd = !!m.mode.noDamage;
    this.set('nd', nd, v => { $('hp').hidden = v; });
    this.set('hp', Math.ceil(me.hp * 10) / 10 + '|' + Math.ceil(me.absorb * 10) / 10, () => {
      $('hp').querySelector('.fill').style.width = Math.ceil(me.hp / me.maxHp * 20) * 5 + '%'; $('hp').querySelector('.gold').style.width = Math.min(100, Math.ceil(me.absorb / me.maxHp * 20) * 5) + '%';
      $('hpn').textContent = Math.max(0, Math.ceil(me.hp + me.absorb)); $('hp').classList.toggle('low', me.hp <= 6);
    });
    this.set('bar', me.inv.map(i => i.id + i.n).join() + '|' + me.sel + me.offhand + (me.shieldCd > 0), () => {
      $('hotbar').innerHTML = me.inv.map((it, i) => `<div class="slot ${i === me.sel ? 'on' : ''} ${it.n <= 0 ? 'empty' : ''}"><kbd>${i + 1}</kbd>${icon(it.id)}${it.n !== 1 || ITEMS[it.id].regen || ['bow', 'sunfruit', 'block'].includes(it.id) ? `<em>${it.n}</em>` : ''}</div>`).join('') + (me.offhand ? `<div class="slot off ${me.shieldCd > 0 ? 'empty' : ''}"><kbd>Use</kbd>${icon(me.offhand)}</div>` : '');
    });
    this.set('sel', me.sel + (me.held() ? me.held().id : ''), () => { const h = $('heldname'); h.textContent = info ? info.name : ''; h.classList.add('on'); this.nameT = 1.4; });
    if (this.nameT > 0 && (this.nameT -= dt) <= 0) $('heldname').classList.remove('on');
    this.set('status', (me.speedT > 0 ? 'Swift ' + Math.ceil(me.speedT / 20) : '') + (me.shieldCd > 0 ? ' Shield ' + Math.ceil(me.shieldCd / 20) : '') + (me.mightT > 0 ? ' Double damage ' + Math.ceil(me.mightT / 20) : '') + (me.springT > 0 ? ' Springs ' + Math.ceil(me.springT / 20) : '') + (m.potato ? (m.potato.f === me ? ' HOT BOMB ' : ' Their bomb ') + Math.ceil(m.potato.t / 20) : ''), v => { $('status').textContent = v.trim(); });

    // scores
    if (m.training) {
      this.set('clock', 'Training', v => { $('clock').textContent = v; });
      const s = me.stats, acc = s.swings ? Math.round(s.hits / s.swings * 100) : 0;
      this.set('tr', [s.hits, s.swings, s.bestCombo, s.crits, s.kos, s.combo, m.fighters[1].stats.kos].join(), () => { $('trainer').innerHTML = `<b>Your numbers</b><div><span>Accuracy</span><em>${acc}%</em></div><div><span>Hits</span><em>${s.hits}</em></div><div><span>Combo</span><em>${s.combo}</em></div><div><span>Best combo</span><em>${s.bestCombo}</em></div><div><span>Criticals</span><em>${s.crits}</em></div><div><span>Knockouts</span><em>${s.kos}</em></div><div><span>Times beaten</span><em>${m.fighters[1].stats.kos}</em></div>`; });
    } else {
      const secs = Math.ceil(m.timeLeft / 20);
      const alive = m.modeKey === 'rumble' ? m.fighters.filter(f => !f.dead).length + ' left' : m.modeKey === 'gauntlet' ? `Bot ${Math.min(m.wave + 1, m.mode.waves)} of ${m.mode.waves}` : m.boss ? (m.boss.guarded ? 'Protected' : m.boss.enraged ? 'Enraged' : 'Boss') : '';
      this.set('clock', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}|${alive}`, v => { const [a, b] = v.split('|'); $('clock').innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; $('clock').classList.toggle('low', secs <= 15); });
      const i = m.idx(me), o = 1 - i;
      this.set('pips', m.scores.join() + m.mode.first, () => { const p = n => Array.from({ length: m.mode.first }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join(''); $('pipsA').innerHTML = p(m.scores[i]); $('pipsB').innerHTML = p(m.scores[o] || 0); });
    }
    const foe = m.boss || (m.fighters.length === 2 ? m.fighters[1] : null);
    this.set('foe', foe && !nd && !foe.dead ? Math.ceil(foe.hp * 4) : -1, v => { $('foe').hidden = v < 0; if (v >= 0) $('foe').querySelector('i').style.width = Math.ceil(foe.hp / foe.maxHp * 20) * 5 + '%'; });
  }
}
