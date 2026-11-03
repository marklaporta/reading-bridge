// Easing for the XP gate (Alpha gives no XP for a session under 80%), option B as
// decided: session-local, on valid answers only, never for a session at or above the
// line. A weak reader honestly ~80% accurate can't be kept above 80% in every
// 20-question session without easing readers who are passing (at a true 0.80, 37% of
// sessions fall under), so the test is improvement over no easing (A), not a fixed rate.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { adjustTarget, EASE, easing, eased, type SessionContext } from '../src/engine/scheduler';
import { bank } from '../src/engine/items';
import { advance, currentItem, dismissTip, emptyApp, startSession, type AnswerRecord } from '../src/engine/session';
import { makeRng } from '../src/engine/rng';
import { makeLearner, runDays } from './helpers/sim';

// The larger T0 pool increases variation in the paired runs. Use more learners
// while keeping the same positive-effect and 95% confidence requirements.
const SEEDS = 400;
const ctx = (answered: number, correct: number, valid = answered, validCorrect = correct): SessionContext => ({ answered, correct, valid, validCorrect, strands: [], served: new Set() });

describe('easing rules', () => {
  it('never eases a session at or above the XP line, and waits for EASE.minValid valid answers', () => {
    for (let n = 0; n <= 30; n++)
      for (let c = 0; c <= n; c++) {
        const e = easing(ctx(n, c));
        if (n < EASE.minValid || c / n >= EASE.floor) expect(e, `${c}/${n}`).toBeLessThanOrEqual(0);
        else expect(e, `${c}/${n}`).toBeGreaterThan(0);
        expect(e).toBeLessThanOrEqual(EASE.maxShift);
      }
  });

  it('counts only valid answers: rapid guesses neither trigger nor block easing', () => {
    // 10 answered, 7 right, but 2 of the misses were rapid: 7 of 8 valid is passing.
    expect(easing(ctx(10, 7, 8, 7))).toBeLessThanOrEqual(0);
    // Rapid right answers don't hold off easing either: 3 of 6 valid.
    expect(easing(ctx(10, 7, 6, 3))).toBeGreaterThan(0);
  });

  it('easing and the placement drop never move the target further than either alone', () => {
    for (const shift of [-0.03, 0, 0.05, 0.12])
      for (const placing of [0, 0.06, 0.12]) {
        const t = adjustTarget(0.8, shift, placing);
        expect(Math.abs(t - 0.8)).toBeLessThanOrEqual(Math.max(Math.abs(shift), placing) + 1e-9);
      }
  });

  it('crossing the line re-plans the rest of a block', () => {
    const b = bank();
    const T = Date.UTC(2026, 0, 5, 15);
    let app = dismissTip(startSession(emptyApp(), 15, T, b));
    const s = app.session!;
    // A block planned while passing, then three valid misses: the rest is planned again.
    const miss = (k: number): AnswerRecord => ({ itemId: `x${k}`, target: 'details.exact-match@T0', band: 'T0', mode: 'new', correct: false, rapid: false, valid: true, ms: 5000, expectedSeconds: 10, predicted: 0.8, at: T });
    const items = [...s.block!.items, ...s.block!.items, ...s.block!.items].slice(0, 3);
    app = { ...app, session: { ...s, answers: [miss(1), miss(2), miss(3)], block: { ...s.block!, items, index: 0, eased: false } } };
    expect(eased({ ...ctx(3, 0) })).toBe(true);
    const next = advance(app, T + 1000, b).app.session!;
    expect(next.block!.index).toBe(0);
    expect(next.block!.eased).toBe(true);
    expect(currentItem(next, b)).toBeDefined();
  });
});

describe(`weak readers, ${SEEDS} learners, eased (B) against no easing (A)`, () => {
  const run = (mode: 'session' | 'none') => {
    const saved = EASE.mode;
    EASE.mode = mode;
    try {
      return Array.from({ length: SEEDS }, (_, i) => {
        const r = runDays(makeLearner(1.5, (i + 1) * 101), 8, 20);
        const accs = Array.from({ length: 8 }, (_, d) => r.served.slice(d * 20, d * 20 + 20)).filter((x) => x.length).map((x) => x.filter((q) => q.correct).length / x.length);
        return { under: accs.filter((a) => a < 0.8).length / accs.length, mean: accs.reduce((a, b) => a + b, 0) / accs.length };
      });
    } finally {
      EASE.mode = saved;
    }
  };
  const A = run('none');
  const B = run('session');
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

  it('fewer sessions under 80%: the 95% bootstrap interval of the drop excludes zero', () => {
    const diffs = A.map((a, i) => a.under - B[i].under);
    const rng = makeRng(12345);
    const boots = Array.from({ length: 2000 }, () => mean(Array.from({ length: diffs.length }, () => diffs[Math.floor(rng() * diffs.length)]))).sort((x, y) => x - y);
    const lo = boots[Math.floor(0.025 * boots.length)];
    writeFileSync(process.env.EASING_REPORT ?? '/dev/null', `easing: sessions under 80% A ${mean(A.map((x) => x.under)).toFixed(3)} B ${mean(B.map((x) => x.under)).toFixed(3)}; drop ${mean(diffs).toFixed(3)}, 95% CI from ${lo.toFixed(3)} to ${boots[Math.floor(0.975 * boots.length)].toFixed(3)}; mean accuracy A ${mean(A.map((x) => x.mean)).toFixed(3)} B ${mean(B.map((x) => x.mean)).toFixed(3)}`);
    expect(lo).toBeGreaterThan(0);
  });

  it('mean accuracy at least as high as without easing', () => {
    expect(mean(B.map((x) => x.mean))).toBeGreaterThanOrEqual(mean(A.map((x) => x.mean)));
  });
}, 300_000);
