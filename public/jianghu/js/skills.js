// 武功表。type: gang 刚 / rou 柔 / qiao 巧；柔克刚，刚克巧，巧克柔
// shape: single dia1 dia2 dia3 line cone row self1 self2 self3 all leap
// eff: push pull status heal healMp drainMp lifesteal ignore crit hits selfDmg haste swap gauge silver dice six
const S = {};
const add = (id, o) => { S[id] = Object.assign({ id, mp: 0, range: [1, 1], shape: 'single', target: 'enemy', pow: 0, fx: 'palm', cd: 0, eff: {} }, o); };
const st = (k, turns, chance = 1, v) => ({ k, turns, chance, v });

// —— 普攻 ——
add('atk', { name: '出招', type: null, pow: 1, fx: 'slash', basic: true, desc: '寻常一击。' });
add('atkPalm', { name: '出掌', type: null, pow: 1, fx: 'palm', basic: true, desc: '寻常一掌。' });
add('atkBow', { name: '射箭', type: null, pow: 0.9, range: [2, 5], fx: 'arrow', basic: true, desc: '远远一箭。' });
add('atkThrow', { name: '暗器', type: null, pow: 0.85, range: [1, 4], fx: 'needle', basic: true, desc: '打出暗器。' });
add('atkReach', { name: '出招', type: null, pow: 1, range: [1, 2], fx: 'thrust', basic: true, desc: '兵器较长，可隔一格伤敌。' });

