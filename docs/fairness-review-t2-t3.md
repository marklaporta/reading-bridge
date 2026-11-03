# Sweep B: T2–T3 fairness review

Read every passage, prompt, key, and lure for all 610 T2/T3 bank items in band/difficulty order, including the items without a current serving difficulty at the end of each band. Readability decisions used the requested grade-2 reader, age 6–8.

| Band | Read | Fixed in delta | Dropped in delta | No item override |
|---|---:|---:|---:|---:|
| T2 | 343 | 58 | 1 | 284 |
| T3 | 267 | 73 | 10 | 184 |
| **Total** | **610** | **131** | **11** | **468** |

Fixed counts include required evidence updates after passage repairs: 10 T2 and 16 T3 entries change only evidence. Three additional T1 entries update evidence for the assigned McGuffey repairs; they are outside the 610-item counts. Passage-only corrections can also benefit items with no override.

Prepared 145 delta entries: 134 sets (131 in the slice plus 3 T1) and 11 drops. Existing override guards and applicable edits are preserved. Every retained item keeps its original skill target and band.

Repaired 49 canonical passages (3 T1, 20 T2, 26 T3) and 10 paired-text copies, with light edits recorded in `edits`. This changes 55 bank passage records because some canonical texts appear only inside pairs. Two copied corrections also reach T4 pairs; their questions are unchanged. Restored dialogue comes from the local Gutenberg source files; no story events were invented.

Files changed in the worktree: `src/content/mined/T1.json`, `T2.json`, `T3.json`, and `bank.json`. Recomputed text metrics for repaired passages. The bank item array is unchanged: merge `/tmp/sweep-b-overrides.json` with the other reviewer’s delta before collection/use, so the remapped evidence accompanies these passage edits.

Validation: all 145 overrides apply to their guarded input versions, with 0 stale/missing guards and 0 failures in the choice, duplicate-choice, lure-type, wording, length, giveaway, kind, skill-preservation, and evidence checks. The temporary merged bank passes `npx vitest run tests/mined.test.ts --root /tmp/sweep-b-validation-hy3_rie6 --configLoader runner` (8/8 tests). `git diff --check` passes. The runner loader avoids a sandbox-denied Vite config cache write. No long pipeline or commit was run.

`overrides.json` remains unchanged: SHA-256 `f91a7021a4f4dbd314df56cd766f7baaec21fc9e9477a39d272cd48a81dad08c`.

## Item changes

