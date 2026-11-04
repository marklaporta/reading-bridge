# T7 fairness sweep

Read all 1,322 T7 bank items in bank order: full passage (both texts for pairs), prompt, key, and every lure. Kept skill targets and bands unchanged.

| Band | Read | Fixed item overrides | Dropped | No item override |
|---|---:|---:|---:|---:|
| T7 | 1,322 | 128 | 5 | 1,189 |

The 128 fixes comprise 71 answer-quality repairs and 57 additional prompt/reference repairs. Seven passages are repaired separately; some items without an override benefit from those text repairs. The overlay has 135 entries: 133 reviewed items plus two existing inactive overrides with remapped references.

`/tmp/sweep-t7-overrides.json` contains only replacement/new entries. Merge its `items` into the shared overrides object. `src/content/mined/overrides.json` is unchanged. No commit or mining pipeline was run.

## Passage repairs

- `emma-t7-008` — Restore the separate determiner 'any one' before individual and family; automatic modernization had produced ungrammatical 'anyone individual' and 'anyone family'.
- `federalist-papers-t7-029` — Remove the orphaned parenthetical footnote marker (2).
- `origin-of-species-t7-001` — Remove the stranded attribution to W. Whewell, which belongs to the preceding epigraph, not the retained quotation.
- `origin-of-species-t7-012` — Remove the unrelated last question of the preceding section and the embedded section heading; retain the complete explanation of transitional varieties.
- `origin-of-species-t7-028` — Restore the separate determiner 'any one' before part; automatic modernization had produced 'anyone part'.
- `us-constitution-t7-001` — Remove the standalone section-number heading from the reading passage.
- `us-constitution-t7-006` — Remove the standalone section-number heading from the reading passage.

Light edits are recorded in each passage’s `edits`; readability and word counts were recalculated. Updated T7.json, bank passage copies, 29 collected item records, and eight single/pair work files, including previous runs and reversed A/B review evidence. No choose-two item references any of the renumbered passages, so choose-two/items.json needs no change. Standalone grammar excerpts retain their own text and identifiers; strategy/review/topic references do not contain affected evidence.

Sentence maps: `origin-of-species-t7-001`, `us-constitution-t7-001`, and `us-constitution-t7-006`: old s2 → s1; `origin-of-species-t7-012`: old s2/s3/s4 → s1/s2/s3. Deleted material had no evidence-array references in the affected saved files.

## Item changes

