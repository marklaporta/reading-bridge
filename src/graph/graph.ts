// The skill graph: nodes are a strand step (one reading demand, assessable by one
// question) at a text band. A node is one skill on one level of text, so every node
// has up to three kinds of prerequisite, and remediation can back up along any of them:
// - band: the same skill one band lower (an easier text). Weight 1: practising the
//   node fully practises it.
// - step / key: the skills it is built from, in its own strand (step) or another
//   (key), at the same band where they exist there, else at the band where the node
//   starts. Partial weights.
// - level: understanding what a text at this band literally says (details.find-stated
//   at T0 and T1, details.key-details from T2), the shared text-level factor that every
//   skill at a band leans on. Literal understanding in turn rests on the foundations:
//   word meanings, who a pronoun means, linking words and long sentences.
//   At T3, SRS also checks practice of new text demands on short T2 passages.
// Ids are stable, like the old lesson ids: never rename one once published. A change
// to ids bumps GRAPH_VERSION and goes in scripts/mine/node-map.json.

/** Bump when node ids change; mined work files record the version they were tagged against. */
export const GRAPH_VERSION = 3;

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

export const STRANDS = ['details', 'infer', 'central', 'characters', 'words', 'sentences', 'conventions', 'structure', 'pov', 'visuals', 'argument', 'compare', 'strategy'] as const;
export type Strand = (typeof STRANDS)[number];

export const STRAND_INFO: Record<Strand, { name: string; anchor: string }> = {
  details: { name: 'Finding details', anchor: 'R1' },
  infer: { name: 'Figuring things out', anchor: 'R1' },
  central: { name: 'The big idea', anchor: 'R2' },
  characters: { name: 'People and events', anchor: 'R3' },
  words: { name: 'Word meanings', anchor: 'R4, L4, L5' },
  sentences: { name: 'How sentences work', anchor: 'L1, L3, RI.3.8' },
  conventions: { name: 'Grammar and punctuation', anchor: 'L1, L2' },
  structure: { name: 'How texts are built', anchor: 'R5' },
  pov: { name: 'Who is telling and why', anchor: 'R6' },
  visuals: { name: 'Pictures and charts', anchor: 'R7' },
  argument: { name: 'Reasons and evidence', anchor: 'R8' },
  compare: { name: 'Putting texts together', anchor: 'R9' },
  strategy: { name: 'How to answer', anchor: 'test strategy' },
};

/**
 * The digital SAT Reading and Writing question types the graph ends in: all of them.
 * "SAT ready" means a perfect score, for every reader.
 */
export const SAT_TYPES = [
  'Central Ideas and Details',
  'Command of Evidence: Textual',
  'Command of Evidence: Quantitative',
  'Inferences',
  'Words in Context',
  'Text Structure and Purpose',
  'Cross-Text Connections',
  'Rhetorical Synthesis',
  'Transitions',
  'Boundaries',
  'Form, Structure, and Sense',
] as const;
export type SatType = (typeof SAT_TYPES)[number];

type StepRef = `${Strand}.${string}`;

interface StepDef {
  key: string;
  name: string;
  /** What a question on this skill asks. The question writer and retagger read this, so it names the question's form. */
  description: string;
  tip: string;
  from: Band;
  to: Band;
  /** Difficulty tier within a band, 0 (easiest) to 4: a node's typical item is BAND_B + 0.25 x tier. */
  tier: number;
  /** The skills this one is built from (see the header), with how much it practises them. */
  needs?: [StepRef, number][];
  /** The SAT question type this step is at T7. */
  sat?: SatType;
}

