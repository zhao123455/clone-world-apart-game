'use client';

import { useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, CloudMoon, Cross, Flame, Footprints, LockKeyhole, Shield, Wind } from 'lucide-react';
import { useGame, type View } from './session';
import { chapters, encounters, enemyHit, enemyMoves, levels, maxHp, people, places, skills, zones } from './world';
import { Art, Frame, Meter, Particles, Timing, Vitality } from './ui';
import { Aura, Crest, LandmarkIcon, Spark } from './ornaments';

const mapSites: { label: string; target: View; art: number; hint: string }[] = [
  { label: '问道殿', target: 'hall', art: 12, hint: '与玄微真人论道' },
  { label: '灵草园', target: 'garden', art: 13, hint: '采集青灵草与凝露花' },
  { label: '藏经阁', target: 'library', art: 2, hint: '研习仙门功法' },
  { label: '云隐坊市', target: 'market', art: 11, hint: '买卖灵物、鉴石' },
  { label: '后山秘境', target: 'explore', art: 5, hint: '探索秘境、挑战灵兽' },
];
export function WorldMap() {
  const { s, open } = useGame();
  const quest = chapters[s.chapter];
  return <Frame title="山河图" wide className="map-frame">
    <div className="world-map">
      <div className="map-sheet">
        {mapSites.map((site, i) => <button className={`map-travel travel-${i}`} key={site.target} onClick={() => open(site.target)}>
          {i === 3 ? <Art id={11}/> : <LandmarkIcon id={i === 4 ? 'explore' : places[i]}/>}
          {site.label}<Spark/>
        </button>)}
      </div>
      <div className="travel-list">
        <h3>东洲 · 云隐宗</h3>
        {mapSites.map(loc => <button key={loc.target} onClick={() => open(loc.target)}>
          <span><strong>{loc.label}</strong><small>{loc.hint}</small></span><ArrowRight size={17}/>
        </button>)}
        <button className="primary" onClick={() => open(quest.target === 'map' ? 'explore' : quest.target)}>{quest.target === 'map' ? '继续历练' : `主线 · ${quest.name}`}</button>
      </div>
    </div>
  </Frame>;
}
export function Explore() {
  const { s, busy, open, send } = useGame();
  return <Frame title="后山秘境" wide>
    <div className="row-between explore-caption"><span>奇遇寻宝 · 战胜灵兽带出全部收获</span><button className="text-link" onClick={() => open('cultivate')}>气血 {s.hp}/{maxHp(s)}　去修炼 <ArrowRight size={15}/></button></div>
    <div className="gallery">
      {zones.map((zone, i) => {
        const locked = zone.level > s.level;
        return <article className="dest-card" key={zone.name}>
          <div className="dest-art" style={{ backgroundImage: `url(/art/${zone.art}.jpg)` }}>
            {s.chapter === [3, 6, 8][i] && <i className="ribbon">主线</i>}<h3>{zone.name}</h3>
          </div>
          <div className="dest-info">
            <div className="row-between"><b>{zone.enemy}</b><small>通关 {s.victories[i]} 次</small></div>
            <p className="muted">修为 +{zone.xp} · 铜钱 +{zone.gold}</p>
            <button className={locked ? 'minor full' : 'primary full'} disabled={busy} onClick={() => locked ? open('cultivate') : send({ type: 'enter', zone: i })}>
              {locked ? <><LockKeyhole size={16}/>{levels[zone.level]}开启</> : <><Footprints size={17}/>进入秘境</>}
            </button>
          </div>
        </article>;
      })}
    </div>
  </Frame>;
}
const emblems = [Wind, Flame, Shield, Cross];
export function ExpeditionScene() {
  const { s, send, busy, retreat, setRetreat } = useGame();
  const focus = useRef(0);
  const [pulse, setPulse] = useState<{ damage: number; hurt: number; id: number } | null>(null);
  const exp = s.expedition;
  if (!exp) return null;
  const foe = zones[exp.zone];
  const event = encounters[exp.event];
  const cast = async (skill: number) => {
    const fx = await send({ type: 'cast', skill, timing: focus.current });
    if (fx) setPulse({ damage: fx.damage || 0, hurt: fx.hurt || 0, id: exp.turn });
  };
  return <main className={`cinematic battle battle-${foe.art}`} style={{ '--element': foe.color } as CSSProperties}>
    <div className="film" style={{ backgroundImage: `url(/art/${foe.art}.jpg)` }}/>
    <Particles gold/>
    {exp.choice === null ? <Frame title="秘境奇遇" close={() => setRetreat(true)}>
      <div className="encounter">
        <div className="traveller" style={{ backgroundImage: `url(/art/${event.portrait}.jpg)` }}><Crest small/></div>
        <h3>{foe.name} · {event.name}</h3>
        <p>{event.question}</p>
        <div className="decisions">{event.options.map((option, i) => <button className="decision" key={option} disabled={busy} onClick={() => send({ type: 'encounter', choice: i as 0 | 1 })}><Spark/>{option}</button>)}</div>
        <small className="muted">抉择后挑战{foe.enemy}，胜利方可带走宝物。</small>
      </div>
    </Frame> : <>
      <section className="foe">
        <div><span>{foe.name} · 第 {exp.turn + 1} 回合</span><h2>{foe.enemy}</h2></div>
        <Meter className="enemy-meter" now={exp.hp} max={foe.hp}/>
        <div className="prediction"><b>{exp.hp} / {foe.hp}</b><span>下回合 · {enemyMoves[exp.turn % 4]}　伤害 {enemyHit(exp.zone, exp.turn)}</span></div>
      </section>
      <button className="scene-back quit-battle" onClick={() => setRetreat(true)}><Footprints size={18}/>撤离</button>
      <section className="combatant">
        <div className="avatar"><span/><Crest small/></div>
        <div><h3>{s.name} <small>{levels[s.level]}</small></h3><Vitality s={s}/></div>
      </section>
      {pulse && <div className="impact" key={pulse.id}>{pulse.damage > 0 ? <><Aura/><b>−{pulse.damage}</b></> : <b>回春</b>}<small>−{pulse.hurt}</small></div>}
      <section className="combat-panel">
        <p>{exp.last}</p>
        <Timing instant={focus} target={55} period={2000} label={`金色区域内出招可增伤 · 克制：${foe.weakness}`}/>
        <div className="moves">{emblems.map((Emblem, i) => {
          const heal = i === 3, skill = skills[i];
          const blocked = heal ? !s.bag.health || s.hp >= maxHp(s) : skill.cost > s.mp;
          return <button key={skill.name} onClick={() => cast(i)} className={`move move-${i}`} disabled={blocked || busy}>
            <i><Emblem/></i><span><b>{heal ? '回春丹' : skill.name}</b><small>{heal ? `气血 +65% · ${s.bag.health}枚` : i === 0 ? '灵力 +12' : `${i === 1 ? '强攻' : '护体'} · 灵力 −${skill.cost}`}</small></span>
          </button>;
        })}</div>
      </section>
    </>}
    {retreat && <Frame title="离开秘境" close={() => setRetreat(false)}>
      <div className="report"><CloudMoon size={44}/><p>现在撤离可保留当前气血与灵力，但无法带走本次历练的宝物。</p>
        <div className="decisions"><button className="minor" disabled={busy} onClick={() => send({ type: 'leave' })}>确定撤离</button><button className="primary" onClick={() => setRetreat(false)}>继续历练</button></div>
      </div>
    </Frame>}
  </main>;
}

export function Bonds() {
  const { s, open, send, busy } = useGame();
  return <Frame title="仙缘录" wide>
    <div className="row-between explore-caption"><span>闲谈、赠礼增长情谊，达到 40 即可结缘。</span><span className="gold-text">{s.bond ? `同行 · ${people[s.bond].name}` : '暂未结缘'}</span></div>
    <div className="gallery">{places.map(id => <article className="dest-card" key={id}>
      <button className="dest-art friend" style={{ backgroundImage: `url(/art/${id}.jpg)` }} onClick={() => open(id)}>
        {s.bond === id && <i className="ribbon">结缘</i>}<h3>{people[id].name}</h3>
      </button>
      <div className="dest-info"><Meter now={s.friends[id]} max={100} label="情谊"/><p className="muted">{people[id].effect}</p>
        <div className="decisions"><button className="minor" disabled={busy || s.bond === id || s.friends[id] < 40} onClick={() => send({ type: 'bond', who: id })}>{s.bond === id ? '同行中' : '结缘'}</button>
          <button className="primary" onClick={() => open(id)}>拜访</button></div>
      </div>
    </article>)}</div>
  </Frame>;
}
