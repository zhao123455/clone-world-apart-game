'use client';

import { useState } from 'react';
import { ArrowRight, Check, PencilLine } from 'lucide-react';
import { useGame } from './session';
import { fmt, inventory, isPeak, items, levels, maxHp, maxMp, people, priceToLearn, qualities, required, rootEffects, roots, score, skills, skillSteps, type Item } from './world';
import { Art, Balance, Frame, Meter } from './ui';

export function Profile() {
  const { s, open, busy, send, toast } = useGame();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(s.name);
  const [root, setRoot] = useState(s.root);
  const save = async () => {
    if (!/^[\p{Script=Han}a-zA-Z0-9·]{2,6}$/u.test(name.trim())) { toast('道号限 2 至 6 个汉字、字母或数字'); return; }
    if (await send({ type: 'rename', name: name.trim() })) setEditing(false);
  };
  return <Frame title="角色" wide>
    <div className="profile-grid">
      <div className="portrait-card">
        <div><span>{s.path}</span><h3>{levels[s.level]}</h3><button className="primary" onClick={() => open('cultivate')}>前往修炼<ArrowRight size={17}/></button></div>
      </div>
      <section className="stats">
        <div className="row-between profile-name">
                    {editing ? <form onSubmit={ev => { ev.preventDefault(); void save(); }}>
            <input autoFocus onFocus={ev => ev.currentTarget.select()} aria-label="道号" value={name} maxLength={6} onChange={ev => setName(ev.target.value)}/>
            <button aria-label="确认改名" disabled={busy} className="text-link"><Check size={19}/></button>
          </form> : <h3>{s.name}<button onClick={() => { setName(s.name); setEditing(true); }} aria-label="修改道号"><PencilLine size={16}/></button></h3>}
          <b>战力　{fmt(score(s))}</b>
        </div>
        <div className="facts"><span>气血<b>{s.hp} / {maxHp(s)}</b></span><span>灵力<b>{s.mp} / {maxMp(s)}</b></span>
          <span>善恶<b>{s.morality > 0 ? '+' : ''}{s.morality}</b></span><span>仙缘<b>{s.bond ? people[s.bond].name : '未缔结'}</b></span>
        </div>
        <Meter now={isPeak(s) ? required(s) : s.xp} max={required(s)} label={isPeak(s) ? '道心圆满' : '修为'}/>
        <div className="row-between"><b>本命灵根 · {roots[s.root]}</b><Balance jade/></div>
        <div className="roots">{roots.map((r, i) => <button key={r} className={`root-${i} ${root === i ? 'selected' : ''}`} onClick={() => setRoot(i)}>{r}</button>)}</div>
        <div className="row-between"><span className="muted">{rootEffects[root]}</span><button className="minor" disabled={busy || s.root === root || s.jade < 10} onClick={() => send({ type: 'root', index: root })}>{s.root === root ? '已激活' : <>重塑 <Balance jade amount={10}/></>}</button></div>
        {!!s.ending && <p className="gold-text">星盘篇 · {s.ending}</p>}
      </section>
    </div>
  </Frame>;
}
export function SkillBook() {
  const { s, send, busy, open } = useGame();
  return <Frame title="功法" wide>
    <div className="row-between explore-caption"><span>研习功法，在秘境斗法中施展。</span><button onClick={() => open('wealth')}><Balance/></button></div>
    <div className="book-grid">{skills.map((skill, i) => {
      const rank = s.skills[i]; const price = priceToLearn(i, rank);
      return <section className="skill-page" key={skill.name}>
        <div className="skill-head"><Art id={skill.icon} tone={[0, 150, -46, 0][i]}/><span><h3>{skill.name}</h3><small>{skillSteps[rank]}　{skill.family}系</small></span></div>
        <p className="muted">{skill.text}</p>
        <div className="row-between"><span>{rank < 9 && <Balance amount={price}/>}</span><button className="minor" disabled={rank === 9 || busy} onClick={() => send({ type: 'learn', skill: i })}>{rank < 9 ? rank === 0 ? '习得' : '精进' : '已圆满'}</button></div>
      </section>;
    })}</div>
  </Frame>;
}

export function Bag() {
  const { s, busy, open, send } = useGame();
  const [selected, setSelected] = useState<Item>('soul');
  const current = items[selected];
  return <Frame title="行囊" wide>
    <div className="row-between explore-caption"><div className="currency-pair"><Balance/><Balance jade/></div><button className="text-link" onClick={() => open('market')}>前往坊市 <ArrowRight size={15}/></button></div>
    <div className="bag-grid">
      <div className="inventory">{inventory.map(k => <button key={k} onClick={() => setSelected(k)} className={`item-cell grade-${items[k].grade} ${selected === k ? 'selected' : ''} ${s.bag[k] === 0 ? 'no-item' : ''}`}>
        <Art id={items[k].icon} tone={items[k].tone}/><span>{items[k].name}</span><small>{s.bag[k]}</small>
      </button>)}<button className="item-cell blank-cell" onClick={() => open('explore')}>去寻宝</button></div>
      <section className={`item-detail grade-${current.grade}`}>
        <Art id={current.icon} tone={current.tone}/>
        <h3>{current.name}</h3><small>{qualities[current.grade]} · 持有 {s.bag[selected]}</small>
        <p>{current.desc}</p>
        <div className="decisions"><button className="minor" onClick={() => send({ type: 'trade', item: selected, amount: 1, sell: true })} disabled={busy || !s.bag[selected]}>出售 <Balance amount={Math.floor(current.price / 2)}/></button>
          {current.usable ? <button className="primary" onClick={() => send({ type: 'use', item: selected })} disabled={busy || !s.bag[selected]}>使用</button> : <button className="primary" onClick={() => open(selected === 'lotus' ? 'library' : 'alchemy')}>{selected === 'lotus' ? '赠礼' : '炼丹'}</button>}
        </div>
      </section>
    </div>
  </Frame>;
}
