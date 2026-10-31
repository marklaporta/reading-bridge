import { describe, expect, it } from 'vitest';
import { bank, retiredTargets, RETIRE_AT, type RawItem } from '../src/engine/items';
import { NODE } from '../src/graph/graph';
import mined from '../src/content/mined/bank.json';

const raw = (target: string, origin: 'mined' | 'retold'): RawItem =>
  ({ passage: { id: 'p', originalId: 'p', band: 'T2', words: 80, origin }, target, question: {} }) as unknown as RawItem;

describe('mined real-text items', () => {
  it('retire retellings and templates for a skill once it has 20 real-text items', () => {
    const many = Array.from({ length: RETIRE_AT }, () => raw('central.main-idea@T2', 'mined'));
    const few = Array.from({ length: RETIRE_AT - 1 }, () => raw('details.key-details@T2', 'mined'));
    const retired = retiredTargets([...many, ...few, raw('central.main-idea@T2', 'retold')]);
    expect(retired.has('central.main-idea@T2')).toBe(true);
    expect(retired.has('details.key-details@T2')).toBe(false);
  });

  it('every passed mined item is in the bank, valid, with its passage and source', () => {
    const b = bank();
    const items = (mined as { items: { id: string; target: string }[] }).items;
    for (const m of items.filter((x) => NODE[x.target]?.available)) {
      expect(b.items.some((i) => i.origin === 'mined' && i.target === m.target), m.id).toBe(true);
    }
    for (const item of b.items.filter((i) => i.origin === 'mined')) {
      expect(b.passages.get(item.passageId)?.sourceUrl).toMatch(/^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/);
      expect(item.question.choices[item.question.answer].lure).toBeUndefined();
    }
  });
});
