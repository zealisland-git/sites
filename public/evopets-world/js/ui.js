// Everything on top of the 3D view: side tabs, drawer, shops, messages and pop-ups.
import { app } from './app.js';
import { S, save, pet, petDesc, newPet, spend, stat, on, checkGoals, goalValue, nextStage, canEvolve, evolveList, fixSkins, wearSkin, gotSkin, cozy, cozyBonus, petBonus, teamBonus, evoCount, roomLeft, rollEgg, hatchPet, rankUp, wipe, earn, team, petById, auraStats, craving, trickLevel, knownTricks, nextSlot, buySlot, setActive, joinTeam, shiftFav } from './state.js';
import { PIZZA, SPECIES, STAGES, LEVELS, LEVEL_COLORS, RARITY, EGGS, JOBS, RANKS, NEEDS, FOODS, SUPPLIES, TOPPINGS, CAFE, SLOTS, WEAR, HOMES, FSLOTS, FURN, DECO, KINDS, FURS, EYES, PATTERNS, STYLES, SALON_PRICE, SKILLS, TRICKS, TRICK_MAX, TRICK_STEP, TEAM, BUILDS, PLACES, FOLK, GOALS, NAME_A, STICKERS, GIFT_AMOUNTS, PET_NAMES } from './data.js';
import { thumb, FOOD, pizza } from './models.js';
import { cleanPet, freshLook, folkLook, evoLook } from './pet.js';
import { petThumb, lazyPet, runLazy, esc } from './thumbs.js';
import { usePower, powerOf, powerTeam, coolLeft } from './powers.js';
import { startJob } from './jobs.js';
import { hatchAct } from './hatch.js';
import { BREEDS, BREED_COUNT, breedsOf, breedName } from './breeds.js';
import { SKIN_PRICE, DRAW_PRICE, VIP_DRAW, naturals, coats, mysteries, drawSkin, drawPool, rarOf, skinLook, skinName, skinCount, isMystery, skinNo } from './skins.js';
import { showTrick, lesson, trickWait } from './tricks.js';
import { tradePanel, TRADE_DO } from './tradeui.js';
import { ARENA_DO, initArena } from './arenaui.js';
import { VIP_DO, mayCome } from './vipui.js';
import { ROOM_PANEL, PANEL_DO, initPanels, tickPanels, cravingCard, accountBox, submitAccount, clashBox, roomRows, dealNote, FLAKE, onSale, decoGrid, scentNow, bottles } from './panels.js';
import { adventPanel, ADVENT_DO, ready as doorReady } from './advent.js';
import { about, does, weatherText } from './gear.js';
import { acct, onAcct } from './account.js';
import { suggestPanel, SUGGEST_DO, openBox, bootBox, box as sgBox } from './suggest.js';
import { tutorialPanel, TUT_DO, initTutorial, playChapter, newCount, tutorial } from './tutorial.js';
import { market, syncTrades, cancelAll } from './trade.js';
import { others, whereIs, goToPlayer, setHidden } from './others.js';
import { MAIN, HOOD, BRIDGE, PIER, ROAD, LOTS, PLAYER_LOTS, STREET, islandOf } from './land.js';
import * as play from './play.js';
import { net, onNet, nick, person, join, leave, rename, sync, canPat, pat, gift, addFriend, dropFriend } from './net.js';
import { sfx, startMusic } from './audio.js';

const $ = s => document.querySelector(s), body = document.body;
const svg = d => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  vip: svg('<path d="M4 11l6 5 6-10 6 10 6-5-3 14H7z" fill="currentColor" fill-opacity=".3"/><path d="M8 28h16"/>'),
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
  arena: svg('<path d="M4 4l5 1 15 15-4 4L5 9zM28 4l-5 1L8 20l4 4L27 9z" fill="currentColor" fill-opacity=".3"/><path d="M5 21l6 6M27 21l-6 6M4 28l4-4M28 28l-4-4"/>'),
  weapon: svg('<path d="M16 3c4 3 8 3 11 3 0 12-4 19-11 23C9 25 5 18 5 6c3 0 7 0 11-3z" fill="currentColor" fill-opacity=".3"/><path d="M16 9v14M11 14h10"/>'),
  power: svg('<path d="M18 3L7 18h7l-2 11 12-16h-8z" fill="currentColor" fill-opacity=".35"/>'),
  hatchery: svg('<path d="M16 4c6 0 9 9 9 14 0 6-4 10-9 10s-9-4-9-10c0-5 3-14 9-14z" fill="currentColor" fill-opacity=".3"/><path d="M8 18l4-3 3 4 4-4 5 4"/>'),
  trick: svg('<path d="M16 3l2.600 7.400L26 13l-7.400 2.600L16 23l-2.600-7.400L6 13l7.400-2.600z" fill="currentColor" fill-opacity=".35"/><path d="M25 22l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor"/>'),
  trade: svg('<path d="M4 11h20l-5-5M28 21H8l5 5"/>'),
  aura: svg('<circle cx="16" cy="16" r="5" fill="currentColor"/><circle cx="16" cy="16" r="10" stroke-dasharray="4 4"/>'),
  gift: svg('<path d="M5 14h22v13H5zM3 9h26v5H3z" fill="currentColor" fill-opacity=".3"/><path d="M16 9v18M16 9c-3-6-9-5-8-1 .5 2 5 1 8 1zM16 9c3-6 9-5 8-1-.5 2-5 1-8 1z"/>'),
  home: svg('<path d="M4 16L16 5l12 11"/><path d="M8 14v13h16V14" fill="currentColor" fill-opacity=".3"/><path d="M13 27v-7h6v7"/>'),
};
const NC = { food: 'var(--food)', bath: 'var(--bath)', sleep: 'var(--sleep)', love: 'var(--love)' };
const TAB = { needs: ['Needs', '#e0643a'], map: ['Map', '#1f8580'], dress: ['Dress up', '#8a55b0'], friends: ['Friends', '#cf3f6c'], evolve: ['Evolve', '#b87a10'], me: ['My pets', '#4c8a3c'], tricks: ['Tricks', '#e0643a'], trade: ['Trading Post', '#c98a3a'], help: ['Help', '#5f86a8'], advent: ['Advent calendar', '#b3242f'] };
const ui = { tab: null, sub: null, tops: [], slot: 'head', cat: 'home', sal: 'fur', draft: null, dslot: 'all', path: null, hcat: 'bed', view: null, egg: null, shop: null };
export { ui };
const mobile = () => innerWidth <= 760;
const price = n => `<span class="c">${typeof n === 'number' ? n.toLocaleString('en') : n}</span>`;
const can = n => S.coins >= n;
// what this animal is called at its level ("Hopper"), and its level ("Pre-teen")
export const rankName = (sp, st, breed) => (st >= 7 ? `Evo ${breedName(sp, breed) || SPECIES[sp].name}` : SPECIES[sp].names[st - 1]);
const kindLine = p => `${p.rad ? 'Radiant ' : ''}${rankName(p.species, p.stage, p.breed)}`;
// a colored badge for a level
export const lvPill = st => `<i class="lv ${st >= 7 ? 'evo' : ''}" style="--lc:${LEVEL_COLORS[st - 1]}">${LEVELS[st - 1]}</i>`;
const look4 = (sp, st, p) => ({ species: sp, stage: st, breed: p?.breed || '', rad: p?.rad, look: st >= 7 ? (p && p.breed ? p.look : evoLook(sp, '')) : p && p.stage < 7 ? p.look : freshLook(sp), wear: p ? p.wear : {} });
const MYST = (n = '?') => `<span class="myst" aria-hidden="true">${n}</span>`;
const breedLook = (sp, b) => ({ species: sp, stage: 7, breed: b, look: evoLook(sp, b) });
const rare = sp => RARITY[SPECIES[sp].rarity], pill = sp => `<i class="pill" style="--rc:${rare(sp).color}">${rare(sp).name}</i>`;

// ---- messages ---------------------------------------------------------------------
export function say(text, cls = '') { const d = document.createElement('div'); d.className = cls; d.textContent = text; $('#say').append(d); while ($('#say').children.length > 3) $('#say').firstChild.remove(); setTimeout(() => d.remove(), cls === 'big' ? 4400 : 3200); }
function floatCoins(n) { if (!app.pet || !app.place) return; const s = app.toScreen(app.pet.headPos()), b = document.createElement('b'); b.textContent = `+${n}`; b.style.left = `${s.x - 18 + (Math.random() - 0.5) * 40}px`; b.style.top = `${s.y - 50}px`; $('#float').append(b); setTimeout(() => b.remove(), 1300); }
export function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; app.frozen = true; m.querySelector('button')?.focus({ preventScroll: true }); }
export function closeModal() { if (ui.lock) return; $('#modal').hidden = true; $('#modal').innerHTML = ''; app.frozen = false; ui.ask = null; }
function ask(title, text, yes, fn, cls = '') { modal(`<h2>${title}</h2><p>${text}</p><div class="row"><button class="btn ${cls}" data-do="yes">${yes}</button><button class="btn alt" data-do="closeModal">Cancel</button></div>`); ui.ask = fn; }

