#!/usr/bin/env node
// Reviews hand-written content the same way make-variants.mjs reviews variants:
//   1. Readability in code: grade 2 to 3 (Flesch-Kincaid 4.5 or under, 18 words a sentence at most).
//   2. A blind answer check by a stronger model: it answers every question from the
//      text alone and must pick the keyed answer. Fact passages also get a
//      factual-accuracy check.
//
//   npm run review
//
// Covers the story-parts, character and prediction questions on the fables, the fact
// passages, the longer passages, the compare pairs, the idioms and the point-of-view scenes. Results go to
// src/content/content-review.json. Runs claude -p on your own Claude subscription.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { FABLES } from '../src/content/fables.ts';
import { FACTS, factQuestions } from '../src/content/nonfiction.ts';
import { PAIRS } from '../src/content/pairs.ts';
import { IDIOMS, SCENES } from '../src/content/phrases.ts';
import { LONG_TEXTS } from '../src/content/longtexts.ts';

/** Compare answers ignoring curly vs straight quotes, which a model may retype. */
const same = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim();

const REVIEWER = 'sonnet';
const OUT = new URL('../src/content/content-review.json', import.meta.url);

function claude(prompt) {
  let raw;
  try {
    raw = execFileSync('claude', ['-p', '--model', REVIEWER, '--output-format', 'json'], { input: prompt, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  } catch (e) {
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

const plain = (s) => s.replace(/\*\*/g, '');

function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}
function readability(sentences) {
  const words = sentences.map(plain).join(' ').split(/\s+/).filter(Boolean);
  const wps = words.length / sentences.length;
  const spw = words.reduce((n, w) => n + syllables(w), 0) / words.length;
  return { wordsPerSentence: wps, longest: Math.max(...sentences.map((s) => plain(s).split(/\s+/).length)), fkGrade: 0.39 * wps + 11.8 * spw - 15.59 };
}
function readabilityProblems(sentences) {
  const r = readability(sentences);
  const p = [];
  if (r.longest > 18) p.push(`a sentence has ${r.longest} words`);
  if (r.fkGrade > 4.5) p.push(`reading grade too high (${r.fkGrade.toFixed(1)})`);
  return { r, p };
}

// Each unit: some text plus questions with their keyed answers.
const units = [];
for (const f of FABLES) {
  // Fables in the 1919 wording are new, so all of their questions are reviewed.
  const qs = f.edits ? f.questions : f.questions.filter((q) => ['Sp', 'Ch', 'Pr'].includes(q.step));
  units.push({
    id: `fable:${f.id}`,
    ownWords: !!f.edits,
    text: f.sentences.join(' '),
    questions: qs.map((q) => ({ ...q, shown: q.upTo ? f.sentences.slice(0, q.upTo).join(' ') : undefined })),
  });
}
for (const f of FACTS) {
  units.push({
    id: `fact:${f.id}`,
    fact: true,
    text: `HEADING: ${f.heading}\nPICTURE CAPTION: ${f.caption}\n${f.sentences.map(plain).join(' ')}\n(The word "${f.word.term}" is in bold.)`,
    sentences: f.sentences,
    questions: [...f.questions, ...factQuestions(f, FACTS)],
  });
}
for (const p of PAIRS) {
  const get = (id) => (p.kind === 'fable' ? FABLES.find((f) => f.id === id) : FACTS.find((f) => f.id === id));
  const [a, b] = [get(p.a), get(p.b)];
  units.push({
    id: `pair:${p.id}`,
    text: `TEXT 1: ${a.title ?? a.heading}\n${a.sentences.map(plain).join(' ')}\n\nTEXT 2: ${b.title ?? b.heading}\n${b.sentences.map(plain).join(' ')}`,
    questions: p.questions,
  });
}
for (const t of LONG_TEXTS) {
  units.push({
    id: `long:${t.id}`,
    ownWords: !!t.edits,
    fact: t.kind === 'fact',
    text: [
      t.kind === 'fact' ? `HEADING: ${t.title}\nPICTURE CAPTION: ${t.caption}` : `TITLE: ${t.title}`,
      ...t.paragraphs.map((p, i) => `(Paragraph ${i + 1}) ${p.map(plain).join(' ')}`),
    ].join('\n\n'),
    sentences: t.paragraphs.flat(),
    questions: t.questions,
  });
}
units.push({
  id: 'idioms',
  text: '(Each question has its own short story.)',
  sentences: IDIOMS.flatMap((i) => i.story('Sam')),
  questions: IDIOMS.map((i, n) => {
    const others = IDIOMS.filter((x) => x.meaning !== i.meaning && (!i.group || x.group !== i.group));
    return {
      shown: i.story('Sam').join(' '),
      prompt: `In this story, what does "${i.phrase}" mean?`,
      answer: i.meaning,
      lures: [[i.literal], [others[n % others.length].meaning], [others[(n + 3) % others.length].meaning]],
    };
  }),
});
units.push({
  id: 'point-of-view',
  text: '(Each question has its own short story.)',
  questions: SCENES.flatMap((sc) => [
    { shown: sc.first('Ana', 'Ben').join(' '), prompt: 'Who is telling this story?', answer: 'Ana, who is in the story', lures: [['Someone who is not in the story'], ['Ben, who is in the story'], ['The reader']] },
    { shown: sc.third('Ana', 'Ben').join(' '), prompt: 'Who is telling this story?', answer: 'Someone who is not in the story', lures: [['Ana, who is in the story'], ['Ben, who is in the story'], ['The reader']] },
  ]),
});

const prompt = (u) => {
  const blind = u.questions.map((q, i) => ({
    n: i + 1,
    ...(q.shown ? { story: q.shown } : {}),
    prompt: q.prompt,
    choices: [q.answer, ...q.lures.map((l) => l[0])].sort(),
  }));
  return `You review reading questions for a 7 to 9 year old (grades 2 to 3). Be strict about whether each question has exactly one defensible answer from the text.

${u.ownWords ? 'This text keeps an old author\'s own wording (from 1879 or 1919), with only light edits. Judge gradeFit on that wording: in "archaic", list every word or phrase a 7 to 9 year old today would not know (old-fashioned or rare words), and set gradeFit false if there are so many that the text is hard to follow.\n\n' : ''}Know the design so you don't flag it: some questions are deliberately easy; "most likely" prediction questions ask for the best guess from clues; a "story" given inside a question replaces the main text for that question only. Only list a problem if it would confuse or mislead a child, if a question has more than one defensible answer, or if the keyed facts are wrong.

TEXT:
${u.text}

QUESTIONS (answer each yourself from the text alone):
${JSON.stringify(blind, null, 2)}

Reply with only JSON:
{
  "answers": [ { "n": 1, "choice": "<exact text of the choice you pick>" }, ... ],
  "gradeFit": true or false (vocabulary and sentences suit grades 2 to 3),
  "appropriate": true or false (no frightening violence, stereotypes or unkind wording),${u.ownWords ? '\n  "archaic": [ "word or phrase", ... ],' : ''}${u.fact ? '\n  "factual": true or false (every fact about the animal is accurate for a children\'s text),' : ''}
  "problems": [ "short note", ... ]
}`;
};

// --only fact:beaver,pairs:greed re-runs just those units and keeps the rest of the log.
const onlyIndex = process.argv.indexOf('--only');
const only = onlyIndex > 0 ? new Set(process.argv[onlyIndex + 1].split(',')) : null;
const earlier = only && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];

const log = [];
for (const u of units.filter((x) => !only || only.has(x.id))) {
  const entry = { id: u.id, passed: false, problems: [] };
  try {
    if (u.sentences) {
      const { r, p } = readabilityProblems(u.sentences);
      entry.readability = r;
      entry.problems.push(...p);
    }
    const review = claude(prompt(u));
    entry.review = review;
    entry.problems.push(...(review.problems ?? []));
    if (!review.gradeFit) entry.problems.push('reviewer: not grade 2 to 3');
    if (!review.appropriate) entry.problems.push('reviewer: not appropriate');
    if (u.fact && !review.factual) entry.problems.push('reviewer: a fact is wrong');
    u.questions.forEach((q, i) => {
      const got = review.answers?.find((a) => a.n === i + 1)?.choice;
      if (same(got) !== same(q.answer)) entry.problems.push(`blind answer disagreed on question ${i + 1} ("${q.prompt}"): picked "${got}", key "${q.answer}"`);
    });
    entry.passed = entry.problems.length === 0;
  } catch (e) {
    entry.problems.push(`error: ${e.message.split('\n')[0]}`);
  }
  log.push(entry);
  console.log(`${entry.passed ? 'pass' : 'FAIL'} ${u.id}${entry.problems.length ? ' — ' + entry.problems.join('; ') : ''}`);
}
const all = [...earlier.filter((e) => !log.some((x) => x.id === e.id)), ...log];
writeFileSync(OUT, JSON.stringify(all, null, 2) + '\n');
console.log(`\n${all.filter((e) => e.passed).length} of ${all.length} passed.`);
