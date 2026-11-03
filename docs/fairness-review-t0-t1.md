# Sweep A — T0/T1 fairness review

Read all 307 mined items, including each full passage, prompt, key, all three lures, evidence, and explanation. Reviewed the four generated T0 families (stated feeling, synonym, two characters, and said-versus-true), all 10 feeling words and 11 synonyms, and their choice-building rules. The idioms and scenes in `phrases.ts` map to T1, not T0; no phrase edits were needed.

| Band | Read | Fixed | Dropped | Unchanged |
|---|---:|---:|---:|---:|
| T0 | 111 | 27 | 3 | 81 |
| T1 | 196 | 29 | 3 | 164 |
| Total | 307 | 56 | 6 | 245 |

Fixed counts include items improved only by a passage cleanup, counted once. Generated content is counted separately: four T0 families reviewed, two families changed, none dropped.

`/tmp/sweep-a-overrides.json` contains only 53 new/replacement entries: 47 fixes and six drops. Each replacement preserves the current skill target and all still-applicable fields, including earlier retags. Where an earlier override produced the reviewed item, its original match guard is retained so the replacement can apply on collection. Other entries match the reviewed bank version.

Direct edits: `src/content/generator.ts`, `src/content/words.ts`, `tests/generator.test.ts`, and light passage edits in `src/content/mined/T0.json`, `T1.json`, and `bank.json`. The bank’s only item-field edits are the two evidence remaps required by removing a passage heading. All other question fixes and drops remain in the separate override patch. Passage edits are recorded in `edits`; readability metadata was recomputed with the mining pipeline’s helper. No story content was invented. A future full re-mine would need to preserve these curated passage edits.

Validation: 108 tests passed (`tests/mined.test.ts` and `tests/generator.test.ts`) in `/tmp/sweep-a-validation`, an isolated copy containing the merged overrides and patched bank. TypeScript passed. Every patch passed the existing choice, giveaway, length, and wording-readability checks; guard validity, unchanged targets, unique choices, and evidence references were checked too. Semantic comparison confirmed that direct bank edits are limited to the eight logged passages and required evidence remaps. `git diff --check` passed. `overrides.json` is byte-for-byte unchanged from HEAD. No mining pipeline or commit was run.

## Item changes

