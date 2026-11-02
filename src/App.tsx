import { useState } from 'react';
import { emptyApp, finishSession, onOpen, startSession, type AppState, type Summary as SummaryData } from './engine/session';
import {
  addProfile,
  deleteProfile,
  initialReader,
  learnerOf,
  loadIndex,
  loadProfileState,
  saveIndex,
  saveProfileState,
  switchReader,
  updateProfile,
  startOver,
  type ProfileIndex,
} from './engine/profiles';
import { timeback } from './timeback/mock';
import { SatView } from './components/SatView';
import { expireSatModule } from './engine/sat';
import { Home } from './components/Home';
import { SessionView } from './components/SessionView';
import { Summary } from './components/Summary';
import { SkillMap } from './components/SkillMap';
import { DevPanel } from './components/DevPanel';
import { ProfileChip, WhoIsReading } from './components/Profiles';
import { ItemPreview } from './components/ItemPreview';

const DEV_PARAMS = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams();
const PREVIEW = DEV_PARAMS.get('preview');
/** Dev only: ?startOver=<name> opens that reader's start-over confirmation, filled in; it still needs a click. */
const START_OVER = DEV_PARAMS.get('startOver');
/** Dev only: ?map[&path][&node=<id>] shows the skill map for a new reader (for screenshots). */
const MAP_PREVIEW = DEV_PARAMS.has('map');

type Screen = { kind: 'home' } | { kind: 'sat' } | { kind: 'session' } | { kind: 'summary'; summary: SummaryData } | { kind: 'map'; highlight?: string[]; from: 'home' | 'summary'; summary?: SummaryData };

// sessionStorage outlives a reload but not a closed tab: it tells "came back to
// this tab" from "opened the app again", for both the session and the reader.
const TAB_RUN = 'reading-bridge:tab-run';
const TAB_READER = 'reading-bridge:tab-reader';
const tabGet = (k: string) => {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
};
const tabSet = (k: string, v: string | null) => {
  try {
    if (v === null) sessionStorage.removeItem(k);
    else sessionStorage.setItem(k, v);
  } catch {
    // No session storage: a reload asks who is reading and finishes the session.
  }
};

/** Open a reader: carry on their session if it was left in this tab recently, or finish it for them. */
function openReader(index: ProfileIndex, id: string): { app: AppState; screen: Screen } {
  const p = index.profiles.find((x) => x.id === id)!;
  timeback.setLearner(learnerOf(p));
  const saved = expireSatModule(loadProfileState(id), Date.now());
  const sameTab = !!saved.session && tabGet(TAB_RUN) === saved.session.runId;
  const { app, resumed } = onOpen(saved, Date.now(), sameTab, timeback);
  saveProfileState(id, app);
  tabSet(TAB_READER, id);
  return { app, screen: app.satModule ? { kind: 'sat' } : resumed ? { kind: 'session' } : { kind: 'home' } };
}

function boot() {
  const index = loadIndex();
  const asked = START_OVER ? index.profiles.find((p) => p.name.toLowerCase() === START_OVER.toLowerCase())?.id : undefined;
  const id = asked ?? initialReader(index, tabGet(TAB_READER));
  return { index, id, ...(id ? openReader(index, id) : { app: emptyApp(), screen: { kind: 'home' } as Screen }) };
}

export function App() {
  if (PREVIEW) return <ItemPreview id={PREVIEW} />;
  if (MAP_PREVIEW) return <SkillMap app={emptyApp()} onClose={() => {}} initialPath={DEV_PARAMS.has('path')} initialSelected={DEV_PARAMS.get('node') ?? undefined} />;
  return <ReadingApp />;
}

