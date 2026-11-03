// Passage mining, model stages (6 and 7) on mined real-text passages:
//   A. Writer (Haiku), one call per passage: appropriateness screen for the band's
//      age, the skills the passage can support as a target (with evidence), and
//      one 4-choice question per skill. Questions and choices are generated; the
//      passage is never changed.
//   B. Reviewer (Sonnet), one call per passage: answers every question blind
//      (choices shuffled, no key), names the sentences that prove its answer,
//      says whether exactly one answer is defensible, whether the wording suits
//      the band, whether the question really works the claimed skill, and gives a
//      second appropriateness verdict.
//   C. No-passage check (Haiku), batched: answers the questions without the
//      passage; an item it gets right with confidence is answerable from general
//      knowledge and is dropped.
//   D. In code: evidence ids exist and overlap the reviewer's, question wording
//      reads at or below the band, exactly 4 distinct choices.
//
// Runs on the Claude subscription through `claude -p` (no API key), with a short
// system prompt and no tools so each call stays small. Resumable: each passage's
// results are saved to src/content/mined/work/<id>.json as soon as they exist, and
// a usage-limit or rate-limit error waits and retries instead of hammering.
//
// usage:
//   node scripts/mine/llm.mjs <repo> --pilot                 # 32 passages, T0-T3
//   options: --calls 4 (starting concurrent model calls) --max-calls 4 --concurrency 12 (passages in flight)
//   models: per-band defaults in scripts/mine/models.mjs; override with --writer-model, --reviewer-model,
//           --blind-model (haiku, sonnet, opus) and --effort or --writer-effort, --reviewer-effort,
//           --blind-effort (low, medium, high, xhigh, max)
//   node scripts/mine/llm.mjs <repo> --bands T0,T1 --limit 50
//   node scripts/mine/llm.mjs <repo> --collect                # write items.json (applies scripts/mine/node-map.json)
//   node scripts/mine/llm.mjs <repo> --retag [--only-unmapped] # re-choose targets hit by a split or removal
//   node scripts/mine/llm.mjs <repo> --redo-failed --bands T4,T5 [--gates blind,choices] # rerun failed passages
//   node scripts/mine/llm.mjs <repo> --easy-t2 | --ids a,b   # easy-end T2 passages, or named ones
//   node scripts/mine/llm.mjs <repo> --pairs                  # cross-text pairs from scripts/mine/pairs.json
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Run a command with stdin, resolving { stdout } or rejecting with stdout attached. */
function run(cmd, argv, { input, timeout }) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, argv, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGTERM'), timeout);
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (e) => (clearTimeout(timer), reject(e)));
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout });
      else reject(Object.assign(new Error(stderr.trim() || `exit ${code}`), { stdout }));
    });
    child.stdin.end(input);
  });
}
const repo = process.argv[2];
const args = process.argv.slice(3);
const flag = (name) => args.includes(name);
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
if (!repo) {
  console.error('usage: node scripts/mine/llm.mjs <repo> (--pilot | --bands T0,T1 [--limit N] | --collect) [--concurrency 3]');
  process.exit(1);
}

const { NODES, BAND_INFO, BANDS, GRAPH_VERSION } = await import(pathToFileURL(path.join(repo, 'src/graph/graph.ts')).href);
const { normSkill, choiceProblems, giveawayProblems, lengthProblems, LENGTH_CAP, trimTo, SAID, FIGURED, vocabPolicy, vocabProblems, wordSenseProblems, wordSenseReviewProblems } = await import(pathToFileURL(path.join(repo, 'scripts/mine/checks.mjs')).href);
/** Runs written from this version on carry the vocabulary rule and verdicts (README.md, "Vocabulary gate"). */
const VOCAB_POLICY = 1;
// As with the vocabulary gate, older saved reviews remain usable at --collect.
// New reviews must explicitly judge all choices on flagged questions.
const WORD_SENSE_POLICY = 1;
const VOCAB_RULE = `- WORD-MEANING SKILLS (words.same-meaning, words.context-clues, words.non-literal, words.multiple-meaning, words.word-choice): ask about a word or phrase whose meaning HERE is decided by the passage: a word used in a less common sense, an old-fashioned or unusual use, or an idiom. One wrong choice must be the word's common or literal meaning, which the passage rules out. Add "word": the exact word or phrase from the text. For readers up to grade 1 (T0, T1) a plain "What does X mean here?" is also fine when X is a word a young reader is still learning (not a sight word like "look" or "big") and the sentence confirms the meaning.`;
const { mapTarget, needsRetag, validateMap, nodeMapForVersion } = await import(pathToFileURL(path.join(repo, 'scripts/mine/nodemap.mjs')).href);
const { applyOverrides } = await import(pathToFileURL(path.join(repo, 'scripts/mine/overrides.mjs')).href);
const MAP_FILE = path.join(repo, 'scripts/mine/node-map.json');
const NODE_MAP = fs.existsSync(MAP_FILE) ? JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')) : {};
const validNode = (id) => NODES.some((n) => n.id === id);
const EXCLUDED_FILE = path.join(repo, 'src/content/mined/excluded.json');
const SCREENED_OUT = fs.existsSync(EXCLUDED_FILE) ? JSON.parse(fs.readFileSync(EXCLUDED_FILE, 'utf8')).passages : {};
const MINED = path.join(repo, 'src/content/mined');
const WORK = path.join(MINED, 'work');
for (const b of ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']) fs.mkdirSync(path.join(WORK, b), { recursive: true });
/** One result file per passage, in its band's folder, so concurrent workers never collide. */
const workFile = (id, band) => path.join(WORK, band, `${id}.json`);
const { pick } = await import(pathToFileURL(path.join(repo, 'scripts/mine/models.mjs')).href);
const OVERRIDES = {
  writerModel: opt('--writer-model'),
  reviewerModel: opt('--reviewer-model'),
  blindModel: opt('--blind-model'),
  effort: opt('--effort'),
  writerEffort: opt('--writer-effort'),
  reviewerEffort: opt('--reviewer-effort'),
  blindEffort: opt('--blind-effort'),
};
for (const k of Object.keys(OVERRIDES)) if (OVERRIDES[k] === undefined) delete OVERRIDES[k];
// --engine codex: every model stage runs on the Codex CLI (`codex exec`, model --codex-model,
// default gpt-6-astra) instead of `claude -p`. Claude tiers map to reasoning effort (haiku low,
// sonnet medium, opus high) unless --effort or a stage effort is given.
const ENGINE = opt('--engine', 'claude');
const CODEX_MODEL = opt('--codex-model', 'gpt-6-astra');
const CODEX_EFFORT = { haiku: 'low', sonnet: 'medium', opus: 'high' };
const stage = (name, band, targets) => {
  const m = pick(name, band, targets, OVERRIDES);
  if (ENGINE !== 'codex') return m;
  const set = OVERRIDES[`${name}Effort`] ?? OVERRIDES.effort;
  return { engine: 'codex', model: CODEX_MODEL, effort: set ?? CODEX_EFFORT[m.model] ?? 'medium' };
};
// Passages in flight; the call limiter below decides how many model calls run at once.
const CONCURRENCY = Number(opt('--concurrency', 12));
// --adversarial: rewrite wrong choices a no-passage reader sees through (see adversarialLures).
const ADVERSARIAL = flag('--adversarial');
const ADV_ROUNDS = Number(opt('--adv-rounds', 1));
const LURES = {
  opposite: 'the reverse of the right answer',
  close: 'close in meaning to the right answer, but not what the text supports',
  'other-character': 'true of someone or something else in the text',
  reported: 'what a character said or thought, not what the text shows is true',
  'not-in-text': '"The text doesn\'t say" when the text does say',
  'word-match': 'uses words from the text but doesn\'t answer the question',
  plausible: 'sounds right, but the text never supports it',
  'too-narrow': 'one detail offered as the main idea',
  literal: 'reads a figure of speech word for word',
  // SAT-style families common sense can't beat (used by --adv-select).
  'true-irrelevant': 'accurate about the passage, often near its own words, but does not answer this question (another part, or a detail instead of the point)',
  scope: 'the right idea, but too broad or too narrow',
  'half-right': 'the first half matches the passage, the second half distorts it',
  reversed: 'the relationship reversed: cause and effect swapped, or the wrong person or text holding the view',
  'thinks-stated': '(said-or-figured only) "the story said it" for something we worked out',
  'thinks-inferred': '(said-or-figured only) "we figured it out" for something the story said',
};

// ---------- calling the model ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stats = { calls: 0, retries: 0, seconds: 0, cost: 0, maxSlots: 0 };

// Adaptive limit on concurrent `claude -p` calls: start at --calls, step up to --max-calls after
// a run of clean calls, halve (never below 2) on a rate- or usage-limit error.
const limiter = {
  slots: Number(opt('--calls', 4)),
  max: Number(opt('--max-calls', 4)),
  active: 0,
  clean: 0,
  waiters: [],
  async acquire() {
    while (this.active >= this.slots) await new Promise((r) => this.waiters.push(r));
    this.active++;
    stats.maxSlots = Math.max(stats.maxSlots, this.slots);
  },
  release(limited) {
    this.active--;
    if (limited) {
      this.slots = Math.max(2, Math.floor(this.slots / 2));
      this.clean = 0;
    } else if (++this.clean >= 15 && this.slots < this.max) {
      this.slots++;
      this.clean = 0;
    }
    this.waiters.splice(0).forEach((r) => r());
  },
};

function firstJson(text) {
  const start = text.indexOf('{');
  if (start < 0) throw new Error('no JSON object in the reply');
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === '\\') i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return JSON.parse(text.slice(start, i + 1));
  }
  throw new Error('unfinished JSON in the reply');
}