// —— 乔峰 ——
add('qf1', { name: '亢龙有悔', type: 'gang', mp: 10, pow: 1.4, fx: 'dragon', eff: { push: 2 }, desc: '一掌推出，击退两格，撞上东西再受伤。' });
add('qf2', { name: '擒龙功', type: 'rou', mp: 8, range: [2, 4], pow: 0.75, fx: 'pull', eff: { pull: 3, st: [st('break', 2)] }, desc: '凌空将敌人抓到身前并破防。' });
add('qf3', { name: '龙战于野', type: 'gang', mp: 16, shape: 'line', n: 3, range: [1, 1], pow: 1.2, fx: 'dragon', lv: 3, desc: '掌力贯穿前方三格。' });
add('qfU', { name: '虽千万人', type: 'gang', gauge: 5, shape: 'self2', range: [0, 0], pow: 1.6, fx: 'dragonring', ult: true, eff: { push: 1, selfSt: [st('atkUp', 3)] }, desc: '四面八方皆是掌影，击退周身两格之敌，自身刚猛。' });
// —— 郭靖 ——
add('gj1', { name: '飞龙在天', type: 'gang', mp: 10, range: [1, 4], shape: 'leap', pow: 1.3, fx: 'dragon', desc: '跃起落到敌人身旁，凌空下击。' });
add('gj2', { name: '空明拳', type: 'rou', mp: 8, pow: 1.05, fx: 'palm', eff: { st: [st('weak', 2)] }, desc: '拳劲虚空若有若无，令敌虚弱。' });
add('gj3', { name: '九阴疗伤', type: 'rou', mp: 14, range: [0, 1], target: 'ally', fx: 'heal', eff: { heal: 0.36, cleanse: true }, lv: 3, desc: '以真经心法疗伤，并解除异状。' });
add('gjU', { name: '降龙十八掌', type: 'gang', gauge: 5, shape: 'cone', n: 3, pow: 1.9, fx: 'dragon', ult: true, eff: { push: 1, selfSt: [st('defUp', 2)] }, desc: '十八掌连环推出，横扫前方。' });
// —— 黄蓉 ——
add('hr1', { name: '打狗棒·绊', type: 'qiao', mp: 8, range: [1, 2], pow: 0.95, fx: 'staff', eff: { st: [st('root', 1)] }, desc: '棒走轻灵，绊住敌人脚步。' });
add('hr2', { name: '兰花拂穴手', type: 'rou', mp: 12, pow: 0.8, fx: 'flower', eff: { st: [st('stun', 1, 0.6)] }, desc: '六成机会点中穴道，令敌停一回。' });
add('hr3', { name: '桃花迷阵', type: 'qiao', mp: 14, range: [0, 3], shape: 'dia1', target: 'ally', fx: 'petal', eff: { st: [st('evade', 2)] }, lv: 3, desc: '布下桃花阵，友方身形飘忽。' });
add('hrU', { name: '天下无狗', type: 'qiao', gauge: 5, shape: 'self2', range: [0, 0], pow: 1.35, fx: 'staffring', ult: true, eff: { st: [st('slow', 2), st('root', 1)] }, desc: '棒影化作一片碧光，周身之敌迟缓定身。' });
// —— 令狐冲 ——
add('lhc1', { name: '破剑式', type: 'qiao', mp: 8, pow: 1.2, fx: 'sword', eff: { ignore: 0.5 }, desc: '看破招式间隙，无视一半防御。' });
add('lhc2', { name: '破气式', type: 'qiao', mp: 12, pow: 1.0, fx: 'sword', eff: { drainMp: 20, st: [st('silence', 2)] }, desc: '专破内家真气，封住内力。' });
add('lhc3', { name: '有凤来仪', type: 'qiao', mp: 14, shape: 'row', pow: 1.15, fx: 'sword', lv: 3, desc: '华山剑法，横扫身前三格。' });
add('lhcU', { name: '无招胜有招', type: 'qiao', gauge: 5, range: [1, 2], pow: 2.5, fx: 'swordrain', ult: true, eff: { ignore: 0.6, sure: true }, desc: '剑随意走，必中且无视大半防御。' });
// —— 阿朱 ——
add('az1', { name: '妙手回春', type: 'rou', mp: 10, range: [0, 3], target: 'ally', fx: 'heal', eff: { heal: 0.3 }, desc: '从薛神医处学来的医术，回复气血。' });
add('az2', { name: '易容改扮', type: 'qiao', mp: 10, range: [0, 2], target: 'ally', fx: 'petal', eff: { st: [st('stealth', 2)] }, desc: '扮作敌人模样，出手前不会被盯上。' });
add('az3', { name: '移形换位', type: 'qiao', mp: 8, range: [1, 5], target: 'ally', fx: 'petal', eff: { swap: true, heal: 0.12 }, lv: 3, desc: '与友方互换位置，并略作疗伤。' });
add('azU', { name: '塞上之约', type: 'rou', gauge: 5, shape: 'all', range: [0, 0], target: 'ally', fx: 'heal', ult: true, eff: { heal: 0.4, cleanse: true }, desc: '全体回复四成气血，解除异状。' });
// —— 张无忌 ——
add('zwj1', { name: '七伤拳', type: 'gang', mp: 10, pow: 1.55, fx: 'palm', eff: { st: [st('break', 2)], selfDmg: 0.05 }, desc: '先伤己后伤人，重击并破防。' });
add('zwj2', { name: '乾坤大挪移', type: 'rou', mp: 14, range: [0, 0], target: 'self', fx: 'taichi', cd: 2, eff: { st: [st('redirect', 3)] }, desc: '三回合内，挪开下一次攻击并奉还给对手。' });
add('zwj3', { name: '太极云手', type: 'rou', mp: 14, shape: 'self1', range: [0, 0], pow: 1.05, fx: 'taichi', eff: { push: 1, st: [st('slow', 2)] }, lv: 3, desc: '圆转如意，推开身周之敌并令其迟缓。' });
add('zwjU', { name: '九阳普照', type: 'gang', gauge: 5, shape: 'cone', n: 3, pow: 1.8, fx: 'fire', ult: true, eff: { st: [st('burn', 2)], selfHeal: 0.2 }, desc: '九阳真气如烈日喷薄，灼烧前方并自愈。' });
// —— 杨过 ——
add('yg1', { name: '玄铁重剑', type: 'gang', mp: 10, pow: 1.45, fx: 'heavy', eff: { push: 1, st: [st('break', 2)] }, desc: '重剑无锋，击退并破防。' });
add('yg2', { name: '弹指神通', type: 'qiao', mp: 8, range: [2, 5], pow: 0.95, fx: 'needle', eff: { crit: 15 }, desc: '飞石破空，远处伤敌。' });
add('yg3', { name: '海潮剑势', type: 'gang', mp: 15, shape: 'row', pow: 1.25, fx: 'heavy', eff: { push: 1 }, lv: 3, desc: '海潮中练出的剑势，横扫身前三格。' });
add('ygU', { name: '黯然销魂', type: 'rou', gauge: 5, pow: 2.2, fx: 'sorrow', ult: true, eff: { sorrow: true }, desc: '心中越苦威力越大：气血越低，或小龙女不在身边，伤害越高。' });
// —— 小龙女 ——
add('xln1', { name: '玉蜂针', type: 'qiao', mp: 8, range: [2, 4], pow: 0.8, fx: 'needle', eff: { st: [st('poison', 3)] }, desc: '细针破空，令敌中毒。' });
add('xln2', { name: '天罗地网', type: 'rou', mp: 10, shape: 'row', pow: 0.95, fx: 'ribbon', eff: { st: [st('slow', 2)] }, desc: '掌影如网，横扫三格并迟缓。' });
add('xln3', { name: '寒玉心法', type: 'rou', mp: 10, range: [0, 0], target: 'self', fx: 'ice', eff: { heal: 0.3, st: [st('defUp', 2)] }, lv: 3, desc: '心如止水，回复气血并护体。' });
add('xlnU', { name: '双手素心', type: 'qiao', gauge: 5, pow: 0.95, fx: 'swordrain', ult: true, eff: { hits: 3, st: [st('bleed', 2)] }, desc: '左右手各使一套剑法，一人三剑。' });
// —— 段誉 ——
add('dy1', { name: '少商剑', type: 'gang', mp: 10, range: [2, 5], pow: 1.45, fx: 'finger', eff: { flaky: 0.75 }, desc: '无形剑气，威力极大，只是时灵时不灵。' });
add('dy2', { name: '商阳剑', type: 'qiao', mp: 14, shape: 'line', n: 4, pow: 1.15, fx: 'finger', eff: { flaky: 0.85 }, desc: '剑气贯穿四格。' });
add('dy3', { name: '北冥神功', type: 'rou', mp: 0, pow: 0.75, fx: 'drain', eff: { drainMp: 18, gainMp: true, lifesteal: 0.5 }, desc: '吸取敌人内力与气血。', lv: 3 });
add('dyU', { name: '六脉齐发', type: 'gang', gauge: 5, range: [0, 0], shape: 'self5', pow: 0.85, fx: 'finger', ult: true, eff: { six: 6 }, desc: '被逼急了：六道剑气乱射五格内的敌人。' });
// —— 虚竹 ——
add('xz1', { name: '天山六阳掌', type: 'rou', mp: 8, pow: 1.2, fx: 'ice', eff: { lifesteal: 0.3 }, desc: '阴阳并济，伤敌回气血。' });
add('xz2', { name: '生死符', type: 'qiao', mp: 12, range: [2, 4], pow: 0.75, fx: 'ice', eff: { st: [st('rune', 3)] }, desc: '薄冰入体，又痛又痒：持续受伤且虚弱。' });
add('xz3', { name: '北冥渡气', type: 'rou', mp: 12, range: [0, 2], target: 'ally', fx: 'heal', eff: { heal: 0.32, healMp: 18 }, lv: 3, desc: '渡过真气，回复气血与内力。' });
add('xzU', { name: '灵鹫天威', type: 'rou', gauge: 5, shape: 'self2', range: [0, 0], pow: 1.5, fx: 'icering', ult: true, eff: { st: [st('rune', 2)], selfHeal: 0.2 }, desc: '七十年内力一齐迸发，周身之敌尽中生死符。' });
// —— 任盈盈 ——
add('ryy1', { name: '清心普善咒', type: 'rou', mp: 14, range: [0, 3], shape: 'dia1', target: 'ally', fx: 'music', eff: { heal: 0.22, cleanse: true }, desc: '琴音宁神，回复一片友方并解除异状。' });
add('ryy2', { name: '七弦裂帛', type: 'rou', mp: 12, range: [2, 4], shape: 'dia1', pow: 0.85, fx: 'music', eff: { st: [st('weak', 2)] }, desc: '琴弦骤响，震伤一片敌人并令其虚弱。' });
add('ryy3', { name: '三尸脑神丹', type: 'qiao', mp: 14, range: [1, 2], pow: 0.3, fx: 'poison', eff: { st: [st('taintd', 2, 0.6), st('slow', 2)] }, lv: 3, desc: '六成机会令敌人敌我不分，攻击自己人。' });
add('ryyU', { name: '一曲笑傲', type: 'rou', gauge: 5, shape: 'all', range: [0, 0], target: 'ally', fx: 'music', ult: true, eff: { heal: 0.2, st: [st('atkUp', 3), st('agiUp', 3)] }, desc: '全体刚猛、疾风，并回复两成气血。' });
// —— 韦小宝 ——
add('wxb1', { name: '撒石灰', type: 'qiao', mp: 5, range: [1, 2], shape: 'dia1', pow: 0.45, fx: 'dust', eff: { st: [st('blind', 2)] }, desc: '下三滥，但是好用：一片敌人致盲。' });
add('wxb2', { name: '含沙射影', type: 'qiao', mp: 10, range: [1, 4], pow: 1.15, fx: 'needle', eff: { crit: 30 }, desc: '机括一响，毒针齐发，极易会心。' });
add('wxb3', { name: '马屁神功', type: 'rou', mp: 10, range: [1, 4], pow: 0, fx: 'coin', eff: { st: [st('stun', 1, 0.6)], silver: 30 }, lv: 3, desc: '千穿万穿马屁不穿：六成令敌飘飘然停一回，还能骗到银两。' });
add('wxbU', { name: '通杀', type: 'qiao', gauge: 5, shape: 'self3', range: [0, 0], pow: 0.6, fx: 'dice', ult: true, eff: { dice: true }, desc: '掷骰子！点数越大越疼，掷出六点全场点穴；掷出一点则自己挨一下。' });
// —— 赵敏 ——
add('zm1', { name: '倚天剑气', type: 'qiao', mp: 10, shape: 'line', n: 2, pow: 1.2, fx: 'sword', eff: { ignore: 0.3 }, desc: '倚天之锋，贯穿两格，无视三成防御。' });
add('zm2', { name: '十香软筋散', type: 'rou', mp: 12, range: [1, 4], shape: 'dia1', pow: 0.2, fx: 'poison', eff: { st: [st('silence', 2), st('weak', 2)] }, desc: '无色无味，一片敌人内力尽失、手脚发软。' });
add('zm3', { name: '郡主号令', type: null, mp: 14, cd: 2, range: [1, 4], target: 'ally', fx: 'flag', eff: { haste: 60 }, lv: 3, desc: '令一名友方提前行动。' });
add('zmU', { name: '玄冥杀阵', type: 'rou', gauge: 5, range: [1, 5], shape: 'dia2', pow: 1.4, fx: 'icering', ult: true, eff: { st: [st('slow', 2), st('break', 2)] }, desc: '王府高手齐出，寒气罩住一大片敌人。' });
// —— 胡斐 ——
add('hf1', { name: '八方藏刀式', type: 'gang', mp: 10, shape: 'self1', range: [0, 0], pow: 1.15, fx: 'blade', desc: '刀光护住八方，砍伤身周之敌。' });
add('hf2', { name: '云龙三现', type: 'gang', mp: 10, pow: 1.35, fx: 'blade', eff: { st: [st('bleed', 3)] }, desc: '一刀三变，令敌流血。' });
add('hf3', { name: '飞狐凌雪', type: 'qiao', mp: 10, range: [1, 4], shape: 'leap', pow: 1.2, fx: 'blade', eff: { crit: 20 }, lv: 3, desc: '踏雪掠至，劈下一刀。' });
add('hfU', { name: '胡家刀法', type: 'gang', gauge: 5, shape: 'row', pow: 2.0, fx: 'blade', ult: true, eff: { crit: 40 }, desc: '祖传刀谱的最后一页，极易会心。' });
// —— 程灵素 ——
add('cls1', { name: '七星海棠', type: 'rou', mp: 12, range: [2, 4], shape: 'dia1', pow: 0.5, fx: 'poison', eff: { st: [st('poison', 3, 1, 0.11)] }, desc: '天下至毒，令一片敌人剧毒缠身。' });
add('cls2', { name: '药王回生', type: 'rou', mp: 10, range: [0, 3], target: 'ally', fx: 'heal', eff: { heal: 0.32, cleanse: true }, desc: '回复气血，解除异状。' });
add('cls3', { name: '醍醐香', type: 'rou', mp: 12, range: [1, 3], pow: 0.1, fx: 'poison', eff: { st: [st('stun', 1, 0.75)] }, lv: 3, desc: '一缕幽香，敌人多半就此睡倒。' });
add('clsU', { name: '药王神篇', type: 'rou', gauge: 5, shape: 'all', range: [0, 0], target: 'ally', fx: 'heal', ult: true, eff: { heal: 0.3, st: [st('regen', 3), st('defUp', 2)] }, desc: '全体疗伤、回春、护体。' });
// —— 狄云 ——
add('diy1', { name: '血刀刀法', type: 'qiao', mp: 8, pow: 1.25, fx: 'blood', eff: { lifesteal: 0.4 }, desc: '诡异刀法，伤敌自愈。' });
add('diy2', { name: '躺尸剑法', type: 'qiao', mp: 8, range: [1, 2], pow: 1.0, fx: 'sword', eff: { st: [st('bleed', 2)] }, desc: '师父念错了谱，但是真能刺中人。' });
add('diy3', { name: '神照经', type: 'rou', mp: 12, range: [0, 0], target: 'self', fx: 'heal', eff: { heal: 0.35, st: [st('regen', 3)] }, lv: 3, desc: '狱中所学，回复气血并回春。' });
add('diyU', { name: '雪谷孤刀', type: 'gang', gauge: 5, shape: 'leap', range: [1, 4], pow: 2.1, fx: 'blood', ult: true, eff: { lifesteal: 0.5 }, desc: '从雪堆里一跃而起的一刀。' });
// —— 袁承志 ——
add('ycz1', { name: '金蛇剑法', type: 'qiao', mp: 8, pow: 1.2, fx: 'sword', eff: { st: [st('bleed', 2)] }, desc: '剑尖分叉，勾、锁、拉，令敌流血。' });
add('ycz2', { name: '金蛇锥', type: 'qiao', mp: 8, range: [2, 5], pow: 1.0, fx: 'needle', desc: '远处飞锥伤敌。' });
add('ycz3', { name: '混元掌', type: 'gang', mp: 12, pow: 1.4, fx: 'palm', eff: { push: 2 }, lv: 3, desc: '华山正宗，击退两格。' });
add('yczU', { name: '金蛇狂舞', type: 'qiao', gauge: 5, shape: 'self2', range: [0, 0], pow: 1.6, fx: 'swordrain', ult: true, eff: { st: [st('bleed', 3)] }, desc: '金光乱窜，周身两格之敌尽皆流血。' });
// —— 霍青桐 ——
add('hqt1', { name: '三分剑术', type: 'qiao', mp: 8, pow: 0.65, fx: 'sword', eff: { hits: 2 }, desc: '只使三分便变招，连刺两剑。' });
add('hqt2', { name: '翎羽箭', type: 'gang', mp: 6, range: [2, 6], pow: 1.1, fx: 'arrow', desc: '草原神射，射程极远。' });
add('hqt3', { name: '黑水布阵', type: null, mp: 14, shape: 'self2', range: [0, 0], target: 'ally', fx: 'flag', eff: { st: [st('atkUp', 2), st('defUp', 2)] }, lv: 3, desc: '排兵布阵，两格内友方刚猛、护体。' });
add('hqtU', { name: '铁骑踏阵', type: 'gang', gauge: 5, shape: 'line3', n: 5, pow: 1.55, fx: 'cavalry', ult: true, eff: { push: 1 }, desc: '召来回部骑兵，踏过前方一片。' });
// —— 周伯通 ——
add('zbt1', { name: '空明拳', type: 'rou', mp: 6, pow: 1.15, fx: 'palm', eff: { push: 1 }, desc: '以虚击实，推开一格。' });
add('zbt2', { name: '胡闹', type: 'qiao', mp: 8, range: [1, 4], pow: 0.5, fx: 'dust', eff: { st: [st('taunt', 2), st('weak', 2)] }, desc: '冲敌人做鬼脸，激得对方只想打他。' });
add('zbt3', { name: '大伏魔拳', type: 'gang', mp: 14, shape: 'row', pow: 1.25, fx: 'palm', lv: 3, desc: '九阴真经中的外功，横扫三格。' });
add('zbtU', { name: '双手互搏', type: 'rou', gauge: 5, pow: 0.75, fx: 'dragonring', ult: true, eff: { hits: 4 }, desc: '左右手各打各的，连击四次。' });
// —— 石破天 ——
add('spt1', { name: '罗汉伏魔功', type: 'gang', mp: 10, shape: 'self1', range: [0, 0], pow: 1.15, fx: 'palm', eff: { push: 1 }, desc: '泥人里学来的神功，震开身周之敌。' });
add('spt2', { name: '炎凉掌', type: 'rou', mp: 8, pow: 1.3, fx: 'ice', eff: { st: [st('slow', 2), st('burn', 2)] }, desc: '一时寒一时热，自己也说不清。' });
add('spt3', { name: '金乌刀法', type: 'gang', mp: 10, shape: 'row', pow: 1.2, fx: 'blade', eff: { ignore: 0.25 }, lv: 3, desc: '专克雪山剑法的刀法。' });
add('sptU', { name: '太玄经', type: 'rou', gauge: 5, shape: 'self3', range: [0, 0], pow: 1.55, fx: 'taixuan', ult: true, eff: { st: [st('break', 2)], selfHeal: 0.25 }, desc: '不识字的人练成了谁也看不懂的神功。' });
// —— 阿青 ——
add('aq1', { name: '竹棒轻点', type: 'qiao', mp: 5, range: [1, 2], pow: 1.6, fx: 'staff', eff: { ignore: 0.5, crit: 20 }, desc: '白猿教的，不知叫什么。' });
add('aqU', { name: '三千越甲', type: 'qiao', gauge: 5, shape: 'self3', range: [0, 0], pow: 2.0, fx: 'swordrain', ult: true, eff: { ignore: 0.5 }, desc: '一根竹棒，如入无人之境。' });

