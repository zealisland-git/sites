// Everything on top of the 3D view: side tabs, drawer, shops, messages and pop-ups.
import { app } from './app.js';
import { S, save, pet, petDesc, newPet, spend, stat, on, checkGoals, goalValue, nextStage, canEvolve, cozy, cozyBonus, petBonus, teamBonus, evoCount, roomLeft, rollEgg, hatchPet, rankUp, wipe, earn, team, petById, auraStats, trickLevel, knownTricks, nextSlot, buySlot, setActive, joinTeam } from './state.js';
import { SPECIES, STAGES, LEVELS, RARITY, EGGS, JOBS, RANKS, NEEDS, FOODS, SUPPLIES, TOPPINGS, CAFE, SLOTS, WEAR, HOMES, FSLOTS, FURN, WALLS, FURS, EYES, PATTERNS, STYLES, SALON_PRICE, SKILLS, TRICKS, TRICK_MAX, TRICK_STEP, TEAM, ROOMS, PLACES, GOALS, NAME_A, STICKERS, GIFT_AMOUNTS, PET_NAMES } from './data.js';
import { thumb, FOOD, FURN_MODEL, HOME_MODEL, pizza } from './models.js';
import { cleanPet, freshLook, evoLook } from './pet.js';
import { petThumb, lazyPet, runLazy, esc } from './thumbs.js';
import { usePower, powerOf, coolLeft } from './powers.js';
import { startJob } from './jobs.js';
import { hatchAct } from './hatch.js';
import { BREEDS, BREED_COUNT, breedsOf, breedName } from './breeds.js';
import { showTrick, lesson, trickWait } from './tricks.js';
import { tradePanel, TRADE_DO } from './tradeui.js';
import { market, syncTrades, cancelAll } from './trade.js';
import * as play from './play.js';
import { net, onNet, nick, join, leave, rename, sync, canPat, pat, gift, addFriend, dropFriend } from './net.js';
import { sfx, startMusic } from './audio.js';

const $ = s => document.querySelector(s), body = document.body;
const svg = d => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  needs: svg('<path d="M4 16h24c0 6-5 10-12 10S4 22 4 16z" fill="currentColor"/><path d="M11 11c-2-2 1-3 0-6M17 11c-2-2 1-3 0-6M23 11c-2-2 1-3 0-6"/>'),
  map: svg('<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" fill="currentColor" fill-opacity=".22"/><path d="M12 5v19M20 8v19"/>'),
  dress: svg('<path d="M12 5l-8 5 3 6 3-1.500V27h12V14.500L25 16l3-6-8-5c-1 2.500-7 2.500-8 0z" fill="currentColor" fill-opacity=".22"/>'),
  shop: svg('<path d="M6 13v13h20V13" /><path d="M4 12l3-7h18l3 7c0 4-6 4-6 0 0 4-6 4-6 0 0 4-6 4-6 0 0 4-6 4-6 0z" fill="currentColor" fill-opacity=".25"/><path d="M13 26v-7h6v7"/>'),
  food: svg('<path d="M4 16h24c0 6-5 10-12 10S4 22 4 16z" fill="currentColor"/><circle cx="11" cy="12" r="2.600" fill="currentColor"/><circle cx="17" cy="10" r="2.600" fill="currentColor"/><circle cx="22" cy="12.500" r="2.200" fill="currentColor"/>'),
  bath: svg('<path d="M3 16h26c0 6-3 10-8 10H11c-5 0-8-4-8-10z" fill="currentColor"/><path d="M8 16V7c0-3 5-3 5 0"/><circle cx="19" cy="9" r="2.500"/><circle cx="24" cy="5" r="1.600"/>'),
  sleep: svg('<path d="M25 20A11 11 0 1 1 13 5a9 9 0 0 0 12 15z" fill="currentColor"/><path d="M21 5h6l-6 7h6"/>'),
  love: svg('<path d="M16 27C2 18 5 6 11 6c3.500 0 5 3.500 5 3.500S17.500 6 21 6c6 0 9 12-5 21z" fill="currentColor"/>'),
  up: svg('<path d="M16 4l3.500 7.500 8 1-6 5.500 1.700 8L16 22l-7.200 4 1.700-8-6-5.500 8-1z" fill="currentColor" fill-opacity=".3"/><path d="M16 19v-7M13 14.500l3-3 3 3"/>'),
  friends: svg('<circle cx="11" cy="11" r="4.500" fill="currentColor" fill-opacity=".3"/><circle cx="22" cy="12" r="3.500"/><path d="M3 26c0-6 4-9 8-9s8 3 8 9M22 18c4 0 7 3 7 7"/>'),
  paw: svg('<g fill="currentColor" stroke="none"><ellipse cx="16" cy="21" rx="6.500" ry="5.500"/><ellipse cx="7" cy="14" rx="2.800" ry="3.600"/><ellipse cx="12.500" cy="8.500" rx="2.800" ry="3.800"/><ellipse cx="19.500" cy="8.500" rx="2.800" ry="3.800"/><ellipse cx="25" cy="14" rx="2.800" ry="3.600"/></g>'),
  school: svg('<path d="M2 12l14-6 14 6-14 6z" fill="currentColor" fill-opacity=".35"/><path d="M8 15v7c4 4 12 4 16 0v-7M28 13v8"/>'),
  market: svg('<path d="M4 13h24l-3 13H7z" fill="currentColor" fill-opacity=".3"/><path d="M10 13l4-8M22 13l-4-8M12 18v4M16 18v4M20 18v4"/>'),
  pizza: svg('<path d="M4 9c8-5 16-5 24 0L16 28z" fill="currentColor" fill-opacity=".3"/><circle cx="13" cy="13" r="1.800" fill="currentColor"/><circle cx="19" cy="14" r="1.800" fill="currentColor"/><circle cx="16" cy="20" r="1.800" fill="currentColor"/>'),
  acc: svg('<path d="M16 16L5 9v14zM16 16l11-7v14z" fill="currentColor" fill-opacity=".3"/><circle cx="16" cy="16" r="3" fill="currentColor"/>'),
  salon: svg('<circle cx="9" cy="24" r="4"/><circle cx="23" cy="24" r="4"/><path d="M11.500 21L22 5M20.500 21L10 5"/>'),
  cafe: svg('<path d="M5 12h18v8c0 4-3 7-7 7h-4c-4 0-7-3-7-7z" fill="currentColor" fill-opacity=".3"/><path d="M23 14c6-1 6 8 0 7M11 8c-1-2 1-2 0-4M17 8c-1-2 1-2 0-4"/>'),
  furn: svg('<path d="M7 15V9c0-5 18-5 18 0v6" fill="currentColor" fill-opacity=".3"/><path d="M4 15c4 0 4 5 4 5h16s0-5 4-5v10H4zM8 25v3M24 25v3"/>'),
  power: svg('<path d="M18 3L7 18h7l-2 11 12-16h-8z" fill="currentColor" fill-opacity=".35"/>'),
  hatchery: svg('<path d="M16 4c6 0 9 9 9 14 0 6-4 10-9 10s-9-4-9-10c0-5 3-14 9-14z" fill="currentColor" fill-opacity=".3"/><path d="M8 18l4-3 3 4 4-4 5 4"/>'),
  trick: svg('<path d="M16 3l2.600 7.400L26 13l-7.400 2.600L16 23l-2.600-7.400L6 13l7.400-2.600z" fill="currentColor" fill-opacity=".35"/><path d="M25 22l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor"/>'),
  trade: svg('<path d="M4 11h20l-5-5M28 21H8l5 5"/>'),
  aura: svg('<circle cx="16" cy="16" r="5" fill="currentColor"/><circle cx="16" cy="16" r="10" stroke-dasharray="4 4"/>'),
  home: svg('<path d="M4 16L16 5l12 11"/><path d="M8 14v13h16V14" fill="currentColor" fill-opacity=".3"/><path d="M13 27v-7h6v7"/>'),
};
const NC = { food: 'var(--food)', bath: 'var(--bath)', sleep: 'var(--sleep)', love: 'var(--love)' };
const TAB = { needs: ['Needs', '#e0643a'], map: ['Map', '#1f8580'], dress: ['Dress up', '#8a55b0'], friends: ['Friends', '#cf3f6c'], evolve: ['Evolve', '#b87a10'], me: ['My pets', '#4c8a3c'], tricks: ['Tricks', '#e0643a'], trade: ['Trading Post', '#c98a3a'] };
const ui = { tab: null, sub: null, tops: [], slot: 'head', cat: 'home', sal: 'fur', draft: null, dslot: 'all', path: null, hcat: 'bed', view: null, egg: null, shop: null };
export { ui };
const mobile = () => innerWidth <= 760;
const price = n => `<span class="c">${typeof n === 'number' ? n.toLocaleString('en') : n}</span>`;
const can = n => S.coins >= n;
// what this animal is called at its level ("Hopper"), and its level ("Pre-teen")
export const rankName = (sp, st, breed) => (st >= 7 ? `Evo ${breedName(sp, breed) || SPECIES[sp].name}` : SPECIES[sp].names[st - 1]);
const kindLine = p => `${p.rad ? 'Radiant ' : ''}${rankName(p.species, p.stage, p.breed)}`;
const look4 = (sp, st, p) => ({ species: sp, stage: st, breed: p?.breed || '', rad: p?.rad, look: st >= 7 ? (p && p.breed ? p.look : evoLook(sp, '')) : p && p.stage < 7 ? p.look : freshLook(sp), wear: p ? p.wear : {} });
const MYST = (n = '?') => `<span class="myst" aria-hidden="true">${n}</span>`;
const breedLook = (sp, b) => ({ species: sp, stage: 7, breed: b, look: evoLook(sp, b) });
const rare = sp => RARITY[SPECIES[sp].rarity], pill = sp => `<i class="pill" style="--rc:${rare(sp).color}">${rare(sp).name}</i>`;

