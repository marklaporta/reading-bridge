import { expect, it } from 'vitest';
import { BANDS } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';
import { bank } from '../src/engine/items';

it('reports the always-right reader climb over 15 days of 40 questions', () => {
  const run = runDays(makeLearner(30, 7), 15, 40);
  const firstQuestion = Object.fromEntries(BANDS.map((band) => [band, run.served.findIndex((s) => s.item.band === band) + 1]));
  console.log('Always-right reader: first question per band', JSON.stringify(firstQuestion));
  const b = bank();
  const passages: { id: string; words: number; question: number }[] = [];
  for (const [index, s] of run.served.entries()) {
    if (passages.at(-1)?.id === s.item.passageId) continue;
    const p = b.passages.get(s.item.passageId)!;
    const longest = Math.max(...passages.slice(-6).map((v) => v.words));
    // Revisited short texts count as visits: an old long text must not stay
    // in the scheduler's length window just because a passage is seen twice.
    if (passages.length >= 6) expect(p.words / longest, `Question ${index + 1}: ${p.id}`).toBeLessThanOrEqual(3);
    passages.push({ id: p.id, words: p.words, question: index + 1 });
  }
  expect(run.served).toHaveLength(600);
  expect(run.served.every((s) => s.correct)).toBe(true);
  expect(Object.values(firstQuestion).every((n) => n > 0)).toBe(true);
}, 30_000); // A 600-question simulation: slow under a loaded full run.
