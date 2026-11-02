// Pure checks used by llm.mjs (and its tests): skill ids, choice counts,
// giveaways a reader could spot without the text, and trimming pair sides.

export const SAID = 'The story said it';
export const FIGURED = 'We figured it out';
export const wordsOf = (t) => t.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

/** The writer sometimes drops the band from a skill id ("words.context-clues"): add the passage's band. */
export const normSkill = (skill, band) => (skill && !skill.includes('@') ? `${skill}@${band}` : skill);

const answersOf = (q) => q.format === 'choose-two' ? q.answers : [q.answer];
const choicesOf = (q) => [...answersOf(q), ...(q.lures ?? []).map((l) => l[0])];

/** Four choices: one answer, or explicitly choose-two with two answers and two lures. */
export function choiceProblems(q) {
  if (q.format === 'choose-two') {
    if (q.answer !== undefined || !Array.isArray(q.answers) || q.answers.length !== 2
      || !q.answers.every((a) => typeof a === 'string' && a.trim())
      || !Array.isArray(q.lures) || q.lures.length !== 2
      || !q.lures.every((l) => Array.isArray(l) && l.length === 2 && typeof l[0] === 'string' && l[0].trim() && typeof l[1] === 'string' && l[1])) {
      return ['choose-two needs exactly 2 answers and 2 lures, with no single answer'];
    }
    if (new Set(choicesOf(q).map(same)).size !== 4) return ['choose-two needs 4 distinct choices'];
    const band = (q.skill ?? q.target ?? '').split('@')[1];
    if (band === 'T0' || band === 'T1') return ['choose-two starts at T2'];
    return [];
  }
  if (q.format !== undefined && q.format !== 'single' || q.answers !== undefined || typeof q.answer !== 'string') return ['expected a single answer or the choose-two shape'];
  const choices = choicesOf(q);
  if (choices.length !== 4) return [`${choices.length} choices instead of 4: redo, don't repair`];
  return [];
}

const STOP = new Set('about above after again against along also among another around because been before being below between both came come could does down during each even every from have having here into just like made make many more most much must never only other over said same shall should since some such than that their them then there these they this those through under until upon very want were what when where which while who whom will with would your'.split(' '));
const distinctive = (t) => new Set(wordsOf(t.toLowerCase()).filter((w) => w.length >= 4 && !STOP.has(w)));

/** Giveaways a reader could spot without the text: a uniquely long answer, or the only choice using the passage's words. */
export function giveawayProblems(passageText, q) {
  const out = [];
  const n = (t) => wordsOf(t).length;
  const lures = (q.lures ?? []).map((l) => l[0]);
  const longestLure = Math.max(0, ...lures.map(n));
  for (const answer of answersOf(q)) {
    if (n(answer) > longestLure * 1.25 && n(answer) - longestLure >= 2) out.push(`length giveaway: answer ${n(answer)} words, longest wrong choice ${longestLure}`);
  }
  const passage = distinctive(passageText);
  const promptWords = distinctive(q.prompt);
  const fromPassage = (t) => [...distinctive(t)].filter((w) => passage.has(w) && !promptWords.has(w));
  const intentional = (q.lures ?? []).some((l) => l[1] === 'word-match');
  if (!intentional && answersOf(q).some((a) => fromPassage(a).length > 0) && lures.every((l) => fromPassage(l).length === 0)) out.push('word giveaway: only the answer reuses the passage\'s words');
  return out;
}

/**
 * Trim a passage to whole sentences, at most `cap` words, from its start (or from
 * sentence `from`, 0-based). Never paraphrases: the kept sentences are unchanged.
 */
export function trimTo(p, cap, from = 0) {
  if (!cap) return p;
  const flat = p.paragraphs.flatMap((para, pi) => para.map((text) => ({ pi, text })));
  const kept = [];
  let n = 0;
  for (const s of flat.slice(from)) {
    const w = wordsOf(s.text).length;
    if (kept.length && n + w > cap) break;
    kept.push(s);
    n += w;
  }
  const paragraphs = [];
  for (const s of kept) {
    if (!paragraphs.length || paragraphs[paragraphs.length - 1].pi !== s.pi) paragraphs.push({ pi: s.pi, sentences: [] });
    paragraphs[paragraphs.length - 1].sentences.push(s.text);
  }
  return { ...p, paragraphs: paragraphs.map((x) => x.sentences), words: n, trimmed: kept.length < flat.length };
}


