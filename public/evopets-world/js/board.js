// A see-through drawing board over the game, for the hands-on games (tricks, baking, painting).
import { thumb } from './models.js';
export const FONT = "'Figtree', system-ui, sans-serif", HEAD = "'Marcellus', 'Optima', Georgia, serif";
let cv = null;
export function board() {
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'board'; document.body.append(cv); }
  cv.hidden = false; const c = cv.getContext('2d'); let w = 0, h = 0, k = 1;
  const fit = () => { k = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } };
  fit();
  return {
    c, get w() { return w; }, get h() { return h; },
    begin() { fit(); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; return c; },
    close() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; },
  };
}
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function panel(c, x, y, w, h, r = 18, fill = 'rgba(24,19,17,.78)') { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.strokeStyle = 'rgba(255,236,205,.16)'; c.lineWidth = 1; c.stroke(); }
export function text(c, t, x, y, size = 18, color = '#f3ebde', o = {}) { c.font = `${o.w || 600} ${size}px ${o.head ? HEAD : FONT}`; c.textAlign = o.align || 'center'; c.fillStyle = color; if (o.shadow !== false) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 8; } c.fillText(t, x, y); c.shadowBlur = 0; }
export function disc(c, x, y, r, fill, stroke, lw = 3) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
export function star(c, x, y, r, fill, a0 = -Math.PI / 2) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = a0 + i * Math.PI / 5, q = (i % 2 ? 0.46 : 1) * r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = fill; c.fill(); }
export function paw(c, x, y, r, fill) { c.fillStyle = fill; const e = (a, b, w, h) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, w * r, h * r, 0, 0, 7); c.fill(); }; e(0, 0.28, 0.52, 0.42); e(-0.6, -0.14, 0.2, 0.27); e(-0.22, -0.52, 0.21, 0.29); e(0.22, -0.52, 0.21, 0.29); e(0.6, -0.14, 0.2, 0.27); }
export function arrow(c, x, y, r, dir, fill) { c.save(); c.translate(x, y); c.rotate({ up: -Math.PI / 2, right: 0, down: Math.PI / 2, left: Math.PI }[dir]); c.beginPath(); c.moveTo(r, 0); c.lineTo(0, -r * 0.85); c.lineTo(0, -r * 0.36); c.lineTo(-r * 0.85, -r * 0.36); c.lineTo(-r * 0.85, r * 0.36); c.lineTo(0, r * 0.36); c.lineTo(0, r * 0.85); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); }
// little pictures, drawn once and kept
const pics = new Map();
export function pic(kind, id, make) { const k = kind + id; if (!pics.has(k)) { const i = new Image(); i.src = thumb(kind, id, make); pics.set(k, i); } return pics.get(k); }
export function drawPic(c, img, x, y, s) { if (img.complete && img.naturalWidth) c.drawImage(img, x - s / 2, y - s / 2, s, s); }