// ---- HUD --------------------------------------------------------------------------
export function hud() {
  const p = pet(); if (!p) return;
  const n = nextStage();
  $('#meName').textContent = p.name; { const ms = `${lvPill(p.stage)}${esc(kindLine(p))}`; if ($('#meStage').dataset.h !== ms) { $('#meStage').dataset.h = ms; $('#meStage').innerHTML = ms; } } $('#me').classList.toggle('evo', p.stage >= 7);
  $('#meXp').style.width = n ? Math.min(100, p.xp / n.xp * 100) + '%' : '100%';
  $('#coins').textContent = S.coins.toLocaleString('en');
  $('#meFace').style.backgroundImage = `url(${petThumb(petDesc())})`;
  const g = GOALS[S.goal]; $('#goal').innerHTML = g ? `<small>Goal · +${g.r} coins</small>${esc(g.t)}${g.n > 1 && !['stage', 'home', 'skill'].includes(g.s) ? ` (${Math.min(goalValue(g.s), g.n)}/${g.n})` : ''}${g.s === 'home' ? `<small>${S.coins >= HOMES[g.n].price ? `You can buy the ${HOMES[g.n].name.toLowerCase()} now!` : `${S.coins.toLocaleString('en')} of ${HOMES[g.n].price.toLocaleString('en')} coins saved`}</small>` : ''}` : '';
  const k = app.place?.key, rm = BUILDS[k] ? app.place.room : null, ctx = k === 'home' ? ['shop', 'My home', PLACES.home.color, 'home'] : k === 'visit' ? ['shop', 'House', PLACES.home.color, 'home'] : rm ? ['shop', BUILDS[k][rm].name, BUILDS[k][rm].color, rm === 'hatchery' ? 'hatchery' : k] : PLACES[k] && k !== 'town' ? ['shop', PLACES[k].short, PLACES[k].color, k] : null;
  { const el = $('#online'), n = others.map.size, tx = S.online.joined ? (n ? `${n} ${n === 1 ? 'player' : 'players'} here now` : 'No one else here now') : 'See other players'; if (el && el.lastChild.textContent !== tx) { el.lastChild.textContent = tx; el.classList.toggle('live', S.online.joined && n > 0); } const hp = $('#help'), dot = (sgBox.dev && sgBox.counts.open) || newCount() ? 1 : 0; if (hp && hp.classList.contains('dot') !== !!dot) hp.classList.toggle('dot', !!dot); const gb = $('#gift'), n2 = doorReady(); if (gb && gb.dataset.n !== String(n2)) { gb.dataset.n = n2; gb.hidden = !n2; gb.innerHTML = `${ICON.gift}<span>Door ${n2}</span>`; } }
  const low = ['food', 'bath', 'sleep'].filter(x => p.needs[x] < 40).length;
  const tabs = [...(ctx ? [ctx] : []), ['needs', ...TAB.needs, 'needs'], ['map', ...TAB.map, 'map'], ['dress', ...TAB.dress, 'dress']];
  const html = tabs.map(([id, t, c, ic]) => `<button data-do="tab:${id}" style="--tc:${c}" aria-pressed="${ui.tab === id}">${ICON[ic]}${t}${id === 'needs' && low ? `<span class="dot" aria-label="${low} low">${low}</span>` : ''}</button>`).join('');
  if ($('#tabs').dataset.h !== html) { $('#tabs').dataset.h = html; $('#tabs').innerHTML = html; }
  const ready = canEvolve(), P = powerOf(p), cl = P ? coolLeft() : 0, act = `<button data-do="cuddle" >${ICON.love}Cuddle${p.needs.love < 40 ? '<span class="dot"></span>' : ''}</button><button data-do="tab:tricks">${ICON.trick}Tricks</button><button data-do="tab:evolve" class="${ready ? 'ready' : ''}" >${ICON.up}Evolve</button><button data-do="tab:friends" >${ICON.friends}Friends</button>${P ? `<button data-do="power" class="power ${cl > 0 ? 'cool' : ''}" style="--pc:${auraStats(p).color}">${ICON.power}${cl > 0 ? Math.ceil(cl) + ' s' : 'Power'}</button>` : ''}`;
  { const ph = powerTeam().map(q => { const Q = powerOf(q), c2 = coolLeft(q.id); return `<button data-do="tpower:${q.id}" class="${c2 > 0 ? 'cool' : ''}" data-t="${Math.ceil(c2)}" style="--pc:${auraStats(q).color}" title="${esc(q.name)}: ${Q.name}"><img src="${petThumb(petDesc(q))}" alt="${esc(q.name)}"><span>${c2 > 0 ? Math.ceil(c2) + ' s' : Q.name}</span></button>`; }).join(''); if ($('#powers').dataset.h !== ph) { $('#powers').dataset.h = ph; $('#powers').innerHTML = ph; } }
  if ($('#actions').dataset.h !== act) { $('#actions').dataset.h = act; $('#actions').innerHTML = act; }
}
let hudT = 0;
export function frame(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = 0.3; hud(); if (app.act && app.act.key === 'job') insets();
  tickPanels(); if (ui.tab === 'map') mapDots();
  if (ui.tab === 'needs' && !ui.sub) for (const k of ['food', 'bath', 'sleep']) { const v = pet().needs[k], i = $(`#nb-${k}`); if (i) { i.style.width = v + '%'; $(`#nv-${k}`).textContent = Math.round(v) + '%'; } }
  if (app.act && app.act.value) { const v = app.act.value(), i = $('#actbar .bar i'); if (i) i.style.width = v + '%'; }
}

// ---- drawer -----------------------------------------------------------------------
export function openTab(t, keep) {
  if (app.act) return; if (ui.tab && ui.tab !== t) unpreview();
  if (!keep) ui.sub = null; if (t === 'shop' && app.place.room === 'paint' && ui.tab !== 'shop') { ui.deco = { ...S.deco }; } if (t === 'shop' && app.place.key === 'salon' && app.place.room === 'style' && ui.tab !== 'shop') ui.draft = { ...pet().look };
  const fresh = ui.tab !== t; ui.tab = t; app.menu = t; body.classList.add('open'); $('#panel').hidden = false; render(fresh); hud(); insets();
  if (fresh) sfx('open');
  if (t === 'friends' && S.online.joined) sync().catch(() => { if (ui.tab === 'friends') render(); });
  if (t === 'help') openBox();
  if (t === 'trade' && S.online.joined) syncTrades().then(n => { n.forEach(x => say(x, 'goal')); if (ui.tab === 'trade') render(); hud(); }).catch(() => { market.ok = false; if (ui.tab === 'trade') render(); });
}
export function closePanel(quiet) { if (!ui.tab) return; unpreview(); ui.tab = null; app.menu = null; ui.sub = null; body.classList.remove('open'); $('#panel').hidden = true; hud(); insets(); if (!quiet) sfx('close'); }
function unpreview() { if (ui.view) { ui.view = null; app.refreshPet(); } if (ui.deco) { ui.deco = null; app.place.preview?.(S.deco); } ui.dyeTo = null; ui.at = null; if (ui.draft && JSON.stringify(ui.draft) !== JSON.stringify(pet().look)) app.refreshPet(); ui.draft = null; }
export function insets() { const o = !!ui.tab && !app.act; app.inset.l = o && !mobile() ? 384 : 0; app.inset.zoom = o && mobile() ? 1.32 : 1; app.inset.b = o && mobile() ? innerHeight * 0.54 + 50 : app.act && app.act.key === 'job' ? Math.max(mobile() ? 190 : 130, ($('#jobhud .work')?.offsetHeight || 0) * 0.8) : app.act && !app.act.game ? 110 : 0; }
addEventListener('resize', insets);

export function render(top) {
  if (!ui.tab) return;
  // something in a walk-in shop was tapped: open the menu at it
  if (ui.at && !ui.at.used) { const [a, id] = ui.at; ui.at.used = 1; if (a === 'paint') ui.dk = id; else if (FSLOTS[a]) { ui.cat = a; ui.item = id || null; } else if (a === 'slot') ui.slot = id; else if (a === 'look') ui.slot = WEAR[id].slot; else if (a === 'dye' || a === 'fits') ui.st = a; else if (a === 'bath') ui.bk = id; } app.paintKind = ui.dk || 'paint';
  const b = $('#pBody'), st = b.scrollTop, k = app.place.key, rm = BUILDS[k] ? app.place.room : null, c = ui.tab === 'shop' ? (rm ? BUILDS[k][rm].color : (PLACES[k] || PLACES.home).color) : TAB[ui.tab][1];
  $('#panel').style.setProperty('--tc', c);
  $('#pTitle').textContent = ui.tab === 'shop' ? (k === 'home' ? 'My home' : k === 'visit' ? `${app.place.own.name}’s house` : rm ? BUILDS[k][rm].name : PLACES[k].name) : ui.tab === 'needs' && ui.sub ? NEEDS[ui.sub].name : TAB[ui.tab][0];
  const chipX = b.querySelector('.chips')?.scrollLeft || 0;
  b.innerHTML = ui.tab === 'shop' ? `${dealNote(k, rm)}${PLACES[k]?.hello ? `<p class="hello">${PLACES[k].hello}</p>` : ''}${rm ? (k === 'school' ? SCHOOL : ROOM_PANEL[k])[rm]() : SHOP[k]()}` : PANEL[ui.tab]();
  b.scrollTop = top ? 0 : st; const ch = b.querySelector('.chips'); if (ch) ch.scrollLeft = chipX; runLazy();
}
const buyBtn = (n, cmd, label = '') => `<button class="btn sm" data-do="${cmd}" ${can(n) ? '' : 'disabled'} aria-label="Buy for ${n} coins">${label}${price(n)}</button>`;
const chips = (obj, cur, cmd) => `<div class="chips">${Object.entries(obj).map(([k, v]) => `<button class="chip" data-do="${cmd}:${k}" aria-pressed="${cur === k}">${v}</button>`).join('')}</div>`;

