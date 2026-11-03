// Grammar and punctuation (conventions strand) items: one real sentence from a mined
// passage or corpus book, one blank, four choices that differ only in grammar or punctuation, exactly
// one correct. Written and key-checked by headless Codex agents (codex exec), never by
// the same agent: the verifier sees the choices in a fresh order without the key.
//
//   node scripts/grammar/pipeline.mjs . --candidates            # pick candidate sentences per node
//   node scripts/grammar/pipeline.mjs . --candidates --top-up --corpus --nodes 'modifiers@T7'
//   node scripts/grammar/pipeline.mjs . --generate [--nodes re] # writer agent, one per node
//   node scripts/grammar/pipeline.mjs . --verify [--nodes re]   # verifier agent, one per node
//   node scripts/grammar/pipeline.mjs . --build                 # code checks, src/content/grammar/bank.json
//
// Options: --calls 6 (agents at a time), --per 18 (items asked per node), --again (redo
// finished nodes), --writer-effort high, --verifier-effort xhigh.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { cleanSentence, corpusCandidates, sentenceKey, words } from './corpus.mjs';

const repo = path.resolve(process.argv[2] ?? '.');
const args = process.argv.slice(3);
const flag = (f) => args.includes(f);
const opt = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);

const { NODES } = await import(path.join(repo, 'src/graph/graph.ts'));
const OUT = path.join(repo, 'src/content/grammar');
const WORK = path.join(OUT, 'work');
fs.mkdirSync(WORK, { recursive: true });
const MODEL = 'gpt-6-astra';
const BLANK = '______';
const nodes = NODES.filter((n) => n.strand === 'conventions' && (!opt('--nodes') || new RegExp(opt('--nodes')).test(n.id)));

// ---------- candidates ----------

