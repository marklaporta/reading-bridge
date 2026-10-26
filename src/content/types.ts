/** Why a wrong choice is wrong. Controls difficulty and drives feedback. */
export type LureType =
  | 'opposite' // the reverse kind of feeling
  | 'close' // a similar feeling the text did not state
  | 'other-character' // belongs to someone else in the text
  | 'reported' // what a character said, not what the story states
  | 'not-in-text'; // "the story doesn't say" when the story does say

export type AnswerKind = 'stated' | 'not-in-text';

export interface Sentence {
  id: string;
  text: string;
}

export interface Choice {
  text: string;
  /** Absent on the correct choice. */
  lure?: LureType;
  /** What to tell her when she picks this lure. Generic hints are used when absent. */
  hint?: string;
}

export interface Question {
  id: string;
  sentences: Sentence[];
  prompt: string;
  choices: Choice[];
  answer: number;
  /** Sentence ids that hold the answer; highlighted after a wrong answer. */
  evidence: string[];
  answerKind: AnswerKind;
  explanation: string;
}

export type Step = 'a' | 'b' | 'c';

export interface LessonSpec {
  /** Stable id, reported to TimeBack. Never changes once published. */
  id: string;
  level: number;
  step: Step;
  /** What parents see in the TimeBack activity feed. */
  name: string;
  skill: string;
  /** Expected focused minutes, which is also the XP cap. */
  expectedXp: number;
  questionCount: number;
}