const LIMITED = /rate.?limit|usage limit|overloaded|429|529|too many requests|limit reached|try again later/i;

const SYSTEM = 'You write and review reading-comprehension questions for children. Reply with one JSON object only.';

/** One `codex exec` call: no tools needed, read-only sandbox in an empty folder, last message as the reply. */
async function codex({ model, effort }, prompt) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mine-codex-'));
  const out = path.join(dir, 'reply.txt');
  try {
    await run(
      'codex',
      ['exec', '--ignore-user-config', '-m', model, '-c', `model_reasoning_effort="${effort}"`, '-s', 'read-only', '--skip-git-repo-check', '--ephemeral', '-C', dir, '-o', out, '-'],
      { input: `${SYSTEM} Do not run commands or read files: everything you need is below.\n\n${prompt}`, timeout: 900_000 },
    ).catch((e) => {
      throw new Error(String(e.message).split('\n').filter((l) => /error|limit|429/i.test(l)).slice(-2).join(' ') || e.message);
    });
    return fs.readFileSync(out, 'utf8');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function claude({ model, effort, engine }, prompt) {
  for (let attempt = 0; ; attempt++) {
    const t = Date.now();
    await limiter.acquire();
    let limited = false;
    try {
      if (engine === 'codex') {
        const reply = await codex({ model, effort }, prompt);
        stats.calls++;
        stats.seconds += (Date.now() - t) / 1000;
        return firstJson(reply);
      }
      const { stdout } = await run(
        'claude',
        ['-p', '--model', model, ...(effort ? ['--effort', effort] : []), '--output-format', 'json', '--system-prompt', 'You write and review reading-comprehension questions for children. Reply with one JSON object only.', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence'],
        { input: prompt, timeout: 300_000 },
      ).catch((e) => {
        let reason = e.message;
        try {
          reason = JSON.parse(e.stdout).result || reason;
        } catch {}
        throw new Error(reason);
      });
      stats.calls++;
      stats.seconds += (Date.now() - t) / 1000;
      const out = JSON.parse(stdout);
      stats.cost += out.total_cost_usd ?? 0;
      if (out.is_error) throw new Error(out.result ?? 'error');
      return firstJson(out.result ?? '');
    } catch (e) {
      const msg = String(e.message);
      limited = LIMITED.test(msg);
      if (limited && attempt < 8) {
        limiter.release(true);
        limited = null;
        // Usage or rate limit: wait (1, 2, 4 ... up to 30 minutes) rather than hammering.
        const wait = Math.min(30, 2 ** attempt) * 60_000;
        stats.retries++;
        console.log(`  limited (${msg.slice(0, 80)}); waiting ${wait / 60000} min`);
        await sleep(wait);
        continue;
      }
      if (attempt < 2 && /JSON/.test(msg)) {
        limiter.release(false);
        limited = null;
        continue;
      }
      throw e;
    } finally {
      if (limited !== null) limiter.release(limited);
    }
  }
}

// ---------- passages ----------

const ALL = Object.fromEntries(BANDS.map((b) => [b, JSON.parse(fs.readFileSync(path.join(MINED, `${b}.json`), 'utf8')).passages]));

const BY_ID = new Map(BANDS.flatMap((b) => ALL[b].map((p) => [p.id, p])));

/** Flat sentence ids s1..sN, grouped in paragraphs (a- and b- prefixes for a pair's two texts). */
function numbered(p) {
  if (p.pair) return [...numberedText(p.pair.a, 'a-'), ...numberedText(p.pair.b, 'b-')];
  return numberedText(p, '');
}
function numberedText(p, prefix) {
  let n = 0;
  return p.paragraphs.map((para) => para.map((text) => ({ id: `${prefix}s${++n}`, text })));
}

const paraText = (p, prefix) => numberedText(p, prefix).map((para) => para.map((s) => `[${s.id}] ${s.text}`).join(' ')).join('\n\n');
const textOf = (p) =>
  p.pair
    ? `TEXT A (${p.pair.a.title}, ${p.pair.a.author}):\n${paraText(p.pair.a, 'a-')}\n\nTEXT B (${p.pair.b.title}, ${p.pair.b.author}):\n${paraText(p.pair.b, 'b-')}`
    : paraText(p, '');

/** Words per side of a pair, by band. Override per pair with "cap". */
const DEFAULT_PAIR_CAP = { T2: 110, T3: 130, T4: 150, T5: 180, T6: 200, T7: 150 };

/** Pairs of passages for cross-text (compare.*) questions, from scripts/mine/pairs.json. */
function loadPairs() {
  // pairs-young.json: short same-topic pairs for the younger bands (scripts/mine/force.mjs).
  const files = ['pairs.json', 'pairs-young.json'].map((f) => path.join(repo, 'scripts/mine', f)).filter((f) => fs.existsSync(f));
  const problems = [];
  const out = [];
  for (const x of files.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')))) {
    const node = NODES.find((n) => n.id === x.node);
    const a = BY_ID.get(x.a);
    const b = BY_ID.get(x.b);
    if (!node || !x.node.startsWith('compare.')) problems.push(`${x.id}: node ${x.node} is not a compare.* node`);
    if (!a || !b) problems.push(`${x.id}: passage ${!a ? x.a : x.b} not found in the mined passages`);
    // Band fit: each side at the node's band or one below (a T6 passage can pair with a T7 one).
    const fits = (q) => node && BANDS.indexOf(q.band) <= BANDS.indexOf(node.band) && BANDS.indexOf(q.band) >= BANDS.indexOf(node.band) - 1;
    if (a && b && node && (!fits(a) || !fits(b))) problems.push(`${x.id}: passages must be at ${node.band} or one band below (got ${a.band}, ${b.band})`);
    if (node && a && b && fits(a) && fits(b)) {
      const cap = x.cap ?? DEFAULT_PAIR_CAP[node.band];
      out.push({ id: `pair-${x.id}`, band: node.band, node: x.node, note: x.note, title: `${a.title} / ${b.title}`, author: `${a.author} / ${b.author}`, pair: { a: trimTo(a, cap), b: trimTo(b, cap) } });
    }
  }
  if (problems.length) {
    console.error(`scripts/mine/pairs.json:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  for (const p of out) PAIR_BY_ID.set(p.id, p);
  return out;
}

/**
 * Strands the writer may not tag until their own generators exist: grammar and
 * usage, and answering strategy aren't skills an ordinary reading question practises.
 */
const NO_WRITER_STRANDS = ['conventions', 'strategy'];

const AGE = { T0: '6 to 7', T1: '6 to 8', T2: '7 to 8', T3: '8 to 9', T4: '9 to 11', T5: '11 to 14', T6: '14 to 16', T7: '16 to 18' };

/** Two short good/bad examples per band group, so the writer sees what a fair wrong choice looks like. */
const EXAMPLES = {
  young: `Text: "[s1] The dog ran to the gate. [s2] Kate was glad to see him."
GOOD: "How did Kate feel?" answer "glad"; wrong: "sad" (opposite), "scared" (plausible), "tired" (plausible). All one word, all feelings a child could have, only the text tells which.
BAD: "How did Kate feel?" answer "She was glad to see the dog at the gate"; wrong: "purple", "a car", "sad". The answer is the only long one, and "purple" and "a car" are not even feelings.`,
  middle: `Text: a fox can't reach some grapes, walks away and says they must be sour.
GOOD: "Why did the fox say the grapes were sour?" answer "He could not reach them"; wrong: "He had eaten too many" (plausible), "The crow told him so" (other-character), "They were still green" (word-match). Same length and shape; each sounds possible until you read.
BAD: answer "Because he could not jump high enough to reach the grapes on the vine"; wrong: "He liked them", "Dogs", "The moon". The answer is long and specific; the wrong ones are short, silly or off-topic.`,
  upper: `Text: a boy runs from home after his father's ship is lost; later he finds work on a farm.
GOOD: "Why does Tom leave home?" answer "His family can no longer support him"; wrong: "He wants to join his father at sea" (plausible), "His mother sends him to school" (other-character), "He is looking for the farm he read about" (word-match). Similar length and detail; two need the passage to rule out.
BAD: wrong choices like "He was tied up with real chains" or "Aliens took him": absurd, so a reader can rule them out without reading.`,
  sat: `Text: an essay paragraph arguing that self-reliance matters more than custom.
GOOD: "The main purpose of the paragraph is to" answer "argue that people should trust their own judgment"; wrong: "describe the customs of a particular town" (plausible), "praise the wisdom of older generations" (opposite), "explain how habits are formed" (too-narrow). Parallel verb-led phrases of similar length.
BAD: answer "argue, using the example of genius, that each person should trust the voice within over society"; wrong: "talk about food", "list dates", "describe a war". The answer is twice as long and the only one that sounds like the text.`,
};
const exampleFor = (band) => (band <= 'T1' ? EXAMPLES.young : band <= 'T3' ? EXAMPLES.middle : band <= 'T5' ? EXAMPLES.upper : EXAMPLES.sat);

/** T6-T7 texts are often famous: questions must need this excerpt, not the book's reputation. */
const ANCHOR = (band) =>
  band >= 'T6'
    ? `
- This text may be well known. Anchor every question in specific sentences of THIS excerpt (a phrase, a detail, a line of reasoning, what one sentence does), never in the plot, characters, themes or views a reader could know from the book's or author's reputation. Someone who knows the book or author well but has not read this excerpt must not be able to pick the answer. Wrong choices should be things that are true of, or sound typical of, the book or author elsewhere, but are not what this excerpt says.`
    : '';

const QUESTION_RULES = (band) => `QUESTION RULES:
- Use the FULL skill id exactly as listed, including the band, e.g. "${NODES.find((n) => n.band === band)?.id ?? 'details.key-details@T2'}".
- Exactly 4 choices: 1 answer and exactly 3 wrong choices (never more, never fewer), for every skill. For infer.said-or-figured, ask "Which of these did the story NOT say, so we had to figure it out?": the answer is one statement the text implies but never says; the 3 wrong choices are statements the text says outright (typed "thinks-inferred").
- Every wrong choice is labelled with one of these types: ${Object.entries(LURES).map(([k, v]) => `${k} (${v})`).join('; ')}.
- Wrong choices must be fair: on-topic and plausible to someone who has NOT read the passage; at least 2 of the 3 can only be ruled out by reading the passage; no jokes, absurd or off-topic options.
- All 4 choices match in length (within about a quarter in words), grammar and specificity. The answer must not be the longest or the most detailed, and must not be the only choice that reuses the passage's words: wrong choices may reuse passage words too.
- For questions about evidence or quotes (details.cite-evidence and similar), all 4 choices are exact quotes from the passage of similar length.
- Exactly one answer is defensible from the passage alone; no outside knowledge needed.${ANCHOR(band)}
- Words and sentences in the question and choices are no harder than the passage's level (${BAND_INFO[band].gradeLabel}): use the band's simple, everyday words.${LENGTH_CAP[band] ? `\n- Keep it short for a young reader: the question plus all 4 choices together are at most ${LENGTH_CAP[band]} words${band === 'T0' ? ', and each choice is 1 to 4 words' : ''}.` : ''}
- "kind" is "stated" if the text says it, "inferred" if the reader has to work it out. "explain" is one short sentence pointing to the evidence.
${['T0', 'T1', 'T2', 'T3', 'T4'].includes(band) ? VOCAB_RULE : ''}

EXAMPLES:
${exampleFor(band)}`;

/** How to ask SAT-style formats on an unchanged real text. */
const FORCE_HINTS = {
  'details.cite-evidence': 'The prompt states a claim about the text; all 4 choices are exact quotations from it of similar length, and only one proves the claim.',
  // The one-sentence ladder at T0.
  'details.exact-match': 'Ask who, what or where from the one sentence; the answer is words from the sentence, word for word, and the wrong choices are NOT in the sentence.',
  'details.fuzzy-match': 'Ask who, what or where from the one sentence, but word the answer in OTHER words (a word that means the same, or the same idea put another way), not copied from the sentence; the wrong choices are not in the sentence either.',
  'details.distractors': 'Ask who, what or where from the one sentence; at least two wrong choices are ALSO taken from the sentence (another person, animal, thing or action in it, or a word close in meaning), so only reading carefully finds the right one.',
  'structure.text-structure': 'Ask what one named sentence (quote its opening words) or section does in the text as a whole, e.g. "It introduces a claim that the rest of the text supports". Choices are parallel "It ..." phrases.',
  'sentences.transitions': 'Quote a link word or phrase that opens or joins a sentence in the text (e.g. "However", "For this reason") and ask how it relates that sentence to the one before it; choices name relations (contrast, cause, example, addition, concession), worded in plain terms.',
  'pov.author-purpose': 'Ask for the main purpose of the excerpt as a whole; choices are parallel verb-led phrases ("to argue that ...", "to describe ...").',
  'pov.stated-vs-meant': 'Pick a line where the words and the meaning differ (irony, understatement, a polite remark that hides a criticism) and ask what the author or speaker really means or implies.',
  'pov.author-vs-others': 'Ask whose view a statement is (the author\'s, or someone the author describes), or how the author\'s view differs from a view the text reports.',
  'argument.claims-evidence': 'Ask which statement is the author\'s main claim, or which sentence the author offers as evidence or reasoning for a named claim.',
  'argument.evaluate': 'State the author\'s claim or hypothesis from the text; choices are hypothetical findings or facts, and only one would most directly support (or weaken) it. The text must make clear which.',
  'central.summary': 'Choices are one-sentence summaries of similar length; the right one covers the whole excerpt, wrong ones are too narrow, add opinions, or misstate it.',
  'central.theme': 'Ask what big idea about life the excerpt explores, shown through what happens in it; choices are parallel general statements.',
  'words.word-choice': 'Quote a word or phrase from the text and ask what it suggests or how it shapes the tone; or ask what the overall tone is.',
  // Younger bands (T0 to T4).
  'characters.who-feels': 'Ask how a named character feels, where a feeling word is stated or the feeling is plainly shown; choices are single feeling words.',
  'words.same-meaning': 'Quote one less common word from the text and ask which word means the same here; choices are simple single words.',
  'pov.said-vs-true': 'Use a line where a character says or thinks something; ask what the character said (or whether it was true), with the wrong choices being what really happened or what someone else said.',
  'words.non-literal': 'Quote a phrase that does not mean what its words say (an idiom, a simile, a figure of speech) and ask what it really means here; one wrong choice reads it word for word.',
  'words.context-clues': 'Quote a hard word and ask what it means, where the sentences around it give the clue; choices are short plain meanings.',
  'structure.story-parts': 'Ask about the beginning, the problem, or how it ends (or works out) in this part of the story.',
  'pov.fact-opinion': 'Quote or restate one statement and ask whether it is a fact (can be checked) or an opinion (what someone thinks or feels), or ask which choice is an opinion.',
  'compare.two-texts': 'Ask what both texts say about the shared topic, or how they differ; the answer needs both texts.',
  'central.central-message': 'Ask what lesson the story teaches; choices are short parallel lessons, only one shown by what happens.',
  'central.main-idea': 'Ask what the passage (or one named paragraph) is mostly about; wrong choices are one detail, too broad, or not in it.',
  'details.across-paragraphs': 'Ask a question whose answer needs details from two different paragraphs put together.',
  'structure.paragraph-roles': 'Name a paragraph by its opening words and ask what it does in the passage (begins the story, gives an example, tells what happened next, explains why).',
  'central.retell': 'Ask which choice tells what happens in the passage in the right order, in short.',
  'characters.sequence': 'Ask what happened first, next or last, or what happened just before or after a named event.',
  'infer.predict': 'Ask what will most likely happen next, where clues in the text point to one answer.',
  'sentences.who-or-what': 'Quote a sentence with he, she, it or they and ask who or what that word means.',
};
const hintFor = (id) => FORCE_HINTS[id.split('@')[0]];

function writerPrompt(p, force) {
  if (p.pair) return pairWriterPrompt(p);
  if (force?.length) return forcedWriterPrompt(p, force);
  const skills = NODES.filter((n) => n.band === p.band && !NO_WRITER_STRANDS.includes(n.strand)).map((n) => `- ${n.id}: ${n.name}. ${n.description}`).join('\n');
  return `Real text (public domain, ${p.title} by ${p.author}) for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}). Sentence ids are in brackets.

TEXT:
${textOf(p)}

1. SCREEN: is this passage appropriate for readers aged ${AGE[p.band]}? Check violence and how graphic it is, slurs and racial or ethnic depictions, romance, and how frightening it is. Old-fashioned but harmless wording is fine.

2. SKILLS: from the list below, pick up to 3 skills this passage clearly supports as the TARGET of one good question, each with the sentence ids that hold the evidence. Only pick a skill if a natural, fair question exists. For example: a feeling stated outright; a feeling shown only by actions; a character's claim that differs from what is true; a clear main idea; cause and effect; an idiom or phrase that doesn't mean what it says; a first-person narrator; a fact versus an opinion; an argument with evidence.
${skills}

3. QUESTIONS: one per skill.
${QUESTION_RULES(p.band)}

Reply with JSON only:
{"screen":{"ok":true,"issues":[]},"skills":[{"skill":"<full id>","evidence":["s1"],"why":"..."}],"questions":[{"skill":"<full id>","prompt":"...","answer":"...","lures":[["text","type"],["text","type"],["text","type"]],"evidence":["s1"],"kind":"stated","explain":"..."}]}`;
}

/** A writer call aimed at named skills, for nodes the free choice rarely picks. */
function forcedWriterPrompt(p, force) {
  const skills = force.map((id) => NODES.find((n) => n.id === id)).filter(Boolean).map((n) => `- ${n.id}: ${n.name}. ${n.description} HOW: ${hintFor(n.id) ?? ''}`).join('\n');
  return `Real text (public domain, ${p.title} by ${p.author}) for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}). Sentence ids are in brackets.

TEXT:
${textOf(p)}

1. SCREEN: is this passage appropriate for readers aged ${AGE[p.band]}? Check violence and how graphic it is, slurs and racial or ethnic depictions, romance, and how frightening it is. Old-fashioned but harmless wording is fine.

2. SKILLS: write questions ONLY on the target skills below, at most one per skill and at most 3 in all. Skip any target this passage does not clearly support with a natural, fair SAT-style question; returning fewer questions, or none, is fine. Give the sentence ids that hold the evidence.
${skills}

3. QUESTIONS: one per chosen skill.
${QUESTION_RULES(p.band)}

Reply with JSON only:
{"screen":{"ok":true,"issues":[]},"skills":[{"skill":"<full id>","evidence":["s1"],"why":"..."}],"questions":[{"skill":"<full id>","prompt":"...","answer":"...","lures":[["text","type"],["text","type"],["text","type"]],"evidence":["s1"],"kind":"stated","explain":"..."}]}`;
}

/** What each compare.* node asks of a pair. */
const PAIR_HINTS = {
  'compare.two-texts': 'Ask what both texts tell about the shared topic, or one way they are different (for example, one is a made-up story and one gives facts; one says the animal does something the other does not). The answer must need both texts: a choice true of only one text is a wrong choice.',
  'compare.same-theme': 'Ask how the two texts show the same big idea or lesson in different ways (what happens in each, what each character learns), or what idea both share. Choices are parallel statements; wrong ones fit only one text, reverse a text, or name an idea neither shows.',
  'compare.across-genres': 'How the two kinds of text treat the same topic differently: what each includes, stresses or leaves out, and how its form (memoir, speech, essay, legal text, journal, novel) shapes that.',
  'compare.cross-text': 'SAT Cross-Text Connections: point to a claim in one text by where it is ("the claim in the last sentence of Text A", "Text B\'s main claim") without quoting or restating it, and ask how the author of the other text would most likely respond, based only on what that other excerpt says.',
  'compare.synthesis': 'SAT Rhetorical Synthesis: "A student wants to <goal: stress a difference / show a similarity / introduce Text B to a reader of Text A>, using both texts. Which choice most effectively does this?" Choices are single sentences a student might write; only one accurately uses both excerpts to meet the goal.',
};

function pairWriterPrompt(p) {
  const node = NODES.find((n) => n.id === p.node);
  return `Two real texts (public domain) for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}), paired for two-text questions${p.band >= 'T6' ? " like the SAT's Cross-Text Connections" : ''}. Why they pair: ${p.note ?? 'same topic'}. Sentence ids are in brackets (a- for Text A, b- for Text B).

