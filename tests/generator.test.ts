import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateLesson, LESSONS, standardsOf, stepLabel } from '../src/content/generator';
import { FEELINGS, NAMES } from '../src/content/words';
import { FABLES } from '../src/content/fables';
import { versionsOf } from '../src/content/passages';
import { FACTS } from '../src/content/nonfiction';
import { PAIRS } from '../src/content/pairs';
import { IDIOMS } from '../src/content/phrases';
import { LONG_TEXTS, wordCount } from '../src/content/longtexts';
import variants from '../src/content/variants.json';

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

  it('same seed gives the same lesson; a retry gives new stories', () => {
    const a = generateLesson(lesson, 123);
    expect(generateLesson(lesson, 123)).toEqual(a);
    // Template lessons get new stories from a new seed; passage lessons from the next attempt.
    const b = lesson.kind === 'passage' ? generateLesson(lesson, 123, 1) : generateLesson(lesson, 456);
    const textOf = (qs: typeof a) => qs.map((q) => q.sentences.map((s) => s.text).join(' ') + q.prompt).sort().join('|');
    expect(textOf(b)).not.toEqual(textOf(a));
  });
});

const lesson = (id: string) => LESSONS.find((l) => l.id === id)!;
const allQuestions = (prefix: string) =>
  LESSONS.filter((l) => l.id.startsWith(prefix)).flatMap((l) => SEEDS.flatMap((seed) => generateLesson(l, seed)));
const closeCounts = (prefix: string) => allQuestions(prefix).map((q) => q.choices.filter((c) => c.lure === 'close').length);

describe('the ladder', () => {
  it('has 30 lessons; surviving lessons keep their ids', () => {
    expect(LESSONS.map((l) => l.id)).toEqual([
      'L01a', 'L02a', 'L03a', 'L04b', 'L04c', 'L05a', 'L05b', 'L05c',
      'N01a', 'N01b', 'L06a', 'L06c', 'L07a', 'L07b', 'L07c', 'N02a', 'N02b', 'L08a', 'L08b',
      'L09a', 'L10a', 'L11a', 'L11b', 'L12a', 'L12b', 'N03a', 'L13a', 'L14a', 'L14b', 'L14c',
    ]);
  });

  it('labels steps by their place in the ladder', () => {
    expect(LESSONS.map(stepLabel)).toEqual([
      '1a', '2a', '3a', '4a', '4b', '5a', '5b', '5c', '6a', '6b', '7a', '7b', '8a', '8b', '8c', '9a', '9b',
      '10a', '10b', '11a', '12a', '13a', '13b', '14a', '14b', '15a', '16a', '17a', '17b', '17c',
    ]);
  });

  it('names the grade 3 standards every lesson works on', () => {
    for (const l of LESSONS) expect(standardsOf(l), l.id).toMatch(/^(RL|RI|L)\.3\.\d/);
  });

  it('level 3 mixes one-sentence and two-sentence stories', () => {
    const counts = new Set(allQuestions('L03a').map((q) => q.sentences.length));
    expect([...counts].sort()).toEqual([1, 2]);
  });

  it('lesson 6a asks where, when and how as well as who and what', () => {
    const prompts = allQuestions('L06a').map((q) => q.prompt);
    expect(prompts.some((p) => /^(Who|What)/.test(p))).toBe(true);
    expect(prompts.some((p) => /^(Where|When|How)/.test(p))).toBe(true);
  });

  it('every question has 4 choices, except "said it or figured it out"', () => {
    for (const l of LESSONS) {
      for (const q of generateLesson(l, 9)) {
        const saidOrFigured = q.choices.some((c) => c.text === 'The story said it');
        expect(q.choices.length, `${l.id}: ${q.prompt}`).toBe(saidOrFigured ? 2 : 4);
      }
    }
  });

  it('levels 1 and 2 mix questions with and without close choices', () => {
    for (const id of ['L01a', 'L02a']) {
      const counts = new Set(closeCounts(id));
      expect(counts.has(0), id).toBe(true);
      expect([...counts].some((n) => n > 0), id).toBe(true);
    }
  });

  it('level 3 never uses close feelings', () => {
    expect(closeCounts('L03').every((n) => n === 0)).toBe(true);
  });

  it('level 5 adds close choices only at step b', () => {
    expect(closeCounts('L05a').every((n) => n === 0)).toBe(true);
    expect(closeCounts('L05b').every((n) => n === 2)).toBe(true);
  });

  it('level 4 starts with both "what did they say" and "the story doesn\'t say"', () => {
    const qs = allQuestions('L04b');
    expect(qs.some((q) => q.answerKind === 'not-in-text')).toBe(true);
    expect(qs.some((q) => q.prompt.startsWith('What does'))).toBe(true);
  });

  it('level 8 has a title step and a lesson step', () => {
    expect(generateLesson(lesson('L08a'), 9).every((q) => q.prompt.includes('title'))).toBe(true);
    expect(generateLesson(lesson('L08b'), 9).some((q) => q.prompt.includes('lesson'))).toBe(true);
  });
});

