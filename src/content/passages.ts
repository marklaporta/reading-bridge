// Passage lessons: fables (fables.ts), fact passages (nonfiction.ts), longer
// passages (longtexts.ts) and pairs of texts to compare (pairs.ts). A lesson reads a few texts and asks two or more
// questions about each, so she reads each one once. Lessons whose texts have only
// one question of their own add one from the step before, so the new demand never
// makes up the whole lesson.
import { makeRng, pick, shuffle, type Rng } from '../engine/rng';
import { FABLES, FIGURED, SAID, type Fable, type PassageQuestion, type PassageStep } from './fables';
import { LONG_TEXTS, type LongText } from './longtexts';
import { FACTS, factQuestions, type FactPassage } from './nonfiction';
import { PAIRS, type Pair, type PairQuestion } from './pairs';
import type { Choice, SingleQuestion as Question, Sentence } from './types';
import variants from './variants.json';

type TextKind = 'fable' | 'fact' | 'long';

type Draw =
  | { texts: TextKind; own: PassageStep[]; before?: PassageStep[] }
  | { texts: 'pair' };

// Which tagged questions each passage lesson asks (by lesson id), and which
// earlier tags fill in when a text has only one question of its own. Lesson L06a
// also asks the where/when/how questions tagged 6b, since that step was folded in.
const DRAWS: Record<string, Draw> = {
  N01a: { texts: 'fact', own: ['Nb'] },
  N01b: { texts: 'fact', own: ['Na'], before: ['Nb'] },
  L06a: { texts: 'fable', own: ['6a', '6b'] },
  L06c: { texts: 'fable', own: ['6c'], before: ['6a', '6b'] },
  L07a: { texts: 'fable', own: ['7a'] },
  L07b: { texts: 'fable', own: ['7b'], before: ['7a'] },
  L07c: { texts: 'fable', own: ['7c'], before: ['7b'] },
  N02a: { texts: 'fact', own: ['Nc'], before: ['Nb'] },
  N02b: { texts: 'fact', own: ['Nd'], before: ['Nc'] },
  L08a: { texts: 'fable', own: ['8a'] },
  L08b: { texts: 'fable', own: ['8b'], before: ['8a'] },
  L09a: { texts: 'fable', own: ['Sp'], before: ['6a', '6b'] },
  L10a: { texts: 'fable', own: ['Ch'], before: ['Sp'] },
  L11b: { texts: 'fact', own: ['Ne'] },
  L12a: { texts: 'fable', own: ['Pr'] },
  N03a: { texts: 'fact', own: ['Nf'] },
  L13a: { texts: 'pair' },
  L14a: { texts: 'long', own: ['La'] },
  L14b: { texts: 'long', own: ['Lb'] },
  L14c: { texts: 'long', own: ['Lc'] },
};

/** Questions asked about each text before moving on to the next one. */
const PER_TEXT = 2;

/** A fable, a fact passage or a longer passage, with all of its questions. */
interface Text {
  id: string;
  kind: TextKind;
  /** In the author's own words (light edits only), rather than a retelling. */
  ownWords: boolean;
  sentences: string[];
  questions: PassageQuestion[];
  fact?: FactPassage;
  long?: LongText;
}

const fableText = (f: Fable): Text => ({ id: f.id, kind: 'fable', ownWords: !!f.edits, sentences: f.sentences, questions: f.questions });
const factText = (f: FactPassage): Text => ({
  id: f.id,
  kind: 'fact',
  ownWords: false,
  sentences: f.sentences,
  questions: [...f.questions, ...factQuestions(f, FACTS)],
  fact: f,
});

// A longer passage's evidence names paragraph and sentence ('p2.3'); here it
// becomes a sentence index, like the other texts.
const longText = (t: LongText): Text => {
  const starts = t.paragraphs.map((_, i) => t.paragraphs.slice(0, i).flat().length);
  const index = (e: string) => {
    const [p, n] = e.slice(1).split('.').map(Number);
    return starts[p - 1] + n - 1;
  };
  return {
    id: t.id,
    kind: 'long',
    ownWords: !!t.edits,
    sentences: t.paragraphs.flat(),
    questions: t.questions.map((q) => ({ ...q, evidence: q.evidence.map(index) })),
    long: t,
  };
};

