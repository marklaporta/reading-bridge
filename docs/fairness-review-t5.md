# Sweep D — T5 fairness review

Every one of the 519 original T5 bank items was read with its full displayed passage (both texts for pairs), prompt, key, and every lure. No skill target or band was changed.

| Band | Read | Fixed | Dropped | Unchanged |
| --- | ---: | ---: | ---: | ---: |
| T5 | 519 | 102 | 48 | 369 |

Fixed = 50 question/explanation edits plus 52 other items helped by passage repairs. If counting question wording only: 50 fixed, 48 dropped, 421 unchanged. There are 37 repaired T5 source passages.

`/tmp/sweep-d-overrides.json` contains 132 replacement entries: 50 substantive question fixes, 48 drops, and 34 existing overrides carried forward with remapped references. The latter include two T6 pair items and one inactive historical T5 item; those are outside the 519-item review count. Existing override fields and original guards were retained where applicable.

Passage text and evidence changes are in the worktree: T5.json, mined bank/items/work records, paired-excerpt caps, choose-two items, and strategy snapshots/reviews that refer to these same sentences. Restored text comes from the local Gutenberg corpus; light edits are recorded in each passage’s `edits`. The question fixes/drops remain in the handoff JSON for the coordinating reviewer to merge.

## Validation

- All active override guards checked against original writer questions; 83 sets and 48 drops apply, with zero code/choice/giveaway/length gate failures. One already-stale, inactive guard (`fabre-insect-adventures-t5-007-q1`) deliberately stays stale; only its historical evidence was remapped.
- Every prospective mined-bank and choose-two evidence ID resolves; strategy evidence also resolves. Checked 566 original-to-repaired source sentence mappings. Swapped-pair review evidence was remapped with the A/B prefixes reversed.
- In a temporary copy with the proposed overrides and prospective bank merged: `npx vitest run tests/mined.test.ts tests/choose-two.test.ts tests/overrides.test.ts` — 17 tests passed.
- `git diff --check` passes. `src/content/mined/overrides.json` is byte-for-byte unchanged. No commit or long mining pipeline was run.

## Question changes