- T0 `mcguffey-eclectic-primer-t0-002-q1` — FIX: Replace positional word trivia with the relationship between the two named animals.
- T0 `mcguffey-eclectic-primer-t0-011-q1` — FIX: Make every choice answer who ran, without a second choice naming the lad in a contradictory sentence.
- T0 `mcguffey-eclectic-primer-t0-042-r2-q1` — FIX: A cat on a mat could also see that mat; replace the overlapping location lure with another animal.
- T0 `mcguffey-eclectic-primer-t0-042-q1` — FIX: A mat need not be a rug; use an equivalent location without assuming its material.
- T0 `mcguffey-eclectic-primer-t0-050-q1` — FIX: The cat can get the eggs, so seeing the eggs is defensible; replace that lure.
- T0 `mcguffey-eclectic-primer-t0-080-q1` — FIX: Being in the sun overlaps with by day; use nonoverlapping time choices.
- T0 `mcguffey-eclectic-primer-t0-119-r1-q1` — FIX: What is that can mean the same question as what is it; replace it.
- T0 `mcguffey-first-reader-t0-012-q1` — FIX: Feeding the hen can include looking at it; ask which animal Ned fed so every lure is distinct.
- T0 `mcguffey-first-reader-t0-024-r1-q1` — FIX: Helping Nell cook is plausible; replace that lure with different requested things.
- T0 `mcguffey-first-reader-t0-037-q1` — FIX: Hot is not equivalent to merely warm; preserve the degree of heat.
- T0 `mcguffey-first-reader-t0-039-q1` — FIX: Tom may be a friend; replace that defensible lure with a different person.
- T0 `mcguffey-first-reader-t0-044-q1` — FIX: Being with Tom does not mean being next to him; paraphrase the relationship accurately.
- T0 `mcguffey-first-reader-t0-078-r1-q1` — FIX: The sun does make heat; ask about its light and use clearly wrong light descriptions.
- T0 `mcguffey-first-reader-t0-089-q1` — FIX: Keeping rain away is also plausible for trees; replace it with the opposite of making shade.
- T0 `mcguffey-first-reader-t0-128-q1` — FIX: Blew and blew also conveys a long time; replace that overlapping lure.
- T0 `mcguffey-first-reader-t0-129-q1` — FIX: Not obeying does not mean speaking the word no; use the actual meaning.
- T0 `mcguffey-second-reader-t0-005-q1` — FIX: A breeze adds an unsupported gentle strength to wind; paraphrase only the stated temperature.
- T0 `mcguffey-second-reader-t0-009-r1-q1` — FIX: A story in a new book may also be new; remove that defensible lure.
- T0 `mcguffey-second-reader-t0-012-q1` — FIX: A mat need not be a rug; ask about asleep using the equivalent sleeping.
- T0 `mcguffey-second-reader-t0-018-q1` — FIX: Home need not be a house; use the equivalent place where he lives.
- T0 `mcguffey-second-reader-t0-042-r1-q1` — FIX: Jessie laughed is also true; make every choice contain two actions, within the T0 length cap.
- T0 `mcguffey-second-reader-t0-043-r2-q1` — FIX: All day can include all morning; only makes the shorter duration clearly wrong.
- T0 `mcguffey-second-reader-t0-058-q1` — FIX: An hour or two does not mean a few hours; retain the exact time range.
- T0 `mcguffey-second-reader-t0-080-q1` — DROP: The cut sentence never says what George had not done; only copying an incomplete denial is possible.
- T0 `aesop-for-children-t0-004-q1` — FIX: Cannot leave home does not establish being inside a house; avoid inventing a building.
- T0 `aesop-for-children-t0-021-q2` — FIX: Remove the confusing before them from the prompt and ask about the stated action.
- T0 `aesop-for-children-t0-088-q1` — DROP: An isolated figurative warning about losing body parts has no context for a literal T0 question; giving a finger also makes the finger lure defensible.
- T0 `aesop-for-children-t0-111-r2-q1` — DROP: The isolated archaic divide the spoil has no context identifying what is shared; an age-appropriate meaning cannot be recovered without adding story content.
- T1 `mcguffey-first-reader-t1-014-q1` — FIX: Going to get Mary does not establish getting her; retell both stated events and remove the partial true lure.
- T1 `mcguffey-first-reader-t1-022-r2-q1` — FIX: Gray hair can also be worn; ask what grandma puts on to read, which identifies the glasses.
- T1 `adventures-of-johnny-chuck-t1-008-r2-q1` — FIX: The passage gives an accusation, not an established fact about Jimmy.
- T1 `adventures-of-johnny-chuck-t1-015-r1-q1` — FIX: A stone wall can be a hiding place; replace the overlapping purpose with distinct destinations.
- T1 `adventures-of-peter-cottontail-t1-008-r2-q1` — FIX: Thoughtfully supports thinking hard as well as scratching his head; replace that true lure and complete the chin choice.
- T1 `adventures-of-reddy-fox-t1-016-r2-q2` — FIX: Had climbed out puts the climb before everybody looked; the original key and explanation reversed the event order.
- T1 `aesop-for-children-t1-002-q1` — FIX: For the moment he forgot describes confusion on waking, not a separate later act of forgetting.
- T1 `blacky-the-crow-t1-003-q1` — DROP: The excerpt never identifies what there might be three of; faster wingbeats could show fear as well as excitement.
- T1 `blacky-the-crow-t1-029-r1-q2` — FIX: I guess makes uncertainty about shooting defensible; replace that lure.
- T1 `blacky-the-crow-t1-029-r1-q3` — FIX: There is no he in the first sentence, and a young boy is also the key; locate the actual pronoun and replace the overlapping lure.
- T1 `burgess-animal-book-t1-045-q1` — FIX: Reddish and black can describe the stated coat and dark spots too; use an unambiguously different coat.
- T1 `burgess-bird-book-t1-028-q1` — FIX: Use the spatial in front of instead of the confusing before.
- T1 `fifty-famous-people-t1-023-q1` — FIX: The original one-event retell competed with the true climb-to-the-hills lure; all choices now retell two events.
- T1 `fifty-famous-people-t1-035-q1` — FIX: Thought more of means valued more, not simply liked; preserve the comparison.
- T1 `fifty-famous-people-t1-037-r2-q1` — FIX: Pride is defensible when the king is pleased with Cyrus; replace that overlapping feeling.
- T1 `fifty-famous-people-t1-048-q1` — FIX: Chickens are birds, so flying to nests can overlap with the first sentence; replace that lure.
- T1 `mcguffey-third-reader-t1-005-r1-q2` — DROP: The drama label introduces a cut reply with no preceding question or referent for any; removing the orphan reply would leave too little text for T1.
- T1 `mcguffey-third-reader-t1-012-q1` — FIX: Going home can also mean going far away; replace that compatible destination.
- T1 `mcguffey-third-reader-t1-016-r1-q3` — FIX: Remove the passage heading and paragraph number; remap evidence from s3 to the remaining sentence s1.
- T1 `mcguffey-third-reader-t1-016-q1` — FIX: Remove the passage heading and paragraph number; remap evidence from s3 to the remaining sentence s1.
- T1 `mcguffey-third-reader-t1-030-q1` — DROP: The excerpt ends at Henry’s speaker label before his speech; removing the broken turn leaves only a nine-word sentence, below this T1 slice.
- T1 `mcguffey-third-reader-t1-041-r1-q1` — FIX: Tired after a long ride is plausible; ask specifically about temperature.
- T1 `mother-west-winds-children-t1-013-q1` — FIX: Out all night is also true at an earlier time; specify now to disambiguate the question.
- T1 `old-granny-fox-t1-006-q1` — FIX: Lost her senses means not thinking clearly, rather than being unable to think at all.
- T1 `old-granny-fox-t1-009-q1` — FIX: The excerpt supports continuing to move but never establishes swimming; do not infer a mode of travel from Quacker.

