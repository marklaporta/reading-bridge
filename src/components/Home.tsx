import { useState } from 'react';
import { canStartSat } from '../engine/sat';
import { DEFAULT_MINUTES, MINUTE_CHOICES, type AppState } from '../engine/session';

interface Props {
  app: AppState;
  onStart: (minutes: number) => void;
  onMap: () => void;
  onSat?: () => void;
}

export function Home({ app, onStart, onMap, onSat }: Props) {
  const [minutes, setMinutes] = useState(app.minutes ?? DEFAULT_MINUTES);
  return (
    <main className="home">
      <div className="home-card">
        <p className="home-hello">
          Hi {app.learnerName}! <span className="xp-total">· <span className="xp-number">{app.totalXp}</span> XP</span>
        </p>
        {app.lastAuto && (
          <p className="last-time" role="status">
            Last time you read {app.lastAuto.minutes} {app.lastAuto.minutes === 1 ? 'minute' : 'minutes'} and earned {app.lastAuto.xp} XP.
          </p>
        )}
        {app.satReadyAt !== undefined && <p className="badge" role="status">SAT ready · 27 of 27</p>}
        {onSat && canStartSat(app.learner) && <button className="secondary" onClick={onSat}>Final SAT check · 32 minutes</button>}
        {app.satResult && app.satReadyAt === undefined && <p className="muted">Last SAT check: {app.satResult.correct} of 27. Target: 27 of 27.</p>}
        <h1>How long do you want to read today?</h1>
        <div className="minute-choices" role="radiogroup" aria-label="Minutes">
          {MINUTE_CHOICES.map((m) => (
            <button key={m} role="radio" aria-checked={m === minutes} className={`minute ${m === minutes ? 'chosen' : ''}`} onClick={() => setMinutes(m)}>
              <span className="minute-n">{m}</span> min
            </button>
          ))}
        </div>
        <button className="primary start" autoFocus onClick={() => onStart(minutes)}>
          Start
        </button>
        <button className="link" onClick={onMap}>
          My skill map
        </button>
      </div>
    </main>
  );
}
