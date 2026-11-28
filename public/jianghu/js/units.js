// 人物表。look 供绘制用。attr: gang 刚 / rou 柔 / qiao 巧
const U = {};
const P = (id, o) => { U[id] = Object.assign({ id, hero: true, mp: 50, mov: 4, jump: 2, basic: 'atk', passive: [], immune: [] }, o); };
const E = (id, o) => { U[id] = Object.assign({ id, mp: 40, mov: 4, jump: 2, basic: 'atk', passive: [], immune: [], skills: [] }, o); };

// ———————————————— 群侠 ————————————————
P('qiaofeng', { name: '乔峰', title: '北乔峰', book: '天龙八部', attr: 'gang', hp: 150, atk: 47, def: 32, agi: 31, basic: 'atkPalm',
  skills: ['qf1', 'qf2', 'qf3'], ult: 'qfU', passive: ['berserk'],
  look: { skin: '#d9a679', hair: 'loose', hairC: '#2a221c', brow: 'thick', eyes: 'sharp', beard: 'stubble', robe: { m: '#7a5a3c', t: '#4b3524', i: '#d9c8a4', s: 'fur' }, weapon: 'fist', build: 1.14, extra: ['gourd'] },
  bio: '丐帮帮主，契丹人。喝酒用碗，打架用掌。聚贤庄上与天下英雄断义，只为给一个小姑娘治伤。' });
P('guojing', { name: '郭靖', title: '北侠', book: '射雕英雄传', attr: 'gang', hp: 152, atk: 44, def: 36, agi: 27, basic: 'atkPalm',
  skills: ['gj1', 'gj2', 'gj3'], ult: 'gjU', passive: ['guard'],
  look: { skin: '#e0b088', hair: 'topknot', hairC: '#241d1a', brow: 'thick', eyes: 'round', robe: { m: '#5d6b4a', t: '#8c6b3f', i: '#e6dcc2', s: 'short' }, weapon: 'fist', build: 1.12, extra: ['furCollar'] },
  bio: '不聪明，但是从不后退。错时之乱把他从襄阳城头抖了下来，落地第一件事是问“城还在不在”。' });
P('huangrong', { name: '黄蓉', title: '女中诸葛', book: '射雕英雄传', attr: 'qiao', hp: 106, atk: 36, def: 25, agi: 36, basic: 'atkReach',
  skills: ['hr1', 'hr2', 'hr3'], ult: 'hrU', passive: ['wise'],
  look: { skin: '#f4d6bc', hair: 'bunF', hairC: '#1f1a1c', brow: 'thin', eyes: 'bright', robe: { m: '#f0c44c', t: '#d98a3a', i: '#fff6e0', s: 'dress' }, weapon: 'staffG', extra: ['flower'] },
  bio: '丐帮第十九代帮主。见到乔峰，第一句话是：“乔帮主，论起辈分来，这打狗棒您要不要验验？”' });
P('linghu', { name: '令狐冲', title: '华山弃徒', book: '笑傲江湖', attr: 'qiao', hp: 116, atk: 43, def: 25, agi: 37,
  skills: ['lhc1', 'lhc2', 'lhc3'], ult: 'lhcU', passive: ['foresee'],
  look: { skin: '#e2b792', hair: 'loose', hairC: '#2a2320', brow: 'slant', eyes: 'lazy', robe: { m: '#4f7a86', t: '#2f4f58', i: '#e9e2cf', s: 'robe' }, weapon: 'sword', extra: ['gourdR'] },
  bio: '闻着酒香穿过时隙的人。伤好了一半，酒倒是一点没戒。' });
P('azhu', { name: '阿朱', title: '千面', book: '天龙八部', attr: 'rou', hp: 92, atk: 27, def: 21, agi: 35, mov: 5, basic: 'atkThrow',
  skills: ['az1', 'az2', 'az3'], ult: 'azU', passive: ['decoy'],
  look: { skin: '#f5d9c2', hair: 'twin', hairC: '#2a1f20', brow: 'thin', eyes: 'smile', robe: { m: '#d4574e', t: '#a33a36', i: '#fde8dc', s: 'dress' }, weapon: 'fan' },
  bio: '易容天下无双。在原来的故事里，她替人走上了一座小桥。在这里，那座桥还没有到。' });
P('wuji', { name: '张无忌', title: '明教教主', book: '倚天屠龙记', attr: 'gang', hp: 140, mp: 80, atk: 42, def: 33, agi: 31, basic: 'atkPalm', immune: ['poison', 'slow'],
  skills: ['zwj1', 'zwj2', 'zwj3'], ult: 'zwjU', passive: ['jiuyang'],
  look: { skin: '#e6bd98', hair: 'topknot', hairC: '#26201e', brow: 'mid', eyes: 'round', robe: { m: '#f1ece0', t: '#b5352a', i: '#b5352a', s: 'robe' }, weapon: 'fist', extra: ['flameMark'] },
  bio: '九阳神功护体，最怕的是让他做选择。' });
P('yangguo', { name: '杨过', title: '西狂', book: '神雕侠侣', attr: 'gang', hp: 124, atk: 46, def: 27, agi: 35,
  skills: ['yg1', 'yg2', 'yg3'], ult: 'ygU', passive: ['sorrow'],
  look: { skin: '#e2c0a2', hair: 'long', hairC: '#3b3434', brow: 'slant', eyes: 'cold', robe: { m: '#5a5f68', t: '#33373d', i: '#c9cdd2', s: 'robe' }, weapon: 'heavysword', extra: ['oneArm'] },
  bio: '十六年之约刚好走到第十六年，时光一错，又变回了第一年。他只说了一句：“那就再等。”' });
P('xiaolongnv', { name: '小龙女', title: '古墓传人', book: '神雕侠侣', attr: 'rou', hp: 104, atk: 39, def: 26, agi: 40, mov: 5, jump: 3,
  skills: ['xln1', 'xln2', 'xln3'], ult: 'xlnU', passive: ['dual30'],
  look: { skin: '#fbeadf', hair: 'longF', hairC: '#1d1a1e', brow: 'thin', eyes: 'calm', robe: { m: '#fbfbf8', t: '#c9d6dc', i: '#ffffff', s: 'dress' }, weapon: 'sword', extra: ['ribbon'] },
  bio: '不谙世事。段誉对着她拜了三拜，她问：“你拜什么？”' });
