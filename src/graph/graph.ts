// The skill graph: nodes are a strand step (a CCSS anchor skill, in the order the
// grade progression introduces it) at a text band. Each node lists its
// prerequisites; a prerequisite with an encompassing weight is practised whenever the
// node is (the same skill one band lower has weight 1.0). Ids are stable, like the
// old lesson ids: never rename one once published.

/** Bump when node ids change; mined work files record the version they were tagged against. */
export const GRAPH_VERSION = 1;

export const BANDS = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;
export type Band = (typeof BANDS)[number];

export const BAND_INFO: Record<Band, { label: string; grade: number; gradeLabel: string }> = {
  T0: { label: 'One sentence', grade: 1, gradeLabel: 'grade 1' },
  T1: { label: '2 to 5 sentences', grade: 1.5, gradeLabel: 'grade 1 to 2' },
  T2: { label: 'Short fables and facts', grade: 2.5, gradeLabel: 'grade 2' },
  T3: { label: 'A few paragraphs', grade: 3, gradeLabel: 'grade 3' },
  T4: { label: 'Chapter-book pages', grade: 4.5, gradeLabel: 'grade 4 to 5' },
  T5: { label: 'Middle-school texts', grade: 7, gradeLabel: 'grade 6 to 8' },
  T6: { label: 'High-school texts', grade: 9.5, gradeLabel: 'grade 9 to 10' },
  T7: { label: 'SAT-level texts', grade: 11.5, gradeLabel: 'SAT' },
};

export const bandIndex = (b: Band) => BANDS.indexOf(b);

export const STRANDS = ['details', 'infer', 'central', 'characters', 'words', 'structure', 'pov', 'visuals', 'argument', 'compare'] as const;
export type Strand = (typeof STRANDS)[number];

export const STRAND_INFO: Record<Strand, { name: string; anchor: string }> = {
  details: { name: 'Finding details', anchor: 'R1' },
  infer: { name: 'Figuring things out', anchor: 'R1' },
  central: { name: 'The big idea', anchor: 'R2' },
  characters: { name: 'People and events', anchor: 'R3' },
  words: { name: 'Word meanings', anchor: 'R4' },
  structure: { name: 'How texts are built', anchor: 'R5' },
  pov: { name: 'Who is telling', anchor: 'R6' },
  visuals: { name: 'Pictures and charts', anchor: 'R7' },
  argument: { name: 'Reasons and evidence', anchor: 'R8' },
  compare: { name: 'Comparing texts', anchor: 'R9' },
};

interface StepDef {
  key: string;
  name: string;
  description: string;
  tip: string;
  from: Band;
  to: Band;
}

