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
  | 'thinks-inferred' // picked "we figured it out" for something the story said
  | 'literal'; // reads an idiom word for word

export type AnswerKind = 'stated' | 'inferred' | 'not-in-text';

export interface Sentence {
  id: string;
  /** May mark bold words **like this**. */
  text: string;
  /** Not body text: a nonfiction passage's heading, or the caption under its picture. */
  role?: 'heading' | 'caption';
}

/** A sourced table shown with a passage (federal data or facts from public-domain text). */
export interface DataTable {
  id: string;
  title: string;
  agency: string;
  sourceUrl: string;
  dataUrl?: string;
  retrieved?: string;
  note?: string;
  columns: { key: string; label: string; unit?: string }[];
  rows: { id: string; cells: (string | number)[] }[];
  /** Also draw it as a simple chart. */
  display?: { kind: 'bar' | 'line'; x: string; y: string[] };
}

/** One text in the passage pane. Questions comparing two texts have two. */
export interface Section {
  /** Lines/stanzas or speech blocks; drama also marks directions in italics. */
  format?: 'verse' | 'drama';
  /** Shown above the text when there are two. */
  title?: string;
  /** Stands in for a photo (nonfiction). */
  picture?: string;
  sentenceIds: string[];
  /** Longer passages: sentence ids grouped by paragraph. */
  paragraphs?: string[][];
  /** Show paragraph numbers, for questions that refer to them. */
  numbered?: boolean;
  /** A data table under the text. Evidence ids 't:<rowId>' (a row) and 't:<rowId>:<colKey>' (a cell). */
  table?: DataTable;
}

export interface Choice {
  text: string;
  /** Absent on each correct choice. */
  lure?: LureType;
  /** Feedback shown if she picks this choice; falls back to a message for the lure type. */
  hint?: string;
}

export interface Question {
  id: string;
  sentences: Sentence[];
  prompt: string;
  choices: Choice[];
  /** One index, or exactly two distinct indices for a choose-two question. */
  answer: number | [number, number];
  /** Sentence ids that hold the answer; highlighted after a wrong answer. */
  evidence: string[];
  answerKind: AnswerKind;
  explanation: string;
  /** Absent for a single plain story. */
  sections?: Section[];
}

/** Builders for the original single-answer format keep their narrower return type. */
export interface SingleQuestion extends Question {
  answer: number;
}

export const answerIndices = (q: Pick<Question, 'answer'>): number[] => Array.isArray(q.answer) ? q.answer : [q.answer];

/** A submitted answer must contain exactly the required number of distinct choices. */
export function validPick(q: Pick<Question, 'answer' | 'choices'>, pick: number | readonly number[]) {
  const indices = typeof pick === 'number' ? [pick] : pick;
  return indices.length === answerIndices(q).length && new Set(indices).size === indices.length
    && indices.every((i) => Number.isInteger(i) && i >= 0 && i < q.choices.length);
}

export function isCorrect(q: Pick<Question, 'answer' | 'choices'>, pick: number | readonly number[]) {
  const indices = typeof pick === 'number' ? [pick] : pick;
  return validPick(q, pick) && answerIndices(q).every((i) => indices.includes(i));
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
  /** Which question builder the lesson uses. */
  kind: LessonKind;
}

export type LessonKind =
  | 'stated' // the sentence names the feeling
  | 'synonym' // ... in different words
  | 'two' // two characters
  | 'said' // said vs true
  | 'actions' // feeling from actions
  | 'idiom' // what a phrase means
  | 'pov' // who is telling the story
  | 'passage'; // fables, fact passages and pairs (passages.ts)