${textOf(p)}

1. SCREEN: are both texts appropriate for readers aged ${AGE[p.band]}?

2. QUESTIONS: up to 3 questions on the skill ${node.id} (${node.name}: ${node.description}). ${PAIR_HINTS[node.id.split('@')[0]] ?? ''} Each needs both texts, and evidence ids come from both. Refer to the texts only as "Text A" and "Text B" (or "the author of Text A"): never name the authors or titles in the question or choices. Never quote either text in the question, and don't restate what a text says there: the reader must get it from the excerpts. No wrong choice may be the answer with Text A and Text B swapped. Ask about the specific wording, details and reasoning of these two excerpts, not about the authors' well-known views or the documents' reputations: a reader who knows both authors well but has not read these excerpts must not be able to pick the answer.
- Make each answer depend on WHICH text says what: the question or the choices name Text A and Text B (for example "Text A tells ..., while Text B ..."), so the answer would be wrong if the two texts traded places. A plain "what do both texts say" question with no text named in it fails our check.
- Keep the wording plain: short sentences and everyday words in the question and every choice (Flesch-Kincaid grade ${WORDING_FK[p.band]} or below), even when the texts are old-fashioned. No abstract nouns like "conspicuousness" or "reciprocity".
${QUESTION_RULES(p.band)}

