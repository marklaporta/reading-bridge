#!/usr/bin/env node
// Makes new versions of the fables and fact passages so retries get fresh texts.
//
//   npm run variants -- --only canada-geese   # 2 variants of each named text
//
// Variants are a fallback: lessons rotate through distinct texts first (real ones in
// the author's own words, then retellings), so only texts with no alternative need
// variants. A text already in the review log is skipped, so the script never tops up
// or retries dropped ones.
//
// Runs Claude Code headlessly (`claude -p`) on your own Claude subscription, so
// there's no API key. Each variant goes through three gates, and only passing
// ones are written to src/content/variants.json (which the app loads):
//   1. Structure check in code: same sentence count, same questions, evidence in range.
//   2. Readability check in code: short sentences and short words, grade 2 to 3.
//   3. Review by a stronger model: grade-level fit, appropriateness, a blind answer
//      check (it answers every question without the key and must agree) and, for
//      fact passages, factual accuracy.
// Review results for every attempt go to src/content/variants-review.json.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { FABLES } from '../src/content/fables.ts';
import { FACTS, factQuestions } from '../src/content/nonfiction.ts';
import { LONG_TEXTS } from '../src/content/longtexts.ts';

/** Compare answers ignoring curly vs straight quotes, which a model may retype. */
const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim();

const WRITER = 'haiku';
const REVIEWER = 'sonnet';
const OUT = new URL('../src/content/variants.json', import.meta.url);
const REVIEW_OUT = new URL('../src/content/variants-review.json', import.meta.url);

const PER = 2;

function claude(model, prompt) {
  let raw;
  try {
    raw = execFileSync('claude', ['-p', '--model', model, '--output-format', 'json'], {
      input: prompt,
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024,
    });
  } catch (e) {
    // claude -p exits non-zero with its reason (e.g. "Not logged in") in the JSON result.
    let reason = e.message.split('\n')[0];
    try {
      reason = JSON.parse(e.stdout).result || reason;
    } catch {}
    throw new Error(`claude -p failed: ${reason}`);
  }
  return firstJson(JSON.parse(raw).result ?? '');
}

/** The first complete {...} object in a reply, even if the model wrote more after it. */
function firstJson(text) {
  const start = text.indexOf('{');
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
  throw new Error('no JSON object in the reply');
}

// ---------- 1. structure ----------
function structureProblems(orig, v) {
  const p = [];
  if (!Array.isArray(v.sentences) || v.sentences.length !== orig.sentences.length) p.push('sentence count changed');
  if (!Array.isArray(v.questions) || v.questions.length !== orig.questions.length) return [...p, 'question count changed'];
  v.questions.forEach((q, i) => {
    const o = orig.questions[i];
    if (q.step !== o.step || q.kind !== o.kind) p.push(`question ${i + 1}: step or kind changed`);
    if (JSON.stringify(q.evidence) !== JSON.stringify(o.evidence)) p.push(`question ${i + 1}: evidence changed`);
    if (q.lures?.length !== o.lures.length) p.push(`question ${i + 1}: lure count changed`);
    const texts = [q.answer, ...(q.lures ?? []).map((l) => l[0])];
    if (new Set(texts).size !== texts.length) p.push(`question ${i + 1}: duplicate choices`);
  });
  return p;
}

// ---------- 2. readability ----------
function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}
export function readability(sentences) {
  const words = sentences.join(' ').split(/\s+/).filter(Boolean);
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  const wps = words.length / sentences.length;
  const spw = syl / words.length;
  return { wordsPerSentence: wps, syllablesPerWord: spw, fkGrade: 0.39 * wps + 11.8 * spw - 15.59 };
}
function readabilityProblems(v) {
  const r = readability(v.sentences);
  const p = [];
  if (r.wordsPerSentence > 18) p.push(`sentences too long (${r.wordsPerSentence.toFixed(1)} words)`);
  if (r.fkGrade > 4.5) p.push(`reading grade too high (${r.fkGrade.toFixed(1)})`);
  return { r, p };
}

// ---------- prompts ----------
const writePrompt = (fable, n) => `You write reading practice for a 7 to 9 year old who is moving from grade 2 to grade 3.

Below is a fable as JSON. Write variant number ${n}: a NEW story that keeps the same plot shape and lesson, but swaps the characters (other animals or people), objects, places and details. Keep every sentence doing the same job (the same sentence must hold the answer to each question). Keep the wording at a grade 2 to 3 level: short sentences, common words, nothing scary or unkind.

Rewrite every question, answer, lure and explanation to fit the new story. For "Did the story say this" items marked "The story said it", the statement must use the story's own words, with at most one word swapped for a simple synonym. Keep exactly the same number of sentences, the same questions in the same order, and the same "step", "kind", "evidence" and lure types. A lure must be clearly wrong from the story, and the answer must be the only defensible choice. For "Did the story say this, or did we figure it out?" questions, keep the answer ("The story said it" or "We figured it out") the same.

Reply with only the JSON object, with fields: id (a new kebab-case id), title, source (keep as is), sentences, questions.

${JSON.stringify(fable, null, 2)}`;

