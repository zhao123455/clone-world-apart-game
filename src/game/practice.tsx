'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Flame, Leaf, Wind } from 'lucide-react';
import { useGame } from './session';
import { fmt, isPeak, items, levels, maxHp, maxMp, recipes, required, roots } from './world';
import { Art, Frame, Meter, Timing, Balance, Particles } from './ui';
import { Aura, Spark } from './ornaments';

export function Cultivation() {
  const { s, busy, open, send, options } = useGame();
  const instant = useRef(0);
  const [action, setAction] = useState('');
  const stop = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(stop.current), []);
  const peak = isPeak(s);
  const ready = s.xp >= required(s) && !peak;
  const focus = async (type: 'short' | 'long' | 'advance') => {
    if (action || busy) return;
    setAction(type);
    const fx = await send(type === 'advance' ? { type: 'advance', timing: instant.current } : { type: 'meditate', long: type === 'long' });
    stop.current = window.setTimeout(() => setAction(''), fx && options.motion ? 910 : 0);
  };
  return <Frame title="静心修炼" wide className="practice-frame">
    <div className="practice-grid">
      <div className={`practice-art meditation ${action ? 'radiant' : ''}`}>
        <Particles gold/><Aura/><div className="practice-name"><small>{s.path} · {roots[s.root]}灵根</small><b key={s.level}>{levels[s.level]}</b></div>
      </div>
      <section className="practice-content">
        <div className="row-between"><h3>灵台内观</h3><Balance/></div>
        <Meter now={peak ? required(s) : s.xp} max={required(s)} label="修为" extra={peak ? '已臻化境' : `${fmt(s.xp)} / ${required(s)}`}/>
        <div className="health-readout"><span>气血　{s.hp} / {maxHp(s)}</span><span>灵力　{s.mp} / {maxMp(s)}</span></div>
        {ready ? <div className="threshold">
          <p>灵气充盈，可突破至 <strong>{levels[s.level + 1]}</strong></p>
          <Timing instant={instant} label="金色区域内突破，额外获得 10 灵石"/>
          <button className="primary full" onClick={() => focus('advance')} disabled={busy || !!action}><Spark/>突破境界</button>
        </div> : <div className="meditation-options">
          <p className="muted">吐纳与闭关均可回满气血、灵力。闭关一日可获得三倍修为。</p>
          <button className="primary full" onClick={() => focus('short')} disabled={busy || !!action}><Wind size={19}/>{action === 'short' ? '灵气入体' : '吐纳修炼'}<small>两个时辰</small></button>
          <button className="minor full" onClick={() => focus('long')} disabled={busy || !!action || s.gold < 150}>闭关一日<Balance amount={150}/></button>
        </div>}
        <div className="recipe-cost row-between"><span><Art id={15} tone={63}/> 聚气丹 ×{s.bag.soul}</span>
          {s.bag.soul ? <button className="text-link" disabled={busy || !!action} onClick={() => send({ type: 'use', item: 'soul' })}>服用 · 修为 +90</button> : <button className="text-link" onClick={() => open('alchemy')}>前往炼丹 <ArrowRight size={15}/></button>}
        </div>
      </section>
    </div>
  </Frame>;
}

export function Alchemy() {
  const { s, open, busy, send } = useGame();
  const [index, setIndex] = useState(0);
  const [firing, setFiring] = useState(false);
  const [outcome, setOutcome] = useState('');
  const instant = useRef(0);
  const r = recipes[index]; const item = items[r.product];
  const enough = s.bag.herb >= r.herb && s.bag.flower >= r.flower;
  const craft = async () => {
    if (!firing) { setFiring(true); setOutcome(''); return; }
    const fx = await send({ type: 'craft', recipe: index, timing: instant.current });
    setFiring(false); setOutcome(fx?.note?.split(' ｜ ')[0] || '');
  };
  return <Frame title="灵炉炼丹" wide className="practice-frame">
    <div className="practice-grid">
      <div className={`practice-art furnace ${firing ? 'radiant' : ''}`}>
        <Particles gold/>{firing && <Aura/>}
        <div className="practice-name"><small>{outcome || `已成丹 ${s.counts.craft} 炉`}</small><b>{firing ? '灵火正盛' : '归元炉'}</b></div>
      </div>
      <section className="practice-content">
        <div className="row-between"><h3>选择丹方</h3><button className="text-link" onClick={() => open('bag')}>行囊 <ArrowRight size={15}/></button></div>
        <div className="recipe-row">{recipes.map(({ product }, i) => <button key={product} onClick={() => { setIndex(i); setOutcome(''); }} className={index === i ? 'selected' : ''} disabled={firing && index !== i}><Art id={items[product].icon} tone={items[product].tone}/>{items[product].name}</button>)}</div>
        <p className="muted">{item.desc}</p>
        <div className="recipe-cost">
          <span className={r.herb > s.bag.herb ? 'missing' : ''}><Art id={13}/>青灵草 {s.bag.herb}/{r.herb}</span>
          {r.flower > 0 && <span className={r.flower > s.bag.flower ? 'missing' : ''}><Art id={13} tone={80}/>凝露花 {s.bag.flower}/{r.flower}</span>}
        </div>
        {firing ? <Timing period={2350} instant={instant} target={r.target} radius={9} label="光标进入金色区域时凝丹，最多得三份"/> : <p className="fine-print">{r.label} · 开炉后看准火候凝丹，偏差过大会炼制失败。</p>}
        {enough ? <button className="primary full" disabled={busy} onClick={craft}><Flame size={19}/>{firing ? '凝丹' : '开炉炼丹'}</button> : <button className="primary full" onClick={() => open('garden')}><Leaf size={18}/>药材不足 · 前往采集</button>}
      </section>
    </div>
  </Frame>;
}
