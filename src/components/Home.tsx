import { LESSONS } from '../content/generator';
import type { LessonSpec } from '../content/types';
import { isUnlocked, lessonProgress, type Progress } from '../engine/progress';

const LEVEL_TITLES: Record<number, string> = {
  1: 'Find the feeling',
  2: 'Pick the exact feeling',
  3: 'Words that mean the same',
  4: 'Two characters',
  5: 'Said or true?',
};

export function Home({ progress, onStart }: { progress: Progress; onStart: (l: LessonSpec) => void }) {
  const levels = [...new Set(LESSONS.map((l) => l.level))];
  return (
    <main className="home">
      <header className="home-head">
        <div>
          <h1>Reading Bridge</h1>
          <p className="muted">Hi {progress.learnerName}! Pick the next lesson.</p>
        </div>
        <div className="xp-total" aria-label="Total XP">
          <span className="xp-number">{progress.totalXp}</span> XP
        </div>
      </header>
      <ol className="levels">
        {levels.map((level) => (
          <li key={level} className="level">
            <h2>
              <span className="level-num">Level {level}</span> {LEVEL_TITLES[level]}
            </h2>
            <div className="steps">
              {LESSONS.filter((l) => l.level === level).map((l) => {
                const lp = lessonProgress(progress, l.id);
                const open = isUnlocked(progress, l.id);
                return (
                  <button
                    key={l.id}
                    className={`step ${lp.passed ? 'passed' : open ? 'ready' : 'locked'}`}
                    disabled={!open}
                    onClick={() => onStart(l)}
                  >
                    <span className="step-id">{l.level}{l.step}</span>
                    <span className="step-name">{l.name}</span>
                    <span className="step-status">
                      {lp.passed ? `Passed · best ${Math.round(lp.bestAccuracy * 100)}%` : open ? 'Ready' : 'Locked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
