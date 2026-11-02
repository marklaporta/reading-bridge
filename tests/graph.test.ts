import { describe, expect, it } from 'vitest';
import { BANDS, bandIndex, DEPENDENTS, gates, levelNode, NODE, NODES, SAT_TYPES, STRANDS } from '../src/graph/graph';

describe('skill graph', () => {
  it('has about 120 nodes up to T7, with stable unique ids', () => {
    expect(NODES.length).toBeGreaterThanOrEqual(100);
    expect(new Set(NODES.map((n) => n.id)).size).toBe(NODES.length);
    for (const n of NODES) expect(n.id).toMatch(/^[a-z]+\.[a-z-]+@T[0-7]$/);
    expect(NODES.some((n) => n.band === 'T7')).toBe(true);
    for (const s of STRANDS) expect(NODES.some((n) => n.strand === s), s).toBe(true);
  });

  it('every prerequisite exists, and there are no cycles', () => {
    for (const n of NODES) for (const p of n.prereqs) expect(NODE[p.id], `${n.id} <- ${p.id}`).toBeDefined();
    const state = new Map<string, number>();
    const visit = (id: string): void => {
      if (state.get(id) === 2) return;
      expect(state.get(id), `cycle at ${id}`).not.toBe(1);
      state.set(id, 1);
      for (const p of NODE[id].prereqs) visit(p.id);
      state.set(id, 2);
    };
    NODES.forEach((n) => visit(n.id));
  });

  it('the same skill one band lower is a full-weight prerequisite', () => {
    const n = NODE['central.main-idea@T3'];
    expect(n.prereqs).toContainEqual({ id: 'central.main-idea@T2', weight: 1, kind: 'band', gate: true });
    expect(NODE['central.main-idea@T2'].prereqs.some((p) => p.id.startsWith('details.key-details') && p.weight < 1)).toBe(true);
    expect(DEPENDENTS['central.main-idea@T2']).toContain('central.main-idea@T3');
  });

  it('has items for about the first 35 nodes (T0 to T3) and none above T3', () => {
    const available = NODES.filter((n) => n.available);
    expect(available.length).toBeGreaterThanOrEqual(30);
    for (const n of available) expect(BANDS.indexOf(n.band)).toBeLessThanOrEqual(3);
  });

  it('every prerequisite is at the same band or one below, so backing up is one step at a time', () => {
    for (const n of NODES)
      for (const p of n.prereqs) {
        const gap = bandIndex(n.band) - bandIndex(NODE[p.id].band);
        expect(gap, `${n.id} <- ${p.id}`).toBeGreaterThanOrEqual(0);
        expect(gap, `${n.id} <- ${p.id}`).toBeLessThanOrEqual(1);
      }
  });

  it('every node leans on literal understanding at its band, or is one of the foundations it rests on', () => {
    const foundations = ['details.exact-match', 'details.fuzzy-match', 'details.distractors', 'details.find-stated', 'details.key-details', 'words.same-meaning', 'sentences.who-or-what', 'sentences.linking-words', 'sentences.sentence-meaning'];
    for (const n of NODES) {
      // The ladder's first rung is where reading starts.
      if (n.id === 'details.exact-match@T0') continue;
      expect(n.prereqs.length, n.id).toBeGreaterThan(0);
      // Grammar and punctuation work on a sentence or two, not a passage.
      if (!foundations.includes(`${n.strand}.${n.step}`) && n.strand !== 'conventions') expect(n.prereqs.some((p) => p.id === levelNode(n.band)), n.id).toBe(true);
    }
  });

  it('every node has a skill to step back to besides an easier text, except the starting skills', () => {
    // Vocabulary is the floor (below it is decoding), and the ladder's first rung is reading the sentence's own words.
    const starts = ['words.same-meaning', 'characters.who-feels@T0', 'pov.said-vs-true@T0', 'details.exact-match@T0'];
    const bare = NODES.filter((n) => !n.prereqs.some((p) => p.kind === 'step' || p.kind === 'key')).map((n) => n.id);
    expect(bare.filter((id) => !starts.some((s) => id.startsWith(s)))).toEqual([]);
  });

  it('gates are the band edge and strong needs only', () => {
    for (const n of NODES) for (const p of gates(n)) expect(p.kind === 'band' || p.weight >= 0.4, `${n.id} <- ${p.id}`).toBe(true);
  });

  it('ends in every SAT Reading and Writing question type, conventions included (SAT ready means a perfect score)', () => {
    const at7 = new Set(NODES.filter((n) => n.band === 'T7' && n.sat).map((n) => n.sat));
    for (const t of SAT_TYPES) expect(at7.has(t), t).toBe(true);
  });
});

describe('perfect-score skills', () => {
  it('has grammar and punctuation and answering strategy, built on reading skills', () => {
    for (const id of ['conventions.joining-clauses@T7', 'conventions.modifiers@T7', 'strategy.close-calls@T7', 'strategy.on-the-clock@T7', 'strategy.find-the-part@T3', 'strategy.why-wrong@T3'])
      expect(NODE[id], id).toBeDefined();
    expect(NODE['strategy.close-calls@T5'].prereqs.some((p) => p.id === 'strategy.why-wrong@T5' && p.gate)).toBe(true);
    expect(NODE['conventions.agreement@T2'].prereqs.some((p) => p.id === 'sentences.who-or-what@T2')).toBe(true);
  });
});
