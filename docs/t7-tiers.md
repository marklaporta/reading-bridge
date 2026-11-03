# T7 tiers and the final timed check

Implemented for items 6 and 7 of [the Khan comparison](khan-comparison.md). The target is **27/27 within 32 minutes**; 26/27 does not earn the home-screen “SAT ready” flag. This is an app practice milestone, not a prediction or guarantee of a College Board score.

## Deterministic tier rule

`src/engine/tiers.ts` tags every served T7 `Item` when the bank is built, including mined, data, grammar, strategy and choose-two questions. T0–T6 receive no tier. IDs, original texts, answer keys, four-choice validation, mined overrides and all existing collect/availability gates are unchanged.

The score is absolute, not a within-skill percentile. A skill with no convincing hard items is not artificially assigned some. For each wrong choice:

1. Start with its lure-type score: `close`/`half-right` 2; `scope`/`too-narrow` 1.5; `plausible`/`other-character`/`reported` 1.2; `reversed` 1; `opposite` 0.5; every other type 0.8.
2. Tokenize each choice into lowercase ASCII letter runs (`[a-z]+`), make word sets, and measure intersection/union against each correct choice. Use the largest overlap for choose-two. Raise the score to at least 2.2 for overlap ≥0.60, or 1.4 for overlap ≥0.35.
3. An existing lure verdict overrides that estimate: `obviousWithoutReading` sets it to 0.5; otherwise `temptingWithText: true` raises it to at least 2.4; explicit `false` caps it at 1. A missing verdict supplies no evidence.

Take the **maximum** wrong-choice score, then apply these fixed adjustments:

| Signal | Adjustment |
|---|---:|
| Strategy checker found zero obvious choices | +0.20 |
| Data blind check marked the question guessable | −0.50 |
| Any no-passage model chose the key with confidence ≥0.60 and basis other than `guess` | −0.75 |
| Otherwise, any no-passage model chose a wrong answer with confidence ≥0.50 | +0.25 |
| Checker notes contain a distinction cue, case-insensitive | +0.25 once |
| Word count of prompt plus all choices | `min(0.45, words / 240)` |
| Existing item difficulty above its skill's baseline | `clamp((b − nodeBaseB(target)) × 0.5, −0.25, 0.50)` |

The note-cue expression is `half.right|scope|overstat|subtl|qualif|contrast|antecedent|interven|nonrestrictive|independent clause|subordinate`. It includes grammar checker explanations (such as clause boundaries and antecedents) and reading/strategy checker notes. It is a small heuristic signal, not a semantic judgment; all these tiers remain content-based estimates until learner-response calibration is available. Passage length and readability also contribute through the existing `b` calculation.

Score **≥2.8 = hard**, **≥1.8 = medium**, otherwise **easy**. No random calls, model calls or percentile quotas participate.

## Stored review evidence and regeneration

Run from the repository root after collecting content:

```sh
node --experimental-strip-types scripts/tiers/reviews.mjs
```

This writes `src/content/t7-reviews.json`, a compact extraction from existing sources:

- `mined/items.json`: the per-model `guess` records and review notes for matching published items. A low-confidence lucky key is not a confident giveaway.
- `mined/work/T7`: current and previous writer/reviewer rounds, matched by passage, prompt, correct answer and choice text; retain individual lure verdicts.
- `strategy/work/*-T7.json`: checker obvious-choice counts and notes, matched to the published question.
- `grammar/work/*@T7.json`: verifier notes, joined by stable item ID and unchanged writer choices.
- `data/blind.json`: the existing guessability verdict.

The generated `notes` field keeps just the first matched cue; full explanations remain in the original files. The runtime checks an order-independent fingerprint of the prompt, choices and keys before using extracted reviews. Choice shuffling does not affect tiers. Missing or changed metadata falls back to the wording/lure/`b` rule; it cannot bypass a collect gate. Choose-two items currently have no independent stored review and use that fallback.

`tests/t7-tiers.test.ts` compares the runtime bank's counts against `docs/t7-tier-counts.json`. After an intentional content/rule change, inspect `tierCounts(bank())`, review the changed classifications, and update that fixture and this table together.

## Development, confirmation and scheduling

Development retains the existing local-evidence rule; easy and medium answers count normally. For a T7 skill with **at least five hard items**, confirmation also needs **two correct distinct items among its last three distinct hard target items**, with at least one correct answer on a due or nearly due spaced review (the existing final-quarter window, at least half a day since the prior review). Repeating one item replaces its old entry rather than counting it twice. Components and embedded reviews cannot supply another skill's hard-target evidence. The existing day/week review gaps and lapse rules still apply.

The scheduler prefers easy while fewer than two of the last five target answers are correct, medium at two or three, and hard at four or five. Reviewing/confirmed skills prefer hard. Each tier away costs 1.2 scheduler score points; existing source order, safety floors, remediation, and passage limits still apply. This is a preference, not an acquisition gate.

With **fewer than five hard items**, confirmation falls back to the existing rule. The table marks these skills. Rules version 4 moves earlier T7 confirmations lacking the required hard evidence back to reviewing, keeping development and schedules. It leaves version-3 progress below T7 unchanged.

## Clocks and module behavior

Only `strategy.on-the-clock@T6` and `@T7` have per-item limits in ordinary practice:

`round(clamp(1920 / 27 + (passageWords − 120) / 5, 45, 180))` seconds.

That is 71 seconds at 120 words, with passage-length adjustment at 300 words/minute. The timer begins when the question appears, after its tip; the persisted wall-clock deadline survives refresh and keeps running while hidden. The first answer stops assessment timing. An unanswered deadline or late click records one valid miss, awards no XP, shows the explanation, and offers Next. Expiry is also checked when reopening or finishing a session. Other practice questions remain untimed.