// the two maps: where something in the world is, in percent
const MT = (x, z) => [50 + x / 138 * 50, 50 + (z + 2) / 138 * 50], MH = (x, z) => [50 + (x - HOOD.x) / 68 * 50, 50 + (z - HOOD.z) / 68 * 50];
// where a player is, as a point in the world
function spotOf(at, pos, rm, id) { if (at === 'town') return pos; if (at === 'home' || at === 'visit') { const want = at === 'home' ? id : rm; for (const [i, h] of app.town.houses) if (h.o.id === want || (h.o.mine && (want === 'me' || want === S.online.me))) return LOTS[i]; return null; } const s = app.town.spots[PLACES[at]?.inside || at]; return s ? { x: s.door.x, z: s.door.z } : null; }
function mapDots() {
  const me = spotOf(app.place.key, app.pet.root.position, app.place.own?.id, 'me'), all = [...others.list.map(o => ({ p: spotOf(o.at, o.pos, o.rm, o.id), n: o.name, id: o.id })), { p: me, me: 1 }];
  for (const el of document.querySelectorAll('.dots')) { const hood = el.dataset.m === 'h', M = hood ? MH : MT, l = all.filter(o => o.p && (islandOf(o.p) === 'hood') === hood); el.innerHTML = l.map(o => { const [x, y] = M(o.p.x, o.p.z); return o.me ? `<span class="youdot" style="left:${x}%;top:${y}%" title="You are here"></span>` : `<button class="pdot" style="left:${x}%;top:${y}%" data-do="goPlayer:${o.id}" aria-label="Go to ${esc(o.n)}"><b>${esc(o.n)}</b></button>`; }).join(''); }
}
// what an accessory is for: its description, and what it does
const gearText = id => `<small>${about(id)}</small>${does(id).map(t => `<small class="fx ${t.startsWith('Too') ? 'bad' : ''}">${t}</small>`).join('')}`;
// what the weather is doing to your pet right now
const wxNote = () => { const w = weatherText(pet(), app.wx); return w && w.tone ? `<p class="wx ${w.tone}">${esc(w.text)}</p>` : ''; };
const PANEL = {
  needs() {
    const p = pet();
    if (ui.sub === 'food') {
      const have = Object.keys(S.pantry).filter(k => S.pantry[k] > 0);
      return `<p>${esc(p.name)} is ${Math.round(p.needs.food)}% full. Pick something from your bag.</p>${cravingCard()}${have.length ? `<div class="grid">${have.map(k => `<button class="card" data-do="feed:${k}"><span class="n">${S.pantry[k]}</span><img src="${thumb('food', k)}" alt=""><b>${FOODS[k].name}</b><small>+${FOODS[k].fill}${craving(p) === k ? ' · craving!' : p.knows.includes(k) && p.fav === k ? ' · favorite!' : ''}</small></button>`).join('')}</div>` : '<div class="empty"><p>Your bag is empty. The Supermarket and Pizza Shop sell food, and you can bake cookies in the Cafe kitchen.</p></div>'}
      <h3>Need a top-up?</h3><div class="row"><button class="btn alt sm" data-do="freebie">Free plain cracker</button><button class="btn teal sm" data-do="go:market">Go to Supermarket</button></div>${back()}`;
    }
    if (ui.sub === 'bath') return `<p>Scrub the mud off in your ${FURN[S.placed.tub].name.toLowerCase()}.</p><button class="btn wide teal" data-do="bath:">Run a plain bath</button><h3>With something special</h3>${['soap', 'bomb'].map(k => `<div class="item"><img src="${thumb('food', k)}" alt=""><span><b>${SUPPLIES[k].name}</b><small>${SUPPLIES[k].line}. You have ${S.supplies[k] || 0}.</small></span><button class="btn sm" data-do="bath:${k}" ${S.supplies[k] ? '' : 'disabled'}>Use</button></div>`).join('')}<p>Both are sold at the Supermarket.</p>${back()}`;
    return `<p>Fill a need to earn coins. The lower it was, the more you earn${cozy() ? `, and your cosy home adds ${Math.round((cozyBonus() - 1) * 100)}%` : ''}.</p>${wxNote()}${['food', 'bath', 'sleep'].map(k => `<button class="need" style="--nc:${NC[k]}" data-do="need:${k}"><span class="ic">${ICON[k]}</span><b>${NEEDS[k].name}</b><em id="nv-${k}">${Math.round(p.needs[k])}%</em><span class="bar"><i id="nb-${k}" style="width:${p.needs[k]}%"></i></span></button>`).join('')}
    ${nextBits()}`;
  },
  map() {
    const pins = Object.entries(PLACES).filter(([, p]) => p.ang != null || p.at).map(([k, p]) => { const s = app.town.spots[k], out = s.front ? 1 + s.D / 2 / Math.hypot(s.front[0], s.front[1]) : 1, [x, y] = s.front ? MT(s.front[0] * out, s.front[1] * out) : k === 'vip' ? MT(-4, -121) : MT(s.x, s.z); return `<button class="pin" style="left:${x}%;top:${y}%;--pc:${p.color}" data-do="go:${k}"><i>${ICON[k]}</i><b>${p.short}</b></button>`; }).join(''), P = p => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
    const av = app.town.spots.advent, gift = av ? `<button class="pin ${doorReady() ? 'live' : ''}" style="left:${MT(16, 0)[0]}%;top:${MT(0, -26)[1]}%;--pc:#b3242f" data-do="go:advent"><i>${ICON.gift}</i><b>Advent</b></button>` : '';
    const E = (M, x, z, r, f) => { const [a, b] = M(x, z), [c, d] = M(x + r, z + r); return `<ellipse cx="${a}" cy="${b}" rx="${c - a}" ry="${d - b}" fill="${f}"/>`; }, L = (M, x1, z1, x2, z2, w, c = '#a39176') => { const [a, b] = M(x1, z1), [e, f] = M(x2, z2); return `<path d="M${a} ${b} L${e} ${f}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };
    const shopsAt = Object.entries(PLACES).filter(([, p]) => p.ang != null).map(([k, p]) => { const s = app.town.spots[k], c = Math.cos(s.yaw), n = Math.sin(s.yaw); return `<polygon fill="${p.color}" opacity=".55" points="${[[-s.W / 2, 0], [s.W / 2, 0], [s.W / 2, -s.D], [-s.W / 2, -s.D]].map(([x, z]) => MT(s.front[0] + x * c + z * n, s.front[1] - x * n + z * c).map(v => v.toFixed(1)).join()).join(' ')}"/>`; }).join('');
    const houses = [...app.town.houses.entries()].map(([i, h]) => { const l = LOTS[i], o = h.o, [x, y] = MH(l.x, l.z); return `<button class="lot ${o.mine ? 'mine' : o.folk ? 'folk' : 'plr'} ${o.here ? 'live' : ''}" style="left:${x}%;top:${y}%" data-do="${o.mine ? 'go:home' : 'visit:' + o.id}" title="${esc(o.mine ? 'Your home' : o.name)}" aria-label="${esc(o.mine ? 'Your home' : `Visit ${o.name}`)}">${ICON.home}</button>`; }).join('');
    const near = [...app.town.houses.values()].map(h => h.o).filter(o => !o.mine).sort((a, b) => (!!a.folk - !!b.folk) || (!!b.here - !!a.here));
    return `<p>Tap a place to go straight there.${others.map.size ? ' <span class="gdot"></span> Green dots are players, right where they are.' : ''}</p><div class="map town"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${E(MT, 0, 0, MAIN.r, '#a88d60')}${E(MT, 0, 0, MAIN.edge + 1, '#59622f')}${L(MT, BRIDGE.a - 4, BRIDGE.z, BRIDGE.a + 30, BRIDGE.z, 2.6, '#8a6a48')}${L(MT, 0, -110, 0, PIER.z1, 2.6, '#c9973f')}${E(MT, 0, 0, 65.5, '#a39176')}${E(MT, 0, 0, 58.5, '#59622f')}${E(MT, 0, 0, 32, '#a39176')}${E(MT, 0, 0, 28, '#59622f')}${L(MT, 0, -112, 0, 111, 2.6)}${L(MT, -110, 0, 118, 0, 2.6)}${L(MT, -44, -44, 44, 44, 1.8)}${L(MT, -44, 44, 44, -44, 1.8)}${shopsAt}${E(MT, 0, 0, 16, '#a39176')}${E(MT, 0, 0, 5, '#2f6268')}${E(MT, -41.6, 17.2, 8.5, '#2f6268')}</svg>${pins}${gift}<button class="pin" style="left:50%;top:${MT(0, 22)[1]}%;--pc:#8a5a35" data-do="go:town"><i>${ICON.paw}</i><b>Town square</b></button><button class="pin small" style="left:91%;top:${MT(0, BRIDGE.z)[1] + 5}%" data-do="hood"><b>Bridge ›</b></button><div class="dots" data-m="t"></div></div>
    <h3>The neighborhood</h3><div class="map hoodm"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${E(MH, HOOD.x, HOOD.z, HOOD.r, '#a88d60')}${E(MH, HOOD.x, HOOD.z, HOOD.edge + 1, '#59622f')}${L(MH, HOOD.x - 120, HOOD.z, HOOD.x - ROAD, HOOD.z, 3.4, '#a39176')}${E(MH, HOOD.x, HOOD.z, ROAD + 2, '#a39176')}${E(MH, HOOD.x, HOOD.z, ROAD - 2, '#59622f')}${L(MH, HOOD.x - ROAD, HOOD.z, HOOD.x + ROAD, HOOD.z, 3)}${L(MH, HOOD.x, HOOD.z - ROAD, HOOD.x, HOOD.z + ROAD, 3)}${E(MH, HOOD.x, HOOD.z, 8, '#434c25')}</svg>${houses}<div class="dots" data-m="h"></div></div><div class="row" style="margin:10px 0"><button class="btn sm" data-do="go:home">Go home</button><button class="btn alt sm" data-do="hood">Walk around the neighborhood</button></div>
    <h3>Neighbors</h3>${near.map(o => `<div class="item nb">${lazyPet(o.look || (o.f ? folkLook(o.f) : { species: 'dog', stage: 1, look: freshLook('dog') }))}<span><b>${esc(o.name)} ${lvPill((o.look || o.f || { stage: 1 }).stage)}</b><small>${o.folk ? `Townsfolk · ${o.f.line}` : others.get(o.id) ? whereIs(others.get(o.id)) : 'Player · away'}</small></span><button class="btn alt sm" data-do="visit:${o.id}">Visit</button></div>`).join('')}${S.online.joined ? '' : '<p>Join the Town Square in Friends, and other players move in here too.</p>'}`;
  },
  dress() {
    const p = pet(), own = S.wear.filter(id => ui.dslot === 'all' || WEAR[id].slot === ui.dslot);
    if (!S.wear.length) return `<div class="empty"><p>Nothing to wear yet. The Accessory Shop has hats, glasses, clothes and more, and you can try it all on.</p><button class="btn" data-do="go:acc">Go to Accessory Shop</button></div>`;
    return `${wxNote()}${chips({ all: 'All', ...SLOTS }, ui.dslot, 'dslot')}${own.length ? `<div class="grid two">${own.map(id => { const w = WEAR[id], onNow = p.wear[w.slot] === id; return `<button class="card" data-do="wear:${id}" aria-pressed="${onNow}"><img src="${thumb('wear', id + (S.dye[id] || ''))}" alt=""><b>${w.name}</b>${gearText(id)}<small class="${onNow ? 'now' : ''}">${onNow ? 'Wearing' : 'Put on'}</small></button>`; }).join('')}</div>` : '<div class="empty"><p>Nothing for this spot yet.</p></div>'}
    <div class="row" style="margin-top:16px">${p.stage >= 7 ? '<button class="btn teal sm" data-do="skins">Evo skins</button>' : ''}<button class="btn alt sm" data-do="undress">Take everything off</button><button class="btn sm" data-do="go:acc">Shop for more</button></div>${S.scents.length || scentNow() ? `<h3>Perfume</h3>${scentNow()}${bottles()}` : ''}`;
  },
  evolve() {
    const p = pet(), n = nextStage(), s = SPECIES[p.species], P = s.evo.power, cur = p.stage, au = auraStats(p), all = breedsOf(p.species), got = S.breeds[p.species] || [];
    const strip = `<div class="evoline">${LEVELS.map((l, i) => `<div class="${i + 1 === cur ? 'now' : i + 1 < cur ? 'past' : 'next'} ${i === 6 ? 'evo' : ''}">${i === 6 && cur < 7 ? MYST() : lazyPet(look4(p.species, i + 1, p))}<b>${i === 6 ? (cur >= 7 ? breedName(p.species, p.breed) : 'Mystery breed') : s.names[i]}</b><small>${l}</small></div>`).join('')}</div>`;
    const power = `<div class="powercard" style="--pc:${au.color}"><span>${ICON.power}</span><div><b>${P.name}</b><small>${P.line}.</small></div></div>`;
    const breeds = `<h3>Mystery breeds <small class="dim">${got.length} of ${all.length} found</small></h3><p>${cur < 7 ? `At Evo, ${esc(p.name)} turns into one of these by surprise, in one of many colors, with a free skin draw. Other players’ pets can turn out differently!` : 'Raise another one to find the rest.'}</p><div class="album">${all.map(b => `<div class="${got.includes(b) ? 'evo' : 'no'}" style="--rc:#cfd8ff">${got.includes(b) ? lazyPet(breedLook(p.species, b)) : MYST()}<b>${got.includes(b) ? breedName(p.species, b) : '???'}</b></div>`).join('')}</div>`;
    if (!n) return `<div class="evohero" style="--pc:${au.color}"><img src="${petThumb(petDesc())}" alt=""><h3>${rankName(p.species, 7, p.breed)}</h3><p>${esc(p.name)} has reached the top and become a new breed.</p></div>${skinBox(p)}<h3>Power</h3>${power}<p>Use it with the Power button, or press Q. It works from your team too, even when another pet leads.</p>${breeds}<h3>The journey</h3>${strip}<button class="btn wide" data-do="go:hatchery">Hatch another pet</button>`;
    return `<div class="evohero" style="--pc:${au.color}">${cur === 6 ? MYST() : `<img src="${petThumb(look4(p.species, cur + 1, p))}" alt="Next look">`}<small>Next level: ${LEVELS[cur]}</small><h3>${cur === 6 ? 'Mystery breed' : rankName(p.species, cur + 1)}</h3><p>${cur === 6 ? `Becomes one of ${all.length} breeds: big, wrapped in white light, with the power ${P.name}` : STAGES[cur].line}.</p></div>
    <h3>What it takes</h3>${evolveList(p).map(x => { const ok = x.have >= x.need, v = Math.min(x.have, x.need).toLocaleString('en'), w = x.need.toLocaleString('en'); return `<div class="take ${ok ? 'ok' : ''}" style="--nc:${{ xp: 'var(--teal)', coins: '#d7921b', tricks: '#9b6fe0', care: 'var(--leaf)' }[x.k]}"><p><b>${x.name}</b><span>${x.k === 'care' ? `${v}% of ${w}%` : `${v} of ${w}`}${ok ? ' ✓' : ''}</span></p><div class="bar"><i style="width:${Math.min(100, x.have / x.need * 100)}%"></i></div>${ok ? '' : x.k === 'tricks' ? '<small>Teach tricks in the School trick hall.</small>' : x.k === 'care' ? `<small>${NEEDS[x.low].name} is too low. All four needs must be at ${w}% or more.</small>` : ''}</div>`; }).join('')}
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
    return `${accountBox()}${teamBox}${aura}<h3>Pets <small class="dim">${S.pets.length} of ${HOMES[S.home].room}</small></h3>${S.pets.map((q, i) => { const on = S.team.includes(q.id); return `<div class="item ${i === S.active ? 'now' : on ? 'mate' : ''}">${lazyPet(petDesc(q))}<span><b>${esc(q.name)}</b><small>${lvPill(q.stage)} ${kindLine(q)}</small><small>${pill(q.species)}${petBonus(q) > 1.001 ? ` earns +${Math.round((petBonus(q) - 1) * 100)}%` : ''}</small></span><span class="btns">${i === S.active ? '<button class="btn alt sm" data-do="rename">Rename</button>' : `<button class="btn sm" data-do="switch:${i}">Lead</button><button class="btn ${on ? 'alt' : 'leaf'} sm" data-do="team:${q.id}" ${!on && mates.length >= S.slots - 1 ? 'disabled' : ''}>${on ? 'Send home' : 'Equip'}</button>`}</span></div>`; }).join('')}<button class="btn wide teal" data-do="go:hatchery">Get more pets at the hatchery</button>
    ${albumBox()}
    <h3>Skills</h3>${Object.entries(SKILLS).map(([k, s]) => { const x = S.skills[k]; return `<div style="--nc:var(--teal);margin-bottom:8px"><b>${s.name} level ${x.lv}</b><div class="bar"><i style="width:${x.lv >= 10 ? 100 : x.xp / (x.lv * 45) * 100}%"></i></div></div>`; }).join('')}
    <h3>Jobs</h3>${Object.entries(JOBS).map(([k, J]) => { const j = S.jobs[k]; return `<div style="--nc:var(--leaf);margin-bottom:8px"><b>${J.name}: ${RANKS[j.lv - 1]}</b><div class="bar"><i style="width:${j.lv >= 10 ? 100 : j.xp / rankUp(j.lv) * 100}%"></i></div></div>`; }).join('')}
    <h3>Goals done: ${S.goal} of ${GOALS.length}</h3>${GOALS[S.goal] ? `<p>Next: ${esc(GOALS[S.goal].t)}</p>` : '<p>You have finished every goal in town!</p>'}
    <h3>Help</h3><div class="row"><button class="btn sm teal" data-do="tab:help">Tutorial and suggestions</button><a class="btn sm alt" href="credits.html" target="_blank" rel="noopener">Credits</a></div><h3>Controls</h3><p>On a keyboard, <b>W</b> walks forward, <b>S</b> back, <b>A</b> left and <b>D</b> right (the arrow keys work too). Hold <b>Shift</b> to run. You can also tap or click the ground to go there. <b>Drag to look around</b>, and pinch or scroll to zoom. Z and C turn the view, R resets it, E uses things and Q is your Evo power.</p><h3>Settings</h3><div class="toggle">Sounds<button class="btn alt sm" data-do="set:sfx" aria-pressed="${S.sfx}">${S.sfx ? 'On' : 'Off'}</button></div><div class="toggle">Music<button class="btn alt sm" data-do="set:music" aria-pressed="${S.music}">${S.music ? 'On' : 'Off'}</button></div>
    <p style="margin-top:14px">Your game saves by itself in this browser${acct.me ? ' and to your account' : ''}.</p><button class="btn alt sm" data-do="wipe">Start over</button>`;
  },
  tricks() {
    const p = pet(), know = knownTricks(p), st = auraStats(p).t;
    return `<p>${know.length ? 'Tap a trick to show it off. Each one pays coins again after 45 seconds.' : `${esc(p.name)} doesn’t know any tricks yet. Walk to the trick hall in the School to learn some.`}</p><div class="aurarow" style="--nc:var(--amber)"><b>Tricks in the aura</b><span class="bar"><i style="width:${Math.round(st * 100)}%"></i></span></div><div class="grid two">${Object.entries(TRICKS).map(([k, t]) => { const lv = trickLevel(p, k), w = Math.ceil(trickWait(k)); return `<button class="card trick" data-do="show_:${k}" ${lv ? '' : 'disabled'}><b>${t.name}</b><small>${lv ? t.line : 'Not learned yet'}</small><span class="dots">${Array.from({ length: TRICK_MAX }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${lv ? (w > 0 ? `Pays again in ${w} s` : `Pays ${2 + lv * 2} coins`) : ''}</small></button>`; }).join('')}</div>${app.place.key === 'school' ? '' : '<button class="btn wide teal" style="margin-top:14px" data-do="go:school">Go to the School</button>'}`;
  },
  trade: () => tradePanel(UIKIT),
  advent: () => adventPanel(UIKIT),
  help: () => `${sgBox.dev ? suggestPanel(UIKIT) + tutorialPanel(UIKIT) : tutorialPanel(UIKIT) + suggestPanel(UIKIT)}<p class="credits"><a href="credits.html" target="_blank" rel="noopener">Credits</a>: the free tools and code this game is built with.</p>`,
  friends() {
    if (!S.online.joined) return `<div class="empty"><p><b>Join the Town Square</b> to see other players’ pets around town. You can see where they are, visit their houses, pat their pets, send and receive coin gifts, and trade.</p><button class="btn berry" data-do="join" ${ui.joining ? 'disabled' : ''}>${ui.joining ? 'Joining…' : 'Join the Town Square'}</button></div><p style="margin-top:14px">There is no chat. Other players see a made-up nickname (like “${NAME_A[0]} Otter”), what your pet and house look like, and where your pet is in the game. Your pet’s name and everything else stay on this device, except a pet or outfit you choose to trade (a traded pet travels without its name).</p><p>You can leave any time, and that deletes you from the square.</p>`;
    const rowOf = (f, isFriend) => { const lv = others.get(f.id); return `<div class="item fr ${lv ? 'live' : ''}"><img src="${petThumb(f.look)}" alt=""><span><b>${lv ? '<span class="gdot"></span>' : ''}${esc(f.name)} ${lvPill(f.look.stage)}</b><small>${lv ? whereIs(lv) : f.ago < 2 ? 'Just left' : f.ago < 60 ? `${f.ago} min ago` : f.ago < 1440 ? `${Math.floor(f.ago / 60)} h ago` : `${Math.floor(f.ago / 1440)} days ago`}${isFriend ? ' · friend' : ''}</small></span><span class="btns"><button class="btn sm leaf" data-do="pat:${f.id}" ${canPat(f.id) ? '' : 'disabled'}>${canPat(f.id) ? 'Pat' : 'Patted'}</button><button class="btn sm berry" data-do="giftUI:${f.id}">Gift</button><button class="btn sm alt" data-do="tradeWith:${f.id}">Trade</button>${lv ? `<button class="btn sm teal" data-do="goPlayer:${f.id}">Go to them</button>` : f.lot != null ? `<button class="btn sm alt" data-do="visit:${f.id}">Visit house</button>` : ''}</span></div>`; };
    const seen = new Set(S.online.friends), live = others.list.filter(o => !seen.has(o.id)).map(o => person(o.id) || { id: o.id, name: o.name, look: o.look || { species: 'dog', stage: 1, look: freshLook('dog') }, ago: 0 }); live.forEach(o => seen.add(o.id)); const rest = [...net.players, ...net.street].filter(p => !seen.has(p.id) && seen.add(p.id)), around = [...live, ...rest];
    return `${net.ok ? '' : '<p class="hello">Can’t reach the Town Square right now. It will try again by itself.</p>'}<h3>You are ${esc(nick(S.online.a, S.online.b))}</h3><p>Friend code:</p><div class="row"><span class="code">${S.online.me ? S.online.me.replace(/(.{4})/, '$1 ') : '…'}</span><button class="btn alt sm" data-do="nick">New nickname</button></div>
    <h3>Add a friend</h3><form class="row" data-form="friend"><input class="field" style="flex:1;min-width:150px" id="fcode" placeholder="Their code" maxlength="12" autocomplete="off" autocapitalize="characters" aria-label="Friend code"><button class="btn sm">Add</button></form>
    ${net.friends.length ? `<h3>Friends</h3>${net.friends.map(f => rowOf(f, true)).join('')}` : ''}
    <h3>Around town</h3>${around.length ? around.map(f => rowOf(f)).join('') : '<p>No one else has visited lately. Share your code with a friend!</p>'}
    <p>Gifts sent today: ${net.sent} of ${net.limit} coins. A pat gives them 5 coins and you 3, once a day each.</p><div class="toggle">Show other players where I am<button class="btn alt sm" data-do="hideMe" aria-pressed="${!S.online.hide}">${S.online.hide ? 'Off' : 'On'}</button></div><button class="btn alt sm" data-do="leaveSq">Leave the Town Square</button>`;
  },
};
const homeRow = (h, i) => `<div class="item home ${i === S.home ? 'now' : ''}"><img src="${thumb('home', h.id)}" alt=""><span><b>${h.name}</b><small>${h.line}</small><small>Room for ${h.room} pets · Cosy +${h.cozy}</small></span>${i === S.home ? '<small><b>Your home</b></small>' : i < S.home ? '<small>Outgrown</small>' : buyBtn(h.price, 'buyHome:' + i)}</div>`;
const albumBox = () => { const all = Object.keys(SPECIES), got = all.filter(k => S.seen[k]), nb = Object.values(S.breeds).reduce((a, l) => a + l.length, 0); return `<h3>Collection <small class="dim">${got.length} of ${all.length} animals · ${nb} of ${BREED_COUNT} breeds</small></h3><p>Every Evo pet in your family adds 5% to everything you earn.${evoCount() ? ` You have ${evoCount()}.` : ''}</p><div class="album">${all.map(k => { const br = S.breeds[k] || [], evo = S.seen[k] >= 7 && br.length; return `<div class="${S.seen[k] ? (evo ? 'evo' : '') : 'no'}" style="--rc:${rare(k).color}">${S.seen[k] ? lazyPet(evo ? breedLook(k, br[br.length - 1]) : look4(k, 2)) : ICON.paw}<b>${S.seen[k] ? SPECIES[k].name : '???'}</b>${S.seen[k] ? `<small>${br.length}/${breedsOf(k).length} breeds</small>` : ''}</div>`; }).join('')}</div>`; };
const jobCard = id => { const j = S.jobs[id], J = JOBS[id], max = j.lv >= 10; return `<h3>Work here</h3><div class="item job"><span class="pic ic">${ICON[id] || ICON.food}</span><span><b>${J.name}</b><small>${J.line}</small><small>Rank ${j.lv}: ${RANKS[j.lv - 1]}${max ? '' : ` · ${Math.round(j.xp / rankUp(j.lv) * 100)}% to next`}</small></span><button class="btn sm leaf" data-do="job:${id}">Start shift</button></div>`; };
const back = () => '<div class="row" style="margin-top:18px"><button class="btn alt sm" data-do="sub:">Back to needs</button></div>';
const nextBits = () => `<p style="margin-top:4px">Love is filled by cuddling. Use the Cuddle button any time.</p>`;

const SHOP = {
  visit: () => { const o = app.place.own, lv = others.get(o.id); return `<p>${o.folk ? `${o.name} ${o.folk.line}.` : lv ? whereIs(lv) : 'They are away right now.'}</p><p>It is a ${HOMES[o.home].name.toLowerCase()}.</p>${o.folk ? `<div class="row"><button class="btn sm" data-do="wave:${o.id}">Wave hello</button><button class="btn alt sm" data-do="tradeWith:${o.id}">Offer a trade</button></div>` : `<div class="row"><button class="btn sm leaf" data-do="pat:${o.id}" ${canPat(o.id) ? '' : 'disabled'}>${canPat(o.id) ? 'Pat their pet' : 'Patted today'}</button><button class="btn sm berry" data-do="giftUI:${o.id}">Gift</button><button class="btn alt sm" data-do="tradeWith:${o.id}">Trade</button></div>`}<button class="btn wide" style="margin-top:14px" data-do="outside">Go outside</button>`; },
  home: () => `<p>Cosy score <b>${cozy()}</b>: needs pay ${Math.round((cozyBonus() - 1) * 100)}% more.</p>${chips({ ...FSLOTS, ...Object.fromEntries(Object.entries(DECO).map(([k, v]) => ['d:' + k, v[0]])) }, ui.hcat, 'hcat')}${ui.hcat.startsWith('d:') ? decoGrid(ui.hcat.slice(2), S.deco[ui.hcat.slice(2)], 'decoUse', true) : (() => { const l = S.furn.filter(f => FURN[f].slot === ui.hcat); return l.length ? `<div class="grid">${l.map(k => `<button class="card" data-do="placeF:${k}" aria-pressed="${S.placed[ui.hcat] === k}"><img src="${thumb('furn', k)}" alt=""><b>${FURN[k].name}</b><small>${S.placed[ui.hcat] === k ? (['bed', 'tub'].includes(ui.hcat) ? 'In use' : 'Put away') : 'Use'}</small></button>`).join('')}</div>` : '<div class="empty"><p>You don’t own any of these yet.</p></div>'; })()}<div class="row" style="margin-top:16px"><button class="btn sm" data-do="go:furn">Go to House & Furniture</button></div>`,
};
// Evo skins: natural colors you choose, and real coats and mystery skins from the draw (each animal has its own)
const DRAWS = { real: ['Real', '#9fd08a'], rare: ['Rare', RARITY.rare.color], epic: ['Epic', RARITY.epic.color], legendary: ['Legendary', RARITY.legendary.color] }, kindOf = (p, id) => { const r = rarOf(p.species, id); return DRAWS[r] ? r : 'real'; };
// the draw: cards of every kind run past and stop at the one that was drawn
function drawReel(p, id, vip, done) {
  const pool = drawPool(p.species, p.breed, p.skins.filter(k => k !== id), vip), sum = pool.reduce((a, q) => a + q.w, 0), any = () => { let x = Math.random() * sum; for (const q of pool) { if (x < q.w) return q.k; x -= q.w; } return pool[0].k; }, list = Array.from({ length: 24 }, (_, i) => (i === 20 ? kindOf(p, id) : any()));
  modal(`<h2>Skin draw</h2><div class="reel"><div class="strip">${list.map(k => `<div style="--rc:${DRAWS[k][1]}"><span class="myst">?</span><b>${DRAWS[k][0]}</b></div>`).join('')}</div></div>`); ui.lock = true;
  const s = $('#modal .strip'), r = $('#modal .reel'), w = s.children[1].offsetLeft - s.children[0].offsetLeft, x = s.children[20].offsetLeft + s.children[20].offsetWidth / 2 - r.clientWidth / 2 + (Math.random() - 0.5) * w * 0.5; requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transform = `translateX(${-x}px)`; })); for (let i = 0; i < 14; i++) setTimeout(() => sfx('tap'), 60 * i + i * i * 11); setTimeout(() => { s.children[20].classList.add('won'); sfx('star'); }, 2900); setTimeout(() => { ui.lock = false; closeModal(); done(); }, 3700);
}
const oddsLine = (p, vip) => { const g = drawPool(p.species, p.breed, p.skins, vip), t = g.reduce((a, q) => a + q.w, 0); return g.map(q => `<span style="--rc:${DRAWS[q.k][1]}">${DRAWS[q.k][0]} ${Math.round(q.w / t * 100)}%</span>`).join(''); };
export const drawBox = (p, vip) => { fixSkins(p); const g = drawPool(p.species, p.breed, p.skins, vip), free = !vip && p.box > 0, cost = vip ? VIP_DRAW : DRAW_PRICE; return g.length ? `<div class="mybox"><span class="myst">?</span><div><b>${vip ? 'VIP skin draw' : 'Skin draw'}</b><p>${free ? `${esc(p.name)} has ${p.box === 1 ? 'a free draw' : `${p.box} free draws`}!` : vip ? 'Always a mystery skin, with a much better chance of a legendary.' : `A surprise: a real ${SPECIES[p.species].name.toLowerCase()} skin, or a mystery skin that only a ${SPECIES[p.species].name.toLowerCase()} can find.`}</p><div class="odds">${oddsLine(p, vip)}</div><button class="btn sm ${free ? 'leaf' : ''}" data-do="skinOpen:${vip ? 'vip' : ''}" ${free || can(cost) ? '' : 'disabled'}>${free ? 'Draw for free' : `Draw ${price(cost)}`}</button></div></div>` : `<p>${esc(p.name)} has found every skin${vip ? ' in this machine' : ''}!</p>`; };
const skinBox = p => {
  fixSkins(p); const all = naturals(p.species, p.breed), d = id => ({ species: p.species, stage: 7, breed: p.breed, rad: p.rad, look: { ...p.look, ...skinLook(p.species, p.breed, id), style: 'none' } }), on = id => p.skin === id, An = SPECIES[p.species].name;
  const card = (id, name, rc, extra) => { const own = p.skins.includes(id); return `<button class="card skin" style="--rc:${rc}" data-do="skin:${id}" aria-pressed="${on(id)}" ${own || can(SKIN_PRICE) ? '' : 'disabled'}>${lazyPet(d(id))}<b>${esc(name)}</b><small class="${on(id) ? 'now' : ''}">${on(id) ? 'Wearing' : own ? extra || 'Put on' : price(SKIN_PRICE)}</small></button>`; };
  return `<div id="skins"><h3>Skins <small class="dim">${p.skins.length} of ${skinCount(p.species, p.breed)} found</small></h3>${drawBox(p)}
  <h4>Colors of the ${esc(breedName(p.species, p.breed))}</h4><div class="grid two">${p.own && p.skin !== '' ? `<button class="card skin" data-do="skin:own">${lazyPet({ ...d('classic'), look: { ...p.own } })}<b>Salon look</b><small>Put on</small></button>` : ''}${all.map(s => card(s.id, s.name, '#8f8780')).join('')}</div>
  <h4>Real ${esc(An.toLowerCase())} skins</h4><div class="grid two">${coats(p.species).map(m => (p.skins.includes(m.id) ? card(m.id, m.name, RARITY.uncommon.color) : `<div class="card skin no" style="--rc:${RARITY.uncommon.color}">${lazyPet(d(m.id))}<b>${esc(m.name)}</b><small>Find it in a draw</small></div>`)).join('')}</div>
  <h4>${esc(An)} mystery skins</h4><div class="grid two">${mysteries(p.species, p.skins).map(m => (p.skins.includes(m.id) ? card(m.id, m.name, RARITY[m.rar].color) : `<div class="card skin no" style="--rc:${RARITY[m.rar].color}"><span class="myst">?</span><b>???</b><small>${RARITY[m.rar].name}</small></div>`)).join('')}</div></div>`;
};
const stylePanel = () => { const d = ui.draft || (ui.draft = { ...pet().look }), cost = salonCost(), sw = (o, key) => `<div class="sw">${Object.entries(o).map(([n, c]) => `<button style="background:${c}" data-do="sal:${key}=${c}" aria-pressed="${d[key] === c}" aria-label="${n}"></button>`).join('')}</div>`;
    return `${pet().stage >= 7 ? `<button class="btn wide alt" data-do="skins">See ${esc(pet().name)}’s Evo skins</button>` : ''}<h3>New look</h3>${chips({ fur: 'Fur', pattern: 'Pattern', accent: 'Markings', style: 'Hair', eyes: 'Eyes' }, ui.sal, 'saltab')}${{ fur: () => `<p>New fur colour, ${price(SALON_PRICE.fur)}</p>${sw({ natural: SPECIES[pet().species].fur, ...FURS }, 'fur')}`, accent: () => `<p>Colour for ears, hair and patterns, ${price(SALON_PRICE.accent)}</p>${sw({ natural: SPECIES[pet().species].accent, ...FURS }, 'accent')}`, eyes: () => `<p>Sparkly new eyes, ${price(SALON_PRICE.eyes)}</p>${sw(EYES, 'eyes')}`,
      pattern: () => `<p>Fur pattern, ${price(SALON_PRICE.pattern)}</p><div class="grid">${Object.entries(PATTERNS).map(([k, v]) => `<button class="card" data-do="sal:pattern=${k}" aria-pressed="${d.pattern === k}"><img src="${petThumb({ ...petDesc(), wear: {}, look: { ...d, pattern: k } })}" alt=""><b>${v}</b></button>`).join('')}</div>`, style: () => `<p>Hair style, ${price(SALON_PRICE.style)}. Most hats hide it.</p><div class="grid">${Object.entries(STYLES).map(([k, v]) => `<button class="card" data-do="sal:style=${k}" aria-pressed="${d.style === k}"><img src="${petThumb({ ...petDesc(), wear: {}, look: { ...d, style: k } })}" alt=""><b>${v}</b></button>`).join('')}</div>` }[ui.sal]()}
    <div class="foot"><button class="btn alt sm" data-do="salreset" ${cost ? '' : 'disabled'}>Undo</button><button class="btn" data-do="salpay" ${cost && can(cost) ? '' : 'disabled'}>${cost ? `Keep this look ${price(cost)}` : 'Pick a new look'}</button></div>${jobCard('salon')}`; };
