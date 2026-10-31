// Tagging from question features, encompassed skills, the within-band text ramp and
// upward penalties on a lapse.
import { describe, expect, it } from 'vitest';
import { NODE } from '../src/graph/graph';
import { bank, textShift } from '../src/engine/items';
import { applyAnswer, DAY, type NodeProgress } from '../src/engine/srs';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);

const developed = (over: Partial<NodeProgress> = {}): NodeProgress => ({
  status: 'reviewing',
  firstSeenAt: T0,
  lastPracticed: T0,
  correct: 3,
  passages: ['a', 'b'],
  attemptsTarget: 3,
  seenTarget: 3,
  seenComponent: 0,
  intervalDays: 4,
  due: T0 + 4 * DAY,
  lastReviewAt: T0,
  passedGaps: [1],
  consecutiveMisses: 0,
  implicitCredit: 0,
  speed: 1,
  ...over,
});

describe('tagging', () => {
  it('keeps the same skill on an easier text out of the prediction, as an encompassed skill', () => {
    const items = b.items.filter((i) => i.target === 'central.main-idea@T3');
    expect(items.length).toBeGreaterThan(0);
    for (const i of items) {
      expect(i.encompasses).toEqual(['central.main-idea@T2']);
      expect(i.skills.some((t) => t.node === 'central.main-idea@T2')).toBe(false);
    }
  });

  it('tags at most 3 components, each a skill that has questions', () => {
    for (const i of b.items) {
      expect(i.skills.filter((t) => t.role === 'component').length).toBeLessThanOrEqual(3);
      for (const t of i.skills) expect(NODE[t.node].available, t.node).toBe(true);
    }
  });

  it('includes the one skill the target is most built from', () => {
    const items = b.items.filter((i) => i.target === 'central.main-idea@T2');
    for (const i of items) expect(i.skills.some((t) => t.node === 'details.key-details@T2')).toBe(true);
  });
});

describe('text ramp', () => {
  it('moves difficulty with the measured grade, within half a band', () => {
    expect(textShift({ band: 'T5', fk: 6.8, words: 300 })).toBe(0);
    expect(textShift({ band: 'T5', fk: 8, words: 300 })).toBeGreaterThan(0);
    expect(textShift({ band: 'T5', fk: 5, words: 300 })).toBeLessThan(0);
    expect(textShift({ band: 'T5', fk: 30, words: 300 })).toBe(0.4);
    expect(textShift({ band: 'T1', fk: 3, words: 20 })).toBe(0);
    expect(textShift({ band: 'T5', fk: 9, words: 40 })).toBe(0);
    expect(textShift({ band: 'T5' } as never)).toBe(0);
  });
});

describe('review credit and penalties along the graph', () => {
  it('counts a right answer as a review of the encompassed skill when it is due', () => {
    const item = b.items.find((i) => i.target === 'central.main-idea@T3')!;
    const progress = { 'central.main-idea@T2': developed() };
    const early = applyAnswer(progress, item, true, T0 + DAY, {}, b).progress['central.main-idea@T2'];
    expect(early.passedGaps).toEqual([1]);
    const due = applyAnswer(progress, item, true, T0 + 4 * DAY, {}, b).progress['central.main-idea@T2'];
    expect(due.passedGaps).toEqual([1, 4]);
    const missed = applyAnswer(progress, item, false, T0 + 4 * DAY, {}, b).progress['central.main-idea@T2'];
    expect(missed.consecutiveMisses).toBe(0);
  });

  it('brings developed skills locked behind a lapsed skill up for review sooner', () => {
    const item = b.items.find((i) => i.target === 'details.key-details@T2')!;
    const progress = {
      'details.key-details@T2': developed({ consecutiveMisses: 1 }),
      'central.main-idea@T2': developed({ intervalDays: 10, due: T0 + 10 * DAY }),
    };
    expect(NODE['central.main-idea@T2'].prereqs.some((p) => p.id === 'details.key-details@T2' && p.gate)).toBe(true);
    const r = applyAnswer(progress, item, false, T0 + 2 * DAY, {}, b);
    expect(r.events.lapsed).toContain('details.key-details@T2');
    expect(r.progress['central.main-idea@T2'].due).toBeLessThan(T0 + 10 * DAY);
    expect(r.progress['central.main-idea@T2'].intervalDays).toBeLessThan(10);
  });
});
