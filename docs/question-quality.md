# Question-quality pass (overrides)

Date: 2026-11-01. Branch `question-quality`. Deliverable: `src/content/mined/overrides.json`, which `--collect` applies last (an entry applies only when the item's current prompt and answer match the version the fixer saw).

**How it was made.** 25 headless Codex agents (`gpt-6-astra`, xhigh, ~2.5M tokens) each read about 130 items against their full passages, plus the band's adversarial-audit notes (docs/adversarial-review.md). They made a keep, fix or remove decision on every one of the 3,001 live items in the d76f40c bank, excluding passages in `excluded.json`. The rules: one defensible key; three close-but-wrong lures that each contradict this excerpt and would tempt a skimmer; no word or length giveaways (the key is the uniquely longest choice in 25-30% of items); a skill tag that matches what the item tests; and no sentence ids in student text. Passages were never edited. Following Mark's caveat, lures were judged by whether a child who read this excerpt would find them tempting, not only by whether a model could guess without the passage, since these texts are in model training data. A validator checked the format. Then a re-collect ran the pipeline's own gates, and a second Codex pass shortened the 98 fixes that tripped code gates (word giveaway, length caps at T0-T1).

## Counts (decisions on the d76f40c bank)

| Band | Items | Kept | Fixed | Removed | Retagged (in fixed) |
|---|---:|---:|---:|---:|---:|
| T0 | 49 | 18 | 29 | 2 | 2 |
| T1 | 216 | 33 | 142 | 41 | 27 |
| T2 | 325 | 51 | 241 | 33 | 26 |
| T3 | 220 | 19 | 174 | 27 | 6 |
| T4 | 119 | 8 | 84 | 27 | 1 |
| T5 | 525 | 47 | 382 | 96 | 26 |
| T6 | 503 | 16 | 449 | 38 | 4 |
| T7 | 1,044 | 62 | 713 | 269 | 12 |
| **All** | **3,001** | **254** | **2,214** | **533** | **104** |

Removals were mostly duplicates and near-duplicates from retries, items whose excerpt lacks the context needed for an honest question, and unfixable two-answer items. At T7 they also include many generic paraphrase items that duplicate a sibling question.

**Applied to passage-mining at 87894ad.** The lead re-mined T0-T4 vocabulary in the meantime. Result: 2,026 overrides applied (0 fail the gates afterward), 490 dropped, 96 stale (the prompt has changed since), and 135 ids no longer exist. The stale and missing ones are newly mined items that this pass never saw. The servable bank goes from 3,133 to 2,643 items.

Skills that cross the 8-item opening line: `central.retell@T1` (9 to 6), `central.main-idea@T5` (8 to 6) and `pov.author-purpose@T7` (11 to 5) close. `words.non-literal@T1` (2 to 10), `words.same-meaning@T1` (4 to 8) and `words.context-clues@T2` (4 to 8) open, because of retags. The three that close need a few targeted mining runs.

Tests: 261 pass and 1 fails, both with and without the overrides. The failing test is `simulation.test.ts` "a weak reader's sessions average 82%", which also fails on passage-mining (79.4% without the overrides, 79.8% with them).

## Ten before/after samples

1. **mcguffey-second-reader-t0-042-q1** (T0, find-stated). Old: key "Jessie jumped and laughed." with lure "Jessie laughed." (also true). New lures: "Jessie jumped and cried." / "Jessie sat and laughed." / "Jessie ran and sang." Each lure now pairs two actions, so only the key matches the text.
2. **mcguffey-eclectic-primer-t0-025-q1** (T0). Old: key "Nat's cap", lure "Nat's hat" (a cap is a hat). New lure: "Nat's bag".
3. **fifty-famous-stories-retold-t2-028-q3** (T2). Old key: the boy is "tending the geese and wading" (the text says the geese were wading). New key: "Looking after a flock of geese." New lures: "Looking for the king's book." / "Picking grass for the geese." / "Wading with geese in the brook."
4. **fifty-famous-people-t2-005-r1-q3** (T2, fact/opinion). Old: rejected "People said he wrote the verses," which the text states. New: "Which fact about Henry's work does the writer give?" Key: "It was not written as a poem." Lures: printed in the newspaper / the funniest poem / should have been saved.
5. **burgess-bird-book-t2-002-q2** (T2). Old: "Is this fact or opinion? 'They show good taste.'" could be answered without reading. New: "Which opinion does Jenny give about the birds?" Key: "Their plain colors show good taste." The lures are a stated fact and two plausible but unstated opinions.
6. **kidnapped-t5-005-r1-q1** (T5, figure-out). Old: blamed Mr. Riach for an admission the sailor makes, and pointed to "sentence 11". New: "What can readers infer about the sailor who brings the narrator his medicine?" Key: his care now contrasts with his earlier force. The lures are close misreadings.
7. **swiss-family-robinson-t5-018-q3** (T5). Removed. It duplicates `-r1-q1`, and its lure "wild water hog" is another name for the keyed capybara.
8. **jungle-book-t5-007-q2** (T5, strongest-inference). Removed. The text states the "inferred" confidence outright, and the item duplicates a retained cause question.
9. **great-expectations-t7-006-r1-q1** (T7). Old lure "He suspected a near relation of his sister" was also true, because he is that relation. New lures: obligations put him beyond suspicion / George Barnwell was involved / the others already knew the culprit.
10. **persuasion-t7-003-q2** (T7). Old key wrongly said both women were later kept from learning of the events. New key: "Mrs Croft was abroad accompanying her husband, while Mary was away at school and was later prevented from learning what had happened." The new lures each misplace one of the two women.
