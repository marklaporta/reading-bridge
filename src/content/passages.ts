// Passage lessons: fables (fables.ts), fact passages (nonfiction.ts) and pairs of
// texts to compare (pairs.ts). A lesson reads a few texts and asks two or more
// questions about each, so she reads each one once. Lessons whose texts have only
// one question of their own add one from the step before, so the new demand never
// makes up the whole lesson.
import { pick, shuffle, type Rng } from '../engine/rng';
import { FABLES, FIGURED, SAID, type Fable, type PassageQuestion, type PassageStep } from './fables';
import { FACTS, factQuestions, type FactPassage } from './nonfiction';
import { PAIRS, type Pair, type PairQuestion } from './pairs';
import type { Choice, Question, Sentence } from './types';
import variants from './variants.json';

type Draw =
  | { texts: 'fable' | 'fact'; own: PassageStep[]; before?: PassageStep[] }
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
  L09a: { texts: 'fable', own: ['Sp'] },
  L10a: { texts: 'fable', own: ['Ch'] },
  L11b: { texts: 'fact', own: ['Ne'] },
  L12a: { texts: 'fable', own: ['Pr'] },
  N03a: { texts: 'fact', own: ['Nf'] },
  L13a: { texts: 'pair' },
};

/** Questions asked about each text before moving on to the next one. */
const PER_TEXT = 2;

/** A fable or a fact passage, with all of its questions. */
interface Text {
  id: string;
  kind: 'fable' | 'fact';
  sentences: string[];
  questions: PassageQuestion[];
  fact?: FactPassage;
}

const fableText = (f: Fable): Text => ({ id: f.id, kind: 'fable', sentences: f.sentences, questions: f.questions });
const factText = (f: FactPassage): Text => ({
  id: f.id,
  kind: 'fact',
  sentences: f.sentences,
  questions: [...f.questions, ...factQuestions(f, FACTS)],
  fact: f,
});

// Variants made by scripts/make-variants.mjs, already structure-, readability- and
// review-checked. Each text has a few versions (the original first, then its
// variants), and retries rotate through them in order, so she never gets the
// version she just saw when there is another one.
type Variant = (Fable | FactPassage) & { from?: string; source: string };
const VARIANTS = variants as Variant[];

function originalOf(v: Variant) {
  return v.from ?? FABLES.find((f) => v.source.includes(`variant of "${f.title}"`))?.id;
}

const ORIGINALS: Text[] = [...FABLES.map(fableText), ...FACTS.map(factText)];
const VERSIONS = new Map<string, Text[]>(
  ORIGINALS.map((t) => [
    t.id,
    [
      t,
      ...VARIANTS.filter((v) => originalOf(v) === t.id).map((v) =>
        t.kind === 'fact' ? factText(v as FactPassage) : fableText(v as Fable),
      ),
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

function questionsFor(texts: 'fable' | 'fact', steps: PassageStep[]) {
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

/** A whole passage lesson: several questions in a row on each text. */
export function passageLesson(rng: Rng, lessonId: string, count: number, attempt = 0): Omit<Question, 'id'>[] {
  const draw = DRAWS[lessonId];
  const out: Omit<Question, 'id'>[] = [];
  if (draw.texts === 'pair') {
    for (const pair of shuffle(rng, PAIRS)) {
      for (const q of pair.questions.slice(0, count - out.length)) out.push(pairQuestion(rng, pair, q));
    }
    return out;
  }
  const { own, before: earlier = [] } = draw;
  for (const original of shuffle(rng, ORIGINALS.filter((t) => t.kind === draw.texts))) {
    if (out.length >= count) break;
    const text = versionFor(original.id, attempt, own);
    if (!text) continue;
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