- **FIX** `age-of-innocence-t7-001-r1-q3` — The old prompt invented an antecedent for 'that' by calling staying eager the grave mistake; ask about the supported effect of the social interaction.
- **FIX** `age-of-innocence-t7-002-q1` — Make the paraphrase preserve both compunction and secret satisfaction; replace the broadly true household-affection alternative.
- **FIX** `age-of-innocence-t7-003-q3` — The missing preceding conversation does not establish the listener's belief; infer the meaning of Jackson's own remark instead.
- **FIX** `age-of-innocence-t7-005-q2` — Preserve the cause: anticipating the intervening social routine, not simply waiting a long time to marry.
- **FIX** `age-of-innocence-t7-007-r4-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `age-of-innocence-t7-010-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `age-of-innocence-t7-010-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `age-of-innocence-t7-019-r5-q1` — Tone and pitch overlap as descriptions of a vocal note; distinguish the contextual emotional sense from other meanings.
- **FIX** `age-of-innocence-t7-019-r5-q3` — Replace the vague claim that the text does not show her feelings with a clear misreading of her making room on the bench.
- **FIX** `civil-disobedience-t7-005-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emerson-essays-first-series-t7-004-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emerson-essays-first-series-t7-008-q3` — Clarify the contextual moral sense of 'smallness' rather than leaving a spatially ambiguous one-word paraphrase.
- **FIX** `emerson-essays-first-series-t7-010-q1` — The old key added an unsupported destination ('went home') to the stated departure.
- **FIX** `emerson-essays-first-series-t7-010-q2` — Replace the ambiguous 'both would be repaid' with the contrasting outcomes meant by compensation.
- **FIX** `emma-t7-001-q2` — Attribute the narration to the narrator rather than presenting it as Emma's spoken words.
- **FIX** `emma-t7-012-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-012-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-012-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-013-r4-q1` — The old key broadened Mrs. Weston's objection from youthful beauty to any praise.
- **FIX** `emma-t7-013-r4-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-013-q1` — Use genuine quotations for every evidence option; two old lures invented words not in the passage.
- **FIX** `emma-t7-014-q3` — The old answer required recognizing Emma as the unmentioned example of beauty; test the supported implication without outside context.
- **FIX** `emma-t7-016-q2` — Both her strong suspicion and his flattery are offered as excuses; focus the question on his response to distinguish the keyed cause.
- **FIX** `emma-t7-017-q1` — His arrival also coincides with coming to announce an improvement; replace that defensible time description.
- **FIX** `emma-t7-018-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-018-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-020-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-020-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `emma-t7-024-q1` — The old key suggested Mr. Woodhouse's own outdoor eating was the problem; the text says seeing any of them eat outdoors would distress him.
- **FIX** `emma-t7-030-q1` — 'Not very determined against' does not establish that she would accept a proposal, or that the suitor is sincere.
- **FIX** `federalist-papers-t7-009-q2` — Retain the author's tentative historical comparison rather than changing it to an unconditional general rule.
- **FIX** `federalist-papers-t7-012-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `federalist-papers-t7-012-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `federalist-papers-t7-012-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `federalist-papers-t7-013-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `federalist-papers-t7-013-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `federalist-papers-t7-021-r2-q1` — Constituents means the people represented, not just voters; preserve that scope in the key.
- **FIX** `great-expectations-t7-004-q3` — 'Her own idea' could also mean an opinion she supports; use distinct noncontextual senses.
- **FIX** `great-expectations-t7-006-q1` — Preserve 'or at all events': the original key combined two alternative thoughts as one firm conclusion.
- **FIX** `great-expectations-t7-018-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `great-expectations-t7-022-q1` — 'Social rank' overlaps with sustaining the role of a gentleman in this context; replace it with a distinct sense of character.
- **FIX** `great-expectations-t7-023-q1` — The old prompt incorrectly identified Miss Havisham as the speaker of the painful words; the excerpt leaves that speaker unnamed.
- **FIX** `great-expectations-t7-030-q2` — Avoid implying that Biddy prepared Joe specifically for the narrator's financial state, which the next sentence leaves uncertain.
- **FIX** `jacob-s-room-t7-001-r2-q2` — Adding a dab is itself painting over part of the scene; replace the ambiguous 'chose to paint over it' lure.
- **FIX** `jacob-s-room-t7-008-q2` — 'Far away' does not specify 'years later'; avoid imposing an exact time frame on the paraphrase.
- **FIX** `jacob-s-room-t7-009-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `jacob-s-room-t7-010-r2-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `jacob-s-room-t7-010-r2-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `jacob-s-room-t7-024-q2` — The old paraphrase substituted hopelessness for disillusionment; preserve the distinction.
- **FIX** `jacob-s-room-t7-026-q2` — Do not convert silence into a deliberate refusal to speak to Bonamy.
- **FIX** `jacob-s-room-t7-027-r1-q1` — Limit the key to the kind of difficulty Clara describes, rather than inability to understand other people at all.
- **FIX** `lincoln-second-inaugural-t7-003-q2` — Specify territorial expansion and retain the distinction between claimed authority and a general goal of limiting slavery's growth.
- **FIX** `middlemarch-t7-004-q3` — The old key asserted Fred knew he had spoken too boldly; the text gives confidence and uncertain recollection, not that self-judgment.
- **FIX** `middlemarch-t7-006-q1` — Her visible blush could count as openly showing delight; make the contrasting reaction clearly conflict with her remaining serious.
- **FIX** `middlemarch-t7-007-r4-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `middlemarch-t7-008-q3` — The old question allowed a lure giving just one necessary condition; explicitly ask for both conditions and use paired alternatives.
- **FIX** `middlemarch-t7-009-q1` — Attribute knowledge of the bill to Fred's belief, as the text does, rather than asserting it as an independent fact.
- **FIX** `middlemarch-t7-015-q1` — 'Expecting the worst' does not specifically mean expecting news; remove that unsupported narrowing.
- **FIX** `middlemarch-t7-023-q1` — The path also leads out of Raffles's reach; ask for the named destination to avoid two defensible descriptions.
- **FIX** `middlemarch-t7-026-q1` — Lydgate can concede the plan's practical usefulness while disliking it; replace that defensible lure.
- **FIX** `middlemarch-t7-030-q2` — Reversing the two sides of the same contrast can still describe it correctly; replace the equivalent contrast lure.
- **FIX** `on-liberty-t7-009-r3-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `on-liberty-t7-010-q3` — The original second lure restated the same question about the boundary of individual and social authority.
- **FIX** `origin-of-species-t7-001-r2-q1` — Remap evidence and sentence references after removing passage debris. Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `origin-of-species-t7-003-q1` — The old key treated pigeon breeds as exceptions to a rule about distinct animals, assuming the very species distinction Darwin is questioning.
- **FIX** `origin-of-species-t7-012-r1-q3` — Remap evidence and sentence references after removing passage debris.
- **FIX** `origin-of-species-t7-012-r3-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `origin-of-species-t7-012-r3-q2` — Remap evidence and sentence references after removing passage debris.
- **FIX** `origin-of-species-t7-012-r3-q3` — Remap evidence and sentence references after removing passage debris.
- **FIX** `origin-of-species-t7-012-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `origin-of-species-t7-012-q3` — Remap evidence and sentence references after removing passage debris.
- **FIX** `origin-of-species-t7-023-r3-q3` — Remove the ambiguous wording 'often vary slowly,' which can wrongly suggest the variation itself is slow.
- **FIX** `origin-of-species-t7-025-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `origin-of-species-t7-026-q2` — Great meridional belts need not cover most of the world; preserve the geographic alternative in the sentence.
- **FIX** `persuasion-t7-004-r3-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `persuasion-t7-005-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `persuasion-t7-006-r3-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `persuasion-t7-006-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `persuasion-t7-013-r3-q3` — 'By one' sets a latest departure time; 'around one' changes that meaning.
- **FIX** `persuasion-t7-019-r4-q2` — The past is described as indulgent social living, not as past troubles; retain both sides of the contrast.
- **FIX** `persuasion-t7-025-r4-q1` — Folly and ignorance are not equivalent to carelessness; preserve the stated sources of distortion.
- **FIX** `pride-and-prejudice-t7-001-q1` — Two evidence lures were invented quotations; replace them with words actually present in the excerpt.
- **FIX** `pride-and-prejudice-t7-003-q2` — Leaving the next morning also falls within a week; replace the broader but compatible time description.
- **FIX** `pride-and-prejudice-t7-003-q3` — The text contrasts the sisters' reactions but does not say Lydia's indifference is specifically a lack of concern for Catherine.
- **FIX** `pride-and-prejudice-t7-007-r4-q2` — Avoid endorsing the questionable 'fairly quickly' description of a reply sent roughly two weeks after receipt.
- **FIX** `pride-and-prejudice-t7-025-r4-q1` — Wanting him to notice her is compatible with showing off the ring, and wanting congratulations is plausible; use clearly unsupported purposes.
- **FIX** `scarlet-letter-t7-005-q1` — Conferring about a ransom does not mean the ransom has been settled; retain the stated endpoint.
- **FIX** `scarlet-letter-t7-006-q3` — Opening the medicine case can itself count as beginning treatment; replace the broad overlapping action.
- **FIX** `scarlet-letter-t7-008-r3-q1` — The old spirit-not-child lure is defensible in a passage about a 'secret spell' and the child revealing herself; replace it with an unsupported reversal.
- **FIX** `scarlet-letter-t7-009-r1-q3` — Preserve the narrator's 'perhaps' instead of turning a possible motive into certainty.
- **FIX** `scarlet-letter-t7-009-q1` — The narrator offers a tentative explanation, not certain knowledge of the servant's motive.
- **FIX** `scarlet-letter-t7-009-q3` — Retain uncertainty about why the servant does not object.
- **FIX** `scarlet-letter-t7-010-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `scarlet-letter-t7-010-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `scarlet-letter-t7-013-r4-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `scarlet-letter-t7-013-r4-q3` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `scarlet-letter-t7-023-q2` — 'Mostly thine' does not make the resemblance to him slight; remove that unsupported downgrade.
- **FIX** `scarlet-letter-t7-026-q3` — Do not classify people from surrounding settlements as inhabitants of the town itself.
- **FIX** `us-constitution-t7-001-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `us-constitution-t7-002-q1` — Retain the minimum citizenship duration and the explicit timing of state residence.
- **FIX** `us-constitution-t7-003-q1` — Ask for the minimum so that a shorter necessary period is not also read as satisfying the question.
- **FIX** `us-constitution-t7-003-q2` — Clarify that nine years is a minimum rather than an exact duration.
- **FIX** `us-constitution-t7-004-r4-q1` — The annual-frequency lure also answers the broad question 'when'; ask for the scheduled day.
- **FIX** `us-constitution-t7-004-r4-q3` — Preserve the exact scheduled day and 'at least once' rather than reducing the rule to an unspecified day in early December.
- **FIX** `us-constitution-t7-006-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `us-constitution-t7-006-q2` — Remap evidence and sentence references after removing passage debris.
- **FIX** `us-constitution-t7-006-q3` — Remap evidence and sentence references after removing passage debris.
- **FIX** `us-constitution-t7-007-q1` — The old key broadened two named exceptional situations into serious emergencies generally.
- **FIX** `us-constitution-t7-010-q1` — Replace the vague 'no government there' with the text's explicit federal and state scope.
- **FIX** `walden-t7-007-r3-q2` — Retain both conditions on the proposed grand house, including equal personal satisfaction.
- **FIX** `walden-t7-009-r5-q1` — The described action can also be called a sacred ritual; ask for the concrete fire-making method.
- **FIX** `walden-t7-010-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `walden-t7-015-q1` — Retain the qualification and personal viewpoint instead of claiming only objectively worthwhile people reached him.
- **FIX** `walden-t7-017-r2-q1` — Returning to his ordinary routine is also a defensible description of resuming hoeing; replace the overlapping lure.
- **FIX** `walden-t7-022-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `walden-t7-022-q2` — The sentence describes the timing and attribution of laughter, not frequency so high that jokes overlap. Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `walden-t7-025-q3` — The comparison concerns the flock's scale and the pond seeming made for it, not exclusive possession of the pond.
- **FIX** `pair-federalist-constitution-revenue-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-federalist-constitution-revenue-q2` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-federalist-constitution-revenue-q3` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-federalist-constitution-revenue-xt-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-federalist-constitution-revenue-xt-q2` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-federalist-constitution-revenue-syn-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-federalist-constitution-revenue-syn-q2` — Remap evidence and sentence references after removing passage debris.
- **DROP** `pair-prepared-observation-across-genres-t7-q1` — Text A omits Watson's intervening reply ('You appeared to read a good deal ... quite invisible to me'), leaving Holmes apparently correcting his own statement. Drop pending repair by the T6 passage owner; the T7 slice cannot safely preserve this broken dialogue.
- **DROP** `pair-prepared-observation-across-genres-t7-q2` — Text A omits Watson's intervening reply, leaving the exchange broken before 'Not invisible but unnoticed, Watson.' Drop pending repair by the T6 passage owner.
- **FIX** `pair-marriage-economics-across-genres-t7-q1` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **FIX** `pair-marriage-economics-across-genres-t7-q2` — Replace internal sentence IDs in the learner prompt with readable sentence references.
- **DROP** `pair-afterlife-punishment-synthesis-t7-q1` — Text B loses the source paragraph in which Marley beckons, raises his hand, and Scrooge stops; 'Not so much in obedience' and 'on the raising of the hand' therefore lack their actions. Drop pending repair by the T6 passage owner.
- **DROP** `pair-afterlife-punishment-synthesis-t7-q2` — Text B loses the source paragraph in which Marley beckons, raises his hand, and Scrooge stops; the following fragment has no antecedent action. Drop pending repair by the T6 passage owner.
- **DROP** `pair-afterlife-punishment-synthesis-t7-q3` — Text B loses the source paragraph in which Marley beckons, raises his hand, and Scrooge stops; the following fragment has no antecedent action. Drop pending repair by the T6 passage owner.
- **FIX** `pair-competitive-replacement-synthesis-t7-q1` — Remap evidence and sentence references after removing passage debris.
- **FIX** `pair-competitive-replacement-synthesis-t7-q2` — Remap evidence and sentence references after removing passage debris.

