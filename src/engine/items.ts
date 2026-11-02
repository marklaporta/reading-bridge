// The item bank: every question the engine can ask, each tagged with the set of
// graph skills it exercises (one target, plus components) and a difficulty b on
// each. Questions come from a passage store: today the template builders, the
// fables, fact passages, longer texts and pairs; later, passages mined from the
// corpus (src/content/mined/), registered with registerSource().
import { BAND_INFO, BANDS, bandIndex, GATE_WEIGHT, markAvailable, markUnavailable, NODE, NODES, nodeId, type Band, type Strand } from '../graph/graph';
import mined from '../content/mined/bank.json';
import { passageTopics, type TopicId } from '../content/topics';
import reviews from '../content/t7-reviews.json';
import { tierOf, type Tier, type TierReview } from './tiers';
import excluded from '../content/mined/excluded.json';
import data from '../content/data/bank.json';
import grammar from '../content/grammar/bank.json';
import strategy from '../content/strategy/bank.json';
import bridge from '../content/bridge/bank.json';
import chooseTwo from '../content/choose-two/items.json';
import literature from '../content/literature/bank.json';
import { generateLesson, LESSONS } from '../content/generator';
import { allPassageItems, type PassageItem } from '../content/passages';
import { ACTION_CUES } from '../content/actions';
import { FEELINGS, NAMES } from '../content/words';
import { answerIndices, validPick, type Choice, type DataTable, type LureType, type Question } from '../content/types';
import { makeRng, pick, shuffle } from './rng';

export interface SkillTag {
  node: string;
  /** (0, 1]: how much this item exercises the skill. The target is always 1. */
  weight: number;
  role: 'target' | 'component';
  /** Difficulty of this item on this skill (logit scale shared by all nodes). */
  b: number;
}

export type Origin = 'template' | 'retold' | 'own-words' | 'mined' | 'data';

/** A text in the passage pane, shared by the questions asked about it. */
export interface PassageRecord {
  id: string;
  topics: TopicId[];
  /** The original a variant was made from (reviews prefer a different original). */
  originalId: string;
  band: Band;
  words: number;
  origin: Origin;
  sourceUrl?: string;
  /** Measured reading grade, when known (overrides the band's grade for timing). */
  grade?: number;
  /** Flesch-Kincaid grade of the text, when measured (mined passages): ramps difficulty within the band. */
  fk?: number;
}

export interface Item {
  id: string;
  passageId: string;
  band: Band;
  target: string;
  strand: Strand;
  skills: SkillTag[];
  /** Difficulty on the target skill. */
  b: number;
  /** Every T7 item has a tier; lower bands keep their existing difficulty rules. */
  tier?: Tier;
  sourceId?: string;
  question: Question;
  origin: Origin;
  /** Two texts side by side. */
  twoTexts: boolean;
  /** A retelling or template on a skill real text now covers: used only when that skill's real-text items are used up. */
  retired?: boolean;
  /**
   * Skills this item practises in full without needing them to be right (the same
   * skill on an easier text): a right answer counts as their review when due, but
   * they are not in the prediction and a miss isn't held against them.
   */
  encompasses: string[];
}

/** Exactly one of the six pairs is right on a four-choice choose-two item. */
export const guessRate = (item: Pick<Item, 'question'>) => Array.isArray(item.question.answer) ? 1 / 6 : (item.question.choices.length === 2 ? 0.5 : 0.25);

// ---------- difficulty ----------

/** Difficulty of a typical item at each band (logit scale). */
export const BAND_B: Record<Band, number> = { T0: -2, T1: -1, T2: 0, T3: 1, T4: 2, T5: 3, T6: 4, T7: 5 };
const STEP_B = 0.25;
const CLOSE_LURES: LureType[] = ['close', 'other-character', 'reported', 'too-narrow', 'word-match', 'not-in-text'];
const TYPICAL_WORDS: Record<Band, number> = { T0: 5, T1: 18, T2: 70, T3: 200, T4: 450, T5: 400, T6: 400, T7: 120 };

/** Typical difficulty of a node: its band plus how far along its strand the step is. */
export function nodeBaseB(id: string) {
  const n = NODE[id];
  return BAND_B[n.band] + STEP_B * n.stepIndex;
}

