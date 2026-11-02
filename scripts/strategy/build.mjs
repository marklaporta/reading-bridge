// Test-strategy questions (the `strategy` strand): written and checked by headless
// Codex agents, on real passages that already carry passed reading questions.
//
//   node --experimental-strip-types scripts/strategy/build.mjs . --run [--only find-the-part] [--calls 6]
//   node --experimental-strip-types scripts/strategy/build.mjs . --collect
//
// See scripts/strategy/README.md.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { choiceProblems, giveawayProblems, trimTo } from '../mine/checks.mjs';

const root = process.argv[2] ?? '.';
const args = process.argv.slice(3);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};

const { NODES, BAND_INFO } = await import(join(process.cwd(), root, 'src/graph/graph.ts'));
const OUT = join(root, 'src/content/strategy');
const WORK = join(OUT, 'work');

const MODEL = opt('model', 'gpt-6-astra');
const WRITER_EFFORT = opt('writer-effort', 'high');
const CHECKER_EFFORT = opt('checker-effort', 'high');
const PER_NODE = Number(opt('per-node', 24));
const BATCH = 6;
/** About 70 seconds a question on the SAT. */
export const SECONDS = 70;
/** On the clock: SAT passages are 25 to 150 words. */
const CLOCK_CAP = 150;

// ---------- source passages and seed items (the mined bank, screened) ----------

const mined = JSON.parse(readFileSync(join(root, 'src/content/mined/bank.json'), 'utf8'));
const excluded = new Set(Object.keys(JSON.parse(readFileSync(join(root, 'src/content/mined/excluded.json'), 'utf8')).passages));
const PASSAGES = new Map(mined.passages.filter((p) => !p.texts && !excluded.has(p.id)).map((p) => [p.id, p]));
const SEED_ITEMS = mined.items.filter((i) => PASSAGES.has(i.passageId) && i.lures.length === 3 && !i.target.startsWith('strategy.'));

/** Sentence ids as the app numbers them (s1, s2, ... across paragraphs). */
function sentences(p) {
  let n = 0;
  return p.paragraphs.map((para) => para.map((text) => ({ id: `s${++n}`, text })));
}
const render = (p) =>
  sentences(p)
    .map((para, k) => `Paragraph ${k + 1}:\n${para.map((s) => `[${s.id}] ${s.text}`).join('\n')}`)
    .join('\n\n');
const sentenceCount = (p) => p.paragraphs.flat().length;

const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
/** Deterministic spread: order by hash, then round-robin across books. */
function spread(list, key, book, n) {
  const byBook = new Map();
  for (const x of [...list].sort((a, b) => hash(key(a)) - hash(key(b)))) byBook.set(book(x), [...(byBook.get(book(x)) ?? []), x]);
  const out = [];
  const queues = [...byBook.values()].sort((a, b) => hash(book(a[0])) - hash(book(b[0])));
  while (out.length < n && queues.some((q) => q.length)) for (const q of queues) if (q.length && out.length < n) out.push(q.shift());
  return out;
}

const TRAPS = ['half-right', 'scope', 'true-irrelevant', 'reversed', 'opposite', 'not-in-text', 'plausible', 'too-narrow', 'close', 'word-match', 'other-character'];
// The five tasks the skill names (strategy.question-task's description).
const TASKS = ['a detail the text states', 'the main idea', 'what a word or phrase means here', 'evidence for a claim', 'what most logically follows'];
const CLOCK_TYPES = ['main idea', 'main purpose', 'inference that most logically completes the text', 'quotation or detail that best supports a claim', 'word or phrase in context', 'function of a sentence in the text', 'detail the text states'];

