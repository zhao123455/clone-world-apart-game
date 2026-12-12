'use client';

import { useState } from 'react';
import { ArrowRight, Check, Mail, MailOpen } from 'lucide-react';
import { useGame } from './session';
import { chapters, daily, items, letters, numeral, sideQuests } from './world';
import { Art, Balance, Frame, Tabs } from './ui';
import { Spark } from './ornaments';

export function Tasks() {
  const { s, send, busy, open } = useGame();
  const [view, setView] = useState('主线');
  const story = chapters[s.chapter];
  return <Frame title="任务录">
    <Tabs choices={['主线', '支线', '历程']} value={view} select={setView}/>
    {view === '主线' ? <div className="task-details">
      <header><span>星盘篇　{s.ending ? '终章' : `第${numeral(s.chapter + 1)}回`}</span><h3>{s.ending || story.name}</h3></header>
      <p>{story.desc}</p><div className="quest-goal"><Spark/>{story.goal}</div>
      <div className="row-between"><span className="muted">{story.reward}</span><button className="primary" onClick={() => open(story.target)}>前往 <ArrowRight size={16}/></button></div>
    </div> : view === '支线' ? <div className="side-tasks">
      {sideQuests.map((q, i) => {
        const n = Math.min(q.count, s.counts[q.key]); const done = s.side.includes(i);
        return <div key={q.key} className="row-between"><div><h3>{q.title} <small>{n} / {q.count}</small></h3><p>{q.goal}</p><Balance amount={q.prize}/></div>
          <button className="minor" disabled={busy || done} onClick={() => n === q.count ? send({ type: 'side', index: i }) : open(q.target)}>{done ? '已领取' : n === q.count ? '领取' : '前往'}</button>
        </div>;
      })}
    </div> : <div className="timeline">{s.journal.map((line, i) => <p key={i}><Spark/>{line}</p>)}</div>}
  </Frame>;
}
export function Attendance() {
  const { s, today, send, busy } = useGame();
  const claimed = today === s.check;
  const current = (s.days + (claimed ? -1 : 0)) % 7;
  return <Frame title="每日签到" wide>
    <div className="daily-art"><h3>七日仙礼</h3><p>山中一日，世间一缘</p></div>
    <div className="rewards">{daily.map((d, i) => {
      const done = i < current || (claimed && i === current);
      return <article key={i} className={`${i === current ? 'selected' : ''} ${done ? 'received' : ''}`}>
        <small>第{numeral(i + 1)}日</small><Art id={d.icon}/><strong>{d.name}</strong><span>×{d.count}</span>{done && <Check size={20}/>}
      </article>;
    })}</div>
    <div className="reward-foot"><button className="primary" onClick={() => send({ type: 'daily' })} disabled={busy || claimed}>{claimed ? '今日已签到' : '领取今日仙礼'}</button><p className="fine-print">累计签到 {s.days} 日 · 每日子夜更新，七日一轮</p></div>
  </Frame>;
}
export function Letters() {
  const { s, send, busy } = useGame();
  const [index, setIndex] = useState(() => Math.max(0, letters.findIndex((letter, i) => letter.unlock <= s.chapter && !s.letters.includes(i))));
  const current = letters[index]; const read = s.letters.includes(index);
  return <Frame title="飞书" wide>
    <div className="mail-grid">
      <div className="mail-index">{letters.map((letter, i) => letter.unlock <= s.chapter && <button className={i === index ? 'selected' : ''} key={i} onClick={() => setIndex(i)}>
        {s.letters.includes(i) ? <MailOpen size={18}/> : <Mail size={18}/>}<span>{letter.title}<small>{letter.from}</small></span>
      </button>)}</div>
      <article className="letter">
        <h3>{current.title}</h3><p>{s.name} 亲启：</p><p>{current.text}</p><p className="signature">—— {current.from}</p>
        <div className="row-between"><div className="letter-gifts"><Balance amount={current.gold}/><span><Art id={items[current.item].icon} tone={items[current.item].tone}/>{items[current.item].name} ×{current.count}</span></div>
          <button disabled={read || busy} className="primary" onClick={() => send({ type: 'letter', index })}>{read ? '已领取' : '收下'}</button></div>
      </article>
    </div>
  </Frame>;
}
