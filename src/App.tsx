import { useState } from 'react';
import { emptyApp, finishSession, onOpen, startSession, type AppState, type Summary as SummaryData } from './engine/session';
import { loadState, saveState } from './engine/store';
import { timeback } from './timeback/mock';
import { Home } from './components/Home';
import { SessionView } from './components/SessionView';
import { Summary } from './components/Summary';
import { SkillMap } from './components/SkillMap';
import { DevPanel } from './components/DevPanel';

type Screen = { kind: 'home' } | { kind: 'session' } | { kind: 'summary'; summary: SummaryData } | { kind: 'map'; highlight?: string[]; from: 'home' | 'summary'; summary?: SummaryData };

// sessionStorage outlives a reload but not a closed tab: it tells "came back to
// this tab" from "opened the app again".
const TAB_KEY = 'reading-bridge:tab-run';
const tabRun = () => {
  try {
    return sessionStorage.getItem(TAB_KEY);
  } catch {
    return null;
  }
};
const setTabRun = (runId: string) => {
  try {
    sessionStorage.setItem(TAB_KEY, runId);
  } catch {
    // No session storage: a reload finishes the session instead of resuming it.
  }
};

function boot(): { app: AppState; screen: Screen } {
  const saved = loadState();
  const sameTab = !!saved.session && tabRun() === saved.session.runId;
  const { app, resumed } = onOpen(saved, Date.now(), sameTab, timeback);
  saveState(app);
  return { app, screen: resumed ? { kind: 'session' } : { kind: 'home' } };
}

export function App() {
  const [initial] = useState(boot);
  const [app, setApp] = useState<AppState>(initial.app);
  const [screen, setScreen] = useState<Screen>(initial.screen);

  // Every change is saved straight away (after every answer, and with every heartbeat).
  const update = (next: AppState) => {
    setApp(next);
    saveState(next);
  };

  const start = (minutes: number) => {
    const next = startSession(app, minutes, Date.now());
    setTabRun(next.session!.runId);
    update(next);
    setScreen({ kind: 'session' });
  };

  const end = (current: AppState, reason: 'time' | 'early' | 'auto') => {
    const r = finishSession(current, Date.now(), reason, timeback);
    update(r.app);
    setScreen(r.summary && reason !== 'auto' ? { kind: 'summary', summary: r.summary } : { kind: 'home' });
  };

  return (
    <>
      {screen.kind === 'home' && <Home app={app} onStart={start} onMap={() => setScreen({ kind: 'map', from: 'home' })} />}
      {screen.kind === 'session' && app.session && <SessionView key={app.session.runId} app={app} onChange={update} onEnd={end} />}
      {screen.kind === 'summary' && (
        <Summary
          summary={screen.summary}
          onDone={() => setScreen({ kind: 'home' })}
          onMap={() => setScreen({ kind: 'map', from: 'summary', highlight: screen.summary.changed, summary: screen.summary })}
        />
      )}
      {screen.kind === 'map' && (
        <SkillMap
          app={app}
          highlight={screen.highlight}
          onClose={() => setScreen(screen.from === 'summary' && screen.summary ? { kind: 'summary', summary: screen.summary } : { kind: 'home' })}
        />
      )}
      <DevPanel
        app={app}
        onShortSession={() => start(1)}
        onReset={() => {
          update(emptyApp(app.learnerName));
          setScreen({ kind: 'home' });
        }}
      />
    </>
  );
}