/** The seeds (passage, and for some steps a passed reading item) for one node. */
function seeds(node) {
  const band = node.band;
  const atBand = [...PASSAGES.values()].filter((p) => p.band === band);
  const step = node.step;
  if (step === 'find-the-part') {
    return spread(atBand.filter((p) => sentenceCount(p) >= 5), (p) => node.id + p.id, (p) => p.book, PER_NODE).map((p, k) => ({
      passageId: p.id,
      form: p.paragraphs.length >= 4 && k % 3 === 2 ? 'paragraph' : 'sentence',
    }));
  }
  if (step === 'question-task') {
    return spread(atBand.filter((p) => sentenceCount(p) >= 3), (p) => node.id + p.id, (p) => p.book, PER_NODE).map((p, k) => ({ passageId: p.id, task: TASKS[k % TASKS.length] }));
  }
  if (step === 'on-the-clock') {
    const ok = atBand.map((p) => ({ p, t: trimTo(p, CLOCK_CAP) })).filter(({ t }) => t.words >= 40 && sentenceCount(t) >= 3);
    return spread(ok, ({ p }) => node.id + p.id, ({ p }) => p.book, PER_NODE).map(({ p, t }, k) => ({ passageId: p.id, trimmed: t.trimmed ? CLOCK_CAP : 0, type: CLOCK_TYPES[k % CLOCK_TYPES.length] }));
  }
  // why-wrong and close-calls start from a passed reading item at this band.
  const items = SEED_ITEMS.filter((i) => PASSAGES.get(i.passageId).band === band);
  const picked = spread(items, (i) => node.id + i.id, (i) => PASSAGES.get(i.passageId).book + i.passageId, PER_NODE * 3);
  // One seed item per passage; why-wrong rotates through the trap types.
  const seen = new Set();
  const out = [];
  for (const i of picked) {
    if (out.length >= PER_NODE || seen.has(i.passageId)) continue;
    let lure = 0;
    if (step === 'why-wrong') {
      const want = TRAPS[out.length % TRAPS.length];
      lure = Math.max(0, i.lures.findIndex((l) => l[1] === want));
    }
    seen.add(i.passageId);
    out.push({ passageId: i.passageId, itemId: i.id, lure });
  }
  return out;
}

const seedItem = (id) => mined.items.find((i) => i.id === id);
function passageFor(seed) {
  const p = PASSAGES.get(seed.passageId);
  return seed.trimmed ? { ...trimTo(p, seed.trimmed), id: `${p.id}-c${seed.trimmed}` } : p;
}

// ---------- prompts ----------

const COMMON = (node) => `You write reading-test questions for an adaptive reading app that takes a child from early reading to a perfect SAT Reading and Writing score.

Skill: ${node.name} (${node.id}). ${node.description}
Tip the app shows: ${node.tip}
Reading level: ${BAND_INFO[node.band].gradeLabel} (texts "${BAND_INFO[node.band].label}"). Word the question and choices for that level${node.band === 'T3' ? ' (short sentences, everyday words)' : ''}.

Rules for every question:
- Exactly one correct answer ("answer") and exactly three wrong choices ("lures"), each with a trap type. Every choice must be clearly right or clearly wrong to a careful reader of THIS text, but each wrong choice should tempt a careless one.
- Keep the four choices about the same length and in the same style; the right one must not be the longest or the most detailed.
- "evidence": the sentence ids (like "s3") that prove the answer.
- "kind": "stated" if the text says it outright, "inferred" if the reader has to work it out.
- "explain": one or two sentences for the child, saying why the answer is right (and naming the trap in the most tempting wrong choice).
- Do not run commands or read files; everything you need is below. Reply only with the JSON the schema asks for, one question per seed, in seed order, copying each seed's "seed" id.

`;