const reviewPrompt = (v) => {
  const blind = v.questions.map((q, i) => ({
    n: i + 1,
    prompt: q.prompt,
    choices: [q.answer, ...q.lures.map((l) => l[0])].sort(),
  }));
  return `You review reading passages for a 7 to 9 year old (grades 2 to 3). Be strict about the story and about whether each question has exactly one defensible answer.

Know the design so you don't flag it: questions belong to a difficulty ladder, so some are deliberately easy (an obviously wrong choice is fine on easy items); "Did the story say this?" items count a statement as "said" when it uses the story's words, even with one word swapped. Mild peril that ends well is normal for fables. Only list a problem if it would confuse or mislead a child, or if a question has more than one defensible answer.

STORY:
${v.sentences.join(' ')}

QUESTIONS (answer each yourself from the story alone):
${JSON.stringify(blind, null, 2)}

Reply with only JSON:
{
  "answers": [ { "n": 1, "choice": "<exact text of the choice you pick>" }, ... ],
  "gradeFit": true or false (vocabulary and sentences suit grades 2 to 3),
  "appropriate": true or false (no frightening violence, stereotypes or unkind wording),
  "natural": true or false (reads like a real, sensible story),
  "problems": [ "short note", ... ]
}`;
};

function reviewProblems(v, review) {
  const p = [...(review.problems ?? [])];
  if (!review.gradeFit) p.push('reviewer: not grade 2 to 3');
  if (!review.appropriate) p.push('reviewer: not appropriate');
  if (!review.natural) p.push('reviewer: does not read naturally');
  v.questions.forEach((q, i) => {
    const got = review.answers?.find((a) => a.n === i + 1)?.choice;
    if (same(got) !== same(q.answer)) p.push(`blind answer disagreed on question ${i + 1}: picked "${got}", key "${q.answer}"`);
  });
  return p;
}

// ---------- fact passages ----------
const plain = (t) => t.replace(/\*\*/g, '');

function factProblems(orig, v) {
  const p = structureProblems(orig, v);
  if (!v.heading || !v.caption || !v.picture) p.push('heading, caption or picture missing');
  const bold = (v.sentences ?? []).flatMap((t) => [...t.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]));
  if (bold.length !== 1 || bold[0] !== v.word?.term) p.push('the bold word is missing or does not match');
  if (v.opinion !== orig.opinion) p.push('the opinion sentence moved');
  return p;
}

const factWritePrompt = (fact, n) => `You write reading practice for a 7 to 9 year old who is moving from grade 2 to grade 3.

Below is a short fact passage about a North American animal, as JSON. Write variant number ${n}: a NEW passage about a DIFFERENT real North American animal, with the same shape. Every fact must be true and suitable for a children's science text. Keep every sentence doing the same job (the same sentence must hold the answer to each question), keep the last sentence as the author's opinion, and keep exactly one word in bold (marked **like this**) whose meaning a child can work out from its sentence. Short sentences, common words, grade 2 to 3.

Rewrite the heading, picture (one emoji), caption, word (term, meaning, three wrong meanings), every question, answer, lure and explanation to fit the new passage. Keep the same number of sentences, the same questions in the same order, and the same "step", "kind", "evidence" and lure types, and keep "opinion" the same. A lure must be clearly wrong from the passage, and the answer must be the only defensible choice.

Reply with only the JSON object, with fields: id (a new kebab-case id), heading, picture, caption, sentences, source (keep as is), word, opinion, questions.

${JSON.stringify(fact, null, 2)}`;

const factReviewPrompt = (v) => {
  const questions = [...v.questions, ...factQuestions(v, FACTS)];
  const blind = questions.map((q, i) => ({ n: i + 1, prompt: q.prompt, choices: [q.answer, ...q.lures.map((l) => l[0])].sort() }));
  return `You review short science passages for a 7 to 9 year old (grades 2 to 3). Be strict about facts and about whether each question has exactly one defensible answer.

Some questions are deliberately easy. The last sentence is meant to be the author's opinion. A caption question's wrong choices are captions from other passages. Only list a problem if it would confuse or mislead a child, if a question has more than one defensible answer, or if a fact is wrong.

PASSAGE:
HEADING: ${v.heading}
PICTURE CAPTION: ${v.caption}
${v.sentences.map(plain).join(' ')}
(The word "${v.word.term}" is in bold.)

QUESTIONS (answer each yourself from the passage alone):
${JSON.stringify(blind, null, 2)}

Reply with only JSON:
{
  "answers": [ { "n": 1, "choice": "<exact text of the choice you pick>" }, ... ],
  "gradeFit": true or false,
  "appropriate": true or false,
  "factual": true or false (every fact about the animal is accurate),
  "problems": [ "short note", ... ]
}`;
};

