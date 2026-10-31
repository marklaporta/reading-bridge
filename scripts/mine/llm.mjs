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
//      reads at or below the band, 4 distinct choices (2 for said-or-figured).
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
import { spawn } from 'node:child_process';
import fs from 'node:fs';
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
const { mapTarget, needsRetag, validateMap } = await import(pathToFileURL(path.join(repo, 'scripts/mine/nodemap.mjs')).href);
const MAP_FILE = path.join(repo, 'scripts/mine/node-map.json');
const NODE_MAP = fs.existsSync(MAP_FILE) ? JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')) : {};
const validNode = (id) => NODES.some((n) => n.id === id);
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
const stage = (name, band, targets) => pick(name, band, targets, OVERRIDES);
// Passages in flight; the call limiter below decides how many model calls run at once.
const CONCURRENCY = Number(opt('--concurrency', 12));
const SAID = 'The story said it';
const FIGURED = 'We figured it out';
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

async function claude({ model, effort }, prompt) {
  for (let attempt = 0; ; attempt++) {
    const t = Date.now();
    await limiter.acquire();
    let limited = false;
    try {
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

/** Flat sentence ids s1..sN, grouped in paragraphs. */
function numbered(p) {
  let n = 0;
  return p.paragraphs.map((para) => para.map((text) => ({ id: `s${++n}`, text })));
}

const textOf = (p) => numbered(p).map((para) => para.map((s) => `[${s.id}] ${s.text}`).join(' ')).join('\n\n');
const plain = (p) => p.paragraphs.map((x) => x.join(' ')).join('\n\n');

const AGE = { T0: '6 to 7', T1: '6 to 8', T2: '7 to 8', T3: '8 to 9', T4: '9 to 11', T5: '11 to 14', T6: '14 to 16', T7: '16 to 18' };

function writerPrompt(p) {
  const skills = NODES.filter((n) => n.band === p.band).map((n) => `- ${n.id}: ${n.name}. ${n.description}`).join('\n');
  return `Real text (public domain, ${p.title} by ${p.author}) for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}). Sentence ids are in brackets.

TEXT:
${textOf(p)}

1. SCREEN: is this passage appropriate for readers aged ${AGE[p.band]}? Check violence and how graphic it is, slurs and racial or ethnic depictions, romance, and how frightening it is. Old-fashioned but harmless wording is fine.

2. SKILLS: from the list below, pick up to 3 skills this passage clearly supports as the TARGET of one good question, each with the sentence ids that hold the evidence. Only pick a skill if a natural, fair question exists. For example: a feeling stated outright; a feeling shown only by actions; a character's claim that differs from what is true; a clear main idea; cause and effect; an idiom or phrase that doesn't mean what it says; a first-person narrator; a fact versus an opinion; an argument with evidence.
${skills}

3. QUESTIONS: one per skill. Rules:
- 4 choices: the answer and 3 wrong choices, each wrong choice labelled with a type: ${Object.entries(LURES).map(([k, v]) => `${k} (${v})`).join('; ')}.
- Exception: for infer.said-or-figured, the prompt is "\\"<statement>\\" Did the story say this, or did we figure it out?", the answer is "${SAID}" or "${FIGURED}", and the one wrong choice is the other (type "plausible").
- Exactly one answer is defensible from the text alone; no outside knowledge needed; wrong choices are clearly wrong once you read the evidence.
- The question and choices use words and sentences no harder than the passage's level (${BAND_INFO[p.band].gradeLabel}); choices are short.
- "kind" is "stated" if the text says it, "inferred" if the reader has to work it out.
- "explain" is one short sentence a child would understand, pointing to the evidence.

Reply with JSON only:
{"screen":{"ok":true,"issues":[]},"skills":[{"skill":"<id>","evidence":["s1"],"why":"..."}],"questions":[{"skill":"<id>","prompt":"...","answer":"...","lures":[["text","type"],["text","type"],["text","type"]],"evidence":["s1"],"kind":"stated","explain":"..."}]}`;
}

const shuffleKey = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const choicesOf = (q) => [q.answer, ...q.lures.map((l) => l[0])].sort((a, b) => shuffleKey(a) - shuffleKey(b));

function reviewerPrompt(p, qs) {
  const blind = qs.map((q, i) => ({ n: i + 1, skill: q.skill, prompt: q.prompt, choices: choicesOf(q) }));
  return `You review reading questions for readers aged ${AGE[p.band]} (${BAND_INFO[p.band].gradeLabel}) on a real public-domain text. Be strict about whether each question has exactly one defensible answer from the text. The text keeps its author's own wording; don't flag old-fashioned style unless it would confuse a reader this age.

TEXT:
${textOf(p)}

QUESTIONS (answer each yourself from the text alone; the key is not shown):
${JSON.stringify(blind, null, 1)}

For each question give: the exact text of the choice you pick; the sentence ids that prove it; whether exactly one choice is defensible; whether the question and choices suit this age's reading level; whether it really tests the named skill.

Reply with JSON only:
{"appropriate":true,"appropriateNote":"","questions":[{"n":1,"choice":"<exact choice>","evidence":["s1"],"oneAnswer":true,"levelOk":true,"skillOk":true,"note":""}]}`;
}

function noPassagePrompt(batch) {
  return `Without any text to read, answer each multiple-choice question as best you can from general knowledge, and say how confident you are (0 to 1). Some can't be answered without the text; then guess and give low confidence.

${JSON.stringify(batch.map((b) => ({ id: b.id, prompt: b.q.prompt, choices: choicesOf(b.q) })), null, 1)}

Reply with JSON only: {"answers":[{"id":"...","choice":"<exact choice>","confidence":0.3}]}`;
}

// ---------- code checks ----------

const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const wordsOf = (t) => t.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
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

function codeProblems(p, q) {
  const ids = new Set(numbered(p).flat().map((s) => s.id));
  const out = [];
  const node = NODES.find((n) => n.id === q.skill);
  if (!node || node.band !== p.band) out.push('skill not at this band');
  const two = q.skill?.startsWith('infer.said-or-figured');
  const choices = [q.answer, ...(q.lures ?? []).map((l) => l[0])];
  if (two ? choices.length !== 2 || !choices.includes(SAID) || !choices.includes(FIGURED) : choices.length !== 4) out.push('wrong number of choices');
  if (new Set(choices.map(same)).size !== choices.length) out.push('duplicate choices');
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
    w.writer = await claude(m, writerPrompt(p));
    w.graphVersion = GRAPH_VERSION;
    w.models = { ...w.models, writer: m };
    save();
  }
  const qs = (w.writer.questions ?? []).slice(0, 3);
  if (!w.writer.screen?.ok || !qs.length) {
    w.done = true;
    save();
    return w;
  }
  if (!w.review) {
    // One tier up when any question targets inference, argument, structure or purpose, or two texts.
    const m = stage('reviewer', p.band, qs.map((q) => q.skill));
    w.review = await claude(m, reviewerPrompt(p, qs));
    w.models = { ...w.models, reviewer: m };
    save();
  }
  w.done = true;
  save();
  return w;
}

async function noPassageChecks(works) {
  const pending = [];
  for (const w of works) {
    if (!w.review || w.noPassage) continue;
    (w.writer.questions ?? []).slice(0, 3).forEach((q, i) => pending.push({ w, id: `${w.id}#${i}`, q }));
  }
  // Batch questions that share a model and effort.
  const groups = new Map();
  for (const b of pending) {
    const m = stage('blind', b.w.band, [b.q.skill]);
    const key = `${m.model}/${m.effort}`;
    groups.set(key, [...(groups.get(key) ?? []), { ...b, m }]);
  }
  const batches = [];
  for (const g of groups.values()) for (let i = 0; i < g.length; i += 12) batches.push(g.slice(i, i + 12));
  await Promise.all(batches.map(async (batch) => {
    let r;
    try {
      r = await claude(batch[0].m, noPassagePrompt(batch));
    } catch (e) {
      console.log(`  no-passage batch: ${String(e.message).slice(0, 100)}`);
      return;
    }
    for (const b of batch) {
      const a = (r.answers ?? []).find((x) => x.id === b.id);
      b.w.noPassage ??= [];
      b.w.noPassage.push({ id: b.id, choice: a?.choice, confidence: a?.confidence ?? 0, model: b.m });
    }
    for (const w of new Set(batch.map((b) => b.w))) fs.writeFileSync(workFile(w.id, w.band), JSON.stringify(w, null, 1));
  }));
}

// ---------- verdicts and collection ----------

/** Every gate for every question of a passage. */
function verdicts(p, w) {
  const qs = (w.writer?.questions ?? []).slice(0, 3);
  return qs.map((q, i) => {
    const gates = {};
    const problems = [];
    gates.screen = !!w.writer.screen?.ok && w.review?.appropriate !== false;
    if (!gates.screen) problems.push(`screen: ${[...(w.writer.screen?.issues ?? []), w.review?.appropriateNote].filter(Boolean).join('; ') || 'not appropriate'}`);
    const code = codeProblems(p, q);
    gates.code = code.length === 0;
    problems.push(...code);
    const r = (w.review?.questions ?? []).find((x) => x.n === i + 1);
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
    const np = (w.noPassage ?? []).find((x) => x.id === `${w.id}#${i}`);
    gates.needsPassage = !np || !(same(np.choice) === same(q.answer) && np.confidence >= 0.6);
    if (!gates.needsPassage) problems.push('answerable without the passage');
    if (r?.note) problems.push(`note: ${r.note}`);
    return { q, gates, passed: Object.values(gates).every(Boolean), problems };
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
  for (const band of BANDS)
    for (const p of ALL[band]) {
      const file = workFile(p.id, p.band);
      if (!fs.existsSync(file)) continue;
      const w = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!w.done) continue;
      passages++;
      if (!w.writer?.screen?.ok) screened++;
      verdicts(p, w).forEach((v, i) => {
        // Map the raw tag onto the current graph (renames, splits, removals).
        const mapped = mapTarget(v.q.skill, NODE_MAP, validNode, w.retag?.[i]?.target);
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
          id: `${p.id}-q${i + 1}`,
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
        });
      });
    }
  fs.writeFileSync(path.join(MINED, 'items.json'), JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 1) + '\n');
  const passed = items.filter((i) => i.passed);
  // What the app loads: passed items and only the passages they use.
  const used = new Set(passed.map((i) => i.passageId));
  const bankPassages = BANDS.flatMap((b) => ALL[b].filter((p) => used.has(p.id))).map((p) => ({
    id: p.id, band: p.band, book: p.book, title: p.title, author: p.author, chapter: p.chapter, sourceUrl: p.sourceUrl, paragraphs: p.paragraphs, words: p.words, fk: p.fk, edits: p.edits,
  }));
  const strip = ({ gates, problems, passed: _, rawTarget, graphVersion, ...rest }) => rest;
  writeSources(bankPassages);
  fs.writeFileSync(path.join(MINED, 'bank.json'), JSON.stringify({ passages: bankPassages, items: passed.map(strip) }) + '\n');
  console.log(`${passages} passages done (${screened} screened out), ${items.length} questions, ${passed.length} passed`);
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
  const rows = passages.map((p) => `| \`${p.id}\` | ${p.band} | *${p.title}*, ${p.author} | ${(p.chapter ?? '').replace(/\|/g, '/')} | [Project Gutenberg](${p.sourceUrl}) | ${p.edits?.length ? p.edits.join('; ') : 'none'} |`);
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
  if (flag('--pilot')) {
    const per = { T0: 8, T1: 8, T2: 8, T3: 8 };
    return Object.entries(per).flatMap(([b, n]) => spread(ALL[b], n));
  }
  const bands = opt('--bands', '').split(',').filter(Boolean);
  const limit = Number(opt('--limit', 1e9));
  return bands.flatMap((b) => spread(ALL[b], Math.min(limit, ALL[b].length)));
}

if (flag('--collect')) {
  collect();
} else if (flag('--retag')) {
  await retag(flag('--only-unmapped'));
  collect();
} else {
  const todo = selection().filter((p) => {
    const f = workFile(p.id, p.band);
    return !(fs.existsSync(f) && JSON.parse(fs.readFileSync(f, 'utf8')).done);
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
