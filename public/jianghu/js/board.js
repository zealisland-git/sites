// 战场：等距视角绘制、镜头、特效与动画播放
import { TERRAIN } from './terrain.js';
import { UNITS } from './units.js';
import { SKILLS } from './skills.js';
import { STATUS } from './engine.js';
import { sprite, SPR, shade } from './sprites.js';
import { paint } from './scenes.js';

const TW = 72, TH = 38, HH = 15, SC = 2;
const ATTR_C = { gang: '#d8663a', rou: '#4a86b8', qiao: '#5a9a4e' };
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const PAL = {
  grass: ['#b3c483', '#8a6f50'], dirt: ['#d2b98c', '#8a6b4a'], stone: ['#d2cab8', '#8c8272'], wood: ['#c69a66', '#7a5432'], carpet: ['#b8473c', '#6e2a22'],
  snow: ['#f3f6f8', '#a8b6c2'], deepsnow: ['#e3ebf1', '#98a8b6'], ice: ['#c4e2ee', '#8ab0c4'], sand: ['#ecd9a6', '#b09460'], board: ['#dcbb7c', '#8a6432'],
  brick: ['#bcab92', '#7c6a56'], water: ['#86b6bc', '#5a8a94'], wall: ['#6a6058', '#c9b89a'], rift: ['#3a2c66', '#2a1f4c'],
};
const tcache = new Map();
function tileSprite(type, v, dl, dr) {
  const k = type + v + '_' + dl + '_' + dr; let s = tcache.get(k); if (s) return s;
  const d = Math.max(dl, dr, 0), cv = document.createElement('canvas'); cv.width = (TW + 4) * SC; cv.height = (TH + d * HH + 8) * SC;
  const c = cv.getContext('2d'); c.scale(SC, SC); c.translate(TW / 2 + 2, TH / 2 + 2);
  const r = rng(v * 97 + type.length * 31 + type.charCodeAt(0)); const [top, side] = PAL[type] || PAL.grass;
  // 侧面
  const face = (dd, sx, dark) => {
    if (dd <= 0) return; const hh = dd * HH;
    c.save(); c.beginPath(); c.moveTo(sx * TW / 2, 0); c.lineTo(0, TH / 2); c.lineTo(0, TH / 2 + hh); c.lineTo(sx * TW / 2, hh); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, 0, 0, TH / 2 + hh); g.addColorStop(0, shade(side, dark + 0.12)); g.addColorStop(1, shade(side, dark - 0.3)); c.fillStyle = g; c.fillRect(-TW, -TH, TW * 2, TH * 2 + hh);
    const natural = ['grass', 'dirt', 'snow', 'deepsnow', 'sand', 'ice', 'rift', 'water'].includes(type);
    if (natural) { for (let i = 0; i < 6 + dd * 5; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.1)'; const x = sx * r() * TW / 2, y = r() * (hh + TH / 2); c.beginPath(); c.ellipse(x, y, 3 + r() * 7, 2 + r() * 3, 0, 0, 7); c.fill(); } c.strokeStyle = 'rgba(40,26,18,.28)'; c.lineWidth = 1; for (let i = 0; i < dd + 1; i++) { const x = sx * r() * TW / 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 8, hh + TH / 2); c.stroke(); }
      if (type === 'grass' || type.includes('snow')) { c.fillStyle = type === 'grass' ? '#8fa564' : '#fff'; for (let i = 0; i <= 8; i++) { const t = i / 8, x = sx * (TW / 2) * (1 - t), y = TH / 2 * t; c.beginPath(); c.ellipse(x, y, 5.4, 3 + r() * 4, 0, 0, 7); c.fill(); } } }
    else { c.strokeStyle = 'rgba(30,20,14,.28)'; c.lineWidth = 1; const st = type === 'wood' ? 0 : 1; for (let y = 0; y <= hh + 2; y += HH / 2) { c.beginPath(); c.moveTo(sx * TW / 2, y); c.lineTo(0, y + TH / 2); c.stroke(); if (st) for (let i = 0; i < 3; i++) { const t = (i + ((y / (HH / 2)) % 2) * 0.5 + 0.2) / 3; c.beginPath(); c.moveTo(sx * TW / 2 * (1 - t), y + TH / 2 * t); c.lineTo(sx * TW / 2 * (1 - t), y + TH / 2 * t + HH / 2); c.stroke(); } }
      if (type === 'wall') { c.fillStyle = 'rgba(90,40,30,.55)'; c.beginPath(); c.moveTo(sx * TW / 2, hh - 6); c.lineTo(0, TH / 2 + hh - 6); c.lineTo(0, TH / 2 + hh); c.lineTo(sx * TW / 2, hh); c.fill(); c.fillStyle = '#4a423c'; c.beginPath(); c.moveTo(sx * TW / 2, 0); c.lineTo(0, TH / 2); c.lineTo(0, TH / 2 + 7); c.lineTo(sx * TW / 2, 7); c.fill(); } }
    c.restore(); c.strokeStyle = 'rgba(40,28,20,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx * TW / 2, 0); c.lineTo(sx * TW / 2, hh); c.moveTo(0, TH / 2); c.lineTo(0, TH / 2 + hh); c.stroke();
  };
  face(dl, -1, -0.02); face(dr, 1, -0.2);
  // 顶面
  c.save(); c.beginPath(); c.moveTo(0, -TH / 2); c.lineTo(TW / 2, 0); c.lineTo(0, TH / 2); c.lineTo(-TW / 2, 0); c.closePath();
  const g = c.createLinearGradient(-TW / 2, -TH / 2, TW / 2, TH / 2); g.addColorStop(0, shade(top, 0.12)); g.addColorStop(1, shade(top, -0.07)); c.fillStyle = g; c.fill(); c.clip();
  const iso = (u, w) => [(u - w) * TW / 2, (u + w) * TH / 2]; // u,w∈[-.5,.5]
  const line = (a, b, cc, d2) => { const p = iso(a, b), q = iso(cc, d2); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
  if (type === 'grass') { for (let i = 0; i < 16; i++) { const p = iso(r() - 0.5, r() - 0.5); c.strokeStyle = r() < 0.5 ? 'rgba(80,104,44,.5)' : 'rgba(224,232,170,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + (r() - 0.5) * 4, p[1] - 2 - r() * 4); c.stroke(); } if (v === 3) for (let i = 0; i < 3; i++) { const p = iso(r() - 0.5, r() - 0.5); c.fillStyle = ['#f2e2a0', '#e8a0a8', '#fff'][i]; c.beginPath(); c.arc(p[0], p[1], 1.6, 0, 7); c.fill(); } }
  else if (type === 'dirt' || type === 'sand') for (let i = 0; i < 12; i++) { const p = iso(r() - 0.5, r() - 0.5); c.fillStyle = r() < 0.5 ? 'rgba(110,80,44,.25)' : 'rgba(255,246,220,.45)'; c.beginPath(); c.ellipse(p[0], p[1], 1 + r() * 2.6, 0.8 + r(), 0, 0, 7); c.fill(); }
  else if (type === 'stone') { c.strokeStyle = 'rgba(70,60,48,.34)'; c.lineWidth = 1; if (v % 2) { line(-0.5, 0, 0.5, 0); line(0, -0.5, 0, 0); line(0.2, 0, 0.2, 0.5); } else { line(0, -0.5, 0, 0.5); line(-0.5, -0.1, 0, -0.1); line(0, 0.15, 0.5, 0.15); } c.fillStyle = 'rgba(60,50,40,.1)'; for (let i = 0; i < 4; i++) { const p = iso(r() - 0.5, r() - 0.5); c.beginPath(); c.arc(p[0], p[1], 1 + r() * 2, 0, 7); c.fill(); } }
  else if (type === 'wood') { c.strokeStyle = 'rgba(70,40,20,.45)'; c.lineWidth = 1; for (const y of [-0.25, 0, 0.25]) line(-0.5, y, 0.5, y); c.strokeStyle = 'rgba(70,40,20,.2)'; for (const y of [-0.38, -0.12, 0.14, 0.37]) line(-0.4, y, 0.3, y + 0.02); }
  else if (type === 'carpet') { c.strokeStyle = 'rgba(242,206,110,.5)'; c.lineWidth = 1.4; line(-0.3, 0, 0, -0.3); line(0, -0.3, 0.3, 0); line(0.3, 0, 0, 0.3); line(0, 0.3, -0.3, 0); c.fillStyle = 'rgba(242,206,110,.35)'; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); }
  else if (type === 'snow' || type === 'deepsnow') { for (let i = 0; i < 7; i++) { const p = iso(r() - 0.5, r() - 0.5); c.fillStyle = 'rgba(160,184,206,.28)'; c.beginPath(); c.ellipse(p[0], p[1], 4 + r() * 6, 1.6 + r() * 1.4, 0, 0, 7); c.fill(); } if (type === 'deepsnow') { c.fillStyle = 'rgba(255,255,255,.95)'; for (const [a, b] of [[-0.2, -0.1], [0.2, 0.1], [-0.05, 0.25]]) { const p = iso(a, b); c.beginPath(); c.ellipse(p[0], p[1] - 2, 13, 6, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(140,166,190,.6)'; c.lineWidth = 1; c.beginPath(); c.ellipse(p[0], p[1], 13, 6, 0, 0.2, 2.9); c.stroke(); } } }
  else if (type === 'ice') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4; line(-0.35, -0.1, 0.1, -0.2); line(-0.1, 0.25, 0.3, 0.1); c.strokeStyle = 'rgba(90,140,170,.4)'; c.lineWidth = 1; line(-0.2, -0.4, 0.1, 0.1); line(0.1, 0.1, 0.4, 0.2); line(0.1, 0.1, -0.05, 0.4); }
  else if (type === 'board') { c.strokeStyle = 'rgba(60,36,14,.8)'; c.lineWidth = 1.3; line(-0.5, 0, 0.5, 0); line(0, -0.5, 0, 0.5); if (v === 2) { c.fillStyle = 'rgba(60,36,14,.85)'; c.beginPath(); c.ellipse(0, 0, 3, 1.7, 0, 0, 7); c.fill(); } }
  else if (type === 'brick') { c.strokeStyle = 'rgba(60,46,34,.35)'; c.lineWidth = 1; for (const y of [-0.25, 0, 0.25]) line(-0.5, y, 0.5, y); line(-0.2, -0.5, -0.2, -0.25); line(0.1, -0.25, 0.1, 0); line(-0.2, 0, -0.2, 0.25); line(0.1, 0.25, 0.1, 0.5); }
  else if (type === 'wall') { c.strokeStyle = 'rgba(255,245,220,.2)'; c.lineWidth = 2; for (const y of [-0.36, -0.18, 0, 0.18, 0.36]) line(-0.5, y, 0.5, y); }
  c.restore();
  if (type !== 'water') { c.strokeStyle = 'rgba(60,44,30,.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -TH / 2); c.lineTo(TW / 2, 0); c.lineTo(0, TH / 2); c.lineTo(-TW / 2, 0); c.closePath(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-TW / 2 + 1, 0); c.lineTo(0, -TH / 2 + 1); c.lineTo(TW / 2 - 1, 0); c.stroke(); }
  tcache.set(k, cv); return cv;
}
// 地物：原点为格心
const OBJ = {
  pine(c, r, snow) { c.lineCap = 'round'; c.strokeStyle = '#4a3626'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(-4, -18, 2, -44); c.stroke(); for (let i = 0; i < 5; i++) { const y = -18 - i * 11, w = 25 - i * 3.6; c.fillStyle = snow ? '#7c9490' : ['#3f5a3c', '#4c6a44'][i % 2]; c.strokeStyle = 'rgba(30,40,28,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w, y + 5); c.quadraticCurveTo(-w * 0.5, y - 12, 0, y - 14); c.quadraticCurveTo(w * 0.5, y - 12, w, y + 5); c.quadraticCurveTo(0, y + 11, -w, y + 5); c.fill(); c.stroke(); if (snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-w * 0.8, y); c.quadraticCurveTo(-w * 0.4, y - 13, 0, y - 14); c.quadraticCurveTo(w * 0.5, y - 12, w * 0.8, y); c.quadraticCurveTo(w * 0.3, y - 6, 0, y - 3); c.quadraticCurveTo(-w * 0.3, y - 6, -w * 0.8, y); c.fill(); } } },
  snowpine(c, r) { OBJ.pine(c, r, true); },
  bamboo(c, r) { for (const [x, y, h] of [[-14, 2, 52], [-4, -6, 62], [8, 4, 48], [16, -3, 56], [2, 8, 40]]) { c.strokeStyle = r() < 0.5 ? '#6a8f4c' : '#7fa35a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - h); c.stroke(); c.strokeStyle = 'rgba(40,60,24,.5)'; c.lineWidth = 1; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x - 1.6, y - h * i / 5); c.lineTo(x + 4, y - h * i / 5); c.stroke(); } for (let i = 0; i < 5; i++) { const yy = y - h * (0.5 + r() * 0.5), s = r() < 0.5 ? -1 : 1; c.fillStyle = r() < 0.5 ? '#5a8040' : '#86ab5c'; c.beginPath(); c.moveTo(x + 2, yy); c.quadraticCurveTo(x + s * 8, yy - 3, x + s * 14, yy + 5); c.quadraticCurveTo(x + s * 7, yy + 3, x + 2, yy); c.fill(); } } },
  reed(c, r) { for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * 48, y = (r() - 0.5) * 20; c.strokeStyle = r() < 0.5 ? '#7a8f48' : '#a8b264'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y + 6); c.quadraticCurveTo(x + 2, y - 8, x + (r() - 0.3) * 12, y - 16 - r() * 8); c.stroke(); } },
  rock(c, r, snow) { const a = snow ? '#c4d0da' : '#9a9084', b = snow ? '#8494a4' : '#5c5248'; const g = c.createLinearGradient(-20, -30, 20, 10); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.strokeStyle = 'rgba(40,32,26,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-28, 6); c.lineTo(-24, -14); c.lineTo(-10, -30 - r() * 8); c.lineTo(4, -26); c.lineTo(16, -36 + r() * 10); c.lineTo(27, -10); c.lineTo(28, 6); c.quadraticCurveTo(0, 18, -28, 6); c.fill(); c.stroke(); c.strokeStyle = 'rgba(40,32,26,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, -28); c.lineTo(-6, -8); c.lineTo(-14, 8); c.moveTo(16, -32); c.lineTo(10, -12); c.lineTo(16, 8); c.moveTo(-6, -8); c.lineTo(10, -12); c.stroke(); if (snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-25, -12); c.lineTo(-10, -32); c.lineTo(4, -27); c.lineTo(16, -36); c.lineTo(26, -12); c.quadraticCurveTo(14, -20, 6, -14); c.quadraticCurveTo(-4, -22, -10, -14); c.quadraticCurveTo(-18, -16, -25, -12); c.fill(); } },
  snowrock(c, r) { OBJ.rock(c, r, true); },
  lovethorn(c, r) { for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 46, y = (r() - 0.5) * 20; c.strokeStyle = '#4f6a38'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x + 2, y - 8); c.stroke(); c.fillStyle = r() < 0.5 ? '#d8506a' : '#f08a98'; for (let k = 0; k < 5; k++) { const a = k * 1.256; c.beginPath(); c.arc(x + 2 + Math.cos(a) * 3, y - 10 + Math.sin(a) * 2.6, 2.4, 0, 7); c.fill(); } c.fillStyle = '#f8e08a'; c.beginPath(); c.arc(x + 2, y - 10, 1.6, 0, 7); c.fill(); } },
  table(c) { c.strokeStyle = '#2e1c12'; c.lineWidth = 1.4; c.fillStyle = '#6a4228'; for (const x of [-18, 14]) c.fillRect(x, -10, 4, 16); c.fillStyle = '#9a6238'; c.beginPath(); c.moveTo(0, -30); c.lineTo(29, -15); c.lineTo(0, 0); c.lineTo(-29, -15); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6e4226'; c.beginPath(); c.moveTo(-29, -15); c.lineTo(0, 0); c.lineTo(29, -15); c.lineTo(29, -10); c.lineTo(0, 5); c.lineTo(-29, -10); c.fill(); for (const [x, y, col] of [[-9, -17, '#efe6d2'], [6, -20, '#efe6d2'], [2, -9, '#c8642e']]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 5, 3, 0, 0, 7); c.fill(); c.stroke(); } },
  jars(c) { for (const [x, y] of [[-10, -4], [12, -6], [1, 4]]) { const g = c.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#8a5a34'); g.addColorStop(1, '#4b2c18'); c.fillStyle = g; c.strokeStyle = '#24160e'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y - 9, 11, 13, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b5352a'; c.beginPath(); c.ellipse(x, y - 21, 7, 4, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f2e2b4'; c.fillRect(x - 4, y - 13, 8, 8); c.fillStyle = '#2a1a10'; c.font = '7px "Kaiti SC",serif'; c.textAlign = 'center'; c.fillText('酒', x, y - 6); } },
  pillar(c) { const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#c8503c'); g.addColorStop(0.35, '#e0705a'); g.addColorStop(1, '#7a241c'); c.fillStyle = '#b0a592'; c.strokeStyle = '#2e1c12'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 3, 14, 7, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = g; c.beginPath(); c.rect(-9, -66, 18, 68); c.fill(); c.stroke(); c.fillStyle = '#d8a83c'; c.fillRect(-10, -66, 20, 6); c.strokeRect(-10, -66, 20, 6); },
  censer(c) { c.strokeStyle = '#2a2018'; c.lineWidth = 1.5; const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#9a7a44'); g.addColorStop(1, '#4e3a1e'); c.fillStyle = g; for (const x of [-12, 0, 12]) { c.beginPath(); c.rect(x - 2.5, -4, 5, 12); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(0, -14, 20, 14, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -22, 18, 6, 0, 0, 7); c.fillStyle = '#2e2212'; c.fill(); c.stroke(); for (const x of [-5, 0, 5]) { c.strokeStyle = '#c8402e'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -38); c.stroke(); } },
  lantern(c) { c.strokeStyle = '#2e261e'; c.lineWidth = 1.4; c.fillStyle = '#a89c88'; c.beginPath(); c.ellipse(0, 3, 12, 6, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.rect(-4, -24, 8, 27); c.fill(); c.stroke(); c.fillStyle = '#f6d98a'; c.beginPath(); c.rect(-9, -40, 18, 16); c.fill(); c.stroke(); c.fillStyle = '#8c8070'; c.beginPath(); c.moveTo(-15, -40); c.lineTo(0, -54); c.lineTo(15, -40); c.closePath(); c.fill(); c.stroke(); },
  stoneW(c) { OBJ._go(c, '#ffffff', '#c4beb0'); }, stoneB(c) { OBJ._go(c, '#5a5a62', '#101014'); },
  _go(c, a, b) { c.fillStyle = 'rgba(30,16,6,.35)'; c.beginPath(); c.ellipse(4, 4, 27, 14, 0, 0, 7); c.fill(); const g = c.createRadialGradient(-8, -16, 2, 0, -6, 28); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.strokeStyle = 'rgba(20,14,10,.7)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, -6, 26, 16, 0, 0, 7); c.fill(); c.stroke(); },
  banner(c) { c.strokeStyle = '#3a2416'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -70); c.stroke(); c.fillStyle = '#b5352a'; c.strokeStyle = '#5a1812'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -70); c.quadraticCurveTo(18, -74, 32, -64); c.quadraticCurveTo(26, -54, 32, -44); c.quadraticCurveTo(16, -50, 0, -42); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2d27a'; c.font = 'bold 17px "Kaiti SC","STKaiti",serif'; c.textAlign = 'center'; c.fillText('守', 15, -52); },
  merlon(c) { c.strokeStyle = '#3a2e24'; c.lineWidth = 1.3; const b = (x, y) => { c.fillStyle = '#c4b49a'; c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x + 15, y - 16.5); c.lineTo(x, y - 9); c.lineTo(x - 15, y - 16.5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a7862'; c.beginPath(); c.moveTo(x - 15, y - 16.5); c.lineTo(x, y - 9); c.lineTo(x, y + 8); c.lineTo(x - 15, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6e5e4a'; c.beginPath(); c.moveTo(x + 15, y - 16.5); c.lineTo(x, y - 9); c.lineTo(x, y + 8); c.lineTo(x + 15, y); c.closePath(); c.fill(); c.stroke(); }; b(0, -4); },
  shelf(c) { c.strokeStyle = '#2a180e'; c.lineWidth = 1.4; c.fillStyle = '#6a4428'; c.beginPath(); c.rect(-24, -56, 48, 58); c.fill(); c.stroke(); c.fillStyle = '#3a2414'; for (let i = 0; i < 3; i++) { c.fillRect(-21, -52 + i * 18, 42, 15); const cols = ['#d8c48a', '#8a9ab0', '#b0684a', '#c8b890', '#6a8a6a']; for (let k = 0; k < 8; k++) { c.fillStyle = cols[(k * 3 + i) % 5]; c.fillRect(-20 + k * 5, -49 + i * 18 + (k % 3), 4, 12 - (k % 3)); } c.fillStyle = '#3a2414'; } },
  stele(c) { c.strokeStyle = '#2e2a26'; c.lineWidth = 1.5; c.fillStyle = '#7c766c'; c.beginPath(); c.ellipse(0, 3, 24, 9, 0, 0, 7); c.fill(); c.stroke(); const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#b4aea2'); g.addColorStop(1, '#716a60'); c.fillStyle = g; c.beginPath(); c.moveTo(-18, 2); c.lineTo(-18, -48); c.quadraticCurveTo(0, -66, 18, -48); c.lineTo(18, 2); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(40,36,30,.6)'; c.lineWidth = 1.4; for (let x = -11; x <= 11; x += 7) for (let y = -44; y < -4; y += 8) { c.beginPath(); c.arc(x, y, 2.2, 0.4, 4.6); c.quadraticCurveTo(x + 1, y + 4, x - 2, y + 5); c.stroke(); } },
  cushion(c) { c.fillStyle = '#c8963c'; c.strokeStyle = '#5a3c14'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 0, 18, 9, 0, 0, 7); c.fill(); c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(0, 0, 18 - i * 4.4, 9 - i * 2.2, 0, 0, 7); c.stroke(); } },
};
const ocache = new Map();
function objSprite(name, v) { const k = name + v; let s = ocache.get(k); if (s) return s; s = document.createElement('canvas'); s.width = 100 * SC; s.height = 110 * SC; const c = s.getContext('2d'); c.scale(SC, SC); c.translate(50, 86); OBJ[name](c, rng(v * 131 + name.length)); ocache.set(k, s); return s; }

const wait = ms => new Promise(r => setTimeout(r, ms));
const ease = t => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const eout = t => 1 - (1 - t) ** 3;

export class Board {
  constructor(canvas, hooks = {}) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.hooks = hooks; this.cam = { x: 0, y: 0, z: 1 }; this.camT = null; this.fx = []; this.pops = []; this.hl = []; this.vis = new Map(); this.speed = 1; this.t = 0; this.shake = 0; this.raf = 0; this.running = false; this.bg = document.createElement('canvas'); this.path = null; this.flashT = 0;
    this._loop = this._loop.bind(this); this.hoverTile = null; this.curUid = 0;
  }
  attach(battle, scene) {
    this.b = battle; this.scene = scene; this.vis.clear(); this.fx = []; this.pops = []; this.hl = [];
    this.ready = false; for (const u of battle.units) this.visOf(u); this.ready = true;
    paint(this.bg, scene, 1100, 680);
    this.resize(); this.fit();
  }
  start() { if (!this.running) { this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this._loop); } }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  visOf(u) { let v = this.vis.get(u.uid); if (!v) { v = { x: u.x, y: u.y, h: this.b.tile(u.x, u.y).h, a: !this.ready && u.alive && !u.off ? 1 : 0, dz: 0, hp: u.hp, cur: u.hp, face: u.face, pose: 'idle', ox: 0, oy: 0, flash: 0, ph: Math.random() * 6, sc: 1 }; this.vis.set(u.uid, v); } return v; }
  sync() { for (const u of this.b.units) { const v = this.visOf(u); v.x = u.x; v.y = u.y; v.h = this.b.tile(u.x, u.y).h; v.a = u.alive && !u.off ? 1 : 0; v.hp = v.cur = u.hp; v.face = u.face; v.pose = 'idle'; v.ox = v.oy = v.dz = 0; } }
  resize() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); this.dpr = d; this.W = r.width || innerWidth; this.H = r.height || innerHeight; this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d); }
  iso(x, y, h = 0) { return { x: (x - y) * TW / 2, y: (x + y) * TH / 2 - h * HH }; }
  fit() {
    const b = this.b; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const t = b.tile(x, y); if (t.t === '!') continue; const p = this.iso(x, y, t.h); x0 = Math.min(x0, p.x - TW / 2); x1 = Math.max(x1, p.x + TW / 2); y0 = Math.min(y0, p.y - 60); y1 = Math.max(y1, p.y + TH / 2); }
    this.bounds = { x0, x1, y0, y1 };
    const z = Math.min((this.W - 10) / (x1 - x0), (this.H - 190) / (y1 - y0));
    this.cam.z = Math.max(this.W < 700 ? 0.62 : 0.6, Math.min(1.25, z)); this.cam.x = (x0 + x1) / 2; this.cam.y = (y0 + y1) / 2; this.clampCam();
  }
  clampCam() { const b = this.bounds; if (!b) return; this.cam.x = Math.max(b.x0, Math.min(b.x1, this.cam.x)); this.cam.y = Math.max(b.y0, Math.min(b.y1, this.cam.y)); this.cam.z = Math.max(0.4, Math.min(2.2, this.cam.z)); }
  toScreen(p) { return { x: (p.x - this.cam.x) * this.cam.z + this.W / 2, y: (p.y - this.cam.y) * this.cam.z + this.H / 2 - 6 }; }
  toWorld(sx, sy) { return { x: (sx - this.W / 2) / this.cam.z + this.cam.x, y: (sy - this.H / 2 + 6) / this.cam.z + this.cam.y }; }
  focus(x, y, ms = 320) { const t = this.b.tile(x, y), p = this.iso(x, y, t ? t.h : 0); this.camT = { x0: this.cam.x, y0: this.cam.y, x1: p.x, y1: p.y - 20, t: 0, d: ms / this.speed }; }
  focusIfFar(x, y) { const t = this.b.tile(x, y), s = this.toScreen(this.iso(x, y, t ? t.h : 0)); const mx = Math.min(150, this.W * 0.2), mt = Math.min(170, this.H * 0.26), mb = Math.min(220, this.H * 0.34); if (s.x < mx || s.x > this.W - mx || s.y < mt || s.y > this.H - mb) this.focus(x, y); }
  zoomAt(f, sx, sy) { const w = this.toWorld(sx, sy); this.cam.z = Math.max(0.4, Math.min(2.2, this.cam.z * f)); const q = this.toWorld(sx, sy); this.cam.x += w.x - q.x; this.cam.y += w.y - q.y; this.clampCam(); this.camT = null; }
  pick(sx, sy) {
    const w = this.toWorld(sx, sy), b = this.b; let tile = null, best = -1;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const t = b.tile(x, y), p = this.iso(x, y, t.h); if (Math.abs(w.x - p.x) / (TW / 2) + Math.abs(w.y - p.y) / (TH / 2) <= 1 && x + y > best) { if (t.t === '!' && best >= 0) continue; best = x + y; tile = { x, y }; } }
    let unit = null, ub = -1;
    for (const u of b.units) { if (!u.alive || u.off) continue; const p = this.iso(u.x, u.y, b.tile(u.x, u.y).h); if (Math.abs(w.x - p.x) < 18 && w.y < p.y + 8 && w.y > p.y - 60 && u.x + u.y > ub) { ub = u.x + u.y; unit = u; } }
    return { tile, unit };
  }
  // —— 绘制 ——
  _loop(now) { if (!this.running) return; const dt = Math.min(60, now - this.last); this.last = now; this.t += dt; this.draw(dt); this.raf = requestAnimationFrame(this._loop); }
  draw(dt) {
    const c = this.c, b = this.b; if (!b) return;
    if (this.camT) { const k = this.camT; k.t += dt; const e = ease(Math.min(1, k.t / k.d)); this.cam.x = k.x0 + (k.x1 - k.x0) * e; this.cam.y = k.y0 + (k.y1 - k.y0) * e; if (k.t >= k.d) this.camT = null; this.clampCam(); }
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const s = Math.max(this.W / 1100, this.H / 680) * 1.12, px = -this.cam.x * 0.05, py = -this.cam.y * 0.04;
    c.drawImage(this.bg, this.W / 2 - 550 * s + px, this.H / 2 - 340 * s + py, 1100 * s, 680 * s);
    c.fillStyle = ['stars', 'sky', 'inn'].includes(this.scene) ? 'rgba(20,16,36,.15)' : 'rgba(246,236,214,.34)'; c.fillRect(0, 0, this.W, this.H);
    let sx = 0, sy = 0; if (this.shake > 0.2) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake *= 0.88; }
    c.save(); c.translate(this.W / 2 + sx, this.H / 2 - 6 + sy); c.scale(this.cam.z, this.cam.z); c.translate(-this.cam.x, -this.cam.y);
    const hl = new Map(); for (const g of this.hl) for (const t of g.tiles) { const k = t.x + t.y * 100; if (!hl.has(k)) hl.set(k, []); hl.get(k).push(g); }
    const us = b.units.map(u => ({ u, v: this.visOf(u) })).filter(o => o.v.a > 0.01);
    const buckets = new Map(); for (const o of us) { const d = Math.ceil(o.v.x + o.v.y - 0.01); if (!buckets.has(d)) buckets.set(d, []); buckets.get(d).push(o); }
    for (let d = 0; d <= b.w + b.h - 2; d++) {
      for (let x = Math.max(0, d - b.h + 1); x <= Math.min(b.w - 1, d); x++) this.drawTile(x, d - x, hl.get(x + (d - x) * 100));
      const l = buckets.get(d); if (l) { l.sort((p, q) => (p.v.x + p.v.y) - (q.v.x + q.v.y)); for (const o of l) this.drawUnit(o.u, o.v, dt); }
    }
    if (this.path && this.path.length > 1) { c.strokeStyle = 'rgba(255,250,220,.95)'; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = -this.t / 40; c.lineJoin = 'round'; c.beginPath(); this.path.forEach((n, i) => { const p = this.iso(n.x, n.y, b.tile(n.x, n.y).h); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.stroke(); c.setLineDash([]); }
    for (const o of us) this.drawBars(o.u, o.v);
    for (const f of this.fx) { f.t += dt * this.speed; if (f.t >= 0) f.draw(c, Math.min(1, f.t / f.d), f); } this.fx = this.fx.filter(f => f.t < f.d);
    for (const p of this.pops) { p.t += dt * this.speed; } this.pops = this.pops.filter(p => p.t < p.d); for (const p of this.pops) this.drawPop(p);
    c.restore();
    this.weather(c, dt);
    if (this.flashT > 0) { c.fillStyle = `rgba(${this.flashC || '255,250,235'},${this.flashT})`; c.fillRect(0, 0, this.W, this.H); this.flashT -= dt / 260; }
  }
  weather(c) {
    if (!this.motes) { this.motes = []; for (let i = 0; i < 46; i++) this.motes.push({ x: Math.random(), y: Math.random(), s: 0.4 + Math.random(), p: Math.random() * 6 }); }
    const sc = this.scene, kind = { snow: 'snow', valley: 'petal', temple: 'leaf', bamboo: 'leafg', city: 'ember', island: 'star', stars: 'star', cliff: 'petalr', peak: 'mist', hall: 'none', mountain: 'leaf' }[sc] || 'none'; if (kind === 'none' || kind === 'mist') return;
    for (const m of this.motes) { const up = kind === 'ember' || kind === 'star'; m.y += (up ? -0.0011 : 0.0016) * m.s * (kind === 'snow' ? 1.3 : 1); m.x += Math.sin(this.t / 900 + m.p) * 0.0006 + (kind === 'leaf' ? 0.0007 : 0.0002); if (m.y > 1.03) { m.y = -0.03; m.x = Math.random(); } if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); } if (m.x > 1.03) m.x = -0.03; const x = m.x * this.W, y = m.y * this.H, a = this.t / 700 * m.s + m.p; c.globalAlpha = 0.65; if (kind === 'snow') { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.6 + m.s * 1.6, 0, 7); c.fill(); } else if (up) { c.fillStyle = kind === 'ember' ? '#ff9a4a' : '#ffe9a8'; c.globalAlpha = 0.35 + 0.35 * Math.sin(a * 2); c.beginPath(); c.arc(x, y, 1 + m.s, 0, 7); c.fill(); } else { c.fillStyle = { petal: '#f0a0ae', petalr: '#c83a44', leaf: '#d08a3a', leafg: '#86a85c' }[kind]; c.beginPath(); c.ellipse(x, y, 4 * m.s + 1.5, 2, a, 0, 7); c.fill(); } } c.globalAlpha = 1;
  }
  drawTile(x, y, hls) {
    const b = this.b, t = b.tile(x, y), T = TERRAIN[t.t], c = this.c; if (T.void) { if (hls) this.overlay(x, y, t.h, hls, true); return; }
    const p = this.iso(x, y, t.h), v = (x * 7 + y * 13 + x * y) % 4;
    const nh = (xx, yy) => { const n = b.tile(xx, yy); return !n || n.t === '!' ? Math.min(0, t.h) - 3 : n.h; };
    const type = T.tile === 'board' && (x + y) % 5 === 0 && x % 3 === 0 ? 2 : v;
    const s = tileSprite(T.tile, T.tile === 'board' ? (type === 2 ? 2 : 0) : v, Math.min(12, t.h - nh(x, y + 1)), Math.min(12, t.h - nh(x + 1, y)));
    c.drawImage(s, p.x - TW / 2 - 2, p.y - TH / 2 - 2, s.width / SC, s.height / SC);
    if (T.tile === 'water') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const o = Math.sin(this.t / 700 + x * 1.7 + y + i * 2) * 5; c.beginPath(); c.moveTo(p.x - 14 + o, p.y - 4 + i * 8); c.quadraticCurveTo(p.x + o, p.y - 8 + i * 8, p.x + 12 + o, p.y - 4 + i * 8); c.stroke(); } }
    if (T.tile === 'rift') { c.save(); c.translate(p.x, p.y); c.scale(1, TH / TW); const a = this.t / 600; for (let i = 0; i < 3; i++) { c.strokeStyle = ['#b0a8f0', '#f2d27a', '#8fd0f0'][i]; c.globalAlpha = 0.55 + 0.35 * Math.sin(a + i); c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 24; k++) { const r = 2 + k, an = a * (1 + i * 0.2) + k * 0.36 + i * 2.1; const q = [Math.cos(an) * r, Math.sin(an) * r]; k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); } c.restore(); c.globalAlpha = 1; }
    if (hls) this.overlay(x, y, t.h, hls);
    if (T.obj) {
      if (T.obj === 'fire') { for (let i = 0; i < 7; i++) { const k = ((this.t / 650 + i * 0.143) % 1), xx = p.x + Math.sin(i * 2.4) * 15, yy = p.y - k * 34 + Math.cos(i * 1.7) * 5; c.globalAlpha = (1 - k) * 0.85; c.fillStyle = k < 0.35 ? '#ffe28a' : k < 0.65 ? '#ff9a3c' : '#c8402e'; c.beginPath(); c.ellipse(xx, yy, 7 * (1 - k) + 2, 10 * (1 - k) + 2, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
      else { const o = objSprite(T.obj, v); const tall = ['pine', 'snowpine', 'pillar', 'rock', 'snowrock', 'shelf', 'stele', 'banner'].includes(T.obj); let al = 1; if (tall) for (const [dx, dy] of [[-1, -1], [-1, 0], [0, -1]]) { const u = b.unitAt(x + dx, y + dy); if (u && t.h >= b.tile(u.x, u.y).h - 1) al = 0.5; } const sw = T.obj === 'bamboo' || T.obj === 'reed' ? Math.sin(this.t / 900 + x + y) * 0.03 : 0; c.globalAlpha = al; if (sw) { c.save(); c.translate(p.x, p.y); c.transform(1, 0, sw, 1, 0, 0); c.drawImage(o, -50, -86, 100, 110); c.restore(); } else c.drawImage(o, p.x - 50, p.y - 86, 100, 110); c.globalAlpha = 1; }
    }
  }
  overlay(x, y, h, hls, voidT) {
    const c = this.c, p = this.iso(x, y, h);
    for (const g of hls) { if (voidT && !g.edge) continue; const pulse = g.pulse ? 0.16 * Math.sin(this.t / 180) : 0; c.globalAlpha = Math.max(0.12, (g.a || 0.4) + pulse); c.fillStyle = g.c; const k = g.in || 0.94; c.beginPath(); c.moveTo(p.x, p.y - TH / 2 * k); c.lineTo(p.x + TW / 2 * k, p.y); c.lineTo(p.x, p.y + TH / 2 * k); c.lineTo(p.x - TW / 2 * k, p.y); c.closePath(); c.fill(); c.globalAlpha = 0.9; c.strokeStyle = g.s || g.c; c.lineWidth = g.lw || 1.4; c.stroke(); c.globalAlpha = 1; }
  }
  drawUnit(u, v, dt) {
    const c = this.c, p = this.iso(v.x, v.y, v.h), L = UNITS[u.id].look;
    c.globalAlpha = v.a;
    // 阴影与阵营环
    c.fillStyle = 'rgba(30,20,14,.32)'; c.beginPath(); c.ellipse(p.x, p.y + 1, 19, 9, 0, 0, 7); c.fill();
    const col = u.side === 'p' ? '#2f7fb0' : u.side === 'n' ? '#4e9a5a' : '#c0392f';
    c.strokeStyle = col; c.lineWidth = 2.4; c.globalAlpha = v.a * 0.9; c.beginPath(); c.ellipse(p.x, p.y + 1, 21, 10, 0, 0, 7); c.stroke();
    if (u.uid === this.curUid) { c.strokeStyle = '#f6d260'; c.lineWidth = 3; c.globalAlpha = 0.6 + 0.4 * Math.sin(this.t / 160); c.beginPath(); c.ellipse(p.x, p.y + 1, 25, 12, 0, 0, 7); c.stroke(); }
    c.globalAlpha = v.a * (u.st.stealth ? 0.5 : 1);
    const s = sprite(u.id, L, v.pose, 2), k = 0.52 * (v.sc || 1) * (u.boss >= 2 ? 1.1 : 1);
    const br = v.pose === 'idle' ? Math.sin(this.t / 420 + v.ph) * 0.016 : 0, bob = u.st.stun ? 0 : br;
    c.save(); c.translate(p.x + v.ox, p.y + 2 + v.oy - v.dz); if (u.st.stun) c.rotate(0.05); c.scale(v.face * k, k * (1 + bob));
    if (v.flash > 0) { c.filter = 'brightness(1.9) saturate(.4)'; }
    c.drawImage(s, -SPR.ox, -SPR.oy, SPR.w, SPR.h); c.filter = 'none'; c.restore();
    if (v.flash > 0) v.flash -= dt;
    if (u.st.reflect) { c.globalAlpha = 0.5 + 0.2 * Math.sin(this.t / 200); c.strokeStyle = '#b0a8f0'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(p.x, p.y - 26, 26, 30, 0, this.t / 400 + i * 2.1, this.t / 400 + i * 2.1 + 1.2); c.stroke(); } }
    if (u.st.redirect) { c.globalAlpha = 0.55; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y - 24, 27, this.t / 300, this.t / 300 + 2.4); c.stroke(); c.strokeStyle = '#222'; c.beginPath(); c.arc(p.x, p.y - 24, 27, this.t / 300 + 3.14, this.t / 300 + 5.5); c.stroke(); }
    c.globalAlpha = 1;
  }
  drawBars(u, v) {
    if (v.a < 0.5) return; const c = this.c, p = this.iso(v.x, v.y, v.h), w = u.boss ? 44 : 36, y = p.y + 9 - v.dz, x = p.x - w / 2 + v.ox * 0.5;
    v.hp += (v.cur - v.hp) * 0.1; if (Math.abs(v.cur - v.hp) < 0.5) v.hp = v.cur;
    c.fillStyle = 'rgba(24,16,12,.85)'; c.beginPath(); c.roundRect(x - 1.5, y - 1.5, w + 3, 8, 3); c.fill();
    c.fillStyle = '#e8d9a0'; c.fillRect(x, y, w * Math.max(0, v.hp / u.mhp), 5); const f = Math.max(0, v.cur / u.mhp);
    c.fillStyle = u.side === 'e' ? (f > 0.5 ? '#c84a3c' : '#e07a3c') : u.side === 'n' ? '#5aa85e' : (f > 0.5 ? '#4a9ac8' : f > 0.25 ? '#e0a83c' : '#d8503c'); c.fillRect(x, y, w * f, 5);
    if (u.side !== 'e') { c.fillStyle = 'rgba(24,16,12,.85)'; c.fillRect(x - 1.5, y + 6, w + 3, 4); c.fillStyle = '#8a78c8'; c.fillRect(x, y + 6.5, w * Math.max(0, Math.min(1, u.mp / u.mmp)), 2.4); }
    c.fillStyle = ATTR_C[u.attr]; c.strokeStyle = 'rgba(255,248,230,.95)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x - 4, y + 2.6, 6, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = 'bold 8px "Kaiti SC","STKaiti",KaiTi,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText({ gang: '刚', rou: '柔', qiao: '巧' }[u.attr], x - 4, y + 3);
    if (u.boss >= 2) { c.fillStyle = '#f2c84a'; c.strokeStyle = '#5a2a14'; c.lineWidth = 1; c.beginPath(); const bx = x + w + 5; c.moveTo(bx - 5, y + 5); c.lineTo(bx - 6, y - 2); c.lineTo(bx - 2.5, y + 1); c.lineTo(bx, y - 4); c.lineTo(bx + 2.5, y + 1); c.lineTo(bx + 6, y - 2); c.lineTo(bx + 5, y + 5); c.closePath(); c.fill(); c.stroke(); }
    const ks = Object.keys(u.st); if (ks.length) { c.font = '9px "Kaiti SC","STKaiti",KaiTi,serif'; let xx = p.x - (Math.min(4, ks.length) - 1) * 8; for (const k of ks.slice(0, 4)) { c.fillStyle = STATUS[k].bad ? 'rgba(130,30,30,.92)' : 'rgba(40,96,60,.92)'; c.beginPath(); c.arc(xx, p.y - 72 - (u.boss >= 2 ? 6 : 0), 7.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillText(STATUS[k].n[0], xx, p.y - 71.6 - (u.boss >= 2 ? 6 : 0)); xx += 16; } }
    if (u.uid === this.curUid) { const yy = p.y - 84 - (ks.length ? 12 : 0) + Math.sin(this.t / 200) * 3; c.fillStyle = '#f6d260'; c.strokeStyle = '#5a3a14'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x - 7, yy - 7); c.lineTo(p.x + 7, yy - 7); c.lineTo(p.x, yy + 4); c.closePath(); c.fill(); c.stroke(); }
  }
  pop(u, s, o = {}) { const v = this.visOf(u), p = this.iso(v.x, v.y, v.h); const n = this.pops.filter(q => q.u === u.uid && q.t < 320).length; this.pops.push({ u: u.uid, x: p.x + (o.dx || 0), y: p.y - 62 - n * 16, s, c: o.c || '#fff', sz: o.sz || 18, t: 0, d: o.d || 950, k: o.k }); }
  drawPop(p) { const c = this.c, k = p.t / p.d, up = eout(Math.min(1, k * 2)) * 18, sc = k < 0.14 ? 0.5 + k / 0.14 * 0.8 : k < 0.24 ? 1.3 - (k - 0.14) * 3 : 1; c.save(); c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; c.translate(p.x, p.y - up); c.scale(sc, sc); c.font = `bold ${p.sz}px "Ma Shan Zheng","Kaiti SC","STKaiti",KaiTi,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(30,16,10,.92)'; c.lineWidth = 4.5; c.strokeText(p.s, 0, 0); c.fillStyle = p.c; c.fillText(p.s, 0, 0); c.restore(); }
  add(d, draw, delay = 0) { this.fx.push({ t: -delay, d, draw }); }
  // —— 特效 ——
  burst(x, y, cols, n = 14, sp = 46, d = 520, grav = 30) { const ps = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (0.4 + Math.random() * 0.6) * sp; ps.push([Math.cos(a) * v, Math.sin(a) * v * 0.8, 1.4 + Math.random() * 3, cols[i % cols.length]]); } this.add(d, (c, k) => { c.globalAlpha = 1 - k; for (const p of ps) { c.fillStyle = p[3]; c.beginPath(); c.arc(x + p[0] * eout(k), y + p[1] * eout(k) + grav * k * k, p[2] * (1 - k * 0.5), 0, 7); c.fill(); } c.globalAlpha = 1; }); }
  ring(x, y, col, r = 46, d = 460, lw = 5, delay = 0) { this.add(d, (c, k) => { c.globalAlpha = (1 - k) * 0.9; c.strokeStyle = col; c.lineWidth = lw * (1 - k) + 0.6; c.beginPath(); c.ellipse(x, y, r * eout(k), r * 0.55 * eout(k), 0, 0, 7); c.stroke(); c.globalAlpha = 1; }, delay); }
  slash(x, y, col, n = 1, len = 40) { for (let i = 0; i < n; i++) { const a = -0.9 + Math.random() * 1.8 + (i % 2 ? 1.57 : 0); this.add(280, (c, k) => { const e = eout(Math.min(1, k * 1.8)); c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = k > 0.5 ? (1 - k) * 2 : 1; c.fillStyle = col; c.beginPath(); c.moveTo(-len * e, 0); c.quadraticCurveTo(0, -9, len * e, 0); c.quadraticCurveTo(0, 5, -len * e, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-len * 0.8 * e, 0); c.quadraticCurveTo(0, -4, len * 0.8 * e, 0); c.quadraticCurveTo(0, 2, -len * 0.8 * e, 0); c.fill(); c.restore(); c.globalAlpha = 1; }, i * 70); } }
  dragon(x0, y0, x1, y1, big = 1) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, a = Math.atan2(y1 - y0, x1 - x0);
    this.add(620, (c, k) => {
      const head = eout(Math.min(1, k * 1.35)) * (L + 50); c.save(); c.translate(x0, y0); c.rotate(a); c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) { const t = head - i * 6.5; if (t < -10) continue; const w = (13 - i * 0.42) * big, yy = Math.sin(t * 0.06 + k * 8) * 13 * big; c.fillStyle = i % 2 ? 'rgba(255,176,60,.55)' : 'rgba(255,226,130,.6)'; c.beginPath(); c.arc(t, yy, Math.max(1, w), 0, 7); c.fill(); }
      c.globalCompositeOperation = 'source-over'; const hy = Math.sin(head * 0.06 + k * 8) * 13 * big; c.translate(head, hy); c.scale(big, big); c.fillStyle = '#ffd66a'; c.strokeStyle = '#a8501c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-14, -11); c.quadraticCurveTo(4, -17, 22, -7); c.lineTo(15, -1); c.lineTo(22, 6); c.quadraticCurveTo(4, 14, -14, 10); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-8, -11); c.quadraticCurveTo(-18, -24, -27, -23); c.moveTo(-2, -13); c.quadraticCurveTo(-8, -27, -16, -30); c.moveTo(18, -5); c.quadraticCurveTo(29, -14, 25, -24); c.moveTo(17, 5); c.quadraticCurveTo(29, 14, 25, 24); c.strokeStyle = '#ffe9a8'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#7a1e10'; c.beginPath(); c.arc(4, -6, 2.6, 0, 7); c.fill(); c.restore(); c.globalAlpha = 1;
    });
  }
  bolt(x0, y0, x1, y1, col, d = 300, w = 4) { this.add(d, (c, k) => { const e = eout(Math.min(1, k * 1.6)), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, b = Math.max(0, e - 0.35), bx = x0 + (x1 - x0) * b, by = y0 + (y1 - y0) * b; c.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = w * 0.4; c.stroke(); c.globalAlpha = 1; }); }
  castFx(kind, u, ev) {
    const b = this.b, v = this.visOf(u), o = this.iso(v.x, v.y, v.h), from = { x: o.x, y: o.y - 28 };
    const tgs = ev.tg.map(i => b.byUid(i)).filter(Boolean).map(t => { const q = this.visOf(t), p = this.iso(q.x, q.y, q.h); return { x: p.x, y: p.y - 26, g: p }; });
    const area = (ev.area || []).filter(t => b.tile(t.x, t.y) && b.tile(t.x, t.y).t !== '!').map(t => { const p = this.iso(t.x, t.y, b.tile(t.x, t.y).h); return { x: p.x, y: p.y }; });
    const aim = tgs[0] || (() => { const p = this.iso(ev.tx, ev.ty, (b.tile(ev.tx, ev.ty) || { h: 0 }).h); return { x: p.x, y: p.y - 24, g: p }; })();
    const ctr = area.length ? { x: area.reduce((s, p) => s + p.x, 0) / area.length, y: area.reduce((s, p) => s + p.y, 0) / area.length } : aim;
    const each = f => tgs.forEach((t, i) => f(t, i)); let delay = 240;
    switch (kind) {
      case 'slash': each(t => this.slash(t.x, t.y, '#f4efe0', 1)); delay = 120; break;
      case 'sword': each(t => { this.slash(t.x, t.y, '#bfe0f0', 2, 46); this.burst(t.x, t.y, ['#e8f6ff', '#8fc4e0'], 8); }); area.forEach(p => this.ring(p.x, p.y, '#cfe8f4', 30, 380, 2)); delay = 200; break;
      case 'blade': each(t => { this.slash(t.x, t.y, '#ffe0a8', 2, 50); }); area.forEach(p => this.ring(p.x, p.y, '#f0c070', 32, 380, 3)); delay = 190; break;
      case 'blood': each(t => { this.slash(t.x, t.y, '#d8342c', 3, 48); this.burst(t.x, t.y, ['#b01c1c', '#e0503c'], 16, 50, 600, 50); }); delay = 220; break;
      case 'heavy': each(t => { this.slash(t.x, t.y, '#8a8f9c', 1, 60); this.ring(t.g.x, t.g.y, '#6e6a66', 52, 480, 7); this.burst(t.g.x, t.g.y, ['#8a7a66', '#c8b89a'], 14, 44, 560, 40); }); this.shake = 9; delay = 240; break;
      case 'palm': each(t => { this.bolt(from.x, from.y, t.x, t.y, 'rgba(255,220,150,.9)', 260, 9); this.ring(t.x, t.y, '#ffe0a0', 40, 420, 5, 140); this.burst(t.x, t.y, ['#fff0c8', '#f2b860'], 10); }); delay = 210; break;
      case 'dragon': { const far = area.length ? area[area.length - 1] : aim; const T = tgs.length > 1 ? tgs : [tgs[0] || { x: far.x, y: far.y - 22 }]; T.forEach(t => this.dragon(from.x, from.y, t.x, t.y, 1.05)); if (T.length > 1) this.dragon(from.x, from.y, ctr.x, ctr.y - 20, 1.3); each(t => { this.ring(t.x, t.y, '#ffcf60', 52, 520, 6, 260); }); this.shake = 8; delay = 380; break; }
      case 'dragonring': this.ring(o.x, o.y, '#ffcf60', 130, 700, 9); this.ring(o.x, o.y, '#ff9a3c', 100, 620, 6, 90); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; this.dragon(from.x, from.y + 10, from.x + Math.cos(a) * 105, from.y + 10 + Math.sin(a) * 62, 0.9); } this.shake = 11; delay = 380; break;
      case 'staff': each(t => { this.slash(t.x, t.y, '#9ad0a0', 2, 42); }); delay = 180; break;
      case 'staffring': for (let i = 0; i < 3; i++) this.ring(o.x, o.y, ['#9ad0a0', '#5aa878', '#d8f0c8'][i], 120, 560, 6, i * 110); each(t => this.slash(t.x, t.y, '#9ad0a0', 2)); delay = 320; break;
      case 'thrust': each(t => { this.bolt(from.x, from.y, t.x, t.y, '#e8e2d0', 200, 5); this.burst(t.x, t.y, ['#fff', '#d8c8a0'], 7); }); delay = 150; break;
      case 'needle': each(t => { for (let i = 0; i < 5; i++) { const q = (Math.random() - 0.5) * 20; this.add(260, (c, k) => { const e = Math.min(1, k * 1.2); c.strokeStyle = i % 2 ? '#fff' : '#f0a8a0'; c.lineWidth = 1.6; const x = from.x + (t.x - from.x) * e, y = from.y + q * (1 - e) + (t.y + q * 0.5 - from.y) * e; const a = Math.atan2(t.y - from.y, t.x - from.x); c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * 14, y - Math.sin(a) * 14); c.stroke(); }, i * 30); } this.burst(t.x, t.y, ['#fff', '#e0a0a0'], 6, 26); }); delay = 300; break;
      case 'arrow': each(t => { this.add(340, (c, k) => { const e = k, x = from.x + (t.x - from.x) * e, y = from.y + (t.y - from.y) * e - Math.sin(e * 3.14) * 34; const e2 = e + 0.03, x2 = from.x + (t.x - from.x) * e2, y2 = from.y + (t.y - from.y) * e2 - Math.sin(e2 * 3.14) * 34; const a = Math.atan2(y2 - y, x2 - x); c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#5a3a20'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-18, 0); c.lineTo(4, 0); c.stroke(); c.fillStyle = '#dfe6ea'; c.beginPath(); c.moveTo(9, 0); c.lineTo(2, -3); c.lineTo(2, 3); c.fill(); c.fillStyle = '#c0392f'; c.fillRect(-20, -3, 6, 6); c.restore(); }); }); delay = 330; break;
      case 'finger': each(t => { this.bolt(from.x, from.y, t.x, t.y, ['#ff8a6a', '#8ad0ff', '#c8ff9a', '#ffd86a'][Math.random() * 4 | 0], 280, 6); this.ring(t.x, t.y, '#fff2c0', 26, 320, 3, 150); }); delay = 220; break;
      case 'fire': area.forEach((p, i) => { for (let k2 = 0; k2 < 4; k2++) { const dx = (Math.random() - 0.5) * 34, dy = (Math.random() - 0.5) * 14; this.add(560, (c, k) => { c.globalAlpha = (1 - k) * 0.9; c.globalCompositeOperation = 'lighter'; c.fillStyle = k < 0.4 ? '#ffd86a' : '#ff6a2c'; c.beginPath(); c.ellipse(p.x + dx, p.y + dy - k * 40, 10 * (1 - k) + 3, 17 * (1 - k) + 3, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }, i * 25 + k2 * 40); } }); this.shake = 6; delay = 320; break;
      case 'ice': each(t => { this.burst(t.x, t.y, ['#e8f8ff', '#9ad0f0'], 16, 48, 620, 10); for (let i = 0; i < 6; i++) { const a = i * 1.05; this.add(520, (c, k) => { c.globalAlpha = 1 - k; c.strokeStyle = '#d4f0ff'; c.lineWidth = 3; const r = 10 + 24 * eout(k); c.beginPath(); c.moveTo(t.x + Math.cos(a) * 6, t.y + Math.sin(a) * 6); c.lineTo(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r); c.stroke(); c.globalAlpha = 1; }); } }); if (!tgs.length) this.ring(o.x, o.y, '#c4ecff', 50); delay = 240; break;
      case 'icering': this.ring(ctr.x, ctr.y, '#c4ecff', 150, 720, 8); this.ring(ctr.x, ctr.y, '#8fc4f0', 110, 620, 5, 110); area.forEach((p, i) => this.burst(p.x, p.y - 10, ['#f0fbff', '#a8d8f4'], 5, 24, 600, -20)); delay = 340; break;
      case 'poison': (area.length ? area : tgs.map(t => t.g)).forEach(p => { for (let i = 0; i < 5; i++) { const dx = (Math.random() - 0.5) * 40, dy = (Math.random() - 0.5) * 18; this.add(760, (c, k) => { c.globalAlpha = 0.55 * Math.sin(k * 3.14); c.fillStyle = i % 2 ? '#7a9a3c' : '#8a5aa0'; c.beginPath(); c.arc(p.x + dx, p.y + dy - k * 22, 8 + k * 10, 0, 7); c.fill(); c.globalAlpha = 1; }, i * 50); } }); delay = 300; break;
      case 'dust': (area.length ? area : tgs.map(t => t.g)).forEach(p => { for (let i = 0; i < 4; i++) { const dx = (Math.random() - 0.5) * 44, dy = (Math.random() - 0.5) * 22; this.add(640, (c, k) => { c.globalAlpha = 0.75 * (1 - k); c.fillStyle = '#f6f2e8'; c.beginPath(); c.arc(p.x + dx, p.y + dy - 12 - k * 12, 7 + k * 14, 0, 7); c.fill(); c.globalAlpha = 1; }, i * 30); } }); delay = 220; break;
      case 'ink': each(t => { this.slash(t.x, t.y, '#1c1614', 3, 52); this.burst(t.x, t.y, ['#1c1614', '#3a302c'], 18, 52, 640, 30); }); delay = 240; break;
      case 'ribbon': each(t => { this.add(420, (c, k) => { const e = eout(k); c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; c.strokeStyle = '#fbfbf4'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(from.x, from.y); const mx = (from.x + t.x) / 2, my = (from.y + t.y) / 2 - 40 * Math.sin(k * 3.14); c.quadraticCurveTo(mx, my, from.x + (t.x - from.x) * e, from.y + (t.y - from.y) * e); c.stroke(); c.globalAlpha = 1; }); }); delay = 260; break;
      case 'pull': each(t => { for (let i = 0; i < 5; i++) this.add(440, (c, k) => { const e = 1 - eout(k); c.globalAlpha = 1 - k; c.strokeStyle = '#ffe0a0'; c.lineWidth = 2; const x = from.x + (t.x - from.x) * e, y = from.y + (t.y - from.y) * e; c.beginPath(); c.arc(x, y, 8 + i * 3, k * 8 + i, k * 8 + i + 2); c.stroke(); c.globalAlpha = 1; }, i * 40); }); delay = 260; break;
      case 'drain': each(t => { for (let i = 0; i < 12; i++) { const q = Math.random() * 6.28, r = 10 + Math.random() * 16; this.add(560, (c, k) => { const e = k * k, x = t.x + Math.cos(q) * r + (from.x - t.x) * e, y = t.y + Math.sin(q) * r + (from.y - t.y) * e; c.globalAlpha = 1 - k * 0.6; c.fillStyle = i % 2 ? '#b89af0' : '#8fd0ff'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); c.globalAlpha = 1; }, i * 24); } }); delay = 300; break;
      case 'taichi': { const q = tgs.length && !ev.self ? ctr : o; this.add(760, (c, k) => { c.save(); c.translate(o.x, o.y); c.scale(1, 0.55); c.rotate(k * 5); c.globalAlpha = Math.sin(k * 3.14) * 0.85; const R = 52 * eout(k); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.fillStyle = '#1c1a1a'; c.beginPath(); c.arc(0, 0, R, -1.57, 1.57); c.arc(0, R / 2, R / 2, 1.57, -1.57, true); c.arc(0, -R / 2, R / 2, 1.57, -1.57); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, R / 2, R / 7, 0, 7); c.fill(); c.fillStyle = '#1c1a1a'; c.beginPath(); c.arc(0, -R / 2, R / 7, 0, 7); c.fill(); c.restore(); }); each(t => this.burst(t.x, t.y, ['#fff', '#333'], 8)); delay = 300; break; }
      case 'music': (tgs.length ? tgs : [{ x: aim.x, y: aim.y, g: aim }]).forEach(t => { for (let i = 0; i < 4; i++) this.ring(t.x, t.y, ['#e0b8f0', '#f6d8a0', '#b8d8f0', '#fff'][i], 44, 640, 2.4, i * 90); for (let i = 0; i < 4; i++) { const dx = (Math.random() - 0.5) * 50; this.add(900, (c, k) => { c.globalAlpha = 1 - k; c.fillStyle = '#6d4a7e'; c.font = '18px serif'; c.fillText('♪♫'[i % 2], t.x + dx + Math.sin(k * 6) * 6, t.y - k * 44); c.globalAlpha = 1; }, i * 80); } }); delay = 320; break;
      case 'heal': each(t => { for (let i = 0; i < 9; i++) { const dx = (Math.random() - 0.5) * 36; this.add(760, (c, k) => { c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? '#a8e0a0' : '#f4f0b0'; c.beginPath(); c.arc(t.x + dx, t.y + 22 - k * 60, 3, 0, 7); c.fill(); c.globalAlpha = 1; }, i * 45); } this.ring(t.g.x, t.g.y, '#a8e0a0', 34, 620, 3); }); delay = 280; break;
      case 'petal': case 'flower': (tgs.length ? tgs : [aim]).forEach(t => { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, r = 12 + Math.random() * 30; this.add(760, (c, k) => { c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? '#f4a8b8' : '#fbe0e4'; c.beginPath(); c.ellipse(t.x + Math.cos(a + k * 3) * r * eout(k), t.y + Math.sin(a + k * 3) * r * 0.7 * eout(k), 4.4, 2.4, a + k * 6, 0, 7); c.fill(); c.globalAlpha = 1; }, i * 18); } }); delay = 260; break;
      case 'flag': this.ring(o.x, o.y, '#f6d260', 110, 640, 5); each(t => { this.add(620, (c, k) => { c.globalAlpha = 1 - k; c.fillStyle = '#f6d260'; c.beginPath(); c.moveTo(t.x - 9, t.y - k * 34); c.lineTo(t.x, t.y - 13 - k * 34); c.lineTo(t.x + 9, t.y - k * 34); c.lineTo(t.x, t.y - 5 - k * 34); c.fill(); c.globalAlpha = 1; }); }); delay = 260; break;
      case 'coin': each(t => { for (let i = 0; i < 8; i++) { const dx = (Math.random() - 0.5) * 40; this.add(620, (c, k) => { c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; c.fillStyle = '#f2c84a'; c.strokeStyle = '#8a5a14'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(t.x + dx, t.y - 30 * Math.sin(k * 3.14) + k * 18, 5 * Math.abs(Math.cos(k * 10 + i)) + 1, 5, 0, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }, i * 30); } }); delay = 280; break;
      case 'dice': this.ring(o.x, o.y, '#f2c84a', 140, 700, 6); delay = 260; break;
      case 'wheel': each(t => { for (let i = 0; i < 3; i++) { const col = ['#f2c84a', '#d8dee4', '#b8703c'][i]; this.add(420, (c, k) => { const e = Math.sin(Math.min(1, k) * 3.14 / 2), x = from.x + (t.x - from.x) * e, y = from.y + (t.y - from.y) * e - Math.sin(k * 3.14) * (18 + i * 10); c.save(); c.translate(x, y); c.rotate(k * 14); c.strokeStyle = '#4a2a14'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.stroke(); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); c.restore(); }, i * 70); } this.burst(t.x, t.y, ['#fff0b0', '#f2c84a'], 10); }); delay = 380; break;
      case 'swordrain': (tgs.length ? tgs : [aim]).forEach(t => { for (let i = 0; i < 9; i++) { const dx = (Math.random() - 0.5) * 50, dy = (Math.random() - 0.5) * 26; this.add(300, (c, k) => { const y = t.y + dy - 120 * (1 - k); c.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; c.fillStyle = '#e8f6ff'; c.strokeStyle = '#4a7a9a'; c.lineWidth = 1; c.beginPath(); c.moveTo(t.x + dx, y + 22); c.lineTo(t.x + dx - 3, y); c.lineTo(t.x + dx - 2, y - 20); c.lineTo(t.x + dx + 2, y - 20); c.lineTo(t.x + dx + 3, y); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1; }, i * 45); } this.slash(t.x, t.y, '#bfe0f0', 3, 54); }); this.shake = 7; delay = 400; break;
      case 'sorrow': each(t => { this.add(700, (c, k) => { c.globalAlpha = Math.sin(k * 3.14) * 0.8; c.fillStyle = '#2c3644'; c.beginPath(); c.arc(t.x, t.y, 20 + 46 * eout(k), 0, 7); c.fill(); c.globalAlpha = 1; }); this.ring(t.x, t.y, '#c8d4e4', 90, 800, 6, 200); this.burst(t.x, t.y, ['#dfe8f4', '#5a6a80'], 22, 70, 800, 0); }); this.shake = 12; delay = 460; break;
      case 'star': this.ring(o.x, o.y, '#b0a8f0', 70, 700, 4); for (let i = 0; i < 7; i++) { const a = i * 0.9; this.add(800, (c, k) => { const R = 40, x = o.x + Math.cos(a + k * 4) * R, y = o.y - 28 + Math.sin(a + k * 4) * R * 0.6; c.globalAlpha = Math.sin(k * 3.14); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); c.globalAlpha = 1; }); } delay = 340; break;
      case 'taixuan': { const q = area.length ? ctr : o; this.add(900, (c, k) => { c.save(); c.translate(q.x, q.y); c.scale(1, 0.55); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.sin(k * 3.14) * 0.9; for (let i = 0; i < 18; i++) { const a = i * 0.349 + k * 3 * (i % 2 ? 1 : -1), R = (30 + (i % 3) * 34) * eout(k); c.strokeStyle = ['#b0a8f0', '#f2d27a', '#8fd0f0'][i % 3]; c.lineWidth = 3; c.beginPath(); c.arc(Math.cos(a) * R, Math.sin(a) * R, 7, a, a + 4); c.quadraticCurveTo(Math.cos(a) * R + 10, Math.sin(a) * R + 10, Math.cos(a) * R - 4, Math.sin(a) * R + 18); c.stroke(); } c.restore(); c.globalAlpha = 1; }); area.forEach(p => this.burst(p.x, p.y - 10, ['#f2e2a0', '#b0a8f0'], 4, 26, 700, -30)); this.shake = 10; delay = 440; break; }
      case 'cavalry': each(t => { this.burst(t.g.x, t.g.y, ['#d8c09a', '#a8865c'], 16, 50, 620, 10); this.slash(t.x, t.y, '#ffe8c0', 1, 50); }); area.forEach((p, i) => this.burst(p.x, p.y, ['#e0cba4'], 4, 24, 520, 0)); this.shake = 12; delay = 320; break;
      default: each(t => this.burst(t.x, t.y, ['#fff', '#f2d27a'], 10)); delay = 180;
    }
    return delay;
  }
  // —— 播放 ——
  tween(ms, f) { return new Promise(res => { const d = ms / this.speed, t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / d); f(k); k < 1 && this.running ? requestAnimationFrame(step) : res(); }; document.hidden ? (f(1), res()) : requestAnimationFrame(step); }); }
  w(ms) { return wait(ms / this.speed); }
  async play(evs) {
    const b = this.b, H = this.hooks;
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i], u = e.u ? b.byUid(e.u) : null, v = u ? this.visOf(u) : null;
      switch (e.t) {
        case 'round': H.round && H.round(e.n); break;
        case 'turn': this.curUid = u.uid; H.turn && H.turn(u); this.focusIfFar(u.x, u.y); await this.w(u.side === 'p' ? 120 : 190); break;
        case 'move': { this.focusIfFar(e.path[e.path.length - 1].x, e.path[e.path.length - 1].y); for (let k = 1; k < e.path.length; k++) { const A = e.path[k - 1], B = e.path[k], h0 = b.tile(A.x, A.y).h, h1 = b.tile(B.x, B.y).h; const f = (B.x - A.x) - (B.y - A.y); if (f) v.face = f > 0 ? 1 : -1; H.sfx && k % 2 && H.sfx('step'); await this.tween(Math.max(78, 120 - e.path.length * 5), q => { v.x = A.x + (B.x - A.x) * q; v.y = A.y + (B.y - A.y) * q; v.h = h0 + (h1 - h0) * q; v.dz = Math.sin(q * 3.14) * (Math.abs(h1 - h0) * 7 + 4); }); } v.dz = 0; v.x = u.x; v.y = u.y; v.h = b.tile(u.x, u.y).h; break; }
        case 'act': {
          if (e.item) { H.name && H.name(u, e.name || e.item, null); H.sfx && H.sfx('heal'); this.castFx('heal', u, e); await this.w(380); break; }
          const sk = SKILLS[e.id]; v.face = u.face; this.focusIfFar(e.tx, e.ty);
          if (sk.ult || sk.combo) { H.sfx && H.sfx('ult'); if (H.cutin) await H.cutin(u, sk, e.partner ? b.byUid(e.partner) : null); }
          if (!sk.basic) H.name && H.name(u, sk.name, sk);
          const p0 = this.iso(v.x, v.y, 0), p1 = this.iso(e.tx, e.ty, 0), L = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, near = sk.range[1] <= 2 && !sk.shape.startsWith('self');
          v.pose = sk.target === 'enemy' ? 'cast' : 'cast'; if (sk.gauge || (sk.mp || 0) >= 12) { for (let q = 0; q < 10; q++) { const a = Math.random() * 6.28, r = 44; const o = this.iso(v.x, v.y, v.h); this.add(340, (c, k) => { c.globalAlpha = k; c.fillStyle = ATTR_C[sk.type] || '#f2d27a'; c.beginPath(); c.arc(o.x + Math.cos(a) * r * (1 - k), o.y - 28 + Math.sin(a) * r * (1 - k), 3, 0, 7); c.fill(); c.globalAlpha = 1; }, q * 12); } await this.w(sk.gauge ? 360 : 200); } else if (!sk.basic) await this.w(110);
          if (sk.shape !== 'leap' && sk.target === 'enemy') { v.pose = 'strike'; if (near && (p1.x !== p0.x || p1.y !== p0.y)) { const dx = (p1.x - p0.x) / L * 22, dy = (p1.y - p0.y) / L * 22; await this.tween(95, k => { v.ox = dx * k; v.oy = dy * k; }); this._lunge = [dx, dy]; } }
          if (sk.shape !== 'leap') { H.sfx && H.sfx(sk.fx); const d = this.castFx(sk.fx, u, e); await this.w(d); }
          else this._leap = e;
          break;
        }
        case 'leap': { const a = e.from, t = e.to, h0 = b.tile(a.x, a.y).h, h1 = b.tile(t.x, t.y).h; const f = (t.x - a.x) - (t.y - a.y); if (f) v.face = f > 0 ? 1 : -1; H.sfx && H.sfx('leap'); await this.tween(330, k => { v.x = a.x + (t.x - a.x) * k; v.y = a.y + (t.y - a.y) * k; v.h = h0 + (h1 - h0) * k; v.dz = Math.sin(k * 3.14) * 60; }); v.dz = 0; v.face = u.face; break; }
        case 'actEnd': v.pose = 'idle'; if (v.ox || v.oy) { const ox = v.ox, oy = v.oy; this.tween(140, k => { v.ox = ox * (1 - k); v.oy = oy * (1 - k); }); } await this.w(240); break;
        case 'counter': { v.pose = 'strike'; const o = b.byUid(e.tgt), q = this.visOf(o), p = this.iso(q.x, q.y, q.h); v.face = (o.x - u.x) - (o.y - u.y) >= 0 ? 1 : -1; H.sfx && H.sfx('sword'); this.slash(p.x, p.y - 26, '#bfe0f0', 2); await this.w(160); setTimeout(() => { v.pose = 'idle'; }, 260); break; }
        case 'hit': {
          v.cur = e.hp;
          if (this._leap) { const le = this._leap; this._leap = null; const a = b.byUid(le.u), av = this.visOf(a); av.pose = 'strike'; H.sfx && H.sfx(SKILLS[le.id].fx); await this.w(this.castFx(SKILLS[le.id].fx, a, le)); }
          if (e.idx > 0) { H.sfx && H.sfx('hit'); const p = this.iso(v.x, v.y, v.h); this.slash(p.x, p.y - 26, '#f4efe0', 1); await this.w(150); }
          const p = this.iso(v.x, v.y, v.h);
          if (!e.dot && !e.quiet) { H.sfx && H.sfx(e.crit ? 'crit' : 'hit'); v.flash = 130; const s = e.src ? this.visOf(b.byUid(e.src)) : null; const dx = s ? Math.sign((v.x - v.y) - (s.x - s.y)) * 7 : 4; this.tween(220, k => { v.ox = dx * Math.sin(k * 3.14); }); this.burst(p.x, p.y - 28, e.crit ? ['#ffe28a', '#ff8a4a', '#fff'] : ['#fff', '#f0d0a0'], e.crit ? 18 : 9, e.crit ? 62 : 40); if (e.crit) { this.shake = Math.max(this.shake, 9); this.ring(p.x, p.y - 26, '#ffe28a', 50, 360, 4); } }
          const c = e.dot ? '#b8e08a' : u.side === 'e' ? (e.crit ? '#ffd23c' : '#fff') : '#ff9a8a';
          this.pop(u, (e.dot ? e.dot + ' ' : e.label ? e.label + ' ' : '') + e.v, { c, sz: e.dot || e.quiet || e.label ? 15 : e.crit ? 28 : 21 });
          if (e.crit) this.pop(u, '会心', { c: '#ffd23c', sz: 16, dx: 22 });
          if (e.ad > 0) this.pop(u, '克制', { c: '#ffb85a', sz: 14, dx: -24 }); if (e.flank) this.pop(u, '夹击', { c: '#9ad8ff', sz: 14, dx: 26 });
          H.update && H.update(u);
          await this.w(e.dot ? 260 : 90); break;
        }
        case 'touch': { const p = this.iso(v.x, v.y, v.h); this.ring(p.x, p.y - 20, '#e0c0f0', 30); await this.w(80); break; }
        case 'miss': { if (this._leap) { const le = this._leap; this._leap = null; const a = b.byUid(le.u); this.visOf(a).pose = 'strike'; await this.w(this.castFx(SKILLS[le.id].fx, a, le)); } if (!e.q) this.pop(u, '闪', { c: '#cfe0e8', sz: 20 }); H.sfx && H.sfx('miss'); const s = v.face; this.tween(240, k => { v.ox = -s * 14 * Math.sin(k * 3.14); }); await this.w(130); break; }
        case 'heal': if (e.v > 0) { v.cur = Math.min(u.mhp, v.cur + e.v); this.pop(u, '+' + e.v, { c: '#a8f0a0', sz: 19 }); const p = this.iso(v.x, v.y, v.h); for (let q = 0; q < 5; q++) { const dx = (Math.random() - 0.5) * 30; this.add(600, (c, k) => { c.globalAlpha = 1 - k; c.fillStyle = '#b8f0a8'; c.beginPath(); c.arc(p.x + dx, p.y - 6 - k * 46, 2.6, 0, 7); c.fill(); c.globalAlpha = 1; }, q * 40); } H.update && H.update(u); await this.w(110); } break;
        case 'mp': this.pop(u, '内力+' + e.v, { c: '#c8b8ff', sz: 14 }); break;
        case 'st': this.pop(u, STATUS[e.k].n, { c: e.bad ? '#ff9ac0' : '#a8e8ff', sz: 16 }); H.update && H.update(u); await this.w(70); break;
        case 'stoff': break;
        case 'text': this.pop(u, e.s, { c: { gold: '#ffd86a', gray: '#d8d8d8', red: '#ff6a5a' }[e.c] || '#fff', sz: 18, d: 1150 }); await this.w(200); break;
        case 'gauge': H.gauge && H.gauge(e.v); break;
        case 'push': { const a = e.from, t = e.to, h0 = b.tile(a.x, a.y).h, h1 = b.tile(t.x, t.y).h; await this.tween(60 + 70 * (Math.abs(t.x - a.x) + Math.abs(t.y - a.y)), k => { const q = eout(k); v.x = a.x + (t.x - a.x) * q; v.y = a.y + (t.y - a.y) * q; v.h = h0 + (h1 - h0) * q; }); break; }
        case 'bump': { const p = this.iso(v.x, v.y, v.h); this.shake = 6; this.burst(p.x, p.y - 20, ['#d8c8a8', '#fff'], 10); H.sfx && H.sfx('heavy'); break; }
        case 'fall': { H.sfx && H.sfx('fall'); const x0 = v.x, y0 = v.y; this.pop(u, '坠崖！', { c: '#ffd86a', sz: 22 }); await this.tween(760, k => { v.x = x0 + (e.to.x - x0) * Math.min(1, k * 2.2); v.y = y0 + (e.to.y - y0) * Math.min(1, k * 2.2); v.dz = k < 0.3 ? Math.sin(k / 0.3 * 3.14) * 14 : -((k - 0.3) ** 2) * 520; v.sc = 1 - k * 0.5; v.a = 1 - Math.max(0, k - 0.5) * 2; }); v.a = 0; v.dz = 0; v.sc = 1; break; }
        case 'ret': { v.x = e.x; v.y = e.y; v.h = b.tile(e.x, e.y).h; v.sc = 1; v.hp = v.cur = u.hp; v.face = u.face; H.sfx && H.sfx('leap'); await this.tween(360, k => { v.a = k; v.dz = e.revive ? 0 : (1 - k) * 60; }); v.a = 1; v.dz = 0; break; }
        case 'warp': { H.sfx && H.sfx('star'); let p = this.iso(e.from.x, e.from.y, b.tile(e.from.x, e.from.y).h); this.ring(p.x, p.y, '#b0a8f0', 60, 600, 5); await this.tween(260, k => { v.a = 1 - k; v.sc = 1 - k * 0.6; }); v.x = e.to.x; v.y = e.to.y; v.h = b.tile(v.x, v.y).h; this.focusIfFar(v.x, v.y); p = this.iso(v.x, v.y, v.h); this.ring(p.x, p.y, '#f2d27a', 60, 600, 5); await this.tween(260, k => { v.a = k; v.sc = 0.4 + k * 0.6; }); v.a = 1; v.sc = 1; break; }
        case 'swap': { const o = b.byUid(e.b), a = this.visOf(b.byUid(e.a)), q = this.visOf(o); const A = { x: a.x, y: a.y, h: a.h }, B = { x: q.x, y: q.y, h: q.h }; H.sfx && H.sfx('leap'); await this.tween(380, k => { a.x = A.x + (B.x - A.x) * k; a.y = A.y + (B.y - A.y) * k; a.h = A.h + (B.h - A.h) * k; q.x = B.x + (A.x - B.x) * k; q.y = B.y + (A.y - B.y) * k; q.h = B.h + (A.h - B.h) * k; a.dz = q.dz = Math.sin(k * 3.14) * 26; }); a.dz = q.dz = 0; break; }
        case 'dead': { const p = this.iso(v.x, v.y, v.h); if (!e.fell) { H.sfx && H.sfx('dead'); for (let q = 0; q < 9; q++) { const a = Math.random() * 6.28, r = 8 + Math.random() * 26, s = 3 + Math.random() * 9; this.add(1100, (c, k) => { c.globalAlpha = (1 - k) * 0.7; c.fillStyle = '#1c1614'; c.beginPath(); c.arc(p.x + Math.cos(a) * r * eout(k), p.y - 18 + Math.sin(a) * r * 0.6 * eout(k), s, 0, 7); c.fill(); c.globalAlpha = 1; }); } await this.tween(420, k => { v.a = 1 - k; v.oy = k * 8; }); } v.a = 0; v.oy = 0; H.dead && H.dead(u); break; }
        case 'leave': { const x0 = v.x; await this.tween(260, k => { v.a = 1 - k; v.dz = k * 46; }); v.a = 0; v.dz = 0; break; }
        case 'spawn': { v.x = u.x; v.y = u.y; v.h = b.tile(u.x, u.y).h; v.hp = v.cur = u.hp; v.a = 0; this.focusIfFar(u.x, u.y); const p = this.iso(u.x, u.y, v.h); this.ring(p.x, p.y, '#f2d27a', 60, 600, 5); this.ring(p.x, p.y, '#b0a8f0', 44, 600, 3, 100); H.sfx && H.sfx('star'); await this.tween(340, k => { v.a = k; v.dz = (1 - eout(k)) * 80; }); v.a = 1; v.dz = 0; break; }
        case 'join': { const p = this.iso(v.x, v.y, v.h); this.ring(p.x, p.y, '#8fd0f0', 60, 700, 5); this.pop(u, e.n ? '助战' : '加入！', { c: '#9ad8ff', sz: 22 }); v.hp = v.cur = u.hp; H.sfx && H.sfx('heal'); await this.w(420); break; }
        case 'dice': { H.sfx && H.sfx('dice'); if (H.dice) await H.dice(e.n); break; }
        case 'say': if (H.say) await H.say(e.lines); break;
        case 'obj': H.obj && H.obj(e.s); break;
        case 'tiles': this.flashT = 0.6; this.flashC = '180,160,240'; H.sfx && H.sfx('star'); await this.w(300); break;
      }
    }
    this._leap = null;
    for (const u of b.units) this.visOf(u).cur = u.hp;
  }
}
export { ATTR_C };
