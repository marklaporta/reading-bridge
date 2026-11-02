import { describe, expect, it } from 'vitest';
import counts from '../docs/t7-tier-counts.json';
import reviews from '../src/content/t7-reviews.json';
import { bank, nodeBaseB, type Item } from '../src/engine/items';
import { emptyLearner } from '../src/engine/learner';
import { preferredTier, nextBlock } from '../src/engine/scheduler';
import { applyAnswer, DAY, hardEvidence, reapplyRules, type NodeProgress, type ProgressMap } from '../src/engine/srs';
import { needsHard, reviewKey, tierCounts, tierOf, type TierReview } from '../src/engine/tiers';

const b = bank();
const now = Date.UTC(2026, 10, 1);
const target = 'infer.strongest-inference@T7';
const items = b.byTarget.get(target)!;
const hard = items.filter((i) => i.tier === 'hard');
const easy = items.filter((i) => i.tier === 'easy');
const medium = items.filter((i) => i.tier === 'medium');
const onlyTarget = (i: Item): Item => ({ ...i, skills: i.skills.slice(0, 1), encompasses: [] });

function developed(): ProgressMap {
  let p: ProgressMap = {};
  const practice = items.filter((i) => i.tier !== 'hard');
  for (let i = 0; i < 5; i++) p = applyAnswer(p, onlyTarget(practice[i]), true, now + i, {}, b).progress;
  expect(p[target].status).toBe('reviewing');
  return p;
}

function reviewed(p: ProgressMap, item: Item) {
  return applyAnswer(p, onlyTarget(item), true, p[target].due, {}, b).progress;
}