interface Features {
  inferred: boolean;
  closeLures: number;
  evidenceSentences: number;
  evidenceParagraphs: number;
  words: number;
  twoChoice: boolean;
  notInText: boolean;
  reportedLure: boolean;
  otherCharacterLure: boolean;
  literalLure: boolean;
  boldWord: boolean;
  twoTexts: boolean;
  /** Cells in a data table shown with the passage (0 if none). */
  tableCells: number;
  /** The evidence turns on a linking word (because, although, however ...). */
  linkingWord: boolean;
  /** The evidence spans sentences joined by a pronoun (a later one starts he, she, it, they ...). */
  pronounLink: boolean;
  /** An evidence sentence runs over 25 words. */
  longSentence: boolean;
}

/** Number of cells in the data tables shown with a question. */
export function tableCells(q: Pick<Question, 'sections'>) {
  return (q.sections ?? []).reduce((n, s) => n + (s.table ? s.table.rows.length * s.table.columns.length : 0), 0);
}

const LINKING = /\b(because|although|though|however|therefore|unless|whereas|instead|as a result|since)\b|,\s*(so|but|yet)\b|^(but|so|yet)\b/i;
const PRONOUN_START = /^["“]?(he|she|it|they|his|her|its|their|this|these|those)\b/i;

function featuresOf(q: Omit<Question, 'id'>, words: number, evidenceParagraphs?: number[]): Features {
  const lures = q.choices.map((c) => c.lure).filter(Boolean) as LureType[];
  const evidence = q.evidence.map((id) => q.sentences.find((s) => s.id === id)?.text ?? '').filter(Boolean);
  return {
    inferred: q.answerKind === 'inferred',
    closeLures: lures.filter((l) => CLOSE_LURES.includes(l)).length,
    evidenceSentences: q.evidence.length,
    evidenceParagraphs: evidenceParagraphs ? new Set(evidenceParagraphs.filter((p) => p > 0)).size : 1,
    words,
    twoChoice: q.choices.length === 2,
    notInText: q.answerKind === 'not-in-text',
    reportedLure: lures.includes('reported'),
    otherCharacterLure: lures.includes('other-character'),
    literalLure: lures.includes('literal'),
    boldWord: /bold word/i.test(q.prompt),
    twoTexts: (q.sections?.length ?? 0) > 1,
    tableCells: tableCells(q),
    linkingWord: evidence.some((t) => LINKING.test(t)),
    pronounLink: evidence.length > 1 && evidence.slice(1).some((t) => PRONOUN_START.test(t.trim())),
    longSentence: evidence.some((t) => wordCount(t) > 25),
  };
}

/** Item difficulty on its target, from its features. */
/**
 * Median Flesch-Kincaid grade of the mined passages in each band (scripts/mine output,
 * 31 Oct 2026), and logits per grade there: one band is one logit, and the bands from
 * T4 up are about 2.5 grades wide, so a grade moves difficulty less there. Halved for
 * the noise in a readability formula; T0 and T1 texts are too short to measure.
 */
const BAND_FK: Partial<Record<Band, { median: number; perGrade: number }>> = {
  T2: { median: 3.4, perGrade: 0.67 },
  T3: { median: 3.8, perGrade: 0.5 },
  T4: { median: 5.8, perGrade: 0.25 },
  T5: { median: 6.8, perGrade: 0.2 },
  T6: { median: 8.5, perGrade: 0.22 },
  T7: { median: 12.8, perGrade: 0.25 },
};
/** At most this far from the band's typical difficulty, so bands keep their order. */
const MAX_TEXT_SHIFT = 0.4;

/** How much harder (or easier) this text is than the band's typical text, in logits. */
export function textShift(passage: Pick<PassageRecord, 'band' | 'fk' | 'words'>) {
  const ref = BAND_FK[passage.band];
  if (!ref || passage.fk === undefined || passage.words < 60) return 0;
  return Math.max(-MAX_TEXT_SHIFT, Math.min(MAX_TEXT_SHIFT, (passage.fk - ref.median) * ref.perGrade));
}

function difficulty(target: string, band: Band, f: Features, shift = 0) {
  let b = nodeBaseB(target) + shift;
  if (f.inferred) b += 0.35;
  if (f.notInText) b += 0.3;
  b += 0.12 * f.closeLures;
  if (f.evidenceSentences > 1) b += 0.15;
  if (f.evidenceParagraphs > 1) b += 0.3;
  const typical = TYPICAL_WORDS[band];
  b += Math.max(-0.3, Math.min(0.3, ((f.words - typical) / typical) * 0.3));
  if (f.twoChoice) b -= 0.3;
  // Reading a table is its own demand, a little more for a bigger table.
  if (f.tableCells) b += 0.2 + Math.min(0.3, f.tableCells * 0.005);
  return +b.toFixed(3);
}

// ---------- tagging ----------

/** The node for this strand step at the band, or the nearest one below that exists and has items. */
function nearest(strand: Strand, step: string, band: Band): string | undefined {
  for (let i = bandIndex(band); i >= 0; i--) {
    const id = nodeId(strand, step, BANDS[i]);
    if (NODE[id]?.available) return id;
  }
  return undefined;
}

/**
 * Tags for one item: the skills its own features call for (where the evidence sits,
 * an inferred answer, a linking word or pronoun the answer turns on, the lures), plus
 * the one skill the target is most built from, not every prerequisite in the graph (a
 * prerequisite isn't something every question practises, and the same skill on an
 * easier text goes in `encompasses`, outside the prediction). Every non-detail item
 * also reads its text, so the band's literal skill rides along at 0.3. At most 3
 * components.
 */
export function tagItem(target: string, band: Band, f: Features): SkillTag[] {
  const node = NODE[target];
  const comps = new Map<string, number>();
  const add = (id: string | undefined, w: number) => {
    if (!id || id === target || !NODE[id]?.available) return;
    comps.set(id, Math.max(comps.get(id) ?? 0, w));
  };
  if (f.evidenceParagraphs > 1) add(nearest('details', 'across-paragraphs', band), 0.6);
  else if (f.evidenceSentences > 1 && bandIndex(band) >= 2) add(nearest('details', 'key-details', band), 0.3);
  if (f.inferred && node.strand !== 'infer') add((bandIndex(band) >= 5 ? nearest('infer', 'strongest-inference', band) : undefined) ?? nearest('infer', 'figure-out', band) ?? nearest('infer', 'feelings-from-actions', band), 0.5);
  if (f.reportedLure || f.notInText) add(nearest('pov', 'said-vs-true', band), 0.6);
  if (f.otherCharacterLure) add(nearest('characters', 'who-feels', band), 0.4);
  if (f.literalLure) add(nearest('words', 'non-literal', band), 0.4);
  if (f.boldWord) add(nearest('structure', 'text-features', band), 0.5);
  if (f.linkingWord && node.strand !== 'sentences') add(nearest('sentences', 'linking-words', band), 0.4);
  if (f.pronounLink && node.strand !== 'sentences') add(nearest('sentences', 'who-or-what', band), 0.4);
  if (f.longSentence && bandIndex(band) >= 2 && node.strand !== 'sentences') add(nearest('sentences', 'sentence-meaning', band), 0.3);
  // The one skill the target is most built from (a gating need), which every question on it uses.
  const need = node.prereqs.filter((p) => p.kind === 'step' || p.kind === 'key').sort((a, b) => b.weight - a.weight)[0];
  if (need && need.weight >= GATE_WEIGHT) add(need.id, need.weight);
  // Reading the text itself: the band's plain detail-finding skill.
  if (node.strand !== 'details') add(nearest('details', bandIndex(band) >= 2 ? 'key-details' : 'find-stated', band), 0.3);
  const top = [...comps.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const tags: SkillTag[] = [{ node: target, weight: 1, role: 'target', b: 0 }];
  for (const [id, w] of top) tags.push({ node: id, weight: w, role: 'component', b: +(nodeBaseB(id) - 0.3).toFixed(3) });
  return tags;
}

/** The same skill on an easier text, which the item practises in full (see Item.encompasses). */
export const encompassed = (target: string) => NODE[target].prereqs.filter((p) => p.kind === 'band' && NODE[p.id].available).map((p) => p.id);

// ---------- sources ----------

/** A question before it is tagged. */
export interface RawItem {
  sourceId?: string;
  passage: Omit<PassageRecord, 'topics'> & { topics?: TopicId[] };
  target: string;
  question: Omit<Question, 'id'>;
  evidenceParagraphs?: number[];
  /** Skill tags given by the source (data items), used instead of the inferred ones. Target first. */
  skills?: { node: string; weight: number }[];
}

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};

const passageText = (q: Omit<Question, 'id'>) => q.sentences.map((s) => s.text).join(' ');
const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length;

function toItem(raw: RawItem): Item {
  const q = raw.question;
  const f = featuresOf(q, raw.passage.words, raw.evidenceParagraphs);
  const b = difficulty(raw.target, raw.passage.band, f, textShift(raw.passage));
  // Data items carry their own tags (target first); everything else is tagged from its
  // features. As with inferred tags, a component the app has no questions for is left
  // out (the model can't track it), and at most 3 are kept.
  const skills: SkillTag[] = raw.skills
    ? raw.skills.filter((t, i) => NODE[t.node] && (i === 0 || NODE[t.node].available)).slice(0, 4).map((t, i) => ({ node: t.node, weight: i === 0 ? 1 : t.weight, role: i === 0 ? 'target' : 'component', b: i === 0 ? b : +(nodeBaseB(t.node) - 0.3).toFixed(3) }))
    : tagItem(raw.target, raw.passage.band, f);
  skills[0].b = b;
  const id = `${raw.target.split('@')[0].split('.')[1]}-${hash(raw.target + passageText(q) + q.prompt + q.choices.map((c) => c.text).sort().join('|') + (Array.isArray(q.answer) ? '|choose-two' : ''))}`;
  return {
    id,
    passageId: raw.passage.id,
    band: raw.passage.band,
    target: raw.target,
    strand: NODE[raw.target].strand,
    skills,
    b,
    question: { ...q, id },
    ...(raw.passage.band === 'T7' ? { tier: tierOf({ band: 'T7', b, question: { ...q, id } }, nodeBaseB(raw.target), raw.sourceId ? (reviews as Record<string, TierReview>)[raw.sourceId] : undefined) } : {}),
    ...(raw.sourceId ? { sourceId: raw.sourceId } : {}),
    origin: raw.passage.origin,
    twoTexts: f.twoTexts,
    encompasses: encompassed(raw.target),
  };
}

// Template lessons → nodes. Questions with one sentence are T0, longer ones T1.
const TEMPLATE_TARGETS: Record<string, (q: Omit<Question, 'id'>) => string> = {
  L01a: () => 'details.find-stated@T0',
  L02a: () => 'words.same-meaning@T0',
  L03a: (q) => (q.sentences.length === 1 ? 'characters.who-feels@T0' : 'characters.who-feels@T1'),
  L04b: () => 'pov.said-vs-true@T0',
  L04c: () => 'pov.said-vs-true@T1',
  L05a: () => 'infer.feelings-from-actions@T1',
  L05b: () => 'infer.feelings-from-actions@T1',
  L05c: () => 'infer.feelings-from-actions@T1',
  L11a: () => 'words.non-literal@T1',
  L12b: () => 'pov.who-is-telling@T1',
};

/** Two sentences, the second states the feeling: details at T1. */
function statedInStory(seed: number): Omit<Question, 'id'> {
  const rng = makeRng(seed);
  const name = pick(rng, NAMES);
  const cue = pick(rng, ACTION_CUES);
  const sentences = [
    { id: 's1', text: cue.event(name) },
    { id: 's2', text: `${name} felt ${cue.feeling}.` },
  ];
  const f = FEELINGS.find((x) => x.word === cue.feeling)!;
  const close = pick(rng, cue.closeLures);
  const opposite = shuffle(rng, FEELINGS.filter((x) => x.valence !== f.valence && x.word !== close)).slice(0, 2);
  const choices: Choice[] = shuffle(rng, [
    { text: f.word },
    { text: close, lure: 'close' as const },
    ...opposite.map((x) => ({ text: x.word, lure: 'opposite' as const })),
  ]);
  return {
    sentences,
    prompt: `How did ${name} feel?`,
    choices,
    answer: choices.findIndex((c) => !c.lure),
    evidence: ['s2'],
    answerKind: 'stated',
    explanation: `The story says: "${sentences[1].text}"`,
  };
}

function templateItems(): RawItem[] {
  const out: RawItem[] = [];
  const seen = new Set<string>();
  const push = (q: Omit<Question, 'id'>, target: string) => {
    const key = target + passageText(q) + q.prompt;
    if (seen.has(key)) return;
    seen.add(key);
    const text = passageText(q);
    const words = wordCount(text);
    const band = NODE[target].band;
    out.push({ passage: { id: `tpl-${hash(text)}`, originalId: `tpl-${hash(text)}`, band, words, origin: 'template' }, target, question: q });
  };
  for (const lesson of LESSONS.filter((l) => TEMPLATE_TARGETS[l.id])) {
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of generateLesson(lesson, seed * 7919)) push(q, TEMPLATE_TARGETS[lesson.id](q));
    }
  }
  for (let seed = 1; seed <= 400; seed++) push(statedInStory(seed), 'details.find-stated@T1');
  return out;
}