/** Sentence length range by band, in words. */
const LEN = { T2: [6, 16], T3: [8, 20], T4: [10, 26], T5: [12, 30], T6: [14, 36], T7: [15, 42] };
/** Prompt stem by band: plain words for young readers, the SAT's own stem at T6 and T7. */
const STEM = {
  T2: 'Which choice fits in the blank and is written correctly?',
  T3: 'Which choice fits in the blank and is written correctly?',
  T4: 'Which choice completes the sentence so that it follows the rules of written English?',
  T5: 'Which choice completes the sentence so that it follows the rules of written English?',
  T6: 'Which choice completes the text so that it conforms to the conventions of Standard English?',
  T7: 'Which choice completes the text so that it conforms to the conventions of Standard English?',
};
/** Sentences that give the writer something to test, per step. */
const FEATURE = {
  'complete-sentences': (s) => /, (and|but|so|or) |; |\b(when|because|although|while|after|before|if|which|who)\b/i.test(s),
  agreement: (s) => /\b(is|are|was|were|has|have|does|do|it|its|they|them|their|he|she|his|her)\b/.test(s),
  'verb-forms': (s) => /\b\w+ed\b|\b(was|were|had|has|have|will|would|could)\b/.test(s),
  possessives: (s) => /\w’s\b|\w'\b|\w’\b|\w's\b|\b(its|their|whose)\b/.test(s),
  commas: (s) => (s.match(/,/g) ?? []).length >= 1,
  'joining-clauses': (s) => /[;:—]| -- |, (and|but|so|yet) /.test(s),
  // An opening describing phrase whose doer must come right after the comma.
  modifiers: (s) => /^((?!During|Morning|Evening|Nothing|Something|Notwithstanding|According|Speaking|Considering|Supposing|Granted|Indeed|Hundred|Garden|Children|Golden|Sudden|Often|Seven|Eleven|Heaven|Kitchen|Women)[A-Z][a-z]{2,}(ing|ed|en)|Having|Being|Like|Unlike|As an?|Once an?|Though|Although|While)\b[^,;:]{4,70}, (the |a |an |his |her |my |our |their )?[A-Za-z]+ /.test(s) && !/^(While|Though|Although) \w+ (was|is|were|had|did)\b/.test(s),
};
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function candidates() {
  const excluded = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(repo, 'src/content/mined/excluded.json'), 'utf8')).passages));
  const byBand = {};
  for (const n of nodes) {
    byBand[n.band] ??= JSON.parse(fs.readFileSync(path.join(repo, `src/content/mined/${n.band}.json`), 'utf8')).passages.filter((p) => !excluded.has(p.id));
    const [lo, hi] = LEN[n.band];
    const pool = [];
    // Opening describing phrases are rare: modifiers also draw on the bands on each side (same-band sentences first).
    const near = n.step === 'modifiers' ? [n.band, ...['T4', 'T5', 'T6', 'T7'].filter((b) => b !== n.band && Math.abs(Number(b[1]) - Number(n.band[1])) <= (n.band === 'T7' ? 3 : 1))] : [n.band];
    for (const b of near) byBand[b] ??= JSON.parse(fs.readFileSync(path.join(repo, `src/content/mined/${b}.json`), 'utf8')).passages.filter((p) => !excluded.has(p.id));
    for (const p of near.flatMap((b) => byBand[b]))
      p.paragraphs.forEach((para, pi) =>
        para.forEach((s, si) => {
          // No dialogue (quotation punctuation is its own topic), no fragments or headings.
          if (!cleanSentence(s, lo, n.step === 'modifiers' ? hi + 10 : hi) || !FEATURE[n.step](s)) return;
          const prev = si > 0 ? para[si - 1] : undefined;
          pool.push({ id: `${p.id}/p${pi + 1}s${si + 1}`, passageId: p.id, book: p.title, author: p.author, chapter: p.chapter, sourceUrl: p.sourceUrl, context: prev && !/["“”]/.test(prev) && words(prev) <= hi ? prev : undefined, sentence: s });
        }),
      );
    const file = path.join(WORK, `${n.id}.json`);
    const w = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { node: n.id };
    // --top-up: fresh sentences only, for a second writer round on a node that came up short.
    // A top-up also skips sentences another node of the same step already made a question from.
    const sibling = (id) => {
      const f = path.join(WORK, `${id}.json`);
      if (!fs.existsSync(f)) return [];
      const other = JSON.parse(fs.readFileSync(f, 'utf8'));
      const cands = new Map([...(other.candidates ?? []), ...(other.topup ?? [])].map((c) => [c.id, c]));
      return (other.writer?.items ?? []).map((it) => cands.get(it.cand) ?? { id: it.cand });
    };
    const used = flag('--top-up') ? [...(w.candidates ?? []), ...(w.topup ?? []), ...NODES.filter((x) => x.strand === n.strand && x.step === n.step && x.id !== n.id).flatMap((x) => sibling(x.id))] : [];
    const usedIds = new Set(used.map((c) => c.id));
    const usedSentences = new Set(used.filter((c) => c.sentence).map((c) => sentenceKey(c.sentence)));
    const fresh = () => {
      const seen = new Set(usedSentences);
      return pool.filter((c) => {
        const key = sentenceKey(c.sentence);
        if (usedIds.has(c.id) || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };
    const minedCount = pool.length;
    if (flag('--corpus') && n.step === 'modifiers') {
      // T7 starts with whole T6/T7 books; use T5 only if fresh supply is short.
      pool.push(...corpusCandidates(repo, n.band === 'T7' ? ['T6', 'T7'] : [n.band], lo, hi + 10, hi));
      if (n.band === 'T7' && fresh().length < 60) pool.push(...corpusCandidates(repo, ['T5'], lo, hi + 10, hi));
    }
    const eligible = fresh();
    // A spread across books, in a fixed order (by hash) so the same inputs give the same picks.
    const byBook = new Map();
    for (const c of eligible.sort((a, b) => hash(a.id + n.id) - hash(b.id + n.id) || a.id.localeCompare(b.id))) {
      if (!byBook.has(c.book)) byBook.set(c.book, []);
      byBook.get(c.book).push(c);
    }
    const picked = [];
    for (let k = 0; picked.length < 60 && k < 60; k++) for (const list of byBook.values()) if (list[k] && picked.length < 60) picked.push(list[k]);
    if (flag('--top-up')) w.topup = picked;
    else w.candidates = picked;
    fs.writeFileSync(file, JSON.stringify(w, null, 1) + '\n');
    console.log(`${n.id}: ${pool.length} sentences (${minedCount} mined, ${pool.length - minedCount} corpus), ${eligible.length} fresh unique sentences, ${picked.length} candidates from ${new Set(picked.map((c) => c.book)).size} books`);
  }
}

// ---------- prompts ----------

const AGE = { T2: 'second and third graders (ages 7-9)', T3: 'third and fourth graders (ages 8-10)', T4: 'fifth graders (ages 10-11)', T5: 'middle schoolers (ages 11-13)', T6: 'high schoolers', T7: 'students preparing for the digital SAT' };

function writerPrompt(n, cands, per) {
  return `You write grammar and punctuation questions for a reading app, in the style of the digital SAT's Standard English Conventions questions, for ${AGE[n.band]}.

SKILL: ${n.name} (${n.id}). ${n.description}
SAT domain: ${n.sat ?? 'Standard English Conventions'}.
QUESTION STEM (fixed): "${STEM[n.band]}"

Below are ${cands.length} real sentences from public-domain books, each with an optional sentence before it for context. Choose up to ${per} that make the best questions for THIS skill (spread across different books, and across the different rules the skill covers), and for each write one question:

1. Replace ONE short span of the sentence (a word or a few words plus any punctuation between or after them) with the blank ${BLANK}. The blank must sit where the skill's rule decides the answer. Keep the rest of the sentence exactly as printed. Set useContext true when the sentence before helps (or is needed) to read this one. Only when the blank spans the boundary between the context sentence and this one, "text" holds both sentences (context, one space, sentence) with the blank in place.
2. Four choices fill the blank. The answer (key) is the span exactly as the author printed it, if that is correct in today's Standard English. If the author's original is not correct by today's rules (old spelling, an old comma habit, a comma splice), skip that sentence; do not modernize it.
3. Each of the three wrong choices differs from the key ONLY in the grammar or punctuation this skill tests: same words and meaning (or the same verb in another form, or the same noun in another form), so the question can be answered only by knowing the rule, never by meaning or vocabulary. Each wrong choice must be clearly wrong in Standard English as the blank sits in this sentence, not just less elegant. Avoid wrong choices that are acceptable in some style guides (an optional serial comma, an optional comma after a short opening phrase, a dash in place of a colon where both work).
4. Exactly one choice is correct. Check each wrong choice by reading the whole sentence with it in place.
5. The four choices are distinct and similar in length, and the key is not the odd one out (for example, not the only choice with no punctuation).
6. At ${n.band}, keep the rule the skill's level: ${n.band <= 'T3' ? 'simple, common errors a young reader can learn (a missing apostrophe, is/are with a plain subject, a run-on with a missing period, a missing comma in a list).' : n.band <= 'T5' ? 'the core rules (commas with introductory and extra information, compound subjects, verb tense consistency, semicolons between whole sentences).' : 'SAT difficulty: subject-verb agreement across long interrupting phrases, collective nouns, pronoun-antecedent agreement, supplementary elements set off by matching punctuation, colons and semicolons, dangling and misplaced modifiers, tense and mood.'}
7. If fewer than ${per} candidates work, write as many good questions as you can (never an empty list because of a shortfall).
8. Skip a candidate whose content is unsuitable for ${AGE[n.band]}, or that does not make sense alone.

${n.step === 'modifiers' ? 'For this skill the blank is the start of the main clause right after the opening describing phrase (the blank begins right after the comma and may run to the end of the sentence). The key is the author’s wording, starting with the person or thing the phrase describes; each wrong choice rearranges the SAME words (it may change a verb to the passive, or move a possessive, as SAT dangling-modifier questions do) so that something else comes right after the comma and the opening phrase dangles or attaches to the wrong noun. Only use a candidate whose opening phrase describes the subject that follows it.\n' : ''}${n.step === 'complete-sentences' ? 'For this skill the choices differ in sentence boundaries: a period, a comma alone (comma splice), no punctuation (run-on), or a word form that leaves a fragment. When the key is a period, the blank spans the end of one sentence and the capitalized start of the next (for example "river. The").\n' : ''}
CANDIDATES (JSON, one per line):
${cands.map((c) => JSON.stringify({ id: c.id, context: c.context, sentence: c.sentence })).join('\n')}

Reply with JSON only, no markdown fence:
{"items":[{"cand":"<candidate id>","useContext":true|false,"text":"<the sentence with ${BLANK} in place of the span>","answer":"<the span exactly as printed>","lures":[{"text":"...","error":"<the rule this choice breaks, in a few words>"}, ... 3 in all],"rule":"<the rule tested, a few words>","explain":"<one or two sentences a ${AGE[n.band].split(' (')[0]} reader understands: why the answer is right and what goes wrong with the others>"}]}`;
}

function verifierPrompt(n, batch) {
  return `You are checking grammar and punctuation questions before students see them. For each question, read the text and test every choice in the blank. Do not assume any choice is meant to be right.

Judge by today's Standard English as the digital SAT tests it (Standard English Conventions). A choice is ACCEPTABLE if a careful editor would accept the sentence with it in place (style-guide options both count as acceptable, such as an optional serial comma). A choice is WRONG only if it breaks a clear rule (agreement, tense, form, possessive, sentence boundary, required or forbidden punctuation, modifier placement).

For each question also flag:
- "ambiguous": more than one choice is acceptable, or none is.
- "meaning": the choices differ in meaning or vocabulary, so a reader could pick by sense instead of by the rule (choices that rearrange the same words to move a describing phrase, or put a verb in the passive, are fine).
- "unclear": the text does not make sense on its own or is unsuitable for ${AGE[n.band]}.
- "offskill": the question does not test "${n.name}: ${n.description}".

QUESTIONS:
${batch.map((q) => JSON.stringify({ id: q.id, context: q.context, text: q.text, choices: q.order })).join('\n')}

Reply with JSON only, no markdown fence:
{"results":[{"id":"<question id>","acceptable":["A".."D" letters of every acceptable choice],"best":"<the one letter you would key>","flags":["ambiguous"|"meaning"|"unclear"|"offskill", ...],"why":"<one sentence per wrong choice: what rule it breaks>"}]}`;
}

// ---------- codex ----------

const SCRATCH = path.join(repo, 'logs/grammar');
fs.mkdirSync(SCRATCH, { recursive: true });

function codex(prompt, effort, tag) {
  return new Promise((resolve, reject) => {
    const out = path.join(SCRATCH, `${tag}.out.json`);
    fs.rmSync(out, { force: true });
    const child = spawn('codex', ['exec', '-m', MODEL, '-c', `model_reasoning_effort="${effort}"`, '-s', 'read-only', '--skip-git-repo-check', '-C', SCRATCH, '-o', out, '-'], { stdio: ['pipe', 'ignore', fs.openSync(path.join(SCRATCH, `${tag}.log`), 'w')] });
    child.stdin.end(prompt);
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0 || !fs.existsSync(out)) return reject(new Error(`${tag}: codex exited ${code}`));
      const text = fs.readFileSync(out, 'utf8');
      const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
      try {
        resolve(JSON.parse(json));
      } catch {
        reject(new Error(`${tag}: no JSON in reply`));
      }
    });
  });
}

async function pool(jobs, limit) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, async () => { while (next < jobs.length) await jobs[next++](); }));
}

