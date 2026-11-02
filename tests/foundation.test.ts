// Mark: if a reader can't pick out an exact word match in a sentence, she shouldn't move
// on. The one-sentence ladder's rungs need 90% on her last 10 answers, nothing else is
// served before exact matches are developed, and what builds on them waits if they slip.
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { applyAnswer, EVIDENCE, gatesHeld, RECORD_P_FOUNDATION, type ProgressMap } from '../src/engine/srs';
import { bandIndex, embedded, FOUNDATIONAL, NODES } from '../src/graph/graph';
import { emptyLearner, recordAnswer } from '../src/engine/learner';
import { candidates, nextBlock, type SessionContext } from '../src/engine/scheduler';
import { makeLearner, runDays } from './helpers/sim';

const b = bank();
const EXACT = 'details.exact-match@T0';
const exactB = b.standardB.get(EXACT)!;
// trueP = 0.25 + 0.75 sigma(truth - b): truth = b + 0.405 gives about 0.70, b + 0 about 0.63.

describe('exact word matches come first', () => {
  it('a reader right on exactly 7 of every 10 exact matches never sees anything else', () => {
    let state = emptyLearner();
    let t = Date.UTC(2026, 0, 5, 15);
    const ctx: SessionContext = { answered: 0, correct: 0, strands: [], served: new Set(), targets: [], valid: 0, validCorrect: 0 };
    for (let k = 0; k < 120; k++) {
      const block = nextBlock(state, b, ctx, t)!;
      const item = b.byId.get(block.items[0].itemId)!;
      expect(item.target, `question ${k + 1}`).toBe(EXACT);
      const correct = ![2, 5, 8].includes(k % 10);
      state = recordAnswer(state, item, { correct, rapid: false, slow: false, now: t }, b).state;
      ctx.served.add(item.id);
      ctx.answered++;
      ctx.valid!++;
      if (correct) {
        ctx.correct++;
        ctx.validCorrect!++;
      }
      t += 60_000;
    }
    expect(state.progress[EXACT].status).toBe('developing');
  });

  it('readers at 60 or 70% on exact matches rarely get past them (40 each, 100 questions)', () => {
    // (70% on the typical item is nearer 80% on the easier items a foundational skill is
    // pitched at: about 31% of her questions are past exact matches, mostly after a lucky run.)
    for (const [off, most] of [[0, 0.1], [0.405, 0.35]] as const) {
      let other = 0;
      let total = 0;
      for (let s = 1; s <= 40; s++) {
        const r = runDays(makeLearner(30, s * 101, { [EXACT]: exactB + off }, 0), 5, 20);
        other += r.served.filter((v) => v.item.target !== EXACT).length;
        total += r.served.length;
      }
      expect(other / total).toBeLessThanOrEqual(most);
    }
  }, 120_000);

  it('for readers of every level, the first other question comes only once exact matches are developed at 90%', () => {
    for (const level of [1.5, 2.5, 4.5, 30])
      for (const seed of [101, 202, 303]) {
        const r = runDays(makeLearner(level, seed), 6, 20);
        const first = r.served.findIndex((v) => v.item.target !== EXACT);
        if (first < 0) continue;
        const before = r.served.slice(0, first);
        // The developing answer is in this prefix: 5 right on 2 passages, and 90% of her last 10 (and 20).
        const right = before.filter((v) => v.correct);
        expect(right.length, `${level}/${seed}`).toBeGreaterThanOrEqual(EVIDENCE.correct);
        expect(new Set(right.map((v) => v.item.passageId)).size).toBeGreaterThanOrEqual(2);
        const last10 = before.slice(-10);
        expect(last10.filter((v) => v.correct).length / last10.length, `${level}/${seed}`).toBeGreaterThanOrEqual(RECORD_P_FOUNDATION);
        expect(before.some((v) => v.events?.developed.includes(EXACT)), `${level}/${seed}`).toBe(true);
      }
  });

  it('embedded credit never develops an exact-match skill; it only reviews one already developed', () => {
    const fuzzy = b.byTarget.get('details.fuzzy-match@T0')![0];
    let p: ProgressMap = {};
    for (let i = 0; i < 10; i++) p = applyAnswer(p, fuzzy, true, Date.UTC(2026, 0, 5) + i, {}, b).progress;
    expect(p[EXACT]?.status ?? 'none').not.toBe('reviewing');
  });

  it('two misses within a day on items that build on developed exact matches send her back to them, and the rest waits', () => {
    const T = Date.UTC(2026, 0, 5);
    const exactItems = b.byTarget.get(EXACT)!;
    let p: ProgressMap = {};
    for (let i = 0; i < 10; i++) p = applyAnswer(p, exactItems[i], true, T + i, {}, b).progress;
    expect(p[EXACT].status).toBe('reviewing');
    // Start fuzzy matches on top of it.
    p = applyAnswer(p, b.byTarget.get('details.fuzzy-match@T0')![0], true, T + 20, {}, b).progress;
    expect(p['details.fuzzy-match@T0'].status).toBe('developing');
    const distractors = b.byTarget.get('details.distractors@T0')!;
    p = applyAnswer(p, distractors[0], false, T + 3600_000, {}, b).progress;
    expect(p[EXACT].status).toBe('reviewing');
    const r = applyAnswer(p, distractors[1], false, T + 7200_000, {}, b);
    expect(r.progress[EXACT].status).toBe('developing');
    expect(r.events.lapsed).toContain(EXACT);
    // New work on fuzzy matches waits until exact matches are back.
    const state = { ...emptyLearner(), progress: r.progress };
    const cands = candidates(state, b, T + 7200_000 + 1000);
    expect(cands.some((c) => c.node === 'details.fuzzy-match@T0' && c.mode === 'new')).toBe(false);
    expect(cands.some((c) => c.node === EXACT && c.mode === 'new')).toBe(true);
  });
});

describe('foundational skills (graph.ts FOUNDATIONAL)', () => {
  it('each blocks every skill that embeds it, at its band or above, until it is developed', () => {
    const T = Date.UTC(2026, 0, 5);
    const all = NODES.filter((n) => n.available);
    // Everything developed...
    const full: ProgressMap = Object.fromEntries(all.map((n) => [n.id, { status: 'reviewing', firstSeenAt: T, lastPracticed: T, correct: 9, passages: ['a', 'b'], attemptsTarget: 9, seenTarget: 9, seenComponent: 0, intervalDays: 1, due: T + 9 * 86_400_000, lastReviewAt: T, passedGaps: [], consecutiveMisses: 0, implicitCredit: 0, speed: 1 }]));
    let checked = 0;
    for (const f of all.filter((n) => n.foundational)) {
      // ...except this foundational skill, back to developing with too little evidence.
      const progress = { ...full, [f.id]: { ...full[f.id], status: 'developing' as const, correct: 1, record: [true] } };
      for (const m of all) {
        const w = embedded(m.id).get(f.id);
        if (!w || bandIndex(m.band) < bandIndex(f.band) || embedded(f.id).has(m.id)) continue;
        expect(gatesHeld(m.id, progress, {}, b, T), `${m.id} waits for ${f.id}`).toBe(false);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('every listed step names a real skill', () => {
    for (const f of FOUNDATIONAL) expect(NODES.some((n) => `${n.strand}.${n.step}` === f.step), f.step).toBe(true);
  });
});
