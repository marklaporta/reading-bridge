import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SessionView } from '../src/components/SessionView';
import { bank, type Item } from '../src/engine/items';
import { itemTimeLimit } from '../src/engine/pacing';
import { beginTimedItem, emptyApp, expireItem, finishSession, onOpen, pick, RESUME_WINDOW_MS, startSession } from '../src/engine/session';

const b = bank();
const now = Date.UTC(2026, 10, 1);
const timed = b.items.filter((i) => /^strategy\.on-the-clock@T[67]$/.test(i.target));
function setup(item: Item) {
  const app = startSession(emptyApp(), 15, now, b);
  return { ...app, session: { ...app.session!, tip: undefined, block: { passageId: item.passageId, items: [{ itemId: item.id, mode: 'new' as const, predicted: 0.8 }], index: 0, wrongPicks: [], solved: false } } };
}

describe('on-the-clock deadlines', () => {
  it('times only T6/T7 on-the-clock items and adjusts the SAT pace for passage length', () => {
    expect(timed.length).toBeGreaterThan(20);
    for (const item of b.items) expect(itemTimeLimit(item) !== undefined).toBe(timed.includes(item));
    const withWords = (n: number) => ({ ...timed[0], question: { ...timed[0].question, sentences: [{ id: 's1', text: Array(n).fill('word').join(' ') }] } });
    expect(itemTimeLimit(withWords(120))).toBe(71);
    expect(itemTimeLimit(withWords(220))).toBe(91);
    expect(itemTimeLimit(withWords(1000))).toBe(180);
  });

  it.each(['T6', 'T7'])('persists the deadline and records a single timeout miss in %s', (band) => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(now);
      const item = timed.find((i) => i.band === band)!;
      const original = setup(item);
      expect(beginTimedItem({ ...original, session: { ...original.session, tip: item.target } }, now, b).session?.block?.deadline).toBeUndefined();
      let app = beginTimedItem(original, now, b);
      const deadline = app.session!.block!.deadline!;
      expect(beginTimedItem(app, now + 5000, b)).toBe(app);
      expect(expireItem(app, deadline - 1, b)).toBe(app);
      app = JSON.parse(JSON.stringify(app));
      vi.setSystemTime(deadline);
      app = expireItem(app, Date.now(), b);
      expect(app.session!.answers).toHaveLength(1);
      expect(app.session!.answers[0]).toMatchObject({ correct: false, timedOut: true, valid: true });
      expect(app.learner.progress[item.target].recentTarget).toEqual([false]);
      expect(app.session!.block).toMatchObject({ solved: true, timedOut: true });
      expect(expireItem(app, deadline + 1000, b)).toBe(app);
      expect(pick(app, item.question.answer, 100000, deadline + 1000, b).app).toBe(app);
      vi.stubGlobal('window', {});
      const html = renderToStaticMarkup(<SessionView app={app} onChange={() => {}} onEnd={() => {}} />);
      expect(html).toContain('role="timer"');
      expect(html).toContain('Time’s up. This counts as a miss.');
      expect(html).toContain('Next');
    } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
  });

  it('records elapsed deadlines on reload and exit without extending the session resume window', () => {
    const item = timed[0];
    const app = beginTimedItem(setup(item), now, b);
    const deadline = app.session!.block!.deadline!;
    const adapter = { timeSpent: vi.fn(), completed: vi.fn() };
    const resumed = onOpen(app, deadline + 1, true, adapter, b);
    expect(resumed.resumed).toBe(true);
    expect(resumed.app.session!.answers[0]).toMatchObject({ correct: false, timedOut: true });
    const left = onOpen(app, now + RESUME_WINDOW_MS + 1, true, adapter, b);
    expect(left.resumed).toBe(false);
    expect(left.app.session).toBeUndefined();
    expect(left.app.learner.progress[item.target].recentTarget).toEqual([false]);
    const ended = finishSession(app, deadline + 1, 'early', adapter, b);
    expect(ended.app.session).toBeUndefined();
    expect(ended.app.learner.progress[item.target].recentTarget).toEqual([false]);
  });

  it('scores a late click as a miss and leaves completed answers and untimed items alone', () => {
    const item = timed[0];
    const app = beginTimedItem(setup(item), now, b);
    const deadline = app.session!.block!.deadline!;
    expect(pick(app, item.question.answer, deadline - now, deadline, b).app.session!.answers[0].correct).toBe(false);
    const correct = pick(app, item.question.answer, deadline - now - 1, deadline - 1, b).app;
    expect(correct.session!.answers[0].correct).toBe(true);
    expect(expireItem(correct, deadline + 1, b)).toBe(correct);
    const ordinary = b.items.find((i) => i.band === 'T7' && !timed.includes(i))!;
    const untimed = setup(ordinary);
    expect(beginTimedItem(untimed, now, b)).toBe(untimed);
    expect(expireItem(untimed, now + 1e9, b)).toBe(untimed);
    expect(pick(untimed, ordinary.question.answer, 1e6, now + 1e6, b).right).toBe(true);
  });
});
