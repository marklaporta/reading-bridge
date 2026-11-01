// Pacing follows demonstrated progress only (Mark's rule): no grade, age, clock or
// band ceiling holds back a reader who keeps passing. Missing content is the only
// thing allowed to slow the climb.
import { describe, expect, it } from 'vitest';
import { BANDS } from '../src/graph/graph';
import { EVIDENCE } from '../src/engine/srs';
import { LENGTH_STEP } from '../src/engine/scheduler';
import { bank } from '../src/engine/items';
import { makeLearner, runDays } from './helpers/sim';

describe('a perfect reader', () => {
  // Answers everything right (true ability far above every item), 40 questions a day.
  const r = runDays(makeLearner(30, 7), 15, 40);
  const first = Object.fromEntries(BANDS.map((b) => [b, r.served.findIndex((v) => v.item.band === b)]));

  it('climbs from T0 to T7 with no grade-based stop', () => {
    expect(r.served.every((v) => v.correct)).toBe(true);
    for (const b of BANDS) expect(first[b], b).toBeGreaterThanOrEqual(0);
    for (let i = 1; i < BANDS.length; i++) expect(first[BANDS[i]]).toBeGreaterThan(first[BANDS[i - 1]]);
    expect(first.T3).toBeLessThanOrEqual(35);
    expect(first.T7).toBeLessThan(400);
  });

  it('is never held to one band for a day by a clock (bands open while she keeps passing)', () => {
    for (let i = 1; i < 6; i++) expect(first[BANDS[i]] - first[BANDS[i - 1]], BANDS[i]).toBeLessThanOrEqual(40);
  });
});

describe('evidence before advancing (Mark: two right in a row is not enough)', () => {
  const r = runDays(makeLearner(30, 3), 1, 20);

  it('stays on one-sentence T0 texts until literal understanding has 5 right on 2 passages', () => {
    const firstAbove = r.served.findIndex((v) => v.item.band !== 'T0');
    expect(firstAbove).toBeGreaterThanOrEqual(EVIDENCE.correct);
    const lit = r.served.slice(0, firstAbove).filter((v) => v.item.skills.some((s) => s.node === 'details.find-stated@T0' && (s.role === 'target' || s.weight >= 0.5)) && v.correct);
    expect(lit.length).toBeGreaterThanOrEqual(EVIDENCE.correct);
    expect(new Set(lit.map((v) => v.item.passageId)).size).toBeGreaterThanOrEqual(2);
    for (const v of r.served.slice(0, firstAbove)) expect(v.item.question.sentences).toHaveLength(1);
  });

  it('no skill counts as developed on fewer than 5 right answers from 2 passages', () => {
    for (const [, p] of Object.entries(r.state.progress)) {
      if (p.status !== 'reviewing' && p.status !== 'confirmed') continue;
      if (p.placedAt !== undefined) continue;
      expect(p.correct).toBeGreaterThanOrEqual(EVIDENCE.correct);
      expect(p.passages.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('reading load grows gradually (the grade 2 to 3 bridge)', () => {
  const b = bank();
  // Worst passage length against the longest of the 6 passages before it.
  const worstJump = (served: ReturnType<typeof runDays>['served']) => {
    const words: number[] = [];
    let worst = 0;
    let last = '';
    for (const v of served) {
      if (v.item.passageId === last) continue;
      last = v.item.passageId;
      const w = b.passages.get(v.item.passageId)!.words;
      if (words.length >= 3) worst = Math.max(worst, w / Math.max(...words.slice(-6)));
      words.push(w);
    }
    return worst;
  };

  it('strong and average readers never get a passage more than LENGTH_STEP times their recent longest', () => {
    for (const lv of [4.5, 2.5]) expect(worstJump(runDays(makeLearner(lv, 101), 8, 20).served)).toBeLessThanOrEqual(LENGTH_STEP + 1e-9);
  });

  it('even a perfect reader, who can run out of short enough items, stays within 2.5 times', () => {
    expect(worstJump(runDays(makeLearner(30, 7), 15, 40).served)).toBeLessThanOrEqual(2.5);
  });
});
