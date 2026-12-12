'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Maximize, MessageCircleMore, Minimize, MoonStar, Navigation, Plus, Settings, Sun, Volume2, VolumeX } from 'lucide-react';
import { Aura, Crest, LandmarkIcon, ScrollMark, Spark, Wing } from './ornaments';
import { useGame, type View } from './session';
import { Art, Particles, Vitality } from './ui';
import { chapters, fmt, isPeak, letters, levels, people, required, timeOf, type Place } from './world';

export function useFullscreen() {
  const { toast } = useGame();
  const [large, setLarge] = useState(() => typeof document !== 'undefined' && !!document.fullscreenElement);
  useEffect(() => {
    const update = () => setLarge(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  const switchScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setLarge(!!document.fullscreenElement);
    } catch { toast('此窗口不支持全屏，请使用浏览器全屏模式'); }
  };
  return { large, switchScreen };
}
function Status() {
  const { s, open } = useGame();
  return <button className="status" onClick={() => open('profile')} aria-label="查看角色">
    <span className="avatar"><span/><Crest small/><b><Spark/></b></span>
    <span className="identity"><span className="names"><b>{s.name}</b><em>{levels[s.level]}</em></span><Vitality s={s}/></span>
  </button>;
}
function Resources() {
  const { s, open, options, toggle } = useGame();
  const { large, switchScreen } = useFullscreen();
  const audio = options.sound ? '静音' : '开启声音';
  return <div className="resources">
    <div className="funds">
      {[false, true].map(jade => <button key={String(jade)} title={jade ? '灵石' : '铜钱'} className="fund" onClick={() => open('wealth')}>
        <Art id={jade ? 7 : 6}/><span>{fmt(jade ? s.jade : s.gold)}</span><i><Plus strokeWidth={2.5}/></i>
      </button>)}
    </div>
    <div className="tools">
      <button className="round-tool sound-tool" title={audio} aria-label={audio} onClick={() => toggle('sound')}>{options.sound ? <Volume2/> : <VolumeX/>}</button>
      <button className="round-tool fullscreen-tool" title="切换全屏" aria-label="切换全屏" onClick={switchScreen}>{large ? <Minimize/> : <Maximize/>}</button>
      <button className="round-tool" title="设置" aria-label="设置" onClick={() => open('settings')}><Settings/></button>
    </div>
  </div>;
}
function TaskTracker() {
  const { s, open } = useGame();
  const [folded, setFolded] = useState(false);
  const story = chapters[s.chapter];
  return <aside className={`tracker ${folded ? 'folded' : ''}`}>
    <div className="quest-top"><button title="查看任务" onClick={() => open('tasks')}><ScrollMark/><span>主线</span><span>·</span><strong>{story.name}</strong></button><button className="fold" aria-label={folded ? '展开任务' : '收起任务'} onClick={() => setFolded(!folded)}>{folded ? <ChevronDown/> : <ChevronUp/>}</button></div>
    {!folded && <><div className="quest-rule"/><button className="quest-go" title="前往任务地点" onClick={() => open(story.target)}><span>{story.goal}</span><Navigation/></button></>}
  </aside>;
}
function Destination({ id }: { id: Place | 'explore' }) {
  const { s, open } = useGame();
  const tracked = chapters[s.chapter].target === id;
  const name = id === 'explore' ? '后山秘境' : people[id].place;
  return <button className={`landmark landmark-${id} ${tracked ? 'tracked' : ''}`} onClick={() => open(id)} aria-label={name}>
    <span className="site-name"><i className="stroke top"/><LandmarkIcon id={id}/><span>{name}</span><i className="stroke bottom"/>
      {tracked && <span className="exclaim" aria-hidden="true"><i>!</i></span>}
    </span>
    <span className="site-pin"><i/><Spark/></span>
  </button>;
}
function QuickActions() {
  const { s, today, open } = useGame();
  const unread = letters.some((l, i) => l.unlock <= s.chapter && !s.letters.includes(i));
  return <nav className="shortcuts" aria-label="云隐宗事务">
    <MenuAction target="daily" name="签到" icon={8} dot={s.check !== today}/>
    <MenuAction target="letters" name="飞书" icon={9} dot={unread}/>
    <button className="action" onClick={() => open('ranking')}><Art id={10}/><span>仙榜</span></button>
  </nav>;
}
function MenuAction({ target, name, icon, dot }: { target: View; name: string; icon: number; dot?: boolean }) {
  const { open, s } = useGame();
  return <button className={`action act-${target}`} onClick={() => open(target)}><Art id={icon}/><span>{name}</span>{dot && <i className="notice-dot"/>}{chapters[s.chapter].target === target && <span className="exclaim" aria-hidden="true"><i>!</i></span>}</button>;
}
function Dock() {
  const { s, open } = useGame();
  const canAdvance = s.xp >= required(s) && !isPeak(s);
  return <>
    <div className="social-side"><button className="world-chat" onClick={() => open('world')}><MessageCircleMore/><span>世界传音</span><ChevronUp/></button></div>
    <nav aria-label="修行菜单" className="dock">
      <div className="dock-trace" aria-hidden="true"><Spark/><span/><b/><span/><Spark/></div>
      <MenuAction target="profile" name="角色" icon={0}/>
      <MenuAction target="bag" name="行囊" icon={1}/>
      <MenuAction target="skills" name="功法" icon={2}/>
      <button className={`medallion ${canAdvance ? 'ready' : ''}`} onClick={() => open('cultivate')} aria-label={canAdvance ? '修炼突破' : '修炼'}>
        <Wing/><Wing flip/><i/><Aura/><Crest/>{chapters[s.chapter].target === 'cultivate' && <span className="exclaim" aria-hidden="true"><i>!</i></span>}<strong>{canAdvance ? '突破' : '修炼'}</strong><Spark className="shine"/>
      </button>
      <MenuAction target="alchemy" name="炼丹" icon={3}/>
      <MenuAction target="bonds" name="仙缘" icon={4}/>
      <MenuAction target="market" name="坊市" icon={11}/>
    </nav>
    <button className="map-side" onClick={() => open('map')} aria-label="地图"><span className="map-orb"><i/><Crest small/><Navigation className="compass"/></span><span className="map-word">地图</span></button>
  </>;
}

export default function Home() {
  const { s, open, hidden, setHidden, options } = useGame();
  const [ripple, setRipple] = useState<{ left: number; top: number; key: number }>();
  const time = timeOf(s.ticks);
  return <main className={`mountain ${time.night ? 'night' : ''} ${hidden ? 'no-hud' : ''}`} onPointerDown={e => {
    if (hidden || !options.motion || (e.target as Element).closest('button')) return;
    setRipple({ left: e.clientX, top: e.clientY, key: e.timeStamp });
  }}>
    <div className="landscape">{options.motion && <><i className="waterfall fall-east"/><i className="waterfall fall-west"/></>}</div>
    <div className="sky-light"/><Particles petals/>
    {ripple && <span className="ripple" key={ripple.key} style={{ top: ripple.top, left: ripple.left }} onAnimationEnd={() => setRipple(undefined)}><Spark/></span>}
    {hidden ? <button className="restore-hud" onClick={() => setHidden(false)} aria-label="显示游戏界面"/> : <div className="hud">
      <Status/>
      <button className="region" onClick={() => open('map')} aria-label="云隐宗山河图">
        <span className="region-title"><Wing/><span>云隐宗</span><i>东洲</i><Wing flip/></span>
        <span className="clock">{time.night ? <MoonStar/> : <Sun/>}<span>{time.year}</span><small>·</small><span>{time.date}</span><small>·</small><span>{time.hour}</span></span>
      </button>
      <Resources/>
      <TaskTracker/>
      <QuickActions/>
      <Destination id="hall"/><Destination id="garden"/><Destination id="library"/><Destination id="explore"/>
      <Dock/>
    </div>}
  </main>;
}
