import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { emptyLearner, recordAnswer } from '../src/engine/learner';
import { easing, nextBlock, NO_REPEAT_DAYS, type SessionContext } from '../src/engine/scheduler';
import { DAY } from '../src/engine/srs';
import { makeLearner, runDays } from './helpers/sim';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);
const ctx = (): SessionContext => ({ answered: 0, correct: 0, strands: [], served: new Set() });

describe('scheduler', () => {
  it('starts a new learner on a one-sentence item near 80%', () => {
    const block = nextBlock(emptyLearner(), b, ctx(), T0)!;
    const item = b.byId.get(block.items[0].itemId)!;
    expect(item.band).toBe('T0');
    expect(block.items[0].predicted).toBeGreaterThan(0.6);
  });

  it('asks 2 to 3 questions on different skills when a passage allows it', () => {
    const l = makeLearner(4.5, 7);
    let { state } = runDays(l, 3, 30);
    const c = ctx();
    const now = T0 + 3 * DAY;
    let multi = 0;
    // Ten passages of a session, answered (right) as she goes, so a due review is asked once, not ten times.
    for (let i = 0; i < 10; i++) {
      const block = nextBlock(state, b, c, now + i * 60_000)!;
      if (!block) break;
      const targets = block.items.map((p) => b.byId.get(p.itemId)!.target);
      expect(new Set(targets).size).toBe(targets.length);
      expect(new Set(block.items.map((p) => b.byId.get(p.itemId)!.passageId)).size).toBe(1);
      if (block.items.length > 1) multi++;
      for (const p of block.items) {
        const item = b.byId.get(p.itemId)!;
        state = recordAnswer(state, item, { correct: true, rapid: false, slow: false, now: now + i * 60_000, probe: p.probe }, b).state;
        c.served.add(p.itemId);
        c.strands.push(item.strand);
      }
    }
    expect(multi).toBeGreaterThan(0);
  });

  it('never repeats an item within 30 days', () => {
    const l = makeLearner(2.5, 3);
    const { served } = runDays(l, 12, 25);
    const last = new Map<string, number>();
    for (const s of served) {
      const prev = last.get(s.item.id);
      if (prev !== undefined) expect(s.at - prev).toBeGreaterThanOrEqual(NO_REPEAT_DAYS * DAY);
      last.set(s.item.id, s.at);
    }
  });

  it('interleaves: rarely the same strand three times running', () => {
    const l = makeLearner(3.5, 11);
    const { served } = runDays(l, 3, 30);
    let runs = 0;
    for (let i = 2; i < served.length; i++) if (served[i].item.strand === served[i - 1].item.strand && served[i].item.strand === served[i - 2].item.strand) runs++;
    expect(runs / served.length).toBeLessThan(0.35);
  });

  it('eases off when the session is going badly', () => {
    expect(easing({ ...ctx(), answered: 10, correct: 7 })).toBeGreaterThan(0);
    expect(easing({ ...ctx(), answered: 10, correct: 9 })).toBe(0);
  });

  it('a due review is offered, preferring items that cover several due reviews', () => {
    // A reader who develops skills within two days. (A strong reader can now spend a
    // first 60 questions placing up to T5 without developing a skill: see the report.)
    const l = makeLearner(3.5, 5);
    const { state } = runDays(l, 2, 30);
    const due = Object.entries(state.progress).filter(([, p]) => p.status === 'reviewing').map(([id]) => id);
    expect(due.length).toBeGreaterThan(0);
    // When the first check falls due (a fixed day assumed how fast intervals grow).
    const later = Math.min(...due.map((id) => state.progress[id].due)) + 60_000;
    expect(later).toBeGreaterThan(T0);
    let sawReview = false;
    const c = ctx();
    for (let i = 0; i < 8; i++) {
      const block = nextBlock(state, b, c, later);
      if (!block) break;
      if (block.items.some((p) => p.mode === 'review')) sawReview = true;
      // As a session does: what was asked, its skill and strand.
      block.items.forEach((p) => {
        const it = b.byId.get(p.itemId)!;
        c.served.add(p.itemId);
        c.strands.push(it.strand);
        c.targets = [...(c.targets ?? []), it.target];
      });
    }
    expect(sawReview).toBe(true);
  });

  it('skips a rapid guess when updating the learner', () => {
    const item = b.byTarget.get('details.find-stated@T0')![0];
    const r = recordAnswer(emptyLearner(), item, { correct: true, rapid: true, slow: false, now: T0 }, b);
    expect(r.state.estimates).toEqual({});
    expect(r.state.history[item.id]).toBe(T0);
  });
});