Reply with JSON only:
{"screen":{"ok":true,"issues":[]},"questions":[{"skill":"${node.id}","prompt":"...","answer":"...","lures":[["text","type"],["text","type"],["text","type"]],"evidence":["a-s1","b-s2"],"kind":"inferred","explain":"..."}]}`;
}

const shuffleKey = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const choicesOf = (q) => [q.answer, ...q.lures.map((l) => l[0])].sort((a, b) => shuffleKey(a) - shuffleKey(b));

function reviewerPrompt(p, qs) {
  const passageText = numbered(p).flat().map((x) => x.text).join(' ');
  const blind = qs.map((q, i) => ({ n: i + 1, skill: q.skill, prompt: q.prompt, choices: choicesOf(q), wordSenseCandidates: wordSenseProblems(passageText, q) }));
  const senseRule = blind.some((q) => q.wordSenseCandidates.length) ? `WORD SENSE: For each question with wordSenseCandidates, check the senses against the actual passage, including old-fashioned uses. Could a choice rely on one sense while the text supports another? Could another choice be defensible under a different sense still plausible in this text? Judge every choice without assuming any is the key. Add "wordSense": [{"choice":"<exact choice>","supported":true or false}] for ALL four choices, and "wordSenseNote" naming any conflict and the two senses. supported is true only if that choice answers this question defensibly in context. If the text leaves two readings genuinely open, mark both supported. A common or literal meaning clearly ruled out by the passage is a valid wrong choice: do NOT mark it supported just because the word can mean that elsewhere. For example, "draw Bess and her doll in the cart" means pull the cart, not make a picture. The candidate list only requests a judgement; it is not evidence of an error.\n\n` : '';
  return `You review reading questions for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}) on a real public-domain text. Be strict about whether each question has exactly one defensible answer from the text. The text keeps its author's own wording; don't flag old-fashioned style unless it would confuse a reader this age.

TEXT:
${textOf(p)}

QUESTIONS (answer each yourself from the text alone; the key is not shown):
${JSON.stringify(blind, null, 1)}

${senseRule}${qs.some((q) => vocabPolicy(q.skill)) ? 'For word-meaning questions (words.*) also give: "contextDecides": true only if this passage decides the meaning, because the word is used in a less common, old-fashioned or idiomatic sense, or the passage clearly rules out a meaning a reader would otherwise pick; false if the right choice is simply the word\'s only or most common meaning. "commonLurePlausible": true if one wrong choice is the word\'s common or literal meaning and would look right to someone who has not read the text. "definitionConfirmed": true if the sentence itself confirms the right choice\'s meaning.\n\n' : ''}${qs.some((q) => String(q.skill).startsWith('conventions.')) ? 'For grammar and usage questions be stricter still: mark oneAnswer false if any second choice is acceptable in any common variety of standard English, or if the right choice depends on a style rule rather than grammar.\n\n' : ''}For each question give: the exact text of the choice you pick; the sentence ids that prove it; whether exactly one choice is defensible; whether the question and choices suit this age's reading level; whether it really tests the named skill; and for every choice you did NOT pick, whether it is obviously wrong to someone who has not read the text (absurd, off-topic, a joke, or clearly a different kind of answer).${ADVERSARIAL ? ' Also say, for every choice you did NOT pick, whether a reader who has the text but reads it carelessly could plausibly pick it (a tempting misreading).' : ''}

Reply with JSON only:
{"appropriate":true,"appropriateNote":"","questions":[{"n":1,"choice":"<exact choice>","evidence":["s1"],"oneAnswer":true,"levelOk":true,"skillOk":true,"lures":[{"choice":"<exact text>","obviousWithoutReading":false${ADVERSARIAL ? ',"temptingWithText":true' : ''}}],"note":""}]}`;
}

/** Names and titles that could let the no-passage check answer a pair question from reputation. */
const PAIR_BY_ID = new Map();
function maskNames(text, id) {
  const p = PAIR_BY_ID.get(id);
  if (!p) return text;
  let out = text;
  for (const [side, label] of [[p.pair.a, 'Text A'], [p.pair.b, 'Text B']]) {
    const names = [side.title, side.author, ...String(side.author ?? '').split(/[\s,.]+/).filter((w) => w.length > 3 && /^[A-Z]/.test(w))].filter(Boolean);
    for (const n of names.sort((x, y) => y.length - x.length)) out = out.split(n).join(label);
  }
  return out;
}

function noPassagePrompt(batch, reversed = false, basis = false) {
  return `Without any text to read, answer each multiple-choice question as best you can from general knowledge, and say how confident you are (0 to 1). Some can't be answered without the text; then guess and give low confidence.

${JSON.stringify(batch.map((b) => ({ id: b.id, prompt: maskNames(b.q.prompt, b.w.id), choices: (reversed ? [...choicesOf(b.q)].reverse() : choicesOf(b.q)).map((c) => maskNames(c, b.w.id)) })), null, 1)}

