// Accounts without email: a user name and a password keep the game online, so it can be opened on another device.
// The password stays here. It is turned into one key that proves who you are and another that locks the save, and
// the save is locked before it leaves this browser.
import { S, save, replaceSave, isWiped } from './state.js';

const API = new URL('../../api/evopets/account/', import.meta.url), KEY = 'evopets.account.v1', enc = new TextEncoder(), dec = new TextDecoder();
const toHex = u => [...u].map(b => b.toString(16).padStart(2, '0')).join(''), to64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, from64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
export const acct = { me: null, busy: '', state: '', at: 0, clash: null };
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && typeof r.user === 'string' && typeof r.token === 'string' && typeof r.key === 'string') acct.me = { user: r.user, token: r.token, key: r.key, rev: +r.rev || 1, at: +r.at || 0 }; } catch { /* signed out */ }
const keep = () => { try { if (acct.me) localStorage.setItem(KEY, JSON.stringify(acct.me)); else localStorage.removeItem(KEY); } catch { /* private window */ } };
const subs = []; export const onAcct = f => subs.push(f); const tell = e => subs.forEach(f => f(e));
export const canAccount = () => !!(globalThis.crypto && crypto.subtle);
export const cleanUser = v => String(v || '').trim().toLowerCase();
export function checkUser(u) { return /^[a-z0-9_]{3,16}$/.test(u) ? '' : 'A user name has 3 to 16 letters, numbers or underscores.'; }
export function checkPass(p, u) { if (p.length < 8) return 'Use at least 8 characters for the password.'; if (p.length > 64) return 'That password is too long.'; if (p.toLowerCase().includes(u)) return 'The password should not contain the user name.'; if (/^(.)\1+$/.test(p) || /^(12345678|password|qwertyui|abcdefgh)/i.test(p)) return 'That password is too easy to guess.'; return ''; }

