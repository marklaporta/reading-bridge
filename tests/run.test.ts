import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/generator';
import { emptyProgress, recordRun } from '../src/engine/progress';
import { startRun, storyText } from '../src/engine/run';
import { generateLesson } from '../src/content/generator';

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

describe('lesson length', () => {
  it('review replaces fresh questions instead of adding to them', () => {
    for (const l of LESSONS) expect(startRun(l, allPassed, 7).questions, l.id).toHaveLength(l.questionCount);
  });

  it('reads each fable once and asks at least two questions about it', () => {
    for (const l of LESSONS.filter((x) => x.level >= 6 && x.id !== 'L08a')) {
      const qs = generateLesson(l, 11);
      const runs: number[] = [];
      qs.forEach((q, i) => (i > 0 && storyText(q) === storyText(qs[i - 1]) ? runs[runs.length - 1]++ : runs.push(1)));
      expect(runs.length, `${l.id}: a fable came back`).toBe(new Set(qs.map(storyText)).size);
      expect(runs.slice(0, -1).every((n) => n >= 2), l.id).toBe(true);
    }
  });

  it('keeps pairs together when review is mixed in', () => {
    const run = startRun(LESSONS.find((l) => l.id === 'L07a')!, allPassed, 3);
    const fresh = run.questions.filter((q) => !q.reviewOf);
    const seen = new Set<string>();
    let last = '';
    for (const q of run.questions) {
      const t = storyText(q);
      if (t !== last) {
        expect(seen.has(t) && !q.reviewOf, 'a story came back after another one').toBe(false);
        seen.add(t);
      }
      last = t;
    }
    expect(fresh.length).toBe(8);
  });
});