// Strand steps. A step runs across a range of bands; its prerequisites are explicit,
// never implied by the order steps are listed in.
const STEPS: Record<Strand, StepDef[]> = {
  details: [
    // The one-sentence ladder (T0 only): the same words, then the same idea in other
    // words, then wrong choices taken from the sentence itself. Literal understanding at
    // T0, and so every skill at T1, waits for all three (see items.ts for how T0 literal
    // questions are sorted onto the rungs).
    { key: 'exact-match', name: 'Find the same words', description: 'Answer from one sentence using its own words: the answer is in the sentence word for word, and the wrong choices are not.', tip: 'Find the words in the sentence that answer the question.', from: 'T0', to: 'T0', tier: 0 },
    { key: 'fuzzy-match', name: 'Same idea, other words', description: 'Answer from one sentence when the answer says it in other words: a word that means the same, or the same idea put another way.', tip: 'The answer may use different words that mean the same thing.', from: 'T0', to: 'T0', tier: 0, needs: [['details.exact-match', 1]] },
    { key: 'distractors', name: 'Watch for tricky choices', description: 'Answer from one sentence when the wrong choices also come from the sentence: another person, thing or action in it, or a word close in meaning.', tip: 'Some wrong choices are in the sentence too. Check which one answers the question.', from: 'T0', to: 'T0', tier: 0, needs: [['details.fuzzy-match', 1]] },
    { key: 'find-stated', name: 'Find what the text says', description: 'Find an answer the text states in words.', tip: 'The answer is in the text. Find the words that tell you.', from: 'T0', to: 'T2', tier: 0, needs: [['words.same-meaning', 0.3], ['sentences.who-or-what', 0.3], ['details.distractors', 1]] },
    { key: 'key-details', name: 'Key details', description: 'Answer who, what, where, when or how from what the text says ("According to the text, ...").', tip: 'Find the part of the text that answers who, what, where, when or how.', from: 'T2', to: 'T7', tier: 1, needs: [['details.find-stated', 0.5], ['sentences.sentence-meaning', 0.3], ['sentences.who-or-what', 0.3], ['words.same-meaning', 0.3]], sat: 'Central Ideas and Details' },
    { key: 'across-paragraphs', name: 'Details across paragraphs', description: 'Join details from two parts of a longer text to answer one question.', tip: 'Some answers are in two places. Look in more than one paragraph.', from: 'T3', to: 'T5', tier: 2, needs: [['details.key-details', 0.5], ['sentences.who-or-what', 0.3], ['sentences.linking-words', 0.3]] },
    { key: 'cite-evidence', name: 'Pick the best evidence', description: 'Choose the quotation from the text that best shows a claim about it is true.', tip: 'Pick the quote that proves the answer, not just one that mentions it.', from: 'T5', to: 'T7', tier: 3, needs: [['details.across-paragraphs', 0.5], ['details.key-details', 0.4], ['infer.figure-out', 0.3], ['infer.strongest-inference', 0.3]], sat: 'Command of Evidence: Textual' },
  ],
  infer: [
    { key: 'feelings-from-actions', name: 'Feelings from actions', description: 'Work out a feeling from what someone does.', tip: 'The text won’t name the feeling. Look at what the person does.', from: 'T1', to: 'T2', tier: 0, needs: [['details.find-stated', 0.4], ['characters.who-feels', 0.3]] },
    { key: 'said-or-figured', name: 'Said it or figured it out?', description: 'Tell what the text says from what we work out.', tip: 'If the text says it, pick “The story said it.” If we had to think, pick “We figured it out.”', from: 'T2', to: 'T3', tier: 1, needs: [['infer.feelings-from-actions', 0.5], ['details.key-details', 0.4], ['pov.said-vs-true', 0.3]] },
    { key: 'figure-out', name: 'Figure it out', description: 'Work out something the text does not say, from clues it gives.', tip: 'Use clues in the text to work out what it doesn’t say.', from: 'T2', to: 'T5', tier: 2, needs: [['infer.feelings-from-actions', 0.5], ['details.key-details', 0.4], ['infer.said-or-figured', 0.3], ['sentences.who-or-what', 0.3], ['sentences.linking-words', 0.3]] },
    { key: 'predict', name: 'Predict what happens', description: 'Use what you read to choose what most likely happens next.', tip: 'The text stops early. Use what you read to guess what happens next.', from: 'T2', to: 'T4', tier: 3, needs: [['infer.figure-out', 0.5], ['characters.sequence-cause', 0.3]] },
    { key: 'strongest-inference', name: 'Best supported idea', description: 'Choose the conclusion the text supports most strongly, or the choice that most logically completes it.', tip: 'Several answers might be true. Pick the one the text supports best.', from: 'T5', to: 'T7', tier: 4, needs: [['infer.figure-out', 0.5], ['details.key-details', 0.4], ['sentences.linking-words', 0.3], ['sentences.sentence-meaning', 0.3]], sat: 'Inferences' },
  ],
  central: [
    { key: 'retell', name: 'Retell', description: 'Choose the retelling that tells the main events in order.', tip: 'Think: what happened first, next and last?', from: 'T1', to: 'T2', tier: 0, needs: [['characters.sequence', 0.5]] },
    { key: 'central-message', name: 'The lesson of the story', description: 'Find the lesson or message a story teaches.', tip: 'Fables teach a lesson. What did the story teach?', from: 'T2', to: 'T3', tier: 1, needs: [['central.retell', 0.5], ['details.key-details', 0.4]] },
    { key: 'main-idea', name: 'Main idea', description: 'Find what a text, or one part of it, is mostly about (its main or central idea).', tip: 'Pick the answer that fits the WHOLE text, not just one part.', from: 'T2', to: 'T7', tier: 2, needs: [['details.key-details', 0.5]], sat: 'Central Ideas and Details' },
    { key: 'summary', name: 'Summarize', description: 'Pick the summary that covers the whole text without small details or opinions.', tip: 'A good summary tells the important parts and leaves out small details.', from: 'T4', to: 'T6', tier: 3, needs: [['central.main-idea', 0.5], ['details.across-paragraphs', 0.4]] },
    { key: 'theme', name: 'Theme', description: 'Find the big idea about life a story or poem explores.', tip: 'A theme is a big idea about life, not just what happened.', from: 'T4', to: 'T7', tier: 4, needs: [['central.central-message', 0.5], ['characters.traits-motives', 0.3], ['characters.interactions', 0.3], ['central.main-idea', 0.3]] },
  ],
  characters: [
    { key: 'who-feels', name: 'Who feels what', description: 'Keep two people’s feelings apart.', tip: 'Two people feel different things. Check who the question asks about.', from: 'T0', to: 'T1', tier: 0, needs: [['sentences.who-or-what', 0.3], ['details.exact-match', 0.5]] },
    { key: 'sequence', name: 'What happened when', description: 'Put events in order: what happened first, before or after something else.', tip: 'Look for words like first, then, after and at last.', from: 'T1', to: 'T4', tier: 1, needs: [['sentences.linking-words', 0.3]] },
    // The id says sequence-cause for history; since v2 it is cause and effect only (order is `sequence`).
    { key: 'sequence-cause', name: 'Why things happen', description: 'Find what caused something to happen, or what it led to.', tip: 'Look for words like because, so and that is why.', from: 'T2', to: 'T7', tier: 1, needs: [['characters.sequence', 0.4], ['sentences.linking-words', 0.4], ['infer.figure-out', 0.3]] },
    { key: 'traits-motives', name: 'What characters are like', description: 'Tell what a character is like and what they want.', tip: 'What a character does shows what they are like and what they want.', from: 'T2', to: 'T4', tier: 2, needs: [['infer.figure-out', 0.4], ['infer.feelings-from-actions', 0.4]] },
    { key: 'interactions', name: 'How people and ideas change', description: 'Explain how characters, events and ideas affect each other.', tip: 'Ask how one person or event changes another.', from: 'T5', to: 'T7', tier: 3, needs: [['characters.traits-motives', 0.5], ['characters.sequence-cause', 0.4]] },
  ],
  words: [
    { key: 'same-meaning', name: 'Words that mean the same', description: 'Match a word to one that means the same.', tip: '“Glad” means happy. Pick the word that means the same.', from: 'T0', to: 'T7', tier: 0, needs: [['details.exact-match', 0.5]] },
    // Keep the published word-parts ids for affixes; roots have their own ladder.
    { key: 'word-parts', name: 'Prefixes and suffixes', description: 'Use a prefix or suffix (un-, re-, -ful, -less) and the text to work out what a word means.', tip: 'Look at the beginning and ending. Un- means not; -ful means full of. Check the meaning in the text.', from: 'T1', to: 'T4', tier: 1, needs: [['words.same-meaning', 0.4]] },
    { key: 'roots', name: 'Roots carry meaning', description: 'Use a meaningful word root, including Latin and Greek roots, with affixes and context to explain a word in a text.', tip: 'A root carries meaning: port means carry, and tele means far. Join the parts and check the text.', from: 'T3', to: 'T4', tier: 2, needs: [['words.word-parts', 0.5], ['words.context-clues', 0.3], ['details.key-details', 0.4]] },
    { key: 'non-literal', name: 'Phrases that don’t mean what they say', description: 'Work out what an idiom, simile, metaphor or personification means in a passage.', tip: 'Some phrases don’t mean what the words say. Read the next sentence for help.', from: 'T1', to: 'T6', tier: 1, needs: [['words.same-meaning', 0.4], ['words.context-clues', 0.3], ['infer.figure-out', 0.3], ['infer.strongest-inference', 0.3]] },
    { key: 'context-clues', name: 'Clues to new words', description: 'Use the sentences around a new word to work out its meaning.', tip: 'Read the sentences around a new word. They tell you what it means.', from: 'T2', to: 'T5', tier: 2, needs: [['words.same-meaning', 0.4], ['sentences.sentence-meaning', 0.3]] },
    { key: 'harder-context', name: 'Harder words in short texts', description: 'Use context to explain unfamiliar, more advanced words before reading longer passages.', tip: 'Look for a nearby clue that explains the new word.', from: 'T2', to: 'T2', tier: 3, needs: [['words.context-clues', 0.3]] },
    { key: 'multiple-meaning', name: 'Which meaning fits', description: 'Choose what a word with several meanings means as it is used in the text ("most nearly means").', tip: 'Many words have more than one meaning. Try each choice in the sentence.', from: 'T3', to: 'T7', tier: 2, needs: [['words.context-clues', 0.5], ['sentences.sentence-meaning', 0.3]], sat: 'Words in Context' },
    { key: 'precise-word', name: 'The most precise word', description: 'Choose the word or phrase that completes a sentence most logically and precisely.', tip: 'Read the whole text first. Which word fits exactly what it is saying?', from: 'T5', to: 'T7', tier: 3, needs: [['words.multiple-meaning', 0.4], ['words.context-clues', 0.3], ['sentences.sentence-meaning', 0.3]], sat: 'Words in Context' },
    { key: 'word-choice', name: 'Word choice and tone', description: 'Tell how an author’s words shape meaning and tone.', tip: 'Why did the author pick this word and not another?', from: 'T5', to: 'T7', tier: 3, needs: [['words.context-clues', 0.5], ['words.non-literal', 0.3], ['words.multiple-meaning', 0.3], ['pov.author-purpose', 0.3]] },
  ],
  sentences: [
    { key: 'who-or-what', name: 'Who or what is it?', description: 'Tell who or what a word like he, it, they or "the animal" refers to.', tip: 'Words like he, she and it point back to someone named before. Find who.', from: 'T1', to: 'T4', tier: 0, needs: [['words.same-meaning', 0.3]] },
    { key: 'linking-words', name: 'Linking words', description: 'Tell what a word like because, but, so, then, although or however shows about two ideas.', tip: 'Because gives a reason. But shows a change. Then shows what came next.', from: 'T1', to: 'T7', tier: 1, needs: [['words.same-meaning', 0.3]] },
    { key: 'sentence-meaning', name: 'Long sentences', description: 'Choose the choice that says what a long or tricky sentence means.', tip: 'Find who did what. Then add the other parts back one at a time.', from: 'T2', to: 'T7', tier: 2, needs: [['sentences.who-or-what', 0.4], ['sentences.linking-words', 0.4], ['words.same-meaning', 0.3]] },
    { key: 'transitions', name: 'Choose the link', description: 'Choose the transition word or phrase that best links two sentences.', tip: 'Work out how the two sentences relate first: a reason, a contrast, an example or a result.', from: 'T5', to: 'T7', tier: 3, needs: [['sentences.linking-words', 0.5], ['sentences.sentence-meaning', 0.3]], sat: 'Transitions' },
  ],
  // Standard English Conventions, about a quarter of the SAT Reading and Writing
  // section: "Which choice completes the text so that it conforms to the conventions
  // of Standard English?" One sentence or two, so no level edge (see NO_LEVEL).
  conventions: [
    { key: 'complete-sentences', name: 'Whole sentences', description: 'Choose the choice that makes a whole sentence, not a fragment or two sentences run together.', tip: 'A sentence needs someone or something and what they do. Two whole sentences need a period between them.', from: 'T2', to: 'T7', tier: 0, needs: [['sentences.sentence-meaning', 0.4]], sat: 'Boundaries' },
    { key: 'agreement', name: 'Words that agree', description: 'Choose the verb or pronoun that agrees with what it goes with (one or many, he or they).', tip: 'Find who or what the verb or pronoun goes with. One takes is and it; many take are and they.', from: 'T2', to: 'T7', tier: 1, needs: [['sentences.who-or-what', 0.4], ['sentences.sentence-meaning', 0.3]], sat: 'Form, Structure, and Sense' },
    { key: 'verb-forms', name: 'Verb forms and tense', description: 'Choose the verb form and tense that fit the sentence and the text around it.', tip: 'Is it happening now, before or later? Match the other verbs.', from: 'T2', to: 'T7', tier: 1, needs: [['conventions.agreement', 0.4], ['sentences.sentence-meaning', 0.3]], sat: 'Form, Structure, and Sense' },
    { key: 'possessives', name: 'Plurals and possessives', description: 'Choose between forms like dogs, dog\'s and dogs\', or its and it\'s.', tip: 'An apostrophe shows something belongs to someone. Many dogs, one dog\'s bone.', from: 'T2', to: 'T7', tier: 1, needs: [['conventions.agreement', 0.3], ['words.word-parts', 0.3]], sat: 'Form, Structure, and Sense' },
    { key: 'commas', name: 'Commas', description: 'Choose where commas go: in a list, after an opening phrase, around extra information, and never between a subject and its verb.', tip: 'Read the sentence without the part between commas. It should still make sense.', from: 'T2', to: 'T7', tier: 2, needs: [['conventions.complete-sentences', 0.4], ['sentences.linking-words', 0.3]], sat: 'Boundaries' },
    { key: 'joining-clauses', name: 'Joining sentences', description: 'Choose how to join two parts: a period, semicolon, colon, dash, or comma with and, but or so.', tip: 'A semicolon joins two whole sentences. A colon introduces what comes next.', from: 'T4', to: 'T7', tier: 3, needs: [['conventions.complete-sentences', 0.5], ['conventions.commas', 0.4], ['sentences.linking-words', 0.4]], sat: 'Boundaries' },
    { key: 'modifiers', name: 'Describing words in place', description: 'Choose the order that puts a describing phrase next to what it describes.', tip: 'Who is doing the describing phrase? Put that person or thing right after it.', from: 'T5', to: 'T7', tier: 3, needs: [['sentences.sentence-meaning', 0.4], ['conventions.agreement', 0.3]], sat: 'Form, Structure, and Sense' },
  ],
  structure: [
    { key: 'poem-parts', name: 'Lines and stanzas', description: 'Read lines and stanzas; identify rhyme, repetition and rhythm, and explain what a stanza or repeated line adds to a poem.', tip: 'A line is one row of a poem. A stanza is a group of lines. Notice the sounds and what each group adds.', from: 'T2', to: 'T5', tier: 1, needs: [['details.key-details', 0.4]] },
    { key: 'drama-parts', name: 'Reading a play', description: 'Use the cast, scene, speaker labels, dialogue and stage directions to follow a play and explain how its parts work together.', tip: 'Names tell who speaks. Stage directions tell actors what to do. A scene heading tells where or when.', from: 'T2', to: 'T5', tier: 1, needs: [['details.key-details', 0.4]] },
    { key: 'text-features', name: 'Headings and tables', description: 'Use headings, small tables, bold words, labels, a table of contents or a glossary in a fact text.', tip: 'Read the heading and the table labels to find the facts you need.', from: 'T2', to: 'T6', tier: 0, needs: [['words.context-clues', 0.3], ['central.main-idea', 0.3]] },
    { key: 'story-parts', name: 'Story parts', description: 'Find the setting, the problem and how it ends.', tip: 'Every story has a place, a problem and an ending.', from: 'T2', to: 'T4', tier: 1, needs: [['characters.sequence', 0.4]] },
    { key: 'paragraph-roles', name: 'What each paragraph does', description: 'Tell what one paragraph is about and how it fits.', tip: 'Each paragraph has its own job. What is this one about?', from: 'T3', to: 'T5', tier: 2, needs: [['central.main-idea', 0.4]] },
    { key: 'org-patterns', name: 'How a text is organized', description: 'Tell whether a text is organized by time order, comparison, cause and effect, or problem and solution.', tip: 'Look at how the parts connect: in order, alike and different, why, or a problem fixed.', from: 'T3', to: 'T6', tier: 2, needs: [['structure.paragraph-roles', 0.4], ['characters.sequence-cause', 0.3], ['sentences.linking-words', 0.3], ['central.main-idea', 0.3]] },
    { key: 'text-structure', name: 'What a part does', description: 'Tell what a sentence or section does in the text as a whole ("the function of the underlined sentence").', tip: 'How does this part help the whole text?', from: 'T5', to: 'T7', tier: 3, needs: [['structure.paragraph-roles', 0.5], ['structure.org-patterns', 0.4], ['pov.author-purpose', 0.4], ['central.main-idea', 0.3]], sat: 'Text Structure and Purpose' },
  ],
  pov: [
    { key: 'said-vs-true', name: 'Said or true?', description: 'Tell what someone says from what is true.', tip: '“Jill said Jack was happy” tells us what Jill said, not how Jack felt.', from: 'T0', to: 'T1', tier: 0, needs: [['sentences.who-or-what', 0.3], ['details.exact-match', 0.5]] },
    { key: 'who-is-telling', name: 'Who is telling the story', description: 'Tell whether a person in the story is telling it.', tip: 'If the story says “I,” a person in it is telling it.', from: 'T1', to: 'T3', tier: 1, needs: [['pov.said-vs-true', 0.5], ['sentences.who-or-what', 0.4]] },
    { key: 'fact-opinion', name: 'Facts and opinions', description: 'Tell a fact from what the author thinks.', tip: 'A fact can be checked. An opinion tells what someone thinks.', from: 'T2', to: 'T4', tier: 2, needs: [['details.key-details', 0.3], ['pov.said-vs-true', 0.3]] },
    { key: 'author-purpose', name: 'Why the author wrote it', description: 'Tell the main purpose of a text: what the author wants to tell, explain, show or persuade us of.', tip: 'Ask: why did the author write this? To tell a story, teach facts, or change your mind?', from: 'T2', to: 'T7', tier: 2, needs: [['central.main-idea', 0.4]], sat: 'Text Structure and Purpose' },
    { key: 'author-vs-others', name: 'Author and other views', description: 'Tell the author’s view from other people’s, or a firsthand account from a secondhand one.', tip: 'Whose view is this: the author’s, or someone the author describes?', from: 'T4', to: 'T6', tier: 3, needs: [['pov.fact-opinion', 0.5], ['pov.author-purpose', 0.4], ['pov.who-is-telling', 0.3], ['argument.claims-evidence', 0.3]] },
    { key: 'stated-vs-meant', name: 'Said versus meant', description: 'Spot irony, sarcasm and what is meant but not said.', tip: 'Sometimes a writer means more than, or the opposite of, what the words say.', from: 'T5', to: 'T7', tier: 4, needs: [['pov.author-vs-others', 0.4], ['words.non-literal', 0.4], ['words.word-choice', 0.4], ['infer.figure-out', 0.3], ['infer.strongest-inference', 0.3]] },
  ],
  visuals: [
    { key: 'pictures', name: 'Pictures and captions', description: 'Use a picture and its caption to understand a text.', tip: 'Pictures and captions add facts the words may not say.', from: 'T2', to: 'T4', tier: 0, needs: [['structure.text-features', 0.4]] },
    { key: 'charts-maps', name: 'Charts and maps', description: 'Read a table, bar graph, chart or map that goes with a text.', tip: 'Read the title and labels first.', from: 'T3', to: 'T6', tier: 1, needs: [['visuals.pictures', 0.5], ['structure.text-features', 0.4]] },
    { key: 'quantitative', name: 'Data and text together', description: 'Choose the choice that uses data from a table or graph to complete or support a claim in a text.', tip: 'Check what the numbers measure before you decide.', from: 'T5', to: 'T7', tier: 2, needs: [['visuals.charts-maps', 0.5], ['argument.claims-evidence', 0.3]], sat: 'Command of Evidence: Quantitative' },
  ],
  argument: [
    { key: 'reasons', name: 'Reasons that support a point', description: 'Find a reason the author gives for a point.', tip: 'Look for why the author thinks so.', from: 'T2', to: 'T5', tier: 0, needs: [['details.key-details', 0.4], ['details.across-paragraphs', 0.3]] },
    { key: 'claims-evidence', name: 'Claims and evidence', description: 'Find an author’s claim, and tell which statements are evidence for it.', tip: 'A claim needs evidence. Find what backs it up.', from: 'T5', to: 'T7', tier: 1, needs: [['argument.reasons', 0.5], ['details.cite-evidence', 0.4], ['pov.fact-opinion', 0.3], ['pov.author-purpose', 0.3]] },
    { key: 'evaluate', name: 'Support or weaken', description: 'Choose the finding that would most directly support or weaken a claim or hypothesis.', tip: 'Ask: if this were true, would the claim be more likely, or less?', from: 'T6', to: 'T7', tier: 2, needs: [['argument.claims-evidence', 0.5], ['infer.strongest-inference', 0.4]], sat: 'Command of Evidence: Textual' },
  ],
  compare: [
    { key: 'two-texts', name: 'Compare two texts', description: 'Tell how two texts on one topic are alike and different.', tip: 'Look for how the two texts are alike and how they differ.', from: 'T2', to: 'T4', tier: 0, needs: [['central.main-idea', 0.5]] },
    { key: 'opinion-pairs', name: 'Two views on one topic', description: 'Compare two short opinion texts: separate facts from opinions, find each writer’s reason, and explain how their views differ.', tip: 'What does each writer think? Find the reason each gives.', from: 'T2', to: 'T2', tier: 2, needs: [['details.key-details', 0.4], ['compare.two-texts', 0.3], ['pov.fact-opinion', 0.3], ['argument.reasons', 0.3]] },
    { key: 'same-theme', name: 'Same idea, different texts', description: 'Compare how two texts treat the same theme or topic.', tip: 'Both texts share an idea. How does each one show it?', from: 'T4', to: 'T5', tier: 1, needs: [['compare.two-texts', 0.5], ['central.theme', 0.5]] },
    { key: 'across-genres', name: 'Two kinds of text', description: 'Compare how two different kinds of text, such as a story and an article, treat one topic.', tip: 'Different kinds of texts can make the same point in different ways.', from: 'T5', to: 'T7', tier: 2, needs: [['compare.same-theme', 0.5], ['pov.author-purpose', 0.3]] },
    { key: 'cross-text', name: 'One author answers another', description: 'Choose how the author of one text would most likely respond to a claim in another.', tip: 'Find each author’s main claim first. Then ask: would the second agree, disagree, or add a condition?', from: 'T6', to: 'T7', tier: 3, needs: [['compare.across-genres', 0.4], ['argument.claims-evidence', 0.4], ['pov.author-vs-others', 0.4]], sat: 'Cross-Text Connections' },
    { key: 'synthesis', name: 'Use notes for a goal', description: 'From a list of notes, choose the sentence that uses them to do what a writer wants, such as stress a difference or introduce a study.', tip: 'Read the goal first. Then pick the sentence that does exactly that, with facts from the notes.', from: 'T6', to: 'T7', tier: 3, needs: [['pov.author-purpose', 0.4], ['central.main-idea', 0.3]], sat: 'Rhetorical Synthesis' },
  ],
  // How a perfect scorer works a question: find the part of the text that holds the
  // answer fast, know what the question asks, name what is wrong with a wrong choice,
  // choose between the last two, and keep it all up on the clock (about 70 seconds a
  // question on the SAT).
  strategy: [
    { key: 'find-the-part', name: 'Find the right part', description: 'Choose the paragraph or sentence that holds the answer to a question, quickly, without rereading the whole text.', tip: 'Pick out the key words in the question, then skim for them. Read closely only there.', from: 'T3', to: 'T7', tier: 1, needs: [['details.across-paragraphs', 0.4], ['details.key-details', 0.4], ['structure.paragraph-roles', 0.3], ['structure.text-structure', 0.3]] },
    { key: 'question-task', name: 'What the question asks', description: 'Choose what a question wants: a detail the text states, the main idea, a word\'s meaning, evidence for a claim, or what most logically follows.', tip: 'Before the choices, say what kind of answer you need.', from: 'T4', to: 'T7', tier: 1, needs: [['sentences.sentence-meaning', 0.4], ['central.main-idea', 0.3], ['pov.author-purpose', 0.3]] },
    { key: 'why-wrong', name: 'Why it\'s wrong', description: 'Given a wrong choice, name what is wrong with it: not in the text, too broad, too narrow, only half right, the opposite, or about another part.', tip: 'A wrong choice often uses words from the text. Check that the text says the whole thing.', from: 'T3', to: 'T7', tier: 2, needs: [['infer.said-or-figured', 0.4], ['details.key-details', 0.4], ['central.main-idea', 0.3], ['infer.strongest-inference', 0.3]] },
    { key: 'close-calls', name: 'The last two choices', description: 'Two choices both look right; choose the one the text fully supports.', tip: 'Find the word that makes one choice go too far. The right one can be proved with the text.', from: 'T5', to: 'T7', tier: 3, needs: [['strategy.why-wrong', 0.5], ['infer.strongest-inference', 0.4], ['details.cite-evidence', 0.3]] },
    { key: 'on-the-clock', name: 'On the clock', description: 'Answer SAT-style questions right in about 70 seconds each.', tip: 'Find the part, say what you need, cross out what is wrong, choose. Don\'t reread everything.', from: 'T6', to: 'T7', tier: 4, needs: [['strategy.close-calls', 0.4], ['strategy.find-the-part', 0.4], ['strategy.question-task', 0.3]] },

  ],
};

