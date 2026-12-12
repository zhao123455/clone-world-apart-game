export const places = ['hall', 'garden', 'library'] as const;
export type Place = (typeof places)[number];

export const people = {
  hall: { name: '玄微真人', title: '云隐宗掌门', place: '问道殿', gift: '凝露花', effect: '每次吐纳额外获得 16 修为', secret: '星盘' },
  garden: { name: '叶知微', title: '灵草园主人', place: '灵草园', gift: '青灵草', effect: '每回合恢复 8 点气血', secret: '白狐' },
  library: { name: '宁映雪', title: '藏经阁守卷人', place: '藏经阁', gift: '静心莲', effect: '斗法时招式威力提升 18%', secret: '旧约' },
} as const;

export const levels = ['炼气三层', '炼气四层', '炼气五层', '炼气六层', '炼气七层', '炼气八层', '炼气九层', '筑基初期', '筑基中期', '筑基后期', '筑基圆满', '金丹初期', '金丹中期', '金丹后期', '金丹圆满', '元婴初期', '元婴中期', '元婴后期', '元婴圆满', '化神境'];
export const roots = ['金', '木', '水', '火', '土'] as const;
export const rootEffects = ['招式威力 +10%', '吐纳修为 +12', '灵力上限 +25', '离火印威力 +20%', '气血上限 +30'];
export const qualities = ['凡品', '灵品', '玄品', '天品'];
export const bonds = ['初识', '相熟', '知己', '莫逆', '相契'];
export function bondName(n: number) { return bonds[Math.min(4, Math.floor(n / 20))]; }

export const skills = [
  { name: '清风诀', family: '风', cost: 0, text: '清风引气，造成伤害并回复 12 点灵力。', base: 120, icon: 2 },
  { name: '离火印', family: '火', cost: 18, text: '引动流火，造成高额灵息伤害。', base: 180, icon: 2 },
  { name: '寒月障', family: '水', cost: 12, text: '凝霜护体，减免本回合八成伤害并恢复气血。', base: 240, icon: 2 },
  { name: '太虚心法', family: '气', cost: 0, text: '被动心法。每重增加 14 点气血和 6 点灵力上限。', base: 300, icon: 12 },
] as const;
export const skillSteps = ['未习得', '一重', '二重', '三重', '四重', '五重', '六重', '七重', '八重', '九重'];
export const priceToLearn = (k: number, n: number) => skills[k].base * (n + 1);

export const items = {
  herb: { name: '青灵草', icon: 13, tone: 0, price: 35, grade: 0, desc: '山中常见的灵草，用于炼制各类丹药。', usable: false },
  flower: { name: '凝露花', icon: 13, tone: 80, price: 95, grade: 1, desc: '花瓣凝着晨露，是聚气丹与清心散的药引。', usable: false },
  health: { name: '回春丹', icon: 14, tone: 0, price: 100, grade: 1, desc: '使用后恢复 65% 的气血，亦可在斗法时服用。', usable: true },
  mana: { name: '清心散', icon: 15, tone: 0, price: 140, grade: 1, desc: '使用后恢复全部灵力。', usable: true },
  soul: { name: '聚气丹', icon: 15, tone: 63, price: 250, grade: 2, desc: '服下后获得 90 点修为，促进一步破境。', usable: true },
  lotus: { name: '静心莲', icon: 4, tone: 0, price: 200, grade: 2, desc: '蕴藏太清灵气的莲花，赠予守卷人可增进情谊。', usable: false },
  token: { name: '云隐令', icon: 12, tone: 0, price: 480, grade: 3, desc: '以云隐令参悟大道，获得 220 点修为与 5 枚灵石。', usable: true },
} as const;
export type Item = keyof typeof items;
export const inventory = Object.keys(items) as Item[];
export const gifts: Record<Place, Item> = { hall: 'flower', garden: 'herb', library: 'lotus' };
export const recipes = [
  { product: 'health', herb: 2, flower: 0, target: 50, label: '温火' },
  { product: 'mana', herb: 1, flower: 1, target: 39, label: '文火' },
  { product: 'soul', herb: 3, flower: 1, target: 65, label: '武火' },
] as const;
export const oreNames = ['青纹灵石', '赤心灵石', '流光灵石'];

