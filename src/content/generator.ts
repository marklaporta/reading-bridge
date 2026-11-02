// Lesson registry and question generator. Template lessons (feelings, idioms, point
// of view) are built from word lists, so a retry with a new seed gets new names and
// stories that test the same skill. Passage lessons draw on the fables, fact passages
// and pairs in passages.ts.
import { makeRng, pick, sample, shuffle, type Rng } from '../engine/rng';
import { ACTION_CUES } from './actions';
import { passageLesson, passageQuestion, poolSize } from './passages';
import { IDIOMS, SCENES } from './phrases';
import { FEELINGS, FEELINGS_WITH_SYNONYMS, NAMES, type Feeling } from './words';
import type { Choice, LessonKind, LessonSpec, LureType, SingleQuestion as Question, Sentence, Step } from './types';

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

// ---------- What a phrase means (idioms) ----------

function idiomQuestion(rng: Rng): Omit<Question, 'id'> {
  const idiom = pick(rng, IDIOMS);
  const [first, second] = idiom.story(pick(rng, NAMES));
  const others = shuffle(
    rng,
    IDIOMS.filter((x) => x.meaning !== idiom.meaning && (!idiom.group || x.group !== idiom.group)),
  ).slice(0, 2);
  const lures: Choice[] = [
    { text: idiom.literal, lure: 'literal' },
    ...others.map((x) => ({
      text: x.meaning,
      lure: 'plausible' as const,
      hint: `That doesn't fit. Read the next sentence: it shows what "${idiom.phrase}" means.`,
    })),
  ];
  const choices = shuffle(rng, [{ text: idiom.meaning }, ...lures]);
  return {
    sentences: [s(1, first), s(2, second)],
    prompt: `In this story, what does "${idiom.phrase}" mean?`,
    choices,
    answer: choices.findIndex((c) => !c.lure),
    evidence: ['s2'],
    answerKind: 'inferred',
    explanation: `It doesn't really mean ${idiom.literal}. The next sentence shows it means ${idiom.meaning}.`,
  };
}

// ---------- Who is telling the story (point of view) ----------

function povQuestion(rng: Rng): Omit<Question, 'id'> {
  const [name, other] = sample(rng, NAMES, 2);
  const scene = pick(rng, SCENES);
  const firstPerson = rng() < 0.5;
  const sentences = (firstPerson ? scene.first : scene.third)(name, other).map((t, i) => s(i + 1, t));
  const inStory = (n: string) => `${n}, who is in the story`;
  const outside = 'Someone who is not in the story';
  if (firstPerson && rng() < 0.4) {
    const choices: Choice[] = shuffle(rng, [
      { text: 'I' },
      ...['he', 'they', 'she'].map((t) => ({ text: t, lure: 'plausible' as const, hint: `Is "${t}" in the story? Look for the word a person uses about themselves.` })),
    ]);
    return {
      sentences,
      prompt: 'Which word shows that a person in the story is telling it?',
      choices,
      answer: choices.findIndex((c) => !c.lure),
      evidence: sentences.filter((x) => /\bI\b/.test(x.text)).map((x) => x.id),
      answerKind: 'stated',
      explanation: `${name} says "I." That shows ${name} is telling the story.`,
    };
  }
  const correct = firstPerson ? inStory(name) : outside;
  const reader: Choice = { text: 'The reader', lure: 'plausible', hint: 'The reader is you, and you are not in this story. Who is telling it?' };
  const lures: Choice[] = firstPerson
    ? [
        { text: outside, lure: 'plausible', hint: 'Look for the word "I." Someone in the story is talking.' },
        { text: inStory(other), lure: 'other-character', hint: `Who says "I"? Look at the first sentence.` },
        reader,
      ]
    : [
        { text: inStory(name), lure: 'plausible', hint: `Does ${name} ever say "I"? Look again.` },
        { text: inStory(other), lure: 'other-character', hint: `Does ${other} ever say "I"? Look again.` },
        reader,
      ];
  const choices = shuffle(rng, [{ text: correct }, ...lures]);
  return {
    sentences,
    prompt: 'Who is telling this story?',
    choices,
    answer: choices.findIndex((c) => !c.lure),
    evidence: firstPerson ? sentences.filter((x) => /\bI\b|\bMy\b/.test(x.text)).map((x) => x.id) : [sentences[0].id],
    answerKind: firstPerson ? 'stated' : 'inferred',
    explanation: firstPerson
      ? `${name} says "I" and "my," so ${name} is telling the story.`
      : `The story says "${name}," not "I." Someone who is not in the story is telling it.`,
  };
}

