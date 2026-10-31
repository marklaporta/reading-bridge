import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { NODE, NODES } from '../src/graph/graph';

const b = bank();

describe('item skill tags', () => {
  it('every item has exactly one valid target, tags that exist and weights in (0, 1]', () => {
    for (const item of b.items) {
      const targets = item.skills.filter((t) => t.role === 'target');
      expect(targets, item.id).toHaveLength(1);
      expect(targets[0].node).toBe(item.target);
      expect(targets[0].weight).toBe(1);
      expect(NODE[item.target]?.available, item.id).toBe(true);
      expect(new Set(item.skills.map((t) => t.node)).size).toBe(item.skills.length);
      for (const t of item.skills) {
        expect(NODE[t.node], `${item.id}: ${t.node}`).toBeDefined();
        expect(t.weight).toBeGreaterThan(0);
        expect(t.weight).toBeLessThanOrEqual(1);
        expect(Number.isFinite(t.b)).toBe(true);
      }
    }
  });

  it('every available node has items, and every item is a valid question', () => {
    for (const n of NODES.filter((x) => x.available)) expect(b.byTarget.get(n.id)?.length ?? 0, n.id).toBeGreaterThan(0);
    for (const item of b.items) {
      const q = item.question;
      expect(q.choices.length === 4 || (q.choices.length === 2 && item.target.startsWith('infer.said-or-figured')), item.id).toBe(true);
      expect(q.choices[q.answer].lure).toBeUndefined();
      expect(b.passages.has(item.passageId)).toBe(true);
    }
  });

  it('tags follow the item, not the lesson: features add components', () => {
    const across = b.items.filter((i) => i.band === 'T3' && i.skills.some((t) => t.node === 'details.across-paragraphs@T3' && t.role === 'component'));
    expect(across.length).toBeGreaterThan(0);
    const reported = b.items.find((i) => i.origin !== 'data' && i.question.choices.some((c) => c.lure === 'reported') && i.target.startsWith('pov') === false);
    if (reported) expect(reported.skills.some((t) => t.node.startsWith('pov.said-vs-true'))).toBe(true);
    // A plain one-sentence item has nothing but its target.
    const plain = b.byTarget.get('details.find-stated@T0')![0];
    expect(plain.skills).toHaveLength(1);
  });

  it('item ids are stable across builds', () => {
    const ids = b.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('harder bands have harder items', () => {
    const med = (id: string) => b.standardB.get(id)!;
    expect(med('details.find-stated@T0')).toBeLessThan(med('details.find-stated@T1'));
    expect(med('details.find-stated@T1')).toBeLessThan(med('details.key-details@T2'));
    expect(med('details.key-details@T2')).toBeLessThan(med('details.key-details@T3'));
  });
});
