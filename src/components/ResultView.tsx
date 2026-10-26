import type { RunOutcome } from '../App';
import { LESSONS } from '../content/generator';
import { passCount } from '../engine/xp';

interface Props {
  outcome: RunOutcome;
  /** Go on to whatever she should do next: the next lesson after a pass, this one again otherwise. */
  onContinue: () => void;
}

export function ResultView({ outcome, onContinue }: Props) {
  const { run, correct, xp } = outcome;
  const total = run.questions.length;
  const isLast = run.lesson.id === LESSONS[LESSONS.length - 1].id;
  const heading = xp.passed
    ? 'Lesson passed!'
    : xp.rushed
      ? 'Slow down and read each story first.'
      : `Not yet. You need ${passCount(total)} of ${total}.`;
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
          <button className="primary" onClick={onContinue} autoFocus>
            {!xp.passed ? 'Try again with new stories' : isLast ? 'Finish' : 'Next lesson'}
          </button>
        </div>
      </div>
    </main>
  );
}