P('duanyu', { name: '段誉', title: '大理镇南王世子', book: '天龙八部', attr: 'qiao', hp: 104, mp: 90, atk: 43, def: 24, agi: 34, mov: 5, jump: 3, basic: 'atkPalm',
  skills: ['dy1', 'dy2', 'dy3'], ult: 'dyU', passive: ['lingbo'],
  look: { skin: '#f2d3b4', hair: 'scholar', hairC: '#26201f', brow: 'mid', eyes: 'dreamy', robe: { m: '#dfe9dc', t: '#6d9a79', i: '#ffffff', s: 'robe' }, weapon: 'fan' },
  bio: '不爱练武，爱看美人。六脉神剑时灵时不灵，凌波微步从来都灵。' });
P('xuzhu', { name: '虚竹', title: '灵鹫宫主人', book: '天龙八部', attr: 'rou', hp: 132, mp: 100, atk: 41, def: 31, agi: 28, basic: 'atkPalm',
  skills: ['xz1', 'xz2', 'xz3'], ult: 'xzU', passive: ['seventy'],
  look: { skin: '#dfb28a', hair: 'bald', brow: 'thick', eyes: 'round', bigNose: true, robe: { m: '#a88a5c', t: '#7c6038', i: '#d8c49a', s: 'kasaya' }, weapon: 'fist' },
  bio: '闭着眼睛下了一子，破了珍珑，也破了自己一辈子的清净。' });
P('yingying', { name: '任盈盈', title: '圣姑', book: '笑傲江湖', attr: 'rou', hp: 100, atk: 37, def: 24, agi: 34, basic: 'atkThrow',
  skills: ['ryy1', 'ryy2', 'ryy3'], ult: 'ryyU', passive: ['holy'],
  look: { skin: '#f7dcc8', hair: 'longF', hairC: '#221b22', brow: 'thin', eyes: 'calm', robe: { m: '#6d4a7e', t: '#46305a', i: '#efe2f2', s: 'dress' }, weapon: 'zither', extra: ['veil'] },
  bio: '日月神教圣姑。发号施令时谁都怕，脸红时谁都看得出来。' });
P('weixiaobao', { name: '韦小宝', title: '鹿鼎公', book: '鹿鼎记', attr: 'qiao', hp: 96, atk: 33, def: 20, agi: 38, mov: 6, basic: 'atkThrow',
  skills: ['wxb1', 'wxb2', 'wxb3'], ult: 'wxbU', passive: ['lucky'],
  look: { skin: '#eec9a4', hair: 'queue', hairC: '#1e1a18', brow: 'mid', eyes: 'sly', robe: { m: '#c9a23a', t: '#3d5a8a', i: '#f3e6c0', s: 'imperial' }, weapon: 'dagger', hat: 'qing' },
  bio: '十五部书里武功最差、运气最好的人。口头禅是“大家都是朋友”。' });
P('hufei', { name: '胡斐', title: '雪山飞狐', book: '飞狐外传', attr: 'gang', hp: 126, atk: 45, def: 27, agi: 37, mov: 5, jump: 3,
  skills: ['hf1', 'hf2', 'hf3'], ult: 'hfU', passive: ['fox'],
  look: { skin: '#d8a87c', hair: 'topknot', hairC: '#2a2019', brow: 'thick', eyes: 'sharp', beard: 'stubble', robe: { m: '#6e4f3a', t: '#3f2c20', i: '#d8c4a0', s: 'fur' }, weapon: 'blade' },
  bio: '辽东大侠胡一刀之子。为了一户素不相识的人家，追杀仇人千里不肯罢手。' });
P('lingsu', { name: '程灵素', title: '毒手药王传人', book: '飞狐外传', attr: 'rou', hp: 92, atk: 34, def: 21, agi: 33, basic: 'atkThrow', immune: ['poison'],
  skills: ['cls1', 'cls2', 'cls3'], ult: 'clsU', passive: ['venom'],
  look: { skin: '#e9c69c', hair: 'braidF', hairC: '#4a3a28', brow: 'thin', eyes: 'bright', robe: { m: '#7fa07a', t: '#4c6c4c', i: '#f1efdc', s: 'dress' }, weapon: 'needles' },
  bio: '七心海棠是她种的，救人的是她，等人的也是她。' });
P('diyun', { name: '狄云', title: '乡下人', book: '连城诀', attr: 'qiao', hp: 130, atk: 42, def: 28, agi: 32,
  skills: ['diy1', 'diy2', 'diy3'], ult: 'diyU', passive: ['revive'],
  look: { skin: '#d2a074', hair: 'messy', hairC: '#2c241f', brow: 'thick', eyes: 'round', beard: 'stubble', robe: { m: '#8a7f6a', t: '#5e5544', i: '#b8ac92', s: 'beggar' }, weapon: 'bloodblade', extra: ['feather'] },
  bio: '全天下都冤枉过他。他从狱里出来，从雪谷里出来，仍然是个好人。' });
P('zhaomin', { name: '赵敏', title: '绍敏郡主', book: '倚天屠龙记', attr: 'qiao', hp: 106, atk: 40, def: 25, agi: 35,
  skills: ['zm1', 'zm2', 'zm3'], ult: 'zmU', passive: ['scheme'],
  look: { skin: '#f6d8bd', hair: 'tailF', hairC: '#231a1a', brow: 'slant', eyes: 'sharp', robe: { m: '#2f6f9a', t: '#d7a94a', i: '#f6eedb', s: 'armor' }, weapon: 'sword', extra: ['furCollar'] },
  bio: '她要的从来不多：一个人，三件事。' });
P('chengzhi', { name: '袁承志', title: '金蛇郎君传人', book: '碧血剑', attr: 'gang', hp: 128, atk: 43, def: 29, agi: 35,
  skills: ['ycz1', 'ycz2', 'ycz3'], ult: 'yczU', passive: ['warden'],
  look: { skin: '#e0b48c', hair: 'topknot', hairC: '#231e1b', brow: 'mid', eyes: 'round', robe: { m: '#b08a35', t: '#5c4420', i: '#f1e5c4', s: 'robe' }, weapon: 'snakesword' },
  bio: '袁督师之子。他父亲守过一座城，他这辈子欠的，也是一座城。' });
P('qingtong', { name: '霍青桐', title: '翠羽黄衫', book: '书剑恩仇录', attr: 'gang', hp: 108, atk: 41, def: 25, agi: 34, mov: 5,
  skills: ['hqt1', 'hqt2', 'hqt3'], ult: 'hqtU', passive: ['plume'],
  look: { skin: '#f1cfae', hair: 'tailF', hairC: '#2a1e18', brow: 'slant', eyes: 'bright', robe: { m: '#e8c45a', t: '#7a5a22', i: '#fdf4d8', s: 'armor' }, weapon: 'sword', hat: 'feather' },
  bio: '黑水河畔以少胜多的女将军。她从不解释自己的计策，赢了你就懂了。' });
