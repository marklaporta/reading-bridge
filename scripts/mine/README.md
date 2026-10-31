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
