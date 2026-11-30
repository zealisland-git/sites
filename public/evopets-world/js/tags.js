// Name tags that float over pets and houses.
import T from './three.js';
import { canvasTex } from './build.js';

export function label(text, warm, dot) {
  const size = 40, pad = 26, font = `600 ${size}px Figtree, system-ui, sans-serif`, m = document.createElement('canvas').getContext('2d'); m.font = font;
  const dx = dot ? 34 : 0, w = Math.ceil(m.measureText(text).width) + pad * 2 + dx, h = size + 30;
  const t = canvasTex(w, h, c => { c.fillStyle = 'rgba(20,16,15,.72)'; c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, 16); c.fill(); if (dot) { c.fillStyle = dot; c.beginPath(); c.arc(pad + 8, h / 2, 11, 0, 7); c.fill(); } c.font = font; c.fillStyle = warm ? '#ffd9a0' : '#e9e2d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2 + dx / 2, h / 2 + 2); });
  return { t, ratio: w / h };
}
export function tagSprite(text, warm, dot, size = 0.3) { const l = label(text, warm, dot), s = new T.Sprite(new T.SpriteMaterial({ map: l.t, depthTest: false, transparent: true, fog: false })); s.userData.size = [size * l.ratio, size]; s.scale.set(size * l.ratio, size, 1); s.renderOrder = 5; s.raycast = () => {}; return s; }
export const dropTag = s => { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); };
// keep a tag readable: never huge up close, never tiny far away
export function fitTag(s, cam, far = 1.6) { const k = Math.max(0.42, Math.min(far, s.position.distanceTo(cam.position) / 9)); s.scale.set(s.userData.size[0] * k, s.userData.size[1] * k, 1); }