// ---- messages ---------------------------------------------------------------------
export function say(text, cls = '') { const d = document.createElement('div'); d.className = cls; d.textContent = text; $('#say').append(d); while ($('#say').children.length > 3) $('#say').firstChild.remove(); setTimeout(() => d.remove(), cls === 'big' ? 4400 : 3200); }
function floatCoins(n) { if (!app.pet || !app.place) return; const s = app.toScreen(app.pet.headPos()), b = document.createElement('b'); b.textContent = `+${n}`; b.style.left = `${s.x - 18 + (Math.random() - 0.5) * 40}px`; b.style.top = `${s.y - 50}px`; $('#float').append(b); setTimeout(() => b.remove(), 1300); }
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; app.frozen = true; m.querySelector('button')?.focus({ preventScroll: true }); }
function closeModal() { if (ui.lock) return; $('#modal').hidden = true; $('#modal').innerHTML = ''; app.frozen = false; ui.ask = null; }
function ask(title, text, yes, fn, cls = '') { modal(`<h2>${title}</h2><p>${text}</p><div class="row"><button class="btn ${cls}" data-do="yes">${yes}</button><button class="btn alt" data-do="closeModal">Cancel</button></div>`); ui.ask = fn; }

// ---- HUD --------------------------------------------------------------------------
export function hud() {
  const p = pet(); if (!p) return;
  const n = nextStage();
  $('#meName').textContent = p.name; $('#meStage').textContent = p.stage >= 7 ? kindLine(p) : `${LEVELS[p.stage - 1]} · ${kindLine(p)}`; $('#me').classList.toggle('evo', p.stage >= 7);
  $('#meXp').style.width = n ? Math.min(100, p.xp / n.xp * 100) + '%' : '100%';
  $('#coins').textContent = S.coins.toLocaleString('en');
  $('#meFace').style.backgroundImage = `url(${petThumb(petDesc())})`;
  const g = GOALS[S.goal]; $('#goal').innerHTML = g ? `<small>Goal · +${g.r} coins</small>${esc(g.t)}${g.n > 1 && !['stage', 'home', 'skill'].includes(g.s) ? ` (${Math.min(goalValue(g.s), g.n)}/${g.n})` : ''}` : '';
  const k = app.place?.key, rm = k === 'school' ? app.place.room : null, ctx = k === 'home' ? ['shop', 'My home', PLACES.home.color, 'home'] : rm ? ['shop', ROOMS[rm].name, ROOMS[rm].color, rm === 'hatchery' ? 'hatchery' : 'school'] : PLACES[k] && k !== 'town' ? ['shop', PLACES[k].short, PLACES[k].color, k] : null;
  const low = ['food', 'bath', 'sleep'].filter(x => p.needs[x] < 40).length;
  const tabs = [...(ctx ? [ctx] : []), ['needs', ...TAB.needs, 'needs'], ['map', ...TAB.map, 'map'], ['dress', ...TAB.dress, 'dress']];
  const html = tabs.map(([id, t, c, ic]) => `<button data-do="tab:${id}" style="--tc:${c}" aria-pressed="${ui.tab === id}">${ICON[ic]}${t}${id === 'needs' && low ? `<span class="dot" aria-label="${low} low">${low}</span>` : ''}</button>`).join('');
  if ($('#tabs').dataset.h !== html) { $('#tabs').dataset.h = html; $('#tabs').innerHTML = html; }
  const ready = canEvolve(), P = powerOf(p), cl = P ? coolLeft() : 0, act = `<button data-do="cuddle" >${ICON.love}Cuddle${p.needs.love < 40 ? '<span class="dot"></span>' : ''}</button><button data-do="tab:tricks">${ICON.trick}Tricks</button><button data-do="tab:evolve" class="${ready ? 'ready' : ''}" >${ICON.up}Evolve</button><button data-do="tab:friends" >${ICON.friends}Friends</button>${P ? `<button data-do="power" class="power ${cl > 0 ? 'cool' : ''}" style="--pc:${auraStats(p).color}">${ICON.power}${cl > 0 ? Math.ceil(cl) + ' s' : 'Power'}</button>` : ''}`;
  if ($('#actions').dataset.h !== act) { $('#actions').dataset.h = act; $('#actions').innerHTML = act; }
}
let hudT = 0;
export function frame(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = 0.3; hud();
  if (ui.tab === 'needs' && !ui.sub) for (const k of ['food', 'bath', 'sleep']) { const v = pet().needs[k], i = $(`#nb-${k}`); if (i) { i.style.width = v + '%'; $(`#nv-${k}`).textContent = Math.round(v) + '%'; } }
  if (app.act && app.act.value) { const v = app.act.value(), i = $('#actbar .bar i'); if (i) i.style.width = v + '%'; }
}

// ---- drawer -----------------------------------------------------------------------
export function openTab(t, keep) {
  if (app.act) return; if (ui.tab && ui.tab !== t) unpreview();
  if (!keep) ui.sub = null; if (t === 'shop' && app.place.key === 'salon' && ui.tab !== 'shop') ui.draft = { ...pet().look };
  const fresh = ui.tab !== t; ui.tab = t; body.classList.add('open'); $('#panel').hidden = false; render(fresh); hud(); insets();
  if (fresh) sfx('open');
  if (t === 'friends' && S.online.joined) sync().catch(() => { if (ui.tab === 'friends') render(); });
  if (t === 'trade' && S.online.joined) syncTrades().then(n => { n.forEach(x => say(x, 'goal')); if (ui.tab === 'trade') render(); hud(); }).catch(() => { market.ok = false; if (ui.tab === 'trade') render(); });
}
export function closePanel(quiet) { if (!ui.tab) return; unpreview(); ui.tab = null; ui.sub = null; body.classList.remove('open'); $('#panel').hidden = true; hud(); insets(); if (!quiet) sfx('close'); }
function unpreview() { if (ui.view) { ui.view = null; app.refreshPet(); } if (app.place?.showItem && app.place.r?.spin) app.place.showItem(null); if (ui.draft && JSON.stringify(ui.draft) !== JSON.stringify(pet().look)) app.refreshPet(); ui.draft = null; }
export function insets() { const o = !!ui.tab && !app.act; app.inset.l = o && !mobile() ? 384 : 0; app.inset.zoom = o && mobile() ? 1.32 : 1; app.inset.b = o && mobile() ? innerHeight * 0.54 + 50 : app.act && app.act.key === 'job' ? (mobile() ? 190 : 130) : app.act && !app.act.game ? 110 : 0; }
addEventListener('resize', insets);

export function render(top) {
  if (!ui.tab) return;
  const b = $('#pBody'), st = b.scrollTop, k = app.place.key, rm = k === 'school' ? app.place.room : null, c = ui.tab === 'shop' ? (rm ? ROOMS[rm].color : PLACES[k]?.color) : TAB[ui.tab][1];
  $('#panel').style.setProperty('--tc', c);
  $('#pTitle').textContent = ui.tab === 'shop' ? (k === 'home' ? 'My home' : rm ? ROOMS[rm].name : PLACES[k].name) : ui.tab === 'needs' && ui.sub ? NEEDS[ui.sub].name : TAB[ui.tab][0];
  const chipX = b.querySelector('.chips')?.scrollLeft || 0;
  b.innerHTML = ui.tab === 'shop' ? `${PLACES[k]?.hello ? `<p class="hello">${PLACES[k].hello}</p>` : ''}${rm ? SCHOOL[rm]() : SHOP[k]()}` : PANEL[ui.tab]();
  b.scrollTop = top ? 0 : st; const ch = b.querySelector('.chips'); if (ch) ch.scrollLeft = chipX; runLazy();
}
const buyBtn = (n, cmd, label = '') => `<button class="btn sm" data-do="${cmd}" ${can(n) ? '' : 'disabled'} aria-label="Buy for ${n} coins">${label}${price(n)}</button>`;
const chips = (obj, cur, cmd) => `<div class="chips">${Object.entries(obj).map(([k, v]) => `<button class="chip" data-do="${cmd}:${k}" aria-pressed="${cur === k}">${v}</button>`).join('')}</div>`;