export interface Prereq {
  id: string;
  /** How much practising this node also practises the prerequisite (0 = none). */
  weight: number;
  kind: 'band' | 'step' | 'key' | 'level';
  /**
   * Whether the node stays locked until this prerequisite is satisfied: the band edge
   * needs of weight GATE_WEIGHT or more, and the level edge while LEVEL_GATES is on.
   * Weaker links only feed the prior, the item tags and remediation.
   */
  gate: boolean;
}

export interface SkillNode {
  id: string;
  strand: Strand;
  step: string;
  /** Difficulty tier within the band (0 easiest); src/engine/items.ts adds 0.25 per tier to the band's difficulty. */
  stepIndex: number;
  band: Band;
  name: string;
  description: string;
  tip: string;
  prereqs: Prereq[];
  /** The SAT question type this node is (T7 only). */
  sat?: SatType;
  /** False when no items exist yet: shown on the map as "coming later", never scheduled. */
  available: boolean;
  /** A skill nothing that builds on it can go past (see FOUNDATIONAL): stricter to develop, a hard gate. */
  foundational: boolean;
  /** Recent accuracy needed to develop a foundational skill; also its new-work target. */
  foundationBar?: 0.9 | 0.85;
}

/**
 * Foundational skills (Mark: there are skills you can't move beyond without mastering;
 * pulling out single words, assigning substitutes, dealing with distractors...). Each
 * needs its bar (85% by default) on her last answers to develop and hard-gates every
 * skill that embeds it. Never developed by placement, a probe or embedded credit; a
 * failed review puts its practice ahead of new work. Listed by step, with the bands it
 * holds at (all of the step's bands when none are given). To add one: add a line. The fan-in (how many skills
 * above embed it, graph.ts embedded) is from 2026-11-02.
 */
