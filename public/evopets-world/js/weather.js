// How the weather comes and goes. Clouds gather first, then the rain (or snow, or hail) starts lightly and builds up.
// It eases off in the same order, and the ground stays wet for a while. Every number here moves slowly: nothing jumps.
import { weatherNow } from './winter.js';
import { U } from './gfx.js';

const slide = (v, to, up, down, dt) => (to > v ? Math.min(to, v + dt / up) : Math.max(to, v - dt / down)), ease = x => x * x * (3 - 2 * x);
// how much snow lies around between two showers
const rest = k => (k === 'snow' ? 0.72 : k === 'hail' ? 0.4 : 0);
let wx = weatherNow(), wxT = 0, raining = false, spell = 110 + Math.random() * 80, haze = Math.random() * 0.3, hazeT = 60;
const v = { gloom: wx.fall ? 1 : 0, rain: 0, fall: wx.fall ? 1 : 0, cold: wx.kind ? 1 : 0, wet: 0 };
// on app: gloom (clouds), rain and fall (what comes down), hail (which kind fall is), cold (a winter sky), frost (snow on the ground)
export function startWeather(app) { Object.assign(app, { gloom: ease(v.gloom), rain: 0, fall: v.fall, cold: v.cold, hail: wx.kind === 'hail', frost: wx.fall && wx.kind !== 'hail' ? 1 : rest(wx.kind) }); }
// sk: what a pet's power is doing to the sky ('rain', 'night', 'aurora' or nothing)
export function weather(app, dt, sk, starting) {
  wxT -= dt; if (wxT < 0) { wxT = 2; wx = weatherNow(); } spell -= dt; hazeT -= dt;
  if (hazeT < 0) { hazeT = 70 + Math.random() * 70; haze = Math.random() < 0.45 ? 0 : Math.random() * 0.5; } // sometimes there are a few clouds and no rain
  if (spell < 0) { raining = !raining && !wx.kind && Math.random() < 0.6; spell = raining ? 120 + Math.random() * 60 : 190 + Math.random() * 130; }
  const pour = sk === 'rain' || (!sk && raining && !wx.kind), snow = !sk && wx.fall, clear = sk === 'night' || sk === 'aurora';
  const clouds = pour || snow ? 1 : clear ? 0 : v.rain > 0.2 || v.fall > 0.2 ? 0.9 : Math.max(haze, wx.kind ? 0.3 : 0);
  v.gloom = slide(v.gloom, clouds, sk ? 5 : 28, sk ? 6 : 45, dt);
  const was = v.rain; v.rain = slide(v.rain, pour && v.gloom > 0.72 ? 1 : 0, sk ? 5 : 26, sk ? 5 : 24, dt); v.fall = slide(v.fall, snow && v.gloom > 0.72 ? 1 : 0, 30, sk ? 8 : 28, dt);
  if (!was && v.rain && !sk) starting('rain'); if (v.fall < 0.01) app.hail = wx.kind === 'hail';
  v.cold = slide(v.cold, wx.kind && sk !== 'rain' && v.rain < 0.05 ? 1 : 0, 12, 12, dt); v.wet = slide(v.wet, v.rain, 16, 70, dt);
  app.gloom = ease(v.gloom); app.rain = ease(v.rain); app.fall = ease(v.fall); app.cold = ease(v.cold);
  const to = Math.max(rest(wx.kind), snow && v.fall > 0.3 ? (app.hail ? 0.7 : 1) : 0); app.frost = to > app.frost ? Math.min(to, app.frost + dt * 0.014) : Math.max(to, app.frost - dt * 0.004);
  U.wet.value = ease(v.wet) * (1 - app.frost);
}
export const weatherSet = o => { Object.assign(v, o); if ('raining' in o) { raining = o.raining; spell = 120; } }; // for tests
