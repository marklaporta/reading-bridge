// Levels 6 to 8: questions drawn from the fable pool. A lesson reads a few fables
// and asks two questions about each, so she reads each story once. Steps whose
// fables have only one question of their own add one from the step before, so the
// new demand never makes up the whole lesson.
import { pick, shuffle, type Rng } from '../engine/rng';
import { FABLES, FIGURED, SAID, type Fable, type PassageQuestion, type PassageStep } from './fables';
import type { Question, Step } from './types';
import variants from './variants.json';

// Which tagged questions each fable lesson asks, and which earlier tags fill in
// when a fable has only one question of its own. Lesson 6a also asks the
// where/when/how questions tagged 6b, since that step was folded into it.
const DRAWS: Record<string, { own: PassageStep[]; before?: PassageStep[] }> = {
  '6a': { own: ['6a', '6b'] },
  '6c': { own: ['6c'], before: ['6a', '6b'] },
  '7a': { own: ['7a'] },
  '7b': { own: ['7b'], before: ['7a'] },
  '7c': { own: ['7c'], before: ['7b'] },
  '8a': { own: ['8a'] },
  '8b': { own: ['8b'], before: ['8a'] },
};
/** Questions asked about each fable before moving on to the next one. */
const PER_FABLE = 2;

// Variants made by scripts/make-variants.mjs, already structure-, readability- and
// review-checked, join the hand-written fables.
const pool: Fable[] = [...FABLES, ...(variants as Fable[])];

function questionsFor(steps: PassageStep[]) {
  return pool.flatMap((f) => f.questions.filter((q) => steps.includes(q.step)).map((q) => ({ fable: f, q })));
}

/** One question, for review inside another lesson. */
export function passageQuestion(rng: Rng, level: number, step: Step): Omit<Question, 'id'> {
  const { fable, q } = pick(rng, questionsFor(DRAWS[`${level}${step}`].own));
  return toQuestion(rng, fable, q);
}

/** A whole fable lesson: questions come in pairs on the same fable. */
export function passageLesson(rng: Rng, level: number, step: Step, count: number): Omit<Question, 'id'>[] {
  const { own, before: earlier = [] } = DRAWS[`${level}${step}`];
  const out: Omit<Question, 'id'>[] = [];
  for (const fable of shuffle(rng, pool)) {
    if (out.length >= count) break;
    const mine = fable.questions.filter((q) => own.includes(q.step));
    const before = shuffle(rng, fable.questions.filter((q) => earlier.includes(q.step)));
    const asked = [...mine, ...before].slice(0, Math.max(mine.length, PER_FABLE));
    for (const q of asked.slice(0, count - out.length)) out.push(toQuestion(rng, fable, q));
  }
  return out;
}

/** How many distinct questions a step can draw on. */
export function poolSize(level: number, step: Step) {
  const { own, before = [] } = DRAWS[`${level}${step}`];
  return questionsFor([...own, ...before]).length;
}

function toQuestion(rng: Rng, fable: Fable, q: PassageQuestion): Omit<Question, 'id'> {
  const sentences = fable.sentences.map((text, i) => ({ id: `s${i + 1}`, text }));
  const correct = { text: q.answer };
  const all = [correct, ...q.lures.map(([text, lure]) => ({ text, lure }))];
  // "Said it / figured it out" always shows in the same order, so it reads like a habit.
  const isSaidOrFigured = q.answer === SAID || q.answer === FIGURED;
  const choices = isSaidOrFigured
    ? [all.find((c) => c.text === SAID)!, all.find((c) => c.text === FIGURED)!]
    : shuffle(rng, all);
  return {
    sentences,
    prompt: q.prompt,
    choices,
    answer: choices.indexOf(correct),
    evidence: q.evidence.map((i) => `s${i + 1}`),
    answerKind: q.kind,
    explanation: q.explain,
  };
}
