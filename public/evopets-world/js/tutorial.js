// The tutorial. It can be played again at any time, as a whole or one chapter at a time.
//
// How it keeps up with the game:
//   - Steps about places, rooms, jobs, tricks, baths, eggs and so on are made from the lists in data.js. Their ids contain
//     what is in those lists, so when something is added the step counts as new again.
//   - Every other step is written below. A new step (a new id) counts as new for everyone.
//   - If updates.json has a newer version than COVERS, its notes turn into steps by themselves.
// So when you add content, add a step here too if it needs explaining, and raise COVERS to the new version number.
import { app } from './app.js';
import { S, pet, save, earn } from './state.js';
import { PLACES, BUILDS, JOBS, TRICKS, BATHS, NOTES, EGGS, WEAR, FOODS, FURN, SPECIES, SKILLS, HOMES, HOME_ORDER, WALLS, PAPERS, LEVELS, FOLK } from './data.js';
import { BRIDGE, HOOD } from './land.js';
import { sfx } from './audio.js';
import { esc } from './thumbs.js';
import { XMAS } from './winter.js';
import { WEAPONS, SHIELDS, LADDER, POWERS, TAKE } from './battle.js';
import { ALL_SKINS } from './skins.js';
import { VIP_PRICE, RULES } from './viprules.js';

