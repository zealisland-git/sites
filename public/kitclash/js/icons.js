// Pixel icons, drawn from the little letter grids below. Each letter is a colour; a dark outline is added.

const PAL = {
  k: '#23264a', w: '#ffffff', s: '#dfe7f2', S: '#9fb0c4', g: '#f7c548', G: '#bd8712', b: '#a5673f', B: '#6b4229', o: '#ff7a45', O: '#c9501f', h: '#ffb08a',
  r: '#e4484b', R: '#a12a35', c: '#48c7ff', C: '#2a8fc4', l: '#9be03a', t: '#2f8f8b', T: '#46b3ae', n: '#5aa84c', y: '#fff1c4', e: '#eaf6ff', E: '#bcd6ea', u: '#3f8cff', U: '#2560b8',
  d: '#2f3048', D: '#5b5c7d', q: '#cfd8e3', Q: '#8d9bb0', a: '#ffb52e', A: '#e08a1e', p: '#ff5d8f', P: '#c93a68', f: '#ff6f61',
};
const ART = {
  blade: ['...........ss.', '..........sws.', '.........sws..', '........sws...', '.......sws....', '......sws.....', '.....sws......', '.g..sws.......', '.gg.ws........', '..ggg.........', '..Bgg.........', '.bB.gg........', 'bb............', 'G.............'],
  axe: ['....ssss......', '...swwssS.....', '..swsssSSb....', '..sssSSSbb....', '..ssSSSbb.S...', '..sSSSbb..S...', '...SSbb..SS...', '....bB........', '...bB.........', '..bB..........', '..bB..........', '.bB...........', 'bB............', 'B.............'],
  paddle: ['......yyyyy...', '....yyfffffyy.', '....yfwfffffy.', '...yfwffffffy.', '...yffffffffy.', '...yffffffffy.', '...yfffffffy..', '....yffffffy..', '....yyfffyy...', '...bb.yyy.....', '..bB..........', '.bB...........', 'bB............', 'B.............'],
  pick: ['..sssssss.....', '.sSSSSSSSs....', '.......gbSs...', '......gbbbSs..', '......bbb.Ss..', '.....bB.g.Ss..', '....bB.....s..', '...bB......s..', '...bB.........', '..bB..........', '..bB..........', '.bB...........', 'bB............', 'B.............'],
  bow: ['....bbb.......', '...w..bb......', '...w...bb.....', '...w....bb....', '...w.....b....', '...w.....bb...', '.o.w......bs..', 'oobbbbbbbbbbss', '.o.w......bs..', '...w.....bb...', '...w.....b....', '...w....bb....', '...w...bb.....', '....bbb.......'],
  sunfruit: ['.......nn.....', '......nnnn....', '.....Bnn......', '....aBaaa.....', '..aayyaaaaa...', '..ayyaaaaaa...', '.aayaaaaaaaa..', '.aaaaaaaaaaa..', '.aaaaaaaaaAa..', '.aaaaaaaaaAA..', '..aaaaaaaAA...', '..aaaaaAAAA...', '....aAAAA.....', '..............'],
  flask: ['.....bbbb.....', '.....bBBb.....', '.....eeeE.....', '.....eweE.....', '.....eweE.....', '....eewweE....', '...eewweeeE...', '..eexxxxxxEE..', '..exxwxxxxxE..', '..exwxxxxxXE..', '..exxxxxxXXE..', '..eexxxXXXEE..', '...eeXXXXEE...', '....EEEEEE....'],
  bomb: ['.........b.gy.', '........b.gyy.', '.......b..yg..', '.....DDDD.....', '.....DDDD.....', '....dddddd....', '...ddwddddd...', '..ddwwdddddd..', '..ddddddddddd.', '..ooooooooooo.', '..ddddddddddd.', '..dddddddddd..', '...dddddddd...', '.....dddd.....'],
  pebble: ['..............', '..............', '.....qqqq.....', '....qwwqqq....', '...qwwqqqqq...', '..qwwqqqqqqQ..', '..qwqqqqqqQQ..', '.qqqqqqqqQQQ..', '.qqqqqqqQQQQQ.', '.qqqqqQQQQQQ..', '..qqQQQQQQQ...', '...QQQQQQ.....', '..............', '..............'],
  gust: ['..............', '....eeee......', '...e....e.....', '........e.eee.', '.eeeeeeee....e', '.............e', 'cccccccccccce.', '..............', '.eeeeeeee.....', '.........e....', '.........e....', '.....e..e.....', '......ee......', '..............'],
  block: ['..............', '.hhhhhhhhhhhh.', '.hooooooooooO.', '.hohhoooohhoO.', '.hohooooohooO.', '.hooooooooooO.', '.hooooooooooO.', '.hooooooooooO.', '.hooooooooooO.', '.hohhoooohhoO.', '.hohooooohooO.', '.hooooooooooO.', '.OOOOOOOOOOOO.', '..............'],
  brick: ['..............', '.qqqqqQqqqqqQ.', '.qqqqqQqqqqqQ.', '.QQQQQQQQQQQQ.', '.qqQqqqqqQqqq.', '.qqQqqqqqQqqq.', '.QQQQQQQQQQQQ.', '.qqqqqQqqqqqQ.', '.qqqqqQqqqqqQ.', '.QQQQQQQQQQQQ.', '.qqQqqqqqQqqq.', '.qqQqqqqqQqqq.', '.QQQQQQQQQQQQ.', '..............'],
  lantern: ['.....gggg.....', '....g....g....', '.....gGGg.....', '...rrrrrrrr...', '..rrrrrrrrRR..', '..dd.yyyy.dd..', '..d.yyggyy.d..', '..d.ygwwgy.d..', '..d.ygwwgy.d..', '..d.ygwwgy.d..', '..d.yyggyy.d..', '..dd.yyyy.dd..', '.dDDDDDDDDDDd.', '.dddddddddddd.'],
  spark: ['......yy......', '......yy......', '.....yggy.....', '.....yggy.....', '....yggggy....', '..yyggwwggyy..', 'yyggggwwwgggyy', 'yyggggwwwgggyy', '..yyggwwggyy..', '....yggggy....', '.....yggy.....', '.....yggy.....', '......yy......', '......yy......'],
  shard: ['......ww......', '.....wccw.....', '.....wccC.....', '....wcccC.....', '....wcccCC....', '...wccccCC....', '...wccccCC....', '...wcccccC....', '...ccccCCC....', '....cccCC.....', '....cccCC.....', '.....cCC......', '.....cC.......', '......C.......'],
  board: ['......gg......', '.....gyyg.....', '.....gggg.....', '....oooooo....', '....ohhhhO....', '....ohkhhO....', 'uuuuohkhhO....', 'uhhuohkhhO....', 'ukhuohkhhOtttt', 'ukkuohhhhOtTTt', 'ukhuohhhhOtkTt', 'uhhuohhhhOtTTt', 'UUUUOOOOOOtttt', '..............'],
  shield: ['..gggggggggg..', '..gTTTTttttG..', '..gTTTTttttG..', '..gTTTgGtttG..', '..gTTggGGttG..', '..gTggggGGtG..', '..gTTTgGtttG..', '..gTTTgGtttG..', '..gTTTgGtttG..', '...gTTTtttG...', '...gTTTtttG...', '....gTTttG....', '.....gTtG.....', '......gG......'],
  lock: ['.....ssss.....', '....sS..Ss....', '...sS....Ss...', '...s......s...', '...s......s...', '..gggggggggG..', '..ggggggggGG..', '..gggkkkggGG..', '..gggkkkggGG..', '..ggggkgggGG..', '..ggggkgggGG..', '..ggggggggGG..', '..gGGGGGGGGG..', '..............'],
  coin: ['.....gggg.....', '...gggggggG...', '..ggyyyyggGG..', '..gyyggggggG..', '.ggyggGGgggGG.', '.gyyggGgggggG.', '.gyggGGGggggG.', '.gyggggGggggG.', '.ggggGGGgggGG.', '..ggggggggGG..', '..ggggggggGG..', '...gggggGGG...', '.....GGGG.....', '..............'],
  friend: ['..............', '...ooo....uuu.', '..ooooo..uuuu.', '..kkkkk..kkkk.', '..kykyk..kyky.', '..ooooo..uuuu.', '...ooo....uu..', '.ooooooo.uuuuu', '.oOoooOo.uUuUu', '.oOoooOo.uUuUu', '...ooo....uu..', '...o.o....uu..', '..OO.OO..UUUU.', '..............'],
  target: ['.....rrrr.....', '...rrrrrrrr...', '..rrwwwwwwrr..', '..rwwwwwwwwr..', '.rrwwrrrrwwrr.', '.rwwrrrrrrwwr.', '.rwwrrwwrrwwr.', '.rwwrrwwrrwwr.', '.rwwrrrrrrwwr.', '.rrwwrrrrwwrr.', '..rwwwwwwwwr..', '..rrwwwwwwrr..', '...rrrrrrrr...', '.....rrrr.....'],
  trophy: ['..gggggggggg..', '.gyyggggggGGg.', 'g.gyggggggG.g.', 'g.gyggggggG.g.', 'gg.yggggggG.g.', '.g.gygggggGg..', '..ggggggggg...', '....ggggGG....', '.....gggG.....', '......gG......', '......gG......', '....BbbbbB....', '...BbbbbbbB...', '..............'],
  gear: ['......QQ......', '..Q..qqqq..Q..', '.qqqqqqqqqqqq.', '..qqqqqqqqqQ..', '..qqqQQQQqqQ..', '.qqqQ....Qqqq.', 'QqqQ......QqqQ', 'QqqQ......QqqQ', '.qqqQ....Qqqq.', '..qqqQQQQqqQ..', '..qqqqqqqqqQ..', '.qqqqqqqqQQQQ.', '..Q..qQQQ..Q..', '......QQ......'],
  star: ['......gg......', '......gg......', '.....gyyg.....', '.....gyyg.....', 'gggggyyggggggg', '.gyyyyyyyyyyg.', '..gyyygggyyg..', '...gyggggggg..', '...gyggggggg..', '..gyyggGGgggg.', '..gygGG..GGgg.', '.gyGG......GGg', '.gG..........G', '..............'],
  skull: ['...wwwwwwww...', '..wwwwwwwwww..', '.wwwwwwwwwwww.', '.wwwwwwwwwwww.', '.wkkkwwwwkkkw.', '.wkrkwwwwkrkw.', '.wkkkwwwwkkkw.', '.wwwwwkkwwwwq.', '..wwwwkkwwwq..', '...wwwwwwqq...', '...wkwkwkwq...', '...wkwkwkwq...', '....wwwwqq....', '..............'],
  hat: ['..............', '....dddddd....', '....dDdddd....', '....dDdddd....', '....dDdddd....', '....dDdddd....', '....rrrrrr....', '....rrrrrr....', '....dddddd....', '.dddddddddddd.', '.DddddddddddD.', '..............', '..............', '..............'],
  help: ['....tttttt....', '..tttttttttt..', '.tttwwwwwwttt.', '.ttwwttttwwtt.', 'tttwwttttwwttt', 'tttttttttwwttt', 'ttttttttwwtttt', 'tttttttwwttttt', 'tttttttwwttttt', 'tttttttttttttt', '.ttttttwwtttt.', '.ttttttwwtttt.', '..tttttttttt..', '....tttttt....'],
};
const OUT = '#23264a';

