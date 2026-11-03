import { describe, expect, it } from 'vitest';
import { bank, guessRate } from '../src/engine/items';
import { emptyLearner, recordAnswer, type LearnerState } from '../src/engine/learner';
import { predict } from '../src/engine/model';
import { MAX_STEP_B, nextBlock, PRACTICE_DAYS, type SessionContext } from '../src/engine/scheduler';
import { currentItem, dismissTip, emptyApp, pick, startSession } from '../src/engine/session';
import { applyAnswer, bridgePracticeHeld, DAY, EVIDENCE } from '../src/engine/srs';
import { T2_BRIDGE } from '../src/graph/graph';
import { makeLearner, runSession } from './helpers/sim';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);
const exact = 'details.exact-match@T0';
const pool = b.byTarget.get(exact)!;
const real = pool.find((i) => i.origin === 'mined')!;
const ai = pool.find((i) => i.origin === 'template')!;
const ctx = (): SessionContext => ({ answered: 0, correct: 0, strands: [], served: new Set(), targets: [] });
const exhausted = (): LearnerState => ({ ...emptyLearner(), history: Object.fromEntries(b.items.map((i) => [i.id, T0 - DAY])) });
const distinct = (node: string) => b.byTarget.get(node)!.filter((i, k, all) => all.findIndex((j) => j.passageId === i.passageId) === k);

describe('last-resort practice', () => {
  it('serves the weak seed 7 learner all 25 questions on every one of 30 days', () => {
    const learner = makeLearner(1.5, 7);
    let state = emptyLearner();
    let repeats = 0;
    for (let day = 0; day < 30; day++) {
      const r = runSession(learner, state, 25, T0 + day * DAY);
      expect(r.served, `day ${day + 1}`).toHaveLength(25);
      expect(new Set(r.served.map((s) => s.item.id)).size).toBe(25);
      for (const s of r.served) if (s.source === 'practice') {
        repeats++;
        expect(s.at - state.history[s.item.id]).toBeGreaterThanOrEqual(PRACTICE_DAYS * DAY);
        expect(s.events!.developed).toEqual([]);
      }
      state = r.state;
    }
    expect(repeats).toBeGreaterThan(0);
  }, 30_000);

  it('uses strict and relaxed unseen work before recently seen practice', () => {
    const item = pool.find((i) => guessRate(i) === 0.25)!;
    const state = exhausted();
    state.history[ai.id] = T0 - 5 * DAY;
    delete state.history[item.id];
    expect(nextBlock(state, b, ctx(), T0)!.items[0].source).not.toBe('practice');
    state.estimates[item.target] = { theta: item.skills[0].b - 1, variance: 0.2, updatedAt: T0 };
    expect(predict(state.estimates, item, T0)).toBeGreaterThan(0.35);
    expect(predict(state.estimates, item, T0)).toBeLessThan(0.55);
    const planned = nextBlock(state, b, ctx(), T0)!.items[0];
    expect(planned.itemId).toBe(item.id);
    expect(planned.source).not.toBe('practice');
  });

  it('chooses oldest first across origins and skills, keeping locked skills out', () => {
    const state = exhausted();
    for (const item of distinct(exact).slice(0, EVIDENCE.correct)) {
      state.progress = applyAnswer(state.progress, item, true, T0 - DAY, {}, b).progress;
    }
    const fuzzy = b.byTarget.get('details.fuzzy-match@T0')![0];
    const locked = b.byTarget.get('details.key-details@T3')![0];
    state.history[locked.id] = T0 - 10 * DAY;
    state.history[ai.id] = T0 - 7 * DAY;
    state.history[real.id] = T0 - 6 * DAY;
    state.history[fuzzy.id] = T0 - 8 * DAY;
    const c = ctx();
    for (const item of [fuzzy, ai, real]) {
      const block = nextBlock(state, b, c, T0)!;
      expect(block.items).toHaveLength(1);
      expect(block.items[0]).toMatchObject({ itemId: item.id, source: 'practice' });
      c.served.add(item.id);
    }
    expect(nextBlock(state, b, c, T0)).toBeUndefined();
  });

  it('requires two full days and never repeats within the session', () => {
    const state = exhausted();
    state.history[real.id] = T0 - PRACTICE_DAYS * DAY + 1;
    expect(nextBlock(state, b, ctx(), T0)).toBeUndefined();
    state.history[real.id]--;
    expect(nextBlock(state, b, ctx(), T0)!.items[0]).toMatchObject({ itemId: real.id, source: 'practice' });
    const c = ctx();
    c.served.add(real.id);
    expect(nextBlock(state, b, c, T0)).toBeUndefined();
  });

  it('keeps the relaxed prediction floor and both directions of the step rule', () => {
    const item = pool.find((i) => guessRate(i) === 0.25)!;
    const state = exhausted();
    state.history[item.id] = T0 - 3 * DAY;
    expect(nextBlock(state, b, ctx(), T0)!.items[0].itemId).toBe(item.id);
    for (const direction of [-1, 1]) {
      expect(nextBlock(state, b, { ...ctx(), lastNewB: item.b + direction * (MAX_STEP_B + 0.01) }, T0)).toBeUndefined();
    }
    state.estimates[item.target] = { theta: item.skills[0].b - 1, variance: 0.2, updatedAt: T0 };
    expect(nextBlock(state, b, ctx(), T0)!.items[0].source).toBe('practice');
    state.estimates[item.target].theta = -100;
    expect(nextBlock(state, b, ctx(), T0)).toBeUndefined();
  });
});

