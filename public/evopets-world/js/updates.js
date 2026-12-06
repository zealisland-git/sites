// Tells players when a newer version of the game is out, and what is new. The list is in updates.json (newest first).
import { app } from './app.js';
import { S, save } from './state.js';
import { acct, push } from './account.js';
import { modal, closeModal } from './ui.js';
import { learnUpdates, newCount, playNew } from './tutorial.js';
import { esc } from './thumbs.js';
import { sfx } from './audio.js';
import { XMAS, holiday } from './winter.js';

const FILE = new URL('../updates.json', import.meta.url), $ = s => document.querySelector(s);
let mine = 0, list = [], asked = 0, waiting = false;
async function read() {
  const r = await fetch(FILE, { cache: 'no-store' }); if (!r.ok) throw new Error('no list'); const j = await r.json();
  return (Array.isArray(j.updates) ? j.updates : []).filter(u => u && Number.isInteger(u.v) && Array.isArray(u.notes)).sort((a, b) => b.v - a.v);
}
const notes = l => l.slice(0, 3).map(u => `<h3>${esc(u.title || 'Update')}${u.date ? ` <small class="dim">${esc(u.date)}</small>` : ''}</h3><ul class="news">${u.notes.slice(0, 12).map(n => `<li>${esc(n)}</li>`).join('')}</ul>`).join('');
// wait for a quiet moment: not in a game, a menu pop-up or a doorway
function when(f) { if (waiting) return; waiting = true; const t = setInterval(() => { if (app.act || app.frozen || !$('#modal').hidden || document.hidden || document.body.classList.contains('booting')) return; clearInterval(t); waiting = false; f(); }, 700); }
async function reload() { if (list.length) S.ver = list[0].v; for (const b of document.querySelectorAll('#modal button')) b.disabled = true; save(); try { if (acct.me && !acct.clash) await Promise.race([push({ loud: true }), new Promise(r => setTimeout(r, 4000))]); } catch { /* the save in this browser is enough */ } location.reload(); }
function chip() { let b = $('#newver'); if (!b) { b = document.createElement('button'); b.id = 'newver'; b.textContent = 'Update ready · Reload'; b.onclick = () => ask(); $('#hud').append(b); } }
function ask() {
  const fresh = list.filter(u => u.v > mine); if (!fresh.length) return; asked = Date.now(); chip(); sfx('goal');
  modal(`<h2>The game was updated!</h2><p>Reload the page to get the new version. Your game is saved first.</p><div class="newslist">${notes(fresh)}</div><div class="row"><button class="btn" id="updGo">Reload now</button><button class="btn alt" id="updLater">Later</button></div>`);
  $('#updGo').onclick = reload; $('#updLater').onclick = () => closeModal();
}
function whatsNew() { const fresh = list.filter(u => u.v > S.ver); if (!fresh.length) return; S.ver = mine; save(); sfx('goal'); modal(`<h2>What’s new</h2><div class="newslist">${notes(fresh)}</div><div class="row"><button class="btn" id="updOk">Let’s play</button>${newCount() ? '<button class="btn alt" id="updTut">Show me in the tutorial</button>' : ''}</div>`); $('#updOk').onclick = () => closeModal(); if ($('#updTut')) $('#updTut').onclick = () => { closeModal(); playNew(); }; }
// a page that is left open on the day the holidays start or end still shows the town from before
function season() { if (holiday().on === XMAS || Date.now() - asked < 10 * 60000) return; when(() => { asked = Date.now(); sfx('goal'); modal(`<h2>${XMAS ? 'The holidays are over' : 'It’s Christmas time!'}</h2><p>Reload the page to see the town ${XMAS ? 'without its Christmas decorations. You keep all your clothes' : 'with its Christmas decorations'}. Your game is saved first.</p><div class="row"><button class="btn" id="updGo">Reload now</button><button class="btn alt" id="updLater">Later</button></div>`); $('#updGo').onclick = reload; $('#updLater').onclick = () => closeModal(); }); }
async function check() {
  if (document.hidden) return; season(); let l; try { l = await read(); } catch { return; } if (!l.length) return; list = l; learnUpdates(l);
  if (!mine) { mine = l[0].v; if (S.pets.length && S.ver < mine) when(whatsNew); else if (S.ver < mine) { S.ver = mine; if (S.pets.length) save(); } return; }
  if (l[0].v > mine && Date.now() - asked > 10 * 60000) when(ask);
}
export function startUpdates() { check(); setInterval(check, 90000); document.addEventListener('visibilitychange', check); addEventListener('focus', check); }
export const updatesDebug = { check, set: v => { mine = v; asked = 0; } };