export const FOUNDATIONAL: { step: string; bands?: Band[]; bar?: 0.9 | 0.85; why: string }[] = [
  // Affixes (words.word-parts) remain an ordinary prerequisite: roots and
  // possessives use them, but general context-reading skills need not embed them.
  { step: 'details.exact-match', bar: 0.9, why: 'pull the answer words out of one sentence (fan-in 13; embedded by 56% of T1)' },
  { step: 'details.fuzzy-match', bar: 0.9, why: 'the same idea in other words (fan-in 8)' },
  { step: 'details.distractors', bar: 0.9, why: 'wrong choices taken from the sentence (fan-in 10)' },
  { step: 'details.find-stated', bands: ['T1'], why: 'literal understanding at T1 (fan-in 15)' },
  { step: 'details.key-details', why: 'literal understanding at each band from T2 (fan-in 21 to 48; 61 to 75% of the next band)' },
  { step: 'details.across-paragraphs', bands: ['T3'], why: 'join details from different parts of a text (fan-in 15)' },
  { step: 'infer.feelings-from-actions', bands: ['T1'], why: 'work out feelings from what people do (fan-in 10)' },
  { step: 'infer.figure-out', bands: ['T2', 'T3', 'T4', 'T5'], why: 'use clues to work out what is not stated (fan-in 11 to 16)' },
  { step: 'infer.strongest-inference', bands: ['T5', 'T6'], why: 'choose the conclusion best supported by the text (fan-in 15 and 12)' },
  { step: 'sentences.who-or-what', why: 'who or what a pronoun means (fan-in 10 to 14)' },
  { step: 'sentences.linking-words', bands: ['T6'], why: 'follow how ideas connect in complex texts (fan-in 14)' },
  { step: 'sentences.sentence-meaning', why: 'what a sentence says (fan-in 18 at T6)' },
  { step: 'words.same-meaning', bands: ['T0', 'T1'], why: 'a word for a word (fan-in 7 and 10; T0 embedded by 44% of T1)' },
  { step: 'words.context-clues', bands: ['T2', 'T3'], why: 'judgement: meaning from the words around it (fan-in only 6 and 5)' },
  { step: 'characters.sequence', bands: ['T1', 'T2'], why: 'what happened when (fan-in 8)' },
  { step: 'characters.sequence-cause', bands: ['T2'], why: 'connect causes and effects (fan-in 10)' },
  { step: 'central.main-idea', bands: ['T2', 'T6'], why: 'main idea where it starts and on complex texts (fan-in 23 and 16)' },
  { step: 'pov.author-purpose', bands: ['T6'], why: 'understand why an author writes (fan-in 14)' },
  { step: 'conventions.complete-sentences', bands: ['T2'], why: 'grammar: a complete sentence (fan-in 14)' },
  { step: 'conventions.agreement', bands: ['T2'], why: 'grammar: agreement (fan-in 12)' },
  { step: 'conventions.commas', bands: ['T2', 'T3'], why: 'grammar: separate parts of a sentence (fan-in 8 at each band)' },
  { step: 'strategy.find-the-part', bands: ['T3'], why: 'judgement: find the part of the text the question is about (fan-in only 6)' },
];

