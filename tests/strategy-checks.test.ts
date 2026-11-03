import { describe, expect, it } from 'vitest';
// @ts-expect-error: plain JS module used by the strategy builder
import { questionTaskGiveawayProblems, questionTaskCheckProblems } from '../scripts/strategy/checks.mjs';

const question = (stem: string, answer: string, lures: string[]) => ({
  prompt: `A test question about this text asks: "${stem}" What does this question want you to find?`,
  answer,
  lures: lures.map((text) => ({ text, type: 'close' })),
});

describe('question-task wording gates', () => {
  it.each([
    ['mainly', 'main'], ['mostly', 'main'], ['means', 'meaning'], ['mean', 'means'],
    ['evidence', 'evidence'], ['quotation', 'quoted'], ['supports', 'supporting'],
    ['weakens', 'weaken'], ['logically', 'logical'], ['completes', 'complete'],
    ['follows', 'follow'], ['according to', 'according to'],
  ])('rejects a unique task cue even with only one shared word: %s / %s', (stemWord, answerWord) => {
    const q = question(`Which ${stemWord} about the bridge?`, `The ${answerWord} about the bridge`, [
      'A deduction about the bridge', 'A fact about the bridge', 'A description of the bridge',
    ]);
    expect(questionTaskGiveawayProblems(q).join(' ')).toMatch(/task wording giveaway/);
  });

  it('rejects two extra content words even without a named task cue', () => {
    const q = question('How did winter storms affect the bridge?', 'An account of winter storms at the bridge', [
      'A deduction about the bridge', 'A fact about the bridge', 'A description of the bridge',
    ]);
    expect(questionTaskGiveawayProblems(q)).toEqual(['task overlap giveaway: answer 2 words, wrong choices 0,0,0']);
    // One lure shares a content word: the key no longer leads EVERY lure by two.
    q.lures[1].text = 'A fact about winter at the bridge';
    expect(questionTaskGiveawayProblems(q)).toEqual([]);
  });

  it('ignores common topic words and accepts a cue shared with a competing task', () => {
    const q = question('Which detail best shows that the winter bridge was unsafe?', 'A detail proving the winter bridge was unsafe', [
      'A detail recalled about the unsafe winter bridge',
      'A deduction about the unsafe winter bridge',
      'A summary about the unsafe winter bridge',
    ]);
    expect(questionTaskGiveawayProblems(q)).toEqual([]);
  });

  it('keeps inner quotations, ignores case and punctuation, and counts distinct words', () => {
    const q = question('As used in “a narrow escape”, what does “narrow” most nearly MEAN?', 'What “narrow” means in the escape', [
      'A fact about the narrow escape', 'A deduction about the narrow escape', 'A description of the narrow escape',
    ]);
    expect(questionTaskGiveawayProblems(q).join(' ')).toMatch(/task wording giveaway/);
    const repeated = question('How does winter, WINTER, winter affect the bridge?', 'An account of winter at the bridge', [
      'A deduction about the bridge', 'A fact about the bridge', 'A description of the bridge',
    ]);
    expect(questionTaskGiveawayProblems(repeated)).toEqual([]);
  });

  it('does not match a task cue inside an unrelated word', () => {
    const q = question('Which account of the mainland is accurate?', 'The main point about the mainland', [
      'A deduction about the mainland', 'A fact about the mainland', 'A description of the mainland',
    ]);
    expect(questionTaskGiveawayProblems(q)).toEqual([]);
  });
});

describe('question-task checker verdicts', () => {
  const choices = [{ text: 'lure A' }, { text: 'key B', key: true }, { text: 'lure C' }, { text: 'lure D' }];
  const verdict = { tempting: ['A', 'C'], obvious: [], wordingGiveaway: false };

  it('requires at least two tempting lures and an explicit no-giveaway verdict', () => {
    expect(questionTaskCheckProblems(verdict, choices)).toEqual([]);
    expect(questionTaskCheckProblems({ ...verdict, tempting: ['A'] }, choices).join(' ')).toMatch(/fewer than 2 tempting/);
    expect(questionTaskCheckProblems({ ...verdict, wordingGiveaway: true }, choices).join(' ')).toMatch(/wording giveaway/);
    expect(questionTaskCheckProblems({ ...verdict, wordingGiveaway: 'false' }, choices).join(' ')).toMatch(/wording giveaway/);
  });

  it('does not count repeated letters, the actual key, invalid letters, or obvious choices', () => {
    expect(questionTaskCheckProblems({ ...verdict, tempting: ['A', 'A', 'B', 'C', 'Z', 'CD', ''], obvious: ['C'] }, choices))
      .toEqual(['checker: fewer than 2 tempting lures (1)']);
  });

  it('rejects old question-task checks that lack the new verdicts', () => {
    expect(questionTaskCheckProblems({ obvious: [] }, choices)).toEqual([
      'checker: fewer than 2 tempting lures (0)',
      'checker: question-task wording giveaway not ruled out',
    ]);
  });
});