P('zhoubotong', { name: '周伯通', title: '老顽童', book: '射雕英雄传', attr: 'rou', hp: 138, mp: 80, atk: 42, def: 29, agi: 38, mov: 5, jump: 3, basic: 'atkPalm',
  skills: ['zbt1', 'zbt2', 'zbt3'], ult: 'zbtU', passive: ['dual40'],
  look: { skin: '#e4b48c', hair: 'messyW', hairC: '#e8e4da', brow: 'mid', eyes: 'smile', beard: 'longW', robe: { m: '#8fa4a0', t: '#5d7470', i: '#e6ebe6', s: 'robe' }, weapon: 'fist' },
  bio: '见人就要结拜。错时之后他高兴坏了：可以结拜的人多了七百年。' });
P('shipotian', { name: '石破天', title: '狗杂种', book: '侠客行', attr: 'rou', hp: 146, mp: 90, atk: 44, def: 32, agi: 33, basic: 'atkPalm', immune: ['poison', 'silence', 'weak', 'break', 'slow', 'blind', 'taintd'],
  skills: ['spt1', 'spt2', 'spt3'], ult: 'sptU', passive: ['pure'],
  look: { skin: '#e2b48c', hair: 'messy', hairC: '#2a221d', brow: 'thick', eyes: 'round', robe: { m: '#7d8f9e', t: '#4f606e', i: '#dfe6ea', s: 'short' }, weapon: 'fist' },
  bio: '不识字，没名字。满岛高手看了三十年的石壁，他当蝌蚪画看，三天就看完了。' });
P('aqing', { name: '阿青', title: '越女', book: '越女剑', attr: 'qiao', hp: 110, atk: 48, def: 26, agi: 46, mov: 6, jump: 4, basic: 'atkReach',
  skills: ['aq1'], ult: 'aqU', passive: ['lingbo'],
  look: { skin: '#f5d9bd', hair: 'braidF', hairC: '#2a211d', brow: 'thin', eyes: 'bright', robe: { m: '#9cc7a0', t: '#5f8f68', i: '#f4f8ee', s: 'dress' }, weapon: 'bamboo' },
  bio: '最早的一位。赶着一群山羊，从一千七百年前走来。' });

// ———————————————— 敌手与过客 ————————————————
// 杂兵
E('zhuangke', { name: '庄客', attr: 'gang', hp: 74, atk: 29, def: 19, agi: 26, skills: ['e_combo'], look: { skin: '#d9a77c', hair: 'topknot', hairC: '#2c2520', brow: 'thick', eyes: 'sharp', robe: { m: '#7c6a52', t: '#51432f', i: '#cbb994', s: 'short' }, weapon: 'blade', hat: 'band' } });
E('haoke', { name: '江湖豪客', attr: 'qiao', hp: 70, atk: 31, def: 18, agi: 29, skills: ['e_sweep'], basic: 'atkReach', look: { skin: '#d6a274', hair: 'messy', hairC: '#2c2520', brow: 'thick', eyes: 'sharp', beard: 'full', robe: { m: '#5f5a6e', t: '#3b374a', i: '#b7b0c4', s: 'short' }, weapon: 'spear' } });
E('xingxiu', { name: '星宿弟子', attr: 'rou', hp: 68, atk: 30, def: 17, agi: 28, skills: ['e_poison'], look: { skin: '#cfae8a', hair: 'loose', hairC: '#2b2b24', brow: 'slant', eyes: 'sly', robe: { m: '#6b7a3c', t: '#3f4a20', i: '#c6cf94', s: 'short' }, weapon: 'fist', hat: 'douli' }, basic: 'atkPalm' });
E('songshan', { name: '嵩山弟子', attr: 'gang', hp: 78, atk: 31, def: 21, agi: 27, skills: ['e_heavy'], look: { skin: '#dbab80', hair: 'topknot', hairC: '#2c2520', brow: 'thick', eyes: 'sharp', robe: { m: '#b08a3a', t: '#6b4f1c', i: '#eadcb0', s: 'robe' }, weapon: 'sword' } });
E('emei', { name: '峨嵋弟子', attr: 'qiao', hp: 70, atk: 31, def: 18, agi: 31, skills: ['e_combo'], look: { skin: '#f3d3b8', hair: 'bunF', hairC: '#262020', brow: 'thin', eyes: 'cold', robe: { m: '#8aa0a8', t: '#55707a', i: '#eef2f2', s: 'dress' }, weapon: 'sword' } });
E('kunlun', { name: '崆峒弟子', attr: 'gang', hp: 82, atk: 31, def: 20, agi: 25, skills: ['e_palmwind'], basic: 'atkPalm', look: { skin: '#d8a67a', hair: 'topknot', hairC: '#2c2520', brow: 'thick', eyes: 'sharp', beard: 'short', robe: { m: '#6c5d7c', t: '#453a52', i: '#c8bdd2', s: 'robe' }, weapon: 'fist' } });
E('lvyi', { name: '绿衣弟子', attr: 'qiao', hp: 70, atk: 31, def: 19, agi: 30, skills: ['e_net'], look: { skin: '#e8c6a4', hair: 'topknot', hairC: '#2c2520', brow: 'slant', eyes: 'cold', robe: { m: '#4f8a5a', t: '#2e5a38', i: '#d2e4cc', s: 'robe' }, weapon: 'blade' } });
E('jiaozhong', { name: '神教教众', attr: 'gang', hp: 76, atk: 32, def: 20, agi: 28, skills: ['e_combo'], look: { skin: '#d8a67a', hair: 'topknot', hairC: '#2c2520', brow: 'thick', eyes: 'sharp', robe: { m: '#2f2f38', t: '#b5352a', i: '#6e6e78', s: 'short' }, weapon: 'blade', hat: 'band' } });
E('shenlong', { name: '神龙教众', attr: 'qiao', hp: 72, atk: 31, def: 18, agi: 31, skills: ['e_hong2'], look: { skin: '#e4bd96', hair: 'queue', hairC: '#1e1a18', brow: 'mid', eyes: 'sly', robe: { m: '#b8434a', t: '#6e2328', i: '#f0c4b4', s: 'short' }, weapon: 'dagger' } });
E('xueseng', { name: '血刀僧', attr: 'qiao', hp: 80, atk: 34, def: 19, agi: 31, skills: ['e_combo'], look: { skin: '#cf9d74', hair: 'bald', brow: 'thick', eyes: 'sharp', robe: { m: '#a8483a', t: '#6e2a20', i: '#e0a080', s: 'kasaya' }, weapon: 'bloodblade' } });
E('fanseng', { name: '王府番僧', attr: 'gang', hp: 86, atk: 33, def: 22, agi: 26, skills: ['e_palmwind'], basic: 'atkPalm', look: { skin: '#c9976c', hair: 'bald', brow: 'thick', eyes: 'sharp', beard: 'full', robe: { m: '#d0a038', t: '#8a3a2a', i: '#f0d890', s: 'kasaya' }, weapon: 'fist' } });
E('wuseng', { name: '少林武僧', attr: 'gang', hp: 84, atk: 33, def: 22, agi: 27, skills: ['e_staff'], basic: 'atkReach', look: { skin: '#d8aa80', hair: 'bald', brow: 'mid', eyes: 'round', robe: { m: '#b89a5c', t: '#7c6038', i: '#e2d0a4', s: 'kasaya' }, weapon: 'staff' } });
E('gaibang', { name: '污衣叛丐', attr: 'qiao', hp: 80, atk: 33, def: 19, agi: 28, skills: ['e_dog'], basic: 'atkReach', look: { skin: '#cf9d74', hair: 'messy', hairC: '#3a3029', brow: 'thick', eyes: 'sly', beard: 'full', robe: { m: '#7d7361', t: '#544c3e', i: '#a99f88', s: 'beggar' }, weapon: 'staff' } });
E('mengqi', { name: '蒙古骑兵', attr: 'gang', hp: 92, atk: 35, def: 22, agi: 29, mov: 5, skills: ['e_charge'], basic: 'atkReach', look: { skin: '#c9936a', hair: 'queue', hairC: '#241c16', brow: 'thick', eyes: 'sharp', beard: 'mustache', robe: { m: '#5f4a36', t: '#8c6b3f', i: '#c4ab80', s: 'armor' }, weapon: 'spear', hat: 'fur' } });
E('menggong', { name: '蒙古弓手', attr: 'qiao', hp: 70, atk: 33, def: 17, agi: 30, skills: ['e_volley'], basic: 'atkBow', look: { skin: '#c9936a', hair: 'queue', hairC: '#241c16', brow: 'thick', eyes: 'sharp', robe: { m: '#6f5f45', t: '#44382a', i: '#c4ab80', s: 'short' }, weapon: 'bow', hat: 'fur' } });
E('qingbing', { name: '满洲甲兵', attr: 'rou', hp: 94, atk: 33, def: 26, agi: 24, skills: ['e_heavy'], look: { skin: '#d2a078', hair: 'queue', hairC: '#1e1a18', brow: 'thick', eyes: 'sharp', robe: { m: '#34568a', t: '#c9a23a', i: '#8aa4c8', s: 'armor' }, weapon: 'blade', hat: 'qing' } });
E('yanbing', { name: '大燕甲士', attr: 'gang', hp: 92, atk: 36, def: 25, agi: 27, skills: ['e_yuemie'], basic: 'atkReach', look: { skin: '#b9b4ae', hair: 'topknot', hairC: '#3a3a40', brow: 'thick', eyes: 'cold', robe: { m: '#3e4658', t: '#8fa0c0', i: '#6b7690', s: 'armor' }, weapon: 'spear', hat: 'general', ghost: true } });
E('jianying', { name: '石壁剑影', attr: 'qiao', hp: 84, atk: 38, def: 20, agi: 34, skills: ['e_dulong'], basic: 'atk', look: { skin: '#9aa6b4', hair: 'topknot', hairC: '#46505e', brow: 'slant', eyes: 'cold', robe: { m: '#6a7a90', t: '#b8c8da', i: '#93a3b8', s: 'robe' }, weapon: 'sword', ghost: true } });