function ReadingApp() {
  const [initial] = useState(boot);
  const [index, setIndex] = useState<ProfileIndex>(initial.index);
  const [readerId, setReaderId] = useState<string | undefined>(initial.id);
  const [app, setApp] = useState<AppState>(initial.app);
  const [screen, setScreen] = useState<Screen>(initial.screen);
  const [pendingSwitch, setPendingSwitch] = useState<string | undefined>();

  const reader = index.profiles.find((p) => p.id === readerId);

  // Every change is saved straight away (after every answer, and with every heartbeat).
  const update = (next: AppState) => {
    setApp(next);
    if (readerId) saveProfileState(readerId, next);
  };

  const enter = (ix: ProfileIndex, id: string) => {
    const r = openReader(ix, id);
    const next = { ...ix, last: id };
    saveIndex(next);
    setIndex(next);
    setReaderId(id);
    setApp(r.app);
    setScreen(r.screen);
  };

  const doSwitch = (to: string) => {
    const r = switchReader(index, readerId ? { id: readerId, app } : undefined, to, timeback);
    setPendingSwitch(undefined);
    tabSet(TAB_RUN, null);
    enter(r.index, to);
  };

  const start = (minutes: number) => {
    const next = startSession(app, minutes, Date.now());
    if (!next.session) return;
    tabSet(TAB_RUN, next.session!.runId);
    update(next);
    setScreen({ kind: 'session' });
  };

  const end = (current: AppState, reason: 'time' | 'early' | 'auto') => {
    const r = finishSession(current, Date.now(), reason, timeback);
    update(r.app);
    setScreen(r.summary && reason !== 'auto' ? { kind: 'summary', summary: r.summary } : { kind: 'home' });
  };

  if (!reader) {
    return (
      <WhoIsReading
        profiles={index.profiles}
        onPick={(id) => enter(index, id)}
        onAdd={(v) => {
          const r = addProfile(index, v);
          enter(r.index, r.profile.id);
        }}
      />
    );
  }

  return (
    <>
      <ProfileChip
        current={reader}
        profiles={index.profiles}
        onSwitch={(id) => (app.session ? setPendingSwitch(id) : doSwitch(id))}
        onAdd={(v) => {
          const r = addProfile(index, v);
          setIndex(r.index);
          if (app.session) setPendingSwitch(r.profile.id);
          else doSwitchTo(r.index, r.profile.id);
        }}
        onEdit={(v) => {
          const next = updateProfile(index, reader.id, v);
          setIndex(next);
          setApp({ ...app, learnerName: v.name });
          timeback.setLearner(learnerOf(next.profiles.find((p) => p.id === reader.id)!));
        }}
        askStartOver={!!START_OVER && START_OVER.toLowerCase() === reader.name.toLowerCase()}
        onStartOver={(id) => {
          // Drop any session in progress without reporting it, then start fresh.
          const r = startOver(index, id);
          tabSet(TAB_RUN, null);
          setIndex(r.index);
          setApp(r.app);
          setScreen({ kind: 'home' });
          if (START_OVER) history.replaceState(null, '', location.pathname);
        }}
        onDelete={(id) => {
          if (app.session) finishSession(app, Date.now(), 'early', timeback);
          const next = deleteProfile(index, id);
          tabSet(TAB_READER, null);
          tabSet(TAB_RUN, null);
          setIndex(next);
          setReaderId(undefined);
          setApp(emptyApp());
          setScreen({ kind: 'home' });
        }}
      />
      {screen.kind === 'home' && <Home app={app} onStart={start} onMap={() => setScreen({ kind: 'map', from: 'home' })} onSat={() => setScreen({ kind: 'sat' })} />}
      {screen.kind === 'sat' && <SatView key={readerId} app={app} onChange={update} onClose={() => setScreen({ kind: 'home' })} />}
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
      {pendingSwitch && (
        <div className="dialog-backdrop" role="presentation">
          <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="switch-title">
            <h2 id="switch-title">Stop reading and switch to {index.profiles.find((p) => p.id === pendingSwitch)?.name}?</h2>
            <p className="muted">{reader.name}’s reading so far is saved.</p>
            <div className="dialog-actions">
              <button className="secondary" onClick={() => doSwitch(pendingSwitch)}>
                Yes, switch
              </button>
              <button className="primary" autoFocus onClick={() => setPendingSwitch(undefined)}>
                Keep reading
              </button>
            </div>
          </div>
        </div>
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

  function doSwitchTo(ix: ProfileIndex, to: string) {
    const r = switchReader(ix, readerId ? { id: readerId, app } : undefined, to, timeback);
    tabSet(TAB_RUN, null);
    enter(r.index, to);
  }
}