const load = (n) => JSON.parse(fs.readFileSync(path.join(WORK, `${n.id}.json`), 'utf8'));
const save = (n, w) => fs.writeFileSync(path.join(WORK, `${n.id}.json`), JSON.stringify(w, null, 1) + '\n');
const stamp = () => new Date().toISOString();

async function generate() {
  const per = Number(opt('--per', 18));
  const effort = opt('--writer-effort', 'high');
  const topUp = flag('--top-up');
  const todo = nodes.filter((n) => (topUp ? load(n).topup : flag('--again') || !load(n).writer));
  console.log(`writer: ${todo.length} nodes`);
  await pool(todo.map((n) => async () => {
    const t0 = Date.now();
    try {
      const w = load(n);
      const r = await codex(writerPrompt(n, topUp ? w.topup : w.candidates, per), effort, `write-${n.id}${topUp ? '-topup' : ''}`);
      const cur = load(n);
      if (topUp) {
        // A second round: its items join the first round's, its sentences join the candidates.
        cur.candidates.push(...cur.topup);
        delete cur.topup;
        cur.writer.items.push(...(r.items ?? []));
        cur.writer.rounds = [...(cur.writer.rounds ?? [cur.writer.at]), stamp()];
      } else {
        cur.writer = { model: MODEL, effort, at: stamp(), items: r.items ?? [] };
        delete cur.verifier;
      }
      save(n, cur);
      console.log(`  ${n.id}: ${cur.writer.items.length} written (${Math.round((Date.now() - t0) / 60000)} min)`);
    } catch (e) {
      console.log(`  ${n.id}: ${e.message}`);
    }
  }), Number(opt('--calls', 6)));
}

