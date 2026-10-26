import { describe, expect, it } from 'vitest';
import { computeXp, passCount, rapidGuessMs } from '../src/engine/xp';

const base = {
  correct: 8,
  total: 10,
  focusedSeconds: 240,
  expectedXp: 5,
  alreadyPaid: false,
  firstAttempt: true,
  rapidGuesses: 0,
};

describe('computeXp', () => {
  it('pays focused minutes at 80% or more', () => {
    expect(computeXp(base)).toMatchObject({ xp: 4, passed: true });
  });
  it('pays nothing under 80%', () => {
    expect(computeXp({ ...base, correct: 7 })).toMatchObject({ xp: 0, passed: false, reason: 'No XP: under 80%' });
  });
  it('caps at expected XP', () => {
    expect(computeXp({ ...base, focusedSeconds: 1200 }).xp).toBe(5);
  });
  it('adds a bonus for a perfect first try only', () => {
    expect(computeXp({ ...base, correct: 10 }).xp).toBe(5);
    expect(computeXp({ ...base, correct: 10, firstAttempt: false }).xp).toBe(4);
  });
  it('pays a lesson only once', () => {
    expect(computeXp({ ...base, alreadyPaid: true })).toMatchObject({ xp: 0, passed: true });
  });
  it('pays nothing for rapid guessing', () => {
    expect(computeXp({ ...base, correct: 10, rapidGuesses: 3 })).toMatchObject({ xp: 0, passed: false, rushed: true });
    expect(computeXp({ ...base, correct: 7 }).rushed).toBe(false);
  });
  it('needs 8 of 10 to pass', () => {
    expect(passCount(10)).toBe(8);
    expect(computeXp({ ...base, correct: passCount(10) }).passed).toBe(true);
  });
  it('scales the rapid-guess bar with how much there is to read', () => {
    expect(rapidGuessMs(6)).toBe(800);
    expect(rapidGuessMs(30)).toBe(2400);
    expect(rapidGuessMs(200)).toBe(6000);
  });
});
