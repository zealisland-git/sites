// The menus of the Weapon Store and the Arena, and finding another player to battle.
import { app } from './app.js';
import { S, pet, petDesc, spend, stat, save, fighter, paidLeft } from './state.js';
import { WEAPONS, SHIELDS, POWERS, LADDER, RANKS, PAY, TAKE, LESSONS, powNo, lessonsOf, cantLearn, rankOf, nextRank } from './battle.js';
import { POW } from './brawl.js';
import { train, stepOf, whyNot } from './training.js';
import { BUILDS } from './data.js';
import { skinLook } from './skins.js';
import { cleanPet, folkLook } from './pet.js';
import { armThumb, armOf } from './weapons.js';
import { startDuel, duel, MOVE_ICON, POW_ICON } from './duel.js';
import { call, net, nick, ringLink } from './net.js';
import { others } from './others.js';
import { sfx } from './audio.js';

let K = null; const seek = { on: false, id: '', name: '', to: '', n: 0 }, shown = new Map();
const rows = k => Object.entries(BUILDS[k]).filter(([id]) => id !== 'hall').map(([id, r]) => `<div class="item roomrow" style="--pc:${r.color}"><span class="blot"></span><span><b>${r.name}</b><small>${r.line}</small></span><button class="btn sm" data-do="walk:${id}">Walk there</button></div>`).join('');
const pow = id => (WEAPONS[id] ? `Power +${WEAPONS[id].pow}` : `Guard +${SHIELDS[id].pow}`), inUse = id => S.arm.w === id || S.arm.s === id;

// ---- the Weapon Store ---------------------------------------------------------------------------
const armBtn = id => (S.arms.includes(id) ? `<button class="btn ${inUse(id) ? 'leaf' : 'alt'} sm" data-do="armUse:${id}" aria-pressed="${inUse(id)}">${inUse(id) ? 'In use' : 'Use'}</button>` : K.buyBtn(armOf(id).price, 'armBuy:' + id));
const armCard = id => { const a = armOf(id); return `<div class="card arm ${inUse(id) ? 'on' : ''}" style="--rc:${a.color}"><img src="${armThumb(id)}" alt=""><b>${a.name}</b><i class="pill">${pow(id)}</i><small>${a.line}</small>${armBtn(id)}</div>`; };
const look = list => { const at = K.ui.at && K.ui.at[0] === 'arm' && list[K.ui.at[1]] ? K.ui.at[1] : ''; if (!at) return ''; const a = list[at]; return `<div class="evohero" style="--pc:${a.color}"><img src="${armThumb(at)}" alt=""><h3>${a.name}</h3><p><i class="pill" style="--rc:${a.color}">${pow(at)}</i></p><p>${a.line}</p><div class="row">${armBtn(at)}</div></div>`; };
const kit = () => { const f = fighter(), one = (id, none) => (id ? `<span class="armbit"><img src="${armThumb(id)}" alt=""><b>${armOf(id).name}</b><small>${pow(id)}</small></span>` : `<span class="armbit none"><b>${none}</b></span>`); return `<div class="armkit">${one(f.w, 'No weapon yet')}${one(f.s, 'No shield yet')}</div>`; };

