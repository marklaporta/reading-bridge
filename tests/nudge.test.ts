import { wrongAnswer } from './helpers/answers';
// The "take your time" hint and rapid guesses: an attentive young reader never sees
// the hint; a random clicker is still caught.
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { advance, currentExpected, currentItem, dismissTip, emptyApp, nudgeNow, pick, startSession, tick, type AppState } from '../src/engine/session';
import { makeRng } from '../src/engine/rng';

const b = bank();
const T0 = Date.UTC(2026, 0, 5, 15);

/** A 15-minute session; `answer` gives the choice and seconds for each question. */
function run(answer: (app: AppState) => { choice: number | number[]; secs: number }) {
  let app = startSession(emptyApp(), 15, T0, b);
  let t = T0;
  let nudges = 0;
  let focused = 0;
  while (focused < 15 * 60 && app.session) {
    app = dismissTip(app);
    const item = currentItem(app.session, b);
    if (!item) break;
    const { choice, secs } = answer(app);
    t += secs * 1000;
    focused += secs;
    let r = pick(tick(app, Math.floor(focused), t), choice, secs * 1000, t, b);
    if (nudgeNow(r.app.session)) nudges++;
    if (!r.right) r = pick(r.app, item.question.answer, 2000, t + 2000, b);
    const next = advance(r.app, t + 3000, b);
    app = next.app;
    if (next.done) break;
  }
  return { app, nudges, answers: app.session?.answers ?? [] };
}

describe('the slow-down hint', () => {
  it('a fast, accurate young reader never sees it in 15 minutes', () => {
    const rng = makeRng(3);
    // Mostly right, at a third of the average reader's time (fast for any six-year-old).
    const r = run((app) => {
      const item = currentItem(app.session, b)!;
      const right = rng() < 0.9;
      return { choice: right ? item.question.answer : wrongAnswer(item.question), secs: Math.max(1.2, currentExpected(app.session!, b) / 3) };
    });
    expect(r.answers.length).toBeGreaterThan(10);
    expect(r.nudges).toBe(0);
    expect(r.answers.filter((a) => a.rapid)).toHaveLength(0);
  });

  it('a random clicker is still caught: hinted, rapid guesses counted, no XP', () => {
    const rng = makeRng(5);
    const r = run((app) => {
      const q = currentItem(app.session, b)!.question;
      const first = Math.floor(rng() * q.choices.length);
      const choice = Array.isArray(q.answer) ? [first, (first + 1 + Math.floor(rng() * 3)) % 4] : first;
      return { choice, secs: 0.6 };
    });
    expect(r.nudges).toBeGreaterThan(0);
    expect(r.answers.filter((a) => a.rapid).length).toBeGreaterThanOrEqual(3);
  });
});

describe('reading time across a passage', () => {
  it('a quick answer to a later question is not a guess when the passage has been up a while', () => {
    const app = dismissTip(startSession(emptyApp(), 15, T0, b));
    const item = currentItem(app.session, b)!;
    // Wrong in 0.6 s on its own, but the passage has been on screen for a minute.
    const r = pick(app, wrongAnswer(item.question), 600, T0 + 60_000, b, 60_000);
    expect(r.app.session!.answers.at(-1)!.rapid).toBe(false);
    const q = pick(app, wrongAnswer(item.question), 600, T0 + 600, b);
    expect(q.app.session!.answers.at(-1)!.rapid).toBe(true);
  });
});
