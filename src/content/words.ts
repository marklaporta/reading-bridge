// Word lists for the template levels (1 to 5).
// Names are short and easy to decode; feelings are grouped so we can control
// how close a wrong answer is to the right one.

export const NAMES = [
  'Jill', 'Jack', 'Sam', 'Mia', 'Ben', 'Ana', 'Leo', 'Zoe', 'Max', 'Ivy',
  'Omar', 'Rosa', 'Kai', 'Lily', 'Finn', 'Nora', 'Raj', 'Ella', 'Tom', 'Ava',
] as const;

export type Valence = 'good' | 'bad';

export interface Feeling {
  word: string;
  valence: Valence;
  /**
   * Words that mean the same thing, used in the passage at level 2.
   * Only unambiguous ones: "glad" can only mean happy among our choices.
   */
  synonyms: string[];
  /** Feelings never offered as wrong choices when the passage uses a synonym. */
  confusable?: string[];
}

export const FEELINGS: Feeling[] = [
  { word: 'happy', valence: 'good', synonyms: ['glad', 'cheerful'], confusable: ['excited'] },
  { word: 'proud', valence: 'good', synonyms: [] },
  { word: 'excited', valence: 'good', synonyms: ['thrilled'], confusable: ['happy'] },
  { word: 'calm', valence: 'good', synonyms: ['relaxed', 'peaceful'], confusable: ['happy', 'tired'] },
  { word: 'sad', valence: 'bad', synonyms: ['unhappy'], confusable: ['angry', 'worried', 'scared', 'embarrassed'] },
  { word: 'angry', valence: 'bad', synonyms: ['mad'] },
  { word: 'scared', valence: 'bad', synonyms: ['afraid', 'frightened'], confusable: ['worried'] },
  { word: 'embarrassed', valence: 'bad', synonyms: [] },
  { word: 'worried', valence: 'bad', synonyms: ['nervous'], confusable: ['scared'] },
  { word: 'tired', valence: 'bad', synonyms: ['sleepy'], confusable: ['calm'] },
];

export const FEELINGS_WITH_SYNONYMS = FEELINGS.filter((f) => f.synonyms.length > 0);