export const zones = [
  { name: '青竹林', art: 'wolf', enemy: '啸月灵狼', hp: 128, hit: 15, level: 0, color: '#89efea', shard: '月魄', xp: 80, gold: 260, line: '一声狼啸震落竹叶，月华在林间凝成了实体。', weakness: '离火印' },
  { name: '赤霞谷', art: 'phoenix', enemy: '赤羽鸾鸟', hp: 275, hit: 29, level: 3, color: '#ffb170', shard: '日华', xp: 145, gold: 480, line: '万里霞光聚成一缕真火，谷底传来悠长的凤鸣。', weakness: '寒月障' },
  { name: '云天阙', art: 'dragon', enemy: '太虚苍龙', hp: 465, hit: 48, level: 7, color: '#dec1ff', shard: '星芒', xp: 265, gold: 820, line: '层云深处雷声隐动，守护最后一片星盘的苍龙醒了。', weakness: '清风诀' },
] as const;
export const encounters = [
  { name: '桃下有狐', portrait: 'fox', question: '一只白狐化成人形，怀中抱着失了光泽的夜明珠。她问你，可愿分些灵气给山里的幼狐？', options: ['赠出灵气 · 收获灵草', '寻宝为先 · 找到钱袋'] },
  { name: '山中迷客', portrait: 'hermit', question: '青衫客在迷阵里兜转了三日，若肯为他指路，他愿以灵药相赠。石壁另一头却隐约透出金光。', options: ['为他引路 · 收获灵草', '独寻金光 · 找到钱袋'] },
  { name: '路遇行商', portrait: 'merchant', question: '行商的竹篓滚落山坡，散了满地草药。山雾渐浓，穿过雾气，似有古老的宝箱正在开启。', options: ['拾药归还 · 收获灵草', '转身入雾 · 找到钱袋'] },
] as const;
export const enemyMoves = ['试探灵息', '聚灵重击', '回旋灵息', '灵压震荡'];
export const enemyHit = (zone: number, turn: number) => Math.round(zones[zone].hit * [0.9, 1.72, 0.75, 1.2][turn % 4]);

