// Forced-skill targeting: for skills real text covers thinly, choose mined passages
// that fit each skill (by plain text cues), at most 3 skills per passage, and list
// them in scripts/mine/forced.json. With --queue, also queue each passage's work file
// the way `llm.mjs --force-skill` does (its current run moves under previous, so its
// passed items stay), so one `llm.mjs --ids` run then writes questions on just those
// skills, with every gate unchanged. Also proposes same-topic pairs of short texts
// for compare.two-texts@T2 (scripts/mine/pairs-young.json).
//
// usage: node scripts/mine/force.mjs <repo dir> [--queue] [--only <regex>] [--again]
//   --only: just the skills matching the regex; --again: requeue passages already run for the same skills.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = process.argv[2];
if (!repo) {
  console.error('usage: node scripts/mine/force.mjs <repo dir>');
  process.exit(1);
}
const { NODES } = await import(pathToFileURL(path.join(repo, 'src/graph/graph.ts')).href);
const MINED = path.join(repo, 'src/content/mined');
const BANDS = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5'];
const ALL = Object.fromEntries(BANDS.map((b) => [b, JSON.parse(fs.readFileSync(path.join(MINED, `${b}.json`), 'utf8')).passages]));
const items = JSON.parse(fs.readFileSync(path.join(MINED, 'items.json'), 'utf8')).items;

// Passages already giving a passed item on a node, and passages the writer screened out.
const passedOn = new Set(items.filter((i) => i.passed).map((i) => `${i.passageId}|${i.target}`));
const screenedOut = new Set();
for (const b of BANDS)
  for (const p of ALL[b]) {
    const f = path.join(MINED, 'work', b, `${p.id}.json`);
    if (!fs.existsSync(f)) continue;
    const w = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (w.writer && !w.writer.screen?.ok) screenedOut.add(p.id);
  }

