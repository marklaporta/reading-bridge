// Pacing follows demonstrated progress only (Mark's rule): no grade, age, clock or
// band ceiling holds back a reader who keeps passing. Missing content is the only
// thing allowed to slow the climb.
import { describe, expect, it } from 'vitest';
import { BANDS } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';

describe('a perfect reader', () => {
  // Answers everything right (true ability far above every item), 40 questions a day.
  const r = runDays(makeLearner(30, 7), 15, 40);
  const first = Object.fromEntries(BANDS.map((b) => [b, r.served.findIndex((v) => v.item.band === b)]));

  it('climbs from T0 to T7 with no grade-based stop', () => {
    expect(r.served.every((v) => v.correct)).toBe(true);
    for (const b of BANDS) expect(first[b], b).toBeGreaterThanOrEqual(0);
    for (let i = 1; i < BANDS.length; i++) expect(first[BANDS[i]]).toBeGreaterThan(first[BANDS[i - 1]]);
    expect(first.T3).toBeLessThanOrEqual(15);
    expect(first.T7).toBeLessThan(400);
  });

  it('is never held to one band for a day by a clock (bands open while she keeps passing)', () => {
    for (let i = 1; i < 6; i++) expect(first[BANDS[i]] - first[BANDS[i - 1]], BANDS[i]).toBeLessThanOrEqual(40);
  });
});