// Strand steps in grade-progression order. A step runs across a range of bands; a
// later step starts once texts are long enough for it.
const STEPS: Record<Strand, StepDef[]> = {
  details: [
    { key: 'find-stated', name: 'Find what the text says', description: 'Find an answer the text states in words.', tip: 'The answer is in the text. Find the words that tell you.', from: 'T0', to: 'T2' },
    { key: 'key-details', name: 'Key details', description: 'Find who, what, where, when and how.', tip: 'Find the part of the text that answers who, what, where, when or how.', from: 'T2', to: 'T4' },
    { key: 'across-paragraphs', name: 'Details across paragraphs', description: 'Join details from two parts of a longer text.', tip: 'Some answers are in two places. Look in more than one paragraph.', from: 'T3', to: 'T5' },
    { key: 'cite-evidence', name: 'Pick the best evidence', description: 'Choose the quote that best supports an answer.', tip: 'Pick the quote that proves the answer, not just one that mentions it.', from: 'T5', to: 'T7' },
  ],
  infer: [
    { key: 'feelings-from-actions', name: 'Feelings from actions', description: 'Work out a feeling from what someone does.', tip: 'The text won’t name the feeling. Look at what the person does.', from: 'T1', to: 'T2' },
    { key: 'said-or-figured', name: 'Said it or figured it out?', description: 'Tell what the text says from what we work out.', tip: 'If the text says it, pick “The story said it.” If we had to think, pick “We figured it out.”', from: 'T2', to: 'T3' },
    { key: 'figure-out', name: 'Figure it out', description: 'Work out something the text does not say.', tip: 'Use clues in the text to work out what it doesn’t say.', from: 'T2', to: 'T5' },
    { key: 'predict', name: 'Predict what happens', description: 'Use what you read to guess what comes next.', tip: 'The text stops early. Use what you read to guess what happens next.', from: 'T2', to: 'T4' },
    { key: 'strongest-inference', name: 'Best supported idea', description: 'Choose the conclusion the text supports most strongly.', tip: 'Several answers might be true. Pick the one the text supports best.', from: 'T5', to: 'T7' },
  ],
  central: [
    { key: 'retell', name: 'Retell', description: 'Tell the main things that happen, in order.', tip: 'Think: what happened first, next and last?', from: 'T1', to: 'T2' },
    { key: 'central-message', name: 'The lesson of the story', description: 'Find the lesson or message a story teaches.', tip: 'Fables teach a lesson. What did the story teach?', from: 'T2', to: 'T3' },
    { key: 'main-idea', name: 'Main idea', description: 'Find what a text is mostly about.', tip: 'Pick the answer that fits the WHOLE text, not just one part.', from: 'T2', to: 'T5' },
    { key: 'summary', name: 'Summarize', description: 'Pick the summary that covers the whole text.', tip: 'A good summary tells the important parts and leaves out small details.', from: 'T4', to: 'T6' },
    { key: 'theme', name: 'Theme', description: 'Find the big idea about life a text explores.', tip: 'A theme is a big idea about life, not just what happened.', from: 'T5', to: 'T7' },
  ],
  characters: [
    { key: 'who-feels', name: 'Who feels what', description: 'Keep two people’s feelings apart.', tip: 'Two people feel different things. Check who the question asks about.', from: 'T0', to: 'T1' },
    { key: 'sequence-cause', name: 'What happens and why', description: 'Put events in order and find why they happen.', tip: 'Look for words like first, then, because and so.', from: 'T2', to: 'T4' },
    { key: 'traits-motives', name: 'What characters are like', description: 'Tell what a character is like and what they want.', tip: 'What a character does shows what they are like and what they want.', from: 'T2', to: 'T4' },
    { key: 'interactions', name: 'How people and ideas change', description: 'Explain how characters, events and ideas affect each other.', tip: 'Ask how one person or event changes another.', from: 'T5', to: 'T7' },
  ],
  words: [
    { key: 'same-meaning', name: 'Words that mean the same', description: 'Match a word to one that means the same.', tip: '“Glad” means happy. Pick the word that means the same.', from: 'T0', to: 'T1' },
    { key: 'non-literal', name: 'Phrases that don’t mean what they say', description: 'Work out what an idiom really means.', tip: 'Some phrases don’t mean what the words say. Read the next sentence for help.', from: 'T1', to: 'T4' },
    { key: 'context-clues', name: 'Clues to new words', description: 'Use the sentences around a word to work out its meaning.', tip: 'Read the sentences around a new word. They tell you what it means.', from: 'T2', to: 'T5' },
    { key: 'word-choice', name: 'Word choice and tone', description: 'Tell how an author’s words shape meaning and tone.', tip: 'Why did the author pick this word and not another?', from: 'T5', to: 'T7' },
  ],
  structure: [
    { key: 'text-features', name: 'Headings, captions and bold words', description: 'Use the helpers in a fact text.', tip: 'Fact texts have helpers: headings, captions and bold words.', from: 'T2', to: 'T4' },
    { key: 'story-parts', name: 'Story parts', description: 'Find the setting, the problem and how it ends.', tip: 'Every story has a place, a problem and an ending.', from: 'T2', to: 'T4' },
    { key: 'paragraph-roles', name: 'What each paragraph does', description: 'Tell what one paragraph is about and how it fits.', tip: 'Each paragraph has its own job. What is this one about?', from: 'T3', to: 'T5' },
    { key: 'text-structure', name: 'How the parts fit together', description: 'Explain how sentences and sections build the whole.', tip: 'How does this part help the whole text?', from: 'T5', to: 'T7' },
  ],
  pov: [
    { key: 'said-vs-true', name: 'Said or true?', description: 'Tell what someone says from what is true.', tip: '“Jill said Jack was happy” tells us what Jill said, not how Jack felt.', from: 'T0', to: 'T1' },
    { key: 'who-is-telling', name: 'Who is telling the story', description: 'Tell whether a person in the story is telling it.', tip: 'If the story says “I,” a person in it is telling it.', from: 'T1', to: 'T3' },
    { key: 'fact-opinion', name: 'Facts and opinions', description: 'Tell a fact from what the author thinks.', tip: 'A fact can be checked. An opinion tells what someone thinks.', from: 'T2', to: 'T4' },
    { key: 'author-vs-others', name: 'Author and other views', description: 'Tell the author’s view from other people’s.', tip: 'Whose view is this: the author’s, or someone the author describes?', from: 'T4', to: 'T6' },
    { key: 'stated-vs-meant', name: 'Said versus meant', description: 'Spot irony, sarcasm and what is meant but not said.', tip: 'Sometimes a writer means more than, or the opposite of, what the words say.', from: 'T5', to: 'T7' },
  ],
  visuals: [
    { key: 'pictures', name: 'Pictures and captions', description: 'Use a picture and caption to understand a text.', tip: 'Pictures and captions add facts the words may not say.', from: 'T2', to: 'T4' },
    { key: 'charts-maps', name: 'Charts and maps', description: 'Read a chart, table or map that goes with a text.', tip: 'Read the title and labels first.', from: 'T4', to: 'T6' },
    { key: 'quantitative', name: 'Data and text together', description: 'Combine numbers in a table or graph with a passage.', tip: 'Check what the numbers measure before you decide.', from: 'T6', to: 'T7' },
  ],
  argument: [
    { key: 'reasons', name: 'Reasons that support a point', description: 'Find the reasons an author gives.', tip: 'Look for why the author thinks so.', from: 'T3', to: 'T5' },
    { key: 'claims-evidence', name: 'Claims and evidence', description: 'Match a claim to the evidence for it.', tip: 'A claim needs evidence. Find what backs it up.', from: 'T5', to: 'T7' },
    { key: 'evaluate', name: 'Judge an argument', description: 'Decide whether the reasoning and evidence are strong.', tip: 'Is the evidence enough? Does the reasoning hold?', from: 'T6', to: 'T7' },
  ],
  compare: [
    { key: 'two-texts', name: 'Compare two texts', description: 'Tell how two texts are alike and different.', tip: 'Look for how the two texts are alike and how they differ.', from: 'T2', to: 'T4' },
    { key: 'same-theme', name: 'Same idea, different texts', description: 'Compare how two texts treat the same theme or topic.', tip: 'Both texts share an idea. How does each one show it?', from: 'T4', to: 'T5' },
    { key: 'across-genres', name: 'Across kinds of texts', description: 'Compare a story, a speech and an article on one topic.', tip: 'Different kinds of texts can make the same point in different ways.', from: 'T5', to: 'T7' },
  ],
};

