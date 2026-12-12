'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useGame } from './session';
import { fmt, maxHp, maxMp, type Journey } from './world';
import { FineLine, Spark, Wing } from './ornaments';

export function Art({ id, tone = 0, className = '' }: { id: number; tone?: number; className?: string }) {
  return <span className={'art ' + className} aria-hidden="true" style={{ backgroundPosition: `${(id % 4) * 100 / 3}% ${Math.floor(id / 4) * 100 / 3}%`, ...(tone ? { filter: `hue-rotate(${tone}deg)` } : {}) }} />;
}
export function Back({ onClick, text = '返回山门' }: { onClick?: () => void; text?: string }) {
  const { home } = useGame();
  return <button className="scene-back" onClick={onClick || home}><ArrowLeft size={18} />{text}</button>;
}
export function Balance({ jade = false, amount }: { jade?: boolean; amount?: number }) {
  const { s } = useGame();
  return <span className="balance"><Art id={jade ? 7 : 6} />{fmt(amount ?? (jade ? s.jade : s.gold))}</span>;
}
export function Vitality({ s }: { s: Journey }) {
  return <span className="vitals">
    <span className="vital hp" title="气血"><i style={{ width: `${100 * s.hp / maxHp(s)}%` }}/><b>{s.hp} / {maxHp(s)}</b></span>
    <span className="vital mp" title="灵力"><i style={{ width: `${100 * s.mp / maxMp(s)}%` }}/><b>{s.mp} / {maxMp(s)}</b></span>
  </span>;
}
export function Meter({ now, max, label, extra, className = '' }: { now: number; max: number; label?: string; extra?: string; className?: string }) {
  return <div className={`meter ${className}`}>
    {(label || extra) && <span><span>{label}</span><span>{extra ?? `${fmt(now)} / ${fmt(max)}`}</span></span>}
    <div role="progressbar" aria-label={label} aria-valuenow={Math.min(now, max)} aria-valuemax={max}><i style={{ width: `${Math.min(100, now / max * 100)}%` }} /></div>
  </div>;
}
export function Title({ children }: { children: ReactNode }) {
  return <div className="ornate-title"><Wing/><h2>{children}</h2><Wing flip/></div>;
}
export function Frame({ title, children, wide, className = '', close }: { title: string; children: ReactNode; wide?: boolean; className?: string; close?: () => void }) {
  const { home } = useGame();
  return <div className="shade" onMouseDown={ev => { if (ev.target === ev.currentTarget) (close || home)(); }}>
    <section role="dialog" aria-modal="true" aria-label={title} className={`frame ${wide ? 'wide' : ''} ${className}`}>
      <i className="corner tl"/><i className="corner tr"/><i className="corner bl"/><i className="corner br"/>
      <header><Title>{title}</Title><button className="dismiss" type="button" onClick={close || home} aria-label="关闭"><X /></button></header>
      <FineLine/>
      <div className="frame-scroll">{children}</div>
    </section>
  </div>;
}
export function Tabs<T extends string>({ choices, value, select }: { choices: readonly T[]; value: T; select: (s: T) => void }) {
  return <div className="tabs">{choices.map(v => <button type="button" key={v} className={value === v ? 'is-active' : ''} onClick={() => select(v)}>{v}</button>)}</div>;
}
export function Timing({ instant, target = 50, radius = 13, label, period = 1900 }: { instant: RefObject<number>; target?: number; radius?: number; label: string; period?: number }) {
  const cursor = useRef<HTMLSpanElement>(null);
  const { busy } = useGame();
  useEffect(() => {
    if (busy) return;
    let handle: number;
    const start = performance.now();
    function move(now: number) {
      const ratio = ((now - start) % period) / period;
      const value = 100 - Math.abs(ratio * 200 - 100);
      instant.current = value;
      if (cursor.current) cursor.current.style.left = `${value}%`;
      handle = requestAnimationFrame(move);
    }
    handle = requestAnimationFrame(move);
    return () => cancelAnimationFrame(handle);
  }, [instant, period, busy]);
  return <div className="timing">
    <div className="gauge"><i style={{ left: `${target - radius}%`, width: `${radius * 2}%` }}/><span ref={cursor}><Spark /></span></div>
    <span>{label}</span>
  </div>;
}
export function Particles({ petals = false, gold = false }: { petals?: boolean; gold?: boolean }) {
  const { options } = useGame();
  if (!options.motion) return null;
  return <div className={`particles ${gold ? 'gold-dust' : ''}`} aria-hidden="true">
    {Array.from({ length: petals ? 24 : 12 }, (_, i) => <i key={i} className={petals && i % 2 === 0 ? 'petal' : 'mote'} style={{
      '--x': `${(i * 71 + 4) % 105 - 6}%`, '--dur': `${8 + i * 7 % 9}s`, '--delay': `${-(i * 3.3 % 13)}s`, '--scale': 0.45 + (i * 11 % 10) / 10,
    } as CSSProperties}/>)}
  </div>;
}
