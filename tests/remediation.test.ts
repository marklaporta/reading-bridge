import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { afterAnswer, emptyRemediation, logAnswer, pausedNodes, remediationTargets, trigger, type LogEntry } from '../src/engine/remediation';
import { makeLearner, remediationLoop, runDays } from './helpers/sim';
import { NODES } from '../src/graph/graph';

const b = bank();
const entry = (correct: boolean, predicted = 0.8, blame: Record<string, number> = {}): LogEntry => ({ itemId: `i${Math.random()}`, correct, asTarget: true, predicted, blame, at: 0 });

describe('trigger', () => {
  it('3 misses in the last 5 tries', () => {
    expect(trigger([entry(false), entry(true), entry(false), entry(true), entry(false)])).toMatch(/3 misses/);
  });
  it('2 misses in a row on items she was expected to get', () => {
    expect(trigger([entry(true), entry(false, 0.8), entry(false, 0.8)])).toBeTruthy();
    expect(trigger([entry(true), entry(false, 0.6), entry(false, 0.6)])).toBeUndefined();
  });
  it('one isolated miss is a slip', () => {
    expect(trigger([entry(true), entry(true), entry(false), entry(true), entry(true)])).toBeUndefined();
  });
});

describe('episodes', () => {
  const target = 'central.main-idea@T2';
  const weak = 'details.key-details@T2';
  const est = { [target]: { theta: 1, variance: 0.3, updatedAt: 0 }, [weak]: { theta: -1, variance: 0.3, updatedAt: 0 } };
  const tags = [{ node: target, weight: 1, role: 'target' }, { node: weak, weight: 0.6, role: 'component' }];
  const missLog = (n: number) => {
    let log = {};
    for (let i = 0; i < n; i++) log = logAnswer(log, { itemId: `m${i}`, correct: false, predicted: 0.8, blame: { [target]: 0.3, [weak]: 0.7 }, at: i }, tags);
    return log;
  };

  it('diagnoses the component that took most of the blame and pauses the flagged node', () => {
    const s = afterAnswer({ ...emptyRemediation(), log: missLog(3) }, { target, correct: false }, est, {}, b, 10, () => 'e1');
    expect(s.episodes).toHaveLength(1);
    expect(s.episodes[0].weak).toEqual([weak]);
    expect(pausedNodes(s).has(target)).toBe(true);
    expect(remediationTargets(s)[0]).toMatchObject({ node: weak, pTarget: 0.85, reason: 'shore-up' });
  });

  it('with no component standing out, drops to easier items on the node itself', () => {
    let log = {};
    for (let i = 0; i < 3; i++) log = logAnswer(log, { itemId: `m${i}`, correct: false, predicted: 0.8, blame: { [target]: 1 }, at: i }, [tags[0]]);
    const s = afterAnswer({ ...emptyRemediation(), log }, { target, correct: false }, { [target]: est[target] }, {}, b, 10, () => 'e1');
    expect(s.episodes[0].stage).toBe('easier');
    expect(remediationTargets(s)[0]).toMatchObject({ node: target, reason: 'easier' });
  });

  it('caps depth at 3 and never revisits a node in one chain', () => {
    let s = { ...emptyRemediation() };
    const chain = ['central.main-idea@T2', 'details.key-details@T2', 'details.find-stated@T1', 'details.find-stated@T0', 'words.same-meaning@T0'];
    for (let d = 0; d < chain.length - 1; d++) {
      const [node, below] = [chain[d], chain[d + 1]];
      let log = s.log;
      for (let i = 0; i < 3; i++) log = logAnswer(log, { itemId: `${node}${i}`, correct: false, predicted: 0.8, blame: { [node]: 0.2, [below]: 0.8 }, at: i }, [{ node, weight: 1, role: 'target' }, { node: below, weight: 0.6, role: 'component' }]);
      s = afterAnswer({ ...s, log }, { target: node, correct: false }, {}, {}, b, 10 + d, () => `e${d}`);
    }
    expect(s.episodes.length).toBe(3);
    expect(Math.max(...s.episodes.map((e) => e.depth))).toBe(3);
    const visited = s.episodes[s.episodes.length - 1].visited;
    expect(new Set(visited).size).toBe(visited.length);
  });

  it('logs suspected mis-tagging when the node fails again after its components were fixed', () => {
    const fixedState = { ...emptyRemediation(), log: missLog(3), fixed: { [target]: { components: [weak], at: 0 } } };
    const progress = { [weak]: { status: 'reviewing' } } as never;
    const strong = { ...est, [weak]: { theta: 5, variance: 0.1, updatedAt: 0 } };
    const s = afterAnswer(fixedState, { target, correct: false }, strong, progress, b, 10, () => 'e1');
    expect(s.suspects).toHaveLength(1);
    expect(s.suspects[0]).toMatchObject({ node: target, components: [weak] });
  });
});

describe('simulated remediation', () => {
  // A reader strong everywhere except one component skill, with a model that has
  // not noticed yet. Normal practice also brings the weak skill back now and then.
  const X = 'pov.who-is-telling@T1';
  const C = 'infer.feelings-from-actions@T1';
  const runs = [1, 2, 3, 4, 5, 6].map((s) => {
    const l = makeLearner(4.5, s * 13, {}, 0.15);
    const est: Record<string, { theta: number; variance: number; updatedAt: number }> = {};
    for (const n of NODES.filter((x) => x.available)) {
      est[n.id] = { theta: b.standardB.get(n.id)! + 2.5, variance: 0.3, updatedAt: 0 };
      l.truth[n.id] = b.standardB.get(n.id)! + 3;
    }
    l.truth[C] = b.standardB.get(C)! - 2;
    est[C] = { theta: b.standardB.get(C)! + 1.2, variance: 0.6, updatedAt: 0 };
    return remediationLoop(l, X, C, est, 300);
  });

  it('blame on misses lands on the truly weak component (among the components) after warm-up', () => {
    const misses = runs.flatMap((r) => r.log.slice(40).filter((x) => !x.correct && x.node === X));
    const landed = misses.filter((x) => Object.entries(x.blame).filter(([k]) => k !== X).sort((a, b) => b[1] - a[1])[0]?.[0] === C);
    expect(misses.length).toBeGreaterThan(10);
    // About 0.7; it moves a few points with the item mix (0.69 after the content screen).
    expect(landed.length / misses.length).toBeGreaterThan(0.65);
  });

  it('remediation targets the weak component in most episodes, it recovers, and the flagged node comes back', () => {
    const withWeak = runs.flatMap((r) => r.episodes.filter((e) => e.node === X && e.weak.length));
    expect(withWeak.length).toBeGreaterThan(0);
    expect(withWeak.filter((e) => e.weak.includes(C)).length / withWeak.length).toBeGreaterThan(0.7);
    const recovered = runs.filter((r) => r.state.remediation.fixed[X]?.components.includes(C));
    expect(recovered.length).toBeGreaterThanOrEqual(3);
    for (const r of recovered) {
      const fixedAt = r.log.findIndex((x, i) => i > 0 && x.node === X && x.reason === 'remediation');
      expect(fixedAt, 'returned to the flagged node').toBeGreaterThan(0);
    }
  });

  it('a learner who only slips never triggers', () => {
    const l = makeLearner(9, 77);
    const { state } = runDays(l, 3, 25);
    expect(state.remediation.episodes.length + Object.keys(state.remediation.fixed).length).toBe(0);
  });
});
