// The Trading Post menu: townsfolk swaps, players' offers, and making your own.
import { S, pet, spend } from './state.js';
import { SPECIES, WEAR, FOODS, TRADE_COINS, RARITY, FOLK } from './data.js';
import { npcOffers, rerollNpc, fits, doNpc, market, syncTrades, postOffer, takeOffer, cancelOffer, takeCounter, refuseCounter } from './trade.js';
import { net, nick } from './net.js';
import { freshLook, evoLook } from './pet.js';
import { app } from './app.js';

let K; // menu helpers from ui.js
const names = Object.entries(SPECIES).sort((a, b) => a[1].name.localeCompare(b[1].name));
const itemPic = it => (it.k === 'pet' ? K.lazyPet({ species: it.species, stage: it.stage || 1, breed: it.breed || '', rad: it.rad, look: it.look || (it.stage >= 7 ? evoLook(it.species, it.breed) : freshLook(it.species)) }) : it.k === 'wear' ? `<img src="${K.thumb('wear', it.id)}" alt="">` : it.k === 'food' ? `<img src="${K.thumb('food', it.id)}" alt="">` : '<span class="coinpic c"></span>');
const itemName = it => (it.k === 'pet' ? (it.stage ? K.kindLine(it) : SPECIES[it.species].name) : it.k === 'wear' ? WEAR[it.id].name : it.k === 'food' ? `${it.n} × ${FOODS[it.id].name}` : `${it.n.toLocaleString('en')} coins${it.per ? ' per level' : ''}`);
const swap = (give, want) => `<div class="swap"><div>${itemPic(give)}<b>${itemName(give)}</b>${give.k === 'pet' ? K.pill(give.species) : ''}<small>You get</small></div><span>${K.ICON.trade}</span><div>${itemPic(want)}<b>${itemName(want)}</b>${want.k === 'pet' ? K.pill(want.species) : ''}<small>You give</small></div></div>`;
const missing = want => (want.k === 'pet' ? (S.pets.some(p => p.species === want.species) ? 'You can’t trade your only pet.' : `You need a ${SPECIES[want.species].name.toLowerCase()}.`) : want.k === 'coins' ? 'Not enough coins.' : 'You don’t have this.');