/** The writer's items that pass the code checks, with a stable id and a shuffled order for the verifier. */
function written(n, w) {
  const cands = new Map(w.candidates.map((c) => [c.id, c]));
  const seen = new Set();
  return (w.writer?.items ?? []).flatMap((it, i) => {
    const c = cands.get(it.cand);
    const problems = [];
    if (!c) problems.push('unknown candidate');
    else if (seen.has(it.cand)) problems.push('candidate used twice');
    seen.add(it.cand);
    const lures = (it.lures ?? []).map((l) => (typeof l === 'string' ? l : l.text));
    const choices = [it.answer, ...lures];
    if (lures.length !== 3) problems.push(`${lures.length} wrong choices`);
    if (new Set(choices.map((x) => x?.trim())).size !== choices.length) problems.push('duplicate choices');
    if ((it.text ?? '').split(BLANK).length !== 2) problems.push('not exactly one blank');
    // The key restores the author's sentence exactly.
    // The key restores the author's sentence exactly (or the context sentence and this one, when the blank spans the boundary).
    const restored = (it.text ?? '').replace(BLANK, it.answer);
    const spans = c?.context && restored === `${c.context} ${c.sentence}`;
    if (c && restored !== c.sentence && !spans) problems.push('key does not restore the original sentence');
    const id = `gram-${(n?.id ?? w.node).replace(/[.@]/g, '-').toLowerCase()}-${(c?.id ?? `x${i}`).replace(/[^a-z0-9]+/gi, '-')}`;
    const rng = hash(id);
    const order = [...choices].map((t, k) => ({ t, k: hash(`${rng}${k}`) })).sort((a, b) => a.k - b.k).map((x) => x.t);
    return [{ id, cand: c, it, lures, choices, order: Object.fromEntries(order.map((t, k) => ['ABCD'[k], t])), context: it.useContext && !spans ? c?.context : undefined, text: it.text, problems }];
  });
}