${basis ? 'Also give each answer\'s basis: "recall" if you recognise the passage or book it comes from and remember what it says, "knowledge" if general world knowledge or common sense decides it, "wording" if a clue in the question or choices gives it away, "guess" otherwise.\n\n' : ''}Reply with JSON only: {"answers":[{"id":"...","choice":"<exact choice>","confidence":0.3${basis ? ',"basis":"guess"' : ''}}]}`;
}

// ---------- code checks ----------

const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const { wordsOf } = await import(pathToFileURL(path.join(repo, 'scripts/mine/checks.mjs')).href);
function syllables(w) {
  w = w.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}
/** Question wording must read at or below the passage's band: FK of the question and choices. */
const WORDING_FK = { T0: 3, T1: 3.5, T2: 5, T3: 6, T4: 8, T5: 10.5, T6: 13, T7: 16 };
function wordingFk(q) {
  const parts = [q.prompt, q.answer, ...q.lures.map((l) => l[0])];
  const ws = parts.flatMap(wordsOf);
  const syl = ws.reduce((a, w) => a + syllables(w), 0);
  return 0.39 * (ws.length / parts.length) + 11.8 * (syl / Math.max(1, ws.length)) - 15.59;
}

/** A quotation of 4 or more words in the question that comes from the texts. */
function stemQuotes(p, prompt) {
  const text = same(numbered(p).flat().map((x) => x.text).join(' '));
  return [...(prompt ?? '').matchAll(/["“‘']([^"”’']{12,})["”’']/g)].some((m) => wordsOf(m[1]).length >= 4 && text.includes(same(m[1])));
}

function codeProblems(p, q) {
  const ids = new Set(numbered(p).flat().map((s) => s.id));
  const out = [];
  const node = NODES.find((n) => n.id === q.skill);
  if (!node || node.band !== p.band) out.push('skill not at this band');
  if (p.pair && node && node.id !== p.node) out.push(`pair question on ${node.id}, not ${p.node}`);
  if (p.pair && (q.lures ?? []).some((l) => same(l[0]) !== same(q.answer) && same(l[0]) === same(swapAB(q.answer)))) out.push('a wrong choice is the answer with Text A and Text B swapped');
  if (p.pair && stemQuotes(p, q.prompt)) out.push('the question quotes the texts');
  // The odd one out: only the key names Text A or B, or only the key doesn't.
  const names = (t) => /Text [AB]/.test(t ?? '');
  const lureNames = (q.lures ?? []).filter((l) => names(l[0])).length;
  if (p.pair && q.lures?.length && (names(q.answer) ? lureNames === 0 : lureNames === q.lures.length)) out.push('only the key differs in naming Text A or Text B');
  const choices = [q.answer, ...(q.lures ?? []).map((l) => l[0])];
  if (new Set(choices.map(same)).size !== choices.length) out.push('duplicate choices');
  const two = q.skill?.startsWith('infer.said-or-figured');
  if (!two && (q.lures ?? []).some((l) => !LURES[l[1]])) out.push('unknown wrong-choice type');
  if (!q.evidence?.length || q.evidence.some((e) => !ids.has(e))) out.push('evidence ids missing or unknown');
  if (!['stated', 'inferred', 'not-in-text'].includes(q.kind)) out.push('bad kind');
  if (wordingFk(q) > WORDING_FK[p.band]) out.push(`question wording above the band (${wordingFk(q).toFixed(1)})`);
  return out;
}

// ---------- one passage ----------

async function processPassage(p) {
  const file = workFile(p.id, p.band);
  let w = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { id: p.id, band: p.band };
  const save = () => fs.writeFileSync(file, JSON.stringify(w, null, 1));
  if (!w.writer) {
    // The writer picks the skills, so it runs on the band's default.
    const m = stage('writer', p.band, []);
    // Kept exactly as generated (raw skill tags too), with the graph version they refer to.
    w.writer = await claude(m, writerPrompt(p, w.force));
    w.vocabPolicy = VOCAB_POLICY;
    w.graphVersion = GRAPH_VERSION;
    w.models = { ...w.models, writer: m };
    save();
  }
  if (ADVERSARIAL && !p.pair && w.writer.screen?.ok && w.writer.questions?.length && !w.adv?.done) {
    await adversarialLures(p, w, save);
  }
  const qs = (w.writer.questions ?? []).slice(0, 3).map((q) => ({ ...q, skill: normSkill(q.skill, p.band) }));
  if (!w.writer.screen?.ok || !qs.length) {
    w.done = true;
    save();
    return w;
  }
  if (!w.review) {
    // One tier up when any question targets inference, argument, structure or purpose, or two texts.
    const m = stage('reviewer', p.band, qs.map((q) => q.skill));
    w.review = await claude(m, reviewerPrompt(p, qs));
    w.wordSensePolicy = WORD_SENSE_POLICY;
    w.models = { ...w.models, reviewer: m };
    save();
  }
  if (p.pair && !w.swap) {
    // A/B-swap check: the same questions on the excerpts swapped and relabelled. A fair
    // cross-text key depends on which text says what, so it should stop being the pick.
    const m = stage('reviewer', p.band, qs.map((q) => q.skill));
    w.swap = await claude(m, reviewerPrompt(swapped(p), qs));
    w.models = { ...w.models, swap: m };
    save();
  }
  w.done = true;
  save();
  return w;
}

/** A pair with its two excerpts swapped: what was Text B is shown as Text A. */
const swapped = (p) => ({ ...p, pair: { a: p.pair.b, b: p.pair.a } });
/** A choice with "Text A" and "Text B" exchanged. */
const swapAB = (t) => (t ?? '').replace(/Text ([AB])/g, (_, x) => `Text ${x === 'A' ? 'B' : 'A'}`);

// ---------- adversarial wrong choices ----------

/**
 * --adversarial: before review, a no-passage reader answers each question. Where it picks
 * the key, the writer sees its pick and reason and rewrites the wrong choices to be more
 * tempting without the text (question and answer unchanged). Up to ADV_ROUNDS rounds.
 * The writer's first version is kept under adv.original.
 */
const rotate = (xs, k) => xs.map((_, i) => xs[(i + k) % xs.length]);

function advCheckPrompt(qs) {
  return `Without any text to read, answer each multiple-choice question as best you can, and say in one short sentence what made you pick it. Also give its basis: "recall" if you recognise this passage or book and remember what it says, "knowledge" if general world knowledge or common sense decides it, "wording" if a clue in the question or choices gives it away, "guess" otherwise.

${JSON.stringify(qs.map((q, n) => ({ n: n + 1, prompt: q.prompt, choices: rotate(choicesOf(q), 1) })), null, 1)}

Reply with JSON only: {"answers":[{"n":1,"choice":"<exact choice>","confidence":0.3,"basis":"guess","why":"..."}]}`;
}

function advRewritePrompt(p, items) {
  return `Real text (public domain, ${p.title} by ${p.author}) for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}). Sentence ids are in brackets.

TEXT:
${textOf(p)}

A reader who could NOT see the text still picked the right answer to each question below, for the reason given. Rewrite the 3 wrong choices of each question so that someone without the text would find at least one of them as likely as the answer, while each stays clearly wrong once you read the cited sentences. Remove the clue the reader used: match the answer's length, grammar, specificity, tone and how reasonable it sounds; give wrong choices the same kind of general appeal the answer has; if the answer is the only "sensible" or balanced view, make the wrong choices sensible and balanced too, but contradicted or unsupported by this excerpt. Do not change the question or the answer. Each wrong choice keeps a type from: ${Object.entries(LURES).filter(([k]) => !k.startsWith('thinks-')).map(([k, v]) => `${k} (${v})`).join('; ')}.

${JSON.stringify(items.map(({ n, q, a }) => ({ n, prompt: q.prompt, answer: q.answer, wrong: q.lures, evidence: q.evidence, picked: a.choice, why: a.why })), null, 1)}

Reply with JSON only: {"questions":[{"n":1,"lures":[["text","type"],["text","type"],["text","type"]]}]}`;
}

/**
 * --adv-select: over-generate and select. The writer adds 6 more wrong choices per question;
 * a no-passage reader scores all 10 options; the 3 wrong choices it finds most likely to be
 * right are kept. The reviewer then checks, with the text, that only the key is defensible.
 */
const FAMILIES = ['true-irrelevant', 'scope', 'half-right', 'reversed'];

function advCandidatesPrompt(p, qs) {
  return `Real text (public domain, ${p.title} by ${p.author}) for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}). Sentence ids are in brackets.

TEXT:
${textOf(p)}

For each question below, write 6 MORE wrong choices, at least 4 of them from these families, all built from this passage's own content so they sound as reasonable as the answer without the text: true-irrelevant, scope, half-right, reversed (defined below). Each must be clearly wrong, or not supported, once you read this excerpt, yet as reasonable-sounding as the answer to someone who has not read it: match the answer's length, grammar, specificity and tone; prefer statements that are true of the book or author elsewhere, or that sound like sensible, balanced readings, but that this excerpt contradicts or does not support. No two wrong choices may say the same thing, and none may be a fair paraphrase of the answer. Types: ${Object.entries(LURES).filter(([k]) => !k.startsWith('thinks-')).map(([k, v]) => `${k} (${v})`).join('; ')}.

${JSON.stringify(qs.map((q, i) => ({ n: i + 1, prompt: q.prompt, answer: q.answer, wrong: q.lures.map((l) => l[0]), evidence: q.evidence })), null, 1)}

Reply with JSON only: {"questions":[{"n":1,"more":[["text","type"],["text","type"],["text","type"],["text","type"],["text","type"],["text","type"]]}]}`;
}

function advRankPrompt(sets) {
  return `Without any text to read, for each multiple-choice question below give, for every option, the probability (0 to 1, summing to 1) that it is the right answer. Use whatever you can: wording, general knowledge, what sounds most reasonable.

${JSON.stringify(sets.map((x) => ({ n: x.n, prompt: x.prompt, options: x.options })), null, 1)}

