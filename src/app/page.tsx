'use client';

import { CloudOff, RefreshCw } from 'lucide-react';
import { GameContext, useGame, useSession, type View } from '@/game/session';
import { Art, Frame } from '@/game/ui';
import { Spark } from '@/game/ornaments';
import Home from '@/game/home';
import { Visit } from '@/game/visits';
import { Alchemy, Cultivation } from '@/game/practice';
import { Bonds, ExpeditionScene, Explore, WorldMap } from '@/game/adventure';
import { Bag, Profile, SkillBook } from '@/game/possessions';
import { Attendance, Letters, Tasks } from '@/game/scrolls';
import { Market, Wealth } from '@/game/market';
import { Community } from '@/game/social';
import { Guide, Preferences } from '@/game/preferences';

function Panel({ view }: { view: View }) {
  switch (view) {
    case 'profile': return <Profile/>;
    case 'bag': return <Bag/>;
    case 'skills': return <SkillBook/>;
    case 'cultivate': return <Cultivation/>;
    case 'alchemy': return <Alchemy/>;
    case 'bonds': return <Bonds/>;
    case 'market': return <Market/>;
    case 'explore': return <Explore/>;
    case 'map': return <WorldMap/>;
    case 'tasks': return <Tasks/>;
    case 'daily': return <Attendance/>;
    case 'letters': return <Letters/>;
    case 'world': return <Community/>;
    case 'ranking': return <Community rank/>;
    case 'wealth': return <Wealth/>;
    case 'settings': return <Preferences/>;
    case 'guide': return <Guide/>;
    default: return null;
  }
}
function Stage() {
  const game = useGame();
  const { view, report, notice } = game;
  const visit = view === 'hall' || view === 'garden' || view === 'library';
  return <div className={`game ${!game.options.motion ? 'static' : ''}`}>
    <div inert={!!report}>
      {game.s.expedition ? <ExpeditionScene/> : visit ? <Visit key={view} place={view}/> : <>
        <div inert={view !== 'home'}><Home/></div>
        <Panel key={view} view={view}/>
      </>}
    </div>
    {report && <Frame title={report.title} close={() => game.setReport(undefined)}>
      <div className="report">
        <Art id={report.good ? 12 : 4}/><p>{report.body}</p>
        <button className="primary" onClick={() => { game.setReport(undefined); game.home(); }}>返回山门</button>
      </div>
    </Frame>}
    {game.connection === 'offline' && <button className="retry" onClick={() => game.send({ type: 'load' })} disabled={game.busy}><CloudOff size={17}/>存档未连接 · 重新同步<RefreshCw size={15}/></button>}
    <div role="status" aria-live="polite" className="notify">{notice && <div key={notice}><Spark/>{notice}<Spark/></div>}</div>
  </div>;
}
export default function Page() {
  const session = useSession();
  return <GameContext.Provider value={session}><Stage/></GameContext.Provider>;
}