export const COVERS = 7;
const $ = s => document.querySelector(s), num = o => Object.keys(o).length, list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`), low = s => s[0].toLowerCase() + s.slice(1);
const town = async (x, z, yaw = 0) => { if (app.place !== app.town) await app.goTo('town'); const p = app.pet.root.position; p.set(x, 0, z); app.town.collide(p); app.target = null; app.path = null; app.pet.face(yaw + Math.PI); app.view.yaw = app.view.cy = yaw; app.snapView(); }, at = id => async () => { const s = app.town.spots[id]; if (s) await town(s.door.x + Math.sin(s.yaw) * 2, s.door.z + Math.cos(s.yaw) * 2, s.yaw); }, inside = (k, room) => async () => { await app.goTo(k, room); };
const T = (id, t, x, o = {}) => ({ id, t, x, ...o }), tab = (id, name, t, x, o) => T(id, t, x, { tab: name, ...o });
const vips = o => Object.values(o).filter(x => x.vip).length, plain = o => num(o) - vips(o);
const rooms = k => Object.entries(BUILDS[k]).filter(([r]) => r !== 'hall'), M = () => ('ontouchstart' in window ? 'Tap' : 'Click');

let more = []; // from updates.json, when it is ahead of this file
export const chapters = () => [
  ['basics', 'First steps', [
    T('hello', 'Welcome to EvoPets:World!', `This is ${esc(pet().name)}. Look after your pet, earn coins, and raise it all the way to Evo. Use Next and Back, or stop whenever you like.`, { close: 1 }),
    T('walk2', 'Walk around', 'ontouchstart' in window && !matchMedia('(pointer: fine)').matches ? 'Tap the ground and your pet walks there. Try it now.' : 'Press <b>W</b> to walk forward, <b>S</b> back, <b>A</b> left and <b>D</b> right. Hold <b>Shift</b> as well to run. You can also click the ground. Try it now.', { close: 1, base: () => app.pet.root.position.clone(), done: b => app.pet.root.position.distanceTo(b) > 2.5, go: () => (app.place.walk ? null : app.goTo('town')) }),
    T('look', 'Look around', 'Drag across the screen to look around, and scroll or pinch to zoom. Try it now. The Reset view button puts it back.', { close: 1, base: () => [app.view.yaw, app.view.zoom, app.view.pitch], done: b => Math.abs(app.view.yaw - b[0]) > 0.4 || Math.abs(app.view.zoom - b[1]) > 0.12 || Math.abs(app.view.pitch - b[2]) > 0.2 }),
    T('needs', 'Needs', 'Your pet gets hungry, mucky and sleepy. Open Needs.', { close: 1, at: '#tabs [data-do="tab:needs"]', done: () => app.menu === 'needs' }),
    tab('needs3', 'needs', 'Fill them up', 'Each bar shows how full a need is. Fill a need to earn coins. The lower it was, the more you earn.', { at: '#pBody .need' }),
    T('cuddle', 'Cuddles', 'Cuddles fill Love. Use the Cuddle button, then stroke your pet with your finger or mouse.', { close: 1, at: '#actions [data-do=cuddle]', base: () => S.stats.cuddles || 0, done: b => (S.stats.cuddles || 0) > b }),
    T('goal', 'Goals', 'Your next goal is always up here. Goals pay coins, and lead you through the game.', { close: 1, at: '#goal' }),
    T('coins', 'Coins', 'Your coins. You earn them by caring, learning, working, showing tricks and trading.', { close: 1, at: '#purse' }),
    T('save', 'Saving', 'The game saves by itself in this browser. An account keeps it safe, and opens it on other devices.', { close: 1, at: '#me' }),
  ]],
  ['care', 'Food, baths and sleep', [
    T('food:' + num(FOODS), 'Food', `There are ${plain(FOODS)} foods. The Supermarket and Pizza Shop sell them, and you can bake cookies in the Cafe kitchen.`, { go: at('market') }),
    tab('fav', 'needs', 'Favorite food', 'Every pet has a secret favorite that its kind of animal really eats. It can change as your pet grows. Each day your pet also craves something, which pays double the first time.', { sub: 'food', at: '.crave' }),
    tab('bath', 'needs', 'Baths', 'Wash your pet at home, or go to the Salon & Spa for a real treat.', { sub: 'bath' }),
    tab('weather', 'needs', 'Weather', 'Outdoors, the weather matters. Rain makes your pet mucky, snow makes it hungry and hail makes it want a cuddle. The right clothes protect it, but warm clothes are too hot on a sunny day.'),
    tab('sleep', 'needs', 'Sleep', 'Sleep at home, or take a nap in the School’s resting room. Catch fireflies to sleep faster.', { at: '#pBody .need:nth-of-type(3)' }),
  ]],
  ['world', 'Getting around', [
    T('map', 'The map', 'Open the map. You can go straight to any place from there.', { close: 1, at: '#tabs [data-do="tab:map"]', done: () => app.menu === 'map' }),
    tab('map3', 'map', 'Two maps', 'The first map is the town. A round square is in the middle, and the shops stand along the ring road around it. The second is the neighborhood, with everyone’s houses. Green dots are other players.', { at: '.map.town' }),
    ...Object.entries(PLACES).filter(([, p]) => p.ang != null).map(([k, p]) => T(`place:${k}:${BUILDS[k] ? rooms(k).map(r => r[0]).join() : ''}`, p.name, BUILDS[k] ? `You can walk inside. Rooms: ${list(rooms(k).map(([, r]) => `<b>${r.name}</b>`))}.` : `${p.hello || 'Walk up to the door to go in.'}`, { go: at(k) })),
    T('signs2', 'Signs', 'Eight streets leave the town square, and each has a sign that says where it goes. This board points the way to every place.', { go: () => town(-8.6, -0.6, 0.45) }),
    ...(XMAS ? [T('advent2', 'The advent calendar', 'Come back every day in December and open a door. Some hide accessories and furniture that no shop sells, and one Sunday hides a free ticket to VIP Island. If you miss a day, you can open one missed door a day.', { go: at('advent') })] : []),
    T('bridge', 'The bridge', 'This bridge leads to the neighborhood island. Walk over it, or use the map.', { go: () => town(BRIDGE.a - 8, BRIDGE.z, -Math.PI / 2) }),
    T('hood:' + FOLK.length, 'The neighborhood', `You, ${FOLK.length} townsfolk and other players live here. Walk up to any door to visit.`, { go: () => town(BRIDGE.b + 16, HOOD.z, -Math.PI / 2) }),
    T('myhome', 'Your house', 'This one is yours. Go inside to see your furniture and your other pets.', { go: at('home') }),
    T('posttrade', 'The Trading Post', 'Swap pets, outfits, food, furniture and coins here.', { go: at('trade') }),
    T('box2', 'The suggestion box', 'Leave a suggestion or a complaint here. Everyone can read them on the board and say “me too”, and the developer answers and comments. You can also send one only the developer sees.', { go: at('suggest') }),
  ]],
  ['money', 'Earning coins', [
    T('jobs:' + Object.keys(JOBS).join(), 'Jobs', `There are ${num(JOBS)} jobs, and each one plays differently: ${list(Object.values(JOBS).map(j => low(j.name)))}. You move up in rank as you work.`, { go: at('cafe') }),
    T('class:' + Object.keys(SKILLS).join(), 'Classes', `The School’s learning room has ${num(SKILLS)} classes: ${list(Object.values(SKILLS).map(s => s.title))}. They pay coins and build skills.`, { go: inside('school', 'learning') }),
    T('bonus', 'Earning more', 'Rare pets, Evo pets, a cozy home, a nice perfume and pets in your team all make you earn more.'),
  ]],
  ['pets', 'Eggs, pets and teams', [
    T('eggs:' + num(EGGS), 'Eggs', `The School’s hatchery has ${Object.values(EGGS).filter(e => !e.vip).length} kinds of egg. Better eggs hold rarer animals. There are ${num(SPECIES)} kinds in all.`, { go: inside('school', 'hatchery') }),
    T('hatch', 'Hatching', 'Your egg waits in the nest. Tap it or stroke it to warm it up until it hatches.'),
    T('keeper', 'Keeping eggs warm', 'As egg keeper, tap a nest when its marker gets low. A nest that needs you flashes, so there is no need to rush.'),
    tab('team', 'me', 'Your team', 'Take several pets out together. They follow you, grow with you, and add to what you earn. Pick who leads here.', { at: '.spaces' }),
  ]],
  ['grow', 'Growing up and powers', [
    tab('levels:' + LEVELS.length, 'evolve', 'Levels', `Pets grow through ${LEVELS.length} levels: ${LEVELS.map((l, i) => app.lvPill ? app.lvPill(i + 1) : l).join(' ')}. Each has its own color, which everyone sees on name tags.`, { at: '.evoline' }),
    tab('evolve2', 'evolve', 'Evolving', 'Evolving takes growth and coins. From Pre-teen on, your pet also has to know tricks, and for the last two levels every need has to be well filled. This page shows what is missing.'),
    tab('skins:' + ALL_SKINS, 'evolve', 'Evo skins', `At Evo, your pet becomes a big mystery breed in one of many colors. The skin draw finds it more skins: real ones, and mystery skins that glow or move. Every animal has its own, ${ALL_SKINS} in all. The first draw is free.`, { at: '#skins' }),
    T('power2', 'Powers', 'Every pet gets a power when it becomes an Evo. Use the Power button, or press Q. Many powers fill a need and keep it full for 5 minutes. Evo pets in your team have their own buttons on the right, so they can use their powers without leading.', { close: 1, at: '#actions [data-do=power]' }),
    T('tricks:' + Object.keys(TRICKS).join(), 'Tricks', `Teach ${num(TRICKS)} tricks in the trick hall: ${list(Object.values(TRICKS).map(t => low(t.name)))}. They make the aura sparkle.`, { go: inside('school', 'tricks') }),
  ]],
  ['battle', 'The Arena', [
    T('arena', 'Battles', 'Pets battle here for trophies and coins. Nobody gets hurt: a pet that loses just sits down, dizzy.', { go: inside('arena') }),
    tab('battle1', 'shop', 'How to battle', `Run around the ring with ${'ontouchstart' in window && !matchMedia('(pointer: fine)').matches ? 'the round stick on the left. The buttons on the right are your attack, your shield and your powers' : '<b>W A S D</b> or the arrow keys. <b>Space</b> or a click attacks, <b>Shift</b> holds up your shield, and <b>1</b> to <b>4</b> are your powers'}. Step out of the red circles before they go off.`, { go: inside('arena'), at: '.rules' }),
    tab('arena3:' + LADDER.length, 'shop', 'Who to battle', `There are ${LADDER.length} challengers, each better than the last. You can also find another player, or use Battle when you meet one in town. They can say no, and so can you.`, { go: inside('arena'), at: '[data-do=duelFind], .foe' }),
    T('arms:' + num(WEAPONS) + ':' + num(SHIELDS), 'The Weapon Store', `It sells ${num(WEAPONS)} weapons and ${num(SHIELDS)} shields. Weapons make your hits stronger, and shields make theirs weaker.`, { go: inside('weapon') }),
    tab('train:' + (POWERS.length - 1), 'shop', 'The Power Room', `There are ${POWERS.length - 1} powers for battles, such as ${list(POWERS.slice(1, 4).map(w => `<b>${w.name}</b>`))}. Nobody can buy them: a pet learns each one from Master Hoot, in two to four short lessons in the ring. Some powers are not for every kind of animal.`, { go: inside('arena', 'powers') }),
    tab('train2', 'shop', 'Taking powers along', `Every pet has its own powers, and takes up to ${TAKE} into a battle. You can use a power again after it has rested.`, { go: inside('arena', 'powers'), at: '.armkit' }),
  ]],
  ['vip', 'VIP Island', [
    T('vip1', 'The VIP Harbor', 'The golden boat sails from here to VIP Island. The sign says what you need to get in.', { go: at('vip') }),
    T('vip2', 'Getting in', `Buy a ticket for one day (${VIP_PRICE.toLocaleString('en')} coins), and all your pets can come. Or take an Evo pet with a legendary skin. Then only pets like that can come, and the others stay in your house.`, { go: at('vip') }),
    T('vip6', 'The boat', 'Anyone can try to board the boat. Read the sign at the ticket booth first, so that you know what happens to a pet without a ticket!', { go: at('vip') }),
    T('vip4:' + RULES.length, 'The rules', `VIP Island has ${RULES.length} rules, and you read them all when you arrive. Break even one, and you are banned for a week and your leading pet goes down one level.`, { go: at('vip') }),
    T('vip5:' + [FOODS, WEAR, FURN].map(vips).join(), 'What is there', `${vips(FOODS)} foods, ${vips(WEAR)} accessories and ${vips(FURN)} pieces of furniture that you can get nowhere else, the Royal Egg, and a skin draw where legendary skins are far more likely.`, { go: at('vip') }),
  ]],
  ['style', 'Style and the spa', [
    T('wear:' + num(WEAR), 'Accessories', `The Accessory Shop has ${plain(WEAR)} things to wear. The rare stands in front change every 10 minutes.`, { go: inside('acc') }),
    tab('gear', 'dress', 'What accessories do', 'Accessories are not only for looks. Each one says what it does: it may keep off the rain, keep your pet warm, make it faster, or earn more coins.'),
    T('dye', 'Dye and outfits', 'In the style studio you can dye what you own and save whole outfits. Then walk the runway for coins.', { go: inside('acc', 'studio') }),
    T('salon', 'A new look', 'In the styling studio, change fur, markings, hair and eyes.', { go: inside('salon', 'style') }),
    T('baths:' + Object.keys(BATHS).join(), 'The bath house', `Each bath is its own little game: ${list(Object.values(BATHS).map(b => low(b.name)))}.`, { go: inside('salon', 'bath') }),
    T('perfume:' + num(NOTES), 'Perfume', `Mix three of ${num(NOTES)} notes into your own scent. It floats around your pet and helps you earn.`, { go: inside('salon', 'perfume') }),
  ]],
  ['house', 'Your home', [
    T('homes:' + HOMES.length, 'Better homes', `There are ${HOMES.length} homes, up to the ${low(HOMES[HOME_ORDER[HOME_ORDER.length - 1]].name)}. A better home makes every need pay more and has room for more pets.`, { go: inside('furn', 'homes') }),
    tab('moveback', 'shop', 'Moving', 'You keep every home you buy. Move back into an old one whenever you like, as long as all your pets fit in it. Moving is free.', { go: inside('furn', 'homes') }),
    T('paint:' + (WALLS.length + PAPERS.length), 'The paint shop', `Choose from ${WALLS.length - 1} paints and ${PAPERS.length - 1} wallpapers, and change floors, trim and the outside too.`, { go: inside('furn', 'paint') }),
    T('furn', 'Furniture', 'Beds, baths, lamps and toys make home cozier. Put them in place from My home.', { go: inside('furn', 'goods') }),
  ]],
  ['trade', 'Trading', [
    tab('tr1', 'trade', 'The Trading Post', 'Townsfolk have new swaps every day. Players’ offers are under Players.', { set: ui => { ui.tr = 'npc'; } }),
    tab('tr5', 'trade', 'Pet levels', 'Every pet in a trade shows its level, so you know what you get. A pet from the townsfolk has a different level from the one you give. When you ask for a pet in your own offer, you can choose the lowest level you want.', { set: ui => { ui.tr = 'npc'; }, at: '.swap2' }),
    tab('tr2', 'trade', 'Make an offer', 'Put up to six things on each side: pets, accessories, food, furniture, and any number of coins you type in.', { set: ui => { ui.tr = 'new'; ui.offer = null; }, at: '.basket' }),
    tab('tr3', 'trade', 'Who sees it', 'Townsfolk and other players both see your offer. They can take it, comment on it, or suggest something else. You say yes or no under My offers.', { set: ui => { ui.tr = 'mine'; } }),
    tab('tr4', 'trade', 'Other players’ offers', 'Not quite what you want? Use Another idea to offer something else, or leave a comment.', { set: ui => { ui.tr = 'players'; } }),
  ]],
  ['friends', 'Other players', [
    T('online', 'Who is here', 'This shows how many players are here now. Open it to join the Town Square.', { close: 1, at: '#online' }),
    tab('friends', 'friends', 'The Town Square', 'Once you join, you see other players where they really are. Visit their houses, pat their pets, send gifts and trade. There is no chat, and you can hide where you are.'),
  ]],
  ['more', 'Accounts and help', [
    tab('acct', 'me', 'Your account', 'Make an account with a user name and a password. No email needed. Write down the recovery code!', { at: '.acct' }),
    tab('help', 'help', 'Help', 'Come back here to play any part of the tutorial again, or to send a suggestion. The ? button opens it.', { at: '.tutlist' }),
    T('updates', 'Updates', 'When there is a new version, a message tells you what is new and asks you to reload. New things are added to this tutorial too.', { close: 1 }),
  ]],
  ...(more.length ? [['news', 'New in the game', more]] : []),
];
// notes of versions this file does not know yet
export function learnUpdates(updates) { more = updates.filter(u => u.v > COVERS).flatMap(u => u.notes.map((n, i) => T(`upd:${u.v}:${i}`, u.title || 'New', esc(n), { close: 1 }))); }
const all = () => chapters().flatMap(c => c[2]);
// new: steps that turned up in a chapter this player had finished (or anywhere, once they had finished it all)
export const freshSteps = () => chapters().filter(c => S.tut.paid[c[0]] || S.tut.all || (c[0] === 'news' && S.tut.n)).flatMap(c => c[2]).filter(s => !S.tut.done[s.id]);
export const newCount = () => freshSteps().length;

// ---- playing it -------------------------------------------------------------------------------------
let run = null, K = null, box = null, ring = null;
export const tutorial = { get on() { return !!run; } };
function dom() { if (box) return; box = document.createElement('div'); box.id = 'tut'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite'); ring = document.createElement('div'); ring.id = 'tutring'; document.body.append(ring, box); box.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || !run) return; sfx('tap'); ({ next: () => step(1), back: () => step(-1), stop: () => stop() })[b.dataset.t](); }); setInterval(tick, 140); }
export function play(steps, title, ch) { if (!steps.length || app.act) return; dom(); K.closeModal(); run = { steps, i: -1, title, ch, busy: false, base: null }; S.tut.n = (S.tut.n || 0) + 1; document.body.classList.add('tutoring'); step(1); }
export const playAll = () => play(all(), 'Tutorial', 'all'), playNew = () => play(freshSteps(), 'What’s new', 'new'), playChapter = id => { const c = chapters().find(x => x[0] === id); if (c) play(c[2], c[1], id); };
async function step(d) {
  if (!run || run.busy) return; const r = run, cur = r.steps[r.i]; if (cur && d > 0) S.tut.done[cur.id] = 1; const n = r.i + d; if (n < 0) return; if (n >= r.steps.length) return finish();
  r.busy = true; r.i = n; r.ok = false; const s = r.steps[n]; show(s, true); try { if (s.close || (!s.tab && app.menu)) K.closePanel(true); if (s.go) await s.go(); if (run !== r) return; if (s.tab) { if (s.set) s.set(K.ui); K.ui.sub = s.sub || null; K.openTab(s.tab, true); K.render(true); } } catch { /* carry on with the words alone */ }
  r.base = s.base ? s.base() : null; r.t = performance.now(); r.busy = false; show(s); save(); const el = s.at && $(s.at); if (el && el.closest('#pBody')) el.scrollIntoView({ block: 'center' });
}
function show(s, wait) { const r = run; box.className = ''; box.innerHTML = `<div class="tt"><small>${esc(r.title)} · ${r.i + 1} of ${r.steps.length}</small><button class="x" data-t="stop" aria-label="Stop the tutorial">×</button></div><h3>${s.t}</h3><p>${s.x}</p><div class="bar"><i style="width:${(r.i + 1) / r.steps.length * 100}%"></i></div><div class="row"><button class="btn alt sm" data-t="back" ${r.i ? '' : 'disabled'}>Back</button><button class="btn sm" data-t="next" ${wait ? 'disabled' : ''}>${r.i === r.steps.length - 1 ? 'Finish' : s.done && !r.ok ? 'Skip' : 'Next'}</button></div>`; place(s); }
function place(s) {
  if (!run) return; const el = s.at && [...document.querySelectorAll(s.at)].find(e => e.offsetParent !== null || e.getClientRects().length), b = el && el.getBoundingClientRect(), seen = b && b.width > 4 && b.bottom > 0 && b.top < innerHeight; ring.hidden = !seen || document.body.classList.contains('acting'); if (seen) Object.assign(ring.style, { left: b.left - 6 + 'px', top: b.top - 6 + 'px', width: b.width + 12 + 'px', height: b.height + 12 + 'px' });
  const phone = innerWidth <= 760, open = document.body.classList.contains('open'), up = phone ? open || (seen && b.top + b.height / 2 > innerHeight * 0.5) : seen && b.top + b.height / 2 > innerHeight * 0.55; box.classList.toggle('up', !!up); box.classList.toggle('beside', open && !phone);
}
function tick() { if (!run) return; const s = run.steps[run.i]; if (!s) return; box.hidden = document.body.classList.contains('acting') || app.frozen && !$('#modal').hidden; place(s); if (s.done && !run.ok && !run.busy && performance.now() - run.t > 350) { let ok = false; try { ok = s.done(run.base); } catch { ok = false; } if (ok) { run.ok = true; sfx('star'); box.classList.add('yay'); const r = run, i = r.i; setTimeout(() => { if (run === r && r.i === i) step(1); }, app.act ? 2600 : 900); } } }
function close() { run = null; box.hidden = true; ring.hidden = true; box.innerHTML = ''; document.body.classList.remove('tutoring'); K.refreshAll(); }
function stop() { save(); close(); K.say('You can go on with the tutorial any time: press the ? button.'); }
function finish() {
  const r = run, pays = chapters().filter(c => !S.tut.paid[c[0]] && c[2].every(s => S.tut.done[s.id])); K.closePanel(true); close(); if (r.ch === 'all') S.tut.all = 1; let n = 0; for (const c of pays) { S.tut.paid[c[0]] = 1; n += 25; } if (n) earn(n, 'tutorial'); save(); sfx('goal'); K.say(n ? `${r.ch === 'all' ? 'Tutorial' : `“${r.title}”`} finished! +${n} coins` : 'Finished! Play it again any time.', 'goal');
}
addEventListener('keydown', e => { if (run && e.key === 'Escape') stop(); });

// ---- in the Help menu ------------------------------------------------------------------------------------
export function tutorialPanel(kit) {
  K = kit; const n = newCount(), cs = chapters();
  return `<h3>Tutorial</h3>${n ? `<button class="btn wide" data-do="tutNew">See what’s new (${n})</button>` : ''}<button class="btn wide ${n ? 'alt' : 'leaf'}" style="margin-top:8px" data-do="tutAll">${S.tut.n ? 'Play it all again' : 'Play the tutorial'}</button><div class="tutlist">${cs.map(([id, name, l]) => { const d = l.filter(s => S.tut.done[s.id]).length, nw = d < l.length && (S.tut.paid[id] || S.tut.all); return `<button data-do="tutCh:${id}"><span><b>${name}</b><small>${d} of ${l.length} steps done</small></span>${nw ? '<i class="lv" style="--lc:#ffd24a">New</i>' : d === l.length ? '<i class="lv" style="--lc:#7fcf6a">Done</i>' : ''}</button>`; }).join('')}</div>`;
}
export const TUT_DO = { tutAll: () => { K.closePanel(true); playAll(); }, tutNew: () => { K.closePanel(true); K.closeModal(); playNew(); }, tutCh: id => { K.closePanel(true); playChapter(id); } };
export const initTutorial = kit => { K = kit; };