const STEP_RULES = {
  'find-the-part': `How to write it:
- Choose one specific thing a reader might need to look up in this text (a fact, a reason, a change, a claim). Write it as a short question in plain words.
- Form "sentence": the prompt is: Which sentence would you read to answer this question: "<your question>"  The four choices are sentences copied word for word from the text (if a sentence is longer than 25 words, copy its first 12 to 20 words and end with "..."). The answer is the one sentence that answers the question. The wrong choices should share key words or the topic with your question but not answer it (trap types: "word-match" shares the words, "true-irrelevant" is nearby and on topic, "close" almost answers it).
- Form "paragraph": the prompt is: Which paragraph would you read to answer this question: "<your question>"  The choices are "Paragraph 1", "Paragraph 2" and so on (four of them). Put the key words of the question in a wrong paragraph too, so skimming for one word is not enough.
- Never put the answer itself in your question. The evidence is the sentence(s) that answer it.`,
  'question-task': `How to write it:
- Write one real test question ("the stem") about this text, of the kind named in the seed's "task", in SAT or state-test style (for example "Which choice best states the main idea of the text?", "As used in the text, what does the word X most nearly mean?", "Which quotation from the text most effectively illustrates the claim that ...?", "Which choice most logically completes the text?", "Which choice best describes the function of the underlined sentence in the text as a whole?", "According to the text, why did ...?"). Make the stem specific to this text.
- The prompt is: A test question about this text asks: "<stem>" What does this question want you to find?
- The choices are four kinds of answer, each worded for this text, such as: "A fact the text states about <topic>", "The main point of the whole text", "What the word '<word>' means in this sentence", "A quotation that supports the claim about <topic>", "What most likely happens or follows from <...>". Use only these five kinds. The answer is the task the stem asks for. The wrong choices are tasks a hasty reader could confuse it with (trap type "close" or "plausible"). Make the right task follow from the stem's wording, not from a lucky guess: e.g. "most logically completes" is about what follows, "most effectively illustrates the claim" is evidence, "According to the text" is a stated detail.
- Evidence: the sentence(s) the stem is about.`,
  'why-wrong': `How to write it:
- Each seed gives a reading question already asked about this text, its right answer, and ONE wrong choice to explain ("lureToExplain", with the trap type the question's writer gave it).
- The prompt is: For the question "<question>", why is the choice "<lureToExplain>" wrong?  (Copy both exactly.)
- The answer is the true reason, named as a trap and tied to the text, for example: "The text says the opposite: <...>", "It goes further than the text: the text says only <...>", "Only half of it is right: <...>, but not <...>", "It is true, but it does not answer the question", "The text never says this", "It is about one detail, not the whole text", "It is about a different part of the text (or a different person)". Use the trap type given as a hint, but name the reason that is actually true; if the given type is wrong, name the right one.
- The three wrong choices are other reasons that are FALSE for this choice: each must be checkably untrue from the text (for example, saying "The text never mentions <x>" when it does, or "It says the opposite" when it doesn't). Do not offer a reason that is also partly true. Trap types: "plausible" (sounds like a real reason), "close" (a neighbouring trap type), "not-in-text" (a wrong claim about what the text says).
- Evidence: the sentence(s) that show why the choice is wrong.`,
  'close-calls': `How to write it:
- Each seed gives a reading question already asked about this text and its right answer.
- First write one new "near miss": a wrong choice that looks almost exactly like the right answer but goes one step too far or falls one step short (one word like "always", "only", "all", "first", "because", a cause swapped for a result, or half of a two-part answer). It must be clearly wrong to a careful reader.
- The prompt is: You are down to the last two choices for the question "<question>": "<choice X>" and "<choice Y>". Which is right, and why?  Put the right answer and your near miss in random order as X and Y; copy them exactly.
- The four choices each pick one of the two and give a reason, in the form: "<the first few words of the chosen choice in quotes>, because <reason>". Keep each reason short (at most 20 words) and plain: point to what the text says, and name the word or part that makes the near miss go too far. The answer picks the right one for the right reason (the text supports every part of it). The wrong choices: the near miss with a reason that sounds good (trap "close"), the near miss with another reason (trap "plausible"), and the RIGHT choice for a WRONG reason that the text contradicts or doesn't support (trap "half-right").
- Evidence: the sentence(s) that support the right answer and show where the near miss goes too far.`,
  'on-the-clock': `How to write it:
- One SAT Reading and Writing question on this short text, of the type named in the seed's "type", worded exactly as the SAT words that type (for example "Which choice best states the main purpose of the text?", "Which choice most logically completes the text?" with the text ending in a blank you must NOT add: instead ask "Based on the text, which choice most logically follows?", "As used in the text, what does the word "X" most nearly mean?", "Which finding, if true, ..."  is not allowed: everything must come from the text).
- A student should be able to answer it in about ${SECONDS} seconds: one clear step of reasoning, no trick wording.
- Wrong choices use the SAT's traps, each a different one: "true-irrelevant" (true in the text but does not answer the question), "scope" (too broad or too narrow), "half-right" (one part right, one part wrong), "reversed" (swaps cause and effect, or says the opposite).`,
};

function seedBlock(node, seed, k) {
  const p = passageFor(seed);
  const head = { seed: `q${k + 1}`, ...(seed.form ? { form: seed.form } : {}), ...(seed.task ? { task: seed.task } : {}), ...(seed.type ? { type: seed.type } : {}) };
  if (seed.itemId) {
    const it = seedItem(seed.itemId);
    head.question = it.prompt;
    head.rightAnswer = it.answer;
    head.otherChoices = it.lures.map((l) => l[0]);
    if (node.step === 'why-wrong') head.lureToExplain = { text: it.lures[seed.lure][0], trapType: it.lures[seed.lure][1] };
    head.evidence = it.evidence;
    head.whyRight = it.explain;
  }
  return `=== Seed ${head.seed} ===\n${JSON.stringify(head)}\nText: "${p.title}" by ${p.author}\n${render(p)}\n`;
}