export const nodeId = (strand: Strand, step: string, band: Band) => `${strand}.${step}@${band}`;

const LEVEL_WEIGHT = 0.3;
/**
 * The skills literal understanding is built from, and literal understanding itself:
 * they get no level edge (literal understanding at a band rests on them, not the other
 * way round). Grammar and punctuation (conventions) work on a sentence or two, so they
 * take no level edge either.
 */
const FOUNDATIONS = new Set(['details.exact-match', 'details.fuzzy-match', 'details.distractors', 'details.find-stated', 'details.key-details', 'words.same-meaning', 'sentences.who-or-what', 'sentences.linking-words', 'sentences.sentence-meaning']);
export const GATE_WEIGHT = 0.4;
/**
 * Whether literal understanding at a band gates every skill there. On, a strong reader
 * climbs as fast as in v1 (it keeps the frontier narrow), but one early miss on the
 * band's level node can strand it below the scheduler's 0.55 floor and lock the band;
 * off, nothing locks but the frontier is wider and a strong reader climbs about half
 * as fast. See docs/skill-graph-v2.md.
 */
export const LEVEL_GATES = false;

function step(ref: StepRef) {
  const [strand, key] = ref.split('.') as [Strand, string];
  const s = STEPS[strand]?.find((x) => x.key === key);
  if (!s) throw new Error(`graph: unknown step ${ref}`);
  return { strand, s };
}

