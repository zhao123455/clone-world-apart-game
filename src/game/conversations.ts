import { bondName, chapters, levels, maxHp, people, timeOf, type Journey, type Place } from './world';

const tests = {
  hall: {
    prompt: '且听：无足能行万里，无指能叩山门。看不见它，满山的竹子却都向它低头。打一物。',
    clue: '它路过之处，水会皱眉，檐下的铃铛会响。', answer: /风|風|wind/i,
    success: '清风不留痕，大道亦如此。以这枚云隐令，记下今日的悟性。',
  },
  garden: {
    prompt: '来猜猜我的小宝贝吧。不是雨，不是雪，明明天晴，清晨却在叶尖挂了一颗水珠。它叫什么？',
    clue: '答案就在凝露花的名字里，入药前我会拿玉碗接着它。', answer: /露|dew/i,
    success: '是晨露！来，这三朵凝露花和两枚聚气丹归你了。',
  },
  library: {
    prompt: '书上有道谜，我一直很喜欢。与我行止相随，天黑它便不见，点灯后又出现在脚下。打一物。',
    clue: '身正，不怕它斜。', answer: /影|shadow/i,
    success: '正是影子。人能躲过山中迷雾，却躲不过自己的影子。请收下这三十枚灵石。',
  },
};

const voices = {
  hall: {
    hello: ['山上风大，先坐。老夫这里恰有一壶新茶。', '今日气色不错，看来修行颇有进境。', '这几日可有所得？修道不只是闭目打坐。'],
    who: '他们称我玄微真人。年轻时我也曾下山卖过烧饼，一炉八个，常常自己先吃了三个。',
    past: '初来云隐山时，这里没有殿宇。老夫与一条青龙赌一场雨，便有了今日的云海。',
    secret: '星盘的背面不是星图，而是初代弟子一个个刻下的名字。那一笔一画，才是真正的护山大阵。',
    memory: '你还惦记着星盘背后的名字？往后也会有你的位置。',
    close: '老夫这一生得意之处，不在飞升，而在有你这样的后辈。',
    idle: ['你说的倒也有几分道理。下回烹茶时，再与我讲讲来龙去脉。', '心中若有两条路，便问问自己最不愿辜负的是谁。', '让我想起一件旧事……你可曾听过山中星盘的来历？'],
    help: '寻常吐纳不耗铜钱。若修为已满，顺着灵光的节奏突破便是。你有哪里不懂，尽管问。',
  },
  garden: {
    hello: ['正好！替我尝尝这盏桃花茶，甜不甜？', '你来啦，别踩着脚下这丛幼苗。', '今天的露水真好，衣袖上都沾着桃花香。'],
    who: '我叫叶知微，照料着这座灵草园。平日除了浇花，还要跟偷吃草药的白狐斗智斗勇。',
    past: '小时候我救了一只白狐。第二年春天，它在门前种下了一整片桃林。',
    secret: '悄悄告诉你，白狐是前任园主呀。她嫌管账太无趣，变作狐狸睡了整整六十年。你可别笑她。',
    memory: '嘘，园主在树上打盹呢。白狐的事只有咱们知道。',
    close: '有你陪着，照料这满园花草也不觉得漫长了。下个春天还来看花，好吗？',
    idle: ['咦？你这样一说，还真有趣。等会儿我也去跟小狐狸讲讲。', '等这株青灵草开花，再陪我来看看吧。', '我也想过这个问题。对了，你想知道那只白狐的秘密吗？'],
    help: '园里的青灵草尽管采。回春丹用两株就能炼，等火苗到了金色的圈内再凝丹，药力最好。',
  },
  library: {
    hello: ['……来了？把脚步放轻些，书里也有精灵。', '窗边有茶，刚煮的。你来找哪一卷？', '我正在整理上古残卷。有事，但说无妨。'],
    who: '宁映雪。师父将这一阁的经卷交给我，嘱我读遍万卷，再写自己的第一行字。',
    past: '我曾是山下戏班的鼓师。听得懂鼓点，才听得懂风声。你不觉得斗法也有节奏么？',
    secret: '那份旧约上，灵兽答应护山百年，人却答应让群山自由呼吸。人总爱忘掉自己写的那半页。',
    memory: '你记得旧约就好。故事的另一半，终究得靠你来写。',
    close: '藏经阁的灯，一向为你留着。有些话，等你读完这卷，我再说。',
    idle: ['书中没有现成的答案。你自己怎么想？', '若有一日你肯将这段经历写成书，我愿作第一个读者。', '你说的让我想到一份旧约。若想听，便问我吧。'],
    help: '灵力不足时用清风诀。对手要聚灵重击，就换寒月障。别忘了在功法里提升招式的层数。',
  },
};