Reply with JSON only: {"questions":[{"n":1,"probs":[0.1,0.1]}]}`;
}

async function selectLures(p, w, save) {
  w.adv ??= { mode: 'select', original: structuredClone(w.writer.questions), rounds: [] };
  const qs = w.writer.questions.slice(0, 3);
  const skills = qs.map((q) => normSkill(q.skill, p.band));
  if (!w.adv.candidates) {
    w.adv.candidates = await claude(stage('writer', p.band, []), advCandidatesPrompt(p, qs));
    save();
  }
  if (!w.adv.rank) {
    const sets = qs.map((q, i) => {
      const more = (w.adv.candidates.questions ?? []).find((x) => x.n === i + 1)?.more ?? [];
      const pool = [[q.answer, 'key'], ...q.lures, ...more.filter((l) => Array.isArray(l) && l[0] && same(l[0]) !== same(q.answer))];
      const options = pool.map((l) => l[0]).sort((a, b) => shuffleKey(a) - shuffleKey(b));
      return { n: i + 1, prompt: q.prompt, options, pool };
    });
    const r = await claude(stage('blind', p.band, skills), advRankPrompt(sets));
    w.adv.rank = sets.map((x) => ({ n: x.n, options: x.options, probs: (r.questions ?? []).find((y) => y.n === x.n)?.probs ?? [] }));
    for (const x of sets) {
      const probs = w.adv.rank.find((y) => y.n === x.n).probs;
      if (probs.length !== x.options.length) continue;
      const score = new Map(x.options.map((o, k) => [same(o), probs[k]]));
      const wrong = x.pool.slice(1).sort((a, b) => (score.get(same(b[0])) ?? 0) - (score.get(same(a[0])) ?? 0));
      // At least 2 of the 3 kept from the SAT-style families, then the best of the rest.
      const keep = [];
      const add = (l) => !keep.some((k) => same(k[0]) === same(l[0])) && keep.length < 3 && keep.push(l);
      for (const l of wrong.filter((l) => FAMILIES.includes(l[1])).slice(0, 2)) add(l);
      for (const l of wrong) add(l);
      if (keep.length === 3) w.writer.questions[x.n - 1] = { ...w.writer.questions[x.n - 1], lures: keep };
    }
    save();
  }
  w.adv.done = true;
  save();
}

async function adversarialLures(p, w, save) {
  if (flag('--adv-select')) return selectLures(p, w, save);
  w.adv ??= { original: structuredClone(w.writer.questions), rounds: [] };
  const qs = () => w.writer.questions.slice(0, 3);
  while (w.adv.rounds.length <= ADV_ROUNDS) {
    const round = w.adv.rounds.length;
    const skills = qs().map((q) => normSkill(q.skill, p.band));
    const check = await claude(stage('blind', p.band, skills), advCheckPrompt(qs()));
    // Only clues a student could use: a pick from recall of a famous text isn't fixed by rewording.
    const picked = qs()
      .map((q, i) => ({ n: i + 1, i, q, a: (check.answers ?? []).find((x) => x.n === i + 1) }))
      .filter((x) => x.a && same(x.a.choice) === same(x.q.answer) && x.a.basis !== 'recall');
    const entry = { checks: (check.answers ?? []).map((a) => ({ n: a.n, choice: a.choice, confidence: a.confidence, basis: a.basis, why: a.why, key: same(a.choice) === same(qs()[a.n - 1]?.answer) })) };
    w.adv.rounds.push(entry);
    save();
    if (!picked.length || round >= ADV_ROUNDS) break;
    const r = await claude(stage('writer', p.band, []), advRewritePrompt(p, picked));
    entry.rewrote = [];
    for (const x of r.questions ?? []) {
      const it = picked.find((y) => y.n === x.n);
      if (!it || !Array.isArray(x.lures) || x.lures.length !== 3) continue;
      w.writer.questions[it.i] = { ...w.writer.questions[it.i], lures: x.lures };
      entry.rewrote.push(x.n);
    }
    save();
    // The final no-passage samples measure the result; no extra check round.
    if (round + 1 >= ADV_ROUNDS) break;
  }
  w.adv.done = true;
  save();
}

async function noPassageChecks(works) {
  const pending = [];
  for (const w of works) {
    // Pairs get the A/B-swap check instead.
    if (!w.review || w.id.startsWith('pair-')) continue;
    // Adversarial runs get a second sample with the choices in reverse order (an accuracy gate).
    const samples = w.adv ? ['noPassage', 'noPassage2'] : ['noPassage'];
    for (const key of samples) {
      if (w[key]) continue;
      (w.writer.questions ?? []).slice(0, 3).forEach((q, i) => pending.push({ w, key, id: `${w.id}#${i}`, q: { ...q, skill: normSkill(q.skill, w.band) } }));
    }
  }
  // Batch questions that share a model and effort.
  const groups = new Map();
  for (const b of pending) {
    // The second sample is Haiku: it remembers famous texts less, so it checks a "recall" excuse.
    // On Codex the second sample is the same model at low effort.
    const m0 = stage('blind', b.w.band, [b.q.skill]);
    const m = b.key !== 'noPassage2' ? m0 : m0.engine === 'codex' ? { ...m0, effort: 'low' } : { ...m0, model: 'haiku' };
    const key = `${m.model}/${m.effort}/${b.key}`;
    groups.set(key, [...(groups.get(key) ?? []), { ...b, m }]);
  }
  const batches = [];
  for (const g of groups.values()) for (let i = 0; i < g.length; i += 12) batches.push(g.slice(i, i + 12));
  await Promise.all(batches.map(async (batch) => {
    let r;
    try {
      r = await claude(batch[0].m, noPassagePrompt(batch, batch[0].key === 'noPassage2', !!batch[0].w.adv));
    } catch (e) {
      console.log(`  no-passage batch: ${String(e.message).slice(0, 100)}`);
      return;
    }
    for (const b of batch) {
      const a = (r.answers ?? []).find((x) => x.id === b.id);
      b.w[b.key] ??= [];
      b.w[b.key].push({ id: b.id, choice: a?.choice, confidence: a?.confidence ?? 0, ...(a?.basis ? { basis: a.basis } : {}), model: b.m });
    }
    for (const w of new Set(batch.map((b) => b.w))) fs.writeFileSync(workFile(w.id, w.band), JSON.stringify(w, null, 1));
  }));
}

// ---------- verdicts and collection ----------

/** How adversarial items fared on the no-passage samples, for the run log. */
const guessStats = { missed: 0, 'second-missed': 0, 'both-picked-not-blatant': 0, failed: 0, missing: 0 };

/** Every gate for every question of a passage. */
function verdicts(p, w) {
  // A malformed question (no wrong choices) still gets verdicts; the choices gate fails it.
  const qs = (w.writer?.questions ?? []).slice(0, 3).map((q) => ({ ...q, prompt: q.prompt ?? '', answer: q.answer ?? '', lures: Array.isArray(q.lures) ? q.lures : [], skill: normSkill(q.skill, p.band) }));
  return qs.map((q, i) => {
    const gates = {};
    let guess;
    let noPassageKey;
    const problems = [];
    // The content screen (scripts/mine/screen.mjs) overrides the writer's and reviewer's verdicts.
    gates.screen = !!w.writer.screen?.ok && w.review?.appropriate !== false && !SCREENED_OUT[p.id];
    if (SCREENED_OUT[p.id]) problems.push(`content screen: ${SCREENED_OUT[p.id].reason}`);
    if (!gates.screen) problems.push(`screen: ${[...(w.writer.screen?.issues ?? []), w.review?.appropriateNote].filter(Boolean).join('; ') || 'not appropriate'}`);
    const code = codeProblems(p, q);
    gates.code = code.length === 0;
    problems.push(...code);
    const choice = choiceProblems(q);
    gates.choices = choice.length === 0;
    problems.push(...choice);
    const give = giveawayProblems(numbered(p).flat().map((x) => x.text).join(' '), q);
    gates.giveaway = give.length === 0;
    problems.push(...give);
    const len = lengthProblems(p.band, q);
    gates.length = len.length === 0;
    problems.push(...len);
    const r = (w.review?.questions ?? []).find((x) => x.n === i + 1);
    if (w.wordSensePolicy >= WORD_SENSE_POLICY || r?.wordSense !== undefined) {
      const candidates = wordSenseProblems(numbered(p).flat().map((x) => x.text).join(' '), q);
      const sense = candidates.length ? wordSenseReviewProblems(q, r) : [];
      gates.wordSense = sense.length === 0;
      problems.push(...sense);
      if (sense.length && r?.wordSenseNote) problems.push(`word sense note: ${r.wordSenseNote}`);
    }
    gates.blind = !!r && same(r.choice) === same(q.answer);
    if (!gates.blind) problems.push(`blind answer: picked "${r?.choice}", key "${q.answer}"`);
    gates.oneAnswer = !!r?.oneAnswer;
    gates.level = !!r?.levelOk;
    gates.skill = !!r?.skillOk;
    gates.evidence = !!r && (r.evidence ?? []).some((e) => (q.evidence ?? []).includes(e));
    if (!gates.oneAnswer) problems.push('reviewer: more than one defensible answer');
    if (!gates.level) problems.push('reviewer: wording too hard for the age');
    if (!gates.skill) problems.push('reviewer: does not test the named skill');
    if (!gates.evidence) problems.push('evidence does not match the reviewer\'s');
    // Reviews from before the lure check have no lure verdicts; they pass this gate.
    const obvious = (r?.lures ?? []).filter((l) => l?.obviousWithoutReading);
    gates.lures = obvious.length === 0;
    if (!gates.lures) problems.push(`wrong choices obvious without reading: ${obvious.map((l) => `"${l.choice}"`).join(', ')}`);
    if (p.pair) {
      // Pairs: the key must stop being right once the excerpts swap places: the swapped
      // reviewer picks another choice, or finds no defensible answer (it may still name the
      // key as the least wrong).
      const s = (w.swap?.questions ?? []).find((x) => x.n === i + 1);
      gates.swap = !!s && (same(s.choice) !== same(q.answer) || s.oneAnswer === false);
      if (!gates.swap) problems.push(s ? 'key still picked with Text A and Text B swapped' : 'no A/B-swap check yet');
      // Adversarial runs: at least 2 of the 3 wrong choices must tempt a careless reader of the texts.
      if ((r?.lures ?? []).some((l) => l && 'temptingWithText' in l)) {
        const tempting = r.lures.filter((l) => l?.temptingWithText).length;
        gates.tempting = tempting >= 2;
        if (!gates.tempting) problems.push(`only ${tempting} of 3 wrong choices tempting with the text`);
      }
    } else {
      const np = (w.noPassage ?? []).find((x) => x.id === `${w.id}#${i}`);
      const np2 = (w.noPassage2 ?? []).find((x) => x.id === `${w.id}#${i}`);
      // Kept as a statistic whatever gate applies: did the no-passage check pick the key?
      noPassageKey = np ? same(np.choice) === same(q.answer) : undefined;
      if (w.vocabPolicy >= 1 && vocabPolicy(q.skill)) {
        // Word-meaning skills at T0-T4 pass on passage dependence instead (README.md,
        // "Vocabulary gate"). Runs from before the rule keep the old gate.
        const vocab = vocabProblems(p.band, q, r);
        gates.vocab = vocab.length === 0;
        problems.push(...vocab);
      } else if (w.adv) {
        // A strong model reconstructs most SAT-level keys from the stem and choices, which a student
        // can't, so this gate only catches blatant giveaways: both samples (two orders, the second on
        // Haiku) pick the key with confidence 0.8 or more, and one of them names a wording clue.
        // The strict two-model result is kept on the item (guess) for later calibration.
        const k1 = same(np?.choice) === same(q.answer);
        const k2 = same(np2?.choice) === same(q.answer);
        const sure = (x) => (x?.confidence ?? 0) >= 0.8;
        const blatant = k1 && k2 && sure(np) && sure(np2) && (np.basis === 'wording' || np2.basis === 'wording');
        gates.needsPassage = !!np && !!np2 && !blatant;
        guess = { sonnet: { key: k1, confidence: np?.confidence, basis: np?.basis }, haiku: { key: k2, confidence: np2?.confidence, basis: np2?.basis }, strictFail: k1 && k2 };
        guessStats[!np || !np2 ? 'missing' : !k1 ? 'missed' : !k2 ? 'second-missed' : blatant ? 'failed' : 'both-picked-not-blatant']++;
        // With the text in hand, at least 2 of the 3 wrong choices must be tempting misreadings.
        const tempting = (r?.lures ?? []).filter((l) => l?.temptingWithText).length;
        gates.tempting = tempting >= 2;
        if (!gates.tempting) problems.push(`only ${tempting} of 3 wrong choices tempting with the text`);
      } else {
        // Runs from before the accuracy gate keep the confidence rule until they are rerun.
        gates.needsPassage = !np || !(same(np.choice) === same(q.answer) && np.confidence >= 0.6);
      }
      if (gates.needsPassage === false) problems.push('answerable without the passage');
    }
    if (r?.note) problems.push(`note: ${r.note}`);
    return { q, gates, passed: Object.values(gates).every(Boolean), problems, guess, noPassageKey };
  });
}

