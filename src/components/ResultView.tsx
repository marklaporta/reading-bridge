import type { RunOutcome } from '../App';
import { LESSONS } from '../content/generator';
import type { LessonSpec } from '../content/types';
import { passCount } from '../engine/xp';

interface Props {
  outcome: RunOutcome;
  onHome: () => void;
  onStart: (l: LessonSpec) => void;
}

export function ResultView({ outcome, onHome, onStart }: Props) {
  const { run, correct, xp } = outcome;
  const total = run.questions.length;
  const heading = xp.passed
    ? 'Lesson passed!'
    : xp.rushed
      ? 'Slow down and read each story first.'
      : `Not yet. You need ${passCount(total)} of ${total}.`;
  const nextLesson = LESSONS[LESSONS.findIndex((l) => l.id === run.lesson.id) + 1];
  return (
    <main className="result">
      <div className={`result-card ${xp.passed ? 'pass' : 'retry'}`}>
        <p className="result-score">
          {correct} of {total}
        </p>
        <p className="result-pct">{Math.round(xp.accuracy * 100)}% right on the first try</p>
        <h1>{heading}</h1>
        <p className="result-xp">{xp.reason}</p>
        <div className="result-actions">
          {xp.passed && nextLesson && (
            <button className="primary" onClick={() => onStart(nextLesson)}>
              Next lesson
            </button>
          )}
          <button className={xp.passed ? 'secondary' : 'primary'} onClick={() => onStart(run.lesson)}>
            Try again with new stories
          </button>
          <button className="link" onClick={onHome}>
            All lessons
          </button>
        </div>
      </div>
    </main>
  );
}
