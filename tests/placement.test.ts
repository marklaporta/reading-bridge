// Placement: a right answer on a skill at a harder band develops the same skill on
// easier texts (Math Academy's encompassings), confirmed later only by reviews, once
// the harder skill itself has enough right answers (5, on 2 passages).
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import type { Estimates } from '../src/engine/model';
import { applyAnswer, DAY, EVIDENCE, PLACE_DEPTH, type ProgressMap } from '../src/engine/srs';
import { NODE } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);
const high = (ids: string[]): Estimates => Object.fromEntries(ids.map((id) => [id, { theta: (b.standardB.get(id) ?? 0) + 4, variance: 0.2, updatedAt: T0 }]));

describe('placement', () => {
  // An ordinary skill's chain (foundational skills, like literal understanding, are never placed).
  const chain = ['characters.traits-motives@T4', 'characters.traits-motives@T3', 'characters.traits-motives@T2'];
  const items = b.byTarget.get('characters.traits-motives@T4')!;
  // One item per passage: all but one of the right answers needed come first.
  const distinct = items.filter((i, k) => items.findIndex((j) => j.passageId === i.passageId) === k);
  const before = distinct.slice(0, EVIDENCE.correct - 1);
  const item = distinct[EVIDENCE.correct - 1];
  const primed = (): ProgressMap => {
    let p: ProgressMap = {};
    for (const i of before) p = applyAnswer(p, i, true, T0, high(chain), b).progress;
    return p;
  };

  it('places nothing on fewer than 5 right answers on 2 passages', () => {
    let p: ProgressMap = {};
    for (const i of before) {
      p = applyAnswer(p, i, true, T0, high(chain), b).progress;
      expect(Object.values(p).some((x) => x.placedAt)).toBe(false);
    }
  });

  it('a right answer places the same skill on easier texts, at most 3 bands down, with a first check in a day', () => {
    const r = applyAnswer(primed(), item, true, T0, high(chain), b);
    const placed = Object.entries(r.progress).filter(([, p]) => p.placedAt !== undefined).map(([id]) => id);
    expect(placed.length).toBeGreaterThan(0);
    for (const id of placed) {
      const p = r.progress[id];
      expect(NODE[id].strand).toBe(NODE[item.target].strand);
      expect(p).toMatchObject({ status: 'reviewing', placedBy: item.id, due: T0 + DAY, intervalDays: 1 });
      expect(r.events.developed).toContain(id);
      const bands = Number(NODE[item.target].band.slice(1)) - Number(NODE[id].band.slice(1));
      expect(bands).toBeGreaterThan(0);
      expect(bands).toBeLessThanOrEqual(PLACE_DEPTH);
    }
    // Nothing placed in another strand.
    expect(placed.every((id) => id.startsWith('characters.'))).toBe(true);
  });

  it('places nothing the model does not already expect, and nothing on a miss', () => {
    expect(Object.values(applyAnswer({}, item, true, T0, {}, b).progress).some((p) => p.placedAt)).toBe(false);
    expect(Object.values(applyAnswer(primed(), item, false, T0, high(chain), b).progress).some((p) => p.placedAt)).toBe(false);
  });

  it('a placed skill that fails its check goes back to developing, like any other', () => {
    const progress: ProgressMap = applyAnswer(primed(), item, true, T0, high(chain), b).progress;
    const id = Object.keys(progress).find((k) => progress[k].placedAt !== undefined && k !== item.target)!;
    const own = b.byTarget.get(id)!;
    const r = applyAnswer(progress, own[0], false, progress[id].due, high(chain), b);
    expect(r.progress[id].status).toBe('developing');
    expect(r.events.lapsed).toContain(id);
  });

  // With 5 right answers needed on the harder skill, a reader climbing in order has
  // usually developed the easier ones first, so placement rarely fires; when it does,
  // checks are scheduled.
  it('a strong reader\'s placed skills, if any, are developed with checks scheduled', () => {
    const { state } = runDays(makeLearner(4.5, 101), 2, 30);
    const placed = Object.entries(state.progress).filter(([, p]) => p.placedAt !== undefined);
    for (const [, p] of placed) {
      expect(['reviewing', 'confirmed', 'developing']).toContain(p.status);
      if (p.status !== 'developing') expect(p.due).toBeGreaterThan(p.placedAt!);
    }
  });
});

describe('foundational skills are earned, never placed', () => {
  it.each([
    ['details.key-details@T3', 'details.key-details@T2', 'details.find-stated@T1'],
    ['infer.figure-out@T4', 'infer.figure-out@T3', 'infer.figure-out@T2'],
  ])('right answers on %s place no easier foundational skill', (...chain) => {
    const hard = b.byTarget.get(chain[0])!;
    const distinct = hard.filter((i, k) => hard.findIndex((j) => j.passageId === i.passageId) === k);
    let p: ProgressMap = {};
    for (const i of distinct.slice(0, 8)) p = applyAnswer(p, i, true, T0, high(chain), b).progress;
    expect(Object.entries(p).filter(([, x]) => x.placedAt !== undefined).map(([id]) => id)).toEqual([]);
  });
});
