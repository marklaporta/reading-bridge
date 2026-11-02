// Pacing follows demonstrated progress only (Mark's rule): no grade, age, clock or
// band ceiling holds back a reader who keeps passing. Missing content is the only
// thing allowed to slow the climb.
import { describe, expect, it } from 'vitest';
import { BANDS } from '../src/graph/graph';
import { EVIDENCE, evidenceNeed } from '../src/engine/srs';
import { LENGTH_FALLBACK } from '../src/engine/scheduler';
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
    // About 44 since the one-sentence ladder (3 rungs of 5 right before T1); about 55 with
    // the strand balance (grammar and other strands kept in step).
    expect(first.T3).toBeLessThanOrEqual(60);
    expect(first.T7).toBeLessThan(400);
  });

  it('is never held to one band for a day by a clock (bands open while she keeps passing)', () => {
    for (let i = 1; i < 6; i++) expect(first[BANDS[i]] - first[BANDS[i - 1]], BANDS[i]).toBeLessThanOrEqual(40);
  });
});

describe('evidence before advancing (Mark: two right in a row is not enough)', () => {
  const r = runDays(makeLearner(30, 3), 1, 40);

  // Mark: confirm exact matches, then the same idea in other words, then wrong choices
  // taken from the sentence, each on one sentence, before any longer text.
  it('climbs the one-sentence ladder in order, each rung with 5 right on 2 passages, before T1', () => {
    const firstAbove = r.served.findIndex((v) => v.item.band !== 'T0');
    expect(firstAbove).toBeGreaterThanOrEqual(3 * EVIDENCE.correct);
    for (const v of r.served.slice(0, firstAbove)) expect(v.item.question.sentences).toHaveLength(1);
    const rungs = ['details.exact-match@T0', 'details.fuzzy-match@T0', 'details.distractors@T0'];
    const firstOn = rungs.map((id) => r.served.findIndex((v) => v.item.target === id));
    expect(firstOn[0]).toBeLessThan(firstOn[1]);
    expect(firstOn[1]).toBeLessThan(firstOn[2]);
    for (const id of rungs) {
      const right = r.served.slice(0, firstAbove).filter((v) => v.item.target === id && v.correct);
      expect(right.length, id).toBeGreaterThanOrEqual(EVIDENCE.correct);
      expect(new Set(right.map((v) => v.item.passageId)).size, id).toBeGreaterThanOrEqual(2);
    }
  });

  it('no skill counts as developed on fewer right answers than it needs (5 on 2 passages, or what a thin skill has)', () => {
    const b = bank();
    for (const [id, p] of Object.entries(r.state.progress)) {
      if (p.status !== 'reviewing' && p.status !== 'confirmed') continue;
      if (p.placedAt !== undefined) continue;
      expect(p.correct, id).toBeGreaterThanOrEqual(evidenceNeed(b, id).correct);
      expect(p.passages.length, id).toBeGreaterThanOrEqual(evidenceNeed(b, id).passages);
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

  it('strong and average readers never get a passage more than LENGTH_FALLBACK times their recent longest', () => {
    // LENGTH_STEP (1.6) as a rule; up to LENGTH_FALLBACK (2.5) when a skill has nothing shorter.
    for (const lv of [4.5, 2.5]) expect(worstJump(runDays(makeLearner(lv, 101), 8, 20).served)).toBeLessThanOrEqual(LENGTH_FALLBACK + 1e-9);
  });

  // 2.57 since the one-sentence ladder holds her on short items longer before T1.
  it('even a perfect reader, who can run out of short enough items, stays within 3 times', () => {
    expect(worstJump(runDays(makeLearner(30, 7), 15, 40).served)).toBeLessThanOrEqual(3);
  });
});

describe('the length cap never closes a skill', () => {
  // (Average readers, since foundational skills need 90%, often stay below T2 for 160
  // questions: see the foundational-skills report. Strong readers show the cap opens.)
  it('strong readers reach T2 within about two sessions (median of 20), all within 160 questions', () => {
    const firsts = Array.from({ length: 20 }, (_, i) => runDays(makeLearner(4.5, (i + 1) * 101), 8, 20).served.findIndex((v) => v.item.band === 'T2'));
    const sorted = firsts.map((f) => (f < 0 ? Infinity : f)).sort((a, b) => a - b);
    expect(sorted[10]).toBeLessThanOrEqual(40);
    expect(firsts.filter((f) => f < 0)).toHaveLength(0);
  }, 120_000);
});

describe('strands keep in step with her reading level', () => {
  const r = runDays(makeLearner(30, 7), 15, 40);
  const share = (served: typeof r.served, strand: string) => served.filter((v) => v.item.strand === strand).length / served.length;
  it('grammar (about half the SAT writing questions) gets a real share, and strategy is held to about 15% before T5', () => {
    expect(share(r.served, 'conventions')).toBeGreaterThanOrEqual(0.1);
    const t5 = r.served.findIndex((v) => v.item.band === 'T5');
    expect(share(r.served.slice(0, t5 < 0 ? r.served.length : t5), 'strategy')).toBeLessThanOrEqual(0.15);
  });
});