// what each school room's own menu shows
const SCHOOL = {
  hall: () => `<p>Welcome! Walk through any door, or let your pet lead the way.</p>${roomRows('school')}`,
  hatchery: () => { const e = ui.egg && EGGS[ui.egg], left = roomLeft();
    const waiting = S.egg ? `<div class="evohero" style="--pc:${EGGS[S.egg.type].look[1]}"><img src="${thumb('egg', S.egg.type)}" alt=""><h3>Your ${EGGS[S.egg.type].name}</h3><p>It is waiting in the nest.</p><button class="btn wide leaf" data-do="hatch">Hatch it now</button></div>` : '';
    const room = left > 0 ? `<p>Your home has room for ${left} more ${left === 1 ? 'pet' : 'pets'}.</p>` : `<div class="empty"><p><b>Your home is full.</b> A better home has room for more pets.</p><button class="btn" data-do="go:furn">Look at homes</button></div>`;
    const one = e ? `<div class="evohero" style="--pc:${e.look[1]}"><img src="${thumb('egg', ui.egg)}" alt=""><h3>${e.name}</h3><div class="odds">${Object.entries(e.odds).sort((a, b) => b[1] - a[1]).map(([k, w]) => `<div><span>${SPECIES[k].name}</span>${pill(k)}<b>${w}%</b></div>`).join('')}<div><span>Radiant coat</span><i class="pill rad">Shiny</i><b>${e.radiant}%</b></div></div><button class="btn wide" data-do="buyEgg:${ui.egg}" ${can(e.price) && left > 0 && !S.egg ? '' : 'disabled'}>${S.egg ? 'Hatch your egg first' : `Buy for ${price(e.price.toLocaleString('en'))}`}</button></div>` : '';
    return `${waiting}${one}${room}<h3>Eggs</h3><p>Better eggs cost more. They hold rarer animals, which earn more coins.</p><div class="grid">${Object.entries(EGGS).filter(([, x]) => !x.vip).map(([k, x]) => `<button class="card egg" data-do="egg:${k}" aria-pressed="${ui.egg === k}" style="--pc:${x.look[1]}"><img src="${thumb('egg', k)}" alt=""><b>${x.name}</b><span>${x.was ? `<s class="was">${x.was.toLocaleString('en')}</s>` : ''}${price(x.price.toLocaleString('en'))}</span></button>`).join('')}</div>`; },
  learning: () => `<p>Every class pays coins, and higher skill pays more.${Date.now() < S.boost ? ' <b>Zoom smoothie: double pay!</b>' : ''} Walk up to a station to start.</p>${Object.entries(SKILLS).map(([k, s]) => `<div class="item" style="grid-template-columns:1fr auto;padding-left:14px"><span><b>${s.title}</b><small>${s.line}</small><small>${s.name} level ${S.skills[k].lv}</small></span><button class="btn sm" data-do="class:${k}">Start</button></div>`).join('')}`,
  tricks: () => { const p = pet(); return `<p>Every trick has its own game, and each level makes it harder. Tricks make ${esc(p.name)}’s aura sparkle.</p>${Object.entries(TRICKS).map(([k, t]) => { const lv = trickLevel(p, k), pr = ((p.tricks[k] || 0) % TRICK_STEP) / TRICK_STEP; return `<div class="item" style="grid-template-columns:1fr auto;padding-left:14px"><span><b>${t.name}</b><small>${t.how}</small><span class="bar" style="--nc:var(--amber)"><i style="width:${lv >= TRICK_MAX ? 100 : pr * 100}%"></i></span><small>${lv >= TRICK_MAX ? 'Mastered!' : lv ? `Level ${lv} of ${TRICK_MAX}` : 'New trick'}${S.lessons[k] ? ` · best ${Math.round(S.lessons[k])}%` : ''}</small></span><button class="btn sm" data-do="lesson:${k}" ${lv >= TRICK_MAX ? 'disabled' : ''}>${lv ? 'Practise' : 'Learn'}</button></div>`; }).join('')}`; },
  resting: () => `<p>Choose a nest and curl up. A nap refills Sleep. ${esc(pet().name)} is ${Math.round(pet().needs.sleep)}% rested.</p>`,
  playroom: () => `<p>Walk to the bubble machine to play bubble pop. It fills Love. ${esc(pet().name)} is at ${Math.round(pet().needs.love)}%.</p>`,
  library: () => `<p>Sit on the rug for story time, or look through the book of animals.</p>${albumBox()}${bookBox()}`,
  lunch: () => `<p>A hot school lunch costs 10 coins and fills a lot of Food. ${esc(pet().name)} is ${Math.round(pet().needs.food)}% full.</p><button class="btn wide" data-do="need:food">Open your food bag</button>`,
};
// every breed found so far, by animal
const bookBox = () => { const l = Object.keys(SPECIES).filter(k => (S.breeds[k] || []).length); return l.length ? `<h3>Breeds you have found</h3>${l.map(k => `<h4>${SPECIES[k].name} <small class="dim">${S.breeds[k].length} of ${breedsOf(k).length}</small></h4><div class="album">${breedsOf(k).map(b => S.breeds[k].includes(b) ? `<div class="evo" style="--rc:#cfd8ff">${lazyPet(breedLook(k, b))}<b>${breedName(k, b)}</b></div>` : `<div class="no" style="--rc:#777">${MYST()}<b>???</b></div>`).join('')}</div>`).join('')}` : '<p>No mystery breeds found yet. Raise a pet all the way to Evo!</p>'; };
const foodCard = (k, f) => `<div class="card">${S.pantry[k] ? `<span class="n">${S.pantry[k]}</span>` : ''}${f.win ? FLAKE : ''}<img src="${thumb('food', k)}" alt=""><b>${f.name}</b><small>+${f.fill} Food${f.love ? ` · +${f.love} Love` : ''}${craving() === k ? ' · craving' : pet().knows.includes(k) && pet().fav === k ? ' · favorite' : ''}</small>${buyBtn(f.price, 'buyFood:' + k)}</div>`;
const salonCost = () => Object.keys(SALON_PRICE).reduce((a, k) => a + (ui.draft && ui.draft[k] !== pet().look[k] ? SALON_PRICE[k] : 0), 0);

