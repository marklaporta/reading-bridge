import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Home } from '../src/components/Home';
import { SatView } from '../src/components/SatView';
import { bank } from '../src/engine/items';
import { SAT_SECONDS } from '../src/engine/pacing';
import { answerSatModule, canStartSat, drawSatModule, expireSatModule, finishSatModule, SAT_MIX, satDomain, startSatModule } from '../src/engine/sat';
import { emptyApp, startSession } from '../src/engine/session';
import { DAY, type NodeProgress } from '../src/engine/srs';
import { loadState, saveState, type KV } from '../src/engine/store';

const b = bank();
const now = Date.UTC(2026, 10, 1);
function ready(status: 'reviewing' | 'confirmed' = 'confirmed') {
  const app = emptyApp();
  for (const [id, items] of b.byTarget) {
    if (!id.endsWith('@T7')) continue;
    const p: NodeProgress = {
      status, firstSeenAt: now - 20 * DAY, lastPracticed: now - 7 * DAY,
      correct: 5, passages: ['a', 'b'], attemptsTarget: 5, seenTarget: 10, seenComponent: 0,
      intervalDays: 16, due: now + 9 * DAY, lastReviewAt: now - 7 * DAY, passedGaps: [1, 7],
      consecutiveMisses: 0, implicitCredit: 0, speed: 1, developedAt: now - 20 * DAY,
      record: [true, true, true, true, true],
      hardRecord: items.filter((i) => i.tier === 'hard').slice(0, 2).map((i) => ({ itemId: i.id, correct: true, spaced: true })),
    };
    app.learner.progress[id] = p;
  }
  return app;
}
const mixOf = (ids: string[]) => Object.fromEntries(Object.keys(SAT_MIX).map((d) => [d, ids.filter((id) => satDomain(b.byId.get(id)!) === d).length]));
const current = (app: ReturnType<typeof ready>) => b.byId.get(app.satModule!.itemIds[app.satModule!.answers.length])!;
const wrong = (app: ReturnType<typeof ready>) => current(app).question.choices.findIndex((c) => c.lure);

