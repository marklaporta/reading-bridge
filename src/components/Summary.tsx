import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { BAND_INFO, friendlyName } from '../graph/graph';
import type { Summary as SummaryData } from '../engine/session';
import { PASS_MARK } from '../engine/xp';
import { Ring } from './Passage';

interface Props {
  summary: SummaryData;
  onDone: () => void;
  onMap: () => void;
}

function SkillList({ title, ids }: { title: string; ids: string[] }) {
  if (!ids.length) return null;
  return (
    <section className="skill-list">
      <h2>{title}</h2>
      <ul>
        {ids.map((id) => (
          <li key={id}>{friendlyName(id)}</li>
        ))}
      </ul>
    </section>
  );
}

export function Summary({ summary: s, onDone, onMap }: Props) {
  // The full celebration is for finishing the time she chose; stopping early gets a small one.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (s.completedTime) {
      confetti({ particleCount: 160, spread: 90, origin: { y: 0.6 } });
      setTimeout(() => confetti({ particleCount: 80, spread: 120, origin: { y: 0.5 } }), 400);
    } else confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 }, scalar: 0.8 });
  }, [s.runId]);

  const minutesRead = s.completedTime ? s.minutes : s.focusedMinutes;
  const x = s.xp;
  const pct = Math.round(x.accuracy * 100);
  const before = BAND_INFO[s.bandBefore];
  const after = BAND_INFO[s.bandAfter];
  return (
    <main className="summary">
      <div className="summary-card">
        <div className="summary-top">
          <Ring value={s.completedTime ? 1 : s.focusedMinutes / s.minutes} size={96} stroke={10} label={`${minutesRead} minutes read`} />
          <h1>{s.completedTime ? `${s.minutes} ${s.minutes === 1 ? 'minute' : 'minutes'} of reading done!` : `You read ${minutesRead} ${minutesRead === 1 ? 'minute' : 'minutes'} today!`}</h1>
        </div>

        <section className="xp-box" aria-label="XP">
          <p className="xp-big">
            <span className="xp-number">{x.xp}</span> XP
          </p>
          {x.reason ? (
            <p className="muted">{x.reason}</p>
          ) : (
            <ul className="xp-lines">
              <li>
                Questions right: {x.right}, XP from questions: {x.fromQuestions.toFixed(1)}
              </li>
              {x.speed > 0 && (
                <li>
                  Speed: {x.speed >= 1.1 ? `you worked ${x.speed.toFixed(1)}x faster than an average ${s.speedGrade} reader` : `about the pace of an average ${s.speedGrade} reader`}
                </li>
              )}
              {x.bonus > 0 && <li>Bonus for no misses: +{x.bonus.toFixed(1)}</li>}
              {x.capped && <li>Capped at 4 XP a minute of reading</li>}
            </ul>
          )}
        </section>

        <section className="accuracy" aria-label="Accuracy">
          <p>
            {x.answered} questions, {x.right} right the first time ({pct}%)
          </p>
          <div className="accuracy-bar" role="img" aria-label={`${pct}% right; 80% needed for XP`}>
            <span className="accuracy-fill" style={{ width: `${pct}%` }} />
            <span className="accuracy-mark" style={{ left: `${PASS_MARK * 100}%` }} title="80%" />
          </div>
          <p className="muted small">The line is 80%: the mark for XP.</p>
        </section>

        <SkillList title="New skills started" ids={s.started} />
        <SkillList title="Skills learned" ids={s.developed} />
        <SkillList title="Skills confirmed" ids={s.confirmed} />
        <SkillList title="Skills we went back to strengthen" ids={s.strengthened} />

        <section className="level" aria-label="Reading level">
          <h2>Reading level</h2>
          <div className="level-bar">
            {Object.entries(BAND_INFO).map(([band, info]) => (
              <span key={band} className={`level-step ${info.grade <= after.grade ? 'on' : ''} ${band === s.bandAfter ? 'now' : ''}`} title={info.gradeLabel} />
            ))}
          </div>
          <p>{before.grade === after.grade ? `Working at ${after.gradeLabel}` : `${before.gradeLabel} → ${after.gradeLabel}`}</p>
        </section>

        {s.dueTomorrow > 0 && (
          <p className="due-note">
            {s.dueTomorrow} {s.dueTomorrow === 1 ? 'skill is' : 'skills are'} due for a check tomorrow.
          </p>
        )}

        <div className="result-actions">
          <button className="primary" onClick={onDone} autoFocus>
            Done
          </button>
          <button className="secondary" onClick={onMap}>
            See it on your map
          </button>
        </div>
      </div>
    </main>
  );
}
