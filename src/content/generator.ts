// Template generator for levels 1 to 5. Every question is built from word lists,
// so a retry with a new seed gets new names and feelings that test the same skill.
import { makeRng, pick, sample, shuffle, type Rng } from '../engine/rng';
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
  /** Words never to offer as lures. */
  exclude?: string[];
}

function opposites(f: Feeling) {
  return FEELINGS.filter((x) => x.valence !== f.valence);
}

function closeOnes(f: Feeling) {
  return FEELINGS.filter((x) => x.valence === f.valence && x.word !== f.word);
}

function buildChoices(rng: Rng, plan: ChoicePlan): { choices: Choice[]; answer: number } {
  const used = new Set<string>([plan.correct, ...(plan.fixed ?? []).map((c) => c.text), ...(plan.exclude ?? [])]);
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
    addFrom(closeOnes(f), closeWanted, 'close');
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
    ...buildChoices(rng, { correct: f.word, total: 4, close, answerFeeling: f, exclude: f.tooClose }),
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
        {
          text: other.word,
          lure: 'other-character',
          hint: `That's how ${who === 'a' ? b : a} felt. The question asks about ${name}.`,
        },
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
            ? [{
                text: `${a} thinks ${b} is ${fc.word}`,
                lure: 'other-character' as const,
                hint: `${capital(fc.word)} is how ${c} felt. What did ${a} say about ${b}?`,
              }]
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
    const fixed: Choice[] = [
      { text: f.word, lure: 'reported', hint: `That's what ${a} said. Does the story say it is true?` },
    ];
    if (step === 'c') {
      fixed.push({ text: fc.word, lure: 'other-character', hint: `That's how ${c} felt. The question asks about ${b}.` });
    }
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

function capital(word: string) {
  return word[0].toUpperCase() + word.slice(1);
}

// ---------- Lessons ----------

const STEPS: Step[] = ['a', 'b', 'c'];

const LEVELS: { level: number; skill: string; names: [string, string, string] }[] = [
  { level: 1, skill: 'Literal recall', names: [
    "Find how a character feels (2 choices)",
    "Find how a character feels (3 choices)",
    "Find how a character feels (4 choices)",
  ] },
  { level: 2, skill: 'Literal recall', names: [
    'Pick the exact feeling (1 close choice)',
    'Pick the exact feeling (2 close choices)',
    'Pick the exact feeling (3 close choices)',
  ] },
  { level: 3, skill: 'Literal recall', names: [
    'Match a feeling word to one that means the same',
    'Match a feeling word to one that means the same (1 close choice)',
    'Match a feeling word to one that means the same (2 close choices)',
  ] },
  { level: 4, skill: 'Who is who', names: [
    "Tell two characters' feelings apart (one sentence)",
    "Tell two characters' feelings apart (two sentences)",
    "Tell two characters' feelings apart (close feelings)",
  ] },
  { level: 5, skill: 'Said vs true', names: [
    'Tell what a character says from what is true (what they said)',
    'Tell what a character says from what is true (said or true?)',
    'Tell what a character says from what is true (three characters)',
  ] },
];

export const LESSONS: LessonSpec[] = LEVELS.flatMap((l) =>
  STEPS.map((step, i) => ({
    id: `L${String(l.level).padStart(2, '0')}${step}`,
    level: l.level,
    step,
    name: l.names[i],
    skill: l.skill,
    expectedXp: 5,
    questionCount: 10,
  })),
);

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
    default:
      throw new Error(`level ${lesson.level} is not built yet`);
  }
}

/** Build a lesson's questions. Same seed, same questions; new seed, new variants. */
export function generateLesson(lesson: LessonSpec, seed: number): Question[] {
  const rng = makeRng(seed);
  const out: Question[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < lesson.questionCount && guard++ < 500) {
    const q = makeOne(rng, lesson);
    const key = q.sentences.map((x) => x.text).join(' ') + q.prompt;
    if (seen.has(key)) continue; // no repeats inside one lesson
    seen.add(key);
    out.push({ ...q, id: `${lesson.id}-${seed}-${out.length + 1}` });
  }
  return out;
}