async function verify() {
  const effort = opt('--verifier-effort', 'xhigh');
  // Items with no verdict yet (a new node, or a top-up round); --again checks every item again.
  const unchecked = (w) => { const done = new Set(flag('--again') ? [] : (w.verifier?.results ?? []).map((r) => r.id)); return written(null, w).filter((q) => !q.problems.length && !done.has(q.id)); };
  const todo = nodes.filter((n) => { const w = load(n); return w.writer && unchecked({ ...w, node: n.id }).length; });
  console.log(`verifier: ${todo.length} nodes`);
  await pool(todo.map((n) => async () => {
    const t0 = Date.now();
    try {
      const w = load(n);
      const qs = unchecked(w);
      const r = await codex(verifierPrompt(n, qs), effort, `verify-${n.id}`);
      const cur = load(n);
      const keep = flag('--again') ? [] : cur.verifier?.results ?? [];
      cur.verifier = { model: MODEL, effort, at: stamp(), results: [...keep, ...(r.results ?? [])] };
      save(n, cur);
      console.log(`  ${n.id}: ${cur.verifier.results.length} checked (${Math.round((Date.now() - t0) / 60000)} min)`);
    } catch (e) {
      console.log(`  ${n.id}: ${e.message}`);
    }
  }), Number(opt('--calls', 6)));
}

