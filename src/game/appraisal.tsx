'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Aura } from './ornaments';
import { useGame } from './session';
import { play } from './sound';
import { Art, Balance } from './ui';
import { items, oreNames, type Feedback } from './world';

export type Discovery = NonNullable<Feedback['appraisal']> & { stone: number };
const W = 440, H = 228;
const colors = [['#799e8c', '#244242', '#102129'], ['#b7836b', '#56352b', '#1d1e24'], ['#a497be', '#483c65', '#171929']];

// Create a removable mineral layer. Scratching it only reveals a server-settled reward.
function stoneLayer(ctx: CanvasRenderingContext2D, stone: number) {
  const paint = ctx.createLinearGradient(0, 0, W / 2, H);
  colors[stone].forEach((v, i) => paint.addColorStop(i * 0.5, v));
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = paint; ctx.fillRect(0, 0, W, H);
  let seed = 17 + 37 * stone;
  const rand = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 240; i++) {
    const x = W * rand(), y = H * rand(), size = 22 + rand() * 64;
    ctx.fillStyle = i % 3 ? `rgba(0,5,10,${rand() / 5})` : `rgba(249,230,199,${rand() / 8})`;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + size, y - rand() * size); ctx.lineTo(x - rand() * size, y + size); ctx.fill();
  }
  for (let i = 0; i < 5500; i++) {
    ctx.fillStyle = i % 8 ? '#040e1938' : '#ffeeb450';
    ctx.fillRect(rand() * W, rand() * H, 1.5, 1.5);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '36px YunBrush, serif'; ctx.shadowColor = '#050b13'; ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffe6af'; ctx.fillText('拂 去 石 衣', W / 2, H / 2);
  ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'destination-out';
  ctx.lineCap = 'round'; ctx.lineWidth = 66;
}
export function Appraisal({ discovery, again }: { discovery: Discovery; again: () => void }) {
  const { options } = useGame();
  const surface = useRef<HTMLCanvasElement>(null);
  const point = useRef<[number, number] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const { stone, item, count, jade } = discovery;
  useEffect(() => {
    const ctx = surface.current?.getContext('2d', { willReadFrequently: true });
    if (ctx) stoneLayer(ctx, stone);
  }, [stone]);
  const reveal = () => {
    setRevealed(true); play(options.sound, options.music, 'rise');
  };
  const scratch = (e: PointerEvent<HTMLCanvasElement>) => {
    const el = e.currentTarget;
    if (revealed || !el.hasPointerCapture(e.pointerId)) return;
    const ctx = el.getContext('2d', { willReadFrequently: true });
    if (!ctx) { reveal(); return; }
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    ctx.beginPath(); ctx.moveTo(...(point.current ?? [x - 1, y])); ctx.lineTo(x, y); ctx.stroke();
    point.current = [x, y];
    const pixels = ctx.getImageData(0, 0, W, H).data;
    let removed = 0;
    for (let i = 3; i < pixels.length; i += 116) if (!pixels[i]) removed++;
    if (removed * 116 > pixels.length * 0.38) reveal();
  };
  const reward = items[item];
  return <div className="unseal">
    <p>{revealed ? '灵光初现 · 已收入行囊' : `${oreNames[stone]} · 拖动指尖刮开石面`}</p>
    <div className={`ore-surface ${revealed ? 'open' : ''}`}>
      <Aura/>
      <span aria-hidden={!revealed} className="ore-loot"><Art id={reward.icon} tone={reward.tone}/><b>{reward.name} ×{count}</b><Balance jade amount={jade}/></span>
      <canvas aria-label="拖动刮开石面" ref={surface} width={W} height={H} onPointerDown={ev => { point.current = null; ev.currentTarget.setPointerCapture(ev.pointerId); scratch(ev); }} onPointerMove={scratch} onLostPointerCapture={() => { point.current = null; }}/>
    </div>
    <button className={revealed ? 'primary' : 'minor'} onClick={revealed ? again : reveal}>{revealed ? '另选一批' : '一键揭晓'}</button>
  </div>;
}