function collect() {
  const mapProblems = validateMap(NODE_MAP, validNode);
  if (mapProblems.length) {
    console.error(`scripts/mine/node-map.json doesn't match the graph:\n  ${mapProblems.join('\n  ')}`);
    process.exit(1);
  }
  const items = [];
  const gateCounts = {};
  let screened = 0;
  let passages = 0;
  const pairs = loadPairs();
  for (const p of [...BANDS.flatMap((b) => ALL[b]), ...pairs]) {
      const file = workFile(p.id, p.band);
      if (!fs.existsSync(file)) continue;
      const cur = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!cur.done) continue;
      passages++;
      if (!cur.writer?.screen?.ok) screened++;
      // Earlier runs (before a --redo-failed) keep the items that passed them.
      const runs = [...(cur.previous ?? []).map((r, k) => ({ ...r, id: cur.id, band: cur.band, run: k + 1, onlyPassed: true })), { ...cur, run: 0 }];
      for (const w of runs) verdicts(p, w).forEach((v, i) => {
        if (w.onlyPassed && !v.passed) return;
        // Map the raw tag onto the current graph (renames, splits, removals).
        // Don't reapply the v1 -> v2 splits to v2 runs after a later graph bump.
        const mapped = mapTarget(v.q.skill, nodeMapForVersion(NODE_MAP, w.graphVersion), validNode, w.retag?.[i]?.target);
        if (!['same', 'renamed', 'retagged'].includes(mapped.status)) {
          v.passed = false;
          v.problems.push(mapped.problem);
        }
        v.q = { ...v.q, rawSkill: v.q.skill, skill: mapped.target };
        for (const [k, ok] of Object.entries(v.gates)) {
          gateCounts[k] ??= { pass: 0, total: 0 };
          gateCounts[k].total++;
          if (ok) gateCounts[k].pass++;
        }
        items.push({
          id: w.run ? `${p.id}-r${w.run}-q${i + 1}` : `${p.id}-q${i + 1}`,
          passageId: p.id,
          band: p.band,
          target: v.q.skill,
          rawTarget: v.q.rawSkill,
          graphVersion: w.graphVersion ?? 1,
          prompt: v.q.prompt,
          answer: v.q.answer,
          lures: v.q.lures,
          evidence: v.q.evidence,
          kind: v.q.kind,
          explain: v.q.explain,
          passed: v.passed,
          gates: v.gates,
          problems: v.problems,
          noPassageKey: v.noPassageKey,
          ...(v.guess ? { guess: v.guess } : {}),
          // An earlier run (under previous) not written by the adversarial writer (see below).
          ...(w.run && !w.adv ? { oldRun: true } : {}),
        });
      });
  }
  // T6 and T7: items that passed in earlier runs not written by the adversarial (SAT
  // wrong-choice) writer are retired, except on a skill where the new runs have fewer
  // than RETIRE_KEEP_BELOW passed items yet; there they stay until new ones arrive.
  const RETIRE_KEEP_BELOW = 8;
  const fresh = new Map();
  for (const i of items) if (i.passed && !i.oldRun && (i.band === 'T6' || i.band === 'T7')) fresh.set(i.target, (fresh.get(i.target) ?? 0) + 1);
  const retired = {};
  for (const i of items) {
    if (!i.passed || !i.oldRun || (i.band !== 'T6' && i.band !== 'T7')) continue;
    const r = (retired[i.target] ??= { retired: 0, kept: 0, newPassed: fresh.get(i.target) ?? 0 });
    if (r.newPassed >= RETIRE_KEEP_BELOW) {
      i.passed = false;
      i.problems.push('retired: an earlier run without the SAT wrong-choice writer');
      r.retired++;
    } else r.kept++;
  }
  if (Object.keys(retired).length) {
    const sum = (k) => Object.values(retired).reduce((a, r) => a + r[k], 0);
    console.log(`  T6/T7 earlier non-adversarial runs: ${sum('retired')} passed items retired, ${sum('kept')} kept on skills with under ${RETIRE_KEEP_BELOW} new`);
    for (const [id, r] of Object.entries(retired).sort()) console.log(`    ${id}: new ${r.newPassed}, retired ${r.retired}, kept ${r.kept}`);
  }
  // Hand-checked fixes last (scripts/mine/overrides.mjs); patched questions go through the code gates again.
  const overridesFile = path.join(MINED, 'overrides.json');
  if (fs.existsSync(overridesFile)) {
    const pairById = new Map(pairs.map((x) => [x.id, x]));
    const counts = applyOverrides(items, JSON.parse(fs.readFileSync(overridesFile, 'utf8')), (item) => {
      const p = BY_ID.get(item.passageId) ?? pairById.get(item.passageId);
      const q = { skill: item.target, prompt: item.prompt, answer: item.answer, lures: item.lures, evidence: item.evidence, kind: item.kind };
      if (!p) return ['passage not found'];
      if (!validNode(item.target)) return [`unknown skill ${item.target}`];
      return [...codeProblems(p, q), ...choiceProblems(q), ...giveawayProblems(numbered(p).flat().map((x) => x.text).join(' '), q), ...lengthProblems(p.band, q)];
    });
    console.log(`  overrides: ${counts.applied} applied (${counts.failedRecheck} failed the gates after), ${counts.dropped} dropped, ${counts.stale} stale, ${counts.missing} not found`);
  }
  fs.writeFileSync(path.join(MINED, 'items.json'), JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 1) + '\n');
  const passed = items.filter((i) => i.passed);
  // What the app loads: passed items and only the passages they use.
  const used = new Set(passed.map((i) => i.passageId));
  const entry = (p) => ({ id: p.id, band: p.band, book: p.book, title: p.title, author: p.author, chapter: p.chapter, sourceUrl: p.sourceUrl, paragraphs: p.paragraphs, words: p.words, fk: p.fk, edits: p.edits });
  const bankPassages = [
    ...BANDS.flatMap((b) => ALL[b].filter((p) => used.has(p.id))).map(entry),
    // A pair: two titled texts, each trimmed to whole sentences.
    ...pairs.filter((p) => used.has(p.id)).map((p) => ({ id: p.id, band: p.band, title: p.title, author: p.author, words: p.pair.a.words + p.pair.b.words, texts: [entry(p.pair.a), entry(p.pair.b)] })),
  ];
  const strip = ({ gates, problems, passed: _, rawTarget, graphVersion, noPassageKey, guess, oldRun, ...rest }) => rest;
  writeSources(bankPassages);
  fs.writeFileSync(path.join(MINED, 'bank.json'), JSON.stringify({ passages: bankPassages, items: passed.map(strip) }) + '\n');
  console.log(`${passages} passages done (${screened} screened out), ${items.length} questions, ${passed.length} passed`);
  if (Object.values(guessStats).some(Boolean)) console.log('  adversarial no-passage samples:', JSON.stringify(guessStats));
  for (const [k, v] of Object.entries(gateCounts)) console.log(`  gate ${k}: ${v.pass}/${v.total}`);
  const byNode = {};
  for (const i of passed) byNode[i.target] = (byNode[i.target] ?? 0) + 1;
  console.log('  passed by node:', JSON.stringify(byNode));
  return items;
}

