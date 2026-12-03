// The Trading Post menu: townsfolk swaps, players' offers (with comments and other ideas), and making your own.
import { S, spend, petById } from './state.js';
import { SPECIES, WEAR, FOODS, FURN, MAX_COINS, MAX_ITEMS, COIN_STEPS, TALK, RARITY, FOLK } from './data.js';
import { npcOffers, rerollNpc, fits, fitsAll, doNpc, market, syncTrades, postOffer, takeOffer, cancelOffer, takeCounter, refuseCounter, postIdea, dropIdea, answerIdea, comment } from './trade.js';
import { net, person } from './net.js';
import { freshLook, evoLook } from './pet.js';
import { app } from './app.js';

let K; // menu helpers from ui.js
const $ = s => document.querySelector(s), names = Object.entries(SPECIES).sort((a, b) => a[1].name.localeCompare(b[1].name)), KIND = { pet: 'Pet', wear: 'Accessory', food: 'Food', furn: 'Furniture', coins: 'Coins' };
const flat = it => (it.k === 'pet' && it.pet ? { ...it.pet, k: 'pet' } : it.k === 'pet' && it.id ? { ...petById(it.id), k: 'pet' } : it);
const itemPic = it => (it.k === 'pet' ? K.lazyPet({ species: it.species, stage: it.stage || 1, breed: it.breed || '', rad: it.rad, look: it.look || (it.stage >= 7 ? evoLook(it.species, it.breed) : freshLook(it.species)) }) : it.k === 'coins' ? '<span class="coinpic c"></span>' : `<img src="${K.thumb(it.k, it.id)}" alt="">`);
const itemName = it => (it.k === 'pet' ? (it.stage ? K.kindLine(it) : SPECIES[it.species].name) : it.k === 'wear' ? WEAR[it.id].name : it.k === 'furn' ? FURN[it.id].name : it.k === 'food' ? `${it.n} × ${FOODS[it.id].name}` : `${it.n.toLocaleString('en')} coins${it.per ? ' per level' : ''}`);
const namesOf = l => l.map(x => itemName(flat(x))).join(' + '), tile = it => `<div class="tl">${itemPic(it)}<b>${itemName(it)}</b>${it.k === 'pet' ? (it.stage ? K.lvPill(it.stage) : K.pill(it.species)) : ''}</div>`;
const side = (l, label) => `<div class="side ${l.length > 1 ? 'many' : ''}"><small>${label}</small><div>${l.map(x => tile(flat(x))).join('')}</div></div>`;
const swap = (give, want, a = 'You get', b = 'You give') => `<div class="swap2">${side(give, a)}<span>${K.ICON.trade}</span>${side(want, b)}</div>`;
const missing = want => (want.k === 'pet' ? (S.pets.some(p => p.species === want.species) ? 'You can’t trade your only pet.' : `You need a ${SPECIES[want.species].name.toLowerCase()}.`) : want.k === 'coins' ? 'Not enough coins.' : `You need ${itemName(want).toLowerCase()}.`);
const lacks = list => { const w = list.find(x => !fits(x).length); return w ? missing(w) : 'You don’t have all of this.'; };

