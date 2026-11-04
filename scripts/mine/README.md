# Passage mining

Real public-domain passages from `corpus/` (see corpus/README.md), with generated and reviewed questions. Run from the repo root; `corpus/raw/` must exist (it is gitignored: rebuild it with `corpus/scripts/fetch.mjs` and `build.mjs`).

## 1. Mine passages (no model; about 2 seconds)

```
node scripts/mine/mine.mjs corpus .
```

Cleans every book (front matter, `[Illustration]` and footnote markers, old spellings, all recorded as light edits), cuts candidate passages at each band's size, and keeps those that stand alone (no opening pronoun or mid-dialogue start, few unexplained names), pass the keyword screen (slurs and racial terms; graphic violence for T0 to T3; chapters named in the manifest's content notes) and fit the band's reading level. Writes `src/content/mined/<band>.json` (T0 to T7) and `stats.json`. Deterministic: rerunning gives the same passage ids.

## 2. Model stages (`claude -p` on the Claude subscription, no API key)

```
node scripts/mine/llm.mjs . --pilot                    # 8 passages each of T0-T3
node scripts/mine/llm.mjs . --bands T0,T1,T2,T3 [--limit N]
node scripts/mine/llm.mjs . --collect                  # rebuild items.json, bank.json and SOURCES.md only
```

Per passage: a writer call (Haiku: appropriateness screen, up to 3 skills it supports with evidence, one question each), a reviewer call (Sonnet: blind answer, evidence, one defensible answer, wording level, skill fit, appropriateness), and a batched no-passage check (Haiku: is it answerable without the text). Code checks choice count, lure types, evidence ids and question wording level. An item passes only if every gate passes.

Codex instead of Claude: add `--engine codex` (optionally `--codex-model`, default gpt-6-astra) and every stage runs on `codex exec` in a read-only, empty folder. Claude tiers map to reasoning effort (haiku low, sonnet medium, opus high) unless `--effort` or a stage effort is given; the second no-passage sample uses low effort instead of Haiku.

Models and effort: per-band defaults are in `scripts/mine/models.mjs` (T0-T3: writer haiku/low, reviewer sonnet/low, no-passage check haiku/low; T4-T5: sonnet/medium for writer and reviewer, haiku check; T6-T7 and SAT pairs: opus/high for writer and reviewer, sonnet check). The reviewer and the no-passage check go one tier up (haiku, sonnet, opus) for questions targeting inference, argument, structure or purpose (pov), and two-text skills; the writer picks its own skills, so it always runs on the band default. Effort goes to `claude -p --effort`. Each work file records the model and effort each stage used (`models`, and per question in `noPassage`).

Flags:
- `--writer-model`, `--reviewer-model`, `--blind-model` (haiku, sonnet, opus) override the table for this run.
- `--effort` sets every stage's effort; `--writer-effort`, `--reviewer-effort`, `--blind-effort` set one stage (low, medium, high, xhigh, max).
- `--bands T0,T1` which bands; `--limit N` passages per band, spread across the books.
- `--calls 4` concurrent model calls to start with, `--max-calls 4` the ceiling (steps up after 15 clean calls, halves on a rate or usage limit). Keep the total across sessions sharing a subscription small.
- `--concurrency 12` passages in flight.

Resume: each passage's results go to `src/content/mined/work/<band>/<passage id>.json` as soon as each call returns. A rerun skips finished passages and continues partial ones. A usage or rate-limit error waits 1, 2, 4 ... up to 30 minutes and retries, rather than failing.

Outputs:
- `src/content/mined/items.json`: every question with its gates and problems.
- `src/content/mined/bank.json`: passed items and their passages; the app loads this. A skill opens in the app at 8 passed real-text items, and at 20 its retold and template items are retired.
- SOURCES.md: a generated table of every passage in use, with book, chapter, Gutenberg link and edits.

## 3. Coverage report

```
node scripts/mine/coverage.mjs .
```

Writes docs/coverage.md and docs/coverage.json: passages and passed items per band and node, and where real text falls short.

## 4. When the skill graph changes

Work files keep the writer's raw skill tags exactly as generated, with the graph version (`GRAPH_VERSION` in src/graph/graph.ts) they were made against. To move to a new graph without regenerating questions, fill `scripts/mine/node-map.json`:

```
{ "old.id@T2": "new.id@T2",              (renamed)
  "old.id@T3": ["a.id@T3", "b.id@T3"],   (split: a retag chooses)
  "old.id@T4": null }                    (removed: a retag chooses, or the item is dropped)
```

`--collect` applies the map when it builds items.json and bank.json, and stops if any new id isn't in the current graph; items still on a split or removed node are held out until retagged. Then:

```
node scripts/mine/llm.mjs . --retag                   # re-choose the target of every item on a split or removed node
node scripts/mine/llm.mjs . --retag --only-unmapped   # only those not retagged yet
```

A retag is one cheap call per question (haiku at low effort, sonnet for inference, argument, structure, purpose and two-text skills); it never changes the question. items.json keeps `rawTarget` and `graphVersion` next to the mapped `target`.

## 5. Fixing failed questions, and pairs

Gates (in items.json, per question): `screen`, `code` (skill at the band, evidence ids, lure types, wording level), `choices` (exactly 4, or 2 for said-or-figured; other counts are marked for redo, never repaired), `giveaway` (answer more than a quarter longer than every wrong choice, or the only choice reusing the passage's words unless a wrong choice is a word-match), `blind`, `oneAnswer`, `level`, `skill`, `evidence`, `lures` (reviewer: a wrong choice obviously wrong without reading), `needsPassage`. `--collect` recomputes every gate from the stored model outputs, so code-gate fixes (like adding a missing `@T5` to a skill id) rescue old items without reruns.

```
node scripts/mine/llm.mjs . --redo-failed --bands T4,T5 [--gates blind,choices,giveaway]
```

reruns writer, reviewer and no-passage check only for passages with a question that failed those gates (any gate if `--gates` is left out). The old run is kept under `previous` in the work file, and its passed questions stay in items.json (ids `<passage>-r1-q2`).

Pairs for cross-text questions go in `scripts/mine/pairs.json`:

```
[{ "id": "sentiments-independence", "a": "declaration-of-sentiments-t7-001", "b": "declaration-of-independence-t7-002", "node": "compare.across-genres@T7", "note": "why they pair", "cap": 150 }]
```

`node scripts/mine/llm.mjs . --pairs` checks both ids exist and sit at the node's band or one below, trims each side to whole sentences (default 150 words at T7, 200 at T6, or `cap`), and writes `work/<band>/pair-<id>.json`. The no-passage check sees neither text. In bank.json a pair passage has `texts` (two titled sections). The A/B-swap check reruns the reviewer on the swapped excerpts: an item passes when the reviewer then picks another choice or finds no defensible answer. With `--adversarial`, pairs also need 2 of 3 wrong choices tempting with the texts. A code check fails an item whose key is the only choice that names (or doesn't name) Text A or Text B. Pair caps: 110 words a side at T2, 130 at T3, 150 at T4, 180 at T5, 200 at T6, 150 at T7.

## 6. Gates that differ by skill

### Vocabulary gate (word-meaning skills at T0 to T4)

The no-passage check fails a question the model answers correctly without the text.
For word-meaning skills that check measures the model's vocabulary, not the
question: it knows common words and these old public-domain texts, so it rejected
nearly every vocabulary question (44 of 47 for `words.same-meaning@T0`). For
`words.same-meaning`, `words.context-clues`, `words.non-literal`,
`words.multiple-meaning` and `words.word-choice` at T0 to T4 (`vocabPolicy` in
`checks.mjs`), it is replaced by a passage-dependence gate (`vocabProblems`):

- The writer asks about a word or phrase whose meaning **here** is decided by the
  passage (a less common sense, an old-fashioned use, an idiom), names it in `word`,
  and makes one wrong choice the word's common or literal meaning.