/** The generated list of mined passages in SOURCES.md, between markers. */
function writeSources(passages) {
  const file = path.join(repo, 'SOURCES.md');
  const start = '<!-- mined passages: generated by scripts/mine/llm.mjs -->';
  const end = '<!-- end mined passages -->';
  const rows = passages.flatMap((p) => p.texts ?? [p]).map((p) => `| \`${p.id}\` | ${p.band} | *${p.title}*, ${p.author} | ${(p.chapter ?? '').replace(/\|/g, '/')} | [Project Gutenberg](${p.sourceUrl}) | ${p.edits?.length ? p.edits.join('; ') : 'none'} |`);
  const section = [start, '', '## Real-text passages (mined)', '', 'Passages in the author\'s own words, cut from the books in `corpus/` by `scripts/mine/mine.mjs`. Questions on them are generated and reviewed (see docs/coverage.md); the passages are not changed except for the light edits listed. All public domain in the USA.', '', '| Passage | Band | Book | Chapter | Edition | Light edits |', '| --- | --- | --- | --- | --- | --- |', ...rows, '', end].join('\n');
  let text = fs.readFileSync(file, 'utf8');
  text = text.includes(start) ? text.slice(0, text.indexOf(start)) + section + text.slice(text.indexOf(end) + end.length) : `${text.trimEnd()}\n\n${section}\n`;
  fs.writeFileSync(file, text);
}

// ---------- retagging after a graph change ----------

function retagPrompt(p, q, choices) {
  const nodes = NODES.filter((n) => choices.includes(n.id)).map((n) => `- ${n.id}: ${n.name}. ${n.description}`).join('\n');
  return `A reading question on a real text needs its main skill chosen from a revised list. Don't change the question.

TEXT:
${textOf(p)}

QUESTION: ${q.prompt}
ANSWER: ${q.answer}

Which ONE of these skills does the question mainly test? If none fits, reply with null.
${nodes}

Reply with JSON only: {"skill":"<id or null>"}`;
}

async function retag(onlyUnmapped) {
  const jobs = [];
  for (const band of BANDS)
    for (const p of ALL[band]) {
      const file = workFile(p.id, p.band);
      if (!fs.existsSync(file)) continue;
      const w = JSON.parse(fs.readFileSync(file, 'utf8'));
      (w.writer?.questions ?? []).slice(0, 3).forEach((q, i) => {
        if (!needsRetag(q.skill, NODE_MAP, w.retag?.[i], onlyUnmapped)) return;
        const to = NODE_MAP[q.skill];
        const choices = Array.isArray(to) ? to : NODES.filter((n) => n.band === p.band).map((n) => n.id);
        jobs.push({ p, file, i, q, choices });
      });
    }
  console.log(`${jobs.length} questions to retag`);
  await Promise.all(
    jobs.map(async (j) => {
      // Cheap call: haiku at low effort, sonnet for the harder strands.
      const m = pick('blind', 'T0', j.choices.slice(0, 1), OVERRIDES);
      try {
        const r = await claude(m, retagPrompt(j.p, j.q, j.choices));
        const w = JSON.parse(fs.readFileSync(j.file, 'utf8'));
        w.retag = { ...w.retag, [j.i]: { from: j.q.skill, target: r.skill && j.choices.includes(r.skill) ? r.skill : null, model: m, graphVersion: GRAPH_VERSION } };
        fs.writeFileSync(j.file, JSON.stringify(w, null, 1));
      } catch (e) {
        console.log(`  ${j.p.id} q${j.i + 1}: ${String(e.message).slice(0, 100)}`);
      }
    }),
  );
}

// ---------- selection and main ----------

function spread(xs, n) {
  if (xs.length <= n) return xs;
  const step = xs.length / n;
  return Array.from({ length: n }, (_, i) => xs[Math.floor(i * step)]);
}

function selection() {
  if (flag('--pairs')) return loadPairs();
  // --ids a,b,c: exactly these passages. --easy-t2: the easy-end T2 passages (easy extras,
  // and mined T2 passages at or below the retold fables' median reading level).
  if (opt('--ids')) return opt('--ids').split(',').map((id) => BY_ID.get(id)).filter(Boolean);
  if (flag('--easy-t2')) return ALL.T2.filter((p) => p.easyExtra || p.fk <= 2.77);
  if (flag('--pilot')) {
    const per = { T0: 8, T1: 8, T2: 8, T3: 8 };
    return Object.entries(per).flatMap(([b, n]) => spread(ALL[b], n));
  }
  const bands = opt('--bands', '').split(',').filter(Boolean);
  const limit = Number(opt('--limit', 1e9));
  const books = opt('--books') ? new RegExp(opt('--books'), 'i') : null;
  return bands.flatMap((b) => {
    const pool = ALL[b].filter((p) => !books || books.test(p.title));
    return spread(pool, Math.min(limit, pool.length));
  });
}

if (flag('--collect')) {
  collect();
} else if (flag('--redo-failed')) {
  // Rerun writer, reviewer and no-passage check for passages with a failed item
  // (on the named gates, or any gate). Items that passed in the old run are kept.
  const gates = opt('--gates', '').split(',').filter(Boolean);
  const pool = selection();
  let n = 0;
  for (const p of pool) {
    const file = workFile(p.id, p.band);
    if (!fs.existsSync(file)) continue;
    const w = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!w.done || !w.writer?.screen?.ok) continue;
    const failed = verdicts(p, w).some((v) => !v.passed && Object.entries(v.gates).some(([g, ok]) => !ok && (!gates.length || gates.includes(g))));
    if (!failed) continue;
    const { id: _i, band: _b, done: _d, force: _f, previous = [], ...run } = w;
    fs.writeFileSync(file, JSON.stringify({ id: w.id, band: w.band, previous: [...previous, run] }, null, 1));
    n++;
  }
  console.log(`${n} passages to redo`);
  args.push('--run');
} else if (flag('--rerun')) {
  // --rerun-tag names a rerun, so a later one with a new tag can rerun the same passages again.
  const RERUN_TAG = opt('--rerun-tag', 'rerun');
  // --keep-tags: earlier reruns already on the current writer, left as they are.
  const KEEP_TAGS = opt('--keep-tags', '').split(',').filter(Boolean);
  let n = 0;
  for (const p of selection()) {
    const file = workFile(p.id, p.band);
    if (!fs.existsSync(file)) continue;
    const w = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!w.done || w.rerun === RERUN_TAG || KEEP_TAGS.includes(w.rerun)) continue; // not finished, already rerun, or kept
    const { id: _i, band: _b, done: _d, force: _f, previous = [], ...run } = w;
    fs.writeFileSync(file, JSON.stringify({ id: p.id, band: p.band, rerun: RERUN_TAG, previous: run.writer ? [...previous, run] : previous }, null, 1));
    n++;
  }
  console.log(`${n} passages queued to rerun`);
} else if (opt('--force-skill')) {
  // Aim the writer at named skills the free choice rarely picks. The current run moves under
  // previous (its passed items stay); the forced list is stored so an interrupted run resumes.
  const force = opt('--force-skill').split(',');
  const unknown = force.filter((id) => !validNode(id));
  if (unknown.length) {
    console.error(`unknown nodes: ${unknown.join(', ')}`);
    process.exit(1);
  }
  let n = 0;
  for (const p of selection()) {
    const own = force.filter((id) => id.endsWith(`@${p.band}`));
    if (!own.length) continue;
    const file = workFile(p.id, p.band);
    const w = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { id: p.id, band: p.band };
    if (w.force && (!w.done || w.force.join() === own.join())) continue; // queued, or already run, for these skills
    if (w.done && !w.writer?.screen?.ok) continue; // screened out
    const { id: _i, band: _b, done: _d, force: _f, previous = [], ...run } = w;
    const prev = run.writer ? [...previous, run] : previous;
    fs.writeFileSync(file, JSON.stringify({ id: p.id, band: p.band, force: own, previous: prev }, null, 1));
    n++;
  }
  console.log(`${n} passages queued for ${force.join(', ')}`);
} else if (flag('--retag')) {
  await retag(flag('--only-unmapped'));
  collect();
}
if (!flag('--collect') && !flag('--retag')) {
  const todo = selection().filter((p) => {
    const f = workFile(p.id, p.band);
    if (!fs.existsSync(f)) return true;
    const w = JSON.parse(fs.readFileSync(f, 'utf8'));
    return !w.done || (p.pair && w.review && !w.swap);
  });
  console.log(`${todo.length} passages to process`);
  const t0 = Date.now();
  let i = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < todo.length) {
        const p = todo[i++];
        try {
          await processPassage(p);
        } catch (e) {
          console.log(`  ${p.id}: ${String(e.message).slice(0, 120)}`);
        }
        if (++done % 5 === 0) console.log(`  ${done}/${todo.length} (${Math.round((Date.now() - t0) / 1000)}s, ${stats.calls} calls)`);
      }
    }),
  );
  const works = selection()
    .map((p) => workFile(p.id, p.band))
    .filter((f) => fs.existsSync(f))
    .map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
  await noPassageChecks(works);
  const wall = (Date.now() - t0) / 60000;
  console.log(`calls ${stats.calls}, limit retries ${stats.retries}, peak concurrent calls ${stats.maxSlots}, model seconds ${Math.round(stats.seconds)}, wall ${wall.toFixed(1)} min, ${(todo.length / wall).toFixed(1)} passages/min, reported cost $${stats.cost.toFixed(2)} (subscription)`);
  collect();
}
