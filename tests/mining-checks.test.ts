import { describe, expect, it } from 'vitest';
// @ts-expect-error: plain JS module used by the mining scripts
import { choiceProblems, giveawayProblems, normSkill, trimTo } from '../scripts/mine/checks.mjs';

const q = (answer: string, lures: string[], extra: Record<string, unknown> = {}) => ({ skill: 'details.key-details@T4', prompt: 'Why does Tom leave home?', answer, lures: lures.map((l) => [l, 'plausible']), ...extra });

describe('mining checks', () => {
  it('adds the band to a skill id written without it', () => {
    expect(normSkill('words.context-clues', 'T5')).toBe('words.context-clues@T5');
    expect(normSkill('words.context-clues@T5', 'T5')).toBe('words.context-clues@T5');
  });

  it('needs exactly 4 choices, or 2 for said-or-figured', () => {
    expect(choiceProblems(q('a', ['b', 'c', 'd']))).toEqual([]);
    expect(choiceProblems(q('a', ['b', 'c', 'd', 'e']))[0]).toMatch(/5 choices instead of 4: redo/);
    expect(choiceProblems({ skill: 'infer.said-or-figured@T2', answer: 'The story said it', lures: [['We figured it out', 'plausible']] })).toEqual([]);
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