function paint(rows, pal, outline = true) {
  const n = rows.length, size = n + 2, c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), on = (x, y) => rows[y] && rows[y][x] && rows[y][x] !== '.';
  if (outline) { g.fillStyle = OUT; for (let y = -1; y <= n; y++) for (let x = -1; x <= n; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x + 1, y + 1, 1, 1); }
  for (let y = 0; y < n; y++) for (let x = 0; x < rows[y].length; x++) if (on(x, y)) { g.fillStyle = pal[rows[y][x]] || '#ff00ff'; g.fillRect(x + 1, y + 1, 1, 1); }
  return c.toDataURL();
}
const cache = {};
export function icon(id) {
  if (!cache[id]) {
    const fl = { healflask: ['#ff5d8f', '#c93a68'], swiftflask: ['#48c7ff', '#2a8fc4'], venomflask: ['#9be03a', '#6aa81e'] }[id];
    const rows = fl ? ART.flask : ART[id];
    if (!rows) return '';
    cache[id] = `<img class="px" alt="" src="${paint(rows, fl ? { ...PAL, x: fl[0], X: fl[1] } : PAL)}">`;
  }
  return cache[id];
}

// Rank badge on a 28×28 grid: the outline gains points as the tier rises; stripes show the division.
const SHAPES = [
  'M14 2l9 3v9c0 6-4 9-9 12C9 23 5 20 5 14V5z',
  'M14 1l10 4-1 10c-1 5-4 8-9 11-5-3-8-6-9-11L4 5z',
  'M14 1l5 3 6 1-1 11c-1 5-5 8-10 11-5-3-9-6-10-11L3 5l6-1z',
  'M14 0l5 4 6-1 0 7 2 5c-1 6-6 9-13 12C7 24 2 21 1 15l2-5 0-7 6 1z',
  'M14 0l4 4 7-2 0 7 3 4c-2 7-7 11-14 15C7 24 2 20 0 13l3-4 0-7 7 2z',
  'M14 0l4 4 5-3 1 6 4 1-2 5 2 4c-2 5-7 8-14 11C7 25 2 22 0 17l2-4-2-5 4-1 1-6 5 3z',
  'M14 0l3 4 5-3 1 5 5 0-2 5 2 4-4 2 0 5-5 0-5 6-5-6-5 0 0-5-4-2 2-4-2-5 5 0 1-5 5 3z',
];
let probe = null;
export function badge(rank) {
  const key = 'badge' + rank.tier + rank.div;
  if (!cache[key]) {
    probe = probe || document.createElement('canvas').getContext('2d');
    const p = new Path2D(SHAPES[rank.tier]), N = 28, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N && probe.isPointInPath(p, x + 0.5, y + 0.5);
    const c = document.createElement('canvas'); c.width = c.height = N + 2; const g = c.getContext('2d');
    const put = (x, y, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, 1, 1); };
    const light = mix(rank.color, '#ffffff', 0.45);
    for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) {
      if (!inside(x, y)) { if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) put(x, y, OUT); continue; }
      const edge = !inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2);
      put(x, y, edge ? (x + y < N ? light : rank.dark) : rank.color);
    }
    if (rank.tier === 6) { // star
      ['....ww....', '....ww....', '...wwww...', 'wwwwwwwwww', '.wwwwwwww.', '..wwwwww..', '..wwwwww..', '.www..www.', '.w......w.'].forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'w') put(x + 9, y + 9, '#fff6d6'); }));
    } else for (let i = 0; i <= rank.div; i++) for (let k = 0; k < 6; k++) for (let t = 0; t < 2; t++) { const y = 17 - i * 4 + t - (5 - k); put(8 + k, y + 1, '#ffffff'); put(19 - k, y + 1, '#ffffff'); }
    cache[key] = c.toDataURL();
  }
  return `<img class="px badge" alt="${rank.label}" src="${cache[key]}">`;
}
function mix(a, b, k) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map(s => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k).toString(16).padStart(2, '0')).join('');
}
