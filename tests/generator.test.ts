import { describe, expect, it } from 'vitest';
import { generateLesson, LESSONS } from '../src/content/generator';
import { FEELINGS } from '../src/content/words';

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 1);

describe.each(LESSONS)('lesson $id', (lesson) => {
  it('builds valid questions for many seeds', () => {
    for (const seed of SEEDS) {
      const qs = generateLesson(lesson, seed);
      expect(qs).toHaveLength(lesson.questionCount);
      for (const q of qs) {
        const texts = q.choices.map((c) => c.text);
        expect(new Set(texts).size, `duplicate choices in ${q.prompt}`).toBe(texts.length);
        expect(q.choices.filter((c) => !c.lure)).toHaveLength(1);
        expect(q.choices[q.answer].lure).toBeUndefined();
        const ids = q.sentences.map((s) => s.id);
        for (const e of q.evidence) expect(ids).toContain(e);
      }
    }
  });

  it('same seed gives the same lesson; a new seed gives new stories', () => {
    const a = generateLesson(lesson, 123);
    expect(generateLesson(lesson, 123)).toEqual(a);
    const b = generateLesson(lesson, 456);
    const textOf = (qs: typeof a) => qs.map((q) => q.sentences.map((s) => s.text).join(' ') + q.prompt).join('|');
    expect(textOf(b)).not.toEqual(textOf(a));
  });
});

describe('difficulty dials', () => {
  const choiceCount = (id: string) => generateLesson(LESSONS.find((l) => l.id === id)!, 9)[0].choices.length;
  const closeCount = (id: string) =>
    generateLesson(LESSONS.find((l) => l.id === id)!, 9).map((q) => q.choices.filter((c) => c.lure === 'close').length);

  it('level 1 adds one choice per step', () => {
    expect([choiceCount('L01a'), choiceCount('L01b'), choiceCount('L01c')]).toEqual([2, 3, 4]);
  });

  it('level 2 adds one close choice per step', () => {
    expect(closeCount('L02a').every((n) => n === 1)).toBe(true);
    expect(closeCount('L02b').every((n) => n === 2)).toBe(true);
    expect(closeCount('L02c').every((n) => n === 3)).toBe(true);
  });

  it('level 5 includes "doesn\'t say" answers from step b', () => {
    const qs = generateLesson(LESSONS.find((l) => l.id === 'L05b')!, 5);
    expect(qs.some((q) => q.answerKind === 'not-in-text')).toBe(true);
    const a = generateLesson(LESSONS.find((l) => l.id === 'L05a')!, 5);
    expect(a.every((q) => q.answerKind === 'stated')).toBe(true);
  });
});

describe('levels 6 to 9', () => {
  const lesson = (id: string) => LESSONS.find((l) => l.id === id)!;

  it('level 6 never names the feeling in the story', () => {
    for (const seed of SEEDS) {
      for (const q of generateLesson(lesson('L06b'), seed)) {
        const answer = q.choices[q.answer].text;
        expect(q.sentences.map((s) => s.text).join(' ')).not.toMatch(new RegExp(`\\b${answer}\\b`, 'i'));
        expect(q.answerKind).toBe('inferred');
      }
    }
  });

  it('said-or-figured questions always list "said it" first', () => {
    for (const q of generateLesson(lesson('L08a'), 3)) {
      if (q.choices.length === 2) expect(q.choices[0].text).toBe('The story said it');
    }
  });

  it('every passage lesson has a full set of questions', () => {
    for (const l of LESSONS.filter((x) => x.level >= 7)) expect(l.questionCount).toBe(10);
  });
});

describe('synonym questions', () => {
  it('never offer a feeling that could also fit the synonym', () => {
    const pairs: Record<string, string> = { nervous: 'scared', afraid: 'worried', frightened: 'worried', thrilled: 'happy', glad: 'excited', cheerful: 'excited' };
    for (const step of ['L03a', 'L03b', 'L03c']) {
      for (const seed of SEEDS) {
        for (const q of generateLesson(LESSONS.find((l) => l.id === step)!, seed)) {
          const syn = q.sentences[0].text.split(' was ')[1].replace('.', '');
          if (pairs[syn]) expect(q.choices.map((c) => c.text)).not.toContain(pairs[syn]);
        }
      }
    }
  });
});

describe('teaching quality', () => {
  const allQuestions = (prefix: string) =>
    LESSONS.filter((l) => l.id.startsWith(prefix)).flatMap((l) => SEEDS.flatMap((seed) => generateLesson(l, seed)));

  it('level 3 never offers a feeling that also fits the story word', () => {
    for (const q of allQuestions('L03')) {
      const answer = FEELINGS.find((f) => f.word === q.choices[q.answer].text)!;
      for (const c of q.choices) expect(answer.confusable ?? [], q.sentences[0].text).not.toContain(c.text);
    }
  });

  it('lures that need explaining come with their own hint', () => {
    const needsHint = new Set(['other-character', 'reported', 'not-in-text']);
    for (const q of [...allQuestions('L04'), ...allQuestions('L05'), ...allQuestions('L06')]) {
      for (const c of q.choices) if (c.lure && needsHint.has(c.lure)) expect(c.hint, c.text).toBeTruthy();
    }
  });
});
