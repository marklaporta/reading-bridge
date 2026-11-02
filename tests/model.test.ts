import { describe, expect, it } from 'vitest';
import { PREDICT, blameShares, estimate, predict, PRIOR_THETA, sigma, update, type Estimates } from '../src/engine/model';
import type { SkillTag } from '../src/engine/items';

const q4 = { choices: [{ text: 'a' }, { text: 'b', lure: 'opposite' as const }, { text: 'c', lure: 'opposite' as const }, { text: 'd', lure: 'opposite' as const }] };
const item = (skills: SkillTag[], choices: { text: string; lure?: string }[] = q4.choices) => ({ skills, question: { choices } as never });
const tag = (node: string, weight: number, b: number, role: 'target' | 'component' = 'component'): SkillTag => ({ node, weight, b, role });

describe('prediction', () => {
  it('is conjunctive with a guessing floor', () => {
    const est: Estimates = { a: { theta: 1, variance: 0.1, updatedAt: 0 }, b: { theta: 0, variance: 0.1, updatedAt: 0 } };
    const p = predict(est, item([tag('a', 1, 0, 'target'), tag('b', 0.5, 0)]));
    // Each skill's chance is averaged over the uncertainty of its estimate (probit approximation).
    const s = (theta: number, v: number) => sigma(theta / Math.sqrt(1 + (PREDICT.uncertainty * Math.PI * v) / 8));
    expect(p).toBeCloseTo(0.25 + 0.75 * s(1, 0.1) * Math.pow(s(0, 0.1), 0.5), 6);
    const two = predict(est, item([tag('a', 1, 0, 'target')], [{ text: 'x' }, { text: 'y', lure: 'thinks-stated' }]));
    expect(two).toBeCloseTo(0.5 + 0.5 * sigma(1 / Math.sqrt(1 + (PREDICT.uncertainty * Math.PI * 0.1) / 8)), 6);
  });

  it('a new node takes its prior from its prerequisites', () => {
    expect(estimate({}, 'details.exact-match@T0').theta).toBe(PRIOR_THETA);
    const est: Estimates = { 'central.main-idea@T2': { theta: 1.2, variance: 0.3, updatedAt: 0 } };
    const prior = estimate(est, 'central.main-idea@T3');
    expect(prior.theta).toBeGreaterThan(0.5);
    expect(prior.variance).toBeGreaterThan(0.3);
  });
});

describe('updates and blame', () => {
  const est: Estimates = { weak: { theta: -1, variance: 1, updatedAt: 0 }, strong: { theta: 2, variance: 1, updatedAt: 0 } };
  const it2 = item([tag('strong', 1, 0, 'target'), tag('weak', 0.6, 0)]);

  it('a miss blames the weakest tagged skill most', () => {
    const shares = blameShares(est, it2.skills);
    expect(shares.weak).toBeGreaterThan(shares.strong);
    expect(shares.weak + shares.strong).toBeCloseTo(1, 6);
    const r = update(est, it2, false, 0);
    expect(est.weak.theta - r.estimates.weak.theta).toBeGreaterThan(est.strong.theta - r.estimates.strong.theta);
  });

  it('a right answer raises every tagged skill; uncertainty shrinks', () => {
    const r = update(est, it2, true, 0);
    expect(r.estimates.weak.theta).toBeGreaterThan(est.weak.theta);
    expect(r.estimates.strong.theta).toBeGreaterThan(est.strong.theta);
    expect(r.estimates.weak.variance).toBeLessThan(1);
  });

  it('a rapid guess (no evidence) changes nothing', () => {
    expect(update(est, it2, true, 0, 0).estimates).toBe(est);
  });

  it('a skill we know little about moves more than a well-known one', () => {
    const loose: Estimates = { a: { theta: 0, variance: 3, updatedAt: 0 } };
    const firm: Estimates = { a: { theta: 0, variance: 0.1, updatedAt: 0 } };
    const one = item([tag('a', 1, 0, 'target')]);
    expect(update(loose, one, true, 0).estimates.a.theta).toBeGreaterThan(update(firm, one, true, 0).estimates.a.theta);
  });
});