export function tradePanel(kit) {
  K = kit; const { ui } = K; ui.tr = ui.tr || 'npc'; const tabs = { npc: 'Townsfolk', players: 'Players', mine: 'My offers', new: ui.offer && ui.offer.idea ? 'My idea' : 'New offer' };
  return `<p class="hello">Swap pets, outfits, food, furniture and coins. Fair trades only!</p><div class="chips">${Object.entries(tabs).map(([k, v]) => `<button class="chip" data-do="trTab:${k}" aria-pressed="${ui.tr === k}">${v}${k === 'mine' && S.held.length ? ` (${S.held.length})` : ''}</button>`).join('')}</div>${VIEW[ui.tr]()}`;
}
const joinBox = '<div class="empty"><p><b>Join the Town Square</b> to trade with other players. There is no chat: they only see a made-up nickname and what you offer.</p><button class="btn berry" data-do="tab:friends">Open Friends</button></div>';
const talkBox = l => (l && l.length ? `<div class="talk">${l.map(k => `<p><b>${K.esc(k.name)}:</b> ${K.esc(k.say)}</p>`).join('')}</div>` : '');
const VIEW = {
  npc() {
    const l = npcOffers();
    return `<p>New offers every day. A pet you get comes at the same level as the one you give (up to Senior).</p>${l.map((o, i) => { const done = S.npc.done.includes(i), ok = fits(o.want).length > 0; return `<div class="deal ${done ? 'done' : ''}"><h4>${K.lazyPet({ species: o.face, stage: 4, look: freshLook(o.face) })}${o.who}</h4>${swap([o.give], [o.want])}${done ? '<p><b>Traded!</b></p>' : `<button class="btn wide ${ok ? 'leaf' : ''}" data-do="npc:${i}" ${ok ? '' : 'disabled'}>${ok ? 'Trade' : missing(o.want)}</button>`}</div>`; }).join('')}<button class="btn alt wide" data-do="npcNew" ${K.can(60) ? '' : 'disabled'}>Ask for other offers ${K.price(60)}</button>`;
  },
  players() {
    if (!S.online.joined) return joinBox;
    if (!market.ok) return '<p class="hello">Can’t reach the Trading Post right now.</p><button class="btn alt sm" data-do="trRefresh">Try again</button>';
    if (!market.loaded) return '<p>Looking for offers…</p>';
    return `<p>Offers left by other players. The first one to take an offer gets it. You can also leave a comment, or offer something else.</p>${market.open.length ? market.open.map(t => { const ok = fitsAll(t.want), mine = S.held.some(h => h.kind === 'idea' && h.trade === t.id); return `<div class="deal ${t.forMe ? 'forme' : ''}"><h4>${K.esc(t.name)}${t.forMe ? ' <small>just for you</small>' : ''}</h4>${swap(t.give, t.want)}${talkBox(t.talk)}<button class="btn wide ${ok ? 'leaf' : ''}" data-do="take:${t.id}" ${ok ? '' : 'disabled'}>${ok ? 'Trade' : lacks(t.want)}</button><div class="row two"><button class="btn alt sm" data-do="ideaFor:${t.id}" ${mine ? 'disabled' : ''}>${mine ? 'Your idea is waiting' : 'Another idea'}</button><button class="btn alt sm" data-do="sayBox:${t.id}">Comment</button></div></div>`; }).join('') : '<div class="empty"><p>No offers right now. Leave one of your own!</p></div>'}<button class="btn alt sm" data-do="trRefresh">Look again</button>`;
  },
  mine() {
    const offers = S.held.filter(h => h.kind === 'offer'), ideas = S.held.filter(h => h.kind === 'idea');
    return `${offers.length ? offers.map(h => { const f = h.to && person(h.to), fk = FOLK.find(x => x.id === h.who), m = market.mine.find(x => x.id === h.id); return `<div class="deal">${swap(h.want, h.items, 'You want', 'You offered')}<p>${h.to ? `Waiting for ${f ? K.esc(f.name) : 'a friend'}.` : fk ? `Waiting for ${fk.name}.` : h.who === 'folk' || h.local ? 'Waiting for the townsfolk.' : h.who === 'players' ? 'Waiting for another player.' : 'Waiting for players and townsfolk.'} It comes back by itself after 7 days.</p>${m ? talkBox(m.talk) : ''}${m ? m.ideas.map(i => `<div class="counter"><h4>${K.esc(i.name)} has another idea</h4>${swap(i.give, h.items)}<div class="row"><button class="btn sm leaf" data-do="ideaYes:${i.id}">Trade</button><button class="btn alt sm" data-do="ideaNo:${i.id}">No thanks</button></div></div>`).join('') : ''}${looks(h)}<button class="btn alt wide" data-do="unoffer:${h.id}">Take it back</button></div>`; }).join('') : '<div class="empty"><p>You have no offers waiting.</p><button class="btn" data-do="trTab:new">Make an offer</button></div>'}
    ${ideas.length ? `<h3>Your ideas to other players</h3>${ideas.map(h => `<div class="deal">${swap(h.want, h.items, 'You would get', 'You offered')}<p>Waiting for ${K.esc(h.name || 'a player')} to answer.</p><button class="btn alt wide" data-do="unidea:${h.id}">Take it back</button></div>`).join('')}` : ''}`;
  },
  new() {
    const on = S.online.joined, o = offer(), fr = [...net.friends, ...net.players.filter(p => !net.friends.some(f => f.id === p.id))], t = o.idea;
    const opt = (v, x, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${x}</option>`;
    if (t) return `<h3>${K.esc(t.name)} offers</h3>${side(t.give, 'You would get')}<p>They asked for ${K.esc(namesOf(t.want))}.</p><h3>You give instead</h3>${composer('give')}<p style="margin-top:12px">Your things wait at the Trading Post until ${K.esc(t.name)} says yes or no.</p><div class="foot"><button class="btn alt sm" data-do="ideaStop">Cancel</button><button class="btn leaf" id="ofGo" data-do="sendIdea" ${ready() ? '' : 'disabled'}>Send this idea</button></div>`;
    return `<h3>You give</h3>${composer('give')}<h3>You want</h3>${composer('want')}<h3>Who can take it</h3><select class="field" data-of="to" aria-label="Who can take it">${on ? opt('all', 'Everyone: players and townsfolk', o.to) + opt('players', 'Any player', o.to) + opt('folk', 'Any townsperson', o.to) : opt('all', 'Any townsperson', o.to)}${fr.length && on ? `<optgroup label="Players">${fr.map(f => opt(f.id, K.esc(f.name), o.to)).join('')}</optgroup>` : ''}<optgroup label="Townsfolk">${FOLK.map(f => opt(f.id, f.name, o.to)).join('')}</optgroup></select>${on ? '' : '<p style="margin-top:12px">Join the Town Square (in Friends) so that other players can see it too.</p>'}<p style="margin-top:12px">What you offer waits at the Trading Post until someone takes it. The townsfolk want a fair swap, and they come by over the next few minutes. Other players can comment, or suggest something else.${o.give.some(x => x.k === 'pet') ? ' The other player gives a pet a new name.' : ''}</p><button class="btn wide leaf" id="ofGo" data-do="offer" ${ready() ? '' : 'disabled'}>${goText()}</button>`;
  },
};
// ---- putting an offer together -----------------------------------------------------------------
const blankOffer = () => ({ give: [], want: [], to: 'all', gk: 'pet', wk: 'pet', idea: null });
function offer() { const o = K.ui.offer; if (!o || !Array.isArray(o.give)) K.ui.offer = { ...blankOffer(), ...(o && o.to ? { to: o.to } : {}) }; const q = K.ui.offer; q.give = q.give.filter(x => (x.k === 'pet' ? petById(x.id) : x.k === 'coins' ? true : fits(x).length)); return q; }
const coinsIn = l => l.reduce((a, x) => a + (x.k === 'coins' ? x.n : 0), 0), only = l => l.length > 0 && l.every(x => x.k === 'coins');
function ready() { const o = K.ui.offer, w = o.idea ? o.idea.give : o.want; return o.give.length > 0 && w.length > 0 && !(only(o.give) && only(w)) && coinsIn(o.give) <= S.coins && o.give.filter(x => x.k === 'pet').length < Math.max(1, S.pets.length) && (o.idea || S.held.filter(h => h.kind === 'offer').length < 4); }
const goText = () => (S.held.filter(h => h.kind === 'offer').length >= 4 ? 'Four offers is the most' : only(K.ui.offer.give) && only(K.ui.offer.want) ? 'Coins for coins is not a trade' : 'Leave this offer');
const basket = f => { const l = K.ui.offer[f]; return l.length ? l.map((x, i) => `<div class="tl">${itemPic(flat(x))}<b>${itemName(flat(x))}</b><button class="x" data-do="ofDel:${f}=${i}" aria-label="Take out">×</button></div>`).join('') : `<p class="dim">Nothing yet. Add up to ${MAX_ITEMS} things.</p>`; };
const coinBox = f => { const n = coinsIn(K.ui.offer[f]), max = f === 'give' ? Math.min(S.coins, MAX_COINS) : MAX_COINS; return `<div class="coinbox"><label>How many coins?<input class="field" id="coin-${f}" type="number" inputmode="numeric" min="0" max="${max}" step="1" placeholder="Type any number" value="${n || ''}" data-coin="${f}"></label><div class="row">${COIN_STEPS.map(s => `<button class="btn alt sm" data-do="ofAdd:${f}=${s}">+${s.toLocaleString('en')}</button>`).join('')}<button class="btn alt sm" data-do="ofAdd:${f}=0">Clear</button></div>${f === 'give' ? `<p class="dim">You have ${S.coins.toLocaleString('en')} coins.</p>` : ''}</div>`; };
function composer(f) {
  const o = K.ui.offer, l = o[f], k = f === 'give' ? o.gk : o.wk, full = l.length >= MAX_ITEMS, has = (kk, id) => l.some(x => x.k === kk && x.id === id), card = (cmd, pic, name, small, off) => `<button class="card" data-do="${cmd}" ${off || full ? 'disabled' : ''}>${pic}<b>${name}</b>${small ? `<small>${small}</small>` : ''}</button>`;
  const picks = f === 'give' ? {
    pet: () => (S.pets.length < 2 ? '<p>You can’t trade your only pet. Hatch another one first.</p>' : `<div class="grid">${S.pets.filter(p => !has('pet', p.id)).map(p => card(`ofPut:give=pet=${p.id}`, K.lazyPet(K.petDesc(p)), K.esc(p.name), K.kindLine(p), l.filter(x => x.k === 'pet').length >= S.pets.length - 1)).join('')}</div>`),
    wear: () => (S.wear.length ? `<div class="grid">${S.wear.filter(w => !has('wear', w) && !WEAR[w].prize).map(w => card(`ofPut:give=wear=${w}`, `<img src="${K.thumb('wear', w)}" alt="">`, WEAR[w].name)).join('')}</div>` : '<p>You have no accessories to trade.</p>'),
    food: () => { const h = Object.keys(S.pantry).filter(x => S.pantry[x] > 0); return h.length ? `<div class="grid">${h.map(x => { const inn = (l.find(q => q.k === 'food' && q.id === x) || { n: 0 }).n; return card(`ofPut:give=food=${x}`, `<img src="${K.thumb('food', x)}" alt="">`, FOODS[x].name, `${inn} of ${S.pantry[x]}`, inn >= S.pantry[x]); }).join('')}</div>` : '<p>Your food bag is empty.</p>'; },
    furn: () => { const h = S.furn.filter(x => FURN[x].price && !has('furn', x)); return h.length ? `<div class="grid">${h.map(x => card(`ofPut:give=furn=${x}`, `<img src="${K.thumb('furn', x)}" alt="">`, FURN[x].name)).join('')}</div>` : '<p>You have no furniture to trade.</p>'; },
    coins: () => coinBox('give'),
  } : Object.assign({ coins: () => coinBox('want') }, Object.fromEntries([['pet', names.map(([x, s]) => [x, `${s.name} (${RARITY[s.rarity].name})`]), 'Choose an animal'], ['wear', Object.entries(WEAR).filter(([, w]) => !w.prize).map(([x, w]) => [x, w.name]), 'Choose an accessory'], ['food', Object.entries(FOODS).map(([x, w]) => [x, w.name]), 'Choose a food'], ['furn', Object.entries(FURN).filter(([, w]) => w.price).map(([x, w]) => [x, w.name]), 'Choose furniture']].map(([kk, list, ph]) => [kk, () => `<select class="field" data-add="${kk}" aria-label="${ph}" ${full ? 'disabled' : ''}><option value="">${ph}…</option>${list.map(([x, t]) => `<option value="${x}">${t}</option>`).join('')}</select>`])));
  return `<div class="basket" id="bk-${f}">${basket(f)}</div><div class="chips">${Object.entries(KIND).map(([x, v]) => `<button class="chip" data-do="ofK:${f}=${x}" aria-pressed="${k === x}">${v}</button>`).join('')}</div>${full && k !== 'coins' ? `<p class="dim">That is ${MAX_ITEMS} things, the most for one side.</p>` : ''}${picks[k]()}`;
}
function setCoins(f, n, keep) {
  const o = offer(), l = o[f], max = f === 'give' ? Math.min(S.coins, MAX_COINS) : MAX_COINS, v = Math.max(0, Math.min(max, Math.floor(+n) || 0)), i = l.findIndex(x => x.k === 'coins'); if (v && i >= 0) l[i].n = v; else if (v && l.length < MAX_ITEMS) l.push({ k: 'coins', n: v }); else if (!v && i >= 0) l.splice(i, 1);
  const b = $('#bk-' + f); if (b) { b.innerHTML = basket(f); K.runLazy(); } const g = $('#ofGo'); if (g) { g.disabled = !ready(); if (!o.idea) g.textContent = goText(); } if (!keep) { const e = $('#coin-' + f); if (e) e.value = coinsIn(l) || ''; }
}
// what the townsfolk think of an offer so far
function looks(h) {
  const l = Object.entries(h.seen || {}).map(([id, a]) => [FOLK.find(f => f.id === id), a]).filter(x => x[0]); if (h.who === 'players' || h.to) return ''; const c = h.counter && FOLK.find(f => f.id === h.counter.f);
  return `<div class="looks"><b>${l.length ? `${l.length} ${l.length === 1 ? 'townsperson has' : 'townsfolk have'} looked` : 'No townsfolk have looked yet'}</b>${l.slice(-4).map(([f, a]) => `<p>${K.lazyPet({ species: f.species, stage: f.stage, wear: f.wear, look: freshLook(f.species) })}<span><b>${f.name}:</b> ${a.r === 'counter' ? 'I have another idea!' : K.esc(a.why || 'Hmm.')}</span></p>`).join('')}</div>${c ? `<div class="counter"><h4>${c.name} offers this instead</h4>${swap([h.counter.give], h.items)}<div class="row"><button class="btn sm leaf" data-do="ctake:${h.id}">Trade</button><button class="btn alt sm" data-do="cno:${h.id}">No thanks</button></div></div>` : ''}`;
}
// turn a list of requests into exactly what you hand over, asking which pet when there is more than one
async function choose(want, title, get) {
  const out = []; for (const w of want) {
    if (w.k !== 'pet') { out.push({ ...w }); continue; } const l = S.pets.filter(p => p.species === w.species && !out.some(x => x.id === p.id)); if (!l.length) return null; if (l.length === 1) { out.push({ k: 'pet', id: l[0].id }); continue; }
    const id = await new Promise(r => { K.ui.choice = r; K.modal(`<h2>${title}</h2><p>Which ${SPECIES[w.species].name.toLowerCase()} will you give?</p><div class="grid">${l.map(p => `<button class="card" data-do="choice:${p.id}"><img src="${K.petThumb(K.petDesc(p))}" alt=""><b>${K.esc(p.name)}</b><small>${K.kindLine(p)}</small></button>`).join('')}</div><div class="row"><button class="btn alt" data-do="choice:">Cancel</button></div>`); }); if (!id) return null; out.push({ k: 'pet', id });
  }
  const big = out.map(x => x.k === 'pet' && petById(x.id)).filter(p => p && p.stage >= 4);
  return new Promise(r => { K.ui.choice = r; K.modal(`<h2>${title}</h2>${swap(get, out)}${big.length ? `<p><b>You can’t undo a trade.</b> ${big.map(p => `${K.esc(p.name)} is a ${K.kindLine(p)}`).join(', ')}.</p>` : ''}<div class="row"><button class="btn ${big.length ? 'berry' : 'leaf'}" data-do="choice:yes">Trade</button><button class="btn alt" data-do="choice:">Cancel</button></div>`); K.runLazy(); }).then(v => (v === 'yes' ? out : null));
}
function after(r) { K.sfx('goal'); if (r && r.text) K.say(r.text, 'goal'); app.refreshPet(); app.fitPet(); if (app.place.refit) app.place.refit(); K.refreshAll(); if (r && r.pet) nameNew(r.pet); }
function nameNew(p) { K.modal(`<h2>Meet your new ${SPECIES[p.species].name.toLowerCase()}!</h2><img src="${K.petThumb(K.petDesc(p))}" alt="" width="170"><p>${K.lvPill(p.stage)} ${K.kindLine(p)}</p><input class="field" id="nm" maxlength="14" value="${K.esc(p.name)}" aria-label="Pet name"><div class="row"><button class="btn" data-do="nameIt:${p.id}">Welcome!</button></div>`); }
const oops = e => { K.say(e.message); K.sfx('no'); }, changed = () => { app.refreshPet(); app.fitPet(); if (app.place.refit) app.place.refit(); K.refreshAll(); };

export const TRADE_DO = kit => { K = kit; return {
  trTab: t => { if (t !== 'new' && K.ui.offer && K.ui.offer.idea) K.ui.offer = null; K.ui.tr = t; K.render(true); if (t === 'players' || t === 'mine') TRADE_REFRESH(); },
  trRefresh: () => TRADE_REFRESH(true),
  npc: async i => { const o = npcOffers()[+i]; if (!o) return; const c = await choose([o.want], `Trade with ${o.who}?`, [o.give]); if (!c) return; const r = doNpc(+i, c[0].id); if (r) after(r); else K.sfx('no'); },
  npcNew: () => { if (spend(60)) { rerollNpc(); K.sfx('buy'); K.render(true); } },
  choice: id => { const f = K.ui.choice; K.ui.choice = null; K.closeModal(); f && f(id); },
  nameIt: id => { const p = S.pets.find(x => x.id === id), v = String($('#nm')?.value || '').replace(/[<>&"]/g, '').trim().slice(0, 14); if (p && v) p.name = v; K.closeModal(); K.refreshAll(); },
  take: async id => { const t = market.open.find(x => x.id === id); if (!t) return; const c = await choose(t.want, `Trade with ${K.esc(t.name)}?`, t.give); if (!c) return; try { after(await takeOffer(t, c)); } catch (e) { oops(e); TRADE_REFRESH(); } },
  ctake: async id => { const h = S.held.find(x => x.id === id); if (!h || !h.counter) return; try { const r = await takeCounter(id); if (r) after(r); else K.refreshAll(); } catch (e) { oops(e); } },
  cno: id => { refuseCounter(id); K.sfx('tap'); K.render(); },
  unoffer: async id => { try { await cancelOffer(id); K.say('You have it back.'); } catch (e) { K.say(e.message); } changed(); TRADE_REFRESH(); },
  // other ideas and comments
  ideaFor: id => { const t = market.open.find(x => x.id === id); if (!t) return; K.ui.offer = { ...blankOffer(), idea: t }; K.ui.tr = 'new'; K.render(true); }, ideaStop: () => { K.ui.offer = null; K.ui.tr = 'players'; K.render(true); },
  sendIdea: () => { const o = offer(), t = o.idea; if (!t || !ready()) return; K.ask('Send this idea?', `You would give ${K.esc(namesOf(o.give))} and get ${K.esc(namesOf(t.give))}.`, 'Send it', async () => { try { await postIdea(t, o.give); K.ui.offer = null; K.ui.tr = 'mine'; K.say(`${t.name} will see your idea.`, 'goal'); K.sfx('buy'); } catch (e) { oops(e); } changed(); }, 'leaf'); },
  unidea: async id => { try { await dropIdea(id); K.say('You have it back.'); } catch (e) { K.say(e.message); } changed(); TRADE_REFRESH(); },
  ideaYes: async id => { const m = market.mine.find(x => x.ideas.some(i => i.id === id)), i = m && m.ideas.find(x => x.id === id), h = m && S.held.find(x => x.id === m.id); if (!i || !h) return; const ok = await new Promise(r => { K.ui.choice = r; K.modal(`<h2>Trade with ${K.esc(i.name)}?</h2>${swap(i.give, h.items)}<div class="row"><button class="btn leaf" data-do="choice:yes">Trade</button><button class="btn alt" data-do="choice:">Cancel</button></div>`); K.runLazy(); }); if (ok !== 'yes') return; try { const n = await answerIdea(id, true); n.forEach(x => K.say(x, 'goal')); K.sfx('goal'); } catch (e) { oops(e); } changed(); TRADE_REFRESH(); },
  ideaNo: async id => { try { await answerIdea(id, false); } catch (e) { K.say(e.message); } K.sfx('tap'); K.render(); },
  sayBox: id => { const t = market.open.find(x => x.id === id); if (!t) return; K.modal(`<h2>Say something</h2><p>${K.esc(t.name)} and everyone who looks at this offer will see it.</p><div class="col">${TALK.slice(0, 9).map((x, i) => `<button class="btn alt sm" data-do="sayIt:${id}=${i}">${x}</button>`).join('')}<button class="btn" data-do="closeModal">Cancel</button></div>`); },
  sayIt: async v => { const [id, i] = v.split('='), t = market.open.find(x => x.id === id); K.closeModal(); if (!t) return; try { await comment(t, +i); K.sfx('star'); K.say('Said!'); } catch (e) { oops(e); } K.render(); },
  // building an offer
  ofK: v => { const [f, k] = v.split('='); offer()[f === 'give' ? 'gk' : 'wk'] = k; K.sfx('tap'); K.render(); },
  ofPut: v => { const [f, k, id] = v.split('='), l = offer()[f], had = l.find(x => x.k === k && x.id === id); if (k === 'food' && had) had.n = Math.min(99, f === 'give' ? S.pantry[id] : 99, had.n + 1); else if (!had && l.length < MAX_ITEMS) l.push(k === 'food' ? { k, id, n: 1 } : k === 'pet' && f === 'want' ? { k, species: id } : { k, id }); K.sfx('tap'); K.render(); },
  ofDel: v => { const [f, i] = v.split('='), l = offer()[f], x = l[+i]; if (!x) return; if (x.k === 'food' && x.n > 1) x.n--; else l.splice(+i, 1); K.sfx('tap'); K.render(); },
  ofAdd: v => { const [f, n] = v.split('='); setCoins(f, +n ? coinsIn(offer()[f]) + +n : 0); K.sfx('tap'); },
  offer: () => { const o = offer(); if (!ready()) return; K.ask('Leave this offer?', `You give <b>${K.esc(namesOf(o.give))}</b> and want <b>${K.esc(namesOf(o.want))}</b>.`, 'Leave it here', async () => { try { const who = await postOffer(o.give, o.want, o.to || 'all'); K.ui.offer = null; K.ui.tr = 'mine'; K.say('Your offer is at the Trading Post.', 'goal'); if (who.length) K.say(`${who.join(' and ')} ${who.length > 1 ? 'are' : 'is'} coming to look.`); K.sfx('buy'); } catch (e) { oops(e); } changed(); }, 'leaf'); },
}; };
async function TRADE_REFRESH(loud) { if (!S.online.joined) return; try { const n = await syncTrades(); n.forEach(x => K.say(x, 'goal')); } catch { market.ok = false; if (loud) K.say('Can’t reach the Trading Post.'); } if (K.ui.tab === 'trade' && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName || '')) K.render(); K.hud(); }
document.addEventListener('change', e => { const d = e.target?.dataset || {}; if (d.of && K.ui.offer) { K.ui.offer[d.of] = e.target.value; K.render(); } if (d.add && e.target.value) { const l = offer().want, id = e.target.value, had = l.find(x => x.k === d.add && x.id === id); if (d.add === 'food' && had) had.n = Math.min(99, had.n + 1); else if (l.length < MAX_ITEMS && !(had && d.add !== 'pet')) l.push(d.add === 'pet' ? { k: 'pet', species: id } : d.add === 'food' ? { k: 'food', id, n: 1 } : { k: d.add, id }); K.sfx('tap'); K.render(); } });
document.addEventListener('input', e => { const f = e.target?.dataset?.coin; if (f && K && K.ui.offer) setCoins(f, e.target.value, true); });
document.addEventListener('focusout', e => { const f = e.target?.dataset?.coin; if (f && K && K.ui.offer) setCoins(f, e.target.value); });