## Light passage edits

- T0 `mcguffey-first-reader-t0-120` (1 item) — corrected final punctuation on a direct question: period → question mark.
- T0 `tale-of-tom-kitten-t0-001` (1 item) — removed an illustration-dependent parenthesis: (this one is Moppet).
- T1 `fifty-famous-stories-retold-t1-036` (1 item) — rejoined a printed syllable split: moun-tain → mountain.
- T1 `fifty-famous-stories-retold-t1-057` (2 items) — rejoined a printed syllable split: with-ered → withered.
- T1 `mcguffey-third-reader-t1-016` (2 items) — removed the lesson heading HARRY AND ANNIE. and paragraph number 1.. Evidence remapped from `s3` to `s1` for both items.
- T1 `mcguffey-third-reader-t1-034` (1 item) — removed a trailing paragraph number: 4..
- T1 `mcguffey-third-reader-t1-038` (2 items) — removed a trailing paragraph number: 8..
- T1 `old-granny-fox-t1-024` (1 item) — corrected a joined word: everyone of → every one of.

## Generated-content changes

- `src/content/generator.ts` — Synonym prompts explicitly ask for the same-meaning word instead of any compatible feeling; reported-speech prompts ask what the character says, with three-word choices, rather than claiming to know what the speaker thinks.
- `src/content/words.ts` — Exclude happy/tired for relaxed/peaceful; exclude angry/worried/scared/embarrassed for unhappy; exclude calm for sleepy. Existing happy/excited and scared/worried exclusions remain.
- `tests/generator.test.ts` — Add regression checks for relaxed/peaceful lures and concise, accurate reported-speech questions; the existing multi-seed tests also check choice counts, uniqueness, and evidence.
