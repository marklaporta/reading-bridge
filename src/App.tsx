import { useState } from 'react';
import type { LessonSpec } from './content/types';
import { currentLesson, emptyProgress, loadProgress, saveProgress, type Progress } from './engine/progress';
import { startRun, type LessonRun } from './engine/run';
import type { XpResult } from './engine/xp';
import { LessonView } from './components/LessonView';
import { ResultView } from './components/ResultView';
import { AllDone } from './components/AllDone';
import { DevPanel } from './components/DevPanel';

export interface RunOutcome {
  run: LessonRun;
  correct: number;
  xp: XpResult;
  masteredUnits: number;
  focusedSeconds: number;
}

type Screen = { kind: 'lesson'; run: LessonRun } | { kind: 'result'; outcome: RunOutcome } | { kind: 'done' };

// There is no lesson menu: she always lands in the lesson she should be doing.
function screenFor(progress: Progress, lesson = currentLesson(progress)): Screen {
  return lesson ? { kind: 'lesson', run: startRun(lesson, progress) } : { kind: 'done' };
}

export function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [screen, setScreen] = useState<Screen>(() => screenFor(progress));

  const update = (p: Progress) => {
    setProgress(p);
    saveProgress(p);
  };

  return (
    <>
      {screen.kind === 'lesson' && (
        <LessonView
          key={screen.run.runId}
          run={screen.run}
          progress={progress}
          onFinish={(outcome, next) => {
            update(next);
            setScreen({ kind: 'result', outcome });
          }}
        />
      )}
      {screen.kind === 'result' && (
        <ResultView
          outcome={screen.outcome}
          // After a miss she retries the same lesson (it may not be her current one if a
          // grown-up jumped to it); after a pass she goes on to her current lesson.
          onContinue={() =>
            setScreen(screen.outcome.xp.passed ? screenFor(progress) : screenFor(progress, screen.outcome.run.lesson))
          }
        />
      )}
      {screen.kind === 'done' && <AllDone progress={progress} />}
      <DevPanel
        progress={progress}
        onJump={(lesson: LessonSpec) => setScreen(screenFor(progress, lesson))}
        onReset={() => {
          const fresh = { ...emptyProgress(), learnerName: progress.learnerName };
          update(fresh);
          setScreen(screenFor(fresh));
        }}
      />
    </>
  );
}