// Passage questions → nodes, by the step they were written for.
const FABLE_TARGETS: Record<string, string> = {
  '6a': 'details.key-details@T2',
  '6b': 'details.key-details@T2',
  '6c': 'characters.sequence-cause@T2',
  '7a': 'infer.said-or-figured@T2',
  '7b': 'infer.said-or-figured@T2',
  '7c': 'infer.figure-out@T2',
  '8a': 'central.main-idea@T2',
  '8b': 'central.central-message@T2',
  Sp: 'structure.story-parts@T2',
  Ch: 'characters.traits-motives@T2',
  Pr: 'infer.predict@T2',
  Na: 'central.main-idea@T2',
  Nb: 'details.key-details@T2',
  Nc: 'characters.sequence-cause@T2',
  Nd: 'characters.sequence-cause@T2',
  Nf: 'pov.fact-opinion@T2',
};

/** Longer texts (T3) were written by length, not skill, so the target comes from the question. */
function longTarget(p: PassageItem): string {
  const q = p.question;
  const paras = new Set((p.evidenceParagraphs ?? []).filter((x) => x > 0)).size;
  if (/paragraph \d+ mostly about/i.test(q.prompt)) return 'structure.paragraph-roles@T3';
  if (/mostly about/i.test(q.prompt)) return 'central.main-idea@T3';
  if (/lesson/i.test(q.prompt)) return 'central.central-message@T3';
  if (/bold word|mean\b|means\b/i.test(q.prompt)) return 'words.context-clues@T3';
  if (/best describes|what kind of/i.test(q.prompt)) return 'characters.traits-motives@T3';
  if (/^(why|how did)/i.test(q.prompt)) return 'characters.sequence-cause@T3';
  if (q.answerKind === 'inferred') return 'infer.figure-out@T3';
  if (paras > 1) return 'details.across-paragraphs@T3';
  return 'details.key-details@T3';
}

