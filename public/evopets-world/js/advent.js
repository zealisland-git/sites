// The advent calendar in the town square: 25 doors, one for each day until Christmas. No server: it goes by the player's own calendar.
import { S, save, earn, pet } from './state.js';
import { WEAR, FURN, FOODS, SUPPLIES, RARITY } from './data.js';
import { holiday, forecast } from './winter.js';
import { app } from './app.js';

const DOORS = 25;
// what is behind each door. Accessories and furniture from here can't be bought anywhere
const GIFTS = [null,
  { coins: 60 }, { food: { candycane: 3 } }, { sup: { bomb: 2 } }, { wear: 'elfhat' }, { coins: 80 },
  { food: { ginger: 4 } }, { coins: 100 }, { wear: 'rednose' }, { food: { mincepie: 3 } }, { coins: 120, food: { candycane: 2 } },
  { food: { chestnuts: 4 } }, { furn: 'stockings' }, { coins: 130 }, { sup: { soap: 2, bomb: 2 } }, { wear: 'candytail' },
  { coins: 150 }, { food: { wintersoup: 2, clementine: 3 } }, { wear: 'twinkle' }, { coins: 170 }, { furn: 'snowglobe' },
  { coins: 200 }, { wear: 'snowcape' }, { coins: 150, food: { mincepie: 3 } }, { wear: 'treehat', coins: 100 }, { wear: 'northstar', coins: 500 }];

