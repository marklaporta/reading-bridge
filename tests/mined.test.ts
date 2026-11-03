import { answerIndices } from '../src/content/types';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bank, EXCLUDED, retiredTargets, RETIRE_AT, type RawItem } from '../src/engine/items';
import { NODE } from '../src/graph/graph';
import mined from '../src/content/mined/bank.json';

const raw = (target: string, origin: 'mined' | 'retold'): RawItem =>
  ({ passage: { id: 'p', originalId: 'p', band: 'T2', words: 80, origin }, target, question: {} }) as unknown as RawItem;

describe('mined real-text items', () => {
  it('keeps the contextual pull meaning of draw in the served cart item', () => {
    const item = mined.items.find((i) => i.id === 'mcguffey-first-reader-t0-072-r1-q1');
    expect(item?.answer).toBe('pull the cart');
    expect(item?.lures).toContainEqual(['make a picture', 'plausible']);
    expect(item?.lures).toHaveLength(3);
    expect(item?.explain).toContain('draw means pull');
  });

  it('replaces the overlapping iridescence definitions with a contextual homely question', () => {
    const item = mined.items.find((i) => i.id === 'burgess-bird-book-t2-014-q1');
    expect(item?.prompt).toBe('What does "homely" mean here?');
    expect(item?.answer).toBe('plain and not pretty');
    expect(item?.lures).toContainEqual(['warm and cozy', 'close']);
    expect(item?.lures).toHaveLength(3);
    expect(item?.evidence).toEqual(['s6', 's8']);
  });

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
    for (const m of items.filter((x) => NODE[x.target]?.available && !EXCLUDED.has((x as { passageId?: string }).passageId ?? ''))) {
      expect(b.items.some((i) => i.origin === 'mined' && i.target === m.target), m.id).toBe(true);
    }
    for (const item of b.items.filter((i) => i.origin === 'mined')) {
      expect(b.passages.get(item.passageId)?.sourceUrl).toMatch(/^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/);
      for (const key of answerIndices(item.question)) expect(item.question.choices[key].lure).toBeUndefined();
    }
  });
});

describe('mined passages (scripts/mine/mine.mjs output)', () => {
  const t7 = (JSON.parse(readFileSync('src/content/mined/T7.json', 'utf8')) as { passages: { id: string; book: string; paragraphs: string[][] }[] }).passages;
  const stats = JSON.parse(readFileSync('src/content/mined/stats.json', 'utf8'));
  const text = (p: { paragraphs: string[][] }) => p.paragraphs.flat().join(' ');

  it('short founding documents produce passages', () => {
    for (const book of ['declaration-of-independence', 'gettysburg-address', 'lincoln-second-inaugural', 'declaration-of-sentiments', 'us-constitution'])
      expect(t7.some((p) => p.book === book), book).toBe(true);
    expect(t7.find((p) => p.id === 'us-constitution-t7-preamble')?.paragraphs[0][0]).toMatch(/^We the people/);
    expect(t7.some((p) => p.book === 'declaration-of-independence' && text(p).startsWith('We hold these truths'))).toBe(true);
  });

  it('strips title and dateline lines from short documents', () => {
    expect(text(t7.find((p) => p.id === 'gettysburg-address-t7-001')!)).toMatch(/^Four score/);
  });

  it('keeps one copy of text found in two books, from the more specific one', () => {
    expect(stats.T7.duplicatesDropped).toEqual(['walden-t7-027', 'walden-t7-028', 'walden-t7-029', 'walden-t7-030']);
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
    const seen = new Map<string, string>();
    for (const p of t7)
      for (const para of p.paragraphs) {
        const k = norm(para.join(' '));
        if (k.split(' ').length < 12) continue;
        const other = seen.get(k);
        expect(other === undefined || other === p.book, `${p.id} repeats ${other}`).toBe(true);
        seen.set(k, p.book);
      }
  });
});

describe('mined pairs', () => {
  it('a pair loads as two titled sections with a- and b- sentence ids', () => {
    const pairs = bank().items.filter((i) => i.origin === 'mined' && i.passageId.startsWith('pair-'));
    for (const item of pairs) {
      expect(item.question.sections, item.id).toHaveLength(2);
      expect(item.question.sentences.every((s) => /^[ab]-s\d+$/.test(s.id)), item.id).toBe(true);
      expect(item.question.evidence.every((e) => item.question.sentences.some((s) => s.id === e)), item.id).toBe(true);
    }
  });
});