describe('feelings from actions (level 5)', () => {
  it('never names the feeling in the story', () => {
    for (const q of allQuestions('L05b')) {
      const answer = q.choices[q.answer].text;
      expect(q.sentences.map((s) => s.text).join(' ')).not.toMatch(new RegExp(`\\b${answer}\\b`, 'i'));
      expect(q.answerKind).toBe('inferred');
    }
  });

  it('never repeats an action story inside a lesson', () => {
    for (const id of ['L05a', 'L05b']) {
      for (const seed of SEEDS) {
        const stories = generateLesson(lesson(id), seed).map((q) => q.sentences[1].text.replace(new RegExp(NAMES.join('|'), 'g'), '_'));
        expect(new Set(stories).size, `${id} seed ${seed}`).toBe(stories.length);
      }
    }
  });
});

describe('fables (levels 6 to 8)', () => {
  it('said-or-figured questions always list "said it" first', () => {
    for (const q of generateLesson(lesson('L07a'), 3)) {
      if (q.choices.length === 2) expect(q.choices[0].text).toBe('The story said it');
    }
  });

  it('keeps retold fable sentences to 16 words, and the 1919 wording to 18', () => {
    for (const f of FABLES) {
      for (const sentence of f.sentences) expect(sentence.split(/\s+/).length, sentence).toBeLessThanOrEqual(f.edits ? 18 : 16);
    }
  });

  it('points every fable question at sentences that exist', () => {
    for (const f of FABLES) for (const q of f.questions) for (const i of q.evidence) expect(i, `${f.id}: ${q.prompt}`).toBeLessThan(f.sentences.length);
  });

  it('every fable lesson has a full set of questions', () => {
    for (const l of LESSONS.filter((x) => x.level >= 6)) expect(l.questionCount).toBe(10);
  });
});

describe('teaching quality', () => {
  it('keeps relaxed and peaceful separate from happy and tired in synonym choices', () => {
    const qs = allQuestions('L02').filter((q) => /was (relaxed|peaceful)\./.test(q.sentences[0].text));
    expect(new Set(qs.map((q) => q.sentences[0].text.match(/was (\w+)/)![1]))).toEqual(new Set(['relaxed', 'peaceful']));
    for (const q of qs) {
      expect(q.choices[q.answer].text).toBe('calm');
      expect(q.choices.map((c) => c.text)).not.toContain('happy');
      expect(q.choices.map((c) => c.text)).not.toContain('tired');
      expect(q.prompt).toMatch(/^Which word means/);
    }
  });

  it('asks about what a character says without claiming to know their thoughts', () => {
    const qs = allQuestions('L04').filter((q) => q.prompt.startsWith('What does'));
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      const [, speaker, person, feeling] = q.sentences[0].text.match(/^(\w+) said (\w+) was (\w+)\.$/)!;
      expect(q.prompt).toBe(`What does ${speaker} say?`);
      expect(q.choices[q.answer].text).toBe(`${person} is ${feeling}`);
      expect(q.choices.every((c) => c.text.split(' ').length <= 4)).toBe(true);
    }
  });

  it('synonym questions never offer a feeling that also fits the story word', () => {
    for (const q of allQuestions('L02')) {
      const answer = FEELINGS.find((f) => f.word === q.choices[q.answer].text)!;
      for (const c of q.choices) expect(answer.confusable ?? [], q.sentences[0].text).not.toContain(c.text);
    }
  });

  it('lures that need explaining come with their own hint', () => {
    const needsHint = new Set(['other-character', 'reported', 'not-in-text']);
    for (const q of [...allQuestions('L03'), ...allQuestions('L04'), ...allQuestions('L05')]) {
      for (const c of q.choices) if (c.lure && needsHint.has(c.lure)) expect(c.hint, c.text).toBeTruthy();
    }
  });
});

