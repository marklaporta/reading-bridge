Reviewed every T6 item in the supplied bank in bank order: full passage (both texts for pairs), prompt, key, and every lure. Exactly 874 T6 items were read across 265 standalone passages and 44 paired passages. Mature material was retained unless gratuitously graphic.

| Band / scope | Read | Fixed item entries | Dropped |
| --- | ---: | ---: | ---: |
| T6 assigned slice | 874 | 85 | 4 |
| T7 affected paired dependencies only | 5 | 5 reference updates | 0 |

The 85 T6 fixes comprise 38 question/choice/explanation fixes and 47 reference-only updates. Another 80 T6 items benefit from repaired passage text or cleaner excerpt boundaries without needing an item override. There are 36 repaired T6 source passages. Five T7 items were reread solely to verify dependencies; this is not a T7 slice audit.

The delta contains 108 entries: 85 active T6 fixes, 4 active T6 drops, 5 active T7 reference updates, and 14 existing archived overrides carried forward with corrected references. Existing replacement fields and original match guards were preserved; guards were renumbered where their source work prompts changed.

Question changes are in `/tmp/sweep-t6-overrides.json`. Passage repairs, metadata, bank/collected reference maintenance, work-file reference maintenance, pair caps, and the light-edit source ledger are saved in this worktree. The substantive question fixes and drops remain in the separate delta for the coordinating merge. `src/content/mined/overrides.json` is byte-identical to its initial contents. No commit was made.

Validation: all 108 override guards match current work/collected records; all 104 set entries pass choice, evidence, length, and giveaway checks; all 90 active replacements pass the wording-level check. All bank and choose-two evidence resolves. The 10 T6 choose-two items use unchanged passages, so no choose-two edits were needed. Normal and swapped pair-work evidence was remapped, including archived runs. `git diff --check` passes. A temporary repository copy with the proposed bank passed `tests/mined.test.ts`, `tests/overrides.test.ts`, and `tests/choose-two.test.ts`: 17 tests in 3 files. No generation pipeline was run.

T5 handoff: `merry-adventures-of-robin-hood-t5-018` omits the paragraph before the lawyer’s “Nay”: Quoth Sir Richard, “Thou man of law, wilt thou not befriend me in mine hour of need?” It is present at lines 6532–6533 of the local raw T5 book. The two creditor-pair items are dropped pending the T5 owner’s coordinated repair; their keys themselves were sound. The broken later exchange in `a-little-princess-t5-018` is avoided by shortening the two T6 pairs. The three Little Women pairs now end after Meg’s complete speech instead of cutting into the next speaker’s turn.

Item changes (one line per replacement entry):