The home screen offers the optional final module only when **every T7 target with served questions is confirmed**, including its hard evidence where required. Tests can explicitly opt into a developed-only fixture if no T7 skills are confirmed; the production UI never uses that option. Taking or passing a module is not an acquisition prerequisite.

The module draws 27 distinct, single-answer, medium/hard T7 items. Its domain mix approximates [College Board's published Reading and Writing proportions](https://satsuite.collegeboard.org/k12-educators/about/alignment/reading): 7 information and ideas (26%), 8 craft and structure (28%), 5 expression of ideas (20%), and 7 standard English conventions (26%). The 32-minute/27-question pace follows the same specifications.

Mapping: details, central ideas, inference, argument, quantitative evidence and sequence/cause → information; vocabulary, structure, purpose/point of view and cross-text comparison → craft; `compare.synthesis` and `sentences.transitions` → expression; conventions → conventions. These are the app's existing tasks, including its reading-based transition questions, not a complete standardized SAT form. Strategy drills and choose-two items remain in ordinary practice.

The first 13 use a 3/4/3/3 mix; the last 14 use 4/4/2/4. Initially both halves alternate medium/hard preference, falling back within each domain as needed. **At least 11/13 correct** redraws only the unseen second half with a hard preference. This is a simple within-module adaptation, not a second 27-question module. Selection is seeded, avoids duplicate items, prefers different original passages, then the requested tier, unseen questions and less-used skills. The fixed domain totals survive adaptation. This bank has no hard conventions items, so that domain uses medium items even on the harder path.

Answers are final and saved immediately; no hints, keys or explanations appear during the module. The timer uses a persisted wall-clock deadline, including across profile switches or app restarts. At expiry or explicit early finish, every unanswered item counts as a miss, exactly once. Reopening an expired module shows its saved score on Home.

Each scored answer feeds only the target's review evidence, without changing ability estimates, acquisition counts, XP or remediation. A correct answer updates its review schedule even if early, but **only a genuinely due/nearly due spaced pass adds a confirmation gap or a spaced hard pass**. A miss follows the normal failed-review path: halve the interval (one-day minimum), clear passed gaps, return it to developing two right answers short, and bring dependent reviews forward. Subsequent answers on an already-lapsed target retain hard-item evidence/history without reacquiring it during the test. There is no placement or embedded acquisition credit. Ordinary practice remains available after any result.

Only **27/27** earns the saved “SAT ready” flag. A later module below that clears it; Home shows the latest score. The result screen also reports elapsed time.

## Current served T7 counts

Counts are after the existing screening, deduplication and availability gates. `central.theme@T7` (7 source questions) and `words.same-meaning@T7` (2) remain unavailable under the pre-existing minimum-eight gate; they do not block the module and are not represented as mastered. `conventions.modifiers@T7` now opens with 13 items after its corpus top-up.

**1557 items: 191 easy, 1101 medium, 265 hard; 32 skills; 18 confirmation fallbacks.**

| T7 skill | Easy | Medium | Hard | Confirmation fallback |
|---|---:|---:|---:|---|
| argument.claims-evidence@T7 | 1 | 10 | 0 | Yes: <5 hard |
| argument.evaluate@T7 | 0 | 13 | 0 | Yes: <5 hard |
| central.main-idea@T7 | 1 | 19 | 7 | — |
| characters.interactions@T7 | 14 | 22 | 0 | Yes: <5 hard |
| characters.sequence-cause@T7 | 6 | 62 | 15 | — |
| compare.across-genres@T7 | 0 | 3 | 47 | — |
| compare.cross-text@T7 | 0 | 1 | 22 | — |
| compare.synthesis@T7 | 2 | 2 | 42 | — |
| conventions.agreement@T7 | 14 | 0 | 0 | Yes: <5 hard |
| conventions.commas@T7 | 0 | 11 | 0 | Yes: <5 hard |
| conventions.complete-sentences@T7 | 9 | 16 | 0 | Yes: <5 hard |
| conventions.joining-clauses@T7 | 0 | 13 | 0 | Yes: <5 hard |
| conventions.modifiers@T7 | 2 | 11 | 0 | Yes: <5 hard |
| conventions.possessives@T7 | 9 | 6 | 0 | Yes: <5 hard |
| conventions.verb-forms@T7 | 20 | 1 | 0 | Yes: <5 hard |
| details.cite-evidence@T7 | 11 | 23 | 1 | Yes: <5 hard |
| details.key-details@T7 | 22 | 71 | 9 | — |
| infer.strongest-inference@T7 | 4 | 68 | 19 | — |
| pov.author-purpose@T7 | 0 | 26 | 1 | Yes: <5 hard |
| pov.stated-vs-meant@T7 | 0 | 41 | 3 | Yes: <5 hard |
| sentences.linking-words@T7 | 0 | 49 | 7 | — |
| sentences.sentence-meaning@T7 | 20 | 228 | 20 | — |
| sentences.transitions@T7 | 0 | 19 | 2 | Yes: <5 hard |
| strategy.close-calls@T7 | 0 | 16 | 3 | Yes: <5 hard |
| strategy.find-the-part@T7 | 4 | 20 | 3 | Yes: <5 hard |
| strategy.on-the-clock@T7 | 2 | 17 | 3 | Yes: <5 hard |
| strategy.question-task@T7 | 0 | 12 | 4 | Yes: <5 hard |
| strategy.why-wrong@T7 | 0 | 10 | 8 | — |
| structure.text-structure@T7 | 0 | 84 | 8 | — |
| visuals.quantitative@T7 | 0 | 15 | 5 | — |
| words.multiple-meaning@T7 | 47 | 161 | 30 | — |
| words.word-choice@T7 | 3 | 51 | 6 | — |
