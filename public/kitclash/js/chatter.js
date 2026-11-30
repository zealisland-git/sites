// What bots say, and what the announcer shouts.

const L = {
  sprout: { start: ['Is this the right button?', 'Please be gentle!', 'My first match!'], hit: ['I did it!', 'Was that me?', 'Oops, sorry!'], low: ['Uh oh.', 'Can we pause?'], win: ['I won?! I WON!', 'Wait until I tell my mom.'], lose: ['Good game!', 'I will practice.', 'That was fun anyway.'] },
  rusher: { start: ['No time to talk!', 'GO GO GO!', 'Catch me if you can!'], hit: ['ZOOM!', 'Too slow!', 'Faster!'], low: ['Still running!', 'I can do this all day!'], win: ['Speed wins!', 'That was quick.'], lose: ['I tripped.', 'Rematch! Now! Hurry!'] },
  strafer: { start: ['Round and round we go.', 'Try to hit this.'], hit: ['Missed me!', 'Over here!', 'Behind you!'], low: ['Getting dizzy...', 'Spin faster...'], win: ['Circle complete.', 'You spin me right out.'], lose: ['Knocked out of orbit.', 'I got dizzy.'] },
  turtle: { start: ['I can wait.', 'You first.', 'Nice and slow.'], hit: ['Patience.', 'Saw that coming.'], low: ['My shell!', 'Cracks are showing.'], win: ['Slow and steady.', 'Told you. Patience.'], lose: ['Too fast for me.', 'Back into my shell.'] },
  sniper: { start: ['Smile for the scope.', 'Stay right there.'], hit: ['Bullseye.', 'Called it.', 'Too easy from here.'], low: ['Too close! Too close!', 'Personal space, please.'], win: ['One shot, one champ.', 'Never saw me coming.'], lose: ['The wind moved.', 'My scope was foggy.'] },
  trickster: { start: ['Knock knock!', 'Watch closely...', 'Pick a card!'], hit: ['Ta-da!', 'Made you look!', 'Surprise!'], low: ['This is part of the trick.', 'Nothing up my sleeve...'], win: ['And for my next trick!', 'Abracadabra!'], lose: ['You saw through it.', 'Joke is on me.'] },
  berserk: { start: ['GRRRR!', 'I have had no breakfast!', 'SMASH TIME!'], hit: ['RAAAH!', 'MORE!', 'SMASH!'], low: ['NOW I AM MAD!', 'YOU WILL REGRET THAT!'], win: ['SMASHED!', 'NOBODY BEATS FURY!'], lose: ['I need a nap.', 'grr... good fight.'] },
  insane: { start: ['I have already seen how this ends.', 'You came. Good.', 'Try to last a minute.'], hit: ['Predictable.', 'Too slow.', 'Again.'], low: ['Interesting.', 'So you can fight.', 'Do not get used to it.'], win: ['As expected.', 'Next.', 'You blinked.'], lose: ['Impossible.', 'Recalculating...', 'Remember this day. I will.'] },
  ace: { start: ['Show me what you have got.', 'I have been waiting for this.'], hit: ['Too predictable.', 'Textbook.', 'Better.'], low: ['Impressive.', 'Now it gets interesting.'], win: ['Well fought.', 'Train harder.'], lose: ['You earned that.', 'A new champion...'] },
};
const BOSS = {
  stomper: { start: ['WHO WOKE ME UP?', 'TINY SNACK!'], low: ['THE GROUND WILL SHAKE!', 'NOW YOU MADE ME STOMPY!'], win: ['FLAT LIKE PANCAKE.'], lose: ['Ow. My... everything.'], hit: ['STOMP!', 'SQUISH!'] },
  bombardier: { start: ['Delivery for you, darling!', 'Boom o clock!'], low: ['More bombs! MORE!', 'You scorched my hat!'], win: ['Kaboom, darling.'], lose: ['Short fuse... my mistake.'], hit: ['Boom!', 'Express delivery!'] },
  hive: { start: ['WE ARE MANY.', 'BZZZZT. INTRUDER.'], low: ['PROTECT THE HIVE!', 'WE ARE ANGRY NOW.'], win: ['JOIN US.'], lose: ['we... are... sleepy...'], hit: ['STING!', 'BZZT!'] },
};
const RIVAL = ['Back for more?', 'I remember you!', 'Last time was too easy.', 'Round two, friend!'];
const pick = a => a[Math.floor(Math.random() * a.length)];