export const chapters = [
  { name: '仙途初启', goal: '前往问道殿拜见掌门', target: 'hall', desc: '昨夜星雨坠入云隐山。今晨，一封传音匆匆而至，掌门邀你到问道殿一叙。', reward: '铜钱 ×200 · 修为 +30' },
  { name: '桃林拾梦', goal: '去灵草园寻找叶知微', target: 'garden', desc: '定山星盘碎成三片。弟子在桃树下寻到一缕白毛，或许灵草园的叶知微知道线索。', reward: '青灵草 ×4 · 凝露花 ×2' },
  { name: '炉中春色', goal: '在丹房炼成一炉丹药', target: 'alchemy', desc: '秘境危险，炼一炉丹药以备不时之需。待火候进入高亮区时凝丹，能多得丹药。', reward: '灵石 ×12 · 修为 +50' },
  { name: '月落青竹', goal: '击败青竹林的啸月灵狼', target: 'explore', desc: '第一片星盘藏在青竹林中。入林探寻，击败守境灵兽后带回月魄。', reward: '月魄 · 静心莲 ×1' },
  { name: '旧卷留痕', goal: '带月魄前往藏经阁', target: 'library', desc: '月魄中封着一句看不懂的古语。藏经阁的宁映雪见多识广，带去让她瞧瞧。', reward: '太虚心法 +1 重 · 铜钱 ×300' },
  { name: '灵台澄明', goal: '修炼并突破至炼气六层', target: 'cultivate', desc: '赤霞谷中炎浪逼人，至少要炼气六层方能抵御。吐纳、服用聚气丹都能增长修为。', reward: '清心散 ×2 · 回春丹 ×2' },
  { name: '长风破霞', goal: '击败赤霞谷的赤羽鸾鸟', target: 'explore', desc: '第二道星辉落入赤霞谷。鸾鸟重击时，不妨用寒月障抵御攻势。', reward: '日华 · 云隐令 ×1' },
  { name: '白狐之约', goal: '再访灵草园，与知微叙话', target: 'garden', desc: '日华之中传来熟悉的铃音。谁将引你走上最后一段路？', reward: '灵石 ×28 · 修为 +220' },
  { name: '九霄龙吟', goal: '击败云天阙的太虚苍龙', target: 'explore', desc: '云天阙悬在星河尽头，守关苍龙能呼风唤雨。突破至筑基初期，再去取回星芒。', reward: '星芒 · 云隐令 ×2' },
  { name: '众星归位', goal: '回问道殿，决定星盘归处', target: 'hall', desc: '日月星三光已聚，云隐宗的未来将由你来选择。', reward: '专属结局 · 灵石 ×100' },
  { name: '大道无涯', goal: '游历山河，继续修行', target: 'map', desc: '群山之间仍有故人等你归来。与同门结缘，挑战秘境，或潜心修炼直至化神。', reward: '星盘篇已完结' },
] as const;
export const chapterLines: Partial<Record<number, { line: string; choices: [string, string] }>> = {
  0: { line: '昨夜星落，镇守此山的星盘一分为三。为师想听一句真心话：你踏上这条仙途，究竟所求为何？', choices: ['愿守这山河无恙', '求一身逍遥自在'] },
  1: { line: '这白狐昨夜从竹林逃来，足上还沾着星屑。可它实在怕生，你说，我们要怎样才能问出碎片的下落呢？', choices: ['给它疗伤，等它自愿开口', '先取星屑，循迹而去'] },
  4: { line: '你带回来的月魄上，刻着一个「归」字。古卷说，星盘曾是灵兽与人的盟誓。若是你，会相信守境灵兽吗？', choices: ['万物有灵，愿以诚相待', '留几分戒心总是好的'] },
  7: { line: '那日的白狐托我捎来一串铃铛。她说，若你许诺不伤山中生灵，她愿为你引开云天阙的风暴。', choices: ['与她击掌为誓', '谢过好意，独自闯关'] },
  9: { line: '三光已合。若把星盘留在此地，云隐山必将兴盛百年。若让它散作万点星光，人间每一处草木皆可得道。你意下如何？', choices: ['让星光照遍人间', '留下星盘，守护宗门'] },
};

export const letters = [
  { unlock: 0, from: '玄微真人', title: '一纸入门帖', text: '清风过山门，又是一年春。为师备下薄礼，贺你踏入仙途。若得空，便来问道殿一叙。', item: 'health', count: 3, gold: 188 },
  { unlock: 2, from: '叶知微', title: '春日药香', text: '这是今晨采来的凝露花，趁鲜入炉，药性最佳。别光顾着练功忘了吃饭呀。', item: 'flower', count: 3, gold: 88 },
  { unlock: 4, from: '宁映雪', title: '月魄与古卷', text: '我在书页夹层里寻到一些线索。阁里茶还热，等你。', item: 'lotus', count: 2, gold: 268 },
  { unlock: 7, from: '白狐', title: '桃树下的约定', text: '青竹林的风记住了你的气息。静心莲开的时候，记得回去看看。', item: 'soul', count: 2, gold: 368 },
  { unlock: 10, from: '玄微真人', title: '星河为证', text: '来日山长水远，心无所碍，天涯皆是故乡。', item: 'token', count: 2, gold: 1288 },
] as const;
export const daily = [
  { icon: 6, name: '铜钱', count: 500 }, { icon: 14, name: '回春丹', count: 5 }, { icon: 7, name: '灵石', count: 30 },
  { icon: 4, name: '静心莲', count: 3 }, { icon: 6, name: '铜钱', count: 1200 }, { icon: 7, name: '灵石', count: 60 }, { icon: 12, name: '云隐令', count: 3 },
];
export const sideQuests = [
  { title: '草木有情', goal: '在灵草园采药 3 次', target: 'garden', count: 3, key: 'gather', prize: 280 },
  { title: '慧眼识玉', goal: '在坊市鉴石 2 次', target: 'market', count: 2, key: 'ore', prize: 360 },
  { title: '结伴同游', goal: '与一位知己缔结仙缘', target: 'bonds', count: 1, key: 'bond', prize: 888 },
] as const;