const PANEL = {
  needs() {
    const p = pet();
    if (ui.sub === 'food') {
      const have = Object.keys(S.pantry).filter(k => S.pantry[k] > 0);
      return `<p>${esc(p.name)} is ${Math.round(p.needs.food)}% full. Pick something from your bag.</p>${have.length ? `<div class="grid">${have.map(k => `<button class="card" data-do="feed:${k}"><span class="n">${S.pantry[k]}</span><img src="${thumb('food', k)}" alt=""><b>${FOODS[k].name}</b><small>+${FOODS[k].fill}${p.knows.includes(k) && p.fav === k ? ' · favourite!' : ''}</small></button>`).join('')}</div>` : '<div class="empty"><p>Your bag is empty. The Supermarket, Pizza Shop and Cafe all sell food.</p></div>'}
      <h3>Need a top-up?</h3><div class="row"><button class="btn alt sm" data-do="freebie">Free plain cracker</button><button class="btn teal sm" data-do="go:market">Go to Supermarket</button></div>${back()}`;
    }
    if (ui.sub === 'bath') return `<p>Scrub the mud off in your ${FURN[S.placed.tub].name.toLowerCase()}.</p><button class="btn wide teal" data-do="bath:">Run a plain bath</button><h3>With something special</h3>${['soap', 'bomb'].map(k => `<div class="item"><img src="${thumb('food', k)}" alt=""><span><b>${SUPPLIES[k].name}</b><small>${SUPPLIES[k].line}. You have ${S.supplies[k] || 0}.</small></span><button class="btn sm" data-do="bath:${k}" ${S.supplies[k] ? '' : 'disabled'}>Use</button></div>`).join('')}<p>Both are sold at the Supermarket.</p>${back()}`;
    return `<p>Fill a need to earn coins. The lower it was, the more you earn${cozy() ? `, and your cosy home adds ${Math.round((cozyBonus() - 1) * 100)}%` : ''}.</p>${['food', 'bath', 'sleep'].map(k => `<button class="need" style="--nc:${NC[k]}" data-do="need:${k}"><span class="ic">${ICON[k]}</span><b>${NEEDS[k].name}</b><em id="nv-${k}">${Math.round(p.needs[k])}%</em><span class="bar"><i id="nb-${k}" style="width:${p.needs[k]}%"></i></span></button>`).join('')}
    ${nextBits()}`;
  },
  map() {
    const cur = app.place.key, R = (a, r) => [50 + Math.sin(a * Math.PI / 180) * r, 47 - Math.cos(a * Math.PI / 180) * r * 0.95];
    const pc = PLACES[cur]?.inside || cur, here = PLACES[pc] ? R(PLACES[pc].ang, 37) : (() => { const q = app.pet.root.position; return [50 + q.x / 44 * 46, 48 + q.z / 44 * 44]; })();
    return `<p>Tap a place to go straight there.</p><div class="map"><svg viewBox="0 0 100 102" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="50" rx="49" ry="49.500" fill="#a88d60"/><ellipse cx="50" cy="50" rx="46" ry="46.500" fill="#59622f"/>${Object.values(PLACES).filter(p => !p.inside && !p.at).map(p => { const [x, y] = R(p.ang, 33); return `<path d="M50 48 Q${50 + (x - 50) * 0.55} ${48 + (y - 48) * 0.45} ${x} ${y}" stroke="#a39176" stroke-width="5" fill="none" stroke-linecap="round"/>`; }).join('')}<circle cx="50" cy="48" r="9" fill="#a39176"/><circle cx="50" cy="48" r="4" fill="#2f6268"/><ellipse cx="33" cy="76" rx="9" ry="6" fill="#2f6268"/><g fill="#434c25">${[[62, 80], [70, 74], [58, 88], [75, 82], [42, 90], [24, 85]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g></svg>
    ${Object.entries(PLACES).filter(([, p]) => !p.inside).map(([k, p]) => { const [x, y] = p.at ? [50 + p.at[0] / 44 * 46, 48 + p.at[1] / 44 * 44] : R(p.ang, 37); return `<button class="pin" style="left:${x}%;top:${y}%;--pc:${p.color}" data-do="go:${k}"><i>${ICON[k]}</i><b>${p.short}</b></button>`; }).join('')}
    <button class="pin" style="left:50%;top:66%;--pc:#8a5a35" data-do="go:town"><i>${ICON.paw}</i><b>Town square</b></button><span class="youdot" style="left:${here[0]}%;top:${here[1]}%" title="You are here"></span></div>`;
  },
  dress() {
    const p = pet(), own = S.wear.filter(id => ui.dslot === 'all' || WEAR[id].slot === ui.dslot);
    if (!S.wear.length) return `<div class="empty"><p>Nothing to wear yet. The Accessory Shop has hats, glasses, clothes and more, and you can try it all on.</p><button class="btn" data-do="go:acc">Go to Accessory Shop</button></div>`;
    return `${chips({ all: 'All', ...SLOTS }, ui.dslot, 'dslot')}${own.length ? `<div class="grid">${own.map(id => { const w = WEAR[id], onNow = p.wear[w.slot] === id; return `<button class="card" data-do="wear:${id}" aria-pressed="${onNow}"><img src="${thumb('wear', id)}" alt=""><b>${w.name}</b><small>${onNow ? 'Wearing' : 'Put on'}</small></button>`; }).join('')}</div>` : '<div class="empty"><p>Nothing for this spot yet.</p></div>'}
    <div class="row" style="margin-top:16px"><button class="btn alt sm" data-do="undress">Take everything off</button><button class="btn sm" data-do="go:acc">Shop for more</button></div>`;
  },
  evolve() {
    const p = pet(), n = nextStage(), s = SPECIES[p.species], P = s.evo.power, cur = p.stage, au = auraStats(p), all = breedsOf(p.species), got = S.breeds[p.species] || [];
    const strip = `<div class="evoline">${LEVELS.map((l, i) => `<div class="${i + 1 === cur ? 'now' : i + 1 < cur ? 'past' : 'next'} ${i === 6 ? 'evo' : ''}">${i === 6 && cur < 7 ? MYST() : lazyPet(look4(p.species, i + 1, p))}<b>${i === 6 ? (cur >= 7 ? breedName(p.species, p.breed) : 'Mystery breed') : s.names[i]}</b><small>${l}</small></div>`).join('')}</div>`;
    const power = `<div class="powercard" style="--pc:${au.color}"><span>${ICON.power}</span><div><b>${P.name}</b><small>${P.line}.</small></div></div>`;
    const breeds = `<h3>Mystery breeds <small class="dim">${got.length} of ${all.length} found</small></h3><p>${cur < 7 ? `At Evo, ${esc(p.name)} turns into one of these by surprise. Other players’ pets can turn out differently!` : 'Raise another one to find the rest.'}</p><div class="album">${all.map(b => `<div class="${got.includes(b) ? 'evo' : 'no'}" style="--rc:#cfd8ff">${got.includes(b) ? lazyPet(breedLook(p.species, b)) : MYST()}<b>${got.includes(b) ? breedName(p.species, b) : '???'}</b></div>`).join('')}</div>`;
    if (!n) return `<div class="evohero" style="--pc:${au.color}"><img src="${petThumb(petDesc())}" alt=""><h3>${rankName(p.species, 7, p.breed)}</h3><p>${esc(p.name)} has reached the top and become a new breed.</p></div><h3>Power</h3>${power}<p>Use it with the Power button, or press Q.</p>${breeds}<h3>The journey</h3>${strip}<button class="btn wide" data-do="go:hatchery">Hatch another pet</button>`;
    return `<div class="evohero" style="--pc:${au.color}">${cur === 6 ? MYST() : `<img src="${petThumb(look4(p.species, cur + 1, p))}" alt="Next look">`}<small>Next level: ${LEVELS[cur]}</small><h3>${cur === 6 ? 'Mystery breed' : rankName(p.species, cur + 1)}</h3><p>${cur === 6 ? `Becomes one of ${all.length} breeds: big, wrapped in white light, with the power ${P.name}` : STAGES[cur].line}.</p></div>
    <h3>What it takes</h3><div style="--nc:var(--teal)"><p style="margin:0 0 4px"><b>Growth ${Math.min(Math.floor(p.xp), n.xp)} / ${n.xp}</b></p><div class="bar"><i style="width:${Math.min(100, p.xp / n.xp * 100)}%"></i></div><p style="margin:12px 0 4px"><b>Coins ${Math.min(S.coins, n.coins).toLocaleString('en')} / ${n.coins.toLocaleString('en')}</b></p><div class="bar" style="--nc:#d7921b"><i style="width:${Math.min(100, S.coins / n.coins * 100)}%"></i></div></div>
    <button class="btn wide leaf" style="margin-top:16px" data-do="evolve" ${canEvolve() ? '' : 'disabled'}>Evolve for ${price(n.coins.toLocaleString('en'))}</button><p style="margin-top:10px">Cuddles, full needs, classes, tricks and jobs all help your pet grow.</p>
    <h3>All seven levels</h3>${strip}${breeds}<h3>Evo power</h3>${power}`;
  },
  me() {
    const p = pet(), all = Object.keys(SPECIES), got = all.filter(k => S.seen[k]), a = auraStats(p), mates = team(), cost = nextSlot(), tb = teamBonus();
    const bar = (label, v, c, note) => `<div class="aurarow" style="--nc:${c}"><b>${label}</b><span class="bar"><i style="width:${Math.round(v * 100)}%"></i></span><small>${note}</small></div>`;
    const aura = `<h3>${esc(p.name)}’s aura</h3><div class="auracard" style="--pc:${a.color}"><img src="${petThumb(petDesc())}" alt=""><div><b>${a.on ? `${a.word} ${a.name} aura` : 'No aura yet'}</b><small>${a.on ? `Earns +${Math.round(a.score * 10)}%` : 'It appears at the Child level.'}</small></div></div>
      <div class="aurarow" style="--nc:${a.color}"><b>Fur colour</b><span class="swatch"></span><small>${a.name}. Change it at the Salon.</small></div>${bar('Needs', a.n, 'var(--food)', a.n > 0.75 ? 'Strong and steady' : a.n > 0.35 ? 'Could be brighter' : 'Flickering! Fill its needs')}${bar('Cuddles', a.l, 'var(--love)', a.l > 0.7 ? 'Wide, with a rosy edge' : 'More cuddles make it wider')}${bar('Tricks', a.t, 'var(--amber)', a.t >= 1 ? 'Full of sparks and stars' : 'New tricks add sparks and stars')}`;
    const space = i => { const q = i === 0 ? p : mates[i - 1]; if (i >= S.slots) return i === S.slots ? `<button class="space buy" data-do="buySlot" ${can(cost) ? '' : 'disabled'}><span class="plus">+</span><b>New space</b>${price(cost.toLocaleString('en'))}</button>` : `<div class="space lock"><span class="plus">🔒</span><b>Locked</b></div>`; return q ? `<div class="space ${i === 0 ? 'lead' : ''}">${lazyPet(petDesc(q))}<b>${esc(q.name)}</b>${i === 0 ? '<small>Leader</small>' : `<button class="btn alt sm" data-do="team:${q.id}">Send home</button>`}</div>` : '<div class="space empty"><span class="plus">+</span><b>Free space</b><small>Pick a pet below</small></div>'; };
    const teamBox = `<h3>Team <small class="dim">${1 + mates.length} of ${S.slots} out together</small></h3><p>Pets in your team follow you, grow with you and share treats, baths and naps.${tb > 0.001 ? ` Right now they add +${Math.round(tb * 100)}% to what you earn.` : ''}</p><div class="spaces">${TEAM.map((_, i) => space(i)).join('')}</div>`;
    return `${teamBox}${aura}<h3>Pets <small class="dim">${S.pets.length} of ${HOMES[S.home].room}</small></h3>${S.pets.map((q, i) => { const on = S.team.includes(q.id); return `<div class="item ${i === S.active ? 'now' : on ? 'mate' : ''}">${lazyPet(petDesc(q))}<span><b>${esc(q.name)}</b><small>${kindLine(q)} · ${LEVELS[q.stage - 1]}</small><small>${pill(q.species)}${petBonus(q) > 1.001 ? ` earns +${Math.round((petBonus(q) - 1) * 100)}%` : ''}</small></span><span class="btns">${i === S.active ? '<button class="btn alt sm" data-do="rename">Rename</button>' : `<button class="btn sm" data-do="switch:${i}">Lead</button><button class="btn ${on ? 'alt' : 'leaf'} sm" data-do="team:${q.id}" ${!on && mates.length >= S.slots - 1 ? 'disabled' : ''}>${on ? 'Send home' : 'Equip'}</button>`}</span></div>`; }).join('')}<button class="btn wide teal" data-do="go:hatchery">Get more pets at the hatchery</button>
    ${albumBox()}
    <h3>Skills</h3>${Object.entries(SKILLS).map(([k, s]) => { const x = S.skills[k]; return `<div style="--nc:var(--teal);margin-bottom:8px"><b>${s.name} level ${x.lv}</b><div class="bar"><i style="width:${x.lv >= 10 ? 100 : x.xp / (x.lv * 45) * 100}%"></i></div></div>`; }).join('')}
    <h3>Jobs</h3>${Object.entries(JOBS).map(([k, J]) => { const j = S.jobs[k]; return `<div style="--nc:var(--leaf);margin-bottom:8px"><b>${J.name}: ${RANKS[j.lv - 1]}</b><div class="bar"><i style="width:${j.lv >= 10 ? 100 : j.xp / rankUp(j.lv) * 100}%"></i></div></div>`; }).join('')}
    <h3>Goals done: ${S.goal} of ${GOALS.length}</h3>${GOALS[S.goal] ? `<p>Next: ${esc(GOALS[S.goal].t)}</p>` : '<p>You have finished every goal in town!</p>'}
    <h3>Settings</h3><div class="toggle">Sounds<button class="btn alt sm" data-do="set:sfx" aria-pressed="${S.sfx}">${S.sfx ? 'On' : 'Off'}</button></div><div class="toggle">Music<button class="btn alt sm" data-do="set:music" aria-pressed="${S.music}">${S.music ? 'On' : 'Off'}</button></div>
    <p style="margin-top:14px">Your game saves by itself in this browser.</p><button class="btn alt sm" data-do="wipe">Start over</button>`;
  },
  tricks() {
    const p = pet(), know = knownTricks(p), st = auraStats(p).t;
    return `<p>${know.length ? 'Tap a trick to show it off. Each one pays coins again after 45 seconds.' : `${esc(p.name)} doesn’t know any tricks yet. Walk to the trick hall in the School to learn some.`}</p><div class="aurarow" style="--nc:var(--amber)"><b>Tricks in the aura</b><span class="bar"><i style="width:${Math.round(st * 100)}%"></i></span></div><div class="grid two">${Object.entries(TRICKS).map(([k, t]) => { const lv = trickLevel(p, k), w = Math.ceil(trickWait(k)); return `<button class="card trick" data-do="show_:${k}" ${lv ? '' : 'disabled'}><b>${t.name}</b><small>${lv ? t.line : 'Not learned yet'}</small><span class="dots">${Array.from({ length: TRICK_MAX }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${lv ? (w > 0 ? `Pays again in ${w} s` : `Pays ${2 + lv * 2} coins`) : ''}</small></button>`; }).join('')}</div>${app.place.key === 'school' ? '' : '<button class="btn wide teal" style="margin-top:14px" data-do="go:school">Go to the School</button>'}`;
  },
  trade: () => tradePanel(UIKIT),
  friends() {
    if (!S.online.joined) return `<div class="empty"><p><b>Join the Town Square</b> to see other players’ pets around town. You can pat their pets, send and receive coin gifts, and trade.</p><button class="btn berry" data-do="join" ${ui.joining ? 'disabled' : ''}>${ui.joining ? 'Joining…' : 'Join the Town Square'}</button></div><p style="margin-top:14px">There is no chat. Other players see a made-up nickname (like “${NAME_A[0]} Otter”) and what your pet looks like. Your pet’s name and everything else stay on this device, except a pet or outfit you choose to trade (a traded pet travels without its name).</p><p>You can leave any time, and that deletes you from the square.</p>`;
    const rowOf = (f, isFriend) => `<div class="item"><img src="${petThumb(f.look)}" alt=""><span><b>${esc(f.name)}</b><small>${f.ago < 3 ? 'Here now' : f.ago < 60 ? `${f.ago} min ago` : f.ago < 1440 ? `${Math.floor(f.ago / 60)} h ago` : `${Math.floor(f.ago / 1440)} days ago`}${isFriend ? ' · friend' : ''}</small></span><span class="btns"><button class="btn sm leaf" data-do="pat:${f.id}" ${canPat(f.id) ? '' : 'disabled'}>${canPat(f.id) ? 'Pat' : 'Patted'}</button><button class="btn sm berry" data-do="giftUI:${f.id}">Gift</button><button class="btn sm alt" data-do="tradeWith:${f.id}">Trade</button></span></div>`;
    const others = net.players.filter(p => !S.online.friends.includes(p.id));
    return `${net.ok ? '' : '<p class="hello">Can’t reach the Town Square right now. It will try again by itself.</p>'}<h3>You are ${esc(nick(S.online.a, S.online.b))}</h3><p>Friend code:</p><div class="row"><span class="code">${S.online.me ? S.online.me.replace(/(.{4})/, '$1 ') : '…'}</span><button class="btn alt sm" data-do="nick">New nickname</button></div>
    <h3>Add a friend</h3><form class="row" data-form="friend"><input class="field" style="flex:1;min-width:150px" id="fcode" placeholder="Their code" maxlength="12" autocomplete="off" autocapitalize="characters" aria-label="Friend code"><button class="btn sm">Add</button></form>
    ${net.friends.length ? `<h3>Friends</h3>${net.friends.map(f => rowOf(f, true)).join('')}` : ''}
    <h3>Around town</h3>${others.length ? others.map(f => rowOf(f)).join('') : '<p>No one else has visited lately. Share your code with a friend!</p>'}
    <p>Gifts sent today: ${net.sent} of ${net.limit} coins. A pat gives them 5 coins and you 3, once a day each.</p><button class="btn alt sm" data-do="leaveSq">Leave the Town Square</button>`;
  },
};
const homeRow = (h, i) => `<div class="item home ${i === S.home ? 'now' : ''}"><img src="${thumb('home', h.id)}" alt=""><span><b>${h.name}</b><small>${h.line}</small><small>Room for ${h.room} pets · Cosy +${h.cozy}</small></span>${i === S.home ? '<small><b>Your home</b></small>' : i < S.home ? '<small>Outgrown</small>' : buyBtn(h.price, 'buyHome:' + i)}</div>`;
const albumBox = () => { const all = Object.keys(SPECIES), got = all.filter(k => S.seen[k]), nb = Object.values(S.breeds).reduce((a, l) => a + l.length, 0); return `<h3>Collection <small class="dim">${got.length} of ${all.length} animals · ${nb} of ${BREED_COUNT} breeds</small></h3><p>Every Evo pet in your family adds 5% to everything you earn.${evoCount() ? ` You have ${evoCount()}.` : ''}</p><div class="album">${all.map(k => { const br = S.breeds[k] || [], evo = S.seen[k] >= 7 && br.length; return `<div class="${S.seen[k] ? (evo ? 'evo' : '') : 'no'}" style="--rc:${rare(k).color}">${S.seen[k] ? lazyPet(evo ? breedLook(k, br[br.length - 1]) : look4(k, 2)) : ICON.paw}<b>${S.seen[k] ? SPECIES[k].name : '???'}</b>${S.seen[k] ? `<small>${br.length}/${breedsOf(k).length} breeds</small>` : ''}</div>`; }).join('')}</div>`; };
const jobCard = id => { const j = S.jobs[id], J = JOBS[id], max = j.lv >= 10; return `<h3>Work here</h3><div class="item job"><span class="pic ic">${ICON[id]}</span><span><b>${J.name}</b><small>${J.line}</small><small>Rank ${j.lv}: ${RANKS[j.lv - 1]}${max ? '' : ` · ${Math.round(j.xp / rankUp(j.lv) * 100)}% to next`}</small></span><button class="btn sm leaf" data-do="job:${id}">Start shift</button></div>`; };
const back = () => '<div class="row" style="margin-top:18px"><button class="btn alt sm" data-do="sub:">Back to needs</button></div>';
const nextBits = () => `<p style="margin-top:4px">Love is filled by cuddling. Use the Cuddle button any time.</p>`;

const SHOP = {
  market: () => `${jobCard('market')}<h3>Food</h3><div class="grid">${Object.entries(FOODS).filter(([, f]) => f.shop === 'market').map(([k, f]) => foodCard(k, f)).join('')}</div><h3>For bath time</h3><div class="grid">${Object.entries(SUPPLIES).map(([k, s]) => `<div class="card">${S.supplies[k] ? `<span class="n">${S.supplies[k]}</span>` : ''}<img src="${thumb('food', k)}" alt=""><b>${s.name}</b><small>${s.line}</small>${buyBtn(s.price, 'buySup:' + k)}</div>`).join('')}</div>`,
  pizza: () => { const cost = 12 + ui.tops.reduce((a, t) => a + TOPPINGS[t].price, 0); return `${jobCard('pizza')}<h3>Build a pizza</h3><p>Pick up to 3 toppings. ${esc(pet().name)} has a secret favourite!</p><div class="grid">${Object.entries(TOPPINGS).map(([k, t]) => `<button class="card" data-do="top:${k}" aria-pressed="${ui.tops.includes(k)}"><img src="${thumb('food', k)}" alt=""><b>${t.name}</b><small>${pet().knows.includes('t' + k) && pet().favTop === k ? 'Favourite!' : price(t.price)}</small></button>`).join('')}</div><button class="btn wide" style="margin:14px 0 4px" data-do="bake" ${can(cost) ? '' : 'disabled'}>Bake and eat ${price(cost)}</button><p>Fills ${26 + ui.tops.length * 8} Food</p><h3>Take away</h3><div class="grid">${foodCard('slice', FOODS.slice)}</div>`; },
  acc: () => `${jobCard('acc')}<h3>Shop</h3><p>Tap to try on. Tap the price to buy.</p>${chips(SLOTS, ui.slot, 'slot')}<div class="grid">${Object.entries(WEAR).filter(([, w]) => w.slot === ui.slot).map(([k, w]) => `<div class="card ${ui.view === k ? 'on' : ''}"><button data-do="try:${k}" aria-label="Try on ${w.name}"><img src="${thumb('wear', k)}" alt=""></button><b>${w.name}</b>${w.line ? `<small>${w.line}</small>` : ''}${S.wear.includes(k) ? `<button class="btn alt sm" data-do="wear:${k}">${pet().wear[w.slot] === k ? 'Wearing' : 'Wear'}</button>` : buyBtn(w.price, 'buyWear:' + k)}</div>`).join('')}</div>`,
  salon: () => { const d = ui.draft || (ui.draft = { ...pet().look }), cost = salonCost(), sw = (o, key) => `<div class="sw">${Object.entries(o).map(([n, c]) => `<button style="background:${c}" data-do="sal:${key}=${c}" aria-pressed="${d[key] === c}" aria-label="${n}"></button>`).join('')}</div>`;
    return `${jobCard('salon')}<h3>New look</h3>${chips({ fur: 'Fur', pattern: 'Pattern', accent: 'Markings', style: 'Hair', eyes: 'Eyes', spa: 'Spa' }, ui.sal, 'saltab')}${{ fur: () => `<p>New fur colour, ${price(SALON_PRICE.fur)}</p>${sw({ natural: SPECIES[pet().species].fur, ...FURS }, 'fur')}`, accent: () => `<p>Colour for ears, hair and patterns, ${price(SALON_PRICE.accent)}</p>${sw({ natural: SPECIES[pet().species].accent, ...FURS }, 'accent')}`, eyes: () => `<p>Sparkly new eyes, ${price(SALON_PRICE.eyes)}</p>${sw(EYES, 'eyes')}`,
      pattern: () => `<p>Fur pattern, ${price(SALON_PRICE.pattern)}</p><div class="grid">${Object.entries(PATTERNS).map(([k, v]) => `<button class="card" data-do="sal:pattern=${k}" aria-pressed="${d.pattern === k}"><img src="${petThumb({ ...petDesc(), wear: {}, look: { ...d, pattern: k } })}" alt=""><b>${v}</b></button>`).join('')}</div>`, style: () => `<p>Hair style, ${price(SALON_PRICE.style)}. Most hats hide it.</p><div class="grid">${Object.entries(STYLES).map(([k, v]) => `<button class="card" data-do="sal:style=${k}" aria-pressed="${d.style === k}"><img src="${petThumb({ ...petDesc(), wear: {}, look: { ...d, style: k } })}" alt=""><b>${v}</b></button>`).join('')}</div>`,
      spa: () => `<p>A full wash and brush by the experts. Bath goes straight to 100% and Love gets a boost.</p><button class="btn wide teal" data-do="spa" ${can(SALON_PRICE.spa) ? '' : 'disabled'}>Spa treatment ${price(SALON_PRICE.spa)}</button>` }[ui.sal]()}
    ${ui.sal !== 'spa' ? `<div class="foot"><button class="btn alt sm" data-do="salreset" ${cost ? '' : 'disabled'}>Undo</button><button class="btn" data-do="salpay" ${cost && can(cost) ? '' : 'disabled'}>${cost ? `Keep this look ${price(cost)}` : 'Pick a new look'}</button></div>` : ''}`; },
  cafe: () => `${jobCard('cafe')}<h3>Menu</h3><div class="grid two">${Object.entries(CAFE).map(([k, c]) => `<div class="card"><img src="${thumb('food', k)}" alt=""><b>${c.name}</b><small>${c.line}</small>${buyBtn(c.price, 'order:' + k)}</div>`).join('')}</div>${Date.now() < S.boost ? `<p style="margin-top:12px"><b>Zoom!</b> Double school pay for ${Math.ceil((S.boost - Date.now()) / 60000)} more min.</p>` : ''}`,
  furn: () => `${chips({ home: 'Homes', ...FSLOTS, paint: 'Walls' }, ui.cat, 'cat')}${ui.cat === 'home' ? `<p>A better home makes every need pay more and has room for more pets.</p>${HOMES.map((h, i) => homeRow(h, i).replace('<img ', `<img data-do="showHome:${i}" `)).join('')}` : ui.cat === 'paint' ? wallGrid(true) : `<p>Tap to look closer. A cosier home makes every need pay more.</p><div class="grid">${Object.entries(FURN).filter(([, f]) => f.slot === ui.cat).map(([k, f]) => `<div class="card ${ui.item === k ? 'on' : ''}"><button data-do="show:${k}" aria-label="Look at ${f.name}"><img src="${thumb('furn', k)}" alt=""></button><b>${f.name}</b><small>Cosy +${f.cozy}${f.slot === 'bed' && f.rate > 9 ? ', faster sleep' : f.slot === 'tub' && f.rate > 1 ? ', faster baths' : ''}</small>${S.furn.includes(k) ? `<button class="btn alt sm" data-do="placeF:${k}">${S.placed[f.slot] === k ? 'In use' : 'Use'}</button>` : buyBtn(f.price, 'buyFurn:' + k)}</div>`).join('')}</div>`}`,
  home: () => `<p>Cosy score <b>${cozy()}</b>: needs pay ${Math.round((cozyBonus() - 1) * 100)}% more.</p>${chips({ ...FSLOTS, paint: 'Walls' }, ui.hcat, 'hcat')}${ui.hcat === 'paint' ? wallGrid(false) : (() => { const l = S.furn.filter(f => FURN[f].slot === ui.hcat); return l.length ? `<div class="grid">${l.map(k => `<button class="card" data-do="placeF:${k}" aria-pressed="${S.placed[ui.hcat] === k}"><img src="${thumb('furn', k)}" alt=""><b>${FURN[k].name}</b><small>${S.placed[ui.hcat] === k ? (['bed', 'tub'].includes(ui.hcat) ? 'In use' : 'Put away') : 'Use'}</small></button>`).join('')}</div>` : '<div class="empty"><p>You don’t own any of these yet.</p></div>'; })()}<div class="row" style="margin-top:16px"><button class="btn sm" data-do="go:furn">Go to furniture store</button></div>`,
};
// what each school room's own menu shows
const SCHOOL = {
  hall: () => `<p>Welcome! Walk through the doors to visit each room. Tap the floor, or use the arrow keys.</p>${Object.entries(ROOMS).filter(([k]) => k !== 'hall').map(([k, r]) => `<div class="item roomrow" style="--pc:${r.color}"><span class="blot"></span><span><b>${r.name}</b><small>${r.line}</small></span></div>`).join('')}`,
  hatchery: () => { const e = ui.egg && EGGS[ui.egg], left = roomLeft();
    const waiting = S.egg ? `<div class="evohero" style="--pc:${EGGS[S.egg.type].look[1]}"><img src="${thumb('egg', S.egg.type)}" alt=""><h3>Your ${EGGS[S.egg.type].name}</h3><p>It is waiting in the nest.</p><button class="btn wide leaf" data-do="hatch">Hatch it now</button></div>` : '';
    const room = left > 0 ? `<p>Your home has room for ${left} more ${left === 1 ? 'pet' : 'pets'}.</p>` : `<div class="empty"><p><b>Your home is full.</b> A better home has room for more pets.</p><button class="btn" data-do="go:furn">Look at homes</button></div>`;
    const one = e ? `<div class="evohero" style="--pc:${e.look[1]}"><img src="${thumb('egg', ui.egg)}" alt=""><h3>${e.name}</h3><div class="odds">${Object.entries(e.odds).sort((a, b) => b[1] - a[1]).map(([k, w]) => `<div><span>${SPECIES[k].name}</span>${pill(k)}<b>${w}%</b></div>`).join('')}<div><span>Radiant coat</span><i class="pill rad">Shiny</i><b>${e.radiant}%</b></div></div><button class="btn wide" data-do="buyEgg:${ui.egg}" ${can(e.price) && left > 0 && !S.egg ? '' : 'disabled'}>${S.egg ? 'Hatch your egg first' : `Buy for ${price(e.price.toLocaleString('en'))}`}</button></div>` : '';
    return `${waiting}${one}${room}<h3>Eggs</h3><p>Better eggs cost more. They hold rarer animals, which earn more coins.</p><div class="grid">${Object.entries(EGGS).map(([k, x]) => `<button class="card egg" data-do="egg:${k}" aria-pressed="${ui.egg === k}" style="--pc:${x.look[1]}"><img src="${thumb('egg', k)}" alt=""><b>${x.name}</b>${price(x.price.toLocaleString('en'))}</button>`).join('')}</div>`; },
  learning: () => `<p>Every class pays coins, and higher skill pays more.${Date.now() < S.boost ? ' <b>Zoom smoothie: double pay!</b>' : ''} Walk up to a station to start.</p>${Object.entries(SKILLS).map(([k, s]) => `<div class="item" style="grid-template-columns:1fr auto;padding-left:14px"><span><b>${s.title}</b><small>${s.line}</small><small>${s.name} level ${S.skills[k].lv}</small></span><button class="btn sm" data-do="class:${k}">Start</button></div>`).join('')}`,
  tricks: () => { const p = pet(); return `<p>Pick a trick. Tap on the beat to practise it. Tricks make ${esc(p.name)}’s aura sparkle.</p>${Object.entries(TRICKS).map(([k, t]) => { const lv = trickLevel(p, k), pr = ((p.tricks[k] || 0) % TRICK_STEP) / TRICK_STEP; return `<div class="item" style="grid-template-columns:1fr auto;padding-left:14px"><span><b>${t.name}</b><small>${t.line}</small><span class="bar" style="--nc:var(--amber)"><i style="width:${lv >= TRICK_MAX ? 100 : pr * 100}%"></i></span><small>${lv >= TRICK_MAX ? 'Mastered!' : lv ? `Level ${lv} of ${TRICK_MAX}` : 'New trick'}</small></span><button class="btn sm" data-do="lesson:${k}" ${lv >= TRICK_MAX ? 'disabled' : ''}>${lv ? 'Practise' : 'Learn'}</button></div>`; }).join('')}`; },
  resting: () => `<p>Choose a nest and curl up. A nap refills Sleep. ${esc(pet().name)} is ${Math.round(pet().needs.sleep)}% rested.</p>`,
  playroom: () => `<p>Walk to the bubble machine to play bubble pop. It fills Love. ${esc(pet().name)} is at ${Math.round(pet().needs.love)}%.</p>`,
  library: () => `<p>Sit on the rug for story time, or look through the book of animals.</p>${albumBox()}${bookBox()}`,
  lunch: () => `<p>A hot school lunch costs 10 coins and fills a lot of Food. ${esc(pet().name)} is ${Math.round(pet().needs.food)}% full.</p><button class="btn wide" data-do="need:food">Open your food bag</button>`,
};
// every breed found so far, by animal
const bookBox = () => { const l = Object.keys(SPECIES).filter(k => (S.breeds[k] || []).length); return l.length ? `<h3>Breeds you have found</h3>${l.map(k => `<h4>${SPECIES[k].name} <small class="dim">${S.breeds[k].length} of ${breedsOf(k).length}</small></h4><div class="album">${breedsOf(k).map(b => S.breeds[k].includes(b) ? `<div class="evo" style="--rc:#cfd8ff">${lazyPet(breedLook(k, b))}<b>${breedName(k, b)}</b></div>` : `<div class="no" style="--rc:#777">${MYST()}<b>???</b></div>`).join('')}</div>`).join('')}` : '<p>No mystery breeds found yet. Raise a pet all the way to Evo!</p>'; };
const foodCard = (k, f) => `<div class="card">${S.pantry[k] ? `<span class="n">${S.pantry[k]}</span>` : ''}<img src="${thumb('food', k)}" alt=""><b>${f.name}</b><small>+${f.fill} Food${pet().knows.includes(k) && pet().fav === k ? ' · favourite' : ''}</small>${buyBtn(f.price, 'buyFood:' + k)}</div>`;
const wallGrid = buy => `<div class="grid">${WALLS.filter(w => buy || S.walls.includes(w.id)).map(w => `<div class="card ${S.wall === w.id ? 'on' : ''}"><span style="width:64px;height:64px;border-radius:14px;border:2px solid var(--line);background:${w.color || 'repeating-linear-gradient(45deg,#4a3d31 0 8px,#5c4d3e 8px 16px)'}"></span><b>${w.name}</b>${S.walls.includes(w.id) ? `<button class="btn alt sm" data-do="paint:${w.id}">${S.wall === w.id ? 'In use' : 'Use'}</button>` : buyBtn(w.price, 'paint:' + w.id)}</div>`).join('')}</div>`;
const salonCost = () => Object.keys(SALON_PRICE).reduce((a, k) => a + (k !== 'spa' && ui.draft && ui.draft[k] !== pet().look[k] ? SALON_PRICE[k] : 0), 0);

// ---- what every button does --------------------------------------------------------
const refreshAll = () => { hud(); render(); };
const DO = {
  tab: t => (ui.tab === t ? (ui.sub ? (ui.sub = null, render(true)) : closePanel()) : openTab(t)), close: () => closePanel(), closeModal, yes: () => { const f = ui.ask; closeModal(); f && f(); },
  sub: s => { ui.sub = s || null; render(true); },
  need: k => { if (k === 'food' || k === 'bath') { ui.sub = k; if (ui.tab !== 'needs') openTab('needs', true); else render(true); sfx('tap'); } else DO[k + 'Go'](); },
  job: k => { closePanel(true); startJob(k); if (!app.act && !app.frozen && k !== 'school') openTab('shop'); }, power: () => { if (mobile()) closePanel(true); usePower(); hud(); },
  egg: k => { ui.egg = ui.egg === k ? null : k; app.place.select?.(ui.egg); sfx('tap'); render(!!ui.egg); },
  buyEgg: k => { const e = EGGS[k]; if (S.egg || roomLeft() <= 0 || !spend(e.price)) return; S.egg = rollEgg(k); ui.egg = null; app.place.select?.(null); app.place.setEgg?.(); save(); sfx('buy'); hud(); DO.hatch(); },
  hatch: () => { if (!S.egg || app.act) return; if (!app.place.hatch) { DO.go('hatchery'); return; } closePanel(true); hatchAct(done => hatchBox(done)); },
  sleepGo: () => start('sleep', play.sleep),
  bath: x => start('bath', () => play.bath(x)), cuddle: () => start('love', play.cuddle),
  async feed(k) { if (!S.pantry[k] || app.act || busyEating()) return; if (pet().needs.food >= 97) return full(); S.pantry[k]--; if (!S.pantry[k]) delete S.pantry[k]; const fav = pet().fav === k; if (fav && !pet().knows.includes(k)) pet().knows.push(k); if (mobile()) closePanel(true); await eatNow(() => FOOD[k](), { food: FOODS[k].fill, ...(fav ? { love: 12 } : {}) }, { fav }); },
  async freebie() { const t = Date.now(); if (t < (S.waves.cracker || 0)) return say(`Another free cracker in ${Math.ceil((S.waves.cracker - t) / 1000)} s.`); if (busyEating()) return; if (pet().needs.food >= 97) return full(); S.waves.cracker = t + 60000; if (mobile()) closePanel(true); await eatNow(() => FOOD.biscuit(), { food: 12 }, { free: true }); },
  go: k => { closePanel(true); if (app.act) return; app.goTo(k).then(() => { if (k === 'trade') openTab('trade'); else if (!['town', 'home', 'school', 'hatchery'].includes(k)) openTab('shop'); }); },
  buyFood: k => { if (spend(FOODS[k].price)) { S.pantry[k] = (S.pantry[k] || 0) + 1; bought(`${FOODS[k].name} is in your bag.`); } }, buySup: k => { if (spend(SUPPLIES[k].price)) { S.supplies[k] = (S.supplies[k] || 0) + 1; bought(`${SUPPLIES[k].name} packed.`); } },
  top: k => { const i = ui.tops.indexOf(k); if (i >= 0) ui.tops.splice(i, 1); else if (ui.tops.length < 3) ui.tops.push(k); else return say('Three toppings is plenty!'); sfx('tap'); app.place.setPizza(ui.tops); render(); },
  async bake() { if (busyEating()) return; if (pet().needs.food >= 97) return full(); const tops = [...ui.tops], cost = 12 + tops.reduce((a, t) => a + TOPPINGS[t].price, 0); if (!spend(cost)) return; sfx('buy'); const p = pet(), fav = tops.includes(p.favTop); if (fav && !p.knows.includes('t' + p.favTop)) p.knows.push('t' + p.favTop); ui.tops = []; app.place.setPizza([]); await eatNow(() => pizza(tops), { food: 26 + tops.length * 8, ...(fav ? { love: 20 } : {}) }, { fav, big: true }); stat('pizzas'); },
  async order(k) { const c = CAFE[k]; if (busyEating()) return; if (!spend(c.price)) return; sfx('buy'); if (c.boost) { S.boost = Math.max(Date.now(), S.boost) + c.boost * 1000; say('Zoom! Double school pay for 3 minutes.', 'goal'); } await eatNow(() => FOOD[k](), c.fill, {}); stat('cafes'); },
  slot: s => { ui.slot = s; render(true); }, dslot: s => { ui.dslot = s; render(true); },
  try: k => { const w = WEAR[k]; if (ui.view === k) { ui.view = null; app.refreshPet(); } else { ui.view = k; const d = petDesc(); d.wear[w.slot] = k; app.pet.set(cleanPet(d)); app.pet.joy = 1; } sfx('tap'); render(); },
  buyWear: k => { if (spend(WEAR[k].price)) { S.wear.push(k); pet().wear[WEAR[k].slot] = k; ui.view = null; app.refreshPet(); app.pet.joy = 1.5; stat('accBuys'); bought(`${WEAR[k].name}: looking good!`); } },
  wear: k => { const p = pet(), s = WEAR[k].slot; ui.view = null; if (p.wear[s] === k) delete p.wear[s]; else p.wear[s] = k; stat('dresses'); app.refreshPet(); app.pet.joy = 1; sfx('tap'); save(); refreshAll(); },
  undress: () => { pet().wear = {}; app.refreshPet(); save(); refreshAll(); },
  saltab: s => { ui.sal = s; render(true); }, sal: v => { const i = v.indexOf('='); ui.draft[v.slice(0, i)] = v.slice(i + 1); app.pet.set(cleanPet({ ...petDesc(), look: ui.draft })); app.pet.joy = 0.8; sfx('tap'); render(); },
  salreset: () => { ui.draft = { ...pet().look }; app.refreshPet(); render(); }, salpay: () => { const c = salonCost(); if (c && spend(c)) { pet().look = { ...ui.draft }; app.refreshPet(); app.pet.spin = 1; app.pet.joy = 2; app.fx.burst('spark', app.pet.headPos(), 18, { vy: 1.5 }); stat('salons'); bought('What a makeover!'); } },
  spa: () => { const n = pet().needs; if (n.bath > 97) return say('Already squeaky clean!'); if (spend(SALON_PRICE.spa)) { n.bath = 100; n.love = Math.min(100, n.love + 20); app.pet.joy = 2; app.fx.burst('bubble', app.pet.headPos(), 22, { vy: 1 }); stat('salons'); bought('Ahh. Fresh and fluffy!'); } },
  cat: c => { ui.cat = c; ui.item = null; app.place.showItem?.(null); render(true); }, hcat: c => { ui.hcat = c; render(true); },
  show: k => { ui.item = k; app.place.showItem?.(FURN_MODEL[k]()); sfx('tap'); render(); }, showHome: i => { app.place.showItem?.(HOME_MODEL[HOMES[i].id]()); sfx('tap'); },
  buyFurn: k => { const f = FURN[k]; if (spend(f.price)) { S.furn.push(k); S.placed[f.slot] = k; ui.item = k; app.place.showItem?.(FURN_MODEL[k]()); checkGoals(); bought(`${f.name} will be waiting at home.`); } },
  placeF: k => { const s = FURN[k].slot; if (S.placed[s] === k) { if (s === 'bed' || s === 'tub') return; delete S.placed[s]; } else S.placed[s] = k; if (app.place.refit) app.place.refit(); sfx('tap'); save(); refreshAll(); },
  buyHome: i => { const h = HOMES[i]; ask(`Move into the ${h.name.toLowerCase()}?`, `<img src="${thumb('home', h.id)}" alt="" width="150"><br>It costs ${h.price.toLocaleString('en')} coins. Your furniture and pets come with you.`, 'Move in', () => { if (spend(h.price)) { S.home = +i; app.place.showItem?.(HOME_MODEL[h.id]()); sfx('up'); checkGoals(); bought(`Welcome to your ${h.name.toLowerCase()}!`, true); if (app.place.key === 'home') { closePanel(true); app.moveHome(); } } }); },
  paint: id => { const w = WALLS.find(x => x.id === id); if (!S.walls.includes(id)) { if (!spend(w.price)) return; S.walls.push(id); sfx('buy'); } S.wall = id; if (app.place.refit) app.place.refit(); save(); refreshAll(); },
  class: k => { closePanel(true); play.playClass(k); },
  switch: i => { setActive(+i); app.refreshPet(); app.fitPet(); if (app.place.refit) app.place.refit(); app.pet.joy = 1.5; app.fx.burst('spark', app.pet.headPos(), 10, {}); sfx('star'); save(); refreshAll(); },
  team: id => { const on = S.team.includes(id); if (!joinTeam(id)) return; const p = petById(id); say(on ? `${p.name} went home.` : `${p.name} joins the team!`, on ? '' : 'goal'); sfx(on ? 'tap' : 'star'); refreshAll(); },
  buySlot: () => { if (buySlot()) { sfx('up'); say('A new space for your team!', 'goal'); refreshAll(); } },
  show_: k => { if (mobile()) closePanel(true); showTrick(k); if (ui.tab === 'tricks') render(); }, lesson: k => { closePanel(true); lesson(k); },
  rename: () => nameBox('New name?', '', n => { pet().name = n; save(); refreshAll(); }, 'Save', pet().name),
  set: k => { S[k] = !S[k]; save(); if (k === 'music' && S.music) startMusic(); refreshAll(); },
  wipe: () => ask('Start over?', 'This deletes your pets, coins and home from this browser. It can’t be undone.', 'Delete everything', async () => { if (S.online.joined) { await cancelAll().catch(() => {}); await leave().catch(() => {}); } wipe(); location.reload(); }, 'berry'),
  evolve: () => { if (!canEvolve() || app.act) return; closePanel(true); play.evolveShow(); },
  async join() { ui.joining = true; render(); try { await join(); say('You are in the Town Square!', 'goal'); } catch (e) { say(e.message); } ui.joining = false; if (ui.tab === 'friends') render(); },
  leaveSq: () => ask('Leave the Town Square?', 'Your nickname, code and waiting gifts are deleted. Your pets and coins stay, and anything you offered at the Trading Post comes back.', 'Leave', () => cancelAll().then(leave).then(() => { say('You left the Town Square.'); refreshAll(); }).catch(e => say(e.message))),
  nick: () => rename().then(refreshAll).catch(e => say(e.message)),
  async pat(id) { try { const n = await pat(id); sfx('heart'); say(n ? `Pat pat! You both earn coins. +${n}` : 'Already patted today.', n ? 'coin' : ''); const w = app.town.walkers.find(x => x.info.id === id); if (w) { w.p.joy = 2; if (app.place === app.town) app.fx.burst('heart', w.p.headPos(), 8, { vy: 1.5 }); } } catch (e) { say(e.message); } closeModal(); refreshAll(); },
  giftUI: id => { ui.gift = { id, amt: 10, st: 0 }; giftBox(); }, gamt: n => { ui.gift.amt = +n; giftBox(); }, gst: n => { ui.gift.st = +n; giftBox(); },
  async gsend() { const g = ui.gift; $('#modal .btn')?.setAttribute('disabled', ''); try { await gift(g.id, g.amt, g.st); closeModal(); sfx('buy'); say(`Sent ${g.amt} coins with “${STICKERS[g.st]}”`, 'gift'); stat('sent'); refreshAll(); } catch (e) { closeModal(); sfx('no'); say(e.message); refreshAll(); } },
  wave: id => { const w = app.town.walkers.find(x => x.info.id === id); closeModal(); if (!w) return; const t = Date.now(); if (t < (S.waves[id] || 0)) { say(`${w.info.name} waves back!`); } else { S.waves[id] = t + 360000; earn(4, 'wave'); say(`${w.info.name} gives your pet a treat coin. +4`, 'coin'); } w.p.joy = 2; w.hold = 2; app.pet.joy = 1.5; app.fx.burst('heart', w.p.headPos(), 6, { vy: 1.4 }); sfx('heart'); },
  again: () => { const f = ui.again; closeModal(); f && f(); }, endAct: () => app.endAct(),
  pickPet: k => { if (ui.pick !== k) ui.peek = 1; ui.pick = k; sfx('tap'); drawChoose(); }, peek: n => { ui.peek = +n; sfx(+n === 7 ? 'power' : 'tap'); drawChoose(); }, dice: () => { ui.name = PET_NAMES[Math.floor(Math.random() * PET_NAMES.length)]; $('#petname').value = ui.name; },
  startGame: () => beginGame(), tradeWith: id => { closeModal(); ui.offer = { give: 'pet', want: 'pet', to: id }; ui.tr = 'new'; openTab('trade'); },
};
const UIKIT = { ui, S, price, can, lazyPet, pill, kindLine, look4, esc, thumb, ICON, say, sfx, render, refreshAll: () => refreshAll(), modal, closeModal, ask, petThumb, petDesc, hud, roomLeft, openTab };
Object.assign(DO, TRADE_DO(UIKIT));
market.tell = n => { n.forEach(x => say(x, 'goal')); if (ui.tab === 'trade') render(); hud(); };
const busyEating = () => app.frozen;
const full = () => { say(`${pet().name} is full right now.`); sfx('no'); };
async function eatNow(m, f, o) { await play.eat(m, f, o); refreshAll(); }
function start(k, fn) { if (app.act || app.frozen) return; const n = pet().needs; if (n[k] > 96) { say({ love: 'Already so loved! Try again in a bit.', sleep: 'Not sleepy at all.', bath: 'Already squeaky clean!' }[k]); sfx('no'); return; } closePanel(true); fn(); }
function bought(text, quiet) { if (!quiet) sfx('buy'); say(text); save(); refreshAll(); }
const cleanName = v => String(v || '').replace(/[<>&"]/g, '').trim().slice(0, 14);
function nameBox(title, text, fn, yes, val) { modal(`<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}<input class="field" id="nm" maxlength="14" value="${esc(val || PET_NAMES[Math.floor(Math.random() * PET_NAMES.length)])}" aria-label="Pet name"><div class="row"><button class="btn" data-do="yes">${yes}</button><button class="btn alt" data-do="closeModal">Cancel</button></div>`); ui.ask = null; const inp = $('#nm'); inp.focus(); inp.select(); $('#modal [data-do=yes]').addEventListener('click', () => { ui.ask = null; const n = cleanName(inp.value) || 'Pip'; setTimeout(() => fn(n)); }); }
function hatchBox(done) {
  const e = S.egg, s = SPECIES[e.sp], first = !S.seen[e.sp]; const spare = PET_NAMES.filter(n => !S.pets.some(p => p.name === n)), nm = (spare.length ? spare : PET_NAMES)[Math.floor(Math.random() * (spare.length || PET_NAMES.length))];
  modal(`<p class="rare" style="--rc:${rare(e.sp).color}">${first ? 'New! ' : ''}${e.rad ? 'Radiant ' : ''}${rare(e.sp).name}</p><h2>It’s a ${s.name.toLowerCase()}!</h2><img src="${petThumb({ species: e.sp, stage: 1, rad: e.rad, look: freshLook(e.sp) })}" alt="" width="180" height="180"><p>${s.blurb}</p><input class="field" id="nm" maxlength="14" value="${esc(nm)}" aria-label="Pet name"><div class="row"><button class="btn" data-hb="play">Play with it now</button><button class="btn alt" data-hb="keep">Keep it with us</button></div>`);
  ui.lock = true; const inp = $('#nm'); inp.focus({ preventScroll: true }); inp.select();
  for (const b of $('#modal').querySelectorAll('[data-hb]')) b.addEventListener('click', () => { const name = cleanName(inp.value) || nm, go = b.dataset.hb === 'play'; ui.lock = false; closeModal(); done(); const r = hatchPet(name); if (!r) return; app.place.setEgg?.(); if (go) { setActive(r.i); app.refreshPet(); app.fitPet(); app.pet.joy = 2; } app.fx.burst('heart', app.pet.headPos(), 14, { vy: 1 }); say(`Welcome to the family, ${name}!`, 'goal'); if (!go && S.team.length < S.slots - 1 && joinTeam(S.pets[r.i].id)) say(`${name} joins your team.`); save(); refreshAll(); });
}
function giftBox() { const g = ui.gift, f = [...net.friends, ...net.players].find(x => x.id === g.id); if (!f) return; const left = net.limit - net.sent; modal(`<h2>Gift for ${esc(f.name)}</h2><img src="${petThumb(f.look)}" alt="" width="110"><p>How many coins?</p><div class="row" style="margin:0">${GIFT_AMOUNTS.map(n => `<button class="btn sm ${g.amt === n ? '' : 'alt'}" data-do="gamt:${n}" ${can(n) && n <= left ? '' : 'disabled'}>${price(n)}</button>`).join('')}</div><p style="margin-top:14px">Add a sticker</p><div class="row" style="margin:0">${STICKERS.map((s, i) => `<button class="btn sm ${g.st === i ? 'teal' : 'alt'}" data-do="gst:${i}">${s}</button>`).join('')}</div><div class="row"><button class="btn berry" data-do="gsend" ${can(g.amt) && g.amt <= left ? '' : 'disabled'}>Send ${price(g.amt)}</button><button class="btn alt" data-do="closeModal">Cancel</button></div>`); }
export function walkerMenu(w) {
  w.hold = 4; const i = w.info;
  if (i.folk) { DO.wave(i.id); return; }
  modal(`<h2>${esc(i.name)}</h2><img src="${petThumb(i.look)}" alt="" width="140"><div class="row"><button class="btn leaf" data-do="pat:${i.id}" ${canPat(i.id) ? '' : 'disabled'}>${canPat(i.id) ? 'Pat their pet' : 'Patted today'}</button><button class="btn berry" data-do="giftUI:${i.id}">Send a gift</button><button class="btn alt" data-do="tradeWith:${i.id}">Trade</button><button class="btn alt" data-do="closeModal">Bye!</button></div>`);
}
export function results(r) { ui.again = r.again; modal(`<h2>${esc(r.title)}</h2><p>${esc(r.line)}</p><div class="pay c">${r.coins}</div><p>+${r.xp} growth${r.note ? ` · <b>${esc(r.note)}</b>` : r.up ? ` · <b>${r.job ? `Promoted to ${RANKS[r.up - 1]}!` : `${SKILLS[r.skill].name} is now level ${r.up}!`}</b>` : ''}</p><div class="row"><button class="btn" data-do="again">Play again</button><button class="btn alt" data-do="closeModal">Done</button></div>`); hud(); if (PLACES[app.place.key] && app.place.key !== 'home' && (app.place.key !== 'school' || r.trick)) openTab('shop'); }

// ---- acts and games -----------------------------------------------------------------
export function actBar(a) {
  const el = $('#actbar'); if (!a || a.game || a.locked) { el.hidden = true; return; }
  el.style.setProperty('--nc', NC[a.key] || 'var(--tang)'); el.innerHTML = `<div class="t"><h2>${a.title}</h2><button class="btn alt sm" data-do="endAct">Done</button></div><p>${a.hint}</p><div class="bar"><i style="width:${a.value ? a.value() : 0}%"></i></div>`; el.hidden = false;
}
export function gameHud(o) {
  const el = $('#gamehud'); const K = ['#c9584c', '#d9a441', '#7fa05a', '#6490b8'];
  el.innerHTML = `<div class="top"><div><b>${o.title}</b><span class="hearts"></span><span class="score"></span><button class="btn alt sm" data-do="endAct">Stop</button></div><div class="bar" style="--nc:var(--teal)"><i style="width:100%"></i></div></div>${o.pads ? `<div class="hint" style="bottom:auto;top:calc(110px + var(--st))">${o.hint}</div><div class="pads">${K.map((c, i) => `<button style="--k:${c}" data-pad="${i}" aria-label="Pad ${i + 1}">${ICON.paw}</button>`).join('')}</div>` : `<div class="hint">${o.hint}</div>`}`;
  el.hidden = false; const hint = el.querySelector('.hint'), bar = el.querySelector('.bar'); if (!o.pads) setTimeout(() => { hint.style.opacity = 0; }, 3600);
  const pads = [...el.querySelectorAll('[data-pad]')];
  return {
    set(t, f, h) { el.querySelector('.score').textContent = t; if (f == null) bar.style.display = 'none'; else bar.firstChild.style.width = Math.max(0, f * 100) + '%'; if (h != null) el.querySelector('.hearts').textContent = '♥'.repeat(Math.max(0, h)); },
    say(t) { hint.textContent = t; }, close() { el.hidden = true; el.innerHTML = ''; },
    onPad(f) { pads.forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); f(i); })); this.key = f; app.padKey = f; }, light(i) { const b = pads[i]; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 240); },
  };
}

