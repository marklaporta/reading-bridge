import { describe, expect, it } from 'vitest';
import { BANDS, DEPENDENTS, NODE, NODES, STRANDS } from '../src/graph/graph';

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
    expect(n.prereqs).toContainEqual({ id: 'central.main-idea@T2', weight: 1, kind: 'band' });
    expect(NODE['central.main-idea@T2'].prereqs.some((p) => p.id.startsWith('details.key-details') && p.weight < 1)).toBe(true);
    expect(DEPENDENTS['central.main-idea@T2']).toContain('central.main-idea@T3');
  });

  it('has items for about the first 35 nodes (T0 to T3) and none above T3', () => {
    const available = NODES.filter((n) => n.available);
    expect(available.length).toBeGreaterThanOrEqual(30);
    for (const n of available) expect(BANDS.indexOf(n.band)).toBeLessThanOrEqual(3);
  });
});