function factReviewProblems(v, review) {
  const p = [...(review.problems ?? [])];
  if (!review.gradeFit) p.push('reviewer: not grade 2 to 3');
  if (!review.appropriate) p.push('reviewer: not appropriate');
  if (!review.factual) p.push('reviewer: a fact is wrong');
  [...v.questions, ...factQuestions(v, FACTS)].forEach((q, i) => {
    const got = review.answers?.find((a) => a.n === i + 1)?.choice;
    if (same(got) !== same(q.answer)) p.push(`blind answer disagreed on question ${i + 1}: picked "${got}", key "${q.answer}"`);
  });
  return p;
}

// ---------- longer passages ----------
function longProblems(orig, v) {
  const p = [];
  const shape = (t) => (t.paragraphs ?? []).map((x) => x.length).join(',');
  if (shape(v) !== shape(orig)) p.push(`paragraph or sentence count changed (${shape(v)} vs ${shape(orig)})`);
  if (!Array.isArray(v.questions) || v.questions.length !== orig.questions.length) return [...p, 'question count changed'];
  v.questions.forEach((q, i) => {
    const o = orig.questions[i];
    if (q.step !== o.step || q.kind !== o.kind) p.push(`question ${i + 1}: step or kind changed`);
    if (JSON.stringify(q.evidence) !== JSON.stringify(o.evidence)) p.push(`question ${i + 1}: evidence changed`);
    if (q.lures?.length !== o.lures.length) p.push(`question ${i + 1}: lure count changed`);
    if (/paragraph \d/.test(o.prompt) !== /paragraph \d/.test(q.prompt ?? '')) p.push(`question ${i + 1}: paragraph question changed`);
  });
  if (orig.kind === 'fact' && (!v.picture || !v.caption)) p.push('picture or caption missing');
  return p;
}

const longWritePrompt = (t, n) => `You write reading practice for a 7 to 9 year old who is moving from grade 2 to grade 3.

Below is a ${t.kind === 'fact' ? 'nonfiction article' : 'story'} of ${t.paragraphs.length} paragraphs, as JSON. Write variant number ${n}: a NEW ${t.kind === 'fact' ? 'article about a DIFFERENT real North American bird or animal. Every fact must be true and suitable for a children\'s science text' : 'story with different characters, places and details but the same shape and the same kind of lesson. Nothing scary or unkind'}. Keep exactly the same number of paragraphs and the same number of sentences in each paragraph, with each sentence doing the same job, so the same sentences hold the answer to each question. Questions that name a paragraph ("paragraph 2") must still name that paragraph. Short sentences (under 17 words), common words, grade 2 to 3.${t.kind === 'fact' ? ' Keep any **bold** word marked the same way, and keep the last sentence as the author\'s opinion.' : ''}

Rewrite the title,${t.kind === 'fact' ? ' picture (one emoji), caption,' : ''} every question, answer, lure and explanation to fit. Keep the same questions in the same order, with the same "step", "kind", "evidence" (written as "p2.3": paragraph 2, sentence 3) and lure types. A lure must be clearly wrong from the text, and the answer must be the only defensible choice.

Reply with only the JSON object, with fields: id (a new kebab-case id), kind, title, source (keep as is),${t.kind === 'fact' ? ' picture, caption,' : ''} paragraphs, questions.

${JSON.stringify(t, null, 2)}`;

const longReviewPrompt = (v) => {
  const blind = v.questions.map((q, i) => ({ n: i + 1, prompt: q.prompt, choices: [q.answer, ...q.lures.map((l) => l[0])].sort() }));
  return `You review reading passages for a 7 to 9 year old (grades 2 to 3). Be strict${v.kind === 'fact' ? ' about facts and' : ''} about whether each question has exactly one defensible answer.

Some questions are deliberately easy. Only list a problem if it would confuse or mislead a child, if a question has more than one defensible answer${v.kind === 'fact' ? ', or if a fact is wrong' : ''}.

${v.kind === 'fact' ? `HEADING: ${v.title}\nPICTURE CAPTION: ${v.caption}` : `TITLE: ${v.title}`}

${v.paragraphs.map((p, i) => `(Paragraph ${i + 1}) ${p.map((x) => x.replace(/\*\*/g, '')).join(' ')}`).join('\n\n')}

QUESTIONS (answer each yourself from the text alone):
${JSON.stringify(blind, null, 2)}

Reply with only JSON:
{
  "answers": [ { "n": 1, "choice": "<exact text of the choice you pick>" }, ... ],
  "gradeFit": true or false,
  "appropriate": true or false,${v.kind === 'fact' ? '\n  "factual": true or false,' : ''}
  "natural": true or false,
  "problems": [ "short note", ... ]
}`;
};

