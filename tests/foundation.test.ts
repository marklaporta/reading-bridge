// Mark: if a reader can't pick out an exact word match in a sentence, she shouldn't move
// on. The one-sentence ladder's rungs need 90% on her last 10 answers, nothing else is
// served before exact matches are developed, and what builds on them waits if they slip.
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { applyAnswer, EVIDENCE, gatesHeld, satisfied, type ProgressMap } from '../src/engine/srs';
import { bandIndex, embedded, FOUNDATIONAL, levelNode, NODE, NODES, T2_BRIDGE } from '../src/graph/graph';
import { emptyLearner, recordAnswer } from '../src/engine/learner';
import { candidates, NEW_P, nextBlock, type SessionContext } from '../src/engine/scheduler';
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
    for (const [off, most] of [[0, 0.11], [0.405, 0.35]] as const) {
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
        expect(last10.filter((v) => v.correct).length / last10.length, `${level}/${seed}`).toBeGreaterThanOrEqual(0.9);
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
  it('only the three T0 rungs use 90%; every other foundation uses 85%', () => {
    const rungs = ['details.exact-match@T0', 'details.fuzzy-match@T0', 'details.distractors@T0'];
    expect(NODES.filter((n) => n.foundationBar === 0.9).map((n) => n.id)).toEqual(rungs);
    for (const n of NODES) expect(n.foundationBar, n.id).toBe(n.foundational ? rungs.includes(n.id) ? 0.9 : 0.85 : undefined);
    const additions = {
      'infer.figure-out': ['T2', 'T3', 'T4', 'T5'],
      'infer.strongest-inference': ['T5', 'T6'],
      'pov.author-purpose': ['T6'],
      'central.main-idea': ['T2', 'T6'],
      'sentences.linking-words': ['T6'],
      'details.across-paragraphs': ['T3'],
      'conventions.commas': ['T2', 'T3'],
      'infer.feelings-from-actions': ['T1'],
      'characters.sequence-cause': ['T2'],
    };
    for (const [step, bands] of Object.entries(additions)) expect(NODES.filter((n) => n.foundational && `${n.strand}.${n.step}` === step).map((n) => n.band), step).toEqual(bands);
  });

  it('develops each foundation at its own bar over both the full record and the last 10', () => {
    const T = Date.UTC(2026, 0, 5);
    for (const n of NODES.filter((n) => n.foundational && n.available)) {
      const item = b.byTarget.get(n.id)![0];
      const fresh = applyAnswer({}, item, true, T, {}, b).progress[n.id];
      for (const right of [16, 17, 18]) {
        const record = Array.from({ length: 20 }, (_, i) => i >= 20 - right);
        const progress: ProgressMap = { [n.id]: { ...fresh, correct: right, passages: ['a', 'b'], record, probePassed: true, probedAt: T } };
        const meetsBar = right / 20 >= n.foundationBar!;
        expect(satisfied(n.id, progress, {}, b, T), `${n.id}: ${right}/20`).toBe(meetsBar);
        // Replay the final right answer through development, with the same resulting record.
        const before = { [n.id]: { ...progress[n.id], correct: right - 1, record: record.slice(0, -1) } };
        expect(applyAnswer(before, item, true, T + 1, {}, b).events.developed.includes(n.id), `${n.id}: ${right}/20`).toBe(meetsBar);
      }
      const recentMisses = [...Array<boolean>(17).fill(true), false, false, false];
      const progress: ProgressMap = { [n.id]: { ...fresh, correct: 17, passages: ['a', 'b'], record: recentMisses } };
      expect(satisfied(n.id, progress, {}, b, T), `${n.id}: 7/10 recently`).toBe(false);
    }
  });

  it('pitches new work at each foundation bar, including when its gateway priority is boosted', () => {
    const T = Date.UTC(2026, 0, 5);
    const full: ProgressMap = Object.fromEntries(NODES.filter((n) => n.available).map((n) => {
      const p = applyAnswer({}, b.byTarget.get(n.id)![0], true, T, {}, b).progress[n.id];
      return [n.id, { ...p, status: 'reviewing', correct: 20, passages: ['a', 'b'], recentTarget: [true, true], due: T + 86_400_000 }];
    }));
    for (const n of NODES.filter((n) => n.available)) {
      const progress: ProgressMap = { ...full, [n.id]: { ...full[n.id], status: 'developing', correct: 1, record: [true] } };
      const cs = candidates({ ...emptyLearner(), progress }, b, T).filter((c) => c.node === n.id && c.mode === 'new' && !c.probe);
      expect(cs, n.id).toHaveLength(1);
      expect(cs[0].pTarget, n.id).toBe(n.foundationBar ?? NEW_P);
    }
    const id = 'details.key-details@T2';
    const progress: ProgressMap = { ...full, [id]: { ...full[id], status: 'developing', correct: 1, record: [true] } };
    delete progress['details.key-details@T3'];
    const gateway = candidates({ ...emptyLearner(), progress }, b, T).find((c) => c.node === id && c.mode === 'new' && !c.probe)!;
    expect(gateway.priority).toBeGreaterThan(0.6 + 0.1 * bandIndex(NODE[id].band));
    expect(gateway.pTarget).toBe(0.85);
  });

  it('no two foundational skills embed each other', () => {
    const foundations = NODES.filter((n) => n.foundational);
    for (const [i, a] of foundations.entries())
      for (const other of foundations.slice(i + 1)) expect(embedded(a.id).has(other.id) && embedded(other.id).has(a.id), `${a.id} / ${other.id}`).toBe(false);
  });

  it('each blocks every skill that embeds it, at its band or above, until it is developed', () => {
    const T = Date.UTC(2026, 0, 5);
    const all = NODES.filter((n) => n.available);
    // Everything developed...
    const full: ProgressMap = Object.fromEntries(all.map((n) => [n.id, { status: 'reviewing', firstSeenAt: T, lastPracticed: T, correct: 9, passages: ['a', 'b'], recentTarget: [true, true], attemptsTarget: 9, seenTarget: 9, seenComponent: 0, intervalDays: 1, due: T + 9 * 86_400_000, lastReviewAt: T, passedGaps: [], consecutiveMisses: 0, implicitCredit: 0, speed: 1 }]));
    let checked = 0;
    for (const f of all.filter((n) => n.foundational)) {
      // ...except this foundational skill, back to developing with too little evidence.
      const progress = { ...full, [f.id]: { ...full[f.id], status: 'developing' as const, correct: 1, record: [true] } };
      for (const m of all) {
        // Bridge practice opens on T2 literal understanding alone; its supporting
        // links guide questions without introducing another foundational ladder.
        if ((T2_BRIDGE as readonly string[]).includes(m.id) && f.id !== levelNode('T2')) continue;
        const w = embedded(m.id).get(f.id);
        if (!w || bandIndex(m.band) < bandIndex(f.band) || embedded(f.id).has(m.id)) continue;
        expect(gatesHeld(m.id, progress, {}, b, T), `${m.id} waits for ${f.id}`).toBe(false);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('every listed step names a real skill', () => {
    expect(new Set(FOUNDATIONAL.map((f) => f.step)).size).toBe(FOUNDATIONAL.length);
    for (const f of FOUNDATIONAL) {
      expect(NODES.some((n) => `${n.strand}.${n.step}` === f.step), f.step).toBe(true);
      expect(f.why.length, f.step).toBeGreaterThan(0);
    }
  });
});