// ---- what every button does --------------------------------------------------------
const refreshAll = () => { hud(); render(); };
const DO = {
  tab: t => (ui.tab === t ? (ui.sub ? (ui.sub = null, render(true)) : closePanel()) : openTab(t)), close: () => closePanel(), closeModal, yes: () => { const f = ui.ask; closeModal(); f && f(); },
  sub: s => { ui.sub = s || null; render(true); },
  need: k => { if (k === 'food' || k === 'bath') { ui.sub = k; if (ui.tab !== 'needs') openTab('needs', true); else render(true); sfx('tap'); } else DO[k + 'Go'](); },
  job: k => { closePanel(true); startJob(k); if (!app.act && !app.frozen && !app.place.building) openTab('shop'); }, power: () => { if (mobile()) closePanel(true); usePower(); hud(); }, tpower: id => { usePower(id); hud(); },
  egg: k => { ui.egg = ui.egg === k ? null : k; app.place.select?.(ui.egg); sfx('tap'); render(!!ui.egg); },
  buyEgg: k => { const e = EGGS[k]; if (S.egg || roomLeft() <= 0 || !spend(e.price)) return; S.egg = rollEgg(k); ui.egg = null; app.place.select?.(null); app.place.setEgg?.(); save(); sfx('buy'); hud(); DO.hatch(); },
  hatch: () => { if (!S.egg || app.act) return; if (!app.place.hatch) { DO.go('hatchery'); return; } closePanel(true); hatchAct(done => hatchBox(done)); },
  sleepGo: () => start('sleep', play.sleep),
  bath: x => start('bath', () => play.bath(x)), cuddle: () => start('love', play.cuddle),
  async feed(k) { if (!S.pantry[k] || app.act || busyEating()) return; if (pet().needs.food >= 97) return full(); S.pantry[k]--; if (!S.pantry[k]) delete S.pantry[k]; const p = pet(), fav = p.fav === k; if (fav) p.ate = (p.ate || 0) + 1; const tag = k + new Date().toDateString(), cr = craving(p) === k && S.tips['crave' + p.id] !== tag; if (fav && !p.knows.includes(k)) p.knows.push(k); if (cr) S.tips['crave' + p.id] = tag; if (mobile()) closePanel(true); await eatNow(() => FOOD[k](), { food: FOODS[k].fill, ...(FOODS[k].love ? { love: FOODS[k].love } : fav ? { love: 12 } : cr ? { love: 8 } : {}) }, { fav, crave: cr }); if (fav && p.ate >= 6) shiftFav(p, 0.5, 'bored'); },
  async freebie() { const t = Date.now(); if (t < (S.waves.cracker || 0)) return say(`Another free cracker in ${Math.ceil((S.waves.cracker - t) / 1000)} s.`); if (busyEating()) return; if (pet().needs.food >= 97) return full(); S.waves.cracker = t + 60000; if (mobile()) closePanel(true); await eatNow(() => FOOD.biscuit(), { food: 12 }, { free: true }); },
  go: k => { closePanel(true); if (app.act) return; if (!$('#modal').hidden) closeModal(); app.goTo(k).then(() => { if (k === 'vip') app.vipGate(); else if (k === 'trade' || k === 'advent') openTab(k); else if (!['town', 'home'].includes(k) && !app.place.building) openTab('shop'); }); },
  buyFood: k => { if (spend(FOODS[k].price)) { S.pantry[k] = (S.pantry[k] || 0) + 1; bought(`${FOODS[k].name} is in your bag.`); } }, buySup: k => { if (spend(SUPPLIES[k].price)) { S.supplies[k] = (S.supplies[k] || 0) + 1; bought(`${SUPPLIES[k].name} packed.`); } },
  top: k => { const i = ui.tops.indexOf(k); if (i >= 0) ui.tops.splice(i, 1); else if (ui.tops.length < 3) ui.tops.push(k); else return say('Three toppings is plenty!'); sfx('tap'); app.place.setPizza(ui.tops); render(); },
  async bake() { if (busyEating()) return; if (pet().needs.food >= 97) return full(); const tops = [...ui.tops], cost = PIZZA.price + tops.reduce((a, t) => a + TOPPINGS[t].price, 0); if (!spend(cost)) return; sfx('buy'); const p = pet(), fav = tops.includes(p.favTop); if (fav && !p.knows.includes('t' + p.favTop)) p.knows.push('t' + p.favTop); ui.tops = []; app.place.setPizza([]); await eatNow(() => pizza(tops), { food: 26 + tops.length * 8, ...(fav ? { love: 20 } : {}) }, { fav, big: true }); stat('pizzas'); },
  async order(k) { const c = CAFE[k]; if (busyEating()) return; if (!spend(c.price)) return; sfx('buy'); if (c.boost) { S.boost = Math.max(Date.now(), S.boost) + c.boost * 1000; say('Zoom! Double school pay for 3 minutes.', 'goal'); } await eatNow(() => FOOD[k](), c.fill, {}); stat('cafes'); },
  slot: s => { ui.slot = s; render(true); }, dslot: s => { ui.dslot = s; render(true); },
  try: k => { const w = WEAR[k]; if (ui.view === k) { ui.view = null; app.refreshPet(); } else { ui.view = k; const d = petDesc(); d.wear[w.slot] = k; app.pet.set(cleanPet(d)); app.pet.joy = 1; } sfx('tap'); render(); },
  buyWear: k => { if (!S.wear.includes(k) && !onSale(k)) { say('That one just left the stands!'); sfx('no'); render(); return; } if (spend(WEAR[k].price)) { S.wear.push(k); pet().wear[WEAR[k].slot] = k; ui.view = null; app.refreshPet(); app.pet.joy = 1.5; stat('accBuys'); bought(`${WEAR[k].name}: looking good!`); } },
  wear: k => { const p = pet(), s = WEAR[k].slot; ui.view = null; if (p.wear[s] === k) delete p.wear[s]; else p.wear[s] = k; stat('dresses'); app.refreshPet(); app.pet.joy = 1; sfx('tap'); save(); refreshAll(); },
  undress: () => { pet().wear = {}; app.refreshPet(); save(); refreshAll(); },
  skins: () => { openTab('evolve'); requestAnimationFrame(() => $('#skins')?.scrollIntoView({ block: 'start' })); },
  skin: id => { const p = pet(), own = id === 'own' || fixSkins(p).skins.includes(id), put = f => { if (!f()) return; ui.draft = null; app.refreshPet(); app.pet.spin = 1; app.pet.joy = 1.5; app.fx.burst('spark', app.pet.headPos(), 14, { vy: 1.4 }); sfx('star'); render(); hud(); }; if (own) put(() => wearSkin(p, id)); else if (!skinNo(p.species, id)) ask(`${esc(skinName(p.species, p.breed, id))}?`, `${esc(p.name)} can keep this color for ${price(SKIN_PRICE)}.`, 'Get it', () => put(() => spend(SKIN_PRICE) && gotSkin(p, id)), 'leaf'); },
  skinOpen: v => { const p = fixSkins(pet()), vip = v === 'vip' && app.place.key === 'isle', id = p.stage >= 7 && drawSkin(p.species, p.breed, p.skins, vip); if (!id || app.act || ui.lock) return; if (!vip && p.box > 0) p.box--; else if (!spend(vip ? VIP_DRAW : DRAW_PRICE)) return; ui.draft = null; gotSkin(p, id); save(); closePanel(true); drawReel(p, id, vip, () => play.skinShow(id)); },
  saltab: s => { ui.sal = s; render(true); }, sal: v => { const i = v.indexOf('='); ui.draft[v.slice(0, i)] = v.slice(i + 1); app.pet.set(cleanPet({ ...petDesc(), look: ui.draft })); app.pet.joy = 0.8; sfx('tap'); render(); },
  salreset: () => { ui.draft = { ...pet().look }; app.refreshPet(); render(); }, salpay: () => { const c = salonCost(); if (c && spend(c)) { if (['fur', 'belly', 'accent', 'eyes', 'pattern'].some(k => ui.draft[k] !== pet().look[k])) pet().skin = ''; pet().look = { ...ui.draft }; app.refreshPet(); app.pet.spin = 1; app.pet.joy = 2; app.fx.burst('spark', app.pet.headPos(), 18, { vy: 1.5 }); stat('salons'); bought('What a makeover!'); } },
  visit: id => { closeModal(); closePanel(true); if (!app.act) app.visit(id); }, outside: () => { closePanel(true); app.goTo('town'); }, goPlayer: id => { closeModal(); closePanel(true); if (!app.act) goToPlayer(id); }, hideMe: () => { setHidden(!S.online.hide); refreshAll(); },
  hood: () => { closePanel(true); if (app.act) return; app.goTo('town').then(() => { app.pet.root.position.set(BRIDGE.b + 9, 0, HOOD.z); app.pet.face(Math.PI / 2); app.target = null; app.path = null; app.view.yaw = app.view.cy = -Math.PI / 2; app.snapView(); }); },
  cat: c => { ui.cat = c; ui.item = null; render(true); }, hcat: c => { ui.hcat = c; render(true); },
  show: k => { ui.item = k; sfx('tap'); render(); const pt = app.place.points?.find(x => x.id === 'item:' + k); if (pt && !mobile()) app.walkTo(new app.V3(pt.x, 0, pt.z)); },
  buyFurn: k => { const f = FURN[k]; if (spend(f.price)) { S.furn.push(k); S.placed[f.slot] = k; ui.item = k; checkGoals(); bought(`${f.name} will be waiting at home.`); } },
  placeF: k => { const s = FURN[k].slot; if (S.placed[s] === k) { if (s === 'bed' || s === 'tub') return; delete S.placed[s]; } else S.placed[s] = k; if (app.place.refit) app.place.refit(); sfx('tap'); save(); refreshAll(); },
  buyHome: i => { const h = HOMES[i]; ask(`Move into the ${h.name.toLowerCase()}?`, `<img src="${thumb('home', h.id)}" alt="" width="150"><br>It costs ${h.price.toLocaleString('en')} coins. Your furniture and pets come with you.`, 'Move in', () => { if (spend(h.price)) { S.home = +i; sfx('up'); checkGoals(); for (const q of S.pets) shiftFav(q, 0.12, 'home'); bought(`Welcome to your ${h.name.toLowerCase()}!`, true); if (app.place.key === 'home') { closePanel(true); app.moveHome(); } } }); },
  class: k => { closePanel(true); play.playClass(k); },
  switch: i => { if (app.place.key === 'isle' && !mayCome(S.pets[+i])) { say('Without a ticket, only Evo pets with a legendary skin can be here.'); sfx('no'); return; } setActive(+i); app.refreshPet(); app.fitPet(); if (app.place.refit) app.place.refit(); app.pet.joy = 1.5; app.fx.burst('spark', app.pet.headPos(), 10, {}); sfx('star'); save(); refreshAll(); },
  team: id => { const on = S.team.includes(id); if (!joinTeam(id)) return; const p = petById(id); say(on ? `${p.name} went home.` : `${p.name} joins the team!`, on ? '' : 'goal'); sfx(on ? 'tap' : 'star'); refreshAll(); },
  buySlot: () => { if (buySlot()) { sfx('up'); say('A new space for your team!', 'goal'); refreshAll(); } },
  show_: k => { if (mobile()) closePanel(true); showTrick(k); if (ui.tab === 'tricks') render(); }, lesson: k => { closePanel(true); lesson(k); },
  rename: () => nameBox('New name?', '', n => { pet().name = n; save(); refreshAll(); }, 'Save', pet().name),
  set: k => { S[k] = !S[k]; save(); if (k === 'music' && S.music) startMusic(); refreshAll(); },
  wipe: () => ask('Start over?', `This deletes your pets, coins and home from this browser${acct.me ? ' and from your account' : ''}. It can’t be undone.`, 'Delete everything', async () => { if (S.online.joined) { await cancelAll().catch(() => {}); await leave().catch(() => {}); } wipe(); location.reload(); }, 'berry'),
  evolve: () => { if (!canEvolve() || app.act) return; closePanel(true); play.evolveShow(); },
  async join() { ui.joining = true; render(); try { await join(); say('You are in the Town Square!', 'goal'); } catch (e) { say(e.message); } ui.joining = false; if (ui.tab === 'friends') render(); },
  leaveSq: () => ask('Leave the Town Square?', 'Your nickname, code and waiting gifts are deleted. Your pets and coins stay, and anything you offered at the Trading Post comes back.', 'Leave', () => cancelAll().then(leave).then(() => { say('You left the Town Square.'); refreshAll(); }).catch(e => say(e.message))),
  nick: () => rename().then(refreshAll).catch(e => say(e.message)),
  async pat(id) { try { const n = await pat(id); sfx('heart'); say(n ? `Pat pat! You both earn coins. +${n}` : 'Already patted today.', n ? 'coin' : ''); const w = others.get(id); if (w && w.p) { w.p.joy = 2; if (w.p.root.visible) app.fx.burst('heart', w.p.headPos(), 8, { vy: 1.5 }); } } catch (e) { say(e.message); } closeModal(); refreshAll(); },
  giftUI: id => { ui.gift = { id, amt: 10, st: 0 }; giftBox(); }, gamt: n => { ui.gift.amt = +n; giftBox(); }, gst: n => { ui.gift.st = +n; giftBox(); },
  async gsend() { const g = ui.gift; $('#modal .btn')?.setAttribute('disabled', ''); try { await gift(g.id, g.amt, g.st); closeModal(); sfx('buy'); say(`Sent ${g.amt} coins with “${STICKERS[g.st]}”`, 'gift'); stat('sent'); refreshAll(); } catch (e) { closeModal(); sfx('no'); say(e.message); refreshAll(); } },
  wave: id => { const w = app.town.walkers.find(x => x.info.id === id) || (FOLK.some(f => f.id === id) && { info: FOLK.find(f => f.id === id), p: app.pet }); closeModal(); if (!w) return; const t = Date.now(); if (t < (S.waves[id] || 0)) { say(`${w.info.name} waves back!`); } else { S.waves[id] = t + 360000; earn(4, 'wave'); say(`${w.info.name} gives your pet a treat coin. +4`, 'coin'); } w.p.joy = 2; w.hold = 2; app.pet.joy = 1.5; app.fx.burst('heart', w.p.headPos(), 6, { vy: 1.4 }); sfx('heart'); },
  again: () => { const f = ui.again; closeModal(); f && f(); }, endAct: () => app.endAct(),
  pickPet: k => { if (ui.pick !== k) ui.peek = 1; ui.pick = k; sfx('tap'); drawChoose(); }, peek: n => { ui.peek = +n; sfx(+n === 7 ? 'power' : 'tap'); drawChoose(); }, dice: () => { ui.name = PET_NAMES[Math.floor(Math.random() * PET_NAMES.length)]; $('#petname').value = ui.name; },
  startGame: () => beginGame(), tradeWith: id => { closeModal(); ui.offer = { to: id }; if (app.act) return; ui.tr = 'new'; openTab('trade'); },
};
const UIKIT = { gearText, runLazy, ui, S, price, can, lazyPet, pill, kindLine, look4, esc, lvPill, thumb, ICON, say, sfx, render, refreshAll: () => refreshAll(), modal, closeModal, ask, petThumb, petDesc, hud, roomLeft, openTab, buyBtn };
Object.assign(UIKIT, { drawBox, chips, buyBtn, jobCard, homeRow, foodCard, closePanel, stylePanel });
others.on(() => { hud(); homesNow(); if (ui.tab === 'friends' && document.activeElement?.id !== 'fcode') render(); });
market.looked = () => { if (ui.tab === 'trade' && ui.tr === 'mine') render(); };
on('fav', (p, why) => { setTimeout(() => say(`${p.name}’s tastes changed${why === 'breed' ? ' with the new breed' : why === 'grow' ? ' with age' : why === 'home' ? ' in the new home' : ''}! There is a new secret favorite food.`, 'goal'), why === 'breed' ? 11000 : why === 'grow' ? 7000 : 2200); });
// the houses of the other players on this street
function homesNow() { if (!app.town) return; const st = Math.floor(net.lot / STREET); app.town.setHomes(S.online.joined ? net.lot % STREET : 0, S.online.joined ? net.street.filter(p => p.lot != null && p.house && Math.floor(p.lot / STREET) === st).map(p => ({ id: p.id, name: p.name, lot: p.lot % STREET, home: p.house.home, out: p.house.deco.out, look: p.look, here: others.map.has(p.id) })) : []); }
Object.assign(DO, TRADE_DO(UIKIT), PANEL_DO, SUGGEST_DO, TUT_DO, ADVENT_DO, ARENA_DO, VIP_DO); ICON.isle = ICON.vip; initPanels(UIKIT); initArena(UIKIT); initTutorial(UIKIT); app.lvPill = lvPill; app.kit = UIKIT;
export const bootHelp = () => { bootBox(UIKIT); };
onAcct(e => { if (e === 'clash') setTimeout(() => { if (!app.act && $('#modal').hidden) clashBox(); }, acct.clash?.boot ? 900 : 0); if (e === 'out') say('You are signed out of your account. Sign in again to keep saving online.'); if (ui.tab === 'me') render(); });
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
  if (i.folk) { modal(`<h2>${esc(i.name)}</h2><img src="${petThumb(folkLook(i.f))}" alt="" width="140"><p>${lvPill(i.f.stage)}</p><p>${esc(i.name)} ${esc(i.f.line)}.</p><div class="row"><button class="btn leaf" data-do="wave:${i.id}">Wave hello</button><button class="btn alt" data-do="tradeWith:${i.id}">Offer a trade</button><button class="btn alt" data-do="visit:${i.id}">Visit the house</button><button class="btn alt" data-do="closeModal">Bye!</button></div>`); return; }
  const lv = others.get(i.id); modal(`<h2>${esc(i.name)}</h2><img src="${petThumb(i.look)}" alt="" width="140"><p>${lvPill(i.look.stage)}</p><p>${lv ? `<span class="gdot"></span>${esc(whereIs(lv))}` : 'Away right now'}</p><div class="row"><button class="btn leaf" data-do="pat:${i.id}" ${canPat(i.id) ? '' : 'disabled'}>${canPat(i.id) ? 'Pat their pet' : 'Patted today'}</button><button class="btn berry" data-do="giftUI:${i.id}">Send a gift</button><button class="btn alt" data-do="tradeWith:${i.id}">Trade</button>${lv && S.online.joined ? `<button class="btn alt" data-do="duelAsk:${i.id}">Battle</button>` : ''}${i.lot != null ? `<button class="btn alt" data-do="visit:${i.id}">Visit the house</button>` : ''}<button class="btn alt" data-do="closeModal">Bye!</button></div>`);
}
export function results(r) { ui.again = r.again; modal(`<h2>${esc(r.title)}</h2><p>${esc(r.line)}</p><div class="pay c">${r.coins}</div><p>+${r.xp} growth${r.note ? ` · <b>${esc(r.note)}</b>` : r.up ? ` · <b>${r.job ? `Promoted to ${RANKS[r.up - 1]}!` : `${SKILLS[r.skill].name} is now level ${r.up}!`}</b>` : ''}</p><div class="row"><button class="btn" data-do="again">Play again</button><button class="btn alt" data-do="closeModal">Done</button></div>`); hud(); if (PLACES[app.place.key] && app.place.key !== 'home' && (!app.place.building || r.trick)) openTab('shop'); }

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
  const d = document.createElement('div'); d.id = 'choose'; d.innerHTML = `<div>${TITLE}<p class="sub">Pick your first pet. Where will it evolve?</p></div><div class="sheet"><div class="trio"></div><p class="blurb"></p><div class="peek"></div><form class="name" data-form="start"><input class="field" id="petname" maxlength="14" aria-label="Pet name" value="${esc(ui.name)}"><button type="button" class="btn alt" data-do="dice">New name</button><button class="btn" id="startBtn" disabled>Start</button></form><p class="have">Played before? <button class="link" data-do="acctIn">Sign in to your account</button></p></div>`;
  document.body.append(d); body.classList.add('choosing'); drawChoose();
}
export function drawChoose() {
  if (!$('#choose')) return;
  $('#choose .trio').innerHTML = Object.entries(SPECIES).filter(([, s]) => s.starter).map(([k, s]) => `<button data-do="pickPet:${k}" aria-pressed="${ui.pick === k}">${s.name}</button>`).join('');
  const s = ui.pick && SPECIES[ui.pick]; $('#choose .blurb').textContent = s ? s.blurb : `Hatch ${Object.keys(SPECIES).length} kinds of animal later on.`; $('#startBtn').disabled = !ui.pick;
  $('#choose .peek').innerHTML = s ? LEVELS.map((l, i) => `<button ${i === 6 ? 'disabled' : `data-do="peek:${i + 1}"`} aria-pressed="${ui.peek === i + 1}" class="${i === 6 ? 'evo' : ''}"><b>${i === 6 ? 'Mystery breed' : s.names[i]}</b><small>${l}</small></button>`).join('') : '';
  for (const p of app.place.pets || []) { const onIt = p.d.species === ui.pick; app.place.show(p.d.species, onIt ? ui.peek : 1); p.pose = onIt ? 'stand' : 'sit'; if (onIt) p.joy = 2.5; }
}
function beginGame() { if (!ui.pick) return; const n = cleanName($('#petname').value) || ui.name; S.pets = [newPet(ui.pick, n)]; S.active = 0; S.seen[ui.pick] = 1; save(); $('#choose').remove(); body.classList.remove('choosing'); app.startTown(); say(`Welcome to EvoPets:World, ${n}!`, 'goal'); setTimeout(() => { if (!app.act && $('#modal').hidden) playChapter('basics'); }, 1600); }

