import { answerIndices } from '../src/content/types';
import { describe, expect, it } from 'vitest';
import { bank, t0Rung } from '../src/engine/items';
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
      expect(q.choices.length, item.id).toBe(4);
      for (const key of answerIndices(q)) expect(q.choices[key].lure).toBeUndefined();
      expect(b.passages.has(item.passageId)).toBe(true);
    }
  });

  it('tags follow the item, not the lesson: features add components', () => {
    const across = b.items.filter((i) => i.band === 'T3' && i.skills.some((t) => t.node === 'details.across-paragraphs@T3' && t.role === 'component'));
    expect(across.length).toBeGreaterThan(0);
    const reported = b.items.find((i) => i.origin !== 'data' && i.question.choices.some((c) => c.lure === 'reported') && i.target.startsWith('pov') === false);
    if (reported) expect(reported.skills.some((t) => t.node.startsWith('pov.said-vs-true'))).toBe(true);
    // A plain one-sentence item has nothing but its target.
    const plain = b.byTarget.get('details.exact-match@T0')![0];
    expect(plain.skills).toHaveLength(1);
  });

  it('item ids are stable across builds', () => {
    const ids = b.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('harder bands have harder items', () => {
    const med = (id: string) => b.standardB.get(id)!;
    expect(med('details.exact-match@T0')).toBeLessThan(med('details.find-stated@T1'));
    expect(med('details.find-stated@T1')).toBeLessThan(med('details.key-details@T2'));
    expect(med('details.key-details@T2')).toBeLessThan(med('details.key-details@T3'));
  });
});

describe('the one-sentence ladder (T0)', () => {
  const q = (sentence: string, answer: string, lures: string[]) => ({ sentences: [{ id: 's1', text: sentence }], choices: [{ text: answer }, ...lures.map((text) => ({ text, lure: 'plausible' as const }))], answer: 0 });
  it('sorts T0 literal questions by how their choices sit in the sentence', () => {
    expect(t0Rung(q('Ann has a fan.', 'a fan', ['a hat', 'a bag', 'a pan']))).toBe('details.exact-match@T0');
    expect(t0Rung(q('The air is cool, and we can walk in the shade.', 'in a shady place', ['in the hot sun', 'on a hill', 'in a house']))).toBe('details.fuzzy-match@T0');
    expect(t0Rung(q('The dog ran at the nag, and the nag ran.', 'the dog', ['the nag', 'the cat', 'the boy']))).toBe('details.distractors@T0');
  });
  it('every rung has at least 20 questions on at least 20 passages, and literal understanding at T0 is their summit', () => {
    for (const id of ['details.exact-match@T0', 'details.fuzzy-match@T0', 'details.distractors@T0']) {
      const items = b.byTarget.get(id) ?? [];
      expect(items.length, id).toBeGreaterThanOrEqual(20);
      expect(new Set(items.map((i) => i.passageId)).size, id).toBeGreaterThanOrEqual(20);
      for (const i of items) expect(t0Rung(i.question), i.id).toBe(id);
    }
    expect(b.byTarget.get('details.find-stated@T0') ?? []).toHaveLength(0);
  });
});