- The with-passage reviewer answers `contextDecides` (the passage decides the
  meaning; false if the key is just the word's only or most common meaning) and
  `commonLurePlausible` (a wrong choice is the common meaning and looks right
  without the text). Both must be literally `true`.
- At T0 and T1 a plain "What does X mean here?" also passes when the reviewer
  says `definitionConfirmed` (the sentence confirms the meaning) and X goes beyond
  the Dolch sight words (`SIGHT_WORDS`, `beyondSightWords`), so it tests real
  vocabulary growth.

Every other gate is unchanged. The no-passage result is still recorded per item
(`noPassageKey` in `items.json`) as a statistic. The rule applies to runs written
from `vocabPolicy: 1` on (stored in the work file); earlier runs keep the old gate.

Rerun the vocabulary skills with:

```
node scripts/mine/force.mjs . --only '^words\.' --queue --again
node scripts/mine/llm.mjs . --ids "$(cat scripts/mine/forced-ids.txt)" --calls 4 --max-calls 4
```

## 7. T0 distractor top-up

`t0-topup.json` records additional, exact one-sentence selections from the local
corpus. `mine.mjs` finds each selection with its usual cleaner and sentence cutter,
applies the unchanged T0 length, reading-level and content checks, and appends a
stable named id without renumbering existing passages. A missing, duplicate or
out-of-band selection fails the mining run.

The November 2026 top-up adds 80 `details.distractors@T0` questions on 67 sentences:
32 unused mined sentences and 35 additional cuts. None of these sentences was
already serving a T0 item. Thirteen sentences support two different detail
questions. The forced jobs and per-passage work files retain the
normal format; earlier runs remain under `previous`. Collect rebuilds the bank,
source credits and item gates without overrides or gate changes.

`tests/t0-topup.test.ts` checks the served bank as well as the saved targets:
`onLadder` reclassifies T0 questions from their actual choices, so an item with
only near-meaning lures can otherwise leave the distractor rung at runtime.
All 80 additions stay on that rung, bringing its served count from 23 to 103.

Review provenance matters for this batch: questions were authored and reviewed
in-session, including all four choices, evidence, modern word senses and child
appropriateness. The work files label this **author review, not independent or
blind review**. The normal CLI stages were attempted, but Claude was not logged
in and Codex could not initialize in the filesystem sandbox. No no-passage
choices or confidence scores were invented. `provenance.independentReview` and
`provenance.noPassageCheck` record those stages as not run. Collect currently
accepts an absent no-passage result; a passing `needsPassage` flag for this batch
therefore does not represent a completed no-passage check.

After CLI access is restored, clear `review`, `done` and `wordSensePolicy` only
on work files whose `provenance.task` is `T0 distractor top-up`, then run
`llm.mjs --ids` with those passage ids to obtain the independent reviewer and
no-passage outputs. Preserve the writer and previous runs. Recollect and refresh
coverage and topic tags after that review.

## 8. Thin T1 skills top-up

`t1-topup.json` records 29 additional exact corpus selections. The miner searches
all contiguous two- and three-sentence windows within a cleaned paragraph, so it
can recover useful cuts skipped by the ordinary non-overlapping cutter. It keeps
the normal T1 checks: 15–60 words, at most 16 words per sentence, reading level,
content screen and stable named ids. It rejects missing, duplicate and out-of-band
selections. No source wording is paraphrased.

The batch adds 85 questions on 56 passages (27 existing excerpts and 29 new cuts):

| Served real-text skill | Before | After | Added |
| --- | ---: | ---: | ---: |
| `sentences.who-or-what@T1` | 18 | 36 | 18 |
| `characters.sequence@T1` | 20 | 35 | 15 |
| `words.same-meaning@T1` | 8 | 35 | 27 |
| `words.word-parts@T1` | 10 | 35 | 25 |

These are runtime counts, excluding templates. The word-parts total includes the
10 unchanged literature-bank items. The worktree started with 18 who-or-what
items, one fewer than the 19 reported at the earlier T0 top-up.

Work runs carry `provenance.task: "T1 thin-skill top-up"`. Where a work file already
existed, the additions are appended to `previous`, preserving the original current
run, earlier runs and every existing item id. Each added run has at most three
questions, the collector's limit. All pre-existing bank items and all pre-existing
passage records are retained unchanged. A full remine can also regenerate older
excerpts that have since received editorial fixes; review that diff and retain
those fixes when collecting a targeted top-up.

The review is an **in-session author review, not independent or blind review**.
Each question records its evidence, explanation, choice-by-choice contextual
support, and the review limitation. Independent review and no-passage checks were
not run; no choices or confidence scores from those stages are fabricated. As in
the T0 top-up, the collector's existing acceptance of absent no-passage results is
unchanged. Its `blind` and `needsPassage` gate names do not certify independent
checks for these runs. Vocabulary questions use the existing vocabulary policy.

`tests/t1-topup.test.ts` checks that every addition is actually served on its
intended skill, that each of the four skills has at least 35 real items, and that
the new questions use two or three sentences of at most 16 words each. Rebuild
with `llm.mjs . --collect`, `npm run topics`, and `coverage.mjs .` as above.