function inRange(s: StepDef, b: Band) {
  return bandIndex(b) >= bandIndex(s.from) && bandIndex(b) <= bandIndex(s.to);
}

/** The highest band at or below b where step s exists, if any. */
function nearestBandAtOrBelow(s: StepDef, b: Band): Band | undefined {
  for (let i = bandIndex(b); i >= 0; i--) if (inRange(s, BANDS[i])) return BANDS[i];
  return undefined;
}

/** The literal-comprehension node at a band: what every other skill at that band leans on. */
export const levelNode = (band: Band) => (bandIndex(band) <= 1 ? nodeId('details', 'find-stated', band) : nodeId('details', 'key-details', band));

/** New demands on short texts, after T2 literal understanding and before T3 length.
 * Literal understanding opens all four together; their other links guide practice.
 * SRS checks bridge practice before T3 without requiring four developed skills.
 * Existing ids are unchanged in v3, so no mined targets need remapping.
 */
export const T2_BRIDGE = ['compare.opinion-pairs@T2', 'structure.text-features@T2', 'words.non-literal@T2', 'words.harder-context@T2'] as const;

function buildNodes(available: Set<string>): SkillNode[] {
  const out: SkillNode[] = [];
  for (const strand of STRANDS) {
    for (const s of STEPS[strand]) {
      for (const band of BANDS) {
        if (!inRange(s, band)) continue;
        const id = nodeId(strand, s.key, band);
        const foundation = FOUNDATIONAL.find((f) => f.step === `${strand}.${s.key}` && (!f.bands || f.bands.includes(band)));
        const bi = bandIndex(band);
        const prereqs: Prereq[] = [];
        const add = (p: Prereq) => {
          const prev = prereqs.find((q) => q.id === p.id);
          if (!prev) prereqs.push(p);
          else if (p.weight > prev.weight) Object.assign(prev, p);
        };
        if (bi > bandIndex(s.from)) add({ id: nodeId(strand, s.key, BANDS[bi - 1]), weight: 1, kind: 'band', gate: true });
        for (const [ref, weight] of s.needs ?? []) {
          // At this band where the needed skill exists here; where this node starts, at the nearest band below.
          const need = step(ref);
          const at = inRange(need.s, band) ? band : bi === bandIndex(s.from) ? nearestBandAtOrBelow(need.s, band) : undefined;
          if (at) add({ id: nodeId(need.strand, need.s.key, at), weight, kind: need.strand === strand ? 'step' : 'key', gate: weight >= GATE_WEIGHT });
        }
        const level = levelNode(band);
        if (!FOUNDATIONS.has(`${strand}.${s.key}`) && strand !== 'conventions') {
          if (!prereqs.some((p) => p.id === level)) add({ id: level, weight: LEVEL_WEIGHT, kind: 'level', gate: LEVEL_GATES });
        }
        if ((T2_BRIDGE as readonly string[]).includes(id)) {
          // Introduce these demands as soon as literal understanding holds. Earlier
          // vocabulary/figurative work supports them but must not add another ladder.
          for (const p of prereqs) if (p.id !== levelNode('T2')) {
            p.weight = Math.min(p.weight, 0.3);
            p.gate = false;
          }
          add({ id: levelNode('T2'), weight: GATE_WEIGHT, kind: 'level', gate: true });
        }
        out.push({
          id,
          strand,
          step: s.key,
          stepIndex: s.tier,
          band,
          name: s.name,
          description: s.description,
          tip: s.tip,
          prereqs,
          sat: band === 'T7' ? s.sat : undefined,
          available: available.has(id),
          foundational: !!foundation,
          foundationBar: foundation ? foundation.bar ?? 0.85 : undefined,
        });
      }
    }
  }
  return out;
}

