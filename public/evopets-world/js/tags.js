// Name tags that float over pets and houses.
import T from './three.js';
import { canvasTex } from './build.js';
import { LEVELS, LEVEL_COLORS } from './data.js';

const pen = document.createElement('canvas').getContext('2d');
// a name, with a dot for players who are here, and a colored badge for the pet's level (1 to 7)
export function label(text, warm, dot, lv) {
  const size = 40, pad = 26, font = `600 ${size}px Figtree, system-ui, sans-serif`, f2 = '600 30px Figtree, system-ui, sans-serif', badge = lv ? LEVELS[lv - 1] : ''; pen.font = f2; const bw = badge ? Math.ceil(pen.measureText(badge).width) + 30 : 0; pen.font = font;
  const dx = dot ? 34 : 0, w = Math.ceil(pen.measureText(text).width) + pad * 2 + dx + (bw ? bw + 2 : 0), h = size + 30;
  const t = canvasTex(w, h, c => {
    c.fillStyle = 'rgba(20,16,15,.74)'; c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, 16); c.fill(); if (lv) { c.strokeStyle = LEVEL_COLORS[lv - 1]; c.lineWidth = 3; c.stroke(); } if (dot) { c.fillStyle = dot; c.beginPath(); c.arc(pad + 8, h / 2, 11, 0, 7); c.fill(); }
    c.font = font; c.fillStyle = warm ? '#ffd9a0' : '#e9e2d6'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, pad + dx, h / 2 + 2);
    if (bw) { c.fillStyle = LEVEL_COLORS[lv - 1]; if (lv === 7) { const g = c.createLinearGradient(w - bw, 0, w, 0); g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.5, '#ffc94a'); g.addColorStop(1, '#fff6d8'); c.fillStyle = g; } c.beginPath(); c.roundRect(w - bw - 10, 12, bw, h - 24, 14); c.fill(); c.font = f2; c.fillStyle = '#1a1410'; c.textAlign = 'center'; c.fillText(badge, w - bw / 2 - 10, h / 2 + 2); }
  });
  return { t, ratio: w / h };
}
export function tagSprite(text, warm, dot, size = 0.3, lv = 0) { const l = label(text, warm, dot, lv), s = new T.Sprite(new T.SpriteMaterial({ map: l.t, depthTest: false, transparent: true, fog: false })); s.userData.size = [size * l.ratio, size]; s.scale.set(size * l.ratio, size, 1); s.renderOrder = 5; s.raycast = () => {}; return s; }
export const dropTag = s => { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); };
// keep a tag readable: never huge up close, never tiny far away
export function fitTag(s, cam, far = 1.6) { const k = Math.max(0.42, Math.min(far, s.position.distanceTo(cam.position) / 9)); s.scale.set(s.userData.size[0] * k, s.userData.size[1] * k, 1); }