export class Chatter {
  constructor(match, say, rival) { this.m = match; this.say = say; this.rival = rival; this.cool = new Map(); this.low = new Set(); }
  talk(f, kind, chance = 1, text = null) {
    if (!f || f.kind !== 'bot' || f.minion || (!f.type && !f.boss) || Math.random() > chance) return;
    const now = this.m.tick_, last = this.cool.get(f) ?? -999;
    if (kind !== 'win' && kind !== 'lose' && now - last < 90) return;
    const set = (f.boss ? BOSS[f.boss] : L[f.type]) || L.ace;
    this.cool.set(f, now); this.say(f, text || pick(set[kind]));
  }
  event(e) {
    const m = this.m, me = m.me;
    switch (e.t) {
      case 'roundStart': if (e.round === 1) { const f = m.fighters[1]; this.talk(f, 'start', 1, this.rival ? pick(RIVAL) : null); } else { this.low.clear(); this.talk(m.fighters[1], 'start', 0.35); } break;
      case 'waveStart': this.low.clear(); this.talk(e.f, 'start'); break;
      case 'hit':
        if (e.target === me && e.src && e.src !== me) this.talk(e.src, 'hit', e.crit || e.src.stats.combo >= 2 ? 0.4 : 0.12);
        if (e.target !== me && e.target.hp < e.target.maxHp * 0.3 && !this.low.has(e.target)) { this.low.add(e.target); this.talk(e.target, 'low', 0.7); }
        break;
      case 'enrage': this.talk(e.f, 'low'); break;
      case 'lampOut': if (e.by && e.by !== me) this.talk(e.by, 'hit', 0.8); else if (e.by === me && e.f) this.talk(e.f, 'low', 0.9); break;
      case 'death': if (e.f === me && e.by) this.talk(e.by, 'win', 0.8); else if (e.f !== me) this.talk(e.f, 'lose', e.f.boss ? 1 : 0.6); break;
    }
  }
}

// Style: short shouts for good plays, worth a few bonus points if you win.
export class Hype {
  constructor(match, shout) { this.m = match; this.shout = shout; this.style = 0; this.count = {}; this.round(); this.behind = false; }
  round() { this.first = false; this.taken = 0; this.lastKo = -999; }
  call(text, pts) {
    this.style += pts; this.count[text] = (this.count[text] || 0) + 1;
    this.shout(text, pts);
  }
  event(e) {
    const m = this.m, me = m.me; if (!me || m.training) return;
    switch (e.t) {
      case 'roundStart': this.round(); if (m.mode.first > 1 && m.scores[1] >= m.mode.first - 1 && m.scores[0] < m.scores[1]) this.behind = true; break;
      case 'hit': {
        if (e.target === me && e.src !== me) { this.taken += e.dmg || 0.01; break; }
        if (e.src !== me) break;
        if (!this.first && e.kind === 'melee' && m.fighters.length === 2 && !m.boss) { this.first = true; this.call('First hit', 1); break; }
        const c = me.stats.combo;
        if (e.kind === 'melee' && c === 3) this.call('Triple!', 2);
        else if (e.kind === 'melee' && c === 5) this.call('Five-hit combo!', 3);
        else if (e.kind === 'melee' && c === 8) this.call('Unstoppable!', 5);
        else if (e.kind === 'arrow') {
          const d = Math.hypot(e.target.pos.x - me.pos.x, e.target.pos.z - me.pos.z);
          if (!e.target.onGround && !e.target.boss && d > 5) this.call('Air shot!', 3); else if (d > 17) this.call('Long shot!', 3);
        }
        break;
      }
      case 'death':
        if (e.by === me && e.f !== me && !e.f.minion) {
          if (me.hp <= 4 && !m.mode.noDamage) this.call('Clutch!', 5);
          else if (this.taken === 0 && m.modeKey !== 'gauntlet' && !e.f.boss) this.call('Untouched!', 4);
          else if (m.tick_ - this.lastKo < 100) this.call('Double knockout!', 4);
          else if (e.cause === 'void') this.call('Bye bye!', 2);
          this.lastKo = m.tick_;
        }
        break;
      case 'lampOut': if (e.by === me) this.call('Lights out!', 5); break;
      case 'out': if (e.by === me && m.fighters.length > 2) this.call('Final knockout!', 4); break;
      case 'shieldBreak': if (e.src === me) this.call('Shield cracked!', 2); break;
      case 'bossStun': this.call('Dizzy boss!', 3); break;
      case 'goal': if (e.f === me) this.call('What a goal!', 3); break;
      case 'potato': if (m.potato && m.potato.f !== me && m.potato.t < 50 && e.f !== me) this.call('Last second!', 4); break;
      case 'over': if (e.winner === me && this.behind) this.call('Comeback!', 6); break;
    }
  }
  summary() { return Object.entries(this.count).map(([t, n]) => t.replace('!', '') + (n > 1 ? ' ×' + n : '')).join(', '); }
}