// Variants made by scripts/make-variants.mjs, already structure-, readability- and
// review-checked. Each text has a few versions (the original first, then its
// variants), and retries rotate through them in order, so she never gets the
// version she just saw when there is another one.
type Variant = (Fable | FactPassage | LongText) & { from?: string; source: string };
const VARIANTS = variants as Variant[];

function originalOf(v: Variant) {
  return v.from ?? FABLES.find((f) => v.source.includes(`variant of "${f.title}"`))?.id;
}

const ORIGINALS: Text[] = [...FABLES.map(fableText), ...FACTS.map(factText), ...LONG_TEXTS.map(longText)];
const textOf = (kind: TextKind, v: Variant) =>
  kind === 'fact' ? factText(v as FactPassage) : kind === 'long' ? longText(v as LongText) : fableText(v as Fable);
const VERSIONS = new Map<string, Text[]>(
  ORIGINALS.map((t) => [
    t.id,
    [
      t,
      ...VARIANTS.filter((v) => originalOf(v) === t.id).map((v) => textOf(t.kind, v)),
    ],
  ]),
);

/** The original and its variants, in rotation order. */
export function versionsOf(id: string) {
  return VERSIONS.get(id)!.map((t) => ({ id: t.id, sentences: t.sentences }));
}

/**
 * The version a given attempt at a lesson uses: original, variant 1, variant 2, then
 * round again. Only versions that have this lesson's questions take part (variants
 * made before a lesson existed don't have its questions).
 */
function versionFor(id: string, attempt: number, steps: PassageStep[]) {
  const all = VERSIONS.get(id)!.filter((t) => t.questions.some((q) => steps.includes(q.step)));
  return all.length ? all[attempt % all.length] : undefined;
}

const pool: Text[] = [...VERSIONS.values()].flat();

function questionsFor(texts: TextKind, steps: PassageStep[]) {
  return pool
    .filter((t) => t.kind === texts)
    .flatMap((t) => t.questions.filter((q) => steps.includes(q.step)).map((q) => ({ text: t, q })));
}

const pairsFor = () => PAIRS.flatMap((p) => p.questions.map((q) => ({ pair: p, q })));

/** One question, for review inside another lesson. */
export function passageQuestion(rng: Rng, lessonId: string): Omit<Question, 'id'> {
  const draw = DRAWS[lessonId];
  if (draw.texts === 'pair') {
    const { pair, q } = pick(rng, pairsFor());
    return pairQuestion(rng, pair, q);
  }
  const { text, q } = pick(rng, questionsFor(draw.texts, draw.own));
  return toQuestion(rng, text, q);
}

/**
 * The texts a lesson walks through, in a fixed order: the author's own words first,
 * then retellings. Each attempt carries on from where the last one stopped, so a
 * retry reads texts she hasn't just read, without needing many variants.
 */
function rotation(lessonId: string, own: PassageStep[], kind: TextKind) {
  const rng = makeRng([...lessonId].reduce((h, c) => h * 31 + c.charCodeAt(0), 7));
  const texts = ORIGINALS.filter((t) => t.kind === kind && t.questions.some((q) => own.includes(q.step)));
  return [...shuffle(rng, texts.filter((t) => t.ownWords)), ...shuffle(rng, texts.filter((t) => !t.ownWords))];
}

/** How many questions a lesson asks about one text. */
function askedOf(text: Text, own: PassageStep[], earlier: PassageStep[]) {
  const mine = text.questions.filter((q) => own.includes(q.step)).length;
  const before = text.questions.filter((q) => earlier.includes(q.step)).length;
  return Math.min(mine + before, Math.max(mine, PER_TEXT));
}