// ---- first screen ---------------------------------------------------------------------
export const TITLE = '<h1>EvoPets<span>:World</span></h1>';
export function choose() {
  ui.pick = null; ui.name = PET_NAMES[Math.floor(Math.random() * PET_NAMES.length)]; ui.peek = 1;
  const d = document.createElement('div'); d.id = 'choose'; d.innerHTML = `<div>${TITLE}<p class="sub">Pick your first pet. Where will it evolve?</p></div><div class="sheet"><div class="trio"></div><p class="blurb"></p><div class="peek"></div><form class="name" data-form="start"><input class="field" id="petname" maxlength="14" aria-label="Pet name" value="${esc(ui.name)}"><button type="button" class="btn alt" data-do="dice">New name</button><button class="btn" id="startBtn" disabled>Start</button></form></div>`;
  document.body.append(d); body.classList.add('choosing'); drawChoose();
}
export function drawChoose() {
  if (!$('#choose')) return;
  $('#choose .trio').innerHTML = Object.entries(SPECIES).filter(([, s]) => s.starter).map(([k, s]) => `<button data-do="pickPet:${k}" aria-pressed="${ui.pick === k}">${s.name}</button>`).join('');
  const s = ui.pick && SPECIES[ui.pick]; $('#choose .blurb').textContent = s ? s.blurb : `Hatch ${Object.keys(SPECIES).length} kinds of animal later on.`; $('#startBtn').disabled = !ui.pick;
  $('#choose .peek').innerHTML = s ? LEVELS.map((l, i) => `<button ${i === 6 ? 'disabled' : `data-do="peek:${i + 1}"`} aria-pressed="${ui.peek === i + 1}" class="${i === 6 ? 'evo' : ''}"><b>${i === 6 ? 'Mystery breed' : s.names[i]}</b><small>${l}</small></button>`).join('') : '';
  for (const p of app.place.pets || []) { const onIt = p.d.species === ui.pick; app.place.show(p.d.species, onIt ? ui.peek : 1); p.pose = onIt ? 'stand' : 'sit'; if (onIt) p.joy = 2.5; }
}
function beginGame() { if (!ui.pick) return; const n = cleanName($('#petname').value) || ui.name; S.pets = [newPet(ui.pick, n)]; S.active = 0; S.seen[ui.pick] = 1; save(); $('#choose').remove(); body.classList.remove('choosing'); app.startTown(); say(`Welcome to EvoPets:World, ${n}!`, 'goal'); setTimeout(() => say('Tap the ground to walk. Your goal is up in the corner.'), 2200); }

