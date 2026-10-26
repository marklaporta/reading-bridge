// Lesson registry and question generator. Levels 1 to 6 are built from templates
// and word lists, so a retry with a new seed gets new names and feelings that test
// the same skill. Levels 7 to 9 draw on the fable pool (passages.ts).
import { makeRng, pick, sample, shuffle, type Rng } from '../engine/rng';
import { ACTION_CUES } from './actions';
import { passageQuestion, poolSize } from './passages';
import { FEELINGS, FEELINGS_WITH_SYNONYMS, NAMES, type Feeling } from './words';
import type { Choice, LessonSpec, LureType, Question, Sentence, Step } from './types';

const DOESNT_SAY = "The story doesn't say";

interface ChoicePlan {
  correct: string;
  /** Lures that must appear, in addition to filler feelings. */
  fixed?: Choice[];
  total: number;
  /** How many filler lures share the answer's valence (harder). */
  close: number;
  answerFeeling?: Feeling;
  /** Feelings never to offer as fillers. */
  avoid?: string[];
  /** Close lures to use instead of any same-valence feeling. */
  closePool?: string[];
}

function opposites(f: Feeling) {
  return FEELINGS.filter((x) => x.valence !== f.valence);
}

function closeOnes(f: Feeling) {
  return FEELINGS.filter((x) => x.valence === f.valence && x.word !== f.word);
}

function buildChoices(rng: Rng, plan: ChoicePlan): { choices: Choice[]; answer: number } {
  const used = new Set<string>([plan.correct, ...(plan.fixed ?? []).map((c) => c.text), ...(plan.avoid ?? [])]);
  const lures: Choice[] = [...(plan.fixed ?? [])];
  const fillerNeeded = plan.total - 1 - lures.length;
  const f = plan.answerFeeling;
  const closeWanted = Math.min(plan.close, fillerNeeded);
  const addFrom = (pool: Feeling[], n: number, lure: LureType) => {
    for (const x of shuffle(rng, pool)) {
      if (n <= 0) break;
      if (used.has(x.word)) continue;
      used.add(x.word);
      lures.push({ text: x.word, lure });
      n--;
    }
  };
  if (f) {
    const closePool = plan.closePool ? FEELINGS.filter((x) => plan.closePool!.includes(x.word)) : closeOnes(f);
    addFrom(closePool, closeWanted, 'close');
    addFrom(opposites(f), plan.total - 1 - lures.length, 'opposite');
  }
  // Top up from anything unused (only needed when pools run dry).
  addFrom(FEELINGS, plan.total - 1 - lures.length, 'opposite');
  const choices = shuffle(rng, [{ text: plan.correct }, ...lures]);
  return { choices, answer: choices.findIndex((c) => !c.lure) };
}

function s(id: number, text: string): Sentence {
  return { id: `s${id}`, text };
}

function quote(sentence: Sentence) {
  return `The story says: "${sentence.text}"`;
}

// ---------- Level 1 and 2: one sentence, stated feeling ----------

function statedFeeling(rng: Rng, total: number, close: number): Omit<Question, 'id'> {
  const name = pick(rng, NAMES);
  const f = pick(rng, FEELINGS);
  const sent = s(1, `${name} was ${f.word}.`);
  return {
    sentences: [sent],
    prompt: `How did ${name} feel?`,
    ...buildChoices(rng, { correct: f.word, total, close, answerFeeling: f }),
    evidence: [sent.id],
    answerKind: 'stated',
    explanation: quote(sent),
  };
}

// ---------- Level 3: the passage uses a word that means the same ----------

function synonymFeeling(rng: Rng, close: number): Omit<Question, 'id'> {
  const name = pick(rng, NAMES);
  const f = pick(rng, FEELINGS_WITH_SYNONYMS);
  const syn = pick(rng, f.synonyms);
  const sent = s(1, `${name} was ${syn}.`);
  return {
    sentences: [sent],
    prompt: `How did ${name} feel?`,
    ...buildChoices(rng, { correct: f.word, total: 4, close, answerFeeling: f, avoid: f.confusable }),
    evidence: [sent.id],
    answerKind: 'stated',
    explanation: `${quote(sent)} "${capital(syn)}" means ${f.word}.`,
  };
}

// ---------- Level 4: two characters ----------

