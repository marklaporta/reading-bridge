// Pure checks used by llm.mjs (and its tests): skill ids, choice counts,
// giveaways a reader could spot without the text, and trimming pair sides.

export const SAID = 'The story said it';
export const FIGURED = 'We figured it out';
export const wordsOf = (t) => t.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

/** The writer sometimes drops the band from a skill id ("words.context-clues"): add the passage's band. */
export const normSkill = (skill, band) => (skill && !skill.includes('@') ? `${skill}@${band}` : skill);

export function choiceProblems(q) {
  const two = q.skill?.startsWith('infer.said-or-figured');
  const choices = [q.answer, ...(q.lures ?? []).map((l) => l[0])];
  if (two ? choices.length !== 2 || !choices.includes(SAID) || !choices.includes(FIGURED) : choices.length !== 4) return [`${choices.length} choices instead of ${two ? 2 : 4}: redo, don't repair`];
  return [];
}

const STOP = new Set('about above after again against along also among another around because been before being below between both came come could does down during each even every from have having here into just like made make many more most much must never only other over said same shall should since some such than that their them then there these they this those through under until upon very want were what when where which while who whom will with would your'.split(' '));
const distinctive = (t) => new Set(wordsOf(t.toLowerCase()).filter((w) => w.length >= 4 && !STOP.has(w)));

/** Giveaways a reader could spot without the text: a uniquely long answer, or the only choice using the passage's words. */
export function giveawayProblems(passageText, q) {
  const out = [];
  if (q.skill?.startsWith('infer.said-or-figured')) return out;
  const n = (t) => wordsOf(t).length;
  const lures = (q.lures ?? []).map((l) => l[0]);
  const longestLure = Math.max(0, ...lures.map(n));
  if (n(q.answer) > longestLure * 1.25 && n(q.answer) - longestLure >= 2) out.push(`length giveaway: answer ${n(q.answer)} words, longest wrong choice ${longestLure}`);
  const passage = distinctive(passageText);
  const promptWords = distinctive(q.prompt);
  const fromPassage = (t) => [...distinctive(t)].filter((w) => passage.has(w) && !promptWords.has(w));
  const intentional = (q.lures ?? []).some((l) => l[1] === 'word-match');
  if (!intentional && fromPassage(q.answer).length > 0 && lures.every((l) => fromPassage(l).length === 0)) out.push('word giveaway: only the answer reuses the passage\'s words');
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
  const choices = [q.answer, ...(q.lures ?? []).map((l) => l[0])];
  const n = wordsOf(q.prompt).length + choices.reduce((a, c) => a + wordsOf(c).length, 0);
  const out = [];
  if (n > cap) out.push(`question and choices are ${n} words; at most ${cap} at ${band}`);
  if (band === 'T0' && choices.some((c) => wordsOf(c).length > 4)) out.push('a choice longer than 4 words at T0');
  return out;
}