describe('final timed SAT module', () => {
  it('requires every T7 skill with content confirmed; developed-only fixtures opt in explicitly', () => {
    const app = ready();
    expect(canStartSat(app.learner, b)).toBe(true);
    expect(canStartSat(emptyApp().learner, b)).toBe(false);
    const developed = ready('reviewing');
    expect(canStartSat(developed.learner, b)).toBe(false);
    expect(canStartSat(developed.learner, b, true)).toBe(true);
    developed.learner.progress['details.key-details@T7'].status = 'confirmed';
    expect(canStartSat(developed.learner, b, true)).toBe(false);
    delete app.learner.progress['strategy.on-the-clock@T7'];
    expect(canStartSat(app.learner, b)).toBe(false);
    expect(startSatModule(app, now, b)).toBe(app);
  });

  it('draws 27 unique medium/hard items in the SAT domain mix, reproducibly across seeds', () => {
    const app = ready();
    for (const seed of [1, 2, 3, 100, 9876]) {
      const ids = drawSatModule(b, app.learner, seed)!;
      expect(ids).toHaveLength(27);
      expect(new Set(ids).size).toBe(27);
      expect(new Set(ids.map((id) => b.passages.get(b.byId.get(id)!.passageId)!.originalId)).size).toBe(27);
      expect(mixOf(ids)).toEqual(SAT_MIX);
      expect(ids.every((id) => ['medium', 'hard'].includes(b.byId.get(id)!.tier!))).toBe(true);
      expect(drawSatModule(b, app.learner, seed)).toEqual(ids);
    }
    expect(drawSatModule(b, app.learner, 1)).not.toEqual(drawSatModule(b, app.learner, 2));
  });

  it('adapts the second half after 11/13 right while retaining the domain mix and unique questions', () => {
    const run = (right: number) => {
      let app = startSatModule(ready(), now, b, 12);
      const original = app.satModule!.itemIds;
      for (let i = 0; i < 13; i++) app = answerSatModule(app, i < right ? current(app).question.answer : wrong(app), now + (i + 1) * 60_000, b);
      return { app, original };
    };
    const strong = run(11);
    const weak = run(10);
    const m = strong.app.satModule!;
    expect(m.harderSecondHalf).toBe(true);
    expect(weak.app.satModule!.harderSecondHalf).toBe(false);
    expect(weak.app.satModule!.itemIds).toEqual(weak.original);
    expect(m.itemIds.slice(0, 13)).toEqual(strong.original.slice(0, 13));
    const hardCount = (ids: string[]) => ids.filter((id) => b.byId.get(id)?.tier === 'hard').length;
    expect(hardCount(m.itemIds.slice(13))).toBeGreaterThan(hardCount(weak.app.satModule!.itemIds.slice(13)));
    expect(mixOf(m.itemIds)).toEqual(SAT_MIX);
    expect(new Set(m.itemIds).size).toBe(27);
  });

  it('applies a pass as an early review, without changing acquisition, estimates, XP or remediation', () => {
    const app = startSatModule(ready(), now, b, 2);
    const item = current(app);
    const before = app.learner.progress[item.target];
    expect(before.due).toBeGreaterThan(now);
    const next = answerSatModule(app, item.question.answer, now + 60_000, b);
    const p = next.learner.progress[item.target];
    expect(p.lastReviewAt).toBe(now + 60_000);
    expect(p.passedGaps).toEqual(before.passedGaps);
    expect(p.correct).toBe(before.correct);
    expect(p.attemptsTarget).toBe(before.attemptsTarget);
    expect(next.learner.estimates).toBe(app.learner.estimates);
    expect(next.learner.remediation).toBe(app.learner.remediation);
    expect(next.totalXp).toBe(app.totalXp);
    for (const [id, progress] of Object.entries(app.learner.progress)) if (id !== item.target) expect(next.learner.progress[id]).toBe(progress);
  });

  it('applies a miss as a normal failed review even before due, without an acquisition test gate', () => {
    const app = startSatModule(ready(), now, b, 3);
    const item = current(app);
    const before = app.learner.progress[item.target];
    const next = answerSatModule(app, wrong(app), now + 60_000, b);
    expect(next.learner.progress[item.target]).toMatchObject({ status: 'developing', intervalDays: before.intervalDays / 2, correct: before.correct - 2, passedGaps: [] });
    expect(next.satModule?.answers).toHaveLength(1);
    expect(next.learner.estimates).toBe(app.learner.estimates);
    expect(startSession({ ...next, satModule: undefined }, 5, now + 60_000, b).session).toBeDefined();
  });

  it('persists its wall-clock deadline and treats all unanswered questions as misses exactly once', () => {
    let app = startSatModule(ready(), now, b, 5);
    app = answerSatModule(app, current(app).question.answer, now + 60_000, b);
    const values = new Map<string, string>();
    const storage: KV = { getItem: (k) => values.get(k) ?? null, setItem: (k, v) => { values.set(k, v); }, removeItem: (k) => { values.delete(k); } };
    saveState(app, storage);
    const restored = loadState(storage, now + 10 * 60_000, b);
    expect(restored.satModule?.deadline).toBe(now + SAT_SECONDS * 1000);
    expect(expireSatModule(restored, restored.satModule!.deadline - 1, b)).toBe(restored);
    const next = answerSatModule(restored, current(restored).question.answer, restored.satModule!.deadline, b);
    expect(next.satModule).toBeUndefined();
    expect(next.satResult).toMatchObject({ correct: 1, total: 27, passed: false, seconds: SAT_SECONDS });
    expect(next.satResult!.answers.filter((a) => a.omitted)).toHaveLength(26);
    expect(finishSatModule(next, now + SAT_SECONDS * 1000, b)).toBe(next);
    expect(next.satReadyAt).toBeUndefined();
  });

  it('requires exactly 27/27 within 32 minutes for the home-screen flag; a later failed module clears it', () => {
    let app = startSatModule(ready(), now, b, 5);
    for (let i = 0; i < 27; i++) app = answerSatModule(app, current(app).question.answer, now + (i + 1) * 60_000, b);
    expect(app.satResult).toMatchObject({ correct: 27, total: 27, passed: true });
    expect(app.satReadyAt).toBeDefined();
    expect(renderToStaticMarkup(<Home app={app} onStart={() => {}} onMap={() => {}} onSat={() => {}} />)).toContain('SAT ready');
    // A subsequent attempt after the full skill set is confirmed again.
    app = startSatModule({ ...ready(), satReadyAt: app.satReadyAt }, now + DAY, b, 6);
    for (let i = 0; i < 27; i++) app = answerSatModule(app, i === 0 ? wrong(app) : current(app).question.answer, now + DAY + (i + 1) * 60_000, b);
    expect(app.satResult).toMatchObject({ correct: 26, passed: false });
    expect(app.satReadyAt).toBeUndefined();
  });

  it('renders the minimal start and timed question screens without answer feedback', () => {
    const start = renderToStaticMarkup(<SatView app={ready()} onChange={() => {}} onClose={() => {}} />);
    expect(start).toContain('Start 32-minute module');
    const app = startSatModule(ready(), now, b, 5);
    const html = renderToStaticMarkup(<SatView app={app} onChange={() => {}} onClose={() => {}} />);
    expect(html).toContain('1 of 27');
    expect(html).toContain('role="timer"');
    expect(html.match(/class="choice"/g)).toHaveLength(4);
    expect(html).not.toContain('Right');
    expect(html).not.toContain('Check</button>');
  });
});
