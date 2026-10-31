import { useEffect, useState } from 'react';
import { bank } from '../engine/items';
import { estimate, predict, standardP } from '../engine/model';
import { currentItem, type AppState } from '../engine/session';
import { dueReviews, statuses } from '../engine/srs';
import { NODE, NODES } from '../graph/graph';
import { toMermaid } from '../graph/layout';
import type { TimebackEvent } from '../timeback/adapter';
import { timeback } from '../timeback/mock';

// Developer view: what would be sent to TimeBack, and what the engine knows and
// plans. Hidden behind a small button so the student never sees it, and nothing
// here lets anyone pick what she practises.
interface Props {
  app: AppState;
  onReset: () => void;
  /** Dev shortcut: a 1-minute session, for checking the end of a session quickly. */
  onShortSession: () => void;
}

type Tab = 'events' | 'now' | 'skills' | 'remediation' | 'tools';

const download = (name: string, data: unknown) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};

export function DevPanel({ app, onReset, onShortSession }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('now');
  const [events, setEvents] = useState<TimebackEvent[]>([]);
  const [copied, setCopied] = useState(false);
  useEffect(() => timeback.subscribe(setEvents), []);
  const b = bank();
  const now = Date.now();
  const L = app.learner;

  return (
    <>
      <button className="dev-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        TimeBack (mock) · {events.length}
      </button>
      {open && (
        <aside className="dev-panel" aria-label="Developer panel">
          <div className="dev-head">
            <div className="dev-tabs" role="tablist">
              {(['now', 'skills', 'remediation', 'events', 'tools'] as Tab[]).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {tab === 'now' && <NowTab app={app} now={now} />}

          {tab === 'skills' && (
            <div className="dev-body">
              <p className="muted">Due reviews: {dueReviews(L.progress, now).join(', ') || 'none'}</p>
              <table className="dev-table">
                <thead>
                  <tr>
                    <th>node</th>
                    <th>state</th>
                    <th>θ</th>
                    <th>var</th>
                    <th>P std</th>
                    <th>due</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const st = statuses(L.progress, L.estimates, b, now);
                    return NODES.filter((n) => n.available && st[n.id] !== 'locked').map((n) => {
                      const e = estimate(L.estimates, n.id, now);
                      const p = L.progress[n.id];
                      return (
                        <tr key={n.id}>
                          <td>{n.id}</td>
                          <td>{st[n.id]}</td>
                          <td>{e.theta.toFixed(2)}</td>
                          <td>{e.variance.toFixed(2)}</td>
                          <td>{standardP(L.estimates, n.id, b.standardB.get(n.id)!, now).toFixed(2)}</td>
                          <td>{p?.due ? new Date(p.due).toLocaleString() : ''}</td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'remediation' && (
            <div className="dev-body">
              {L.remediation.episodes.length === 0 && <p className="muted">No open episodes.</p>}
              {L.remediation.episodes.map((e) => (
                <details key={e.id} open>
                  <summary>
                    <code>{e.node}</code> · {e.stage} · depth {e.depth} · {e.reason}
                  </summary>
                  <p>
                    Chosen: {e.weak.length ? e.weak.join(', ') : 'easier items on the node itself'} {e.done.length > 0 && `(done: ${e.done.join(', ')})`}
                  </p>
                  <table className="dev-table">
                    <thead>
                      <tr>
                        <th>skill</th>
                        <th>blame</th>
                        <th>share</th>
                        <th>P std</th>
                      </tr>
                    </thead>
                    <tbody>
                      {e.blameTable.map((r) => (
                        <tr key={r.node}>
                          <td>{r.node}</td>
                          <td>{r.blame}</td>
                          <td>{Math.round(r.share * 100)}%</td>
                          <td>{r.predicted}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              ))}
              <h4>Tagging suspects ({L.remediation.suspects.length})</h4>
              <ul>
                {L.remediation.suspects.map((s, i) => (
                  <li key={i}>
                    <code>{s.node}</code> failed again after {s.components.join(', ')} were fixed: items {s.items.join(', ')}
                  </li>
                ))}
              </ul>
              <button onClick={() => download('tagging-suspects.json', L.remediation.suspects)} disabled={!L.remediation.suspects.length}>
                Download suspects JSON
              </button>
            </div>
          )}

          {tab === 'events' && (
            <div className="dev-body">
              <p className="muted">Events a real TimeBack integration would send. Also appended to logs/timeback-events.jsonl while `npm run dev` runs.</p>
              <div className="dev-actions">
                <button onClick={() => download('timeback-events.json', events)} disabled={!events.length}>
                  Download JSON
                </button>
                <button onClick={() => timeback.clear()}>Clear</button>
              </div>
              <ol className="dev-events">
                {[...events].reverse().map((e, i) => (
                  <li key={events.length - i}>
                    <details open={i === 0 && e.type === 'ActivityEvent'}>
                      <summary>
                        <code>{e.type === 'ActivityEvent' ? 'ActivityEvent · Completed' : 'TimeSpentEvent'}</code> {e.activity.name} ·{' '}
                        {e.type === 'ActivityEvent'
                          ? `${e.metrics.xpEarned} XP, ${e.metrics.correctQuestions}/${e.metrics.totalQuestions}, mastered ${e.metrics.masteredUnits}`
                          : `${e.window.activeSeconds}s active, ${e.window.inactiveSeconds}s inactive`}
                      </summary>
                      <pre>{JSON.stringify(e, null, 2)}</pre>
                    </details>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {tab === 'tools' && (
            <div className="dev-body dev-actions">
              <button onClick={onShortSession}>Start a 1-minute session</button>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(toMermaid());
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? 'Copied!' : 'Copy graph as Mermaid'}
              </button>
              <button onClick={() => download('reading-bridge-state.json', app)}>Download learner state</button>
              <button
                onClick={() => {
                  if (confirm('Reset all progress and XP?')) onReset();
                }}
              >
                Reset progress
              </button>
            </div>
          )}
        </aside>
      )}
    </>
  );
}

function NowTab({ app, now }: { app: AppState; now: number }) {
  const b = bank();
  const s = app.session;
  if (!s?.block) return <p className="dev-body muted">No session running.</p>;
  const cur = currentItem(s, b);
  return (
    <div className="dev-body">
      <p>
        Run <code>{s.runId.slice(0, 8)}</code> · {s.answers.length} answered · focused {s.focusedSeconds}s of {s.minutes * 60}s
      </p>
      <h4>This passage ({s.block.passageId})</h4>
      <ol>
        {s.block.items.map((p, i) => {
          const item = b.byId.get(p.itemId)!;
          return (
            <li key={p.itemId} className={i === s.block!.index ? 'current' : ''}>
              <code>{item.target}</code> · {p.mode} · planned P {p.predicted.toFixed(2)} · now P {predict(app.learner.estimates, item, now).toFixed(2)} · b {item.b.toFixed(2)}
              <ul>
                {item.skills.map((t) => (
                  <li key={t.node}>
                    {t.role} <code>{t.node}</code> w {t.weight} b {t.b.toFixed(2)} ({NODE[t.node]?.name})
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {cur && (
        <p className="muted">
          Item id {cur.id} · origin {cur.origin}
        </p>
      )}
    </div>
  );
}