// —— 合击 —— （需要搭档在三格内）
add('cDragon', { name: '双龙出海', type: 'gang', gauge: 4, combo: ['qiaofeng', 'guojing'], shape: 'cone', n: 3, pow: 2.2, fx: 'dragon', eff: { push: 2 }, desc: '相隔百余年的两路降龙掌同时推出。' });
add('cJadeHeart', { name: '玉女素心', type: 'qiao', gauge: 4, combo: ['yangguo', 'xiaolongnv'], range: [1, 2], pow: 1.45, fx: 'swordrain', eff: { hits: 2, sure: true, heal2: 0.2 }, desc: '双剑合璧，两人同时回复气血。' });
add('cSmile', { name: '琴箫合奏', type: 'rou', gauge: 4, combo: ['linghu', 'yingying'], range: [1, 4], shape: 'dia2', pow: 1.45, fx: 'music', eff: { st: [st('weak', 2)], heal2: 0.2 }, desc: '笑傲江湖一曲，震伤一片敌人，两人回复气血。' });
add('cXiaoyao', { name: '逍遥合璧', type: 'rou', gauge: 4, combo: ['duanyu', 'xuzhu'], range: [1, 4], shape: 'dia1', pow: 1.75, fx: 'drain', eff: { lifesteal: 0.4, drainMp: 20 }, desc: '两位逍遥派传人北冥真气相合。' });
add('cJingrong', { name: '靖蓉同心', type: 'qiao', gauge: 4, combo: ['guojing', 'huangrong'], shape: 'cone', n: 2, pow: 1.9, fx: 'dragon', eff: { st: [st('stun', 1, 0.5)], selfSt: [st('defUp', 2)] }, desc: '一个出掌，一个出主意。' });
add('cFoe', { name: '欢喜冤家', type: 'rou', gauge: 4, combo: ['wuji', 'zhaomin'], range: [1, 3], shape: 'dia1', pow: 1.7, fx: 'taichi', eff: { st: [st('silence', 2), st('break', 2)] }, desc: '一个挪移，一个下药。' });
add('cFox', { name: '海棠藏刀', type: 'gang', gauge: 4, combo: ['hufei', 'lingsu'], shape: 'leap', range: [1, 4], pow: 2.2, fx: 'blade', eff: { st: [st('poison', 3, 1, 0.12)] }, desc: '刀上抹了天下至毒。' });
add('cYanmen', { name: '雁门不负', type: 'gang', gauge: 4, combo: ['qiaofeng', 'azhu'], shape: 'self2', range: [0, 0], pow: 1.7, fx: 'dragonring', eff: { push: 1, heal2: 0.35 }, desc: '这一次，没有人要在桥上扮作别人。' });
add('cHonest', { name: '老实人之怒', type: 'gang', gauge: 4, combo: ['diyun', 'shipotian'], shape: 'row', pow: 2.0, fx: 'heavy', eff: { push: 2, st: [st('break', 2)] }, desc: '两个被冤枉了一辈子的人，终于生气了。' });
add('cToy', { name: '四剑齐舞', type: 'qiao', gauge: 4, combo: ['zhoubotong', 'xiaolongnv'], shape: 'self2', range: [0, 0], pow: 1.6, fx: 'swordrain', eff: { st: [st('bleed', 2)] }, desc: '两个会分心二用的人站在一起，等于四个人。' });
add('cDegree', { name: '师门旧事', type: 'qiao', gauge: 4, combo: ['weixiaobao', 'chengzhi'], range: [1, 4], shape: 'dia1', pow: 1.7, fx: 'needle', eff: { crit: 30, st: [st('blind', 2)] }, desc: '两人都会神行百变，也都认识同一位断臂师太。' });