describe('fable versions', () => {
  const versionIndex = (story: string) => {
    for (const f of FABLES) {
      const i = versionsOf(f.id).findIndex((v) => v.sentences.join(' ') === story);
      if (i >= 0) return { id: f.id, i, n: versionsOf(f.id).length };
    }
    throw new Error(`unknown story: ${story}`);
  };

  it('retries rotate through the versions in order: original, variant 1, variant 2, then round again', () => {
    for (const attempt of [0, 1, 2, 3, 4]) {
      for (const q of generateLesson(lesson('L06a'), 21, attempt)) {
        const { i, n } = versionIndex(q.sentences.map((s) => s.text).join(' '));
        expect(i).toBe(attempt % n);
      }
    }
  });

  it('never repeats the version she just saw when there is another one', () => {
    for (const f of FABLES) {
      const n = versionsOf(f.id).length;
      if (n > 1) for (let a = 0; a < 6; a++) expect(versionsOf(f.id)[a % n]).not.toBe(versionsOf(f.id)[(a + 1) % n]);
    }
  });
});

describe('nonfiction', () => {
  const plain = (t: string) => t.replace(/\*\*/g, '');

  it('keeps every fact sentence to 16 words or fewer', () => {
    for (const f of FACTS) for (const t of f.sentences) expect(plain(t).split(/\s+/).length, t).toBeLessThanOrEqual(16);
  });

  it('marks exactly the passage’s word in bold, and has one opinion sentence', () => {
    for (const f of FACTS) {
      const bold = f.sentences.flatMap((t) => [...t.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]));
      expect(bold, f.id).toEqual([f.word.term]);
      expect(f.sentences[f.opinion], f.id).toBeDefined();
    }
  });

  it('shows a heading, a picture and a caption with every fact question', () => {
    for (const q of allQuestions('N01')) {
      expect(q.sentences.map((x) => x.role).filter(Boolean)).toEqual(['heading', 'caption']);
      expect(q.sections?.[0].picture).toBeTruthy();
    }
  });

  it('points every fact question at sentences that exist', () => {
    for (const f of FACTS) for (const q of f.questions) for (const e of q.evidence) {
      if (typeof e === 'number') expect(e, `${f.id}: ${q.prompt}`).toBeLessThan(f.sentences.length);
    }
  });
});

describe('compare two texts', () => {
  it('shows both texts, each with its title', () => {
    for (const q of allQuestions('L13a')) {
      expect(q.sections).toHaveLength(2);
      expect(q.sections!.every((x) => x.title)).toBe(true);
    }
  });

  it('points every pair question at sentences that exist', () => {
    for (const p of PAIRS) {
      const length = (id: string) => (p.kind === 'fable' ? FABLES.find((f) => f.id === id)! : FACTS.find((f) => f.id === id)!).sentences.length;
      for (const q of p.questions) for (const e of q.evidence) {
        expect(Number(e.slice(1)), `${p.id}: ${q.prompt}`).toBeLessThan(length(e[0] === 'a' ? p.a : p.b));
      }
    }
  });
});

describe('words, prediction and point of view', () => {
  it('always offers the word-for-word reading of an idiom as a wrong answer', () => {
    for (const q of allQuestions('L11a')) expect(q.choices.some((c) => c.lure === 'literal')).toBe(true);
    expect(new Set(allQuestions('L11a').map((q) => q.prompt)).size).toBe(IDIOMS.length);
  });

  it('stops the story early for a prediction', () => {
    for (const q of allQuestions('L12a')) {
      const fable = FABLES.find((f) => f.sentences[0] === q.sentences[0].text)!;
      expect(q.sentences.length, q.prompt).toBeLessThan(fable.sentences.length);
    }
  });

  it('only says a person in the story is telling it when the story says "I"', () => {
    for (const q of allQuestions('L12b')) {
      const iStory = q.sentences.some((x) => /\bI\b/.test(x.text));
      const answer = q.choices[q.answer].text;
      if (answer === 'Someone who is not in the story') expect(iStory).toBe(false);
      else expect(iStory).toBe(true);
    }
  });
});

