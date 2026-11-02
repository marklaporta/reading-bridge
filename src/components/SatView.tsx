import { useEffect, useRef, useState } from 'react';
import { bank } from '../engine/items';
import { clockText, SAT_SECONDS } from '../engine/pacing';
import { answerSatModule, expireSatModule, finishSatModule, startSatModule } from '../engine/sat';
import type { AppState } from '../engine/session';
import { Passage } from './Passage';

export function SatView({ app, onChange, onClose }: { app: AppState; onChange: (app: AppState) => void; onClose: () => void }) {
  const latest = useRef(app);
  latest.current = app;
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const m = app.satModule;
  const b = bank();
  const update = (next: AppState) => {
    latest.current = next;
    if (!next.satModule) setFinished(true);
    onChange(next);
  };
  useEffect(() => {
    if (!m) return;
    const check = () => {
      const time = Date.now();
      setNow(time);
      const next = expireSatModule(latest.current, time, b);
      if (next !== latest.current) update(next);
    };
    check();
    const id = setInterval(check, 250);
    return () => clearInterval(id);
  }, [m?.startedAt]);
  useEffect(() => { document.querySelector('.passage')?.scrollTo({ top: 0 }); }, [m?.answers.length]);

  if (!m && finished && app.satResult) {
    const r = app.satResult;
    return <main className="home"><div className="home-card">
      <h1>{r.passed ? 'SAT ready' : 'SAT check complete'}</h1>
      <p>{r.correct} of {r.total} correct · {clockText(r.seconds)} used</p>
      <p>{r.passed ? 'You answered all 27 questions correctly within 32 minutes.' : 'The target is 27 of 27. Your results will guide your spaced reviews.'}</p>
      <button className="primary" onClick={onClose}>Done</button>
    </div></main>;
  }
  if (!m) return <main className="home"><div className="home-card">
    <h1>Final SAT check</h1>
    <p>27 mixed reading and writing questions. 32 minutes. The target is 27 of 27.</p>
    <p>The clock keeps running if you leave this screen. Unanswered questions count as misses. Answers are final; results appear at the end.</p>
    <button className="primary" onClick={() => update(startSatModule(latest.current, Date.now()))}>Start 32-minute module</button>
    <button className="link" onClick={onClose}>Back</button>
  </div></main>;

  const item = b.byId.get(m.itemIds[m.answers.length]);
  if (!item) return <main className="home"><div className="home-card"><p>This question is no longer available.</p><button className="primary" onClick={() => update(finishSatModule(latest.current, Date.now()))}>Finish module</button></div></main>;
  const q = item.question;
  return <main className="lesson">
    <header className="lesson-head">
      <span>Final SAT check · {m.answers.length + 1} of 27</span>
      <span className="countdown" role="timer" aria-label="Module time remaining">{clockText(Math.min(SAT_SECONDS, (m.deadline - now) / 1000))} left</span>
      <button className="done-for-now" onClick={() => setConfirmEnd(true)}>Finish early</button>
    </header>
    <div className="split">
      <section className="passage" aria-label="Passage"><h2 className="pane-label">Read</h2><Passage q={q} highlight={[]} /></section>
      <section className="question" aria-label="Question">
        <h2 className="pane-label">Question</h2><p className="prompt">{q.prompt}</p>
        <div className="choices" role="group" aria-label="Choose an answer">
          {q.choices.map((c, i) => <button className="choice" key={`${item.id}-${i}`} onClick={() => {
            // Ignore a second click from the question that just left the screen.
            if (latest.current.satModule?.answers.length === m.answers.length) update(answerSatModule(latest.current, i, Date.now()));
          }}>{c.text}</button>)}
        </div>
      </section>
    </div>
    {confirmEnd && <div className="dialog-backdrop"><div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="sat-end-title">
      <h2 id="sat-end-title">Finish this module?</h2><p>Unanswered questions will count as misses.</p>
      <div className="dialog-actions"><button className="secondary" onClick={() => update(finishSatModule(latest.current, Date.now()))}>Finish</button><button className="primary" autoFocus onClick={() => setConfirmEnd(false)}>Keep going</button></div>
    </div></div>}
  </main>;
}