function passageTarget(p: PassageItem): string {
  if (p.step === 'pair') return 'compare.two-texts@T2';
  if (p.textKind === 'long') return longTarget(p);
  if (p.step === 'Ne') return /bold word/i.test(p.question.prompt) ? 'words.context-clues@T2' : 'structure.text-features@T2';
  return FABLE_TARGETS[p.step];
}

function passageItems(): RawItem[] {
  return allPassageItems().map((p) => {
    const band: Band = p.textKind === 'long' ? 'T3' : 'T2';
    const words = wordCount(passageText(p.question).replace(/\*\*/g, ''));
    return {
      passage: {
        id: p.textId,
        originalId: p.originalId,
        band,
        words,
        origin: p.ownWords ? 'own-words' : 'retold',
        sourceUrl: p.sourceUrl,
      },
      target: passageTarget(p),
      question: p.question,
      evidenceParagraphs: p.evidenceParagraphs,
    };
  });
}

// ---------- mined real-text items (scripts/mine) ----------

interface MinedPassage {
  format?: 'verse' | 'drama';
  id: string;
  sourcePassageId?: string;
  band: Band;
  title: string;
  author: string;
  chapter?: string;
  sourceUrl: string;
  paragraphs: string[][];
  words: number;
  fk?: number;
  /** Editorial reading aids for an unchanged public-domain excerpt. */
  heading?: string;
  table?: DataTable;
  /** A pair for cross-text questions: two titled texts instead of paragraphs (sentence ids a-sN, b-sN). */
  texts?: { title: string; author: string; sourceUrl: string; paragraphs: string[][] }[];
}

