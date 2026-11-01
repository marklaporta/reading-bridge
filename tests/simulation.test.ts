// Synthetic learners (weak, average, strong) with true per-skill abilities answer
// with the same conjunctive model the engine assumes.
import { describe, expect, it } from 'vitest';
import { BANDS } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';

const LEARNERS = [
  ['weak', 1.5],
  ['average', 2.5],
  ['strong', 4.5],
] as const;
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;

const results = LEARNERS.map(([name, level]) => {
  const runs = [1, 2, 3].map((s) => runDays(makeLearner(level, s * 101), 8, 20));
  return { name, runs };
});

describe('simulation', () => {
  it('new work is pitched at about 80% predicted success', () => {
    const ps = results.flatMap((r) => r.runs.flatMap((x) => x.served.filter((s) => s.mode === 'new').map((s) => s.predicted)));
    expect(mean(ps)).toBeGreaterThan(0.75);
    expect(mean(ps)).toBeLessThan(0.85);
  });

  it('sessions land at 83 to 88% on average', () => {
    const accs = results.flatMap((r) =>
      r.runs.flatMap((x) => Array.from({ length: 8 }, (_, d) => x.served.slice(d * 20, d * 20 + 20)).filter((s) => s.length).map((s) => s.filter((q) => q.correct).length / s.length)),
    );
    expect(mean(accs)).toBeGreaterThanOrEqual(0.83);
    expect(mean(accs)).toBeLessThanOrEqual(0.88);
  });

  it('difficulty never jumps more than one band between new-work questions in a session', () => {
    for (const r of results)
      for (const x of r.runs) {
        for (let d = 0; d < 8; d++) {
          const day = x.served.slice(d * 20, d * 20 + 20).filter((s) => s.mode === 'new');
          for (let i = 1; i < day.length; i++) expect(Math.abs(BANDS.indexOf(day[i].item.band) - BANDS.indexOf(day[i - 1].item.band))).toBeLessThanOrEqual(1);
        }
      }
  });

  it('a strong reader reaches grade 3 texts (T3) within about 15 questions', () => {
    // The requirement is the median (probe.test.ts checks it over 9 learners). One
    // unlucky early miss on a gateway skill can cost a single learner a few more
    // questions, so each learner only has to get there within the first session or so.
    const strong = results.find((r) => r.name === 'strong')!;
    const firsts = strong.runs.map((x) => x.served.findIndex((s) => s.item.band === 'T3'));
    for (const f of firsts) {
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThanOrEqual(30);
    }
    expect([...firsts].sort((a, b) => a - b)[1]).toBeLessThanOrEqual(15);
  });

  it('a weak reader stays on easy texts', () => {
    const weak = results.find((r) => r.name === 'weak')!;
    const first = weak.runs[0].served.slice(0, 40).filter((s) => s.item.band === 'T3').length;
    expect(first).toBe(0);
  });

  it('reviews happen, at expanding intervals', () => {
    const strong = results.find((r) => r.name === 'strong')!;
    const reviews = strong.runs.flatMap((x) => x.served.filter((s) => s.mode === 'review'));
    expect(reviews.length).toBeGreaterThan(0);
    const p = strong.runs[0].state.progress;
    const gaps = Object.values(p).flatMap((n) => (n.passedGaps.length >= 2 ? [n.passedGaps] : []));
    expect(gaps.length).toBeGreaterThan(0);
    for (const g of gaps) for (let i = 1; i < g.length; i++) expect(g[i]).toBeGreaterThanOrEqual(g[i - 1] * 0.9);
  });
});

describe('weak readers still clear 80%', () => {
  it("a weak reader's sessions average 82% or more, and fewer than 20% fall under 80%", () => {
    const accs: number[] = [];
    for (let s = 1; s <= 9; s++) {
      const r = runDays(makeLearner(1.5, s * 101), 8, 20);
      for (let d = 0; d < 8; d++) {
        const sl = r.served.slice(d * 20, d * 20 + 20);
        if (sl.length) accs.push(sl.filter((q) => q.correct).length / sl.length);
      }
    }
    expect(mean(accs)).toBeGreaterThanOrEqual(0.82);
    expect(accs.filter((a) => a < 0.8).length / accs.length).toBeLessThan(0.2);
  });
});
