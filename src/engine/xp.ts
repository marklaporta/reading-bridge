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

// ---------- Adaptive sessions ----------
// XP is paid per question from its expected time for an average reader at the
// question's grade (expected-time.ts): expected seconds / 60, for a right first
// answer only. Nothing for a rapid guess. The whole session pays nothing under 80%
// or with too many rapid guesses; a session with no misses earns a 10% bonus.
// The session pays at most 4 XP per focused minute.

export interface SessionAnswer {
  correct: boolean;
  rapid: boolean;
  /** How long she took to answer, ms. */
  ms: number;
  expectedSeconds: number;
}

export interface SessionXp {
  xp: number;
  fromQuestions: number;
  bonus: number;
  right: number;
  answered: number;
  accuracy: number;
  rapidGuesses: number;
  /** Expected time over her actual time, on right answers (2 = twice as fast as average). */
  speed: number;
  /** Expected XP of everything served: the sum of expected minutes. */
  expectedXp: number;
  /** Plain reason when the session pays nothing. */
  reason?: string;
  /** True when the 4-XP-a-minute cap cut the total. */
  capped: boolean;
}

export const MAX_XP_PER_MINUTE = 4;

export const questionXp = (a: SessionAnswer) => (a.correct && !a.rapid ? a.expectedSeconds / 60 : 0);

/** `focusedSeconds`, when given, caps the session at 4 XP per focused minute. */
export function sessionXp(answers: SessionAnswer[], focusedSeconds?: number): SessionXp {
  const answered = answers.length;
  const right = answers.filter((a) => a.correct).length;
  const accuracy = answered ? right / answered : 0;
  const rapidGuesses = answers.filter((a) => a.rapid).length;
  const fromQuestions = answers.reduce((s, a) => s + questionXp(a), 0);
  const rightOnes = answers.filter((a) => a.correct && !a.rapid);
  const actual = rightOnes.reduce((s, a) => s + a.ms / 1000, 0);
  const speed = actual > 0 ? rightOnes.reduce((s, a) => s + a.expectedSeconds, 0) / actual : 0;
  const expectedXp = answers.reduce((s, a) => s + a.expectedSeconds / 60, 0);
  const base = { fromQuestions, right, answered, accuracy, rapidGuesses, speed, expectedXp, capped: false };
  if (answered === 0) return { ...base, xp: 0, bonus: 0, reason: 'No questions answered yet' };
  if (rapidGuesses >= RAPID_GUESS_LIMIT) return { ...base, xp: 0, bonus: 0, reason: 'No XP today: some answers were too fast to have been read' };
  if (accuracy < PASS_MARK) return { ...base, xp: 0, bonus: 0, reason: 'No XP today: fewer than 8 in 10 were right the first time' };
  const bonus = right === answered ? Math.max(1, fromQuestions * 0.1) : 0;
  const cap = focusedSeconds === undefined ? Infinity : (MAX_XP_PER_MINUTE * focusedSeconds) / 60;
  const total = Math.min(fromQuestions + bonus, cap);
  return { ...base, xp: Math.round(total), bonus, capped: fromQuestions + bonus > cap };
}