const text = (p) => p.paragraphs.flat().join(' ');
const count = (re, s) => (s.match(re) ?? []).length;
const FEEL = /\b(glad|sad|happy|unhappy|afraid|scared|frightened|angry|cross|proud|sorry|lonely|cheerful|merry|joyful|pleased|worried|ashamed|surprised|excited|tired|hungry|cold|brave|kind|jolly|fond|love[sd]?|cried|wept|laughed|smiled|frowned|grinned)\b/gi;
const SAID = /\b(said|says|cried|called|shouted|asked|told|answered)\b/gi;
const QUOTE = /["“”]/g;
const FIGURE = /\b(like an? \w+|as \w+ as|heart|eyes|tongue|in a twinkling|by and by|all at once|at last|kept (his|her) word|lost (his|her) temper|made up (his|her) mind|took to (his|her) heels|in no time|on the lookout|out of sorts|a piece of (his|her) mind)\b/gi;
const PRONOUN = /\b(he|she|it|they|him|her|them|his|its|their)\b/gi;
const OPINION = /\b(best|worst|most beautiful|beautiful|wonderful|lovely|pretty|ugly|I think|I believe|should|ought|finest|nicest|handsome|dear little|splendid|great)\b/gi;
const longWords = (s, n) => count(new RegExp(`(?<![.!?"“]\\s)\\b[a-z]{${n},}\\b`, 'g'), s);
const NONFICTION = ['burgess-bird-book', 'burgess-animal-book', 'fifty-famous-people', 'mcguffey-fourth-reader'];
const MORAL = ['aesop-for-children', 'fifty-famous-stories-retold', 'andersens-fairy-tales', 'just-so-stories', 'grimms-fairy-tales', 'blue-fairy-book', 'red-fairy-book', 'mcguffey-third-reader', 'mcguffey-fourth-reader'];
const paras = (p) => p.paragraphs.length;
const nonfiction = (p) => NONFICTION.includes(p.book);
const story = (p) => !['burgess-bird-book', 'burgess-animal-book'].includes(p.book);

/** Skill, how many passages to try, whether a passage can serve it, and how well (higher first). */
const TARGETS = [
  // (0) The one-sentence ladder at T0 (graph.ts): other words, then wrong choices from the sentence.
  ['details.fuzzy-match@T0', 96, () => true, (s) => (s.split(/\s+/).length >= 5 ? s.split(/\s+/).length : 0)],
  ['details.distractors@T0', 130, () => true, (s) => count(/\b[A-Z][a-z]+\b/g, s.replace(/^\W*\w+/, '')) + count(/\b(and|but|;)\b|;/g, s) * 2],
  // (1) Served from templates only, or under 8 real items.
  ['characters.who-feels@T0', 24, () => true, (s) => count(FEEL, s)],
  ['words.same-meaning@T0', 24, () => true, (s) => longWords(s, 6)],
  ['pov.said-vs-true@T0', 20, () => true, (s) => count(SAID, s) * 2 + count(QUOTE, s)],
  ['pov.said-vs-true@T1', 24, () => true, (s) => count(SAID, s) * 2 + count(QUOTE, s)],
  ['characters.who-feels@T1', 24, () => true, (s) => count(FEEL, s)],
  ['words.non-literal@T1', 24, () => true, (s) => count(FIGURE, s)],
  ['words.context-clues@T2', 24, () => true, (s) => longWords(s, 9)],
  ['words.context-clues@T3', 24, () => true, (s) => longWords(s, 9)],
  ['structure.story-parts@T2', 24, (p) => story(p) && paras(p) >= 2, (s, p) => paras(p)],
  ['pov.fact-opinion@T2', 24, (p) => nonfiction(p), (s) => count(OPINION, s)],
  ['central.central-message@T3', 24, (p) => MORAL.includes(p.book), (s, p) => (p.book === 'aesop-for-children' ? 3 : 1)],
  ['central.main-idea@T3', 24, (p) => nonfiction(p), (s, p) => paras(p)],
  ['details.across-paragraphs@T3', 24, (p) => paras(p) >= 4, (s, p) => paras(p)],
  ['structure.paragraph-roles@T3', 24, (p) => paras(p) >= 3, (s, p) => paras(p) + (nonfiction(p) ? 3 : 0)],
  // (2) Near-open skills.
  ['central.retell@T1', 48, (p) => story(p), (s) => count(/\b(then|next|at last|after|when|first)\b/gi, s)],
  // Top-up (2026-11-02): main idea at T5 closed under 8 real items.
  ['central.main-idea@T5', 100, (p) => p.paragraphs.length >= 2, (s, p) => p.paragraphs.length + count(/\b(most|important|because|therefore|so|chief|main)\b/gi, s)],
  ['characters.sequence@T3', 16, (p) => story(p), (s) => count(/\b(then|next|at last|after|when|first|before)\b/gi, s)],
  ['characters.sequence@T4', 16, (p) => story(p), (s) => count(/\b(then|next|at last|after|when|first|before)\b/gi, s)],
  ['infer.predict@T3', 16, (p) => story(p), (s) => count(/\b(would|will|going to|tomorrow|next|decided|plan)\b/gi, s)],
  ['sentences.who-or-what@T3', 16, () => true, (s) => count(PRONOUN, s) / Math.max(1, s.split(/\s+/).length) * 100],
  ['words.non-literal@T4', 16, () => true, (s) => count(FIGURE, s)],
  // Word meaning at T1-T4 (the vocabulary gate: a word whose meaning the passage decides).
  ['words.same-meaning@T1', 20, () => true, (s) => longWords(s, 7)],
  ['words.same-meaning@T2', 16, () => true, (s) => longWords(s, 8)],
  ['words.same-meaning@T3', 16, () => true, (s) => longWords(s, 8)],
  ['words.same-meaning@T4', 16, () => true, (s) => longWords(s, 8)],
  ['words.non-literal@T2', 16, () => true, (s) => count(FIGURE, s)],
  ['words.non-literal@T3', 16, () => true, (s) => count(FIGURE, s)],
  ['words.multiple-meaning@T3', 20, () => true, (s) => longWords(s, 5)],
  ['words.multiple-meaning@T4', 20, () => true, (s) => longWords(s, 5)],
  // (3) T4's empty skills. T4 has no nonfiction book: fiction paragraphs and McGuffey's lessons.
  ['central.main-idea@T4', 16, (p) => paras(p) >= 2, (s, p) => (nonfiction(p) ? 5 : 0) + paras(p)],
  ['central.summary@T4', 16, (p) => paras(p) >= 3, (s, p) => paras(p)],
  ['central.theme@T4', 16, (p) => MORAL.includes(p.book), (s, p) => paras(p)],
  ['words.context-clues@T4', 16, () => true, (s) => longWords(s, 9)],
];

const ids = new Set(NODES.map((n) => n.id));
const argv = process.argv.slice(3);
const only = argv.includes('--only') ? new RegExp(argv[argv.indexOf('--only') + 1]) : null;
const again = argv.includes('--again');
/** The writer takes at most this many forced skills per passage. */
const PER_PASSAGE = 3;
const taken = new Map();
const jobs = [];
const report = [];
for (const [node, n, fits, score] of TARGETS) {
  if (!ids.has(node)) throw new Error(`force: unknown node ${node}`);
  if (only && !only.test(node)) continue;
  const band = node.split('@')[1];
  const pool = ALL[band]
    .filter((p) => !screenedOut.has(p.id) && !passedOn.has(`${p.id}|${node}`) && (taken.get(p.id) ?? 0) < PER_PASSAGE && fits(p))
    .map((p) => ({ p, s: score(text(p), p) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.p.id.localeCompare(b.p.id));
  // Round-robin across books so one book doesn't take every slot.
  const byBook = new Map();
  for (const x of pool) byBook.set(x.p.book, [...(byBook.get(x.p.book) ?? []), x.p]);
  const chosen = [];
  while (chosen.length < n && [...byBook.values()].some((l) => l.length))
    for (const l of byBook.values()) if (l.length && chosen.length < n) chosen.push(l.shift());
  for (const p of chosen) {
    jobs.push({ node, passage: p.id });
    taken.set(p.id, (taken.get(p.id) ?? 0) + 1);
  }
  report.push(`${node}: ${chosen.length} of ${pool.length} candidates`);
}

// Same-topic pairs for compare.two-texts@T2: short T1/T2 passages from different books
// that share an animal or topic word in the text. The writer still decides whether a
// fair two-text question exists.
const TOPICS = ['fox', 'crow', 'rabbit', 'owl', 'robin', 'squirrel', 'frog', 'wolf', 'bee', 'mouse', 'cat', 'dog', 'lion', 'bird', 'snow', 'nest'];
const short = only ? [] : [...ALL.T1, ...ALL.T2].filter((p) => !screenedOut.has(p.id) && p.words <= 120);
const pairs = [];
const used = new Set();
for (const t of TOPICS) {
  const re = new RegExp(`\\b${t}(e?s)?\\b`, 'i');
  const has = short.filter((p) => !used.has(p.id) && count(new RegExp(re.source, 'gi'), text(p)) >= 2);
  for (const a of has) {
    const b = has.find((x) => x.book !== a.book && !used.has(x.id) && x.id !== a.id);
    if (!b || used.has(a.id)) continue;
    used.add(a.id);
    used.add(b.id);
    pairs.push({ id: `young-${t}-${pairs.length + 1}`, a: a.id, b: b.id, node: 'compare.two-texts@T2', cap: 110, note: `Both texts are about ${t === 'snow' || t === 'nest' ? 'a ' + t : t + 's'}.` });
    if (pairs.filter((x) => x.id.startsWith(`young-${t}-`)).length >= 2) break;
  }
  if (pairs.length >= 16) break;
}

fs.writeFileSync(path.join(repo, 'scripts/mine/forced.json'), JSON.stringify(jobs, null, 1) + '\n');
// A run for some skills only leaves the pairs as they are.
if (!only) fs.writeFileSync(path.join(repo, 'scripts/mine/pairs-young.json'), JSON.stringify(pairs, null, 1) + '\n');
if (process.argv.includes('--queue')) {
  // As llm.mjs --force-skill: the passage's current run moves under previous.
  const byPassage = new Map();
  for (const j of jobs) byPassage.set(j.passage, [...(byPassage.get(j.passage) ?? []), j.node]);
  for (const [id, force] of byPassage) {
    const band = force[0].split('@')[1];
    const file = path.join(MINED, 'work', band, `${id}.json`);
    const w = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { id, band };
    if (w.force && !w.done) continue;
    if (w.force && w.force.join() === force.join() && !again) continue;
    const { writer, review, noPassage, models, graphVersion, vocabPolicy, wordSensePolicy, previous = [] } = w;
    const prev = writer ? [...previous, { writer, review, noPassage, models, graphVersion, vocabPolicy, wordSensePolicy }] : previous;
    fs.writeFileSync(file, JSON.stringify({ id, band, force, previous: prev }, null, 1));
  }
  fs.writeFileSync(path.join(repo, 'scripts/mine/forced-ids.txt'), [...byPassage.keys()].join(',') + '\n');
  console.log(`queued ${byPassage.size} passages (ids in scripts/mine/forced-ids.txt)`);
}
console.log(report.join('\n'));
console.log(`${jobs.length} forced jobs, ${pairs.length} young pairs`);