// ---- the Power Room ------------------------------------------------------------------------------
// every pet learns its own powers, and takes up to four into a battle
const powUse = id => pet().pow4.includes(id), powGot = id => pet().pows.includes(id), rest = n => `Rests ${POW[n].cd} seconds`;
const powBtn = w => { const p = pet(); if (powGot(w.id)) return `<button class="btn ${powUse(w.id) ? 'leaf' : 'alt'} sm" data-do="powUse:${w.id}" aria-pressed="${powUse(w.id)}">${powUse(w.id) ? 'Taking it' : 'Take it'}</button>`; if (whyNot(w, p)) return cantLearn(p.species, w.id) ? '' : `<button class="btn alt sm" disabled>From level ${w.lv}</button>`; const i = stepOf(w.id); return `<button class="btn sm" data-do="train:${w.id}">${i ? `Lesson ${i + 1} of ${lessonsOf(w).length}` : 'Train'}</button>`; };
const powIcon = w => `<i class="powi" style="--rc:${w.color}">${POW_ICON[powNo(w.id)]}</i>`;
const powSteps = w => { const l = lessonsOf(w), at = powGot(w.id) ? l.length : stepOf(w.id); return `<span class="steps">${l.map((k, i) => `<i class="${i < at ? 'on' : ''}">${LESSONS[k]}</i>`).join('')}</span>`; };
const powCard = w => { const no = cantLearn(pet().species, w.id); return `<div class="card arm ${powUse(w.id) ? 'on' : ''} ${no ? 'no' : ''}" style="--rc:${w.color}">${powIcon(w)}<b>${w.name}</b><small>${no ? `${K.esc(pet().name)} ${no}.` : w.line}</small>${powBtn(w)}</div>`; };
const powKit = () => { const p = pet(); return `<div class="armkit">${Array.from({ length: Math.max(2, p.pow4.length + (p.pow4.length % 2)) }, (_, i) => { const w = POWERS[powNo(p.pow4[i])]; return w ? `<span class="armbit">${powIcon(w)}<b>${w.name}</b><small>${rest(powNo(w.id))}</small></span>` : '<span class="armbit none"><b>No power here yet</b></span>'; }).join('')}</div>`; };
function powerPanel() {
  const p = pet(), n = K.esc(p.name), at = K.ui.at && K.ui.at[0] === 'pow' ? POWERS[powNo(K.ui.at[1])] : null, all = POWERS.filter(Boolean), no = all.filter(w => cantLearn(p.species, w.id)), got = all.filter(w => powGot(w.id)), can = all.filter(w => !powGot(w.id) && !no.includes(w)).sort((a, b) => (stepOf(b.id) - stepOf(a.id)) || a.lv - b.lv);
  return `${at ? `<div class="evohero" style="--pc:${at.color}">${powIcon(at)}<h3>${at.name}</h3><p>${at.line}</p><p><small>${rest(powNo(at.id))} after each use</small></p>${cantLearn(p.species, at.id) ? `<p><b>${n} can’t learn this one.</b> ${n} ${cantLearn(p.species, at.id)}.</p>` : `${powSteps(at)}<div class="row">${powBtn(at)}</div>`}</div>` : ''}
  <h3>${n}’s powers for battle</h3>${powKit()}<p>Powers can’t be bought. Each pet earns its own by training with Master Hoot, and takes up to ${TAKE} into a battle. They work only in the ring, and you can use them again after a rest.</p>
  ${got.length ? `<h3>Learned (${got.length})</h3><div class="grid two">${got.map(powCard).join('')}</div>` : ''}${can.length ? `<h3>${n} can learn (${can.length})</h3><div class="grid two">${can.map(powCard).join('')}</div>` : ''}${no.length ? `<h3>Not for ${n} (${no.length})</h3><p>Every kind of animal is good at different things. Another pet can learn these.</p><div class="grid two">${no.map(powCard).join('')}</div>` : ''}`;
}