export function tradePanel(kit) {
  K = kit; const { ui } = K; ui.tr = ui.tr || 'npc'; const tabs = { npc: 'Townsfolk', players: 'Players', mine: 'My offers', new: 'New offer' };
  return `<p class="hello">Swap pets, outfits and coins. Fair trades only!</p><div class="chips">${Object.entries(tabs).map(([k, v]) => `<button class="chip" data-do="trTab:${k}" aria-pressed="${ui.tr === k}">${v}${k === 'mine' && S.held.length ? ` (${S.held.length})` : ''}</button>`).join('')}</div>${VIEW[ui.tr]()}`;
}
const joinBox = '<div class="empty"><p><b>Join the Town Square</b> to trade with other players. There is no chat: they only see a made-up nickname and what you offer.</p><button class="btn berry" data-do="tab:friends">Open Friends</button></div>';
const VIEW = {
  npc() {
    const l = npcOffers();
    return `<p>New offers every day. A pet you get comes at the same level as the one you give (up to Senior).</p>${l.map((o, i) => { const done = S.npc.done.includes(i), ok = fits(o.want).length > 0; return `<div class="deal ${done ? 'done' : ''}"><h4>${K.lazyPet({ species: o.face, stage: 4, look: freshLook(o.face) })}${o.who}</h4>${swap(o.give, o.want)}${done ? '<p><b>Traded!</b></p>' : `<button class="btn wide ${ok ? 'leaf' : ''}" data-do="npc:${i}" ${ok ? '' : 'disabled'}>${ok ? 'Trade' : missing(o.want)}</button>`}</div>`; }).join('')}<button class="btn alt wide" data-do="npcNew" ${K.can(60) ? '' : 'disabled'}>Ask for other offers ${K.price(60)}</button>`;
  },
  players() {
    if (!S.online.joined) return joinBox;
    if (!market.ok) return '<p class="hello">Can’t reach the Trading Post right now.</p><button class="btn alt sm" data-do="trRefresh">Try again</button>';
    if (!market.loaded) return '<p>Looking for offers…</p>';
    return `<p>Offers left by other players. The first one to take an offer gets it.</p>${market.open.length ? market.open.map(t => { const ok = fits(t.want).length > 0; return `<div class="deal ${t.forMe ? 'forme' : ''}"><h4>${K.esc(t.name)}${t.forMe ? ' <small>just for you</small>' : ''}</h4>${swap(t.give, t.want)}<button class="btn wide ${ok ? 'leaf' : ''}" data-do="take:${t.id}" ${ok ? '' : 'disabled'}>${ok ? 'Trade' : missing(t.want)}</button></div>`; }).join('') : '<div class="empty"><p>No offers right now. Leave one of your own!</p></div>'}<button class="btn alt sm" data-do="trRefresh">Look again</button>`;
  },
  mine() {
    return S.held.filter(h => h.kind === 'offer').length ? S.held.filter(h => h.kind === 'offer').map(h => { const it = h.item.k === 'pet' ? { ...h.item.pet, k: 'pet' } : h.item, f = h.to && [...net.friends, ...net.players].find(x => x.id === h.to), fk = FOLK.find(x => x.id === h.who); return `<div class="deal">${swap(h.want, it).replace('You get', 'You want').replace('You give', 'You offered')}<p>${h.to ? `Waiting for ${f ? K.esc(f.name) : 'a friend'}.` : fk ? `Waiting for ${fk.name}.` : h.who === 'folk' || h.local ? 'Waiting for the townsfolk.' : h.who === 'players' ? 'Waiting for another player.' : 'Waiting for players and townsfolk.'} It comes back by itself after 7 days.</p>${looks(h)}<button class="btn alt wide" data-do="unoffer:${h.id}">Take it back</button></div>`; }).join('') : '<div class="empty"><p>You have no offers waiting.</p><button class="btn" data-do="trTab:new">Make an offer</button></div>';
  },
  new() {
    const on = S.online.joined, o = K.ui.offer = K.ui.offer || { give: 'pet', want: 'pet', to: 'all' }, fr = [...net.friends, ...net.players.filter(p => !net.friends.some(f => f.id === p.id))], T = { pet: 'A pet', wear: 'An outfit', coins: 'Coins' };
    const kind = (f, cur) => `<div class="chips">${Object.entries(T).map(([k, v]) => `<button class="chip" data-do="of:${f}=${k}" aria-pressed="${cur === k}">${v}</button>`).join('')}</div>`;
    const giveList = o.give === 'pet' ? (S.pets.length < 2 ? '<p>You can’t trade your only pet. Hatch another one first.</p>' : `<div class="grid">${S.pets.map(p => `<button class="card" data-do="of:gid=${p.id}" aria-pressed="${o.gid === p.id}">${K.lazyPet(K.petDesc(p))}<b>${K.esc(p.name)}</b><small>${K.kindLine(p)}</small></button>`).join('')}</div>`) : o.give === 'wear' ? (S.wear.length ? `<div class="grid">${S.wear.map(w => `<button class="card" data-do="of:gid=${w}" aria-pressed="${o.gid === w}"><img src="${K.thumb('wear', w)}" alt=""><b>${WEAR[w].name}</b></button>`).join('')}</div>` : '<p>You have no outfits to trade.</p>') : `<div class="row">${TRADE_COINS.map(n => `<button class="btn sm ${o.gid === n ? '' : 'alt'}" data-do="of:gid=${n}" ${K.can(n) ? '' : 'disabled'}>${K.price(n)}</button>`).join('')}</div>`;
    const opt = (v, t, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${t}</option>`;
    const wantList = o.want === 'pet' ? `<select class="field" data-of="wid" aria-label="Animal you want"><option value="">Choose an animal</option>${names.map(([k, x]) => opt(k, `${x.name} (${RARITY[x.rarity].name})`, o.wid)).join('')}</select>` : o.want === 'wear' ? `<select class="field" data-of="wid" aria-label="Outfit you want"><option value="">Choose an outfit</option>${Object.entries(WEAR).filter(([k]) => !S.wear.includes(k)).map(([k, w]) => opt(k, w.name, o.wid)).join('')}</select>` : `<div class="row">${TRADE_COINS.map(n => `<button class="btn sm ${o.wid === n ? '' : 'alt'}" data-do="of:wid=${n}">${K.price(n)}</button>`).join('')}</div>`;
    const ready = o.gid && o.wid && !(o.give === 'coins' && o.want === 'coins') && S.held.filter(h => h.kind === 'offer').length < 4;
    return `<h3>You give</h3>${kind('give', o.give)}${giveList}<h3>You want</h3>${kind('want', o.want)}${wantList}<h3>Who can take it</h3><select class="field" data-of="to" aria-label="Who can take it">${on ? opt('all', 'Everyone: players and townsfolk', o.to) + opt('players', 'Any player', o.to) + opt('folk', 'Any townsperson', o.to) : opt('all', 'Any townsperson', o.to)}${fr.length && on ? `<optgroup label="Players">${fr.map(f => opt(f.id, K.esc(f.name), o.to)).join('')}</optgroup>` : ''}<optgroup label="Townsfolk">${FOLK.map(f => opt(f.id, f.name, o.to)).join('')}</optgroup></select>${on ? '' : '<p style="margin-top:12px">Join the Town Square (in Friends) so that other players can see it too.</p>'}<p style="margin-top:12px">What you offer waits at the Trading Post until someone takes it. The townsfolk want a fair swap, and they come by over the next few minutes. ${o.give === 'pet' ? 'The other player gives the pet a new name.' : ''}</p><button class="btn wide leaf" data-do="offer" ${ready ? '' : 'disabled'}>${S.held.filter(h => h.kind === 'offer').length >= 4 ? 'Four offers is the most' : o.give === 'coins' && o.want === 'coins' ? 'Coins for coins is not a trade' : 'Leave this offer'}</button>`;
  },
};
// what the townsfolk think of an offer so far
function looks(h) {
  const l = Object.entries(h.seen || {}).map(([id, a]) => [FOLK.find(f => f.id === id), a]).filter(x => x[0]); if (h.who === 'players' || h.to) return ''; const c = h.counter && FOLK.find(f => f.id === h.counter.f);
  return `<div class="looks"><b>${l.length ? `${l.length} ${l.length === 1 ? 'townsperson has' : 'townsfolk have'} looked` : 'No townsfolk have looked yet'}</b>${l.slice(-4).map(([f, a]) => `<p>${K.lazyPet({ species: f.species, stage: f.stage, wear: f.wear, look: freshLook(f.species) })}<span><b>${f.name}:</b> ${a.r === 'counter' ? 'I have another idea!' : K.esc(a.why || 'Hmm.')}</span></p>`).join('')}</div>${c ? `<div class="counter"><h4>${c.name} offers this instead</h4>${swap(h.counter.give, h.item.k === 'pet' ? { ...h.item.pet, k: 'pet' } : h.item)}<div class="row"><button class="btn sm leaf" data-do="ctake:${h.id}">Trade</button><button class="btn alt sm" data-do="cno:${h.id}">No thanks</button></div></div>` : ''}`;
}
const toWant = o => (o.want === 'pet' ? { k: 'pet', species: o.wid } : o.want === 'wear' ? { k: 'wear', id: o.wid } : { k: 'coins', n: +o.wid });
const toGive = o => (o.give === 'pet' ? { k: 'pet' } : o.give === 'wear' ? { k: 'wear', id: o.gid } : { k: 'coins', n: +o.gid });
// pick which of your pets to give, when there is more than one
function choose(want, title, go) {
  const l = fits(want); if (!l.length) return; if (want.k !== 'pet') { K.ask(title, `You give ${itemName(want)}.`, 'Trade', () => go(l[0]), 'leaf'); return; }
  K.ui.choice = go; K.modal(`<h2>${title}</h2><p>Which pet will you give?</p><div class="grid">${l.map(p => `<button class="card" data-do="choice:${p.id}">${`<img src="${K.petThumb(K.petDesc(p))}" alt="">`}<b>${K.esc(p.name)}</b><small>${K.kindLine(p)}</small></button>`).join('')}</div><div class="row"><button class="btn alt" data-do="closeModal">Cancel</button></div>`);
}
function after(r) { K.sfx('goal'); if (r && r.text) K.say(r.text, 'goal'); app.refreshPet(); app.fitPet(); if (app.place.refit) app.place.refit(); K.refreshAll(); if (r && r.pet) nameNew(r.pet); }
function nameNew(p) { K.modal(`<h2>Meet your new ${SPECIES[p.species].name.toLowerCase()}!</h2><img src="${K.petThumb(K.petDesc(p))}" alt="" width="170"><p>${K.kindLine(p)}</p><input class="field" id="nm" maxlength="14" value="${K.esc(p.name)}" aria-label="Pet name"><div class="row"><button class="btn" data-do="nameIt:${p.id}">Welcome!</button></div>`); }
const fullHome = give => give.k === 'pet' && K.roomLeft() < 0;

export const TRADE_DO = kit => { K = kit; return {
  trTab: t => { K.ui.tr = t; K.render(true); if (t === 'players' || t === 'mine') TRADE_REFRESH(); },
  trRefresh: () => TRADE_REFRESH(true),
  npc: i => { const o = npcOffers()[+i]; if (!o) return; choose(o.want, `Trade with ${o.who}?`, c => { const r = doNpc(+i, c); if (r) after(r); else K.sfx('no'); }); },
  npcNew: () => { if (spend(60)) { rerollNpc(); K.sfx('buy'); K.render(true); } },
  choice: id => { const f = K.ui.choice, p = S.pets.find(x => x.id === id); K.closeModal(); if (!f || !p) return; if (p.stage < 4) f(id); else K.ask(`Give away ${K.esc(p.name)}?`, `<img src="${K.petThumb(K.petDesc(p))}" alt="" width="150"><br>${K.esc(p.name)} is a ${K.kindLine(p)}. You can’t undo a trade.`, 'Yes, trade', () => f(id), 'berry'); },
  nameIt: id => { const p = S.pets.find(x => x.id === id), v = String(document.querySelector('#nm')?.value || '').replace(/[<>&"]/g, '').trim().slice(0, 14); if (p && v) p.name = v; K.closeModal(); K.refreshAll(); },
  take: id => { const t = market.open.find(x => x.id === id); if (!t) return; choose(t.want, `Trade with ${K.esc(t.name)}?`, async c => { try { after(await takeOffer(t, c)); } catch (e) { K.say(e.message); K.sfx('no'); TRADE_REFRESH(); } }); },
  ctake: async id => { const h = S.held.find(x => x.id === id); if (!h || !h.counter) return; try { const r = await takeCounter(id); if (r) after(r); else K.refreshAll(); } catch (e) { K.say(e.message); K.sfx('no'); } },
  cno: id => { refuseCounter(id); K.sfx('tap'); K.render(); },
  unoffer: async id => { try { await cancelOffer(id); K.say('You have it back.'); } catch (e) { K.say(e.message); } app.refreshPet(); K.refreshAll(); TRADE_REFRESH(); },
  of: v => { const i = v.indexOf('='), k = v.slice(0, i), x = v.slice(i + 1), o = K.ui.offer; if (k === 'give') { o.give = x; o.gid = null; } else if (k === 'want') { o.want = x; o.wid = null; } else o[k] = /^\d+$/.test(x) && (k === 'gid' ? o.give : o.want) === 'coins' ? +x : x; K.sfx('tap'); K.render(); },
  offer: () => { const o = K.ui.offer, w = toWant(o), g = toGive(o), p = o.give === 'pet' ? S.pets.find(x => x.id === o.gid) : null; K.ask('Leave this offer?', `You give ${p ? `<b>${K.esc(p.name)}</b> the ${K.kindLine(p)}` : itemName(g)} and want ${itemName(w)}.`, 'Leave it here', async () => { try { const who = await postOffer(g, o.gid, w, o.to || 'all'); K.ui.offer = null; K.ui.tr = 'mine'; K.say('Your offer is at the Trading Post.', 'goal'); if (who.length) K.say(`${who.join(' and ')} ${who.length > 1 ? 'are' : 'is'} coming to look.`); K.sfx('buy'); } catch (e) { K.say(e.message); K.sfx('no'); } app.refreshPet(); app.fitPet(); K.refreshAll(); }, 'leaf'); },
}; };
async function TRADE_REFRESH(loud) { if (!S.online.joined) return; try { const n = await syncTrades(); n.forEach(x => K.say(x, 'goal')); } catch { market.ok = false; if (loud) K.say('Can’t reach the Trading Post.'); } if (K.ui.tab === 'trade') K.render(); K.hud(); }
document.addEventListener('change', e => { const k = e.target?.dataset?.of; if (!k || !K.ui.offer) return; K.ui.offer[k] = e.target.value; K.render(); });
