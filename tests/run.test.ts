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
    const namesFeeling = new Set(['stated', 'synonym', 'two', 'said']);
    const levelOf = (id: string) => LESSONS.find((l) => l.id === id)!.level;
    const feelingLevels = new Set(LESSONS.filter((l) => namesFeeling.has(l.kind)).map((l) => l.level));
    expect(reviewLevels('L05a')).toEqual([]);
    for (const l of LESSONS.filter((x) => !namesFeeling.has(x.kind))) {
      expect(reviewLevels(l.id).some((n) => feelingLevels.has(n)), l.id).toBe(false);
    }
    expect(reviewLevels('L06a').length).toBeGreaterThan(0);
    expect(reviewLevels('L06a').every((n) => n < levelOf('L06a'))).toBe(true);
  });
});

describe('lesson length', () => {
  it('review replaces fresh questions instead of adding to them', () => {
    for (const l of LESSONS) expect(startRun(l, allPassed, 7).questions, l.id).toHaveLength(l.questionCount);
  });

  it('reads each text once and asks at least two questions about it', () => {
    // These ask one question per text by design: the main topic, the best title and the prediction.
    const onePerText = ['L08a', 'L12a'];
    for (const l of LESSONS.filter((x) => x.kind === 'passage' && !onePerText.includes(x.id))) {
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