- **FIX T2** `adventures-of-peter-cottontail-t2-002-r1-q1` — The prompt repeats the idiom and adds a needless teller question; ask the stated detail in plain language.
- **FIX T2** `mcguffey-third-reader-t2-001-q2` — Remapped evidence after repairing the passage text.
- **FIX T2** `adventures-of-reddy-fox-t2-003-r2-q2` — The absolute ban lure can sound equivalent to the stated instruction; use a clearly different instruction.
- **FIX T2** `mcguffey-eclectic-primer-t2-002-r2-q2` — Both seeing the logs and walking in shade are possible on this trip; ask for the named place with distinct locations.
- **FIX T2** `mcguffey-first-reader-t2-e002-q1` — Remapped evidence after repairing the passage text.
- **FIX T2** `mcguffey-third-reader-t2-003-q3` — Remapped evidence after repairing the passage text.
- **FIX T2** `fifty-famous-stories-retold-t2-032-r1-q1` — Remove the meaningless phrase on his own from the question about the prison rule.
- **FIX T2** `mcguffey-second-reader-t2-001-r2-q2` — Remapped evidence after repairing the passage text.
- **FIX T2** `fifty-famous-people-t2-040-r1-q1` — Before includes the earlier flight from foes; anchor the question to the moment the ant appears.
- **FIX T2** `adventures-of-peter-cottontail-t2-002-r2-q3` — The broad feeling question makes hunger a defensible lure; tie the inference to the twinkling eyes.
- **FIX T2** `mcguffey-third-reader-t2-002-r1-q1` — Remapped evidence after repairing the passage text.
- **FIX T2** `fifty-famous-people-t2-007-r2-q2` — Anger at the brother is defensible after his criticism; replace that lure with a clearly unsupported feeling.
- **FIX T2** `fifty-famous-people-t2-020-r1-q2` — The fly and available materials can also be read as reasons; use lures that do not describe contributing events.
- **FIX T2** `blacky-the-crow-t2-002-q1` — Right after skips the climb down and does not test story parts; ask about the ending while preserving the skill.
- **FIX T2** `burgess-bird-book-t2-027-r2-q2` — The no-food-nearby lure is a defensible cause, and chiefly eating bugs does not mean never eating seeds.
- **FIX T2** `burgess-bird-book-t2-013-r1-q3` — The original key turns sequence into cause without support; ask about the praise that his watching explains.
- **FIX T2** `fifty-famous-people-t2-012-r2-q1` — Lucky is also supported by the mother’s words; replace it with an unsupported trait. Remapped evidence after repairing the passage text.
- **FIX T2** `aesop-for-children-t2-017-q2` — The excerpt never identifies the trapped animal as a fox; avoid requiring missing story context.
- **FIX T2** `mcguffey-first-reader-t2-002-r1-q2` — The passage never says Ponto caused the loss; ask about the supported cause of the search.
- **FIX T2** `old-granny-fox-t2-006-r2-q1` — Curiosity about the plan can coexist with excitement; replace that lure with a conflicting feeling.
- **FIX T2** `blacky-the-crow-t2-002-r2-q1` — Fear of the mother bird and enjoyment of climbing remain possible; focus on returning the egg and remove those motives.
- **FIX T2** `burgess-bird-book-t2-027-r2-q3` — The general need to find food competes with the vague key; state the actual main idea clearly.
- **FIX T2** `mcguffey-third-reader-t2-003-q2` — Remapped evidence after repairing the passage text.
- **FIX T2** `fifty-famous-people-t2-012-r2-q3` — Remapped evidence after repairing the passage text.
- **FIX T2** `adventures-of-peter-cottontail-t2-002-r2-q2` — Sleeping through winter is a defensible motive for Johnny’s eating; use a different goal.
- **FIX T2** `aesop-for-children-t2-017-r2-q2` — The opening is too small for the full animal, so that lure is also defensible.
- **FIX T2** `fifty-famous-people-t2-014-r1-q2` — Everything is vague and helping the king is a plausible second reason; specify the urgent request.
- **FIX T2** `burgess-bird-book-t2-024-r2-q1` — The lures add needless clauses and an invented wish; use short, parallel color choices.
- **FIX T2** `burgess-bird-book-t2-017-r1-q1` — Fat does not necessarily mean large; keep the stated description.
- **FIX T2** `fifty-famous-stories-retold-t2-003-q2` — Remapped evidence after repairing the passage text.
- **FIX T2** `adventures-of-peter-cottontail-t2-001-q1` — Remove the hidden sentence number and shorten the meaning choices.
- **FIX T2** `adventures-of-reddy-fox-t2-003-r2-q3` — The ironic rule-breaking suggestion can tempt a careful reader; use clearly conflicting actions.
- **FIX T2** `mcguffey-second-reader-t2-001-r2-q3` — Enjoying the book is compatible with helping; focus the trait question on the helpful action.
- **FIX T2** `mcguffey-third-reader-t2-003-r1-q2` — Remapped evidence after repairing the passage text.
- **FIX T2** `mcguffey-third-reader-t2-002-r1-q2` — Remapped evidence after repairing the passage text.
- **DROP T2** `story-of-miss-moppet-t2-001-r1-q3` — The excerpt gives no clear cause for the Mouse’s approach; feeling braver, curiosity, and wanting to help are all plausible. No distinct supported cause question remains beyond the sequence item.
- **FIX T2** `old-granny-fox-t2-006-r2-q2` — A trick that will anger Bowser can be mean as well as clever; focus on what Reddy’s praise supports.
- **FIX T2** `fifty-famous-people-t2-017-r2-q1` — An artist working in Florence is also defensible; replace that overlapping description.
- **FIX T2** `fifty-famous-stories-retold-t2-009-r1-q2` — Keeping shoes clean and avoiding mud are also supported reasons; ask specifically about crossing in one step.
- **FIX T2** `burgess-bird-book-t2-013-r2-q3` — Peter’s praise is true and overlaps with Strutter’s view; use beliefs that conflict with his confidence.
- **FIX T2** `aesop-for-children-t2-017-r2-q3` — The point is waiting until no longer full, rather than a general weight-loss instruction.
- **FIX T2** `fifty-famous-stories-retold-t2-014-r2-q2` — Wanting to stay cool is a paraphrase of the keyed reason, so replace it.
- **FIX T2** `old-granny-fox-t2-004-r1-q1` — Feeling stronger or ready to hunt are defensible readings of feeling younger; use conflicting feelings.
- **FIX T2** `burgess-bird-book-t2-001-r1-q2` — Enjoying fighting and helping Bully are also supported motives; ask for the direct effect of blocking the door.
- **FIX T2** `burgess-bird-book-t2-001-r2-q3` — Trying to take over the house is also supported; remove that lure.
- **FIX T2** `fifty-famous-stories-retold-t2-001-r2-q3` — Canute’s commands do not establish that he believes he can control the sea; test the supported officers’ motive instead.
- **FIX T2** `burgess-bird-book-t2-015-r2-q3` — The text gives two possible causes, not a certain escape; preserve both possibilities.
- **FIX T2** `burgess-bird-book-t2-010-r1-q2` — Wanting to get the string overlaps with helping his wife free it; replace that lure.
- **FIX T2** `fifty-famous-people-t2-006-r2-q3` — The original key is vague and leaves the missing difference unexplained; use the supported inference about rarely tasting candy.
- **FIX T2** `pair-toy-price-value-t2-q1` — Comparing a view to an object and calling the whistle poor is unclear for young readers; compare reactions to costly toys. Remapped evidence after repairing the passage text.
- **FIX T2** `burgess-bird-book-t2-001-r2-q1` — Sitting in the doorway is also true; ask about the stated preference and give distinct preferences.
- **FIX T2** `fifty-famous-people-t2-017-r2-q3` — Wanting the boy to become great is a plausible second reason; ask specifically what supports the father’s confidence.
- **FIX T2** `fifty-famous-people-t2-038-r1-q3` — The king’s wish to summon Carl is also an indirect cause; ask for the sound that wakes him.
- **FIX T2** `fifty-famous-people-t2-023-r2-q3` — Visiting for a while overlaps with staying; replace that lure.
- **FIX T2** `adventures-of-reddy-fox-t2-001-r1-q3` — Name the actor so the action choices answer the prompt directly.
- **FIX T2** `aesop-for-children-t2-022-r2-q3` — Finding a job one can do is also a lesson in the Fox’s advice; focus the lesson on proving a claim.
- **FIX T2** `old-granny-fox-t2-004-r1-q3` — Hunger is defensible from bolting down the fish; replace that lure with an unsupported trait.
- **FIX T2** `fifty-famous-stories-retold-t2-003-r1-q3` — Trouble directly states a problem; synonyms do not turn stated information into inference. Remapped evidence after repairing the passage text.
- **FIX T2** `mcguffey-third-reader-t2-001-q3` — Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-004-r1-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-012-r1-q1` — The new floor covers the existing egg; it is not said to prevent later laying. Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-022-r1-q3` — Remapped evidence after repairing the passage text.
- **DROP T3** `five-children-and-it-t3-001-r1-q2` — The cut excerpt omits the magical wish and trapping context needed to follow the talk about gold and the Sammyadd; a light edit cannot make it self-contained for this band.
- **FIX T3** `fifty-famous-stories-retold-t3-004-r2-q1` — Frame the impossible ride as the shepherd’s advice, rather than as a factual instruction.
- **FIX T3** `pinocchio-t3-004-q2` — Remove the hidden sentence number from the pronoun question.
- **FIX T3** `burgess-bird-book-t3-022-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-012-r1-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `old-granny-fox-t3-002-r2-q1` — Staying home to rest is consistent with not going, so replace overlapping choices.
- **FIX T3** `wind-in-the-willows-t3-007-r2-q1` — The original treats Toad’s sarcastic denial as his actual belief; ask whose view he reports.
- **FIX T3** `fifty-famous-people-t3-008-r2-q1` — Only the child already standing in the middle follows this rule; make the role clear.
- **FIX T3** `fifty-famous-stories-retold-t3-020-q1` — Hunting game also happened earlier; anchor the search to the ride home.
- **DROP T3** `just-so-stories-t3-002-r1-q1` — The excerpt depends on missing letter drawings (12) and (13), and has omitted dialogue; text-only light edits cannot supply the visual meaning.
- **FIX T3** `fifty-famous-people-t3-022-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `fifty-famous-people-t3-004-r2-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `fifty-famous-stories-retold-t3-027-r2-q1` — Candles at the carpet’s corners are also defensible objects on it; ask about the stated arrangement.
- **DROP T3** `mcguffey-fourth-reader-t3-002-q1` — This elocution exercise depends on damaged pronunciation/inflection notation and is not a coherent comprehension passage for this band.
- **FIX T3** `burgess-bird-book-t3-023-r1-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-018-r1-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `fifty-famous-stories-retold-t3-016-q2` — Remapped evidence after repairing the passage text. Use the same modern spelling Caesar as the passage.
- **FIX T3** `heidi-t3-002-r1-q2` — Unusual summons is needlessly hard wording, and wanting to look nice is a plausible added motive.
- **FIX T3** `winnie-the-pooh-t3-001-r1-q2` — Resting and liking honey can both explain sitting down; ask what the feeling suggests without those overlapping causes. Remapped evidence after repairing the passage text.
- **FIX T3** `fifty-famous-stories-retold-t3-016-r1-q1` — Remapped evidence after repairing the passage text. Use the same modern spelling Caesar as the passage.
- **FIX T3** `fifty-famous-stories-retold-t3-016-r1-q2` — Caesar staying calm also happens during the storm; ask specifically about its effect on the captain. Remapped evidence after repairing the passage text.
- **DROP T3** `five-children-and-it-t3-001-r1-q1` — The cut excerpt omits the magical wish and trapping context needed to follow the talk about gold and the Sammyadd; a light edit cannot make it self-contained for this band.
- **FIX T3** `fifty-famous-stories-retold-t3-027-r2-q2` — Knowing dancing makes Wilhelm happy is too close to hoping to cheer him; use distinct motives.
- **DROP T3** `five-children-and-it-t3-001-r2-q3` — The cut excerpt omits the magical wish and trapping context needed to follow the talk about gold and the Sammyadd; a light edit cannot make it self-contained for this band.
- **FIX T3** `aesop-for-children-t3-005-r2-q2` — The late hour overlaps with his all-day tiredness; use distinct causes and cite the causal chain.
- **FIX T3** `adventures-of-johnny-chuck-t3-001-r1-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `fifty-famous-stories-retold-t3-015-r1-q2` — Use the same modern spelling Caesar as the passage.
- **FIX T3** `andersens-fairy-tales-t3-002-r2-q2` — The tree blocking the path is also a defensible reason; replace it with a different event.
- **FIX T3** `five-children-and-it-t3-002-r3-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `winnie-the-pooh-t3-001-r2-q3` — The funny feeling is hunger rather than its cause; state the inference accurately. Remapped evidence after repairing the passage text.
- **DROP T3** `just-so-stories-t3-002-r3-q2` — The excerpt depends on missing letter drawings (12) and (13), and has omitted dialogue; text-only light edits cannot supply the visual meaning.
- **FIX T3** `andersens-fairy-tales-t3-003-r3-q2` — Remove the hidden sentence id from the pronoun question.
- **FIX T3** `five-children-and-it-t3-002-r1-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `heidi-t3-001-r1-q2` — The clothing and broken rule also cause anger; ask which plan sparks the renewed reaction. Remapped evidence after repairing the passage text.
- **FIX T3** `heidi-t3-001-r2-q3` — Several listed facts can contribute to anger; ask about the specific plan that brings the renewed reaction. Remapped evidence after repairing the passage text.
- **DROP T3** `just-so-stories-t3-002-r1-q3` — The excerpt depends on missing letter drawings (12) and (13), and has omitted dialogue; text-only light edits cannot supply the visual meaning.
- **FIX T3** `blacky-the-crow-t3-002-r2-q1` — Blacky watches the farmers arrive and begin work in the field, not leave it.
- **FIX T3** `blacky-the-crow-t3-002-r3-q1` — The first action after spotting them is looking sharply; include it instead of skipping straight to the sigh.
- **FIX T3** `pinocchio-t3-005-r2-q3` — Waking the whole house is an explicitly stated second reason; ask about the cause of his impatience.
- **FIX T3** `black-beauty-t3-001-r2-q3` — Another waiting customer can describe the same woman; name a distinct person.
- **FIX T3** `fifty-famous-people-t3-004-r1-q3` — With the calf reveal restored, ask about the supported cause of shame; running to tell his mother also had a plausible second motive. Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-012-r1-q3` — Repeated attempts and never building a nest are not established; infer what the new floor lets Sunshine do. Remapped evidence after repairing the passage text.
- **FIX T3** `fifty-famous-people-t3-004-r1-q2` — Remapped evidence after repairing the passage text.
- **DROP T3** `mcguffey-fourth-reader-t3-002-r1-q2` — This elocution exercise depends on damaged pronunciation/inflection notation and is not a coherent comprehension passage for this band.
- **DROP T3** `mcguffey-fourth-reader-t3-002-r2-q3` — This elocution exercise depends on damaged pronunciation/inflection notation and is not a coherent comprehension passage for this band.
- **FIX T3** `burgess-bird-book-t3-008-r1-q1` — Keeping the nest safe can describe the purpose of the promise; use a distinct action instead.
- **FIX T3** `burgess-bird-book-t3-008-r1-q3` — The target is cause and effect, but the original only asks for order; ask about the effect of the promise.
- **FIX T3** `pair-keeping-secrets-t3-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `heidi-t3-003-r3-q1` — Remove the hidden sentence number from the pronoun question.
- **FIX T3** `burgess-animal-book-t3-001-r3-q3` — Remove the hidden sentence number and trim the pronoun question.
- **FIX T3** `wind-in-the-willows-t3-006-r3-q1` — Remove the hidden sentence number from the pronoun question.
- **FIX T3** `fifty-famous-people-t3-010-r1-q2` — Knowing how to work with his hands does not establish that he did hard labor; preserve the actual description.
- **FIX T3** `fifty-famous-people-t3-010-r1-q3` — The excerpt never explains why guests did not come; infer the mismatch between the prepared feast and its outcome.
- **FIX T3** `andersens-fairy-tales-t3-002-q2` — Growth over two winters is not a moment just before the hare moves; ask for the clear change over time.
- **FIX T3** `fifty-famous-people-t3-002-r2-q3` — Ease of description is a defensible reason for choosing a familiar object; replace that lure.
- **FIX T3** `fifty-famous-people-t3-004-r3-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `winnie-the-pooh-t3-001-r3-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `wind-in-the-willows-t3-006-r1-q2` — Toad is already speeding before the warning, so the original reverses cause and order.
- **FIX T3** `burgess-bird-book-t3-012-q1` — Remapped evidence after repairing the passage text.
- **FIX T3** `heidi-t3-002-r1-q3` — The clothes explain Heidi’s surprise, not why the invitation itself is unusual.
- **FIX T3** `pinocchio-t3-005-r2-q1` — Waking the house is another stated reason for knocking; ask a clear detail about his wait instead.
- **FIX T3** `adventures-of-johnny-chuck-t3-001-r2-q2` — Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-019-r1-q1` — The lesson is not to rely on one kind of clue alone, rather than to ignore what one sees or hears.
- **FIX T3** `fifty-famous-people-t3-007-r1-q3` — Homemade clothes do not reliably establish family wealth, and plain dress is a defensible alternative.
- **FIX T3** `five-children-and-it-t3-002-r2-q3` — The excerpt does not show a plan to trick the Vicar; infer the wish to be heard from the repeated louder calls. Remapped evidence after repairing the passage text.
- **FIX T3** `burgess-bird-book-t3-002-q1` — Shorten the quotation-heavy prompt and remove near-time alternatives to presently.
- **FIX T3** `andersens-fairy-tales-t3-002-r2-q1` — Replace real wishes of the tree that could compete with the key.
- **FIX T3** `burgess-bird-book-t3-019-r1-q3` — Ask about the lesson supported by both misleading sights and sounds; remove partly supported lessons.
- **FIX T3** `burgess-bird-book-t3-003-r2-q2` — The explanation incorrectly claims that the nest location is unstated.
- **FIX T3** `wind-in-the-willows-t3-003-r2-q3` — Describe Rat’s conclusion without claiming that only metal can make a clean cut.
- **FIX T3** `blacky-the-crow-t3-002-r2-q3` — Fear and caution can coexist with bravery; focus on the care shown in Blacky’s plan.
- **FIX T3** `blacky-the-crow-t3-002-r2-q2` — The original inference key was explicitly stated; ask what the planning suggests.
- **FIX T3** `adventures-of-johnny-chuck-t3-005-r1-q2` — Johnny is also watchful, so remove that partly defensible description.
- **FIX T3** `andersens-fairy-tales-t3-002-r2-q3` — Wanting birds to nest in it is part of the tree’s wish; remove competing supported motives.
- **FIX T3** `burgess-animal-book-t3-002-r1-q3` — Early school time is also true; replace that potentially defensible reason.
- **FIX T3** `fifty-famous-stories-retold-t3-015-r1-q3` — Use the same modern spelling Caesar as the passage.
- **FIX T3** `five-children-and-it-t3-002-q1` — Remapped evidence after repairing the passage text.
- **DROP T3** `just-so-stories-t3-002-q2` — The excerpt depends on missing letter drawings (12) and (13), and has omitted dialogue; text-only light edits cannot supply the visual meaning.
- **FIX T3** `winnie-the-pooh-t3-001-r1-q3` — Remapped evidence after repairing the passage text.
- **FIX T3** `wonderful-wizard-of-oz-t3-001-q2` — Remove the sentence-number reference from the child-facing prompt.
- **AUXILIARY T1** `mcguffey-third-reader-t1-005-r1-q2` — Keep the speaker evidence on the sentence that now carries Rose’s prose speech tag. Remapped evidence after repairing the passage text.
- **AUXILIARY T1** `mcguffey-third-reader-t1-016-r1-q3` — Remapped evidence after repairing the passage text.
- **AUXILIARY T1** `mcguffey-third-reader-t1-016-q1` — Remapped evidence after repairing the passage text.