describe('longer reading', () => {
  const byStep = (step: string) => LONG_TEXTS.filter((t) => t.questions.every((q) => q.step === step));
  const bands: Record<string, { paragraphs: number[]; words: [number, number] }> = {
    La: { paragraphs: [2], words: [110, 190] },
    Lb: { paragraphs: [3], words: [170, 230] },
    Lc: { paragraphs: [4, 5], words: [250, 330] },
  };

  it('grows from 2 to 3 to 5 paragraphs, with stories and fact passages at each length', () => {
    for (const [step, band] of Object.entries(bands)) {
      const texts = byStep(step);
      expect(new Set(texts.map((t) => t.kind)), step).toEqual(new Set(['fact', 'story']));
      for (const t of texts) {
        expect(band.paragraphs, t.id).toContain(t.paragraphs.length);
        expect(wordCount(t), t.id).toBeGreaterThanOrEqual(band.words[0]);
        expect(wordCount(t), t.id).toBeLessThanOrEqual(band.words[1]);
      }
    }
  });

  it('keeps sentences short and points evidence at real sentences', () => {
    for (const t of LONG_TEXTS) {
      for (const sentence of t.paragraphs.flat()) expect(sentence.replace(/\*\*/g, '').split(/\s+/).length, sentence).toBeLessThanOrEqual(18);
      for (const q of t.questions) for (const e of q.evidence) {
        const [p, n] = e.slice(1).split('.').map(Number);
        expect(t.paragraphs[p - 1]?.[n - 1], `${t.id}: ${q.prompt} ${e}`).toBeDefined();
      }
    }
  });

  it('asks about a paragraph and about two paragraphs together once there are three or more', () => {
    for (const t of LONG_TEXTS.filter((x) => x.paragraphs.length >= 3)) {
      expect(t.questions.some((q) => /paragraph \d/.test(q.prompt)), t.id).toBe(true);
      const spans = t.questions.map((q) => new Set(q.evidence.map((e) => e.split('.')[0])).size);
      expect(spans.some((n) => n >= 2), t.id).toBe(true);
    }
  });

  it('reads one story and one fact passage per lesson, with numbered paragraphs from step b', () => {
    for (const id of ['L14a', 'L14b', 'L14c']) {
      const qs = generateLesson(lesson(id), 4);
      const stories = new Set(qs.map((q) => q.sentences.map((x) => x.text).join(' ')));
      expect(stories.size, id).toBe(2);
      expect(qs.every((q) => q.sections?.[0].paragraphs), id).toBe(true);
      expect(qs.every((q) => q.sections![0].numbered === (id !== 'L14a')), id).toBe(true);
    }
  });
});

describe('sources', () => {
  const listed = readFileSync(new URL('../SOURCES.md', import.meta.url), 'utf8');
  const texts: { id: string; sourceUrl?: string }[] = [...FABLES, ...FACTS, ...LONG_TEXTS, ...(variants as { id: string; sourceUrl?: string }[])];

  it('credits every passage that comes from a book with a link listed in SOURCES.md', () => {
    for (const t of texts) {
      expect(t.sourceUrl, t.id).toMatch(/^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/);
      expect(listed, `${t.id}: ${t.sourceUrl}`).toContain(`(${t.sourceUrl})`);
    }
  });

  it('lists every original passage by id in SOURCES.md', () => {
    for (const t of [...FABLES, ...FACTS, ...LONG_TEXTS]) expect(listed, t.id).toContain(`\`${t.id}\``);
  });
});

describe('rotation', () => {
  const storiesOf = (id: string, attempt: number) =>
    new Set(generateLesson(lesson(id), 5, attempt).map((q) => q.sentences.map((x) => x.text).join(' ')));
  const ownWords = new Set([
    ...FABLES.filter((f) => f.edits).map((f) => f.sentences.join(' ')),
    ...LONG_TEXTS.filter((t) => t.edits).map((t) => t.paragraphs.flat().join(' ')),
  ]);

  it('starts with texts in the author’s own words', () => {
    for (const id of ['L06a', 'L08a', 'L14a', 'L14b', 'L14c']) {
      expect([...storiesOf(id, 0)].some((t) => ownWords.has(t)), id).toBe(true);
    }
  });

  it('gives a retry texts she has not just read', () => {
    for (const l of LESSONS.filter((x) => x.kind === 'passage' && x.id !== 'L13a')) {
      const first = storiesOf(l.id, 0);
      const second = storiesOf(l.id, 1);
      expect([...second].filter((t) => first.has(t)).length, l.id).toBeLessThan(second.size);
    }
  });
});