// —— 敌方武功 ——
add('e_heavy', { name: '重击', type: 'gang', mp: 8, pow: 1.3, fx: 'heavy', desc: '势大力沉。' });
add('e_combo', { name: '连环刀', type: 'qiao', mp: 8, pow: 0.65, fx: 'blade', eff: { hits: 2 }, desc: '连砍两刀。' });
add('e_sweep', { name: '横扫', type: 'gang', mp: 10, shape: 'row', pow: 1.0, fx: 'staff', desc: '横扫三格。' });
add('e_poison', { name: '化功毒砂', type: 'rou', mp: 10, range: [1, 3], pow: 0.7, fx: 'poison', eff: { st: [st('poison', 2)] }, desc: '毒砂扑面。' });
add('e_poisonA', { name: '化功大法', type: 'rou', mp: 12, range: [1, 2], pow: 1.0, fx: 'drain', eff: { drainMp: 25, st: [st('silence', 1), st('poison', 2)] }, desc: '化去内力。' });
add('e_poisonB', { name: '腐尸毒', type: 'rou', mp: 14, range: [2, 4], shape: 'dia1', pow: 0.85, fx: 'poison', eff: { st: [st('poison', 3)] }, desc: '掷出毒物，毒气弥漫。' });
add('e_palmwind', { name: '罗汉掌', type: 'gang', mp: 8, pow: 1.2, fx: 'palm', eff: { push: 1 }, desc: '少林掌力。' });
add('e_staff', { name: '伏魔杖', type: 'gang', mp: 10, shape: 'row', pow: 1.1, fx: 'staff', desc: '杖影横扫。' });
add('e_shield', { name: '圆盾连击', type: 'gang', mp: 8, pow: 1.1, fx: 'heavy', eff: { push: 1, selfSt: [st('defUp', 1)] }, desc: '以盾撞人。' });
add('e_healer', { name: '神医妙手', type: 'rou', mp: 12, range: [0, 3], target: 'ally', fx: 'heal', eff: { heal: 0.3, cleanse: true }, desc: '回复友方。' });
add('e_yitian', { name: '倚天剑·灭剑', type: 'gang', mp: 12, shape: 'line', n: 2, pow: 1.3, fx: 'sword', eff: { ignore: 0.35 }, desc: '倚天锋芒。' });
add('e_miejue', { name: '佛光普照', type: 'gang', mp: 16, cd: 3, pow: 1.9, fx: 'dragon', eff: { push: 2 }, desc: '峨嵋九阳之力。' });
add('e_zixia', { name: '紫霞神功', type: 'rou', mp: 12, pow: 1.25, fx: 'sword', eff: { lifesteal: 0.4 }, desc: '紫气东来。' });
add('e_junzi', { name: '君子夺剑', type: 'qiao', mp: 10, pow: 1.1, fx: 'sword', eff: { st: [st('break', 2)] }, desc: '剑走偏锋。' });
add('e_huanyin', { name: '幻阴指', type: 'rou', mp: 12, range: [1, 3], pow: 1.2, fx: 'ice', eff: { st: [st('slow', 2), st('weak', 2)] }, desc: '阴寒指力。' });
add('e_hunyuan', { name: '混元霹雳', type: 'gang', mp: 16, cd: 2, shape: 'self1', range: [0, 0], pow: 1.45, fx: 'dragonring', eff: { push: 1 }, desc: '霹雳手。' });
add('e_yinyang', { name: '阴阳倒乱刃', type: 'qiao', mp: 10, pow: 0.75, fx: 'blade', eff: { hits: 2, st: [st('bleed', 2)] }, desc: '刀作剑使，剑作刀使。' });
add('e_net', { name: '渔网阵', type: 'qiao', mp: 10, range: [1, 3], pow: 0.4, fx: 'ribbon', eff: { st: [st('root', 2)] }, desc: '带刀渔网罩下。' });
add('e_needle', { name: '冰魄银针', type: 'qiao', mp: 10, range: [2, 4], pow: 0.95, fx: 'needle', eff: { st: [st('poison', 3)] }, desc: '剧毒银针。' });
add('e_chilian', { name: '赤练神掌', type: 'rou', mp: 12, pow: 1.3, fx: 'poison', eff: { st: [st('poison', 2), st('weak', 1)] }, desc: '毒掌。' });
add('e_whisk', { name: '三无三不手', type: 'rou', mp: 16, cd: 3, shape: 'row', pow: 1.45, fx: 'ribbon', desc: '拂尘狠招。' });
add('e_flame', { name: '火焰刀', type: 'gang', mp: 14, shape: 'line', n: 4, pow: 1.2, fx: 'fire', eff: { st: [st('burn', 2)] }, desc: '无形刀气。' });
add('e_xiaowu', { name: '小无相功', type: 'rou', mp: 12, pow: 1.3, fx: 'palm', eff: { drainMp: 12 }, desc: '以此催动天下武功。' });
add('e_chess', { name: '掷子如雨', type: 'qiao', mp: 10, range: [1, 4], shape: 'dia1', pow: 0.85, fx: 'needle', eff: { st: [st('blind', 1)] }, desc: '黑白棋子齐飞。' });
add('e_brush', { name: '笔走龙蛇', type: 'qiao', mp: 10, range: [1, 2], pow: 1.15, fx: 'ink', eff: { st: [st('weak', 2)] }, desc: '判官笔写狂草。' });
add('e_wine', { name: '泼墨披麻', type: 'qiao', mp: 10, shape: 'row', pow: 1.0, fx: 'ink', eff: { st: [st('blind', 1)] }, desc: '以画入剑。' });
add('e_qin', { name: '七弦无形剑', type: 'rou', mp: 12, range: [2, 5], pow: 1.15, fx: 'music', eff: { st: [st('silence', 1)] }, desc: '琴音激人内力。' });
add('e_douzhuan', { name: '斗转星移', type: 'rou', mp: 12, cd: 2, range: [0, 0], target: 'self', fx: 'star', eff: { st: [st('reflect', 2)] }, desc: '以彼之道，还施彼身：反弹所受伤害。' });
add('e_canhe', { name: '参合指', type: 'qiao', mp: 12, range: [1, 4], pow: 1.25, fx: 'finger', eff: { st: [st('break', 1)] }, desc: '慕容家指法。' });
add('e_murongSword', { name: '百家剑势', type: 'qiao', mp: 14, shape: 'row', pow: 1.35, fx: 'sword', desc: '各门各派的剑招混在一处。' });
add('e_starfall', { name: '星河倒卷', type: 'rou', mp: 10, cd: 2, range: [1, 6], shape: 'dia2', pow: 1.35, fx: 'taixuan', eff: { st: [st('slow', 2)] }, desc: '把错乱的时光砸下来。' });
add('e_timeback', { name: '光阴逆流', type: 'rou', mp: 10, cd: 5, range: [0, 0], target: 'self', fx: 'star', eff: { heal: 0.16, cleanse: true, st: [st('agiUp', 2)] }, desc: '把自己的时间拨回片刻之前。' });
add('e_embroid', { name: '绣花针', type: 'qiao', mp: 6, range: [1, 4], pow: 1.1, fx: 'needle', eff: { crit: 20, st: [st('bleed', 2)] }, desc: '快得看不见。' });
add('e_kuihua', { name: '葵花掠影', type: 'qiao', mp: 10, shape: 'leap', range: [1, 6], pow: 0.8, fx: 'needle', eff: { hits: 2 }, desc: '红影一闪。' });
add('e_kuihuaU', { name: '千针引线', type: 'qiao', mp: 16, cd: 3, shape: 'self2', range: [0, 0], pow: 1.35, fx: 'swordrain', eff: { st: [st('bleed', 2)] }, desc: '满天红线。' });
add('e_hong', { name: '神龙八打', type: 'gang', mp: 14, pow: 0.7, fx: 'palm', eff: { hits: 3 }, desc: '洪教主的绝技。' });
add('e_hong2', { name: '豹胎易筋丸', type: 'rou', mp: 12, range: [1, 3], pow: 0.5, fx: 'poison', eff: { st: [st('poison', 3), st('slow', 2)] }, desc: '吃了就得听话。' });
add('e_cult', { name: '齐声颂祷', type: null, mp: 12, cd: 2, shape: 'self2', range: [0, 0], target: 'ally', fx: 'flag', eff: { st: [st('atkUp', 2)] }, desc: '口号震天，友方刚猛。' });
add('e_xuedao', { name: '血刀', type: 'qiao', mp: 10, pow: 1.35, fx: 'blood', eff: { lifesteal: 0.5 }, desc: '软刀饮血。' });
add('e_xuedao2', { name: '雪遁突袭', type: 'qiao', mp: 10, shape: 'leap', range: [1, 5], pow: 1.2, fx: 'blood', eff: { st: [st('bleed', 2)] }, desc: '从雪下钻出。' });
add('e_xuanming', { name: '玄冥神掌', type: 'rou', mp: 12, pow: 1.3, fx: 'ice', eff: { st: [st('slow', 2), st('poison', 2)] }, desc: '寒毒入体。' });
add('e_bi', { name: '鹤嘴笔', type: 'qiao', mp: 10, range: [1, 2], pow: 1.1, fx: 'thrust', eff: { st: [st('silence', 1)] }, desc: '专点穴道。' });
add('e_tgn', { name: '天龙剑', type: 'gang', mp: 10, pow: 1.15, fx: 'sword', desc: '天龙门剑法。' });
add('e_icepalm', { name: '冰蚕毒掌', type: 'rou', mp: 12, pow: 1.4, fx: 'ice', eff: { st: [st('poison', 2), st('slow', 2)] }, desc: '奇寒奇毒。' });
add('e_hanbing', { name: '寒冰真气', type: 'rou', mp: 14, pow: 1.3, fx: 'ice', eff: { st: [st('stun', 1, 0.35)] }, desc: '左掌门的看家本领。' });
add('e_songshan', { name: '嵩山剑气', type: 'gang', mp: 12, shape: 'row', pow: 1.2, fx: 'sword', desc: '长枪大戟般的剑法。' });
add('e_bian', { name: '金刚伏魔圈', type: 'gang', mp: 10, range: [1, 3], pow: 1.05, fx: 'ribbon', eff: { pull: 1 }, desc: '三条长索心意相通。' });
add('e_wheel', { name: '五轮齐转', type: 'gang', mp: 12, range: [1, 4], pow: 1.2, fx: 'wheel', desc: '金银铜铁铅五轮飞出。' });
add('e_dragonelephant', { name: '龙象般若', type: 'gang', mp: 16, cd: 2, shape: 'cone', n: 2, pow: 1.6, fx: 'dragon', eff: { push: 2 }, desc: '第十层，一龙一象之力。' });
add('e_fan', { name: '狂风迅雷', type: 'qiao', mp: 10, range: [1, 3], pow: 1.0, fx: 'needle', eff: { st: [st('poison', 2)] }, desc: '扇中暗钉。' });
add('e_jgc', { name: '金刚杵', type: 'gang', mp: 10, shape: 'row', pow: 1.2, fx: 'heavy', eff: { push: 1 }, desc: '五六十斤的黄金杵。' });
add('e_aobai', { name: '满洲第一勇士', type: 'gang', mp: 12, pow: 1.45, fx: 'heavy', eff: { push: 2 }, desc: '蛮力惊人。' });
add('e_volley', { name: '连珠箭', type: 'qiao', mp: 10, range: [2, 5], pow: 0.6, fx: 'arrow', eff: { hits: 2 }, desc: '连射两箭。' });
add('e_charge', { name: '冲锋', type: 'gang', mp: 8, shape: 'leap', range: [1, 5], pow: 1.1, fx: 'cavalry', eff: { push: 1 }, desc: '策马冲阵。' });
add('e_hama', { name: '蛤蟆功', type: 'gang', mp: 14, cd: 1, shape: 'cone', n: 2, pow: 1.55, fx: 'heavy', eff: { push: 2 }, desc: '蓄势一推。' });
add('e_snake', { name: '灵蛇拳', type: 'qiao', mp: 10, range: [1, 2], pow: 1.2, fx: 'thrust', eff: { st: [st('poison', 2)] }, desc: '手臂忽然拐弯。' });
add('e_reverse', { name: '逆练九阴', type: 'rou', mp: 12, cd: 4, range: [0, 0], target: 'self', fx: 'star', eff: { heal: 0.12, st: [st('atkUp', 3), st('evade', 2)] }, desc: '头下脚上，经脉倒转。' });
add('e_tanzhi', { name: '弹指神通', type: 'qiao', mp: 10, range: [2, 5], pow: 1.15, fx: 'needle', desc: '石子破空。' });
add('e_yuxiao', { name: '碧海潮生曲', type: 'rou', mp: 14, cd: 2, range: [1, 5], shape: 'dia2', pow: 0.85, fx: 'music', eff: { st: [st('weak', 2), st('slow', 1)] }, desc: '箫声惑人。' });
add('e_yiyang', { name: '一阳指', type: 'gang', mp: 10, range: [1, 4], pow: 1.1, fx: 'finger', eff: { st: [st('stun', 1, 0.3)] }, desc: '大理段氏绝学。' });
add('e_yideng', { name: '先天疗伤', type: 'rou', mp: 12, range: [0, 3], target: 'ally', fx: 'heal', eff: { heal: 0.28, cleanse: true }, desc: '以指力疗伤。' });
add('e_dog', { name: '打狗棒法', type: 'qiao', mp: 10, range: [1, 2], pow: 1.1, fx: 'staff', eff: { st: [st('root', 1)] }, desc: '丐帮镇帮之宝。' });
add('e_xianglong', { name: '见龙在田', type: 'gang', mp: 12, pow: 1.45, fx: 'dragon', eff: { push: 2 }, desc: '正宗降龙掌。' });
add('e_kongming', { name: '空明拳', type: 'rou', mp: 8, pow: 1.2, fx: 'palm', eff: { push: 1 }, desc: '老顽童自创。' });
add('e_yuemie', { name: '大燕铁骑', type: 'gang', mp: 10, shape: 'line', n: 2, pow: 1.1, fx: 'thrust', desc: '从古战场抓来的兵。' });
add('e_dulong', { name: '独孤剑意', type: 'qiao', mp: 10, shape: 'line', n: 3, pow: 1.2, fx: 'sword', eff: { ignore: 0.3 }, desc: '石壁上剥落的剑意。' });
add('e_moku', { name: '摩诃指', type: 'gang', mp: 10, range: [1, 3], pow: 1.1, fx: 'finger', desc: '少林七十二绝技之一。' });
add('e_xixing', { name: '吸星大法', type: 'rou', mp: 10, range: [1, 2], pow: 1.1, fx: 'drain', eff: { drainMp: 25, lifesteal: 0.5, pull: 1 }, desc: '吸尽内力。' });
add('e_lion', { name: '狮子吼', type: 'gang', mp: 14, cd: 3, shape: 'self3', range: [0, 0], pow: 0.7, fx: 'dragonring', eff: { st: [st('stun', 1, 0.4)] }, desc: '震耳欲聋。' });
add('e_tulong', { name: '屠龙刀', type: 'gang', mp: 10, shape: 'row', pow: 1.3, fx: 'blade', desc: '武林至尊。' });

export const SKILLS = S;