// ---- the Arena ----------------------------------------------------------------------------------
const botLook = b => { const l = folkLook(b); return cleanPet(b.skin ? { ...l, look: { ...l.look, ...skinLook(b.species, b.breed, b.skin) } } : l); };
const botFight = b => ({ lv: b.stage, tk: b.tk, w: b.w, s: b.s, pw: b.pw || [] });
// another player's pet, played by the computer: its level decides how well it is armed, and which powers it has
function copyOf(p) { let h = 0; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const W = Object.keys(WEAPONS), Z = Object.keys(SHIELDS), st = p.look.stage, w = W[Math.min(12, Math.max(0, Math.round((st - 1) * 1.7) - 1 + h % 3))], s = st < 2 ? '' : Z[Math.min(4, Math.floor((st - 2) * 0.8) + (h >> 3) % 2)], l = POWERS.map((x, n) => (x && x.lv <= st && !cantLearn(p.look.species, x.id) ? n : 0)).filter(Boolean), pw = []; for (let i = 0; i < Math.min(4, Math.floor(st / 2)) && l.length; i++) pw.push(l.splice((h >> (3 + i * 4)) % l.length, 1)[0]); return { f: { lv: st, tk: Math.min(8, st), w, s, pw }, bot: { sk: 0.08 + st * 0.085, hit: 0.5 + (h >> 5) % 4 * 0.12, guard: 0.2 + (h >> 7) % 4 * 0.12, dm: 0.6 + st * 0.04 } }; }
const strong = f => `${f.w ? armOf(f.w).name : 'No weapon'}${f.s ? ` and ${armOf(f.s).name}` : ''}${(f.pw || []).length ? ` · ${f.pw.map(n => POWERS[n].name).join(', ')}` : ''}`;
const ladderRow = (b, i) => { const beat = i < S.arena.rung, now = i === S.arena.rung; return `<div class="item nb foe ${beat ? 'beat' : ''}">${K.lazyPet(botLook(b))}<span><b>${b.name} ${K.lvPill(b.stage)}</b><small>${i > S.arena.rung ? `Beat ${LADDER[i - 1].name} first.` : b.line}</small><small>${strong(b)}${now ? ` · first win ${b.win} coins` : beat ? ' · beaten' : ''}</small></span><button class="btn ${now ? '' : 'alt'} sm" data-do="duelLadder:${i}" ${i > S.arena.rung ? 'disabled' : ''}>${beat ? 'Again' : 'Battle'}</button></div>`; };
function arenaPanel() {
  const a = S.arena, r = rankOf(a.tro), n = nextRank(a.tro), p = pet(), f = fighter(), seen = new Set(), list = [...net.friends, ...net.players].filter(x => x.look && !seen.has(x.id) && seen.add(x.id)).slice(0, 6), live = others.list.length;
  const own = t => S.arms.filter(id => t[id]);
  return `<div class="arank" style="--rc:${r[2]}"><img src="${K.petThumb(petDesc())}" alt=""><span><b>${K.esc(p.name)} ${K.lvPill(p.stage)}</b><small>${r[0]} rank · ${a.tro} ${a.tro === 1 ? 'trophy' : 'trophies'}</small><div class="bar"><i style="width:${n ? (a.tro - r[1]) / (n[1] - r[1]) * 100 : 100}%"></i></div><small>${n ? `${n[1] - a.tro} more for ${n[0]}` : 'The highest rank there is!'} · ${a.won} won, ${a.lost} lost</small></span></div>
  ${kit()}${own(WEAPONS).length > 1 ? `<div class="chips arms">${own(WEAPONS).map(id => `<button class="chip" data-do="armUse:${id}" aria-pressed="${inUse(id)}">${armOf(id).name}</button>`).join('')}</div>` : ''}${own(SHIELDS).length > 1 ? `<div class="chips arms">${own(SHIELDS).map(id => `<button class="chip" data-do="armUse:${id}" aria-pressed="${inUse(id)}">${armOf(id).name}</button>`).join('')}</div>` : ''}${f.w && f.s ? '' : '<p>The Weapon Store in town sells weapons and shields. <button class="btn alt sm" data-do="go:weapon">Go there</button></p>'}
  <h4>Arena powers</h4>${powKit()}<button class="btn alt sm" data-do="walk:powers">${p.pows.length ? 'Change powers' : 'Learn powers'} in the Power Room</button>
  <h3>Battle another player</h3>${!S.online.joined ? '<p>Join the Town Square first, in Friends. Then you can battle other players.</p><button class="btn alt sm" data-do="tab:friends">Open Friends</button>' : `<p>${live ? `${live} other ${live === 1 ? 'player is' : 'players are'} in the game right now.` : 'Nobody else is in the game right now, but you can wait for someone.'} A win is worth ${PAY.live[0]} trophies.</p><button class="btn" data-do="duelFind">Find a player</button>`}
  <h3>The challengers</h3><p>Beat one to meet the next. ${paidLeft() ? `Your next ${paidLeft()} wins today pay coins.` : 'You have won all of today’s coins. Battles still give trophies and a little growth.'}</p>${(h => [...h.slice(a.rung, a.rung + 3), ...h.slice(0, a.rung).reverse()])(LADDER.map(ladderRow)).join('')}
  ${list.length ? `<h3>Other players’ pets</h3><p>The computer plays for them, so they can be away. A win is worth ${PAY.copy[0]} trophies.</p>${list.map(x => { const c = copyOf(x); return `<div class="item nb">${K.lazyPet(x.look)}<span><b>${K.esc(x.name)} ${K.lvPill(x.look.stage)}</b><small>${strong(c.f)}</small></span><button class="btn alt sm" data-do="duelCopy:${x.id}">Battle</button></div>`; }).join('')}` : ''}
  <h3>How to battle</h3><div class="rules">${[[0, 'Attack', 'Get close and swing. Bows, staffs and slingshots hit from far away. The third hit in a row is the strongest.', '#e8624a'], [1, 'Shield', 'Hold it up and hits do almost nothing. It gets tired, so let it rest.', '#5a9ae0'], [2, 'Move', 'Step out of the red circles before they go off.', '#b07ae0']].map(([i, n, l, c]) => `<span><i style="color:${c}">${MOVE_ICON[i]}</i><span><b>${n}</b> ${l}</span></span>`).join('')}</div><p>You can move around the whole ring. Every pet starts with 100 health, and the battle ends when one has none left, or after a minute and a half. Better weapons, better shields, higher levels and more tricks all help.</p><p>Ranks: ${RANKS.map(x => `${x[0]} ${x[1]}`).join(', ')}.</p>`;
}
export const ARENA_ROOMS = {
  arena: { hall: () => `${rows('arena')}${arenaPanel()}${K.jobCard('arena')}`, ring: () => `${arenaPanel()}${K.jobCard('arena')}`, powers: () => powerPanel() },
  weapon: {
    hall: () => `${look(WEAPONS)}${rows('weapon')}<h3>In use</h3>${kit()}<h3>Weapons</h3><p>A weapon makes your hits stronger in the Arena. It is only seen there.</p><div class="grid two">${Object.keys(WEAPONS).map(armCard).join('')}</div>${K.jobCard('weapon')}`,
    shield: () => `${look(SHIELDS)}${K.jobCard('weapon')}<h3>In use</h3>${kit()}<h3>Shields</h3><p>With a shield, every hit in the Arena does less.</p><div class="grid two">${Object.keys(SHIELDS).map(armCard).join('')}</div>`,
  },
};

