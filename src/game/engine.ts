import { randomInt } from 'node:crypto';
import { converse } from './conversations';
import type { Command } from './commands';
import {
  chapters, chapterLines, daily, enemyHit, firstJourney, gifts, inRange, isPeak, items, letters, levels,
  maxHp, maxMp, oreNames, people, priceToLearn, recipes, required, roots, sideQuests, skills, timeOf, zones,
  type Feedback, type Journey,
} from './world';

export class RuleError extends Error {}
function check(value: unknown, message: string): asserts value { if (!value) throw new RuleError(message); }
function heal(s: Journey) { s.hp = maxHp(s); s.mp = maxMp(s); }
function pay(s: Journey, gold: number, jade = 0) {
  check(s.gold >= gold, '铜钱不足，可出售物品或探索秘境');
  check(s.jade >= jade, '灵石不足，可前往坊市兑换');
  s.gold -= gold; s.jade -= jade;
}
function progress(s: Journey, at: number, reply: Feedback) {
  if (s.chapter !== at) return;
  s.chapter++;
  if (at === 0) { s.gold += 200; s.xp += 30; }
  if (at === 1) { s.bag.herb += 4; s.bag.flower += 2; }
  if (at === 2) { s.jade += 12; s.xp += 50; }
  if (at === 3) s.bag.lotus++;
  if (at === 4) { s.skills[3] = Math.min(9, s.skills[3] + 1); s.gold += 300; }
  if (at === 5) { s.bag.mana += 2; s.bag.health += 2; }
  if (at === 6) s.bag.token++;
  if (at === 7) { s.jade += 28; s.xp += 220; }
  if (at === 8) s.bag.token += 2;
  if (at === 9) s.jade += 100;
  s.journal.unshift(`主线「${chapters[at].name}」完成：${chapters[at].reward}`);
  reply.note = [reply.note, `主线完成 · ${chapters[at].reward}`].filter(Boolean).join(' ｜ ');
  if (s.chapter === 5 && s.level >= 3) progress(s, 5, reply);
}

function attack(s: Journey, skill: number, timing: number, effect: Feedback) {
  const fight = s.expedition;
  check(fight && fight.choice !== null, '请先进入斗法');
  const foe = zones[fight.zone];
  const charged = inRange(timing, 55, 13);
  const incoming = enemyHit(fight.zone, fight.turn);
  let damage = 0, hurt = incoming, restore = 0;
  if (skill === 3) {
    check(s.bag.health > 0, '回春丹已用尽');
    check(s.hp < maxHp(s), '气血已满');
    s.bag.health--;
    restore = Math.ceil(maxHp(s) * 0.65);
  } else {
    check(s.skills[skill] > 0 && s.mp >= skills[skill].cost, '灵力不足，使用清风诀回灵');
    s.mp -= skills[skill].cost;
    if (skill === 0) s.mp = Math.min(maxMp(s), s.mp + 12);
    const power = [14, 31, 8][skill] + s.level * 4 + s.skills[skill] * 4;
    const boost = (charged ? 0.35 : 0) + (s.bond === 'library' ? 0.18 : 0) + (skill === 1 && s.root === 3 ? 0.2 : 0) + (s.root === 0 ? 0.1 : 0) + (skills[skill].name === foe.weakness ? 0.22 : 0);
    damage = Math.round(power * (1 + boost)) + randomInt(4);
    if (skill === 2) {
      restore = 9 + s.level * 2 + s.skills[skill] * 3;
      hurt = Math.round(incoming * 0.2);
    }
  }
  fight.hp = Math.max(0, fight.hp - damage);
  if (s.bond === 'garden') restore += 8;
  s.hp = Math.min(maxHp(s), s.hp + restore);
  effect.damage = damage;
  effect.hurt = fight.hp ? hurt : 0;
  if (!fight.hp) {
    s.victories[fight.zone]++;
    const gold = foe.gold + (fight.choice === 1 ? 160 : 0);
    const jade = 6 + fight.zone * 5;
    s.gold += gold; s.xp += foe.xp; s.jade += jade;
    if (fight.choice === 0) { s.bag.flower += 2; s.bag.herb += 3; }
    s.morality += fight.choice === 0 ? 1 : -1;
    s.expedition = null;
    effect.report = { title: '斗法得胜', good: true, body: `你已通过${foe.enemy}的试炼。\n修为 +${foe.xp} · 铜钱 +${gold} · 灵石 +${jade}${fight.choice === 0 ? '\n青灵草 ×3 · 凝露花 ×2' : ''}` };
    s.journal.unshift(`在${foe.name}战胜${foe.enemy}，收获 ${foe.xp} 修为。`);
    progress(s, [3, 6, 8][fight.zone], effect);
    s.ticks += 2;
    return;
  }
  s.hp -= hurt;
  if (s.hp <= 0) {
    s.hp = Math.ceil(maxHp(s) / 4);
    s.expedition = null;
    effect.report = { title: '惜败归山', good: false, body: '护身灵玉将你送回山门，未能带出秘境中的宝物。\n去修炼恢复气血、提升功法后再来挑战吧。' };
    s.journal.unshift(`在${foe.name}惜败，负伤归来。`);
    return;
  }
  fight.turn++;
  const action = skill === 3 ? '回春丹' : skills[skill].name;
  fight.last = `${charged && damage ? '灵光一现！' : ''}${action}${damage ? `造成 ${damage} 伤害` : ''}${restore ? ` · 恢复 ${restore} 气血` : ''} · 受到 ${hurt} 伤害`;
}