// ---------- build ----------

function build() {
  const passages = [];
  const items = [];
  const report = {};
  const all = NODES.filter((n) => n.strand === 'conventions');
  for (const n of all) {
    const file = path.join(WORK, `${n.id}.json`);
    if (!fs.existsSync(file)) continue;
    const w = JSON.parse(fs.readFileSync(file, 'utf8'));
    const verdicts = new Map((w.verifier?.results ?? []).map((r) => [r.id, r]));
    const r = (report[n.id] = { written: 0, code: 0, checked: 0, passed: 0, why: {} });
    const fail = (why) => (r.why[why] = (r.why[why] ?? 0) + 1);
    for (const q of written(n, w)) {
      r.written++;
      if (q.problems.length) { q.problems.forEach(fail); continue; }
      r.code++;
      const v = verdicts.get(q.id);
      if (!v) { fail('not verified'); continue; }
      r.checked++;
      const keyLetter = Object.entries(q.order).find(([, t]) => t === q.it.answer)[0];
      const acceptable = [...new Set(v.acceptable ?? [])];
      if (acceptable.length !== 1) { fail(acceptable.length ? 'more than one acceptable' : 'none acceptable'); continue; }
      if (acceptable[0] !== keyLetter || v.best !== keyLetter) { fail('verifier keyed another choice'); continue; }
      if (v.flags?.length) { v.flags.forEach((f) => fail(`flag ${f}`)); continue; }
      r.passed++;
      const c = q.cand;
      const pid = `${q.id}-p`;
      const paragraph = [...(q.context ? [q.context] : []), q.text];
      passages.push({ id: pid, band: n.band, book: c.book, title: c.book, author: c.author, chapter: c.chapter, sourceUrl: c.sourceUrl, minedFrom: c.passageId ?? c.id, paragraphs: [paragraph], words: words(paragraph.join(' ')) });
      items.push({
        id: q.id,
        passageId: pid,
        band: n.band,
        target: n.id,
        prompt: STEM[n.band],
        answer: q.it.answer,
        lures: q.lures.map((t) => [t, 'plausible']),
        evidence: [`s${paragraph.length}`],
        kind: 'stated',
        explain: q.it.explain,
        rule: q.it.rule,
      });
    }
  }
  fs.writeFileSync(path.join(OUT, 'bank.json'), JSON.stringify({ passages, items }) + '\n');
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1) + '\n');
  for (const [id, r] of Object.entries(report)) console.log(`${id.padEnd(36)} written ${String(r.written).padStart(2)}  code ${String(r.code).padStart(2)}  verified ${String(r.passed).padStart(2)}  ${JSON.stringify(r.why)}`);
  console.log(`${items.length} items on ${new Set(items.map((i) => i.target)).size} nodes`);
}

if (flag('--candidates')) candidates();
if (flag('--generate')) await generate();
if (flag('--verify')) await verify();
if (flag('--build')) build();