export interface Expedition {
  zone: number;
  event: number;
  choice: number | null;
  hp: number;
  turn: number;
  last: string;
}
export interface Journey {
  name: string;
  level: number;
  root: number;
  hp: number;
  mp: number;
  xp: number;
  gold: number;
  jade: number;
  ticks: number;
  chapter: number;
  ending: string;
  morality: number;
  path: string;
  bag: Record<Item, number>;
  skills: number[];
  bond: Place | null;
  friends: Record<Place, number>;
  talks: Record<Place, { question: string; reply: string }[]>;
  secrets: Place[];
  quizzes?: Partial<Record<Place, 'waiting' | 'solved'>>;
  letters: number[];
  check: string;
  days: number;
  side: number[];
  counts: { gather: number; ore: number; bond: number; craft: number };
  victories: number[];
  expedition: Expedition | null;
  journal: string[];
}
export function firstJourney(): Journey {
  return {
    name: '顾清舟', level: 0, root: 1, hp: 120, mp: 80, xp: 38, gold: 1280, jade: 86,
    ticks: 0, chapter: 0, ending: '', morality: 0, path: '云隐弟子',
    bag: { herb: 8, flower: 3, health: 3, mana: 2, soul: 1, lotus: 1, token: 0 },
    skills: [1, 1, 1, 0], bond: null, friends: { hall: 10, garden: 5, library: 5 },
    talks: { hall: [], garden: [], library: [] }, secrets: [], letters: [], check: '', days: 0, side: [],
    counts: { gather: 0, ore: 0, bond: 0, craft: 0 }, victories: [0, 0, 0], expedition: null,
    journal: ['云隐山门已开，你踏上了修仙之路。'],
  };
}
export const maxHp = (s: Journey) => 120 + 28 * s.level + 14 * s.skills[3] + (s.root === 4 ? 30 : 0);
export const maxMp = (s: Journey) => 80 + 9 * s.level + 6 * s.skills[3] + (s.root === 2 ? 25 : 0);
export const isPeak = (s: Journey) => s.level >= levels.length - 1;
export const required = (s: Journey) => 100 + s.level * 35;
export const score = (s: Journey) => 96 + s.level * 125 + s.skills.reduce((a, b) => a + b * 22, 0) + (s.bond ? 120 : 0) + s.chapter * 36 + s.victories.reduce((a, b) => a + b * 4, 0);
export const fmt = (n: number) => n.toLocaleString('en-US');
export const inRange = (value: number, target: number, radius: number) => Math.abs(value - target) <= radius;
const cn = '〇一二三四五六七八九十';
export function numeral(n: number) {
  if (n <= 10) return cn[n];
  if (n < 100) return (n < 20 ? '' : cn[Math.floor(n / 10)]) + '十' + (cn[n % 10] === '〇' ? '' : cn[n % 10]);
  return String(n);
}
export function timeOf(ticks: number) {
  const hours = ticks + 4;
  const day = Math.floor(hours / 12) + 60;
  const d = day % 30 + 1;
  const y = Math.floor(day / 360) + 1;
  return { year: `仙历${y === 1 ? '元' : numeral(y)}年`, date: `${numeral(Math.floor((day % 360) / 30) + 1)}月${d <= 10 ? '初' + cn[d] : d === 20 ? '二十' : d > 20 && d < 30 ? '廿' + cn[d - 20] : numeral(d)}`, hour: `${'子丑寅卯辰巳午未申酉戌亥'[hours % 12]}时`, night: hours % 12 >= 10 || hours % 12 < 3 };
}
export function serverDay() { return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10); }
export interface Feedback {
  note?: string;
  line?: string;
  report?: { title: string; body: string; good: boolean };
  appraisal?: { item: Item; count: number; jade: number };
  damage?: number;
  hurt?: number;
}
export interface Snapshot {
  state: Journey;
  version: number;
  today: string;
  effect?: Feedback;
  error?: string;
}
export interface Gathering {
  ranking: { name: string; level: number; power: number; mine: boolean }[];
  messages: { id: number; name: string; level: number; content: string; mine: boolean }[];
}