- FIX `adventures-of-sherlock-holmes-t6-005-r3-q1` — The family includes Windibank, so replace a broad overlapping collector with a distinct person.
- FIX `adventures-of-sherlock-holmes-t6-005-r3-q3` — Touch means access the money; investing it is also a possible use, so separate access from spending choices.
- FIX `adventures-of-sherlock-holmes-t6-005-q1` — Specify interest rather than suggesting that the family can use the inherited capital.
- FIX `adventures-of-sherlock-holmes-t6-010-r3-q2` — Remove the internal sentence-ID prefix from the learner-facing prompt.
- FIX `adventures-of-sherlock-holmes-t6-010-r3-q3` — Remove the internal sentence-ID prefix from the learner-facing prompt.
- FIX `call-of-the-wild-t6-007-q1` — The original patience lure is also supported; replace it with an action Buck explicitly avoids.
- FIX `call-of-the-wild-t6-011-q1` — The original thirty-day journey lure is another real cause of exhaustion; distinguish a brief sprint from prolonged overwork.
- FIX `chemical-history-of-a-candle-t6-011-q2` — Breathing air in and out was also the stated cause; replace that overlapping description.
- FIX `christmas-carol-t6-001-q3` — Keep Scrooge’s complaint about this day’s pay instead of asserting that the clerk never notices his losses.
- FIX `christmas-carol-t6-005-r3-q2` — Distinguish the reason for waiting until one from the other stated reasons Scrooge cannot sleep.
- FIX `christmas-carol-t6-010-q3` — The original lure was another actual thought prompted by the conversation; replace it with the opposite conclusion.
- FIX `narrative-of-frederick-douglass-t6-005-q1` — The original status/prestige lure also explains why the errands were valued; replace it with unsupported authority.
- FIX `narrative-of-frederick-douglass-t6-010-q1` — A pen fitting in the gashes shows their width; do not change the image into a claim specifically about depth.
- FIX `narrative-of-frederick-douglass-t6-017-r3-q3` — Ask for the slaveholders’ action, so the separate true outcome about enslavement to rum is not a second answer.
- FIX `narrative-of-frederick-douglass-t6-018-q1` — Use the contextual meaning of embarrass: place the host in difficulty or danger.
- FIX `narrative-of-frederick-douglass-t6-021-q2` — A right to all wages includes a right to some; make the narrower-pay lure explicitly exclusive.
- FIX `narrative-of-frederick-douglass-t6-024-q1` — Use evidence of enthusiasm for work rather than treating human dignity alone as proof of pride in a job.
- FIX `frankenstein-t6-017-q2` — Cold blood contrasts with blinding enthusiasm, not with all distress; avoid calling an explicitly nervous narrator calm.
- FIX `jekyll-and-hyde-t6-002-q1` — The comparison establishes cleanliness, not the smoothness of the street surface.
- FIX `red-badge-of-courage-t6-006-r4-q3` — Restore the actual alternatives: returning after a demonstration or entering battle; the original key changed the demonstration into a threatening show.
- DROP `red-badge-of-courage-t6-025-q1` — The shared passage includes an unnecessarily graphic shattered-jaw description (pulsing blood and teeth), unsuitable for this learner audience; removing it would leave a broken excerpt.
- DROP `red-badge-of-courage-t6-025-q2` — The shared passage includes an unnecessarily graphic shattered-jaw description (pulsing blood and teeth), unsuitable for this learner audience; removing it would leave a broken excerpt.
- FIX `time-machine-t6-017-q3` — Preserve the qualification that the vanished culture is humanity as the traveller knew it.
- FIX `time-machine-t6-024-q2` — A month of travel is stated, but this excerpt does not establish its direction.
- FIX `up-from-slavery-t6-020-q1` — Board can include lodging, so the original board lure could also describe renting sleeping space.
- FIX `up-from-slavery-t6-023-q1` — His review and prayer happen before dawn the next morning, not during the preceding night.
- FIX `voyage-of-the-beagle-t6-003-r2-q2` — Evidence choices presented as quotations must actually occur in the passage; replace the fabricated few-yards quotation. Align the explanation with the actual quotation choices.
- FIX `voyage-of-the-beagle-t6-003-r3-q2` — Avoid the ungrammatical stem-plus-choice combination “is to to report.”
- FIX `voyage-of-the-beagle-t6-016-q2` — Include the payment language that makes the unfairness clear, rather than ending the quotation before its object.
- FIX `voyage-of-the-beagle-t6-019-r3-q2` — Preserve the author’s uncertainty about an unmeasured temperature.
- FIX `voyage-of-the-beagle-t6-023-r3-q1` — Preserve the passage’s proposed motive for a hypothesized clearing rather than presenting the reconstruction as certain.
- FIX `war-of-the-worlds-t6-019-q3` — Remove an unsupported claim about the speed of the realization and correct the explanation of what resembles the other Martians.
- FIX `time-machine-t6-021-r3-q1` — Replace a competing explanation based on the same helplessness that makes him stop striking.
- FIX `call-of-the-wild-t6-005-q1` — Use ordinary sentence numbers rather than internal sentence IDs in the learner prompt.
- FIX `call-of-the-wild-t6-005-q2` — Use ordinary sentence numbers rather than internal sentence IDs in the learner prompt.
- FIX `call-of-the-wild-t6-022-q1` — Use ordinary sentence numbers rather than internal sentence IDs in the learner prompt.
- FIX `call-of-the-wild-t6-022-q2` — Use ordinary sentence numbers rather than internal sentence IDs in the learner prompt.
- FIX `chemical-history-of-a-candle-t6-010-r3-q3` — Use ordinary sentence numbers rather than internal sentence IDs in the learner prompt.
- FIX `pair-borrowing-books-to-learn-t6-q2` — End the paired excerpt before its broken later dialogue; update the comparison to the school difficulties still shown.
- FIX `pair-school-and-manual-work-t6-q1` — End Text B after Meg's complete speech; retain evidence of students' objections in the shorter Text A.
- DROP `pair-creditors-and-mercy-t6-q1` — The T5 Robin Hood excerpt omits Sir Richard's question before the lawyer answers Nay, breaking the dialogue. T5.json is owned by the parallel reviewer; drop this pair item until that source passage and its dependent evidence can be repaired together.
- DROP `pair-creditors-and-mercy-t6-q2` — The T5 Robin Hood excerpt omits Sir Richard's question before the lawyer answers Nay, breaking the dialogue. T5.json is owned by the parallel reviewer; drop this pair item until that source passage and its dependent evidence can be repaired together.
- REMAP `adventures-of-sherlock-holmes-t6-006-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `autobiography-of-benjamin-franklin-t6-004-r1-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `autobiography-of-benjamin-franklin-t6-004-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `autobiography-of-benjamin-franklin-t6-008-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `autobiography-of-benjamin-franklin-t6-008-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `autobiography-of-benjamin-franklin-t6-008-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `chemical-history-of-a-candle-t6-006-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `chemical-history-of-a-candle-t6-006-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `christmas-carol-t6-001-r1-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `christmas-carol-t6-003-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-003-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `christmas-carol-t6-007-r1-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `christmas-carol-t6-009-r1-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `christmas-carol-t6-011-r1-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `christmas-carol-t6-011-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `frankenstein-t6-013-r1-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `narrative-of-frederick-douglass-t6-002-r1-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `narrative-of-frederick-douglass-t6-006-r1-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `red-badge-of-courage-t6-008-r1-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `time-machine-t6-002-r1-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `time-machine-t6-002-r1-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `time-machine-t6-002-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-006-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-006-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-006-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [archived] `voyage-of-the-beagle-t6-019-r1-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `war-of-the-worlds-t6-007-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [T7 dependency] `pair-prepared-observation-across-genres-t7-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [T7 dependency] `pair-prepared-observation-across-genres-t7-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [T7 dependency] `pair-afterlife-punishment-synthesis-t7-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [T7 dependency] `pair-afterlife-punishment-synthesis-t7-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `adventures-of-sherlock-holmes-t6-006-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `adventures-of-sherlock-holmes-t6-013-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `adventures-of-sherlock-holmes-t6-013-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `adventures-of-sherlock-holmes-t6-013-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `autobiography-of-benjamin-franklin-t6-004-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `chemical-history-of-a-candle-t6-002-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-001-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-004-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-004-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-005-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-009-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-009-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-010-r3-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-010-r3-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-010-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-010-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-011-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `christmas-carol-t6-011-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `frankenstein-t6-013-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `frankenstein-t6-013-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `narrative-of-frederick-douglass-t6-006-r3-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `narrative-of-frederick-douglass-t6-006-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `red-badge-of-courage-t6-008-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `red-badge-of-courage-t6-008-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `time-machine-t6-002-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `time-machine-t6-002-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-006-r2-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-006-r2-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-006-r2-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `voyage-of-the-beagle-t6-019-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `war-of-the-worlds-t6-007-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `war-of-the-worlds-t6-007-q3` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `pair-credit-trust-synthesis-t6-q1` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP `pair-credit-trust-synthesis-t6-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.
- REMAP [T7 dependency] `pair-afterlife-punishment-synthesis-t7-q2` — Preserve the existing item/override while remapping evidence and sentence references to the repaired excerpt.

Passage changes (all recorded in each passage’s `edits` array):

- `adventures-of-sherlock-holmes-t6-006` — restored source dialogue or verse omitted during extraction; no story content added.
- `adventures-of-sherlock-holmes-t6-013` — restored source dialogue or verse omitted during extraction; no story content added; rejoined a sentence incorrectly split at the initials H. B..
- `christmas-carol-t6-001` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-003` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-004` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-005` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-007` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-009` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-010` — restored source dialogue or verse omitted during extraction; no story content added.
- `christmas-carol-t6-011` — restored source dialogue or verse omitted during extraction; no story content added.
- `frankenstein-t6-013` — restored source dialogue or verse omitted during extraction; no story content added.
- `jekyll-and-hyde-t6-008` — restored source dialogue or verse omitted during extraction; no story content added.
- `time-machine-t6-002` — restored source dialogue or verse omitted during extraction; no story content added.
- `narrative-of-frederick-douglass-t6-006` — restored source dialogue or verse omitted during extraction; no story content added.
- `autobiography-of-benjamin-franklin-t6-003` — omitted a dangling reference to a poem outside this excerpt.
- `autobiography-of-benjamin-franklin-t6-004` — removed two editorial notes from the narrative and rejoined the sentence split at br..
- `autobiography-of-benjamin-franklin-t6-008` — removed an editorial marginal note from the narrative.
- `chemical-history-of-a-candle-t6-001` — corrected a sentence-breaking period after the dependent clause when we next meet.
- `chemical-history-of-a-candle-t6-002` — removed the broken Greek footnote fragment.
- `chemical-history-of-a-candle-t6-004` — corrected the unit typo cubit foot to cubic foot.
- `chemical-history-of-a-candle-t6-006` — restored missing punctuation between two sentences.
- `chemical-history-of-a-candle-t6-009` — restored the missing of in carbonate of lime.
- `chemical-history-of-a-candle-t6-010` — restored the missing in in the description of a flame burning in air.
- `chemical-history-of-a-candle-t6-012` — omitted the erroneous tons equivalence accompanying the unchanged pounds figure.
- `narrative-of-frederick-douglass-t6-002` — rejoined a sentence incorrectly split at the abbreviation MS..
- `narrative-of-frederick-douglass-t6-016` — reverted a meaning-changing spelling modernization: anyone time to any one time.
- `red-badge-of-courage-t6-008` — omitted the opening sentence whose this refers to speech outside the excerpt.
- `up-from-slavery-t6-011` — corrected an evident source transcription typo: my my life → my life.
- `up-from-slavery-t6-014` — corrected an evident source transcription typo: a coloured women → a coloured woman.
- `up-from-slavery-t6-015` — corrected an evident source transcription typo: I notice that → I noticed that.
- `up-from-slavery-t6-021` — corrected an evident source transcription typo: permitted to retain → permitted to remain.
- `up-from-slavery-t6-023` — corrected an evident source transcription typo: in my hearings → in my hearing.
- `voyage-of-the-beagle-t6-006` — rejoined a sentence incorrectly split at Capt..
- `voyage-of-the-beagle-t6-011` — corrected the transcription typo and higher to any higher.
- `voyage-of-the-beagle-t6-019` — rejoined the body description incorrectly split before Lying.
- `war-of-the-worlds-t6-007` — rejoined a sentence incorrectly split by an exclamation inside parentheses.

Paired excerpt maintenance:

- `pair-borrowing-books-to-learn-t6` — paired excerpt boundaries and references updated (9/18 → 7/13 sentences); retained questions checked against the resulting excerpts.
- `pair-christmas-with-little-t6` — paired excerpt boundaries and references updated (7/13 → 7/13 sentences); retained questions checked against the resulting excerpts.
- `pair-sharing-learning-t6` — paired excerpt boundaries and references updated (9/18 → 7/13 sentences); retained questions checked against the resulting excerpts.
- `pair-creditors-and-mercy-t6` — paired excerpt boundaries and references updated (8/13 → 6/13 sentences); retained questions checked against the resulting excerpts.
- `pair-school-and-manual-work-t6` — paired excerpt boundaries and references updated (8/12 → 6/11 sentences); retained questions checked against the resulting excerpts.
- `pair-prepared-observation-across-genres-t7` — paired excerpt boundaries and references updated (11/4 → 12/4 sentences); retained questions checked against the resulting excerpts.
- `pair-identity-independence-across-genres-t7` — paired excerpt boundaries and references updated (4/4 → 4/4 sentences); retained questions checked against the resulting excerpts.
- `pair-reasons-work-cross-text-t6` — paired excerpt boundaries and references updated (14/12 → 12/11 sentences); retained questions checked against the resulting excerpts.
- `pair-credit-trust-synthesis-t6` — paired excerpt boundaries and references updated (8/5 → 6/5 sentences); retained questions checked against the resulting excerpts.
- `pair-manual-work-education-synthesis-t6` — paired excerpt boundaries and references updated (10/12 → 9/11 sentences); retained questions checked against the resulting excerpts.
- `pair-communal-singing-synthesis-t6` — paired excerpt boundaries and references updated (9/13 → 13/13 sentences); retained questions checked against the resulting excerpts.
- `pair-christmas-provision-synthesis-t6` — paired excerpt boundaries and references updated (7/12 → 7/10 sentences); retained questions checked against the resulting excerpts.
- `pair-breathing-combustion-synthesis-t6` — paired excerpt boundaries and references updated (11/10 → 11/10 sentences); retained questions checked against the resulting excerpts.
- `pair-afterlife-punishment-synthesis-t7` — paired excerpt boundaries and references updated (5/6 → 5/11 sentences); retained questions checked against the resulting excerpts.

The seven explicit cap changes preserve complete exchanges or retain the originally cited text after insertions; no pipeline code was changed. T5 source files were left to their owner.