export function converse(s: Journey, who: Place, question: string) {
  const voice = voices[who];
  const chat = s.talks[who];
  const index = chat.length + s.ticks;
  const person = people[who];
  const friendly = s.friends[who] >= 40;
  const echo = chat.some(pair => pair.question === question);
  const pick = (a: string[]) => a[index % a.length];
  const test = tests[who];
  const quiz = s.quizzes?.[who];
  function answer() {
    if (quiz === 'waiting' && test.answer.test(question)) {
      s.quizzes = { ...s.quizzes, [who]: 'solved' };
      if (who === 'hall') s.bag.token++;
      if (who === 'garden') { s.bag.flower += 3; s.bag.soul += 2; }
      if (who === 'library') s.jade += 30;
      s.friends[who] = Math.min(100, s.friends[who] + 10);
      return test.success;
    }
    if (quiz === 'waiting' && /提示|线索|不知道|猜不|再说一遍/.test(question)) return `${test.clue} 再听一遍，${test.prompt}`;
    if (/谜|出题|考验|考校|赐教|给我|送我|借我|赠我|传授|讨教|能给|求药/.test(question)) {
      if (quiz === 'solved') return '那道谜你已经解开了。约定的那份谢礼，只送一次哦。';
      if (!s.secrets.includes(who)) return `先听我讲讲「${person.secret}」吧。听完这个秘密，我再出一道题，答对便有礼物。`;
      s.quizzes = { ...s.quizzes, [who]: 'waiting' };
      return `答对了我就送你一份礼物。${test.prompt}`;
    }
    if (question.includes(person.secret)) {
      if (s.secrets.includes(who)) return voice.memory;
      s.secrets.push(who);
      s.bag.soul++;
      return `${voice.secret} 这枚聚气丹给你，算是你我之间的约定。`;
    }
    if (/时辰|现在几点|几月|几号|哪一年/.test(question)) {
      const clock = timeOf(s.ticks);
      return `今日是${clock.year}${clock.date}，已到${clock.hour}。${clock.night ? '夜路不好走，不如留下喝杯茶。' : '天光正好，去山间走走吧。'}`;
    }
    if (/受伤|养伤|恢复|没血|血量/.test(question)) return s.hp < maxHp(s) ? `你的气血只剩 ${s.hp}，先回去吐纳吧。${s.bag.health ? `行囊里还有 ${s.bag.health} 枚回春丹，斗法时别忘了服用。` : '摘两株青灵草便可炼一炉回春丹。'}` : '观你气息平稳，经脉无恙。我也就放心了。';
    if (/上次|刚才|之前聊/.test(question) && chat.length) return `你上一句说的是「${chat[chat.length - 1].question.slice(0, 24)}」。为什么这么问？`;
    if (/心情|过得|在干嘛|在做什么/.test(question)) return who === 'garden' ? '刚给凝露花浇完水。若你有空，一起摘些青灵草吧。' : who === 'library' ? '在翻修一本水渍斑斑的曲谱。有时沉默的书，也比人会唱歌。' : '为师今天算了一卦。卦上说，有位故人要来，果然你就到了。';
    if (/名字|我是谁|记得我|认识我/.test(question) && !/你的|你叫/.test(question)) return `当然记得。${s.name}，${levels[s.level]}的${s.path}。我们如今已是${bondName(s.friends[who])}了。`;
    if (/你是谁|叫什么|你叫|自我介绍|姓名|芳名|你的名字/.test(question)) return voice.who;
    if (/往事|小时候|从前|经历|身世|过去|故事|年轻/.test(question)) return voice.past;
    if (/秘密|传闻|隐藏|奇遇|机缘|打听|八卦/.test(question)) return `倒是有件小事……你可听说过「${person.secret}」？`;
    if (/主线|任务|去哪里|怎么走|接下来|目标|何处|下一步/.test(question)) return `眼下最要紧的事，是${chapters[s.chapter].goal}。${chapters[s.chapter].desc}`;
    if (/修[炼行仙为]|突破|境界|采药|丹药|斗法|功法|招式|技巧|秘境|怎么/.test(question)) return voice.help;
    if (/好感|送礼|礼物|喜欢什么/.test(question)) return `比起贵重的宝物，我更喜欢${person.gift}。若是你送的，我便收下。`;
    if (/爱你|喜欢你|结缘|陪我|道侣|朋友|知己|想你/.test(question)) return friendly ? voice.close : '修行的日子还长，且待我们彼此多了解一些。情谊到了四十，便可缔结仙缘。';
    if (/坏人|善恶|为人|评价/.test(question)) return s.morality < 0 ? '你做事常随心而行，偶尔也该回头看看身边的人。' : '看得出你珍视山里的草木生灵。这份初心不易，望你珍惜。';
    if (/谢谢|多谢|感激|再见|告辞/.test(question)) return '有缘同在云隐山，何必客气。山路多雾，记得慢行。';
    if (/你好|在吗|好久不见|早|晚安|安好|打招呼|嗨|^hi|hello/i.test(question)) return `${s.name}，${pick(voice.hello)}`;
    if (quiz === 'waiting') return `还差一点。${test.clue} 想好再猜，不着急。`;
    if (echo) return `上次你也说过「${question.slice(0, 15)}」。看来，这件事对你很重要。`;
    return pick(voice.idle);
  }
  const reply = answer();
  chat.push({ question, reply });
  s.talks[who] = chat.slice(-18);
  s.friends[who] = Math.min(100, s.friends[who] + (echo ? 1 : 4));
  return reply;
}