/** A whole passage lesson: several questions in a row on each text. */
export function passageLesson(rng: Rng, lessonId: string, count: number, attempt = 0): Omit<Question, 'id'>[] {
  const draw = DRAWS[lessonId];
  const out: Omit<Question, 'id'>[] = [];
  if (draw.texts === 'pair') {
    // Pairs rotate too: each attempt starts with the pairs after the last one's.
    const pairs = shuffle(makeRng(13), PAIRS);
    const perAttempt = Math.ceil(count / 3);
    const picked = Array.from({ length: perAttempt }, (_, i) => pairs[(attempt * perAttempt + i) % pairs.length]);
    for (const pair of shuffle(rng, picked)) {
      for (const q of pair.questions.slice(0, count - out.length)) out.push(pairQuestion(rng, pair, q));
    }
    return out;
  }
  const { own, before: earlier = [] } = draw;
  const order = rotation(lessonId, own, draw.texts);
  let picked: Text[];
  if (draw.texts === 'long') {
    // One story and one article, the next of each on every attempt.
    const stories = order.filter((t) => t.long!.kind === 'story');
    const facts = order.filter((t) => t.long!.kind === 'fact');
    picked = [stories[attempt % stories.length], facts[attempt % facts.length]];
  } else {
    // Carry on from where the attempts before this one stopped.
    let start = 0;
    const walk = (from: number) => {
      const texts: Text[] = [];
      for (let n = 0, i = from; n < count && texts.length < order.length; i++) {
        texts.push(order[i % order.length]);
        n += askedOf(order[i % order.length], own, earlier);
      }
      return texts;
    };
    for (let a = 0; a < attempt; a++) start += walk(start).length;
    picked = walk(start);
  }
  for (const original of shuffle(rng, picked)) {
    const text = versionFor(original.id, attempt, own) ?? original;
    const mine = text.questions.filter((q) => own.includes(q.step));
    const before = shuffle(rng, text.questions.filter((q) => earlier.includes(q.step)));
    const asked = [...mine, ...before].slice(0, Math.max(mine.length, PER_TEXT));
    for (const q of asked.slice(0, count - out.length)) out.push(toQuestion(rng, text, q));
  }
  return out;
}

/** How many distinct questions a lesson can draw on. */
export function poolSize(lessonId: string) {
  const draw = DRAWS[lessonId];
  if (draw.texts === 'pair') return pairsFor().length;
  return questionsFor(draw.texts, [...draw.own, ...(draw.before ?? [])]).length;
}

function choicesFor(rng: Rng, q: { answer: string; lures: PassageQuestion['lures'] }) {
  const correct: Choice = { text: q.answer };
  const all = [correct, ...q.lures.map(([text, lure]) => ({ text, lure }))];
  // "Said it / figured it out" always shows in the same order, so it reads like a habit.
  const isSaidOrFigured = q.answer === SAID || q.answer === FIGURED;
  const choices = isSaidOrFigured
    ? [all.find((c) => c.text === SAID)!, all.find((c) => c.text === FIGURED)!]
    : shuffle(rng, all);
  return { choices, answer: choices.indexOf(correct) };
}

function toQuestion(rng: Rng, text: Text, q: PassageQuestion): Omit<Question, 'id'> {
  // A prediction question stops the story where she has to guess what comes next.
  const body = text.sentences.slice(0, q.upTo ?? text.sentences.length).map((t, i) => ({ id: `s${i + 1}`, text: t }));
  const evidence = q.evidence.map((e) => (e === 'heading' ? 'h' : e === 'caption' ? 'c' : `s${e + 1}`));
  const base = { prompt: q.prompt, ...choicesFor(rng, q), evidence, answerKind: q.kind, explanation: q.explain };
  if (text.long) return { ...base, ...longPassage(text.long) };
  if (!text.fact) return { ...base, sentences: body };
  const heading: Sentence = { id: 'h', text: text.fact.heading, role: 'heading' };
  const caption: Sentence = { id: 'c', text: text.fact.caption, role: 'caption' };
  const sentences = [heading, caption, ...body];
  return { ...base, sentences, sections: [{ picture: text.fact.picture, sentenceIds: sentences.map((s) => s.id) }] };
}

