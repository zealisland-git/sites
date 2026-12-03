// The suggestion box: players send ideas and complaints, everyone can read them on the board, and the developer
// answers yes or no and writes a comment under them. Who the developer is gets decided on the server, from the account.
import { app } from './app.js';
import { S, save } from './state.js';
import { acct, onAcct } from './account.js';

const API = new URL('../../api/evopets/suggest/', import.meta.url), $ = s => document.querySelector(s);
export const box = { list: null, left: 3, dev: false, counts: {}, inbox: null, view: 'open', ok: true, text: '', kind: 'idea', pub: true, board: null, show: 'new', drafts: {} };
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
const loadBoard = () => call('board', { show: box.show }, key()).then(r => { box.board = r.list; }).catch(() => {});
export async function openBox() { const jobs = [call('mine', {}, key()).then(r => { box.list = r.list; box.left = r.left; }).catch(() => {}), loadBoard()]; if (devKey()) jobs.push(checkDev().then(() => box.dev && call('inbox', { state: box.view }, devKey()).then(r => { box.inbox = r.list; box.counts = r.counts; })).catch(() => {})); await Promise.all(jobs); redraw(); }
// draw again, unless someone is typing in one of the boxes
const redraw = () => { const a = document.activeElement; if (K && K.ui.tab === 'help' && !(a && (a.id === 'sgText' || a.dataset?.reply))) K.render(); };
const NOTE = 'Developer will check once every week on Sunday', STATE = { open: ['Waiting', '#b4aea6'], yes: ['Yes!', '#7fcf6a'], no: ['No', '#f0695c'] }, when = t => new Date(t).toLocaleDateString('en', { month: 'short', day: 'numeric' });
const pill = s => `<i class="lv" style="--lc:${STATE[s][1]}">${STATE[s][0]}</i>`, kind = k => (k === 'complaint' ? 'Complaint' : 'Suggestion');
const reply = x => (x.reply ? `<div class="devsays"><b>Developer</b><span>${K.esc(x.reply)}</span></div>` : '');
function devPanel(e) {
  const tabs = Object.entries({ open: 'Waiting', yes: 'Yes', no: 'No', flag: 'Hidden' }).map(([k, v]) => `<button class="chip" data-do="sgView:${k}" aria-pressed="${box.view === k}">${v} (${box.counts[k] || 0})</button>`).join('');
  const one = x => `<div class="deal"><p><b>${kind(x.kind)}</b> ${pill(x.state)} <small class="dim">${when(x.created)} · ${x.pub ? 'On the board' : 'Private'}${x.likes ? ` · ${x.likes} said me too` : ''}${x.reports ? ` · reported ${x.reports}×` : ''}${x.hidden ? ' · hidden' : ''}</small></p><p class="sgtext">${e(x.text)}</p>
    <textarea class="field small" data-reply="${x.id}" rows="2" maxlength="300" placeholder="Write a comment for ${x.pub ? 'everyone' : 'the writer'} to read" aria-label="Your comment">${e(box.drafts[x.id] ?? x.reply ?? '')}</textarea>
    <div class="row"><button class="btn sm teal" data-do="sgReply:${x.id}">${x.reply ? 'Change comment' : 'Post comment'}</button>${x.state === 'open' ? `<button class="btn sm leaf" data-do="sgYes:${x.id}">Yes</button><button class="btn sm berry" data-do="sgNo:${x.id}">No</button>` : `<button class="btn alt sm" data-do="sgOpen:${x.id}">Change answer</button>`}${x.pub ? `<button class="btn alt sm" data-do="sgHide:${x.id}:${x.hidden ? 0 : 1}">${x.hidden ? 'Show it' : 'Hide it'}</button>` : ''}<button class="btn alt sm" data-do="sgGone:${x.id}">Delete</button></div></div>`;
  return `<div class="devbox"><h3>Your inbox</h3><p>You see every message here, private ones too. Yes, no and comments go to the person who wrote it, and to everyone if it is on the board.</p><div class="chips">${tabs}</div>${box.inbox && box.inbox.length ? box.inbox.map(one).join('') : `<p class="dim">${box.inbox ? 'Nothing here.' : 'Loading…'}</p>`}</div>`;
}
export function suggestPanel(kit) {
  K = kit; const e = K.esc, n = box.counts.open || 0;
  const form = `<div class="chips">${[['idea', 'Suggestion'], ['complaint', 'Complaint']].map(([k, v]) => `<button class="chip" data-do="sgKind:${k}" aria-pressed="${box.kind === k}">${v}</button>`).join('')}</div><textarea class="field" id="sgText" rows="4" maxlength="300" placeholder="${box.kind === 'idea' ? 'What would make the game better?' : 'What is not working, or too hard?'}" aria-label="Your message">${e(box.text)}</textarea>
    <div class="chips">${[[1, 'Everyone can read it'], [0, 'Only the developer']].map(([k, v]) => `<button class="chip" data-do="sgPub:${k}" aria-pressed="${box.pub === !!k}">${v}</button>`).join('')}</div>
    <p class="dim"><span id="sgCount">${box.text.length}</span> of 300. ${box.pub ? 'It goes on the board for every player, without your name. Don’t write your real name, links or anything private.' : 'Only the developer reads it. Don’t write your real name or anything private.'}</p><button class="btn wide leaf" data-do="sgSend" ${box.left > 0 ? '' : 'disabled'}>${box.left > 0 ? 'Send it' : 'You can send more tomorrow'}</button>`;
  const card = x => `<div class="deal sgcard"><p>${pill(x.state)} <b>${kind(x.kind)}</b> <small class="dim">${when(x.created)}${x.mine ? ' · yours' : ''}</small></p><p class="sgtext">${e(x.text)}</p>${reply(x)}<div class="row sgbtns"><button class="btn alt sm" data-do="sgLike:${x.id}" aria-pressed="${x.liked}" ${x.mine ? 'disabled' : ''}>Me too${x.likes ? ` · ${x.likes}` : ''}</button>${x.mine ? '' : `<button class="btn alt sm ghost" data-do="sgFlag:${x.id}" ${x.flagged ? 'disabled' : ''}>${x.flagged ? 'Reported' : 'Report'}</button>`}</div></div>`;
  const board = `<h3>The board</h3><p>What players have asked for, and what the developer said.</p><div class="chips">${Object.entries({ new: 'Newest', top: 'Most “me too”', answered: 'Answered' }).map(([k, v]) => `<button class="chip" data-do="sgShow:${k}" aria-pressed="${box.show === k}">${v}</button>`).join('')}</div>${box.board ? (box.board.length ? box.board.map(card).join('') : '<p class="dim">Nothing on the board yet. Be the first!</p>') : `<p class="dim">${box.ok ? 'Loading…' : 'Can’t reach the board right now.'}</p>`}`;
  const mine = box.list && box.list.length ? `<h4>What you sent</h4>${box.list.map(x => `<div class="item sgrow"><span><b>${pill(x.state)} ${kind(x.kind)} <small class="dim">${when(x.created)} · ${x.pub ? 'on the board' : 'private'}</small></b><small>${e(x.text)}</small>${reply(x)}</span>${x.state === 'open' && !x.reply ? `<button class="btn alt sm" data-do="sgUndo:${x.id}">Take back</button>` : ''}</div>`).join('')}` : '';
  return `${box.dev ? devPanel(e) : ''}<h3>Suggestions and complaints</h3><p class="hello">${NOTE}${box.dev && n ? ` · ${n} waiting` : ''}</p>${box.ok ? '' : '<p>Can’t reach the suggestion box right now.</p>'}${form}${mine}${board}`;
}
const oops = e => { K.say(e.message); K.sfx('no'); };
const answer = async (id, body) => { if (!devKey()) return; try { const r = await call(body.hidden !== undefined ? 'hide' : 'answer', { id: +id, ...body }, devKey()); box.counts = r.counts; if (body.state && body.state !== 'open' || body.state === 'gone') box.inbox = (box.inbox || []).filter(x => x.id !== +id); K.sfx(body.state === 'yes' ? 'star' : 'tap'); if (body.reply !== undefined) { delete box.drafts[id]; K.say('Comment posted.', 'goal'); } await openBox(); K.render(); } catch (e) { oops(e); } };
export const SUGGEST_DO = {
  sgKind: k => { box.kind = k; K.sfx('tap'); K.render(); }, sgPub: k => { box.pub = k === '1'; K.sfx('tap'); K.render(); },
  sgShow: async k => { box.show = k; box.board = null; K.sfx('tap'); K.render(); await loadBoard(); redraw(); },
  sgSend: async () => { const t = ($('#sgText')?.value || '').trim(); if (t.length < 5) { K.say('Please write a little more.'); K.sfx('no'); return; } try { await call('send', { text: t, kind: box.kind, pub: box.pub }, key()); box.text = ''; const el = $('#sgText'); if (el) el.value = ''; K.say(box.pub ? 'Sent! It is on the board now.' : 'Sent! Thank you.', 'goal'); K.sfx('goal'); if (document.activeElement) document.activeElement.blur(); await openBox(); K.render(); } catch (e) { oops(e); } },
  sgUndo: async id => { try { await call('undo', { id: +id }, key()); K.sfx('tap'); } catch (e) { oops(e); } await openBox(); K.render(); },
  sgLike: async id => { const x = box.board?.find(q => q.id === +id); try { const r = await call('vote', { id: +id, what: 'like' }, key()); if (x) { x.liked = r.liked; x.likes += r.liked ? 1 : -1; } K.sfx(r.liked ? 'ding' : 'tap'); K.render(); } catch (e) { oops(e); } },
  sgFlag: id => K.ask('Report this?', 'Report it if it is unkind, or has someone’s name, a link or anything private. After a few reports it is hidden until the developer looks.', 'Report', async () => { try { await call('vote', { id: +id, what: 'report' }, key()); const x = box.board?.find(q => q.id === +id); if (x) x.flagged = true; K.say('Thanks for telling us.'); K.sfx('tap'); K.render(); } catch (e) { oops(e); } }, 'berry'),
  sgView: async k => { box.view = k; box.inbox = null; K.render(); await openBox(); }, sgYes: id => answer(id, { state: 'yes' }), sgNo: id => answer(id, { state: 'no' }), sgOpen: id => answer(id, { state: 'open' }),
  sgReply: id => { const el = document.querySelector(`[data-reply="${id}"]`); answer(id, { reply: (el ? el.value : '').trim() }); },
  sgHide: a => { const [id, h] = a.split(':'); answer(id, { hidden: h === '1' }); },
  sgGone: id => K.ask('Delete this?', 'It is gone for good, for the person who wrote it too.', 'Delete', () => answer(id, { state: 'gone' }), 'berry'),
};
document.addEventListener('input', e => { if (e.target?.id === 'sgText') { box.text = e.target.value; const c = $('#sgCount'); if (c) c.textContent = box.text.length; } else if (e.target?.dataset?.reply) box.drafts[e.target.dataset.reply] = e.target.value; });
// the little letter when something of yours was answered or got a comment
export async function bootBox(kit) { K = kit; checkDev(); if (!S.sg) return; try { const r = await call('mine', {}, key()); box.list = r.list; box.left = r.left; const at = x => Math.max(x.state !== 'open' ? x.answered : 0, x.replied || 0), fresh = r.list.filter(x => at(x) > (S.sgAt || 0)); if (fresh.length) { S.sgAt = Math.max(...fresh.map(at)); save(); const y = fresh.filter(x => x.state === 'yes').length; K.say(y ? `The developer said yes to ${y === 1 ? 'your message' : `${y} of your messages`}!` : fresh.some(x => x.reply) ? 'The developer wrote a comment on your message.' : 'The developer answered your message.', 'goal'); } } catch { /* next time */ } void app; }
