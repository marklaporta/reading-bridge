// Placement: a right answer on a skill at a harder band develops the same skill on
// easier texts (Math Academy's encompassings), confirmed later only by reviews, once
// the harder skill itself has enough right answers (3, on 2 passages).
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import type { Estimates } from '../src/engine/model';
import { applyAnswer, DAY, PLACE_DEPTH, type ProgressMap } from '../src/engine/srs';
import { NODE } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);
const high = (ids: string[]): Estimates => Object.fromEntries(ids.map((id) => [id, { theta: (b.standardB.get(id) ?? 0) + 4, variance: 0.2, updatedAt: T0 }]));

describe('placement', () => {
  const chain = ['details.key-details@T3', 'details.key-details@T2', 'details.find-stated@T2', 'details.find-stated@T1', 'details.find-stated@T0'];
  const items = b.byTarget.get('details.key-details@T3')!;
  const [first, second] = items.filter((i, k) => items.findIndex((j) => j.passageId === i.passageId) === k);
  const item = items.find((i) => i.passageId !== first.passageId && i.passageId !== second.passageId)!;
  // Two right answers on the harder skill already: the next one is the third.
  const primed = (): ProgressMap => {
    let p: ProgressMap = {};
    for (const i of [first, second]) p = applyAnswer(p, i, true, T0, high(chain), b).progress;
    return p;
  };

  it('places nothing on fewer than 3 right answers on 2 passages', () => {
    const r = applyAnswer({}, first, true, T0, high(chain), b);
    expect(Object.values(r.progress).some((p) => p.placedAt)).toBe(false);
    expect(Object.values(applyAnswer(r.progress, second, true, T0, high(chain), b).progress).some((p) => p.placedAt)).toBe(false);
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
    expect(placed.every((id) => id.startsWith('details.'))).toBe(true);
  });

  it('places nothing the model does not already expect, and nothing on a miss', () => {
    expect(Object.values(applyAnswer({}, item, true, T0, {}, b).progress).some((p) => p.placedAt)).toBe(false);
    expect(Object.values(applyAnswer(primed(), item, false, T0, high(chain), b).progress).some((p) => p.placedAt)).toBe(false);
  });

  it('a placed skill that misses its checks goes back to developing, like any other', () => {
    let progress: ProgressMap = applyAnswer(primed(), item, true, T0, high(chain), b).progress;
    const id = Object.keys(progress).find((k) => progress[k].placedAt !== undefined && k !== item.target)!;
    const own = b.byTarget.get(id)!;
    let t = progress[id].due;
    progress = applyAnswer(progress, own[0], false, t, high(chain), b).progress;
    expect(progress[id].status).toBe('reviewing');
    t = progress[id].due;
    const r = applyAnswer(progress, own[1], false, t, high(chain), b);
    expect(r.progress[id].status).toBe('developing');
    expect(r.events.lapsed).toContain(id);
  });

  it('a strong reader who places up the bands has lower same-strand skills developed with checks scheduled', () => {
    const { state } = runDays(makeLearner(4.5, 101), 2, 30);
    const placed = Object.entries(state.progress).filter(([, p]) => p.placedAt !== undefined);
    expect(placed.length).toBeGreaterThan(0);
    for (const [, p] of placed) {
      expect(['reviewing', 'confirmed', 'developing']).toContain(p.status);
      if (p.status !== 'developing') expect(p.due).toBeGreaterThan(p.placedAt!);
    }
  });
});
