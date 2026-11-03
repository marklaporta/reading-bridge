# T4 fairness sweep — 2026-11-02

Read all 190 T4 bank items across 88 standalone or paired passages: full passage, prompt, key, every lure, and evidence. Read passages from easier to harder text, then rechecked the 167 currently served items in engine difficulty order and the remaining 23 bank items separately. All skill targets are preserved.

| Band | Read | Fixed | Dropped | Item fields unchanged |
|---|---:|---:|---:|---:|
| T4 | 190 | 58 | 3 | 129 |

The 58 fixed items comprise **35 question/content fixes** and **23 evidence-only remaps**. Another **4 T5 items** receive evidence-only remaps because they reuse a repaired T4 passage; they are not counted as a T5 fairness review. The override file contains exactly 65 new/replacement entries (62 sets, 3 drops).

**Passages and references.** Repaired 15 canonical T4 passages, recording each light edit in `edits` and recalculating readability metadata. All 31 restored sentence records were checked against the local public-domain source. Remapped evidence and reviewer references in 17 saved work files and four choose-two items. Kept archival writer prompts/answers unchanged because they are the override match guards. One pair cap rises from 150 to 160 words to retain its evidence after restoring a speaker introduction.

**Validation.** 65/65 guards match the original writer questions; no missing overrides, stale guards, invalid targets/evidence, or wording/choice/giveaway gate failures. Checked 172 live evidence references against their original sentences, 1,222 work-file evidence entries, and all changed choose-two evidence/review references. `tests/mined.test.ts`: 8/8 pass using the projected bank in an isolated `/tmp` copy. `git diff --check` passes. No collect/mining pipeline ran. `overrides.json`, generated `bank.json`, and generated `items.json` remain byte-for-byte unchanged. No commit.

**Question changes (one line per entry).**