function capital(word: string) {
  return word[0].toUpperCase() + word.slice(1);
}

// ---------- Lessons ----------

const STEPS: Step[] = ['a', 'b', 'c'];

interface LevelInfo {
  /** Lesson ids are this plus the step letter. Stable: never changes once published. */
  key: string;
  title: string;
  skill: string;
  /** Which builder each step uses. One kind covers every step. */
  kind: LessonKind | LessonKind[];
  /**
   * Which steps the level has, when not simply a, b, c. Lesson ids keep the step
   * letter they were first published with, so a cut step leaves a gap.
   */
  steps?: Step[];
  /** One per step. */
  names: string[];
  tips: string[];
  /** Grade 3 standards each step works on (Common Core RL.3 / RI.3 / L.3). */
  standards: string[];
  /**
   * Expected XP per step: minutes for a strong reader to pass (80 words a minute
   * plus 5 seconds a question), rounded. It is also the XP cap.
   */
  xp: number[];
}

// The ladder, in order. A level's number is its place here, so nonfiction can sit
// between the fable levels without renaming any lesson.
export const LEVELS: LevelInfo[] = [
  {
    key: 'L01', title: 'Find the feeling', skill: 'Literal recall', kind: 'stated',
    names: ['Find how a character feels'],
    tips: ['Read the sentence. It tells you how someone feels. Pick the exact feeling word.'],
    standards: ['RL.3.1'],
    xp: [2],
  },
  {
    key: 'L02', title: 'Words that mean the same', skill: 'Literal recall', kind: 'synonym',
    names: ['Match a feeling word to one that means the same'],
    tips: ['The story uses a different word. "Glad" means happy. Pick the word that means the same.'],
    standards: ['RL.3.1, L.3.5'],
    xp: [2],
  },
  {
    key: 'L03', title: 'Two characters', skill: 'Who is who', kind: 'two',
    // One step: whether the two feelings share a sentence or not makes no real
    // difference, so questions mix both.
    names: ["Tell two characters' feelings apart"],
    tips: ['Two people feel different things. Check who the question asks about.'],
    standards: ['RL.3.3'],
    xp: [3],
  },
  {
    key: 'L04', title: 'Said or true?', skill: 'Said vs true', kind: 'said',
    // Step a ("what did Jill say?") was cut: its choices differed only by the
    // feeling word, so it was level 1 again. Step b already asks it.
    steps: ['b', 'c'],
    names: ['Tell what a character says from what is true', 'Tell what a character says from what is true (three characters)'],
    tips: ['"Jill said Jack was happy" tells us what Jill said, not how Jack really felt. If only someone said it, the story doesn\'t say.', 'Now there is a third person in the story.'],
    standards: ['RL.3.1, RL.3.6', 'RL.3.1, RL.3.6'],
    xp: [3, 4],
  },
  {
    key: 'L05', title: 'Feelings from actions', skill: 'Inference', kind: 'actions',
    names: ['Figure out a feeling from what someone does', 'Figure out a feeling from what someone does (close choices)', 'Figure out two characters\' feelings from what they do'],
    tips: ['The story won\'t name the feeling. Look at what the person does. Crying means sad.', 'Now some choices are close. Think about what the person does.', 'Now two people do different things.'],
    standards: ['RL.3.3', 'RL.3.3', 'RL.3.3'],
    xp: [4, 3, 4],
  },
  {
    key: 'N01', title: 'Fact passages', skill: 'Main topic and details', kind: 'passage',
    // Details first: two questions per passage keep the first nonfiction lesson short.
    names: ['Find details in a fact passage', 'Find what a fact passage is mostly about'],
    tips: ['Now you will read facts about real animals. Find the detail that answers the question.', 'Now ask yourself: what is this mostly about? Pick the answer that fits the whole passage.'],
    standards: ['RI.3.1', 'RI.3.2'],
    xp: [7, 7],
  },
  {
    key: 'L06', title: 'Short fables', skill: 'Key details', kind: 'passage',
    // Step b (where, when, how) was cut: it asked for details at the same level as
    // step a, so step a now asks both (passages.ts).
    steps: ['a', 'c'],
    names: ['Find key details in a fable', 'Find why things happen in a fable'],
    tips: ['Now you will read short stories called fables. Find who, what, where, when or how.', 'Now some questions ask why. Look for the part that tells the reason.'],
    standards: ['RL.3.1', 'RL.3.1, RL.3.3'],
    xp: [8, 9],
  },
  {
    key: 'L07', title: 'Said it or figured it out?', skill: 'Stated or inferred', kind: 'passage',
    names: ['Tell what the story said from what we figured out', 'Tell said from figured out (different words)', 'Figure out what the story doesn\'t say'],
    tips: ['If the story says it, pick "The story said it." If we had to think to know it, pick "We figured it out."', 'Now the story might say it in different words. It still counts as said.', 'Now you will figure out things the story doesn\'t say.'],
    standards: ['RL.3.1', 'RL.3.1', 'RL.3.1, RL.3.3'],
    xp: [8, 8, 8],
  },
  {
    key: 'N02', title: 'How and why', skill: 'Sequence and cause', kind: 'passage',
    names: ['Put the steps in order', 'Find what makes something happen'],
    tips: ['Some passages tell steps in order. Look for words like first, then and after.', 'Now find why something happens. Look for words like because and so.'],
    standards: ['RI.3.3, RI.3.8', 'RI.3.3, RI.3.8'],
    xp: [8, 8],
  },
  {
    key: 'L08', title: 'The big idea', skill: 'Main idea', kind: 'passage',
    names: ['Pick the best title for a fable', 'Find the lesson in a fable'],
    tips: ['A good title fits the WHOLE story, not just one part.', 'Fables teach a lesson. What did the story teach?'],
    standards: ['RL.3.2', 'RL.3.2'],
    xp: [13, 10],
  },
  {
    key: 'L09', title: 'Story parts', skill: 'Story structure', kind: 'passage',
    names: ['Find the setting, the problem and how it ends'],
    tips: ['Every story has parts: where it happens, a problem, and how the problem ends.'],
    standards: ['RL.3.3, RL.3.5'],
    xp: [9],
  },
  {
    key: 'L10', title: 'Characters', skill: 'Traits and motives', kind: 'passage',
    names: ['Tell what a character is like and what they want'],
    tips: ['Think about what a character does. What kind of person (or animal) are they? What do they want?'],
    standards: ['RL.3.3'],
    xp: [9],
  },
  {
    key: 'L11', title: 'What words mean', skill: 'Word meaning', kind: ['idiom', 'passage'],
    names: ['Work out what a phrase really means', 'Use bold words, headings and captions'],
    tips: ['Some phrases don\'t mean what the words say. "A piece of cake" can mean very easy. Read the next sentence for help.', 'Fact passages have helpers: a heading on top, a caption under the picture, and bold words. Use the sentence around a bold word to work it out.'],
    standards: ['RL.3.4, L.3.4a, L.3.5a', 'RI.3.4, RI.3.5'],
    xp: [7, 9],
  },
  {
    key: 'L12', title: 'Think ahead', skill: 'Prediction and point of view', kind: ['passage', 'pov'],
    names: ['Predict what will happen next', 'Tell who is telling the story'],
    tips: ['The story stops early. Use what you read to guess what will happen next.', 'If the story says "I," a person in the story is telling it. If not, someone outside the story is.'],
    standards: ['RL.3.1, RL.3.3', 'RL.3.6'],
    xp: [10, 7],
  },
  {
    key: 'N03', title: 'The author’s point', skill: 'Fact and opinion', kind: 'passage',
    names: ['Tell facts from what the author thinks'],
    tips: ['A fact can be checked. An opinion tells what someone thinks, like "the best" or "the cutest."'],
    standards: ['RI.3.6, RI.3.8'],
    xp: [9],
  },
  {
    key: 'L13', title: 'Compare two texts', skill: 'Compare and contrast', kind: 'passage',
    names: ['Compare two stories or two fact passages'],
    tips: ['Now there are two texts. Look for how they are alike and how they are different.'],
    standards: ['RL.3.9, RI.3.9'],
    xp: [10],
  },
  {
    key: 'L14', title: 'Longer reading', skill: 'Reading stamina', kind: 'passage',
    // The new demand is length and joining paragraphs, not new skills: each step is a
    // story and a fact passage of 2, then 3, then 5 paragraphs (longtexts.ts).
    names: ['Read a two-paragraph story and article', 'Connect ideas across three paragraphs', 'Read a full-length story and article'],
    tips: [
      'Now the passages are longer: two paragraphs. Take your time. You can look back at the passage for every question.',
      'Now there are three paragraphs. Some answers are in two paragraphs, so look in both. The numbers show which paragraph is which.',
      'Now the passages are as long as a grade 3 passage. Read it all once, then look back to find each answer.',
    ],
    standards: ['RL.3.10, RI.3.10', 'RL.3.10, RI.3.8, RI.3.10', 'RL.3.10, RI.3.10'],
    xp: [10, 11, 13],
  },
];

