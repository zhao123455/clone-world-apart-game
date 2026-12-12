'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Gift, Heart, History, Leaf, MessageCircle, Send, Sun, X } from 'lucide-react';
import { useGame } from './session';
import { bondName, chapterLines, chapters, gifts, people, type Place } from './world';
import { Art, Back, Frame, Particles, Title } from './ui';
import { Spark } from './ornaments';

const greetings = {
  hall: ['山中无岁月。今日上殿，是修行有什么疑惑，还是想陪为师喝盏茶？', '我观群山万载，最难得的风景，还是桃花树下故人的笑颜。'],
  garden: ['你来得正好！青灵草新冒了尖，来帮我采些吧。若寻得凝露花，就送你入药。', '桃花开得正盛，白狐也回来啦。你愿不愿意再陪我走一走？'],
  library: ['藏经阁里的书，不在多读，而在会用。你若有看不懂的地方，尽管问我。', '今日新得一卷残谱，正好与你一同参详。'],
};

export function Visit({ place }: { place: Place }) {
  const { s, open, send, busy } = useGame();
  const person = people[place];
  const story = chapters[s.chapter];
  const scene = story.target === place ? chapterLines[s.chapter] : undefined;
  const [mode, changeMode] = useState<'story' | 'chat' | 'gift' | 'bond' | 'next'>(scene ? 'story' : 'chat');
  const [line, setLine] = useState('');
  const [draft, setDraft] = useState('');
  const [history, setHistory] = useState(false);
  const log = s.talks[place];
  const points = s.friends[place];
  const gift = gifts[place];
  const ask = async (words: string) => {
    if (!words.trim()) return;
    const fx = await send({ type: 'talk', who: place, words: words.trim() });
    if (fx?.line) { setLine(fx.line); setDraft(''); changeMode('chat'); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void ask(draft); };
  const decide = async (choice: 0 | 1) => {
    const fx = await send({ type: 'story', who: place, choice });
    if (fx) { setLine(fx.line || '星盘的故事到此告一段落，往后的路，去随心走吧。'); changeMode('next'); }
  };
  const interact = async (type: 'present' | 'bond' | 'gather') => {
    const fx = await send(type === 'gather' ? { type } : { type, who: place });
    if (fx?.line) { setLine(fx.line); changeMode('chat'); }
  };
  const isGift = mode === 'gift', isBond = mode === 'bond';
  let text = line || log[log.length - 1]?.reply || greetings[place][points >= 40 ? 1 : 0];
  if (mode === 'story' && scene) text = scene.line;
  if (isGift) text = `赠予${person.name}一份「${person.gift}」，可增加 15 点情谊。行囊中还有 ${s.bag[gift]} 份。`;
  if (isBond) text = `${s.bond === place ? '你们已缔结仙缘' : '情谊满 40 可缔结仙缘，同一时刻仅一份仙缘生效'}。仙缘加持：${person.effect}。`;
  return <main className={`cinematic visit visit-${place}`}>
    <div key={place} className="film" style={{ backgroundImage: `url(/art/${place}.jpg)` }}/>
    <Particles petals={place === 'garden'}/>
    <div className="cinematic-head">
      <Back/><Title>{person.place}</Title>
      <button className="affinity" onClick={() => open('bonds')}><Heart size={17}/>{s.bond === place ? '已结缘' : bondName(points)}<strong>{points}</strong></button>
    </div>
    <nav className="visit-actions">
      {place === 'garden' ? <button onClick={() => interact('gather')}><Leaf/>采集灵草</button> : place === 'library' ? <button onClick={() => open('skills')}><BookOpen/>研习功法</button> : <button onClick={() => open('cultivate')}><Sun/>静心修炼</button>}
      <button onClick={() => changeMode('gift')}><Gift/>赠礼</button>
      <button onClick={() => changeMode('bond')}><Heart/>仙缘</button>
      {mode !== 'chat' ? <button onClick={() => changeMode('chat')}><MessageCircle/>闲谈</button> : <button onClick={() => setHistory(true)}><History/>往事</button>}
      {scene && mode !== 'story' && <button className="story-return" onClick={() => changeMode('story')}><Spark/>主线</button>}
    </nav>
    <section className="speech">
      <div className="speaker"><Spark/><b>{person.name}</b><span>{person.title}</span>
        {mode === 'story' && <em>主线 · {story.name}</em>}
      </div>
      <p className="spoken" key={text}>{text}</p>
      <div className="dialogue-foot">
        {scene && mode === 'story' ? <div className="decisions">
          {scene.choices.map((opt, i) => <button disabled={busy} className="decision" key={opt} onClick={() => decide(i as 0 | 1)}><Spark/>{opt}</button>)}
        </div> : isGift || isBond ? <div className="decisions">
          <button className="minor" onClick={() => changeMode(scene ? 'story' : 'chat')}><X size={17}/>返回</button>
          {isGift ? s.bag[gift] ? <button disabled={busy} className="primary" onClick={() => interact('present')}><Art id={place === 'library' ? 4 : 13}/>赠予{person.gift}</button> : <button className="primary" onClick={() => open('market')}>去坊市购买</button>
            : <button disabled={points < 40 || s.bond === place || busy} className="primary" onClick={() => interact('bond')}>{s.bond === place ? '已缔结' : points < 40 ? `情谊 ${points} / 40` : '缔结仙缘'}</button>}
        </div> : mode === 'next' ? <div className="decisions">
          <button className="minor" onClick={() => changeMode('chat')}>再聊聊</button>
          <button className="primary" onClick={() => open(story.target)}>{story.goal}<ArrowRight size={17}/></button>
        </div> : <div className="chat-controls">
          <div className="tips">{['请教修行', s.quizzes?.[place] === 'waiting' ? '给点提示' : s.quizzes?.[place] === 'solved' ? '聊聊往事' : s.secrets.includes(place) ? '请出题' : text.includes(`「${person.secret}」`) ? `追问${person.secret}` : '打听秘密'].map(q => <button className="minor" key={q} onClick={() => ask(q)} disabled={busy}>{q}</button>)}</div>
          <form onSubmit={submit} className="type-message"><input value={draft} maxLength={80} aria-label="输入对话" placeholder={`和${person.name}聊一聊…`} onChange={e => setDraft(e.target.value)}/><button aria-label="发送对话" disabled={!draft.trim() || busy}><Send size={19}/></button></form>
        </div>}
      </div>
    </section>
    {history && <Frame title="往日交谈" close={() => setHistory(false)}>
      {log.length === 0 ? <p className="empty-text">尚未留下交谈。试着问问{person.name}的往事。</p> : <div className="transcript">{log.slice().reverse().map((pair, i) => <article key={i}><h4>{s.name}　{pair.question}</h4><p>{person.name}　{pair.reply}</p></article>)}</div>}
    </Frame>}
  </main>;
}