function twoCharacters(rng: Rng, step: Step): Omit<Question, 'id'> {
  const [a, b] = sample(rng, NAMES, 2);
  const fa = pick(rng, FEELINGS);
  // Step a and b: feelings are clearly different. Step c: they can be close.
  const pool = step === 'c' ? closeOnes(fa) : opposites(fa);
  const fb = pick(rng, pool);
  let sentences: Sentence[];
  let evidenceFor: (who: 'a' | 'b') => Sentence;
  if (step === 'a') {
    const only = s(1, `${a} was ${fa.word} and ${b} was ${fb.word}.`);
    sentences = [only];
    evidenceFor = () => only;
  } else {
    const first = s(1, `${a} was ${fa.word}.`);
    const second = s(2, `${b} was ${fb.word}.`);
    sentences = [first, second];
    evidenceFor = (who) => (who === 'a' ? first : second);
  }
  const who = rng() < 0.5 ? 'a' : 'b';
  const [name, f, other] = who === 'a' ? [a, fa, fb] : [b, fb, fa];
  const total = step === 'a' ? 3 : 4;
  const ev = evidenceFor(who);
  return {
    sentences,
    prompt: `How did ${name} feel?`,
    ...buildChoices(rng, {
      correct: f.word,
      total,
      close: step === 'c' ? 1 : 0,
      answerFeeling: f,
      fixed: [
        { text: other.word, lure: 'other-character', hint: `That's how ${who === 'a' ? b : a} felt. The question asks about ${name}.` },
      ],
    }),
    evidence: [ev.id],
    answerKind: 'stated',
    explanation: `${quote(ev)} ${capital(other.word)} was how ${who === 'a' ? b : a} felt.`,
  };
}

// ---------- Level 5: said vs true ----------

type SaidKind = 'what-said' | 'reported' | 'stated';

function saidVsTrue(rng: Rng, step: Step): Omit<Question, 'id'> {
  const [a, b, c] = sample(rng, NAMES, 3);
  const f = pick(rng, FEELINGS);
  const fc = pick(rng, opposites(f)); // a third character's feeling, step c only
  const kinds: SaidKind[] =
    step === 'a' ? ['what-said'] : ['what-said', 'reported', 'reported', 'stated'];
  const kind = pick(rng, kinds);
  const said = s(1, `${a} said ${b} was ${f.word}.`);
  const extra = s(2, `${c} was ${fc.word}.`);

  if (kind === 'what-said') {
    return {
      sentences: step === 'c' ? [said, extra] : [said],
      prompt: `What does ${a} think about how ${b} feels?`,
      ...buildChoices(rng, {
        correct: `${a} thinks ${b} is ${f.word}`,
        total: 4,
        close: 0,
        fixed: [
          ...(step === 'c'
            ? [{ text: `${a} thinks ${b} is ${fc.word}`, lure: 'other-character' as const, hint: `That's how ${c} felt. The question asks what ${a} said about ${b}.` }]
            : []),
          ...sample(rng, opposites(f).filter((x) => x !== fc), step === 'c' ? 2 : 3).map((x) => ({
            text: `${a} thinks ${b} is ${x.word}`,
            lure: 'opposite' as const,
          })),
        ],
      }),
      evidence: [said.id],
      answerKind: 'stated',
      explanation: quote(said),
    };
  }

  if (kind === 'reported') {
    const fixed: Choice[] = [{ text: f.word, lure: 'reported', hint: `That's what ${a} said. Does the story say it is true?` }];
    if (step === 'c') fixed.push({ text: fc.word, lure: 'other-character', hint: `That's how ${c} felt. The question asks about ${b}.` });
    return {
      sentences: step === 'c' ? [said, extra] : [said],
      prompt: `How did ${b} really feel?`,
      ...buildChoices(rng, { correct: DOESNT_SAY, total: 4, close: 0, answerFeeling: f, fixed }),
      evidence: [said.id],
      answerKind: 'not-in-text',
      explanation: `${a} only said ${b} was ${f.word}. The story never tells us how ${b} really felt.`,
    };
  }

  // 'stated': the story does say, so "doesn't say" is the trap.
  const stated = step === 'c' ? s(2, `${b} was ${f.word}.`) : s(1, `${b} was ${f.word}.`);
  const sentences = step === 'c' ? [s(1, `${a} said ${c} was ${fc.word}.`), stated] : [stated];
  return {
    sentences,
    prompt: `How did ${b} really feel?`,
    ...buildChoices(rng, {
      correct: f.word,
      total: 4,
      close: 0,
      answerFeeling: f,
      fixed: [{ text: DOESNT_SAY, lure: 'not-in-text', hint: `Look again. The story does tell us how ${b} felt.` }],
    }),
    evidence: [stated.id],
    answerKind: 'stated',
    explanation: `${quote(stated)} The story tells us this itself, so we know it is true.`,
  };
}