describe('T7 difficulty tiers', () => {
  it('tags every served T7 format and locks the per-skill counts to the reviewed bank', () => {
    expect(tierCounts(b)).toEqual(counts);
    expect(b.items.filter((i) => i.band === 'T7').every((i) => ['easy', 'medium', 'hard'].includes(i.tier!))).toBe(true);
    expect(b.items.filter((i) => i.band !== 'T7').every((i) => i.tier === undefined)).toBe(true);
    for (const format of ['mined', 'data', 'grammar', 'strategy', 'choose-two']) {
      const pool = b.items.filter((i) => i.band === 'T7' && (format === 'data' ? i.origin === 'data' : format === 'grammar' ? i.target.startsWith('conventions.') : format === 'strategy' ? i.target.startsWith('strategy.') : format === 'choose-two' ? Array.isArray(i.question.answer) : i.origin === 'mined'));
      expect(pool.length).toBeGreaterThan(0);
      expect(pool.every((i) => !!i.tier)).toBe(true);
    }
    for (const item of b.items.filter((i) => i.band === 'T7')) {
      const r = (reviews as Record<string, TierReview>)[item.sourceId ?? ''];
      expect(tierOf(item, nodeBaseB(item.target), r)).toBe(item.tier);
    }
  });

  it('uses the best lure verdict and penalizes confident no-passage keys, with stale reviews ignored', () => {
    const item: Item = { ...easy[0], b: 5.6, question: { ...easy[0].question, prompt: 'What follows?', answer: 0, choices: [
      { text: 'The bird waits.' }, { text: 'The bird leaves.', lure: 'close' }, { text: 'An apple falls.', lure: 'opposite' }, { text: 'A horse sleeps.', lure: 'opposite' },
    ] } };
    const key = reviewKey(item.question.prompt, item.question.choices.map((c) => c.text), [item.question.choices[0].text]);
    const r: TierReview = { key, notes: 'A subtle distinction', lures: [{ choice: 'The bird leaves.', temptingWithText: true, obviousWithoutReading: false }] };
    expect(tierOf(item, 5, r)).toBe('hard');
    expect(tierOf(item, 5, { ...r, guesses: [{ key: true, confidence: 0.8, basis: 'wording' }] })).toBe('medium');
    expect(tierOf(item, 5, { ...r, lures: [{ choice: 'The bird leaves.', temptingWithText: false, obviousWithoutReading: true }] })).toBe('easy');
    expect(tierOf(item, 5, { ...r, key: 'stale' })).toBe(tierOf(item, 5));
    expect(tierOf({ ...item, band: 'T6' }, 4, r)).toBeUndefined();
  });

  it('develops on easy/medium work, but spaced easy/medium reviews cannot confirm a well-stocked skill', () => {
    let p = developed();
    for (let i = 0; i < 5; i++) p = reviewed(p, medium[i]);
    expect(p[target].passedGaps.some((g) => g >= 6)).toBe(true);
    expect(p[target].status).toBe('reviewing');
    expect(needsHard(b, target)).toBe(true);
    expect(hardEvidence(p[target], b, target)).toBe(false);
    p = reviewed(p, hard[0]);
    expect(p[target].status).toBe('reviewing');
    p = reviewed(p, hard[1]);
    expect(p[target].status).toBe('confirmed');
  });

  it('requires two distinct hard passes, one spaced, within the last three hard items', () => {
    let p = developed();
    p[target] = { ...p[target], passedGaps: [1, 7] };
    for (const item of [hard[0], hard[0], hard[1]]) p = applyAnswer(p, onlyTarget(item), true, now + 1000, {}, b).progress;
    expect(p[target].hardRecord).toHaveLength(2);
    expect(p[target].status).toBe('reviewing');
    p = reviewed(p, hard[2]);
    expect(p[target].status).toBe('confirmed');
    const record = p[target].hardRecord!;
    expect(hardEvidence({ ...p[target], hardRecord: [record[2], { ...record[0], correct: false }, { ...record[1], correct: false }] }, b, target)).toBe(false);
    const noGaps = { ...p[target], status: 'reviewing' as const, passedGaps: [] };
    expect(applyAnswer({ [target]: noGaps }, onlyTarget(hard[3]), true, now + 2000, {}, b).progress[target].status).toBe('reviewing');
  });

  it('keeps the old confirmation rule for fewer than five hard questions and for earlier bands', () => {
    for (const id of ['argument.evaluate@T7', 'infer.strongest-inference@T6']) {
      const pool = b.byTarget.get(id)!;
      expect(needsHard(b, id)).toBe(false);
      let p: ProgressMap = {};
      for (let k = 0; k < 5; k++) p = applyAnswer(p, onlyTarget(pool[k]), true, now + k, {}, b).progress;
      for (let k = 5; k < 10 && p[id].status !== 'confirmed'; k++) p = applyAnswer(p, onlyTarget(pool[k]), true, p[id].due, {}, b).progress;
      expect(p[id].status).toBe('confirmed');
    }
  });

  it('migrates prior T7 confirmations to reviewing while preserving lower-band progress exactly', () => {
    const p = { ...developed()[target], status: 'confirmed' as const, confirmedAt: now };
    const lower: NodeProgress = { ...p, correct: 3, passages: [] };
    const r = reapplyRules({ [target]: p, 'argument.evaluate@T7': p, 'infer.strongest-inference@T6': lower }, b, 3);
    expect(r.progress[target].status).toBe('reviewing');
    expect(r.progress['argument.evaluate@T7']).toBe(p);
    expect(r.progress['infer.strongest-inference@T6']).toBe(lower);
  });

  it('moves its preferred tier up with evidence and selects hard questions for firm skills', () => {
    const state = emptyLearner();
    expect(preferredTier(state, target)).toBe('easy');
    state.progress = developed();
    state.progress[target] = { ...state.progress[target], status: 'developing', recentTarget: [true, true] };
    expect(preferredTier(state, target)).toBe('medium');
    state.progress[target].recentTarget = [true, true, true, true];
    expect(preferredTier(state, target)).toBe('hard');
    state.progress = developed();
    state.progress[target].due = now;
    for (const i of items) for (const tag of i.skills) state.estimates[tag.node] = { theta: tag.b + 2, variance: 0.2, updatedAt: now };
    // Isolate this due skill from the rest of the graph, leaving its real item pool.
    const subset = { ...b, items, byTarget: new Map([[target, items]]), byPassage: new Map(items.map((i) => [i.passageId, [i]])) };
    const block = nextBlock(state, subset, { answered: 0, correct: 0, strands: [], served: new Set() }, now + DAY)!;
    expect(b.byId.get(block.items[0].itemId)?.tier).toBe('hard');
  });
});
