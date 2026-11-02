import { useEffect, useRef, useState } from 'react';
import { FocusTimer } from '../engine/focus';
import { bank } from '../engine/items';
import { clockText, itemTimeLimit } from '../engine/pacing';
import { advance, activityRef, beginTimedItem, expireItem, currentExpected, currentItem, dismissTip, nudgeNow, pick, RESUME_WINDOW_MS, tick, type AppState } from '../engine/session';
import { friendlyName, NODE } from '../graph/graph';
import { timeback } from '../timeback/mock';
import { hintFor, Passage, Ring } from './Passage';
import { QuestionChoices } from './QuestionChoices';
import { TOPICS } from '../content/topics';

const AUTO_NEXT_MS = 1100;

interface Props {
  app: AppState;
  onChange: (app: AppState) => void;
  /** Time is up, she stopped early, or the session was left too long. */
  onEnd: (app: AppState, reason: 'time' | 'early' | 'auto') => void;
}

export function SessionView({ app, onChange, onEnd }: Props) {
  const s = app.session!;
  const b = bank();
  const topic = app.learner.topicRun.topic ? TOPICS[app.learner.topicRun.topic] : undefined;
  const item = currentItem(s, b);
  const block = s.block;
  const latest = useRef(app);
  latest.current = app;
  const [clockNow, setClockNow] = useState(Date.now());
  const [focused, setFocused] = useState(s.focusedSeconds);
  const [confirmStop, setConfirmStop] = useState(false);
  const [gain, setGain] = useState<{ xp: number; key: number } | null>(null);
  const [rushed, setRushed] = useState(false);
  const shownAt = useRef(Date.now());
  // Reading time for the rapid-guess check counts from when the passage first appeared.
  const passageAt = useRef(Date.now());
  const timer = useRef<FocusTimer | null>(null);
  const sessionXp = s.answers.reduce((t, a) => t + (a.correct && !a.rapid ? a.expectedSeconds / 60 : 0), 0);

  // One focus timer per session; it saves focused time with every 15-second heartbeat.
  useEffect(() => {
    const t = new FocusTimer(activityRef(s), timeback, {
      initialSeconds: s.focusedSeconds,
      onSecond: (sec, active) => {
        setFocused(sec);
        if (active && sec % 15 === 0) onChange(tick(latest.current, sec, Date.now()));
      },
    });
    timer.current = t;
    t.start();
    const onHide = () => {
      onChange(tick(latest.current, t.focusedSeconds, latest.current.session?.lastActiveAt ?? Date.now()));
      t.flushNow();
      timeback.flushOnExit(activityRef(latest.current.session ?? s));
    };
    // Back after more than 30 minutes away: that session is over.
    const onVisible = () => {
      const cur = latest.current.session;
      if (document.visibilityState === 'visible' && cur && Date.now() - cur.lastActiveAt > RESUME_WINDOW_MS) onEnd(tick(latest.current, t.stop(), cur.lastActiveAt), 'auto');
      if (document.visibilityState === 'hidden') onHide();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVisible);
      t.stop();
    };
  }, [s.runId]);

  // A new passage starts at the top of the pane.
  useEffect(() => {
    document.querySelector('.passage')?.scrollTo({ top: 0 });
  }, [block?.passageId]);

  useEffect(() => {
    passageAt.current = Date.now();
  }, [block?.passageId, s.tip]);

  useEffect(() => {
    shownAt.current = Date.now();
    setRushed(false);
  }, [block?.passageId, block?.index, s.tip]);

  useEffect(() => {
    if (!item || itemTimeLimit(item) === undefined || s.tip || block?.solved || s.answers.some((a) => a.itemId === item.id)) return;
    const check = () => {
      const now = Date.now();
      setClockNow(now);
      const armed = beginTimedItem(latest.current, now, b);
      const next = expireItem(armed, now, b);
      if (next !== latest.current) {
        latest.current = next;
        onChange(next);
      }
    };
    check();
    const id = setInterval(check, 250);
    return () => clearInterval(id);
  }, [item?.id, s.tip, block?.solved, s.answers.length]);

  const missed = !!block?.timedOut || (block?.wrongPicks.length ?? 0) > 0;
  useEffect(() => {
    if (missed) document.querySelector('.passage .evidence')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [missed]);

  const next = () => {
    const now = Date.now();
    const withTime = tick(latest.current, timer.current?.focusedSeconds ?? focused, now);
    const r = advance(withTime, now, b);
    if (r.done) onEnd(tick(r.app, timer.current?.stop() ?? focused, now), 'time');
    else onChange(r.app);
  };

  // A right first answer moves on by itself; after a miss she reads why and clicks Next.
  useEffect(() => {
    if (!block?.solved || missed) return;
    const t = setTimeout(next, AUTO_NEXT_MS);
    return () => clearTimeout(t);
  }, [block?.solved, block?.index, block?.passageId]);

  if (!item || !block) return null;
  const q = item.question;
  // Dev-only hook so automated browser tests can answer correctly.
  if (import.meta.env.DEV) Object.assign(window as object, { __answer: q.answer, __expected: currentExpected(s, b) });

  const choose = (i: number | number[]) => {
    const now = Date.now();
    const ms = now - shownAt.current;
    const withTime = tick(latest.current, timer.current?.focusedSeconds ?? focused, now);
    const firstPick = !missed && !s.answers.some((a) => a.itemId === item.id);
    const r = pick(withTime, i, ms, now, b, now - passageAt.current);
    if (firstPick && nudgeNow(r.app.session)) setRushed(true);
    if (r.xp > 0) setGain({ xp: r.xp, key: now });
    onChange(r.app);
  };

  const minutesLeft = Math.max(0, Math.ceil((s.minutes * 60 - focused) / 60));
  const sameStory = block.index > 0;

  return (
    <main className="lesson">
      <header className="lesson-head">
        <div className="lesson-title">
          <span className="step-id">{NODE[item.target]?.name}</span>
          {currentPlannedMode(app) === 'review' && <span className="badge">Review</span>}
        </div>
        <div className="session-meters">
          {itemTimeLimit(item) !== undefined && !s.tip && (
            <span className="countdown" role="timer" aria-label="Time left for this question">
              {clockText(block.timedOut ? 0 : block.deadline === undefined ? itemTimeLimit(item)! : (block.deadline - clockNow) / 1000)} left
            </span>
          )}
          <span className="xp-live" aria-label="XP this session">
            <span className="xp-number">{Math.round(sessionXp)}</span> XP
            {gain && (
              <span key={gain.key} className="xp-gain" aria-hidden="true">
                +{gain.xp < 1 ? gain.xp.toFixed(1) : Math.round(gain.xp)}
              </span>
            )}
          </span>
          <span className="timer" title={`${minutesLeft} min left`}>
            <Ring value={focused / (s.minutes * 60)} label={`${Math.floor(focused / 60)} of ${s.minutes} minutes read`} />
          </span>
          <button className="done-for-now" onClick={() => setConfirmStop(true)}>
            I’m done for now
          </button>
        </div>
      </header>
      {topic && <p className="topic-run">This week: {topic.label} — {topic.words.join(', ')}</p>}

      {s.tip ? (
        <div className="tip">
          <div className="tip-card">
            <p className="pane-label">New skill · {friendlyName(s.tip)}</p>
            <p className="tip-text">{NODE[s.tip].tip}</p>
            <button className="primary" autoFocus onClick={() => onChange(dismissTip(app))}>
              Got it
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
            <h2 className="pane-label">Question</h2>
            <p className="prompt">{q.prompt}</p>
            <QuestionChoices key={item.id} q={q} solved={block.solved} wrongPicks={block.wrongPicks} checkedPicks={block.checkedPicks} onCheck={choose} />
            {missed && !block.solved && (
              <div className="feedback try" role="status">
                <strong>Not quite.</strong> {hintFor(q.choices[block.wrongPicks[block.wrongPicks.length - 1]], q)}
              </div>
            )}
            {block.solved && (
              <div className={`feedback ${missed ? 'try' : 'good'}`} role="status">
                <strong>{block.timedOut ? 'Time’s up. This counts as a miss.' : missed ? 'That’s it.' : 'Yes!'}</strong> {q.explanation}
              </div>
            )}
            {rushed && (
              <div className="feedback slow" role="status">
                Take your time: read the story, then choose.
              </div>
            )}
            {block.solved && missed && (
              <button className="primary" onClick={next} autoFocus>
                Next
              </button>
            )}
          </section>
        </div>
      )}

      {confirmStop && (
        <div className="dialog-backdrop" role="presentation">
          <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="stop-title">
            <h2 id="stop-title">Stop reading for today?</h2>
            <div className="dialog-actions">
              <button className="secondary" onClick={() => onEnd(tick(latest.current, timer.current?.stop() ?? focused, Date.now()), 'early')}>
                Yes
              </button>
              <button className="primary" autoFocus onClick={() => setConfirmStop(false)}>
                Keep reading
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function currentPlannedMode(app: AppState) {
  const blk = app.session?.block;
  return blk?.items[blk.index]?.mode;
}