// 聚贤庄
E('youji', { name: '游骥', title: '聚贤庄主', attr: 'gang', boss: 1, hp: 128, atk: 33, def: 30, agi: 26, skills: ['e_shield'], look: { skin: '#d8a67a', hair: 'topknot', hairC: '#3a332c', brow: 'thick', eyes: 'sharp', beard: 'short', robe: { m: '#6f4a3a', t: '#b08a3a', i: '#e0d0a8', s: 'robe' }, weapon: 'shield' }, bio: '聚贤庄的大庄主，一面圆盾使得密不透风。' });
E('youju', { name: '游驹', title: '聚贤庄主', attr: 'gang', boss: 1, hp: 118, atk: 34, def: 27, agi: 28, skills: ['e_shield'], look: { skin: '#dbab80', hair: 'topknot', hairC: '#2c2520', brow: 'thick', eyes: 'sharp', beard: 'mustache', robe: { m: '#4f5a6a', t: '#b08a3a', i: '#e0d0a8', s: 'robe' }, weapon: 'shield' }, bio: '游骥之弟，性子更急。' });
E('xuemuhua', { name: '薛慕华', title: '阎王敌', attr: 'rou', hp: 96, atk: 27, def: 22, agi: 28, skills: ['e_healer'], look: { skin: '#e0b890', hair: 'scholar', hairC: '#4a423a', brow: 'mid', eyes: 'calm', beard: 'goatee', robe: { m: '#8c8f7a', t: '#5d604c', i: '#e6e4d0', s: 'robe' }, weapon: 'needles' }, bio: '逍遥派门下神医，外号“阎王敌”。' });
E('zhaixing', { name: '摘星子', title: '星宿大师兄', attr: 'rou', boss: 1, hp: 130, atk: 34, def: 23, agi: 30, skills: ['e_poison', 'e_poisonB'], basic: 'atkPalm', look: { skin: '#cfb08c', hair: 'loose', hairC: '#2b2b24', brow: 'slant', eyes: 'sly', robe: { m: '#4f6a3c', t: '#c9a23a', i: '#c6cf94', s: 'robe' }, weapon: 'fist' }, bio: '星宿派的大师兄，“大师兄”这三个字是要抢的。' });
// 光明顶
E('miejue', { name: '灭绝师太', title: '峨嵋掌门', attr: 'gang', boss: 2, hp: 190, atk: 40, def: 28, agi: 33, skills: ['e_yitian', 'e_miejue'], look: { skin: '#e8c8a8', hair: 'nunHat', hairC: '#8a8f96', brow: 'fall', eyes: 'cold', robe: { m: '#7c8a96', t: '#4a5662', i: '#e8ecee', s: 'robe' }, weapon: 'sword' }, bio: '两条眉毛往下一垂，便要杀人。' });
E('yuebuqun', { name: '岳不群', title: '君子剑', attr: 'rou', boss: 2, hp: 168, atk: 37, def: 28, agi: 33, skills: ['e_zixia', 'e_junzi'], look: { skin: '#e6c2a0', hair: 'scholar', hairC: '#241f1d', brow: 'mid', eyes: 'calm', beard: 'long', robe: { m: '#7a6aa0', t: '#4a3f6e', i: '#eee8f4', s: 'robe' }, weapon: 'sword' }, bio: '人称君子剑。他说自己来光明顶，是为了武林正道。' });
E('chengkun', { name: '成昆', title: '混元霹雳手', attr: 'rou', boss: 2, hp: 190, atk: 40, def: 28, agi: 33, skills: ['e_huanyin', 'e_hunyuan'], basic: 'atkPalm', look: { skin: '#c8a684', hair: 'bald', brow: 'slant', eyes: 'sly', robe: { m: '#4f4a44', t: '#2a2622', i: '#8f887c', s: 'kasaya' }, weapon: 'fist' }, bio: '为了一段旧情，要灭了一整个教。' });
E('zuolengchan', { name: '左冷禅', title: '嵩山掌门', attr: 'rou', boss: 2, hp: 190, atk: 40, def: 30, agi: 31, skills: ['e_hanbing', 'e_songshan'], look: { skin: '#dcb28a', hair: 'topknot', hairC: '#3a3430', brow: 'slant', eyes: 'cold', beard: 'long', robe: { m: '#c0983c', t: '#6b4f1c', i: '#f2e6bc', s: 'robe' }, weapon: 'sword' }, bio: '五岳并派只是开始，他还想并更多。' });
// 绝情谷
E('gongsunzhi', { name: '公孙止', title: '绝情谷主', attr: 'qiao', boss: 2, hp: 190, atk: 41, def: 27, agi: 34, skills: ['e_yinyang', 'e_net'], look: { skin: '#e0c0a0', hair: 'topknot', hairC: '#241f1d', brow: 'mid', eyes: 'cold', beard: 'mustache', robe: { m: '#34506e', t: '#1e3248', i: '#c8d6e2', s: 'robe' }, weapon: 'doubleblade' }, bio: '谷中种满情花，谷主自己倒是最不懂情的一个。' });
E('limochou', { name: '李莫愁', title: '赤练仙子', attr: 'rou', boss: 2, hp: 168, atk: 41, def: 25, agi: 37, skills: ['e_needle', 'e_chilian', 'e_whisk'], look: { skin: '#f3d4bc', hair: 'bunF', hairC: '#241c20', brow: 'slant', eyes: 'cold', robe: { m: '#d8b860', t: '#9a7a30', i: '#fbf2d4', s: 'dress' }, weapon: 'whisk' }, bio: '一辈子只问一句话，问到后来只剩下杀人。' });
// 珍珑
E('dingchunqiu', { name: '丁春秋', title: '星宿老怪', attr: 'rou', boss: 2, hp: 205, atk: 41, def: 27, agi: 33, skills: ['e_poisonA', 'e_poisonB', 'e_poison'], basic: 'atkPalm', look: { skin: '#f0cbb0', hair: 'messyW', hairC: '#f2f0ea', brow: 'mid', eyes: 'sly', beard: 'longW', robe: { m: '#d8cfa4', t: '#8a9a5c', i: '#fbf8e8', s: 'robe' }, weapon: 'fan' }, bio: '鹤发童颜，仙风道骨，毒死的人比他的头发还多。' });
E('heibaizi', { name: '黑白子', title: '梅庄二庄主', attr: 'qiao', boss: 1, hp: 140, atk: 37, def: 25, agi: 31, skills: ['e_chess'], look: { skin: '#f2e2d2', hair: 'topknot', hairC: '#16131a', brow: 'mid', eyes: 'calm', beard: 'goatee', robe: { m: '#2c2c34', t: '#f2f0ea', i: '#f2f0ea', s: 'robe' }, weapon: 'fist' }, basic: 'atkThrow', bio: '棋痴。听说天下有一局没人解得开的棋，鞋都没穿好就来了。' });
E('tubiweng', { name: '秃笔翁', title: '梅庄三庄主', attr: 'gang', boss: 1, hp: 138, atk: 37, def: 25, agi: 30, skills: ['e_brush'], look: { skin: '#e0b48c', hair: 'balding', hairC: '#6a625a', brow: 'mid', eyes: 'smile', beard: 'short', robe: { m: '#6a5a7a', t: '#42364f', i: '#d8cce2', s: 'robe' }, weapon: 'brush' }, bio: '书法里藏着打穴，打穴里藏着书法。' });
E('huangzhong', { name: '黄钟公', title: '梅庄大庄主', attr: 'rou', boss: 1, hp: 140, atk: 37, def: 24, agi: 30, skills: ['e_qin'], look: { skin: '#e6c4a0', hair: 'scholar', hairC: '#d8d4ca', brow: 'mid', eyes: 'calm', beard: 'longW', robe: { m: '#8a7a5a', t: '#5a4c34', i: '#eee6d0', s: 'robe' }, weapon: 'zither' }, basic: 'atkThrow', bio: '琴痴，一心只想听一曲广陵散。' });
E('jiumozhi', { name: '鸠摩智', title: '大轮明王', attr: 'gang', boss: 2, hp: 210, atk: 43, def: 30, agi: 33, skills: ['e_flame', 'e_xiaowu', 'e_moku'], basic: 'atkPalm', look: { skin: '#cf9f72', hair: 'bald', brow: 'mid', eyes: 'calm', robe: { m: '#d8a038', t: '#9a3a2a', i: '#f6dc94', s: 'kasaya' }, weapon: 'fist' }, bio: '吐蕃国师。会的武功太多，想要的武功更多。' });
E('murongfu', { name: '慕容复', title: '南慕容', attr: 'qiao', boss: 3, hp: 220, atk: 43, def: 29, agi: 36, skills: ['e_douzhuan', 'e_canhe', 'e_murongSword'], look: { skin: '#f2d4b8', hair: 'crown', hairC: '#221c1c', brow: 'slant', eyes: 'cold', robe: { m: '#e2c55a', t: '#8a6a20', i: '#fdf6dc', s: 'imperial' }, weapon: 'sword' }, bio: '姑苏慕容。一生都在照一面叫“大燕”的镜子。' });
// 黑木崖
E('dongfang', { name: '东方不败', title: '日出东方', attr: 'qiao', boss: 3, hp: 225, atk: 44, def: 28, agi: 46, mov: 6, jump: 3, skills: ['e_embroid', 'e_kuihua', 'e_kuihuaU'], basic: 'atkThrow', passive: ['sunflower'], look: { skin: '#f9e4d6', hair: 'longF', hairC: '#1d181c', brow: 'thin', eyes: 'cold', robe: { m: '#c22f3a', t: '#7a1420', i: '#f6b8a8', s: 'dress' }, weapon: 'needles', extra: ['rouge'] }, bio: '天下第一。绣花的时候，最好别去打扰。' });
E('yanglianting', { name: '杨莲亭', title: '大总管', attr: 'gang', hp: 110, atk: 33, def: 24, agi: 24, skills: ['e_cult'], look: { skin: '#dcae84', hair: 'topknot', hairC: '#241f1d', brow: 'thick', eyes: 'sly', beard: 'full', robe: { m: '#a8483a', t: '#c9a23a', i: '#f0d8b0', s: 'imperial' }, weapon: 'blade' }, bio: '他要是出了事，东方不败的针就会乱。' });
E('hongantong', { name: '洪安通', title: '神龙教主', attr: 'gang', boss: 2, hp: 210, atk: 42, def: 29, agi: 31, skills: ['e_hong', 'e_hong2', 'e_cult'], basic: 'atkPalm', look: { skin: '#d8b08a', hair: 'queue', hairC: '#d8d2c6', brow: 'thick', eyes: 'cold', beard: 'longW', robe: { m: '#8a2f34', t: '#c9a23a', i: '#f0d0a8', s: 'imperial' }, weapon: 'fist' }, bio: '仙福永享的那一位。没想到会遇见千秋万载的那一位。' });
E('renwoxing', { name: '任我行', title: '前任教主', attr: 'rou', hp: 190, atk: 42, def: 29, agi: 32, skills: ['e_xixing'], basic: 'atkPalm', look: { skin: '#dcb48e', hair: 'long', hairC: '#2a2624', brow: 'thick', eyes: 'sharp', beard: 'long', robe: { m: '#2c3440', t: '#8a2f34', i: '#8894a4', s: 'robe' }, weapon: 'sword' }, bio: '在西湖底关了十二年，出来第一件事是上黑木崖算账。' });
E('xiangwentian', { name: '向问天', title: '光明左使', attr: 'qiao', hp: 150, atk: 39, def: 27, agi: 31, skills: ['e_net', 'e_sweep'], basic: 'atkReach', look: { skin: '#d8a67a', hair: 'messy', hairC: '#3a332c', brow: 'thick', eyes: 'sharp', beard: 'full', robe: { m: '#e8e2d2', t: '#8c8270', i: '#c8bfa8', s: 'robe' }, weapon: 'chain' }, bio: '天王老子。' });
// 雪谷
E('xuedao', { name: '血刀老祖', title: '血刀门主', attr: 'qiao', boss: 2, hp: 210, atk: 43, def: 27, agi: 36, skills: ['e_xuedao', 'e_xuedao2'], look: { skin: '#cfa27a', hair: 'bald', brow: 'mid', eyes: 'sly', beard: 'goateeW', robe: { m: '#9a3a30', t: '#5e1f18', i: '#d89a80', s: 'kasaya' }, weapon: 'bloodblade' }, bio: '恶得坦坦荡荡，雪底下憋气的功夫天下无双。' });
E('luzhangke', { name: '鹿杖客', title: '玄冥二老', attr: 'rou', boss: 1, hp: 165, atk: 40, def: 27, agi: 33, skills: ['e_xuanming', 'e_sweep'], basic: 'atkReach', look: { skin: '#d0ad8a', hair: 'balding', hairC: '#8c8478', brow: 'slant', eyes: 'sly', beard: 'goatee', robe: { m: '#5a6a5a', t: '#384438', i: '#bcc8b8', s: 'robe' }, weapon: 'staff' }, bio: '玄冥二老之一，好色。' });
E('hebiweng', { name: '鹤笔翁', title: '玄冥二老', attr: 'rou', boss: 1, hp: 165, atk: 40, def: 27, agi: 33, skills: ['e_xuanming', 'e_bi'], look: { skin: '#e0bc96', hair: 'balding', hairC: '#8c8478', brow: 'mid', eyes: 'lazy', beard: 'short', robe: { m: '#6a5a7a', t: '#403650', i: '#c8bcd6', s: 'robe' }, weapon: 'brush' }, bio: '玄冥二老之一，好酒。' });
E('tianguinong', { name: '田归农', title: '天龙门主', attr: 'qiao', boss: 1, hp: 150, atk: 38, def: 25, agi: 33, skills: ['e_tgn', 'e_junzi'], look: { skin: '#ecc8a6', hair: 'scholar', hairC: '#241f1d', brow: 'slant', eyes: 'sly', beard: 'mustache', robe: { m: '#b8a05a', t: '#6e5a26', i: '#f6ecc8', s: 'robe' }, weapon: 'sword' }, bio: '长得好看，做的事都不好看。' });
E('miaorenfeng', { name: '苗人凤', title: '打遍天下无敌手', attr: 'gang', hp: 185, atk: 44, def: 30, agi: 34, skills: ['e_songshan', 'e_tgn'], look: { skin: '#d2a67c', hair: 'topknot', hairC: '#3a332c', brow: 'thick', eyes: 'lazy', beard: 'stubble', robe: { m: '#c2a03a', t: '#5c4a1c', i: '#efe2b4', s: 'robe' }, weapon: 'sword', build: 1.1 }, bio: '金面佛。一生只佩服过一个对手，那人姓胡。' });
// 少林
E('youtanzhi', { name: '庄聚贤', title: '极乐派掌门', attr: 'rou', boss: 2, hp: 190, atk: 42, def: 26, agi: 34, skills: ['e_icepalm', 'e_dog'], basic: 'atkPalm', look: { skin: '#8c8f96', hair: 'ironMask', hairC: '#4a4e56', brow: 'none', eyes: 'cold', robe: { m: '#5a5f74', t: '#33374a', i: '#aab0c4', s: 'robe' }, weapon: 'fist' }, bio: '聚贤庄的少庄主游坦之。铁面具下面是谁，连他自己也快忘了。' });
E('murongbo', { name: '慕容博', title: '灰衣僧', attr: 'qiao', boss: 2, hp: 200, atk: 42, def: 29, agi: 35, skills: ['e_canhe', 'e_moku', 'e_douzhuan'], basic: 'atkPalm', look: { skin: '#d8b08a', hair: 'bald', brow: 'slant', eyes: 'calm', beard: 'goateeW', robe: { m: '#8a8a88', t: '#5c5c5a', i: '#c4c4c0', s: 'kasaya' }, weapon: 'fist' }, bio: '死过一次的人，在藏经阁里又藏了三十年。' });
E('xiaoyuanshan', { name: '萧远山', title: '黑衣僧', attr: 'gang', hp: 190, atk: 43, def: 29, agi: 33, skills: ['e_xianglong', 'e_moku'], basic: 'atkPalm', look: { skin: '#c99a70', hair: 'bald', brow: 'thick', eyes: 'sharp', beard: 'full', robe: { m: '#33302c', t: '#1c1a18', i: '#6e685e', s: 'kasaya' }, weapon: 'fist', build: 1.12 }, bio: '从雁门关的崖底爬上来的父亲。' });
E('xiexun', { name: '谢逊', title: '金毛狮王', attr: 'gang', hp: 175, atk: 43, def: 28, agi: 30, skills: ['e_tulong', 'e_lion'], look: { skin: '#d2a27a', hair: 'mane', hairC: '#d8a84a', brow: 'thick', eyes: 'blind', beard: 'mane', robe: { m: '#6a5a44', t: '#42362a', i: '#b4a488', s: 'fur' }, weapon: 'blade', build: 1.15 }, bio: '瞎了眼之后，才看清仇人是谁。' });
E('duseng', { name: '渡厄', title: '三渡', attr: 'gang', boss: 1, hp: 160, atk: 39, def: 32, agi: 29, mov: 2, skills: ['e_bian'], basic: 'atkReach', look: { skin: '#b88e64', hair: 'bald', brow: 'mid', eyes: 'closed', beard: 'longW', robe: { m: '#c4b07c', t: '#8a744a', i: '#e8dcb4', s: 'kasaya' }, weapon: 'chain' }, bio: '三株苍松下坐禅数十年，一条黑索能圈住天下高手。' });
E('saodi', { name: '扫地僧', title: '无名', attr: 'rou', hp: 400, atk: 60, def: 60, agi: 30, skills: [], basic: 'atkPalm', look: { skin: '#d8b48e', hair: 'bald', brow: 'mid', eyes: 'smile', beard: 'longW', robe: { m: '#7c7c78', t: '#5a5a56', i: '#b8b8b2', s: 'kasaya' }, weapon: 'broom' }, bio: '在藏经阁扫了四十几年地，没人问过他叫什么。' });
// 襄阳
E('jinlun', { name: '金轮国师', title: '蒙古国师', attr: 'gang', boss: 3, hp: 240, atk: 45, def: 32, agi: 33, skills: ['e_wheel', 'e_dragonelephant'], basic: 'atkPalm', look: { skin: '#c99a6c', hair: 'bald', brow: 'thick', eyes: 'sharp', robe: { m: '#c8602e', t: '#c9a23a', i: '#f6cc84', s: 'kasaya' }, weapon: 'wheel', build: 1.14 }, bio: '龙象般若功练到第十层，前无古人。后面来的古人倒是不少。' });
E('huodu', { name: '霍都', title: '蒙古王子', attr: 'qiao', boss: 1, hp: 160, atk: 40, def: 26, agi: 35, skills: ['e_fan'], basic: 'atkReach', look: { skin: '#e6c09a', hair: 'queue', hairC: '#241c16', brow: 'slant', eyes: 'sly', robe: { m: '#d8c8a0', t: '#8c6b3f', i: '#fbf4e0', s: 'robe' }, weapon: 'fan' }, bio: '一柄折扇，一肚子坏水。' });
E('daerba', { name: '达尔巴', title: '金刚杵', attr: 'gang', boss: 1, hp: 190, atk: 42, def: 29, agi: 26, skills: ['e_jgc'], look: { skin: '#c08a5c', hair: 'bald', brow: 'thick', eyes: 'round', robe: { m: '#a84a2e', t: '#6e2a18', i: '#e4a070', s: 'kasaya' }, weapon: 'mace', build: 1.18 }, bio: '力气大，脑筋直，以为杨过是他大师兄转世。' });
E('aobai', { name: '鳌拜', title: '满洲第一勇士', attr: 'gang', boss: 2, hp: 220, atk: 44, def: 33, agi: 28, skills: ['e_aobai'], basic: 'atkPalm', look: { skin: '#cf9a70', hair: 'queue', hairC: '#3a332c', brow: 'thick', eyes: 'sharp', beard: 'full', robe: { m: '#2f4f86', t: '#c9a23a', i: '#9ab0d4', s: 'armor' }, weapon: 'fist', hat: 'qing', build: 1.18 }, bio: '生平只在一个小太监手里栽过跟头。' });
// 华山
E('ouyangfeng', { name: '欧阳锋', title: '西毒', attr: 'rou', boss: 3, hp: 250, atk: 46, def: 31, agi: 35, skills: ['e_hama', 'e_snake', 'e_reverse'], basic: 'atkPalm', look: { skin: '#cfa680', hair: 'messy', hairC: '#6a625a', brow: 'thick', eyes: 'sharp', beard: 'full', robe: { m: '#e6e0d0', t: '#8c8270', i: '#c8bfa8', s: 'robe' }, weapon: 'snakestaff' }, bio: '天下第一是疯子当上的。他倒立着问每个人：我是谁？' });
E('huangyaoshi', { name: '黄药师', title: '东邪', attr: 'qiao', boss: 2, hp: 190, atk: 42, def: 29, agi: 36, skills: ['e_tanzhi', 'e_yuxiao'], basic: 'atkReach', look: { skin: '#f0d2b4', hair: 'scholar', hairC: '#2a2624', brow: 'slant', eyes: 'calm', beard: 'mustache', robe: { m: '#5a7a6a', t: '#34503f', i: '#e2ece2', s: 'robe' }, weapon: 'flute' }, bio: '桃花岛主。谁说他坏他不在乎，谁说他俗他翻脸。' });
E('yideng', { name: '一灯大师', title: '南帝', attr: 'gang', boss: 2, hp: 185, atk: 40, def: 30, agi: 32, skills: ['e_yiyang', 'e_yideng'], basic: 'atkPalm', look: { skin: '#e0bc92', hair: 'bald', brow: 'longW', eyes: 'smile', beard: 'longW', robe: { m: '#d8c08a', t: '#9a7c4a', i: '#f6ecd0', s: 'kasaya' }, weapon: 'fist' }, bio: '俗家名讳段智兴，大理国的前皇帝。他有一位祖父，名讳是段誉。' });
E('hongqigong', { name: '洪七公', title: '北丐', attr: 'gang', boss: 2, hp: 200, atk: 43, def: 29, agi: 33, skills: ['e_xianglong', 'e_dog'], basic: 'atkPalm', look: { skin: '#dba87c', hair: 'messyW', hairC: '#a8a096', brow: 'thick', eyes: 'smile', beard: 'goateeW', robe: { m: '#8a7a5c', t: '#5e523c', i: '#c4b592', s: 'beggar' }, weapon: 'staffG', extra: ['gourd'] }, bio: '九指神丐。只要有好菜，什么都好商量。' });
E('fengqingyang', { name: '风清扬', title: '剑宗前辈', attr: 'qiao', boss: 2, hp: 190, atk: 45, def: 28, agi: 40, skills: ['lhc1', 'lhc3', 'e_dulong'], passive: ['foresee'], look: { skin: '#e2c09c', hair: 'messyW', hairC: '#e6e2d8', brow: 'longW', eyes: 'calm', beard: 'longW', robe: { m: '#5f7a94', t: '#3a5068', i: '#e2eaf0', s: 'robe' }, weapon: 'sword' }, bio: '思过崖后洞的隐者。' });
// 终局
E('murongS', { name: '慕容复', title: '太玄燕帝', attr: 'rou', boss: 3, hp: 330, mp: 200, atk: 48, def: 32, agi: 38, skills: ['e_starfall', 'e_douzhuan', 'e_timeback', 'e_murongSword'], basic: 'atkReach', passive: ['warp'], look: { skin: '#e6d4c8', hair: 'crown', hairC: '#5a5a78', brow: 'slant', eyes: 'cold', robe: { m: '#3c3a6e', t: '#e2c55a', i: '#b0a8e0', s: 'imperial' }, weapon: 'sword', extra: ['halo'] }, bio: '把星斗拨错了位置的人。' });
E('wangyuyan', { name: '王语嫣', title: '神仙姐姐', attr: 'rou', hp: 80, atk: 10, def: 18, agi: 24, skills: [], look: { skin: '#fbe6d6', hair: 'longF', hairC: '#1f1a1e', brow: 'thin', eyes: 'calm', robe: { m: '#f2e2ea', t: '#c48aa4', i: '#ffffff', s: 'dress' }, weapon: 'none' }, bio: '天下武功都装在心里，心里却只装着一个表哥。' });
E('zhangsanfeng', { name: '张三丰', title: '武当祖师', attr: 'rou', hp: 300, atk: 50, def: 45, agi: 32, skills: [], basic: 'atkPalm', look: { skin: '#e2bc94', hair: 'daoist', hairC: '#eceae2', brow: 'longW', eyes: 'smile', beard: 'longW', robe: { m: '#7a8c98', t: '#2c3440', i: '#eef2f4', s: 'robe' }, weapon: 'whisk' }, bio: '百岁真人。小时候叫张君宝，在华山上见过杨过。' });
E('shuosi', { name: '太岳四侠', title: '杂货铺', attr: 'gang', hp: 60, atk: 10, def: 10, agi: 10, skills: [], look: { skin: '#dcae84', hair: 'topknot', hairC: '#2c2520', brow: 'thick', eyes: 'round', beard: 'mustache', robe: { m: '#7a6a8a', t: '#4a3c5a', i: '#d8cce2', s: 'short' }, weapon: 'blade', hat: 'band' }, bio: '逍遥子、常长风、花剑影、盖一鸣。武功不高，名头极长，如今在客栈门口摆摊。' });
E('zhanggui', { name: '老掌柜', title: '悦来客栈', attr: 'rou', hp: 60, atk: 10, def: 10, agi: 10, skills: [], look: { skin: '#e0b48c', hair: 'scholar', hairC: '#8c857a', brow: 'mid', eyes: 'smile', beard: 'goateeW', robe: { m: '#6e5a44', t: '#40342a', i: '#d8c8a8', s: 'robe' }, weapon: 'none', hat: 'cap' }, bio: '哪朝哪代都有悦来客栈，所以时光怎么错，这里都不会错。' });

