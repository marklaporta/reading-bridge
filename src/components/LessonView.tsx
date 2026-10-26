import { useEffect, useRef, useState } from 'react';
import type { RunOutcome } from '../App';
import { FocusTimer } from '../engine/focus';
import { lessonProgress, recordRun, type Progress } from '../engine/progress';
import type { LessonRun } from '../engine/run';
import { computeXp, RAPID_GUESS_MS } from '../engine/xp';
import type { Choice } from '../content/types';
import { timeback } from '../timeback/mock';

// Used when a lure has no hint of its own. Both point her back at the story.
function hintFor(choice: Choice) {
  if (choice.hint) return choice.hint;
  if (choice.lure === 'close') return 'Close! That feeling is a lot like the right one. Look at the highlighted sentence.';
  return 'Look at the highlighted sentence and try again.';
}

interface Props {
  run: LessonRun;
  progress: Progress;
  onFinish: (outcome: RunOutcome, next: Progress) => void;
}

export function LessonView({ run, progress, onFinish }: Props) {
  const activity = { id: run.lesson.id, name: run.lesson.name, runId: run.runId };
  const timer = useRef<FocusTimer | null>(null);
  const [index, setIndex] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [rapid, setRapid] = useState(0);
  const [rushed, setRushed] = useState(false);
  const shownAt = useRef(Date.now());

  useEffect(() => {
    const t = new FocusTimer(activity, timeback);
    timer.current = t;
    t.start();
    return () => {
      t.stop(); // leaving mid-lesson flushes time but records no completion
    };
  }, [run.runId]);

  const q = run.questions[index];
  // Dev-only hook so automated browser tests can answer correctly.
  if (import.meta.env.DEV) (window as unknown as { __answer?: number }).__answer = q.answer;
  const missed = wrongPicks.length > 0;

  const choose = (i: number) => {
    if (solved || wrongPicks.includes(i)) return;
    if (!missed && Date.now() - shownAt.current < RAPID_GUESS_MS) {
      setRapid((r) => r + 1);
      setRushed(true);
    }
    if (i === q.answer) {
      if (!missed) setCorrect((c) => c + 1);
      setSolved(true);
    } else {
      setWrongPicks((w) => [...w, i]);
    }
  };

  const next = () => {
    if (index + 1 < run.questions.length) {
      setIndex(index + 1);
      setWrongPicks([]);
      setSolved(false);
      setRushed(false);
      shownAt.current = Date.now();
      return;
    }
    const focusedSeconds = timer.current?.stop() ?? 0;
    const prev = lessonProgress(progress, run.lesson.id);
    const xp = computeXp({
      correct,
      total: run.questions.length,
      focusedSeconds,
      expectedXp: run.lesson.expectedXp,
      alreadyPaid: prev.xpPaid,
      firstAttempt: prev.attempts === 0,
      rapidGuesses: rapid,
    });
    const masteredUnits = xp.passed && !prev.passed ? 1 : 0;
    timeback.completed(activity, {
      xpEarned: xp.xp,
      totalQuestions: run.questions.length,
      correctQuestions: correct,
      masteredUnits,
    });
    const nextProgress = recordRun(progress, run.lesson.id, { passed: xp.passed, accuracy: xp.accuracy, xp: xp.xp });
    onFinish({ run, correct, xp, masteredUnits, focusedSeconds }, nextProgress);
  };

  return (
    <main className="lesson">
      <header className="lesson-head">
        <div className="lesson-title">
          <span className="step-id">
            {run.lesson.level}
            {run.lesson.step}
          </span>{' '}
          {run.lesson.name}
        </div>
        <ol className="dots" aria-label={`Question ${index + 1} of ${run.questions.length}`}>
          {run.questions.map((x, i) => (
            <li key={x.id} className={i < index ? 'done' : i === index ? 'now' : ''} />
          ))}
        </ol>
        <div className="xp-total" aria-label="Total XP">
          <span className="xp-number">{progress.totalXp}</span> XP
        </div>
      </header>

      <div className="split">
        <section className="passage" aria-label="Story">
          <h2 className="pane-label">Read</h2>
          <p className="passage-text">
            {q.sentences.map((s) => (
              <span key={s.id} className={missed && q.evidence.includes(s.id) ? 'evidence' : undefined}>
                {s.text}{' '}
              </span>
            ))}
          </p>
        </section>

        <section className="question" aria-label="Question">
          <h2 className="pane-label">
            Question {index + 1} of {run.questions.length}
            {q.reviewOf && <span className="badge">Review</span>}
          </h2>
          <p className="prompt">{q.prompt}</p>
          <div className="choices">
            {q.choices.map((c, i) => {
              const state = solved && i === q.answer ? 'right' : wrongPicks.includes(i) ? 'wrong' : '';
              return (
                <button
                  key={c.text}
                  className={`choice ${state}`}
                  onClick={() => choose(i)}
                  disabled={solved || wrongPicks.includes(i)}
                >
                  {c.text}
                </button>
              );
            })}
          </div>

          {missed && !solved && (
            <div className="feedback try" role="status">
              <strong>Not quite.</strong> {hintFor(q.choices[wrongPicks[wrongPicks.length - 1]])}
            </div>
          )}
          {solved && (
            <div className={`feedback ${missed ? 'try' : 'good'}`} role="status">
              <strong>{missed ? 'That’s it.' : 'Yes!'}</strong> {q.explanation}
            </div>
          )}
          {rushed && (
            <div className="feedback slow" role="status">
              That was very fast! Read the story first, then pick.
            </div>
          )}
          {solved && (
            <button className="primary" onClick={next} autoFocus>
              {index + 1 < run.questions.length ? 'Next' : 'Finish'}
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