// ---------- Level 6: feeling from actions ----------

function feelingFromActions(rng: Rng, step: Step): Omit<Question, 'id'> {
  const [a, b] = sample(rng, NAMES, 2);
  const cue = pick(rng, ACTION_CUES);
  const f = FEELINGS.find((x) => x.word === cue.feeling)!;
  const sentences = [s(1, cue.event(a)), s(2, cue.reaction(a))];
  if (step !== 'c') {
    return {
      sentences,
      prompt: `How did ${a} feel?`,
      ...buildChoices(rng, {
        correct: f.word,
        total: step === 'a' ? 3 : 4,
        close: step === 'a' ? 0 : 1,
        answerFeeling: f,
        closePool: cue.closeLures,
      }),
      evidence: ['s2'],
      answerKind: 'inferred',
      explanation: `The story doesn't use the word "${f.word}," but it says: "${sentences[1].text}" ${cue.why}`,
    };
  }
  // Step c: a second character reacts differently; ask about either one.
  const other = pick(rng, ACTION_CUES.filter((x) => FEELINGS.find((y) => y.word === x.feeling)!.valence !== f.valence));
  sentences.push(s(3, other.reaction(b)));
  const askA = rng() < 0.5;
  const [name, cueAsked, cueOther, otherName] = askA ? [a, cue, other, b] : [b, other, cue, a];
  const fAsked = FEELINGS.find((x) => x.word === cueAsked.feeling)!;
  const ev = askA ? 's2' : 's3';
  const evText = sentences.find((x) => x.id === ev)!.text;
  return {
    sentences,
    prompt: `How did ${name} feel?`,
    ...buildChoices(rng, {
      correct: fAsked.word,
      total: 4,
      close: 1,
      answerFeeling: fAsked,
      closePool: cueAsked.closeLures,
      fixed: [
        { text: cueOther.feeling, lure: 'other-character', hint: `That's how ${otherName} felt. The question asks about ${name}.` },
      ],
    }),
    evidence: [ev],
    answerKind: 'inferred',
    explanation: `The story says: "${evText}" ${cueAsked.why}`,
  };
}

function capital(word: string) {
  return word[0].toUpperCase() + word.slice(1);
}

// ---------- Lessons ----------

const STEPS: Step[] = ['a', 'b', 'c'];

interface LevelInfo {
  level: number;
  title: string;
  skill: string;
  names: [string, string, string];
  tips: [string, string, string];
}

