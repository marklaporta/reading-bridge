import fs from 'node:fs';
import path from 'node:path';

export const words = (s) => s.split(/\s+/).filter(Boolean).length;

/** Shared surface screen; apostrophes inside words are not quotation marks. */
export function cleanSentence(s, lo, hi) {
  return /^[A-Z]/.test(s) && /[.!?]$/.test(s)
    && !/["“”‘\[\]_*]|(?:^|\s)'|['’](?:\s|$)/.test(s)
    && words(s) >= lo && words(s) <= hi;
}

const ABBREV = /\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|Mt|Messrs|Rev|Prof|Capt|Col|Gen|Lt|No|Vol|vs|etc|i\.e|e\.g)\.$/i;

export function sentencesOf(paragraph) {
  const sentences = [];
  let current = '';
  for (const part of paragraph.split(/(?<=[.!?][”"’')\]]*)\s+/)) {
    current = current ? `${current} ${part}` : part;
    if (ABBREV.test(current) || /\b[A-Z]\.$/.test(current)) continue;
    sentences.push(current);
    current = '';
  }
  if (current) sentences.push(current);
  return sentences;
}

export function paragraphsOf(raw) {
  let text = raw.replace(/\r\n?/g, '\n');
  const start = /^\s*\*\*\*\s*START\b[^\n]*$/im.exec(text);
  if (start) text = text.slice(start.index + start[0].length);
  const end = /^\s*\*\*\*\s*END\b[^\n]*$/im.exec(text);
  if (end) text = text.slice(0, end.index);
  return text.trim().split(/\n\s*\n/).map((p) => p
    // Keep the printed hyphen when a hyphenated word wraps onto the next line.
    .replace(/-\s*\n\s*(?=[a-z])/g, '-')
    .replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const NOT_PARTICIPLE = /^(?:During|Morning|Evening|Nothing|Something|Anything|Everything|Notwithstanding|According|Speaking|Considering|Supposing|Excepting|Granted|Indeed|Hundred|Garden|Children|Golden|Sudden|Often|Seven|Eleven|Heaven|Kitchen|Women|Men|When|Then|Even|Between)\b/i;
const ADJECTIVE = /^(?:Weary|Aware|Afraid|Alive|Alone|Anxious|Ashamed|Astonished|Busy|Careful|Certain|Conscious|Content|Eager|Familiar|Fond|Free|Full|Glad|Grateful|Happy|Ignorant|Impatient|Incapable|Mindful|Pale|Proud|Ready|Reluctant|Responsible|Sick|Silent|Slow|Sure|Unable|Unaware|Uncertain|Unwilling|Willing|Young)\b/i;
const PREDICATE = '(?:am|is|are|was|were|has|have|had|will|would|can|could|may|might|must|shall|should|did|does|do|[a-z]+ed|says|sees|goes|comes|takes|makes|tells|looks|seems|stands|feels|knows|begins|finds|said|saw|went|came|took|made|told|brought|gave|got|found|felt|knew|stood|began|became)';
// Require a predicate before the next comma, so a list is not mistaken for a
// describing phrase followed by a subject. Skip intervening relative clauses.
const NOUN_PREDICATE = new RegExp(`^(?:(?!(?:who|which|that|if|when|while|although|though|as)\\b)[A-Za-z.'’-]+\\s+){1,7}${PREDICATE}\\b`, 'i');

/** A conservative shape screen, not a parser: the writer still checks attachment. */
export function modifierPhrase(sentence) {
  const match = /^([^,;:!?]{4,120}),\s+(.+)$/.exec(sentence);
  if (!match) return false;
  const [, phrase, clause] = match;
  // These conjunctions introduce clauses, not the describing phrases we need.
  if (/^(?:While|Although|Though|As)\b/i.test(phrase)) return false;
  if (/^(?:it|there|this)\b/i.test(clause)) return false;
  // A comma immediately after a short pronoun clause usually marks a reporting
  // aside ("A monster, they said, had arrived"), not the described subject.
  if (/^(?:he|she|they|we|I|you)\s+(?:(?:could|can|would)\s+)?(?:said|say|says|think|thought|know|knew|hear|heard|believe|suppose|remember|was sure),/i.test(clause)) return false;
  const subject = /^(?:he|she|they|we|I|you)\s+/i.test(clause)
    || ((/^(?:the|a|an|his|her|my|our|their|your|its)\s+/i.test(clause) || /^[A-Z][a-z]/.test(clause))
      && !/^(?:Then|Soon|Now|Yet|But|And|Nor|So|Here|Thus|However|Perhaps|Instead)\b/.test(clause)
      && NOUN_PREDICATE.test(clause));
  if (!subject) return false;
  // Reject obvious independent/finite clauses masquerading as noun phrases or
  // comparisons ("Like a man who was ..." is left out conservatively as well).
  if (/\b(?:am|is|are|was|were|has|have|had|does|did|will|would|shall|should|can|could|may|might|must)\b/i.test(phrase)) return false;
  if (/^(?:Like|Unlike)\s+\S/i.test(phrase)) return true;
  if (!NOT_PARTICIPLE.test(phrase) && /^(?:[A-Z][a-z]+(?:ing|ed|en)|Having|Being)\b/.test(phrase)) return true;
  if (ADJECTIVE.test(phrase) && /^\w+(?:$|\s+(?:of|with|from|at|by|in|on|for|to|that|as|and|or|but|through|without|about|over)\b)/i.test(phrase)) return true;
  // Appositives, excluding time/distance expressions such as "A moment later".
  return /^(?:A|An)\s+[a-z]/.test(phrase)
    && !/\b(?:ago|later|earlier|afterwards|before|after|since|farther|further|time|minutes?|moments?|hours?|days?|weeks?|months?|years?|miles?|yards?|steps?)\b/i.test(phrase)
    && !/\b(?:said|says|saw|sees|went|goes|came|comes|took|takes|made|makes|told|tells|brought|gave|got|found|felt|knew|stood|became)\b/i.test(phrase)
    && !/\b\w+ed\s+(?:the|a|an|his|her|my|our|their|us|me|him|them|to)\b/i.test(phrase);
}

/** Match raw and mined copies despite wrapping, curly apostrophes and mine's light edits. */
export function sentenceKey(s) {
  return s.normalize('NFKC').replace(/[‘’]/g, "'")
    .replace(/\bto-(day|morrow|night)\b/gi, 'to$1')
    .replace(/\b(any|every) one\b/gi, '$1one').replace(/\bconnexion\b/gi, 'connection')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}

export function corpusCandidates(root, bands, lo, hi, contextHi = hi) {
  const dir = path.join(root, 'corpus');
  const { books } = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const candidates = [];
  for (const book of books.filter((b) => bands.includes(b.band))) {
    const paragraphs = paragraphsOf(fs.readFileSync(path.join(dir, book.file), 'utf8'));
    paragraphs.forEach((paragraph, pi) => {
      // A middle sentence in a multi-sentence speech may have no quote of its own.
      if (/["“”‘]|(?:^|\s)'/.test(paragraph)) return;
      const sentences = sentencesOf(paragraph);
      sentences.forEach((sentence, si) => {
        if (!cleanSentence(sentence, lo, hi) || !modifierPhrase(sentence)) return;
        const prev = sentences[si - 1];
        candidates.push({
          id: `corpus:${book.slug}/${pi + 1}s${si + 1}`,
          book: book.title, author: book.author,
          sourceUrl: book.gutenbergId ? `https://www.gutenberg.org/ebooks/${book.gutenbergId}` : book.sourceUrl,
          context: prev && cleanSentence(prev, lo, contextHi) ? prev : undefined,
          sentence,
        });
      });
    });
  }
  return candidates;
}