export const UNITS = U;
export const HERO_ORDER = ['qiaofeng', 'guojing', 'huangrong', 'linghu', 'azhu', 'wuji', 'yangguo', 'xiaolongnv', 'duanyu', 'xuzhu', 'yingying', 'weixiaobao', 'hufei', 'lingsu', 'diyun', 'zhaomin', 'chengzhi', 'qingtong', 'zhoubotong', 'shipotian', 'aqing'];
export const PASSIVES = {
  berserk: ['燕云豪气', '气血越低伤害越高，最多 +40%'],
  guard: ['为国为民', '相邻友方所受伤害 −20%'],
  wise: ['女中诸葛', '开战侠气 +2；每次行动时三成半机会侠气 +1'],
  foresee: ['料敌机先', '遭近身攻击时，35% 机会完全避开并反击'],
  decoy: ['李代桃僵', '每战首次受致命伤时，以替身避过，保留 1 点气血'],
  jiuyang: ['九阳神功', '每次行动时回复 6% 气血、8 点内力；免疫中毒、迟缓'],
  sorrow: ['黯然', '气血低于一半时伤害 +25%'],
  dual30: ['左右互搏', '攻击后 30% 机会以六成威力再击一次'],
  dual40: ['左右互搏', '攻击后 40% 机会以六成威力再击一次'],
  lingbo: ['凌波微步', '闪避 +20，可穿过敌人，可踏水而行'],
  seventy: ['七十年功力', '内力消耗 −30%；每次行动时回复 4% 气血'],
  holy: ['圣姑之威', '相邻敌人伤害 −15%'],
  lucky: ['福大命大', '受致命伤时一半机会保留 1 点气血（每战两次）'],
  fox: ['飞狐', '雪地不减速；击倒敌人后下次行动大幅提前'],
  venom: ['毒手药心', '免疫中毒；中毒的敌人受全队伤害 +12%'],
  revive: ['神照重生', '每战首次倒下时，以四成气血复活'],
  scheme: ['智计百出', '带有异状的敌人受全队伤害 +10%'],
  warden: ['督师遗风', '本回合未移动时受到伤害 −15%；居高临下时伤害再 +10%'],
  plume: ['翠羽黄衫', '两格内友方命中 +10、会心 +10'],
  pure: ['无名璞玉', '免疫大部分异状'],
  sunflower: ['葵花宝典', '闪避 +18；若杨莲亭倒下，心神大乱，闪避尽失、防御大减'],
  warp: ['太玄错时', '气血每降四分之一，便撕开一次时隙'],
};