// ---- wiring -------------------------------------------------------------------------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (!b) { if (e.target.id === 'modal' && !$('#modal .pay')) closeModal(); return; }
  if (b.disabled) return; const i = b.dataset.do.indexOf(':'), cmd = i < 0 ? b.dataset.do : b.dataset.do.slice(0, i), arg = i < 0 ? '' : b.dataset.do.slice(i + 1);
  if (DO[cmd]) DO[cmd](arg, b);
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.form; if (f === 'start') beginGame(); if (f === 'acct') submitAccount(); if (f === 'friend') addFriend($('#fcode').value).then(n => { say(`${n} is now your friend!`, 'goal'); refreshAll(); }).catch(x => { say(x.message); sfx('no'); }); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (app.act && !app.act.locked) app.endAct(); else closePanel(); } });
on('coins', n => { hud(); const p = $('#purse'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); if (n > 0) { floatCoins(n); sfx('coin'); } });
on('poor', n => { say(`You need ${n.toLocaleString('en')} coins. Try a job, a class or a cuddle!`); sfx('no'); });
on('goal', g => { say(`Goal done! +${g.r} coins`, 'goal'); setTimeout(() => sfx('goal'), 200); });
on('goalview', () => hud());
onNet(e => { if (e.got) for (const g of e.got.slice(0, 4)) say(g.kind === 'pat' ? `${g.name} patted your pet! +${g.n}` : `${g.name} sent ${g.n} coins: “${g.sticker}”`, 'gift'); homesNow(); if (ui.tab === 'friends' && document.activeElement?.id !== 'fcode') render(); });