// ---- starting a battle ---------------------------------------------------------------------------
const ready = () => { const n = pet().needs; if (duel.on || seek.on) return false; if (n.sleep < 10 || n.food < 10) { app.say(`${pet().name} is too ${n.sleep < 10 ? 'sleepy' : 'hungry'} to battle.`); sfx('no'); return false; } return true; };
const fightLadder = i => { const b = LADDER[i]; if (!b || i > S.arena.rung || !ready()) return; startDuel({ kind: 'ladder', rung: i, name: b.name, pet: botLook(b), f: botFight(b), bot: b, again: () => fightLadder(i) }); };
const fightCopy = id => { const p = [...net.friends, ...net.players].find(x => x.id === id); if (!p || !ready()) return; const c = copyOf(p); startDuel({ kind: 'copy', name: p.name, pet: p.look, f: c.f, bot: c.bot, again: () => fightCopy(id) }); };
const f0 = fighter;
function seekBox() { K.modal(`<h2>${seek.to ? `Asking ${K.esc(seek.name)}…` : 'Looking for a player…'}</h2><div class="seekring"><i></i></div><p>${seek.to ? 'They have a moment to say yes.' : 'Players in the game right now are being asked. This takes up to a minute.'}</p><div class="row"><button class="btn alt" data-do="duelStop">Stop looking</button></div>`); }
// asks the server for an opponent and waits. to: one player's id, or '' for anyone
async function find(to = '', name = '') {
  if (!S.online.joined || !ready()) return; Object.assign(seek, { on: true, id: '', to, name, n: seek.n + 1 }); const me = seek.n, stop = t => { if (seek.n !== me) return; seek.on = false; if (seek.id) call('duel', { op: 'leave', id: seek.id }).catch(() => {}); K.closeModal(); if (t) app.say(t); }; seekBox();
  try {
    let d = await call('duel', { op: 'find', v: 7, f: f0(), to }); const end = Date.now() + (to ? 40000 : 60000); const pass = d.pass; seek.id = d.id;
    while (seek.on && seek.n === me && d.st === 0 && Date.now() < end) { d = await call('duel', { op: 'look', id: seek.id, st: 0 }); }
    if (seek.n !== me || !seek.on) return; if (d.st !== 1 || !d.who) { if (d.st === 3) seek.id = ''; stop(d.st === 3 ? `${name || 'They'} can’t battle right now.` : to ? `${name} did not answer. Try again later.` : 'No player turned up. The challengers are ready, though!'); return; }
    seek.on = false; begin({ ...d, pass });
  } catch (e) { stop(e.message); }
}
function begin(d) {
  const who = d.who, name = nick(who.a, who.b); sfx('goal');
  startDuel({ kind: 'live', name, pet: cleanPet(who.look), me: d.f[d.side], f: d.f[d.side ? 0 : 1], live: ringLink(d), again: () => find() });
}
// somebody wants to battle (this comes along with the other players' positions)
app.duelAsk = q => {
  if (!K || duel.on || seek.on || app.act || app.frozen || document.hidden) return; const t = shown.get(q.id), open = !q.me; if (t) return; if (open && Date.now() - (shown.any || 0) < 150000) return; shown.set(q.id, 1); if (open) shown.any = Date.now(); const name = nick(q.a, q.b); sfx('ding');
  if (open) { app.duelToast(name); return; }
  K.modal(`<h2>${K.esc(name)} wants to battle!</h2>${others.get(q.from)?.look ? `<img src="${K.petThumb(others.get(q.from).look)}" alt="" width="140">` : ''}<p>It is only for fun. You can win trophies in the Arena.</p><div class="row"><button class="btn" data-do="duelYes:${q.from}">Battle!</button><button class="btn alt" data-do="duelNo:${q.id}">Not now</button></div>`);
};
app.duelToast = name => { let b = document.querySelector('#duelask'); if (b) b.remove(); b = document.createElement('div'); b.id = 'duelask'; b.innerHTML = `<b>${K.esc(name)} is looking for a battle</b><span><button class="btn sm" data-do="duelFind">Battle!</button><button class="btn alt sm" data-do="duelHush">No</button></span>`; document.querySelector('#hud').append(b); setTimeout(() => b.remove(), 14000); };
const hush = () => document.querySelector('#duelask')?.remove();
// after a battle
app.duelOver = r => {
  const o = r.o, w = r.res === 1, tro = r.tro; K.ui.again = o.again; const rk = rankOf(S.arena.tro);
  K.modal(`<h2>${w ? 'You win!' : r.res === 2 ? 'A draw!' : r.quit ? 'You gave up' : 'Good try!'}</h2><p>${w ? (r.first ? `You beat ${K.esc(o.name)} for the first time!` : r.gone === 'left' ? `${K.esc(o.name)} ran away.` : `You beat ${K.esc(o.name)}.`) : r.quit ? 'No coins this time.' : r.gone === 'late' ? 'You were away too long.' : `${K.esc(o.name)} ${r.res === 2 ? 'was just as strong' : 'won this time'}.`}</p>${r.coins ? `<div class="pay c">${r.coins}</div>` : ''}<p>${[r.xp && `+${r.xp} growth`, tro && `<b>${tro > 0 ? '+' : '−'}${Math.abs(tro)} ${Math.abs(tro) === 1 ? 'trophy' : 'trophies'}</b>`, `${rk[0]} rank`].filter(Boolean).join(' · ')}</p>${w && r.first && S.arena.rung < LADDER.length ? `<p>Next: <b>${LADDER[S.arena.rung].name}</b>.</p>` : w && r.first ? '<p><b>You are the Arena champion!</b></p>' : ''}<div class="row">${w && r.first && S.arena.rung < LADDER.length ? `<button class="btn" data-do="duelLadder:${S.arena.rung}">Battle ${LADDER[S.arena.rung].name}</button>` : `<button class="btn" data-do="again">${o.kind === 'live' ? 'Find another player' : 'Battle again'}</button>`}<button class="btn alt" data-do="closeModal">Done</button></div>`); K.hud();
};
export const ARENA_DO = {
  armBuy: id => { const a = armOf(id); if (!a || S.arms.includes(id) || !spend(a.price)) return; S.arms.push(id); S.arm[WEAPONS[id] ? 'w' : 's'] = id; stat('arms'); save(); sfx('buy'); app.say(`${a.name} is yours, and ready for the Arena.`); K.refreshAll(); },
  train: id => { K.closeModal(); if (innerWidth <= 760) K.closePanel(true); train(id); },
  powUse: id => { const p = pet(); if (!p.pows.includes(id)) return; if (powUse(id)) p.pow4 = p.pow4.filter(x => x !== id); else if (p.pow4.length >= TAKE) { app.say(`${p.name} can take ${TAKE} powers. Leave one out first.`); sfx('no'); return; } else p.pow4.push(id); save(); sfx('tap'); K.render(); },
  armUse: id => { if (!S.arms.includes(id)) return; const k = WEAPONS[id] ? 'w' : 's'; S.arm[k] = S.arm[k] === id ? '' : id; save(); sfx('tap'); K.render(); },
  duelLadder: i => { K.closeModal(); fightLadder(+i); }, duelCopy: id => fightCopy(id), duelFind: () => { hush(); find(); }, duelAsk: id => { const o = others.get(id); K.closeModal(); if (o) find(id, o.name); }, duelYes: id => { K.closeModal(); find(id, others.get(id)?.name || ''); }, duelHush: () => hush(),
  duelNo: id => { K.closeModal(); call('duel', { op: 'no', id }).catch(() => {}); },
  duelStop: () => { if (!seek.on) { K.closeModal(); return; } seek.on = false; seek.n++; if (seek.id) call('duel', { op: 'leave', id: seek.id }).catch(() => {}); K.closeModal(); },
};
export const initArena = k => { K = k; };