export interface Prereq {
  id: string;
  /** How much practising this node also practises the prerequisite (0 = none). */
  weight: number;
  kind: 'band' | 'step' | 'key';
}

export interface SkillNode {
  id: string;
  strand: Strand;
  step: string;
  stepIndex: number;
  band: Band;
  name: string;
  description: string;
  tip: string;
  prereqs: Prereq[];
  /** False when no items exist yet: shown on the map as "coming later", never scheduled. */
  available: boolean;
}

export const nodeId = (strand: Strand, step: string, band: Band) => `${strand}.${step}@${band}`;

// A few cross-strand key prerequisites (partial weights): the skill named on the
// right leans on the one in the value.
const KEY_PREREQS: [from: [Strand, string], to: [Strand, string], weight: number][] = [
  [['central', 'main-idea'], ['details', 'key-details'], 0.4],
  [['central', 'central-message'], ['details', 'key-details'], 0.4],
  [['central', 'summary'], ['details', 'across-paragraphs'], 0.4],
  [['compare', 'two-texts'], ['central', 'main-idea'], 0.5],
  [['compare', 'same-theme'], ['central', 'theme'], 0.5],
  [['argument', 'claims-evidence'], ['infer', 'strongest-inference'], 0.4],
  [['argument', 'reasons'], ['details', 'across-paragraphs'], 0.3],
  [['infer', 'feelings-from-actions'], ['details', 'find-stated'], 0.4],
  [['infer', 'said-or-figured'], ['pov', 'said-vs-true'], 0.3],
  [['infer', 'figure-out'], ['details', 'key-details'], 0.4],
  [['characters', 'traits-motives'], ['infer', 'figure-out'], 0.4],
  [['characters', 'sequence-cause'], ['details', 'key-details'], 0.4],
  [['structure', 'paragraph-roles'], ['central', 'main-idea'], 0.4],
  [['pov', 'fact-opinion'], ['details', 'key-details'], 0.3],
  [['words', 'context-clues'], ['details', 'find-stated'], 0.3],
  [['visuals', 'pictures'], ['structure', 'text-features'], 0.4],
  [['details', 'cite-evidence'], ['infer', 'figure-out'], 0.3],
];

