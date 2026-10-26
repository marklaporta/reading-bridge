import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/generator';
import { emptyProgress, recordRun } from '../src/engine/progress';
import { startRun } from '../src/engine/run';

const allPassed = LESSONS.reduce((p, l) => recordRun(p, l.id, { passed: true, accuracy: 1, xp: 1 }), emptyProgress());
const reviewLevels = (id: string) =>
  Array.from({ length: 20 }, (_, seed) => startRun(LESSONS.find((l) => l.id === id)!, allPassed, seed + 1))
    .flatMap((r) => r.questions.filter((q) => q.reviewOf))
    .map((q) => LESSONS.find((l) => l.id === q.reviewOf)!.level);

describe('review questions', () => {
  it('come from earlier levels in the early lessons', () => {
    const levels = reviewLevels('L03a');
    expect(levels.length).toBeGreaterThan(0);
    expect(levels.every((n) => n < 3)).toBe(true);
  });

  it('never show a named feeling once stories stop naming it', () => {
    expect(reviewLevels('L05a')).toEqual([]);
    const fable = reviewLevels('L06a');
    expect(fable.length).toBeGreaterThan(0);
    expect(fable.every((n) => n === 5)).toBe(true);
    expect(reviewLevels('L08a').every((n) => n >= 5 && n < 8)).toBe(true);
  });
});