- **FIX** `a-little-princess-t5-001-r1-q2` — Use child-readable language for the implied benefit without changing the inference.
- **FIX** `a-little-princess-t5-005-q3` — Sadness at Becky’s appearance is also defensible; focus on why Sara is glad to find her there.
- **FIX** `a-little-princess-t5-009-q1` — The threat explains Becky’s immediate departure, while grief for Sara also explains her tears; ask about leaving.
- **FIX** `a-little-princess-t5-025-r1-q2` — Replace abstract adult wording with a clear inference about politeness and anger.
- **FIX** `anne-of-green-gables-t5-013-r1-q2` — Make the inference about obeying an order while keeping a friendship accessible to young readers.
- **DROP** `around-the-world-in-eighty-days-t5-006-r2-q2` — The passage describes a widow being burned alive and her degrading treatment; this cannot be made suitable for ages 7–9 by a light edit.
- **FIX** `around-the-world-in-eighty-days-t5-007-r2-q1` — Replace sentence-number navigation with the actions the child can find in the story.
- **FIX** `around-the-world-in-eighty-days-t5-007-q1` — Identify the judgment by its words rather than an invisible sentence number.
- **DROP** `around-the-world-in-eighty-days-t5-008-r1-q1` — The passage depicts a drugged woman laid beside a corpse on a burning funeral pyre; no light edit makes this scene suitable for ages 7–9.
- **DROP** `around-the-world-in-eighty-days-t5-008-r1-q3` — The passage depicts a drugged woman laid beside a corpse on a burning funeral pyre; no light edit makes this scene suitable for ages 7–9.
- **DROP** `around-the-world-in-eighty-days-t5-008-r2-q1` — The passage depicts a drugged woman laid beside a corpse on a burning funeral pyre; no light edit makes this scene suitable for ages 7–9.
- **FIX** `around-the-world-in-eighty-days-t5-012-r2-q2` — The old key repeats the stated motive; infer the particular bad news he fears while preserving the inference skill.
- **FIX** `around-the-world-in-eighty-days-t5-013-r2-q1` — Remove sentence-number navigation and simplify the inference about the pilot’s surprise.
- **FIX** `around-the-world-in-eighty-days-t5-014-r2-q1` — Keep the distance key faithful to “not one hundred miles” rather than rounding it to a hundred.
- **FIX** `around-the-world-in-eighty-days-t5-017-r1-q1` — Long hours are a stated reason to play cards; ask which other problem the detective is trying to solve.
- **DROP** `around-the-world-in-eighty-days-t5-019-r2-q1` — The excerpt arranges a gun duel and ends with collecting what remains of the men; the scene is unsuitable for this young audience and cannot be repaired with light edits.
- **DROP** `around-the-world-in-eighty-days-t5-019-r2-q3` — The excerpt arranges a gun duel and ends with collecting what remains of the men; the scene is unsuitable for this young audience and cannot be repaired with light edits.
- **DROP** `around-the-world-in-eighty-days-t5-019-q1` — The excerpt arranges a gun duel and ends with collecting what remains of the men; the scene is unsuitable for this young audience and cannot be repaired with light edits.
- **FIX** `around-the-world-in-eighty-days-t5-022-r2-q2` — The excerpt never identifies Fix’s pursuit or target; infer his attitude from his wish to give up, without unseen context.
- **FIX** `around-the-world-in-eighty-days-t5-022-r2-q3` — The men were already unconscious while the engine ran; avoid claiming they fainted after it separated.
- **FIX** `around-the-world-in-eighty-days-t5-023-r2-q2` — Hiding anxiety is attributed to the commander, not Fix; infer worry without adding an unsupported motive.
- **FIX** `around-the-world-in-eighty-days-t5-023-q1` — Remove sentence-number navigation and clarify the distinction between imagined danger and confirmed events.
- **DROP** `around-the-world-in-eighty-days-t5-024-r2-q2` — The passage explicitly discusses suicide and a servant watching his master to prevent it; this is not suitable for the intended young audience without substantial rewriting.
- **DROP** `around-the-world-in-eighty-days-t5-024-q1` — The passage explicitly discusses suicide and a servant watching his master to prevent it; this is not suitable for the intended young audience without substantial rewriting.
- **FIX** `around-the-world-in-eighty-days-t5-025-r2-q2` — Controlling a strong feeling does not necessarily mean hiding it; anchor the inference to the actual reaction.
- **FIX** `fabre-insect-adventures-t5-001-r1-q1` — Henri also cares for the ducks; ask which hen raises them so his role cannot be a second defensible answer.
- **FIX** `fabre-insect-adventures-t5-004-r2-q3` — Sharing food is directly stated; ask for the likely effect of that sharing to retain the inference skill.
- **DROP** `fabre-insect-adventures-t5-005-r2-q1` — The excerpt combines deliberate poisoning of one pet with the distressing decline and death of another; repairing it for ages 7–9 would require substantial rewriting.
- **DROP** `fabre-insect-adventures-t5-005-r2-q2` — The excerpt combines deliberate poisoning of one pet with the distressing decline and death of another; repairing it for ages 7–9 would require substantial rewriting.
- **DROP** `fabre-insect-adventures-t5-005-r2-q3` — The excerpt combines deliberate poisoning of one pet with the distressing decline and death of another; repairing it for ages 7–9 would require substantial rewriting.
- **FIX** `fabre-insect-adventures-t5-007-r2-q1` — Unskilled describes ability, not necessarily a failure to learn; preserve the exact meaning.
- **FIX** `fabre-insect-adventures-t5-009-r2-q1` — The old inference key is directly stated; ask what the narrator learns from having misread the movements.
- **FIX** `fabre-insect-adventures-t5-009-r2-q3` — Knocking an enemy down can also mean flooring it; use a distinct wrong meaning and avoid claiming the fight is finished.
- **FIX** `fabre-insect-adventures-t5-010-q1` — Replace sentence numbers with a clear reference to the Gad-flies and their shelter.
- **FIX** `fabre-insect-adventures-t5-014-r2-q1` — Two choices are not distances and give away the answer; use comparable depths.
- **FIX** `fabre-insect-adventures-t5-014-r2-q3` — Trust is directly stated; infer what that trust would lead the other caterpillars to do.
- **DROP** `fabre-insect-adventures-t5-017-r2-q1` — The excerpt describes a skinned frog impaled as bait, along with deliberate snail-killing; substantial rewriting would be needed for this young audience.
- **FIX** `fabre-insect-adventures-t5-018-r2-q1` — The bag is exactly large enough for the eggs, so its size is also defensible; replace that overlapping lure.
- **FIX** `fabre-insect-adventures-t5-021-r2-q1` — The mother remaining plump is also supporting evidence; replace that defensible lure and avoid calling the observation proof.
- **DROP** `fabre-life-of-the-spider-t5-002-r1-q1` — The passage details forced venom experiments and an insect’s prolonged death, with unexplained technical and foreign terms; no light edit makes the whole excerpt fair for ages 7–9.
- **DROP** `fabre-life-of-the-spider-t5-002-r1-q2` — The passage details forced venom experiments and an insect’s prolonged death, with unexplained technical and foreign terms; no light edit makes the whole excerpt fair for ages 7–9.
- **DROP** `fabre-life-of-the-spider-t5-002-r1-q3` — The passage details forced venom experiments and an insect’s prolonged death, with unexplained technical and foreign terms; no light edit makes the whole excerpt fair for ages 7–9.
- **DROP** `fabre-life-of-the-spider-t5-003-r1-q1` — The excerpt dwells on repeated wounds, blood-sucking, and drained remains in difficult adult prose; a suitable passage would require more than light editing.
- **FIX** `fabre-life-of-the-spider-t5-004-r2-q2` — Remove the outdated sentence number from the explanation after repairing the passage.
- **FIX** `fabre-life-of-the-spider-t5-005-r2-q3` — Shorten the long quoted stem while keeping the contextual word-meaning task.
- **FIX** `fabre-life-of-the-spider-t5-006-r2-q1` — The need for extra space is explained for egg-bag construction, not for pairing; narrow the cause question.
- **DROP** `fabre-life-of-the-spider-t5-016-r1-q2` — The passage treats all humans as right-handed and their left side as inherently weaker, then builds its comparison on those false generalizations; light edits would not preserve a sound argument for young readers.
- **DROP** `fabre-life-of-the-spider-t5-016-r1-q3` — The passage treats all humans as right-handed and their left side as inherently weaker, then builds its comparison on those false generalizations; light edits would not preserve a sound argument for young readers.
- **FIX** `fabre-life-of-the-spider-t5-017-r2-q3` — The ending phrase is not itself a question, and the excerpt does not establish what comes next.
- **FIX** `fabre-life-of-the-spider-t5-018-r2-q3` — Remove the sentence code and simplify the wording of the structural question.
- **FIX** `fabre-life-of-the-spider-t5-020-r2-q1` — Remove the internal sentence code from the child-facing prompt.
- **FIX** `fabre-life-of-the-spider-t5-021-q1` — Remove sentence-number navigation while preserving the contrast between an expected response and the author’s finding.
- **FIX** `jungle-book-t5-001-r1-q1` — Express the implied motive in language a young reader can follow.
- **DROP** `jungle-book-t5-005-r1-q3` — The excerpt asks a young reader to count seals selected for skinning and follows them to killing grounds; it needs substantial rewriting for this audience.
- **DROP** `jungle-book-t5-006-r1-q2` — The passage graphically describes the skins being ripped from Kotick’s friends; no light edit can make this scene suitable for the intended audience.
- **FIX** `kidnapped-t5-016-r1-q3` — Running away could describe the same escape movement as ducking into shelter; make that lure clearly different.
- **DROP** `kidnapped-t5-025-q3` — The essential judgment is buried in untranslated Latin, Scots idioms, and allusions to royal politics and hanging; a child at this level would need a retelling, not light edits.
- **DROP** `lincoln-speeches-and-letters-t5-001-r2-q2` — This clipped political argument begins with an unexplained “Upon these” and relies on abstract rhetoric and historical ruler allusions; it needs more than light edits for the intended age.
- **DROP** `lincoln-speeches-and-letters-t5-001-q1` — This clipped political argument begins with an unexplained “Upon these” and relies on abstract rhetoric and historical ruler allusions; it needs more than light edits for the intended age.
- **DROP** `lincoln-speeches-and-letters-t5-002-r1-q1` — The passage splices unrelated letters without their headings and includes despair about having to die or recover; light editing cannot preserve the full excerpt fairly for ages 7–9.
- **DROP** `lincoln-speeches-and-letters-t5-002-r2-q1` — The passage splices unrelated letters without their headings and includes despair about having to die or recover; light editing cannot preserve the full excerpt fairly for ages 7–9.
- **DROP** `lincoln-speeches-and-letters-t5-002-r2-q3` — The passage splices unrelated letters without their headings and includes despair about having to die or recover; light editing cannot preserve the full excerpt fairly for ages 7–9.
- **DROP** `lincoln-speeches-and-letters-t5-002-q1` — The passage splices unrelated letters without their headings and includes despair about having to die or recover; light editing cannot preserve the full excerpt fairly for ages 7–9.
- **FIX** `lincoln-speeches-and-letters-t5-003-r2-q1` — Replace a punishment-focused detail with a clear event-order question on the same passage and skill.
- **DROP** `lincoln-speeches-and-letters-t5-006-r1-q1` — The excerpt joins a private note to a technical legal lecture full of unexplained declarations, pleas, foreclosures, and titles; no light edit preserves a coherent, age-fair passage.
- **DROP** `lincoln-speeches-and-letters-t5-006-r1-q2` — The excerpt joins a private note to a technical legal lecture full of unexplained declarations, pleas, foreclosures, and titles; no light edit preserves a coherent, age-fair passage.
- **DROP** `lincoln-speeches-and-letters-t5-006-q1` — The excerpt joins a private note to a technical legal lecture full of unexplained declarations, pleas, foreclosures, and titles; no light edit preserves a coherent, age-fair passage.
- **DROP** `lincoln-speeches-and-letters-t5-007-r2-q2` — The passage depends on technical legal and financial concepts such as fee-notes, retainers, title defects, and consideration; making it accessible at this age requires a retelling.
- **DROP** `lincoln-speeches-and-letters-t5-007-r2-q3` — The passage depends on technical legal and financial concepts such as fee-notes, retainers, title defects, and consideration; making it accessible at this age requires a retelling.
- **DROP** `lincoln-speeches-and-letters-t5-010-q1` — The clipped argument depends on omitted historical facts, the Nebraska doctrine, and the Dred Scott decision; the child lacks the context needed to follow the reasoning.
- **FIX** `lincoln-speeches-and-letters-t5-011-r2-q1` — The old key merely repeats the claim while a lure supplies actual evidence; key the supporting fact.
- **FIX** `lincoln-speeches-and-letters-t5-012-q1` — Remove the sentence number and shorten an abstract comparison without changing its meaning.
- **FIX** `lincoln-speeches-and-letters-t5-013-r2-q1` — The argument applies to someone who sees slavery as wrong, not every person; retain that essential condition.
- **FIX** `lincoln-speeches-and-letters-t5-018-r2-q1` — The text says “never,” not “rarely”; accurately attribute the historical speaker’s claim.
- **FIX** `lincoln-speeches-and-letters-t5-019-r2-q1` — Paraphrase the archaic use of object and frustrated without changing the stated reason.
- **FIX** `lincoln-speeches-and-letters-t5-022-r2-q2` — Replace internal evidence codes with a reference to the content.
- **FIX** `lincoln-speeches-and-letters-t5-022-r2-q3` — The passage predicts more irreparable damage, not greater difficulty repairing the same damage.
- **FIX** `lincoln-speeches-and-letters-t5-023-r2-q3` — Use a neutral, clearly wrong group instead of reproducing dated racial wording in the answer choices.
- **FIX** `lincoln-speeches-and-letters-t5-025-r2-q1` — Waiting precedes the order but is not given as its cause; ask the stated circumstance instead.
- **FIX** `little-women-t5-013-r1-q3` — The text shows the reaction to Aunt March but does not establish Brooke’s inner motive; test the clear event sequence.
- **DROP** `merry-adventures-of-robin-hood-t5-005-r1-q2` — The passage presents a wounded, blood-covered man with a noose around his neck being taken to execution; light edits cannot make the whole scene suitable for ages 7–9.
- **DROP** `merry-adventures-of-robin-hood-t5-005-r1-q3` — The passage presents a wounded, blood-covered man with a noose around his neck being taken to execution; light edits cannot make the whole scene suitable for ages 7–9.
- **DROP** `merry-adventures-of-robin-hood-t5-025-q2` — The passage combines blood-covered disguise, a reported killing, and a grieving character saying life means nothing; adapting the scene for this audience would require a retelling.
- **FIX** `secret-garden-t5-011-q3` — “Eating the tea” uses an unfamiliar regional meal sense; ask about eating in plain language.
- **FIX** `swiss-family-robinson-t5-018-q2` — Cleaning could also make a carcass fit a bag; ask for the reason the passage actually gives and remove the overlapping lure.
- **FIX** `tom-sawyer-t5-009-q2` — Use familiar words for the inference rather than the harder word embellish.
- **FIX** `treasure-island-t5-009-q1` — The text says he feels reassured about the stranger; it does not specify that he has rejected the cannibal idea.
- **DROP** `treasure-island-t5-012-r1-q2` — The passage explicitly describes one man shot through the heart and another struck by gunfire; the whole scene requires substantial adaptation for this young audience.
- **DROP** `treasure-island-t5-012-r1-q3` — The passage explicitly describes one man shot through the heart and another struck by gunfire; the whole scene requires substantial adaptation for this young audience.
- **DROP** `treasure-island-t5-012-q2` — The passage explicitly describes one man shot through the heart and another struck by gunfire; the whole scene requires substantial adaptation for this young audience.
- **DROP** `treasure-island-t5-016-q1` — The passage recounts men being cut down and shot, including a man lying in agony; a light question fix would leave the unsuitable passage in place.
- **DROP** `treasure-island-t5-016-q2` — The passage recounts men being cut down and shot, including a man lying in agony; a light question fix would leave the unsuitable passage in place.
- **DROP** `treasure-island-t5-020-r1-q2` — The passage describes a child tearing his skin free of a knife, bleeding, and planning to remove a corpse; light edits cannot make it suitable for ages 7–9.
- **DROP** `pair-work-supports-family-t5-q1` — Text B omits a farmer’s dialogue turn, making “A classmate of mine” follow another answer without its question. Its source is the parallel reviewer’s T4 passage; drop these T5 pairs rather than ship a broken excerpt or change that reviewer’s passage.
- **DROP** `pair-work-supports-family-t5-q2` — Text B omits a farmer’s dialogue turn, making “A classmate of mine” follow another answer without its question. Its source is the parallel reviewer’s T4 passage; drop these T5 pairs rather than ship a broken excerpt or change that reviewer’s passage.
- **DROP** `pair-tarantula-bumblebee-hunt-t5-r1-q1` — Text B dwells on repeated insect deaths, limp bodies, and a “slaughter-house” in difficult adult prose; repairing this pair for ages 7–9 would require a retelling.
- **DROP** `pair-earning-family-support-t5-q1` — Text B omits a farmer’s dialogue turn, making “A classmate of mine” follow another answer without its question. Its source is the parallel reviewer’s T4 passage; drop these T5 pairs rather than ship a broken excerpt or change that reviewer’s passage.
- **DROP** `pair-earning-family-support-t5-q2` — Text B omits a farmer’s dialogue turn, making “A classmate of mine” follow another answer without its question. Its source is the parallel reviewer’s T4 passage; drop these T5 pairs rather than ship a broken excerpt or change that reviewer’s passage.

