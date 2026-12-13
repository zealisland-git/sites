// Getting into VIP Island, its rules, its shops' menus, and what happens to pets that break a rule.
import { app } from './app.js';
import { S, pet, spend, save, demote, setActive, team, rollEgg, roomLeft } from './state.js';
import { isLegend } from './skins.js';
import { LEVELS, WEAR, FURN, FSLOTS, FOODS, EGGS, SPECIES, NEEDS } from './data.js';
import { VIP_PRICE, VIP_HOURS, BAN_DAYS, TREAT_PRICE, RULES, TEMPT } from './viprules.js';
import { wearCard, spot, roomRows } from './panels.js';
import { sfx } from './audio.js';

const K = new Proxy({}, { get: (_, k) => app.kit[k] }), $ = s => document.querySelector(s), coins = n => n.toLocaleString('en');
export const ticketLeft = () => Math.max(0, S.vip.until - Date.now()), banLeft = () => Math.max(0, S.vip.ban - Date.now());
export const mayCome = p => ticketLeft() > 0 || isLegend(p);
const legends = () => S.pets.filter(isLegend), names = l => l.map(p => K.esc(p.name)).join(', ').replace(/, ([^,]*)$/, ' and $1');
// 90 minutes → "1 hour 30 min"
const span = ms => { const m = Math.max(1, Math.ceil(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), q = m % 60, n = (v, w) => `${v} ${w}${v === 1 ? '' : 's'}`; return d ? `${n(d, 'day')}${h ? ` ${n(h, 'hour')}` : ''}` : h ? `${n(h, 'hour')}${q ? ` ${q} min` : ''}` : `${q} min`; };
const when = t => new Date(t).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const face = p => `<img src="${K.petThumb(K.petDesc(p))}" alt="">`;
let agreed = false, busy = false, ticks = new Set(), used = { run: 0, lawn: 0, bare: 0 }, warned = {};

// ---- the ticket booth and the boat -------------------------------------------------------------
const bannedBox = () => { K.modal(`<h2>You are banned</h2><p>You broke a rule on VIP Island. The guards will let you back in <b>${span(banLeft())}</b>, on ${when(S.vip.ban)}.</p><div class="row"><button class="btn" data-do="closeModal">OK</button></div>`); sfx('no'); };
export function vipGate() {
  app.target = null; app.path = null; if (app.act || busy) return; const ban = banLeft(), left = ticketLeft(), l = legends(), p = pet(), poor = S.coins < VIP_PRICE;
  if (ban) return bannedBox(); const free = S.vip.free > 0;
  const row = (ok, t, s, btn = '') => `<div class="vneed ${ok ? 'ok' : ''}"><i>${ok ? '✓' : '✗'}</i><span><b>${t}</b><small>${s}</small></span>${btn}</div>`;
  K.modal(`<h2>VIP Island</h2><p>You need one of these two things.</p><div class="vipneed">
    ${row(left, 'A ticket for one day', left ? `Yours for another ${span(left)}. All your pets can come.` : free ? `You have a free one from the advent calendar. It is good for ${VIP_HOURS} hours from when you use it.` : 'All your pets can come.', left ? '' : free ? '<button class="btn sm leaf" data-do="vipFree">Use it</button>' : `<button class="btn sm" data-do="vipTicket" ${poor ? 'disabled' : ''}>${K.price(coins(VIP_PRICE))}</button>`)}
    ${row(l.length, 'An Evo pet with a legendary skin', l.length ? `You have ${names(l)}. Without a ticket, your other pets stay in your house.` : 'You don’t have one yet. Legendary skins come from the skin draw.')}</div>
    ${left || l.length ? `<div class="vipwho">${(left ? [p, ...team()] : [...(isLegend(p) ? [p] : [l[0]]), ...team().filter(q => isLegend(q) && q !== l[0])]).slice(0, 6).map(face).join('')}</div>` : `<p class="warn">If you get on the boat without one, the guard takes a level away from your leading pet, ${K.esc(p.name)}.</p>`}
    <div class="row"><button class="btn alt" data-do="closeModal">Not now</button>${left || l.length ? '<button class="btn leaf" data-do="vipSail">Sail to VIP Island</button>' : ''}</div>`);
}
async function sail() {
  if (banLeft() || app.act || busy) return vipGate(); const l = legends(); if (!ticketLeft() && !l.length) return vipGate();
  if (!mayCome(pet())) { const p = l[0]; setActive(S.pets.indexOf(p)); app.refreshPet(); app.fitPet(); K.refreshAll(); K.say(`${p.name} leads the way. Your other pets stay in your house.`); }
  if (!Object.keys(pet().wear).length) { const none = !S.wear.length; K.modal(`<h2>Dress code</h2><p>Everybody on VIP Island wears something nice, and ${K.esc(pet().name)} is wearing nothing at all. ${none ? 'Buy something at the Accessory Shop first.' : 'Dress up first.'}</p><div class="row"><button class="btn alt" data-do="closeModal">Not now</button><button class="btn" data-do="${none ? 'go:acc' : 'vipDress'}">${none ? 'Go to the shop' : 'Dress up'}</button></div>`); return; }
  K.closeModal(); K.closePanel(true); agreed = false; used = { run: 0, lawn: 0, bare: 0 }; warned = {}; app.vipPass = true; try { await app.goTo('isle'); } finally { app.vipPass = false; } if (app.place.key === 'isle') rulesBox();
}
// the boat itself: anybody can try to get on. What happens without a ticket is written at the booth, not here
export function vipBoard() {
  app.target = null; app.path = null; if (app.act || busy) return; if (banLeft()) return bannedBox(); if (ticketLeft() || legends().length) return sail();
  if (S.vip.free > 0) { K.modal(`<h2>The boat to VIP Island</h2><p>You have a free ticket from the advent calendar. It is good for ${VIP_HOURS} hours from when you use it.</p><div class="row"><button class="btn alt" data-do="closeModal">Not now</button><button class="btn leaf" data-do="vipFree:sail">Use it and sail</button></div>`); return; }
  K.modal(`<h2>The boat to VIP Island</h2><p>The boat is about to leave. Tickets are sold at the booth next to it.</p><div class="row"><button class="btn alt" data-do="closeModal">Not now</button><button class="btn leaf" data-do="vipSneak">Get on board</button></div>`);
}
function sneak() {
  if (banLeft() || ticketLeft() || app.act || busy) return; const p = pet(), was = p.stage, low = demote(p); app.refreshPet(); app.fitPet(); app.shake = 0.8; sfx('no'); K.refreshAll();
  K.modal(`<h2>Caught!</h2><p>The guard asks for your ticket, and you don’t have one.</p>${fell(p, was, low)}<p>You can only come along with a ticket, or with an Evo pet that has a legendary skin.</p><div class="row"><button class="btn" data-do="closeModal">OK</button></div>`);
}
const fell = (p, was, low) => `<div class="vipwho">${face(p)}</div><p>${low ? `<b>${K.esc(p.name)}</b> went down one level: ${K.lvPill(was)} → ${K.lvPill(p.stage)}${was >= 7 ? '<br>Its breed and skins come back when it is Evo again.' : ''}` : `<b>${K.esc(p.name)}</b> is a baby and can’t go down a level, so it lost all its growth.`}</p>`;

// ---- the rules -----------------------------------------------------------------------------------
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
export function rulesBox(look) {
  if (busy) return; const must = !look && S.vip.read !== today(); ticks = new Set(); K.ui.lock = false;
  K.modal(`<div class="viprules"><h2>The rules of VIP Island</h2><p>${must ? 'Read every rule and tap it.' : look ? '' : 'You know them. Read them again anyway.'} <b>Break even one, and you are banned for a week and your leading pet goes down a level.</b></p><ol>${RULES.map((r, i) => `<li>${must ? `<button data-do="vipTick:${i}" aria-pressed="false"><i></i><span>${r.t}</span></button>` : `<div><i>${i + 1}</i><span>${r.t}</span></div>`}</li>`).join('')}</ol><div class="row">${look ? '<button class="btn" data-do="closeModal">Close</button>' : `<button class="btn alt" data-do="vipLeave">Back to town</button><button class="btn leaf" data-do="vipAgree" ${must ? 'disabled' : ''}>I promise${must ? ` (0 of ${RULES.length})` : ''}</button>`}</div></div>`);
  if (!look) K.ui.lock = true; $('#modal .box').scrollTop = 0; $('#modal').scrollTop = 0;
}
const guard = (id, text) => { if (warned[id]) return; warned[id] = true; K.say(text, 'big'); sfx('no'); app.shake = 0.4; };
// called all the time while you are on the island
export function vipTick(dt, isle) {
  if (busy || app.act || app.frozen) return;
  if (!agreed) { if ($('#modal').hidden) rulesBox(); return; }
  if (!mayCome(pet())) { agreed = false; busy = true; K.closePanel(true); app.goTo('town').then(() => { busy = false; K.modal('<h2>Time is up</h2><p>Your ticket has run out, so the boat took you back to town. You did nothing wrong.</p><div class="row"><button class="btn" data-do="closeModal">OK</button></div>'); }); return; }
  const k = app.keys, run = k.run && (k.up || k.down || k.left || k.right), grass = isle.onLawn(app.pet.root.position), bare = !Object.keys(pet().wear).length;
  if (run) { used.run += dt; guard('run', 'Guard: No running! Walk!'); } else warned.run = false;
  if (grass) { used.lawn += dt; guard('lawn', 'Guard: Off the grass! Now!'); } else warned.lawn = false;
  if (bare) { used.bare += dt; guard('bare', 'Guard: Your pet is wearing nothing! Dress up, quickly!'); } else { warned.bare = false; used.bare = 0; }
  if (used.run > 1.4) breakRule('run'); else if (used.lawn > 2.6) breakRule('lawn'); else if (used.bare > 25) breakRule('dress');
}
// something you can do here, but shouldn't
export function tempt(id) { if (busy || app.act) return; app.target = null; app.path = null; const [t, text, yes] = TEMPT[id]; K.modal(`<h2>${t}</h2><p>${text}</p><div class="row"><button class="btn alt" data-do="closeModal">${id === 'power' || id === 'trick' ? 'Better not' : 'Walk away'}</button><button class="btn" data-do="vipDo:${id}">${yes}</button></div>`); }
async function breakRule(id, line) {
  if (busy || app.place.key !== 'isle') return; busy = true; agreed = false; const n = RULES.findIndex(r => r.id === id), p = pet(), was = p.stage; S.vip.ban = Date.now() + BAN_DAYS * 86400000; S.vip.until = 0; const low = demote(p);
  K.ui.lock = false; K.closeModal(); K.closePanel(true); app.frozen = true; app.target = null; app.path = null; if (id === 'bell') app.place.ringing = 2; sfx('no'); app.shake = 1; app.bigTitle(line || RULES[n].w, 'Banned!', `You broke rule ${n + 1}`, '#ff6a5a', 'on bad'); await app.wait(2.8); app.evoTitle(null);
  app.frozen = false; await app.goTo('town'); app.refreshPet(); app.fitPet(true); K.refreshAll(); busy = false;
  K.modal(`<h2>Banned for a week</h2><p>${RULES[n].w} That breaks rule ${n + 1}: <b>${RULES[n].t}</b></p>${fell(p, was, low)}<p>You can come back on <b>${when(S.vip.ban)}</b>.</p><div class="row"><button class="btn" data-do="closeModal">OK</button></div>`);
}
app.vipGate = vipGate; app.vipBoard = vipBoard; app.vipTempt = tempt;

// ---- the menus on the island -----------------------------------------------------------------------
const pass = () => { const l = ticketLeft(); return l ? `Your ticket is good for another <b>${span(l)}</b>.` : `You are here because <b>${K.esc(pet().name)}</b> has a legendary skin.`; };
const furnCard = k => { const f = FURN[k], own = S.furn.includes(k); return `<div class="card ${K.ui.item === k ? 'on' : ''}"><img src="${K.thumb('furn', k)}" alt=""><b>${f.name}</b><small>${FSLOTS[f.slot]} · Cozy +${f.cozy}</small>${own ? `<small class="now">${S.placed[f.slot] === k ? 'In your home' : 'Yours'}</small>` : K.buyBtn(f.price, 'buyFurn:' + k)}</div>`; };
export const VIP_ROOMS = {
  hall: () => `<p>Welcome to VIP Island. ${pass()}</p>${roomRows('isle')}<div class="col"><button class="btn wide alt" data-do="vipRules">Read the rules</button><button class="btn wide" data-do="outside">Sail back to town</button></div>`,
  dine: () => `<p>Very filling, and your pet feels loved too. The food goes into your bag.</p><div class="grid two">${Object.entries(FOODS).filter(([, f]) => f.vip).map(([k, f]) => K.foodCard(k, f)).join('')}</div>`,
  style: () => { const ids = Object.keys(WEAR).filter(k => WEAR[k].vip); return `${spot()}<p>You can buy these only here. Tap to try on.</p><div class="grid two">${ids.map(wearCard).join('')}</div>`; },
  home: () => `<p>You can buy these only here. They are put in your home at once.</p><div class="grid two">${Object.keys(FURN).filter(k => FURN[k].vip).sort((a, b) => (b === K.ui.item) - (a === K.ui.item)).map(furnCard).join('')}</div>`,
  gallery: () => { const p = pet(); return `<h3>VIP skin draw</h3>${p.stage >= 7 ? `<p>No common skins here: every draw is rare or better, and legendary is far more likely.</p>${K.drawBox(p, true)}` : `<p>Skins are for Evo pets. ${K.esc(p.name)} is not Evo yet.</p>`}<h3>The royal treatment</h3><div class="item" style="grid-template-columns:1fr auto;padding-left:14px"><span><b>Bath, massage, snack and nap</b><small>Fills every need of ${team().length ? 'your whole team' : K.esc(p.name)} at once.</small></span>${K.buyBtn(TREAT_PRICE, 'vipTreat')}</div>`; },
  palace: () => { const e = EGGS.royalegg, left = roomLeft(); return `<p>The throne, the feast and the presents belong to the palace. The egg is for sale.</p><div class="evohero" style="--pc:${e.look[1]}"><img src="${K.thumb('egg', 'royalegg')}" alt=""><h3>${e.name}</h3><div class="odds">${Object.entries(e.odds).map(([k, w]) => { const t = Object.values(e.odds).reduce((a, b) => a + b, 0); return `<div><span>${SPECIES[k].name}</span>${K.pill(k)}<b>${Math.round(w / t * 100)}%</b></div>`; }).join('')}<div><span>Radiant coat</span><i class="pill rad">Shiny</i><b>${e.radiant}%</b></div></div><button class="btn wide" data-do="vipEgg" ${S.coins >= e.price && left > 0 && !S.egg ? '' : 'disabled'}>${S.egg ? 'Hatch your other egg first' : left > 0 ? `Buy for ${K.price(coins(e.price))}` : 'Your home is full'}</button></div>`; },
};
export const VIP_DO = {
  vipFree: then => { if (ticketLeft() || banLeft() || !(S.vip.free > 0)) return; S.vip.free--; S.vip.until = Date.now() + VIP_HOURS * 3600000; save(); sfx('buy'); K.hud(); if (then === 'sail') sail(); else vipGate(); },
  vipTicket: () => { if (ticketLeft() || banLeft() || !spend(VIP_PRICE)) return; S.vip.until = Date.now() + VIP_HOURS * 3600000; save(); sfx('buy'); K.hud(); vipGate(); },
  vipSail: () => sail(), vipSneak: () => { if (!ticketLeft() && !legends().length) sneak(); }, vipDress: () => { K.closeModal(); K.openTab('dress'); },
  vipTick: i => { const b = $(`#modal [data-do="vipTick:${i}"]`), ok = $('#modal [data-do="vipAgree"]'); if (!b || ticks.has(i)) return; ticks.add(i); b.setAttribute('aria-pressed', 'true'); sfx('tap'); const all = ticks.size === RULES.length; ok.textContent = all ? 'I promise' : `I promise (${ticks.size} of ${RULES.length})`; ok.disabled = !all; },
  vipAgree: () => { if (S.vip.read !== today() && ticks.size < RULES.length) return; S.vip.read = today(); save(); K.ui.lock = false; K.closeModal(); agreed = true; sfx('star'); K.say('Welcome to VIP Island!', 'goal'); },
  vipLeave: () => { K.ui.lock = false; K.closeModal(); app.goTo('town'); }, vipRules: () => { K.closePanel(true); rulesBox(true); },
  vipDo: id => { K.closeModal(); if (TEMPT[id]) breakRule(id, TEMPT[id][3]); },
  vipTreat: () => { const l = [pet(), ...team()]; if (app.act || l.every(p => Object.keys(NEEDS).every(k => p.needs[k] >= 97))) { K.say('Everybody feels perfect already.'); return; } if (!spend(TREAT_PRICE)) return; for (const p of l) for (const k in NEEDS) p.needs[k] = 100; save(); app.pet.joy = 2; app.pet.mud = 0; app.fx.burst('heart', app.pet.headPos(), 24, { vy: 1.4 }); app.fx.burst('spark', app.pet.headPos(), 18, { vy: 1.6 }); sfx('star'); K.say('Clean, full, rested and loved!', 'goal'); K.refreshAll(); },
  vipEgg: () => { const e = EGGS.royalegg; if (app.place.key !== 'isle' || S.egg || roomLeft() <= 0 || !spend(e.price)) return; S.egg = rollEgg('royalegg'); save(); sfx('buy'); K.say('Your Royal Egg is waiting in the School’s hatchery.', 'goal'); K.refreshAll(); },
};
