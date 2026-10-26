import { useEffect, useRef, useState } from 'react';
import type { RunOutcome } from '../App';
import { FocusTimer } from '../engine/focus';
import { lessonProgress, recordRun, type Progress } from '../engine/progress';
import { storyText, type LessonRun, type RunQuestion } from '../engine/run';
import { computeXp, rapidGuessMs } from '../engine/xp';
import type { Choice, LureType } from '../content/types';
import { timeback } from '../timeback/mock';
import { levelInfo, stepLabel } from '../content/generator';

// Used when a lure has no hint of its own. All of them point her back at the story.
const LURE_HINTS: Partial<Record<LureType, string>> = {
  close: 'Close! That feeling is a lot like the right one. Look at the highlighted sentence.',
  'word-match': "That is in the passage, but it doesn't answer the question.",
  plausible: "Look again. The highlighted part doesn't say that.",
  'too-narrow': "That's only one part. Pick the one that fits the whole story.",
  'thinks-inferred': 'Look again: those words are in the story.',
  'thinks-stated': 'Look for those words. Are they really in the story, or did we figure it out?',
  literal: "That's what the words say, but not what they mean here. Read the next sentence.",
};

function hintFor(choice: Choice) {
  return choice.hint ?? (choice.lure && LURE_HINTS[choice.lure]) ?? 'Look at the highlighted sentence and try again.';
}

// She only has to read the story again when it changed since the last question.
function wordsToRead(q: RunQuestion, sameStory: boolean) {
  return (sameStory ? q.prompt : `${storyText(q)} ${q.prompt}`).split(/\s+/).length;
}

const AUTO_NEXT_MS = 1100;

/** Sentence text with **bold** words. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;
}

/** The passage pane: a plain story, a fact passage with heading and picture, or two texts. */
function Passage({ q, highlight }: { q: RunQuestion; highlight: string[] }) {
  const mark = (id: string) => (highlight.includes(id) ? 'evidence' : undefined);
  const sections = q.sections ?? [{ sentenceIds: q.sentences.map((x) => x.id) }];
  const body = q.sentences.filter((x) => !x.role).length;
  return (
    <div className={`passage-body${sections.length > 1 ? ' two' : ''}`}>
      {sections.map((section, n) => {
        const parts = section.sentenceIds.map((id) => q.sentences.find((x) => x.id === id)!);
        const heading = parts.find((x) => x.role === 'heading');
        const caption = parts.find((x) => x.role === 'caption');
        return (
          <div key={n} className="passage-section">
            {section.title && <p className="text-title">{section.title}</p>}
            {heading && <h3 className={`passage-heading ${mark(heading.id) ?? ''}`}>{heading.text}</h3>}
            {section.picture && (
              <figure className="picture">
                <span className="picture-art" aria-hidden="true">{section.picture}</span>
                {caption && <figcaption className={mark(caption.id)}>{caption.text}</figcaption>}
              </figure>
            )}
            {(section.paragraphs ?? [parts.filter((x) => !x.role).map((x) => x.id)]).map((ids, p) => (
              <p
                key={p}
                className={`passage-text${body > 3 || sections.length > 1 ? ' long' : ''}${section.paragraphs ? ' paragraph' : ''}`}
              >
                {section.numbered && <span className="paragraph-number">{p + 1}</span>}
                {ids.map((id) => q.sentences.find((x) => x.id === id)!).map((x) => (
                  <span key={x.id} className={mark(x.id)}>
                    <Rich text={x.text} />{' '}
                  </span>
                ))}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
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
  const [started, setStarted] = useState(false);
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

  // A new story starts at the top of the passage pane.
  const story = storyText(q);
  useEffect(() => {
    document.querySelector('.passage')?.scrollTo({ top: 0 });
  }, [story]);

  // After a miss, bring the highlighted sentence into view in a long passage.
  useEffect(() => {
    if (wrongPicks.length === 1) document.querySelector('.passage .evidence')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [wrongPicks.length]);

  // A right first answer moves on by itself; after a miss she reads why and clicks Next.
  useEffect(() => {
    if (!solved || wrongPicks.length > 0) return;
    const t = setTimeout(next, AUTO_NEXT_MS);
    return () => clearTimeout(t);
  }, [solved]);
  // Dev-only hook so automated browser tests can answer correctly.
  if (import.meta.env.DEV) (window as unknown as { __answer?: number }).__answer = q.answer;
  const missed = wrongPicks.length > 0;
  const sameStory = index > 0 && storyText(run.questions[index - 1]) === storyText(q);

  const choose = (i: number) => {
    if (solved || wrongPicks.includes(i)) return;
    if (!missed && Date.now() - shownAt.current < rapidGuessMs(wordsToRead(q, sameStory))) {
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
          <span className="step-id">{stepLabel(run.lesson)}</span>{' '}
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

      {!started ? (
        <div className="tip">
          <div className="tip-card">
            <p className="pane-label">Level {run.lesson.level} · {levelInfo(run.lesson.level).title}</p>
            <p className="tip-text">{run.lesson.tip}</p>
            <button
              className="primary"
              autoFocus
              onClick={() => {
                setStarted(true);
                shownAt.current = Date.now();
              }}
            >
              Start
            </button>
          </div>
        </div>
      ) : (
        <div className="split">
          <section className="passage" aria-label="Story">
            <h2 className="pane-label">{sameStory ? 'Same passage' : 'Read'}</h2>
            <Passage q={q} highlight={missed ? q.evidence : []} />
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
      )}
    </main>
  );
}
