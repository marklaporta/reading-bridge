# Themed passage runs

Implements item 3 of [the Khan comparison](khan-comparison.md). Topics affect which passage supplies a question, not the skill curriculum or evidence rules.

## Rebuild after mining

Run `npm run topics` after collecting content. `npm run topics -- --check` fails if the checked-in `src/content/topics.json` differs from a fresh build. The script uses the installed esbuild (also used by Vite) to load the actual serving bank, without starting a server or writing a bundle.

The generated file contains 5,115 explicit passage lists, including 2,606 empty lists. It covers all passages in the mined, bridge, strategy, grammar and data banks, plus the serving bank's templates, retellings, variants and pairs. Choose-two items share their source passage's tags. There is no separate literature bank on this branch; discovery includes any future `src/content/*/bank.json` or `items.json` with passages, and the serving-bank pass covers other registered sources. Adding a source without regenerating fails the coverage test.

The source banks, public-domain text, exclusions, mined overrides, question choices and collect gates are unchanged. Tags on a source-bank passage do not make an excluded or unavailable item eligible.

## Deterministic tags and vocabulary

There are 15 fixed topics in `scripts/topics/build.mjs`. A book/title default contributes 4 points: Burgess animal stories → animals, Burgess Bird Book → birds, Fifty Famous People/Stories → history, Aesop → fables, fairy-tale collections → magic, and so on. Burgess's author credit also supplies the animal default outside the Bird Book. A keyword rule adds the number of distinct matching cues in the passage text. It needs two cue matches, or one in texts with fewer than 25 distinct words. Each passage takes the two highest positive scores, with topic-id ties ordered in English. No positive score produces `[]`. Paired texts are read together. Titles supply book defaults; questions and distractors never supply keywords.

Vocabulary is selected from a small, edited candidate list per topic, so proper names and function words cannot win by frequency. The two most common bands for that topic define its vocabulary level. Each selected word must occur in at least two distinct texts in those bands. Counts use document frequency rather than repetitions within a text; identical text copies and multiple questions on one passage count once. Simple plural forms count toward the displayed base word. Only texts that the app can serve contribute to vocabulary statistics.

For each candidate, let `df` be its topic passage count, `Ntopic` the topic's text count, `dfAll` its whole-corpus count, and `Nall` the whole corpus's text count. Rank by:

```
lift = (df / Ntopic) / (dfAll / Nall)
score = log2(1 + dfInCommonBands) * log2(1 + lift)
```

Take up to eight words, breaking score ties alphabetically; fail generation if fewer than six qualify. The generated file retains each word's counts and score for inspection. This corpus yields six to eight words per topic. For example, animals is concentrated in T1/T2 and supplies **tail, forest, bush, fur, den, food**; birds is concentrated in T2/T3 and supplies **nest, wings, tail, throat, feathers, breast, bill, song**. Words such as *burrow* are candidates but are not forced into the card when they lack recurrence at the dominant bands.

### Sample read-through, 2026-11-01

These were checked by reading the passage text, including both halves of the pairs:

| Passage | Tags | Check |
|---|---|---|
| `old-granny-fox-t2-001` | animals | Quacker watches Granny Fox from the water; the Burgess default fits. |
| `bridge-burgess-bird-book-t2-023` | birds | Sprite's wing bars, throat and breast colors. |
| `pair-young-bird-7` | birds, history | Ground-feeding Yellow Wing beside the historical-story collection's eagle and merchant. |
| `pair-small-creatures-teach-persistence-t3` | history, insects | Tamerlane watches an insect; Bruce watches a spider spin a web. |
| `fifty-famous-people-t2-016` | history, pets and farm | A muddy horseman is mistaken for a farmer. |
| `fifty-famous-stories-retold-t2-001` | history, the sea and water | Canute cannot order the tide to stop. |
| `fifty-famous-people-t2-047` | history, weather and seasons | Serving men shelter by a fire during a winter storm. |
| `mother-west-winds-children-t1-012` | animals, plants and gardens | Jack Frost pinches the bushes' leaves in a Burgess story. |
| `fifty-famous-people-t2-033` | history, explorers and travel | Arion boards a ship for Corinth and is driven off course. |
| `fifty-famous-people-t2-019` | history, home and family | Benjamin cares for his sleeping baby sister. |
| `pair-valuing-reading-books-t2` | history, school and friends | A school reader and an account of precious handwritten books. |
| `pinocchio-t3-006` | fairy tales and magic, home and family | Pinocchio gives his clothes money to help the Fairy. |
| `aesop-for-children-t2-003` | fables and morals | The Fox repeatedly fails to reach ripe grapes; *ripe*, *spied* and *vain* fit the text. |
| `gram-conventions-agreement-t7-persuasion-t7-004-p1s1-p` | home and family, pets and farm | Carriage horses transport the household; the short excerpt inherits the novel's family default. |
| `data-life` | science and inventions | Life expectancy measured by the CDC. |
| `lincoln-speeches-and-letters-t5-019` | government and rights | The Constitution, laws and government authority. |
| `walden-t7-006` (also in strategy) | science and inventions | Building materials, invention and experiment; removed a too-broad government default caused by the collection's combined title. |

