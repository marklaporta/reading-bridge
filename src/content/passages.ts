// Levels 7 to 9: questions drawn from the fable pool. Each lesson step has its own
// question pool; steps b and c also mix in some questions from the step before,
// so the new demand never makes up the whole lesson.
import { pick, shuffle, type Rng } from '../engine/rng';
import { FABLES, FIGURED, SAID, type Fable, type PassageQuestion, type PassageStep } from './fables';
import type { Question, Step } from './types';
import variants from './variants.json';

const PREVIOUS: Partial<Record<PassageStep, PassageStep>> = {
  '7b': '7a',
  '7c': '7b',
  '8b': '8a',
  '8c': '8b',
  '9b': '9a',
  '9c': '9b',
};
const OWN_SHARE = 0.7;

// Variants made by scripts/make-variants.mjs, already structure-, readability- and
// review-checked, join the hand-written fables.
const pool: Fable[] = [...FABLES, ...(variants as Fable[])];

function questionsFor(step: PassageStep) {
  return pool.flatMap((f) => f.questions.filter((q) => q.step === step).map((q) => ({ fable: f, q })));
}

export function passageQuestion(rng: Rng, level: number, step: Step): Omit<Question, 'id'> {
  const own = `${level}${step}` as PassageStep;
  const prev = PREVIOUS[own];
  const from = prev && rng() > OWN_SHARE ? prev : own;
  const { fable, q } = pick(rng, questionsFor(from));
  return toQuestion(rng, fable, q);
}

/** How many distinct questions a step can draw on. */
export function poolSize(level: number, step: Step) {
  const own = `${level}${step}` as PassageStep;
  const prev = PREVIOUS[own];
  return questionsFor(own).length + (prev ? questionsFor(prev).length : 0);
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