## Passage repairs

- `a-little-princess-t5-003` — restored Sara’s omitted reply that she likes French before Miss Minchin interrupts; 17 → 18 sentences.
- `a-little-princess-t5-004` — restored the original motherless-child exchange and attribution before Sara’s reply; 16 → 19 sentences.
- `a-little-princess-t5-008` — restored the schoolroom antecedent and Ermengarde’s reaction identifying the next speaker; 22 → 24 sentences.
- `a-little-princess-t5-011` — restored Sara’s sparrow-and-crumbs request before Lottie’s answer; 17 → 19 sentences.
- `a-little-princess-t5-019` — restored Ermengarde’s offer to fetch food, identifying who drops the shawl; 18 → 20 sentences.
- `a-little-princess-t5-024` — restored Sara’s question about the gifts before the reply; 14 → 16 sentences.
- `anne-of-green-gables-t5-024` — restored Anne’s question about Matthew’s health before Marilla’s answer; 17 → 18 sentences.
- `fabre-insect-adventures-t5-007` — restored the doorkeeping Bee’s threat before the Ant’s response; 17 → 19 sentences.
- `kidnapped-t5-002` — restored the letter context and David’s reply about the unbroken seal; 16 → 18 sentences.
- `kidnapped-t5-007` — restored David’s agreement to stand by the stranger; 15 → 18 sentences.
- `little-women-t5-004` — restored Beth’s reply to complete the final dialogue turn; 10 → 11 sentences.
- `little-women-t5-005` — restored the questions distinguishing Mr. Laurence from Laurie; 14 → 19 sentences.
- `little-women-t5-013` — restored Mr. Brooke’s question before Meg’s reply; 16 → 18 sentences.
- `little-women-t5-016` — restored Jo’s question about how to behave before Amy’s answer; 14 → 16 sentences.
- `little-women-t5-021` — restored Amy’s answers about engagement and the intervening question; 15 → 18 sentences.
- `little-women-t5-025` — restored Jo’s final speech after the dangling dialogue introduction; 11 → 14 sentences.
- `merry-adventures-of-robin-hood-t5-003` — restored the Tinker’s question before the landlord’s reply; 12 → 14 sentences.
- `merry-adventures-of-robin-hood-t5-014` — restored Robin’s refusal to burden the Friar before the reply; 13 → 14 sentences.
- `merry-adventures-of-robin-hood-t5-018` — restored Sir Richard’s request to the lawyer before the lawyer refuses; corrected corrupt “bounder to him” to “bound to him”; 14 → 15 sentences.
- `secret-garden-t5-014` — restored Mary’s question about Colin before Martha’s answer; 18 → 21 sentences.
- `secret-garden-t5-015` — restored Martha’s identification of the parcel’s sender; 11 → 13 sentences.
- `swiss-family-robinson-t5-018` — restored Franz’s guess about the animal before his father corrects him; 15 → 16 sentences.
- `tom-sawyer-t5-001` — restored Jim’s omitted replies and corrected duplicated “a”; 20 → 27 sentences.
- `tom-sawyer-t5-004` — restored Tom and Aunt Polly’s omitted dialogue turns; 19 → 24 sentences.
- `treasure-island-t5-001` — restored the blind man’s threat before the action referring to it; 15 → 17 sentences.
- `treasure-island-t5-008` — restored the doctor’s and squire’s replies in the discussion of Silver; 16 → 20 sentences.
- `a-little-princess-t5-014` — restored the original lead-in establishing that Sara’s opening speech is a private thought; 11 → 12 sentences.
- `secret-garden-t5-001` — restored the original portrait-context sentence before Mary says the girl stares at her; 16 → 17 sentences.
- `anne-of-green-gables-t5-014` — removed an orphaned letter postscript and signature before the school passage; 18 → 16 sentences.
- `kidnapped-t5-018` — removed a dangling introduction to an omitted psalm; 9 → 8 sentences.
- `fabre-insect-adventures-t5-009` — removed paragraph-number artifacts and the reference to numbered paragraphs; 17 → 15 sentences.
- `fabre-life-of-the-spider-t5-004` — rejoined a sentence incorrectly split at the scientific-name abbreviation; 12 → 11 sentences.
- `fabre-life-of-the-spider-t5-017` — corrected OCR “As goon as” to “As soon as”; 14 → 14 sentences.
- `little-women-t5-002` — removed duplicated OCR word “you”; 19 → 19 sentences.
- `merry-adventures-of-robin-hood-t5-001` — removed the corrupt parenthetical aside “I bow”; 9 → 9 sentences.
- `secret-garden-t5-021` — corrected OCR punctuation and rejoined “Your appetite is improving”; 20 → 19 sentences.
- `secret-garden-t5-019` — restored Colin’s original question before Mary’s opening reply; 24 → 27 sentences.