Book defaults deliberately allow a broader topic than a single scene. Keyword co-tags can describe a secondary subject; they are passage preferences, not a promise that every sentence teaches the topic.

## Run and scheduler behavior

`learner.topicRun` stores the current topic, answered-session count, first-answer count, the last three topics and the active session id. Old saves receive an empty run on load. A session counts on its first submission, including a rapid answer; correcting that submission does not count again. Empty sessions and resumes do not use up a run. These counters do not participate in mastery or accuracy.

A run changes before the next passage after 40 answers, or when a fourth answered session would start. Finishing the current passage can extend the question limit by at most two questions. A new run ranks topics by distinct unread real-text originals on frontier/developing skills at the highest reached band. If that band has no such passages, it uses the nearest band with eligible fresh passages. It avoids the last three topics; if all available topics are recent, it releases the oldest first. With no fresh real passages it leaves the topic empty.

The scheduler first chooses the winning skill using the original candidate scores and source order. For new work only, an unread passage on the current topic can replace that skill's selected item if it is in the same source tier and T7 difficulty tier, within `TOPIC_PREFERENCE_WEIGHT = 0.10` of the original score, and within 0.01 predicted success. One-sentence T0 substitutions must have exactly the same target difficulty. Longer texts may differ by at most 0.05 logits (one thirtieth of the existing difficulty-step cap). Every existing eligibility, difficulty-step and length-step check has already passed. Reviews and remediation receive no preference. Topic substitutions cannot select an already-read original simply to continue the theme.

The session header shows one line: `This week: <topic> — <words>`. There is no topic mastery, separate lesson, quiz or reward.

## Simulation and validation

`node scripts/topics/compare.mjs` reproduces the comparison in `tests/topics-simulation.test.ts`: 40 paired seeds (`101, 202, …, 4040`) per reader, eight sessions of 20 questions. Both arms track topic runs; the control disables only the passage preference. This preserves the pre-change control: its band medians and sub-80% counts were also recorded before implementation. Share counts each new-work passage block once, excludes review/remediation blocks and times with no active topic, and includes any fallback passage the scheduler serves.

The test compares first-entry T1/T2/T3 medians. Unreached bands are censored at question 161 for the paired bootstrap (2,000 deterministic resamples), while the report shows unobserved medians explicitly. A shift is accepted only if its 95% interval overlaps ±3 questions, one passage block; reacher counts must stay within six of 40, and the sub-80% session rate within three percentage points. The deterministic always-right reader also must stay within one block. This checks sampling noise and small changes caused by different passage companions without changing any skill-selection or mastery rule.

The share test requires at least a two-percentage-point gain and a 10% relative gain for each reader, with the paired 95% bootstrap interval excluding zero. These practical and statistical checks are separate from the climb and accuracy checks.

The [machine-readable report](themed-runs-simulation.json) includes counts by band and confidence intervals.

Results (40 seeds per row, 320 sessions per arm; first-entry medians are question numbers):

| Reader | On-topic new passages, before → after | T1 / T2 / T3 medians, before → after | Sessions under 80%, before → after |
|---|---|---|---|
| weak | 10.9% → 14.4% | >160 / >160 / >160 → >160 / >160 / >160 | 52/320 → 50/320 |
| average | 16.9% → 19.5% | 43 / >160 / >160 → 46.5 / >160 / >160 | 24/320 → 23/320 |
| strong | 23.3% → 27.4% | 21 / 33 / 60 → 21 / 33 / 59.5 | 15/320 → 15/320 |
| always-right | 15.8% → 18.4% | 21 / 33 / 57 → 21 / 33 / 57 | 0/320 → 0/320 |

`>160` means fewer than half the readers reached the band within the observation window; it does not estimate how long reaching it would eventually take. The average-reader T2 median is also unobserved when exactly half reach it, since the upper middle observation is censored. The strong-reader T3 median changes by half a question, the always-right climb is identical, and the average-reader T1 change lies within the paired sampling interval. No rule governing skill progression was changed.

At the grade 2–3 border, average readers' T2 on-topic share rises from 14.0% to 20.7%; strong readers' T3 share rises from 36.1% to 47.1%. This is a soft preference, so compulsory bridge work, reviews, remediation, insufficient matching content and question difficulty can all take priority over the topic.

Validation passed: all 348 tests in 36 files, plus `npx tsc --noEmit`, `npx vitest run --configLoader native --no-cache`, `npm run topics -- --check`, and the Vite production build. The existing easing significance test and perfect-reader length-step test retain their original assertions.