// ---- wiring -------------------------------------------------------------------------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (!b) { if (e.target.id === 'modal' && !$('#modal .pay')) closeModal(); return; }
  if (b.disabled) return; const i = b.dataset.do.indexOf(':'), cmd = i < 0 ? b.dataset.do : b.dataset.do.slice(0, i), arg = i < 0 ? '' : b.dataset.do.slice(i + 1);
  if (DO[cmd]) DO[cmd](arg, b);
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.form; if (f === 'start') beginGame(); if (f === 'friend') addFriend($('#fcode').value).then(n => { say(`${n} is now your friend!`, 'goal'); refreshAll(); }).catch(x => { say(x.message); sfx('no'); }); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (app.act && !app.act.locked) app.endAct(); else closePanel(); } });
on('coins', n => { hud(); const p = $('#purse'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); if (n > 0) { floatCoins(n); sfx('coin'); } });
on('poor', n => { say(`You need ${n.toLocaleString('en')} coins. Try a job, a class or a cuddle!`); sfx('no'); });
on('goal', g => { say(`Goal done! +${g.r} coins`, 'goal'); setTimeout(() => sfx('goal'), 200); });
on('goalview', () => hud());
onNet(e => { if (e.got) for (const g of e.got.slice(0, 4)) say(g.kind === 'pat' ? `${g.name} patted your pet! +${g.n}` : `${g.name} sent ${g.n} coins: “${g.sticker}”`, 'gift'); if (app.town) { const seen = new Set(), all = [...net.friends, ...net.players].filter(x => !seen.has(x.id) && seen.add(x.id)); app.town.setVisitors(S.online.joined ? all : []); } if (ui.tab === 'friends' && document.activeElement?.id !== 'fcode') render(); });