export const LEVELS: LevelInfo[] = [
  {
    level: 1, title: 'Find the feeling', skill: 'Literal recall',
    names: ['Find how a character feels (2 choices)', 'Find how a character feels (3 choices)', 'Find how a character feels (4 choices)'],
    tips: ['Read the sentence. It tells you how someone feels. Pick that feeling.', 'Now there are 3 choices.', 'Now there are 4 choices.'],
  },
  {
    level: 2, title: 'Pick the exact feeling', skill: 'Literal recall',
    names: ['Pick the exact feeling (1 close choice)', 'Pick the exact feeling (2 close choices)', 'Pick the exact feeling (3 close choices)'],
    tips: ['Some choices are close, like happy and proud. Pick the exact word the story uses.', 'Now 2 choices are close.', 'Now 3 choices are close.'],
  },
  {
    level: 3, title: 'Words that mean the same', skill: 'Literal recall',
    names: ['Match a feeling word to one that means the same', 'Match a feeling word to one that means the same (1 close choice)', 'Match a feeling word to one that means the same (2 close choices)'],
    tips: ['The story uses a different word. "Glad" means happy. Pick the word that means the same.', 'Now 1 choice is close.', 'Now 2 choices are close.'],
  },
  {
    level: 4, title: 'Two characters', skill: 'Who is who',
    names: ["Tell two characters' feelings apart (one sentence)", "Tell two characters' feelings apart (two sentences)", "Tell two characters' feelings apart (close feelings)"],
    tips: ['Two people feel different things. Check who the question asks about.', 'Now each person has their own sentence.', 'Now the two feelings can be close.'],
  },
  {
    level: 5, title: 'Said or true?', skill: 'Said vs true',
    names: ['Tell what a character says from what is true (what they said)', 'Tell what a character says from what is true (said or true?)', 'Tell what a character says from what is true (three characters)'],
    tips: ['"Jill said Jack was happy" tells us what Jill said. It does not tell us how Jack really felt.', 'Some questions ask how someone REALLY felt. If only another person said it, the story doesn\'t say.', 'Now there is a third person in the story.'],
  },
  {
    level: 6, title: 'Feelings from actions', skill: 'Inference',
    names: ['Figure out a feeling from what someone does', 'Figure out a feeling from what someone does (close choices)', 'Figure out two characters\' feelings from what they do'],
    tips: ['The story won\'t name the feeling. Look at what the person does. Crying means sad.', 'Now 1 choice is close.', 'Now two people do different things.'],
  },
  {
    level: 7, title: 'Short fables', skill: 'Key details',
    names: ['Find who and what in a fable', 'Find where, when and how in a fable', 'Find why things happen in a fable'],
    tips: ['Now you will read short stories called fables. Find who and what in the story.', 'Now some questions ask where, when or how.', 'Now some questions ask why. Look for the part that tells the reason.'],
  },
  {
    level: 8, title: 'Said it or figured it out?', skill: 'Stated or inferred',
    names: ['Tell what the story said from what we figured out', 'Tell said from figured out (different words)', 'Figure out what the story doesn\'t say'],
    tips: ['If the story says it, pick "The story said it." If we had to think to know it, pick "We figured it out."', 'Now the story might say it in different words. It still counts as said.', 'Now you will figure out things the story doesn\'t say.'],
  },
  {
    level: 9, title: 'The big idea', skill: 'Main idea',
    names: ['Pick the best title for a fable', 'Pick the best title for a fable (4 choices)', 'Find the lesson in a fable'],
    tips: ['A good title fits the WHOLE story, not just one part.', 'Now there are 4 choices. Watch out for titles about just one part.', 'Fables teach a lesson. What did the story teach?'],
  },
];

export const LESSONS: LessonSpec[] = LEVELS.flatMap((l) =>
  STEPS.map((step, i) => ({
    id: `L${String(l.level).padStart(2, '0')}${step}`,
    level: l.level,
    step,
    name: l.names[i],
    skill: l.skill,
    expectedXp: l.level >= 7 ? 8 : 5,
    questionCount: l.level >= 7 ? Math.min(10, poolSize(l.level, step)) : 10,
    tip: l.tips[i],
  })),
);

export function levelInfo(level: number) {
  return LEVELS.find((l) => l.level === level)!;
}

function makeOne(rng: Rng, lesson: LessonSpec): Omit<Question, 'id'> {
  const stepIndex = STEPS.indexOf(lesson.step);
  switch (lesson.level) {
    case 1:
      return statedFeeling(rng, 2 + stepIndex, 0);
    case 2:
      return statedFeeling(rng, 4, 1 + stepIndex);
    case 3:
      return synonymFeeling(rng, stepIndex);
    case 4:
      return twoCharacters(rng, lesson.step);
    case 5:
      return saidVsTrue(rng, lesson.step);
    case 6:
      return feelingFromActions(rng, lesson.step);
    default:
      return passageQuestion(rng, lesson.level, lesson.step);
  }
}

/** Build a lesson's questions. Same seed, same questions; new seed, new variants. */
export function generateLesson(lesson: LessonSpec, seed: number): Question[] {
  const rng = makeRng(seed);
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < lesson.questionCount && guard++ < 2000) {
    const q = makeOne(rng, lesson);
    const key = q.sentences.map((x) => x.text).join(' ') + q.prompt;
    if (seen.has(key)) continue; // no repeats inside one lesson
    seen.add(key);
    out.push({ ...q, id: `${lesson.id}-${seed}-${out.length + 1}` });
  }
  return out;
}