/** Nodes that have items today (see src/engine/items.ts, which checks this list). */
export const AVAILABLE = new Set<string>([
  'details.exact-match@T0', 'details.fuzzy-match@T0', 'details.distractors@T0',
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

/** Skills with no questions of their own that stand for the skills under them: learned when those are. */
export const SUMMITS = new Set(['details.find-stated@T0']);

/** Mark nodes as having items (called once by the item bank for mined real-text items). */
export function markAvailable(ids: Iterable<string>) {
  for (const id of ids) {
    const n = NODES.find((x) => x.id === id);
    if (n) n.available = true;
  }
}
/** Mark nodes as having no items after all (the bank found none it can serve). */
export function markUnavailable(ids: Iterable<string>) {
  for (const id of ids) {
    const n = NODES.find((x) => x.id === id);
    if (n) n.available = false;
  }
}
export const NODE: Record<string, SkillNode> = Object.fromEntries(NODES.map((n) => [n.id, n]));

/** The prerequisites that keep a node locked until they are satisfied. */
export const gates = (n: SkillNode) => n.prereqs.filter((p) => p.gate);

/** The nearest skills with questions that a node is gated on: one step back (an easier text, a simpler skill). */
export function stepsBack(id: string, depth = 0): string[] {
  const out: string[] = [];
  for (const p of NODE[id] ? gates(NODE[id]) : []) {
    if (NODE[p.id].available) out.push(p.id);
    else if (depth < 2) out.push(...stepsBack(p.id, depth + 1));
  }
  return [...new Set(out)];
}

/** Nodes that list this one as a prerequisite. */
export const DEPENDENTS: Record<string, string[]> = Object.fromEntries(NODES.map((n) => [n.id, [] as string[]]));
for (const n of NODES) for (const p of n.prereqs) DEPENDENTS[p.id].push(n.id);

/**
 * The skills a skill embeds (Math Academy's encompassings, extended across strands):
 * everything it rests on, transitively through its prerequisite links, with the
 * weight multiplied along the way and EMBED_DECAY per step; the strongest path counts.
 * Like multiplication and addition: doing fuzzy matches well shows exact matches are
 * there. Links weaker than EMBED_MIN in the end are left out.
 */
export const EMBED_DECAY = 0.9;
export const EMBED_MIN = 0.25;
const embedCache = new Map<string, Map<string, number>>();
export function embedded(id: string): Map<string, number> {
  const hit = embedCache.get(id);
  if (hit) return hit;
  const out = new Map<string, number>();
  const visit = (at: string, w: number, depth: number) => {
    if (depth > 8) return;
    for (const p of NODE[at]?.prereqs ?? []) {
      const pw = w * p.weight * EMBED_DECAY;
      if (pw < EMBED_MIN || (out.get(p.id) ?? 0) >= pw) continue;
      out.set(p.id, pw);
      visit(p.id, pw, depth + 1);
    }
  };
  visit(id, 1 / EMBED_DECAY, 0);
  out.delete(id);
  embedCache.set(id, out);
  return out;
}

/** Friendly name with the band, e.g. "Main idea (grade 3)". */
export function friendlyName(id: string) {
  const n = NODE[id];
  return n ? `${n.name} (${BAND_INFO[n.band].gradeLabel})` : id;
}

export const isSatNode = (id: string) => NODE[id]?.band === 'T7';
