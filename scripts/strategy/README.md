# Test-strategy questions

Questions for the `strategy` strand (How to answer, 19 nodes), written and checked by
headless Codex agents (`codex exec`, model gpt-6-astra) on real passages from the
mined bank (`src/content/mined/bank.json`, minus `excluded.json`). Run from the repo root:

```
node --experimental-strip-types scripts/strategy/build.mjs . --run [--only why-wrong,close-calls@T7] [--calls 6] [--per-node 24]
node --experimental-strip-types scripts/strategy/build.mjs . --collect
node --experimental-strip-types scripts/strategy/build.mjs . --preview why-wrong@T3   # print one writer prompt
```

Per node, `--per-node` seeds (default 24, spread across books, deterministic) in batches
of 6. Each batch is one writer call (effort high) and then one checker call in a fresh
context (effort high) that sees the text and the choices in a fixed shuffled order, never
the key. Work files: `src/content/strategy/work/<node>.json` (seeds, writer output, checker
output), saved after each call; a rerun continues where it stopped, and a larger
`--per-node` adds new batches. `--redo-checks` reruns only the checker.

What each step asks:

- **find-the-part** (T3-T7): "Which sentence (or paragraph) would you read to answer this
  question: ...?" The choices are sentences copied from the text (or paragraph numbers);
  the wrong ones share the question's key words.
- **question-task** (T4-T7): a real SAT or state-test stem about the text; "What does this
  question want you to find?" Four choices describe tasks from the skill's five categories
  (stated detail, main idea, contextual meaning, evidence, what follows), all on the same
  topic. Stems progress from mild disguise (T4), through misleading surface cues (T5) and
  close task distinctions (T6), to full SAT wording and scope traps (T7). Code rejects
  unique task-word echoes and excess stem overlap; the checker requires at least two
  tempting lures, band-appropriate difficulty, and no wording giveaway.
- **why-wrong** (T3-T7): a passed reading question on the same passage and one of its
  wrong choices, rotating through the trap types; the choices are reasons (opposite, goes
  too far, half right, true but doesn't answer, not in the text, another part); the wrong
  reasons are checkably false.
- **close-calls** (T5-T7): a passed question, its key and a new near miss that goes one
  word too far; the choices pick one of the two with a reason, including the right choice
  for a wrong reason.
- **on-the-clock** (T6-T7): one SAT-format question on the passage cut to at most 150 words
  (SAT length), with the SAT's traps (true but irrelevant, too broad or narrow, half right,
  reversed). Items carry `seconds: 70`; the app does not time them yet.

An item passes when the code gates pass (4 distinct choices, evidence ids in the text,
quoted sentences really in the text, no length giveaway, the no-text word giveaway for
on-the-clock) and the checker picks the key, says exactly one choice is defensible, the
level fits, the item tests the skill, and at most one wrong choice is obvious without the
text. `--collect` (also run at the end of `--run`) writes:

- `src/content/strategy/bank.json`: passed items and their passages, loaded by
  `src/engine/items.ts` with the mined bank (same format; `from` names the seed item).
- `src/content/strategy/items.json`: every written question with its problems.
- `src/content/strategy/stats.json`: seeds, written and passed per node.
