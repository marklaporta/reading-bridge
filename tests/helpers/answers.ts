import { answerIndices, type Question } from '../../src/content/types';

/** A valid submission containing a wrong choice, for either question format. */
export function wrongAnswer(q: Question): number | number[] {
  const keys = answerIndices(q);
  const wrong = q.choices.findIndex((_, i) => !keys.includes(i));
  return Array.isArray(q.answer) ? [keys[0], wrong] : wrong;
}