describe('practice is review evidence only', () => {
  it.each([exact, 'infer.feelings-from-actions@T2', 'characters.traits-motives@T4'])('cannot develop %s or its components, place easier skills, or pass a probe', (node) => {
    let state = emptyLearner();
    const items = distinct(node).slice(0, EVIDENCE.correct - 1);
    for (const item of items) state = recordAnswer(state, item, { correct: true, rapid: false, slow: false, now: T0 }, b).state;
    const item = items[0];
    const input = { correct: true, rapid: false, slow: false, probe: true, now: T0 + 3 * DAY };
    const r = recordAnswer(state, item, { ...input, source: 'practice' }, b);
    expect(r.state.progress).toEqual(state.progress);
    expect(r.state.estimates).toEqual(state.estimates);
    expect(r.state.remediation).toEqual(state.remediation);
    expect(r.effect.events.developed).toEqual([]);
    expect(r.state.history[item.id]).toBe(input.now);
    // The same fifth right answer would otherwise be counted again toward development.
    expect(recordAnswer(state, item, input, b).effect.events.developed).toContain(node);
  });

  it('cannot supply the second target success for the T2 bridge', () => {
    const item = b.byTarget.get(T2_BRIDGE[0])![0];
    let state = recordAnswer(emptyLearner(), item, { correct: true, rapid: false, slow: false, now: T0 }, b).state;
    state = recordAnswer(state, item, { correct: true, rapid: false, slow: false, now: T0 + 3 * DAY, source: 'practice' }, b).state;
    expect(state.progress[item.target].recentTarget).toEqual([true]);
    expect(bridgePracticeHeld(item.target, state.progress)).toBe(false);
  });

  it('can pass a due review without acquisition credit, and a missed review still lapses', () => {
    let state = emptyLearner();
    for (const item of distinct(exact).slice(0, EVIDENCE.correct)) state = recordAnswer(state, item, { correct: true, rapid: false, slow: false, now: T0 }, b).state;
    const item = distinct(exact)[0];
    const before = state.progress[exact];
    expect(before.status).toBe('reviewing');
    const input = { correct: true, rapid: false, slow: false, now: T0 + 3 * DAY, source: 'practice' as const };
    const r = recordAnswer(state, item, input, b);
    expect(r.state.progress[exact].passedGaps).toHaveLength(1);
    expect(r.state.progress[exact].due).toBeGreaterThan(before.due);
    expect(r.state.progress[exact].record).toEqual(before.record);
    expect(r.state.progress[exact].recentTarget).toEqual(before.recentTarget);
    expect(r.state.progress[exact].correct).toBe(before.correct);
    expect(r.state.estimates).toEqual(state.estimates);
    const miss = recordAnswer(state, item, { ...input, correct: false }, b);
    expect(miss.effect.events.lapsed).toContain(exact);
    expect(miss.state.estimates).toEqual(state.estimates);
  });

  it('preserves the practice label and evidence rules in a real session', () => {
    const state = exhausted();
    for (const item of distinct(exact).slice(0, EVIDENCE.correct - 1)) state.progress = applyAnswer(state.progress, item, true, T0 - DAY, {}, b).progress;
    state.history[real.id] = T0 - 3 * DAY;
    const app = dismissTip(startSession({ ...emptyApp(), learner: state }, 15, T0, b));
    const item = currentItem(app.session, b)!;
    expect(item.id).toBe(real.id);
    const r = pick(app, item.question.answer, 60_000, T0 + 60_000, b);
    expect(r.app.session!.answers[0]).toMatchObject({ correct: true, valid: true, source: 'practice' });
    expect(r.app.learner.progress).toEqual(state.progress);
    expect(r.app.learner.estimates).toEqual(state.estimates);
  });
});