// Rules run exclusively inside the save transaction. The client only submits an action, never balances or rewards.
export function resolve(s: Journey, cmd: Command, today: string): Feedback {
  const fx: Feedback = {};
  if (s.expedition) check(['encounter', 'cast', 'leave', 'load'].includes(cmd.type), '秘境历练尚未结束');
  switch (cmd.type) {
    case 'load': break;
    case 'rename':
      s.name = cmd.name; fx.note = '道号已更改'; break;
    case 'root': {
      check(s.root !== cmd.index, '当前已是此灵根');
      pay(s, 0, 10); s.root = cmd.index;
      s.hp = Math.min(s.hp, maxHp(s)); s.mp = Math.min(s.mp, maxMp(s));
      fx.note = `重塑灵根 · ${roots[s.root]}灵根`; break;
    }
    case 'meditate': {
      if (cmd.long) pay(s, 150);
      const earned = (42 + randomInt(9) + (s.root === 1 ? 12 : 0) + (s.bond === 'hall' ? 16 : 0)) * (cmd.long ? 3 : 1);
      s.xp += earned; s.ticks += cmd.long ? 12 : 2; heal(s);
      fx.note = `${cmd.long ? '闭关一日' : '吐纳周天'} · 修为 +${earned} · 气血与灵力已回满`;
      break;
    }
    case 'advance': {
      check(!isPeak(s), '道心圆满，已至化神');
      check(s.xp >= required(s), '修为尚欠火候');
      s.xp -= required(s); s.level++; s.ticks += 3; heal(s);
      const perfect = inRange(cmd.timing, 50, 13);
      if (perfect) s.jade += 10;
      fx.note = `${perfect ? '完美' : '成功'}突破 · ${levels[s.level]}${perfect ? ' · 灵石 +10' : ''}`;
      if (s.level >= 3) progress(s, 5, fx);
      break;
    }
    case 'gather': {
      const count = randomInt(2, 5); const extra = randomInt(3) !== 0;
      s.bag.herb += count; if (extra) s.bag.flower++;
      s.counts.gather++; s.ticks += 2; s.xp += 8;
      fx.note = `青灵草 +${count}${extra ? ' · 凝露花 +1' : ''} · 修为 +8`;
      fx.line = extra ? '瞧，叶片底下还有一朵凝露花。清晨的露珠可别抖落了。' : '留些根须，明天这里又会冒出新的叶子。';
      break;
    }
    case 'craft': {
      const r = recipes[cmd.recipe];
      check(s.bag.herb >= r.herb && s.bag.flower >= r.flower, '药材不足，去灵草园采集吧');
      s.bag.herb -= r.herb; s.bag.flower -= r.flower; s.ticks++;
      const delta = Math.abs(r.target - cmd.timing);
      const count = delta <= 9 ? 3 : delta <= 23 ? 2 : delta <= 42 ? 1 : 0;
      if (count) {
        s.bag[r.product] += count; s.counts.craft++; s.xp += 20;
        fx.note = `${['', '成丹', '上乘', '完美'][count]} · ${items[r.product].name} ×${count} · 修为 +20`;
        progress(s, 2, fx);
      } else {
        s.bag.flower += r.flower;
        fx.note = '火候失衡，凝丹失败 · 已收回剩余花材';
      }
      break;
    }
    case 'learn': {
      const n = s.skills[cmd.skill]; check(n < 9, '此功法已修至圆满');
      pay(s, priceToLearn(cmd.skill, n)); s.skills[cmd.skill]++; s.ticks++;
      fx.note = `${skills[cmd.skill].name} · ${n ? '精进一重' : '领悟成功'}`;
      break;
    }
    case 'use': {
      const k = cmd.item;
      check(items[k].usable && s.bag[k], '行囊中没有可用的此类物品');
      if (k === 'health') { check(s.hp < maxHp(s), '气血已满'); s.hp = Math.min(maxHp(s), s.hp + Math.ceil(maxHp(s) * 0.65)); }
      if (k === 'mana') { check(s.mp < maxMp(s), '灵力已满'); s.mp = maxMp(s); }
      if (k === 'soul') s.xp += 90;
      if (k === 'token') { s.xp += 220; s.jade += 5; }
      s.bag[k]--; fx.note = `已使用${items[k].name}${k === 'soul' ? ' · 修为 +90' : k === 'token' ? ' · 修为 +220 · 灵石 +5' : ''}`;
      break;
    }
    case 'trade': {
      const k = cmd.item; const value = items[k].price;
      if (cmd.sell) {
        check(s.bag[k] >= cmd.amount, '行囊中数量不足');
        s.bag[k] -= cmd.amount; s.gold += Math.floor(value / 2) * cmd.amount;
      } else {
        pay(s, value * cmd.amount); s.bag[k] += cmd.amount;
      }
      fx.note = `${cmd.sell ? '售出' : '购得'}${items[k].name} ×${cmd.amount}`; break;
    }
    case 'exchange':
      pay(s, 0, 10); s.gold += 500; fx.note = '灵石 -10 · 铜钱 +500'; break;
    case 'ore': {
      pay(s, 120); s.counts.ore++; s.ticks++;
      const roll = randomInt(100);
      const bonus = roll < 13 ? 'token' : roll < 38 ? 'lotus' : roll < 72 ? 'flower' : 'herb';
      const n = bonus === 'herb' ? 2 : 1;
      const jade = randomInt(1, 6);
      s.bag[bonus] += n; s.jade += jade;
      s.journal.unshift(`${oreNames[cmd.stone]} · 灵石 +${jade} · ${items[bonus].name} ×${n}`);
      s.journal = s.journal.slice(0, 32);
      fx.appraisal = { item: bonus, count: n, jade };
      break;
    }
    case 'story': {
      const ch = s.chapter, first = cmd.choice === 0;
      check(chapterLines[ch] && chapters[ch].target === cmd.who, '此段故事已结束');
      s.morality += first ? 2 : -1; s.ticks++;
      s.friends[cmd.who] = Math.min(100, s.friends[cmd.who] + (first ? 14 : 10));
      if (ch === 0) {
        s.path = first ? '济世行者' : '逍遥散修';
        fx.line = `${first ? '有此心，便已踏入大道。' : '逍遥二字，最是难得。'}叶知微在桃林见到了坠星，你去灵草园问问她吧。`;
      }
      if (ch === 1) fx.line = `${first ? '它肯说话了！' : '看这灵光的方向——'}星盘碎片在青竹林。别急，先去丹房炼一炉丹药防身吧。`;
      if (ch === 4) fx.line = '第二片在赤霞谷。我把太虚心法传给你，炼气六层以后再去。莫逞强。';
      if (ch === 7) fx.line = `${first ? '铃声会为你指路。' : '那便依你。'}最后一片就在云天阙。记住，筑基之后再动身。`;
      if (ch === 9) {
        s.ending = first ? (s.morality >= 4 ? '万象同春' : '散星入梦') : (s.morality >= 4 ? '长明守山' : '云巅独步');
        const endings: Record<string, string> = {
          万象同春: '星盘化成了一场光雨。多年之后，你在山下见到一个孩子，掌心里开着一朵会发光的花。',
          散星入梦: '你放走了所有星光，独自踏上远游的路。此后每逢春雷响起，都会有人梦见一片没有山门的云海。',
          长明守山: '星盘重返云隐山，长夜亮如白昼。往后每年的这一天，山上都会点起一盏属于你的灯。',
          云巅独步: '星盘认你为主。云隐山从此不再起雾，只有你知道，山巅那片白云是你留给自己的最后一处清静。',
        };
        const epilogue = s.bond ? `\n${people[s.bond].name}仍与你共赴下一段山河。` : '\n那枚曾引你入山的玉符，如今也有了新的主人。';
        fx.report = { title: `终章 · ${s.ending}`, body: endings[s.ending] + epilogue, good: true };
      }
      progress(s, ch, fx); break;
    }
    case 'talk': {
      const prev = s.secrets.length;
      const waiting = s.quizzes?.[cmd.who] === 'waiting';
      fx.line = converse(s, cmd.who, cmd.words);
      if (s.secrets.length > prev) fx.note = '偶遇奇缘 · 获赠聚气丹 ×1';
      if (waiting && s.quizzes?.[cmd.who] === 'solved') fx.note = '谜底揭晓 · 谢礼已收入行囊';
      s.ticks++; break;
    }
    case 'present': {
      const k = gifts[cmd.who];
      check(s.friends[cmd.who] < 100, '情谊已满');
      check(s.bag[k] > 0, `还缺一份${items[k].name}，可以去坊市选购`);
      s.bag[k]--; const amount = Math.min(100 - s.friends[cmd.who], 15);
      s.friends[cmd.who] += amount;
      fx.line = `竟是${items[k].name}！难得你记得我的喜好，这份心意我会好好珍藏。`;
      fx.note = `赠予${items[k].name} · 情谊 +${amount}`; break;
    }
    case 'bond': {
      check(s.friends[cmd.who] >= 40, '情谊达到 40 后可结缘');
      check(s.bond !== cmd.who, '你们已结缘');
      s.bond = cmd.who; s.counts.bond = 1;
      fx.note = `与${people[cmd.who].name}缔结仙缘`; fx.line = '一诺既定，往后山高水长，修行路上你不再是独行一人。'; break;
    }
    case 'enter': {
      const zone = zones[cmd.zone];
      check(s.level >= zone.level, `需要达到${levels[zone.level]}`);
      s.expedition = { zone: cmd.zone, event: randomInt(3), choice: null, hp: zone.hp, turn: 0, last: zone.line };
      break;
    }
    case 'encounter':
      check(s.expedition && s.expedition.choice === null, '此处奇遇已结束');
      s.expedition.choice = cmd.choice; break;
    case 'cast': attack(s, cmd.skill, cmd.timing, fx); break;
    case 'leave':
      check(s.expedition, '已离开秘境');
      s.expedition = null; fx.note = '已安全返回云隐宗'; break;
    case 'daily': {
      check(s.check !== today, '今天已签到');
      const n = s.days % 7;
      if (n === 0 || n === 4) s.gold += daily[n].count;
      if (n === 2 || n === 5) s.jade += daily[n].count;
      if (n === 1) s.bag.health += daily[n].count;
      if (n === 3) s.bag.lotus += daily[n].count;
      if (n === 6) s.bag.token += daily[n].count;
      s.check = today; s.days++;
      fx.note = `签到成功 · ${daily[n].name} ×${daily[n].count}`; break;
    }
    case 'letter': {
      const letter = letters[cmd.index];
      check(letter.unlock <= s.chapter && !s.letters.includes(cmd.index), '此封飞书不可领取');
      s.letters.push(cmd.index); s.gold += letter.gold; s.bag[letter.item] += letter.count;
      fx.note = `铜钱 +${letter.gold} · ${items[letter.item].name} ×${letter.count}`; break;
    }
    case 'side': {
      const quest = sideQuests[cmd.index];
      check(s.counts[quest.key] >= quest.count && !s.side.includes(cmd.index), '委托还未完成或已领取');
      s.side.push(cmd.index); s.gold += quest.prize;
      fx.note = `完成「${quest.title}」 · 铜钱 +${quest.prize}`; break;
    }
    case 'broadcast': break;
    case 'reset': {
      const fresh = firstJourney();
      delete s.quizzes;
      fresh.check = s.check; fresh.days = s.days;
      Object.assign(s, fresh); fx.note = '春山又绿，仙途重启'; break;
    }
  }
  if (fx.note) {
    const clock = timeOf(s.ticks);
    s.journal.unshift(`${clock.date}${clock.hour}　${fx.note}`);
    s.journal = s.journal.slice(0, 32);
  }
  return fx;
}
