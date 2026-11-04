// Passage mining, stages 1 to 5 (no model needed): clean the corpus books, cut
// candidate passages at each band's size, and keep the ones that stand alone, pass
// the keyword screen and fit the band's reading level. Writes
// src/content/mined/<band>.json, src/content/mined/stats.json and the coverage
// report (docs/coverage.md and docs/coverage.json).
//
// usage: node scripts/mine/mine.mjs <corpus dir> <repo dir>
//
// Never paraphrases: every change to the author's words is a light edit (an old
// spelling, a removed bracketed note or footnote marker) and is recorded per passage.
// The model stages (appropriateness screen, skill affordances, questions) come later.
import fs from 'node:fs';
import path from 'node:path';

const [corpusDir, repoDir] = process.argv.slice(2);
if (!corpusDir || !repoDir) {
  console.error('usage: node scripts/mine/mine.mjs <corpus dir> <repo dir>');
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(path.join(corpusDir, 'manifest.json'), 'utf8'));

const BANDS = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

// Which corpus folders feed each band, and how big a passage is.
const PLAN = {
  T0: { from: ['T0-T1'], extra: ['aesop-for-children'], unit: 'sentence', min: 4, max: 12, cap: 150 },
  T1: { from: ['T0-T1', 'T2-T3'], unit: 'sentences', min: 15, max: 60, cap: 60 },
  T2: { from: ['T0-T1', 'T2-T3'], unit: 'words', min: 60, max: 150, cap: Number(process.env.MINE_T2_CAP ?? 50) },
  T3: { from: ['T2-T3', 'T4'], unit: 'paragraphs', min: 150, max: 300, minParas: 2, maxParas: 5, cap: 30 },
  T4: { from: ['T4'], unit: 'paragraphs', min: 300, max: 600, minParas: 2, maxParas: 8, cap: 25 },
  T5: { from: ['T5'], unit: 'paragraphs', min: 200, max: 600, minParas: 1, maxParas: 8, cap: 25 },
  T6: { from: ['T6'], unit: 'paragraphs', min: 200, max: 600, minParas: 1, maxParas: 8, cap: 25 },
  T7: { from: ['T7'], unit: 'words', min: 25, max: 150, cap: 30 },
};

/** Documents shorter than this are speeches, declarations and the like. */
const SHORT_DOC_WORDS = 5000;

// Founding documents written in very long sentences, which the T7 limits would
// otherwise reject entirely: longer excerpts and sentences allowed. (Only books that
// yielded no passages are listed, so other books' passage ids don't change.)
const SEMINAL = {
  'declaration-of-independence': { max: 320, maxParas: 10, maxSentence: 115, fk: [8, 40], skipStart: /^For /, names: 99 },
};

// Passages taken whole by a pattern, for short openings the front-matter skip
// would drop (the Constitution's preamble comes before its first heading). They
// get a named id so numbered ids don't shift.
const EXTRA = {
  'us-constitution': { name: 'preamble', band: 'T7', start: /^We the people of the United States/ },
};

// Band fit: Flesch-Kincaid range and the longest sentence allowed.
const FIT = {
  T0: { fk: [-4, 2.5], maxSentence: 12 },
  T1: { fk: [-4, 3.5], maxSentence: 16 },
  T2: { fk: [-2, 5], maxSentence: 22 },
  T3: { fk: [-1, 6], maxSentence: 25 },
  T4: { fk: [2, 9], maxSentence: 40 },
  T5: { fk: [4, 11], maxSentence: 42 },
  T6: { fk: [6, 13.5], maxSentence: 50 },
  T7: { fk: [8, 22], maxSentence: 70 },
};

// ---------- text helpers ----------

const wordsOf = (t) => t.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];