const WRITER_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['questions'],
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['seed', 'prompt', 'answer', 'lures', 'evidence', 'kind', 'explain'],
        properties: {
          seed: { type: 'string' },
          prompt: { type: 'string' },
          answer: { type: 'string' },
          lures: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['text', 'type'], properties: { text: { type: 'string' }, type: { type: 'string' } } } },
          evidence: { type: 'array', items: { type: 'string' } },
          kind: { type: 'string', enum: ['stated', 'inferred'] },
          explain: { type: 'string' },
        },
      },
    },
  },
};

const CHECK_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['answers'],
  properties: {
    answers: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'pick', 'evidence', 'oneAnswer', 'levelOk', 'skillFit', 'obvious', 'problem'],
        properties: {
          id: { type: 'string' },
          pick: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
          evidence: { type: 'array', items: { type: 'string' } },
          oneAnswer: { type: 'boolean' },
          levelOk: { type: 'boolean' },
          skillFit: { type: 'boolean' },
          obvious: { type: 'array', items: { type: 'string', enum: ['A', 'B', 'C', 'D'] } },
          problem: { type: 'string' },
        },
      },
    },
  },
};

/** The checker sees the choices in a fixed shuffled order and never the key. */
function shuffled(q, id) {
  const all = [{ text: q.answer, key: true }, ...q.lures.map((l) => ({ text: l.text }))];
  let h = hash(id);
  for (let i = all.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

function checkerPrompt(node, batch) {
  const blocks = batch.seeds.map((seed, k) => {
    const q = batch.questions.find((x) => x.seed === `q${k + 1}`);
    if (!q) return '';
    const p = passageFor(seed);
    const ch = shuffled(q, `${node.id}/${batch.n}/${k}`);
    return `=== Question q${k + 1} ===\nText: "${p.title}" by ${p.author}\n${render(p)}\n\nQuestion: ${q.prompt}\n${ch.map((c, i) => `${'ABCD'[i]}. ${c.text}`).join('\n')}\n`;
  });
  return `You are an independent checker for a reading app's test questions. You did not write them. Be strict: a question that a careful expert would argue about must fail.

Skill they claim to test: ${node.name} (${node.id}). ${node.description}
Reader: ${BAND_INFO[node.band].gradeLabel}.

For each question, read the text and answer it yourself, then report:
- "pick": the letter of the single best choice.
- "evidence": the sentence ids (like "s3") that prove it.
- "oneAnswer": true only if exactly one choice is defensible and the other three are clearly wrong on a careful reading of this text. False if two choices could be argued, if the "right" one is not fully supported, or if the question is unclear.
- "levelOk": true if the question and choices suit this reader's level.
- "skillFit": ${node.step === 'on-the-clock' ? 'true if it is a standard SAT Reading and Writing question (main idea, purpose, inference, evidence, words in context, structure, or a stated detail) that a strong reader can answer in about 70 seconds with one clear step of reasoning; the timing itself is handled by the app.' : 'true if answering it really takes the named skill (not just general reading).'}
- "obvious": letters of wrong choices that are obviously wrong to someone who has NOT read the text (absurd, off-topic, a joke, or a different kind of answer from the others).
- "problem": empty, or one sentence on what is wrong.
Do not run commands or read files. Reply only with the JSON the schema asks for, one entry per question, copying each question's id (q1, q2, ...).

${blocks.join('\n')}`;
}

// ---------- codex ----------

const SCRATCH = mkdtempSync(join(tmpdir(), 'strategy-'));
function codex(prompt, schema, effort, tag) {
  const dir = join(SCRATCH, tag.replace(/[^\w.-]/g, '_'));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'schema.json'), JSON.stringify(schema));
  return new Promise((resolve, reject) => {
    const child = spawn('codex', ['exec', '--ignore-user-config', '-m', MODEL, '-c', `model_reasoning_effort=${effort}`, '-s', 'read-only', '--ephemeral', '--skip-git-repo-check', '-C', dir, '--output-schema', join(dir, 'schema.json'), '-o', join(dir, 'out.json'), '-'], { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', (d) => (err = (err + d).slice(-4000)));
    child.on('close', (code) => {
      try {
        resolve(JSON.parse(readFileSync(join(dir, 'out.json'), 'utf8')));
      } catch {
        reject(new Error(`codex ${tag} exit ${code}: ${err.slice(-500)}`));
      }
    });
    child.stdin.end(prompt);
  });
}

async function retry(fn, tag) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= 4) throw e;
      const wait = Math.min(30, 2 ** i) * 60_000;
      console.log(`${tag}: ${e.message.split('\n')[0]}; retry in ${wait / 60000} min`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

// ---------- gates ----------

const norm = (t) => String(t).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

/** Code gates; the checker's verdict is added at collect. */
function codeProblems(node, seed, q) {
  const out = [];
  const p = passageFor(seed);
  const ids = new Set(sentences(p).flat().map((s) => s.id));
  const lures = q.lures.map((l) => [l.text, l.type]);
  out.push(...choiceProblems({ answer: q.answer, lures }));
  const all = [q.answer, ...q.lures.map((l) => l.text)].map(norm);
  if (new Set(all).size !== all.length) out.push('two choices are the same');
  if (all.some((c) => !c)) out.push('an empty choice');
  if (!q.evidence.length || q.evidence.some((e) => !ids.has(e))) out.push(`evidence ids not in the text: ${q.evidence.join(',')}`);
  if (node.step === 'find-the-part') {
    // Quoted sentences or paragraph numbers: a long quote or a reused word is no giveaway here.
    if (seed.form === 'sentence') {
      const text = sentences(p).flat().map((s) => norm(s.text));
      for (const c of all) {
        const stem = c.replace(/\.\.\.$|…$/, '').trim();
        if (!text.some((t) => t.startsWith(stem) || t === stem)) out.push(`choice is not a sentence from the text: ${c.slice(0, 40)}`);
      }
    }
  } else {
    out.push(...giveawayProblems(p.paragraphs.flat().join(' '), { prompt: q.prompt, answer: q.answer, lures }).filter((x) => node.step === 'on-the-clock' || x.startsWith('length')));
  }
  if (node.step === 'why-wrong') {
    const it = seedItem(seed.itemId);
    if (!q.prompt.includes(it.lures[seed.lure][0].slice(0, 20))) out.push('prompt does not quote the wrong choice');
  }
  return out;
}

function checkProblems(node, batch, k, q) {
  const c = batch.check?.answers?.find((a) => a.id === `q${k + 1}`);
  if (!c) return ['not checked'];
  const ch = shuffled(q, `${node.id}/${batch.n}/${k}`);
  const out = [];
  if (!ch['ABCD'.indexOf(c.pick)]?.key) out.push(`checker picked ${c.pick}, not the key`);
  if (c.oneAnswer !== true) out.push('checker: not exactly one defensible answer');
  if (c.levelOk !== true) out.push('checker: wrong reading level');
  if (c.skillFit !== true) out.push('checker: does not test the skill');
  if (c.obvious.filter((l) => !ch['ABCD'.indexOf(l)]?.key).length > 1) out.push(`checker: ${c.obvious.length} wrong choices obvious without the text`);
  if (out.length && c.problem) out.push(`checker says: ${c.problem}`);
  return out;
}

// ---------- run ----------

const STRATEGY = NODES.filter((n) => n.strand === 'strategy');
const only = opt('only');
const nodes = STRATEGY.filter((n) => !only || only.split(',').some((o) => n.id.includes(o)));
const workFile = (node) => join(WORK, `${node.id.replace('@', '-')}.json`);
const load = (node) => (existsSync(workFile(node)) ? JSON.parse(readFileSync(workFile(node), 'utf8')) : null);
const save = (node, w) => writeFileSync(workFile(node), JSON.stringify(w, null, 1) + '\n');

async function runBatch(node, w, b) {
  const tag = `${node.id}#${b.n}`;
  if (!b.questions) {
    const prompt = COMMON(node) + STEP_RULES[node.step] + '\n\n' + b.seeds.map((s, k) => seedBlock(node, s, k)).join('\n');
    const r = await retry(() => codex(prompt, WRITER_SCHEMA, WRITER_EFFORT, `${tag}-w`), tag);
    b.questions = r.questions;
    b.writer = { model: MODEL, effort: WRITER_EFFORT };
    save(node, w);
    console.log(`${tag}: wrote ${b.questions.length}`);
  }
  if (!b.check) {
    b.check = await retry(() => codex(checkerPrompt(node, b), CHECK_SCHEMA, CHECKER_EFFORT, `${tag}-c`), tag);
    b.checker = { model: MODEL, effort: CHECKER_EFFORT };
    save(node, w);
    console.log(`${tag}: checked`);
  }
}

if (flag('run')) {
  mkdirSync(WORK, { recursive: true });
  const jobs = [];
  for (const node of nodes) {
    // New seeds (a first run, or a larger --per-node) go in new batches; finished ones are kept.
    const w = load(node) ?? { node: node.id, batches: [] };
    const used = new Set(w.batches.flatMap((b) => b.seeds.map((x) => x.passageId)));
    const fresh = seeds(node).filter((x) => !used.has(x.passageId)).slice(0, Math.max(0, PER_NODE - used.size));
    for (let i = 0; i < fresh.length; i += BATCH) w.batches.push({ n: w.batches.length + 1, seeds: fresh.slice(i, i + BATCH) });
    save(node, w);
    if (flag('redo-checks')) for (const b of w.batches) delete b.check;
    for (const b of w.batches) if (!b.questions || !b.check) jobs.push([node, w, b]);
  }
  const calls = Number(opt('calls', 6));
  console.log(`${jobs.length} batches, ${calls} at a time`);
  let next = 0;
  await Promise.all(
    Array.from({ length: calls }, async () => {
      while (next < jobs.length) {
        const [node, w, b] = jobs[next++];
        try {
          await runBatch(node, w, b);
        } catch (e) {
          console.log(`${node.id}#${b.n} failed: ${e.message}`);
        }
      }
    }),
  );
}

// ---------- collect ----------

if (flag('collect') || flag('run')) {
  const passages = new Map();
  const items = [];
  const report = [];
  const all = [];
  for (const node of STRATEGY) {
    const w = load(node);
    let written = 0;
    let passed = 0;
    for (const b of w?.batches ?? []) {
      b.seeds.forEach((seed, k) => {
        const q = b.questions?.find((x) => x.seed === `q${k + 1}`);
        if (!q) return;
        written++;
        const problems = [...codeProblems(node, seed, q), ...checkProblems(node, b, k, q)];
        const id = `${seed.passageId}-${node.step}-${node.band.toLowerCase()}`;
        all.push({ id, target: node.id, prompt: q.prompt, answer: q.answer, problems });
        if (problems.length) return;
        passed++;
        const p = passageFor(seed);
        passages.set(p.id, p);
        items.push({
          id,
          passageId: p.id,
          band: node.band,
          target: node.id,
          prompt: q.prompt,
          answer: q.answer,
          lures: q.lures.map((l) => [l.text, l.type]),
          evidence: q.evidence,
          kind: q.kind,
          explain: q.explain,
          ...(node.step === 'on-the-clock' ? { seconds: SECONDS } : {}),
          ...(seed.itemId ? { from: seed.itemId } : {}),
        });
      });
    }
    report.push({ node: node.id, seeds: (w?.batches ?? []).reduce((n, b) => n + b.seeds.length, 0), written, passed });
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'bank.json'), JSON.stringify({ passages: [...passages.values()], items }, null, 1) + '\n');
  writeFileSync(join(OUT, 'items.json'), JSON.stringify(all, null, 1) + '\n');
  writeFileSync(join(OUT, 'stats.json'), JSON.stringify(report, null, 1) + '\n');
  for (const r of report) console.log(`${r.node.padEnd(30)} seeds ${String(r.seeds).padStart(3)} written ${String(r.written).padStart(3)} passed ${String(r.passed).padStart(3)}`);
  console.log(`total passed ${items.length} of ${all.length}`);
  const why = new Map();
  for (const x of all) for (const p of x.problems) why.set(p.replace(/:.*/, ''), (why.get(p.replace(/:.*/, '')) ?? 0) + 1);
  console.log([...why].sort((a, b) => b[1] - a[1]).slice(0, 12));
}

if (flag('preview')) {
  const node = STRATEGY.find((n) => n.id.includes(opt('preview')));
  const s = seeds(node).slice(0, BATCH);
  console.log(COMMON(node) + STEP_RULES[node.step] + '\n\n' + s.map((x, k) => seedBlock(node, x, k)).join('\n'));
}

