// XP rules, following Alpha's policy as reported by TimeBack:
// 1 XP per focused minute (capped at the lesson's expected XP), nothing under 80%,
// nothing for a lesson already paid out, nothing when the run looks like guessing.

export const PASS_MARK = 0.8;
export const RAPID_GUESS_LIMIT = 3;

/**
 * A first answer faster than this is too quick to have read the question: a rapid guess.
 * Scales with how much there is to read (about 80 ms a word, far faster than any
 * child reads), so a three-word sentence isn't held to the same bar as a fable.
 */
export function rapidGuessMs(wordsToRead: number) {
  return Math.min(6000, Math.max(800, wordsToRead * 80));
}

/** First-try answers needed to pass a lesson of this length. */
export function passCount(total: number) {
  return Math.ceil(total * PASS_MARK);
}

export interface XpInput {
  correct: number;
  total: number;
  focusedSeconds: number;
  expectedXp: number;
  alreadyPaid: boolean;
  firstAttempt: boolean;
  rapidGuesses: number;
}

export interface XpResult {
  xp: number;
  passed: boolean;
  accuracy: number;
  /** True when the run failed only because answers came too fast. */
  rushed: boolean;
  /** Parent-readable reason, mirrors the wording on TimeBack's activity feed. */
  reason: string;
}

export function computeXp(input: XpInput): XpResult {
  const accuracy = input.total === 0 ? 0 : input.correct / input.total;
  const passed = accuracy >= PASS_MARK;
  if (input.rapidGuesses >= RAPID_GUESS_LIMIT) {
    return { xp: 0, passed: false, rushed: true, accuracy, reason: 'No XP: answers were too fast to have been read' };
  }
  if (!passed) return { xp: 0, passed, rushed: false, accuracy, reason: 'No XP: under 80%' };
  if (input.alreadyPaid) return { xp: 0, passed, rushed: false, accuracy, reason: 'No XP this time: lesson already earned' };
  const minutes = Math.max(1, Math.round(input.focusedSeconds / 60));
  const base = Math.min(input.expectedXp, minutes);
  const bonus = input.firstAttempt && input.correct === input.total ? 1 : 0;
  return {
    xp: base + bonus,
    passed,
    rushed: false,
    accuracy,
    reason: bonus ? `+${base} XP, +1 bonus for a perfect first try` : `+${base} XP`,
  };
}