function syllables(w) {
  w = w.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function readability(sentences) {
  const ws = sentences.flatMap(wordsOf);
  const syl = ws.reduce((a, w) => a + syllables(w), 0);
  const fk = 0.39 * (ws.length / Math.max(1, sentences.length)) + 11.8 * (syl / Math.max(1, ws.length)) - 15.59;
  return {
    words: ws.length,
    fk: +fk.toFixed(2),
    maxSentence: Math.max(...sentences.map((s) => wordsOf(s).length)),
    longWordRate: +(ws.filter((w) => syllables(w) >= 3).length / Math.max(1, ws.length)).toFixed(3),
  };
}

const ABBREV = /\b(Mr|Mrs|Ms|Dr|St|Jr|Sr|Mt|No|Vol|vs|etc|i\.e|e\.g)\.$/;

function sentencesOf(para) {
  const out = [];
  let cur = '';
  const parts = para.split(/(?<=[.!?][”"’')\]]*)\s+/);
  for (const p of parts) {
    cur = cur ? `${cur} ${p}` : p;
    if (ABBREV.test(cur) || /\b[A-Z]\.$/.test(cur)) continue;
    out.push(cur.trim());
    cur = '';
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

// Light edits: old spellings to modern ones. Each use is recorded on the passage.
const SPELLINGS = [
  [/\bto-day\b/g, 'today'],
  [/\bTo-day\b/g, 'Today'],
  [/\bto-morrow\b/g, 'tomorrow'],
  [/\bTo-morrow\b/g, 'Tomorrow'],
  [/\bto-night\b/g, 'tonight'],
  [/\bTo-night\b/g, 'Tonight'],
  [/\bany one\b/g, 'anyone'],
  [/\bevery one\b/g, 'everyone'],
  [/\bconnexion\b/g, 'connection'],
];

const PRONOUN_START = /^["“‘']?(He|She|It|They|This|That|These|Those|Him|Her|His|Its|Their|Them|Then|But|And|So|Yet|Or|Nor|Also|Here|There|Such|Thus|Hence|However|Again|Now|Once more|Afterwards|After that|Besides|Moreover|Meanwhile|Still)\b/;
const ARCHAIC = /\b(thee|thou|thy|thine|hath|doth|ye|'tis|’tis|ere|whither|wherefore|nay|hast|art thou|shalt|wilt)\b/i;
// Keyword screen: slurs and racial terms (always), and graphic violence for the youngest bands.
const SLURS = /\b(nigger|niggers|nigga|darky|darkey|darkies|pickaninny|piccaninny|injun|injuns|redskin|redskins|squaw|negro|negroes|savages|coolie|chinaman|jew among thorns)\b/i;
const YOUNG_VIOLENCE = /\b(murder|murdered|blood|bloody|corpse|whip|whipped|hanged|scalp|scalps|knife|stabbed|gun|shot him|killed)\b/i;

// Chapters to skip, from the corpus manifest's content notes.
const SKIP_CHAPTERS = {
  'just-so-stories': /LEOPARD/i,
  'five-children-and-it': /RED INDIANS|SCALPS/i,
  'peter-pan': /REDSKIN|NEVERLAND HOME|HAPPY HOME|THE PIRATE SHIP/i,
  'grimms-fairy-tales': /JEW|JUNIPER|FITCHER/i,
  'secret-garden': /^(CHAPTER )?(I|II|III|IV)\b/i,
  'around-the-world-in-eighty-days': /SUTTEE|PAWNEE|SIOUX/i,
  'call-of-the-wild': /MASTERY/i,
};

// ---------- cleaning ----------

function clean(raw, shortDoc = false) {
  const paras = raw.replace(/\r/g, '').split(/\n\s*\n/);
  const out = [];
  let chapter = '';
  for (const block of paras) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    // Rejoin words hyphenated across a line break ("To-" / "day"), keeping the hyphen.
    let text = lines.reduce((acc, l) => (acc.endsWith('-') && /^[a-z]/.test(l) ? acc + l : acc ? `${acc} ${l}` : l), '').replace(/\s+/g, ' ').trim();
    const edits = [];
    // Bracketed notes ([Illustration], [Footnote ...], [Transcriber's ...]) and footnote markers.
    if (/^\[(Illustration|Footnote|Transcriber|Note|Sidenote)/i.test(text)) continue;
    const withoutNotes = text.replace(/\[(Illustration|Footnote|Sidenote)[^\]]*\]/gi, '').replace(/\[\d+\]|\[[A-Z]\]/g, '');
    if (withoutNotes !== text) {
      edits.push('removed a bracketed note or footnote marker');
      text = withoutNotes.replace(/\s+/g, ' ').trim();
    }
    if (!text) continue;
    if (/_[^_]+_/.test(text)) text = text.replace(/_([^_]+)_/g, '$1');
    // Headings: short, no closing punctuation, or mostly capitals.
    const letters = text.replace(/[^A-Za-z]/g, '');
    const caps = letters.replace(/[^A-Z]/g, '').length / Math.max(1, letters.length);
    // In short documents (speeches, declarations), a title or dateline line with no
    // sentence ending at all is a header too ("Lincoln's Gettysburg Address, given ...").
    const short = (wordsOf(text).length <= 10 || (shortDoc && wordsOf(text).length <= 30 && !/[.!?]/.test(text))) && !/[.!?]["”’]?$/.test(text);
    if ((caps > 0.7 && letters.length > 1) || short) {
      if (/^(CHAPTER|STAVE|LESSON|BOOK|PART|STORY)\b/i.test(text) || /^[IVXLC]+\.?(\s|$)/.test(text) || caps > 0.7) chapter = text.slice(0, 80);
      continue;
    }
    // Tables of contents, word lists and verse (short lines, not wrapped prose).
    const avgLine = lines.reduce((a, l) => a + l.length, 0) / lines.length;
    if (lines.length >= 3 && lines.filter((l) => /\d+\s*$/.test(l)).length >= lines.length / 2) continue;
    if (lines.length >= 2 && avgLine < 45) continue;
    if (wordsOf(text).length / lines.length <= 2) continue;
    if (/project gutenberg|copyright|all rights reserved|transcriber/i.test(text)) continue;
    for (const [re, to] of SPELLINGS) {
      if (re.test(text)) {
        edits.push(`modern spelling: ${re.source.replace(/\\b/g, '')} → ${to}`);
        text = text.replace(re, to);
      }
    }
    out.push({ text, chapter, edits });
  }
  // Skip front matter: start at the first chapter-like heading if there is one, else after 3%.
  const firstChapter = out.findIndex((p) => p.chapter);
  return out.slice(firstChapter > 0 ? firstChapter : Math.floor(out.length * 0.03));
}

// ---------- candidates ----------

function namesIn(sentences) {
  const names = new Set();
  for (const s of sentences) {
    const ws = s.split(/\s+/).slice(1);
    for (const w of ws) {
      const m = w.match(/^["“‘(]?([A-Z][a-z]+)/);
      if (m && !['I', 'God', 'Mr', 'Mrs', 'Miss', 'Sir', 'Lord', 'Lady', 'King', 'Queen'].includes(m[1])) names.add(m[1]);
    }
  }
  return names.size;
}

const NAME_LIMIT = { T0: 1, T1: 2, T2: 3, T3: 5, T4: 6, T5: 8, T6: 8, T7: 8 };

/** Why a candidate fails, or undefined if it passes stages 3 to 5. */
function reject(band, slug, sentences, chapter, relaxed = false) {
  const seminal = band === 'T7' ? SEMINAL[slug] : undefined;
  if (seminal?.skipStart?.test(sentences[0])) return 'starts mid-list (seminal document)';
  const first = sentences[0];
  const all = sentences.join(' ');
  if (!/^["“‘(]?[A-Z]/.test(first)) return 'starts mid-sentence';
  if (/^["“‘]/.test(first) && band <= 'T2') return 'starts with dialogue';
  if (PRONOUN_START.test(first)) return 'starts with an unresolved pronoun or link word';
  if (!/[.!?]["”’')]?$/.test(sentences[sentences.length - 1])) return 'ends mid-sentence';
  if ((all.match(/["“”]/g) ?? []).length % 2 === 1) return 'unbalanced dialogue';
  if (sentences.some((s) => /:\s*$/.test(s))) return 'refers to text that was cut (ends with a colon)';
  // Capitalised common nouns ("Liberty", "Government") count as names in old documents.
  if (namesIn(sentences) > (seminal?.names ?? NAME_LIMIT[band]) + (relaxed ? 1 : 0)) return 'too many names';
  if (SLURS.test(all)) return 'keyword screen: racial term or slur';
  if (band <= 'T3' && YOUNG_VIOLENCE.test(all)) return 'keyword screen: violence for young readers';
  if (SKIP_CHAPTERS[slug]?.test(chapter)) return 'chapter skipped by content note';
  if (band <= 'T3' && ARCHAIC.test(all)) return 'archaic words';
  const r = readability(sentences);
  const fit = seminal ? { ...FIT[band], ...seminal } : FIT[band];
  if (r.fk < fit.fk[0] || r.fk > fit.fk[1]) return 'reading level outside band';
  if (r.maxSentence > fit.maxSentence) return 'a sentence too long for the band';
  return undefined;
}

function candidates(band, paras, slug) {
  const plan = band === 'T7' && SEMINAL[slug] ? { ...PLAN[band], ...SEMINAL[slug] } : PLAN[band];
  const out = [];
  const push = (ps, chapter, edits) => out.push({ paragraphs: ps, chapter, edits: [...new Set(edits)] });
  if (plan.unit === 'sentence') {
    for (const p of paras) for (const s of sentencesOf(p.text)) {
      const n = wordsOf(s).length;
      if (n >= plan.min && n <= plan.max && !/["“”]/.test(s)) push([[s]], p.chapter, p.edits);
    }
  } else if (plan.unit === 'sentences') {
    for (const p of paras) {
      const ss = sentencesOf(p.text);
      for (let i = 0; i < ss.length; i++)
        for (let k = 2; k <= 5 && i + k <= ss.length; k++) {
          const win = ss.slice(i, i + k);
          const n = win.reduce((a, s) => a + wordsOf(s).length, 0);
          if (n >= plan.min && n <= plan.max) {
            push([win], p.chapter, p.edits);
            i += k - 1;
            break;
          }
        }
    }
  } else if (plan.unit === 'words') {
    for (let i = 0; i < paras.length; i++) {
      let n = 0;
      for (let j = i; j < paras.length && j < i + (plan.maxParas ?? 4); j++) {
        if (paras[j].chapter !== paras[i].chapter) break;
        n += wordsOf(paras[j].text).length;
        if (n > plan.max) break;
        if (n >= plan.min) {
          const group = paras.slice(i, j + 1);
          push(group.map((p) => sentencesOf(p.text)), paras[i].chapter, group.flatMap((p) => p.edits));
          i = j;
          break;
        }
      }
    }
  } else {
    for (let i = 0; i < paras.length; i++) {
      let n = 0;
      for (let j = i; j < paras.length && j - i < plan.maxParas; j++) {
        if (paras[j].chapter !== paras[i].chapter) break;
        n += wordsOf(paras[j].text).length;
        if (n > plan.max) break;
        if (n >= plan.min && j - i + 1 >= plan.minParas) {
          const group = paras.slice(i, j + 1);
          push(group.map((p) => sentencesOf(p.text)), paras[i].chapter, group.flatMap((p) => p.edits));
          i = j;
          break;
        }
      }
    }
  }
  return out;
}

/** Spread the kept passages across the whole book rather than taking its first pages. */
function spread(xs, cap) {
  if (xs.length <= cap) return xs;
  const step = xs.length / cap;
  return Array.from({ length: cap }, (_, i) => xs[Math.floor(i * step)]);
}

// ---------- run ----------

const books = manifest.books;
const byBand = Object.fromEntries(BANDS.map((b) => [b, []]));
const stats = {};
const cleaned = new Map();
/** The retold fables' median Flesch-Kincaid grade: the easy end of T2. */
const EASY_T2_FK = 2.77;
const extrasT2 = [];

for (const band of BANDS) {
  const plan = PLAN[band];
  stats[band] = { books: {}, kept: 0, candidates: 0, rejected: {} };
  const sources = books.filter((b) => plan.from.includes(b.band) || plan.extra?.includes(b.slug));
  for (const book of sources) {
    if (!cleaned.has(book.slug)) cleaned.set(book.slug, clean(fs.readFileSync(path.join(corpusDir, book.file), 'utf8'), book.wordCount < SHORT_DOC_WORDS));
    const paras = cleaned.get(book.slug);
    const cands = candidates(band, paras, book.slug);
    const passed = [];
    for (const c of cands) {
      const why = reject(band, book.slug, c.paragraphs.flat(), c.chapter);
      if (why) stats[band].rejected[why] = (stats[band].rejected[why] ?? 0) + 1;
      else passed.push(c);
    }
    const kept = spread(passed, plan.cap);
    // Easy extras at T2 (Mark: more easy real text rather than retellings): passages as
    // easy as the retold fables (FK at or below their median) that the per-book cap
    // left out, or that only failed on one name too many. They get
    // their own ids (-t2-eNNN), so no numbered id changes.
    if (band === 'T2') {
      const inKept = new Set(kept);
      const easy = cands.filter((c) => !inKept.has(c) && readability(c.paragraphs.flat()).fk <= EASY_T2_FK && !reject(band, book.slug, c.paragraphs.flat(), c.chapter, true));
      easy.forEach((c, i) => extrasT2.push({ c, book, id: `${book.slug}-t2-e${String(i + 1).padStart(3, '0')}` }));
      stats[band].easyExtras = (stats[band].easyExtras ?? 0) + easy.length;
    }
    stats[band].books[book.slug] = { candidates: cands.length, passed: passed.length, kept: kept.length };
    stats[band].candidates += cands.length;
    stats[band].kept += kept.length;
    kept.forEach((c, i) => {
      const r = readability(c.paragraphs.flat());
      byBand[band].push({
        id: `${book.slug}-${band.toLowerCase()}-${String(i + 1).padStart(3, '0')}`,
        band,
        book: book.slug,
        title: book.title,
        author: book.author,
        gutenbergId: book.gutenbergId,
        sourceUrl: `https://www.gutenberg.org/ebooks/${book.gutenbergId}`,
        bookBand: book.band,
        chapter: c.chapter || undefined,
        paragraphs: c.paragraphs,
        ...r,
        edits: c.edits,
        screen: { keyword: 'pass', model: 'pending' },
        affordances: 'pending',
      });
    });
  }
}

for (const { c, book, id } of extrasT2) {
  byBand.T2.push({
    id, band: 'T2', book: book.slug, title: book.title, author: book.author, gutenbergId: book.gutenbergId,
    sourceUrl: `https://www.gutenberg.org/ebooks/${book.gutenbergId}`, bookBand: book.band, chapter: c.chapter || undefined, paragraphs: c.paragraphs,
    ...readability(c.paragraphs.flat()), edits: c.edits, screen: { keyword: 'pass', model: 'pending' }, affordances: 'pending', easyExtra: true,
  });
  stats.T2.kept++;
}

// Hand-selected extra T0 sentences use the same cutter and band checks. Stable
// named ids keep both the existing numbered passages and their work files intact.
const topUpFile = path.join(repoDir, 'scripts/mine/t0-topup.json');
const topUps = fs.existsSync(topUpFile) ? JSON.parse(fs.readFileSync(topUpFile, 'utf8')) : [];
for (const { id, book: slug, text } of topUps) {
  const book = books.find((b) => b.slug === slug);
  if (!book || !id.startsWith(`${slug}-t0-topup-`)) throw new Error(`Invalid T0 top-up source: ${id}`);
  if (!cleaned.has(slug)) cleaned.set(slug, clean(fs.readFileSync(path.join(corpusDir, book.file), 'utf8'), book.wordCount < SHORT_DOC_WORDS));
  const c = candidates('T0', cleaned.get(slug), slug).find((c) => c.paragraphs.flat().join(' ') === text);
  if (!c) throw new Error(`T0 top-up is not a whole corpus sentence: ${id}`);
  const why = reject('T0', slug, c.paragraphs.flat(), c.chapter);
  if (why) throw new Error(`T0 top-up ${id}: ${why}`);
  if (byBand.T0.some((p) => p.id === id || p.paragraphs.flat().join(' ') === text)) throw new Error(`Duplicate T0 top-up: ${id}`);
  byBand.T0.push({
    id, band: 'T0', book: slug, title: book.title, author: book.author, gutenbergId: book.gutenbergId,
    sourceUrl: `https://www.gutenberg.org/ebooks/${book.gutenbergId}`, bookBand: book.band, chapter: c.chapter || undefined,
    paragraphs: c.paragraphs, ...readability(c.paragraphs.flat()), edits: c.edits,
    screen: { keyword: 'pass', model: 'pending' }, affordances: 'pending', topUp: true,
  });
  const s = stats.T0.books[slug] ??= { candidates: 0, passed: 0, kept: 0 };
  s.candidates++;
  s.passed++;
  s.kept++;
  stats.T0.candidates++;
  stats.T0.kept++;
}
stats.T0.topUps = topUps.length;

// Exact two- or three-sentence T1 selections. Search all contiguous windows,
// including ones the ordinary non-overlapping cutter skipped, without changing
// the numbered passages. The normal length, readability and content gates apply.
const t1TopUps = JSON.parse(fs.readFileSync(path.join(repoDir, 'scripts/mine/t1-topup.json'), 'utf8'));
for (const { id, book: slug, text } of t1TopUps) {
  const book = books.find((b) => b.slug === slug);
  if (!book || !id.startsWith(`${slug}-t1-topup-`)) throw new Error(`Invalid T1 top-up source: ${id}`);
  if (!cleaned.has(slug)) cleaned.set(slug, clean(fs.readFileSync(path.join(corpusDir, book.file), 'utf8'), book.wordCount < SHORT_DOC_WORDS));
  let selected;
  for (const p of cleaned.get(slug)) {
    const ss = sentencesOf(p.text);
    for (let i = 0; i < ss.length; i++) for (const n of [2, 3]) {
      const window = ss.slice(i, i + n);
      if (window.length === n && window.join(' ') === text) selected = { ...p, sentences: window };
    }
  }
  if (!selected) throw new Error(`T1 top-up is not 2-3 whole consecutive corpus sentences: ${id}`);
  const r = readability(selected.sentences);
  const why = reject('T1', slug, selected.sentences, selected.chapter);
  if (why || r.words < PLAN.T1.min || r.words > PLAN.T1.max) throw new Error(`T1 top-up ${id}: ${why ?? 'length outside band'}`);
  if (byBand.T1.some((p) => p.id === id || p.paragraphs.flat().join(' ') === text)) throw new Error(`Duplicate T1 top-up: ${id}`);
  byBand.T1.push({
    id, band: 'T1', book: slug, title: book.title, author: book.author, gutenbergId: book.gutenbergId,
    sourceUrl: `https://www.gutenberg.org/ebooks/${book.gutenbergId}`, bookBand: book.band, chapter: selected.chapter || undefined,
    paragraphs: [selected.sentences], ...r, edits: selected.edits,
    screen: { keyword: 'pass', model: 'pending' }, affordances: 'pending', topUp: true,
  });
  const s = stats.T1.books[slug] ??= { candidates: 0, passed: 0, kept: 0 };
  s.candidates++;
  s.passed++;
  s.kept++;
  stats.T1.candidates++;
  stats.T1.kept++;
}
stats.T1.topUps = t1TopUps.length;

for (const [slug, x] of Object.entries(EXTRA)) {
  const book = books.find((b) => b.slug === slug);
  const raw = fs.readFileSync(path.join(corpusDir, book.file), 'utf8').replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.split('\n').map((l) => l.trim()).join(' ').replace(/\s+/g, ' ').trim());
  const text = raw.find((t) => x.start.test(t));
  if (!text) continue;
  const sentences = sentencesOf(text);
  byBand[x.band].push({
    id: `${slug}-${x.band.toLowerCase()}-${x.name}`, band: x.band, book: slug, title: book.title, author: book.author, gutenbergId: book.gutenbergId,
    sourceUrl: `https://www.gutenberg.org/ebooks/${book.gutenbergId}`, bookBand: book.band, chapter: x.name, paragraphs: [sentences], ...readability(sentences), edits: [],
    screen: { keyword: 'pass', model: 'pending' }, affordances: 'pending',
  });
  stats[x.band].kept++;
}

// Dedupe across books: a book can contain another (Walden, #205, includes Civil
// Disobedience). A passage is dropped when any of its paragraphs also appears in a
// smaller book, so the copy from the more specific source is kept. Dropping happens
// after numbering, so no other passage id changes.
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const owner = new Map();
for (const [slug, paras] of cleaned) {
  const size = books.find((b) => b.slug === slug).wordCount;
  for (const p of paras) {
    const k = norm(p.text);
    if (k.split(' ').length < 12) continue;
    const prev = owner.get(k);
    if (!prev || size < prev.size) owner.set(k, { slug, size });
  }
}
for (const band of BANDS) {
  const dropped = [];
  byBand[band] = byBand[band].filter((p) => {
    const dup = p.paragraphs.some((para) => {
      const o = owner.get(norm(para.join(' ')));
      return o && o.slug !== p.book;
    });
    if (dup) dropped.push(p.id);
    return !dup;
  });
  stats[band].duplicatesDropped = dropped;
  stats[band].kept -= dropped.length;
}

// Band fit, second look: flag (don't move) passages that read harder than the next
// band's median, so they can be considered for re-banding later.
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : undefined;
};
for (let i = 0; i < BANDS.length - 1; i++) {
  const next = median(byBand[BANDS[i + 1]].map((p) => p.fk));
  let n = 0;
  for (const p of byBand[BANDS[i]]) {
    p.aboveNextBand = next !== undefined && p.fk > next;
    if (p.aboveNextBand) n++;
  }
  stats[BANDS[i]].aboveNextBand = { nextBandMedianFk: next, count: n };
}

const outDir = path.join(repoDir, 'src/content/mined');
fs.mkdirSync(outDir, { recursive: true });
for (const band of BANDS) fs.writeFileSync(path.join(outDir, `${band}.json`), JSON.stringify({ band, passages: byBand[band] }, null, 1) + '\n');
fs.writeFileSync(path.join(outDir, 'stats.json'), JSON.stringify(stats, null, 1) + '\n');

for (const band of BANDS) {
  const s = stats[band];
  const top = Object.entries(s.rejected).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join('; ');
  console.log(`${band}: ${s.kept} kept (${s.aboveNextBand?.count ?? 0} read above the next band's median) of ${s.candidates} candidates from ${Object.keys(s.books).length} books (${top})`);
}
