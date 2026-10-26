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
   * Words that mean the same thing, used in the passage at level 3+.
   * Only unambiguous ones: "glad" can only mean happy among our choices.
   */
  synonyms: string[];
  /**
   * Other feelings that a child could fairly read into this one's synonyms
   * ("nervous" could be scared too). Never offered as wrong answers at level 3.
   */
  tooClose?: string[];
}

export const FEELINGS: Feeling[] = [
  { word: 'happy', valence: 'good', synonyms: ['glad', 'cheerful'] },
  { word: 'proud', valence: 'good', synonyms: [] },
  { word: 'excited', valence: 'good', synonyms: ['thrilled'], tooClose: ['happy'] },
  { word: 'calm', valence: 'good', synonyms: ['relaxed', 'peaceful'] },
  { word: 'sad', valence: 'bad', synonyms: ['unhappy'] },
  { word: 'angry', valence: 'bad', synonyms: ['mad'] },
  { word: 'scared', valence: 'bad', synonyms: ['afraid', 'frightened'], tooClose: ['worried'] },
  { word: 'embarrassed', valence: 'bad', synonyms: [] },
  { word: 'worried', valence: 'bad', synonyms: ['nervous'], tooClose: ['scared'] },
  { word: 'tired', valence: 'bad', synonyms: ['sleepy'] },
];

export const FEELINGS_WITH_SYNONYMS = FEELINGS.filter((f) => f.synonyms.length > 0);