## Reference maintenance

- `a-little-princess-t5-004-q1` — carried existing override forward with remapped sentence references (T5).
- `a-little-princess-t5-008-q1` — carried existing override forward with remapped sentence references (T5).
- `a-little-princess-t5-011-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `anne-of-green-gables-t5-014-r1-q3` — carried existing override forward with remapped sentence references (T5).
- `anne-of-green-gables-t5-014-q2` — carried existing override forward with remapped sentence references (T5).
- `anne-of-green-gables-t5-024-r1-q2` — carried existing override forward with remapped sentence references (T5).
- `fabre-insect-adventures-t5-007-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `fabre-insect-adventures-t5-007-q1` — carried existing override forward with remapped sentence references (inactive historical item).
- `fabre-insect-adventures-t5-009-r1-q3` — carried existing override forward with remapped sentence references (T5).
- `fabre-life-of-the-spider-t5-004-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `kidnapped-t5-002-r1-q2` — carried existing override forward with remapped sentence references (T5).
- `kidnapped-t5-018-q3` — carried existing override forward with remapped sentence references (T5).
- `little-women-t5-005-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `little-women-t5-016-r1-q2` — carried existing override forward with remapped sentence references (T5).
- `little-women-t5-021-r1-q2` — carried existing override forward with remapped sentence references (T5).
- `merry-adventures-of-robin-hood-t5-003-q2` — carried existing override forward with remapped sentence references (T5).
- `merry-adventures-of-robin-hood-t5-014-q2` — carried existing override forward with remapped sentence references (T5).
- `merry-adventures-of-robin-hood-t5-014-q3` — carried existing override forward with remapped sentence references (T5).
- `merry-adventures-of-robin-hood-t5-018-q1` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-001-q1` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-014-r1-q2` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-014-q2` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-015-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-015-q1` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-021-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `secret-garden-t5-021-r1-q3` — carried existing override forward with remapped sentence references (T5).
- `swiss-family-robinson-t5-018-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `tom-sawyer-t5-001-r1-q2` — carried existing override forward with remapped sentence references (T5).
- `tom-sawyer-t5-001-q2` — carried existing override forward with remapped sentence references (T5).
- `tom-sawyer-t5-004-q2` — carried existing override forward with remapped sentence references (T5).
- `treasure-island-t5-001-r1-q1` — carried existing override forward with remapped sentence references (T5).
- `treasure-island-t5-008-r1-q3` — carried existing override forward with remapped sentence references (T5).
- `pair-creditors-and-mercy-t6-q1` — carried existing override forward with remapped sentence references (T6 pair; outside slice).
- `pair-creditors-and-mercy-t6-q2` — carried existing override forward with remapped sentence references (T6 pair; outside slice).
- `pair-pretending-to-change-t5` — pair cap 180 → 196 words per side to retain the evidence-bearing text after dialogue restoration.
- `pair-defending-occupied-homes-t5` — pair cap 180 → 195 words per side to retain the evidence-bearing text after dialogue restoration.
- `pair-creditors-and-mercy-t6` — pair cap 200 → 212 words per side to retain the evidence-bearing text after dialogue restoration.
- `choose-two-033` — remapped evidence and all sentence references in the answer/lure review notes.
- `choose-two-034` — remapped evidence and all sentence references in the answer/lure review notes.
- `choose-two-035` — remapped evidence and all sentence references in the answer/lure review notes.
- `choose-two-036` — remapped evidence and all sentence references in the answer/lure review notes.
- `secret-garden-t5-001-find-the-part-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `tom-sawyer-t5-001-find-the-part-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `kidnapped-t5-002-find-the-part-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `treasure-island-t5-001-question-task-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `tom-sawyer-t5-001-question-task-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `fabre-life-of-the-spider-t5-004-question-task-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `a-little-princess-t5-004-question-task-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `treasure-island-t5-001-why-wrong-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `treasure-island-t5-008-why-wrong-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `treasure-island-t5-001-close-calls-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- `treasure-island-t5-008-close-calls-t5` — remapped strategy evidence to the repaired source sentences; retained the question and choices.
- Strategy source snapshots (9), cached writer/checker records (4 files), and one historical diagnostic were synchronized to the same sentence mappings.

## Cross-slice notes

- `pinocchio-t4-007` omits the farmer’s question before “A classmate of mine.” Its T4 source was left to that reviewer; the four affected T5 pair items are dropped above. The work-support pair also ended mid-speech in Text A.
- The T6 creditors pair reuses the repaired Robin Hood passage, so its evidence/cap and two existing overrides were updated mechanically. Its Franklin text still contains a marginal-note artifact; that source belongs to the T6 reviewer.


## Merge note

Passage repairs and evidence remaps on these passages were not merged because main had rewritten their author-vs-others questions in parallel; their question drops still apply. Redo them against the current questions:

a-little-princess-t5-004
a-little-princess-t5-008
a-little-princess-t5-019
black-beauty-t4-002
black-beauty-t4-005
fabre-insect-adventures-t5-007
fabre-insect-adventures-t5-009
five-children-and-it-t4-003
heidi-t4-001
heidi-t4-003
heidi-t4-005
heidi-t4-008
kidnapped-t5-007
little-women-t5-021
merry-adventures-of-robin-hood-t5-014
merry-adventures-of-robin-hood-t5-018
pinocchio-t4-001
pinocchio-t4-002
pinocchio-t4-003
pinocchio-t4-007
secret-garden-t5-019
tom-sawyer-t5-001
tom-sawyer-t5-004
treasure-island-t5-001

## Passage-repair follow-up — 2026-11-03

Reapplied all 24 deferred passage repairs against the current questions. Restored 53 sentence records directly from the local Gutenberg corpus, removed the three Pinocchio chapter synopses and Fabre paragraph-number artifacts, joined Pinocchio’s split closing punctuation, and corrected the two reported source typos. Every passage records its light edits and has recalculated readability metadata.

Remapped evidence throughout 31 changed saved work files, including historical runs and swapped-pair reviews; 134 override evidence entries; and six choose-two items and their review strings. Raised the investigating-injuries, pretending-to-change, defending-occupied-homes, and creditors-and-mercy pair caps to 160, 196, 195, and 212. Five guarded prompt-only overrides maintain sentence or paragraph references in the current questions. Existing writer prompts, answers, choices, override match guards, and question drops are preserved. Strategy’s independent passage snapshots and evidence remain unchanged and internally consistent.

Audited 455 old-to-new sentence mappings, all restored source records, 2,147 saved work evidence entries, 359 collected evidence entries, and 1,035 strategy evidence entries. Collection, coverage, and topics were regenerated; all 7,950 collected item IDs and pass/fail statuses match a fresh collection from the pre-repair revision, with 4,010 passing items and no new gate failures. The temporary corpus symlink was removed.

Validation: `npx vitest run` — 44 files, 444 tests passed; `git diff --check` passed. No tests or assertions changed. No commit.