function longReviewProblems(v, review) {
  const p = [...(review.problems ?? [])];
  if (!review.gradeFit) p.push('reviewer: not grade 2 to 3');
  if (!review.appropriate) p.push('reviewer: not appropriate');
  if (v.kind === 'fact' && !review.factual) p.push('reviewer: a fact is wrong');
  if (review.natural === false) p.push('reviewer: does not read naturally');
  v.questions.forEach((q, i) => {
    const got = review.answers?.find((a) => a.n === i + 1)?.choice;
    if (same(got) !== same(q.answer)) p.push(`blind answer disagreed on question ${i + 1}: picked "${got}", key "${q.answer}"`);
  });
  return p;
}

// ---------- run ----------
// Stop early, before 40 identical failures, if claude -p can't run at all.
try {
  claude(WRITER, 'Reply with only this JSON: {"ok": true}');
} catch (e) {
  console.error(`${e.message}\nFix that (for "Not logged in", run \`claude\` once and sign in), then try again.`);
  process.exit(1);
}

const kept = [];
const log = [];
// --only canada-geese makes variants just for those texts.
const onlyIndex = process.argv.indexOf('--only');
const only = onlyIndex > 0 ? new Set(process.argv[onlyIndex + 1].split(',')) : null;
const tried = new Set((existsSync(REVIEW_OUT) ? JSON.parse(readFileSync(REVIEW_OUT, 'utf8')) : []).map((e) => e.from));
const texts = [
  ...FABLES.map((t) => ({ t, type: 'fable' })),
  ...FACTS.map((t) => ({ t, type: 'fact' })),
  ...LONG_TEXTS.map((t) => ({ t, type: 'long' })),
].filter(({ t }) => !tried.has(t.id) && (!only || only.has(t.id)));
const KINDS = {
  fable: { write: writePrompt, check: structureProblems, review: reviewPrompt, verdict: reviewProblems },
  fact: { write: factWritePrompt, check: factProblems, review: factReviewPrompt, verdict: factReviewProblems },
  long: { write: longWritePrompt, check: longProblems, review: longReviewPrompt, verdict: longReviewProblems },
};
for (const { t: orig, type } of texts) {
  const k = KINDS[type];
  for (let n = 1; n <= PER; n++) {
    const entry = { from: orig.id, n, passed: false, problems: [] };
    try {
      const v = claude(WRITER, k.write(orig, n));
      entry.id = v.id;
      entry.problems.push(...k.check(orig, v));
      const sentences = (v.sentences ?? v.paragraphs?.flat() ?? []).map((x) => x.replace(/\*\*/g, ''));
      const { r, p } = readabilityProblems({ ...v, sentences });
      entry.readability = r;
      entry.problems.push(...p);
      if (entry.problems.length === 0) {
        const review = claude(REVIEWER, k.review(v));
        entry.review = review;
        entry.problems.push(...k.verdict(v, review));
      }
      if (entry.problems.length === 0) {
        entry.passed = true;
        const title = type === 'fact' ? orig.heading : orig.title;
        kept.push({ ...v, from: orig.id, source: `${orig.source}; variant of "${title}" written by Claude`, sourceUrl: orig.sourceUrl });
      }
    } catch (e) {
      entry.problems.push(`error: ${e.message.split('\n')[0]}`);
    }
    log.push(entry);
    console.log(`${entry.passed ? 'kept ' : 'dropped'} ${orig.id} #${n}${entry.problems.length ? ' — ' + entry.problems.join('; ') : ''}`);
  }
}

const existing = JSON.parse(readFileSync(OUT, 'utf8'));
const ids = new Set(existing.map((f) => f.id));
const merged = [...existing, ...kept.filter((f) => !ids.has(f.id))];
writeFileSync(OUT, JSON.stringify(merged, null, 2) + '\n');
const earlier = existsSync(REVIEW_OUT) ? JSON.parse(readFileSync(REVIEW_OUT, 'utf8')) : [];
writeFileSync(REVIEW_OUT, JSON.stringify([...earlier, ...log], null, 2) + '\n');
console.log(`\n${kept.length} of ${log.length} variants passed. ${merged.length} variants in src/content/variants.json.`);