## Passage changes

- `adventures-of-johnny-chuck-t3-001` — Trimmed the discontent reply whose preceding exchange and verse are absent, and reopened the remaining spoken sentence.
- `burgess-animal-book-t3-002` — Repaired syllable splits/OCR: paths though the tall grass → paths through the tall grass.
- `burgess-bird-book-t2-007` — Removed an orphan speech tag left after an omitted verse.
- `burgess-bird-book-t2-029` — Repaired syllable splits/OCR: on anyone of those branches → on any one of those branches.
- `burgess-bird-book-t3-004` — Restored Jenny’s omitted question from the source before Peter answers about snake skins.
- `burgess-bird-book-t3-007` — Restored Peter’s omitted reply about the work of rebuilding a nest from the source.
- `burgess-bird-book-t3-009` — Repaired syllable splits/OCR: straight hack to our nest → straight back to our nest, with spats and streaks → with spots and streaks.
- `burgess-bird-book-t3-012` — Restored the short source exchange naming Sally Sly and Peter’s missing reply about her egg.
- `burgess-bird-book-t3-018` — Restored Peter’s reply and Jenny’s question about singing from the source.
- `burgess-bird-book-t3-022` — Restored Peter’s omitted question from the source before Dotty answers no.
- `burgess-bird-book-t3-023` — Restored Wanderer’s omitted question about being a good neighbor from the source.
- `fifty-famous-people-t2-005` — Trimmed the forward reference to verses omitted from the excerpt.
- `fifty-famous-people-t2-012` — Restored the boy’s missing response to his mother from the source.
- `fifty-famous-people-t3-004` — Restored the omitted reveal that the animal was a calf, and the boy’s reply to his mother, from the source.
- `fifty-famous-people-t3-022` — Restored the merchant’s omitted claim to the tripod from the source.
- `fifty-famous-stories-retold-t1-036` — Repaired syllable splits/OCR: moun-tain → mountain.
- `fifty-famous-stories-retold-t2-001` — Repaired syllable splits/OCR: won-der-ing → wondering.
- `fifty-famous-stories-retold-t2-003` — Restored the abbot’s missing reply from the source and joined shep-herd.
- `fifty-famous-stories-retold-t2-009` — Repaired syllable splits/OCR: hand-some → handsome.
- `fifty-famous-stories-retold-t2-015` — Repaired syllable splits/OCR: fare-well → farewell.
- `fifty-famous-stories-retold-t2-017` — Repaired syllable splits/OCR: Cæ´sar → Caesar, con-quered → conquered.
- `fifty-famous-stories-retold-t2-024` — Repaired syllable splits/OCR: fin-ished → finished, un-der-stand-ing → understanding.
- `fifty-famous-stories-retold-t2-027` — Repaired syllable splits/OCR: Max-i-mil´ian → Maximilian, Ba-va´ri-a → Bavaria.
- `fifty-famous-stories-retold-t2-028` — Repaired syllable splits/OCR: bare-foot-ed → barefooted.
- `fifty-famous-stories-retold-t2-030` — Repaired syllable splits/OCR: Fitz-war´ren → Fitzwarren.
- `fifty-famous-stories-retold-t2-e002` — Restored the pilot’s omitted warning from the source so Ralph’s reply has a speaker to answer.
- `fifty-famous-stories-retold-t3-006` — Repaired syllable splits/OCR: fas-tened → fastened.
- `fifty-famous-stories-retold-t3-012` — Repaired syllable splits/OCR: A-tri → Atri, It-a-ly → Italy, fas-tened → fastened, pol-ished → polished, was, polished → was polished.
- `fifty-famous-stories-retold-t3-015` — Repaired syllable splits/OCR: con-quered → conquered, Cæ-sar → Caesar, may-or → mayor, Cæsar → Caesar.
- `fifty-famous-stories-retold-t3-016` — Restored source sentences identifying the mayor and the missing speaker transition to Caesar; removed pronunciation syllable splits. Also repaired: Cæsar → Caesar, of-fi-cers → officers, an-oth-er → another.
- `fifty-famous-stories-retold-t3-019` — Repaired syllable splits/OCR: Gen´ghis → Genghis, war-rior → warrior, con-quered → conquered.
- `fifty-famous-stories-retold-t3-020` — Repaired syllable splits/OCR: Gen-ghis → Genghis, path-way → pathway, moun-tain → mountain, tric-kling → trickling.
- `fifty-famous-stories-retold-t3-022` — Repaired syllable splits/OCR: pre-tend-ed → pretended, un-der-stood → understood.
- `fifty-famous-stories-retold-t3-023` — Repaired syllable splits/OCR: blind-est → blindest, ex-act-ly → exactly, par-ti-cle → particle.
- `fifty-famous-stories-retold-t3-025` — Repaired syllable splits/OCR: Char-ney → Charney, un-hap-py → unhappy, wrong-ful-ly → wrongfully.
- `five-children-and-it-t3-002` — Restored the source sentence naming Cyril as the speaker and corrected a missing opening quotation mark.
- `heidi-t3-001` — Restored Heidi’s omitted reply about going home from the source.
- `just-so-stories-t3-001` — Closed the missing quotation mark at the end of Tortoise’s speech.
- `mcguffey-first-reader-t2-003` — Repaired syllable splits/OCR: all yon could → all you could.
- `mcguffey-first-reader-t2-e002` — Corrected the OCR full stop inside the dinner invitation and joined the split question.
- `mcguffey-second-reader-t2-001` — Removed lesson numbers, corrected the OCR question mark, and restored Herbert’s omitted offer to make scales from the source.
- `mcguffey-third-reader-t1-005` — Converted the drama label to a prose speech tag and trimmed the sentence whose object is outside the excerpt.
- `mcguffey-third-reader-t1-016` — Removed the lesson heading and paragraph number.
- `mcguffey-third-reader-t2-001` — Removed a page heading, a cut-off sentence and paragraph numbers; modernized shineth to shines.
- `mcguffey-third-reader-t2-002` — Removed the lesson heading and paragraph numbers.
- `mcguffey-third-reader-t2-003` — Removed the lesson heading and paragraph numbers.
- `old-granny-fox-t3-002` — Repaired syllable splits/OCR: everyone of her old bones → every one of her old bones.
- `pinocchio-t3-006` — Trimmed a dangling question from a later scene after the omitted return home.
- `winnie-the-pooh-t3-001` — Restored the omitted source sentence separating Piglet’s and Pooh’s journeys and naming Pooh’s jar of honey.
- `pair-helping-grandmothers-t2` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-toy-price-value-t2` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-polite-greetings-t2` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-hunger-and-unemployment-t2` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-small-creatures-teach-persistence-t3` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-keeping-secrets-t3` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-food-shapes-bird-behavior-t3` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-cheering-friends-t3` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-persist-after-failure-t4` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
- `pair-haste-and-risk-t4` — Propagated the repaired source text into its paired excerpt; updated evidence where sentence numbering changed.
