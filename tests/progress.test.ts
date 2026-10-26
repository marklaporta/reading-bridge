import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/content/generator';
import { currentLesson, emptyProgress, recordRun } from '../src/engine/progress';

describe('currentLesson', () => {
  it('starts at the first lesson', () => {
    expect(currentLesson(emptyProgress())?.id).toBe('L01a');
  });
  it('moves on only after a pass', () => {
    let p = recordRun(emptyProgress(), 'L01a', { passed: false, accuracy: 0.5, xp: 0 });
    expect(currentLesson(p)?.id).toBe('L01a');
    p = recordRun(p, 'L01a', { passed: true, accuracy: 0.9, xp: 3 });
    expect(currentLesson(p)?.id).toBe('L02a');
  });
  it('is undefined once every lesson is passed', () => {
    const p = LESSONS.reduce((acc, l) => recordRun(acc, l.id, { passed: true, accuracy: 1, xp: 1 }), emptyProgress());
    expect(currentLesson(p)).toBeUndefined();
  });
});