export const LESSONS: LessonSpec[] = LEVELS.flatMap((l, n) =>
  l.names.map((name, i) => {
    const step = (l.steps ?? STEPS)[i];
    const id = `${l.key}${step}`;
    const kind = Array.isArray(l.kind) ? l.kind[i] : l.kind;
    return {
      id,
      level: n + 1,
      step,
      name,
      skill: l.skill,
      expectedXp: l.xp[i],
      questionCount: kind === 'passage' ? Math.min(10, poolSize(id)) : 10,
      tip: l.tips[i],
      kind,
    };
  }),
);

/** Which grade 3 standards a lesson works on. */
export function standardsOf(lesson: LessonSpec) {
  const l = levelInfo(lesson.level);
  return l.standards[LESSONS.filter((x) => x.level === lesson.level).indexOf(lesson)];
}

/** What she sees, e.g. "4a": the step's place in its level, which can differ from its id. */
export function stepLabel(lesson: LessonSpec) {
  const steps = LESSONS.filter((l) => l.level === lesson.level);
  return `${lesson.level}${'abc'[steps.indexOf(lesson)]}`;
}

export function levelInfo(level: number) {
  return LEVELS[level - 1];
}

// Close lures only matter where the answer has to be worked out. Where it is a word
// match (levels 1 and 2) every question mixes in 0 or more close ones at random.
function makeOne(rng: Rng, lesson: LessonSpec): Omit<Question, 'id'> {
  switch (lesson.kind) {
    case 'stated':
      return statedFeeling(rng, 4, Math.floor(rng() * 4));
    case 'synonym':
      return synonymFeeling(rng, Math.floor(rng() * 3));
    case 'two':
      return twoCharacters(rng, rng() < 0.5 ? 'a' : 'b');
    case 'said':
      return saidVsTrue(rng, lesson.step);
    case 'actions':
      return feelingFromActions(rng, lesson.step);
    case 'idiom':
      return idiomQuestion(rng);
    case 'pov':
      return povQuestion(rng);
    case 'passage':
      return passageQuestion(rng, lesson.id);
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
  if (lesson.kind === 'passage') {
    return passageLesson(rng, lesson.id, lesson.questionCount, attempt).map((q, i) => ({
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
    // There are only a few action stories, idioms and scenes, so a new name alone
    // doesn't make a new question.
    if (lesson.kind === 'actions' || lesson.kind === 'idiom' || lesson.kind === 'pov') key = key.replace(NAME_PATTERN, '_');
    if (seen.has(key)) continue; // no repeats inside one lesson
    seen.add(key);
    out.push({ ...q, id: `${lesson.id}-${seed}-${out.length + 1}` });
  }
  return out;
}
