/** Why a wrong choice is wrong. Controls difficulty and drives feedback. */
export type LureType =
  | 'opposite' // the reverse kind of feeling
  | 'close' // a similar feeling the text did not state
  | 'other-character' // belongs to someone else in the text
  | 'reported' // what a character said, not what the story states
  | 'not-in-text' // "the story doesn't say" when the story does say
  | 'word-match' // uses a word from the text but doesn't answer the question
  | 'plausible' // sounds right, but the text never supports it
  | 'too-narrow' // one detail offered as the main idea
  | 'thinks-stated' // picked "the story said it" for something we figured out
  | 'thinks-inferred'; // picked "we figured it out" for something the story said

export type AnswerKind = 'stated' | 'inferred' | 'not-in-text';

export interface Sentence {
  id: string;
  text: string;
}

export interface Choice {
  text: string;
  /** Absent on the correct choice. */
  lure?: LureType;
  /** Feedback shown if she picks this choice; falls back to a message for the lure type. */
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
  /** Shown before the first question: what this lesson asks for, or what changed. */
  tip: string;
}
