// When a skill runs out of fresh items it falls back in a fixed order: fresh real
// text, then real text she has plausibly forgotten (FORGET_DAYS and FORGET_ANSWERS),
// then AI-written passages. Each question records which.
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { emptyLearner } from '../src/engine/learner';
import { FORGET_ANSWERS, FORGET_DAYS, nextBlock, type SessionContext } from '../src/engine/scheduler';
import { DAY } from '../src/engine/srs';
import { NODE } from '../src/graph/graph';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);
const ctx = (): SessionContext => ({ answered: 0, correct: 0, strands: [], served: new Set(), targets: [] });
// A T0 skill with both real and AI-written items.
const node = 'details.exact-match@T0';
const pool = b.byTarget.get(node)!;
const real = pool.filter((i) => i.origin === 'mined');
const ai = pool.filter((i) => i.origin !== 'mined' && i.origin !== 'data');
// Everything else at T0 answered just now, so only this skill's items are eligible
// (and those answers count as the answers since).
const others = b.items.filter((i) => i.band === 'T0' && i.target !== node);
const firstOn = (history: Record<string, number>, now: number) => {
  const h = { ...history };
  others.forEach((i, k) => (h[i.id] ??= now - 3_600_000 + k));
  const block = nextBlock({ ...emptyLearner(), history: h }, b, ctx(), now)!;
  return { item: b.byId.get(block.items[0].itemId)!, source: block.items[0].source };
};

describe('fallback order when a skill runs out', () => {
  it('has both kinds to test with', () => {
    expect(NODE[node].available).toBe(true);
    expect(real.length).toBeGreaterThan(0);
    expect(ai.length).toBeGreaterThan(0);
  });

  it('serves fresh real text first, and records it', () => {
    const r = firstOn({}, T0);
    expect(r.item.origin).toBe('mined');
    expect(r.source).toBe('fresh');
  });

  it('with every real item seen recently, falls back to AI-written', () => {
    const history = Object.fromEntries(real.map((i, k) => [i.id, T0 - k * 1000]));
    const r = firstOn(history, T0 + DAY);
    expect(r.item.target).toBe(node);
    expect(r.source).toBe('ai');
    expect(r.item.origin).not.toBe('mined');
  });

  it('a real item seen long enough ago, with enough answers since, comes back before AI-written', () => {
    const now = T0 + (FORGET_DAYS + 1) * DAY;
    const history: Record<string, number> = {};
    real.forEach((i, k) => (history[i.id] = T0 + k * 1000));
    expect(others.length).toBeGreaterThan(FORGET_ANSWERS);
    const r = firstOn(history, now);
    expect(r.item.target).toBe(node);
    expect(r.source).toBe('repeat');
  });

  it('not before FORGET_DAYS have passed', () => {
    const history: Record<string, number> = {};
    real.forEach((i, k) => (history[i.id] = T0 + k * 1000));
    const r = firstOn(history, T0 + (FORGET_DAYS - 1) * DAY);
    expect(r.item.target).toBe(node);
    expect(r.source).toBe('ai');
  });
});
