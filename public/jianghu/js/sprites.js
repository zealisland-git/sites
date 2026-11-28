// 人物绘制：全部由代码画出。坐标系 100×140，脚底 (50,134)
const INK = '#2a211d';
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export { shade };
function P(c, f, fill, stroke = INK, lw = 2) { c.beginPath(); f(c); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
const ell = (x, y, a, b, r = 0) => c => c.ellipse(x, y, a, b, r, 0, 7);
const grad = (c, x0, y0, x1, y1, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

function weapon(c, L, pose) {
  // 以握手处为原点，向上为 -y
  const w = L.weapon;
  const stick = (len, col, lw, back = 22) => { c.strokeStyle = INK; c.lineWidth = lw + 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, back); c.lineTo(0, -len); c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
  const blade = (len, wd, col, g = '#c9a23a') => {
    P(c, poly(-wd, -4, -wd, -len + 6, 0, -len, wd, -len + 6, wd, -4), grad(c, -wd, 0, wd, 0, shade(col, 0.55), shade(col, -0.18)), INK, 1.6);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -len + 5); c.stroke();
    P(c, c2 => c2.roundRect(-wd - 4, -5, wd * 2 + 8, 4, 2), g, INK, 1.4); P(c, c2 => c2.roundRect(-2.2, -1, 4.4, 12, 2), '#5a3524', INK, 1.4);
  };
  if (w === 'sword') { blade(46, 3, '#b9c6cf'); c.strokeStyle = '#c0392f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 11); c.quadraticCurveTo(6, 16, 3, 24); c.stroke(); }
  else if (w === 'snakesword') { P(c, c2 => { c2.moveTo(-3, -4); c2.bezierCurveTo(-9, -16, 5, -24, -3, -36); c2.lineTo(-7, -50); c2.lineTo(0, -43); c2.lineTo(7, -50); c2.lineTo(3, -36); c2.bezierCurveTo(10, -24, -2, -16, 3, -4); c2.closePath(); }, '#e2b83c', INK, 1.6); P(c, c2 => c2.roundRect(-8, -5, 16, 4, 2), '#8a5a1e', INK, 1.4); P(c, c2 => c2.roundRect(-2, -1, 4, 12, 2), '#5a3524', INK, 1.2); }
  else if (w === 'heavysword') { P(c, poly(-6, -4, -6.5, -54, 0, -60, 6.5, -54, 6, -4), grad(c, -6, 0, 6, 0, '#5d6068', '#23252b'), INK, 2); c.strokeStyle = 'rgba(190,60,50,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -52); c.stroke(); P(c, c2 => c2.roundRect(-10, -6, 20, 5, 2), '#3a3c42', INK, 1.4); P(c, c2 => c2.roundRect(-2.6, -1, 5.2, 14, 2), '#4b3524', INK, 1.4); }
  else if (w === 'blade' || w === 'bloodblade' || w === 'doubleblade') {
    const col = w === 'bloodblade' ? '#b5352a' : '#c3ced6';
    P(c, c2 => { c2.moveTo(-3, -3); c2.quadraticCurveTo(-6, -28, 2, -48); c2.quadraticCurveTo(12, -40, 9, -22); c2.quadraticCurveTo(7, -10, 4, -3); c2.closePath(); }, grad(c, -5, 0, 10, 0, shade(col, -0.2), shade(col, 0.5)), INK, 1.7);
    P(c, ell(0, -2, 8, 2.6), '#c9a23a', INK, 1.4); P(c, c2 => c2.roundRect(-2.2, 0, 4.4, 12, 2), '#5a2f24', INK, 1.3);
  } else if (w === 'staff' || w === 'staffG' || w === 'bamboo') { stick(50, w === 'staff' ? '#8a5a34' : w === 'bamboo' ? '#9cb85c' : '#3f9a68', 4, 34); if (w !== 'staff') { c.strokeStyle = 'rgba(20,60,30,.5)'; c.lineWidth = 1.4; for (let y = -42; y < 30; y += 13) { c.beginPath(); c.moveTo(-2.4, y); c.lineTo(2.4, y); c.stroke(); } } }
  else if (w === 'spear') { stick(46, '#7a4a2a', 3.4, 34); P(c, poly(0, -64, 5, -50, 0, -45, -5, -50), '#cfd8de', INK, 1.6); P(c, c2 => { c2.moveTo(-4, -45); c2.quadraticCurveTo(0, -30, 4, -45); c2.closePath(); }, '#c0392f', INK, 1.2); }
  else if (w === 'mace') { stick(26, '#7a4a2a', 5, 16); P(c, ell(0, -36, 9, 15), grad(c, -9, 0, 9, 0, '#f2cf62', '#a8741c'), INK, 1.8); P(c, poly(-4, -50, 0, -58, 4, -50), '#e2b83c', INK, 1.4); }
  else if (w === 'fan') { c.save(); c.rotate(-0.3); P(c, c2 => { c2.moveTo(0, 4); c2.arc(0, 4, 26, -Math.PI * 0.86, -Math.PI * 0.14); c2.closePath(); }, '#faf4e2', INK, 1.6); c.strokeStyle = 'rgba(60,40,30,.5)'; c.lineWidth = 1; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.86 - i * 0.12); c.beginPath(); c.moveTo(0, 4); c.lineTo(Math.cos(a) * 26, 4 + Math.sin(a) * 26); c.stroke(); } c.strokeStyle = shade(L.robe.t, 0); c.lineWidth = 3; c.beginPath(); c.arc(0, 4, 17, -Math.PI * 0.75, -Math.PI * 0.3); c.stroke(); c.restore(); }
  else if (w === 'zither') { c.save(); c.translate(-8, 2); c.rotate(-0.5); P(c, c2 => c2.roundRect(-30, -6, 56, 12, 5), grad(c, 0, -6, 0, 6, '#8a4f2c', '#4b2615'), INK, 1.8); c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 0.8; for (let i = -3; i <= 3; i += 1.5) { c.beginPath(); c.moveTo(-26, i); c.lineTo(22, i); c.stroke(); } c.restore(); }
  else if (w === 'needles') { c.strokeStyle = '#e8eef2'; c.lineWidth = 1.6; for (const a of [-0.5, -0.15, 0.2]) { c.beginPath(); c.moveTo(Math.sin(a) * 4, -Math.cos(a) * 4); c.lineTo(Math.sin(a) * 18, -Math.cos(a) * 18); c.stroke(); } c.strokeStyle = '#d8434a'; c.lineWidth = 1; c.beginPath(); c.moveTo(3, -17); c.bezierCurveTo(14, -10, 8, 8, 18, 14); c.stroke(); }
  else if (w === 'wheel') { for (const [x, y, r, col] of [[0, -12, 13, '#e2b83c']]) { P(c, ell(x, y, r, r), col, INK, 1.8); P(c, ell(x, y, r - 5, r - 5), '#6e3a1a', INK, 1.4); for (let i = 0; i < 8; i++) { const a = i * 0.785; P(c, poly(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 0.25) * (r + 5), y + Math.sin(a + 0.25) * (r + 5), x + Math.cos(a + 0.5) * r, y + Math.sin(a + 0.5) * r), '#f2d27a', INK, 1); } } }
  else if (w === 'whisk' ) { stick(12, '#7a4a2a', 3, 12); P(c, c2 => { c2.moveTo(-2, -12); c2.bezierCurveTo(-4, -34, 12, -34, 20, -18); c2.bezierCurveTo(14, -24, 8, -20, 3, -11); c2.closePath(); }, '#f4f2ec', INK, 1.4); }
  else if (w === 'bow') { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(-14, -6, 30, -1.1, 1.1); c.stroke(); c.strokeStyle = '#8a5a2c'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#f2ead4'; c.lineWidth = 1; c.beginPath(); c.moveTo(-14 + 30 * Math.cos(1.1), -6 + 30 * Math.sin(1.1)); c.lineTo(-14 + 30 * Math.cos(1.1), -6 - 30 * Math.sin(1.1)); c.stroke(); }
  else if (w === 'dagger') { blade(22, 2.6, '#d8dee2'); }
  else if (w === 'shield') { P(c, ell(2, -2, 18, 20), grad(c, -14, -20, 16, 18, '#8c6b44', '#4a3420'), INK, 2); P(c, ell(2, -2, 12, 13.5), null, '#c9a23a', 2); P(c, ell(2, -2, 4.5, 5), '#e2c55a', INK, 1.4); }
  else if (w === 'brush') { stick(14, '#5a2f1e', 3.6, 16); P(c, c2 => { c2.moveTo(-4, -14); c2.quadraticCurveTo(-5, -24, 0, -32); c2.quadraticCurveTo(5, -24, 4, -14); c2.closePath(); }, '#221c1a', INK, 1.3); }
  else if (w === 'chain') { c.strokeStyle = INK; c.lineWidth = 4; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(20, -30, 30, 10, 22, 30); c.stroke(); c.strokeStyle = '#8c929a'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
  else if (w === 'flute') { c.save(); c.rotate(0.5); stick(30, '#6fae7a', 4, 14); c.fillStyle = '#23402a'; for (let y = -22; y < 8; y += 6) { c.beginPath(); c.arc(0, y, 1, 0, 7); c.fill(); } c.restore(); }
  else if (w === 'snakestaff') { stick(48, '#5a4a34', 4.4, 32); P(c, c2 => { c2.moveTo(-5, -48); c2.quadraticCurveTo(-9, -62, 2, -62); c2.quadraticCurveTo(13, -60, 10, -50); c2.lineTo(2, -46); c2.closePath(); }, '#7a8a3c', INK, 1.6); c.fillStyle = '#f2d23c'; c.beginPath(); c.arc(4, -56, 2, 0, 7); c.fill(); }
  else if (w === 'broom') { stick(40, '#9a7a4a', 3.4, 20); c.save(); c.translate(0, 20); P(c, poly(-3, 0, 3, 0, 11, 22, -11, 22), '#c8a860', INK, 1.5); c.restore(); }
}

function backHair(c, L) {
  const h = L.hair, hc = L.hairC || '#222';
  if (h === 'long') P(c, c2 => { c2.moveTo(24, 40); c2.bezierCurveTo(16, 70, 20, 92, 26, 104); c2.lineTo(40, 96); c2.lineTo(60, 96); c2.lineTo(73, 104); c2.bezierCurveTo(80, 90, 84, 70, 76, 40); c2.closePath(); }, hc);
  if (h === 'longF') P(c, c2 => { c2.moveTo(24, 40); c2.bezierCurveTo(14, 74, 18, 100, 24, 118); c2.quadraticCurveTo(36, 110, 50, 112); c2.quadraticCurveTo(64, 110, 76, 118); c2.bezierCurveTo(82, 100, 86, 74, 76, 40); c2.closePath(); }, grad(c, 0, 40, 0, 118, hc, shade(hc, 0.14)));
  if (h === 'loose') P(c, c2 => { c2.moveTo(25, 42); c2.bezierCurveTo(18, 62, 20, 76, 24, 84); c2.lineTo(34, 78); c2.lineTo(66, 78); c2.lineTo(77, 84); c2.bezierCurveTo(80, 74, 82, 60, 75, 42); c2.closePath(); }, hc);
  if (h === 'messy' || h === 'messyW') P(c, c2 => { c2.moveTo(24, 44); c2.lineTo(16, 60); c2.lineTo(24, 60); c2.lineTo(18, 76); c2.lineTo(30, 72); c2.lineTo(34, 82); c2.lineTo(44, 74); c2.lineTo(58, 80); c2.lineTo(64, 73); c2.lineTo(74, 80); c2.lineTo(74, 66); c2.lineTo(84, 62); c2.lineTo(76, 44); c2.closePath(); }, hc);
  if (h === 'mane') P(c, c2 => { c2.moveTo(50, 8); for (let i = 0; i <= 14; i++) { const a = -Math.PI * 0.95 + i * (Math.PI * 1.9 / 14) - 0 * 0; const r = i % 2 ? 34 : 44; c2.lineTo(50 + Math.sin(a + Math.PI) * r, 50 + Math.cos(a) * -r * -0.95); } c2.closePath(); }, hc);
  if (h === 'tailF') P(c, c2 => { c2.moveTo(30, 22); c2.bezierCurveTo(6, 22, 8, 64, 14, 88); c2.bezierCurveTo(22, 80, 26, 60, 32, 44); c2.closePath(); }, hc);
  if (h === 'queue') P(c, c2 => { c2.moveTo(28, 46); c2.bezierCurveTo(14, 60, 20, 90, 12, 112); c2.lineTo(20, 110); c2.bezierCurveTo(28, 90, 24, 70, 36, 54); c2.closePath(); }, hc);
  if (h === 'braidF') { for (const s of [-1, 1]) { c.save(); c.translate(50, 0); c.scale(s, 1); for (let i = 0; i < 5; i++) P(c, ell(27 + Math.sin(i) * 1.5, 62 + i * 8, 5.5 - i * 0.5, 5.4), hc, INK, 1.5); P(c, ell(27, 104, 3.4, 3), '#c0392f', INK, 1.3); c.restore(); } }
  if (h === 'twin') P(c, c2 => { c2.moveTo(26, 46); c2.bezierCurveTo(18, 70, 24, 88, 28, 94); c2.lineTo(40, 84); c2.lineTo(60, 84); c2.lineTo(72, 94); c2.bezierCurveTo(78, 84, 82, 70, 74, 46); c2.closePath(); }, hc);
  if (h === 'bunF') P(c, c2 => { c2.moveTo(27, 46); c2.bezierCurveTo(22, 64, 26, 76, 32, 80); c2.lineTo(68, 80); c2.bezierCurveTo(74, 76, 80, 64, 73, 46); c2.closePath(); }, hc);
}
function frontHair(c, L) {
  const h = L.hair, hc = L.hairC || '#222', hi = shade(hc, 0.22);
  const cap = (f, fill = hc) => P(c, f, grad(c, 30, 14, 70, 50, hi, fill));
  if (h === 'bald') { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(58, 27, 9, 5, 0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(60,40,30,.5)'; for (const [x, y] of [[44, 24], [50, 23], [56, 24], [47, 29], [53, 29]]) { c.beginPath(); c.arc(x, y, 1.2, 0, 7); c.fill(); } return; }
  if (h === 'ironMask') { P(c, c2 => { c2.moveTo(23, 44); c2.bezierCurveTo(22, 14, 78, 14, 77, 44); c2.bezierCurveTo(77, 68, 62, 78, 50, 78); c2.bezierCurveTo(38, 78, 23, 68, 23, 44); c2.closePath(); }, grad(c, 24, 14, 76, 78, '#a4abb4', '#4d525b')); c.fillStyle = '#14161a'; c.beginPath(); c.ellipse(43, 51, 5, 3.2, 0, 0, 7); c.ellipse(63, 51, 5, 3.2, 0, 0, 7); c.fill(); c.strokeStyle = '#33373e'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(46 + i * 5, 65); c.lineTo(46 + i * 5, 71); c.stroke(); } c.fillStyle = '#e8ecf0'; c.beginPath(); c.arc(44, 51, 1.4, 0, 7); c.arc(64, 51, 1.4, 0, 7); c.fill(); return; }
  if (h === 'balding') { P(c, c2 => { c2.moveTo(23, 50); c2.bezierCurveTo(20, 34, 26, 26, 32, 26); c2.quadraticCurveTo(28, 36, 29, 52); c2.closePath(); }, hc); P(c, c2 => { c2.moveTo(77, 50); c2.bezierCurveTo(80, 34, 74, 26, 68, 26); c2.quadraticCurveTo(72, 36, 72, 52); c2.closePath(); }, hc); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(56, 25, 9, 4, 0.3, 0, 7); c.fill(); return; }
  if (h === 'nunHat') { P(c, c2 => { c2.moveTo(22, 46); c2.bezierCurveTo(20, 10, 80, 10, 78, 46); c2.quadraticCurveTo(66, 34, 50, 34); c2.quadraticCurveTo(34, 34, 22, 46); c2.closePath(); }, '#6d7884'); P(c, c2 => { c2.moveTo(23, 42); c2.quadraticCurveTo(36, 31, 52, 31); c2.quadraticCurveTo(68, 31, 77, 42); c2.lineTo(78, 47); c2.quadraticCurveTo(66, 36, 51, 36); c2.quadraticCurveTo(36, 36, 22, 47); c2.closePath(); }, '#dfe4e8'); return; }
  if (h === 'queue') { P(c, c2 => { c2.moveTo(24, 44); c2.bezierCurveTo(22, 16, 78, 16, 76, 40); c2.quadraticCurveTo(64, 24, 50, 25); c2.quadraticCurveTo(34, 26, 24, 44); c2.closePath(); }, hc); return; }
  if (h === 'mane') { cap(c2 => { c2.moveTo(24, 48); c2.bezierCurveTo(20, 12, 80, 12, 76, 48); c2.lineTo(70, 36); c2.lineTo(62, 42); c2.lineTo(54, 33); c2.lineTo(44, 42); c2.lineTo(36, 34); c2.lineTo(30, 44); c2.closePath(); }); return; }
  // 发髻类
  if (['topknot', 'crown', 'scholar', 'daoist'].includes(h)) {
    P(c, ell(50, 13, 9, 8.5), hc);
    if (h === 'crown') { P(c, poly(39, 18, 37, 4, 44, 10, 50, 0, 56, 10, 63, 4, 61, 18), '#e8c44c', INK, 1.7); P(c, ell(50, 12, 2.6, 2.6), '#c0392f', INK, 1); }
    if (h === 'topknot') { P(c, c2 => c2.roundRect(41, 17, 18, 5, 2), L.robe.t, INK, 1.4); }
    if (h === 'daoist') { c.strokeStyle = '#8a5a2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(34, 13); c.lineTo(66, 10); c.stroke(); }
    if (h === 'scholar') { P(c, c2 => { c2.moveTo(36, 22); c2.quadraticCurveTo(34, 4, 50, 3); c2.quadraticCurveTo(66, 4, 64, 22); c2.closePath(); }, L.robe.t, INK, 1.7); c.strokeStyle = shade(L.robe.t, 0.4); c.lineWidth = 1.4; c.beginPath(); c.moveTo(50, 5); c.lineTo(50, 20); c.stroke(); P(c, c2 => { c2.moveTo(35, 20); c2.quadraticCurveTo(22, 34, 20, 52); c2.lineTo(26, 50); c2.quadraticCurveTo(28, 34, 38, 23); c2.closePath(); }, L.robe.t, INK, 1.3); }
    cap(c2 => { c2.moveTo(23, 50); c2.bezierCurveTo(18, 14, 82, 14, 77, 50); c2.quadraticCurveTo(76, 40, 70, 34); c2.quadraticCurveTo(60, 28, 52, 30); c2.quadraticCurveTo(38, 28, 30, 36); c2.quadraticCurveTo(25, 42, 23, 50); c2.closePath(); });
    return;
  }
  if (h === 'loose' || h === 'long') {
    cap(c2 => { c2.moveTo(22, 58); c2.bezierCurveTo(14, 12, 86, 10, 78, 58); c2.quadraticCurveTo(77, 44, 70, 36); c2.quadraticCurveTo(66, 44, 62, 34); c2.quadraticCurveTo(52, 44, 46, 32); c2.quadraticCurveTo(38, 46, 31, 38); c2.quadraticCurveTo(25, 46, 22, 58); c2.closePath(); });
    if (h === 'long') { P(c, c2 => { c2.moveTo(24, 44); c2.quadraticCurveTo(20, 64, 26, 80); c2.quadraticCurveTo(31, 66, 30, 46); c2.closePath(); }, hc, INK, 1.5); }
    P(c, ell(50, 17, 8, 6.5), hc); P(c, c2 => { c2.moveTo(40, 22); c2.quadraticCurveTo(50, 18, 60, 22); c2.lineTo(59, 26); c2.quadraticCurveTo(50, 22, 41, 26); c2.closePath(); }, L.robe.t, INK, 1.2);
    return;
  }
  if (h === 'messy' || h === 'messyW') { cap(c2 => { c2.moveTo(22, 54); c2.bezierCurveTo(14, 30, 24, 14, 36, 14); c2.lineTo(38, 8); c2.lineTo(45, 13); c2.lineTo(52, 6); c2.lineTo(57, 13); c2.lineTo(66, 9); c2.lineTo(67, 17); c2.bezierCurveTo(80, 22, 82, 40, 77, 54); c2.lineTo(72, 38); c2.lineTo(65, 44); c2.lineTo(60, 34); c2.lineTo(50, 42); c2.lineTo(44, 33); c2.lineTo(36, 43); c2.lineTo(29, 38); c2.closePath(); }); return; }
  // 女子
  if (h === 'bunF') { P(c, ell(34, 16, 10, 10), hc); P(c, ell(66, 16, 10, 10), hc); }
  if (h === 'twin') { for (const s of [-1, 1]) { P(c, ell(50 + s * 25, 22, 9.5, 11, s * 0.4), hc); c.strokeStyle = '#c0392f'; c.lineWidth = 2.6; c.beginPath(); c.arc(50 + s * 20, 27, 5, 0, 7); c.stroke(); } }
  if (h === 'longF') { P(c, ell(50, 11, 11, 8), hc); P(c, ell(38, 15, 6, 6), hc); P(c, ell(62, 15, 6, 6), hc); }
  if (h === 'tailF') { P(c, ell(38, 13, 9, 8), hc); P(c, c2 => c2.roundRect(31, 17, 13, 5, 2), '#d7a94a', INK, 1.3); }
  cap(c2 => { c2.moveTo(22, 62); c2.bezierCurveTo(14, 12, 86, 12, 78, 62); c2.quadraticCurveTo(76, 48, 71, 40); c2.quadraticCurveTo(62, 38, 55, 29); c2.quadraticCurveTo(46, 40, 30, 42); c2.quadraticCurveTo(25, 50, 22, 62); c2.closePath(); });
  c.strokeStyle = hi; c.lineWidth = 1.4; c.beginPath(); c.moveTo(34, 26); c.quadraticCurveTo(48, 18, 62, 24); c.stroke();
  if (h === 'longF') { c.strokeStyle = '#d7dfe4'; c.lineWidth = 2; c.beginPath(); c.moveTo(62, 8); c.lineTo(76, 2); c.stroke(); P(c, ell(77, 2, 2.6, 2.6), '#e8f0f4', INK, 1); }
}
function hat(c, L) {
  if (L.hat === 'douli') { P(c, c2 => { c2.moveTo(10, 36); c2.quadraticCurveTo(50, -12, 92, 36); c2.quadraticCurveTo(50, 26, 10, 36); c2.closePath(); }, grad(c, 0, 4, 0, 36, '#d8bc7c', '#9a7a3c')); c.strokeStyle = 'rgba(90,60,20,.4)'; c.lineWidth = 1; for (const x of [26, 38, 50, 62, 76]) { c.beginPath(); c.moveTo(50, 8); c.lineTo(x, 31); c.stroke(); } }
  if (L.hat === 'band') { P(c, c2 => { c2.moveTo(23, 38); c2.quadraticCurveTo(50, 22, 77, 36); c2.lineTo(77, 42); c2.quadraticCurveTo(50, 29, 23, 45); c2.closePath(); }, L.robe.t, INK, 1.6); }
  if (L.hat === 'qing') { P(c, c2 => { c2.moveTo(20, 36); c2.quadraticCurveTo(50, 22, 80, 34); c2.quadraticCurveTo(80, 24, 70, 22); c2.lineTo(30, 23); c2.quadraticCurveTo(20, 26, 20, 36); c2.closePath(); }, '#231d1c'); P(c, c2 => { c2.moveTo(28, 24); c2.quadraticCurveTo(50, 0, 72, 23); c2.quadraticCurveTo(50, 17, 28, 24); c2.closePath(); }, '#b5352a'); P(c, ell(50, 10, 4, 4.4), '#f2d27a', INK, 1.4); }
  if (L.hat === 'fur') { P(c, c2 => { c2.moveTo(26, 28); c2.quadraticCurveTo(50, -8, 74, 27); c2.closePath(); }, '#8a5a34'); P(c, c2 => { c2.moveTo(18, 40); c2.quadraticCurveTo(18, 24, 50, 22); c2.quadraticCurveTo(82, 24, 82, 38); c2.quadraticCurveTo(50, 28, 18, 40); c2.closePath(); }, '#4b3524'); P(c, ell(50, 6, 4, 5), '#c0392f', INK, 1.3); }
  if (L.hat === 'general') { P(c, c2 => { c2.moveTo(20, 48); c2.bezierCurveTo(16, 6, 84, 6, 80, 48); c2.quadraticCurveTo(74, 34, 50, 33); c2.quadraticCurveTo(27, 34, 20, 48); c2.closePath(); }, grad(c, 20, 8, 80, 48, '#8b94a6', '#3a4254')); P(c, c2 => { c2.moveTo(50, 12); c2.bezierCurveTo(40, -4, 60, -10, 70, 2); c2.quadraticCurveTo(58, -2, 54, 12); c2.closePath(); }, '#8fa0c0', INK, 1.4); P(c, ell(51, 27, 4, 4), '#c8d4ea', INK, 1.2); }
  if (L.hat === 'feather') { P(c, c2 => { c2.moveTo(22, 36); c2.quadraticCurveTo(50, 18, 78, 34); c2.quadraticCurveTo(76, 10, 50, 10); c2.quadraticCurveTo(26, 10, 22, 36); c2.closePath(); }, '#f2e2a4'); P(c, c2 => { c2.moveTo(34, 16); c2.bezierCurveTo(24, -8, 36, -18, 44, -16); c2.bezierCurveTo(46, -4, 42, 8, 38, 16); c2.closePath(); }, '#3f9a68', INK, 1.4); c.strokeStyle = '#8a6a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 32); c.quadraticCurveTo(50, 20, 77, 31); c.stroke(); }
  if (L.hat === 'cap') { P(c, c2 => { c2.moveTo(28, 26); c2.quadraticCurveTo(30, 4, 50, 4); c2.quadraticCurveTo(70, 4, 72, 26); c2.quadraticCurveTo(50, 18, 28, 26); c2.closePath(); }, '#40342a'); }
}
function faceOf(c, L) {
  const fem = isF(L), sk = L.skin, e = L.eyes || 'round', bl = L.hair === 'ironMask'; if (bl) return;
  const ex1 = 43, ex2 = 63, ey = 52;
  // 眉
  c.strokeStyle = L.brow === 'longW' || L.brow === 'fall' ? '#e6e2d8' : shade((L.hairC && L.hairC.length === 7 ? L.hairC : '#2a2320'), -0.2); c.lineCap = 'round';
  const b = L.brow; c.lineWidth = b === 'thick' ? 3.4 : b === 'thin' ? 1.7 : 2.4;
  if (b && b !== 'none') for (const [x, s] of [[ex1, -1], [ex2, 1]]) {
    c.beginPath();
    if (b === 'slant') { c.moveTo(x + s * 6, 41); c.lineTo(x - s * 4, 44.5); }
    else if (b === 'fall') { c.strokeStyle = '#6a6e74'; c.lineWidth = 2.4; c.moveTo(x - s * 4, 42); c.lineTo(x + s * 7, 46); }
    else if (b === 'longW') { c.lineWidth = 2.6; c.moveTo(x - s * 4, 43); c.quadraticCurveTo(x + s * 5, 40, x + s * 9, 54); }
    else { c.moveTo(x - 5, b === 'thin' ? 43 : 44); c.quadraticCurveTo(x, b === 'thin' ? 40.5 : 41, x + 5.5, 43.5); }
    c.stroke();
  }
  // 眼
  for (const [x, s] of [[ex1, -1], [ex2, 1]]) {
    if (e === 'closed' || e === 'blind') { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 5, ey); c.quadraticCurveTo(x, ey + 3, x + 5, ey); c.stroke(); if (e === 'blind') { c.strokeStyle = 'rgba(140,50,40,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 3, ey - 7); c.lineTo(x + 2, ey + 8); c.stroke(); } continue; }
    if (e === 'smile') { c.strokeStyle = INK; c.lineWidth = 2.3; c.beginPath(); c.moveTo(x - 5.5, ey + 2); c.quadraticCurveTo(x, ey - 5.5, x + 5.5, ey + 2); c.stroke(); continue; }
    const big = fem ? 1.18 : 1, hgt = { round: 5.6, bright: 6.4, calm: 5, cold: 4, sharp: 4.2, lazy: 3.8, sly: 3.8, dreamy: 6.2 }[e] * big, wd = (fem ? 4.8 : 4.3);
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, ey, wd + 1.2, hgt, 0, 0, 7); c.fill();
    const iris = e === 'cold' ? '#3a4656' : e === 'dreamy' ? '#5a3f5c' : '#3a271c';
    c.save(); c.beginPath(); c.ellipse(x, ey, wd + 1.2, hgt, 0, 0, 7); c.clip();
    c.fillStyle = iris; c.beginPath(); c.ellipse(x + 0.8, ey + 0.6, wd - 0.6, Math.max(hgt - 0.4, 4.2), 0, 0, 7); c.fill();
    c.fillStyle = '#120c0a'; c.beginPath(); c.arc(x + 0.8, ey + 0.6, 2.1, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 2.4, ey - 1.8, 1.7, 0, 7); c.arc(x - 1, ey + 2.6, 0.8, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = fem ? 2.4 : 2.2; c.beginPath(); const top = ey - hgt * 0.62;
    c.moveTo(x - wd - 1.4, ey - (s < 0 ? 0 : 0.5)); c.quadraticCurveTo(x, top - hgt * 0.75, x + wd + 1.6, ey - 0.6); c.stroke();
    if (fem) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + s * (wd + 1.2), ey - 1); c.lineTo(x + s * (wd + 4), ey - 4); c.stroke(); }
    if (e === 'sharp' || e === 'cold' || e === 'sly') { c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 3, ey + hgt); c.lineTo(x + 3.6, ey + hgt - 0.4); c.stroke(); }
  }
  // 鼻口
  c.strokeStyle = shade(sk, -0.4); c.lineWidth = L.bigNose ? 2.4 : 1.6; c.beginPath(); if (L.bigNose) { c.moveTo(51, 57); c.quadraticCurveTo(59, 61, 52, 62.5); } else { c.moveTo(54, 58.5); c.quadraticCurveTo(55.5, 60.5, 53, 61); } c.stroke();
  c.strokeStyle = fem ? '#b0403e' : '#7a3a30'; c.lineWidth = fem ? 2.3 : 2; c.beginPath();
  if (e === 'sly') { c.moveTo(48, 66.5); c.quadraticCurveTo(55, 69, 60, 64); } else if (e === 'cold' || e === 'sharp') { c.moveTo(49, 67); c.lineTo(58, 66.4); } else { c.moveTo(48.5, 65.8); c.quadraticCurveTo(53.5, 69.8, 58.5, 65.6); } c.stroke();
  if (fem) { c.fillStyle = 'rgba(232,110,100,.28)'; c.beginPath(); c.ellipse(37, 61, 5.4, 3.4, 0, 0, 7); c.ellipse(69, 61, 5, 3.4, 0, 0, 7); c.fill(); }
  // 须
  const bd = L.beard, hc = bd && bd.endsWith('W') ? '#efece4' : (L.hairC && L.hairC.length === 7 ? L.hairC : '#2a2320');
  if (bd === 'stubble') { c.fillStyle = 'rgba(40,30,26,.2)'; c.beginPath(); c.moveTo(29, 60); c.quadraticCurveTo(34, 78, 52, 79); c.quadraticCurveTo(70, 78, 75, 58); c.quadraticCurveTo(66, 62, 62, 63); c.quadraticCurveTo(53, 61, 46, 63); c.quadraticCurveTo(38, 63, 29, 60); c.fill(); }
  if (bd === 'mustache' || bd === 'goatee' || bd === 'long' || bd === 'longW' || bd === 'goateeW' || bd === 'short') { c.strokeStyle = hc; c.lineWidth = 2.4; c.beginPath(); c.moveTo(53, 63.5); c.quadraticCurveTo(46, 62.5, 42, 68); c.moveTo(54, 63.5); c.quadraticCurveTo(61, 62.5, 65, 67.5); c.stroke(); }
  if (bd === 'goatee' || bd === 'goateeW') P(c, c2 => { c2.moveTo(48, 72); c2.quadraticCurveTo(53, 74, 59, 71); c2.quadraticCurveTo(58, 86, 53, 92); c2.quadraticCurveTo(48, 84, 48, 72); }, hc, INK, 1.3);
  if (bd === 'long' || bd === 'longW') P(c, c2 => { c2.moveTo(34, 66); c2.quadraticCurveTo(40, 74, 52, 72); c2.quadraticCurveTo(66, 74, 72, 64); c2.bezierCurveTo(74, 88, 62, 98, 54, 106); c2.bezierCurveTo(44, 98, 33, 88, 34, 66); c2.closePath(); }, grad(c, 0, 66, 0, 106, hc, shade(hc, bd === 'longW' ? -0.1 : 0.15)), INK, 1.5);
  if (bd === 'short') P(c, c2 => { c2.moveTo(40, 72); c2.quadraticCurveTo(53, 78, 67, 70); c2.quadraticCurveTo(62, 84, 53, 85); c2.quadraticCurveTo(44, 84, 40, 72); }, hc, INK, 1.3);
  if (bd === 'full' || bd === 'mane') P(c, c2 => { c2.moveTo(25, 54); c2.quadraticCurveTo(32, 62, 44, 63); c2.quadraticCurveTo(53, 60.5, 62, 63); c2.quadraticCurveTo(73, 62, 77, 52); c2.lineTo(77, 66); c2.lineTo(70, 74); c2.lineTo(68, 82); c2.lineTo(60, 82); c2.lineTo(54, 89); c2.lineTo(46, 83); c2.lineTo(38, 83); c2.lineTo(35, 75); c2.lineTo(27, 68); c2.closePath(); }, hc, INK, 1.5);
  if (bd === 'full' || bd === 'mane') { c.strokeStyle = '#8a3a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(48, 69); c.lineTo(58, 68.5); c.stroke(); }
}
const isF = L => ['bunF', 'twin', 'longF', 'braidF', 'tailF'].includes(L.hair);
export const isFemale = isF;

// pose: idle | strike | cast
export function drawChar(c, L, pose = 'idle') {
  if (!L._lit) { L._lit = 1; if (!isF(L) && L.skin[0] === '#') { const n = parseInt(L.skin.slice(1), 16), f = v => Math.round(v + (255 - v) * 0.2).toString(16).padStart(2, '0'); L.skin = '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); } }
  const fem = isF(L), R = L.robe, s = R.s, bw = L.build || 1;
  const main = grad(c, 28, 74, 74, 126, shade(R.m, 0.16), shade(R.m, -0.2));
  c.lineJoin = 'round'; c.lineCap = 'round';
  if ((L.extra || []).includes('halo')) { c.save(); c.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { c.strokeStyle = ['#f2d27a', '#b0a8e0', '#8fd0f0'][i]; c.lineWidth = 2; c.beginPath(); c.ellipse(50, 50, 40 + i * 5, 40 + i * 5, 0, 0.5 + i, 5.2 + i); c.stroke(); } c.restore(); }
  backHair(c, L);
  if ((L.extra || []).includes('ribbon')) { c.strokeStyle = 'rgba(240,246,250,.95)'; c.lineWidth = 4; c.beginPath(); c.moveTo(34, 84); c.bezierCurveTo(6, 70, 4, 110, 12, 124); c.moveTo(68, 84); c.bezierCurveTo(96, 76, 92, 104, 94, 122); c.stroke(); }
  // 躯干缩放
  c.save(); c.translate(50, 0); c.scale(bw, 1); c.translate(-50, 0);
  const short = s === 'short' || s === 'armor' || s === 'fur' || s === 'beggar';
  // 脚
  if (short) { P(c, c2 => { c2.roundRect(35, 112, 12, 18, 4); }, shade(R.t, -0.25)); P(c, c2 => { c2.roundRect(53, 112, 12, 18, 4); }, shade(R.t, -0.25)); P(c, c2 => c2.roundRect(33, 125, 15, 9, 4), '#2c2420'); P(c, c2 => c2.roundRect(52, 125, 16, 9, 4), '#2c2420'); }
  else { P(c, ell(43, 130, 8, 5), '#2c2420'); P(c, ell(58, 130, 8, 5), '#2c2420'); }
  // 后臂
  const oneArm = (L.extra || []).includes('oneArm');
  const sleeve = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a); P(c, c2 => { c2.moveTo(x0 + nx * 7, y0 + ny * 7); c2.lineTo(x1 + nx * w, y1 + ny * w); c2.lineTo(x1 - nx * w, y1 - ny * w); c2.lineTo(x0 - nx * 7, y0 - ny * 7); c2.closePath(); }, main, INK, 2); c.strokeStyle = R.t; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x1 + nx * w * 0.9, y1 + ny * w * 0.9); c.lineTo(x1 - nx * w * 0.9, y1 - ny * w * 0.9); c.stroke(); };
  const wide = s === 'robe' || s === 'dress' || s === 'imperial' || s === 'kasaya' ? 9 : 6.5;
  const hand = (x, y) => P(c, ell(x, y, 4.6, 4.6), L.skin, INK, 1.8);
  const back = pose === 'strike' ? [22, 92] : pose === 'cast' ? [18, 64] : [22, 102];
  if (oneArm) { P(c, c2 => { c2.moveTo(34, 78); c2.quadraticCurveTo(20, 92, 22, 114); c2.lineTo(30, 112); c2.lineTo(38, 88); c2.closePath(); }, main, INK, 2); }
  else { sleeve(34, 80, back[0], back[1], wide); hand(back[0] - 1, back[1] + (pose === 'cast' ? -6 : 6)); }
  // 袍身
  if (short) P(c, c2 => { c2.moveTo(33, 74); c2.quadraticCurveTo(28, 96, 29, 116); c2.quadraticCurveTo(50, 121, 71, 116); c2.quadraticCurveTo(72, 96, 67, 74); c2.closePath(); }, main);
  else if (fem) P(c, c2 => { c2.moveTo(35, 74); c2.quadraticCurveTo(36, 92, 34, 98); c2.quadraticCurveTo(26, 114, 23, 130); c2.quadraticCurveTo(50, 136, 77, 130); c2.quadraticCurveTo(74, 114, 66, 98); c2.quadraticCurveTo(64, 92, 65, 74); c2.closePath(); }, main);
  else P(c, c2 => { c2.moveTo(33, 74); c2.quadraticCurveTo(29, 102, 25, 129); c2.quadraticCurveTo(50, 135, 75, 129); c2.quadraticCurveTo(71, 102, 67, 74); c2.closePath(); }, main);
  // 下摆、衣缝
  c.strokeStyle = shade(R.m, -0.34); c.lineWidth = 1.4; c.beginPath(); if (short) { c.moveTo(52, 100); c.lineTo(52, 117); } else { c.moveTo(52, 100); c.quadraticCurveTo(54, 118, 52, 131); c.moveTo(40, 104); c.quadraticCurveTo(37, 118, 36, 130); c.moveTo(63, 104); c.quadraticCurveTo(65, 118, 66, 130); } c.stroke();
  c.strokeStyle = R.t; c.lineWidth = 3; c.beginPath(); if (short) { c.moveTo(30.5, 114); c.quadraticCurveTo(50, 119, 69.5, 114); } else { const a = fem ? 24.5 : 26.5; c.moveTo(a, 127); c.quadraticCurveTo(50, 133, 100 - a, 127); } c.stroke();
  // 衣领
  if (s === 'kasaya') { P(c, c2 => { c2.moveTo(38, 72); c2.lineTo(62, 72); c2.lineTo(70, 98); c2.lineTo(58, 130); c2.lineTo(28, 127); c2.quadraticCurveTo(40, 96, 38, 72); c2.closePath(); }, grad(c, 30, 74, 70, 126, shade(R.i, 0.1), R.i), INK, 1.7); c.strokeStyle = shade(R.t, 0); c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(38 - i * 2.4, 84 + i * 11); c.lineTo(67 - i * 2, 88 + i * 10); } c.moveTo(48, 74); c.lineTo(42, 127); c.moveTo(57, 74); c.lineTo(56, 128); c.stroke(); for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.44; P(c, ell(52 + Math.cos(a) * 15, 78 + Math.sin(a) * 12, 2.6, 2.6), '#6e3f22', INK, 1); } }
  else {
    P(c, c2 => { c2.moveTo(40, 72); c2.lineTo(53, 92); c2.lineTo(64, 72); c2.closePath(); }, R.i, null);
    c.strokeStyle = INK; c.lineWidth = 6.4; c.beginPath(); c.moveTo(63, 73); c.lineTo(47, 99); c.moveTo(40, 73); c.lineTo(53, 92); c.stroke();
    c.strokeStyle = R.t; c.lineWidth = 3.8; c.beginPath(); c.moveTo(63, 73); c.lineTo(47, 99); c.moveTo(40, 73); c.lineTo(52, 91); c.stroke();
    if (s === 'armor') { P(c, c2 => { c2.moveTo(32, 76); c2.lineTo(42, 75); c2.lineTo(52, 88); c2.lineTo(62, 75); c2.lineTo(68, 76); c2.lineTo(70, 98); c2.quadraticCurveTo(50, 104, 30, 98); c2.closePath(); }, grad(c, 30, 76, 70, 100, shade(R.t, 0.35), R.t), INK, 1.8); c.strokeStyle = shade(R.t, -0.35); c.lineWidth = 1.1; for (let y = 84; y < 100; y += 5) { c.beginPath(); for (let x = 33; x < 69; x += 6) { c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + 4, x + 6, y); } c.stroke(); } }
    if (s === 'fur') { c.fillStyle = '#c8ae84'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(30, 74); for (let i = 0; i <= 8; i++) c.lineTo(30 + i * 2.6, 80 + (i % 2) * 4 + i * 1.6); c.lineTo(46, 74); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(70, 74); for (let i = 0; i <= 6; i++) c.lineTo(70 - i * 2.4, 80 + (i % 2) * 4 + i * 1.6); c.lineTo(58, 74); c.closePath(); c.fill(); c.stroke(); }
    if (s === 'beggar') { for (const [x, y, col] of [[38, 106, '#a08a5c'], [60, 110, '#6f7a5c'], [62, 88, '#93765a']]) { P(c, c2 => c2.rect(x - 5, y - 4, 10, 8), col, shade(col, -0.4), 1.2); } }
    if (s === 'imperial') { c.strokeStyle = R.t; c.lineWidth = 1.8; c.beginPath(); c.arc(51, 114, 8, 0.4, 5.4); c.arc(52, 114, 4, 0.2, 4.4); c.stroke(); }
    // 腰带
    P(c, c2 => { c2.moveTo(31, 97); c2.quadraticCurveTo(50, 102, 69, 97); c2.lineTo(69.5, 103); c2.quadraticCurveTo(50, 108, 30.5, 103); c2.closePath(); }, R.t, INK, 1.6);
    P(c, c2 => { c2.moveTo(45, 103); c2.lineTo(43, 118); c2.lineTo(48, 118); c2.lineTo(49, 104); c2.closePath(); }, shade(R.t, 0.2), INK, 1.2);
  }
  const ex = L.extra || [];
  if (ex.includes('flameMark')) { P(c, c2 => { c2.moveTo(58, 92); c2.quadraticCurveTo(52, 86, 57, 80); c2.quadraticCurveTo(58, 84, 61, 80); c2.quadraticCurveTo(66, 88, 58, 92); }, '#c0392f', INK, 1); }
  if (ex.includes('gourd') || ex.includes('gourdR')) { P(c, ell(30, 110, 6.5, 7.5), '#c8843a', INK, 1.6); P(c, ell(30, 100, 4, 4.4), '#c8843a', INK, 1.6); P(c, c2 => c2.roundRect(28.4, 93, 3.4, 4, 1), '#7a3a20', INK, 1); c.strokeStyle = '#c0392f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(26, 103.6); c.lineTo(34, 103.6); c.stroke(); }
  if (ex.includes('feather')) { c.fillStyle = '#3a3f4a'; for (const x of [34, 64]) P(c, c2 => { c2.moveTo(x, 74); c2.quadraticCurveTo(x - 10, 84, x - 4, 96); c2.quadraticCurveTo(x + 4, 86, x + 4, 74); }, '#4a4f5c', INK, 1.2); }
  // 头
  c.restore();
  if (ex.includes('furCollar')) P(c, c2 => { c2.moveTo(30, 72); for (let i = 0; i <= 10; i++) c2.lineTo(30 + i * 4, 79 + (i % 2) * 4); c2.lineTo(70, 70); c2.closePath(); }, '#e8dcc0', INK, 1.5);
  P(c, ell(26, 54, 4.6, 6), L.skin, INK, 1.8);
  P(c, c2 => { c2.moveTo(24, 46); c2.bezierCurveTo(22, 16, 80, 16, 77, 47); c2.bezierCurveTo(77, 64, 64, 77, 53, 77); c2.bezierCurveTo(40, 77, 25, 66, 24, 46); c2.closePath(); }, grad(c, 30, 20, 70, 78, shade(L.skin, 0.1), shade(L.skin, -0.06)));
  faceOf(c, L);
  if (ex.includes('rouge')) { c.fillStyle = '#c22f3a'; c.beginPath(); c.ellipse(53.5, 37, 2, 4, 0, 0, 7); c.fill(); }
  frontHair(c, L); hat(c, L);
  if (ex.includes('flower')) { for (let i = 0; i < 5; i++) { const a = i * 1.256; P(c, ell(70 + Math.cos(a) * 4.4, 26 + Math.sin(a) * 4.4, 3.4, 3.4), '#f29aa8', INK, 1); } P(c, ell(70, 26, 2.4, 2.4), '#f2d23c', INK, 1); }
  if (ex.includes('veil')) { c.fillStyle = 'rgba(190,160,205,.5)'; c.beginPath(); c.moveTo(28, 59); c.quadraticCurveTo(52, 65, 77, 57); c.quadraticCurveTo(76, 78, 53, 86); c.quadraticCurveTo(32, 80, 28, 59); c.fill(); }
  // 前臂与兵器
  const fr = pose === 'strike' ? [86, 84] : pose === 'cast' ? [84, 60] : [77, 100];
  c.save(); c.translate(50, 0); c.scale(bw, 1); c.translate(-50, 0);
  sleeve(66, 80, fr[0], fr[1], wide * 0.95); c.restore();
  const hx = 50 + (fr[0] - 50) * bw + (pose === 'strike' ? 5 : 2), hy = fr[1] + (pose === 'cast' ? -5 : pose === 'strike' ? 1 : 5);
  if (L.weapon && L.weapon !== 'fist' && L.weapon !== 'none') {
    c.save(); c.translate(hx, hy);
    const longw = ['staff', 'staffG', 'bamboo', 'spear', 'snakestaff', 'broom'].includes(L.weapon);
    if (L.weapon === 'broom') c.rotate(pose === 'strike' ? 1 : 0.1); else c.rotate(pose === 'strike' ? (L.weapon === 'shield' || L.weapon === 'zither' || L.weapon === 'bow' ? 0 : 1.45) : pose === 'cast' ? -0.2 : longw ? 0.12 : 0.5);
    weapon(c, L, pose); c.restore();
    if (L.weapon === 'doubleblade') { c.save(); c.translate(back[0] - 1, back[1] + 4); c.rotate(-0.5); L = Object.assign({}, L, { weapon: 'sword' }); weapon(c, L, pose); c.restore(); }
  }
  hand(hx, hy);
}

// —— 缓存 ——
const cache = new Map();
export const SPR = { w: 160, h: 176, ox: 80, oy: 158 }; // 1 倍画布；人物约 100×140
export function sprite(unitId, look, pose, scale = 2) {
  const k = unitId + pose + scale; let v = cache.get(k); if (v) return v;
  v = document.createElement('canvas'); v.width = SPR.w * scale; v.height = SPR.h * scale;
  const c = v.getContext('2d'); c.scale(scale, scale); c.translate(SPR.ox - 50, SPR.oy - 134);
  drawChar(c, look, pose);
  if (look.ghost) { c.globalCompositeOperation = 'source-atop'; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(120,150,210,.28)'; c.fillRect(0, 0, v.width, v.height); }
  cache.set(k, v); return v;
}
// 半身像
export function portrait(unitId, look, size = 256, mood) {
  const k = 'P' + unitId + size; let v = cache.get(k); if (v) return v;
  v = document.createElement('canvas'); v.width = v.height = size; const c = v.getContext('2d');
  const s = size / 100; c.scale(s, s);
  c.save(); c.translate(50, 52); c.scale(1.02, 1.02); c.translate(-51, -49);
  drawChar(c, look, 'idle'); c.restore();
  cache.set(k, v); return v;
}
export function face(unitId, look, size = 96) { // 圆头像
  const k = 'F' + unitId + size; let v = cache.get(k); if (v) return v;
  v = document.createElement('canvas'); v.width = v.height = size; const c = v.getContext('2d');
  const s = size / 76; c.scale(s, s); c.translate(-13, -8); drawChar(c, look, 'idle'); cache.set(k, v); return v;
}
