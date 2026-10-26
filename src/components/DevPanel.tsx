import { useEffect, useState } from 'react';
import { LESSONS, stepLabel } from '../content/generator';
import type { LessonSpec } from '../content/types';
import { isUnlocked, lessonProgress, type Progress } from '../engine/progress';
import type { TimebackEvent } from '../timeback/adapter';
import { timeback } from '../timeback/mock';

// Developer view of what would be sent to TimeBack, plus a lesson picker for
// grown-ups (the student never picks lessons). Hidden behind a small button
// so the student never sees it.
interface Props {
  progress: Progress;
  onJump: (lesson: LessonSpec) => void;
  onReset: () => void;
}

export function DevPanel({ progress, onJump, onReset }: Props) {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState<TimebackEvent[]>([]);
  useEffect(() => timeback.subscribe(setEvents), []);

  const download = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'timeback-events.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <button className="dev-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        TimeBack (mock) · {events.length}
      </button>
      {open && (
        <aside className="dev-panel" aria-label="TimeBack events">
          <div className="dev-head">
            <strong>Events a real TimeBack integration would send</strong>
            <span className="muted">Also appended to logs/timeback-events.jsonl while `npm run dev` runs.</span>
            <div className="dev-actions">
              <select
                aria-label="Jump to lesson"
                value=""
                onChange={(e) => {
                  const lesson = LESSONS.find((l) => l.id === e.target.value);
                  if (lesson) {
                    onJump(lesson);
                    setOpen(false);
                  }
                }}
              >
                <option value="">Jump to lesson…</option>
                {LESSONS.map((l) => {
                  const lp = lessonProgress(progress, l.id);
                  const status = lp.passed ? 'passed' : isUnlocked(progress, l.id) ? 'current' : 'locked';
                  return (
                    <option key={l.id} value={l.id}>
                      {stepLabel(l)} · {l.name} ({status})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="dev-actions">
              <button onClick={download} disabled={!events.length}>Download JSON</button>
              <button onClick={() => timeback.clear()}>Clear</button>
              <button
                onClick={() => {
                  if (confirm('Reset all lesson progress and XP?')) onReset();
                }}
              >
                Reset progress
              </button>
            </div>
          </div>
          <ol className="dev-events">
            {[...events].reverse().map((e, i) => (
              <li key={events.length - i}>
                <details open={i === 0 && e.type === 'ActivityEvent'}>
                  <summary>
                    <code>{e.type === 'ActivityEvent' ? 'ActivityEvent · Completed' : 'TimeSpentEvent'}</code>{' '}
                    {e.activity.id} ·{' '}
                    {e.type === 'ActivityEvent'
                      ? `${e.metrics.xpEarned} XP, ${e.metrics.correctQuestions}/${e.metrics.totalQuestions}, mastered ${e.metrics.masteredUnits}`
                      : `${e.window.activeSeconds}s active, ${e.window.inactiveSeconds}s inactive`}
                  </summary>
                  <pre>{JSON.stringify(e, null, 2)}</pre>
                </details>
              </li>
            ))}
          </ol>
        </aside>
      )}
    </>
  );
}