- `andersens-fairy-tales-t4-002-r2-q2` — DROP: The full excerpt is unsuitable for this entry-level T4 audience: foreign-language appeals, the Marryat allusion, “young Divine,” and dense descriptions of the meal and lodging require extensive rewriting to follow. A prompt edit cannot repair the reading burden.
- `andersens-fairy-tales-t4-002-r2-q3` — DROP: The full excerpt is unsuitable for this entry-level T4 audience: foreign-language appeals, the Marryat allusion, “young Divine,” and dense descriptions of the meal and lodging require extensive rewriting to follow. A prompt edit cannot repair the reading burden.
- `andersens-fairy-tales-t4-005-r1-q3` — FIX: Mistaking the sleeper for Kay is itself part of the ending’s problem; replace the overlapping lure.
- `andersens-fairy-tales-t4-006-r2-q2` — FIX: Quote the pronoun’s words instead of referring to hidden sentence numbers.
- `andersens-fairy-tales-t4-006-q2` — FIX: The old man telling a story about a woman in a green dress is also a defensible summary; replace that lure.
- `andersens-fairy-tales-t4-007-r2-q3` — FIX: Remove the answer-revealing statement that a lure character is never mentioned.
- `andersens-fairy-tales-t4-007-q1` — FIX: Remove hidden sentence numbers and the alternative main idea that the boy’s home is happier.
- `andersens-fairy-tales-t4-008-r1-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-002-r2-q3` — FIX: Remove the hidden sentence number while keeping the quoted pronoun.
- `black-beauty-t4-002-r3-q2` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-002-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-005-r1-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-005-r2-q2` — FIX: The farmer’s contemptuous reply can support impatience with the driver; replace that defensible character description.
- `black-beauty-t4-005-r2-q3` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-005-r3-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-005-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `black-beauty-t4-011-r2-q2` — FIX: The text says the cabs were soon engaged, so “no other cabs were free” is an arguable reason; replace it.
- `black-beauty-t4-011-r2-q3` — FIX: Remove the incorrect sentence number and cite the driver’s actual reply.
- `blue-fairy-book-t4-005-r1-q3` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `blue-fairy-book-t4-005-q1` — FIX: Identify the old man’s advice by its meaning instead of hidden sentence numbers.
- `blue-fairy-book-t4-005-q2` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `blue-fairy-book-t4-007-q2` — FIX: Remove the hidden sentence number.
- `blue-fairy-book-t4-009-r2-q2` — FIX: Quote the reference without a sentence id.
- `blue-fairy-book-t4-009-q1` — FIX: Remove the hidden sentence number.
- `five-children-and-it-t4-002-r4-q1` — FIX: Clarify the playful word meaning; the original “habit that helps you wake” lure also describes the cold-water action.
- `five-children-and-it-t4-003-r2-q1` — FIX: The text does not establish that Cyril is inventing an excuse rather than sincerely worrying about germs. Test his supported motive.
- `five-children-and-it-t4-003-r2-q2` — FIX: Quote “that” rather than a sentence id; “that’s” includes the verb as well as the reference.
- `five-children-and-it-t4-003-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `five-children-and-it-t4-004-r4-q1` — DROP: The archaic idiom “down on the nail” has no clue distinguishing immediate payment from later payment; answering requires prior idiom knowledge at this age.
- `grimms-fairy-tales-t4-003-r2-q3` — FIX: The original asks for a fear directly stated in the text but calls it unstated. Ask for an inference from the king’s fear and dangerous task.
- `grimms-fairy-tales-t4-010-r1-q2` — FIX: The original only retrieves one paragraph; compare all three days to retain the across-paragraphs skill.
- `grimms-fairy-tales-t4-010-r1-q3` — FIX: The king says leaving is “not allowed,” so breaking a rule is also a defensible reason for pursuit.
- `heidi-t4-001-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `heidi-t4-003-r1-q1` — FIX: Shorten the double-detail question while retaining both parts and the across-paragraphs target.
- `heidi-t4-003-r2-q2` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `heidi-t4-005-r2-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `heidi-t4-005-r2-q2` — FIX: The original “they all” key omits Heidi and overlaps “Heidi and her friends.” Use an unambiguous reference on the same skill.
- `heidi-t4-005-r2-q3` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `heidi-t4-006-r2-q3` — FIX: The sentence uses “it” first for the wind and later for the chair. Quote the intended occurrence so both are not defensible.
- `heidi-t4-007-r2-q3` — FIX: Ask directly about the reference without a sentence id.
- `heidi-t4-008-r2-q1` — FIX: Do not turn yearly visits to Heidi into an unstated plan to visit grandmother often.
- `heidi-t4-008-r2-q3` — FIX: Quote the reference without a hidden sentence id.
- `mcguffey-fourth-reader-t4-001-r1-q1` — FIX: Make the lure explicitly stop his help; being helpful until the rescue is complete is itself true.
- `mcguffey-fourth-reader-t4-001-r2-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `mcguffey-fourth-reader-t4-001-r3-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pinocchio-t4-001-r1-q3` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pinocchio-t4-002-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pinocchio-t4-003-r1-q3` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pinocchio-t4-003-r2-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pinocchio-t4-003-r4-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pinocchio-t4-007-r1-q1` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `red-fairy-book-t4-001-r1-q3` — FIX: Use a concrete question instead of the abstract “unlikely to reassure.”
- `red-fairy-book-t4-001-r2-q1` — FIX: Narrow the motive question to Halvor’s stated reason; rescuing the sisters is also a defensible motive in the broad original question.
- `red-fairy-book-t4-002-q2` — FIX: Remove the hidden sentence number.
- `wind-in-the-willows-t4-009-r2-q2` — FIX: Make the appearance-based conclusion tentative and replace the lure supported by the narrator’s comment that Badger was never very smartly dressed.
- `wind-in-the-willows-t4-010-r2-q2` — FIX: Quote the sentence instead of using a hidden sentence id.
- `wind-in-the-willows-t4-011-r2-q2` — FIX: Quote the pronoun and replace the overlapping lure “animals living at Toad Hall,” which can include the stoats.
- `wonderful-wizard-of-oz-t4-002-r2-q2` — FIX: Quote the reference rather than requiring a sentence number.
- `wonderful-wizard-of-oz-t4-005-r2-q2` — FIX: Quote the reference without a sentence id.
- `pair-small-mice-large-help-t4-q2` — FIX: The mouse crossing the lion’s nose below his great head also suggests size; use a comparison Text A does not make.
- `pair-investigating-injuries-t4-q2` — FIX: Evidence/explanation remapped to the repaired source; question and choices preserved.
- `pair-work-supports-family-t5-q1` — T5 reference-only update after restoring the “Your friend?” turn in its Pinocchio source.
- `pair-work-supports-family-t5-q2` — T5 reference-only update after restoring the “Your friend?” turn in its Pinocchio source.
- `pair-earning-family-support-t5-q1` — T5 reference-only update after restoring the “Your friend?” turn in its Pinocchio source.
- `pair-earning-family-support-t5-q2` — T5 reference-only update after restoring the “Your friend?” turn in its Pinocchio source.

**Canonical passage changes (T4.json).**

- `mcguffey-fourth-reader-t4-001` — removed lesson paragraph numbers 6–10; restored the source reply in which Gilbert shakes his head and asks for Roger’s bridle.
- `andersens-fairy-tales-t4-008` — restored the ant’s source reply about the queen’s palace before Mother Snail rejects the ant-hill.
- `black-beauty-t4-005` — restored the source introduction of the farmer and his examination of the foot so his speech is not attributed to the driver.
- `black-beauty-t4-002` — restored James’s source reply about the horse killed in the riding accident.
- `pinocchio-t4-007` — restored the farmer’s source question between Pinocchio’s replies about his friend and classmate.
- `heidi-t4-001` — restored the grandfather’s source instructions before Heidi obeys and his reply about mountain names.
- `heidi-t4-008` — restored grandmother’s source speech after “said a little sadly,” so grandmamma’s correction has a stated cause.
- `heidi-t4-003` — restored the source transition from home to the next day’s reading lesson, Peter’s reading, and the teacher’s reaction before he speaks again.
- `heidi-t4-005` — restored grandmamma’s source remark about Clara’s second helping and Uncle’s reply, repairing the dangling speech introduction.
- `blue-fairy-book-t4-005` — restored the source introduction of the old man, the missing question and answer, and the poor man’s knock at the hall.
- `five-children-and-it-t4-003` — restored the source question that Cyril answers when he describes “germans”.
- `pinocchio-t4-001` — removed the chapter synopsis that reveals the egg’s later surprise before the excerpt reaches it.
- `pinocchio-t4-003` — removed the chapter synopsis that gives away later events before the prediction question.
- `pinocchio-t4-002` — removed the chapter synopsis; joined the trailing ellipsis and closing quotation mark to Pinocchio’s speech instead of leaving punctuation-only sentences.
- `grimms-fairy-tales-t4-006` — corrected the source typo “It is lucky for that” to “It is lucky that” by removing the stray word.

**Other source-file changes.**

- `scripts/mine/pairs.json`, `investigating-injuries-t4` — cap 160 retains the farmer’s stone diagnosis; Text B stays unchanged at this cap.
- `choose-two-023` — smoke-scene evidence and all reviewer sentence references shifted after restoring James’s reply.
- `choose-two-024` — hunting-opinion evidence and reviewer references, including the sentence range, remapped.
- `choose-two-027` — farmer’s careful actions and reviewer references remapped after restoring his arrival/examination.
- `choose-two-028` — horse-care advice evidence and reviewer references, including the sentence range, remapped.
- 17 `src/content/mined/work` files — all saved runs’ evidence/reviewer references remapped, including two T5 pair files; no writer prompt, answer, choice, or lure text changed.

**T3 canonical dependencies for the parallel T3 owner.** These artifacts were visible in T4 paired excerpts. I left T3.json to its owner; pair copies will inherit its fixes on collect. The following source cleanups still need to be present in the combined sweep:

- `fifty-famous-stories-retold-t3-008` (giving-up-personal-comfort) — join `E-liz-a-beth`, `gen-tle-wom-en`, `scar-let`, and `stand-ing`.
- `fifty-famous-stories-retold-t3-006` (persist-after-failure) — join `fas-tened`.
- `fifty-famous-stories-retold-t3-017` (living-simply) — join `Cor-inth`, `Di-og´e-nes`/`Di-og-e-nes`, and `re-al-ly`; remove the pronunciation stress mark.
- `burgess-animal-book-t3-002` (haste-and-risk) — correct `paths though the tall grass` to `paths through the tall grass`.
- `burgess-bird-book-t3-017` (bright-feathers-concealment) — correct `Of coarse` to `Of course`.
