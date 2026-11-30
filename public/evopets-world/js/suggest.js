// The suggestion box: players send ideas and complaints, the developer answers yes or no.
// Who the developer is gets decided on the server, from the account that is signed in.
import { app } from './app.js';
import { S, save } from './state.js';
import { acct, onAcct } from './account.js';

const API = new URL('../../api/evopets/suggest/', import.meta.url), $ = s => document.querySelector(s);
export const box = { list: null, left: 3, dev: false, counts: {}, inbox: null, view: 'open', ok: true, text: '', kind: 'idea' };
let K = null;
async function call(path, body, key) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  try { const r = await fetch(new URL(path, API), { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify(body || {}), signal: ctl.signal }), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'The suggestion box did not answer.'), { status: r.status }); box.ok = true; return j; }
  catch (e) { if (!e.status) { box.ok = false; e.message = 'Could not reach the suggestion box. Check your connection.'; } throw e; } finally { clearTimeout(t); }
}
const key = () => { if (!/^[0-9a-f]{48}$/.test(S.sg || '')) { S.sg = [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join(''); save(); } return S.sg; };
const devKey = () => acct.me && acct.me.token;
export async function checkDev() { box.dev = false; if (!devKey()) return; try { const r = await call('dev', {}, devKey()); box.dev = !!r.dev; box.counts = r.counts || {}; if (box.dev && K) K.hud(); } catch { /* try again when the box is opened */ } }
onAcct(e => { if (e === 'in') checkDev(); if (e === 'out') { box.dev = false; box.inbox = null; } });
export async function openBox() { const jobs = [call('mine', {}, key()).then(r => { box.list = r.list; box.left = r.left; }).catch(() => {})]; if (devKey()) jobs.push(checkDev().then(() => box.dev && call('inbox', { state: box.view }, devKey()).then(r => { box.inbox = r.list; box.counts = r.counts; })).catch(() => {})); await Promise.all(jobs); if (K && K.ui.tab === 'help' && document.activeElement?.id !== 'sgText') K.render(); }
const NOTE = 'Developer will check once every week on Sunday', STATE = { open: ['Waiting', '#b4aea6'], yes: ['Yes!', '#7fcf6a'], no: ['No', '#f0695c'] }, when = t => new Date(t).toLocaleDateString('en', { month: 'short', day: 'numeric' });
const pill = s => `<i class="lv" style="--lc:${STATE[s][1]}">${STATE[s][0]}</i>`, kind = k => (k === 'complaint' ? 'Complaint' : 'Suggestion');
export function suggestPanel(kit) {
  K = kit; const e = K.esc, n = box.counts.open || 0;
  const dev = box.dev ? `<div class="devbox"><h3>Your inbox</h3><p>Only you can see this. Yes and no go to the person who wrote it.</p><div class="chips">${Object.entries({ open: 'Waiting', yes: 'Yes', no: 'No' }).map(([k, v]) => `<button class="chip" data-do="sgView:${k}" aria-pressed="${box.view === k}">${v} (${box.counts[k] || 0})</button>`).join('')}</div>${box.inbox && box.inbox.length ? box.inbox.map(x => `<div class="deal"><p><b>${kind(x.kind)}</b> <small class="dim">${when(x.created)}</small></p><p class="sgtext">${e(x.text)}</p><div class="row">${x.state === 'open' ? `<button class="btn sm leaf" data-do="sgYes:${x.id}">Yes</button><button class="btn sm berry" data-do="sgNo:${x.id}">No</button>` : `${pill(x.state)}<button class="btn alt sm" data-do="sgOpen:${x.id}">Change answer</button>`}<button class="btn alt sm" data-do="sgGone:${x.id}">Delete</button></div></div>`).join('') : `<p class="dim">${box.inbox ? 'Nothing here.' : 'Loading…'}</p>`}</div>` : '';
  return `${dev}<h3>Suggestions and complaints</h3><p class="hello">${NOTE}${box.dev && n ? ` · ${n} waiting` : ''}</p>${box.ok ? '' : '<p>Can’t reach the suggestion box right now.</p>'}<div class="chips">${[['idea', 'Suggestion'], ['complaint', 'Complaint']].map(([k, v]) => `<button class="chip" data-do="sgKind:${k}" aria-pressed="${box.kind === k}">${v}</button>`).join('')}</div><textarea class="field" id="sgText" rows="4" maxlength="300" placeholder="${box.kind === 'idea' ? 'What would make the game better?' : 'What is not working, or too hard?'}" aria-label="Your message">${e(box.text)}</textarea><p class="dim"><span id="sgCount">${box.text.length}</span> of 300. Only the developer reads it, so don’t write your real name or anything private.</p><button class="btn wide leaf" data-do="sgSend" ${box.left > 0 ? '' : 'disabled'}>${box.left > 0 ? 'Send it' : 'You can send more tomorrow'}</button>${box.list && box.list.length ? `<h4>What you sent</h4>${box.list.map(x => `<div class="item sgrow"><span><b>${pill(x.state)} ${kind(x.kind)} <small class="dim">${when(x.created)}</small></b><small>${e(x.text)}</small></span>${x.state === 'open' ? `<button class="btn alt sm" data-do="sgUndo:${x.id}">Take back</button>` : ''}</div>`).join('')}` : ''}`;
}
const oops = e => { K.say(e.message); K.sfx('no'); };
const answer = async (id, state) => { if (!devKey()) return; try { const r = await call('answer', { id: +id, state }, devKey()); box.counts = r.counts; box.inbox = (box.inbox || []).filter(x => x.id !== +id); K.sfx(state === 'yes' ? 'star' : 'tap'); K.render(); } catch (e) { oops(e); } };
export const SUGGEST_DO = {
  sgKind: k => { box.kind = k; K.sfx('tap'); K.render(); },
  sgSend: async () => { const t = ($('#sgText')?.value || '').trim(); if (t.length < 5) { K.say('Please write a little more.'); K.sfx('no'); return; } try { await call('send', { text: t, kind: box.kind }, key()); box.text = ''; const el = $('#sgText'); if (el) el.value = ''; K.say('Sent! Thank you.', 'goal'); K.sfx('goal'); await openBox(); K.render(); } catch (e) { oops(e); } },
  sgUndo: async id => { try { await call('undo', { id: +id }, key()); K.sfx('tap'); } catch (e) { oops(e); } await openBox(); K.render(); },
  sgView: async k => { box.view = k; box.inbox = null; K.render(); await openBox(); }, sgYes: id => answer(id, 'yes'), sgNo: id => answer(id, 'no'), sgOpen: id => answer(id, 'open'),
  sgGone: id => K.ask('Delete this?', 'It is gone for good, for the person who wrote it too.', 'Delete', () => answer(id, 'gone'), 'berry'),
};
document.addEventListener('input', e => { if (e.target?.id === 'sgText') { box.text = e.target.value; const c = $('#sgCount'); if (c) c.textContent = box.text.length; } });
// the little letter when something of yours was answered
export async function bootBox(kit) { K = kit; checkDev(); if (!S.sg) return; try { const r = await call('mine', {}, key()); box.list = r.list; box.left = r.left; const fresh = r.list.filter(x => x.state !== 'open' && x.answered > (S.sgAt || 0)); if (fresh.length) { S.sgAt = Math.max(...fresh.map(x => x.answered)); save(); const y = fresh.filter(x => x.state === 'yes').length; K.say(y ? `The developer said yes to ${y === 1 ? 'your message' : `${y} of your messages`}!` : 'The developer answered your message.', 'goal'); } } catch { /* next time */ } void app; }