// one Sunday door also hides a free ticket to VIP Island: the Sunday from December 14 to 20
export const ticketDoor = (y = S.adv.y || holiday().y) => { for (let d = 14; d < 21; d++) if (!new Date(y, 11, d).getDay()) return d; return 20; };
const stamp = () => { const d = new Date(Date.now()); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const A = () => { const h = holiday(); if (h.on && S.adv.y !== h.y) S.adv = { y: h.y, got: [], x: 0 }; return S.adv; };
export const today = () => { const h = holiday(); return h.on ? h.day : 0; };
export const opened = () => A().got;
export const missed = () => { const t = today(), a = A(); return Array.from({ length: Math.min(DOORS, t - 1) }, (_, i) => i + 1).filter(n => !a.got.includes(n)); };
const spare = () => A().x !== stamp(); // one missed door a day
export const canOpen = n => { const t = today(); return !!t && n >= 1 && n <= DOORS && !A().got.includes(n) && (n === t || (n < t && spare())); };
// the door to point out: today's, or one that was missed
export const ready = () => { const t = today(); if (!t) return 0; if (canOpen(t)) return t; const m = missed(); return m.length && spare() ? m[0] : 0; };

function open(n) {
  if (!canOpen(n)) return null; const g = GIFTS[n], a = A(), out = []; a.got.push(n); if (n !== today()) a.x = stamp(); let coins = g.coins || 0;
  for (const [k, c] of Object.entries(g.food || {})) { S.pantry[k] = (S.pantry[k] || 0) + c; out.push(['food', k, `${c} × ${FOODS[k].name.toLowerCase()}`]); }
  for (const [k, c] of Object.entries(g.sup || {})) { S.supplies[k] = (S.supplies[k] || 0) + c; out.push(['food', k, `${c} × ${SUPPLIES[k].name.toLowerCase()}`]); }
  if (g.wear) { if (S.wear.includes(g.wear)) coins += 150; else { S.wear.push(g.wear); out.push(['wear', g.wear, WEAR[g.wear].name]); } }
  if (g.furn) { if (S.furn.includes(g.furn)) coins += 150; else { S.furn.push(g.furn); out.push(['furn', g.furn, FURN[g.furn].name]); } }
  if (n === ticketDoor()) S.vip.free = Math.min(9, (S.vip.free || 0) + 1);
  if (coins) earn(coins, 'advent'); save(); return { coins, out, ticket: n === ticketDoor(), wear: g.wear && out.some(o => o[0] === 'wear') ? g.wear : null };
}

let K = null;
const TICKET = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g transform="rotate(-12 60 60)"><path d="M10 36h100v14a10 10 0 0 0 0 20v14H10V70a10 10 0 0 0 0-20z" fill="#e0b04a" stroke="#8a6420" stroke-width="3"/><path d="M82 38v44" stroke="#8a6420" stroke-width="3" stroke-dasharray="5 5"/><text x="47" y="69" font-family="Georgia,serif" font-size="25" font-weight="700" text-anchor="middle" fill="#3a2410">VIP</text><path d="M96 51l2.800 5.800 6.400.8-4.700 4.400 1.200 6.300-5.700-3.100-5.700 3.100 1.200-6.300-4.700-4.400 6.400-.8z" fill="#fff3d0"/></g></svg>');
const pic = n => { const g = GIFTS[n]; return n === ticketDoor() ? TICKET :  g.wear ? K.thumb('wear', g.wear) : g.furn ? K.thumb('furn', g.furn) : g.food ? K.thumb('food', Object.keys(g.food)[0]) : g.sup ? K.thumb('food', Object.keys(g.sup)[0]) : ''; };
export function adventPanel(kit) {
  K = kit; const t = today(); if (!t) return '<p>The advent calendar comes back on December 1.</p>'; const got = opened(), m = missed(), left = 25 - t;
  return `<p>${left > 0 ? `<b>${left} ${left === 1 ? 'day' : 'days'} until Christmas.</b> ` : left === 0 ? '<b>Merry Christmas!</b> ' : ''}${canOpen(t) ? `Open door ${t}!` : t <= DOORS ? 'You have opened today’s door. Come back tomorrow for the next one.' : 'You can still open doors you missed until January 6.'}</p>
    <div class="advent">${Array.from({ length: DOORS }, (_, i) => { const n = i + 1, o = got.includes(n), c = canOpen(n); return `<button class="${o ? 'open' : c ? (n === t ? 'now' : 'late') : n < t ? 'miss' : ''}" data-do="door:${n}" ${c ? '' : 'disabled'} aria-label="Door ${n}${o ? ', opened' : c ? ', ready to open' : ''}">${o ? (pic(n) ? `<img src="${pic(n)}" alt="">` : `<b class="c">${GIFTS[n].coins}</b>`) : ''}<i>${n}</i></button>`; }).join('')}</div>
    ${m.length ? `<p>${m.length === 1 ? 'You missed one door.' : `You missed ${m.length} doors.`} ${spare() ? 'You can open one missed door today.' : 'You can open another missed door tomorrow.'}</p>` : ''}
    <p>Some doors hide accessories and furniture that no shop sells. Behind one Sunday door there is a free ticket to VIP Island.</p><h3>Weather</h3><p>${forecast()} It never snows every day.</p>`;
}
export const ADVENT_DO = {
  door: n => {
    const r = open(+n); if (!r) return; K.sfx('goal'); app.fx.burst('spark', app.pet.headPos(), 24, { vy: 1.8 }); app.pet.joy = 2;
    K.modal(`<h2>Door ${n}</h2><div class="gifts">${r.ticket ? `<div><img src="${TICKET}" alt=""><b>A free ticket to VIP Island!</b><small>Use it at the VIP Harbor, whenever you like. It is good for 24 hours from then.</small></div>` : ''}${r.out.map(([k, id, name]) => `<div><img src="${K.thumb(k, id)}" alt=""><b>${name}</b>${k === 'wear' ? `<i class="pill" style="--rc:${RARITY[WEAR[id].rar].color}">${RARITY[WEAR[id].rar].name}</i>${K.gearText(id)}` : ''}</div>`).join('')}</div>${r.coins ? `<div class="pay c">${r.coins}</div>` : ''}<div class="row">${r.wear ? `<button class="btn" data-do="doorWear:${r.wear}">Put it on</button>` : ''}<button class="btn ${r.wear ? 'alt' : ''}" data-do="closeModal">${r.wear ? 'Later' : 'Thank you!'}</button></div>`); K.refreshAll();
  },
  doorWear: id => { pet().wear[WEAR[id].slot] = id; app.refreshPet(); app.pet.joy = 2; save(); K.closeModal(); K.refreshAll(); },
};