function pairQuestion(rng: Rng, pair: Pair, q: PairQuestion): Omit<Question, 'id'> {
  const find = (id: string) => {
    if (pair.kind === 'fable') {
      const f = FABLES.find((x) => x.id === id)!;
      return { title: f.title, sentences: f.sentences };
    }
    const f = FACTS.find((x) => x.id === id)!;
    return { title: f.heading, sentences: f.sentences };
  };
  const texts = [find(pair.a), find(pair.b)];
  const idOf = (n: number, i: number) => `${'ab'[n]}${i + 1}`;
  return {
    sentences: texts.flatMap((t, n) => t.sentences.map((text, i) => ({ id: idOf(n, i), text }))),
    sections: texts.map((t, n) => ({ title: t.title, sentenceIds: t.sentences.map((_, i) => idOf(n, i)) })),
    prompt: q.prompt,
    ...choicesFor(rng, q),
    evidence: q.evidence.map((e) => idOf('ab'.indexOf(e[0]), Number(e.slice(1)))),
    answerKind: q.kind,
    explanation: q.explain,
  };
}

/** A longer passage: a title (and a picture for facts), then numbered paragraphs. */
function longPassage(t: LongText): Pick<Question, 'sentences' | 'sections'> {
  let n = 0;
  const paragraphs = t.paragraphs.map((p) => p.map((text) => ({ id: `s${++n}`, text })));
  const extras: Sentence[] =
    t.kind === 'fact'
      ? [
          { id: 'h', text: t.title, role: 'heading' },
          { id: 'c', text: t.caption ?? '', role: 'caption' },
        ]
      : [];
  const sentences = [...extras, ...paragraphs.flat()];
  return {
    sentences,
    sections: [
      {
        title: t.kind === 'story' ? t.title : undefined,
        picture: t.picture,
        sentenceIds: sentences.map((x) => x.id),
        paragraphs: paragraphs.map((p) => p.map((x) => x.id)),
        numbered: t.questions.some((q) => /paragraph/i.test(q.prompt)),
      },
    ],
  };
}

/** One passage question with what the adaptive engine needs to tag it. */
export interface PassageItem {
  /** The text version (original or variant) the question is about. */
  textId: string;
  /** The original the version belongs to, so reviews can prefer a new text. */
  originalId: string;
  textKind: TextKind | 'pair';
  ownWords: boolean;
  step: PassageStep | 'pair';
  sourceUrl?: string;
  question: Omit<Question, 'id'>;
  /** Paragraph of each evidence sentence (long texts), for evidence distance. */
  evidenceParagraphs?: number[];
}

/** Every passage question, each with its choices shuffled by a seed fixed per question. */
export function allPassageItems(): PassageItem[] {
  const out: PassageItem[] = [];
  const seedOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  for (const [originalId, versions] of VERSIONS) {
    for (const text of versions) {
      text.questions.forEach((q, i) => {
        const rng = makeRng(seedOf(`${text.id}:${i}`));
        const paraOf = text.long
          ? (n: number | 'heading' | 'caption') => {
              if (typeof n !== 'number') return 0;
              let left = n;
              for (let p = 0; p < text.long!.paragraphs.length; p++) {
                if (left < text.long!.paragraphs[p].length) return p + 1;
                left -= text.long!.paragraphs[p].length;
              }
              return 0;
            }
          : undefined;
        out.push({
          textId: text.id,
          originalId,
          textKind: text.kind,
          ownWords: text.ownWords,
          step: q.step,
          sourceUrl: text.long?.sourceUrl ?? text.fact?.sourceUrl ?? FABLES.find((f) => f.id === originalId)?.sourceUrl,
          question: toQuestion(rng, text, q),
          evidenceParagraphs: paraOf ? q.evidence.map(paraOf) : undefined,
        });
      });
    }
  }
  for (const pair of PAIRS) {
    pair.questions.forEach((q, i) => {
      const rng = makeRng(seedOf(`${pair.id}:${i}`));
      out.push({ textId: pair.id, originalId: pair.id, textKind: 'pair', ownWords: false, step: 'pair', question: pairQuestion(rng, pair, q) });
    });
  }
  return out;
}
