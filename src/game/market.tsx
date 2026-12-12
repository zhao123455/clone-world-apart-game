'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useGame } from './session';
import { inventory, items, oreNames } from './world';
import { Art, Balance, Frame, Tabs } from './ui';
import { Appraisal, type Discovery } from './appraisal';

export function Market() {
  const { s, send, open, busy } = useGame();
  const [tab, setTab] = useState('购买');
  const [amount, setAmount] = useState<1 | 5>(1);
  const [loot, setLoot] = useState<Discovery>();
  const reveal = async (stone: number) => {
    const fx = await send({ type: 'ore', stone });
    if (fx?.appraisal) setLoot({ stone, ...fx.appraisal });
  };
  const sell = tab === '出售';
  return <Frame title="云隐坊市" wide>
    <div className="market-intro">
      <div className="merchant-face"/><p>道友请留步，看看今夜新到的宝贝。</p>
      <button onClick={() => open('wealth')} className="currency-pair"><Balance/><Balance jade/></button>
    </div>
    <div className="row-between market-tabs"><Tabs value={tab} choices={['购买', '出售', '鉴石']} select={setTab}/>
      {tab !== '鉴石' && <button className="minor quantity" onClick={() => setAmount(amount === 1 ? 5 : 1)}>数量 ×{amount}</button>}
    </div>
    {tab === '鉴石' ? loot ? <Appraisal discovery={loot} again={() => setLoot(undefined)}/> : <div className="ore-panel">
      <p>挑选一块原石，揭开其中的灵物。</p>
      <div>{oreNames.map((name, i) => <button key={name} onClick={() => reveal(i)} disabled={busy}>
        <Art id={7} tone={[0, 211, 115][i]}/><b>{name}</b><Balance amount={120}/>
      </button>)}</div>
      <small className="muted">每次消耗 120 铜钱 · 必得灵石，另有机会取得云隐令</small>
    </div> : <div className="shopping">
      {inventory.map(k => {
        const item = items[k]; const price = amount * (sell ? Math.floor(item.price / 2) : item.price);
        return <div className="shop-row" key={k}>
          <Art id={item.icon} tone={item.tone}/>
          <div><b>{item.name}</b><small>持有 {s.bag[k]}</small></div>
          <Balance amount={price}/>
          <button className="minor" disabled={busy || (sell && s.bag[k] < amount)} onClick={() => send({ type: 'trade', sell, item: k, amount })}>{tab}</button>
        </div>;
      })}
    </div>}
  </Frame>;
}
export function Wealth() {
  const { open, send, busy, s } = useGame();
  return <Frame title="灵石与铜钱">
    <div className="wealth">
      <div className="currency-pair"><Balance/><Balance jade/></div>
      <p>铜钱可购买物品、精进功法。灵石可重塑灵根或兑换铜钱。参与秘境历练、每日签到或完成主线即可获取。</p>
      <button className="primary full" disabled={busy || s.jade < 10} onClick={() => send({ type: 'exchange' })}>兑换 <Balance amount={10} jade/><ArrowRight size={17}/><Balance amount={500}/></button>
      <div className="decisions"><button className="minor" onClick={() => open('daily')}>每日签到</button><button className="minor" onClick={() => open('explore')}>秘境寻宝</button><button className="minor" onClick={() => open('market')}>坊市交易</button></div>
    </div>
  </Frame>;
}
