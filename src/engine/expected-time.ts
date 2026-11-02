// Expected time for a question: how long an average student at an average school,
// reading at the question's grade level, would take. XP is paid from this, not
// from the clock, so a focused, accurate reader earns more XP per minute.
import { BAND_INFO, NODE, type Band } from '../graph/graph';
import { tableCells, type Item, type PassageRecord } from './items';

/** A table cell takes about as long to read as two words. */
export const WORDS_PER_CELL = 2;

/**
 * Silent reading rate with comprehension, 50th percentile, words per minute.
 * - Grade 1: 60, the oral norm (Hasbrouck & Tindal 2017, winter of grade 1); silent
 *   rates aren't normed this early.
 * - Grade 2: 115 (Spichtig et al. 2016, "The Decline of Comprehension-Based Silent
 *   Reading Efficiency in the United States", Reading Research Quarterly).
 * - Grade 3: 130, interpolated (oral reading fluency in spring of grade 3 is 112).
 * - Grade 4: 147 (Spichtig et al. 2016).
 * - Grades 5 to 12: about +15 a grade, flattening near adult rates. Approximate.
 */
export const WPM_BY_GRADE: [grade: number, wpm: number][] = [
  [1, 60], [2, 115], [3, 130], [4, 147], [5, 160], [6, 175], [7, 190], [8, 200], [9, 210], [10, 220], [11, 230], [12, 240],
];

/** Reading rate at a (possibly fractional) grade, interpolated between table rows. */
export function wpmAt(grade: number) {
  const t = WPM_BY_GRADE;
  if (grade <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (grade <= t[i][0]) {
      const [g0, w0] = t[i - 1];
      const [g1, w1] = t[i];
      return w0 + ((grade - g0) / (g1 - g0)) * (w1 - w0);
    }
  }
  return t[t.length - 1][1];
}

/** Decision time constants, in one place. */
export const DECISION = {
  /** Seconds per answer choice, for a stated (literal) answer. */
  perChoice: 2.5,
  /** Check a second answer against the text, then submit the pair. */
  chooseTwo: 1.5,
  inferred: 1.5,
  /** Grades 9 to SAT analysis items: structure and purpose, argument, cross-text, data. */
  analysis: 2,
  twoTexts: 1.3,
  /** Later questions on a passage already read: a re-check of this share of its reading time. */
  recheck: 0.15,
};

const ANALYSIS_STRANDS = new Set(['structure', 'pov', 'argument', 'compare', 'visuals']);

const words = (t: string) => t.replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;

export function gradeFor(band: Band, passage?: PassageRecord) {
  return passage?.grade ?? BAND_INFO[band].grade;
}

/** Expected seconds for an average reader at this grade. */
export function expectedSeconds(item: Item, passageAlreadyRead: boolean, passage?: PassageRecord) {
  const wpm = wpmAt(gradeFor(item.band, passage));
  const q = item.question;
  const passageWords = words(q.sentences.map((s) => s.text).join(' ')) + tableCells(q) * WORDS_PER_CELL;
  const reading = (passageWords / wpm) * 60;
  const questionWords = words(q.prompt) + q.choices.reduce((a, c) => a + words(c.text), 0) + (Array.isArray(q.answer) ? 2 : 0); // Choose two.
  let decision = DECISION.perChoice * q.choices.length;
  if (Array.isArray(q.answer)) decision *= DECISION.chooseTwo;
  if (q.answerKind !== 'stated') decision *= DECISION.inferred;
  if ((item.band === 'T6' || item.band === 'T7') && ANALYSIS_STRANDS.has(NODE[item.target].strand)) decision *= DECISION.analysis;
  if (item.twoTexts) decision *= DECISION.twoTexts;
  return (passageAlreadyRead ? reading * DECISION.recheck : reading) + (questionWords / wpm) * 60 + decision;
}

// Rapid guesses are judged against a floor that only catches truly impossible speeds
// (an attentive six-year-old must never trip it): half of the words she had to read
// at 400 words a minute plus a second per action (three for choose-two). The passage counts only on its first question,
// and not at all for a short one (T0/T1: one to a few sentences she takes in at a
// glance), where the floor is the question and choices alone. Never under 0.75 s.
export const FLOOR_WPM = 400;
export const FLOOR_EXTRA_S = 1;
export const FLOOR_SHARE = 0.5;
export const FLOOR_MIN_S = 0.75;
/** A right answer counts as a guess only faster than this: physically impossible. */
export const IMPOSSIBLE_S = 1;

export function rapidFloorSeconds(item: Item, passageAlreadyRead: boolean) {
  const q = item.question;
  const short = item.band === 'T0' || item.band === 'T1';
  const passageWords = passageAlreadyRead || short ? 0 : words(q.sentences.map((s) => s.text).join(' ')) + tableCells(q) * WORDS_PER_CELL;
  const questionWords = words(q.prompt) + q.choices.reduce((a, c) => a + words(c.text), 0) + (Array.isArray(q.answer) ? 2 : 0);
  const actions = Array.isArray(q.answer) ? 3 : 1; // two selections and Check
  return Math.max(FLOOR_MIN_S, FLOOR_SHARE * (((passageWords + questionWords) / FLOOR_WPM) * 60 + FLOOR_EXTRA_S * actions));
}

/**
 * Whether an answer is a rapid guess (no XP, and no evidence for the model): a wrong
 * answer under the floor, or a right one under a second. A fast right answer is fine.
 */
export const isRapid = (answerMs: number, floorSeconds: number, correct = false) =>
  correct ? answerMs < IMPOSSIBLE_S * 1000 : answerMs < floorSeconds * 1000;

/**
 * Show the gentle slow-down hint only on a pattern: at least 2 of her last 3 first
 * answers were wrong and under the floor. Never for one quick answer, never for a right one.
 */
export function shouldNudge(recent: { correct: boolean; rapid: boolean }[]) {
  return recent.slice(-3).filter((a) => !a.correct && a.rapid).length >= 2;
}