/** Most words a question plus all its choices may have, by band; choices at T0 are 1 to 4 words. None above T3. */
export const LENGTH_CAP = { T0: 20, T1: 30, T2: 45, T3: 60 };

/** A beginning reader shouldn't read more in the question than in the passage. */
export function lengthProblems(band, q) {
  const cap = LENGTH_CAP[band];
  if (!cap) return [];
  const choices = choicesOf(q);
  const n = wordsOf(q.prompt).length + choices.reduce((a, c) => a + wordsOf(c).length, 0);
  const out = [];
  if (n > cap) out.push(`question and choices are ${n} words; at most ${cap} at ${band}`);
  if (band === 'T0' && choices.some((c) => wordsOf(c).length > 4)) out.push('a choice longer than 4 words at T0');
  return out;
}

// ---------- vocabulary: passage-dependence instead of the no-passage gate ----------

/**
 * Skills whose questions ask what a word or phrase means. The no-passage check can't
 * judge them (a model knows common words and these old texts), so at T0-T4 they pass
 * on passage dependence instead (see README.md, "Vocabulary gate").
 */
export const VOCAB_STEPS = ['words.same-meaning', 'words.context-clues', 'words.non-literal', 'words.multiple-meaning', 'words.word-choice'];
export const VOCAB_BANDS = ['T0', 'T1', 'T2', 'T3', 'T4'];
export const vocabPolicy = (skill) => {
  const [step, band] = String(skill ?? '').split('@');
  return VOCAB_STEPS.includes(step) && VOCAB_BANDS.includes(band);
};

/** Dolch sight words (pre-primer, primer, first grade) and nouns: a kindergarten-to-grade-1 reader already has these. */
export const SIGHT_WORDS = new Set(
  `a and away big blue can come down find for funny go help here i in is it jump little look make me my not one play red run said see the three to two up we where yellow you
all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes
after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when
apple baby back ball bear bed bell bird birthday boat box boy bread brother cake car cat chair chicken children christmas coat corn cow day dog doll door duck egg eye farm farmer father feet fire fish floor flower game garden girl goodbye grass ground hand head hill home horse house kitty leg letter man men milk money morning mother name nest night paper party picture pig rabbit rain ring robin santa school seed sheep shoe sister snow song squirrel stick street sun table thing time top toy tree watch water way wind window wood`.split(/\s+/),
);

/** Whether a word or phrase goes beyond sight vocabulary (any content word outside the list, 4+ letters). */
export function beyondSightWords(word) {
  const ws = wordsOf(String(word ?? '').toLowerCase()).map((w) => w.replace(/(ing|ed|es|s|ly)$/, ''));
  return ws.some((w) => w.length >= 4 && !SIGHT_WORDS.has(w) && !SIGHT_WORDS.has(w + 'e'));
}

/**
 * The vocabulary gate, from the with-passage reviewer's verdict on one question. Passes
 * when the passage decides the meaning (and a wrong choice is the common or literal
 * meaning it rules out), or at T0/T1 when the sentence confirms a plain meaning of a
 * word beyond sight vocabulary. Anything but a literal true fails.
 */
export function vocabProblems(band, q, r) {
  if (r?.contextDecides === true && r?.commonLurePlausible === true) return [];
  if ((band === 'T0' || band === 'T1') && r?.definitionConfirmed === true && beyondSightWords(q.word)) return [];
  const why = [];
  if (r?.contextDecides !== true) why.push('the passage does not decide the meaning (the key is the word\'s usual meaning)');
  else if (r?.commonLurePlausible !== true) why.push('no wrong choice is the common or literal meaning');
  if (band === 'T0' || band === 'T1') why.push(q.word ? (beyondSightWords(q.word) ? 'sentence does not confirm the meaning' : `"${q.word}" is a sight word`) : 'no word named');
  return [`vocabulary gate: ${why.join('; ')}`];
}