## Existing inactive override maintenance

- `origin-of-species-t7-001-q1` — Carry forward the existing override with corrected evidence numbering; its guard remains stale against the newer generated question, as before.
- `origin-of-species-t7-012-q2` — Carry forward the existing override with corrected evidence numbering; its guard remains stale against the newer generated question, as before.

## T6 passage handoff for the five drops

- `adventures-of-sherlock-holmes-t6-006` (two T7 pair items): restore Watson’s intervening reply before “Not invisible but unnoticed, Watson.” Source: corpus/raw/T6/adventures-of-sherlock-holmes.txt, lines 2546–2547. The missing reply makes Holmes appear to answer his own preceding speech.
- `christmas-carol-t6-004` (three T7 pair items): restore the paragraph where Marley beckons, raises his hand, and Scrooge stops before “Not so much in obedience.” Source: corpus/raw/T6/christmas-carol.txt, lines 933–936. The selected text also omits Scrooge going to the window at lines 946–947. T6 passage files were left to their owner; these T7 items are dropped pending repair.

## Validation

- All 1,322 review positions accounted for; no changed item target or band.
- All 133 active replacement guards match the corresponding saved writer questions, including previous runs. The two inactive overrides retain their pre-existing stale guards.
- All replacement choice shapes, distinct choices, evidence IDs, lure tags, wording levels, and choice/length/giveaway checks pass. No raw sentence IDs remain in active T7 prompts after overlay application.
- `npx --no-install vitest run tests/mined.test.ts` in an isolated copy with the overlay merged: **8 tests passed**.
- `git diff --check` passes. Shared overrides SHA-256 unchanged: `343f4726ecd17162dd66d3a6f857a33df24ca61bbbb209f66d4444f4ad3c5121`.