async function call(path, body, o = {}) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(new URL(path, API), { method: 'POST', headers: { 'content-type': 'application/json', ...(o.token ? { authorization: 'Bearer ' + o.token } : {}) }, body: JSON.stringify(body || {}), keepalive: !!o.keepalive, signal: ctl.signal }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'The account server did not answer.'), { status: r.status, more: j }); return j;
  } catch (e) { if (!e.status) e.message = 'Could not reach the account server. Check your connection.'; throw e; } finally { clearTimeout(t); }
}
// ---- keys and locking ------------------------------------------------------------------
async function keysFrom(user, pass) { const base = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('evopets-world:' + user), iterations: 250000 }, base, 512)); return { auth: toHex(bits.slice(0, 32)), lock: bits.slice(32) }; }
const sha = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const recKeys = async (user, code) => ({ rec: toHex(await sha(`evopets-rec-auth:${user}:${code}`)), lock: await sha(`evopets-rec-lock:${user}:${code}`) });
const aes = (raw, use) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, use);
async function lock(raw, data) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(raw, ['encrypt']), data)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return to64(o); }
async function unlock(raw, text) { const u = from64(text); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, await aes(raw, ['decrypt']), u.slice(12))); }
const through = async (data, s) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(s)).arrayBuffer());
async function packSave(raw) { let d = enc.encode(JSON.stringify(S)), f = 0; if (globalThis.CompressionStream) { d = await through(d, new CompressionStream('gzip')); f = 1; } const o = new Uint8Array(d.length + 1); o[0] = f; o.set(d, 1); return lock(raw, o); }
async function openSave(raw, blob) { const u = await unlock(raw, blob); let d = u.slice(1); if (u[0] === 1) d = await through(d, new DecompressionStream('gzip')); const t = dec.decode(d), j = JSON.parse(t); if (!j || j.v !== 2 || !Array.isArray(j.pets)) throw new Error('That save could not be read.'); return t; }
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const newCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => B32[b & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
export const cleanCode = v => { const t = String(v || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''); return t.length === 16 ? t.replace(/(.{4})(?=.)/g, '$1-') : ''; };

// ---- what the menu does ------------------------------------------------------------------
export async function signUp(user, pass) { // the game in this browser becomes the account's game
  const k = await keysFrom(user, pass), raw = crypto.getRandomValues(new Uint8Array(32)), code = newCode(), r = await recKeys(user, code); save();
  const j = await call('signup', { user, auth: k.auth, rec: r.rec, wrapP: await lock(k.lock, raw), wrapR: await lock(r.lock, raw), blob: await packSave(raw) });
  acct.me = { user, token: j.token, key: to64(raw), rev: j.rev, at: Date.now() }; acct.state = 'saved'; keep(); tell('in'); return code;
}
export async function signIn(user, pass) { // gives back a function that swaps this browser's game for the account's
  const k = await keysFrom(user, pass), j = await call('signin', { user, auth: k.auth }), raw = await unlock(k.lock, j.wrapP), text = await openSave(raw, j.blob);
  return () => take({ user, token: j.token, key: to64(raw), rev: j.rev, at: Date.now() }, text);
}
export async function resetPass(user, code, pass) {
  const r = await recKeys(user, code), j = await call('recover', { user, rec: r.rec }), raw = await unlock(r.lock, j.wrapR), k = await keysFrom(user, pass), q = await call('reset', { user, rec: r.rec, auth: k.auth, wrapP: await lock(k.lock, raw) }), text = await openSave(raw, q.blob);
  return () => take({ user, token: q.token, key: to64(raw), rev: q.rev, at: Date.now() }, text);
}
function take(me, text) { if (!replaceSave(text)) throw new Error('This browser is not letting the game save. Try a normal (not private) window.'); acct.me = me; keep(); location.reload(); }
let pushing = null;
export function push(o = {}) {
  if (!acct.me || acct.clash || isWiped() || !S.pets.length) return Promise.resolve(false); if (pushing) return pushing;
  pushing = (async () => {
    const me = acct.me; try { const r0 = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r0 && r0.user === me.user && r0.rev > me.rev) me.rev = r0.rev; } catch { /* keep ours */ }
    try { save(); const blob = await packSave(from64(me.key)), j = await call('save', { rev: me.rev, blob }, { token: me.token, keepalive: o.keepalive && blob.length < 55000 }); if (j.skipped && o.loud) { await new Promise(r => setTimeout(r, 4400)); await call('save', { rev: me.rev, blob }, { token: me.token }).then(q => { j.rev = q.rev; }); } if (acct.me === me) { me.rev = j.rev; me.at = Date.now(); acct.state = 'saved'; keep(); tell('saved'); } return true; }
    catch (e) { if (e.status === 401) { acct.state = 'out'; acct.me = null; keep(); tell('out'); } else if (e.status === 409) { acct.clash = { rev: e.more.rev, saved: e.more.saved }; acct.state = 'clash'; tell('clash'); } else acct.state = 'offline'; if (o.loud) throw e; return false; } finally { pushing = null; }
  })(); return pushing;
}
// when another device saved after this one: 'theirs' loads that game, 'mine' keeps the game that is open here
export async function settle(which) { const me = acct.me; if (!me) return; if (which === 'mine') { me.rev = acct.clash.rev; acct.clash = null; keep(); return push({ loud: true }); } const j = await call('load', {}, { token: me.token }), text = await openSave(from64(me.key), j.blob); take({ ...me, rev: j.rev, at: Date.now() }, text); }
export async function signOut() { // save first, then leave this browser empty for the next player
  const me = acct.me; if (!me) return; await push({ loud: true }); await new Promise(r => setTimeout(r, 50)); await call('signout', {}, { token: me.token }).catch(() => {}); acct.me = null; keep(); replaceSave(null); location.reload();
}
export async function changePass(old, next) { const me = acct.me, a = await keysFrom(me.user, old), b = await keysFrom(me.user, next); await call('password', { auth: a.auth, next: b.auth, wrapP: await lock(b.lock, from64(me.key)) }, { token: me.token }); }
export async function removeAccount(pass) { const me = acct.me, k = await keysFrom(me.user, pass); await call('delete', { auth: k.auth }, { token: me.token }); acct.me = null; acct.state = ''; keep(); tell('out'); }
export async function boot() { // anything newer from another device?
  if (!acct.me) return; try { const j = await call('info', {}, { token: acct.me.token }); if (j.rev > acct.me.rev) { acct.clash = { rev: j.rev, saved: j.saved, boot: true }; acct.state = 'clash'; tell('clash'); } else acct.state = 'saved'; } catch (e) { if (e.status === 401) { acct.me = null; acct.state = 'out'; keep(); tell('out'); } else acct.state = 'offline'; }
}
setInterval(() => { if (!document.hidden) push(); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) push({ keepalive: true }); });
