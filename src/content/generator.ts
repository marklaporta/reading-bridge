// Lesson registry and question generator. Levels 1 to 6 are built from templates
// and word lists, so a retry with a new seed gets new names and feelings that test
// the same skill. Levels 6 to 8 draw on the fable pool (passages.ts).
import { makeRng, pick, sample, shuffle, type Rng } from '../engine/rng';
import { ACTION_CUES } from './actions';
import { passageLesson, passageQuestion, poolSize } from './passages';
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

// ---------- Level 1: one sentence, stated feeling ----------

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

// ---------- Level 2: the passage uses a word that means the same ----------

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

// ---------- Level 3: two characters ----------

function twoCharacters(rng: Rng, step: Step): Omit<Question, 'id'> {
  const [a, b] = sample(rng, NAMES, 2);
  const fa = pick(rng, FEELINGS);
  // The two feelings are always clearly different.
  const fb = pick(rng, opposites(fa));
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
  const ev = evidenceFor(who);
  return {
    sentences,
    prompt: `How did ${name} feel?`,
    ...buildChoices(rng, {
      correct: f.word,
      total: 4,
      close: 0,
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

// ---------- Level 4: said vs true ----------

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

// ---------- Level 5: feeling from actions ----------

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
        total: 4,
        close: step === 'a' ? 0 : 2,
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
  /**
   * Which steps the level has, when not simply a, b, c. Lesson ids keep the step
   * letter they were first published with, so a cut step leaves a gap.
   */
  steps?: Step[];
  /** One per step. */
  names: string[];
  tips: string[];
  /**
   * Expected XP per step: minutes for a strong reader to pass (80 words a minute
   * plus 5 seconds a question), rounded. It is also the XP cap.
   */
  xp: number[];
}

/** Levels from here on are fables (passages.ts). */
export const FIRST_FABLE_LEVEL = 6;

export const LEVELS: LevelInfo[] = [
  {
    level: 1, title: 'Find the feeling', skill: 'Literal recall',
    names: ['Find how a character feels'],
    tips: ['Read the sentence. It tells you how someone feels. Pick the exact feeling word.'],
    xp: [2],
  },
  {
    level: 2, title: 'Words that mean the same', skill: 'Literal recall',
    names: ['Match a feeling word to one that means the same'],
    tips: ['The story uses a different word. "Glad" means happy. Pick the word that means the same.'],
    xp: [2],
  },
  {
    level: 3, title: 'Two characters', skill: 'Who is who',
    // One step: whether the two feelings share a sentence or not makes no real
    // difference, so questions mix both.
    names: ["Tell two characters' feelings apart"],
    tips: ['Two people feel different things. Check who the question asks about.'],
    xp: [3],
  },
  {
    level: 4, title: 'Said or true?', skill: 'Said vs true',
    // Step a ("what did Jill say?") was cut: its choices differed only by the
    // feeling word, so it was level 1 again. Step b already asks it.
    steps: ['b', 'c'],
    names: ['Tell what a character says from what is true', 'Tell what a character says from what is true (three characters)'],
    tips: ['"Jill said Jack was happy" tells us what Jill said, not how Jack really felt. If only someone said it, the story doesn\'t say.', 'Now there is a third person in the story.'],
    xp: [3, 4],
  },
  {
    level: 5, title: 'Feelings from actions', skill: 'Inference',
    names: ['Figure out a feeling from what someone does', 'Figure out a feeling from what someone does (close choices)', 'Figure out two characters\' feelings from what they do'],
    tips: ['The story won\'t name the feeling. Look at what the person does. Crying means sad.', 'Now some choices are close. Think about what the person does.', 'Now two people do different things.'],
    xp: [4, 4, 5],
  },
  {
    level: 6, title: 'Short fables', skill: 'Key details',
    // Step b (where, when, how) was cut: it asked for details at the same level as
    // step a, so step a now asks both (passages.ts).
    steps: ['a', 'c'],
    names: ['Find key details in a fable', 'Find why things happen in a fable'],
    tips: ['Now you will read short stories called fables. Find who, what, where, when or how.', 'Now some questions ask why. Look for the part that tells the reason.'],
    xp: [5, 7],
  },
  {
    level: 7, title: 'Said it or figured it out?', skill: 'Stated or inferred',
    names: ['Tell what the story said from what we figured out', 'Tell said from figured out (different words)', 'Figure out what the story doesn\'t say'],
    tips: ['If the story says it, pick "The story said it." If we had to think to know it, pick "We figured it out."', 'Now the story might say it in different words. It still counts as said.', 'Now you will figure out things the story doesn\'t say.'],
    xp: [8, 8, 8],
  },
  {
    level: 8, title: 'The big idea', skill: 'Main idea',
    names: ['Pick the best title for a fable', 'Find the lesson in a fable'],
    tips: ['A good title fits the WHOLE story, not just one part.', 'Fables teach a lesson. What did the story teach?'],
    xp: [11, 8],
  },
];

export const LESSONS: LessonSpec[] = LEVELS.flatMap((l) =>
  l.names.map((name, i) => {
    const step = (l.steps ?? STEPS)[i];
    return {
      id: `L${String(l.level).padStart(2, '0')}${step}`,
      level: l.level,
      step,
      name,
      skill: l.skill,
      expectedXp: l.xp[i],
      questionCount: l.level >= FIRST_FABLE_LEVEL ? Math.min(10, poolSize(l.level, step)) : 10,
      tip: l.tips[i],
    };
  }),
);

/** What she sees, e.g. "4a": the step's place in its level, which can differ from its id. */
export function stepLabel(lesson: LessonSpec) {
  const steps = LESSONS.filter((l) => l.level === lesson.level);
  return `${lesson.level}${'abc'[steps.indexOf(lesson)]}`;
}

export function levelInfo(level: number) {
  return LEVELS.find((l) => l.level === level)!;
}

// Close lures only matter where the answer has to be worked out. Where it is a word
// match (levels 1 and 2) every question mixes in 0 or more close ones at random.
function makeOne(rng: Rng, lesson: LessonSpec): Omit<Question, 'id'> {
  switch (lesson.level) {
    case 1:
      return statedFeeling(rng, 4, Math.floor(rng() * 4));
    case 2:
      return synonymFeeling(rng, Math.floor(rng() * 3));
    case 3:
      return twoCharacters(rng, rng() < 0.5 ? 'a' : 'b');
    case 4:
      return saidVsTrue(rng, lesson.step);
    case 5:
      return feelingFromActions(rng, lesson.step);
    default:
      return passageQuestion(rng, lesson.level, lesson.step);
  }
}

const NAME_PATTERN = new RegExp(`\\b(${NAMES.join('|')})\\b`, 'g');

/**
 * Build a lesson's questions. Same seed, same questions; new seed, new variants.
 * For fables, `attempt` (how many times she has tried this lesson) picks the
 * story versions.
 */
export function generateLesson(lesson: LessonSpec, seed: number, attempt = 0): Question[] {
  const rng = makeRng(seed);
  if (lesson.level >= FIRST_FABLE_LEVEL) {
    return passageLesson(rng, lesson.level, lesson.step, lesson.questionCount, attempt).map((q, i) => ({
      ...q,
      id: `${lesson.id}-${seed}-${i + 1}`,
    }));
  }
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < lesson.questionCount && guard++ < 2000) {
    const q = makeOne(rng, lesson);
    let key = q.sentences.map((x) => x.text).join(' ') + q.prompt;
    // Level 5 has few action stories, so a new name alone doesn't make a new question.
    if (lesson.level === 5) key = key.replace(NAME_PATTERN, '_');
    if (seen.has(key)) continue; // no repeats inside one lesson
    seen.add(key);
    out.push({ ...q, id: `${lesson.id}-${seed}-${out.length + 1}` });
  }
  return out;
}
