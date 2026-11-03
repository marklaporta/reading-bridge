// Question-task checks, applied only to strategy.question-task by build.mjs.

// Treat routine inflections as the same cue ("supports" / "supporting", "means" / "mean").
const TASK_GIVEAWAY = [
  'main mainly mostly', 'idea ideas', 'mean means meaning meanings', 'word words', 'phrase phrases',
  'evidence', 'quotation quotations quote quotes quoted quoting', 'support supports supported supporting',
  'weaken weakens weakened weakening', 'logical logically', 'complete completes completed completing completion',
  'follow follows followed following', 'according', 'infer infers inferred inferring inference inferences',
  'suggest suggests suggested suggesting', 'conclude concludes concluded concluding conclusion conclusions',
  'function functions', 'structure structures', 'detail details', 'claim claims',
];
const taskWords = new Map(TASK_GIVEAWAY.flatMap((group) => {
  const words = group.split(' ');
  return words.map((word) => [word, words[0]]);
}));
const STOP = new Set('a about above after again against along also among an and another are around as at be because been before being below best between both but by can could did do does down during each even every for from had has have having he her here him his how if in into is it its just like many may might more most much must never not of on one only or other our out over same shall she should since so some such than that the their them then there these they this those through to too under until upon us very was we were what when where which while who whom why will with would you your text passage question choice choices asks find want'.split(' '));
const tokens = (text) => new Set((String(text).toLowerCase().match(/[a-z]+/g) ?? [])
  .filter((word) => word.length > 2 && !STOP.has(word))
  .map((word) => taskWords.get(word) ?? word));

/** Match the embedded stem, including any inner quotation, rather than the task wrapper. */
export function questionTaskGiveawayProblems(q) {
  const stem = tokens(String(q.prompt)
    .replace(/^\s*A test question about this text asks:\s*/i, '')
    .replace(/\s*What does this question want you to find\?\s*$/i, ''));
  const choices = [q.answer, ...q.lures.map((l) => l.text)].map(tokens);
  const [answer, ...lures] = choices;
  // Topic words repeated in all four choices cannot identify the key.
  const common = new Set([...answer].filter((word) => choices.every((c) => c.has(word))));
  const overlap = choices.map((c) => [...c].filter((word) => stem.has(word) && !common.has(word)).length);
  const out = [];
  if (overlap[0] >= Math.max(0, ...overlap.slice(1)) + 2) out.push(`task overlap giveaway: answer ${overlap[0]} words, wrong choices ${overlap.slice(1).join(',')}`);
  const echoes = [...answer].filter((word) => taskWords.has(word) && stem.has(word) && lures.every((c) => !c.has(word)));
  if (echoes.length) out.push(`task wording giveaway: only the answer echoes ${echoes.join(', ')}`);
  return out;
}

/** Require fresh question-task verdicts; never count the key, duplicate letters, or obvious lures. */
export function questionTaskCheckProblems(check, choices) {
  const out = [];
  const tempting = new Set((Array.isArray(check.tempting) ? check.tempting : []).filter((letter) => {
    const choice = choices[['A', 'B', 'C', 'D'].indexOf(letter)];
    return choice && !choice.key && !check.obvious?.includes(letter);
  }));
  if (tempting.size < 2) out.push(`checker: fewer than 2 tempting lures (${tempting.size})`);
  if (check.wordingGiveaway !== false) out.push('checker: question-task wording giveaway not ruled out');
  return out;
}
