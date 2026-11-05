// Synthetic learners (weak, average, strong) with true per-skill abilities answer
// with the same conjunctive model the engine assumes.
import { describe, expect, it } from 'vitest';
import { MAX_STEP_B } from '../src/engine/scheduler';
import { bank } from '../src/engine/items';
import { BRIDGE_RIGHT } from '../src/engine/srs';
import { T2_BRIDGE } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';

const LEARNERS = [
  ['weak', 1.5],
  ['average', 2.5],
  ['strong', 4.5],
] as const;
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;

const results = LEARNERS.map(([name, level]) => {
  const runs = Array.from({ length: 40 }, (_, i) => runDays(makeLearner(level, (i + 1) * 101), 8, 20));
  return { name, runs };
});

describe('simulation', () => {
  it('new work is pitched at about 80% predicted success', () => {
    const ps = results.flatMap((r) => r.runs.flatMap((x) => x.served.filter((s) => s.mode === 'new').map((s) => s.predicted)));
    expect(mean(ps)).toBeGreaterThan(0.75);
    expect(mean(ps)).toBeLessThan(0.85);
  });

  it('sessions land at 82 to 88% on average', () => {
    const accs = results.flatMap((r) =>
      r.runs.flatMap((x) => Array.from({ length: 8 }, (_, d) => x.served.slice(d * 20, d * 20 + 20)).filter((s) => s.length).map((s) => s.filter((q) => q.correct).length / s.length)),
    );
    expect(mean(accs)).toBeGreaterThanOrEqual(0.82);
    expect(mean(accs)).toBeLessThanOrEqual(0.88);
  });

  // Up by at most MAX_STEP_B from the last new-work question; catch-up work on a lagging
  // strand may step down any amount and doesn't move the point the step is measured from.
  it('difficulty never steps up more than MAX_STEP_B between new-work questions in a session, nor down except to catch up', () => {
    for (const r of results)
      for (const x of r.runs) {
        for (let d = 0; d < 8; d++) {
          let last: number | undefined;
          for (const s of x.served.slice(d * 20, d * 20 + 20).filter((v) => v.mode === 'new')) {
            if (last !== undefined) {
              expect(s.item.b - last).toBeLessThanOrEqual(MAX_STEP_B + 1e-9);
              if (!s.catchUp) expect(last - s.item.b).toBeLessThanOrEqual(MAX_STEP_B + 1e-9);
            }
            if (!s.catchUp) last = s.item.b;
          }
        }
      }
  });

  it('strong readers reach T3 by question 80 at the median, with at most a few non-reachers', () => {
    const strong = results.find((r) => r.name === 'strong')!;
    const firsts = strong.runs.map((x) => x.served.findIndex((s) => s.item.band === 'T3'));
    const sorted = firsts.map((f) => f < 0 ? Infinity : f + 1).sort((a, b) => a - b);
    expect((sorted[19] + sorted[20]) / 2).toBeLessThanOrEqual(80);
    expect(firsts.filter((f) => f < 0).length).toBeLessThanOrEqual(3);
  });

  it('the bridge does not reduce average readers’ entry to T2 compared with main', () => {
    const average = results.find((r) => r.name === 'average')!;
    // 25 since probes stop skipping foundations a reader's answers show she hasn't got (was 20).
    expect(average.runs.filter((x) => !x.served.some((s) => s.item.band === 'T2')).length).toBeLessThanOrEqual(25);
  });

  it('every T3 entrant has answered each bridge demand correctly on short T2 texts first', () => {
    const b = bank();
    let entrants = 0;
    for (const { runs } of results) for (const run of runs) {
      const first = run.served.findIndex((v) => v.item.band === 'T3');
      if (first < 0) continue;
      entrants++;
      for (const id of T2_BRIDGE) {
        const right = run.served.slice(0, first).filter((v) => v.item.target === id && v.correct);
        expect(right.length, id).toBeGreaterThanOrEqual(BRIDGE_RIGHT);
        for (const v of right) {
          expect(v.item.band).toBe('T2');
          expect(b.passages.get(v.item.passageId)!.words).toBeGreaterThanOrEqual(60);
          expect(b.passages.get(v.item.passageId)!.words).toBeLessThanOrEqual(120);
        }
      }
    }
    expect(entrants).toBeGreaterThanOrEqual(37);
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