interface MinedItem {
  id: string;
  passageId: string;
  target: string;
  prompt: string;
  answer: string;
  lures: [string, LureType][];
  evidence: string[];
  kind: Question['answerKind'];
  explain: string;
}

interface ChooseTwoItem extends Omit<MinedItem, 'answer'> {
  format: 'choose-two';
  answers: [string, string];
}

/** Passages the content screen keeps out (unsuitable for a young reader); applied before anything else. */
export const EXCLUDED = new Set(Object.keys((excluded as { passages: Record<string, unknown> }).passages));
// Test-strategy questions (scripts/strategy) are real-text items in the same format,
// on mined passages (or SAT-length cuts of them), so they load with the mined bank.
const STRATEGY = strategy as unknown as { passages: MinedPassage[]; items: MinedItem[] };
const BRIDGE = bridge as unknown as { passages: MinedPassage[]; items: MinedItem[] };
const LITERATURE = literature as unknown as { passages: MinedPassage[]; items: MinedItem[] };
const MINED_ALL = mined as unknown as { passages: MinedPassage[]; items: MinedItem[] };
const MINED_IDS = new Set(MINED_ALL.passages.map((p) => p.id));
const MINED = {
  passages: [...MINED_ALL.passages, ...STRATEGY.passages.filter((p) => !MINED_IDS.has(p.id)), ...BRIDGE.passages, ...LITERATURE.passages].filter((p) => !EXCLUDED.has(p.id)),
  items: [...MINED_ALL.items, ...STRATEGY.items, ...BRIDGE.items, ...LITERATURE.items].filter((i) => !EXCLUDED.has(i.passageId)),
};
// Real-text items make a skill available (including ones above T3) once there are
// enough of them to practise and check it; fewer would make the skill a bottleneck.
export const MIN_ITEMS_TO_OPEN = 8;
{
  const counts = new Map<string, number>();
  for (const i of MINED.items) counts.set(i.target, (counts.get(i.target) ?? 0) + 1);
  markAvailable([...counts].filter(([, n]) => n >= MIN_ITEMS_TO_OPEN).map(([id]) => id));
}


