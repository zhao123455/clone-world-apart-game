import type { Place } from './world';

export function Spark({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 0C13.2 9.4 14.6 10.8 24 12C14.6 13.2 13.2 14.6 12 24C10.8 14.6 9.4 13.2 0 12C9.4 10.8 10.8 9.4 12 0Z" /></svg>;
}

export function Wing({ flip = false }: { flip?: boolean }) {
  return <svg className={flip ? 'wing flip' : 'wing'} viewBox="0 0 125 32" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 21h57c12 0 14-11 24-11s11 14 2 14c-6 0-6-8-1-8 3 0 3 4 1 4M46 25h15c12 0 14-11 20-11M62 15H38" />
    <path d="M94 19c0-13 13-12 13-19 0 9-9 8-9 17 3-5 7-4 12-4-5 2-7 6-10 9-3 4-7 6-11 6M116 12l-5 6 5 6 5-6z" />
    <path d="M14 17l-12 4 12 3-4-3zM48 12l-3 3 3 2 3-2zM116 15l-2 3 2 3 2-3z" fill="currentColor" stroke="none" />
  </svg>;
}

export function FineLine() {
  return <span className="fine-line" aria-hidden="true"><i/><i/><i/></span>;
}

export function Crest({ small = false }: { small?: boolean }) {
  return <svg className="crest" viewBox="0 0 120 120" stroke="currentColor" fill="none" aria-hidden="true">
    <circle cx="60" cy="60" r="51" strokeWidth="0.8" />
    <circle cx="60" cy="60" r="48.5" strokeWidth="1.35" />
    <circle cx="60" cy="60" r="55" strokeWidth="0.8" strokeDasharray="19.6 4.4 1.5 4.4 19.6 36.9" transform="rotate(19 60 60)" />
    {[0, 90, 180, 270].map(d => <g transform={`rotate(${d} 60 60)`} key={d}>
      <path d="M24 21Q35 10 48 9L42 13 53 9 60 2 67 9 78 13 72 9Q85 10 96 21" strokeWidth="1"/>
      <path d="M53 9l7-7 7 7-7 5z" fill="#283c36"/><path d="M57 8l3-4 3 4-3 4z" fill="currentColor" stroke="none"/>
      {!small && <><path d="M50 9Q32 7 25 19t-9 17l2-12-5 12M70 9Q88 7 95 19t9 17l-2-12 5 12" strokeWidth="1" />
        <path d="M37 13Q48 12 54 7L44 9M83 13Q72 12 66 7L76 9M20 20l4 1-3 3zM100 20l-4 1 3 3z" fill="currentColor" strokeWidth="0.4"/></>}
    </g>)}
  </svg>;
}

export function Aura() {
  return <svg className="aura" viewBox="0 0 120 120" stroke="currentColor" strokeWidth="0.55" fill="none" aria-hidden="true">
    <circle cx="60" cy="60" r="57" strokeDasharray="0.7 2.28" strokeWidth="2"/>
    <circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="44"/>
    {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${30 * i} 60 60)`}>
      <path d="M60 4Q70 31 87 12Q77 32 54 29Q48 15 60 4Z"/><path d="M60 9l2 4-2 3-2-3z" fill="currentColor"/>
    </g>)}
  </svg>;
}

export function LandmarkIcon({ id }: { id: Place | 'explore' }) {
  return <svg className="landmark-icon" viewBox="0 0 36 36" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {id === 'hall' && <>
      <path d="M18 3v3c-1 2-5 5-12 6l-2-1c2 4 6 4 14 4s12 0 14-4l-2 1c-7-1-11-4-12-6ZM10 15v3q-2 3-8 3c4 3 10 2 16 2s12 1 16-2q-6 0-8-3v-3M8 23v7m5-7v7m10-7v7m5-7v7M5 31h26M9 20h18"/><path d="M12 12l6-4 6 4zM16 30v-4h4v4" fill="currentColor" strokeWidth="0.4"/></>}
    {id === 'garden' && <>
      <path d="M18 28Q7 20 18 4q11 16 0 24ZM18 28C7 27 6 18 5 11q6 1 9 6M18 28c11-1 12-10 13-17q-6 1-9 6M17 29Q6 31 1 20l7 1M19 29q11 2 16-9l-7 1"/><path d="M18 13l2 8-2 5-2-5z" fill="currentColor" stroke="none"/></>}
    {id === 'library' && <>
      <path d="M4 8q8-1 14 3 6-4 14-3v19q-8-1-14 3-6-4-14-3ZM18 11v18M8 13l6 1m-6 4 6 1m-6 3 5 1m9-9 6-1m-6 6 6-1m-6 5 5-1"/><path d="M1 11v19q9-1 15 2m19-21v19q-9-1-15 2" strokeWidth="1"/></>}
    {id === 'explore' && <>
      <path d="M2 27 13 10l5 8L23 7l11 20zM10 26l6-7 4 4 3-6 5 9M4 30h24M11 14l2 2 2-2M21 11l3 2 1-2"/><circle cx="10" cy="6" r="2.7" fill="currentColor" stroke="none"/></>}
  </svg>;
}

export function ScrollMark() {
  return <svg className="scroll-mark" viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="m5 9 18-6 3 6-8 2-1 3-6-2-4 3ZM9 14l4 13 13-4 1-3-3-8M9 28l18-6 2 5-17 5ZM12 17l8-3m-7 7 9-3M23 4q4-1 4 2t-2 3M27 22c5-1 5 4 2 5"/><circle cx="6" cy="12" r="2" fill="currentColor"/>
  </svg>;
}
