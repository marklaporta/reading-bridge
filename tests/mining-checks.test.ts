import { describe, expect, it } from 'vitest';
// @ts-expect-error: plain JS module used by the mining scripts
import { choiceProblems, giveawayProblems, normSkill, trimTo, vocabPolicy, vocabProblems } from '../scripts/mine/checks.mjs';

const q = (answer: string, lures: string[], extra: Record<string, unknown> = {}) => ({ skill: 'details.key-details@T4', prompt: 'Why does Tom leave home?', answer, lures: lures.map((l) => [l, 'plausible']), ...extra });

describe('mining checks', () => {
  it('adds the band to a skill id written without it', () => {
    expect(normSkill('words.context-clues', 'T5')).toBe('words.context-clues@T5');
    expect(normSkill('words.context-clues@T5', 'T5')).toBe('words.context-clues@T5');
  });

  it('needs exactly 4 choices, said-or-figured included', () => {
    expect(choiceProblems(q('a', ['b', 'c', 'd']))).toEqual([]);
    expect(choiceProblems(q('a', ['b', 'c', 'd', 'e']))[0]).toMatch(/5 choices instead of 4: redo/);
    expect(choiceProblems({ skill: 'infer.said-or-figured@T2', answer: 'The story said it', lures: [['We figured it out', 'plausible']] })[0]).toMatch(/2 choices instead of 4/);
  });

  it('flags an answer that is uniquely longest by more than a quarter', () => {
    const text = 'Tom left home because his family could no longer feed him after the ship sank.';
    expect(giveawayProblems(text, q('His family could no longer feed him after the ship sank', ['He wanted to sail', 'He was bored', 'He found a map']))[0]).toMatch(/length giveaway/);
    expect(giveawayProblems(text, q('His family could not feed him', ['He wanted to sail on the ship', 'His family sent him away', 'He looked for a farm']))).toEqual([]);
  });

  it('flags an answer that is the only choice reusing the passage words, unless a wrong choice is a word-match', () => {
    const text = 'The beaver built a dam of sticks and mud across the creek.';
    const giveaway = { ...q('sticks and mud', ['stones and sand', 'leaves and grass', 'bricks and tar']), prompt: 'What did the beaver use?' };
    expect(giveawayProblems(text, giveaway)[0]).toMatch(/word giveaway/);
    const fair = { ...giveaway, lures: [['sticks and stones', 'word-match'], ['leaves and grass', 'plausible'], ['bricks and tar', 'plausible']] };
    expect(giveawayProblems(text, fair)).toEqual([]);
  });

  it('trims a pair side to whole sentences without changing them', () => {
    const p = { paragraphs: [['One two three four.', 'Five six seven.'], ['Eight nine ten eleven twelve.']], words: 12 };
    const t = trimTo(p, 8);
    expect(t.paragraphs).toEqual([['One two three four.', 'Five six seven.']]);
    expect(t.words).toBe(7);
    expect(t.trimmed).toBe(true);
    expect(trimTo(p, 100).paragraphs).toEqual(p.paragraphs);
  });
});

describe('question length for young readers', () => {
  // @ts-expect-error: plain JS module
  const load = () => import('../scripts/mine/checks.mjs');
  it('caps question plus choices by band, and T0 choices at 4 words', async () => {
    const { lengthProblems } = await load();
    const short = { prompt: 'How did Kate feel?', answer: 'glad', lures: [['sad', 'opposite'], ['scared', 'plausible'], ['tired', 'plausible']] };
    expect(lengthProblems('T0', short)).toEqual([]);
    const long = { prompt: 'What animals does the text tell you about in this story?', answer: 'A cat and a rat', lures: [['A cat and a dog', 'close'], ['A cat', 'too-narrow'], ['A cat, a rat, and a dog', 'plausible']] };
    expect(lengthProblems('T0', long).join(' ')).toMatch(/at most 20|longer than 4 words/);
    expect(lengthProblems('T1', long)).toEqual([]);
    expect(lengthProblems('T5', { ...long, prompt: 'x '.repeat(80) })).toEqual([]);
  });
});

describe('vocabulary gate (passage dependence)', () => {
  const q = (word: string) => ({ skill: 'words.same-meaning@T0', word, answer: 'happy', lures: [] });
  it('applies to word-meaning skills at T0-T4 only', () => {
    expect(vocabPolicy('words.context-clues@T3')).toBe(true);
    expect(vocabPolicy('words.multiple-meaning@T4')).toBe(true);
    expect(vocabPolicy('words.same-meaning@T5')).toBe(false);
    expect(vocabPolicy('details.find-stated@T0')).toBe(false);
  });
  it('passes when the passage decides the meaning and a lure is the common meaning', () => {
    expect(vocabProblems('T3', q('fair'), { contextDecides: true, commonLurePlausible: true })).toEqual([]);
    expect(vocabProblems('T3', q('fair'), { contextDecides: true, commonLurePlausible: false })[0]).toMatch(/common or literal meaning/);
    expect(vocabProblems('T3', q('fair'), { contextDecides: false, commonLurePlausible: true, definitionConfirmed: true })[0]).toMatch(/does not decide/);
  });
  it('at T0/T1 also passes a plain meaning the sentence confirms, beyond sight words', () => {
    expect(vocabProblems('T0', q('cheerful'), { contextDecides: false, definitionConfirmed: true })).toEqual([]);
    expect(vocabProblems('T0', q('look'), { contextDecides: false, definitionConfirmed: true })[0]).toMatch(/sight word/);
    expect(vocabProblems('T2', q('cheerful'), { contextDecides: false, definitionConfirmed: true })).not.toEqual([]);
  });
  it('a missing or non-boolean verdict fails', () => {
    expect(vocabProblems('T3', q('fair'), undefined)).not.toEqual([]);
    expect(vocabProblems('T3', q('fair'), { contextDecides: 'true', commonLurePlausible: 'true' })).not.toEqual([]);
  });
});
