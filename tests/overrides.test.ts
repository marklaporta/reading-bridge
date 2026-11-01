// Hand-checked fixes to mined questions, applied last at collect (scripts/mine/overrides.mjs).
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS module
import { applyOverrides } from '../scripts/mine/overrides.mjs';
// @ts-expect-error plain JS module
import { choiceProblems } from '../scripts/mine/checks.mjs';

const item = (id: string, prompt: string, answer: string) => ({ id, prompt, answer, lures: [['b', 'plausible'], ['c', 'plausible'], ['d', 'plausible']], target: 'details.find-stated@T0', evidence: ['s1'], kind: 'stated', passed: true, problems: [] as string[] });
const recheck = (i: { target: string; answer: string; lures: unknown[] }) => choiceProblems({ skill: i.target, answer: i.answer, lures: i.lures });

describe('overrides', () => {
  it('drops, patches, re-gates, and skips stale or missing entries', () => {
    const items = [item('a-q1', 'What does Ann have?', 'a fan'), item('b-q1', 'Who ran?', 'the dog'), item('c-q1', 'Where?', 'home'), item('d-q1', 'Why?', 'to eat')];
    const counts = applyOverrides(
      items,
      {
        items: {
          // Matches after normalising curly quotes and spaces.
          'a-q1': { match: { prompt: 'What  does Ann have?', answer: 'a fan' }, drop: true, reason: 'two right answers' },
          'b-q1': { match: { prompt: 'Who ran?', answer: 'the dog' }, set: { answer: 'the big dog', target: 'characters.who-feels@T0' }, reason: 'key' },
          'c-q1': { match: { prompt: 'Where?', answer: 'school' }, drop: true },
          'd-q1': { match: { prompt: 'Why?', answer: 'to eat' }, set: { lures: [['x', 'plausible']] } },
          'gone-q1': { match: { prompt: 'x', answer: 'y' }, drop: true },
        },
      },
      recheck,
    );
    expect(counts).toEqual({ applied: 2, dropped: 1, stale: 1, failedRecheck: 1, missing: 1 });
    expect(items[0]).toMatchObject({ passed: false });
    expect(items[0].problems[0]).toMatch(/^override: drop/);
    expect(items[1]).toMatchObject({ passed: true, answer: 'the big dog', target: 'characters.who-feels@T0' });
    expect(items[2].passed).toBe(true);
    // A patch that leaves 2 choices fails the 4-choice gate.
    expect(items[3].passed).toBe(false);
    expect(items[3].problems[0]).toMatch(/after override: 2 choices instead of 4/);
  });

  it('a missing file is a no-op', () => {
    const items = [item('a-q1', 'p', 'a')];
    expect(applyOverrides(items, undefined, recheck)).toEqual({ applied: 0, dropped: 0, stale: 0, failedRecheck: 0, missing: 0 });
    expect(items[0].passed).toBe(true);
  });
});
