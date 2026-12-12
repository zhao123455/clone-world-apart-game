'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { RefreshCw, Send } from 'lucide-react';
import { useGame } from './session';
import { fmt, levels, score, type Gathering } from './world';
import { Art, Frame } from './ui';

export function Community({ rank = false }: { rank?: boolean }) {
  const { s, send, busy, community } = useGame();
  const [data, setData] = useState<Gathering>();
  const [error, setError] = useState(false);
  const [message, setMessage] = useState('');
  const feed = useRef<HTMLDivElement>(null);
  const refresh = useCallback(async () => {
    try { setData(await community()); setError(false); } catch { setError(true); }
  }, [community]);
  useEffect(() => {
    const initial = window.setTimeout(refresh, 0);
    const handle = window.setInterval(() => { if (!document.hidden) void refresh(); }, rank ? 15000 : 4500);
    return () => { clearTimeout(initial); clearInterval(handle); };
  }, [rank, refresh]);
  const messages = data?.messages;
  const last = messages?.[messages.length - 1]?.id;
  useEffect(() => { if (feed.current) feed.current.scrollTop = feed.current.scrollHeight; }, [last]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim() || busy) return;
    if (await send({ type: 'broadcast', words: message.trim() })) { setMessage(''); await refresh(); }
  };
  const waiting = error ? <button className="text-link" onClick={refresh}><RefreshCw size={16}/>重新连接</button> : !data && <p className="empty-text">云端传讯中…</p>;
  return rank ? <Frame title="问道仙榜">
    <div className="my-rank"><Art id={10}/><span>我的战力 <b>{fmt(score(s))}</b></span><small>全服前 30 名</small></div>
    <div className="rank-row rank-label"><span>名次</span><span>道号</span><span>境界</span><span>战力</span></div>
    {waiting || (data?.ranking.length ? data.ranking.map((player, i) => <div key={i} className={`rank-row ${player.mine ? 'mine' : ''}`}>
      <b>{i + 1}</b><span>{player.name}{player.mine ? ' · 我' : ''}</span><span>{levels[player.level]}</span><span>{fmt(player.power)}</span>
    </div>) : <p className="empty-text">仙榜静候首位道友。完成一次修行后即可上榜。</p>)}
  </Frame> : <Frame title="世界传音">
    <div className="world-feed" ref={feed}>
      <p className="fine-print">云隐宗 · 全服传音　请勿透露个人信息</p>
      {waiting || (!messages?.length ? <p className="empty-text">山间清静，发出第一道传音吧。</p> : messages.map(m => <article className={m.mine ? 'mine' : ''} key={m.id}>
        <h4>{m.name} <small>{levels[m.level]}</small></h4><p>{m.content}</p>
      </article>))}
    </div>
    <form className="type-message" onSubmit={submit}>
      <input aria-label="世界传音内容" placeholder="说点什么…" value={message} onChange={e => setMessage(e.target.value)} maxLength={80}/>
      <button aria-label="发送传音" disabled={!message.trim() || busy}><Send size={19}/></button>
    </form>
  </Frame>;
}
