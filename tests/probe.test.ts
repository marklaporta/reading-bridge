// Placement probes: a key-details question one band above the highest band she has
// reached, offered at a predicted 0.7 or more; a pass opens that band once the level
// node has 5 right answers on 2 passages (EVIDENCE).
import { describe, expect, it } from 'vitest';
import { levelNode, NODE } from '../src/graph/graph';
import { bank } from '../src/engine/items';
import { emptyLearner, recordAnswer } from '../src/engine/learner';
import { predict } from '../src/engine/model';
import { probeNode, PROBE_P } from '../src/engine/scheduler';
import { DAY, EVIDENCE, reachedBand, satisfied } from '../src/engine/srs';
import { makeLearner, runDays, runSession } from './helpers/sim';

const b = bank();
const T0 = Date.UTC(2026, 0, 5);
const median = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

describe('placement probe', () => {
  it('probes only level nodes, at 0.7 or more, one band above the highest reached', () => {
    const l = makeLearner(4.5, 11);
    let state = emptyLearner();
    let t = T0;
    let probes = 0;
    for (let i = 0; i < 40; i++) {
      const reach = reachedBand(state.progress, state.estimates, b, t);
      const r = runSession(l, state, 1, t);
      const v = r.served[0];
      if (v.probe) {
        probes++;
        expect(v.item.target).toBe(levelNode(v.item.band));
        expect(['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].indexOf(v.item.band)).toBe(reach + 1);
        expect(v.predicted).toBeGreaterThanOrEqual(PROBE_P - 1e-9);
        // A pass opens the band, but only on enough right answers.
        const p = r.state.progress[v.item.target];
        if (v.correct && p.correct >= EVIDENCE.correct && p.passages.length >= EVIDENCE.passages) expect(satisfied(v.item.target, r.state.progress, r.state.estimates, b, r.end)).toBe(true);
        if (p.correct < EVIDENCE.correct || p.passages.length < EVIDENCE.passages) expect(satisfied(v.item.target, r.state.progress, r.state.estimates, b, r.end)).toBe(false);
      }
      state = r.state;
      t = r.end;
    }
    expect(probes).toBeGreaterThan(0);
  });

  it('waits a day before probing a band again after a miss', () => {
    const l = makeLearner(4.5, 5);
    // Answer one question at a time until a probe is due.
    let state = emptyLearner();
    let now = T0;
    let id: string | undefined;
    for (let i = 0; i < 60 && !id; i++) {
      const r = runSession(l, state, 1, now);
      state = r.state;
      now = r.end;
      id = probeNode(state, b, now);
    }
    expect(id).toBeDefined();
    const item = [...(b.byTarget.get(id!) ?? [])].sort((x, y) => predict(state.estimates, y, now) - predict(state.estimates, x, now))[0];
    state = recordAnswer(state, item, { correct: false, rapid: false, slow: false, now, probe: true }, b).state;
    expect(probeNode(state, b, now + DAY / 2)).not.toBe(id);
    expect(satisfied(id!, state.progress, state.estimates, b, now)).toBe(false);
    expect(probeNode(state, b, now + DAY + 1)).toBe(id);
    expect(NODE[id!].step === 'find-stated' || NODE[id!].step === 'key-details').toBe(true);
  });

  // About 9 before the evidence rule (2 right could open a band); about 34 at 5 right on 2
  // passages; about 45 with the one-sentence ladder.
  it('a strong reader reaches grade 3 texts in about 50 questions (median of 9 learners)', () => {
    const firsts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => runDays(makeLearner(4.5, s * 101), 3, 20).served.findIndex((v) => v.item.band === 'T3'));
    // 5 of 9 within 60 questions since literal understanding is foundational (90% to develop):
    // a strong reader at about 87% on T2 literal questions stays on them.
    expect(firsts.filter((f) => f >= 0).length).toBeGreaterThanOrEqual(5);
    expect(median(firsts.map((f) => (f < 0 ? Infinity : f)))).toBeLessThanOrEqual(55);
  });
});
