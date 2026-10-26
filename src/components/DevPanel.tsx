import { useEffect, useState } from 'react';
import type { TimebackEvent } from '../timeback/adapter';
import { timeback } from '../timeback/mock';

// Developer view of what would be sent to TimeBack. Hidden behind a small button
// so the student never sees it.
export function DevPanel({ onReset }: { onReset: () => void }) {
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
