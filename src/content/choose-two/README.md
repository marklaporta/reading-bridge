# Choose two

60 handwritten questions, ten each at T2–T7, on 30 existing public-domain
passages and pairs from `../mined/bank.json`. No text is rewritten or added;
titles, authors and source URLs come from that bank and are already credited in
`SOURCES.md` at the repository root. The existing passage exclusions still apply.

Each source item has `format: "choose-two"`, two `answers` and two `lures`.
Four choices keep the reading load close to single-answer questions while
reducing a random correct response from 1/4 to 1/6. The loader shuffles all four
and converts the keys to a pair of indices in `question.answer`.

The items cover key details, character motives and interactions, inferences,
comparison, synthesis, and quoted evidence. Each `review` records why both keys
answer the question and why both lures fail, with sentence references to the
unchanged passage. Evidence questions use exact excerpts, including the wrong
choices: being a true quotation does not necessarily support the claim.

`tests/choose-two.test.ts` reuses `choiceProblems`, `lengthProblems`, and
`giveawayProblems` from `scripts/mine/checks.mjs`, verifies all 60 items load,
checks evidence references and quotations, and exercises scoring and timing.
These authored items are a separate source; mining overrides and collection
gates are unchanged.

The UI adds “Choose two.”, permits toggling two selections, and submits only on
Check. A mixed pair is a miss, with no partial credit or XP. Retries give
feedback but do not change the first-attempt record. Expected decision time is
1.5 times the single-answer time; the reading floor includes the instruction
and three actions (two selections and Check). Existing XP rules use that
expected time, and prediction uses the 1/6 guessing floor.