function minedItems(items: (MinedItem | ChooseTwoItem)[] = MINED.items): RawItem[] {
  const passages = new Map(MINED.passages.map((p) => [p.id, p]));
  return items.flatMap((m) => {
    const p = passages.get(m.passageId);
    if (!p || !NODE[m.target]?.available) return [];
    // One text, or a pair's two texts, each in its own section.
    const texts = p.texts ?? [p];
    const parts = texts.map((t, k) => {
      const prefix = p.texts ? `${'ab'[k]}-` : '';
      let n = 0;
      return { t, paragraphs: t.paragraphs.map((para) => para.map((text) => ({ id: `${prefix}s${++n}`, text }))) };
    });
    const paragraphs = parts.flatMap((x) => x.paragraphs);
    const sentences = [...(p.heading ? [{ id: 'heading', text: p.heading, role: 'heading' as const }] : []), ...paragraphs.flat()];
    const rng = makeRng([...m.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
    const keys = 'answers' in m ? m.answers : [m.answer];
    const all: Choice[] = [...keys.map((text) => ({ text })), ...m.lures.map(([text, lure]) => ({ text, lure }))];
    const choices = shuffle(rng, all);
    const evidenceParagraphs = m.evidence.map((e) => paragraphs.findIndex((para) => para.some((s) => s.id === e)) + 1);
    return [
      {
        passage: { id: p.id, originalId: p.sourcePassageId ?? p.id, band: p.band, words: p.words, origin: 'mined' as const, sourceUrl: p.sourceUrl ?? texts[0].sourceUrl, fk: p.fk },
        sourceId: m.id,
        target: m.target,
        evidenceParagraphs,
        question: {
          sentences,
          sections: parts.map((x) => ({
            format: p.format,
            title: `${x.t.title}, ${x.t.author}`,
            sentenceIds: [...(p.heading ? ['heading'] : []), ...x.paragraphs.flat().map((s) => s.id)],
            paragraphs: x.paragraphs.map((para) => para.map((s) => s.id)),
            ...(p.table ? { table: p.table } : {}),
            numbered: /paragraph/i.test(m.prompt),
          })),
          prompt: m.prompt,
          choices,
          answer: 'answers' in m ? choices.flatMap((c, i) => c.lure ? [] : [i]) as [number, number] : choices.findIndex((c) => !c.lure),
          evidence: m.evidence,
          answerKind: m.kind,
          explanation: m.explain,
        },
      },
    ];
  });
}

/** Handwritten questions on existing, screened public-domain excerpts. */
function chooseTwoItems(): RawItem[] {
  return minedItems(chooseTwo.items as unknown as ChooseTwoItem[]);
}

// ---------- data-table items (scripts/data) ----------

interface DataPassage {
  id: string;
  band: Band;
  title: string;
  author: string;
  sourceUrl: string;
  retrieved?: string;
  tableId: string;
  paragraphs: string[][];
  words: number;
}

const DATA = data as unknown as { tables: DataTable[]; passages: DataPassage[]; items: (MinedItem & { skills: { node: string; weight: number }[] })[] };
{
  const counts = new Map<string, number>();
  for (const i of DATA.items) counts.set(i.target, (counts.get(i.target) ?? 0) + 1);
  markAvailable([...counts].filter(([, n]) => n >= MIN_ITEMS_TO_OPEN).map(([id]) => id));
}

function dataItems(): RawItem[] {
  const passages = new Map(DATA.passages.map((p) => [p.id, p]));
  const tables = new Map(DATA.tables.map((t) => [t.id, t]));
  return DATA.items.flatMap((m) => {
    const p = passages.get(m.passageId);
    const table = p && tables.get(p.tableId);
    if (!p || !table || !NODE[m.target]?.available) return [];
    let n = 0;
    const paragraphs = p.paragraphs.map((para) => para.map((text) => ({ id: `s${++n}`, text })));
    const sentences = paragraphs.flat();
    const rng = makeRng([...m.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
    const choices: Choice[] = shuffle(rng, [{ text: m.answer }, ...m.lures.map(([text, lure]) => ({ text, lure }))]);
    return [
      {
        passage: { id: p.id, originalId: p.id, band: p.band, words: p.words, origin: 'data' as const, sourceUrl: p.sourceUrl },
        sourceId: m.id,
        target: m.target,
        skills: m.skills,
        question: {
          sentences,
          sections: [{ title: p.title, sentenceIds: sentences.map((s) => s.id), paragraphs: paragraphs.map((para) => para.map((s) => s.id)), table }],
          prompt: m.prompt,
          choices,
          answer: choices.findIndex((c) => !c.lure),
          evidence: m.evidence,
          answerKind: m.kind,
          explanation: m.explain,
        },
      },
    ];
  });
}

// ---------- grammar and punctuation items (scripts/grammar) ----------

interface GrammarPassage {
  id: string;
  band: Band;
  title: string;
  author: string;
  sourceUrl: string;
  paragraphs: string[][];
  words: number;
}

// One real sentence (and sometimes the one before it) with a blank, four choices that
// differ only in grammar or punctuation. Written and key-checked by separate agents.
const GRAMMAR = grammar as unknown as { passages: GrammarPassage[]; items: MinedItem[] };
{
  const counts = new Map<string, number>();
  for (const i of GRAMMAR.items) counts.set(i.target, (counts.get(i.target) ?? 0) + 1);
  markAvailable([...counts].filter(([, n]) => n >= MIN_ITEMS_TO_OPEN).map(([id]) => id));
}

function grammarItems(): RawItem[] {
  const passages = new Map(GRAMMAR.passages.map((p) => [p.id, p]));
  return GRAMMAR.items.flatMap((m) => {
    const p = passages.get(m.passageId);
    if (!p || !NODE[m.target]?.available) return [];
    let n = 0;
    const paragraphs = p.paragraphs.map((para) => para.map((text) => ({ id: `s${++n}`, text })));
    const sentences = paragraphs.flat();
    const rng = makeRng([...m.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
    const choices: Choice[] = shuffle(rng, [{ text: m.answer }, ...m.lures.map(([text, lure]) => ({ text, lure }))]);
    return [
      {
        passage: { id: p.id, originalId: p.id, band: p.band, words: p.words, origin: 'mined' as const, sourceUrl: p.sourceUrl },
        sourceId: m.id,
        target: m.target,
        question: {
          sentences,
          sections: [{ title: `${p.title}, ${p.author}`, sentenceIds: sentences.map((s) => s.id), paragraphs: paragraphs.map((para) => para.map((s) => s.id)) }],
          prompt: m.prompt,
          choices,
          answer: choices.findIndex((c) => !c.lure),
          evidence: m.evidence,
          answerKind: m.kind,
          explanation: m.explain,
        },
      },
    ];
  });
}

/** With this many real-text items, a skill stops using retold passages and templates. */
export const RETIRE_AT = 20;

/** Skills whose retold and template items are retired, because real text covers them. */
export function retiredTargets(raw: RawItem[]) {
  const counts = new Map<string, number>();
  for (const r of raw) if (r.passage.origin === 'mined' || r.passage.origin === 'data') counts.set(r.target, (counts.get(r.target) ?? 0) + 1);
  return new Set([...counts].filter(([, n]) => n >= RETIRE_AT).map(([id]) => id));
}

// ---------- the bank ----------

export interface Bank {
  items: Item[];
  byId: Map<string, Item>;
  byTarget: Map<string, Item[]>;
  byPassage: Map<string, Item[]>;
  passages: Map<string, PassageRecord>;
  /** Median target difficulty of each node's items: its "standard item". */
  standardB: Map<string, number>;
}

const extraSources: (() => RawItem[])[] = [];

/** Add a source of items (e.g. mined real-text passages). Call before the bank is first built. */
export function registerSource(source: () => RawItem[]) {
  extraSources.push(source);
  cached = undefined;
}

export function buildBank(raw: RawItem[]): Bank {
  const items: Item[] = [];
  const byId = new Map<string, Item>();
  const passages = new Map<string, PassageRecord>();
  for (const r of raw) {
    const item = toItem(r);
    const q = item.question;
    // Four choices; either one key or exactly two distinct keys, from T2 up.
    if (byId.has(item.id) || q.choices.length !== 4 || !validPick(q, q.answer)
      || (Array.isArray(q.answer) && (q.answer.length !== 2 || bandIndex(item.band) < 2))
      || q.choices.some((c, i) => answerIndices(q).includes(i) ? !!c.lure : !c.lure)) continue;
    items.push(item);
    byId.set(item.id, item);
    passages.set(r.passage.id, { ...r.passage, topics: r.passage.topics ?? passageTopics(r.passage.id) });
  }
  const group = (key: (i: Item) => string) => {
    const m = new Map<string, Item[]>();
    for (const i of items) m.set(key(i), [...(m.get(key(i)) ?? []), i]);
    return m;
  };
  const byTarget = group((i) => i.target);
  const standardB = new Map<string, number>();
  for (const n of NODES) {
    const bs = (byTarget.get(n.id) ?? []).map((i) => i.b).sort((a, b) => a - b);
    standardB.set(n.id, bs.length ? bs[Math.floor(bs.length / 2)] : nodeBaseB(n.id));
  }
  return { items, byId, byTarget, byPassage: group((i) => i.passageId), passages, standardB };
}

// ---------- the one-sentence ladder (T0) ----------

const LADDER_STOP = new Set('a an the of to in on at is was are and it its his her their he she they them'.split(' '));
const ladderWords = (t: string) => (t.toLowerCase().replace(/[’']/g, "'").match(/[a-z']+/g) ?? []).filter((w) => !LADDER_STOP.has(w)).map((w) => w.replace(/ies$/, 'y').replace(/(es|s|ed|ing)$/, ''));

/**
 * Which rung of the one-sentence ladder a T0 literal question is on, from how its
 * choices sit in the sentence: a wrong choice taken from the sentence (every content
 * word of it there) makes it a distractors question; otherwise an answer in the
 * sentence word for word is an exact match, and one in other words a fuzzy match.
 */
export function t0Rung(q: Pick<Question, 'sentences' | 'choices' | 'answer'>): 'details.exact-match@T0' | 'details.fuzzy-match@T0' | 'details.distractors@T0' {
  const sentence = new Set(ladderWords(q.sentences.map((x) => x.text).join(' ')));
  const inSentence = (t: string) => {
    const ws = ladderWords(t);
    return ws.length > 0 && ws.every((w) => sentence.has(w));
  };
  const keys = answerIndices(q);
  if (q.choices.some((c, k) => !keys.includes(k) && inSentence(c.text))) return 'details.distractors@T0';
  return keys.every((k) => inSentence(q.choices[k].text)) ? 'details.exact-match@T0' : 'details.fuzzy-match@T0';
}

/**
 * T0 literal questions go onto the ladder by how their choices sit in the sentence,
 * whatever skill they were written for (a question written as a distractors question
 * whose wrong choices aren't in the sentence is an exact match); literal understanding
 * at T0 is the ladder's top (graph.ts).
 */
const LADDER = new Set(['details.find-stated@T0', 'details.exact-match@T0', 'details.fuzzy-match@T0', 'details.distractors@T0']);
const onLadder = (r: RawItem): RawItem => (LADDER.has(r.target) ? { ...r, target: t0Rung(r.question as Question), skills: undefined } : r);

let cached: Bank | undefined;

/** The app's item bank, built once. */
export function bank(): Bank {
  if (!cached) {
    const real = [...minedItems(), ...chooseTwoItems(), ...dataItems(), ...grammarItems()];
    const retired = retiredTargets(real);
    const raw = [...real, ...templateItems(), ...passageItems(), ...extraSources.flatMap((s) => s())].map(onLadder);
    cached = buildBank(raw);
    // A skill left with nothing it can serve (every item screened out or invalid) has no
    // content, and so has one whose questions all sit on one passage: mastery needs 2
    // passages (srs.ts EVIDENCE). Closed, then the bank is built again so no item tags it.
    const closed = NODES.filter((n) => n.available && new Set((cached!.byTarget.get(n.id) ?? []).map((i) => i.passageId)).size < 2).map((n) => n.id);
    if (closed.length) {
      markUnavailable(closed);
      cached = buildBank(raw.filter((r) => NODE[r.target]?.available));
    }
    // Retired, not removed: a reader who has used up a skill's real-text items
    // (30 days without repeats) falls back on them instead of being pushed onto harder work.
    for (const item of cached.items) if (item.origin !== 'mined' && item.origin !== 'data' && retired.has(item.target)) item.retired = true;
    // A skill's standard item is its median current (not retired) item.
    for (const id of retired) {
      const bs = (cached.byTarget.get(id) ?? []).filter((i) => !i.retired).map((i) => i.b).sort((a, b) => a - b);
      if (bs.length) cached.standardB.set(id, bs[Math.floor(bs.length / 2)]);
    }
  }
  return cached;
}

export const gradeOfBand = (b: Band) => BAND_INFO[b].grade;