function stepAt(strand: Strand, key: string) {
  return STEPS[strand].find((s) => s.key === key)!;
}

function inRange(s: StepDef, b: Band) {
  return bandIndex(b) >= bandIndex(s.from) && bandIndex(b) <= bandIndex(s.to);
}

/** The highest band at or below b where step s exists, if any. */
function nearestBandAtOrBelow(s: StepDef, b: Band): Band | undefined {
  for (let i = bandIndex(b); i >= 0; i--) if (inRange(s, BANDS[i])) return BANDS[i];
  return undefined;
}

function buildNodes(available: Set<string>): SkillNode[] {
  const out: SkillNode[] = [];
  for (const strand of STRANDS) {
    STEPS[strand].forEach((s, stepIndex) => {
      for (const band of BANDS) {
        if (!inRange(s, band)) continue;
        const id = nodeId(strand, s.key, band);
        const prereqs: Prereq[] = [];
        const bi = bandIndex(band);
        if (bi > bandIndex(s.from)) prereqs.push({ id: nodeId(strand, s.key, BANDS[bi - 1]), weight: 1, kind: 'band' });
        if (stepIndex > 0 && bi === bandIndex(s.from)) {
          // The step before, at this band or the nearest one below.
          const prev = STEPS[strand][stepIndex - 1];
          const pb = nearestBandAtOrBelow(prev, band);
          if (pb) prereqs.push({ id: nodeId(strand, prev.key, pb), weight: 0.5, kind: 'step' });
        }
        for (const [[fs, fk], [ts, tk], w] of KEY_PREREQS) {
          if (fs !== strand || fk !== s.key) continue;
          // Only where this node starts its step: higher bands inherit it through the band chain.
          if (bi !== bandIndex(s.from) && !(bi > bandIndex(s.from) && inRange(stepAt(ts, tk), band) && !inRange(stepAt(ts, tk), BANDS[bi - 1]))) continue;
          const tb = nearestBandAtOrBelow(stepAt(ts, tk), band);
          if (tb) prereqs.push({ id: nodeId(ts, tk, tb), weight: w, kind: 'key' });
        }
        out.push({ id, strand, step: s.key, stepIndex, band, name: s.name, description: s.description, tip: s.tip, prereqs, available: available.has(id) });
      }
    });
  }
  return out;
}

/** Nodes that have items today (see src/engine/items.ts, which checks this list). */
export const AVAILABLE = new Set<string>([
  'details.find-stated@T0', 'details.find-stated@T1', 'details.key-details@T2', 'details.key-details@T3', 'details.across-paragraphs@T3',
  'infer.feelings-from-actions@T1', 'infer.said-or-figured@T2', 'infer.figure-out@T2', 'infer.figure-out@T3', 'infer.predict@T2',
  'central.central-message@T2', 'central.main-idea@T2', 'central.main-idea@T3', 'central.central-message@T3',
  'characters.who-feels@T0', 'characters.who-feels@T1', 'characters.sequence-cause@T2', 'characters.sequence-cause@T3', 'characters.traits-motives@T2', 'characters.traits-motives@T3',
  'words.same-meaning@T0', 'words.non-literal@T1', 'words.context-clues@T2', 'words.context-clues@T3',
  'structure.text-features@T2', 'structure.story-parts@T2', 'structure.paragraph-roles@T3',
  'pov.said-vs-true@T0', 'pov.said-vs-true@T1', 'pov.who-is-telling@T1', 'pov.fact-opinion@T2',
  'compare.two-texts@T2',
]);

export const NODES: SkillNode[] = buildNodes(AVAILABLE);

/** Mark nodes as having items (called once by the item bank for mined real-text items). */
export function markAvailable(ids: Iterable<string>) {
  for (const id of ids) {
    const n = NODES.find((x) => x.id === id);
    if (n) n.available = true;
  }
}
export const NODE: Record<string, SkillNode> = Object.fromEntries(NODES.map((n) => [n.id, n]));

/** Nodes that list this one as a prerequisite. */
export const DEPENDENTS: Record<string, string[]> = Object.fromEntries(NODES.map((n) => [n.id, [] as string[]]));
for (const n of NODES) for (const p of n.prereqs) DEPENDENTS[p.id].push(n.id);

/** Friendly name with the band, e.g. "Main idea (grade 3)". */
export function friendlyName(id: string) {
  const n = NODE[id];
  return n ? `${n.name} (${BAND_INFO[n.band].gradeLabel})` : id;
}

export const isSatNode = (id: string) => NODE[id]?.band === 'T7';
