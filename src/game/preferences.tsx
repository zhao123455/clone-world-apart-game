'use client';

import { useState } from 'react';
import { ArrowLeft, BookOpen, Check, Expand, EyeOff, Music2, Sparkles, Volume2 } from 'lucide-react';
import { useGame } from './session';
import { useFullscreen } from './home';
import { Frame } from './ui';

const settings = [
  { key: 'sound', title: '游戏声音', icon: Volume2 },
  { key: 'music', title: '背景琴音', icon: Music2 },
  { key: 'motion', title: '场景动效', icon: Sparkles },
] as const;
export function Preferences() {
  const { s, options, toggle, busy, connection, open, setHidden, send, home } = useGame();
  const [reset, setReset] = useState(false);
  const { large, switchScreen } = useFullscreen();
  return <Frame title="游戏设置">
    {reset ? <div className="report">
      <h3>重新踏上仙途？</h3><p>本机「{s.name}」的角色、物品及主线进度将被清除，不可恢复。签到日期仍会保留。</p>
      <div className="decisions"><button className="minor danger" onClick={() => send({ type: 'reset' })} disabled={busy}>确认重置</button><button className="primary" onClick={() => setReset(false)}>保留进度</button></div>
    </div> : <div className="settings-body">
      {settings.map(({ key, title, icon: Icon }) => <button className="setting" key={key} onClick={() => toggle(key)} role="switch" aria-checked={options[key]}>
        <span><Icon size={18}/>{title}</span><i className={`switch ${options[key] ? 'on' : ''}`}><b/></i>
      </button>)}
      <div className="decisions settings-links">
        <button className="minor" onClick={switchScreen}><Expand size={16}/>{large ? '退出全屏' : '全屏'}</button>
        <button className="minor" onClick={() => { home(); setHidden(true); }}><EyeOff size={16}/>赏景</button>
        <button className="minor" onClick={() => open('guide')}><BookOpen size={16}/>指南</button>
      </div>
      <p className="fine-print">赏景时轻触画面或按 H 恢复界面。云端存档凭证保存在此浏览器，清除本地数据将失去进度。</p>
      <div className="row-between save-status"><span><Check size={16}/>{connection === 'online' ? '云端自动存档已开启' : connection === 'loading' ? '正在同步' : '尚未连接'}</span><button className="text-link danger" onClick={() => setReset(true)}>重新开始</button></div>
    </div>}
  </Frame>;
}
export function Guide() {
  const { open } = useGame();
  return <Frame title="修行指南">
    <div className="guide">
      <section><h3>入门</h3><p>点击山门中的地名探索，金色感叹号指向主线。点击左上角的任务标题查看支线与历程，点击目标文字可直接动身。</p></section>
      <section><h3>修行与丹药</h3><p>吐纳恢复气血与灵力，并积累修为。修为满后可以突破。去灵草园采药，开炉后在金色区域凝丹。每个时辰代表游戏内时间，签到则按北京时间计算。</p></section>
      <section><h3>论道与结缘</h3><p>问问同门的「秘密」，循线追问，请对方出题。输入谜底可获得独有的谢礼。赠礼与闲谈可提升情谊，达到 40 后缔结仙缘，可获得一份同行加持。</p></section>
      <section><h3>秘境斗法</h3><p>留意灵兽的意图。用清风诀回灵，离火印强攻，寒月障挡住重击。看准发光区域出招，威力更强。胜利后方可带回宝物。</p></section>
      <section><h3>快捷键</h3><p>C 角色 · B 行囊 · G 功法 · X 修炼 · L 炼丹 · Y 仙缘 · F 坊市 · J 任务 · M 地图 · T 传音 · H 赏景 · Esc 返回</p></section>
      <button className="text-link" onClick={() => open('settings')}><ArrowLeft size={16}/>返回设置</button>
    </div>
  </Frame>;
}
