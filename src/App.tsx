import { useState } from 'react';
import type { LessonSpec } from './content/types';
import { loadProgress, saveProgress, type Progress } from './engine/progress';
import { startRun, type LessonRun } from './engine/run';
import type { XpResult } from './engine/xp';
import { Home } from './components/Home';
import { LessonView } from './components/LessonView';
import { ResultView } from './components/ResultView';
import { DevPanel } from './components/DevPanel';

export interface RunOutcome {
  run: LessonRun;
  correct: number;
  xp: XpResult;
  masteredUnits: number;
  focusedSeconds: number;
}

type Screen = { kind: 'home' } | { kind: 'lesson'; run: LessonRun } | { kind: 'result'; outcome: RunOutcome };

export function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [screen, setScreen] = useState<Screen>({ kind: 'home' });

  const update = (p: Progress) => {
    setProgress(p);
    saveProgress(p);
  };
  const begin = (lesson: LessonSpec) => setScreen({ kind: 'lesson', run: startRun(lesson, progress) });

  return (
    <>
      {screen.kind === 'home' && <Home progress={progress} onStart={begin} />}
      {screen.kind === 'lesson' && (
        <LessonView
          key={screen.run.runId}
          run={screen.run}
          progress={progress}
          onExit={() => setScreen({ kind: 'home' })}
          onFinish={(outcome, next) => {
            update(next);
            setScreen({ kind: 'result', outcome });
          }}
        />
      )}
      {screen.kind === 'result' && (
        <ResultView
          outcome={screen.outcome}
          onHome={() => setScreen({ kind: 'home' })}
          onStart={begin}
        />
      )}
      <DevPanel onReset={() => update({ ...loadProgress(), totalXp: 0, lessons: {} })} />
    </>
  );
}
